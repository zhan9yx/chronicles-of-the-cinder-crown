# World Quest Chains, Dungeon Delve Layouts, and Exploration Discovery Progression

Authoritative architecture reference for the pure deterministic procedural dungeon delve layout, regional RPG quest chain, and exploration discovery progression engine in `rust/seed_core/src/world_quests_and_delves.rs`, exported via `rust/seed_core/src/lib.rs`, bridged through `rust/seed_gdext/src/npc_agent_node.rs` (`SeedNpcAgentNode`), and consumed duck-typed by `godot/scripts/world_services/world_society_service.gd` (`WorldSocietyService`).

The module guarantees strict determinism and safety: zero `unsafe`, zero `.unwrap()`, zero `.expect()`, zero `panic!()`, zero `std::time` dependencies, and zero `HashMap`/`HashSet` iteration non-determinism. All hashing uses FNV-1a + `xorshift64*`, and all ordered collections use `BTreeMap` and `BTreeSet`.

---

## 1. Reused Canonical SSOT Dependencies

| Concern | Reused Source |
| --- | --- |
| 12 canonical sub-biomes and corridor adjacency | `rust/seed_core/src/ecosystem_migration.rs` (`CANONICAL_SUB_BIOMES`, `canonical_sub_biome_corridors`) |
| 6 canonical polities and bounty difficulty tiers | `rust/seed_core/src/faction_economy_contracts.rs` (`CANONICAL_POLITIES`, `BountyTier`) |
| 35 wild monster species and 10 apex hunters | `rust/seed_core/src/ecology_ai.rs` (`ALL_WILD_MONSTER_SPECIES`, `WildMonsterSpecies`) |
| Regional dynamic world events | `rust/seed_core/src/world_event_scheduler.rs` (`WorldEventKind`) |
| 14 Deepwell outer side shafts | `rust/seed_core/src/deepwell.rs` (`DEEPWELL_OUTER_SIDE_SHAFTS`) |
| Dungeon entrances, traps, setpieces, relics, denizens | `pack_dungeon_entrances_and_portals`, `pack_dungeon_delver_and_traps`, `pack_dungeon_chamber_setpieces`, `pack_dungeon_relics_and_chests`, `pack_dungeon_slimes_and_mimics` |

---

## 2. Canonical Catalogs and Sub-Biome Anchors

### 2.1 Delve Themes (`DelveTheme`)

| Theme ID | Label | Entrance Asset | Primary Setpiece |
| --- | --- | --- | --- |
| `ancient_crypt` | Ancient Crypt | `dng_forest_mossy_barrow_crypt_gate` | `dng_runic_summoning_circle_dais` |
| `deepwell_mine` | Deepwell Mine | `dng_canyon_dwarven_sealed_vault_door` | `dng_dwarven_pressure_plate_treasure_pedestal` |
| `sunken_abbey` | Sunken Abbey | `dng_mire_sunken_cathedral_stair_portal` | `dng_sunken_bell_reliquary_altar` |
| `cinder_vault` | Cinder Vault | `dng_volcanic_abyssal_gate_maw` | `dng_iron_gibbet_prisoner_cage` |
| `fey_root_hollow` | Fey Root Hollow | `dng_forest_mossy_barrow_crypt_gate` | `dng_chained_obsidian_ward_pillar` |
| `sunspire_tomb` | Sunspire Tomb | `dng_canyon_dwarven_sealed_vault_door` | `dng_dwarven_pressure_plate_treasure_pedestal` |

### 2.2 Chamber Roles, Quest Stages, and Discovery Milestones

- **`ChamberRole` (6 roles)**: `entrance_portal`, `trap_corridor`, `puzzle_seal_gate`, `barracks_encounter`, `treasure_vault`, `boss_sanctum`.
- **`QuestStageKind` (6 archetypes)**: `investigate_landmark`, `clear_outpost`, `retrieve_relic`, `solve_runic_seal`, `defeat_boss`, `report_to_guild`.
- **`DiscoveryMilestoneKind` (5 milestones)**:
  - `sub_biome_explored` (`ms_sub_biome_pioneer`, target `3`)
  - `runic_megalith_activated` (`ms_megalith_attuned`, target `3`)
  - `delve_cleared` (`ms_delve_conqueror`, target `2`)
  - `polity_reputation_rank` (`ms_polity_envoy`, target `2`)
  - `apex_beast_slain` (`ms_apex_hunter`, target `1`)

