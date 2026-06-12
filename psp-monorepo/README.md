# PSP Platform — Monorepo Foundation

A Payment Service Provider (PSP) web platform foundation with three role-based portals:
**Merchant**, **Admin**, and **Super Admin**.

The stack is intentionally classic and dependency-light:

- **Backend:** Python 3.11 · FastAPI · SQLAlchemy 2.0 (async) · asyncpg · PostgreSQL · Redis · PyJWT · passlib[bcrypt]
- **Frontend:** React 18 (plain JS, no TypeScript) · Vite · React Router v6 · Recharts · raw CSS only (no Tailwind / Bootstrap)
- **Deployment:** Docker Compose (db · cache · backend · frontend)

---

## Repository Layout

```
psp-monorepo/
├── docker-compose.yml
├── README.md
├── backend/
│   ├── .env.example
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── main.py        # FastAPI app, routes, exception handlers, CORS, Redis
│   ├── config.py      # Settings (pydantic-settings)
│   ├── database.py    # Async engine, session, declarative Base
│   ├── models.py      # User model + UserRole enum
│   ├── schemas.py     # Pydantic schemas + unified envelope
│   ├── auth.py        # Password hashing, JWT, get_current_user, RoleChecker
│   └── seed.py        # Idempotent dev-user seeding
└── frontend/
    ├── .env.example
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── context/AuthContext.js
        ├── components/{Layout,ProtectedRoute,Sidebar}.jsx
        ├── pages/
        │   ├── merchant/{Login,Dashboard}.jsx
        │   ├── admin/{Login,Dashboard}.jsx
        │   └── superadmin/{Login,Dashboard}.jsx
        └── styles/{auth,dashboard,layout}.css
```

---

## Quickstart — Docker (recommended)

```bash
# 1. Clone or enter the project
cd psp-monorepo

# 2. Set up env files (copy + edit as needed)
cp backend/.env.example   backend/.env
cp frontend/.env.example  frontend/.env

# 3. Bring the stack up
docker compose up --build
```

Then open:

| Service              | URL                                |
| -------------------- | ---------------------------------- |
| Frontend (Vite)      | http://localhost:5173              |
| Backend API          | http://localhost:8000              |
| Backend Swagger UI   | http://localhost:8000/api/v1/docs  |
| PostgreSQL           | `localhost:5432`                   |
| Redis                | `localhost:6379`                   |

The first time the backend starts, it:

1. Creates the `users` table.
2. Seeds the three test accounts below (idempotent — re-runs are safe).

To stop and wipe data:

```bash
docker compose down -v
```

---

## Quickstart — Local Development (no Docker)

You will need **Python 3.11+**, **Node 18+**, **PostgreSQL 14+**, and **Redis 6+** running locally.

### Backend

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit .env: point DATABASE_URL and REDIS_URL at your local services.

# (Optional) seed once before starting the server:
python seed.py

uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

> The lifespan hook also auto-creates tables and re-runs the seed on startup.

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Vite will start at **http://localhost:5173**.

---

## Pre-Seeded Test Accounts

All three accounts share the password **`Test@1234`**.

| Role         | Email                  | Password    | Portal                          |
| ------------ | ---------------------- | ----------- | ------------------------------- |
| Merchant     | `merchant@test.com`    | `Test@1234` | http://localhost:5173/merchant/login   |
| Admin        | `admin@test.com`       | `Test@1234` | http://localhost:5173/admin/login      |
| Super Admin  | `superadmin@test.com`  | `Test@1234` | http://localhost:5173/superadmin/login |

> Trying to access a portal you do not own (e.g. logging in as a merchant and visiting `/admin/dashboard`) automatically bounces you to your own dashboard.

---

## API Surface (v1)

Every endpoint returns a uniform envelope:

```json
{ "success": true, "data": { ... }, "message": "Context" }
```

| Method | Path                  | Auth        | Purpose                          |
| ------ | --------------------- | ----------- | -------------------------------- |
| GET    | `/api/v1/health`      | Public      | Service heartbeat                |
| POST   | `/api/v1/auth/login`  | Public      | Email/password → JWT + user      |
| GET    | `/api/v1/auth/me`     | Bearer JWT  | Current active user              |

JWT claims: `sub` (email), `id`, `role`, `exp`, `iat` · HS256.

A `RoleChecker(["admin", "super_admin"])` dependency factory lives in `backend/auth.py` and is ready to gate any future role-restricted endpoint.

---

## Design System

| Token                 | Value     |
| --------------------- | --------- |
| Primary Brand Blue    | `#4f8ef7` |
| Dark Sidebar Deck     | `#1a1f36` |
| Global Canvas         | `#f4f6fb` |
| Card / Surface White  | `#ffffff` |
| Success Green         | `#2ecc71` |
| Danger Red            | `#e74c3c` |
| Warning Orange        | `#f39c12` |

Plain, modular CSS lives under `frontend/src/styles/`. The layout is fully responsive — at ≤ 960 px the sidebar collapses into a slide-in drawer toggled by the header's hamburger button.

---

## Project Conventions

- **No TypeScript.** All frontend code is plain ES modules + JSX.
- **No Tailwind / Bootstrap.** Styling is hand-written CSS modules organized by concern.
- **Unified API envelope.** Every response — success or error — flows through the `{success, data, message}` shape.
- **Hard role boundaries.** `ProtectedRoute` validates JWT presence *and* role match before rendering, and a 401 from anywhere logs the user out and bounces them back to their portal's login screen.
- **Idempotent seeding.** Re-running the seed script never duplicates users.

---

## Troubleshooting

| Symptom                                              | Likely cause / fix                                                                |
| ---------------------------------------------------- | --------------------------------------------------------------------------------- |
| `connection refused` on Postgres                     | `db` service still starting — the backend healthcheck waits, but local runs need PG up first. |
| Frontend can't reach API (`Network error` on login)  | Confirm `VITE_API_URL` matches the backend's exposed URL (default `http://localhost:8000/api/v1`). |
| `403 Forbidden` after login                          | The account is inactive. Check `users.is_active` in Postgres.                     |
| Bounced to login on every navigation                 | JWT expired (default 24h) — log in again or raise `JWT_EXPIRE_MINUTES` in `.env`. |
| Sidebar won't open on mobile                         | Tap the hamburger in the header — backdrop click closes it.                       |

---

## License

Foundational scaffold — adapt freely for your PSP implementation.
