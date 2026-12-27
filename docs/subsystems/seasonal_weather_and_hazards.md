# Seasonal Weather Fronts, Environmental Hazards, and Harvest Yields

Authoritative architecture reference for the pure deterministic regional weather forecasting, survival hazard/shelter attenuation, and seasonal harvest production engine in `rust/seed_core/src/seasonal_weather_and_hazards.rs`, exported via `rust/seed_core/src/lib.rs`, bridged through `rust/seed_gdext/src/npc_agent_node.rs` (`SeedNpcAgentNode`), and consumed duck-typed by `godot/scripts/world_services/world_society_service.gd` (`WorldSocietyService`).

The module guarantees strict determinism and safety: zero `unsafe`, zero `.unwrap()`, zero `.expect()`, zero `panic!()`, zero `std::time` dependencies, and zero `HashMap`/`HashSet` iteration non-determinism. All hashes use FNV-1a + `xorshift64*`, and all ordered collections use `BTreeMap` and `BTreeSet`.

---

## 1. Reused Canonical SSOT Dependencies

| Concern | Reused Source |
| --- | --- |
| Macro season enum mapping | `rust/seed_core/src/clock.rs` (`Season`) |
| 12 canonical sub-biomes | `rust/seed_core/src/ecosystem_migration.rs` (`CANONICAL_SUB_BIOMES`) |
| Living society weather states | `rust/seed_core/src/daily_jobs.rs` (`SocietyWeather`) |
| Dynamic regional world event overrides | `rust/seed_core/src/world_event_scheduler.rs` (`WorldEventKind`) |
| 6 canonical trading polities and 8 commodities | `rust/seed_core/src/faction_economy_contracts.rs` (`CANONICAL_POLITIES`, `TradeCommodity`, `TradeRouteTickInput`) |

---

## 2. Canonical Catalogs and Sub-Biome Climate Profiles

### 2.1 Seasons, Weather Fronts, Hazards, and Refuge Tiers

- **`WorldSeason` (4 seasons)**: `spring_bloom`, `high_summer`, `harvest_autumn`, `deep_winter`. Round-trips losslessly with `clock::Season`.
- **`WeatherFrontKind` (7 fronts)**:
  - `clear_sky` (`SocietyWeather::Clear`, hazard `none`)
  - `gentle_rain` (`SocietyWeather::Rain`, hazard `none`, elevates to `hypothermia_cold` in `alpine_frost_ridge` or winter nights)
  - `coastal_gale` (`SocietyWeather::Storm`, hazard `gale_visibility`)
  - `alpine_blizzard` (`SocietyWeather::Snow`, hazard `hypothermia_cold`)
  - `canyon_heatwave` (`SocietyWeather::Clear`, hazard `desert_heatstroke`)
  - `mire_fog` (`SocietyWeather::Clear`, hazard `mire_miasma`, sets `is_foggy_overlay`)
  - `volcanic_ashfall` (`SocietyWeather::Storm`, hazard `ash_choke`, sets `is_ashfall_overlay`)
- **`EnvironmentalHazardKind` (6 kinds)**: `none`, `hypothermia_cold`, `desert_heatstroke`, `ash_choke`, `gale_visibility`, `mire_miasma`.
- **`ShelterRefugeKind` (5 strictly monotonic refuge tiers)**: `open_wilderness` < `campfire_tarp` < `roadside_waystation` < `cavern_outpost` < `town_inn_hearth`.

### 2.2 Canonical 12 Sub-Biome Climate Profiles

| Sub-Biome ID | Base Temp (C) | Subterranean | Wind Exposure | Base Moisture |
| --- | --- | --- | --- | --- |
| `birch_sunlit_grove` | `14.0` | `false` | `0.75` | `0.45` |
| `ancient_dense_pinewood` | `9.0` | `false` | `0.65` | `0.58` |
| `mistfen_willow_mire` | `14.0` | `false` | `0.70` | `0.88` |
| `highland_windswept_larch` | `7.0` | `false` | `1.25` | `0.48` |
| `alpine_frost_ridge` | `-6.0` | `false` | `1.40` | `0.62` |
| `cinder_charred_thicket` | `25.0` | `false` | `1.05` | `0.22` |
| `coastal_saltmarsh_harbor` | `13.0` | `false` | `1.30` | `0.78` |
| `steppe_windgrass_plateau` | `16.0` | `false` | `1.28` | `0.30` |
| `amber_canyon_badlands` | `28.0` | `false` | `1.00` | `0.14` |
| `dawncrest_alluvial_farmland` | `15.0` | `false` | `0.85` | `0.50` |
| `underdark_mycelium_cavern` | `13.0` | `true` | `0.20` | `0.72` |
| `deepwell_salt_karst_darkriver` | `10.0` | `true` | `0.26` | `0.68` |

