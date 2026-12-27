# World Streaming and Multi-Dimensional POI Architecture

Architecture reference describing how wilderness terrain ecology, chunk streaming, camp placement, canonical biome rules, and the decoupled asset expansion resolution service collaborate without creating monolithic GDScript tables.

For the underlying `21 km x 15 km` atlas and ecology-band parity rules see [worldgen_and_biomes.md](worldgen_and_biomes.md). For pack discovery and export see [world_catalog_and_pack_registry.md](world_catalog_and_pack_registry.md). For the single-writer lighting frame and `VfxPool` lifecycle see [streaming_and_lighting.md](streaming_and_lighting.md).

---

## 1. Module Collaboration Flow

```text
godot/data/full_catalog_biome_rules.json (12 sub_biomes, aliases, danger/time weights)
  + optional wave_expansion_biome_catalog_v1.json (generated from content packs)
  |
  v
godot/scripts/world_services/world_expansion_catalog_service.gd
  (WorldExpansionCatalogService: pure RefCounted multi-dimensional asset resolver)
  |
  +--> godot/scripts/seed_ecotone_stream.gd
  |      (patch streaming, MultiMeshInstance3D batching, band-layer intake)
  |
  +--> godot/scripts/seed_wilderness_composition.gd
  |      (deterministic 64m ecology chunks, camp cells, road/lot clearance)
  |
  +--> godot/scripts/world_services/world_streaming_service.gd
         (Service 3/11: wilderness chunk hydration, camp lifecycle, regional stream)
```

Separating data indexing (`WorldExpansionCatalogService`) from spatial planning (`seed_wilderness_composition.gd`) and scene hydration (`seed_ecotone_stream.gd` and `world_streaming_service.gd`) prevents oversized hardcoded ID maps from bloating runtime scripts and allows headless verification with injected dictionaries.

---

## 2. Responsibility Matrix

| Component | Ownership | Must Not Own |
| --- | --- | --- |
| `godot/data/full_catalog_biome_rules.json` | Canonical 12 `sub_biomes`, macro/culture aliases, elevation and canopy bands, ground material hints, lighting moods, danger-tier weights, time-of-day profiles. | Scene node lifecycle or procedural chunk queues. |
| `wave_expansion_biome_catalog_v1.json` (optional generated index) | Sorted `by_sub_biome`, `by_polity`, `by_domain`, `packs`, and `assets` maps emitted by `scripts/export/sync-wave-packs-into-world.mjs`. | Hand-edited overrides or runtime state. |
| `godot/scripts/world_services/world_expansion_catalog_service.gd` | Deterministic seeded queries across all multi-dimensional axes (`sub_biome_id`, `polity_id`, `elevation_m`, `canopy_density`, `region_area_tier`, `danger_tier`, `is_night`). | Direct `Node3D` spawning, `WorldEnvironment` mutation, or `MultiMeshInstance3D` caching. |
| `godot/scripts/seed_wilderness_composition.gd` | Pure presentation planning, `is_camp_cell`, dry-site checks, route/approach footprints, and Rust-parity ecology slot generation (`rust/seed_core/src/ecology_bands.rs`). | Pack filesystem scanning or GPU resource loading. |
| `godot/scripts/seed_ecotone_stream.gd` | Patch enter/leave streaming windows, clump-sized flora batching via `MultiMeshInstance3D`, macro-diorama admission gates, and batch reuse telemetry. | Monster camp AI schedules or settlement polity scoring. |
| `godot/scripts/world_services/world_streaming_service.gd` | Active chunk hydration/dehydration around the focus position, capital exclusion, bearing verification, and handoff to `SeedWorldStream` / `SeedTerrainStreamer`. | Giant hardcoded per-biome building/flora/fauna tables. |

---

## 3. Multi-Dimensional Resolution Axes (`WorldExpansionCatalogService`)

`WorldExpansionCatalogService` extends `RefCounted` (zero scene nodes, zero static `Seed*Node` annotations, zero `ParticleProcessMaterial`) and exposes two hydration paths:

- `load_defaults(biome_rules_path, expansion_catalog_path)`: Loads `res://data/full_catalog_biome_rules.json` and optionally loads `wave_expansion_biome_catalog_v1.json` if present on disk, falling back gracefully when the expansion index has not been generated yet.
- `load_from_dictionaries(biome_rules, expansion_catalog)`: Pure in-memory hydration for deterministic headless verification and tooling.

