# Runtime Architecture Boundaries and Service Contracts

- **Status**: Canonical M1-11 Contract (Frozen for M2-11 and M4-01 incremental migrations)
- **Scope**: Runtime ownership split between Rust (`rust/seed_core`, `rust/seed_gdext`) and Godot (`godot/scripts`, `godot/scenes`), frozen 7-method service lifecycle, 11 world services decomposed from `godot/scripts/seed_world_main.gd` (13,200 lines), and 8 terrain services decomposed from `godot/scripts/seed_terrain_streamer.gd` (7,032 lines).
- **Primary Blueprint Reference**: `ASTRA_FULL_DELIVERY_MASTER_BLUEPRINT.md` Section 7 (`M1-11`, `M2-11`, `M4-01`) and Section 8.

---

## 1. Authoritative Ownership Split (Rust vs. Godot)

The engine enforces a strict two-layer authority boundary:

| Concern | Authoritative Owner | Concrete Modules | Forbidden Cross-Boundary Behavior |
|---|---|---|---|
| World truth and deterministic solving | **Rust** (`rust/seed_core`, `rust/seed_gdext`) | World seed/PRNG streams, fixed-step simulation ticks, terrain heightfield/landforms/grading/relief edits, road/street/bearing collision synthesis, fluid mass conservation, fire/chemistry/destruction, combat rules/timelines, quest graph/campaign state, NPC society schedules/economy/markets, character recipe/equipment validation, save codec/migration/digest | GDScript must never invent divergent authoritative combat rolls, inventory/economy mutations, fluid conservation overrides, or shadow terrain heights when Rust authority is active |
| Scene lifecycle, input, physics presentation, rendering, and UI | **Godot** (`godot/scripts`, `godot/scenes`, `godot/shaders`) | `WorldServiceRegistry`, 11 world services, `TerrainStreamingCoordinator`, 8 terrain services, `PlayerController`, cameras, Jolt `StaticBody3D`/`CollisionShape3D` mounting, `MeshInstance3D`/`MultiMeshInstance3D` uploads, `ShaderMaterial`/lighting/atmosphere/compositor, audio cues, HUD/menus | Rust must never hold raw Godot scene-tree UI/input references or mutate `Node3D` transforms directly outside explicit GDExtension bridge packets |

### Simulation vs. Presentation Split
- **`tick_simulation(tick: int)`**: Fixed-step, deterministic simulation hook. Consumes monotonic integer `tick` only (never wall-clock `delta` or frame rate). Drives authoritative command submission, scheduled updates, demand planning, and deterministic state transitions.
- **`present(delta: float)`**: Variable-rate rendering, audio, camera, HUD, shader uniform, and budgeted GPU/scene upload hook. Must never mutate authoritative simulation state keys.

---

## 2. Frozen Service Lifecycle Contract

All world services inherit `WorldServiceBase` (`res://scripts/world_services/world_service_base.gd`), and all terrain sub-services inherit `TerrainServiceBase` (`res://scripts/terrain_services/terrain_service_base.gd`). Both enforce the exact 7-method contract:

```gdscript
func configure(context: WorldContext) -> Error
func activate() -> Error
func tick_simulation(tick: int) -> void
func present(delta: float) -> void
func capture_state() -> Dictionary
func restore_state(state: Dictionary) -> Error
func shutdown() -> void
```

### Lifecycle State Machine & Invariants
1. **Strict Phase Transitions**: `UNCONFIGURED -> CONFIGURED -> ACTIVE -> SHUTDOWN`. Calling `activate()` before `configure()` or `tick_simulation()` while not `ACTIVE` is invalid.
2. **Deterministic Initialization Order**: `WorldServiceRegistry` resolves registered services into canonical boot order (validated topologically against declared `get_dependencies()`):
   1. `world_bootstrap` (`WorldBootstrap`)
   2. `world_clock` (`WorldClockService`)
   3. `world_streaming` (`WorldStreamingService`, composes `TerrainStreamingCoordinator`)
   4. `world_character` (`WorldCharacterService`)
   5. `world_society` (`WorldSocietyService`)
   6. `world_quest` (`WorldQuestService`)
   7. `world_combat` (`WorldCombatService`)
   8. `world_interaction` (`WorldInteractionService`)
   9. `world_save` (`WorldSaveService`)
   10. `world_presentation` (`WorldPresentationService`)
   11. `world_diagnostics` (`WorldDiagnostics`)
