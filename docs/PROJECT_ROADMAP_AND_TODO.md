# Project Roadmap, Active TODO & Verification Checklist

Single authoritative living roadmap and active engineering checklist for the Godot 4.7 + Rust (`seed_core` / `seed_gdext`) + neutral asset factory codebase. Supersedes `docs/NEXT_ASTRA_REVIEW_TODO.md`.

For permanent engineering rules, see [`CLAUDE.md`](../CLAUDE.md). For orchestration and model routing, see [`AGENTS.md`](../AGENTS.md). For canonical SSOT modules, see [`docs/REUSE_AND_SSOT_REGISTRY.md`](REUSE_AND_SSOT_REGISTRY.md).

---

## 1. Completed Baseline

- **Single-Spine Worldgen Consolidation (`WP-0`, `WP-A1..A8`, `WP-B`)**:
  - Strict blocking spine gate `S1-S11 == 0` (`check-worldgen-spines.mjs --strict`).
  - Live SceneTree reachability census (`headless_spine_census.gd`) wired against `seed_world_main.gd`.
  - PEEPER P0 + P1 foundation, Nyquist water, sculpted unbounded bridges, Rust terraced villages, 5-capital terrace infill, and multi-level precinct compounds.

---

## 2. Active Queue & Master Roadmap (Strict Single-Spine Order)

Every stage below attaches to one authoritative spine with explicit ownership (`docs/architecture_research/worldgen_spine_ownership.json` or its unified spine registry), data-driven config under `data/`, live `seed_world_main.gd` reachability, and same-change retirement of superseded parallel code.

### Stage 2: `WP-PERF-4060` (In Flight, 5 Parallel WPs)

Target: **RTX 4060 (8 GB VRAM, 1080p/1440p 60+ FPS)** desktop performance budget.

- [ ] **`WP-PERF-1`**: Shader LOD and lean water shader variant.
- [ ] **`WP-PERF-2`**: Quality tiers, shadow cascade budgets, cloud budgets, and flagship light pooling.
- [ ] **`WP-PERF-3`**: BC7 VRAM texture compression and LRU VRAM byte cap.
- [ ] **`WP-PERF-4`**: Building `ArrayOccluder3D` occlusion cores, async HLOD, and decal count cap.
- [ ] **`WP-PERF-5`**: Creature AI distance culling, society path cache, and unified bounded Rust thread pool.

### Stage 3: `WP-ECOLOGY-LIVE` (Scheduled)

Single-spine Creature AI and full-world spawning/respawning.

- [ ] Wire `guild_stimuli` to activate all 9/9 Living Ecosystem guilds plus `decide_collective_camp_behavior`.
- [ ] Expand `BIOME_ECOLOGY_POOLS` to cover all 12 `canonicalSubBiomes` plus roads, waters, and subterranean spaces.
- [ ] Ground dynamic spawns and steering on Relief V5 terrain height.
- [ ] Implement ecological time-based and distance-based respawning.
- [ ] Wire nocturnal and weather spawn weighting into the live world spawner.

### Stage 4: `WP-STATUS-CHEMISTRY` (Scheduled)

Unified Rust-authoritative Buff, Thermal-Chemistry, and Durability Spine (`SeedStatusChemistrySpine`, BotW Chemistry x BG3/DOS2 x GAS).

- [ ] Separate continuous physical fields (`temperature_c` with ambient-relative delta-T cooling/steam/frost, `wetness_01`, `durability_01`) from discrete statuses (`burning`, `frozen`, `chilled`, `frostbitten`, `scalded`, `wet`, `oiled`, `bleeding`, `grievous_wound`, `shocked`, `silenced`, `stunned`, `poisoned`, `webbed`, `well_fed`, `warmed`, `refreshed`, `hasted`, `fortified`).
- [ ] Retire the 3 duplicate GDScript buff dictionaries in the same change.
- [ ] Wire `seasonal_weather_and_hazards.rs` into the unified chemistry loop.
- [ ] Implement entity x channel polymorphic routing (`on_consume`, `on_contact`, `on_hit`, `on_tick`, `on_wear`).
- [ ] Implement context-aware `(StateTag x MatterClass x HostArchetype)` VFX via the `CombatVfxActors` MultiMesh pool and `voxel_atlas.gdshader` (`frost_01`, `slime_01`, `char_01`, `heat_glow_01`, `durability_wear_01`), plus diegetic player screen-edge hints and a clean icon HUD buff strip.

### Stage 5: `WP-MATTER` (Scheduled, Built on Stage 4)

Composable Vessel and Matter Fill Spine (`SeedVesselFillSpine`) across all 7 empty-shell container classes:

