from marshmallow import EXCLUDE, Schema, fields, validate
from app.schemas.fields import UTCDateTime


class PriorityTagSchema(Schema):
    id = fields.Int(dump_only=True)
    user_id = fields.Int(dump_only=True)
    name = fields.Str(required=True)
    color = fields.Str(required=True)
    created_at = UTCDateTime(dump_only=True)


class PriorityTagCreateSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    name = fields.Str(required=True, validate=validate.Length(min=1, max=60))
    color = fields.Str(
        load_default="#eab308", validate=validate.Length(min=3, max=20)
    )


class PriorityTagUpdateSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    name = fields.Str(validate=validate.Length(min=1, max=60))
    color = fields.Str(validate=validate.Length(min=3, max=20))
