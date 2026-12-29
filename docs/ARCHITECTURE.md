# AD-X BLACK ROCK architecture

## Runtime layers
1. Frontend: the supplied vanilla HTML/CSS/JavaScript application.
2. API: FastAPI routes, request validation and authentication.
3. Core: Commander, orchestrator, task manager, event bus and state manager.
4. Agents: five lightweight specialised software workers.
5. Intelligence: one shared Ollama client/model service.
6. Services: application logic independent of HTTP.
7. Scheduler and queue: persistent timed work and delivery execution.
8. Integrations: platform-specific official/approved API adapters.
9. Database: durable conversations, campaigns, communities, approvals, tasks,
   schedules, delivery receipts and audit events.
10. Monitoring: health, metrics, logs and live events.

## Bot consolidation
Do not create a separate LLM for every worker. COMMANDER delegates to HUNTER,
CAMPAIGN MANAGER, DISTRIBUTOR and SENTINEL. Analyst logic is a shared service;
access checks are part of campaign preparation and security; scheduling is a
backend service; monitoring/reporting is Sentinel. This keeps the workforce light.

## State flow
Frontend command -> API -> Commander -> Orchestrator -> task record -> agent(s)
-> service/integration -> database + event bus -> API response/WebSocket -> frontend.

## Operating modes
Simulation mode must be explicit and visibly labelled. Live mode must require
credentials, supported official APIs, approved destinations, consent where required,
platform-specific rate limits, audit events and pause/stop controls.
