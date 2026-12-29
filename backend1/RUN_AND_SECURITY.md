# Run, test and security notes

## Run
Windows: double-click `backend/run_windows.bat`, then open http://127.0.0.1:8000
Other: `cd backend && pip install -r requirements.txt && uvicorn app.main:app --host 127.0.0.1`
The AI chat needs Ollama running with the model named in `.env` (`ollama pull llama3.2`).
Exact tested versions: `backend/requirements-lock.txt`.

**Upgrading from your earlier copy:** press Ctrl+F5 once on each page, or the browser may
keep running the old cached scripts.

## Test
    cd backend && pip install -r requirements-dev.txt && python -m pytest -q
    node --test frontend/tests/commands.test.js

## What works
Commander chat (chat page and dashboard) through Ollama, and the dashboard SIMULATION.

## What does not exist yet
Hunter, Campaign Manager, Distributor, Sentinel, platform integrations, scheduler, queue,
approvals, analytics: those backend files are still empty. Nothing is ever posted.

## Security limits
- There is no sign-in. Anyone or any program that can use this computer can read the chats.
  Do not run with `--host 0.0.0.0` or behind a tunnel without adding authentication.
- The database is not encrypted. `adx.db.bak` (made once on upgrade) holds old chats:
  delete it when you have checked the upgrade.
- Run one server process (`--workers 1`); the chat locks live in memory.
