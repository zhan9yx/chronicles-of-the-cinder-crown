# Faction Diplomacy, Trade Route Economy, and Bounty Board Contracts

Authoritative architecture reference for the pure deterministic faction diplomacy, regional trade route pricing/caravan dispatch, and guild bounty board contract solver in `rust/seed_core/src/faction_economy_contracts.rs`, exported via `rust/seed_core/src/lib.rs`.

The module maintains strict safety guarantees: zero `unsafe`, zero `.unwrap()`, zero `.expect()`, zero `panic!()`, zero `std::time` dependencies, and zero `HashMap`/`HashSet` iteration non-determinism. All randomness derives from FNV-1a + `xorshift64*` keyed by `(world_seed, day_index, polity/pair/biome/commodity)`.

---

## 1. Reused Canonical SSOT Dependencies

| Concern | Reused Source |
| --- | --- |
| Weather and settlement alert enums | `rust/seed_core/src/daily_jobs.rs` (`SocietyWeather`, `WarAlert`) |
| Regional dynamic world events | `rust/seed_core/src/world_event_scheduler.rs` (`WorldEventKind`) |
| 12 canonical sub-biome IDs | `rust/seed_core/src/ecosystem_migration.rs` (`CANONICAL_SUB_BIOMES`) |
| 35 canonical wild monster families | `rust/seed_core/src/ecology_ai.rs` (`ALL_WILD_MONSTER_SPECIES`, `WildMonsterSpecies`) |
| 6 canonical core trading polities | `docs/world_bible/INDEX.md`, `docs/world_bible/07_factions_and_epistemic_boundaries.md`, `godot/data/wave_expansion_biome_catalog_v1.json`, `godot/scripts/seed_studio_sites.gd` |
| Atlas trunk corridors | `godot/data/world_atlas_v1.json` (`west_trade`, `north_pass`, `east_forest`, `grain_road`) |

---

## 2. Canonical 6 Core Polities and 8 Trade Commodities

### Core Polities (`CANONICAL_POLITIES`)

| Polity ID | Site / Region Alias | Home Sub-Biome | Surplus Exports | Primary Imports |
| --- | --- | --- | --- | --- |
| `commonwealth_copperanvil` | `capital_copperanvil_ironvein` | `amber_canyon_badlands` | `iron_ore`, `mithril_ingot`, `arcane_crystal` | `salted_cod`, `sun_spices`, `moon_silk` |
| `concord_emerald_bough` | `capital_emeraldbough_whitebirch` | `birch_sunlit_grove` | `timber`, `moon_silk` | `iron_ore`, `mithril_ingot`, `salted_cod` |
| `kingdom_greyharbor_south` | `hub_grand_freeport`, `pilot_port_hydro_megacity` | `coastal_saltmarsh_harbor` | `salted_cod`, `sun_spices` | `timber`, `iron_ore`, `mithril_ingot` |
| `kingdom_morningstar` | `capital_morningstar_dawncrest` | `dawncrest_alluvial_farmland` | `timber`, `highland_wool` | `arcane_crystal`, `mithril_ingot`, `sun_spices` |
| `marches_ironthorn` | `capital_ironthorn_frostgate` | `alpine_frost_ridge` | `highland_wool`, `iron_ore` | `sun_spices`, `salted_cod`, `timber`, `arcane_crystal` |
| `neutral_steppe_nomad_khanate` | `town_steppe` | `steppe_windgrass_plateau` | `highland_wool`, `sun_spices`, `moon_silk` | `iron_ore`, `mithril_ingot`, `timber` |

Additional neutral enclaves registered elsewhere in the catalog (`neutral_mistfen_apothecary_coven`, `neutral_astral_monastic_order`, `neutral_clockwork_relic_expedition`) are outside the 6-polity bilateral tariff matrix and trade through connected hub polities.

### Trade Commodities (`TradeCommodity`)

| Variant | Wire ID | Base Wholesale Price (Gold) | Danger Sensitivity |
| --- | --- | --- | --- |
| `SaltedCod` | `salted_cod` | 9.0 | 0.85 |
| `Timber` | `timber` | 12.0 | 0.72 |
| `HighlandWool` | `highland_wool` | 16.0 | 0.80 |
| `IronOre` | `iron_ore` | 18.0 | 0.90 |
| `SunSpices` | `sun_spices` | 24.0 | 1.05 |
| `MoonSilk` | `moon_silk` | 42.0 | 1.10 |
| `ArcaneCrystal` | `arcane_crystal` | 54.0 | 1.20 |
| `MithrilIngot` | `mithril_ingot` | 68.0 | 1.25 |

---

## 3. Solver APIs and Contracts

### 3.1 Bilateral Diplomacy (`evaluate_polity_diplomacy`)

