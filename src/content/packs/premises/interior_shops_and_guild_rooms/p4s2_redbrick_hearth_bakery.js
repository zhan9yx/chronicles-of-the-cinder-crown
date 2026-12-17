/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p4s2_redbrick_hearth_bakery.js
 * Phase 4 (Wave P4B05 Seat neon03) Building Upgrade:
 * `c8_shop_redbrick_hearth_bakery` - Redbrick Hearth Bakery (红砖暖炉面包烘焙坊).
 *
 * Architectural & Engineering Guarantees:
 *  - Two-story warm redbrick & cream-limestone street bakery grounded flush at y = 0
 *    (`bufMinY === 0`, `groundOffsetY === 0` on both LOD0 and LOD1):
 *    brownstone & cobblestone foundation plinth with +Z/-Z limestone entry steps,
 *    alternating cream-limestone corner quoins and beltcourses on all 4 facades,
 *    +Z arched shop doorway flanked by warm-lit bread showcase windows (`glassPanes`),
 *    red-and-cream striped shop awning (`clothParts`) and hanging wheat-loaf signpost,
 *    West projecting domed refractory redbrick baking oven with glowing ember firebox,
 *    uninterrupted hollow vertical chimney flue to y = 124 and covered firewood rack,
 *    East raised stone flour-sack receiving dock with rain hood and 2F hoist beam,
 *    steep solid overlapping terracotta clay-tile gable roof,
 *    and walkable 1F Bakery Sales & Hearth Floor + 2F Flour-Storage & Bread-Cooling Loft
 *    connected by a wide 1:2 switchback oak staircase (`levels_disconnected = false`, `detached_cells = 0`).
 *  - Two separable movable child submeshes (`bakery_oven_door` actuator,
 *    `bakery_wheat_signboard` oscillate) with strictly local vertices around pivot (zero double offset),
 *    `position`/`pivot`/`rotation`/`isBone`, and `buf.name = buf.materialKey`.
 *  - Top-level lazy static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *    `furnishingMeta`, `kineticParts`, `build`) passing `readAtomicSpec(entry)` without calling `build()`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_redbrick_hearth_bakery';

// Exact grid lattice & even-aligned architectural datums
const VS = 0.08; // 0.08m voxel scale (12.5 cells/m)
const GRID_W = 148; // 11.84m X
const GRID_H = 132; // 10.56m Y
const GRID_D = 140; // 11.20m Z

// Main bakery outer redbrick envelope (even-aligned for clean LOD1 downsampling)
const PLAN_A = 26;
const PLAN_B = 122;
const PLAN_C = 22;
const PLAN_D = 114;
const MID_X = 74;
const MID_Z = 68;
const WALL_T = 4;

// Outer occupied footprint extremes (strictly occupied by oven/dock/steps -> exact tight bbox)
// X spans 10..138 (center = 74.5), Z spans 12..128 (center = 70.5), Y spans 0..124
const EXT_X0 = 10;
const EXT_X1 = 138;
const EXT_Z0 = 12;
const EXT_Z1 = 128;
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 74.5
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 70.5

// Vertical levels (all even-aligned, bufMinY === 0, groundOffsetY === 0)
const GRADE = 0;
const FLOOR1_TOP = 6; // 0.48m quarry-tile bakery shop floor
const FLOOR2_SLAB_Y0 = 44;
const FLOOR2_SLAB_Y1 = 45;
const FLOOR2_TOP = 46; // 3.68m 2F flour-storage & bread-cooling loft (3.04m clear 1F)
const PLATE = 84; // 6.72m gable eave plate (3.04m clear 2F)

// Material keys
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

// Named kinetic child nodes
const OVEN_DOOR_NODE = 'bakery_oven_door';
const WHEAT_SIGN_NODE = 'bakery_wheat_signboard';

// Static coordinate helpers aligned with exact occupied bbox center
const toStaticX = (gx) => +((gx - STATIC_CX) * VS).toFixed(4);
const toStaticY = (gy) => +(gy * VS).toFixed(4);
const toStaticZ = (gz) => +((gz - STATIC_CZ) * VS).toFixed(4);

// Palette hex constants (distinctColorCount >> 6, zero colorHex=0)
const PAL = Object.freeze({
  stoneDeep: 0x4b3c37,
  plinth: 0x624e47,
  cobble: 0x746a63,
  limestone: 0xe4d9c5,
  limestoneDark: 0xc5b79f,
  redbrick: 0xb45a48,
  redbrickDark: 0x8e4234,
  ovenBrick: 0x9c4939,
  oak: 0x5c3c24,
  oakDark: 0x3e2616,
  plank: 0xbd915f,
  quarryTile: 0xb7835b,
  clayRoof: 0x864936,
  clayRoofDark: 0x663627,
  clayRidge: 0x9c5b44,
  shutterRed: 0x7b342a,
  awningRed: 0xb54434,
  awningCream: 0xf4ead2,
  flourSack: 0xe7dbc2,
  breadCrust: 0xdc9b43,
  foliage: 0x528440,
  iron: 0x2f343d,
  bronze: 0xd99e42,
  emberGlow: 0xff7828,
  lanternGlow: 0xffcc66,
  warmGlass: 0xffd688,
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((FLOOR2_SLAB_Y0 - FLOOR1_TOP) * VS).toFixed(4); // 3.04m
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4); // 3.04m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(20 * VS).toFixed(4), // 1.60m
    height: +(30 * VS).toFixed(4), // 2.40m
  }),
  doorBaseY: toStaticY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1_TOP,
    cellZ: PLAN_D,
    widthCells: 20,
    heightCells: 30,
  }),
  footprintMeters: Object.freeze([
    +((EXT_X1 - EXT_X0 + 1) * VS).toFixed(4),
    +((EXT_Z1 - EXT_Z0 + 1) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'bakery_sales_and_hearth_1f',
      name: '一层临街面包柜台与红砖拱炉烘焙间',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'bakery_sales_workshop',
    }),
    Object.freeze({
      id: 'flour_storage_cooling_loft_2f',
      name: '二层储面麻袋与橡木面包冷却阁楼',
      floor: 1,
      floorY: toStaticY(FLOOR2_TOP),
      ceilingM: STORY2_M,
      kind: 'flour_cooling_loft',
    }),
  ]),
});

