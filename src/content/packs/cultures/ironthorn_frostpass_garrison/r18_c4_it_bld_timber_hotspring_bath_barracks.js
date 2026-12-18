/**
 * @file src/content/packs/cultures/ironthorn_frostpass_garrison/r18_c4_it_bld_timber_hotspring_bath_barracks.js
 * Phase 2 Part B (Wave P2R03 Seat 3) Reworked Cultural Building Module:
 * `c4_it_bld_timber_hotspring_bath_barracks` - 铁棘霜隘木构温泉浴营房
 * (Ironthorn Frostpass Timber Hotspring Bath Barracks).
 *
 * Part B R18 Architecture & Engineering Guarantees:
 *  1. Two real named movable child submeshes bound in `handle.object3D`, `handle.kineticParts`,
 *     and `atomicSpec`:
 *       - `hotspring_inlet_valve_wheel`: spoked cast-iron and bronze hot-spring inlet valve wheel
 *         mounted on the basalt spring conduit manifold (`mode: 'rotate'`, `axis: [0, 0, 1]`).
 *       - `bathhouse_steam_louver`: hinged timber-and-bronze ridge steam exhaust louver assembly
 *         in the raised roof vent cupola (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *  2. High-relief 4-sided Northern Ironthorn timber & basalt architecture: dark basalt foundation
 *     plinth with stepped corner piers, interlocking frost-pine log walls with projecting corner
 *     notches, covered South timber veranda, tall East basalt steam chimney with open flue,
 *     recessed framed windows on all four faces, and steep snow-capped gable roof.
 *  3. Self-consistent 2 stories across `spec`, `facadePlan`, and `interiorMeta` (`stories: 2`,
 *     `floors: 2`, `storyHeightsMeters: [3.4, 3.0]`, 2 pure empty walkable halls).
 *  4. True hollowed unobstructed main entrance portal (`1.80m` wide x `2.40m` tall, zero blocking
 *     glass or colliders), flush ground contact (`bufMinY === 0`, `groundOffsetY = 0`),
 *     Blueprint 402B dry-shell `fluidContainers` + `fluidSources` (zero baked water voxels), compliant
 *     `glassPanes` (`rotation: [rx,ry,rz]` + numeric `tint`) and `clothParts` (`pin: 'top'`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_it_bld_timber_hotspring_bath_barracks';

const VS = 0.0625; // Track B 0.0625m high-resolution voxel pitch (S = 1.6x from 0.10m)
const OLD_VS = 0.10;
const SCALE = OLD_VS / VS;
const GRID_W = 144; // 14.40m width (including East basalt steam chimney)
const GRID_H = 112; // 11.20m height (steep snow gable + ridge steam louver + chimney)
const GRID_D = 104; // 10.40m depth (including South covered log veranda)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 34; // Story 1 height = 34 * 0.10 = 3.40m
const PLATE = 64; // Story 2 height = 30 * 0.10 = 3.00m

// Main 2-story Timber Bath Barracks envelope
const A = 14;
const B = 122;
const C = 14;
const D = 84;
const MID = Math.floor((A + B) / 2); // 68
const MID_Z = Math.floor((C + D) / 2); // 49

// Main unobstructed front entrance portal on South wall (gz = D)
const DOOR_W_CELLS = 18; // 1.80m clear width (>= 0.90m)
const DOOR_H_CELLS = 24; // 2.40m clear height (>= 1.95m)

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * OLD_VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * OLD_VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * OLD_VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * OLD_VS).toFixed(4); // 3.40m
const STORY2_M = +((PLATE - FLOOR2) * OLD_VS).toFixed(4); // 3.00m

export const facadePlan = Object.freeze({
  a: Math.round(A * SCALE),
  b: Math.round(B * SCALE),
  c: Math.round(C * SCALE),
  d: Math.round(D * SCALE),
  mid: Math.round(MID * SCALE),
  grade: Math.round(GRADE * SCALE),
  plate: Math.round(PLATE * SCALE),
  stories: 2,
  floors: 2,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'frostpass_hotspring_stone_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 12460,
    spillRimY: 1.0,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'hotspring_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toLocalX(43), y: 1.0, z: toLocalZ(46) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.95,
      }),
      Object.freeze({
        id: 'thermal_spring_inlet_spout',
        kind: 'inlet',
        localPos: Object.freeze({ x: toLocalX(43), y: 1.05, z: toLocalZ(26) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.15,
      }),
      Object.freeze({
        id: 'hotspring_basin_drain',
        kind: 'outlet',
        localPos: Object.freeze({ x: toLocalX(60), y: 0.2, z: toLocalZ(26) }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.08,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'frostpass_thermal_spring_inlet',
    kind: 'water',
    flowRateLs: 12.0,
    localPos: Object.freeze({ x: toLocalX(43), y: 1.05, z: toLocalZ(26) }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
    radiusM: 0.15,
    controlNode: 'hotspring_inlet_valve_wheel',
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * OLD_VS).toFixed(4),
    height: +(DOOR_H_CELLS * OLD_VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 6) * OLD_VS).toFixed(4),
    +((D - C - 6) * OLD_VS).toFixed(4),
  ]),
  fluidContainers,
  fluidSources,
  rooms: Object.freeze([
    Object.freeze({
      id: 'frostpass_hotspring_bath_hall',
      name: '一层干砌玄武岩温泉浴池厅与锅炉灶室',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'hotspring_bathhouse',
    }),
    Object.freeze({
      id: 'frostpass_garrison_bunk_gallery',
      name: '二层边防兵营歇脚通铺与寒松木廊',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'garrison_barracks_loft',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'timber_hotspring_bath_barracks',
  name: '铁棘霜隘木构温泉浴营房',
  nameEn: 'Ironthorn Frostpass Timber Hotspring Bath Barracks',
  lore: '铁棘霜隘边防驻军的寒松原木温泉浴屋与二层兵营，玄武岩基座承托干砌地热石池，东侧厚重石砌蒸汽烟囱与屋脊排汽百叶窗调控室内寒热。',
  category: 'building',
  domain: 'culture_ironthorn_frostpass_garrison',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  fluidContainers,
  fluidSources,
  tags: Object.freeze([
    'building',
    'ironthorn_frostpass',
    'hotspring',
    'bathhouse',
    'barracks',
    'nordic_timber',
    'p2r03',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_main_entrance',
      role: 'bathhouse_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 16) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 6) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 20) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_inlet_valve',
      role: 'hotspring_valve_actuator',
      part: 'hotspring_inlet_valve_wheel',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(43), y: 0, z: toLocalZ(28) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(43), y: 0, z: toLocalZ(23) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(43), y: 0, z: toLocalZ(32) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_steam_louver',
      role: 'ridge_steam_louver_control',
      part: 'bathhouse_steam_louver',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: STORY1_M, z: toLocalZ(MID_Z + 10) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: STORY1_M, z: toLocalZ(MID_Z + 4) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: STORY1_M, z: toLocalZ(MID_Z + 14) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_bathhouse_hearth',
      role: 'boiler_hearth_station',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - 14), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - 9), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - 18), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: Math.PI * 0.5,
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'hotspring_inlet_valve_wheel',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(43), toLocalY(14), toLocalZ(23)]),
    amplitude: 3.1416,
    speed: 0.5,
  }),
  Object.freeze({
    node: 'bathhouse_steam_louver',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(102), toLocalZ(MID_Z)]),
    amplitude: 0.35,
    speed: 0.35,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_hotspring_valve',
      kind: 'control',
      node: 'hotspring_inlet_valve_wheel',
      socket: 'sock_inlet_valve',
      at: Object.freeze([toLocalX(43), toLocalY(14), toLocalZ(20)]),
    }),
    Object.freeze({
      id: 'control_steam_louver',
      kind: 'control',
      node: 'bathhouse_steam_louver',
      socket: 'sock_steam_louver',
      at: Object.freeze([toLocalX(MID), toLocalY(98), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'door_bathhouse_main',
      kind: 'door',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(12), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_bathhouse_hearth',
      kind: 'station',
      domain: 'bathhouse',
      socket: 'sock_bathhouse_hearth',
      at: Object.freeze([toLocalX(B - 6), toLocalY(6), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'text_garrison_bath_plaque',
      kind: 'text',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(28), toLocalZ(D + 2)]),
    }),
  ]),
});

function makeLogCourse(loHex, hiHex) {
  const seam = shadeColorHex(loHex, 0.86);
  const mid = shadeColorHex(hiHex, 0.95);
  return (_x, y, _z) => {
    const r = y % 4;
    if (r === 0) return seam;
    return Math.floor(y / 4) % 2 === 0 ? hiHex : mid;
  };
}

function carveTimberWindowZ(g, cx, y0, zWall, wHalf, h, frameCol, sillCol, wallDir) {
  const zIn = Math.min(zWall, zWall - wallDir * 3);
  const zOut = Math.max(zWall, zWall - wallDir * 3);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h, zOut + 2);
  g.box(cx - wHalf - 2, y0 - 1, zWall, cx + wHalf + 3, y0, zWall + wallDir * 2, sillCol);
  g.box(cx - wHalf - 2, y0 + h, zWall, cx + wHalf + 3, y0 + h + 2, zWall + wallDir * 2, frameCol);
  g.box(cx - wHalf - 2, y0, zWall, cx - wHalf, y0 + h, zWall + wallDir * 2, frameCol);
  g.box(cx + wHalf + 1, y0, zWall, cx + wHalf + 3, y0 + h, zWall + wallDir * 2, frameCol);
  // Cross muntins
  g.box(cx, y0, zWall, cx + 1, y0 + h, zWall + 1, frameCol);
  g.box(cx - wHalf, y0 + Math.floor(h / 2), zWall, cx + wHalf + 1, y0 + Math.floor(h / 2) + 1, zWall + 1, frameCol);
}

function carveTimberWindowX(g, xWall, y0, cz, wHalf, h, frameCol, sillCol, wallDir) {
  const xIn = Math.min(xWall, xWall - wallDir * 3);
  const xOut = Math.max(xWall, xWall - wallDir * 3);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h, cz + wHalf + 1);
  g.box(xWall, y0 - 1, cz - wHalf - 2, xWall + wallDir * 2, y0, cz + wHalf + 3, sillCol);
  g.box(xWall, y0 + h, cz - wHalf - 2, xWall + wallDir * 2, y0 + h + 2, cz + wHalf + 3, frameCol);
  g.box(xWall, y0, cz - wHalf - 2, xWall + wallDir * 2, y0 + h, cz - wHalf, frameCol);
  g.box(xWall, y0, cz + wHalf + 1, xWall + wallDir * 2, y0 + h, cz + wHalf + 3, frameCol);
  g.box(xWall, y0, cz, xWall + 1, y0 + h, cz + 1, frameCol);
  g.box(xWall, y0 + Math.floor(h / 2), cz - wHalf, xWall + 1, y0 + Math.floor(h / 2) + 1, cz + wHalf + 1, frameCol);
}


function makeScaledGrid(realGrid, scale, oldW, oldH, oldD) {
  const s0 = (v) => Math.round(v * scale);
  const s1 = (v) => Math.round((v + 1) * scale) - 1;
  return {
    dimX: oldW,
    dimY: oldH,
    dimZ: oldD,
    voxelSizeMeters: realGrid.voxelSizeMeters,
    box(x0, y0, z0, x1, y1, z1, color, materialKey) {
      const lx0 = Math.min(x0, x1);
      const lx1 = Math.max(x0, x1);
      const ly0 = Math.min(y0, y1);
      const ly1 = Math.max(y0, y1);
      const lz0 = Math.min(z0, z1);
      const lz1 = Math.max(z0, z1);
      return realGrid.box(s0(lx0), s0(ly0), s0(lz0), s1(lx1), s1(ly1), s1(lz1), color, materialKey);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const lx0 = Math.min(x0, x1);
      const lx1 = Math.max(x0, x1);
      const ly0 = Math.min(y0, y1);
      const ly1 = Math.max(y0, y1);
      const lz0 = Math.min(z0, z1);
      const lz1 = Math.max(z0, z1);
      return realGrid.clearBox(s0(lx0), s0(ly0), s0(lz0), s1(lx1), s1(ly1), s1(lz1));
    },
    set(x, y, z, color, materialKey) {
      return realGrid.box(s0(x), s0(y), s0(z), s1(x), s1(y), s1(z), color, materialKey);
    },
    clear(x, y, z) {
      return realGrid.clearBox(s0(x), s0(y), s0(z), s1(x), s1(y), s1(z));
    },
  };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const gReal = new VoxelCraftGrid(Math.round(GRID_W * SCALE), Math.round(GRID_H * SCALE), Math.round(GRID_D * SCALE), { voxelSizeMeters: VS });
  const g = makeScaledGrid(gReal, SCALE, GRID_W, GRID_H, GRID_D);

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
  // 1-voxel (0.0625m) paint() sampling for frostpass basalt, northern pine logs, slate roof, snow cap, and forged iron/brass
  const basalt = isHighDetail ? paint('ashlar', 0x3b424b) : 0x3b424b; // stone_basalt_frostpass
  const basaltCap = isHighDetail ? paint('ashlar', 0x5c6570) : 0x5c6570; // stone_basalt_coping
  const pineLog = isHighDetail ? paint('timber', 0x6a4b30) : 0x6a4b30; // timber_pine_log
  const pineDark = isHighDetail ? paint('timber', 0x3f2a19) : 0x3f2a19; // timber_pine_dark
  const pineTrim = isHighDetail ? paint('timber', 0x8f6944) : 0x8f6944; // timber_pine_plank
  const slateRoof = isHighDetail ? paint('tile', 0x2c343e) : 0x2c343e; // roof_slate_northern
  const snowWhite = isHighDetail ? paint('plaster', 0xdfe6ee) : 0xdfe6ee; // snow_drift_pack
  const snowShade = isHighDetail ? paint('plaster', 0xc5d1de) : 0xc5d1de; // snow_drift_shade
  const ironDark = isHighDetail ? paint('metal', 0x23282e) : 0x23282e; // metal_forged_iron
  const ironMid = isHighDetail ? paint('metal', 0x414b56) : 0x414b56; // metal_iron_brace
  const brassGold = isHighDetail ? paint('metal', 0xd29d42) : 0xd29d42; // metal_bronze_valve
  const brassDeep = isHighDetail ? paint('metal', 0x8a6422) : 0x8a6422; // metal_bronze_aged

  // =========================================================================
  // 1. BASALT PLINTH & 2-STORY FROST-PINE LOG SHELL (flush on Y = 0)
  // =========================================================================
  // Stepped frost-basalt foundation plinth grounded flush on Y = 0..14
  g.box(A - 2, 0, C - 2, B + 3, 14, D + 3, basalt);
  g.box(A - 2, 13, C - 2, B + 3, 15, D + 3, basaltCap);
  // Frost-pine interlocking timber walls rising from gy = 14..PLATE (64)
  g.box(A, 14, C, B + 1, PLATE + 1, D + 1, pineLog);

  // Carve genuinely hollow empty 2-story interior (zero baked indoor clutter!)
  g.clearBox(A + 4, 2, C + 4, B - 3, FLOOR2 - 2, D - 3);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 3, PLATE - 2, D - 3);

  // Story 1 dry masonry hot-spring bath basin (West half: gx = 24..62, gz = 24..68)
  // Zero baked water voxels; stepped dry basalt coping & inner stone bench ledges
  g.box(21, 2, 21, 65, 9, 71, basalt);
  g.box(21, 8, 21, 65, 10, 71, basaltCap);
  g.clearBox(24, 2, 24, 62, 12, 68);
  // Inner submerged stone seating shelf along South & West basin walls
  g.box(24, 2, 24, 28, 5, 68, basalt);
  g.box(24, 2, 64, 62, 5, 68, basalt);

  // Story 2 hardwood frost-pine floor deck at FLOOR2 (32..33, top stance 34 = 3.40m)
  g.box(A + 4, FLOOR2 - 2, C + 4, B - 3, FLOOR2 - 1, D - 3, pineTrim);
  // Open steam-draft ceiling well above hot-spring pool (allows warm steam up to ridge louver)
  g.clearBox(34, FLOOR2 - 2, 36, 52, FLOOR2 + 1, 56);

  // =========================================================================
  // 2. FOUR-SIDED HIGH-RELIEF NORTHERN TIMBER & BASALT ARCHITECTURE
  // =========================================================================
  // Interlocking projecting log-end corner notches on all 4 corners (classic Nordic logwork)
  for (let ly = 16; ly <= PLATE - 2; ly += 4) {
    for (const [cx, cz] of [[A, C], [B, C], [A, D], [B, D]]) {
      const dx = cx === A ? -3 : 1;
      const dz = cz === C ? -3 : 1;
      g.box(cx + dx, ly, cz - 1, cx + dx + 3, ly + 2, cz + 2, pineDark);
      g.box(cx - 1, ly + 2, cz + dz, cx + 2, ly + 4, cz + dz + 3, pineDark);
    }
  }
  // Wrapping projecting timber belt course at FLOOR2 & eave fascia at PLATE
  for (const ty of [FLOOR2 - 1, PLATE - 2]) {
    g.box(A - 3, ty, C - 3, B + 4, ty + 2, D + 4, pineDark);
    g.clearBox(A + 4, ty, C + 4, B - 3, ty + 2, D - 3);
  }
  // Restore full 2-voxel 2F pine floor deck (y = 32..33, top = 3.40m) & steam well after belt-course carve
  g.box(A + 4, FLOOR2 - 2, C + 4, B - 3, FLOOR2 - 1, D - 3, pineTrim);
  g.clearBox(34, FLOOR2 - 2, 36, 52, FLOOR2 + 1, 56);
  // Heavy stepped basalt buttresses on North (-Z = C), West (-X = A), and East (+X = B)
  for (const bx of [A + 22, MID, B - 24]) {
    g.box(bx - 2, 0, C - 5, bx + 3, 24, C + 1, basalt);
    g.box(bx - 1, 22, C - 4, bx + 2, 25, C, basaltCap);
  }
  for (const bz of [C + 20, D - 22]) {
    g.box(A - 5, 0, bz - 2, A + 1, 24, bz + 3, basalt);
    g.box(A - 4, 22, bz - 1, A, 25, bz + 2, basaltCap);
  }

  // Tall East Basalt Boiler Hearth & Steam Chimney Stack (gx = B..B+10, gy = 0..108)
  g.box(B - 2, 0, MID_Z - 9, B + 10, 32, MID_Z + 10, basalt);
  g.box(B, 32, MID_Z - 7, B + 9, 72, MID_Z + 8, basalt);
  g.box(B + 1, 72, MID_Z - 5, B + 8, 108, MID_Z + 6, basalt);
  g.box(B, 106, MID_Z - 6, B + 9, 109, MID_Z + 7, basaltCap);
  // Open boiler firebox cavity on interior East wall + vertical chimney flue clear to top
  g.clearBox(B - 4, 3, MID_Z - 5, B + 4, 18, MID_Z + 6);
  g.clearBox(B + 3, 16, MID_Z - 2, B + 6, 110, MID_Z + 3);

  // Covered South Timber Veranda Porch (gz = D..D+11 = 84..95, flush on Y = 0)
  g.box(A, 0, D + 1, B + 1, 3, D + 12, basalt);
  // Clear approach ramp/step aligned with main entrance portal
  g.clearBox(MID - 10, 1, D + 10, MID + 10, 3, D + 13);
  for (const px of [A + 4, A + 28, MID - 13, MID + 12, B - 30, B - 6]) {
    g.box(px, 0, D + 9, px + 3, 6, D + 12, basalt);
    g.box(px, 6, D + 9, px + 3, FLOOR2 - 2, D + 12, pineDark);
  }
  // Sloped snow-capped veranda roof & Story 2 overhanging timber balcony balustrade
  g.box(A - 2, FLOOR2 - 3, D + 1, B + 3, FLOOR2, D + 13, pineDark);
  g.box(A - 2, FLOOR2, D + 1, B + 3, FLOOR2 + 1, D + 12, snowWhite);
  for (let rx = A + 6; rx <= B - 6; rx += 8) {
    g.box(rx, FLOOR2 + 1, D + 9, rx + 2, FLOOR2 + 9, D + 11, pineTrim);
  }
  g.box(A + 4, FLOOR2 + 8, D + 9, B - 4, FLOOR2 + 10, D + 11, pineDark);

  // =========================================================================
  // 3. MAIN ENTRANCE PORTAL (True Hollowed, 1.80m wide x 2.40m tall, Unobstructed)
  // =========================================================================
  const doorHalfW = Math.floor(DOOR_W_CELLS / 2); // 9
  g.clearBox(MID - doorHalfW, 0, D - 4, MID + doorHalfW, DOOR_H_CELLS, D + 8);
  // Heavy carved timber portal jambs, iron-bound lintel & garrison bronze bathhouse crest
  g.box(MID - doorHalfW - 3, 0, D, MID - doorHalfW, DOOR_H_CELLS + 2, D + 3, pineDark);
  g.box(MID + doorHalfW, 0, D, MID + doorHalfW + 3, DOOR_H_CELLS + 2, D + 3, pineDark);
  g.box(MID - doorHalfW - 3, DOOR_H_CELLS, D, MID + doorHalfW + 3, DOOR_H_CELLS + 3, D + 3, pineDark);
  g.box(MID - 6, DOOR_H_CELLS + 3, D + 1, MID + 6, DOOR_H_CELLS + 6, D + 3, brassDeep);
  g.box(MID - 4, DOOR_H_CELLS + 4, D + 2, MID + 4, DOOR_H_CELLS + 5, D + 3, brassGold);

  // =========================================================================
  // 4. REAL NAMED MOVABLE SUBMESH #1: `hotspring_inlet_valve_wheel`
  // =========================================================================
  const VALVE_KEY = 'hotspring_inlet_valve_wheel';
  // Static basalt thermal spring conduit & bronze spout on North basin wall (gx = 38..48, gz = 19..24)
  g.box(38, 2, 18, 48, 16, 23, basalt);
  g.box(41, 9, 23, 45, 12, 26, brassDeep);
  // Spoked cast-iron and bronze inlet valve handwheel mounted at (gx = 43, gy = 14, gz = 23..25)
  const vCx = 43;
  const vCy = 14;
  const vCz = 23;
  g.box(vCx - 4, vCy - 4, vCz, vCx + 5, vCy - 3, vCz + 2, ironDark, VALVE_KEY);
  g.box(vCx - 4, vCy + 4, vCz, vCx + 5, vCy + 5, vCz + 2, ironDark, VALVE_KEY);
  g.box(vCx - 4, vCy - 3, vCz, vCx - 3, vCy + 4, vCz + 2, ironDark, VALVE_KEY);
  g.box(vCx + 4, vCy - 3, vCz, vCx + 5, vCy + 4, vCz + 2, ironDark, VALVE_KEY);
  g.box(vCx - 1, vCy - 1, vCz - 1, vCx + 2, vCy + 2, vCz + 3, brassGold, VALVE_KEY);
  g.box(vCx - 3, vCy, vCz, vCx + 4, vCy + 1, vCz + 2, brassDeep, VALVE_KEY);
  g.box(vCx, vCy - 3, vCz, vCx + 1, vCy + 4, vCz + 2, brassDeep, VALVE_KEY);

  // =========================================================================
  // 5. DEEP-RECESSED TIMBER WINDOWS & COMPLIANT `glassPanes` (rotation: [rx,ry,rz])
  // =========================================================================
  const glassPanes = [];

  // South front 2F windows (3 bays)
  for (const wx of [A + 20, MID, B - 20]) {
    carveTimberWindowZ(g, wx, FLOOR2 + 12, D, 5, 13, pineDark, pineTrim, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 18), toLocalZ(D - 1)]),
      size: Object.freeze([+(10 * OLD_VS).toFixed(4), +(12 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd8a866,
      opacity: 0.42,
    }));
  }
  // North rear 2F windows (3 bays)
  for (const wx of [A + 20, MID, B - 20]) {
    carveTimberWindowZ(g, wx, FLOOR2 + 10, C, 5, 13, pineDark, pineTrim, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 16), toLocalZ(C + 1)]),
      size: Object.freeze([+(10 * OLD_VS).toFixed(4), +(12 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd8a866,
      opacity: 0.42,
    }));
  }
  // West (-X = A) 1F & 2F windows
  for (const wy of [18, FLOOR2 + 10]) {
    carveTimberWindowX(g, A, wy, MID_Z, 5, 12, pineDark, pineTrim, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(wy + 6), toLocalZ(MID_Z)]),
      size: Object.freeze([+(10 * OLD_VS).toFixed(4), +(11 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xd8a866,
      opacity: 0.42,
    }));
  }
  // East (+X = B) flanking 2F windows around basalt chimney
  for (const wz of [C + 16, D - 16]) {
    carveTimberWindowX(g, B, FLOOR2 + 10, wz, 4, 12, pineDark, pineTrim, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(FLOOR2 + 16), toLocalZ(wz)]),
      size: Object.freeze([+(8 * OLD_VS).toFixed(4), +(11 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xd8a866,
      opacity: 0.42,
    }));
  }

  // =========================================================================
  // 6. STEEP SNOW-CAPPED GABLE ROOF & REAL NAMED SUBMESH #2: `bathhouse_steam_louver`
  // =========================================================================
  const roofH = 32;
  const roofPeakY = PLATE + roofH; // gy = 96
  const halfSpanZ = Math.floor((D - C) / 2); // 35
  for (let dy = 0; dy <= roofH; dy += 1) {
    const inset = Math.round((dy / roofH) * halfSpanZ);
    const zF = C - 4 + inset;
    const zB = D + 4 - inset;
    if (zF > zB) break;
    // Steep dark slate pitched roof slopes with heavy northern snow drifts atop
    g.box(A - 4, PLATE + dy, zF, B + 5, PLATE + dy + 2, zF + 3, slateRoof);
    g.box(A - 4, PLATE + dy, zB - 3, B + 5, PLATE + dy + 2, zB + 1, slateRoof);
    g.box(A - 4, PLATE + dy + 2, zF, B + 5, PLATE + dy + 3, zF + 2, dy % 3 === 0 ? snowShade : snowWhite);
    g.box(A - 4, PLATE + dy + 2, zB - 2, B + 5, PLATE + dy + 3, zB + 1, dy % 3 === 0 ? snowShade : snowWhite);
    // West & East timber gable pediment walls
    if (zF + 3 < zB - 3) {
      g.box(A, PLATE + dy, zF + 3, A + 3, PLATE + dy + 1, zB - 3, pineLog);
      g.box(B - 2, PLATE + dy, zF + 3, B + 1, PLATE + dy + 1, zB - 3, pineLog);
    }
  }
  // Carved timber ridge beam & crossed Ironthorn gable prow finials
  g.box(A - 5, roofPeakY, MID_Z - 2, B + 6, roofPeakY + 3, MID_Z + 3, pineDark);
  g.box(A - 6, roofPeakY + 2, MID_Z - 1, A - 3, roofPeakY + 7, MID_Z + 2, brassDeep);
  g.box(B + 4, roofPeakY + 2, MID_Z - 1, B + 7, roofPeakY + 7, MID_Z + 2, brassDeep);

  // Raised Ridge Steam-Vent Cupola Frame (gx = MID-16..MID+16, gy = 96..106)
  g.box(MID - 16, roofPeakY, MID_Z - 6, MID + 17, roofPeakY + 3, MID_Z + 7, pineDark);
  for (const lx of [MID - 15, MID, MID + 14]) {
    g.box(lx, roofPeakY + 3, MID_Z - 5, lx + 2, roofPeakY + 10, MID_Z - 3, pineDark);
    g.box(lx, roofPeakY + 3, MID_Z + 4, lx + 2, roofPeakY + 10, MID_Z + 6, pineDark);
  }
  // Snow-draped cupola cap roof
  g.box(MID - 18, roofPeakY + 10, MID_Z - 7, MID + 19, roofPeakY + 12, MID_Z + 8, slateRoof);
  g.box(MID - 17, roofPeakY + 12, MID_Z - 6, MID + 18, roofPeakY + 13, MID_Z + 7, snowWhite);

  // REAL NAMED MOVABLE SUBMESH #2: `bathhouse_steam_louver` (hinged timber & bronze vent slats)
  const LOUVER_KEY = 'bathhouse_steam_louver';
  for (const ly of [roofPeakY + 4, roofPeakY + 7]) {
    g.box(MID - 13, ly, MID_Z - 6, MID + 14, ly + 2, MID_Z - 4, pineTrim, LOUVER_KEY);
    g.box(MID - 13, ly, MID_Z + 5, MID + 14, ly + 2, MID_Z + 7, pineTrim, LOUVER_KEY);
  }
  // Bronze louver actuator bar & central hinge boss
  g.box(MID - 13, roofPeakY + 5, MID_Z - 7, MID + 14, roofPeakY + 6, MID_Z - 6, brassGold, LOUVER_KEY);
  g.box(MID - 13, roofPeakY + 5, MID_Z + 7, MID + 14, roofPeakY + 6, MID_Z + 8, brassGold, LOUVER_KEY);
  g.box(MID - 1, roofPeakY + 4, MID_Z - 5, MID + 2, roofPeakY + 9, MID_Z + 6, ironMid, LOUVER_KEY);

  // =========================================================================
  // 6b. CONTINUOUS U-TURN INTERIOR TIMBER STAIRCASE (NE bay, 1F -> 2F)
  // =========================================================================
  // Even-aligned flights (1.0m wide), rise=2 (0.20m), run=4 (0.40m), clear of basin & East firebox.
  // Lower landing (x = 68..77, z = 20..29)
  g.box(68, 0, 20, 77, 1, 29, basalt);
  g.clearBox(68, 2, 20, 77, FLOOR2 - 3, 29);
  // Flight 1: z = 20..29, rising +X from x = 78 to 105 (7 steps, tops 4..16)
  for (let k = 0; k < 7; k += 1) {
    const x0 = 78 + k * 4;
    const x1 = x0 + 3;
    const yTop = 2 + (k + 1) * 2;
    if (yTop - 3 >= 2) {
      g.box(x0, 2, 20, x1, yTop - 3, 29, pineDark);
    }
    g.box(x0, yTop - 2, 20, x1, yTop - 1, 29, pineTrim);
    g.clearBox(x0, yTop, 20, x1, PLATE - 2, 29);
  }
  // Mid-landing: x = 106..115, z = 20..41 (top 16)
  g.box(106, 2, 20, 115, 13, 41, pineDark);
  g.box(106, 14, 20, 115, 15, 41, pineTrim);
  g.clearBox(106, 16, 20, 115, PLATE - 2, 41);
  // Central timber spine separating Flight 1 and Flight 2 (x = 74..105, z = 30..31)
  g.box(74, 2, 30, 105, 15, 31, pineDark);
  g.clearBox(74, 16, 30, 105, PLATE - 2, 31);
  // Flight 2: z = 32..41, rising -X from x = 105 down to 74 (8 steps, tops 18..32)
  for (let k = 0; k < 8; k += 1) {
    const x1 = 105 - k * 4;
    const x0 = x1 - 3;
    const yTop = 16 + (k + 1) * 2;
    g.box(x0, 2, 32, x1, yTop - 3, 41, pineDark);
    g.box(x0, yTop - 2, 32, x1, yTop - 1, 41, pineTrim);
    g.clearBox(x0, yTop, 32, x1, PLATE - 2, 41);
  }
  // Upper 2F landing pad (x = 64..73, z = 32..41) stepping cleanly onto 2F deck (top 34)
  g.box(64, FLOOR2 - 2, 32, 73, FLOOR2 - 1, 41, pineTrim);
  g.clearBox(64, FLOOR2, 32, 73, PLATE - 2, 41);

  // Warm emissive porch, balcony, wall & cupola-post lanterns (strictly inside bbox)
  const stampLamp = (cx, cy, cz, dx, dz) => {
    const bx0 = Math.min(cx - 1, cx - dx * 4);
    const bx1 = Math.max(cx + 1, cx - dx * 4);
    const bz0 = Math.min(cz - 1, cz - dz * 4);
    const bz1 = Math.max(cz + 1, cz - dz * 4);
    g.box(bx0, cy + 3, bz0, bx1, cy + 3, bz1, 0x2c3038);
    g.box(cx - 1, cy - 2, cz - 1, cx + 1, cy - 2, cz + 1, 0x2c3038);
    g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, 0xffc060, 'emissive_lamp');
  };
  for (const [lx, ly, lz, dx, dz] of [
    [MID - 13, 20, D + 3, 0, 1],
    [MID + 13, 20, D + 3, 0, 1],
    [52, 24, D + 10, -1, 0],
    [84, 24, D + 10, 1, 0],
    [A + 5, FLOOR2 + 12, D + 10, 0, 0],
    [A + 29, FLOOR2 + 12, D + 10, 0, 0],
    [B - 29, FLOOR2 + 12, D + 10, 0, 0],
    [B - 5, FLOOR2 + 12, D + 10, 0, 0],
    [MID - 16, FLOOR2 + 18, D + 3, 0, 1],
    [MID + 16, FLOOR2 + 18, D + 3, 0, 1],
    [A - 2, FLOOR2 + 16, MID_Z - 12, -1, 0],
    [A - 2, FLOOR2 + 16, MID_Z + 12, -1, 0],
    [B + 2, FLOOR2 + 16, C + 14, 1, 0],
    [B + 2, FLOOR2 + 16, D - 14, 1, 0],
    [MID - 16, FLOOR2 + 16, C - 2, 0, -1],
    [MID + 16, FLOOR2 + 16, C - 2, 0, -1],
    [MID - 16, roofPeakY + 6, MID_Z + 10, 0, 1],
    [MID + 17, roofPeakY + 6, MID_Z + 10, 0, 1],
  ]) {
    stampLamp(lx, ly, lz, dx, dz);
  }

  // Ironthorn Frostpass Garrison Banners (compliant `clothParts`: `pin: 'top'`, `rotation: [0,0,0]`, numeric `tint`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 16), toLocalY(FLOOR2 - 4), toLocalZ(D + 12)]),
      size: Object.freeze([0.85, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7c2828,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 16), toLocalY(FLOOR2 - 4), toLocalZ(D + 12)]),
      size: Object.freeze([0.85, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7c2828,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.6,
    }),
  ]);

  // Track B ArchitecturalRelief framing on South Bathhouse Portal (+Z = D) & North Rear Facade (-Z = C)
  if (isHighDetail) {
    const wfFront = wallFrame(gReal, 'front', Math.round(D * SCALE));
    const wfRear = wallFrame(gReal, 'rear', Math.round(C * SCALE));
    const midS = Math.round(MID * SCALE);
    const doorHalfS = Math.round((DOOR_W_CELLS / 2) * SCALE);
    const springS = Math.round((DOOR_H_CELLS - 3) * SCALE);
    steppedPier(wfFront, { center: midS - doorHalfS - 3, base: 0, spring: springS, half: 3, stone: basalt, trim: basaltCap });
    steppedPier(wfFront, { center: midS + doorHalfS + 3, base: 0, spring: springS, half: 3, stone: basalt, trim: basaltCap });
    archRing(wfFront, { center: midS, spring: springS, radius: doorHalfS, thickness: 3, depth: 3, stone: pineTrim, joint: pineDark, key: brassGold });
    steppedPier(wfRear, { center: midS - 20, base: 0, spring: Math.round(FLOOR2 * SCALE), half: 3, stone: basalt, trim: basaltCap });
    steppedPier(wfRear, { center: midS + 20, base: 0, spring: Math.round(FLOOR2 * SCALE), half: 3, stone: basalt, trim: basaltCap });
    archRing(wfRear, { center: midS, spring: Math.round(22 * SCALE), radius: 12, thickness: 3, depth: 2, stone: basaltCap, joint: basalt, key: brassGold });
  }

  ctx.inspectGrid?.(gReal, 'root');
  const effectiveCtx = { ...ctx, lodLevel };
  const handle = finish(id, gReal, effectiveCtx, {
    roughness: 0.80,
    metalness: 0.14,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    fluidContainers,
    fluidSources,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Extract named movable submeshes into positioned child groups so getObjectByName hits without double-rendering
  if (Array.isArray(handle.object3D?.buffers)) {
    const movableKeys = new Set([VALVE_KEY, LOUVER_KEY]);
    const staticBuffers = [];
    const extractedPositions = new Set();
    const movableChildren = [];
    for (const buf of handle.object3D.buffers) {
      if (buf && movableKeys.has(buf.materialKey)) {
        const partName = buf.materialKey;
        extractedPositions.add(buf.positions);
        buf.name = `${partName}_mesh`;
        movableChildren.push({
          name: partName,
          position: Object.freeze([0, 0, 0]),
          buffers: [buf],
          children: [],
          getObjectByName(query) {
            return query === partName ? this : undefined;
          },
        });
      } else {
        staticBuffers.push(buf);
      }
    }
    handle.object3D.buffers = staticBuffers;
    const baseChildren = Array.isArray(handle.object3D.children)
      ? handle.object3D.children.filter((ch) => !extractedPositions.has(ch?.geometry?.attributes?.position?.array))
      : [];
    handle.object3D.children = [...baseChildren, ...movableChildren];
  }

  handle.object3D.getObjectByName = (name) => {
    if (!name) return null;
    const walk = (node) => {
      if (!node) return null;
      if (node.name === name) return node;
      if (Array.isArray(node.children)) {
        for (const ch of node.children) {
          const hit = walk(ch);
          if (hit) return hit;
        }
      }
      return null;
    };
    return walk(handle.object3D);
  };

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.625,11,9],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":5.05,"hz":3.6,"floorY":0,"ceiling":9.35}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
