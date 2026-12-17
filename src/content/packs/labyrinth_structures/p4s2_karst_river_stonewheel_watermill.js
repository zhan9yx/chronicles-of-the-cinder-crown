/**
 * @file src/content/packs/labyrinth_structures/p4s2_karst_river_stonewheel_watermill.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c1_labyrinth_structures_enclaves`:
 * `c1_lab_karst_river_stonewheel_watermill` (暗河畔钙华石轮水车磨坊 / Subterranean Karst River Travertine Waterwheel Millhouse).
 *
 * Subterranean karst-riverbank travertine and heavy oak watermill architecture:
 * - Solid grounded flood-proof cut-travertine plinth and battered riverbank piers from y = 0
 *   (`groundOffsetY = 0`) with stepped south stone approach facing +Z.
 * - East dry-carved karst millrace channel and overhead timber headrace sluice flume driven by
 *   strict v2 `waterLayout` (2 pools + 1 pour cascade onto the stonewheel, zero static water voxels).
 * - Two-story walkable interior: F1 grinding hall (`millstone_grinding_hall`) with twin-level
 *   millstone hurst rig, hearth cooking-pot station (`emissive_glow` 3x3x3 ember core), miller's
 *   maintenance ledger desk, flour-sack storage chest, and oak staircase to F2 granary loft
 *   (`granary_hoist_loft`) with grain bins and front hoist balcony.
 * - Four complete stone-and-timber facades, stepped damp-slate pitched roof with hollow west
 *   hearth chimney, 8 mullioned windows (`glassPanes`), 4 teal-slate guild banners and dust
 *   curtains (`clothParts`), flush-connected copper miner sconces (`emissive_glow`) and
 *   phosphorescent karst moss clusters (`emissive_rune`), plus 3 separable axle-centered kinetic
 *   sub-meshes (zero double-offset): rotating karst stone waterwheel, interior oak pit drive gear,
 *   and rotating upper millstone runner.
 */

