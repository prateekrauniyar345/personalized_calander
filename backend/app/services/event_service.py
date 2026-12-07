from app.extensions import db
from app.models.calendar_event import CalendarEvent


def list_events(user_id, search=""):
    query = CalendarEvent.query.filter_by(user_id=user_id)

    if search:
        query = query.filter(CalendarEvent.title.ilike(f"%{search.strip()}%"))

    return query.order_by(CalendarEvent.created_at.desc()).all()


def get_event(user_id, event_id):
    return CalendarEvent.query.filter_by(
        id=event_id, user_id=user_id
    ).first_or_404()


def create_event(user_id, data):
    event = CalendarEvent(user_id=user_id, **data)
    db.session.add(event)
    db.session.commit()
    return event


def update_event(user_id, event_id, data):
    event = get_event(user_id, event_id)
    for key, value in data.items():
        setattr(event, key, value)
    db.session.commit()
    return event


def delete_event(user_id, event_id):
    event = get_event(user_id, event_id)
    db.session.delete(event)
    db.session.commit()
