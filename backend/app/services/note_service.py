from app.extensions import db
from app.models.note import Note


def list_notes(user_id, search=""):
    query = Note.query.filter_by(user_id=user_id)

    if search:
        query = query.filter(Note.title.ilike(f"%{search.strip()}%"))

    return query.order_by(Note.created_at.desc()).all()


def get_note(user_id, note_id):
    return Note.query.filter_by(id=note_id, user_id=user_id).first_or_404()


def create_note(user_id, data):
    note = Note(user_id=user_id, **data)
    db.session.add(note)
    db.session.commit()
    return note


def update_note(user_id, note_id, data):
    note = get_note(user_id, note_id)
    for key, value in data.items():
        setattr(note, key, value)
    db.session.commit()
    return note


def delete_note(user_id, note_id):
    note = get_note(user_id, note_id)
    db.session.delete(note)
    db.session.commit()