3. **Strict Reverse-Order Shutdown**: `WorldServiceRegistry.shutdown_all()` tears down services from index `N - 1` down to `0` (`world_diagnostics` first, `world_bootstrap` last). Every service releases its tracked scene nodes via `release_owned_nodes()`, disconnects domain event subscriptions, and leaves zero orphan Godot nodes (`OBJECT_ORPHAN_NODE_COUNT` delta == 0).
4. **Single Mutable State Owner Invariant**: Every service declares `get_state_owner_keys() -> PackedStringArray`. `WorldServiceRegistry.register_service()` rejects any service attempting to claim a state key already owned by another service or by an active legacy monolith slice (`ERR_ALREADY_IN_USE`).
5. **Schema-Versioned Round-Trip & Digest Validation**: Every service emits `{ "service_id", "schema_version", "data" }` from `capture_state()`. `WorldServiceRegistry.capture_all_state()` wraps all service envelopes with `registry_schema_version` and a canonical SHA-256 `state_digest_sha256`. `restore_all_state()` validates registry schema version, canonical digest, and every per-service schema version before applying state in deterministic forward order.

---

## 3. Cross-Service Event & Context Interface

Services communicate without direct cyclic coupling through `WorldContext`:
- **Read-only service lookup**: `context.get_service(service_id)` resolves peer services through the registry without mutating peer-owned state.
- **Deterministic FIFO domain event bus**: `context.emit_domain_event(topic, payload, tick)` assigns a monotonic `event_seq`, appends to a deterministic event log, and notifies registered listeners in deterministic subscription order.
- **Cleanup guarantee**: `WorldServiceRegistry.shutdown_all()` automatically calls `context.unsubscribe_all_for(service_id)` for each service during reverse teardown.

---

## 4. The 6 Incremental Migration Rules (Astra Section 8)

Neither `godot/scripts/seed_world_main.gd` nor `godot/scripts/seed_terrain_streamer.gd` may be rewritten from scratch. Every extraction slice in `M2-11` and `M4-01` MUST obey all six rules:

1. **Establish contracts and baseline replay tests first**: Freeze typed interfaces (`world_services/**`, `terrain_services/**`) and deterministic headless replay assertions before moving behavior out of either monolith.
2. **Migrate one cohesive, single-responsibility module per step**: Extract one bounded service slice at a time with explicit `state_owner_keys` ownership transfer.
3. **Preserve existing external call entry points as transitional adapters**: Keep public methods and signals on `SeedWorldMain` and `SeedTerrainStreamer` delegating cleanly to the extracted service until all downstream callers and tests migrate.
4. **Prove dual-track replay parity before retiring each slice**: Verify that world summary digests, canonical save envelopes (`SHA-256`), scene node hierarchy/orphan counts, and deterministic PRNG/tick sequences match between legacy and extracted paths.
5. **Delete retired legacy implementation immediately after parity proof**: Remove dead code paths as soon as a slice passes parity so obsolete logic cannot drift or re-execute.
6. **Forbid duplicate mutable state ownership**: Old monolith code and new services must never own or mutate the same state variable concurrently. During migration, `WorldServiceRegistry.claim_legacy_state_keys()` / `release_legacy_state_keys()` enforces handoff atomicity.

---

## 5. `seed_world_main.gd` -> 11 World Services Ownership Map

Baseline measurement: `godot/scripts/seed_world_main.gd` contains **13,200 lines / 372 functions**.

