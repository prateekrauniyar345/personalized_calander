from marshmallow import EXCLUDE, Schema, fields, validate
from app.schemas.fields import UTCDateTime


class CalendarEventSchema(Schema):
    id = fields.Int(dump_only=True)
    user_id = fields.Int(dump_only=True)
    title = fields.Str(required=True)
    description = fields.Str(allow_none=True)
    starts_at = UTCDateTime(required=True)
    ends_at = UTCDateTime(required=True)
    color = fields.Str(allow_none=True)
    created_at = UTCDateTime(dump_only=True)


class CalendarEventCreateSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    title = fields.Str(required=True, validate=validate.Length(min=1, max=255))
    description = fields.Str(load_default="")
    starts_at = UTCDateTime(required=True)
    ends_at = UTCDateTime(required=True)
    color = fields.Str(load_default="blue")


class CalendarEventUpdateSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    title = fields.Str(validate=validate.Length(min=1, max=255))
    description = fields.Str(allow_none=True)
    starts_at = UTCDateTime()
    ends_at = UTCDateTime()
    color = fields.Str(allow_none=True)


class CalendarEventQuerySchema(Schema):
    class Meta:
        unknown = EXCLUDE

    search = fields.Str()
