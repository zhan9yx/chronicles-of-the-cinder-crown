/**
 * @file src/content/packs/furnishings/at4_p2_c1_furn_ironwood_riveted_bar_counter.js
 * Phase 2 (S2_PHASE2) Wave P2A05 Seat neon04 Standalone Atomic Furnishing Module:
 * `c1_furn_ironwood_riveted_bar_counter` - 铁木铆钉酒馆吧台 (Ironwood Riveted Tavern Bar Counter).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: classic tavern heavy ironwood & forged-iron riveted bar counter
 *     resting strictly flush on Y = 0 on an iron-clad kickplate plinth and patron-side tubular
 *     brass footrail with floor stanchions, featuring vertical-planked ironwood front wainscot
 *     paneling, copper-riveted forged-iron corner guards, a front bronze tavern prosperity plaque,
 *     a wide polished bare ironwood countertop with an inset slatted brass drip-tray grate, and
 *     genuinely hollowed two-tier rear barkeep glassware & bottle storage cubbies (`g.clearBox`).
 *  2. Strictly zero baked pickupable props (no baked ale mugs, liquor bottles, candlesticks,
 *     bar rags, coin pouches, or paper menu cards); all beverage service, countertop placement,
 *     inner stock storage, and plaque reading bind dynamically via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     lazy evaluation (no top-level `build()`), valid `storageProfile.kind = 'bar_counter_shelf'`
 *     and `storageProfile.slots === sum(storage port slots) = 12`, static single-mesh hygiene
 *     (no `articulations`, `socket.part`, or `port.node`), flush floor grounding (`bufMinY === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []`.
 */

import {
  finish,
  grid,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_furn_ironwood_riveted_bar_counter';

const VS = 0.018; // 18mm heavy tavern ironwood joinery & riveted brass/iron hardware
const DIM_X = 128; // 2.304m bar length
const DIM_Y = 66; // 1.188m grid height (countertop top surface at y = 61 -> 1.116m)
const DIM_Z = 58; // 1.044m total depth including patron brass footrail

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = +((61 + 1) * VS).toFixed(4); // 1.116m bare polished ironwood countertop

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
  name: '铁木铆钉酒馆吧台',
  nameEn: 'Ironwood Riveted Tavern Bar Counter',
  category: 'furnishing',
  subCategory: 'ironwood_riveted_bar_counter',
  functionalSlotType: 'counter',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 2,
  heightM: SURFACE_TOP_Y,
  purchaseCostGp: 118,
  actionId: 'tend_tavern_bar',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 4,
    displaySlotCapacity: 1,
    storageSlotCapacity: 12,
    customerSeatCapacity: 2,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 1,
    provenanceEligible: false,
    familyId: 'c1_family_tavern_counters_and_bars',
    variantId: 'ironwood_riveted_bar_counter_atomic',
    appearanceSignature: 'ironwood_wainscot_riveted_bar_counter_brass_footrail_inset_drip_grate_rear_shelving',
    biomeTags: Object.freeze(['tavern_interior', 'urban_inn']),
    cultureTags: Object.freeze(['commonwealth_copperanvil']),
    interactionPurpose: 'tavern_beverage_service_and_bar_storage',
  }),
  palette: Object.freeze({
    ironwoodDeep: 0x3b281c,
    ironwoodMain: 0x523726,
    ironwoodWarm: 0x6b4932,
    ironwoodPolish: 0x7e573b,
    ironDark: 0x262b33,
    ironMid: 0x454d59,
    copperRivet: 0xb8733d,
    brassPolished: 0xd1a249,
    bronzePlaque: 0x9c7638,
  }),
  tags: Object.freeze(['furnishing', 'counter', 'tavern', 'ironwood', 'bar', 'atomic_p2']),
});

