from marshmallow import Schema, fields


class HealthSchema(Schema):
    status = fields.Str(required=True, dump_only=True)
