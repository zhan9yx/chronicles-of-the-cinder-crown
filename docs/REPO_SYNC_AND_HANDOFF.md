# Chronicles of the Cinder Crown -- Local & Cloud Repo Sync / Handoff Hub

> **Last Synced**: `2026-12-28 21:08 +08:00`
> **Purpose**: Single repo-tracked source of truth shared between the **Local Orchestrator** (macOS with Rust/Cargo, Godot 4.7.2 `--headless`, Node/Vite, offline CPU PBR renderer, GLB catalog baker) and **Cloud Repo Agents** (GitHub remote branches without local Godot/GPU runtimes).
> **Rule**: Whenever switching between Local and Cloud Repo, read this file first and update it at the end of every merged milestone. Always follow `docs/REUSE_AND_SSOT_REGISTRY.md` and run `npm run eng:ssot-governance -- --strict` before committing.

---

## 1. Authoritative Branch & Deployment State (Wave 1 Integrated Baseline)

- **`origin/main`** (Wave 1 integrated at `e0be9df4` + this handoff sync commit):
  - **Wave 1 Integrated Milestones (7 Feature/Fix Commits + Rule/Test Syncs)**:
    1. **Rule Governance (`CLAUDE.md` §9.1–§9.2)** -- codified mandatory Reuse-First Dual Audit (repo SSOT + Godot 4.7/OSS ecosystem) and Product-First Generalization before any feature work.
    2. **Oversized Regional GLBs Slimmed (`0d63a11a`)** -- 4 oversized regional assets (`reg_alp_frostgate_copper_signal_brazier` 3.41 MB, `reg_for_canopy_treehouse_platform` 4.94 MB, `reg_for_druid_oak_ring_sanctum` 4.60 MB, `reg_mar_smuggler_sea_cave_landing` 4.79 MB) slimmed `< 5.0 MB` with full 3-LOD & `.cvox` export.
    3. **Check 15 + Fluid Binding + Horizon Fix + 34.7x–49.1x Screenshot Speedup (`02c7586a`)** -- wired `crafting_and_enchanting.rs` through `npc_agent_node.rs` & `world_society_service.gd` (Check 15 + `docs/subsystems/crafting_and_enchanting.md`), fixed `headless_round4_horizon.gd`, added 5-capital `headless_fluid_container_binding.gd` (266 containers / 476 ports / 374 checks), and sped up CPU PBR screenshot rendering 34.7x–49.1x.
    4. **Wave 6 Visual Polish #6 (`0f357af1`)** -- eliminated plain retaining walls across all 5 capitals, elevated all 4 secondary capitals (Dawncrest, Whitebirch, Ironvein, Frostgate), and crafted the `town_caravan_crossing` town entrance.
    5. **Non-Humanoid Motion Calibration & Boss Resculpt (`d3db67f4`)** -- cleared 58/58 non-humanoid motion calibration warnings (`572/614` clean, `0` non-humanoid failures; remaining `42` are humanoid NPCs scheduled for Wave 2B) and replaced emissive-cube hacks on 5 delve/automaton/elemental bosses.
    6. **Dual-Style Blinking `eye_luminous` ID 33 (`14083b51`)** -- registered `eye_luminous` (semantic material ID `33`) across `semantic_material_table.json`, Godot shaders, GLB/CVOX exporter, `headless_dual_eye_blink.gd`, 611-creature eye audit, and 3 open-vs-blink showcase creatures (`crt_auto_copperanvil_clockwork_forge_golem`, `cfam_fire_elemental_base`, `crt_alpine_borealis_dire_wolf_alpha`).
    7. **Disembodied Face-Mask Cleanup (`ec6a7030`)** -- deleted 18 disembodied face/head slabs (`17` `c7_face_*` + `hero_head_standard`), extracted runtime expression data to `src/avatar/raceFacialExpressionData.js`, and brought catalog totals cleanly to **`3,074` baseline + `1,016` expansion = `4,090` total** (`331` active packs).
    8. **Showcase Wave 2–18 Empty/Collider-Only Fix (`70c7c937` + `a45b882c`)** -- fixed all `161/1,016` Wave 2–18 collider-only assets (`motionFit: null` & canonical `motionProfile` DNA) plus added `entry.motionFit ?? undefined` guard in `src/dev/assetViewerApp.js` (`211/211` expansion packs, `1,016/1,016` assets build with `0` errors / `0` `isDataOnly`).
  - **Verified Local Full-Stack Gate Receipts on Wave 1 `main`**:
    - **Rust**: `cargo test --release -p seed_core` **`1,050 / 1,050` PASS** (`0` warnings, including synced `3,074` pool & `33` semantic material assertions); `cargo build --release -p seed_gdext` & debug dylibs **`0` warnings**.
    - **Godot 4.7.2 `--headless`**: **`11 / 11` PASS** (`0` failures, `0` script/parse errors, `0` orphan leaks) -- `headless_round4_horizon`, `headless_fluid_container_binding` (374/374), `headless_dual_eye_blink` (4/4), `headless_v6_street_relief` (436/436), `headless_v5_capital_masterplan` (346/346), `headless_v5_15_world_parity` (65/65), `headless_city_wilderness_richness` (`avg_process_ms = 6.661 ms < 12.0 ms`), `headless_world_integration_wave2` (94/94), `headless_living_society_ecology` (53/53), `headless_m4_05_desktop_gameplay_e2e`, and `headless_m4_04_delivery_game` (100/100).
    - **Node / Governance / Delivery Gates**: `eng:contracts` `26/26` (0 edits to `src/contracts/**`), `eng:ssot-governance --strict` `8/8`, `check-world-integration-coherence --strict` **`15/15`**, `check-single-version-naming` PASS (`4,090` entries, `0` errors, `0/0` pending dual), `check-world-tags` PASS (`3,074 + 1,016 = 4,090`, `0` errors), `check-world-coverage` PASS (`3,074/3,074` 100% across all 5 stages, `0` errors), `check-copy-and-ip --strict` `0` errors, `check-motion-quality --all` (`572/614` clean, `0` non-humanoid failures), `npm run test:delivery` **`24/24` PASS**, unit tests (`crafting-and-enchanting-bridge`, `eye-luminous-channel`, `offline-pbr-replay`) **`11/11` PASS**.
    - **Targeted Strict Re-Bake (gitignored `godot/assets/catalog/`)**: `48/48` Wave 1 modified assets re-baked (`failedCount: 0, blockedCount: 0`, `3,866` total baked assets in local catalog, stale `hero_head_standard*` pruned, all 4 slimmed regional GLBs verified `< 5.0 MB` with 3-LOD).