- Input: `DiplomacyTickInput` (`world_seed`, `day_index`, `prior_relations`, `border_incidents`, `trade_volumes`, `shared_monster_threat_01`, `active_treaties`).
- Output: `DiplomacyMatrixSnapshot` containing all 15 unique unordered pairs sorted lexicographically, `most_hostile_pair`, `strongest_ally_pair`, and `average_tariff_multiplier`.
- Baseline bilateral relations reflect `docs/world_bible/07_factions_and_epistemic_boundaries.md` (for example, `commonwealth_copperanvil` vs `concord_emerald_bough` opens at `-0.35`, `Tense`).
- Stance bands (`DiplomaticStance`): `Allied` (`>= 0.65`), `Friendly` (`>= 0.25`), `Neutral` (`>= -0.20`), `Tense` (`>= -0.50`), `Embargoed` (`>= -0.80`), `AtWar` (`< -0.80`).
- Tariff multipliers are strictly monotonic decreasing with `relation_score` and clamped to `[0.85, 1.65]`. Caravan safety modifiers are strictly monotonic increasing and clamped to `[0.25, 1.25]`.
- `Embargoed` and `AtWar` set `embargo_active = true` and escalate `war_alert_hint` (`Alert` / `Raid`).

### 3.2 Trade Route Prices and Caravans (`solve_trade_route_prices`)

- Input: `TradeRouteTickInput` (`world_seed`, `day_index`, `weather`, `is_ashfall`, `is_foggy`, optional `diplomacy`, `local_stock_ratios`, `local_demand_multipliers`, `route_disruptions`, `active_world_events`).
- Evaluates 8 connected corridors anchored on the atlas trunks (`east_forest`, `frost_caravan_trail`, `grain_road`, `north_pass`, `silverwood_grain_link`, `south_bay_charter`, `steppe_spur`, `west_trade`).
- Output: `RegionalMarketSnapshot` with:
  - `markets`: 6 `PolityMarketQuote` boards (8 commodities each), combining comparative specialization, supply/demand scarcity, blended tariff impact, road danger premium, world-event disruption premium, weather/ashfall/fog premiums, and seeded daily jitter.
  - `corridor_statuses`: effective hazard, disruption score, tariff, diplomatic stance, and `CaravanDispatchStatus` (`active`, `escorted`, `delayed`, `suspended`).
  - `caravans`: scheduled `CaravanDispatch` manifests prioritizing highest origin-to-destination arbitrage spreads. Embargoed or extreme-hazard corridors suspend dispatch (`escort_strength = 0`, empty manifest).

### 3.3 Guild Bounty Board Contracts (`generate_bounty_board_contracts`)

- Input: `BountyBoardRequest` (`world_seed`, `day_index`, `polity_id`, `region_sub_biome_id`, `danger_tier`, optional `desired_count`, `active_lair_threats`, `predator_outbreaks`, `disrupted_corridors`, `scarce_commodities`, `active_world_events`).
- Output: `BountyBoardSnapshot` with `3..=6` unique, canonically sorted `BountyContract` entries covering `MonsterLairCull`, `CaravanEscort`, `BanditBounty`, `RareHarvest`, `RelicRecovery`, and `BeastHunt`.
- Every contract guarantees a canonical `target_biome_id` from `CANONICAL_SUB_BIOMES`, a canonical `target_family_id` from `ALL_WILD_MONSTER_SPECIES`, positive `reward_gold` strictly ordered by tier (`T1`: `35..=80`, `T2`: `95..=170`, `T3`: `200..=340`, `Boss`: `420..=750`), positive `reputation_delta`, and `expires_day > day_index`.

### 3.4 JSON Wire Wrappers (GDExt Ready)

- `evaluate_polity_diplomacy_json(input_json: &str) -> Result<String, String>`
- `solve_trade_route_prices_json(input_json: &str) -> Result<String, String>`
- `generate_bounty_board_contracts_json(input_json: &str) -> Result<String, String>`

All three reject empty or malformed JSON gracefully without panicking.

---

## 4. Follow-Up Integration Hooks (Wave 14B-1)

- **GDExt Bridge (`SeedNpcAgentNode`)**: Expose thin string-in/string-out wrappers calling the three `*_json` functions directly.
- **Godot (`godot/scripts/world_services/world_society_service.gd`)**:
  - Push active monster camp raid pressures (`_active_camp_raid_pressures`) and corridor disruption signals (`_on_regional_caravan_disrupted`) into `evaluate_polity_diplomacy_json` and `solve_trade_route_prices_json`.
  - Feed resolved regional market quotes back into `_market_prices` and expose corridor dispatch telemetry for caravan convoy layouts (`_last_caravan_convoy_layouts`).
  - Request daily guild board contracts via `generate_bounty_board_contracts_json` when players interact with bounty board props (`c9_exh_grand_guild_bounty_board`, `hmd_guild_notice_and_bounty_kiosk`, `trv_bounty_guild_field_post`).

---

## 5. Verification

```bash
CARGO_TARGET_DIR=/dev/shm/target_w14a1 CARGO_INCREMENTAL=0 RUSTFLAGS="-C debuginfo=0" cargo test --offline --locked -j 2 --manifest-path rust/Cargo.toml -p seed_core --test w19_faction_economy_contracts && rm -rf /dev/shm/target_w14a1
```
