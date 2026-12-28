# World Events and Encounters

Authoritative architecture reference for the deterministic regional open-world event and encounter scheduler in `rust/seed_core/src/world_event_scheduler.rs`.

This module links the 12 canonical sub-biomes, T1-T3 monster lairs, Deepwell outer side-wells, atmospheric weather states (including ashfall and fog), NPC daily schedule phases, and settlement raid response alerts into one deterministic open-world event loop. Do not add encounter scheduling logic to `rust/seed_core/src/world_life.rs` (reserved for worksites, 216A power delivery, crew liveness, and spoilage substitution) or duplicate trigger tables in GDScript.

---

## 1. Cross-Wave Integration Map

```text
Wave 1A: 12 Sub-Biomes & Atlas (full_catalog_biome_rules.json, world_atlas_v1.json, ecology_bands.rs)
Wave 1B: T1-T3 Monster Lairs & Deepwell Shafts (world_society_service.gd, deepwell::DEEPWELL_OUTER_SIDE_SHAFTS)
Wave 7C-1: Weather & Ashfall Overlay (daily_jobs::SocietyWeather + is_ashfall / is_foggy)
        |
        v
rust/seed_core/src/world_event_scheduler.rs
  - schedule_regional_world_events(&RegionalEventContext, max_concurrent)
  - advance_world_event_lifecycle(&[ActiveWorldEvent], dt_s)
        |
        +---> recommended_war_alert: WarAlert (Peace | Alert | Raid)
        |       -> Wave 4C-3: npc_social_group::compute_raid_civilian_response
        |       -> Wave 4C-3: npc_social_group::evaluate_social_clusters / assign_tavern_hearth_seats
        +---> hostile_species_hint: Option<WildMonsterSpecies>
        |       -> ecology_ai.rs (35 species AI doctrines & collective camp state machine)
        +---> recommended_lair_tier (0 for peaceful bivouac, 1..=3 for combat lairs)
        +---> landmark_anchor_hint (atlas road/gate anchors, volcanic landmarks, DEEPWELL_OUTER_SIDE_SHAFTS)
```

---

## 2. Canonical Dependencies and Reuse

`world_event_scheduler.rs` introduces zero duplicate domain enums for schedules, weather, alerts, monsters, or Deepwell shafts:

| Concept | Reused SSOT |
| --- | --- |
| Daily schedule phase | `crate::daily_jobs::NpcSchedulePhase` (`Dawn`, `Morning`, `Midday`, `Evening`, `Night`) |
| Weather baseline | `crate::daily_jobs::SocietyWeather` (`Clear`, `Rain`, `Storm`, `Snow`) |
| Ashfall and fog overlays | Explicit `is_ashfall: bool` and `is_foggy: bool` fields on `RegionalEventContext`, matching `crate::npc_social_group` and `world_society_service.gd::_normalize_social_weather` |
| Settlement alert level | `crate::daily_jobs::WarAlert` (`Peace`, `Alert`, `Raid`) |
| Monster species hint | `crate::ecology_ai::WildMonsterSpecies` (35 canonical species) |
| Deepwell side-well anchors | `crate::deepwell::DEEPWELL_OUTER_SIDE_SHAFTS` (14 authored shafts) |

---

## 3. Event Catalog (7 `WorldEventKind` Variants)

| Event Kind | Primary Trigger Condition | Default `WarAlert` | Lair Tier | Anchor Hint Example |
| --- | --- | --- | --- | --- |
| `WarbandRaidMarch` | `lair_raid_pressure >= 0.70` (always outscores non-raid candidates at threshold) | `Raid` | `2..=3` | `<settlement>_outer_gate`, `frontier_warband_corridor` |
| `CinderCultRitualSurge` | `cinder_charred_thicket` + `is_ashfall` (also lower priority in dusk/night ashfall or storm) | `Alert` (`Raid` if tier >= 3 and pressure >= 0.65) | `1..=3` | `labyrinth_12_cindercrown_volcanic_mana_abyss`, `geo_cinder_obsidian_fumarole_spire` |
| `SunkenBellMistProcession` | `mistfen_willow_mire` + `Night` or `is_foggy` (also rainy dusk or foggy coastal night) | `Alert` | `1..=3` | `labyrinth_03_sunken_bell_black_marsh_aqueduct` |
| `SideWellDeepBreach` | `underdark_mycelium_cavern` or `deepwell_salt_karst_darkriver` | `Alert` (`Raid` if pressure >= 0.70 or tier >= 4) | `2..=3` | Validated shaft ID from `DEEPWELL_OUTER_SIDE_SHAFTS` |
| `WayfarerMerchantBivouac` | `Clear` daytime, `!is_ashfall`, `!is_foggy`, trade corridor sub-biome, pressure < 0.70 | `Peace` | `0` (no hostile species) | `<settlement>_road_bivouac`, `grain_road_camp` |
| `CaravanAmbush` | Trade corridors on clear day or `Evening` (or non-subterranean with pressure >= 0.35) | `Alert` (`Raid` if pressure >= 0.70) | `1..=3` | `<settlement>_approach_road`, `copper_crest_defiles` |
| `ApexBeastTerritoryHunt` | Strictly gated to `danger_tier >= 3` across all 12 sub-biomes | `Alert` (`Raid` if pressure >= 0.70) | `3` | `frostspine_apex_crag`, `cindercrown_wyrm_roost`, `deepwell_apex_basin` |

