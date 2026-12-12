"""Independent Evaluator API routes."""

from __future__ import annotations

import json
from pathlib import Path
from flask import Blueprint, current_app, jsonify, request

from app.evaluator.evaluation_service import start_evaluation_run
from app.models.database import get_db

evaluation_bp = Blueprint("evaluation", __name__, url_prefix="/api/evaluation")


@evaluation_bp.post("/run")
def run_evaluation():
    body = request.get_json(silent=True) or {}
    agent_run_id = body.get("agent_run_id")
    if not agent_run_id:
        return jsonify({"error": "Bad Request", "message": "agent_run_id is required"}), 400

    run_async = body.get("async", True)
    try:
        ev = start_evaluation_run(
            agent_run_id=agent_run_id,
            db_path=current_app.config["DATABASE_PATH"],
            challenge_dir=current_app.config["CHALLENGE_AGENT_DIR"],
            runs_output_dir=current_app.config["RUNS_OUTPUT_DIR"],
            run_async=bool(run_async),
        )
        return jsonify(ev), 202 if run_async else 201
    except ValueError as exc:
        return jsonify({"error": "Bad Request", "message": str(exc)}), 400
    except Exception as exc:
        return jsonify({"error": "Evaluation Error", "message": str(exc)}), 500


@evaluation_bp.get("/runs")
def list_evaluation_runs():
    rows = get_db().execute(
        """
        SELECT e.*, d.name AS dataset_name
        FROM evaluation_runs e
        LEFT JOIN datasets d ON d.id = e.dataset_id
        ORDER BY e.started_at DESC
        """
    ).fetchall()
    out = []
    for r in rows:
        item = dict(r)
        item["summary"] = json.loads(r["summary_json"] or "{}")
        out.append(item)
    return jsonify({"runs": out}), 200


@evaluation_bp.get("/runs/<eval_id>")
def get_evaluation_run(eval_id: str):
    db = get_db()
    r = db.execute("SELECT * FROM evaluation_runs WHERE id = ?", (eval_id,)).fetchone()
    if r is None:
        return jsonify({"error": "Not Found", "message": "Evaluation run not found"}), 404

    verdict_filter = request.args.get("verdict")
    if verdict_filter in ("PASS", "FAIL"):
        cases = db.execute(
            "SELECT * FROM evaluation_cases WHERE eval_run_id = ? AND verdict = ? ORDER BY id ASC LIMIT 200",
            (eval_id, verdict_filter),
        ).fetchall()
    else:
        cases = db.execute(
            "SELECT * FROM evaluation_cases WHERE eval_run_id = ? ORDER BY id ASC LIMIT 200",
            (eval_id,),
        ).fetchall()

    item = dict(r)
    item["summary"] = json.loads(r["summary_json"] or "{}")
    item["cases"] = [dict(c) for c in cases]
    return jsonify(item), 200


@evaluation_bp.get("/runs/<eval_id>/report")
def get_evaluation_report(eval_id: str):
    r = get_db().execute("SELECT report_path FROM evaluation_runs WHERE id = ?", (eval_id,)).fetchone()
    if r is None or not r["report_path"]:
        return jsonify({"error": "Not Found", "message": "Evaluation report not found"}), 404
    path = Path(r["report_path"])
    if not path.exists():
        return jsonify({"error": "Not Found", "message": "Report file missing on disk"}), 404
    return jsonify({"eval_id": eval_id, "markdown": path.read_text(encoding="utf-8")}), 200
