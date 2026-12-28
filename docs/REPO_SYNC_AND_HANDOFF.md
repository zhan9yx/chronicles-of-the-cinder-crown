# Chronicles of the Cinder Crown -- Local & Cloud Repo Sync / Handoff Hub

> **Last Synced**: `2026-12-29 02:45 +08:00`
> **Purpose**: Single repo-tracked source of truth shared between the **Local Orchestrator** (macOS with Rust/Cargo, Godot 4.7.2 `--headless`, Node/Vite, offline CPU PBR renderer, GLB catalog baker) and **Cloud Repo Agents** (GitHub remote branches without local Godot/GPU runtimes).
> **Rule**: Whenever switching between Local and Cloud Repo, read this file first and update it at the end of every merged milestone. Always follow `docs/REUSE_AND_SSOT_REGISTRY.md` and run `npm run eng:ssot-governance -- --strict` before committing.

---

## 1. Authoritative Branch & Deployment State (Batch #4 WP-BOOT-PERF + V7 Option-3 17-Race / Presets / 27-Bone Rig Baseline)

- **`origin/main`** (Batch #4 integrated atop Batch #3 `68a11d4a` through `50dbcd2b` + this handoff sync commit):
  - **Batch #4 Integrated Milestones (4 Cherry-Picked Workstreams + 1 Serial Integration/Bake Sync Fix)**:
    1. **`aee28665`** (from `7d537f5a`, **`WP-BOOT-PERF`**) -- Godot boot freeze & `-2.3 GB` RAM fix (`headless_boot_perf_budget.gd`: `boot_ms=34,959.4 ms`, `static_mb=3,003.9 MB`, `peak_static_mb=3,244.7 MB`, `34/34` checks, `0` failures, `orphan_delta=0`, `node_delta=0`, `nav_delta=0`), shared `SeedAssetHydrator` caches, lazy distant capital streaming, parallel Rust solvers, low-RAM `opt-level=2` Release / `release-lowram` Cargo profiles, `get_build_opt_level()` / `is_optimized_build()` runtime guard & `scripts/visual/verify-desktop.ps1 -BuildRelease -LowRam`, and `headless_round4_regional.gd` `19/19` PASS fix.
    2. **`e4f06a96`** (from `8f200e84`, **`V7-CHAR-1`**) -- Upgraded all `17` canonical playable races (`c2_rc_race_*`) + `3` hero templates (`hero_body_petite_088`, `hero_body_standard_100`, `hero_body_stout_114`) to locked Teardown `v7 3.125cm` body + `1.5625cm` C-grip hands/neck + `Option-3 1.25cm` head & basic starter outfits (`specs/assets/HUMANOID_V7_OPTION3_SPEC.md`, `HumanoidBodyCage.js`, `ReusableHumanoidAnatomyCore.js`, `v7_race_presets.js`).
    3. **`f61a835c`** (from `f8e80982`, **`V7-CHAR-2`**) -- Option-3 `1.25cm` modular presets (8 face shapes, 20 hairstyles, 8 beards, 16 hair/iris colors, 10 brows/eyes, 8 noses/mouths, 12 lip colors) + 12 live dynamic facial expressions & 4-stage blink across JS, JSON, and Godot StudioUI (`headless_v7_presets_and_expressions.gd`: `360/360` checks, `0` failures, `0` leaks).
    4. **`9daef6b1`** (from `d8ff255b`, **`V7-CHAR-3`**) -- Exact 27-bone Teardown `v7` rigging, 17-race stature scaling, C-grip weapon alignment (`0.0000011 m`), optimized humanoid motions (`42 -> 0` humanoid calibration warnings cleared; `check-motion-quality --all` `614/614` clean, `0` failing), and `headless_v7_rig_and_motions.gd` (`4,842/4,842` PASS, `0` leaks).
    5. **`50dbcd2b`** (**Serial Integration & GLB Export Fix**) -- Added lossless multi-pitch `teardown_v7_option3` GLB export + unified semantic `VoxelCraftGrid` capture (`ReusableHumanoidAnatomyCore.js`, `export-assets.mjs`), synced the 20 updated race/hero descriptors in `godot/data/full_catalog_registry.json` (`1,729,716` bytes, `0` errors) and refreshed `godot/data/studio_parts_v1.json` (`compile-studio-parts --check` PASS), and guarded freed `Node3D` teardown in `V5CapitalMasterplanHydrator.cleanup()` (`0` script errors).
  - **Verified Local Full-Stack Gate Receipts on Batch #4 `main`**:
    - **Rust**: `cd rust && cargo build --release && cargo test --workspace` **`1,060 / 1,060` PASS** across `147` test suites (`0` failures; active `opt-level=2` low-RAM Release profile).
    - **Godot 4.7.2 `--headless`**: **`15 / 15` PASS** (`0` failures, `0` script errors, `0` orphan/RID leaks) -- `headless_boot_perf_budget` (`34/34`, `boot_ms=34959.4`, `static_mb=3003.9`, `peak_static_mb=3244.7`), `headless_world_integration_wave2` (`94/94`), `headless_round4_regional` (`19/19`), `headless_int2_dressed_interiors_and_subportals` (`14` archetypes, `246/246`, `max_warm_enter_ms=4.41`), `headless_bld4_grand_flagship_halls` (`5/5` capitals, `10` halls, `103` furnishings, `315/315`), `headless_w2_postroad_and_wilds` (`65/65`, `avg_process_ms=1.969`), `headless_city_wilderness_richness` (`83/83`), `headless_mount_saddle_decoupling` (PASS), `headless_v5_capital_masterplan` (`5/5` capitals, `346/346`, `433` buildings / `1,753` props / `40` cameras), `headless_v7_presets_and_expressions` (`360/360`), `headless_v7_rig_and_motions` (`4,842/4,842`), `headless_character_customizer_8axis` (`297/297`), `headless_humanoid_actions_v2` (`31,226/31,226`), `headless_round5_third` (PASS), `headless_r6_studio` (PASS).
    - **Node / Contracts / Integrity Gates**: `eng:contracts` **`26/26`** (SHA-256 verified), `check-repo-ssot-governance --strict` **`8/8` PASS** (`0` warn, `0` fail), `check-single-version-naming` PASS (`4,090` entries, `0` errors), `check-world-tags` PASS (`3,074 + 1,016 = 4,090`, `0` errors), `check-copy-and-ip --strict` PASS (`5,919` files, `0` errors), `check-no-new-pack-three` PASS (`5,160` scanned, `0` violations), `check-motion-quality --all` (**`614/614` clean, `0` failing**, Rust `127/127` / Godot `45/45` parity), Node motion/hero/mount unit tests (`59/59` PASS) + character/race/studio unit tests (`48/48` PASS, including `compile-studio-parts --check`).
    - **Targeted Desktop GLB Re-Bake (gitignored `godot/assets/catalog/`)**: **`20 / 20` updated `v7 + Option 3` race & hero assets baked cleanly** (`17/17` `c2_rc_race_*` via `bake-world-catalog.mjs` + `3/3` `hero_body_*` via `export-assets.mjs`, `0` failed, `0` `matte_voxel`; `3,866` total catalog assets baked cleanly).
- **`origin/gh-pages`**: **Showcase Gen 57** (`50a6b5aa`, carry-forward `--keep 2`, carried `292`, dropped `435`; **`4,090 / 4,090` assets** live including all 17 `v7 + Option 3` playable races, 3 hero bodies, rich facial/hair presets, 12 live dynamic expressions, 27-bone Teardown rig, and Batch #3 rescued creatures + live `坐垫切换` 8-saddle switcher).
- **Previous Integrated Baseline (`Batch #3`, `46106158..68a11d4a` / Showcase Gen 56 `aeed399d`)**: Included `WP-BLD-4` 10 flagship halls, `W2-02` offline CPU PBR living sky, `W2-07 + WP-BLD-2 + WP-MOD-3` 269 verge props / 16 vignettes / 9 sloped plinth buildings / 3 modular bridges, `WP-INT-2` 4-layer dressed interiors & sub-portals, Creature Rescue Tracks A/B/C (`74/74` re-baked), and Mount Saddle Decoupling (`115`-mount SSOT + 8 parametric `0.025m` swappable saddles).
- **Earlier Integrated Baseline (`Batch #2`, `d0a0a531..a518e386` / Showcase Gen 54)**: Included `W2-01` Living Sky + `SunshineClouds2`, `W2-03` Continent Verticality, `W2-04` 12-SubBiome Ecology, `W2-05` Bald-Donut Closure & Trample Grass, `W2-06` 5-Capital Density, `W2-08` 10-Strata Deepwell Delve, `WP-BLD-1` Ground-Fusion, `WP-MOD-1` Modular Snap-Kit, `WP-INT-1` 24-Layer Interior PBR, `WP-BLD-3` 2-File Plumbing, `Bucket-1` Dedup, and `Item 4c-2` 135 Blinking Eyes.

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
- [x] Batch #4 Boot Perf / Low-RAM Release Profile & V7 Option-3 Humanoid Full Pipeline (`aee28665..50dbcd2b`: `WP-BOOT-PERF` `-2.3 GB` RAM / `34.96 s` boot / lazy distant capitals / `opt-level=2` Release & `release-lowram` profiles + runtime opt-level guard + `round4_regional` `19/19`, `V7-CHAR-1` all 17 playable races + 3 hero templates upgraded to Teardown `v7 3.125cm` body + `1.5625cm` C-grip hands + `Option-3 1.25cm` head, `V7-CHAR-2` rich facial/hair presets + 12 dynamic expressions & 4-stage blink across JS/JSON/Godot StudioUI, `V7-CHAR-3` 27-bone rig + `0.0000011 m` C-grip alignment + `42 -> 0` humanoid motion calibration clearance (`614/614` clean, `0` failing), `20/20` race/hero GLBs lossless multi-pitch re-baked, `15/15` Godot headless PASS, Showcase Gen 57 `50a6b5aa` live)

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
