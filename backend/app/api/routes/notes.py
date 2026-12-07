from flask.views import MethodView
from flask_smorest import Blueprint
from app.schemas.note import (
    NoteCreateSchema,
    NoteQuerySchema,
    NoteSchema,
    NoteUpdateSchema,
)
from app.services.note_service import (
    create_note,
    delete_note,
    get_note,
    list_notes,
    update_note,
)
from app.services.user_service import get_current_user

blp = Blueprint(
    "notes",
    __name__,
    url_prefix="/api/v1/notes",
    description="Operations on notes",
)


@blp.route("")
class NoteListResource(MethodView):
    @blp.arguments(NoteQuerySchema, location="query")
    @blp.response(200, NoteSchema(many=True))
    def get(self, query_args):
        """List notes for the current user"""
        user = get_current_user()
        return list_notes(user.id, search=query_args.get("search", ""))

    @blp.arguments(NoteCreateSchema)
    @blp.response(201, NoteSchema)
    def post(self, payload):
        """Create a new note"""
        user = get_current_user()
        return create_note(user.id, payload)


@blp.route("/<int:item_id>")
class NoteItemResource(MethodView):
    @blp.response(200, NoteSchema)
    def get(self, item_id):
        """Get a note by ID"""
        user = get_current_user()
        return get_note(user.id, item_id)

    @blp.arguments(NoteUpdateSchema)
    @blp.response(200, NoteSchema)
    def patch(self, payload, item_id):
        """Update an existing note"""
        user = get_current_user()
        return update_note(user.id, item_id, payload)

    @blp.response(204)
    def delete(self, item_id):
        """Delete a note"""
        user = get_current_user()
        delete_note(user.id, item_id)
        return ""
