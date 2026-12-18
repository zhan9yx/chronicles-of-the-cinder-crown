/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/p4s2_camp_winch_cage_station.js
 * Phase 4 S2 Mastercraft upgrade module (Upgraded to Unified Variant B 0.0625m) for `pack_c7_deepwell_biomes_and_living_npcs`:
 * `c7_dw_camp_winch_cage_station` (升降吊笼台 / Abyssal Iron-Winch Hoist Station).
 *
 * Deepwell lower-strata vertical shaft hoist and winch station architecture:
 * - Solid grounded cut-stone shaft collar, winch-house plinth, and stepped south loading approach
 *   facing +Z from y = 0 (`groundOffsetY = 0`).
 * - West bolted iron-and-oak A-frame headframe tower (`HEAD_TOP`) with crown signal beacon,
 *   forged-iron miner elevator cage, continuous vertical hoist cables, and separable hinged iron
 *   cage gate (`hoist_cage_gate`).
 * - East reinforced stone-and-iron winch control hall with pitched riveted-iron roof, steam boiler
 *   furnace (`emissive_glow` ember firebox) and chimney stack, brake-lever tally desk,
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

const S = 1.28;
const sc = (v) => Math.round(v * S);

const VS = 0.0625; // 16 voxels/m
const W = 190; // 11.875m
const H = 144; // 9.00m
const D = 164; // 10.25m

const A = sc(20); // West outer edge (headframe shaft side)
const SHAFT_X1 = sc(58); // Boundary between shaft bay and winch hall
const B = sc(124); // East winch hall wall
const C = sc(20); // Rear wall (-Z)
const D_WALL = sc(88); // Front wall (+Z)
const PORCH_Z1 = sc(104); // Front timber loading deck edge
const MID_X = sc(72);
const MID_Z = sc(54);
const DOOR_X = sc(91); // Center of east winch-hall front portal
const SHAFT_CX = sc(39);
const SHAFT_CZ = sc(54);

const FLOOR_Y = sc(10); // 0.8125m grounded cut-stone plinth
const PLATE_Y = sc(56); // 4.50m winch hall eave plate
const RIDGE_Y = sc(78); // 6.25m winch hall roof ridge
const HEAD_TOP = sc(100); // 8.00m headframe crown beam
const AXLE_Y = sc(24); // 1.9375m winch drum & drive gear axle height

