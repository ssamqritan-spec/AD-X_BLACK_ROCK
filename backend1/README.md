# AD-X BLACK ROCK — Universal Project Structure

This archive combines the supplied AD-X UNIVERSE X frontend with a complete,
intentionally empty backend and semi-bot project scaffold.

## Important
- `frontend/` is copied from the supplied AD-X FRONTEND archive. Its HTML, CSS,
  JavaScript, images, fonts, icons and Figma-importable design assets are preserved.
- `backend/` contains empty source files and folders for you to implement yourself.
- `docs/` and `shared/` contain architecture and integration guidance.
- This archive is a project structure, not a completed frontend/backend integration.
  The current frontend still runs its local browser simulation until you connect it.

## Frontend run
Open `frontend/index.html` in a browser, or from the project root run:

```powershell
py -m http.server 5500
```

Then open `http://127.0.0.1:5500/frontend/`.

## Backend direction
Recommended first backend entry point: `backend/app/main.py`.
Recommended API prefix: `/api/v1`.
Keep one shared Ollama service. Do not load a separate model in every bot.
Use the orchestrator to coordinate agents; agents should not call one another directly.

## Bot workforce
1. COMMANDER — understands user requests and delegates tasks.
2. HUNTER — discovers information from permitted public sources and normalises results.
3. CAMPAIGN MANAGER — prepares supplied copy/media, checks destination permissions,
   handles campaign setup and approvals.
4. DISTRIBUTOR — schedules and sends only through authorised platform integrations.
5. SENTINEL — monitors bot tasks, delivery receipts, failures and reporting.

The Analyst function belongs to the intelligence/services layer; Access checks belong
to Campaign Manager and the security/approval services; Scheduler is a service;
Monitoring belongs to Sentinel. This avoids unnecessary extra model instances.

## Do not mistake structure for working integrations
All backend Python modules, schemas, routes, adapters and tests are empty by design.
You asked to write the implementation yourself. The docs explain what each area is
expected to do and how the supplied frontend maps to backend capabilities.
