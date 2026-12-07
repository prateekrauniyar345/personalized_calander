from marshmallow import Schema, fields
from app.schemas.goal import GoalSchema
from app.schemas.task import TaskSchema


class DashboardStatsSchema(Schema):
    total_tasks = fields.Int(required=True)
    completed_tasks = fields.Int(required=True)
    active_goals = fields.Int(required=True)
    focus_minutes = fields.Int(required=True)


class DashboardSchema(Schema):
    stats = fields.Nested(DashboardStatsSchema, required=True)
    tasks = fields.List(fields.Nested(TaskSchema), required=True)
    goals = fields.List(fields.Nested(GoalSchema), required=True)
