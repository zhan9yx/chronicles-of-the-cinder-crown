/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/at2_08_cw_furn_punchcard_catalog_filing_chest.js
 * AT2-08 Seat 9 Standalone Atomic Furnishing Module:
 * `c4_cw_furn_punchcard_catalog_filing_chest` - 穿孔卡索引档案柜 (Punchcard Catalog Filing Chest).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: Clockwork Grand Orrery Foundry dark-oak and riveted-brass
 *     multi-drawer catalog filing cabinet resting strictly flush on Y = 0 on four scrolled
 *     cast-iron feet, featuring a 4x4 matrix of 16 beveled warm-oak index drawers fitted with
 *     brass label-card slots and crescent cup pulls, a mid-height pull-out card-inspection ledge
 *     (`tray_card_inspection`), a top brass-railed empty inspection tabletop, and a rear-left
 *     mounted mechanical gear index dial assembly.
 *  2. Strictly zero baked pickupable goods (no baked copper punchcard stacks, ledgers, hole-punch
 *     pliers, or magnifying glasses); all archival punchcards, sorting tools, and catalog
 *     references bind dynamically via `atomicSpec`.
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

export const entryId = 'c4_cw_furn_punchcard_catalog_filing_chest';

const VS = 0.015; // 15mm precision clockwork foundry joinery & brass trim
const DIM_X = 104; // 1.56m width
const DIM_Y = 98; // 1.47m height
const DIM_Z = 52; // 0.78m depth

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = +((76 + 1) * VS).toFixed(4); // 1.155m brass-railed top inspection surface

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
    id: 'catalog_drawer_bank_slides',
    kind: 'sliding_index_drawers',
    node: 'drawer_bank_upper_left',
    pivotMeters: [toLocalX(32), toLocalY(59), toLocalZ(39)],
    axis: 'z',
    travelMeters: 0.28,
  }),
  Object.freeze({
    id: 'card_inspection_ledge_slide',
    kind: 'pullout_reference_board',
    node: 'tray_card_inspection',
    pivotMeters: [toLocalX(52), toLocalY(42), toLocalZ(39)],
    axis: 'z',
    travelMeters: 0.24,
  }),
  Object.freeze({
    id: 'mechanical_gear_index_wheel',
    kind: 'index_indicator_gear',
    node: 'gear_index_wheel',
    pivotMeters: [toLocalX(23), toLocalY(86), toLocalZ(11)],
    axis: 'z',
    speedRadPerSec: 0.18,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '穿孔卡索引档案柜',
  nameEn: 'Punchcard Catalog Filing Chest',
  category: 'furnishing',
  subCategory: 'storage_chest',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: +(95 * VS).toFixed(3),
  purchaseCostGp: 164,
  actionId: 'browse_punchcard_catalog',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 3,
    displaySlotCapacity: 1,
    storageSlotCapacity: 16,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 3,
    provenanceEligible: true,
    familyId: 'clockwork_orrery_foundry_furnishing',
    variantId: 'punchcard_catalog_filing_chest_atomic',
    appearanceSignature: 'riveted_brass_dark_oak_4x4_punchcard_chest_pullout_ledge_gear_dial',
    biomeTags: Object.freeze(['foundry_quarter', 'clockwork_archive']),
    cultureTags: Object.freeze(['neutral_clockwork_relic_expedition']),
    interactionPurpose: 'punchcard_archival_indexing_and_storage',
  }),
  palette: Object.freeze({
    oakDark: 0x452d1e,
    oakMain: 0x704c34,
    oakLight: 0x946a4c,
    copper: 0xb66b3e,
    brass: 0xdba948,
    brassBright: 0xf0c95c,
    ironDark: 0x2f343d,
    steel: 0x8690a0,
  }),
  tags: Object.freeze([
    'cultures',
    'neutral_clockwork_relic_expedition',
    'furnishing',
    'storage_chest',
    'punchcard_catalog',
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

const SOCK_TOP = `sock_${entryId}_top`;
const SOCK_TRAY = `sock_${entryId}_tray`;
const SOCK_UL = `sock_${entryId}_upper_left`;
const SOCK_UR = `sock_${entryId}_upper_right`;
const SOCK_LL = `sock_${entryId}_lower_left`;
const SOCK_LR = `sock_${entryId}_lower_right`;

export const furnishingMeta = Object.freeze({
  id: entryId,
  functionalSlotType: 'storage_chest',
  surfaceTopY: SURFACE_TOP_Y,
  supportRects: Object.freeze([
    Object.freeze({ x: toLocalX(64), z: toLocalZ(24), hx: 0.42, hz: 0.22 }),
    Object.freeze({ x: toLocalX(52), z: toLocalZ(43), hx: 0.52, hz: 0.08 }),
  ]),
  storageProfile: Object.freeze({
    slots: 16,
    capacityKg: 80,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'drawer_bank_upper_left',
      kind: 'drawer',
      axis: 'z',
      rangeM: Object.freeze([0, 0.28]),
      defaultPos: 0,
    }),
    Object.freeze({
      node: 'drawer_bank_upper_right',
      kind: 'drawer',
      axis: 'z',
      rangeM: Object.freeze([0, 0.28]),
      defaultPos: 0,
    }),
    Object.freeze({
      node: 'drawer_bank_lower_left',
      kind: 'drawer',
      axis: 'z',
      rangeM: Object.freeze([0, 0.28]),
      defaultPos: 0,
    }),
    Object.freeze({
      node: 'drawer_bank_lower_right',
      kind: 'drawer',
      axis: 'z',
      rangeM: Object.freeze([0, 0.28]),
      defaultPos: 0,
    }),
    Object.freeze({
      node: 'tray_card_inspection',
      kind: 'drawer',
      axis: 'z',
      rangeM: Object.freeze([0, 0.24]),
      defaultPos: 0,
    }),
  ]),
  interactionSockets: Object.freeze([
    makeSocket(
      SOCK_TOP,
      'catalog_top_desk',
      'browse_punchcard_catalog',
      [0, 0, toLocalZ(46) + 0.50],
      [0, 0, toLocalZ(46) + 0.24],
      [0, 0, toLocalZ(46) + 0.60],
      Math.PI
    ),
    makeSocket(
      SOCK_TRAY,
      'card_inspection_tray',
      'pull_card_inspection_ledge',
      [0, 0, toLocalZ(46) + 0.52],
      [0, 0, toLocalZ(46) + 0.26],
      [0, 0, toLocalZ(46) + 0.62],
      Math.PI,
      'tray_card_inspection'
    ),
    makeSocket(
      SOCK_UL,
      'drawer_bank_ul',
      'open_catalog_drawers_ul',
      [toLocalX(32), 0, toLocalZ(46) + 0.50],
      [toLocalX(32), 0, toLocalZ(46) + 0.24],
      [toLocalX(32), 0, toLocalZ(46) + 0.60],
      Math.PI,
      'drawer_bank_upper_left'
    ),
    makeSocket(
      SOCK_UR,
      'drawer_bank_ur',
      'open_catalog_drawers_ur',
      [toLocalX(72), 0, toLocalZ(46) + 0.50],
      [toLocalX(72), 0, toLocalZ(46) + 0.24],
      [toLocalX(72), 0, toLocalZ(46) + 0.60],
      Math.PI,
      'drawer_bank_upper_right'
    ),
    makeSocket(
      SOCK_LL,
      'drawer_bank_ll',
      'open_catalog_drawers_ll',
      [toLocalX(32), 0, toLocalZ(46) + 0.50],
      [toLocalX(32), 0, toLocalZ(46) + 0.24],
      [toLocalX(32), 0, toLocalZ(46) + 0.60],
      Math.PI,
      'drawer_bank_lower_left'
    ),
    makeSocket(
      SOCK_LR,
      'drawer_bank_lr',
      'open_catalog_drawers_lr',
      [toLocalX(72), 0, toLocalZ(46) + 0.50],
      [toLocalX(72), 0, toLocalZ(46) + 0.24],
      [toLocalX(72), 0, toLocalZ(46) + 0.60],
      Math.PI,
      'drawer_bank_lower_right'
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'storage_drawers_upper_left',
      kind: 'storage',
      socket: SOCK_UL,
      node: 'drawer_bank_upper_left',
      at: Object.freeze([toLocalX(32), toLocalY(59), toLocalZ(40)]),
      accepts: Object.freeze(['punchcard', 'blueprint', 'index_card', 'ledger', 'brass_plate', 'key']),
      slots: 4,
    }),
    Object.freeze({
      id: 'storage_drawers_upper_right',
      kind: 'storage',
      socket: SOCK_UR,
      node: 'drawer_bank_upper_right',
      at: Object.freeze([toLocalX(72), toLocalY(59), toLocalZ(40)]),
      accepts: Object.freeze(['punchcard', 'blueprint', 'index_card', 'ledger', 'brass_plate', 'key']),
      slots: 4,
    }),
    Object.freeze({
      id: 'storage_drawers_lower_left',
      kind: 'storage',
      socket: SOCK_LL,
      node: 'drawer_bank_lower_left',
      at: Object.freeze([toLocalX(32), toLocalY(24), toLocalZ(40)]),
      accepts: Object.freeze(['punchcard', 'blueprint', 'index_card', 'ledger', 'brass_plate', 'key']),
      slots: 4,
    }),
    Object.freeze({
      id: 'storage_drawers_lower_right',
      kind: 'storage',
      socket: SOCK_LR,
      node: 'drawer_bank_lower_right',
      at: Object.freeze([toLocalX(72), toLocalY(24), toLocalZ(40)]),
      accepts: Object.freeze(['punchcard', 'blueprint', 'index_card', 'ledger', 'brass_plate', 'key']),
      slots: 4,
    }),
    Object.freeze({
      id: 'surface_top_catalog_desk',
      kind: 'surface',
      socket: SOCK_TOP,
      at: Object.freeze([toLocalX(64), SURFACE_TOP_Y, toLocalZ(24)]),
      accepts: Object.freeze(['punchcard', 'ledger', 'book', 'magnifying_glass', 'hole_punch', 'inkwell', 'lantern']),
      clearanceM: Object.freeze([0.84, 0.38, 0.44]),
    }),
    Object.freeze({
      id: 'surface_pullout_inspection_ledge',
      kind: 'surface',
      socket: SOCK_TRAY,
      node: 'tray_card_inspection',
      at: Object.freeze([toLocalX(52), toLocalY(44), toLocalZ(43)]),
      accepts: Object.freeze(['punchcard', 'index_card', 'ledger', 'magnifying_glass', 'quill']),
      clearanceM: Object.freeze([1.04, 0.24, 0.16]),
    }),
    Object.freeze({
      id: 'display_top_archive_tray',
      kind: 'display',
      socket: SOCK_TOP,
      at: Object.freeze([toLocalX(44), SURFACE_TOP_Y, toLocalZ(22)]),
      accepts: Object.freeze(['punchcard', 'brass_plate', 'chronometer', 'magnifying_glass', 'curio']),
      clearanceM: Object.freeze([0.34, 0.34, 0.34]),
    }),
    Object.freeze({
      id: 'text_gear_index_dial',
      kind: 'text',
      socket: SOCK_TOP,
      at: Object.freeze([toLocalX(23), toLocalY(86), toLocalZ(12)]),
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

function buildFilingChestGeometry(g, lodLevel) {
  const oakDark = paint('timber', 0x452d1e);
  const oakMain = paint('timber', 0x704c34);
  const oakLight = paint('timber', 0x946a4c);
  const copper = paint('metal', 0xb66b3e);
  const brass = paint('metal', 0xdba948);
  const brassBright = paint('metal', 0xf0c95c);
  const ironDark = paint('metal', 0x2f343d);
  const steel = paint('metal', 0x8690a0);

  // 1. Four scrolled cast-iron claw/bracket feet resting strictly flush on Y = 0 (y = 0..7)
  for (const fx of [8, 88]) {
    for (const fz of [8, 34]) {
      g.box(fx, 0, fz, fx + 7, 2, fz + 6, ironDark, MAT_METAL);
      g.box(fx + 1, 3, fz + 1, fx + 6, 7, fz + 5, ironDark, MAT_METAL);
      if (lodLevel === 0) {
        g.box(fx + 2, 4, fz, fx + 5, 6, fz + 6, brass, MAT_METAL);
      }
    }
  }
  // Stepped dark-oak base plinth apron (y = 7..10)
  g.box(7, 7, 7, 97, 10, 40, oakDark);
  g.box(7, 8, 40, 97, 9, 40, copper, MAT_METAL);

  // 2. Riveted brass-bound dark-oak cabinet carcass (y = 10..73, x = 8..96, z = 8..39)
  g.box(8, 10, 8, 96, 73, 39, oakDark);
  // Riveted red-copper & brass vertical corner angle-straps
  for (const cxBand of [7, 94]) {
    g.box(cxBand, 10, 8, cxBand + 3, 73, 40, copper, MAT_METAL);
    if (lodLevel === 0) {
      for (let ry = 14; ry <= 70; ry += 8) {
        g.box(cxBand + 1, ry, 40, cxBand + 2, ry + 1, 41, brassBright, MAT_METAL);
      }
    }
  }
  // Side recessed wainscot panels with brass framing (LOD0)
  if (lodLevel === 0) {
    g.box(7, 16, 14, 8, 66, 33, oakMain);
    g.box(96, 16, 14, 97, 66, 33, oakMain);
  }

  // 3. 4x4 matrix of 16 beveled warm-oak index drawers with brass label slots & crescent cup pulls
  // Lower 2 rows: y = 12..23 and y = 26..37; Upper 2 rows: y = 46..57 and y = 60..71
  const rowYs = [12, 26, 46, 60];
  const colXs = [13, 33, 53, 73];
  for (const dy of rowYs) {
    for (const dx of colXs) {
      // Beveled warm-oak drawer front (18 x 12 voxels, crisp shadow gap between drawers)
      g.box(dx, dy, 40, dx + 17, dy + 11, 41, oakMain);
      g.box(dx + 1, dy + 1, 41, dx + 16, dy + 10, 41, oakLight);
      // Upper brass index-card label slot frame
      g.box(dx + 4, dy + 7, 42, dx + 13, dy + 10, 42, brass, MAT_METAL);
      if (lodLevel === 0) {
        g.box(dx + 5, dy + 8, 42, dx + 12, dy + 9, 42, steel, MAT_METAL);
      }
      // Lower crescent cup-style forged-brass pull handle
      g.box(dx + 6, dy + 3, 42, dx + 11, dy + 5, 43, copper, MAT_METAL);
      if (lodLevel === 0) {
        g.box(dx + 7, dy + 3, 43, dx + 10, dy + 3, 43, brassBright, MAT_METAL);
      }
    }
  }

  // 4. Mid-height pull-out empty card-inspection ledge (`tray_card_inspection`, y = 40..43, z = 39..45)
  g.box(12, 40, 39, 92, 43, 45, oakDark);
  g.box(14, 43, 40, 90, 43, 44, oakLight);
  g.box(12, 41, 45, 92, 42, 45, brass, MAT_METAL);
  if (lodLevel === 0) {
    // Twin front brass pull knobs on inspection ledge
    g.box(26, 41, 46, 30, 42, 46, brassBright, MAT_METAL);
    g.box(74, 41, 46, 78, 42, 46, brassBright, MAT_METAL);
  }

  // 5. Top brass-railed empty inspection tabletop (y = 73..76 -> SURFACE_TOP_Y = 1.155m)
  // Strictly empty — ZERO baked punchcards, ledgers, pliers, or magnifiers!
  g.box(5, 73, 5, 99, 76, 42, oakDark);
  g.box(9, 76, 9, 95, 76, 39, oakLight);
  g.box(5, 74, 42, 99, 75, 42, brass, MAT_METAL);

  // Pierced brass gallery guardrail around rear & left/right edges of tabletop (y = 77..81)
  g.box(6, 80, 6, 98, 81, 7, brass, MAT_METAL); // rear top rail
  g.box(6, 80, 6, 7, 81, 38, brass, MAT_METAL); // left top rail
  g.box(97, 80, 6, 98, 81, 38, brass, MAT_METAL); // right top rail
  const railXs = lodLevel === 0 ? [6, 18, 32, 46, 60, 74, 86, 97] : [6, 32, 60, 97];
  for (const rx of railXs) {
    g.box(rx, 77, 6, rx + 1, 80, 7, copper, MAT_METAL);
  }
  for (const rz of [16, 26, 37]) {
    g.box(6, 77, rz, 7, 80, rz + 1, copper, MAT_METAL);
    g.box(97, 77, rz, 98, 80, rz + 1, copper, MAT_METAL);
  }

  // 6. Rear-left mounted mechanical gear index dial assembly (x = 14..32, y = 77..95, z = 8..13)
  g.box(14, 77, 8, 32, 82, 13, ironDark, MAT_METAL); // cast-iron pedestal housing
  g.box(15, 82, 9, 31, 94, 12, ironDark, MAT_METAL); // arched dial backing
  // Circular toothed brass index gear wheel on front of dial (cx = 23, cy = 87, z = 12..13)
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      const r2 = dx * dx + dy * dy;
      if (r2 > 36) continue;
      const mat = r2 <= 4 ? steel : (r2 >= 24 ? brassBright : brass);
      g.box(23 + dx, 87 + dy, 12, 23 + dx, 87 + dy, 13, mat, MAT_METAL);
    }
  }
  if (lodLevel === 0) {
    // 8 radiating gear teeth around perimeter + copper top indicator pointer
    for (const [tx, ty] of [[0, 7], [0, -7], [7, 0], [-7, 0], [5, 5], [-5, 5], [5, -5], [-5, -5]]) {
      g.box(23 + tx, 87 + ty, 12, 23 + tx, 87 + ty, 13, copper, MAT_METAL);
    }
    g.box(23, 87, 14, 23, 93, 14, copper, MAT_METAL); // index needle
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  buildFilingChestGeometry(g, lodLevel);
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
