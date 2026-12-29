/**
 * @file src/content/packs/cultures/astral_order_scriptorium_sanctuary/at4_p2_c4_as_furn_meteor_sand_clepsydra_stand.js
 * Phase 2 (S2_PHASE2) Wave P2A10 Seat 3 Standalone Atomic Furnishing Module:
 * `c4_as_furn_meteor_sand_clepsydra_stand` - 星辰教团陨砂水钟座架 (Astral Meteor-Sand Clepsydra Stand).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: Astral Order scriptorium sanctuary deep-blue marble and gilded
 *     brass chronometer stand resting strictly flush on Y = 0 on a stepped octagonal moisture-proof
 *     stone plinth, featuring four slender gilded-brass astral-fluted columns, a bare mid-height
 *     octagonal calibration tray ledge, an engraved front bronze star-chart inscription plaque,
 *     and open lower, equatorial, and upper gilded-brass ring cradles topped by an astral spire
 *     finial (interior chronometer cavity left completely open for detachable vessels).
 *  2. Strictly zero baked pickupable props (no baked loose scrolls, astrolabe quills, phials,
 *     crystal orbs, or filled hourglass bulbs); all timing cores, calibration instruments, and
 *     plaque inspection bind dynamically via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     lazy evaluation (no top-level `build()`), static single-mesh hygiene (no `articulations`,
 *     `socket.part`, or `port.node`), flush floor grounding (`bufMinY === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []`.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_as_furn_meteor_sand_clepsydra_stand';

const VS = 0.015; // 15mm precision scriptorium marble & gilded-brass chronometer metalwork
const DIM_X = 64; // 0.960m grid span
const DIM_Y = 108; // 1.620m total stand height including astral spire finial
const DIM_Z = 64; // 0.960m grid span

const CX = 32;
const CZ = 32;
const MAT_METAL = 'forged_metal';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';

const SURFACE_TOP_Y = +((32 + 1) * VS).toFixed(4); // 0.495m bare octagonal calibration tray ledge

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const ARTICULATION_METADATA = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  name: '星辰教团陨砂水钟座架',
  nameEn: 'Astral Meteor-Sand Clepsydra Stand',
  category: 'furnishing',
  subCategory: 'meteor_sand_clepsydra_stand',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 1,
  footprintD: 1,
  heightM: +(106 * VS).toFixed(3),
  purchaseCostGp: 148,
  actionId: 'inspect_clepsydra_stand',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 4,
    displaySlotCapacity: 2,
    storageSlotCapacity: 0,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 2,
    provenanceEligible: false,
    familyId: 'c4_as_family_scriptorium_chronometers',
    variantId: 'meteor_sand_clepsydra_stand_atomic',
    appearanceSignature: 'octagonal_midnight_marble_plinth_four_gilded_brass_columns_open_ring_cradles_calibration_tray',
    biomeTags: Object.freeze(['astral_scriptorium', 'observatory_sanctuary']),
    cultureTags: Object.freeze(['neutral_astral_monastic_order']),
    interactionPurpose: 'chronometer_vessel_mounting_and_calibration_staging',
  }),
  palette: Object.freeze({
    marbleDeep: 0x24334a,
    marbleMid: 0x354966,
    marbleLight: 0x4e6688,
    alabasterPale: 0xe2e0d6,
    ironDark: 0x252b34,
    brassDeep: 0x9c7b34,
    brassGilt: 0xd4b054,
    brassBright: 0xebd07a,
    bronzePlaque: 0xa68342,
  }),
  tags: Object.freeze([
    'cultures',
    'neutral_astral_monastic_order',
    'furnishing',
    'display_shelf',
    'clepsydra_stand',
    'atomic_p2',
  ]),
});

const SOCK_FRONT = Object.freeze({
  id: 'clepsydra_front',
  role: 'inspect',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: +(toLocalZ(54) + 0.44).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: +(toLocalZ(54) + 0.24).toFixed(4) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: +(toLocalZ(54) + 0.56).toFixed(4) }),
    yaw: Math.PI,
  }),
});

const SOCK_SIDE_EAST = Object.freeze({
  id: 'clepsydra_side_east',
  role: 'inspect',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: +(toLocalX(54) + 0.44).toFixed(4), y: 0, z: 0 }),
    yaw: -Math.PI * 0.5,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: +(toLocalX(54) + 0.24).toFixed(4), y: 0, z: 0 }),
    yaw: -Math.PI * 0.5,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: +(toLocalX(54) + 0.56).toFixed(4), y: 0, z: 0 }),
    yaw: -Math.PI * 0.5,
  }),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  interactionSockets: Object.freeze([
    SOCK_FRONT,
    SOCK_SIDE_EAST,
  ]),
  articulationMetadata: ARTICULATION_METADATA,
  kineticMetadata: ARTICULATION_METADATA,
  supportedActivities: Object.freeze([
    'inspect_clepsydra_stand',
    'mount_chronometer_vessel',
    'stage_calibration_instruments',
    'read_astral_inscription_plaque',
  ]),
});

const CALIBRATION_ACCEPTS = Object.freeze([
  'scroll',
  'quill',
  'inkwell',
  'phial',
  'weight',
  'compass',
  'caliper',
  'small_item',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_chronometer_core',
      kind: 'display',
      socket: 'clepsydra_front',
      at: Object.freeze([0, toLocalY(40), 0]),
      accepts: Object.freeze([
        'hourglass',
        'clepsydra_vessel',
        'sand_vessel',
        'crystal_orb',
        'astral_instrument',
        'lantern',
        'lantern_small',
        'censer',
      ]),
      clearanceM: Object.freeze([0.28, 0.72, 0.28]),
    }),
    Object.freeze({
      id: 'display_upper_ring_crown',
      kind: 'display',
      socket: 'clepsydra_side_east',
      at: Object.freeze([0, toLocalY(66), 0]),
      accepts: Object.freeze([
        'astrolabe',
        'armillary_core',
        'crystal_orb',
        'sand_vessel',
        'astral_instrument',
        'celestial_cube',
        'orrery',
      ]),
      clearanceM: Object.freeze([0.3, 0.34, 0.3]),
    }),
    Object.freeze({
      id: 'surface_calibration_tray_front',
      kind: 'surface',
      socket: 'clepsydra_front',
      at: Object.freeze([0, SURFACE_TOP_Y, toLocalZ(44)]),
      accepts: CALIBRATION_ACCEPTS,
      clearanceM: Object.freeze([0.28, 0.24, 0.24]),
    }),
    Object.freeze({
      id: 'surface_calibration_tray_east',
      kind: 'surface',
      socket: 'clepsydra_side_east',
      at: Object.freeze([toLocalX(44), SURFACE_TOP_Y, 0]),
      accepts: CALIBRATION_ACCEPTS,
      clearanceM: Object.freeze([0.24, 0.24, 0.28]),
    }),
    Object.freeze({
      id: 'text_astral_inscription_plaque',
      kind: 'text',
      socket: 'clepsydra_front',
      at: Object.freeze([0, toLocalY(21), toLocalZ(49)]),
    }),
  ]),
});

function createPainters() {
  return {
    marbleDeep: paint('ashlar', 0x24334a),
    marbleMid: paint('ashlar', 0x354966),
    marbleLight: paint('ashlar', 0x4e6688),
    alabasterPale: paint('plaster', 0xe2e0d6),
    ironDark: paint('metal', 0x252b34),
    brassDeep: paint('metal', 0x9c7b34),
    brassGilt: paint('metal', 0xd4b054),
    brassBright: paint('metal', 0xebd07a),
    bronzePlaque: paint('metal', 0xa68342),
  };
}

function stampOctagonSlab(g, y0, y1, radius, painter, matId) {
  const cut = Math.round(radius * 1.414);
  for (let dx = -radius; dx <= radius; dx += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= cut) {
        g.box(CX + dx, y0, CZ + dz, CX + dx, y1, CZ + dz, painter, matId);
      }
    }
  }
}

function stampOctagonRing(g, y0, y1, outerR, innerR, painter, matId) {
  const outerCut = Math.round(outerR * 1.414);
  const innerCut = Math.round(innerR * 1.414);
  for (let dx = -outerR; dx <= outerR; dx += 1) {
    for (let dz = -outerR; dz <= outerR; dz += 1) {
      const manh = Math.abs(dx) + Math.abs(dz);
      const insideOuter = manh <= outerCut;
      const insideInner = Math.abs(dx) <= innerR && Math.abs(dz) <= innerR && manh <= innerCut;
      if (insideOuter && !insideInner) {
        g.box(CX + dx, y0, CZ + dz, CX + dx, y1, CZ + dz, painter, matId);
      }
    }
  }
}

function buildSteppedOctagonalPlinth(g, P, isHighDetail) {
  // Tier 1 moisture-proof midnight-blue marble base resting strictly flush on Y = 0 (y = 0..5)
  stampOctagonSlab(g, 0, 5, 22, P.marbleDeep, MAT_ASHLAR);
  // Tier 2 stepped slate-indigo marble plinth (y = 6..10)
  stampOctagonSlab(g, 6, 10, 19, P.marbleMid, MAT_ASHLAR);
  // Tier 3 lower octagonal pedestal shaft (y = 11..28)
  stampOctagonSlab(g, 11, 28, 16, P.marbleDeep, MAT_ASHLAR);

  if (isHighDetail) {
    // Pale alabaster inlaid fillet molding rings on plinth steps
    stampOctagonRing(g, 5, 5, 22, 20, P.alabasterPale, MAT_PLASTER);
    stampOctagonRing(g, 10, 10, 19, 17, P.brassGilt, MAT_METAL);
    // Vertical gilded-brass corner ribs climbing the pedestal shaft (y = 11..28)
    for (const [ox, oz] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) {
      g.box(CX + ox - 1, 11, CZ + oz - 1, CX + ox + 1, 28, CZ + oz + 1, P.brassDeep, MAT_METAL);
    }
  }

  // Front astral-inscription bronze plaque mounted on pedestal shaft face (y = 15..26, z = 48..49)
  g.box(CX - 8, 15, CZ + 16, CX + 8, 26, CZ + 16, P.ironDark, MAT_METAL);
  g.box(CX - 7, 16, CZ + 17, CX + 7, 25, CZ + 17, P.bronzePlaque, MAT_METAL);
  if (isHighDetail) {
    g.set(CX - 7, 16, CZ + 17, P.brassBright, MAT_METAL);
    g.set(CX + 7, 16, CZ + 17, P.brassBright, MAT_METAL);
    g.set(CX - 7, 25, CZ + 17, P.brassBright, MAT_METAL);
    g.set(CX + 7, 25, CZ + 17, P.brassBright, MAT_METAL);
    g.box(CX - 4, 22, CZ + 17, CX + 4, 22, CZ + 17, P.ironDark, MAT_METAL);
    g.box(CX - 5, 19, CZ + 17, CX + 5, 19, CZ + 17, P.ironDark, MAT_METAL);
  }
}

function buildCalibrationTrayAndColumns(g, P, isHighDetail) {
  // Mid-height bare octagonal calibration tool tray (y = 29..32, radius 19 -> SURFACE_TOP_Y = 0.495m)
  stampOctagonSlab(g, 29, 31, 18, P.marbleMid, MAT_ASHLAR);
  stampOctagonSlab(g, 32, 32, 18, P.alabasterPale, MAT_PLASTER);
  // Gilded brass perimeter rim collar flush around calibration tray outer edge
  stampOctagonRing(g, 31, 32, 19, 17, P.brassGilt, MAT_METAL);

  if (isHighDetail) {
    // Carved brass corbel brackets beneath the calibration tray overhang
    for (const [bx, bz] of [[0, 17], [0, -17], [17, 0], [-17, 0]]) {
      g.box(CX + bx - 1, 25, CZ + bz - 1, CX + bx + 1, 29, CZ + bz + 1, P.brassDeep, MAT_METAL);
    }
    // Inlaid dark-blue astral compass cross lines flush on calibration tray surface (y = 32)
    g.box(CX - 15, 32, CZ, CX + 15, 32, CZ, P.marbleLight, MAT_ASHLAR);
    g.box(CX, 32, CZ - 15, CX, 32, CZ + 15, P.marbleLight, MAT_ASHLAR);
  }

  // Four slender gilded-brass astral-fluted columns rising from calibration tray to crown (y = 33..94)
  const colOffsets = [
    [-12, -12],
    [12, -12],
    [-12, 12],
    [12, 12],
  ];
  for (const [ox, oz] of colOffsets) {
    const px = CX + ox;
    const pz = CZ + oz;
    // Turned column base collar
    g.box(px - 2, 33, pz - 2, px + 2, 35, pz + 2, P.brassDeep, MAT_METAL);
    // Slender fluted brass shaft
    g.box(px - 1, 36, pz - 1, px + 1, 92, pz + 1, P.brassGilt, MAT_METAL);
    // Star-finial capital collar
    g.box(px - 2, 92, pz - 2, px + 2, 95, pz + 2, P.brassBright, MAT_METAL);

    if (isHighDetail) {
      // Decorative intermediate gilt astrolabe collar rings along column height
      for (const ry of [48, 64, 80]) {
        g.box(px - 2, ry, pz - 2, px + 2, ry + 1, pz + 2, P.brassBright, MAT_METAL);
      }
    }
  }
}

function buildOpenRingCradlesAndCrown(g, P, isHighDetail) {
  // 1. Lower empty brass retaining ring cradle seated on calibration tray (y = 33..39, open center!)
  stampOctagonRing(g, 33, 39, 10, 7, P.brassGilt, MAT_METAL);
  if (isHighDetail) {
    // 4 inward brass vessel clasp lugs around lower cradle ring
    for (const [lx, lz] of [[0, 7], [0, -7], [7, 0], [-7, 0]]) {
      g.box(CX + lx - 1, 37, CZ + lz - 1, CX + lx + 1, 40, CZ + lz + 1, P.brassBright, MAT_METAL);
    }
  }

  // 2. Mid-waist equatorial astrolabe ring (y = 62..66) tied to all 4 columns — completely hollow center!
  stampOctagonRing(g, 62, 66, 13, 10, P.brassDeep, MAT_METAL);
  stampOctagonRing(g, 63, 65, 14, 12, P.brassBright, MAT_METAL);
  // Diagonal brass tie-struts linking the equatorial ring to the 4 corner columns
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (let t = 8; t <= 12; t += 1) {
        g.box(CX + sx * t, 63, CZ + sz * t, CX + sx * t, 65, CZ + sz * t, P.brassGilt, MAT_METAL);
      }
    }
  }

  // 3. Upper empty brass retaining ring cradle & crown cornice (y = 89..98, hollow chronometer cavity!)
  stampOctagonRing(g, 89, 93, 11, 7, P.brassGilt, MAT_METAL);
  stampOctagonRing(g, 94, 96, 17, 10, P.marbleDeep, MAT_ASHLAR);
  stampOctagonRing(g, 95, 97, 18, 15, P.brassGilt, MAT_METAL);

  // Diagonal upper arch ribs converging from the 4 column capitals to the central astral spire finial (y = 96..101)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const steps = isHighDetail ? 10 : 6;
      for (let i = 0; i <= steps; i += 1) {
        const u = i / steps;
        const rx = Math.round(CX + sx * (12 * (1 - u)));
        const rz = Math.round(CZ + sz * (12 * (1 - u)));
        const ry = Math.round(95 + u * 5);
        g.box(rx, ry, rz, rx, ry + 1, rz, P.brassGilt, MAT_METAL);
      }
    }
  }

  // Central gilded astral finial spire crowning the open frame (y = 100..106)
  g.box(CX - 2, 99, CZ - 2, CX + 2, 101, CZ + 2, P.brassDeep, MAT_METAL);
  g.box(CX - 1, 102, CZ - 1, CX + 1, 104, CZ + 1, P.brassBright, MAT_METAL);
  g.box(CX, 105, CZ, CX, 106, CZ, P.brassBright, MAT_METAL);
  if (isHighDetail) {
    // 4-point astral star cross-bars on the spire finial
    g.box(CX - 3, 102, CZ, CX + 3, 102, CZ, P.brassBright, MAT_METAL);
    g.box(CX, 102, CZ - 3, CX, 102, CZ + 3, P.brassBright, MAT_METAL);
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

  // 1. Stepped octagonal midnight-blue marble plinth flush on Y = 0 + bronze inscription plaque
  buildSteppedOctagonalPlinth(g, P, isHighDetail);

  // 2. Bare octagonal calibration tool tray + 4 slender gilded-brass astral columns
  buildCalibrationTrayAndColumns(g, P, isHighDetail);

  // 3. Open lower/equatorial/upper brass ring cradles + crowned astral spire finial
  buildOpenRingCradlesAndCrown(g, P, isHighDetail);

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
