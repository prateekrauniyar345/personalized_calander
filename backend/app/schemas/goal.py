from marshmallow import EXCLUDE, Schema, fields, validate
from app.schemas.fields import UTCDateTime


class GoalSchema(Schema):
    id = fields.Int(dump_only=True)
    user_id = fields.Int(dump_only=True)
    title = fields.Str(required=True)
    description = fields.Str(allow_none=True)
    progress = fields.Int()
    deadline = fields.Date(allow_none=True)
    goal_type = fields.Str(allow_none=True)
    milestones = fields.List(fields.Raw(), allow_none=True)
    created_at = UTCDateTime(dump_only=True)


class GoalCreateSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    title = fields.Str(required=True, validate=validate.Length(min=1, max=255))
    description = fields.Str(load_default="")
    progress = fields.Int(
        load_default=0, validate=validate.Range(min=0, max=100)
    )
    deadline = fields.Date(allow_none=True)
    goal_type = fields.Str(load_default="long_term")
    milestones = fields.List(fields.Raw(), load_default=list)


class GoalUpdateSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    title = fields.Str(validate=validate.Length(min=1, max=255))
    description = fields.Str(allow_none=True)
    progress = fields.Int(validate=validate.Range(min=0, max=100))
    deadline = fields.Date(allow_none=True)
    goal_type = fields.Str(allow_none=True)
    milestones = fields.List(fields.Raw(), allow_none=True)


class GoalQuerySchema(Schema):
    class Meta:
        unknown = EXCLUDE

    search = fields.Str()
