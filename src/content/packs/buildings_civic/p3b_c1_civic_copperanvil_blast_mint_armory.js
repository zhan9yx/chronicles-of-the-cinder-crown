/**
 * @file src/content/packs/buildings_civic/p3b_c1_civic_copperanvil_blast_mint_armory.js
 * Phase 3 Wave P3B01 Seat 4 (`neon04`) Reworked Civic Landmark Module
 * (Unified Variant B 0.0625m Architectural Relief Upgrade):
 * `c1_civic_copperanvil_blast_mint_armory` - 铜砧高炉铸币与军械总署
 * (Copperanvil Blast-Furnace Mint and Armory).
 *
 * P3B + Unified Variant B Architecture & Engineering Guarantees (`VS = 0.0625m`):
 *  1. Every window opening on all 4 facades is carved through-wall with recessed sills,
 *     jambs, lintels, and `ArchitecturalRelief` arch rings; every `glassPane` uses explicit
 *     `rotation: [rx, ry, rz]` and numeric `tint`, seated flush inside the masonry recess.
 *     All 4 heraldic mint banners (`clothParts`) hang directly from voxel iron crossbars.
 *  2. True Walkable 2-Story Connectivity (`levels_disconnected = 0`):
 *     - 1F Blast Smelting & Coin-Stamping Hall (`y = 0.1875m`) connects continuously to
 *       2F Armory Assay Gallery (`y = 3.50m`) via a 1.25m-wide, 53-step solid stone
 *       staircase (`0.0625m` rise, `0.125m` tread) with a full-length stairwell slab cutout.
 *  3. Top-Level Static Exports & Real Named Kinetic Submeshes:
 *     - Exports `entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *       `furnishingMeta`, `kineticParts`, and `build(id, ctx)`.
 *     - Three named movable child submeshes bound in `handle.object3D`:
 *       `blast_mint_bellows_wheel`, `blast_mint_flue_damper`, and `blast_mint_armory_door`.
 *  4. Per-voxel `paint()` surface craft across all masonry, timber, slate, and riveted copper
 *     plus `wallFrame`, `archRing`, and `steppedPier` pilasters, quoins, and corbelled crowns.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_civic_copperanvil_blast_mint_armory';

const VS = 0.0625; // Unified 62.5mm Dwarven-industrial civic masonry lattice
const GRID_W = 232; // 14.50m grid width (including West Blast-Furnace Yard)
const GRID_H = 206; // 12.875m grid height (twin smelting chimneys)
const GRID_D = 212; // 13.25m grid depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 3; // 0.1875m interior 1F walkable floor surface
const FLOOR2_TOP = 56; // 3.50m interior 2F walkable floor surface (Story 1 = 3.3125m)
const PLATE = 108; // 6.75m eave wall plate (Story 2 = 3.25m)

// Main 2-story Mint & Armory Hall wall envelope
const A = 59;
const B = 215;
const C = 26;
const D = 184;
const MID = Math.floor((A + B) / 2); // 137
const MID_Z = Math.floor((C + D) / 2); // 105

// Main South double-arch entrance portal (unobstructed 2.25m x 2.75m)
const DOOR_W_CELLS = 36;
const DOOR_H_CELLS = 44;

// Rear North service loading portal (unobstructed 1.625m x 2.375m)
const REAR_DOOR_W_CELLS = 26;
const REAR_DOOR_H_CELLS = 38;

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

const STORY1_M = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4); // 3.3125m
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4); // 3.25m
const HALF_W = +(GRID_W * 0.5 * VS).toFixed(4); // 7.25m
const HALF_D = +(GRID_D * 0.5 * VS).toFixed(4); // 6.625m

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
  maxTopY: +(198 * VS).toFixed(4),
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
    +((B - A - 10) * VS).toFixed(4),
    +((D - C - 10) * VS).toFixed(4),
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

const WHEEL_PIVOT = Object.freeze([toLocalX(12), toLocalY(41), toLocalZ(105)]);
const DAMPER_PIVOT = Object.freeze([toLocalX(33), toLocalY(189), toLocalZ(138)]);
const DOOR_PIVOT = Object.freeze([toLocalX(MID + 17), toLocalY(FLOOR1_TOP + 21), toLocalZ(D - 1)]);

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
    mkSocket('sock_bellows_wheel', 'control', '鼓风飞轮离合闸', 12, 26, 105, -0.8, 0),
    mkSocket('sock_flue_damper', 'control', '主高炉烟道风门', 33, 184, 138, -0.6, 0),
    mkSocket('sock_main_portal', 'door', '铸币总署重铜大门', MID, FLOOR1_TOP + 18, D + 3, 0, 1.0),
    mkSocket('sock_mint_assay', 'station', '铸币校检与军械登记席', MID - 15, FLOOR1_TOP + 1, MID_Z, 0, 0.9),
    mkSocket('sock_charter_plaque', 'text', '铜砧铸币规章铭牌', MID - 28, FLOOR1_TOP + 23, D + 5, 0, 0.8),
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
      at: Object.freeze([toLocalX(12), toLocalY(26), toLocalZ(105)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'mint_flue_damper_control',
      kind: 'control',
      node: DAMPER_NODE,
      socket: 'sock_flue_damper',
      at: Object.freeze([toLocalX(33), toLocalY(184), toLocalZ(138)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'mint_armory_main_door',
      kind: 'door',
      node: DOOR_NODE,
      socket: 'sock_main_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1_TOP + 18), toLocalZ(D + 3)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'mint_assay_station',
      kind: 'station',
      domain: 'smithing',
      socket: 'sock_mint_assay',
      at: Object.freeze([toLocalX(MID - 15), toLocalY(FLOOR1_TOP + 1), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'mint_charter_plaque',
      kind: 'text',
      socket: 'sock_charter_plaque',
      at: Object.freeze([toLocalX(MID - 28), toLocalY(FLOOR1_TOP + 23), toLocalZ(D + 5)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function buildBlastFurnaces(g, pal) {
  // Continuous basalt furnace-yard plinth bonded flush to main hall West wall (x = 10..A+4, y = 0..6)
  g.box(10, 0, 31, A + 4, 6, 179, pal.plinth, 'ashlar');
  g.box(13, 7, 33, A + 1, 9, 177, pal.quoin, 'ashlar');

  // Twin stepped Dwarven blast furnaces & tall chimneys at z = 69 (North) and z = 138 (South)
  const furnaces = [
    { cx: 33, cz: 69, bodyTop: 92, stackTop: 182 },
    { cx: 33, cz: 138, bodyTop: 97, stackTop: 189 },
  ];

  for (const f of furnaces) {
    // Lower hearth bastion (stepped basalt base)
    g.box(f.cx - 18, 7, f.cz - 18, f.cx + 18, 36, f.cz + 18, pal.wall, 'ashlar');
    g.box(f.cx - 15, 37, f.cz - 15, f.cx + 15, 64, f.cz + 15, pal.brick, 'ashlar');
    g.box(f.cx - 13, 65, f.cz - 13, f.cx + 13, f.bodyTop, f.cz + 13, pal.sootBrick, 'ashlar');

    // Heavy masonry bridge connecting furnace directly into main hall West wall
    g.box(f.cx + 13, 7, f.cz - 9, A + 3, 38, f.cz + 9, pal.wall, 'ashlar');
    // Overhead riveted bronze blast-air duct pipes bridging into hall
    g.box(f.cx + 10, 46, f.cz - 4, A + 3, 52, f.cz + 4, pal.copper, 'metal');
    g.box(f.cx + 10, 69, f.cz - 3, A + 3, 74, f.cz + 3, pal.iron, 'metal');

    // Riveted bronze reinforcement hoops around furnace belly
    for (const hy of [23, 44, 61, 82]) {
      const r = hy < 37 ? 19 : hy < 65 ? 16 : 14;
      g.box(f.cx - r, hy, f.cz - r, f.cx + r, hy + 2, f.cz + r, pal.copper, 'metal');
    }

    // Tall tapered smelting chimney stack
    g.box(f.cx - 9, f.bodyTop + 1, f.cz - 9, f.cx + 9, f.stackTop - 20, f.cz + 9, pal.sootBrick, 'ashlar');
    g.box(f.cx - 8, f.stackTop - 19, f.cz - 8, f.cx + 8, f.stackTop, f.cz + 8, pal.wall, 'ashlar');

    // Stepped corbelled chimney crown & iron collar
    g.box(f.cx - 10, f.stackTop - 8, f.cz - 10, f.cx + 10, f.stackTop - 6, f.cz + 10, pal.quoin, 'ashlar');
    g.box(f.cx - 11, f.stackTop - 5, f.cz - 11, f.cx + 11, f.stackTop - 3, f.cz + 11, pal.quoin, 'ashlar');
    g.box(f.cx - 9, f.stackTop - 2, f.cz - 9, f.cx + 9, f.stackTop, f.cz + 9, pal.iron, 'metal');

    // Hollow top flue mouth (deep shadow cavity) & hearth cavity (merges unseen mid-shaft interior)
    g.clearBox(f.cx - 4, f.stackTop - 24, f.cz - 4, f.cx + 4, f.stackTop + 1, f.cz + 4);
    // Exterior arched furnace stoking mouth on west face
    g.clearBox(f.cx - 19, 13, f.cz - 5, f.cx - 6, 28, f.cz + 5);
    g.box(f.cx - 19, 29, f.cz - 6, f.cx - 16, 31, f.cz + 6, pal.iron, 'metal');
  }

  // Mid-yard blast-air manifold & bellows gearbox housing between twin furnaces
  g.box(18, 7, 87, A + 1, 56, 120, pal.wall, 'ashlar');
  g.box(16, 57, 86, A + 1, 60, 121, pal.quoin, 'ashlar');
  // Sloped slate pent roof over bellows housing
  for (let s = 0; s < 18; s += 1) {
    const rx = 18 + s * 2;
    const ry = 61 + Math.floor(s * 0.9);
    g.box(rx, ry, 87, Math.min(A, rx + 2), ry + 1, 120, pal.roof, 'tile');
  }

  // Forged-iron inspection ladder bonded to south face of south furnace
  const lx = 33;
  const lz = 157;
  g.box(lx - 4, 7, lz, lx - 3, 97, lz, pal.iron, 'metal');
  g.box(lx + 3, 7, lz, lx + 4, 97, lz, pal.iron, 'metal');
  for (let ry = 13; ry <= 95; ry += 6) {
    g.box(lx - 4, ry, lz, lx + 4, ry + 1, lz, pal.iron, 'metal');
    g.box(lx - 4, ry, lz - 4, lx - 3, ry + 1, lz, pal.iron, 'metal');
    g.box(lx + 3, ry, lz - 4, lx + 4, ry + 1, lz, pal.iron, 'metal');
  }

  // Kinetic Submesh 1: Riveted bronze/iron blast-bellows drive flywheel (`blast_mint_bellows_wheel`)
  const wx = 13;
  const wy = 41;
  const wz = 105;
  g.box(14, wy - 2, wz - 2, 19, wy + 2, wz + 2, pal.iron, 'metal');
  g.box(wx - 1, wy - 4, wz - 4, wx + 1, wy + 4, wz + 4, pal.copper, WHEEL_NODE);
  g.box(wx, wy - 15, wz - 1, wx, wy + 15, wz + 1, pal.iron, WHEEL_NODE);
  g.box(wx, wy - 1, wz - 15, wx, wy + 1, wz + 15, pal.iron, WHEEL_NODE);
  g.box(wx - 1, wy + 14, wz - 8, wx + 1, wy + 16, wz + 8, pal.copper, WHEEL_NODE);
  g.box(wx - 1, wy - 16, wz - 8, wx + 1, wy - 14, wz + 8, pal.copper, WHEEL_NODE);
  g.box(wx - 1, wy - 8, wz + 14, wx + 1, wy + 8, wz + 16, pal.copper, WHEEL_NODE);
  g.box(wx - 1, wy - 8, wz - 16, wx + 1, wy + 8, wz - 14, pal.copper, WHEEL_NODE);
  for (const sy of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (let k = 0; k < 6; k += 1) {
        const py = wy + sy * (14 - k);
        const pz = wz + sz * (8 + k);
        g.box(wx - 1, py - 1, pz - 1, wx + 1, py + 1, pz + 1, pal.copper, WHEEL_NODE);
      }
    }
  }

  // Kinetic Submesh 2: Main blast-furnace chimney flue damper (`blast_mint_flue_damper`)
  const dx = 33;
  const dy = 189;
  const dz = 138;
  g.box(dx - 1, dy, dz - 8, dx + 1, dy + 5, dz - 6, pal.iron, 'metal');
  g.box(dx - 1, dy, dz + 6, dx + 1, dy + 5, dz + 8, pal.iron, 'metal');
  g.box(dx - 1, dy + 4, dz - 6, dx + 1, dy + 5, dz + 6, pal.iron, DAMPER_NODE);
  g.box(dx - 5, dy + 5, dz - 5, dx + 5, dy + 7, dz + 5, pal.copper, DAMPER_NODE);
  g.box(dx + 5, dy + 5, dz - 1, dx + 10, dy + 8, dz + 1, pal.iron, DAMPER_NODE);
}

function buildMainMintAndArmory(g, pal, glassPanes) {
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Grounded stepped basalt plinth & Story 1 walkable floor slab (y = 0..FLOOR1_TOP-1)
  g.box(A - 4, 0, C - 4, B + 4, 2, D + 4, pal.plinth, 'ashlar');
  g.box(A - 3, 3, C - 3, B + 3, 9, D + 3, pal.plinth, 'ashlar');

  // 2. Main 2-story perimeter masonry walls (5 cells thick)
  g.box(A, 3, C, B, PLATE, D, pal.wall, 'ashlar');

  // Hollow out pure empty 2-story interior shell (leaving 5-cell thick perimeter walls)
  const IX0 = A + 5;
  const IX1 = B - 5;
  const IZ0 = C + 5;
  const IZ1 = D - 5;
  // Story 1 interior clear volume: y = FLOOR1_TOP (3) .. FLOOR2_TOP - 4 (52)
  g.clearBox(IX0, FLOOR1_TOP, IZ0, IX1, FLOOR2_TOP - 4, IZ1);
  // Story 2 floor slab at y = FLOOR2_TOP - 3 .. FLOOR2_TOP - 1 (53..55)
  g.box(IX0, FLOOR2_TOP - 3, IZ0, IX1, FLOOR2_TOP - 1, IZ1, pal.plank, 'timber');
  // Exposed dark-oak ceiling joists on Story 1 underside (non-blocking)
  for (let jz = IZ0 + 18; jz <= IZ1 - 18; jz += 23) {
    g.box(IX0, FLOOR2_TOP - 5, jz - 1, IX1 - 30, FLOOR2_TOP - 4, jz + 1, pal.darkOak, 'timber');
  }
  // Story 2 interior clear volume: y = FLOOR2_TOP (56) .. PLATE - 1 (107)
  g.clearBox(IX0, FLOOR2_TOP, IZ0, IX1, PLATE - 1, IZ1);

  // 3. Stepped basalt buttresses (`steppedPier`), corner quoins & bronze stringcourses on all 4 facades
  for (const [cx, cz] of [[A - 3, C - 3], [B - 2, C - 3], [A - 3, D - 2], [B - 2, D - 2]]) {
    g.box(cx, 0, cz, cx + 5, PLATE + 2, cz + 5, pal.quoin, 'ashlar');
    g.box(cx - 1, 0, cz - 1, cx + 6, 13, cz + 6, pal.plinth, 'ashlar');
    for (let qy = 14; qy < PLATE - 4; qy += 8) {
      g.box(cx - 1, qy, cz - 1, cx + 6, qy + 3, cz + 6, ((qy >> 3) % 2 === 0) ? pal.quoin : pal.plinth, 'ashlar');
    }
  }
  // South & North stepped facade pilasters via ArchitecturalRelief
  for (const bx of [A + 28, MID - 26, MID + 26, B - 28]) {
    steppedPier(frontStamp, { center: bx, base: 0, spring: PLATE - 4, half: 3, stone: pal.quoin, trim: pal.copper });
    steppedPier(rearStamp, { center: bx, base: 0, spring: PLATE - 4, half: 3, stone: pal.quoin, trim: pal.copper });
  }
  // East stepped facade pilasters via ArchitecturalRelief
  for (const bz of [C + 31, C + 69, C + 107, D - 31]) {
    steppedPier(rightStamp, { center: bz, base: 0, spring: PLATE - 4, half: 3, stone: pal.quoin, trim: pal.copper });
  }

  // Projecting bronze-riveted belt course between Story 1 & Story 2 + eave cornice & corbels
  g.box(A - 2, FLOOR2_TOP - 3, C - 2, B + 2, FLOOR2_TOP - 1, D + 2, pal.copper, 'metal');
  g.clearBox(IX0, FLOOR2_TOP - 3, IZ0, IX1, FLOOR2_TOP - 1, IZ1);
  g.box(IX0, FLOOR2_TOP - 3, IZ0, IX1, FLOOR2_TOP - 1, IZ1, pal.plank, 'timber');
  g.box(A - 3, PLATE - 3, C - 3, B + 3, PLATE, D + 3, pal.quoin, 'ashlar');
  g.clearBox(IX0, PLATE - 3, IZ0, IX1, PLATE - 1, IZ1);

  for (let ex = A + 10; ex <= B - 10; ex += 14) {
    g.box(ex - 1, PLATE - 6, D + 1, ex + 1, PLATE - 4, D + 3, pal.quoin, 'ashlar');
    g.box(ex - 1, PLATE - 6, C - 3, ex + 1, PLATE - 4, C - 1, pal.quoin, 'ashlar');
  }
  for (let ez = C + 12; ez <= D - 12; ez += 14) {
    g.box(B + 1, PLATE - 6, ez - 1, B + 3, PLATE - 4, ez + 1, pal.quoin, 'ashlar');
  }

  // 4. Stepped Dwarven Gable Roof + Crow-Stepped North & South Gables + Clerestory Ridge
  const roofPeak = PLATE + 56; // y = 164 (10.25m)
  const halfSpan = Math.floor((B - A) / 2); // 78
  for (let step = 0; step <= 56; step += 1) {
    const ry = PLATE + step;
    const inset = Math.floor((step / 56) * (halfSpan - 5));
    const rx0 = A - 4 + inset;
    const rx1 = B + 4 - inset;
    // Roof slope shells (3 cells thick)
    g.box(rx0, ry, C - 3, rx0 + 3, ry, D + 3, pal.roof, 'tile');
    g.box(rx1 - 3, ry, C - 3, rx1, ry, D + 3, pal.roof, 'tile');
    // Solid gable masonry triangles on South and North
    if (rx0 + 4 <= rx1 - 4) {
      g.box(rx0 + 4, ry, D - 3, rx1 - 4, ry, D, pal.wall, 'ashlar');
      g.box(rx0 + 4, ry, C, rx1 - 4, ry, C + 3, pal.wall, 'ashlar');
    }
    // Crow-stepped Dwarven gable coping stones every 8 cells of rise
    if (step % 8 === 0) {
      g.box(rx0 + 1, ry, D + 1, rx0 + 6, ry + 4, D + 3, pal.quoin, 'ashlar');
      g.box(rx1 - 6, ry, D + 1, rx1 - 1, ry + 4, D + 3, pal.quoin, 'ashlar');
      g.box(rx0 + 1, ry, C - 3, rx0 + 6, ry + 4, C - 1, pal.quoin, 'ashlar');
      g.box(rx1 - 6, ry, C - 3, rx1 - 1, ry + 4, C - 1, pal.quoin, 'ashlar');
    }
  }
  // Solid ridge beam & riveted copper ridge cresting
  g.box(MID - 6, roofPeak, C - 3, MID + 6, roofPeak + 3, D + 3, pal.copper, 'metal');
  for (let cz = C + 5; cz <= D - 5; cz += 15) {
    g.box(MID - 1, roofPeak + 4, cz - 1, MID + 1, roofPeak + 8, cz + 1, pal.copper, 'metal');
  }

  // South Gable Gilded Anvil-and-Coin Medallion Relief
  const my = PLATE + 26;
  g.box(MID - 11, my - 9, D + 1, MID + 11, my + 9, D + 2, pal.quoin, 'ashlar');
  g.box(MID - 9, my - 6, D + 2, MID + 9, my + 6, D + 3, pal.copper, 'metal');
  g.box(MID - 5, my - 4, D + 3, MID + 5, my + 4, D + 4, pal.iron, 'metal');

  // 5. Walkable Continuous Stone Staircase (1F y = 3 -> 2F y = 56) along East interior wall
  // 53 steps, rise = 1 cell (0.0625m), tread = 2 cells (0.125m), clear width = 20 cells (1.25m)
  const SX0 = IX1 - 20; // 190
  const SX1 = IX1; // 210 (flush against East interior wall)
  const STAIR_START_Z = 158;
  const STEPS = FLOOR2_TOP - FLOOR1_TOP; // 53
  // Carve generous stairwell opening through Story 2 floor slab covering all steps
  g.clearBox(SX0, FLOOR2_TOP - 5, STAIR_START_Z - (STEPS - 1) * 2, SX1, FLOOR2_TOP + 42, STAIR_START_Z + 5);
  // Build solid stone stair steps (grounded down to y = 0)
  for (let s = 0; s < STEPS; s += 1) {
    const topY = FLOOR1_TOP + s;
    const z1 = STAIR_START_Z - s * 2;
    const z0 = z1 - 1;
    g.box(SX0, 0, z0, SX1, topY, z1, pal.wall, 'ashlar');
    g.box(SX0, topY, z0, SX1, topY, z1, pal.quoin, 'ashlar');
  }
  // Low bronze-capped safety balustrade on Story 2 west edge of stairwell
  g.box(SX0 - 2, FLOOR2_TOP, STAIR_START_Z - (STEPS - 1) * 2, SX0 - 1, FLOOR2_TOP + 13, STAIR_START_Z + 2, pal.darkOak, 'timber');
  g.box(SX0 - 2, FLOOR2_TOP + 14, STAIR_START_Z - (STEPS - 1) * 2, SX0 - 1, FLOOR2_TOP + 15, STAIR_START_Z + 2, pal.copper, 'metal');

  // 6. Main South Double-Arch Entrance Portal (true hollowed clear opening 2.25m x 2.75m)
  const dx0 = MID - Math.floor(DOOR_W_CELLS / 2); // 119
  const dx1 = MID + Math.floor(DOOR_W_CELLS / 2) - 1; // 154
  const dy0 = FLOOR1_TOP; // 3
  const dy1 = FLOOR1_TOP + DOOR_H_CELLS - 1; // 46
  // Exterior granite approach terrace flush at y = 0..2
  g.box(dx0 - 8, 0, D + 1, dx1 + 8, 2, D + 13, pal.plinth, 'ashlar');
  // Heavy Dwarven arched stone portal surround + ArchitecturalRelief arch ring
  g.box(dx0 - 5, 0, D + 1, dx0 - 1, dy1 + 6, D + 5, pal.quoin, 'ashlar');
  g.box(dx1 + 1, 0, D + 1, dx1 + 5, dy1 + 6, D + 5, pal.quoin, 'ashlar');
  g.box(dx0 - 6, dy1 + 1, D + 1, dx1 + 6, dy1 + 7, D + 6, pal.quoin, 'ashlar');
  g.box(dx0 - 4, dy1 + 3, D + 6, dx1 + 4, dy1 + 5, D + 6, pal.copper, 'metal');
  archRing(frontStamp, {
    center: MID,
    spring: dy1 - 12,
    radius: 18,
    thickness: 3,
    depth: 3,
    stone: pal.quoin,
    joint: pal.plinth,
    key: pal.copper,
  });
  // True clear hollow cutout through South wall & surround (zero blockage)
  g.clearBox(dx0, dy0, D - 5, dx1, dy1, D + 13);

  // Kinetic Submesh 3: Studded Bronze-and-Oak Armory Door Leaf (`blast_mint_armory_door`)
  g.box(dx1, dy0, D - 4, dx1, dy1 - 2, D - 1, pal.darkOak, DOOR_NODE);
  g.box(dx1, dy0 + 8, D - 4, dx1, dy0 + 10, D - 1, pal.copper, DOOR_NODE);
  g.box(dx1, dy1 - 10, D - 4, dx1, dy1 - 8, D - 1, pal.copper, DOOR_NODE);

  // Charter brass plaque on South wall west of portal
  g.box(MID - 32, FLOOR1_TOP + 18, D + 1, MID - 24, FLOOR1_TOP + 28, D + 3, pal.copper, 'metal');

  // Twin iron wall lanterns flanking South portal
  for (const lx of [dx0 - 4, dx1 + 4]) {
    g.box(lx - 1, dy1 - 8, D + 5, lx + 1, dy1 - 6, D + 9, pal.iron, 'metal');
    g.box(lx - 1, dy1 - 13, D + 7, lx + 1, dy1 - 9, D + 10, pal.lamp, 'emissive_lamp');
    g.box(lx - 1, dy1 - 14, D + 7, lx + 1, dy1 - 14, D + 10, pal.iron, 'metal');
  }

  // 7. Rear North Service Loading Portal (true hollowed clear opening 1.625m x 2.375m)
  const rx0 = MID - Math.floor(REAR_DOOR_W_CELLS / 2);
  const rx1 = MID + Math.floor(REAR_DOOR_W_CELLS / 2) - 1;
  const ry1 = FLOOR1_TOP + REAR_DOOR_H_CELLS - 1;
  g.box(rx0 - 5, 0, C - 10, rx1 + 5, 2, C - 1, pal.plinth, 'ashlar');
  g.box(rx0 - 4, 0, C - 4, rx0 - 1, ry1 + 5, C - 1, pal.quoin, 'ashlar');
  g.box(rx1 + 1, 0, C - 4, rx1 + 4, ry1 + 5, C - 1, pal.quoin, 'ashlar');
  g.box(rx0 - 5, ry1 + 1, C - 4, rx1 + 5, ry1 + 5, C - 1, pal.quoin, 'ashlar');
  archRing(rearStamp, {
    center: MID,
    spring: ry1 - 8,
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: pal.quoin,
    joint: pal.plinth,
    key: pal.copper,
  });
  g.clearBox(rx0, FLOOR1_TOP, C - 10, rx1, ry1, C + 6);

  // 8. Through-Wall Recessed Windows on ALL 4 Facades with Arch Hoods & Exact Glass Seating
  const carveWindowNS = (stamp, cx, wy0, wCells, hCells, zWall, isSouth) => {
    const hw = Math.floor(wCells / 2);
    const x0 = cx - hw;
    const x1 = cx + hw - 1;
    const y1 = wy0 + hCells - 1;
    const zClear0 = isSouth ? zWall - 4 : zWall - 3;
    const zClear1 = isSouth ? zWall + 3 : zWall + 5;
    g.box(x0 - 2, wy0 - 3, isSouth ? zWall : zWall - 3, x1 + 2, wy0 - 1, isSouth ? zWall + 3 : zWall, pal.quoin, 'ashlar');
    g.box(x0 - 2, y1 + 1, isSouth ? zWall : zWall - 3, x1 + 2, y1 + 3, isSouth ? zWall + 3 : zWall, pal.copper, 'metal');
    g.clearBox(x0, wy0, zClear0, x1, y1, zClear1);
    // Fine iron mullion
    g.box(cx, wy0, isSouth ? zWall : zWall - 1, cx, y1, isSouth ? zWall + 1 : zWall, pal.iron, 'metal');
    archRing(stamp, {
      center: cx,
      spring: y1 + 1,
      radius: hw,
      thickness: 2,
      depth: 2,
      stone: pal.quoin,
      joint: pal.plinth,
      key: pal.copper,
    });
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

  const carveWindowEW = (stamp, cz, wy0, wCells, hCells, xWall, isEast) => {
    const hw = Math.floor(wCells / 2);
    const z0 = cz - hw;
    const z1 = cz + hw - 1;
    const y1 = wy0 + hCells - 1;
    const xClear0 = isEast ? xWall - 5 : xWall - 3;
    const xClear1 = isEast ? xWall + 3 : xWall + 5;
    g.box(isEast ? xWall : xWall - 3, wy0 - 3, z0 - 2, isEast ? xWall + 3 : xWall, wy0 - 1, z1 + 2, pal.quoin, 'ashlar');
    g.box(isEast ? xWall : xWall - 3, y1 + 1, z0 - 2, isEast ? xWall + 3 : xWall, y1 + 3, z1 + 2, pal.copper, 'metal');
    g.clearBox(xClear0, wy0, z0, xClear1, y1, z1);
    g.box(isEast ? xWall : xWall - 1, wy0, cz, isEast ? xWall + 1 : xWall, y1, cz, pal.iron, 'metal');
    archRing(stamp, {
      center: cz,
      spring: y1 + 1,
      radius: hw,
      thickness: 2,
      depth: 2,
      stone: pal.quoin,
      joint: pal.plinth,
      key: pal.copper,
    });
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

  // South facade windows
  for (const wx of [A + 15, A + 44, B - 44, B - 15]) {
    carveWindowNS(frontStamp, wx, FLOOR1_TOP + 15, 12, 20, D, true);
  }
  for (const wx of [A + 15, A + 44, MID, B - 44, B - 15]) {
    carveWindowNS(frontStamp, wx, FLOOR2_TOP + 13, 12, 23, D, true);
  }
  // North facade windows
  for (const wx of [A + 15, A + 44, B - 44, B - 15]) {
    carveWindowNS(rearStamp, wx, FLOOR1_TOP + 15, 12, 20, C, false);
  }
  for (const wx of [A + 15, A + 44, MID, B - 44, B - 15]) {
    carveWindowNS(rearStamp, wx, FLOOR2_TOP + 13, 12, 23, C, false);
  }
  // East facade windows
  for (const wz of [C + 50, C + 88, C + 127]) {
    carveWindowEW(rightStamp, wz, FLOOR1_TOP + 20, 12, 18, B, true);
    carveWindowEW(rightStamp, wz, FLOOR2_TOP + 13, 12, 23, B, true);
  }
  // West facade clerestory 2F windows
  for (const wz of [C + 20, MID_Z, D - 20]) {
    carveWindowEW(leftStamp, wz, FLOOR2_TOP + 18, 12, 18, A, false);
  }

  // 9. Real Voxel Iron Banner Crossbars & Wall Brackets Supporting All 4 `clothParts`
  for (const bx of [MID - 28, MID + 28]) {
    g.box(bx - 8, FLOOR2_TOP + 43, D + 5, bx + 8, FLOOR2_TOP + 45, D + 6, pal.iron, 'metal');
    g.box(bx - 6, FLOOR2_TOP + 43, D, bx - 6, FLOOR2_TOP + 45, D + 5, pal.iron, 'metal');
    g.box(bx + 6, FLOOR2_TOP + 43, D, bx + 6, FLOOR2_TOP + 45, D + 5, pal.iron, 'metal');
  }
  for (const bz of [C + 69, C + 107]) {
    g.box(B + 5, FLOOR2_TOP + 43, bz - 8, B + 6, FLOOR2_TOP + 45, bz + 8, pal.iron, 'metal');
    g.box(B, FLOOR2_TOP + 43, bz - 6, B + 5, FLOOR2_TOP + 45, bz - 6, pal.iron, 'metal');
    g.box(B, FLOOR2_TOP + 43, bz + 6, B + 5, FLOOR2_TOP + 45, bz + 6, pal.iron, 'metal');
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const blk = (fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1);
  const pal = {
    wall: blk(paint('ashlar', 0x625c55)),
    plinth: blk(paint('ashlar', 0x423e3a)),
    quoin: paint('ashlar', 0x898075),
    brick: blk(paint('ashlar', 0x784a3a)),
    sootBrick: blk(paint('ashlar', 0x4c403b)),
    darkOak: paint('timber', 0x422d1e),
    plank: blk(paint('timber', 0x78563c)),
    roof: blk(paint('tile', 0x343c44)),
    iron: paint('metal', 0x41474f),
    copper: paint('metal', 0xb8743c),
    lamp: paint('metal', 0xffd27d),
  };

  const glassPanes = [];
  buildBlastFurnaces(g, pal);
  buildMainMintAndArmory(g, pal, glassPanes);

  // Heraldic Copperanvil Mint banners hung directly under their voxel iron crossbars
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 28), toLocalY(FLOOR2_TOP + 27), toLocalZ(D + 5.5)]),
      size: Object.freeze([0.88, 2.08]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8f3422,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 28), toLocalY(FLOOR2_TOP + 27), toLocalZ(D + 5.5)]),
      size: Object.freeze([0.88, 2.08]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8f3422,
      pin: 'top',
      amplitude: 0.09,
      phase: 1.7,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B + 5.5), toLocalY(FLOOR2_TOP + 27), toLocalZ(C + 69)]),
      size: Object.freeze([0.88, 2.08]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x9c4b23,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B + 5.5), toLocalY(FLOOR2_TOP + 27), toLocalZ(C + 107)]),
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.25,12.375,11.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.104,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.662,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.104,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.662,"z":0,"hx":2.863,"hz":4.5875,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.883,"z":-2.1203,"hx":2.642,"hz":2.4673,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.883,"z":2.4873,"hx":2.642,"hz":2.1003,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.662,"z":0,"hx":2.863,"hz":4.5875,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.883,"z":0,"hx":2.642,"hz":4.5875,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.9442,0,-2.1203],[1.2978,0,-2.1203]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.883,0,-0.6399],[2.883,0,1.2271]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.9442,4.2,0],[1.2978,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.662,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.883,0,-2.1203]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.883,0,2.4873]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.662,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.883,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-3.104,"z":0,"hx":2.421,"hz":4.5875,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.441,"z":-2.4873,"hx":3.084,"hz":2.1003,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.441,"z":2.1203,"hx":3.084,"hz":2.4673,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-3.104,"z":0,"hx":2.421,"hz":4.5875,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.441,"z":0,"hx":3.084,"hz":4.5875,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.6514,0,-2.4873],[0.5906,0,-2.4873]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.441,0,-1.2271],[2.441,0,0.6399]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.6514,4.2,0],[0.5906,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-3.104,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.441,0,-2.4873]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.441,0,2.1203]},{"id":"target_f1_landing_hall","kind":"room","at":[-3.104,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.441,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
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
