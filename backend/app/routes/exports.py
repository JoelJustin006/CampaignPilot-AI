"""Validated output.csv download routes."""

from __future__ import annotations

from pathlib import Path
from flask import Blueprint, jsonify, send_file

from app.models.database import get_db

exports_bp = Blueprint("exports", __name__, url_prefix="/api/exports")


@exports_bp.get("/output/<run_id>")
def download_output_csv(run_id: str):
    r = get_db().execute(
        "SELECT status, output_csv_path FROM agent_runs WHERE id = ?", (run_id,)
    ).fetchone()
    if r is None or not r["output_csv_path"]:
        return jsonify({"error": "Not Found", "message": "Output CSV not found for run"}), 404

    path = Path(r["output_csv_path"])
    if not path.exists():
        return jsonify({"error": "Not Found", "message": "output.csv file missing on disk"}), 404

    return send_file(
        path,
        mimetype="text/csv",
        as_attachment=True,
        download_name="output.csv",
    )
