from marshmallow import EXCLUDE, Schema, fields, validate
from app.schemas.fields import UTCDateTime


class CategorySchema(Schema):
    id = fields.Int(dump_only=True)
    user_id = fields.Int(dump_only=True)
    name = fields.Str(required=True)
    color = fields.Str(required=True)
    created_at = UTCDateTime(dump_only=True)


class CategoryCreateSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    name = fields.Str(required=True, validate=validate.Length(min=1, max=60))
    color = fields.Str(
        load_default="#5b54d6", validate=validate.Length(min=3, max=20)
    )


class CategoryUpdateSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    name = fields.Str(validate=validate.Length(min=1, max=60))
    color = fields.Str(validate=validate.Length(min=3, max=20))
