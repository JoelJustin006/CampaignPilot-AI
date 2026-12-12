"""Live challenge data aggregation service (briefs, SQLite evidence, and persisted agent runs)."""

from __future__ import annotations

import csv
import json
import re
import sqlite3
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import quote

from flask import current_app
from app.agent.engine_adapter import _ensure_challenge_code_on_path
from app.models.database import get_db


class ContextMismatchError(ValueError):
    """Raised when an explicit run_id or eval_id does not belong to the selected dataset/run."""


def _resolve_context(
    dataset_id: Optional[str] = None,
    run_id: Optional[str] = None,
    eval_id: Optional[str] = None,
) -> Tuple[Dict[str, Any], Optional[Dict[str, Any]], Optional[Dict[str, Any]]]:
    db = get_db()
    if dataset_id:
        ds_row = db.execute("SELECT * FROM datasets WHERE id = ?", (dataset_id,)).fetchone()
        if ds_row is None:
            raise ValueError(f"Dataset not found: {dataset_id}")
    else:
        ds_row = db.execute(
            "SELECT * FROM datasets ORDER BY CASE WHEN id = 'ds-challenge-500' THEN 0 ELSE 1 END, created_at DESC LIMIT 1"
        ).fetchone()
        if ds_row is None:
            raise ValueError("No datasets registered.")
    ds = dict(ds_row)

    run = None
    ev = None

    if eval_id and not run_id:
        e_row = db.execute("SELECT * FROM evaluation_runs WHERE id = ?", (eval_id,)).fetchone()
        if e_row is None:
            raise ValueError(f"Evaluation run not found: {eval_id}")
        ev = dict(e_row)
        if ev["dataset_id"] != ds["id"]:
            raise ContextMismatchError(
                f"Evaluation run '{eval_id}' belongs to dataset '{ev['dataset_id']}', not '{ds['id']}'."
            )
        r_row = db.execute("SELECT * FROM agent_runs WHERE id = ?", (ev["agent_run_id"],)).fetchone()
        if r_row is None:
            raise ValueError(f"Associated agent run not found: {ev['agent_run_id']}")
        run = dict(r_row)
        if run["dataset_id"] != ds["id"]:
            raise ContextMismatchError(
                f"Associated agent run '{run['id']}' belongs to dataset '{run['dataset_id']}', not '{ds['id']}'."
            )
        return ds, run, ev

    if run_id:
        r_row = db.execute("SELECT * FROM agent_runs WHERE id = ?", (run_id,)).fetchone()
        if r_row is None:
            raise ValueError(f"Agent run not found: {run_id}")
        run = dict(r_row)
        if run["dataset_id"] != ds["id"]:
            raise ContextMismatchError(
                f"Agent run '{run_id}' belongs to dataset '{run['dataset_id']}', not '{ds['id']}'."
            )
    else:
        r_row = db.execute(
            "SELECT * FROM agent_runs WHERE dataset_id = ? AND status = 'completed' ORDER BY started_at DESC LIMIT 1",
            (ds["id"],),
        ).fetchone()
        if r_row:
            run = dict(r_row)

    if eval_id:
        e_row = db.execute("SELECT * FROM evaluation_runs WHERE id = ?", (eval_id,)).fetchone()
        if e_row is None:
            raise ValueError(f"Evaluation run not found: {eval_id}")
        ev = dict(e_row)
        if ev["dataset_id"] != ds["id"]:
            raise ContextMismatchError(
                f"Evaluation run '{eval_id}' belongs to dataset '{ev['dataset_id']}', not '{ds['id']}'."
            )
        if run and ev["agent_run_id"] != run["id"]:
            raise ContextMismatchError(
                f"Evaluation run '{eval_id}' belongs to agent run '{ev['agent_run_id']}', not '{run['id']}'."
            )
    elif run:
        e_row = db.execute(
            "SELECT * FROM evaluation_runs WHERE agent_run_id = ? AND dataset_id = ? AND status = 'completed' ORDER BY started_at DESC LIMIT 1",
            (run["id"], ds["id"]),
        ).fetchone()
        if e_row:
            ev = dict(e_row)

    return ds, run, ev


