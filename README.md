# CampaignPilot-AI
AI-Powered Marketing Intelligence and Budget Optimization Platform using Agentic AI, Machine Learning, and Full-Stack Development.

## Architecture

- **Frontend:** React 19, Vite, Tailwind CSS, React Router, Recharts, Lucide React, Axios (`frontend/`)
- **Backend:** Python Flask, Flask-CORS, SQLite (`backend/`)

## Project Structure

```text
CampaignPilot-AI/
├── frontend/          # React 19 + Vite + Tailwind CSS application (port 5173)
├── backend/           # Python Flask + SQLite API server (port 5000)
├── .env.example       # Shared environment variable template
└── README.md
```

## Local Setup

### 1. Backend (Flask + SQLite)

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

Run backend tests:

```bash
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

### 2. Frontend (React 19 + Vite + Tailwind CSS)

```bash
cd frontend
npm install
npm run dev
```

Vite serves the app at `http://localhost:5173` and proxies `/api/*` requests to Flask at `http://127.0.0.1:5000`.

## Build Progress

- **Stage 1:** Repository & Base44 reference audit completed.
- **Stage 2:** Project initialization, design-system tokens (light & dark themes), responsive application shell (`264px` collapsible sidebar, `56.8px` header, `⌘K` search), 16 registered routes, and Flask `/api/health` + SQLite initialization completed.
- **Stage 3:** Main application pages implemented (`Overview`, `Campaigns`, `Campaign Detail` with 7 tabs, `Analytics`, `Creative Intelligence`, `A/B Experiments`, `Budget Optimizer`, `AI Recommendations`, `Reports`, and `Integrations`) with interactive filters, sorting, charts, modals, and clearly labelled illustrative sample data.
- **Stage 4:** Integrated the HackerRank Orchestrate challenge agent (`hackerrank-orchestrate-december26`) and independent evaluator into Flask + SQLite (`/api/datasets/*`, `/api/agent/*`, `/api/evaluation/*`, `/api/exports/output/:run_id`) and added `/agent`, `/evaluation`, and `/datasets` pages with validated 500-case `output.csv` export.
- **Stage 5:** Added multimodal VLM creative provider adapters (`GeminiVisionProvider`, `OpenAIVisionProvider` with safe `DeterministicMetadataProvider` fallback), `GET /api/agent/providers`, `net_value` audit helper, hardened independent evaluator checks (media provenance, timestamp bounds, unsupported visual claim rejection, budget balance), and 13 passing backend unit & integration tests.
- **Stage 6:** Completed end-to-end quality assurance, reliability & failure-mode testing (`19` passing backend tests, `69` passing standalone tests), performance benchmarking (`1.16s` for 37 cases, `10.34s` for 500 cases), security audit, and full Playwright E2E browser verification (`0` console/page errors).
- **Stage 7:** Connected all 9 business-facing pages (`Overview`, `Campaigns`, `Campaign Detail`, `Analytics`, `Creative Intelligence`, `A/B Experiments`, `Budget Optimizer`, `AI Recommendations`, `Reports`) and `Agent`/`Evaluation`/`Datasets` to live challenge briefs, 8 SQLite evidence DBs, and persisted agent runs via `/api/campaigns`, `/api/analytics`, `/api/creatives`, `/api/experiments`, `/api/recommendations`, `/api/reports`, and `/api/media/*` (`22` passing backend tests).

## Screenshots

### Home Page
![CampaignPilot HomePage](screenshots/redesign_home_desktop.png)

### Dashboard
![CampaignPilot Dashboard](screenshots/dashboard.png)

