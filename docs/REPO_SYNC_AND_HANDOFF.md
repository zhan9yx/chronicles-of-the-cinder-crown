# Chronicles of the Cinder Crown -- Local & Cloud Repo Sync / Handoff Hub

> **Last Synced**: `2026-12-28 12:08 +08:00`
> **Purpose**: Single repo-tracked source of truth shared between the **Local Orchestrator** (macOS with Rust/Cargo, Godot 4.7.2 `--headless`, Node/Vite, offline CPU PBR renderer, GLB catalog baker) and **Cloud Repo Agents** (GitHub remote branches without local Rust/Godot build or screenshot runtimes).
> **Rule**: Whenever switching between Local and Cloud Repo, read this file first and update it at the end of every merged milestone.

---

## 1. Authoritative Branch & Deployment State

- **`origin/main`**: `2195aa28` -- **100.00% Five-Capital Zero-`matte_voxel` PBR Milestone** (`210/210` unique capital buildings [`397/397` placed] + `111/111` unique capital props [`1,027/1,027` placed] = **`1,424 / 1,424` placed GLBs** at Single-Gold `0.0625m`, `0` `matte_voxel`, `0` occluded glass, `0` floating cloth, `0` static baked water, `100%` 10-field `frontageSpec`).
  - Also includes `Wave 6 Visual Polish #1-#4` (`12a81637`: non-random 5-capital masterplans `944,940` tris, live `SeedWorldMain` 9 commercial street corridors `286,922` tris + 7 streamed wilderness post-roads `57,204` tris true 3D micro-relief, alpine/forest/volcano macro overhaul, 7/7 headless gates green), `73/73` desktop graph quests (`187` endings, `0` gameplay gaps, `966/966` Rust tests), `17/17` standalone races, `16/16` facade/geology texture kits, `flora 161/161` 100% cleared, and `Batch L2-Wardrobe #1` (`4/4` Tier-S `59/59` zero-push garments).
- **`origin/gh-pages`**: `1bf18abf` -- **Showcase Gen 51** (carry-forward `--keep 2`, `.nojekyll`/`3d-pilot-viewer.html`/`pilot-3d/` preserved, live with `210/210 + 111/111` 5-Capital milestone).
- **Local Unpushed / In-Flight Work (on local macOS orchestrator)**:
  - `1c08f780` (local `main`, visually inspected 6/6 PNGs PASS, held pending cloud overlap reconciliation): **`Batch L2-CatClear #1`** -- final `1/1` `vessel` (`41/41 = 100%`) + final `5/5` `biome_wonder` (`223/223 = 100%`), `0` `matte_voxel`, canonical semantic keys only.
  - In-flight isolated worktree: **`Wave 6 Visual Polish #5`** (7 Godot/shader/test edits intact post-reboot: 5-capital harbour quays/wharves/mooring bollards, grand-stair & bridge parapets, `p01`/`p06` foreground mossy block cleanup, wet-gutter/quay sheen & night contrast; currently rendering 5 1080p PBR shots + running 7 headless gates).
  - In-flight isolated worktrees: **`Batch L2-CatClear #2 & #3`** (`7` final `complex` assets -> `complex 71/71 = 100%`).
