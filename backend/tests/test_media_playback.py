"""Regression tests for dataset-aware media serving, MIME types, and HTTP Range seeking."""

import sqlite3
from pathlib import Path

import pytest
from app import create_app

CHALLENGE_DIR = Path(__file__).resolve().parents[3] / "hackerrank-orchestrate-december26"


@pytest.fixture()
def client(tmp_path):
    db_file = tmp_path / "test_media.db"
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
        yield test_client, app, tmp_path


def test_creatives_emit_dataset_aware_media_urls_and_serve_image_and_video(client):
    test_client, _, _ = client

    cr_resp = test_client.get("/api/creatives?dataset_id=ds-sample-37")
    assert cr_resp.status_code == 200
    creatives = cr_resp.get_json()["creatives"]

    img_item = next(c for c in creatives if c["media_type"] == "image" and c["media_url"])
    vid_item = next(c for c in creatives if c["media_type"] == "video" and c["media_url"])

    assert "dataset_id=ds-sample-37" in img_item["media_url"]
    assert "dataset_id=ds-sample-37" in vid_item["media_url"]

    # 1. Image serving
    img_res = test_client.get(img_item["media_url"])
    assert img_res.status_code == 200
    assert img_res.mimetype in ("image/jpeg", "image/png", "image/webp")

    # 2. Video serving with video/mp4 MIME type and Accept-Ranges
    vid_res = test_client.get(vid_item["media_url"])
    assert vid_res.status_code == 200
    assert vid_res.mimetype == "video/mp4"
    assert vid_res.headers.get("Accept-Ranges") == "bytes"

    # 3. HTTP Byte-Range seeking (206 Partial Content)
    range_res = test_client.get(vid_item["media_url"], headers={"Range": "bytes=0-1023"})
    assert range_res.status_code == 206
    assert range_res.headers.get("Content-Range", "").startswith("bytes 0-1023/")
    assert len(range_res.data) == 1024


def test_missing_media_traversal_and_cross_dataset_isolation(client):
    test_client, app, tmp_path = client

    # Missing video -> 404
    assert test_client.get("/api/media/media/nonexistent.mp4?dataset_id=ds-sample-37").status_code == 404

    # Path traversal -> 404
    assert test_client.get("/api/media/../../backend/app.py?dataset_id=ds-sample-37").status_code == 404

    # Cross-dataset isolation: register isolated dataset with empty media dir
    iso_dir = tmp_path / "iso_dataset"
    (iso_dir / "media").mkdir(parents=True)
    with app.app_context():
        from app.models.database import get_db

        db = get_db()
        db.execute(
            """
            INSERT INTO datasets (
                id, name, source_type, csv_path, dataset_dir, media_dir,
                case_count, campaign_count, validation_status, validation_summary_json
            ) VALUES (?, ?, 'uploaded_csv', ?, ?, ?, 0, 0, 'warning', '{}')
            """,
            ("ds-isolated", "Isolated", str(iso_dir / "empty.csv"), str(iso_dir), str(iso_dir / "media")),
        )
        db.commit()

    # Challenge video must NOT be served when requesting ds-isolated
    res = test_client.get("/api/media/media/stripe/share-a-payment-link-1683921193299585.mp4?dataset_id=ds-isolated")
    assert res.status_code == 404

    # Invalid dataset_id -> 404
    assert test_client.get("/api/media/media/stripe/share-a-payment-link-1683921193299585.mp4?dataset_id=ds-missing").status_code == 404