### 2.3 Canonical 12 Sub-Biome Progression Anchors

| Sub-Biome ID | Default Theme | Runic Megalith ID | Primary Deepwell Side Shaft |
| --- | --- | --- | --- |
| `birch_sunlit_grove` | `fey_root_hollow` | `megalith_emerald_stag_waystone` | `labyrinth_02_emerald_giant_root_cavern` |
| `ancient_dense_pinewood` | `ancient_crypt` | `megalith_silverwood_barrow_stele` | `labyrinth_01_old_capital_sunken_necropolis` |
| `mistfen_willow_mire` | `sunken_abbey` | `megalith_mistfen_drowned_obelisk` | `labyrinth_03_sunken_bell_black_marsh_aqueduct` |
| `highland_windswept_larch` | `sunspire_tomb` | `megalith_highland_standing_dolmen` | `labyrinth_09_faulted_plateau_golden_ancient_well` |
| `alpine_frost_ridge` | `ancient_crypt` | `megalith_frostspine_granite_stele` | `labyrinth_06_frostspine_avalanche_ice_crevasse` |
| `cinder_charred_thicket` | `cinder_vault` | `megalith_cindercrown_obsidian_spire` | `labyrinth_12_cindercrown_volcanic_mana_abyss` |
| `coastal_saltmarsh_harbor` | `sunken_abbey` | `megalith_greysail_beacon_monolith` | `labyrinth_04_greysail_sea_cave_smuggler_shaft` |
| `steppe_windgrass_plateau` | `sunspire_tomb` | `megalith_steppe_watch_cairn` | `labyrinth_08_ironthorn_border_sunken_redoubt` |
| `amber_canyon_badlands` | `sunspire_tomb` | `megalith_red_mesa_astrolabe_pillar` | `labyrinth_11_starfall_mesa_astrolabe_chasm` |
| `dawncrest_alluvial_farmland` | `ancient_crypt` | `megalith_dawncrest_cenotaph_stone` | `labyrinth_10_ravencrown_sealed_bronze_catacomb` |
| `underdark_mycelium_cavern` | `fey_root_hollow` | `megalith_mycelium_ward_obelisk` | `labyrinth_05_mistfen_geothermal_glass_sinkhole` |
| `deepwell_salt_karst_darkriver` | `deepwell_mine` | `megalith_deepwell_seal_obelisk` | `labyrinth_07_dwarven_geothermal_fissure` |

---

## 3. Solver APIs and JSON Wire Contracts

### 3.1 Dungeon Delve Layout (`generate_dungeon_delve_plan`)

- Input: `DelvePlanRequest` (`world_seed`, `sub_biome_id`, `tier`, optional `theme_override`, optional `desired_chambers`, `include_shortcut`, optional `active_event`).
- Output: `DelveLayoutPlan` containing `5..=9` chambers (`MIN_DELVE_CHAMBERS..=MAX_DELVE_CHAMBERS`), strictly forward-depth acyclic corridor edges (`from.depth < to.depth`), an optional lever-unlocked shortcut bypass, verified Deepwell outer side shaft linkage, thematic setpieces/traps/seal puzzles, boss encounter, healing shrine placement, and scaled `DelveTreasureHoard`.
- Terminates cleanly at `boss_sanctum` (for 5 chambers) or `boss_sanctum -> treasure_vault` (for 6 to 9 chambers).

### 3.2 Regional RPG Quest Chain (`compose_regional_quest_chain`)

- Input: `QuestChainRequest` (`world_seed`, `day_index`, `polity_id`, `sub_biome_id`, optional `tier`, `danger_tier`, optional `active_event`, optional `desired_stages`, optional `landmark_hint`, optional `delve_theme_override`).
- Output: `RegionalQuestChain` containing `3..=5` stages (`MIN_QUEST_CHAIN_STAGES..=MAX_QUEST_CHAIN_STAGES`) connecting a polity hub landmark, an overworld landmark/runic megalith, a deterministically linked `DelveLayoutPlan`, and a guild turn-in stage.
- Reward XP, gold, and polity reputation scale strictly with `BountyTier` (`t1`, `t2`, `t3`, `boss`) and active regional `WorldEventKind` bonuses.