const SOCK_BARKEEP_REAR = Object.freeze({
  id: 'barkeep_station_rear',
  role: 'station',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(64), y: 0, z: +(toLocalZ(14) - 0.56).toFixed(4) }),
    yaw: 0,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(64), y: 0, z: +(toLocalZ(14) - 0.34).toFixed(4) }),
    yaw: 0,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(64), y: 0, z: +(toLocalZ(14) - 0.68).toFixed(4) }),
    yaw: 0,
  }),
});

const SOCK_PATRON_WEST = Object.freeze({
  id: 'patron_west_front',
  role: 'counter',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(34), y: 0, z: +(toLocalZ(51) + 0.52).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(34), y: 0, z: +(toLocalZ(51) + 0.30).toFixed(4) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(34), y: 0, z: +(toLocalZ(51) + 0.64).toFixed(4) }),
    yaw: Math.PI,
  }),
});

const SOCK_PATRON_EAST = Object.freeze({
  id: 'patron_east_front',
  role: 'counter',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(94), y: 0, z: +(toLocalZ(51) + 0.52).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(94), y: 0, z: +(toLocalZ(51) + 0.30).toFixed(4) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(94), y: 0, z: +(toLocalZ(51) + 0.64).toFixed(4) }),
    yaw: Math.PI,
  }),
});

const SOCK_PLAQUE_FRONT = Object.freeze({
  id: 'plaque_front_center',
  role: 'inspect',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(64), y: 0, z: +(toLocalZ(51) + 0.54).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(64), y: toLocalY(38), z: toLocalZ(44) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(64), y: 0, z: +(toLocalZ(51) + 0.66).toFixed(4) }),
    yaw: Math.PI,
  }),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'bar_counter_shelf',
    slots: 12,
    capacityKg: 180,
  }),
  interactionSockets: Object.freeze([
    SOCK_BARKEEP_REAR,
    SOCK_PATRON_WEST,
    SOCK_PATRON_EAST,
    SOCK_PLAQUE_FRONT,
  ]),
  articulationMetadata: ARTICULATION_METADATA,
  kineticMetadata: ARTICULATION_METADATA,
  supportedActivities: Object.freeze([
    'tend_tavern_bar',
    'order_drink_at_bar',
    'store_bar_glassware_and_bottles',
    'read_tavern_prosperity_plaque',
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_tavern_bar',
      kind: 'station',
      domain: 'tavern',
      socket: 'barkeep_station_rear',
      at: Object.freeze([toLocalX(64), SURFACE_TOP_Y, toLocalZ(26)]),
    }),
    Object.freeze({
      id: 'surface_patron_west',
      kind: 'surface',
      socket: 'patron_west_front',
      at: Object.freeze([toLocalX(34), SURFACE_TOP_Y, toLocalZ(36)]),
      accepts: Object.freeze([
        'mug',
        'cup',
        'bottle',
        'plate',
        'coin_pouch',
        'candle',
        'rag',
        'menu',
        'small_item',
      ]),
      clearanceM: Object.freeze([0.56, 0.44, 0.42]),
    }),
    Object.freeze({
      id: 'surface_patron_east',
      kind: 'surface',
      socket: 'patron_east_front',
      at: Object.freeze([toLocalX(94), SURFACE_TOP_Y, toLocalZ(36)]),
      accepts: Object.freeze([
        'mug',
        'cup',
        'bottle',
        'plate',
        'coin_pouch',
        'candle',
        'rag',
        'menu',
        'small_item',
      ]),
      clearanceM: Object.freeze([0.56, 0.44, 0.42]),
    }),
    Object.freeze({
      id: 'display_center_pour_grate',
      kind: 'display',
      socket: 'barkeep_station_rear',
      at: Object.freeze([toLocalX(64), SURFACE_TOP_Y, toLocalZ(26)]),
      accepts: Object.freeze([
        'mug',
        'cup',
        'pitcher',
        'bottle',
        'decanter',
        'lantern',
        'small_item',
      ]),
      clearanceM: Object.freeze([0.44, 0.46, 0.34]),
    }),
    Object.freeze({
      id: 'storage_inner_glassware_shelf',
      kind: 'storage',
      socket: 'barkeep_station_rear',
      at: Object.freeze([toLocalX(32), toLocalY(34), toLocalZ(26)]),
      accepts: Object.freeze([
        'mug',
        'cup',
        'glass',
        'pitcher',
        'rag',
        'coin_pouch',
        'bar_tool',
      ]),
      slots: 6,
    }),
    Object.freeze({
      id: 'storage_inner_bottle_bay',
      kind: 'storage',
      socket: 'barkeep_station_rear',
      at: Object.freeze([toLocalX(96), toLocalY(14), toLocalZ(26)]),
      accepts: Object.freeze([
        'bottle',
        'flagon',
        'keg_small',
        'spice_jar',
        'provision_box',
        'bar_tool',
      ]),
      slots: 6,
    }),
    Object.freeze({
      id: 'text_tavern_plaque',
      kind: 'text',
      socket: 'plaque_front_center',
      at: Object.freeze([toLocalX(64), toLocalY(38), toLocalZ(44)]),
    }),
  ]),
});

