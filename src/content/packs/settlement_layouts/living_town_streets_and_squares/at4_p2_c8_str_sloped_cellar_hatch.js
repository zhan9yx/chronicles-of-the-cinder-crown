/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/at4_p2_c8_str_sloped_cellar_hatch.js
 * Phase 2 (S2_PHASE2) Wave P2A12 Seat 3 Standalone Atomic Furnishing Module:
 * `c8_str_sloped_cellar_hatch` - 市镇斜坡地窖舱口门座 (Sloped Bluestone Cellar Bulkhead).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: living-town street-alley stepped bluestone moisture-barrier
 *     cellar bulkhead resting strictly flush on Y = 0, featuring twin sloped dressed-stone cheek
 *     walls, a flat bare granite rear header coping ledge, dual sloped heavy oak hatch doors
 *     fitted with long riveted forged-iron strap hinges and brass pull rings, a front iron hasp
 *     latch curb, and an engraved bronze cellar vault number plaque.
 *  2. Strictly zero baked pickupable props (no baked ale barrels, crates, lanterns, loose
 *     padlock chains, or clutter on the sloped hatch doors or stone coping); all cellar entry,
 *     latch control, vault storage, coping staging, and plaque inspection bind dynamically via
 *     `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     lazy evaluation (no top-level `build()`), valid `storageProfile.kind = 'sloped_cellar_vault'`
 *     and `storageProfile.slots === sum(storage port slots) = 16`, static single-mesh hygiene
 *     (no `articulations`, `socket.part`, or `port.node`), flush floor grounding (`bufMinY === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []`.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_sloped_cellar_hatch';

const VS = 0.017; // 17mm dressed bluestone curbing & heavy oak bulkhead joinery
const DIM_X = 112; // 1.904m bulkhead width
const DIM_Y = 54; // 0.918m grid height (rear coping ledge at y = 46 -> 0.799m)
const DIM_Z = 96; // 1.632m bulkhead depth

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = +((46 + 1) * VS).toFixed(4); // 0.799m flat bare rear granite coping ledge

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const ARTICULATION_METADATA = Object.freeze([
  Object.freeze({
    id: 'bulkhead_west_leaf_hinge',
    kind: 'hinged_bulkhead_leaf',
    pivotMeters: [toLocalX(18), toLocalY(28), toLocalZ(51)],
    axis: 'z',
    swingDeg: 105,
  }),
  Object.freeze({
    id: 'bulkhead_east_leaf_hinge',
    kind: 'hinged_bulkhead_leaf',
    pivotMeters: [toLocalX(94), toLocalY(28), toLocalZ(51)],
    axis: 'z',
    swingDeg: -105,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '市镇斜坡地窖舱口门座',
  nameEn: 'Sloped Bluestone Cellar Bulkhead',
  category: 'furnishing',
  subCategory: 'sloped_cellar_hatch',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 2,
  heightM: SURFACE_TOP_Y,
  purchaseCostGp: 86,
  actionId: 'open_sloped_cellar_hatch',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 2,
    displaySlotCapacity: 0,
    storageSlotCapacity: 16,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 1,
    provenanceEligible: false,
    familyId: 'c8_family_alleyway_cellars_and_thresholds',
    variantId: 'sloped_cellar_hatch_atomic',
    appearanceSignature: 'stepped_bluestone_cellar_curb_sloped_dual_oak_hatch_riveted_strap_hinges_brass_rings',
    biomeTags: Object.freeze(['town_street', 'tavern_backlane']),
    cultureTags: Object.freeze(['kingdom_morningstar']),
    interactionPurpose: 'cellar_vault_access_and_bulk_storage',
  }),
  palette: Object.freeze({
    stoneDeep: 0x4b5563,
    stoneMid: 0x677382,
    stoneLight: 0x8e9aa8,
    graniteCoping: 0xb6c0cc,
    mossSeam: 0x566b4c,
    oakDeep: 0x4b321e,
    oakMain: 0x765031,
    oakWarm: 0x8d623d,
    ironDark: 0x252a32,
    ironMid: 0x434c58,
    brassRing: 0xd4a448,
    bronzePlaque: 0xa17c3c,
  }),
  tags: Object.freeze(['town_street', 'alley_corner', 'cellar_hatch', 'ale_vault', 'storage', 'atomic_p2']),
});

const SOCK_FRONT = Object.freeze({
  id: 'cellar_front_approach',
  role: 'door',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: +(toLocalZ(88) + 0.56).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: +(toLocalZ(88) + 0.30).toFixed(4) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: +(toLocalZ(88) + 0.68).toFixed(4) }),
    yaw: Math.PI,
  }),
});

const SOCK_SIDE_EAST = Object.freeze({
  id: 'cellar_side_east',
  role: 'inspect',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: +(toLocalX(104) + 0.50).toFixed(4), y: 0, z: toLocalZ(42) }),
    yaw: -Math.PI * 0.5,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: +(toLocalX(104) + 0.26).toFixed(4), y: 0, z: toLocalZ(42) }),
    yaw: -Math.PI * 0.5,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: +(toLocalX(104) + 0.62).toFixed(4), y: 0, z: toLocalZ(42) }),
    yaw: -Math.PI * 0.5,
  }),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'sloped_cellar_vault',
    slots: 16,
    capacityKg: 400,
  }),
  interactionSockets: Object.freeze([
    SOCK_FRONT,
    SOCK_SIDE_EAST,
  ]),
  articulationMetadata: ARTICULATION_METADATA,
  kineticMetadata: ARTICULATION_METADATA,
  supportedActivities: Object.freeze([
    'open_sloped_cellar_hatch',
    'unlatch_cellar_hasp',
    'store_cellar_casks_and_provisions',
    'read_cellar_number_plaque',
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_cellar_bulkhead',
      kind: 'door',
      socket: 'cellar_front_approach',
      at: Object.freeze([0, toLocalY(20), toLocalZ(74)]),
    }),
    Object.freeze({
      id: 'control_iron_hasp_latch',
      kind: 'control',
      socket: 'cellar_front_approach',
      at: Object.freeze([0, toLocalY(14), toLocalZ(86)]),
    }),
    Object.freeze({
      id: 'storage_cellar_vault_access',
      kind: 'storage',
      socket: 'cellar_front_approach',
      at: Object.freeze([0, toLocalY(18), toLocalZ(52)]),
      accepts: Object.freeze([
        'cask',
        'barrel',
        'keg',
        'crate',
        'sack',
        'bottle',
        'provision_box',
        'trade_good',
      ]),
      slots: 16,
    }),
    Object.freeze({
      id: 'surface_rear_stone_coping',
      kind: 'surface',
      socket: 'cellar_side_east',
      at: Object.freeze([0, SURFACE_TOP_Y, toLocalZ(13)]),
      accepts: Object.freeze([
        'lantern',
        'ledger',
        'bottle',
        'tool',
        'parcel',
        'small_item',
      ]),
      clearanceM: Object.freeze([1.44, 0.42, 0.20]),
    }),
    Object.freeze({
      id: 'text_cellar_number_plaque',
      kind: 'text',
      socket: 'cellar_front_approach',
      at: Object.freeze([toLocalX(28), toLocalY(9), toLocalZ(89)]),
    }),
  ]),
});

function createPainters() {
  return {
    stoneDeep: paint('ashlar', 0x4b5563),
    stoneMid: paint('ashlar', 0x677382),
    stoneLight: paint('ashlar', 0x8e9aa8),
    graniteCoping: paint('plaster', 0xb6c0cc),
    mossSeam: paint('thatch', 0x566b4c),
    oakDeep: paint('timber', 0x4b321e),
    oakMain: paint('timber', 0x765031),
    oakWarm: paint('timber', 0x8d623d),
    ironDark: paint('metal', 0x252a32),
    ironMid: paint('metal', 0x434c58),
    brassRing: paint('metal', 0xd4a448),
    bronzePlaque: paint('metal', 0xa17c3c),
  };
}

function slopeTopYAtZ(z) {
  // Linear incline from y = 42 at z = 18 down to y = 14 at z = 84
  const t = Math.max(0, Math.min(1, (z - 18) / (84 - 18)));
  return Math.round(42 - t * 28);
}

function buildStoneBulkheadCurb(g, P, isHighDetail) {
  // Stepped moisture-barrier bluestone foundation curbing strictly flush on Y = 0 (y = 0..4)
  g.box(6, 0, 6, 106, 3, 90, P.stoneDeep, 'ashlar');
  g.box(8, 4, 8, 104, 5, 88, P.stoneMid, 'ashlar');

  if (isHighDetail) {
    // Subtle mossy stone seam tufts at the ground plinth perimeter
    for (let mx = 12; mx <= 100; mx += 14) {
      g.box(mx, 0, 90, mx + 2, 0, 90, P.mossSeam, 'foliage');
    }
    for (let mz = 16; mz <= 80; mz += 16) {
      g.box(6, 0, mz, 6, 0, mz + 2, P.mossSeam, 'foliage');
      g.box(106, 0, mz, 106, 0, mz + 2, P.mossSeam, 'foliage');
    }
  }

  // Rear dressed-stone bulkhead header wall (z = 8..18, x = 8..104, y = 5..44)
  g.box(8, 5, 8, 104, 43, 18, P.stoneMid, 'ashlar');
  // Overhanging pale-granite flat rear coping ledge (y = 44..46 -> SURFACE_TOP_Y = 0.799m)
  g.box(7, 44, 7, 105, 45, 19, P.stoneLight, 'stone');
  g.box(8, 46, 8, 104, 46, 18, P.graniteCoping, 'stone');

  // Twin sloped bluestone side cheek walls (x = 8..17 and x = 95..104, z = 18..86)
  for (let z = 18; z <= 86; z += 1) {
    const sy = slopeTopYAtZ(z);
    g.box(8, 5, z, 17, sy + 1, z, P.stoneMid, 'ashlar');
    g.box(95, 5, z, 104, sy + 1, z, P.stoneMid, 'ashlar');
    // Beveled pale-granite sloped coping stone capping each cheek wall
    g.box(7, sy + 2, z, 18, sy + 3, z, P.graniteCoping, 'stone');
    g.box(94, sy + 2, z, 105, sy + 3, z, P.graniteCoping, 'stone');
  }

  // Front low bluestone rain-shedding threshold sill curb (z = 82..88, x = 8..104, y = 5..14)
  g.box(8, 5, 82, 104, 13, 88, P.stoneMid, 'ashlar');
  g.box(9, 14, 83, 103, 14, 87, P.stoneLight, 'stone');

  // Hollow interior cellar stairwell recess underneath the closed hatch doors (cleanly via g.clearBox)
  g.clearBox(18, 5, 19, 94, 12, 81);
}

function buildSlopedOakHatchDoors(g, P, isHighDetail) {
  // Dual sloped heavy oak hatch doors spanning between cheek walls (x = 18..55 and x = 57..94, z = 18..84)
  for (let z = 18; z <= 84; z += 1) {
    const topY = slopeTopYAtZ(z);
    // Left door leaf (x = 18..55) & right door leaf (x = 57..94)
    g.box(18, topY - 2, z, 55, topY, z, P.oakMain, 'timber');
    g.box(57, topY - 2, z, 94, topY, z, P.oakMain, 'timber');
    // Center overlapping oak rain-batten strip sealing the meeting joint (x = 55..57)
    g.box(55, topY, z, 57, topY + 1, z, P.oakDeep, 'timber');

    if (isHighDetail) {
      // Longitudinal oak plank groove lines along each sloped door leaf
      for (const px of [26, 36, 46, 66, 76, 86]) {
        g.set(px, topY, z, P.oakDeep, 'timber');
      }
      // Subtle oak border stiles along outer door edges
      g.box(18, topY, z, 20, topY, z, P.oakWarm, 'timber');
      g.box(92, topY, z, 94, topY, z, P.oakWarm, 'timber');
    }
  }

  // Three pairs of long riveted forged-iron strap hinges binding the doors to the stone cheeks
  const hingeZs = [27, 50, 73];
  for (const hz of hingeZs) {
    const hy = slopeTopYAtZ(hz);
    // Left strap hinge (x = 15..38) & right strap hinge (x = 74..97)
    g.box(15, hy + 1, hz - 1, 38, hy + 1, hz + 1, P.ironDark, MAT_METAL);
    g.box(74, hy + 1, hz - 1, 97, hy + 1, hz + 1, P.ironDark, MAT_METAL);
    // Raised cylindrical hinge knuckle barrels at cheek-wall pivot line
    g.box(16, hy + 1, hz - 2, 18, hy + 3, hz + 2, P.ironMid, MAT_METAL);
    g.box(94, hy + 1, hz - 2, 96, hy + 3, hz + 2, P.ironMid, MAT_METAL);

    if (isHighDetail) {
      // Brass hinge rivet studs marching along each forged-iron strap
      for (const rx of [22, 29, 36, 76, 83, 90]) {
        g.set(rx, hy + 1, hz, P.brassRing, 'brass');
      }
    }
  }

  // Twin brass pull rings mounted near lower meeting edge of both doors (z = 76..80)
  const ringY = slopeTopYAtZ(78);
  for (const rx of [46, 66]) {
    g.box(rx - 2, ringY + 1, 76, rx + 2, ringY + 1, 80, P.ironDark, MAT_METAL);
    g.box(rx - 2, ringY + 2, 77, rx + 2, ringY + 2, 80, P.brassRing, 'brass');
    if (isHighDetail) {
      g.clearBox(rx - 1, ringY + 2, 78, rx + 1, ringY + 2, 79);
    }
  }

  // Front central forged-iron hasp latch bar & staple bracket on front sill curb (x = 53..59, z = 83..88)
  g.box(53, 12, 83, 59, 15, 88, P.ironDark, MAT_METAL);
  g.box(55, 11, 88, 57, 15, 89, P.ironMid, MAT_METAL);
  if (isHighDetail) {
    g.set(56, 13, 89, P.brassRing, 'brass');
  }
}

function buildCellarNumberPlaque(g, P, isHighDetail) {
  // Engraved bronze cellar vault number plaque mounted on front-left bluestone curb (x = 20..36, y = 6..12, z = 88..89)
  g.box(20, 6, 88, 36, 12, 88, P.ironDark, MAT_METAL);
  g.box(21, 7, 89, 35, 11, 89, P.bronzePlaque, 'brass');
  if (isHighDetail) {
    g.set(21, 7, 89, P.brassRing, 'brass');
    g.set(35, 7, 89, P.brassRing, 'brass');
    g.set(21, 11, 89, P.brassRing, 'brass');
    g.set(35, 11, 89, P.brassRing, 'brass');
    g.box(24, 9, 89, 32, 9, 89, P.ironDark, MAT_METAL);
  }
}

function alignFloorToZero(handle) {
  if (!handle || !handle.object3D) return;
  const buffers = handle.object3D.buffers;
  let minY = Infinity;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const pos = buffers[i]?.positions;
      if (!pos) continue;
      for (let k = 0; k < pos.length; k += 3) {
        if (pos[k + 1] < minY) minY = pos[k + 1];
      }
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y = +(buf.bounds.min.y + shift).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + shift).toFixed(4);
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y = +(handle.bounds.min.y + shift).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + shift).toFixed(4);
    }
    if (
      handle.object3D.bounds &&
      handle.object3D.bounds !== handle.bounds &&
      handle.object3D.bounds.min &&
      handle.object3D.bounds.max
    ) {
      handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + shift).toFixed(4);
      handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + shift).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const P = createPainters();

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  // 1. Stepped bluestone moisture-barrier curbing, sloped side cheek walls & rear granite coping
  buildStoneBulkheadCurb(g, P, isHighDetail);

  // 2. Dual sloped heavy oak hatch doors with riveted iron strap hinges, brass rings & front hasp
  buildSlopedOakHatchDoors(g, P, isHighDetail);

  // 3. Front-left engraved bronze cellar number plaque
  buildCellarNumberPlaque(g, P, isHighDetail);

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
    kineticMetadata: ARTICULATION_METADATA,
    articulationMetadata: ARTICULATION_METADATA,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = ARTICULATION_METADATA;
  handle.articulationMetadata = ARTICULATION_METADATA;
  return handle;
}
