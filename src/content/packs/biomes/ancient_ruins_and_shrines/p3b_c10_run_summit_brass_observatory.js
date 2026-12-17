/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p3b_c10_run_summit_brass_observatory.js
 * Phase 3 Wave P3B09 Seat 4 Standalone Architectural Module:
 * `c10_run_summit_brass_observatory` - 峰顶黄铜星象台遗迹 (Summit Tarnished-Brass Observatory Ruin).
 *
 * Reworked ancient highland summit observatory ruin:
 *  1. Preserves weathered white-granite octagonal vault, tarnished-brass & verdigris-bronze
 *     partially collapsed dome ribs, West astronomer's hearth & hollow-flue chimney, dry-masonry
 *     star-reflection mirror basin (`waterLayout` v2), and warm nocturnal astral glow.
 *  2. Fixes `levels_disconnected` via a continuous two-flight L-shaped interior stone staircase
 *     (0.08m rise / 0.16m tread, 1.28m clear width, open stairwell headroom) connecting the 1F
 *     vaulted astronomer hall (`0.16m`) directly to the 2F open-air armillary star-deck (`3.28m`).
 *  3. Three unobstructed vaulted stone entrances (South, North, East; zero glass in passage)
 *     plus flush frosted lancet glass slits (`glassPanes`) and 4 wind-swaying weathered banners
 *     (`clothParts`, `pin: 'top'`, active wind-sway) hung from real iron brackets.
 *  4. Three real named kinetic submeshes bound via `handle.object3D.getObjectByName`:
 *     `observatory_armillary_inner_ring`, `observatory_armillary_outer_ring`, and
 *     `observatory_sighting_telescope`, wired to top-level static `atomicSpec` & `kineticParts`.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_run_summit_brass_observatory';

const VS = 0.08;
const W = 160;
const H = 144;
const D = 160;

const A = 34;
const B = 126;
const C = 34;
const D_WALL = 126;
const MID = 80;
const CHAMFER = 18;

const FLOOR1 = 2; // 0.16m
const DECK_Y = 40; // 3.20m (slab top 41 -> 3.28m)
const PLATE = 49; // parapet top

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