// Top-level lazy static kineticParts (pivots re-synced in build() to tight bbox)
export const kineticParts = Object.freeze([
  Object.freeze({
    node: OVEN_DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toStaticX(29), toStaticY(18), toStaticZ(60)]),
    angleRad: 1.55,
    speed: 1.2,
  }),
  Object.freeze({
    node: WHEAT_SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toStaticX(116), toStaticY(30), toStaticZ(121)]),
    amplitude: 0.24,
    speed: 0.85,
  }),
]);

// Top-level lazy static furnishingMeta (strictly aligned with atomicSpec sockets)
export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'flour_pantry',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'brick_oven_door_socket',
      part: OVEN_DOOR_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(38), y: toStaticY(FLOOR1_TOP), z: toStaticZ(66) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(29), y: toStaticY(18), z: toStaticZ(66) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(40), y: toStaticY(FLOOR1_TOP), z: toStaticZ(66) }) }),
    }),
    Object.freeze({
      id: 'bread_sales_counter_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(46), y: toStaticY(FLOOR1_TOP), z: toStaticZ(102) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(46), y: toStaticY(FLOOR1_TOP + 9), z: toStaticZ(94) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(46), y: toStaticY(FLOOR1_TOP), z: toStaticZ(104) }) }),
    }),
    Object.freeze({
      id: 'flour_pantry_storage_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(42), y: toStaticY(FLOOR1_TOP), z: toStaticZ(44) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(40), y: toStaticY(FLOOR1_TOP + 7), z: toStaticZ(34) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(46), y: toStaticY(FLOOR1_TOP), z: toStaticZ(46) }) }),
    }),
    Object.freeze({
      id: 'brick_oven_hearth_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(36), y: toStaticY(FLOOR1_TOP), z: toStaticZ(66) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(24), y: toStaticY(16), z: toStaticZ(66) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(38), y: toStaticY(FLOOR1_TOP), z: toStaticZ(66) }) }),
    }),
    Object.freeze({
      id: 'kneading_bench_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(60), y: toStaticY(FLOOR1_TOP), z: toStaticZ(74) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(60), y: toStaticY(FLOOR1_TOP + 9), z: toStaticZ(64) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(60), y: toStaticY(FLOOR1_TOP), z: toStaticZ(76) }) }),
    }),
  ]),
});

// Top-level lazy static atomicSpec v1 (passes readAtomicSpec without calling build())
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bakery_oven_door_station',
      kind: 'station',
      domain: 'cooking',
      node: OVEN_DOOR_NODE,
      socket: 'brick_oven_door_socket',
      at: Object.freeze([toStaticX(29), toStaticY(18), toStaticZ(60)]),
    }),
    Object.freeze({
      id: 'bread_sales_counter_station',
      kind: 'station',
      domain: 'trade',
      socket: 'bread_sales_counter_socket',
      at: Object.freeze([toStaticX(46), toStaticY(FLOOR1_TOP + 9), toStaticZ(94)]),
    }),
    Object.freeze({
      id: 'flour_pantry_storage',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['flour', 'bread', 'grain', 'spice']),
      socket: 'flour_pantry_storage_socket',
      at: Object.freeze([toStaticX(40), toStaticY(FLOOR1_TOP + 7), toStaticZ(34)]),
    }),
    Object.freeze({
      id: 'brick_oven_hearth_light',
      kind: 'light',
      socket: 'brick_oven_hearth_socket',
      at: Object.freeze([toStaticX(24), toStaticY(16), toStaticZ(66)]),
    }),
    Object.freeze({
      id: 'kneading_bench_station',
      kind: 'station',
      domain: 'crafting',
      socket: 'kneading_bench_socket',
      at: Object.freeze([toStaticX(60), toStaticY(FLOOR1_TOP + 9), toStaticZ(64)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'shop_redbrick_hearth_bakery',
  name: '红砖暖炉面包烘焙坊',
  nameEn: 'Redbrick Hearth Bakery',
  category: 'building',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: 0,
  groundOffsetY: 0,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  facadePlan,
  interiorMeta,
  palette: PAL,
});

// Helper: clamp & fill box with immediate color function or integer hex
function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat = null) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const isFn = typeof colorOrFn === 'function';
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const hex = isFn ? colorOrFn(x, y, z) : colorOrFn;
        if (mat) g.set(x, y, z, hex, mat);
        else g.set(x, y, z, hex);
      }
    }
  }
}

// Helper: wrought-iron street bakery lantern with >= 2x2x2 emissive_glow core
function placeBakeryLantern(g, x, y, z, ironFn, bronzeFn, glowHex) {
  fillBox(g, x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, ironFn, MAT_METAL);
  fillBox(g, x - 1, y, z - 1, x + 1, y + 2, z + 1, glowHex, MAT_GLOW);
  fillBox(g, x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, bronzeFn, MAT_METAL);
}

// Helper: recessed bakery window along Z-wall with limestone sill, shutters & optional flower box
function carveBakeryWindowZ(g, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, limestoneFn, oakFn, shutterFn, clayFn, foliageFn, glassSpecs, withFlowerBox, isLod1 } = opts;
  const zIn0 = dirZ > 0 ? zWall - WALL_T - 1 : zWall - 1;
  const zIn1 = dirZ > 0 ? zWall + 1 : zWall + WALL_T + 1;
  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  fillBox(g, wx - halfW - 2, wy - 2, zWall, wx + halfW + 2, wy - 1, zWall + dirZ * 2, limestoneFn);
  fillBox(g, wx - halfW - 2, wy, zWall, wx - halfW - 1, wy + height, zWall + dirZ, oakFn);
  fillBox(g, wx + halfW + 1, wy, zWall, wx + halfW + 2, wy + height, zWall + dirZ, oakFn);
  fillBox(g, wx - halfW - 2, wy + height + 1, zWall, wx + halfW + 2, wy + height + 2, zWall + dirZ * 2, limestoneFn);

  const shW = Math.max(3, Math.floor(halfW * 0.55));
  fillBox(g, wx - halfW - 2 - shW, wy, zWall + dirZ, wx - halfW - 3, wy + height, zWall + dirZ, shutterFn);
  fillBox(g, wx + halfW + 3, wy, zWall + dirZ, wx + halfW + 2 + shW, wy + height, zWall + dirZ, shutterFn);

  if (withFlowerBox) {
    fillBox(g, wx - halfW, wy - 4, zWall + dirZ, wx + halfW, wy - 2, zWall + dirZ * 3, clayFn);
    fillBox(g, wx - halfW + 1, wy - 1, zWall + dirZ * 2, wx + halfW - 1, wy + 1, zWall + dirZ * 3, foliageFn);
  }

  if (!isLod1) {
    fillBox(g, wx, wy, zWall, wx, wy + height, zWall, oakFn);
    fillBox(g, wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5), zWall, oakFn);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.5,
    cellZ: zWall - dirZ * 1.2,
    wCells: Math.max(2, halfW * 2 - 1),
    hCells: Math.max(2, height - 1),
    rot: [0, dirZ > 0 ? 0 : +Math.PI.toFixed(6), 0],
    tint: PAL.warmGlass,
  });
}

