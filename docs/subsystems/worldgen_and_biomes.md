# Worldgen, Biomes, and Ecology Bands

Authoritative architecture reference for terrain generation, the `21 km x 15 km` world atlas, biome ID mapping, wilderness ecology stratification, and terrain shader/lighting coupling.

---

## 1. Authoritative Data Flow

```text
godot/data/world_atlas_v1.json (14 sites, 7 roads, 2 rivers, 13 belts)
  -> rust/seed_core/src/world_atlas.rs (influence, sampling, route projection)
  -> rust/seed_core/src/world_gen.rs (MultiBiomeId, height/material sampling)
  -> rust/seed_core/src/ecology_bands.rs (6-layer deterministic chunk planner)
  -> rust/seed_gdext/src/world_gen_node.rs (SeedWorldGenNode)
  -> godot/scripts/seed_wilderness_composition.gd (byte-parity GDScript mirror)
  -> godot/scripts/world_services/world_streaming_service.gd (chunk hydration)
  -> godot/shaders/seed_terrain_triplanar_pbr.gdshader + godot/scripts/seed_lighting_frame.gd
```

Secondary authored rules catalog: `godot/data/full_catalog_biome_rules.json` (8 catalog biome buckets + 12 `sub_biomes`).

---

## 2. Biome Taxonomies & Alias Mapping

There are two biome vocabularies across the codebase. Do not add a third; translate cleanly between them:

| `MultiBiomeId` (`rust/seed_core/src/world_gen.rs`) | Code | Catalog Bucket (`full_catalog_biome_rules.json`) | Primary Atlas Belt / Context |
| --- | --- | --- | --- |
| `CoastalBay` | 0 | `coastal_harbor` | Harbor/coastline margins |
| `WildflowerMeadow` | 1 | `emerald_forest` / `urban_capital` (cleared) | `windward_meadows`, `alluvial`, `eastmere_lowlands` |
| `WhisperingForest` | 2 | `emerald_forest` | `silverwoods`, `eastmere_woods` |
| `TerracottaCanyon` | 3 | `arid_desert` | `red_mesa` |
| `HighlandSteppe` | 4 | `steppe_grassland` | `wind_grassland`, `windscar_prairie`, `copper_uplands` |
| `BasaltGorge` | 5 | `volcanic_ash` | Scorched/volcanic gorges |
| `AlpineSnowpeak` | 6 | `highland_alpine` | `snow_divide`, `white_horn_foothills`, `white_horn_range` |
| `MarshFen` | 7 | `emerald_forest` / riparian wetland | `mist_marsh` |
| (Subterranean overlay) | n/a | `deepwell_subterranean` | Deepwell cavern & darkriver layers |

### 13 Authored Atlas Belts (`world_atlas_v1.json`)
`red_mesa`, `wind_grassland`, `snow_divide`, `silverwoods`, `mist_marsh`, `alluvial`, `windward_meadows`, `copper_uplands`, `windscar_prairie`, `white_horn_foothills`, `white_horn_range`, `eastmere_woods`, `eastmere_lowlands`.

### 12 Authored Sub-Biomes (`full_catalog_biome_rules.json`)
- Temperate/forest/wetland: `birch_sunlit_grove`, `ancient_dense_pinewood`, `mistfen_willow_mire`
- Highland/alpine/volcanic: `highland_windswept_larch`, `alpine_frost_ridge`, `cinder_charred_thicket`
- Coastal/steppe/arid/agrarian: `coastal_saltmarsh_harbor`, `steppe_windgrass_plateau`, `amber_canyon_badlands`, `dawncrest_alluvial_farmland`
- Subterranean: `underdark_mycelium_cavern`, `deepwell_salt_karst_darkriver`

---

## 3. Ecology Bands Parity (`ecology_bands.rs` <-> `seed_wilderness_composition.gd`)

`rust/seed_core/src/ecology_bands.rs` stratifies wilderness into deterministic `64.0 m x 64.0 m` chunks sampled on an `8.0 m` lattice (`9 x 9` shared-border nodes):

- `CanopyBand`: forest interior, woodland edge, treeline taper, ridge krummholz, riparian gallery, badland exclusion.
- `GroundcoverBand`: shaded fern/shrub margins, meadow tussocks, cliff-toe moss/scree skirts, riparian reeds, snow-line cushion flora.
- `LithicBand`: bare cliff faces (`slope >= 34 deg`), talus/scree fans (`slope >= 24 deg`), basalt ledges, karst pavements, geothermal sinter.
- `AgrarianBand`: parcel-aligned crop rows (`slope <= 12 deg`), hedgerows, stone walls, irrigation ditches, pastures.
- `EcotoneBlend`: primary/secondary band transition, blend alpha, edge perturbation, micro-habitat tags.

Road/water clearance invariants:
- `ROAD_CORRIDOR_BUFFER_M = 2.5` (no vegetation on carriageway)
- `ROAD_CANOPY_BUFFER_M = 6.0` (open canopy verge)
- `ROAD_FARM_BUFFER_M = 4.0` (farmland setback)

**Parity rule**: `godot/scripts/seed_wilderness_composition.gd` mirrors the hashing, value noise, classifier, synthetic reference source, planner, and canonical SHA-256 digest of `ecology_bands.rs` operation for operation. Any change to thresholds or hashing in one file must be mirrored in the other so `SYNTHETIC_PARITY_DIGESTS` remain identical.

Macro dioramas (`scaleSemantic == "macro_diorama"`, `worldBakeRoute == "landform_recipe"`, or `landform_generator`) are hard-rejected by `admit_catalog_row`.

---

## 4. Terrain Shader & Lighting Coupling

- **Primary terrain shader**: `godot/shaders/seed_terrain_triplanar_pbr.gdshader` (includes `seed_ground_material_v07.gdshaderinc`, `seed_regional_material.gdshaderinc`, `seed_horizon_aerial.gdshaderinc`).
- **Capital paving/relief**: `godot/shaders/capital_cobble_relief.gdshader`, `godot/shaders/seed_distant_relief.gdshader`.
- **Water & atmosphere**: `godot/shaders/seed_water_surface.gdshader`, `godot/shaders/seed_waterfall_volume.gdshader`, `godot/scripts/seed_lighting_frame.gd`.
- **Lighting handoff**: `SeedLightingFrame.resolve_sub_biome_lighting_mood(biome_atmo)` accepts `{ biome_id, sub_biome_id, belt_id, canopy_band, canopy_density, elevation_m }` and applies sub-biome fog, sky/ambient tint, and under-canopy dimming without clobbering quality-tier shadow/SSAO/SDFGI budgets.

---

## 5. Do NOT Reinvent

| Need | Reuse This SSOT | Do Not Build |
| --- | --- | --- |
| Atlas sites, roads, rivers, belts | `rust/seed_core/src/world_atlas.rs` + `godot/data/world_atlas_v1.json` | Hardcoded site coordinates in GDScript |
| Deterministic biome/ecotone scatter | `rust/seed_core/src/ecology_bands.rs` + `godot/scripts/seed_wilderness_composition.gd` | Unseeded `randf()` foliage placement |
| Monster camp cell selection | `is_camp_cell(chunk, seed_value)` in `seed_wilderness_composition.gd` | Per-frame distance spawners |
| Sub-biome atmosphere & fog tint | `SeedLightingFrame.resolve_sub_biome_lighting_mood` | Direct `WorldEnvironment` mutation in chunk loaders |
| Macro relief/cliff landforms | `rust/seed_core/src/relief/` + `rust/seed_core/src/world_gen/landforms/` | Static `macro_diorama` catalog instantiation |
