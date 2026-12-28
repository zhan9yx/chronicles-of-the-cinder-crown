# Modular Infrastructure Snap-Kit Specification

[Specifications Index](../README.md) / [World Integration](WORLD_INTEGRATION.md) / [Surface Kit](SURFACE_KIT.md) / [Modular Snap-Kit Schema](../../data/asset_standards/modular_snap_kit.v1.schema.json)

## 1. Purpose and Scope

This specification freezes the canonical **Modular Infrastructure Snap-Kit** ("Lego-style" snap assembly) contract across all six repeatable linear and branching civil-works families in *Chronicles of the Cinder Crown*:

1. **`bridge`** — River, gorge, highway, foot, and canal bridges.
2. **`arcade`** — Covered arcades, cloisters, colonnades, snowsheds, and sloped street galleries.
3. **`wall_aqueduct`** — Capital curtain walls, town battlements, corner bastions, gatehouses, wall stairs, and elevated stone aqueducts.
4. **`stair_terrace`** — Grand processional stair flights, mid landings, balustrades, and terrace retaining flanks.
5. **`quay_pier`** — Stone harbor quays, timber piers, boardwalks, mooring T-heads, and deepwater piling bays.
6. **`rural_barrier`** — Dry-stone walls, split-rail fences, iron canal railings, palisades, and sculpted hedgerows.

Every modular kit piece exports pure-data `modularKit` sidecar metadata embedded in `godot/assets/catalog/<entryId>.meta.json` (zero parallel sidecar files), validated deterministically by `scripts/engineering/check-modular-snap-kit.mjs`, and assembled at runtime by `SeedModularSpanAssembler` (`godot/scripts/seed_modular_span_assembler.gd`) over arbitrary spans (`12 m`, `36 m`, `96 m`, `160 m+`) with zero mesh stretching, zero floating piers, `<= 6` batched draw calls, and 100% walkable hollow underpasses and decks.

## 2. Canonical Grid, Pitch, and Alignment Laws

| Constraint | Frozen Value | Rationale |
|---|---|---|
| **Macro voxel pitch** (Families 1 to 5) | `0.0625 m` (`1/16 m`, `62.5 mm`) | Matches Unified Asset Standard Skill 21 and existing `mc01..mc20` kits; eliminates legacy `0.05/0.04/0.025/0.02 m` fragmentation. |
| **Micro barrier pitch** (Family 6) | `0.03125 m` (`1/32 m`) or `0.0625 m` | Exact 2:1 sub-harmonic of `0.0625 m` for thin iron rails, split-rail timber, and palisade posts. |
| **Canonical linear span (`spanM`)** | Exact multiple of `2.0 m` (`2`, `4`, `6`, `8`, `12`, `16 m`) | Exact integer macro voxel width `W = spanM / voxelPitchM`; guarantees flush tiling with zero fractional drift. |
| **Catalog origin (`originMode`)** | `bottom_center` | `x in [-spanM/2, +spanM/2]`, `y = 0` at module datum, `z in [-widthM/2, +widthM/2]`. `start` lies at `x = -spanM/2`, `end` at `x = +spanM/2`. |
| **Joint seam continuity** | `<= 0.002 m` (3D socket gap), `<= 0.005 m` (deck top step) | Integer-millimeter socket mating aligned with `complex_fit.rs`; zero avatar snagging. |
| **Stair geometry harmony** | `STAIR_RISER_M = 0.1875 m`, `STAIR_TREAD_M = 0.375 m`, `STAIR_MAX_RISERS = 16` | Locked to `SeedStreetBuilder`: `16` risers yields exact `6.0 m` run x `3.0 m` rise (`3` voxels riser x `6` voxels tread at `0.0625 m`). |
| **Dry-shell water law** | Zero baked static water voxels | Aqueduct flumes, bridge piers, and quay faces remain dry structural shells; runtime physics drives all dynamic water. |

### 2.1 Legal End-Face Join Rules (`joinRule`)

- **`half_pier_symmetric`** *(Mandatory for Families 1 to 5: `bridge`, `arcade`, `wall_aqueduct`, `stair_terrace`, `quay_pier`)*:
  Each repeatable linear bay owns exact half (`0.5 * pierWidthM`) of the shared pier, pilaster, or column at `x = -spanM/2` (`xVox = 0`) and exact half at `x = +spanM/2` (`xVox = W - 1`). Snapping Bay `i` (`+X`) to Bay `i+1` (`-X`) forms one exact `1.0 * pierWidthM` pier with zero overlapping voxels and zero coplanar Z-fighting. Rotating any symmetric `Mid` bay by `180 deg` preserves profile mating.