Subterranean biomes apply a `0.15` temperature damping factor and zero elevation lapse rate, shielding deep corridors from surface blizzards and heatwaves.

---

## 3. Solver APIs and JSON Wire Contracts

### 3.1 3-Day Rolling Weather Forecast (`forecast_regional_weather_front`)

- Input: `WeatherFrontRequest` (`world_seed`, `day_index`, `season`, optional `active_event`, optional `active_event_sub_biome_id`, optional `storm_intensity_bias_01`).
- Output: `RegionalWeatherForecast` covering `FORECAST_HORIZON_DAYS` (`3`) consecutive days across all 12 canonical sub-biomes (`36` biome-day entries total).
- Per-day synoptic pressure (`974.0..=1030.0` hPa) and wave hash strictly from `(world_seed, season, actual_day_index)`, ensuring overlapping rolling horizons agree on shared calendar days.
- Active `WorldEventKind` events override target sub-biomes deterministically (for example, `cinder_cult_ritual_surge` forces `volcanic_ashfall`, `sunken_bell_mist_procession` forces `mire_fog`, `wayfarer_merchant_bivouac` clears skies on trade heartlands) and raise severe hazard severity by `+0.22` when applicable.

### 3.2 Monotonic Hazard and Shelter Pressure (`evaluate_environmental_hazard_and_shelter`)

- Input: `HazardExposureRequest` (`world_seed`, `sub_biome_id`, `season`, `weather_front`, optional `hazard_kind`, optional `wind_speed_mps`, optional `precipitation_01`, optional `visibility_factor`, `shelter`, `is_night`, `elevation_m`, `lantern_lit`, `mantle_equipped`, optional `mantle_kind`, `gear_insulation_01`, `near_hearth_or_fire`, `wet_factor_01`, `exposure_minutes`, optional `active_event`).
- Output: `HazardExposureReport` applying strictly monotonic multiplicative attenuation in sequence:
  1. **Shelter refuge relief (`shelter_relief_01`)**: `town_inn_hearth` (`0.90..=0.96`) > `cavern_outpost` (`0.62..=0.86`) > `roadside_waystation` (`0.60..=0.72`) > `campfire_tarp` (`0.24..=0.38`) > `open_wilderness` (`0.0`).
  2. **Off-hand lantern bonus (`lantern_bonus_01`)**: strongest against `gale_visibility` (`0.34`) and `mire_miasma` (`0.24`), scaled by `1.15x` at night and clamped to `0.45`, while boosting `visibility_factor` by `+0.16` day / `+0.26` night.
  3. **Cultural mantle and gear insulation (`mantle_bonus_01`)**: combines base mantle resistance, keyword synergy (`frost`/`fur`/`wool`, `sun`/`linen`/`sand`, `ash`/`cinder`/`veil`, `mire`/`wax`/`moss`, `gale`/`storm`/`wool`), and `gear_insulation_01 * 0.25`, clamped to `0.72`.
  4. **Hearth or campfire warmth (`hearth_bonus_01`)**: attenuates `hypothermia_cold` (`0.30`), `mire_miasma` (`0.16`), `gale_visibility` (`0.12`), and `ash_choke` (`0.06`), raising effective ambient temperature when below comfort (`20 C`).
- Derives `stamina_drain_multiplier` (`1.0..=2.85`), `health_chip_per_min` (active at `effective_hazard_severity_01 >= 0.55`), `is_safe_refuge` (`<= 0.18`), `shelter_recommended` (`>= 0.35`), and `comfort_rating` (`sheltered`, `tolerable`, `straining`, `severe`, `lethal`).

### 3.3 Seasonal Harvest Yields and Economy Coupling (`compute_seasonal_harvest_yields`)

