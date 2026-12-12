"""Tests for Flask SQLite authentication endpoints (/api/auth/*)."""

from pathlib import Path
import pytest
from app import create_app

CHALLENGE_DIR = Path(__file__).resolve().parents[3] / "hackerrank-orchestrate-december26"


@pytest.fixture()
def client(tmp_path):
    app = create_app(
        env_name="testing",
        test_config={
            "DATABASE_PATH": str(tmp_path / "test_auth.db"),
            "CHALLENGE_AGENT_DIR": str(CHALLENGE_DIR),
            "CHALLENGE_DATASET_DIR": str(CHALLENGE_DIR / "dataset"),
        },
    )
    with app.test_client() as test_client:
        yield test_client


def test_register_login_me_and_logout_flow(client):
    # Register valid user
    reg = client.post(
        "/api/auth/register",
        json={
            "full_name": "Priya Raghavan",
            "email": "priya@northwind.co",
            "password": "StrongPassword123!",
        },
    )
    assert reg.status_code == 201
    reg_data = reg.get_json()
    assert reg_data["user"]["email"] == "priya@northwind.co"
    token = reg_data["token"]
    assert token

    # Duplicate email -> 409
    dup = client.post(
        "/api/auth/register",
        json={
            "full_name": "Priya Duplicate",
            "email": "priya@northwind.co",
            "password": "StrongPassword123!",
        },
    )
    assert dup.status_code == 409

    # /me with token -> 200
    me_ok = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_ok.status_code == 200
    assert me_ok.get_json()["user"]["full_name"] == "Priya Raghavan"

    # Logout invalidates token
    out = client.post("/api/auth/logout", headers={"Authorization": f"Bearer {token}"})
    assert out.status_code == 200
    me_after = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_after.status_code == 401

    # Login with wrong password -> 401
    bad_pw = client.post(
        "/api/auth/login",
        json={"email": "priya@northwind.co", "password": "wrong"},
    )
    assert bad_pw.status_code == 401

    # Login with valid credentials -> 200
    ok_login = client.post(
        "/api/auth/login",
        json={"email": "priya@northwind.co", "password": "StrongPassword123!"},
    )
    assert ok_login.status_code == 200
    assert ok_login.get_json()["token"]
