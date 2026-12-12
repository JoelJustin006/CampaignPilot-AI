"""Dataset discovery and CSV upload API routes."""

from __future__ import annotations

import json
import uuid
from pathlib import Path
from flask import Blueprint, current_app, jsonify, request
from werkzeug.utils import secure_filename

from app.agent.agent_service import register_uploaded_dataset
from app.models.database import get_db

datasets_bp = Blueprint("datasets", __name__, url_prefix="/api/datasets")


def _serialize_dataset(row) -> dict:
    summary = {}
    try:
        summary = json.loads(row["validation_summary_json"] or "{}")
    except Exception:
        summary = {}
    return {
        "id": row["id"],
        "name": row["name"],
        "source_type": row["source_type"],
        "csv_path": row["csv_path"],
        "dataset_dir": row["dataset_dir"],
        "media_dir": row["media_dir"],
        "case_count": row["case_count"],
        "campaign_count": row["campaign_count"],
        "validation_status": row["validation_status"],
        "validation_summary": summary,
        "created_at": row["created_at"],
    }


@datasets_bp.get("")
def list_datasets():
    rows = get_db().execute("SELECT * FROM datasets ORDER BY created_at DESC").fetchall()
    return jsonify({"datasets": [_serialize_dataset(r) for r in rows]}), 200


@datasets_bp.get("/<dataset_id>")
def get_dataset(dataset_id: str):
    row = get_db().execute("SELECT * FROM datasets WHERE id = ?", (dataset_id,)).fetchone()
    if row is None:
        return jsonify({"error": "Not Found", "message": "Dataset not found"}), 404
    return jsonify(_serialize_dataset(row)), 200


@datasets_bp.post("/upload")
def upload_dataset():
    if "file" not in request.files:
        return jsonify({"error": "Bad Request", "message": "Missing multipart 'file' field"}), 400
    f = request.files["file"]
    if not f.filename or not f.filename.lower().endswith(".csv"):
        return jsonify({"error": "Bad Request", "message": "Only .csv files are supported"}), 400

    uploads_dir = Path(current_app.config["UPLOADS_DIR"])
    uploads_dir.mkdir(parents=True, exist_ok=True)
    safe_name = secure_filename(f.filename)
    dest = uploads_dir / f"{uuid.uuid4().hex[:8]}_{safe_name}"
    f.save(dest)

    dataset_name = request.form.get("name") or safe_name
    dataset_dir = Path(
        request.form.get("dataset_dir") or current_app.config["CHALLENGE_DATASET_DIR"]
    )

    try:
        created = register_uploaded_dataset(
            name=dataset_name,
            csv_path=dest,
            dataset_dir=dataset_dir,
            challenge_dir=Path(current_app.config["CHALLENGE_AGENT_DIR"]),
        )
        return jsonify(created), 201
    except Exception as exc:
        return jsonify({"error": "Validation Error", "message": str(exc)}), 400