def _load_briefs(dataset_dir: Path) -> Dict[str, Dict[str, Any]]:
    briefs: Dict[str, Dict[str, Any]] = {}
    briefs_dir = dataset_dir / "campaign_briefs"
    if not briefs_dir.exists():
        return briefs

    for md_file in sorted(briefs_dir.glob("*.md")):
        text = md_file.read_text(encoding="utf-8")
        lines = text.splitlines()
        title = lines[0].lstrip("# ").strip() if lines else md_file.stem
        m = re.search(r"\*\*Campaign ID\*\*\s*`(campaign_\d+)`", text)
        if not m:
            continue
        cid = m.group(1)
        brand = title.split("·")[0].strip() if "·" in title else md_file.stem
        budget_m = re.search(r"\*\*Total budget\*\*\s*USD\s*([\d,]+)", text)
        test_m = re.search(r"\*\*Testing allowance\*\*\s*Up to USD\s*([\d,]+)", text)
        metric_m = re.search(r"\*\*Primary metric\*\*\s*(.+)", text)
        outcome_m = re.search(r"\*\*Qualifying outcome\*\*\s*(.+)", text)
        deadline_m = re.search(r"\*\*Decision deadline\*\*\s*(.+)", text)

        briefs[cid] = {
            "campaign_id": cid,
            "campaign_name": title,
            "brand": brand,
            "brief_file": md_file.name,
            "primary_metric_desc": metric_m.group(1).strip() if metric_m else None,
            "qualifying_outcome_desc": outcome_m.group(1).strip() if outcome_m else None,
            "brief_total_budget_usd": float(budget_m.group(1).replace(",", "")) if budget_m else None,
            "testing_allowance_usd": float(test_m.group(1).replace(",", "")) if test_m else None,
            "decision_deadline_desc": deadline_m.group(1).strip() if deadline_m else None,
            "markdown": text,
        }
    return briefs


