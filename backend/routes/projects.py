"""REST API endpoints for project management."""

from __future__ import annotations

from urllib.parse import urlsplit

from flask import Blueprint, jsonify, request

from backend.repositories import project_repository

projects_bp = Blueprint("projects", __name__, url_prefix="/api/v1/projects")
ALLOWED_CATEGORIES = {"frontend", "backend", "fullstack", "python", "other"}
ALLOWED_STATUSES = {"Planned", "In Progress", "Completed", "On Hold"}
MAX_LENGTHS = {
    "title": 120,
    "description": 2000,
    "language": 60,
    "tags": 500,
    "image": 2048,
}
ALLOWED_FIELDS = set(MAX_LENGTHS) | {"category", "progress", "favorite", "status"}


def _error(message: str, status_code: int):
    return jsonify({"error": message}), status_code


def _validate_project_payload(payload: object, *, partial: bool = False):
    if not isinstance(payload, dict):
        return None, "Request body must be a JSON object."

    unknown_fields = set(payload) - ALLOWED_FIELDS
    if unknown_fields:
        unknown = ", ".join(sorted(str(field) for field in unknown_fields))
        return None, f"Unknown field(s): {unknown}."

    cleaned = {}
    for field, max_length in MAX_LENGTHS.items():
        if field not in payload:
            continue
        value = payload[field]
        if not isinstance(value, str):
            return None, f"'{field}' must be a string."
        value = value.strip()
        if len(value) > max_length:
            return None, f"'{field}' must be {max_length} characters or fewer."
        if field == "image" and value:
            try:
                parsed_url = urlsplit(value)
                valid_web_url = parsed_url.scheme in {"http", "https"} and bool(parsed_url.hostname)
            except ValueError:
                valid_web_url = False
                parsed_url = None
            if not valid_web_url:
                return None, "'image' must be a valid HTTP or HTTPS URL."
            if parsed_url.username or parsed_url.password:
                return None, "'image' URL must not contain credentials."
        cleaned[field] = value

    if not partial and not cleaned.get("title"):
        return None, "Project title is required."
    if "title" in cleaned and not cleaned["title"]:
        return None, "Project title cannot be empty."

    if "category" in payload:
        category = payload["category"]
        if not isinstance(category, str) or category not in ALLOWED_CATEGORIES:
            return None, "Invalid project category."
        cleaned["category"] = category
    elif not partial:
        cleaned["category"] = "other"

    if "progress" in payload:
        progress = payload["progress"]
        if isinstance(progress, bool) or not isinstance(progress, int) or not 0 <= progress <= 100:
            return None, "Progress must be an integer between 0 and 100."
        cleaned["progress"] = progress
    elif not partial:
        cleaned["progress"] = 0

    if "favorite" in payload:
        favorite = payload["favorite"]
        if isinstance(favorite, bool):
            favorite = int(favorite)
        if not isinstance(favorite, int) or favorite not in (0, 1):
            return None, "Favorite must be true/false or integer 0/1."
        cleaned["favorite"] = int(favorite)
    elif not partial:
        cleaned["favorite"] = 0

    if "status" in payload:
        status = payload["status"]
        if not isinstance(status, str) or status not in ALLOWED_STATUSES:
            return None, "Invalid project status."
        cleaned["status"] = status
    elif not partial:
        cleaned["status"] = "In Progress"

    if "language" not in cleaned and not partial:
        cleaned["language"] = "Python"
    if "description" not in cleaned and not partial:
        cleaned["description"] = ""
    if "tags" not in cleaned and not partial:
        cleaned["tags"] = ""
    if "image" not in cleaned and not partial:
        cleaned["image"] = ""

    if partial and not cleaned:
        return None, "At least one supported field is required for an update."

    return cleaned, None


@projects_bp.get("")
def get_projects():
    return jsonify(project_repository.list_projects())


@projects_bp.post("")
def create_project():
    cleaned, error = _validate_project_payload(request.get_json(silent=True))
    if error:
        return _error(error, 400)
    project = project_repository.create_project(cleaned)
    return jsonify(project), 201


@projects_bp.get("/<int:project_id>")
def get_project(project_id: int):
    project = project_repository.get_project(project_id)
    if project is None:
        return _error("Project not found.", 404)
    return jsonify(project)


@projects_bp.put("/<int:project_id>")
def update_project(project_id: int):
    payload = request.get_json(silent=True)
    cleaned, error = _validate_project_payload(payload, partial=True)
    if error:
        return _error(error, 400)
    project = project_repository.update_project(project_id, cleaned)
    if project is None:
        return _error("Project not found.", 404)
    return jsonify(project)


@projects_bp.delete("/<int:project_id>")
def delete_project(project_id: int):
    if not project_repository.delete_project(project_id):
        return _error("Project not found.", 404)
    return jsonify({"message": "Project deleted successfully."})