function createPainters() {
  return {
    ironwoodDeep: paint('timber', 0x3b281c),
    ironwoodMain: paint('timber', 0x523726),
    ironwoodWarm: paint('timber', 0x6b4932),
    ironwoodPolish: paint('timber', 0x7e573b),
    ironDark: paint('metal', 0x262b33),
    ironMid: paint('metal', 0x454d59),
    copperRivet: paint('metal', 0xb8733d),
    brassPolished: paint('metal', 0xd1a249),
    bronzePlaque: paint('metal', 0x9c7638),
  };
}

function buildPlinthAndFootrail(g, P, isHighDetail) {
  // Heavy iron-clad kickplate plinth resting strictly flush on Y = 0 (y = 0..6, x = 10..118, z = 16..42)
  g.box(10, 0, 16, 118, 6, 42, P.ironwoodDeep, 'timber');
  // Forged-iron scuff guard band along front & side floor base (y = 0..5)
  g.box(9, 0, 42, 119, 5, 43, P.ironDark, MAT_METAL);
  g.box(9, 0, 16, 10, 5, 42, P.ironDark, MAT_METAL);
  g.box(118, 0, 16, 119, 5, 42, P.ironDark, MAT_METAL);

  // Patron-side tubular brass footrail anchored to floor (Y = 0) & front kickplate (z = 43..51)
  const stanchionXs = [18, 48, 80, 110];
  for (const sx of stanchionXs) {
    // Cast-brass floor flange plate flush on Y = 0
    g.box(sx - 2, 0, 48, sx + 2, 1, 52, P.brassPolished, MAT_METAL);
    // Vertical stanchion post rising to footrail
    g.box(sx - 1, 2, 49, sx + 1, 11, 51, P.brassPolished, MAT_METAL);
    // Horizontal brace strut tying stanchion into front iron kickplate
    g.box(sx - 1, 8, 43, sx + 1, 10, 49, P.ironMid, MAT_METAL);
  }
  // Continuous polished brass footrail bar (x = 14..114, y = 9..11, z = 49..51)
  g.box(14, 9, 49, 114, 11, 51, P.brassPolished, MAT_METAL);
  if (isHighDetail) {
    // Turned brass finial end caps & mounting bolts along kickplate
    g.box(12, 8, 48, 13, 12, 52, P.copperRivet, MAT_METAL);
    g.box(115, 8, 48, 116, 12, 52, P.copperRivet, MAT_METAL);
    for (let rx = 14; rx <= 114; rx += 10) {
      g.set(rx, 3, 43, P.copperRivet, MAT_METAL);
    }
  }
}

