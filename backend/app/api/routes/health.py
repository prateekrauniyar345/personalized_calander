from flask.views import MethodView
from flask_smorest import Blueprint
from app.schemas.health import HealthSchema

blp = Blueprint(
    "health",
    __name__,
    url_prefix="/api/v1",
    description="Service health check endpoints",
)


@blp.route("/health")
class HealthResource(MethodView):
    @blp.response(200, HealthSchema)
    def get(self):
        """Health check"""
        return {"status": "ok"}
