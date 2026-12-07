from flask.views import MethodView
from flask_smorest import Blueprint
from app.schemas.goal import (
    GoalCreateSchema,
    GoalQuerySchema,
    GoalSchema,
    GoalUpdateSchema,
)
from app.services.goal_service import (
    create_goal,
    delete_goal,
    get_goal,
    list_goals,
    update_goal,
)
from app.services.user_service import get_current_user

blp = Blueprint(
    "goals",
    __name__,
    url_prefix="/api/v1/goals",
    description="Operations on goals",
)


@blp.route("")
class GoalListResource(MethodView):
    @blp.arguments(GoalQuerySchema, location="query")
    @blp.response(200, GoalSchema(many=True))
    def get(self, query_args):
        """List goals for the current user"""
        user = get_current_user()
        return list_goals(user.id, search=query_args.get("search", ""))

    @blp.arguments(GoalCreateSchema)
    @blp.response(201, GoalSchema)
    def post(self, payload):
        """Create a new goal"""
        user = get_current_user()
        return create_goal(user.id, payload)


@blp.route("/<int:item_id>")
class GoalItemResource(MethodView):
    @blp.response(200, GoalSchema)
    def get(self, item_id):
        """Get a goal by ID"""
        user = get_current_user()
        return get_goal(user.id, item_id)

    @blp.arguments(GoalUpdateSchema)
    @blp.response(200, GoalSchema)
    def patch(self, payload, item_id):
        """Update an existing goal"""
        user = get_current_user()
        return update_goal(user.id, item_id, payload)

    @blp.response(204)
    def delete(self, item_id):
        """Delete a goal"""
        user = get_current_user()
        delete_goal(user.id, item_id)
        return ""
