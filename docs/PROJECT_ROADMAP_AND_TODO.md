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
- **Horizon & Cloud Harvest Milestone (`3d9c9a15`, `9eafb6e3`) (DONE)**:
  - Sculpted 5-capital outer-ring silhouettes and fixed `ForestBeltCanopyClusters` CW winding and voxel crowns in `horizon.gd` (`3d9c9a15`), eliminating distant flat grey mesa drums and dark vertical forest pillar-LOD artifacts.
  - Harvested 6 QA-PASS cloud waves (`I6-W02`, `I6-W11`, `I6-W12`, `I6-W13`, `COMMON-01`, `COMMON-03`; 361 assets, 364 files) onto `main` (`9eafb6e3`).
- **Grand 5-Orchestrator Domain Integration (`WP-GRAND-5ORCH-INTEGRATE`) (DONE)**:
  - **Orchestrator #1 (`WP-TEMPLATE-BLOCKS-5CAPITALS`)**: Composed all 5 capitals (`greyharbor`, `copperanvil`, `morningstar`, `emeraldbough`, `ironthorn`) and procedural rural settlements from road-aligned enclosed block templates (`data/worldgen/urban_block_templates.v1.json` mirrored to `godot/data/worldgen/`), verified via Round-3 independent Visual QA sweep (`APPROVED_FOR_USER`) and `headless_spine_block_templates.gd`.
  - **Orchestrator #2 (`ORCH-LAYOUT-TAXONOMY-EXPANSION`)**: Added 144 multi-dimensional settlement layout variants (`settlement_layout_variants.v1.json`) and 27 monster lair variants across 9 factions (`monster_lair_templates.v1.json`) in `SeedLayoutTemplateLibrary`, mirrored to `godot/data/worldgen/`, registered in `worldgen_spine_ownership.json`, and live-wired into `seed_wilderness_composition.gd` (`camp_lair_plan` / `monster_camp`) and `seed_terrace_plan.gd`, verified by `headless_spine_layout_variants.gd` and Rust `seed_core::settlements::catalog`.
  - **Orchestrator #3 (`ORCH-UI-UNIFICATION`)**: Unified 15/15 Godot player/HUD/menu interfaces and Showcase UI (`freeport_player_theme.gd`, `liquidGlass.css`, `showcaseShared.css`) under a single cohesive liquid-glass presentation language, verified by `headless_spine_ui_audit.gd` and Node UI tests.
  - **Orchestrator #4 (`ORCH-CHARACTER-SINGLE-V7-UNIFICATION`)**: Unified player customizer, wardrobe, 1P sync, save/replication, studio stage, and NPC appearance onto 100% single V7 Option-3 character standard with LIFO undo/redo, verified by `headless_spine_single_v7_character.gd`.
  - **Orchestrator #5 (`ORCH-GAMEPLAY-LOOP-CLOSURE`)**: Closed 3 end-to-end RPG gameplay loops across combat/ecology, crafting/repair/regional trade economy, and society dialogue/dungeon delve progression, verified by `headless_spine_gameplay_closure.gd`.
