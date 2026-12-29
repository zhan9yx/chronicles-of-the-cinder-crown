# Chronicles of the Cinder Crown -- Local & Cloud Repo Sync / Handoff Hub

> **Last Synced**: `2026-12-29 15:30 +08:00`
> **Purpose**: Single repo-tracked source of truth shared between the **Local Orchestrator** (macOS with Rust/Cargo, Godot 4.7.2 `--headless`, Node/Vite, offline CPU PBR renderer, GLB catalog baker) and **Cloud Repo Agents** (GitHub remote branches without local Godot/GPU runtimes).
> **Rule**: Whenever switching between Local and Cloud Repo, read this file first and update it at the end of every merged milestone. Always follow `docs/REUSE_AND_SSOT_REGISTRY.md` and run `npm run eng:ssot-governance -- --strict` before committing.

---

## 1. Authoritative Branch & Deployment State (Batch #5 Full-World 12-Track Serial Integration + Showcase Gen 58 Baseline)

- **`origin/main`** (Batch #5 integrated atop Batch #4 `3a0a88f4` through `07771162` + this handoff sync commit; 20 verified production cherry-picks + `CLAUDE.md` §9.3 rule commit `d7f4b7b8` + synergy commit `c178a27d` + headless test alignment `07771162`):
  - **Batch #5 Integrated Milestones (12 Parallel Tracks + 2 Serial Integration Commits)**:
    1. **`d7f4b7b8`** (`CLAUDE.md` §9.3) -- Codified 4-pillar vision alignment (BotW × Teardown/Shadows of Doubt × Isekai/D&D/BG3), provisional naming decoupling, and anti-flat-plane micro-voxel PBR roughness contrast mandate.
    2. **`82448d4e`** (Track #5 `WP-CLOUD-HARVEST`) -- Harvested QA-PASS Item 6 Wave `I6-W01` + `I6-W01-R1` (`87` zero-matte buildings across `88` files).
    3. **`76b565fd`** (Track #12 `WP-WHITEBOARD-OPS`) -- Expanded `INT-M` schema & gate regex to `INT-M01..M16` (`1,440` PBR surfaces).
    4. **`5e45a33d` + `a468bf7e`** (Track #3 `WP-MOUNT-STRIP-34` + Camels) -- Stripped baked saddles from all `34` remaining mounts (`115/115` decoupled) and blended single/twin camel humps seamlessly into dorsal anatomy.
    5. **`83d07ccd`** (Track #4 `W2-INT-GALLERY`) -- Added W2-INT 10-shot full-world offline CPU PBR gallery runner & exporter (`render-w2-int-10shot-gallery.mjs`, `w2-int-10shot-exporter.gd`).
    6. **`c294436e` + `96dae564`** (Track #9 `V7-CHAR-STYLE-SHIP` + Chin-Neck AO) -- Shipped Hybrid Final Style System (`24` fuller-volume hairstyles, orthogonal `16x16` eyes, creature-style blink shutter, NPC combinatorics) + anatomical warm sub-chin & upper-neck AO.
    7. **`dc05ceda`** (Track #16 `V7-WARDROBE-FULL-MIGRATION`) -- Migrated all `271` stock garments (incl. `64` capes) + `14` Tier-3 polished pieces + `8` new `1.5625cm` C-grip gloves (`pack_wardrobe_c_grip_gloves`) + 4-tier non-destructive hair coexistence & 2-phase atomic `GarmentMountTransaction`.
    8. **`c4f651cf` + `58be220a`** (Track #8 `WP-CREATURE-MOTION-REVAMP` + Living Ecology AI) -- Revamped species-authentic signature actions across JS/Rust/Godot, eliminated spastic flee across all `10` clades, and added `14` species skills with VFX hooks + `9` living ecosystem wildlife guilds.
    9. **`60ea390a` + `b321325e`** (Track #14 `WP-COMBAT-SPELL-VFX-REVAMP`) -- Overhauled combat & spell VFX spines to 4-phase anime-fantasy × Teardown quality + 3-tier intensity ladder, micro-voxel particle swarms, and creature venom/silk VFX.
    10. **`a9e914d6`** (Track #2 `WP-BOOT-PERF-2`) -- Phase-2 cold boot speedup (`interactive_ms = 3,233.0 ms` with full catalog!) + non-blocking `BootLoadingOverlay` streaming convergence.
    11. **`976e5632`** (Track #15 `WP-RUST-SETTLEMENT-GRAMMAR`) -- Organic 5-ring terraced village grammar & per-plot stepping in Rust `seed_core`.
    12. **`5bc936bb` + `e0101901` + `2dec27b3`** (Track #10 `WP-WATER-SHORE-GROUND-CRAFT`) -- Overhauled terrain ground materials (`6.25cm/12.5cm` crisp micro-voxel turf), gentle asymmetric stepped riverbanks, clustered shoreline ecology, and rippled Beer-Lambert water shaders (`river_surface.gdshader`, `seed_water_surface.gdshader`, `SeedShorelineMesh`, `SeedWaterDomainRenderer`).
    13. **`1a80b04b`** (Track #11 `WP-HORIZON-BACKDROP-AND-FLAGSHIP-CRAFT`) -- 360-degree 5-capital outer-ring architectural backdrops, sculpted macro horizon relief, and monumental `WP-BLD-4` flagship facades across all `10` halls.
    14. **`ebe3a799` + `7f2fbd6d`** (Track #6 `WP-WORLD-INFRA`) -- Wired `WP-MOD-3B` 5-capital kits, fixed festoon anchoring, upgraded `8` regional towns, sculpted vaulted bridges, working maritime quays, 5-ring villages & coherent forest palettes.
    15. **`c178a27d` + `07771162`** (**Batch #5 Serial Synergy & Test Alignment**) -- Synced `crit_mir_willow_firefly_toad` `liveRigDrawCalls: 8 -> 10`, mirrored `NON_CANOPY_FLAT_DISC_OR_SNAG_TREES` & `SeedEcotoneLayout.forest_palette_zone_at()` into `terrain_scatter_library.gd` and `seed_micro_landscape_runtime.gd`, tightened `village` precinct `rural_fence` (`mc_wild_split_rail_pasture_fence`, zero stray `c10_frm_crossed_log_corral_fence`), synced the 20 updated v7 race/hero `boundsM` into `world_tag_reviews.v1.json` & `world_asset_pool_v1.json` (fixing `round6_world_assets`), and aligned 3 headless suites (`FlagshipHalls` preload, distant horizon shader check, progressive boot settle).
  - **Verified Local Full-Stack Gate Receipts on Batch #5 `main@07771162`**:
    - **Rust**: `cd rust && cargo build --release -p seed_gdext && cargo test --workspace` **`1,080 / 1,080` PASS** across `147` test suites (`0` failures, `0` warnings; `libseed_gdext.dylib` 30 MB synced to `target/debug`).
    - **Godot 4.7.2 `--headless`**: **`21 / 21` PASS** (`0` failures, `0` script errors, `0` orphan/RID leaks) -- `headless_boot_perf_budget` (`58/58`, `has_catalog=true`, **`interactive_ms=3,233.0 ms`**, `convergence_ms=20,581.9 ms`, `static_mb=2,996.0 MB`), `headless_world_integration_wave2` (`94/94`), `headless_round4_regional` (`19/19`, `batches=287 <= 395`), `headless_world_infra_mod3b_and_towns` (`565/565`), `headless_water_shore_ground_craft` (`107/107`), `headless_horizon_backdrop_and_flagships` (`228/228`), `headless_bld4_grand_flagship_halls` (`315/315`), `headless_int2_dressed_interiors_and_subportals` (`246/246`, `max_warm_enter_ms=4.78`), `headless_v5_capital_masterplan` (`5/5` capitals, `346/346`), `headless_w2_postroad_and_wilds` (`65/65`, `avg_process_ms=1.988`), `headless_city_wilderness_richness` (`83/83`, `avg_process_ms=9.129`), `headless_combat_spell_vfx_revamp` (`181/181`), `headless_v7_wardrobe_migration` (`234/234`), `headless_v7_presets_and_expressions` (`424/424`), `headless_v7_rig_and_motions` (`4,842/4,842`), `headless_mount_saddle_decoupling` (`188/188`), `headless_creature_motion_revamp` (`15,543/15,543`), `headless_ecology_ai_and_skills` (`92/92`), `headless_r6_studio` (`357/357`), `headless_m2_08_city_dressing` (`244,755/244,755`, `max_dc=5`), `headless_v03_terrain_pbr` (`226/226`).
    - **Node / Contracts / Integrity Gates**: `eng:contracts` **`26/26`** (SHA-256 verified), `eng:ssot-governance --strict` **`8/8` PASS** (`0` warn, `0` fail, `0` `ParticleProcessMaterial`), `check-single-version-naming` PASS (`4,090` entries, `0` errors), `eng:world-tags` & `check-world-tags` PASS (`3,074 + 1,016 = 4,090`, `3,074` reviewed, `0` errors), `check-copy-and-ip --strict` PASS (`5,921` files, `0` errors), `check-motion-quality --all --strict-flee-parity` **`614/614` clean, `0` failing, `0` issues** (Rust `127/127`, Godot `45/45`), `check-wardrobe-motion --summary --no-report` PASS, `check-interior-assets --strict` PASS (`24` PBR layers @ 320x320, `6x5` topologies, `14` archetypes), `compile-studio-parts --check` PASS (`708` parts, `5,890,089` bytes), and all `7` Batch #5 Node test suites **`40/40` PASS**.
    - **Incremental Local Desktop GLB Re-Bake (gitignored `godot/assets/catalog/`)**: **`193 / 193` modified Batch #5 assets baked cleanly** (`190` catalog `world_glb` via `bake-world-catalog.mjs --all --ids ...` covering `87` `I6-W01` buildings + `34` mounts + `6` camels + `10` frogs/toads + `14` Tier-3 garments + `17` playable races + co-located pack entries, plus `3` `hero_body_*` via `export-assets.mjs`, `failedCount: 0`, `3,866` total catalog assets fresh + Godot `--import --quit` refreshed).
- **`origin/gh-pages`**: **Showcase Gen 58** (`28799cab`, carry-forward `--keep 2`, carried `450`, dropped `68`, `1,042` total files; built from `main@07771162` with all Batch #5 assets, V7 Hybrid Final + chin-neck AO, `115/115` decoupled mounts, creature motion revamp + `14` skills, and 3-tier combat/spell VFX live).
- **Previous Integrated Baseline (`Batch #4`, `aee28665..3a0a88f4` / Showcase Gen 57 `50a6b5aa`)**: Included `WP-BOOT-PERF` Phase-1, `V7-CHAR-1/2/3`, lossless multi-pitch GLB export, and `20/20` race/hero re-bake.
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
- [x] Rust Simulation Core (`1,080/1,080` tests, `0` warnings): WorldGen, Orography Verticality & 5-Capital Framing Spines (`W2-03`), Organic 5-Ring Terraced Village Grammar (`WP-RUST-SETTLEMENT-GRAMMAR`), 12-SubBiome 4-Layer Ecology (`W2-04`), Plaza Plans (`W2-06`), Ecology/Camp AI + 9 Living Wildlife Guilds & 14 Species Skills, NPC Crowd AI, World Events, Ecosystem Migration, Faction Economy/Bounties, World Quests/Delves, Seasonal Weather/Hazards, Crafting/Enchanting, Dual-Face Character V2, Motion V2, Cloth
- [x] Five-Capital Non-Random Masterplans (`5/5` capitals, `433` buildings, `1,753` props, `40` cameras, `42` moored vessels, overhead festoons & outer skylines, `100.00%` zero-`matte_voxel` PBR)
- [x] Batch #2 World Richness, Interior Architecture & Creature Craft (`W2-01` Living Sky + Hybrid `SunshineClouds2`, `W2-03` Continent Verticality, `W2-04` 12-SubBiome Ecology, `W2-05` Bald-Donut Closure & Trample Grass Carpet, `W2-06` 5-Capital Density, `W2-08` 10-Strata Deepwell Delve, `WP-BLD-1` Building Ground-Fusion, `WP-MOD-1` Modular Snap-Kit Spec & Assembler, `WP-INT-1` 24-Layer Interior PBR + 6x5 Topologies + `WP-BLD-3` 2-File Plumbing, `Bucket-1` 57->38 Creature Dedup + 4 Mount `eye_cornea`, `Item 4c-2` 135 Dual-Style Blinking Eyes, `196/196` Creatures Re-Baked, Showcase Gen 54 live)
- [x] Batch #3 Seamless Flagship Halls, Offline Sky PBR, Regional Verges/Plinths/Bridges, High-Density Interior Dressing, Creature Rescue Tracks A/B/C & Decoupled Swappable Mount Saddles (`46106158..899320ab`: `WP-BLD-4` 10 flagship halls, `W2-02` offline CPU PBR living sky, `W2-07 + WP-BLD-2 + WP-MOD-3` 269 verge props / 16 vignettes / 9 plinth buildings / 3 modular bridges, `WP-INT-2` Rust 4-layer interior dressing + live `RoomCustomizer` + `cell_stack` sub-portals, Track A `56/57` un-delegate + `23` rescued legacy ungulates, Track B `12` rescued Cloud quadrupeds, Track C `5` dogs + `2` treants + mimic + `2` slimes, `115`-mount saddle SSOT + `8` parametric `0.025m` swappable saddles + Showcase `坐垫切换`, `74/74` rescued creatures re-baked, Showcase Gen 56 `aeed399d` live)

### Remaining High-Priority TODOs (Split by Best Execution Lane)

#### Track 1 -- Core Physics & Runtime Wiring (`Local`)
- [ ] **P0-Unify (Immediate Post-Gen-58 Global Unification Pass)**:
  1. Migrate `V5CapitalMasterplanHydrator._get_water_material()` (`Water_HarborBasin`) off legacy flat `StandardMaterial3D` onto Track #10's upgraded `seed_water_surface.gdshader` / `SeedWaterDomainRenderer` Beer-Lambert harbor water path;
  2. Unify live regional `SeedTerrainStreamer` `VoxelSurfaceMesh` tiles off legacy `v1 terrain array` continuous contour darkening onto Track #10's stepped micro-voxel terrain + `v2 surface` zero-stripe micro-voxel turf globally.
- [ ] **P0-Engine (Astra Core *The Seed*) -- True 3D Physical Fluid / MLS-MPM / Buoyancy & Waterwheel Coupling**: Replace placeholder water planes with real 3D volumetric fluid simulation, bucket fill/pour, water magic, Jolt rigid-body buoyancy, and waterwheel torque coupling across dry closed-shell containers (`headless_fluid_container_binding.gd` 266 containers / 476 ports verified ready).
- [x] Batch #5 Full-World 12-Track Serial Integration & Showcase Gen 58 (`d7f4b7b8..07771162`: `87` `I6-W01` zero-matte buildings, `INT-M01..M16` schema, `115/115` decoupled mounts + seamless camel humps, `W2-INT` 10-shot gallery runner, `V7` Hybrid Final 24 hairstyles / 16x16 eyes / chin-neck AO, `271` garments + `14` Tier-3 + `8` C-grip gloves, creature motion revamp + `14` skills + `9` wildlife guilds, 3-tier combat/spell VFX + particles, `WP-BOOT-PERF-2` `3.23s` Frame 1 + `BootLoadingOverlay`, Rust 5-ring terraced settlements, `WP-WATER-SHORE-GROUND-CRAFT` stepped banks & Beer-Lambert water, 5-capital 360-degree backdrops + 10 monumental flagship facades, `WP-MOD-3B` quays/bridges/villages/coherent forests, `193/193` local GLB incremental re-bake, Rust `1,080/1,080`, Godot `21/21` PASS, Showcase Gen 58 `28799cab` live)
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
