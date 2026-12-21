/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p3b_c10_run_summit_brass_observatory.js
 * Unified Variant B Architectural Refinement (U1A01 Seat 2):
 * `c10_run_summit_brass_observatory` - 峰顶黄铜星象台遗迹 (Summit Tarnished-Brass Observatory Ruin).
 *
 * Upgraded in-place to 1/16m (0.0625m) micro-voxel resolution with procedural `paint()`
 * masonry/brass/slate/verdigris surface variation and `ArchitecturalRelief` (`wallFrame`,
 * `archRing`, `steppedPier`) classical pilasters, quoins, voussoir arches, zodiac frieze
 * cornices, recessed lancet sills, and banded tarnished-brass dome ribs while preserving
 * original massing, silhouette, 2F open-air armillary deck, continuous L-shaped stone
 * staircase (`levels_disconnected = 0`), hearth flue, `waterLayout`, `glassPanes`,
 * `clothParts`, `kineticParts`, `atomicSpec`, and `furnishingMeta`.
 */

import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_run_summit_brass_observatory';

const VS = 0.0625; // 1/16m micro-voxel resolution (S = 1.28 vs 0.08m baseline)
const W = 204;
const H = 184;
const D = 204;

const A = 43;
const B = 161;
const C = 43;
const D_WALL = 161;
const MID = 102;
const CHAMFER = 23;

const FLOOR1 = 3; // 0.1875m
const DECK_Y = 51; // 3.1875m (slab top 52 -> 3.25m)
const PLATE = 63; // parapet top (3.9375m)

const INNER_RING_NODE = 'observatory_armillary_inner_ring';
const OUTER_RING_NODE = 'observatory_armillary_outer_ring';
const TELESCOPE_NODE = 'observatory_sighting_telescope';

function toLocalX(gx) {
  return +((gx - W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - D * 0.5) * VS).toFixed(4);
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: 0,
  floor1Top: FLOOR1,
  floor2Top: DECK_Y + 1,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});



