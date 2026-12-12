"""Environment-based configuration for the CampaignPilot AI Flask backend."""

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent
PROJECT_ROOT = BASE_DIR.parent
DEFAULT_CHALLENGE_DIR = PROJECT_ROOT.parent / "hackerrank-orchestrate-december26"


class BaseConfig:
    """Shared base configuration."""

    SECRET_KEY = os.getenv("SECRET_KEY", "campaignpilot-dev-secret-key")
    JSON_SORT_KEYS = False
    DATABASE_PATH = os.getenv(
        "DATABASE_PATH",
        str(BASE_DIR / "instance" / "campaignpilot.db"),
    )
    CORS_ORIGINS = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173",
        ).split(",")
        if origin.strip()
    ]
    CHALLENGE_AGENT_DIR = os.getenv("CHALLENGE_AGENT_DIR", str(DEFAULT_CHALLENGE_DIR))
    CHALLENGE_DATASET_DIR = os.getenv(
        "CHALLENGE_DATASET_DIR",
        str(Path(os.getenv("CHALLENGE_AGENT_DIR", str(DEFAULT_CHALLENGE_DIR))) / "dataset"),
    )
    UPLOADS_DIR = os.getenv("UPLOADS_DIR", str(BASE_DIR / "instance" / "uploads"))
    RUNS_OUTPUT_DIR = os.getenv("RUNS_OUTPUT_DIR", str(BASE_DIR / "instance" / "runs"))


class DevelopmentConfig(BaseConfig):
    """Local development configuration."""

    DEBUG = True


class TestingConfig(BaseConfig):
    """Automated testing configuration."""

    TESTING = True
    DEBUG = False


class ProductionConfig(BaseConfig):
    """Production configuration."""

    DEBUG = False


CONFIG_MAP = {
    "development": DevelopmentConfig,
    "testing": TestingConfig,
    "production": ProductionConfig,
}


def get_config(env_name: str | None = None):
    """Return configuration class for the requested environment."""
    key = (env_name or os.getenv("FLASK_ENV", "development")).lower()
    return CONFIG_MAP.get(key, DevelopmentConfig)
