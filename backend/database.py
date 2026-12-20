"""SQLite database utilities for Aida Dev Hub."""

from __future__ import annotations

import os
import sqlite3
from pathlib import Path
from typing import Iterator
from contextlib import contextmanager

from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parents[1]
load_dotenv(PROJECT_ROOT / ".env")
DEFAULT_DATABASE_PATH = PROJECT_ROOT / "devhub.db"


def get_database_path() -> Path:
    """Return the configured database path, defaulting to the project root."""
    configured_path = os.getenv("DEVHUB_DATABASE")
    return Path(configured_path).expanduser().resolve() if configured_path else DEFAULT_DATABASE_PATH


def get_connection() -> sqlite3.Connection:
    """Create a configured SQLite connection."""
    database_path = get_database_path()
    database_path.parent.mkdir(parents=True, exist_ok=True)

    connection = sqlite3.connect(database_path, timeout=10)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    connection.execute("PRAGMA busy_timeout = 10000")
    return connection


@contextmanager
def database_connection() -> Iterator[sqlite3.Connection]:
    """Provide a connection that commits on success and rolls back on failure."""
    connection = get_connection()
    try:
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


def init_database() -> None:
    """Create the projects table and safely add columns missing from older DBs."""
    with database_connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS projects (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT NOT NULL DEFAULT '',
                language TEXT NOT NULL DEFAULT 'Python',
                category TEXT NOT NULL DEFAULT 'other',
                tags TEXT NOT NULL DEFAULT '',
                progress INTEGER NOT NULL DEFAULT 0,
                image TEXT NOT NULL DEFAULT '',
                favorite INTEGER NOT NULL DEFAULT 0,
                status TEXT NOT NULL DEFAULT 'In Progress',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        existing_columns = {
            row["name"] for row in connection.execute("PRAGMA table_info(projects)")
        }
        migrations = {
            "description": "TEXT NOT NULL DEFAULT ''",
            "language": "TEXT NOT NULL DEFAULT 'Python'",
            "category": "TEXT NOT NULL DEFAULT 'other'",
            "tags": "TEXT NOT NULL DEFAULT ''",
            "progress": "INTEGER NOT NULL DEFAULT 0",
            "image": "TEXT NOT NULL DEFAULT ''",
            "favorite": "INTEGER NOT NULL DEFAULT 0",
            "status": "TEXT NOT NULL DEFAULT 'In Progress'",
            "created_at": "TEXT NOT NULL DEFAULT '1970-01-01 00:00:00'",
            "updated_at": "TEXT NOT NULL DEFAULT '1970-01-01 00:00:00'",
        }

        for column_name, column_definition in migrations.items():
            if column_name not in existing_columns:
                connection.execute(
                    f"ALTER TABLE projects ADD COLUMN {column_name} {column_definition}"
                )

        # Earlier releases used a sentinel date while adding timestamp columns.
        # Replace that placeholder for existing records after the migration.
        connection.execute(
            "UPDATE projects SET created_at = CURRENT_TIMESTAMP "
            "WHERE created_at = '1970-01-01 00:00:00'"
        )
        connection.execute(
            "UPDATE projects SET updated_at = CURRENT_TIMESTAMP "
            "WHERE updated_at = '1970-01-01 00:00:00'"
        )

        # Keep basic data invariants even if records are written outside the API.
        connection.executescript(
            """
            CREATE TRIGGER IF NOT EXISTS trg_projects_validate_insert
            BEFORE INSERT ON projects
            WHEN NEW.progress < 0 OR NEW.progress > 100
                 OR NEW.favorite IS NULL OR NEW.favorite NOT IN (0, 1)
                 OR TRIM(NEW.title) = ''
            BEGIN
                SELECT RAISE(ABORT, 'Invalid project data.');
            END;

            CREATE TRIGGER IF NOT EXISTS trg_projects_validate_update
            BEFORE UPDATE ON projects
            WHEN NEW.progress < 0 OR NEW.progress > 100
                 OR NEW.favorite IS NULL OR NEW.favorite NOT IN (0, 1)
                 OR TRIM(NEW.title) = ''
            BEGIN
                SELECT RAISE(ABORT, 'Invalid project data.');
            END;
            """
        )

        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at)"
        )
