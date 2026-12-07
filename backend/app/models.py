from datetime import datetime, timezone
from .extensions import db


def utcnow():
    return datetime.now(timezone.utc)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    external_id = db.Column(db.String(255), unique=True, nullable=False)
    email = db.Column(db.String(255), nullable=False)
    display_name = db.Column(db.String(255), nullable=False)
    created_at = db.Column(
        db.DateTime(timezone=True), default=utcnow, nullable=False
    )


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("user.id"), nullable=False, index=True
    )
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, default="")
    status = db.Column(db.String(30), default="todo", nullable=False)
    priority = db.Column(db.String(20), default="medium", nullable=False)
    due_at = db.Column(db.DateTime(timezone=True))
    recurrence = db.Column(db.String(50), default="none")
    estimate_minutes = db.Column(db.Integer, default=30)
    tags = db.Column(db.JSON, default=list)
    parent_id = db.Column(db.Integer, db.ForeignKey("task.id"))
    created_at = db.Column(
        db.DateTime(timezone=True), default=utcnow, nullable=False
    )


class Goal(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("user.id"), nullable=False, index=True
    )
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, default="")
    progress = db.Column(db.Integer, default=0)
    deadline = db.Column(db.Date)
    goal_type = db.Column(db.String(30), default="long_term")
    milestones = db.Column(db.JSON, default=list)
    created_at = db.Column(
        db.DateTime(timezone=True), default=utcnow, nullable=False
    )


class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("user.id"), nullable=False, index=True
    )
    title = db.Column(db.String(255), nullable=False)
    content = db.Column(db.Text, default="")
    format = db.Column(db.String(20), default="markdown")
    tags = db.Column(db.JSON, default=list)
    created_at = db.Column(
        db.DateTime(timezone=True), default=utcnow, nullable=False
    )
    updated_at = db.Column(
        db.DateTime(timezone=True),
        default=utcnow,
        onupdate=utcnow,
        nullable=False,
    )


class CalendarEvent(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("user.id"), nullable=False, index=True
    )
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, default="")
    starts_at = db.Column(db.DateTime(timezone=True), nullable=False)
    ends_at = db.Column(db.DateTime(timezone=True), nullable=False)
    color = db.Column(db.String(20), default="blue")
    created_at = db.Column(
        db.DateTime(timezone=True), default=utcnow, nullable=False
    )


