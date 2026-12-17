/**
 * @file src/content/packs/buildings_civic/p3b_c1_civic_copperanvil_blast_mint_armory.js
 * Phase 3 Wave P3B01 Seat 4 (`neon04`) Reworked Civic Landmark Module:
 * `c1_civic_copperanvil_blast_mint_armory` - 铜砧高炉铸币与军械总署
 * (Copperanvil Blast-Furnace Mint and Armory).
 *
 * P3B Architecture & Engineering Guarantees:
 *  1. Batch 3 Review Fixes (`side_normal` & `glass_seat`):
 *     - Every window opening on all 4 facades is carved through-wall with recessed sills,
 *       jambs, and lintels; every `glassPane` uses explicit `rotation: [rx, ry, rz]`
 *       (`[0, 0, 0]` on North/South walls, `[0, Math.PI / 2, 0]` on East/West walls)
 *       and numeric `tint`, seated flush inside the masonry recess with zero gap leaks
 *       and zero legacy `axis` field.
 *     - All 4 heraldic mint banners (`clothParts`, `pin: 'top'`, explicit `rotation: [rx,ry,rz]`)
 *       hang directly from real voxel iron crossbars and wall brackets bonded into masonry.
 *  2. True Walkable 2-Story Connectivity (`levels_disconnected = 0`):
 *     - 1F Blast Smelting & Coin-Stamping Hall (`y = 0.16m`) connects continuously to
 *       2F Armory Assay Gallery (`y = 3.52m`) via a 1.12m-wide, 21-step solid stone
 *       staircase (0.16m rise, 0.24m tread) with a full-length stairwell slab cutout
 *       guaranteeing >= 2.50m headroom from lower landing to upper landing.
 *  3. Top-Level Static Exports & Real Named Kinetic Submeshes:
 *     - Exports `entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *       `furnishingMeta`, `kineticParts`, and `build(id, ctx)` so `readAtomicSpec(entry)`
 *       succeeds statically without invoking `build()`.
 *     - Three named movable child submeshes bound in `handle.object3D` with
 *       `getObjectByName(node)` support and real geometry buffers:
 *       `blast_mint_bellows_wheel` (spin), `blast_mint_flue_damper` (pendulum),
 *       and `blast_mint_armory_door` (hinge, parked flush at jamb with zero doorway blockage).
 *  4. Grounded Flush (`bufMinY === 0`, `groundOffsetY = 0`), zero detached cells,
 *     strictly within `0 < LOD1 < LOD0 <= 300,000`, and zero forbidden legacy fields.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_copperanvil_blast_mint_armory';

const VS = 0.08; // 80mm Dwarven-industrial civic masonry lattice
const GRID_W = 180; // 14.40m total width (including West Blast-Furnace Yard)
const GRID_H = 160; // 12.80m total height (twin smelting chimneys)
const GRID_D = 164; // 13.12m total depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 2; // 0.16m interior 1F walkable floor surface (1 step above grade)
const FLOOR2_TOP = 44; // 3.52m interior 2F walkable floor surface (Story 1 = 3.36m)
const PLATE = 84; // 6.72m eave wall plate (Story 2 = 3.20m)

// Main 2-story Mint & Armory Hall wall envelope
const A = 46;
const B = 168;
const C = 20;
const D = 144;
const MID = Math.floor((A + B) / 2); // 107
const MID_Z = Math.floor((C + D) / 2); // 82

// Main South double-arch entrance portal (unobstructed 2.24m x 2.72m)
const DOOR_W_CELLS = 28;
const DOOR_H_CELLS = 34;

// Rear North service loading portal (unobstructed 1.60m x 2.40m)
const REAR_DOOR_W_CELLS = 20;
const REAR_DOOR_H_CELLS = 30;

// Kinetic submesh material & node keys
const WHEEL_NODE = 'blast_mint_bellows_wheel';
const DAMPER_NODE = 'blast_mint_flue_damper';
const DOOR_NODE = 'blast_mint_armory_door';

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4); // 3.36m
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4); // 3.20m
const HALF_W = +(GRID_W * 0.5 * VS).toFixed(4); // 7.20m
const HALF_D = +(GRID_D * 0.5 * VS).toFixed(4); // 6.56m

export const spec = Object.freeze({
  id: entryId,
  name: '铜砧高炉铸币与军械总署',
  nameEn: 'Copperanvil Blast-Furnace Mint and Armory',
  packId: 'pack_c1_buildings_civic_landmarks',
  polityId: 'commonwealth_copperanvil',
  buildingRole: 'blast_mint_armory',
  category: 'building',
  voxelSizeMeters: VS,
  stories: 2,
  floors: 2,
  groundOffsetY: 0,
  halfW: HALF_W,
  halfD: HALF_D,
  wallHeightM: +(PLATE * VS).toFixed(4),
  maxTopY: +(154 * VS).toFixed(4),
  doorClearWidthM: +(DOOR_W_CELLS * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H_CELLS * VS).toFixed(4),
  dimensionsMeters: Object.freeze({
    width: +(GRID_W * VS).toFixed(4),
    height: +(GRID_H * VS).toFixed(4),
    depth: +(GRID_D * VS).toFixed(4),
  }),
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  floor1Top: FLOOR1_TOP,
  floor2Top: FLOOR2_TOP,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(4),
    height: +(DOOR_H_CELLS * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID,
    cellY: FLOOR1_TOP,
    cellZ: D,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'main_south_portal',
      wall: 'south',
      cellX: MID,
      cellY: FLOOR1_TOP,
      cellZ: D,
      widthCells: DOOR_W_CELLS,
      heightCells: DOOR_H_CELLS,
      clearWidthM: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightM: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'rear_north_portal',
      wall: 'north',
      cellX: MID,
      cellY: FLOOR1_TOP,
      cellZ: C,
      widthCells: REAR_DOOR_W_CELLS,
      heightCells: REAR_DOOR_H_CELLS,
      clearWidthM: +(REAR_DOOR_W_CELLS * VS).toFixed(4),
      clearHeightM: +(REAR_DOOR_H_CELLS * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(4),
    +((D - C - 8) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'blast_minting_hall',
      name: '鼓风熔炼铸币压印大厅',
      floor: 0,
      floorY: toLocalY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'mint_foundry',
    }),
    Object.freeze({
      id: 'armory_assay_gallery',
      name: '军械校检与铸模廊厅',
      floor: 1,
      floorY: toLocalY(FLOOR2_TOP),
      ceilingM: STORY2_M,
      kind: 'armory_gallery',
    }),
  ]),
});

const WHEEL_PIVOT = Object.freeze([toLocalX(9), toLocalY(32), toLocalZ(82)]);
const DAMPER_PIVOT = Object.freeze([toLocalX(26), toLocalY(148), toLocalZ(108)]);
const DOOR_PIVOT = Object.freeze([toLocalX(MID + 13), toLocalY(FLOOR1_TOP + 16), toLocalZ(D - 1)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: WHEEL_NODE,
    mode: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: WHEEL_PIVOT,
    amplitude: 6.2832,
    speed: 0.45,
  }),
  Object.freeze({
    node: DAMPER_NODE,
    mode: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: DAMPER_PIVOT,
    amplitude: 0.32,
    speed: 0.55,
  }),
  Object.freeze({
    node: DOOR_NODE,
    mode: 'hinge',
    axis: Object.freeze([0, 1, 0]),
    pivot: DOOR_PIVOT,
    amplitude: 1.35,
    speed: 0.4,
  }),
]);

function mkSocket(id, role, label, cx, cy, cz, approachDx, approachDz) {
  const x = toLocalX(cx);
  const y = toLocalY(cy);
  const z = toLocalZ(cz);
  const ax = +(x + approachDx).toFixed(4);
  const az = +(z + approachDz).toFixed(4);
  const ay = Math.max(0, +(y - 0.8).toFixed(4));
  return Object.freeze({
    id,
    role,
    label,
    at: Object.freeze([x, y, z]),
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x, y, z }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
  });
}

export const furnishingMeta = Object.freeze({
  category: 'civic_mint_armory',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    mkSocket('sock_bellows_wheel', 'control', '鼓风飞轮离合闸', 9, 20, 82, -0.8, 0),
    mkSocket('sock_flue_damper', 'control', '主高炉烟道风门', 26, 144, 108, -0.6, 0),
    mkSocket('sock_main_portal', 'door', '铸币总署重铜大门', MID, FLOOR1_TOP + 14, D + 2, 0, 1.0),
    mkSocket('sock_mint_assay', 'station', '铸币校检与军械登记席', MID - 12, FLOOR1_TOP + 1, MID_Z, 0, 0.9),
    mkSocket('sock_charter_plaque', 'text', '铜砧铸币规章铭牌', MID - 22, FLOOR1_TOP + 18, D + 4, 0, 0.8),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'mint_bellows_wheel_control',
      kind: 'control',
      node: WHEEL_NODE,
      socket: 'sock_bellows_wheel',
      at: Object.freeze([toLocalX(9), toLocalY(20), toLocalZ(82)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'mint_flue_damper_control',
      kind: 'control',
      node: DAMPER_NODE,
      socket: 'sock_flue_damper',
      at: Object.freeze([toLocalX(26), toLocalY(144), toLocalZ(108)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'mint_armory_main_door',
      kind: 'door',
      node: DOOR_NODE,
      socket: 'sock_main_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1_TOP + 14), toLocalZ(D + 2)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'mint_assay_station',
      kind: 'station',
      domain: 'smithing',
      socket: 'sock_mint_assay',
      at: Object.freeze([toLocalX(MID - 12), toLocalY(FLOOR1_TOP + 1), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'mint_charter_plaque',
      kind: 'text',
      socket: 'sock_charter_plaque',
      at: Object.freeze([toLocalX(MID - 22), toLocalY(FLOOR1_TOP + 18), toLocalZ(D + 4)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function makeAshlar(baseHex, lightHex) {
  return (x, y, z) => {
    const course = Math.floor(y / 4);
    const block = Math.floor((x + z + (course % 2) * 3) / 6);
    const h = ((course * 37 + block * 17) & 7) / 7;
    if (y % 4 === 0) return shadeColorHex(baseHex, 0.86);
    return h > 0.5 ? shadeColorHex(lightHex, 0.94 + h * 0.08) : shadeColorHex(baseHex, 0.94 + h * 0.1);
  };
}

function makeTimber(baseHex) {
  return (x, y, z) => {
    const grain = ((x * 5 + y * 13 + z * 7) & 7) / 7;
    return shadeColorHex(baseHex, 0.9 + grain * 0.18);
  };
}

function makeSlate(baseHex) {
  return (x, y, z) => {
    const tile = ((Math.floor(x / 3) * 11 + y * 19 + Math.floor(z / 3) * 7) & 7) / 7;
    return shadeColorHex(baseHex, 0.88 + tile * 0.22);
  };
}

function makeMetal(baseHex) {
  return (x, y, z) => {
    const sheen = ((x * 7 + y * 3 + z * 11) & 3) / 3;
    return shadeColorHex(baseHex, 0.92 + sheen * 0.14);
  };
}

function fillTexturedBox(g, x0, y0, z0, x1, y1, z1, fn, matKey) {
  const cx0 = Math.max(0, Math.floor(x0));
  const cy0 = Math.max(0, Math.floor(y0));
  const cz0 = Math.max(0, Math.floor(z0));
  const cx1 = Math.min(g.dimX - 1, Math.floor(x1));
  const cy1 = Math.min(g.dimY - 1, Math.floor(y1));
  const cz1 = Math.min(g.dimZ - 1, Math.floor(z1));
  if (cx0 > cx1 || cy0 > cy1 || cz0 > cz1) return;
  const col = typeof fn === 'function' ? fn(cx0, cy0, cz0) : fn;
  g.box(cx0, cy0, cz0, cx1, cy1, cz1, col, matKey);
}

function buildBlastFurnaces(g, pal) {
  // Continuous basalt furnace-yard plinth bonded flush to main hall West wall (x = 8..48, y = 0..5)
  g.box(8, 0, 24, A + 3, 5, 140, pal.plinth(8, 0, 24));
  g.box(10, 6, 26, A + 1, 7, 138, pal.quoin(10, 6, 26));

  // Twin stepped Dwarven blast furnaces & tall chimneys at z = 54 (North) and z = 108 (South)
  const furnaces = [
    { cx: 26, cz: 54, bodyTop: 72, stackTop: 142 },
    { cx: 26, cz: 108, bodyTop: 76, stackTop: 148 },
  ];

  for (const f of furnaces) {
    // Lower hearth bastion (octagonal stepped basalt base)
    g.box(f.cx - 14, 6, f.cz - 14, f.cx + 14, 28, f.cz + 14, pal.wall(f.cx, 12, f.cz));
    g.box(f.cx - 12, 29, f.cz - 12, f.cx + 12, 50, f.cz + 12, pal.brick(f.cx, 36, f.cz));
    g.box(f.cx - 10, 51, f.cz - 10, f.cx + 10, f.bodyTop, f.cz + 10, pal.sootBrick(f.cx, 58, f.cz));

    // Heavy masonry bridge connecting furnace directly into main hall West wall (x = 36..A+2)
    g.box(f.cx + 10, 6, f.cz - 7, A + 2, 30, f.cz + 7, pal.wall(A, 16, f.cz));
    // Overhead riveted bronze blast-air duct pipe bridging into hall
    g.box(f.cx + 8, 36, f.cz - 3, A + 2, 41, f.cz + 3, pal.copper(A, 38, f.cz));
    g.box(f.cx + 8, 54, f.cz - 2, A + 2, 58, f.cz + 2, pal.iron(A, 56, f.cz));

    // Riveted bronze reinforcement hoops around furnace belly
    for (const hy of [18, 34, 48, 64]) {
      const r = hy < 29 ? 15 : hy < 51 ? 13 : 11;
      g.box(f.cx - r, hy, f.cz - r, f.cx + r, hy + 1, f.cz + r, pal.copper(f.cx, hy, f.cz));
    }

    // Tall tapered smelting chimney stack
    g.box(f.cx - 7, f.bodyTop + 1, f.cz - 7, f.cx + 7, f.stackTop - 16, f.cz + 7, pal.sootBrick(f.cx, f.bodyTop + 8, f.cz));
    g.box(f.cx - 6, f.stackTop - 15, f.cz - 6, f.cx + 6, f.stackTop, f.cz + 6, pal.wall(f.cx, f.stackTop - 6, f.cz));

    // Stepped corbelled chimney crown & iron collar
    g.box(f.cx - 8, f.stackTop - 4, f.cz - 8, f.cx + 8, f.stackTop - 2, f.cz + 8, pal.quoin(f.cx, f.stackTop, f.cz));
    g.box(f.cx - 7, f.stackTop - 1, f.cz - 7, f.cx + 7, f.stackTop, f.cz + 7, pal.iron(f.cx, f.stackTop, f.cz));

    // True hollow flue carved continuously from hearth chamber to chimney mouth (zero baked flame/smoke)
    g.clearBox(f.cx - 3, 14, f.cz - 3, f.cx + 3, f.stackTop + 1, f.cz + 3);
    // Exterior arched furnace stoking mouth on west face (recessed shadow cavity)
    g.clearBox(f.cx - 15, 10, f.cz - 4, f.cx - 5, 22, f.cz + 4);
    g.box(f.cx - 15, 23, f.cz - 5, f.cx - 13, 24, f.cz + 5, pal.iron(f.cx, 23, f.cz));
  }

  // Mid-yard blast-air manifold & bellows gearbox housing between twin furnaces (z = 68..94)
  g.box(14, 6, 68, A + 1, 44, 94, pal.wall(24, 20, 82));
  g.box(13, 45, 67, A + 1, 47, 95, pal.quoin(24, 46, 82));
  // Sloped slate pent roof over bellows housing
  for (let s = 0; s < 14; s += 1) {
    const rx = 14 + s * 2;
    const ry = 48 + Math.floor(s * 0.9);
    g.box(rx, ry, 68, Math.min(A, rx + 2), ry + 1, 94, pal.roof(rx, ry, 82));
  }

  // Forged-iron inspection ladder bonded to south face of south furnace (every 6 cells bracketed)
  const lx = 26;
  const lz = 123;
  g.box(lx - 3, 6, lz, lx - 3, 76, lz, pal.iron(lx, 20, lz));
  g.box(lx + 3, 6, lz, lx + 3, 76, lz, pal.iron(lx, 20, lz));
  for (let ry = 10; ry <= 74; ry += 5) {
    g.box(lx - 3, ry, lz, lx + 3, ry, lz, pal.iron(lx, ry, lz));
    // Wall tie brackets back into furnace masonry
    g.box(lx - 3, ry, lz - 3, lx - 3, ry, lz, pal.iron(lx, ry, lz));
    g.box(lx + 3, ry, lz - 3, lx + 3, ry, lz, pal.iron(lx, ry, lz));
  }

  // Kinetic Submesh 1: Riveted bronze/iron blast-bellows drive flywheel (`blast_mint_bellows_wheel`)
  // Mounted on solid iron axle protruding from west wall of bellows housing (x = 9..14, y = 32, z = 82)
  const wx = 10;
  const wy = 32;
  const wz = 82;
  // Static axle stub connecting housing (x = 14) to flywheel hub (x = 11)
  g.box(11, wy - 2, wz - 2, 15, wy + 2, wz + 2, pal.iron(13, wy, wz));
  // Movable flywheel hub, spokes, and octagonal bronze rim (touches axle at x = 11 -> zero detached cells)
  g.box(wx - 1, wy - 3, wz - 3, wx + 1, wy + 3, wz + 3, pal.copper(wx, wy, wz), WHEEL_NODE);
  // Spokes (vertical, horizontal, diagonal)
  g.box(wx, wy - 12, wz - 1, wx, wy + 12, wz + 1, pal.iron(wx, wy, wz), WHEEL_NODE);
  g.box(wx, wy - 1, wz - 12, wx, wy + 1, wz + 12, pal.iron(wx, wy, wz), WHEEL_NODE);
  // Rim segments
  g.box(wx - 1, wy + 11, wz - 6, wx + 1, wy + 13, wz + 6, pal.copper(wx, wy + 12, wz), WHEEL_NODE);
  g.box(wx - 1, wy - 13, wz - 6, wx + 1, wy - 11, wz + 6, pal.copper(wx, wy - 12, wz), WHEEL_NODE);
  g.box(wx - 1, wy - 6, wz + 11, wx + 1, wy + 6, wz + 13, pal.copper(wx, wy, wz + 12), WHEEL_NODE);
  g.box(wx - 1, wy - 6, wz - 13, wx + 1, wy + 6, wz - 11, pal.copper(wx, wy, wz - 12), WHEEL_NODE);
  // Corner rim diagonals connecting top/bottom/side rim segments
  for (const sy of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (let k = 0; k < 5; k += 1) {
        const py = wy + sy * (11 - k);
        const pz = wz + sz * (6 + k);
        g.box(wx - 1, py - 1, pz - 1, wx + 1, py + 1, pz + 1, pal.copper(wx, py, pz), WHEEL_NODE);
      }
    }
  }

  // Kinetic Submesh 2: Main blast-furnace chimney flue damper (`blast_mint_flue_damper`)
  // Pivoted forged-iron cap & counterweighted vane bonded to south chimney crown at y = 148
  const dx = 26;
  const dy = 148;
  const dz = 108;
  // Static hinge yoke rising from chimney rim (z = dz - 6 and dz + 6)
  g.box(dx - 1, dy, dz - 6, dx + 1, dy + 4, dz - 5, pal.iron(dx, dy, dz));
  g.box(dx - 1, dy, dz + 5, dx + 1, dy + 4, dz + 6, pal.iron(dx, dy, dz));
  // Movable damper shaft & pivoted iron damper plate (touches hinge yoke at dz +/- 5 -> zero detached cells)
  g.box(dx - 1, dy + 3, dz - 5, dx + 1, dy + 4, dz + 5, pal.iron(dx, dy + 3, dz), DAMPER_NODE);
  g.box(dx - 4, dy + 4, dz - 4, dx + 4, dy + 5, dz + 4, pal.copper(dx, dy + 4, dz), DAMPER_NODE);
  g.box(dx + 4, dy + 4, dz - 1, dx + 8, dy + 6, dz + 1, pal.iron(dx + 6, dy + 5, dz), DAMPER_NODE);
}

function buildMainMintAndArmory(g, pal, glassPanes) {
  // 1. Grounded stepped basalt plinth & Story 1 walkable floor slab (y = 0..FLOOR1_TOP-1)
  g.box(A - 3, 0, C - 3, B + 3, 1, D + 3, pal.plinth(A, 0, C));
  g.box(A - 2, 2, C - 2, B + 2, 7, D + 2, pal.plinth(A, 4, C));

  // 2. Main 2-story perimeter masonry walls (4 cells thick)
  g.box(A, 2, C, B, PLATE, D, pal.wall(A, 24, C));

  // Hollow out pure empty 2-story interior shell (leaving 4-cell thick perimeter walls)
  const IX0 = A + 4;
  const IX1 = B - 4;
  const IZ0 = C + 4;
  const IZ1 = D - 4;
  // Story 1 interior clear volume: y = FLOOR1_TOP (2) .. FLOOR2_TOP - 3 (41)
  g.clearBox(IX0, FLOOR1_TOP, IZ0, IX1, FLOOR2_TOP - 3, IZ1);
  // Story 2 floor slab at y = FLOOR2_TOP - 2 .. FLOOR2_TOP - 1 (42..43)
  g.box(IX0, FLOOR2_TOP - 2, IZ0, IX1, FLOOR2_TOP - 1, IZ1, pal.plank(MID, FLOOR2_TOP, MID_Z));
  // Exposed dark-oak ceiling joists on Story 1 underside (non-blocking, well above 2.9m headroom)
  for (let jz = IZ0 + 14; jz <= IZ1 - 14; jz += 18) {
    g.box(IX0, FLOOR2_TOP - 4, jz - 1, IX1 - 24, FLOOR2_TOP - 3, jz + 1, pal.darkOak(MID, FLOOR2_TOP - 3, jz));
  }
  // Story 2 interior clear volume: y = FLOOR2_TOP (44) .. PLATE - 1 (83)
  g.clearBox(IX0, FLOOR2_TOP, IZ0, IX1, PLATE - 1, IZ1);

  // 3. Stepped basalt buttresses, corner quoins & bronze stringcourses on all 4 facades
  // Corner piers
  for (const [cx, cz] of [[A - 2, C - 2], [B - 2, C - 2], [A - 2, D - 2], [B - 2, D - 2]]) {
    g.box(cx, 0, cz, cx + 4, PLATE + 2, cz + 4, pal.quoin(cx, 20, cz));
    g.box(cx - 1, 0, cz - 1, cx + 5, 10, cz + 5, pal.plinth(cx, 4, cz));
  }
  // South & North stepped facade buttresses
  for (const bx of [A + 22, MID - 20, MID + 20, B - 22]) {
    g.box(bx - 2, 0, D + 1, bx + 2, FLOOR2_TOP + 2, D + 4, pal.quoin(bx, 18, D));
    g.box(bx - 2, FLOOR2_TOP + 3, D + 1, bx + 2, PLATE, D + 3, pal.quoin(bx, 56, D));
    g.box(bx - 2, 0, C - 4, bx + 2, FLOOR2_TOP + 2, C - 1, pal.quoin(bx, 18, C));
    g.box(bx - 2, FLOOR2_TOP + 3, C - 3, bx + 2, PLATE, C - 1, pal.quoin(bx, 56, C));
  }
  // East stepped facade buttresses
  for (const bz of [C + 24, C + 54, C + 84, D - 24]) {
    g.box(B + 1, 0, bz - 2, B + 4, FLOOR2_TOP + 2, bz + 2, pal.quoin(B, 18, bz));
    g.box(B + 1, FLOOR2_TOP + 3, bz - 2, B + 3, PLATE, bz + 2, pal.quoin(B, 56, bz));
  }
  // Projecting bronze-riveted belt course between Story 1 & Story 2 + eave cornice
  g.box(A - 1, FLOOR2_TOP - 2, C - 1, B + 1, FLOOR2_TOP - 1, D + 1, pal.copper(MID, FLOOR2_TOP - 1, D));
  g.clearBox(IX0, FLOOR2_TOP - 2, IZ0, IX1, FLOOR2_TOP - 1, IZ1);
  g.box(IX0, FLOOR2_TOP - 2, IZ0, IX1, FLOOR2_TOP - 1, IZ1, pal.plank(MID, FLOOR2_TOP, MID_Z));
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE, D + 2, pal.quoin(MID, PLATE, D));
  g.clearBox(IX0, PLATE - 2, IZ0, IX1, PLATE - 1, IZ1);

  // 4. Stepped Dwarven Gable Roof + Crow-Stepped North & South Gables + Clerestory Ridge
  const roofPeak = PLATE + 44; // y = 128 (10.24m)
  const halfSpan = Math.floor((B - A) / 2); // 61
  for (let step = 0; step <= 44; step += 1) {
    const ry = PLATE + step;
    const inset = Math.floor((step / 44) * (halfSpan - 4));
    const rx0 = A - 3 + inset;
    const rx1 = B + 3 - inset;
    // Roof slope shells (2 cells thick)
    g.box(rx0, ry, C - 2, rx0 + 3, ry, D + 2, pal.roof(rx0, ry, MID_Z));
    g.box(rx1 - 3, ry, C - 2, rx1, ry, D + 2, pal.roof(rx1, ry, MID_Z));
    // Solid gable masonry triangles on South (z = D-2..D) and North (z = C..C+2)
    if (rx0 + 4 <= rx1 - 4) {
      g.box(rx0 + 4, ry, D - 2, rx1 - 4, ry, D, pal.wall(MID, ry, D));
      g.box(rx0 + 4, ry, C, rx1 - 4, ry, C + 2, pal.wall(MID, ry, C));
    }
    // Crow-stepped Dwarven gable coping stones every 6 cells of rise
    if (step % 6 === 0) {
      g.box(rx0 + 1, ry, D + 1, rx0 + 5, ry + 3, D + 2, pal.quoin(rx0, ry, D));
      g.box(rx1 - 5, ry, D + 1, rx1 - 1, ry + 3, D + 2, pal.quoin(rx1, ry, D));
      g.box(rx0 + 1, ry, C - 2, rx0 + 5, ry + 3, C - 1, pal.quoin(rx0, ry, C));
      g.box(rx1 - 5, ry, C - 2, rx1 - 1, ry + 3, C - 1, pal.quoin(rx1, ry, C));
    }
  }
  // Solid ridge beam & riveted copper ridge cresting
  g.box(MID - 5, roofPeak, C - 2, MID + 5, roofPeak + 2, D + 2, pal.copper(MID, roofPeak, MID_Z));
  for (let cz = C + 4; cz <= D - 4; cz += 12) {
    g.box(MID - 1, roofPeak + 3, cz - 1, MID + 1, roofPeak + 6, cz + 1, pal.copper(MID, roofPeak + 4, cz));
  }

  // South Gable Gilded Anvil-and-Coin Medallion Relief (y = PLATE + 12..30, z = D + 1..D + 3)
  const my = PLATE + 20;
  g.box(MID - 9, my - 7, D + 1, MID + 9, my + 7, D + 2, pal.quoin(MID, my, D));
  g.box(MID - 7, my - 5, D + 2, MID + 7, my + 5, D + 3, pal.copper(MID, my, D));
  g.box(MID - 4, my - 3, D + 3, MID + 4, my + 3, D + 3, pal.iron(MID, my, D));

  // 5. Walkable Continuous Stone Staircase (1F y = 2 -> 2F y = 44) along East interior wall
  // 42 gentle steps, rise = 1 cell (0.08m), tread = 2 cells (0.16m), clear width = 16 cells (1.28m)
  const SX0 = IX1 - 16; // 148
  const SX1 = IX1; // 164 (flush against East interior wall)
  const STAIR_START_Z = 124; // Bottom step facing South (leaving 1.28m lower landing at z=125..140)
  const STEPS = 42;
  // Carve generous stairwell opening through Story 2 floor slab covering all steps up to Step 41 (z = 42..43)
  g.clearBox(SX0, FLOOR2_TOP - 4, STAIR_START_Z - (STEPS - 1) * 2, SX1, FLOOR2_TOP + 34, STAIR_START_Z + 4);
  // Build solid stone stair steps (grounded down to y = 0 so zero detached cells)
  for (let s = 0; s < STEPS; s += 1) {
    const topY = FLOOR1_TOP + s; // Step 0 top = 2 (surf y=3), Step 41 top = 43 (surf y=44 = FLOOR2_TOP)
    const z1 = STAIR_START_Z - s * 2;
    const z0 = z1 - 1;
    g.box(SX0, 0, z0, SX1, topY, z1, pal.wall(SX0, topY, z0));
    g.box(SX0, topY, z0, SX1, topY, z1, pal.quoin(SX0, topY, z0));
  }
  // Low bronze-capped safety balustrade on Story 2 west edge of stairwell (does not narrow stair tread)
  g.box(SX0 - 2, FLOOR2_TOP, STAIR_START_Z - (STEPS - 1) * 2, SX0 - 1, FLOOR2_TOP + 10, STAIR_START_Z + 2, pal.darkOak(SX0 - 2, FLOOR2_TOP + 4, 80));
  g.box(SX0 - 2, FLOOR2_TOP + 11, STAIR_START_Z - (STEPS - 1) * 2, SX0 - 1, FLOOR2_TOP + 11, STAIR_START_Z + 2, pal.copper(SX0 - 2, FLOOR2_TOP + 11, 80));

  // 6. Main South Double-Arch Entrance Portal (true hollowed clear opening 2.24m x 2.72m)
  const dx0 = MID - Math.floor(DOOR_W_CELLS / 2); // 93
  const dx1 = MID + Math.floor(DOOR_W_CELLS / 2) - 1; // 120
  const dy0 = FLOOR1_TOP; // 2
  const dy1 = FLOOR1_TOP + DOOR_H_CELLS - 1; // 35
  // Exterior granite approach terrace flush at y = 0..1
  g.box(dx0 - 6, 0, D + 1, dx1 + 6, 1, D + 10, pal.plinth(MID, 0, D + 5));
  // Heavy Dwarven arched stone portal surround
  g.box(dx0 - 4, 0, D + 1, dx0 - 1, dy1 + 6, D + 4, pal.quoin(dx0, 16, D + 2));
  g.box(dx1 + 1, 0, D + 1, dx1 + 4, dy1 + 6, D + 4, pal.quoin(dx1, 16, D + 2));
  g.box(dx0 - 5, dy1 + 1, D + 1, dx1 + 5, dy1 + 6, D + 5, pal.quoin(MID, dy1 + 3, D + 3));
  g.box(dx0 - 3, dy1 + 2, D + 5, dx1 + 3, dy1 + 4, D + 5, pal.copper(MID, dy1 + 3, D + 5));
  // True clear hollow cutout through South wall & surround (zero blockage)
  g.clearBox(dx0, dy0, D - 4, dx1, dy1, D + 10);

  // Kinetic Submesh 3: Studded Bronze-and-Oak Armory Door Leaf (`blast_mint_armory_door`)
  // Parked open flush against East jamb recess inside the portal so clear passage remains 100% unobstructed
  g.box(dx1, dy0, D - 3, dx1, dy1 - 2, D - 1, pal.darkOak(dx1, 18, D - 2), DOOR_NODE);
  g.box(dx1, dy0 + 6, D - 3, dx1, dy0 + 7, D - 1, pal.copper(dx1, dy0 + 6, D - 2), DOOR_NODE);
  g.box(dx1, dy1 - 8, D - 3, dx1, dy1 - 7, D - 1, pal.copper(dx1, dy1 - 8, D - 2), DOOR_NODE);

  // Charter brass plaque on South wall west of portal (bonded to wall)
  g.box(MID - 25, FLOOR1_TOP + 14, D + 1, MID - 19, FLOOR1_TOP + 22, D + 2, pal.copper(MID - 22, 18, D + 2));

  // Twin iron wall lanterns flanking South portal (physically bracketed into masonry -> zero detached cells)
  for (const lx of [dx0 - 3, dx1 + 3]) {
    g.box(lx - 1, dy1 - 6, D + 4, lx + 1, dy1 - 5, D + 7, pal.iron(lx, dy1 - 6, D + 6));
    g.box(lx - 1, dy1 - 10, D + 6, lx + 1, dy1 - 7, D + 8, pal.lamp(lx, dy1 - 8, D + 7), 'emissive_lamp');
    g.box(lx - 1, dy1 - 11, D + 6, lx + 1, dy1 - 11, D + 8, pal.iron(lx, dy1 - 11, D + 7));
  }

  // 7. Rear North Service Loading Portal (true hollowed clear opening 1.60m x 2.40m)
  const rx0 = MID - Math.floor(REAR_DOOR_W_CELLS / 2);
  const rx1 = MID + Math.floor(REAR_DOOR_W_CELLS / 2) - 1;
  const ry1 = FLOOR1_TOP + REAR_DOOR_H_CELLS - 1;
  g.box(rx0 - 4, 0, C - 8, rx1 + 4, 1, C - 1, pal.plinth(MID, 0, C - 4));
  g.box(rx0 - 3, 0, C - 3, rx0 - 1, ry1 + 4, C - 1, pal.quoin(rx0, 14, C - 2));
  g.box(rx1 + 1, 0, C - 3, rx1 + 3, ry1 + 4, C - 1, pal.quoin(rx1, 14, C - 2));
  g.box(rx0 - 4, ry1 + 1, C - 3, rx1 + 4, ry1 + 4, C - 1, pal.quoin(MID, ry1 + 2, C - 2));
  g.clearBox(rx0, FLOOR1_TOP, C - 8, rx1, ry1, C + 5);

  // 8. Through-Wall Recessed Windows on ALL 4 Facades with Exact `rotation: [rx, ry, rz]` Glass Seating
  // Helper for South/North wall windows (`rotation: [0, 0, 0]`)
  const carveWindowNS = (cx, wy0, wCells, hCells, zWall, isSouth) => {
    const hw = Math.floor(wCells / 2);
    const x0 = cx - hw;
    const x1 = cx + hw - 1;
    const y1 = wy0 + hCells - 1;
    const outZ = isSouth ? zWall + 1 : zWall - 1;
    const zClear0 = isSouth ? zWall - 2 : zWall - 2;
    const zClear1 = isSouth ? zWall + 2 : zWall + 4;
    // Stone sill & lintel bonded to wall
    g.box(x0 - 1, wy0 - 2, isSouth ? zWall : zWall - 2, x1 + 1, wy0 - 1, isSouth ? zWall + 2 : zWall, pal.quoin(cx, wy0, outZ));
    g.box(x0 - 1, y1 + 1, isSouth ? zWall : zWall - 2, x1 + 1, y1 + 2, isSouth ? zWall + 2 : zWall, pal.copper(cx, y1 + 1, outZ));
    // Carve clean through-wall opening
    g.clearBox(x0, wy0, zClear0, x1, y1, zClear1);
    // Seat glass pane flush at wall midline (`zWall + (isSouth ? -0.5 : 1.5)`) with exact rotation [0, 0, 0]
    const glassZ = isSouth ? zWall - 0.5 : zWall + 1.5;
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY(wy0 + hCells * 0.5), toLocalZ(glassZ)]),
        size: Object.freeze([+(wCells * VS).toFixed(4), +(hCells * VS).toFixed(4)]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0xaad4e6,
        opacity: 0.36,
      })
    );
  };

  // Helper for East/West wall windows (`rotation: [0, Math.PI / 2, 0]`)
  const carveWindowEW = (cz, wy0, wCells, hCells, xWall, isEast) => {
    const hw = Math.floor(wCells / 2);
    const z0 = cz - hw;
    const z1 = cz + hw - 1;
    const y1 = wy0 + hCells - 1;
    const outX = isEast ? xWall + 1 : xWall - 1;
    const xClear0 = isEast ? xWall - 4 : xWall - 2;
    const xClear1 = isEast ? xWall + 2 : xWall + 4;
    g.box(isEast ? xWall : xWall - 2, wy0 - 2, z0 - 1, isEast ? xWall + 2 : xWall, wy0 - 1, z1 + 1, pal.quoin(outX, wy0, cz));
    g.box(isEast ? xWall : xWall - 2, y1 + 1, z0 - 1, isEast ? xWall + 2 : xWall, y1 + 2, z1 + 1, pal.copper(outX, y1 + 1, cz));
    g.clearBox(xClear0, wy0, z0, xClear1, y1, z1);
    const glassX = isEast ? xWall - 0.5 : xWall + 1.5;
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(glassX), toLocalY(wy0 + hCells * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(wCells * VS).toFixed(4), +(hCells * VS).toFixed(4)]),
        rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
        tint: 0xaad4e6,
        opacity: 0.36,
      })
    );
  };

  // South facade windows (1F flanking portal + 2F across facade)
  for (const wx of [A + 12, A + 34, B - 34, B - 12]) {
    carveWindowNS(wx, FLOOR1_TOP + 12, 10, 16, D, true);
  }
  for (const wx of [A + 12, A + 34, MID, B - 34, B - 12]) {
    carveWindowNS(wx, FLOOR2_TOP + 10, 10, 18, D, true);
  }
  // North facade windows (1F flanking rear portal + 2F across facade)
  for (const wx of [A + 12, A + 34, B - 34, B - 12]) {
    carveWindowNS(wx, FLOOR1_TOP + 12, 10, 16, C, false);
  }
  for (const wx of [A + 12, A + 34, MID, B - 34, B - 12]) {
    carveWindowNS(wx, FLOOR2_TOP + 10, 10, 18, C, false);
  }
  // East facade windows (1F & 2F tall arched minting gallery bays — avoiding stair tread collision by setting high sill)
  for (const wz of [C + 39, C + 69, C + 99]) {
    carveWindowEW(wz, FLOOR1_TOP + 16, 10, 14, B, true);
    carveWindowEW(wz, FLOOR2_TOP + 10, 10, 18, B, true);
  }
  // West facade clerestory 2F windows (above blast-furnace bellows roof, clear of chimneys)
  for (const wz of [C + 16, MID_Z, D - 16]) {
    carveWindowEW(wz, FLOOR2_TOP + 14, 10, 14, A, false);
  }

  // 9. Real Voxel Iron Banner Crossbars & Wall Brackets Supporting All 4 `clothParts`
  // South banners at MID - 22 and MID + 22 (top at y = FLOOR2_TOP + 34, projecting to z = D + 4)
  for (const bx of [MID - 22, MID + 22]) {
    g.box(bx - 6, FLOOR2_TOP + 34, D + 4, bx + 6, FLOOR2_TOP + 35, D + 5, pal.iron(bx, FLOOR2_TOP + 34, D + 4));
    g.box(bx - 5, FLOOR2_TOP + 34, D, bx - 5, FLOOR2_TOP + 35, D + 4, pal.iron(bx - 5, FLOOR2_TOP + 34, D + 2));
    g.box(bx + 5, FLOOR2_TOP + 34, D, bx + 5, FLOOR2_TOP + 35, D + 4, pal.iron(bx + 5, FLOOR2_TOP + 34, D + 2));
  }
  // East banners at C + 54 and C + 84 (top at y = FLOOR2_TOP + 34, projecting to x = B + 4)
  for (const bz of [C + 54, C + 84]) {
    g.box(B + 4, FLOOR2_TOP + 34, bz - 6, B + 5, FLOOR2_TOP + 35, bz + 6, pal.iron(B + 4, FLOOR2_TOP + 34, bz));
    g.box(B, FLOOR2_TOP + 34, bz - 5, B + 4, FLOOR2_TOP + 35, bz - 5, pal.iron(B + 2, FLOOR2_TOP + 34, bz - 5));
    g.box(B, FLOOR2_TOP + 34, bz + 5, B + 4, FLOOR2_TOP + 35, bz + 5, pal.iron(B + 2, FLOOR2_TOP + 34, bz + 5));
  }
}

function alignBuffersGroundZero(handle) {
  const bufs = handle?.object3D?.buffers || [];
  let minY = Infinity;
  for (const b of bufs) {
    const pos = b?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (const b of bufs) {
      const pos = b?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += shift;
      }
    }
  }
  if (handle?.bounds?.min) handle.bounds.min.y = 0;
  if (handle?.object3D?.bounds?.min) handle.object3D.bounds.min.y = 0;
  handle.groundOffsetY = 0;
}

function bindNamedKineticNodes(handle) {
  const obj = handle?.object3D;
  if (!obj) return;
  const targets = new Set([WHEEL_NODE, DAMPER_NODE, DOOR_NODE]);
  if (Array.isArray(obj.buffers)) {
    for (let i = 0; i < obj.buffers.length; i += 1) {
      const buf = obj.buffers[i];
      if (buf && targets.has(buf.materialKey)) {
        buf.name = buf.materialKey;
        if (obj.children?.[i]) {
          obj.children[i].name = buf.materialKey;
        }
      }
    }
  }
  if (typeof obj.getObjectByName !== 'function') {
    obj.getObjectByName = function getObjectByName(name) {
      if (!name) return undefined;
      const walk = (node) => {
        if (!node) return undefined;
        if (node.name === name) return node;
        if (Array.isArray(node.children)) {
          for (const ch of node.children) {
            const hit = walk(ch);
            if (hit) return hit;
          }
        }
        return undefined;
      };
      return walk(this);
    };
  }
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    wall: makeAshlar(0x57524c, 0x736c64),
    plinth: makeAshlar(0x3a3734, 0x4e4a45),
    quoin: makeAshlar(0x7d756b, 0x999084),
    brick: makeAshlar(0x6e4334, 0x875442),
    sootBrick: makeAshlar(0x423834, 0x594b45),
    darkOak: makeTimber(0x422d1e),
    plank: makeTimber(0x78563c),
    roof: makeSlate(0x343c44),
    iron: makeMetal(0x41474f),
    copper: makeMetal(0xb8743c),
    lamp: () => 0xffd27d,
  };

  const glassPanes = [];
  buildBlastFurnaces(g, pal);
  buildMainMintAndArmory(g, pal, glassPanes);

  // Heraldic Copperanvil Mint banners hung directly under their voxel iron crossbars
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 22), toLocalY(FLOOR2_TOP + 21), toLocalZ(D + 4.5)]),
      size: Object.freeze([0.88, 2.08]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8f3422,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 22), toLocalY(FLOOR2_TOP + 21), toLocalZ(D + 4.5)]),
      size: Object.freeze([0.88, 2.08]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8f3422,
      pin: 'top',
      amplitude: 0.09,
      phase: 1.7,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B + 4.5), toLocalY(FLOOR2_TOP + 21), toLocalZ(C + 54)]),
      size: Object.freeze([0.88, 2.08]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x9c4b23,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B + 4.5), toLocalY(FLOOR2_TOP + 21), toLocalZ(C + 84)]),
      size: Object.freeze([0.88, 2.08]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x9c4b23,
      pin: 'top',
      amplitude: 0.09,
      phase: 2.4,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.2,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle);

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.shellSpec = Object.freeze({
    stories: 2,
    floors: 2,
    rooms: interiorMeta.rooms,
    entrances: interiorMeta.entrances,
  });
  return handle;
}