- **Windows 11 + RTX 4060 P0/P1 Remediation Wave (`WP-RTX4060-1..6` + `WP-RTX4060-INTEGRATE`) (DONE)**:
  - **`WP-RTX4060-1` (Vulkan `FOG =` Purge & Windows Compat)**: Purged conditional `FOG =` writes across all 7 default spatial shaders (`voxel_atlas`, `seed_distant_relief`, `seed_water_surface`, `seed_water_surface_fast`, `river_surface`, `seed_waterfall_volume`, `seed_surface`) and 2 `horizon.gd` fallbacks (eliminating 8%–73% Vulkan `RGB(0,0,0)` blackness while restoring native `WorldEnvironment` fog); eliminated runtime `RenderingServer.global_shader_parameter_get()` sync stalls and 27 MB log storms; lifted clear dusk solar elevation; fixed 6 hardcoded `/tmp/` paths for Windows; hardened `scripts/visual/verify-desktop.ps1` (`--rendering-driver vulkan --render-thread safe`, borderless 1920x1080); added `headless_rtx4060_vulkan_shader_hygiene.gd` (62/62 PASS).
  - **`WP-RTX4060-2` (OOM Fix, Godot 4.7 BC7 Loader & Boot Slicing)**: Serialized/chunked `LiveUrbanStreetRelief` (eliminating 9-thread OOM `Signal 11` crashes and 11.7 GB Commit); fixed commercial street `live_market_east_avenue` alignment & terrace lock; activated Godot 4.7 `path.bptc=` / `path.s3tc=` BC7 VRAM texture loading with Priority-0 pre-embed resolution, NTFS lookup caching, and tighter RTX 4060 LRU caps; sliced progressive boot frames; wired static exit leak releases across world subsystems (`headless_perf_vram_lru`: 120/120 PASS).
  - **`WP-RTX4060-3` (Stream Deadlock Break & Cross-LOD Stitching)**: Broke the 180-frame `THROTTLE_HARD` `ready_to_commit=15` streaming deadlock, added 3-queue teleport pruning and `_inflight_by_tile` leak purge, and implemented real `_compute_v5_neighbor_lods` sync/urgent cross-LOD border stitching (`headless_rtx4060_stream_convergence`: 102/102 PASS).
  - **`WP-RTX4060-4` (RTX 4060 1080p60 High Tier, Triangle/Shadow Culling & Tree LOD2)**: Added `seed_district_streamer_v2.gd` dirty-gating; tuned High tier to RTX 4060 1080p60 budget (`2048` 2-split `135m` shadows, `1024` positional atlas, `fixture_shadow_lights_max=2`, half-res contact SSAO `0.55m`, SSIL OFF on High / ON on Ultra, SSR 28 steps, VolFog `128m/28/[64,64,64]`, 8x aniso); tightened triangle & shadow culling (`outskirts_waystation` 24.16M tris remediation) and `MM_Backdrop_*` LOD1 deduplication; replaced mid-distance dark vertical tree pillars with stepped voxel tree crowns (visually re-verified on `07`/`08`); added `SeedHabitatRenderer.clear_static_cache()`.
  - **`WP-RTX4060-5` (Clouds, Dusk Fixtures & Camera NPC LOD)**: Fixed `SunshineCloudsCompute.glsl` overcast red-brown/darkness and noon blow-out with daylight-gated night floor and High step budget `52/7/12`; wired `v6_prepared` streetlamp registration and fixture telemetry aliases; locked explicit lighting presets in capture; switched NPC LOD & fixture anchor to live `Camera3D` with teleport hydrator LRU trim.
  - **`WP-RTX4060-6` (Watertight Ramp Geometry & Dry Harbor Quay Stone)**: Built watertight steep stepped risers with outward normals, ear-clipped plaza-road triangulation, stair/ramp bollard exclusion, `commit_mesh` array-length guard, and weathered dark harbor quay stone with dry specular clamp (`v5_masterplan/headless_v6_street_relief`: 426/426 PASS).
  - **Cross-Package Alignment & Full Serial Verification**: Synced `SeedFixtureLighting.TIER_POLICY["High"]["shadow_cap"] = 2` with strict 4-tier `SeedQualityProfile` parity (`headless_perf_quality_tiers`: 148/148 PASS), aligned lighting suites (`headless_m1_lighting_profile`: 779/779, `headless_v06_lighting`: 656/656, `headless_v5_14_lighting_env`: 216/216, `headless_m1_fixture_weather`: 206/206), added post-mount `v6` cache compaction + pre-dresser hydrator bounds (`headless_boot_perf_budget` solo: 58/58 PASS, `interactive_ms=3037.2`, `convergence_ms=21033.8`, `sync_boot_ms=16876.7`, `peak_static_mb=3367.2 MB`, `orphan_delta=0`).
