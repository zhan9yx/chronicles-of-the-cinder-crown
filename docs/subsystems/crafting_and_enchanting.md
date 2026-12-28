# Crafting Recipes, Biome-Reagent Alchemy, and Equipment Enchanting

Authoritative architecture reference for the pure deterministic crafting recipe resolution, biome-reagent alchemy brewing, and equipment tempering/elemental rune infusion engine in `rust/seed_core/src/crafting_and_enchanting.rs`, exported via `rust/seed_core/src/lib.rs`, bridged through `rust/seed_gdext/src/npc_agent_node.rs` (`SeedNpcAgentNode`), and consumed duck-typed by `godot/scripts/world_services/world_society_service.gd` (`WorldSocietyService`).

The module guarantees strict determinism and safety: zero `unsafe`, zero `.unwrap()`, zero `.expect()`, zero `panic!()`, zero `std::time` dependencies, and zero `HashMap`/`HashSet` iteration non-determinism. All hashes use FNV-1a + `xorshift64*`, and all associative collections use `BTreeMap`.

---

## 1. Reused Canonical SSOT Dependencies

| Concern | Reused Source |
| --- | --- |
| 6 canonical polities and 8 trade commodities | `rust/seed_core/src/faction_economy_contracts.rs` (`CANONICAL_POLITIES`, `TradeCommodity`) |
| 12 canonical sub-biomes | `rust/seed_core/src/ecosystem_migration.rs` (`CANONICAL_SUB_BIOMES`) |
| World seasons and environmental hazards | `rust/seed_core/src/seasonal_weather_and_hazards.rs` (`WorldSeason`, `EnvironmentalHazardKind`) |
| Weapon and shield catalog identifiers | `godot/data/armory_v1.json` |

---

## 2. Canonical Catalogs

### 2.1 Stations, Infusions, Quality Tiers, and Consumable Effects

- **`CraftingStationKind` (6 stations)**: `forge_anvil`, `alchemy_table`, `enchanting_altar`, `bowyer_bench`, `jeweler_bench`, `cook_hearth`.
  - Alchemy brewing is permitted at `alchemy_table` and `cook_hearth`.
  - Tempering and elemental rune infusion are permitted at `forge_anvil` and `enchanting_altar`.
- **`ElementalInfusionKind` (6 rune schools)**: `pyromancy`, `cryomancy`, `stormcall`, `verdant`, `umbral`, `astral`. Each binds a primary and secondary `TradeCommodity` catalyst, a favored `WorldSeason`, and a mitigated `EnvironmentalHazardKind`.
- **`ItemQualityTier` (5 tiers, rank `0..=4`)**: `common`, `fine`, `masterwork`, `relic`, `mythic`.
- **`ConsumableEffectKind` (6 tonic/broth effects)**: `health_restore`, `stamina_surge`, `thermal_resist`, `frost_resist`, `poison_ward`, `arcane_focus`.

### 2.2 Built-In Recipes and Biome Reagents

- **12 Canonical Recipes (`canonical_recipe_ids()`)**: 2 per station across all 6 stations (`forge_ironthorn_longsword`, `forge_mithril_bastion_blade`, `alch_hearthfire_salve`, `alch_mycelium_antidote`, `ench_astral_ward_glyph`, `ench_cinder_rune_scroll`, `bow_heartwood_longbow`, `bow_windblade_greatbow`, `jwl_copperanvil_signet`, `jwl_starfall_astrolabe_amulet`, `cook_harbor_spiced_chowder`, `cook_frostmarch_hearth_stew`).
- **12 Biome-Harvested Reagents (`canonical_reagent_ids()`)**: exact 1:1 coverage across all 12 entries of `CANONICAL_SUB_BIOMES`, each with an authored `bloom_season` and dominant `ConsumableEffectKind`.

---

## 3. Solver APIs and JSON Wire Contracts

### 3.1 Deterministic Recipe Resolution (`resolve_crafting_recipe`)

