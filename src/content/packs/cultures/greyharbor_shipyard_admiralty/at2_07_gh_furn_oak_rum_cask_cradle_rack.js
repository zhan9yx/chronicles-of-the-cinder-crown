/**
 * @file src/content/packs/cultures/greyharbor_shipyard_admiralty/at2_07_gh_furn_oak_rum_cask_cradle_rack.js
 * AT2-07 Seat 9 Standalone Atomic Furnishing Module:
 * `c4_gh_furn_oak_rum_cask_cradle_rack` - 橡木朗姆酒桶鞍座架 (Oak Rum Cask Cradle Rack).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: Greyharbor tavern and ship-hold style heavy mortised dark-oak
 *     double-tier horizontal cask cradle rack resting strictly flush on Y = 0, built with
 *     iron-strapped vertical stanchions, diagonal knee braces, upper and lower twin concave
 *     crescent-shaped empty oak cask saddles with hinged forged-iron retaining clamps
 *     (`clamp_cask_lower_left`, `clamp_cask_lower_right`), a front dry hammered-copper drip
 *     gutter with slatted drain grate beside an empty oak mug-rest ledge, and a right-side
 *     beveled brass vintage-label signboard frame.
 *  2. Strictly zero baked pickupable goods (no baked rum casks, bottles, pewter mugs, wooden
 *     ladles, or spilled liquid/water voxels); all rum casks, pouring mugs, and vintage labels
 *     bind dynamically via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 16`,
 *     flush floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and clean
 *     `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_gh_furn_oak_rum_cask_cradle_rack';

const VS = 0.016; // 16mm heavy maritime oak joinery & forged-iron hardware
const DIM_X = 96; // 1.536m width
const DIM_Y = 76; // 1.216m height
const DIM_Z = 64; // 1.024m depth
const CX = 48;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = +((10 + 1) * VS).toFixed(4); // 0.176m front pouring mug-rest ledge

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'lower_left_cask_clamp_latch',
    kind: 'hinged_iron_cask_clamp',
    node: 'clamp_cask_lower_left',
    pivotMeters: [toLocalX(18), toLocalY(24), toLocalZ(42)],
    axis: 'x',
    swingDeg: 75,
  }),
  Object.freeze({
    id: 'lower_right_cask_clamp_latch',
    kind: 'hinged_iron_cask_clamp',
    node: 'clamp_cask_lower_right',
    pivotMeters: [toLocalX(78), toLocalY(24), toLocalZ(42)],
    axis: 'x',
    swingDeg: 75,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '橡木朗姆酒桶鞍座架',
  nameEn: 'Iron-Hooped Oak Rum Cask Cradle Rack',
  category: 'furnishing',
  subCategory: 'oak_rum_cask_cradle_rack',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: +(66 * VS).toFixed(3),
  purchaseCostGp: 68,
  actionId: 'tap_or_store_aged_rum_cask',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 3,
    displaySlotCapacity: 2,
    storageSlotCapacity: 16,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 2,
    provenanceEligible: false,
    familyId: 'greyharbor_admiralty_furnishing',
    variantId: 'oak_rum_cask_cradle_rack_atomic',
    appearanceSignature: 'double_tier_dark_oak_crescent_cask_cradle_iron_straps_dry_copper_drip_trough',
    biomeTags: Object.freeze(['coastal_harbor', 'port_cellar']),
    cultureTags: Object.freeze(['kingdom_greyharbor_south']),
    interactionPurpose: 'aged_rum_cask_storage_and_tapping',
  }),
  palette: Object.freeze({
    oakDark: 0x4b311e,
    oakMain: 0x764d2f,
    oakLight: 0x996945,
    ironDark: 0x31363f,
    brass: 0xdca742,
    copper: 0xb46238,
  }),
  tags: Object.freeze(['furnishing', 'storage_chest', 'rum_cask_rack', 'kingdom_greyharbor_south', 'atomic_v2']),
});

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

function makeTransform(socketId, x, y, z, yawRad = 0) {
  const half = yawRad * 0.5;
  const sinH = round4(Math.sin(half));
  const cosH = round4(Math.cos(half));
  const cosY = round4(Math.cos(yawRad));
  const sinY = round4(Math.sin(yawRad));
  const px = round4(x);
  const py = round4(y);
  const pz = round4(z);
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation: Math.abs(yawRad) < 1e-6
      ? IDENTITY_QUAT
      : Object.freeze({ x: 0, y: sinH, z: 0, w: cosH }),
    scale: UNIT_SCALE,
    inheritScale: false,
    localMatrix: Object.freeze([
      cosY, 0, -sinY, 0,
      0, 1, 0, 0,
      sinY, 0, cosY, 0,
      px, py, pz, 1,
    ]),
  });
}

function makeSocket(id, role, actionId, approachPos, contactPos, exitPos, yawRad, part = null) {
  const base = {
    id,
    socketRole: role,
    entityId: entryId,
    floorId: 0,
    actionId,
    approachLocal: makeTransform(`${id}_approach`, approachPos[0], approachPos[1], approachPos[2], yawRad),
    contactLocal: makeTransform(`${id}_contact`, contactPos[0], contactPos[1], contactPos[2], yawRad),
    exitLocal: makeTransform(`${id}_exit`, exitPos[0], exitPos[1], exitPos[2], yawRad),
    actorAnchor: 'feet',
    approachRadius: 0.64,
    facingTolerance: 0.35,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  };
  if (part) base.part = part;
  return Object.freeze(base);
}

const SOCK_FRONT = `sock_${entryId}_front`;
const SOCK_LOWER_LEFT = `sock_${entryId}_lower_left`;
const SOCK_LOWER_RIGHT = `sock_${entryId}_lower_right`;
const SOCK_SIDE_LABEL = `sock_${entryId}_side_label`;

export const furnishingMeta = Object.freeze({
  id: entryId,
  functionalSlotType: 'storage_chest',
  surfaceTopY: SURFACE_TOP_Y,
  supportRects: Object.freeze([
    Object.freeze({ x: 0, z: toLocalZ(56), hx: 0.56, hz: 0.08 }),
  ]),
  storageProfile: Object.freeze({
    slots: 16,
    capacityKg: 320,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'clamp_cask_lower_left',
      kind: 'hinge',
      axis: 'x',
      rangeDeg: Object.freeze([0, 75]),
      defaultDeg: 0,
    }),
    Object.freeze({
      node: 'clamp_cask_lower_right',
      kind: 'hinge',
      axis: 'x',
      rangeDeg: Object.freeze([0, 75]),
      defaultDeg: 0,
    }),
  ]),
  interactionSockets: Object.freeze([
    makeSocket(
      SOCK_FRONT,
      'rack_front_primary',
      'tap_or_store_aged_rum_cask',
      [0, 0, toLocalZ(60) + 0.52],
      [0, 0, toLocalZ(60) + 0.26],
      [0, 0, toLocalZ(60) + 0.62],
      Math.PI
    ),
    makeSocket(
      SOCK_LOWER_LEFT,
      'cask_cradle_lower_left',
      'load_lower_left_rum_cask',
      [toLocalX(30), 0, toLocalZ(60) + 0.50],
      [toLocalX(30), 0, toLocalZ(60) + 0.26],
      [toLocalX(30), 0, toLocalZ(60) + 0.60],
      Math.PI,
      'clamp_cask_lower_left'
    ),
    makeSocket(
      SOCK_LOWER_RIGHT,
      'cask_cradle_lower_right',
      'load_lower_right_rum_cask',
      [toLocalX(66), 0, toLocalZ(60) + 0.50],
      [toLocalX(66), 0, toLocalZ(60) + 0.26],
      [toLocalX(66), 0, toLocalZ(60) + 0.60],
      Math.PI,
      'clamp_cask_lower_right'
    ),
    makeSocket(
      SOCK_SIDE_LABEL,
      'vintage_label_side',
      'read_cask_vintage_label',
      [toLocalX(88) + 0.48, 0, toLocalZ(30)],
      [toLocalX(88) + 0.24, 0, toLocalZ(30)],
      [toLocalX(88) + 0.56, 0, toLocalZ(30)],
      -Math.PI * 0.5
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_cask_upper_left',
      kind: 'display',
      socket: SOCK_FRONT,
      at: Object.freeze([toLocalX(30), toLocalY(54), toLocalZ(28)]),
      accepts: Object.freeze(['rum_cask', 'wine_barrel', 'keg', 'wooden_cask']),
      clearanceM: Object.freeze([0.46, 0.46, 0.56]),
    }),
    Object.freeze({
      id: 'display_cask_upper_right',
      kind: 'display',
      socket: SOCK_FRONT,
      at: Object.freeze([toLocalX(66), toLocalY(54), toLocalZ(28)]),
      accepts: Object.freeze(['rum_cask', 'wine_barrel', 'keg', 'wooden_cask']),
      clearanceM: Object.freeze([0.46, 0.46, 0.56]),
    }),
    Object.freeze({
      id: 'storage_cask_lower_left',
      kind: 'storage',
      socket: SOCK_LOWER_LEFT,
      node: 'clamp_cask_lower_left',
      at: Object.freeze([toLocalX(30), toLocalY(18), toLocalZ(28)]),
      accepts: Object.freeze(['rum_cask', 'wine_barrel', 'keg', 'rum_bottle', 'spirit_flask']),
      slots: 8,
    }),
    Object.freeze({
      id: 'storage_cask_lower_right',
      kind: 'storage',
      socket: SOCK_LOWER_RIGHT,
      node: 'clamp_cask_lower_right',
      at: Object.freeze([toLocalX(66), toLocalY(18), toLocalZ(28)]),
      accepts: Object.freeze(['rum_cask', 'wine_barrel', 'keg', 'rum_bottle', 'spirit_flask']),
      slots: 8,
    }),
    Object.freeze({
      id: 'surface_pouring_cup_ledge',
      kind: 'surface',
      socket: SOCK_FRONT,
      at: Object.freeze([0, SURFACE_TOP_Y, toLocalZ(56)]),
      accepts: Object.freeze(['mug', 'tankard', 'rum_bottle', 'cup', 'ladle', 'funnel', 'small_prop']),
      clearanceM: Object.freeze([1.08, 0.34, 0.18]),
    }),
    Object.freeze({
      id: 'text_vintage_label_frame',
      kind: 'text',
      socket: SOCK_SIDE_LABEL,
      at: Object.freeze([toLocalX(87), toLocalY(40), toLocalZ(30)]),
    }),
  ]),
});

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
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + shift).toFixed(4);
      handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + shift).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
}

function carveCrescentSaddle(g, cxSaddle, yBase, yTop, z0, z1, oakDark, oakMain, ironDark, lodLevel) {
  // Concave crescent-shaped oak cask cradle beam (empty! ready for horizontal rum casks)
  const halfW = 14;
  const arcCenterY = yTop + 6;
  const arcR = 13.5;
  for (let dx = -halfW; dx <= halfW; dx++) {
    const x = cxSaddle + dx;
    const under = arcR * arcR - dx * dx;
    const curveY = under > 0 ? Math.floor(arcCenterY - Math.sqrt(under)) : yTop;
    const h = Math.max(yBase + 2, Math.min(yTop, curveY));
    g.box(x, yBase, z0, x, h, z1, Math.abs(dx) >= halfW - 2 ? oakDark : oakMain);
    if (lodLevel === 0 && h <= yTop && Math.abs(dx) >= halfW - 3) {
      // Forged-iron protective saddle-horn chock plate
      g.box(x, h, z0, x, h, z1, ironDark, MAT_METAL);
    }
  }
}

function buildCaskCradleRackGeometry(g, lodLevel) {
  const oakDark = paint('timber', 0x4b311e);
  const oakMain = paint('timber', 0x764d2f);
  const oakLight = paint('timber', 0x996945);
  const ironDark = paint('metal', 0x31363f);
  const brass = paint('metal', 0xdca742);
  const copper = paint('metal', 0xb46238);

  // 1. Heavy grounded dark-oak base sill frame & front pouring mug-rest apron (y = 0..10)
  // Left, center, and right fore-aft timber runners resting strictly flush on Y = 0
  for (const sx of [10, 45, 80]) {
    g.box(sx, 0, 8, sx + 6, 5, 58, oakDark);
    // Forged-iron corner foot straps
    g.box(sx, 0, 8, sx + 6, 5, 10, ironDark, MAT_METAL);
    g.box(sx, 0, 56, sx + 6, 5, 58, ironDark, MAT_METAL);
  }
  // Transverse tie-beams joining the sill runners (y = 2..6)
  g.box(10, 2, 12, 86, 6, 18, oakMain);
  g.box(10, 2, 38, 86, 6, 44, oakMain);

  // Front pouring apron: hammered-copper dry drip-gutter trough + empty oak mug-rest ledge (z = 46..60, y = 6..10)
  // Strictly dry and empty — ZERO baked liquid, mugs, bottles, or ladles!
  g.box(10, 6, 46, 86, 9, 60, oakDark);
  g.box(12, 10, 54, 84, 10, 60, oakLight); // flat empty oak mug-rest ledge (top at y=10 -> 0.176m)
  // Recessed dry hammered-copper drip channel (z = 47..53, y = 7..10)
  g.box(14, 7, 47, 82, 10, 53, copper, MAT_METAL);
  g.clearBox(16, 9, 48, 80, 10, 52);
  if (lodLevel === 0) {
    // Copper slatted drain grate bars inside dry gutter
    for (let gx = 20; gx <= 76; gx += 6) {
      g.box(gx, 9, 48, gx + 1, 9, 52, copper, MAT_METAL);
    }
    // Brass corner trim rivets along mug-rest edge
    for (const rx of [14, 48, 82]) {
      g.box(rx - 1, 8, 60, rx + 1, 9, 60, brass, MAT_METAL);
    }
  }

  // 2. Iron-strapped heavy vertical oak stanchion posts (y = 6..65)
  for (const px of [10, 45, 80]) {
    const postTop = px === 45 ? 58 : 65;
    for (const pz of [12, 40]) {
      g.box(px, 6, pz, px + 6, postTop, pz + 6, oakDark);
      g.box(px + 1, 8, pz + 1, px + 5, postTop - 2, pz + 5, oakMain);
      // Forged-iron bolted reinforcing collars at base, mid-tier & top
      g.box(px, 8, pz, px + 6, 11, pz + 6, ironDark, MAT_METAL);
      g.box(px, 42, pz, px + 6, 45, pz + 6, ironDark, MAT_METAL);
      if (px !== 45) {
        g.box(px, 62, pz, px + 6, 65, pz + 6, ironDark, MAT_METAL);
      }
    }
    // Side fore-aft tie rails between front & rear stanchions
    g.box(px + 1, 24, 18, px + 5, 28, 40, oakMain);
    g.box(px + 1, 52, 18, px + 5, 56, 40, oakMain);
  }

  // Diagonal oak knee braces on outer rear & side frames (LOD0)
  if (lodLevel === 0) {
    for (let step = 0; step < 8; step++) {
      g.box(16 + step, 36 + step, 13, 18 + step, 38 + step, 16, oakDark);
      g.box(78 - step, 36 + step, 13, 80 - step, 38 + step, 16, oakDark);
    }
  }

  // 3. Lower tier twin empty crescent-shaped oak cask saddles (y = 10..24, x = 30 & x = 66)
  // Front & rear saddle crossbeams
  g.box(12, 10, 14, 84, 14, 19, oakDark);
  g.box(12, 10, 39, 84, 14, 44, oakDark);
  carveCrescentSaddle(g, 30, 14, 24, 14, 19, oakDark, oakMain, ironDark, lodLevel);
  carveCrescentSaddle(g, 30, 14, 24, 39, 44, oakDark, oakMain, ironDark, lodLevel);
  carveCrescentSaddle(g, 66, 14, 24, 14, 19, oakDark, oakMain, ironDark, lodLevel);
  carveCrescentSaddle(g, 66, 14, 24, 39, 44, oakDark, oakMain, ironDark, lodLevel);

  // Hinged forged-iron retaining-clamp brackets on lower saddle front horns (`clamp_cask_lower_left/right`)
  for (const cxClamp of [16, 42, 52, 78]) {
    g.box(cxClamp, 23, 40, cxClamp + 2, 27, 45, ironDark, MAT_METAL);
    if (lodLevel === 0) {
      g.box(cxClamp, 25, 45, cxClamp + 2, 26, 46, brass, MAT_METAL);
    }
  }

  // 4. Upper tier twin empty crescent-shaped oak cask saddles (y = 44..60, x = 30 & x = 66)
  g.box(10, 44, 14, 86, 49, 20, oakDark);
  g.box(10, 44, 38, 86, 49, 44, oakDark);
  // Iron tie-bolts across upper crossbeams
  if (lodLevel === 0) {
    for (const bx of [13, 48, 83]) {
      g.box(bx - 1, 45, 44, bx + 1, 48, 45, ironDark, MAT_METAL);
    }
  }
  carveCrescentSaddle(g, 30, 49, 60, 14, 20, oakDark, oakMain, ironDark, lodLevel);
  carveCrescentSaddle(g, 30, 49, 60, 38, 44, oakDark, oakMain, ironDark, lodLevel);
  carveCrescentSaddle(g, 66, 49, 60, 14, 20, oakDark, oakMain, ironDark, lodLevel);
  carveCrescentSaddle(g, 66, 49, 60, 38, 44, oakDark, oakMain, ironDark, lodLevel);

  // 5. Right-side beveled brass vintage-label signboard frame (x = 86..89, z = 20..38, y = 30..50)
  g.box(86, 30, 20, 88, 50, 38, brass, MAT_METAL);
  g.box(87, 32, 22, 88, 48, 36, oakDark);
  if (lodLevel === 0) {
    // Horizontal brass vintage-slot divider bars inside label frame
    g.box(88, 37, 22, 89, 38, 36, brass, MAT_METAL);
    g.box(88, 43, 22, 89, 44, 36, brass, MAT_METAL);
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  buildCaskCradleRackGeometry(g, lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}