The 12 canonical sub-biomes recognized verbatim from `full_catalog_biome_rules.json` are:
- Temperate/forest/wetland: `birch_sunlit_grove`, `ancient_dense_pinewood`, `mistfen_willow_mire`
- Highland/alpine/volcanic: `highland_windswept_larch`, `alpine_frost_ridge`, `cinder_charred_thicket`
- Coastal/steppe/arid/agrarian: `coastal_saltmarsh_harbor`, `steppe_windgrass_plateau`, `amber_canyon_badlands`, `dawncrest_alluvial_farmland`
- Subterranean: `underdark_mycelium_cavern`, `deepwell_salt_karst_darkriver`

Empty or unknown `sub_biome_id` strings normalize safely to `"unknown"` without panicking.

---

## 4. Determinism, Concurrency, Deduplication, and Cooldowns

- **Hashing**: `compute_region_hash(seed, day_index, phase, sub_biome_id)` combines FNV-1a 64-bit updates with a `xorshift64*` finalizer. Each candidate kind mixes its canonical `as_str()` tag onto the region hash to produce a deterministic `event_id` formatted as `evt:<kind>:<sub_biome>:d<day>:<phase>:<hash8>`.
- **Concurrency cap**: `available_slots = max_concurrent.saturating_sub(active_count)` strictly bounds newly emitted events. Empty/whitespace-only entries in `active_event_ids` are ignored.
- **Deduplication**: Skips candidates whose exact `event_id`, kind string, or `evt:<kind>:<sub_biome>:` prefix already appears in `active_event_ids`.
- **Cooldown suppression**: Skips candidates matching any `EventKindCooldown` entry with finite `remaining_s > 0.0`.
- **Canonical ordering**: Candidates sort strictly by descending `priority_score`, tie-breaking by ascending `event_id`.

---

## 5. Lifecycle State Machine

`advance_world_event_lifecycle(events, dt_s)` advances active instances monotonically:

```text
Spawning ---> Active ---> Resolving ---> Expired
```

- `dt_s` and all numeric timers sanitize non-finite (`NaN`, `+/-Inf`) or negative inputs to `0.0`.
- Inputs are deduplicated and sorted canonically by `event_id` so slice permutation never changes results.
- Setting `resolved_early = true` on a `Spawning` or `Active` event transitions it immediately to `Resolving` while preserving remaining aftermath duration.
- Large `dt_s` values advance cleanly across multiple stages in a single call, emitting every crossed `WorldEventTransition`.
- Crossing into `Expired` appends the ID to `expired_event_ids` and emits one `WorldEventCooldownRecord` into `newly_started_cooldowns` (never re-emitting on subsequent ticks for already-expired events).
- **Settlement `WarAlert` aggregation**:
  - `Spawning` and `Active` contribute their full `recommended_war_alert`.
  - `Resolving` caps `Raid` down to `Alert` so settlements step down from active battle to post-raid watch before returning to `Peace` once `Expired`.
  - Empty or all-expired input returns `WarAlert::Peace`.

---

## 6. Runtime Integration Rules

1. Future GDExtension exposure belongs in `rust/seed_gdext/src/world_director_node.rs` (`SeedWorldDirectorNode`) using `serde_json` payloads matching `RegionalEventContext`, `WorldEventScheduleDecision`, `ActiveWorldEvent`, and `WorldEventTickResult`.
2. GDScript callers (such as `WorldSocietyService`) must hold untyped references (`var director = ...`) and pass `recommended_war_alert` / `settlement_war_alert` directly into civic crowd raid response without re-implementing trigger rules in GDScript.
3. Re-run `rust/seed_core/tests/w17_world_event_scheduler.rs` whenever adjusting trigger thresholds, sub-biome mappings, species hints, or lifecycle transitions.
