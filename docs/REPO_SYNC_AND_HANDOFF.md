# Chronicles of the Cinder Crown -- Local & Cloud Repo Sync / Handoff Hub

> **Last Synced**: `2026-12-28 14:30 +08:00`
> **Purpose**: Single repo-tracked source of truth shared between the **Local Orchestrator** (macOS with Rust/Cargo, Godot 4.7.2 `--headless`, Node/Vite, offline CPU PBR renderer, GLB catalog baker) and **Cloud Repo Agents** (GitHub remote branches without local Godot/GPU runtimes).
> **Rule**: Whenever switching between Local and Cloud Repo, read this file first and update it at the end of every merged milestone. Always follow `docs/REUSE_AND_SSOT_REGISTRY.md` and run `npm run eng:ssot-governance -- --strict` before committing.

---

## 1. Authoritative Branch & Deployment State (Post-Merge Unified Baseline)

- **`origin/main`** (merged at `ab69886b` + this handoff sync commit):
  - **Integrated Branches**:
    1. **`origin/feat/remote-orchestrator-continuation` (`bfc4a7b1`, Waves 1–18, 332 commits)** -- merged cleanly with **all 6 P0 hard blockers & all 5+ P1 Godot test/perf/leak regressions fixed locally**.
    2. **`Wave 6 Visual Polish #5` (`2b0c4a96`)** -- 5-capital harbour quays (timber fender pilings, rub-rails, granite coping, cast-iron mooring bollards, boat landings), all-5-capital stepped grand-stair & bridge cheek-wall parapets (`1,203,620` total capital street relief tris), `p01`/`p06` foreground mossy terrain/CivilWorks cleanup, and wet-gutter/night-contrast calibration, cleanly merged across all 3 overlapping Godot scripts (`seed_world_stream.gd`, `seed_lighting_frame.gd`, `v5_capital_masterplan_hydrator.gd`).
    3. **`Batch L2-CatClear #1, #2, #3` (`1c08f780`, `5ba3c7d1`, `5f4dda2e`)** -- `13/13` visually inspected Single-Gold assets bringing `vessel` (`45/45`), `complex` (`312/312`), `flora` (`211/211`), and `biome_wonder` live JS sources all to **`100.0%` zero-`matte_voxel`** (in addition to `100.00%` 5-Capital clearance: `210/210` buildings + `111/111` placed props = `1,424/1,424` placed GLBs).
  - **Verified Local Full-Stack Gate Receipts on `main@ab69886b`**:
    - **Rust**: `cargo test --release -p seed_core` **`1,050 / 1,050` PASS** (`146` suites, `0` warnings); `cargo build --release -p seed_gdext` & debug dylibs **`0` warnings** (`libseed_gdext.dylib` 36 MB release / 104 MB debug).
    - **Godot 4.7.2 `--headless`**: **`14 / 14` PASS** (`0` failures, `0` script/parse errors, `0` orphan leaks, `0` RenderingServer/DummyTexture RID leaks) -- covering all `8` newly merged Cloud tests (`botw_ecology_and_camps`, `character_customizer_8axis`, `dual_face_style`, `humanoid_actions_v2`, `living_society_ecology`, `weapon_feel_and_spell_vfx`, `world_integration_wave2`, `city_wilderness_richness`) + `6` core gates (`v6_street_relief`, `v5_15_world_parity`, `v5_capital_masterplan`, `v5_08_plaza_clusters`, `v5_14_lighting_env`, `m4_05_desktop_gameplay_e2e`).
    - **Performance Recovery**: `headless_city_wilderness_richness.gd` steady-state `_process` cut from `27.318 ms` -> **`9.945 ms`** (`< 12.0 ms` budget) via `SeedSubsystemHub::step_subsystems_fast` and zero-copy `SeedSurfacePatchStreamer` clipping.
    - **Node / Governance / Delivery Gates**: `eng:ssot-governance --strict` `8/8`, `check-world-integration-coherence --strict` `14/14`, `eng:contracts` `26/26` (zero edits to `src/contracts/**`), `sync-wave-packs-into-world --check` PASS (`332` packs, `1,016` expansion assets), `sync-wave2-6-armory --check` PASS (`324` weapons/tools), `check-single-version-naming` PASS (`4,108` entries, `0` errors; 5 `alt_*` renamed `altar_*`), `check-world-tags` PASS (two-tier `3,092 + 1,016 = 4,108`, `0` errors), `check-copy-and-ip --strict` `0` errors, `npm run test:delivery` **`24/24` PASS**.
    - **Two-Tier Catalog & Landform Classification**: `godot/data/full_catalog_registry.json` (`3,092` baseline, `< 2 MB`) + `godot/data/wave_expansion_biome_catalog_v1.json` (`1,016` Wave 2–18 expansion) + `data/worldgen/landforms/wave_expansion_catalog.v1.json` (all 42 expansion `biome_wonder` entries classified for strict baking).
    - **Local Baked Catalog (gitignored `godot/assets/catalog/`)**: `2,867` assets (`4.54 GB`, `0` failed, `0` blocked), including all `CatClear #1–#3` and 17 flagship Wave 2–18 landmarks/altars/weapons/creatures.
    - **Post-Merge Targeted Headless PBR Visual Proof**: All 7 new-feature 1080p offline CPU PBR shots captured & visually verified (`wet_night` & `overcast_rain` merged Greyharbor quays, `SeedCapitalInteriorAndPatrol` guild hall + guards, `town_caravan_crossing` BotW monster camp + armed patrols, `cinder_charred_thicket` volcanic ashfall + baked landmarks/altars, Dual-Face `planar_noir` 12-preset character customizer UI with 0 mono fonts, and `CombatVfxActors` + `CombatBladeRibbon` 9-school spell stage).