- **`left_post_mortise`** *(Mandatory for Family 6: `rural_barrier`)*:
  Each repeatable fence, railing, or palisade bay owns one full vertical post at `start` (`x = -spanM/2`, `2` to `4` voxels thick) and ends cleanly with horizontal rails/slats flush at `end` (`x = +spanM/2`). Every open run closes with one `end_post` or `corner_90` post.
- **Zero Overhang Intrusion Rule**:
  No cornice, buttress, bracket, wheel-guard, or fender pile on a repeatable linear bay may protrude past `[-spanM/2, +spanM/2]` along local `X` unless clipped strictly flush on the `±spanM/2` end planes as part of the declared `profileId`.

## 3. Canonical Cross-Section Profiles (`profileId`)

Two modules may snap only when mating sockets share an identical `profileId` (or connect through an explicit `adapter` transition module), match `deckY` within `<= 0.001 m`, and have opposing unit outward normals (`dot(n_a, n_b) <= -0.999`).

| Family | `profileId` | Required Module Roles | `spanM` | `widthM` (`clearWidthM`) | `deckY` | `parapetTopY` / Clear Headroom |
|---|---|---|---:|---:|---:|---|
| `bridge` | `brg_highway_8m` | `abutment_start`, `mid_span`, `center_feature`, `abutment_end`, `pier_shaft`, `pier_foot` | `8.0` | `10.0` (`8.0`) | `3.00` | `4.125 m` / under `>= 4.5 m` |
| `bridge` | `brg_road_6m` | `abutment_start`, `mid_span`, `abutment_end`, `pier_shaft`, `pier_foot` | `6.0` | `8.0` (`6.0`) | `2.50` | `3.50 m` / under `>= 3.5 m` |
| `bridge` | `brg_foot_4m` | `abutment_start`, `mid_span`, `abutment_end`, `pier_shaft`, `pier_foot` | `4.0` | `3.5` (`2.5`) | `1.50` | `2.50 m` / under `>= 2.5 m` |
| `arcade` | `arc_street_4m` | `end_portal`, `mid_bay`, `corner_90`, `t_junction`, `slope_bay` | `4.0` | `3.5` (`2.5`) | `0.25` | roof `5.50 m` / clear `3.50 m` |
| `arcade` | `arc_civic_6m` | `end_portal`, `mid_bay`, `corner_90`, `t_junction`, `slope_bay` | `6.0` | `5.0` (`3.5`) | `0.25` | roof `7.50 m` / clear `4.75 m` |
| `wall_aqueduct` | `wal_capital_8m` | `gatehouse`, `corner_bastion`, `curtain_mid`, `wall_stair`, `ruin_end`, `pier_shaft` | `8.0` | `5.0` (`2.75`) | `6.00` | merlon `7.50 m` / gate `>= 4.50 m` |
| `wall_aqueduct` | `wal_town_6m` | `gatehouse`, `corner_bastion`, `curtain_mid`, `wall_stair`, `ruin_end` | `6.0` | `4.0` (`2.25`) | `4.00` | merlon `5.25 m` / gate `>= 3.75 m` |
| `wall_aqueduct` | `aqd_arch_8m` | `hillside_intake`, `mid_span`, `pier_shaft`, `pier_foot`, `ruin_end` | `8.0` | `4.5` (`2.0`) | `10.00` | rim `12.00 m` / under `>= 6.0 m` |
| `stair_terrace` | `str_grand_6m` | `bottom_landing`, `flight_6x3`, `mid_landing`, `top_balustrade`, `retaining_flank` | `6.0` | `6.0` (`4.75`) | `0.00 -> 3.00` | cheek `1.125 m` (`16 x 0.1875 x 0.375 m`) |
| `stair_terrace` | `str_civic_4m` | `bottom_landing`, `flight_4x2`, `mid_landing`, `top_balustrade` | `4.0` | `4.0` (`3.0`) | `0.00 -> 2.0625` | cheek `1.00 m` (`11 x 0.1875 x 0.375 m`) |
| `quay_pier` | `quy_stone_6m` | `shore_ramp`, `quay_mid`, `corner_90`, `stair_slip`, `bollard_crane_bay`, `pier_shaft` | `6.0` | `6.0` (`5.0`) | `2.00` | coping `2.1875 m` |
| `quay_pier` | `quy_pier_4m` | `shore_ramp`, `pier_deck_mid`, `t_mooring_head`, `crane_bay`, `pier_shaft`, `pier_foot` | `4.0` | `4.0` (`3.25`) | `1.50` | rub-rail `2.25 m` |
| `rural_barrier` | `fnc_rural_4m` | `end_post`, `straight_4m`, `corner_90`, `gate_opening_2m` | `4.0` | `0.75` (`0.0`) | `0.00` | top `1.25 to 1.75 m` |
| `rural_barrier` | `fnc_rural_2m` | `end_post`, `straight_2m`, `corner_90`, `gate_opening_2m` | `2.0` | `0.75` (`0.0`) | `0.00` | top `1.25 to 1.75 m` |

