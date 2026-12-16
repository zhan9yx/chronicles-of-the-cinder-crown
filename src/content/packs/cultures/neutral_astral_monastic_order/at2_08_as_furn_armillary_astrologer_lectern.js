/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/at2_08_as_furn_armillary_astrologer_lectern.js
 * AT2-08 Seat 4 Standalone Atomic Furnishing Module:
 * `c3_as_furn_armillary_astrologer_lectern` - 浑天仪星象读经台 (Armillary Astrologer's Lectern).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: Astral Monastic Order deep midnight-slate, alabaster, and dark
 *     walnut reading lectern resting strictly flush on Y = 0, sculpted with an octagonal
 *     star-inlaid stone plinth, twin spiral-fluted walnut-and-brass columns, lower empty 3-bay
 *     star-chart scroll pigeonhole cubbies beneath an engraved brass azimuth dial panel, a flat
 *     empty horizontal star-charting work ledge backed by a brass-trimmed slanted reading
 *     book-board with raised lip, and a right-wing calibrated brass pedestal carrying a fixed
 *     multi-ring precision brass armillary sphere (`armillary_sphere_rings`).
 *  2. Strictly zero baked pickupable goods (no baked star codex, quill, inkwell, candle,
 *     spyglass, parallel ruler, or rolled scrolls); all astrology research, books, scrolls,
 *     and instruments bind dynamically via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 6`,
 *     flush floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and clean
 *     `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_as_furn_armillary_astrologer_lectern';

const VS = 0.016; // 16mm fine astral-monastic stone, walnut & chased-brass joinery
const DIM_X = 94; // 1.504m width
const DIM_Y = 104; // 1.664m height
const DIM_Z = 54; // 0.864m depth

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = +((64 + 1) * VS).toFixed(4); // 1.04m horizontal star-charting ledge height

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
    id: 'armillary_outer_meridian_ring',
    kind: 'armillary_ring_rotation',
    node: 'armillary_sphere_rings',
    pivotMeters: [toLocalX(72), toLocalY(84), toLocalZ(25)],
    axis: 'y',
    speedRadPerSec: 0.14,
  }),
  Object.freeze({
    id: 'armillary_inner_ecliptic_ring',
    kind: 'armillary_ring_rotation',
    node: 'armillary_sphere_rings',
    pivotMeters: [toLocalX(72), toLocalY(84), toLocalZ(25)],
    axis: 'x',
    speedRadPerSec: -0.21,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '浑天仪星象读经台',
  nameEn: 'Brass Armillary Astrologer Reading Lectern',
  category: 'furnishing',
  subCategory: 'workbench_anvil',
  functionalSlotType: 'workbench_anvil',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: +(101 * VS).toFixed(3),
  purchaseCostGp: 192,
  actionId: 'chart_stars_at_lectern',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 4,
    displaySlotCapacity: 1,
    storageSlotCapacity: 6,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 3,
    provenanceEligible: true,
    familyId: 'astral_monastic_observatory_furnishing',
    variantId: 'armillary_astrologer_lectern_atomic',
    appearanceSignature: 'midnight_slate_spiral_walnut_lectern_multi_ring_brass_armillary_scroll_cubbies',
    biomeTags: Object.freeze(['mountain_observatory', 'cloister_sanctuary']),
    cultureTags: Object.freeze(['neutral_astral_monastic_order']),
    interactionPurpose: 'celestial_charting_and_astrology_study',
  }),
  palette: Object.freeze({
    slateDark: 0x222c40,
    slateMid: 0x334155,
    alabaster: 0xd6d3c9,
    walnutDark: 0x453123,
    walnutMain: 0x6b503b,
    walnutLight: 0x8d6c52,
    brass: 0xcfa74e,
    brassBright: 0xf2c94c,
    copper: 0xa66738,
  }),
  tags: Object.freeze([
    'cultures',
    'neutral_astral_monastic_order',
    'furnishing',
    'workbench_anvil',
    'lectern',
    'armillary_sphere',
    'atomic_v2',
  ]),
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

const SOCK_STUDY = `sock_${entryId}_study`;
const SOCK_ARMILLARY = `sock_${entryId}_armillary`;
const SOCK_SCROLLS = `sock_${entryId}_scrolls`;

