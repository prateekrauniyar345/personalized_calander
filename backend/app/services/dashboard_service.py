from app.models.goal import Goal
from app.models.task import Task


def get_dashboard_data(user_id):
    tasks = Task.query.filter_by(user_id=user_id).all()
    goals = Goal.query.filter_by(user_id=user_id).all()
    completed = sum(t.status == "done" for t in tasks)

    return {
        "stats": {
            "total_tasks": len(tasks),
            "completed_tasks": completed,
            "active_goals": sum(g.progress < 100 for g in goals),
            "focus_minutes": sum(
                t.estimate_minutes or 0 for t in tasks if t.status != "done"
            ),
        },
        "tasks": tasks,
        "goals": goals,
    }
