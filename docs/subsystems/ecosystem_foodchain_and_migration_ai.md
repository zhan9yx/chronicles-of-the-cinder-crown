# Ecosystem Food-Chain, Diurnal Lair Shift, and Migration AI

Authoritative architecture reference for the deterministic wild ecology, diurnal shift, predator-prey encounter, and cross-sub-biome migration solver in `rust/seed_core/src/ecosystem_migration.rs`, exported via `rust/seed_core/src/lib.rs`.

This module stays pure, deterministic, and panic-free (zero `unsafe`, zero `.unwrap()`, zero `.expect()`, zero `std::time`). It reuses canonical `seed_core` types without introducing duplicate species, weather, schedule, or event enums.

---

## 1. Reused Canonical SSOT Dependencies

| Concern | Reused Source |
| --- | --- |
| Species catalog and circadian/social doctrines | `rust/seed_core/src/ecology_ai.rs` (`WildMonsterSpecies`, `species_ai_doctrine`, `MonsterCircadian`, `MonsterSocialStructure`) |
| Daily schedule phases and weather states | `rust/seed_core/src/daily_jobs.rs` (`NpcSchedulePhase`, `SocietyWeather`) |
| Dynamic regional events | `rust/seed_core/src/world_event_scheduler.rs` (`WorldEventKind`) |
| 12 canonical sub-biome identifiers | `godot/data/full_catalog_biome_rules.json` (`sub_biomes`) |

---

## 2. Trophic Tiers (`EcologicalTrophicTier`)

| Tier | Dominance Rank | Role |
| --- | --- | --- |
| `AmbientPrey` | 0 | Small fauna and birds; forage in daylight, bolt downwind or scatter on contact, shelter in rain/snow/storm/ashfall |
| `ForagerHerd` | 1 | Herd grazers (for example `WildBoar` populations); graze openly dawn through evening, form `DefensiveCircle` against solitary hunters at group >= 5 |
| `CampRaider` | 2 | Camp factions (`Bandit`, `Goblin`, `Orc`, `Boarfolk`, `Kobold`, `Lizardfolk`); stage outward during `WarbandRaidMarch` and `CaravanAmbush` |
| `PackPredator` | 3 | Pack/social hunters (`Wolf`, `Harpy`, `Ghoul`); execute `PackAmbushHunt` within ambush distance |
| `NocturnalStalker` | 3 | Undead, bats, spiders, vampires, ghosts; prowl at `Evening` and `Night`, shelter in lairs at `Dawn`, `Morning`, and `Midday` |
| `ApexTerritorial` | 5 | Lone apex threats (`Bear`, `Dragonkin`, `Griffin`, `Troll`, elementals); clash via `ApexTerritorialClash` and resist evacuation up to threat 0.85 |

---

## 3. Diurnal Lair Shift Matrix (`resolve_diurnal_lair_shift`)

Returns `DiurnalShiftDecision { species, mode, visibility_weight_01, preferred_cover_distance_m }` with visibility clamped to `[0.0, 1.0]` and positive cover distance in meters:

| Condition | Resulting `DiurnalActivityMode` | Notes |
| --- | --- | --- |
| `FireElemental` in `Rain` or `Storm` | `StormSheltering` | Flame instability forces cover; stays `ActivePatrol` in dry ashfall |
| `IceElemental` with `is_ashfall` | `StormSheltering` | Resists `Snow` and `Storm`; shelters only during volcanic ashfall |
| `AmbientPrey` / `ForagerHerd` in `Storm` or `is_ashfall` (plus `AmbientPrey` in `Snow`) | `StormSheltering` | Tight cover distance (1.8m to 2.8m) and low visibility (0.14 to 0.20) |
| `AmbientPrey` / `ForagerHerd` at `Dawn`, `Morning`, `Midday`, `Evening` | `ForagingOpen` | Peak visibility during `Dawn`/`Morning`, tapers at `Evening`; `LairResting` at `Night` |
| Severe weather for non-fearless, non-adapted hunters/raiders | `StormSheltering` | Fearless undead (`Skeleton`, `Zombie`, `Ghost`, `Ghoul`) hold duty |
| `NocturnalStalker`, `aversion_light`, or nocturnal non-prey | `NocturnalProwl` (`Evening`, `Night`) / `LairResting` (`Dawn`, `Morning`, `Midday`) | Deepest shelter at `Midday` (visibility 0.14, cover 1.8m) |
| Remaining crepuscular / diurnal / tireless actors | `ActivePatrol`, `NocturnalProwl`, or `LairResting` | Mild `Rain`/`Snow` scales visibility and cover distance downward unless frost-adapted |

---

## 4. Predator-Prey Encounter Physics (`resolve_predator_prey_encounter`)

Inputs are sanitized against `NaN`, infinite values, negative distances, and negative or out-of-range wind angles. Wind convention: `wind_dir_deg` points downwind (the direction wind blows toward); fleeing actors wrap `wind_dir_deg + seeded_jitter` into `[0.0, 360.0)` with up to plus or minus 8 degrees of deterministic scatter from FNV-1a + `xorshift64*`.

Priority resolution inside `alert_radius_m` (derived from `max(pred_doc.alert_radius_m, prey_doc.alert_radius_m)` plus capped group-size bonus):

