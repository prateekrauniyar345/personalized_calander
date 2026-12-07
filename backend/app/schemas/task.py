from marshmallow import EXCLUDE, Schema, fields, validate
from app.schemas.fields import UTCDateTime


class TaskSchema(Schema):
    id = fields.Int(dump_only=True)
    user_id = fields.Int(dump_only=True)
    title = fields.Str(required=True)
    description = fields.Str(allow_none=True)
    status = fields.Str()
    priority = fields.Str()
    category = fields.Str(allow_none=True)
    category_id = fields.Int(allow_none=True)
    due_at = UTCDateTime(allow_none=True)
    recurrence = fields.Str(allow_none=True)
    estimate_minutes = fields.Int(allow_none=True)
    tags = fields.List(fields.Raw(), allow_none=True)
    parent_id = fields.Int(allow_none=True)
    created_at = UTCDateTime(dump_only=True)


class TaskCreateSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    title = fields.Str(required=True, validate=validate.Length(min=1, max=255))
    description = fields.Str(load_default="")
    status = fields.Str(
        load_default="todo",
        validate=validate.OneOf(["todo", "in_progress", "done"]),
    )
    priority = fields.Str(
        load_default="Medium",
        validate=validate.Length(min=1, max=60),
    )
    category = fields.Str(load_default="", allow_none=True)
    category_id = fields.Int(allow_none=True)
    due_at = UTCDateTime(allow_none=True)
    recurrence = fields.Str(load_default="none")
    estimate_minutes = fields.Int(
        load_default=30, validate=validate.Range(min=0)
    )
    tags = fields.List(fields.Raw(), load_default=list)
    parent_id = fields.Int(allow_none=True)


class TaskUpdateSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    title = fields.Str(validate=validate.Length(min=1, max=255))
    description = fields.Str(allow_none=True)
    status = fields.Str(
        validate=validate.OneOf(["todo", "in_progress", "done"])
    )
    priority = fields.Str(validate=validate.Length(min=1, max=60))
    category = fields.Str(allow_none=True)
    category_id = fields.Int(allow_none=True)
    due_at = UTCDateTime(allow_none=True)
    recurrence = fields.Str(allow_none=True)
    estimate_minutes = fields.Int(
        allow_none=True, validate=validate.Range(min=0)
    )
    tags = fields.List(fields.Raw(), allow_none=True)
    parent_id = fields.Int(allow_none=True)


class TaskQuerySchema(Schema):
    class Meta:
        unknown = EXCLUDE

    search = fields.Str()
    status = fields.Str(
        validate=validate.OneOf(["todo", "in_progress", "done"])
    )
    priority = fields.Str()
    category = fields.Str()
