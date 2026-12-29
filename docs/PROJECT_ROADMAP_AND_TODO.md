# Project Roadmap, Active TODO & Verification Checklist

Single authoritative living roadmap and active engineering checklist for the Godot 4.7 + Rust (`seed_core` / `seed_gdext`) + neutral asset factory codebase. Supersedes `docs/NEXT_ASTRA_REVIEW_TODO.md`.

For permanent engineering rules, see [`CLAUDE.md`](../CLAUDE.md). For orchestration and model routing, see [`AGENTS.md`](../AGENTS.md). For canonical SSOT modules, see [`docs/REUSE_AND_SSOT_REGISTRY.md`](REUSE_AND_SSOT_REGISTRY.md).

---

## 1. Completed Baseline & Mega-Wave Single-Spine Integration

- **Single-Spine Worldgen Consolidation (`WP-0`, `WP-A1..A8`, `WP-B`)**:
  - Strict blocking spine gate `S1-S11 == 0` (`check-worldgen-spines.mjs --strict`, `12/12` self-tests).
  - Live SceneTree reachability census (`headless_spine_census.gd`) wired against `seed_world_main.gd`.
  - PEEPER P0 + P1 foundation, Nyquist water, sculpted unbounded bridges, Rust terraced villages, 5-capital terrace infill, and multi-level precinct compounds.
- **`WP-PERF-4060` (DONE, 5/5 Perf Spines + Boot Integration)**:
  - `WP-PERF-1`: Shader LOD and lean water shader variant (`headless_perf_shader_lod`: 125/125, `orphan_delta=0`).
  - `WP-PERF-2`: Quality tiers, shadow cascade budgets, cloud budgets, and flagship light pooling (`headless_perf_quality_tiers`: 121/121, `orphan_delta=0`).
  - `WP-PERF-3`: BC7 VRAM texture compression and LRU VRAM byte cap (`headless_perf_vram_lru`: 111/111, `orphan_delta=0`, `render_rid_delta=0`).
  - `WP-PERF-4`: Building `ArrayOccluder3D` occlusion cores, async HLOD, and decal count cap (`headless_perf_occlusion_hlod`: 243/243, `orphan_delta=0`).
  - `WP-PERF-5`: Creature AI distance culling, society path cache, and bounded Rust thread pool (`headless_perf_cpu_threads`: 71/71, `orphan_delta=0`).
  - Solo `headless_boot_perf_budget.gd`: 58/58 PASS (`interactive_ms=3404.8`, `convergence_ms=20357.2`, `static_mb=3247.2`, `peak_static_mb=3334.7`, `orphan_delta=0`, `node_delta=0`, `nav_delta=0`).
- **`WP-TAGS-SPEC` (DONE)**:
  - Enriched all 3,074 catalog entries in `godot/data/world_asset_pool_v1.json` and `data/asset_standards/world_tag_reviews.v1.json` with `settlementTiers`, `storyBand`, `footprintClass`, `styleFamily`, and `compoundRole`, parsed and validated by both JS (`eng:world-tags --strict`: 3074/3074, `watchtowerGuardOk=true`, 0 errors) and Rust (`seed_core::world_assets::WorldTags`).
  - Directly live-consumed by `seed_wilderness_composition.gd` and `seed_regional_stream.gd` Spec-First settlement filters.
- **`WP-URBAN-SETTLEMENT-V2` (DONE)**:
  - Zero road-vs-circular-plaza penetration (`V6StreetReliefBuilder`: `acropolis_intrusions=0`, `any_plaza_intrusions=0`, `clipped_quads=74`, `throat_fillets=3`), human-scale carriageway narrowing with widened pedestrian sidewalks.
  - Road-tangent-aligned walled compounds (`SeedTerracePlan`: 9 oriented compounds on Greyharbor, `max_angle_error <= 5.0 deg`, `MultiMesh` budgeted).
  - Spec-First scale-matched settlements (`town_caravan_crossing`: 9/9 rural buildings `<= 9.75m`, 14.25m stone citadel watchtower replaced with rural village hall `c7_town_guild_t1` @ 9.31m and thatch jam kitchen `c7_homeb_halfling_thatch_jam_kitchen` @ 9.69m) plus bounded `CampLair` enclosures (`<= 6.5m`).
  - Zone-aware botanical intention mask (`SeedFloraPolicy.botanical_density_multiplier`) wired into `SeedEcotoneLayout` and `SeedCityDresser`.
  - Verified by `headless_spine_urban_settlement.gd` (77/77, `orphan_delta=0`) and fresh `--strict-water` 1600x900 offline CPU PBR proof renders.
