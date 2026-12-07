from app.extensions import db
from app.models.base import utcnow


class Task(db.Model):
    __tablename__ = "task"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("user.id"), nullable=False, index=True
    )
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, default="")
    status = db.Column(db.String(30), default="todo", nullable=False)
    priority = db.Column(db.String(60), default="Medium", nullable=False)
    category = db.Column(db.String(60), default="")
    category_id = db.Column(
        db.Integer, db.ForeignKey("category.id", ondelete="SET NULL")
    )
    due_at = db.Column(db.DateTime(timezone=True))
    recurrence = db.Column(db.String(50), default="none")
    estimate_minutes = db.Column(db.Integer, default=30)
    tags = db.Column(db.JSON, default=list)
    parent_id = db.Column(db.Integer, db.ForeignKey("task.id"))
    created_at = db.Column(
        db.DateTime(timezone=True), default=utcnow, nullable=False
    )
