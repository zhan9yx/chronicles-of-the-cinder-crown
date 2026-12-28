# Chronicles of the Cinder Crown -- Local & Cloud Repo Sync / Handoff Hub

> **Last Synced**: `2026-12-29 01:20 +08:00`
> **Purpose**: Single repo-tracked source of truth shared between the **Local Orchestrator** (macOS with Rust/Cargo, Godot 4.7.2 `--headless`, Node/Vite, offline CPU PBR renderer, GLB catalog baker) and **Cloud Repo Agents** (GitHub remote branches without local Godot/GPU runtimes).
> **Rule**: Whenever switching between Local and Cloud Repo, read this file first and update it at the end of every merged milestone. Always follow `docs/REUSE_AND_SSOT_REGISTRY.md` and run `npm run eng:ssot-governance -- --strict` before committing.

---

## 1. Authoritative Branch & Deployment State (Batch #3 Wave 2B / Interior Dressing / Creature Rescue / Decoupled Saddles Baseline)

- **`origin/main`** (Batch #3 integrated atop `e44a57ad` through `899320ab` + this handoff sync commit):
  - **Batch #3 Integrated Milestones (8 Cherry-Picked Workstreams + 2 Serial Synergy/Invariant Fixes)**:
    1. **`46106158`** (from `348fd38f`, **`WP-BLD-4`**) -- 10 Tier-3 seamless grand flagship halls across all 5 capitals (`seed_grand_flagship_halls.gd`, `v5_capital_masterplan_hydrator.gd`, `headless_bld4_grand_flagship_halls.gd`: `5/5` capitals, `10` halls, `103` furnishings, `315/315` checks, `0` orphans/RID leaks).
    2. **`b34aa91a`** (from `6ed5e0bc`, **`W2-02`**) -- Offline CPU PBR living sky, 2-layer cumulus/cirrus clouds, twin moons, Frostgate aurora & Cinder volcanic ash plume parity (`round4-cpu.cpp` compiles `-Wall -Wextra -Werror` with `0` warnings; `tests/v5_04/offline-sky-clouds-parity.test.js` `2/2` PASS, deterministic bit-identical replay).
    3. **`22c98e2e`** (from `7e91c3eb`, **`W2-07 + WP-BLD-2 + WP-MOD-3`**) -- `269` postroad verge props, `16` vignettes, `9` adaptive sloped plinth buildings, and `3` modular snap-kit regional bridges (`seed_regional_stream.gd`, `v6_street_relief_builder.gd`, `world_streaming_service.gd`, `headless_w2_postroad_and_wilds.gd`: `65/65` checks, `avg_process_ms=2.069`, `0` carriageway intrusions, `0` orphans/phys/RID leaks).
    4. **`09de622d`** (from `79170e47`, **`WP-INT-2`**) -- Rust 4-layer high-density interior dressing (`prop_placement_rules.json`, `seed_prop_dresser.gd`, `seed_capital_interior_and_patrol.gd`, `seed_interior_cell_manager.gd`), live `RoomCustomizer` wallpaper/flooring swaps (`0.002-0.006 ms`), and nested `cell_stack` sub-portals (`headless_int2_dressed_interiors_and_subportals.gd`: `14/14` archetypes, `246/246` checks, `max_warm_enter_ms=7.12`, `0` orphans/RID leaks).
    5. **`c242e17c`** (from `49957524`, **`Creature Rescue Track A`**) -- Applied Bucket-1 user verdicts (un-delegated `56/57` legacy creatures, keeping strictly `c9_pet_coral_bay_camel -> crt_desert_armored_dune_camel_charger`) and rescued `23` legacy ungulates (necks, hooves & decoupled saddles).
    6. **`2e422310`** (from `c0ce9720`, **`Creature Rescue Track B`**) -- Rescued `12` Cloud quadrupeds with 2-segment articulated rigs, flush Option-B blinking eyes & decoupled saddles.
    7. **`e1fbbcd8`** (from `c4052abc`, **`Creature Rescue Track C`**) -- Rescued `5` dogs, `2` treants (`cfam_treant_base`/`elite` + `crt_silverwoods_living_amber_treant_sentinel`), Cloud mimic (`cfam_dng_treasure_chest_mimic`), and `2` translucent/Q-elastic amber gel slimes.
    8. **`b5a06e10`** (from `bbd1a31f`, **`Mount Saddle Decoupling`**) -- `115`-mount audit SSOT (`data/asset_standards/mount_saddle_catalog.v1.json`), `8` standalone parametric `0.025m` swappable 3D saddles (`swappableSaddles.js`), JS/Godot runtime (`MountSaddleRuntime.js`, `seed_mount_saddle_runtime.gd`), `MOUNT_SADDLE_DECOUPLING_SPEC.md`, and Showcase live saddle switcher (`坐垫切换`).
    9. **`16d3895d`** (**Synergy Sync Fix #1**) -- Synchronized `43` Track A/B mounts (`40` newly un-delegated Bucket-1 mounts + `3` Track B decoupled mounts; `81` bare / `34` baked / `1` active delegation) in `mount_saddle_catalog.v1.json` with exact live bare-back geometry/sockets and updated `MountSaddleRuntime.js` to suppress native `mount_saddle_attachment` nodes on swap/strip (`0` double-saddle overlap).
    10. **`899320ab`** (**Rust Invariant Fix #2**) -- Removed floor-socketed frames (`c11_col_amber_butterfly_frame`, `c11_col_giltframe_seascape_oil`) from `wall_decor_*` pools and enabled `respect_port_accepts: true` on `merchant_counter` in `godot/data/prop_placement_rules.json` so `seed_core` `prop_placement_tests` passes `16/16` (`real_wp_prop_02_rules_and_surface_index_load_and_solve_end_to_end` PASS across all 14 archetypes) while keeping `WP-INT-2` density in `[0.758, 0.856]`.
  - **Verified Local Full-Stack Gate Receipts on Batch #3 `main`**:
    - **Rust**: `cd rust && cargo test --workspace` **`1,060 / 1,060` PASS** across `147` test suites (`0` failures).
    - **C++ Offline CPU Renderer**: `c++ -O3 -std=c++20 -Wall -Wextra -Werror -pthread scripts/engineering/lib/round4-cpu.cpp` **`0` warnings, `0` errors**.
    - **Godot 4.7.2 `--headless`**: **`9 / 9` PASS** (`0` failures, `0` orphan/RID leaks) -- `headless_world_integration_wave2` (`94/94`, `orphan_delta=0`, `node_delta=0`, `nav_delta=0`), `headless_int2_dressed_interiors_and_subportals` (`14` archetypes, `246/246`, `max_warm_enter_ms=7.12`, `orphan_delta=0`, `rid_delta=0`), `headless_int1_interior_materials_and_topologies` (`24` layers @ `320x320`, `30` combos, `14` archetypes, `orphan_delta=0`, `rid_delta=0`), `headless_bld4_grand_flagship_halls` (`5/5` capitals, `10` halls, `103` furnishings, `315/315`, `orphan_delta=0`, `rid_delta=0`), `headless_w2_postroad_and_wilds` (`65/65`, `avg_process_ms=2.069`, `orphan_delta=0`, `phys_delta=0`, `rid_delta=0`), `headless_city_wilderness_richness` (`83/83`), `headless_mount_saddle_decoupling` (`188/188`, `orphans=0`), `headless_v5_capital_masterplan` (`5/5` capitals, `346/346`, `433` buildings / `1,753` props / `40` cameras, `orphan_delta=0`), `headless_v6_street_relief` (`436/436`, `orphan_delta=0`, `rid_delta=0`).
    - **Node / Contracts / Integrity Gates**: `eng:contracts` **`26/26`** (SHA-256 verified), `check-single-version-naming` PASS (`4,090` entries, `0` errors), `check-world-tags` PASS (`3,074 + 1,016 = 4,090`, `0` errors), `check-copy-and-ip --strict` PASS (`5,918` files, `0` errors), `check-interior-assets` PASS (`24` PBR layers @ `320x320`, `6x5` topologies, `14` archetypes), `check-motion-quality --all` (`572/614` clean, `0` non-humanoid failures, Rust `127/127` / Godot `45/45` parity), `node --test tests/mount-saddle-decoupling.test.js tests/creature-compare-mode.test.js tests/v5_04/offline-sky-clouds-parity.test.js` **`12/12` PASS**.
    - **Targeted Desktop GLB Re-Bake (gitignored `godot/assets/catalog/`)**: **`74 / 74` rescued creatures exported** (`0` failed, `0` blocked; `3,866` total catalog assets baked cleanly).
- **`origin/gh-pages`**: **Showcase Gen 56** (`aeed399d`, carry-forward `--keep 2`, carried `503`, dropped `101`; **`4,090 / 4,090` assets** live including Batch #3 rescued creatures Tracks A/B/C, Compare57 review mode, and live `坐垫切换` decoupled 8-saddle switcher).
- **Previous Integrated Baseline (`Batch #2`, `d0a0a531..a518e386` / Showcase Gen 54)**: Included `W2-01` Living Sky + `SunshineClouds2`, `W2-03` Continent Verticality, `W2-04` 12-SubBiome Ecology, `W2-05` Bald-Donut Closure & Trample Grass, `W2-06` 5-Capital Density, `W2-08` 10-Strata Deepwell Delve, `WP-BLD-1` Ground-Fusion, `WP-MOD-1` Modular Snap-Kit, `WP-INT-1` 24-Layer Interior PBR, `WP-BLD-3` 2-File Plumbing, `Bucket-1` Dedup, and `Item 4c-2` 135 Blinking Eyes.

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
- [x] Batch #3 Seamless Flagship Halls, Offline Sky PBR, Regional Verges/Plinths/Bridges, High-Density Interior Dressing, Creature Rescue Tracks A/B/C & Decoupled Swappable Mount Saddles (`46106158..899320ab`: `WP-BLD-4` 10 flagship halls, `W2-02` offline CPU PBR living sky, `W2-07 + WP-BLD-2 + WP-MOD-3` 269 verge props / 16 vignettes / 9 plinth buildings / 3 modular bridges, `WP-INT-2` Rust 4-layer interior dressing + live `RoomCustomizer` + `cell_stack` sub-portals, Track A `56/57` un-delegate + `23` rescued legacy ungulates, Track B `12` rescued Cloud quadrupeds, Track C `5` dogs + `2` treants + mimic + `2` slimes, `115`-mount saddle SSOT + `8` parametric `0.025m` swappable saddles + Showcase `坐垫切换`, `74/74` rescued creatures re-baked, Showcase Gen 56 `aeed399d` live)

### Remaining High-Priority TODOs (Split by Best Execution Lane)

#### Track 1 -- Core Physics & Runtime Wiring (`Local`)
- [ ] **P0-Engine (Astra Core *The Seed*) -- True 3D Physical Fluid / MLS-MPM / Buoyancy & Waterwheel Coupling**: Replace placeholder water planes with real 3D volumetric fluid simulation, bucket fill/pour, water magic, Jolt rigid-body buoyancy, and waterwheel torque coupling across dry closed-shell containers (`headless_fluid_container_binding.gd` 266 containers / 476 ports verified ready).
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
