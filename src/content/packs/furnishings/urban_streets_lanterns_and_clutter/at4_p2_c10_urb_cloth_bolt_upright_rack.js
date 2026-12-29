/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/at4_p2_c10_urb_cloth_bolt_upright_rack.js
 * Phase 2 (S2_PHASE2) Wave P2A01 Seat neon04 Standalone Atomic Furnishing Module:
 * `c10_urb_cloth_bolt_upright_rack` - 立式布匹卷轴陈列架 (Upright Cloth Bolt Display Rack).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: street draper's walnut-and-brass double-tier upright cloth-bolt
 *     display rack resting strictly flush on Y = 0 on wide anti-tipping sleigh skids with brass
 *     corner shoes, brass-bracketed A-frame side uprights, lower empty concave-grooved walnut
 *     reserve-bolt cradle shelf with front measuring ledge, three detachable empty horizontal
 *     dowel rods seated in U-shaped forged-brass retaining clips, side empty tool-hook bar, and
 *     a carved crown nameplate header beam inlaid with a beveled brass shop plaque.
 *  2. Strictly zero baked pickupable goods (no baked dyed fabric bolts, unfurled silk drapes,
 *     yardsticks, or tailor shears); all textile bolts, reserve stock, tools, and shop signage
 *     bind dynamically via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     lazy evaluation (no top-level `build()`), valid `storageProfile.kind = 'bolt_rack'` and
 *     `storageProfile.slots === sum(storage port slots) = 4`, static single-mesh hygiene (no
 *     `articulations`, `socket.part`, or `port.node`), flush floor grounding (`bufMinY === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []`.
 */

import {
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_cloth_bolt_upright_rack';

const VS = 0.016; // 16mm fine draper's walnut & brass cabinetmaking grain
const DIM_X = 104; // 1.664m width
const DIM_Y = 112; // 1.792m height
const DIM_Z = 58; // 0.928m depth

const MAT_TIMBER = 'timber';
const MAT_IRON = 'forged_metal';
const MAT_BRASS = 'brass';

const SURFACE_TOP_Y = +((14 + 1) * VS).toFixed(4); // 0.24m lower measuring & folding ledge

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
    id: 'upper_bolt_rod_liftout',
    kind: 'removable_dowel_rod',
    pivotMeters: [0.0, toLocalY(88), toLocalZ(30)],
    axis: 'y',
    travelMeters: 0.08,
  }),
  Object.freeze({
    id: 'mid_bolt_rod_liftout',
    kind: 'removable_dowel_rod',
    pivotMeters: [0.0, toLocalY(62), toLocalZ(34)],
    axis: 'y',
    travelMeters: 0.08,
  }),
  Object.freeze({
    id: 'lower_bolt_rod_liftout',
    kind: 'removable_dowel_rod',
    pivotMeters: [0.0, toLocalY(36), toLocalZ(38)],
    axis: 'y',
    travelMeters: 0.08,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '立式布匹卷轴陈列架',
  nameEn: 'Upright Cloth Bolt Display Rack',
  category: 'furnishing',
  subCategory: 'cloth_bolt_upright_rack',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: +(110 * VS).toFixed(3),
  purchaseCostGp: 34,
  actionId: 'examine_dyed_cloth_bolts',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 4,
    displaySlotCapacity: 3,
    storageSlotCapacity: 4,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 2,
    provenanceEligible: false,
    familyId: 'c10_family_market_stalls_crates_carts',
    variantId: 'cloth_bolt_upright_rack_atomic',
    appearanceSignature: 'walnut_brass_a_frame_upright_bolt_rack_grooved_base_empty_rods_crown_plaque',
    biomeTags: Object.freeze(['urban_market', 'textile_quarter']),
    cultureTags: Object.freeze(['kingdom_morningstar']),
    interactionPurpose: 'textile_bolt_display_and_stocking',
  }),
  palette: Object.freeze({
    walnutDark: 0x452d1d,
    walnutMain: 0x6f4b2f,
    walnutLight: 0x9c6f46,
    beechTrim: 0xb58858,
    ironDark: 0x2b303a,
    brassGold: 0xe3b548,
    bronzeDeep: 0x9a7028,
  }),
  tags: Object.freeze(['furnishing', 'urban', 'textiles', 'cloth_rack', 'market', 'atomic_p2']),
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
    approachRadius: 0.64,
    facingTolerance: 0.35,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

