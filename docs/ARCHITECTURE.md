# Architecture

## Request flow

1. The browser requests `/` and Flask serves `frontend/index.html`.
2. Static CSS and JavaScript files are served from the same origin.
3. `frontend/js/projects.js` calls the JSON API under `/api/v1/projects`.
4. `backend/routes/projects.py` validates HTTP input and delegates data access.
5. `backend/repositories/project_repository.py` contains project SQL operations.
6. `backend/database.py` manages SQLite connections, schema creation, and lightweight migrations.

## Separation of responsibilities

- **Routes:** HTTP methods, request parsing, response codes, and input validation.
- **Repository:** SQL statements and conversion of rows to dictionaries.
- **Database module:** connection configuration and schema lifecycle.
- **Project manager:** project UI, API calls, filtering, and rendering.
- **Dashboard script:** notes, bug reports, theme, navigation, statistics, and achievements.

## Persistence boundaries

Project records are persisted in SQLite. Notes, bug reports, study-session counts, theme preference, and achievement unlock state are currently browser-local. This is a deliberate single-user/local-app scope and should be migrated to backend resources if multi-device synchronization or accounts are introduced.

## API and database safeguards

- The projects API rejects unknown fields, validates strings and enum values, and limits JSON request bodies to 64 KiB.
- Project SQL values use SQLite parameter binding. Database triggers enforce non-empty titles and valid progress/favorite values, including writes made outside the HTTP API.
- The database initializer applies additive migrations for older project tables and replaces legacy timestamp placeholders with the current timestamp.
- The local development server binds to loopback only. Authentication is intentionally outside the current single-user scope.
