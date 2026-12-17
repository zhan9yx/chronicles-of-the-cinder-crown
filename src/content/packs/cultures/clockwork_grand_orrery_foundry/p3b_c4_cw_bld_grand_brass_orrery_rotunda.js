/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/p3b_c4_cw_bld_grand_brass_orrery_rotunda.js
 * Phase 3 Wave P3B07 Seat 4 Standalone Architectural Module:
 * `c4_cw_bld_grand_brass_orrery_rotunda` - 大黄铜太阳仪穹顶圆厅 (Clockwork Grand Brass Orrery Rotunda).
 *
 * Rebuilt to resolve all Phase 1 review findings:
 *  1. Airtight, zero-skew cardinal dome clerestory skylights and crown lantern cupola `glassPanes`
 *     flush-fitted inside brass-ribbed octagonal frames (zero tilted gaps or leaks).
 *  2. Steam-drive boiler annex and hollow-flue iron-banded brick chimney relocated cleanly to the
 *     Northwest outer corner wing so ZERO dome or cupola skylight is occluded on any cardinal axis.
 *  3. Four foundry guild banners (`clothParts`, `pin: 'top'`) hung beneath real voxel brass
 *     crossbars with active wind-sway parameters (`amplitude: 0.10-0.11`, `frequency`, `phase`).
 *  4. Continuous two-flight L-shaped interior walnut-and-brass staircase (0.08m rise / 0.16m tread,
 *     1.28m clear width, generous headroom) linking 1F main hall to 2F annular observation gallery.
 *  5. Three real named kinetic submeshes (`orrery_rotunda_inner_ring`, `orrery_rotunda_outer_ring`,
 *     `orrery_rotunda_cupola_finial`) resolved via `handle.object3D.getObjectByName` and bound to
 *     top-level static `atomicSpec` ports and `furnishingMeta.interactionSockets`.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_cw_bld_grand_brass_orrery_rotunda';

const VS = 0.08;
const W = 160;
const H = 168;
const D = 160;

// Octagonal rotunda drum bounds (voxels)
const A = 32;
const B = 128;
const C = 32;
const D_WALL = 128;
const MID = 80;
const CHAMFER = 18;
const FLOOR1 = 2; // 0.16m
const FLOOR2 = 38; // 3.04m
const PLATE = 82; // 6.56m

