/**
 * @file src/content/packs/furnishings/at4_p2_c1_furn_trestle_feast_dining_table.js
 * Phase 2 (S2_PHASE2) Wave P2A07 Seat 1 Standalone Atomic Furnishing Module:
 * `c1_furn_trestle_feast_dining_table` - 长条木架宴会餐桌 (Trestle Feast Dining Table).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: classic tavern & great-hall heavy plank-joined oak trestle
 *     feast table resting strictly flush on Y = 0 on twin heavy mortise-and-tenon A-frame /
 *     inverted-T trestle leg assemblies, joined by a through-tenon longitudinal stretcher beam
 *     with hardwood tusk-tenon locking wedges, supporting a wide chamfered bare oak plank
 *     tabletop reinforced with forged-iron riveted corner guards.
 *  2. Strictly zero baked pickupable props (no baked dinner plates, mugs, goblets, candelabras,
 *     roast platters, bread loaves, or cloth napkins); all banquet place-settings and centerpiece
 *     decor bind dynamically via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     lazy evaluation (no top-level `build()`), static single-mesh hygiene (no `articulations`,
 *     `socket.part`, or `port.node`), flush floor grounding (`bufMinY === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []`.
 */

import {
  finish,
  grid,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_furn_trestle_feast_dining_table';

const VS = 0.016; // 16mm heavy oak plank joinery & forged-iron corner hardware
const DIM_X = 136; // 2.176m banquet table length
const DIM_Y = 54; // 0.864m grid height (bare tabletop top at y = 51 -> 0.832m)
const DIM_Z = 68; // 1.088m table width

const MAT_METAL = 'forged_metal';
const MAT_TIMBER = 'timber';

const SURFACE_TOP_Y = +((51 + 1) * VS).toFixed(4); // 0.832m bare chamfered oak tabletop

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const ARTICULATION_METADATA = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  name: '长条木架宴会餐桌',
  nameEn: 'Heavy Oak Trestle Feast Dining Table',
  category: 'furnishing',
  subCategory: 'trestle_feast_dining_table',
  functionalSlotType: 'dining_table',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 2,
  heightM: SURFACE_TOP_Y,
  purchaseCostGp: 124,
  actionId: 'dine_at_feast_table',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 5,
    displaySlotCapacity: 2,
    storageSlotCapacity: 0,
    customerSeatCapacity: 4,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 1,
    provenanceEligible: false,
    familyId: 'c1_family_tavern_dining_tables',
    variantId: 'trestle_feast_dining_table_atomic',
    appearanceSignature: 'plank_joined_oak_trestle_feast_table_wedged_stretcher_riveted_iron_corners',
    biomeTags: Object.freeze(['tavern_interior', 'great_hall']),
    cultureTags: Object.freeze(['kingdom_morningstar']),
    interactionPurpose: 'banquet_table_place_settings_and_centerpiece_display',
  }),
  palette: Object.freeze({
    oakDeep: 0x4f3521,
    oakMain: 0x7a5233,
    oakWarm: 0x8f633f,
    oakPolish: 0xa6774d,
    walnutKey: 0x3b2618,
    ironDark: 0x262b33,
    ironMid: 0x434b57,
    brassRivet: 0xd4a448,
  }),
  tags: Object.freeze(['furnishing', 'dining_table', 'feast_table', 'oak', 'trestle', 'atomic_p2']),
});

const SOCK_SOUTH_WEST = Object.freeze({
  id: 'feast_south_west',
  role: 'table',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(40), y: 0, z: +(toLocalZ(62) + 0.50).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(40), y: SURFACE_TOP_Y, z: toLocalZ(48) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(40), y: 0, z: +(toLocalZ(62) + 0.62).toFixed(4) }),
    yaw: Math.PI,
  }),
});

const SOCK_SOUTH_EAST = Object.freeze({
  id: 'feast_south_east',
  role: 'table',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(96), y: 0, z: +(toLocalZ(62) + 0.50).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(96), y: SURFACE_TOP_Y, z: toLocalZ(48) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(96), y: 0, z: +(toLocalZ(62) + 0.62).toFixed(4) }),
    yaw: Math.PI,
  }),
});

