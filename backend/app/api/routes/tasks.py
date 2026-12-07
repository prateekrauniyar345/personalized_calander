from flask.views import MethodView
from flask_smorest import Blueprint
from app.schemas.task import (
    TaskCreateSchema,
    TaskQuerySchema,
    TaskSchema,
    TaskUpdateSchema,
)
from app.services.task_service import (
    create_task,
    delete_task,
    get_task,
    list_tasks,
    update_task,
)
from app.services.user_service import get_current_user

blp = Blueprint(
    "tasks",
    __name__,
    url_prefix="/api/v1/tasks",
    description="Operations on tasks",
)


@blp.route("")
class TaskListResource(MethodView):
    @blp.arguments(TaskQuerySchema, location="query")
    @blp.response(200, TaskSchema(many=True))
    def get(self, query_args):
        """List tasks for the current user"""
        user = get_current_user()
        return list_tasks(
            user.id,
            search=query_args.get("search", ""),
            status=query_args.get("status"),
            priority=query_args.get("priority"),
            category=query_args.get("category"),
        )

    @blp.arguments(TaskCreateSchema)
    @blp.response(201, TaskSchema)
    def post(self, payload):
        """Create a new task"""
        user = get_current_user()
        return create_task(user.id, payload)


@blp.route("/<int:item_id>")
class TaskItemResource(MethodView):
    @blp.response(200, TaskSchema)
    def get(self, item_id):
        """Get a task by ID"""
        user = get_current_user()
        return get_task(user.id, item_id)

    @blp.arguments(TaskUpdateSchema)
    @blp.response(200, TaskSchema)
    def patch(self, payload, item_id):
        """Update an existing task"""
        user = get_current_user()
        return update_task(user.id, item_id, payload)

    @blp.response(204)
    def delete(self, item_id):
        """Delete a task"""
        user = get_current_user()
        delete_task(user.id, item_id)
        return ""