- **`origin/gh-pages`**: `416010c3` -- **Showcase Gen 53** (carry-forward `--keep 2`, `5,714` modules, **`4,090 / 4,090` assets** live, `0` Wave 2–18 collider-only assets, `18` face-masks removed, `eye_luminous` ID 33 live).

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
- [x] Cloud Waves 1–18 + Wave 1 Serial Integration (`331` packs, `4,090/4,090` assets after 18 face-mask removals, `161/1,016` Wave 2–18 collider-only fixed, `324` live Armory weapons, Check 15 `crafting_and_enchanting`, `eye_luminous` ID 33, 5-capital retaining-wall relief + 4 secondary capitals + `town_caravan_crossing`, 4 slimmed `<5 MB` GLBs, 58/58 non-humanoid motion warnings cleared, 34.7x–49.1x screenshot speedup, Showcase Gen 53 `416010c3` live)

### Remaining High-Priority TODOs (Split by Best Execution Lane)

#### Track 1 -- Active Wave 2A World Atmosphere, Verticality & Core Physics (`Local`)
- [ ] **P0-Engine (Astra Core *The Seed*) -- True 3D Physical Fluid / MLS-MPM / Buoyancy & Waterwheel Coupling**: Replace placeholder water planes with real 3D volumetric fluid simulation, bucket fill/pour, water magic, Jolt rigid-body buoyancy, and waterwheel torque coupling across dry closed-shell containers (`headless_fluid_container_binding.gd` 266 containers / 476 ports verified ready).
- [ ] **P1-Wave2A (In Progress, Local)**:
  - **W2-01 Living Sky & SunshineClouds2 Hybrid**: Multi-layer daytime cumulus/cirrus, dusk/night stars/moons/aurora, and horizon atmosphere.
  - **W2-02 12-Sub-Biome Four-Layer Ground Cover & Canopy Richness**: Eliminate sparse wilderness across all 12 sub-biomes.
  - **W2-03 Continent Verticality & 5-Capital Terrain Spine**: Dramatic cliffs, river valleys, mountain passes, and integrated capital elevation transitions.
  - **W2-04 Humanoid Style & Proportion Prototype**: 3–4 visual prototype proposals for user sign-off before bulk Wave 2B humanoid resculpt (`42` remaining humanoid motion warnings + `denizenRigKit.js` silhouette upgrade).

#### Track 2 -- Catalog Baking, Asset Craft Remediation & Wardrobe/Creature Polish
- [ ] **P1-Bake (Local)**: All 3,866 eligible assets baked locally (`0` failed); keep new Wave 2 assets strict-baked incrementally.
- [ ] **P1-Visual-Craft (Wave 2B, Post-Prototype Sign-Off)**:
  - Roll out user-approved humanoid style/proportion upgrade across `denizenRigKit.js` & remaining `42` humanoid NPCs (`idle_root_float_sink`), and complete bulk Style-A (`eye_cornea` ID 30) / Style-B (`eye_luminous` ID 33) eye migration per `audit-creature-eye-styles.mjs`.
- [ ] **P2-Legacy Zero-Matte Clearance (Cloud-Friendly or Local Helium)**: Clear remaining legacy baseline `matte_voxel` assets (`building` rural/wilds, `dish_tableware`, `prop` non-capital, `weapon_tool`, `relic`, `furnishing`, plus cloud-tracked `creature`/`fauna`/`pet`).
- [ ] **P2-Wardrobe & Creature Deep Polish**: Continue `Batch L2-Wardrobe #2+` (clear remaining missing runtime pairs & dynamic cape fits) and intake Cloud Drive `qa-1225`/`builder-1225` `w11..w17` creatures & `w01..w12` garments once uploaded.

#### Track 3 -- Final Hardware GPU Delivery Gate (Hardware-Blocked until Windows RTX 4060)
- [ ] **P0-Release (Windows RTX 4060)**: Run `scripts/visual/verify-desktop.ps1` for the real-GPU 72-shot visual delivery gate (`M4-03` `gpu_verified=true`) + `live_m4_06_soak.gd`, tune live Forward+ `SDFGI/VoxelGI`, `VolumetricFog`, SSR wet puddle reflections, additive GPU combat VFX bloom/glow, and lock 1080p 60 FPS performance.

#### Deferred by User (Non-Blocking)
- [-] `46` instruments & `12` life-tool exclusive gameplay interactions (logged; deferred per user decision).