| # | Service Class (`godot/scripts/world_services/`) | Service ID | Exclusive `state_owner_keys` | Monolith Function Clusters Mapped (`seed_world_main.gd`) | Rust Authority Counterpart | Migration Wave |
|---|---|---|---|---|---|---|
| 1 | `WorldBootstrap` (`world_bootstrap.gd`) | `world_bootstrap` | `bootstrap.generator_version`, `bootstrap.world_seed`, `bootstrap.launch_config`, `bootstrap.init_trace` | `configure_launch` (L620), `_ready` boot header resolution (L656-L734), `cleanup` orchestration (L739), `_init_authoritative_runtime` / `_open_runtime_world` (L977-L1012), `_init_world_v4_legacy_order` / `_init_world_v5_relief_frozen_order` (L1815-L2124), `_switch_world_generator_version` (L8125) | `SeedRuntimeNode`, `SeedWorldGenNode`, `world_atlas.rs` | M4-01 Slice 1 |
| 2 | `WorldClockService` (`world_clock_service.gd`) | `world_clock` | `clock.sim_tick`, `clock.world_day`, `clock.world_minutes`, `clock.paused`, `clock.time_scale` | `_process` clock advancement (L4761-L4776), `set_world_paused` (L7046), `get_sim_tick` (L8334), `_on_day_night_jump` (L9954) | `seed_session.rs` simulation tick | M4-01 Slice 1 |
| 3 | `WorldStreamingService` (`world_streaming_service.gd`) | `world_streaming` | `streaming.focus_position`, `streaming.quality_tier`, `streaming.active_district_id`, `streaming.terrain_coordinator_state` | `_init_world_and_ecology` / `_init_relief_v5_terrain_and_horizon` / `_init_track_b4_terrain_streamer` (L1725-L2425), `_init_v02_micro_landscape` / `_attach_v5_micro_landscape_dioramas` (L2538-L2724), `fast_travel_to` / `cycle_district` / `_place_player_at_district` (L6873-L6963), `set_quality_tier` (L6964), `request_visual_focus` / `pump_visual_work` (L8987-L9086), `_init_v07_prop_dresser_and_wilderness` / `update_wilderness_chunk_dressing` (L12358-L13154) | `SeedWorldGenNode`, `SeedSurfacePatchNode`, `chunk_jobs_node.rs`, `world_assets/rendezvous.rs` | M4-01 Slice 2 (uses M2-11 coordinator) |
| 4 | `WorldCharacterService` (`world_character_service.gd`) | `world_character` | `character.active_race_id`, `character.player_recipe`, `character.wardrobe_slots`, `character.active_weapon_id`, `character.loaded_zones` | Race specs & switching (L3191-L3259), `_hydrate_player_voxel_avatar` / `_init_hero_xpbd_cloth` / `_fit_starter_voxel_garments` (L3260-L3510), `_step_hero_animation_and_cloth` (L4816), Character v2 services, customizer, equipment transactions, weapon swap, perspective sync, zone lifecycle (L10005-L12246) | `character_v2/garment_fit/**`, `cloth.rs`, `CharacterBridge` | M4-01 Slice 3 |
| 5 | `WorldSocietyService` (`world_society_service.gd`) | `world_society` | `society.npc_schedules`, `society.dialogue_flags`, `society.market_prices`, `society.estate_level` | `_init_track_b8_destruction_and_economy` / `_init_track_b9_society_director` (L2466-L2519), `_build_npc_station_anchors` (L3051), `_step_society_schedules` (L5096), `open_world_station` / `execute_station_recipe` / `execute_market_trade` / `upgrade_player_estate` (L5274-L5396), `choose_society_dialogue_option` / `_handle_society_dialogue_result` (L6666-L6843) | `daily_jobs.rs`, `resident_authority.rs`, `economy.rs`, `market.rs`, `production.rs` | M4-01 Slice 4 |
| 6 | `WorldQuestService` (`world_quest_service.gd`) | `world_quest` | `quest.active_quests`, `quest.completed_quests`, `quest.mill_contract_state` | `_sync_mill_quest_entry` / `mill_accept_contract` / `mill_settle_contract` (L4649-L4711), `_complete_quest` (L9694), quest state sync inside `_on_hud_dialogue_choice` & `_refresh_hud_panels` | `quest.rs`, `quest_graph.rs`, `campaign.rs`, `quest_runtime_node.rs` | M4-01 Slice 4 |
| 7 | `WorldCombatService` (`world_combat_service.gd`) | `world_combat` | `combat.mode_turn_based`, `combat.lock_target_id`, `combat.active_buffs`, `combat.command_seq` | `_init_instant_combat_and_focus_fx` / `_step_combat_and_focus_fx` (L1533-L1724), `apply_player_buff` / `_update_environment_and_buffs` (L5397-L5540), lock-on targeting (L5541-L5663), `trigger_primary_action` / `_submit_canonical_melee_attack` / elemental spells & hits / `_apply_destruction_impact` (L5790-L6318) | `combat.rs`, `combat_rules.rs`, `combat_tactics.rs`, `action_timeline.rs`, `combat_node.rs`, `fracture.rs` | M4-01 Slice 5 |
| 8 | `WorldInteractionService` (`world_interaction_service.gd`) | `world_interaction` | `interaction.door_states`, `interaction.opened_chests`, `interaction.sluice_open`, `interaction.focused_target_id` | `_init_hydro_mill_systems` / `_spawn_interactive_hinged_door` / `_spawn_dynamic_crates` (L1058-L1532), `_attach_interactable` / `_refresh_interaction_magnet_pool` (L3818-L4085), `_step_hydro_mill_physics` / `mill_scoop_water` / `mill_pour_trough` (L4522-L4759), `_handle_interact_key` / `_on_interacted` / `_toggle_interactive_door` / `_open_interactive_chest` / `set_sluice_open` (L6319-L6872), `enter_deepwell_dungeon` / `exit_deepwell_dungeon` (L5205-L5273) | `fluid_exchange.rs`, `water_budget.rs`, `fluid_exchange_node.rs`, `terrain_edits_node.rs` | M4-01 Slice 5 |
| 9 | `WorldSaveService` (`world_save_service.gd`) | `world_save` | `save.last_save_path`, `save.last_digest_sha256`, `save.save_counter` | `quick_save` / `quick_load` (L7056-L7555), `_peek_save_header` / `_compute_canonical_save_digest` / `_validate_save_candidate` / `_replay_v5_relief_edits_clean` (L7562-L8124), `_capture_runtime_snapshot` / `_restore_runtime_snapshot` (L9632-L9657), `restore_legacy_character_save` coordination (L11131, L11780-L11975) | `save_codec.rs`, `save_migration.rs`, `world_delta.rs`, `world_checkpoint.rs`, `save_node.rs` | M4-01 Slice 6 |
| 10 | `WorldPresentationService` (`world_presentation_service.gd`) | `world_presentation` | `presentation.style_preset`, `presentation.weather_mode_id`, `presentation.camera_first_person`, `presentation.hud_visible` | `_init_atmosphere_and_vfx` / `_setup_compositor_effect` (L1013-L1185), `_sync_v5_aerial_atmosphere` / `_publish_environment_frame` / `update_fixture_viewer` (L2300-L2387), `_init_track_b6_audio_director` / `_play_sfx` (L2426, L3071), `_init_v02_water_weather_and_vessel` (L2761-L2903), `_wire_player_and_hud` / `_input` / `_handle_key_shortcut` (L4086-L4463), `_update_night_glow` / `_step_ambient_vfx` / `_step_audio_and_footsteps` (L4912-L5084), `_update_hud_live` / `_refresh_hud_panels` (L5664-L5789), v7 lighting/style presets & visual tour (L8671-L8986, L9177-L9351) | Read-only consumer of Rust environment/lighting frames | M4-01 Slice 7 |
| 11 | `WorldDiagnostics` (`world_diagnostics.gd`) | `world_diagnostics` | `diagnostics.sample_count`, `diagnostics.last_tick_observed`, `diagnostics.health_alerts` | `get_hydro_alignment_diagnostics` (L3168), `get_runtime_command_stats` / `get_runtime_status` / `get_v5_relief_status` / `get_v6_composition_status` (L8325-L8510), `get_lighting_diagnostics_v7` / `get_visual_readiness` / `audit_city_bearings_v7` / `get_v07_release_status` (L8963-L9631), `get_character_v2_production_audit` (L12189), `get_city_wilderness_richness_status` (L13154) | Read-only telemetry queries across `SeedRuntimeNode` and `SeedWorldGenNode` | M4-01 Slice 7 |

