/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/at2_06_exh_parasol_cafe_table_set.js
 * AT2-06 Seat 7 Standalone Atomic Furnishing Module:
 * `c9_exh_parasol_cafe_table_set` - 遮阳伞露天咖啡桌椅组 (Parasol Open-Air Cafe Table Set).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: scrolled wrought-iron tripod bistro table resting flush on Y = 0
 *     with cream-marble inlay and beveled oak/brass-rimmed round tabletop, tall central teak
 *     parasol pole with brass crank collar, 8 wooden canopy ribs, octagonal cream-and-azure
 *     striped canvas parasol with brass finial spire and 8 real `clothParts` eave valance tassels
 *     (`pin: 'top'`), flanked by two scrolled wrought-iron and slatted-oak open-air cafe chairs
 *     resting flush on Y = 0.
 *  2. Strictly zero baked pickupable goods (no baked teapots, teacups, pastry plates, vases,
 *     newspapers, or menu cards); all refreshments, centerpieces, and two-person seating bind
 *     dynamically via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, flush floor grounding (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_parasol_cafe_table_set';

const VS = 0.018; // 18mm crisp bistro wrought-iron, teak & canvas parasol grain
const DIM_X = 112; // 2.016m width
const DIM_Y = 128; // 2.304m height
const DIM_Z = 96; // 1.728m depth
const CX = 56;
const CZ = 48;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = +((42 + 1) * VS).toFixed(4); // 0.774m round bistro tabletop surface
const SEAT_TOP_Y = +((24 + 1) * VS).toFixed(4); // 0.45m bistro chair seat surface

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
    id: 'parasol_canopy_fold',
    kind: 'crank_folding_parasol',
    node: 'parasol_canopy_runner',
    pivotMeters: [0.0, toLocalY(88), 0.0],
    axis: 'y',
    travelMeters: 0.36,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '遮阳伞露天咖啡桌椅组',
  nameEn: 'Parasol Open-Air Cafe Table Set',
  category: 'furnishing',
  subCategory: 'plaza_pavilion_arch',
  functionalSlotType: 'dining_table',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 2,
  heightM: +(126 * VS).toFixed(3),
  purchaseCostGp: 88,
  actionId: 'sit_at_plaza_tea_table',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 6,
    displaySlotCapacity: 2,
    storageSlotCapacity: 0,
    customerSeatCapacity: 2,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 2,
    provenanceEligible: false,
    familyId: 'hub_plaza_maritime_life',
    variantId: 'parasol_open_air_tea_set_atomic',
    appearanceSignature: 'scrolled_iron_tripod_marble_bistro_table_striped_octagonal_parasol_two_chairs',
    biomeTags: Object.freeze(['coastal_harbor', 'temperate_plains']),
    cultureTags: Object.freeze(['freeport_maritime', 'emeraldbough_sylvan']),
    hubAnchorTag: 'hub_grand_freeport',
    interactionPurpose: 'plaza_social_tea_seating',
  }),
  palette: Object.freeze({
    marbleCream: 0xebe6dc,
    marbleVein: 0xd4cec2,
    woodDark: 0x4f3422,
    woodMain: 0x805638,
    woodLight: 0xb5825b,
    ironDark: 0x262b33,
    brass: 0xdeb04a,
    bronze: 0x996d33,
    canvasCream: 0xf6efe0,
    canvasAzure: 0x26658c,
  }),
  tags: Object.freeze(['furnishings', 'hub_plaza', 'cafe_table', 'dining_table', 'parasol', 'atomic_v2']),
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
    approachRadius: 0.66,
    facingTolerance: 0.35,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

const SOCK_SEAT_LEFT = `sock_${entryId}_seat_left`;
const SOCK_SEAT_RIGHT = `sock_${entryId}_seat_right`;
const SOCK_SERVE_FRONT = `sock_${entryId}_serve_front`;

