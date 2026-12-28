# Interior Architecture, 24-Layer Micro-Voxel PBR Material & Cloud Asset Admission Specification (`WP-INT-1`)

> **Status**: Frozen Canonical Standard (`v1`)  
> **Scope**: All instanced interior spaces (6 core non-cube topologies + extensible future topologies, 5 roof profiles, 14 standard building archetypes), the isolated 24-layer `320x320` micro-voxel PBR interior `Texture2DArray` atlas (`interior_binding.v1.json`), Cloud Web Session surface swatch waves (`INT-M01..M12`, 1,080 swatches), and Cloud Web Session 3D interior soft-furnishing/wall-decor waves (`INT-D01..D04`, 140 sculpted props).  
> **Enforcement Gate**: `node scripts/engineering/check-interior-assets.mjs --strict`

---

## 1. Visual & Architectural Design Tenets

1. **Zero Flat Plastic Shoeboxes**: Every interior shell uses non-cube spatial topology (`CompactSingle`, `LShapeMultiRoom`, `TShapeAlcoveHall`, `SunkenHearthPit`, `LoftMezzanine`, `OctagonalVaultedHall`, or custom registered topologies), distinct roof silhouettes (`ExposedBeamDeck`, `PitchedAFrameTruss`, `RibbedStoneBarrelVault`, `CofferedNobleCeiling`, `OculusSkylightDome`), **5-layer composite wall anatomy**, and **`0.375 m` deep recessed windows and doors**.
2. **Tactile `0.05 m` Micro-Voxel PBR Surfaces**: Every wall, floor, wainscot, ceiling, beam, hearth, rug, and leaded glass surface samples the dedicated isolated 24-layer `Texture2DArray` (`interior_albedo_array`, `interior_normal_array`, `interior_ormh_array`) with visible 5 cm voxel mottling, crisp wood grain / mortar / damask weave relief, per-texel roughness variation, and baked micro-crevice AO.
3. **Voxel Micro-Modulus & Walkability Alignment**:
   - Shell geometry pitch: `0.0625 m` (primary architectural module `0.5 m` / `1.0 m`, story step `0.25 m`).
   - Stair geometry: `0.1875 m` riser height x `0.3125 m` tread depth; `SunkenHearthPit` drops `-0.5625 m` (3 exact steps).
   - Wall thickness & window/door reveals: `0.375 m` minimum deep reveal with projecting sill (`+0.0625 m`) and stone/timber lintel or stepped voxel arch.
   - Dry-shell iron law: Baths, basins, troughs, and fountains inside interiors MUST be dry closed shells with `initialMass == 0` and zero fluid placeholder materials (`water`, `oil`, `magma`, `lava`, etc.).
4. **Dramatic Cool-vs-Warm Teardown Lighting**:
   - Low cool ambient fill (`ambient_energy 0.14..0.24`, cool slate-blue tint) so rooms never wash out flat.
   - Directional cool skylight `SpotLight3D` entering through recessed windows (`cast_shadow = ON` on key windows) paired with lightweight angled volumetric sunbeam shafts (custom geometric/shader quads, zero GPU particle process materials).
   - Warm localized hearth / forge / chandelier lights (`Color(1.0, 0.50, 0.18)` to `Color(1.0, 0.78, 0.46)`) + pre-baked vertex corner/floor/beam AO in `COLOR`.

---

## 2. Core 24-Layer Isolated Interior PBR Atlas (`interior_binding.v1.json`)

Strictly isolated from outdoor ground/road `surface_binding.v2.json` (`0..23`) and exterior `facade_binding.v1.json` (`0..15`):
- `contractId`: `"seed_interior_binding_v1"`, `schemaVersion`: `1`
- `isolatedArray`: `true`, `forbidBaseLayerOverwrite`: `true`, `forbidFacadeLayerOverwrite`: `true`
- Physical tile: `4.0 m x 4.0 m` (`80 x 80` micro-voxels @ `0.05 m`), baked at **`320 x 320` RGBA8** (`4` texels/voxel) with full box-filtered linear/unit-renormalized mip chains.
- Channels:
  - `interior_albedo_array` (sRGB RGBA8): rich multi-tone voxel palette (`>= 12` distinct top-surface RGB colors per layer, luminance std-dev `>= 0.035`).
  - `interior_normal_array` (Linear Tangent-Space RGBA8): 1-texel crisp micro-voxel edge bevels and unit-renormalized mip chain.
  - `interior_ormh_array` (Linear RGBA8): `R = crevice AO`, `G = PBR roughness`, `B = specular/metallic/wear mask`, `A = normalized relative height` (range `>= 0.12`).