const SOCK_FRONT = `sock_${entryId}_front`;
const SOCK_LOWER = `sock_${entryId}_lower`;
const SOCK_SIDE = `sock_${entryId}_side`;

export const furnishingMeta = Object.freeze({
  id: entryId,
  functionalSlotType: 'display_shelf',
  surfaceTopY: SURFACE_TOP_Y,
  supportRects: Object.freeze([
    Object.freeze({ x: 0, z: toLocalZ(43), hx: 0.56, hz: 0.08 }),
  ]),
  storageProfile: Object.freeze({
    kind: 'bolt_rack',
    slots: 4,
    capacityKg: 64,
  }),
  interactionSockets: Object.freeze([
    makeSocket(
      SOCK_FRONT,
      'display_rack_front',
      'examine_dyed_cloth_bolts',
      [0, 0, toLocalZ(52) + 0.52],
      [0, 0, toLocalZ(52) + 0.26],
      [0, 0, toLocalZ(52) + 0.62],
      Math.PI
    ),
    makeSocket(
      SOCK_LOWER,
      'reserve_bolt_stock',
      'restock_cloth_bolts',
      [0, 0, toLocalZ(52) + 0.50],
      [0, 0, toLocalZ(52) + 0.24],
      [0, 0, toLocalZ(52) + 0.60],
      Math.PI
    ),
    makeSocket(
      SOCK_SIDE,
      'draper_tool_side',
      'check_draper_rack_ledge',
      [toLocalX(94) + 0.48, 0, toLocalZ(30)],
      [toLocalX(94) + 0.24, 0, toLocalZ(30)],
      [toLocalX(94) + 0.58, 0, toLocalZ(30)],
      -Math.PI * 0.5
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_bolt_rod_upper',
      kind: 'display',
      socket: SOCK_FRONT,
      at: Object.freeze([0, toLocalY(88), toLocalZ(30)]),
      accepts: Object.freeze(['ribbon', 'scroll', 'rope_coil', 'parchment_sheet']),
      clearanceM: Object.freeze([1.14, 0.26, 0.24]),
    }),
    Object.freeze({
      id: 'display_bolt_rod_mid',
      kind: 'display',
      socket: SOCK_FRONT,
      at: Object.freeze([0, toLocalY(62), toLocalZ(34)]),
      accepts: Object.freeze(['ribbon', 'scroll', 'rope_coil', 'parchment_sheet']),
      clearanceM: Object.freeze([1.14, 0.26, 0.24]),
    }),
    Object.freeze({
      id: 'display_bolt_rod_lower',
      kind: 'display',
      socket: SOCK_FRONT,
      at: Object.freeze([0, toLocalY(36), toLocalZ(38)]),
      accepts: Object.freeze(['ribbon', 'scroll', 'rope_coil', 'parchment_sheet']),
      clearanceM: Object.freeze([1.14, 0.26, 0.24]),
    }),
    Object.freeze({
      id: 'storage_reserve_bolts_left',
      kind: 'storage',
      socket: SOCK_LOWER,
      at: Object.freeze([toLocalX(34), toLocalY(16), toLocalZ(24)]),
      accepts: Object.freeze(['cloth_bolt', 'silk_bolt', 'linen_roll', 'fabric_bolt', 'dye_bundle']),
      slots: 2,
    }),
    Object.freeze({
      id: 'storage_reserve_bolts_right',
      kind: 'storage',
      socket: SOCK_LOWER,
      at: Object.freeze([toLocalX(70), toLocalY(16), toLocalZ(24)]),
      accepts: Object.freeze(['cloth_bolt', 'silk_bolt', 'linen_roll', 'fabric_bolt', 'dye_bundle']),
      slots: 2,
    }),
    Object.freeze({
      id: 'surface_lower_fold_ledge',
      kind: 'surface',
      socket: SOCK_SIDE,
      at: Object.freeze([0, SURFACE_TOP_Y, toLocalZ(43)]),
      accepts: Object.freeze(['tailor_shears', 'yardstick', 'swatch_book', 'chalk', 'ribbon_spool', 'small_prop']),
      clearanceM: Object.freeze([1.12, 0.22, 0.16]),
    }),
    Object.freeze({
      id: 'text_draper_header_plaque',
      kind: 'text',
      socket: SOCK_FRONT,
      at: Object.freeze([0, toLocalY(106), toLocalZ(36)]),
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

function buildClothBoltRackGeometry(g, lodLevel) {
  const walnutDark = paint('timber', 0x452d1d);
  const walnutMain = paint('timber', 0x6f4b2f);
  const walnutLight = paint('timber', 0x9c6f46);
  const beechTrim = paint('timber', 0xb58858);
  const ironDark = paint('metal', 0x2b303a);
  const brassGold = paint('metal', 0xe3b548);
  const bronzeDeep = paint('metal', 0x9a7028);

  // 1. Wide anti-tipping dark-walnut base sleigh skids resting strictly flush on Y = 0 (z = 6..52)
  for (const sx of [10, 88]) {
    g.box(sx, 0, 6, sx + 6, 2, 52, ironDark, MAT_IRON); // grounded iron foot shoes
    g.box(sx, 2, 7, sx + 6, 6, 51, walnutDark, MAT_TIMBER);
    // Forged-brass corner angle reinforcement brackets on skid ends
    g.box(sx, 2, 6, sx + 6, 6, 9, brassGold, MAT_BRASS);
    g.box(sx, 2, 49, sx + 6, 6, 52, brassGold, MAT_BRASS);
  }
  // Heavy transverse base stretcher deck (y = 5..10)
  g.box(10, 5, 10, 94, 10, 48, walnutDark, MAT_TIMBER);

  // 2. Lower empty concave-grooved reserve-bolt cradle shelf & front measuring ledge (y = 10..15)
  // Strictly empty — ZERO baked cloth bolts, baskets, yardsticks, or shears!
  g.box(16, 10, 11, 88, 13, 39, walnutMain, MAT_TIMBER);
  // 3 parallel concave walnut cradle ridges along X forming 2 deep curved empty reserve-bolt troughs
  for (const rz of [12, 24, 37]) {
    g.box(16, 13, rz, 88, 16, rz + 2, walnutDark, MAT_TIMBER);
    if (lodLevel === 0) {
      g.box(16, 14, rz - 1, 88, 14, rz + 3, walnutLight, MAT_TIMBER);
    }
  }
  // Flat front beechwood measuring & folding ledge (z = 40..47, top strictly at y = 14 -> 0.24m)
  g.box(16, 10, 40, 88, 14, 47, beechTrim, MAT_TIMBER);
  g.box(16, 12, 47, 88, 13, 47, brassGold, MAT_BRASS);

  // 3. Twin brass-cornered walnut A-frame upright side frames (x = 11..15 & x = 89..93, y = 6..103)
  for (const ux of [11, 89]) {
    // Tapered front & rear A-frame stiles rising cleanly to the crown header
    strand(g, [[ux + 2, 6, 11], [ux + 2, 103, 25]], walnutMain, 2.0, MAT_TIMBER);
    strand(g, [[ux + 2, 6, 47], [ux + 2, 103, 33]], walnutMain, 2.0, MAT_TIMBER);
    // Horizontal side mortised cross-ties & forged-brass corner gusset brackets at each tier
    for (const ty of [34, 60, 86]) {
      const inset = Math.round(((ty - 6) / 97) * 14);
      const z0 = 11 + inset;
      const z1 = 47 - inset;
      g.box(ux, ty - 1, z0, ux + 4, ty + 2, z1, walnutDark, MAT_TIMBER);
      if (lodLevel === 0) {
        g.box(ux, ty - 1, z0, ux + 4, ty + 2, z0 + 2, bronzeDeep, MAT_BRASS);
        g.box(ux, ty - 1, z1 - 2, ux + 4, ty + 2, z1, bronzeDeep, MAT_BRASS);
      }
    }
  }

  // Rear vertical stiffening X-brace & lower rail keeping the rack rigid without blocking front access
  g.box(14, 34, 15, 90, 36, 17, walnutDark, MAT_TIMBER);
  g.box(14, 86, 22, 90, 88, 24, walnutDark, MAT_TIMBER);
  if (lodLevel === 0) {
    strand(g, [[16, 36, 16], [88, 86, 23]], walnutDark, 1.1, MAT_TIMBER);
    strand(g, [[88, 36, 16], [16, 86, 23]], walnutDark, 1.1, MAT_TIMBER);
  }

  // 4. Three empty detachable horizontal cloth-bolt dowel rods seated in U-shaped brass retaining clips
  // Strictly bare empty rods — ZERO baked dyed fabric rolls or hanging drapes!
  const rodSpecs = [
    { y: 36, z: 38 },
    { y: 62, z: 34 },
    { y: 88, z: 30 },
  ];
  for (const rod of rodSpecs) {
    // Open U-shaped forged-brass retaining clip saddles on left & right uprights
    for (const cxClip of [12, 88]) {
      g.box(cxClip, rod.y - 2, rod.z - 2, cxClip + 4, rod.y + 2, rod.z + 2, brassGold, MAT_BRASS);
      g.clearBox(cxClip + 1, rod.y, rod.z - 1, cxClip + 3, rod.y + 2, rod.z + 1);
    }
    // Turned bare beechwood horizontal bolt-mounting dowel rod with brass end ferrules
    g.box(15, rod.y - 1, rod.z - 1, 89, rod.y + 1, rod.z + 1, beechTrim, MAT_TIMBER);
    g.box(14, rod.y - 1, rod.z - 1, 16, rod.y + 1, rod.z + 1, bronzeDeep, MAT_BRASS);
    g.box(88, rod.y - 1, rod.z - 1, 90, rod.y + 1, rod.z + 1, bronzeDeep, MAT_BRASS);
  }

  // Right outer upright empty brass draper's tool-hook bar (NO baked shears or yardstick!)
  g.box(93, 62, 24, 95, 65, 34, bronzeDeep, MAT_BRASS);
  if (lodLevel === 0) {
    for (const hz of [26, 32]) {
      g.box(95, 63, hz, 97, 65, hz + 1, brassGold, MAT_BRASS);
    }
  }

  // 5. Carved top draper's shop nameplate header beam & recessed brass signboard plaque (y = 102..110)
  g.box(8, 102, 22, 96, 108, 36, walnutDark, MAT_TIMBER);
  g.box(6, 108, 21, 98, 110, 37, walnutMain, MAT_TIMBER); // overhanging molded crown cap
  // Recessed beveled forged-brass shop nameplate plaque on front face (z = 35..36)
  g.box(24, 103, 35, 80, 108, 36, bronzeDeep, MAT_BRASS);
  g.box(26, 104, 36, 78, 107, 36, brassGold, MAT_BRASS);
  if (lodLevel === 0) {
    // Turned brass end finials crowning both ends of the header beam
    g.box(7, 104, 27, 9, 107, 31, brassGold, MAT_BRASS);
    g.box(95, 104, 27, 97, 107, 31, brassGold, MAT_BRASS);
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  buildClothBoltRackGeometry(g, lodLevel);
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
