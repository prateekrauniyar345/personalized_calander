from flask.views import MethodView
from flask_smorest import Blueprint
from app.schemas.dashboard import DashboardSchema
from app.services.dashboard_service import get_dashboard_data
from app.services.user_service import get_current_user

blp = Blueprint(
    "dashboard",
    __name__,
    url_prefix="/api/v1",
    description="Dashboard analytics and summary endpoints",
)


@blp.route("/dashboard")
class DashboardResource(MethodView):
    @blp.response(200, DashboardSchema)
    def get(self):
        """Get dashboard summary stats, tasks, and goals"""
        user = get_current_user()
        return get_dashboard_data(user.id)
