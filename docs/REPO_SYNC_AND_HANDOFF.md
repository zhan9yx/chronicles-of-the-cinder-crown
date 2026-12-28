# Chronicles of the Cinder Crown -- Local & Cloud Repo Sync / Handoff Hub

> **Last Synced**: `2026-12-28 22:18 +08:00`
> **Purpose**: Single repo-tracked source of truth shared between the **Local Orchestrator** (macOS with Rust/Cargo, Godot 4.7.2 `--headless`, Node/Vite, offline CPU PBR renderer, GLB catalog baker) and **Cloud Repo Agents** (GitHub remote branches without local Godot/GPU runtimes).
> **Rule**: Whenever switching between Local and Cloud Repo, read this file first and update it at the end of every merged milestone. Always follow `docs/REUSE_AND_SSOT_REGISTRY.md` and run `npm run eng:ssot-governance -- --strict` before committing.

---

## 1. Authoritative Branch & Deployment State (Batch #2 Wave 2A / Interior / Creature Integrated Baseline)

- **`origin/main`** (Batch #2 integrated atop `d0a0a531` through `a518e386` + this handoff sync commit):
  - **Batch #2 Integrated Milestones (11 Cherry-Picked Feature Commits + WP-BLD-3 2-File Plumbing + 2 Minimal Sync Fixes)**:
    1. **`8311acde` (`W2-01` Living Sky + Hybrid MIT `SunshineClouds2`)** -- vendored MIT `godot/addons/sunshine_clouds_2/`, upgraded `seed_clouds.gdshader` + `seed_atmosphere_weather_v2.gd` + `seed_lighting_frame.gd` (`sky_cloud_export_state`), added `seed_sunshine_clouds_bridge.gd` and `headless_w2_living_sky.gd` (`309/309`, `48` combos, `6` GLSL shaders compiled, `0` double fog).
    2. **`e0bd49ed` (`W2-03` Continent Verticality & 5-Capital Framing Spines)** -- upgraded `orography.rs`, `world_atlas.rs`, `world_gen.rs`, and `landforms/*` with continent relief verticality, 5-capital framing spines, and safe landform density.
    3. **`3e3d4d6a` (`W2-04` 12-SubBiome 4-Layer Wilderness Ecology)** -- wired 12-subbiome 4-layer ecology solver across `habitat.rs`, `ecology_bands.rs`, `seed_wilderness_composition.gd`, and `full_catalog_biome_rules.json` with hard atlas anti-intrusion (`headless_w2_04_ecology_density`: `224` unique wired assets, `16,198` checks, `0` errors).
    4. **`5cded6b7` (`W2-05` Bald-Donut Closure, Multi-Lobe Horizon Canopies & Trample Grass Carpet)** -- closed `128-320m` bald donut, upgraded 12-biome multi-lobe horizon canopies, and added dense `0-65m` wind-trampled grass carpet (`headless_w2_biome_richness`: `97/97`, `0` intrusions, `0.006 ms` steady midfield).
    5. **`db56400f` (`W2-06` All 5 Capital Plazas, Overhead Festoons, 42 Moored Vessels & Outer Skylines)** -- enriched all 5 capital masterplans (`433` buildings, `1,753` props, `40` curated cameras; Greyharbor `124` buildings / `379` props), overhead lantern cables & banners, `42` moored vessels, and outer skyline framing (`headless_w2_capital_density`: `5/5` capitals, `134/134`).
    6. **`ce6e2cce` (`W2-08` Deepwell 10-Strata Underground Delve Richness)** -- enriched all 10 Deepwell strata (`F01-F100`) with architectural clutter and dual-tone warm/cool lighting (`headless_w2_08_delve_richness`: `301/301`, `wp_dungeon_delve_check`: `85/85`).
    7. **`08ef8893` (`WP-BLD-1` Building Base Ground-Fusion Pipeline)** -- added `baseApronMeta` detection & `--strip-organic-apron` in `export-assets.mjs` / `bake-catalog.mjs`, ground-fusion shader blending in `voxel_atlas.gdshader`, biome seam decals in `seed_ground_contacts.gd`, and frozen specs (`headless_bld1_ground_fusion`: `3/3`, `building-ground-fusion.test.js`: `4/4`).
    8. **`b93f71dc` (`WP-MOD-1` Modular Snap-Kit Spec, Schema, Gate & `SeedModularSpanAssembler`)** -- froze `MODULAR_SNAP_KIT_SPEC.md`, `modular_snap_kit.v1.schema.json`, `check-modular-snap-kit.mjs` (`8/8` self-test), and `seed_modular_span_assembler.gd` (`headless_modular_span_assembler`: `153/153`, `modular-snap-kit.test.js`: `7/7`).
    9. **`7a3ceb9c` (`WP-INT-1` Extensible Interior Architecture & 24-Layer Micro-Voxel PBR)** -- added `INTERIOR_ASSET_AND_MATERIAL_SPEC.md`, 24-layer `320x320` micro-voxel PBR kits (`godot/assets/interior_kits/`), `SeedInteriorTopologyRegistry` (6 topologies x 5 roof profiles x 14 archetypes + custom 7th topology extension), `SeedInteriorMaterialBinding`, `SeedInteriorShellKit`, `round4-cpu.cpp` `FLAG_INTERIOR_ARRAY_V1` parity, and `check-interior-assets.mjs --strict` (`headless_int1_interior_materials_and_topologies`: PASS `30` matrix combinations + `14` archetypes + `7th` custom topology, `interior-surface-kits.test.js`: `7/7`).
    10. **`816fc535` (Selective `WP-BLD-3` 2-File Plumbing)** -- integrated strictly `godot/scripts/seed_asset_hydrator.gd` (Tier-1 hollow trimesh colliders + Tier-2 `DoorPortal` extraction) and `godot/scripts/seed_interior_cell_manager.gd` (`< 80 ms` pre-warmed offset interior cell lifecycle, F5/F9 persistence, reconciled onto `WP-INT-1`'s `SeedInteriorShellKit` at `4.06 ms` warm enter, `35` Jolt colliders, `0` orphans).
    11. **`2fb2d4e2` (`Bucket-1` 57 -> 38 Legacy Creature Dedup + 4 `eye_cornea` Fixes)** -- delegated `57` legacy creatures to `38` Cloud Repo Wave 2-18 builders via `bucket1CloudRepoDelegate.js` and fixed `4` mount `eye_cornea` targets.
    12. **`02bcfd85` (`Item 4c-2` 135 Non-Overlapping Blinking Eye Upgrades)** -- upgraded `135` non-overlapping creatures (`129` `eye_luminous` ID 33 + `6` `eye_cornea` ID 30).
    13. **`188554ae` + `a518e386` (Batch #2 Integration Sync Fixes)** -- synced `headless_vt_sky.gd:35` for intentional Layer 2 planar reflection bit, `headless_v5_masterplan_render_proof.gd:103-104` for Greyharbor `124/379` counts, `seed_interior_cell_manager.gd` -> `WP-INT-1` `SeedInteriorShellKit` bridge, and `headless_w2_capital_density.gd` / `v5_capital_masterplan_hydrator.gd` `cirrus_cover` alignment with `W2-01`.
  - **Verified Local Full-Stack Gate Receipts on Batch #2 `main`**:
    - **Rust**: `cargo test --release -p seed_core` **`1,060 / 1,060` PASS** (`0` warnings); `cargo build --release -p seed_gdext` & debug dylibs **`0` warnings**.
    - **Godot 4.7.2 `--headless`**: **`19 / 19` PASS** (`0` failures, `0` script/parse errors, `0` orphan/RID leaks across all new & regression suites) -- `headless_w2_living_sky` (309/309), `headless_vt_sky` (56/56), `headless_w2_04_ecology_density` (16,198 checks, 224 wired), `headless_w2_biome_richness` (97/97), `headless_w2_capital_density` (5/5 capitals, 134/134), `headless_w2_08_delve_richness` (301/301), `wp_dungeon_delve_check` (85/85), `headless_bld1_ground_fusion` (3/3), `headless_modular_span_assembler` (153/153), `headless_int1_interior_materials_and_topologies` (24 layers, 30 matrix combos, 14 archetypes, custom 7th topology), `headless_dual_eye_blink` (4/4), `headless_round4_horizon`, `headless_v5_01_horizon` (373/373), `headless_v5_08_plaza_clusters` (90/90), `headless_v5_capital_masterplan` (346/346, 433 blds / 1,753 props / 40 cams), `headless_v5_masterplan_render_proof` (23/23, 124/124 blds, 379/379 props), `headless_city_wilderness_richness` (83/83, `avg_process_ms = 7.531 ms < 12.0 ms`), `headless_world_integration_wave2` (94/94), `headless_m4_05_desktop_gameplay_e2e` (215/215), plus `SeedInteriorCellManager` lifecycle probe (`4.06 ms` warm enter, `35` colliders, `0` orphans).
    - **Node / Governance / Delivery Gates**: `eng:contracts` `26/26` (0 edits to `src/contracts/**`), `eng:ssot-governance --strict` `8/8`, `check-world-integration-coherence --strict` **`15/15`**, `check-single-version-naming` PASS (`4,090` entries, `0` errors), `check-world-tags` PASS (`3,074 + 1,016 = 4,090`, `0` errors), `check-world-coverage` PASS (`3,074/3,074` 100%, `0` errors), `check-capital-masterplan` PASS (`5/5` capitals, `0` errors), `check-modular-snap-kit --self-test` **`8/8`**, `check-interior-assets --strict` PASS (`24` PBR layers @ `320x320`, `6` topologies x `5` roofs, `14` archetypes), `check-copy-and-ip --strict` `0` errors (`5,915` files), `check-motion-quality --all` (`572/614` clean, `0` non-humanoid failures), `npm run test:delivery` **`24/24` PASS**, unit suites (`building-ground-fusion`, `modular-snap-kit`, `interior-surface-kits`, `eye-luminous-channel`) **`21/21` PASS**.
    - **Targeted Re-Bake (gitignored `godot/assets/catalog/`)**: `196 / 196` modified creatures re-baked (`177/177` `--strict-materials` + `19/19` pre-existing legacy-matte eye-upgraded creatures; `failedCount: 0`, `blockedCount: 0`, `3,866` total baked assets) + incremental `godot --headless --path godot --import --quit` clean.
- **`origin/gh-pages`**: **Showcase Gen 54** (carry-forward `--keep 2`, **`4,090 / 4,090` assets** live including `Bucket-1` 57->38 creature dedup, `4` mount `eye_cornea` fixes, and `Item 4c-2` 135 dual-style blinking eye upgrades).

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
- [x] Rust Simulation Core (`1,060/1,060` tests, `0` warnings): WorldGen, Orography Verticality & 5-Capital Framing Spines (`W2-03`), 12-SubBiome 4-Layer Ecology (`W2-04`), Plaza Plans (`W2-06`), Ecology/Camp AI, NPC Crowd AI, World Events, Ecosystem Migration, Faction Economy/Bounties, World Quests/Delves, Seasonal Weather/Hazards, Crafting/Enchanting, Dual-Face Character V2, Motion V2, Cloth
- [x] Five-Capital Non-Random Masterplans (`5/5` capitals, `433` buildings, `1,753` props, `40` cameras, `42` moored vessels, overhead festoons & outer skylines, `100.00%` zero-`matte_voxel` PBR)
- [x] Batch #2 World Richness, Interior Architecture & Creature Craft (`W2-01` Living Sky + Hybrid `SunshineClouds2`, `W2-03` Continent Verticality, `W2-04` 12-SubBiome Ecology, `W2-05` Bald-Donut Closure & Trample Grass Carpet, `W2-06` 5-Capital Density, `W2-08` 10-Strata Deepwell Delve, `WP-BLD-1` Building Ground-Fusion, `WP-MOD-1` Modular Snap-Kit Spec & Assembler, `WP-INT-1` 24-Layer Interior PBR + 6x5 Topologies + `WP-BLD-3` 2-File Plumbing, `Bucket-1` 57->38 Creature Dedup + 4 Mount `eye_cornea`, `Item 4c-2` 135 Dual-Style Blinking Eyes, `196/196` Creatures Re-Baked, Showcase Gen 54 live)

### Remaining High-Priority TODOs (Split by Best Execution Lane)

#### Track 1 -- Core Physics & Interior Runtime Wiring (`Local`)
- [ ] **P0-Engine (Astra Core *The Seed*) -- True 3D Physical Fluid / MLS-MPM / Buoyancy & Waterwheel Coupling**: Replace placeholder water planes with real 3D volumetric fluid simulation, bucket fill/pour, water magic, Jolt rigid-body buoyancy, and waterwheel torque coupling across dry closed-shell containers (`headless_fluid_container_binding.gd` 266 containers / 476 ports verified ready).
- [ ] **P1-WP-INT-2 (Local)**: Wire `SeedInteriorCellManager` (`WP-BLD-3` plumbing) + `WP-INT-1` `SeedInteriorShellKit` + 24-layer PBR surfaces + `RoomCustomizer` + NPC anchors + real catalog furnishings end-to-end across all 5 capitals.
- [ ] **P1-Wave2B Humanoid Style & Proportion Prototype (Local)**: 3-4 visual prototype proposals for user sign-off before bulk Wave 2B humanoid resculpt (`42` remaining humanoid motion warnings + `denizenRigKit.js` silhouette upgrade).

#### Track 2 -- Cloud Whiteboard Queues & Asset Craft Remediation (`Cloud + Local`)
- [ ] **P1-Cloud Whiteboard Interior Queue (`1,220` Items)**: `INT-D01..04` (3D interior decor & props) + `INT-M01..12` (seamless 24-layer interior micro-voxel PBR material swatches) staged for Cloud Drive whiteboard production under `INTERIOR_ASSET_AND_MATERIAL_SPEC.md` and validated by `check-interior-assets.mjs --strict`.
- [ ] **P1-Bake (Local)**: All `3,866` eligible assets baked locally (`0` failed); keep new interior/modular/Wave 2B assets strict-baked incrementally.
- [ ] **P2-Legacy Zero-Matte Clearance (Cloud-Friendly or Local Helium)**: Clear remaining legacy baseline `matte_voxel` assets (`building` rural/wilds, `dish_tableware`, `prop` non-capital, `weapon_tool`, `relic`, `furnishing`, plus the `19` legacy-matte eye-upgraded monsters/pets and cloud-tracked `creature`/`fauna`/`pet`).
- [ ] **P2-Wardrobe & Creature Deep Polish**: Continue `Batch L2-Wardrobe #2+` (clear remaining missing runtime pairs & dynamic cape fits) and intake Cloud Drive `qa-1225`/`builder-1225` `w11..w17` creatures & `w01..w12` garments once uploaded.

#### Track 3 -- Final Hardware GPU Delivery Gate (Hardware-Blocked until Windows RTX 4060)
- [ ] **P0-Release (Windows RTX 4060)**: Run `scripts/visual/verify-desktop.ps1` for the real-GPU 72-shot visual delivery gate (`M4-03` `gpu_verified=true`) + `live_m4_06_soak.gd`, tune live Forward+ `SDFGI/VoxelGI`, `VolumetricFog`, SSR wet puddle reflections, additive GPU combat VFX bloom/glow, and lock 1080p 60 FPS performance.

#### Deferred by User (Non-Blocking)
- [-] `CR-05..06` (`28` dragons & whales deep rework queue -- logged; deferred per user decision).
- [-] `46` instruments & `12` life-tool exclusive gameplay interactions (logged; deferred per user decision).
