/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p3b_c10_run_dwarven_furnace_ruin.js
 * Phase 3 (S2_PHASE3) Wave P3B09 Seat 3 (`neon03`) Dedicated Rework Module:
 * `c10_run_dwarven_furnace_ruin` (古熔炉废址 / Collapsed Dwarven Blast-Furnace Ruin)
 *
 * Key Upgrades:
 *  1. Zero `levels_disconnected`: Wide 1:2 battered basalt L-staircase (rise=1, run=2, width 1.12m-1.20m)
 *     connects 1F smelting hall (0.16m) flush to 2F bronze-railed ore-charging catwalk (3.20m) with
 *     unobstructed >= 2.7m headroom and solid stair carriages; front trapezoidal dwarven portal
 *     (2.72m wide x 2.72m tall) carved cleanly via `g.clearBox` with zero glass in passage.
 *  2. Dwarven Ruin Heritage & Nighttime Ember Glow: Preserves deep charcoal basalt stonework,
 *     verdigris-bronze blast manifolds, vitrified violet slag crusts, jagged fractured blast-furnace
 *     chimney stack (+10.24m) with true continuous vertical hollow flue, plus warm nighttime glowing
 *     hearth embers and twin wrought-iron amber portal sconces (`emissive_lamp`).
 *  3. Real Named Movable Child Mesh & Top-Level AtomicSpec: Rusted bronze blast-air damper wheel
 *     (`dwarven_furnace_blast_damper_wheel`, `spin`) mounted on the furnace West manifold, resolvable
 *     via `handle.object3D.getObjectByName` with real geometry buffers; top-level static `entryId`,
 *     `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`, `furnishingMeta`, `kineticParts`.
 *  4. Grounded Flush at y=0 (`bufMinY === 0`, `groundOffsetY === 0`), dry-carved basalt quenching
 *     trough (`WATER_LAYOUT_V2`, zero baked water voxels), 4 tattered clan banners (`clothParts`,
 *     `pin: 'top'`, active wind sway), zero external IP names, zero emoji.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_run_dwarven_furnace_ruin';

const VS = 0.08;
const W = 176;
const H = 148;
const D = 144;

const A = 26;
const B = 150;
const C = 26;
const D_WALL = 114;
const MID_X = 88;
const MID_Z = 70;

const FLOOR1_TOP = 2; // 0.16m
const CATWALK_SLAB = 38;
const CATWALK_TOP = 40; // 3.20m
const PLATE_Y = 74; // 5.92m
const FURNACE_TOP_Y = 128; // 10.24m

// Symmetric courtyard footprint x = 14..162, z = 14..130 -> nominal center (88.5, 72.5)
const NOMINAL_CX = 88.5;
const NOMINAL_CZ = 72.5;

function toM(cells) {
  return +(cells * VS).toFixed(4);
}
function lx(gx) {
  return +((gx - NOMINAL_CX) * VS).toFixed(4);
}
function ly(gy) {
  return +(gy * VS).toFixed(4);
}
function lz(gz) {
  return +((gz - NOMINAL_CZ) * VS).toFixed(4);
}

const DAMPER_WHEEL_NODE = 'dwarven_furnace_blast_damper_wheel';

// East-front dry-carved basalt quenching trough (zero baked water voxels)
const QUENCH_TROUGH = Object.freeze({
  x0: 112,
  x1: 138,
  z0: 84,
  z1: 98,
  floorY: 2,
  rimY: 8,
});

export const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  bakedWaterVoxels: false,
  basins: Object.freeze([
    Object.freeze({
      id: 'dwarven_ruin_basalt_quenching_trough',
      shape: 'rect',
      minX: lx(QUENCH_TROUGH.x0 + 2),
      maxX: lx(QUENCH_TROUGH.x1 - 2),
      minZ: lz(QUENCH_TROUGH.z0 + 2),
      maxZ: lz(QUENCH_TROUGH.z1 - 2),
      floorY: ly(QUENCH_TROUGH.floorY),
      rimY: ly(QUENCH_TROUGH.rimY),
      surfaceY: ly(QUENCH_TROUGH.rimY - 1.5),
      inlet: Object.freeze({ x: lx(QUENCH_TROUGH.x0 + 3), y: ly(QUENCH_TROUGH.rimY), z: lz(91) }),
      outlet: Object.freeze({ x: lx(QUENCH_TROUGH.x1 - 3), y: ly(QUENCH_TROUGH.floorY + 1), z: lz(91) }),
    }),
  ]),
});

