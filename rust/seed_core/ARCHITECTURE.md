# `seed_core` Architecture & Module Index

Complete index of `rust/seed_core/src/` clarifying which deterministic simulation modules are exposed through `rust/seed_gdext/src/` (`Seed*Node` classes) versus internal Rust simulation modules. Consult this before implementing gameplay, AI, physics, or worldgen logic in GDScript so existing Rust kernels are reused rather than rewritten.

**Rules**:
- Zero `unsafe` and zero `.unwrap()` in `seed_core` (the only `unsafe impl` in Rust lives in `rust/seed_gdext/src/lib.rs` for gdext's `ExtensionLibrary` macro).
- GDScript must **never** annotate static `Seed*Node` types (use untyped variables to stay resilient across GDExtension reload/stubbing).
- `build.rs` auto-registers pre-listed `FUTURE_CORE_MODULES` into `OUT_DIR/generated_modules.rs` when present on disk and not already declared in `src/lib.rs`.

---

## 1. GDExtension Bridge (`rust/seed_gdext/src/`)

| GDExtension File | Exported Class | Primary `seed_core` Modules Bridged |
| --- | --- | --- |
| `runtime_node.rs` | `SeedRuntimeNode` | `seed_session`, `clock`, `rng`, `event_bus`, `status`, `chemistry`, `entity`, `kernel`, `world_delta` |
| `world_gen_node.rs` | `SeedWorldGenNode` | `world_gen`, `world_atlas`, `ecology_bands`, `relief`, `terrain_blend`, `atlas_mesher`, `voxel_field` |
| `world_node.rs` | `SeedWorldNode` | `world_space`, `voxel_field`, `world_delta` |
| `world_director_node.rs` | `SeedWorldDirectorNode` | `campaign`, `factions`, `warfront`, `region_scheduler`, `encounter`, `deepwell`, `apex`, `loot`, `campaign_rewards`, `taxonomy` |
| `npc_agent_node.rs` | `SeedNpcAgentNode` | `ecology_ai`, `combat_tactics`, `formation`, `personality`, `daily_jobs` |
| `combat_node.rs` | `SeedCombatNode` | `combat`, `combat_rules`, `action_timeline`, `action_vocab`, `status`, `chemistry` |
| `character_motion_node.rs` | `SeedCharacterMotionNode` | `motion_v2`, `action_vocab`, `character_v2` |
| `hero_fit_node.rs` | (HeroFit bridge) | `character_v2::{hero_fit, garment_fit, fit, body_cage, clearance}` |
| `subsystem_hub_node.rs` | `SeedSubsystemHubNode` | `seed_subsystem_bridge`, `character_v2::{identity_store, transactions, migration}`, `companion`, `raid_seats` |
| `settlement_node.rs` | `SeedSettlementNode` | `settlements`, `urban_grammar`, `economy` |
| `quest_runtime_node.rs` | `SeedQuestRuntimeNode` | `quest`, `quest_graph`, `dialogue_policy` |
| `local_dialogue_node.rs` | `SeedLocalDialogueNode` | `dialogue_policy`, `personality`, `memory`, `rumor` |
| `fluid_ledger_node.rs` | `SeedFluidLedgerNode` | `fluid_container`, `water_budget`, `hydro` |
| `fluid_exchange_node.rs` | `SeedFluidExchangeNode` | `fluid_exchange`, `fluid_reference`, `rigid_exchange` |
| `terrain_edits_node.rs` | `SeedTerrainEditsNode` | `voxel_edits`, `terrain_jobs`, `fracture`, `structure` |
| `chunk_jobs_node.rs` | `SeedChunkJobsNode` | `terrain_jobs`, `atlas_mesher`, `voxel_field`, `cvox` |
| `voxel_chunk_node.rs` | `SeedVoxelChunkNode` | `voxel_field`, `atlas_mesher`, `material` |
| `micro_landscape_node.rs` | `SeedMicroLandscapeNode` | `micro_landscape`, `relief` |
| `surface_patch_node.rs` | `SeedSurfacePatchNode` | `relief`, `material`, `terrain_blend` |
| `room_node.rs` | `SeedPropPlacementNode` | `room_kit`, `room_layout`, `prop_placement` |
| `world_asset_index_node.rs` | (Asset index bridge) | `world_assets`, `asset_id`, `cvox` |
| `save_node.rs` | `SeedSaveNode` | `save_codec`, `save_migration`, `world_checkpoint`, `session_tx`, `legacy_ids` |
| `trophy.rs` | (Trophy bridge) | `trophy`, `campaign_rewards` |

(Auto-registered optional bridge modules in `rust/seed_gdext/build.rs`: `fluid_exchange_node`, `terrain_edits_node`, `chunk_jobs_node`, `local_dialogue_node`, `room_node`, `save_node`.)

---

## 2. `seed_core` Domain Module Index (`rust/seed_core/src/`)

Status legend: **Exposed** = referenced directly by `seed_gdext/src/`; **Hub/Session** = orchestrated via `seed_session.rs` or `seed_subsystem_bridge.rs`; **Internal** = pure Rust sim/library module used by core engines, tests, or future bridges.

### World, Terrain, Relief & Streaming
- **Exposed**: `world_gen.rs`, `world_gen/` (landforms), `world_atlas.rs`, `ecology_bands.rs`, `relief/`, `atlas_mesher.rs`, `voxel_field.rs`, `voxel_edits.rs`, `terrain_blend.rs`, `terrain_jobs.rs`, `micro_landscape.rs`, `world_delta.rs`, `world_space.rs`, `material.rs`, `cvox.rs`, `asset_id.rs`, `world_assets/`
- **Internal**: `horizon_refinement.rs`, `origin_shift.rs`, `city_grading.rs`, `city_routes.rs`, `drainage.rs`, `urban_services.rs`, `region_scheduler.rs`, `region_transfer.rs`, `nav_graph.rs`, `world_branch.rs`, `dormant_region.rs`, `surface_state.rs`, `fire_front.rs`, `fracture.rs`, `structure.rs`, `weather_cells.rs`, `plant_cycle.rs`, `acoustics.rs`, `cloth.rs`
- **Exposed (Settlements/Interiors)**: `settlements/`, `urban_grammar/`, `room_kit.rs`, `room_layout.rs`, `prop_placement/`

### Fluids, Physics & Chemistry
- **Exposed**: `fluid_container.rs`, `fluid_exchange.rs`, `fluid_reference.rs`, `water_budget.rs`, `hydro.rs`, `chemistry.rs`
- **Internal**: `water_graph.rs`, `shallow_water.rs`, `fluid_tiles.rs`, `fluid_boundary.rs`, `rigid_exchange.rs`, `container_ports.rs`, `hydro_magic.rs`, `vessel_wind_hydro.rs`, `mill_vertical_slice.rs`

### Ecology, AI, Combat, Motion & Character
- **Exposed**: `ecology_ai.rs` (35 species + collective camp coordinator), `combat.rs`, `combat_rules.rs`, `combat_tactics.rs`, `action_timeline.rs`, `action_vocab.rs`, `formation.rs`, `raid_seats.rs`, `motion_v2/` (11 submodules: `avian`, `combat`, `contacts`, `evaluator`, `gait`, `layers`, `mod`, `posture`, `solver`, `stride`, `types`), `character_v2/` (14 submodules: `appearance`, `body_cage`, `clearance`, `diversity`, `fit`, `garment_fit`, `generator`, `hero_fit`, `identity_store`, `loadout`, `migration`, `mod`, `transactions`, `types`), `status.rs`, `personality.rs`, `taxonomy.rs`, `companion.rs`
- **Hub/Session**: `daily_jobs.rs`, `raid_planner.rs`, `species_registry.rs`, `outfit.rs`, `body_capability.rs`, `complex_fit.rs`, `party.rs`, `evolution.rs`, `needs.rs`, `memory.rs`, `rumor.rs`, `relationships.rs`
- **Reminder**: `world_life.rs` handles worksites, 216A power delivery, crew liveness, and lot substitution — **not** monster AI.

### Narrative, Economy, Quests & Campaigns
- **Exposed**: `quest.rs`, `quest_graph.rs`, `dialogue_policy.rs`, `factions.rs`, `warfront.rs`, `campaign.rs`, `encounter.rs`, `deepwell.rs`, `apex.rs`, `loot.rs`, `campaign_rewards.rs`, `trophy.rs`
- **Hub/Session / Internal**: `economy.rs`, `market.rs`, `logistics.rs`, `trade_routes.rs`, `production.rs`, `dining.rs`, `harvest.rs`, `estate.rs`, `profession.rs`, `growth.rs`, `world_life.rs`, `inventory.rs`, `leases.rs`, `atomic.rs`, `atomic_scene.rs`, `campaign_replay.rs`

### Core Kernel, Determinism, Saves & Multiplayer
- **Exposed**: `seed_session.rs`, `seed_subsystem_bridge.rs`, `clock.rs`, `rng.rs`, `kernel.rs`, `event_bus.rs`, `entity.rs`, `session_tx.rs`, `save_codec.rs`, `save_migration.rs`, `world_checkpoint.rs`, `legacy_ids.rs`
- **Internal**: `causal_trace.rs`, `golden_replay.rs`, `launch.rs`, `ledger_reconcile.rs`, `registry.rs`, `resident_actions.rs`, `resident_authority.rs`, `resident_protocol.rs`, `rollback.rs`, `rule_pack.rs`, `sim_log.rs`

---

## 3. Subsystem Deep Dives

- [worldgen_and_biomes.md](../../docs/subsystems/worldgen_and_biomes.md)
- [ecology_camps_and_ai.md](../../docs/subsystems/ecology_camps_and_ai.md)
- [motion_and_weapons.md](../../docs/subsystems/motion_and_weapons.md)
- [character_pipeline.md](../../docs/subsystems/character_pipeline.md)
- [streaming_and_lighting.md](../../docs/subsystems/streaming_and_lighting.md)