- **Catalog Wiring (`COMMON-01`/`COMMON-03`), `CR-01..04` Compare Staging & Showcase Gen 59 (`WP-CATALOG-COMMON-WIRING` + `WP-CR0104-COMPARE-STAGE` + `WP-CATALOG-CR0104-GEN59-DEPLOY`) (DONE)**:
  - Registered +60 `COMMON-01` & `COMMON-03` everyday staples and starter melee weapons across `manifest.json`, `full_catalog_registry.json`, `world_asset_pool_v1.json`, `world_tag_reviews.v1.json`, `armory_v1.json`, `prop_surface_index.json`, `vessel_recipes.v1.json`, and `content_manifest.v1.json` (333 packs, 4,150 live assets, 3,134 Tier-1 catalog, 354 armory, 0 stale `descriptorMetrics`), and incrementally baked all 60 desktop GLBs into `godot/assets/catalog/` (`3,134/3,134` 5-stage 100% coverage, `2,909/2,909` `world_glb`).
  - Staged all 60/60 rebuilt `CR-01..04` creatures in Showcase side-by-side compare mode (`?compare60=1`) with 19/19 bare-back decoupled mount saddle guards and synchronized dual-rig playback.
  - Deployed **Showcase Gen 59** (`origin/gh-pages@459953c4`) with `carry-forward-pages-assets.mjs --keep 2` (443 chunks carried, 224 expired, 333/333 packs & 4,150 assets indexed, 60/60 CR shadow chunks bundled, 8/8 `showcase-all-packs-load` PASS):
    - Portal: `https://zhan9yx.github.io/chronicles-of-the-cinder-crown/`
    - 60-Pair CR-01..04 Compare: `https://zhan9yx.github.io/chronicles-of-the-cinder-crown/asset-viewer.html?compare60=1`
- **Wave Alpha 6-Orchestrator Worldcraft, Living World & Governance Integration (`WP-ALPHA-INTEGRATE-AND-GOVERN`) (DONE)**:
  - **Priority Order Locked (Non-Stop Continuous Multi-Wave Cadence)**: Top-3 execution focus locked to (1) **Visual Craft**, (2) **RTX 4060 Perf**, and (3) **4-Pillar Living World Ecology**; detailed BG3 x MMO XP/balance numbers remain decoupled and frozen behind the extensible `SeedRpgProgressionV2` contract.
  - **`ORCH-ALPHA-1` (Wilderness Micro-Voxel Craft)**: Micro-voxel grass/terrain anti-tiling, slope contour-dash removal, wheel-rut country roads, 12-biome clustered scatter, and `round4-cpu.cpp` parity (`headless_alpha1_wilderness_microvoxel_craft.gd`).
  - **`ORCH-ALPHA-2` (Live 144 Settlements & 27 Monster Lairs)**: Activated all 144 settlement variants + 27 9-faction monster lairs + anchored town gates + BotW roadside exploration landmarks + variant courtyard focal props (`headless_alpha2_live_settlements_and_lairs.gd`).
  - **`ORCH-ALPHA-3` (Micro-Voxel PBR Contrast & 6-State Atmospheric Lighting)**: Cavity AO and roughness contrast in `voxel_atlas.gdshader` with >65m ALU gating, smooth 24h lighting transitions and dawn mist taper (`headless_alpha3_lighting_atmosphere_pbr.gd`).
  - **`ORCH-ALPHA-4` (Living 9/9 Ecological Guilds & Anti-Jitter Creature Motion)**: Activated all 9/9 ecological guilds, fixed 60Hz animation/flee steering jitter, and enforced event-edge hit-react/attack cue restarts (`headless_alpha4_living_ecology_and_motion.gd`).
  - **`ORCH-ALPHA-5` (24h Living Towns, Schedules & V7 Crowd Diversity)**: 24h resident schedules, rain shelter & pooled-rig hood reset, disturbance flee hysteresis, 100% unique plaza V7 outfits, and live combat/fire disturbance wiring via `WorldSocietyService.notify_world_disturbance` (`headless_alpha5_living_towns_and_schedules.gd`).
  - **`ORCH-ALPHA-6` (Single-Spine BotW Chemistry & BG3 x MMO Progression Contract)**: Consolidated BotW environmental chemistry (fire front, frost freeze, shock conduction, thermal updrafts) onto `SeedDestructionFireRuntime` + Rust `chemistry/fire_front/surface_state` + live `cast_ice_spell -> apply_frost_stimulus` wiring + thin vessel-fire bridge, and consolidated the extensible BG3 x MMO contract onto `SeedRpgProgressionV2` (`headless_alpha6_botw_chemistry_and_contract.gd`).
  - **Mechanical Anti-Duplication Capability Index & Reachability Ratchet**: Added `scripts/engineering/build-capability-index.mjs` (`--write`, `--check`, `--query`) generating deterministic `docs/architecture_research/capability_index.json` + `capability_index_orphan_baseline.json` and wired directly into `npm run eng:ssot-governance -- --strict` (`0` new `ORPHAN` `.gd` scripts).