export const furnishingMeta = Object.freeze({
  id: entryId,
  functionalSlotType: 'dining_table',
  surfaceTopY: SURFACE_TOP_Y,
  seatY: SEAT_TOP_Y,
  supportRects: Object.freeze([
    Object.freeze({ x: toLocalX(44), z: 0, hx: 0.14, hz: 0.18 }),
    Object.freeze({ x: toLocalX(68), z: 0, hx: 0.14, hz: 0.18 }),
    Object.freeze({ x: 0, z: toLocalZ(60), hx: 0.16, hz: 0.11 }),
    Object.freeze({ x: 0, z: toLocalZ(36), hx: 0.16, hz: 0.11 }),
  ]),
  interactionSockets: Object.freeze([
    makeSocket(
      SOCK_SEAT_LEFT,
      'dining_seat_left',
      'sit_at_plaza_tea_table',
      [toLocalX(18), 0, toLocalZ(CZ + 22)],
      [toLocalX(18), SEAT_TOP_Y, 0],
      [toLocalX(18), 0, toLocalZ(CZ + 26)],
      Math.PI * 0.5,
      true
    ),
    makeSocket(
      SOCK_SEAT_RIGHT,
      'dining_seat_right',
      'sit_at_plaza_tea_table',
      [toLocalX(94), 0, toLocalZ(CZ + 22)],
      [toLocalX(94), SEAT_TOP_Y, 0],
      [toLocalX(94), 0, toLocalZ(CZ + 26)],
      -Math.PI * 0.5,
      true
    ),
    makeSocket(
      SOCK_SERVE_FRONT,
      'dining_table_service',
      'serve_plaza_tea_table',
      [0, 0, toLocalZ(CZ + 36) + 0.42],
      [0, 0, toLocalZ(CZ + 26) + 0.28],
      [0, 0, toLocalZ(CZ + 36) + 0.52],
      Math.PI,
      false
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'seat_bistro_left',
      kind: 'seat',
      socket: SOCK_SEAT_LEFT,
      at: Object.freeze([toLocalX(18), SEAT_TOP_Y, 0]),
    }),
    Object.freeze({
      id: 'seat_bistro_right',
      kind: 'seat',
      socket: SOCK_SEAT_RIGHT,
      at: Object.freeze([toLocalX(94), SEAT_TOP_Y, 0]),
    }),
    Object.freeze({
      id: 'surface_table_left_place',
      kind: 'surface',
      socket: SOCK_SEAT_LEFT,
      at: Object.freeze([toLocalX(44), SURFACE_TOP_Y, 0]),
      accepts: Object.freeze(['teacup', 'plate', 'pastry', 'drink', 'bowl', 'utensil', 'menu_card']),
      clearanceM: Object.freeze([0.30, 0.28, 0.36]),
    }),
    Object.freeze({
      id: 'surface_table_right_place',
      kind: 'surface',
      socket: SOCK_SEAT_RIGHT,
      at: Object.freeze([toLocalX(68), SURFACE_TOP_Y, 0]),
      accepts: Object.freeze(['teacup', 'plate', 'pastry', 'drink', 'bowl', 'utensil', 'menu_card']),
      clearanceM: Object.freeze([0.30, 0.28, 0.36]),
    }),
    Object.freeze({
      id: 'display_table_center_front',
      kind: 'display',
      socket: SOCK_SERVE_FRONT,
      at: Object.freeze([0, SURFACE_TOP_Y, toLocalZ(60)]),
      accepts: Object.freeze(['teapot', 'flower_vase', 'pastry_stand', 'lantern', 'menu_stand', 'newspaper']),
      clearanceM: Object.freeze([0.34, 0.36, 0.24]),
    }),
    Object.freeze({
      id: 'display_table_center_rear',
      kind: 'display',
      socket: SOCK_SERVE_FRONT,
      at: Object.freeze([0, SURFACE_TOP_Y, toLocalZ(36)]),
      accepts: Object.freeze(['teapot', 'flower_vase', 'pastry_stand', 'lantern', 'condiment_tray']),
      clearanceM: Object.freeze([0.34, 0.36, 0.24]),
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

function fillDisk(g, cx, y0, y1, cz, r, mat, channel) {
  const r2 = r * r;
  const ri = Math.ceil(r);
  for (let dz = -ri; dz <= ri; dz++) {
    for (let dx = -ri; dx <= ri; dx++) {
      if (dx * dx + dz * dz <= r2) {
        if (channel) {
          g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, mat, channel);
        } else {
          g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, mat);
        }
      }
    }
  }
}

function buildBistroTableAndParasol(g, lodLevel, clothParts) {
  const marbleCream = paint('ashlar', 0xebe6dc);
  const marbleVein = paint('ashlar', 0xd4cec2);
  const oakDark = paint('timber', 0x4f3422);
  const oakMain = paint('timber', 0x805638);
  const oakLight = paint('timber', 0xb5825b);
  const ironDark = paint('metal', 0x262b33);
  const brass = paint('metal', 0xdeb04a);
  const bronze = paint('metal', 0x996d33);
  const canvasCream = paint('silk', 0xf6efe0);
  const canvasAzure = paint('silk', 0x26658c);

  // 1. Scrolled wrought-iron tripod pedestal base resting flush on Y = 0 (y=0..40)
  const legAngles = [Math.PI / 6, (5 * Math.PI) / 6, (3 * Math.PI) / 2];
  for (const ang of legAngles) {
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const footX = Math.round(CX + cosA * 18);
    const footZ = Math.round(CZ + sinA * 18);
    // Grounded scrolled foot pad at y=0..2
    g.box(footX - 1, 0, footZ - 1, footX + 1, 2, footZ + 1, ironDark, MAT_METAL);
    // Sweeping lower cabriole iron scroll rising to central hub
    strand(
      g,
      [
        [CX + cosA * 18, 1, CZ + sinA * 18],
        [CX + cosA * 12, 7, CZ + sinA * 12],
        [CX + cosA * 4, 15, CZ + sinA * 4],
      ],
      ironDark,
      1.3,
      MAT_METAL
    );
    // Upper scrolled iron under-table bracket brace
    if (lodLevel === 0) {
      strand(
        g,
        [
          [CX + cosA * 3, 28, CZ + sinA * 3],
          [CX + cosA * 11, 35, CZ + sinA * 11],
          [CX + cosA * 15, 39, CZ + sinA * 15],
        ],
        ironDark,
        1.0,
        MAT_METAL
      );
    }
  }
  // Central fluted cast-iron column with brass waist collar (y=4..40)
  fillDisk(g, CX, 4, 16, CZ, 3.6, ironDark, MAT_METAL);
  fillDisk(g, CX, 17, 39, CZ, 2.5, ironDark, MAT_METAL);
  fillDisk(g, CX, 22, 24, CZ, 3.3, brass, MAT_METAL);
  fillDisk(g, CX, 38, 39, CZ, 6.2, ironDark, MAT_METAL);

  // 2. Round marble-inlay & beveled oak/brass-rimmed tabletop (y=40..42, top = 0.774m)
  // Strictly bare tabletop — ZERO baked teacups, plates, vases, newspapers, or menus!
  const tableR = 22;
  for (let dz = -tableR; dz <= tableR; dz++) {
    for (let dx = -tableR; dx <= tableR; dx++) {
      const r2 = dx * dx + dz * dz;
      if (r2 > tableR * tableR) continue;
      if (r2 >= 361) {
        // Outer beveled oak rim + brass perimeter molding
        g.box(CX + dx, 40, CZ + dz, CX + dx, 42, CZ + dz, oakDark);
        if (r2 >= 430) {
          g.box(CX + dx, 41, CZ + dz, CX + dx, 41, CZ + dz, brass, MAT_METAL);
        }
      } else if (r2 >= 324) {
        g.box(CX + dx, 40, CZ + dz, CX + dx, 42, CZ + dz, oakMain);
      } else {
        // Cream veined marble bistro inlay
        g.box(CX + dx, 40, CZ + dz, CX + dx, 41, CZ + dz, oakDark);
        const vein = lodLevel === 0 && ((dx + dz * 2) % 11 === 0);
        g.box(CX + dx, 42, CZ + dz, CX + dx, 42, CZ + dz, vein ? marbleVein : marbleCream);
      }
    }
  }
  // Central brass parasol grommet ring on tabletop
  fillDisk(g, CX, 42, 43, CZ, 3.0, brass, MAT_METAL);

  // 3. Central teak parasol pole, brass crank collar, 8 wooden ribs & striped octagonal canvas canopy
  fillDisk(g, CX, 44, 120, CZ, 1.5, oakMain);
  fillDisk(g, CX, 86, 90, CZ, 2.5, brass, MAT_METAL);
  if (lodLevel === 0) {
    g.box(CX + 2, 87, CZ - 1, CX + 5, 89, CZ + 1, bronze, MAT_METAL); // crank arm
  }
  // Brass finial spire atop canopy crown (y=121..126)
  fillDisk(g, CX, 121, 122, CZ, 2.8, brass, MAT_METAL);
  fillDisk(g, CX, 123, 124, CZ, 1.6, bronze, MAT_METAL);
  g.box(CX, 125, CZ, CX, 126, CZ, brass, MAT_METAL);

  // 8 wooden canopy ribs radiating from runner hub to octagonal eaves
  const ribR = 40;
  for (let a = 0; a < 8; a++) {
    const th = (a * Math.PI) / 4;
    const cosT = Math.cos(th);
    const sinT = Math.sin(th);
    strand(
      g,
      [
        [CX, 89, CZ],
        [CX + cosT * 20, 108, CZ + sinT * 20],
        [CX + cosT * ribR, 101, CZ + sinT * ribR],
      ],
      oakDark,
      0.85
    );
  }

  // Octagonal cream & azure striped canvas canopy (y=101..120)
  const stepXZ = lodLevel === 0 ? 1 : 2;
  for (let dz = -ribR; dz <= ribR; dz += stepXZ) {
    for (let dx = -ribR; dx <= ribR; dx += stepXZ) {
      const ang = Math.atan2(dz, dx);
      // Octagonal distance metric (apothems aligned at multiples of pi/4)
      const octCos = Math.cos(((ang + Math.PI * 2) % (Math.PI / 4)) - Math.PI / 8);
      const octR = (Math.hypot(dx, dz) * octCos) / Math.cos(Math.PI / 8);
      if (octR > ribR || octR < 1.2) continue;
      const frac = octR / ribR;
      const ySurf = Math.round(120 - frac * frac * 18);
      const sector = Math.floor(((ang + Math.PI + Math.PI / 8) / (Math.PI / 4))) & 7;
      const isAzure = (sector % 2) === 0;
      const isValanceRim = frac >= 0.93;
      const mat = isValanceRim ? canvasAzure : (isAzure ? canvasAzure : canvasCream);
      const x1 = Math.min(CX + ribR, CX + dx + stepXZ - 1);
      const z1 = Math.min(CZ + ribR, CZ + dz + stepXZ - 1);
      if (isValanceRim) {
        // Short overhanging stitched canopy valance skirt (y = 99..102)
        g.box(CX + dx, 99, CZ + dz, x1, ySurf, z1, mat);
      } else {
        g.box(CX + dx, ySurf, CZ + dz, x1, ySurf + 1, z1, mat);
      }
    }
  }

  // 8 legal `clothParts` swaying eave valance tassels (strictly `pin: 'top'`)
  for (let a = 0; a < 8; a++) {
    const midAng = (a * Math.PI) / 4 + Math.PI / 8;
    const edgeDist = (ribR - 1) * Math.cos(Math.PI / 8);
    const gx = CX + Math.cos(midAng) * edgeDist;
    const gz = CZ + Math.sin(midAng) * edgeDist;
    clothParts.push(
      Object.freeze({
        position: Object.freeze([toLocalX(gx), toLocalY(98), toLocalZ(gz)]),
        rotation: Object.freeze([0, +(-midAng + Math.PI * 0.5).toFixed(4), 0]),
        size: Object.freeze([0.46, 0.16]),
        tint: a % 2 === 0 ? 0x26658c : 0xf6efe0,
        pin: 'top',
        amplitude: 0.032,
        phase: +(a * 0.78).toFixed(2),
      })
    );
  }

  // 4. Two scrolled wrought-iron & slatted-oak open-air bistro chairs resting flush on Y = 0
  for (const [chX, faceDir] of [[18, 1], [94, -1]]) {
    // 4 wrought-iron legs strictly grounded at y = 0..23
    for (const lx of [chX - 7, chX + 7]) {
      for (const lz of [CZ - 7, CZ + 7]) {
        g.box(lx, 0, lz, lx + 1, 23, lz + 1, ironDark, MAT_METAL);
      }
    }
    // Under-seat wrought-iron perimeter ring & lower stretcher ring (y = 8..9, y = 22)
    g.box(chX - 7, 8, CZ - 7, chX + 8, 9, CZ - 6, ironDark, MAT_METAL);
    g.box(chX - 7, 8, CZ + 7, chX + 8, 9, CZ + 8, ironDark, MAT_METAL);
    g.box(chX - 7, 8, CZ - 7, chX - 6, 9, CZ + 8, ironDark, MAT_METAL);
    g.box(chX + 7, 8, CZ - 7, chX + 8, 9, CZ + 8, ironDark, MAT_METAL);

    // Wrought-iron seat frame & warm-oak slatted seat deck (top strictly at y = 24 -> 0.45m)
    g.box(chX - 8, 22, CZ - 8, chX + 8, 24, CZ + 8, ironDark, MAT_METAL);
    g.clearBox(chX - 6, 22, CZ - 6, chX + 6, 24, CZ + 6);
    const slatZs = lodLevel === 0 ? [CZ - 6, CZ - 3, CZ, CZ + 3, CZ + 6] : [CZ - 5, CZ, CZ + 5];
    for (const sz of slatZs) {
      g.box(chX - 6, 23, sz - 1, chX + 6, 24, sz, oakLight);
    }

    // Arched wrought-iron backrest with scrolled filigree & warm-oak top crest rail (y = 25..49)
    const backX = chX - faceDir * 7;
    strand(
      g,
      [
        [backX, 24, CZ - 7],
        [backX - faceDir * 2, 46, CZ - 6],
        [backX - faceDir * 2, 49, CZ],
        [backX - faceDir * 2, 46, CZ + 6],
        [backX, 24, CZ + 7],
      ],
      ironDark,
      1.1,
      MAT_METAL
    );
    // Warm-oak curved top crest accent & inner wrought-iron scroll brace
    g.box(backX - faceDir * 3, 46, CZ - 5, backX - faceDir, 48, CZ + 5, oakMain);
    if (lodLevel === 0) {
      strand(
        g,
        [
          [backX - faceDir, 28, CZ - 4],
          [backX - faceDir * 2, 38, CZ],
          [backX - faceDir, 28, CZ + 4],
        ],
        ironDark,
        0.85,
        MAT_METAL
      );
      g.box(backX - faceDir * 2, 36, CZ - 1, backX - faceDir * 2, 39, CZ + 1, brass, MAT_METAL);
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const clothParts = [];
  buildBistroTableAndParasol(g, lodLevel, clothParts);
  ctx.inspectGrid?.(g, 'root');

  const frozenCloth = Object.freeze(clothParts);
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: frozenCloth,
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.clothParts = frozenCloth;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}
