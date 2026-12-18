/**
 * @file src/content/packs/settlement_layouts/p4s2_mountain_bastion_citadel.js
 * Wave U1F06 Seat 3 In-Place Variant B Mastercraft Upgrade (0.0625m):
 * `c1_settle_planner_mountain_bastion_citadel` - Mountain Pass Angular Star-Bastion Citadel
 * (山岳关隘棱堡巨塞主帅要塞).
 *
 * Architectural & Engineering Guarantees:
 *  - Multi-wing 3-level fortified mountain pass star-bastion complex at 0.0625m voxel scale:
 *    South stepped granite parade plinth with twin forged-iron war braziers,
 *    projecting +Z twin-turret barbican gatehouse with radial voussoir archRing & vaulted
 *    through-sally-port (+Z to -Z), battered dark-granite lower fortress redoubt with
 *    steppedPier buttresses and projecting East/West angular V-prows, walkable 1F West
 *    armory/war-room & East hearth/stair wing (continuous hollow chimney flue), 2F crenellated
 *    command rampart deck with corner bartizan watch-turrets, and towering Northern Ironthorn
 *    Watch-Keep (2F Great Hall + 3F High Command Chamber) crowned by a thick solid slate
 *    pavilion roof and mountain-pass signal beacon spire.
 *  - Grounded flush at y = 0 (`bufMinY === 0`, `groundOffsetY === 0`) on both LOD0 and LOD1.
 *  - Continuous staircases connecting all 3 levels (1F -> 2F armored switchback stair,
 *    2F -> 3F L-shaped keep stair) with unobstructed clearBox doorways (zero glass in passages).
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
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_settle_planner_mountain_bastion_citadel';

// Exact 0.0625m grid lattice (S = 1.28 from 0.08m baseline)
const VS = 0.0625; // 1/16m voxel scale (16 cells/m)
const GRID_W = 206; // 12.875m X
const GRID_H = 210; // 13.125m Y
const GRID_D = 196; // 12.25m Z

// Main lower redoubt outer envelope (scaled by S = 1.28, even-aligned)
const PLAN_A = 26;
const PLAN_B = 180;
const PLAN_C = 20;
const PLAN_D = 134;
const MID_X = 103;
const WALL_T = 5;

// Northern Ironthorn Watch-Keep outer envelope (symmetric around MID_X = 103)
const KEEP_X0 = 56;
const KEEP_X1 = 150;
const KEEP_Z0 = 20;
const KEEP_Z1 = 76;
const KEEP_MID_Z = 48;

// Outer complex footprint extremes (strictly occupied by plinth & stairs -> exact tight bbox)
// X spans 8..198 (191 cells = 11.9375m), Z spans 8..188 (181 cells = 11.3125m), Y spans 0..204 (12.8125m)
const EXT_X0 = 8;
const EXT_X1 = 198;
const EXT_Z0 = 8;
const EXT_Z1 = 188;
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 103.5
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 98.5

// Vertical levels (even-aligned, bufMinY === 0, groundOffsetY === 0)
const GRADE = 0;
const FLOOR1_TOP = 8; // 0.50m granite parade deck & 1F garrison floor
const FLOOR2_SLAB_Y0 = 56;
const FLOOR2_SLAB_Y1 = 57;
const FLOOR2_TOP = 58; // 3.625m 2F crenellated command rampart deck & 2F keep floor (3.00m clear 1F)
const FLOOR3_SLAB_Y0 = 94;
const FLOOR3_SLAB_Y1 = 95;
const FLOOR3_TOP = 96; // 6.00m 3F watch-keep high command chamber (2.25m clear 2F)
const KEEP_PLATE = 156; // 9.75m watch-keep cornice plate (3.75m gross / 3.625m clear 3F)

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

// Palette hex constants (preserving exact mountain-bastion granite/basalt/slate/brass/crimson tone)
const PAL = Object.freeze({
  blackBasalt: 0x2f3339,
  deepBasalt: 0x252a30,
  darkGranite: 0x4d5258,
  weatheredGranite: 0x595f66,
  granitePaver: 0x676d75,
  paleAshlar: 0x9ea3a8,
  warmAshlar: 0x8f949a,
  mortarDark: 0x383d44,
  slateTile: 0x3b4757,
  slateDark: 0x303b4a,
  slateRidge: 0x566478,
  wroughtIron: 0x363b42,
  gunmetalIron: 0x464d56,
  darkOak: 0x4f3926,
  warmOak: 0x76573b,
  agedTimber: 0x60462f,
  brassGold: 0xc99a3a,
  agedBronze: 0x9e7835,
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

const STORY1_M = +((FLOOR2_SLAB_Y0 - FLOOR1_TOP) * VS).toFixed(4); // 3.00m
const STORY2_M = +((FLOOR3_SLAB_Y0 - FLOOR2_TOP) * VS).toFixed(4); // 2.25m
const STORY3_M = +((KEEP_PLATE - FLOOR3_TOP) * VS).toFixed(4); // 3.75m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  doorClearanceMeters: Object.freeze({
    width: +(31 * VS).toFixed(4), // 1.9375m
    height: +(41 * VS).toFixed(4), // 2.5625m
  }),
  doorBaseY: toStaticY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1_TOP,
    cellZ: PLAN_D,
    widthCells: 31,
    heightCells: 41,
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
    pivot: Object.freeze([toStaticX(120), toStaticY(28), toStaticZ(125)]),
    angleRad: 1.5708,
    speed: 1.1,
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toStaticX(MID_X + 0.5), toStaticY(205), toStaticZ(KEEP_MID_Z + 0.5)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(113), y: toStaticY(FLOOR1_TOP), z: toStaticZ(123) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(118), y: toStaticY(FLOOR1_TOP + 15), z: toStaticZ(124) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(108), y: toStaticY(FLOOR1_TOP), z: toStaticZ(120) }) }),
    }),
    Object.freeze({
      id: 'war_table_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(69), y: toStaticY(FLOOR1_TOP), z: toStaticZ(77) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(59), y: toStaticY(FLOOR1_TOP + 12), z: toStaticZ(77) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(74), y: toStaticY(FLOOR1_TOP), z: toStaticZ(77) }) }),
    }),
    Object.freeze({
      id: 'armory_storage_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(51), y: toStaticY(FLOOR1_TOP), z: toStaticZ(51) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(49), y: toStaticY(FLOOR1_TOP + 10), z: toStaticZ(40) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(56), y: toStaticY(FLOOR1_TOP), z: toStaticZ(54) }) }),
    }),
    Object.freeze({
      id: 'garrison_hearth_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(141), y: toStaticY(FLOOR1_TOP), z: toStaticZ(41) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(141), y: toStaticY(FLOOR1_TOP + 10), z: toStaticZ(31) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(136), y: toStaticY(FLOOR1_TOP), z: toStaticZ(44) }) }),
    }),
    Object.freeze({
      id: 'spire_beacon_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(82), y: toStaticY(FLOOR3_TOP), z: toStaticZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(77), y: toStaticY(FLOOR3_TOP + 13), z: toStaticZ(51) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(84), y: toStaticY(FLOOR3_TOP), z: toStaticZ(56) }) }),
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
      at: Object.freeze([toStaticX(120), toStaticY(28), toStaticZ(125)]),
    }),
    Object.freeze({
      id: 'war_table_station',
      kind: 'station',
      domain: 'command',
      socket: 'war_table_socket',
      at: Object.freeze([toStaticX(58), toStaticY(FLOOR1_TOP + 13), toStaticZ(77)]),
    }),
    Object.freeze({
      id: 'armory_crate_storage',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['weapon', 'armor', 'supply']),
      socket: 'armory_storage_socket',
      at: Object.freeze([toStaticX(49), toStaticY(FLOOR1_TOP + 10), toStaticZ(36)]),
    }),
    Object.freeze({
      id: 'garrison_hearth_light',
      kind: 'light',
      socket: 'garrison_hearth_socket',
      at: Object.freeze([toStaticX(141), toStaticY(FLOOR1_TOP + 10), toStaticZ(29)]),
    }),
    Object.freeze({
      id: 'spire_beacon_light',
      kind: 'light',
      socket: 'spire_beacon_socket',
      at: Object.freeze([toStaticX(MID_X + 0.5), toStaticY(194), toStaticZ(KEEP_MID_Z + 0.5)]),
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
  const xa = Math.max(0, Math.min(Math.round(x0), Math.round(x1)));
  const xb = Math.min(g.dimX - 1, Math.max(Math.round(x0), Math.round(x1)));
  const ya = Math.max(0, Math.min(Math.round(y0), Math.round(y1)));
  const yb = Math.min(g.dimY - 1, Math.max(Math.round(y0), Math.round(y1)));
  const za = Math.max(0, Math.min(Math.round(z0), Math.round(z1)));
  const zb = Math.min(g.dimZ - 1, Math.max(Math.round(z0), Math.round(z1)));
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

// Helper: forged-iron fortress wall sconce (>= 3x3x3 emissive_glow core) flush-seated on wall
function placeIronSconce(g, x, y, z, ironFn, brassFn, glowHex) {
  fillBox(g, x - 1, y - 3, z - 1, x + 1, y - 1, z + 1, ironFn, MAT_METAL);
  fillBox(g, x - 1, y, z - 1, x + 1, y + 3, z + 1, glowHex, MAT_GLOW);
  fillBox(g, x - 2, y + 4, z - 2, x + 2, y + 5, z + 2, brassFn, MAT_METAL);
}

// Helper: recessed arched fortress window along Z-wall using ArchitecturalRelief archRing
function carveFortressWindowZ(g, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, trimFn, basaltFn, ironFn, mortarHex, brassFn, glassSpecs, isLod1 } = opts;
  const zIn0 = dirZ > 0 ? zWall - WALL_T - 1 : zWall - 1;
  const zIn1 = dirZ > 0 ? zWall + 1 : zWall + WALL_T + 1;
  const zOut1 = zWall + dirZ;
  const springY = wy + height - 4;
  const face = dirZ > 0 ? 'front' : 'rear';
  const stamp = wallFrame(g, face, zWall);

  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, springY, zIn1);
  for (let dy = 1; dy <= 4; dy += 1) {
    const hw = Math.max(1, Math.round(halfW * Math.sqrt(Math.max(0, 1 - (dy / 5) * (dy / 5)))));
    g.clearBox(wx - hw, springY + dy, zIn0, wx + hw, springY + dy, zIn1);
  }

  // Moulded ashlar sill, basalt corbels & stepped jambs
  fillBox(g, wx - halfW - 3, wy - 2, zWall, wx + halfW + 3, wy - 1, zWall + dirZ * 3, trimFn);
  fillBox(g, wx - halfW - 2, wy - 5, zWall, wx - halfW, wy - 3, zWall + dirZ * 2, basaltFn);
  fillBox(g, wx + halfW, wy - 5, zWall, wx + halfW + 2, wy - 3, zWall + dirZ * 2, basaltFn);
  fillBox(g, wx - halfW - 2, wy, zWall, wx - halfW - 1, springY + 1, zOut1, trimFn);
  fillBox(g, wx + halfW + 1, wy, zWall, wx + halfW + 2, springY + 1, zOut1, trimFn);

  // True radial voussoir archRing over the window opening
  archRing(stamp, {
    center: wx,
    spring: springY - 1,
    radius: Math.max(5, halfW),
    thickness: 2,
    depth: 3,
    stone: trimFn,
    joint: mortarHex,
    key: brassFn,
  });

  if (!isLod1) {
    fillBox(g, wx, wy, zWall, wx, wy + height - 1, zWall, ironFn, MAT_METAL);
    fillBox(g, wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5), zWall, ironFn, MAT_METAL);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.5,
    cellZ: zWall - dirZ * 1.4,
    wCells: Math.max(2, halfW * 2 - 1),
    hCells: Math.max(2, height - 1),
    rot: [0, dirZ > 0 ? 0 : +Math.PI.toFixed(6), 0],
    tint: PAL.leadedGlass,
  });
}

// Helper: recessed arched fortress window along X-wall using ArchitecturalRelief archRing
function carveFortressWindowX(g, opts) {
  const { xWall, wy, wz, dirX, halfD, height, trimFn, basaltFn, ironFn, mortarHex, brassFn, glassSpecs, isLod1 } = opts;
  const xIn0 = dirX > 0 ? xWall - WALL_T - 1 : xWall - 1;
  const xIn1 = dirX > 0 ? xWall + 1 : xWall + WALL_T + 1;
  const xOut1 = xWall + dirX;
  const springY = wy + height - 4;
  const face = dirX > 0 ? 'right' : 'left';
  const stamp = wallFrame(g, face, xWall);

  g.clearBox(xIn0, wy, wz - halfD, xIn1, springY, wz + halfD);
  for (let dy = 1; dy <= 4; dy += 1) {
    const hd = Math.max(1, Math.round(halfD * Math.sqrt(Math.max(0, 1 - (dy / 5) * (dy / 5)))));
    g.clearBox(xIn0, springY + dy, wz - hd, xIn1, springY + dy, wz + hd);
  }

  fillBox(g, xWall, wy - 2, wz - halfD - 3, xWall + dirX * 3, wy - 1, wz + halfD + 3, trimFn);
  fillBox(g, xWall, wy - 5, wz - halfD - 2, xWall + dirX * 2, wy - 3, wz - halfD, basaltFn);
  fillBox(g, xWall, wy - 5, wz + halfD, xWall + dirX * 2, wy - 3, wz + halfD + 2, basaltFn);
  fillBox(g, xWall, wy, wz - halfD - 2, xOut1, springY + 1, wz - halfD - 1, trimFn);
  fillBox(g, xWall, wy, wz + halfD + 1, xOut1, springY + 1, wz + halfD + 2, trimFn);

  archRing(stamp, {
    center: wz,
    spring: springY - 1,
    radius: Math.max(5, halfD),
    thickness: 2,
    depth: 3,
    stone: trimFn,
    joint: mortarHex,
    key: brassFn,
  });

  if (!isLod1) {
    fillBox(g, xWall, wy, wz, xWall, wy + height - 1, wz, ironFn, MAT_METAL);
    fillBox(g, xWall, wy + Math.floor(height * 0.5), wz - halfD, xWall, wy + Math.floor(height * 0.5), wz + halfD, ironFn, MAT_METAL);
  }

  glassSpecs.push({
    cellX: xWall - dirX * 1.4,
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
  const weatheredGranite = paint('ashlar', PAL.weatheredGranite);
  const blackBasalt = paint('ashlar', PAL.blackBasalt);
  const deepBasalt = paint('ashlar', PAL.deepBasalt);
  const granitePaver = paint('ashlar', PAL.granitePaver);
  const paleAshlar = paint('ashlar', PAL.paleAshlar);
  const warmAshlar = paint('ashlar', PAL.warmAshlar);
  const slateTile = paint('tile', PAL.slateTile);
  const slateDark = paint('tile', PAL.slateDark);
  const slateRidge = paint('tile', PAL.slateRidge);
  const wroughtIron = paint('metal', PAL.wroughtIron);
  const gunmetalIron = paint('metal', PAL.gunmetalIron);
  const brassGold = paint('metal', PAL.brassGold);
  const agedBronze = paint('metal', PAL.agedBronze);
  const darkOak = paint('timber', PAL.darkOak);
  const warmOak = paint('timber', PAL.warmOak);
  const agedTimber = paint('timber', PAL.agedTimber);
  const crimsonCloth = paint('silk', PAL.crimsonBanner);

  // =========================================================================
  // 1. GROUNDED GRANITE PARADE PLINTH (y = 0..8) & +Z APPROACH STEPS
  // =========================================================================
  fillBox(g, EXT_X0, 0, EXT_Z0, EXT_X1, FLOOR1_TOP - 1, 177, blackBasalt);
  fillBox(g, EXT_X0 + 2, FLOOR1_TOP, EXT_Z0 + 2, EXT_X1 - 2, FLOOR1_TOP, 175, granitePaver);
  // Ashlar curb trim around parade terrace perimeter
  fillBox(g, EXT_X0, FLOOR1_TOP, EXT_Z0, EXT_X1, FLOOR1_TOP, EXT_Z0 + 1, paleAshlar);
  fillBox(g, EXT_X0, FLOOR1_TOP, 176, EXT_X1, FLOOR1_TOP, 177, paleAshlar);
  fillBox(g, EXT_X0, FLOOR1_TOP, EXT_Z0, EXT_X0 + 1, FLOOR1_TOP, 177, paleAshlar);
  fillBox(g, EXT_X1 - 1, FLOOR1_TOP, EXT_Z0, EXT_X1, FLOOR1_TOP, 177, paleAshlar);
  // Subtle recessed plinth drain band along bottom edge
  fillBox(g, EXT_X0, 0, EXT_Z0, EXT_X1, 1, EXT_Z0, deepBasalt);
  fillBox(g, EXT_X0, 0, 177, EXT_X1, 1, 177, deepBasalt);

  // Broad +Z ceremonial entrance stairs (y = 0 -> y = 8, 4 crisp granite steps)
  fillBox(g, 80, 0, 178, 126, 6, 180, granitePaver);
  fillBox(g, 80, 0, 181, 126, 4, 183, granitePaver);
  fillBox(g, 80, 0, 184, 126, 2, 186, granitePaver);
  fillBox(g, 80, 0, 187, 126, 1, 188, granitePaver);
  // Stepped basalt cheek walls framing the +Z approach steps
  fillBox(g, 75, 0, 178, 79, 9, 188, blackBasalt);
  fillBox(g, 127, 0, 178, 131, 9, 188, blackBasalt);
  fillBox(g, 75, 10, 178, 79, 10, 188, paleAshlar);
  fillBox(g, 127, 10, 178, 131, 10, 188, paleAshlar);

  // Twin forged-iron war braziers on South parade forecourt flanks (x=31, x=175, z=156)
  for (const bx of [31, 175]) {
    fillBox(g, bx - 6, FLOOR1_TOP + 1, 150, bx + 6, FLOOR1_TOP + 5, 162, blackBasalt);
    fillBox(g, bx - 5, FLOOR1_TOP + 6, 151, bx + 5, FLOOR1_TOP + 6, 161, paleAshlar);
    fillBox(g, bx - 3, FLOOR1_TOP + 7, 153, bx + 3, FLOOR1_TOP + 16, 159, wroughtIron, MAT_METAL);
    fillBox(g, bx - 5, FLOOR1_TOP + 17, 151, bx + 5, FLOOR1_TOP + 20, 161, gunmetalIron, MAT_METAL);
    g.clearBox(bx - 3, FLOOR1_TOP + 18, 153, bx + 3, FLOOR1_TOP + 20, 159);
    fillBox(g, bx - 3, FLOOR1_TOP + 18, 153, bx + 3, FLOOR1_TOP + 23, 159, PAL.emberGlow, MAT_GLOW);
    fillBox(g, bx - 1, FLOOR1_TOP + 24, 155, bx + 1, FLOOR1_TOP + 26, 157, PAL.signalGold, MAT_GLOW);
  }

  // =========================================================================
  // 2. LOWER STAR-BASTION REDOUBT (1F: y = 9..58) & ANGULAR V-PROWS
  // =========================================================================
  // Outer battered dark-granite bastion walls with ashlar stringcourses
  for (let y = FLOOR1_TOP + 1; y <= FLOOR2_TOP; y += 1) {
    const batter = y <= 23 ? 3 : y <= 38 ? 1 : 0;
    const wallFn = (y === 23 || y === 38 || y === FLOOR2_TOP)
      ? paleAshlar
      : (y % 9 === 0 ? weatheredGranite : darkGranite);
    // South & North walls
    fillBox(g, PLAN_A - batter, y, PLAN_D - WALL_T + 1, PLAN_B + batter, y, PLAN_D + batter, wallFn);
    fillBox(g, PLAN_A - batter, y, PLAN_C - batter, PLAN_B + batter, y, PLAN_C + WALL_T - 1, wallFn);
    // West & East walls
    fillBox(g, PLAN_A - batter, y, PLAN_C - batter, PLAN_A + WALL_T - 1, y, PLAN_D + batter, wallFn);
    fillBox(g, PLAN_B - WALL_T + 1, y, PLAN_C - batter, PLAN_B + batter, y, PLAN_D + batter, wallFn);
  }

  // ArchitecturalRelief steppedPier buttresses along Lower Redoubt facades (6.25cm relief)
  const fRedoubtSouth = wallFrame(g, 'front', PLAN_D);
  const fRedoubtNorth = wallFrame(g, 'rear', PLAN_C);
  const fRedoubtWest = wallFrame(g, 'left', PLAN_A);
  const fRedoubtEast = wallFrame(g, 'right', PLAN_B);

  for (const px of [38, 66, 140, 168]) {
    steppedPier(fRedoubtSouth, {
      center: px, base: FLOOR1_TOP + 1, spring: FLOOR2_TOP - 2, half: 2,
      stone: weatheredGranite, trim: paleAshlar,
    });
  }
  for (const px of [38, 72, 134, 168]) {
    steppedPier(fRedoubtNorth, {
      center: px, base: FLOOR1_TOP + 1, spring: FLOOR2_TOP - 2, half: 2,
      stone: weatheredGranite, trim: paleAshlar,
    });
  }
  for (const pz of [30, 124]) {
    steppedPier(fRedoubtWest, {
      center: pz, base: FLOOR1_TOP + 1, spring: FLOOR2_TOP - 2, half: 2,
      stone: weatheredGranite, trim: paleAshlar,
    });
    steppedPier(fRedoubtEast, {
      center: pz, base: FLOOR1_TOP + 1, spring: FLOOR2_TOP - 2, half: 2,
      stone: weatheredGranite, trim: paleAshlar,
    });
  }

  // Projecting East & West Angular Star-Bastion V-Prows (y = 9..58)
  for (let s = 0; s < 15; s += 1) {
    const zLo = 51 + s * 2;
    const zHi = 103 - s * 2;
    if (zLo > zHi) break;
    const prowFn = s % 4 === 0 ? blackBasalt : (s % 2 === 0 ? weatheredGranite : darkGranite);
    // West V-prow (x = 25 down to 11)
    fillBox(g, PLAN_A - 1 - s, FLOOR1_TOP + 1, zLo, PLAN_A - 1 - s, FLOOR2_TOP, zHi, prowFn);
    // East V-prow (x = 181 up to 195)
    fillBox(g, PLAN_B + 1 + s, FLOOR1_TOP + 1, zLo, PLAN_B + 1 + s, FLOOR2_TOP, zHi, prowFn);
    // Ashlar cap & stringcourse bands on V-prows
    fillBox(g, PLAN_A - 1 - s, 23, zLo, PLAN_A - 1 - s, 24, zHi, paleAshlar);
    fillBox(g, PLAN_A - 1 - s, 38, zLo, PLAN_A - 1 - s, 39, zHi, paleAshlar);
    fillBox(g, PLAN_A - 1 - s, FLOOR2_TOP, zLo, PLAN_A - 1 - s, FLOOR2_TOP, zHi, granitePaver);
    fillBox(g, PLAN_B + 1 + s, 23, zLo, PLAN_B + 1 + s, 24, zHi, paleAshlar);
    fillBox(g, PLAN_B + 1 + s, 38, zLo, PLAN_B + 1 + s, 39, zHi, paleAshlar);
    fillBox(g, PLAN_B + 1 + s, FLOOR2_TOP, zLo, PLAN_B + 1 + s, FLOOR2_TOP, zHi, granitePaver);
  }

  // Corner basalt buttress quoins on main lower bastion
  for (const cx of [PLAN_A - 3, PLAN_B - 3]) {
    for (const cz of [PLAN_C - 3, PLAN_D - 3]) {
      for (let y = FLOOR1_TOP + 1; y <= FLOOR2_TOP - 3; y += 8) {
        fillBox(g, cx, y, cz, cx + 6, y + 4, cz + 6, blackBasalt);
      }
    }
  }

  // 2F Rampart Deck Floor Slab (y = 56..58)
  fillBox(g, PLAN_A, FLOOR2_SLAB_Y0, PLAN_C, PLAN_B, FLOOR2_SLAB_Y1, PLAN_D, darkGranite);
  fillBox(g, PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, FLOOR2_TOP, PLAN_D, granitePaver);

  // =========================================================================
  // 3. SOUTH (+Z) BARBICAN GATEHOUSE & THROUGH-SALLY-PORT (+Z TO -Z)
  // =========================================================================
  // Twin projecting barbican piers flanking the +Z entrance (x=74..86, x=120..132, z=128..144)
  for (const [px0, px1] of [[74, 86], [120, 132]]) {
    fillBox(g, px0, FLOOR1_TOP + 1, 128, px1, 72, 144, darkGranite);
    fillBox(g, px0 - 1, FLOOR1_TOP + 1, 142, px1 + 1, 23, 145, blackBasalt);
    fillBox(g, px0 - 1, 38, 128, px1 + 1, 40, 145, paleAshlar);
    fillBox(g, px0 - 1, 58, 128, px1 + 1, 60, 145, paleAshlar);
    fillBox(g, px0 - 1, 71, 127, px1 + 1, 73, 145, paleAshlar);
    // Barbican pier battlements
    fillBox(g, px0, 74, 141, px0 + 4, 79, 144, blackBasalt);
    fillBox(g, px1 - 4, 74, 141, px1, 79, 144, blackBasalt);
    fillBox(g, px0 + 1, 80, 142, px0 + 2, 83, 143, wroughtIron, MAT_METAL);
    fillBox(g, px1 - 2, 80, 142, px1 - 1, 83, 143, wroughtIron, MAT_METAL);
    // Arrow slit embrasures on front of barbican piers
    g.clearBox(Math.floor((px0 + px1) * 0.5), 26, 141, Math.floor((px0 + px1) * 0.5) + 1, 49, 145);
  }
  // Overhead barbican bridge linking the twin piers (y = 51..69, z = 128..143)
  fillBox(g, 87, 51, 128, 119, 69, 143, darkGranite);
  fillBox(g, 87, 58, 142, 119, 60, 144, paleAshlar);
  // Machicolated parapet above gatehouse bridge
  for (let mx = 87; mx <= 114; mx += 7) {
    fillBox(g, mx, 70, 140, mx + 4, 77, 143, blackBasalt);
    fillBox(g, mx + 1, 78, 141, mx + 2, 81, 142, wroughtIron, MAT_METAL);
  }
  // Ironthorn crest relief medallion over gatehouse arch
  fillBox(g, MID_X - 5, 62, 144, MID_X + 5, 68, 144, brassGold, MAT_METAL);
  fillBox(g, MID_X - 3, 63, 145, MID_X + 3, 67, 145, crimsonCloth);

  // Carve arched +Z Main Gatehouse Entrance (x = 87..119, y = 9..49, z = 123..146)
  g.clearBox(87, FLOOR1_TOP + 1, 123, 119, 43, 146);
  for (let x = 87; x <= 119; x += 1) {
    const dx = Math.abs(x - MID_X);
    const archTop = 43 + Math.round(Math.sqrt(Math.max(0, 256 - dx * dx)) * 0.38);
    g.clearBox(x, 43, 123, x, archTop, 146);
  }
  // True radial voussoir archRing framing the +Z Barbican Gatehouse portal
  const fBarbicanSouth = wallFrame(g, 'front', 143);
  archRing(fBarbicanSouth, {
    center: MID_X,
    spring: 38,
    radius: 16,
    thickness: 3,
    depth: 3,
    stone: paleAshlar,
    joint: PAL.mortarDark,
    key: brassGold,
  });
  // Raised forged-iron portcullis teeth cleanly above the 2.56m clear doorway (y = 48..52)
  for (let px = 90; px <= 116; px += 4) {
    fillBox(g, px, 48, 134, px, 52, 136, wroughtIron, MAT_METAL);
  }
  fillBox(g, 88, 51, 134, 118, 52, 136, wroughtIron, MAT_METAL);

  // Carve North (-Z) Rear Sally-Port Exit (x = 90..116, y = 9..45, z = 15..30)
  g.clearBox(90, FLOOR1_TOP + 1, 15, 116, 40, 30);
  for (let x = 90; x <= 116; x += 1) {
    const dx = Math.abs(x - MID_X);
    const archTop = 40 + Math.round(Math.sqrt(Math.max(0, 169 - dx * dx)) * 0.4);
    g.clearBox(x, 40, 15, x, archTop, 30);
  }
  // North sally-port ashlar archRing & jambs
  fillBox(g, 86, FLOOR1_TOP + 1, PLAN_C - 2, 89, 45, PLAN_C, paleAshlar);
  fillBox(g, 117, FLOOR1_TOP + 1, PLAN_C - 2, 120, 45, PLAN_C, paleAshlar);
  archRing(fRedoubtNorth, {
    center: MID_X,
    spring: 36,
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: paleAshlar,
    joint: PAL.mortarDark,
    key: warmAshlar,
  });

  // =========================================================================
  // 4. 1F WALKABLE INTERIOR: COLONNADE, ARMORY, WAR-TABLE, HEARTH & STAIR 1
  // =========================================================================
  // Central sally-port colonnade piers & overhead stone vault ribs
  for (const cz of [49, 79, 110]) {
    for (const cx of [79, 122]) {
      fillBox(g, cx, FLOOR1_TOP + 1, cz, cx + 4, FLOOR2_SLAB_Y0 - 1, cz + 4, darkGranite);
      fillBox(g, cx - 1, FLOOR1_TOP + 1, cz - 1, cx + 5, FLOOR1_TOP + 4, cz + 5, blackBasalt);
      fillBox(g, cx - 1, FLOOR2_SLAB_Y0 - 4, cz - 1, cx + 5, FLOOR2_SLAB_Y0 - 1, cz + 5, paleAshlar);
    }
    fillBox(g, 79, FLOOR2_SLAB_Y0 - 4, cz, 126, FLOOR2_SLAB_Y0 - 1, cz + 4, paleAshlar);
  }

  // West Armory & Tactical Command War-Room (x = 31..74, z = 26..125)
  fillBox(g, 49, FLOOR1_TOP + 1, 69, 51, FLOOR1_TOP + 9, 72, darkOak);
  fillBox(g, 64, FLOOR1_TOP + 1, 69, 67, FLOOR1_TOP + 9, 72, darkOak);
  fillBox(g, 49, FLOOR1_TOP + 1, 82, 51, FLOOR1_TOP + 9, 84, darkOak);
  fillBox(g, 64, FLOOR1_TOP + 1, 82, 67, FLOOR1_TOP + 9, 84, darkOak);
  fillBox(g, 47, FLOOR1_TOP + 10, 68, 68, FLOOR1_TOP + 12, 86, warmOak);
  fillBox(g, 50, FLOOR1_TOP + 13, 70, 65, FLOOR1_TOP + 13, 83, paleAshlar);
  fillBox(g, 56, FLOOR1_TOP + 14, 76, 59, FLOOR1_TOP + 17, 78, PAL.lanternAmber, MAT_GLOW);
  fillBox(g, 56, FLOOR1_TOP + 18, 76, 59, FLOOR1_TOP + 18, 78, brassGold, MAT_METAL);

  // West armory supply crates & ironbound chests (storage socket)
  fillBox(g, 36, FLOOR1_TOP + 1, 31, 46, FLOOR1_TOP + 9, 41, darkOak);
  fillBox(g, 36, FLOOR1_TOP + 5, 31, 46, FLOOR1_TOP + 5, 41, wroughtIron, MAT_METAL);
  fillBox(g, 49, FLOOR1_TOP + 1, 31, 59, FLOOR1_TOP + 11, 41, warmOak);
  fillBox(g, 49, FLOOR1_TOP + 6, 31, 59, FLOOR1_TOP + 6, 41, wroughtIron, MAT_METAL);
  fillBox(g, 49, FLOOR1_TOP + 11, 31, 59, FLOOR1_TOP + 11, 41, brassGold, MAT_METAL);

  // West wall weapon & halberd rack
  fillBox(g, 32, FLOOR1_TOP + 1, 95, 36, FLOOR1_TOP + 28, 118, agedTimber);
  for (let rz = 97; rz <= 115; rz += 5) {
    fillBox(g, 35, FLOOR1_TOP + 5, rz, 36, FLOOR1_TOP + 25, rz, wroughtIron, MAT_METAL);
    fillBox(g, 35, FLOOR1_TOP + 23, rz, 37, FLOOR1_TOP + 27, rz, paleAshlar, MAT_METAL);
  }

  // East Garrison Hearth (x = 133..148, z = 26..33) + Continuous Hollow Chimney Flue
  fillBox(g, 133, FLOOR1_TOP + 1, 26, 148, FLOOR1_TOP + 26, 33, blackBasalt);
  g.clearBox(137, FLOOR1_TOP + 2, 28, 145, FLOOR1_TOP + 15, 33);
  fillBox(g, 138, FLOOR1_TOP + 2, 28, 143, FLOOR1_TOP + 6, 31, PAL.emberGlow, MAT_GLOW);
  fillBox(g, 133, FLOOR1_TOP + 19, 26, 148, FLOOR1_TOP + 21, 35, paleAshlar);
  // Continuous hollow stone chimney shaft rising up to y = 78 (outside North bastion wall)
  fillBox(g, 137, FLOOR1_TOP + 1, 15, 145, 77, 23, blackBasalt);
  g.clearBox(139, FLOOR1_TOP + 2, 17, 143, 78, 21);
  // Connect hearth smoke hood into chimney flue
  fillBox(g, 137, FLOOR1_TOP + 15, 20, 145, FLOOR1_TOP + 26, 28, blackBasalt);
  g.clearBox(139, FLOOR1_TOP + 18, 20, 143, FLOOR1_TOP + 23, 28);
  // Chimney crown cap & spark hood
  fillBox(g, 137, 78, 15, 139, 81, 17, paleAshlar);
  fillBox(g, 143, 78, 15, 145, 81, 17, paleAshlar);
  fillBox(g, 137, 78, 21, 139, 81, 23, paleAshlar);
  fillBox(g, 143, 78, 21, 145, 81, 23, paleAshlar);
  fillBox(g, 136, 82, 14, 146, 83, 24, wroughtIron, MAT_METAL);

  // Portcullis winch mounting bracket on inner East gatehouse pier
  fillBox(g, 122, 23, 123, 126, 33, 127, wroughtIron, MAT_METAL);

  // =========================================================================
  // 5. STAIRCASE 1: 1F (y=8) -> 2F RAMPART DECK (y=58) 1:2 SWITCHBACK STAIR
  // =========================================================================
  // Carve 2F slab stairwell opening FIRST (x = 151..173, z = 33..109, leaving z>=110 uncut!)
  g.clearBox(151, FLOOR2_SLAB_Y0, 33, 173, FLOOR2_TOP + 40, 109);
  // Flight 1 (x = 151..161): 25 continuous 1:2 steps climbing North z = 109 -> 60, y = 9 -> 33
  for (let step = 0; step < 25; step += 1) {
    const sy = FLOOR1_TOP + 1 + step; // 9..33
    const sz1 = 109 - step * 2;
    const sz0 = sz1 - 1;
    fillBox(g, 151, FLOOR1_TOP + 1, sz0, 161, sy, sz1, darkGranite);
    fillBox(g, 151, sy, sz0, 161, sy, sz1, granitePaver);
  }
  // Mid-Landing (x = 151..173, z = 33..59, y = 9..33)
  fillBox(g, 151, FLOOR1_TOP + 1, 33, 173, 32, 59, darkGranite);
  fillBox(g, 151, 33, 33, 173, 33, 59, granitePaver);
  // Flight 2 (x = 162..173): 25 continuous 1:2 steps climbing South z = 60 -> 109, y = 34 -> 58
  for (let step = 0; step < 25; step += 1) {
    const sy = 34 + step; // 34..58
    const sz0 = 60 + step * 2;
    const sz1 = sz0 + 1;
    fillBox(g, 162, FLOOR1_TOP + 1, sz0, 173, sy, sz1, darkGranite);
    fillBox(g, 162, sy, sz0, 173, sy, sz1, granitePaver);
  }
  // Safety stone parapet around the 2F stairwell cutout
  fillBox(g, 150, FLOOR2_TOP + 1, 32, 150, FLOOR2_TOP + 8, 110, blackBasalt);
  fillBox(g, 150, FLOOR2_TOP + 9, 32, 150, FLOOR2_TOP + 9, 110, paleAshlar);
  fillBox(g, 150, FLOOR2_TOP + 1, 32, 174, FLOOR2_TOP + 8, 32, blackBasalt);
  fillBox(g, 150, FLOOR2_TOP + 9, 32, 174, FLOOR2_TOP + 9, 32, paleAshlar);
  fillBox(g, 150, FLOOR2_TOP + 1, 110, 161, FLOOR2_TOP + 8, 110, blackBasalt);
  fillBox(g, 150, FLOOR2_TOP + 9, 110, 161, FLOOR2_TOP + 9, 110, paleAshlar);

  // 1F Recessed Windows (+Z, -Z, -X walls, clear of doors & stairs)
  const winOpts = {
    trimFn: paleAshlar,
    basaltFn: blackBasalt,
    ironFn: wroughtIron,
    mortarHex: PAL.mortarDark,
    brassFn: agedBronze,
    glassSpecs,
    isLod1,
  };
  carveFortressWindowZ(g, { zWall: PLAN_D, wx: 52, wy: FLOOR1_TOP + 15, dirZ: 1, halfW: 6, height: 18, ...winOpts });
  carveFortressWindowZ(g, { zWall: PLAN_D, wx: 154, wy: FLOOR1_TOP + 15, dirZ: 1, halfW: 6, height: 18, ...winOpts });
  carveFortressWindowZ(g, { zWall: PLAN_C, wx: 55, wy: FLOOR1_TOP + 15, dirZ: -1, halfW: 6, height: 18, ...winOpts });
  carveFortressWindowX(g, { xWall: PLAN_A, wy: FLOOR1_TOP + 15, wz: 38, dirX: -1, halfD: 5, height: 18, ...winOpts });
  carveFortressWindowX(g, { xWall: PLAN_A, wy: FLOOR1_TOP + 15, wz: 114, dirX: -1, halfD: 5, height: 18, ...winOpts });

  // =========================================================================
  // 6. 2F CRENELLATED COMMAND RAMPART DECK & CORNER BARTIZAN TURRETS
  // =========================================================================
  for (let mx = 36; mx <= 66; mx += 10) {
    fillBox(g, mx, FLOOR2_TOP + 1, PLAN_D - 3, mx + 5, FLOOR2_TOP + 11, PLAN_D, blackBasalt);
    fillBox(g, mx + 2, FLOOR2_TOP + 12, PLAN_D - 1, mx + 3, FLOOR2_TOP + 15, PLAN_D - 1, wroughtIron, MAT_METAL);
  }
  for (let mx = 136; mx <= 166; mx += 10) {
    fillBox(g, mx, FLOOR2_TOP + 1, PLAN_D - 3, mx + 5, FLOOR2_TOP + 11, PLAN_D, blackBasalt);
    fillBox(g, mx + 2, FLOOR2_TOP + 12, PLAN_D - 1, mx + 3, FLOOR2_TOP + 15, PLAN_D - 1, wroughtIron, MAT_METAL);
  }
  fillBox(g, 33, FLOOR2_TOP + 1, PLAN_D - 3, 74, FLOOR2_TOP + 5, PLAN_D, darkGranite);
  fillBox(g, 131, FLOOR2_TOP + 1, PLAN_D - 3, 172, FLOOR2_TOP + 5, PLAN_D, darkGranite);

  // West & East perimeter rampart parapets & merlons (North & South of V-prows)
  for (const [z0, z1] of [[23, 51], [103, 123]]) {
    fillBox(g, PLAN_A, FLOOR2_TOP + 1, z0, PLAN_A + 3, FLOOR2_TOP + 5, z1, darkGranite);
    fillBox(g, PLAN_B - 3, FLOOR2_TOP + 1, z0, PLAN_B, FLOOR2_TOP + 5, z1, darkGranite);
    for (let mz = z0; mz <= z1 - 5; mz += 10) {
      fillBox(g, PLAN_A, FLOOR2_TOP + 1, mz, PLAN_A + 3, FLOOR2_TOP + 11, mz + 5, blackBasalt);
      fillBox(g, PLAN_B - 3, FLOOR2_TOP + 1, mz, PLAN_B, FLOOR2_TOP + 11, mz + 5, blackBasalt);
    }
  }
  // Angular V-prow perimeter battlements (y = 59..68)
  for (let s = 0; s < 15; s += 1) {
    const zLo = 51 + s * 2;
    const zHi = 103 - s * 2;
    if (zLo > zHi) break;
    const h = s % 3 === 0 ? 10 : 5;
    fillBox(g, PLAN_A - 1 - s, FLOOR2_TOP + 1, zLo, PLAN_A - 1 - s, FLOOR2_TOP + h, zLo + 1, blackBasalt);
    fillBox(g, PLAN_A - 1 - s, FLOOR2_TOP + 1, zHi - 1, PLAN_A - 1 - s, FLOOR2_TOP + h, zHi, blackBasalt);
    fillBox(g, PLAN_B + 1 + s, FLOOR2_TOP + 1, zLo, PLAN_B + 1 + s, FLOOR2_TOP + h, zLo + 1, blackBasalt);
    fillBox(g, PLAN_B + 1 + s, FLOOR2_TOP + 1, zHi - 1, PLAN_B + 1 + s, FLOOR2_TOP + h, zHi, blackBasalt);
  }
  // V-prow tip iron finials & glowing lookout braziers
  for (const tipX of [15, 191]) {
    fillBox(g, tipX - 1, FLOOR2_TOP + 1, 76, tipX + 1, FLOOR2_TOP + 9, 78, wroughtIron, MAT_METAL);
    fillBox(g, tipX - 1, FLOOR2_TOP + 10, 76, tipX + 1, FLOOR2_TOP + 13, 78, PAL.emberGlow, MAT_GLOW);
  }

  // Twin South-West & South-East Corner Bartizan Watch-Turrets (y = 59..101)
  for (const [bx0, bx1] of [[23, 36], [170, 183]]) {
    fillBox(g, bx0, FLOOR2_TOP + 1, 123, bx1, 82, 136, darkGranite);
    fillBox(g, bx0 - 1, 80, 122, bx1 + 1, 82, 137, paleAshlar);
    const bMidX = Math.floor((bx0 + bx1) * 0.5);
    fillBox(g, bMidX - 1, 69, 135, bMidX + 1, 73, 137, PAL.lanternAmber, MAT_GLOW);
    // Solid conical slate turret cap (y = 83..96)
    for (let step = 0; step < 7; step += 1) {
      const sy = 83 + step * 2;
      fillBox(g, bx0 - 1 + step, sy, 122 + step, bx1 + 1 - step, Math.min(96, sy + 1), 137 - step, step % 2 === 0 ? slateTile : slateDark);
    }
    fillBox(g, bMidX, 97, 129, bMidX, 101, 130, wroughtIron, MAT_METAL);
  }

  // North Rampart Parapet flanking Watch-Keep
  fillBox(g, PLAN_A, FLOOR2_TOP + 1, PLAN_C, KEEP_X0, FLOOR2_TOP + 6, PLAN_C + 3, darkGranite);
  fillBox(g, KEEP_X1, FLOOR2_TOP + 1, PLAN_C, PLAN_B, FLOOR2_TOP + 6, PLAN_C + 3, darkGranite);
  for (let mx = PLAN_A + 5; mx <= KEEP_X0 - 7; mx += 10) {
    fillBox(g, mx, FLOOR2_TOP + 7, PLAN_C, mx + 5, FLOOR2_TOP + 11, PLAN_C + 3, blackBasalt);
  }
  for (let mx = KEEP_X1 + 5; mx <= PLAN_B - 7; mx += 10) {
    fillBox(g, mx, FLOOR2_TOP + 7, PLAN_C, mx + 5, FLOOR2_TOP + 11, PLAN_C + 3, blackBasalt);
  }

  // =========================================================================
  // 7. TOWERING NORTHERN IRONTHORN WATCH-KEEP (2F + 3F: y = 59..156)
  // =========================================================================
  for (let y = FLOOR2_TOP + 1; y <= KEEP_PLATE; y += 1) {
    const isBand = (y === FLOOR3_TOP || y === 133 || y === KEEP_PLATE);
    const wallFn = isBand ? paleAshlar : (y % 10 === 0 ? weatheredGranite : darkGranite);
    fillBox(g, KEEP_X0, y, KEEP_Z1 - WALL_T + 1, KEEP_X1, y, KEEP_Z1, wallFn);
    fillBox(g, KEEP_X0, y, KEEP_Z0, KEEP_X1, y, KEEP_Z0 + WALL_T - 1, wallFn);
    fillBox(g, KEEP_X0, y, KEEP_Z0, KEEP_X0 + WALL_T - 1, y, KEEP_Z1, wallFn);
    fillBox(g, KEEP_X1 - WALL_T + 1, y, KEEP_Z0, KEEP_X1, y, KEEP_Z1, wallFn);
  }
  // ArchitecturalRelief steppedPier vertical pilasters rising along Watch-Keep faces
  const fKeepSouth = wallFrame(g, 'front', KEEP_Z1);
  const fKeepNorth = wallFrame(g, 'rear', KEEP_Z0);
  const fKeepWest = wallFrame(g, 'left', KEEP_X0);
  const fKeepEast = wallFrame(g, 'right', KEEP_X1);
  for (const px of [88, 118]) {
    steppedPier(fKeepSouth, { center: px, base: FLOOR2_TOP + 1, spring: KEEP_PLATE - 4, half: 2, stone: weatheredGranite, trim: paleAshlar });
    steppedPier(fKeepNorth, { center: px, base: FLOOR2_TOP + 1, spring: KEEP_PLATE - 4, half: 2, stone: weatheredGranite, trim: paleAshlar });
  }
  for (const pz of [32, 64]) {
    steppedPier(fKeepWest, { center: pz, base: FLOOR2_TOP + 1, spring: KEEP_PLATE - 4, half: 2, stone: weatheredGranite, trim: paleAshlar });
    steppedPier(fKeepEast, { center: pz, base: FLOOR2_TOP + 1, spring: KEEP_PLATE - 4, half: 2, stone: weatheredGranite, trim: paleAshlar });
  }

  // Pale ashlar corner quoins rising full height of the Watch-Keep
  for (const qx of [KEEP_X0 - 1, KEEP_X1 - 5]) {
    for (const qz of [KEEP_Z0 - 1, KEEP_Z1 - 5]) {
      for (let y = FLOOR2_TOP + 2; y <= KEEP_PLATE - 5; y += 10) {
        fillBox(g, qx, y, qz, qx + 6, y + 5, qz + 6, paleAshlar);
      }
    }
  }
  // Machicolated stone cornice & corbels at KEEP_PLATE (y = 151..156)
  fillBox(g, KEEP_X0 - 3, KEEP_PLATE - 2, KEEP_Z0 - 3, KEEP_X1 + 3, KEEP_PLATE, KEEP_Z1 + 3, paleAshlar);
  g.clearBox(KEEP_X0 + WALL_T, KEEP_PLATE - 2, KEEP_Z0 + WALL_T, KEEP_X1 - WALL_T, KEEP_PLATE, KEEP_Z1 - WALL_T);
  for (let cx = KEEP_X0; cx <= KEEP_X1; cx += 7) {
    fillBox(g, cx, KEEP_PLATE - 5, KEEP_Z1 + 1, cx + 2, KEEP_PLATE - 3, KEEP_Z1 + 3, blackBasalt);
    fillBox(g, cx, KEEP_PLATE - 5, KEEP_Z0 - 3, cx + 2, KEEP_PLATE - 3, KEEP_Z0 - 1, blackBasalt);
  }
  for (let cz = KEEP_Z0; cz <= KEEP_Z1; cz += 7) {
    fillBox(g, KEEP_X0 - 3, KEEP_PLATE - 5, cz, KEEP_X0 - 1, KEEP_PLATE - 3, cz + 2, blackBasalt);
    fillBox(g, KEEP_X1 + 1, KEEP_PLATE - 5, cz, KEEP_X1 + 3, KEEP_PLATE - 3, cz + 2, blackBasalt);
  }

  // 3F Watch-Keep Floor Slab (y = 94..96)
  fillBox(g, KEEP_X0 + WALL_T, FLOOR3_SLAB_Y0, KEEP_Z0 + WALL_T, KEEP_X1 - WALL_T, FLOOR3_SLAB_Y1, KEEP_Z1 - WALL_T, darkOak);
  fillBox(g, KEEP_X0 + WALL_T, FLOOR3_TOP, KEEP_Z0 + WALL_T, KEEP_X1 - WALL_T, FLOOR3_TOP, KEEP_Z1 - WALL_T, warmOak);

  // Carve 2F Keep Entrance Portal from 2F Rampart Deck (+Z face: x=93..113, y=59..91)
  g.clearBox(93, FLOOR2_TOP + 1, KEEP_Z1 - WALL_T - 1, 113, 89, KEEP_Z1 + 3);
  for (let x = 93; x <= 113; x += 1) {
    const dx = Math.abs(x - MID_X);
    const archY = 89 + Math.round(Math.sqrt(Math.max(0, 100 - dx * dx)) * 0.3);
    g.clearBox(x, 89, KEEP_Z1 - WALL_T - 1, x, archY, KEEP_Z1 + 3);
  }
  // Keep portal ashlar jambs & radial voussoir archRing
  fillBox(g, 89, FLOOR2_TOP + 1, KEEP_Z1, 92, 90, KEEP_Z1 + 2, paleAshlar);
  fillBox(g, 114, FLOOR2_TOP + 1, KEEP_Z1, 117, 90, KEEP_Z1 + 2, paleAshlar);
  archRing(fKeepSouth, {
    center: MID_X,
    spring: 83,
    radius: 10,
    thickness: 3,
    depth: 3,
    stone: paleAshlar,
    joint: PAL.mortarDark,
    key: brassGold,
  });

  // 2F Keep Interior: Commander's Ironthorn Dais & Desk (x=67..84, z=31..44)
  fillBox(g, 67, FLOOR2_TOP + 1, 31, 84, FLOOR2_TOP + 3, 44, blackBasalt);
  fillBox(g, 70, FLOOR2_TOP + 4, 35, 81, FLOOR2_TOP + 13, 40, darkOak);
  fillBox(g, 69, FLOOR2_TOP + 14, 33, 82, FLOOR2_TOP + 14, 41, warmOak);
  fillBox(g, 74, FLOOR2_TOP + 15, 36, 77, FLOOR2_TOP + 18, 38, PAL.lanternAmber, MAT_GLOW);

  // =========================================================================
  // 8. STAIRCASE 2: 2F KEEP (y=58) -> 3F COMMAND CHAMBER (y=96) WIDE 1:2 L-STAIR
  // =========================================================================
  // Carve generous 3F stairwell cutout FIRST (leaving West exit x<=81 uncut!)
  g.clearBox(82, FLOOR3_SLAB_Y0, 26, 143, KEEP_PLATE - 3, 38);
  g.clearBox(131, FLOOR3_SLAB_Y0, 38, 143, KEEP_PLATE - 3, 62);
  // Flight A (x = 131..143): 13 continuous 1:2 steps climbing North z = 62 -> 37, y = 59 -> 71
  for (let step = 0; step < 13; step += 1) {
    const sy = FLOOR2_TOP + 1 + step; // 59..71
    const sz1 = 62 - step * 2;
    const sz0 = sz1 - 1;
    fillBox(g, 131, FLOOR2_TOP + 1, sz0, 143, sy, sz1, darkGranite);
    fillBox(g, 131, sy, sz0, 143, sy, sz1, granitePaver);
  }
  // Corner Landing (x = 131..143, z = 26..36, y = 59..72)
  fillBox(g, 131, FLOOR2_TOP + 1, 26, 143, 71, 36, darkGranite);
  fillBox(g, 131, 72, 26, 143, 72, 36, granitePaver);
  // Flight B (z = 26..38): 24 continuous 1:2 steps climbing West x = 130 -> 83, y = 73 -> 96
  for (let step = 0; step < 24; step += 1) {
    const sy = 73 + step; // 73..96
    const sx1 = 130 - step * 2;
    const sx0 = sx1 - 1;
    fillBox(g, sx0, FLOOR2_TOP + 1, 26, sx1, sy, 38, darkGranite);
    fillBox(g, sx0, sy, 26, sx1, sy, 38, granitePaver);
  }
  // 3F Oak & Iron stairwell guardrails
  fillBox(g, 82, FLOOR3_TOP + 1, 39, 130, FLOOR3_TOP + 8, 39, darkOak);
  fillBox(g, 130, FLOOR3_TOP + 1, 39, 130, FLOOR3_TOP + 8, 62, darkOak);
  fillBox(g, 82, FLOOR3_TOP + 9, 39, 130, FLOOR3_TOP + 9, 39, wroughtIron, MAT_METAL);
  fillBox(g, 130, FLOOR3_TOP + 9, 39, 130, FLOOR3_TOP + 9, 62, wroughtIron, MAT_METAL);

  // 3F High Command Chamber Signal Astrolabe Plinth (x=72..82, z=46..56)
  fillBox(g, 72, FLOOR3_TOP + 1, 46, 82, FLOOR3_TOP + 9, 56, blackBasalt);
  fillBox(g, 73, FLOOR3_TOP + 10, 47, 81, FLOOR3_TOP + 12, 55, brassGold, MAT_METAL);
  fillBox(g, 76, FLOOR3_TOP + 13, 50, 78, FLOOR3_TOP + 17, 52, PAL.signalGold, MAT_GLOW);

  // 2F & 3F Recessed Fortress Windows across ALL 4 Watch-Keep facades
  carveFortressWindowZ(g, { zWall: KEEP_Z1, wx: 73, wy: FLOOR2_TOP + 13, dirZ: 1, halfW: 5, height: 17, ...winOpts });
  carveFortressWindowZ(g, { zWall: KEEP_Z1, wx: 133, wy: FLOOR2_TOP + 13, dirZ: 1, halfW: 5, height: 17, ...winOpts });
  carveFortressWindowZ(g, { zWall: KEEP_Z0, wx: 73, wy: FLOOR2_TOP + 13, dirZ: -1, halfW: 5, height: 17, ...winOpts });
  carveFortressWindowZ(g, { zWall: KEEP_Z0, wx: 103, wy: FLOOR2_TOP + 13, dirZ: -1, halfW: 5, height: 17, ...winOpts });
  carveFortressWindowX(g, { xWall: KEEP_X0, wy: FLOOR2_TOP + 13, wz: KEEP_MID_Z, dirX: -1, halfD: 6, height: 17, ...winOpts });

  for (const wx of [73, 103, 133]) {
    carveFortressWindowZ(g, { zWall: KEEP_Z1, wx, wy: FLOOR3_TOP + 13, dirZ: 1, halfW: 5, height: 19, ...winOpts });
    carveFortressWindowZ(g, { zWall: KEEP_Z0, wx, wy: FLOOR3_TOP + 13, dirZ: -1, halfW: 5, height: 19, ...winOpts });
  }
  carveFortressWindowX(g, { xWall: KEEP_X0, wy: FLOOR3_TOP + 13, wz: KEEP_MID_Z, dirX: -1, halfD: 6, height: 19, ...winOpts });
  carveFortressWindowX(g, { xWall: KEEP_X1, wy: FLOOR3_TOP + 13, wz: KEEP_MID_Z, dirX: 1, halfD: 6, height: 19, ...winOpts });

  // =========================================================================
  // 9. SOLID STEEP SLATE PAVILION ROOF & MOUNTAIN-PASS SIGNAL BEACON SPIRE
  // =========================================================================
  fillBox(g, KEEP_X0, KEEP_PLATE - 2, KEEP_Z0, KEEP_X1, KEEP_PLATE, KEEP_Z1, darkOak);
  const roofX0 = KEEP_X0 - 5;
  const roofX1 = KEEP_X1 + 5;
  const roofZ0 = KEEP_Z0 - 5;
  const roofZ1 = KEEP_Z1 + 5;
  const roofCourses = 34;
  for (let step = 0; step < roofCourses; step += 1) {
    const sy = KEEP_PLATE + step;
    const insetX = Math.floor(step * 1.18);
    const insetZ = Math.floor(step * 0.78);
    const rx0 = Math.min(MID_X - 5, roofX0 + insetX);
    const rx1 = Math.max(MID_X + 5, roofX1 - insetX);
    const rz0 = Math.min(KEEP_MID_Z - 5, roofZ0 + insetZ);
    const rz1 = Math.max(KEEP_MID_Z + 5, roofZ1 - insetZ);
    const tileFn = step % 4 === 0 ? slateDark : slateTile;
    fillBox(g, rx0, sy, rz0, rx1, sy + 1, rz0 + 2, tileFn);
    fillBox(g, rx0, sy, rz1 - 2, rx1, sy + 1, rz1, tileFn);
    fillBox(g, rx0, sy, rz0, rx0 + 2, sy + 1, rz1, tileFn);
    fillBox(g, rx1 - 2, sy, rz0, rx1, sy + 1, rz1, tileFn);
    // Ridge hip accent at the 4 diagonal corners
    fillBox(g, rx0, sy, rz0, rx0 + 1, sy + 1, rz0 + 1, slateRidge);
    fillBox(g, rx1 - 1, sy, rz0, rx1, sy + 1, rz0 + 1, slateRidge);
    fillBox(g, rx0, sy, rz1 - 1, rx0 + 1, sy + 1, rz1, slateRidge);
    fillBox(g, rx1 - 1, sy, rz1 - 1, rx1, sy + 1, rz1, slateRidge);
  }
  // Solid ridge deck sealing top of pavilion roof (y = 189..190)
  fillBox(g, MID_X - 11, 189, KEEP_MID_Z - 9, MID_X + 11, 190, KEEP_MID_Z + 9, slateRidge);

  // Mountain-Pass Signal Beacon Lantern Cupola (y = 190..204 -> 12.8125m)
  fillBox(g, MID_X - 8, 190, KEEP_MID_Z - 8, MID_X + 8, 192, KEEP_MID_Z + 8, blackBasalt);
  for (const px of [MID_X - 6, MID_X + 5]) {
    for (const pz of [KEEP_MID_Z - 6, KEEP_MID_Z + 5]) {
      fillBox(g, px, 193, pz, px + 1, 199, pz + 1, wroughtIron, MAT_METAL);
    }
  }
  // Blazing signal beacon core (emissive_glow)
  fillBox(g, MID_X - 3, 193, KEEP_MID_Z - 3, MID_X + 3, 198, KEEP_MID_Z + 3, PAL.signalGold, MAT_GLOW);
  // Cupola pyramidal iron cap & finial mast supporting the kinetic weathervane
  fillBox(g, MID_X - 8, 200, KEEP_MID_Z - 8, MID_X + 8, 200, KEEP_MID_Z + 8, wroughtIron, MAT_METAL);
  fillBox(g, MID_X - 5, 201, KEEP_MID_Z - 5, MID_X + 5, 202, KEEP_MID_Z + 5, slateRidge);
  fillBox(g, MID_X - 1, 203, KEEP_MID_Z - 1, MID_X + 1, 204, KEEP_MID_Z + 1, brassGold, MAT_METAL);

  // =========================================================================
  // 10. NIGHT WALL SCONCES (emissive_glow) & BANNER WALL BRACKETS
  // =========================================================================
  placeIronSconce(g, 80, 31, 145, wroughtIron, brassGold, PAL.lanternAmber);
  placeIronSconce(g, 126, 31, 145, wroughtIron, brassGold, PAL.lanternAmber);
  placeIronSconce(g, 86, FLOOR2_TOP + 23, KEEP_Z1 + 1, wroughtIron, brassGold, PAL.lanternAmber);
  placeIronSconce(g, 120, FLOOR2_TOP + 23, KEEP_Z1 + 1, wroughtIron, brassGold, PAL.lanternAmber);
  placeIronSconce(g, 84, 28, PLAN_C - 2, wroughtIron, brassGold, PAL.lanternAmber);
  placeIronSconce(g, 122, 28, PLAN_C - 2, wroughtIron, brassGold, PAL.lanternAmber);

  // Solid forged-iron banner cross-arms anchoring all 6 clothParts
  for (const bx of [80, 126]) {
    fillBox(g, bx - 5, 61, 144, bx + 5, 63, 147, wroughtIron, MAT_METAL);
  }
  for (const bx of [73, 133]) {
    fillBox(g, bx - 5, 146, KEEP_Z1 + 1, bx + 5, 148, KEEP_Z1 + 5, wroughtIron, MAT_METAL);
  }
  // West & East V-prow pennant poles
  fillBox(g, 14, FLOOR2_TOP + 1, 76, 15, FLOOR2_TOP + 28, 77, wroughtIron, MAT_METAL);
  fillBox(g, 10, FLOOR2_TOP + 27, 76, 15, FLOOR2_TOP + 28, 77, brassGold, MAT_METAL);
  fillBox(g, 191, FLOOR2_TOP + 1, 76, 192, FLOOR2_TOP + 28, 77, wroughtIron, MAT_METAL);
  fillBox(g, 191, FLOOR2_TOP + 27, 76, 196, FLOOR2_TOP + 28, 77, brassGold, MAT_METAL);

  // Final pass guaranteeing +Z gatehouse, -Z sally-port, and 2F Keep portal stay 100% clear
  g.clearBox(87, FLOOR1_TOP + 1, 123, 119, 43, 146);
  g.clearBox(90, FLOOR1_TOP + 1, 15, 116, 40, 30);
  g.clearBox(93, FLOOR2_TOP + 1, KEEP_Z1 - WALL_T - 1, 113, 89, KEEP_Z1 + 3);
}

// Kinetic Child 1: Forged-iron portcullis windlass / winch drum (strictly local grid, 0.0625m)
function sculptPortcullisWinchGrid() {
  const wg = new VoxelCraftGrid(13, 18, 18, { voxelSizeMeters: VS });
  const iron = paint('metal', PAL.wroughtIron);
  const brass = paint('metal', PAL.brassGold);
  const oak = paint('timber', PAL.darkOak);
  const cy = 9;
  const cz = 9;
  fillBox(wg, 3, cy - 3, cz - 3, 9, cy + 3, cz + 3, oak);
  fillBox(wg, 4, cy - 3, cz - 3, 8, cy + 3, cz + 3, iron, MAT_METAL);
  for (let y = 1; y <= 16; y += 1) {
    for (let z = 1; z <= 16; z += 1) {
      const r = Math.hypot(y - cy, z - cz);
      if (r >= 5.2 && r <= 7.2) {
        wg.set(1, y, z, iron(1, y, z), MAT_METAL);
        wg.set(2, y, z, iron(2, y, z), MAT_METAL);
      }
    }
  }
  fillBox(wg, 1, cy - 1, 2, 2, cy + 1, 16, iron, MAT_METAL);
  fillBox(wg, 1, 2, cz - 1, 2, 16, cz + 1, iron, MAT_METAL);
  fillBox(wg, 1, cy - 1, cz - 1, 11, cy + 1, cz + 1, brass, MAT_METAL);
  return wg;
}

// Kinetic Child 2: Ironthorn Spire Heraldic Weathervane (strictly local grid, 0.0625m)
function sculptSpireWeathervaneGrid() {
  const vg = new VoxelCraftGrid(20, 13, 8, { voxelSizeMeters: VS });
  const iron = paint('metal', PAL.wroughtIron);
  const brass = paint('metal', PAL.brassGold);
  fillBox(vg, 9, 1, 3, 10, 10, 4, brass, MAT_METAL);
  fillBox(vg, 1, 5, 3, 18, 6, 4, brass, MAT_METAL);
  fillBox(vg, 14, 4, 3, 18, 8, 4, iron, MAT_METAL);
  fillBox(vg, 2, 3, 3, 5, 9, 4, brass, MAT_METAL);
  return vg;
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  let resolvedId = id;
  let resolvedCtx = ctx;
  if (id && typeof id === 'object') {
    resolvedCtx = id;
    resolvedId = entryId;
  }
  const lodLevel = resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const effectiveCtx = { ...resolvedCtx, lodLevel };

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
    { gx: 80, gy: 61, gz: 147, size: [0.68, 1.75], rot: [0, 0, 0], tint: PAL.crimsonBanner, phase: 0.2 },
    { gx: 126, gy: 61, gz: 147, size: [0.68, 1.75], rot: [0, 0, 0], tint: PAL.crimsonBanner, phase: 1.1 },
    // Twin high Ironthorn banners on the +Z Watch-Keep crown
    { gx: 73, gy: 146, gz: KEEP_Z1 + 5, size: [0.66, 1.85], rot: [0, 0, 0], tint: PAL.ironBanner, phase: 0.6 },
    { gx: 133, gy: 146, gz: KEEP_Z1 + 5, size: [0.66, 1.85], rot: [0, 0, 0], tint: PAL.ironBanner, phase: 1.5 },
    // West & East V-prow battle pennants
    { gx: 10, gy: FLOOR2_TOP + 27, gz: 76.5, size: [0.56, 1.35], rot: [0, -+(Math.PI * 0.5).toFixed(6), 0], tint: PAL.crimsonBanner, phase: 0.4 },
    { gx: 196, gy: FLOOR2_TOP + 27, gz: 76.5, size: [0.56, 1.35], rot: [0, +(Math.PI * 0.5).toFixed(6), 0], tint: PAL.crimsonBanner, phase: 1.3 },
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

  const winchPivot = Object.freeze([mapper.toX(120), mapper.toY(28), mapper.toZ(125)]);
  const vanePivot = Object.freeze([mapper.toX(MID_X + 0.5), mapper.toY(205), mapper.toZ(KEEP_MID_Z + 0.5)]);
  const builtKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: winchPivot }),
    Object.freeze({ ...kineticParts[1], pivot: vanePivot }),
  ]);

  const handle = finish(resolvedId, g, effectiveCtx, {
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,12.875,11.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.8,"hz":4.55,"floorY":0,"ceiling":10.9437}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
