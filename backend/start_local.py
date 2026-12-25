"""Launch the supplied local build on a separate loopback port."""
import os
import socket
import subprocess
from pathlib import Path
from datetime import datetime
from dotenv import load_dotenv

load_dotenv(os.getenv("MARKETPULSE_ENV_FILE", ".env"))
from sqlalchemy import text
from app.core.database import engine
from app.main import app
from alembic import command
from alembic.config import Config
import uvicorn


def main():
    with socket.socket() as s:
        try:
            s.bind(("127.0.0.1", 8010))
        except OSError:
            raise SystemExit("Port 8010 is busy. Check http://127.0.0.1:8010 first.")
    url = engine.url
    if url.host not in (None, "localhost", "127.0.0.1", "::1") or url.query:
        raise SystemExit("Local launcher accepts only simple local PostgreSQL URLs. See README.md for custom deployments.")
    with engine.connect() as c:
        db = c.scalar(text("select current_database()"))
        if db != "marketpulse":
            raise SystemExit("Expected the local marketpulse database. See README.md for a custom database.")
        current = c.scalar(text("select version_num from alembic_version")) if c.scalar(
            text("select to_regclass('public.alembic_version')")) else None
    if current != "d034bb12ea91":
        if current not in (None, "b203ac4c3129", "aa1ac26e6959", "59d8168761b8"):
            raise SystemExit("Unrecognised migration revision. Database left unchanged.")
        directory = Path.home() / "MarketPulse-backups"
        directory.mkdir(mode=0o700, exist_ok=True)
        dump = directory / datetime.now().strftime("marketpulse-%Y%m%d-%H%M%S-%f.dump")
        env = dict(os.environ)
        if url.password:
            env["PGPASSWORD"] = url.password
        # Use the same database and connection details as the migration.
        args = ["pg_dump", "-Fc", "-w", "-d", db, "-p", str(url.port or 5432)]
        if url.host:
            args.extend(["-h", url.host])
        if url.username:
            args.extend(["-U", url.username])
        os.umask(0o077)
        with dump.open("xb") as output:
            subprocess.run(args, env=env, stdout=output, check=True)
        if dump.stat().st_size == 0:
            raise SystemExit("Backup empty. Migration cancelled.")
        print("Backup saved to", dump, flush=True)
        command.upgrade(Config("alembic.ini"), "head")
    print("Open http://127.0.0.1:8010", flush=True)
    uvicorn.run(app, host="127.0.0.1", port=8010)


if __name__ == "__main__":
    main()