const SOCK_NORTH_WEST = Object.freeze({
  id: 'feast_north_west',
  role: 'table',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(40), y: 0, z: +(toLocalZ(6) - 0.50).toFixed(4) }),
    yaw: 0,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(40), y: SURFACE_TOP_Y, z: toLocalZ(20) }),
    yaw: 0,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(40), y: 0, z: +(toLocalZ(6) - 0.62).toFixed(4) }),
    yaw: 0,
  }),
});

const SOCK_NORTH_EAST = Object.freeze({
  id: 'feast_north_east',
  role: 'table',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(96), y: 0, z: +(toLocalZ(6) - 0.50).toFixed(4) }),
    yaw: 0,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(96), y: SURFACE_TOP_Y, z: toLocalZ(20) }),
    yaw: 0,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(96), y: 0, z: +(toLocalZ(6) - 0.62).toFixed(4) }),
    yaw: 0,
  }),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  interactionSockets: Object.freeze([
    SOCK_SOUTH_WEST,
    SOCK_SOUTH_EAST,
    SOCK_NORTH_WEST,
    SOCK_NORTH_EAST,
  ]),
  articulationMetadata: ARTICULATION_METADATA,
  kineticMetadata: ARTICULATION_METADATA,
  supportedActivities: Object.freeze([
    'dine_at_feast_table',
    'set_banquet_tableware',
    'arrange_feast_centerpiece',
  ]),
});

const PLACE_SETTING_ACCEPTS = Object.freeze([
  'plate',
  'bowl',
  'mug',
  'goblet',
  'cutlery',
  'napkin',
  'food_platter',
  'small_item',
]);

const CENTERPIECE_ACCEPTS = Object.freeze([
  'candelabra',
  'candle',
  'pitcher',
  'bottle',
  'roast_platter',
  'bread_basket',
  'centerpiece',
  'lantern',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'surface_place_south_west',
      kind: 'surface',
      socket: 'feast_south_west',
      at: Object.freeze([toLocalX(40), SURFACE_TOP_Y, toLocalZ(48)]),
      accepts: PLACE_SETTING_ACCEPTS,
      clearanceM: Object.freeze([0.56, 0.42, 0.34]),
    }),
    Object.freeze({
      id: 'surface_place_south_east',
      kind: 'surface',
      socket: 'feast_south_east',
      at: Object.freeze([toLocalX(96), SURFACE_TOP_Y, toLocalZ(48)]),
      accepts: PLACE_SETTING_ACCEPTS,
      clearanceM: Object.freeze([0.56, 0.42, 0.34]),
    }),
    Object.freeze({
      id: 'surface_place_north_west',
      kind: 'surface',
      socket: 'feast_north_west',
      at: Object.freeze([toLocalX(40), SURFACE_TOP_Y, toLocalZ(20)]),
      accepts: PLACE_SETTING_ACCEPTS,
      clearanceM: Object.freeze([0.56, 0.42, 0.34]),
    }),
    Object.freeze({
      id: 'surface_place_north_east',
      kind: 'surface',
      socket: 'feast_north_east',
      at: Object.freeze([toLocalX(96), SURFACE_TOP_Y, toLocalZ(20)]),
      accepts: PLACE_SETTING_ACCEPTS,
      clearanceM: Object.freeze([0.56, 0.42, 0.34]),
    }),
    Object.freeze({
      id: 'display_centerpiece_west',
      kind: 'display',
      socket: 'feast_south_west',
      at: Object.freeze([toLocalX(50), SURFACE_TOP_Y, toLocalZ(34)]),
      accepts: CENTERPIECE_ACCEPTS,
      clearanceM: Object.freeze([0.46, 0.54, 0.32]),
    }),
    Object.freeze({
      id: 'display_centerpiece_east',
      kind: 'display',
      socket: 'feast_south_east',
      at: Object.freeze([toLocalX(86), SURFACE_TOP_Y, toLocalZ(34)]),
      accepts: CENTERPIECE_ACCEPTS,
      clearanceM: Object.freeze([0.46, 0.54, 0.32]),
    }),
  ]),
});

