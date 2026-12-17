/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/p4s2_camp_winch_cage_station.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c7_deepwell_biomes_and_living_npcs`:
 * `c7_dw_camp_winch_cage_station` (升降吊笼台 / Abyssal Iron-Winch Hoist Station).
 *
 * Deepwell lower-strata vertical shaft hoist and winch station architecture:
 * - Solid grounded cut-stone shaft collar, winch-house plinth, and stepped south loading approach
 *   facing +Z from y = 0 (`groundOffsetY = 0`).
 * - West bolted iron-and-oak A-frame headframe tower (`HEAD_TOP = 102`) with crown signal beacon,
 *   forged-iron miner elevator cage, continuous vertical hoist cables, and separable hinged iron
 *   cage gate (`hoist_cage_gate`).
 * - East reinforced stone-and-iron winch control hall with pitched riveted-iron roof, steam boiler
 *   furnace (`emissive_glow` 3x3x3 ember firebox) and chimney stack, brake-lever tally desk,
 *   iron-bound hoist-gear chest, and axle-centered separable rotating cable winch drum
 *   (`winch_cable_drum`) and main forged-iron drive gear (`winch_drive_gear`).
 * - East dry-carved brake-cooling stone water trough and condenser spout driven by strict v2
 *   `waterLayout` (2 pools + 1 coolant pour flow, zero baked static water voxels).
 * - Eight iron-mullioned observation windows (`glassPanes`), eight wind-break canvas curtains and
 *   red/amber hoist warning signal flags (`clothParts`), flush-connected signal beacon lamps
 *   (`emissive_glow`) and shaft warning rune plaque (`emissive_rune`), plus 3 separable kinetic
 *   sub-meshes (zero double-offset).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_camp_winch_cage_station';

const VS = 0.08; // 12.5 voxels/m
const W = 148; // 11.84m
const H = 112; // 8.96m
const D = 128; // 10.24m

const A = 20; // West outer edge (headframe shaft side)
const SHAFT_X1 = 58; // Boundary between shaft bay and winch hall
const B = 124; // East winch hall wall
const C = 20; // Rear wall (-Z)
const D_WALL = 88; // Front wall (+Z)
const PORCH_Z1 = 104; // Front timber loading deck edge
const MID_X = 72;
const MID_Z = 54;
const DOOR_X = 91; // Center of east winch-hall front portal
const SHAFT_CX = 39;
const SHAFT_CZ = 54;

const FLOOR_Y = 10; // 0.80m grounded cut-stone plinth
const PLATE_Y = 56; // 4.48m winch hall eave plate
const RIDGE_Y = 78; // 6.24m winch hall roof ridge
const HEAD_TOP = 100; // 8.00m headframe crown beam
const AXLE_Y = 24; // 1.92m winch drum & drive gear axle height

// Nominal occupied bounds midpoint (aligned dynamically via measureOccupied at build time)
const CX = 76;
const CZ = 63;

const DRUM_NODE = 'winch_cable_drum';
const GEAR_NODE = 'winch_drive_gear';
const GATE_NODE = 'hoist_cage_gate';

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
  mid: DOOR_X,
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'shaft_winch_control_hall',
      name: '深井绞盘司闸与蒸汽传动主厅',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({
        x0: SHAFT_X1 + 3,
        x1: B - 4,
        y0: FLOOR_Y + 1,
        y1: PLATE_Y - 2,
        z0: C + 4,
        z1: D_WALL - 4,
      }),
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'winch_hall_front_portal',
      face: '+z',
      x0: DOOR_X - 10,
      x1: DOOR_X + 10,
      y0: FLOOR_Y,
      y1: FLOOR_Y + 30,
      z: D_WALL,
      widthMeters: r3(20 * VS),
      heightMeters: r3(30 * VS),
      floorYMeters: r3(FLOOR_Y * VS),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_winch_brake_control',
    role: 'control',
    label: '扳动棘轮制动木杆操控深井绞盘升降',
    approachLocal: Object.freeze({ position: staticPos(84, FLOOR_Y, 64) }),
    contactLocal: Object.freeze({ position: staticPos(86, AXLE_Y, 46) }),
    exitLocal: Object.freeze({ position: staticPos(84, FLOOR_Y, 70) }),
  }),
  Object.freeze({
    id: 'sock_hoist_cage_gate',
    role: 'door',
    label: '拉起锻铁吊笼升降护门核验货物配平',
    approachLocal: Object.freeze({ position: staticPos(SHAFT_CX, FLOOR_Y, 72) }),
    contactLocal: Object.freeze({ position: staticPos(SHAFT_CX, FLOOR_Y + 12, 65) }),
    exitLocal: Object.freeze({ position: staticPos(SHAFT_CX, FLOOR_Y, 78) }),
  }),
  Object.freeze({
    id: 'sock_steam_boiler_station',
    role: 'station',
    label: '为蒸汽绞盘锅炉添煤升压并检修齿轮',
    approachLocal: Object.freeze({ position: staticPos(106, FLOOR_Y, 42) }),
    contactLocal: Object.freeze({ position: staticPos(113, FLOOR_Y + 10, 32) }),
    exitLocal: Object.freeze({ position: staticPos(102, FLOOR_Y, 48) }),
  }),
  Object.freeze({
    id: 'sock_hoist_gear_chest',
    role: 'storage',
    label: '开启铁箍缆绳号牌与矿具补给箱',
    approachLocal: Object.freeze({ position: staticPos(106, FLOOR_Y, 72) }),
    contactLocal: Object.freeze({ position: staticPos(114, FLOOR_Y + 6, 72) }),
    exitLocal: Object.freeze({ position: staticPos(102, FLOOR_Y, 72) }),
  }),
  Object.freeze({
    id: 'sock_brake_cooling_trough',
    role: 'water',
    label: '于东侧制动冷却水槽检查冷却水并汲水',
    approachLocal: Object.freeze({ position: staticPos(132, 2, 82) }),
    contactLocal: Object.freeze({ position: staticPos(132, 11, 70) }),
    exitLocal: Object.freeze({ position: staticPos(132, 2, 86) }),
  }),
  Object.freeze({
    id: 'sock_shaft_signal_beacon',
    role: 'light',
    label: '切换井架信号灯塔与深井警示符文牌',
    approachLocal: Object.freeze({ position: staticPos(SHAFT_CX, FLOOR_Y, PORCH_Z1 - 6) }),
    contactLocal: Object.freeze({ position: staticPos(SHAFT_CX, FLOOR_Y + 26, D_WALL) }),
    exitLocal: Object.freeze({ position: staticPos(SHAFT_CX, FLOOR_Y, PORCH_Z1) }),
  }),
  Object.freeze({
    id: 'sock_hoist_tally_ledger',
    role: 'text',
    label: '翻阅司闸考工师留下的百层绞盘升降规',
    approachLocal: Object.freeze({ position: staticPos(74, FLOOR_Y, 68) }),
    contactLocal: Object.freeze({ position: staticPos(68, FLOOR_Y + 11, 72) }),
    exitLocal: Object.freeze({ position: staticPos(78, FLOOR_Y, 68) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'deepwell_winch_cage_station',
  variantId: 'p4s2_camp_winch_cage_station',
  storageProfile: Object.freeze({
    kind: 'hoist_station_gear_chest',
    slots: 20,
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DRUM_NODE,
    node: DRUM_NODE,
    label: '主厅绕缆铸铁重型绞盘卷筒',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.95,
    phase: 0.0,
    pivot: staticVec3(85.5, AXLE_Y, 45.5),
  }),
  Object.freeze({
    id: GEAR_NODE,
    node: GEAR_NODE,
    label: '绞盘棘轮锻铁主传动大齿轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.95,
    phase: 0.25,
    pivot: staticVec3(98.5, AXLE_Y, 45.5),
  }),
  Object.freeze({
    id: GATE_NODE,
    node: GATE_NODE,
    label: '西侧锻铁运货吊笼铰链护门',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    range: Object.freeze([0, 1.35]),
    speed: 2.0,
    phase: 0.0,
    pivot: staticVec3(SHAFT_CX + 8.5, FLOOR_Y + 2, SHAFT_CZ + 10.5),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_winch_brake_control',
      kind: 'control',
      socket: 'sock_winch_brake_control',
      node: DRUM_NODE,
      at: staticVec3(85.5, AXLE_Y, 45.5),
    }),
    Object.freeze({
      id: 'port_hoist_cage_gate',
      kind: 'door',
      socket: 'sock_hoist_cage_gate',
      node: GATE_NODE,
      at: staticVec3(SHAFT_CX + 8.5, FLOOR_Y + 2, SHAFT_CZ + 10.5),
    }),
    Object.freeze({
      id: 'port_steam_boiler_station',
      kind: 'station',
      domain: 'hoisting',
      socket: 'sock_steam_boiler_station',
      node: GEAR_NODE,
      at: staticVec3(113, FLOOR_Y + 10, 32),
    }),
    Object.freeze({
      id: 'port_hoist_gear_chest',
      kind: 'storage',
      socket: 'sock_hoist_gear_chest',
      at: staticVec3(114, FLOOR_Y + 6, 72),
      slots: 20,
      accepts: Object.freeze(['iron_chains', 'hoist_tallies', 'coal_chunks', 'ore_crates']),
    }),
    Object.freeze({
      id: 'port_brake_cooling_trough',
      kind: 'water',
      socket: 'sock_brake_cooling_trough',
      at: staticVec3(132, 11, 70),
    }),
    Object.freeze({
      id: 'port_shaft_signal_beacon',
      kind: 'light',
      socket: 'sock_shaft_signal_beacon',
      at: staticVec3(SHAFT_CX, FLOOR_Y + 26, D_WALL),
    }),
    Object.freeze({
      id: 'port_hoist_tally_ledger',
      kind: 'text',
      socket: 'sock_hoist_tally_ledger',
      at: staticVec3(68, FLOOR_Y + 11, 72),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '升降吊笼台',
  nameEn: 'Abyssal Iron-Winch Hoist Station',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  familyId: 'deepwell_winch_cage_station',
  variantId: 'p4s2_camp_winch_cage_station',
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
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel, opts = {}) {
  const { alignY = 'bottom', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.72,
    metalness: 0.34,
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
  const ox = Number.isFinite(minX) ? (alignX === 'right' ? maxX : alignX === 'left' ? minX : (minX + maxX) * 0.5) : 0;
  const oy = Number.isFinite(minY) ? (alignY === 'top' ? maxY : alignY === 'center' ? (minY + maxY) * 0.5 : minY) : 0;
  const oz = Number.isFinite(minZ) ? (alignZ === 'front' ? maxZ : alignZ === 'back' ? minZ : (minZ + maxZ) * 0.5) : 0;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] -= ox;
      pos[i + 1] -= oy;
      pos[i + 2] -= oz;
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

function addSignalLantern(g, x, y, z, dxWall, dzWall, ironDark, brassBell, signalGlow) {
  const x0 = Math.min(x, x + dxWall);
  const x1 = Math.max(x, x + dxWall);
  const z0 = Math.min(z, z + dzWall);
  const z1 = Math.max(z, z + dzWall);
  g.box(x0, y + 3, z0, x1, y + 4, z1, ironDark);
  g.box(x - 1, y + 2, z - 1, x + 1, y + 2, z + 1, brassBell);
  g.box(x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, ironDark);
  g.box(x - 1, y - 1, z - 1, x - 1, y + 2, z - 1, ironDark);
  g.box(x + 1, y - 1, z + 1, x + 1, y + 2, z + 1, ironDark);
  g.box(x, y, z, x + 1, y + 1, z + 1, signalGlow, 'emissive_glow');
}

function carveIronWindowZ(g, wx, wy, zWall, dirZ, halfW, height, pal, windowDefs, id) {
  const zIn0 = dirZ > 0 ? zWall - 3 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 3;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;

  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  g.box(wx - halfW - 2, wy - 2, zWall, wx + halfW + 2, wy - 1, zOut2, pal.stoneLight);
  g.box(wx - halfW - 2, wy, zWall, wx - halfW - 1, wy + height + 1, zOut1, pal.ironDark);
  g.box(wx + halfW + 1, wy, zWall, wx + halfW + 2, wy + height + 1, zOut1, pal.ironDark);
  g.box(wx - halfW - 2, wy + height + 1, zWall, wx + halfW + 2, wy + height + 2, zOut2, pal.ironDark);
  g.box(wx, wy, zWall, wx, wy + height, zOut1, pal.ironSteel);
  g.box(wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5), zOut1, pal.ironSteel);

  windowDefs.push({
    id,
    axis: 'z',
    x0: wx - halfW + 1,
    x1: wx + halfW - 1,
    y0: wy + 1,
    y1: wy + height - 1,
    z0: zWall - dirZ,
    z1: zWall - dirZ,
  });
}

function carveIronWindowX(g, wz, wy, xWall, dirX, halfW, height, pal, windowDefs, id) {
  const xIn0 = dirX > 0 ? xWall - 3 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 3;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;

  g.clearBox(xIn0, wy, wz - halfW, xIn1, wy + height, wz + halfW);

  g.box(xWall, wy - 2, wz - halfW - 2, xOut2, wy - 1, wz + halfW + 2, pal.stoneLight);
  g.box(xWall, wy, wz - halfW - 2, xOut1, wy + height + 1, wz - halfW - 1, pal.ironDark);
  g.box(xWall, wy, wz + halfW + 1, xOut1, wy + height + 1, wz + halfW + 2, pal.ironDark);
  g.box(xWall, wy + height + 1, wz - halfW - 2, xOut2, wy + height + 2, wz + halfW + 2, pal.ironDark);
  g.box(xWall, wy, wz, xOut1, wy + height, wz, pal.ironSteel);
  g.box(xWall, wy + Math.floor(height * 0.5), wz - halfW, xOut1, wy + Math.floor(height * 0.5), wz + halfW, pal.ironSteel);

  windowDefs.push({
    id,
    axis: 'x',
    x0: xWall - dirX,
    x1: xWall - dirX,
    y0: wy + 1,
    y1: wy + height - 1,
    z0: wz - halfW + 1,
    z1: wz + halfW - 1,
  });
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  // Immediate integer-evaluated painted surface palette (legal surfaces, high color richness)
  const stoneDark = paint('ashlar', 0x383d45);
  const stoneMid = paint('ashlar', 0x545b66);
  const stoneLight = paint('ashlar', 0x7c8490);
  const timberDark = paint('timber', 0x422d1e);
  const timberMid = paint('timber', 0x66462e);
  const timberWarm = paint('timber', 0x87603e);
  const ironDark = paint('metal', 0x242930);
  const ironMid = paint('metal', 0x424a56);
  const ironSteel = paint('metal', 0x6d7786);
  const roofSlate = paint('tile', 0x363e4a);
  const roofTrim = paint('tile', 0x4f5a6a);
  const brassBell = paint('metal', 0xb88b44);
  const canvasSand = paint('plaster', 0xb0a388);
  const signalRed = paint('silk', 0xa63428);
  const signalGlow = 0xffb84d;
  const warnRune = 0x5ce0ff;

  const pal = {
    stoneDark,
    stoneMid,
    stoneLight,
    timberDark,
    timberMid,
    timberWarm,
    ironDark,
    ironMid,
    ironSteel,
    roofSlate,
    roofTrim,
    brassBell,
    canvasSand,
    signalRed,
  };

  const windowDefs = [];

  // 1. Solid Grounded Cut-Stone Shaft Collar, Winch-House Plinth & Loading Deck (y = 0..FLOOR_Y-1)
  g.box(A - 4, 0, C - 4, B + 4, 3, PORCH_Z1 + 2, stoneDark);
  g.box(A - 2, 4, C - 2, B + 2, FLOOR_Y - 2, PORCH_Z1 + 1, stoneMid);
  g.box(A - 3, FLOOR_Y - 1, C - 3, B + 3, FLOOR_Y - 1, PORCH_Z1 + 2, stoneLight);
  // Heavy bolted oak loading deck & winch-hall floor flush at y = FLOOR_Y - 1
  g.box(A + 2, FLOOR_Y - 1, C + 2, B - 2, FLOOR_Y - 1, PORCH_Z1 - 1, timberMid);

  // Smooth 1:2 rise/run cut-stone entrance steps on +Z leading to both shaft deck and winch hall
  for (let s = 0; s < 5; s += 1) {
    const stepTop = FLOOR_Y - 2 - s * 2;
    const z0 = PORCH_Z1 + 2 + s * 2;
    const z1 = z0 + 1;
    g.box(DOOR_X - 13, 0, z0, DOOR_X + 13, Math.max(0, stepTop), z1, s % 2 === 0 ? stoneLight : stoneMid);
    g.box(SHAFT_CX - 11, 0, z0, SHAFT_CX + 11, Math.max(0, stepTop), z1, s % 2 === 0 ? stoneLight : stoneMid);
  }
  // Cheek walls flanking front steps
  g.box(DOOR_X - 16, 0, PORCH_Z1 + 2, DOOR_X - 14, FLOOR_Y + 2, PORCH_Z1 + 11, stoneDark);
  g.box(DOOR_X + 14, 0, PORCH_Z1 + 2, DOOR_X + 16, FLOOR_Y + 2, PORCH_Z1 + 11, stoneDark);
  g.box(SHAFT_CX - 14, 0, PORCH_Z1 + 2, SHAFT_CX - 12, FLOOR_Y + 2, PORCH_Z1 + 11, stoneDark);
  g.box(SHAFT_CX + 12, 0, PORCH_Z1 + 2, SHAFT_CX + 14, FLOOR_Y + 2, PORCH_Z1 + 11, stoneDark);

  // 2. West Shaft Headframe Tower & Forged-Iron Elevator Cage (x = A..SHAFT_X1)
  // Grounded stone collar walls around the shaft wellhead
  g.box(SHAFT_CX - 15, FLOOR_Y, SHAFT_CZ - 15, SHAFT_CX + 15, FLOOR_Y + 4, SHAFT_CZ - 12, stoneDark);
  g.box(SHAFT_CX - 15, FLOOR_Y, SHAFT_CZ - 15, SHAFT_CX - 12, FLOOR_Y + 4, SHAFT_CZ + 15, stoneDark);
  g.box(SHAFT_CX + 12, FLOOR_Y, SHAFT_CZ - 15, SHAFT_CX + 15, FLOOR_Y + 4, SHAFT_CZ + 15, stoneDark);
  // Dark recessed iron shaft grate pad at FLOOR_Y
  g.box(SHAFT_CX - 11, FLOOR_Y - 1, SHAFT_CZ - 11, SHAFT_CX + 11, FLOOR_Y, SHAFT_CZ + 11, ironDark);

  // 4 Towering Bolted Timber-and-Iron Headframe Legs rising from FLOOR_Y to HEAD_TOP (100)
  const legCoords = [
    [SHAFT_CX - 13, SHAFT_CZ - 13],
    [SHAFT_CX + 13, SHAFT_CZ - 13],
    [SHAFT_CX - 13, SHAFT_CZ + 13],
    [SHAFT_CX + 13, SHAFT_CZ + 13],
  ];
  for (const [lx, lz] of legCoords) {
    g.box(lx - 2, FLOOR_Y, lz - 2, lx + 2, FLOOR_Y + 8, lz + 2, stoneLight);
    g.box(lx - 1, FLOOR_Y + 8, lz - 1, lx + 1, HEAD_TOP, lz + 1, timberDark);
    // Bolted iron reinforcement straps every 16 voxels
    for (let sy = FLOOR_Y + 16; sy < HEAD_TOP; sy += 16) {
      g.box(lx - 2, sy, lz - 2, lx + 2, sy + 2, lz + 2, ironDark);
    }
  }
  // Horizontal headframe cross-bracing rings
  for (const ry of [FLOOR_Y + 34, FLOOR_Y + 56, HEAD_TOP - 12, HEAD_TOP - 2]) {
    g.box(SHAFT_CX - 14, ry, SHAFT_CZ - 14, SHAFT_CX + 14, ry + 2, SHAFT_CZ - 12, ironMid);
    g.box(SHAFT_CX - 14, ry, SHAFT_CZ + 12, SHAFT_CX + 14, ry + 2, SHAFT_CZ + 14, ironMid);
    g.box(SHAFT_CX - 14, ry, SHAFT_CZ - 14, SHAFT_CX - 12, ry + 2, SHAFT_CZ + 14, ironMid);
    g.box(SHAFT_CX + 12, ry, SHAFT_CZ - 14, SHAFT_CX + 14, ry + 2, SHAFT_CZ + 14, ironMid);
  }
  // Crown beam platform, top sheave pulley wheel & headframe rooflet
  g.box(SHAFT_CX - 16, HEAD_TOP, SHAFT_CZ - 16, SHAFT_CX + 16, HEAD_TOP + 2, SHAFT_CZ + 16, ironDark);
  g.box(SHAFT_CX - 17, HEAD_TOP + 3, SHAFT_CZ - 17, SHAFT_CX + 17, HEAD_TOP + 4, SHAFT_CZ + 17, roofSlate);
  // Sheave crown pulley wheel mounted under crown beam
  g.box(SHAFT_CX - 2, HEAD_TOP - 11, SHAFT_CZ - 7, SHAFT_CX + 2, HEAD_TOP - 1, SHAFT_CZ + 7, ironSteel);
  g.box(SHAFT_CX - 3, HEAD_TOP - 7, SHAFT_CZ - 2, SHAFT_CX + 3, HEAD_TOP - 5, SHAFT_CZ + 2, brassBell);

  // Forged-Iron Miner Elevator Cage resting at shaft landing (FLOOR_Y..FLOOR_Y+28)
  g.box(SHAFT_CX - 9, FLOOR_Y + 1, SHAFT_CZ - 9, SHAFT_CX + 9, FLOOR_Y + 2, SHAFT_CZ + 9, timberDark);
  g.box(SHAFT_CX - 10, FLOOR_Y + 26, SHAFT_CZ - 10, SHAFT_CX + 10, FLOOR_Y + 28, SHAFT_CZ + 10, ironDark);
  // Cage vertical corner posts & rear/side iron bars (front +Z left open for kinetic cage gate)
  for (const [cx, cz] of [
    [SHAFT_CX - 9, SHAFT_CZ - 9],
    [SHAFT_CX + 9, SHAFT_CZ - 9],
    [SHAFT_CX - 9, SHAFT_CZ + 9],
    [SHAFT_CX + 9, SHAFT_CZ + 9],
  ]) {
    g.box(cx, FLOOR_Y + 2, cz, cx + 1, FLOOR_Y + 26, cz + 1, ironDark);
  }
  for (let bx = SHAFT_CX - 6; bx <= SHAFT_CX + 6; bx += 4) {
    g.box(bx, FLOOR_Y + 3, SHAFT_CZ - 9, bx, FLOOR_Y + 25, SHAFT_CZ - 9, ironSteel);
  }
  for (let bz = SHAFT_CZ - 6; bz <= SHAFT_CZ + 6; bz += 4) {
    g.box(SHAFT_CX - 9, FLOOR_Y + 3, bz, SHAFT_CX - 9, FLOOR_Y + 25, bz, ironSteel);
    g.box(SHAFT_CX + 9, FLOOR_Y + 3, bz, SHAFT_CX + 9, FLOOR_Y + 25, bz, ironSteel);
  }
  // Continuous heavy hoist iron cable from cage roof up to crown sheave wheel (ZERO detached cells)
  g.box(SHAFT_CX - 1, FLOOR_Y + 28, SHAFT_CZ - 1, SHAFT_CX + 1, HEAD_TOP - 6, SHAFT_CZ + 1, ironDark);
  // Angled cable guide beam spanning from crown beam east into winch hall roof
  for (let step = 0; step <= 26; step += 1) {
    const gx = SHAFT_CX + 2 + step;
    const gy = HEAD_TOP - 8 - Math.round((step / 26) * 28);
    g.box(gx, gy, SHAFT_CZ - 1, gx + 1, gy + 1, SHAFT_CZ + 1, ironDark);
  }

  // Headframe Front Warning Rune Plaque (`emissive_rune` >= 2x2x2) & Crown Signal Beacon (`emissive_glow`)
  g.box(SHAFT_CX - 4, FLOOR_Y + 32, SHAFT_CZ + 12, SHAFT_CX + 4, FLOOR_Y + 38, SHAFT_CZ + 15, stoneDark);
  g.box(SHAFT_CX - 2, FLOOR_Y + 34, SHAFT_CZ + 14, SHAFT_CX + 1, FLOOR_Y + 36, SHAFT_CZ + 15, warnRune, 'emissive_rune');
  // Crown Signal Beacon Lanterns atop headframe rooflet
  g.box(SHAFT_CX - 3, HEAD_TOP + 5, SHAFT_CZ - 3, SHAFT_CX + 3, HEAD_TOP + 6, SHAFT_CZ + 3, ironDark);
  g.box(SHAFT_CX - 2, HEAD_TOP + 7, SHAFT_CZ - 2, SHAFT_CX + 1, HEAD_TOP + 10, SHAFT_CZ + 1, signalGlow, 'emissive_glow');
  g.box(SHAFT_CX - 3, HEAD_TOP + 11, SHAFT_CZ - 3, SHAFT_CX + 3, HEAD_TOP + 11, SHAFT_CZ + 3, brassBell);

  // 3. East Reinforced Stone-and-Iron Winch Control Hall (x = SHAFT_X1..B, z = C..D_WALL)
  const WALL_T = 3;
  // Lower cut-stone dado (y = FLOOR_Y..FLOOR_Y+14)
  g.box(SHAFT_X1, FLOOR_Y, C, B, FLOOR_Y + 14, C + WALL_T, stoneDark);
  g.box(SHAFT_X1, FLOOR_Y, D_WALL - WALL_T, B, FLOOR_Y + 14, D_WALL, stoneDark);
  g.box(SHAFT_X1, FLOOR_Y, C, SHAFT_X1 + WALL_T, FLOOR_Y + 14, D_WALL, stoneDark);
  g.box(B - WALL_T, FLOOR_Y, C, B, FLOOR_Y + 14, D_WALL, stoneDark);
  // Belt course
  g.box(SHAFT_X1 - 1, FLOOR_Y + 15, C - 1, B + 1, FLOOR_Y + 16, C + WALL_T, stoneLight);
  g.box(SHAFT_X1 - 1, FLOOR_Y + 15, D_WALL - WALL_T, B + 1, FLOOR_Y + 16, D_WALL + 1, stoneLight);
  g.box(SHAFT_X1 - 1, FLOOR_Y + 15, C - 1, SHAFT_X1 + WALL_T, FLOOR_Y + 16, D_WALL + 1, stoneLight);
  g.box(B - WALL_T, FLOOR_Y + 15, C - 1, B + 1, FLOOR_Y + 16, D_WALL + 1, stoneLight);
  // Upper stone walls (y = FLOOR_Y+17..PLATE_Y)
  g.box(SHAFT_X1, FLOOR_Y + 17, C, B, PLATE_Y, C + WALL_T, stoneMid);
  g.box(SHAFT_X1, FLOOR_Y + 17, D_WALL - WALL_T, B, PLATE_Y, D_WALL, stoneMid);
  g.box(SHAFT_X1, FLOOR_Y + 17, C, SHAFT_X1 + WALL_T, PLATE_Y, D_WALL, stoneMid);
  g.box(B - WALL_T, FLOOR_Y + 17, C, B, PLATE_Y, D_WALL, stoneMid);
  // Heavy riveted iron corner pilasters & eave beams
  for (const [cx, cz] of [[SHAFT_X1, C], [B, C], [SHAFT_X1, D_WALL], [B, D_WALL]]) {
    g.box(cx - 1, FLOOR_Y, cz - 1, cx + 1, PLATE_Y, cz + 1, ironDark);
  }
  g.box(SHAFT_X1 - 1, PLATE_Y - 2, C - 1, B + 1, PLATE_Y, C + 1, ironDark);
  g.box(SHAFT_X1 - 1, PLATE_Y - 2, D_WALL - 1, B + 1, PLATE_Y, D_WALL + 1, ironDark);

  // Rear (-Z) Buttressed Stone Piers
  const rearFrame = wallFrame(g, 'rear', C);
  steppedPier(rearFrame, {
    center: SHAFT_X1 + 16,
    base: 0,
    spring: FLOOR_Y + 28,
    half: 3,
    stone: stoneDark,
    trim: stoneLight,
  });
  steppedPier(rearFrame, {
    center: B - 16,
    base: 0,
    spring: FLOOR_Y + 28,
    half: 3,
    stone: stoneDark,
    trim: stoneLight,
  });

  // Front (+Z) Winch Hall Portal Arch & Covered Timber Loading Canopy
  const frontFrame = wallFrame(g, 'front', D_WALL + 1);
  archRing(frontFrame, {
    center: DOOR_X,
    spring: FLOOR_Y + 22,
    radius: 11,
    thickness: 2,
    depth: 2,
    stone: stoneLight,
    joint: stoneDark,
    key: brassBell,
  });
  g.clearBox(DOOR_X - 10, FLOOR_Y, D_WALL - 6, DOOR_X + 10, FLOOR_Y + 30, D_WALL + 2);
  g.box(DOOR_X - 12, FLOOR_Y, D_WALL - 3, DOOR_X - 11, FLOOR_Y + 31, D_WALL + 1, ironDark);
  g.box(DOOR_X + 11, FLOOR_Y, D_WALL - 3, DOOR_X + 12, FLOOR_Y + 31, D_WALL + 1, ironDark);
  g.box(DOOR_X - 12, FLOOR_Y + 31, D_WALL - 3, DOOR_X + 12, FLOOR_Y + 33, D_WALL + 1, ironDark);

  // Front Loading Deck Canopy Posts & Roof (+Z, z = D_WALL..PORCH_Z1)
  for (const px of [SHAFT_X1 + 2, DOOR_X - 16, DOOR_X + 16, B - 2]) {
    g.box(px - 1, FLOOR_Y, PORCH_Z1 - 2, px + 1, PLATE_Y - 12, PORCH_Z1, timberDark);
    g.box(px - 2, FLOOR_Y, PORCH_Z1 - 3, px + 2, FLOOR_Y + 3, PORCH_Z1 + 1, stoneLight);
  }
  g.box(SHAFT_X1, PLATE_Y - 13, PORCH_Z1 - 3, B, PLATE_Y - 10, PORCH_Z1 + 1, ironDark);
  for (let dz = 0; dz <= 18; dz += 1) {
    const ry = PLATE_Y - 4 - Math.round((dz / 18) * 8);
    g.box(SHAFT_X1 - 2, ry, D_WALL + dz, B + 2, ry + 1, D_WALL + dz, dz % 4 === 0 ? roofTrim : roofSlate);
  }

  // 4. Pitched Riveted-Iron Roof Over East Winch Control Hall
  const halfSpanZ = Math.floor((D_WALL - C) / 2) + 4; // 38
  for (let dz = 0; dz <= halfSpanZ; dz += 1) {
    const rise = Math.round(((halfSpanZ - dz) / halfSpanZ) * (RIDGE_Y - PLATE_Y));
    const ry = PLATE_Y + rise;
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    const col = dz % 5 === 0 ? ironDark : dz % 3 === 0 ? roofTrim : roofSlate;
    if (zN >= C - 4) g.box(SHAFT_X1 - 3, ry, zN, B + 4, ry + 2, zN, col);
    if (zS <= D_WALL + 4) g.box(SHAFT_X1 - 3, ry, zS, B + 4, ry + 2, zS, col);
  }
  // Fill East & West Gable Triangles of Winch Hall
  for (let gy = PLATE_Y; gy <= RIDGE_Y; gy += 1) {
    const frac = (RIDGE_Y - gy) / (RIDGE_Y - PLATE_Y);
    const span = Math.max(1, Math.round(frac * (D_WALL - C) * 0.5));
    g.box(SHAFT_X1, gy, MID_Z - span, SHAFT_X1 + 2, gy, MID_Z + span, stoneMid);
    g.box(B - 2, gy, MID_Z - span, B, gy, MID_Z + span, stoneMid);
  }
  g.box(SHAFT_X1 - 4, RIDGE_Y, MID_Z - 2, B + 5, RIDGE_Y + 3, MID_Z + 2, ironDark);
  // Interior Tie-Beams at exact X positions for flush-connected hanging lamps
  for (const bx of [SHAFT_X1 + 18, B - 18]) {
    g.box(bx - 1, PLATE_Y - 3, C + 2, bx + 1, PLATE_Y - 1, D_WALL - 2, ironDark);
  }

  // 5. Eight Iron-Mullioned Control-Room Observation Windows Across All 4 Facades
  carveIronWindowZ(g, SHAFT_X1 + 14, FLOOR_Y + 18, D_WALL, 1, 5, 11, pal, windowDefs, 'win_front_w');
  carveIronWindowZ(g, B - 14, FLOOR_Y + 18, D_WALL, 1, 5, 11, pal, windowDefs, 'win_front_e');
  carveIronWindowZ(g, SHAFT_X1 + 22, FLOOR_Y + 18, C, -1, 5, 11, pal, windowDefs, 'win_rear_w');
  carveIronWindowZ(g, B - 22, FLOOR_Y + 18, C, -1, 5, 11, pal, windowDefs, 'win_rear_e');
  carveIronWindowX(g, C + 20, FLOOR_Y + 18, SHAFT_X1, -1, 5, 11, pal, windowDefs, 'win_west_n');
  carveIronWindowX(g, D_WALL - 20, FLOOR_Y + 18, SHAFT_X1, -1, 5, 11, pal, windowDefs, 'win_west_s');
  carveIronWindowX(g, C + 20, FLOOR_Y + 18, B, 1, 5, 11, pal, windowDefs, 'win_east_n');
  carveIronWindowX(g, D_WALL - 20, FLOOR_Y + 18, B, 1, 5, 11, pal, windowDefs, 'win_east_s');

  // 6. Exterior East (+X): Dry-Carved Brake-Cooling Stone Water Trough & Condenser Spout
  // Grounded stone basin (x = B+1..140, z = 44..78, ZERO baked static water voxels!)
  g.box(B + 1, 0, 44, 140, 5, 78, stoneDark);
  g.box(B + 1, 6, 44, 140, 14, 78, stoneMid);
  g.box(B + 1, 14, 44, 140, 15, 78, stoneLight);
  g.clearBox(B + 4, 7, 47, 137, 15, 75);
  g.box(B + 4, 6, 47, 137, 6, 75, ironDark);
  // Elevated condenser cooling spout trough emerging from east wall (y = 22..26, z = 58..64)
  g.box(B, 22, 58, B + 8, 25, 64, ironDark);
  g.clearBox(B + 1, 24, 59, B + 8, 26, 63);

  // 7. Walkable Winch Control Hall Interior: Masonry Piers, Steam Boiler, Tally Desk & Gear Chest
  // Twin heavy masonry winch-axle bearing piers (flanking kinetic drum & drive gear at AXLE_Y = 24)
  g.box(72, FLOOR_Y, 41, 77, AXLE_Y + 3, 50, stoneDark);
  g.box(102, FLOOR_Y, 41, 107, AXLE_Y + 3, 50, stoneDark);
  // Static iron bearing caps & connecting axle shaft
  g.box(73, AXLE_Y - 1, 44, 106, AXLE_Y + 1, 47, ironSteel);
  // Operator ratchet brake-lever stand south of winch drum
  g.box(82, FLOOR_Y, 55, 89, FLOOR_Y + 8, 59, ironDark);
  g.box(85, FLOOR_Y + 8, 57, 86, FLOOR_Y + 18, 58, timberWarm);
  g.box(84, FLOOR_Y + 17, 56, 87, FLOOR_Y + 19, 59, signalRed);

  // North-East Coal-Fired Steam Hoist Boiler Furnace (`emissive_glow` 3x3x3 firebox) & Chimney Stack
  g.box(109, FLOOR_Y, 24, 120, FLOOR_Y + 24, 36, ironDark);
  g.box(108, FLOOR_Y + 22, 23, 121, FLOOR_Y + 24, 37, brassBell);
  g.clearBox(109, FLOOR_Y + 4, 27, 113, FLOOR_Y + 11, 33);
  g.box(110, FLOOR_Y + 4, 28, 113, FLOOR_Y + 8, 31, signalGlow, 'emissive_glow');
  // Continuous iron steam chimney rising cleanly through roof to y = 88
  g.box(112, FLOOR_Y + 24, 27, 118, 88, 33, ironMid);
  g.box(111, 86, 26, 119, 88, 34, brassBell);

  // South-West Operator Tally-Board Desk & Hoist Regulation Ledger (x = 64..74, z = 66..78)
  g.box(64, FLOOR_Y, 66, 74, FLOOR_Y + 9, 78, timberDark);
  g.box(63, FLOOR_Y + 10, 65, 75, FLOOR_Y + 11, 79, timberWarm);
  g.box(66, FLOOR_Y + 12, 70, 71, FLOOR_Y + 13, 75, canvasSand);

  // South-East Iron-Bound Hoist-Gear & Ore-Tally Supply Chest (x = 108..120, z = 66..78)
  g.box(108, FLOOR_Y, 66, 120, FLOOR_Y + 8, 78, timberDark);
  g.box(108, FLOOR_Y + 9, 66, 120, FLOOR_Y + 10, 78, timberWarm);
  g.box(108, FLOOR_Y + 2, 66, 120, FLOOR_Y + 3, 78, ironDark);
  g.box(107, FLOOR_Y + 6, 70, 108, FLOOR_Y + 9, 74, brassBell);

  // Flush-Connected Interior Hanging Signal Lanterns mounted directly on tie-beams (ZERO detached cells)
  for (const lx of [SHAFT_X1 + 18, B - 18]) {
    g.box(lx, FLOOR_Y + 34, MID_Z + 12, lx, PLATE_Y - 1, MID_Z + 12, ironDark);
    g.box(lx - 2, FLOOR_Y + 33, MID_Z + 10, lx + 2, FLOOR_Y + 34, MID_Z + 14, brassBell);
    g.box(lx - 1, FLOOR_Y + 30, MID_Z + 11, lx + 1, FLOOR_Y + 32, MID_Z + 13, signalGlow, 'emissive_glow');
    g.box(lx - 2, FLOOR_Y + 28, MID_Z + 10, lx + 2, FLOOR_Y + 29, MID_Z + 14, ironDark);
  }

  // 8. Exterior Signal Lanterns (`emissive_glow` >= 2x2x2, flush-connected brackets)
  addSignalLantern(g, DOOR_X - 14, FLOOR_Y + 24, D_WALL + 2, 0, -2, ironDark, brassBell, signalGlow);
  addSignalLantern(g, DOOR_X + 14, FLOOR_Y + 24, D_WALL + 2, 0, -2, ironDark, brassBell, signalGlow);
  addSignalLantern(g, DOOR_X, FLOOR_Y + 26, C - 2, 0, 2, ironDark, brassBell, signalGlow);
  addSignalLantern(g, B + 2, FLOOR_Y + 28, MID_Z, -2, 0, ironDark, brassBell, signalGlow);

  // Measure actual occupied bounds for exact channel & kinetic alignment
  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 9. Eight Iron-Mullioned Observation Window Glass Panes (positive 2-tuple size)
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
        tint: 0xd8e4ec,
        opacity: 0.44,
      });
    })
  );

  // 10. Eight Wind-Break Canvas Curtains & Hoist Warning Signal Flags (clothParts)
  const clothSpecs = [
    { id: 'loading_deck_curtain_w', x: DOOR_X - 16, y: PLATE_Y - 12, z: PORCH_Z1 + 0.8, w: 0.72, h: 1.55, tint: 0x9e9278, pin: 'top', phase: 0.0 },
    { id: 'loading_deck_curtain_e', x: DOOR_X + 16, y: PLATE_Y - 12, z: PORCH_Z1 + 0.8, w: 0.72, h: 1.55, tint: 0x9e9278, pin: 'top', phase: 0.6 },
    { id: 'portal_wind_curtain_w', x: DOOR_X - 6, y: FLOOR_Y + 29, z: D_WALL + 0.8, w: 0.54, h: 1.7, tint: 0x69604f, pin: 'top', phase: 1.1 },
    { id: 'portal_wind_curtain_e', x: DOOR_X + 6, y: FLOOR_Y + 29, z: D_WALL + 0.8, w: 0.54, h: 1.7, tint: 0x69604f, pin: 'top', phase: 1.7 },
    { id: 'headframe_signal_flag_w', x: SHAFT_CX - 14, y: HEAD_TOP - 8, z: SHAFT_CZ + 14.5, w: 0.68, h: 1.45, tint: 0xa63428, pin: 'top', phase: 0.4 },
    { id: 'headframe_signal_flag_e', x: SHAFT_CX + 14, y: HEAD_TOP - 8, z: SHAFT_CZ + 14.5, w: 0.68, h: 1.45, tint: 0xd9962b, pin: 'top', phase: 1.4 },
    { id: 'rear_warning_banner_w', x: SHAFT_X1 + 22, y: PLATE_Y - 4, z: C - 1.4, w: 0.66, h: 1.3, tint: 0xa63428, pin: 'top', phase: 0.8 },
    { id: 'rear_warning_banner_e', x: B - 22, y: PLATE_Y - 4, z: C - 1.4, w: 0.66, h: 1.3, tint: 0xd9962b, pin: 'top', phase: 2.0 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((cp) =>
      Object.freeze({
        id: cp.id,
        position: Object.freeze([toX(cp.x), r4(toY(cp.y) - cp.h * 0.5), toZ(cp.z)]),
        size: Object.freeze([cp.w, cp.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: 0.08,
        phase: cp.phase,
      })
    )
  );

  // 11. Strict v2 waterLayout inside the dry-carved East brake-cooling stone trough & condenser spout
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'brake_cooling_trough',
        outlineXZ: Object.freeze([
          Object.freeze([toX(B + 4.5), toZ(47.5)]),
          Object.freeze([toX(136.5), toZ(47.5)]),
          Object.freeze([toX(136.5), toZ(74.5)]),
          Object.freeze([toX(B + 4.5), toZ(74.5)]),
        ]),
        bottomY: toY(7),
        levelY: toY(12.2),
        rimY: toY(15),
        waveM: 0.022,
      }),
      Object.freeze({
        id: 'condenser_spout_basin',
        outlineXZ: Object.freeze([
          Object.freeze([toX(B + 1.5), toZ(59.5)]),
          Object.freeze([toX(B + 7.5), toZ(59.5)]),
          Object.freeze([toX(B + 7.5), toZ(62.5)]),
          Object.freeze([toX(B + 1.5), toZ(62.5)]),
        ]),
        bottomY: toY(24),
        levelY: toY(25.2),
        rimY: toY(26),
        waveM: 0.014,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'brake_coolant_pour',
        kind: 'pour',
        source: Object.freeze([toX(B + 7.5), toY(25.2), toZ(61.0)]),
        receiver: 'brake_cooling_trough',
        landingXZ: Object.freeze([toX(B + 10.0), toZ(61.0)]),
        widthM: 0.22,
      }),
    ]),
  });

  // 12. Build 3 Separable Kinetic Sub-Meshes (axle-centered / hinge-aligned, zero double-offset)
  // Sub-mesh A: Cable-Wound Heavy Iron Winch Drum (centered around X-axis axle at AXLE_Y)
  const drumGrid = new VoxelCraftGrid(18, 16, 16, { voxelSizeMeters: VS });
  const dMid = 7.5;
  for (let y = 0; y < 16; y += 1) {
    for (let z = 0; z < 16; z += 1) {
      const dist = Math.hypot(y - dMid, z - dMid);
      if (dist <= 7.2) {
        // End flanges (x = 0..1 and x = 16..17)
        drumGrid.box(0, y, z, 1, y, z, ironDark);
        drumGrid.box(16, y, z, 17, y, z, ironDark);
      }
      if (dist <= 5.4) {
        // Ribbed cable-wound drum barrel
        for (let x = 2; x <= 15; x += 1) {
          drumGrid.set(x, y, z, x % 2 === 0 ? ironMid : brassBell);
        }
      }
    }
  }
  const drumPivot = Object.freeze([toX(85.5), toY(AXLE_Y), toZ(45.5)]);

  // Sub-mesh B: Main Forged-Iron Ratchet Drive Gear (centered around X-axis axle at AXLE_Y)
  const gearGrid = new VoxelCraftGrid(4, 20, 20, { voxelSizeMeters: VS });
  const gMid = 9.5;
  for (let y = 0; y < 20; y += 1) {
    for (let z = 0; z < 20; z += 1) {
      const dist = Math.hypot(y - gMid, z - gMid);
      if (dist <= 7.2 && (dist <= 3.0 || dist >= 5.2 || Math.abs(y - gMid) <= 1.1 || Math.abs(z - gMid) <= 1.1)) {
        gearGrid.box(0, y, z, 3, y, z, dist <= 2.6 ? brassBell : ironDark);
      }
    }
  }
  for (let k = 0; k < 12; k += 1) {
    const ang = (k * Math.PI * 2) / 12;
    const py = Math.round(gMid + Math.sin(ang) * 8.4);
    const pz = Math.round(gMid + Math.cos(ang) * 8.4);
    if (py >= 0 && py < 20 && pz >= 0 && pz < 20) {
      gearGrid.box(0, py, pz, 3, py, pz, ironSteel);
    }
  }
  const gearPivot = Object.freeze([toX(98.5), toY(AXLE_Y), toZ(45.5)]);

  // Sub-mesh C: Hinged Forged-Iron Miner Elevator Cage Gate (pivoted at right front cage corner, localMinY === 0)
  const gateGrid = new VoxelCraftGrid(18, 22, 2, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 17, 1, 1, ironDark);
  gateGrid.box(0, 20, 0, 17, 21, 1, ironDark);
  gateGrid.box(0, 10, 0, 17, 11, 1, ironDark);
  for (let gx = 0; gx <= 17; gx += 3) {
    gateGrid.box(gx, 0, 0, gx, 21, 1, gx === 0 || gx === 17 ? ironDark : ironSteel);
  }
  gateGrid.box(2, 9, 1, 4, 12, 1, brassBell);
  const gatePivot = Object.freeze([toX(SHAFT_CX + 8.5), toY(FLOOR_Y + 2), toZ(SHAFT_CZ + 10.5)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: drumPivot }),
    Object.freeze({ ...kineticParts[1], pivot: gearPivot }),
    Object.freeze({ ...kineticParts[2], pivot: gatePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.76,
    metalness: 0.34,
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

  const drumNode = buildKineticSubNode(DRUM_NODE, drumGrid, drumPivot, lodLevel, {
    alignY: 'center',
  });
  const gearNode = buildKineticSubNode(GEAR_NODE, gearGrid, gearPivot, lodLevel, {
    alignY: 'center',
  });
  const gateNode = buildKineticSubNode(GATE_NODE, gateGrid, gatePivot, lodLevel, {
    alignX: 'right',
    alignY: 'bottom',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    drumNode,
    gearNode,
    gateNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    const found = handle.object3D.children.find((c) => c?.name === targetName);
    if (found) return found;
    return prevGetByName ? prevGetByName(targetName) : null;
  };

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
