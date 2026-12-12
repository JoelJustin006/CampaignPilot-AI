"""Live challenge data API endpoints (campaigns, analytics, creatives, experiments, recommendations, reports, media)."""

from __future__ import annotations

import mimetypes
from pathlib import Path
from flask import Blueprint, jsonify, request, send_file

from app.services.live_data_service import (
    ContextMismatchError,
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


def _handle_context_call(fn, *args, **kwargs):
    try:
        return jsonify(fn(*args, **kwargs)), 200
    except ContextMismatchError as exc:
        return jsonify({"error": "Bad Request", "message": str(exc)}), 400
    except ValueError as exc:
        return jsonify({"error": "Not Found", "message": str(exc)}), 404


@live_data_bp.get("/campaigns")
def list_campaigns():
    return _handle_context_call(
        get_campaign_inventory,
        dataset_id=request.args.get("dataset_id"),
        run_id=request.args.get("run_id"),
    )


@live_data_bp.get("/campaigns/<campaign_id>")
def campaign_detail(campaign_id: str):
    return _handle_context_call(
        get_campaign_detail,
        campaign_id,
        dataset_id=request.args.get("dataset_id"),
        run_id=request.args.get("run_id"),
    )


@live_data_bp.get("/analytics")
def analytics():
    return _handle_context_call(
        get_run_analytics,
        dataset_id=request.args.get("dataset_id"),
        run_id=request.args.get("run_id"),
    )


@live_data_bp.get("/creatives")
def creatives():
    return _handle_context_call(
        get_creative_inventory,
        dataset_id=request.args.get("dataset_id"),
        run_id=request.args.get("run_id"),
    )


@live_data_bp.get("/experiments")
def experiments():
    return _handle_context_call(
        get_experiments_data,
        dataset_id=request.args.get("dataset_id"),
        run_id=request.args.get("run_id"),
    )


@live_data_bp.get("/recommendations")
def recommendations():
    return _handle_context_call(
        get_persisted_recommendations,
        dataset_id=request.args.get("dataset_id"),
        run_id=request.args.get("run_id"),
    )


@live_data_bp.get("/reports")
def reports():
    return _handle_context_call(
        get_operational_report,
        dataset_id=request.args.get("dataset_id"),
        run_id=request.args.get("run_id"),
        eval_id=request.args.get("eval_id"),
    )


MEDIA_MIME_FALLBACKS = {
    ".mp4": "video/mp4",
    ".mov": "video/quicktime",
    ".webm": "video/webm",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
}


@live_data_bp.get("/media/<path:rel_path>")
def serve_dataset_media(rel_path: str):
    """Safely serve local challenge media files strictly inside dataset/media/ with HTTP Range support."""
    dataset_id = request.args.get("dataset_id")
    try:
        ds, _, _ = _resolve_context(dataset_id)
    except ContextMismatchError as exc:
        return jsonify({"error": "Bad Request", "message": str(exc)}), 400
    except ValueError as exc:
        return jsonify({"error": "Not Found", "message": str(exc)}), 404

    ds_dir = Path(ds["dataset_dir"]).resolve()
    media_root = (ds_dir / "media").resolve()
    target = (ds_dir / rel_path).resolve()

    if media_root not in target.parents or not target.exists() or not target.is_file():
        return jsonify({"error": "Not Found", "message": "Media file not found"}), 404

    ext = target.suffix.lower()
    guessed_mime, _ = mimetypes.guess_type(str(target))
    mimetype = MEDIA_MIME_FALLBACKS.get(ext) or guessed_mime or "application/octet-stream"

    resp = send_file(target, mimetype=mimetype, conditional=True)
    resp.headers["Accept-Ranges"] = "bytes"
    return resp