### 3.3 Exploration Discovery Progression (`evaluate_exploration_discovery`)

- Input: `DiscoveryProgressInput` (`world_seed`, `explored_sub_biomes`, `activated_megaliths`, `cleared_delves`, `polity_reputation`, `slain_apex_species`, `milestones_already_claimed`).
- Output: `DiscoveryProgressSnapshot` that is strictly permutation-invariant and monotonically non-decreasing:
  - `region_mastery_pct` sums to `100.0` maximum across explored sub-biomes (`12 * 3.0 = 36.0`), activated megaliths (`12 * 2.0 = 24.0`), unique delve themes cleared (`6 * 2.0 = 12.0`), sub-biomes with a cleared delve (`12 * 0.5 = 6.0`), polity reputation ranks (`24 * 0.5 = 12.0`), and distinct apex species slain (`10 * 1.0 = 10.0`).
  - `mastery_rank`: `Wayfarer` (`< 18`), `Pathfinder` (`>= 18`), `Grand Cartographer` (`>= 40`), `Realm Warden` (`>= 65`), `Crown Chronicler` (`>= 90`).
  - Unlocks fast-travel waystone shrines (`rel_shrine_astral_fasttravel_obelisk`) when a sub-biome's megalith is attuned or when an explored sub-biome has at least one cleared delve.
  - Emits canonically sorted `sub_biome_codex` (all 12 sub-biomes with neighbor corridors), earned `milestones`, and up to `4` prioritized `frontier_hints`.

### 3.4 JSON Wire Wrappers (GDExt Ready)

- `generate_dungeon_delve_plan_json(request_json: &str) -> Result<String, String>`
- `compose_regional_quest_chain_json(request_json: &str) -> Result<String, String>`
- `evaluate_exploration_discovery_json(request_json: &str) -> Result<String, String>`

All three reject empty or malformed JSON gracefully without panicking.

---

## 4. Cross-Engine Vertical Slice (Wave 16B-1)

- **GDExt Bridge (`rust/seed_gdext/src/npc_agent_node.rs`)**: Exposes `generate_dungeon_delve_plan_json`, `compose_regional_quest_chain_json`, and `evaluate_exploration_discovery_json` as zero-panic `#[func]` methods on `SeedNpcAgentNode`, wrapping valid JSON payloads via `wrap_ok_value` and returning structured `error_json` failures on invalid input.
- **Godot Service (`godot/scripts/world_services/world_society_service.gd`)**: Provides duck-typed public wrappers (`generate_dungeon_delve_plan`, `compose_regional_quest_chain`, `evaluate_exploration_discovery`) that invoke `SeedNpcAgentNode` via `has_method(...)` / `call(...)` with zero static `Seed*Node` type annotations, falling back cleanly to compact deterministic pure-GDScript implementations (`_fallback_*`) when the native extension is unloaded.
- **Coherence Gate (`scripts/engineering/check-world-integration-coherence.mjs`)**: Check 13 (`world_quests_and_delves_bridge_coherence`) enforces solver parity, zero Rust panics/unsafe, GDExt `#[func]` exports, GDScript wrappers/duck-checks/fallbacks, zero static `Seed*Node`, and `docs/REUSE_AND_SSOT_REGISTRY.md` indexing.

---

## 5. Verification

```bash
CARGO_TARGET_DIR=/dev/shm/target_w16b1 CARGO_INCREMENTAL=0 RUSTFLAGS="-C debuginfo=0" cargo test --offline --locked -j 2 --manifest-path rust/Cargo.toml -p seed_core --test w20_world_quests_and_delves && rm -rf /dev/shm/target_w16b1
CARGO_TARGET_DIR=/dev/shm/target_w16b1 CARGO_INCREMENTAL=0 RUSTFLAGS="-C debuginfo=0" cargo check --offline --locked -j 2 --manifest-path rust/Cargo.toml -p seed_gdext && rm -rf /dev/shm/target_w16b1
node --test tests/world-quests-and-delves-bridge.test.js tests/world-integration-coherence.test.js
node scripts/engineering/check-world-integration-coherence.mjs --strict
```
