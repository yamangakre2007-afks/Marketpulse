import os
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, StrictBool
from sqlalchemy import text
from app.api.browser_session import PATH, browser_request, restore_session
from app.core.activity import record
from app.core.database import get_db
from app.models.user import User


def owner(profile=Depends(restore_session)):
    if not profile.is_admin:
        raise HTTPException(403, "Administrator access required")
    return profile


router = APIRouter(prefix=PATH+"/admin", tags=["Administration"],
                   dependencies=[Depends(browser_request), Depends(owner)])


@router.get("/overview")
def overview(db=Depends(get_db)):
    stats = db.execute(text("""
        SELECT count(*) AS accounts, count(*) FILTER (WHERE is_active) AS enabled,
        pg_database_size(current_database()) AS bytes,
        (SELECT count(*) FROM watchlists) AS lists,
        (SELECT count(*) FROM trades) AS trades,
        (SELECT count(*) FROM price_alerts) AS alerts,
        (SELECT count(*) FROM stocks) AS stocks FROM users
    """)).mappings().one()
    days = db.execute(text("""
        WITH days AS (
            SELECT (now() AT TIME ZONE 'UTC')::date - i AS day FROM generate_series(0,6) i
        )
        SELECT day, count(*) FILTER (WHERE kind='login') AS logins,
            count(DISTINCT actor) FILTER (WHERE kind='login') AS visitors,
            count(*) FILTER (WHERE kind='answer') AS answers,
            count(*) FILTER (WHERE kind='failed') AS failures,
            (SELECT count(*) FROM users WHERE (created_at AT TIME ZONE 'UTC')::date=day) AS joined
        FROM days LEFT JOIN platform_events ON
            occurred >= (day::timestamp AT TIME ZONE 'UTC')
            AND occurred < ((day+1)::timestamp AT TIME ZONE 'UTC')
        GROUP BY day ORDER BY day
    """)).mappings().all()
    changes = db.execute(text("""
        SELECT id, occurred, kind, actor, target FROM platform_events
        WHERE kind IN ('activated','deactivated') ORDER BY id DESC LIMIT 5
    """)).mappings().all()
    return dict(stats=stats, days=days, changes=changes,
                configured=bool(os.getenv("AI_API_KEY") and os.getenv("AI_MODEL")))


@router.get("/users")
def directory(q: str = Query("", max_length=100), page: int = Query(1, ge=1, le=1000000),
              db=Depends(get_db)):
    where = """ FROM users u WHERE strpos(lower(u.email),lower(:q))>0
                OR strpos(lower(u.full_name),lower(:q))>0"""
    args = {"q": q.strip(), "offset": (page-1)*10}
    count = db.scalar(text("SELECT count(*)"+where), args)
    rows = db.execute(text("""SELECT u.id, u.full_name, u.email, u.created_at, u.is_active,
        (SELECT max(occurred) FROM platform_events WHERE kind='login' AND actor=u.id) AS last_login
        """ + where + " ORDER BY u.id DESC LIMIT 10 OFFSET :offset"), args).mappings().all()
    return dict(total=count, users=rows)


class Access(BaseModel):
    active: StrictBool


@router.patch("/users/{uid}")
def access(uid: int, data: Access, admin=Depends(owner), db=Depends(get_db)):
    if uid == admin.id:
        raise HTTPException(409, "You cannot change your own access")
    user = db.get(User, uid, with_for_update=True)
    if not user:
        raise HTTPException(404, "Account unavailable")
    if data.active != user.is_active:
        user.is_active = data.active
        user.session_version += 1
        record(db, "activated" if data.active else "deactivated", admin.id, uid)
        db.commit()
    return {"active": data.active}
