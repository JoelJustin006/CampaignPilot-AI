"""SQLite database connection and initialization helpers."""

import sqlite3
from pathlib import Path
from flask import current_app, g


def get_db() -> sqlite3.Connection:
    """Return a per-request SQLite connection with row factory enabled."""
    if "db" not in g:
        db_path = Path(current_app.config["DATABASE_PATH"])
        db_path.parent.mkdir(parents=True, exist_ok=True)
        conn = sqlite3.connect(str(db_path), detect_types=sqlite3.PARSE_DECLTYPES)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON;")
        g.db = conn
    return g.db


def close_db(error=None) -> None:
    """Close the per-request SQLite connection if open."""
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db() -> None:
    """Initialize the foundational SQLite schema metadata table."""
    db = get_db()
    db.execute(
        """
        CREATE TABLE IF NOT EXISTS system_metadata (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL,
            updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
        """
    )
    db.execute(
        """
        INSERT INTO system_metadata (key, value)
        VALUES ('schema_stage', 'stage_2_initialized')
        ON CONFLICT(key) DO UPDATE SET
            value = excluded.value,
            updated_at = datetime('now');
        """
    )
    db.commit()