- **`origin/gh-pages`**: `3253bc84` -- **Showcase Gen 52** (carry-forward `--keep 2`, `5,718` modules, `332` packs, full **`4,108 / 4,108` assets** live).

---

## 2. Local vs. Cloud Repo Collaboration Protocol

1. **Before Starting Any Cloud Repo Branch**:
   - Branch cleanly from latest `origin/main` (always pull past `ab69886b`!).
   - Read this file (`docs/REPO_SYNC_AND_HANDOFF.md`) + `docs/REUSE_AND_SSOT_REGISTRY.md` first.
   - **Mandatory Checks Cloud Agents Must Run Before Pushing**:
     - `npm run eng:ssot-governance -- --strict`
     - `node scripts/engineering/check-world-integration-coherence.mjs --strict`
     - `npm run eng:contracts`
     - `node scripts/engineering/check-single-version-naming.mjs` (never use `_alt` / `alt_` / `_v2` prefixes or suffixes!)
     - `node scripts/engineering/check-world-tags.mjs`
     - `node scripts/engineering/check-copy-and-ip.mjs --strict`
     - `npm run test:delivery`
     - `cargo test --offline --locked --manifest-path rust/Cargo.toml -p seed_core` + `cargo check --offline --locked --manifest-path rust/Cargo.toml -p seed_gdext`
   - **GDScript Strict Typing Traps (Godot 4.7.2)**: Never pass `bool` as `Viewport`, never use `var x := (...)` on Variant expressions without explicit type (use `var x: bool = ...`), never assign an untyped ternary `[...] if c else [...]` directly into a typed `Array[T]`, and never call `.free()` on `RefCounted` objects.
   - **Asset Discipline**: Never add `undefined` material constants (like `MAT.TILE` / `MAT.FUR`), classify any new `biome_wonder` in `data/worldgen/landforms/wave_expansion_catalog.v1.json`, keep `matteVerts === 0` and canonical `eye_cornea` channels on creatures/NPCs, and prioritize refining weak templates (`denizenRigKit.js` / bosses) over unchecked creature/garment count expansion.
2. **Local Orchestrator Responsibilities**:
   - Real Rust Release + Debug `seed_gdext` dylib builds, full Godot 4.7.2 `--headless` test & leak verification, strict GLB catalog baking (`bake-world-catalog.mjs --strict-materials`), targeted 1080p offline CPU PBR visual inspection of newly added scenes/assets, reviewed integration into `origin/main`, and carry-forward `gh-pages` Showcase deploys.

---

## 3. Post-Merge Master Astra Plan TODO & Checklist

Target bar: **Astra Full Delivery Master Blueprint** + **Post-M4 Visual Parity Plan (*Teardown* / *Shadows of Doubt* craft bar)**.

### Completed & Verified on `origin/main`
- [x] Full Delivery Blueprint Engineering Spine (`M1 12/12 + M2 11/11 + M3 14/14 + M4 6/6 = 43/43`)
- [x] Desktop Gameplay Closure: `73/73` authored + legacy NPC graph quests (`187` endings, `0` gameplay gaps)
- [x] Rust Simulation Core (`1,050/1,050` tests, `0` warnings): WorldGen, Ecology/Camp AI, NPC Crowd AI, World Events, Ecosystem Migration, Faction Economy/Bounties, World Quests/Delves, Seasonal Weather/Hazards, Crafting/Enchanting, Dual-Face Character V2, Motion V2, Cloth
- [x] Five-Capital Non-Random Masterplans (`5/5` capitals, `1,424/1,424` placed GLBs `100.00%` zero-`matte_voxel` PBR)
- [x] Street, Plaza, Quay, Stair & Post-Road 3D Micro-Relief (`Wave 6 Polish #1-#5`: `1,203,620` capital tris + `286,922` live urban tris + `57,204` streamed post-road tris + waterfront pilings/bollards/parapets + `p01`/`p06` cleanup)
- [x] Four Full Asset Categories `100%` Zero-`matte_voxel`: `5 capitals`, `flora`, `vessel`, `complex` (+ `biome_wonder` live JS sources)
- [x] Cloud Waves 1–18 Integration (`332` packs, `4,108/4,108` assets, `324` live Armory weapons, 12-subbiome worldgen, 7 procedural combat/spell VFX shaders, 12 dual-face presets, 18 subsystem guides, Showcase Gen 52 live)

