"""Adapter bridging Flask to the standalone hackerrank-orchestrate-december26 challenge agent."""

from __future__ import annotations

import csv
import json
import sys
from pathlib import Path
from typing import Any, Dict, List, Tuple

REQUIRED_OUTPUT_HEADER = [
    "case_id",
    "allocations_json",
    "unallocated_budget_usd",
    "decision_metrics_json",
    "creative_recommendations_json",
    "comparisons_json",
    "evidence_refs_json",
    "rationale",
]

EXPECTED_SQLITE_FILES = [
    "case_scopes.sqlite",
    "ad_limits.sqlite",
    "ads.sqlite",
    "delivery_report.sqlite",
    "outcome_reports.sqlite",
    "secondary_reports.sqlite",
    "ab_tests.sqlite",
    "video_segment_metrics.sqlite",
]


def _ensure_challenge_code_on_path(challenge_dir: str | Path) -> Path:
    code_dir = Path(challenge_dir).resolve() / "code"
    if not code_dir.exists():
        raise FileNotFoundError(f"Challenge agent code directory not found: {code_dir}")
    code_str = str(code_dir)
    if code_str not in sys.path:
        sys.path.insert(0, code_str)
    return code_dir


def get_agent_capabilities(challenge_dir: str | Path) -> Dict[str, Any]:
    """Inspect challenge agent availability and creative provider capabilities."""
    code_dir = _ensure_challenge_code_on_path(challenge_dir)
    from creative.providers import DeterministicMetadataProvider  # noqa: E402

    provider = DeterministicMetadataProvider()
    caps = provider.capabilities()
    return {
        "challenge_code_dir": str(code_dir),
        "provider": {
            "name": caps.provider_name,
            "model": caps.model_name,
            "supports_text": caps.supports_text,
            "supports_images": caps.supports_images,
            "supports_video": caps.supports_video,
            "available": caps.available,
            "reason": caps.reason,
        },
    }


def inspect_dataset(
    *,
    challenge_dir: str | Path,
    csv_path: str | Path,
    dataset_dir: str | Path,
) -> Dict[str, Any]:
    """Validate input CSV, SQLite databases, briefs, and local media files."""
    _ensure_challenge_code_on_path(challenge_dir)
    from data.csv_loader import load_marketing_requests  # noqa: E402

    csv_file = Path(csv_path).resolve()
    ds_dir = Path(dataset_dir).resolve()
    if not csv_file.exists():
        raise FileNotFoundError(f"Input CSV not found: {csv_file}")

    requests = load_marketing_requests(csv_file)
    campaigns = sorted({r.campaign_id for r in requests if r.campaign_id})

    sqlite_status = []
    missing_sqlite = []
    for fname in EXPECTED_SQLITE_FILES:
        fpath = ds_dir / fname
        exists = fpath.exists()
        sqlite_status.append({"file": fname, "exists": exists})
        if not exists:
            missing_sqlite.append(fname)

    media_dir = ds_dir / "media"
    media_files = []
    if media_dir.exists():
        for p in media_dir.rglob("*"):
            if p.is_file():
                media_files.append(str(p.relative_to(media_dir)).replace("\\", "/"))

    briefs_dir = ds_dir / "campaign_briefs"
    brief_count = len(list(briefs_dir.glob("*"))) if briefs_dir.exists() else 0

    validation_status = "valid" if (len(requests) > 0 and not missing_sqlite) else "warning"
    return {
        "case_count": len(requests),
        "campaign_count": len(campaigns),
        "campaigns": campaigns,
        "brief_count": brief_count,
        "sqlite_files": sqlite_status,
        "missing_sqlite": missing_sqlite,
        "media_dir": str(media_dir),
        "media_count": len(media_files),
        "media_sample": media_files[:25],
        "validation_status": validation_status,
    }