const hearthFacilities = Object.freeze([
  Object.freeze({
    id: 'ancient_dwarven_blast_furnace_hearth',
    room: 'ruined_smelting_hall_1f',
    fireboxCenter: Object.freeze({ x: lx(MID_X), y: ly(FLOOR1_TOP + 6), z: lz(48) }),
    flueBounds: Object.freeze({
      minX: lx(MID_X - 3),
      maxX: lx(MID_X + 2),
      minZ: lz(45),
      maxZ: lz(50),
      baseY: ly(FLOOR1_TOP + 3),
      topY: ly(FURNACE_TOP_Y + 2),
    }),
    openToSky: true,
  }),
]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  grade: 0,
  plate: PLATE_Y,
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 1021,
  name: '古熔炉废址',
  nameEn: 'Collapsed Dwarven Blast-Furnace Ruin',
  lore: '崩裂半截的玄武岩古高炉内壁凝结暗紫矿渣，余烬在夜色中微弱脉动，生锈铜管与残存石砧掩映在荒草红苔之中。',
  category: 'building',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  massingTopology: 'courtyard_compound',
  stories: 2,
  doorClearWidthM: 2.72,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: 0,
  plate: PLATE_Y,
  crown: FURNACE_TOP_Y,
  plan: Object.freeze([A, B, C, D_WALL]),
  waterLayout: WATER_LAYOUT_V2,
  tags: Object.freeze(['ancient_ruins', 'dwarven_furnace', 'basalt_ruin', 'smelting_hearth']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([3.04, 2.72]),
  plan: Object.freeze({
    minX: lx(A + 5),
    maxX: lx(B - 5),
    minZ: lz(C + 5),
    maxZ: lz(D_WALL - 5),
    a: A,
    b: B,
    c: C,
    d: D_WALL,
    mid: MID_X,
    grade: 0,
    plate: PLATE_Y,
  }),
  waterLayout: WATER_LAYOUT_V2,
  doors: Object.freeze([
    Object.freeze({
      id: "furnace_ruin_main_portal",
      face: "front",
      wall: "front",
      center: Object.freeze([lx(MID_X), ly(FLOOR1_TOP), lz(D_WALL)]),
      width: toM(34),
      height: toM(34),
      floorY: ly(FLOOR1_TOP),
    }),
  ]),
  facilities: Object.freeze({
    hearths: hearthFacilities,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ruined_smelting_hall_1f',
      name: '一层残破玄武岩熔炼大厅',
      floor: 1,
      floorY: ly(FLOOR1_TOP),
      ceilingY: ly(CATWALK_SLAB),
      bounds: Object.freeze({
        minX: lx(A + 5),
        maxX: lx(B - 5),
        minZ: lz(C + 5),
        maxZ: lz(D_WALL - 5),
      }),
      passable: true,
      features: Object.freeze([
        'fractured_basalt_blast_furnace_with_true_flue',
        'glowing_night_ember_bed',
        'vitrified_violet_slag_crusts',
        'dry_carved_basalt_quenching_trough',
        'continuous_1_to_2_basalt_staircase',
      ]),
    }),
    Object.freeze({
      id: 'ore_charging_catwalk_2f',
      name: '二层青铜护栏投料栈桥',
      floor: 2,
      floorY: ly(CATWALK_TOP),
      ceilingY: ly(PLATE_Y),
      bounds: Object.freeze({
        minX: lx(A + 5),
        maxX: lx(B - 5),
        minZ: lz(C + 5),
        maxZ: lz(D_WALL - 5),
      }),
      passable: true,
      features: Object.freeze([
        'verdigris_bronze_balustrade',
        'collapsed_roof_iron_trusses',
        'furnace_charging_chute',
        'catwalk_amber_inspection_lantern',
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: DAMPER_WHEEL_NODE,
    mode: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([lx(67.5), ly(FLOOR1_TOP + 13.5), lz(48.5)]),
    speed: 0.45,
  }),
]);

function makeSocket(id, approach, contact, exit, part) {
  const rec = {
    id,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
    }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_furnace_ruin_front_portal',
      [lx(MID_X), ly(FLOOR1_TOP), lz(D_WALL + 8)],
      [lx(MID_X), ly(FLOOR1_TOP + 16), lz(D_WALL - 4)],
      [lx(MID_X), ly(FLOOR1_TOP), lz(D_WALL + 12)],
    ),
    makeSocket(
      'sock_furnace_ruin_hearth_mouth',
      [lx(MID_X), ly(FLOOR1_TOP), lz(70)],
      [lx(MID_X), ly(FLOOR1_TOP + 8), lz(54)],
      [lx(MID_X), ly(FLOOR1_TOP), lz(76)],
    ),
    makeSocket(
      'sock_furnace_ruin_damper_wheel',
      [lx(60), ly(FLOOR1_TOP), lz(56)],
      [lx(67.5), ly(FLOOR1_TOP + 13.5), lz(48.5)],
      [lx(58), ly(FLOOR1_TOP), lz(62)],
      DAMPER_WHEEL_NODE,
    ),
    makeSocket(
      'sock_furnace_ruin_quench_trough',
      [lx(125), ly(FLOOR1_TOP), lz(102)],
      [lx(125), ly(QUENCH_TROUGH.rimY), lz(91)],
      [lx(125), ly(FLOOR1_TOP), lz(105)],
    ),
    makeSocket(
      'sock_furnace_ruin_rune_stele',
      [lx(MID_X + 26), ly(FLOOR1_TOP), lz(D_WALL + 10)],
      [lx(MID_X + 22), ly(FLOOR1_TOP + 18), lz(D_WALL + 2)],
      [lx(MID_X + 26), ly(FLOOR1_TOP), lz(D_WALL + 13)],
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'furnace_ruin_main_portal',
      kind: 'door',
      socket: 'sock_furnace_ruin_front_portal',
      at: Object.freeze([lx(MID_X), ly(FLOOR1_TOP), lz(D_WALL)]),
    }),
    Object.freeze({
      id: 'furnace_ruin_ember_hearth',
      kind: 'light',
      socket: 'sock_furnace_ruin_hearth_mouth',
      at: Object.freeze([lx(MID_X), ly(FLOOR1_TOP + 6), lz(56)]),
    }),
    Object.freeze({
      id: 'furnace_ruin_blast_damper',
      kind: 'control',
      node: DAMPER_WHEEL_NODE,
      socket: 'sock_furnace_ruin_damper_wheel',
      at: Object.freeze([lx(67.5), ly(FLOOR1_TOP + 13.5), lz(48.5)]),
    }),
    Object.freeze({
      id: 'furnace_ruin_quench_basin',
      kind: 'water',
      socket: 'sock_furnace_ruin_quench_trough',
      at: Object.freeze([lx(125), ly(QUENCH_TROUGH.rimY - 1), lz(91)]),
    }),
    Object.freeze({
      id: 'furnace_ruin_foundry_stele',
      kind: 'text',
      socket: 'sock_furnace_ruin_rune_stele',
      at: Object.freeze([lx(MID_X + 22), ly(FLOOR1_TOP + 18), lz(D_WALL + 2)]),
    }),
  ]),
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PAL = Object.freeze({
  basaltDeep: 0x2d3038,
  basaltA: 0x3e424d,
  basaltB: 0x333640,
  basaltTrim: 0x5d6270,
  rubbleStone: 0x525663,
  brickCharred: 0x5c3b36,
  slagViolet: 0x4f355c,
  slagBright: 0x734987,
  ironRusted: 0x473a38,
  ironDark: 0x2b2d33,
  bronzeRust: 0x8f6b40,
  verdigris: 0x4d7d70,
  mossRed: 0x8a423b,
  mossGreen: 0x4c6e42,
  tatterCrimson: 0x7d3638,
  tatterOchre: 0x9c7c4e,
  emberGlow: 0xff6b24,
  emberCore: 0xff9e3d,
  sconceAmber: 0xe8a848,
});

