# Pilot Megacity Spatial Contract (`406A` / `pilot_port_hydro_megacity`)

> **Status**: `STAGE_1_QUANTITATIVE_DRAFT_PENDING_VISUAL_SIGNOFF` (Neutral Greybox & Quantitative Parameters Only; Canonical Lore Unlocked Only After Visual Sign-Off)
> **Authoritative Quantitative Source**: [`site_plan_metrics.json`](./site_plan_metrics.json)
> **Construction Specification**: [`construction_blueprint_spec.md`](./construction_blueprint_spec.md)
> **Compiler**: `scripts/export/compile-city-plan.mjs` (`compile_city(approvedPlan, cards)`)

## 1. Coordinate Frame and Modular Grid

- **Origin `(0, 0, 0)`**: Twin-Arch Sea Gate (`L01`) south fortified seawall centerline at `Y = 0.0 m` (Mean Sea Level).
- **City-Local Core Domain**: `X in [-900, +900] m` (`1,800 m` East-West), `Z in [0, +1,400] m` (`1,400 m` South-North), `Y in [-6.0, +184.0] m` (harbor seabed `-6.0 m`, crown peak `+184.0 m`).
- **Godot 3D Right-Handed Mapping**: `godotPos = (x, y, -z)` so `+X` remains East, `+Y` remains Up, and `-Z` points North with zero East/West mirroring.
- **Voxel & Structural Bay Modulus**: `1 voxel = 0.0625 m` (`16 voxels/m`); `1 structural bay = 4.0 m` (`64 voxels`); half-bay `2.0 m` for portals and corners only.
- **Stair & Clearance Invariants**: Avatar height `1.75 m`, capsule radius `0.30 m`, `maxStepUp = 0.30 m`; stair riser `0.1875 m` (`3 voxels`) by tread `0.375 m` (`6 voxels`), max local slope `26.57 deg`, spine unit `MC-09` (`14 m x 16 m x 4 m`, effective slope `14.04 deg`).

## 2. Six Monotonic Terraces (`Tier 0..Tier 5`)

| Tier | Datum `Y` (m) | Walkable Band (m) | Primary Role |
|---|---:|---|---|
| Tier 0 | `0.0` | `2.0..6.0` | Deep-water harbor bay, Twin-Arch Sea Gate, west ship locks |
| Tier 1 | `+12.0` | `10.0..24.0` | Harbor bridge, customs arcade, port market and quays |
| Tier 2 | `+38.0` | `32.0..58.0` | West gorge aqueducts, hydro-mills, terraced artisan guild town |
| Tier 3 | `+78.0` | `74.0..108.0` | Inner blind-arcade rampart, check gatehouse, merchant terrace |
| Tier 4 | `+136.0` | `132.0..144.0` | Acropolis colonnaded civic plaza, domed civic hall, twin spires |
| Tier 5 | `+152.0` | `148.0..160.0` (peak `+184.0`) | Eastern cliffside keep and high acropolis reservoir |

## 3. Six Asymmetric Districts (`Zone A..Zone F`) and Entry Class Accounting

- **Zone A** (`Tier 0`, `x: -750..+550, z: 0..320`): `84` plots (`4` Hero, `8` secondary enterable, `72` facade shells).
- **Zone B** (`Tier 1`, `x: -220..+780, z: 300..520`): `420` plots (`3` Hero, `17` secondary enterable, `400` facade shells).
- **Zone C** (`Tier 1-2`, `x: -800..-220, z: 260..1050`): `360` plots (`4` Hero, `16` secondary enterable, `340` facade shells).
- **Zone D** (`Tier 2`, `x: -220..+780, z: 520..800`): `780` plots (`3` Hero, `27` secondary enterable, `750` facade shells).
- **Zone E** (`Tier 3`, `x: -220..+780, z: 800..1150`, excluding `Zone F`): `540` plots (`2` Hero, `18` secondary enterable, `520` facade shells).
- **Zone F** (`Tier 4-5`, `x: +80..+660, z: 950..1380`): `46` plots (`4` Hero, `12` secondary enterable, `30` facade shells).
- **Strict Entry Class Totals**: `20` Hero landmarks (`11` `FULL_INTERIOR`, `9` `PARTIAL_INTERIOR`), `98` secondary enterable buildings, `2,112` core `FACADE_SHELL` plots (`1,670` in amphitheater Zones B+D+E), plus `220` outer ridge/farmstead shells (`MC-20`) = `2,450` total structure instances. Facade shells are never counted as enterable interiors.

## 4. Ceremonial Axis, View Cones, Service Radii and Port/Tax Flow

- **Ceremonial Spine**: Continuous no-teleport pedestrian climb (`1,150 m` harbor-to-civic-hall, `1,380 m` harbor-to-keep) through 7 ordered waypoints (`L05 -> L07 -> L06 -> L12 -> L15 -> L17 -> L20`).
- **Seven Fixed View Cones**: `V1` (outer skyline) through `V7` (millhouse interior look-out), each bound to explicit city-local and Godot 3D camera coordinates and target landmarks.
- **Port & Tax Flow**: `L01` Sea Gate -> `L02` Ship Locks -> `L04` Wharf -> `L06` Maritime Customs Arcade (`5.0%`) -> `L07` Bonded Cargo Exchange -> `L13` Artisan Guildhall -> `L15` Inner Check Gatehouse -> `L17` Civic Hall Treasury (`12.0%` cumulative nominal tariff chain).

## 5. Hydraulic and Co-Creation Gate Invariants

- **Zero Baked Static Water**: Every built `fluidContainer` across `L01..L20` MUST enforce `closedShell === true` and `initialMass === 0`.
- **Dual Strictly Descending Gravity Chains**:
  - East Acropolis branch (`L19 +154 m -> L17 +136 m -> L14 +60 m -> L06 +13 m -> L01 0.0 m`).
  - West Gorge branch (`L11 +72 m -> L09 +60 m -> L10 +44 m -> L08 +34 m -> L02 +4 m -> L01 0.0 m`).
- **Co-Creation Gate**: While `status` remains `STAGE_1_QUANTITATIVE_DRAFT_PENDING_VISUAL_SIGNOFF`, `compile_city` outputs `buildMode = "neutral_greybox"` and `canonicalLoreLocked = false`. Fixed hub coordinates and `planDigest` remain invariant across world seeds.
