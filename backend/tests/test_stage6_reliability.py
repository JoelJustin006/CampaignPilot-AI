"""Stage 6 reliability, failure-mode, security, and strict schema verification tests."""

import csv
import io
import json
from pathlib import Path

import pytest
from app import create_app
from app.agent.engine_adapter import inspect_dataset, validate_output_csv_schema
from app.agent.multimodal_provider import GeminiVisionProvider

CHALLENGE_DIR = Path(__file__).resolve().parents[3] / "hackerrank-orchestrate-december26"


@pytest.fixture()
def client(tmp_path):
    db_file = tmp_path / "test_stage6.db"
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
        yield test_client, tmp_path


def test_upload_rejects_non_csv_and_missing_columns(client):
    test_client, _ = client

    # Non-CSV extension
    resp = test_client.post(
        "/api/datasets/upload",
        data={"file": (io.BytesIO(b"hello"), "notes.txt")},
        content_type="multipart/form-data",
    )
    assert resp.status_code == 400
    assert "csv" in resp.get_json()["message"].lower()

    # CSV missing required columns
    resp2 = test_client.post(
        "/api/datasets/upload",
        data={"file": (io.BytesIO(b"col_a,col_b\n1,2\n"), "bad_cols.csv")},
        content_type="multipart/form-data",
    )
    assert resp2.status_code == 400
    assert resp2.get_json()["error"] == "Validation Error"


def test_upload_empty_csv_and_duplicate_case_ids(client):
    test_client, _ = client

    # Empty CSV (header only, 0 rows)
    header = "case_id,campaign_id,question,as_of,decision_deadline,budget_usd,objective,success_event,outcome_value_usd,incentive_cost_usd,secondary_metric,secondary_operator,secondary_limit_pct\n"
    resp_empty = test_client.post(
        "/api/datasets/upload",
        data={"file": (io.BytesIO(header.encode("utf-8")), "empty.csv")},
        content_type="multipart/form-data",
    )
    assert resp_empty.status_code == 201
    assert resp_empty.get_json()["validation_status"] == "warning"

    # Duplicate case_id CSV fails cleanly during agent run (no partial success)
    dup_csv = (
        header
        + "case_dup,campaign_01,Q?,2026-12-01,2026-12-10,100,cost_per_outcome,purchase,,,return_rate,<=,8\n"
        + "case_dup,campaign_01,Q?,2026-12-01,2026-12-10,100,cost_per_outcome,purchase,,,return_rate,<=,8\n"
    )
    up = test_client.post(
        "/api/datasets/upload",
        data={"file": (io.BytesIO(dup_csv.encode("utf-8")), "dup.csv")},
        content_type="multipart/form-data",
    )
    assert up.status_code == 201
    ds_id = up.get_json()["id"]

    run_resp = test_client.post(
        "/api/agent/run",
        json={"dataset_id": ds_id, "async": False},
    )
    run_id = run_resp.get_json()["id"]
    detail = test_client.get(f"/api/agent/runs/{run_id}").get_json()
    assert detail["status"] == "failed"
    assert "Duplicate" in (detail["error_message"] or "") or "exited with code 1" in (detail["error_message"] or "")


def test_missing_sqlite_detected_by_inspect_dataset(tmp_path):
    empty_ds_dir = tmp_path / "empty_ds"
    empty_ds_dir.mkdir()
    sample_csv = CHALLENGE_DIR / "dataset" / "sample_marketing_requests.csv"
    res = inspect_dataset(
        challenge_dir=CHALLENGE_DIR,
        csv_path=sample_csv,
        dataset_dir=empty_ds_dir,
    )
    assert res["validation_status"] == "warning"
    assert len(res["missing_sqlite"]) == 8


def test_corrupt_video_and_invalid_endpoints(client):
    test_client, tmp_path = client

    # Corrupt 0-byte video
    corrupt_vid = tmp_path / "corrupt.mp4"
    corrupt_vid.write_bytes(b"")
    vlm = GeminiVisionProvider(api_key="dummy")
    res = vlm.analyze(
        ad_id="ad_vid",
        media_kind="video",
        ad_copy="Watch",
        cta="Learn more",
        asset_paths=[str(corrupt_vid)],
        campaign_context="test",
    )
    assert res.ok is False
    assert res.status == "failed"

    # Invalid dataset ID
    r_ds = test_client.post("/api/agent/run", json={"dataset_id": "ds-does-not-exist", "async": False})
    assert r_ds.status_code == 404

    # Nonexistent export run
    r_exp = test_client.get("/api/exports/output/run-does-not-exist")
    assert r_exp.status_code == 404

    # Nonexistent evaluation target
    r_ev = test_client.post("/api/evaluation/run", json={"agent_run_id": "run-does-not-exist", "async": False})
    assert r_ev.status_code == 400


def test_invalid_json_in_output_csv_rejected(tmp_path):
    bad_csv = tmp_path / "bad_json.csv"
    bad_csv.write_text(
        "case_id,allocations_json,unallocated_budget_usd,decision_metrics_json,creative_recommendations_json,comparisons_json,evidence_refs_json,rationale\n"
        "case_1,{bad-json,100,[],[],[],[],rationale\n",
        encoding="utf-8",
    )
    res = validate_output_csv_schema(bad_csv, ["case_1"])
    assert res["valid"] is False
    assert any("invalid JSON" in e for e in res["errors"])


def test_500_output_csv_strict_budget_and_non_negative_allocations():
    ds_dir = CHALLENGE_DIR / "dataset"
    out_csv = CHALLENGE_DIR / "output.csv"
    in_csv = ds_dir / "marketing_requests.csv"

    with in_csv.open("r", encoding="utf-8") as f:
        budgets = {r["case_id"]: float(r["budget_usd"]) for r in csv.DictReader(f)}

    with out_csv.open("r", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))

    assert len(rows) == 500
    assert len({r["case_id"] for r in rows}) == 500

    for row in rows:
        cid = row["case_id"]
        allocs = json.loads(row["allocations_json"])
        unalloc = float(row["unallocated_budget_usd"])
        assert unalloc >= 0
        for a in allocs:
            assert float(a["allocation_usd"]) >= 0
        total = round(sum(float(a["allocation_usd"]) for a in allocs) + unalloc, 2)
        assert abs(total - round(budgets[cid], 2)) <= 0.01
