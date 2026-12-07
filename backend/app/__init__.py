from flask import Flask
from flask_cors import CORS
from app.api import register_blueprints
from app.config import Config
from app.extensions import db, migrate
from app.services.user_service import ensure_demo_user


def create_app(config_class=Config):
    flask_app = Flask(__name__)
    flask_app.config.from_object(config_class)

    db.init_app(flask_app)
    migrate.init_app(flask_app, db)
    CORS(
        flask_app,
        origins=flask_app.config["CORS_ORIGINS"],
        supports_credentials=True,
    )
    register_blueprints(flask_app)

    with flask_app.app_context():
        from sqlalchemy import inspect, text
        from app.models import (  # noqa: F401
            CalendarEvent,
            Category,
            Goal,
            Note,
            PriorityTag,
            Task,
            User,
        )

        db.create_all()

        inspector = inspect(db.engine)
        if "task" in inspector.get_table_names():
            cols = {c["name"]: c for c in inspector.get_columns("task")}
            if "category" not in cols:
                db.session.execute(
                    text("ALTER TABLE task ADD COLUMN category VARCHAR(60) DEFAULT ''")
                )
            if "category_id" not in cols:
                db.session.execute(
                    text("ALTER TABLE task ADD COLUMN category_id INTEGER")
                )
            priority_col = cols.get("priority")
            if (
                priority_col
                and db.engine.dialect.name == "postgresql"
                and getattr(priority_col["type"], "length", None) == 20
            ):
                db.session.execute(
                    text("ALTER TABLE task ALTER COLUMN priority TYPE VARCHAR(60)")
                )
            db.session.commit()

        ensure_demo_user()

    return flask_app



