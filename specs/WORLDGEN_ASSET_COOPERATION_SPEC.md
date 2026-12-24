# Worldgen Asset Cooperation Specification (Canonical Entry Point)

> **Canonical Index**: [specs/README.md](README.md)
> **Full Authoritative Specification**: [WORLDGEN_ASSET_COOPERATION_SPEC.md](../docs/architecture_research/WORLDGEN_ASSET_COOPERATION_SPEC.md)
> **Related Standards**: [VISUAL_TARGET_ASSET_STANDARDS.md](VISUAL_TARGET_ASSET_STANDARDS.md) | [Skill 21](../docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md)

---

## Core Cooperation Contract

1. **Engine Places World, Assets Supply Local Pure-Data Contracts**:
   - Coordinates in meters (`X, Y, Z`, `+Y` up; plot plane `X, Z`).
   - Assets must never bake world coordinates, camera angles, terrain slabs, static fake water, or baked weather/shadows.
   - Fixed doors, wells, bridge abutments, and load-bearing supports must never shift across LODs or seasons.
2. **Three Required Geometric Truths per Building/Structure**:
   - Grounded load-bearing footprint (`bearingLoopsXZ`, `supports[]`, `belowGrade[]`),
   - Reserved clearance envelope (`voidLoopsXZ`, `overhangs[]`, `sweeps[]`),
   - Walkable portals (`entries[]`: threshold XYZ, outward horizontal normal, clear width >= 1.25 m, clear height >= 2.25 m, exterior approach, interior landing, door swing).
3. **Dry Containers & Modularity**:
   - All basins, wells, fountains, millraces, and troughs ship as closed dry shells (`initialMass: 0`) with `fluidContainers` / `fluidSources` / `hydroRotors` sidecars.
   - Standard buildings keep `0.0625 m` voxel pitch; structures > 16 m split cleanly into zero-seam modules.

## Host Survey & Verification Command

```sh
godot --headless --path godot --script res://tests/headless_civil_works.gd -- --asset-survey
```

Read the complete 5-building re-measurement table, `worldgenSurvey` manifest schema, city/town/wilderness assembly matrix, and placement solver rules in [docs/architecture_research/WORLDGEN_ASSET_COOPERATION_SPEC.md](../docs/architecture_research/WORLDGEN_ASSET_COOPERATION_SPEC.md).
