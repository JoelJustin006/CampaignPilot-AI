"""Stage 4 integration tests for challenge agent, evaluator, datasets, and CSV export."""

import csv
import io
import json
from pathlib import Path

import pytest
from app import create_app

CHALLENGE_DIR = Path(__file__).resolve().parents[3] / "hackerrank-orchestrate-december26"


@pytest.fixture()
def client(tmp_path):
    db_file = tmp_path / "test_stage4.db"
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


def test_agent_health_and_datasets_discovered(client):
    resp = client.get("/api/agent/health")
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["status"] == "ok"
    assert data["provider"]["name"] == "deterministic_local"

    ds_resp = client.get("/api/datasets")
    assert ds_resp.status_code == 200
    datasets = ds_resp.get_json()["datasets"]
    ids = {d["id"] for d in datasets}
    assert "ds-challenge-500" in ids
    assert "ds-sample-37" in ids


def test_sample_37_agent_run_eval_and_export(client):
    run_resp = client.post(
        "/api/agent/run",
        json={"dataset_id": "ds-sample-37", "async": False},
    )
    assert run_resp.status_code in (200, 201)
    run_id = run_resp.get_json()["id"]

    cases_resp = client.get(f"/api/agent/runs/{run_id}/cases?limit=50")
    assert cases_resp.status_code == 200
    cases_data = cases_resp.get_json()
    assert cases_data["total"] == 37
    assert len(cases_data["cases"]) == 37

    first_case = cases_data["cases"][0]
    assert isinstance(first_case["allocations"], list)
    assert isinstance(first_case["evidence_refs"], list)
    assert len(first_case["evidence_refs"]) > 0

    export_resp = client.get(f"/api/exports/output/{run_id}")
    assert export_resp.status_code == 200
    text = export_resp.data.decode("utf-8")
    reader = list(csv.reader(io.StringIO(text)))
    assert reader[0] == [
        "case_id",
        "allocations_json",
        "unallocated_budget_usd",
        "decision_metrics_json",
        "creative_recommendations_json",
        "comparisons_json",
        "evidence_refs_json",
        "rationale",
    ]
    assert len(reader) == 38  # header + 37 rows

    eval_resp = client.post(
        "/api/evaluation/run",
        json={"agent_run_id": run_id, "async": False},
    )
    assert eval_resp.status_code in (200, 201)
    eval_id = eval_resp.get_json()["id"]

    eval_detail = client.get(f"/api/evaluation/runs/{eval_id}").get_json()
    assert eval_detail["status"] == "completed"
    assert eval_detail["total_cases"] == 37
    assert eval_detail["passed_cases"] == 37
    assert eval_detail["failed_cases"] == 0


def test_full_500_challenge_run_and_eval(client):
    run_resp = client.post(
        "/api/agent/run",
        json={"dataset_id": "ds-challenge-500", "async": False},
    )
    assert run_resp.status_code in (200, 201)
    run_id = run_resp.get_json()["id"]

    export_resp = client.get(f"/api/exports/output/{run_id}")
    assert export_resp.status_code == 200
    reader = list(csv.reader(io.StringIO(export_resp.data.decode("utf-8"))))
    assert len(reader) == 501  # header + 500 rows

    eval_resp = client.post(
        "/api/evaluation/run",
        json={"agent_run_id": run_id, "async": False},
    )
    assert eval_resp.status_code in (200, 201)
    eval_id = eval_resp.get_json()["id"]

    eval_detail = client.get(f"/api/evaluation/runs/{eval_id}").get_json()
    assert eval_detail["total_cases"] == 500
    assert eval_detail["passed_cases"] == 500
    assert eval_detail["failed_cases"] == 0
