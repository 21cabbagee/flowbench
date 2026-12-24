# Flowbench
[Try the workflow sandbox](https://21cabbagee.github.io/flowbench/)

Next.js + TypeScript workflow builder with a separate FastAPI connector. Pick a request, edit the template, select destinations and run. The default demo uses keyword routing and template substitution in memory. Reload to reset.

## Local setup
Use Node 22+ and Python 3.11. Run `npm ci && npm run dev` and open http://localhost:3000/flowbench. In a Python virtual environment run `pip install -r requirements.txt` then `uvicorn api:app`. Enter http://localhost:8000 under Connect. See /docs on the API for request schemas.

Set AGENT_URL to your trusted agent endpoint to forward POST /run JSON (input, prompt, targets) and return its JSON output field. Without this setting the Python route uses a local rules engine. For Pages use an HTTPS API and set UI_ORIGIN=https://21cabbagee.github.io. Keep the API private or protect it with a gateway before exposing it. CORS alone does not restrict API access.

## Delivery
Review output before posting to /deliver from a trusted client. Set DELIVERY_TOKEN on the server and send Authorization Bearer with the same token. Send one target at a time. Example body

    {"target":"Database","output":"Reviewed support ticket"}

Database writes to workflow_events in SQLite (DB_PATH defaults to events.db). Slack requires SLACK_WEBHOOK. Email uses SMTP_HOST over TLS port 465, SMTP_USER, SMTP_PASSWORD and fixed EMAIL_TO. Keep all secrets server-side. The UI never invokes /deliver.

Run `npm run build` and publish out/ with an empty .nojekyll file at the root of gh-pages. The configured base path is /flowbench.
