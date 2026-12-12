"""Stage 5 tests for multimodal fallback, failure modes, hardened evaluator, and net_value audit."""

import csv
import json
import sys
from pathlib import Path

import pytest

CHALLENGE_DIR = Path(__file__).resolve().parents[3] / "hackerrank-orchestrate-december26"
if str(CHALLENGE_DIR / "code") not in sys.path:
    sys.path.insert(0, str(CHALLENGE_DIR / "code"))

from app import create_app
from app.agent.multimodal_provider import GeminiVisionProvider, OpenAIVisionProvider, select_creative_provider
from app.agent.net_value_audit import audit_unresolved_net_value_cases
from app.evaluator.hardened_checks import run_hardened_checks
from creative.providers import MockCreativeProvider


def test_provider_fallback_without_keys(monkeypatch):
    for k in ("GEMINI_API_KEY", "GOOGLE_API_KEY", "OPENAI_API_KEY", "VLM_PROVIDER"):
        monkeypatch.delenv(k, raising=False)
    provider = select_creative_provider()
    caps = provider.capabilities()
    assert caps.provider_name == "deterministic_local"
    assert caps.supports_images is False


def test_missing_and_unreadable_media_handling(tmp_path):
    provider = GeminiVisionProvider(api_key="dummy-key")
    missing = tmp_path / "does_not_exist.jpg"
    res_missing = provider.analyze(
        ad_id="ad_x",
        media_kind="image",
        ad_copy="Buy now",
        cta="Shop",
        asset_paths=[str(missing)],
        campaign_context="test",
    )
    assert res_missing.ok is False
    assert res_missing.status == "failed"

    empty_file = tmp_path / "corrupt.jpg"
    empty_file.write_bytes(b"")
    res_empty = provider.analyze(
        ad_id="ad_y",
        media_kind="image",
        ad_copy="Buy now",
        cta="Shop",
        asset_paths=[str(empty_file)],
        campaign_context="test",
    )
    assert res_empty.ok is False
    assert res_empty.status == "failed"


def test_malformed_model_json_response():
    mock = MockCreativeProvider(raw_json_override="{not-valid-json")
    res = mock.analyze(
        ad_id="ad_1",
        media_kind="image",
        ad_copy="Hello",
        cta="Learn more",
        asset_paths=[],
        campaign_context="test",
    )
    assert res.ok is False
    assert res.status == "failed"
    assert "Malformed" in (res.error_detail or "")


def test_hardened_evaluator_rejects_unsupported_visual_claim_and_bad_budget(tmp_path):
    ds_dir = CHALLENGE_DIR / "dataset"
    in_csv = ds_dir / "sample_marketing_requests.csv"
    bad_out = tmp_path / "bad_output.csv"

    with in_csv.open("r", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    first = rows[0]

    with bad_out.open("w", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        w.writerow([
            "case_id",
            "allocations_json",
            "unallocated_budget_usd",
            "decision_metrics_json",
            "creative_recommendations_json",
            "comparisons_json",
            "evidence_refs_json",
            "rationale",
        ])
        w.writerow([
            first["case_id"],
            json.dumps([{"ad_id": "ad_01", "scope_id": "scope_1", "amount_usd": 99999}]),
            "0",
            "[]",
            json.dumps([{"ad_id": "nonexistent_ad_999", "recommendation": "visually verified in pixels"}]),
            "[]",
            json.dumps([{"source_id": "brief_1"}]),
            "Visually verified in pixels without VLM.",
        ])

    res = run_hardened_checks(
        dataset_dir=ds_dir,
        input_csv=in_csv,
        output_csv=bad_out,
        vlm_images_available=False,
        vlm_videos_available=False,
    )
    assert res["status"] == "FAIL"
    checks = {f["check"] for f in res["failures"]}
    assert "budget_balance" in checks
    assert "unsupported_visual_claim" in checks
    assert "invalid_media_ref" in checks


def test_unresolved_net_value_cases_preserved_unallocated():
    ds_dir = CHALLENGE_DIR / "dataset"
    audit = audit_unresolved_net_value_cases(
        dataset_dir=ds_dir,
        input_csv=ds_dir / "marketing_requests.csv",
        output_csv=CHALLENGE_DIR / "output.csv",
    )
    assert audit["unresolved_count"] == 10
    for c in audit["cases"]:
        assert c["solvable"] is False
        assert c["unallocated_budget_usd"] == c["budget_usd"]


def test_providers_endpoint_hides_secrets(tmp_path):
    app = create_app(
        env_name="testing",
        test_config={
            "DATABASE_PATH": str(tmp_path / "p.db"),
            "CHALLENGE_AGENT_DIR": str(CHALLENGE_DIR),
            "CHALLENGE_DATASET_DIR": str(CHALLENGE_DIR / "dataset"),
        },
    )
    with app.test_client() as client:
        resp = client.get("/api/agent/providers")
        assert resp.status_code == 200
        body = resp.get_json()
        assert body["status"] == "ok"
        assert "api_key" not in json.dumps(body).lower()
