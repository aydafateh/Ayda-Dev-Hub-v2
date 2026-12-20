<div align="center">

# Ayda Dev Hub

**A clean, modern personal dashboard for developers**  
to organize projects, track bugs, keep notes, and monitor learning progress.

<br>

[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![Flask](https://img.shields.io/badge/Flask-3.x-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

<br>

[Live Demo](#) · [Features](#-features) · [Screenshots](#-screenshots) · [Quick Start](#-quick-start) · [API](#-api-reference)

</div>

---

## Overview

**Ayda Dev Hub** is a lightweight full-stack personal dashboard designed for individual developers.  
It helps you keep projects organized, track bugs and notes, log study sessions, and stay motivated with achievement tracking — all in one clean interface that runs entirely on your local machine.

> Projects are stored in **SQLite**. Notes, bug reports, study sessions, theme preference, and achievements live in the browser (`localStorage`) and are not synced across devices.

---

## Screenshots

<div align="center">

### Dashboard Overview

<img src="docs/images/dashboard.png" alt="Ayda Dev Hub Dashboard" width="800"/>

### Projects Management

<img src="docs/images/projects.png" alt="Projects Section" width="800"/>

### Achievements & Notes

<img src="docs/images/achievements.png" alt="Achievements and Notes" width="800"/>

</div>

---

## Features

<table>
<tr>
<td width="50%">

### Project Management
- Create, edit, delete, search & filter projects
- Categories, tags, status & progress tracking
- Favorite projects for quick access

</td>
<td width="50%">

### Bug & Note Tracking
- Local notes with quick capture
- Bug reports with status workflow  
  (`Open` → `In Progress` → `Fixed` → `Closed`)

</td>
</tr>
<tr>
<td width="50%">

### Learning & Motivation
- Study session logging
- Consecutive-day streak calculation
- Achievement system based on activity
- Roadmap progress tracking

</td>
<td width="50%">

### Experience
- Light / Dark theme (persisted)
- Fully responsive layout
- Keyboard shortcuts for power users
- Clean, modern UI with smooth interactions

</td>
</tr>
</table>

---

## Tech Stack

| Layer        | Technology                          |
|--------------|-------------------------------------|
| **Frontend** | HTML5 · CSS3 · Vanilla JavaScript   |
| **Backend**  | Python 3.10+ · Flask 3.x            |
| **Database** | SQLite                              |
| **API**      | RESTful JSON (`/api/v1`)            |
| **Testing**  | pytest + GitHub Actions CI          |

---

## Project Structure

```text
Ayda-Dev-Hub-v2/
├── backend/
│   ├── routes/               # API endpoints
│   │   └── projects.py
│   ├── repositories/         # Data access layer
│   │   └── project_repository.py
│   ├── app.py                # Application entry point
│   ├── database.py           # SQLite connection & migrations
│   └── __init__.py
├── frontend/
│   ├── css/
│   │   ├── style.css
│   │   ├── components.css
│   │   └── wellpath-theme.css
│   ├── js/
│   │   ├── projects.js
│   │   └── script.js
│   └── index.html
├── docs/
│   ├── images/               # Screenshots & assets
│   └── ARCHITECTURE.md
├── tests/
│   └── test_projects_api.py
├── .github/workflows/ci.yml
├── requirements.txt
├── requirements-dev.txt
├── .env.example
├── SECURITY.md
└── README.md
```

---

## Quick Start

### Prerequisites
- Python **3.10** or newer
- `pip`

### 1. Clone the repository

```bash
git clone https://github.com/aydafateh/Ayda-Dev-Hub-v2.git
cd Ayda-Dev-Hub-v2
```

### 2. Create & activate a virtual environment

**Windows (PowerShell)**
```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux**
```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install dependencies

```bash
python -m pip install -r requirements.txt
```

### 4. Run the application

```bash
python -m backend.app
```

Open **[http://127.0.0.1:5000](http://127.0.0.1:5000)** in your browser.

> The Flask server serves both the frontend and the API.  
> Opening `index.html` directly via `file://` is **not** supported.

The SQLite database (`devhub.db`) is created automatically in the project root.  
To use a custom path:

```powershell
# PowerShell example
$env:DEVHUB_DATABASE = "C:\path\to\devhub.db"
python -m backend.app
```

---

## API Reference

**Base URL:** `/api/v1`

| Method   | Endpoint            | Description              |
|----------|---------------------|--------------------------|
| `GET`    | `/health`           | Health check             |
| `GET`    | `/projects`         | List all projects        |
| `POST`   | `/projects`         | Create a new project     |
| `GET`    | `/projects/{id}`    | Get a single project     |
| `PUT`    | `/projects/{id}`    | Update project fields    |
| `DELETE` | `/projects/{id}`    | Delete a project         |

### Example payload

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

The API validates required fields, allowed categories/statuses, string lengths, and progress range (0–100). All database queries use parameterized statements.

---

## Keyboard Shortcuts

| Shortcut     | Action                          |
|--------------|---------------------------------|
| `Ctrl + N`   | Add a new note                  |
| `Ctrl + P`   | Add a new project               |
| `Ctrl + T`   | Toggle light / dark theme       |
| `Ctrl + S`   | Show local save information     |
| `Esc`        | Close open dialog / modal       |

---

## Running Tests

```bash
python -m pip install -r requirements-dev.txt
python -m pytest -v
```

The GitHub Actions CI pipeline runs the full test suite on **Python 3.10 – 3.13** and also checks the JavaScript files.

---

## Security & Privacy

- Designed for **local, single-user** use (binds to `127.0.0.1`)
- No authentication or multi-user support in the current version
- Do **not** expose the development server to the public internet
- Input validation + parameterized SQL + request size limits
- Database file and environment files are excluded from Git
- Browser-local data never leaves your machine

See [SECURITY.md](SECURITY.md) for full details.

---

## Current Scope & Roadmap

| Status      | Item                                      |
|-------------|-------------------------------------------|
| Done        | Local project CRUD + filtering            |
| Done        | Notes & bug tracking (browser-local)      |
| Done        | Study streaks & achievements              |
| Done        | Dark / Light theme                        |
| Planned     | Authentication & multi-device sync         |
| Planned     | Server-side notes & bug storage           |
| Planned     | Production deployment guide               |

---

## Contributing

Contributions, issues and feature requests are welcome!  
Feel free to check the [issues page](https://github.com/aydafateh/Ayda-Dev-Hub-v2/issues).

---

<div align="center">

**Built with care for developers who love clean tools.**

[⬆ Back to top](#ayda-dev-hub)

</div>
