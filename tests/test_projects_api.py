"""Integration tests for the projects REST API."""

import os
import sqlite3
import tempfile
import unittest
from pathlib import Path

from backend import create_app


class ProjectsApiTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.original_database_env = os.environ.get("DEVHUB_DATABASE")
        self.database_path = Path(self.temp_dir.name) / "test-devhub.db"
        os.environ["DEVHUB_DATABASE"] = str(self.database_path)
        self.app = create_app({"TESTING": True})
        self.client = self.app.test_client()

    def tearDown(self):
        if self.original_database_env is None:
            os.environ.pop("DEVHUB_DATABASE", None)
        else:
            os.environ["DEVHUB_DATABASE"] = self.original_database_env
        self.temp_dir.cleanup()

    def create_project(self, **overrides):
        payload = {
            "title": "Test Project",
            "description": "A test description",
            "language": "Python",
            "category": "backend",
            "tags": "Flask, SQLite",
            "progress": 25,
            "favorite": 0,
            "status": "In Progress",
        }
        payload.update(overrides)
        return self.client.post("/api/v1/projects", json=payload)

    def test_health_endpoint(self):
        response = self.client.get("/api/v1/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()["status"], "ok")

    def test_frontend_is_served_from_root(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        self.assertIn(b"Aida Dev Hub", response.data)

    def test_create_and_list_project(self):
        create_response = self.create_project()
        self.assertEqual(create_response.status_code, 201)
        created = create_response.get_json()
        self.assertEqual(created["title"], "Test Project")

        list_response = self.client.get("/api/v1/projects")
        self.assertEqual(list_response.status_code, 200)
        self.assertEqual(len(list_response.get_json()), 1)

    def test_get_update_and_delete_project(self):
        project_id = self.create_project().get_json()["id"]

        get_response = self.client.get(f"/api/v1/projects/{project_id}")
        self.assertEqual(get_response.status_code, 200)

        update_response = self.client.put(
            f"/api/v1/projects/{project_id}", json={"favorite": 1, "progress": 100}
        )
        self.assertEqual(update_response.status_code, 200)
        self.assertEqual(update_response.get_json()["favorite"], 1)
        self.assertEqual(update_response.get_json()["progress"], 100)

        delete_response = self.client.delete(f"/api/v1/projects/{project_id}")
        self.assertEqual(delete_response.status_code, 200)
        self.assertEqual(self.client.get(f"/api/v1/projects/{project_id}").status_code, 404)

    def test_invalid_project_payload_is_rejected(self):
        missing_title = self.client.post("/api/v1/projects", json={"category": "backend"})
        invalid_progress = self.create_project(progress=150)
        invalid_category = self.create_project(category="unknown")

        self.assertEqual(missing_title.status_code, 400)
        self.assertEqual(invalid_progress.status_code, 400)
        self.assertEqual(invalid_category.status_code, 400)

    def test_legacy_database_schema_is_migrated_without_losing_rows(self):
        legacy_path = Path(self.temp_dir.name) / "legacy.db"
        connection = sqlite3.connect(legacy_path)
        connection.execute(
            "CREATE TABLE projects (id INTEGER PRIMARY KEY AUTOINCREMENT, "
            "title TEXT NOT NULL, language TEXT NOT NULL, progress INTEGER NOT NULL)"
        )
        connection.execute(
            "INSERT INTO projects (title, language, progress) VALUES (?, ?, ?)",
            ("Legacy project", "Python", 45),
        )
        connection.commit()
        connection.close()

        os.environ["DEVHUB_DATABASE"] = str(legacy_path)
        create_app({"TESTING": True})

        connection = sqlite3.connect(legacy_path)
        columns = {row[1] for row in connection.execute("PRAGMA table_info(projects)")}
        legacy_row = connection.execute(
            "SELECT title, category, favorite, status FROM projects WHERE id = 1"
        ).fetchone()
        timestamps = connection.execute(
            "SELECT created_at, updated_at FROM projects WHERE id = 1"
        ).fetchone()
        connection.close()

        self.assertIn("created_at", columns)
        self.assertIn("updated_at", columns)
        self.assertEqual(legacy_row, ("Legacy project", "other", 0, "In Progress"))
        self.assertNotEqual(timestamps[0], "1970-01-01 00:00:00")
        self.assertNotEqual(timestamps[1], "1970-01-01 00:00:00")

    def test_unknown_fields_are_rejected(self):
        response = self.create_project(unexpected_admin=True)
        self.assertEqual(response.status_code, 400)
        self.assertIn("Unknown field", response.get_json()["error"])

    def test_empty_update_is_rejected(self):
        project_id = self.create_project().get_json()["id"]
        response = self.client.put(f"/api/v1/projects/{project_id}", json={})
        self.assertEqual(response.status_code, 400)

    def test_favorite_requires_boolean_or_integer(self):
        float_value = self.create_project(favorite=1.0)
        boolean_value = self.create_project(title="Boolean favorite", favorite=True)
        self.assertEqual(float_value.status_code, 400)
        self.assertEqual(boolean_value.status_code, 201)

    def test_image_url_rejects_unsafe_schemes_and_credentials(self):
        unsafe_scheme = self.create_project(image="javascript:alert(1)")
        embedded_credentials = self.create_project(
            title="Credentials image", image="https://user:pass@example.com/image.png"
        )
        self.assertEqual(unsafe_scheme.status_code, 400)
        self.assertEqual(embedded_credentials.status_code, 400)

    def test_oversized_request_is_rejected(self):
        response = self.client.post(
            "/api/v1/projects",
            data=b"x" * (64 * 1024 + 1),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 413)
        self.assertIn("too large", response.get_json()["error"])

    def test_security_headers_are_present(self):
        response = self.client.get("/api/v1/health")
        self.assertEqual(response.headers["X-Content-Type-Options"], "nosniff")
        self.assertEqual(response.headers["X-Frame-Options"], "DENY")
        self.assertIn("camera=()", response.headers["Permissions-Policy"])

    def test_database_triggers_reject_invalid_project_values(self):
        connection = sqlite3.connect(self.database_path)
        with self.assertRaises(sqlite3.IntegrityError):
            connection.execute(
                "INSERT INTO projects (title, progress, favorite) VALUES (?, ?, ?)",
                ("Invalid progress", 101, 0),
            )
        connection.rollback()
        connection.close()

    def test_missing_project_returns_404(self):
        self.assertEqual(self.client.get("/api/v1/projects/999").status_code, 404)
        self.assertEqual(self.client.delete("/api/v1/projects/999").status_code, 404)


if __name__ == "__main__":
    unittest.main()
