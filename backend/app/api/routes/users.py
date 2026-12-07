from flask.views import MethodView
from flask_smorest import Blueprint
from app.schemas.user import (
    UserCreateSchema,
    UserQuerySchema,
    UserSchema,
    UserUpdateSchema,
)
from app.services.user_service import (
    create_user,
    delete_user,
    get_current_user,
    get_user,
    list_users,
    update_user,
)

blp = Blueprint(
    "users",
    __name__,
    url_prefix="/api/v1",
    description="Authenticated user and user management endpoints",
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

    @blp.arguments(UserUpdateSchema)
    @blp.response(200, UserSchema)
    def patch(self, payload):
        """Update current authenticated user profile"""
        user = get_current_user()
        return update_user(user.id, payload)


@blp.route("/users")
class UserListResource(MethodView):
    @blp.arguments(UserQuerySchema, location="query")
    @blp.response(200, UserSchema(many=True))
    def get(self, query_args):
        """List all users"""
        return list_users(search=query_args.get("search", ""))

    @blp.arguments(UserCreateSchema)
    @blp.response(201, UserSchema)
    def post(self, payload):
        """Create a new user"""
        return create_user(payload)


@blp.route("/users/<int:user_id>")
class UserItemResource(MethodView):
    @blp.response(200, UserSchema)
    def get(self, user_id):
        """Get a user by ID"""
        return get_user(user_id)

    @blp.arguments(UserUpdateSchema)
    @blp.response(200, UserSchema)
    def patch(self, payload, user_id):
        """Partially update a user"""
        return update_user(user_id, payload)

    @blp.arguments(UserUpdateSchema)
    @blp.response(200, UserSchema)
    def put(self, payload, user_id):
        """Update a user"""
        return update_user(user_id, payload)

    @blp.response(204)
    def delete(self, user_id):
        """Delete a user and their associated records"""
        delete_user(user_id)
        return ""
