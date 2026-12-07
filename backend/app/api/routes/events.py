from flask.views import MethodView
from flask_smorest import Blueprint
from app.schemas.calendar_event import (
    CalendarEventCreateSchema,
    CalendarEventQuerySchema,
    CalendarEventSchema,
    CalendarEventUpdateSchema,
)
from app.services.event_service import (
    create_event,
    delete_event,
    get_event,
    list_events,
    update_event,
)
from app.services.user_service import get_current_user

blp = Blueprint(
    "events",
    __name__,
    url_prefix="/api/v1/events",
    description="Operations on calendar events",
)


@blp.route("")
class EventListResource(MethodView):
    @blp.arguments(CalendarEventQuerySchema, location="query")
    @blp.response(200, CalendarEventSchema(many=True))
    def get(self, query_args):
        """List calendar events for the current user"""
        user = get_current_user()
        return list_events(user.id, search=query_args.get("search", ""))

    @blp.arguments(CalendarEventCreateSchema)
    @blp.response(201, CalendarEventSchema)
    def post(self, payload):
        """Create a new calendar event"""
        user = get_current_user()
        return create_event(user.id, payload)


@blp.route("/<int:item_id>")
class EventItemResource(MethodView):
    @blp.response(200, CalendarEventSchema)
    def get(self, item_id):
        """Get a calendar event by ID"""
        user = get_current_user()
        return get_event(user.id, item_id)

    @blp.arguments(CalendarEventUpdateSchema)
    @blp.response(200, CalendarEventSchema)
    def patch(self, payload, item_id):
        """Update an existing calendar event"""
        user = get_current_user()
        return update_event(user.id, item_id, payload)

    @blp.response(204)
    def delete(self, item_id):
        """Delete a calendar event"""
        user = get_current_user()
        delete_event(user.id, item_id)
        return ""
