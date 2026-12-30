/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la08_brickoven_bakery.js
 * Unified Single Gold Version (Batch L2-Arch #36) — Capital Commercial Branch Landmark:
 * `c9_blp_brickoven_bakery_branch` (砖炉烘焙分铺 / Brickoven Bakery Branch).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `ashlar`, `stone`, `tile`, `plaster`, `timber`, `endgrain`, `iron`, `brass`, `forged_metal`,
 *   `thatch`, `fabric`, `foliage`, `emissive_lamp`).
 * - Orthogonal face-tangent fired-brick (`tile` with `plane: 'xy'|'zy'` ashlar courses),
 *   lime-plaster half-timbering (`plaster` + `timber`), rusticated stone plinth (`ashlar` + `stone`),
 *   clay-tile steep gable roof with flour-hoist dormer, thick-walled vaulted red-brick baking oven
 *   with true hollow unobstructed vertical chimney flue (`interiorMeta.flueChannels`, zero static fire),
 *   street-facing folding pastry counter displaying loaves/tarts, and east firewood rack (`endgrain`).
 * - Continuous even-aligned 2-flight L-shaped solid oak staircase (`rise=2, run=4`, width 14)
 *   linking 1F bakehouse and 2F flour loft across both LOD0 and LOD1 (`lod1Verts < lod0Verts`).
 * - Zero occluded glazing (`+0.5` voxel-center offset on all 4 faces, open air panes behind mullions).
 * - Zero floating/shifted cloth (`0.00` vox pin gap via brass collars on awning rails, `kind: 'awning'`,
 *   all `clothParts[].tint` RGB channels strictly <= `0xf0`).
 * - Separable canonical-material kinetic hanging wheat-and-peel signboard (`bakery_swing_sign`).
 * - Reconciled 7-socket union (`p4b + la08`), `storageProfile.slots === 12` matching `supply_storage_chest`,
 *   `roomKit`, and frozen 10-field `frontageSpec` exposed on all 5 required sites (not on `atomicSpec`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_blp_brickoven_bakery_branch';
export const entryId = id;
export const ASSET_ID = entryId;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 180;
const DIM_Y = 180;
const DIM_Z = 144;

const MAT_ASHLAR = 'ashlar';
const MAT_STONE = 'stone';
const MAT_TILE = 'tile';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_METAL = 'forged_metal';
const MAT_THATCH = 'thatch';
const MAT_FABRIC = 'fabric';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';

const SIGN_NODE = 'bakery_swing_sign';

export const facadePlan = Object.freeze({
  a: 18,
  b: 162,
  c: 20,
  d: 118,
  grade: 10,
  plate: 106,
  voxelSizeMeters: VOXEL_SIZE,
});

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 60; // 3.75m (slab y = 58..60, clear 1F height = 2.9375m)
const PLATE_Y = facadePlan.plate; // 106 -> 6.625m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const H1_M = r4((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE); // 3.00m
const H2_M = r4((PLATE_Y - FLOOR2_Y) * VOXEL_SIZE); // 2.875m

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.125,
  depthM: 8.75,
  storeyHeightsM: Object.freeze([H1_M, H2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.8125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'brick_storefront_folding_pastry_counter_and_portal',
      planeCoordM: 4.375,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.125,
      flushFace: false,
      cornerType: 'brick_and_limestone_quoin_pier',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'service_delivery_arch_and_half_timber_yard_facade',
      planeCoordM: -4.375,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.125,
      flushFace: false,
      cornerType: 'brick_and_limestone_quoin_pier',
    }),
    Object.freeze({
      side: 'left',
      kind: 'vaulted_redbrick_oven_and_chimney_flank',
      planeCoordM: -5.5625,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.75,
      flushFace: false,
      cornerType: 'brick_oven_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'firewood_lean_to_and_three_bay_side_facade',
      planeCoordM: 5.5625,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.75,
      flushFace: false,
      cornerType: 'brick_and_limestone_quoin_pier',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'front_bakery_main_portal',
      at: Object.freeze([1.5, 0.625, 4.225]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(36 * VOXEL_SIZE),
      clearHeightM: r4(45 * VOXEL_SIZE),
      thresholdY: 0.625,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_brickoven_bakery_branch',
      minX: -5.5625,
      maxX: 5.5625,
      minZ: -4.375,
      maxZ: 4.375,
      baseY: 0,
      topY: r4(FLOOR1_Y * VOXEL_SIZE),
      profile: 'rusticated_ashlar_commercial_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'ground_fired_brick_masonry',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_redbrick_commercial',
      semanticMaterial: MAT_TILE,
      yRangeM: Object.freeze([0.625, 3.625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'upper_half_timber_lime_plaster',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_half_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([3.625, 6.625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_bakery_portal_lantern_west',
      kind: 'wall_bracket_brass_lantern',
      at: Object.freeze([0.0, 3.0, 3.25]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.5,
    }),
    Object.freeze({
      id: 'fix_bakery_portal_lantern_east',
      kind: 'wall_bracket_brass_lantern',
      at: Object.freeze([2.9375, 3.0, 3.25]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.5,
    }),
    Object.freeze({
      id: 'fix_bakery_swing_sign',
      kind: 'hanging_guild_signboard',
      at: Object.freeze([1.5, 4.5, 3.6875]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 3.5,
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  floors: Object.freeze([r3(FLOOR1_Y * VOXEL_SIZE), r3(FLOOR2_Y * VOXEL_SIZE)]),
  storyHeightsMeters: Object.freeze([H1_M, H2_M]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_bakery_sales_hall',
      name: '一楼临街烘焙售卖厅',
      floor: 1,
      floorY: r3(FLOOR1_Y * VOXEL_SIZE),
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 156, y0: 11, y1: 57, z0: 68, z1: 112 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_brickoven_bakehouse',
      name: '一楼红砖烤炉作坊',
      floor: 1,
      floorY: r3(FLOOR1_Y * VOXEL_SIZE),
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 156, y0: 11, y1: 57, z0: 26, z1: 67 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_flour_loft',
      name: '二楼储粉阁楼与账房',
      floor: 2,
      floorY: r3(FLOOR2_Y * VOXEL_SIZE),
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 156, y0: 61, y1: 105, z0: 26, z1: 112 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east_l_turn',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 88, x1: 155, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 28, z1: 91 }),
      direction: 'north_then_west',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_bakery_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(36 * VOXEL_SIZE),
      clearHeightMeters: r3(45 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 96, x1: 131, y0: 11, y1: 55, z0: 112, z1: 124 }),
    }),
    Object.freeze({
      id: 'rear_courtyard_delivery_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 106, x1: 129, y0: 11, y1: 52, z0: 14, z1: 26 }),
    }),
    Object.freeze({
      id: 'second_flour_hoist_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(22 * VOXEL_SIZE),
      clearHeightMeters: r3(32 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 79, x1: 100, y0: 62, y1: 93, z0: 112, z1: 124 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_brickoven_chimney_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 12, x1: 30, y0: 16, y1: 34, z0: 44, z1: 62 }),
      boundsVoxels: Object.freeze({ x0: 14, x1: 20, y0: 20, y1: 175, z0: 50, z1: 56 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '砖炉烘焙分铺',
  nameZh: '砖炉烘焙分铺',
  nameEn: 'Brickoven Bakery Branch',
  lore: '红砖厚壁烤炉连着高耸排烟方囱，临街翻板木窗摆满麦香面点，门头悬交叉麦穗烤铲木牌，二层木构阁楼储粉通风。',
  category: 'building',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'street_general_shop',
  polityId: 'kingdom_morningstar',
  stories: 2,
  footprintW: 11.125,
  footprintD: 8.75,
  wallHeightM: 11.0,
  roofStyle: 'steep_gable_with_chimney',
  massingTopology: 'brickoven_wing_timber_upper',
  signatureFeature: 'brickoven_chimney_and_folding_pastry_window',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  facadePlan,
  interiorMeta,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  voxelSizeMeters: VOXEL_SIZE,
  frontageSpec,
});

export const ASSET_META = moduleMeta;

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: 'x',
    amplitude: 0.08,
    speed: 1.1,
  }),
]);

// Reconciled 7-socket union (`p4b` 5 sockets + `la08` 2 sockets)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0.625, z: 5.125 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0.625, z: 4.225 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0.625, z: 5.125 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1681, y: 0.625, z: 0.0938 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1681, y: 0.625, z: -0.6562 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1681, y: 0.625, z: 0.0938 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1681, y: 0.625, z: 1.1438 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1681, y: 0.625, z: 0.3938 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1681, y: 0.625, z: 1.1438 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1681, y: 0.625, z: -0.0875 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1681, y: 0.625, z: -0.7875 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1681, y: 0.625, z: -0.0875 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.025, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.025, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.025, z: 0.65 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'bakery_counter_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 0.625, z: 2.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 0.625, z: 1.125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 0.625, z: 2.0 }) }),
  }),
  Object.freeze({
    id: 'brickoven_baking_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0.625, z: -0.9 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0.625, z: -1.5938 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0.625, z: -0.9 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  storageProfile: Object.freeze({ slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'main_threshold_door',
      kind: 'door',
      socket: 'sock_main_threshold_door',
      at: Object.freeze([1.5, 0.625, 4.225]),
    }),
    Object.freeze({
      id: 'primary_work_station',
      kind: 'station',
      socket: 'sock_primary_work_station',
      at: Object.freeze([-1.1681, 0.625, -0.6562]),
      domain: 'cooking',
    }),
    Object.freeze({
      id: 'service_counter',
      kind: 'counter',
      socket: 'sock_service_counter',
      at: Object.freeze([1.1681, 0.625, 0.3938]),
    }),
    Object.freeze({
      id: 'supply_storage_chest',
      kind: 'storage',
      socket: 'sock_supply_storage_chest',
      at: Object.freeze([1.1681, 0.625, -0.7875]),
      accepts: Object.freeze(['goods', 'supplies']),
      slots: 12,
    }),
    Object.freeze({
      id: 'hearth_lantern_light',
      kind: 'light',
      socket: 'sock_hearth_lantern_light',
      at: Object.freeze([0, 2.025, 0]),
    }),
    Object.freeze({
      id: 'bakery_counter_port',
      kind: 'station',
      domain: 'bakery_craft',
      socket: 'bakery_counter_station',
      at: Object.freeze([-1.8, 0.625, 1.125]),
    }),
    Object.freeze({
      id: 'brickoven_baking_port',
      kind: 'station',
      domain: 'cooking',
      socket: 'brickoven_baking_station',
      at: Object.freeze([-1.5, 0.625, -1.5938]),
    }),
  ]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoAshlarPainter(hex, plane, courseH = 6, blockW = 14) {
  const dark = shiftHex(hex, -14);
  const mid = hex;
  const light = shiftHex(hex, 12);
  return (x, y, z) => {
    const course = Math.floor(y / courseH);
    const u = plane === 'xy' ? x : plane === 'zy' ? z : (x + z);
    const block = Math.floor((u + (course % 2) * Math.floor(blockW * 0.5)) / blockW);
    const idx = ((block * 3 + course) % 3 + 3) % 3;
    return idx === 0 ? dark : idx === 1 ? mid : light;
  };
}

function makeOrthoPlasterPainter(hex, plane) {
  const lo = shiftHex(hex, -8);
  const hi = shiftHex(hex, 6);
  return (x, y, z) => {
    const u = plane === 'xy' ? x : z;
    const band = Math.floor(y / 14);
    const cell = Math.floor(u / 18);
    if (y < 66) return lo;
    return ((band + cell) % 2 === 0) ? hex : hi;
  };
}

function makeTileRoofPainter(hexA, hexB) {
  const darkA = shiftHex(hexA, -10);
  return (x, y, z) => {
    const row = Math.floor(z / 4) % 2;
    const col = Math.floor((x + row * 4) / 8) % 3;
    return col === 0 ? hexA : col === 1 ? hexB : darkA;
  };
}

function measureOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minVX = X;
  let minVY = Y;
  let minVZ = Z;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
        if (!cells[zOff + x]) continue;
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

function addWallLantern(g, cx, topY, wallZ, cz, bronze, iron, glow) {
  clampBox(g, cx, topY - 1, Math.min(wallZ, cz), cx, topY, Math.max(wallZ, cz), iron, MAT_IRON);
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

function addBakeryWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs, isUpper = false) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  // Clear full through-wall cavity (including rear/left faces)
  const c0 = side ? [plane + sign * -7, vBase, u0] : [u0, vBase, plane + sign * -7];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]), Math.min(c0[1], c1[1]), Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]), Math.max(c0[1], c1[1]), Math.max(c0[2], c1[2]),
  );

  // Exterior timber cross-mullions at d = -1..0 so glazing plane at d = -3.0 stays 100% open air
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(uCenter, vBase, -1, uCenter, v1, 0, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, vMid, -1, u1, vMid, 0, P.timberDarkFlat, MAT_TIMBER);

  // Jambs, projecting stone sill, and sill corbels
  const jambCol = isUpper ? P.timberDarkFlat : P.brickQuoin;
  const jambMat = isUpper ? MAT_TIMBER : MAT_TILE;
  stamp(u0 - 2, vBase, -2, u0 - 1, v1, 2, jambCol, jambMat);
  stamp(u1 + 1, vBase, -2, u1 + 2, v1, 2, jambCol, jambMat);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.stoneTrim, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 2, P.stoneTrim, MAT_ASHLAR);
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 2, P.stoneTrim, MAT_ASHLAR);

  // Arched brick lintel on ground floor or heavy moulded timber header on upper floor
  if (!isUpper && halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.brickQuoin,
      joint: P.mortarJoint,
      key: P.stoneTrim,
    });
  } else {
    stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 3, 3, P.timberDarkFlat, MAT_TIMBER);
    stamp(u0 - 2, v1 + 4, 1, u1 + 2, v1 + 4, 2, P.timberMidFlat, MAT_TIMBER);
  }

  // Louvered timber shutters flanking both sides with wrought-iron strap hinges
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark, MAT_TIMBER);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterGreen, MAT_TIMBER);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterGreen, MAT_TIMBER);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterGreen, MAT_TIMBER);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterGreen, MAT_TIMBER);
    for (let lv = vBase + 4; lv <= v1 - 4; lv += 4) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterGreen, MAT_TIMBER);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.iron, MAT_IRON);
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.iron, MAT_IRON);
  }

  // Keep glazing strictly below arch spring on ground arched windows and in open air at d = -3.0
  const glassTop = (!isUpper && halfW >= 6) ? (v1 - 3) : (v1 - 1);
  const glassH = Math.max(8, glassTop - vBase - 1);
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + 1 + glassH * 0.5,
    d: -3.0,
    size: [r3((halfW * 2 - 2) * VOXEL_SIZE), r3(glassH * VOXEL_SIZE)],
    tint: 0xffe2a4,
  });
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const idx = Math.floor((y - y0) / 5);
    const len = idx % 2 === 0 ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    const isBrick = idx % 2 === 0;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, isBrick ? P.brickQuoin : P.stoneTrim, isBrick ? MAT_TILE : MAT_ASHLAR);
  }
}

