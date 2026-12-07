# Personalized Calendar

A local-first personal planning dashboard with React, Flask, PostgreSQL, and Docker.

## Stack

- Frontend: React + Vite + JavaScript, Bootstrap 5, React Router, MSAL browser
- Backend: Flask, SQLAlchemy, Alembic/Flask-Migrate, Flask-CORS
- Database: PostgreSQL
- Runtime: Docker Compose with frontend, backend, database, and Nginx services

## Run locally

1. Copy the environment examples:

   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

2. Add your Microsoft Entra application values to `frontend/.env`.

   Register the matching SPA redirect URI (`http://localhost:3000/auth.html` for Vite or `http://localhost/auth.html` through Nginx) in Microsoft Entra ID.

3. Start all services:

   ```bash
   docker compose up --build
   ```

4. Open `http://localhost`.

The API is available at `http://localhost/api/v1/health` through Nginx. The backend also listens on port 5000 and PostgreSQL on port 5432 for local development.

## Project structure

```text
backend/
  app/
    api/          # versioned blueprints
    models/       # SQLAlchemy models
    services/     # domain logic
    extensions.py
  migrations/
  run.py
frontend/
  src/
    components/   # reusable UI
    features/     # domain-oriented screens and API hooks
    layouts/
    pages/
    services/
    styles/
nginx/
docker-compose.yml
```

## API

The initial API includes authenticated user bootstrap plus CRUD for tasks, goals, notes, calendar events, and dashboard analytics. Requests may send a Microsoft access token as `Authorization: Bearer <token>`; when authentication is disabled for local development, the API uses a deterministic demo user.

## Database migrations

Inside the backend container:

```bash
flask --app run.py db migrate -m "describe change"
flask --app run.py db upgrade
```