const INNER_RING_NODE = 'orrery_rotunda_inner_ring';
const OUTER_RING_NODE = 'orrery_rotunda_outer_ring';
const FINIAL_NODE = 'orrery_rotunda_cupola_finial';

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
  floor2Top: FLOOR2 + 1,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'nw_steam_drive_boiler_furnace',
      roomId: 'orrery_rotunda_main_hall_1f',
      positionMeters: Object.freeze([toLocalX(23), toLocalY(6), toLocalZ(23)]),
      flueExitMeters: Object.freeze([toLocalX(23), toLocalY(112), toLocalZ(23)]),
      throughFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '大黄铜太阳仪穹顶圆厅',
  nameEn: 'Clockwork Grand Brass Orrery Rotunda',
  lore: '发条大太阳仪铸造厂核心天文圆厅，八角花岗岩基座承托红砖与青灰石双层圆鼓，氧化铜绿黄铜肋条天文穹顶配齐平天窗与顶冠灯亭，厅心悬吊双环黄铜行星太阳仪，二层设宽敞环形观测廊台与双跑折转木梯，西北辅翼设外置蒸汽锅炉房与直通烟囱，避免任何天窗遮挡。',
  category: 'building',
  domain: 'cultures',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'clockwork_grand_orrery_foundry',
  buildingRole: 'grand_brass_orrery_rotunda',
  massingTopology: 'octagonal_dome_rotunda',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +(96 * VS).toFixed(4),
  primaryDepthM: +(96 * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(25 * VS).toFixed(4),
  doorClearHeightM: +(32 * VS).toFixed(4),
  facilities: FACILITIES,
  tags: Object.freeze([
    'culture_clockwork_grand_orrery_foundry',
    'building',
    'octagonal_dome_rotunda',
    'grand_orrery',
    'brass_dome',
    'steam_boiler',
    'p3b',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([+((FLOOR2 - FLOOR1 + 1) * VS).toFixed(4), +((PLATE - FLOOR2) * VS).toFixed(4)]),
  doorClearanceMeters: Object.freeze({ width: +(25 * VS).toFixed(4), height: +(32 * VS).toFixed(4) }),
  doorBaseY: toLocalY(FLOOR1),
  door: Object.freeze({ cellX: MID, cellY: FLOOR1, cellZ: D_WALL, widthCells: 25, heightCells: 32 }),
  entrances: Object.freeze([
    Object.freeze({
      id: "south_brass_gear_arch_entry",
      wall: "south",
      cellX: MID,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 25,
      heightCells: 32,
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(32 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([+((B - A - 8) * VS).toFixed(4), +((D_WALL - C - 8) * VS).toFixed(4)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'orrery_rotunda_main_hall_1f',
      name: '一层大太阳仪圆厅主殿',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: toLocalY(FLOOR1), z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(FLOOR2 - 1), z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'annular_observation_gallery_2f',
      name: '二层环形天文观测廊台',
      floor: 2,
      floorY: toLocalY(FLOOR2 + 1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: toLocalY(FLOOR2), z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 4) }),
      }),
    }),
  ]),
  portals: Object.freeze([
    Object.freeze({
      id: 'south_brass_gear_arch_entry',
      fromRoom: 'exterior',
      toRoom: 'orrery_rotunda_main_hall_1f',
      centerMeters: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 16), toLocalZ(D_WALL)]),
      widthM: +(25 * VS).toFixed(4),
      heightM: +(32 * VS).toFixed(4),
    }),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'rotunda_l_stair_1f_to_2f',
      fromRoom: 'orrery_rotunda_main_hall_1f',
      toRoom: 'annular_observation_gallery_2f',
      clearWidthM: +(16 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  facilities: FACILITIES,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'orrery_inner_ring_drive',
    node: INNER_RING_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(49), toLocalZ(MID)]),
    speedRadPerSec: 0.42,
  }),
  Object.freeze({
    id: 'orrery_outer_ring_drive',
    node: OUTER_RING_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(65), toLocalZ(MID)]),
    speedRadPerSec: -0.26,
  }),
  Object.freeze({
    id: 'cupola_meridian_finial_drive',
    node: FINIAL_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(154), toLocalZ(MID)]),
    speedRadPerSec: 0.35,
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 4) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_orrery_console',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 14) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 20) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 13) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 20) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_gallery_astrolabe',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(C + 14) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(C + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(C + 13) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(C + 18) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_cupola_finial',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(D_WALL - 14) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(D_WALL - 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(D_WALL - 13) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(D_WALL - 18) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_portico_plaque',
      kind: 'inspect',
      position: Object.freeze({ x: toLocalX(MID - 16), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 10) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID - 16), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 16) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID - 16), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 9) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID - 16), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 16) }) }),
      facingDeg: 180,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'orrery_inner_ring_control',
      kind: 'control',
      node: INNER_RING_NODE,
      socket: 'sock_orrery_console',
      at: Object.freeze([toLocalX(MID), toLocalY(49), toLocalZ(MID)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'orrery_outer_ring_control',
      kind: 'control',
      node: OUTER_RING_NODE,
      socket: 'sock_gallery_astrolabe',
      at: Object.freeze([toLocalX(MID), toLocalY(65), toLocalZ(MID)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'cupola_finial_control',
      kind: 'control',
      node: FINIAL_NODE,
      socket: 'sock_cupola_finial',
      at: Object.freeze([toLocalX(MID), toLocalY(154), toLocalZ(MID)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'rotunda_south_portal_door',
      kind: 'door',
      socket: 'sock_south_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 16), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'rotunda_foundry_plaque_text',
      kind: 'text',
      socket: 'sock_portico_plaque',
      at: Object.freeze([toLocalX(MID - 16), toLocalY(FLOOR1 + 14), toLocalZ(D_WALL + 8)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function makeStone(baseHex, lightHex) {
  return (_x, y, _z) => ((Math.floor(y / 6) & 1) === 0 ? baseHex : lightHex);
}

function makeWood(baseHex) {
  return () => baseHex;
}

function makeMetal(baseHex) {
  return () => baseHex;
}

function createPalette() {
  return {
    graniteDark: makeStone(0x3f424a, 0x4c5059),
    graniteTrim: makeStone(0x62606b, 0x74727e),
    redBrick: makeStone(0x8f4938, 0x9e5442),
    ashlarCream: makeStone(0xd6cbc0, 0xe2d8ce),
    walnutFloor: makeWood(0x5c3e26),
    walnutDark: makeWood(0x3e2918),
    verdigris: makeStone(0x457c70, 0x528d80),
    verdigrisDark: makeStone(0x336058, 0x3e7067),
    darkIron: makeMetal(0x32353d),
    agedBrass: makeMetal(0xc99a42),
    brightBrass: makeMetal(0xe6be5c),
    copperPipe: makeMetal(0xb66336),
    sunGlow: makeMetal(0xffe07a),
    furnaceGlow: makeMetal(0xff8e2b),
    cyanLamp: makeMetal(0x74dff0),
  };
}

function insideOctagon(x, z, x0, x1, z0, z1, chamfer) {
  const dx = Math.floor(Math.min(x - x0, x1 - x) / 2) * 2;
  const dz = Math.floor(Math.min(z - z0, z1 - z) / 2) * 2;
  return x >= x0 && x <= x1 && z >= z0 && z <= z1 && dx + dz >= chamfer;
}

function buildOctagonalRotunda(g, P, glassPanes) {
  // 1. Solid Grounded Octagonal Plinth & 1F Walnut Floor (y = 0..1)
  for (let z = C - 3; z <= D_WALL + 3; z += 1) {
    for (let x = A - 3; x <= B + 3; x += 1) {
      if (!insideOctagon(x, z, A - 3, B + 3, C - 3, D_WALL + 3, CHAMFER)) continue;
      g.set(x, 0, z, P.graniteDark(x, 0, z));
      const inInner = insideOctagon(x, z, A + 3, B - 3, C + 3, D_WALL - 3, CHAMFER);
      g.set(x, 1, z, inInner ? P.walnutFloor(x, 1, z) : P.graniteTrim(x, 1, z));
    }
  }

  // 2. Two-Story Octagonal Drum Walls: 1F Red Brick (y = 2..37), 2F Cream Ashlar (y = 38..PLATE)
  for (let z = C; z <= D_WALL; z += 1) {
    for (let x = A; x <= B; x += 1) {
      if (!insideOctagon(x, z, A, B, C, D_WALL, CHAMFER)) continue;
      if (insideOctagon(x, z, A + 4, B - 4, C + 4, D_WALL - 4, CHAMFER)) continue;
      const dx = Math.min(x - A, B - x);
      const dz = Math.min(z - C, D_WALL - z);
      const isQuoin =
        (dx <= 3 && Math.abs(dz - CHAMFER) <= 2) ||
        (dz <= 3 && Math.abs(dx - CHAMFER) <= 2);
      for (let y = FLOOR1; y <= FLOOR2 - 1; y += 1) {
        g.set(x, y, z, isQuoin ? P.darkIron(x, y, z) : P.redBrick(x, y, z));
      }
      for (let y = FLOOR2; y <= PLATE; y += 1) {
        g.set(x, y, z, isQuoin ? P.darkIron(x, y, z) : P.ashlarCream(x, y, z));
      }
    }
  }

  // Riveted iron & brass cornice belts on all 4 cardinal faces
  for (const yBand of [FLOOR2 - 1, PLATE - 2]) {
    g.box(A + CHAMFER, yBand, C - 2, B - CHAMFER, yBand + 1, C + 1, P.darkIron(MID, yBand, C));
    g.box(A + CHAMFER, yBand, D_WALL - 1, B - CHAMFER, yBand + 1, D_WALL + 2, P.darkIron(MID, yBand, D_WALL));
    g.box(A - 2, yBand, C + CHAMFER, A + 1, yBand + 1, D_WALL - CHAMFER, P.darkIron(A, yBand, MID));
    g.box(B - 1, yBand, C + CHAMFER, B + 2, yBand + 1, D_WALL - CHAMFER, P.darkIron(B, yBand, MID));
  }

  // 3. 2F Annular Observation Gallery Slab (y = FLOOR2 - 1 .. FLOOR2 = 37..38) with Central Orrery Well
  for (let z = C + 4; z <= D_WALL - 4; z += 1) {
    for (let x = A + 4; x <= B - 4; x += 1) {
      if (!insideOctagon(x, z, A + 4, B - 4, C + 4, D_WALL - 4, CHAMFER)) continue;
      if (x >= MID - 22 && x <= MID + 22 && z >= MID - 22 && z <= MID + 22) continue;
      g.set(x, FLOOR2 - 1, z, P.walnutDark(x, FLOOR2 - 1, z));
      g.set(x, FLOOR2, z, P.walnutFloor(x, FLOOR2, z));
    }
  }
  // Brass & iron balustrade around central orrery well (x/z = MID +/- 23)
  g.box(MID - 23, FLOOR2 + 8, MID - 23, MID + 23, FLOOR2 + 9, MID - 22, P.brightBrass(MID, FLOOR2 + 8, MID - 23));
  g.box(MID - 23, FLOOR2 + 8, MID + 22, MID + 23, FLOOR2 + 9, MID + 23, P.brightBrass(MID, FLOOR2 + 8, MID + 23));
  g.box(MID - 23, FLOOR2 + 8, MID - 23, MID - 22, FLOOR2 + 9, MID + 23, P.brightBrass(MID - 23, FLOOR2 + 8, MID));
  g.box(MID + 22, FLOOR2 + 8, MID - 23, MID + 23, FLOOR2 + 9, MID + 23, P.brightBrass(MID + 23, FLOOR2 + 8, MID));
  for (let p = -22; p <= 22; p += 11) {
    g.box(MID + p, FLOOR2 + 1, MID - 23, MID + p + 1, FLOOR2 + 8, MID - 22, P.darkIron(MID + p, FLOOR2 + 4, MID - 23));
    g.box(MID + p, FLOOR2 + 1, MID + 22, MID + p + 1, FLOOR2 + 8, MID + 23, P.darkIron(MID + p, FLOOR2 + 4, MID + 23));
    g.box(MID - 23, FLOOR2 + 1, MID + p, MID - 22, FLOOR2 + 8, MID + p + 1, P.darkIron(MID - 23, FLOOR2 + 4, MID + p));
    g.box(MID + 22, FLOOR2 + 1, MID + p, MID + 23, FLOOR2 + 8, MID + p + 1, P.darkIron(MID + 23, FLOOR2 + 4, MID + p));
  }

  // 4. Continuous Two-Flight L-Shaped Interior Walnut-and-Brass Staircase (1F y = 2 -> 2F y = 38)
  // Carve generous stairwell opening in 2F slab along East + North-East gallery (zero headroom obstruction)
  g.clearBox(105, FLOOR2 - 1, 56, 122, FLOOR2 + 12, 114);
  g.clearBox(68, FLOOR2 - 1, 38, 122, FLOOR2 + 12, 56);

  // Flight 1 (East inner wall: x = 105..121, 16 cells = 1.28m wide): 18 steps climbing North from z = 110..75 (y = 2 -> 20)
  for (let i = 0; i < 18; i += 1) {
    const sy = FLOOR1 + 1 + i; // 3..20
    const z1 = 110 - i * 2;
    const z0 = z1 - 1;
    g.box(105, FLOOR1, z0, 121, sy, z1, P.walnutDark(113, sy, z0));
    g.box(105, sy, z0, 121, sy, z1, P.walnutFloor(113, sy, z0));
  }
  // Mid-landing (x = 105..121, z = 40..74, y = 20) supported down to 1F floor
  g.box(105, FLOOR1, 40, 121, 20, 74, P.walnutDark(113, 18, 57));
  g.box(105, 20, 40, 121, 20, 74, P.walnutFloor(113, 20, 57));
  // Flight 2 (North-East inner wall: z = 40..55, 16 cells = 1.28m wide): 18 steps climbing West from x = 104..69 (y = 21 -> 38)
  for (let i = 0; i < 18; i += 1) {
    const sy = 21 + i; // 21..38
    const x1 = 104 - i * 2;
    const x0 = x1 - 1;
    g.box(x0, sy - 2, 40, x1, sy, 55, P.walnutDark(x0, sy, 48));
    g.box(x0, sy, 40, x1, sy, 55, P.walnutFloor(x0, sy, 48));
  }
  // Structural support pier under Flight 2 outer edge (continuous to 1F floor)
  g.box(69, FLOOR1, 40, 72, 37, 43, P.darkIron(70, 20, 41));
  g.box(69, FLOOR1, 52, 72, 37, 55, P.darkIron(70, 20, 53));

  // 5. South (+Z) Ceremonial Brass-Arch Entrance Portico (clear opening 2.00m x 2.56m, ZERO glass)
  g.clearBox(MID - 12, FLOOR1, D_WALL - 5, MID + 12, FLOOR1 + 32, D_WALL + 4);
  // Ceremonial entry steps (y = 0..1, z = D_WALL+1..D_WALL+12)
  g.box(MID - 20, 0, D_WALL + 1, MID + 20, 1, D_WALL + 10, P.graniteTrim(MID, 1, D_WALL + 6));
  g.box(MID - 22, 0, D_WALL + 11, MID + 22, 0, D_WALL + 14, P.graniteDark(MID, 0, D_WALL + 12));
  // Twin brass portico columns & entablature balcony
  const portZ = D_WALL + 8;
  for (const px of [MID - 16, MID + 16]) {
    g.box(px - 2, 0, portZ - 2, px + 2, 6, portZ + 2, P.graniteDark(px, 3, portZ));
    g.box(px - 2, 7, portZ - 2, px + 2, FLOOR2 - 2, portZ + 2, P.agedBrass(px, 22, portZ));
    g.box(px - 3, FLOOR2 - 1, portZ - 3, px + 3, FLOOR2 + 1, portZ + 3, P.darkIron(px, FLOOR2, portZ));
  }
  g.box(MID - 20, FLOOR2 - 2, D_WALL, MID + 20, FLOOR2 + 1, portZ + 3, P.darkIron(MID, FLOOR2, portZ));
  // Brass chronometer medallion on portico entablature
  g.box(MID - 6, FLOOR2 + 2, portZ + 2, MID + 6, FLOOR2 + 10, portZ + 4, P.agedBrass(MID, FLOOR2 + 6, portZ + 3));
  g.box(MID - 3, FLOOR2 + 4, portZ + 4, MID + 3, FLOOR2 + 8, portZ + 4, P.cyanLamp(MID, FLOOR2 + 6, portZ + 4), 'emissive_lamp');

  // 6. 2F Cardinal Observatory Windows (strictly vertical flush `glassPanes`, zero skew)
  // South & North 2F windows
  for (const [wx, wy, ww, wh] of [
    [MID - 20, FLOOR2 + 10, 10, 18],
    [MID, FLOOR2 + 12, 14, 18],
    [MID + 20, FLOOR2 + 10, 10, 18],
  ]) {
    const hw = Math.floor(ww / 2);
    // South (+Z)
    g.clearBox(wx - hw, wy, D_WALL - 5, wx + hw, wy + wh, D_WALL + 2);
    g.box(wx - hw - 1, wy - 2, D_WALL - 1, wx + hw + 1, wy - 1, D_WALL + 2, P.agedBrass(wx, wy - 1, D_WALL));
    g.box(wx - hw - 1, wy + wh + 1, D_WALL - 1, wx + hw + 1, wy + wh + 2, D_WALL + 2, P.darkIron(wx, wy + wh + 1, D_WALL));
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + wh * 0.5), toLocalZ(D_WALL - 1.5)]),
      size: Object.freeze([+((ww + 1) * VS).toFixed(4), +((wh + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x76d6ee,
      opacity: 0.42,
    }));
    // North (-Z)
    g.clearBox(wx - hw, wy, C - 2, wx + hw, wy + wh, C + 5);
    g.box(wx - hw - 1, wy - 2, C - 2, wx + hw + 1, wy - 1, C + 1, P.agedBrass(wx, wy - 1, C));
    g.box(wx - hw - 1, wy + wh + 1, C - 2, wx + hw + 1, wy + wh + 2, C + 1, P.darkIron(wx, wy + wh + 1, C));
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + wh * 0.5), toLocalZ(C + 1.5)]),
      size: Object.freeze([+((ww + 1) * VS).toFixed(4), +((wh + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0x76d6ee,
      opacity: 0.42,
    }));
  }
  // West (-X) & East (+X) 2F windows
  for (const [wz, wy, ww, wh] of [
    [MID - 18, FLOOR2 + 10, 10, 18],
    [MID, FLOOR2 + 12, 14, 18],
    [MID + 18, FLOOR2 + 10, 10, 18],
  ]) {
    const hw = Math.floor(ww / 2);
    // West (-X)
    g.clearBox(A - 2, wy, wz - hw, A + 5, wy + wh, wz + hw);
    g.box(A - 2, wy - 2, wz - hw - 1, A + 1, wy - 1, wz + hw + 1, P.agedBrass(A, wy - 1, wz));
    g.box(A - 2, wy + wh + 1, wz - hw - 1, A + 1, wy + wh + 2, wz + hw + 1, P.darkIron(A, wy + wh + 1, wz));
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1.5), toLocalY(wy + wh * 0.5), toLocalZ(wz)]),
      size: Object.freeze([+((ww + 1) * VS).toFixed(4), +((wh + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x76d6ee,
      opacity: 0.42,
    }));
    // East (+X)
    g.clearBox(B - 5, wy, wz - hw, B + 2, wy + wh, wz + hw);
    g.box(B - 1, wy - 2, wz - hw - 1, B + 2, wy - 1, wz + hw + 1, P.agedBrass(B, wy - 1, wz));
    g.box(B - 1, wy + wh + 1, wz - hw - 1, B + 2, wy + wh + 2, wz + hw + 1, P.darkIron(B, wy + wh + 1, wz));
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1.5), toLocalY(wy + wh * 0.5), toLocalZ(wz)]),
      size: Object.freeze([+((ww + 1) * VS).toFixed(4), +((wh + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x76d6ee,
      opacity: 0.42,
    }));
  }

  // 7. Northwest Outer Steam-Drive Boiler Annex & Hollow-Flue Chimney (x = 16..34, z = 16..34)
  // Positioned cleanly off ALL cardinal skylight axes so ZERO dome or cupola skylight is occluded!
  g.box(16, 0, 16, 36, 38, 36, P.redBrick(26, 18, 26));
  // Bond boiler annex solidly into NW chamfered rotunda wall (x = 32..46, z = 32..46)
  g.box(32, 0, 32, 46, 38, 46, P.redBrick(38, 18, 38));
  g.box(15, 38, 15, 37, 40, 37, P.darkIron(26, 39, 26));
  // Copper steam conduits connecting boiler roof to rotunda upper wall
  g.box(30, 41, 30, 32, 52, 32, P.copperPipe(31, 46, 31));
  g.box(30, 50, 30, 44, 52, 44, P.copperPipe(36, 51, 36));
  // Glowing furnace firebox cavity at NW exterior face
  g.clearBox(20, 2, 16, 26, 10, 26);
  g.box(21, 2, 20, 25, 4, 25, P.furnaceGlow(23, 3, 22), 'emissive_lamp');
  // Iron-banded brick chimney stack rising at x = 18..28, z = 18..28 up to y = 112 (well clear of dome skylights)
  g.box(18, 41, 18, 28, 110, 28, P.redBrick(23, 75, 23));
  for (let by = 48; by <= 104; by += 14) {
    g.box(17, by, 17, 29, by + 1, 29, P.darkIron(23, by, 23));
  }
  g.box(17, 110, 17, 29, 112, 29, P.agedBrass(23, 111, 23));
  // Uninterrupted hollow vertical through-flue from firebox straight out chimney crown
  g.clearBox(22, 6, 22, 24, 114, 24);

  // 8. West Dry-Masonry Hydraulic Cooling Trough (x = 20..31, z = 68..92, y = 0..10; zero baked water voxels)
  g.box(20, 0, 68, 31, 9, 92, P.graniteDark(25, 4, 80));
  g.box(20, 9, 68, 31, 10, 92, P.agedBrass(25, 9, 80));
  g.clearBox(22, 4, 70, 29, 12, 90);
  // Copper feed pipe from rotunda west wall
  g.box(27, 14, 74, 33, 15, 76, P.copperPipe(30, 14, 75));
  g.box(27, 11, 74, 28, 14, 76, P.agedBrass(27, 12, 75));

  // 9. Octagonal Clerestory Dome Drum (y = PLATE..PLATE+18 = 82..100) with Airtight Flush Skylights
  // Continuous octagonal cornice ring bonding drum to walls
  for (let z = C; z <= D_WALL; z += 1) {
    for (let x = A; x <= B; x += 1) {
      if (!insideOctagon(x, z, A, B, C, D_WALL, CHAMFER)) continue;
      if (insideOctagon(x, z, A + 8, B - 8, C + 8, D_WALL - 8, CHAMFER)) continue;
      g.set(x, PLATE, z, P.darkIron(x, PLATE, z));
      g.set(x, PLATE + 1, z, P.agedBrass(x, PLATE + 1, z));
    }
  }
  // Vertical octagonal clerestory skylight drum (rad = 44: x/z = 36..124, y = 84..100)
  const DR = 44;
  const DCH = 16;
  for (let z = MID - DR; z <= MID + DR; z += 1) {
    for (let x = MID - DR; x <= MID + DR; x += 1) {
      if (!insideOctagon(x, z, MID - DR, MID + DR, MID - DR, MID + DR, DCH)) continue;
      if (insideOctagon(x, z, MID - DR + 4, MID + DR - 4, MID - DR + 4, MID + DR - 4, DCH)) continue;
      const dx = Math.abs(x - MID);
      const dz = Math.abs(z - MID);
      const isRib = dx <= 2 || dz <= 2 || Math.abs(dx - 16) <= 1 || Math.abs(dz - 16) <= 1;
      for (let y = PLATE + 2; y <= PLATE + 18; y += 1) {
        g.set(x, y, z, isRib ? P.agedBrass(x, y, z) : P.verdigris(x, y, z));
      }
    }
  }
  // Carve 8 crisp vertical skylight bays (2 flanking each brass meridian rib on all 4 cardinal faces)
  // and seat 100% flush vertical `glassPanes` (zero skew, zero gap)
  const skyY0 = PLATE + 4; // 86
  const skyY1 = PLATE + 15; // 97 (height 12 cells = 0.96m)
  for (const offset of [-9, 9]) {
    // South (+Z) clerestory skylight pair
    g.clearBox(MID + offset - 5, skyY0, MID + DR - 4, MID + offset + 5, skyY1, MID + DR + 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(MID + offset), toLocalY((skyY0 + skyY1) * 0.5), toLocalZ(MID + DR - 1.5)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8be8ff,
      opacity: 0.45,
    }));
    // North (-Z) clerestory skylight pair (100% unoccluded!)
    g.clearBox(MID + offset - 5, skyY0, MID - DR - 1, MID + offset + 5, skyY1, MID - DR + 4);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(MID + offset), toLocalY((skyY0 + skyY1) * 0.5), toLocalZ(MID - DR + 1.5)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0x8be8ff,
      opacity: 0.45,
    }));
    // East (+X) clerestory skylight pair
    g.clearBox(MID + DR - 4, skyY0, MID + offset - 5, MID + DR + 1, skyY1, MID + offset + 5);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(MID + DR - 1.5), toLocalY((skyY0 + skyY1) * 0.5), toLocalZ(MID + offset)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x8be8ff,
      opacity: 0.45,
    }));
    // West (-X) clerestory skylight pair
    g.clearBox(MID - DR - 1, skyY0, MID + offset - 5, MID - DR + 4, skyY1, MID + offset + 5);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(MID - DR + 1.5), toLocalY((skyY0 + skyY1) * 0.5), toLocalZ(MID + offset)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x8be8ff,
      opacity: 0.45,
    }));
  }

  // 10. Stepped Octagonal Verdigris-Copper & Brass-Ribbed Grand Dome (y = 100..126)
  const domeTiers = [
    { rad: 44, h: 4, ch: 16 },
    { rad: 39, h: 4, ch: 14 },
    { rad: 34, h: 4, ch: 12 },
    { rad: 28, h: 5, ch: 10 },
    { rad: 22, h: 5, ch: 8 },
    { rad: 16, h: 4, ch: 6 },
  ];
  let curY = PLATE + 18; // 100
  for (let t = 0; t < domeTiers.length; t += 1) {
    const { rad, h, ch } = domeTiers[t];
    // Wide 7-cell shell wall ensures every tier overlaps the tier below with zero detached cells
    const innerRad = Math.max(6, rad - 7);
    const innerCh = Math.max(2, ch - 2);
    const copperFn = t % 2 === 0 ? P.verdigris : P.verdigrisDark;
    for (let z = MID - rad; z <= MID + rad; z += 1) {
      for (let x = MID - rad; x <= MID + rad; x += 1) {
        if (!insideOctagon(x, z, MID - rad, MID + rad, MID - rad, MID + rad, ch)) continue;
        if (insideOctagon(x, z, MID - innerRad, MID + innerRad, MID - innerRad, MID + innerRad, innerCh)) continue;
        const isRib = Math.abs(x - MID) <= 2 || Math.abs(z - MID) <= 2;
        for (let y = curY; y < curY + h; y += 1) {
          g.set(x, y, z, isRib ? P.agedBrass(x, y, z) : copperFn(x, y, z));
        }
      }
    }
    curY += h;
  }

  // 11. Glazed Crown Astronomical Lantern Cupola (y = 126..146) with 4 Airtight Vertical Cupola Windows
  const cupY = curY; // 126
  g.box(MID - 12, cupY, MID - 12, MID + 12, cupY + 2, MID + 12, P.darkIron(MID, cupY, MID));
  g.clearBox(MID - 8, cupY, MID - 8, MID + 8, cupY + 2, MID + 8);
  for (const [cx, cz] of [
    [MID - 10, MID - 10],
    [MID + 8, MID - 10],
    [MID - 10, MID + 8],
    [MID + 8, MID + 8],
  ]) {
    g.box(cx, cupY + 3, cz, cx + 2, cupY + 13, cz + 2, P.agedBrass(cx, cupY + 8, cz));
  }
  const cupMidY = cupY + 8;
  glassPanes.push(
    Object.freeze({
      position: Object.freeze([toLocalX(MID), toLocalY(cupMidY), toLocalZ(MID + 9)]),
      size: Object.freeze([+(16 * VS).toFixed(4), +(11 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xfff0b0,
      opacity: 0.45,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID), toLocalY(cupMidY), toLocalZ(MID - 9)]),
      size: Object.freeze([+(16 * VS).toFixed(4), +(11 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0xfff0b0,
      opacity: 0.45,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 9), toLocalY(cupMidY), toLocalZ(MID)]),
      size: Object.freeze([+(16 * VS).toFixed(4), +(11 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xfff0b0,
      opacity: 0.45,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 9), toLocalY(cupMidY), toLocalZ(MID)]),
      size: Object.freeze([+(16 * VS).toFixed(4), +(11 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xfff0b0,
      opacity: 0.45,
    })
  );
  // Cupola roof cap (y = 140..146)
  g.box(MID - 12, cupY + 14, MID - 12, MID + 12, cupY + 16, MID + 12, P.verdigris(MID, cupY + 15, MID));
  g.box(MID - 8, cupY + 17, MID - 8, MID + 8, cupY + 19, MID + 8, P.agedBrass(MID, cupY + 18, MID));
  // Static bronze mast rising to y = 150
  g.box(MID - 1, cupY + 20, MID - 1, MID + 1, cupY + 24, MID + 1, P.brightBrass(MID, cupY + 22, MID));

  // 12. Real Voxel Brass Banner Crossbars Supporting All 4 Swaying Guild Banners
  // 2 South portico banners (x = MID - 16, MID + 16, z = portZ + 4)
  for (const bx of [MID - 16, MID + 16]) {
    g.box(bx - 4, FLOOR2 - 3, portZ + 4, bx + 4, FLOOR2 - 2, portZ + 5, P.agedBrass(bx, FLOOR2 - 3, portZ + 4));
    g.box(bx - 3, FLOOR2 - 3, portZ + 1, bx - 3, FLOOR2 - 2, portZ + 4, P.darkIron(bx - 3, FLOOR2 - 3, portZ + 2));
    g.box(bx + 3, FLOOR2 - 3, portZ + 1, bx + 3, FLOOR2 - 2, portZ + 4, P.darkIron(bx + 3, FLOOR2 - 3, portZ + 2));
  }
  // 2 East & West observatory piers banners (z = MID, x = A - 4 and x = B + 4)
  g.box(A - 4, FLOOR2 - 3, MID - 4, A - 3, FLOOR2 - 2, MID + 4, P.agedBrass(A - 3, FLOOR2 - 3, MID));
  g.box(A - 3, FLOOR2 - 3, MID - 3, A, FLOOR2 - 2, MID - 3, P.darkIron(A - 1, FLOOR2 - 3, MID - 3));
  g.box(A - 3, FLOOR2 - 3, MID + 3, A, FLOOR2 - 2, MID + 3, P.darkIron(A - 1, FLOOR2 - 3, MID + 3));

  g.box(B + 3, FLOOR2 - 3, MID - 4, B + 4, FLOOR2 - 2, MID + 4, P.agedBrass(B + 3, FLOOR2 - 3, MID));
  g.box(B, FLOOR2 - 3, MID - 3, B + 3, FLOOR2 - 2, MID - 3, P.darkIron(B + 1, FLOOR2 - 3, MID - 3));
  g.box(B, FLOOR2 - 3, MID + 3, B + 3, FLOOR2 - 2, MID + 3, P.darkIron(B + 1, FLOOR2 - 3, MID + 3));

  // 13. Central Pedestal, Drive Shaft & Three Real Named Kinetic Submeshes (100% bonded -> 0 detached cells)
  // Static granite + brass pedestal & central drive column (y = 2..140)
  g.box(MID - 9, FLOOR1, MID - 9, MID + 9, FLOOR1 + 4, MID + 9, P.graniteDark(MID, FLOOR1 + 2, MID));
  g.box(MID - 6, FLOOR1 + 5, MID - 6, MID + 6, FLOOR1 + 9, MID + 6, P.agedBrass(MID, FLOOR1 + 7, MID));
  g.box(MID - 1, FLOOR1 + 10, MID - 1, MID + 1, cupY + 14, MID + 1, P.darkIron(MID, 60, MID));
  // Glowing golden central sun globe on shaft (y = 54..62)
  g.box(MID - 4, 54, MID - 4, MID + 4, 62, MID + 4, P.sunGlow(MID, 58, MID), 'emissive_lamp');
  g.box(MID - 5, 57, MID - 5, MID + 5, 59, MID + 5, P.brightBrass(MID, 58, MID));

  // Kinetic 1: Inner Brass Planetary Orbit Ring (`orrery_rotunda_inner_ring`, y = 48..52, r = 13)
  const r1 = 13;
  g.box(MID - r1, 48, MID - 1, MID + r1, 49, MID + 1, P.agedBrass(MID, 48, MID), INNER_RING_NODE);
  g.box(MID - 1, 48, MID - r1, MID + 1, 49, MID + r1, P.agedBrass(MID, 48, MID), INNER_RING_NODE);
  g.box(MID - r1, 48, MID - r1, MID + r1, 49, MID - r1 + 1, P.brightBrass(MID, 48, MID - r1), INNER_RING_NODE);
  g.box(MID - r1, 48, MID + r1 - 1, MID + r1, 49, MID + r1, P.brightBrass(MID, 48, MID + r1), INNER_RING_NODE);
  g.box(MID - r1, 48, MID - r1, MID - r1 + 1, 49, MID + r1, P.brightBrass(MID - r1, 48, MID), INNER_RING_NODE);
  g.box(MID + r1 - 1, 48, MID - r1, MID + r1, 49, MID + r1, P.brightBrass(MID + r1, 48, MID), INNER_RING_NODE);
  g.box(MID + r1 - 2, 50, MID - 2, MID + r1 + 1, 53, MID + 2, P.cyanLamp(MID + r1, 51, MID), INNER_RING_NODE);

  // Kinetic 2: Outer Brass Ecliptic Orbit Ring (`orrery_rotunda_outer_ring`, y = 64..69, r = 18)
  const r2 = 18;
  g.box(MID - r2, 64, MID - 1, MID + r2, 65, MID + 1, P.agedBrass(MID, 64, MID), OUTER_RING_NODE);
  g.box(MID - 1, 64, MID - r2, MID + 1, 65, MID + r2, P.agedBrass(MID, 64, MID), OUTER_RING_NODE);
  g.box(MID - r2, 64, MID - r2, MID + r2, 65, MID - r2 + 1, P.brightBrass(MID, 64, MID - r2), OUTER_RING_NODE);
  g.box(MID - r2, 64, MID + r2 - 1, MID + r2, 65, MID + r2, P.brightBrass(MID, 64, MID + r2), OUTER_RING_NODE);
  g.box(MID - r2, 64, MID - r2, MID - r2 + 1, 65, MID + r2, P.brightBrass(MID - r2, 64, MID), OUTER_RING_NODE);
  g.box(MID + r2 - 1, 64, MID - r2, MID + r2, 65, MID + r2, P.brightBrass(MID + r2, 64, MID), OUTER_RING_NODE);
  g.box(MID - 2, 66, MID - r2 - 1, MID + 2, 69, MID - r2 + 2, P.sunGlow(MID, 67, MID - r2), OUTER_RING_NODE);
  g.box(MID - 2, 66, MID + r2 - 2, MID + 2, 69, MID + r2 + 1, P.cyanLamp(MID, 67, MID + r2), OUTER_RING_NODE);

  // Kinetic 3: Rotating Gilded Meridian Armillary Finial (`orrery_rotunda_cupola_finial`, y = 150..162)
  const finY = cupY + 24; // 150
  g.box(MID - 1, finY, MID - 1, MID + 1, finY + 12, MID + 1, P.brightBrass(MID, finY + 6, MID), FINIAL_NODE);
  g.box(MID - 6, finY + 4, MID - 1, MID + 6, finY + 5, MID + 1, P.agedBrass(MID, finY + 4, MID), FINIAL_NODE);
  g.box(MID - 1, finY + 4, MID - 6, MID + 1, finY + 5, MID + 6, P.agedBrass(MID, finY + 4, MID), FINIAL_NODE);
  g.box(MID - 5, finY + 2, MID - 1, MID - 4, finY + 8, MID + 1, P.brightBrass(MID - 5, finY + 5, MID), FINIAL_NODE);
  g.box(MID + 4, finY + 2, MID - 1, MID + 5, finY + 8, MID + 1, P.brightBrass(MID + 5, finY + 5, MID), FINIAL_NODE);
}

function buildClothParts() {
  const portZ = D_WALL + 8;
  // 4 Foundry Guild banners hung beneath real voxel crossbars with active wind-sway parameters
  return Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 16), toLocalY(FLOOR2 - 11), toLocalZ(portZ + 4.5)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x264463,
      pin: 'top',
      amplitude: 0.1,
      frequency: 1.9,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 16), toLocalY(FLOOR2 - 11), toLocalZ(portZ + 4.5)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8b2e32,
      pin: 'top',
      amplitude: 0.1,
      frequency: 1.95,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A - 3.5), toLocalY(FLOOR2 - 10), toLocalZ(MID)]),
      size: Object.freeze([0.52, 1.24]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x264463,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.1,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B + 3.5), toLocalY(FLOOR2 - 10), toLocalZ(MID)]),
      size: Object.freeze([0.52, 1.24]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x8b2e32,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.05,
      phase: 3.9,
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
  const targets = new Set([INNER_RING_NODE, OUTER_RING_NODE, FINIAL_NODE]);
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

  buildOctagonalRotunda(g, P, glassPanes);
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
    glassPanes,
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