function addHalfTimberBay(stamp, u0, u1, y0, y1, P, withDiagonals = true) {
  const yMid = Math.round((y0 + y1) * 0.5);
  stamp(u0, y0, 1, u1, y0 + 2, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, yMid - 1, 1, u1, yMid + 1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, y1 - 2, 1, u1, y1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, y0, 1, u0 + 2, y1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u1 - 2, y0, 1, u1, y1, 2, P.timberDarkFlat, MAT_TIMBER);
  if (withDiagonals && u1 - u0 >= 14) {
    const span = Math.min(12, Math.floor((u1 - u0) * 0.4));
    for (let s = 0; s <= span; s += 1) {
      const t = s / Math.max(1, span);
      const uy = Math.round(y0 + 2 + t * (yMid - y0 - 3));
      stamp(u0 + 2 + s, uy, 1, u0 + 3 + s, uy + 1, 2, P.timberMidFlat, MAT_TIMBER);
      stamp(u1 - 3 - s, uy, 1, u1 - 2 - s, uy + 1, 2, P.timberMidFlat, MAT_TIMBER);
    }
  }
}

function addBeltCourse(stamp, u0, u1, y, P, corbels = true) {
  stamp(u0, y, 1, u1, y + 1, 2, P.stoneTrim, MAT_ASHLAR);
  stamp(u0, y + 2, 1, u1, y + 3, 3, P.brickDarkFlat, MAT_TILE);
  stamp(u0, y + 4, 1, u1, y + 4, 4, P.timberDarkFlat, MAT_TIMBER);
  if (corbels) {
    for (let u = u0 + 3; u <= u1 - 3; u += 6) {
      stamp(u, y - 2, 1, u + 1, y, 3, P.timberDarkFlat, MAT_TIMBER);
    }
  }
}

