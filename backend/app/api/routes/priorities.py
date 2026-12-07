from flask.views import MethodView
from flask_smorest import Blueprint
from app.schemas.priority_tag import (
    PriorityTagCreateSchema,
    PriorityTagSchema,
    PriorityTagUpdateSchema,
)
from app.services.personalize_service import (
    create_priority,
    delete_priority,
    list_priorities,
    update_priority,
)
from app.services.user_service import get_current_user

blp = Blueprint(
    "priorities",
    __name__,
    url_prefix="/api/v1/priorities",
    description="Operations on personalized priority tags",
)


@blp.route("")
class PriorityListResource(MethodView):
    @blp.response(200, PriorityTagSchema(many=True))
    def get(self):
        """List priority tags for the current user"""
        user = get_current_user()
        return list_priorities(user.id)

    @blp.arguments(PriorityTagCreateSchema)
    @blp.response(201, PriorityTagSchema)
    def post(self, payload):
        """Create a new priority tag"""
        user = get_current_user()
        return create_priority(user.id, payload)


@blp.route("/<int:item_id>")
class PriorityItemResource(MethodView):
    @blp.arguments(PriorityTagUpdateSchema)
    @blp.response(200, PriorityTagSchema)
    def patch(self, payload, item_id):
        """Update an existing priority tag"""
        user = get_current_user()
        return update_priority(user.id, item_id, payload)

    @blp.response(204)
    def delete(self, item_id):
        """Delete a priority tag"""
        user = get_current_user()
        delete_priority(user.id, item_id)
        return ""