function basaltTone(x, y, z) {
  const course = Math.floor(y / 5);
  const block = Math.floor((x + z + (course % 2) * 3) / 7);
  const h = (course * 29 + block * 17) & 7;
  if (h === 0) return PAL.basaltTrim;
  if (h === 1) return PAL.mossRed;
  if (h < 5) return PAL.basaltA;
  return PAL.basaltB;
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildCourtyardAndQuenchTrough(g) {
  // Flush cyclopean basalt courtyard slab seated at y = 0..1 (minX=14..162, minZ=14..130)
  for (let z = 14; z <= 130; z += 1) {
    for (let x = 14; x <= 162; x += 1) {
      g.set(x, 0, z, PAL.basaltDeep);
      const tile = (Math.floor(x / 6) + Math.floor(z / 6)) % 5;
      const col = tile === 0 ? PAL.basaltTrim : tile === 4 ? PAL.mossGreen : basaltTone(x, 1, z);
      g.set(x, 1, z, col);
    }
  }

  // Fallen basalt ashlar rubble mounds with mountain moss at outer courtyard corners
  for (const [rx, rz, rw, rh] of [
    [20, 121, 3, 5],
    [156, 120, 4, 6],
    [20, 20, 3, 5],
    [155, 20, 3, 4],
  ]) {
    g.box(rx - rw, FLOOR1_TOP, rz - 2, rx + rw, FLOOR1_TOP + rh - 1, rz + 2, PAL.rubbleStone);
    g.box(rx - rw + 1, FLOOR1_TOP + rh, rz - 1, rx + rw - 1, FLOOR1_TOP + rh, rz + 1, PAL.mossGreen);
  }

  // East-front dry-carved basalt quenching trough (zero baked water voxels)
  g.box(QUENCH_TROUGH.x0, FLOOR1_TOP, QUENCH_TROUGH.z0, QUENCH_TROUGH.x1, QUENCH_TROUGH.rimY, QUENCH_TROUGH.z1, PAL.basaltA);
  g.box(QUENCH_TROUGH.x0, QUENCH_TROUGH.rimY, QUENCH_TROUGH.z0, QUENCH_TROUGH.x1, QUENCH_TROUGH.rimY, QUENCH_TROUGH.z1, PAL.basaltTrim);
  g.clearBox(QUENCH_TROUGH.x0 + 2, QUENCH_TROUGH.floorY + 1, QUENCH_TROUGH.z0 + 2, QUENCH_TROUGH.x1 - 2, QUENCH_TROUGH.rimY + 2, QUENCH_TROUGH.z1 - 2);

  // Chipped dwarven stone anvil beside quenching trough & vitrified violet slag cluster
  g.box(96, FLOOR1_TOP, 88, 106, FLOOR1_TOP + 5, 95, PAL.basaltTrim);
  g.box(95, FLOOR1_TOP + 6, 87, 107, FLOOR1_TOP + 8, 96, PAL.ironDark, MAT_METAL);
  g.box(74, FLOOR1_TOP, 78, 84, FLOOR1_TOP + 4, 86, PAL.slagViolet);
  g.box(76, FLOOR1_TOP + 5, 80, 82, FLOOR1_TOP + 6, 84, PAL.slagBright);
}

function buildDwarvenWallsDuctsAndWindows(g, rawPanes, rawCloths) {
  // 1. Thick battered basalt perimeter walls (5 cells thick) with authentic jagged ruin collapse profile
  for (let y = FLOOR1_TOP; y <= PLATE_Y; y += 1) {
    const isBand = y === FLOOR1_TOP + 16 || y === CATWALK_TOP || y === PLATE_Y - 2;
    for (let x = A; x <= B; x += 1) {
      const frontCap = x > 118 ? PLATE_Y - 10 + ((x * 7) % 6) : PLATE_Y - ((x * 3) % 4);
      const rearCap = PLATE_Y - ((x * 5) % 4);
      const col = isBand ? PAL.basaltTrim : basaltTone(x, y, D_WALL);
      for (let t = 0; t < 5; t += 1) {
        if (y <= rearCap) g.set(x, y, C + t, col);
        if (y <= frontCap) g.set(x, y, D_WALL - t, col);
      }
    }
    for (let z = C; z <= D_WALL; z += 1) {
      const westCap = PLATE_Y - ((z * 3) % 4);
      const eastCap = z > 78 ? PLATE_Y - 12 + ((z * 5) % 6) : PLATE_Y - 3 - ((z * 3) % 4);
      const col = isBand ? PAL.basaltTrim : basaltTone(A, y, z);
      for (let t = 0; t < 5; t += 1) {
        if (y <= westCap) g.set(A + t, y, z, col);
        if (y <= eastCap) g.set(B - t, y, z, col);
      }
    }
  }

  // 2. Front (+Z) Monumental Stepped Trapezoidal Dwarven Portal (2.72m wide x 2.72m tall, ZERO glass!)
  g.clearBox(MID_X - 17, FLOOR1_TOP, D_WALL - 6, MID_X + 17, FLOOR1_TOP + 27, D_WALL + 4);
  g.clearBox(MID_X - 13, FLOOR1_TOP + 28, D_WALL - 6, MID_X + 13, FLOOR1_TOP + 33, D_WALL + 4);
  g.clearBox(MID_X - 9, FLOOR1_TOP + 34, D_WALL - 6, MID_X + 9, FLOOR1_TOP + 37, D_WALL + 4);

  // Projecting basalt pylon columns & bronze architrave framing front portal
  for (const px of [MID_X - 22, MID_X + 22]) {
    g.box(px - 4, FLOOR1_TOP, D_WALL + 1, px + 4, CATWALK_TOP + 12, D_WALL + 6, PAL.basaltA);
    g.box(px - 5, FLOOR1_TOP + 15, D_WALL + 1, px + 5, FLOOR1_TOP + 17, D_WALL + 7, PAL.basaltTrim);
    g.box(px - 5, CATWALK_TOP - 2, D_WALL + 1, px + 5, CATWALK_TOP + 1, D_WALL + 7, PAL.bronzeRust, MAT_METAL);
  }
  g.box(MID_X - 26, FLOOR1_TOP + 38, D_WALL - 1, MID_X + 26, FLOOR1_TOP + 42, D_WALL + 7, PAL.basaltTrim);
  g.box(MID_X - 20, FLOOR1_TOP + 40, D_WALL + 7, MID_X + 20, FLOOR1_TOP + 41, D_WALL + 8, PAL.bronzeRust, MAT_METAL);
  g.box(MID_X - 5, FLOOR1_TOP + 37, D_WALL + 5, MID_X + 5, FLOOR1_TOP + 45, D_WALL + 8, PAL.verdigris, MAT_METAL);

  // Twin Nighttime Warm Amber Iron Wall Sconces flanking Front Portal
  for (const lxPos of [MID_X - 22, MID_X + 22]) {
    g.box(lxPos - 2, FLOOR1_TOP + 20, D_WALL + 6, lxPos + 2, FLOOR1_TOP + 26, D_WALL + 8, PAL.ironRusted, MAT_METAL);
    g.box(lxPos - 1, FLOOR1_TOP + 22, D_WALL + 7, lxPos + 1, FLOOR1_TOP + 25, D_WALL + 8, PAL.sconceAmber, MAT_LAMP);
    rawPanes.push({
      gx: lxPos + 0.5,
      gy: FLOOR1_TOP + 23.5,
      gz: D_WALL + 8.6,
      rot: [0, 0, 0],
      size: [toM(3), toM(4)],
      tint: 0xe8a848,
    });
  }

  // 3. Heavy Horizontal Stone Belt Courses across all 4 elevations
  for (const by of [FLOOR1_TOP + 13, CATWALK_TOP - 2, PLATE_Y - 12]) {
    g.box(A - 2, by, C - 3, B + 2, by + 2, C - 1, PAL.basaltTrim);
    g.box(A - 2, by, D_WALL + 1, B + 2, by + 2, D_WALL + 3, PAL.basaltTrim);
    g.box(A - 3, by, C - 2, A - 1, by + 2, D_WALL + 2, PAL.basaltTrim);
    g.box(B + 1, by, C - 2, B + 3, by + 2, D_WALL + 2, PAL.basaltTrim);
  }

  // 4. Rear (-Z) Projecting Bellows-House & Twin Verdigris-Bronze Blast Manifolds
  g.box(MID_X - 20, FLOOR1_TOP, C - 7, MID_X + 20, FLOOR1_TOP + 30, C - 1, PAL.basaltB);
  g.box(MID_X - 22, FLOOR1_TOP + 30, C - 8, MID_X + 22, FLOOR1_TOP + 33, C - 1, PAL.basaltTrim);
  g.clearBox(MID_X - 10, FLOOR1_TOP + 5, C - 8, MID_X + 10, FLOOR1_TOP + 24, C - 4);
  g.box(MID_X - 7, FLOOR1_TOP + 8, C - 6, MID_X + 7, FLOOR1_TOP + 21, C - 3, PAL.ironRusted, MAT_METAL);
  for (const bx of [MID_X - 15, MID_X + 15]) {
    g.box(bx - 2, FLOOR1_TOP + 10, C - 6, bx + 2, PLATE_Y - 6, C - 1, PAL.verdigris, MAT_METAL);
    g.box(bx - 3, CATWALK_TOP - 2, C - 7, bx + 3, CATWALK_TOP + 1, C - 1, PAL.bronzeRust, MAT_METAL);
  }
  g.box(MID_X - 18, CATWALK_TOP + 10, C - 6, MID_X + 18, CATWALK_TOP + 14, C - 1, PAL.verdigris, MAT_METAL);

  // 5. West (-X) & East (+X) Side Ore-Chute & Verdigris-Bronze Pipe Buttresses
  for (const [sideX, dir] of [[A, -1], [B, 1]]) {
    const x0 = Math.min(sideX + dir, sideX + dir * 5);
    const x1 = Math.max(sideX + dir, sideX + dir * 5);
    for (const pz of [42, 70, 98]) {
      g.box(x0, FLOOR1_TOP, pz - 3, x1, CATWALK_TOP + 10, pz + 3, PAL.basaltA);
      g.box(x0, FLOOR1_TOP + 22, pz - 4, x1, FLOOR1_TOP + 25, pz + 4, PAL.bronzeRust, MAT_METAL);
    }
    const px0 = Math.min(sideX + dir, sideX + dir * 4);
    const px1 = Math.max(sideX + dir, sideX + dir * 4);
    g.box(px0, FLOOR1_TOP + 8, 55, px1, CATWALK_TOP + 14, 58, PAL.verdigris, MAT_METAL);
    g.box(px0, FLOOR1_TOP + 8, 82, px1, CATWALK_TOP + 10, 85, PAL.verdigris, MAT_METAL);
  }

  // 6. Stepped Basalt Corner Buttress Piers on all 4 elevations
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const px of [A + 4, 60, 116, B - 4]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: CATWALK_TOP + 10, half: 4, stone: PAL.basaltA, trim: PAL.basaltTrim });
    steppedPier(rearStamp, { center: px, base: 0, spring: CATWALK_TOP + 14, half: 4, stone: PAL.basaltA, trim: PAL.basaltTrim });
  }
  for (const pz of [C + 5, 56, 84, D_WALL - 5]) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: CATWALK_TOP + 14, half: 4, stone: PAL.basaltA, trim: PAL.basaltTrim });
    steppedPier(rightStamp, { center: pz, base: 0, spring: CATWALK_TOP + 8, half: 4, stone: PAL.basaltA, trim: PAL.basaltTrim });
  }

  // 7. Recessed Dwarven Angular Slit & Clerestory Windows (sill/lintel/mullion solidly anchored!)
  const addDwarfWin = (face, plane, center, sillY, wHalf, h) => {
    const topY = sillY + h;
    const isZ = face === 'front' || face === 'rear';
    const dir = face === 'front' || face === 'right' ? 1 : -1;
    if (isZ) {
      const z0 = Math.min(plane - dir * 5, plane + dir * 2);
      const z1 = Math.max(plane - dir * 5, plane + dir * 2);
      const s0 = Math.min(plane - dir * 3, plane + dir * 3);
      const s1 = Math.max(plane - dir * 3, plane + dir * 3);
      g.clearBox(center - wHalf, sillY, z0, center + wHalf, topY, z1);
      g.box(center - wHalf - 2, sillY - 2, s0, center + wHalf + 2, sillY - 1, s1, PAL.basaltTrim);
      g.box(center - wHalf - 2, topY + 1, s0, center + wHalf + 2, topY + 2, s1, PAL.bronzeRust, MAT_METAL);
      g.box(center, sillY - 1, plane - dir * 1, center, topY + 1, plane - dir * 1, PAL.ironRusted, MAT_METAL);
      rawPanes.push({
        gx: center + 0.5,
        gy: sillY + h * 0.5,
        gz: plane - dir * 1.5,
        rot: [0, face === 'front' ? 0 : Math.PI, 0],
        size: [toM(wHalf * 2), toM(h)],
        tint: 0xe8a848,
      });
    } else {
      const x0 = Math.min(plane - dir * 5, plane + dir * 2);
      const x1 = Math.max(plane - dir * 5, plane + dir * 2);
      const s0 = Math.min(plane - dir * 3, plane + dir * 3);
      const s1 = Math.max(plane - dir * 3, plane + dir * 3);
      g.clearBox(x0, sillY, center - wHalf, x1, topY, center + wHalf);
      g.box(s0, sillY - 2, center - wHalf - 2, s1, sillY - 1, center + wHalf + 2, PAL.basaltTrim);
      g.box(s0, topY + 1, center - wHalf - 2, s1, topY + 2, center + wHalf + 2, PAL.bronzeRust, MAT_METAL);
      g.box(plane - dir * 1, sillY - 1, center, plane - dir * 1, topY + 1, center, PAL.ironRusted, MAT_METAL);
      rawPanes.push({
        gx: plane - dir * 1.5,
        gy: sillY + h * 0.5,
        gz: center + 0.5,
        rot: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [toM(wHalf * 2), toM(h)],
        tint: 0xe8a848,
      });
    }
  };

  for (const wx of [44, 132]) {
    addDwarfWin('front', D_WALL, wx, FLOOR1_TOP + 16, 5, 16);
    addDwarfWin('rear', C, wx, FLOOR1_TOP + 16, 5, 16);
    addDwarfWin('rear', C, wx, CATWALK_TOP + 6, 5, 13);
  }
  addDwarfWin('front', D_WALL, 44, CATWALK_TOP + 6, 5, 13);
  for (const wz of [42, 70, 98]) {
    addDwarfWin('left', A, wz, FLOOR1_TOP + 16, 4, 14);
    addDwarfWin('right', B, wz, FLOOR1_TOP + 16, 4, 14);
  }

  // 8. 4 Tattered Ancient Dwarven Clan Banners anchored on forged-iron crossbars (`clothParts`, `pin: 'top'`)
  const bannerSpecs = [
    { face: 'front', gx: 60, gy: CATWALK_TOP + 8, gz: D_WALL + 4, rot: [0, 0, 0], tint: PAL.tatterCrimson, amp: 0.088, freq: 1.85, phase: 0.2 },
    { face: 'front', gx: 116, gy: CATWALK_TOP + 8, gz: D_WALL + 4, rot: [0, 0, 0], tint: PAL.tatterOchre, amp: 0.095, freq: 2.02, phase: 1.4 },
    { face: 'rear', gx: 60, gy: CATWALK_TOP + 11, gz: C - 4, rot: [0, Math.PI, 0], tint: PAL.tatterCrimson, amp: 0.092, freq: 1.92, phase: 2.6 },
    { face: 'rear', gx: 116, gy: CATWALK_TOP + 11, gz: C - 4, rot: [0, Math.PI, 0], tint: PAL.tatterOchre, amp: 0.086, freq: 2.15, phase: 3.9 },
  ];
  for (const b of bannerSpecs) {
    const wallZ = b.face === 'front' ? D_WALL : C;
    const zMin = Math.min(wallZ, b.gz);
    const zMax = Math.max(wallZ, b.gz);
    // Solid forged-iron horizontal rod & bracket anchored into perimeter wall
    g.box(b.gx - 4, b.gy + 9, b.gz, b.gx + 4, b.gy + 9, b.gz, PAL.ironRusted, MAT_METAL);
    g.box(b.gx - 3, b.gy + 9, zMin, b.gx - 3, b.gy + 9, zMax, PAL.ironRusted, MAT_METAL);
    g.box(b.gx + 3, b.gy + 9, zMin, b.gx + 3, b.gy + 9, zMax, PAL.ironRusted, MAT_METAL);
    rawCloths.push({
      gx: b.gx + 0.5,
      gy: b.gy,
      gz: b.gz + (b.face === 'front' ? 0.4 : -0.4),
      rot: b.rot,
      size: [toM(8), toM(18)],
      tint: b.tint,
      pin: 'top',
      amplitude: b.amp,
      frequency: b.freq,
      phase: b.phase,
    });
  }
}