- Input: `SeasonalHarvestRequest` (`world_seed`, `day_index`, `season`, optional `active_event`, optional `weather_front_override`, `biome_weather_overrides`, `polity_soil_quality_bias`).
- Output: `SeasonalHarvestSnapshot` across all 6 canonical polities and 8 `TradeCommodity` goods (`48` polity-commodity yield rows).
- Each yield multiplier combines `seasonal_commodity_multiplier`, `weather_commodity_modifier` (home biome weather front), polity specialty bonus (`+0.14` surplus / `-0.08` import), clamped soil bias (`-0.25..=0.25`), and deterministic jitter (`-0.06..=+0.06`), clamped to `[0.45, 1.65]`.
- Emits `recommended_stock_ratios: BTreeMap<String, BTreeMap<TradeCommodity, f32>>`, matching `faction_economy_contracts::TradeRouteTickInput::local_stock_ratios` verbatim. Lower harvest ratios trigger scarcity markups via `supply_demand_factor` inside `solve_trade_route_prices`, while bumper yields dampen spot prices.

### 3.4 JSON Wire Wrappers (GDExt Ready)

- `forecast_regional_weather_front_json(request_json: &str) -> Result<String, String>`
- `evaluate_environmental_hazard_and_shelter_json(request_json: &str) -> Result<String, String>`
- `compute_seasonal_harvest_yields_json(request_json: &str) -> Result<String, String>`

All three reject empty or malformed JSON gracefully without panicking.

---

## 4. Cross-Engine Vertical Slice (Wave 17A-1)

- **GDExt Bridge (`rust/seed_gdext/src/npc_agent_node.rs`)**: Exposes `forecast_regional_weather_front_json`, `evaluate_environmental_hazard_and_shelter_json`, and `compute_seasonal_harvest_yields_json` as zero-panic `#[func]` methods on `SeedNpcAgentNode`, wrapping valid JSON payloads via `wrap_ok_value` and returning structured `error_json` failures on invalid input.
- **Godot Service (`godot/scripts/world_services/world_society_service.gd`)**: Provides duck-typed public wrappers (`forecast_regional_weather_front`, `evaluate_environmental_hazard_and_shelter`, `compute_seasonal_harvest_yields`) invoking `SeedNpcAgentNode` via `has_method(...)` / `call(...)` with zero static `Seed*Node` type annotations and deterministic pure-GDScript fallbacks covering all 12 sub-biomes, monotonic shelter attenuation, and 6-polity x 8-commodity stock ratios.
- **End-to-End Economy Coupling**: `solve_seasonal_trade_route_prices` in `godot/scripts/world_services/world_society_service.gd` executes weather forecasting, computes `compute_seasonal_harvest_yields`, feeds `recommended_stock_ratios` directly into `solve_trade_route_prices` as `local_stock_ratios`, and propagates `supply_demand_factor` through both native Rust and the pure-GDScript fallback.
- **Coherence Gate (`scripts/engineering/check-world-integration-coherence.mjs`)**: Check 14 (`seasonal_weather_hazards_bridge_coherence`) enforces `rust/seed_core/src/lib.rs` module export, solver/JSON parity, zero Rust panics/unsafe, GDExt `#[func]` exports, GDScript wrappers/duck-checks/fallbacks, zero static `Seed*Node`, and `docs/REUSE_AND_SSOT_REGISTRY.md` indexing.

---

## 5. Verification

```bash
CARGO_TARGET_DIR=/dev/shm/target_w17a1 CARGO_INCREMENTAL=0 RUSTFLAGS="-C debuginfo=0" cargo test --offline --locked -j 2 --manifest-path rust/Cargo.toml -p seed_core --test w21_seasonal_weather_and_hazards && rm -rf /dev/shm/target_w17a1
CARGO_TARGET_DIR=/dev/shm/target_w17a1 CARGO_INCREMENTAL=0 RUSTFLAGS="-C debuginfo=0" cargo check --offline --locked -j 2 --manifest-path rust/Cargo.toml -p seed_gdext && rm -rf /dev/shm/target_w17a1
node --test tests/seasonal-weather-and-hazards-bridge.test.js tests/world-quests-and-delves-bridge.test.js tests/world-integration-coherence.test.js tests/ecosystem-migration-bridge.test.js tests/live-expansion-streaming-and-motion-glue.test.js
node scripts/engineering/check-world-integration-coherence.mjs --strict
npm run eng:ssot-governance -- --strict
```