- **`WP-NPC-DEMOGRAPHICS` (DONE)**:
  - Multi-dimensional `sex x age_cohort x race` SSOT demographics (`data/characters/npc_demographic_rules.v1.json` mirrored 1:1 to `godot/data/characters/`), wired through `NpcPopulationRegistry`, `NpcPopulationRuntime`, `NpcAppearancePresenter`, and `RaceAppearanceAdapter.js` with cohort scaling, posture, elder silver hair, and 0 forbidden cross-dimension combos.
  - Verified by `headless_spine_npc_demographics.gd` (114/114, `orphan_delta=0`) and `npc_appearance_v2.gd` (90/90 including all Rust `SeedSubsystemHub` fit checks, `orphan_delta=0`).
  - Reserved future hooks present in SSOT and SoA columns: `profession_overlays`, `stat_profiles`, and `hostile_mob_profiles`.
- **`WP-ECOLOGY-LIVE` (DONE)**:
  - Activated all 9/9 Living Ecosystem guilds via zero-GC `WorldPresentationService.populate_guild_stimuli` and Rust `SeedNpcAgentNode`.
  - Expanded SSOT `data/worldgen/ecology_spawn_pools.v1.json` (mirrored to `godot/data/worldgen/`) to 15 pools covering all 12 `canonicalSubBiomes` plus `postroad_verge`, `river_and_coast_water`, and `subterranean_delve`, with Relief V5 terrain grounding, nocturnal/weather weighting, and ecological respawning.
  - Verified by `headless_spine_ecology_live.gd` (164/164, `orphan_delta=0`).
- **`WP-STATUS-CHEMISTRY` (DONE)**:
  - Unified Rust-led status, ambient-relative thermal delta-T, elemental chemistry, and durability spine (`data/effects/{status_effects,chemistry_reactions,state_vfx_rules}.v1.json` mirrored to `godot/data/effects/`), retiring parallel GDScript buff dictionaries.
  - Single `SeedStatusVfxPresenter` emitting micro-voxel particles strictly via `CombatVfxActors` MultiMesh pools (0 `ParticleProcessMaterial`) and driving `voxel_atlas.gdshader` overlays (`frost_01`, `slime_01`, `char_01`, `heat_glow_01`, `durability_wear_01`).
  - Verified by `headless_spine_status_chemistry.gd` (23 statuses, 5 reactions, 33 cues, `orphan_delta=0`).
- **`WP-MATTER` (DONE)**:
  - Composable vessel and matter fill spine (`SeedVesselFillSpine`) across all 7 container-matter domains (`data/matter/{matter_materials,vessel_recipes}.v1.json` mirrored to `godot/data/matter/`), single shared `seed_matter_surface.gdshader`, 3-tier RTX 4060 LOD buoyancy, rim-mount garnishes, and mg-exact `FluidInteraction` pouring.
  - Live cross-spine Matter <-> Status Thermal delta-T bridge wired between `WorldInteractionService` (`SeedVesselFillSpine.get_thermal_vfx_signal`) and `WorldCombatService` (`SeedStatusVfxPresenter.present_vessel_thermal_signal`), verified live in `headless_spine_census.gd` (46/46, `orphan_delta=0`) and `headless_spine_matter_fill.gd` (585/585, `orphan_delta=0`).

---

## 2. Active Queue & Next-Stage Roadmap

### Active Worldcraft & Asset Harvest Workstreams (In Progress)

- [ ] **5-Capital & Procedural Block-Template Overhaul + Randomized Multi-Location Visual QA Sweep**: Compose all 5 capitals and procedural settlements from reusable, road-aligned enclosed architectural block templates (sanctuary precincts, residential courtyard compounds, commercial frontage rows, farmstead clusters, lair camps), and verify via closed-loop independent Visual QA subagent sweeps across randomized multi-location viewpoints (capitals, districts, towns, villages, roads, biomes) before user delivery.
- [ ] **Cloud Whiteboard Harvest (`I6-W07`/`I6-W08` + Latest)**: Harvest, validate, and integrate completed cloud whiteboard batches (`I6-W07`, `I6-W08`, and latest deliveries across `MAT-G01` garnishes, `COMMON-01..10` everyday/starter items, `MOD-*` modular snap-kits, and `I6`/`INT`/`TER`/`EXT`/`FLR`/`FAC` architecture streams) into canonical catalog pools, runtime packs, and vessel recipes.

### Next Gameplay & World Life Extensions (Hooked onto Live Spines)

- [ ] **NPC Profession Overlays & Stat Profiles**: Populate gameplay equipment overlays and stat tables on top of the reserved `profession_overlays` and `stat_profiles` slots in `data/characters/npc_demographic_rules.v1.json` and `NpcPopulationRegistry`.
- [ ] **Hostile Humanoid & Monster Variants**: Wire the reserved `hostile_mob_profiles` slot into camp/lair encounters (`CampLair` enclosures + `SeedNpcEcologyRuntime` collective camp AI).