def _load_csv_requests(csv_path: Path) -> List[Dict[str, str]]:
    if not csv_path.exists():
        return []
    with csv_path.open("r", encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def _query_sqlite(db_path: Path, sql: str, params: tuple = ()) -> List[Dict[str, Any]]:
    if not db_path.exists():
        return []
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    try:
        return [dict(r) for r in conn.execute(sql, params).fetchall()]
    finally:
        conn.close()


def _load_run_cases_map(run_id: Optional[str]) -> Dict[str, Dict[str, Any]]:
    if not run_id:
        return {}
    rows = get_db().execute(
        "SELECT * FROM agent_run_cases WHERE run_id = ?", (run_id,)
    ).fetchall()
    out: Dict[str, Dict[str, Any]] = {}
    for r in rows:
        out[r["case_id"]] = {
            "case_id": r["case_id"],
            "campaign_id": r["campaign_id"],
            "status": r["status"],
            "allocations": json.loads(r["allocations_json"]),
            "unallocated_budget_usd": float(r["unallocated_budget_usd"]),
            "decision_metrics": json.loads(r["decision_metrics_json"]),
            "creative_recommendations": json.loads(r["creative_recommendations_json"]),
            "comparisons": json.loads(r["comparisons_json"]),
            "evidence_refs": json.loads(r["evidence_refs_json"]),
            "rationale": r["rationale"],
        }
    return out


def get_campaign_inventory(
    *,
    dataset_id: Optional[str] = None,
    run_id: Optional[str] = None,
) -> Dict[str, Any]:
    ds, run, ev = _resolve_context(dataset_id, run_id)
    ds_dir = Path(ds["dataset_dir"])
    briefs = _load_briefs(ds_dir)
    requests = _load_csv_requests(Path(ds["csv_path"]))
    run_cases = _load_run_cases_map(run["id"] if run else None)

    # Measured delivery & ad counts per campaign
    ads_rows = _query_sqlite(ds_dir / "ads.sqlite", "SELECT ad_id, campaign_id, ad_source, media_path FROM ads")
    ads_by_camp = defaultdict(list)
    ad_to_camp = {}
    for a in ads_rows:
        ad_to_camp[a["ad_id"]] = a["campaign_id"]
        if a["ad_source"] == "client":
            ads_by_camp[a["campaign_id"]].append(a)

    deliv_rows = _query_sqlite(
        ds_dir / "delivery_report.sqlite",
        "SELECT ad_id, SUM(spend_usd) AS spend, SUM(impressions) AS imps, SUM(clicks) AS clicks, COUNT(*) AS deliveries FROM delivery_report GROUP BY ad_id",
    )
    camp_delivery = defaultdict(lambda: {"spend": 0.0, "impressions": 0, "clicks": 0, "deliveries": 0})
    for d in deliv_rows:
        cid = ad_to_camp.get(d["ad_id"])
        if cid:
            camp_delivery[cid]["spend"] += float(d["spend"] or 0)
            camp_delivery[cid]["impressions"] += int(d["imps"] or 0)
            camp_delivery[cid]["clicks"] += int(d["clicks"] or 0)
            camp_delivery[cid]["deliveries"] += int(d["deliveries"] or 0)

    reqs_by_camp = defaultdict(list)
    for req in requests:
        reqs_by_camp[req["campaign_id"]].append(req)

    all_cids = sorted(set(briefs.keys()) | set(reqs_by_camp.keys()))
    campaigns: List[Dict[str, Any]] = []
    for cid in all_cids:
        brief = briefs.get(cid, {})
        creqs = reqs_by_camp.get(cid, [])
        objectives = sorted({r["objective"] for r in creqs if r.get("objective")})
        success_events = sorted({r["success_event"] for r in creqs if r.get("success_event")})
        as_of_dates = sorted({r["as_of"] for r in creqs if r.get("as_of")})
        total_case_budget = round(sum(float(r["budget_usd"] or 0) for r in creqs), 2)

        allocated_usd = 0.0
        unallocated_usd = 0.0
        decided_cases = 0
        evidence_count = 0
        for r in creqs:
            rc = run_cases.get(r["case_id"])
            if rc:
                decided_cases += 1
                allocated_usd += sum(float(a.get("allocation_usd", 0)) for a in rc["allocations"])
                unallocated_usd += float(rc["unallocated_budget_usd"])
                evidence_count += len(rc["evidence_refs"])

        deliv = camp_delivery[cid]
        completeness = "complete" if (brief and creqs and deliv["deliveries"] > 0) else "partial"

        campaigns.append(
            {
                "campaign_id": cid,
                "campaign_name": brief.get("campaign_name", cid),
                "brand": brief.get("brand", cid),
                "brief_file": brief.get("brief_file"),
                "objectives": objectives,
                "primary_objective": objectives[0] if objectives else None,
                "success_events": success_events,
                "brief_total_budget_usd": brief.get("brief_total_budget_usd"),
                "total_request_budget_usd": total_case_budget,
                "allocated_usd": round(allocated_usd, 2) if run else None,
                "unallocated_usd": round(unallocated_usd, 2) if run else None,
                "case_count": len(creqs),
                "decided_cases": decided_cases if run else 0,
                "client_ad_count": len(ads_by_camp.get(cid, [])),
                "historical_spend_usd": round(deliv["spend"], 2),
                "historical_impressions": deliv["impressions"],
                "historical_clicks": deliv["clicks"],
                "delivery_count": deliv["deliveries"],
                "evidence_ref_count": evidence_count if run else None,
                "latest_as_of": as_of_dates[-1] if as_of_dates else None,
                "data_completeness": completeness,
                "decision_status": "Evaluated" if (run and decided_cases == len(creqs) and len(creqs) > 0) else ("Pending run" if creqs else "No requests"),
            }
        )

    return {
        "dataset_id": ds["id"],
        "dataset_name": ds["name"],
        "run_id": run["id"] if run else None,
        "eval_id": ev["id"] if ev else None,
        "provenance": "measured_and_agent_recommended" if run else "measured_source_only",
        "total_campaigns": len(campaigns),
        "campaigns": campaigns,
    }


def get_campaign_detail(
    campaign_id: str,
    *,
    dataset_id: Optional[str] = None,
    run_id: Optional[str] = None,
) -> Dict[str, Any]:
    ds, run, ev = _resolve_context(dataset_id, run_id)
    ds_dir = Path(ds["dataset_dir"])
    briefs = _load_briefs(ds_dir)
    if campaign_id not in briefs:
        # Check if it exists in requests
        requests_all = _load_csv_requests(Path(ds["csv_path"]))
        if not any(r["campaign_id"] == campaign_id for r in requests_all):
            raise ValueError(f"Campaign not found: {campaign_id}")
    else:
        requests_all = _load_csv_requests(Path(ds["csv_path"]))

    brief = briefs.get(campaign_id)
    creqs = [r for r in requests_all if r["campaign_id"] == campaign_id]
    run_cases = _load_run_cases_map(run["id"] if run else None)

    ads = _query_sqlite(
        ds_dir / "ads.sqlite",
        "SELECT * FROM ads WHERE campaign_id = ?",
        (campaign_id,),
    )
    ad_ids = [a["ad_id"] for a in ads]
    deliveries = []
    if ad_ids:
        placeholders = ",".join("?" for _ in ad_ids)
        deliveries = _query_sqlite(
            ds_dir / "delivery_report.sqlite",
            f"SELECT * FROM delivery_report WHERE ad_id IN ({placeholders}) ORDER BY delivery_date ASC",
            tuple(ad_ids),
        )

    case_decisions = []
    allocations = []
    creative_recs = []
    comparisons = []
    evidence_refs = []
    total_allocated = 0.0
    total_unallocated = 0.0

    for req in creqs:
        rc = run_cases.get(req["case_id"])
        if rc:
            case_alloc = sum(float(a.get("allocation_usd", 0)) for a in rc["allocations"])
            total_allocated += case_alloc
            total_unallocated += float(rc["unallocated_budget_usd"])
            allocations.extend([{**a, "case_id": req["case_id"]} for a in rc["allocations"]])
            creative_recs.extend([{**cr, "case_id": req["case_id"]} for cr in rc["creative_recommendations"]])
            comparisons.extend([{**cmp_item, "case_id": req["case_id"]} for cmp_item in rc["comparisons"]])
            evidence_refs.extend([{**ev_ref, "case_id": req["case_id"]} for ev_ref in rc["evidence_refs"]])
            case_decisions.append({**req, "decision": rc})
        else:
            case_decisions.append({**req, "decision": None})

    return {
        "dataset_id": ds["id"],
        "run_id": run["id"] if run else None,
        "eval_id": ev["id"] if ev else None,
        "campaign_id": campaign_id,
        "brief": brief,
        "case_count": len(creqs),
        "total_request_budget_usd": round(sum(float(r["budget_usd"] or 0) for r in creqs), 2),
        "allocated_usd": round(total_allocated, 2) if run else None,
        "unallocated_usd": round(total_unallocated, 2) if run else None,
        "ads": ads,
        "deliveries": deliveries[:100],
        "cases": case_decisions,
        "allocations": allocations,
        "creative_recommendations": creative_recs,
        "comparisons": comparisons,
        "evidence_refs": evidence_refs[:150],
        "limitations": [
            "Historical deliveries reflect pre-decision campaign telemetry; allocations reflect agent recommendations subject to as_of cutoffs.",
            "Visual pixel inspection is metadata-only when no VLM provider key is configured.",
        ],
    }


def get_run_analytics(
    *,
    dataset_id: Optional[str] = None,
    run_id: Optional[str] = None,
) -> Dict[str, Any]:
    ds, run, ev = _resolve_context(dataset_id, run_id)
    ds_dir = Path(ds["dataset_dir"])
    requests = _load_csv_requests(Path(ds["csv_path"]))
    run_cases = _load_run_cases_map(run["id"] if run else None)

    total_budget = round(sum(float(r["budget_usd"] or 0) for r in requests), 2)
    allocated_total = 0.0
    unallocated_total = 0.0
    total_evidence_refs = 0
    cases_with_alloc = 0
    cases_unallocated = 0

    for r in requests:
        rc = run_cases.get(r["case_id"])
        if rc:
            alloc_sum = sum(float(a.get("allocation_usd", 0)) for a in rc["allocations"])
            allocated_total += alloc_sum
            unallocated_total += float(rc["unallocated_budget_usd"])
            total_evidence_refs += len(rc["evidence_refs"])
            if alloc_sum > 0:
                cases_with_alloc += 1
            else:
                cases_unallocated += 1

    # Actual dated time-series from delivery_report.sqlite (never fabricated)
    daily_series = _query_sqlite(
        ds_dir / "delivery_report.sqlite",
        """
        SELECT delivery_date AS date,
               ROUND(SUM(spend_usd), 2) AS spend,
               SUM(impressions) AS impressions,
               SUM(clicks) AS clicks,
               SUM(interactions) AS interactions
        FROM delivery_report
        GROUP BY delivery_date
        ORDER BY delivery_date ASC
        """,
    )

    # Platform breakdown from case_scopes + delivery_report
    platform_breakdown = _query_sqlite(
        ds_dir / "delivery_report.sqlite",
        """
        SELECT ad_id, SUM(spend_usd) AS spend, SUM(impressions) AS impressions, SUM(clicks) AS clicks
        FROM delivery_report
        GROUP BY ad_id
        """,
    )
    total_hist_spend = round(sum(float(r["spend"] or 0) for r in platform_breakdown), 2)
    total_hist_imps = sum(int(r["impressions"] or 0) for r in platform_breakdown)
    total_hist_clicks = sum(int(r["clicks"] or 0) for r in platform_breakdown)

    # Channel/Platform summary from case_scopes
    scopes_rows = _query_sqlite(
        ds_dir / "case_scopes.sqlite",
        "SELECT platform, COUNT(*) AS scope_count, SUM(CASE WHEN eligible = 1 THEN 1 ELSE 0 END) AS eligible_count FROM case_scopes GROUP BY platform ORDER BY scope_count DESC",
    )

    eval_summary = {}
    if ev:
        try:
            eval_summary = json.loads(ev["summary_json"] or "{}")
        except Exception:
            eval_summary = {}

    return {
        "dataset_id": ds["id"],
        "dataset_name": ds["name"],
        "run_id": run["id"] if run else None,
        "run_status": run["status"] if run else None,
        "eval_id": ev["id"] if ev else None,
        "eval_summary": eval_summary,
        "total_cases": len(requests),
        "completed_cases": run["completed_cases"] if run else 0,
        "failed_cases": run["failed_cases"] if run else 0,
        "cases_with_allocations": cases_with_alloc if run else None,
        "cases_fully_unallocated": cases_unallocated if run else None,
        "total_request_budget_usd": total_budget,
        "allocated_budget_usd": round(allocated_total, 2) if run else None,
        "unallocated_budget_usd": round(unallocated_total, 2) if run else None,
        "total_evidence_refs": total_evidence_refs if run else None,
        "historical_delivery": {
            "provenance": "measured",
            "total_spend_usd": total_hist_spend,
            "total_impressions": total_hist_imps,
            "total_clicks": total_hist_clicks,
            "ctr_pct": round((total_hist_clicks / total_hist_imps) * 100, 2) if total_hist_imps else None,
        },
        "daily_series": daily_series,
        "platforms": scopes_rows,
    }


def get_creative_inventory(
    *,
    dataset_id: Optional[str] = None,
    run_id: Optional[str] = None,
) -> Dict[str, Any]:
    ds, run, _ = _resolve_context(dataset_id, run_id)
    ds_dir = Path(ds["dataset_dir"])
    ads = _query_sqlite(ds_dir / "ads.sqlite", "SELECT * FROM ads ORDER BY ad_id ASC")
    deliv_ad = {
        r["delivery_id"]: r["ad_id"]
        for r in _query_sqlite(ds_dir / "delivery_report.sqlite", "SELECT delivery_id, ad_id FROM delivery_report")
    }
    raw_segs = _query_sqlite(ds_dir / "video_segment_metrics.sqlite", "SELECT * FROM video_segment_metrics")
    segs_by_ad = defaultdict(list)
    for s in raw_segs:
        aid = deliv_ad.get(s["delivery_id"])
        if aid:
            segs_by_ad[aid].append(s)

    run_cases = _load_run_cases_map(run["id"] if run else None)
    recs_by_ad = defaultdict(list)
    for rc in run_cases.values():
        for cr in rc["creative_recommendations"]:
            aid = cr.get("ad_variant_id") or cr.get("ad_id")
            if aid:
                recs_by_ad[aid].append({**cr, "case_id": rc["case_id"]})

    _ensure_challenge_code_on_path(current_app.config["CHALLENGE_AGENT_DIR"])
    from app.agent.multimodal_provider import select_creative_provider

    caps = select_creative_provider().capabilities()
    visual_active = bool(caps.supports_images and caps.available)

    items = []
    for a in ads:
        mpath = a.get("media_path") or ""
        ext = Path(mpath).suffix.lower()
        media_type = "video" if ext in (".mp4", ".mov", ".webm") else ("image" if ext in (".jpg", ".jpeg", ".png", ".webp") else "text_only")
        full_media = ds_dir / mpath if mpath else None
        exists_on_disk = bool(full_media and full_media.exists())

        if media_type == "text_only":
            inspection_status = "text_only"
        elif visual_active:
            inspection_status = "visually_inspected"
        else:
            inspection_status = "metadata_only"

        items.append(
            {
                "ad_id": a["ad_id"],
                "campaign_id": a["campaign_id"],
                "brand": a["brand"],
                "ad_source": a["ad_source"],
                "ad_copy": a["ad_copy"],
                "cta": a["cta"],
                "media_path": mpath,
                "media_url": (
                    f"/api/media/{quote(mpath, safe='/')}?dataset_id={quote(ds['id'], safe='')}"
                    if exists_on_disk and mpath
                    else None
                ),
                "media_type": media_type,
                "file_exists": exists_on_disk,
                "provider": caps.provider_name,
                "model": caps.model_name,
                "inspection_status": inspection_status,
                "video_segments": segs_by_ad.get(a["ad_id"], [])[:5],
                "agent_recommendations": recs_by_ad.get(a["ad_id"], [])[:5],
            }
        )

    return {
        "dataset_id": ds["id"],
        "run_id": run["id"] if run else None,
        "provider": {
            "name": caps.provider_name,
            "model": caps.model_name,
            "visual_inspection_active": visual_active,
            "reason": caps.reason,
        },
        "total_assets": len(items),
        "creatives": items,
    }


def get_experiments_data(
    *,
    dataset_id: Optional[str] = None,
    run_id: Optional[str] = None,
) -> Dict[str, Any]:
    ds, run, _ = _resolve_context(dataset_id, run_id)
    ds_dir = Path(ds["dataset_dir"])

    ab_rows = _query_sqlite(ds_dir / "ab_tests.sqlite", "SELECT * FROM ab_tests ORDER BY comparison_id, arm_id")
    grouped = defaultdict(list)
    for r in ab_rows:
        grouped[r["comparison_id"]].append(r)

    experiments = []
    for comp_id, rows in grouped.items():
        arms = sorted({r["arm_id"] for r in rows})
        experiments.append(
            {
                "comparison_id": comp_id,
                "arms": arms,
                "delivery_count": len(rows),
                "assignment_method": rows[0]["assignment_method"],
                "changed_element": rows[0]["changed_element"],
                "held_fixed": rows[0]["held_fixed"],
                "reported_on": rows[0]["reported_on"],
                "provenance": "measured",
            }
        )

    run_cases = _load_run_cases_map(run["id"] if run else None)
    agent_comparisons = []
    for rc in run_cases.values():
        for cmp_item in rc["comparisons"]:
            agent_comparisons.append({**cmp_item, "case_id": rc["case_id"], "campaign_id": rc["campaign_id"]})

    return {
        "dataset_id": ds["id"],
        "run_id": run["id"] if run else None,
        "total_recorded_tests": len(experiments),
        "experiments": experiments,
        "agent_comparisons_count": len(agent_comparisons),
        "agent_comparisons": agent_comparisons[:100],
    }


def get_persisted_recommendations(
    *,
    dataset_id: Optional[str] = None,
    run_id: Optional[str] = None,
) -> Dict[str, Any]:
    ds, run, _ = _resolve_context(dataset_id, run_id)
    if not run:
        return {
            "dataset_id": ds["id"],
            "run_id": None,
            "total": 0,
            "recommendations": [],
        }

    run_cases = _load_run_cases_map(run["id"])
    recs: List[Dict[str, Any]] = []
    for rc in run_cases.values():
        for cr in rc["creative_recommendations"]:
            recs.append(
                {
                    "id": f"{rc['case_id']}-cr-{len(recs)}",
                    "case_id": rc["case_id"],
                    "campaign_id": rc["campaign_id"],
                    "type": "CREATIVE",
                    "ad_variant_id": cr.get("ad_variant_id"),
                    "element": cr.get("element"),
                    "recommendation": cr.get("proposed_change"),
                    "reference": cr.get("reference"),
                    "evidence_refs": rc["evidence_refs"][:5],
                    "rationale": rc["rationale"],
                    "provenance": "agent_recommended",
                }
            )
        for alloc in rc["allocations"]:
            recs.append(
                {
                    "id": f"{rc['case_id']}-al-{len(recs)}",
                    "case_id": rc["case_id"],
                    "campaign_id": rc["campaign_id"],
                    "type": "BUDGET",
                    "ad_variant_id": alloc.get("ad_variant_id"),
                    "element": alloc.get("scope", {}).get("scope_id"),
                    "recommendation": f"Allocate ${alloc.get('allocation_usd')} to {alloc.get('ad_variant_id')} ({alloc.get('scope', {}).get('scope_id')})",
                    "reference": None,
                    "evidence_refs": rc["evidence_refs"][:5],
                    "rationale": rc["rationale"],
                    "provenance": "agent_recommended",
                }
            )

    return {
        "dataset_id": ds["id"],
        "run_id": run["id"],
        "total": len(recs),
        "recommendations": recs[:200],
    }


def get_operational_report(
    *,
    dataset_id: Optional[str] = None,
    run_id: Optional[str] = None,
    eval_id: Optional[str] = None,
) -> Dict[str, Any]:
    ds, run, ev = _resolve_context(dataset_id, run_id, eval_id)
    analytics = get_run_analytics(dataset_id=ds["id"], run_id=run["id"] if run else None)
    inventory = get_campaign_inventory(dataset_id=ds["id"], run_id=run["id"] if run else None)
    return {
        "dataset": {
            "id": ds["id"],
            "name": ds["name"],
            "case_count": ds["case_count"],
            "campaign_count": ds["campaign_count"],
        },
        "agent_run": run,
        "evaluation_run": ev,
        "analytics": analytics,
        "campaigns_summary": inventory["campaigns"],
        "limitations": [
            "10 net_value cases lack signed contribution and reservation-price terms in the dataset and remain unallocated.",
            "Visual pixel inspection is metadata-only unless a VLM provider key is configured.",
        ],
    }
