/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p4s2_redbrick_hearth_bakery.js
 * Phase 4 (Wave P4B05 Seat neon03) Building Upgrade (Unified Variant B Micro-Voxel Upgrade, VS = 0.0625m):
 * `c8_shop_redbrick_hearth_bakery` - Redbrick Hearth Bakery (红砖暖炉面包烘焙坊).
 *
 * Architectural & Engineering Guarantees:
 *  - Two-story warm redbrick & cream-limestone street bakery grounded flush at y = 0
 *    (`bufMinY === 0`, `groundOffsetY === 0` on both LOD0 and LOD1):
 *    brownstone & cobblestone foundation plinth with +Z/-Z limestone entry steps,
 *    alternating cream-limestone corner quoins, beltcourses, and ArchitecturalRelief
 *    stepped piers & carved arch rings on all 4 facades,
 *    +Z arched shop doorway flanked by warm-lit bread showcase windows (`glassPanes`),
 *    red-and-cream striped shop awning (`clothParts`) and hanging wheat-loaf signpost,
 *    West projecting domed refractory redbrick baking oven with glowing ember firebox,
 *    uninterrupted hollow vertical chimney flue and covered firewood rack,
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
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_shop_redbrick_hearth_bakery';

// Exact grid lattice & micro-voxel architectural datums (VS = 0.0625m, S = 1.28)
const VS = 0.0625;
const S = 1.28;
const s = (v) => Math.round(v * S);

const GRID_W = 192;
const GRID_H = 170;
const GRID_D = 180;

// Main bakery outer redbrick envelope
const PLAN_A = s(26);  // 33
const PLAN_B = s(122); // 156
const PLAN_C = s(22);  // 28
const PLAN_D = s(114); // 146
const MID_X = s(74);   // 95
const MID_Z = s(68);   // 87
const WALL_T = 5;

// Outer occupied footprint extremes (strictly occupied by oven/dock/steps -> exact tight bbox)
const EXT_X0 = s(10);  // 13
const EXT_X1 = s(138); // 177
const EXT_Z0 = s(12);  // 15
const EXT_Z1 = s(128); // 164
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 95.5
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 90.0

// Vertical levels (bufMinY === 0, groundOffsetY === 0)
const GRADE = 0;
const FLOOR1_TOP = s(6);      // 8 (0.50m)
const FLOOR2_SLAB_Y0 = s(44); // 56
const FLOOR2_SLAB_Y1 = 58;
const FLOOR2_TOP = s(46);     // 59 (3.6875m)
const PLATE = s(84);          // 108 (6.75m)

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
  limestoneWarm: 0xd8cbb4,
  redbrick: 0xb45a48,
  redbrickDark: 0x8e4234,
  redbrickWarm: 0xc46854,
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