import { archRing, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_lab_karst_river_stonewheel_watermill';

const VS = 0.08; // 12.5 voxels/m
const W = 152; // 12.16m
const H = 112; // 8.96m
const D = 112; // 8.96m

const A = 16;
const B = 104;
const C = 16;
const D_WALL = 84;
const MID_X = 60;
const MID_Z = 50;

const FLOOR_Y = 10;
const LOFT_Y = 44;
const PLATE_Y = 76;
const AXLE_Y = 26;

// Nominal occupied bounds midpoint (aligned dynamically via measureOccupied at build time)
const CX = 76;
const CZ = 54;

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
      boundsVoxels: Object.freeze({ x0: A + 4, x1: B - 4, y0: FLOOR_Y + 1, y1: LOFT_Y - 1, z0: C + 4, z1: D_WALL - 4 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'granary_hoist_loft',
      name: '二层荧光麦储粮与吊运阁楼',
      floor: 2,
      floorYMeters: r3((LOFT_Y + 2) * VS),
      boundsVoxels: Object.freeze({ x0: A + 4, x1: B - 4, y0: LOFT_Y + 2, y1: PLATE_Y - 1, z0: C + 4, z1: D_WALL - 4 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_travertine_entry_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 46, x1: 74, y0: 0, y1: FLOOR_Y, z0: 84, z1: 99 }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'interior_granary_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 34, x1: 93, y0: FLOOR_Y + 1, y1: LOFT_Y + 1, z0: 21, z1: 62 }),
      direction: 'west',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_mill_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(20 * VS),
      clearHeightMeters: r3(25 * VS),
      boundsVoxels: Object.freeze({ x0: 50, x1: 70, y0: FLOOR_Y + 1, y1: 36, z0: 81, z1: 84 }),
    }),
    Object.freeze({
      id: 'north_cart_service_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(14 * VS),
      clearHeightMeters: r3(21 * VS),
      boundsVoxels: Object.freeze({ x0: 53, x1: 67, y0: FLOOR_Y + 1, y1: 32, z0: 16, z1: 19 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'karst_millrace_channel',
      kind: 'karst_river_millrace',
      bedYMeters: r4(2 * VS),
      rimYMeters: r4(14 * VS),
      surfaceYMeters: r4(7.5 * VS),
      boundsVoxels: Object.freeze({ x0: 110, y0: 2, z0: 13, x1: 130, y1: 14, z1: 93 }),
    }),
    Object.freeze({
      id: 'headrace_sluice_trough',
      kind: 'timber_headrace_flume',
      bedYMeters: r4(37 * VS),
      rimYMeters: r4(41 * VS),
      surfaceYMeters: r4(39.5 * VS),
      boundsVoxels: Object.freeze({ x0: 116, y0: 37, z0: 9, x1: 124, y1: 41, z1: 29 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_waterwheel_sluice_control',
    role: 'control',
    label: '启闭暗河木闸调节钙华石轮转速',
    approachLocal: Object.freeze({ position: staticPos(108, FLOOR_Y, 32) }),
    contactLocal: Object.freeze({ position: staticPos(120.5, AXLE_Y, MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(108, FLOOR_Y, 38) }),
  }),
  Object.freeze({
    id: 'sock_millstone_grinding_station',
    role: 'station',
    label: '使用钙华双盘石磨研磨荧光麦粉',
    approachLocal: Object.freeze({ position: staticPos(74, FLOOR_Y, 50) }),
    contactLocal: Object.freeze({ position: staticPos(83.5, 25, 49.5) }),
    exitLocal: Object.freeze({ position: staticPos(70, FLOOR_Y, 56) }),
  }),
  Object.freeze({
    id: 'sock_flour_storage_chest',
    role: 'storage',
    label: '开启磨坊麦粉与工具铁箍储物箱',
    approachLocal: Object.freeze({ position: staticPos(36, FLOOR_Y, 52) }),
    contactLocal: Object.freeze({ position: staticPos(28, FLOOR_Y + 6, 52) }),
    exitLocal: Object.freeze({ position: staticPos(40, FLOOR_Y, 56) }),
  }),
  Object.freeze({
    id: 'sock_mill_maintenance_ledger',
    role: 'text',
    label: '翻阅暗河水闸与石磨维护账册',
    approachLocal: Object.freeze({ position: staticPos(37, FLOOR_Y, 60) }),
    contactLocal: Object.freeze({ position: staticPos(37, FLOOR_Y + 9, 69) }),
    exitLocal: Object.freeze({ position: staticPos(44, FLOOR_Y, 60) }),
  }),
  Object.freeze({
    id: 'sock_karst_millrace_water',
    role: 'water',
    label: '于暗河引水槽畔汲取冷泉水',
    approachLocal: Object.freeze({ position: staticPos(106, FLOOR_Y, 86) }),
    contactLocal: Object.freeze({ position: staticPos(120.5, 7.5, 86) }),
    exitLocal: Object.freeze({ position: staticPos(100, FLOOR_Y, 90) }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    role: 'light',
    label: '拨旺石灶炭火与防潮紫铜壁灯',
    approachLocal: Object.freeze({ position: staticPos(32, FLOOR_Y, 34) }),
    contactLocal: Object.freeze({ position: staticPos(24, FLOOR_Y + 8, 34) }),
    exitLocal: Object.freeze({ position: staticPos(36, FLOOR_Y, 38) }),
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
    pivot: staticVec3(120.5, AXLE_Y, MID_Z),
  }),
  Object.freeze({
    id: GEAR_NODE,
    node: GEAR_NODE,
    label: '室内硬木包铁主传动齿轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.85,
    phase: 0.25,
    pivot: staticVec3(95.5, AXLE_Y, MID_Z),
  }),
  Object.freeze({
    id: RUNNER_NODE,
    node: RUNNER_NODE,
    label: '钙华石磨上盘转动磨轮',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 1.7,
    phase: 0.0,
    pivot: staticVec3(83.5, 25, 49.5),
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
      at: staticVec3(120.5, AXLE_Y, MID_Z),
    }),
    Object.freeze({
      id: 'port_millstone_grinding_station',
      kind: 'station',
      domain: 'milling',
      socket: 'sock_millstone_grinding_station',
      node: RUNNER_NODE,
      at: staticVec3(83.5, 25, 49.5),
    }),
    Object.freeze({
      id: 'port_flour_storage_chest',
      kind: 'storage',
      socket: 'sock_flour_storage_chest',
      at: staticVec3(28, FLOOR_Y + 6, 52),
      slots: 24,
      accepts: Object.freeze(['cave_wheat', 'stoneground_flour', 'root_starch', 'mill_tools']),
    }),
    Object.freeze({
      id: 'port_mill_maintenance_ledger',
      kind: 'text',
      socket: 'sock_mill_maintenance_ledger',
      at: staticVec3(37, FLOOR_Y + 9, 69),
    }),
    Object.freeze({
      id: 'port_karst_millrace_water',
      kind: 'water',
      socket: 'sock_karst_millrace_water',
      at: staticVec3(120.5, 7.5, 86),
    }),
    Object.freeze({
      id: 'port_hearth_lantern_light',
      kind: 'light',
      socket: 'sock_hearth_lantern_light',
      at: staticVec3(24, FLOOR_Y + 8, 34),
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
  doorClearWidthM: r3(20 * VS),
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

function paintTravertineWall(g, x0, y0, z0, x1, y1, z1, primary, secondary, trim) {
  for (let y = y0; y <= y1; y += 1) {
    const course = (y >> 2) & 1;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const block = (((x >> 3) + (z >> 3) + course) & 3);
        const col = block === 0 ? secondary : block === 3 && course ? trim : primary;
        g.set(x, y, z, col);
      }
    }
  }
}

function buildLantern(g, cx, yBase, cz, dirZ, ironCol, copperCol, glowCol) {
  // Flush iron mounting bracket anchored to wall at cz - dirZ
  g.box(cx - 1, yBase + 4, cz - dirZ, cx + 1, yBase + 6, cz + dirZ, ironCol);
  g.box(cx, yBase + 3, cz, cx, yBase + 4, cz, ironCol);
  // Copper hood cap above lantern core
  g.box(cx - 1, yBase + 3, cz - 1, cx + 1, yBase + 3, cz + 1, copperCol);
  // Flush-connected 2x3x2 emissive_glow lantern core (zero detached cells)
  g.box(cx - 1, yBase, cz - 1, cx, yBase + 2, cz, glowCol, 'emissive_glow');
  // Bottom copper saucer base flush under core
  g.box(cx - 1, yBase - 1, cz - 1, cx + 1, yBase - 1, cz + 1, copperCol);
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  // Immediately evaluated paint('<surface>', 0xHEX) palette (distinctColorCount >> 6)
  const travBase = paint('ashlar', 0x555d61);
  const travTrim = paint('ashlar', 0x737d82);
  const travWall = paint('ashlar', 0x9aa19d);
  const travAlt = paint('ashlar', 0x828a86);
  const floorStone = paint('ashlar', 0x676d70);
  const millstoneCol = paint('ashlar', 0xb6b2a6);
  const plasterWarm = paint('plaster', 0xc2baa6);
  const timberDark = paint('timber', 0x4a3729);
  const timberOak = paint('timber', 0x6e5138);
  const slateRoof = paint('tile', 0x3f535c);
  const slateRidge = paint('tile', 0x2f3f47);
  const ironDark = paint('metal', 0x444b52);
  const copperAged = paint('metal', 0x7a593e);
  const mossDamp = paint('thatch', 0x46735c);
  const burlapSack = paint('thatch', 0xc2ab84);
  const bannerTeal = paint('silk', 0x4f8094);
  const bunkCloth = paint('silk', 0x556b73);
  const parchment = paint('silk', 0xe0d2b4);

  const glowWarm = 0xebaa52;
  const emberOrange = 0xd96b34;
  const runeMoss = 0x5ad8a8;

  // 1. Solid Grounded Flood-Proof Karst Travertine Plinth (y = 0..FLOOR_Y)
  paintTravertineWall(g, A, 0, C, B, FLOOR_Y - 1, D_WALL, travBase, travTrim, floorStone);
  g.box(A - 1, FLOOR_Y, C - 1, B + 1, FLOOR_Y, D_WALL + 1, travTrim);
  g.box(A + 4, FLOOR_Y, C + 4, B - 4, FLOOR_Y, D_WALL - 4, floorStone);

  // Damp karst moss patches along lower river-plinth skirts
  for (let x = A; x <= B; x += 6) {
    g.box(x, 0, D_WALL + 1, x + 2, 2, D_WALL + 1, mossDamp);
    g.box(x, 0, C - 1, x + 2, 2, C - 1, mossDamp);
  }
  for (let z = C; z <= D_WALL; z += 6) {
    g.box(A - 1, 0, z, A - 1, 2, z + 2, mossDamp);
  }

  // Battered corner buttresses anchored at y = 0 (minX = 12)
  const buttresses = [
    [12, 16, 15, 22],
    [12, 16, 78, 85],
    [104, 108, 15, 22],
    [104, 108, 78, 85],
  ];
  for (const [bx0, bx1, bz0, bz1] of buttresses) {
    paintTravertineWall(g, bx0, 0, bz0, bx1, 22, bz1, travBase, travTrim, travAlt);
    g.box(bx0 + 1, 23, bz0 + 1, bx1 - 1, 34, bz1 - 1, travTrim);
  }

  // South Approach Travertine Stairs facing +Z (z = 85..99)
  for (let s = 0; s < 5; s += 1) {
    const sy = (s + 1) * 2;
    const sz1 = 99 - s * 3;
    g.box(46, 0, 85, 74, sy, sz1, s % 2 === 0 ? travTrim : travBase);
  }
  // Flanking stepped stone stair cheeks
  paintTravertineWall(g, 43, 0, 85, 45, 13, 99, travBase, travTrim, travAlt);
  paintTravertineWall(g, 75, 0, 85, 77, 13, 99, travBase, travTrim, travAlt);
  g.box(43, 14, 85, 45, 14, 99, travTrim);
  g.box(75, 14, 85, 77, 14, 99, travTrim);

  // North Rear Service Step (z = 12..15)
  g.box(52, 0, 12, 68, 4, 15, travBase);
  g.box(52, 5, 14, 68, 9, 15, travTrim);

  // 2. East Dry-Carved Karst Millrace Channel & Overhead Timber Headrace Flume
  // Solid submerged travertine riverbed slab (y = 0..1, ZERO static water voxels)
  g.box(B + 1, 0, 12, 136, 1, 94, travBase);
  // West millrace retaining curb flush with east mill wall
  paintTravertineWall(g, B + 1, 2, 12, 109, 14, 94, travBase, travTrim, travAlt);
  // East outer river-retaining quay wall (x = 131..136)
  paintTravertineWall(g, 131, 2, 12, 136, 14, 94, travBase, travTrim, travAlt);
  // East outer buttress piers (maxX = 139)
  for (const pz of [20, 47, 74]) {
    paintTravertineWall(g, 137, 0, pz, 139, 13, pz + 6, travBase, travTrim, travAlt);
  }
  // East outer waterwheel axle pillow-block pier (supports outer axle end at y = AXLE_Y)
  paintTravertineWall(g, 130, 14, 46, 136, AXLE_Y + 2, 54, travBase, travTrim, travWall);
  g.box(130, AXLE_Y - 2, 48, 135, AXLE_Y + 1, 52, ironDark);

  // North Headrace Aqueduct Pier (minZ = 8) & Mid Arched Trestle Pier
  paintTravertineWall(g, 114, 0, 8, 126, 35, 14, travBase, travTrim, travWall);
  paintTravertineWall(g, 114, 0, 24, 126, 35, 28, travBase, travTrim, travWall);
  // Clear arch under mid pier so river channel flows freely underneath
  g.clearBox(117, 2, 24, 123, 20, 28);
  // Timber Headrace Sluice Flume Box (z = 8..30, floor y = 36, walls y = 36..41)
  g.box(115, 36, 8, 125, 36, 30, timberDark);
  g.box(115, 37, 8, 116, 41, 30, timberOak);
  g.box(124, 37, 8, 125, 41, 30, timberOak);
  g.box(115, 37, 8, 125, 39, 9, timberDark);
  // Iron reinforcement straps along the flume
  for (const fz of [12, 20, 28]) {
    g.box(114, 36, fz, 114, 41, fz + 1, ironDark);
    g.box(126, 36, fz, 126, 41, fz + 1, ironDark);
  }
  // Timber Sluice Gate Winch Frame atop Flume (z = 20..22, y = 41..50)
  g.box(115, 42, 20, 116, 50, 21, timberDark);
  g.box(124, 42, 20, 125, 50, 21, timberDark);
  g.box(115, 49, 20, 125, 50, 21, timberDark);
  g.box(117, 45, 20, 123, 46, 21, ironDark);
  // Raised wooden sluice gate blade (leaves lower flow opening clear)
  g.box(117, 40, 20, 123, 44, 21, timberOak);

  // Phosphorescent Karst Moss Clusters along damp millrace rim (emissive_rune >= 2x2x2 flush)
  g.box(108, 13, 28, 109, 15, 30, runeMoss, 'emissive_rune');
  g.box(108, 13, 68, 109, 15, 70, runeMoss, 'emissive_rune');
  g.box(131, 13, 34, 132, 15, 36, runeMoss, 'emissive_rune');
  g.box(131, 13, 72, 132, 15, 74, runeMoss, 'emissive_rune');

  // 3. Main Two-Story Millhouse Masonry Walls (4 Complete Facades, y = 11..PLATE_Y)
  paintTravertineWall(g, A, FLOOR_Y + 1, C, B, PLATE_Y, C + 3, travWall, travAlt, travTrim);
  paintTravertineWall(g, A, FLOOR_Y + 1, D_WALL - 3, B, PLATE_Y, D_WALL, travWall, travAlt, travTrim);
  paintTravertineWall(g, A, FLOOR_Y + 1, C, A + 3, PLATE_Y, D_WALL, travWall, travAlt, travTrim);
  paintTravertineWall(g, B - 3, FLOOR_Y + 1, C, B, PLATE_Y, D_WALL, travWall, travAlt, travTrim);

  // Heavy Timber Corner Quoining Posts & Story-Divider Girdle Beam
  for (const [px, pz] of [[A, C], [B - 2, C], [A, D_WALL - 2], [B - 2, D_WALL - 2]]) {
    g.box(px, FLOOR_Y + 1, pz, px + 2, PLATE_Y, pz + 2, timberDark);
  }
  g.box(A - 1, LOFT_Y - 1, C - 1, B + 1, LOFT_Y + 1, C + 3, timberDark);
  g.box(A - 1, LOFT_Y - 1, D_WALL - 3, B + 1, LOFT_Y + 1, D_WALL + 1, timberDark);
  g.box(A - 1, LOFT_Y - 1, C - 1, A + 3, LOFT_Y + 1, D_WALL + 1, timberDark);
  g.box(B - 3, LOFT_Y - 1, C - 1, B + 1, LOFT_Y + 1, D_WALL + 1, timberDark);
  // Eaves Wall Plate Beams
  g.box(A - 1, PLATE_Y - 1, C - 1, B + 1, PLATE_Y, C + 3, timberDark);
  g.box(A - 1, PLATE_Y - 1, D_WALL - 3, B + 1, PLATE_Y, D_WALL + 1, timberDark);

  // 4. Doors, Arched Entry Portal, Grain Hoist Balcony & 8 Mullioned Windows
  // South Main Entrance Arch (+Z, x = 50..70, y = 11..36)
  g.clearBox(50, FLOOR_Y + 1, D_WALL - 4, 70, 36, D_WALL + 1);
  const southStamp = wallFrame(g, 'front', D_WALL);
  archRing(southStamp, {
    center: MID_X,
    spring: 26,
    radius: 10,
    thickness: 2,
    depth: 3,
    stone: travTrim,
    joint: travBase,
  });
  // Open inward iron-bound oak door leaves anchored flush to jambs
  g.box(50, FLOOR_Y + 1, D_WALL - 10, 51, 34, D_WALL - 3, timberOak);
  g.box(69, FLOOR_Y + 1, D_WALL - 10, 70, 34, D_WALL - 3, timberOak);
  g.box(50, 18, D_WALL - 10, 51, 19, D_WALL - 3, ironDark);
  g.box(69, 18, D_WALL - 10, 70, 19, D_WALL - 3, ironDark);

  // South F2 Grain-Hoist Loading Doorway & Timber Balcony (x = 50..70, z = 85..90)
  g.clearBox(53, LOFT_Y + 2, D_WALL - 4, 67, 68, D_WALL + 1);
  g.box(52, LOFT_Y + 2, D_WALL - 3, 52, 69, D_WALL, timberDark);
  g.box(68, LOFT_Y + 2, D_WALL - 3, 68, 69, D_WALL, timberDark);
  g.box(52, 69, D_WALL - 3, 68, 70, D_WALL + 1, timberDark);
  // Balcony deck + solid corbels + railing
  g.box(49, LOFT_Y, D_WALL + 1, 71, LOFT_Y + 1, D_WALL + 6, timberOak);
  for (const cx of [50, 60, 70]) {
    g.box(cx - 1, LOFT_Y - 5, D_WALL + 1, cx + 1, LOFT_Y - 1, D_WALL + 3, timberDark);
    g.box(cx - 1, LOFT_Y - 3, D_WALL + 4, cx + 1, LOFT_Y - 1, D_WALL + 5, timberDark);
  }
  g.box(49, LOFT_Y + 2, D_WALL + 5, 50, LOFT_Y + 7, D_WALL + 6, timberDark);
  g.box(70, LOFT_Y + 2, D_WALL + 5, 71, LOFT_Y + 7, D_WALL + 6, timberDark);
  g.box(49, LOFT_Y + 6, D_WALL + 5, 71, LOFT_Y + 7, D_WALL + 6, timberDark);
  // Projecting overhead grain hoist boom (z = 84..94, y = 74..76)
  g.box(58, PLATE_Y - 2, D_WALL - 2, 62, PLATE_Y, D_WALL + 10, timberDark);
  g.box(59, PLATE_Y - 5, D_WALL + 7, 61, PLATE_Y - 3, D_WALL + 9, ironDark);

  // North Rear Supply Door (x = 53..67, y = 11..32)
  g.clearBox(53, FLOOR_Y + 1, C - 1, 67, 32, C + 4);
  g.box(52, 33, C - 1, 68, 34, C + 3, travTrim);

  // Carve & Frame 8 Mullioned Windows
  const windowDefs = [
    // South F1 & F2 (4)
    { id: 'win_s_f1_w', axis: 'z', x0: 27, x1: 39, y0: 20, y1: 33, z0: D_WALL - 3, z1: D_WALL },
    { id: 'win_s_f1_e', axis: 'z', x0: 81, x1: 93, y0: 20, y1: 33, z0: D_WALL - 3, z1: D_WALL },
    { id: 'win_s_f2_w', axis: 'z', x0: 27, x1: 39, y0: 55, y1: 66, z0: D_WALL - 3, z1: D_WALL },
    { id: 'win_s_f2_e', axis: 'z', x0: 81, x1: 93, y0: 55, y1: 66, z0: D_WALL - 3, z1: D_WALL },
    // North F1 & F2 (2)
    { id: 'win_n_f1_e', axis: 'z', x0: 78, x1: 90, y0: 20, y1: 33, z0: C, z1: C + 3 },
    { id: 'win_n_f2_w', axis: 'z', x0: 30, x1: 42, y0: 55, y1: 66, z0: C, z1: C + 3 },
    // West F1 (1)
    { id: 'win_w_f1', axis: 'x', x0: A, x1: A + 3, y0: 20, y1: 33, z0: 56, z1: 68 },
    // East F2 overlooking waterwheel (1)
    { id: 'win_e_f2', axis: 'x', x0: B - 3, x1: B, y0: 55, y1: 66, z0: 44, z1: 56 },
  ];
  for (const w of windowDefs) {
    g.clearBox(w.x0, w.y0, w.z0, w.x1, w.y1, w.z1);
    if (w.axis === 'z') {
      g.box(w.x0 - 1, w.y0 - 1, w.z0, w.x1 + 1, w.y0 - 1, w.z1 + 1, travTrim);
      g.box(w.x0 - 1, w.y1 + 1, w.z0, w.x1 + 1, w.y1 + 1, w.z1 + 1, timberDark);
      const mx = Math.floor((w.x0 + w.x1) * 0.5);
      const my = Math.floor((w.y0 + w.y1) * 0.5);
      g.box(mx, w.y0, w.z0 + 1, mx, w.y1, w.z0 + 2, timberDark);
      g.box(w.x0, my, w.z0 + 1, w.x1, my, w.z0 + 2, timberDark);
    } else {
      g.box(w.x0 - 1, w.y0 - 1, w.z0 - 1, w.x1 + 1, w.y0 - 1, w.z1 + 1, travTrim);
      g.box(w.x0 - 1, w.y1 + 1, w.z0 - 1, w.x1 + 1, w.y1 + 1, w.z1 + 1, timberDark);
      const mz = Math.floor((w.z0 + w.z1) * 0.5);
      const my = Math.floor((w.y0 + w.y1) * 0.5);
      g.box(w.x0 + 1, w.y0, mz, w.x0 + 2, w.y1, mz, timberDark);
      g.box(w.x0 + 1, my, w.z0, w.x0 + 2, my, w.z1, timberDark);
    }
  }

  // 5. Stepped Damp-Slate Pitched Roof & Gables (y = 76..104, Ridge E-W at z = MID_Z)
  const halfSpan = MID_Z - C; // 34
  const ridgeRise = 28;
  for (let step = 0; step <= ridgeRise; step += 1) {
    const ry = PLATE_Y + step;
    const inset = Math.floor((step / ridgeRise) * (halfSpan - 1));
    const zMin = C - 3 + inset;
    const zMax = D_WALL + 3 - inset;
    const roofCol = step % 2 === 0 ? slateRoof : slateRidge;
    // Roof slopes (thick 3-voxel stepped courses)
    g.box(A - 3, ry, zMin, B + 3, ry, zMin + 3, roofCol);
    g.box(A - 3, ry, zMax - 3, B + 3, ry, zMax, roofCol);
    // West & East Gable Masonry Infill inside roof slopes
    if (zMin + 4 <= zMax - 4) {
      paintTravertineWall(g, A, ry, zMin + 4, A + 3, ry, zMax - 4, travWall, travAlt, travTrim);
      paintTravertineWall(g, B - 3, ry, zMin + 4, B, ry, zMax - 4, travWall, travAlt, travTrim);
    }
  }
  // Ridge cap beam & iron crest finials
  g.box(A - 3, PLATE_Y + ridgeRise, MID_Z - 2, B + 3, PLATE_Y + ridgeRise + 1, MID_Z + 2, slateRidge);
  g.box(A - 2, PLATE_Y + ridgeRise + 2, MID_Z - 1, A, PLATE_Y + ridgeRise + 5, MID_Z + 1, ironDark);
  g.box(B, PLATE_Y + ridgeRise + 2, MID_Z - 1, B + 2, PLATE_Y + ridgeRise + 5, MID_Z + 1, ironDark);

  // Projecting South Grain-Hoist Gable Hood over the hoist boom
  for (let s = 0; s <= 8; s += 1) {
    const hy = PLATE_Y + s;
    const halfW = 10 - s;
    g.box(MID_X - halfW, hy, D_WALL + 1, MID_X + halfW, hy + 1, D_WALL + 10, s % 2 === 0 ? slateRoof : slateRidge);
  }
  // Support timber posts connecting hoist hood cheeks to south wall
  g.box(MID_X - 10, PLATE_Y - 2, D_WALL + 1, MID_X - 9, PLATE_Y, D_WALL + 8, timberDark);
  g.box(MID_X + 9, PLATE_Y - 2, D_WALL + 1, MID_X + 10, PLATE_Y, D_WALL + 8, timberDark);

  // 6. West Hearth Chimney Stack (hollow flue + 3x3x3 emissive_glow hearth ember + cooking pot)
  paintTravertineWall(g, 13, 0, 26, 24, LOFT_Y, 42, travBase, travTrim, travWall);
  paintTravertineWall(g, 14, LOFT_Y + 1, 28, 23, PLATE_Y, 40, travWall, travAlt, travTrim);
  paintTravertineWall(g, 15, PLATE_Y + 1, 29, 22, 108, 39, travAlt, travTrim, travBase);
  // Hollow chimney flue & hearth firebox cavity
  g.clearBox(17, FLOOR_Y + 4, 31, 20, 108, 37);
  g.clearBox(20, FLOOR_Y + 4, 30, 25, FLOOR_Y + 14, 38);
  // Chimney crown stone cap supported by 4 corner piers
  g.box(15, 109, 29, 16, 110, 30, travTrim);
  g.box(21, 109, 29, 22, 110, 30, travTrim);
  g.box(15, 109, 38, 16, 110, 39, travTrim);
  g.box(21, 109, 38, 22, 110, 39, travTrim);
  g.box(14, 111, 28, 23, 111, 40, slateRidge);
  // Hearth floor apron + 3x3x3 flush-connected emissive_glow ember core
  g.box(20, FLOOR_Y + 1, 27, 29, FLOOR_Y + 3, 41, travBase);
  g.box(19, FLOOR_Y + 4, 33, 21, FLOOR_Y + 6, 35, emberOrange, 'emissive_glow');
  // Cast-iron cooking pot resting on solid iron trivet legs over embers
  g.box(22, FLOOR_Y + 4, 32, 23, FLOOR_Y + 7, 33, ironDark);
  g.box(22, FLOOR_Y + 4, 35, 23, FLOOR_Y + 7, 36, ironDark);
  g.box(21, FLOOR_Y + 7, 31, 26, FLOOR_Y + 11, 37, ironDark);
  g.clearBox(22, FLOOR_Y + 9, 32, 25, FLOOR_Y + 11, 36);
  g.box(21, FLOOR_Y + 11, 31, 26, FLOOR_Y + 11, 37, copperAged);
  g.clearBox(22, FLOOR_Y + 11, 32, 25, FLOOR_Y + 11, 36);

  // 7. Interior F1 Grinding Hall: Drive Axle, Millstone Hurst Frame, Desk, Chest, Sacks & Stairs
  // Heavy Horizontal Oak-and-Iron Main Drive Axle (x = 91..132, centered at y = AXLE_Y, z = MID_Z)
  g.box(91, AXLE_Y - 1, MID_Z - 1, 132, AXLE_Y + 1, MID_Z + 1, timberDark);
  g.box(100, AXLE_Y - 2, MID_Z - 2, 105, AXLE_Y + 2, MID_Z + 2, ironDark);

  // Millstone Hurst Timber Frame & Lower Stationary Bedstone (x = 76..91, z = 42..57)
  for (const [hx, hz] of [[76, 42], [89, 42], [76, 55], [89, 55]]) {
    g.box(hx, FLOOR_Y + 1, hz, hx + 2, 20, hz + 2, timberDark);
  }
  g.box(76, 19, 42, 91, 20, 57, timberOak);
  // Circular lower stationary karst bedstone (y = 21..24, center 83.5, 49.5, radius 6)
  for (let dx = -6; dx <= 6; dx += 1) {
    for (let dz = -6; dz <= 6; dz += 1) {
      if (dx * dx + dz * dz <= 38) {
        g.box(83 + dx, 21, 49 + dz, 83 + dx, 24, 49 + dz, millstoneCol);
      }
    }
  }
  // Vertical iron spindle shaft rising through bedstone to hold the kinetic runner stone
  g.box(83, 21, 49, 84, 31, 50, ironDark);
  // Overhead wooden grain hopper frame supported by 4 corner timber posts from hurst deck
  for (const [px, pz] of [[77, 43], [89, 43], [77, 55], [89, 55]]) {
    g.box(px, 21, pz, px + 1, 36, pz + 1, timberDark);
  }
  g.box(77, 35, 43, 90, 36, 56, timberOak);
  g.box(79, 37, 45, 88, 41, 54, timberOak);
  g.clearBox(81, 38, 47, 86, 41, 52);
  g.box(81, 38, 47, 86, 39, 52, burlapSack);

  // Iron-Bound Flour & Mill-Tools Storage Chest (x = 22..31, z = 48..56)
  g.box(22, FLOOR_Y + 1, 48, 31, FLOOR_Y + 7, 56, timberOak);
  g.box(22, FLOOR_Y + 4, 48, 31, FLOOR_Y + 4, 56, ironDark);
  g.box(26, FLOOR_Y + 3, 56, 28, FLOOR_Y + 6, 57, copperAged);

  // Miller's Maintenance Ledger Worktable & Desk Lamp (x = 30..44, z = 64..74)
  for (const [lx, lz] of [[30, 64], [43, 64], [30, 73], [43, 73]]) {
    g.box(lx, FLOOR_Y + 1, lz, lx + 1, FLOOR_Y + 7, lz + 1, timberDark);
  }
  g.box(30, FLOOR_Y + 8, 64, 44, FLOOR_Y + 9, 74, timberOak);
  g.box(34, FLOOR_Y + 10, 67, 40, FLOOR_Y + 10, 71, parchment);
  // Flush copper desk lantern (2x2x2 emissive_glow)
  g.box(31, FLOOR_Y + 10, 65, 33, FLOOR_Y + 10, 67, copperAged);
  g.box(31, FLOOR_Y + 11, 65, 32, FLOOR_Y + 12, 66, glowWarm, 'emissive_glow');
  g.box(31, FLOOR_Y + 13, 65, 33, FLOOR_Y + 13, 67, copperAged);

  // Stacked Burlap Flour Sacks & Miller's Bunk
  g.box(74, FLOOR_Y + 1, 66, 86, FLOOR_Y + 6, 74, burlapSack);
  g.box(76, FLOOR_Y + 7, 68, 84, FLOOR_Y + 10, 72, burlapSack);
  g.box(22, FLOOR_Y + 1, 66, 28, FLOOR_Y + 5, 78, timberDark);
  g.box(23, FLOOR_Y + 6, 67, 27, FLOOR_Y + 7, 77, bunkCloth);

  // F2 Granary Loft Floor & Interior Oak Staircase (x = 64..92, z = 21..31)
  g.box(A + 4, LOFT_Y, C + 4, B - 4, LOFT_Y + 1, D_WALL - 4, timberOak);
  // Carve generous L-shaped 1.28m stairwell opening in F2 floor
  g.clearBox(34, LOFT_Y, 21, 94, LOFT_Y + 1, 36);
  g.clearBox(34, LOFT_Y, 37, 49, LOFT_Y + 1, 62);
  // Flight 1: 22 steps 1:2 slope (rise=1, run=2) East->West along North wall (z = 21..36, y = 11..32)
  for (let i = 0; i < 22; i += 1) {
    const sx1 = 93 - i * 2;
    const sx0 = sx1 - 1;
    const syTop = FLOOR_Y + 1 + i;
    g.box(sx0, FLOOR_Y + 1, 21, sx1, syTop, 36, i % 2 === 0 ? timberOak : timberDark);
  }
  // Mid-landing (1.28m x 1.28m at x = 34..49, z = 21..36, top y = 32)
  g.box(34, FLOOR_Y + 1, 21, 49, 32, 36, timberOak);
  // Flight 2: 13 steps 1:2 slope (rise=1, run=2) North->South (x = 34..49, z = 37..62, y = 33..45)
  for (let j = 0; j < 13; j += 1) {
    const sz0 = 37 + j * 2;
    const sz1 = sz0 + 1;
    const syTop = 33 + j;
    g.box(34, FLOOR_Y + 1, sz0, 49, syTop, sz1, j % 2 === 0 ? timberOak : timberDark);
  }
  // Stairwell safety balustrade on uncut F2 slab (leaves south top exit at z >= 63 wide open)
  g.box(50, LOFT_Y + 2, 37, 94, LOFT_Y + 7, 38, timberDark);
  g.clearBox(52, LOFT_Y + 2, 37, 92, LOFT_Y + 5, 38);
  for (let bx = 54; bx <= 90; bx += 4) {
    g.box(bx, LOFT_Y + 2, 37, bx + 1, LOFT_Y + 5, 38, timberOak);
  }
  g.box(50, LOFT_Y + 2, 39, 51, LOFT_Y + 7, 62, timberDark);
  g.clearBox(50, LOFT_Y + 2, 41, 51, LOFT_Y + 5, 60);
  for (let bz = 43; bz <= 58; bz += 4) {
    g.box(50, LOFT_Y + 2, bz, 51, LOFT_Y + 5, bz + 1, timberOak);
  }

  // F2 Granary Bins & Flour Sacks (clear of top landing at x = 34..49, z = 63..76)
  g.box(74, LOFT_Y + 2, 62, 96, LOFT_Y + 10, 76, timberOak);
  g.clearBox(76, LOFT_Y + 4, 64, 94, LOFT_Y + 10, 74);
  g.box(76, LOFT_Y + 4, 64, 94, LOFT_Y + 7, 74, burlapSack);
  g.box(22, LOFT_Y + 2, 64, 31, LOFT_Y + 8, 76, burlapSack);
  g.box(80, LOFT_Y + 2, 42, 96, LOFT_Y + 7, 54, plasterWarm);

  // 8. Damp-Proof Copper Wall Sconces & Interior Ceiling Lantern (emissive_glow >= 2x2x2 flush)
  buildLantern(g, 46, 28, D_WALL + 2, 1, ironDark, copperAged, glowWarm);
  buildLantern(g, 74, 28, D_WALL + 2, 1, ironDark, copperAged, glowWarm);
  buildLantern(g, 48, 26, C - 2, -1, ironDark, copperAged, glowWarm);
  // Hanging ceiling lantern in F2 granary loft anchored to roof beam
  g.box(MID_X, PLATE_Y - 1, MID_Z, MID_X + 1, PLATE_Y + ridgeRise, MID_Z + 1, ironDark);
  g.box(MID_X - 1, PLATE_Y - 2, MID_Z - 1, MID_X + 1, PLATE_Y - 2, MID_Z + 1, copperAged);
  g.box(MID_X - 1, PLATE_Y - 5, MID_Z - 1, MID_X, PLATE_Y - 3, MID_Z, glowWarm, 'emissive_glow');
  g.box(MID_X - 1, PLATE_Y - 6, MID_Z - 1, MID_X + 1, PLATE_Y - 6, MID_Z + 1, copperAged);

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

  // 10. Four Teal-Slate Mill Guild Banners & Burlap Dust Curtains (clothParts, positive 2-tuple size)
  const clothSpecs = [
    { id: 'mill_banner_sw', x: 42, y: 46, z: D_WALL + 1.4, w: 0.52, h: 1.12, tint: 0x4f8094, phase: 0.0 },
    { id: 'mill_banner_se', x: 78, y: 46, z: D_WALL + 1.4, w: 0.52, h: 1.12, tint: 0x4f8094, phase: 0.8 },
    { id: 'mill_hoist_curtain_w', x: 52, y: 68, z: D_WALL + 0.8, w: 0.44, h: 1.28, tint: 0xc2ab84, phase: 1.5 },
    { id: 'mill_hoist_curtain_e', x: 68, y: 68, z: D_WALL + 0.8, w: 0.44, h: 1.28, tint: 0xc2ab84, phase: 2.2 },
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
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'karst_millrace_channel',
        outlineXZ: Object.freeze([
          Object.freeze([toX(110.5), toZ(13.5)]),
          Object.freeze([toX(130.5), toZ(13.5)]),
          Object.freeze([toX(130.5), toZ(93.5)]),
          Object.freeze([toX(110.5), toZ(93.5)]),
        ]),
        bottomY: toY(2),
        levelY: toY(7.5),
        rimY: toY(14),
        waveM: 0.032,
      }),
      Object.freeze({
        id: 'headrace_sluice_trough',
        outlineXZ: Object.freeze([
          Object.freeze([toX(117), toZ(10)]),
          Object.freeze([toX(124), toZ(10)]),
          Object.freeze([toX(124), toZ(29.5)]),
          Object.freeze([toX(117), toZ(29.5)]),
        ]),
        bottomY: toY(37),
        levelY: toY(39.5),
        rimY: toY(41),
        waveM: 0.02,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'headrace_wheel_cascade',
        kind: 'pour',
        source: Object.freeze([toX(120.5), toY(39.5), toZ(29.5)]),
        receiver: 'karst_millrace_channel',
        landingXZ: Object.freeze([toX(120.5), toZ(43.0)]),
        widthM: 0.44,
      }),
    ]),
  });

  // 12. Build 3 Real Separable Axle-Centered Kinetic Sub-Meshes (zero double-offset)
  // Sub-mesh A: Giant Carved Travertine & Oak Karst Waterwheel (centered around X-axis axle)
  const wheelGrid = new VoxelCraftGrid(12, 36, 36, { voxelSizeMeters: VS });
  const wMid = 17.5;
  // Central iron-banded oak hub
  wheelGrid.box(0, 15, 15, 11, 20, 20, ironDark);
  wheelGrid.box(2, 14, 14, 9, 21, 21, timberDark);
  // Twin stone-and-timber rims + 12 radial paddles & 4 cross-spokes
  for (let y = 0; y < 36; y += 1) {
    for (let z = 0; z < 36; z += 1) {
      const dy = y - wMid;
      const dz = z - wMid;
      const dist = Math.hypot(dy, dz);
      // Twin outer shrouds (r = 12..15.5)
      if (dist >= 12.0 && dist <= 15.6) {
        wheelGrid.box(1, y, z, 2, y, z, travWall);
        wheelGrid.box(9, y, z, 10, y, z, travWall);
      }
      // Cross spokes connecting hub to shrouds
      if (dist <= 15.0 && (Math.abs(dy) <= 1.2 || Math.abs(dz) <= 1.2 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1.1)) {
        wheelGrid.box(2, y, z, 3, y, z, timberDark);
        wheelGrid.box(8, y, z, 9, y, z, timberDark);
      }
    }
  }
  // 12 bucket paddles spanning between the shrouds (r = 13..17.2)
  for (let k = 0; k < 12; k += 1) {
    const ang = (k * Math.PI * 2) / 12;
    for (let r = 13; r <= 17; r += 1) {
      const py = Math.round(wMid + Math.sin(ang) * r);
      const pz = Math.round(wMid + Math.cos(ang) * r);
      if (py >= 0 && py < 36 && pz >= 0 && pz < 36) {
        wheelGrid.box(2, py, pz, 9, py, pz, k % 2 === 0 ? timberOak : travTrim);
      }
    }
  }
  const wheelPivot = Object.freeze([toX(120.5), toY(AXLE_Y), toZ(MID_Z)]);

  // Sub-mesh B: Interior Oak-and-Iron Pit Drive Gear (centered around X-axis axle)
  const gearGrid = new VoxelCraftGrid(6, 16, 16, { voxelSizeMeters: VS });
  const gMid = 7.5;
  for (let y = 0; y < 16; y += 1) {
    for (let z = 0; z < 16; z += 1) {
      const dist = Math.hypot(y - gMid, z - gMid);
      if (dist <= 5.6) {
        gearGrid.box(1, y, z, 4, y, z, dist <= 2.4 ? ironDark : timberOak);
      }
    }
  }
  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI * 2) / 8;
    const py = Math.round(gMid + Math.sin(ang) * 6.5);
    const pz = Math.round(gMid + Math.cos(ang) * 6.5);
    if (py >= 0 && py < 16 && pz >= 0 && pz < 16) {
      gearGrid.box(1, py, pz, 4, py, pz, timberDark);
    }
  }
  const gearPivot = Object.freeze([toX(95.5), toY(AXLE_Y), toZ(MID_Z)]);

  // Sub-mesh C: Carved Upper Karst Runner Millstone (centered on vertical spindle, localMinY === 0)
  const runnerGrid = new VoxelCraftGrid(12, 4, 12, { voxelSizeMeters: VS });
  const rMid = 5.5;
  for (let x = 0; x < 12; x += 1) {
    for (let z = 0; z < 12; z += 1) {
      const dist = Math.hypot(x - rMid, z - rMid);
      if (dist <= 5.6) {
        const col = dist <= 1.6 ? ironDark : (x === 5 || z === 5 ? travTrim : millstoneCol);
        runnerGrid.box(x, 0, z, x, 3, z, col);
      }
    }
  }
  const runnerPivot = Object.freeze([toX(83.5), toY(25), toZ(49.5)]);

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
    waterLayout,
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
