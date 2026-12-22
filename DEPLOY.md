# MarketPulse on Render

This release uses a single HTTPS address for FastAPI, React and browser sessions. Keep your Mac installation separate. The Mac build is included and excluded from Git uploads. Docker builds the frontend.

1. Publish the source at your GitHub repository root on a new branch. Review the diff and GitHub checks before merging. Never upload your database, .env, personal API key, local virtual environment or backups.
2. In Render choose New → Blueprint and select your repository and the branch containing render.yaml. Review the plan before applying. Skip paid upgrades unless you choose to pay. Use a new database. Your local account and records stay on your Mac.
3. After deployment open the web service's HTTPS URL and visit /api/v1/health. Register a fresh account using a unique password. Sign in, create a watchlist, reload and check it. Test a virtual order and sign out. Check the logs if any market provider fails. Automatic redeploys are disabled. Deploy future commits manually after checks.
4. To activate AI, open the web service's Environment settings. Add AI_API_KEY as a secret and AI_MODEL as a Chat Completions model available to your account. For another compatible provider, set AI_CHAT_URL to its trusted HTTPS Chat Completions endpoint. Save and redeploy. Keep these out of browser variables and Git. Prompts, recent exchanges and quote data go to the provider. No account credentials are needed in chat.
5. Sign in and open AI Intelligence. Ask “Which figures are missing in this snapshot?” to verify a real provider response. The status check only tests configuration. AI_HOURLY_LIMIT defaults to 20 requests shared across accounts per process. Restarts reset the counter. Configure a provider spending cap before inviting users. Keep AI disabled if you have no API budget.

Free hosting is suitable for a short demo. Web service sleep interrupts alerts, and free Render Postgres expires after 30 days. Export data before expiry. For longer use arrange persistent PostgreSQL with backups and always-on hosting. Check provider data rights, rate limits and the security checklist in README.md before inviting users.

## Optional GitHub shortcut for Mac

From the freshly extracted MarketPulse-60s folder run `bash publish-branch.sh` if your Mac already has GitHub push access. It clones your repository into a new temporary directory, overlays only the release files, then shows a diff summary. Enter push to create a new branch. It never changes main or your existing checkout. GitHub may require workflows permission. If authentication fails, use your GitHub client to publish the new branch from the printed directory.