// Helper: recessed bakery window along X-wall
function carveBakeryWindowX(g, opts) {
  const { xWall, wy, wz, dirX, halfD, height, limestoneFn, oakFn, shutterFn, glassSpecs, isLod1 } = opts;
  const xIn0 = dirX > 0 ? xWall - WALL_T - 1 : xWall - 1;
  const xIn1 = dirX > 0 ? xWall + 1 : xWall + WALL_T + 1;
  g.clearBox(xIn0, wy, wz - halfD, xIn1, wy + height, wz + halfD);

  fillBox(g, xWall, wy - 2, wz - halfD - 2, xWall + dirX * 2, wy - 1, wz + halfD + 2, limestoneFn);
  fillBox(g, xWall, wy, wz - halfD - 2, xWall + dirX, wy + height, wz - halfD - 1, oakFn);
  fillBox(g, xWall, wy, wz + halfD + 1, xWall + dirX, wy + height, wz + halfD + 2, oakFn);
  fillBox(g, xWall, wy + height + 1, wz - halfD - 2, xWall + dirX * 2, wy + height + 2, wz + halfD + 2, limestoneFn);

  const shD = Math.max(3, Math.floor(halfD * 0.55));
  fillBox(g, xWall + dirX, wy, wz - halfD - 2 - shD, xWall + dirX, wy + height, wz - halfD - 3, shutterFn);
  fillBox(g, xWall + dirX, wy, wz + halfD + 3, xWall + dirX, wy + height, wz + halfD + 2 + shD, shutterFn);

  if (!isLod1) {
    fillBox(g, xWall, wy, wz, xWall, wy + height, wz, oakFn);
    fillBox(g, xWall, wy + Math.floor(height * 0.5), wz - halfD, xWall, wy + Math.floor(height * 0.5), wz + halfD, oakFn);
  }

  glassSpecs.push({
    cellX: xWall - dirX * 1.2,
    cellY: wy + height * 0.5,
    cellZ: wz + 0.5,
    wCells: Math.max(2, halfD * 2 - 1),
    hCells: Math.max(2, height - 1),
    rot: [0, dirX > 0 ? +(Math.PI * 0.5).toFixed(6) : -(Math.PI * 0.5).toFixed(6), 0],
    tint: PAL.warmGlass,
  });
}

// Compute exact non-empty tight bounding box center of a VoxelCraftGrid
function computeTightMapper(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const strideY = g.dimX * g.dimZ;
  for (let y = 0; y < g.dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < g.dimZ; z += 1) {
      const zOff = yOff + z * g.dimX;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  const cx = (minX + maxX + 1) * 0.5;
  const cz = (minZ + maxZ + 1) * 0.5;
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx,
    cz,
    toX: (gx) => +((gx - cx) * VS).toFixed(4),
    toY: (gy) => +(gy * VS).toFixed(4),
    toZ: (gz) => +((gz - cz) * VS).toFixed(4),
  };
}

// Build a separable kinetic child submesh whose vertices are strictly LOCAL around (0,0,0)
// and whose world placement is given solely by `position`/`pivot` (ZERO double offset!).
function buildLocalKineticChild(name, subGrid, worldPivot, lodLevel) {
  const subHandle = buildCraftAssetHandle(name, subGrid, {
    lodLevel,
    pivotOrigin: 'center',
  });
  const rawBufs = subHandle.object3D?.buffers ?? [];
  let bMinX = Infinity;
  let bMaxX = -Infinity;
  let bMinY = Infinity;
  let bMaxY = -Infinity;
  let bMinZ = Infinity;
  let bMaxZ = -Infinity;
  for (const buf of rawBufs) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < bMinX) bMinX = pos[i];
      if (pos[i] > bMaxX) bMaxX = pos[i];
      if (pos[i + 1] < bMinY) bMinY = pos[i + 1];
      if (pos[i + 1] > bMaxY) bMaxY = pos[i + 1];
      if (pos[i + 2] < bMinZ) bMinZ = pos[i + 2];
      if (pos[i + 2] > bMaxZ) bMaxZ = pos[i + 2];
    }
  }
  const midX = Number.isFinite(bMinX) ? (bMinX + bMaxX) * 0.5 : 0;
  const midY = Number.isFinite(bMinY) ? (bMinY + bMaxY) * 0.5 : 0;
  const midZ = Number.isFinite(bMinZ) ? (bMinZ + bMaxZ) * 0.5 : 0;

  const localBufs = rawBufs.map((buf) => {
    const src = buf.positions;
    const centered = new Float32Array(src.length);
    for (let i = 0; i < src.length; i += 3) {
      centered[i] = +(src[i] - midX).toFixed(5);
      centered[i + 1] = +(src[i + 1] - midY).toFixed(5);
      centered[i + 2] = +(src[i + 2] - midZ).toFixed(5);
    }
    return {
      ...buf,
      name: buf.materialKey || 'default',
      positions: centered,
    };
  });

  const px = worldPivot[0];
  const py = worldPivot[1];
  const pz = worldPivot[2];
  return {
    isGroup: true,
    isBone: true,
    type: 'Group',
    name,
    position: { x: px, y: py, z: pz },
    pivot: { x: px, y: py, z: pz },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers: localBufs,
    children: [],
    userData: {
      kineticNode: name,
      pivotLocal: worldPivot,
    },
  };
}