| Layer | `kitId` | `shaderConst` | `slotKind` | Primary Use |
| :---: | --- | --- | --- | --- |
| `0` | `int_floor_oak_wide_planks` | `SEED_IN_KIT_FLOOR_OAK_WIDE_PLANKS` | `flooring` | Tavern, shop, customs default |
| `1` | `int_floor_pine_rustic_boards` | `SEED_IN_KIT_FLOOR_PINE_RUSTIC_BOARDS` | `flooring` | Peasant home, loft, barracks |
| `2` | `int_floor_walnut_herringbone` | `SEED_IN_KIT_FLOOR_WALNUT_HERRINGBONE` | `flooring` | Noble hall, library, fine shop |
| `3` | `int_floor_slate_soot_flagstone` | `SEED_IN_KIT_FLOOR_SLATE_SOOT_FLAGSTONE` | `flooring` | Forge, alchemy, cellar, guardhouse |
| `4` | `int_floor_marble_diamond_inlay` | `SEED_IN_KIT_FLOOR_MARBLE_DIAMOND_INLAY` | `flooring` | Temple, noble hall, bathhouse walk |
| `5` | `int_floor_terracotta_kitchen_tile` | `SEED_IN_KIT_FLOOR_TERRACOTTA_KITCHEN_TILE` | `flooring` | Kitchen, bakery, apothecary |
| `6` | `int_wall_aged_lime_plaster` | `SEED_IN_KIT_WALL_AGED_LIME_PLASTER` | `wallpaper` | Tavern, home, shop default |
| `7` | `int_wall_rough_stone_masonry` | `SEED_IN_KIT_WALL_ROUGH_STONE_MASONRY` | `wallpaper` | Alchemy, cellar, barracks, forge |
| `8` | `int_wall_smoked_hearth_brick` | `SEED_IN_KIT_WALL_SMOKED_HEARTH_BRICK` | `hearth_masonry` | Chimney breast, bakery, forge wall |
| `9` | `int_wall_dressed_ashlar_interior` | `SEED_IN_KIT_WALL_DRESSED_ASHLAR_INTERIOR` | `wallpaper` | Temple, guild hall, noble stone |
| `10` | `int_wall_damask_brocade_wallpaper` | `SEED_IN_KIT_WALL_DAMASK_BROCADE_WALLPAPER` | `wallpaper` | Noble parlor, fine merchant shop |
| `11` | `int_wall_cedar_vertical_boarding` | `SEED_IN_KIT_WALL_CEDAR_VERTICAL_BOARDING` | `wallpaper` | Harbor customs, woodland lodge |
| `12` | `int_wainscot_oak_paneled_dado` | `SEED_IN_KIT_WAINSCOT_OAK_PANELED_DADO` | `wainscot` | Tavern, study, guild, noble dado |
| `13` | `int_wainscot_stone_sockle_base` | `SEED_IN_KIT_WAINSCOT_STONE_SOCKLE_BASE` | `wainscot` | Shop, alchemy, forge, warehouse |
| `14` | `int_timber_structural_beam_oak` | `SEED_IN_KIT_TIMBER_STRUCTURAL_BEAM_OAK` | `trim_molding` | Structural posts, 45-deg braces, trusses |
| `15` | `int_trim_carved_molding_walnut` | `SEED_IN_KIT_TRIM_CARVED_MOLDING_WALNUT` | `trim_molding` | Baseboard, chair rail, crown, casings |
| `16` | `int_ceiling_dark_plank_deck` | `SEED_IN_KIT_CEILING_DARK_PLANK_DECK` | `ceiling` | Exposed beam & pitched roof liner |
| `17` | `int_ceiling_plaster_between_joists` | `SEED_IN_KIT_CEILING_PLASTER_BETWEEN_JOISTS` | `ceiling` | Study, bright parlor, coffered bay |
| `18` | `int_ceiling_ribbed_stone_vault` | `SEED_IN_KIT_CEILING_RIBBED_STONE_VAULT` | `ceiling` | Forge, temple, cellar barrel vault |
| `19` | `int_hearth_firebrick_soot_arch` | `SEED_IN_KIT_HEARTH_FIREBRICK_SOOT_ARCH` | `hearth_masonry` | Firebox lining & arch voussoirs |
| `20` | `int_forge_riveted_cast_iron` | `SEED_IN_KIT_FORGE_RIVETED_CAST_IRON` | `hearth_masonry` | Riveted forge hood & iron metalwork |
| `21` | `int_bath_glazed_mosaic_tile` | `SEED_IN_KIT_BATH_GLAZED_MOSAIC_TILE` | `flooring` | Dry bath basin & tiled interior wall |
| `22` | `int_textile_woven_rug_tapestry` | `SEED_IN_KIT_TEXTILE_WOVEN_RUG_TAPESTRY` | `rug_weave` | Woven floor runners, carpets, drapes |
| `23` | `int_window_leaded_diamond_glass` | `SEED_IN_KIT_WINDOW_LEADED_DIAMOND_GLASS` | `window_glass` | Recessed leaded diamond window pane |