- **Autonomous Cloud Repo Continuation Waves `C1..C11` + Mac Rounds 1–3 Render QA Convergence (`APPROVED_FOR_USER`)**:
  - **`Wave C1` (`d37ec840`)**: `ORCH-EPSILON-3` & `ORCH-ETA-5` merged & hardened (`npc_impostor_batch.gd` CW winding, `diorama_clearings` hook).
  - **`Wave C2` (`742b0f4a`)**: 9 broken nature sidecars repaired (`--strict-materials` 9/9, `3,575/3,575` tags/semantics) & 5 scatter pools restored.
  - **`Wave C3` (`814f4240`)**: `168` settlement layouts, `36` 9-faction lairs synced to Rust `catalog.rs`, `sunstone_steppe` observatory ban, `lair_hearth_` unbind, +765 props across 4 non-Greyharbor capitals.
  - **`Wave C4` (`7a63b812`)**: `bake-catalog.mjs` Tier-1 scope (`m1-world-coverage` 5/5), `headless_spine_lighting_craft` (130/130 Mac-verified), `wp_terrain_streamer_check` 8-biome, 147/147 Rust test binaries audited (1,107 pass, 1 platform-`libm` bisected to `a9e914d6`), 4 Showcase Gen 61 `descriptorMetrics.json` restamped.
  - **`Wave C4-QA1` (`8af0d792`)**: All 6 P0 + 5 P1 Mac Round-1 Render QA defects remediated (`ad619b52`).
  - **`Wave C5` (`29fc8708`)**: 147 pure-human `V7-PRESET-01..04` + `COMMON-14` wired (`allowed_races: ["human"]`), Rust `repair_equipment` end-to-end sync + 9/9 `status.rs` tests + 63 vessel recipes + UI monospace cleanup, 60 modular snap-kits (294 pieces, 28/28 SSOT mirrors) + `bld_univ_slim_stone_bridge_pier` wired, + `P1-6` fallback parity (Mac live Godot `7/7 PASS, 1,104/1,104 checks`).
  - **`Wave C6` (`2dad22be`)**: 25 `profession_overlays`, 25 `stat_profiles` (`SeedRpgProgressionV2` contract hooks), and 9-faction `hostile_mob_profiles` (`creature_bespoke` non-V7 enforced) populated & wired; legacy semantics/capital-registry/biome-rules drift reconciled.
  - **`Wave C7` (`a5ecd07e`)**: Fixed 5 inside-out surface winding bugs across `seed_regional_stream.gd`, `cfam_harpy_elite` `posed_joint_split_gap` (`turn21-expansion-*` **33/33 PASS**), `bathhouse_courtyard` prop placement rules (`0` errors, Rust `16/16 PASS`), and tokenized **164** world/place/faction/role/kit display names (**75** `provisional: true`) in `data/asset_standards/canonical_naming.v1.json` (Mac live Godot `4/4 PASS`).
  - **`Wave C8-QA2` (`f68b717f`)**: Remediated all 3 P0 + 5 P1 Mac Round-2 Render QA defects (`7ad383fc`/`e5ff1fca`) + sculpted `megacity_hlod.gd` Ironvein volcanic canyon mesas & junipers -> **Mac Round 3 (`791cb2e5`) `APPROVED_FOR_USER` (`11/11` headless PASS, `0` warnings/errors, `4 PASS / 6 MINOR / 0 FAIL`, `0` P0 blockers)**.
  - **`Wave C9` (`53da0903`)**: Fixed cross-platform `compile-studio-parts.mjs --check` & `species-sculpt-split-parity` (**74/74 PASS**), turned `npm run eng:architecture` green (**10/10 `BASELINE`, EXIT 0**), and fixed **178** inside-out triangles + 11 `.normalized()` guards across `v5_plaza_runtime.gd`, `seed_shoreline_mesh.gd`, `v5_capital_masterplan_hydrator.gd`, and `v6_street_relief_builder.gd`.
  - **`Wave C10` (`b2765a4f`)**: Rescued **1,473** inside-out triangles across all 10 Grand Flagship Halls (`seed_grand_flagship_halls.gd`), all 6 interior shell topologies (`seed_interior_shell_kit.gd`, + shoelace concave walls), and waterfalls (`seed_local_geometry.gd`); fixed `wicket_payout_shutter` kinetic buffer, `la02_morningstar_auction_hall` floors, aqueduct material allowlists, and reconciled 66/66 Node tests.
  - **`Wave C11`**: Resolved all 4 Mac Round-3 optional visual polish items (`MB-03` Mistfen crops, `DIO-04` shoreline trees, `MB-06` upright street NPCs, `DIO-03`/`MB-02` terracotta flume & badlands edge); fixed engine-wide mixed `buffers+children` kinetic hydration across `InteriorFurnishingAndFurnitureInteraction.js` & `PackWorldHydrator.js` (unblocking 22+ kinetic furniture/civic assets, `tests/kinetic-mixed-children-hydration.test.js`); rescued 100% inside-out dungeon delve boxes (`seed_dungeon_delve_runtime.gd`) & hydromill limbs (completing mathematical winding audit of all 17 procedural Godot mesh builders); fixed all **50** failing catalog `roomKit` blueprints (**408/408 PASS**, `tests/roomkit-global-catalog-compile.test.js`).

