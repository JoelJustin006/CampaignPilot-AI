"""Dataset registration and asynchronous agent execution service."""

from __future__ import annotations

import json
import threading
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from app.agent.engine_adapter import execute_challenge_agent, inspect_dataset
from app.models.database import get_db, open_db_connection


def _utc_now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")


def ensure_default_datasets(app) -> None:
    """Register the existing challenge datasets (500-case & 37-sample) if not yet recorded."""
    challenge_dir = Path(app.config["CHALLENGE_AGENT_DIR"])
    dataset_dir = Path(app.config["CHALLENGE_DATASET_DIR"])
    if not dataset_dir.exists():
        return

    db = get_db()
    existing = db.execute("SELECT id FROM datasets").fetchall()
    existing_ids = {r["id"] for r in existing}

    candidates = [
        ("ds-challenge-500", "Challenge Dataset (500 Scored Cases)", dataset_dir / "marketing_requests.csv"),
        ("ds-sample-37", "Sample Marketing Requests (37 Cases)", dataset_dir / "sample_marketing_requests.csv"),
    ]

    for ds_id, name, csv_path in candidates:
        if ds_id in existing_ids or not csv_path.exists():
            continue
        try:
            info = inspect_dataset(
                challenge_dir=challenge_dir,
                csv_path=csv_path,
                dataset_dir=dataset_dir,
            )
            db.execute(
                """
                INSERT INTO datasets (
                    id, name, source_type, csv_path, dataset_dir, media_dir,
                    case_count, campaign_count, validation_status, validation_summary_json
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    ds_id,
                    name,
                    "challenge_local",
                    str(csv_path.resolve()),
                    str(dataset_dir.resolve()),
                    info["media_dir"],
                    info["case_count"],
                    info["campaign_count"],
                    info["validation_status"],
                    json.dumps(info),
                ),
            )
        except Exception:
            continue
    db.commit()


def register_uploaded_dataset(
    *,
    name: str,
    csv_path: Path,
    dataset_dir: Path,
    challenge_dir: Path,
) -> Dict[str, Any]:
    """Validate and persist an uploaded CSV dataset in SQLite."""
    info = inspect_dataset(
        challenge_dir=challenge_dir,
        csv_path=csv_path,
        dataset_dir=dataset_dir,
    )
    ds_id = f"ds-{uuid.uuid4().hex[:10]}"
    db = get_db()
    db.execute(
        """
        INSERT INTO datasets (
            id, name, source_type, csv_path, dataset_dir, media_dir,
            case_count, campaign_count, validation_status, validation_summary_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            ds_id,
            name,
            "uploaded_csv",
            str(csv_path.resolve()),
            str(dataset_dir.resolve()),
            info["media_dir"],
            info["case_count"],
            info["campaign_count"],
            info["validation_status"],
            json.dumps(info),
        ),
    )
    db.commit()
    return {"id": ds_id, "name": name, **info}


def start_agent_run(
    *,
    dataset_id: str,
    db_path: str,
    challenge_dir: str,
    runs_output_dir: str,
    run_async: bool = True,
) -> Dict[str, Any]:
    """Create an agent run record and execute the challenge agent."""
    db = get_db()
    ds = db.execute("SELECT * FROM datasets WHERE id = ?", (dataset_id,)).fetchone()
    if ds is None:
        raise ValueError(f"Dataset not found: {dataset_id}")

    run_id = f"run-{uuid.uuid4().hex[:10]}"
    run_dir = Path(runs_output_dir) / run_id
    run_dir.mkdir(parents=True, exist_ok=True)
    output_csv_path = str((run_dir / "output.csv").resolve())
    usage_report_path = str((run_dir / "usage_report.md").resolve())

    db.execute(
        """
        INSERT INTO agent_runs (
            id, dataset_id, status, total_cases, completed_cases, failed_cases,
            output_csv_path, usage_report_path
        ) VALUES (?, ?, 'running', ?, 0, 0, ?, ?)
        """,
        (run_id, dataset_id, ds["case_count"], output_csv_path, usage_report_path),
    )
    db.commit()

    def _worker():
        conn = open_db_connection(db_path)
        try:
            rows, _schema = execute_challenge_agent(
                challenge_dir=challenge_dir,
                dataset_dir=ds["dataset_dir"],
                input_csv=ds["csv_path"],
                output_csv=output_csv_path,
                usage_report_path=usage_report_path,
            )
            conn.executemany(
                """
                INSERT INTO agent_run_cases (
                    run_id, case_id, campaign_id, status, allocations_json,
                    unallocated_budget_usd, decision_metrics_json,
                    creative_recommendations_json, comparisons_json,
                    evidence_refs_json, rationale
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                [
                    (
                        run_id,
                        r["case_id"],
                        r["campaign_id"],
                        r["status"],
                        r["allocations_json"],
                        r["unallocated_budget_usd"],
                        r["decision_metrics_json"],
                        r["creative_recommendations_json"],
                        r["comparisons_json"],
                        r["evidence_refs_json"],
                        r["rationale"],
                    )
                    for r in rows
                ],
            )
            conn.execute(
                """
                UPDATE agent_runs
                SET status = 'completed', completed_cases = ?, failed_cases = 0, finished_at = ?
                WHERE id = ?
                """,
                (len(rows), _utc_now(), run_id),
            )
            conn.commit()
        except Exception as exc:
            conn.execute(
                """
                UPDATE agent_runs
                SET status = 'failed', error_message = ?, finished_at = ?
                WHERE id = ?
                """,
                (str(exc), _utc_now(), run_id),
            )
            conn.commit()
        finally:
            conn.close()

    if run_async:
        t = threading.Thread(target=_worker, daemon=True)
        t.start()
    else:
        _worker()

    return {
        "id": run_id,
        "dataset_id": dataset_id,
        "status": "running" if run_async else "completed",
        "total_cases": ds["case_count"],
        "output_csv_path": output_csv_path,
    }
