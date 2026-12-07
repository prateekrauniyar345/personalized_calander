from app.extensions import db
from app.models.base import utcnow


class Category(db.Model):
    __tablename__ = "category"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("user.id"), nullable=False, index=True
    )
    name = db.Column(db.String(60), nullable=False)
    color = db.Column(db.String(20), nullable=False, default="#5b54d6")
    created_at = db.Column(
        db.DateTime(timezone=True), default=utcnow, nullable=False
    )
