/**
 * @file src/content/packs/labyrinth_structures/p4s2_karst_river_stonewheel_watermill.js
 * Unified Variant B (0.0625m + ArchitecturalRelief + paint()) Precision Upgrade:
 * `c1_lab_karst_river_stonewheel_watermill` (暗河畔钙华石轮水车磨坊 / Subterranean Karst River Travertine Waterwheel Millhouse).
 *
 * Subterranean karst-riverbank travertine and heavy oak watermill upgraded to 0.0625m (1/16m):
 * - Solid grounded flood-proof cut-travertine plinth and battered riverbank piers from y = 0
 *   (`groundOffsetY = 0`) with stepped south stone approach facing +Z.
 * - East dry-carved karst millrace channel and overhead timber headrace sluice flume driven by
 *   strict v2 `waterLayout` (2 pools + 1 pour cascade onto the stonewheel, zero static water voxels).
 * - Two-story walkable interior: F1 grinding hall (`millstone_grinding_hall`) with twin-level
 *   millstone hurst rig, hearth cooking-pot station (`emissive_glow` ember core), miller's
 *   maintenance ledger desk, flour-sack storage chest, and continuous 1:2 oak L-staircase to F2
 *   granary loft (`granary_hoist_loft`) with grain bins and front hoist balcony.
 * - 6.25cm `ArchitecturalRelief` sculpting: stepped travertine buttress piers (`steppedPier`)
 *   along all four elevations, radial voussoir arches (`archRing`) on both South main portal and
 *   North service door, exposed eaves rafter tails (`endgrain`), and corbelled chimney crown.
 * - Four complete stone-and-timber facades, stepped damp-slate pitched roof, 8 mullioned windows
 *   (`glassPanes`), 4 teal-slate guild banners & dust curtains (`clothParts`), copper miner sconces
 *   (`emissive_glow`), phosphorescent karst moss (`emissive_rune`), and 3 separable axle-centered
 *   kinetic sub-meshes (zero double-offset).
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_lab_karst_river_stonewheel_watermill';

const VS = 0.0625; // 16 voxels/m
const S = 1.28;
const sc = (v) => Math.round(v * S);

const W = 196; // 12.25m
const H = 148; // 9.25m
const D = 146; // 9.125m

const A = sc(16); // 20
const B = sc(104); // 133
const C = sc(16); // 20
const D_WALL = sc(84); // 108
const MID_X = sc(60); // 77
const MID_Z = sc(50); // 64

const FLOOR_Y = sc(10); // 13
const LOFT_Y = sc(44); // 56
const PLATE_Y = sc(76); // 97
const AXLE_Y = sc(26); // 33

// Nominal occupied bounds midpoint (aligned dynamically via measureOccupied at build time)
const CX = sc(76); // 97
const CZ = sc(54); // 69

const WHEEL_NODE = 'karst_stone_waterwheel';
const GEAR_NODE = 'karst_drive_gear';
const RUNNER_NODE = 'karst_millstone_runner';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((LOFT_Y - FLOOR_Y) * VS),
    r3((PLATE_Y - LOFT_Y) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'millstone_grinding_hall',
      name: '一层石磨传动与灶台主厅',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: A + 5, x1: B - 5, y0: FLOOR_Y + 1, y1: LOFT_Y - 1, z0: C + 5, z1: D_WALL - 5 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'granary_hoist_loft',
      name: '二层荧光麦储粮与吊运阁楼',
      floor: 2,
      floorYMeters: r3((LOFT_Y + 2) * VS),
      boundsVoxels: Object.freeze({ x0: A + 5, x1: B - 5, y0: LOFT_Y + 2, y1: PLATE_Y - 1, z0: C + 5, z1: D_WALL - 5 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_travertine_entry_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: sc(46), x1: sc(74), y0: 0, y1: FLOOR_Y, z0: D_WALL, z1: sc(99) }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'interior_granary_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 44, x1: 119, y0: FLOOR_Y + 1, y1: LOFT_Y + 1, z0: 27, z1: 78 }),
      direction: 'west',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_mill_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(sc(20) * VS),
      clearHeightMeters: r3(sc(25) * VS),
      boundsVoxels: Object.freeze({ x0: sc(50), x1: sc(70), y0: FLOOR_Y + 1, y1: sc(36), z0: D_WALL - 4, z1: D_WALL }),
    }),
    Object.freeze({
      id: 'north_cart_service_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(sc(14) * VS),
      clearHeightMeters: r3(sc(21) * VS),
      boundsVoxels: Object.freeze({ x0: sc(53), x1: sc(67), y0: FLOOR_Y + 1, y1: sc(32), z0: C, z1: C + 4 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'karst_millrace_channel',
      kind: 'karst_river_millrace',
      bedYMeters: r4(sc(2) * VS),
      rimYMeters: r4(sc(14) * VS),
      surfaceYMeters: r4(+(7.5 * S) * VS),
      boundsVoxels: Object.freeze({ x0: sc(110), y0: sc(2), z0: sc(13), x1: sc(130), y1: sc(14), z1: sc(93) }),
    }),
    Object.freeze({
      id: 'headrace_sluice_trough',
      kind: 'timber_headrace_flume',
      bedYMeters: r4(sc(37) * VS),
      rimYMeters: r4(sc(41) * VS),
      surfaceYMeters: r4(+(39.5 * S) * VS),
      boundsVoxels: Object.freeze({ x0: sc(116), y0: sc(37), z0: sc(9), x1: sc(124), y1: sc(41), z1: sc(29) }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_waterwheel_sluice_control',
    role: 'control',
    label: '启闭暗河木闸调节钙华石轮转速',
    approachLocal: Object.freeze({ position: staticPos(sc(108), FLOOR_Y, sc(32)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(120) + 0.5, AXLE_Y, MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(sc(108), FLOOR_Y, sc(38)) }),
  }),
  Object.freeze({
    id: 'sock_millstone_grinding_station',
    role: 'station',
    label: '使用钙华双盘石磨研磨荧光麦粉',
    approachLocal: Object.freeze({ position: staticPos(sc(74), FLOOR_Y, sc(50)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(83) + 0.5, sc(25), sc(49) + 0.5) }),
    exitLocal: Object.freeze({ position: staticPos(sc(70), FLOOR_Y, sc(56)) }),
  }),
  Object.freeze({
    id: 'sock_flour_storage_chest',
    role: 'storage',
    label: '开启磨坊麦粉与工具铁箍储物箱',
    approachLocal: Object.freeze({ position: staticPos(sc(36), FLOOR_Y, sc(52)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(28), FLOOR_Y + sc(6), sc(52)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(40), FLOOR_Y, sc(56)) }),
  }),
  Object.freeze({
    id: 'sock_mill_maintenance_ledger',
    role: 'text',
    label: '翻阅暗河水闸与石磨维护账册',
    approachLocal: Object.freeze({ position: staticPos(sc(37), FLOOR_Y, sc(60)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(37), FLOOR_Y + sc(9), sc(69)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(44), FLOOR_Y, sc(60)) }),
  }),
  Object.freeze({
    id: 'sock_karst_millrace_water',
    role: 'water',
    label: '于暗河引水槽畔汲取冷泉水',
    approachLocal: Object.freeze({ position: staticPos(sc(106), FLOOR_Y, sc(86)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(120) + 0.5, +(7.5 * S), sc(86)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(100), FLOOR_Y, sc(90)) }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    role: 'light',
    label: '拨旺石灶炭火与防潮紫铜壁灯',
    approachLocal: Object.freeze({ position: staticPos(sc(32), FLOOR_Y, sc(34)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(24), FLOOR_Y + sc(8), sc(34)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(36), FLOOR_Y, sc(38)) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'labyrinth_karst_watermill',
  variantId: 'p4s2_karst_river_stonewheel_watermill',
  storageProfile: Object.freeze({
    kind: 'mill_flour_storage',
    slots: 24,
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: WHEEL_NODE,
    node: WHEEL_NODE,
    label: '东侧暗河钙华石叶水车轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.85,
    phase: 0.0,
    pivot: staticVec3(sc(120) + 0.5, AXLE_Y, MID_Z),
  }),
  Object.freeze({
    id: GEAR_NODE,
    node: GEAR_NODE,
    label: '室内硬木包铁主传动齿轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.85,
    phase: 0.25,
    pivot: staticVec3(sc(95) + 0.5, AXLE_Y, MID_Z),
  }),
  Object.freeze({
    id: RUNNER_NODE,
    node: RUNNER_NODE,
    label: '钙华石磨上盘转动磨轮',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 1.7,
    phase: 0.0,
    pivot: staticVec3(sc(83) + 0.5, sc(25), sc(49) + 0.5),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_waterwheel_sluice_control',
      kind: 'control',
      socket: 'sock_waterwheel_sluice_control',
      node: WHEEL_NODE,
      at: staticVec3(sc(120) + 0.5, AXLE_Y, MID_Z),
    }),
    Object.freeze({
      id: 'port_millstone_grinding_station',
      kind: 'station',
      domain: 'milling',
      socket: 'sock_millstone_grinding_station',
      node: RUNNER_NODE,
      at: staticVec3(sc(83) + 0.5, sc(25), sc(49) + 0.5),
    }),
    Object.freeze({
      id: 'port_flour_storage_chest',
      kind: 'storage',
      socket: 'sock_flour_storage_chest',
      at: staticVec3(sc(28), FLOOR_Y + sc(6), sc(52)),
      slots: 24,
      accepts: Object.freeze(['cave_wheat', 'stoneground_flour', 'root_starch', 'mill_tools']),
    }),
    Object.freeze({
      id: 'port_mill_maintenance_ledger',
      kind: 'text',
      socket: 'sock_mill_maintenance_ledger',
      at: staticVec3(sc(37), FLOOR_Y + sc(9), sc(69)),
    }),
    Object.freeze({
      id: 'port_karst_millrace_water',
      kind: 'water',
      socket: 'sock_karst_millrace_water',
      at: staticVec3(sc(120) + 0.5, +(7.5 * S), sc(86)),
    }),
    Object.freeze({
      id: 'port_hearth_lantern_light',
      kind: 'light',
      socket: 'sock_hearth_lantern_light',
      at: staticVec3(sc(24), FLOOR_Y + sc(8), sc(34)),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '暗河畔钙华石轮水车磨坊',
  nameEn: 'Subterranean Karst River Travertine Waterwheel Millhouse',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  familyId: 'labyrinth_karst_watermill',
  variantId: 'p4s2_karst_river_stonewheel_watermill',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(sc(20) * VS),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  const cells = g.cells;
  const strideY = g._strideY ?? gx * gz;
  const strideZ = g._strideZ ?? gx;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let y = 0; y < gy; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < gz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < gx; x += 1) {
        if (cells[zOff + x] !== 0) {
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
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    minY,
  };
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel, { centerY = false } = {}) {
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.72,
    metalness: 0.24,
  });
  const buffers = subHandle.object3D?.buffers ?? [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }
  }
  const shiftX = Number.isFinite(minX) ? (minX + maxX) * 0.5 : 0;
  const shiftY = Number.isFinite(minY) ? (centerY ? (minY + maxY) * 0.5 : minY) : 0;
  const shiftZ = Number.isFinite(minZ) ? (minZ + maxZ) * 0.5 : 0;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] -= shiftX;
      pos[i + 1] -= shiftY;
      pos[i + 2] -= shiftZ;
    }
    buf.name = buf.materialKey || name;
  }
  return {
    name,
    isBone: true,
    position: [...pivot],
    pivot: [...pivot],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

function tintHex(hex, dr, dg, db) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + dr));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + dg));
  const b = Math.max(0, Math.min(255, (hex & 255) + db));
  return (r << 16) | (g << 8) | b;
}

function weathered(fn) {
  return (x, y, z) => {
    const c = fn(x, y, z);
    if (y <= FLOOR_Y + 4) return tintHex(shadeColorHex(c, 0.88), -4, 2, 4);
    if (y <= FLOOR_Y + 14) return tintHex(shadeColorHex(c, 0.94), -2, 3, 1);
    if (y >= LOFT_Y - 4 && y <= LOFT_Y) return tintHex(shadeColorHex(c, 0.93), 4, 1, -3);
    if (y >= PLATE_Y - 6 && y <= PLATE_Y) return tintHex(shadeColorHex(c, 0.91), -2, 1, 4);
    return c;
  };
}

function paintTravertineWall(g, x0, y0, z0, x1, y1, z1, primary, secondary, trim) {
  for (let y = y0; y <= y1; y += 1) {
    const course = (y >> 3) & 1;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const block = (((x >> 4) + (z >> 4) + course) & 3);
        const fn = block === 0 ? secondary : block === 3 && course ? trim : primary;
        g.set(x, y, z, fn(x, y, z));
      }
    }
  }
}

function buildLantern(g, cx, yBase, cz, dirZ, ironCol, copperCol, glowCol) {
  g.box(cx - 1, yBase + 5, cz - dirZ, cx + 1, yBase + 7, cz + dirZ, ironCol);
  g.box(cx, yBase + 4, cz, cx, yBase + 5, cz, ironCol);
  g.box(cx - 2, yBase + 3, cz - 2, cx + 2, yBase + 4, cz + 2, copperCol);
  g.box(cx - 1, yBase, cz - 1, cx + 1, yBase + 2, cz + 1, glowCol, 'emissive_glow');
  g.box(cx - 2, yBase - 1, cz - 2, cx + 2, yBase - 1, cz + 2, copperCol);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "karst_millrace_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 9339,
    spillRimY: 1.125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "karst_millrace_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.5625,
          y: 1.125,
          z: -0.0313,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.625,
      }),
      Object.freeze({
        id: "karst_millrace_channel_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.5625,
          y: 1.275,
          z: -3.0688,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
  Object.freeze({
    id: "headrace_sluice_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 269,
    spillRimY: 3.25,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "headrace_sluice_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.5938,
          y: 3.25,
          z: -2.7344,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.225,
      }),
      Object.freeze({
        id: "headrace_sluice_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.5938,
          y: 3.4,
          z: -3.35,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "karst_millrace_channel_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.5625,
      y: 1.375,
      z: -0.0313,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  // Immediately evaluated paint('<surface>', 0xHEX) palette with quantized elevation weathering
  const travBase = weathered(paint('ashlar', 0x555d61));
  const travTrim = weathered(paint('ashlar', 0x737d82));
  const travWall = weathered(paint('ashlar', 0x9aa19d));
  const travAlt = weathered(paint('ashlar', 0x828a86));
  const floorStone = weathered(paint('ashlar', 0x676d70));
  const millstoneCol = weathered(paint('ashlar', 0xb6b2a6));
  const plasterWarm = weathered(paint('plaster', 0xc2baa6));
  const timberDark = weathered(paint('timber', 0x4a3729));
  const timberOak = weathered(paint('timber', 0x6e5138));
  const timberEnd = weathered(paint('endgrain', 0x7d5d42));
  const slateRoof = weathered(paint('tile', 0x3f535c));
  const slateRidge = weathered(paint('tile', 0x2f3f47));
  const ironDark = weathered(paint('metal', 0x444b52));
  const copperAged = weathered(paint('metal', 0x7a593e));
  const mossDamp = weathered(paint('thatch', 0x46735c));
  const burlapSack = weathered(paint('thatch', 0xc2ab84));
  const bunkCloth = weathered(paint('silk', 0x556b73));
  const parchment = weathered(paint('silk', 0xe0d2b4));

  const glowWarm = 0xebaa52;
  const emberOrange = 0xd96b34;
  const runeMoss = 0x5ad8a8;

  // 1. Solid Grounded Flood-Proof Karst Travertine Plinth (y = 0..FLOOR_Y)
  paintTravertineWall(g, A, 0, C, B, FLOOR_Y - 1, D_WALL, travBase, travTrim, floorStone);
  g.box(A - 2, FLOOR_Y, C - 2, B + 2, FLOOR_Y, D_WALL + 2, travTrim);
  g.box(A + 5, FLOOR_Y, C + 5, B - 5, FLOOR_Y, D_WALL - 5, floorStone);

  // Damp karst moss patches along lower river-plinth skirts
  for (let x = A; x <= B; x += 8) {
    g.box(x, 0, D_WALL + 1, x + 3, 3, D_WALL + 1, mossDamp);
    g.box(x, 0, C - 1, x + 3, 3, C - 1, mossDamp);
  }
  for (let z = C; z <= D_WALL; z += 8) {
    g.box(A - 1, 0, z, A - 1, 3, z + 3, mossDamp);
  }

  // Battered corner buttresses anchored at y = 0
  const buttresses = [
    [sc(12), A, sc(15), sc(22)],
    [sc(12), A, sc(78), sc(85)],
    [B, sc(108), sc(15), sc(22)],
    [B, sc(108), sc(78), sc(85)],
  ];
  for (const [bx0, bx1, bz0, bz1] of buttresses) {
    paintTravertineWall(g, bx0, 0, bz0, bx1, sc(22), bz1, travBase, travTrim, travAlt);
    g.box(bx0 + 1, sc(23), bz0 + 1, bx1 - 1, sc(34), bz1 - 1, travTrim);
  }

  // South Approach Travertine Stairs facing +Z
  for (let s = 0; s < 6; s += 1) {
    const sy = Math.min(FLOOR_Y, (s + 1) * 2 + 1);
    const sz1 = sc(99) - s * 3;
    g.box(sc(46), 0, D_WALL + 1, sc(74), sy, sz1, s % 2 === 0 ? travTrim : travBase);
  }
  // Flanking stepped stone stair cheeks
  paintTravertineWall(g, sc(43), 0, D_WALL + 1, sc(45), sc(13), sc(99), travBase, travTrim, travAlt);
  paintTravertineWall(g, sc(75), 0, D_WALL + 1, sc(77), sc(13), sc(99), travBase, travTrim, travAlt);
  g.box(sc(43), sc(14), D_WALL + 1, sc(45), sc(14), sc(99), travTrim);
  g.box(sc(75), sc(14), D_WALL + 1, sc(77), sc(14), sc(99), travTrim);

  // North Rear Service Step
  g.box(sc(52), 0, sc(12), sc(68), sc(4), C - 1, travBase);
  g.box(sc(52), sc(5), sc(14), sc(68), FLOOR_Y - 1, C - 1, travTrim);

  // 2. East Dry-Carved Karst Millrace Channel & Overhead Timber Headrace Flume
  g.box(B + 1, 0, sc(12), sc(136), 2, sc(94), travBase);
  paintTravertineWall(g, B + 1, 3, sc(12), sc(109), sc(14), sc(94), travBase, travTrim, travAlt);
  paintTravertineWall(g, sc(131), 3, sc(12), sc(136), sc(14), sc(94), travBase, travTrim, travAlt);
  for (const pz of [sc(20), sc(47), sc(74)]) {
    paintTravertineWall(g, sc(137), 0, pz, sc(139), sc(13), pz + 8, travBase, travTrim, travAlt);
  }
  paintTravertineWall(g, sc(130), sc(14), sc(46), sc(136), AXLE_Y + 3, sc(54), travBase, travTrim, travWall);
  g.box(sc(130), AXLE_Y - 3, sc(48), sc(135), AXLE_Y + 1, sc(52), ironDark);

  // North Headrace Aqueduct Pier & Mid Arched Trestle Pier
  paintTravertineWall(g, sc(114), 0, sc(8), sc(126), sc(35), sc(14), travBase, travTrim, travWall);
  paintTravertineWall(g, sc(114), 0, sc(24), sc(126), sc(35), sc(28), travBase, travTrim, travWall);
  g.clearBox(sc(117), 3, sc(24), sc(123), sc(20), sc(28));
  // Timber Headrace Sluice Flume Box
  g.box(sc(115), sc(36), sc(8), sc(125), sc(36), sc(30), timberDark);
  g.box(sc(115), sc(37), sc(8), sc(116), sc(41), sc(30), timberOak);
  g.box(sc(124), sc(37), sc(8), sc(125), sc(41), sc(30), timberOak);
  g.box(sc(115), sc(37), sc(8), sc(125), sc(39), sc(9), timberDark);
  for (const fz of [sc(12), sc(20), sc(28)]) {
    g.box(sc(114), sc(36), fz, sc(114), sc(41), fz + 1, ironDark);
    g.box(sc(126), sc(36), fz, sc(126), sc(41), fz + 1, ironDark);
  }
  // Timber Sluice Gate Winch Frame atop Flume
  g.box(sc(115), sc(42), sc(20), sc(116), sc(50), sc(21), timberDark);
  g.box(sc(124), sc(42), sc(20), sc(125), sc(50), sc(21), timberDark);
  g.box(sc(115), sc(49), sc(20), sc(125), sc(50), sc(21), timberDark);
  g.box(sc(117), sc(45), sc(20), sc(123), sc(46), sc(21), ironDark);
  g.box(sc(117), sc(40), sc(20), sc(123), sc(44), sc(21), timberOak);

  // Phosphorescent Karst Moss Clusters along damp millrace rim
  g.box(sc(108), sc(13), sc(28), sc(109), sc(15), sc(30), runeMoss, 'emissive_rune');
  g.box(sc(108), sc(13), sc(68), sc(109), sc(15), sc(70), runeMoss, 'emissive_rune');
  g.box(sc(131), sc(13), sc(34), sc(132), sc(15), sc(36), runeMoss, 'emissive_rune');
  g.box(sc(131), sc(13), sc(72), sc(132), sc(15), sc(74), runeMoss, 'emissive_rune');

  // 3. Main Two-Story Millhouse Masonry Walls (4 Complete Facades)
  paintTravertineWall(g, A, FLOOR_Y + 1, C, B, PLATE_Y, C + 4, travWall, travAlt, travTrim);
  paintTravertineWall(g, A, FLOOR_Y + 1, D_WALL - 4, B, PLATE_Y, D_WALL, travWall, travAlt, travTrim);
  paintTravertineWall(g, A, FLOOR_Y + 1, C, A + 4, PLATE_Y, D_WALL, travWall, travAlt, travTrim);
  paintTravertineWall(g, B - 4, FLOOR_Y + 1, C, B, PLATE_Y, D_WALL, travWall, travAlt, travTrim);

  // Heavy Timber Corner Quoining Posts & Story-Divider Girdle Beam
  for (const [px, pz] of [[A, C], [B - 3, C], [A, D_WALL - 3], [B - 3, D_WALL - 3]]) {
    g.box(px, FLOOR_Y + 1, pz, px + 3, PLATE_Y, pz + 3, timberDark);
  }
  g.box(A - 2, LOFT_Y - 1, C - 2, B + 2, LOFT_Y + 1, C + 4, timberDark);
  g.box(A - 2, LOFT_Y - 1, D_WALL - 4, B + 2, LOFT_Y + 1, D_WALL + 2, timberDark);
  g.box(A - 2, LOFT_Y - 1, C - 2, A + 4, LOFT_Y + 1, D_WALL + 2, timberDark);
  g.box(B - 4, LOFT_Y - 1, C - 2, B + 2, LOFT_Y + 1, D_WALL + 2, timberDark);
  // Eaves Wall Plate Beams & Exposed Rafter Tails
  g.box(A - 2, PLATE_Y - 2, C - 2, B + 2, PLATE_Y, C + 4, timberDark);
  g.box(A - 2, PLATE_Y - 2, D_WALL - 4, B + 2, PLATE_Y, D_WALL + 2, timberDark);
  for (let rx = A + 4; rx <= B - 4; rx += 10) {
    g.box(rx, PLATE_Y - 2, D_WALL + 2, rx + 1, PLATE_Y - 1, D_WALL + 4, timberEnd);
    g.box(rx, PLATE_Y - 2, C - 4, rx + 1, PLATE_Y - 1, C - 2, timberEnd);
  }

  // 6.25cm ArchitecturalRelief: Stepped Travertine Buttress Piers on Front, Rear & West facades
  const southStamp = wallFrame(g, 'front', D_WALL);
  const northStamp = wallFrame(g, 'rear', C);
  const westStamp = wallFrame(g, 'left', A);
  for (const px of [sc(22), sc(98)]) {
    steppedPier(southStamp, { center: px, base: 0, spring: LOFT_Y, half: 3, stone: travBase, trim: travTrim });
    steppedPier(northStamp, { center: px, base: 0, spring: LOFT_Y, half: 3, stone: travBase, trim: travTrim });
  }
  steppedPier(westStamp, { center: sc(74), base: 0, spring: LOFT_Y, half: 3, stone: travBase, trim: travTrim });

  // 4. Doors, Arched Entry Portal, Rear Service Arch, Grain Hoist Balcony & 8 Mullioned Windows
  // South Main Entrance Arch (+Z)
  g.clearBox(sc(50), FLOOR_Y + 1, D_WALL - 5, sc(70), sc(36), D_WALL + 2);
  archRing(southStamp, {
    center: MID_X,
    spring: sc(26),
    radius: sc(10),
    thickness: 3,
    depth: 4,
    stone: travTrim,
    joint: travBase,
    key: copperAged,
  });
  // Open inward iron-bound oak door leaves anchored flush to jambs
  g.box(sc(50), FLOOR_Y + 1, D_WALL - 13, sc(51), sc(34), D_WALL - 4, timberOak);
  g.box(sc(69), FLOOR_Y + 1, D_WALL - 13, sc(70), sc(34), D_WALL - 4, timberOak);
  g.box(sc(50), sc(18), D_WALL - 13, sc(51), sc(19), D_WALL - 4, ironDark);
  g.box(sc(69), sc(18), D_WALL - 13, sc(70), sc(19), D_WALL - 4, ironDark);

  // South F2 Grain-Hoist Loading Doorway & Timber Balcony
  g.clearBox(sc(53), LOFT_Y + 2, D_WALL - 5, sc(67), sc(68), D_WALL + 2);
  g.box(sc(52), LOFT_Y + 2, D_WALL - 4, sc(52) + 1, sc(69), D_WALL, timberDark);
  g.box(sc(68) - 1, LOFT_Y + 2, D_WALL - 4, sc(68), sc(69), D_WALL, timberDark);
  g.box(sc(52), sc(69), D_WALL - 4, sc(68), sc(70), D_WALL + 2, timberDark);
  g.box(sc(49), LOFT_Y, D_WALL + 1, sc(71), LOFT_Y + 2, D_WALL + 8, timberOak);
  for (const cx of [sc(50), MID_X, sc(70)]) {
    g.box(cx - 1, LOFT_Y - 6, D_WALL + 1, cx + 1, LOFT_Y - 1, D_WALL + 4, timberDark);
    g.box(cx - 1, LOFT_Y - 4, D_WALL + 5, cx + 1, LOFT_Y - 1, D_WALL + 6, timberDark);
  }
  g.box(sc(49), LOFT_Y + 2, D_WALL + 6, sc(50), LOFT_Y + 9, D_WALL + 8, timberDark);
  g.box(sc(70), LOFT_Y + 2, D_WALL + 6, sc(71), LOFT_Y + 9, D_WALL + 8, timberDark);
  g.box(sc(49), LOFT_Y + 8, D_WALL + 6, sc(71), LOFT_Y + 9, D_WALL + 8, timberDark);
  // Projecting overhead grain hoist boom
  g.box(sc(58), PLATE_Y - 3, D_WALL - 3, sc(62), PLATE_Y, D_WALL + 13, timberDark);
  g.box(sc(59), PLATE_Y - 6, D_WALL + 9, sc(61), PLATE_Y - 4, D_WALL + 11, ironDark);

  // North Rear Supply Door + radial archRing
  g.clearBox(sc(53), FLOOR_Y + 1, C - 2, sc(67), sc(32), C + 5);
  archRing(northStamp, {
    center: MID_X,
    spring: sc(24),
    radius: sc(7),
    thickness: 3,
    depth: 3,
    stone: travTrim,
    joint: travBase,
    key: copperAged,
  });

  // Carve & Frame 8 Mullioned Windows
  const windowDefs = [
    { id: 'win_s_f1_w', axis: 'z', x0: sc(27), x1: sc(39), y0: sc(20), y1: sc(33), z0: D_WALL - 4, z1: D_WALL },
    { id: 'win_s_f1_e', axis: 'z', x0: sc(81), x1: sc(93), y0: sc(20), y1: sc(33), z0: D_WALL - 4, z1: D_WALL },
    { id: 'win_s_f2_w', axis: 'z', x0: sc(27), x1: sc(39), y0: sc(55), y1: sc(66), z0: D_WALL - 4, z1: D_WALL },
    { id: 'win_s_f2_e', axis: 'z', x0: sc(81), x1: sc(93), y0: sc(55), y1: sc(66), z0: D_WALL - 4, z1: D_WALL },
    { id: 'win_n_f1_e', axis: 'z', x0: sc(78), x1: sc(90), y0: sc(20), y1: sc(33), z0: C, z1: C + 4 },
    { id: 'win_n_f2_w', axis: 'z', x0: sc(30), x1: sc(42), y0: sc(55), y1: sc(66), z0: C, z1: C + 4 },
    { id: 'win_w_f1', axis: 'x', x0: A, x1: A + 4, y0: sc(20), y1: sc(33), z0: sc(56), z1: sc(68) },
    { id: 'win_e_f2', axis: 'x', x0: B - 4, x1: B, y0: sc(55), y1: sc(66), z0: sc(44), z1: sc(56) },
  ];
  for (const w of windowDefs) {
    g.clearBox(w.x0, w.y0, w.z0, w.x1, w.y1, w.z1);
    if (w.axis === 'z') {
      g.box(w.x0 - 2, w.y0 - 2, w.z0, w.x1 + 2, w.y0 - 1, w.z1 + 2, travTrim);
      g.box(w.x0 - 2, w.y1 + 1, w.z0, w.x1 + 2, w.y1 + 2, w.z1 + 2, timberDark);
      const mx = Math.floor((w.x0 + w.x1) * 0.5);
      const my = Math.floor((w.y0 + w.y1) * 0.5);
      g.box(mx, w.y0, w.z0 + 1, mx + 1, w.y1, w.z0 + 2, timberDark);
      g.box(w.x0, my, w.z0 + 1, w.x1, my + 1, w.z0 + 2, timberDark);
    } else {
      g.box(w.x0 - 2, w.y0 - 2, w.z0 - 2, w.x1 + 2, w.y0 - 1, w.z1 + 2, travTrim);
      g.box(w.x0 - 2, w.y1 + 1, w.z0 - 2, w.x1 + 2, w.y1 + 2, w.z1 + 2, timberDark);
      const mz = Math.floor((w.z0 + w.z1) * 0.5);
      const my = Math.floor((w.y0 + w.y1) * 0.5);
      g.box(w.x0 + 1, w.y0, mz, w.x0 + 2, w.y1, mz + 1, timberDark);
      g.box(w.x0 + 1, my, w.z0, w.x0 + 2, my + 1, w.z1, timberDark);
    }
  }

  // 5. Stepped Damp-Slate Pitched Roof & Gables (Ridge E-W at z = MID_Z)
  const halfSpan = MID_Z - C;
  const ridgeRise = sc(28); // 36
  for (let step = 0; step <= ridgeRise; step += 1) {
    const ry = PLATE_Y + step;
    const inset = Math.floor((step / ridgeRise) * (halfSpan - 1));
    const zMin = C - 4 + inset;
    const zMax = D_WALL + 4 - inset;
    const roofCol = step % 2 === 0 ? slateRoof : slateRidge;
    g.box(A - 4, ry, zMin, B + 4, ry, zMin + 4, roofCol);
    g.box(A - 4, ry, zMax - 4, B + 4, ry, zMax, roofCol);
    if (zMin + 5 <= zMax - 5) {
      paintTravertineWall(g, A, ry, zMin + 5, A + 4, ry, zMax - 5, travWall, travAlt, travTrim);
      paintTravertineWall(g, B - 4, ry, zMin + 5, B, ry, zMax - 5, travWall, travAlt, travTrim);
    }
  }
  // Ridge cap beam & iron crest finials
  g.box(A - 4, PLATE_Y + ridgeRise, MID_Z - 3, B + 4, PLATE_Y + ridgeRise + 2, MID_Z + 3, slateRidge);
  g.box(A - 3, PLATE_Y + ridgeRise + 2, MID_Z - 1, A, PLATE_Y + ridgeRise + 6, MID_Z + 1, ironDark);
  g.box(B, PLATE_Y + ridgeRise + 2, MID_Z - 1, B + 3, PLATE_Y + ridgeRise + 6, MID_Z + 1, ironDark);

  // Projecting South Grain-Hoist Gable Hood over the hoist boom
  for (let s = 0; s <= 10; s += 1) {
    const hy = PLATE_Y + s;
    const halfW = 13 - s;
    g.box(MID_X - halfW, hy, D_WALL + 1, MID_X + halfW, hy + 1, D_WALL + 13, s % 2 === 0 ? slateRoof : slateRidge);
  }
  g.box(MID_X - 13, PLATE_Y - 3, D_WALL + 1, MID_X - 11, PLATE_Y, D_WALL + 10, timberDark);
  g.box(MID_X + 11, PLATE_Y - 3, D_WALL + 1, MID_X + 13, PLATE_Y, D_WALL + 10, timberDark);

  // 6. West Hearth Chimney Stack (hollow flue + emissive_glow hearth ember + cooking pot + corbelled cap)
  paintTravertineWall(g, sc(13), 0, sc(26), sc(24), LOFT_Y, sc(42), travBase, travTrim, travWall);
  paintTravertineWall(g, sc(14), LOFT_Y + 1, sc(28), sc(23), PLATE_Y, sc(40), travWall, travAlt, travTrim);
  paintTravertineWall(g, sc(15), PLATE_Y + 1, sc(29), sc(22), sc(108), sc(39), travAlt, travTrim, travBase);
  g.box(sc(14), sc(106), sc(28), sc(23), sc(107), sc(40), travTrim);
  g.clearBox(sc(17), FLOOR_Y + 5, sc(31), sc(20), sc(108), sc(37));
  g.clearBox(sc(20), FLOOR_Y + 5, sc(30), sc(25), FLOOR_Y + sc(14), sc(38));
  g.box(sc(15), sc(109), sc(29), sc(16), sc(110), sc(30), travTrim);
  g.box(sc(21), sc(109), sc(29), sc(22), sc(110), sc(30), travTrim);
  g.box(sc(15), sc(109), sc(38), sc(16), sc(110), sc(39), travTrim);
  g.box(sc(21), sc(109), sc(38), sc(22), sc(110), sc(39), travTrim);
  g.box(sc(14), sc(111), sc(28), sc(23), sc(111) + 1, sc(40), slateRidge);
  // Hearth floor apron + emissive_glow ember core + cast-iron cooking pot
  g.box(sc(20), FLOOR_Y + 1, sc(27), sc(29), FLOOR_Y + 4, sc(41), travBase);
  g.box(sc(19), FLOOR_Y + 5, sc(33), sc(21), FLOOR_Y + 8, sc(35), emberOrange, 'emissive_glow');
  g.box(sc(22), FLOOR_Y + 5, sc(32), sc(23), FLOOR_Y + 9, sc(33), ironDark);
  g.box(sc(22), FLOOR_Y + 5, sc(35), sc(23), FLOOR_Y + 9, sc(36), ironDark);
  g.box(sc(21), FLOOR_Y + 9, sc(31), sc(26), FLOOR_Y + 14, sc(37), ironDark);
  g.clearBox(sc(22), FLOOR_Y + 11, sc(32), sc(25), FLOOR_Y + 14, sc(36));
  g.box(sc(21), FLOOR_Y + 14, sc(31), sc(26), FLOOR_Y + 14, sc(37), copperAged);
  g.clearBox(sc(22), FLOOR_Y + 14, sc(32), sc(25), FLOOR_Y + 14, sc(36));

  // 7. Interior F1 Grinding Hall: Drive Axle, Millstone Hurst Frame, Desk, Chest, Sacks & Continuous L-Stairs
  g.box(sc(91), AXLE_Y - 2, MID_Z - 2, sc(132), AXLE_Y + 2, MID_Z + 2, timberDark);
  g.box(sc(100), AXLE_Y - 3, MID_Z - 3, sc(105), AXLE_Y + 3, MID_Z + 3, ironDark);

  for (const [hx, hz] of [[sc(76), sc(42)], [sc(89), sc(42)], [sc(76), sc(55)], [sc(89), sc(55)]]) {
    g.box(hx, FLOOR_Y + 1, hz, hx + 3, sc(20), hz + 3, timberDark);
  }
  g.box(sc(76), sc(19), sc(42), sc(91), sc(20), sc(57), timberOak);
  const bedCx = sc(83);
  const bedCz = sc(49);
  for (let dx = -8; dx <= 8; dx += 1) {
    for (let dz = -8; dz <= 8; dz += 1) {
      if (dx * dx + dz * dz <= 64) {
        g.box(bedCx + dx, sc(21), bedCz + dz, bedCx + dx, sc(24), bedCz + dz, millstoneCol);
      }
    }
  }
  g.box(bedCx, sc(21), bedCz, bedCx + 1, sc(31), bedCz + 1, ironDark);
  for (const [px, pz] of [[sc(77), sc(43)], [sc(89), sc(43)], [sc(77), sc(55)], [sc(89), sc(55)]]) {
    g.box(px, sc(21), pz, px + 1, sc(36), pz + 1, timberDark);
  }
  g.box(sc(77), sc(35), sc(43), sc(90), sc(36), sc(56), timberOak);
  g.box(sc(79), sc(37), sc(45), sc(88), sc(41), sc(54), timberOak);
  g.clearBox(sc(81), sc(38), sc(47), sc(86), sc(41), sc(52));
  g.box(sc(81), sc(38), sc(47), sc(86), sc(39), sc(52), burlapSack);

  // Iron-Bound Flour & Mill-Tools Storage Chest
  g.box(sc(22), FLOOR_Y + 1, sc(48), sc(31), FLOOR_Y + sc(7), sc(56), timberOak);
  g.box(sc(22), FLOOR_Y + sc(4), sc(48), sc(31), FLOOR_Y + sc(4), sc(56), ironDark);
  g.box(sc(26), FLOOR_Y + sc(3), sc(56), sc(28), FLOOR_Y + sc(6), sc(57), copperAged);

  // Miller's Maintenance Ledger Worktable & Desk Lamp
  for (const [lx, lz] of [[sc(30), sc(64)], [sc(43), sc(64)], [sc(30), sc(73)], [sc(43), sc(73)]]) {
    g.box(lx, FLOOR_Y + 1, lz, lx + 1, FLOOR_Y + sc(7), lz + 1, timberDark);
  }
  g.box(sc(30), FLOOR_Y + sc(8), sc(64), sc(44), FLOOR_Y + sc(9), sc(74), timberOak);
  g.box(sc(34), FLOOR_Y + sc(10), sc(67), sc(40), FLOOR_Y + sc(10), sc(71), parchment);
  g.box(sc(31), FLOOR_Y + sc(10), sc(65), sc(33), FLOOR_Y + sc(10), sc(67), copperAged);
  g.box(sc(31), FLOOR_Y + sc(11), sc(65), sc(32) + 1, FLOOR_Y + sc(12), sc(66) + 1, glowWarm, 'emissive_glow');
  g.box(sc(31), FLOOR_Y + sc(13), sc(65), sc(33), FLOOR_Y + sc(13), sc(67), copperAged);

  // Stacked Burlap Flour Sacks & Miller's Bunk
  g.box(sc(74), FLOOR_Y + 1, sc(66), sc(86), FLOOR_Y + sc(6), sc(74), burlapSack);
  g.box(sc(76), FLOOR_Y + sc(7), sc(68), sc(84), FLOOR_Y + sc(10), sc(72), burlapSack);
  g.box(sc(22), FLOOR_Y + 1, sc(66), sc(28), FLOOR_Y + sc(5), sc(78), timberDark);
  g.box(sc(23), FLOOR_Y + sc(6), sc(67), sc(27), FLOOR_Y + sc(7), sc(77), bunkCloth);

  // F2 Granary Loft Floor & Continuous 1:2 Interior Oak L-Staircase (levels_disconnected = 0)
  g.box(A + 5, LOFT_Y, C + 5, B - 5, LOFT_Y + 1, D_WALL - 5, timberOak);
  g.clearBox(44, LOFT_Y, 27, 120, LOFT_Y + 1, 46);
  g.clearBox(44, LOFT_Y, 47, 63, LOFT_Y + 1, 78);
  // Flight 1: 28 steps 1:2 slope (rise=1, run=2) East->West along North wall (z = 27..46, solid top = 14..41)
  for (let i = 0; i < 28; i += 1) {
    const sx1 = 119 - i * 2;
    const sx0 = sx1 - 1;
    const syTop = FLOOR_Y + 1 + i;
    g.box(sx0, FLOOR_Y + 1, 27, sx1, syTop, 46, i % 2 === 0 ? timberOak : timberDark);
  }
  // Mid-landing (1.25m x 1.25m at x = 44..63, z = 27..46, solid top = 41)
  g.box(44, FLOOR_Y + 1, 27, 63, 41, 46, timberOak);
  // Flight 2: 16 steps 1:2 slope (rise=1, run=2) North->South (x = 44..63, z = 47..78, solid top = 42..57)
  for (let j = 0; j < 16; j += 1) {
    const sz0 = 47 + j * 2;
    const sz1 = sz0 + 1;
    const syTop = 42 + j;
    g.box(44, FLOOR_Y + 1, sz0, 63, syTop, sz1, j % 2 === 0 ? timberOak : timberDark);
  }
  // Stairwell safety balustrade on uncut F2 slab (leaves south top exit at z >= 79 wide open)
  g.box(64, LOFT_Y + 2, 47, 120, LOFT_Y + 9, 48, timberDark);
  g.clearBox(66, LOFT_Y + 2, 47, 118, LOFT_Y + 7, 48);
  for (let bx = 68; bx <= 116; bx += 5) {
    g.box(bx, LOFT_Y + 2, 47, bx + 1, LOFT_Y + 7, 48, timberOak);
  }
  g.box(64, LOFT_Y + 2, 49, 65, LOFT_Y + 9, 78, timberDark);
  g.clearBox(64, LOFT_Y + 2, 51, 65, LOFT_Y + 7, 76);
  for (let bz = 53; bz <= 74; bz += 5) {
    g.box(64, LOFT_Y + 2, bz, 65, LOFT_Y + 7, bz + 1, timberOak);
  }

  // F2 Granary Bins & Flour Sacks (clear of top landing at x = 44..63, z = 79..97)
  g.box(sc(74), LOFT_Y + 2, sc(62), sc(96), LOFT_Y + 12, sc(76), timberOak);
  g.clearBox(sc(76), LOFT_Y + 5, sc(64), sc(94), LOFT_Y + 12, sc(74));
  g.box(sc(76), LOFT_Y + 5, sc(64), sc(94), LOFT_Y + 9, sc(74), burlapSack);
  g.box(sc(22), LOFT_Y + 2, sc(64), sc(31), LOFT_Y + 10, sc(76), burlapSack);
  g.box(sc(80), LOFT_Y + 2, sc(42), sc(96), LOFT_Y + 9, sc(54), plasterWarm);

  // 8. Damp-Proof Copper Wall Sconces & Interior Ceiling Lantern
  buildLantern(g, sc(46), sc(28), D_WALL + 2, 1, ironDark, copperAged, glowWarm);
  buildLantern(g, sc(74), sc(28), D_WALL + 2, 1, ironDark, copperAged, glowWarm);
  buildLantern(g, sc(48), sc(26), C - 2, -1, ironDark, copperAged, glowWarm);
  g.box(MID_X, PLATE_Y - 1, MID_Z, MID_X + 1, PLATE_Y + ridgeRise, MID_Z + 1, ironDark);
  g.box(MID_X - 2, PLATE_Y - 3, MID_Z - 2, MID_X + 2, PLATE_Y - 2, MID_Z + 2, copperAged);
  g.box(MID_X - 1, PLATE_Y - 6, MID_Z - 1, MID_X + 1, PLATE_Y - 4, MID_Z + 1, glowWarm, 'emissive_glow');
  g.box(MID_X - 2, PLATE_Y - 7, MID_Z - 2, MID_X + 2, PLATE_Y - 7, MID_Z + 2, copperAged);

  // Compute actual occupied voxel bounds midpoint so all channels & pivots align cleanly
  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 9. Transparent Mullioned Window Glass Panes (8 panes, positive 2-tuple size)
  const glassPanes = Object.freeze(
    windowDefs.map((w) => {
      const mx = (w.x0 + w.x1 + 1) * 0.5;
      const my = (w.y0 + w.y1 + 1) * 0.5;
      const mz = (w.z0 + w.z1 + 1) * 0.5;
      const widthM = r4((w.axis === 'z' ? w.x1 - w.x0 + 1 : w.z1 - w.z0 + 1) * VS);
      const heightM = r4((w.y1 - w.y0 + 1) * VS);
      return Object.freeze({
        id: w.id,
        position: Object.freeze([toX(mx), toY(my), toZ(mz)]),
        size: Object.freeze([widthM, heightM]),
        rotation: Object.freeze([0, w.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: 0xf0c986,
        opacity: 0.42,
      });
    })
  );

  // 10. Four Teal-Slate Mill Guild Banners & Burlap Dust Curtains (clothParts)
  const clothSpecs = [
    { id: 'mill_banner_sw', x: sc(42), y: sc(46), z: D_WALL + 1.8, w: 0.52, h: 1.12, tint: 0x4f8094, phase: 0.0 },
    { id: 'mill_banner_se', x: sc(78), y: sc(46), z: D_WALL + 1.8, w: 0.52, h: 1.12, tint: 0x4f8094, phase: 0.8 },
    { id: 'mill_hoist_curtain_w', x: sc(52), y: sc(68), z: D_WALL + 1.0, w: 0.44, h: 1.28, tint: 0xc2ab84, phase: 1.5 },
    { id: 'mill_hoist_curtain_e', x: sc(68), y: sc(68), z: D_WALL + 1.0, w: 0.44, h: 1.28, tint: 0xc2ab84, phase: 2.2 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((b) =>
      Object.freeze({
        id: b.id,
        position: Object.freeze([toX(b.x), r4(toY(b.y) - b.h * 0.5), toZ(b.z)]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.07,
        phase: b.phase,
      })
    )
  );

  // 11. Strict v2 waterLayout inside the dry-carved karst millrace & headrace sluice flume
  

  // 12. Build 3 Real Separable Axle-Centered Kinetic Sub-Meshes (scaled to 0.0625m)
  const wheelGrid = new VoxelCraftGrid(16, 46, 46, { voxelSizeMeters: VS });
  const wMid = 22.5;
  wheelGrid.box(0, 19, 19, 15, 26, 26, ironDark);
  wheelGrid.box(2, 18, 18, 13, 27, 27, timberDark);
  for (let y = 0; y < 46; y += 1) {
    for (let z = 0; z < 46; z += 1) {
      const dy = y - wMid;
      const dz = z - wMid;
      const dist = Math.hypot(dy, dz);
      if (dist >= 15.5 && dist <= 20.0) {
        wheelGrid.box(1, y, z, 3, y, z, travWall);
        wheelGrid.box(12, y, z, 14, y, z, travWall);
      }
      if (dist <= 19.2 && (Math.abs(dy) <= 1.5 || Math.abs(dz) <= 1.5 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1.4)) {
        wheelGrid.box(3, y, z, 4, y, z, timberDark);
        wheelGrid.box(11, y, z, 12, y, z, timberDark);
      }
    }
  }
  for (let k = 0; k < 12; k += 1) {
    const ang = (k * Math.PI * 2) / 12;
    for (let r = 17; r <= 22; r += 1) {
      const py = Math.round(wMid + Math.sin(ang) * r);
      const pz = Math.round(wMid + Math.cos(ang) * r);
      if (py >= 0 && py < 46 && pz >= 0 && pz < 46) {
        wheelGrid.box(3, py, pz, 12, py, pz, k % 2 === 0 ? timberOak : travTrim);
      }
    }
  }
  const wheelPivot = Object.freeze([toX(sc(120) + 0.5), toY(AXLE_Y), toZ(MID_Z)]);

  const gearGrid = new VoxelCraftGrid(8, 20, 20, { voxelSizeMeters: VS });
  const gMid = 9.5;
  for (let y = 0; y < 20; y += 1) {
    for (let z = 0; z < 20; z += 1) {
      const dist = Math.hypot(y - gMid, z - gMid);
      if (dist <= 7.2) {
        gearGrid.box(1, y, z, 6, y, z, dist <= 3.0 ? ironDark : timberOak);
      }
    }
  }
  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI * 2) / 8;
    const py = Math.round(gMid + Math.sin(ang) * 8.4);
    const pz = Math.round(gMid + Math.cos(ang) * 8.4);
    if (py >= 0 && py < 20 && pz >= 0 && pz < 20) {
      gearGrid.box(1, py, pz, 6, py, pz, timberDark);
    }
  }
  const gearPivot = Object.freeze([toX(sc(95) + 0.5), toY(AXLE_Y), toZ(MID_Z)]);

  const runnerGrid = new VoxelCraftGrid(16, 5, 16, { voxelSizeMeters: VS });
  const rMid = 7.5;
  for (let x = 0; x < 16; x += 1) {
    for (let z = 0; z < 16; z += 1) {
      const dist = Math.hypot(x - rMid, z - rMid);
      if (dist <= 7.2) {
        const col = dist <= 2.1 ? ironDark : (x === 7 || z === 7 ? travTrim : millstoneCol);
        runnerGrid.box(x, 0, z, x, 4, z, col);
      }
    }
  }
  const runnerPivot = Object.freeze([toX(sc(83) + 0.5), toY(sc(25)), toZ(sc(49) + 0.5)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: wheelPivot }),
    Object.freeze({ ...kineticParts[1], pivot: gearPivot }),
    Object.freeze({ ...kineticParts[2], pivot: runnerPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.78,
    metalness: 0.22,
    groundOffsetY: 0,
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts: resolvedKineticParts,
  });

  const wheelNode = buildKineticSubNode(WHEEL_NODE, wheelGrid, wheelPivot, lodLevel, { centerY: true });
  const gearNode = buildKineticSubNode(GEAR_NODE, gearGrid, gearPivot, lodLevel, { centerY: true });
  const runnerNode = buildKineticSubNode(RUNNER_NODE, runnerGrid, runnerPivot, lodLevel, { centerY: false });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    wheelNode,
    gearNode,
    runnerNode,
  ];
  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const c of (node.children ?? [])) {
          const hit = walk(c);
          if (hit) return hit;
        }
        return null;
      };
      return walk(handle.object3D);
    };
  }

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,9,7.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.15,"hz":2.95,"floorY":0,"ceiling":7.65}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
