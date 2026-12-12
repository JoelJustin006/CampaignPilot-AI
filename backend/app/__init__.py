"""Flask application factory for CampaignPilot AI."""

from pathlib import Path
from dotenv import load_dotenv
from flask import Flask, jsonify
from flask_cors import CORS
from werkzeug.exceptions import HTTPException

from app.agent.agent_service import ensure_default_datasets
from app.config.settings import get_config
from app.models.database import close_db, init_db
from app.routes.agent import agent_bp
from app.routes.auth import auth_bp
from app.routes.datasets import datasets_bp
from app.routes.evaluation import evaluation_bp
from app.routes.exports import exports_bp
from app.routes.health import health_bp
from app.routes.live_data import live_data_bp


def create_app(env_name: str | None = None, test_config: dict | None = None) -> Flask:
    """Create and configure the Flask application instance."""
    load_dotenv()

    app = Flask(
        __name__,
        instance_path=str(Path(__file__).resolve().parent.parent / "instance"),
        instance_relative_config=True,
    )
    app.config.from_object(get_config(env_name))
    if test_config:
        app.config.update(test_config)

    CORS(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=True,
    )

    app.teardown_appcontext(close_db)
    app.register_blueprint(health_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(datasets_bp)
    app.register_blueprint(agent_bp)
    app.register_blueprint(evaluation_bp)
    app.register_blueprint(exports_bp)
    app.register_blueprint(live_data_bp)

    register_error_handlers(app)

    with app.app_context():
        init_db()
        ensure_default_datasets(app)

    return app


def register_error_handlers(app: Flask) -> None:
    """Register centralized JSON error handlers."""

    @app.errorhandler(HTTPException)
    def handle_http_exception(exc: HTTPException):
        return (
            jsonify(
                {
                    "error": exc.name,
                    "message": exc.description,
                    "status": exc.code,
                }
            ),
            exc.code or 500,
        )

    @app.errorhandler(Exception)
    def handle_unexpected_exception(exc: Exception):
        app.logger.exception("Unhandled exception: %s", exc)
        return (
            jsonify(
                {
                    "error": "Internal Server Error",
                    "message": "An unexpected server error occurred.",
                    "status": 500,
                }
            ),
            500,
        )
