# EduConnect

EduConnect is a FastAPI backend with an Angular portal. Users, courses, enrollments, password reset tokens, analytics, and portal records are stored in MongoDB.

## Requirements

- Python 3.12+
- Node.js and npm
- MongoDB Community Server
- `uv`

## Start MongoDB

On Windows, MongoDB Community Server runs as a Windows service. Check that it is running:

```powershell
Get-Service MongoDB
```

If it is stopped, start PowerShell as Administrator and run `Start-Service MongoDB`.

## Configure and run the API

From the backend project directory (`main-Pratik`):

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
uv sync
uv run uvicorn app.main:app --reload
```

The defaults connect to `mongodb://127.0.0.1:27017` and create/use the `educonnect` database. Set `SECRET_KEY` in `.env` before using the app beyond local development. On API startup, MongoDB indexes are created and demo records are inserted once into the portal collections and course catalog. The UI reads and updates records through the API; it does not use these fixture lists directly. The course catalog includes UPSC ESE 2027 mock courses. The course seeder only inserts missing titles, so later app starts do not overwrite MongoDB edits.

API docs: <http://127.0.0.1:8000/docs>

## Run the Angular frontend

In another terminal:

```powershell
cd Frontend
npm.cmd install
npm.cmd start
```

Open <http://localhost:4200>. The development proxy forwards `/api` requests to FastAPI.

## Main MongoDB collections

- `users`: login accounts and organization profiles
- `courses`, `enrollments`: the learning catalog and student enrollment data
- `password_reset_tokens`: expiring one-time reset tokens
- `portal_users`, `sales`, `transactions`, `coupons`: portal management screens
- `counters`: integer IDs used by the API

The portal endpoints require an administrator or organization account. For local use, register an organization account at `/register`, then sign in at `/login`. Public registration cannot create an administrator account.

## Existing PostgreSQL data

Changing `MONGO_URI` does not copy records out of a previous PostgreSQL database. Back up and migrate any existing PostgreSQL users, courses, enrollments, and reset tokens before switching a populated installation to MongoDB.

## Password reset email

For local development, leave `MAIL_HOST` empty; the backend logs a reset link and includes it in the response. For email delivery, set `FRONTEND_BASE_URL`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM`, and `MAIL_STARTTLS` in `.env`.

Never commit `.env`. Do not store payment card numbers or CVV in MongoDB.
