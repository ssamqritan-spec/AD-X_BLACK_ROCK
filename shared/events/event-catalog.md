# Suggested live event catalogue

Use a common envelope: `event_id`, `event_type`, `occurred_at`, `task_id`,
`campaign_id` (optional), `bot_id` (optional), `severity`, `payload`.

Suggested event types:
- `system.status`
- `commander.thinking`
- `commander.response`
- `task.created`, `task.started`, `task.progress`, `task.completed`, `task.failed`
- `bot.status`, `bot.heartbeat`
- `discovery.started`, `discovery.result`, `discovery.completed`
- `community.approval_required`, `community.approved`, `community.rejected`
- `campaign.created`, `campaign.paused`, `campaign.resumed`, `campaign.stopped`
- `schedule.created`, `schedule.due`, `schedule.paused`
- `distribution.queued`, `distribution.sent`, `distribution.failed`, `distribution.blocked`
- `analytics.updated`
- `integration.connected`, `integration.disconnected`, `integration.error`
- `audit.warning`, `system.error`

Events must describe actual backend state, not decorative animation timers.
