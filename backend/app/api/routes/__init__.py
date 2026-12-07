from app.api.routes.dashboard import blp as dashboard_blp
from app.api.routes.events import blp as events_blp
from app.api.routes.goals import blp as goals_blp
from app.api.routes.health import blp as health_blp
from app.api.routes.notes import blp as notes_blp
from app.api.routes.tasks import blp as tasks_blp
from app.api.routes.users import blp as users_blp
from app.api.routes.default import default_bp

BLUEPRINTS = [
    health_blp,
    users_blp,
    dashboard_blp,
    tasks_blp,
    goals_blp,
    notes_blp,
    events_blp,
    default_bp,
]
