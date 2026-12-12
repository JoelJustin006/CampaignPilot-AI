"""Environment-based configuration for the CampaignPilot AI Flask backend."""

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent
INSTANCE_DIR = BASE_DIR / "instance"


class BaseConfig:
    """Base configuration shared across environments."""

    APPLICATION_NAME = "CampaignPilot AI"
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-campaignpilot-secret-key")
    JSON_SORT_KEYS = False
    DATABASE_PATH = os.getenv("DATABASE_PATH", str(INSTANCE_DIR / "campaignpilot.db"))
    CORS_ORIGINS = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
        ).split(",")
        if origin.strip()
    ]


class DevelopmentConfig(BaseConfig):
    """Development environment configuration."""

    DEBUG = True
    TESTING = False


class TestingConfig(BaseConfig):
    """Testing environment configuration."""

    DEBUG = False
    TESTING = True
    DATABASE_PATH = str(INSTANCE_DIR / "campaignpilot_test.db")


class ProductionConfig(BaseConfig):
    """Production environment configuration."""

    DEBUG = False
    TESTING = False


CONFIG_MAP = {
    "development": DevelopmentConfig,
    "testing": TestingConfig,
    "production": ProductionConfig,
}


def get_config(env_name: str | None = None):
    """Return the config class matching env_name or FLASK_ENV."""
    key = (env_name or os.getenv("FLASK_ENV", "development")).lower()
    return CONFIG_MAP.get(key, DevelopmentConfig)
