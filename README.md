# EduConnect Backend

A starter backend for a multi-educator coaching platform built with FastAPI, PostgreSQL, SQLAlchemy 2, and `uv`.

## Included
- Modular project structure
- User registration and JWT login
- Student / educator / admin roles
- Educator-only course creation
- Public course listing and course details
- PostgreSQL health check
- Environment-based configuration

> This is a development starter, not a production-hardened deployment. Before production, add Alembic migrations, refresh-token/session management, rate limiting, email verification, payment-provider integration, audit logging, and stronger admin provisioning.

## Requirements
- Python 3.12+
- PostgreSQL 15+
- `uv`

## 1. Create the database
In pgAdmin or `psql`, create a database named `educonnect`.
For local development, you can use the PostgreSQL `postgres` user, but a separate least-privilege application user is recommended.

Example SQL:
```sql
CREATE USER educonnect_app WITH PASSWORD 'choose-a-local-password';
CREATE DATABASE educonnect OWNER educonnect_app;
```

## 2. Configure environment
Copy `.env.example` to `.env` and update `DATABASE_URL` and `SECRET_KEY`.

Example:
```env
DATABASE_URL=postgresql+psycopg://educonnect_app:choose-a-local-password@localhost:5432/educonnect
SECRET_KEY=replace-with-a-long-random-secret
```

If your database password contains special URL characters (such as `@`, `/`, or `:`), URL-encode them in the connection string.

## 3. Install dependencies
From the project root:
```powershell
uv sync
```

## 4. Start the API
```powershell
uv run uvicorn app.main:app --reload
```

Open:
- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc
- Health: http://127.0.0.1:8000/health
- Database health: http://127.0.0.1:8000/health/database

## Account registration and password reset

The public registration endpoint accepts student and organization accounts. Admin accounts must be provisioned privately.

For local development, leave `MAIL_HOST` empty. The forgot-password form displays a local reset link for an existing account. The API also logs that link to the backend console. For a deployed app, configure `FRONTEND_BASE_URL` and the `MAIL_*` settings in `.env` so reset links are sent by your SMTP provider.

Required SMTP settings for email delivery:

```env
FRONTEND_BASE_URL=https://your-frontend.example.com
MAIL_HOST=smtp.example.com
MAIL_PORT=587
MAIL_USERNAME=your-smtp-username
MAIL_PASSWORD=your-smtp-password
MAIL_FROM=noreply@example.com
MAIL_STARTTLS=true
```

Reset links expire after one hour and can only be used once. The API returns the same confirmation for existing and unknown email addresses.

## 5. Test the basic flow
1. `POST /api/v1/auth/register` with a student or educator role.
2. `POST /api/v1/auth/login` with the same email and password.
3. Copy `access_token` from the response.
4. Click **Authorize** in Swagger and enter the token (Swagger's OAuth2 password flow uses the login endpoint).
5. Call `GET /api/v1/auth/me`.
6. Register an educator, log in as that educator, then call `POST /api/v1/courses`.

Registration intentionally does not permit public creation of admin users.

## Project structure
```text
educonnect-backend/
├── app/
│   ├── api/
│   │   ├── deps.py
│   │   └── v1/
│   │       ├── api.py
│   │       └── endpoints/
│   │           ├── auth.py
│   │           └── courses.py
│   ├── core/
│   │   ├── config.py
│   │   └── security.py
│   ├── db/
│   │   ├── base.py
│   │   └── session.py
│   ├── models/
│   │   ├── course.py
│   │   └── user.py
│   ├── schemas/
│   │   ├── auth.py
│   │   ├── course.py
│   │   └── user.py
│   └── main.py
├── tests/
├── .env.example
├── .gitignore
├── pyproject.toml
└── README.md
```

## Important security notes
- Never commit `.env`; it is ignored by Git.
- Change `SECRET_KEY` to a long random value.
- Do not store payment card numbers or CVV.
- Keep future S3 buckets private. Use short-lived presigned URLs for uploads/downloads.
- Do not expose admin registration publicly.
- Use Alembic migrations instead of relying on `create_all` for production schema changes.