### 2.1 Vertex & Shader Channel Contract (`seed_interior_surface.gdshader` & `FLAG_INTERIOR_ARRAY_V1`)
- `UV` (`ARRAY_TEX_UV`): Metric surface coordinates in meters (`4.0 m` = `1.0` UV tile). Walls use continuous corner coordinates `(run_m, -y_m)` for `0.0 m` 90-degree corner seam error; floors/ceilings use `(x_m, z_m)`; pitched roofs/vaults use `(along_ridge_m, down_slope_m)`.
- `UV2` (`ARRAY_TEX_UV2`):
  - `UV2.x`: Integer interior layer index (`0..23`, or runtime registered extension layer index).
  - `UV2.y`: Architectural surface role ID (`0=floor`, `1=baseboard`, `2=wainscot`, `3=upper_wall`, `4=crown_cornice`, `5=ceiling`, `6=beam_column`, `7=hearth_masonry`, `8=window_glass`, `9=rug_textile`). Enables `< 0.1 ms` `RoomCustomizer` uniform layer overrides per role!
- `COLOR` (`ARRAY_COLOR`):
  - `COLOR.rgb`: Per-vertex linear tint multiplier (subtle warmth/patina, default `(1, 1, 1)`).
  - `COLOR.a`: Pre-baked architectural contact AO (`0.38..1.0`, darkest in wall-wall corners, floor-wall skirt junctions, and under beams/cornices).
- Offline CPU PBR Replay: `FLAG_INTERIOR_ARRAY_V1 = 1u << 5` in `round4-cpu.cpp` samples `interior_kits.bin` (`V5TXPK01` 24-layer pyramid) using the exact same `UV`, `UV2`, and `COLOR` channels.

---

## 3. Extensible Floorplan Topology & Roof Profile Standard

Schema: [`data/asset_standards/interior_topology.v1.schema.json`](../../data/asset_standards/interior_topology.v1.schema.json)  
Registry Data: [`data/worldgen/interior_topologies.v1.json`](../../data/worldgen/interior_topologies.v1.json)  
Runtime Loader: `godot/scripts/seed_interior_topology_registry.gd`

To add a new floorplan topology or archetype in future waves, authors DO NOT modify shell switch statements:
1. Declare a new topology entry in `interior_topologies.v1.json` (or any addon pack JSON) with `footprintKind`, `zones[]`, `openings[]`, optional `sunkenPit` / `mezzanine` / `columns`, and `supportedRoofProfiles[]`; OR
2. Call `SeedInteriorTopologyRegistry.register_topology(id, spec)` / `register_roof_profile(id, builder)` at runtime.
3. Every topology MUST emit a valid `RoomKit PartGraph` dictionary (`floors`, `rooms`, `openings`, `stairs`, `obstacles`) aligned with `rust/seed_core/src/room_kit.rs` so `SeedPropDresser` and Jolt Physics consume it identically.

---

## 4. Cloud Web Session Admission Contracts (`INT-M` & `INT-D`)

Machine-readable schema: [`data/asset_standards/interior_surface_library.v1.schema.json`](../../data/asset_standards/interior_surface_library.v1.schema.json)

