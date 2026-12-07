from .routes import api


def register_blueprints(app):
    app.register_blueprint(api, url_prefix="/api/v1")


