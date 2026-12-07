from datetime import datetime, date, timedelta, timezone
from flask import Blueprint, jsonify, request, current_app
from ..extensions import db
from ..models import User, Task, Goal, Note, CalendarEvent

api = Blueprint("api", __name__)


def current_user():
    external_id = request.headers.get("X-Demo-User", "demo-user")
    user = User.query.filter_by(external_id=external_id).first()

    if not user:
        user = User(
            external_id=external_id,
            email=f"{external_id}@microsoft.local",
            display_name="Microsoft User",
        )
        db.session.add(user)
        db.session.commit()

    return user


def parse_datetime(value):
    if not value:
        return None
    return datetime.fromisoformat(value.replace("Z", "+00:00"))


def serialize(obj):
    data = {
        column.name: getattr(obj, column.name)
        for column in obj.__table__.columns
    }

    for key, value in data.items():
        if hasattr(value, "isoformat"):
            data[key] = value.isoformat()

    return data


def collection(model):
    user = current_user()
    query = model.query.filter_by(user_id=user.id)

    search = request.args.get("search", "").strip()
    if search and hasattr(model, "title"):
        query = query.filter(model.title.ilike(f"%{search}%"))

    if model is Task:
        if request.args.get("status"):
            query = query.filter_by(status=request.args["status"])
        if request.args.get("priority"):
            query = query.filter_by(priority=request.args["priority"])
        query = query.order_by(Task.due_at.asc().nullslast(), Task.created_at.desc())
    else:
        query = query.order_by(model.created_at.desc())

    return query.all()


@api.get("/health")
def health():
    return jsonify({"status": "ok"})


@api.get("/me")
def me():
    return jsonify(serialize(current_user()))


@api.get("/dashboard")
def dashboard():
    user = current_user()
    tasks = Task.query.filter_by(user_id=user.id).all()
    goals = Goal.query.filter_by(user_id=user.id).all()

    completed = sum(t.status == "done" for t in tasks)

    return jsonify({
        "stats": {
            "total_tasks": len(tasks),
            "completed_tasks": completed,
            "active_goals": sum(g.progress < 100 for g in goals),
            "focus_minutes": sum(
                t.estimate_minutes or 0 for t in tasks if t.status != "done"
            ),
        },
        "tasks": [serialize(t) for t in tasks],
        "goals": [serialize(g) for g in goals],
    })


# Dynamically register CRUD routes for collections
for route, model in [
    ("tasks", Task),
    ("goals", Goal),
    ("notes", Note),
    ("events", CalendarEvent),
]:

    def get_items(model=model):
        return jsonify([serialize(item) for item in collection(model)])

    def create_item(model=model):
        payload = request.get_json() or {}
        user = current_user()

        allowed = {c.name for c in model.__table__.columns} - {
            "id",
            "user_id",
            "created_at",
            "updated_at",
        }
        data = {k: v for k, v in payload.items() if k in allowed}

        for key in ("due_at", "starts_at", "ends_at"):
            if key in data:
                data[key] = parse_datetime(data[key])

        if model is Goal and data.get("deadline"):
            data["deadline"] = date.fromisoformat(data["deadline"])

        item = model(user_id=user.id, **data)
        db.session.add(item)
        db.session.commit()

        return jsonify(serialize(item)), 201

    api.add_url_rule(
        f"/{route}",
        endpoint=f"get_{route}",
        view_func=get_items,
        methods=["GET"],
    )
    api.add_url_rule(
        f"/{route}",
        endpoint=f"post_{route}",
        view_func=create_item,
        methods=["POST"],
    )


@api.patch("/<resource>/<int:item_id>")
def update_item(resource, item_id):
    model = {
        "tasks": Task,
        "goals": Goal,
        "notes": Note,
        "events": CalendarEvent,
    }.get(resource)

    if not model:
        return jsonify({"error": "Unknown resource"}), 404

    item = model.query.filter_by(
        id=item_id, user_id=current_user().id
    ).first_or_404()

    payload = request.get_json() or {}

    for key, value in payload.items():
        if hasattr(item, key):
            if key in ("due_at", "starts_at", "ends_at"):
                value = parse_datetime(value)
            if key == "deadline" and value:
                value = date.fromisoformat(value)

            setattr(item, key, value)

    db.session.commit()

    return jsonify(serialize(item))


@api.delete("/<resource>/<int:item_id>")
def delete_item(resource, item_id):
    model = {
        "tasks": Task,
        "goals": Goal,
        "notes": Note,
        "events": CalendarEvent,
    }.get(resource)

    item = model.query.filter_by(
        id=item_id, user_id=current_user().id
    ).first_or_404()

    db.session.delete(item)
    db.session.commit()

    return "", 204
