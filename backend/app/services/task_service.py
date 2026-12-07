from app.extensions import db
from app.models.task import Task


def list_tasks(user_id, search="", status=None, priority=None, category=None):
    query = Task.query.filter_by(user_id=user_id)

    if search:
        query = query.filter(Task.title.ilike(f"%{search.strip()}%"))
    if status:
        query = query.filter_by(status=status)
    if priority:
        query = query.filter(Task.priority.ilike(priority))
    if category:
        query = query.filter(Task.category.ilike(category))

    return query.order_by(
        Task.due_at.asc().nullslast(), Task.created_at.desc()
    ).all()


def get_task(user_id, task_id):
    return Task.query.filter_by(id=task_id, user_id=user_id).first_or_404()


def create_task(user_id, data):
    task = Task(user_id=user_id, **data)
    db.session.add(task)
    db.session.commit()
    return task


def update_task(user_id, task_id, data):
    task = get_task(user_id, task_id)
    for key, value in data.items():
        setattr(task, key, value)
    db.session.commit()
    return task


def delete_task(user_id, task_id):
    task = get_task(user_id, task_id)
    db.session.delete(task)
    db.session.commit()