def validate_output_csv_schema(output_csv: str | Path, expected_case_ids: List[str]) -> Dict[str, Any]:
    """Verify output.csv matches the exact 8-column challenge schema and row uniqueness."""
    path = Path(output_csv)
    if not path.exists():
        return {"valid": False, "errors": ["output.csv does not exist"], "row_count": 0}

    errors: List[str] = []
    seen_ids = set()
    rows: List[Dict[str, str]] = []

    with path.open("r", encoding="utf-8", newline="") as f:
        reader = csv.reader(f)
        header = next(reader, None)
        if header != REQUIRED_OUTPUT_HEADER:
            errors.append(f"Header mismatch: expected {REQUIRED_OUTPUT_HEADER}, got {header}")
            return {"valid": False, "errors": errors, "row_count": 0}

        for idx, raw in enumerate(reader, start=1):
            if len(raw) != len(REQUIRED_OUTPUT_HEADER):
                errors.append(f"Row {idx} has {len(raw)} columns (expected 8)")
                continue
            row = dict(zip(REQUIRED_OUTPUT_HEADER, raw))
            cid = row["case_id"]
            if cid in seen_ids:
                errors.append(f"Duplicate case_id: {cid}")
            seen_ids.add(cid)

            for jcol in (
                "allocations_json",
                "decision_metrics_json",
                "creative_recommendations_json",
                "comparisons_json",
                "evidence_refs_json",
            ):
                try:
                    parsed = json.loads(row[jcol])
                    if not isinstance(parsed, list):
                        errors.append(f"{cid}: {jcol} must be a JSON array")
                except Exception as exc:
                    errors.append(f"{cid}: {jcol} invalid JSON ({exc})")

            try:
                float(row["unallocated_budget_usd"])
            except ValueError:
                errors.append(f"{cid}: unallocated_budget_usd is not numeric")

            rows.append(row)

    missing = set(expected_case_ids) - seen_ids
    if missing:
        errors.append(f"Missing {len(missing)} expected case_id(s): {sorted(missing)[:5]}")

    return {
        "valid": len(errors) == 0,
        "errors": errors[:20],
        "row_count": len(rows),
        "unique_case_ids": len(seen_ids),
    }


def execute_challenge_agent(
    *,
    challenge_dir: str | Path,
    dataset_dir: str | Path,
    input_csv: str | Path,
    output_csv: str | Path,
    usage_report_path: str | Path,
) -> Tuple[List[Dict[str, Any]], Dict[str, Any]]:
    """Run the official challenge agent pipeline and return parsed rows + schema validation."""
    _ensure_challenge_code_on_path(challenge_dir)
    from data.csv_loader import load_marketing_requests, load_output_rows  # noqa: E402
    from main import run_pipeline  # noqa: E402

    ds_dir = Path(dataset_dir).resolve()
    in_csv = Path(input_csv).resolve()
    out_csv = Path(output_csv).resolve()
    out_csv.parent.mkdir(parents=True, exist_ok=True)
    usage_path = Path(usage_report_path).resolve()

    requests = load_marketing_requests(in_csv)
    req_map = {r.case_id: r for r in requests}

    exit_code = run_pipeline(
        dataset_dir=ds_dir,
        input_csv=in_csv,
        output_csv=out_csv,
        usage_report_path=usage_path,
        quiet=True,
    )
    if exit_code != 0:
        raise RuntimeError(f"Challenge agent pipeline exited with code {exit_code}")

    schema_check = validate_output_csv_schema(out_csv, [r.case_id for r in requests])
    if not schema_check["valid"]:
        raise RuntimeError(f"Generated output.csv failed schema validation: {schema_check['errors']}")

    out_rows = load_output_rows(out_csv)
    parsed_rows: List[Dict[str, Any]] = []
    for row in out_rows:
        req = req_map.get(row.case_id)
        parsed_rows.append(
            {
                "case_id": row.case_id,
                "campaign_id": req.campaign_id if req else "",
                "status": "completed",
                "allocations_json": row.allocations_json,
                "unallocated_budget_usd": float(row.unallocated_budget_usd),
                "decision_metrics_json": row.decision_metrics_json,
                "creative_recommendations_json": row.creative_recommendations_json,
                "comparisons_json": row.comparisons_json,
                "evidence_refs_json": row.evidence_refs_json,
                "rationale": row.rationale,
            }
        )

    return parsed_rows, schema_check
