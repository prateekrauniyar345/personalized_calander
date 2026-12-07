from marshmallow import EXCLUDE, Schema, fields, validate
from app.schemas.fields import UTCDateTime


class NoteSchema(Schema):
    id = fields.Int(dump_only=True)
    user_id = fields.Int(dump_only=True)
    title = fields.Str(required=True)
    content = fields.Str(allow_none=True)
    format = fields.Str(allow_none=True)
    tags = fields.List(fields.Raw(), allow_none=True)
    created_at = UTCDateTime(dump_only=True)
    updated_at = UTCDateTime(dump_only=True)


class NoteCreateSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    title = fields.Str(required=True, validate=validate.Length(min=1, max=255))
    content = fields.Str(load_default="")
    format = fields.Str(load_default="markdown")
    tags = fields.List(fields.Raw(), load_default=list)


class NoteUpdateSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    title = fields.Str(validate=validate.Length(min=1, max=255))
    content = fields.Str(allow_none=True)
    format = fields.Str(allow_none=True)
    tags = fields.List(fields.Raw(), allow_none=True)


class NoteQuerySchema(Schema):
    class Meta:
        unknown = EXCLUDE

    search = fields.Str()