### 4.1 `INT-M01..M12` Interior PBR Surface Swatch Module Contract (1,080 Swatches)
Every Cloud Web Session material wave module (`.mjs` / `.js`) MUST export:
- `export const WAVE_ID` — pattern `^INT-M(0[1-9]|1[0-2])(?:_[a-z0-9_]+)?$`
- `export const INTERIOR_SURFACE_SWATCHES = [ ... ]` where each swatch provides:
  - `id`: unique snake_case ID (`^[a-z][a-z0-9_]{3,95}$`)
  - `displayNameZh`, `displayNameEn`: clean player-facing bilingual names (no raw snake_case, no emoji, no middle-dot separators)
  - `slotKind`: one of `'flooring' | 'wallpaper' | 'wainscot' | 'ceiling' | 'hearth_masonry' | 'rug_weave' | 'window_glass' | 'trim_molding'`
  - `subKind`: specific craft sub-family (e.g., `'herringbone_parquet'`, `'floral_damask'`, `'paneled_oak_dado'`)
  - `culture`: canonical culture tag (`'morningstar'`, `'ironvein'`, `'verdant'`, `'frosthold'`, `'sunspire'`, `'freeport'`, `'universal'`)
  - `wealthTier`: integer `1..3` (`1=humble`, `2=burgher/guild`, `3=noble/grand`)
  - `wearState`: `'pristine' | 'lived_in' | 'weathered' | 'soot_stained' | 'ancient'`
  - `roomTypes`: non-empty array of canonical `room_archetype` IDs
  - `voxelPitchM`: `0.05`
  - `tileSizeM`: `4.0`
  - `gridSize`: `80`
  - `semanticMaterialId`: canonical semantic material key or numeric ID (never fluid placeholder, never `matte_voxel` / `unknown_solid`)
  - `paletteHex`: array of `>= 4` distinct `#RRGGBB` hex colors
  - `roughnessRange`: `[minR, maxR]` within `[0.08, 0.98]`, `minR <= maxR`
  - `metallicRange`: `[minM, maxM]` within `[0.0, 1.0]`, `minM <= maxM`
  - `normalStrength`: number in `[0.25, 2.0]`
  - `aoStrength`: number in `[0.15, 1.0]`
  - `patternType`: non-empty pattern family identifier
  - `patternParams`: plain object of deterministic recipe parameters
  - `seamlessVerified`: `true`
  - `renderTile(u, v, xVox, yVox, seed)`: deterministic pure function returning `{ colorHex | rgb, height, roughness, metallic?, ao?, materialKey? }` for normalized `u, v in [0, 1)` and integer voxel `xVox, yVox in [0, 79]`.

#### Mandatory Automated Quality Gate Thresholds (`check-interior-assets.mjs`)
Every `INT-M` swatch is sampled across `80 x 80` and MUST pass:
1. `paletteHex.length >= 4` distinct hex colors and `>= 12` effective rendered RGB shades across the tile.
2. **Luminance standard deviation `>= 0.035`** (rejects flat washed-out plastic color blocks).
3. **Normalized relative height range (`max(height) - min(height)`) `>= 0.12`** (guarantees crisp normal/bevel relief).
4. **Toroidal seamless wrap check**: mean RGB border delta `<= 48.0` and mean border height delta `<= 0.25` across both `x=0 <-> x=79` and `y=0 <-> y=79`.
5. **Dry-shell compliance**: zero fluid placeholder material keys.

### 4.2 `INT-D01..D04` 3D Interior Soft-Furnishing & Wall-Decor Contract (140 Assets)
Every Cloud Web Session 3D interior decor asset descriptor MUST include an `interiorPlacement` block:
```json
{
  "interiorPlacement": {
    "mountType": "wall_mounted",
    "wallClearanceM": 0.02,
    "roomTypes": ["tavern_inn", "shop_market_interior"],
    "cultures": ["morningstar", "freeport"],
    "wealthTiers": [1, 2],
    "roomCustomizerKind": "banner",
    "surfaceSlots": ["wall_upper", "wall_mid"]
  }
}
```
- `mountType`: strictly one of `'floor_flat' | 'floor_rug' | 'wall_mounted' | 'ceiling_hanging' | 'tabletop_clutter'`
- `wallClearanceM`: finite number in `[0.0, 2.0]` (`>= 0.0` flush offset; `floor_rug` must also respect hearth apron clearance at placement time)
- `roomTypes`: non-empty array of canonical room archetypes
- `cultures`: non-empty array of canonical culture tags
- `wealthTiers`: non-empty array of unique integers in `1..3`
- `roomCustomizerKind`: either `null` or one of `RoomCustomizer`'s allowed part kinds (`window`, `shutter`, `railing`, `wallpaper`, `flooring`, `wainscot`, `ceiling`, `pillar`, `door`, `banner`, `signboard`)
- `surfaceSlots`: non-empty array of semantic attachment slots (e.g., `floor_center`, `floor_hearth_apron`, `wall_mid`, `wall_upper`, `ceiling_beam`, `tabletop`, `countertop`, `sill_ledge`).

---

## 5. Runtime Extension API (`SeedInteriorMaterialBinding` & `SeedInteriorTopologyRegistry`)

- **Materials**: `SeedInteriorMaterialBinding.register_material_pack(pack_id, layers_meta)` registers additional baked `INT-M` material packs alongside the core 24 layers and automatically exposes them to `resolve_part_asset_to_layer(asset_id)` for `RoomCustomizer` hot-swap (`< 0.1 ms` uniform update).
- **Topologies**: `SeedInteriorTopologyRegistry.register_topology(id, spec)` and `register_roof_profile(id, builder)` allow adding new floorplans (e.g., `CourtyardCloister`, `SplitLevelAtelier`) purely via data or compact builder callbacks without editing `SeedInteriorShellKit`.
