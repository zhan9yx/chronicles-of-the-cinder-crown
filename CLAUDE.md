# Project Engineering Guidelines (`CLAUDE.md`)

Permanent, version-agnostic engineering standards for this repository. For agent orchestration, model routing, token discipline, and cloud factory execution, see [`AGENTS.md`](AGENTS.md).

## 1. Single-Entry Workflow & Ownership

- **Entry Points**: Task router [`docs/PRODUCTION_WORKFLOW.md`](docs/PRODUCTION_WORKFLOW.md), asset/world specs [`specs/README.md`](specs/README.md), and reuse/SSOT registry [`docs/REUSE_AND_SSOT_REGISTRY.md`](docs/REUSE_AND_SSOT_REGISTRY.md).
- **Gap Feedback**: Never force-fit a task lacking a workflow or branch; stop and report the gap, scope, and proposed steps.
- **Open Extension Protocol**: Core schemas (`AtomicSpec.js`, `FeaturePorts.js`, `FamilyProfile.js`, `src/content/world_registry/**`) are extensible baselines. Propose schema/port extensions instead of overloading wrong types or guessing from names.
- **Core JS Ownership**: `src/{core,app,domain,network,ai,features,world,save,physics,contracts}/**`, `src/main.js`, and core gates under `scripts/engineering/**` are owned by Astra ([`docs/ASTRA_SESSION_REGISTRY.md`](docs/ASTRA_SESSION_REGISTRY.md), [`docs/PROJECT_ARCHITECTURE_AUDIT.md`](docs/PROJECT_ARCHITECTURE_AUDIT.md)). Other subagents report repros instead of editing directly.

## 2. Reuse-First Dual Audit & Product-First Generalization

- **Dual Audit Before Building**: Before writing any subsystem, shader, terrain/foliage/road generator, physics layer, UI, or tool from scratch:
  1. **Repo SSOT First**: Check [`docs/REUSE_AND_SSOT_REGISTRY.md`](docs/REUSE_AND_SSOT_REGISTRY.md) and search `godot/`, `rust/`, `src/`, and `scripts/` to reuse, wire, or upgrade existing modules.
  2. **Godot 4.7 Built-In & Open-Source Ecosystem First**: Evaluate native Godot 4.7 nodes (`PhysicalSkyMaterial`, `VolumetricFog`, `MultiMeshInstance3D`, `GridMap`, `Decal`, `NavigationServer3D`, `Jolt`) and mature plugins/GDExtensions (`Terrain3D`, `Zylann/godot_voxel`, `ProtonScatter`, `Godot Road Generator`, `SunshineClouds2`, `Sky3D`). Only build custom solutions when justified by determinism, license, cross-platform, or headless conflicts.
- **Zero Parallel Reinvention**: Extend canonical spines instead of duplicating them: Armory (`godot/data/armory_v1.json`), Godot `CombatVfxActors` + `seed_combat_vfx.gdshader` (zero `ParticleProcessMaterial`), WebGL2 `KinematicCombatAndSpellVfx3D.js` + `combat-vfx-lab.html` (zero CPU software-rasterizer mockups), `compile-motion-program.mjs` -> `motion_program.v2.json`, `FamilyVisuals.js` `look` tuple, and Rust `ecology_ai.rs` + `SeedNpcAgentNode`. Edit canonical `data/` sources only and sync mirrors via scripts. Run `npm run eng:ssot-governance` before committing cross-engine changes.
- **Single-Spine Expansion & Live-Reachability**: Every new runtime system, gameplay mechanic, or asset-content bridge MUST attach to one authoritative spine with an explicit ownership entry (`docs/architecture_research/worldgen_spine_ownership.json` or the unified spine registry) and data-driven configuration under `data/` — never scatter one-off feature code inside individual town, scene, or prop scripts. No feature counts as done on isolated unit tests or a single demo scene alone: it MUST be reachable from live `seed_world_main.gd` (generalized `S7`), verified across all applicable world and asset classes by live SceneTree census (`headless_spine_census.gd`), and retire superseded parallel implementations in the same change.
- **Capability Index Pre-Flight & Escalation Rule**: Before assigning `writePaths` or adding any new file, query `node scripts/engineering/build-capability-index.mjs --query "<domain>"` (enforced via `npm run eng:ssot-governance -- --strict` with zero new `ORPHAN` scripts under `godot/scripts/`).
- **Abort-and-Escalate on Existing `LIVE` Spine**: If a subagent discovers an existing `LIVE` spine for its domain outside its assigned `writePaths`, it MUST abort and escalate to the coordinator to expand scope rather than creating a parallel duplicate file.
- **Product-First Generalization**: Treat user visual, worldcraft, or UX feedback as a game-wide systemic issue, never a single-spot patch. Generalize across all biomes, times of day, weather states, sightlines, and settlement tiers before choosing a unified technical solution.
- **No Inter-Settlement Homogenization**: Build composable, biome-aware material, architectural, and landscape pools so capitals, towns, villages, ruins, and dungeons form distinct identities rather than copying one template across the map.

