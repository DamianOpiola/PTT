# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**PTT (Powerful Text Transformer)** — web app for processing text and table-like data, aimed at people with no technical background. All 40 tools run **in the browser** (React 19 + Vite 7); the text never leaves the user's computer. The Django 5.0 + DRF backend only handles accounts and saved history. Deployed via Docker + nginx. The interface is in Polish.

## Commands

### Docker (primary workflow)
```bash
make build       # Build Docker images
make up          # Start all containers (frontend: :80, backend: :8000)
make down        # Stop containers
make test        # Run backend tests in Docker
make shell       # Django shell
make migrate     # Run migrations
make logs        # Follow logs
```

### Backend (manual)
```bash
cd backend
source venv/bin/activate
python manage.py runserver          # Dev server at :8000
python manage.py test               # All tests
python manage.py test apps.users    # Single app tests
python manage.py migrate
```

### Frontend (manual)
```bash
cd frontend
npm install
npm run dev      # Dev server at :5173 (Vite proxies /api → :8000)
npm run build    # Build to dist/
npm test         # Engine tests (node --test)
npx eslint .
```

## Architecture

### Backend
Django apps live in `backend/apps/` and are registered in `INSTALLED_APPS` by short name (not dotted path) because `apps/` is added to `sys.path` in `config/settings.py`.

- **`apps/users/`** — JWT-based auth using Django's built-in User model; registration and profile endpoints; `account.py` holds password reset by e-mail and the helpers for account deletion (`DELETE /api/users/profile/` with the password)
- **`apps/transformer/`** — Legacy server-side transformation API (21 operations, throttled). The frontend no longer calls it and its URLs are only mounted when `ENABLE_LEGACY_TRANSFORM_API=True`; the tools live in the frontend engine
- **`apps/history/`** — Per-user history of past transformations (requires auth)
- **`config/`** — Django project config (settings, root URLs, wsgi/asgi)

**Operation Registry Pattern** (`apps/transformer/`, legacy API):
- `base.py` — `BaseOperation` ABC: subclasses define `name`, `description`, implement `execute(text) -> str`, and optionally `get_parameter_schema()`
- `registry.py` — global `registry` singleton; operations self-register via `@registry.register` decorator
- `operations/__init__.py` — must import every operation class to trigger registration; adding a new operation requires creating a file, decorating the class, and adding the import here

### Frontend
Feature-based structure under `frontend/src/`:

- **`features/`** — `auth/`, `transform/`, `history/`, `help/`, `changelog/` — each feature is self-contained with its JSX and CSS
- **`features/transform/engine/`** — the client-side engine:
  - `ops/*.js` — tools as plain objects `{name, label, category, description, keywords, parameters, example, run(text, params)}`; `run` is pure
  - `registry.js` — single source of truth (sidebar, options form, help page and runner read from it); adding a tool = add the object to its `ops/` file's exported list and a Polish search entry in `keywordsPl.js` (a test enforces it)
  - `transform.worker.js` + `useTransformRunner.js` — tools run in a Web Worker with a timeout, with an inline fallback
  - `fileIO.js` — file reading with encoding detection, downloads
  - `legacyChoices.js` — maps pre-translation English option names (still present in old history entries) to the Polish ones
  - `engine.test.js` — tests; option names and error messages in tests are Polish
- User-facing strings are written in Polish directly in the code (no i18n framework). Choice-type option names double as map keys in the `ops/` files, so rename them in both places
- **`services/api.js`** — Axios instance with base URL `/api`; request interceptor injects JWT; response interceptor auto-refreshes tokens on 401 and redirects to `/login` on failure
- **`services/authContext.jsx`** — React context (`AuthProvider` / `useAuth`) that manages auth state; tokens stored in `localStorage`
- **`App.jsx`** — routing with `ProtectedRoute` (redirect to `/login`) and `PublicRoute` (redirect to `/` if already authenticated); Transform page (`/`), Help (`/help`) and the changelog (`/nowosci`) are public, History (`/history`) requires auth

### API / Networking
In development, Vite proxies `/api` requests to `localhost:8000`. In production, nginx serves the built frontend and proxies `/api` to the backend container — both use the same relative `/api` base URL in `api.js`.

JWT config: access token 1 hour, refresh token 7 days with rotation; rotated and logged-out refresh tokens are blacklisted (`/api/token/blacklist/`). Login, registration, token refresh and history writes are rate limited (`DEFAULT_THROTTLE_RATES`). `/api/health/` serves the container health checks.

Security headers, including the Content-Security-Policy, are set in `frontend/nginx.conf`. The policy forbids inline scripts (hence `public/consent-default.js`) and lists every external host; a new external script, font or frame needs its host added there.

## Environment Variables (`backend/.env`)

```env
SECRET_KEY=...
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DB_ENGINE=sqlite3          # or postgresql
CORS_ALLOW_ALL=True        # set False in production
ENABLE_LEGACY_TRANSFORM_API=False   # optional: the old /api/transform/ endpoints are off by default
TRANSFORM_THROTTLE_RATE=60/min   # optional, legacy transform API
LOGIN_THROTTLE_RATE=10/min       # optional; also REGISTER_ (5/hour), TOKEN_REFRESH_ (30/min), HISTORY_WRITE_ (30/min)
FRONTEND_URL=http://localhost:5173  # where password reset links point
EMAIL_HOST=                      # optional SMTP server (+ EMAIL_PORT, EMAIL_HOST_USER, EMAIL_HOST_PASSWORD, EMAIL_USE_TLS, EMAIL_FROM); empty = mails go to the log
HISTORY_MAX_TEXT_LENGTH=1000000  # optional: characters per saved text; HISTORY_MAX_ENTRIES=200 per account
TRANSFORM_MAX_TEXT_LENGTH=10000000   # optional, legacy transform API
NUM_PROXIES=1              # optional: proxies in front of Django (nginx = 1, + Cloudflare = 2)
```

`LANGUAGE_CODE` is `pl`, so Django/DRF validation and auth messages reach the user in Polish.

Docker uses `backend/.env.docker` automatically via `docker-compose.yml`.
## Changelog page

`frontend/src/features/changelog/changelogData.js` holds the user-facing changelog shown at `/nowosci` (Polish, newest first, written for non-technical users). When a change is visible to users, add an entry there; a new release `id` makes the dot next to "Nowości" in the navbar reappear.

## Description for AI agents and scrapers

`/llms.txt` (overview) and `/llms-full.txt` (options and a worked example per tool) are generated from the tool registry and the changelog by `frontend/scripts/generate-llms.mjs` (text built in `engine/llmsText.js`). They are regenerated before `npm run dev` and `npm run build` and are not committed. `index.html` links to them and carries a `<noscript>` summary; `public/robots.txt` points to them. New tools appear there automatically; edit `llmsText.js` only for the general facts about the site.
