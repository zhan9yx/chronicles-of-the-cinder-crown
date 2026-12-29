/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/at4_p2_c8_fest_summer_iced_fruit_stall.js
 * Phase 2 Atomic Voxel Mastercraft Host — Midsummer Festival Iced Fruit Stall (`c8_fest_summer_iced_fruit_stall`).
 *
 * Pure empty architectural host (Skill 16 + 18):
 *   - Damp-proof coastal sandstone plinth blocks and bleached-cedar corner posts flush on Y = 0, enclosing
 *     two rear-accessible lower supply storage bays hollowed cleanly via `g.clear(...)`.
 *   - Front-left sloped tin-lined and copper-rimmed chilled fruit display trough divided into 3 true-hollowed
 *     empty ice bays (`g.clear(...)`), paired with a flat right-side pale-maple fruit-slicing prep counter
 *     (`surfaceTopY = 0.782m`) and compact upper beverage-dispenser shelf.
 *   - Four cedar canopy posts supporting a coastal blue-and-white striped midsummer awning with scalloped
 *     eaves valance, a single compliant front valance cloth strip, and an overhead framed stall signboard.
 *   - Zero baked watermelons, citrus, ice cubes, juice jugs, wooden cups, fruit knives, or syrup bottles.
 */

import {
  grid,
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_fest_summer_iced_fruit_stall';

const VS = 0.017;
const SX = 128;
const SY = 122;
const SZ = 78;
const CX = SX / 2;
const CZ = SZ / 2;

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

const P = Object.freeze({
  sandstone: paint('ashlar', 0xc9bc9f),
  sandstoneDark: paint('ashlar', 0xa6987c),
  cedarDark: paint('timber', 0x7a593a),
  cedarLight: paint('timber', 0xb88e5e),
  maplePale: paint('timber', 0xd6b889),
  whitewash: paint('timber', 0xeae5d9),
  coastalBlue: paint('timber', 0x2c6ca8),
  coastalBlueDeep: paint('timber', 0x1e4c7a),
  canopyWhite: paint('timber', 0xf0eee6),
  tinLiner: paint('metal', 0xa9b4bd),
  tinShadow: paint('metal', 0x7e8a94),
  copperRim: paint('metal', 0xb86d3b),
  brassHardware: paint('metal', 0xd4a44a),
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
  name: '仲夏庆典冰镇鲜果摊',
  nameEn: 'Midsummer Festival Iced Fruit Stall',
  packId: 'pack_c8_seasonal_festivals_and_fairs',
  familyId: 'c8_fest_family_midsummer_cooler_stalls',
  variantId: 'summer_iced_fruit_stall',
  category: 'furnishing',
  functionalSlotType: 'counter',
  defaultPolityId: 'kingdom_greyharbor_south',
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: SX, sy: SY, sz: SZ }),
  footprintW: 3,
  footprintD: 2,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(8), y: 0, z: wz(11) }),
    max: Object.freeze({ x: wx(120), y: wy(119), z: wz(67) }),
  }),
  lore: '仲夏海滨庆典风格的浅原木蓝白遮阳冰果摊宿主，防潮砂岩柱础与下层双格备货仓紧贴地面，前侧设三格锡皮内衬红铜包边的真挖空斜坡冰槽，右侧配平整空置切果备餐台与上层果饮托架，顶架蓝白条纹遮阳篷与前悬鲜果招牌。',
  tags: Object.freeze([
    'culture',
    'festival',
    'summer_night',
    'cooler_stall',
    'counter',
    'furnishing',
    'atomic_host',
    'empty_host',
  ]),
});