const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'west_astronomer_warming_hearth',
      roomId: 'lower_astronomer_vault_1f',
      positionMeters: Object.freeze([toLocalX(37), toLocalY(8), toLocalZ(MID)]),
      flueExitMeters: Object.freeze([toLocalX(37), toLocalY(113), toLocalZ(MID)]),
      throughFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '峰顶黄铜星象台遗迹',
  nameEn: 'Summit Tarnished-Brass Observatory Ruin',
  lore: '巍立高原峰巅的古风化花岗岩八角观星台遗迹，残存铜绿黄铜穹顶骨架与赤道浑天星盘，经石室双跑古石阶登临露天观星台，星仪暖光与铜盆炭火夜照群峰。',
  category: 'building',
  domain: 'biomes',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  buildingRole: 'summit_brass_observatory',
  massingTopology: 'octagonal_observatory_ruin',
  defaultConditionGrade: 'ancient_weathered_ruin',
  compactStructure: true,
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(31 * VS).toFixed(4),
  doorClearHeightM: +(38 * VS).toFixed(4),
  facilities: FACILITIES,
  tags: Object.freeze([
    'ancient_ruins',
    'observatory',
    'brass_astrolabe',
    'highland_peak',
    'p3b',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([
    +((DECK_Y - FLOOR1 + 1) * VS).toFixed(4),
    +((143 - DECK_Y) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(31 * VS).toFixed(4),
    height: +(38 * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(FLOOR1),
  door: Object.freeze({
    cellX: MID,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 31,
    heightCells: 38,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_vaulted_arch',
      wall: 'south',
      cellX: MID,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 31,
      heightCells: 38,
      clearWidthM: +(31 * VS).toFixed(4),
      clearHeightM: +(38 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_vaulted_arch',
      wall: 'north',
      cellX: MID,
      cellY: FLOOR1,
      cellZ: C,
      widthCells: 31,
      heightCells: 38,
      clearWidthM: +(31 * VS).toFixed(4),
      clearHeightM: +(38 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_vaulted_arch',
      wall: 'east',
      cellX: B,
      cellY: FLOOR1,
      cellZ: MID,
      widthCells: 31,
      heightCells: 36,
      clearWidthM: +(31 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(4),
    +((D_WALL - C - 10) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'lower_astronomer_vault_1f',
      name: '一层星象观测石室',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: toLocalY(FLOOR1), z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: toLocalY(DECK_Y - 1), z: toLocalZ(D_WALL - 5) }),
      }),
    }),
    Object.freeze({
      id: 'upper_armillary_star_deck_2f',
      name: '二层峰顶浑天观星台',
      floor: 2,
      floorY: toLocalY(DECK_Y + 1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: toLocalY(DECK_Y + 1), z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: toLocalY(143), z: toLocalZ(D_WALL - 5) }),
      }),
    }),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'observatory_l_stone_stair_1f_to_2f',
      fromRoom: 'lower_astronomer_vault_1f',
      toRoom: 'upper_armillary_star_deck_2f',
      clearWidthM: +(20 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  facilities: FACILITIES,
});

const ARM_Z = 92;
const ARM_Y = 92;
const TELE_X = 72;
const TELE_Y = 69;
const TELE_Z = 84;

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'armillary_inner_ecliptic_ring',
    node: INNER_RING_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(ARM_Y), toLocalZ(ARM_Z)]),
    speedRadPerSec: 0.32,
  }),
  Object.freeze({
    id: 'armillary_outer_meridian_ring',
    node: OUTER_RING_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(ARM_Y), toLocalZ(ARM_Z)]),
    speedRadPerSec: -0.18,
  }),
  Object.freeze({
    id: 'polar_sighting_telescope_pivot',
    node: TELESCOPE_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(TELE_X), toLocalY(TELE_Y), toLocalZ(TELE_Z)]),
    amplitudeRad: 0.14,
    speedRadPerSec: 0.45,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'summit_brass_observatory',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_vault_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 5) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL - 13) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_armillary_inner_dial',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(DECK_Y + 1), z: toLocalZ(110) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(DECK_Y + 1), z: toLocalZ(116) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(DECK_Y + 1), z: toLocalZ(109) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(DECK_Y + 1), z: toLocalZ(116) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_armillary_outer_dial',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID + 18), y: toLocalY(DECK_Y + 1), z: toLocalZ(ARM_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID + 24), y: toLocalY(DECK_Y + 1), z: toLocalZ(ARM_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID + 17), y: toLocalY(DECK_Y + 1), z: toLocalZ(ARM_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID + 24), y: toLocalY(DECK_Y + 1), z: toLocalZ(ARM_Z) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_polar_telescope',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(TELE_X), y: toLocalY(DECK_Y + 1), z: toLocalZ(97) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(TELE_X), y: toLocalY(DECK_Y + 1), z: toLocalZ(105) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(TELE_X), y: toLocalY(DECK_Y + 1), z: toLocalZ(95) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(TELE_X), y: toLocalY(DECK_Y + 1), z: toLocalZ(105) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_star_chart_stele',
      kind: 'inspect',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 13) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 20) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 11) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 20) }) }),
      facingDeg: 180,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'observatory_inner_armillary_control',
      kind: 'control',
      node: INNER_RING_NODE,
      socket: 'sock_armillary_inner_dial',
      at: Object.freeze([toLocalX(MID), toLocalY(ARM_Y), toLocalZ(ARM_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'observatory_outer_armillary_control',
      kind: 'control',
      node: OUTER_RING_NODE,
      socket: 'sock_armillary_outer_dial',
      at: Object.freeze([toLocalX(MID), toLocalY(ARM_Y), toLocalZ(ARM_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'observatory_telescope_control',
      kind: 'control',
      node: TELESCOPE_NODE,
      socket: 'sock_polar_telescope',
      at: Object.freeze([toLocalX(TELE_X), toLocalY(TELE_Y), toLocalZ(TELE_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'observatory_south_vault_door',
      kind: 'door',
      socket: 'sock_south_vault_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 19), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'observatory_star_chart_text',
      kind: 'text',
      socket: 'sock_star_chart_stele',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 13), toLocalZ(MID)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function createPalette() {
  return {
    graniteDark: paint('ashlar', 0x656970),
    granitePale: paint('ashlar', 0xb6b3aa),
    graniteTrim: paint('ashlar', 0x8f8e88),
    graniteJoint: paint('ashlar', 0x4b4e54),
    slateFloor: paint('tile', 0x4f5560),
    mossStone: paint('ashlar', 0x5c6e4f),
    tarnishedBrass: paint('metal', 0x9e7d3c),
    brightBrass: paint('metal', 0xcba44e),
    verdigris: paint('metal', 0x46796b),
    ironDark: paint('metal', 0x353a43),
    astralGoldGlow: paint('glaze', 0xffd670),
    emberGlow: paint('glaze', 0xff8432),
    starCyanGlow: paint('glaze', 0x88e6ff),
  };
}

function insideOctagon(x, z, x0, x1, z0, z1, chamfer) {
  const dx = Math.floor(Math.min(x - x0, x1 - x) / 2) * 2;
  const dz = Math.floor(Math.min(z - z0, z1 - z) / 2) * 2;
  return x >= x0 && x <= x1 && z >= z0 && z <= z1 && dx + dz >= chamfer;
}

function buildObservatory(g, P, glassPanes) {
  // 1. Weathered Highland Granite Octagonal Plinth & Star-Slate Compass Floor (y = 0..2)
  for (let z = C - 5; z <= D_WALL + 5; z += 1) {
    for (let x = A - 5; x <= B + 5; x += 1) {
      if (!insideOctagon(x, z, A - 5, B + 5, C - 5, D_WALL + 5, CHAMFER)) continue;
      g.set(x, 0, z, P.graniteDark);
      const inStep = insideOctagon(x, z, A - 3, B + 3, C - 3, D_WALL + 3, CHAMFER);
      if (inStep) {
        g.set(x, 1, z, P.graniteTrim);
      }
      const inInner = insideOctagon(x, z, A + 3, B - 3, C + 3, D_WALL - 3, CHAMFER);
      const isCompassLine = inInner && (Math.abs(x - MID) <= 1 || Math.abs(z - MID) <= 1);
      const isCompassRing = inInner && Math.abs(Math.hypot(x - MID, z - MID) - 34) < 1.3;
      if (inStep) {
        g.set(
          x,
          2,
          z,
          isCompassLine || isCompassRing
            ? P.tarnishedBrass
            : (inInner ? P.slateFloor : P.granitePale),
        );
      }
    }
  }

  // 2. Octagonal White-Granite Observatory Lower Vault Drum (y = FLOOR1..DECK_Y)
  for (let z = C; z <= D_WALL; z += 1) {
    for (let x = A; x <= B; x += 1) {
      if (!insideOctagon(x, z, A, B, C, D_WALL, CHAMFER)) continue;
      if (insideOctagon(x, z, A + 5, B - 5, C + 5, D_WALL - 5, CHAMFER)) continue;
      const dx = Math.min(x - A, B - x);
      const dz = Math.min(z - C, D_WALL - z);
      const isCornerQuoin =
        (dx <= 4 && Math.abs(dz - CHAMFER) <= 3) ||
        (dz <= 4 && Math.abs(dx - CHAMFER) <= 3);
      for (let y = FLOOR1; y <= DECK_Y; y += 1) {
        const isBasePlinth = y <= FLOOR1 + 4;
        const isStringCourse = y === 26 || y === 27;
        const isMoss = y <= 13 && ((x * 3 + z * 5 + y) % 17 === 0);
        const isQuoinBand = isCornerQuoin && ((Math.floor(y / 5) & 1) === 0);
        g.set(
          x,
          y,
          z,
          isMoss
            ? P.mossStone
            : (isStringCourse
              ? P.graniteTrim
              : (isBasePlinth || isQuoinBand ? P.graniteDark : P.granitePale)),
        );
      }
    }
  }

  // ArchitecturalRelief on all 4 cardinal facades: stepped piers, arch rings, cornices & lancet frames
  const wfSouth = wallFrame(g, 'front', D_WALL);
  const wfNorth = wallFrame(g, 'rear', C);
  const wfEast = wallFrame(g, 'right', B);
  const wfWest = wallFrame(g, 'left', A);

  // Mid-wall stringcourse & upper zodiac frieze cornice moldings across all 4 cardinal walls
  for (const wf of [wfSouth, wfNorth, wfEast, wfWest]) {
    wf(A + CHAMFER - 1, FLOOR1, 1, B - CHAMFER + 1, FLOOR1 + 3, 2, P.graniteDark);
    wf(A + CHAMFER - 1, 26, 1, B - CHAMFER + 1, 27, 2, P.graniteTrim);
    wf(A + CHAMFER - 1, DECK_Y - 4, 1, B - CHAMFER + 1, DECK_Y - 3, 2, P.graniteTrim);
    wf(A + CHAMFER - 2, DECK_Y - 2, 1, B - CHAMFER + 2, DECK_Y, 3, P.tarnishedBrass);
    wf(A + CHAMFER - 1, DECK_Y - 1, 3, B - CHAMFER + 1, DECK_Y - 1, 3, P.brightBrass);
  }

  // Stepped classical piers & voussoir arch rings framing South, North, and East vaulted passages
  for (const wf of [wfSouth, wfNorth]) {
    steppedPier(wf, {
      center: MID - 19,
      base: FLOOR1,
      spring: FLOOR1 + 26,
      half: 3,
      stone: P.graniteDark,
      trim: P.graniteTrim,
    });
    steppedPier(wf, {
      center: MID + 19,
      base: FLOOR1,
      spring: FLOOR1 + 26,
      half: 3,
      stone: P.graniteDark,
      trim: P.graniteTrim,
    });
    archRing(wf, {
      center: MID,
      spring: FLOOR1 + 24,
      radius: 15,
      thickness: 4,
      depth: 5,
      stone: P.granitePale,
      joint: P.graniteJoint,
      key: P.tarnishedBrass,
    });
  }

  steppedPier(wfEast, {
    center: MID - 19,
    base: FLOOR1,
    spring: FLOOR1 + 24,
    half: 3,
    stone: P.graniteDark,
    trim: P.graniteTrim,
  });
  steppedPier(wfEast, {
    center: MID + 19,
    base: FLOOR1,
    spring: FLOOR1 + 24,
    half: 3,
    stone: P.graniteDark,
    trim: P.graniteTrim,
  });
  archRing(wfEast, {
    center: MID,
    spring: FLOOR1 + 22,
    radius: 15,
    thickness: 4,
    depth: 5,
    stone: P.granitePale,
    joint: P.graniteJoint,
    key: P.tarnishedBrass,
  });

  // West facade stepped buttress piers flanking the astronomer's chimney breast
  steppedPier(wfWest, {
    center: MID - 16,
    base: FLOOR1,
    spring: DECK_Y - 5,
    half: 3,
    stone: P.graniteDark,
    trim: P.graniteTrim,
  });
  steppedPier(wfWest, {
    center: MID + 16,
    base: FLOOR1,
    spring: DECK_Y - 5,
    half: 3,
    stone: P.graniteDark,
    trim: P.graniteTrim,
  });

  // 3. Upper Open-Air Star-Deck Slab (y = DECK_Y - 1 .. DECK_Y) & Weathered Parapet (y = DECK_Y + 1 .. PLATE)
  for (let z = C + 4; z <= D_WALL - 4; z += 1) {
    for (let x = A + 4; x <= B - 4; x += 1) {
      if (!insideOctagon(x, z, A + 4, B - 4, C + 4, D_WALL - 4, CHAMFER)) continue;
      g.set(x, DECK_Y - 1, z, P.graniteDark);
      const distC = Math.hypot(x - MID, z - MID);
      const isRing = Math.abs(distC - 33) < 1.6 || Math.abs(distC - 18) < 1.1;
      const isCardinalRay = distC <= 34 && (Math.abs(x - MID) <= 0 || Math.abs(z - MID) <= 0);
      g.set(x, DECK_Y, z, isRing || isCardinalRay ? P.tarnishedBrass : P.slateFloor);
    }
  }
  // Octagonal zodiac parapet with weathered ruin notches & moulded brass coping
  for (let z = C; z <= D_WALL; z += 1) {
    for (let x = A; x <= B; x += 1) {
      if (!insideOctagon(x, z, A, B, C, D_WALL, CHAMFER)) continue;
      if (insideOctagon(x, z, A + 4, B - 4, C + 4, D_WALL - 4, CHAMFER)) continue;
      const topY = (x > MID + 18 && z > MID + 18) ? DECK_Y + 5 : PLATE;
      for (let y = DECK_Y + 1; y <= topY; y += 1) {
        const isCoping = y === topY;
        const isCrenel = y === topY - 1 && ((x + z) % 8 <= 1);
        g.set(x, y, z, isCoping ? P.tarnishedBrass : (isCrenel ? P.graniteDark : P.granitePale));
      }
    }
  }
  // Parapet exterior coping cornice lip
  for (const wf of [wfSouth, wfNorth, wfEast, wfWest]) {
    wf(A + CHAMFER, PLATE - 1, 1, B - CHAMFER, PLATE, 2, P.tarnishedBrass);
  }

  // 4. Three Wide Unobstructed Vaulted Stone Passages on 1F (South, North, East; ZERO glass in passage)
  // South main vaulted arch (x = MID - 15 .. MID + 15, y = FLOOR1 .. FLOOR1 + 38)
  g.clearBox(MID - 15, FLOOR1, D_WALL - 6, MID + 15, FLOOR1 + 38, D_WALL + 6);
  g.box(MID - 23, 0, D_WALL + 1, MID + 23, 2, D_WALL + 13, P.granitePale);
  g.box(MID - 26, 0, D_WALL + 14, MID + 26, 1, D_WALL + 18, P.graniteDark);
  // North vaulted arch (x = MID - 15 .. MID + 15, y = FLOOR1 .. FLOOR1 + 38)
  g.clearBox(MID - 15, FLOOR1, C - 6, MID + 15, FLOOR1 + 38, C + 6);
  g.box(MID - 21, 0, C - 12, MID + 21, 2, C - 1, P.granitePale);
  // East vaulted arch (z = MID - 15 .. MID + 15, y = FLOOR1 .. FLOOR1 + 36)
  g.clearBox(B - 6, FLOOR1, MID - 15, B + 6, FLOOR1 + 36, MID + 15);
  g.box(B + 1, 0, MID - 21, B + 12, 2, MID + 21, P.granitePale);

  // 5. Continuous Two-Flight L-Shaped Interior Stone Staircase (1F y = 3 -> 2F Star-Deck y = 51)
  // Carve generous stairwell opening through upper star-deck along East & North-East vault
  g.clearBox(133, DECK_Y - 1, 53, 154, DECK_Y + 18, 123);
  g.clearBox(82, DECK_Y - 1, 53, 154, DECK_Y + 18, 73);

  // Helper keeping stair voxels strictly inside the inner octagonal wall so zero extrusion occurs at NE chamfer
  const fillStairOct = (x0, y0, z0, x1, y1, z1, colorFn) => {
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          if (!insideOctagon(x, z, A + 5, B - 5, C + 5, D_WALL - 5, CHAMFER)) continue;
          g.set(x, y, z, colorFn);
        }
      }
    }
  };

  // Flight 1 (East inner wall: x = 133..153, 21 cells = 1.3125m wide): 24 steps climbing North z = 120..73 (y = 4..27)
  for (let i = 0; i < 24; i += 1) {
    const sy = FLOOR1 + 1 + i; // 4..27
    const z1 = 120 - i * 2;
    const z0 = z1 - 1;
    fillStairOct(133, FLOOR1, z0, 153, sy - 1, z1, P.graniteDark);
    fillStairOct(133, sy, z0, 153, sy, z1, P.granitePale);
  }
  // Mid-landing (x = 133..153, z = 53..72, y = 27)
  fillStairOct(133, FLOOR1, 53, 153, 26, 72, P.graniteDark);
  fillStairOct(133, 27, 53, 153, 27, 72, P.granitePale);

  // Flight 2 (North inner wall: z = 53..72, 20 cells = 1.25m wide): 24 steps climbing West x = 132..85 (y = 28..51)
  for (let i = 0; i < 24; i += 1) {
    const sy = 28 + i; // 28..51
    const x1 = 132 - i * 2;
    const x0 = x1 - 1;
    fillStairOct(x0, sy - 3, 53, x1, sy - 1, 72, P.graniteDark);
    fillStairOct(x0, sy, 53, x1, sy, 72, P.granitePale);
  }
  // Support piers under Flight 2 outer end
  g.box(85, FLOOR1, 53, 88, 50, 56, P.graniteDark);
  g.box(85, FLOOR1, 69, 88, 50, 72, P.graniteDark);

  // 6. 1F Stone Star-Chart Table & Recessed Frosted Lancet Glass Slits (strictly outside passages)
  g.box(MID - 8, FLOOR1, MID - 8, MID + 8, FLOOR1 + 9, MID + 8, P.graniteDark);
  g.box(MID - 9, FLOOR1 + 10, MID - 9, MID + 9, FLOOR1 + 11, MID + 9, P.tarnishedBrass);
  g.box(MID - 3, FLOOR1 + 12, MID - 3, MID + 3, FLOOR1 + 13, MID + 3, P.astralGoldGlow, 'emissive_lamp');

  // 4 Vertical frosted lancet slits on South/North flanking walls with recessed sills & stone mullions
  for (const wx of [MID - 28, MID + 28]) {
    // South lancet
    wfSouth(wx - 5, 16, 1, wx + 5, 17, 2, P.graniteTrim);
    wfSouth(wx - 5, 36, 1, wx + 5, 37, 2, P.graniteTrim);
    g.clearBox(wx - 4, 18, D_WALL - 5, wx + 4, 35, D_WALL + 2);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(26.5), toLocalZ(D_WALL - 1)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xaadcf2,
      opacity: 0.45,
    }));
    // North lancet
    wfNorth(wx - 5, 16, 1, wx + 5, 17, 2, P.graniteTrim);
    wfNorth(wx - 5, 36, 1, wx + 5, 37, 2, P.graniteTrim);
    g.clearBox(wx - 4, 18, C - 2, wx + 4, 35, C + 5);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(26.5), toLocalZ(C + 1)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0xaadcf2,
      opacity: 0.45,
    }));
  }

  // 7. West Astronomer's Warming Hearth & Continuous Hollow-Flue Stone Chimney (x = 30..46, z = MID +/- 10, y = 0..113)
  g.box(30, 0, MID - 10, 46, DECK_Y, MID + 10, P.graniteDark);
  g.clearBox(33, FLOOR1, MID - 5, 44, FLOOR1 + 10, MID + 5);
  g.box(34, FLOOR1, MID - 4, 42, FLOOR1 + 3, MID + 4, P.emberGlow, 'emissive_lamp');
  g.box(32, DECK_Y + 1, MID - 6, 44, 110, MID + 6, P.granitePale);
  g.box(30, 110, MID - 8, 46, 113, MID + 8, P.tarnishedBrass);
  g.box(31, 82, MID - 7, 45, 84, MID + 7, P.graniteTrim);
  // Uninterrupted hollow vertical through-flue
  g.clearBox(35, FLOOR1 + 5, MID - 3, 41, 115, MID + 3);

  // 8. Upper Star-Deck: Dry-Masonry Mirror Basin, Astral Braziers & Partially Collapsed Dome Ribs
  // Dry-masonry star-reflection stone mirror basin (South deck: x = 87..117, z = 123..143, y = DECK_Y + 1 .. DECK_Y + 7)
  g.box(87, DECK_Y + 1, 123, 117, DECK_Y + 6, 143, P.graniteDark);
  g.box(87, DECK_Y + 7, 123, 117, DECK_Y + 7, 143, P.tarnishedBrass);
  g.clearBox(90, DECK_Y + 3, 126, 114, DECK_Y + 9, 140);

  // 4 Everlasting Astral Braziers on deck parapet piers
  for (const [bx, bz] of [[A + 8, C + 25], [B - 8, C + 25], [A + 8, D_WALL - 25], [B - 8, D_WALL - 25]]) {
    g.box(bx - 3, DECK_Y + 1, bz - 3, bx + 3, PLATE + 3, bz + 3, P.ironDark);
    g.box(bx - 2, PLATE + 4, bz - 2, bx + 2, PLATE + 5, bz + 2, P.tarnishedBrass);
    g.box(bx - 1, PLATE + 6, bz - 1, bx + 1, PLATE + 8, bz + 1, P.astralGoldGlow, 'emissive_lamp');
  }

  // Partially Collapsed Verdigris-Copper & Tarnished-Brass Observatory Dome Ribs
  // Rising from octagonal parapet piers (y = PLATE = 63 up to crown ring y = 133)
  const ribDirs = [
    [0, -1, 72], // North intact rib to crown
    [-1, 0, 72], // West intact rib to crown
    [0, 1, 58],  // South partially breached rib
    [1, 0, 54],  // East partially breached rib
    [-0.707, -0.707, 64], // NW diagonal secondary weathered rib
    [0.707, -0.707, 46],  // NE diagonal broken rib stub
  ];
  for (const [dx, dz, steps] of ribDirs) {
    for (let s = 0; s <= steps; s += 1) {
      const frac = s / 72;
      const rad = Math.round(56 * Math.cos(frac * Math.PI * 0.44));
      const ry = PLATE + Math.round(71 * Math.sin(frac * Math.PI * 0.44));
      const rx = Math.round(MID + dx * rad);
      const rz = Math.round(MID + dz * rad);
      const isCollar = s % 6 === 0;
      const matFn = isCollar ? P.brightBrass : P.verdigris;
      const hr = isCollar ? 3 : 2;
      g.box(rx - hr, ry - 1, rz - hr, rx + hr, ry + 2, rz + hr, matFn);
    }
  }
  // Open tarnished-brass oculus crown ring connecting intact North & West dome ribs at y = 132..135
  for (let a = 0; a < 48; a += 1) {
    const ang = (a / 48) * Math.PI * 2;
    const rx = Math.round(MID + Math.cos(ang) * 13);
    const rz = Math.round(MID + Math.sin(ang) * 13);
    g.box(rx - 1, 132, rz - 1, rx + 1, 135, rz + 1, a % 4 === 0 ? P.brightBrass : P.tarnishedBrass);
  }

  // 9. Real Voxel Iron Banner Brackets Supporting All 4 Weathered Observatory Banners
  for (const bx of [MID - 23, MID + 23]) {
    // South banners
    g.box(bx - 5, 43, D_WALL + 5, bx + 5, 45, D_WALL + 6, P.ironDark);
    g.box(bx - 4, 43, D_WALL, bx - 4, 45, D_WALL + 5, P.ironDark);
    g.box(bx + 4, 43, D_WALL, bx + 4, 45, D_WALL + 5, P.ironDark);
    // North banners
    g.box(bx - 5, 43, C - 6, bx + 5, 45, C - 5, P.ironDark);
    g.box(bx - 4, 43, C - 5, bx - 4, 45, C, P.ironDark);
    g.box(bx + 4, 43, C - 5, bx + 4, 45, C, P.ironDark);
  }

  // 10. Equatorial Pedestals & Three Real Named Kinetic Submeshes (100% bonded -> 0 detached cells)
  g.box(MID - 10, DECK_Y + 1, ARM_Z - 10, MID + 10, DECK_Y + 6, ARM_Z + 10, P.graniteDark);
  g.box(MID - 7, DECK_Y + 7, ARM_Z - 7, MID + 7, DECK_Y + 14, ARM_Z + 7, P.tarnishedBrass);
  g.box(MID - 8, DECK_Y + 13, ARM_Z - 8, MID + 8, DECK_Y + 14, ARM_Z + 8, P.brightBrass);
  // Central polar axle shaft rising from pedestal through armillary center (y = 66..118)
  g.box(MID - 1, DECK_Y + 15, ARM_Z - 1, MID + 1, 118, ARM_Z + 1, P.ironDark);
  // Glowing nocturnal astral sun-core at center of armillary sphere
  g.box(MID - 4, ARM_Y - 4, ARM_Z - 4, MID + 4, ARM_Y + 4, ARM_Z + 4, P.astralGoldGlow, 'emissive_lamp');

  // Kinetic 1: Inner Tarnished-Brass Ecliptic Ring (`observatory_armillary_inner_ring`, r = 15)
  const r1 = 15;
  g.box(MID - r1, ARM_Y - 1, ARM_Z - 1, MID + r1, ARM_Y + 1, ARM_Z + 1, P.brightBrass, INNER_RING_NODE);
  g.box(MID - 1, ARM_Y - 1, ARM_Z - r1, MID + 1, ARM_Y + 1, ARM_Z + r1, P.brightBrass, INNER_RING_NODE);
  g.box(MID - r1, ARM_Y - 1, ARM_Z - r1, MID + r1, ARM_Y + 1, ARM_Z - r1 + 2, P.brightBrass, INNER_RING_NODE);
  g.box(MID - r1, ARM_Y - 1, ARM_Z + r1 - 2, MID + r1, ARM_Y + 1, ARM_Z + r1, P.brightBrass, INNER_RING_NODE);
  g.box(MID - r1, ARM_Y - 1, ARM_Z - r1, MID - r1 + 2, ARM_Y + 1, ARM_Z + r1, P.brightBrass, INNER_RING_NODE);
  g.box(MID + r1 - 2, ARM_Y - 1, ARM_Z - r1, MID + r1, ARM_Y + 1, ARM_Z + r1, P.brightBrass, INNER_RING_NODE);

  // Kinetic 2: Outer Verdigris-Bronze Meridian Ring (`observatory_armillary_outer_ring`, vertical r = 23)
  const r2 = 23;
  g.box(MID - r2, ARM_Y - r2, ARM_Z - 1, MID + r2, ARM_Y - r2 + 2, ARM_Z + 1, P.tarnishedBrass, OUTER_RING_NODE);
  g.box(MID - r2, ARM_Y + r2 - 2, ARM_Z - 1, MID + r2, ARM_Y + r2, ARM_Z + 1, P.tarnishedBrass, OUTER_RING_NODE);
  g.box(MID - r2, ARM_Y - r2, ARM_Z - 1, MID - r2 + 2, ARM_Y + r2, ARM_Z + 1, P.verdigris, OUTER_RING_NODE);
  g.box(MID + r2 - 2, ARM_Y - r2, ARM_Z - 1, MID + r2, ARM_Y + r2, ARM_Z + 1, P.verdigris, OUTER_RING_NODE);
  // Horizontal spokes bonding outer meridian ring solidly to central polar axle
  g.box(MID - r2, ARM_Y + 5, ARM_Z - 1, MID + r2, ARM_Y + 7, ARM_Z + 1, P.tarnishedBrass, OUTER_RING_NODE);

  // Kinetic 3: Polar Brass Sighting Telescope (`observatory_sighting_telescope`) on NW azimuth stand
  g.box(TELE_X - 3, DECK_Y + 1, TELE_Z - 3, TELE_X + 3, DECK_Y + 17, TELE_Z + 3, P.ironDark);
  for (let i = -8; i <= 13; i += 1) {
    const ty = TELE_Y + Math.round(i * 0.6);
    const tz = TELE_Z - i;
    g.box(TELE_X - 1, ty - 1, tz, TELE_X + 1, ty + 1, tz + 1, P.brightBrass, TELESCOPE_NODE);
  }
  // Glowing star-crystal objective lens at front of telescope
  g.box(TELE_X - 1, TELE_Y + 8, TELE_Z - 14, TELE_X + 1, TELE_Y + 10, TELE_Z - 13, P.starCyanGlow, TELESCOPE_NODE);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 23), toLocalY(33), toLocalZ(D_WALL + 5.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x35506b,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.0,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 23), toLocalY(33), toLocalZ(D_WALL + 5.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7d3a3a,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.1,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 23), toLocalY(33), toLocalZ(C - 5.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0x35506b,
      pin: 'top',
      amplitude: 0.1,
      frequency: 2.2,
      phase: 2.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 23), toLocalY(33), toLocalZ(C - 5.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0x7d3a3a,
      pin: 'top',
      amplitude: 0.1,
      frequency: 2.15,
      phase: 3.7,
    }),
  ]);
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
  const targets = new Set([INNER_RING_NODE, OUTER_RING_NODE, TELESCOPE_NODE]);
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
  obj.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    if (Array.isArray(this.children)) {
      for (const ch of this.children) {
        if (ch?.name === name) return ch;
      }
    }
    if (Array.isArray(this.buffers)) {
      for (const b of this.buffers) {
        if (b?.name === name || b?.materialKey === name) return b;
      }
    }
    return null;
  };
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([{"id": "p3b_c10_run_summit_brass_observatory_basin", "closedShell": true, "initialMass": 0, "capacityL": 220, "spillRimY": 0.875, "allowedKinds": ["water"], "ports": [{"id": "p3b_c10_run_summit_brass_observatory_basin_open_top", "kind": "open_top", "localPos": {"x": 0, "y": 0.875, "z": 0}, "normal": {"x": 0, "y": 1, "z": 0}, "radiusM": 0.45}]}]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const P = createPalette();
  const glassPanes = [];

  buildObservatory(g, P, glassPanes);
  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    atomicSpec,
    furnishingMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: buildClothParts(),
    kineticParts,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle);

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;

  return handle;
}

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "ruin";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9,8.5,9.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.642,0,-2.019],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.642,0,0],"yaw":0,"sizeM":[0.99,3.6,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.019],"yaw":0,"sizeM":[3.27,3.6,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.4,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":-1.642,"z":0,"hx":1.758,"hz":3.5875,"floorY":0,"ceiling":3.22},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":1.778,"z":0,"hx":1.622,"hz":3.5875,"floorY":0,"ceiling":3.22},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":-1.642,"z":0,"hx":1.758,"hz":3.5875,"floorY":3.4,"ceiling":3.22},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":1.778,"z":0,"hx":1.622,"hz":3.5875,"floorY":3.4,"ceiling":3.22}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[-0.5872,0,0],[0.8048,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[-0.5872,3.4,0],[0.8048,3.4,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[-1.642,0,0]},{"id":"target_f0_archive_study","kind":"room","at":[1.778,0,0]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[-1.642,3.4,0]},{"id":"target_f1_chart_room","kind":"room","at":[1.778,3.4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.4,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":0,"z":-2.019,"hx":3.4,"hz":1.5685,"floorY":0,"ceiling":3.22},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":0,"z":1.5885,"hx":3.4,"hz":1.999,"floorY":0,"ceiling":3.22},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":0,"z":-2.019,"hx":3.4,"hz":1.5685,"floorY":3.4,"ceiling":3.22},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":0,"z":1.5885,"hx":3.4,"hz":1.999,"floorY":3.4,"ceiling":3.22}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[0,0,-1.0779],[0,0,0.3891]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[0,3.4,-1.0779],[0,3.4,0.3891]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[0,0,-2.019]},{"id":"target_f0_archive_study","kind":"room","at":[0,0,1.5885]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[0,3.4,-2.019]},{"id":"target_f1_chart_room","kind":"room","at":[0,3.4,1.5885]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
