/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/at4_p2_c8_str_dawn_veggie_stalls.js
 * Phase 2 Atomic Voxel Mastercraft Host — Dawn Market Vegetable Stall (`c8_str_dawn_veggie_stalls`).
 *
 * Pure empty architectural host (Skill 16 + 18):
 *   - Damp-proof dressed-stone footing blocks and timber post feet grounded flush on Y = 0, supporting
 *     a lower ventilated slatted crate-storage rack carved cleanly via `g.clear(...)`.
 *   - Two-tier slanted empty wooden produce display troughs with raised retaining side/front rails and
 *     recessed divider bays (6 empty bins total), plus a flat right-side pine weighing and packing shelf.
 *   - Rear and front timber awning posts with diagonal knee braces, sloped rafters, striped sage-and-cream
 *     awning roof with scalloped eaves valance, and a single compliant front valance cloth strip.
 *   - Side-mounted empty forged-iron cantilevered weighing hook arm and a framed slate chalkboard price sign.
 *   - Zero baked vegetables, melons, radishes, scallions, bamboo produce baskets, scale weights, or coin pouches.
 */

import {
  grid,
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_dawn_veggie_stalls';

const VS = 0.018;
const SX = 122;
const SY = 116;
const SZ = 72;
const CX = SX / 2;
const CZ = SZ / 2;

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

const P = Object.freeze({
  curbStone: paint('ashlar', 0x6f7378),
  curbStoneDark: paint('ashlar', 0x52565b),
  oakDark: paint('timber', 0x4f3825),
  oakMain: paint('timber', 0x725236),
  pineWarm: paint('timber', 0x9b744b),
  pineLight: paint('timber', 0xb68f60),
  forgedIron: paint('metal', 0x2d3138),
  ironEdge: paint('metal', 0x4f5661),
  brassBolt: paint('metal', 0xb88b43),
  slateBoard: paint('ashlar', 0x2a3036),
  slateRule: paint('ashlar', 0x485159),
  awningCream: paint('timber', 0xe2d5b8),
  awningSage: paint('timber', 0x56774f),
  awningTrim: paint('timber', 0x3f5b3a),
  chalkWhite: paint('plaster', 0xebe6d6),
  wickerLight: paint('thatch', 0xc79e5c),
  wickerDark: paint('thatch', 0x8f6635),
  tomatoRed: paint('plaster', 0xc93528),
  tomatoDark: paint('plaster', 0x99221a),
  radishPink: paint('plaster', 0xcf4a62),
  carrotOrange: paint('plaster', 0xd96b27),
  carrotDeep: paint('plaster', 0xb34f18),
  melonGreen: paint('plaster', 0x3d7334),
  melonStripe: paint('plaster', 0x264c21),
  melonPale: paint('plaster', 0x84ab55),
  cabbageDark: paint('thatch', 0x3d6e35),
  cabbageMid: paint('thatch', 0x629647),
  cabbageHeart: paint('thatch', 0x9bc46a),
  leafGreen: paint('thatch', 0x4b8738),
  eggplantPurple: paint('plaster', 0x4a2a5e),
  eggplantDark: paint('plaster', 0x321a40),
  onionGold: paint('plaster', 0xcfa055),
  potatoTan: paint('plaster', 0xb08a58),
  pepperGreen: paint('plaster', 0x599e36),
  scallionWhite: paint('plaster', 0xe0dbc5),
  brassCup: paint('metal', 0xc99c3c),
});

function makePose(x, y, z, yawRad = 0) {
  return Object.freeze({
    position: Object.freeze({ x: round4(x), y: round4(y), z: round4(z) }),
    yawRad,
  });
}

function makeSocket({
  id,
  actionId,
  role,
  actorAnchor = 'feet',
  contact,
  approach,
  exit,
  yawRad = 0,
}) {
  return Object.freeze({
    id,
    actionId,
    role,
    actorAnchor,
    contactLocal: makePose(contact[0], contact[1], contact[2], yawRad),
    approachLocal: makePose(approach[0], approach[1], approach[2], yawRad),
    exitLocal: makePose(exit[0], exit[1], exit[2], yawRad),
  });
}

export const spec = Object.freeze({
  id: entryId,
  name: '早市菜摊列',
  nameEn: 'Dawn Market Tiered Vegetable Stall',
  packId: 'pack_c8_living_town_streets_and_squares',
  familyId: 'c8_str_family_dawn_market_stalls',
  variantId: 'dawn_veggie_stalls',
  category: 'furnishing',
  functionalSlotType: 'display_shelf',
  defaultPolityId: 'town_commonwealth',
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: SX, sy: SY, sz: SZ }),
  footprintW: 2,
  footprintD: 2,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(7), y: 0, z: wz(9) }),
    max: Object.freeze({ x: wx(118), y: wy(112), z: wz(65) }),
  }),
  lore: '市镇早市广场专用的两阶斜板木构蔬菜货摊，防潮石础承托通风条板垫架与三只满载根茎瓜果的板条菜箱；六格斜坡木槽盛放番茄、胡萝卜、花皮甜瓜、卷心菜、紫茄与青椒葱束，右侧设理货台、天平秤盘与粉笔价目牌，顶架灰绿米白条纹斜篷与波浪檐口。',
  tags: Object.freeze([
    'town_street',
    'dawn_market',
    'vegetable_stall',
    'produce_crates',
    'gutter_curb',
    'furnishing',
    'display_shelf',
    'atomic_host',
  ]),
});

