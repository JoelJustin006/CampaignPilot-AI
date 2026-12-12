"""Campaign Agent execution and case inspection API routes."""

from __future__ import annotations

import json
from flask import Blueprint, current_app, jsonify, request

from app.agent.agent_service import start_agent_run
from app.agent.engine_adapter import get_agent_capabilities
from app.models.database import get_db

agent_bp = Blueprint("agent", __name__, url_prefix="/api/agent")


@agent_bp.get("/health")
def agent_health():
    try:
        caps = get_agent_capabilities(current_app.config["CHALLENGE_AGENT_DIR"])
        return jsonify({"status": "ok", **caps}), 200
    except Exception as exc:
        return jsonify({"status": "error", "message": str(exc)}), 500


@agent_bp.get("/providers")
def agent_providers():
    try:
        caps = get_agent_capabilities(current_app.config["CHALLENGE_AGENT_DIR"])
        return jsonify({"status": "ok", **caps}), 200
    except Exception as exc:
        return jsonify({"status": "error", "message": str(exc)}), 500


@agent_bp.post("/run")
def run_agent():
    body = request.get_json(silent=True) or {}
    dataset_id = body.get("dataset_id")
    if not dataset_id:
        return jsonify({"error": "Bad Request", "message": "dataset_id is required"}), 400

    run_async = body.get("async", True)
    try:
        run = start_agent_run(
            dataset_id=dataset_id,
            db_path=current_app.config["DATABASE_PATH"],
            challenge_dir=current_app.config["CHALLENGE_AGENT_DIR"],
            runs_output_dir=current_app.config["RUNS_OUTPUT_DIR"],
            run_async=bool(run_async),
        )
        return jsonify(run), 202 if run_async else 201
    except ValueError as exc:
        return jsonify({"error": "Not Found", "message": str(exc)}), 404
    except Exception as exc:
        return jsonify({"error": "Execution Error", "message": str(exc)}), 500


@agent_bp.get("/runs")
def list_agent_runs():
    rows = get_db().execute(
        """
        SELECT r.*, d.name AS dataset_name
        FROM agent_runs r
        LEFT JOIN datasets d ON d.id = r.dataset_id
        ORDER BY r.started_at DESC
        """
    ).fetchall()
    return jsonify({"runs": [dict(r) for r in rows]}), 200


@agent_bp.get("/runs/<run_id>")
def get_agent_run(run_id: str):
    row = get_db().execute(
        """
        SELECT r.*, d.name AS dataset_name
        FROM agent_runs r
        LEFT JOIN datasets d ON d.id = r.dataset_id
        WHERE r.id = ?
        """,
        (run_id,),
    ).fetchone()
    if row is None:
        return jsonify({"error": "Not Found", "message": "Agent run not found"}), 404
    return jsonify(dict(row)), 200


@agent_bp.get("/runs/<run_id>/cases")
def list_run_cases(run_id: str):
    limit = min(int(request.args.get("limit", 100)), 500)
    offset = max(int(request.args.get("offset", 0)), 0)
    q = (request.args.get("q") or "").strip().lower()

    db = get_db()
    if q:
        rows = db.execute(
            """
            SELECT * FROM agent_run_cases
            WHERE run_id = ? AND (LOWER(case_id) LIKE ? OR LOWER(campaign_id) LIKE ?)
            ORDER BY id ASC LIMIT ? OFFSET ?
            """,
            (run_id, f"%{q}%", f"%{q}%", limit, offset),
        ).fetchall()
    else:
        rows = db.execute(
            "SELECT * FROM agent_run_cases WHERE run_id = ? ORDER BY id ASC LIMIT ? OFFSET ?",
            (run_id, limit, offset),
        ).fetchall()

    total_row = db.execute(
        "SELECT COUNT(*) AS cnt FROM agent_run_cases WHERE run_id = ?", (run_id,)
    ).fetchone()

    cases = []
    for r in rows:
        cases.append(
            {
                "case_id": r["case_id"],
                "campaign_id": r["campaign_id"],
                "status": r["status"],
                "allocations": json.loads(r["allocations_json"]),
                "unallocated_budget_usd": r["unallocated_budget_usd"],
                "decision_metrics": json.loads(r["decision_metrics_json"]),
                "creative_recommendations": json.loads(r["creative_recommendations_json"]),
                "comparisons": json.loads(r["comparisons_json"]),
                "evidence_refs": json.loads(r["evidence_refs_json"]),
                "rationale": r["rationale"],
            }
        )

    return jsonify({"cases": cases, "total": total_row["cnt"] if total_row else 0}), 200


@agent_bp.get("/runs/<run_id>/cases/<case_id>")
def get_run_case(run_id: str, case_id: str):
    r = get_db().execute(
        "SELECT * FROM agent_run_cases WHERE run_id = ? AND case_id = ?",
        (run_id, case_id),
    ).fetchone()
    if r is None:
        return jsonify({"error": "Not Found", "message": "Case not found in run"}), 404
    return jsonify(
        {
            "case_id": r["case_id"],
            "campaign_id": r["campaign_id"],
            "status": r["status"],
            "allocations": json.loads(r["allocations_json"]),
            "unallocated_budget_usd": r["unallocated_budget_usd"],
            "decision_metrics": json.loads(r["decision_metrics_json"]),
            "creative_recommendations": json.loads(r["creative_recommendations_json"]),
            "comparisons": json.loads(r["comparisons_json"]),
            "evidence_refs": json.loads(r["evidence_refs_json"]),
            "rationale": r["rationale"],
        }
    ), 200


@agent_bp.get("/runs/<run_id>/output")
def get_run_output_info(run_id: str):
    r = get_db().execute("SELECT id, status, output_csv_path FROM agent_runs WHERE id = ?", (run_id,)).fetchone()
    if r is None:
        return jsonify({"error": "Not Found", "message": "Agent run not found"}), 404
    return jsonify(
        {
            "run_id": r["id"],
            "status": r["status"],
            "output_csv_path": r["output_csv_path"],
            "download_url": f"/api/exports/output/{r['id']}",
        }
    ), 200