1. `prey_group_size == 0`, non-finite distance, or `distance_m > alert_radius_m`: `Ignore`.
2. `ApexTerritorial` vs `ApexTerritorial` (including same-species rivals): `ApexTerritorialClash`.
3. Same non-apex species or prey-vs-prey: `Ignore`.
4. Lower `dominance_rank` meeting higher rank: `ScavengeRetreat` downwind.
5. `ForagerHerd` with group >= 5 vs solitary hunter, or group >= 10 vs non-apex hunter: `DefensiveCircle`.
6. `PackPredator` / `NocturnalStalker` closing within ambush fraction (`<= 0.60 * alert_radius_m` for herds, `<= 0.70 * alert_radius_m` for ambient prey) or engaging `CampRaider`: `PackAmbushHunt`.
7. Remaining prey detections: `HerdFleeDownwind`. Equal non-apex predator rivals disengage via `ScavengeRetreat`.

---

## 5. Cross-Sub-Biome Migration Graph (`step_biome_ecosystem_migration`)

All 12 canonical sub-biomes from `godot/data/full_catalog_biome_rules.json` form a symmetric, connected undirected corridor graph (`canonical_sub_biome_corridors`):

| Sub-Biome | Shelter | Forage | Connected Corridors |
| --- | --- | --- | --- |
| `birch_sunlit_grove` | 0.72 | 0.85 | `ancient_dense_pinewood`, `dawncrest_alluvial_farmland`, `highland_windswept_larch`, `mistfen_willow_mire` |
| `ancient_dense_pinewood` | 0.86 | 0.68 | `birch_sunlit_grove`, `highland_windswept_larch`, `mistfen_willow_mire`, `underdark_mycelium_cavern` |
| `mistfen_willow_mire` | 0.70 | 0.76 | `ancient_dense_pinewood`, `birch_sunlit_grove`, `coastal_saltmarsh_harbor`, `underdark_mycelium_cavern` |
| `highland_windswept_larch` | 0.56 | 0.52 | `alpine_frost_ridge`, `ancient_dense_pinewood`, `birch_sunlit_grove`, `cinder_charred_thicket`, `steppe_windgrass_plateau` |
| `alpine_frost_ridge` | 0.42 | 0.25 | `cinder_charred_thicket`, `deepwell_salt_karst_darkriver`, `highland_windswept_larch` |
| `cinder_charred_thicket` | 0.35 | 0.22 | `alpine_frost_ridge`, `amber_canyon_badlands`, `deepwell_salt_karst_darkriver`, `highland_windswept_larch` |
| `coastal_saltmarsh_harbor` | 0.60 | 0.72 | `amber_canyon_badlands`, `dawncrest_alluvial_farmland`, `mistfen_willow_mire` |
| `steppe_windgrass_plateau` | 0.32 | 0.80 | `amber_canyon_badlands`, `dawncrest_alluvial_farmland`, `highland_windswept_larch` |
| `amber_canyon_badlands` | 0.50 | 0.38 | `cinder_charred_thicket`, `coastal_saltmarsh_harbor`, `deepwell_salt_karst_darkriver`, `steppe_windgrass_plateau` |
| `dawncrest_alluvial_farmland` | 0.64 | 0.94 | `birch_sunlit_grove`, `coastal_saltmarsh_harbor`, `steppe_windgrass_plateau` |
| `underdark_mycelium_cavern` | 0.96 | 0.48 | `ancient_dense_pinewood`, `deepwell_salt_karst_darkriver`, `mistfen_willow_mire` |
| `deepwell_salt_karst_darkriver` | 0.94 | 0.34 | `alpine_frost_ridge`, `amber_canyon_badlands`, `cinder_charred_thicket`, `underdark_mycelium_cavern` |

### Migration Drivers and Determinism

Inputs are canonically grouped by `(sub_biome_id, species, tier)` in a `BTreeMap` and folded in deterministic order so slice permutations and duplicate rows always produce identical `Vec<MigrationDecision>` output sorted by descending `urgency_01`:

- `StormAshfallRefuge`: surface ashfall (non-ash-adapted) or severe storm on exposed biomes; seeks highest-shelter / subterranean neighbors while avoiding volcanic biomes.
- `EventPressureShift`: active `WorldEventKind` pushes prey out of raid/mist/apex zones and pushes subterranean predators upward during `SideWellDeepBreach`. `WayfarerMerchantBivouac` calms local tension (+0.05 threat gate).
- `ThreatEvacuation`: `threat_pressure_01 >= 0.60` (`>= 0.85` for `ApexTerritorial`).
- `HungerForagePush`: `hunger_01 >= 0.65`; prey seeks highest `forage_rating`, predators track prey-rich neighbors.
- `OvercrowdingDispersal`: single-population headcount >= 16 or biome total >= 28; disperses toward less crowded corridors.
- `RaidStagingAdvance`: `CampRaider` forces advance toward trade corridors during `WarbandRaidMarch` and `CaravanAmbush`.

---

## 6. Verification

Integration tests live in `rust/seed_core/tests/w18_ecosystem_migration.rs` and assert JSON parity against `godot/data/full_catalog_biome_rules.json`, corridor symmetry/connectivity, all 5 diurnal modes, all 6 encounter outcomes, all 6 migration reasons, permutation invariance, edge sanitization, and serde JSON round-trips.
