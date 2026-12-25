/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/at4_p2_c10_urb_roped_cargo_crate_pile.js
 * Phase 2 (S2_PHASE2) Wave P2A02 Seat neon04 Standalone Atomic Furnishing Module:
 * `c10_urb_roped_cargo_crate_pile` - 捆绳货箱栈台 (Roped Cargo Crate Stack).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: street-and-harbor stepped pine iron-bound cargo crate stack
 *     resting strictly flush on Y = 0 on heavy moisture-proof dark-oak pallet skids with slatted
 *     decking, featuring a large iron-cornered main lower shipping crate with horizontal hemp-rope
 *     lashing straps, forged-iron tie-down anchor rings, front riveted freight manifest signboard,
 *     a flat bare front stacking ledge, plus two staggered open-top empty wooden cargo bin crates
 *     genuinely hollowed via `g.clearBox(...)` (never using `colorHex = 0`).
 *  2. Strictly zero baked pickupable goods (no baked loose cargo parcels, bottles, crowbars,
 *     coiled rope bundles, tarpaulins, or ledgers); all stacked freight, bulk storage, tools,
 *     and shipping manifests bind dynamically via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     lazy evaluation (no top-level `build()`), valid `storageProfile.kind = 'cargo_crate_stack'`
 *     and `storageProfile.slots === sum(storage port slots) = 16`, static single-mesh hygiene
 *     (no `articulations`, `socket.part`, or `port.node`), flush floor grounding (`bufMinY === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []`.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_roped_cargo_crate_pile';

const VS = 0.016; // 16mm rugged dockside pine & forged-iron crate joinery
const DIM_X = 104; // 1.664m width
const DIM_Y = 76; // 1.216m height
const DIM_Z = 82; // 1.312m depth

const MAT_TIMBER = 'timber';
const MAT_ROPE = 'fabric';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_SEAL = 'glaze';

const SURFACE_TOP_Y = +((46 + 1) * VS).toFixed(4); // 0.752m flat lower-crate front stacking deck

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
    id: 'cargo_lashing_tie_rings',
    kind: 'lashing_anchor_rings',
    pivotMeters: [toLocalX(36), toLocalY(26), toLocalZ(62)],
    axis: 'x',
    swingDeg: 65,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '捆绳货箱栈台',
  nameEn: 'Roped Cargo Crate Stack',
  category: 'furnishing',
  subCategory: 'roped_cargo_crate_pile',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 2,
  heightM: +(72 * VS).toFixed(3),
  purchaseCostGp: 20,
  actionId: 'inspect_roped_cargo_crates',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 1,
    displaySlotCapacity: 0,
    storageSlotCapacity: 16,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 0,
    provenanceEligible: false,
    familyId: 'c10_family_market_stalls_crates_carts',
    variantId: 'roped_cargo_crate_pile_atomic',
    appearanceSignature: 'stepped_pine_ironbound_crate_pallet_hollow_open_bins_hemp_lashings',
    biomeTags: Object.freeze(['urban_market', 'coastal_harbor']),
    cultureTags: Object.freeze(['kingdom_greyharbor_south']),
    interactionPurpose: 'dockside_cargo_stacking_and_storage',
  }),
  palette: Object.freeze({
    oakDark: 0x523820,
    pineMain: 0xa67846,
    pineLight: 0xc2955e,
    cedarMid: 0x875c34,
    hempRope: 0xd4b26a,
    ironDark: 0x262a32,
    brassStud: 0xd4a952,
    sealRed: 0xb83832,
  }),
  tags: Object.freeze(['furnishing', 'urban', 'crates', 'cargo', 'storage', 'atomic_p2']),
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

