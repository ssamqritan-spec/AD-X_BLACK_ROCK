# Recommended implementation order

1. Backend boot: settings, FastAPI app, CORS, health and database session.
2. Data models and migrations: conversations, messages, campaigns, communities,
   approvals, schedules, bot tasks, distribution jobs, receipts and audit events.
3. API contracts and schemas; keep response formats stable for the frontend.
4. Chat and Commander: persist messages, call shared Ollama, create task plans.
5. Orchestrator and bot registry: five workers, task lifecycle and event updates.
6. Campaign and community APIs: replace frontend local mutations.
7. Discovery: first add one permitted public search provider; normalise results.
8. Approval and security: explicit destination permission, consent and audit.
9. Scheduler and queue: persistent jobs, pause/stop, idempotency and rate limits.
10. Distribution: first a safe test adapter, then one official platform API.
11. Sentinel and WebSocket events: real status, progress, logs and notifications.
12. Analytics and integrations: use verified backend events and provider receipts.
13. Frontend integration: replace local demo data/actions with API calls gradually.
14. Tests: unit, API, integration, browser and failure-path tests.

Do not connect all external platforms at once. Finish and test one adapter before adding
another. Never represent sample data as live results.
