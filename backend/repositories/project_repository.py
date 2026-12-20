"""Database operations for projects."""

from __future__ import annotations

from typing import Any

from backend.database import database_connection

PROJECT_FIELDS = (
    "title",
    "description",
    "language",
    "category",
    "tags",
    "progress",
    "image",
    "favorite",
    "status",
)


def list_projects() -> list[dict[str, Any]]:
    with database_connection() as connection:
        rows = connection.execute(
            "SELECT * FROM projects ORDER BY id DESC"
        ).fetchall()
    return [dict(row) for row in rows]


def get_project(project_id: int) -> dict[str, Any] | None:
    with database_connection() as connection:
        row = connection.execute(
            "SELECT * FROM projects WHERE id = ?", (project_id,)
        ).fetchone()
    return dict(row) if row else None


def create_project(data: dict[str, Any]) -> dict[str, Any]:
    fields = [field for field in PROJECT_FIELDS if field in data]
    values = [data[field] for field in fields]
    placeholders = ", ".join("?" for _ in fields)
    columns = ", ".join(fields)

    with database_connection() as connection:
        cursor = connection.execute(
            f"INSERT INTO projects ({columns}) VALUES ({placeholders})", values
        )
        row = connection.execute(
            "SELECT * FROM projects WHERE id = ?", (cursor.lastrowid,)
        ).fetchone()
    return dict(row)


def update_project(project_id: int, data: dict[str, Any]) -> dict[str, Any] | None:
    fields = [field for field in PROJECT_FIELDS if field in data]
    if not fields:
        return get_project(project_id)

    assignments = ", ".join(f"{field} = ?" for field in fields)
    values = [data[field] for field in fields]
    values.append(project_id)

    with database_connection() as connection:
        cursor = connection.execute(
            f"UPDATE projects SET {assignments}, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
            values,
        )
        if cursor.rowcount == 0:
            return None
        row = connection.execute(
            "SELECT * FROM projects WHERE id = ?", (project_id,)
        ).fetchone()
    return dict(row) if row else None


def delete_project(project_id: int) -> bool:
    with database_connection() as connection:
        cursor = connection.execute(
            "DELETE FROM projects WHERE id = ?", (project_id,)
        )
    return cursor.rowcount > 0