const STORY1_M = +((FLOOR2_SLAB_Y0 - FLOOR1_TOP) * VS).toFixed(4);
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(s(20) * VS).toFixed(4),
    height: +(s(30) * VS).toFixed(4),
  }),
  doorBaseY: toStaticY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1_TOP,
    cellZ: PLAN_D,
    widthCells: s(20),
    heightCells: s(30),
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
    pivot: Object.freeze([toStaticX(s(29)), toStaticY(s(18)), toStaticZ(s(60))]),
    angleRad: 1.55,
    speed: 1.2,
  }),
  Object.freeze({
    node: WHEAT_SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toStaticX(s(116)), toStaticY(s(30)), toStaticZ(s(121))]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(s(38)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(s(66)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(s(29)), y: toStaticY(s(18)), z: toStaticZ(s(66)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(s(40)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(s(66)) }) }),
    }),
    Object.freeze({
      id: 'bread_sales_counter_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(s(46)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(s(102)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(s(46)), y: toStaticY(FLOOR1_TOP + 12), z: toStaticZ(s(94)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(s(46)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(s(104)) }) }),
    }),
    Object.freeze({
      id: 'flour_pantry_storage_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(s(42)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(s(44)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(s(40)), y: toStaticY(FLOOR1_TOP + 9), z: toStaticZ(s(34)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(s(46)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(s(46)) }) }),
    }),
    Object.freeze({
      id: 'brick_oven_hearth_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(s(36)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(s(66)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(s(24)), y: toStaticY(s(16)), z: toStaticZ(s(66)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(s(38)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(s(66)) }) }),
    }),
    Object.freeze({
      id: 'kneading_bench_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(s(60)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(s(74)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(s(60)), y: toStaticY(FLOOR1_TOP + 12), z: toStaticZ(s(64)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(s(60)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(s(76)) }) }),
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
      at: Object.freeze([toStaticX(s(29)), toStaticY(s(18)), toStaticZ(s(60))]),
    }),
    Object.freeze({
      id: 'bread_sales_counter_station',
      kind: 'station',
      domain: 'trade',
      socket: 'bread_sales_counter_socket',
      at: Object.freeze([toStaticX(s(46)), toStaticY(FLOOR1_TOP + 12), toStaticZ(s(94))]),
    }),
    Object.freeze({
      id: 'flour_pantry_storage',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['flour', 'bread', 'grain', 'spice']),
      socket: 'flour_pantry_storage_socket',
      at: Object.freeze([toStaticX(s(40)), toStaticY(FLOOR1_TOP + 9), toStaticZ(s(34))]),
    }),
    Object.freeze({
      id: 'brick_oven_hearth_light',
      kind: 'light',
      socket: 'brick_oven_hearth_socket',
      at: Object.freeze([toStaticX(s(24)), toStaticY(s(16)), toStaticZ(s(66))]),
    }),
    Object.freeze({
      id: 'kneading_bench_station',
      kind: 'station',
      domain: 'crafting',
      socket: 'kneading_bench_socket',
      at: Object.freeze([toStaticX(s(60)), toStaticY(FLOOR1_TOP + 12), toStaticZ(s(64))]),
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
  fillBox(g, x - 1, y - 3, z - 1, x + 2, y - 1, z + 2, ironFn, MAT_METAL);
  fillBox(g, x - 1, y, z - 1, x + 2, y + 3, z + 2, glowHex, MAT_GLOW);
  fillBox(g, x - 1, y + 4, z - 1, x + 2, y + 5, z + 2, bronzeFn, MAT_METAL);
}

// Helper: recessed bakery window along Z-wall with limestone sill, shutters & optional flower box
function carveBakeryWindowZ(g, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, limestoneFn, oakFn, shutterFn, clayFn, foliageFn, glassSpecs, withFlowerBox, isLod1 } = opts;
  const zIn0 = dirZ > 0 ? zWall - WALL_T - 1 : zWall - 2;
  const zIn1 = dirZ > 0 ? zWall + 2 : zWall + WALL_T + 1;
  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  fillBox(g, wx - halfW - 2, wy - 2, zWall, wx + halfW + 2, wy - 1, zWall + dirZ * 3, limestoneFn);
  fillBox(g, wx - halfW - 2, wy, zWall, wx - halfW - 1, wy + height, zWall + dirZ * 2, oakFn);
  fillBox(g, wx + halfW + 1, wy, zWall, wx + halfW + 2, wy + height, zWall + dirZ * 2, oakFn);
  fillBox(g, wx - halfW - 2, wy + height + 1, zWall, wx + halfW + 2, wy + height + 2, zWall + dirZ * 3, limestoneFn);

  const shW = Math.max(4, Math.floor(halfW * 0.55));
  fillBox(g, wx - halfW - 2 - shW, wy, zWall + dirZ, wx - halfW - 3, wy + height, zWall + dirZ * 2, shutterFn);
  fillBox(g, wx + halfW + 3, wy, zWall + dirZ, wx + halfW + 2 + shW, wy + height, zWall + dirZ * 2, shutterFn);

  if (withFlowerBox) {
    fillBox(g, wx - halfW, wy - 5, zWall + dirZ, wx + halfW, wy - 2, zWall + dirZ * 4, clayFn);
    fillBox(g, wx - halfW + 1, wy - 1, zWall + dirZ * 2, wx + halfW - 1, wy + 2, zWall + dirZ * 4, foliageFn);
  }

  if (!isLod1) {
    fillBox(g, wx, wy, zWall, wx + 1, wy + height, zWall, oakFn);
    fillBox(g, wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5) + 1, zWall, oakFn);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.5,
    cellZ: zWall - dirZ * 1.5,
    wCells: Math.max(2, halfW * 2 - 1),
    hCells: Math.max(2, height - 1),
    rot: [0, dirZ > 0 ? 0 : +Math.PI.toFixed(6), 0],
    tint: PAL.warmGlass,
  });
}

