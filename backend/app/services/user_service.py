import jwt
from flask import request
from flask_smorest import abort
from sqlalchemy import or_
from app.extensions import db
from app.models.calendar_event import CalendarEvent
from app.models.category import Category
from app.models.goal import Goal
from app.models.note import Note
from app.models.priority_tag import PriorityTag
from app.models.task import Task
from app.models.user import User
from app.services.personalize_service import ensure_user_defaults


def _extract_identity():
    external_id = request.headers.get("X-Demo-User")
    email = request.headers.get("X-User-Email")
    display_name = request.headers.get("X-User-Name")

    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        token = auth_header.split(" ", 1)[1].strip()
        try:
            claims = jwt.decode(
                token, options={"verify_signature": False}
            )
            external_id = external_id or claims.get("oid") or claims.get("sub")
            email = (
                email
                or claims.get("email")
                or claims.get("preferred_username")
                or claims.get("upn")
            )
            display_name = display_name or claims.get("name")
        except Exception:
            pass

    external_id = (external_id or "demo-user").strip()
    email = (email or f"{external_id}@microsoft.local").strip()
    display_name = (display_name or "Microsoft User").strip()
    return external_id, email, display_name


def get_current_user():
    external_id, email, display_name = _extract_identity()
    user = User.query.filter_by(external_id=external_id).first()

    if not user:
        user = User(
            external_id=external_id,
            email=email,
            display_name=display_name,
        )
        db.session.add(user)
        db.session.commit()
    else:
        changed = False
        if (
            email
            and not email.endswith("@microsoft.local")
            and user.email != email
        ):
            user.email = email
            changed = True
        if (
            display_name
            and display_name != "Microsoft User"
            and user.display_name != display_name
        ):
            user.display_name = display_name
            changed = True
        if changed:
            db.session.commit()

    ensure_user_defaults(user.id)
    return user


def ensure_demo_user():
    if not User.query.filter_by(external_id="demo-user").first():
        db.session.add(
            User(
                external_id="demo-user",
                email="demo@personalized.local",
                display_name="Demo Planner",
            )
        )
        db.session.commit()


def list_users(search=""):
    query = User.query
    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(User.display_name.ilike(term), User.email.ilike(term))
        )
    return query.order_by(User.id.asc()).all()


def get_user(user_id):
    return User.query.filter_by(id=user_id).first_or_404()


def create_user(data):
    existing = User.query.filter_by(external_id=data["external_id"]).first()
    if existing:
        abort(409, message="User with this external_id already exists.")

    user = User(**data)
    db.session.add(user)
    db.session.commit()
    ensure_user_defaults(user.id)
    return user


def update_user(user_id, data):
    user = get_user(user_id)
    for key, value in data.items():
        setattr(user, key, value)
    db.session.commit()
    return user


def delete_user(user_id):
    user = get_user(user_id)
    Task.query.filter_by(user_id=user.id).delete()
    Goal.query.filter_by(user_id=user.id).delete()
    Note.query.filter_by(user_id=user.id).delete()
    CalendarEvent.query.filter_by(user_id=user.id).delete()
    Category.query.filter_by(user_id=user.id).delete()
    PriorityTag.query.filter_by(user_id=user.id).delete()
    db.session.delete(user)
    db.session.commit()
