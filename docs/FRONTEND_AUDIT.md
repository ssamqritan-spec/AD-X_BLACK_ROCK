# Frontend audit and backend integration map

Audited source: supplied `AD-X FRONTEND.zip` (79 archive entries).
The frontend contains 11 views:
Dashboard, Campaigns, Communities, Analytics, Bot Workforce, Chat History,
AI Wheels, Integrations, Settings, System Logs and Help.

## Existing frontend behaviour
The supplied frontend is a polished local simulation. Its browser JavaScript
uses localStorage for its app state and seeded sample data. The command interpreter
is keyword-based. The Commander animation, thinking wheel, charts, navigation,
campaign demo controls, community filters/approval toggles, schedule demo,
chat list, speech synthesis and optional browser speech recognition are frontend
features.

The supplied frontend JavaScript does not currently call `fetch()` or open a
WebSocket. Its Integrations view displays proposed endpoints as not connected.
The frontend README also identifies AI interpretation, live discovery, real
delivery, background scheduling, real analytics, authentication and live events
as backend work.

## View-to-backend ownership

| Frontend view / component | Backend ownership | Expected responsibility |
|---|---|---|
| Dashboard / KPI cards | analytics routes + services | Persisted campaign, discovery and delivery metrics; label estimates clearly |
| Commander / command console | commander route + core orchestrator | Accept instruction, create task plan, delegate and return task ID/status |
| Commander response / voice | chat routes + chat service | Persist user/assistant messages; return response text; browser may continue speech playback |
| Chat history | chat routes + conversation/message models | List, search, retrieve, clear/archive and export conversations |
| Campaign management | campaign routes + campaign service | Create, list, detail, edit, pause, resume, stop and status |
| Communities directory | community routes + community service | Search stored records, filter, shortlist, approve/reject and view details |
| Community discovery | discovery routes + Hunter + search providers | Search permitted public sources; save source, timestamp, confidence and known member count |
| Community intelligence | intelligence service + schemas | Score relevance, explain evidence and mark unavailable facts as unknown |
| Bot workforce / bot wheel | bot routes + orchestrator + task manager | Real bot registry, state, current task, progress, last heartbeat and errors |
| AI thinking wheel | task events + WebSocket | Reflect real states: idle, listening, thinking, searching, analysing, executing, speaking, error |
| Scheduling | scheduler routes + scheduler service | Persist schedules, intervals, next run, pause/resume and timezone |
| Distribution / delivery | distribution routes + Distributor + queue | Queue authorised deliveries, enforce approvals/rate limits, store receipts and failures |
| Analytics / charts | analytics routes + analytics service | Aggregate verified events; distinguish actual metrics from estimates |
| Integrations | integrations routes + platform adapters | Connection status, capabilities, credential status and health checks |
| Settings | settings routes + config service | Persist user preferences and safe campaign defaults |
| System logs / activity feed | logs routes + audit service + event bus | Durable, filterable operational and security events |
| Help | static docs or help route | Explain commands, status definitions, permissions and limitations |
| Notifications | event bus + WebSocket | Deliver server-originated alerts and task updates |

## Frontend-specific integration points to replace
- `js/data.js`: seeded sample state and localStorage persistence.
- `js/app.js`: local `interpret()` command keyword matching; replace with API command submission.
- `js/app.js`: local campaign/community/schedule state mutations; replace with API requests.
- `js/app.js`: demo interval/timer that simulates campaign progress and deliveries; remove as an operational scheduler.
- `js/app.js`: integration cards currently show unconnected API endpoints.
- `js/visuals.js` and `js/commander.js`: retain as presentation layers, but drive their states from backend events.
- Browser speech synthesis/recognition can remain browser-side optional features; the backend should store transcript and response where appropriate.

## Suggested API contract (design target, not implemented)
Prefix: `/api/v1`

- `GET /health`
- `GET /system/status`
- `POST /commander/commands`
- `GET /tasks/{task_id}`
- `GET /bots`
- `GET /bots/{bot_id}`
- `GET /conversations`
- `POST /conversations`
- `GET /conversations/{conversation_id}/messages`
- `POST /conversations/{conversation_id}/messages`
- `DELETE /conversations/{conversation_id}`
- `GET|POST /campaigns`
- `GET|PATCH /campaigns/{campaign_id}`
- `POST /campaigns/{campaign_id}/pause`
- `POST /campaigns/{campaign_id}/resume`
- `POST /campaigns/{campaign_id}/stop`
- `GET|POST /communities`
- `GET /communities/{community_id}`
- `POST /discovery/search`
- `POST /communities/{community_id}/shortlist`
- `POST /communities/{community_id}/approve`
- `POST /communities/{community_id}/reject`
- `GET|POST /schedules`
- `PATCH /schedules/{schedule_id}`
- `POST /distribution/jobs`
- `GET /distribution/jobs`
- `GET /analytics/overview`
- `GET /analytics/performance`
- `GET /integrations`
- `GET|PATCH /settings`
- `GET /logs`
- `WS /api/v1/events`

These are recommended contracts for implementation, not endpoints that currently exist.
Use a versioned schema and consistent error responses. Add authentication before exposing
the service outside localhost.