## 3. Game Experience Pillars & Provisional Naming Decoupling

- **Experience Pillars**:
  - **Open-World Gameplay**: *Breath of the Wild* physical/chemical interaction, landmark sightlines, and organic exploration.
  - **Visual & Voxel Craft**: *Teardown* / *Shadows of Doubt* / Godot 4 micro-voxel PBR lighting, strong material roughness contrast, local volumetric fog, indirect light, and crisp contact shadows.
  - **Fantasy Atmosphere**: Classic fantasy anime (*Overlord*, *Tensura*, *Grimgar*, *SAO*, *Log Horizon*) x D&D x *Baldur's Gate 3* (grounded adventurer fantasy, multi-ring magic circles, readable sword-skill trails, weighty impact, diverse settlements).
- **Provisional Naming Decoupling**: All current game, city, region, and asset display names are provisional placeholders. Engine logic, shaders, worldgen, VFX, and asset queues MUST use neutral semantic IDs and controlled tags (biome, material, role, cultural archetype) — never parse or hardcode provisional display names. Resolve player-visible names through a single dictionary for lossless global renames.

## 4. Engine Stack, Physics & Worldgen Anti-Hardcode SSOT

- **Desktop-First Stack**: Steam desktop runtime on **Godot 4.7** (Forward+, Jolt 3D, `godot/`) and **Rust** (`godot-rust` / `gdext`, `rust/seed_core` + `rust/seed_gdext`). The JS repo (`src/content/`, `scripts/export/`) serves as the offline neutral asset factory (`.cvox` / `.glb` / `.meta.json`) and lightweight Web showcase (`asset-viewer.html`). Migrate pure JS logic incrementally to Rust via golden trace replay (`scripts/export/record-golden-traces.mjs`) instead of embedding JS in Godot.
- **Real Physics, Fluids & VFX First**: Never fake physical water with flat planes or static meshes. Sculpt fountains, basins, wells, buckets, troughs, and waterwheels as **empty, closed containers** with fluid port/volume metadata (`docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md`) so runtime physics dynamically fills and drives them.
- **Anti-Hardcode Tuning SSOT**: Never scatter arbitrary thresholds or artificial ceilings in worldgen, terrain, water, bridge, flora, settlement, or lighting code. Use adaptive, unbounded designs where no ceiling should exist. Centralize tunable parameters in `data/worldgen/worldgen_tuning.v1.json` (read via `SeedWorldgenConfig`), enforced by `check-worldgen-spines.mjs` and live SceneTree census `headless_spine_census.gd`.
- **Capital Masterplans & Clean Headless Cameras**: Inside capital `masterplanBoundsXZ` (`data/worldgen/capitals/*`), follow declared masterplans strictly (`proceduralFallbackAllowed: false`, `randomScatterAllowed: false`, verified by `check-capital-masterplan.mjs`); keep deterministic procedural generation outside capitals. Headless review cameras must pass line-of-sight and collision checks for clean framing.
- **Template-Block Settlement Composition**: Compose capitals and procedural settlements from reusable, road-aligned enclosed architectural block templates (sanctuary precincts, residential courtyard compounds, commercial frontage rows, farmstead clusters, lair camps), never sparse standalone buildings dropped randomly onto flat slabs.

## 5. Micro-Voxel Craft, Asset Governance & Narrative Pipeline

