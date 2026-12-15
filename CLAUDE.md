# Chronicles of the Cinder Crown — Project Agent Guidelines (`CLAUDE.md`)

## 1. GPT / Codex CLI Cost & Auto-Compact Redline (272k Pricing Cliff)
- **Pricing Cliff**: OpenAI GPT-5/6 family models (including `gpt-6.3-astra`) trigger **2× long-context pricing** once request context exceeds **272,000 tokens (`272k`)**.
- **Mandatory CLI Auto-Compact Cap**:
  - Whenever invoking `codex exec` or `codex exec resume` with any GPT model, **ALWAYS** pass a safe auto-compact threshold **below 272k** (recommended **`230000`**, max `240000` — leaving a 32k–42k single-turn headroom buffer so a large tool read never jumps past 272k before compaction fires):
    ```bash
    -c 'model_auto_compact_token_limit=230000'
    ```
  - Do **NOT** rely on setting `model_auto_compact_token_limit = 272000` right on the cliff edge (a single turn jumping from 265k → 285k still crosses 272k and pays 2× rates).
- **Mandatory Milestone Compaction**:
  - After every major multi-file milestone on a preserved Codex thread (e.g. `01a277a9-6c87-7961-977f-9a0d05663f25`), **immediately compact the thread** via `codex app-server` (`thread/compact/start`) before starting the next turn.
  - Keep unrelated workstreams separated cleanly (e.g. Quest/Narrative engineering vs. Voxel V3 asset QA) to keep context lean and avoid unnecessary token growth.

## 2. Core Engineering & Safety Guardrails
- **Contract Lock**: NEVER modify frozen `src/contracts/**` (26/26 SHA-256 verified by `npm run eng:contracts`).
- **Parallel Cloud Factory Hygiene**: While Session 2 (`track/web-asset-factory`) runs Voxel V3 waves, do NOT edit `src/content/packs/**`, `scripts/engineering/check-voxel-v3-admission.mjs`, or `tests/voxel-v3.test.js` locally.
- **Browser & Permission Safety**:
  - NEVER open the heavy main game entry `/` (`index.html`) in the local built-in browser; only open lightweight dev viewers (`asset-viewer.html`, `3d-pilot-viewer.html`, `lighting-preview.html`, `ui-preview.html`) and Gemini Web tabs.
  - NEVER click `Allow` / `Don't allow` on sandbox permission popups.
- **Key References**:
  - Preserved Astra thread & exact resume/compact commands: `docs/ASTRA_SESSION_REGISTRY.md`
  - Active Astra review & evolution backlog: `docs/NEXT_ASTRA_REVIEW_TODO.md`
  - Narrative corpora & quest craft: `docs/narrative_reference/` & `docs/SEED_QUEST_AUTHORING_SKILL.md`

## 3. Astra Autonomous Delegation Discipline (User Mandate)
- Whenever delegating design, evaluation, or implementation tasks to **GPT 6.3 Astra** (especially on preserved thread `01a277a9`), pass **ONLY the user's verbatim requirements + pure objective facts** (existing codebase state, real test/bug measurements, factual reference material, and hard concurrent-write boundaries).
- **NEVER pre-design schemas, tiers, numeric thresholds, or rigid module architectures** on Astra's behalf in outer prompts or pre-research briefs; let Astra think independently from the user's raw intent and decide its own architecture, trade-offs, and decomposition.
