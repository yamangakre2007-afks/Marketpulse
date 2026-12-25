import os
from sqlalchemy import text


def is_admin(user):
    return (user.is_active and str(user.id) == os.getenv("ADMIN_USER_ID", "").strip()
            and user.email.lower() == os.getenv("ADMIN_EMAIL", "").strip().lower())


def record(db, kind, actor, target=None):
    db.execute(text("INSERT INTO platform_events(kind,actor,target) VALUES (:kind,:actor,:target)"),
               dict(kind=kind, actor=actor, target=target))