Vertical support profiles (`pier_cutwater_stone_2m`, `pier_timber_pile_1m`, `pier_wall_skirt_4m`) pair with `pier_down` sockets across Families 1, 3, and 5.

## 4. Pure-Data `modularKit` Sidecar Contract

Every modular catalog entry writes a validated `modularKit` object inside its existing `.meta.json` sidecar matching [`data/asset_standards/modular_snap_kit.v1.schema.json`](../../data/asset_standards/modular_snap_kit.v1.schema.json):

```json
{
  "schemaVersion": 1,
  "family": "bridge",
  "kitId": "kit_greyharbor_stone_bridge",
  "cultureId": "greyharbor",
  "role": "mid_span",
  "profileId": "brg_highway_8m",
  "spanM": 8.0,
  "widthM": 10.0,
  "voxelPitchM": 0.0625,
  "originMode": "bottom_center",
  "joinRule": "half_pier_symmetric",
  "deckY": 3.0,
  "clearWidthM": 8.0,
  "clearHeadroomM": 4.5,
  "pierExtenderId": "mod_brg_greyharbor_pier_shaft_4m",
  "pierFootId": "mod_brg_greyharbor_pier_foot",
  "pierStepM": 4.0,
  "snapSockets": [
    {
      "id": "sock_start",
      "role": "start",
      "pos": [-4.0, 3.0, 0.0],
      "normal": [-1.0, 0.0, 0.0],
      "up": [0.0, 1.0, 0.0],
      "profileId": "brg_highway_8m",
      "deckY": 3.0,
      "clearWidthM": 8.0
    },
    {
      "id": "sock_end",
      "role": "end",
      "pos": [4.0, 3.0, 0.0],
      "normal": [1.0, 0.0, 0.0],
      "up": [0.0, 1.0, 0.0],
      "profileId": "brg_highway_8m",
      "deckY": 3.0,
      "clearWidthM": 8.0
    },
    {
      "id": "sock_pier_w",
      "role": "pier_down",
      "pos": [-4.0, 0.0, 0.0],
      "normal": [0.0, -1.0, 0.0],
      "up": [1.0, 0.0, 0.0],
      "profileId": "pier_cutwater_stone_2m",
      "deckY": 0.0,
      "clearWidthM": 2.0,
      "minEmbedM": 1.5
    },
    {
      "id": "sock_pier_e",
      "role": "pier_down",
      "pos": [4.0, 0.0, 0.0],
      "normal": [0.0, -1.0, 0.0],
      "up": [1.0, 0.0, 0.0],
      "profileId": "pier_cutwater_stone_2m",
      "deckY": 0.0,
      "clearWidthM": 2.0,
      "minEmbedM": 1.5
    }
  ],
  "walkableSurfaces": [
    {
      "id": "roadway_deck",
      "min": [-4.0, 2.375, -4.0],
      "max": [4.0, 3.0, 4.0],
      "surfaceKind": "bridge_deck_masonry"
    }
  ],
  "solidColliders": [
    { "id": "parapet_n", "min": [-4.0, 3.0, -5.0], "max": [4.0, 4.125, -4.0] },
    { "id": "parapet_s", "min": [-4.0, 3.0, 4.0], "max": [4.0, 4.125, 5.0] },
    { "id": "pier_half_w", "min": [-4.0, 0.0, -5.0], "max": [-3.0, 2.375, 5.0] },
    { "id": "pier_half_e", "min": [3.0, 0.0, -5.0], "max": [4.0, 2.375, 5.0] }
  ],
  "hollowClearances": [
    {
      "id": "arch_underpass",
      "min": [-3.0, 0.0, -5.0],
      "max": [3.0, 2.375, 5.0],
      "kind": "river_or_road"
    }
  ]
}
```

### 4.1 Allowed `snapSockets[].role` Values