const PREP_TOP_Y = wy(46);
const FRONT_Z = round4(wz(67) + 0.28);
const FRONT_APP_Z = round4(wz(67) + 0.66);
const REAR_Z = round4(wz(11) - 0.28);
const REAR_APP_Z = round4(wz(11) - 0.66);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_fruit_stall_vendor_rear',
    actionId: 'tend_iced_fruit_stall',
    role: 'station',
    contact: [0, 0, REAR_Z],
    approach: [0, 0, REAR_APP_Z],
    exit: [0, 0, REAR_APP_Z],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_fruit_stall_front_left',
    actionId: 'browse_iced_fruit_trough',
    role: 'display',
    contact: [wx(28), 0, FRONT_Z],
    approach: [wx(28), 0, FRONT_APP_Z],
    exit: [wx(28), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_fruit_stall_front_center',
    actionId: 'browse_iced_fruit_trough',
    role: 'display',
    contact: [wx(60), 0, FRONT_Z],
    approach: [wx(60), 0, FRONT_APP_Z],
    exit: [wx(60), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_fruit_stall_front_right',
    actionId: 'order_midsummer_fruit_cooler',
    role: 'surface',
    contact: [wx(96), 0, FRONT_Z],
    approach: [wx(96), 0, FRONT_APP_Z],
    exit: [wx(96), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'furnishing',
  functionalSlotType: 'counter',
  supportsClutter: true,
  surfaceTopY: PREP_TOP_Y,
  groundOffsetY: 0,
  supportRects: Object.freeze([
    Object.freeze({
      id: 'fruit_prep_counter_rect',
      x: wx(96),
      y: PREP_TOP_Y,
      z: wz(39),
      hx: round4(16 * VS),
      hz: round4(18 * VS),
    }),
    Object.freeze({
      id: 'upper_dispenser_shelf_rect',
      x: wx(96),
      y: wy(61),
      z: wz(26),
      hx: round4(15 * VS),
      hz: round4(6 * VS),
    }),
  ]),
  storageProfile: Object.freeze({
    kind: 'iced_fruit_stall_under_bay',
    slots: 8,
    capacityKg: 120,
    lockable: false,
    acceptsTags: Object.freeze([
      'fruit_crate',
      'ice_block',
      'watermelon',
      'citrus',
      'syrup_bottle',
      'wooden_cup',
      'juice_jug',
      'market_supply',
    ]),
  }),
  interactionSockets: INTERACTION_SOCKETS,
  articulationMetadata: Object.freeze([
    Object.freeze({
      id: 'coastal_awning_valance_cloth',
      label: '蓝白遮阳篷前檐海风帆布帘',
      kind: 'cloth_reference',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([0, wy(94), wz(67)]),
      note: '静态单网格宿主，海滨遮阳篷前檐布帘摆动参数由 clothParts 提供。',
    }),
  ]),
  kineticMetadata: Object.freeze({
    staticSingleMesh: true,
    convertibleParts: Object.freeze(['coastal_awning_valance_cloth']),
  }),
  contributionSpec: Object.freeze({
    comfortScoreDelta: 3,
    displaySlotCapacity: 4,
    storageSlotCapacity: 8,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
});

const ICE_TROUGH_TAGS = Object.freeze([
  'watermelon',
  'citrus',
  'melon',
  'fruit',
  'berry_bowl',
  'ice_bed',
  'chilled_fruit',
  'mint_bundle',
]);

const PREP_SURFACE_TAGS = Object.freeze([
  'fruit_knife',
  'cutting_board',
  'wooden_cup',
  'juice_jug',
  'syrup_bottle',
  'fruit',
  'coin_pouch',
]);

const DISPENSER_SHELF_TAGS = Object.freeze([
  'juice_dispenser',
  'juice_jug',
  'syrup_bottle',
  'wooden_cup',
  'glass_jar',
  'pitcher',
  'bottle',
  'potion_bottle',
  'cup',
  'mug',
]);

const UNDER_BAY_STORAGE_TAGS = Object.freeze([
  'fruit_crate',
  'ice_block',
  'watermelon',
  'citrus',
  'syrup_bottle',
  'wooden_cup',
  'market_supply',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'summer_stall_vendor_station',
      kind: 'station',
      domain: 'market',
      socket: 'socket_fruit_stall_vendor_rear',
      at: Object.freeze([0, 0, REAR_Z]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'ice_trough_bay_left',
      kind: 'display',
      socket: 'socket_fruit_stall_front_left',
      at: Object.freeze([wx(25), wy(40), wz(40)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: ICE_TROUGH_TAGS,
      clearanceM: Object.freeze([0.36, 0.36, 0.56]),
    }),
    Object.freeze({
      id: 'ice_trough_bay_center',
      kind: 'display',
      socket: 'socket_fruit_stall_front_center',
      at: Object.freeze([wx(46), wy(40), wz(40)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: ICE_TROUGH_TAGS,
      clearanceM: Object.freeze([0.36, 0.36, 0.56]),
    }),
    Object.freeze({
      id: 'ice_trough_bay_right',
      kind: 'display',
      socket: 'socket_fruit_stall_front_center',
      at: Object.freeze([wx(67), wy(40), wz(40)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: ICE_TROUGH_TAGS,
      clearanceM: Object.freeze([0.36, 0.36, 0.56]),
    }),
    Object.freeze({
      id: 'upper_dispenser_shelf_display',
      kind: 'display',
      socket: 'socket_fruit_stall_front_right',
      at: Object.freeze([wx(96), wy(61), wz(26)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: DISPENSER_SHELF_TAGS,
      clearanceM: Object.freeze([0.52, 0.44, 0.22]),
    }),
    Object.freeze({
      id: 'prep_counter_surface_front',
      kind: 'surface',
      socket: 'socket_fruit_stall_front_right',
      at: Object.freeze([wx(96), PREP_TOP_Y, wz(47)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: PREP_SURFACE_TAGS,
      clearanceM: Object.freeze([0.54, 0.36, 0.30]),
    }),
    Object.freeze({
      id: 'prep_counter_surface_rear',
      kind: 'surface',
      socket: 'socket_fruit_stall_vendor_rear',
      at: Object.freeze([wx(96), PREP_TOP_Y, wz(31)]),
      rotation: Object.freeze([0, 1, 0, 0]),
      accepts: PREP_SURFACE_TAGS,
      clearanceM: Object.freeze([0.54, 0.36, 0.28]),
    }),
    Object.freeze({
      id: 'under_counter_storage_left',
      kind: 'storage',
      socket: 'socket_fruit_stall_vendor_rear',
      at: Object.freeze([wx(40), wy(11), wz(36)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 4,
      accepts: UNDER_BAY_STORAGE_TAGS,
    }),
    Object.freeze({
      id: 'under_counter_storage_right',
      kind: 'storage',
      socket: 'socket_fruit_stall_vendor_rear',
      at: Object.freeze([wx(88), wy(11), wz(36)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 4,
      accepts: UNDER_BAY_STORAGE_TAGS,
    }),
    Object.freeze({
      id: 'fruit_stall_overhead_sign',
      kind: 'text',
      socket: 'socket_fruit_stall_front_center',
      at: Object.freeze([wx(64), wy(88), wz(60)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    id: 'midsummer_front_valance_cloth',
    position: Object.freeze([0, 1.474, 0.428]),
    rotation: Object.freeze([-0.14, 0, 0]),
    size: Object.freeze([1.80, 0.15]),
    tint: 0x2c6ca8,
    pin: 'top',
    amplitude: 0.032,
    phase: 0.35,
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

export function build(idOrThree = entryId, ctx = {}) {
  const buildId = typeof idOrThree === 'string' ? idOrThree : entryId;
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const g = grid(SX, SY, SZ, VS);

  // 1. Damp-proof coastal sandstone plinth blocks flush on Y = 0 (y=0..4)
  for (const [fx, fz] of [
    [10, 14],
    [110, 14],
    [10, 54],
    [110, 54],
    [60, 14],
    [60, 54],
  ]) {
    g.box(fx, 0, fz, fx + 8, 2, fz + 8, P.sandstoneDark, 'ashlar');
    g.box(fx + 1, 2, fz + 1, fx + 7, 4, fz + 7, P.sandstone, 'ashlar');
  }

  // 2. Four bleached-cedar corner awning posts + coastal-blue base collars
  // Rear tall posts (y=4..113)
  g.box(12, 4, 16, 16, 113, 20, P.cedarLight, 'timber');
  g.box(112, 4, 16, 116, 113, 20, P.cedarLight, 'timber');
  // Front posts (y=4..98)
  g.box(12, 4, 56, 16, 98, 60, P.cedarLight, 'timber');
  g.box(112, 4, 56, 116, 98, 60, P.cedarLight, 'timber');
  // Coastal-blue decorative base sleeves & brass corner brackets
  for (const [px, pz] of [
    [12, 16],
    [112, 16],
    [12, 56],
    [112, 56],
  ]) {
    g.box(px, 4, pz, px + 4, 9, pz + 4, P.coastalBlue, 'timber');
    g.box(px, 8, pz, px + 4, 9, pz + 4, P.brassHardware, 'forged_metal');
  }

  // 3. Lower coastal whitewashed counter body & hollowed rear supply storage bays (y=4..35)
  g.box(16, 4, 20, 112, 7, 56, P.cedarDark, 'timber');
  // Front & side whitewashed plank wainscoting
  g.box(14, 7, 55, 114, 36, 58, P.whitewash, 'timber');
  g.box(14, 7, 20, 17, 36, 56, P.whitewash, 'timber');
  g.box(111, 7, 20, 114, 36, 56, P.whitewash, 'timber');
  // Coastal-blue horizontal wainscoting trim rails along front & sides
  g.box(13, 9, 57, 115, 12, 59, P.coastalBlue, 'timber');
  g.box(13, 31, 57, 115, 34, 59, P.coastalBlue, 'timber');
  g.box(13, 9, 20, 15, 12, 57, P.coastalBlue, 'timber');
  g.box(113, 9, 20, 115, 12, 57, P.coastalBlue, 'timber');

  // Lower storage shelf floor (y=8..10) & central vertical divider (x=62..66)
  g.box(17, 8, 20, 111, 10, 55, P.cedarLight, 'timber');
  g.box(62, 10, 20, 66, 35, 55, P.cedarDark, 'timber');
  // Cleanly hollow the two under-counter supply storage bays (rear-open) via g.clear
  for (const [bx0, bx1] of [
    [17, 62],
    [66, 111],
  ]) {
    for (let y = 10; y < 32; y++) {
      for (let z = 20; z < 55; z++) {
        for (let x = bx0; x < bx1; x++) {
          g.clear(x, y, z);
        }
      }
    }
  }

  // 4. Front-left tin-lined, copper-rimmed true-hollowed slanted ice trough (x=14..78, z=21..59)
  // Outer cedar trough casing (y=34..47)
  g.box(14, 34, 21, 78, 47, 59, P.cedarLight, 'timber');
  // Sloped hammered-tin interior liner descending from y=42 at rear (z=23) to y=36 at front (z=57)
  const troughFloorAtZ = (z) => {
    const t = Math.max(0, Math.min(1, (z - 23) / 34));
    return Math.round(42 - t * 6);
  };
  for (let z = 23; z < 57; z++) {
    const fy = troughFloorAtZ(z);
    // Tin floor pan
    g.box(16, fy - 1, z, 76, fy + 1, z + 1, P.tinLiner, 'forged_metal');
    // Tin side wall liners inside trough
    g.box(16, fy + 1, z, 17, 46, z + 1, P.tinShadow, 'forged_metal');
    g.box(75, fy + 1, z, 76, 46, z + 1, P.tinShadow, 'forged_metal');
    // Two internal tin-clad divider ribs creating 3 chilled-fruit bays
    g.box(35, fy + 1, z, 37, 45, z + 1, P.tinShadow, 'forged_metal');
    g.box(56, fy + 1, z, 58, 45, z + 1, P.tinShadow, 'forged_metal');
  }
  // Tin front and back interior wall liners
  g.box(16, 36, 56, 76, 46, 57, P.tinShadow, 'forged_metal');
  g.box(16, 42, 23, 76, 46, 24, P.tinShadow, 'forged_metal');

  // Explicitly carve all 3 empty ice-trough bay cavities via g.clear (zero baked ice or fruit)
  for (const [bx0, bx1] of [
    [17, 35],
    [37, 56],
    [58, 75],
  ]) {
    for (let z = 24; z < 56; z++) {
      const fy = troughFloorAtZ(z);
      for (let y = fy + 1; y < 48; y++) {
        for (let x = bx0; x < bx1; x++) {
          g.clear(x, y, z);
        }
      }
    }
  }

  // Burnished-copper top rim flashing around the ice trough perimeter & dividers (y=46..48)
  g.box(14, 46, 21, 78, 48, 23, P.copperRim, 'forged_metal');
  g.box(14, 46, 57, 78, 48, 59, P.copperRim, 'forged_metal');
  g.box(14, 46, 23, 16, 48, 57, P.copperRim, 'forged_metal');
  g.box(76, 46, 23, 78, 48, 57, P.copperRim, 'forged_metal');
  g.box(35, 45, 23, 37, 47, 57, P.copperRim, 'forged_metal');
  g.box(56, 45, 23, 58, 47, 57, P.copperRim, 'forged_metal');

  // Architectural brass melt-water drain spigot nub on lower front apron
  g.box(45, 32, 58, 47, 34, 61, P.brassHardware, 'forged_metal');
  g.box(45, 30, 60, 47, 32, 61, P.brassHardware, 'forged_metal');

  // 5. Right-side flat empty pale-maple fruit-slicing & prep counter (x=78..114, y=43..46, z=20..58)
  g.box(78, 35, 20, 114, 43, 58, P.cedarDark, 'timber');
  // Hollow rear knee/storage clearance under right prep counter
  for (let y = 35; y < 42; y++) {
    for (let z = 20; z < 54; z++) {
      for (let x = 79; x < 110; x++) {
        g.clear(x, y, z);
      }
    }
  }
  g.box(78, 43, 20, 114, 46, 58, P.maplePale, 'timber');
  // Subtle right-edge coastal-blue backsplash trim rail (y=46..49)
  g.box(112, 46, 20, 114, 49, 58, P.coastalBlue, 'timber');
  g.box(111, 44, 56, 114, 46, 58, P.brassHardware, 'forged_metal');

  // Compact upper beverage-dispenser support shelf on rear-right (x=80..112, y=58..61, z=20..32)
  g.box(80, 58, 20, 112, 61, 32, P.cedarLight, 'timber');
  g.box(80, 61, 20, 112, 63, 22, P.coastalBlue, 'timber');
  // Grounded vertical timber support posts connecting shelf down to y=46 counter
  g.box(81, 46, 19, 83, 61, 21, P.cedarDark, 'timber');
  g.box(109, 46, 19, 111, 61, 21, P.cedarDark, 'timber');
  // Under-shelf timber support corbels
  g.box(81, 52, 20, 83, 58, 29, P.cedarDark, 'timber');
  g.box(109, 52, 20, 111, 58, 29, P.cedarDark, 'timber');

  // 6. Front overhead hanging fresh-fruit stall signboard (x=38..90, y=83..94, z=57..60)
  // Brass suspension rods from front eaves beam
  g.box(44, 94, 58, 45, 97, 59, P.brassHardware, 'forged_metal');
  g.box(83, 94, 58, 84, 97, 59, P.brassHardware, 'forged_metal');
  // Bleached-cedar outer sign frame
  g.box(38, 83, 57, 90, 94, 60, P.cedarLight, 'timber');
  // Carve recessed front face cleanly via g.clear and inset coastal-blue painted signboard
  for (let y = 85; y < 92; y++) {
    for (let x = 40; x < 88; x++) {
      g.clear(x, y, 59);
      const isBorderLine = y === 85 || y === 91 || x === 40 || x === 87;
      g.set(x, y, 58, (isBorderLine ? P.canopyWhite : P.coastalBlueDeep)(x, y, 58), 'timber');
    }
  }
  // Copper corner studs on signboard frame
  for (const [sx, sy] of [
    [39, 84],
    [88, 84],
    [39, 92],
    [88, 92],
  ]) {
    g.set(sx, sy, 59, P.copperRim(sx, sy, 59), 'forged_metal');
  }

  // 7. Coastal blue-and-white striped midsummer canopy roof & scalloped valance (y=90..119)
  // Rear ridge beam & front eaves beam
  g.box(9, 109, 15, 119, 113, 20, P.cedarDark, 'timber');
  g.box(9, 96, 56, 119, 100, 61, P.cedarDark, 'timber');
  // Diagonal timber knee braces at the four corner posts
  for (let k = 0; k < 7; k++) {
    g.box(16 + k, 89 + k, 57, 18 + k, 91 + k, 59, P.cedarLight, 'timber');
    g.box(110 - k, 89 + k, 57, 112 - k, 91 + k, 59, P.cedarLight, 'timber');
    g.box(13, 100 + k, 20 + k, 15, 102 + k, 22 + k, P.cedarLight, 'timber');
    g.box(113, 100 + k, 20 + k, 115, 102 + k, 22 + k, P.cedarLight, 'timber');
  }

  // Sloped rafters & coastal blue-and-white striped canopy sheathing (z=11..66)
  const roofYAtZ = (z) => {
    const t = (z - 11) / (66 - 11);
    return Math.round(116 - t * 20);
  };
  for (let z = 11; z < 67; z++) {
    const ry = roofYAtZ(z);
    for (const rx of [14, 39, 64, 89, 114]) {
      g.box(rx - 1, ry - 2, z, rx + 1, ry, z + 1, P.cedarLight, 'timber');
    }
    for (let stripeIdx = 0; stripeIdx < 14; stripeIdx++) {
      const sx0 = 8 + stripeIdx * 8;
      const sx1 = Math.min(120, sx0 + 8);
      if (sx0 >= sx1) break;
      const mat = stripeIdx % 2 === 0 ? P.coastalBlue : P.canopyWhite;
      g.box(sx0, ry, z, sx1, ry + 2, z + 1, mat, 'fabric');
    }
  }

  // Scalloped front eaves valance (z=65..67, y=90..96)
  for (let stripeIdx = 0; stripeIdx < 14; stripeIdx++) {
    const sx0 = 8 + stripeIdx * 8;
    const sx1 = Math.min(120, sx0 + 8);
    if (sx0 >= sx1) break;
    const mat = stripeIdx % 2 === 0 ? P.coastalBlue : P.canopyWhite;
    g.box(sx0, 92, 65, sx1, 96, 67, mat, 'fabric');
    if (sx1 - sx0 >= 6) {
      g.box(sx0 + 1, 91, 65, sx1 - 1, 92, 67, mat, 'fabric');
      g.box(sx0 + 2, 90, 65, sx1 - 2, 91, 67, P.coastalBlueDeep, 'fabric');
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
