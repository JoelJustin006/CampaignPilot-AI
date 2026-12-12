"""Asynchronous evaluation execution service."""

from __future__ import annotations

import json
import threading
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict

from app.evaluator.evaluator_adapter import execute_challenge_evaluator
from app.models.database import get_db, open_db_connection


def _utc_now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")


def start_evaluation_run(
    *,
    agent_run_id: str,
    db_path: str,
    challenge_dir: str,
    runs_output_dir: str,
    run_async: bool = True,
) -> Dict[str, Any]:
    """Run the independent challenge evaluator against a completed agent run."""
    db = get_db()
    run = db.execute("SELECT * FROM agent_runs WHERE id = ?", (agent_run_id,)).fetchone()
    if run is None:
        raise ValueError(f"Agent run not found: {agent_run_id}")
    if run["status"] != "completed" or not run["output_csv_path"]:
        raise ValueError("Agent run must be completed with a valid output.csv before evaluation.")

    ds = db.execute("SELECT * FROM datasets WHERE id = ?", (run["dataset_id"],)).fetchone()
    if ds is None:
        raise ValueError(f"Dataset not found for agent run: {run['dataset_id']}")

    eval_id = f"eval-{uuid.uuid4().hex[:10]}"
    report_path = str((Path(runs_output_dir) / agent_run_id / f"evaluation_{eval_id}.md").resolve())

    db.execute(
        """
        INSERT INTO evaluation_runs (
            id, agent_run_id, dataset_id, status, total_cases, report_path
        ) VALUES (?, ?, ?, 'running', ?, ?)
        """,
        (eval_id, agent_run_id, ds["id"], run["total_cases"], report_path),
    )
    db.commit()

    def _worker():
        conn = open_db_connection(db_path)
        try:
            result = execute_challenge_evaluator(
                challenge_dir=challenge_dir,
                dataset_dir=ds["dataset_dir"],
                input_csv=ds["csv_path"],
                output_csv=run["output_csv_path"],
                report_path=report_path,
            )
            summary = result["summary"]
            cases = result["cases"]

            conn.executemany(
                """
                INSERT INTO evaluation_cases (
                    eval_run_id, case_id, verdict, evidence_ok, reasoning_ok, decision_ok, reason
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                [
                    (
                        eval_id,
                        c["case_id"],
                        c["verdict"],
                        c["evidence_ok"],
                        c["reasoning_ok"],
                        c["decision_ok"],
                        c["reason"],
                    )
                    for c in cases
                ],
            )
            conn.execute(
                """
                UPDATE evaluation_runs
                SET status = 'completed', total_cases = ?, passed_cases = ?,
                    failed_cases = ?, warning_count = ?, summary_json = ?, finished_at = ?
                WHERE id = ?
                """,
                (
                    summary["total_cases"],
                    summary["passed_cases"],
                    summary["failed_cases"],
                    summary["warning_count"],
                    json.dumps(summary),
                    _utc_now(),
                    eval_id,
                ),
            )
            conn.commit()
        except Exception as exc:
            conn.execute(
                """
                UPDATE evaluation_runs
                SET status = 'failed', error_message = ?, finished_at = ?
                WHERE id = ?
                """,
                (str(exc), _utc_now(), eval_id),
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
        "id": eval_id,
        "agent_run_id": agent_run_id,
        "dataset_id": ds["id"],
        "status": "running" if run_async else "completed",
    }
