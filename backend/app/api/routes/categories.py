from flask.views import MethodView
from flask_smorest import Blueprint
from app.schemas.category import (
    CategoryCreateSchema,
    CategorySchema,
    CategoryUpdateSchema,
)
from app.services.personalize_service import (
    create_category,
    delete_category,
    list_categories,
    update_category,
)
from app.services.user_service import get_current_user

blp = Blueprint(
    "categories",
    __name__,
    url_prefix="/api/v1/categories",
    description="Operations on personalized task categories",
)


@blp.route("")
class CategoryListResource(MethodView):
    @blp.response(200, CategorySchema(many=True))
    def get(self):
        """List task categories for the current user"""
        user = get_current_user()
        return list_categories(user.id)

    @blp.arguments(CategoryCreateSchema)
    @blp.response(201, CategorySchema)
    def post(self, payload):
        """Create a new task category"""
        user = get_current_user()
        return create_category(user.id, payload)


@blp.route("/<int:item_id>")
class CategoryItemResource(MethodView):
    @blp.arguments(CategoryUpdateSchema)
    @blp.response(200, CategorySchema)
    def patch(self, payload, item_id):
        """Update an existing task category"""
        user = get_current_user()
        return update_category(user.id, item_id, payload)

    @blp.response(204)
    def delete(self, item_id):
        """Delete a task category"""
        user = get_current_user()
        delete_category(user.id, item_id)
        return ""
