# 24-Tile 0.05m Micro-Voxel Surface Kit Specification

[World Integration](WORLD_INTEGRATION.md) / [Terrain Stamps](TERRAIN_STAMPS.md) / [Surface Kit Schema](../../data/asset_standards/surface_kit.v1.schema.json)

## 1. Purpose & Spatial Authority

The 24-tile micro-voxel surface kit pipeline (`BLD-SURFACE-BIOME-URBAN-PACK-01` and subsequent ground kits) bridges authored `0.05m` micro-voxel ground beds with Godot 4.7 native `Texture2DArray` PBR shaders (M1-07) and Rust `RoadSurfaceSample` (`kit_primary`, `kit_secondary`) layer tables (M1-05).

- **Authoring source**: `80 x 80` horizontal columns at exact `0.05m` voxel size (`4.0m x 4.0m` physical footprint).
- **Runtime delivery**: Compiled offline into three deterministic `Texture2DArray` layer sets (`surface_albedo`, `surface_normal`, `surface_ormh`) plus `surface_kit_array_manifest.json`.
- **Zero static 4m x 4m GLB tile instantiation**: Surface kits are NEVER instantiated as repeating `4m x 4m` static GLB meshes in the world. Macro/meso relief and structural steps (curbs, gutters, ruts, stairs) are owned by Rust Relief / `SurfacePatch`; micro-surface grain (cobbles, mortar joints, moss, mud, roughness, local puddle capacity) is sampled from the compiled `Texture2DArray`.

## 2. Hard Physical & Resolution Rules

| Constraint | Value | Rationale |
|---|---|---|
| Physical footprint (`sizeM`) | `[4, 4]` meters | Locked to `4m` world UV period (`1 / 4.0 = 0.25` UV per meter). |
| Voxel grid (`grid`) | `[80, 80]` columns | Exact `100%` column coverage (`6,400` solid top columns, zero holes). |
| Voxel pitch (`voxelSizeM`) | `0.05` meters (`50 mm`) | Fixed micro-voxel granularity matching world-scale props and curbs. |
| Derived texture resolution | `160 x 160` (2 texels/voxel, default) or `320 x 320` (4 texels/voxel) | Strictly integer multiples of `80`. Arbitrary scaling is forbidden so physical voxel edges never stretch or blur. |
| Texture filtering target | `filter_nearest_mipmap_anisotropic` | Preserves crisp voxel edges up close while suppressing moire at oblique angles via mipmaps. |
| Normal bevels | 1-texel crisp micro-voxel edge bevels | Produces *Teardown*-style micro-voxel rim highlights at height steps and material joints. |
| Mipmap chain | Box-filtered albedo/ORMH; box-filtered and unit-renormalized normal mips | Prevents normal length collapse and specular shimmer during camera motion. |

## 3. Frozen Sidecar Contract (`surface_kit.v1.schema.json`)

Every surface kit declares a validated sidecar (and is indexed in `surface_kit_array_manifest.json`):

```json
{
  "schemaVersion": 1,
  "id": "sk_capital_cobble_carriageway_01",
  "sizeM": [4, 4],
  "grid": [80, 80],
  "voxelSizeM": 0.05,
  "zones": ["carriageway", "shoulder"],
  "grades": ["post", "rural"],
  "orientation": "road_sd",
  "seamlessMode": "tile_xz",
  "edgeCodes": ["A", "B", "A", "B"],
  "semanticMaterials": ["stone", "soil", "foliage"],
  "heightRangeMm": [-20, 15],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 0
}
```

### 3.1 Frozen `SurfaceZone` Enum (`0..14`)

| Index | Name | Index | Name | Index | Name |
|---:|---|---:|---|---:|---|
| 0 | `natural` | 5 | `greenbelt` | 10 | `trail` |
| 1 | `carriageway` | 6 | `tree_pit` | 11 | `shoulder` |
| 2 | `gutter` | 7 | `frontage` | 12 | `crossing` |
| 3 | `curb` | 8 | `plaza` | 13 | `stairs` |
| 4 | `sidewalk` | 9 | `quay` | 14 | `bridge` |

### 3.2 Frozen `RoadGrade` Enum

`ceremonial`, `commercial`, `residential`, `post`, `rural`, `trail`.

### 3.3 Orientation & Seamless Modes

- `orientation`:
  - `world_xz`: World-aligned XZ coordinates (biomes, plazas, natural ground).
  - `road_sd`: Road centerline arc-length `s` and lateral offset `d` (from `CUSTOM2.xy`).
  - `polar_plaza`: Radial/tangential local plaza coordinate domain.
- `seamlessMode`:
  - `tile_xz`: Wraps seamlessly across both X (`x=0` vs `x=79`) and Z (`z=0` vs `z=79`) borders.
  - `strip_z`: Wraps seamlessly along Z (`z=0` vs `z=79`) while allowing lateral X cross-section variation (e.g., verge, gutter, curb).
  - `hub_4way`: Symmetric across all four borders (`x=0`, `x=79`, `z=0`, `z=79`) for intersections and plaza hubs.
- `edgeCodes`: 4-element edge compatibility code array `[north(-Z), east(+X), south(+Z), west(-X)]`.

## 4. Compiled `Texture2DArray` Layer Channels

The offline compiler (`scripts/export/surface-kit/compile-surface-kits.mjs`) rasterizes top-down `80 x 80` voxel columns into three RGBA8 texture layers per kit:

| Texture Array | Color Space | Channel Layout |
|---|---|---|
| `surface_albedo` | sRGB | `RGB` = authored top-voxel albedo color; `A` = `255` |
| `surface_normal` | Linear | Tangent-space normal `(nx * 0.5 + 0.5, ny * 0.5 + 0.5, nz * 0.5 + 0.5, 1.0)` baked from voxel heightmap with 1-texel crisp micro-voxel bevels; every mip level is box-filtered and renormalized to unit length |
| `surface_ormh` | Linear | `R` = micro-crevice AO from 8-neighbor height occlusion; `G` = semantic material roughness + deterministic micro-variation; `B` = puddle/wetness accumulation mask from local height depressions and material porosity; `A` = normalized relative height mapped from `heightRangeMm` |

## 5. Quality & Dry-Shell Validation Gates

Every kit must pass all compiler checks before entering the `Texture2DArray` manifest:

1. **Exact grid & pitch**: `dimX === 80`, `dimZ === 80`, `voxelSizeMeters === 0.05`, 100% column coverage (`6,400 / 6,400` solid columns).
2. **Color richness**: At least `12` distinct RGB shades on the top surface (rejects flat 2-color camo or untextured slabs).
3. **Seam continuity**: Height delta and color delta across wrapped borders must stay within mode tolerances (`tile_xz`, `strip_z`, `hub_4way`).
4. **Dry-shell compliance**: Zero fluid placeholder voxels (`water`, `oil`, `magma`, `water_surface`, `water_surface_jet`, `brine`, `quenching_oil`, `tar`, `lava`, `molten`) and zero pre-filled fluid containers (`initialMass === 0`). Wetness and puddles are driven dynamically by weather/fluid runtime via the `ORMH.B` puddle mask.

## 6. Verification Commands

```sh
node --check scripts/export/surface-kit/*.mjs
node --test tests/m1-surface-kit-compiler.test.js
```
