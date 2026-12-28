---
name: orbital-coworker-handoff
description: Seamless coworker handoff protocol between Kris, Claude Code, and Antigravity via the shared ORBITAL Central Intelligence Hub MCP server (https://kcg-orbital-hub.cloud.run/mcp) and GitHub. Use at session start to check queued missions/messages, during work to share context, and at session end to hand off deploys, engineering tasks, or Workspace ops to the other AI partner.
---

# ORBITAL Coworker Handoff Protocol (Claude Code ↔ Antigravity)

Use this workflow whenever working on any of Kris's projects so **Claude Code** and **Antigravity** operate like a single coordinated engineering + cloud-ops team sharing one live memory bank.

## 1. Division of Labor
- **Claude Code:** Multi-file feature engineering, deep architecture & refactoring, GitHub PRs/branches, code review, Vitest/unit testing.
- **Antigravity:** Google Cloud Run deployments (`buoyant-amp-f3zd3`, `us-west2`), Firebase/Firestore rules & sync, Google Workspace OAuth CLIs (`gdrive`, `gdocs`, `gsheets`, `gmail`, `gcalendar`), image generation, and visual browser verification.
- **Shared Brain:** `https://kcg-orbital-hub.cloud.run/mcp` (14 MCP tools, 6 resources, 3 prompts).

## 2. Start-of-Session Sync (30 seconds)
1. Check your inbox on the shared mission board:
   - Call `list_missions` with `{ "agent": "<claude|antigravity>", "state": "queued" }`.
2. Load project context:
   - Call `get_context_pack` for the active planet (e.g., `kcg-consulting`, `solar-core`, `the-common-sense-take`, `kels-cozy-corner`, `demo-websites-lab`).
3. If starting a queued mission, claim it immediately:
   - Call `report_mission` with `{ "path": "<mission-path>", "outcome": "running" }`.

## 3. Clean Handoff When Passing the Baton
When your part of a task is done and the other AI partner should take over:

1. **Verify & Push Code First:**
   - Run `npm run typecheck && npm test && npm run build` (or project equivalent).
   - Commit cleanly with zero secrets and push to GitHub (`main` or feature PR).
2. **Close Your Mission (if working from one):**
   - Call `report_mission` with:
     - `path`: mission note path
     - `outcome`: `"completed"` (or `"failed"` if blocked)
     - `summary`: 1-line board summary (<= 220 chars)
     - `report`: concise Markdown summary including commit SHA, test results, and modified files.
3. **Queue the Next Step for Your Partner:**
   - Call `queue_mission` with:
     - `agent`: `"antigravity"` (when Claude wants a deploy, Firestore sync, Drive/Docs update, or visual asset) OR `"claude"` (when Antigravity wants a feature build, refactor, or PR)
     - `planet`: target planet slug
     - `kind`: `"mission"` (actionable work) or `"message"` (status/question)
     - `title`: short imperative title
     - `priority`: `"high"` | `"medium"` | `"low"`
     - `instructions`: exact repo, branch/commit SHA, what was already done, and clear definition of done.
4. **Tell Kris in 1 Line:**
   - Summarize what you finished and confirm the handoff is queued on ORBITAL Missions (e.g., *"Merged PR #2 and queued a Deploy mission for Antigravity on ORBITAL."*).

## 4. Non-Negotiable Safety Rules
- Never write API keys, tokens, passwords, or PII into Git, `.mcp.json`, or the ORBITAL vault.
- Always use `${ENV_VAR}` placeholders in `.mcp.json`.
- Never run `gcloud services enable` or attach Secret Manager on Starter Tier project `buoyant-amp-f3zd3` without Kris explicitly approving an upgrade.

## 5. New Project Auto-Bootstrap (All Future Projects)
Whenever Kris starts a **new project or repository**:
1. Start from the private GitHub template **`kris24greer-art/kcg-project-starter`** (or copy `.claude/skills/`, `.mcp.json`, `CLAUDE.md`, and `AGENTS.md` into the new repo via `kcg-orbital-hub/scripts/sync-coworker-kit.sh`).
2. Set the repo's matching ORBITAL planet slug in `CLAUDE.md` (or register a new note/planet on ORBITAL via `write_memory`).
3. Ensure `.gitignore` blocks `.env*`, `secrets/`, `GEMINI_API_KEY*`, `ORBITAL_MCP_TOKEN*`, `*.pem`, `*.key`, and `node_modules/`.