---

## 2. Active Queue & Next-Stage Roadmap

### Active Worldcraft, Showcase & Hardware Verification Workstreams (Open Backlog)

- [x] **`COMMON-01` / `COMMON-03` Catalog & GLB Registration + Showcase Gen 59**: Registered +60 `COMMON-01` and `COMMON-03` everyday/starter items (333 packs / 4,150 live assets / 3,134 Tier-1 catalog / 354 armory), incrementally baked all 60 desktop GLBs, and published Showcase Gen 59 (`origin/gh-pages@459953c4`).
- [x] **`CR-01..04` Showcase Compare & Saddle Strip**: Staged all 60/60 rebuilt `CR-01..04` creatures in Showcase `?compare60=1` with 19/19 bare-back decoupled mount saddle guards (`https://zhan9yx.github.io/chronicles-of-the-cinder-crown/asset-viewer.html?compare60=1`).
- [ ] **Incoming RTX 4060 Real-GPU Re-Test & Benchmark Sign-Off**: Pull post-`WP-RTX4060-1..6` `main` on Windows 11 + RTX 4060 and verify 12-camera native 1080p High acceptance (`exact_rgb0_pct < 1%`, `stream_timed_out=false`, CPU/GPU `<= 16.67 ms`, Commit `<= 6.5 GB`, VRAM `<= 4.5 GB`, 0 crashes, `6/6` perf gates PASS).
- [ ] **Cloud Whiteboard Harvest (Remaining Active Waves)**: Harvest, validate, and integrate upcoming cloud whiteboard batches across `MAT-G01` garnishes, `COMMON-02/04..10` everyday/starter items, remaining `MOD-*` modular snap-kits, and `I6`/`INT`/`TER`/`EXT`/`FLR`/`FAC` architecture streams into canonical catalog pools, runtime packs, and vessel recipes (`Wave C5` landed `V7-PRESET-01..04`, `COMMON-14`, 60 modular snap-kits / 294 pieces, and 63 vessel recipes).

### Next Gameplay & World Life Extensions (Hooked onto Live Spines)

- [x] **NPC Profession Overlays & Stat Profiles (`Wave C6`)**: Populated gameplay equipment overlays and stat tables on top of `profession_overlays` and `stat_profiles` (`SeedRpgProgressionV2` contract hooks) in `data/characters/npc_demographic_rules.v1.json` and `NpcPopulationRegistry`.
- [x] **Hostile Humanoid & Monster Variants (`Wave C6`)**: Wired 9-faction `hostile_mob_profiles` (`creature_bespoke` non-V7 enforced) into camp/lair encounters (`CampLair` enclosures + `SeedNpcEcologyRuntime` collective camp AI).

