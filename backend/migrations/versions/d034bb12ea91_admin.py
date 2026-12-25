"""Account access and activity records."""
from alembic import op

revision = "d034bb12ea91"
down_revision = "b203ac4c3129"


def upgrade():
    op.execute("ALTER TABLE users ADD COLUMN session_version integer NOT NULL DEFAULT 0")
    op.execute("""CREATE TABLE platform_events (
        id bigserial PRIMARY KEY, occurred timestamptz NOT NULL DEFAULT now(),
        kind varchar(24) NOT NULL, actor integer NOT NULL, target integer
    )""")
    op.execute("CREATE INDEX events_by_time ON platform_events (occurred DESC)")
    op.execute("CREATE INDEX latest_login ON platform_events (actor, occurred DESC) WHERE kind='login'")


def downgrade():
    op.execute("DROP TABLE platform_events")
    op.execute("ALTER TABLE users DROP COLUMN session_version")