function buildCarcassAndWainscot(g, P, isHighDetail) {
  // Main ironwood bar carcass walls (x = 10..118, y = 7..55, z = 16..42)
  g.box(10, 7, 16, 118, 55, 42, P.ironwoodMain, 'timber');

  // Genuinely hollow rear barkeep storage cavity via g.clearBox (NEVER colorHex = 0)
  g.clearBox(14, 7, 16, 114, 55, 37);

  // Lower & mid internal horizontal ironwood storage shelves inside the rear cavity
  g.box(14, 7, 17, 114, 9, 37, P.ironwoodDeep, 'timber');
  g.box(14, 31, 17, 114, 33, 37, P.ironwoodWarm, 'timber');

  // Two internal vertical partition dividers creating 3 clean double-tier stock bays
  g.box(46, 7, 18, 48, 55, 37, P.ironwoodDeep, 'timber');
  g.box(80, 7, 18, 82, 55, 37, P.ironwoodDeep, 'timber');

  if (isHighDetail) {
    // Low brass retainer rail along rear mid-shelf edge so placed glassware & bottles stay neat
    g.box(15, 34, 17, 45, 35, 17, P.brassPolished, MAT_METAL);
    g.box(49, 34, 17, 79, 35, 17, P.brassPolished, MAT_METAL);
    g.box(83, 34, 17, 113, 35, 17, P.brassPolished, MAT_METAL);
  }

  // Patron-side vertical-planked ironwood wainscot paneling (z = 42..43, y = 7..55)
  g.box(11, 7, 42, 117, 55, 42, P.ironwoodMain, 'timber');
  // Horizontal top & bottom wainscot rails
  g.box(11, 7, 43, 117, 11, 43, P.ironwoodDeep, 'timber');
  g.box(11, 49, 43, 117, 55, 43, P.ironwoodDeep, 'timber');

  // Vertical wainscot pilasters & recessed plank grooves across front facade
  const pilasterXs = [14, 42, 86, 114];
  for (const px of pilasterXs) {
    g.box(px - 2, 11, 43, px + 2, 49, 43, P.ironwoodWarm, 'timber');
  }
  if (isHighDetail) {
    // Vertical tongue-and-groove ironwood plank seams inside the 3 recessed bays
    for (let bx = 18; bx <= 110; bx += 4) {
      if (
        (bx >= 12 && bx <= 16) ||
        (bx >= 40 && bx <= 44) ||
        (bx >= 84 && bx <= 88) ||
        (bx >= 112 && bx <= 116)
      ) {
        continue;
      }
      g.box(bx, 12, 42, bx, 48, 42, P.ironwoodDeep, 'timber');
    }
    // Carved raised molding frames inside left & right front bays
    for (const [x0, x1] of [[19, 37], [91, 109]]) {
      g.box(x0, 14, 43, x1, 15, 43, P.ironwoodPolish, 'timber');
      g.box(x0, 45, 43, x1, 46, 43, P.ironwoodPolish, 'timber');
      g.box(x0, 14, 43, x0 + 1, 46, 43, P.ironwoodPolish, 'timber');
      g.box(x1 - 1, 14, 43, x1, 46, 43, P.ironwoodPolish, 'timber');
    }
  }

  // Heavy forged-iron riveted corner armor bands on left & right ends
  for (const [cx0, cx1] of [[9, 12], [116, 119]]) {
    g.box(cx0, 6, 39, cx1, 56, 43, P.ironDark, MAT_METAL);
    g.box(cx0, 6, 16, cx1, 56, 19, P.ironDark, MAT_METAL);
  }
  if (isHighDetail) {
    // Copper rivets marching up forged-iron corner guards & top apron iron strap
    g.box(12, 51, 43, 116, 53, 44, P.ironDark, MAT_METAL);
    for (let ry = 10; ry <= 52; ry += 7) {
      g.set(10, ry, 43, P.copperRivet, MAT_METAL);
      g.set(118, ry, 43, P.copperRivet, MAT_METAL);
      g.set(9, ry, 41, P.copperRivet, MAT_METAL);
      g.set(119, ry, 41, P.copperRivet, MAT_METAL);
    }
    for (let rx = 16; rx <= 112; rx += 8) {
      g.set(rx, 52, 44, P.copperRivet, MAT_METAL);
    }
  }
}