// Helper: recessed bakery window along X-wall
function carveBakeryWindowX(g, opts) {
  const { xWall, wy, wz, dirX, halfD, height, limestoneFn, oakFn, shutterFn, glassSpecs, isLod1 } = opts;
  const xIn0 = dirX > 0 ? xWall - WALL_T - 1 : xWall - 2;
  const xIn1 = dirX > 0 ? xWall + 2 : xWall + WALL_T + 1;
  g.clearBox(xIn0, wy, wz - halfD, xIn1, wy + height, wz + halfD);

  fillBox(g, xWall, wy - 2, wz - halfD - 2, xWall + dirX * 3, wy - 1, wz + halfD + 2, limestoneFn);
  fillBox(g, xWall, wy, wz - halfD - 2, xWall + dirX * 2, wy + height, wz - halfD - 1, oakFn);
  fillBox(g, xWall, wy, wz + halfD + 1, xWall + dirX * 2, wy + height, wz + halfD + 2, oakFn);
  fillBox(g, xWall, wy + height + 1, wz - halfD - 2, xWall + dirX * 3, wy + height + 2, wz + halfD + 2, limestoneFn);

  const shD = Math.max(4, Math.floor(halfD * 0.55));
  fillBox(g, xWall + dirX, wy, wz - halfD - 2 - shD, xWall + dirX * 2, wy + height, wz - halfD - 3, shutterFn);
  fillBox(g, xWall + dirX, wy, wz + halfD + 3, xWall + dirX * 2, wy + height, wz + halfD + 2 + shD, shutterFn);

  if (!isLod1) {
    fillBox(g, xWall, wy, wz, xWall, wy + height, wz + 1, oakFn);
    fillBox(g, xWall, wy + Math.floor(height * 0.5), wz - halfD, xWall, wy + Math.floor(height * 0.5) + 1, wz + halfD, oakFn);
  }

  glassSpecs.push({
    cellX: xWall - dirX * 1.5,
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
  const limestoneWarm = paint('ashlar', PAL.limestoneWarm);
  const redbrick = paint('ashlar', PAL.redbrick);
  const redbrickDark = paint('ashlar', PAL.redbrickDark);
  const redbrickWarm = paint('ashlar', PAL.redbrickWarm);
  const ovenBrick = paint('ashlar', PAL.ovenBrick);
  const oak = paint('timber', PAL.oak);
  const oakDark = paint('timber', PAL.oakDark);
  const plank = paint('timber', PAL.plank);
  const quarryTile = paint('tile', PAL.quarryTile);
  const clayRoof = paint('tile', PAL.clayRoof);
  const clayRoofDark = paint('tile', PAL.clayRoofDark);
  const clayRidge = paint('tile', PAL.clayRidge);
  const shutterRed = paint('timber', PAL.shutterRed);
  const awningRed = paint('silk', PAL.awningRed);
  const awningCream = paint('silk', PAL.awningCream);
  const flourSack = paint('plaster', PAL.flourSack);
  const breadCrust = paint('plaster', PAL.breadCrust);
  const foliage = paint('thatch', PAL.foliage);
  const iron = paint('metal', PAL.iron);
  const bronze = paint('metal', PAL.bronze);

  // =========================================================================
  // 1. GROUNDED BROWNSTONE & COBBLESTONE PLINTH (y = 0..FLOOR1_TOP) & +Z/-Z STEPS
  // =========================================================================
  fillBox(g, s(22), 0, s(18), s(126), FLOOR1_TOP - 1, s(122), stoneDeep);
  fillBox(g, s(23), FLOOR1_TOP, s(19), s(125), FLOOR1_TOP, s(121), cobble);
  // Warm quarry-tile interior shop floor
  fillBox(g, PLAN_A + 3, FLOOR1_TOP, PLAN_C + 3, PLAN_B - 3, FLOOR1_TOP, PLAN_D - 3, quarryTile);
  // Limestone curb trim on sidewalk apron
  fillBox(g, s(22), FLOOR1_TOP, s(121), s(126), FLOOR1_TOP, s(122), limestoneDark);
  fillBox(g, s(22), FLOOR1_TOP, s(18), s(126), FLOOR1_TOP, s(19), limestoneDark);

  // Broad +Z limestone street entrance steps (z = s(123)..EXT_Z1 -> grounds EXT_Z1!)
  fillBox(g, s(60), 0, s(123), s(88), 6, s(124), limestone);
  fillBox(g, s(60), 0, s(125), s(88), 4, s(126), limestoneWarm);
  fillBox(g, s(60), 0, s(127), s(88), 2, EXT_Z1, limestone);
  fillBox(g, s(56), 0, s(123), s(59), FLOOR1_TOP + 1, EXT_Z1, plinth);
  fillBox(g, s(89), 0, s(123), s(92), FLOOR1_TOP + 1, EXT_Z1, plinth);

  // Rear -Z limestone service steps (z = EXT_Z0..s(17) -> grounds EXT_Z0!)
  fillBox(g, s(62), 0, s(16), s(86), 6, s(17), limestone);
  fillBox(g, s(62), 0, s(14), s(86), 4, s(15), limestoneWarm);
  fillBox(g, s(62), 0, EXT_Z0, s(86), 2, s(13), limestone);

  // =========================================================================
  // 2. WARM REDBRICK WALLS, LIMESTONE QUOINS & BELTCOURSES (y = 9..PLATE)
  // =========================================================================
  const dadoTop = s(13);
  for (let y = FLOOR1_TOP + 1; y <= dadoTop; y += 1) {
    const fn = y % 2 === 0 ? plinth : stoneDeep;
    fillBox(g, PLAN_A - 1, y, PLAN_D - WALL_T + 1, PLAN_B + 1, y, PLAN_D + 1, fn);
    fillBox(g, PLAN_A - 1, y, PLAN_C - 1, PLAN_B + 1, y, PLAN_C + WALL_T - 1, fn);
    fillBox(g, PLAN_A - 1, y, PLAN_C - 1, PLAN_A + WALL_T - 1, y, PLAN_D + 1, fn);
    fillBox(g, PLAN_B - WALL_T + 1, y, PLAN_C - 1, PLAN_B + 1, y, PLAN_D + 1, fn);
  }
  // Redbrick 1F & 2F walls with limestone beltcourses
  for (let y = dadoTop + 1; y <= PLATE; y += 1) {
    const isBelt = (y === dadoTop + 1 || y === FLOOR2_TOP || y === PLATE - 1 || y === PLATE);
    const fn = isBelt ? limestone : (y % 6 === 0 ? redbrickDark : (y % 3 === 0 ? redbrickWarm : redbrick));
    const out = isBelt ? 1 : 0;
    fillBox(g, PLAN_A - out, y, PLAN_D - WALL_T + 1, PLAN_B + out, y, PLAN_D + out, fn);
    fillBox(g, PLAN_A - out, y, PLAN_C - out, PLAN_B + out, y, PLAN_C + WALL_T - 1, fn);
    fillBox(g, PLAN_A - out, y, PLAN_C - out, PLAN_A + WALL_T - 1, y, PLAN_D + out, fn);
    fillBox(g, PLAN_B - WALL_T + 1, y, PLAN_C - out, PLAN_B + out, y, PLAN_D + out, fn);
  }
  // Alternating pale cream-limestone corner quoins on all 4 corners
  for (const qx of [PLAN_A - 1, PLAN_B - 4]) {
    for (const qz of [PLAN_C - 1, PLAN_D - 4]) {
      for (let y = dadoTop + 2; y <= PLATE - 5; y += 8) {
        fillBox(g, qx, y, qz, qx + 5, y + 4, qz + 5, limestone);
      }
    }
  }

  // ArchitecturalRelief: stepped piers & carved arch rings across all 4 facades
  const frontFrame = wallFrame(g, 'front', PLAN_D);
  for (const pu of [PLAN_A + 5, s(59), s(89), PLAN_B - 5]) {
    steppedPier(frontFrame, { center: pu, base: FLOOR1_TOP + 1, spring: PLATE - 3, half: 2, stone: limestoneWarm, trim: limestone });
  }
  archRing(frontFrame, { center: MID_X, spring: s(32), radius: 13, thickness: 3, depth: 2, stone: limestone, joint: limestoneDark, key: bronze });

  const rearFrame = wallFrame(g, 'rear', PLAN_C);
  for (const pu of [PLAN_A + 5, s(62), s(86), PLAN_B - 5]) {
    steppedPier(rearFrame, { center: pu, base: FLOOR1_TOP + 1, spring: PLATE - 3, half: 2, stone: limestoneWarm, trim: limestone });
  }
  archRing(rearFrame, { center: MID_X, spring: s(32), radius: 11, thickness: 2, depth: 2, stone: limestone, joint: limestoneDark, key: bronze });

  const leftFrame = wallFrame(g, 'left', PLAN_A);
  for (const pu of [PLAN_C + 5, s(48), s(88), PLAN_D - 5]) {
    steppedPier(leftFrame, { center: pu, base: FLOOR1_TOP + 1, spring: PLATE - 3, half: 2, stone: limestoneWarm, trim: limestone });
  }

  const rightFrame = wallFrame(g, 'right', PLAN_B);
  for (const pu of [PLAN_C + 5, s(48), s(88), PLAN_D - 5]) {
    steppedPier(rightFrame, { center: pu, base: FLOOR1_TOP + 1, spring: PLATE - 3, half: 2, stone: limestoneWarm, trim: limestone });
  }

  // 2F Flour-Storage & Cooling Loft Floor Slab
  fillBox(g, PLAN_A + WALL_T, FLOOR2_SLAB_Y0, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y1, PLAN_D - WALL_T, oakDark);
  fillBox(g, PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_TOP, PLAN_D - WALL_T, plank);

  // =========================================================================
  // 3. +Z ARCHED SHOP DOORWAY, STRIPED AWNING, SIGNPOST & -Z SERVICE PORCH
  // =========================================================================
  // +Z Arched Oak Shop Doorway
  const dX0 = s(64);
  const dX1 = s(84);
  const dSpring = s(33);
  g.clearBox(dX0, FLOOR1_TOP + 1, PLAN_D - WALL_T - 2, dX1, dSpring, PLAN_D + 5);
  const dHalf = (dX1 - dX0) * 0.5;
  for (let x = dX0; x <= dX1; x += 1) {
    const dx = Math.abs(x - MID_X);
    const archY = dSpring + Math.round(Math.sqrt(Math.max(0, dHalf * dHalf - dx * dx)) * 0.35);
    g.clearBox(x, dSpring, PLAN_D - WALL_T - 2, x, archY, PLAN_D + 5);
  }
  // Cream-limestone arched portal surround & keystone
  fillBox(g, dX0 - 4, FLOOR1_TOP + 1, PLAN_D, dX0 - 1, s(36), PLAN_D + 2, limestone);
  fillBox(g, dX1 + 1, FLOOR1_TOP + 1, PLAN_D, dX1 + 4, s(36), PLAN_D + 2, limestone);
  fillBox(g, dX0 - 4, s(37), PLAN_D, dX1 + 4, s(39), PLAN_D + 2, limestone);
  fillBox(g, MID_X - 3, s(37), PLAN_D + 1, MID_X + 3, s(40), PLAN_D + 3, bronze, MAT_METAL);

  // Red-and-Cream Striped Canvas Shop Awning across front showcase windows
  for (const [ax0, ax1] of [[s(30), s(58)], [s(90), s(118)]]) {
    for (let step = 0; step < 9; step += 1) {
      const sy = s(42) - Math.floor(step * 0.85);
      const sz = PLAN_D + 1 + step;
      for (let x = ax0; x <= ax1; x += 1) {
        const stripeFn = Math.floor((x - ax0) / 5) % 2 === 0 ? awningRed : awningCream;
        fillBox(g, x, sy, sz, x, sy + 1, sz, stripeFn);
      }
    }
    fillBox(g, ax0 + 1, s(35), PLAN_D + 1, ax0 + 2, s(37), PLAN_D + 9, iron, MAT_METAL);
    fillBox(g, ax1 - 2, s(35), PLAN_D + 1, ax1 - 1, s(37), PLAN_D + 9, iron, MAT_METAL);
  }
  // Cantilevered wrought-iron bracket on front East pier supporting kinetic wheat-loaf signboard
  fillBox(g, s(115), s(34), PLAN_D + 1, s(117), s(35), s(122), iron, MAT_METAL);

  // Rear (-Z) Arched Service Doorway + Terracotta Rain Canopy
  g.clearBox(s(66), FLOOR1_TOP + 1, PLAN_C - 5, s(82), s(34), PLAN_C + WALL_T + 2);
  fillBox(g, s(63), FLOOR1_TOP + 1, PLAN_C - 2, s(65), s(36), PLAN_C + 1, limestone);
  fillBox(g, s(83), FLOOR1_TOP + 1, PLAN_C - 2, s(85), s(36), PLAN_C + 1, limestone);
  for (let step = 0; step < 6; step += 1) {
    fillBox(g, s(60), s(41) - step, PLAN_C - 1 - step, s(88), s(42) - step, PLAN_C - 1 - step, step % 2 === 0 ? clayRoof : clayRoofDark);
  }

  // =========================================================================
  // 4. WEST PROJECTING DOMED REDBRICK BAKING OVEN & CONTINUOUS HOLLOW CHIMNEY
  // =========================================================================
  fillBox(g, EXT_X0, 0, s(44), PLAN_A, FLOOR1_TOP, s(88), stoneDeep);
  fillBox(g, s(12), FLOOR1_TOP + 1, s(54), PLAN_A, s(15), s(80), plinth);
  // Domed refractory redbrick oven belly
  for (let y = s(16); y <= s(38); y += 1) {
    const inset = y <= s(24) ? 0 : Math.floor((y - s(24)) * 0.45);
    fillBox(g, s(12) + inset, y, s(55) + inset, PLAN_A, y, s(79) - inset, y % 3 === 0 ? redbrickDark : ovenBrick);
  }
  // Uninterrupted Hollow Vertical Redbrick Chimney Shaft rising to y = s(121)
  const chimTop = s(120);
  fillBox(g, s(13), s(24), s(62), s(22), chimTop, s(72), redbrick);
  fillBox(g, s(12), s(118), s(61), s(23), chimTop, s(73), limestone);
  // Carve interior 1F oven firebox & continuous hollow smoke flue
  g.clearBox(s(16), s(14), s(62), PLAN_A + WALL_T + 1, s(24), s(72));
  g.clearBox(s(15), s(22), s(65), s(20), chimTop + 2, s(69));
  // Glowing refractory oven ember bed & interior brick oven hearth apron
  fillBox(g, s(18), s(14), s(64), s(22), s(17), s(70), PAL.emberGlow, MAT_GLOW);
  fillBox(g, PLAN_A + WALL_T, FLOOR1_TOP + 1, s(58), PLAN_A + WALL_T + 4, s(13), s(76), plinth);
  fillBox(g, PLAN_A + WALL_T, s(13), s(58), PLAN_A + WALL_T + 5, s(13), s(76), limestone);
  // Chimney crown piers & wrought-iron spark hood (y = s(121)..s(124) = 159 -> 10.0m!)
  const hoodTop = s(124); // 159
  fillBox(g, s(13), chimTop + 1, s(62), s(14) + 1, hoodTop - 2, s(63) + 1, limestone);
  fillBox(g, s(21), chimTop + 1, s(62), s(22) + 1, hoodTop - 2, s(63) + 1, limestone);
  fillBox(g, s(13), chimTop + 1, s(71), s(14) + 1, hoodTop - 2, s(72) + 1, limestone);
  fillBox(g, s(21), chimTop + 1, s(71), s(22) + 1, hoodTop - 2, s(72) + 1, limestone);
  fillBox(g, s(12), hoodTop - 1, s(61), s(23), hoodTop, s(73), iron, MAT_METAL);

  // Attached West Covered Firewood Shed beside oven
  fillBox(g, s(12), FLOOR1_TOP + 1, s(45), s(24), FLOOR1_TOP + 15, s(52), oak);
  for (let fx = s(13); fx <= s(23); fx += 4) {
    fillBox(g, fx, FLOOR1_TOP + 3, s(44), fx + 1, FLOOR1_TOP + 13, s(45), plank);
  }
  for (let step = 0; step < 6; step += 1) {
    fillBox(g, s(11) + step * 2, s(22) + step, s(43), Math.min(PLAN_A, s(15) + step * 2), s(23) + step, s(54), clayRoof);
  }

  // =========================================================================
  // 5. EAST RAISED FLOUR-SACK RECEIVING DOCK & 2F HOIST BEAM (grounds EXT_X1!)
  // =========================================================================
  fillBox(g, PLAN_B, 0, s(46), EXT_X1, FLOOR1_TOP, s(90), plinth);
  fillBox(g, PLAN_B + 1, FLOOR1_TOP, s(47), EXT_X1 - 1, FLOOR1_TOP, s(89), cobble);
  // Stacked burlap flour sacks & oak flour barrels on East dock
  fillBox(g, PLAN_B + 3, FLOOR1_TOP + 1, s(52), PLAN_B + 13, FLOOR1_TOP + 12, s(64), flourSack);
  fillBox(g, PLAN_B + 4, FLOOR1_TOP + 13, s(54), PLAN_B + 11, FLOOR1_TOP + 18, s(62), flourSack);
  fillBox(g, PLAN_B + 4, FLOOR1_TOP + 1, s(70), PLAN_B + 13, FLOOR1_TOP + 13, s(77), oak);
  fillBox(g, PLAN_B + 4, FLOOR1_TOP + 5, s(70), PLAN_B + 13, FLOOR1_TOP + 5, s(77), iron, MAT_METAL);
  fillBox(g, PLAN_B + 4, FLOOR1_TOP + 10, s(70), PLAN_B + 13, FLOOR1_TOP + 10, s(77), iron, MAT_METAL);
  // Sloped clay-tile dock rain hood + corner timber posts
  fillBox(g, EXT_X1 - 3, FLOOR1_TOP + 1, s(47), EXT_X1 - 1, s(31), s(48), oakDark);
  fillBox(g, EXT_X1 - 3, FLOOR1_TOP + 1, s(88), EXT_X1 - 1, s(31), s(89), oakDark);
  for (let step = 0; step < 8; step += 1) {
    const sy = s(31) + step;
    const sx1 = EXT_X1 - step * 2;
    fillBox(g, Math.max(PLAN_B, sx1 - 4), sy, s(45), sx1, sy + 1, s(91), step % 2 === 0 ? clayRoof : clayRoofDark);
  }
  // 2F East Hoist Crane Beam projecting at y = s(78)
  fillBox(g, PLAN_B, s(77), s(66), PLAN_B + 15, s(79), s(70), oakDark);
  fillBox(g, PLAN_B + 11, s(74), s(67), PLAN_B + 14, s(76), s(69), iron, MAT_METAL);

  // =========================================================================
  // 6. 1F INTERIOR FURNISHINGS & 1F -> 2F WIDE 1:2 SWITCHBACK OAK STAIRCASE
  // =========================================================================
  fillBox(g, s(34), FLOOR1_TOP + 1, s(88), s(56), FLOOR1_TOP + 10, s(96), oak);
  fillBox(g, s(33), FLOOR1_TOP + 11, s(87), s(57), FLOOR1_TOP + 12, s(97), plank);
  for (const bx of [36, 43, 50]) {
    fillBox(g, s(bx), FLOOR1_TOP + 13, s(90), s(bx + 4), FLOOR1_TOP + 16, s(94), breadCrust);
  }
  // Golden display loaves right behind both front showcase windows
  for (const bx of [38, 46, 98, 106]) {
    fillBox(g, s(bx), FLOOR1_TOP + 1, PLAN_D - WALL_T - 5, s(bx + 4), FLOOR1_TOP + 10, PLAN_D - WALL_T, oak);
    fillBox(g, s(bx) + 1, FLOOR1_TOP + 11, PLAN_D - WALL_T - 4, s(bx + 4) - 1, FLOOR1_TOP + 14, PLAN_D - WALL_T - 1, breadCrust);
  }
  // Central Oak Kneading Workbench with glowing brass lantern
  fillBox(g, s(50), FLOOR1_TOP + 1, s(58), s(70), FLOOR1_TOP + 10, s(70), oakDark);
  fillBox(g, s(49), FLOOR1_TOP + 11, s(57), s(71), FLOOR1_TOP + 12, s(71), plank);
  fillBox(g, s(52), FLOOR1_TOP + 13, s(60), s(58), FLOOR1_TOP + 15, s(66), flourSack);
  fillBox(g, s(62), FLOOR1_TOP + 13, s(62), s(64), FLOOR1_TOP + 16, s(64), PAL.lanternGlow, MAT_GLOW);
  fillBox(g, s(62), FLOOR1_TOP + 17, s(62), s(64), FLOOR1_TOP + 17, s(64), bronze, MAT_METAL);

  // North-West Flour Sack & Grain Barrel Pantry (storageProfile socket)
  fillBox(g, s(32), FLOOR1_TOP + 1, s(28), s(48), FLOOR1_TOP + 10, s(38), oak);
  fillBox(g, s(34), FLOOR1_TOP + 11, s(29), s(41), FLOOR1_TOP + 16, s(36), flourSack);
  fillBox(g, s(43), FLOOR1_TOP + 11, s(30), s(47), FLOOR1_TOP + 15, s(35), breadCrust);

  // STAIRCASE: 1F (y = 8) -> 2F LOFT (y = 59), Wide 1:2 Switchback Oak Staircase
  const stX0 = s(98); // 125
  const stMidX = s(108); // 138
  const stX1 = s(117); // 150
  const stZ0 = s(28); // 36
  const stZ1 = s(87); // 111
  g.clearBox(stX0, FLOOR2_SLAB_Y0, stZ0, stX1, FLOOR2_TOP + 42, stZ1);
  // Flight 1: 25 continuous 1:2 steps climbing North z = 111 -> 62, y = 9 -> 33
  for (let step = 0; step < 25; step += 1) {
    const sy = FLOOR1_TOP + 1 + step; // 9..33
    const sz1 = stZ1 - step * 2;
    const sz0 = sz1 - 1;
    fillBox(g, stX0, FLOOR1_TOP + 1, sz0, stMidX - 1, sy, sz1, oakDark);
    fillBox(g, stX0, sy, sz0, stMidX - 1, sy, sz1, plank);
  }
  // Mid-Landing (z = 36..61, y = 33)
  fillBox(g, stX0, FLOOR1_TOP + 1, stZ0, stX1, 32, 61, oakDark);
  fillBox(g, stX0, 33, stZ0, stX1, 33, 61, plank);
  // Flight 2: 26 continuous 1:2 steps climbing South z = 62 -> 113, y = 34 -> 59 (FLOOR2_TOP!)
  for (let step = 0; step < 26; step += 1) {
    const sy = 34 + step; // 34..59
    const sz0 = 62 + step * 2;
    const sz1 = sz0 + 1;
    fillBox(g, stMidX, FLOOR1_TOP + 1, sz0, stX1, sy, sz1, oakDark);
    fillBox(g, stMidX, sy, sz0, stX1, sy, sz1, plank);
  }
  // 2F Oak Stairwell Guardrails
  fillBox(g, stX0 - 1, FLOOR2_TOP + 1, stZ0 - 1, stX0 - 1, FLOOR2_TOP + 9, stZ1 + 1, oakDark);
  fillBox(g, stX0 - 1, FLOOR2_TOP + 10, stZ0 - 1, stX0 - 1, FLOOR2_TOP + 10, stZ1 + 1, plank);
  fillBox(g, stX0 - 1, FLOOR2_TOP + 1, stZ1 + 1, stMidX - 1, FLOOR2_TOP + 9, stZ1 + 1, oakDark);
  fillBox(g, stX0 - 1, FLOOR2_TOP + 10, stZ1 + 1, stMidX - 1, FLOOR2_TOP + 10, stZ1 + 1, plank);

  // 2F Flour-Storage & Bread-Cooling Loft Furnishings
  fillBox(g, s(34), FLOOR2_TOP + 1, s(32), s(54), FLOOR2_TOP + 18, s(42), oak);
  fillBox(g, s(35), FLOOR2_TOP + 8, s(33), s(53), FLOOR2_TOP + 10, s(41), breadCrust);
  fillBox(g, s(35), FLOOR2_TOP + 15, s(33), s(53), FLOOR2_TOP + 18, s(41), breadCrust);
  fillBox(g, s(34), FLOOR2_TOP + 1, s(80), s(50), FLOOR2_TOP + 13, s(92), flourSack);
  fillBox(g, s(60), FLOOR2_TOP + 1, s(60), s(68), FLOOR2_TOP + 9, s(68), oak);
  fillBox(g, s(63), FLOOR2_TOP + 10, s(63), s(65), FLOOR2_TOP + 13, s(65), PAL.lanternGlow, MAT_GLOW);

  // =========================================================================
  // 7. STEEP SOLID TERRACOTTA CLAY-TILE GABLE ROOF
  // =========================================================================
  const gableHalf = Math.floor((PLAN_B - PLAN_A) * 0.5);
  const roofRise = s(33); // 42
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const sy = PLATE + dy;
    const inset = Math.floor((dy / roofRise) * gableHalf);
    const gx0 = PLAN_A + inset;
    const gx1 = PLAN_B - inset;
    if (gx0 > gx1) break;
    const gFn = dy % 6 === 0 ? redbrickDark : redbrick;
    fillBox(g, gx0, sy, PLAN_D - WALL_T + 1, gx1, sy, PLAN_D, gFn);
    fillBox(g, gx0, sy, PLAN_C, gx1, sy, PLAN_C + WALL_T - 1, gFn);
  }

  // Thick solid overlapping terracotta clay-tile roof slopes
  const eaveZ0 = PLAN_C - 6;
  const eaveZ1 = PLAN_D + 6;
  for (let step = 0; step <= roofRise + 3; step += 1) {
    const sy = PLATE - 3 + step;
    const inset = Math.floor((step / (roofRise + 3)) * (gableHalf + 6));
    const lx0 = PLAN_A - 6 + inset;
    const rx1 = PLAN_B + 6 - inset;
    const rFn = step % 3 === 0 ? clayRoofDark : clayRoof;
    if (lx0 <= MID_X) {
      fillBox(g, lx0, sy, eaveZ0, Math.min(MID_X, lx0 + 5), sy + 1, eaveZ1, rFn);
    }
    if (rx1 >= MID_X) {
      fillBox(g, Math.max(MID_X, rx1 - 5), sy, eaveZ0, rx1, sy + 1, eaveZ1, rFn);
    }
  }
  // Solid ridge cap beam crowning the clay-tile roof
  const ridgeY = PLATE + roofRise;
  fillBox(g, MID_X - 4, ridgeY - 1, eaveZ0 - 1, MID_X + 4, ridgeY + 3, eaveZ1 + 1, clayRidge);
  fillBox(g, MID_X - 1, ridgeY + 4, eaveZ0, MID_X + 1, ridgeY + 4, eaveZ1, limestone);

  // =========================================================================
  // 8. 4-FACADE BAKERY SHOWCASE & LOFT WINDOWS (11 glassPanes)
  // =========================================================================
  carveBakeryWindowZ(g, {
    zWall: PLAN_D, wx: s(44), wy: FLOOR1_TOP + s(10), dirZ: 1, halfW: s(8), height: s(15),
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, clayFn: clayRoof, foliageFn: foliage,
    glassSpecs, withFlowerBox: false, isLod1,
  });
  carveBakeryWindowZ(g, {
    zWall: PLAN_D, wx: s(104), wy: FLOOR1_TOP + s(10), dirZ: 1, halfW: s(8), height: s(15),
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, clayFn: clayRoof, foliageFn: foliage,
    glassSpecs, withFlowerBox: false, isLod1,
  });
  carveBakeryWindowZ(g, {
    zWall: PLAN_D, wx: s(46), wy: FLOOR2_TOP + s(12), dirZ: 1, halfW: s(6), height: s(14),
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, clayFn: clayRoof, foliageFn: foliage,
    glassSpecs, withFlowerBox: true, isLod1,
  });
  carveBakeryWindowZ(g, {
    zWall: PLAN_D, wx: s(102), wy: FLOOR2_TOP + s(12), dirZ: 1, halfW: s(6), height: s(14),
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, clayFn: clayRoof, foliageFn: foliage,
    glassSpecs, withFlowerBox: true, isLod1,
  });
  carveBakeryWindowZ(g, {
    zWall: PLAN_D, wx: MID_X, wy: PLATE + s(5), dirZ: 1, halfW: s(5), height: s(12),
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, clayFn: clayRoof, foliageFn: foliage,
    glassSpecs, withFlowerBox: false, isLod1,
  });
  // Rear (-Z) 1F & 2F windows
  carveBakeryWindowZ(g, {
    zWall: PLAN_C, wx: s(44), wy: FLOOR1_TOP + s(12), dirZ: -1, halfW: s(6), height: s(14),
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, clayFn: clayRoof, foliageFn: foliage,
    glassSpecs, withFlowerBox: false, isLod1,
  });
  carveBakeryWindowZ(g, {
    zWall: PLAN_C, wx: MID_X, wy: FLOOR2_TOP + s(12), dirZ: -1, halfW: s(6), height: s(14),
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, clayFn: clayRoof, foliageFn: foliage,
    glassSpecs, withFlowerBox: true, isLod1,
  });
  // West (-X) 2F windows
  carveBakeryWindowX(g, {
    xWall: PLAN_A, wy: FLOOR2_TOP + s(12), wz: s(40), dirX: -1, halfD: s(5), height: s(14),
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, glassSpecs, isLod1,
  });
  carveBakeryWindowX(g, {
    xWall: PLAN_A, wy: FLOOR2_TOP + s(12), wz: s(96), dirX: -1, halfD: s(5), height: s(14),
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, glassSpecs, isLod1,
  });
  // East (+X) 2F windows
  carveBakeryWindowX(g, {
    xWall: PLAN_B, wy: FLOOR2_TOP + s(12), wz: s(46), dirX: 1, halfD: s(5), height: s(14),
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, glassSpecs, isLod1,
  });
  carveBakeryWindowX(g, {
    xWall: PLAN_B, wy: FLOOR2_TOP + s(12), wz: s(94), dirX: 1, halfD: s(5), height: s(14),
    limestoneFn: limestone, oakFn: oak, shutterFn: shutterRed, glassSpecs, isLod1,
  });

  // =========================================================================
  // 9. STREET BAKERY NIGHT LANTERNS (emissive_glow >= 2x2x2) & BANNER ARMS
  // =========================================================================
  placeBakeryLantern(g, s(60), s(28), PLAN_D + 3, iron, bronze, PAL.lanternGlow);
  placeBakeryLantern(g, s(88), s(28), PLAN_D + 3, iron, bronze, PAL.lanternGlow);
  placeBakeryLantern(g, s(62), s(26), PLAN_C - 3, iron, bronze, PAL.lanternGlow);
  placeBakeryLantern(g, s(86), s(26), PLAN_C - 3, iron, bronze, PAL.lanternGlow);

  // Final pass guaranteeing +Z and -Z doorways stay 100% unobstructed
  g.clearBox(dX0, FLOOR1_TOP + 1, PLAN_D - WALL_T - 2, dX1, dSpring, PLAN_D + 5);
  g.clearBox(s(66), FLOOR1_TOP + 1, PLAN_C - 5, s(82), s(34), PLAN_C + WALL_T + 2);
}

// Kinetic Child 1: Hinged Forged-Iron Redbrick Baking Oven Door (strictly local grid)
function sculptOvenDoorGrid() {
  const dg = new VoxelCraftGrid(6, 13, 13, { voxelSizeMeters: VS });
  const iron = paint('metal', PAL.iron);
  const bronze = paint('metal', PAL.bronze);
  fillBox(dg, 1, 1, 1, 3, 11, 11, iron, MAT_METAL);
  fillBox(dg, 3, 5, 8, 4, 7, 9, bronze, MAT_METAL);
  fillBox(dg, 1, 2, 1, 3, 4, 3, bronze, MAT_METAL);
  fillBox(dg, 1, 8, 1, 3, 10, 3, bronze, MAT_METAL);
  return dg;
}

// Kinetic Child 2: Swinging Wrought-Iron Wheat-Loaf Bakery Signboard (strictly local grid)
function sculptWheatSignboardGrid() {
  const sg = new VoxelCraftGrid(16, 13, 5, { voxelSizeMeters: VS });
  const iron = paint('metal', PAL.iron);
  const oak = paint('timber', PAL.oakDark);
  const bread = paint('plaster', PAL.breadCrust);
  const bronze = paint('metal', PAL.bronze);
  fillBox(sg, 4, 9, 1, 5, 12, 3, iron, MAT_METAL);
  fillBox(sg, 10, 9, 1, 11, 12, 3, iron, MAT_METAL);
  fillBox(sg, 1, 1, 1, 14, 9, 3, oak);
  fillBox(sg, 3, 3, 1, 12, 7, 3, bread);
  fillBox(sg, 5, 4, 1, 10, 6, 3, bronze, MAT_METAL);
  return sg;
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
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
    { gx: s(38), gy: s(36), gz: PLAN_D + 10, size: [0.88, 0.52], rot: [0, 0, 0], tint: PAL.awningRed, phase: 0.2 },
    { gx: s(50), gy: s(36), gz: PLAN_D + 10, size: [0.88, 0.52], rot: [0, 0, 0], tint: PAL.awningCream, phase: 0.9 },
    { gx: s(98), gy: s(36), gz: PLAN_D + 10, size: [0.88, 0.52], rot: [0, 0, 0], tint: PAL.awningCream, phase: 0.5 },
    { gx: s(110), gy: s(36), gz: PLAN_D + 10, size: [0.88, 0.52], rot: [0, 0, 0], tint: PAL.awningRed, phase: 1.4 },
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

  const ovenDoorPivot = Object.freeze([mapper.toX(s(29)), mapper.toY(s(18)), mapper.toZ(s(60))]);
  const wheatSignPivot = Object.freeze([mapper.toX(s(116)), mapper.toY(s(30)), mapper.toZ(s(121))]);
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,10,9.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.15,"hz":3.8,"floorY":0,"ceiling":8.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
