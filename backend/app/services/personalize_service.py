from app.extensions import db
from app.models.category import Category
from app.models.priority_tag import PriorityTag

DEFAULT_CATEGORIES = [
    ("Assignments", "#6366f1"),
    ("Exams", "#ef4444"),
    ("Meetings", "#3b82f6"),
    ("Interviews", "#8b5cf6"),
    ("Jobs", "#0ea5e9"),
    ("Home Task", "#10b981"),
    ("Learning", "#f59e0b"),
]

DEFAULT_PRIORITIES = [
    ("High", "#ef4444"),
    ("Medium", "#eab308"),
    ("Low", "#22c55e"),
]


def ensure_user_defaults(user_id):
    changed = False

    if Category.query.filter_by(user_id=user_id).count() == 0:
        for name, color in DEFAULT_CATEGORIES:
            db.session.add(Category(user_id=user_id, name=name, color=color))
        changed = True

    if PriorityTag.query.filter_by(user_id=user_id).count() == 0:
        for name, color in DEFAULT_PRIORITIES:
            db.session.add(
                PriorityTag(user_id=user_id, name=name, color=color)
            )
        changed = True

    if changed:
        db.session.commit()


def list_categories(user_id):
    ensure_user_defaults(user_id)
    return (
        Category.query.filter_by(user_id=user_id)
        .order_by(Category.id.asc())
        .all()
    )


def get_category(user_id, category_id):
    return Category.query.filter_by(
        id=category_id, user_id=user_id
    ).first_or_404()


def create_category(user_id, data):
    category = Category(user_id=user_id, **data)
    db.session.add(category)
    db.session.commit()
    return category


def update_category(user_id, category_id, data):
    category = get_category(user_id, category_id)
    for key, value in data.items():
        setattr(category, key, value)
    db.session.commit()
    return category


def delete_category(user_id, category_id):
    category = get_category(user_id, category_id)
    db.session.delete(category)
    db.session.commit()


def list_priorities(user_id):
    ensure_user_defaults(user_id)
    return (
        PriorityTag.query.filter_by(user_id=user_id)
        .order_by(PriorityTag.id.asc())
        .all()
    )


def get_priority(user_id, priority_id):
    return PriorityTag.query.filter_by(
        id=priority_id, user_id=user_id
    ).first_or_404()


def create_priority(user_id, data):
    priority = PriorityTag(user_id=user_id, **data)
    db.session.add(priority)
    db.session.commit()
    return priority


def update_priority(user_id, priority_id, data):
    priority = get_priority(user_id, priority_id)
    for key, value in data.items():
        setattr(priority, key, value)
    db.session.commit()
    return priority


def delete_priority(user_id, priority_id):
    priority = get_priority(user_id, priority_id)
    db.session.delete(priority)
    db.session.commit()
