import jwt
from flask import request
from app.extensions import db
from app.models.user import User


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


from app.services.personalize_service import ensure_user_defaults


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
