# Local-scale terrain stamps

The three Round 6 samples come from the active `pack_c1_biomes_surface_wonders` builds. The extractor captures each authored bed immediately before the subject is added and checks the completed probe against the catalog's LOD0 build.

| Asset | Grid | Covered columns | Subject voxels | Bed relief |
|---|---:|---:|---:|---:|
| `c5_bio_rutted_cobble_verge_milestone` | 71 × 70 | 3,850 | 5,246 | 0 to 450 mm |
| `c5_bio_mossy_flagstone_terrace_steps` | 76 × 82 | 4,803 | 15,825 | −50 to 950 mm |
| `c5_bio_dry_stone_lichen_field_wall` | 146 × 61 | 6,887 | 51,980 | −50 to 300 mm |

Each grid has a 0.05 m cell pitch. `grid.originXM` and `grid.originZM` give the minimum corner in the active asset's local frame. The sample index is `z * width + x`. `coverage` is 1 for authored bed columns and 0 elsewhere. Covered samples report millimetres above or below `referenceYM`, the lower median elevation of the bed boundary, and the canonical semantic material ID at the bed surface. Uncovered samples have zero height and material. `axisXZ` is the surveyed longitudinal unit vector. The milestone uses +Z along the road, the steps use −Z uphill, and the wall uses +X along its run.

`geometry.originM` gives the lower XYZ corner of the shared CVOX canvas in the active pivot frame. Overlay occupied voxels from `geometry.subject` on `geometry.bed` to recover the active colors, canonical material IDs and occupied cells. The subject retains the milestone, stairs and wall at their original size, including details that overlap the bed. Place the subject and the source `sockets` with the same translation, rotation and Y datum as the bed stamp. For a placement with zero at `referenceYM`, subtract `referenceYM` from every original local Y. `atomicSpec` preserves each port's original link to its socket.

The exporter requires a `world_scale` catalog record with `previewOnlyMesh: false`, mode `terrain_stamp`, and a surveyed authoring boundary. The three rows retain their catalog `pending_cloud_review` status. This package records source builds, files and local proof. Live placement and visual acceptance are tracked by their respective integration gates.

```sh
node scripts/export/terrain-stamps/extract.mjs
node scripts/export/terrain-stamps/extract.mjs --check
node --test tests/round6-stamps.test.js
node scripts/export/terrain-stamps/preview.mjs
```

The PNGs in `artifacts/round6/stamps/` show bed, subject and recomposed voxels from left to right. Views from top to bottom look from +Y, +Z and −X, with a common local frame across columns.
