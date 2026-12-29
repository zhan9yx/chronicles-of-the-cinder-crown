# Repository Agent & Orchestration Guidelines (`AGENTS.md`)

Operational rules for coordinators, subagents, model routing, and cloud asset sessions. Project engineering, visual, worldgen, UI, and safety rules live in [`CLAUDE.md`](CLAUDE.md) (not repeated here).

- **Authoritative Pointers**: [`CLAUDE.md`](CLAUDE.md), [`docs/PRODUCTION_WORKFLOW.md`](docs/PRODUCTION_WORKFLOW.md), [`specs/README.md`](specs/README.md), [`docs/REUSE_AND_SSOT_REGISTRY.md`](docs/REUSE_AND_SSOT_REGISTRY.md) (`npm run eng:ssot-governance`), and [`docs/ASTRA_SESSION_REGISTRY.md`](docs/ASTRA_SESSION_REGISTRY.md).

## 1. Local Orchestration & Role Division

- **Foreground Coordinator**: Communicates with the user, tracks decisions/state, and dispatches work. Do not run heavy coding, broad searches, branch/ZIP merges, full builds, or long gates directly in the foreground.
- **Parallel Coding + Serial Heavy Gates**: Run concurrent workers in isolated `share` worktrees whenever `writePaths` are strictly disjoint (no artificial low concurrency cap). Serialize heavy full-catalog tests, full builds, and main-branch integration gates after waves converge.
- **Astra Autonomous Delegation (Codex CLI)**:
  - Pass only the user's verbatim requirements and pure objective facts. Never pre-design schemas, thresholds, or rigid architectures on Astra's behalf.
  - Let Astra decompose tasks and dispatch Codex-native subagents directly instead of emitting external fleet manifests. Always pass explicit subagent model/effort flags (`docs/ASTRA_SESSION_REGISTRY.md`) so Codex never falls back to global defaults.
  - **Quota-Protected Hybrid Mode**: On large multi-module waves or tight Astra quota, keep Astra single-threaded on detailed specs, interfaces, and acceptance criteria; run parallel modules on local Neon workers and return concise gate/export summaries rather than requesting line-by-line review.
- **Codex CLI Auto-Compact Discipline**: Always pass `-c 'model_auto_compact_token_limit=...'` safely below the GPT long-context pricing cliff (`docs/ASTRA_SESSION_REGISTRY.md`) and compact preserved threads via `thread/compact/start` after major milestones. Keep unrelated workstreams on separate threads.

## 2. Model Routing & Token Discipline

| Role / Workstream | Model / Tool | Scope & Rules |
| --- | --- | --- |
| Core architecture & JS ownership | `gpt-6.3-astra` (`xhigh` / `high`) | Leads direction and `src/{core..contracts}/**`; may delegate coding to `gpt-6.2-sol max` or local Neon by complexity and budget headroom. |
| Local core coding, runtime, tooling, serial integration | `Gemini Neon` (`Medium` / `High` / `XHigh`) | Match effort to complexity (`Medium`: mechanical merges/tiny patches/doc sync; `High`: scoped features/tests/tooling; `XHigh`: hard cross-engine/algorithmic root causes). Never spend local Neon on minor asset fixes. |
| Repo surveys, whiteboard ops, Tier-1 local assets & spot-checks | `Gemini Helium` (`Medium` / `High` / `XHigh`) | Read-only scans, delta whiteboard ops, Tier-1 assets (sidecars, dry containers, naming/rig fixes, small utility props), and offline PNG spot-checks/minor fixes (`High` default; `XHigh` for tricky geometry/audits). |
| Independent high-stakes architecture review | `agy-sg` (`claude-opus-5-5-high`) | Preferred Opus 5.5 route (`agy-sg --model claude-opus-5-5-high --print ...`) to avoid burning paid `claude` CLI credits. |
| Cloud batch voxel asset production & QA (Tier-2 / Tier-3) | Gemini Web (`Gemini Neon`, 100%) | Sculpted buildings, landmarks, articulated creatures, garments, and hero props stay locked to `Gemini Neon` (never downgrade to Helium). |

