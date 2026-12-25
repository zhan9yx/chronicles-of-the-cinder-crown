# Local-scale terrain stamps

This directory holds all 24 classified `terrain_stamp` artifacts extracted from the active voxel asset packs: 3 surveyed road-verge stamps (`pack_c1_biomes_surface_wonders`) and 21 wilderness biome, ruin, waterway, geothermal, and subterranean terrain stamps across the full world catalog.

## Surveyed road-verge stamps (capital & highway approaches)

| Asset | Grid (0.05 m) | Covered columns | Subject voxels | Bed relief |
|---|---:|---:|---:|---:|
| `c5_bio_rutted_cobble_verge_milestone` | 71 x 70 | 3,850 | 5,246 | 0 to 450 mm |
| `c5_bio_mossy_flagstone_terrace_steps` | 76 x 82 | 4,803 | 15,825 | -50 to 950 mm |
| `c5_bio_dry_stone_lichen_field_wall` | 146 x 61 | 6,887 | 51,980 | -50 to 300 mm |

## Wilderness & subterranean terrain stamps (21 biome stamps)

| Asset | Biome | Grid (0.05 m) | Covered columns | Subject voxels | Bed relief |
|---|---|---:|---:|---:|---:|
| `c10_alp_hotspring_steam_pool` | `highland_alpine` | 131 x 125 | 12,911 | 179,181 | -50 to 350 mm |
| `c10_alp_sulfur_warm_mud_spring` | `highland_alpine` | 135 x 127 | 12,826 | 72,254 | -100 to 100 mm |
| `c10_cst_whitesand_conch_bank` | `coastal_harbor` | 62 x 57 | 2,684 | 4,476 | -50 to 50 mm |
| `c10_dsv_bubbling_ash_mud_pot` | `volcanic_ash` | 116 x 112 | 10,001 | 84,726 | 0 to 400 mm |
| `c10_dsv_oasis_clear_stone_fount` | `arid_desert` | 103 x 105 | 8,481 | 37,791 | 0 to 200 mm |
| `c10_dsv_oasis_reed_water_pond` | `arid_desert` | 119 x 101 | 9,162 | 29,348 | 0 to 350 mm |
| `c10_dsv_sulfur_crystal_fumarole` | `volcanic_ash` | 61 x 58 | 2,674 | 15,331 | -50 to 200 mm |
| `c10_run_broken_checker_pavement` | `emerald_forest`, `steppe_grassland` | 80 x 80 | 4,993 | 4,576 | 0 to 150 mm |
| `c10_run_cracked_mosaic_court` | `emerald_forest`, `steppe_grassland` | 120 x 124 | 11,514 | 39,034 | 0 to 100 mm |
| `c10_udk_karst_echo_lotus_basin` | `deepwell_subterranean` | 79 x 78 | 4,790 | 25,319 | -150 to 200 mm |
| `c10_udk_ruin_eddy_cobble_shoal` | `deepwell_subterranean` | 133 x 124 | 12,503 | 60,601 | -350 to 0 mm |
| `c10_udk_ruin_mirror_still_pool` | `deepwell_subterranean` | 59 x 58 | 2,687 | 7,861 | -100 to 0 mm |
| `c10_udk_ruin_vent_cold_fount` | `deepwell_subterranean` | 54 x 54 | 2,263 | 9,460 | -150 to 0 mm |
| `c11_mhb_trk_sickle_scorpion_funnelpit` | `arid_desert` | 115 x 115 | 10,309 | 64,055 | -50 to 300 mm |
| `c5_bio_brook_stepping_stones_driftwood` | `emerald_forest` | 112 x 84 | 9,408 | 57,405 | -100 to 0 mm |
| `c7_dw_rusted_armor_war_causeway` | `deepwell_subterranean` | 109 x 108 | 9,193 | 32,229 | 0 to 150 mm |
| `c8_lnd_moss_hotspring_pool` | `emerald_forest` | 119 x 110 | 9,860 | 102,912 | 0 to 0 mm |
| `c8_lnd_reed_stranded_shoal` | `coastal_harbor` | 105 x 105 | 8,679 | 30,452 | -50 to 0 mm |
| `c8_lnd_sulfur_fumarole_vent` | `volcanic_ash` | 105 x 105 | 8,558 | 27,825 | 0 to 100 mm |
| `c9_clu_upflow_frost_fount` | `steppe_grassland` | 83 x 82 | 5,470 | 20,817 | 0 to 100 mm |
| `c9_clu_vitrified_lightning_pit` | `steppe_grassland` | 100 x 102 | 7,826 | 49,255 | -300 to 0 mm |

## Format & regeneration

Each grid has an exact `0.05 m` cell pitch matching `rust/seed_core/src/relief/stamp_blend.rs` (`SurfaceStamp::from_json`) and `godot/scripts/seed_local_detail_stamp.gd`. `grid.originXM` and `grid.originZM` give the minimum corner in the asset's local frame (`feet_bottom_center`). Sample index is `z * width + x`. `coverage` is `1` for authored bed columns and `0` elsewhere; covered samples report millimetres relative to `referenceYM` and a canonical semantic material ID (`1..=32`, excluding `unknown_solid`, `matte_voxel`, and fluid placeholders).

`geometry.originM` gives the lower XYZ corner of the shared CVOX canvas. Overlay occupied voxels from `geometry.subject` on `geometry.bed` to recover the normalized 50 mm voxel build, colors, and canonical semantic material IDs. `sockets` and `atomicSpec` preserve original interaction socket links.

Runtime bundles live in `godot/data/local_stamps_v1.json`: `entries` keeps the 3 surveyed road-verge stamps for Round 6 capital parity (`headless_r6_local_detail.gd`), and `wildernessEntries` holds all 21 wilderness biome/subterranean stamps for `SeedLocalDetail` wilderness chunk placement across all 13 biome belts.

```sh
node scripts/export/terrain-stamps/extract.mjs --check
node scripts/export/export-local-stamps.mjs
node scripts/export/export-local-stamps.mjs --check
node --test tests/round6-stamps.test.js
node --test tests/local-stamps-wilderness.test.js
```