// Nominal occupied bounds midpoint (aligned dynamically via measureOccupied at build time)
const CX = sc(76);
const CZ = sc(63);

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
        x0: SHAFT_X1 + 4,
        x1: B - 5,
        y0: FLOOR_Y + 1,
        y1: PLATE_Y - 2,
        z0: C + 5,
        z1: D_WALL - 5,
      }),
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'winch_hall_front_portal',
      face: '+z',
      x0: DOOR_X - sc(10),
      x1: DOOR_X + sc(10),
      y0: FLOOR_Y,
      y1: FLOOR_Y + sc(30),
      z: D_WALL,
      widthMeters: r3(sc(20) * VS),
      heightMeters: r3(sc(30) * VS),
      floorYMeters: r3(FLOOR_Y * VS),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_winch_brake_control',
    role: 'control',
    label: '扳动棘轮制动木杆操控深井绞盘升降',
    approachLocal: Object.freeze({ position: staticPos(sc(84), FLOOR_Y, sc(64)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(86), AXLE_Y, sc(46)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(84), FLOOR_Y, sc(70)) }),
  }),
  Object.freeze({
    id: 'sock_hoist_cage_gate',
    role: 'door',
    label: '拉起锻铁吊笼升降护门核验货物配平',
    approachLocal: Object.freeze({ position: staticPos(SHAFT_CX, FLOOR_Y, sc(72)) }),
    contactLocal: Object.freeze({ position: staticPos(SHAFT_CX, FLOOR_Y + sc(12), sc(65)) }),
    exitLocal: Object.freeze({ position: staticPos(SHAFT_CX, FLOOR_Y, sc(78)) }),
  }),
  Object.freeze({
    id: 'sock_steam_boiler_station',
    role: 'station',
    label: '为蒸汽绞盘锅炉添煤升压并检修齿轮',
    approachLocal: Object.freeze({ position: staticPos(sc(106), FLOOR_Y, sc(42)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(113), FLOOR_Y + sc(10), sc(32)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(102), FLOOR_Y, sc(48)) }),
  }),
  Object.freeze({
    id: 'sock_hoist_gear_chest',
    role: 'storage',
    label: '开启铁箍缆绳号牌与矿具补给箱',
    approachLocal: Object.freeze({ position: staticPos(sc(106), FLOOR_Y, sc(72)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(114), FLOOR_Y + sc(6), sc(72)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(102), FLOOR_Y, sc(72)) }),
  }),
  Object.freeze({
    id: 'sock_brake_cooling_trough',
    role: 'water',
    label: '于东侧制动冷却水槽检查冷却水并汲水',
    approachLocal: Object.freeze({ position: staticPos(sc(132), sc(2), sc(82)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(132), sc(11), sc(70)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(132), sc(2), sc(86)) }),
  }),
  Object.freeze({
    id: 'sock_shaft_signal_beacon',
    role: 'light',
    label: '切换井架信号灯塔与深井警示符文牌',
    approachLocal: Object.freeze({ position: staticPos(SHAFT_CX, FLOOR_Y, PORCH_Z1 - sc(6)) }),
    contactLocal: Object.freeze({ position: staticPos(SHAFT_CX, FLOOR_Y + sc(26), D_WALL) }),
    exitLocal: Object.freeze({ position: staticPos(SHAFT_CX, FLOOR_Y, PORCH_Z1) }),
  }),
  Object.freeze({
    id: 'sock_hoist_tally_ledger',
    role: 'text',
    label: '翻阅司闸考工师留下的百层绞盘升降规',
    approachLocal: Object.freeze({ position: staticPos(sc(74), FLOOR_Y, sc(68)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(68), FLOOR_Y + sc(11), sc(72)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(78), FLOOR_Y, sc(68)) }),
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
    pivot: staticVec3(sc(85.5), AXLE_Y, sc(45.5)),
  }),
  Object.freeze({
    id: GEAR_NODE,
    node: GEAR_NODE,
    label: '绞盘棘轮锻铁主传动大齿轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.95,
    phase: 0.25,
    pivot: staticVec3(sc(98.5), AXLE_Y, sc(45.5)),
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
    pivot: staticVec3(SHAFT_CX + sc(8.5), FLOOR_Y + sc(2), SHAFT_CZ + sc(10.5)),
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
      at: staticVec3(sc(85.5), AXLE_Y, sc(45.5)),
    }),
    Object.freeze({
      id: 'port_hoist_cage_gate',
      kind: 'door',
      socket: 'sock_hoist_cage_gate',
      node: GATE_NODE,
      at: staticVec3(SHAFT_CX + sc(8.5), FLOOR_Y + sc(2), SHAFT_CZ + sc(10.5)),
    }),
    Object.freeze({
      id: 'port_steam_boiler_station',
      kind: 'station',
      domain: 'hoisting',
      socket: 'sock_steam_boiler_station',
      node: GEAR_NODE,
      at: staticVec3(sc(113), FLOOR_Y + sc(10), sc(32)),
    }),
    Object.freeze({
      id: 'port_hoist_gear_chest',
      kind: 'storage',
      socket: 'sock_hoist_gear_chest',
      at: staticVec3(sc(114), FLOOR_Y + sc(6), sc(72)),
      slots: 20,
      accepts: Object.freeze(['iron_chains', 'hoist_tallies', 'coal_chunks', 'ore_crates']),
    }),
    Object.freeze({
      id: 'port_brake_cooling_trough',
      kind: 'water',
      socket: 'sock_brake_cooling_trough',
      at: staticVec3(sc(132), sc(11), sc(70)),
    }),
    Object.freeze({
      id: 'port_shaft_signal_beacon',
      kind: 'light',
      socket: 'sock_shaft_signal_beacon',
      at: staticVec3(SHAFT_CX, FLOOR_Y + sc(26), D_WALL),
    }),
    Object.freeze({
      id: 'port_hoist_tally_ledger',
      kind: 'text',
      socket: 'sock_hoist_tally_ledger',
      at: staticVec3(sc(68), FLOOR_Y + sc(11), sc(72)),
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
  const zIn0 = dirZ > 0 ? zWall - 4 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 4;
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
  const xIn0 = dirX > 0 ? xWall - 4 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 4;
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "brake_cooling_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 830,
    spillRimY: 1.1875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "brake_cooling_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.3438,
          y: 1.1875,
          z: -0.4063,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: "brake_cooling_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 4.3438,
          y: 1.3375,
          z: -1.3188,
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
    id: "condenser_spout_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 25,
    spillRimY: 2.0625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "condenser_spout_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.0313,
          y: 2.0625,
          z: -0.4063,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
      Object.freeze({
        id: "condenser_spout_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 4.0313,
          y: 2.2125,
          z: -0.3813,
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
    id: "brake_cooling_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 4.3438,
      y: 1.4375,
      z: -0.4063,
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

  // Immediate integer-evaluated painted surface palette (legal surfaces, high color richness)
  const stoneDark = paint('ashlar', 0x383d45);
  const stoneMidBase = paint('ashlar', 0x545b66);
  const stoneLight = paint('ashlar', 0x7c8490);
  const stoneMoss = paint('ashlar', 0x4b5952);
  const timberDark = paint('timber', 0x422d1e);
  const timberMid = paint('timber', 0x66462e);
  const timberWarm = paint('timber', 0x87603e);
  const ironDark = paint('metal', 0x242930);
  const ironMid = paint('metal', 0x424a56);
  const ironRust = paint('metal', 0x6e4332);
  const ironSteel = paint('metal', 0x6d7786);
  const roofSlate = paint('tile', 0x363e4a);
  const roofTrim = paint('tile', 0x4f5a6a);
  const roofMoss = paint('tile', 0x44524c);
  const brassBell = paint('metal', 0xb88b44);
  const copperAged = paint('metal', 0x4e7c72);
  const canvasSand = paint('plaster', 0xb0a388);
  const signalRed = paint('silk', 0xa63428);
  const signalGlow = 0xffb84d;
  const warnRune = 0x5ce0ff;

  const stoneMid = (x, y, z) => (
    y <= FLOOR_Y + 8 && (((x * 7 + z * 11) & 15) === 0) ? stoneMoss(x, y, z) : stoneMidBase(x, y, z)
  );
  const ironWeathered = (x, y, z) => (
    (((x * 5 + y * 3 + z * 9) & 15) === 0) ? ironRust(x, y, z) : ironMid(x, y, z)
  );

  const pal = {
    stoneDark,
    stoneMid,
    stoneLight,
    timberDark,
    timberMid,
    timberWarm,
    ironDark,
    ironMid: ironWeathered,
    ironSteel,
    roofSlate,
    roofTrim,
    brassBell,
    canvasSand,
    signalRed,
  };

  const windowDefs = [];

  // 1. Solid Grounded Cut-Stone Shaft Collar, Winch-House Plinth & Loading Deck (y = 0..FLOOR_Y-1)
  g.box(A - sc(4), 0, C - sc(4), B + sc(4), sc(3), PORCH_Z1 + sc(2), stoneDark);
  g.box(A - sc(2), sc(4), C - sc(2), B + sc(2), FLOOR_Y - 2, PORCH_Z1 + 1, stoneMid);
  g.box(A - sc(3), FLOOR_Y - 1, C - sc(3), B + sc(3), FLOOR_Y - 1, PORCH_Z1 + sc(2), stoneLight);
  // Heavy bolted oak loading deck & winch-hall floor flush at y = FLOOR_Y - 1
  g.box(A + sc(2), FLOOR_Y - 1, C + sc(2), B - sc(2), FLOOR_Y - 1, PORCH_Z1 - 1, timberMid);

  // Smooth 1:2 rise/run cut-stone entrance steps on +Z leading to both shaft deck and winch hall
  const stepCount = 6;
  for (let s = 0; s < stepCount; s += 1) {
    const stepTop = FLOOR_Y - 2 - s * 2;
    const z0 = PORCH_Z1 + sc(2) + s * 2;
    const z1 = z0 + 1;
    g.box(DOOR_X - sc(13), 0, z0, DOOR_X + sc(13), Math.max(0, stepTop), z1, s % 2 === 0 ? stoneLight : stoneMid);
    g.box(SHAFT_CX - sc(11), 0, z0, SHAFT_CX + sc(11), Math.max(0, stepTop), z1, s % 2 === 0 ? stoneLight : stoneMid);
  }
  // Cheek walls flanking front steps
  g.box(DOOR_X - sc(16), 0, PORCH_Z1 + sc(2), DOOR_X - sc(14), FLOOR_Y + sc(2), PORCH_Z1 + sc(11), stoneDark);
  g.box(DOOR_X + sc(14), 0, PORCH_Z1 + sc(2), DOOR_X + sc(16), FLOOR_Y + sc(2), PORCH_Z1 + sc(11), stoneDark);
  g.box(SHAFT_CX - sc(14), 0, PORCH_Z1 + sc(2), SHAFT_CX - sc(12), FLOOR_Y + sc(2), PORCH_Z1 + sc(11), stoneDark);
  g.box(SHAFT_CX + sc(12), 0, PORCH_Z1 + sc(2), SHAFT_CX + sc(14), FLOOR_Y + sc(2), PORCH_Z1 + sc(11), stoneDark);

  // 2. West Shaft Headframe Tower & Forged-Iron Elevator Cage (x = A..SHAFT_X1)
  g.box(SHAFT_CX - sc(15), FLOOR_Y, SHAFT_CZ - sc(15), SHAFT_CX + sc(15), FLOOR_Y + sc(4), SHAFT_CZ - sc(12), stoneDark);
  g.box(SHAFT_CX - sc(15), FLOOR_Y, SHAFT_CZ - sc(15), SHAFT_CX - sc(12), FLOOR_Y + sc(4), SHAFT_CZ + sc(15), stoneDark);
  g.box(SHAFT_CX + sc(12), FLOOR_Y, SHAFT_CZ - sc(15), SHAFT_CX + sc(15), FLOOR_Y + sc(4), SHAFT_CZ + sc(15), stoneDark);
  // Dark recessed iron shaft grate pad at FLOOR_Y
  g.box(SHAFT_CX - sc(11), FLOOR_Y - 1, SHAFT_CZ - sc(11), SHAFT_CX + sc(11), FLOOR_Y, SHAFT_CZ + sc(11), ironDark);

  // 4 Towering Bolted Timber-and-Iron Headframe Legs rising from FLOOR_Y to HEAD_TOP
  const legCoords = [
    [SHAFT_CX - sc(13), SHAFT_CZ - sc(13)],
    [SHAFT_CX + sc(13), SHAFT_CZ - sc(13)],
    [SHAFT_CX - sc(13), SHAFT_CZ + sc(13)],
    [SHAFT_CX + sc(13), SHAFT_CZ + sc(13)],
  ];
  for (const [lx, lz] of legCoords) {
    g.box(lx - 3, FLOOR_Y, lz - 3, lx + 3, FLOOR_Y + sc(8), lz + 3, stoneLight);
    g.box(lx - 2, FLOOR_Y + sc(8), lz - 2, lx + 2, HEAD_TOP, lz + 2, timberDark);
    for (let sy = FLOOR_Y + sc(16); sy < HEAD_TOP; sy += sc(16)) {
      g.box(lx - 3, sy, lz - 3, lx + 3, sy + 2, lz + 3, ironDark);
    }
  }
  // Horizontal headframe cross-bracing rings
  for (const ry of [FLOOR_Y + sc(34), FLOOR_Y + sc(56), HEAD_TOP - sc(12), HEAD_TOP - sc(2)]) {
    g.box(SHAFT_CX - sc(14), ry, SHAFT_CZ - sc(14), SHAFT_CX + sc(14), ry + 2, SHAFT_CZ - sc(12), ironWeathered);
    g.box(SHAFT_CX - sc(14), ry, SHAFT_CZ + sc(12), SHAFT_CX + sc(14), ry + 2, SHAFT_CZ + sc(14), ironWeathered);
    g.box(SHAFT_CX - sc(14), ry, SHAFT_CZ - sc(14), SHAFT_CX - sc(12), ry + 2, SHAFT_CZ + sc(14), ironWeathered);
    g.box(SHAFT_CX + sc(12), ry, SHAFT_CZ - sc(14), SHAFT_CX + sc(14), ry + 2, SHAFT_CZ + sc(14), ironWeathered);
  }
  // Crown beam platform, top sheave pulley wheel & headframe rooflet
  g.box(SHAFT_CX - sc(16), HEAD_TOP, SHAFT_CZ - sc(16), SHAFT_CX + sc(16), HEAD_TOP + 3, SHAFT_CZ + sc(16), ironDark);
  g.box(SHAFT_CX - sc(17), HEAD_TOP + 4, SHAFT_CZ - sc(17), SHAFT_CX + sc(17), HEAD_TOP + 5, SHAFT_CZ + sc(17), roofSlate);
  // Sheave crown pulley wheel mounted under crown beam
  g.box(SHAFT_CX - 3, HEAD_TOP - sc(11), SHAFT_CZ - sc(7), SHAFT_CX + 3, HEAD_TOP - 1, SHAFT_CZ + sc(7), ironSteel);
  g.box(SHAFT_CX - 4, HEAD_TOP - sc(7), SHAFT_CZ - 3, SHAFT_CX + 4, HEAD_TOP - sc(5), SHAFT_CZ + 3, brassBell);

  // Forged-Iron Miner Elevator Cage resting at shaft landing
  g.box(SHAFT_CX - sc(9), FLOOR_Y + 1, SHAFT_CZ - sc(9), SHAFT_CX + sc(9), FLOOR_Y + 3, SHAFT_CZ + sc(9), timberDark);
  g.box(SHAFT_CX - sc(10), FLOOR_Y + sc(26), SHAFT_CZ - sc(10), SHAFT_CX + sc(10), FLOOR_Y + sc(28), SHAFT_CZ + sc(10), ironDark);
  for (const [cx, cz] of [
    [SHAFT_CX - sc(9), SHAFT_CZ - sc(9)],
    [SHAFT_CX + sc(9), SHAFT_CZ - sc(9)],
    [SHAFT_CX - sc(9), SHAFT_CZ + sc(9)],
    [SHAFT_CX + sc(9), SHAFT_CZ + sc(9)],
  ]) {
    g.box(cx, FLOOR_Y + 3, cz, cx + 1, FLOOR_Y + sc(26), cz + 1, ironDark);
  }
  for (let bx = SHAFT_CX - sc(6); bx <= SHAFT_CX + sc(6); bx += sc(4)) {
    g.box(bx, FLOOR_Y + 4, SHAFT_CZ - sc(9), bx, FLOOR_Y + sc(25), SHAFT_CZ - sc(9), ironSteel);
  }
  for (let bz = SHAFT_CZ - sc(6); bz <= SHAFT_CZ + sc(6); bz += sc(4)) {
    g.box(SHAFT_CX - sc(9), FLOOR_Y + 4, bz, SHAFT_CX - sc(9), FLOOR_Y + sc(25), bz, ironSteel);
    g.box(SHAFT_CX + sc(9), FLOOR_Y + 4, bz, SHAFT_CX + sc(9), FLOOR_Y + sc(25), bz, ironSteel);
  }
  // Continuous heavy hoist iron cable from cage roof up to crown sheave wheel
  g.box(SHAFT_CX - 1, FLOOR_Y + sc(28), SHAFT_CZ - 1, SHAFT_CX + 1, HEAD_TOP - sc(6), SHAFT_CZ + 1, ironDark);
  const beamSteps = sc(26);
  for (let step = 0; step <= beamSteps; step += 1) {
    const gx = SHAFT_CX + 3 + step;
    const gy = HEAD_TOP - sc(8) - Math.round((step / beamSteps) * sc(28));
    g.box(gx, gy, SHAFT_CZ - 1, gx + 1, gy + 1, SHAFT_CZ + 1, ironDark);
  }

  // Headframe Front Warning Rune Plaque & Crown Signal Beacon
  g.box(SHAFT_CX - sc(4), FLOOR_Y + sc(32), SHAFT_CZ + sc(12), SHAFT_CX + sc(4), FLOOR_Y + sc(38), SHAFT_CZ + sc(15), stoneDark);
  g.box(SHAFT_CX - sc(2), FLOOR_Y + sc(34), SHAFT_CZ + sc(14), SHAFT_CX + sc(1), FLOOR_Y + sc(36), SHAFT_CZ + sc(15), warnRune, 'emissive_rune');
  g.box(SHAFT_CX - sc(3), HEAD_TOP + 6, SHAFT_CZ - sc(3), SHAFT_CX + sc(3), HEAD_TOP + 8, SHAFT_CZ + sc(3), ironDark);
  g.box(SHAFT_CX - sc(2), HEAD_TOP + 9, SHAFT_CZ - sc(2), SHAFT_CX + sc(1), HEAD_TOP + sc(10), SHAFT_CZ + sc(1), signalGlow, 'emissive_glow');
  g.box(SHAFT_CX - sc(3), HEAD_TOP + sc(11), SHAFT_CZ - sc(3), SHAFT_CX + sc(3), HEAD_TOP + sc(11), SHAFT_CZ + sc(3), brassBell);

  // 3. East Reinforced Stone-and-Iron Winch Control Hall (x = SHAFT_X1..B, z = C..D_WALL)
  const WALL_T = 4;
  g.box(SHAFT_X1, FLOOR_Y, C, B, FLOOR_Y + sc(14), C + WALL_T, stoneDark);
  g.box(SHAFT_X1, FLOOR_Y, D_WALL - WALL_T, B, FLOOR_Y + sc(14), D_WALL, stoneDark);
  g.box(SHAFT_X1, FLOOR_Y, C, SHAFT_X1 + WALL_T, FLOOR_Y + sc(14), D_WALL, stoneDark);
  g.box(B - WALL_T, FLOOR_Y, C, B, FLOOR_Y + sc(14), D_WALL, stoneDark);
  // Belt course
  g.box(SHAFT_X1 - 1, FLOOR_Y + sc(15), C - 1, B + 1, FLOOR_Y + sc(16), C + WALL_T, stoneLight);
  g.box(SHAFT_X1 - 1, FLOOR_Y + sc(15), D_WALL - WALL_T, B + 1, FLOOR_Y + sc(16), D_WALL + 1, stoneLight);
  g.box(SHAFT_X1 - 1, FLOOR_Y + sc(15), C - 1, SHAFT_X1 + WALL_T, FLOOR_Y + sc(16), D_WALL + 1, stoneLight);
  g.box(B - WALL_T, FLOOR_Y + sc(15), C - 1, B + 1, FLOOR_Y + sc(16), D_WALL + 1, stoneLight);
  // Upper stone walls
  g.box(SHAFT_X1, FLOOR_Y + sc(17), C, B, PLATE_Y, C + WALL_T, stoneMid);
  g.box(SHAFT_X1, FLOOR_Y + sc(17), D_WALL - WALL_T, B, PLATE_Y, D_WALL, stoneMid);
  g.box(SHAFT_X1, FLOOR_Y + sc(17), C, SHAFT_X1 + WALL_T, PLATE_Y, D_WALL, stoneMid);
  g.box(B - WALL_T, FLOOR_Y + sc(17), C, B, PLATE_Y, D_WALL, stoneMid);
  // Heavy riveted iron corner pilasters & eave beams
  for (const [cx, cz] of [[SHAFT_X1, C], [B, C], [SHAFT_X1, D_WALL], [B, D_WALL]]) {
    g.box(cx - 1, FLOOR_Y, cz - 1, cx + 1, PLATE_Y, cz + 1, ironDark);
  }
  g.box(SHAFT_X1 - 1, PLATE_Y - 2, C - 1, B + 1, PLATE_Y, C + 1, ironDark);
  g.box(SHAFT_X1 - 1, PLATE_Y - 2, D_WALL - 1, B + 1, PLATE_Y, D_WALL + 1, ironDark);

  // 6.25cm ArchitecturalRelief: Buttressed Stone Piers, Cornices & Front Portal Arch
  const rearFrame = wallFrame(g, 'rear', C);
  const frontFrame = wallFrame(g, 'front', D_WALL + 1);
  const eastFrame = wallFrame(g, 'right', B);
  const westFrame = wallFrame(g, 'left', SHAFT_X1);

  for (const [st, u0, u1] of [
    [frontFrame, SHAFT_X1, B],
    [rearFrame, SHAFT_X1, B],
    [eastFrame, C, D_WALL],
    [westFrame, C, D_WALL],
  ]) {
    st(u0, PLATE_Y - 4, 1, u1, PLATE_Y - 3, 1, copperAged);
  }
  steppedPier(rearFrame, {
    center: SHAFT_X1 + sc(16),
    base: 0,
    spring: FLOOR_Y + sc(28),
    half: 3,
    stone: stoneDark,
    trim: stoneLight,
  });
  steppedPier(rearFrame, {
    center: B - sc(16),
    base: 0,
    spring: FLOOR_Y + sc(28),
    half: 3,
    stone: stoneDark,
    trim: stoneLight,
  });
  steppedPier(eastFrame, {
    center: MID_Z,
    base: FLOOR_Y,
    spring: FLOOR_Y + sc(28),
    half: 2,
    stone: stoneDark,
    trim: stoneLight,
  });
  steppedPier(frontFrame, {
    center: DOOR_X - sc(14),
    base: FLOOR_Y,
    spring: FLOOR_Y + sc(26),
    half: 2,
    stone: stoneDark,
    trim: stoneLight,
  });
  steppedPier(frontFrame, {
    center: DOOR_X + sc(14),
    base: FLOOR_Y,
    spring: FLOOR_Y + sc(26),
    half: 2,
    stone: stoneDark,
    trim: stoneLight,
  });

  archRing(frontFrame, {
    center: DOOR_X,
    spring: FLOOR_Y + sc(22),
    radius: sc(11),
    thickness: 3,
    depth: 3,
    stone: stoneLight,
    joint: stoneDark,
    key: brassBell,
  });
  g.clearBox(DOOR_X - sc(10), FLOOR_Y, D_WALL - 7, DOOR_X + sc(10), FLOOR_Y + sc(30), D_WALL + 3);
  g.box(DOOR_X - sc(12), FLOOR_Y, D_WALL - 4, DOOR_X - sc(11), FLOOR_Y + sc(31), D_WALL + 1, ironDark);
  g.box(DOOR_X + sc(11), FLOOR_Y, D_WALL - 4, DOOR_X + sc(12), FLOOR_Y + sc(31), D_WALL + 1, ironDark);
  g.box(DOOR_X - sc(12), FLOOR_Y + sc(31), D_WALL - 4, DOOR_X + sc(12), FLOOR_Y + sc(33), D_WALL + 1, ironDark);

  // Front Loading Deck Canopy Posts & Roof (+Z, z = D_WALL..PORCH_Z1)
  for (const px of [SHAFT_X1 + sc(2), DOOR_X - sc(16), DOOR_X + sc(16), B - sc(2)]) {
    g.box(px - 1, FLOOR_Y, PORCH_Z1 - 2, px + 1, PLATE_Y - sc(12), PORCH_Z1, timberDark);
    g.box(px - 2, FLOOR_Y, PORCH_Z1 - 3, px + 2, FLOOR_Y + sc(3), PORCH_Z1 + 1, stoneLight);
  }
  g.box(SHAFT_X1, PLATE_Y - sc(13), PORCH_Z1 - 3, B, PLATE_Y - sc(10), PORCH_Z1 + 1, ironDark);
  const canopyZSpan = sc(18);
  for (let dz = 0; dz <= canopyZSpan; dz += 1) {
    const ry = PLATE_Y - sc(4) - Math.round((dz / canopyZSpan) * sc(8));
    const cMat = dz % 6 === 0 ? roofMoss : (dz % 4 === 0 ? roofTrim : roofSlate);
    g.box(SHAFT_X1 - 2, ry, D_WALL + dz, B + 2, ry + 1, D_WALL + dz, cMat);
  }

  // 4. Pitched Riveted-Iron Roof Over East Winch Control Hall
  const halfSpanZ = Math.floor((D_WALL - C) / 2) + sc(4);
  for (let dz = 0; dz <= halfSpanZ; dz += 1) {
    const rise = Math.round(((halfSpanZ - dz) / halfSpanZ) * (RIDGE_Y - PLATE_Y));
    const ry = PLATE_Y + rise;
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    const col = dz % 7 === 0 ? roofMoss : (dz % 5 === 0 ? ironDark : (dz % 3 === 0 ? roofTrim : roofSlate));
    if (zN >= C - sc(4)) g.box(SHAFT_X1 - sc(3), ry, zN, B + sc(4), ry + 2, zN, col);
    if (zS <= D_WALL + sc(4)) g.box(SHAFT_X1 - sc(3), ry, zS, B + sc(4), ry + 2, zS, col);
  }
  // Fill East & West Gable Triangles of Winch Hall
  for (let gy = PLATE_Y; gy <= RIDGE_Y; gy += 1) {
    const frac = (RIDGE_Y - gy) / (RIDGE_Y - PLATE_Y);
    const span = Math.max(1, Math.round(frac * (D_WALL - C) * 0.5));
    g.box(SHAFT_X1, gy, MID_Z - span, SHAFT_X1 + 3, gy, MID_Z + span, stoneMid);
    g.box(B - 3, gy, MID_Z - span, B, gy, MID_Z + span, stoneMid);
  }
  g.box(SHAFT_X1 - sc(4), RIDGE_Y, MID_Z - 2, B + sc(5), RIDGE_Y + 3, MID_Z + 2, ironDark);
  for (const bx of [SHAFT_X1 + sc(18), B - sc(18)]) {
    g.box(bx - 1, PLATE_Y - 3, C + 3, bx + 1, PLATE_Y - 1, D_WALL - 3, ironDark);
  }

  // 5. Eight Iron-Mullioned Control-Room Observation Windows Across All 4 Facades
  const winHW = sc(5);
  const winH = sc(11);
  carveIronWindowZ(g, SHAFT_X1 + sc(14), FLOOR_Y + sc(18), D_WALL, 1, winHW, winH, pal, windowDefs, 'win_front_w');
  carveIronWindowZ(g, B - sc(14), FLOOR_Y + sc(18), D_WALL, 1, winHW, winH, pal, windowDefs, 'win_front_e');
  carveIronWindowZ(g, SHAFT_X1 + sc(22), FLOOR_Y + sc(18), C, -1, winHW, winH, pal, windowDefs, 'win_rear_w');
  carveIronWindowZ(g, B - sc(22), FLOOR_Y + sc(18), C, -1, winHW, winH, pal, windowDefs, 'win_rear_e');
  carveIronWindowX(g, C + sc(20), FLOOR_Y + sc(18), SHAFT_X1, -1, winHW, winH, pal, windowDefs, 'win_west_n');
  carveIronWindowX(g, D_WALL - sc(20), FLOOR_Y + sc(18), SHAFT_X1, -1, winHW, winH, pal, windowDefs, 'win_west_s');
  carveIronWindowX(g, C + sc(20), FLOOR_Y + sc(18), B, 1, winHW, winH, pal, windowDefs, 'win_east_n');
  carveIronWindowX(g, D_WALL - sc(20), FLOOR_Y + sc(18), B, 1, winHW, winH, pal, windowDefs, 'win_east_s');

  // 6. Exterior East (+X): Dry-Carved Brake-Cooling Stone Water Trough & Condenser Spout
  g.box(B + 1, 0, sc(44), sc(140), sc(5), sc(78), stoneDark);
  g.box(B + 1, sc(6), sc(44), sc(140), sc(14), sc(78), stoneMid);
  g.box(B + 1, sc(14), sc(44), sc(140), sc(15), sc(78), stoneLight);
  g.clearBox(B + sc(4), sc(7), sc(47), sc(137), sc(15), sc(75));
  g.box(B + sc(4), sc(6), sc(47), sc(137), sc(6), sc(75), ironDark);
  // Elevated condenser cooling spout trough emerging from east wall
  g.box(B, sc(22), sc(58), B + sc(8), sc(25), sc(64), ironDark);
  g.clearBox(B + 1, sc(24), sc(59), B + sc(8), sc(26), sc(63));

  // 7. Walkable Winch Control Hall Interior: Masonry Piers, Steam Boiler, Tally Desk & Gear Chest
  g.box(sc(72), FLOOR_Y, sc(41), sc(77), AXLE_Y + sc(3), sc(50), stoneDark);
  g.box(sc(102), FLOOR_Y, sc(41), sc(107), AXLE_Y + sc(3), sc(50), stoneDark);
  g.box(sc(73), AXLE_Y - 1, sc(44), sc(106), AXLE_Y + 1, sc(47), ironSteel);
  g.box(sc(82), FLOOR_Y, sc(55), sc(89), FLOOR_Y + sc(8), sc(59), ironDark);
  g.box(sc(85), FLOOR_Y + sc(8), sc(57), sc(86), FLOOR_Y + sc(18), sc(58), timberWarm);
  g.box(sc(84), FLOOR_Y + sc(17), sc(56), sc(87), FLOOR_Y + sc(19), sc(59), signalRed);

  // North-East Coal-Fired Steam Hoist Boiler Furnace & Chimney Stack
  g.box(sc(109), FLOOR_Y, sc(24), sc(120), FLOOR_Y + sc(24), sc(36), ironDark);
  g.box(sc(108), FLOOR_Y + sc(22), sc(23), sc(121), FLOOR_Y + sc(24), sc(37), brassBell);
  g.clearBox(sc(109), FLOOR_Y + sc(4), sc(27), sc(113), FLOOR_Y + sc(11), sc(33));
  g.box(sc(110), FLOOR_Y + sc(4), sc(28), sc(113), FLOOR_Y + sc(8), sc(31), signalGlow, 'emissive_glow');
  g.box(sc(112), FLOOR_Y + sc(24), sc(27), sc(118), sc(88), sc(33), ironWeathered);
  g.box(sc(111), sc(86), sc(26), sc(119), sc(88), sc(34), brassBell);

  // South-West Operator Tally-Board Desk & Hoist Regulation Ledger
  g.box(sc(64), FLOOR_Y, sc(66), sc(74), FLOOR_Y + sc(9), sc(78), timberDark);
  g.box(sc(63), FLOOR_Y + sc(10), sc(65), sc(75), FLOOR_Y + sc(11), sc(79), timberWarm);
  g.box(sc(66), FLOOR_Y + sc(12), sc(70), sc(71), FLOOR_Y + sc(13), sc(75), canvasSand);

  // South-East Iron-Bound Hoist-Gear & Ore-Tally Supply Chest
  g.box(sc(108), FLOOR_Y, sc(66), sc(120), FLOOR_Y + sc(8), sc(78), timberDark);
  g.box(sc(108), FLOOR_Y + sc(9), sc(66), sc(120), FLOOR_Y + sc(10), sc(78), timberWarm);
  g.box(sc(108), FLOOR_Y + sc(2), sc(66), sc(120), FLOOR_Y + sc(3), sc(78), ironDark);
  g.box(sc(107), FLOOR_Y + sc(6), sc(70), sc(108), FLOOR_Y + sc(9), sc(74), brassBell);

  // Flush-Connected Interior Hanging Signal Lanterns mounted directly on tie-beams
  for (const lx of [SHAFT_X1 + sc(18), B - sc(18)]) {
    g.box(lx, FLOOR_Y + sc(34), MID_Z + sc(12), lx, PLATE_Y - 1, MID_Z + sc(12), ironDark);
    g.box(lx - 2, FLOOR_Y + sc(33), MID_Z + sc(10), lx + 2, FLOOR_Y + sc(34), MID_Z + sc(14), brassBell);
    g.box(lx - 1, FLOOR_Y + sc(30), MID_Z + sc(11), lx + 1, FLOOR_Y + sc(32), MID_Z + sc(13), signalGlow, 'emissive_glow');
    g.box(lx - 2, FLOOR_Y + sc(28), MID_Z + sc(10), lx + 2, FLOOR_Y + sc(29), MID_Z + sc(14), ironDark);
  }

  // 8. Exterior Signal Lanterns (`emissive_glow`, flush-connected brackets)
  addSignalLantern(g, DOOR_X - sc(14), FLOOR_Y + sc(24), D_WALL + 2, 0, -2, ironDark, brassBell, signalGlow);
  addSignalLantern(g, DOOR_X + sc(14), FLOOR_Y + sc(24), D_WALL + 2, 0, -2, ironDark, brassBell, signalGlow);
  addSignalLantern(g, DOOR_X, FLOOR_Y + sc(26), C - 2, 0, 2, ironDark, brassBell, signalGlow);
  addSignalLantern(g, B + 2, FLOOR_Y + sc(28), MID_Z, -2, 0, ironDark, brassBell, signalGlow);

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
    { id: 'loading_deck_curtain_w', x: DOOR_X - sc(16), y: PLATE_Y - sc(12), z: PORCH_Z1 + 1, w: 0.72, h: 1.55, tint: 0x9e9278, pin: 'top', phase: 0.0 },
    { id: 'loading_deck_curtain_e', x: DOOR_X + sc(16), y: PLATE_Y - sc(12), z: PORCH_Z1 + 1, w: 0.72, h: 1.55, tint: 0x9e9278, pin: 'top', phase: 0.6 },
    { id: 'portal_wind_curtain_w', x: DOOR_X - sc(6), y: FLOOR_Y + sc(29), z: D_WALL + 1, w: 0.54, h: 1.7, tint: 0x69604f, pin: 'top', phase: 1.1 },
    { id: 'portal_wind_curtain_e', x: DOOR_X + sc(6), y: FLOOR_Y + sc(29), z: D_WALL + 1, w: 0.54, h: 1.7, tint: 0x69604f, pin: 'top', phase: 1.7 },
    { id: 'headframe_signal_flag_w', x: SHAFT_CX - sc(14), y: HEAD_TOP - sc(8), z: SHAFT_CZ + sc(14.5), w: 0.68, h: 1.45, tint: 0xa63428, pin: 'top', phase: 0.4 },
    { id: 'headframe_signal_flag_e', x: SHAFT_CX + sc(14), y: HEAD_TOP - sc(8), z: SHAFT_CZ + sc(14.5), w: 0.68, h: 1.45, tint: 0xd9962b, pin: 'top', phase: 1.4 },
    { id: 'rear_warning_banner_w', x: SHAFT_X1 + sc(22), y: PLATE_Y - sc(4), z: C - 2, w: 0.66, h: 1.3, tint: 0xa63428, pin: 'top', phase: 0.8 },
    { id: 'rear_warning_banner_e', x: B - sc(22), y: PLATE_Y - sc(4), z: C - 2, w: 0.66, h: 1.3, tint: 0xd9962b, pin: 'top', phase: 2.0 },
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
  

  // 12. Build 3 Separable Kinetic Sub-Meshes (scaled x1.28, axle-centered / hinge-aligned)
  const dW = sc(18);
  const dH = sc(16);
  const drumGrid = new VoxelCraftGrid(dW, dH, dH, { voxelSizeMeters: VS });
  const dMid = (dH - 1) * 0.5;
  for (let y = 0; y < dH; y += 1) {
    for (let z = 0; z < dH; z += 1) {
      const dist = Math.hypot(y - dMid, z - dMid);
      if (dist <= 7.2 * S) {
        drumGrid.box(0, y, z, 2, y, z, ironDark);
        drumGrid.box(dW - 3, y, z, dW - 1, y, z, ironDark);
      }
      if (dist <= 5.4 * S) {
        for (let x = 3; x <= dW - 4; x += 1) {
          drumGrid.set(x, y, z, x % 2 === 0 ? ironWeathered : brassBell);
        }
      }
    }
  }
  const drumPivot = Object.freeze([toX(sc(85.5)), toY(AXLE_Y), toZ(sc(45.5))]);

  const gW = sc(4);
  const gH = sc(20);
  const gearGrid = new VoxelCraftGrid(gW, gH, gH, { voxelSizeMeters: VS });
  const gMid = (gH - 1) * 0.5;
  for (let y = 0; y < gH; y += 1) {
    for (let z = 0; z < gH; z += 1) {
      const dist = Math.hypot(y - gMid, z - gMid);
      if (dist <= 7.2 * S && (dist <= 3.0 * S || dist >= 5.2 * S || Math.abs(y - gMid) <= 1.2 * S || Math.abs(z - gMid) <= 1.2 * S)) {
        gearGrid.box(0, y, z, gW - 1, y, z, dist <= 2.6 * S ? brassBell : ironDark);
      }
    }
  }
  for (let k = 0; k < 12; k += 1) {
    const ang = (k * Math.PI * 2) / 12;
    const py = Math.round(gMid + Math.sin(ang) * 8.4 * S);
    const pz = Math.round(gMid + Math.cos(ang) * 8.4 * S);
    if (py >= 0 && py < gH && pz >= 0 && pz < gH) {
      gearGrid.box(0, py, pz, gW - 1, py, pz, ironSteel);
    }
  }
  const gearPivot = Object.freeze([toX(sc(98.5)), toY(AXLE_Y), toZ(sc(45.5))]);

  const gtW = sc(18);
  const gtH = sc(22);
  const gtD = sc(2);
  const gateGrid = new VoxelCraftGrid(gtW, gtH, gtD, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, gtW - 1, 1, gtD - 1, ironDark);
  gateGrid.box(0, gtH - 2, 0, gtW - 1, gtH - 1, gtD - 1, ironDark);
  gateGrid.box(0, Math.floor(gtH * 0.5), 0, gtW - 1, Math.floor(gtH * 0.5) + 1, gtD - 1, ironDark);
  for (let gx = 0; gx <= gtW - 1; gx += 4) {
    gateGrid.box(gx, 0, 0, gx, gtH - 1, gtD - 1, gx === 0 || gx >= gtW - 2 ? ironDark : ironSteel);
  }
  gateGrid.box(gtW - 1, 0, 0, gtW - 1, gtH - 1, gtD - 1, ironDark);
  gateGrid.box(sc(2), sc(9), gtD - 1, sc(4), sc(12), gtD - 1, brassBell);
  const gatePivot = Object.freeze([toX(SHAFT_CX + sc(8.5)), toY(FLOOR_Y + sc(2)), toZ(SHAFT_CZ + sc(10.5))]);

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
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,9,8],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4,"hz":3.2,"floorY":0,"ceiling":7.65}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