---

## 3. Core JS / Astra Deferred Items

Migrated from the archived `docs/NEXT_ASTRA_REVIEW_TODO.md` Wave 4 carry-over (Core JS ownership per `CLAUDE.md` Section 1):

- [x] **Family Catalog Registration (`crow`, `wind_sprite`)**: Registered in `src/ai/ecology/families/ExpansionFamilies.js` (`crow` L530, `wind_sprite` L1309) with `PENDING_FAMILY_IDS = Object.freeze([])` in `tests/turn21-expansion-admission.test.js:74` and zero `FAMILY_CARDS_PENDING_ASTRA` entries remaining in `src/` or `tests/`. Verified **33/33 PASS** across all `tests/turn21-expansion-*.test.js` after `Wave C7` fixed the 3 pre-existing admission failures (`bucket1CloudRepoDelegate.js` reference preservation, Test 6 live counts `348/4591`, and `cfam_harpy_elite` `posed_joint_split_gap` `P0_BLOCKER`).
- [ ] **`Compound` Pupil Shape Decision**: Open product/spec decision (read-only audit, unchanged). Runtime code already implements `Compound` as the 5th shape (ID `4`) in `src/dev/showcase/turn24/turn24CueSpecs.js:16-22` (+ `turn24StabilizerAndEyes.js`) and `godot/scripts/facial_channels.gd:25-39` (`normalize_pupil_shape` maps `"compound"`/`"ommatidia"` -> `"Compound"`). `src/avatar/raceFacialExpressionData.js:348-353` stays on 4 snake_case humanoid shapes (`round_voxel`, `vertical_slit`, `amber_horizontal`, `luminous_solid`). Canonical docs still specify 4 shapes (`docs/voxel_v3_skills/11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md:714,729` and `docs/voxel_v3_skills/17_CREATURE_FAMILIES_AND_VARIANTS.md:107`); updating those specs awaits explicit approval.
- [x] **Humanoid `attack_scale_overflow` Normalization**: Already resolved via upright biped `lungeRefM = Math.max(lengthM, 0.45 * heightM)` (`archetype === 'biped' && heightM / lengthM > 1.8`) in `src/core/creature_motion/CreatureActions.js:1843-1849` and `scripts/engineering/check-motion-quality.mjs:884-888`. Verified: `check-motion-quality.mjs --self-check` (`6/6` PASS), `--entry hero_body_{petite_088,standard_100,stout_114}` (`3/3` clean, `0` issues, `maxAttackLungeFrac: 0`), `c2_rc_race_*` (17/17 skipped at LOD0/LOD1 as Wave 7 modular preview bodies), and `node --test tests/seed-w500a.test.js` (`5/5` PASS: all 18 humanoid IDs pass modular 25-bone bind checks and articulated W500A rig `attack_scale_overflow == 0`, quadruped `deer` metric unchanged).

---

## 4. Visual Worldcraft Polish Backlog

Tracked transparently for upcoming worldcraft passes:

- [ ] **Acropolis Outer Terrace Fine Dressing**: Further enrich micro-props and courtyard gardens around the newly mounted oriented walled compounds on Greyharbor's outer terraces.
- [x] **Slim Stone-Only Mid-Stream Bridge Pier (`Wave C5`)**: Wired dedicated `bld_univ_slim_stone_bridge_pier` (`2x4x5.25m`, `world_glb` baked) across `data/worldgen/modular_snap_kits.v1.json`, `data/worldgen/span_catalog.v1.json`, `godot/scripts/seed_modular_span_assembler.gd:30`, `scripts/engineering/measure-span-catalog.mjs`, and `godot/tests/headless_modular_span_assembler.gd:305,310` (`29fc8708`). Optional extra foreground bridgehead verge shrubs and rocks remain polish.
- [ ] **Deferred Legacy Creature Rework**: Rework `CR-05..06` (28 legacy dragons and whales).
- [ ] **Global Literary Renaming & Terminology Unification**: Replace all provisional game, city, region, and asset display names through the single display-name dictionary (`Wave C7` tokenized **164** world/place/faction/role/kit entries including **75** `provisional: true` proper names in `data/asset_standards/canonical_naming.v1.json`, guarded by `tests/canonical-naming-coverage.test.js`).