function buildBlastFurnaceStaircaseCatwalkAndRoof(g) {
  // 1. Monumental Fractured Dwarven Blast Furnace with True Vertical Unobstructed Flue & Glowing Embers
  for (let y = FLOOR1_TOP; y <= CATWALK_TOP + 10; y += 1) {
    const isHoop = y % 12 === 0;
    const pad = isHoop ? 1 : 0;
    g.box(72 - pad, y, 36 - pad, 104 + pad, y, 60 + pad, isHoop ? PAL.ironRusted : basaltTone(MID_X, y, 48), isHoop ? MAT_METAL : undefined);
  }
  // Open arched furnace smelting mouth facing South (+Z) lined with vitrified violet slag & glowing night embers
  g.clearBox(MID_X - 8, FLOOR1_TOP, 46, MID_X + 8, FLOOR1_TOP + 19, 62);
  g.box(MID_X - 6, FLOOR1_TOP, 47, MID_X + 6, FLOOR1_TOP + 2, 58, PAL.emberGlow, MAT_LAMP);
  g.box(MID_X - 3, FLOOR1_TOP + 3, 49, MID_X + 3, FLOOR1_TOP + 3, 55, PAL.emberCore, MAT_LAMP);
  g.box(MID_X - 9, FLOOR1_TOP + 1, 55, MID_X - 8, FLOOR1_TOP + 12, 61, PAL.slagViolet);
  g.box(MID_X + 8, FLOOR1_TOP + 1, 55, MID_X + 9, FLOOR1_TOP + 12, 61, PAL.slagBright);

  // Twin side verdigris-bronze blast pipes feeding into furnace
  g.box(68, FLOOR1_TOP + 11, 46, 72, FLOOR1_TOP + 15, 50, PAL.verdigris, MAT_METAL);
  g.box(104, FLOOR1_TOP + 11, 46, 114, FLOOR1_TOP + 15, 50, PAL.verdigris, MAT_METAL);
  // Real named movable child mesh (`DAMPER_WHEEL_NODE`): rusted bronze blast-air damper wheel on West pipe
  g.box(67, FLOOR1_TOP + 13, 48, 67, FLOOR1_TOP + 13, 48, PAL.ironDark, DAMPER_WHEEL_NODE);
  g.box(66, FLOOR1_TOP + 10, 48, 66, FLOOR1_TOP + 16, 48, PAL.bronzeRust, DAMPER_WHEEL_NODE);
  g.box(66, FLOOR1_TOP + 13, 45, 66, FLOOR1_TOP + 13, 51, PAL.bronzeRust, DAMPER_WHEEL_NODE);
  g.box(66, FLOOR1_TOP + 10, 46, 66, FLOOR1_TOP + 10, 50, PAL.verdigris, DAMPER_WHEEL_NODE);
  g.box(66, FLOOR1_TOP + 16, 46, 66, FLOOR1_TOP + 16, 50, PAL.verdigris, DAMPER_WHEEL_NODE);
  g.box(66, FLOOR1_TOP + 11, 45, 66, FLOOR1_TOP + 15, 45, PAL.verdigris, DAMPER_WHEEL_NODE);
  g.box(66, FLOOR1_TOP + 11, 51, 66, FLOOR1_TOP + 15, 51, PAL.verdigris, DAMPER_WHEEL_NODE);

  // Towering Tapered & Fractured Blast-Furnace Chimney Stack (y = CATWALK_TOP + 11 .. FURNACE_TOP_Y)
  for (let y = CATWALK_TOP + 11; y <= FURNACE_TOP_Y; y += 1) {
    const t = (y - (CATWALK_TOP + 11)) / (FURNACE_TOP_Y - (CATWALK_TOP + 11));
    const halfW = Math.max(7, Math.round(13 - t * 5));
    const isHoop = y % 14 === 0;
    const pad = isHoop ? 1 : 0;
    const col = isHoop ? PAL.bronzeRust : y > 106 ? PAL.brickCharred : basaltTone(MID_X, y, 48);
    g.box(MID_X - halfW - pad, y, 48 - halfW - pad, MID_X + halfW + pad, y, 48 + halfW + pad, col, isHoop ? MAT_METAL : undefined);
  }
  // Jagged broken ruin notch on East rim of furnace chimney crown
  g.clearBox(MID_X + 3, FURNACE_TOP_Y - 7, 41, MID_X + 12, FURNACE_TOP_Y + 2, 55);
  // Continuous 6x6 unobstructed vertical hollow flue straight from smelting hearth out broken chimney crown
  g.clearBox(MID_X - 3, FLOOR1_TOP + 4, 45, MID_X + 2, FURNACE_TOP_Y + 6, 50);

  // 2. Continuous 1:2 L-Shaped Battered Basalt Staircase (1F 0.16m -> 2F 3.20m)
  // Flight 1 (ascending West -X along z = 92..106, width 1.20m): 16 steps (x = 76..45, y_top = 2..17)
  for (let i = 0; i < 16; i += 1) {
    const sx1 = 76 - i * 2;
    const sx0 = sx1 - 1;
    const syTop = FLOOR1_TOP + i;
    g.box(sx0, 0, 92, sx1, syTop - 1, 106, PAL.basaltB);
    g.box(sx0, syTop, 92, sx1, syTop, 106, i % 2 === 0 ? PAL.basaltTrim : PAL.basaltA);
  }
  // SW Corner Mid-Landing (x = 31..44, z = 92..106, walkable top = 18)
  g.box(31, 0, 92, 44, 16, 106, PAL.basaltB);
  g.box(31, 17, 92, 44, 17, 106, PAL.basaltTrim);

  // Flight 2 (ascending North -Z along West wall x = 31..44, width 1.12m): 22 steps (z = 91..48, y_top = 18..39)
  for (let i = 0; i < 22; i += 1) {
    const sz1 = 91 - i * 2;
    const sz0 = sz1 - 1;
    const syTop = 18 + i;
    g.box(31, 0, sz0, 44, syTop - 1, sz1, PAL.basaltB);
    g.box(31, syTop, sz0, 44, syTop, sz1, i % 2 === 0 ? PAL.basaltTrim : PAL.basaltA);
  }

  // 3. Surviving 2F Bronze-Railed Ore-Charging Catwalk (walkable top = CATWALK_TOP = 40 = 3.20m)
  // NW Arrival Deck flush with Flight 2 at z = 47 (x = 31..68, z = 31..47)
  g.box(31, CATWALK_SLAB, 31, 68, CATWALK_TOP - 1, 47, PAL.basaltA);
  // Connecting North-South Catwalk Gallery clear of Flight 2 (x = 54..68, z = 48..76)
  g.box(54, CATWALK_SLAB, 48, 68, CATWALK_TOP - 1, 76, PAL.basaltA);
  // East-Spanning Furnace Charging Bridge right in front of blast furnace (x = 69..145, z = 62..76)
  g.box(69, CATWALK_SLAB, 62, 145, CATWALK_TOP - 1, 76, PAL.basaltA);
  // Supporting basalt stone piers under 2F catwalk corners
  g.box(54, FLOOR1_TOP, 73, 57, CATWALK_SLAB - 1, 76, PAL.basaltB);
  g.box(114, FLOOR1_TOP, 62, 117, CATWALK_SLAB - 1, 65, PAL.basaltB);
  g.box(114, FLOOR1_TOP, 73, 117, CATWALK_SLAB - 1, 76, PAL.basaltB);

  // Verdigris-bronze balustrade & handrail along catwalk overlooking smelting hall
  for (let bx = 60; bx <= 142; bx += 6) {
    g.box(bx, CATWALK_TOP, 75, bx, CATWALK_TOP + 7, 76, PAL.verdigris, MAT_METAL);
  }
  g.box(58, CATWALK_TOP + 7, 75, 144, CATWALK_TOP + 8, 76, PAL.bronzeRust, MAT_METAL);
  for (let bz = 48; bz <= 74; bz += 6) {
    g.box(54, CATWALK_TOP, bz, 55, CATWALK_TOP + 7, bz, PAL.verdigris, MAT_METAL);
  }
  g.box(54, CATWALK_TOP + 7, 48, 55, CATWALK_TOP + 8, 76, PAL.bronzeRust, MAT_METAL);

  // Nighttime 2F Catwalk Iron Inspection Lantern overlooking the furnace charging chute
  g.box(68, CATWALK_TOP, 62, 69, CATWALK_TOP + 12, 63, PAL.ironRusted, MAT_METAL);
  g.box(68, CATWALK_TOP + 10, 64, 69, CATWALK_TOP + 11, 65, PAL.sconceAmber, MAT_LAMP);

  // 4. Partially Collapsed West-Side Basalt Roof Segment & Exposed Rusted Iron Trusses (y >= PLATE_Y = 74)
  for (let dz = 0; dz <= 42; dz += 1) {
    const roofY = PLATE_Y + Math.round((1 - dz / 42) * 20);
    const xEnd = dz % 2 === 0 ? 70 : 66;
    for (const z of [MID_Z - dz, MID_Z + dz]) {
      if (z < C - 4 || z > D_WALL + 4) continue;
      g.box(A - 4, roofY - 1, z, xEnd, roofY + 1, z, dz % 4 === 0 ? PAL.basaltDeep : PAL.basaltA);
    }
  }
  for (const tx of [82, 108, 134]) {
    g.box(tx - 1, PLATE_Y, C + 2, tx + 1, PLATE_Y + 2, D_WALL - 2, PAL.ironRusted, MAT_METAL);
  }
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const rawPanes = [];
  const rawCloths = [];

  buildCourtyardAndQuenchTrough(g);
  buildDwarvenWallsDuctsAndWindows(g, rawPanes, rawCloths);
  buildBlastFurnaceStaircaseCatwalkAndRoof(g);

  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const bx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const bz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: Object.freeze([bx(p.gx), ly(p.gy), bz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xe8a848,
      })
    )
  );

  const clothParts = Object.freeze(
    rawCloths.map((cp) =>
      Object.freeze({
        position: Object.freeze([bx(cp.gx), ly(cp.gy), bz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin === 'left' ? 'left' : 'top',
        amplitude: cp.amplitude,
        frequency: cp.frequency,
        phase: cp.phase,
      })
    )
  );

  const handle = finish(id, g, effectiveCtx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    waterLayout: WATER_LAYOUT_V2,
  });

  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    const children = handle.object3D.children || [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && buf.materialKey) {
        buf.name = buf.materialKey;
        if (children[i]) {
          children[i].name = buf.materialKey;
        }
      }
    }
    handle.object3D.getObjectByName = (name) => {
      const list = handle.object3D.children || [];
      for (let i = 0; i < list.length; i += 1) {
        if (list[i] && list[i].name === name) return list[i];
      }
      return null;
    };
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.waterLayout = WATER_LAYOUT_V2;
  handle.paletteAccentHex = shadeColorHex(PAL.basaltA, 0.94);

  return handle;
}
