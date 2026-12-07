from app.extensions import db
from app.models.goal import Goal


def list_goals(user_id, search=""):
    query = Goal.query.filter_by(user_id=user_id)

    if search:
        query = query.filter(Goal.title.ilike(f"%{search.strip()}%"))

    return query.order_by(Goal.created_at.desc()).all()


def get_goal(user_id, goal_id):
    return Goal.query.filter_by(id=goal_id, user_id=user_id).first_or_404()


def create_goal(user_id, data):
    goal = Goal(user_id=user_id, **data)
    db.session.add(goal)
    db.session.commit()
    return goal


def update_goal(user_id, goal_id, data):
    goal = get_goal(user_id, goal_id)
    for key, value in data.items():
        setattr(goal, key, value)
    db.session.commit()
    return goal


def delete_goal(user_id, goal_id):
    goal = get_goal(user_id, goal_id)
    db.session.delete(goal)
    db.session.commit()