### Remaining High-Priority TODOs (Split by Best Execution Lane)

#### Track 1 -- Engine Visual Polish & Real-Physics Core (`Local / Cloud-Coordinated`)
- [ ] **P0-Engine (Astra Core *The Seed*) -- True 3D Physical Fluid / MLS-MPM / Buoyancy & Waterwheel Coupling**: Replace placeholder water planes with real 3D volumetric fluid simulation, bucket fill/pour, water magic, Jolt rigid-body buoyancy, and waterwheel torque coupling across dry closed-shell containers.
- [ ] **P1-Visual (`Wave 6 Visual Polish #6`, Local)**: Polish remaining 4-capital hero viewpoints (Dawncrest Riverbank/Auction Promenade, Whitebirch Canopy Bridge/Conservatory, Ironvein Canyon Causeway/Forge Street, Frostgate Bastion/Muster Plaza), soften the blank retaining wall flank seen behind `cam_05_grand_stair`, polish wilderness town approaches (`town_caravan_crossing`), and resolve the legacy `headless_round4_horizon.gd` literal `"FOG ="` substring assertion.
- [ ] **P1-Bridge (Cloud-Friendly)**: Wire `rust/seed_core/src/crafting_and_enchanting.rs` (`8/8` Rust tests ready) to `SeedNpcAgentNode` + `world_society_service.gd` + `check-world-integration-coherence.mjs` Check 15 + subsystem doc.

#### Track 2 -- Catalog Baking, Asset Craft Remediation & Wardrobe/Creature Polish
- [ ] **P1-Bake (Local)**: Batch strict-bake the remaining `~990` newly merged Wave 2–18 expansion assets into local `godot/assets/catalog/` so Godot desktop hydrates 100% of expansion packs without fallback (also monitor the 4 oversized `> 5 MB` forest/coastal assets so LOD0 fits cleanly within budget).
- [ ] **P1-Visual-Craft (Cloud-Friendly + Local PNG Sign-Off)**:
  - Upgrade `denizenRigKit.js` & Wave 16–18 Boss/NPC templates: remove the bulky glowing `2x2x2` chest `emissive_rune` LOD1 hack, break rigid Minecraft-column silhouettes on `npc_*` & `crt_dlv_*` bosses (e.g. `crt_dlv_cinder_ironhorn_minotaur_warden`, `npc_udk_drow_silk_weaver_matron`), and upgrade `88 / 237` new creature/NPC assets to canonical `eye_cornea` channels.
  - Tune the `100` `check-motion-quality.mjs` calibration warnings on new Wave 4–18 rigs (`64` tall-boss `idle_root_float_sink`, `32` winged `preen_dead_wings_or_identical_idle`, `4` minor gait/attack bounds) without regressing any of the `408` clean baseline creatures.
- [ ] **P2-Legacy Zero-Matte Clearance (Cloud-Friendly or Local Helium)**: Clear remaining `~1,132` legacy baseline `matte_voxel` assets (`building` rural/wilds `196`, `dish_tableware` `130`, `prop` non-capital `120`, `weapon_tool` `120`, `relic` `112`, `furnishing` `107`, plus cloud-tracked `creature`/`fauna`/`pet`).
- [ ] **P2-Wardrobe & Creature Deep Polish**: Continue `Batch L2-Wardrobe #2+` (clear remaining missing runtime pairs & dynamic cape fits) and intake Cloud Drive `qa-1225`/`builder-1225` `w11..w17` creatures & `w01..w12` garments once uploaded.

#### Track 3 -- Final Hardware GPU Delivery Gate (Hardware-Blocked until Windows RTX 4060)
- [ ] **P0-Release (Windows RTX 4060)**: Run `scripts/visual/verify-desktop.ps1` for the real-GPU 72-shot visual delivery gate (`M4-03` `gpu_verified=true`) + `live_m4_06_soak.gd`, tune live Forward+ `SDFGI/VoxelGI`, `VolumetricFog`, SSR wet puddle reflections, additive GPU combat VFX bloom/glow, and lock 1080p 60 FPS performance.

#### Deferred by User (Non-Blocking)
- [-] `46` instruments & `12` life-tool exclusive gameplay interactions (logged; deferred per user decision).
