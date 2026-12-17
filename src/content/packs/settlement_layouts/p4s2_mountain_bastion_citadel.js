/**
 * @file src/content/packs/settlement_layouts/p4s2_mountain_bastion_citadel.js
 * Phase 4 (Wave P4B02 Seat neon03) Complex Building Upgrade:
 * `c1_settle_planner_mountain_bastion_citadel` - Mountain Pass Angular Star-Bastion Citadel
 * (山岳关隘棱堡巨塞主帅要塞).
 *
 * Architectural & Engineering Guarantees:
 *  - Multi-wing 3-level fortified mountain pass star-bastion complex:
 *    South stepped granite parade plinth with twin forged-iron war braziers,
 *    projecting +Z twin-turret barbican gatehouse & vaulted through-sally-port (+Z to -Z),
 *    battered dark-granite lower fortress redoubt with projecting East/West angular V-prows,
 *    walkable 1F West armory/war-room & East hearth/stair wing (continuous hollow chimney flue),
 *    2F crenellated command rampart deck with corner bartizan watch-turrets,
 *    and towering Northern Ironthorn Watch-Keep (2F Great Hall + 3F High Command Chamber)
 *    crowned by a thick solid slate pavilion roof and mountain-pass signal beacon spire.
 *  - Grounded flush at y = 0 (`bufMinY === 0`, `groundOffsetY === 0`) on both LOD0 and LOD1.
 *  - Continuous even-aligned staircases connecting all 3 levels (1F -> 2F armored switchback stair,
 *    2F -> 3F L-shaped keep stair) with >= 2.88m clear headroom, unobstructed clearBox doorways
 *    (zero glass in passages), `levels_disconnected = false`, `detached_cells = 0`.
 *  - Two separable movable child submeshes (`citadel_portcullis_winch` actuator,
 *    `citadel_spire_weathervane` oscillate) with purely local vertices around pivot (zero double offset),
 *    `position`/`pivot`/`rotation`/`isBone`, and `buf.name = buf.materialKey`.
 *  - Top-level lazy static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *    `furnishingMeta`, `kineticParts`, `build`) passing `readAtomicSpec(entry)` without invoking `build()`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_settle_planner_mountain_bastion_citadel';

// Exact grid lattice & even-aligned architectural datums
const VS = 0.08; // 0.08m voxel scale (12.5 cells/m)
const GRID_W = 160; // 12.80m X
const GRID_H = 164; // 13.12m Y
const GRID_D = 152; // 12.16m Z

// Main lower redoubt outer envelope (even-aligned for clean LOD1 2x downsampling)
const PLAN_A = 20;
const PLAN_B = 140;
const PLAN_C = 16;
const PLAN_D = 104;
const MID_X = 80;
const WALL_T = 4;

// Northern Ironthorn Watch-Keep outer envelope
const KEEP_X0 = 44;
const KEEP_X1 = 116;
const KEEP_Z0 = 16;
const KEEP_Z1 = 60;
const KEEP_MID_Z = 38;

// Outer complex footprint extremes (strictly occupied by plinth & stairs -> exact tight bbox)
// X spans 6..154 (center = 80.5), Z spans 6..146 (center = 76.5), Y spans 0..159
const EXT_X0 = 6;
const EXT_X1 = 154;
const EXT_Z0 = 6;
const EXT_Z1 = 146;
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 80.5
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 76.5

// Vertical levels (all even-aligned, bufMinY === 0, groundOffsetY === 0)
const GRADE = 0;
const FLOOR1_TOP = 6; // 0.48m granite parade deck & 1F garrison floor
const FLOOR2_SLAB_Y0 = 44;
const FLOOR2_SLAB_Y1 = 45;
const FLOOR2_TOP = 46; // 3.68m 2F crenellated command rampart deck & 2F keep floor (3.04m clear 1F)
const FLOOR3_SLAB_Y0 = 74;
const FLOOR3_SLAB_Y1 = 75;
const FLOOR3_TOP = 76; // 6.08m 3F watch-keep high command chamber (2.24m clear 2F)
const KEEP_PLATE = 122; // 9.76m watch-keep cornice plate (2.88m clear 3F)

// Material keys
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

// Named kinetic child nodes
const WINCH_NODE = 'citadel_portcullis_winch';
const VANE_NODE = 'citadel_spire_weathervane';

// Static coordinate helpers aligned with exact occupied bbox center
const toStaticX = (gx) => +((gx - STATIC_CX) * VS).toFixed(4);
const toStaticY = (gy) => +(gy * VS).toFixed(4);
const toStaticZ = (gz) => +((gz - STATIC_CZ) * VS).toFixed(4);

// Palette hex constants (distinctColorCount >> 6, zero colorHex=0)
const PAL = Object.freeze({
  blackBasalt: 0x2f3339,
  darkGranite: 0x4d5258,
  granitePaver: 0x676d75,
  paleAshlar: 0x9ea3a8,
  slateTile: 0x3b4757,
  slateRidge: 0x566478,
  wroughtIron: 0x363b42,
  darkOak: 0x4f3926,
  warmOak: 0x76573b,
  brassGold: 0xc99a3a,
  crimsonBanner: 0x8e2828,
  ironBanner: 0x2c3c4f,
  emberGlow: 0xff7828,
  lanternAmber: 0xffc864,
  signalGold: 0xffe08a,
  leadedGlass: 0x7b96ad,
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: KEEP_PLATE,
});

const STORY1_M = +((FLOOR2_SLAB_Y0 - FLOOR1_TOP) * VS).toFixed(4); // 3.04m
const STORY2_M = +((FLOOR3_SLAB_Y0 - FLOOR2_TOP) * VS).toFixed(4); // 3.04m
const STORY3_M = +((KEEP_PLATE - FLOOR3_TOP) * VS).toFixed(4); // 2.88m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  doorClearanceMeters: Object.freeze({
    width: +(24 * VS).toFixed(4), // 1.92m
    height: +(32 * VS).toFixed(4), // 2.56m
  }),
  doorBaseY: toStaticY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1_TOP,
    cellZ: PLAN_D,
    widthCells: 24,
    heightCells: 32,
  }),
  footprintMeters: Object.freeze([
    +((EXT_X1 - EXT_X0 + 1) * VS).toFixed(4),
    +((EXT_Z1 - EXT_Z0 + 1) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'citadel_sally_port_gallery',
      name: '关隘中轴拱廊与瓮城闸门通道',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'fortress_sally_port',
    }),
    Object.freeze({
      id: 'west_armory_and_war_room',
      name: '西翼军械库与战术沙盘厅',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'armory_hall',
    }),
    Object.freeze({
      id: 'east_garrison_hearth_stair_hall',
      name: '东翼戍卫火塘与折跑石梯厅',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'garrison_hearth_hall',
    }),
    Object.freeze({
      id: 'upper_crenellated_command_rampart',
      name: '二层雉堞棱堡校场与铁棘堡大厅',
      floor: 1,
      floorY: toStaticY(FLOOR2_TOP),
      ceilingM: STORY2_M,
      kind: 'fortress_rampart_keep',
    }),
    Object.freeze({
      id: 'watch_keep_high_command_chamber',
      name: '三层铁棘主塔指挥与烽火观星室',
      floor: 2,
      floorY: toStaticY(FLOOR3_TOP),
      ceilingM: STORY3_M,
      kind: 'watch_keep_chamber',
    }),
  ]),
});

// Top-level lazy static kineticParts (pivots re-synced in build() to tight bbox)
export const kineticParts = Object.freeze([
  Object.freeze({
    node: WINCH_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toStaticX(93.5), toStaticY(22), toStaticZ(97.5)]),
    angleRad: 1.5708,
    speed: 1.1,
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toStaticX(MID_X + 0.5), toStaticY(160), toStaticZ(KEEP_MID_Z + 0.5)]),
    amplitude: 0.42,
    speed: 0.55,
  }),
]);

// Top-level lazy static furnishingMeta (strictly aligned with atomicSpec sockets)
export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'armory_vault',
    slots: 12,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'portcullis_winch_socket',
      part: WINCH_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(88), y: toStaticY(FLOOR1_TOP), z: toStaticZ(96) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(92), y: toStaticY(FLOOR1_TOP + 12), z: toStaticZ(97) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(84), y: toStaticY(FLOOR1_TOP), z: toStaticZ(94) }) }),
    }),
    Object.freeze({
      id: 'war_table_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(54), y: toStaticY(FLOOR1_TOP), z: toStaticZ(60) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(46), y: toStaticY(FLOOR1_TOP + 9), z: toStaticZ(60) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(58), y: toStaticY(FLOOR1_TOP), z: toStaticZ(60) }) }),
    }),
    Object.freeze({
      id: 'armory_storage_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(40), y: toStaticY(FLOOR1_TOP), z: toStaticZ(40) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(38), y: toStaticY(FLOOR1_TOP + 8), z: toStaticZ(31) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(44), y: toStaticY(FLOOR1_TOP), z: toStaticZ(42) }) }),
    }),
    Object.freeze({
      id: 'garrison_hearth_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(110), y: toStaticY(FLOOR1_TOP), z: toStaticZ(32) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(110), y: toStaticY(FLOOR1_TOP + 8), z: toStaticZ(24) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(106), y: toStaticY(FLOOR1_TOP), z: toStaticZ(34) }) }),
    }),
    Object.freeze({
      id: 'spire_beacon_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(64), y: toStaticY(FLOOR3_TOP), z: toStaticZ(42) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(60), y: toStaticY(FLOOR3_TOP + 10), z: toStaticZ(40) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(66), y: toStaticY(FLOOR3_TOP), z: toStaticZ(44) }) }),
    }),
  ]),
});

// Top-level lazy static atomicSpec v1 (passes readAtomicSpec without calling build())
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'portcullis_winch_station',
      kind: 'station',
      domain: 'defense',
      node: WINCH_NODE,
      socket: 'portcullis_winch_socket',
      at: Object.freeze([toStaticX(93.5), toStaticY(22), toStaticZ(97.5)]),
    }),
    Object.freeze({
      id: 'war_table_station',
      kind: 'station',
      domain: 'command',
      socket: 'war_table_socket',
      at: Object.freeze([toStaticX(45), toStaticY(FLOOR1_TOP + 10), toStaticZ(60)]),
    }),
    Object.freeze({
      id: 'armory_crate_storage',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['weapon', 'armor', 'supply']),
      socket: 'armory_storage_socket',
      at: Object.freeze([toStaticX(38), toStaticY(FLOOR1_TOP + 8), toStaticZ(28)]),
    }),
    Object.freeze({
      id: 'garrison_hearth_light',
      kind: 'light',
      socket: 'garrison_hearth_socket',
      at: Object.freeze([toStaticX(110), toStaticY(FLOOR1_TOP + 8), toStaticZ(23)]),
    }),
    Object.freeze({
      id: 'spire_beacon_light',
      kind: 'light',
      socket: 'spire_beacon_socket',
      at: Object.freeze([toStaticX(MID_X + 0.5), toStaticY(152), toStaticZ(KEEP_MID_Z + 0.5)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'planner_mountain_bastion_citadel',
  name: '山岳关隘棱堡巨塞主帅要塞',
  nameEn: 'Mountain Pass Angular Star-Bastion Citadel',
  category: 'building',
  stories: 3,
  floors: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: KEEP_PLATE,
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

// Helper: forged-iron fortress wall sconce (>= 2x2x2 emissive_glow core) flush-seated on wall
function placeIronSconce(g, x, y, z, ironFn, brassFn, glowHex) {
  fillBox(g, x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, ironFn, MAT_METAL);
  fillBox(g, x - 1, y, z - 1, x + 1, y + 2, z + 1, glowHex, MAT_GLOW);
  fillBox(g, x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, brassFn, MAT_METAL);
}

// Helper: recessed arched fortress window along Z-wall
function carveFortressWindowZ(g, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, trimFn, basaltFn, ironFn, glassSpecs, isLod1 } = opts;
  const zIn0 = dirZ > 0 ? zWall - WALL_T - 1 : zWall - 1;
  const zIn1 = dirZ > 0 ? zWall + 1 : zWall + WALL_T + 1;
  const zOut1 = zWall + dirZ;
  const springY = wy + height - 3;

  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, springY, zIn1);
  for (let dy = 1; dy <= 3; dy += 1) {
    const hw = Math.max(1, Math.round(halfW * Math.sqrt(Math.max(0, 1 - (dy / 4) * (dy / 4)))));
    g.clearBox(wx - hw, springY + dy, zIn0, wx + hw, springY + dy, zIn1);
  }

  // Moulded ashlar sill, basalt corbels, jambs & drip hood
  fillBox(g, wx - halfW - 2, wy - 2, zWall, wx + halfW + 2, wy - 1, zWall + dirZ * 2, trimFn);
  fillBox(g, wx - halfW - 1, wy - 4, zWall, wx - halfW, wy - 3, zWall + dirZ * 2, basaltFn);
  fillBox(g, wx + halfW, wy - 4, zWall, wx + halfW + 1, wy - 3, zWall + dirZ * 2, basaltFn);
  fillBox(g, wx - halfW - 2, wy, zWall, wx - halfW - 1, springY + 1, zOut1, trimFn);
  fillBox(g, wx + halfW + 1, wy, zWall, wx + halfW + 2, springY + 1, zOut1, trimFn);
  fillBox(g, wx - halfW - 2, wy + height + 1, zWall, wx + halfW + 2, wy + height + 2, zWall + dirZ * 2, trimFn);
  fillBox(g, wx - halfW - 3, wy + height + 3, zWall, wx + halfW + 3, wy + height + 3, zWall + dirZ * 2, ironFn, MAT_METAL);

  if (!isLod1) {
    fillBox(g, wx, wy, zWall, wx, wy + height - 1, zWall, ironFn, MAT_METAL);
    fillBox(g, wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5), zWall, ironFn, MAT_METAL);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.5,
    cellZ: zWall - dirZ * 1.2,
    wCells: Math.max(2, halfW * 2 - 1),
    hCells: Math.max(2, height - 1),
    rot: [0, dirZ > 0 ? 0 : +Math.PI.toFixed(6), 0],
    tint: PAL.leadedGlass,
  });
}

// Helper: recessed arched fortress window along X-wall
function carveFortressWindowX(g, opts) {
  const { xWall, wy, wz, dirX, halfD, height, trimFn, basaltFn, ironFn, glassSpecs, isLod1 } = opts;
  const xIn0 = dirX > 0 ? xWall - WALL_T - 1 : xWall - 1;
  const xIn1 = dirX > 0 ? xWall + 1 : xWall + WALL_T + 1;
  const xOut1 = xWall + dirX;
  const springY = wy + height - 3;

  g.clearBox(xIn0, wy, wz - halfD, xIn1, springY, wz + halfD);
  for (let dy = 1; dy <= 3; dy += 1) {
    const hd = Math.max(1, Math.round(halfD * Math.sqrt(Math.max(0, 1 - (dy / 4) * (dy / 4)))));
    g.clearBox(xIn0, springY + dy, wz - hd, xIn1, springY + dy, wz + hd);
  }

  fillBox(g, xWall, wy - 2, wz - halfD - 2, xWall + dirX * 2, wy - 1, wz + halfD + 2, trimFn);
  fillBox(g, xWall, wy - 4, wz - halfD - 1, xWall + dirX * 2, wy - 3, wz - halfD, basaltFn);
  fillBox(g, xWall, wy - 4, wz + halfD, xWall + dirX * 2, wy - 3, wz + halfD + 1, basaltFn);
  fillBox(g, xWall, wy, wz - halfD - 2, xOut1, springY + 1, wz - halfD - 1, trimFn);
  fillBox(g, xWall, wy, wz + halfD + 1, xOut1, springY + 1, wz + halfD + 2, trimFn);
  fillBox(g, xWall, wy + height + 1, wz - halfD - 2, xWall + dirX * 2, wy + height + 2, wz + halfD + 2, trimFn);
  fillBox(g, xWall, wy + height + 3, wz - halfD - 3, xWall + dirX * 2, wy + height + 3, wz + halfD + 3, ironFn, MAT_METAL);

  if (!isLod1) {
    fillBox(g, xWall, wy, wz, xWall, wy + height - 1, wz, ironFn, MAT_METAL);
    fillBox(g, xWall, wy + Math.floor(height * 0.5), wz - halfD, xWall, wy + Math.floor(height * 0.5), wz + halfD, ironFn, MAT_METAL);
  }

  glassSpecs.push({
    cellX: xWall - dirX * 1.2,
    cellY: wy + height * 0.5,
    cellZ: wz + 0.5,
    wCells: Math.max(2, halfD * 2 - 1),
    hCells: Math.max(2, height - 1),
    rot: [0, dirX > 0 ? +(Math.PI * 0.5).toFixed(6) : -(Math.PI * 0.5).toFixed(6), 0],
    tint: PAL.leadedGlass,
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

function sculptCitadel(g, glassSpecs, isLod1) {
  const darkGranite = paint('ashlar', PAL.darkGranite);
  const blackBasalt = paint('ashlar', PAL.blackBasalt);
  const granitePaver = paint('ashlar', PAL.granitePaver);
  const paleAshlar = paint('ashlar', PAL.paleAshlar);
  const slateTile = paint('tile', PAL.slateTile);
  const slateRidge = paint('tile', PAL.slateRidge);
  const wroughtIron = paint('metal', PAL.wroughtIron);
  const brassGold = paint('metal', PAL.brassGold);
  const darkOak = paint('timber', PAL.darkOak);
  const warmOak = paint('timber', PAL.warmOak);
  const crimsonCloth = paint('plaster', PAL.crimsonBanner);

  // =========================================================================
  // 1. GROUNDED GRANITE PARADE PLINTH (y = 0..6) & +Z APPROACH STEPS
  // =========================================================================
  fillBox(g, EXT_X0, 0, EXT_Z0, EXT_X1, FLOOR1_TOP - 1, 138, blackBasalt);
  fillBox(g, EXT_X0 + 1, FLOOR1_TOP, EXT_Z0 + 1, EXT_X1 - 1, FLOOR1_TOP, 137, granitePaver);
  // Ashlar curb trim around parade terrace perimeter
  fillBox(g, EXT_X0, FLOOR1_TOP, EXT_Z0, EXT_X1, FLOOR1_TOP, EXT_Z0 + 1, paleAshlar);
  fillBox(g, EXT_X0, FLOOR1_TOP, 137, EXT_X1, FLOOR1_TOP, 138, paleAshlar);
  fillBox(g, EXT_X0, FLOOR1_TOP, EXT_Z0, EXT_X0 + 1, FLOOR1_TOP, 138, paleAshlar);
  fillBox(g, EXT_X1 - 1, FLOOR1_TOP, EXT_Z0, EXT_X1, FLOOR1_TOP, 138, paleAshlar);

  // Broad +Z ceremonial entrance stairs (y = 0 -> y = 6, 3 even steps)
  fillBox(g, 62, 0, 139, 98, 5, 141, granitePaver);
  fillBox(g, 62, 0, 142, 98, 3, 144, granitePaver);
  fillBox(g, 62, 0, 145, 98, 1, 146, granitePaver);
  // Stepped basalt cheek walls framing the +Z approach steps
  fillBox(g, 58, 0, 139, 61, 7, 146, blackBasalt);
  fillBox(g, 99, 0, 139, 102, 7, 146, blackBasalt);
  fillBox(g, 58, 8, 139, 61, 8, 146, paleAshlar);
  fillBox(g, 99, 8, 139, 102, 8, 146, paleAshlar);

  // Twin forged-iron war braziers on South parade forecourt flanks (x=24, x=136, z=122)
  for (const bx of [24, 136]) {
    fillBox(g, bx - 5, FLOOR1_TOP + 1, 117, bx + 5, FLOOR1_TOP + 4, 127, blackBasalt);
    fillBox(g, bx - 4, FLOOR1_TOP + 5, 118, bx + 4, FLOOR1_TOP + 5, 126, paleAshlar);
    fillBox(g, bx - 2, FLOOR1_TOP + 6, 120, bx + 2, FLOOR1_TOP + 13, 124, wroughtIron, MAT_METAL);
    fillBox(g, bx - 4, FLOOR1_TOP + 14, 118, bx + 4, FLOOR1_TOP + 16, 126, wroughtIron, MAT_METAL);
    g.clearBox(bx - 2, FLOOR1_TOP + 15, 120, bx + 2, FLOOR1_TOP + 16, 124);
    fillBox(g, bx - 2, FLOOR1_TOP + 15, 120, bx + 2, FLOOR1_TOP + 18, 124, PAL.emberGlow, MAT_GLOW);
    fillBox(g, bx - 1, FLOOR1_TOP + 19, 121, bx + 1, FLOOR1_TOP + 20, 123, PAL.signalGold, MAT_GLOW);
  }

  // =========================================================================
  // 2. LOWER STAR-BASTION REDOUBT (1F: y = 7..46) & ANGULAR V-PROWS
  // =========================================================================
  // Outer battered dark-granite bastion walls with ashlar stringcourses
  for (let y = FLOOR1_TOP + 1; y <= FLOOR2_TOP; y += 1) {
    const batter = y <= 18 ? 2 : y <= 30 ? 1 : 0;
    const wallFn = (y === 18 || y === 30 || y === FLOOR2_TOP) ? paleAshlar : darkGranite;
    // South & North walls
    fillBox(g, PLAN_A - batter, y, PLAN_D - WALL_T + 1, PLAN_B + batter, y, PLAN_D + batter, wallFn);
    fillBox(g, PLAN_A - batter, y, PLAN_C - batter, PLAN_B + batter, y, PLAN_C + WALL_T - 1, wallFn);
    // West & East walls
    fillBox(g, PLAN_A - batter, y, PLAN_C - batter, PLAN_A + WALL_T - 1, y, PLAN_D + batter, wallFn);
    fillBox(g, PLAN_B - WALL_T + 1, y, PLAN_C - batter, PLAN_B + batter, y, PLAN_D + batter, wallFn);
  }

  // Projecting East & West Angular Star-Bastion V-Prows (y = 7..46)
  for (let s = 0; s < 12; s += 1) {
    const zLo = 40 + s * 2;
    const zHi = 80 - s * 2;
    if (zLo > zHi) break;
    // West V-prow (x = 19 down to 8)
    fillBox(g, PLAN_A - 1 - s, FLOOR1_TOP + 1, zLo, PLAN_A - 1 - s, FLOOR2_TOP, zHi, s % 4 === 0 ? blackBasalt : darkGranite);
    // East V-prow (x = 141 up to 152)
    fillBox(g, PLAN_B + 1 + s, FLOOR1_TOP + 1, zLo, PLAN_B + 1 + s, FLOOR2_TOP, zHi, s % 4 === 0 ? blackBasalt : darkGranite);
    // Ashlar cap & stringcourse bands on V-prows
    fillBox(g, PLAN_A - 1 - s, 18, zLo, PLAN_A - 1 - s, 18, zHi, paleAshlar);
    fillBox(g, PLAN_A - 1 - s, 30, zLo, PLAN_A - 1 - s, 30, zHi, paleAshlar);
    fillBox(g, PLAN_A - 1 - s, FLOOR2_TOP, zLo, PLAN_A - 1 - s, FLOOR2_TOP, zHi, granitePaver);
    fillBox(g, PLAN_B + 1 + s, 18, zLo, PLAN_B + 1 + s, 18, zHi, paleAshlar);
    fillBox(g, PLAN_B + 1 + s, 30, zLo, PLAN_B + 1 + s, 30, zHi, paleAshlar);
    fillBox(g, PLAN_B + 1 + s, FLOOR2_TOP, zLo, PLAN_B + 1 + s, FLOOR2_TOP, zHi, granitePaver);
  }

  // Corner basalt buttress quoins on main lower bastion
  for (const cx of [PLAN_A - 2, PLAN_B - 2]) {
    for (const cz of [PLAN_C - 2, PLAN_D - 2]) {
      for (let y = FLOOR1_TOP + 1; y <= FLOOR2_TOP - 2; y += 6) {
        fillBox(g, cx, y, cz, cx + 4, y + 3, cz + 4, blackBasalt);
      }
    }
  }

  // 2F Rampart Deck Floor Slab (y = 44..46)
  fillBox(g, PLAN_A, FLOOR2_SLAB_Y0, PLAN_C, PLAN_B, FLOOR2_SLAB_Y1, PLAN_D, darkGranite);
  fillBox(g, PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, FLOOR2_TOP, PLAN_D, granitePaver);

  // =========================================================================
  // 3. SOUTH (+Z) BARBICAN GATEHOUSE & THROUGH-SALLY-PORT (+Z TO -Z)
  // =========================================================================
  // Twin projecting barbican piers flanking the +Z entrance (x=58..67, x=93..102, z=100..112)
  for (const [px0, px1] of [[58, 67], [93, 102]]) {
    fillBox(g, px0, FLOOR1_TOP + 1, 100, px1, 56, 112, darkGranite);
    fillBox(g, px0 - 1, FLOOR1_TOP + 1, 111, px1 + 1, 18, 113, blackBasalt);
    fillBox(g, px0 - 1, 30, 100, px1 + 1, 31, 113, paleAshlar);
    fillBox(g, px0 - 1, 46, 100, px1 + 1, 47, 113, paleAshlar);
    fillBox(g, px0 - 1, 56, 99, px1 + 1, 57, 113, paleAshlar);
    // Barbican pier battlements
    fillBox(g, px0, 58, 110, px0 + 3, 62, 112, blackBasalt);
    fillBox(g, px1 - 3, 58, 110, px1, 62, 112, blackBasalt);
    fillBox(g, px0 + 1, 63, 111, px0 + 2, 65, 111, wroughtIron, MAT_METAL);
    fillBox(g, px1 - 2, 63, 111, px1 - 1, 65, 111, wroughtIron, MAT_METAL);
    // Arrow slit embrasures on front of barbican piers
    g.clearBox(Math.floor((px0 + px1) * 0.5), 20, 110, Math.floor((px0 + px1) * 0.5) + 1, 38, 113);
  }
  // Overhead barbican bridge linking the twin piers (y = 40..54, z = 100..111)
  fillBox(g, 68, 40, 100, 92, 54, 111, darkGranite);
  fillBox(g, 68, 46, 110, 92, 47, 112, paleAshlar);
  // Machicolated parapet above gatehouse bridge
  for (let mx = 68; mx <= 88; mx += 6) {
    fillBox(g, mx, 55, 109, mx + 3, 60, 111, blackBasalt);
    fillBox(g, mx + 1, 61, 110, mx + 2, 63, 110, wroughtIron, MAT_METAL);
  }
  // Ironthorn crest relief medallion over gatehouse arch
  fillBox(g, MID_X - 4, 48, 112, MID_X + 4, 53, 112, brassGold, MAT_METAL);
  fillBox(g, MID_X - 2, 49, 113, MID_X + 2, 52, 113, crimsonCloth);

  // Carve arched +Z Main Gatehouse Entrance (x = 68..92, y = 7..38, z = 96..114)
  g.clearBox(68, FLOOR1_TOP + 1, 96, 92, 34, 114);
  for (let x = 68; x <= 92; x += 1) {
    const dx = Math.abs(x - MID_X);
    const archTop = 34 + Math.round(Math.sqrt(Math.max(0, 144 - dx * dx)) * 0.35);
    g.clearBox(x, 34, 96, x, archTop, 114);
  }
  // Raised forged-iron portcullis teeth cleanly above the 2.56m clear doorway (y = 37..40)
  for (let px = 71; px <= 89; px += 3) {
    fillBox(g, px, 38, 105, px, 41, 106, wroughtIron, MAT_METAL);
  }
  fillBox(g, 69, 40, 105, 91, 41, 106, wroughtIron, MAT_METAL);

  // Carve North (-Z) Rear Sally-Port Exit (x = 70..90, y = 7..35, z = 12..24)
  g.clearBox(70, FLOOR1_TOP + 1, 12, 90, 31, 24);
  for (let x = 70; x <= 90; x += 1) {
    const dx = Math.abs(x - MID_X);
    const archTop = 31 + Math.round(Math.sqrt(Math.max(0, 100 - dx * dx)) * 0.4);
    g.clearBox(x, 31, 12, x, archTop, 24);
  }
  // North sally-port ashlar arch surround
  fillBox(g, 67, FLOOR1_TOP + 1, PLAN_C - 2, 69, 36, PLAN_C, paleAshlar);
  fillBox(g, 91, FLOOR1_TOP + 1, PLAN_C - 2, 93, 36, PLAN_C, paleAshlar);
  fillBox(g, 67, 36, PLAN_C - 2, 93, 38, PLAN_C, paleAshlar);

  // =========================================================================
  // 4. 1F WALKABLE INTERIOR: COLONNADE, ARMORY, WAR-TABLE, HEARTH & STAIR 1
  // =========================================================================
  // Central sally-port colonnade piers & overhead stone vault ribs
  for (const cz of [38, 62, 86]) {
    for (const cx of [62, 95]) {
      fillBox(g, cx, FLOOR1_TOP + 1, cz, cx + 3, FLOOR2_SLAB_Y0 - 1, cz + 3, darkGranite);
      fillBox(g, cx - 1, FLOOR1_TOP + 1, cz - 1, cx + 4, FLOOR1_TOP + 3, cz + 4, blackBasalt);
      fillBox(g, cx - 1, FLOOR2_SLAB_Y0 - 3, cz - 1, cx + 4, FLOOR2_SLAB_Y0 - 1, cz + 4, paleAshlar);
    }
    // Transverse ceiling rib
    fillBox(g, 62, FLOOR2_SLAB_Y0 - 3, cz, 98, FLOOR2_SLAB_Y0 - 1, cz + 3, paleAshlar);
  }

  // West Armory & Tactical Command War-Room (x = 24..58, z = 20..98)
  // Tactical war-table with brass compass trim & glowing lantern centerpiece
  fillBox(g, 38, FLOOR1_TOP + 1, 54, 40, FLOOR1_TOP + 7, 56, darkOak);
  fillBox(g, 50, FLOOR1_TOP + 1, 54, 52, FLOOR1_TOP + 7, 56, darkOak);
  fillBox(g, 38, FLOOR1_TOP + 1, 64, 40, FLOOR1_TOP + 7, 66, darkOak);
  fillBox(g, 50, FLOOR1_TOP + 1, 64, 52, FLOOR1_TOP + 7, 66, darkOak);
  fillBox(g, 37, FLOOR1_TOP + 8, 53, 53, FLOOR1_TOP + 9, 67, warmOak);
  fillBox(g, 39, FLOOR1_TOP + 10, 55, 51, FLOOR1_TOP + 10, 65, paleAshlar);
  fillBox(g, 44, FLOOR1_TOP + 11, 59, 46, FLOOR1_TOP + 13, 61, PAL.lanternAmber, MAT_GLOW);
  fillBox(g, 44, FLOOR1_TOP + 14, 59, 46, FLOOR1_TOP + 14, 61, brassGold, MAT_METAL);

  // West armory supply crates & ironbound chests (storage socket)
  fillBox(g, 28, FLOOR1_TOP + 1, 24, 36, FLOOR1_TOP + 7, 32, darkOak);
  fillBox(g, 28, FLOOR1_TOP + 4, 24, 36, FLOOR1_TOP + 4, 32, wroughtIron, MAT_METAL);
  fillBox(g, 38, FLOOR1_TOP + 1, 24, 46, FLOOR1_TOP + 9, 32, warmOak);
  fillBox(g, 38, FLOOR1_TOP + 5, 24, 46, FLOOR1_TOP + 5, 32, wroughtIron, MAT_METAL);
  fillBox(g, 38, FLOOR1_TOP + 9, 24, 46, FLOOR1_TOP + 9, 32, brassGold, MAT_METAL);

  // West wall weapon & halberd rack
  fillBox(g, 25, FLOOR1_TOP + 1, 74, 28, FLOOR1_TOP + 22, 92, darkOak);
  for (let rz = 76; rz <= 90; rz += 4) {
    fillBox(g, 27, FLOOR1_TOP + 4, rz, 28, FLOOR1_TOP + 20, rz, wroughtIron, MAT_METAL);
    fillBox(g, 27, FLOOR1_TOP + 18, rz, 29, FLOOR1_TOP + 21, rz, paleAshlar, MAT_METAL);
  }

  // East Garrison Hearth (x = 104..116, z = 20..26) + Continuous Hollow Chimney Flue
  fillBox(g, 104, FLOOR1_TOP + 1, 20, 116, FLOOR1_TOP + 20, 26, blackBasalt);
  g.clearBox(107, FLOOR1_TOP + 2, 22, 113, FLOOR1_TOP + 12, 26);
  fillBox(g, 108, FLOOR1_TOP + 2, 22, 112, FLOOR1_TOP + 5, 24, PAL.emberGlow, MAT_GLOW);
  fillBox(g, 104, FLOOR1_TOP + 15, 20, 116, FLOOR1_TOP + 16, 27, paleAshlar);
  // Continuous hollow stone chimney shaft rising up to y = 62 (outside North bastion wall)
  fillBox(g, 107, FLOOR1_TOP + 1, 12, 113, 60, 18, blackBasalt);
  g.clearBox(109, FLOOR1_TOP + 2, 14, 111, 61, 16);
  // Connect hearth smoke hood into chimney flue at y = 18..24
  fillBox(g, 107, FLOOR1_TOP + 12, 16, 113, FLOOR1_TOP + 20, 22, blackBasalt);
  g.clearBox(109, FLOOR1_TOP + 14, 16, 111, FLOOR1_TOP + 18, 22);
  // Chimney crown cap & spark hood (seated on 4 corner piers)
  fillBox(g, 107, 61, 12, 108, 63, 13, paleAshlar);
  fillBox(g, 112, 61, 12, 113, 63, 13, paleAshlar);
  fillBox(g, 107, 61, 17, 108, 63, 18, paleAshlar);
  fillBox(g, 112, 61, 17, 113, 63, 18, paleAshlar);
  fillBox(g, 106, 64, 11, 114, 65, 19, wroughtIron, MAT_METAL);

  // Portcullis winch mounting bracket on inner East gatehouse pier (x = 93..96, y = 20..24, z = 96..99)
  fillBox(g, 95, 18, 96, 98, 26, 99, wroughtIron, MAT_METAL);

  // =========================================================================
  // 5. STAIRCASE 1: 1F (y=6) -> 2F RAMPART DECK (y=46) 1:2 SWITCHBACK STAIR
  // =========================================================================
  // Carve 2F slab stairwell opening FIRST (x = 118..135, z = 26..85, leaving z>=86 uncut!)
  g.clearBox(118, FLOOR2_SLAB_Y0, 26, 135, FLOOR2_TOP + 32, 85);
  // Flight 1 (x = 118..126): 20 continuous 1:2 steps (rise 1, run 2) climbing North z = 85 -> 46, y = 7 -> 26
  for (let step = 0; step < 20; step += 1) {
    const sy = FLOOR1_TOP + 1 + step; // 7..26
    const sz1 = 85 - step * 2;
    const sz0 = sz1 - 1;
    fillBox(g, 118, FLOOR1_TOP + 1, sz0, 126, sy, sz1, darkGranite);
    fillBox(g, 118, sy, sz0, 126, sy, sz1, granitePaver);
  }
  // Mid-Landing (x = 118..135, z = 26..45, y = 7..26)
  fillBox(g, 118, FLOOR1_TOP + 1, 26, 135, 25, 45, darkGranite);
  fillBox(g, 118, 26, 26, 135, 26, 45, granitePaver);
  // Flight 2 (x = 127..135): 20 continuous 1:2 steps (rise 1, run 2) climbing South z = 46 -> 85, y = 27 -> 46
  for (let step = 0; step < 20; step += 1) {
    const sy = 27 + step; // 27..46
    const sz0 = 46 + step * 2;
    const sz1 = sz0 + 1;
    fillBox(g, 127, FLOOR1_TOP + 1, sz0, 135, sy, sz1, darkGranite);
    fillBox(g, 127, sy, sz0, 135, sy, sz1, granitePaver);
  }
  // Safety stone parapet around the 2F stairwell cutout (West, North, South of Flight 1; Flight 2 exit z=86 open!)
  fillBox(g, 117, FLOOR2_TOP + 1, 25, 117, FLOOR2_TOP + 6, 86, blackBasalt);
  fillBox(g, 117, FLOOR2_TOP + 7, 25, 117, FLOOR2_TOP + 7, 86, paleAshlar);
  fillBox(g, 117, FLOOR2_TOP + 1, 25, 136, FLOOR2_TOP + 6, 25, blackBasalt);
  fillBox(g, 117, FLOOR2_TOP + 7, 25, 136, FLOOR2_TOP + 7, 25, paleAshlar);
  fillBox(g, 117, FLOOR2_TOP + 1, 86, 126, FLOOR2_TOP + 6, 86, blackBasalt);
  fillBox(g, 117, FLOOR2_TOP + 7, 86, 126, FLOOR2_TOP + 7, 86, paleAshlar);

  // 1F Recessed Windows (+Z and -Z walls, clear of doors & stairs)
  carveFortressWindowZ(g, {
    zWall: PLAN_D, wx: 40, wy: FLOOR1_TOP + 12, dirZ: 1, halfW: 5, height: 14,
    trimFn: paleAshlar, basaltFn: blackBasalt, ironFn: wroughtIron, glassSpecs, isLod1,
  });
  carveFortressWindowZ(g, {
    zWall: PLAN_D, wx: 120, wy: FLOOR1_TOP + 12, dirZ: 1, halfW: 5, height: 14,
    trimFn: paleAshlar, basaltFn: blackBasalt, ironFn: wroughtIron, glassSpecs, isLod1,
  });
  carveFortressWindowZ(g, {
    zWall: PLAN_C, wx: 42, wy: FLOOR1_TOP + 12, dirZ: -1, halfW: 5, height: 14,
    trimFn: paleAshlar, basaltFn: blackBasalt, ironFn: wroughtIron, glassSpecs, isLod1,
  });
  carveFortressWindowX(g, {
    xWall: PLAN_A, wy: FLOOR1_TOP + 12, wz: 28, dirX: -1, halfD: 4, height: 14,
    trimFn: paleAshlar, basaltFn: blackBasalt, ironFn: wroughtIron, glassSpecs, isLod1,
  });
  carveFortressWindowX(g, {
    xWall: PLAN_A, wy: FLOOR1_TOP + 12, wz: 92, dirX: -1, halfD: 4, height: 14,
    trimFn: paleAshlar, basaltFn: blackBasalt, ironFn: wroughtIron, glassSpecs, isLod1,
  });

  // =========================================================================
  // 6. 2F CRENELLATED COMMAND RAMPART DECK & CORNER BARTIZAN TURRETS
  // =========================================================================
  // South rampart merlons (flanking the barbican)
  for (let mx = 28; mx <= 52; mx += 8) {
    fillBox(g, mx, FLOOR2_TOP + 1, PLAN_D - 2, mx + 4, FLOOR2_TOP + 9, PLAN_D, blackBasalt);
    fillBox(g, mx + 2, FLOOR2_TOP + 10, PLAN_D - 1, mx + 2, FLOOR2_TOP + 12, PLAN_D - 1, wroughtIron, MAT_METAL);
  }
  for (let mx = 106; mx <= 130; mx += 8) {
    fillBox(g, mx, FLOOR2_TOP + 1, PLAN_D - 2, mx + 4, FLOOR2_TOP + 9, PLAN_D, blackBasalt);
    fillBox(g, mx + 2, FLOOR2_TOP + 10, PLAN_D - 1, mx + 2, FLOOR2_TOP + 12, PLAN_D - 1, wroughtIron, MAT_METAL);
  }
  // Low parapet wall connecting merlons
  fillBox(g, 26, FLOOR2_TOP + 1, PLAN_D - 2, 58, FLOOR2_TOP + 4, PLAN_D, darkGranite);
  fillBox(g, 102, FLOOR2_TOP + 1, PLAN_D - 2, 134, FLOOR2_TOP + 4, PLAN_D, darkGranite);

  // West & East perimeter rampart parapets & merlons (North & South of V-prows)
  for (const [z0, z1] of [[18, 40], [80, 96]]) {
    fillBox(g, PLAN_A, FLOOR2_TOP + 1, z0, PLAN_A + 2, FLOOR2_TOP + 4, z1, darkGranite);
    fillBox(g, PLAN_B - 2, FLOOR2_TOP + 1, z0, PLAN_B, FLOOR2_TOP + 4, z1, darkGranite);
    for (let mz = z0; mz <= z1 - 4; mz += 8) {
      fillBox(g, PLAN_A, FLOOR2_TOP + 1, mz, PLAN_A + 2, FLOOR2_TOP + 9, mz + 4, blackBasalt);
      fillBox(g, PLAN_B - 2, FLOOR2_TOP + 1, mz, PLAN_B, FLOOR2_TOP + 9, mz + 4, blackBasalt);
    }
  }
  // Angular V-prow perimeter battlements (y = 47..54)
  for (let s = 0; s < 12; s += 1) {
    const zLo = 40 + s * 2;
    const zHi = 80 - s * 2;
    if (zLo > zHi) break;
    const h = s % 3 === 0 ? 8 : 4;
    fillBox(g, PLAN_A - 1 - s, FLOOR2_TOP + 1, zLo, PLAN_A - 1 - s, FLOOR2_TOP + h, zLo + 1, blackBasalt);
    fillBox(g, PLAN_A - 1 - s, FLOOR2_TOP + 1, zHi - 1, PLAN_A - 1 - s, FLOOR2_TOP + h, zHi, blackBasalt);
    fillBox(g, PLAN_B + 1 + s, FLOOR2_TOP + 1, zLo, PLAN_B + 1 + s, FLOOR2_TOP + h, zLo + 1, blackBasalt);
    fillBox(g, PLAN_B + 1 + s, FLOOR2_TOP + 1, zHi - 1, PLAN_B + 1 + s, FLOOR2_TOP + h, zHi, blackBasalt);
  }
  // V-prow tip iron finials & glowing lookout braziers
  for (const tipX of [12, 148]) {
    fillBox(g, tipX - 1, FLOOR2_TOP + 1, 59, tipX + 1, FLOOR2_TOP + 7, 61, wroughtIron, MAT_METAL);
    fillBox(g, tipX - 1, FLOOR2_TOP + 8, 59, tipX + 1, FLOOR2_TOP + 10, 61, PAL.emberGlow, MAT_GLOW);
  }

  // Twin South-West & South-East Corner Bartizan Watch-Turrets (y = 47..74)
  for (const [bx0, bx1] of [[18, 28], [132, 142]]) {
    fillBox(g, bx0, FLOOR2_TOP + 1, 96, bx1, 64, 106, darkGranite);
    fillBox(g, bx0 - 1, 63, 95, bx1 + 1, 64, 107, paleAshlar);
    // Corner watch-lantern slits with emissive_glow
    const bMidX = Math.floor((bx0 + bx1) * 0.5);
    fillBox(g, bMidX - 1, 54, 105, bMidX + 1, 57, 107, PAL.lanternAmber, MAT_GLOW);
    // Solid conical slate turret cap (y = 65..74)
    for (let step = 0; step < 6; step += 1) {
      const sy = 65 + step * 2;
      fillBox(g, bx0 - 1 + step, sy, 95 + step, bx1 + 1 - step, Math.min(75, sy + 1), 107 - step, slateTile);
    }
    fillBox(g, bMidX, 76, 101, bMidX, 79, 101, wroughtIron, MAT_METAL);
  }

  // North Rampart Parapet flanking Watch-Keep
  fillBox(g, PLAN_A, FLOOR2_TOP + 1, PLAN_C, KEEP_X0, FLOOR2_TOP + 5, PLAN_C + 2, darkGranite);
  fillBox(g, KEEP_X1, FLOOR2_TOP + 1, PLAN_C, PLAN_B, FLOOR2_TOP + 5, PLAN_C + 2, darkGranite);
  for (let mx = PLAN_A + 4; mx <= KEEP_X0 - 6; mx += 8) {
    fillBox(g, mx, FLOOR2_TOP + 6, PLAN_C, mx + 4, FLOOR2_TOP + 9, PLAN_C + 2, blackBasalt);
  }
  for (let mx = KEEP_X1 + 4; mx <= PLAN_B - 6; mx += 8) {
    fillBox(g, mx, FLOOR2_TOP + 6, PLAN_C, mx + 4, FLOOR2_TOP + 9, PLAN_C + 2, blackBasalt);
  }

  // =========================================================================
  // 7. TOWERING NORTHERN IRONTHORN WATCH-KEEP (2F + 3F: y = 47..122)
  // =========================================================================
  // Outer Keep walls (x = 44..116, z = 16..60, thickness 4)
  for (let y = FLOOR2_TOP + 1; y <= KEEP_PLATE; y += 1) {
    const isBand = (y === FLOOR3_TOP || y === 104 || y === KEEP_PLATE);
    const wallFn = isBand ? paleAshlar : darkGranite;
    fillBox(g, KEEP_X0, y, KEEP_Z1 - WALL_T + 1, KEEP_X1, y, KEEP_Z1, wallFn);
    fillBox(g, KEEP_X0, y, KEEP_Z0, KEEP_X1, y, KEEP_Z0 + WALL_T - 1, wallFn);
    fillBox(g, KEEP_X0, y, KEEP_Z0, KEEP_X0 + WALL_T - 1, y, KEEP_Z1, wallFn);
    fillBox(g, KEEP_X1 - WALL_T + 1, y, KEEP_Z0, KEEP_X1, y, KEEP_Z1, wallFn);
  }
  // Pale ashlar corner quoins rising full height of the Watch-Keep
  for (const qx of [KEEP_X0 - 1, KEEP_X1 - 4]) {
    for (const qz of [KEEP_Z0 - 1, KEEP_Z1 - 4]) {
      for (let y = FLOOR2_TOP + 2; y <= KEEP_PLATE - 4; y += 8) {
        fillBox(g, qx, y, qz, qx + 5, y + 4, qz + 5, paleAshlar);
      }
    }
  }
  // Machicolated stone cornice & corbels at KEEP_PLATE (y = 118..122)
  fillBox(g, KEEP_X0 - 2, KEEP_PLATE - 1, KEEP_Z0 - 2, KEEP_X1 + 2, KEEP_PLATE, KEEP_Z1 + 2, paleAshlar);
  g.clearBox(KEEP_X0 + WALL_T, KEEP_PLATE - 1, KEEP_Z0 + WALL_T, KEEP_X1 - WALL_T, KEEP_PLATE, KEEP_Z1 - WALL_T);
  for (let cx = KEEP_X0; cx <= KEEP_X1; cx += 6) {
    fillBox(g, cx, KEEP_PLATE - 4, KEEP_Z1 + 1, cx + 2, KEEP_PLATE - 2, KEEP_Z1 + 2, blackBasalt);
    fillBox(g, cx, KEEP_PLATE - 4, KEEP_Z0 - 2, cx + 2, KEEP_PLATE - 2, KEEP_Z0 - 1, blackBasalt);
  }
  for (let cz = KEEP_Z0; cz <= KEEP_Z1; cz += 6) {
    fillBox(g, KEEP_X0 - 2, KEEP_PLATE - 4, cz, KEEP_X0 - 1, KEEP_PLATE - 2, cz + 2, blackBasalt);
    fillBox(g, KEEP_X1 + 1, KEEP_PLATE - 4, cz, KEEP_X1 + 2, KEEP_PLATE - 2, cz + 2, blackBasalt);
  }

  // 3F Watch-Keep Floor Slab (y = 84..86)
  fillBox(g, KEEP_X0 + WALL_T, FLOOR3_SLAB_Y0, KEEP_Z0 + WALL_T, KEEP_X1 - WALL_T, FLOOR3_SLAB_Y1, KEEP_Z1 - WALL_T, darkOak);
  fillBox(g, KEEP_X0 + WALL_T, FLOOR3_TOP, KEEP_Z0 + WALL_T, KEEP_X1 - WALL_T, FLOOR3_TOP, KEEP_Z1 - WALL_T, warmOak);

  // Carve 2F Keep Entrance Portal from 2F Rampart Deck (+Z face: x=72..88, y=47..76, >= 2.32m clear!)
  g.clearBox(72, FLOOR2_TOP + 1, KEEP_Z1 - WALL_T - 1, 88, 72, KEEP_Z1 + 2);
  for (let x = 72; x <= 88; x += 1) {
    const dx = Math.abs(x - MID_X);
    const archY = 71 + Math.round(Math.sqrt(Math.max(0, 64 - dx * dx)) * 0.25);
    g.clearBox(x, 71, KEEP_Z1 - WALL_T - 1, x, archY, KEEP_Z1 + 2);
  }
  // Keep portal ashlar surround & drip hood
  fillBox(g, 69, FLOOR2_TOP + 1, KEEP_Z1, 71, 73, KEEP_Z1 + 2, paleAshlar);
  fillBox(g, 89, FLOOR2_TOP + 1, KEEP_Z1, 91, 73, KEEP_Z1 + 2, paleAshlar);
  fillBox(g, 69, 74, KEEP_Z1, 91, 75, KEEP_Z1 + 2, paleAshlar);

  // 2F Keep Interior: Commander's Ironthorn Dais & Desk (x=52..66, z=24..34)
  fillBox(g, 52, FLOOR2_TOP + 1, 24, 66, FLOOR2_TOP + 2, 34, blackBasalt);
  fillBox(g, 55, FLOOR2_TOP + 3, 27, 63, FLOOR2_TOP + 10, 31, darkOak);
  fillBox(g, 54, FLOOR2_TOP + 11, 26, 64, FLOOR2_TOP + 11, 32, warmOak);
  fillBox(g, 58, FLOOR2_TOP + 12, 28, 60, FLOOR2_TOP + 14, 30, PAL.lanternAmber, MAT_GLOW);

  // =========================================================================
  // 8. STAIRCASE 2: 2F KEEP (y=46) -> 3F COMMAND CHAMBER (y=76) WIDE 1:2 L-STAIR
  // =========================================================================
  // Carve generous 3F stairwell cutout FIRST (leaving West exit x<=63 uncut!)
  g.clearBox(64, FLOOR3_SLAB_Y0, 20, 111, KEEP_PLATE - 2, 29);
  g.clearBox(102, FLOOR3_SLAB_Y0, 29, 111, KEEP_PLATE - 2, 48);
  // Flight A (x = 102..111, 10 cells wide): 10 continuous 1:2 steps climbing North z = 48 -> 29, y = 47 -> 56
  for (let step = 0; step < 10; step += 1) {
    const sy = FLOOR2_TOP + 1 + step; // 47..56
    const sz1 = 48 - step * 2;
    const sz0 = sz1 - 1;
    fillBox(g, 102, FLOOR2_TOP + 1, sz0, 111, sy, sz1, darkGranite);
    fillBox(g, 102, sy, sz0, 111, sy, sz1, granitePaver);
  }
  // Corner Landing (x = 102..111, z = 20..28, 10x9 cells, y = 47..57)
  fillBox(g, 102, FLOOR2_TOP + 1, 20, 111, 56, 28, darkGranite);
  fillBox(g, 102, 57, 20, 111, 57, 28, granitePaver);
  // Flight B (z = 20..29, 10 cells wide): 19 continuous 1:2 steps climbing West x = 101 -> 64, y = 58 -> 76
  for (let step = 0; step < 19; step += 1) {
    const sy = 58 + step; // 58..76
    const sx1 = 101 - step * 2;
    const sx0 = sx1 - 1;
    fillBox(g, sx0, FLOOR2_TOP + 1, 20, sx1, sy, 29, darkGranite);
    fillBox(g, sx0, sy, 20, sx1, sy, 29, granitePaver);
  }
  // 3F Oak & Iron stairwell guardrails (South of Flight B & West of Flight A; West exit x=63 open!)
  fillBox(g, 64, FLOOR3_TOP + 1, 30, 101, FLOOR3_TOP + 6, 30, darkOak);
  fillBox(g, 101, FLOOR3_TOP + 1, 30, 101, FLOOR3_TOP + 6, 48, darkOak);
  fillBox(g, 64, FLOOR3_TOP + 7, 30, 101, FLOOR3_TOP + 7, 30, wroughtIron, MAT_METAL);
  fillBox(g, 101, FLOOR3_TOP + 7, 30, 101, FLOOR3_TOP + 7, 48, wroughtIron, MAT_METAL);

  // 3F High Command Chamber Signal Astrolabe Plinth (x=56..64, z=36..44)
  fillBox(g, 56, FLOOR3_TOP + 1, 36, 64, FLOOR3_TOP + 7, 44, blackBasalt);
  fillBox(g, 57, FLOOR3_TOP + 8, 37, 63, FLOOR3_TOP + 9, 43, brassGold, MAT_METAL);
  fillBox(g, 59, FLOOR3_TOP + 10, 39, 61, FLOOR3_TOP + 13, 41, PAL.signalGold, MAT_GLOW);

  // 2F & 3F Recessed Fortress Windows across ALL 4 Watch-Keep facades
  // 2F Windows
  carveFortressWindowZ(g, {
    zWall: KEEP_Z1, wx: 57, wy: FLOOR2_TOP + 10, dirZ: 1, halfW: 4, height: 13,
    trimFn: paleAshlar, basaltFn: blackBasalt, ironFn: wroughtIron, glassSpecs, isLod1,
  });
  carveFortressWindowZ(g, {
    zWall: KEEP_Z1, wx: 103, wy: FLOOR2_TOP + 10, dirZ: 1, halfW: 4, height: 13,
    trimFn: paleAshlar, basaltFn: blackBasalt, ironFn: wroughtIron, glassSpecs, isLod1,
  });
  carveFortressWindowZ(g, {
    zWall: KEEP_Z0, wx: 60, wy: FLOOR2_TOP + 10, dirZ: -1, halfW: 4, height: 13,
    trimFn: paleAshlar, basaltFn: blackBasalt, ironFn: wroughtIron, glassSpecs, isLod1,
  });
  carveFortressWindowZ(g, {
    zWall: KEEP_Z0, wx: 80, wy: FLOOR2_TOP + 10, dirZ: -1, halfW: 4, height: 13,
    trimFn: paleAshlar, basaltFn: blackBasalt, ironFn: wroughtIron, glassSpecs, isLod1,
  });
  carveFortressWindowX(g, {
    xWall: KEEP_X0, wy: FLOOR2_TOP + 10, wz: KEEP_MID_Z, dirX: -1, halfD: 5, height: 13,
    trimFn: paleAshlar, basaltFn: blackBasalt, ironFn: wroughtIron, glassSpecs, isLod1,
  });
  // 3F Windows (all 4 facades)
  for (const wx of [58, 80, 102]) {
    carveFortressWindowZ(g, {
      zWall: KEEP_Z1, wx, wy: FLOOR3_TOP + 10, dirZ: 1, halfW: 4, height: 15,
      trimFn: paleAshlar, basaltFn: blackBasalt, ironFn: wroughtIron, glassSpecs, isLod1,
    });
    carveFortressWindowZ(g, {
      zWall: KEEP_Z0, wx, wy: FLOOR3_TOP + 10, dirZ: -1, halfW: 4, height: 15,
      trimFn: paleAshlar, basaltFn: blackBasalt, ironFn: wroughtIron, glassSpecs, isLod1,
    });
  }
  carveFortressWindowX(g, {
    xWall: KEEP_X0, wy: FLOOR3_TOP + 10, wz: KEEP_MID_Z, dirX: -1, halfD: 5, height: 15,
    trimFn: paleAshlar, basaltFn: blackBasalt, ironFn: wroughtIron, glassSpecs, isLod1,
  });
  carveFortressWindowX(g, {
    xWall: KEEP_X1, wy: FLOOR3_TOP + 10, wz: KEEP_MID_Z, dirX: 1, halfD: 5, height: 15,
    trimFn: paleAshlar, basaltFn: blackBasalt, ironFn: wroughtIron, glassSpecs, isLod1,
  });

  // =========================================================================
  // 9. SOLID STEEP SLATE PAVILION ROOF & MOUNTAIN-PASS SIGNAL BEACON SPIRE
  // =========================================================================
  // Solid ceiling deck at KEEP_PLATE (y = 121..122) closing 3F chamber cleanly
  fillBox(g, KEEP_X0, KEEP_PLATE - 1, KEEP_Z0, KEEP_X1, KEEP_PLATE, KEEP_Z1, darkOak);
  // Thick solid stepped hipped pavilion roof (y = 122..149, 4-cell overhanging eaves)
  // Using 2-cell vertical thickness per course so every diagonal step overlaps solidly (zero gaps!)
  const roofX0 = KEEP_X0 - 4;
  const roofX1 = KEEP_X1 + 4;
  const roofZ0 = KEEP_Z0 - 4;
  const roofZ1 = KEEP_Z1 + 4;
  const roofCourses = 27;
  for (let step = 0; step < roofCourses; step += 1) {
    const sy = KEEP_PLATE + step;
    const insetX = Math.floor(step * 1.15);
    const insetZ = Math.floor(step * 0.78);
    const rx0 = Math.min(MID_X - 4, roofX0 + insetX);
    const rx1 = Math.max(MID_X + 4, roofX1 - insetX);
    const rz0 = Math.min(KEEP_MID_Z - 4, roofZ0 + insetZ);
    const rz1 = Math.max(KEEP_MID_Z + 4, roofZ1 - insetZ);
    // Solid shell thickness (3 cells inward) so roof is 100% opaque from every angle
    fillBox(g, rx0, sy, rz0, rx1, sy + 1, rz0 + 2, slateTile);
    fillBox(g, rx0, sy, rz1 - 2, rx1, sy + 1, rz1, slateTile);
    fillBox(g, rx0, sy, rz0, rx0 + 2, sy + 1, rz1, slateTile);
    fillBox(g, rx1 - 2, sy, rz0, rx1, sy + 1, rz1, slateTile);
    // Ridge hip accent at the 4 diagonal corners
    fillBox(g, rx0, sy, rz0, rx0 + 1, sy + 1, rz0 + 1, slateRidge);
    fillBox(g, rx1 - 1, sy, rz0, rx1, sy + 1, rz0 + 1, slateRidge);
    fillBox(g, rx0, sy, rz1 - 1, rx0 + 1, sy + 1, rz1, slateRidge);
    fillBox(g, rx1 - 1, sy, rz1 - 1, rx1, sy + 1, rz1, slateRidge);
  }
  // Solid ridge deck sealing top of pavilion roof (y = 148..149)
  fillBox(g, MID_X - 9, 148, KEEP_MID_Z - 7, MID_X + 9, 149, KEEP_MID_Z + 7, slateRidge);

  // Mountain-Pass Signal Beacon Lantern Cupola (y = 149..159)
  fillBox(g, MID_X - 6, 149, KEEP_MID_Z - 6, MID_X + 6, 150, KEEP_MID_Z + 6, blackBasalt);
  for (const px of [MID_X - 5, MID_X + 4]) {
    for (const pz of [KEEP_MID_Z - 5, KEEP_MID_Z + 4]) {
      fillBox(g, px, 151, pz, px + 1, 155, pz + 1, wroughtIron, MAT_METAL);
    }
  }
  // Blazing 5x4x5 signal beacon core (emissive_glow >= 2x2x2)
  fillBox(g, MID_X - 2, 151, KEEP_MID_Z - 2, MID_X + 2, 154, KEEP_MID_Z + 2, PAL.signalGold, MAT_GLOW);
  // Cupola pyramidal iron cap & finial mast supporting the kinetic weathervane
  fillBox(g, MID_X - 6, 156, KEEP_MID_Z - 6, MID_X + 6, 156, KEEP_MID_Z + 6, wroughtIron, MAT_METAL);
  fillBox(g, MID_X - 4, 157, KEEP_MID_Z - 4, MID_X + 4, 157, KEEP_MID_Z + 4, slateRidge);
  fillBox(g, MID_X - 1, 158, KEEP_MID_Z - 1, MID_X + 1, 159, KEEP_MID_Z + 1, brassGold, MAT_METAL);

  // =========================================================================
  // 10. NIGHT WALL SCONCES (emissive_glow >= 2x2x2) & BANNER WALL BRACKETS
  // =========================================================================
  // Flanking +Z barbican gatehouse piers (flush-seated at z = 113)
  placeIronSconce(g, 63, 24, 113, wroughtIron, brassGold, PAL.lanternAmber);
  placeIronSconce(g, 97, 24, 113, wroughtIron, brassGold, PAL.lanternAmber);
  // Flanking 2F Watch-Keep portal (flush-seated at z = KEEP_Z1 + 1)
  placeIronSconce(g, 67, FLOOR2_TOP + 18, KEEP_Z1 + 1, wroughtIron, brassGold, PAL.lanternAmber);
  placeIronSconce(g, 93, FLOOR2_TOP + 18, KEEP_Z1 + 1, wroughtIron, brassGold, PAL.lanternAmber);
  // North sally-port flank sconces (flush-seated at z = PLAN_C - 2)
  placeIronSconce(g, 66, 22, PLAN_C - 2, wroughtIron, brassGold, PAL.lanternAmber);
  placeIronSconce(g, 94, 22, PLAN_C - 2, wroughtIron, brassGold, PAL.lanternAmber);

  // Solid forged-iron banner cross-arms anchoring all 6 clothParts
  for (const bx of [63, 97]) {
    fillBox(g, bx - 4, 48, 112, bx + 4, 49, 115, wroughtIron, MAT_METAL);
  }
  for (const bx of [57, 103]) {
    fillBox(g, bx - 4, 114, KEEP_Z1 + 1, bx + 4, 115, KEEP_Z1 + 4, wroughtIron, MAT_METAL);
  }
  // West & East V-prow pennant poles
  fillBox(g, 11, FLOOR2_TOP + 1, 59, 12, FLOOR2_TOP + 22, 60, wroughtIron, MAT_METAL);
  fillBox(g, 8, FLOOR2_TOP + 21, 59, 12, FLOOR2_TOP + 22, 60, brassGold, MAT_METAL);
  fillBox(g, 148, FLOOR2_TOP + 1, 59, 149, FLOOR2_TOP + 22, 60, wroughtIron, MAT_METAL);
  fillBox(g, 148, FLOOR2_TOP + 21, 59, 152, FLOOR2_TOP + 22, 60, brassGold, MAT_METAL);

  // Final pass guaranteeing +Z gatehouse, -Z sally-port, and 2F Keep portal stay 100% clear
  g.clearBox(68, FLOOR1_TOP + 1, 96, 92, 34, 114);
  g.clearBox(70, FLOOR1_TOP + 1, 12, 90, 31, 24);
  g.clearBox(72, FLOOR2_TOP + 1, KEEP_Z1 - WALL_T - 1, 88, 72, KEEP_Z1 + 2);
}

// Kinetic Child 1: Forged-iron portcullis windlass / winch drum (strictly local grid)
function sculptPortcullisWinchGrid() {
  const wg = new VoxelCraftGrid(10, 14, 14, { voxelSizeMeters: VS });
  const iron = paint('metal', PAL.wroughtIron);
  const brass = paint('metal', PAL.brassGold);
  const oak = paint('timber', PAL.darkOak);
  const cy = 7;
  const cz = 7;
  // Horizontal oak & iron chain drum along X
  fillBox(wg, 2, cy - 2, cz - 2, 7, cy + 2, cz + 2, oak);
  fillBox(wg, 3, cy - 2, cz - 2, 6, cy + 2, cz + 2, iron, MAT_METAL);
  // Hand-wheel spoked rim on X = 1..2
  for (let y = 1; y <= 12; y += 1) {
    for (let z = 1; z <= 12; z += 1) {
      const r = Math.hypot(y - cy, z - cz);
      if (r >= 4.2 && r <= 5.8) {
        wg.set(1, y, z, iron(1, y, z), MAT_METAL);
        wg.set(2, y, z, iron(2, y, z), MAT_METAL);
      }
    }
  }
  fillBox(wg, 1, cy - 1, 2, 2, cy + 1, 12, iron, MAT_METAL);
  fillBox(wg, 1, 2, cz - 1, 2, 12, cz + 1, iron, MAT_METAL);
  fillBox(wg, 1, cy - 1, cz - 1, 8, cy + 1, cz + 1, brass, MAT_METAL);
  return wg;
}

// Kinetic Child 2: Ironthorn Spire Heraldic Weathervane (strictly local grid)
function sculptSpireWeathervaneGrid() {
  const vg = new VoxelCraftGrid(16, 10, 6, { voxelSizeMeters: VS });
  const iron = paint('metal', PAL.wroughtIron);
  const brass = paint('metal', PAL.brassGold);
  // Vertical spindle & heraldic arrow bar
  fillBox(vg, 7, 1, 2, 8, 8, 3, brass, MAT_METAL);
  fillBox(vg, 1, 4, 2, 14, 5, 3, brass, MAT_METAL);
  fillBox(vg, 11, 3, 2, 14, 6, 3, iron, MAT_METAL);
  fillBox(vg, 2, 2, 2, 4, 7, 3, brass, MAT_METAL);
  return vg;
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];
  sculptCitadel(g, glassSpecs, isLod1);

  effectiveCtx.inspectGrid?.(g, 'root');

  // Align all overlays & movable children strictly to the actual non-empty tight bounding box center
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
    // Twin crimson war banners on the +Z barbican gatehouse piers
    { gx: 63, gy: 48, gz: 115, size: [0.68, 1.75], rot: [0, 0, 0], tint: PAL.crimsonBanner, phase: 0.2 },
    { gx: 97, gy: 48, gz: 115, size: [0.68, 1.75], rot: [0, 0, 0], tint: PAL.crimsonBanner, phase: 1.1 },
    // Twin high Ironthorn banners on the +Z Watch-Keep crown
    { gx: 57, gy: 114, gz: KEEP_Z1 + 4, size: [0.66, 1.85], rot: [0, 0, 0], tint: PAL.ironBanner, phase: 0.6 },
    { gx: 103, gy: 114, gz: KEEP_Z1 + 4, size: [0.66, 1.85], rot: [0, 0, 0], tint: PAL.ironBanner, phase: 1.5 },
    // West & East V-prow battle pennants
    { gx: 8, gy: FLOOR2_TOP + 21, gz: 59.5, size: [0.56, 1.35], rot: [0, -(Math.PI * 0.5).toFixed(6), 0], tint: PAL.crimsonBanner, phase: 0.4 },
    { gx: 152, gy: FLOOR2_TOP + 21, gz: 59.5, size: [0.56, 1.35], rot: [0, +(Math.PI * 0.5).toFixed(6), 0], tint: PAL.crimsonBanner, phase: 1.3 },
  ];

  const clothParts = Object.freeze(
    clothRaw.map((cp) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(cp.gx), mapper.toY(cp.gy), mapper.toZ(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: 'top',
        amplitude: 0.14,
        phase: cp.phase,
      }),
    ),
  );

  const winchPivot = Object.freeze([mapper.toX(93.5), mapper.toY(22), mapper.toZ(97.5)]);
  const vanePivot = Object.freeze([mapper.toX(MID_X + 0.5), mapper.toY(160), mapper.toZ(KEEP_MID_Z + 0.5)]);
  const builtKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: winchPivot }),
    Object.freeze({ ...kineticParts[1], pivot: vanePivot }),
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
  const winchChild = buildLocalKineticChild(WINCH_NODE, sculptPortcullisWinchGrid(), winchPivot, lodLevel);
  const vaneChild = buildLocalKineticChild(VANE_NODE, sculptSpireWeathervaneGrid(), vanePivot, lodLevel);

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(winchChild, vaneChild);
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