function makeSocket(id, role, actionId, approachPos, contactPos, exitPos, yawRad) {
  return Object.freeze({
    id,
    socketRole: role,
    entityId: entryId,
    floorId: 0,
    actionId,
    approachLocal: makeTransform(`${id}_approach`, approachPos[0], approachPos[1], approachPos[2], yawRad),
    contactLocal: makeTransform(`${id}_contact`, contactPos[0], contactPos[1], contactPos[2], yawRad),
    exitLocal: makeTransform(`${id}_exit`, exitPos[0], exitPos[1], exitPos[2], yawRad),
    actorAnchor: 'feet',
    approachRadius: 0.68,
    facingTolerance: 0.35,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

const SOCK_FRONT = `sock_${entryId}_front`;
const SOCK_RIGHT = `sock_${entryId}_right`;
const SOCK_LEFT = `sock_${entryId}_left`;

export const furnishingMeta = Object.freeze({
  id: entryId,
  functionalSlotType: 'storage_chest',
  surfaceTopY: SURFACE_TOP_Y,
  supportRects: Object.freeze([
    Object.freeze({ x: toLocalX(36), z: toLocalZ(54), hx: 0.38, hz: 0.12 }),
    Object.freeze({ x: toLocalX(79), z: toLocalZ(43), hx: 0.20, hz: 0.34 }),
  ]),
  storageProfile: Object.freeze({
    kind: 'cargo_crate_stack',
    slots: 16,
    capacityKg: 320,
  }),
  interactionSockets: Object.freeze([
    makeSocket(
      SOCK_FRONT,
      'cargo_front_primary',
      'inspect_roped_cargo_crates',
      [toLocalX(44), 0, toLocalZ(74) + 0.52],
      [toLocalX(44), 0, toLocalZ(74) + 0.26],
      [toLocalX(44), 0, toLocalZ(74) + 0.62],
      Math.PI
    ),
    makeSocket(
      SOCK_RIGHT,
      'cargo_right_bin',
      'pack_right_cargo_bin',
      [toLocalX(96) + 0.50, 0, toLocalZ(43)],
      [toLocalX(96) + 0.24, 0, toLocalZ(43)],
      [toLocalX(96) + 0.60, 0, toLocalZ(43)],
      -Math.PI * 0.5
    ),
    makeSocket(
      SOCK_LEFT,
      'cargo_left_upper_bin',
      'pack_upper_cargo_bin',
      [toLocalX(8) - 0.50, 0, toLocalZ(30)],
      [toLocalX(8) - 0.24, 0, toLocalZ(30)],
      [toLocalX(8) - 0.60, 0, toLocalZ(30)],
      Math.PI * 0.5
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cargo_upper_open_bin',
      kind: 'cargo',
      socket: SOCK_LEFT,
      at: Object.freeze([toLocalX(33), toLocalY(51), toLocalZ(30)]),
      accepts: Object.freeze(['crate', 'sack', 'barrel', 'bale', 'parcel', 'cargo_pack', 'supply_box']),
      clearanceM: Object.freeze([0.46, 0.42, 0.38]),
    }),
    Object.freeze({
      id: 'cargo_right_open_bin',
      kind: 'cargo',
      socket: SOCK_RIGHT,
      at: Object.freeze([toLocalX(79), toLocalY(12), toLocalZ(43)]),
      accepts: Object.freeze(['crate', 'sack', 'barrel', 'bale', 'parcel', 'cargo_pack', 'supply_box']),
      clearanceM: Object.freeze([0.36, 0.48, 0.66]),
    }),
    Object.freeze({
      id: 'storage_lower_main_crate',
      kind: 'storage',
      socket: SOCK_FRONT,
      at: Object.freeze([toLocalX(36), toLocalY(26), toLocalZ(37)]),
      accepts: Object.freeze(['crate', 'sack', 'parcel', 'trade_good', 'provision_box', 'tool', 'rope_coil']),
      slots: 10,
    }),
    Object.freeze({
      id: 'storage_right_bin_crate',
      kind: 'storage',
      socket: SOCK_RIGHT,
      at: Object.freeze([toLocalX(79), toLocalY(24), toLocalZ(43)]),
      accepts: Object.freeze(['crate', 'sack', 'parcel', 'trade_good', 'provision_box', 'tool', 'rope_coil']),
      slots: 6,
    }),
    Object.freeze({
      id: 'surface_front_stacking_deck',
      kind: 'surface',
      socket: SOCK_FRONT,
      at: Object.freeze([toLocalX(36), SURFACE_TOP_Y, toLocalZ(54)]),
      accepts: Object.freeze(['ledger', 'lantern', 'parcel', 'rope_coil', 'bottle', 'tool', 'small_prop']),
      clearanceM: Object.freeze([0.76, 0.36, 0.24]),
    }),
    Object.freeze({
      id: 'surface_right_rim_ledge',
      kind: 'surface',
      socket: SOCK_RIGHT,
      at: Object.freeze([toLocalX(79), toLocalY(39), toLocalZ(43)]),
      accepts: Object.freeze(['crate', 'parcel', 'tarp_roll', 'rope_coil', 'small_prop']),
      clearanceM: Object.freeze([0.44, 0.34, 0.72]),
    }),
    Object.freeze({
      id: 'text_freight_manifest_plaque',
      kind: 'text',
      socket: SOCK_FRONT,
      at: Object.freeze([toLocalX(34), toLocalY(32), toLocalZ(63)]),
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

function buildIronFramedCrate(g, x0, y0, z0, x1, y1, z1, mainMat, trimMat, ironDark, brassStud, openTop, lodLevel) {
  g.box(x0, y0, z0, x1, y1, z1, mainMat, MAT_TIMBER);

  // Exterior corner timber battens & forged black-iron corner binding plates
  for (const cx of [x0, x1 - 2]) {
    for (const cz of [z0, z1 - 2]) {
      g.box(cx, y0, cz, cx + 2, y1, cz + 2, trimMat, MAT_TIMBER);
      g.box(cx, y0, cz, cx + 2, y0 + 3, cz + 2, ironDark, MAT_METAL);
      g.box(cx, y1 - 3, cz, cx + 2, y1, cz + 2, ironDark, MAT_METAL);
      if (lodLevel === 0) {
        g.box(cx + 1, y0 + 1, cz + 1, cx + 1, y0 + 2, cz + 1, brassStud, MAT_BRASS);
        g.box(cx + 1, y1 - 2, cz + 1, cx + 1, y1 - 1, cz + 1, brassStud, MAT_BRASS);
      }
    }
  }

  // Top & bottom perimeter rim framing battens
  g.box(x0, y0, z0, x1, y0 + 2, z0 + 1, trimMat, MAT_TIMBER);
  g.box(x0, y0, z1 - 1, x1, y0 + 2, z1, trimMat, MAT_TIMBER);
  g.box(x0, y0, z0, x0 + 1, y0 + 2, z1, trimMat, MAT_TIMBER);
  g.box(x1 - 1, y0, z0, x1, y0 + 2, z1, trimMat, MAT_TIMBER);

  g.box(x0, y1 - 2, z0, x1, y1, z0 + 1, trimMat, MAT_TIMBER);
  g.box(x0, y1 - 2, z1 - 1, x1, y1, z1, trimMat, MAT_TIMBER);
  g.box(x0, y1 - 2, z0, x0 + 1, y1, z1, trimMat, MAT_TIMBER);
  g.box(x1 - 1, y1 - 2, z0, x1, y1, z1, trimMat, MAT_TIMBER);

  if (openTop) {
    // Genuinely hollow interior cavity via g.clearBox (NEVER passing colorHex = 0!)
    g.clearBox(x0 + 3, y0 + 3, z0 + 3, x1 - 3, y1 + 1, z1 - 3);
  }
}

function buildCratePileGeometry(g, lodLevel) {
  const oakDark = paint('timber', 0x523820);
  const pineMain = paint('timber', 0xa67846);
  const pineLight = paint('timber', 0xc2955e);
  const cedarMid = paint('timber', 0x875c34);
  const hempRope = paint('thatch', 0xd4b26a);
  const ironDark = paint('metal', 0x262a32);
  const brassStud = paint('metal', 0xd4a952);
  const sealRed = paint('silk', 0xb83832);

  // 1. Heavy moisture-proof slatted harbor pallet base resting strictly flush on Y = 0 (y = 0..7)
  for (const bx of [8, 48, 88]) {
    g.box(bx, 0, 8, bx + 7, 4, 74, oakDark, MAT_TIMBER);
  }
  const slatStep = lodLevel === 0 ? 7 : 10;
  for (let z = 9; z <= 70; z += slatStep) {
    g.box(6, 5, z, 97, 7, Math.min(73, z + 4), pineMain, MAT_TIMBER);
  }
  // Forged-iron tie-down anchor rings mounted along pallet front & side edges
  for (const rx of [16, 52, 86]) {
    g.box(rx - 1, 4, 74, rx + 1, 6, 75, ironDark, MAT_METAL);
    g.box(rx - 1, 4, 7, rx + 1, 6, 8, ironDark, MAT_METAL);
  }

  // 2. Main lower iron-bound pine shipping crate with flat bare stacking top (x = 10..62, z = 12..62, y = 8..46)
  buildIronFramedCrate(g, 10, 8, 12, 62, 46, 62, pineMain, oakDark, ironDark, brassStud, false, lodLevel);
  // Smooth bare pine planked top deck (y = 46 -> SURFACE_TOP_Y = 0.752m)
  g.box(13, 46, 15, 59, 46, 59, pineLight, MAT_TIMBER);
  // Horizontal structural hemp-rope lashing band cinched around crate waist with iron anchor eyes
  g.box(9, 24, 12, 10, 26, 62, hempRope, MAT_ROPE);
  g.box(62, 24, 12, 63, 26, 62, hempRope, MAT_ROPE);
  g.box(10, 24, 11, 62, 26, 12, hempRope, MAT_ROPE);
  g.box(10, 24, 62, 62, 26, 63, hempRope, MAT_ROPE);
  if (lodLevel === 0) {
    for (const ax of [18, 54]) {
      g.box(ax - 1, 23, 62, ax + 1, 27, 63, ironDark, MAT_METAL);
    }
  }
  // Front riveted freight manifest & customs stencil signboard plaque (x = 22..46, y = 30..40, z = 62..63)
  g.box(22, 30, 62, 46, 40, 63, oakDark, MAT_TIMBER);
  g.box(24, 32, 63, 44, 38, 63, pineLight, MAT_TIMBER);
  g.box(24, 34, 63, 28, 37, 63, sealRed, MAT_SEAL); // customs wax-seal mark on signboard

  // 3. Staggered open-top empty cedar cargo bin crate on right (x = 64..94, z = 18..68, y = 8..38)
  // Strictly empty hollow interior carved with g.clearBox — ZERO baked goods or tools!
  buildIronFramedCrate(g, 64, 8, 18, 94, 38, 68, cedarMid, oakDark, ironDark, brassStud, true, lodLevel);
  // Horizontal hemp-rope waist band around right open crate
  g.box(63, 20, 18, 64, 22, 68, hempRope, MAT_ROPE);
  g.box(94, 20, 18, 95, 22, 68, hempRope, MAT_ROPE);
  g.box(64, 20, 17, 94, 22, 18, hempRope, MAT_ROPE);
  g.box(64, 20, 68, 94, 22, 69, hempRope, MAT_ROPE);

  // 4. Staggered open-top empty upper-left pine crate stacked on rear-left of main crate (x = 14..52, z = 14..46, y = 47..72)
  // Leaves front ledge (z = 47..61) cleanly unobstructed for surface stacking!
  buildIronFramedCrate(g, 14, 47, 14, 52, 72, 46, pineLight, oakDark, ironDark, brassStud, true, lodLevel);
  // Structural vertical hemp-rope lashing strap cinching upper crate down to lower pallet rings
  g.box(32, 8, 11, 34, 72, 14, hempRope, MAT_ROPE);
  g.box(13, 58, 14, 14, 60, 46, hempRope, MAT_ROPE);
  g.box(52, 58, 14, 53, 60, 46, hempRope, MAT_ROPE);
  g.box(14, 58, 46, 52, 60, 47, hempRope, MAT_ROPE);
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  buildCratePileGeometry(g, lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel, inspectGrid: undefined }, {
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
