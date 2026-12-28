# Mount & Saddle Decoupling Specification (`MOUNT_SADDLE_DECOUPLING_SPEC.md`)

> **Status**: Frozen Canonical Standard v1 (`data/asset_standards/mount_saddle_catalog.v1.json`)
> **Scope**: All rideable mounts & beasts across Web Showcase (`asset-viewer.html`), JS Runtime (`src/core/asset_runtime/MountSaddleRuntime.js`), Standalone Saddle Factory (`src/content/packs/mounts/swappableSaddles.js`), and Godot 4.7 Runtime (`godot/scripts/seed_mount_saddle_runtime.gd`).

---

## 1. Dual-State Architecture Mandate

Every rideable mount species in *Chronicles of the Cinder Crown* supports **two decoupled visual & gameplay states** driven by a single bare base creature mesh + modular swappable saddle attachment:

1. **Wild / Raw Form (`无坐垫原始形态`, `saddleId = null`)**:
   - The base mount asset represents the natural, untamed animal with **zero permanently baked saddles, pommels, cantles, stirrups, pack panniers, or saddlecloths**.
   - Natural anatomy (withers, dorsal spine dip, croup, ribs, camel hump(s), mane, natural fur/scale/feather coat) is sculpted cleanly across the back so bare wild herds read naturally in the open world.
2. **Saddled / Tamed Form (`可更换独立坐垫形态`, `saddleId = '<saddle_id>'`)**:
   - Saddles are **independent, swappable 3D micro-voxel assets** (`0.025m` craft resolution, zero `matte_voxel` fallback) built parametrically to conform to any mount's `mountSaddleSocket` dimensions.
   - Changing a mount's saddle (e.g. from `saddle_leather_scout` to `saddle_morningstar_knight` or `saddle_caravan_pack`) swaps ONLY the decoupled saddle child attachment without rebuilding or swapping the creature mesh.

---

## 2. Pure-Data `mountSaddleSocket` Contract

Every rideable mount entry in `data/asset_standards/mount_saddle_catalog.v1.json` (and optionally on built creature handles via `handle.mountSaddleSocket`) exposes the following pure-data socket structure (right-handed Y-up, +Z forward, meters):

```json
{
  "torsoBoneName": "torso",
  "anchorLocal": [0, 0.24, -0.0031],
  "torsoBackY": 1.23,
  "saddleAnchorZ": -0.0031,
  "backLengthM": 0.8014,
  "torsoWidthM": 0.45,
  "girthHeightM": 0.48,
  "mountClass": "equine",
  "humpType": "none",
  "humpClearance": 0,
  "defaultSaddleId": "saddle_steppe_nomad",
  "riderSeatOffset": [0, 0.085, 0]
}
```

### Field Definitions

| Field | Type | Meaning & Geometric Invariant |
| --- | --- | --- |
| `torsoBoneName` | `string` | Rig bone that carries the dorsal back (`torso`, `spine`, `body`, `chest`, `abdomen`, or `root`). The runtime **MUST parent the saddle node directly to this bone**, never to the static outer root, so breathing, trotting, galloping, rearing, and grazing move the saddle in strict rigid lockstep with the back. |
| `anchorLocal` | `[number, number, number]` | Saddle origin `[x, y, z]` in **local space of `torsoBoneName`** (`anchorWorld - torsoBonePivotWorld`). At `y = 0` in saddle local space, the underside of the saddle pad sits flush on the dorsal back surface (`0` floating gap, `0` gross sinking). |
| `torsoBackY` | `number` | Measured dorsal back surface height in mount local bind-pose coordinates (meters above ground `y = 0`). |
| `saddleAnchorZ` | `number` | Longitudinal center of the saddle seat along `+Z` forward (behind withers, ahead of croup; for `double`-hump camels, centered in the inter-hump valley; for `single`-hump camels, centered over the hump saddle frame). |
| `backLengthM` | `number` | Usable longitudinal seating span along Z (meters). Parametric saddles clamp their seat/blanket Z span strictly within `backLengthM` so pommel/cantle never collide with neck or tail pivots. |
| `torsoWidthM` | `number` | Measured barrel width (full X span, meters) at `saddleAnchorZ`. Parametric saddles wrap their saddlecloth flaps, girth cinch strap, stirrup leathers, and panniers around `torsoWidthM / 2 + padThickness` to prevent lateral clipping or floating. |
| `girthHeightM` | `number` | Measured vertical torso depth from belly underside to dorsal top at `saddleAnchorZ` (meters). Controls cinch/girth strap wrap drop and stirrup drop height so stirrups hang cleanly beside the barrel and never clip into the ground. |
| `mountClass` | `enum` | One of 10 canonical classes: `equine`, `cervid`, `camelid`, `bovine_yak`, `caprine_ram`, `suid_boar`, `canine_wolf`, `ursine_bear`, `proboscid_mammoth`, `avian_exotic`. |
| `humpType` | `enum` | `'none'` (standard curved back), `'single'` (dromedary arched frame straddling central hump), or `'double'` (bactrian low-slung seat cradling between twin humps). |
| `humpClearance` | `number` | Measured vertical hump prominence in meters (`0` when `humpType === 'none'`). Parametric saddles carve an internal hump clearance arch (`single`) or shortened front/rear saddle arches (`double`) to avoid intersecting camel humps. |
| `defaultSaddleId` | `string` | Culturally and ecologically matched default saddle ID from the 8 canonical swappable saddles. |
| `riderSeatOffset` | `[number, number, number]` | Rider pelvis anchor offset relative to `anchorLocal` (meters), accounting for saddle tree height + cushion lift (`~0.075m–0.12m`). |