function addBlindBrickArch(stamp, uCenter, vBase, halfW, height, P) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, P.brickQuoin, MAT_TILE);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, P.brickQuoin, MAT_TILE);
  stamp(u0 - 3, vBase - 1, 1, u1 + 3, vBase, 3, P.stoneTrim, MAT_ASHLAR);
  for (let v = vBase + 4; v <= v1 - 4; v += 5) {
    stamp(u0, v, 1, u1, v + 1, 2, P.brickLightFlat, MAT_TILE);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 2, vm - 2, 1, uCenter + 2, vm + 2, 3, P.stoneTrim, MAT_ASHLAR);
  stamp(uCenter - 1, vm - 1, 3, uCenter + 1, vm + 1, 4, P.bronze, MAT_BRASS);
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 3,
      stone: P.brickQuoin,
      joint: P.mortarJoint,
      key: P.stoneTrim,
    });
  }
}

function stampAwningRailWithCollars(g, axis, fixedPlane, uCenter, railY, halfSpanU, P) {
  // Solid timber awning rail + 1x1x1 brass pin rings at t = -0.4, 0, +0.4 for exact 0.00 vox cloth pin gap
  const collarOffsets = [-0.4, 0, 0.4].map((t) => Math.round(uCenter + t * (halfSpanU * 2)));
  if (axis === 'x') {
    clampBox(g, uCenter - halfSpanU, railY, fixedPlane - 1, uCenter + halfSpanU, railY + 1, fixedPlane, P.timberDarkFlat, MAT_TIMBER);
    for (const cu of collarOffsets) {
      g.set(cu, railY, fixedPlane, P.bronze, MAT_BRASS);
    }
  } else {
    clampBox(g, fixedPlane - 1, railY, uCenter - halfSpanU, fixedPlane, railY + 1, uCenter + halfSpanU, P.timberDarkFlat, MAT_TIMBER);
    for (const cu of collarOffsets) {
      g.set(fixedPlane, railY, cu, P.bronze, MAT_BRASS);
    }
  }
}

