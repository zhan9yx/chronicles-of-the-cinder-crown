/**
 * @file src/content/packs/cultures/marches_ironthorn/at2_09_it_furn_ironbound_pine_feast_bench_table.js
 * AT2-09 Seat 4 Standalone Atomic Furnishing Module:
 * `c3_it_furn_ironbound_pine_feast_bench_table` - 包铁松木长宴桌凳组 (Iron-Bound Pine Feast Bench Table).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: Marches of Ironthorn rugged heavy joined-plank aged red-pine
 *     garrison feast table and twin flanking solid-pine long benches resting strictly flush on
 *     Y = 0, sculpted with forged black-iron shod skids, X-braced heavy trestle legs bolted with
 *     iron diamond gussets, wedged longitudinal stretcher beam, riveted iron corner brackets and
 *     nailhead end-cleats on the bare 5-plank tabletop, and embossed Ironthorn heraldic iron
 *     crest plaques mounted at both table ends.
 *  2. Strictly zero baked pickupable goods (no baked wooden tankards, roast iron platters,
 *     candelabra, bread loaves, cutlery, or loose table runners); all four-person seating,
 *     individual place settings, and feast centerpieces bind dynamically via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, flush floor grounding (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []`.
 */

import {
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_it_furn_ironbound_pine_feast_bench_table';

const VS = 0.018; // 18mm heavy frontier red-pine & forged black-iron joinery
const DIM_X = 124; // 2.232m length
const DIM_Y = 48; // 0.864m height
const DIM_Z = 88; // 1.584m width (table + both flanking benches)
const CZ = 44;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = +((43 + 1) * VS).toFixed(4); // 0.792m feast tabletop height
const SEAT_TOP_Y = +((24 + 1) * VS).toFixed(4); // 0.45m long bench seat height

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

export const spec = Object.freeze({
  id: entryId,
  name: '包铁松木长宴桌凳组',
  nameEn: 'Iron-Bound Heavy Pine Frontier Garrison Feast Bench Table',
  category: 'furnishing',
  subCategory: 'dining_table',
  functionalSlotType: 'dining_table',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 2,
  heightM: SURFACE_TOP_Y,
  purchaseCostGp: 68,
  actionId: 'sit_at_garrison_feast_table',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 5,
    displaySlotCapacity: 1,
    storageSlotCapacity: 0,
    customerSeatCapacity: 4,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 2,
    provenanceEligible: false,
    familyId: 'marches_ironthorn_garrison_furnishing',
    variantId: 'ironbound_pine_feast_bench_table_atomic',
    appearanceSignature: 'ironbound_x_braced_heavy_pine_feast_table_twin_long_benches_crest_plaque',
    biomeTags: Object.freeze(['northern_marches', 'frontier_keep']),
    cultureTags: Object.freeze(['marches_ironthorn']),
    interactionPurpose: 'garrison_communal_feast_dining',
  }),
  palette: Object.freeze({
    pineLight: 0xa47954,
    pineAged: 0x896040,
    larchSmoked: 0x563a25,
    larchDeep: 0x3b2618,
    ironDark: 0x23272e,
    steelEdge: 0x8b9bb0,
    brassRivet: 0xc59340,
  }),
  tags: Object.freeze(['culture', 'marches_ironthorn', 'furnishing', 'dining_table', 'garrison_feast', 'atomic_v2']),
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

function makeSocket(id, role, actionId, approachPos, contactPos, exitPos, yawRad, isSeat = false) {
  return Object.freeze({
    id,
    socketRole: role,
    entityId: entryId,
    floorId: 0,
    actionId,
    approachLocal: makeTransform(`${id}_approach`, approachPos[0], approachPos[1], approachPos[2], yawRad),
    contactLocal: makeTransform(`${id}_contact`, contactPos[0], contactPos[1], contactPos[2], yawRad),
    exitLocal: makeTransform(`${id}_exit`, exitPos[0], exitPos[1], exitPos[2], yawRad),
    actorAnchor: isSeat ? 'pelvis' : 'feet',
    approachRadius: 0.64,
    facingTolerance: 0.35,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

const SOCK_SEAT_NW = `sock_${entryId}_seat_nw`;
const SOCK_SEAT_NE = `sock_${entryId}_seat_ne`;
const SOCK_SEAT_SW = `sock_${entryId}_seat_sw`;
const SOCK_SEAT_SE = `sock_${entryId}_seat_se`;
const SOCK_HEAD = `sock_${entryId}_head_end`;

export const furnishingMeta = Object.freeze({
  id: entryId,
  functionalSlotType: 'dining_table',
  surfaceTopY: SURFACE_TOP_Y,
  seatY: SEAT_TOP_Y,
  supportRects: Object.freeze([
    Object.freeze({ x: toLocalX(38), z: toLocalZ(30), hx: 0.23, hz: 0.14 }),
    Object.freeze({ x: toLocalX(86), z: toLocalZ(30), hx: 0.23, hz: 0.14 }),
    Object.freeze({ x: toLocalX(38), z: toLocalZ(58), hx: 0.23, hz: 0.14 }),
    Object.freeze({ x: toLocalX(86), z: toLocalZ(58), hx: 0.23, hz: 0.14 }),
    Object.freeze({ x: 0, z: 0, hx: 0.44, hz: 0.17 }),
  ]),
  interactionSockets: Object.freeze([
    makeSocket(
      SOCK_SEAT_NW,
      'dining_seat_nw',
      'sit_at_garrison_feast_table',
      [toLocalX(38), 0, toLocalZ(2) - 0.36],
      [toLocalX(38), SEAT_TOP_Y, toLocalZ(12)],
      [toLocalX(38), 0, toLocalZ(2) - 0.46],
      0,
      true
    ),
    makeSocket(
      SOCK_SEAT_NE,
      'dining_seat_ne',
      'sit_at_garrison_feast_table',
      [toLocalX(86), 0, toLocalZ(2) - 0.36],
      [toLocalX(86), SEAT_TOP_Y, toLocalZ(12)],
      [toLocalX(86), 0, toLocalZ(2) - 0.46],
      0,
      true
    ),
    makeSocket(
      SOCK_SEAT_SW,
      'dining_seat_sw',
      'sit_at_garrison_feast_table',
      [toLocalX(38), 0, toLocalZ(86) + 0.36],
      [toLocalX(38), SEAT_TOP_Y, toLocalZ(76)],
      [toLocalX(38), 0, toLocalZ(86) + 0.46],
      Math.PI,
      true
    ),
    makeSocket(
      SOCK_SEAT_SE,
      'dining_seat_se',
      'sit_at_garrison_feast_table',
      [toLocalX(86), 0, toLocalZ(86) + 0.36],
      [toLocalX(86), SEAT_TOP_Y, toLocalZ(76)],
      [toLocalX(86), 0, toLocalZ(86) + 0.46],
      Math.PI,
      true
    ),
    makeSocket(
      SOCK_HEAD,
      'feast_table_head',
      'serve_garrison_feast_table',
      [toLocalX(118) + 0.48, 0, 0],
      [toLocalX(118) + 0.24, 0, 0],
      [toLocalX(118) + 0.58, 0, 0],
      -Math.PI * 0.5,
      false
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'seat_bench_nw',
      kind: 'seat',
      socket: SOCK_SEAT_NW,
      at: Object.freeze([toLocalX(38), SEAT_TOP_Y, toLocalZ(12)]),
    }),
    Object.freeze({
      id: 'seat_bench_ne',
      kind: 'seat',
      socket: SOCK_SEAT_NE,
      at: Object.freeze([toLocalX(86), SEAT_TOP_Y, toLocalZ(12)]),
    }),
    Object.freeze({
      id: 'seat_bench_sw',
      kind: 'seat',
      socket: SOCK_SEAT_SW,
      at: Object.freeze([toLocalX(38), SEAT_TOP_Y, toLocalZ(76)]),
    }),
    Object.freeze({
      id: 'seat_bench_se',
      kind: 'seat',
      socket: SOCK_SEAT_SE,
      at: Object.freeze([toLocalX(86), SEAT_TOP_Y, toLocalZ(76)]),
    }),
    Object.freeze({
      id: 'surface_place_nw',
      kind: 'surface',
      socket: SOCK_SEAT_NW,
      at: Object.freeze([toLocalX(38), SURFACE_TOP_Y, toLocalZ(30)]),
      accepts: Object.freeze(['tankard', 'mug', 'plate', 'bowl', 'bread', 'cutlery', 'roast_platter']),
      clearanceM: Object.freeze([0.46, 0.32, 0.28]),
    }),
    Object.freeze({
      id: 'surface_place_ne',
      kind: 'surface',
      socket: SOCK_SEAT_NE,
      at: Object.freeze([toLocalX(86), SURFACE_TOP_Y, toLocalZ(30)]),
      accepts: Object.freeze(['tankard', 'mug', 'plate', 'bowl', 'bread', 'cutlery', 'roast_platter']),
      clearanceM: Object.freeze([0.46, 0.32, 0.28]),
    }),
    Object.freeze({
      id: 'surface_place_sw',
      kind: 'surface',
      socket: SOCK_SEAT_SW,
      at: Object.freeze([toLocalX(38), SURFACE_TOP_Y, toLocalZ(58)]),
      accepts: Object.freeze(['tankard', 'mug', 'plate', 'bowl', 'bread', 'cutlery', 'roast_platter']),
      clearanceM: Object.freeze([0.46, 0.32, 0.28]),
    }),
    Object.freeze({
      id: 'surface_place_se',
      kind: 'surface',
      socket: SOCK_SEAT_SE,
      at: Object.freeze([toLocalX(86), SURFACE_TOP_Y, toLocalZ(58)]),
      accepts: Object.freeze(['tankard', 'mug', 'plate', 'bowl', 'bread', 'cutlery', 'roast_platter']),
      clearanceM: Object.freeze([0.46, 0.32, 0.28]),
    }),
    Object.freeze({
      id: 'display_feast_centerpiece',
      kind: 'display',
      socket: SOCK_HEAD,
      at: Object.freeze([0, SURFACE_TOP_Y, 0]),
      accepts: Object.freeze(['roast_platter', 'candelabrum', 'ale_pitcher', 'feast_tray', 'lantern', 'war_map']),
      clearanceM: Object.freeze([0.88, 0.44, 0.34]),
    }),
    Object.freeze({
      id: 'text_ironthorn_crest_plaque',
      kind: 'text',
      socket: SOCK_HEAD,
      at: Object.freeze([toLocalX(117), toLocalY(36), 0]),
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

function buildFeastTableAndBenchesGeometry(g, lodLevel) {
  const pineLight = paint('timber', 0xa47954);
  const pineAged = paint('timber', 0x896040);
  const larchSmoked = paint('timber', 0x563a25);
  const larchDeep = paint('timber', 0x3b2618);
  const ironDark = paint('metal', 0x23272e);
  const steelEdge = paint('metal', 0x8b9bb0);
  const brassRivet = paint('metal', 0xc59340);

  // 1. Twin heavy iron-shod X-braced pine table trestle frames resting strictly flush on Y = 0
  for (const tx of [20, 98]) {
    // Iron-shod floor sleigh-foot skid under each trestle (y = 0..5, z = 23..65)
    g.box(tx, 0, 23, tx + 6, 2, 65, ironDark, MAT_METAL);
    g.box(tx, 3, 24, tx + 6, 6, 64, larchDeep);

    // Bold diagonal X-crossed thick pine trestle legs (y = 6..38, z = 26..62)
    strand(g, [[tx + 3, 6, 27], [tx + 3, 38, 61]], larchSmoked, 2.4);
    strand(g, [[tx + 3, 6, 61], [tx + 3, 38, 27]], larchSmoked, 2.4);

    // Central forged black-iron diamond bolt gusset clamping the X-intersection
    g.box(tx - 1, 18, 40, tx + 7, 26, 48, ironDark, MAT_METAL);
    if (lodLevel === 0) {
      g.box(tx - 1, 21, 43, tx + 7, 23, 45, brassRivet, MAT_METAL);
    }

    // Upper trestle bolster crossbeam under tabletop (y = 35..38, z = 24..64)
    g.box(tx, 35, 24, tx + 6, 38, 64, larchDeep);
    // Longitudinal diagonal knee braces toward table center
    const dir = tx < 60 ? 1 : -1;
    strand(g, [[tx + 3, 24, CZ], [tx + 3 + dir * 13, 37, CZ]], larchSmoked, 2.0);
  }

  // Heavy mortised longitudinal lower stretcher beam with forged iron wedge keys (y = 14..18)
  g.box(13, 14, 41, 111, 18, 47, larchDeep);
  g.box(13, 13, 41, 16, 20, 47, ironDark, MAT_METAL);
  g.box(108, 13, 41, 111, 20, 47, ironDark, MAT_METAL);

  // Under-table side apron rails (y = 34..38)
  g.box(22, 34, 26, 102, 38, 29, larchDeep);
  g.box(22, 34, 59, 102, 38, 62, larchDeep);

  // 2. Heavy 5-plank joined aged red-pine bare tabletop (x = 8..116, z = 22..66, y = 39..43 -> SURFACE_TOP_Y = 0.792m)
  // Strictly bare tabletop — ZERO baked tankards, roast platters, candelabra, bread, or cutlery!
  const plankZones = [
    [22, 30, pineAged],
    [31, 39, pineLight],
    [40, 48, pineAged],
    [49, 57, pineLight],
    [58, 66, pineAged],
  ];
  for (const [pz0, pz1, mat] of plankZones) {
    g.box(8, 39, pz0, 116, 43, pz1, mat);
  }
  // End breadboard cleats & riveted black-iron corner clamp straps
  g.box(8, 39, 22, 13, 43, 66, larchSmoked);
  g.box(111, 39, 22, 116, 43, 66, larchSmoked);
  for (const [cxB, czB] of [
    [8, 22],
    [110, 22],
    [8, 60],
    [110, 60],
  ]) {
    g.box(cxB, 39, czB, cxB + 6, 43, czB + 6, ironDark, MAT_METAL);
    if (lodLevel === 0) {
      g.box(cxB + 2, 43, czB + 2, cxB + 3, 43, czB + 3, brassRivet, MAT_METAL);
    }
  }
  // Forged iron nailhead rivets along breadboard cleats (LOD0)
  if (lodLevel === 0) {
    for (let rz = 32; rz <= 56; rz += 8) {
      g.box(10, 43, rz, 11, 43, rz + 1, ironDark, MAT_METAL);
      g.box(113, 43, rz, 114, 43, rz + 1, ironDark, MAT_METAL);
    }
  }

  // 3. Twin table-end Ironthorn heraldic iron crest plaques (x = 6..8 & x = 116..118, z = 37..51, y = 31..42)
  for (const pxEnd of [6, 116]) {
    g.box(pxEnd, 32, 37, pxEnd + 1, 42, 51, ironDark, MAT_METAL);
    // Embossed frost-steel Ironthorn cross-briar emblem on outer plaque face
    const faceX = pxEnd === 6 ? 6 : 117;
    g.box(faceX, 34, 43, faceX, 40, 45, steelEdge, MAT_METAL);
    g.box(faceX, 36, 40, faceX, 38, 48, steelEdge, MAT_METAL);
    if (lodLevel === 0) {
      g.box(faceX, 37, 44, faceX, 37, 44, brassRivet, MAT_METAL);
    }
  }

  // 4. Twin flanking solid-pine ironbound long benches resting strictly flush on Y = 0 (z = 6..18 & z = 70..82)
  for (const bz0 of [6, 70]) {
    const bzMid = bz0 + 6;
    // Two iron-shod stout pine bench legs strictly grounded at Y = 0 (x = 22..27 & x = 97..102)
    for (const bx of [22, 97]) {
      g.box(bx, 0, bz0 + 1, bx + 5, 2, bz0 + 11, ironDark, MAT_METAL);
      g.box(bx, 3, bz0 + 2, bx + 5, 21, bz0 + 10, larchSmoked);
      if (lodLevel === 0) {
        g.box(bx - 1, 14, bz0 + 1, bx + 6, 16, bz0 + 11, ironDark, MAT_METAL);
      }
    }
    // Longitudinal bench stretcher rail (y = 8..11)
    g.box(19, 8, bzMid - 1, 105, 11, bzMid + 1, larchDeep);
    // Thick two-plank pine bench seat deck (top strictly at y = 24 -> SEAT_TOP_Y = 0.45m)
    g.box(14, 22, bz0, 110, 24, bz0 + 5, pineAged);
    g.box(14, 22, bz0 + 6, 110, 24, bz0 + 12, pineLight);
    // Forged black-iron end binding U-straps on both bench ends
    g.box(14, 21, bz0, 17, 24, bz0 + 12, ironDark, MAT_METAL);
    g.box(107, 21, bz0, 110, 24, bz0 + 12, ironDark, MAT_METAL);
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  buildFeastTableAndBenchesGeometry(g, lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
    kineticMetadata: Object.freeze([]),
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = Object.freeze([]);
  return handle;
}
