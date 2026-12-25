/**
 * @file src/content/packs/premises/la09_bridgehead_shop.js
 * Unified Single Gold Version (Batch L2-Arch #38) — Bridgehead Stone General Shop:
 * `c1_prem_bridgehead_stone_general_shop` (桥头青石临街百货铺 / Bridgehead Stone General Shop).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `foliage`, `fabric`, `silk`, `forged_metal`,
 *   `iron`, `brass`, `emissive_lamp`).
 * - Fixes legacy 1-arg `_buildRoomKitBase(ctx)` LOD1 arity bug and removes legacy
 *   `__arch46SanitizeHandle` hacks in favor of native post-sculpt `measureOccupiedBounds(g)`
 *   alignment (`lod1Verts < lod0Verts`, `occludedGlassCount === 0`, `floatingClothCount === 0`,
 *   `maxClothPinGapVoxels === 0.00`).
 * - Preserves Morningstar L-wing corner bluestone 1F + jettied half-timbered cream-plaster 2F,
 *   corner quoins, stepped pilasters (`ArchitecturalRelief`), cobble market apron with trade crates
 *   & iron-hooped salt barrels, intersecting steep slate gable roofs with dormer and hollow-flue
 *   north chimney, walkable 2-story interior with oak sales counter, inset north merchandise shelves,
 *   and east timber staircase.
 * - 3 separable canonical-material kinetic child groups (`shop_oak_front_door`,
 *   `shop_balance_signboard`, `shop_roof_vane`) registered via exact integer voxel offsets to
 *   `ctx.inspectGrid()`.
 * - Cloth-on-rafter separation: sloped red-and-cream striped awning roofs (`fabric`) over forged-iron
 *   brackets paired with 14 unobstructed vertical scalloped `kind: 'awning'` valances (`>= 2.4375m`
 *   pedestrian headroom above plinth, brass collars at `t = -0.4, 0, +0.4`, RGB `<= 0xf0`).
 * - Reconciled 7-socket union (`la09 + p3b`), `storageProfile.slots === 24` (`12 + 12`), `roomKit`,
 *   and frozen 10-field `frontageSpec` on all 5 required sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c1_prem_bridgehead_stone_general_shop';
export const entryId = id;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const VS = VOXEL_SIZE;
const DIM_X = 212; // 13.25m
const DIM_Y = 166; // 10.375m
const DIM_Z = 153; // 9.5625m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const FRONT_DOOR_NODE = 'shop_oak_front_door';
const SIGNBOARD_NODE = 'shop_balance_signboard';
const ROOF_VANE_NODE = 'shop_roof_vane';

export const facadePlan = Object.freeze({
  a: 18,
  b: 194,
  c: 16,
  d: 128,
  grade: 10,
  plate: 108,
});

const WING_X1 = 106;
const MAIN_Z1 = 96;
const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 62; // 3.875m
const PLATE_Y = facadePlan.plate; // 108 -> 6.75m

// Occupied bounds: x = 0..211 (cx = 106), y = 0..165, z = 0..152 (cz = 76.5)
const NOMINAL_CX = 106;
const NOMINAL_CZ = 76.5;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const toWorldX = (x, cx = NOMINAL_CX) => r4((x - cx) * VS);
const toWorldY = (y) => r4(y * VS);
const toWorldZ = (z, cz = NOMINAL_CZ) => r4((z - cz) * VS);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 13.25,
  depthM: 9.5625,
  storeyHeightsM: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VS),
    r3((PLATE_Y - FLOOR2_Y) * VS),
  ]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.4375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'l_wing_corner_storefront_and_market_terrace_facade',
      planeCoordM: 4.7813,
      normal: Object.freeze([0, 0, 1]),
      spanM: 13.25,
      flushFace: false,
      cornerType: 'bluestone_quoin_and_jetty_timber',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'alley_loading_door_and_chimney_facade',
      planeCoordM: -4.7813,
      normal: Object.freeze([0, 0, -1]),
      spanM: 13.25,
      flushFace: false,
      cornerType: 'bluestone_quoin_and_jetty_timber',
    }),
    Object.freeze({
      side: 'left',
      kind: 'bridgehead_dual_street_display_facade',
      planeCoordM: -6.625,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.5625,
      flushFace: false,
      cornerType: 'bluestone_quoin_and_jetty_timber',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_bluestone_and_half_timber_gable_facade',
      planeCoordM: 6.625,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.5625,
      flushFace: false,
      cornerType: 'bluestone_quoin_and_jetty_timber',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_corner_shop_door',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r3(28 * VS),
      clearHeightM: r3(44 * VS),
      localPos: Object.freeze([toWorldX(132), toWorldY(FLOOR1_Y), toWorldZ(MAIN_Z1)]),
    }),
    Object.freeze({
      socketId: 'sock_bridgehead_shop_entry',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r3(28 * VS),
      clearHeightM: r3(44 * VS),
      localPos: Object.freeze([toWorldX(132), toWorldY(FLOOR1_Y), toWorldZ(MAIN_Z1)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-6.625, -4.7813]),
    Object.freeze([6.625, -4.7813]),
    Object.freeze([6.625, 4.7813]),
    Object.freeze([-6.625, 4.7813]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'bridgehead_bluestone_plinth' }),
    Object.freeze({ zone: 'lower_wall', materialKey: MAT_ASHLAR, surfaceKit: 'dressed_bluestone_damp_moss' }),
    Object.freeze({ zone: 'upper_wall', materialKey: MAT_PLASTER, surfaceKit: 'morningstar_warm_plaster_half_timber' }),
    Object.freeze({ zone: 'frame', materialKey: MAT_TIMBER, surfaceKit: 'dark_oak_jetty_beams' }),
    Object.freeze({ zone: 'roof', materialKey: MAT_TILE, surfaceKit: 'steep_blue_slate_gable' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_balance_signboard', kind: 'hanging_sign', side: 'front', localPos: Object.freeze([toWorldX(WING_X1 + 17), toWorldY(82), toWorldZ(facadePlan.d)]) }),
    Object.freeze({ id: 'fix_roof_vane', kind: 'weathervane', side: 'roof', localPos: Object.freeze([toWorldX(62), toWorldY(152), toWorldZ(facadePlan.d + 4)]) }),
    Object.freeze({ id: 'fix_corner_lantern', kind: 'wall_lantern', side: 'front', localPos: Object.freeze([toWorldX(WING_X1 + 4), toWorldY(62), toWorldZ(facadePlan.d + 4)]) }),
    Object.freeze({ id: 'fix_portal_lantern_l', kind: 'wall_lantern', side: 'front', localPos: Object.freeze([toWorldX(114), toWorldY(52), toWorldZ(MAIN_Z1 + 5)]) }),
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  culture: 'kingdom_morningstar',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: Object.freeze([0, 1]),
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VS),
    r3((PLATE_Y - FLOOR2_Y) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_shop_sales_hall',
      name: '一楼青石百货营业正厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      boundsVoxels: Object.freeze({ x0: 24, x1: 188, y0: 11, y1: 59, z0: 22, z1: 90 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_corner_display_alcove',
      name: '一楼转角橱窗展陈翼厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      boundsVoxels: Object.freeze({ x0: 24, x1: 100, y0: 11, y1: 59, z0: 91, z1: 122 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_merchant_quarters',
      name: '二楼掌柜账房与起居厅',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      boundsVoxels: Object.freeze({ x0: 24, x1: 188, y0: 63, y1: 107, z0: 22, z1: 90 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_wing_storeroom',
      name: '二楼西翼干货储备仓',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      boundsVoxels: Object.freeze({ x0: 24, x1: 100, y0: 63, y1: 107, z0: 91, z1: 122 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 164, x1: 186, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 30, z1: 84 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_corner_shop_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(28 * VS),
      clearHeightMeters: r3(44 * VS),
      boundsVoxels: Object.freeze({ x0: 118, x1: 145, y0: 11, y1: 54, z0: 90, z1: 102 }),
    }),
    Object.freeze({
      id: 'rear_alley_loading_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VS),
      clearHeightMeters: r3(42 * VS),
      boundsVoxels: Object.freeze({ x0: 146, x1: 169, y0: 11, y1: 52, z0: 12, z1: 22 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_shop_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 44, x1: 62, y0: 11, y1: 36, z0: 16, z1: 30 }),
      boundsVoxels: Object.freeze({ x0: 50, x1: 56, y0: 16, y1: 162, z0: 14, z1: 20 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '桥头青石临街百货铺',
  nameZh: '桥头青石临街百货铺',
  nameEn: 'Bridgehead Stone General Shop',
  lore: '坐落于晨星王都石拱桥头的L翼转角青石半木百货商铺，外立面砌筑交错隅石与内凹十字棂玻璃橱窗，檐下张设红白条纹遮阳布棚与锻铁天平悬招，门侧紧贴墙根摆放杂货木箱与盐桶。',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  category: 'building',
  premisesCategory: 'street_general_shop',
  polityId: 'kingdom_morningstar',
  stories: 2,
  floors: 2,
  footprintW: 13.25,
  footprintD: 9.5625,
  wallHeightM: 10.375,
  roofStyle: 'intersecting_gable',
  massingTopology: 'L_wing',
  wingSide: 'left',
  signatureFeature: 'forged_iron_balance_scale_sign_and_striped_awning',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: FRONT_DOOR_NODE,
    node: FRONT_DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toWorldX(118), toWorldY(FLOOR1_Y + 1), toWorldZ(MAIN_Z1 - 5)]),
    amplitude: 1.55,
    speed: 1.8,
  }),
  Object.freeze({
    id: SIGNBOARD_NODE,
    node: SIGNBOARD_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toWorldX(WING_X1 + 17.5), toWorldY(82), toWorldZ(facadePlan.d + 0.5)]),
    amplitude: 0.14,
    speed: 1.6,
  }),
  Object.freeze({
    id: ROOF_VANE_NODE,
    node: ROOF_VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toWorldX(62.5), toWorldY(152), toWorldZ(facadePlan.d + 4.5)]),
    speed: 0.4,
  }),
]);

// Reconciled 7-socket union (`la09` 2 sockets + `p3b` 5 sockets) with strict AtomicSpec part symmetry
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_bridgehead_shop_entry',
    role: 'enter_general_shop',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(132), y: 0, z: toWorldZ(134) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(132), y: toWorldY(FLOOR1_Y), z: toWorldZ(MAIN_Z1) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(132), y: 0, z: toWorldZ(140) }) }),
  }),
  Object.freeze({
    id: 'sock_bridgehead_shop_counter',
    role: 'trade_general_goods',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(64), y: toWorldY(FLOOR1_Y), z: toWorldZ(62) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(64), y: toWorldY(FLOOR1_Y + 14), z: toWorldZ(52) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(64), y: toWorldY(FLOOR1_Y), z: toWorldZ(68) }) }),
  }),
  Object.freeze({
    id: 'sock_main_corner_shop_door',
    kind: 'portal',
    part: FRONT_DOOR_NODE,
    position: Object.freeze({ x: toWorldX(132), y: toWorldY(FLOOR1_Y), z: toWorldZ(MAIN_Z1) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(132), y: toWorldY(FLOOR1_Y), z: toWorldZ(MAIN_Z1 + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(132), y: toWorldY(FLOOR1_Y), z: toWorldZ(MAIN_Z1) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(132), y: toWorldY(FLOOR1_Y), z: toWorldZ(MAIN_Z1 - 12) }) }),
    facingDeg: 180,
  }),
  Object.freeze({
    id: 'sock_balance_signboard',
    kind: 'control',
    part: SIGNBOARD_NODE,
    position: Object.freeze({ x: toWorldX(WING_X1 + 17), y: toWorldY(FLOOR1_Y), z: toWorldZ(facadePlan.d) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(WING_X1 + 17), y: toWorldY(FLOOR1_Y), z: toWorldZ(facadePlan.d + 10) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(WING_X1 + 17), y: toWorldY(FLOOR1_Y), z: toWorldZ(facadePlan.d) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(WING_X1 + 17), y: toWorldY(FLOOR1_Y), z: toWorldZ(facadePlan.d + 14) }) }),
    facingDeg: 180,
  }),
  Object.freeze({
    id: 'sock_shop_sales_counter',
    kind: 'counter',
    position: Object.freeze({ x: toWorldX(92), y: toWorldY(FLOOR1_Y), z: toWorldZ(62) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(104), y: toWorldY(FLOOR1_Y), z: toWorldZ(66) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(92), y: toWorldY(FLOOR1_Y), z: toWorldZ(62) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(108), y: toWorldY(FLOOR1_Y), z: toWorldZ(70) }) }),
    facingDeg: 270,
  }),
  Object.freeze({
    id: 'sock_ground_shelf_storage',
    kind: 'storage',
    position: Object.freeze({ x: toWorldX(78), y: toWorldY(FLOOR1_Y), z: toWorldZ(32) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(78), y: toWorldY(FLOOR1_Y), z: toWorldZ(42) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(78), y: toWorldY(FLOOR1_Y), z: toWorldZ(32) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(78), y: toWorldY(FLOOR1_Y), z: toWorldZ(46) }) }),
    facingDeg: 0,
  }),
  Object.freeze({
    id: 'sock_upper_wing_storeroom',
    kind: 'storage',
    position: Object.freeze({ x: toWorldX(48), y: toWorldY(FLOOR2_Y), z: toWorldZ(106) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(62), y: toWorldY(FLOOR2_Y), z: toWorldZ(106) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(48), y: toWorldY(FLOOR2_Y), z: toWorldZ(106) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(66), y: toWorldY(FLOOR2_Y), z: toWorldZ(102) }) }),
    facingDeg: 270,
  }),
]);

// Total storage slots = 12 (`ground_shelf_storage`) + 12 (`upper_wing_storeroom`) = 24
export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'bridgehead_stone_general_shop',
  placement: 'floor',
  stories: 2,
  floors: 2,
  footprintM: Object.freeze([13.25, 9.5625]),
  heightM: 10.375,
  storageProfile: Object.freeze({
    kind: 'general_shop_inventory',
    slots: 24,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bridgehead_shop_door',
      kind: 'door',
      socket: 'sock_bridgehead_shop_entry',
      at: Object.freeze([toWorldX(132), toWorldY(FLOOR1_Y), toWorldZ(MAIN_Z1)]),
    }),
    Object.freeze({
      id: 'bridgehead_shop_counter',
      kind: 'counter',
      socket: 'sock_bridgehead_shop_counter',
      at: Object.freeze([toWorldX(64), toWorldY(FLOOR1_Y + 14), toWorldZ(52)]),
    }),
    Object.freeze({
      id: 'main_corner_shop_portal',
      kind: 'door',
      node: FRONT_DOOR_NODE,
      socket: 'sock_main_corner_shop_door',
      at: Object.freeze([toWorldX(132), toWorldY(FLOOR1_Y + 20), toWorldZ(MAIN_Z1)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'balance_signboard_lantern',
      kind: 'control',
      node: SIGNBOARD_NODE,
      socket: 'sock_balance_signboard',
      at: Object.freeze([toWorldX(WING_X1 + 17.5), toWorldY(70), toWorldZ(facadePlan.d)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'shop_sales_counter',
      kind: 'counter',
      socket: 'sock_shop_sales_counter',
      at: Object.freeze([toWorldX(92), toWorldY(FLOOR1_Y + 14), toWorldZ(62)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'ground_shelf_storage',
      kind: 'storage',
      socket: 'sock_ground_shelf_storage',
      accepts: Object.freeze(['spice_jar', 'salt_pouch', 'candle_pack', 'rope_coil']),
      slots: 12,
      at: Object.freeze([toWorldX(78), toWorldY(FLOOR1_Y + 14), toWorldZ(26)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'upper_wing_storeroom',
      kind: 'storage',
      socket: 'sock_upper_wing_storeroom',
      accepts: Object.freeze(['trade_crate', 'linen_bolt', 'grain_sack', 'wine_cask']),
      slots: 12,
      at: Object.freeze([toWorldX(42), toWorldY(FLOOR2_Y + 10), toWorldZ(104)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return {
    minVX,
    minVY,
    minVZ,
    maxVX,
    maxVY,
    maxVZ,
    cx: (minVX + maxVX + 1) * 0.5,
    cz: (minVZ + maxVZ + 1) * 0.5,
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_ASHLAR) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function orthoPaint(kind, hex, plane, opts = {}) {
  const step = opts.step ?? 2;
  const qNorm = opts.quantizeNormal ?? 4;
  const fn = paint(kind, hex, { plane, ...opts });
  return (x, y, z) => {
    const qx = plane === 'zy' ? Math.floor(x / qNorm) * qNorm : Math.floor(x / step) * step;
    const qy = plane === 'xz' ? Math.floor(y / qNorm) * qNorm : Math.floor(y / step) * step;
    const qz = plane === 'xy' ? Math.floor(z / qNorm) * qNorm : Math.floor(z / step) * step;
    return fn(qx, qy, qz);
  };
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
        Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
      );
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
}

function addWallLantern(g, cx, topY, cz, bronze, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, MAT_IRON);
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, bronze, MAT_BRASS);
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, glow, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, iron, MAT_IRON);
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, bronze, MAT_BRASS);
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, bronze, MAT_BRASS);
}

// Recessed cross-mullion 1F shopfront display window (glass strictly in air at d = -3.0 with +0.5 center offset!)
function addShopfrontDisplayWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  // 1. Bluestone jambs, sill, corbels & molded lintel FIRST
  stamp(u0 - 3, vBase, -2, u0 - 1, v1, 2, P.quoinLight, MAT_ASHLAR);
  stamp(u1 + 1, vBase, -2, u1 + 3, v1, 2, P.quoinLight, MAT_ASHLAR);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.quoinLight, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 5, 1, u0 - 1, vBase - 3, 2, P.bluestoneDarkFlat, MAT_ASHLAR);
  stamp(u1 + 1, vBase - 5, 1, u1 + 3, vBase - 3, 2, P.bluestoneDarkFlat, MAT_ASHLAR);
  stamp(uCenter - 1, vBase - 5, 1, uCenter + 1, vBase - 3, 2, P.bluestoneDarkFlat, MAT_ASHLAR);
  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 2, 3, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0 - 3, v1 + 3, 1, u1 + 3, v1 + 4, 2, P.quoinLight, MAT_ASHLAR);
  stamp(uCenter - 2, v1 + 1, 2, uCenter + 2, v1 + 4, 4, P.quoinAccent, MAT_ASHLAR);

  // 2. Carve unobstructed reveal cavity strictly AFTER outer frame (d = -6..+2)
  const c0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]), Math.min(c0[1], c1[1]), Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]), Math.max(c0[1], c1[1]), Math.max(c0[2], c1[2])
  );

  // 3. Recessed warm display glow at d = -5 (behind glass at d = -3.0!)
  stamp(u0 + 1, vBase + 1, -5, u1 - 1, v1 - 1, -5, P.windowGlow, MAT_LAMP);

  // 4. Exterior dark-oak cross-mullions at d = -1..0 (strictly proud of glass at d = -3.0!)
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(u0, vBase, -1, u0 + 1, v1, 0, P.timberDarkFlat, MAT_TIMBER);
  stamp(u1 - 1, vBase, -1, u1, v1, 0, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, vBase, -1, u1, vBase + 1, 0, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, v1 - 1, -1, u1, v1, 0, P.timberDarkFlat, MAT_TIMBER);
  stamp(uCenter - 1, vBase, -1, uCenter + 1, v1, 0, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, vMid - 1, -1, u1, vMid + 1, 0, P.timberDarkFlat, MAT_TIMBER);
  if (halfW >= 12) {
    const q = Math.round(halfW * 0.5);
    stamp(uCenter - q, vBase, -1, uCenter - q, v1, 0, P.timberDarkFlat, MAT_TIMBER);
    stamp(uCenter + q, vBase, -1, uCenter + q, v1, 0, P.timberDarkFlat, MAT_TIMBER);
  }

  // Display goods silhouettes inside behind glass at d = -4
  stamp(u0 + 3, vBase + 1, -4, u0 + 6, vBase + 4, -4, P.goodsCrimson, MAT_FABRIC);
  stamp(u1 - 6, vBase + 1, -4, u1 - 3, vBase + 5, -4, P.goodsCobalt, MAT_FABRIC);

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + height * 0.5 + 0.5,
    d: -3.0,
    size: [r3((halfW * 2 - 2) * VS), r3((height - 2) * VS)],
    tint: 0xebe0b0,
  });
}

// 2F half-timber casement window with shutters & flower box (foliage strictly <= vBase - 1!)
function addUpperCasementWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  // 1. Oak surround & sill FIRST
  stamp(u0 - 2, vBase, -2, u0 - 1, v1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u1 + 1, vBase, -2, u1 + 2, v1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.timberLightFlat, MAT_TIMBER);

  // 2. Carve unobstructed reveal cavity strictly AFTER outer frame (d = -6..+2)
  const c0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]), Math.min(c0[1], c1[1]), Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]), Math.max(c0[1], c1[1]), Math.max(c0[2], c1[2])
  );

  // 3. Warm backlit casement glow at d = -5 & exterior mullions at d = -1..0
  stamp(u0 + 1, vBase + 1, -5, u1 - 1, v1 - 1, -5, P.windowGlow, MAT_LAMP);
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(uCenter, vBase, -1, uCenter, v1, 0, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, vMid, -1, u1, vMid, 0, P.timberDarkFlat, MAT_TIMBER);

  // 4. Timber flower box with foliage strictly <= vBase - 1 (never occluding glass!)
  stamp(u0 - 2, vBase - 5, 1, u1 + 2, vBase - 3, 4, P.terracottaFlat, MAT_TILE);
  stamp(u0 - 1, vBase - 2, 2, u1 + 1, vBase - 1, 4, P.foliageA, MAT_FOLIAGE);
  stamp(uCenter - 2, vBase - 1, 3, uCenter - 1, vBase - 1, 4, P.awningRed, MAT_FOLIAGE);
  stamp(uCenter + 1, vBase - 1, 3, uCenter + 2, vBase - 1, 4, P.brass, MAT_FOLIAGE);

  // 5. Flanking louvered timber shutters with iron hinges
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark, MAT_TIMBER);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterGreen, MAT_TIMBER);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterGreen, MAT_TIMBER);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterGreen, MAT_TIMBER);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterGreen, MAT_TIMBER);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterGreen, MAT_TIMBER);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.iron, MAT_METAL);
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.iron, MAT_METAL);
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + height * 0.5 + 0.5,
    d: -3.0,
    size: [r3((halfW * 2 - 2) * VS), r3((height - 2) * VS)],
    tint: 0xebe09c,
  });
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 8 : 5;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, longCourse ? 3 : 2, longCourse ? P.quoinLight : P.quoinMid, MAT_ASHLAR);
  }
}

function addHalfTimberBand(stamp, u0, u1, y0, y1, studStep, P) {
  const yMid = Math.round((y0 + y1) * 0.5);
  stamp(u0, y0, 1, u1, y0 + 2, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, yMid - 1, 1, u1, yMid + 1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, y1 - 2, 1, u1, y1, 2, P.timberDarkFlat, MAT_TIMBER);

  const studs = [];
  for (let u = u0 + 2; u <= u1 - 2; u += studStep) {
    studs.push(u);
    stamp(u - 1, y0, 1, u + 1, y1, 2, P.timberDarkFlat, MAT_TIMBER);
  }
  if (studs[studs.length - 1] < u1 - 5) {
    stamp(u1 - 2, y0, 1, u1, y1, 2, P.timberDarkFlat, MAT_TIMBER);
  }
  for (let idx = 0; idx < studs.length - 1; idx += 1) {
    const sa = studs[idx];
    const sb = studs[idx + 1];
    const span = sb - sa;
    if (span < 8) continue;
    const diagH = yMid - y0 - 2;
    const steps = Math.min(span - 2, diagH);
    const dir = idx % 2 === 0 ? 1 : -1;
    for (let s = 0; s <= steps; s += 2) {
      const su = dir > 0 ? sa + 1 + Math.round((s / steps) * (span - 3)) : sb - 1 - Math.round((s / steps) * (span - 3));
      const sv = y0 + 2 + Math.round((s / steps) * (diagH - 2));
      stamp(Math.max(u0, su - 1), sv, 1, Math.min(u1, su + 1), Math.min(yMid, sv + 1), 2, P.timberDarkFlat, MAT_TIMBER);
    }
  }
}

function addJettyCornice(stamp, u0, u1, y, P) {
  stamp(u0, y, 1, u1, y + 1, 2, P.quoinLight, MAT_ASHLAR);
  stamp(u0, y + 2, 1, u1, y + 4, 3, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, y + 5, 1, u1, y + 5, 2, P.timberLightFlat, MAT_TIMBER);
  for (let u = u0 + 3; u <= u1 - 3; u += 7) {
    stamp(u - 1, y - 3, 1, u + 1, y + 1, 3, P.timberDarkFlat, MAT_TIMBER);
    stamp(u, y - 4, 1, u, y - 2, 2, P.timberLightFlat, MAT_TIMBER);
  }
}

function addBlindStoneArch(stamp, uCenter, vBase, halfW, height, P) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, P.quoinLight, MAT_ASHLAR);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, P.quoinLight, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 2, 1, u1 + 3, vBase - 1, 3, P.quoinLight, MAT_ASHLAR);
  for (let v = vBase + 4; v <= v1 - 4; v += 6) {
    stamp(u0, v, 1, u1, v + 1, 2, P.bluestoneDarkFlat, MAT_ASHLAR);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 2, vm - 2, 1, uCenter + 2, vm + 2, 3, P.quoinAccent, MAT_ASHLAR);
  stamp(uCenter - 1, vm - 1, 3, uCenter + 1, vm + 1, 4, P.brass, MAT_BRASS);
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 3,
      stone: P.quoinLight,
      joint: P.mortarJoint,
      key: P.quoinAccent,
    });
  }
}

function addTradeCrate(g, x0, baseY, z0, w, h, d, P) {
  clampBox(g, x0, baseY, z0, x0 + w, baseY + h, z0 + d, P.crateWood, MAT_TIMBER);
  clampBox(g, x0, baseY, z0, x0 + w, baseY + 1, z0 + d, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, x0, baseY + h - 1, z0, x0 + w, baseY + h, z0 + d, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, x0, baseY, z0, x0 + 1, baseY + h, z0 + 1, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, x0 + w - 1, baseY, z0, x0 + w, baseY + h, z0 + 1, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, x0, baseY, z0 + d - 1, x0 + 1, baseY + h, z0 + d, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, x0 + w - 1, baseY, z0 + d - 1, x0 + w, baseY + h, z0 + d, P.timberDarkFlat, MAT_TIMBER);
}

function addSaltBarrel(g, cx, baseY, cz, r, h, P) {
  clampBox(g, cx - r, baseY, cz - r, cx + r, baseY + h, cz + r, P.barrelWood, MAT_TIMBER);
  for (const dx of [-r, r]) {
    for (const dz of [-r, r]) {
      g.clearBox(cx + dx, baseY, cz + dz, cx + dx, baseY + h, cz + dz);
    }
  }
  clampBox(g, cx - r, baseY + 2, cz - r + 1, cx + r, baseY + 3, cz + r - 1, P.iron, MAT_IRON);
  clampBox(g, cx - r + 1, baseY + 2, cz - r, cx + r - 1, baseY + 3, cz + r, P.iron, MAT_IRON);
  clampBox(g, cx - r, baseY + h - 3, cz - r + 1, cx + r, baseY + h - 2, cz + r - 1, P.iron, MAT_IRON);
  clampBox(g, cx - r + 1, baseY + h - 3, cz - r, cx + r - 1, baseY + h - 2, cz + r, P.iron, MAT_IRON);
  clampBox(g, cx - r + 2, baseY + h, cz - r + 2, cx + r - 2, baseY + h + 1, cz + r - 2, P.awningCream, MAT_STONE);
}

// Separable canonical-material kinetic subgrids (zero matte_voxel!)
function buildOakFrontDoorSubGrid(P) {
  const sg = new VoxelCraftGrid(3, 38, 14, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 2, 37, 13, P.timberDarkFlat, MAT_TIMBER);
  sg.box(0, 2, 2, 2, 35, 11, P.timberLightFlat, MAT_TIMBER);
  sg.box(0, 8, 0, 2, 10, 13, P.iron, MAT_IRON);
  sg.box(0, 27, 0, 2, 29, 13, P.iron, MAT_IRON);
  sg.box(2, 17, 10, 2, 20, 11, P.brass, MAT_BRASS);
  return sg;
}

function buildBalanceSignboardSubGrid(P) {
  const sg = new VoxelCraftGrid(21, 22, 5, { voxelSizeMeters: VS });
  // Twin iron suspension chains (y = 17..21)
  sg.box(3, 17, 2, 3, 21, 2, P.iron, MAT_IRON);
  sg.box(17, 17, 2, 17, 21, 2, P.iron, MAT_IRON);
  // Carved oak & forged-iron signboard frame (x = 0..20, y = 0..16, z = 1..3)
  sg.box(0, 0, 1, 20, 16, 3, P.iron, MAT_IRON);
  sg.box(2, 2, 2, 18, 14, 2, P.timberDarkFlat, MAT_TIMBER);
  // Sculpted 3D Brass Balance-Scale Emblem proud on both faces
  const scx = 10;
  sg.box(scx - 3, 3, 0, scx + 3, 4, 4, P.brass, MAT_BRASS);
  sg.box(scx, 4, 0, scx, 13, 4, P.brass, MAT_BRASS);
  sg.box(scx - 6, 12, 0, scx + 6, 12, 4, P.brassBright, MAT_BRASS);
  for (const dir of [-1, 1]) {
    const px = scx + dir * 5;
    sg.box(px, 8, 0, px, 11, 4, P.ironHighlight, MAT_METAL);
    sg.box(px - 2, 6, 0, px + 2, 7, 4, P.brassBright, MAT_BRASS);
  }
  return sg;
}

function buildRoofVaneSubGrid(P) {
  const sg = new VoxelCraftGrid(13, 14, 3, { voxelSizeMeters: VS });
  sg.box(6, 0, 1, 6, 13, 1, P.iron, MAT_IRON);
  sg.box(0, 9, 1, 12, 10, 1, P.brassBright, MAT_BRASS);
  sg.box(5, 12, 0, 7, 13, 2, P.brass, MAT_BRASS);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, pivotWorld, voxelOffset, occ, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    groundOffsetY: 0,
  });
  const [ox, oy, oz] = voxelOffset;
  const shiftX = (ox + subOcc.cx - occ.cx) * VS;
  const shiftY = (oy + subOcc.minVY - occ.minVY) * VS;
  const shiftZ = (oz + subOcc.cz - occ.cz) * VS;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += shiftX;
      pos[i + 1] += shiftY;
      pos[i + 2] += shiftZ;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x = r4(buf.bounds.min.x + shiftX);
      buf.bounds.min.y = r4(buf.bounds.min.y + shiftY);
      buf.bounds.min.z = r4(buf.bounds.min.z + shiftZ);
      buf.bounds.max.x = r4(buf.bounds.max.x + shiftX);
      buf.bounds.max.y = r4(buf.bounds.max.y + shiftY);
      buf.bounds.max.z = r4(buf.bounds.max.z + shiftZ);
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D?.buffers ?? [],
    bounds: subHandle.bounds,
    children: subHandle.object3D?.children ?? [],
    userData: { kineticNode: nodeName, pivot: pivotWorld },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  handle.object3D.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    for (const ch of (this.children || [])) {
      if (ch?.name === name) return ch;
    }
    return null;
  };
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveId = typeof idArg === 'string' && idArg.trim() ? idArg : entryId;
  const effectiveCtx = typeof idArg === 'object' && idArg !== null ? idArg : (ctx || {});
  const lod = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? 0;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  const { a, b, c, d, grade, plate } = facadePlan;

  const blueXYBase = orthoPaint('ashlar', 0x677585, 'xy', { courseH: 6, blockW: 12, step: 2 });
  const blueZYBase = orthoPaint('ashlar', 0x677585, 'zy', { courseH: 6, blockW: 12, step: 2 });
  const weatherBlue = (fn) => (x, y, z) => {
    const col = fn(x, y, z);
    if (y <= grade + 8) {
      const t = Math.max(0, 1 - (y - grade) / 8);
      return shadeColorHex(col, 1 - 0.14 * t);
    }
    if (y >= FLOOR2_Y - 5) return shadeColorHex(col, 0.9);
    return col;
  };
  const plasterXYBase = orthoPaint('plaster', 0xe6decb, 'xy', { variance: 0.06, step: 2 });
  const plasterZYBase = orthoPaint('plaster', 0xe6decb, 'zy', { variance: 0.06, step: 2 });
  const weatherPlaster = (fn) => (x, y, z) => {
    const col = fn(x, y, z);
    if (y >= plate - 7) {
      const t = Math.min(1, (y - (plate - 7)) / 7);
      return shadeColorHex(col, 1 - 0.12 * t);
    }
    return col;
  };

  const P = {
    plinthDarkXZ: orthoPaint('ashlar', 0x454d56, 'xz', { blockW: 10, blockD: 10, step: 2 }),
    plinthStoneXZ: orthoPaint('ashlar', 0x5c6672, 'xz', { blockW: 10, blockD: 10, step: 2 }),
    plinthStoneXY: orthoPaint('ashlar', 0x5c6672, 'xy', { courseH: 6, blockW: 12, step: 2 }),
    plinthStoneZY: orthoPaint('ashlar', 0x5c6672, 'zy', { courseH: 6, blockW: 12, step: 2 }),
    cobbleApron: orthoPaint('ashlar', 0x7a818a, 'xz', { blockW: 8, blockD: 8, step: 2 }),
    bluestoneWallXY: weatherBlue(blueXYBase),
    bluestoneWallZY: weatherBlue(blueZYBase),
    bluestoneDarkFlat: 0x4d5866,
    quoinLight: 0x9aa5b1,
    quoinMid: 0x828e9c,
    quoinAccent: 0xb7c0c8,
    mortarJoint: 0x414a54,
    plasterWarmXY: weatherPlaster(plasterXYBase),
    plasterWarmZY: weatherPlaster(plasterZYBase),
    timberDarkFlat: 0x463020,
    timberLightFlat: 0x7b5535,
    timberPlankXZ: orthoPaint('timber', 0x966c44, 'xz', { step: 2 }),
    crateWood: orthoPaint('timber', 0xb08451, 'xy', { step: 2 }),
    barrelWood: 0x6b472b,
    slateRoof: orthoPaint('tile', 0x3f4a59, 'xz', { courseH: 4, blockW: 8, step: 2 }),
    slateRoofAlt: orthoPaint('tile', 0x515f71, 'xz', { courseH: 4, blockW: 8, step: 2 }),
    slateRidge: 0x2c3440,
    shutterGreen: 0x2d5e49,
    shutterDark: 0x1e4031,
    awningRed: 0xa8292f, // RGB <= 0xf0
    awningCream: 0xe6dfd0, // RGB <= 0xf0 (230,223,208)
    terracottaFlat: 0xb8593c,
    iron: 0x2d333b,
    ironHighlight: 0x4b5460,
    brass: 0xcfa044,
    brassBright: 0xe0b656,
    windowGlow: 0xffda86,
    lanternGlow: 0xffe6a3,
    hearthGlow: 0xff6e2c,
    foliageA: 0x3b7039,
    goodsCrimson: 0xa63434,
    goodsCobalt: 0x345c8a,
    goodsOchre: 0xd49c3d,
    goodsEmerald: 0x397856,
    parchment: 0xe4d5b0,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED BLUESTONE BRIDGEHEAD PLINTH & COBBLE MARKET APRON (y = 0..10)
  // =========================================================================
  clampBox(g, 0, 0, 0, 211, 2, 152, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, 4, 2, 6, 207, 5, 146, P.cobbleApron, MAT_ASHLAR);
  clampBox(g, a - 4, 0, c - 4, b + 4, grade, MAIN_Z1 + 4, P.plinthStoneXZ, MAT_STONE);
  clampBox(g, a - 4, 0, MAIN_Z1, WING_X1 + 4, grade, d + 4, P.plinthStoneXZ, MAT_STONE);
  clampBox(g, WING_X1 + 1, 0, MAIN_Z1 + 1, b + 2, grade, 128, P.cobbleApron, MAT_ASHLAR);
  clampBox(g, WING_X1 + 4, 0, 129, b - 2, 7, 136, P.plinthStoneXZ, MAT_STONE);
  clampBox(g, WING_X1 + 6, 0, 137, b - 4, 4, 144, P.cobbleApron, MAT_ASHLAR);
  clampBox(g, 34, 0, 129, 92, 7, 135, P.plinthStoneXZ, MAT_STONE);
  clampBox(g, 36, 0, 136, 90, 4, 142, P.cobbleApron, MAT_ASHLAR);

  for (const [bx, bz] of [[10, 144], [102, 144], [198, 144], [10, 12], [200, 12]]) {
    clampBox(g, bx - 2, 2, bz - 2, bx + 2, 11, bz + 2, P.quoinMid, MAT_ASHLAR);
    clampBox(g, bx - 1, 12, bz - 1, bx + 1, 13, bz + 1, P.quoinLight, MAT_ASHLAR);
  }

  for (const ax of [42, 82, 132, 172]) {
    g.clearBox(ax - 5, 2, c - 4, ax + 5, 7, c);
    clampBox(g, ax - 6, 7, c - 4, ax + 6, 8, c, P.quoinLight, MAT_ASHLAR);
    clampBox(g, ax, 2, c - 3, ax, 7, c - 3, P.iron, MAT_IRON);
  }
  for (const az of [38, 72, 108]) {
    g.clearBox(a - 4, 2, az - 5, a, 7, az + 5);
    clampBox(g, a - 4, 7, az - 6, a, 8, az + 6, P.quoinLight, MAT_ASHLAR);
    clampBox(g, a - 3, 2, az, a - 3, 7, az, P.iron, MAT_IRON);
  }

  // =========================================================================
  // 2. L-WING TWO-STORY SHELL: 1F BLUESTONE + 2F HALF-TIMBER PLASTER
  // =========================================================================
  clampBox(g, a, grade, c, b, FLOOR2_Y - 1, c + 6, P.bluestoneWallXY, MAT_ASHLAR);
  clampBox(g, a, grade, MAIN_Z1 - 6, b, FLOOR2_Y - 1, MAIN_Z1, P.bluestoneWallXY, MAT_ASHLAR);
  clampBox(g, a, grade, d - 6, WING_X1, FLOOR2_Y - 1, d, P.bluestoneWallXY, MAT_ASHLAR);
  clampBox(g, a, grade, c, a + 6, FLOOR2_Y - 1, d, P.bluestoneWallZY, MAT_ASHLAR);
  clampBox(g, b - 6, grade, c, b, FLOOR2_Y - 1, MAIN_Z1, P.bluestoneWallZY, MAT_ASHLAR);
  clampBox(g, WING_X1 - 6, grade, MAIN_Z1, WING_X1, FLOOR2_Y - 1, d, P.bluestoneWallZY, MAT_ASHLAR);

  clampBox(g, a, FLOOR2_Y, c, b, plate, c + 6, P.plasterWarmXY, MAT_PLASTER);
  clampBox(g, a, FLOOR2_Y, MAIN_Z1 - 6, b, plate, MAIN_Z1, P.plasterWarmXY, MAT_PLASTER);
  clampBox(g, a, FLOOR2_Y, d - 6, WING_X1, plate, d, P.plasterWarmXY, MAT_PLASTER);
  clampBox(g, a, FLOOR2_Y, c, a + 6, plate, d, P.plasterWarmZY, MAT_PLASTER);
  clampBox(g, b - 6, FLOOR2_Y, c, b, plate, MAIN_Z1, P.plasterWarmZY, MAT_PLASTER);
  clampBox(g, WING_X1 - 6, FLOOR2_Y, MAIN_Z1, WING_X1, plate, d, P.plasterWarmZY, MAT_PLASTER);

  // Carve walkable 1F & 2F L-wing interiors
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, MAIN_Z1 - 6);
  g.clearBox(a + 6, grade + 1, MAIN_Z1 - 6, WING_X1 - 6, FLOOR2_Y - 3, d - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, MAIN_Z1 - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, MAIN_Z1 - 6, WING_X1 - 6, plate - 1, d - 6);

  // 1F Floor finish
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      if (x > WING_X1 - 6 && z > MAIN_Z1 - 6) continue;
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      const xMax = z > MAIN_Z1 - 6 ? WING_X1 - 6 : b - 6;
      const zMax = x > WING_X1 - 6 ? MAIN_Z1 - 6 : d - 6;
      clampBox(g, x, grade, z, Math.min(xMax, x + 7), grade, Math.min(zMax, z + 7), alt ? P.cobbleApron : P.timberPlankXZ, alt ? MAT_ASHLAR : MAT_TIMBER);
    }
  }

  // 2F Structural oak floor slab & beams
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, MAIN_Z1 - 6, P.timberPlankXZ, MAT_TIMBER);
  clampBox(g, a + 6, FLOOR2_Y - 2, MAIN_Z1 - 6, WING_X1 - 6, FLOOR2_Y, d - 6, P.timberPlankXZ, MAT_TIMBER);
  for (let bx = a + 18; bx <= b - 18; bx += 22) {
    const zEnd = bx <= WING_X1 - 6 ? d - 6 : MAIN_Z1 - 6;
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, zEnd, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, zEnd, P.timberDarkFlat, MAT_TIMBER);
  }
  for (const [px, pz] of [[96, 86], [96, 54], [142, 54]]) {
    clampBox(g, px - 2, grade + 1, pz - 2, px + 2, grade + 3, pz + 2, P.quoinMid, MAT_ASHLAR);
    clampBox(g, px - 1, grade + 4, pz - 1, px + 1, FLOOR2_Y - 3, pz + 1, P.timberDarkFlat, MAT_TIMBER);
  }

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF ON L-WING FACADES
  // =========================================================================
  const fFrontWing = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const fFrontMain = semanticWallFrame(g, 'front', MAIN_Z1, MAT_ASHLAR);
  const fRear = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const fLeft = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const fRightMain = semanticWallFrame(g, 'right', b, MAT_ASHLAR);
  const fRightWing = semanticWallFrame(g, 'right', WING_X1, MAT_ASHLAR);

  const segments = [
    [fFrontWing, a, WING_X1, false],
    [fFrontMain, WING_X1, b, false],
    [fRear, a, b, false],
    [fLeft, c, d, true],
    [fRightMain, c, MAIN_Z1, true],
    [fRightWing, MAIN_Z1, d, true],
  ];

  for (const [stamp, u0, u1, side] of segments) {
    stamp(u0, grade, 1, u1, grade + 3, 2, side ? P.plinthStoneZY : P.plinthStoneXY, MAT_STONE);
    stamp(u0, grade + 4, 1, u1, grade + 5, 3, P.quoinLight, MAT_ASHLAR);
    stamp(u0, 33, 1, u1, 34, 2, P.quoinMid, MAT_ASHLAR);
    addJettyCornice(stamp, u0, u1, 58, P);
    addHalfTimberBand(stamp, u0, u1, 64, 103, 12, P);
    addJettyCornice(stamp, u0, u1, 103, P);
    addCornerQuoins(stamp, u0, 1, grade + 6, 56, P);
    addCornerQuoins(stamp, u1, -1, grade + 6, 56, P);
  }

  // --- FRONT WEST L-WING ---
  for (const px of [28, 96]) {
    steppedPier(fFrontWing, { center: px, base: grade, spring: 57, half: 3, stone: P.quoinLight, trim: P.bluestoneDarkFlat });
  }
  addShopfrontDisplayWindow(g, fFrontWing, 'front', d, 62, 20, 16, 28, P, glassSpecs);
  addUpperCasementWindow(g, fFrontWing, 'front', d, 44, 72, 7, 22, P, glassSpecs);
  addUpperCasementWindow(g, fFrontWing, 'front', d, 80, 72, 7, 22, P, glassSpecs);

  // --- FRONT MAIN HALL ---
  for (const px of [112, 150, 186]) {
    steppedPier(fFrontMain, { center: px, base: grade, spring: 57, half: 3, stone: P.quoinLight, trim: P.bluestoneDarkFlat });
  }
  g.clearBox(118, grade + 1, MAIN_Z1 - 6, 145, 54, MAIN_Z1 + 5);
  archRing(fFrontMain, { center: 132, spring: 40, radius: 14, thickness: 3, depth: 5, stone: P.quoinLight, joint: P.mortarJoint, key: P.quoinAccent });
  fFrontMain(115, grade + 1, -2, 117, 54, 3, P.quoinLight, MAT_ASHLAR);
  fFrontMain(146, grade + 1, -2, 148, 54, 3, P.quoinLight, MAT_ASHLAR);
  clampBox(g, 144, grade + 1, MAIN_Z1 - 5, 145, 44, MAIN_Z1 - 1, P.timberDarkFlat, MAT_TIMBER);
  addWallLantern(g, 114, 52, MAIN_Z1 + 5, P.brass, P.iron, P.lanternGlow);
  addWallLantern(g, 149, 52, MAIN_Z1 + 5, P.brass, P.iron, P.lanternGlow);
  addShopfrontDisplayWindow(g, fFrontMain, 'front', MAIN_Z1, 169, 20, 10, 28, P, glassSpecs);
  addUpperCasementWindow(g, fFrontMain, 'front', MAIN_Z1, 132, 72, 8, 22, P, glassSpecs);
  addUpperCasementWindow(g, fFrontMain, 'front', MAIN_Z1, 169, 72, 8, 22, P, glassSpecs);

  // --- RIGHT INNER WING & MAIN WALL ---
  addShopfrontDisplayWindow(g, fRightWing, 'right', WING_X1, 112, 20, 8, 28, P, glassSpecs);
  addUpperCasementWindow(g, fRightWing, 'right', WING_X1, 112, 72, 6, 22, P, glassSpecs);
  for (const pz of [26, 56, 86]) {
    steppedPier(fRightMain, { center: pz, base: grade, spring: 57, half: 3, stone: P.quoinLight, trim: P.bluestoneDarkFlat });
  }
  addShopfrontDisplayWindow(g, fRightMain, 'right', b, 41, 20, 8, 26, P, glassSpecs);
  addBlindStoneArch(fRightMain, 71, 20, 7, 26, P);
  addUpperCasementWindow(g, fRightMain, 'right', b, 41, 72, 7, 22, P, glassSpecs);
  addUpperCasementWindow(g, fRightMain, 'right', b, 71, 72, 7, 22, P, glassSpecs);

  // --- LEFT BRIDGEHEAD STREET WALL ---
  for (const pz of [26, 58, 90, 120]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 57, half: 3, stone: P.quoinLight, trim: P.bluestoneDarkFlat });
  }
  addShopfrontDisplayWindow(g, fLeft, 'left', a, 42, 20, 9, 26, P, glassSpecs);
  addShopfrontDisplayWindow(g, fLeft, 'left', a, 74, 20, 9, 26, P, glassSpecs);
  addShopfrontDisplayWindow(g, fLeft, 'left', a, 106, 20, 9, 26, P, glassSpecs);
  addUpperCasementWindow(g, fLeft, 'left', a, 42, 72, 7, 22, P, glassSpecs);
  addUpperCasementWindow(g, fLeft, 'left', a, 74, 72, 7, 22, P, glassSpecs);
  addUpperCasementWindow(g, fLeft, 'left', a, 106, 72, 7, 22, P, glassSpecs);

  // --- REAR ALLEY WALL ---
  for (const px of [28, 74, 128, 184]) {
    steppedPier(fRear, { center: px, base: grade, spring: 57, half: 3, stone: P.quoinLight, trim: P.bluestoneDarkFlat });
  }
  g.clearBox(146, grade + 1, c - 4, 169, 52, c + 6);
  archRing(fRear, { center: 158, spring: 40, radius: 12, thickness: 3, depth: 4, stone: P.quoinLight, joint: P.mortarJoint, key: P.quoinAccent });
  addShopfrontDisplayWindow(g, fRear, 'rear', c, 101, 20, 10, 26, P, glassSpecs);
  addBlindStoneArch(fRear, 36, 20, 5, 24, P);
  addUpperCasementWindow(g, fRear, 'rear', c, 101, 72, 8, 22, P, glassSpecs);
  addUpperCasementWindow(g, fRear, 'rear', c, 158, 72, 8, 22, P, glassSpecs);
  addUpperCasementWindow(g, fRear, 'rear', c, 36, 72, 6, 22, P, glassSpecs);

  // =========================================================================
  // 4. FORGED-IRON SIGNBOARD BRACKET ARM (Signboard plaque is separable kinetic!)
  // =========================================================================
  clampBox(g, WING_X1 + 1, 60, d - 2, WING_X1 + 2, 84, d + 2, P.iron, MAT_IRON);
  clampBox(g, WING_X1 + 2, 82, d - 1, WING_X1 + 30, 84, d + 1, P.iron, MAT_IRON);
  for (let s = 0; s <= 18; s += 1) {
    const sx = WING_X1 + 2 + s;
    const sy = 64 + s;
    clampBox(g, sx, sy, d, sx + 1, sy + 1, d, P.iron, MAT_IRON);
  }
  clampBox(g, WING_X1 + 31, 82, d, WING_X1 + 34, 83, d, P.brass, MAT_BRASS);
  clampBox(g, WING_X1 + 28, 85, d, WING_X1 + 30, 87, d, P.iron, MAT_IRON);
  addWallLantern(g, WING_X1 + 4, 62, d + 4, P.brass, P.iron, P.lanternGlow);

  // =========================================================================
  // 5. SLOPED STRIPED AWNING CANOPIES (CLOTH-ON-RAFTER SEPARATION) + CRATES & BARRELS
  // =========================================================================
  // 5A. Front West L-wing sloped red-and-cream striped awning canopy (x = 35..89, z = d+1..d+12, y = 55..59)
  for (const ax of [36, 62, 88]) {
    clampBox(g, ax, 54, d + 1, ax, 56, d + 12, P.iron, MAT_IRON);
    clampBox(g, ax, 49, d + 1, ax, 53, d + 2, P.iron, MAT_IRON);
  }
  for (let dz = 1; dz <= 12; dz += 1) {
    const ay = 58 - Math.floor((dz - 1) / 3);
    for (let x = 35; x <= 89; x += 1) {
      const stripe = Math.floor((x - 35) / 9) % 2 === 0;
      clampBox(g, x, ay, d + dz, x, ay + 1, d + dz, stripe ? P.awningRed : P.awningCream, MAT_FABRIC);
    }
  }
  // Front iron valance rod at z = d + 12, y = 55 with brass collars at every stripe center & edges (0.00 pin gap!)
  clampBox(g, 35, 55, d + 12, 89, 56, d + 13, P.iron, MAT_IRON);
  for (let i = 0; i < 6; i += 1) {
    const sx = 39 + i * 9;
    for (const dx of [-3, 0, 3]) {
      clampBox(g, sx + dx, 55, d + 12, sx + dx + 1, 56, d + 13, P.brass, MAT_BRASS);
    }
    clothSpecs.push({
      kind: 'awning',
      pos: [sx + 0.5, 55.0 - (0.375 * 0.5) / VS, d + 13.0],
      size: [0.5625, 0.375],
      rotation: [0, 0, 0],
      tint: i % 2 === 0 ? P.awningRed : P.awningCream,
      pin: 'top',
      amplitude: 0.04,
    });
  }

  // 5B. Front-Right Main Hall sloped striped awning canopy (x = 153..185, z = MAIN_Z1+1..MAIN_Z1+11)
  for (const ax of [154, 169, 184]) {
    clampBox(g, ax, 54, MAIN_Z1 + 1, ax, 56, MAIN_Z1 + 11, P.iron, MAT_IRON);
  }
  for (let dz = 1; dz <= 11; dz += 1) {
    const ay = 58 - Math.floor((dz - 1) / 3);
    for (let x = 153; x <= 185; x += 1) {
      const stripe = Math.floor((x - 153) / 8) % 2 === 0;
      clampBox(g, x, ay, MAIN_Z1 + dz, x, ay + 1, MAIN_Z1 + dz, stripe ? P.awningRed : P.awningCream, MAT_FABRIC);
    }
  }
  clampBox(g, 153, 55, MAIN_Z1 + 11, 185, 56, MAIN_Z1 + 12, P.iron, MAT_IRON);
  for (let i = 0; i < 4; i += 1) {
    const sx = 157 + i * 8;
    for (const dx of [-3, 0, 3]) {
      clampBox(g, sx + dx, 55, MAIN_Z1 + 11, sx + dx + 1, 56, MAIN_Z1 + 12, P.brass, MAT_BRASS);
    }
    clothSpecs.push({
      kind: 'awning',
      pos: [sx + 0.5, 55.0 - (0.375 * 0.5) / VS, MAIN_Z1 + 12.0],
      size: [0.5, 0.375],
      rotation: [0, 0, 0],
      tint: i % 2 === 0 ? P.awningRed : P.awningCream,
      pin: 'top',
      amplitude: 0.04,
    });
  }

  // 5C. West Bridgehead Corner sloped striped awning canopy (z = 92..120, x = a-11..a-1)
  for (const az of [93, 106, 119]) {
    clampBox(g, a - 11, 54, az, a - 1, 56, az, P.iron, MAT_IRON);
  }
  for (let dx = 1; dx <= 11; dx += 1) {
    const ay = 58 - Math.floor((dx - 1) / 3);
    for (let z = 92; z <= 120; z += 1) {
      const stripe = Math.floor((z - 92) / 7) % 2 === 0;
      clampBox(g, a - dx, ay, z, a - dx, ay + 1, z, stripe ? P.awningRed : P.awningCream, MAT_FABRIC);
    }
  }
  clampBox(g, a - 12, 55, 92, a - 11, 56, 120, P.iron, MAT_IRON);
  for (let i = 0; i < 4; i += 1) {
    const sz = 95 + i * 7;
    for (const dz of [-2, 0, 2]) {
      clampBox(g, a - 12, 55, sz + dz, a - 11, 56, sz + dz + 1, P.brass, MAT_BRASS);
    }
    clothSpecs.push({
      kind: 'awning',
      pos: [a - 11.5, 55.0 - (0.375 * 0.5) / VS, sz + 0.5],
      size: [0.4375, 0.375],
      rotation: [0, -Math.PI * 0.5, 0],
      tint: i % 2 === 0 ? P.awningRed : P.awningCream,
      pin: 'top',
      amplitude: 0.04,
    });
  }

  // Wall-side merchant crates & salt barrels grounded on the plinth apron
  addTradeCrate(g, 22, grade + 1, d + 1, 10, 9, 9, P);
  addTradeCrate(g, 24, grade + 10, d + 2, 7, 7, 7, P);
  addSaltBarrel(g, 97, grade + 1, d + 5, 4, 10, P);
  addTradeCrate(g, 154, grade + 1, MAIN_Z1 + 1, 11, 9, 9, P);
  addSaltBarrel(g, 173, grade + 1, MAIN_Z1 + 5, 4, 10, P);
  addSaltBarrel(g, 183, grade + 1, MAIN_Z1 + 5, 4, 10, P);
  addTradeCrate(g, 182, grade + 1, MAIN_Z1 + 13, 9, 8, 9, P);
  clampBox(g, WING_X1 + 1, grade + 1, 102, WING_X1 + 8, grade + 6, 122, P.timberLightFlat, MAT_TIMBER);
  clampBox(g, WING_X1 + 2, grade + 7, 104, WING_X1 + 6, grade + 10, 109, P.goodsCrimson, MAT_FABRIC);
  clampBox(g, WING_X1 + 2, grade + 7, 111, WING_X1 + 6, grade + 10, 115, P.goodsOchre, MAT_FABRIC);
  clampBox(g, WING_X1 + 2, grade + 7, 117, WING_X1 + 6, grade + 10, 121, P.goodsEmerald, MAT_FABRIC);

  // =========================================================================
  // 6. WALKABLE INTERIOR: SHOP COUNTER, INSET SHELVES, HEARTH, STAIRS & 2F
  // =========================================================================
  clampBox(g, 34, grade + 1, 44, 92, grade + 12, 51, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 33, grade + 13, 43, 93, grade + 14, 52, P.timberPlankXZ, MAT_TIMBER);
  clampBox(g, 85, grade + 1, 51, 92, grade + 12, 74, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 84, grade + 13, 51, 93, grade + 14, 75, P.timberPlankXZ, MAT_TIMBER);
  clampBox(g, 58, grade + 15, 46, 62, grade + 15, 49, P.brass, MAT_BRASS);
  clampBox(g, 60, grade + 16, 47, 60, grade + 20, 47, P.brass, MAT_BRASS);
  clampBox(g, 56, grade + 20, 47, 64, grade + 20, 47, P.brassBright, MAT_BRASS);
  clampBox(g, 70, grade + 15, 45, 78, grade + 15, 50, P.parchment, MAT_FABRIC);

  // 1F North merchandise shelves split cleanly around north window x = 101 ± 10 (zero glass occlusion!)
  for (const [sx0, sx1] of [[70, 86], [116, 136]]) {
    clampBox(g, sx0, grade + 1, 24, sx1, grade + 36, 30, P.timberDarkFlat, MAT_TIMBER);
    for (const sy of [grade + 9, grade + 18, grade + 27]) {
      g.clearBox(sx0 + 2, sy - 6, 26, sx1 - 2, sy - 1, 31);
      clampBox(g, sx0 + 3, sy - 6, 26, sx0 + 9, sy - 3, 29, P.goodsCrimson, MAT_FABRIC);
      clampBox(g, sx1 - 9, sy - 6, 26, sx1 - 3, sy - 2, 29, P.goodsCobalt, MAT_FABRIC);
    }
  }
  clampBox(g, 46, grade + 1, 100, 78, grade + 9, 112, P.timberLightFlat, MAT_TIMBER);
  g.clearBox(49, grade + 1, 103, 75, grade + 7, 109);
  clampBox(g, 50, grade + 10, 102, 58, grade + 13, 108, P.goodsCrimson, MAT_SILK);
  clampBox(g, 62, grade + 10, 103, 74, grade + 12, 110, P.parchment, MAT_FABRIC);

  // East walkable timber staircase
  g.clearBox(164, FLOOR2_Y - 2, 28, 187, FLOOR2_Y + 1, 82);
  const stairSteps = 26;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 82 - s * 2;
    clampBox(g, 166, FLOOR1_Y + 1, sz - 1, 186, sy, sz, P.timberPlankXZ, MAT_TIMBER);
    clampBox(g, 165, sy + 1, sz, 166, sy + 10, sz, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, 165, sy + 10, sz - 1, 166, sy + 11, sz + 1, P.timberLightFlat, MAT_TIMBER);
  }
  clampBox(g, 163, FLOOR2_Y + 1, 28, 164, FLOOR2_Y + 12, 82, P.timberDarkFlat, MAT_TIMBER);
  for (let z = 32; z <= 78; z += 6) {
    g.clearBox(163, FLOOR2_Y + 3, z, 164, FLOOR2_Y + 10, z + 3);
  }

  // North stone hearth & chimney breast with TRUE HOLLOW FLUE
  clampBox(g, 44, grade + 1, 12, 62, 36, 28, P.plinthStoneXY, MAT_STONE);
  g.clearBox(48, grade + 2, 20, 58, 28, 30);
  clampBox(g, 49, grade + 2, 21, 57, grade + 4, 25, P.hearthGlow, MAT_LAMP);
  clampBox(g, 42, 31, 19, 64, 34, 30, P.quoinLight, MAT_ASHLAR);
  clampBox(g, 46, 36, 11, 60, 158, 23, P.plinthStoneXY, MAT_STONE);
  clampBox(g, 44, 157, 9, 62, 160, 25, P.quoinLight, MAT_ASHLAR);
  clampBox(g, 45, 161, 10, 61, 162, 24, P.slateRidge, MAT_TILE);
  g.clearBox(50, 16, 14, 56, 164, 20);

  // 2F Merchant desk & storeroom crates
  clampBox(g, 112, FLOOR2_Y + 1, 46, 140, FLOOR2_Y + 9, 62, P.timberDarkFlat, MAT_TIMBER);
  g.clearBox(115, FLOOR2_Y + 1, 49, 137, FLOOR2_Y + 7, 59);
  clampBox(g, 118, FLOOR2_Y + 10, 50, 132, FLOOR2_Y + 10, 58, P.parchment, MAT_FABRIC);
  addTradeCrate(g, 30, FLOOR2_Y + 1, 96, 12, 10, 10, P);
  addTradeCrate(g, 44, FLOOR2_Y + 1, 98, 10, 9, 10, P);
  addTradeCrate(g, 32, FLOOR2_Y + 11, 97, 9, 8, 9, P);

  // =========================================================================
  // 7. INTERSECTING STEEP SLATE L-WING GABLE ROOFS & DORMER
  // =========================================================================
  const over = 7;
  for (let x = a - over + 4; x <= b + over - 4; x += 6) {
    clampBox(g, x, plate - 2, c - over + 1, x + 1, plate - 1, c, P.timberDarkFlat, MAT_TIMBER);
    const zSouth = x <= WING_X1 ? d : MAIN_Z1;
    clampBox(g, x, plate - 2, zSouth, x + 1, plate - 1, zSouth + over - 1, P.timberDarkFlat, MAT_TIMBER);
  }
  for (let z = c - over + 4; z <= d + over - 4; z += 6) {
    clampBox(g, a - over + 1, plate - 2, z, a, plate - 1, z + 1, P.timberDarkFlat, MAT_TIMBER);
    const xEast = z <= MAIN_Z1 ? b : WING_X1;
    clampBox(g, xEast, plate - 2, z, xEast + over - 1, plate - 1, z + 1, P.timberDarkFlat, MAT_TIMBER);
  }

  // Main East-West pitched gable roof
  const mainCz = (c + MAIN_Z1) * 0.5; // 56
  const mainHalfZ = (MAIN_Z1 - c) * 0.5 + over; // 47
  const mainRise = 44;
  for (let z = c - over; z <= MAIN_Z1 + over; z += 1) {
    const v = Math.abs(z - mainCz) / mainHalfZ;
    const h = plate + Math.round(mainRise * Math.max(0, 1 - v));
    const rib = Math.floor(Math.abs(z - mainCz) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.slateRoof : P.slateRoofAlt;
    if (z >= c && z <= MAIN_Z1) {
      clampBox(g, a, plate, z, a + 5, Math.max(plate, h - 2), z, P.plasterWarmZY, MAT_PLASTER);
      clampBox(g, b - 5, plate, z, b, Math.max(plate, h - 2), z, P.plasterWarmZY, MAT_PLASTER);
      if (Math.abs(z - mainCz) <= 1) {
        clampBox(g, a - 2, plate, z, a, Math.max(plate, h - 2), z, P.timberDarkFlat, MAT_TIMBER);
        clampBox(g, b, plate, z, b + 2, Math.max(plate, h - 2), z, P.timberDarkFlat, MAT_TIMBER);
      }
    }
    clampBox(g, a - over, Math.max(plate, h - 2), z, b + over, h + rib, z, col, MAT_TILE);
    clampBox(g, a - over, Math.max(plate, h - 3), z, a - over + 1, h + 1, z, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, b + over - 1, Math.max(plate, h - 3), z, b + over, h + 1, z, P.timberDarkFlat, MAT_TIMBER);
  }
  clampBox(g, a - over, 152, mainCz - 2, b + over, 154, mainCz + 2, P.slateRidge, MAT_TILE);
  clampBox(g, a - over + 1, 155, mainCz, b + over - 1, 155, mainCz, P.brass, MAT_BRASS);

  // Intersecting North-South pitched gable roof over West L-Wing
  const wingCx = (a + WING_X1) * 0.5; // 62
  const wingHalfX = (WING_X1 - a) * 0.5 + over; // 51
  const wingRise = 42;
  for (let x = a - over; x <= WING_X1 + over; x += 1) {
    const u = Math.abs(x - wingCx) / wingHalfX;
    const h = plate + Math.round(wingRise * Math.max(0, 1 - u));
    const rib = Math.floor(Math.abs(x - wingCx) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.slateRoof : P.slateRoofAlt;
    if (x >= a && x <= WING_X1) {
      clampBox(g, x, plate, d - 5, x, Math.max(plate, h - 2), d, P.plasterWarmXY, MAT_PLASTER);
      if (Math.abs(x - wingCx) <= 1 || Math.abs(x - wingCx) === 16) {
        clampBox(g, x, plate, d, x, Math.max(plate, h - 2), d + 2, P.timberDarkFlat, MAT_TIMBER);
      }
    }
    clampBox(g, x, Math.max(plate, h - 2), mainCz, x, h + rib, d + over, col, MAT_TILE);
    clampBox(g, x, Math.max(plate, h - 3), d + over - 1, x, h + 1, d + over, P.timberDarkFlat, MAT_TIMBER);
  }
  clampBox(g, wingCx - 2, 150, mainCz, wingCx + 2, 152, d + over, P.slateRidge, MAT_TILE);
  clampBox(g, wingCx - 4, 122, d - 2, wingCx + 4, 130, d + 2, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, wingCx - 2, 124, d - 1, wingCx + 2, 128, d + 1, P.windowGlow, MAT_LAMP);
  // Weathervane base socket atop front L-wing gable peak (kinetic `shop_roof_vane` spins above y = 152!)
  clampBox(g, wingCx - 1, 151, d + 3, wingCx + 1, 152, d + 5, P.iron, MAT_IRON);

  // South-facing gabled attic dormer on the east main roof
  clampBox(g, 144, 110, 74, 166, 130, 96, P.plasterWarmXY, MAT_PLASTER);
  clampBox(g, 144, 110, 95, 146, 130, 97, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 164, 110, 95, 166, 130, 97, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 148, 114, 94, 162, 126, 95, P.windowGlow, MAT_LAMP);
  clampBox(g, 155, 114, 95, 155, 126, 96, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 148, 120, 95, 162, 120, 96, P.timberDarkFlat, MAT_TIMBER);
  for (let x = 141; x <= 169; x += 1) {
    const du = Math.abs(x - 155) / 14;
    const dh = 128 + Math.round(11 * Math.max(0, 1 - du));
    clampBox(g, x, dh - 2, 72, x, dh, 100, P.slateRoof, MAT_TILE);
  }
  clampBox(g, 154, 139, 72, 156, 140, 100, P.slateRidge, MAT_TILE);

  // Re-assert clear portals and hollow chimney flue after roof construction
  g.clearBox(118, grade + 1, MAIN_Z1 - 6, 145, 54, MAIN_Z1 + 5);
  g.clearBox(146, grade + 1, c - 4, 169, 52, c + 6);
  g.clearBox(50, 16, 14, 56, 164, 20);

  // =========================================================================
  // 8. POST-SCULPT MEASURED MAPPING, SINGLE inspectGrid & SEPARABLE KINETICS
  // =========================================================================
  const occ = measureOccupiedBounds(g);
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - occ.cx) * VS),
      r4((y - occ.minVY) * VS),
      r4((z - occ.cz) * VS),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : (gs.face === 'rear' ? Math.PI : (gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5));
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      });
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        kind: cs.kind,
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze((cs.rotation || [0, 0, 0]).map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.73),
      })
    )
  );

  effectiveCtx.inspectGrid?.(g, 'root');
  const handle = finish(effectiveId, g, { ...effectiveCtx, lodLevel: lod, inspectGrid: undefined }, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
    groundOffsetY: 0,
  });

  // Attach 3 separable canonical-material kinetic child groups with exact integer voxel offsets
  const kinCtx = { ...effectiveCtx, lodLevel: lod };
  attachKineticChild(handle, FRONT_DOOR_NODE, buildOakFrontDoorSubGrid(P), kineticParts[0].pivot, [118, grade + 1, MAIN_Z1 - 18], occ, kinCtx);
  attachKineticChild(handle, SIGNBOARD_NODE, buildBalanceSignboardSubGrid(P), kineticParts[1].pivot, [WING_X1 + 7, 60, d - 2], occ, kinCtx);
  attachKineticChild(handle, ROOF_VANE_NODE, buildRoofVaneSubGrid(P), kineticParts[2].pivot, [wingCx - 6, 152, d + 3], occ, kinCtx);

  if (handle.bounds?.max) {
    const updatedBounds = {
      min: { ...handle.bounds.min },
      max: { ...handle.bounds.max, y: Math.max(handle.bounds.max.y, r4(166 * VS)) },
    };
    handle.bounds = updatedBounds;
    handle.object3D.bounds = updatedBounds;
  }

  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = kineticParts;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  handle.groundOffsetY = 0;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.25,10.375,9.5625],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[1.5,0.625,1.125],"yaw":0,"sizeM":[1.6,2.3,0.5],"options":["shop_door"]},{"id":"shop_to_quarters_stairs","kind":"stair","at":[2.5,0.625,-1],"yaw":0,"sizeM":[1.6,3.8,4.4],"options":["shop_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0.625,-1],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"shop_to_quarters_stairs_alt","kind":"stair","at":[-2.5,0.625,-1],"yaw":0,"sizeM":[1.6,3.8,4.4],"options":["shop_stair_alt"]},{"id":"entry_door_alt","kind":"door","at":[-1.5,0.625,1.125],"yaw":0,"sizeM":[1.6,2.3,0.5],"options":["shop_door_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_shop_sales_hall","floorId":0,"kind":"hall","x":0,"z":-1,"hx":5.125,"hz":2.125,"floorY":0.625,"ceiling":3},{"roomId":"ground_corner_display_alcove","floorId":0,"kind":"alcove","x":-2.75,"z":2.125,"hx":2.375,"hz":1,"floorY":0.625,"ceiling":3},{"roomId":"second_merchant_quarters","floorId":1,"kind":"quarters","x":0,"z":-1,"hx":5.125,"hz":2.125,"floorY":3.875,"ceiling":2.75},{"roomId":"second_wing_storeroom","floorId":1,"kind":"storeroom","x":-2.75,"z":2.125,"hx":2.375,"hz":1,"floorY":3.875,"ceiling":2.75}],"connectors":[{"id":"sales_to_alcove","kind":"door","from":"ground_shop_sales_hall","to":"ground_corner_display_alcove","points":[[-2.75,0.625,0.8],[-2.75,0.625,1.5]]},{"id":"quarters_to_storeroom","kind":"door","from":"second_merchant_quarters","to":"second_wing_storeroom","points":[[-2.75,3.875,0.8],[-2.75,3.875,1.5]]},{"id":"shop_to_quarters_stairs","kind":"stair","from":"ground_shop_sales_hall","to":"second_merchant_quarters"}],"targets":[{"id":"sales_target","kind":"room","at":[0,0.625,-1]},{"id":"alcove_target","kind":"room","at":[-2.75,0.625,2.125]},{"id":"quarters_target","kind":"room","at":[0,3.875,-1]},{"id":"storeroom_target","kind":"room","at":[-2.75,3.875,2.125]}],"parts":[{"id":"entry_door","roomId":"ground_shop_sales_hall"},{"id":"finish_trim","roomId":"ground_shop_sales_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_shop_sales_hall","floorId":0,"kind":"hall","x":0,"z":-1,"hx":5.125,"hz":2.125,"floorY":0.625,"ceiling":3},{"roomId":"ground_corner_display_alcove","floorId":0,"kind":"alcove","x":2.75,"z":2.125,"hx":2.375,"hz":1,"floorY":0.625,"ceiling":3},{"roomId":"second_merchant_quarters","floorId":1,"kind":"quarters","x":0,"z":-1,"hx":5.125,"hz":2.125,"floorY":3.875,"ceiling":2.75},{"roomId":"second_wing_storeroom","floorId":1,"kind":"storeroom","x":2.75,"z":2.125,"hx":2.375,"hz":1,"floorY":3.875,"ceiling":2.75}],"connectors":[{"id":"sales_to_alcove_alt","kind":"door","from":"ground_shop_sales_hall","to":"ground_corner_display_alcove","points":[[2.75,0.625,0.8],[2.75,0.625,1.5]]},{"id":"quarters_to_storeroom_alt","kind":"door","from":"second_merchant_quarters","to":"second_wing_storeroom","points":[[2.75,3.875,0.8],[2.75,3.875,1.5]]},{"id":"shop_to_quarters_stairs_alt","kind":"stair","from":"ground_shop_sales_hall","to":"second_merchant_quarters"}],"targets":[{"id":"sales_target","kind":"room","at":[0,0.625,-1]},{"id":"alcove_target","kind":"room","at":[2.75,0.625,2.125]},{"id":"quarters_target","kind":"room","at":[0,3.875,-1]},{"id":"storeroom_target","kind":"room","at":[2.75,3.875,2.125]}],"parts":[{"id":"entry_door_alt","roomId":"ground_shop_sales_hall"},{"id":"finish_trim","roomId":"ground_shop_sales_hall"}]},{"id":"shop_door","kind":"door","frame":"timber_arch","sizeM":[1.6,2.3,0.5]},{"id":"shop_stair","kind":"stair","widthM":1,"points":[[0,0,1.4],[0,3.25,-1.4]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"shop_stair_alt","kind":"stair","widthM":1,"points":[[0,0,1.4],[0,3.25,-1.4]]},{"id":"shop_door_alt","kind":"door","frame":"timber_arch","sizeM":[1.6,2.3,0.5]}]};

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
});