function createPainters() {
  return {
    oakDeep: paint('timber', 0x4f3521),
    oakMain: paint('timber', 0x7a5233),
    oakWarm: paint('timber', 0x8f633f),
    oakPolish: paint('timber', 0xa6774d),
    walnutKey: paint('timber', 0x3b2618),
    ironDark: paint('metal', 0x262b33),
    ironMid: paint('metal', 0x434b57),
    brassRivet: paint('metal', 0xd4a448),
  };
}

function buildTrestleLegAssembly(g, P, cx, isHighDetail) {
  // Heavy floor sled foot resting strictly flush on Y = 0 (y = 0..4, z = 10..58)
  g.box(cx - 4, 0, 10, cx + 4, 3, 58, P.oakDeep, MAT_TIMBER);
  g.box(cx - 3, 4, 13, cx + 3, 4, 55, P.oakMain, MAT_TIMBER);

  if (isHighDetail) {
    // Beveled sled toe tips & forged-iron end scuff shoes
    g.clearBox(cx - 4, 3, 10, cx + 4, 3, 11);
    g.clearBox(cx - 4, 3, 57, cx + 4, 3, 58);
    g.box(cx - 4, 0, 10, cx + 4, 2, 11, P.ironDark, MAT_METAL);
    g.box(cx - 4, 0, 57, cx + 4, 2, 58, P.ironDark, MAT_METAL);
    // Subtle arched foot clearance notch under center of sled (still plenty of flush floor contact at ends)
    g.clearBox(cx - 4, 0, 26, cx + 4, 1, 42);
  }

  // Heavy central vertical trestle standard (y = 4..43, z = 29..39)
  g.box(cx - 3, 4, 29, cx + 3, 43, 39, P.oakMain, MAT_TIMBER);

  // Twin angled A-frame diagonal brace struts from sled ends up to upper bolster (y = 5..41)
  const steps = isHighDetail ? 16 : 9;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const yy = Math.round(5 + t * 36);
    const zNorth = Math.round(14 + t * 14);
    const zSouth = Math.round(54 - t * 14);
    g.box(cx - 2, yy, zNorth, cx + 2, yy + 2, zNorth + 3, P.oakDeep, MAT_TIMBER);
    g.box(cx - 2, yy, zSouth - 3, cx + 2, yy + 2, zSouth, P.oakDeep, MAT_TIMBER);
  }

  // Transverse upper bolster beam cradling the oak tabletop (y = 42..46, z = 11..57)
  g.box(cx - 4, 42, 11, cx + 4, 46, 57, P.oakDeep, MAT_TIMBER);
  if (isHighDetail) {
    // Chamfered underside tips on bolster beam & forged-iron truss straps
    g.clearBox(cx - 4, 42, 11, cx + 4, 42, 13);
    g.clearBox(cx - 4, 42, 55, cx + 4, 42, 57);
    g.box(cx - 4, 42, 27, cx + 4, 45, 28, P.ironDark, MAT_METAL);
    g.box(cx - 4, 42, 40, cx + 4, 45, 41, P.ironDark, MAT_METAL);
  }
}

function buildWedgedStretcher(g, P, isHighDetail) {
  // Heavy through-tenon longitudinal stretcher beam piercing both trestle standards (x = 18..118, y = 11..16, z = 31..37)
  g.box(18, 11, 31, 118, 16, 37, P.oakWarm, MAT_TIMBER);
  g.box(24, 12, 32, 112, 15, 36, P.oakMain, MAT_TIMBER);

  // Tapered hardwood tusk-tenon locking wedges outside each trestle leg
  for (const wx of [21, 113]) {
    g.box(wx, 9, 32, wx + 2, 19, 36, P.walnutKey, MAT_TIMBER);
  }

  if (isHighDetail) {
    // Forged-iron reinforcing collars where stretcher exits each trestle standard
    for (const bx of [24, 34, 100, 110]) {
      g.box(bx, 10, 30, bx + 1, 17, 38, P.ironDark, MAT_METAL);
    }
    // Center carved oak boss & brass bolt pin on stretcher
    g.box(64, 10, 30, 72, 17, 38, P.oakDeep, MAT_TIMBER);
    g.set(68, 13, 30, P.brassRivet, MAT_METAL);
    g.set(68, 13, 38, P.brassRivet, MAT_METAL);
  }
}

