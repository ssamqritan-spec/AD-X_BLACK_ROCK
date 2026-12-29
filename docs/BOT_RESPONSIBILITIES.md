# Bot responsibilities and handoff contracts

## COMMANDER
Input: natural-language instruction, user/account context and conversation ID.
Work: use shared Ollama reasoning when needed; classify intent; create a structured
plan; request confirmation for consequential actions; submit tasks to orchestrator.
Output: user-facing explanation, task ID and task plan.

## HUNTER
Input: search terms, geographic scope, permitted sources and filters.
Work: call configured discovery providers; normalise public results; record source URL,
discovery timestamp, available member count and confidence; never invent missing counts.
Output: community/source records with provenance.

## CAMPAIGN MANAGER
Input: user-provided text/media, campaign settings and candidate destinations.
Work: validate supplied assets/copy; prepare channel-specific variants only when asked;
check destination rules, consent and approval; build campaign plan.
Output: campaign package, eligible destinations and held destinations with reasons.

## DISTRIBUTOR
Input: approved campaign, approved destinations, schedule and platform adapter.
Work: enqueue jobs; apply per-platform rate limits and idempotency; publish only where
the account is authorised; capture provider receipts and failures.
Output: queued/sent/failed/blocked outcomes.

## SENTINEL
Input: task events, worker heartbeats, delivery receipts and errors.
Work: monitor status, report progress, detect failures, apply safe retry policy and
produce operational reports.
Output: real status events, alerts and verified metrics.

## Shared model policy
All agents call one shared Ollama client. Do not load model weights inside agent modules.
Use deterministic Python for filtering, validation, scheduling, counters and API calls.
Use the LLM for language understanding, classification, explanation and drafting.