- **Single Golden Version & Unified Tags**: Maintain one canonical version per asset via in-place enhancement (no dual-variant coexistence or version-suffix IDs), following [`specs/README.md`](specs/README.md) (`NAMING_AND_SINGLE_VERSION_SPEC.md`, `WORLD_TAGS.md`, `WORLD_INTEGRATION.md`, `21_UNIFIED_ASSET_STANDARD.md`). Both `asset-viewer.html` and Godot/Rust read the same controlled tags directly with zero regex/filename guessing. Enforce `check-single-version-naming.mjs`, `check-asset-quality-regression.mjs`, and `check-world-tags.mjs`.
- **Micro-Voxel Relief & PBR Contrast**: Every asset, architectural kit, terrain feature, and surface must preserve sculpted micro-voxel relief (resolution per `specs/`, real chamfers, mortar joints, ledges, stepped profiles — zero flat smooth planes or 2D texture fakes) and strong PBR roughness contrast (`0 matte_voxel`).
- **Cross-Engine Asset Module Rules**: Zero new `three` imports in asset packs (plain `{x, y, z}` transforms); semantic material IDs in palettes; empty closed water containers; pure-data `socket`, `atomicSpec`, and `kineticParts` sidecars; zero eager top-level `build()` calls.
- **Visual Style Sign-Off & Eye Standard**: Cross-batch visual/style changes require multi-option prototype comparison on real assets and explicit user sign-off before bulk rollout. Creature/humanoid eyes use **Option B** (recessed orbital socket + layered micro-voxel eye + hard-edged blinking voxel eyelid via pure-data `eyeSockets[]` / `eye_cornea`, zero `SphereGeometry` fallback; see Skill 11).
- **Closed-Loop Subagent Visual QA Gate**: Never deliver unfinished, sparse, or misaligned renders to the user. Every visual/worldcraft deliverable MUST first pass an independent strict Visual QA subagent review; if defects are found, iterate and fix automatically in a closed loop until passing before presenting to the user.
- **Randomized Multi-Location Sweep (Anti-Overfitting)**: Visual verification MUST sample randomized viewpoints across multiple capitals, districts, towns, villages, roads, and biomes, never only fixed hero camera spots.
- **Micro-Batch Craft (Creatures & Garments)**: Prioritize deep polish of existing creatures and garments over volume expansion (`data/asset_standards/deep_polish_waves_v1.json`). Verify creatures with `render-creature-motion-filmstrip.mjs` and garments with `render-garment-fit-sheet.mjs` plus zero wardrobe fit regression (`compile-wardrobe-index.mjs`, `bake-runtime-wardrobe.mjs`, `check-wardrobe-motion.mjs`). Follow [`24_LOCAL_SUBAGENT_DEEP_POLISH_LOOP.md`](docs/voxel_v3_skills/24_LOCAL_SUBAGENT_DEEP_POLISH_LOOP.md) for local polish loops.
- **Narrative Pipeline**: Standalone short story (`docs/SHORT_STORY_CRAFT_SKILL.md`) -> independent editorial gate -> quest decomposition (`docs/SEED_QUEST_AUTHORING_SKILL.md` + `docs/world_bible/REGISTRY_AND_SESSION3.md`).

## 6. Safety, Contract & Deployment Redlines

- **Contract Lock**: Never modify frozen `src/contracts/**` (`npm run eng:contracts`).
- **Strict `godot --headless` Automation (macOS Privacy)**: All automated Godot runs, imports (`--import --quit`), and test scripts MUST use `godot --headless` (zero desktop windows or Dock bounce). Windowed play is user-launched via `./scripts/run-desktop.sh`.
- **Browser & Sandbox Safety**: Never open heavy `/` (`index.html`) in the local built-in browser; use lightweight dev viewers and Gemini Web tabs only. Never click sandbox permission popups (`Allow` / `Don't allow` / `允许` / `不允许`) or bypass/probe CAPTCHAs.
- **Carry-Forward `gh-pages`**: After `npm run build:pages`, run `scripts/build/carry-forward-pages-assets.mjs` before publishing so open showcase tabs do not 404 on hashed chunks.

## 7. Frontend & Game UI Design Mandate

Applies to Web showcase pages (`src/dev/**`, `src/ui/**`, `*.html`) and Godot desktop UI (`godot/scripts/player_ui/**`, HUD, Character Studio, panels, overlays):

- **Let Layout Explain**: Avoid unnecessary secondary labels, eyebrows, helper paragraphs, and verbose tooltips when hierarchy, alignment, grouping, and spacing communicate intent directly.
- **No Monospace Fonts in UI**: Never use `monospace` / `ui-monospace` / fixed-width fonts in player-facing or showcase UI (restricted strictly to hidden developer debug surfaces).
- **Text & Showcase Hygiene**: Never use emoji or spaced middots (`' \u00b7 '`) in code, UI copy, or JSON strings (no middle-dot metadata soup). Hide unpolished internal engineering stubs behind showcase Settings/Advanced.