- Input: `CraftingRecipeRequest` (`world_seed`, `recipe_id`, `station`, optional `expected_station`, optional `polity_id`, `season`, `festival_boon_active`, `artisan_skill`, `workbench_tier`, `inventory`, `required_materials_override`, `quality_bias_01`, `quantity`).
- Output: `CraftingRecipeOutcome` with non-mutating failure guarantees (`unknown_recipe`, `station_mismatch`, `insufficient_materials` leave `remaining_inventory` untouched and `consumed_materials` empty).
- Monotonicity invariant: increasing `artisan_skill` (`0..=100`) or `workbench_tier` (`1..=3`) never decreases `masterwork_chance`, `quality_rank`, or `output_power_multiplier` (`1.0..=1.85`).

### 3.2 Biome-Reagent Alchemy Brewing (`brew_alchemy_tonic`)

- Input: `AlchemyBrewRequest` (`world_seed`, `station`, `workbench_tier`, `artisan_skill`, `sub_biome_id`, `season`, `reagents` [2..=3], optional `catalyst`, `potency_bias_01`).
- Output: `AlchemyBrewOutcome` computing dominant effect, `potency` (`1.0..=2.5`), `duration_seconds` (`30..=600`), `mitigated_hazard`, and `hazard_mitigation_rating` (`0.0..=0.65`).
- Permutation invariance: `reagents` are normalized and sorted before voting and hashing so reagent order has zero effect on the brewed tonic.

### 3.3 Equipment Tempering and Elemental Infusion (`temper_and_enchant_equipment`)

- Input: `EquipmentTemperRequest` (`world_seed`, `weapon_id`, `current_temper_level`, `target_temper_steps`, `existing_infusion`, `requested_infusion`, `station`, `station_tier`, `artisan_skill`, `season`, `catalysts`, optional `available_gold`, `enforce_costs`, `synergy_bias_01`).
- Output: `EquipmentTemperOutcome` advancing temper level monotonically up to `MAX_TEMPER_LEVEL` (`+10`), computing `attack_multiplier` (`1.0..=2.10`), `elemental_bonus_damage` (`0.0..=0.55`), `durability_bonus`, `gold_cost`, and catalyst consumption.
- Cap idempotency: re-tempering an already `+10` weapon with no new infusion returns `new_temper_level == 10`, `gold_cost == 0`, and empty `required_materials`.

### 3.4 JSON Wire Wrappers

- `resolve_crafting_recipe_json(request_json: &str) -> Result<String, String>`
- `brew_alchemy_tonic_json(request_json: &str) -> Result<String, String>`
- `temper_and_enchant_equipment_json(request_json: &str) -> Result<String, String>`

All three reject empty or non-object JSON payloads cleanly without panicking.

---

## 4. Cross-Engine Vertical Slice (Wave 18A-1)

- **GDExt Bridge (`rust/seed_gdext/src/npc_agent_node.rs`)**: Exposes `resolve_crafting_recipe_json`, `brew_alchemy_tonic_json`, and `temper_and_enchant_equipment_json` as zero-panic `#[func]` methods on `SeedNpcAgentNode`, wrapping valid JSON results via `wrap_ok_value` and returning structured `error_json` diagnostics on malformed input.
- **Godot Service (`godot/scripts/world_services/world_society_service.gd`)**: Provides duck-typed public wrappers (`resolve_crafting_recipe`, `brew_alchemy_tonic`, `temper_and_enchant_equipment`) invoking `SeedNpcAgentNode` via `has_method(...)` / `call(...)` with zero static `Seed*Node` type annotations and deterministic pure-GDScript fallbacks covering all 12 canonical recipes, 12 biome reagents, 6 stations, and 6 elemental infusion schools.
- **Coherence Gate (`scripts/engineering/check-world-integration-coherence.mjs`)**: Check 15 (`crafting_and_enchanting_bridge_coherence`) enforces `rust/seed_core/src/lib.rs` module export, solver/JSON parity, zero Rust panics/unsafe, GDExt `#[func]` exports, GDScript wrappers/duck-checks/fallbacks, zero static `Seed*Node`, and `docs/REUSE_AND_SSOT_REGISTRY.md` indexing.

---

## 5. Verification

```bash
cargo test --release --manifest-path rust/Cargo.toml -p seed_core --test w22_crafting_and_enchanting
cargo build --release --manifest-path rust/Cargo.toml -p seed_gdext
node --test tests/crafting-and-enchanting-bridge.test.js tests/world-integration-coherence.test.js
node scripts/engineering/check-world-integration-coherence.mjs --strict
npm run eng:ssot-governance -- --strict
```
