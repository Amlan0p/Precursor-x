<div align="center">

# PRECURSOR-X

**AI-Powered Safety Intelligence Platform for Serious Injury & Fatality (SIF) Precursor Detection**

[![Live Demo](https://img.shields.io/badge/Live_Demo-precursor--x--front--end.onrender.com-0891B2?style=for-the-badge&logo=render&logoColor=white)](https://precursor-x-front-end.onrender.com)
[![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Groq](https://img.shields.io/badge/Groq_LLM-F55036?style=for-the-badge&logo=openai&logoColor=white)](https://groq.com)

[Live Platform](https://precursor-x-front-end.onrender.com) · [Platform Views](#-product-screenshots) · [Features](#-key-features) · [Architecture](#-architecture) · [API](#-api-overview) · [Local Setup](#-local-setup)

<br />

<img src="docs/screenshots/hero.png" alt="PRECURSOR-X Safety Intelligence Platform Hero" width="100%" />

</div>

---

## Overview

**PRECURSOR-X** is a full-stack industrial safety intelligence platform inspired by **CCPS Process Safety** and **IOGP Life-Saving Rules**. It converts unstructured incident reports, near-misses, and operational barrier telemetry into structured **SIF (Serious Injury & Fatality)** precursor diagnostics, relational ontology graphs, risk heatmaps, and auditable **CAPA** (Corrective and Preventive Action) workflows.

> [!NOTE]
> The hosted demo uses a free-tier Render instance — the first load may take **30–60 seconds** while the service wakes up. All seeded facility, incident, and telemetry records are **synthetic demonstration data**.

---

## Key Features

- **Executive Safety Dashboard (`/dashboard`)** — Live KPI summary, 16-week precursor velocity curve, facility risk rankings across **23 seeded facilities**, recent events feed, Life-Saving Rules (LSR) compliance bars, priority actions, and one-click JSON dossier export.
- **AI Report Analyzer (`/report-analyzer`)** — Submits unstructured field narratives to FastAPI → **Groq LLM** (JSON mode, grounded with real DB rules, patterns, and barriers). Responses are validated with **Pydantic**, persisted as `SafetyReport` records, automatically queued for human review on `CRITICAL`/`HIGH` findings, and visualized with annotated tokens and an interactive **Bowtie Barrier Model** SVG.
- **Risk Intelligence Matrix (`/risk-intelligence`)** — Dynamic **5×5 consequence/frequency matrix**, causal-factor breakdown, filtered facility registry, and CSV exports (`sif_risk_heatmap_5x5_*.csv`, `facility_telemetry_*.csv`).
- **Safety DNA (`/safety-dna`)** — Tracks recurring `PrecursorPattern` and `PrecursorObservation` records with 30-day vs. prior-30-day trends, MTBO (Mean Time Between Observations), causal-chain triads, barrier-decay radar, and JSON export.
- **Safety Memory (`/safety-memory`)** — Searchable institutional incident archive with facility, severity, and LSR filters plus SQL token matching and keyword-overlap scoring.
- **Relational Knowledge Graph (`/knowledge-graph`)** — Interactive SVG ontology explorer over PostgreSQL nodes & edges with `force`, `causal`, and `barrier` layouts, server-side degree & Brandes betweenness centrality, and **persistent Barrier Simulation** that recalculates downstream SIF risk.
- **Temporal Drift Analysis (`/what-changed`)** — Compares baseline (`30d_prev`, `90d_prev`, `q2_2024`) vs. active (`today`, `7d_curr`, `14d_curr`) windows from event and observation telemetry.
- **CAPA Interventions (`/interventions`)** — Create, track, and update Corrective & Preventive Actions directly from precursors, with CSV register export.
- **Human-in-the-Loop Review (`/human-review`)** — Triage queue where authenticated safety specialists inspect AI-flagged reports and record certified decisions to an `audit_trail` ledger.
- **Hardened Cookie Authentication** — Argon2id password hashing (with bcrypt/PBKDF2 verify fallback), HS256 JWT stored exclusively in `HttpOnly` cookies (never `localStorage`), CSRF `OriginGuardMiddleware`, and same-origin Express streaming proxy.

---

## Product Screenshots

### Executive Risk Command (`/dashboard`)
<img src="docs/screenshots/dashboard.png" alt="PRECURSOR-X Executive Risk Command Dashboard" width="100%" />
<p align="center"><em>Priority SIF risks ranked by probability, one-click CAPA dispatch, and live KPI telemetry across all 23 facilities.</em></p>

<br />

### AI Report Analyzer (`/report-analyzer`)
<img src="docs/screenshots/report-analyzer.png" alt="PRECURSOR-X AI Report Analyzer" width="100%" />
<p align="center"><em>Live Groq LLM extraction — 78% SIF risk score, annotated causal tokens, failed barriers (LOTO &amp; Gas Testing), and human-review escalation.</em></p>

<br />

### Risk Intelligence (`/risk-intelligence`)
<img src="docs/screenshots/risk-intelligence.png" alt="PRECURSOR-X Risk Intelligence" width="100%" />
<p align="center"><em>Global facility risk registry, highest-concentration alerts, multi-dimensional filters, and CSV heatmap exports.</em></p>

<br />

### Safety DNA (`/safety-dna`)
<img src="docs/screenshots/safety-dna.png" alt="PRECURSOR-X Safety DNA" width="100%" />
<p align="center"><em>All 9 recurring precursor patterns with occurrences, affected sites, 30-day trends, mean recurrence intervals, and barrier circumvention velocity.</em></p>

<br />

### Safety Memory (`/safety-memory`)
<img src="docs/screenshots/safety-memory.png" alt="PRECURSOR-X Safety Memory" width="100%" />
<p align="center"><em>Searchable institutional incident memory with similarity scoring, failed-barrier summaries, and one-click CAPA generation.</em></p>

<br />

### Knowledge Graph (`/knowledge-graph`)
<img src="docs/screenshots/knowledge-graph-barriers.png" alt="PRECURSOR-X Knowledge Graph Barrier View" width="100%" />
<p align="center"><em>Relational safety ontology (31 nodes, 36 causal vectors) mapping Threats &amp; Hubs → Critical Barriers → SIF Outcomes, with live failure probabilities and CAPA dispatch.</em></p>

<br />

### What Changed? — Temporal Drift (`/what-changed`)
<img src="docs/screenshots/what-changed.png" alt="PRECURSOR-X Temporal Drift Analysis" width="100%" />
<p align="center"><em>Baseline vs. active window velocity divergence curve, barrier-integrity drop, and emergent failure modes.</em></p>

<br />

### Interventions & CAPA Register (`/interventions`)
<img src="docs/screenshots/interventions.png" alt="PRECURSOR-X CAPA Interventions" width="100%" />
<p align="center"><em>Track pending, active, critical, and completed Corrective &amp; Preventive Actions with approval workflows and CSV export.</em></p>

<br />

### Human Review Queue (`/human-review`)
<img src="docs/screenshots/human-review.png" alt="PRECURSOR-X Human Review Queue" width="100%" />
<p align="center"><em>Specialist triage queue for AI-flagged SIF reports with extracted causal evidence and certified audit-trail decisions.</em></p>

---

## Architecture

```mermaid
flowchart LR
    Browser["Browser<br/>React 19 + Vite + Tailwind v4"] -->|"Same-origin HTTP<br/>HttpOnly Cookie"| Proxy["Node / Express 5 Proxy<br/>server/proxy.js"]
    Proxy -->|"/api/* stream"| API["FastAPI Backend<br/>OriginGuard + JWT Auth"]
    API --> DB[("PostgreSQL (Neon)<br/>SQLAlchemy + Alembic")]
    API -->|"Server-side only<br/>JSON Mode"| Groq["Groq Cloud API<br/>openai/gpt-oss-120b"]
```

Using a same-origin **Express 5** server in front of **FastAPI** avoids cross-site cookie pitfalls, keeps `GROQ_API_KEY` completely server-side, and ships the compiled SPA cleanly on Render.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript 7, Vite 8, Tailwind CSS v4, React Router v7, `lucide-react`, `motion` |
| **Web Host & Proxy** | Node.js 22, Express 5, native streaming HTTP/HTTPS proxy (`server/proxy.js`) |
| **Backend API** | Python, FastAPI, Uvicorn, Pydantic v2, `pydantic-settings`, `httpx` |
| **Database** | PostgreSQL (Neon), SQLAlchemy 2, `psycopg[binary]` v3, Alembic (5 migrations) |
| **AI Inference** | Groq Chat Completions API (`openai/gpt-oss-120b`, structured JSON mode) |
| **Auth & Security** | Argon2id (`argon2-cffi`), custom HS256 JWT in `HttpOnly` cookies, `OriginGuardMiddleware` |
| **Testing** | `pytest` (77 backend tests), `node --test` (19 proxy/server tests), `tsc --noEmit` |
| **Deployment** | Render Blueprint (`render.yaml`) + external Neon PostgreSQL |

---

## API Overview

All operational routes are mounted under `/api/v1` and protected by cookie/Bearer JWT authentication.

| Group | Endpoints |
| :--- | :--- |
| **Public & Health** | `GET /health` · `GET /api/v1/health` · `GET /api/v1/public/knowledge-graph/summary` |
| **Authentication** | `POST /auth/register` · `POST /auth/login` · `POST /auth/logout` · `GET /auth/me` |
| **Dashboard & Facilities** | `GET /dashboard/{summary,telemetry,facilities,events,rules,priority-actions}` · `GET /facilities` |
| **AI Report Analyzer** | `POST /reports/analyze` · `POST /reports/governance` |
| **Risk & Memory** | `GET /risk-intelligence/{telemetry,matrix,facilities}` · `GET /safety-dna/{patterns,causal-chain,metrics}` · `GET /safety-memory/search` |
| **Ontology & Drift** | `GET /knowledge-graph` · `POST /knowledge-graph/barrier-simulation` · `GET /what-changed` |
| **CAPA & Reviews** | `GET/POST/PATCH /interventions` · `POST /interventions/from-precursor` · `GET /reviews` · `POST /reviews/{id}/decision` |

> OpenAPI docs (`/docs`, `/redoc`) are available in development and automatically disabled when `APP_ENV=production`.

---

## Local Setup

### 1. Backend (FastAPI + PostgreSQL)

```bash
git clone https://github.com/Amlan0p/Precursor-x.git
cd Precursor-x/backend

python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Configure required environment variables
export DATABASE_URL="postgresql://user:pass@localhost:5432/precursorx"
export GROQ_API_KEY="your_groq_api_key"
export APP_ENV="development"

alembic upgrade head
python -m app.db.seed
uvicorn app.main:app --reload --port 8000
```

> In `development`, `seed.py` creates a local operator account (`operator.dev@precursorx.internal` / `PrecursorX#Dev2026!`) when the `users` table is empty. In `production`, no default account is seeded unless `INITIAL_OPERATOR_EMAIL` and `INITIAL_OPERATOR_PASSWORD` are explicitly set.

### 2. Frontend (Vite Dev or Production Proxy)

```bash
cd Precursor-x
npm ci --include=dev

# Development server (http://localhost:3000)
npm run dev

# Production build + same-origin Express proxy
npm run build
BACKEND_URL=http://127.0.0.1:8000 npm start
```

### 3. Tests & Checks

```bash
cd backend && pytest -v
cd .. && npm run lint && npm run test:server
```

---

## Environment Variables

| Variable | Service | Purpose |
| :--- | :--- | :--- |
| `DATABASE_URL` | Backend | PostgreSQL connection string (auto-adapted for `psycopg` v3) |
| `GROQ_API_KEY` | Backend | Groq Cloud API key (returns `503` on `/reports/analyze` if unset; no fake fallback) |
| `GROQ_MODEL` | Backend | Default: `openai/gpt-oss-120b` |
| `AUTH_SECRET_KEY` | Backend | JWT signing key (required ≥ 32 chars in production) |
| `CORS_ORIGINS` | Backend | Explicit `https://` origin allowlist in production |
| `APP_ENV` | Backend | `development` or `production` |
| `BACKEND_URL` | Frontend Proxy | Origin URL of FastAPI backend for `/api/*` forwarding |

---

## Project Structure

```text
Precursor-x/
├── render.yaml                  # Render Blueprint (frontend proxy + FastAPI API)
├── server/                      # Express 5 static host & streaming /api/* proxy + tests
├── src/
│   ├── auth/                    # AuthProvider, AuthModal, ProtectedRoute
│   ├── components/              # Charts, landing visuals, canvases, shared UI
│   ├── layouts/AppShell.tsx     # Authenticated workspace shell
│   ├── pages/                   # LandingPage + 9 operational workspaces
│   └── services/                # Typed API client & AI service wrapper
└── backend/
    ├── alembic/versions/        # Schema migrations (001–005)
    ├── app/ai/                  # Groq client & Pydantic-validated report analyzer
    ├── app/api/routes/          # 13 FastAPI route modules
    ├── app/core/                # Settings, Argon2/JWT security, OriginGuardMiddleware
    ├── app/data/                # Synthetic seed data (23 facilities, 9 patterns, 480 obs)
    ├── app/models/entities.py   # 14 SQLAlchemy ORM tables
    ├── app/services/            # Graph centrality, risk, memory, interventions, reviews
    └── tests/                   # 77 pytest tests
```

---

## Author

Built by **Amlan Kar** — B.Tech CSE Student, Narula Institute of Technology

[![Portfolio](https://img.shields.io/badge/Portfolio-amlan0p.github.io-6D28D9?style=flat-square&logo=googlechrome&logoColor=white)](https://amlan0p.github.io/Portfolio/)
[![GitHub](https://img.shields.io/badge/GitHub-Amlan0p-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/Amlan0p)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Amlan_Kar-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/amlan-kar-961b7b43b)
[![Email](https://img.shields.io/badge/Email-amlankar00%40gmail.com-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:amlankar00@gmail.com)