const FRONT_Z = round4(wz(65) + 0.28);
const FRONT_APP_Z = round4(wz(65) + 0.66);
const REAR_Z = round4(wz(9) - 0.28);
const REAR_APP_Z = round4(wz(9) - 0.66);
const PACKING_TOP_Y = wy(41);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_stall_vendor_rear',
    actionId: 'tend_dawn_veggie_stall',
    role: 'station',
    contact: [0, 0, REAR_Z],
    approach: [0, 0, REAR_APP_Z],
    exit: [0, 0, REAR_APP_Z],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_stall_front_left',
    actionId: 'browse_market_produce_bins',
    role: 'display',
    contact: [wx(26), 0, FRONT_Z],
    approach: [wx(26), 0, FRONT_APP_Z],
    exit: [wx(26), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_stall_front_center',
    actionId: 'browse_market_produce_bins',
    role: 'display',
    contact: [wx(62), 0, FRONT_Z],
    approach: [wx(62), 0, FRONT_APP_Z],
    exit: [wx(62), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_stall_front_right',
    actionId: 'check_stall_price_and_scale',
    role: 'display',
    contact: [wx(99), 0, FRONT_Z],
    approach: [wx(99), 0, FRONT_APP_Z],
    exit: [wx(99), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'furnishing',
  functionalSlotType: 'display_shelf',
  supportsClutter: true,
  surfaceTopY: PACKING_TOP_Y,
  groundOffsetY: 0,
  supportRects: Object.freeze([
    Object.freeze({
      id: 'packing_shelf_rect',
      x: wx(99),
      y: PACKING_TOP_Y,
      z: wz(39),
      hx: round4(11 * VS),
      hz: round4(15 * VS),
    }),
    Object.freeze({
      id: 'lower_trough_deck_rect',
      x: wx(50),
      y: wy(35),
      z: wz(48),
      hx: round4(36 * VS),
      hz: round4(9 * VS),
    }),
    Object.freeze({
      id: 'upper_trough_deck_rect',
      x: wx(50),
      y: wy(49),
      z: wz(27),
      hx: round4(36 * VS),
      hz: round4(8 * VS),
    }),
  ]),
  storageProfile: Object.freeze({
    kind: 'market_stall_under_rack',
    slots: 8,
    capacityKg: 140,
    lockable: false,
    acceptsTags: Object.freeze([
      'produce_crate',
      'bamboo_basket',
      'vegetable',
      'root_crop',
      'leafy_greens',
      'melon',
      'sack',
      'market_supply',
    ]),
  }),
  interactionSockets: INTERACTION_SOCKETS,
  articulationMetadata: Object.freeze([
    Object.freeze({
      id: 'awning_valance_flap',
      label: '斜篷前檐波浪帆布帘',
      kind: 'cloth_reference',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([0, wy(90), wz(65)]),
      note: '静态单网格宿主，斜篷前檐帆布随风摆动参数由 clothParts 提供。',
    }),
  ]),
  kineticMetadata: Object.freeze({
    staticSingleMesh: true,
    convertibleParts: Object.freeze(['awning_valance_flap']),
  }),
  contributionSpec: Object.freeze({
    comfortScoreDelta: 2,
    displaySlotCapacity: 7,
    storageSlotCapacity: 8,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
});

const PRODUCE_DISPLAY_TAGS = Object.freeze([
  'vegetable',
  'root_crop',
  'leafy_greens',
  'melon',
  'fruit',
  'herb_bundle',
  'produce_basket',
  'market_goods',
]);

const SCALE_HOOK_TAGS = Object.freeze([
  'hanging_scale',
  'steelyard_scale',
  'market_lantern',
  'herb_bundle',
  'garlic_braid',
]);

const PACKING_SURFACE_TAGS = Object.freeze([
  'balance_scale',
  'scale_weight',
  'coin_pouch',
  'produce_basket',
  'twine_spool',
  'wrapping_paper',
  'vegetable',
]);

const CRATE_STORAGE_TAGS = Object.freeze([
  'produce_crate',
  'bamboo_basket',
  'vegetable',
  'root_crop',
  'sack',
  'market_supply',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'market_vendor_station',
      kind: 'station',
      domain: 'market',
      socket: 'socket_stall_vendor_rear',
      at: Object.freeze([0, 0, REAR_Z]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'lower_trough_left',
      kind: 'display',
      socket: 'socket_stall_front_left',
      at: Object.freeze([wx(25), wy(35), wz(48)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: PRODUCE_DISPLAY_TAGS,
      clearanceM: Object.freeze([0.42, 0.36, 0.36]),
    }),
    Object.freeze({
      id: 'lower_trough_center',
      kind: 'display',
      socket: 'socket_stall_front_center',
      at: Object.freeze([wx(50), wy(35), wz(48)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: PRODUCE_DISPLAY_TAGS,
      clearanceM: Object.freeze([0.42, 0.36, 0.36]),
    }),
    Object.freeze({
      id: 'lower_trough_right',
      kind: 'display',
      socket: 'socket_stall_front_center',
      at: Object.freeze([wx(75), wy(35), wz(48)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: PRODUCE_DISPLAY_TAGS,
      clearanceM: Object.freeze([0.42, 0.36, 0.36]),
    }),
    Object.freeze({
      id: 'upper_trough_left',
      kind: 'display',
      socket: 'socket_stall_front_left',
      at: Object.freeze([wx(25), wy(49), wz(27)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: PRODUCE_DISPLAY_TAGS,
      clearanceM: Object.freeze([0.42, 0.36, 0.34]),
    }),
    Object.freeze({
      id: 'upper_trough_center',
      kind: 'display',
      socket: 'socket_stall_front_center',
      at: Object.freeze([wx(50), wy(49), wz(27)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: PRODUCE_DISPLAY_TAGS,
      clearanceM: Object.freeze([0.42, 0.36, 0.34]),
    }),
    Object.freeze({
      id: 'upper_trough_right',
      kind: 'display',
      socket: 'socket_stall_front_center',
      at: Object.freeze([wx(75), wy(49), wz(27)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: PRODUCE_DISPLAY_TAGS,
      clearanceM: Object.freeze([0.42, 0.36, 0.34]),
    }),
    Object.freeze({
      id: 'side_weighing_hook',
      kind: 'display',
      socket: 'socket_stall_front_right',
      at: Object.freeze([wx(117), wy(75), wz(55)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: SCALE_HOOK_TAGS,
      clearanceM: Object.freeze([0.32, 0.48, 0.32]),
    }),
    Object.freeze({
      id: 'packing_shelf_surface',
      kind: 'surface',
      socket: 'socket_stall_front_right',
      at: Object.freeze([wx(99), PACKING_TOP_Y, wz(39)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: PACKING_SURFACE_TAGS,
      clearanceM: Object.freeze([0.38, 0.34, 0.56]),
    }),
    Object.freeze({
      id: 'under_rack_storage_left',
      kind: 'storage',
      socket: 'socket_stall_vendor_rear',
      at: Object.freeze([wx(37), wy(15), wz(35)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 4,
      accepts: CRATE_STORAGE_TAGS,
    }),
    Object.freeze({
      id: 'under_rack_storage_right',
      kind: 'storage',
      socket: 'socket_stall_vendor_rear',
      at: Object.freeze([wx(84), wy(15), wz(35)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 4,
      accepts: CRATE_STORAGE_TAGS,
    }),
    Object.freeze({
      id: 'chalkboard_price_sign',
      kind: 'text',
      socket: 'socket_stall_front_right',
      at: Object.freeze([wx(99), wy(68), wz(56)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    id: 'awning_front_valance_cloth',
    position: Object.freeze([-0.027, 1.498, 0.436]),
    rotation: Object.freeze([-0.04, 0, 0]),
    size: Object.freeze([1.88, 0.16]),
    tint: 0x56774f,
    pin: 'top',
    amplitude: 0.04,
    phase: 0.3,
  }),
]);

function alignFloorToZero(handle) {
  const buffers = handle?.object3D?.buffers;
  if (!Array.isArray(buffers) || buffers.length === 0) return;

  let minY = Infinity;
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  if (!Number.isFinite(minY)) return;

  if (Math.abs(minY) > 1e-6) {
    for (const buf of buffers) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] -= minY;
      }
    }
    if (handle.bounds?.min && handle.bounds?.max) {
      handle.bounds.min.y -= minY;
      handle.bounds.max.y -= minY;
    }
  }
  if (handle.bounds?.min) handle.bounds.min.y = 0;
}

function buildSlantedTrough(g, x0, x1, zBack, zFront, yBack, yFront, dividerXs) {
  const zSpan = zFront - zBack;
  const floorAtZ = (z) => {
    const t = Math.max(0, Math.min(1, (z - zBack) / Math.max(1, zSpan)));
    return Math.round(yBack + (yFront - yBack) * t);
  };

  // Solid sloped floor deck (3 voxels thick) + raised side walls (+5 voxels above floor)
  for (let z = zBack; z < zFront; z++) {
    const fy = floorAtZ(z);
    g.box(x0, fy - 2, z, x1, fy + 1, z + 1, P.pineWarm, 'timber');
    // Left and right outer retaining side rails
    g.box(x0, fy + 1, z, x0 + 2, fy + 6, z + 1, P.oakMain, 'timber');
    g.box(x1 - 2, fy + 1, z, x1, fy + 6, z + 1, P.oakMain, 'timber');
    // Internal partition rails forming empty produce bins
    for (const dx of dividerXs) {
      g.box(dx, fy + 1, z, dx + 2, fy + 5, z + 1, P.oakMain, 'timber');
    }
  }

  // Front retaining lip rail and back retaining board
  g.box(x0, yFront - 1, zFront - 2, x1, yFront + 6, zFront, P.oakDark, 'timber');
  g.box(x0, yBack, zBack, x1, yBack + 7, zBack + 2, P.oakDark, 'timber');

  // Explicitly carve all empty bin cavities cleanly via g.clear(...)
  const binBounds = [x0 + 2, ...dividerXs.flatMap((d) => [d, d + 2]), x1 - 2];
  for (let b = 0; b < binBounds.length; b += 2) {
    const bx0 = binBounds[b];
    const bx1 = binBounds[b + 1];
    for (let z = zBack + 2; z < zFront - 2; z++) {
      const fy = floorAtZ(z);
      for (let y = fy + 1; y < fy + 7; y++) {
        for (let x = bx0; x < bx1; x++) {
          g.clear(x, y, z);
        }
      }
    }
  }
}

export function build(idOrThree = entryId, ctx = {}) {
  const buildId = typeof idOrThree === 'string' ? idOrThree : entryId;
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const g = grid(SX, SY, SZ, VS);

  // 1. Damp-proof dressed-stone footing blocks flush on Y = 0 (y=0..4)
  const footCoords = [
    [9, 13],
    [105, 13],
    [9, 51],
    [105, 51],
    [57, 13],
    [57, 51],
  ];
  for (const [fx, fz] of footCoords) {
    g.box(fx, 0, fz, fx + 8, 2, fz + 8, P.curbStoneDark, 'ashlar');
    g.box(fx + 1, 2, fz + 1, fx + 7, 4, fz + 7, P.curbStone, 'ashlar');
  }

  // 2. Main oak corner and center structural posts
  // Rear tall awning posts (y=4..107)
  g.box(11, 4, 15, 15, 107, 19, P.oakDark, 'timber');
  g.box(107, 4, 15, 111, 107, 19, P.oakDark, 'timber');
  // Front awning posts (y=4..93)
  g.box(11, 4, 53, 15, 93, 57, P.oakDark, 'timber');
  g.box(107, 4, 53, 111, 93, 57, P.oakDark, 'timber');
  // Center counter support posts (rear y=4..48, front y=4..32)
  g.box(59, 4, 15, 63, 48, 19, P.oakMain, 'timber');
  g.box(59, 4, 53, 63, 32, 57, P.oakMain, 'timber');
  // Right-side packing counter divider posts
  g.box(86, 4, 18, 89, 41, 22, P.oakMain, 'timber');
  g.box(86, 4, 52, 89, 41, 56, P.oakMain, 'timber');

  // Forged-iron base collar straps on the 4 corner posts
  for (const [px, pz] of [
    [11, 15],
    [107, 15],
    [11, 53],
    [107, 53],
  ]) {
    g.box(px - 1, 4, pz - 1, px + 5, 7, pz + 5, P.forgedIron, 'forged_metal');
    g.box(px, 4, pz, px + 4, 7, pz + 4, P.oakDark, 'timber');
  }

  // 3. Lower ventilated slatted crate-storage rack (y=11..15)
  g.box(15, 11, 16, 107, 14, 19, P.oakMain, 'timber');
  g.box(15, 11, 52, 107, 14, 55, P.oakMain, 'timber');
  g.box(11, 11, 19, 15, 14, 52, P.oakMain, 'timber');
  g.box(107, 11, 19, 111, 14, 52, P.oakMain, 'timber');
  // Transverse ventilation slats across the lower rack with hollowed air gaps
  for (let sx = 17; sx <= 103; sx += 5) {
    g.box(sx, 13, 18, sx + 3, 15, 53, P.pineWarm, 'timber');
    for (let gx = sx + 3; gx < Math.min(sx + 5, 107); gx++) {
      for (let z = 19; z < 52; z++) {
        g.clear(gx, 13, z);
        g.clear(gx, 14, z);
      }
    }
  }

  // Under-counter longitudinal tie beams & front fascia apron
  g.box(11, 25, 54, 111, 29, 57, P.oakMain, 'timber');
  g.box(11, 42, 16, 89, 46, 19, P.oakMain, 'timber');
  // Side cross-bearers supporting the two-tier troughs
  for (const bx of [12, 37, 61, 86]) {
    g.box(bx, 27, 18, bx + 3, 30, 55, P.oakDark, 'timber');
  }

  // 4. Two-tier slanted wooden produce display troughs (x=12..88)
  // Lower tier: z=38..60, sloping from y=39 down to y=30
  buildSlantedTrough(g, 12, 88, 38, 60, 39, 30, [37, 62]);
  // Upper tier: z=17..38, sloping from y=53 down to y=44
  buildSlantedTrough(g, 12, 88, 17, 38, 53, 44, [37, 62]);

  // Helper: floor height inside slanted trough matching buildSlantedTrough()
  const lowerFloorY = (z) => Math.round(39 + (30 - 39) * Math.max(0, Math.min(1, (z - 38) / (60 - 38))));
  const upperFloorY = (z) => Math.round(53 + (44 - 53) * Math.max(0, Math.min(1, (z - 17) / (38 - 17))));

  // Helper: sculpted rounded vegetable/fruit sitting flush on yBase
  const placeRoundVeg = (cx, yBase, cz, rx, ry, rz, bodyFn, topFn, stemFn, bodyMat = 'foliage', topMat = bodyMat, stemMat = 'foliage') => {
    for (let dy = 0; dy <= ry * 2; dy++) {
      const ny = (dy - ry) / Math.max(0.5, ry);
      for (let dz = -rz; dz <= rz; dz++) {
        const nz = dz / Math.max(0.5, rz);
        for (let dx = -rx; dx <= rx; dx++) {
          const nx = dx / Math.max(0.5, rx);
          if (nx * nx + ny * ny + nz * nz <= 1.05) {
            const x = cx + dx;
            const y = yBase + dy;
            const z = cz + dz;
            const useTop = dy >= ry + 1 && topFn;
            g.set(x, y, z, (useTop ? topFn : bodyFn)(x, y, z), useTop ? topMat : bodyMat);
          }
        }
      }
    }
    if (stemFn) {
      g.set(cx, yBase + ry * 2 + 1, cz, stemFn(cx, yBase + ry * 2 + 1, cz), stemMat);
    }
  };

  // Helper: slatted wooden harvest crate with overflowing produce on lower rack
  const placeHarvestCrate = (x0, yBase, z0, x1, z1, h, produceFn) => {
    // Solid crate bottom flush on yBase
    g.box(x0, yBase, z0, x1, yBase + 1, z1, P.pineWarm, 'timber');
    // Corner posts
    for (const [px, pz] of [[x0, z0], [x1 - 1, z0], [x0, z1 - 1], [x1 - 1, z1 - 1]]) {
      g.box(px, yBase + 1, pz, px + 1, yBase + h, pz + 1, P.oakDark, 'timber');
    }
    // Side slats (two horizontal bands)
    for (const sy of [yBase + 2, yBase + h - 2]) {
      g.box(x0, sy, z0, x1, sy + 1, z0, P.pineLight, 'timber');
      g.box(x0, sy, z1, x1, sy + 1, z1, P.pineLight, 'timber');
      g.box(x0, sy, z0, x0, sy + 1, z1, P.pineLight, 'timber');
      g.box(x1, sy, z0, x1, sy + 1, z1, P.pineLight, 'timber');
    }
    // Mound fill inside crate
    g.box(x0 + 1, yBase + 2, z0 + 1, x1 - 1, yBase + h - 2, z1 - 1, P.wickerDark, 'thatch');
    produceFn(x0 + 2, yBase + h - 1, z0 + 2, x1 - 2, z1 - 2);
  };

  // 4a. Lower Left Bin (x=15..35, z=41..56): Bright red tomatoes & pink radishes
  for (let z = 42; z <= 55; z += 4) {
    const fy = lowerFloorY(z) + 2;
    for (let x = 17; x <= 33; x += 5) {
      const isRadish = (x + z) % 3 === 0;
      placeRoundVeg(x, fy, z, 2, 2, 2, isRadish ? P.radishPink : P.tomatoRed, isRadish ? P.tomatoDark : P.tomatoDark, P.leafGreen, isRadish ? 'foliage' : 'glaze', isRadish ? 'foliage' : 'glaze', 'foliage');
    }
  }
  // 4b. Lower Center Bin (x=40..60, z=41..56): Vibrant orange carrots with leafy green tops
  for (let row = 0; row < 4; row++) {
    const bx = 42 + row * 5;
    for (let z = 42; z <= 54; z++) {
      const fy = lowerFloorY(z) + 2;
      const isTop = z <= 44;
      const isTip = z >= 52;
      if (isTop) {
        g.box(bx - 1, fy, z, bx + 2, fy + 2, z, P.leafGreen, 'foliage');
      } else {
        g.box(bx, fy, z, bx + 2, fy + (isTip ? 1 : 2), z, z % 2 === 0 ? P.carrotOrange : P.carrotDeep, 'foliage');
        if (row % 2 === 0 && z >= 46 && z <= 51) {
          g.box(bx, fy + 3, z, bx + 1, fy + 3, z, P.carrotOrange, 'foliage');
        }
      }
    }
  }
  // 4c. Lower Right Bin (x=65..84, z=41..56): Striped green melons / gourds
  const melonSpots = [
    [70, 45, 4, 3, 4],
    [79, 46, 4, 3, 3],
    [72, 53, 4, 3, 3],
    [80, 53, 3, 3, 3],
  ];
  for (const [mx, mz, rx, ry, rz] of melonSpots) {
    const fy = lowerFloorY(mz) + 2;
    for (let dy = 0; dy <= ry * 2; dy++) {
      const ny = (dy - ry) / ry;
      for (let dz = -rz; dz <= rz; dz++) {
        const nz = dz / rz;
        for (let dx = -rx; dx <= rx; dx++) {
          const nx = dx / rx;
          if (nx * nx + ny * ny + nz * nz <= 1.02) {
            const stripe = Math.abs(dx) % 2 === 0;
            g.set(mx + dx, fy + dy, mz + dz, (stripe ? P.melonStripe : dy >= ry + 1 ? P.melonPale : P.melonGreen)(mx + dx, fy + dy, mz + dz), 'glaze');
          }
        }
      }
    }
  }

  // 4d. Upper Left Bin (x=15..35, z=20..35): Layered green cabbages / leafy heads
  for (const [cx, cz] of [[20, 24], [30, 24], [21, 32], [31, 32]]) {
    const fy = upperFloorY(cz) + 2;
    placeRoundVeg(cx, fy, cz, 3, 3, 3, P.cabbageDark, P.cabbageMid, P.cabbageHeart, 'foliage', 'foliage', 'foliage');
    g.box(cx - 1, fy + 5, cz - 1, cx + 1, fy + 6, cz + 1, P.cabbageHeart, 'foliage');
  }
  // 4e. Upper Center Bin (x=40..60, z=20..35): Deep purple eggplants & golden onions
  for (let ex = 42; ex <= 50; ex += 4) {
    for (const ez of [23, 30]) {
      const fy = upperFloorY(ez) + 2;
      g.box(ex, fy, ez, ex + 2, fy + 2, ez + 4, P.eggplantPurple, 'glaze');
      g.box(ex + 1, fy + 3, ez + 1, ex + 1, fy + 3, ez + 3, P.eggplantDark, 'glaze');
      g.set(ex + 1, fy + 2, ez, P.leafGreen(ex + 1, fy + 2, ez), 'foliage');
    }
  }
  for (const [ox, oz] of [[55, 24], [59, 25], [56, 31], [59, 32]]) {
    const fy = upperFloorY(oz) + 2;
    placeRoundVeg(ox, fy, oz, 2, 2, 2, P.onionGold, P.onionGold, P.potatoTan, 'foliage', 'foliage', 'foliage');
  }
  // 4f. Upper Right Bin (x=65..84, z=20..35): Bright green bell peppers & tied scallion bunches
  for (const [px, pz] of [[69, 24], [75, 24], [81, 24]]) {
    const fy = upperFloorY(pz) + 2;
    placeRoundVeg(px, fy, pz, 2, 2, 2, P.pepperGreen, P.cabbageHeart, P.cabbageDark, 'glaze', 'glaze', 'foliage');
  }
  for (let sx = 67; sx <= 82; sx += 5) {
    for (let z = 29; z <= 35; z++) {
      const fy = upperFloorY(z) + 2;
      g.box(sx, fy, z, sx + 2, fy + 1, z, z >= 33 ? P.scallionWhite : P.leafGreen, 'foliage');
      if (z === 32) g.box(sx, fy + 2, z, sx + 2, fy + 2, z, P.wickerDark, 'thatch');
    }
  }

  // 4g. Lower Slatted Rack Harvest Crates (grounded flush at y=16 on rack slats y=15)
  placeHarvestCrate(18, 16, 24, 38, 46, 8, (ix0, iy, iz0, ix1, iz1) => {
    for (let z = iz0; z <= iz1; z += 4) {
      for (let x = ix0; x <= ix1; x += 4) {
        placeRoundVeg(x, iy, z, 2, 2, 2, P.potatoTan, P.onionGold, null, 'foliage', 'foliage');
      }
    }
  });
  placeHarvestCrate(42, 16, 24, 62, 46, 8, (ix0, iy, iz0, ix1, iz1) => {
    for (let z = iz0; z <= iz1; z += 4) {
      for (let x = ix0; x <= ix1; x += 4) {
        placeRoundVeg(x, iy, z, 2, 2, 2, P.onionGold, P.carrotOrange, null, 'foliage', 'foliage');
      }
    }
  });
  placeHarvestCrate(66, 16, 24, 84, 46, 8, (ix0, iy, iz0, ix1, iz1) => {
    for (let z = iz0; z <= iz1; z += 5) {
      for (let x = ix0; x <= ix1; x += 5) {
        placeRoundVeg(x, iy, z, 2, 2, 2, P.cabbageMid, P.cabbageHeart, null, 'foliage', 'foliage');
      }
    }
  });

  // 5. Right-side flat weighing & packing pine shelf (x=88..112, y=38..41, z=21..56)
  g.box(88, 37, 21, 112, 39, 56, P.oakMain, 'timber');
  g.box(88, 39, 21, 112, 41, 56, P.pineLight, 'timber');
  // Low protective back and right-side curb rails
  g.box(88, 41, 21, 112, 44, 23, P.oakDark, 'timber');
  g.box(110, 41, 21, 112, 44, 56, P.oakDark, 'timber');
  // Subtle brass corner corner-clips on the front-right packing desk edge
  g.box(109, 39, 54, 112, 41, 56, P.brassBolt, 'brass');

  // Small woven wicker produce basket on back half of packing shelf (grounded at y=42)
  g.box(92, 42, 26, 106, 47, 38, P.wickerDark, 'thatch');
  g.box(93, 43, 27, 105, 48, 37, P.wickerLight, 'thatch');
  g.clearBox(94, 45, 28, 104, 48, 36);
  for (const [tx, tz] of [[96, 30], [101, 30], [98, 34], [102, 34]]) {
    placeRoundVeg(tx, 45, tz, 2, 2, 2, P.tomatoRed, P.tomatoDark, P.leafGreen, 'glaze', 'glaze', 'foliage');
  }
  // Small brass weighing pan & weight cylinder on front half of packing shelf (y=42)
  g.box(94, 42, 44, 102, 43, 52, P.brassCup, 'brass');
  g.box(95, 44, 45, 101, 44, 51, P.forgedIron, 'forged_metal');
  g.box(104, 42, 45, 106, 45, 47, P.brassBolt, 'brass');

  // 6. Morning-market framed slate chalkboard price sign (x=90..108, y=58..74, z=53..56)
  // Hanging iron rods from the front awning header down to the sign frame
  g.box(93, 74, 54, 94, 91, 55, P.forgedIron, 'forged_metal');
  g.box(104, 74, 54, 105, 91, 55, P.forgedIron, 'forged_metal');
  // Pine outer frame
  g.box(90, 58, 53, 108, 74, 56, P.pineWarm, 'timber');
  // Recessed dark slate writing face clearly visible on +Z front (clear z=55..56 inside frame!)
  g.clearBox(92, 60, 55, 106, 72, 56);
  g.box(92, 60, 54, 106, 72, 54, P.slateBoard, 'tile');
  // Crisp chalk horizontal header rule & produce price lines on z=54
  g.box(93, 70, 54, 105, 70, 54, P.chalkWhite, 'plaster');
  g.box(93, 67, 54, 99, 67, 54, P.chalkWhite, 'plaster');
  g.box(102, 67, 54, 105, 67, 54, P.onionGold, 'plaster');
  g.box(93, 64, 54, 100, 64, 54, P.chalkWhite, 'plaster');
  g.box(102, 64, 54, 105, 64, 54, P.onionGold, 'plaster');
  g.box(93, 61, 54, 98, 61, 54, P.chalkWhite, 'plaster');
  g.box(102, 61, 54, 105, 61, 54, P.onionGold, 'plaster');
  // Bottom empty chalk ledge
  g.box(91, 58, 56, 107, 59, 58, P.oakMain, 'timber');

  // 7. Side-mounted empty forged-iron cantilevered weighing hook arm (x=111..118, y=67..84, z=53..57)
  // Wall mounting plate bolted to right front post
  g.box(111, 67, 53, 113, 84, 57, P.forgedIron, 'forged_metal');
  g.set(112, 69, 55, P.brassBolt(112, 69, 55), 'brass');
  g.set(112, 82, 55, P.brassBolt(112, 82, 55), 'brass');
  // Horizontal cantilevered arm
  g.box(112, 80, 54, 118, 82, 56, P.forgedIron, 'forged_metal');
  // Diagonal forged-iron brace strut
  for (let s = 0; s < 5; s++) {
    g.box(112 + s, 72 + s * 2, 54, 113 + s, 74 + s * 2, 56, P.ironEdge, 'forged_metal');
  }
  // Empty downward J-hook tip (zero baked scale or weights)
  g.box(116, 76, 54, 118, 80, 56, P.forgedIron, 'forged_metal');
  g.box(115, 75, 54, 118, 76, 56, P.ironEdge, 'forged_metal');
  g.box(115, 76, 54, 116, 78, 56, P.ironEdge, 'forged_metal');

  // 8. Slanted timber awning frame, rafters, striped roof & scalloped eaves valance (y=85..112)
  // Rear ridge header and front eaves header
  g.box(8, 104, 14, 114, 108, 19, P.oakDark, 'timber');
  g.box(8, 91, 53, 114, 95, 58, P.oakDark, 'timber');
  // Diagonal timber knee braces at the 4 corner posts
  for (let k = 0; k < 7; k++) {
    // Front left & right knee braces along X
    g.box(15 + k, 84 + k, 54, 17 + k, 86 + k, 56, P.oakMain, 'timber');
    g.box(105 - k, 84 + k, 54, 107 - k, 86 + k, 56, P.oakMain, 'timber');
    // Side knee braces along Z
    g.box(12, 95 + k, 19 + k, 14, 97 + k, 21 + k, P.oakMain, 'timber');
    g.box(108, 95 + k, 19 + k, 110, 97 + k, 21 + k, P.oakMain, 'timber');
  }

  // 5 sloped rafters and striped sage-and-cream awning roof sheathing (z=9..64)
  const roofYAtZ = (z) => {
    const t = (z - 9) / (64 - 9);
    return Math.round(110 - t * 18);
  };
  for (let z = 9; z < 65; z++) {
    const ry = roofYAtZ(z);
    // Rafters underneath
    for (const rx of [12, 36, 61, 86, 110]) {
      g.box(rx - 1, ry - 2, z, rx + 1, ry, z + 1, P.oakMain, 'timber');
    }
    // Banded sage-green and cream awning roof panels (8-voxel stripes for clean greedy meshing)
    for (let stripeIdx = 0; stripeIdx < 14; stripeIdx++) {
      const sx0 = 7 + stripeIdx * 8;
      const sx1 = Math.min(115, sx0 + 8);
      if (sx0 >= sx1) break;
      const mat = stripeIdx % 2 === 0 ? P.awningSage : P.awningCream;
      g.box(sx0, ry, z, sx1, ry + 2, z + 1, mat, 'fabric');
    }
  }

  // Scalloped front eaves valance (z=63..65, y=86..92)
  for (let stripeIdx = 0; stripeIdx < 14; stripeIdx++) {
    const sx0 = 7 + stripeIdx * 8;
    const sx1 = Math.min(115, sx0 + 8);
    if (sx0 >= sx1) break;
    const mat = stripeIdx % 2 === 0 ? P.awningSage : P.awningCream;
    // Upper band of valance
    g.box(sx0, 88, 63, sx1, 92, 65, mat, 'fabric');
    // Rounded scallop tip at center of each stripe
    if (sx1 - sx0 >= 6) {
      g.box(sx0 + 1, 87, 63, sx1 - 1, 88, 65, mat, 'fabric');
      g.box(sx0 + 2, 86, 63, sx1 - 2, 87, 65, P.awningTrim, 'fabric');
    }
  }

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(buildId, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: CLOTH_PARTS,
    kineticParts: [],
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.glassPanes = [];
  handle.clothParts = CLOTH_PARTS;
  handle.kineticParts = [];
  return handle;
}
