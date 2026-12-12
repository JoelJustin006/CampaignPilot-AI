"""SQLite database connection and initialization helpers."""

import sqlite3
from pathlib import Path
from flask import current_app, g


def open_db_connection(db_path: str | Path) -> sqlite3.Connection:
    """Open a standalone SQLite connection with Row factory enabled."""
    path = Path(db_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def get_db() -> sqlite3.Connection:
    """Get or create a request-scoped SQLite connection."""
    if "db" not in g:
        g.db = open_db_connection(current_app.config["DATABASE_PATH"])
    return g.db


def close_db(_error=None) -> None:
    """Close the request-scoped SQLite connection if present."""
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db() -> None:
    """Initialize baseline SQLite metadata and Stage 4 persistence tables."""
    db = get_db()
    db.executescript(
        """
        CREATE TABLE IF NOT EXISTS system_metadata (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        INSERT OR IGNORE INTO system_metadata (key, value)
        VALUES ('schema_stage', 'stage_2_initialized');

        CREATE TABLE IF NOT EXISTS datasets (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            source_type TEXT NOT NULL,
            csv_path TEXT NOT NULL,
            dataset_dir TEXT NOT NULL,
            media_dir TEXT NOT NULL,
            case_count INTEGER NOT NULL DEFAULT 0,
            campaign_count INTEGER NOT NULL DEFAULT 0,
            validation_status TEXT NOT NULL DEFAULT 'valid',
            validation_summary_json TEXT NOT NULL DEFAULT '{}',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS agent_runs (
            id TEXT PRIMARY KEY,
            dataset_id TEXT NOT NULL,
            status TEXT NOT NULL,
            total_cases INTEGER NOT NULL DEFAULT 0,
            completed_cases INTEGER NOT NULL DEFAULT 0,
            failed_cases INTEGER NOT NULL DEFAULT 0,
            output_csv_path TEXT,
            usage_report_path TEXT,
            error_message TEXT,
            started_at TEXT DEFAULT CURRENT_TIMESTAMP,
            finished_at TEXT,
            FOREIGN KEY (dataset_id) REFERENCES datasets(id)
        );

        CREATE TABLE IF NOT EXISTS agent_run_cases (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            run_id TEXT NOT NULL,
            case_id TEXT NOT NULL,
            campaign_id TEXT,
            status TEXT NOT NULL,
            allocations_json TEXT NOT NULL,
            unallocated_budget_usd REAL NOT NULL DEFAULT 0,
            decision_metrics_json TEXT NOT NULL,
            creative_recommendations_json TEXT NOT NULL,
            comparisons_json TEXT NOT NULL,
            evidence_refs_json TEXT NOT NULL,
            rationale TEXT NOT NULL,
            FOREIGN KEY (run_id) REFERENCES agent_runs(id)
        );

        CREATE TABLE IF NOT EXISTS evaluation_runs (
            id TEXT PRIMARY KEY,
            agent_run_id TEXT NOT NULL,
            dataset_id TEXT NOT NULL,
            status TEXT NOT NULL,
            total_cases INTEGER NOT NULL DEFAULT 0,
            passed_cases INTEGER NOT NULL DEFAULT 0,
            failed_cases INTEGER NOT NULL DEFAULT 0,
            warning_count INTEGER NOT NULL DEFAULT 0,
            report_path TEXT,
            summary_json TEXT NOT NULL DEFAULT '{}',
            error_message TEXT,
            started_at TEXT DEFAULT CURRENT_TIMESTAMP,
            finished_at TEXT,
            FOREIGN KEY (agent_run_id) REFERENCES agent_runs(id),
            FOREIGN KEY (dataset_id) REFERENCES datasets(id)
        );

        CREATE TABLE IF NOT EXISTS evaluation_cases (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            eval_run_id TEXT NOT NULL,
            case_id TEXT NOT NULL,
            verdict TEXT NOT NULL,
            evidence_ok INTEGER NOT NULL,
            reasoning_ok INTEGER NOT NULL,
            decision_ok INTEGER NOT NULL,
            reason TEXT NOT NULL,
            FOREIGN KEY (eval_run_id) REFERENCES evaluation_runs(id)
        );

        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            full_name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS auth_sessions (
            token TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            expires_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );
        """
    )
    db.commit()