1. Beverages + foam + garnishes
2. Alchemy / dyes / ink
3. Civic water basins + petals / lanterns
4. Cooking / forges / molten crucibles
5. Granular bulk sacks / crates / chests
6. Botanical planters
7. Oil / wax lamps

- [ ] Author data-driven registries: `data/matter/matter_materials.v1.json` and `data/matter/vessel_recipes.v1.json`.
- [ ] Build the single shared `seed_matter_surface.gdshader`.
- [ ] Implement 3-tier RTX 4060 LOD buoyancy and rim-mount garnish binding reusing `fluidContainers`, `AtomicSpec`, `FluidInteraction`, `BuoyantBody`, and `FluidMpmController`.

---

## 3. Core JS / Astra Deferred Items

Migrated from the archived `docs/NEXT_ASTRA_REVIEW_TODO.md` Wave 4 carry-over (Core JS ownership per `CLAUDE.md` Section 1):

- [ ] **Family Catalog Registration (`crow`, `wind_sprite`)**: Add `crow` (`cfam_crow_base`) and `wind_sprite` (`cfam_wind_sprite_base`) cards to `ExpansionFamilies` / `src/ai/ecology/FamilyCatalog.js` (including `speciesId`, ecology, and look tables), then remove them from `FAMILY_CARDS_PENDING_ASTRA` and `PENDING_FAMILY_IDS` in `tests/turn21-expansion-*.test.js`.
- [ ] **`Compound` Pupil Shape Decision**: Decide whether to promote `pupilShape: 'Compound'` (used on 20 arthropod species / 40 Option B eye sockets) as the 5th canonical pupil shape across `PUPIL_SHAPES`, Skill 11 Section 4.3, and Godot `facial_channels.gd`.
- [ ] **Humanoid `attack_scale_overflow` Normalization**: Fix upright biped lunge normalization for 18 humanoid/hero bodies (`c2_rc_race_*`, `hero_body_*`) in `CreatureActions.js` and `check-motion-quality` (`kin.lungeFrac * L` relative to upright torso length).

---

## 4. Visual Worldcraft Polish Backlog

Tracked transparently for upcoming worldcraft passes:

- [ ] **Acropolis Outer Terrace & Courtyard Density**: Increase enclosure and architectural fill density on the outer right terrace (visible on Shot 04).
- [ ] **Slim Stone-Only Mid-Stream Bridge Pier**: Author a dedicated slim stone-only mid-stream pier GLB for steel truss bridges (replacing the wide green-moss flange on `c10_run_ancient_aqueduct_pier` in Shot 02) and add extra foreground bridgehead verge shrubs and rocks.
- [ ] **Deferred Legacy Creature Rework**: Rework `CR-05..06` (28 legacy dragons and whales).
- [ ] **Global Literary Renaming & Terminology Unification**: Replace all provisional game, city, region, and asset display names through the single display-name dictionary.

---

## 5. Cloud Whiteboard Production Queue Summary

Active and queued asset production streams managed via Google Drive `BOARD_STATE.json`:

- **Architectural, Interior, Terrain & Facade Streams**: `I6-W02..W14`, `INT-D/A/M/FP`, `TER-M`, `EXT-M`, `FLR-U`, `MOD-*` (640 modular snap-kits), `FAC-S01..10`.
- **`MAT-G01`**: Reusable micro-voxel garnishes and floaters feeding Stage 5 (`WP-MATTER`).
- **`COMMON-01..10`**: 250-350 everyday, rough, and starter items (humble food, waterskins, wooden/iron starter weapons and shields, coarse linen clothes, cloth/straw/clog/worn footwear, everyday tools, and rural clutter).
- **Micro-Batch Deep Polish**: Creature and garment deep polish waves governed by `data/asset_standards/deep_polish_waves_v1.json`.

---

## 6. Release & Integration Verification Checklist

Run before integrating any stage or cross-engine milestone into `main`:

- [ ] `npm run eng:ssot-governance -- --strict` (mirror parity, no `ParticleProcessMaterial`, hygiene)
- [ ] `node scripts/engineering/check-worldgen-spines.mjs --strict` (`S1-S11 == 0`)
- [ ] `node scripts/engineering/check-copy-and-ip.mjs --strict` (copy and IP hygiene)
- [ ] Live SceneTree census via `godot --headless` running `headless_spine_census.gd`
- [ ] Headless boot and frame-budget gate via `godot --headless` running `headless_boot_perf_budget.gd`
- [ ] `cargo test --workspace` (Rust `seed_core` and `seed_gdext` unit/integration tests)
- [ ] RTX 4060 desktop capture verification (1080p/1440p 60+ FPS, VRAM within 8 GB budget, clean unobstructed headless cameras)
