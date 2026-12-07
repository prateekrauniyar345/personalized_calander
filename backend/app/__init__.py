import os
from flask import Flask
from flask_cors import CORS
from .config import Config
from .extensions import db, migrate
from .api import register_blueprints


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    db.init_app(app)
    migrate.init_app(app, db)
    CORS(
        app,
        origins=app.config["CORS_ORIGINS"],
        supports_credentials=True,
    )
    register_blueprints(app)

    with app.app_context():
        from .models import User

        db.create_all()

        if not User.query.filter_by(external_id="demo-user").first():
            db.session.add(
                User(
                    external_id="demo-user",
                    email="demo@personalized.local",
                    display_name="Demo Planner",
                )
            )
            db.session.commit()

    return app


