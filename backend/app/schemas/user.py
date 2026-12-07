from marshmallow import EXCLUDE, Schema, fields, validate
from app.schemas.fields import UTCDateTime


class UserSchema(Schema):
    id = fields.Int(dump_only=True)
    external_id = fields.Str(dump_only=True)
    email = fields.Str(dump_only=True)
    display_name = fields.Str(dump_only=True)
    created_at = UTCDateTime(dump_only=True)


class UserCreateSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    external_id = fields.Str(
        required=True, validate=validate.Length(min=1, max=255)
    )
    email = fields.Email(
        required=True, validate=validate.Length(min=3, max=255)
    )
    display_name = fields.Str(
        required=True, validate=validate.Length(min=1, max=255)
    )


class UserUpdateSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    email = fields.Email(validate=validate.Length(min=3, max=255))
    display_name = fields.Str(validate=validate.Length(min=1, max=255))


class UserQuerySchema(Schema):
    class Meta:
        unknown = EXCLUDE

    search = fields.Str()