---

## 3. Core JS / Astra Deferred Items

Migrated from the archived `docs/NEXT_ASTRA_REVIEW_TODO.md` Wave 4 carry-over (Core JS ownership per `CLAUDE.md` Section 1):

- [ ] **Family Catalog Registration (`crow`, `wind_sprite`)**: Add `crow` (`cfam_crow_base`) and `wind_sprite` (`cfam_wind_sprite_base`) cards to `ExpansionFamilies` / `src/ai/ecology/FamilyCatalog.js` (including `speciesId`, ecology, and look tables), then remove them from `FAMILY_CARDS_PENDING_ASTRA` and `PENDING_FAMILY_IDS` in `tests/turn21-expansion-*.test.js`.
- [ ] **`Compound` Pupil Shape Decision**: Decide whether to promote `pupilShape: 'Compound'` (used on 20 arthropod species / 40 Option B eye sockets) as the 5th canonical pupil shape across `PUPIL_SHAPES`, Skill 11 Section 4.3, and Godot `facial_channels.gd`.
- [ ] **Humanoid `attack_scale_overflow` Normalization**: Fix upright biped lunge normalization for 18 humanoid/hero bodies (`c2_rc_race_*`, `hero_body_*`) in `CreatureActions.js` and `check-motion-quality` (`kin.lungeFrac * L` relative to upright torso length).

---

## 4. Visual Worldcraft Polish Backlog

Tracked transparently for upcoming worldcraft passes:

- [ ] **Acropolis Outer Terrace Fine Dressing**: Further enrich micro-props and courtyard gardens around the newly mounted oriented walled compounds on Greyharbor's outer terraces.
- [ ] **Slim Stone-Only Mid-Stream Bridge Pier**: Author a dedicated slim stone-only mid-stream pier GLB for steel truss bridges (replacing the wide green-moss flange on `c10_run_ancient_aqueduct_pier`) and add extra foreground bridgehead verge shrubs and rocks.
- [ ] **Deferred Legacy Creature Rework**: Rework `CR-05..06` (28 legacy dragons and whales).
- [ ] **Global Literary Renaming & Terminology Unification**: Replace all provisional game, city, region, and asset display names through the single display-name dictionary.

---

## 5. Cloud Whiteboard Production Queue Summary

Active and queued asset production streams managed via Google Drive `BOARD_STATE.json`:

- **Architectural, Interior, Terrain & Facade Streams**: `I6-W02..W14`, `INT-D/A/M/FP`, `TER-M`, `EXT-M`, `FLR-U`, `MOD-*` (640 modular snap-kits), `FAC-S01..10`.
- **`MAT-G01`**: Reusable micro-voxel garnishes and floaters feeding `SeedVesselFillSpine` (`WP-MATTER`).
- **`COMMON-01..10`**: 250-350 everyday, rough, and starter items (humble food, waterskins, wooden/iron starter weapons and shields, coarse linen clothes, cloth/straw/clog/worn footwear, everyday tools, and rural clutter).
- **Micro-Batch Deep Polish**: Creature and garment deep polish waves governed by `data/asset_standards/deep_polish_waves_v1.json`.

---

## 6. Release & Integration Verification Checklist

Run before integrating any stage or cross-engine milestone into `main`:

- [x] `npm run eng:ssot-governance -- --strict` (24/24 mirror parity, 0 `ParticleProcessMaterial`, `S1-S11 == 0`, hygiene)
- [x] `node scripts/engineering/check-worldgen-spines.mjs --strict` (`total_violations=0`, 12/12 self-tests)
- [x] `npm run eng:world-tags -- --strict` (3074/3074 reviewed, `watchtowerGuardOk=true`, 0 errors)
- [x] `node scripts/engineering/check-world-semantics.mjs --strict` (3074 scanned, 0 violations)
- [x] `node scripts/engineering/check-copy-and-ip.mjs --strict` (5921 files scanned, 0 errors)
- [x] Live SceneTree census via `godot --headless` running `headless_spine_census.gd` (46/46, `orphan_delta=0`)
- [x] Headless solo boot and frame-budget gate via `godot --headless` running `headless_boot_perf_budget.gd` (58/58, `interactive_ms=3404.8`, `orphan_delta=0`)
- [x] `cargo test --workspace` (1088 passed, 0 failed, 0 warnings)
- [ ] Closed-loop independent Visual QA subagent review across randomized multi-location viewpoints (capitals, districts, towns, villages, roads, biomes)
- [ ] RTX 4060 desktop capture verification (1080p/1440p 60+ FPS, VRAM within 8 GB budget, native GPU desktop pass)