- **Retired Models**: Never route any local or cloud task to retired `Hydrogen` (`hydr` / `gemini-4-hydrogen-*`).
- **Escalate Promptly**: Never cut corners on quality to save tokens; escalate immediately if a lower tier hits an unexpected deep root cause.
- **Distill-First Direct `claude` CLI Protocol**: Use direct `claude` CLI only when explicitly authorized by the user, and never let it blindly scan the repo with tools:
  1. Run a cheap local read-only `Gemini Helium` distiller to write a tight, line-cited factual distillation packet under `scratch/`.
  2. Run `claude --model claude-opus-5-5 --effort xhigh --tools "" --max-budget-usd <cap> --print --output-format json` in one shot on that packet.
  3. Run an independent skeptical non-regression review against live code before dispatching implementation workers.
- **Minor Asset Defect Two-Route Rule**: Localized defects found on returned cloud assets (`render-voxel-contact-sheet.mjs`) MUST either be fixed immediately by local `Gemini Helium` (with offline PNG verification) or folded into the next cloud `Gemini Neon` batch — never spend local `Gemini Neon`.

## 3. Gemini Web Cloud Factory & Drive Whiteboard Protocol

- **Evergreen Prompts & Dynamic Whiteboard**: Keep opening prompts fixed in `docs/cloud_prompts/CLOUD_SESSION_{BUILDER,QA}_EVERGREEN.md` (no hardcoded branches, commit SHAs, wave IDs, or dynamic worker counts). Put all dynamic queue state, IDs, and quotas in Google Drive whiteboard `BOARD_STATE.json` and `INBOX_*.md`.
- **Lean Delta Transfers & Single-File Cap**: Reuse the Drive base repo snapshot and upload only lean cloud-asset `git diff` deltas (excluding `rust/`, unused Godot scripts/shaders/tests, and caches) plus minimal ID-only manifests referencing `specs/`. Offload slice partitioning and metadata expansion to cloud sessions. Enforce the Gemini Web Drive single-file size limit via `scripts/cloud/*` (auto-split larger deltas and cloud delivery archives into indexed parts). Publish via deterministic single-command CLI scripts with adaptive retry backoff.
- **One-Shot Full Queues & Anti-Drift**:
  - Never run automated cron/timer Watchdogs against `gemini.google.com`.
  - Dispatch complete, self-paced queues of validated `entry.id`s (`loadAssetCatalog()` / `manifest.json`) and assert `set(manifest_ids) == set(assigned_wave_ids)` after each wave.
  - Keep parallel hygiene: do not edit cloud-owned pack files locally while an overlapping cloud batch is active.
  - For long prompts, save to `.md` and share `file://` link + `pbcopy < ...` instead of pasting full text in chat.
- **Mandatory Cloud Vision Self-Review & Consolidated Delivery**:
  - Before packaging, cloud sessions MUST offline-render multi-angle preview PNGs (or creature motion filmstrips / garment fit sheets), inspect every image via vision review, fix all defects directly without asking, re-verify, and store this rule in session memory.
  - Deliver standalone, zero-conflict modules (`0` edits to tracked files, lazy build contract). Merge all completed waves into one consolidated ZIP (or indexed split parts under the Drive cap) with manifest, file count, byte size, and SHA-256 so Gemini renders one clean download card.
- **Dynamic Subagent Allocation & Continuous Relay**: Dynamically allocate real subagent quotas across active cloud sessions in `BOARD_STATE.json` by live workload. Forbid faking subagents with local multiprocessing scripts and require outbox reports of real subagent counts (`realSubagentCount > 0`). Relay continuously across whiteboard waves without pausing to ask.
- **Browser, Popup & Quota Redlines**:
  - Reuse a single browser tab; never reload arbitrarily or interrupt an active turn (`stopCount > 0` or running spinner).
  - Never click sandbox permission popups (`Allow` / `Don't allow` / `允许` / `不允许` / `Stop`). If a cloud shell command stalls waiting for approval, send an override to abandon it and continue with pure-local short scripts (no `git push`, `kill`/`pkill`, or long inline heredocs).
  - On any CAPTCHA or bot check, stop immediately and report to the user without clicking, refreshing, waiting out, or bypassing.
  - Confirm the model selector is `Gemini Neon` before submitting cloud production; if quota cooldown forces a downgrade, pause and resume after reset rather than producing on a downgraded model.
