"""Live challenge data API endpoints (campaigns, analytics, creatives, experiments, recommendations, reports, media)."""

from __future__ import annotations

from pathlib import Path
from flask import Blueprint, jsonify, request, send_file

from app.services.live_data_service import (
    _resolve_context,
    get_campaign_detail,
    get_campaign_inventory,
    get_creative_inventory,
    get_experiments_data,
    get_operational_report,
    get_persisted_recommendations,
    get_run_analytics,
)

live_data_bp = Blueprint("live_data", __name__, url_prefix="/api")


@live_data_bp.get("/campaigns")
def list_campaigns():
    dataset_id = request.args.get("dataset_id")
    run_id = request.args.get("run_id")
    try:
        return jsonify(get_campaign_inventory(dataset_id=dataset_id, run_id=run_id)), 200
    except ValueError as exc:
        return jsonify({"error": "Not Found", "message": str(exc)}), 404


@live_data_bp.get("/campaigns/<campaign_id>")
def campaign_detail(campaign_id: str):
    dataset_id = request.args.get("dataset_id")
    run_id = request.args.get("run_id")
    try:
        return jsonify(get_campaign_detail(campaign_id, dataset_id=dataset_id, run_id=run_id)), 200
    except ValueError as exc:
        return jsonify({"error": "Not Found", "message": str(exc)}), 404


@live_data_bp.get("/analytics")
def analytics():
    dataset_id = request.args.get("dataset_id")
    run_id = request.args.get("run_id")
    try:
        return jsonify(get_run_analytics(dataset_id=dataset_id, run_id=run_id)), 200
    except ValueError as exc:
        return jsonify({"error": "Not Found", "message": str(exc)}), 404


@live_data_bp.get("/creatives")
def creatives():
    dataset_id = request.args.get("dataset_id")
    run_id = request.args.get("run_id")
    try:
        return jsonify(get_creative_inventory(dataset_id=dataset_id, run_id=run_id)), 200
    except ValueError as exc:
        return jsonify({"error": "Not Found", "message": str(exc)}), 404


@live_data_bp.get("/experiments")
def experiments():
    dataset_id = request.args.get("dataset_id")
    run_id = request.args.get("run_id")
    try:
        return jsonify(get_experiments_data(dataset_id=dataset_id, run_id=run_id)), 200
    except ValueError as exc:
        return jsonify({"error": "Not Found", "message": str(exc)}), 404


@live_data_bp.get("/recommendations")
def recommendations():
    dataset_id = request.args.get("dataset_id")
    run_id = request.args.get("run_id")
    try:
        return jsonify(get_persisted_recommendations(dataset_id=dataset_id, run_id=run_id)), 200
    except ValueError as exc:
        return jsonify({"error": "Not Found", "message": str(exc)}), 404


@live_data_bp.get("/reports")
def reports():
    dataset_id = request.args.get("dataset_id")
    run_id = request.args.get("run_id")
    eval_id = request.args.get("eval_id")
    try:
        return jsonify(get_operational_report(dataset_id=dataset_id, run_id=run_id, eval_id=eval_id)), 200
    except ValueError as exc:
        return jsonify({"error": "Not Found", "message": str(exc)}), 404


@live_data_bp.get("/media/<path:rel_path>")
def serve_dataset_media(rel_path: str):
    """Safely serve local challenge media files strictly inside dataset/media/."""
    dataset_id = request.args.get("dataset_id")
    try:
        ds, _, _ = _resolve_context(dataset_id)
    except ValueError as exc:
        return jsonify({"error": "Not Found", "message": str(exc)}), 404

    ds_dir = Path(ds["dataset_dir"]).resolve()
    media_root = (ds_dir / "media").resolve()
    target = (ds_dir / rel_path).resolve()

    # Prevent path traversal outside dataset/media/
    if media_root not in target.parents or not target.exists() or not target.is_file():
        return jsonify({"error": "Not Found", "message": "Media file not found"}), 404

    return send_file(target)
