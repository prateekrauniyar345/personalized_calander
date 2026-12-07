from flask.views import MethodView
from flask_smorest import Blueprint
from app.schemas.user import UserSchema
from app.services.user_service import get_current_user

blp = Blueprint(
    "users",
    __name__,
    url_prefix="/api/v1",
    description="Authenticated user endpoints",
)


@blp.route("/me")
class MeResource(MethodView):
    @blp.response(200, UserSchema)
    def get(self):
        """Get current authenticated user profile"""
        return get_current_user()

    @blp.response(200, UserSchema)
    def post(self):
        """Sync or create the signed-in user in the database"""
        return get_current_user()