All selection calls use overflow-safe 32-bit FNV-1a and LCG integer mixing (`fnv1a_32`, `mix_seed_u32`, `lcg_next_u32`, `seeded_pick_indices`, `seeded_weighted_pick_keys`) so results remain invariant across engine versions and stream order.

| Query Method | Key Axes | Selection Contract |
| --- | --- | --- |
| `resolve_sub_biome_profile(sub_biome_id, elevation_m, canopy_density)` | sub-biome, elevation, canopy density | Computes normalized elevation/canopy tiers, ecological tier, turf/duff/moss `surface_kit`, elevation-adapted `tree_species_palette`, `understory_density`, and `lighting_mood` (consumed upstream of `godot/scripts/seed_lighting_frame.gd`). |
| `select_biome_structures(sub_biome_id, polity_id, region_area_tier, seed_val, count)` | sub-biome, polity, area tier, seed | Scales structure mix by settlement/forest size: `"pocket"` selects shrines, ruins, waystones, and campsites; `"expanse"` selects dwellings, lodges, and workshops; `"heartland"` selects taverns, arcane towers, halls, sanctuaries, and enclaves. |
| `select_biome_flora(sub_biome_id, elevation_m, canopy_density, seed_val, count)` | sub-biome, elevation, canopy density, seed | Adapts canopy trees, shrubs, fungi, and groundcover by elevation band and canopy shade while respecting subterranean mycelium/karst flora rules. |
| `select_biome_fauna_and_monsters(sub_biome_id, danger_tier, is_night, seed_val, count)` | sub-biome, danger tier (`0..5`), night flag, seed | Hard-gates apex guardians and dragons to `danger_tier >= 3`, hard-gates nocturnal undead and wraiths to `is_night == true`, and favors peaceful critters/mounts/livestock at low danger tiers. |
| `select_camp_lair_and_props(camp_archetype, lair_tier, seed_val)` | camp archetype (11 canonical templates), lair tier (`T1_outpost`, `T2_camp`, `T3_stronghold`), seed | Pairs a tiered lair structure, biome nest variant, scaled tactical camp traps (`1 / 2 / 3`), and camp life props (`3 / 4 / 5`) using expansion catalog packs first and minimal verified fallbacks when offline. |

---

## 4. Integration Boundaries and Performance Rules

1. **No giant hardcoded tables in streamers**: When adding new Wave packs, run `scripts/export/sync-wave-packs-into-world.mjs` to refresh `wave_expansion_biome_catalog_v1.json` instead of appending long asset arrays inside `world_streaming_service.gd` or `seed_ecotone_stream.gd`.
2. **Macro-diorama isolation**: `seed_ecotone_stream.gd` and `seed_wilderness_composition.gd` hard-reject `macro_diorama` rows from scatter layers so full landmark setpieces never spam procedural patches.
3. **Instancing and batching**: Repeated flora and groundcover resolved through `select_biome_flora` belong in `MultiMeshInstance3D` batches inside `seed_ecotone_stream.gd`, honoring patch hysteresis (`ENTER_M` / `LEAVE_M`) and quality-tier LOD selection.
4. **Lighting single-writer rule**: `resolve_sub_biome_profile` returns pure mood hints only; actual `DirectionalLight3D` and `WorldEnvironment` updates stay exclusively inside `godot/scripts/seed_lighting_frame.gd`.
5. **Determinism over stream order**: Every query derives its shuffle seed solely from explicit biome/camp identifiers and the authoritative world seed, never from global RNG (`randf()`) or camera approach order.
6. **Sub-biome taxonomy lock**: Reuse the 12 canonical `sub_biomes` from `godot/data/full_catalog_biome_rules.json` and alias resolution via `resolve_sub_biome_id`; never introduce a competing biome dictionary.

---

## 5. Verification Checklist

- Service syntax, API surface, determinism helpers, and doc link integrity: `tests/world-expansion-catalog-service.test.js`.
- Sub-biome coupling across terrain, lighting, and ecotone layers: `tests/worldgen-subbiome-coupling.test.js`.
- Cross-subsystem coherence (sub-biomes, lair tiers, docs links, hygiene): `scripts/engineering/check-world-integration-coherence.mjs`.
- Pack discovery and expansion catalog export: `scripts/export/sync-wave-packs-into-world.mjs` and `tests/sync-wave-packs-into-world.test.js`.
- SSOT governance gate: `scripts/engineering/check-repo-ssot-governance.mjs`.
