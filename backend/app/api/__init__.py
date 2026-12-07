from flask_smorest import Blueprint as SmorestBlueprint
from app.api.routes import BLUEPRINTS
from app.extensions import api


def register_blueprints(app):
    api.init_app(app)
    for blueprint in BLUEPRINTS:
        if isinstance(blueprint, SmorestBlueprint):
            api.register_blueprint(blueprint)
        else:
            app.register_blueprint(blueprint)