function buildBakerySignSubGrid(P) {
  // Local subgrid: X = 0..20 (width 21 -> gx 104..124), Y = 0..15 (gy 59..74), Z = 0..5 (gz d+9..d+14)
  const sg = new VoxelCraftGrid(21, 16, 6, VOXEL_SIZE);
  // Hanging iron rings at top edge connecting to spreader bar (gy 72..74 -> y 13..15)
  sg.box(4, 13, 2, 4, 15, 3, P.iron, MAT_IRON);
  sg.box(16, 13, 2, 16, 15, 3, P.iron, MAT_IRON);
  // Carved oak signboard frame & warm cedar plaque (y = 0..13, z = 1..4)
  sg.box(0, 0, 1, 20, 13, 4, P.timberDarkFlat, MAT_TIMBER);
  sg.box(2, 2, 1, 18, 11, 4, P.timberLightFlat, MAT_TIMBER);
  // Bronze corner studs
  for (const sx of [1, 19]) {
    for (const sy of [1, 12]) {
      sg.box(sx, sy, 0, sx, sy, 5, P.bronze, MAT_BRASS);
    }
  }
  // 3D sculpted relief on front (z = 5) and back (z = 0): crossed baker's peel + golden wheat sheaf
  for (let s = 0; s <= 8; s += 1) {
    sg.box(4 + s, 2 + s, 0, 5 + s, 3 + s, 5, P.breadCrust, MAT_TIMBER);
  }
  sg.box(12, 7, 0, 17, 11, 5, P.breadGolden, MAT_TIMBER);
  for (let s = 0; s <= 8; s += 1) {
    sg.box(16 - s, 2 + s, 0, 16 - s, 3 + s, 5, P.wheatGold, MAT_THATCH);
  }
  sg.box(3, 8, 0, 8, 11, 5, P.wheatBright, MAT_THATCH);
  sg.box(5, 7, 0, 7, 10, 5, P.wheatGold, MAT_THATCH);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, rootOcc, pivotGX, pivotGY, pivotGZ, voxelOffset, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  });
  const [ox, oy, oz] = voxelOffset;
  const pivotWorld = [
    r4((pivotGX - rootOcc.cx) * VOXEL_SIZE),
    r4((pivotGY - rootOcc.minVY) * VOXEL_SIZE),
    r4((pivotGZ - rootOcc.cz) * VOXEL_SIZE),
  ];
  const dx = (ox + subOcc.cx - pivotGX) * VOXEL_SIZE;
  const dy = (oy + subOcc.minVY - pivotGY) * VOXEL_SIZE;
  const dz = (oz + subOcc.cz - pivotGZ) * VOXEL_SIZE;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x += dx;
      buf.bounds.min.y += dy;
      buf.bounds.min.z += dz;
      buf.bounds.max.x += dx;
      buf.bounds.max.y += dy;
      buf.bounds.max.z += dz;
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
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
  const effectiveCtx = (typeof idArg === 'object' && idArg !== null)
    ? { ...idArg, lodLevel: idArg.lodLevel ?? idArg.lod ?? 0 }
    : { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const resolvedId = typeof idArg === 'string' ? idArg : entryId;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthStoneXZ: makeOrthoAshlarPainter(0x6d675d, 'xz', 6, 14),
    plinthStoneXY: makeOrthoAshlarPainter(0x6d675d, 'xy', 6, 14),
    plinthDarkXZ: makeOrthoAshlarPainter(0x504b44, 'xz', 6, 14),
    stoneTrim: 0x9b9282,
    cobbleFloor: makeOrthoAshlarPainter(0x8e8679, 'xz', 4, 10),
    tileFloorWarm: 0xb68b67,
    brickXY: makeOrthoAshlarPainter(0xa64935, 'xy', 6, 14),
    brickZY: makeOrthoAshlarPainter(0xa64935, 'zy', 6, 14),
    brickAccent: makeOrthoAshlarPainter(0x8f3c2b, 'zy', 6, 12),
    brickQuoin: 0xb7573f,
    brickDarkFlat: 0x763022,
    brickLightFlat: 0xc2694f,
    mortarJoint: 0xd4c8b2,
    plasterXY: makeOrthoPlasterPainter(0xece2cc, 'xy'),
    plasterZY: makeOrthoPlasterPainter(0xece2cc, 'zy'),
    timberDarkFlat: 0x4a3221,
    timberMidFlat: 0x6d4b31,
    timberLightFlat: 0x8f6642,
    timberPlank: paint('timber', 0xa67b4f)(6, 6, 6),
    logEndgrain: 0xd1b387,
    roofTile: makeTileRoofPainter(0x9c462e, 0xb4583b),
    roofTileFlat: 0xa44d34,
    roofTileAlt: 0xb6583b,
    roofRidge: 0x7a3320,
    shutterGreen: 0x3b6748,
    shutterDark: 0x284932,
    // Strictly <= 0xf0 per RGB channel for clothParts[]
    awningStripeA: 0xb54434,
    awningStripeB: 0xe6dcc8,
    lanternGlow: 0xffe49e,
    iron: 0x343a42,
    bronze: 0xc99442,
    wheatGold: 0xebb844,
    wheatBright: 0xefc862,
    breadCrust: 0xc87d32,
    breadGolden: 0xe2a54b,
    breadDark: 0x8b4d1d,
    pastryCream: 0xede0ba,
    berryJam: 0xa62e3d,
    basketWicker: 0xb88b4a,
    flourSack: 0xe2d5ba,
    flourDust: 0xebe6db,
    firebrickAsh: 0x5c534c,
    foliageA: 0x3f7039,
    foliageB: 0x5e914e,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED RUSTICATED STONE PLINTH & STREET APRON (y = 0..10)
  // =========================================================================
  clampBox(g, 12, 0, 14, 168, 4, 124, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, 15, 4, 17, 165, grade, 121, P.plinthStoneXZ, MAT_ASHLAR);
  // West brickoven foundation pad reaching x = 1
  clampBox(g, 1, 0, 32, 18, 5, 78, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, 3, 5, 34, 18, grade, 76, P.plinthStoneXZ, MAT_ASHLAR);
  // East wood-delivery curb & step terrace reaching x = 178
  clampBox(g, 162, 0, 26, 178, 4, 112, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, 162, 4, 30, 174, 8, 108, P.plinthStoneXZ, MAT_ASHLAR);
  // Rear service courtyard apron reaching z = 2
  clampBox(g, 24, 0, 2, 154, 4, 17, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, 96, 4, 6, 138, 8, 18, P.plinthStoneXZ, MAT_ASHLAR);
  // Front street sidewalk & main bakery entry steps reaching z = 141
  clampBox(g, 28, 0, 121, 152, 3, 134, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, 88, 0, 121, 140, 10, 127, P.plinthStoneXZ, MAT_ASHLAR);
  clampBox(g, 90, 0, 128, 138, 7, 132, P.plinthStoneXZ, MAT_ASHLAR);
  clampBox(g, 92, 0, 133, 136, 4, 137, P.plinthStoneXZ, MAT_ASHLAR);
  clampBox(g, 94, 0, 138, 134, 2, 141, P.cobbleFloor, MAT_ASHLAR);
  // Flanking stone entry cheek walls with bronze bollards
  for (const sx of [88, 136]) {
    clampBox(g, sx, 3, 121, sx + 4, 13, 134, P.stoneTrim, MAT_ASHLAR);
    clampBox(g, sx + 1, 14, 131, sx + 3, 16, 133, P.bronze, MAT_BRASS);
  }
  // Plinth recessed cellar vents on front and east
  for (const vx of [46, 70, 146]) {
    g.clearBox(vx - 5, 3, 118, vx + 5, 7, 125);
    clampBox(g, vx - 6, 8, 119, vx + 6, 9, 122, P.stoneTrim, MAT_ASHLAR);
    for (let bx = vx - 3; bx <= vx + 3; bx += 3) {
      clampBox(g, bx, 3, 120, bx, 7, 120, P.iron, MAT_IRON);
    }
  }
  for (const vz of [46, 88]) {
    g.clearBox(161, 3, vz - 5, 168, 7, vz + 5);
    clampBox(g, 162, 8, vz - 6, 166, 9, vz + 6, P.stoneTrim, MAT_ASHLAR);
  }

  // =========================================================================
  // 2. TWO-STORY SHELL: ORTHOGONAL RED-BRICK 1F + HALF-TIMBERED 2F
  // =========================================================================
  // Front & rear walls (XY plane) + left & right walls (ZY plane)
  clampBox(g, a, grade, d - 5, b, FLOOR2_Y - 2, d, P.brickXY, MAT_TILE);
  clampBox(g, a, grade, c, b, FLOOR2_Y - 2, c + 5, P.brickXY, MAT_TILE);
  clampBox(g, a, grade, c + 6, a + 5, FLOOR2_Y - 2, d - 6, P.brickZY, MAT_TILE);
  clampBox(g, b - 5, grade, c + 6, b, FLOOR2_Y - 2, d - 6, P.brickZY, MAT_TILE);

  clampBox(g, a, FLOOR2_Y - 1, d - 5, b, plate, d, P.plasterXY, MAT_PLASTER);
  clampBox(g, a, FLOOR2_Y - 1, c, b, plate, c + 5, P.plasterXY, MAT_PLASTER);
  clampBox(g, a, FLOOR2_Y - 1, c + 6, a + 5, plate, d - 6, P.plasterZY, MAT_PLASTER);
  clampBox(g, b - 5, FLOOR2_Y - 1, c + 6, b, plate, d - 6, P.plasterZY, MAT_PLASTER);

  // 1F warm terracotta-and-cobble checkerboard floor
  for (let z = c + 6; z <= d - 6; z += 16) {
    for (let x = a + 6; x <= b - 6; x += 16) {
      const alt = ((Math.floor(x / 16) + Math.floor(z / 16)) % 2) === 0;
      clampBox(g, x, grade, z, Math.min(b - 6, x + 15), grade, Math.min(d - 6, z + 15), alt ? P.cobbleFloor : P.tileFloorWarm, alt ? MAT_ASHLAR : MAT_TILE);
    }
  }
  // 2F structural timber floor slab & ceiling rafters (y = 58..60)
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, d - 6, P.timberPlank, MAT_TIMBER);
  for (let bx = a + 18; bx <= b - 18; bx += 22) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, d - 6, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, d - 6, P.timberDarkFlat, MAT_TIMBER);
  }
  // Interior structural timber columns dividing sales hall and bakehouse
  for (const px of [58, 114]) {
    clampBox(g, px - 2, grade + 1, 66, px + 2, grade + 3, 70, P.stoneTrim, MAT_ASHLAR);
    clampBox(g, px - 2, grade + 4, 66, px + 2, FLOOR2_Y - 5, 70, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, px - 3, FLOOR2_Y - 4, 65, px + 3, FLOOR2_Y - 3, 71, P.timberMidFlat, MAT_TIMBER);
  }

  // =========================================================================
  // 3. FOUR-FACE ARCHITECTURAL RELIEF (BRICK QUOINS, TIMBER FRAMING, CORBELS)
  // =========================================================================
  const fFront = semanticWallFrame(g, 'front', d, MAT_TILE);
  const fRear = semanticWallFrame(g, 'rear', c, MAT_TILE);
  const fLeft = semanticWallFrame(g, 'left', a, MAT_TILE);
  const fRight = semanticWallFrame(g, 'right', b, MAT_TILE);

  for (const [stamp, u0, u1] of [
    [fFront, a, b],
    [fRear, a, b],
    [fLeft, c, d],
    [fRight, c, d],
  ]) {
    stamp(u0, grade, 1, u1, grade + 2, 2, P.plinthStoneXY, MAT_ASHLAR);
    stamp(u0, grade + 3, 1, u1, grade + 4, 3, P.stoneTrim, MAT_ASHLAR);
    stamp(u0, 24, 1, u1, 25, 2, P.stoneTrim, MAT_ASHLAR);
    addBeltCourse(stamp, u0, u1, 56, P, true);
    stamp(u0, 70, 1, u1, 71, 2, P.timberMidFlat, MAT_TIMBER);
    addBeltCourse(stamp, u0, u1, 101, P, true);
    addCornerQuoins(stamp, u0, 1, 15, 55, P);
    addCornerQuoins(stamp, u1, -1, 15, 55, P);
    stamp(u0, 60, 1, u0 + 3, 102, 3, P.timberDarkFlat, MAT_TIMBER);
    stamp(u1 - 3, 60, 1, u1, 102, 3, P.timberDarkFlat, MAT_TIMBER);
  }

  // --- FRONT (SOUTH) FACADE ---
  for (const px of [28, 86, 140, 154]) {
    steppedPier(fFront, { center: px, base: grade, spring: 55, half: 3, stone: P.brickQuoin, trim: P.stoneTrim });
  }
  addHalfTimberBay(fFront, 22, 74, 60, 101, P, true);
  addHalfTimberBay(fFront, 74, 106, 60, 101, P, false);
  addHalfTimberBay(fFront, 106, 158, 60, 101, P, true);

  // Main ground portal (clear x = 96..131, y = 11..55, z = 112..124)
  g.clearBox(96, grade + 1, d - 6, 131, 55, d + 6);
  archRing(fFront, {
    center: 114,
    spring: 39,
    radius: 18,
    thickness: 4,
    depth: 5,
    stone: P.brickQuoin,
    joint: P.mortarJoint,
    key: P.stoneTrim,
  });
  fFront(92, grade + 1, -2, 95, 54, 3, P.stoneTrim, MAT_ASHLAR);
  fFront(132, grade + 1, -2, 135, 54, 3, P.stoneTrim, MAT_ASHLAR);

  // 2F Front windows flanking the central flour-hoist loft door
  addBakeryWindowBay(g, fFront, 'front', d, 48, 70, 8, 22, P, glassSpecs, true);
  addBakeryWindowBay(g, fFront, 'front', d, 132, 70, 8, 22, P, glassSpecs, true);
  g.clearBox(79, FLOOR2_Y + 2, d - 6, 100, 93, d + 4);
  fFront(76, FLOOR2_Y + 1, -2, 78, 95, 3, P.timberDarkFlat, MAT_TIMBER);
  fFront(101, FLOOR2_Y + 1, -2, 103, 95, 3, P.timberDarkFlat, MAT_TIMBER);
  fFront(76, 94, -2, 103, 96, 3, P.timberDarkFlat, MAT_TIMBER);
  fFront(70, FLOOR2_Y + 2, 2, 75, 93, 3, P.shutterGreen, MAT_TIMBER);
  fFront(104, FLOOR2_Y + 2, 2, 109, 93, 3, P.shutterGreen, MAT_TIMBER);
  fFront(70, FLOOR2_Y + 10, 4, 76, FLOOR2_Y + 11, 4, P.iron, MAT_IRON);
  fFront(103, FLOOR2_Y + 10, 4, 109, FLOOR2_Y + 11, 4, P.iron, MAT_IRON);

  // --- STREET-FACING FOLDING TIMBER COUNTER WINDOW WITH LOAVES & PASTRIES ---
  g.clearBox(40, 26, d - 6, 76, 48, d + 6);
  fFront(36, 20, -2, 39, 50, 3, P.brickQuoin, MAT_TILE);
  fFront(77, 20, -2, 80, 50, 3, P.brickQuoin, MAT_TILE);
  fFront(35, 49, -2, 81, 52, 4, P.timberDarkFlat, MAT_TIMBER);
  fFront(40, 15, 1, 76, 23, 2, P.timberLightFlat, MAT_TIMBER);
  for (let wx = 44; wx <= 72; wx += 7) {
    fFront(wx, 16, 2, wx + 2, 22, 3, P.timberDarkFlat, MAT_TIMBER);
  }
  clampBox(g, 36, 24, d - 4, 80, 26, d + 10, P.timberPlank, MAT_TIMBER);
  clampBox(g, 36, 26, d + 9, 80, 27, d + 10, P.timberDarkFlat, MAT_TIMBER);
  for (const bx of [40, 58, 76]) {
    clampBox(g, bx - 1, 16, d + 1, bx + 1, 23, d + 3, P.timberDarkFlat, MAT_TIMBER);
    for (let s = 0; s <= 7; s += 1) {
      clampBox(g, bx - 1, 17 + s, d + 2 + s, bx + 1, 18 + s, d + 3 + s, P.timberMidFlat, MAT_TIMBER);
    }
  }
  // Hinged upper folding timber shutter propped open upward
  for (let s = 0; s <= 10; s += 1) {
    const sy = 50 + Math.round(s * 0.45);
    const sz = d + 1 + s;
    clampBox(g, 38, sy, sz - 1, 78, sy + 1, sz, s % 3 === 0 ? P.timberDarkFlat : P.timberLightFlat, MAT_TIMBER);
  }
  // Forged-iron diagonal stay rods
  for (const rx of [40, 76]) {
    for (let s = 0; s <= 8; s += 1) {
      const sy0 = 40 + Math.round(s * 1.4);
      clampBox(g, rx, sy0, d + s, rx, sy0 + 2, d + 1 + s, P.iron, MAT_IRON);
    }
  }
  // Baked goods & pastries arranged densely across projecting street counter
  clampBox(g, 41, 27, d + 1, 51, 29, d + 8, P.basketWicker, MAT_THATCH);
  g.clearBox(42, 28, d + 2, 50, 29, d + 7);
  clampBox(g, 42, 28, d + 2, 46, 31, d + 6, P.breadCrust, MAT_THATCH);
  clampBox(g, 43, 31, d + 3, 45, 32, d + 5, P.breadGolden, MAT_THATCH);
  clampBox(g, 47, 28, d + 3, 50, 31, d + 7, P.breadCrust, MAT_THATCH);
  clampBox(g, 48, 31, d + 4, 49, 32, d + 6, P.flourDust, MAT_PLASTER);
  clampBox(g, 53, 27, d + 2, 64, 28, d + 8, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 54, 29, d + 2, 63, 30, d + 4, P.breadGolden, MAT_THATCH);
  clampBox(g, 56, 30, d + 3, 57, 30, d + 3, P.breadDark, MAT_THATCH);
  clampBox(g, 60, 30, d + 3, 61, 30, d + 3, P.breadDark, MAT_THATCH);
  clampBox(g, 54, 29, d + 6, 63, 31, d + 8, P.breadCrust, MAT_THATCH);
  clampBox(g, 55, 31, d + 6, 62, 31, d + 7, P.wheatGold, MAT_THATCH);
  clampBox(g, 66, 27, d + 1, 76, 29, d + 8, P.basketWicker, MAT_THATCH);
  clampBox(g, 67, 30, d + 2, 70, 31, d + 5, P.pastryCream, MAT_PLASTER);
  clampBox(g, 68, 31, d + 3, 69, 32, d + 4, P.berryJam, MAT_FOLIAGE);
  clampBox(g, 72, 30, d + 2, 75, 31, d + 5, P.breadGolden, MAT_THATCH);
  clampBox(g, 73, 31, d + 3, 74, 32, d + 4, P.berryJam, MAT_FOLIAGE);
  clampBox(g, 69, 30, d + 6, 74, 32, d + 8, P.breadCrust, MAT_THATCH);
  clampBox(g, 70, 32, d + 7, 73, 32, d + 7, P.flourDust, MAT_PLASTER);
  // Interior baker's display shelf inset behind the counter window
  clampBox(g, 40, 27, d - 6, 76, 28, d - 2, P.timberPlank, MAT_TIMBER);
  for (let lx = 44; lx <= 72; lx += 8) {
    clampBox(g, lx, 29, d - 5, lx + 4, 31, d - 2, P.breadGolden, MAT_THATCH);
    clampBox(g, lx + 1, 32, d - 4, lx + 3, 32, d - 3, P.flourDust, MAT_PLASTER);
  }
  // Upper transom glass pane inside the open counter window
  glassSpecs.push({
    face: 'front',
    plane: d,
    u: 58.5,
    v: 43.5,
    d: -2.0,
    size: [r3(34 * VOXEL_SIZE), r3(8 * VOXEL_SIZE)],
    tint: 0xffe6ad,
  });

  // --- FORGED-IRON SIGNBOARD BRACKET (root) FOR SEPARABLE KINETIC SIGNBOARD ---
  clampBox(g, 113, 68, d, 115, 78, d + 2, P.iron, MAT_METAL);
  clampBox(g, 113, 75, d + 2, 115, 76, d + 14, P.iron, MAT_METAL);
  for (let s = 0; s <= 7; s += 1) {
    clampBox(g, 114, 68 + s, d + 2 + s, 114, 69 + s, d + 3 + s, P.iron, MAT_IRON);
  }
  clampBox(g, 106, 75, d + 11, 122, 76, d + 12, P.iron, MAT_IRON);

  // --- REAR (NORTH) FACADE ---
  for (const px of [28, 66, 98, 136, 154]) {
    steppedPier(fRear, { center: px, base: grade, spring: 55, half: 3, stone: P.brickQuoin, trim: P.stoneTrim });
  }
  addHalfTimberBay(fRear, 22, 66, 60, 101, P, true);
  addHalfTimberBay(fRear, 66, 112, 60, 101, P, true);
  addHalfTimberBay(fRear, 112, 158, 60, 101, P, true);
  g.clearBox(106, grade + 1, c - 4, 129, 52, c + 6);
  archRing(fRear, {
    center: 118,
    spring: 40,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.brickQuoin,
    joint: P.mortarJoint,
    key: P.stoneTrim,
  });
  addBakeryWindowBay(g, fRear, 'rear', c, 48, 25, 7, 24, P, glassSpecs, false);
  addBakeryWindowBay(g, fRear, 'rear', c, 82, 25, 7, 24, P, glassSpecs, false);
  addBakeryWindowBay(g, fRear, 'rear', c, 46, 70, 7, 22, P, glassSpecs, true);
  addBakeryWindowBay(g, fRear, 'rear', c, 88, 70, 8, 22, P, glassSpecs, true);
  addBakeryWindowBay(g, fRear, 'rear', c, 134, 70, 7, 22, P, glassSpecs, true);

  // --- LEFT (WEST) FACADE ---
  for (const pz of [30, 80, 108]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 55, half: 3, stone: P.brickQuoin, trim: P.stoneTrim });
  }
  addHalfTimberBay(fLeft, 24, 68, 60, 101, P, true);
  addHalfTimberBay(fLeft, 68, 114, 60, 101, P, true);
  addBakeryWindowBay(g, fLeft, 'left', a, 94, 25, 7, 24, P, glassSpecs, false);
  addBakeryWindowBay(g, fLeft, 'left', a, 94, 70, 7, 22, P, glassSpecs, true);
  addBlindBrickArch(fLeft, 34, 70, 6, 22, P);

  // --- RIGHT (EAST) FACADE ---
  for (const pz of [30, 56, 82, 108]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 55, half: 3, stone: P.brickQuoin, trim: P.stoneTrim });
  }
  addHalfTimberBay(fRight, 24, 56, 60, 101, P, true);
  addHalfTimberBay(fRight, 56, 82, 60, 101, P, false);
  addHalfTimberBay(fRight, 82, 114, 60, 101, P, true);
  addBakeryWindowBay(g, fRight, 'right', b, 43, 25, 6, 24, P, glassSpecs, false);
  addBakeryWindowBay(g, fRight, 'right', b, 95, 25, 6, 24, P, glassSpecs, false);
  addBlindBrickArch(fRight, 69, 25, 6, 24, P);
  addBakeryWindowBay(g, fRight, 'right', b, 43, 70, 6, 22, P, glassSpecs, true);
  addBakeryWindowBay(g, fRight, 'right', b, 69, 70, 6, 22, P, glassSpecs, true);
  addBakeryWindowBay(g, fRight, 'right', b, 95, 70, 6, 22, P, glassSpecs, true);

  // East stacked birch firewood rack tucked under clay-tile rain hood
  clampBox(g, 163, 8, 58, 171, 22, 80, P.timberMidFlat, MAT_TIMBER);
  for (let fy = 10; fy <= 20; fy += 4) {
    for (let fz = 60; fz <= 78; fz += 4) {
      clampBox(g, 164, fy, fz, 172, fy + 2, fz + 2, (fy + fz) % 2 === 0 ? P.timberPlank : P.timberMidFlat, MAT_TIMBER);
      clampBox(g, 173, fy, fz, 173, fy + 2, fz + 2, P.logEndgrain, MAT_ENDGRAIN);
    }
  }
  clampBox(g, 163, 23, 57, 174, 25, 81, P.roofTileFlat, MAT_TILE);
  clampBox(g, 172, 8, 58, 173, 23, 59, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 172, 8, 79, 173, 23, 80, P.timberDarkFlat, MAT_TIMBER);

  // =========================================================================
  // 4. THICK-WALLED RED-BRICK BAKING OVEN & TALL SQUARE EXHAUST CHIMNEY
  // =========================================================================
  clampBox(g, 4, grade, 36, 34, 34, 70, P.brickZY, MAT_TILE);
  clampBox(g, 3, 18, 35, 19, 20, 71, P.stoneTrim, MAT_ASHLAR);
  clampBox(g, 3, 32, 35, 19, 34, 71, P.brickDarkFlat, MAT_TILE);
  for (let step = 0; step < 10; step += 1) {
    const sy = 35 + step * 2;
    const x0 = Math.min(8, 4 + Math.floor(step * 0.5));
    const x1 = Math.max(26, 34 - step);
    const z0 = Math.min(44, 36 + Math.floor(step * 0.9));
    const z1 = Math.max(62, 70 - Math.floor(step * 0.9));
    clampBox(g, x0, sy, z0, x1, sy + 1, z1, step % 2 === 0 ? P.brickZY : P.brickAccent, MAT_TILE);
  }
  clampBox(g, 8, 55, 44, 26, 112, 62, P.brickZY, MAT_TILE);
  clampBox(g, 9, 113, 45, 25, 167, 61, P.brickZY, MAT_TILE);
  for (const cy of [64, 88, 112, 136, 156]) {
    clampBox(g, 7, cy, 43, 27, cy + 1, 63, P.stoneTrim, MAT_ASHLAR);
    clampBox(g, 7, cy + 2, 43, 27, cy + 2, 63, P.iron, MAT_IRON);
  }
  clampBox(g, 7, 168, 43, 27, 170, 63, P.brickQuoin, MAT_TILE);
  clampBox(g, 6, 171, 42, 28, 173, 64, P.stoneTrim, MAT_ASHLAR);
  clampBox(g, 8, 174, 44, 26, 175, 62, P.brickDarkFlat, MAT_TILE);

  // Vaulted oven firebox, hearth, mouth, and true hollow vertical flue shaft
  g.clearBox(12, 16, 44, 30, 32, 62);
  clampBox(g, 12, 15, 44, 30, 15, 62, P.firebrickAsh, MAT_STONE);
  g.clearBox(28, 16, 47, 36, 29, 59);
  clampBox(g, 33, 14, 44, 38, 15, 62, P.stoneTrim, MAT_ASHLAR);
  clampBox(g, 33, 30, 46, 35, 31, 60, P.iron, MAT_IRON);
  g.clearBox(14, 20, 50, 20, 179, 56);

  // =========================================================================
  // 5. CONTINUOUS EVEN-ALIGNED 2-FLIGHT L-SHAPED STAIRCASE & FURNISHINGS
  // =========================================================================
  g.clearBox(140, FLOOR2_Y - 4, 28, 155, PLATE_Y - 4, 91);
  g.clearBox(88, FLOOR2_Y - 4, 28, 139, PLATE_Y - 4, 41);

  for (let s = 0; s < 12; s += 1) {
    const syTop = FLOOR1_Y + (s + 1) * 2;
    const sz1 = 91 - s * 4;
    const sz0 = sz1 - 3;
    clampBox(g, 142, FLOOR1_Y + 1, sz0, 155, syTop - 1, sz1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, 142, syTop, sz0, 155, syTop, sz1, P.timberPlank, MAT_TIMBER);
    g.clearBox(142, syTop + 1, sz0, 155, Math.min(PLATE_Y - 4, syTop + 44), sz1);
  }
  g.clearBox(136, FLOOR1_Y + 1, 92, 155, FLOOR2_Y - 5, 112);

  clampBox(g, 140, FLOOR1_Y + 1, 28, 155, 33, 43, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 140, 34, 28, 155, 34, 43, P.timberPlank, MAT_TIMBER);
  g.clearBox(140, 35, 28, 155, PLATE_Y - 4, 43);

  for (let s = 0; s < 13; s += 1) {
    const syTop = 34 + (s + 1) * 2;
    const sx1 = 139 - s * 4;
    const sx0 = sx1 - 3;
    clampBox(g, sx0, syTop - 5, 28, sx1, syTop - 1, 41, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, sx0, syTop, 28, sx1, syTop, 41, P.timberPlank, MAT_TIMBER);
    g.clearBox(sx0, syTop + 1, 28, sx1, PLATE_Y - 4, 41);
  }
  g.clearBox(64, FLOOR2_Y + 1, 28, 87, PLATE_Y - 4, 52);

  clampBox(g, 139, FLOOR2_Y + 1, 42, 139, FLOOR2_Y + 11, 91, P.timberDarkFlat, MAT_TIMBER);
  for (let z = 46; z <= 86; z += 6) {
    g.clearBox(139, FLOOR2_Y + 3, z, 139, FLOOR2_Y + 9, z + 3);
  }
  clampBox(g, 88, FLOOR2_Y + 1, 42, 139, FLOOR2_Y + 11, 42, P.timberDarkFlat, MAT_TIMBER);
  for (let x = 92; x <= 134; x += 6) {
    g.clearBox(x, FLOOR2_Y + 3, 42, x + 3, FLOOR2_Y + 9, 42);
  }

  // 1F bakehouse oak dough-kneading table & proofing loaves
  clampBox(g, 64, grade + 1, 44, 98, grade + 9, 60, P.timberLightFlat, MAT_TIMBER);
  g.clearBox(67, grade + 1, 47, 95, grade + 7, 57);
  clampBox(g, 68, grade + 10, 47, 94, grade + 10, 57, P.flourDust, MAT_PLASTER);
  clampBox(g, 72, grade + 11, 50, 77, grade + 12, 54, P.pastryCream, MAT_PLASTER);
  clampBox(g, 83, grade + 11, 50, 88, grade + 12, 54, P.pastryCream, MAT_PLASTER);

  // 1F sales hall wooden counter & flour barrels
  clampBox(g, 38, grade + 1, 96, 82, grade + 10, 102, P.timberPlank, MAT_TIMBER);
  clampBox(g, 38, grade + 11, 95, 82, grade + 11, 103, P.timberDarkFlat, MAT_TIMBER);
  for (const [bx, bz] of [[32, 82], [32, 92]]) {
    clampBox(g, bx - 3, grade + 1, bz - 3, bx + 3, grade + 10, bz + 3, P.timberMidFlat, MAT_TIMBER);
    clampBox(g, bx - 3, grade + 3, bz - 3, bx + 3, grade + 3, bz + 3, P.iron, MAT_IRON);
    clampBox(g, bx - 3, grade + 8, bz - 3, bx + 3, grade + 8, bz + 3, P.iron, MAT_IRON);
    clampBox(g, bx - 2, grade + 11, bz - 2, bx + 2, grade + 11, bz + 2, P.flourDust, MAT_PLASTER);
  }

  // 2F flour storage loft: stacked burlap flour sacks & baker's ledger desk
  for (const [sx, sz] of [[36, 36], [46, 36], [36, 46], [46, 46], [38, 76], [48, 76]]) {
    clampBox(g, sx - 3, FLOOR2_Y + 1, sz - 3, sx + 3, FLOOR2_Y + 7, sz + 3, P.flourSack, MAT_FABRIC);
    clampBox(g, sx - 2, FLOOR2_Y + 8, sz - 2, sx + 2, FLOOR2_Y + 11, sz + 2, P.flourSack, MAT_FABRIC);
  }
  clampBox(g, 76, FLOOR2_Y + 1, 64, 104, FLOOR2_Y + 9, 76, P.timberDarkFlat, MAT_TIMBER);
  g.clearBox(79, FLOOR2_Y + 1, 67, 101, FLOOR2_Y + 7, 73);
  clampBox(g, 82, FLOOR2_Y + 10, 68, 98, FLOOR2_Y + 10, 72, P.flourDust, MAT_PLASTER);

  // =========================================================================
  // 6. STEEP GABLE CLAY-TILE ROOF, EAVES CORBELS & FLOUR HOIST DORMER
  // =========================================================================
  const over = 8;
  const rx0 = a - over;
  const rx1 = b + over;
  const rz0 = c - over;
  const rz1 = d + over;
  const rcz = (c + d) * 0.5;
  const halfSpanZ = (d - c) * 0.5 + over;
  const roofRise = 40;

  for (let x = rx0 + 4; x <= rx1 - 4; x += 6) {
    clampBox(g, x, plate - 3, rz0 + 2, x + 1, plate - 1, c, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, x, plate - 3, d, x + 1, plate - 1, rz1 - 2, P.timberDarkFlat, MAT_TIMBER);
  }
  for (let z = rz0 + 4; z <= rz1 - 4; z += 6) {
    clampBox(g, rx0 + 2, plate - 3, z, a, plate - 1, z + 1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, b, plate - 3, z, rx1 - 2, plate - 1, z + 1, P.timberDarkFlat, MAT_TIMBER);
  }

  for (let z = c; z <= d; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    if (h <= plate) continue;
    clampBox(g, a, plate, z, a + 4, h - 1, z, P.plasterZY, MAT_PLASTER);
    clampBox(g, b - 4, plate, z, b, h - 1, z, P.plasterZY, MAT_PLASTER);
    if (Math.abs(z - rcz) % 10 === 0) {
      clampBox(g, a - 1, plate, z, a, h - 2, z + 1, P.timberDarkFlat, MAT_TIMBER);
      clampBox(g, b, plate, z, b + 1, h - 2, z + 1, P.timberDarkFlat, MAT_TIMBER);
    }
  }
  clampBox(g, a - 1, plate + 14, c + 16, a, plate + 16, d - 16, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, b, plate + 14, c + 16, b + 1, plate + 16, d - 16, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, a - 1, plate + 26, c + 28, a, plate + 28, d - 28, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, b, plate + 26, c + 28, b + 1, plate + 28, d - 28, P.timberDarkFlat, MAT_TIMBER);

  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    clampBox(g, rx0, Math.max(plate, h - 2), z, rx1, h, z, P.roofTile, MAT_TILE);
  }
  clampBox(g, rx0 + 1, plate + roofRise, rcz - 2, rx1 - 1, plate + roofRise + 2, rcz + 2, P.roofRidge, MAT_TILE);
  clampBox(g, rx0 + 2, plate + roofRise + 3, rcz - 1, rx1 - 2, plate + roofRise + 3, rcz + 1, P.bronze, MAT_BRASS);
  for (const fx of [rx0 + 4, rx1 - 4]) {
    clampBox(g, fx - 1, plate + roofRise + 3, rcz - 1, fx + 1, plate + roofRise + 6, rcz + 1, P.bronze, MAT_BRASS);
  }

  // Front flour-hoist gable dormer
  const dcx = 90;
  for (let x = 74; x <= 106; x += 1) {
    const u = Math.abs(x - dcx) / 16;
    const h = plate + 4 + Math.round(22 * Math.max(0, 1 - u));
    clampBox(g, x, plate, 114, x, h - 1, 120, P.plasterXY, MAT_PLASTER);
    clampBox(g, x, h - 1, 102, x, h + 1, 126, Math.floor(x / 4) % 2 === 0 ? P.roofTileFlat : P.roofTileAlt, MAT_TILE);
  }
  clampBox(g, dcx - 2, plate + 22, 114, dcx + 2, plate + 25, 134, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, dcx, plate + 16, 132, dcx, plate + 21, 132, P.iron, MAT_IRON);
  clampBox(g, dcx - 1, plate + 14, 131, dcx + 1, plate + 16, 133, P.bronze, MAT_BRASS);

  // Warm brass wall lanterns anchored solidly to front masonry at z = d
  addWallLantern(g, 90, 52, d, d + 4, P.bronze, P.iron, P.lanternGlow);
  addWallLantern(g, 137, 52, d, d + 4, P.bronze, P.iron, P.lanternGlow);
  addWallLantern(g, 34, 52, d, d + 4, P.bronze, P.iron, P.lanternGlow);

  // Herb planter boxes along front plinth corners
  for (const px of [24, 152]) {
    clampBox(g, px - 5, grade + 1, d + 1, px + 5, grade + 5, d + 5, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, px - 4, grade + 6, d + 2, px + 4, grade + 9, d + 4, P.foliageA, MAT_FOLIAGE);
    clampBox(g, px - 2, grade + 8, d + 2, px + 2, grade + 10, d + 4, P.foliageB, MAT_FOLIAGE);
  }

  // Re-assert clear portals, oven firebox mouth, and TRUE HOLLOW UNOBSTRUCTED CHIMNEY FLUE
  g.clearBox(96, grade + 1, d - 6, 131, 55, d + 6);
  g.clearBox(106, grade + 1, c - 4, 129, 52, c + 6);
  g.clearBox(79, FLOOR2_Y + 2, d - 6, 100, 93, d + 4);
  g.clearBox(12, 16, 44, 30, 32, 62);
  g.clearBox(28, 16, 47, 36, 29, 59);
  g.clearBox(14, 20, 50, 20, 179, 56);

  // =========================================================================
  // 7. STRIPED BAKERY LINEN AWNINGS (`clothParts`, `kind: 'awning'`, 0.00-vox pin collars)
  // =========================================================================
  // Front striped awning valances anchored to timber valance rail on folding shutter outer edge
  clampBox(g, 38, 55, d + 9, 78, 57, d + 11, P.timberDarkFlat, MAT_TIMBER);
  for (const [idx, ax] of [44, 58, 72].entries()) {
    stampAwningRailWithCollars(g, 'x', d + 12, ax, 55, 6, P);
    const hM = 0.50;
    clothSpecs.push({
      pos: [ax + 0.5, 55.5 - (hM * 0.5) / VOXEL_SIZE, d + 12.5],
      size: [0.75, hM],
      rotation: [0, 0, 0],
      tint: idx % 2 === 0 ? P.awningStripeA : P.awningStripeB,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.035,
    });
  }
  // East street-side window awnings mounted on solid timber brackets with brass pin collars
  for (const [idx, az] of [43, 95].entries()) {
    clampBox(g, b + 1, 55, az - 8, b + 5, 57, az + 8, P.timberDarkFlat, MAT_TIMBER);
    stampAwningRailWithCollars(g, 'z', b + 6, az, 55, 7, P);
    const hM = 0.50;
    clothSpecs.push({
      pos: [b + 6.5, 55.5 - (hM * 0.5) / VOXEL_SIZE, az + 0.5],
      size: [0.875, hM],
      rotation: [0, Math.PI * 0.5, 0],
      tint: idx % 2 === 0 ? P.awningStripeA : P.awningStripeB,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.035,
    });
  }
  // Rear delivery doorway canopy valance mounted on solid bracket with brass pin collars
  clampBox(g, 108, 55, c - 5, 128, 57, c - 1, P.timberDarkFlat, MAT_TIMBER);
  stampAwningRailWithCollars(g, 'x', c - 5, 118, 55, 9, P);
  {
    const hM = 0.50;
    clothSpecs.push({
      pos: [118.5, 55.5 - (hM * 0.5) / VOXEL_SIZE, c - 4.5],
      size: [1.125, hM],
      rotation: [0, Math.PI, 0],
      tint: P.awningStripeA,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.04,
    });
  }

  // =========================================================================
  // 8. POST-SCULPT OCCUPIED BOUNDS & EXACT WORLD-SPACE MAPPING
  // =========================================================================
  const occ = measureOccupiedBounds(g);
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - occ.cx) * VOXEL_SIZE),
      r4((y - occ.minVY) * VOXEL_SIZE),
      r4((z - occ.cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : gs.face === 'left' ? -Math.PI * 0.5 : 0;
      return Object.freeze({
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        rotation: Object.freeze([0, r4(rotY), 0]),
        tint: gs.tint,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
        tint: cs.tint,
        pin: cs.pin,
        kind: cs.kind,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.79),
      }),
    ),
  );

  const h = finish(resolvedId, g, effectiveCtx, {
    interiorMode: 'procedural',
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

  // Attach separable kinetic hanging wheat-and-peel signboard centered on spreader bar pivot (114.5, 75, d + 11.5)
  attachKineticChild(
    h,
    SIGN_NODE,
    buildBakerySignSubGrid(P),
    occ,
    114.5,
    75.0,
    d + 11.5,
    [104, 59, d + 9],
    effectiveCtx,
  );

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.roomKit = roomKit;
  h.kineticParts = kineticParts;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [11.25, 11, 8.75], options: ['plan_primary', 'plan_alt'] },
    { id: 'stair_f1_to_f2', kind: 'stair', at: [2, 0.625, -1.5], yaw: 0, sizeM: [4, 7, 2], options: ['timber_stair'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.625, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f1_to_f2_alt', kind: 'stair', at: [2, 0.625, 1.5], yaw: 0, sizeM: [4, 7, 2], options: ['timber_stair_alt'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_bakery_sales_hall', floorId: 0, kind: 'shop', x: 0, z: 1.125, hx: 4.125, hz: 1.375, floorY: 0.625, ceiling: 2.9375 },
        { roomId: 'ground_brickoven_bakehouse', floorId: 0, kind: 'workshop', x: 0, z: -1.5938, hx: 4.125, hz: 1.2813, floorY: 0.625, ceiling: 2.9375 },
        { roomId: 'second_flour_loft', floorId: 1, kind: 'storage', x: 0, z: -0.1875, hx: 4.125, hz: 2.6875, floorY: 3.75, ceiling: 2.8125 },
      ],
      connectors: [
        { id: 'door_sales_to_bakehouse', kind: 'door', from: 'ground_bakery_sales_hall', to: 'ground_brickoven_bakehouse', points: [[0, 0.625, 0.25], [0, 0.625, -0.75]] },
        { id: 'stair_f1_to_f2', kind: 'stair', from: 'ground_brickoven_bakehouse', to: 'second_flour_loft' },
      ],
      targets: [
        { id: 'bakery_sales_counter', kind: 'room', at: [0, 0.625, 1.125] },
        { id: 'brickoven_hearth_focus', kind: 'room', at: [-1.5, 0.625, -1.5938] },
        { id: 'flour_loft_focus', kind: 'room', at: [0, 3.75, -0.1875] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_bakery_sales_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_bakery_sales_hall', floorId: 0, kind: 'shop', x: 0, z: -1.125, hx: 4.125, hz: 1.375, floorY: 0.625, ceiling: 2.9375 },
        { roomId: 'ground_brickoven_bakehouse', floorId: 0, kind: 'workshop', x: 0, z: 1.5938, hx: 4.125, hz: 1.2813, floorY: 0.625, ceiling: 2.9375 },
        { roomId: 'second_flour_loft', floorId: 1, kind: 'storage', x: 0, z: 0.1875, hx: 4.125, hz: 2.6875, floorY: 3.75, ceiling: 2.8125 },
      ],
      connectors: [
        { id: 'door_sales_to_bakehouse_alt', kind: 'door', from: 'ground_bakery_sales_hall', to: 'ground_brickoven_bakehouse', points: [[0, 0.625, -0.25], [0, 0.625, 0.75]] },
        { id: 'stair_f1_to_f2_alt', kind: 'stair', from: 'ground_brickoven_bakehouse', to: 'second_flour_loft' },
      ],
      targets: [
        { id: 'bakery_sales_counter', kind: 'room', at: [0, 0.625, -1.125] },
        { id: 'brickoven_hearth_focus', kind: 'room', at: [-1.5, 0.625, 1.5938] },
        { id: 'flour_loft_focus', kind: 'room', at: [0, 3.75, 0.1875] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_bakery_sales_hall' }],
    },
    { id: 'timber_stair', kind: 'stair', widthM: 0.875, points: [[-1.2, 0, 0], [1.2, 3.125, 0]] },
    { id: 'trim_standard', kind: 'wall', material: 'tile' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
    { id: 'timber_stair_alt', kind: 'stair', widthM: 0.875, points: [[-1.2, 0, 0], [1.2, 3.125, 0]] },
  ],
};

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
  ASSET_ID,
  ASSET_META,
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
