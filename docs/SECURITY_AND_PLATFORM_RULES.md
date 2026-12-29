# Security, permissions and platform rules

- Discover only information exposed through permitted public sources and APIs.
- Do not scrape private groups, harvest member lists, bypass access controls or join
  communities without permission.
- A discovered community is not automatically an authorised posting destination.
- Require explicit destination/account approval before any publishing operation.
- Respect platform policies, opt-in/consent requirements, community rules and rate limits.
- A user-selected interval (including one minute) is a requested schedule, not permission
  to violate platform limits or send unsolicited bulk messages.
- Store secrets outside source code; never commit real tokens or passwords.
- Add authentication, role checks, audit trails, per-platform limits and pause/stop
  controls before any public deployment.
- Store source and timestamp for member counts; use unknown when not provided.
- Clearly separate simulation events, estimates and verified provider receipts.
