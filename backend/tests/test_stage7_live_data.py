"""Stage 7 backend tests for live challenge data endpoints and provenance."""

from pathlib import Path
import pytest
from app import create_app

CHALLENGE_DIR = Path(__file__).resolve().parents[3] / "hackerrank-orchestrate-december26"


@pytest.fixture()
def client(tmp_path):
    db_file = tmp_path / "test_stage7.db"
    app = create_app(
        env_name="testing",
        test_config={
            "DATABASE_PATH": str(db_file),
            "UPLOADS_DIR": str(tmp_path / "uploads"),
            "RUNS_OUTPUT_DIR": str(tmp_path / "runs"),
            "CHALLENGE_AGENT_DIR": str(CHALLENGE_DIR),
            "CHALLENGE_DATASET_DIR": str(CHALLENGE_DIR / "dataset"),
        },
    )
    with app.test_client() as test_client:
        yield test_client


def test_campaign_inventory_30_briefs_and_500_cases(client):
    resp = client.get("/api/campaigns?dataset_id=ds-challenge-500")
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["total_campaigns"] == 30
    assert sum(c["case_count"] for c in data["campaigns"]) == 500
    assert all(c["campaign_id"].startswith("campaign_") for c in data["campaigns"])


def test_live_endpoints_with_persisted_run(client):
    run_resp = client.post("/api/agent/run", json={"dataset_id": "ds-sample-37", "async": False})
    assert run_resp.status_code in (200, 201)
    run_id = run_resp.get_json()["id"]

    # Campaigns with run
    camps = client.get(f"/api/campaigns?dataset_id=ds-sample-37&run_id={run_id}").get_json()
    assert camps["run_id"] == run_id
    assert camps["total_campaigns"] == 30

    # Campaign detail
    detail_resp = client.get(f"/api/campaigns/campaign_02?dataset_id=ds-sample-37&run_id={run_id}")
    assert detail_resp.status_code == 200
    detail = detail_resp.get_json()
    assert detail["brief"]["campaign_id"] == "campaign_02"
    assert len(detail["ads"]) > 0

    # Analytics & budget reconciliation
    an = client.get(f"/api/analytics?dataset_id=ds-sample-37&run_id={run_id}").get_json()
    assert an["total_cases"] == 37
    assert an["completed_cases"] == 37
    assert round(an["allocated_budget_usd"] + an["unallocated_budget_usd"], 2) == round(an["total_request_budget_usd"], 2)
    assert len(an["daily_series"]) > 0

    # Creatives (honest metadata_only without VLM key)
    cr = client.get(f"/api/creatives?dataset_id=ds-sample-37&run_id={run_id}").get_json()
    assert cr["total_assets"] > 0
    assert cr["provider"]["visual_inspection_active"] is False

    # Experiments
    ex = client.get(f"/api/experiments?dataset_id=ds-sample-37&run_id={run_id}").get_json()
    assert ex["total_recorded_tests"] > 0

    # Recommendations
    rec = client.get(f"/api/recommendations?dataset_id=ds-sample-37&run_id={run_id}").get_json()
    assert rec["total"] > 0

    # Reports
    rep = client.get(f"/api/reports?dataset_id=ds-sample-37&run_id={run_id}").get_json()
    assert rep["agent_run"]["id"] == run_id


def test_invalid_ids_and_media_traversal_blocked(client):
    assert client.get("/api/campaigns?dataset_id=missing").status_code == 404
    assert client.get("/api/campaigns/campaign_999?dataset_id=ds-sample-37").status_code == 404
    assert client.get("/api/analytics?run_id=run-missing").status_code == 404
    assert client.get("/api/media/../../backend/app.py").status_code == 404
