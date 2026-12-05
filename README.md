# PromptLab

[![PromptLab CI](https://github.com/RKS-ai-coder/PromptLab/actions/workflows/ci.yml/badge.svg)](https://github.com/RKS-ai-coder/PromptLab/actions/workflows/ci.yml)

PromptLab is a full-stack prompt evaluation platform for versioning system prompts, running them against test cases, and scoring outputs with an LLM-as-judge using weighted rubrics.

---

## What It Does

PromptLab structures prompt engineering into a repeatable evaluation pipeline:

1. **Projects**: Organize prompts, test cases, rubrics, and runs within user-owned workspaces.
2. **Prompts & Prompt Versions**: Track iterative prompt revisions (`content`, `change_notes`) under each prompt.
3. **Test Cases**: Define reusable inputs (`input_text`) and optional expected notes (`expected_notes`) at the project level.
4. **Evaluation Rubrics & Criteria**: Build rubrics composed of weighted criteria (`weight`, `max_score`, `description`) whose weights must sum to `100`.
5. **Evaluation Runs**: Pair a specific prompt version with a rubric and execute it against selected or all project test cases.
6. **Scores & Summaries**: Store generated model outputs, per-criterion scores and judge reasons, weighted total scores (`0`–`100`), and run-level summary metrics.

---

## Screenshots & Demo

- Demo video: `<link>`
- Dashboard & project overview: `docs/screenshots/dashboard.png`
- Prompt versioning & test cases: `docs/screenshots/prompts.png`
- Evaluation run results & criterion breakdown: `docs/screenshots/eval-results.png`

---

## Architecture

```mermaid
flowchart LR
    Client["React 19 + Vite UI"] -->|"HTTP :80"| Nginx["Nginx Reverse Proxy"]
    Nginx -->|"Static SPA /"| Client
    Nginx -->|"Proxy /api/* -> :8000/*"| API["FastAPI Backend"]
    API -->|"SQLAlchemy + Alembic"| DB[("PostgreSQL 16")]
    API -->|"LangChain (gemini | mock)"| LLM["Google Gemini API"]
```

- **Frontend (`frontend/`)**: Single-page React 19 + Vite application using React Router, TanStack Query, React Hook Form, Zod, and Tailwind CSS / shadcn components. All API calls target `VITE_API_URL` (default `/api` in Docker).
- **Reverse Proxy (`frontend/nginx.conf`)**: Serves the built Vite bundle on port `80` with SPA history fallback (`try_files $uri $uri/ /index.html`) and proxies `/api/` requests to `http://backend:8000/`.
- **Backend API (`app/`)**: FastAPI service exposing JWT-authenticated REST endpoints, Pydantic v2 request/response validation, and service-layer business logic. Startup runs `alembic upgrade head` via `entrypoint.sh` before launching Uvicorn.
- **Database (`PostgreSQL 16`)**: Relational store managed via SQLAlchemy 2.0 ORM and Alembic migrations (`alembic/versions/`), storing users, projects, prompts, prompt versions, test cases, rubrics, criteria, eval runs, eval results, and criterion results.
- **LLM & Judge Layer (`app/llm/`)**: `LLMService` generates prompt outputs and `JudgeService` scores outputs using LangChain (`langchain-google-genai`) when `LLM_PROVIDER=gemini`, or explicit `[MOCK]`-prefixed heuristics when `LLM_PROVIDER=mock`.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, React Router 7, TanStack Query 5, Axios, React Hook Form, Zod, Tailwind CSS 4 |
| Reverse Proxy | Nginx (`nginx:alpine`) |
| Backend | Python 3.12, FastAPI, Uvicorn, Pydantic v2, Pydantic Settings |
| Database & Migrations | PostgreSQL 16, SQLAlchemy 2.0, psycopg 3, Alembic |
| LLM Integration | LangChain (`langchain-core`, `langchain-google-genai`), Google GenAI, Tenacity |
| Auth & Security | JWT (`python-jose`), bcrypt / passlib, CORS middleware |
| Testing & CI | pytest, Starlette TestClient, ESLint, GitHub Actions, Docker Compose |

---

## Quickstart with Docker

1. Copy the environment template:

```bash
cp .env.example .env
```

2. Edit `.env` and set the required variables:
   - `POSTGRES_PASSWORD`: Database password (required; `docker-compose.yml` has no default password). `POSTGRES_USER` defaults to `postgres` and `POSTGRES_DB` defaults to `promptlab`.
   - `JWT_SECRET_KEY`: Random string of at least 32 characters (required when `DEBUG=False`).
   - `CORS_ORIGINS`: Comma-separated allowed origins (defaults to `http://localhost:5173,http://localhost`).
   - **Mock mode (no API key required)**:
     ```dotenv
     LLM_PROVIDER=mock
     LLM_MODEL=gemini-3.5-flash-lite
     LLM_API_KEY=
     ```
   - **Real Gemini mode**:
     ```dotenv
     LLM_PROVIDER=gemini
     LLM_MODEL=gemini-3.5-flash-lite
     LLM_API_KEY=your-actual-gemini-api-key
     ```

3. Build and start PostgreSQL, the FastAPI backend (runs `alembic upgrade head` on startup), and the Nginx frontend:

```bash
docker compose up --build
```

4. Open `http://localhost` in your browser. Health check is available at `http://localhost/api/health`.

---

## Local Development (Without Docker)

### Backend

```bash
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Update DATABASE_URL, TEST_DATABASE_URL, JWT_SECRET_KEY, and LLM_PROVIDER in .env
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

Run backend tests (requires a running PostgreSQL test database configured in `TEST_DATABASE_URL`):

```bash
pytest -v
```

### Frontend

```bash
cd frontend
npm ci
# Ensure frontend/.env points VITE_API_URL to http://localhost:8000
npm run dev
```

Run frontend lint and production build checks:

```bash
cd frontend
npm run lint && npm run build
```

---

## API Overview

| Group | Key Endpoints | Auth | Purpose |
| --- | --- | --- | --- |
| System | `GET /`, `GET /health` | Public | Service info and DB connectivity check (`SELECT 1`, returns `503` on failure) |
| Auth | `POST /auth/signup`, `POST /auth/login` | Public | Register user and issue JWT bearer token |
| Users | `GET /users/me` | JWT | Retrieve authenticated user profile |
| Projects | `POST/GET /projects`, `GET/PATCH/DELETE /projects/{project_id}` | JWT | Manage user-owned projects |
| Prompts & Versions | `POST/GET /projects/{project_id}/prompts`, `GET/PATCH/DELETE /prompts/{prompt_id}`, `POST/GET /prompts/{prompt_id}/versions`, `PATCH/DELETE /prompt-versions/{version_id}` | JWT | Manage prompts and immutable/editable prompt versions |
| Test Cases | `POST/GET /projects/{project_id}/test-cases`, `GET/PATCH/DELETE /test-cases/{test_case_id}` | JWT | Manage project test inputs |
| Rubrics & Criteria | `POST/GET /projects/{project_id}/rubrics`, `GET/PATCH/DELETE /rubrics/{rubric_id}`, `POST/GET /rubrics/{rubric_id}/criteria`, `PATCH/DELETE /rubrics/{rubric_id}/criteria/{criterion_id}` | JWT | Define rubrics and weighted evaluation criteria |
| Eval Runs | `POST/GET /projects/{project_id}/eval-runs`, `GET/PATCH/DELETE /eval-runs/{eval_run_id}`, `POST /eval-runs/{eval_run_id}/execute` | JWT | Create, manage, and execute evaluation runs |
| Eval Results | `POST/GET /eval-runs/{eval_run_id}/results`, `GET/PATCH/DELETE /eval-results/{eval_result_id}`, `GET /eval-runs/{eval_run_id}/summary` | JWT | Inspect per-test-case outputs, criterion scores, and run summaries |

Interactive Swagger/ReDoc docs (`/docs`, `/redoc`, `/openapi.json`) are enabled only when `DEBUG=True`.

---

## Design Decisions

- **LLM-as-Judge with Structured Output (`app/llm/judge.py`)**: `JudgeService` binds `ChatGoogleGenerativeAI` with `.with_structured_output(JudgeEvalResponse)` so the judge returns typed `CriterionEval` items (`criterion`, `score`, `reason`) rather than free-form text. `eval_service.py` verifies every returned criterion name exists in the rubric and every score falls within `0..max_score`. Both generation and judging retry transient rate-limit, 5xx, and timeout errors up to 3 attempts with Tenacity exponential backoff, without retrying auth errors.
- **Weighted Rubric Scoring (`app/llm/scoring.py`)**: Before execution, `validate_rubric` enforces at least one criterion and requires criterion weights to sum to `100`. `calculate_weighted_score` computes `round(sum((score / max_score) * weight))` across all criteria, normalizing heterogeneous `max_score` scales onto a `0`–`100` score.
- **Ownership-Based Authorization (`app/services/`, `tests/test_authorization.py`)**: Every project and nested resource query filters or joins against `Project.owner_id == current_user.id`. Requests for resources owned by another user return `404` instead of `403` to avoid leaking resource IDs, verified across all resource types in `tests/test_authorization.py`.
- **Explicit Mock Mode (`app/llm/provider.py`)**: Evaluation platforms must never present synthetic data as real model output. Setting `LLM_PROVIDER=gemini` with a missing/invalid key or auth failure raises `LLMConfigurationError`, marks the run `"failed"`, and returns HTTP `503` without fallback. `LLM_PROVIDER=mock` is opt-in, logs a startup warning, and prefixes every generated output and judge reason with `"[MOCK] "`.

---

## Testing & CI

The backend test suite (`tests/`, 74 tests) runs against an isolated PostgreSQL test database using per-test transaction rollbacks and covers:
- User signup, login (JSON and OAuth2 form data), and JWT validation
- Cross-user authorization isolation across all resources
- CRUD and constraint handling for projects, prompts, prompt versions, test cases, rubrics, criteria, eval runs, and eval results
- Weighted scoring math and bounds validation
- LLM provider configuration, error handling (`503` + `"failed"` status), Tenacity retries, `[MOCK] ` prefix enforcement, and `/health` DB checks
- End-to-end evaluation workflow

GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs on pushes and pull requests to `main`:
1. **Backend Tests**: Spins up PostgreSQL 16 and runs `pytest -v` with `LLM_PROVIDER=mock`.
2. **Frontend Build**: Installs dependencies with Node 22 and runs `npm run lint` and `npm run build`.
3. **Docker Build**: Builds both the backend and frontend Docker images after backend tests and frontend build succeed.

---

## Known Limitations & Roadmap

- **Not yet deployed**: No cloud deployment manifests or hosted environment are included; runs locally via Docker Compose or standalone dev servers.
- **No frontend automated tests**: CI runs `eslint` and `vite build`, but there are no unit or E2E browser tests for the React app yet.
- **Synchronous run execution**: `POST /eval-runs/{eval_run_id}/execute` processes test cases sequentially inside the HTTP request rather than offloading to a background worker queue.
- **Single live LLM provider**: Only `gemini` (via `langchain-google-genai`) and `mock` are implemented; adding other providers requires extending `app/llm/provider.py`.
