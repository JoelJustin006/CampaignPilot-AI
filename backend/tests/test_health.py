"""Stage 2 backend tests for health-check, CORS, SQLite init, and error handling."""

import pytest
from app import create_app
from app.models.database import get_db


@pytest.fixture()
def client(tmp_path):
    db_file = tmp_path / "test_campaignpilot.db"
    app = create_app(
        env_name="testing",
        test_config={
            "DATABASE_PATH": str(db_file),
            "CORS_ORIGINS": ["http://localhost:5173"],
        },
    )
    with app.test_client() as test_client:
        yield test_client, app, db_file


def test_health_endpoint(client):
    test_client, _, _ = client
    resp = test_client.get("/api/health")
    assert resp.status_code == 200
    assert resp.get_json() == {
        "status": "ok",
        "application": "CampaignPilot AI",
        "backend": "flask",
    }


def test_cors_headers_on_api_health(client):
    test_client, _, _ = client
    resp = test_client.get("/api/health", headers={"Origin": "http://localhost:5173"})
    assert resp.status_code == 200
    assert resp.headers.get("Access-Control-Allow-Origin") == "http://localhost:5173"


def test_sqlite_initialized(client):
    _, app, db_file = client
    assert db_file.exists()
    with app.app_context():
        row = get_db().execute(
            "SELECT value FROM system_metadata WHERE key = 'schema_stage';"
        ).fetchone()
        assert row is not None
        assert row["value"] == "stage_2_initialized"


def test_not_found_returns_json(client):
    test_client, _, _ = client
    resp = test_client.get("/api/non-existent-endpoint")
    assert resp.status_code == 404
    data = resp.get_json()
    assert data["status"] == 404
    assert data["error"] == "Not Found"