---

## 5. Cloud Whiteboard Production Queue Summary

Active and queued asset production streams managed via Google Drive `BOARD_STATE.json`:

- **Architectural, Interior, Terrain & Facade Streams**: `I6-W02..W14`, `INT-D/A/M/FP`, `TER-M`, `EXT-M`, `FLR-U`, `MOD-*` (640 modular snap-kits), `FAC-S01..10`.
- **`MAT-G01`**: Reusable micro-voxel garnishes and floaters feeding `SeedVesselFillSpine` (`WP-MATTER`).
- **`COMMON-01..14`**: 250-350+ everyday, rough, and starter items (humble food, waterskins, wooden/iron starter weapons and shields, coarse linen clothes, cloth/straw/clog/worn footwear, everyday tools, and rural clutter).
- **`V7-PRESET-*` (Pure Human/NPC Only)**: Pure standard human and town-civilian hair, face, eye, brow, nose, and mouth presets for the V7 Option-3 Player/NPC rig (demihuman or monstrous items are strictly excluded).
- **`V7-HUM-01..05` (`REJECTED / DO NOT MERGE`) & `V7-HUM-06` (`CANCELLED`)**: User explicitly rejected demihumans converted onto the V7 Option-3 Player/NPC human rig. Never merge, harvest, or QA `V7-HUM-01..05`, and do not build `V7-HUM-06`. All demihumans, beastkin, draconic, reptilian, greenskin, giantkin, fey, undead, fiend, and monstrous humanoids (werewolves, gnolls, satyrs, centaurs, minotaurs, beastkin, goblins, hobgoblins, bugbears, orcs, kobolds, trolls, ogres, giants, dragonborn, lizardfolk, naga, merfolk, witches/hags, dryads, fae, demons/devils, undead, golems/elementals) remain on bespoke species-authentic creature anatomy and rigs.
- **Micro-Batch Deep Polish**: Creature and garment deep polish waves governed by `data/asset_standards/deep_polish_waves_v1.json`.

---

## 6. Release & Integration Verification Checklist

Run before integrating any stage or cross-engine milestone into `main`:

- [x] `npm run eng:ssot-governance -- --strict` (28/28 mirror parity, 0 `ParticleProcessMaterial`, `S1-S11 == 0`, capability index fresh + `0` new `ORPHAN` `.gd` scripts, hygiene)
- [x] `node scripts/engineering/check-worldgen-spines.mjs --strict` (`total_violations=0`, 12/12 self-tests)
- [x] `npm run eng:world-tags -- --strict` (3,575/3,575 reviewed, `watchtowerGuardOk=true`, 0 errors)
- [x] `node scripts/engineering/check-world-semantics.mjs --strict` (3,575/3,575 scanned, 0 violations)
- [x] `node scripts/engineering/check-copy-and-ip.mjs --strict` (0 errors)
- [x] `node scripts/engineering/check-capital-masterplan.mjs` (0 errors, 0 warnings)
- [x] Live SceneTree census via `godot --headless` running `headless_spine_census.gd` (`orphan_delta=0`)
- [x] Headless solo boot and frame-budget gate via `godot --headless` running `headless_boot_perf_budget.gd` (`orphan_delta=0`)
- [x] `cargo build --release -p seed_gdext && cargo test --workspace` (Wave C4 audited 147/147 Rust test binaries: 1,107 pass, 1 platform-`libm` diff bisected to `a9e914d6`)
- [x] Closed-loop independent Visual QA subagent review across randomized multi-location viewpoints (5 capitals + procedural towns/villages + merged horizon verification on `04`/`07`/`08`)
- [ ] RTX 4060 desktop capture verification (1080p/1440p 60+ FPS, VRAM within 8 GB budget, native GPU desktop pass)
