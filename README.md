# Aida Dev Hub

A personal full-stack dashboard for organizing development projects, tracking bugs, keeping notes, and viewing learning achievements.

## Tech stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend:** Python 3.10+ and Flask
- **Database:** SQLite
- **API:** JSON REST API (`/api/v1`)

## Features

- Create, view, update, delete, search, filter, and favorite projects
- Track project category, tags, status, and completion progress
- Keep browser-local notes and bug reports
- Move bug reports through Open, In Progress, Fixed, and Closed states
- Track achievements based on project, note, bug, and study activity
- Record study sessions and calculate the current consecutive-day streak
- Calculate roadmap progress from completed roadmap items
- Persist theme preference in the browser
- Responsive dashboard layout with keyboard shortcuts

> Projects are stored in SQLite. Notes, bug reports, study-session counts, theme preference, and achievement progress are stored in the current browser using `localStorage`; they are not synchronized between devices.

## Project structure

```text
aida-dev-hub/
├── backend/
│   ├── routes/
│   │   └── projects.py
│   ├── repositories/
│   │   └── project_repository.py
│   ├── __init__.py
│   ├── app.py
│   └── database.py
├── frontend/
│   ├── css/
│   │   ├── components.css
│   │   ├── style.css
│   │   └── wellpath-theme.css
│   ├── js/
│   │   ├── projects.js
│   │   └── script.js
│   └── index.html
├── tests/
│   └── test_projects_api.py
├── .github/
│   └── workflows/
│       └── ci.yml
├── docs/
│   └── ARCHITECTURE.md
├── .env.example
├── .gitignore
├── SECURITY.md
├── requirements-dev.txt
├── requirements.txt
└── README.md
```

## Requirements

- Python 3.10 or newer
- pip

## Run locally

Run these commands from the repository root.

### 1. Create and activate a virtual environment

**Windows PowerShell**

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 2. Install dependencies

```bash
python -m pip install -r requirements.txt
```

### 3. Start the application

```bash
python -m backend.app
```

Open [http://127.0.0.1:5000](http://127.0.0.1:5000) in your browser. The Flask server serves both the frontend and API, so opening `index.html` directly with `file://` is not the supported run method.

The SQLite database is created automatically as `devhub.db` in the repository root. To use another location, set `DEVHUB_DATABASE` before starting the server.

**PowerShell example:**

```powershell
$env:DEVHUB_DATABASE = "C:\path\to\devhub.db"
python -m backend.app
```

## API reference

Base URL: `/api/v1`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/projects` | List all projects |
| POST | `/projects` | Create a project |
| GET | `/projects/{id}` | Get one project |
| PUT | `/projects/{id}` | Update project fields |
| DELETE | `/projects/{id}` | Delete a project |

Example project payload:

```json
{
  "title": "Portfolio Website",
  "description": "A personal portfolio project.",
  "language": "JavaScript",
  "category": "frontend",
  "tags": "HTML, CSS, JavaScript",
  "progress": 40,
  "favorite": 0,
  "status": "In Progress"
}
```

The API validates required fields, category/status values, string lengths, and progress range. Database queries use parameterized SQL statements.

## Run tests

Install development dependencies and run:

```bash
python -m pip install -r requirements-dev.txt
python -m pytest -v
```

The GitHub Actions workflow runs the Python test suite on Python 3.10–3.13 and checks both JavaScript files with Node.js.

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + N` | Add a note |
| `Ctrl + P` | Add a project |
| `Ctrl + T` | Toggle theme |
| `Ctrl + S` | Show local-save information |
| `Esc` | Close an open dialog |

## Security and data privacy

- The application is intended for local, single-user use and binds to `127.0.0.1`.
- Authentication and multi-user authorization are not implemented. Do not expose the development server to a public network.
- The API validates supported fields, value ranges, and request size; database writes use parameterized SQL and database-level validation triggers.
- `devhub.db` is a local database and is intentionally excluded from Git.
- Browser-local information stays in the browser profile where it was created and is not synchronized to a server.
- Do not commit credentials, private configuration, personal backups, or database files. See [SECURITY.md](SECURITY.md).

## Current scope and future improvements

The project currently provides a single-user local dashboard. Authentication, cloud synchronization, server-side notes/bug storage, automated deployment, and production hosting are not included in this version.