function buildProsperityPlaque(g, P, isHighDetail) {
  // Center-front bronze tavern crest & prosperity plaque (x = 52..76, y = 29..45, z = 43..44)
  g.box(52, 29, 43, 76, 45, 43, P.ironDark, MAT_METAL);
  g.box(54, 31, 44, 74, 43, 44, P.bronzePlaque, MAT_METAL);
  if (isHighDetail) {
    // 4 brass corner studs & relief emblem lines
    g.set(54, 31, 44, P.brassPolished, MAT_METAL);
    g.set(74, 31, 44, P.brassPolished, MAT_METAL);
    g.set(54, 43, 44, P.brassPolished, MAT_METAL);
    g.set(74, 43, 44, P.brassPolished, MAT_METAL);
    g.box(58, 39, 44, 70, 39, 44, P.ironDark, MAT_METAL);
    g.box(60, 35, 44, 68, 35, 44, P.ironDark, MAT_METAL);
    g.box(63, 33, 44, 65, 41, 44, P.brassPolished, MAT_METAL);
  }
}

function buildCountertopAndDripGrate(g, P, isHighDetail) {
  // Under-counter corbel apron & forged-iron support brackets (y = 56)
  g.box(9, 56, 15, 119, 56, 45, P.ironwoodDeep, 'timber');
  for (const bx of [20, 44, 84, 108]) {
    g.box(bx - 1, 52, 43, bx + 1, 56, 46, P.ironMid, MAT_METAL);
  }

  // Thick polished solid ironwood countertop slab (x = 8..120, y = 57..61, z = 14..48)
  // Completely bare serving surface at y = 61 -> SURFACE_TOP_Y = 1.116m
  g.box(8, 57, 14, 120, 60, 48, P.ironwoodWarm, 'timber');
  g.box(9, 61, 15, 119, 61, 47, P.ironwoodPolish, 'timber');

  // Inset brass drip-tray grate recessed flush into center barkeep-side countertop (x = 52..76, z = 22..30)
  g.box(51, 60, 21, 77, 61, 31, P.brassPolished, MAT_METAL);
  g.clearBox(53, 61, 23, 75, 61, 29);
  g.box(53, 60, 23, 75, 60, 29, P.ironDark, MAT_METAL);
  const grateStep = isHighDetail ? 2 : 4;
  for (let gx = 54; gx <= 74; gx += grateStep) {
    g.box(gx, 61, 23, gx, 61, 29, P.brassPolished, MAT_METAL);
  }

  if (isHighDetail) {
    // Copper-riveted corner reinforcement caps on the thick bar slab corners (flush at y = 57..61)
    for (const [cx0, cx1] of [[8, 11], [117, 120]]) {
      g.box(cx0, 57, 45, cx1, 61, 48, P.copperRivet, MAT_METAL);
      g.box(cx0, 57, 14, cx1, 61, 17, P.copperRivet, MAT_METAL);
    }
    // Beveled bullnose brass trim strip along patron front edge (y = 59, z = 48)
    g.box(12, 59, 48, 116, 59, 48, P.brassPolished, MAT_METAL);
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

  // 1. Iron-clad kickplate plinth & patron-side brass tubular footrail flush on Y = 0
  buildPlinthAndFootrail(g, P, isHighDetail);

  // 2. Ironwood carcass, hollow two-tier rear shelving, front wainscot & riveted corner armor
  buildCarcassAndWainscot(g, P, isHighDetail);

  // 3. Front-center bronze tavern prosperity plaque
  buildProsperityPlaque(g, P, isHighDetail);

  // 4. Wide bare polished ironwood countertop with inset slatted brass drip-tray grate
  buildCountertopAndDripGrate(g, P, isHighDetail);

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
