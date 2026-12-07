# Alembic migrations

This directory is reserved for Flask-Migrate revisions. After installing backend dependencies, initialize it once with:

```bash
flask --app run.py db init
flask --app run.py db migrate -m "initial schema"
flask --app run.py db upgrade
```