---

## 3. Canonical Swappable Saddle Library (`8` Styles)

All 8 modular saddles live in `src/content/packs/mounts/swappableSaddles.js` (zero `three` imports, pure `VoxelCraftGrid` at `voxelSizeMeters = 0.025`, AO-baked greedy meshed, **zero `matte_voxel`**, strictly using canonical semantic material keys: `leather_worn`, `fabric_velvet`, `brass_polished`, `forged_metal`, `wood_oak`, `fur`):

1. `saddle_leather_scout` — 轻骑游侠皮鞍
2. `saddle_morningstar_knight` — 晨星骑士纹章战鞍
3. `saddle_caravan_pack` — 商队驼囊旅鞍
4. `saddle_silverwoods_elven` — 银林精灵木雕鞍
5. `saddle_copperanvil_iron` — 铜砧铆铁重战鞍
6. `saddle_frostgate_fur` — 霜门狼毛寒境鞍
7. `saddle_steppe_nomad` — 草原彩毯游牧鞍
8. `saddle_noble_ceremonial` — 贵族鎏金礼仪鞍

### Parametric Conformance Rules

- **Lateral Barrel Fit**: Saddle inner arch cavity is carved to `innerHalfW = torsoWidthM * 0.50 - 0.012m` (slight 1.2cm seating snugness) with outer blanket/skirt walls extending outside `torsoWidthM * 0.50 + 0.025m`, eliminating lateral air gaps AND belly clipping on both slender cervids (`0.35m` wide) and massive mammoths (`1.30m` wide).
- **Girth & Belly Cinch Strap**: Wraps cleanly down both flanks to `girthDrop = min(girthHeightM * 0.92, torsoBackY - 0.18m)` and bridges cleanly across the sternum/belly underside.
- **Stirrup Clearance**: Stirrup leathers hang at `x = ±(torsoWidthM * 0.50 + 0.055m)` and drop to `min(girthHeightM * 0.72, torsoBackY * 0.58)` so stirrup irons sit naturally at rider boot height and NEVER touch or clip below `y = 0`.
- **Camelid Hump Arch (`single` / `double`)**:
  - `single`: Raised bridged frame arch clears `humpClearance`, draping the woven rug and side panniers smoothly down both flanks of the hump.
  - `double`: Compact deep-pocket seat length (`<= min(backLengthM, 0.52m)`) with angled pommel/cantle stays snugly inside the inter-hump saddle pocket.

---

## 4. Cross-Engine Runtime Contract (JS + Godot 4.7)

### 4.1 JS Runtime (`src/core/asset_runtime/MountSaddleRuntime.js`)
- `attachMountSaddle(mountRoot, saddleId, socketMeta, options)`: Resolves the animated torso bone on `mountRoot`, builds (or fetches from parametric cache) the conforming saddle mesh, parents it onto the torso bone at `anchorLocal`, tags `userData.decoupledSaddle`, and returns an attachment receipt `{ ok, mountId, saddleId, attachedBoneName, anchorLocal, riderSeatWorldOffset, saddleGroup }`.
- `swapMountSaddle(mountRoot, nextSaddleId, socketMeta, options)`: Disposes any existing decoupled saddle cleanly (geometries + owned materials, zero leaks) and attaches `nextSaddleId` (or strips cleanly if `nextSaddleId === null` / `'none'`).
- `removeMountSaddle(mountRoot)`: Removes and disposes any attached saddle node, restoring the bare wild form (`saddleId: null`).

### 4.2 Godot 4.7 Runtime (`godot/scripts/seed_mount_saddle_runtime.gd`)
- Consumes the exact same `data/asset_standards/mount_saddle_catalog.v1.json` contract (`res://../data/asset_standards/mount_saddle_catalog.v1.json` with fallback lookup).
- Exposes `attach_saddle(mount_node, saddle_id, socket_dict)`, `swap_saddle(mount_node, saddle_id, socket_dict)`, `strip_saddle(mount_node)`, `get_attached_saddle_id(mount_node)`, and `get_rider_seat_transform(mount_node)`.
- Parents a `Node3D` named `"DecoupledMountSaddle"` directly onto the mount's torso bone node (`torso` / `spine` / `body` / `chest`, fallback to `mount_node`) with deterministic parametric `ArrayMesh` geometry + `StandardMaterial3D` surfaces and **strictly `0` orphan nodes and `0` RID leaks** on `swap_saddle()` / `strip_saddle()`.

---

## 5. Rollout Policy for Legacy Baked-Saddle Mounts

- All **115** rideable mounts are cataloged in `data/asset_standards/mount_saddle_catalog.v1.json` with exact `hasBakedSaddle` telemetry (`64` bare wild, `51` baked-saddle across `34` unique active builder files).
- While parallel Creature Rescue Tracks A/B/C are active on creature `.js` files, legacy baked-saddle files remain untouched to maintain zero merge conflicts.
- Follow-up Pass 2 strips the baked saddle geometry from the 34 active builder files listed in `RIDEABLE_MOUNT_SADDLE_AUDIT.md`, bringing the entire catalog to **115 / 115 bare-base + decoupled swappable saddle parity**.
