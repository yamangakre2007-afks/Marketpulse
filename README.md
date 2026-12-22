# MarketPulse 2.0

A personal stock market dashboard for India and the US. React and Vite render the interface. FastAPI serves the compiled site and the API on one origin. PostgreSQL keeps users, watchlists, transactions and alert history. Original project by Yaman Gakre.

## Start on Yaman’s Mac

1. Extract the archive into Downloads and keep the original ~/marketpulse project in place. Save any pending changes and stop the previous development servers with Control+C.
2. In Terminal, run

       cd ~/Downloads/MarketPulse-60s
       bash start-mac.sh

3. When Uvicorn is running, open [MarketPulse](http://127.0.0.1:8010). Sign in using your existing account. Use Control+C in that terminal to stop it.

The launcher uses the existing ~/marketpulse/backend/.venv and reads ~/marketpulse/backend/.env unless this release has its own backend/.venv or backend/.env. It expects local PostgreSQL, database marketpulse, a simple local database URL, and pg_dump (Homebrew postgresql@17 is supported). No secrets or account data are packaged. Start PostgreSQL with `brew services start postgresql@17` if necessary. Do not publish .env or database backups.

The first run backs up the database to a timestamped, private file under ~/MarketPulse-backups, then applies Alembic migrations to that **same database**. The new migration adds trades and price_alerts. A failed backup stops startup before migration. A backup can contain sensitive records. Store it privately. Browser settings now use separate per-user keys, so you may need to reselect a preferred theme.

Use [health](http://127.0.0.1:8010/api/v1/health) to check the server and [API docs](http://127.0.0.1:8010/docs) to inspect the API. If port 8010 is occupied, stop the existing instance first. For another install location, set MARKETPULSE_PREVIOUS to the absolute path of the old backend directory.

## Try the features

- Register or sign in. The browser session uses a 30-minute HttpOnly cookie. Sign in again on expiry.
- Make a watchlist, star a stock in Stock Explorer and select the same list on Overview. All three use the same API. Each view reloads on entry. Use Refresh after changes in another tab.
- Portfolio records manual whole-share transactions. Record two AAPL shares at 100 and two at 200. The average is 150 USD. Sell one at 180 and confirm 30 USD realised and three remaining. Use a separate test account for this exercise. Trades are permanent in the UI.
- Paper Trading has separate virtual wallets of INR 1,000,000 and USD 10,000. Fills use the most recent server quote, even outside trading hours. No short sales, leverage, broker connection, fees, FX, dividends, corporate actions, backdating, limit orders or tax calculations. Results are educational. Cost accounting uses decimal weighted averages. Totals can differ by a cent due to display rounding.
- Reports offers transaction CSV and a print layout for Save as PDF. Choose the book before exporting. Values are separate by currency. Missing quotes leave incomplete valuations blank. Allocation excludes cash.
- Price Alerts monitors inclusive thresholds every minute plus fetch time. The server must be running. Notifications are one-shot and appear in-app. The bell polls every minute. Mark an alert read or delete it under Price Alerts. Browser notifications, email and SMS are not enabled.
- News loads publisher links for a selected stock. The quote service requests one-minute bars with a daily fallback and a 55-second bulk cache. Visible tabs poll quotes and daily indices every 60 seconds and refresh on return. This does not guarantee a new provider price each minute. Charts and indices may use daily data. TradingView Lightweight Charts is used for history. Third-party data may be delayed, missing, rate-limited or stale. A label of DEMO, illustrative history, or a generated range indicates sample data. Technical Analysis, Stock Comparison, illustrative statistics and volatility still use generated data. Never rely on this app to execute trades.
- AI Intelligence combines market breadth with optional stock Q&A. The server sends the selected quote, question and up to three prior exchanges on that symbol to the configured provider. No saved account or portfolio details are attached automatically. Avoid personal data. Text responses can be wrong. AI is disabled until configured and provider calls may incur charges.

## Optional AI

Set AI_API_KEY and AI_MODEL in the backend environment being used and restart. AI_CHAT_URL defaults to https://api.openai.com/v1/chat/completions. For a different compatible service use its full trusted HTTPS chat completions URL and model ID. Never set an AI key in a VITE_ variable. If using the original .env with the Mac launcher, add AI variables there or export them in the terminal before starting. Never paste secrets into a chat.

## Fresh installation

Use Python 3.12, PostgreSQL 16 or 17 and Node 24. Create a dedicated PostgreSQL database and role, then configure backend/.env from backend/.env.example. Use a unique SECRET_KEY generated with `python -c "import secrets; print(secrets.token_hex(32))"`. Use a PostgreSQL URL with a URL-encoded password. For a hosted DB follow the provider's TLS requirements.

    cd backend
    python3 -m venv .venv
    source .venv/bin/activate
    python -m pip install -r requirements.txt
    python -m alembic upgrade head
    python -m uvicorn app.main:app --host 127.0.0.1 --port 8000

Open http://127.0.0.1:8000 if using the packaged build. For frontend development run the following in another terminal from the project root.

    cd frontend
    npm ci
    npm run dev -- --host 127.0.0.1

Open http://127.0.0.1:5173. Vite proxies /api to port 8000. Leave VITE_API_BASE_URL unset for same-origin operation. This avoids mismatches between localhost and 127.0.0.1. Do not mix origins during a session.

The supplied backend/public is a build snapshot. For a source checkout or after frontend edits use `bash build.sh` from the root and restart the API. Git ignores generated assets.

## Docker and deployment

Docker Compose starts a separate database on a named volume. From the project root, create a root .env with two separately generated random hex strings as DB_PASSWORD and SECRET_KEY. Optionally include AI settings. Run `docker compose up --build` and open http://127.0.0.1:8010. Use `docker compose down` to stop. The Mac launcher and Compose use the same port. Run one at a time.

For a public link deploy the root Dockerfile to a persistent container host with a managed PostgreSQL database. Set DATABASE_URL and SECRET_KEY in its secret manager and optionally AI variables. Serve the entire app through one HTTPS domain and forward to PORT (default 8000). Set health checks to /api/v1/health. The container runs migrations at startup. Back up first. Run one always-on instance for the alert worker. Set ALERT_WORKER=0 on extra instances and run migrations as a single release task before scaling. INTRADAY=0 selects daily stock prices only. FRONTEND_ORIGINS accepts optional comma-separated trusted origins. The default same-site session requires a same-site frontend.

Before inviting users, configure TLS, trusted proxy settings, edge rate limits on registration, login and research, spending limits, logs, backups and a restore drill. Check market-data redistribution permissions. Test with separate users and remove demonstration accounts or rotate any shared credentials. Logout clears the cookie. A separately copied JWT remains valid until expiry. The project has not undergone a production security audit. No hosting, domain, managed database or paid services are provisioned by this archive.

## Tests

Run `npm run lint` and `npm run build` in frontend. In backend, activate the virtual environment and set DATABASE_URL to an **empty disposable test database** with a different name. Set a test SECRET_KEY, then run

    python -m alembic upgrade head
    python -m alembic check
    MARKETPULSE_TEST_DB=yes ALERT_WORKER=0 python -m pytest -q tests/test_workspace.py

The tests insert records. They cover authentication, per-user isolation, replay safety, weighted costs, overselling, virtual balances, alert triggers, watchlist duplicates, mocked AI and quote aggregation. They do not require paid API access. Do not use a production database. The old test_stock.py is a standalone network probe.
