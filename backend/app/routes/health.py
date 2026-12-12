"""Health-check API blueprint."""

from flask import Blueprint, jsonify
from app.models.database import get_db

health_bp = Blueprint("health", __name__, url_prefix="/api")


@health_bp.get("/health")
def health_check():
    """Return backend health status and verify SQLite connectivity."""
    db = get_db()
    db.execute("SELECT 1;").fetchone()
    return (
        jsonify(
            {
                "status": "ok",
                "application": "CampaignPilot AI",
                "backend": "flask",
            }
        ),
        200,
    )