- **Cloud Repo Branch (`origin/feat/remote-orchestrator-continuation`)**:
  - Currently at `359e7b95` (branched cleanly from `origin/main@2195aa28`; `331` commits, `2,257` files changed, `0` frozen `src/contracts/**` edits; Wave 18 wrap-up & cloud handoff doc still finalizing).
  - Scope: Rust core systems (`crafting_and_enchanting`, `seasonal_weather_and_hazards`, `world_quests_and_delves`, `faction_economy_contracts`, `ecosystem_migration`, `world_event_scheduler`, `npc_social_group`, `ecology_ai`, `character_v2`, `motion_v2`, `cloth`), GDExt + 68 Godot scripts + 7 combat VFX shaders + 8 new headless tests, `docs/REUSE_AND_SSOT_REGISTRY.md` + 17 `docs/subsystems/*.md` + `eng:ssot-governance`, and `+1,016` expansion assets (`3,092 -> 4,108`).
  - **Pre-Merge Local Review Active**: Because the cloud environment cannot compile Rust, run Godot `--headless`, strict-bake GLBs, or render/inspect PNG screenshots, the Local Orchestrator is running two independent audit subagents against `origin/feat/remote-orchestrator-continuation` right now:
    1. **Build / Rust / Godot / Code & Overlap Auditor**: compiles Rust `seed_core` + `seed_gdext`, executes all existing + 8 new Godot `--headless` tests, runs all Node/SSOT/naming/copy-ip/contract gates, and plans clean resolution for the 6 overlapping files (`3` CatClear #1 JS modules + `3` Wave 6 #5 Godot scripts: `seed_lighting_frame.gd`, `seed_world_stream.gd`, `v5_capital_masterplan_hydrator.gd`).
    2. **Expansion Asset (+1,016) Gate & Visual Craft Auditor**: checks `matte_voxel`, `voxelSizeMeters`, grounding, dry-water, Option B eyes, `atomicSpec`, and renders + visually inspects representative 6-view PNG contact sheets across all new expansion categories.

---

## 2. Local vs. Cloud Repo Collaboration Protocol

1. **Disjoint Branching & Handoff Hygiene**:
   - Cloud Repo Agents work on feature/continuation branches branched from latest `origin/main`, keep `src/contracts/**` untouched, run all available Node/JS checks + `npm run eng:ssot-governance`, and update this file (`docs/REPO_SYNC_AND_HANDOFF.md`) with exact commit range, touched subsystems, new verification targets (cameras/scenes/assets to compile & screenshot locally), and open risks.
   - Local Orchestrator owns: Rust Release compilation & `cargo test --release`, Godot 4.7.2 `--headless` test & leak gates (`0` orphan/`0` RID), strict GLB catalog baking (`bake-world-catalog.mjs --strict-materials`), targeted offline CPU PBR visual screenshots of **newly added scenes/features/assets** (never only fixed legacy cameras), visual inspection before merge, `origin/main` integration, and carry-forward `gh-pages` Showcase deploys.
2. **Quality & Scope Guardrails (Both Local & Cloud)**:
   - **No Blind Mass Expansion Without Visual Bar**: Remember the 2026-12-24 standing rule -- existing `408` creatures & `287` garments prioritize deep anatomy/motion/fit polish over unchecked count expansion; every newly added asset must pass `matteVerts === 0`, canonical semantic material keys, dry closed water shells, Option B eyes, `check-single-version-naming.mjs`, `check-world-tags.mjs`, and visual PNG inspection before release sign-off.
   - **UI Rule**: Avoid unnecessary secondary labels and descriptions; let layout do the explaining; avoid mono font in UI.
   - **Honest Visual Receipts**: macOS renders are strictly `OFFLINE CPU MATERIAL REPLAY`; real GPU Forward+ 72-shot verification (`scripts/visual/verify-desktop.ps1`) is exclusively run on Windows RTX 4060 hardware.

---

## 3. Master Astra Plan Checklist & Post-Merge TODO (Target: Teardown / Shadows of Doubt Bar + Full Delivery Blueprint)

### A. Completed & Verified on `origin/main@2195aa28`
- [x] Full Delivery Blueprint Engineering Spine (`M1 12/12 + M2 11/11 + M3 14/14 + M4 6/6 = 43/43`)
- [x] Desktop Gameplay Closure: `73/73` authored + legacy NPC graph quests (`187` reachable endings, `0` gameplay gaps, `966/966` Rust tests)
- [x] Five-Capital Non-Random Masterplans (`5/5` capitals, `0` random placement, `1,424/1,424` placed GLBs)
- [x] Five-Capital `100.00%` Zero-`matte_voxel` Single-Gold PBR Clearance (`210/210` buildings + `111/111` placed props) + Showcase Gen 51 (`1bf18abf`)
- [x] True 3D Street & Wilderness Post-Road Micro-Relief (`Wave 6 Polish #3 + #4`: `944,940` masterplan tris + `286,922` live urban tris + `57,204` streamed post-road tris)
- [x] Macro Wilderness Overhaul (`Wave 6 Polish #2`: alpine/forest canopy, twin-peak basalt volcano, 8 biome bands)
- [x] Standalone Races (`17/17`), Facade/Geology Texture Kits (`16/16`), `flora` Category (`161/161 = 100%`), `Batch L2-Wardrobe #1` (`4/4` Tier-S `59/59` garments)

### B. Immediate Integration Queue (In-Progress / Pending Wave 18 Handoff)
- [~] **Wait for Cloud Agent Wave 18 + Handoff Commit** on `origin/feat/remote-orchestrator-continuation`
- [~] **Full Local Pre-Merge Review of Cloud Branch**: Rust build/tests + Godot 4.7 `--headless` (existing + 8 new tests) + `+1,016` asset gates & visual PNG spot-check
- [~] **Finish & Reconcile Local WIP**: `Wave 6 Visual Polish #5` (5-capital quays/wharves/stairs/night glow + `p01` fix; reconcile 3 overlapping Godot scripts with cloud branch) + `Batch L2-CatClear #1-#3` (`vessel 41/41`, `biome_wonder 223/223`, `complex 71/71` = 100%; reconcile 3 overlapping JS files)
- [ ] **Post-Merge Verification & Targeted Headless PBR Visual Tour**: Compile Rust `seed_gdext` Release, run full Godot `--headless` suite, strict-bake newly merged assets, capture **targeted headless PBR screenshots specifically showcasing newly added cloud features, biomes, landmarks, combat VFX, character customizer, and Wave 6 #5 waterfronts**, update `CURRENT_VISUAL_PROGRESS_SHOWCASE.md`, push `origin/main`, and deploy Showcase Gen 52

### C. Remaining Astra Plan & Production Backlog (Post-Merge Priorities)
- [ ] **Engine Visual Polish (`Wave 6 #6+`)**: Polish remaining 4-capital hero viewpoints (Dawncrest Riverbank/Auction, Whitebirch Canopy Bridge/Conservatory, Ironvein Canyon Causeway/Forge Street, Frostgate Bastion/Muster), wilderness town entrances (`town_caravan_crossing`), and resolve legacy `headless_round4_horizon.gd` literal shader substring check
- [ ] **Expansion Asset Visual Quality Remediation (if Audit flags issues)**: Fix any `matte_voxel`, detached eyes, floating geometry, or craft defects found in the `+1,016` cloud expansion packs
- [ ] **Remaining Non-Capital Legacy `matte_voxel` Clearance**: Rural/wilderness buildings (`196`), non-capital props (`120`), furnishings (`111`), weapons/tools (`120`), relics (`112`), dish/tableware (`130`)
- [ ] **Wardrobe & Creature Deep Polish**: Continue `Batch L2-Wardrobe #2+` (clear remaining missing runtime pairs & dynamic cape fits) and intake Cloud Drive `qa-1225`/`builder-1225` `w11..w17` creatures & `w01..w12` garments once uploaded
- [ ] **Windows RTX 4060 Real-GPU Visual & Performance Final Gate (Hardware-Blocked)**: Execute `scripts/visual/verify-desktop.ps1` (72 native GPU shots), real Forward+ `SDFGI/VoxelGI`, `VolumetricFog`, SSR wet reflections, GPU particles, and 1080p60 profiling/tuning
- [ ] **Deferred by User (Non-Blocking)**: `46` instruments & `12` life-tool exclusive gameplay interactions
