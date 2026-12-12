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
    assert client.get("/api/reports?eval_id=eval-missing").status_code == 404
    assert client.get("/api/media/../../backend/app.py").status_code == 404


def test_strict_context_relationship_validation_and_auto_resolution(client):
    # Create Run A on ds-sample-37 and Eval A on Run A
    run_a = client.post("/api/agent/run", json={"dataset_id": "ds-sample-37", "async": False}).get_json()["id"]
    eval_a = client.post("/api/evaluation/run", json={"agent_run_id": run_a, "async": False}).get_json()["id"]

    # Create Run B on ds-sample-37 and Eval B on Run B
    run_b = client.post("/api/agent/run", json={"dataset_id": "ds-sample-37", "async": False}).get_json()["id"]
    eval_b = client.post("/api/evaluation/run", json={"agent_run_id": run_b, "async": False}).get_json()["id"]

    # Create Run C on ds-challenge-500 and Eval C on Run C
    run_c = client.post("/api/agent/run", json={"dataset_id": "ds-challenge-500", "async": False}).get_json()["id"]
    eval_c = client.post("/api/evaluation/run", json={"agent_run_id": run_c, "async": False}).get_json()["id"]

    # 1. Valid dataset + valid associated run
    ok_resp = client.get(f"/api/analytics?dataset_id=ds-sample-37&run_id={run_a}")
    assert ok_resp.status_code == 200
    assert ok_resp.get_json()["run_id"] == run_a

    # 2. Dataset A + Run B belonging to Dataset B -> HTTP 400 across live endpoints
    for ep in ("/api/campaigns", "/api/analytics", "/api/creatives", "/api/experiments", "/api/recommendations", "/api/reports"):
        mismatch = client.get(f"{ep}?dataset_id=ds-challenge-500&run_id={run_a}")
        assert mismatch.status_code == 400
        assert "belongs to dataset" in mismatch.get_json()["message"]

    # 3. Valid dataset + evaluation belonging to another dataset -> HTTP 400
    ev_ds_mismatch = client.get(f"/api/reports?dataset_id=ds-challenge-500&eval_id={eval_a}")
    assert ev_ds_mismatch.status_code == 400
    assert "belongs to dataset" in ev_ds_mismatch.get_json()["message"]

    # 4. Valid run + evaluation belonging to another run -> HTTP 400
    ev_run_mismatch = client.get(f"/api/reports?dataset_id=ds-sample-37&run_id={run_a}&eval_id={eval_b}")
    assert ev_run_mismatch.status_code == 400
    assert "belongs to agent run" in ev_run_mismatch.get_json()["message"]

    # 4b. Explicit older evaluation without run_id resolves its associated run_a cleanly
    older_ev_resp = client.get(f"/api/reports?dataset_id=ds-sample-37&eval_id={eval_a}")
    assert older_ev_resp.status_code == 200
    older_ev_data = older_ev_resp.get_json()
    assert older_ev_data["evaluation_run"]["id"] == eval_a
    assert older_ev_data["agent_run"]["id"] == run_a

    # 5. Automatic latest-completed-run and matching eval selection when omitted
    auto_rep = client.get("/api/reports?dataset_id=ds-challenge-500").get_json()
    assert auto_rep["agent_run"]["id"] == run_c
    assert auto_rep["evaluation_run"]["id"] == eval_c

    # 6. Budget reconciliation on 500-case run
    an500 = client.get(f"/api/analytics?dataset_id=ds-challenge-500&run_id={run_c}").get_json()
    assert round(an500["allocated_budget_usd"] + an500["unallocated_budget_usd"], 2) == round(an500["total_request_budget_usd"], 2)