function sculptBakery(g, glassSpecs, isLod1) {
  const stoneDeep = paint('ashlar', PAL.stoneDeep);
  const plinth = paint('ashlar', PAL.plinth);
  const cobble = paint('tile', PAL.cobble);
  const limestone = paint('ashlar', PAL.limestone);
  const limestoneDark = paint('ashlar', PAL.limestoneDark);
  const redbrick = paint('ashlar', PAL.redbrick);
  const redbrickDark = paint('ashlar', PAL.redbrickDark);
  const ovenBrick = paint('ashlar', PAL.ovenBrick);
  const oak = paint('timber', PAL.oak);
  const oakDark = paint('timber', PAL.oakDark);
  const plank = paint('timber', PAL.plank);
  const quarryTile = paint('tile', PAL.quarryTile);
  const clayRoof = paint('tile', PAL.clayRoof);
  const clayRoofDark = paint('tile', PAL.clayRoofDark);
  const clayRidge = paint('tile', PAL.clayRidge);
  const shutterRed = paint('timber', PAL.shutterRed);
  const awningRed = paint('plaster', PAL.awningRed);
  const awningCream = paint('plaster', PAL.awningCream);
  const flourSack = paint('plaster', PAL.flourSack);
  const breadCrust = paint('plaster', PAL.breadCrust);
  const foliage = paint('plaster', PAL.foliage);
  const iron = paint('metal', PAL.iron);
  const bronze = paint('metal', PAL.bronze);

  // =========================================================================
  // 1. GROUNDED BROWNSTONE & COBBLESTONE PLINTH (y = 0..6) & +Z/-Z STEPS
  // =========================================================================
  fillBox(g, 22, 0, 18, 126, FLOOR1_TOP - 1, 122, stoneDeep);
  fillBox(g, 23, FLOOR1_TOP, 19, 125, FLOOR1_TOP, 121, cobble);
  // Warm quarry-tile interior shop floor
  fillBox(g, PLAN_A + 2, FLOOR1_TOP, PLAN_C + 2, PLAN_B - 2, FLOOR1_TOP, PLAN_D - 2, quarryTile);
  // Limestone curb trim on sidewalk apron
  fillBox(g, 22, FLOOR1_TOP, 121, 126, FLOOR1_TOP, 122, limestoneDark);
  fillBox(g, 22, FLOOR1_TOP, 18, 126, FLOOR1_TOP, 19, limestoneDark);

  // Broad +Z limestone street entrance steps (z = 123..128 -> grounds EXT_Z1 = 128!)
  fillBox(g, 60, 0, 123, 88, 5, 124, limestone);
  fillBox(g, 60, 0, 125, 88, 3, 126, limestone);
  fillBox(g, 60, 0, 127, 88, 1, 128, limestone);
  fillBox(g, 56, 0, 123, 59, 7, 128, plinth);
  fillBox(g, 89, 0, 123, 92, 7, 128, plinth);

  // Rear -Z limestone service steps (z = 12..17 -> grounds EXT_Z0 = 12!)
  fillBox(g, 62, 0, 16, 86, 5, 17, limestone);
  fillBox(g, 62, 0, 14, 86, 3, 15, limestone);
  fillBox(g, 62, 0, 12, 86, 1, 13, limestone);

  // =========================================================================
  // 2. WARM REDBRICK WALLS, LIMESTONE QUOINS & BELTCOURSES (y = 7..84)
  // =========================================================================
  // Brownstone plinth dado (y = 7..13) + limestone water-table cap (y = 14)
  for (let y = FLOOR1_TOP + 1; y <= 13; y += 1) {
    const fn = y % 2 === 0 ? plinth : stoneDeep;
    fillBox(g, PLAN_A - 1, y, PLAN_D - WALL_T + 1, PLAN_B + 1, y, PLAN_D + 1, fn);
    fillBox(g, PLAN_A - 1, y, PLAN_C - 1, PLAN_B + 1, y, PLAN_C + WALL_T - 1, fn);
    fillBox(g, PLAN_A - 1, y, PLAN_C - 1, PLAN_A + WALL_T - 1, y, PLAN_D + 1, fn);
    fillBox(g, PLAN_B - WALL_T + 1, y, PLAN_C - 1, PLAN_B + 1, y, PLAN_D + 1, fn);
  }
  // Redbrick 1F & 2F walls (y = 14..PLATE) with limestone beltcourses at y=14, 46, 83..84
  for (let y = 14; y <= PLATE; y += 1) {
    const isBelt = (y === 14 || y === FLOOR2_TOP || y === PLATE - 1 || y === PLATE);
    const fn = isBelt ? limestone : (y % 5 === 0 ? redbrickDark : redbrick);
    const out = isBelt ? 1 : 0;
    fillBox(g, PLAN_A - out, y, PLAN_D - WALL_T + 1, PLAN_B + out, y, PLAN_D + out, fn);
    fillBox(g, PLAN_A - out, y, PLAN_C - out, PLAN_B + out, y, PLAN_C + WALL_T - 1, fn);
    fillBox(g, PLAN_A - out, y, PLAN_C - out, PLAN_A + WALL_T - 1, y, PLAN_D + out, fn);
    fillBox(g, PLAN_B - WALL_T + 1, y, PLAN_C - out, PLAN_B + out, y, PLAN_D + out, fn);
  }
  // Alternating pale cream-limestone corner quoins on all 4 corners
  for (const qx of [PLAN_A - 1, PLAN_B - 3]) {
    for (const qz of [PLAN_C - 1, PLAN_D - 3]) {
      for (let y = 15; y <= PLATE - 4; y += 6) {
        fillBox(g, qx, y, qz, qx + 4, y + 3, qz + 4, limestone);
      }
    }
  }

  // 2F Flour-Storage & Cooling Loft Floor Slab (y = 44..46)
  fillBox(g, PLAN_A + WALL_T, FLOOR2_SLAB_Y0, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y1, PLAN_D - WALL_T, oakDark);
  fillBox(g, PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_TOP, PLAN_D - WALL_T, plank);

  // =========================================================================
  // 3. +Z ARCHED SHOP DOORWAY, STRIPED AWNING, SIGNPOST & -Z SERVICE PORCH
  // =========================================================================
  // +Z Arched Oak Shop Doorway (x = 64..84, y = 7..36, clear 1.60m x 2.40m)
  g.clearBox(64, FLOOR1_TOP + 1, PLAN_D - WALL_T - 1, 84, 33, PLAN_D + 3);
  for (let x = 64; x <= 84; x += 1) {
    const dx = Math.abs(x - MID_X);
    const archY = 33 + Math.round(Math.sqrt(Math.max(0, 100 - dx * dx)) * 0.35);
    g.clearBox(x, 33, PLAN_D - WALL_T - 1, x, archY, PLAN_D + 3);
  }
  // Cream-limestone arched portal surround & keystone
  fillBox(g, 61, FLOOR1_TOP + 1, PLAN_D, 63, 36, PLAN_D + 2, limestone);
  fillBox(g, 85, FLOOR1_TOP + 1, PLAN_D, 87, 36, PLAN_D + 2, limestone);
  fillBox(g, 61, 37, PLAN_D, 87, 39, PLAN_D + 2, limestone);
  fillBox(g, MID_X - 2, 37, PLAN_D + 1, MID_X + 2, 40, PLAN_D + 3, bronze, MAT_METAL);

  // Red-and-Cream Striped Canvas Shop Awning across front showcase windows (y = 36..42, z = 115..122)
  for (const [ax0, ax1] of [[30, 58], [90, 118]]) {
    for (let step = 0; step < 7; step += 1) {
      const sy = 42 - Math.floor(step * 0.85);
      const sz = PLAN_D + 1 + step;
      for (let x = ax0; x <= ax1; x += 1) {
        const stripeFn = Math.floor((x - ax0) / 4) % 2 === 0 ? awningRed : awningCream;
        fillBox(g, x, sy, sz, x, sy + 1, sz, stripeFn);
      }
    }
    // Wrought-iron awning support brackets seated flush to wall
    fillBox(g, ax0 + 1, 35, PLAN_D + 1, ax0 + 1, 37, PLAN_D + 7, iron, MAT_METAL);
    fillBox(g, ax1 - 1, 35, PLAN_D + 1, ax1 - 1, 37, PLAN_D + 7, iron, MAT_METAL);
  }
  // Cantilevered wrought-iron bracket on front East pier supporting kinetic wheat-loaf signboard
  fillBox(g, 115, 34, PLAN_D + 1, 117, 35, 122, iron, MAT_METAL);

  // Rear (-Z) Arched Service Doorway (x = 66..82, y = 7..34) + Terracotta Rain Canopy
  g.clearBox(66, FLOOR1_TOP + 1, PLAN_C - 3, 82, 34, PLAN_C + WALL_T + 1);
  fillBox(g, 63, FLOOR1_TOP + 1, PLAN_C - 2, 65, 36, PLAN_C + 1, limestone);
  fillBox(g, 83, FLOOR1_TOP + 1, PLAN_C - 2, 85, 36, PLAN_C + 1, limestone);
  for (let step = 0; step < 5; step += 1) {
    fillBox(g, 60, 41 - step, PLAN_C - 1 - step, 88, 42 - step, PLAN_C - 1 - step, step % 2 === 0 ? clayRoof : clayRoofDark);
  }

  // =========================================================================
  // 4. WEST PROJECTING DOMED REDBRICK BAKING OVEN & CONTINUOUS HOLLOW CHIMNEY
  // =========================================================================
  // Grounded stone & brick oven foundation (x = 10..26, z = 44..88, y = 0..14 -> grounds EXT_X0 = 10!)
  fillBox(g, EXT_X0, 0, 44, PLAN_A, FLOOR1_TOP, 88, stoneDeep);
  fillBox(g, 12, FLOOR1_TOP + 1, 54, PLAN_A, 15, 80, plinth);
  // Domed refractory redbrick oven belly (x = 12..26, z = 55..79, y = 16..38)
  for (let y = 16; y <= 38; y += 1) {
    const inset = y <= 24 ? 0 : Math.floor((y - 24) * 0.45);
    fillBox(g, 12 + inset, y, 55 + inset, PLAN_A, y, 79 - inset, y % 3 === 0 ? redbrickDark : ovenBrick);
  }
  // Uninterrupted Hollow Vertical Redbrick Chimney Shaft rising to y = 121
  fillBox(g, 13, 24, 62, 22, 120, 72, redbrick);
  fillBox(g, 12, 118, 61, 23, 120, 73, limestone);
  // Carve interior 1F oven firebox & continuous hollow smoke flue (y = 14..121)
  g.clearBox(16, 14, 62, PLAN_A + WALL_T + 1, 24, 72);
  g.clearBox(15, 22, 65, 20, 121, 69);
  // Glowing refractory oven ember bed (>= 3x3x3 emissive_glow) & interior brick oven hearth apron
  fillBox(g, 18, 14, 64, 22, 17, 70, PAL.emberGlow, MAT_GLOW);
  fillBox(g, PLAN_A + WALL_T, FLOOR1_TOP + 1, 58, PLAN_A + WALL_T + 3, 13, 76, plinth);
  fillBox(g, PLAN_A + WALL_T, 13, 58, PLAN_A + WALL_T + 4, 13, 76, limestone);
  // Chimney crown piers & wrought-iron spark hood (y = 121..124)
  fillBox(g, 13, 121, 62, 14, 122, 63, limestone);
  fillBox(g, 21, 121, 62, 22, 122, 63, limestone);
  fillBox(g, 13, 121, 71, 14, 122, 72, limestone);
  fillBox(g, 21, 121, 71, 22, 122, 72, limestone);
  fillBox(g, 12, 123, 61, 23, 124, 73, iron, MAT_METAL);

  // Attached West Covered Firewood Shed beside oven (x = 11..25, z = 44..53)
  fillBox(g, 12, FLOOR1_TOP + 1, 45, 24, FLOOR1_TOP + 12, 52, oak);
  for (let fx = 13; fx <= 23; fx += 3) {
    fillBox(g, fx, FLOOR1_TOP + 2, 44, fx + 1, FLOOR1_TOP + 10, 45, plank);
  }
  for (let step = 0; step < 5; step += 1) {
    fillBox(g, 11 + step * 2, 22 + step, 43, Math.min(PLAN_A, 15 + step * 2), 23 + step, 54, clayRoof);
  }

  // =========================================================================
  // 5. EAST RAISED FLOUR-SACK RECEIVING DOCK & 2F HOIST BEAM (grounds EXT_X1 = 138!)
  // =========================================================================
  fillBox(g, PLAN_B, 0, 46, EXT_X1, FLOOR1_TOP, 90, plinth);
  fillBox(g, PLAN_B + 1, FLOOR1_TOP, 47, EXT_X1 - 1, FLOOR1_TOP, 89, cobble);
  // Stacked burlap flour sacks & oak flour barrels on East dock
  fillBox(g, PLAN_B + 2, FLOOR1_TOP + 1, 52, PLAN_B + 10, FLOOR1_TOP + 9, 64, flourSack);
  fillBox(g, PLAN_B + 3, FLOOR1_TOP + 10, 54, PLAN_B + 9, FLOOR1_TOP + 14, 62, flourSack);
  fillBox(g, PLAN_B + 3, FLOOR1_TOP + 1, 70, PLAN_B + 10, FLOOR1_TOP + 10, 77, oak);
  fillBox(g, PLAN_B + 3, FLOOR1_TOP + 4, 70, PLAN_B + 10, FLOOR1_TOP + 4, 77, iron, MAT_METAL);
  fillBox(g, PLAN_B + 3, FLOOR1_TOP + 8, 70, PLAN_B + 10, FLOOR1_TOP + 8, 77, iron, MAT_METAL);
  // Sloped clay-tile dock rain hood + corner timber posts
  fillBox(g, EXT_X1 - 2, FLOOR1_TOP + 1, 47, EXT_X1 - 1, 31, 48, oakDark);
  fillBox(g, EXT_X1 - 2, FLOOR1_TOP + 1, 88, EXT_X1 - 1, 31, 89, oakDark);
  for (let step = 0; step < 6; step += 1) {
    const sy = 31 + step;
    const sx1 = EXT_X1 - step * 2;
    fillBox(g, Math.max(PLAN_B, sx1 - 3), sy, 45, sx1, sy + 1, 91, step % 2 === 0 ? clayRoof : clayRoofDark);
  }
  // 2F East Hoist Crane Beam projecting at y = 78
  fillBox(g, PLAN_B, 77, 66, PLAN_B + 12, 79, 70, oakDark);
  fillBox(g, PLAN_B + 9, 74, 67, PLAN_B + 11, 76, 69, iron, MAT_METAL);

  // =========================================================================
  // 6. 1F INTERIOR FURNISHINGS & 1F -> 2F WIDE 1:2 SWITCHBACK OAK STAIRCASE
  // =========================================================================
  // Front Bread Display & Sales Counter (x = 34..56, z = 88..98) with golden baked loaves
  fillBox(g, 34, FLOOR1_TOP + 1, 88, 56, FLOOR1_TOP + 8, 96, oak);
  fillBox(g, 33, FLOOR1_TOP + 9, 87, 57, FLOOR1_TOP + 9, 97, plank);
  for (const bx of [36, 43, 50]) {
    fillBox(g, bx, FLOOR1_TOP + 10, 90, bx + 4, FLOOR1_TOP + 12, 94, breadCrust);
  }
  // Golden display loaves right behind both front showcase windows
  for (const bx of [38, 46, 98, 106]) {
    fillBox(g, bx, FLOOR1_TOP + 1, PLAN_D - WALL_T - 4, bx + 4, FLOOR1_TOP + 8, PLAN_D - WALL_T, oak);
    fillBox(g, bx + 1, FLOOR1_TOP + 9, PLAN_D - WALL_T - 3, bx + 3, FLOOR1_TOP + 11, PLAN_D - WALL_T - 1, breadCrust);
  }
  // Central Oak Kneading Workbench (x = 50..70, z = 58..70) with glowing brass lantern
  fillBox(g, 50, FLOOR1_TOP + 1, 58, 70, FLOOR1_TOP + 8, 70, oakDark);
  fillBox(g, 49, FLOOR1_TOP + 9, 57, 71, FLOOR1_TOP + 9, 71, plank);
  fillBox(g, 52, FLOOR1_TOP + 10, 60, 58, FLOOR1_TOP + 11, 66, flourSack);
  fillBox(g, 62, FLOOR1_TOP + 10, 62, 64, FLOOR1_TOP + 12, 64, PAL.lanternGlow, MAT_GLOW);
  fillBox(g, 62, FLOOR1_TOP + 13, 62, 64, FLOOR1_TOP + 13, 64, bronze, MAT_METAL);

  // North-West Flour Sack & Grain Barrel Pantry (storageProfile socket)
  fillBox(g, 32, FLOOR1_TOP + 1, 28, 48, FLOOR1_TOP + 8, 38, oak);
  fillBox(g, 34, FLOOR1_TOP + 9, 29, 41, FLOOR1_TOP + 13, 36, flourSack);
  fillBox(g, 43, FLOOR1_TOP + 9, 30, 47, FLOOR1_TOP + 12, 35, breadCrust);

  // STAIRCASE: 1F (y = 6) -> 2F LOFT (y = 46), Wide 1:2 Switchback Oak Staircase (x = 98..117)
  // Carve 2F slab stairwell cutout FIRST (leaving z >= 88 uncut for smooth 2F exit!)
  g.clearBox(98, FLOOR2_SLAB_Y0, 28, 117, FLOOR2_TOP + 34, 87);
  // Flight 1 (x = 98..107): 20 continuous 1:2 steps climbing North z = 87 -> 48, y = 7 -> 26
  for (let step = 0; step < 20; step += 1) {
    const sy = FLOOR1_TOP + 1 + step; // 7..26
    const sz1 = 87 - step * 2;
    const sz0 = sz1 - 1;
    fillBox(g, 98, FLOOR1_TOP + 1, sz0, 107, sy, sz1, oakDark);
    fillBox(g, 98, sy, sz0, 107, sy, sz1, plank);
  }
  // Mid-Landing (x = 98..117, z = 28..47, y = 7..26)
  fillBox(g, 98, FLOOR1_TOP + 1, 28, 117, 25, 47, oakDark);
  fillBox(g, 98, 26, 28, 117, 26, 47, plank);
  // Flight 2 (x = 108..117): 20 continuous 1:2 steps climbing South z = 48 -> 87, y = 27 -> 46
  for (let step = 0; step < 20; step += 1) {
    const sy = 27 + step; // 27..46
    const sz0 = 48 + step * 2;
    const sz1 = sz0 + 1;
    fillBox(g, 108, FLOOR1_TOP + 1, sz0, 117, sy, sz1, oakDark);
    fillBox(g, 108, sy, sz0, 117, sy, sz1, plank);
  }
  // 2F Oak Stairwell Guardrails (West x=97, North z=27, South of Flight 1 z=88; Flight 2 exit open!)
  fillBox(g, 97, FLOOR2_TOP + 1, 27, 97, FLOOR2_TOP + 7, 88, oakDark);
  fillBox(g, 97, FLOOR2_TOP + 8, 27, 97, FLOOR2_TOP + 8, 88, plank);
  fillBox(g, 97, FLOOR2_TOP + 1, 88, 107, FLOOR2_TOP + 7, 88, oakDark);
  fillBox(g, 97, FLOOR2_TOP + 8, 88, 107, FLOOR2_TOP + 8, 88, plank);

  // 2F Flour-Storage & Bread-Cooling Loft Furnishings
  fillBox(g, 34, FLOOR2_TOP + 1, 32, 54, FLOOR2_TOP + 14, 42, oak);
  fillBox(g, 35, FLOOR2_TOP + 6, 33, 53, FLOOR2_TOP + 8, 41, breadCrust);
  fillBox(g, 35, FLOOR2_TOP + 12, 33, 53, FLOOR2_TOP + 14, 41, breadCrust);
  fillBox(g, 34, FLOOR2_TOP + 1, 80, 50, FLOOR2_TOP + 10, 92, flourSack);
  fillBox(g, 60, FLOOR2_TOP + 1, 60, 68, FLOOR2_TOP + 7, 68, oak);
  fillBox(g, 63, FLOOR2_TOP + 8, 63, 65, FLOOR2_TOP + 10, 65, PAL.lanternGlow, MAT_GLOW);

  // =========================================================================
  // 7. STEEP SOLID TERRACOTTA CLAY-TILE GABLE ROOF (y = 83..120)
  // =========================================================================
  // Triangular redbrick gable pediments on +Z (PLAN_D) and -Z (PLAN_C) walls (y = 85..117)
  const gableHalf = Math.floor((PLAN_B - PLAN_A) * 0.5); // 48
  const roofRise = 33;
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const sy = PLATE + dy;
    const inset = Math.floor((dy / roofRise) * gableHalf);
    const gx0 = PLAN_A + inset;
    const gx1 = PLAN_B - inset;
    if (gx0 > gx1) break;
    const gFn = dy % 5 === 0 ? redbrickDark : redbrick;
    fillBox(g, gx0, sy, PLAN_D - WALL_T + 1, gx1, sy, PLAN_D, gFn);
    fillBox(g, gx0, sy, PLAN_C, gx1, sy, PLAN_C + WALL_T - 1, gFn);
  }

  // Thick solid overlapping terracotta clay-tile roof slopes (4-cell eaves overhang!)
  const eaveZ0 = PLAN_C - 5;
  const eaveZ1 = PLAN_D + 5;
  for (let step = 0; step <= roofRise + 2; step += 1) {
    const sy = PLATE - 2 + step;
    const inset = Math.floor((step / (roofRise + 2)) * (gableHalf + 5));
    const lx0 = PLAN_A - 5 + inset;
    const rx1 = PLAN_B + 5 - inset;
    const rFn = step % 3 === 0 ? clayRoofDark : clayRoof;
    if (lx0 <= MID_X) {
      fillBox(g, lx0, sy, eaveZ0, Math.min(MID_X, lx0 + 4), sy + 1, eaveZ1, rFn);
    }
    if (rx1 >= MID_X) {
      fillBox(g, Math.max(MID_X, rx1 - 4), sy, eaveZ0, rx1, sy + 1, eaveZ1, rFn);
    }
  }
  // Solid ridge cap beam crowning the clay-tile roof
  const ridgeY = PLATE + roofRise;
  fillBox(g, MID_X - 3, ridgeY - 1, eaveZ0 - 1, MID_X + 3, ridgeY + 2, eaveZ1 + 1, clayRidge);
  fillBox(g, MID_X - 1, ridgeY + 3, eaveZ0, MID_X + 1, ridgeY + 3, eaveZ1, limestone);

  // =========================================================================
  // 8. 4-FACADE BAKERY SHOWCASE & LOFT WINDOWS (11 glassPanes)
  // =========================================================================
  // Front (+Z) 1F bread showcase windows & 2F flower-box windows + gable hoist window
  carveBakeryWindowZ(g, {
    zWall: PLAN_D, wx: 44, wy: FLOOR1_TOP + 10, dirZ: 1, halfW: 8, height: 15,
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, clayFn: clayRoof, foliageFn: foliage,
    glassSpecs, withFlowerBox: false, isLod1,
  });
  carveBakeryWindowZ(g, {
    zWall: PLAN_D, wx: 104, wy: FLOOR1_TOP + 10, dirZ: 1, halfW: 8, height: 15,
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, clayFn: clayRoof, foliageFn: foliage,
    glassSpecs, withFlowerBox: false, isLod1,
  });
  carveBakeryWindowZ(g, {
    zWall: PLAN_D, wx: 46, wy: FLOOR2_TOP + 12, dirZ: 1, halfW: 6, height: 14,
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, clayFn: clayRoof, foliageFn: foliage,
    glassSpecs, withFlowerBox: true, isLod1,
  });
  carveBakeryWindowZ(g, {
    zWall: PLAN_D, wx: 102, wy: FLOOR2_TOP + 12, dirZ: 1, halfW: 6, height: 14,
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, clayFn: clayRoof, foliageFn: foliage,
    glassSpecs, withFlowerBox: true, isLod1,
  });
  carveBakeryWindowZ(g, {
    zWall: PLAN_D, wx: MID_X, wy: PLATE + 5, dirZ: 1, halfW: 5, height: 12,
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, clayFn: clayRoof, foliageFn: foliage,
    glassSpecs, withFlowerBox: false, isLod1,
  });
  // Rear (-Z) 1F & 2F windows
  carveBakeryWindowZ(g, {
    zWall: PLAN_C, wx: 44, wy: FLOOR1_TOP + 12, dirZ: -1, halfW: 6, height: 14,
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, clayFn: clayRoof, foliageFn: foliage,
    glassSpecs, withFlowerBox: false, isLod1,
  });
  carveBakeryWindowZ(g, {
    zWall: PLAN_C, wx: 74, wy: FLOOR2_TOP + 12, dirZ: -1, halfW: 6, height: 14,
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, clayFn: clayRoof, foliageFn: foliage,
    glassSpecs, withFlowerBox: true, isLod1,
  });
  // West (-X) 2F windows (clear of oven chimney z = 62..72)
  carveBakeryWindowX(g, {
    xWall: PLAN_A, wy: FLOOR2_TOP + 12, wz: 40, dirX: -1, halfD: 5, height: 14,
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, glassSpecs, isLod1,
  });
  carveBakeryWindowX(g, {
    xWall: PLAN_A, wy: FLOOR2_TOP + 12, wz: 96, dirX: -1, halfD: 5, height: 14,
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, glassSpecs, isLod1,
  });
  // East (+X) 2F windows (above East loading dock)
  carveBakeryWindowX(g, {
    xWall: PLAN_B, wy: FLOOR2_TOP + 12, wz: 46, dirX: 1, halfD: 5, height: 14,
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, glassSpecs, isLod1,
  });
  carveBakeryWindowX(g, {
    xWall: PLAN_B, wy: FLOOR2_TOP + 12, wz: 94, dirX: 1, halfD: 5, height: 14,
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, glassSpecs, isLod1,
  });

  // =========================================================================
  // 9. STREET BAKERY NIGHT LANTERNS (emissive_glow >= 2x2x2) & BANNER ARMS
  // =========================================================================
  // Flanking +Z shop doorway (flush-seated at z = PLAN_D + 2)
  placeBakeryLantern(g, 60, 28, PLAN_D + 2, iron, bronze, PAL.lanternGlow);
  placeBakeryLantern(g, 88, 28, PLAN_D + 2, iron, bronze, PAL.lanternGlow);
  // Flanking -Z rear service doorway (flush-seated at z = PLAN_C - 2)
  placeBakeryLantern(g, 62, 26, PLAN_C - 2, iron, bronze, PAL.lanternGlow);
  placeBakeryLantern(g, 86, 26, PLAN_C - 2, iron, bronze, PAL.lanternGlow);

  // Final pass guaranteeing +Z and -Z doorways stay 100% unobstructed
  g.clearBox(64, FLOOR1_TOP + 1, PLAN_D - WALL_T - 1, 84, 33, PLAN_D + 3);
  g.clearBox(66, FLOOR1_TOP + 1, PLAN_C - 3, 82, 34, PLAN_C + WALL_T + 1);
}