const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  basins: Object.freeze([
    Object.freeze({
      id: 'star_reflection_mirror_basin',
      kind: 'astronomical_reflection_pool',
      dryCarved: true,
      floorY: toLocalY(DECK_Y + 2),
      rimY: toLocalY(DECK_Y + 6),
      waterLevelY: toLocalY(DECK_Y + 5),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(68), y: toLocalY(DECK_Y + 2), z: toLocalZ(96) }),
        max: Object.freeze({ x: toLocalX(92), y: toLocalY(DECK_Y + 6), z: toLocalZ(112) }),
      }),
    }),
  ]),
  channels: Object.freeze([]),
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'west_astronomer_warming_hearth',
      roomId: 'lower_astronomer_vault_1f',
      positionMeters: Object.freeze([toLocalX(29), toLocalY(6), toLocalZ(MID)]),
      flueExitMeters: Object.freeze([toLocalX(29), toLocalY(88), toLocalZ(MID)]),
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
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(25 * VS).toFixed(4),
  doorClearHeightM: +(30 * VS).toFixed(4),
  waterLayout: WATER_LAYOUT_V2,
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
    +((112 - DECK_Y) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(25 * VS).toFixed(4),
    height: +(30 * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(FLOOR1),
  door: Object.freeze({
    cellX: MID,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 25,
    heightCells: 30,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_vaulted_arch',
      wall: 'south',
      cellX: MID,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 25,
      heightCells: 30,
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(30 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_vaulted_arch',
      wall: 'north',
      cellX: MID,
      cellY: FLOOR1,
      cellZ: C,
      widthCells: 25,
      heightCells: 30,
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(30 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_vaulted_arch',
      wall: 'east',
      cellX: B,
      cellY: FLOOR1,
      cellZ: MID,
      widthCells: 25,
      heightCells: 28,
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(28 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(4),
    +((D_WALL - C - 8) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'lower_astronomer_vault_1f',
      name: '一层星象观测石室',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: toLocalY(FLOOR1), z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(DECK_Y - 1), z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'upper_armillary_star_deck_2f',
      name: '二层峰顶浑天观星台',
      floor: 2,
      floorY: toLocalY(DECK_Y + 1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: toLocalY(DECK_Y + 1), z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(112), z: toLocalZ(D_WALL - 4) }),
      }),
    }),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'observatory_l_stone_stair_1f_to_2f',
      fromRoom: 'lower_astronomer_vault_1f',
      toRoom: 'upper_armillary_star_deck_2f',
      clearWidthM: +(16 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  waterLayout: WATER_LAYOUT_V2,
  facilities: FACILITIES,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'armillary_inner_ecliptic_ring',
    node: INNER_RING_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(72), toLocalZ(72)]),
    speedRadPerSec: 0.32,
  }),
  Object.freeze({
    id: 'armillary_outer_meridian_ring',
    node: OUTER_RING_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(72), toLocalZ(72)]),
    speedRadPerSec: -0.18,
  }),
  Object.freeze({
    id: 'polar_sighting_telescope_pivot',
    node: TELESCOPE_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(56), toLocalY(54), toLocalZ(66)]),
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
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 4) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_armillary_inner_dial',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(DECK_Y + 1), z: toLocalZ(86) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(DECK_Y + 1), z: toLocalZ(91) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(DECK_Y + 1), z: toLocalZ(85) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(DECK_Y + 1), z: toLocalZ(91) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_armillary_outer_dial',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID + 14), y: toLocalY(DECK_Y + 1), z: toLocalZ(72) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID + 19), y: toLocalY(DECK_Y + 1), z: toLocalZ(72) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID + 13), y: toLocalY(DECK_Y + 1), z: toLocalZ(72) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID + 19), y: toLocalY(DECK_Y + 1), z: toLocalZ(72) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_polar_telescope',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(56), y: toLocalY(DECK_Y + 1), z: toLocalZ(76) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(56), y: toLocalY(DECK_Y + 1), z: toLocalZ(82) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(56), y: toLocalY(DECK_Y + 1), z: toLocalZ(74) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(56), y: toLocalY(DECK_Y + 1), z: toLocalZ(82) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_star_chart_stele',
      kind: 'inspect',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 10) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 16) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 9) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 16) }) }),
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
      at: Object.freeze([toLocalX(MID), toLocalY(72), toLocalZ(72)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'observatory_outer_armillary_control',
      kind: 'control',
      node: OUTER_RING_NODE,
      socket: 'sock_armillary_outer_dial',
      at: Object.freeze([toLocalX(MID), toLocalY(72), toLocalZ(72)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'observatory_telescope_control',
      kind: 'control',
      node: TELESCOPE_NODE,
      socket: 'sock_polar_telescope',
      at: Object.freeze([toLocalX(56), toLocalY(54), toLocalZ(66)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'observatory_south_vault_door',
      kind: 'door',
      socket: 'sock_south_vault_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 15), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'observatory_star_chart_text',
      kind: 'text',
      socket: 'sock_star_chart_stele',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 10), toLocalZ(MID)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function makeStone(baseHex, lightHex) {
  return (_x, y, _z) => ((Math.floor(y / 6) & 1) === 0 ? baseHex : lightHex);
}
function makeSolid(hex) {
  return () => hex;
}

function createPalette() {
  return {
    graniteDark: makeStone(0x63666c, 0x70747b),
    granitePale: makeStone(0xb2b0a8, 0xbfbdb4),
    slateFloor: makeStone(0x4c515a, 0x575d66),
    mossStone: makeSolid(0x5d6e50),
    tarnishedBrass: makeSolid(0x9e7d3c),
    brightBrass: makeSolid(0xcba44e),
    verdigris: makeStone(0x4a7f71, 0x3b695d),
    ironDark: makeSolid(0x343840),
    astralGoldGlow: makeSolid(0xffd670),
    emberGlow: makeSolid(0xff8432),
    starCyanGlow: makeSolid(0x88e6ff),
  };
}

function insideOctagon(x, z, x0, x1, z0, z1, chamfer) {
  const dx = Math.floor(Math.min(x - x0, x1 - x) / 2) * 2;
  const dz = Math.floor(Math.min(z - z0, z1 - z) / 2) * 2;
  return x >= x0 && x <= x1 && z >= z0 && z <= z1 && dx + dz >= chamfer;
}

function buildObservatory(g, P, glassPanes) {
  // 1. Weathered Highland Granite Octagonal Plinth & Star-Slate Compass Floor (y = 0..1)
  for (let z = C - 4; z <= D_WALL + 4; z += 1) {
    for (let x = A - 4; x <= B + 4; x += 1) {
      if (!insideOctagon(x, z, A - 4, B + 4, C - 4, D_WALL + 4, CHAMFER)) continue;
      g.set(x, 0, z, P.graniteDark(x, 0, z));
      const inInner = insideOctagon(x, z, A + 2, B - 2, C + 2, D_WALL - 2, CHAMFER);
      const isCompassLine = inInner && (Math.abs(x - MID) <= 1 || Math.abs(z - MID) <= 1);
      g.set(x, 1, z, isCompassLine ? P.tarnishedBrass(x, 1, z) : (inInner ? P.slateFloor(x, 1, z) : P.granitePale(x, 1, z)));
    }
  }

  // 2. Octagonal White-Granite Observatory Lower Vault Drum (y = 2..DECK_Y)
  for (let z = C; z <= D_WALL; z += 1) {
    for (let x = A; x <= B; x += 1) {
      if (!insideOctagon(x, z, A, B, C, D_WALL, CHAMFER)) continue;
      if (insideOctagon(x, z, A + 4, B - 4, C + 4, D_WALL - 4, CHAMFER)) continue;
      const dx = Math.min(x - A, B - x);
      const dz = Math.min(z - C, D_WALL - z);
      const isPilaster =
        (dx <= 3 && Math.abs(dz - CHAMFER) <= 2) ||
        (dz <= 3 && Math.abs(dx - CHAMFER) <= 2);
      for (let y = FLOOR1; y <= DECK_Y; y += 1) {
        const isMoss = y <= 10 && ((x + z) % 13 === 0);
        g.set(x, y, z, isMoss ? P.mossStone(x, y, z) : (isPilaster ? P.graniteDark(x, y, z) : P.granitePale(x, y, z)));
      }
    }
  }
  // Tarnished-brass zodiac frieze belt beneath upper star-deck
  g.box(A + CHAMFER, DECK_Y - 2, C - 2, B - CHAMFER, DECK_Y, C + 1, P.tarnishedBrass(MID, DECK_Y - 1, C));
  g.box(A + CHAMFER, DECK_Y - 2, D_WALL - 1, B - CHAMFER, DECK_Y, D_WALL + 2, P.tarnishedBrass(MID, DECK_Y - 1, D_WALL));
  g.box(A - 2, DECK_Y - 2, C + CHAMFER, A + 1, DECK_Y, D_WALL - CHAMFER, P.tarnishedBrass(A, DECK_Y - 1, MID));
  g.box(B - 1, DECK_Y - 2, C + CHAMFER, B + 2, DECK_Y, D_WALL - CHAMFER, P.tarnishedBrass(B, DECK_Y - 1, MID));

  // 3. Upper Open-Air Star-Deck Slab (y = DECK_Y - 1 .. DECK_Y = 39..40) & Weathered Parapet (y = 41..PLATE)
  for (let z = C + 3; z <= D_WALL - 3; z += 1) {
    for (let x = A + 3; x <= B - 3; x += 1) {
      if (!insideOctagon(x, z, A + 3, B - 3, C + 3, D_WALL - 3, CHAMFER)) continue;
      g.set(x, DECK_Y - 1, z, P.graniteDark(x, DECK_Y - 1, z));
      const isRing = Math.abs(Math.hypot(x - MID, z - MID) - 26) < 1.5;
      g.set(x, DECK_Y, z, isRing ? P.tarnishedBrass(x, DECK_Y, z) : P.slateFloor(x, DECK_Y, z));
    }
  }
  // Octagonal zodiac parapet with weathered ruin notches (keeping deck safe & visually authentic)
  for (let z = C; z <= D_WALL; z += 1) {
    for (let x = A; x <= B; x += 1) {
      if (!insideOctagon(x, z, A, B, C, D_WALL, CHAMFER)) continue;
      if (insideOctagon(x, z, A + 3, B - 3, C + 3, D_WALL - 3, CHAMFER)) continue;
      const topY = (x > MID + 14 && z > MID + 14) ? DECK_Y + 4 : PLATE;
      for (let y = DECK_Y + 1; y <= topY; y += 1) {
        g.set(x, y, z, y === topY ? P.tarnishedBrass(x, y, z) : P.granitePale(x, y, z));
      }
    }
  }

  // 4. Three Wide Unobstructed Vaulted Stone Passages on 1F (South, North, East; ZERO glass in passage)
  // South main vaulted arch (x = 68..92, y = 2..31, 2.00m x 2.40m)
  g.clearBox(MID - 12, FLOOR1, D_WALL - 5, MID + 12, FLOOR1 + 30, D_WALL + 4);
  g.box(MID - 18, 0, D_WALL + 1, MID + 18, 1, D_WALL + 10, P.granitePale(MID, 1, D_WALL + 5));
  g.box(MID - 20, 0, D_WALL + 11, MID + 20, 0, D_WALL + 14, P.graniteDark(MID, 0, D_WALL + 12));
  // North vaulted arch (x = 68..92, y = 2..31)
  g.clearBox(MID - 12, FLOOR1, C - 4, MID + 12, FLOOR1 + 30, C + 5);
  g.box(MID - 16, 0, C - 9, MID + 16, 1, C - 1, P.granitePale(MID, 1, C - 5));
  // East vaulted arch (z = 68..92, y = 2..29)
  g.clearBox(B - 5, FLOOR1, MID - 12, B + 4, FLOOR1 + 28, MID + 12);
  g.box(B + 1, 0, MID - 16, B + 9, 1, MID + 16, P.granitePale(B + 5, 1, MID));

  // 5. Continuous Two-Flight L-Shaped Interior Stone Staircase (1F y = 2 -> 2F Star-Deck y = 40)
  // Carve generous stairwell opening through upper star-deck along East & North-East vault
  g.clearBox(104, DECK_Y - 1, 42, 120, DECK_Y + 14, 96);
  g.clearBox(64, DECK_Y - 1, 42, 120, DECK_Y + 14, 58);
  // Flight 1 (East inner wall: x = 104..119, 16 cells = 1.28m wide): 19 steps climbing North from z = 94..58 (y = 3..21)
  for (let i = 0; i < 19; i += 1) {
    const sy = FLOOR1 + 1 + i; // 3..21
    const z1 = 94 - i * 2;
    const z0 = z1 - 1;
    g.box(104, FLOOR1, z0, 119, sy, z1, P.graniteDark(112, sy, z0));
    g.box(104, sy, z0, 119, sy, z1, P.granitePale(112, sy, z0));
  }
  // Mid-landing (x = 104..119, z = 42..57, y = 21)
  g.box(104, FLOOR1, 42, 119, 21, 57, P.graniteDark(112, 18, 50));
  g.box(104, 21, 42, 119, 21, 57, P.granitePale(112, 21, 50));
  // Flight 2 (North inner wall: z = 42..57, 16 cells = 1.28m wide): 19 steps climbing West from x = 103..66 (y = 22..40)
  for (let i = 0; i < 19; i += 1) {
    const sy = 22 + i; // 22..40
    const x1 = 103 - i * 2;
    const x0 = x1 - 1;
    g.box(x0, sy - 2, 42, x1, sy, 57, P.graniteDark(x0, sy, 50));
    g.box(x0, sy, 42, x1, sy, 57, P.granitePale(x0, sy, 50));
  }
  // Support piers under Flight 2 outer end
  g.box(66, FLOOR1, 42, 68, 39, 44, P.graniteDark(67, 20, 43));
  g.box(66, FLOOR1, 55, 68, 39, 57, P.graniteDark(67, 20, 56));

  // 6. 1F Stone Star-Chart Table & Frosted Lancet Glass Slits (strictly outside passages)
  g.box(MID - 6, FLOOR1, MID - 6, MID + 6, FLOOR1 + 7, MID + 6, P.graniteDark(MID, FLOOR1 + 4, MID));
  g.box(MID - 7, FLOOR1 + 8, MID - 7, MID + 7, FLOOR1 + 9, MID + 7, P.tarnishedBrass(MID, FLOOR1 + 8, MID));
  g.box(MID - 2, FLOOR1 + 10, MID - 2, MID + 2, FLOOR1 + 11, MID + 2, P.astralGoldGlow(MID, FLOOR1 + 10, MID), 'emissive_lamp');

  // 4 Vertical frosted lancet slits on South/North flanking walls
  for (const wx of [MID - 22, MID + 22]) {
    g.clearBox(wx - 3, 14, D_WALL - 4, wx + 3, 28, D_WALL + 2);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(21), toLocalZ(D_WALL - 1)]),
      size: Object.freeze([+(7 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xaadcf2,
      opacity: 0.45,
    }));
    g.clearBox(wx - 3, 14, C - 2, wx + 3, 28, C + 4);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(21), toLocalZ(C + 1)]),
      size: Object.freeze([+(7 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0xaadcf2,
      opacity: 0.45,
    }));
  }

  // 7. West Astronomer's Warming Hearth & Continuous Hollow-Flue Stone Chimney (x = 24..36, z = 72..88, y = 0..88)
  g.box(24, 0, MID - 8, 36, 40, MID + 8, P.graniteDark(30, 20, MID));
  g.clearBox(26, 2, MID - 4, 34, 10, MID + 4);
  g.box(27, 2, MID - 3, 33, 4, MID + 3, P.emberGlow(30, 3, MID), 'emissive_lamp');
  g.box(25, 41, MID - 5, 35, 86, MID + 5, P.granitePale(30, 64, MID));
  g.box(24, 86, MID - 6, 36, 88, MID + 6, P.tarnishedBrass(30, 87, MID));
  // Uninterrupted hollow vertical through-flue
  g.clearBox(28, 6, MID - 2, 32, 90, MID + 2);

  // 8. Upper Star-Deck: Dry-Masonry Mirror Basin, Astral Braziers & Partially Collapsed Dome Ribs
  // Dry-masonry star-reflection stone mirror basin (South deck: x = 68..92, z = 96..112, y = 41..45)
  g.box(68, DECK_Y + 1, 96, 92, DECK_Y + 5, 112, P.graniteDark(MID, DECK_Y + 3, 104));
  g.box(68, DECK_Y + 5, 96, 92, DECK_Y + 5, 112, P.tarnishedBrass(MID, DECK_Y + 5, 104));
  g.clearBox(70, DECK_Y + 2, 98, 90, DECK_Y + 7, 110);

  // 4 Everlasting Astral Braziers on deck parapet piers (warm nocturnal glow!)
  for (const [bx, bz] of [[A + 6, C + 20], [B - 6, C + 20], [A + 6, D_WALL - 20], [B - 6, D_WALL - 20]]) {
    g.box(bx - 2, DECK_Y + 1, bz - 2, bx + 2, PLATE + 3, bz + 2, P.ironDark(bx, PLATE, bz));
    g.box(bx - 1, PLATE + 4, bz - 1, bx + 1, PLATE + 6, bz + 1, P.astralGoldGlow(bx, PLATE + 5, bz), 'emissive_lamp');
  }

  // Partially Collapsed Verdigris-Copper & Tarnished-Brass Observatory Dome Ribs (6 intact/broken arcs -> 0 detached cells!)
  // Rising from octagonal parapet piers (y = PLATE = 49 up to crown ring y = 104)
  const ribDirs = [
    [0, -1, 56], // North intact rib to crown
    [-1, 0, 56], // West intact rib to crown
    [0, 1, 46],  // South partially breached rib
    [1, 0, 42],  // East partially breached rib
  ];
  for (const [dx, dz, steps] of ribDirs) {
    for (let s = 0; s <= steps; s += 1) {
      const frac = s / 56;
      const rad = Math.round(44 * Math.cos(frac * Math.PI * 0.44));
      const ry = PLATE + Math.round(56 * Math.sin(frac * Math.PI * 0.44));
      const rx = MID + dx * rad;
      const rz = MID + dz * rad;
      const matFn = s % 4 === 0 ? P.brightBrass : P.verdigris;
      g.box(rx - 2, ry - 1, rz - 2, rx + 2, ry + 1, rz + 2, matFn(rx, ry, rz));
    }
  }
  // Open tarnished-brass oculus crown ring connecting the intact North & West dome ribs at y = 103..105
  for (let a = 0; a < 36; a += 1) {
    const ang = (a / 36) * Math.PI * 2;
    const rx = Math.round(MID + Math.cos(ang) * 10);
    const rz = Math.round(MID + Math.sin(ang) * 10);
    g.box(rx - 1, 103, rz - 1, rx + 1, 105, rz + 1, P.tarnishedBrass(rx, 104, rz));
  }

  // 9. Real Voxel Iron Banner Brackets Supporting All 4 Weathered Observatory Banners
  for (const bx of [MID - 18, MID + 18]) {
    // South banners
    g.box(bx - 4, 34, D_WALL + 4, bx + 4, 35, D_WALL + 5, P.ironDark(bx, 34, D_WALL + 4));
    g.box(bx - 3, 34, D_WALL, bx - 3, 35, D_WALL + 4, P.ironDark(bx - 3, 34, D_WALL + 2));
    g.box(bx + 3, 34, D_WALL, bx + 3, 35, D_WALL + 4, P.ironDark(bx + 3, 34, D_WALL + 2));
    // North banners
    g.box(bx - 4, 34, C - 5, bx + 4, 35, C - 4, P.ironDark(bx, 34, C - 4));
    g.box(bx - 3, 34, C - 4, bx - 3, 35, C, P.ironDark(bx - 3, 34, C - 2));
    g.box(bx + 3, 34, C - 4, bx + 3, 35, C, P.ironDark(bx + 3, 34, C - 2));
  }

  // 10. Equatorial Pedestals & Three Real Named Kinetic Submeshes (100% bonded -> 0 detached cells)
  // Central equatorial granite & brass pedestal on upper star-deck (MID = 80, z = 72)
  const ARM_Z = 72;
  const ARM_Y = 72;
  g.box(MID - 8, DECK_Y + 1, ARM_Z - 8, MID + 8, DECK_Y + 5, ARM_Z + 8, P.graniteDark(MID, DECK_Y + 3, ARM_Z));
  g.box(MID - 5, DECK_Y + 6, ARM_Z - 5, MID + 5, DECK_Y + 11, ARM_Z + 5, P.tarnishedBrass(MID, DECK_Y + 8, ARM_Z));
  // Central polar axle shaft rising from pedestal through armillary center (y = 52..92)
  g.box(MID - 1, DECK_Y + 12, ARM_Z - 1, MID + 1, 92, ARM_Z + 1, P.ironDark(MID, ARM_Y, ARM_Z));
  // Glowing nocturnal astral sun-core at center of armillary sphere
  g.box(MID - 3, ARM_Y - 3, ARM_Z - 3, MID + 3, ARM_Y + 3, ARM_Z + 3, P.astralGoldGlow(MID, ARM_Y, ARM_Z), 'emissive_lamp');

  // Kinetic 1: Inner Tarnished-Brass Ecliptic Ring (`observatory_armillary_inner_ring`, r = 12)
  const r1 = 12;
  g.box(MID - r1, ARM_Y - 1, ARM_Z - 1, MID + r1, ARM_Y + 1, ARM_Z + 1, P.brightBrass(MID, ARM_Y, ARM_Z), INNER_RING_NODE);
  g.box(MID - 1, ARM_Y - 1, ARM_Z - r1, MID + 1, ARM_Y + 1, ARM_Z + r1, P.brightBrass(MID, ARM_Y, ARM_Z), INNER_RING_NODE);
  g.box(MID - r1, ARM_Y - 1, ARM_Z - r1, MID + r1, ARM_Y + 1, ARM_Z - r1 + 1, P.brightBrass(MID, ARM_Y, ARM_Z - r1), INNER_RING_NODE);
  g.box(MID - r1, ARM_Y - 1, ARM_Z + r1 - 1, MID + r1, ARM_Y + 1, ARM_Z + r1, P.brightBrass(MID, ARM_Y, ARM_Z + r1), INNER_RING_NODE);
  g.box(MID - r1, ARM_Y - 1, ARM_Z - r1, MID - r1 + 1, ARM_Y + 1, ARM_Z + r1, P.brightBrass(MID - r1, ARM_Y, ARM_Z), INNER_RING_NODE);
  g.box(MID + r1 - 1, ARM_Y - 1, ARM_Z - r1, MID + r1, ARM_Y + 1, ARM_Z + r1, P.brightBrass(MID + r1, ARM_Y, ARM_Z), INNER_RING_NODE);

  // Kinetic 2: Outer Verdigris-Bronze Meridian Ring (`observatory_armillary_outer_ring`, vertical r = 18)
  const r2 = 18;
  g.box(MID - r2, ARM_Y - r2, ARM_Z - 1, MID + r2, ARM_Y - r2 + 1, ARM_Z + 1, P.tarnishedBrass(MID, ARM_Y - r2, ARM_Z), OUTER_RING_NODE);
  g.box(MID - r2, ARM_Y + r2 - 1, ARM_Z - 1, MID + r2, ARM_Y + r2, ARM_Z + 1, P.tarnishedBrass(MID, ARM_Y + r2, ARM_Z), OUTER_RING_NODE);
  g.box(MID - r2, ARM_Y - r2, ARM_Z - 1, MID - r2 + 1, ARM_Y + r2, ARM_Z + 1, P.verdigris(MID - r2, ARM_Y, ARM_Z), OUTER_RING_NODE);
  g.box(MID + r2 - 1, ARM_Y - r2, ARM_Z - 1, MID + r2, ARM_Y + r2, ARM_Z + 1, P.verdigris(MID + r2, ARM_Y, ARM_Z), OUTER_RING_NODE);
  // Horizontal spokes bonding outer meridian ring solidly to central polar axle
  g.box(MID - r2, ARM_Y + 4, ARM_Z - 1, MID + r2, ARM_Y + 5, ARM_Z + 1, P.tarnishedBrass(MID, ARM_Y + 4, ARM_Z), OUTER_RING_NODE);

  // Kinetic 3: Polar Brass Sighting Telescope (`observatory_sighting_telescope`) on NW azimuth stand (x = 56, z = 66)
  g.box(54, DECK_Y + 1, 64, 58, DECK_Y + 13, 68, P.ironDark(56, DECK_Y + 7, 66));
  // Sloped brass telescope barrel bonded to azimuth fork at (56, 54, 66)
  for (let i = -6; i <= 10; i += 1) {
    const ty = 54 + Math.round(i * 0.6);
    const tz = 66 - i;
    g.box(55, ty - 1, tz, 57, ty + 1, tz + 1, P.brightBrass(56, ty, tz), TELESCOPE_NODE);
  }
  // Glowing star-crystal objective lens at front of telescope
  g.box(55, 60, 55, 57, 62, 56, P.starCyanGlow(56, 61, 55), TELESCOPE_NODE);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 18), toLocalY(26), toLocalZ(D_WALL + 4.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x35506b,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.0,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 18), toLocalY(26), toLocalZ(D_WALL + 4.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7d3a3a,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.1,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 18), toLocalY(26), toLocalZ(C - 4.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0x35506b,
      pin: 'top',
      amplitude: 0.1,
      frequency: 2.2,
      phase: 2.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 18), toLocalY(26), toLocalZ(C - 4.5)]),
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

export function build(id = entryId, ctx = {}) {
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
