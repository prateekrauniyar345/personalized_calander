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
        from app.models import (  # noqa: F401
            CalendarEvent,
            Goal,
            Note,
            Task,
            User,
        )

        db.create_all()
        ensure_demo_user()

    return flask_app