export const furnishingMeta = Object.freeze({
  id: entryId,
  functionalSlotType: 'workbench_anvil',
  surfaceTopY: SURFACE_TOP_Y,
  supportRects: Object.freeze([
    Object.freeze({ x: toLocalX(36), z: toLocalZ(34), hx: 0.38, hz: 0.12 }),
    Object.freeze({ x: toLocalX(35), z: toLocalZ(18), hx: 0.34, hz: 0.12 }),
  ]),
  storageProfile: Object.freeze({
    slots: 6,
    capacityKg: 30,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'armillary_sphere_rings',
      kind: 'rotary',
      axis: 'y',
      rangeDeg: Object.freeze([-180, 180]),
      defaultDeg: 0,
    }),
  ]),
  interactionSockets: Object.freeze([
    makeSocket(
      SOCK_STUDY,
      'astrology_station_primary',
      'chart_stars_at_lectern',
      [toLocalX(36), 0, toLocalZ(48) + 0.52],
      [toLocalX(36), 0, toLocalZ(48) + 0.26],
      [toLocalX(36), 0, toLocalZ(48) + 0.62],
      Math.PI
    ),
    makeSocket(
      SOCK_ARMILLARY,
      'armillary_calibration',
      'calibrate_armillary_rings',
      [toLocalX(72), 0, toLocalZ(48) + 0.50],
      [toLocalX(72), 0, toLocalZ(48) + 0.24],
      [toLocalX(72), 0, toLocalZ(48) + 0.60],
      Math.PI,
      'armillary_sphere_rings'
    ),
    makeSocket(
      SOCK_SCROLLS,
      'scroll_cubbies_front',
      'store_star_chart_scrolls',
      [toLocalX(44), 0, toLocalZ(48) + 0.48],
      [toLocalX(44), 0, toLocalZ(48) + 0.24],
      [toLocalX(44), 0, toLocalZ(48) + 0.58],
      Math.PI
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_astrology_study',
      kind: 'station',
      domain: 'astrology',
      socket: SOCK_STUDY,
      at: Object.freeze([toLocalX(36), SURFACE_TOP_Y, toLocalZ(34)]),
    }),
    Object.freeze({
      id: 'surface_lectern_book_board',
      kind: 'surface',
      socket: SOCK_STUDY,
      at: Object.freeze([toLocalX(35), toLocalY(69), toLocalZ(18)]),
      accepts: Object.freeze(['codex', 'grimoire', 'book', 'star_chart', 'scroll', 'ledger']),
      clearanceM: Object.freeze([0.68, 0.34, 0.28]),
    }),
    Object.freeze({
      id: 'surface_charting_work_ledge',
      kind: 'surface',
      socket: SOCK_STUDY,
      at: Object.freeze([toLocalX(36), SURFACE_TOP_Y, toLocalZ(34)]),
      accepts: Object.freeze(['inkwell', 'quill', 'spyglass', 'astrolabe', 'compass', 'candle', 'scroll']),
      clearanceM: Object.freeze([0.76, 0.32, 0.24]),
    }),
    Object.freeze({
      id: 'display_armillary_focus',
      kind: 'display',
      socket: SOCK_ARMILLARY,
      node: 'armillary_sphere_rings',
      at: Object.freeze([toLocalX(72), toLocalY(84), toLocalZ(25)]),
      accepts: Object.freeze(['star_crystal', 'lens', 'astrolabe_core', 'celestial_orb']),
      clearanceM: Object.freeze([0.20, 0.20, 0.20]),
    }),
    Object.freeze({
      id: 'storage_scroll_pigeonholes',
      kind: 'storage',
      socket: SOCK_SCROLLS,
      at: Object.freeze([toLocalX(44), toLocalY(26), toLocalZ(26)]),
      accepts: Object.freeze(['scroll', 'star_chart', 'book', 'quill', 'inkwell', 'lens']),
      slots: 6,
    }),
    Object.freeze({
      id: 'text_azimuth_dial_plaque',
      kind: 'text',
      socket: SOCK_STUDY,
      at: Object.freeze([toLocalX(44), toLocalY(47), toLocalZ(35)]),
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

function drawRing(g, cx, cy, cz, radius, plane, mat, channel, stepDeg) {
  for (let deg = 0; deg < 360; deg += stepDeg) {
    const rad = (deg * Math.PI) / 180;
    const c = Math.round(Math.cos(rad) * radius);
    const s = Math.round(Math.sin(rad) * radius);
    let x = cx;
    let y = cy;
    let z = cz;
    if (plane === 'xy') {
      x = cx + c;
      y = cy + s;
    } else if (plane === 'yz') {
      y = cy + c;
      z = cz + s;
    } else {
      x = cx + c;
      z = cz + s;
    }
    g.box(x, y, z, x + 1, y + 1, z + 1, mat, channel);
  }
}

function buildAstrologerLecternGeometry(g, lodLevel) {
  const slateDark = paint('ashlar', 0x222c40);
  const slateMid = paint('ashlar', 0x334155);
  const alabaster = paint('ashlar', 0xd6d3c9);
  const walnutDark = paint('timber', 0x453123);
  const walnutMain = paint('timber', 0x6b503b);
  const walnutLight = paint('timber', 0x8d6c52);
  const brass = paint('metal', 0xcfa74e);
  const brassBright = paint('metal', 0xf2c94c);
  const copper = paint('metal', 0xa66738);

  // 1. Octagonal star-inlaid midnight-slate & alabaster stepped base plinth (y = 0..12, flush at Y = 0)
  for (let z = 6; z <= 48; z++) {
    for (let x = 6; x <= 88; x++) {
      // Chamfered octagonal corners
      const corner = Math.max(0, 12 - x) + Math.max(0, x - 82) + Math.max(0, 12 - z) + Math.max(0, z - 42);
      if (corner > 6) continue;
      g.box(x, 0, z, x, 5, z, corner >= 5 ? slateMid : slateDark);
      if (corner <= 3 && x >= 10 && x <= 84 && z >= 9 && z <= 45) {
        g.box(x, 6, z, x, 9, z, alabaster);
      }
      if (corner <= 1 && x >= 13 && x <= 81 && z >= 12 && z <= 41) {
        g.box(x, 10, z, x, 12, z, walnutDark);
      }
    }
  }
  // Front brass star-motif trim strip along plinth front step (z = 46..48)
  g.box(16, 4, 47, 78, 5, 48, brass, MAT_METAL);
  if (lodLevel === 0) {
    for (const sx of [24, 47, 70]) {
      g.box(sx - 2, 6, 45, sx + 2, 7, 46, brassBright, MAT_METAL);
    }
  }

  // 2. Twin spiral-carved walnut & brass-inlaid pedestal columns (x = 18 & x = 70, z = 25, y = 13..60)
  for (const colX of [18, 70]) {
    // Column plinth & capital
    g.box(colX - 5, 13, 20, colX + 5, 17, 30, walnutDark);
    g.box(colX - 4, 16, 21, colX + 4, 17, 29, brass, MAT_METAL);
    g.box(colX - 5, 56, 20, colX + 5, 60, 30, walnutDark);
    g.box(colX - 4, 56, 21, colX + 4, 57, 29, brass, MAT_METAL);

    // Spiral-carved shaft (y = 18..55)
    const yStep = lodLevel === 0 ? 1 : 2;
    for (let y = 18; y <= 55; y += yStep) {
      const yEnd = Math.min(55, y + yStep - 1);
      const ang = (y - 18) * 0.28;
      const sx = Math.round(Math.cos(ang) * 3.2);
      const sz = Math.round(Math.sin(ang) * 3.2);
      g.box(colX - 3, y, 22, colX + 3, yEnd, 28, walnutMain);
      // Helical carved ridge with chased brass spiral fillet
      g.box(colX + sx - 1, y, 25 + sz - 1, colX + sx + 1, yEnd, 25 + sz + 1, walnutDark);
      if (lodLevel === 0) {
        g.box(colX - sx, y, 25 - sz, colX - sx, yEnd, 25 - sz, brass, MAT_METAL);
      }
    }
    // Mid-column brass ring collar
    g.box(colX - 4, 35, 21, colX + 4, 37, 29, brass, MAT_METAL);
  }

  // 3. Central cabinet: lower empty 3-bay star-chart scroll pigeonholes (y = 13..36) + upper brass azimuth dial panel (y = 37..58)
  g.box(24, 13, 16, 64, 59, 34, walnutDark);
  // Hollow empty 3-compartment scroll pigeonhole cubbies open toward front (+Z) — ZERO baked scrolls!
  g.clearBox(26, 16, 19, 62, 35, 35);
  // Inner walnut floor, ceiling & 2 vertical dividers creating 3 clean empty scroll slots
  g.box(26, 15, 19, 62, 16, 34, walnutMain);
  g.box(26, 35, 19, 62, 36, 34, walnutMain);
  g.box(38, 16, 19, 39, 35, 34, walnutMain);
  g.box(50, 16, 19, 51, 35, 34, walnutMain);
  if (lodLevel === 0) {
    g.box(26, 35, 34, 62, 36, 34, brass, MAT_METAL);
  }

  // Upper front recessed alabaster & midnight-slate star-azimuth dial panel (y = 38..56, z = 34..36)
  g.box(27, 38, 34, 61, 56, 34, alabaster);
  g.box(31, 40, 35, 57, 54, 35, slateDark);
  // Engraved circular brass compass-azimuth ring & crosshairs on front panel
  drawRing(g, 44, 47, 35, 6, 'xy', brass, MAT_METAL, lodLevel === 0 ? 18 : 30);
  g.box(44, 41, 36, 44, 53, 36, brassBright, MAT_METAL);
  g.box(38, 47, 36, 50, 47, 36, brassBright, MAT_METAL);

  // 4. Horizontal empty star-charting work ledge (y = 60..64 -> SURFACE_TOP_Y = 1.04m) + rear slanted brass-trimmed reading book-board
  // Strictly empty — ZERO baked codex, quill, inkwell, candle, or spyglass!
  g.box(8, 60, 26, 62, 64, 42, walnutDark);
  g.box(10, 64, 27, 60, 64, 40, slateMid);
  g.box(13, 64, 29, 57, 64, 38, walnutLight);
  // Chased brass perimeter molding on front edge of charting ledge
  g.box(8, 61, 42, 62, 64, 42, brass, MAT_METAL);

  // Rear slanted empty reading lectern slope (x = 10..60, z = 10..26, rising y = 65..73)
  for (let z = 10; z <= 26; z++) {
    const t = (26 - z) / 16;
    const topY = 65 + Math.round(t * 8);
    g.box(10, 60, z, 60, topY, z, walnutDark);
    g.box(12, topY, z, 58, topY, z, walnutMain);
  }
  // Raised brass-trimmed book-stop lip along lower edge of slanted board (z = 25..26)
  g.box(10, 65, 25, 60, 67, 26, walnutDark);
  g.box(10, 67, 25, 60, 67, 26, brass, MAT_METAL);
  // Brass side trim strips framing the empty reading slope
  if (lodLevel === 0) {
    for (let z = 10; z <= 25; z++) {
      const topY = 65 + Math.round(((26 - z) / 16) * 8);
      g.box(10, topY, z, 11, topY + 1, z, brass, MAT_METAL);
      g.box(59, topY, z, 60, topY + 1, z, brass, MAT_METAL);
    }
  }

  // 5. Right-wing calibrated copper/brass azimuth pedestal & fixed multi-ring precision brass armillary sphere (cx = 72, cy = 84, cz = 25)
  g.box(62, 60, 15, 84, 65, 35, slateDark);
  g.box(64, 65, 17, 82, 66, 33, copper, MAT_METAL); // calibrated copper degree dial plate
  // Turned brass support stem & meridian cradle fork (y = 67..72)
  g.box(70, 67, 23, 74, 71, 27, brass, MAT_METAL);
  g.box(65, 70, 24, 79, 71, 26, copper, MAT_METAL);

  // 3 intersecting concentric chased-brass armillary rings (`armillary_sphere_rings`)
  const ringStep = lodLevel === 0 ? 10 : 20;
  drawRing(g, 72, 84, 25, 14, 'xy', brass, MAT_METAL, ringStep); // outer meridian ring
  drawRing(g, 72, 84, 25, 12, 'xz', brassBright, MAT_METAL, ringStep); // equatorial ring
  drawRing(g, 72, 84, 25, 11, 'yz', copper, MAT_METAL, ringStep); // colure ring
  // Central polar brass axis rod & alabaster/brass zenith finial
  g.box(72, 70, 25, 72, 99, 25, brassBright, MAT_METAL);
  g.box(71, 99, 24, 73, 101, 26, brass, MAT_METAL);
  // Fixed small alabaster celestial reference node at sphere center
  g.box(71, 83, 24, 73, 85, 26, alabaster);
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  buildAstrologerLecternGeometry(g, lodLevel);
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