// Kinetic Child 1: Hinged Forged-Iron Redbrick Baking Oven Door (strictly local grid)
function sculptOvenDoorGrid() {
  const dg = new VoxelCraftGrid(4, 10, 10, { voxelSizeMeters: VS });
  const iron = paint('metal', PAL.iron);
  const bronze = paint('metal', PAL.bronze);
  fillBox(dg, 1, 1, 1, 2, 8, 8, iron, MAT_METAL);
  fillBox(dg, 2, 4, 6, 3, 5, 7, bronze, MAT_METAL);
  fillBox(dg, 1, 2, 1, 2, 3, 2, bronze, MAT_METAL);
  fillBox(dg, 1, 6, 1, 2, 7, 2, bronze, MAT_METAL);
  return dg;
}

// Kinetic Child 2: Swinging Wrought-Iron Wheat-Loaf Bakery Signboard (strictly local grid)
function sculptWheatSignboardGrid() {
  const sg = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  const iron = paint('metal', PAL.iron);
  const oak = paint('timber', PAL.oakDark);
  const bread = paint('plaster', PAL.breadCrust);
  const bronze = paint('metal', PAL.bronze);
  // Top hanging iron straps
  fillBox(sg, 3, 7, 1, 4, 9, 2, iron, MAT_METAL);
  fillBox(sg, 7, 7, 1, 8, 9, 2, iron, MAT_METAL);
  // Framed bakery sign with golden loaf emblem
  fillBox(sg, 1, 1, 1, 10, 7, 2, oak);
  fillBox(sg, 2, 2, 1, 9, 6, 2, bread);
  fillBox(sg, 4, 3, 1, 7, 5, 2, bronze, MAT_METAL);
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];
  sculptBakery(g, glassSpecs, isLod1);

  effectiveCtx.inspectGrid?.(g, 'root');

  // Align all overlays & movable children strictly to the actual tight bounding box center
  const mapper = computeTightMapper(g);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(gs.cellX), mapper.toY(gs.cellY), mapper.toZ(gs.cellZ)]),
        rotation: Object.freeze([...gs.rot]),
        size: Object.freeze([+(gs.wCells * VS).toFixed(4), +(gs.hCells * VS).toFixed(4)]),
        tint: gs.tint,
      }),
    ),
  );

  const clothRaw = [
    // Striped red & cream draped shop awning valances flanking +Z entrance
    { gx: 38, gy: 36, gz: PLAN_D + 8, size: [0.88, 0.52], rot: [0, 0, 0], tint: PAL.awningRed, phase: 0.2 },
    { gx: 50, gy: 36, gz: PLAN_D + 8, size: [0.88, 0.52], rot: [0, 0, 0], tint: PAL.awningCream, phase: 0.9 },
    { gx: 98, gy: 36, gz: PLAN_D + 8, size: [0.88, 0.52], rot: [0, 0, 0], tint: PAL.awningCream, phase: 0.5 },
    { gx: 110, gy: 36, gz: PLAN_D + 8, size: [0.88, 0.52], rot: [0, 0, 0], tint: PAL.awningRed, phase: 1.4 },
  ];

  const clothParts = Object.freeze(
    clothRaw.map((cp) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(cp.gx), mapper.toY(cp.gy), mapper.toZ(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: cp.phase,
      }),
    ),
  );

  const ovenDoorPivot = Object.freeze([mapper.toX(29), mapper.toY(18), mapper.toZ(60)]);
  const wheatSignPivot = Object.freeze([mapper.toX(116), mapper.toY(30), mapper.toZ(121)]);
  const builtKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: ovenDoorPivot }),
    Object.freeze({ ...kineticParts[1], pivot: wheatSignPivot }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: builtKineticParts,
  });

  // Tag root buffers with buf.name = buf.materialKey
  for (const buf of handle.object3D?.buffers ?? []) {
    if (buf?.materialKey && !buf.name) buf.name = buf.materialKey;
  }

  // Attach the 2 real separable movable child submeshes (strictly local vertices -> ZERO double offset)
  const ovenDoorChild = buildLocalKineticChild(OVEN_DOOR_NODE, sculptOvenDoorGrid(), ovenDoorPivot, lodLevel);
  const wheatSignChild = buildLocalKineticChild(WHEAT_SIGN_NODE, sculptWheatSignboardGrid(), wheatSignPivot, lodLevel);

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(ovenDoorChild, wheatSignChild);
    const origGet = handle.object3D.getObjectByName;
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      if (this.name === targetName) return this;
      for (const ch of this.children || []) {
        if (ch?.name === targetName) return ch;
      }
      return typeof origGet === 'function' ? origGet.call(this, targetName) : undefined;
    };
  }

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = builtKineticParts;
  return handle;
}