---

## 6. `seed_terrain_streamer.gd` -> `TerrainStreamingCoordinator` + 8 Terrain Services Map

Baseline measurement: `godot/scripts/seed_terrain_streamer.gd` contains **7,032 lines / 187 functions**.

```text
TerrainStreamingCoordinator (godot/scripts/terrain_services/terrain_streaming_coordinator.gd)
├── TileDemandPlanner         (tile_demand_planner.gd)
├── TileJobDispatcher         (tile_job_dispatcher.gd)
├── TileResidentCache         (tile_resident_cache.gd)
├── TerrainMeshUploader       (terrain_mesh_uploader.gd)
├── TerrainCollisionService   (terrain_collision_service.gd)
├── SurfacePatchStreamer      (surface_patch_streamer.gd   -> adapts seed_surface_patch_streamer.gd)
├── HorizonCoordinator        (horizon_coordinator.gd      -> adapts horizon.gd)
└── TerrainDiagnostics        (terrain_diagnostics.gd)
```

| # | Terrain Service Class | Service ID | Exclusive `state_owner_keys` | Monolith Function Clusters Mapped (`seed_terrain_streamer.gd`) | Main-Thread Budget & Invariant |
|---|---|---|---|---|---|
| 1 | `TileDemandPlanner` | `tile_demand_planner` | `terrain.demand.focus_tile`, `terrain.demand.quality_tier`, `terrain.demand.edit_revision`, `terrain.demand.desired_tiles` | `V5_QUALITY_CONFIGS` / `QUALITY_STREAM_RADII` (L42-L197), `update_around` ring sorting (L492-L524), `_get_v5_quality_config` / `_get_v5_immediate_offsets` / `_compute_v5_target_lod` / `_compute_v5_neighbor_lods` (L4316-L4579), `_extract_v5_hero_envelopes` / `_extract_v6_near_field_envelopes` / `_pick_next_v6_refinement_candidate` (L4390-L4534, L6927-L7017), `request_visual_focus` (L6078) | Pure deterministic O(R^2) planning; zero Godot scene mutation; identical focus+tier+revision always yields identical ordered tile demand |
| 2 | `TileJobDispatcher` | `tile_job_dispatcher` | `terrain.jobs.pending`, `terrain.jobs.in_flight`, `terrain.jobs.completed_count`, `terrain.jobs.discarded_count` | `_stream_relief_around_core` enqueue/poll loops (L3588-L3968), `_begin_v5_staging_tile` / `_pick_best_v5_staging_key` / `_step_v5_staging_job` / `_abort_v5_staging_job` / `_purge_stale_v5_staging_jobs` / `_prune_distant_v5_staging_jobs` (L4682-L5071), `_stream_v5_habitat_from_worker` / `_enqueue_next_v5_habitat` (L5464-L5578), `_pump_v7_refinement_candidates` / `_prefetch_v7_candidates` / `_finish_v7_refinement` (L6507-L6719) | Enforces `max_dispatch_per_tick`, cancels stale edit-revision packets before upload, bridges to Rust `chunk_jobs_node.rs` in M2-11 |
| 3 | `TileResidentCache` | `tile_resident_cache` | `terrain.cache.resident_tiles`, `terrain.cache.lru_tick`, `terrain.cache.eviction_count` | `_chunks` & `_lru_tick` LRU cap/eviction (L549-L578), `_evict_chunk` (L1632), `_evict_v5_tile` (L5209), `_v6_mesh_cache` / `_store_v6_cached_mesh` / `_clear_v6_streaming_state` (L6798-L6860) | Single source of truth for resident tile keys, LRU order, and cap enforcement (`max_resident_tiles`); deterministic eviction tie-breaking |
| 4 | `TerrainMeshUploader` | `terrain_mesh_uploader` | `terrain.mesh.uploaded_keys`, `terrain.mesh.total_triangles`, `terrain.mesh.commit_count` | `_build_and_store_chunk` mesh mounting (L1424-L1593), `_build_v5_tile_mesh_node` / `_finalize_v5_staging_job` / `_install_v5_tile_atomic` (L4594-L5198), `install_tile_packet_compat` / `pump_v6_staging_budget` / `_get_or_build_v6_array_mesh` (L5829-L6034, L6861-L6916), `_build_chunk_scatter` / `_ensure_shared_resources` (L1950-L2755) | Owns `TerrainMeshRoot` `Node3D`; respects `frame_commit_budget_ms`; atomic old/new mesh swap; zero orphan nodes on eviction/shutdown |
| 5 | `TerrainCollisionService` | `terrain_collision_service` | `terrain.collision.active_keys`, `terrain.collision.gap_frames`, `terrain.collision.ready_count` | `_attach_chunk_physics` / `_detach_chunk_physics` (L1594-L1631), `prepare_terrain_destination` / `is_terrain_collision_ready` (L3545-L3571), `_verify_v5_underfoot_resident` (L5241), `_heightmap_candidate` (L4535), `_is_body_collider_active` (L6917) | Owns `TerrainCollisionRoot` `Node3D`; zero collision gap frames on LOD/refinement handover; guarantees underfoot support before player activation |
| 6 | `SurfacePatchStreamer` | `surface_patch_streamer` | `terrain.surface_patch.focus_tile`, `terrain.surface_patch.quality_tier`, `terrain.surface_patch.stamp_count` | `get_surface_patch_receiver` (L3572) + delegates to `godot/scripts/seed_surface_patch_streamer.gd` (`configure`, `set_stamps`, `update_focus`, `get_patch_at`, `get_stats`) | Adapts bounded 8m surface-patch overlay without duplicating patch state; cleanly detaches on shutdown |
| 7 | `HorizonCoordinator` | `horizon_coordinator` | `terrain.horizon.anchor_pos`, `terrain.horizon.ring0_outer_m`, `terrain.horizon.sync_count` | `_mount_continuous_horizon` (L1290), `get_horizon` (L1075), `_maybe_rebuild_v5_horizon` / `_v5_horizon_has_pending_job` (L5598-L5632), `update_around` horizon sync (L579-L584) + delegates to `godot/scripts/horizon.gd` (`Horizon`) | Synchronizes Rings 1-3 (256m to 4500m) to Ring 0 outer boundary with zero physics side effects |
| 8 | `TerrainDiagnostics` | `terrain_diagnostics` | `terrain.diagnostics.sample_count`, `terrain.diagnostics.last_commit_ms`, `terrain.diagnostics.budget_overruns` | `get_stats` (L1187), `get_relief_streaming_stats` (L4105), `get_v6_streaming_stats` (L6035), `get_visual_readiness` (L6282), `_record_visual_work_stage` (L6276), `_record_v6_commit_ms` / `_compute_v6_p95_commit_ms` (L7018-L7032) | Read-only aggregator for frame commit ms, P95 budget compliance, cache/eviction ratios, and visual readiness |

