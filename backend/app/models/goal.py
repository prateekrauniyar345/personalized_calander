from app.extensions import db
from app.models.base import utcnow


class Goal(db.Model):
    __tablename__ = "goal"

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
