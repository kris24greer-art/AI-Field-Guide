# Project Coworker Guide (Kris + Claude Code + Antigravity)

- **ORBITAL Planet:** `ai-field-guide`
- **Shared Brain (MCP):** `https://kcg-orbital-hub.cloud.run/mcp` (configured in `.mcp.json` via `${ORBITAL_MCP_TOKEN}`)

## Session Protocol
1. Start by calling `list_missions` (`agent: "claude"`, `state: "queued"`) and `get_context_pack` for `ai-field-guide`.
2. Claim any queued mission with `report_mission` (`outcome: "running"`).
3. Verify builds/tests before pushing, then call `report_mission` (`outcome: "completed"`) and queue any Cloud Run / Firebase / Google Workspace follow-up for `agent: "antigravity"` via `queue_mission`.
4. Never commit secrets, API keys, tokens, or `.env*` files.