---

## 7. Dual-Track Verification & Acceptance Gate

### M1-11 Contract Gate (Executable Now)
Run strictly headless:
```bash
godot --headless --path godot --script res://tests/headless_m1_service_contracts.gd
```

The test suite enforces:
1. Canonical forward boot order (`configure -> activate`) across all 11 world services and all 8 terrain services even when registered in arbitrary order.
2. Programmatic rejection (`ERR_ALREADY_IN_USE`) of duplicate mutable state owners, including both peer-service collisions and legacy-monolith handoff collisions.
3. Deterministic `tick_simulation(tick)` ordering and separation from `present(delta)`.
4. Schema-versioned `capture_state()` / `restore_state()` round-trip equality with canonical SHA-256 digest verification and strict rejection of mismatched schema versions or tampered digests.
5. Dual-track replay parity: two independent registry instances restored from the same snapshot and stepped over identical ticks produce byte-identical canonical state digests.
6. Strict reverse-order `shutdown()` across all 11 world services and all 8 terrain services with zero leaked child nodes and zero delta in `Performance.OBJECT_ORPHAN_NODE_COUNT`.

### Handoff to M2-11 and M4-01
- **M2-11 (`seed_terrain_streamer.gd` incremental split)**: Migrate terrain responsibilities slice-by-slice into `TerrainStreamingCoordinator` using `claim_legacy_state_keys()` during transition, hooking Rust `chunk_jobs_node.rs` into `TileJobDispatcher`, and verifying terrain digest + collision parity before deleting retired functions from `seed_terrain_streamer.gd`.
- **M4-01 (`seed_world_main.gd` incremental split)**: Mount `WorldServiceRegistry` inside `SeedWorldMain`, migrate slices 1 through 7 in dependency order while keeping public entry points on `SeedWorldMain` as thin forwarding adapters, prove dual-track save/replay parity after each slice, and retire `SeedWorldMain` down to a pure composition and lifecycle root.
