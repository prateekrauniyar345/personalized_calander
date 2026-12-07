from marshmallow import Schema, fields
from app.schemas.fields import UTCDateTime


class UserSchema(Schema):
    id = fields.Int(dump_only=True)
    external_id = fields.Str(dump_only=True)
    email = fields.Email(dump_only=True)
    display_name = fields.Str(dump_only=True)
    created_at = UTCDateTime(dump_only=True)