- `start` — Primary entry join plane (local `-X`, outward normal `[-1, 0, 0]`).
- `end` — Primary exit join plane (local `+X`, outward normal `[+1, 0, 0]`).
- `corner_l` / `corner_r` — Orthogonal `90 deg` left (`[0, 0, -1]`) or right (`[0, 0, +1]`) branch plane on corners and T-junctions.
- `pier_down` — Downward vertical support anchor (`[0, -1, 0]`, `minEmbedM >= 1.5`) spawning stacked `Pier_Shaft` slices.
- `stair_top` / `stair_bottom` — Vertical-stepped landing join planes on grand stair flights and wall stairs.
- `branch_mid` — Optional mid-bay spur socket on T-junctions or mooring piers.

## 5. Variable-Height Grounded Pier Stacks (Zero-Float, Zero-Stretch)

1. **Decoupled Superstructure**: Bridge, aqueduct, quay, and pier `Mid` bays end cleanly at `y = 0` with `pier_down` sockets on shared pier centerlines (`x = ±spanM/2`).
2. **Runtime Deduplication**: Adjacent `pier_down` sockets within `0.25 m` XZ distance collapse into one shared pier stack.
3. **5-Point Ground Envelope Probe**: At each unique pier `(px, pz)`, the assembler samples terrain height at center plus four footprint perimeter points and uses `bed_y = min(samples)` so sloped canyon walls and riverbanks never expose a pier corner.
4. **Non-Stretched Tileable Stack**: Starting at `top_y = sock_world_y + 0.25 m` (embedding cleanly into pitched pier caps), the assembler stacks `K = ceil((top_y - (bed_y - minEmbedM)) / pierStepM)` identical strictly plumb (`Vector3.UP`, `scale = Vector3.ONE`) `Pier_Shaft` instances via `MultiMeshInstance3D`, reaching strictly `<= bed_y - 1.5 m`, and caps the riverbed contact with one `Pier_Foot_Plinth` collar at `bed_y - 0.5 m`.
5. **Abutment Bank Embed**: `Abutment_Start` and `Abutment_End` carry stepped masonry wing-wall tails (`3.0 to 4.0 m`) and subterranean footing skirts (`>= 1.5 m`) so residual span slack `delta_L in [-spanM/2, +spanM/2]` absorbs into the banks without scaling any bay.

## 6. Walkability, Compound Jolt Colliders, and Hollow Clearances

- **Single Unified `StaticBody3D`**: Each assembled span owns one `StaticBody3D` containing compound `BoxShape3D` shapes synthesized strictly from `walkableSurfaces[]`, `solidColliders[]`, and extruded plumb pier shafts.
- **Zero Blocked Clearances**: Every collider box MUST have zero positive 3D interior overlap with every `hollowClearances[]` volume (`overlap <= 0.001 m` on at least one axis). Single full-box AABB colliders covering hollow arches, arcades, or gatehouses are forbidden.
- **Continuous Deck and Step Limits**: Adjacent walkable deck slabs mate with vertical step `<= 0.005 m`; stair flights emit stepped tread colliders matching `0.1875 m` rise x `0.375 m` tread (`<= 0.30 m` avatar max step).

## 7. Godot 4.7 Runtime Architecture (`SeedModularSpanAssembler`)

`godot/scripts/seed_modular_span_assembler.gd` reuses Godot 4.7 native primitives:
- `Curve3D` for arc-length parameterization of straight and gently curved spans plus smooth parabolic bridge camber (`<= 5.5%` grade) chained socket-to-socket.
- `MultiMeshInstance3D` batching repeated `Mid` bays, `Pier_Shaft` slices, `Pier_Foot` collars, and fence bays so `12 m`, `36 m`, `96 m`, and `160 m` spans render in `<= 6` draw calls.
- `SeedAssetHydrator` (`get_formal_asset_metadata` / `extract_multimesh_parts`) for real catalog `.glb` + `.meta.json` hydration with deterministic structural mesh fallback only when descriptors carry no formal `.glb`.
- `GroundContacts` exclusion footprints and navigation link records for `NavigationServer3D` and `SeedArcadeBuilder` handoff.
- `teardown_span()` guarantees strict `orphan_delta == 0` and `rid_delta == 0`.

## 8. Verification Gates

```sh
node --test tests/modular-snap-kit.test.js
node scripts/engineering/check-modular-snap-kit.mjs --self-test
godot --headless --path godot --script res://tests/headless_modular_span_assembler.gd
node scripts/engineering/check-copy-and-ip.mjs --strict
```