function buildOakPlankTabletop(g, P, isHighDetail) {
  // Under-table longitudinal apron rails linking the two bolsters (y = 45..46)
  g.box(18, 45, 16, 118, 46, 18, P.oakDeep, MAT_TIMBER);
  g.box(18, 45, 50, 118, 46, 52, P.oakDeep, MAT_TIMBER);

  // Thick monolithic plank-joined oak banquet tabletop slab (x = 6..130, y = 47..50, z = 6..62)
  g.box(6, 47, 6, 130, 50, 62, P.oakWarm, MAT_TIMBER);

  // Chamfered bare polished top plank face (x = 7..129, y = 51, z = 7..61 -> SURFACE_TOP_Y = 0.832m)
  g.box(7, 51, 7, 129, 51, 61, P.oakPolish, MAT_TIMBER);

  // Breadboard end-cleats framing the short ends of the tabletop (x = 7..13 and x = 123..129)
  g.box(7, 51, 7, 13, 51, 61, P.oakWarm, MAT_TIMBER);
  g.box(123, 51, 7, 129, 51, 61, P.oakWarm, MAT_TIMBER);

  // Forged-iron riveted corner guards on all 4 tabletop corners (flush with y = 47..51)
  for (const [cx0, cx1] of [[6, 12], [124, 130]]) {
    for (const [cz0, cz1] of [[6, 12], [56, 62]]) {
      g.box(cx0, 47, cz0, cx1, 51, cz1, P.ironDark, MAT_METAL);
    }
  }

  if (isHighDetail) {
    // Longitudinal oak plank seam lines flushed cleanly at y = 51
    for (const pz of [18, 29, 39, 50]) {
      g.box(14, 51, pz, 122, 51, pz, P.oakDeep, MAT_TIMBER);
    }
    // Inlaid dark-walnut dovetail butterfly keys across plank seams (strictly flush at y = 51)
    for (const kx of [36, 68, 100]) {
      for (const kz of [18, 39, 50]) {
        g.box(kx - 1, 51, kz - 1, kx + 1, 51, kz + 1, P.walnutKey, MAT_TIMBER);
      }
    }
    // Forged-iron side perimeter edge straps & brass rivets along tabletop rim
    for (const sx of [44, 68, 92]) {
      g.box(sx - 2, 47, 6, sx + 2, 50, 6, P.ironMid, MAT_METAL);
      g.box(sx - 2, 47, 62, sx + 2, 50, 62, P.ironMid, MAT_METAL);
      g.set(sx, 49, 6, P.brassRivet, MAT_METAL);
      g.set(sx, 49, 62, P.brassRivet, MAT_METAL);
    }
    // Brass corner rivets on all 4 forged-iron corner guards
    for (const rx of [9, 127]) {
      for (const rz of [9, 59]) {
        g.set(rx, 51, rz, P.brassRivet, MAT_METAL);
      }
    }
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

  // 1. Twin heavy mortise-and-tenon A-frame / inverted-T oak trestle leg assemblies flush on Y = 0
  buildTrestleLegAssembly(g, P, 29, isHighDetail);
  buildTrestleLegAssembly(g, P, 107, isHighDetail);

  // 2. Through-tenon longitudinal stretcher beam with hardwood locking wedges
  buildWedgedStretcher(g, P, isHighDetail);

  // 3. Wide bare plank-joined oak tabletop with chamfered edges & forged-iron corner guards
  buildOakPlankTabletop(g, P, isHighDetail);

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
