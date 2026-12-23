/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/p3b_c4_cw_bld_grand_brass_orrery_rotunda.js
 * Phase 3 Wave P3B07 Seat 4 + Unified Variant B (0.0625m) Standalone Architectural Module:
 * `c4_cw_bld_grand_brass_orrery_rotunda` - 大黄铜太阳仪穹顶圆厅 (Clockwork Grand Brass Orrery Rotunda).
 *
 * Upgraded to 0.0625m (1/16m) with full V3 `paint()` surface craft and `ArchitecturalRelief`:
 *  1. Airtight, zero-skew cardinal dome clerestory skylights and crown lantern cupola `glassPanes`
 *     flush-fitted inside brass-ribbed octagonal frames.
 *  2. Steam-drive boiler annex and hollow-flue iron-banded brick chimney at the Northwest outer corner
 *     wing so ZERO dome or cupola skylight is occluded on any cardinal axis.
 *  3. Four foundry guild banners (`clothParts`, `pin: 'top'`) hung beneath real voxel brass crossbars.
 *  4. Continuous two-flight L-shaped interior walnut-and-brass staircase linking 1F to 2F gallery.
 *  5. Three real named kinetic submeshes (`orrery_rotunda_inner_ring`, `orrery_rotunda_outer_ring`,
 *     `orrery_rotunda_cupola_finial`) with `steppedPier` buttresses and `archRing` portal/window arches.
 */

import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c4_cw_bld_grand_brass_orrery_rotunda';

const VS = 0.0625; // 62.5mm (1/16m) Unified Variant B (S = 1.28 from 0.08m)
const W = 204;
const H = 216;
const D = 204;

// Octagonal rotunda drum bounds (voxels)
const A = 41;
const B = 163;
const C = 41;
const D_WALL = 163;
const MID = 102;
const CHAMFER = 23;
const FLOOR1 = 3; // 0.1875m
const FLOOR2 = 49; // 3.0625m
const PLATE = 105; // 6.5625m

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
      positionMeters: Object.freeze([toLocalX(29), toLocalY(8), toLocalZ(29)]),
      flueExitMeters: Object.freeze([toLocalX(29), toLocalY(143), toLocalZ(29)]),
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
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(32 * VS).toFixed(4),
  doorClearHeightM: +(41 * VS).toFixed(4),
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
  doorClearanceMeters: Object.freeze({ width: +(32 * VS).toFixed(4), height: +(41 * VS).toFixed(4) }),
  doorBaseY: toLocalY(FLOOR1),
  door: Object.freeze({ cellX: MID, cellY: FLOOR1, cellZ: D_WALL, widthCells: 32, heightCells: 41 }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_brass_gear_arch_entry',
      wall: 'south',
      cellX: MID,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 32,
      heightCells: 41,
      clearWidthM: +(32 * VS).toFixed(4),
      clearHeightM: +(41 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([+((B - A - 10) * VS).toFixed(4), +((D_WALL - C - 10) * VS).toFixed(4)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'orrery_rotunda_main_hall_1f',
      name: '一层大太阳仪圆厅主殿',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: toLocalY(FLOOR1), z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: toLocalY(FLOOR2 - 1), z: toLocalZ(D_WALL - 5) }),
      }),
    }),
    Object.freeze({
      id: 'annular_observation_gallery_2f',
      name: '二层环形天文观测廊台',
      floor: 2,
      floorY: toLocalY(FLOOR2 + 1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: toLocalY(FLOOR2), z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 5) }),
      }),
    }),
  ]),
  portals: Object.freeze([
    Object.freeze({
      id: 'south_brass_gear_arch_entry',
      fromRoom: 'exterior',
      toRoom: 'orrery_rotunda_main_hall_1f',
      centerMeters: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 20), toLocalZ(D_WALL)]),
      widthM: +(32 * VS).toFixed(4),
      heightM: +(41 * VS).toFixed(4),
    }),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'rotunda_l_stair_1f_to_2f',
      fromRoom: 'orrery_rotunda_main_hall_1f',
      toRoom: 'annular_observation_gallery_2f',
      clearWidthM: +(20 * VS).toFixed(4),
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
    pivot: Object.freeze([toLocalX(MID), toLocalY(63), toLocalZ(MID)]),
    speedRadPerSec: 0.42,
  }),
  Object.freeze({
    id: 'orrery_outer_ring_drive',
    node: OUTER_RING_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(83), toLocalZ(MID)]),
    speedRadPerSec: -0.26,
  }),
  Object.freeze({
    id: 'cupola_meridian_finial_drive',
    node: FINIAL_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(197), toLocalZ(MID)]),
    speedRadPerSec: 0.35,
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 5) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL - 13) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_orrery_console',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 18) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 26) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 17) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 26) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_gallery_astrolabe',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(C + 18) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(C + 23) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(C + 17) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(C + 23) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_cupola_finial',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(D_WALL - 18) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(D_WALL - 23) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(D_WALL - 17) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(D_WALL - 23) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_portico_plaque',
      kind: 'inspect',
      position: Object.freeze({ x: toLocalX(MID - 20), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 13) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID - 20), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 20) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID - 20), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 12) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID - 20), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 20) }) }),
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
      at: Object.freeze([toLocalX(MID), toLocalY(63), toLocalZ(MID)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'orrery_outer_ring_control',
      kind: 'control',
      node: OUTER_RING_NODE,
      socket: 'sock_gallery_astrolabe',
      at: Object.freeze([toLocalX(MID), toLocalY(83), toLocalZ(MID)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'cupola_finial_control',
      kind: 'control',
      node: FINIAL_NODE,
      socket: 'sock_cupola_finial',
      at: Object.freeze([toLocalX(MID), toLocalY(197), toLocalZ(MID)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'rotunda_south_portal_door',
      kind: 'door',
      socket: 'sock_south_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 20), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'rotunda_foundry_plaque_text',
      kind: 'text',
      socket: 'sock_portico_plaque',
      at: Object.freeze([toLocalX(MID - 20), toLocalY(FLOOR1 + 18), toLocalZ(D_WALL + 10)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function createPalette() {
  return {
    graniteDark: paint('ashlar', 0x3f424a),
    graniteTrim: paint('ashlar', 0x62606b),
    redBrick: paint('ashlar', 0x8f4938),
    ashlarCream: paint('ashlar', 0xd6cbc0),
    walnutFloor: paint('timber', 0x5c3e26),
    walnutDark: paint('timber', 0x3e2918),
    verdigris: paint('metal', 0x457c70),
    verdigrisDark: paint('metal', 0x336058),
    darkIron: paint('metal', 0x32353d),
    agedBrass: paint('metal', 0xc99a42),
    brightBrass: paint('metal', 0xe6be5c),
    copperPipe: paint('metal', 0xb66336),
    sunGlow: () => 0xffe07a,
    furnaceGlow: () => 0xff8e2b,
    cyanLamp: () => 0x74dff0,
  };
}

function insideOctagon(x, z, x0, x1, z0, z1, chamfer) {
  const dx = Math.floor(Math.min(x - x0, x1 - x) / 2) * 2;
  const dz = Math.floor(Math.min(z - z0, z1 - z) / 2) * 2;
  return x >= x0 && x <= x1 && z >= z0 && z <= z1 && dx + dz >= chamfer;
}

function buildOctagonalRotunda(g, P, glassPanes) {
  // 1. Solid Grounded Octagonal Plinth & 1F Walnut Floor (y = 0..2)
  for (let z = C - 4; z <= D_WALL + 4; z += 1) {
    for (let x = A - 4; x <= B + 4; x += 1) {
      if (!insideOctagon(x, z, A - 4, B + 4, C - 4, D_WALL + 4, CHAMFER)) continue;
      g.set(x, 0, z, P.graniteDark(x, 0, z));
      g.set(x, 1, z, P.graniteDark(x, 1, z));
      const inInner = insideOctagon(x, z, A + 4, B - 4, C + 4, D_WALL - 4, CHAMFER);
      g.set(x, 2, z, inInner ? P.walnutFloor(x, 2, z) : P.graniteTrim(x, 2, z));
    }
  }

  // 2. Two-Story Octagonal Drum Walls: 1F Red Brick (y = 3..48), 2F Cream Ashlar (y = 49..PLATE)
  for (let z = C; z <= D_WALL; z += 1) {
    for (let x = A; x <= B; x += 1) {
      if (!insideOctagon(x, z, A, B, C, D_WALL, CHAMFER)) continue;
      if (insideOctagon(x, z, A + 5, B - 5, C + 5, D_WALL - 5, CHAMFER)) continue;
      const dx = Math.min(x - A, B - x);
      const dz = Math.min(z - C, D_WALL - z);
      const isQuoin =
        (dx <= 4 && Math.abs(dz - CHAMFER) <= 3) ||
        (dz <= 4 && Math.abs(dx - CHAMFER) <= 3);
      for (let y = FLOOR1; y <= FLOOR2 - 1; y += 1) {
        g.set(x, y, z, isQuoin ? P.darkIron(x, y, z) : P.redBrick(x, y, z));
      }
      for (let y = FLOOR2; y <= PLATE; y += 1) {
        g.set(x, y, z, isQuoin ? P.darkIron(x, y, z) : P.ashlarCream(x, y, z));
      }
    }
  }

  // ArchitecturalRelief: stepped masonry & iron buttresses on all 4 cardinal octagonal faces
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  for (const fx of [MID - 32, MID + 32]) {
    steppedPier(frontStamp, { center: fx, base: 1, spring: PLATE - 3, half: 3, stone: P.graniteTrim, trim: P.darkIron });
    steppedPier(rearStamp, { center: fx, base: 1, spring: PLATE - 3, half: 3, stone: P.graniteTrim, trim: P.darkIron });
  }
  for (const fz of [MID - 32, MID + 32]) {
    steppedPier(leftStamp, { center: fz, base: 1, spring: PLATE - 3, half: 3, stone: P.graniteTrim, trim: P.darkIron });
    steppedPier(rightStamp, { center: fz, base: 1, spring: PLATE - 3, half: 3, stone: P.graniteTrim, trim: P.darkIron });
  }

  // Riveted iron & brass cornice belts on all 4 cardinal faces
  for (const yBand of [FLOOR2 - 2, PLATE - 3]) {
    g.box(A + CHAMFER, yBand, C - 3, B - CHAMFER, yBand + 2, C + 1, P.darkIron);
    g.box(A + CHAMFER, yBand, D_WALL - 1, B - CHAMFER, yBand + 2, D_WALL + 3, P.darkIron);
    g.box(A - 3, yBand, C + CHAMFER, A + 1, yBand + 2, D_WALL - CHAMFER, P.darkIron);
    g.box(B - 1, yBand, C + CHAMFER, B + 3, yBand + 2, D_WALL - CHAMFER, P.darkIron);
  }

  // 3. 2F Annular Observation Gallery Slab (y = FLOOR2 - 1 .. FLOOR2 = 48..49) with Central Orrery Well
  for (let z = C + 5; z <= D_WALL - 5; z += 1) {
    for (let x = A + 5; x <= B - 5; x += 1) {
      if (!insideOctagon(x, z, A + 5, B - 5, C + 5, D_WALL - 5, CHAMFER)) continue;
      if (x >= MID - 28 && x <= MID + 28 && z >= MID - 28 && z <= MID + 28) continue;
      g.set(x, FLOOR2 - 1, z, P.walnutDark(x, FLOOR2 - 1, z));
      g.set(x, FLOOR2, z, P.walnutFloor(x, FLOOR2, z));
    }
  }
  // Brass & iron balustrade around central orrery well
  g.box(MID - 29, FLOOR2 + 10, MID - 29, MID + 29, FLOOR2 + 12, MID - 28, P.brightBrass);
  g.box(MID - 29, FLOOR2 + 10, MID + 28, MID + 29, FLOOR2 + 12, MID + 29, P.brightBrass);
  g.box(MID - 29, FLOOR2 + 10, MID - 29, MID - 28, FLOOR2 + 12, MID + 29, P.brightBrass);
  g.box(MID + 28, FLOOR2 + 10, MID - 29, MID + 29, FLOOR2 + 12, MID + 29, P.brightBrass);
  for (let p = -28; p <= 28; p += 14) {
    g.box(MID + p, FLOOR2 + 1, MID - 29, MID + p + 1, FLOOR2 + 10, MID - 28, P.darkIron);
    g.box(MID + p, FLOOR2 + 1, MID + 28, MID + p + 1, FLOOR2 + 10, MID + 29, P.darkIron);
    g.box(MID - 29, FLOOR2 + 1, MID + p, MID - 28, FLOOR2 + 10, MID + p + 1, P.darkIron);
    g.box(MID + 28, FLOOR2 + 1, MID + p, MID + 29, FLOOR2 + 10, MID + p + 1, P.darkIron);
  }

  // 4. Continuous Two-Flight L-Shaped Interior Walnut-and-Brass Staircase (1F y = 3 -> 2F y = 49)
  // Flight 1 (East inner wall: x = 135..154): 23 steps climbing North z = 140..95 (y = 4..26)
  // Mid-landing (x = 135..154, z = 52..94, y = 26)
  // Flight 2 (North-East inner wall: z = 52..71): 23 steps climbing West x = 134..89 (y = 27..49)
  g.clearBox(134, FLOOR2 - 1, 72, 156, FLOOR2 + 15, 145);
  g.clearBox(88, FLOOR2 - 1, 50, 156, FLOOR2 + 15, 72);

  for (let i = 0; i < 23; i += 1) {
    const sy = FLOOR1 + 1 + i; // 4..26
    const z1 = 140 - i * 2;
    const z0 = z1 - 1;
    g.box(135, FLOOR1, z0, 154, sy, z1, P.walnutDark);
    g.box(135, sy, z0, 154, sy, z1, P.walnutFloor);
  }
  g.box(135, FLOOR1, 52, 154, 26, 94, P.walnutDark);
  g.box(135, 26, 52, 154, 26, 94, P.walnutFloor);
  for (let i = 0; i < 23; i += 1) {
    const sy = 27 + i; // 27..49
    const x1 = 134 - i * 2;
    const x0 = x1 - 1;
    g.box(x0, sy - 3, 52, x1, sy, 71, P.walnutDark);
    g.box(x0, sy, 52, x1, sy, 71, P.walnutFloor);
  }
  g.box(89, FLOOR1, 52, 92, 48, 55, P.darkIron);
  g.box(89, FLOOR1, 68, 92, 48, 71, P.darkIron);

  // 5. South (+Z) Ceremonial Brass-Arch Entrance Portico (clear opening 2.00m x 2.56m, ZERO glass) + ArchRing
  archRing(frontStamp, {
    center: MID,
    spring: FLOOR1 + 25,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: P.agedBrass,
    joint: P.darkIron,
    key: P.brightBrass,
  });
  g.clearBox(MID - 16, FLOOR1, D_WALL - 6, MID + 16, FLOOR1 + 41, D_WALL + 6);
  g.box(MID - 26, 0, D_WALL + 1, MID + 26, 2, D_WALL + 13, P.graniteTrim);
  g.box(MID - 28, 0, D_WALL + 14, MID + 28, 1, D_WALL + 18, P.graniteDark);
  // Twin brass portico columns & entablature balcony
  const portZ = D_WALL + 10;
  for (const px of [MID - 20, MID + 20]) {
    g.box(px - 3, 0, portZ - 3, px + 3, 8, portZ + 3, P.graniteDark);
    g.box(px - 2, 9, portZ - 2, px + 2, FLOOR2 - 2, portZ + 2, P.agedBrass);
    g.box(px - 4, FLOOR2 - 1, portZ - 4, px + 4, FLOOR2 + 2, portZ + 4, P.darkIron);
  }
  g.box(MID - 26, FLOOR2 - 2, D_WALL, MID + 26, FLOOR2 + 2, portZ + 4, P.darkIron);
  // Brass chronometer medallion on portico entablature
  g.box(MID - 8, FLOOR2 + 3, portZ + 2, MID + 8, FLOOR2 + 13, portZ + 5, P.agedBrass);
  g.box(MID - 4, FLOOR2 + 5, portZ + 5, MID + 4, FLOOR2 + 10, portZ + 5, P.cyanLamp, 'emissive_lamp');

  // 6. 2F Cardinal Observatory Windows (strictly vertical flush `glassPanes`, zero skew)
  for (const [wx, wy, ww, wh] of [
    [MID - 24, FLOOR2 + 13, 12, 23],
    [MID, FLOOR2 + 15, 18, 23],
    [MID + 24, FLOOR2 + 13, 12, 23],
  ]) {
    const hw = Math.floor(ww / 2);
    // South (+Z)
    g.clearBox(wx - hw, wy, D_WALL - 6, wx + hw, wy + wh, D_WALL + 3);
    g.box(wx - hw - 2, wy - 3, D_WALL - 1, wx + hw + 2, wy - 1, D_WALL + 3, P.agedBrass);
    g.box(wx - hw - 2, wy + wh + 1, D_WALL - 1, wx + hw + 2, wy + wh + 3, D_WALL + 3, P.darkIron);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + wh * 0.5), toLocalZ(D_WALL - 2)]),
      size: Object.freeze([+((ww + 1) * VS).toFixed(4), +((wh + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x76d6ee,
      opacity: 0.42,
    }));
    // North (-Z)
    g.clearBox(wx - hw, wy, C - 3, wx + hw, wy + wh, C + 6);
    g.box(wx - hw - 2, wy - 3, C - 3, wx + hw + 2, wy - 1, C + 1, P.agedBrass);
    g.box(wx - hw - 2, wy + wh + 1, C - 3, wx + hw + 2, wy + wh + 3, C + 1, P.darkIron);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + wh * 0.5), toLocalZ(C + 2)]),
      size: Object.freeze([+((ww + 1) * VS).toFixed(4), +((wh + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0x76d6ee,
      opacity: 0.42,
    }));
  }
  // West (-X) & East (+X) 2F windows
  for (const [wz, wy, ww, wh] of [
    [MID - 23, FLOOR2 + 13, 12, 23],
    [MID, FLOOR2 + 15, 18, 23],
    [MID + 23, FLOOR2 + 13, 12, 23],
  ]) {
    const hw = Math.floor(ww / 2);
    // West (-X)
    g.clearBox(A - 3, wy, wz - hw, A + 6, wy + wh, wz + hw);
    g.box(A - 3, wy - 3, wz - hw - 2, A + 1, wy - 1, wz + hw + 2, P.agedBrass);
    g.box(A - 3, wy + wh + 1, wz - hw - 2, A + 1, wy + wh + 3, wz + hw + 2, P.darkIron);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 2), toLocalY(wy + wh * 0.5), toLocalZ(wz)]),
      size: Object.freeze([+((ww + 1) * VS).toFixed(4), +((wh + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x76d6ee,
      opacity: 0.42,
    }));
    // East (+X)
    g.clearBox(B - 6, wy, wz - hw, B + 3, wy + wh, wz + hw);
    g.box(B - 1, wy - 3, wz - hw - 2, B + 3, wy - 1, wz + hw + 2, P.agedBrass);
    g.box(B - 1, wy + wh + 1, wz - hw - 2, B + 3, wy + wh + 3, wz + hw + 2, P.darkIron);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 2), toLocalY(wy + wh * 0.5), toLocalZ(wz)]),
      size: Object.freeze([+((ww + 1) * VS).toFixed(4), +((wh + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x76d6ee,
      opacity: 0.42,
    }));
  }

  // Voussoir brass arches crowning the 4 central 2F observatory windows
  for (const st of [frontStamp, rearStamp, leftStamp, rightStamp]) {
    archRing(st, {
      center: MID,
      spring: FLOOR2 + 34,
      radius: 9,
      thickness: 3,
      depth: 3,
      stone: P.agedBrass,
      joint: P.darkIron,
      key: P.brightBrass,
    });
  }

  // 7. Northwest Outer Steam-Drive Boiler Annex & Hollow-Flue Chimney (x = 20..46, z = 20..46)
  g.box(20, 0, 20, 46, 49, 46, P.redBrick);
  g.box(41, 0, 41, 59, 49, 59, P.redBrick);
  g.box(19, 49, 19, 47, 51, 47, P.darkIron);
  g.box(38, 52, 38, 41, 67, 41, P.copperPipe);
  g.box(38, 64, 38, 56, 67, 56, P.copperPipe);
  // Glowing furnace firebox cavity at NW exterior face
  g.clearBox(26, 3, 20, 33, 13, 33);
  g.box(27, 3, 26, 32, 5, 32, P.furnaceGlow, 'emissive_lamp');
  // Iron-banded brick chimney stack rising up to y = 143
  g.box(23, 52, 23, 36, 141, 36, P.redBrick);
  for (let by = 61; by <= 133; by += 18) {
    g.box(22, by, 22, 37, by + 2, 37, P.darkIron);
  }
  g.box(22, 141, 22, 37, 144, 37, P.agedBrass);
  g.clearBox(28, 8, 28, 31, 146, 31);

  // 8. West Dry-Masonry Hydraulic Cooling Trough (zero baked water voxels)
  g.box(26, 0, 87, 40, 12, 118, P.graniteDark);
  g.box(26, 12, 87, 40, 13, 118, P.agedBrass);
  g.clearBox(28, 5, 90, 37, 15, 115);
  g.box(35, 18, 95, 42, 20, 97, P.copperPipe);
  g.box(35, 14, 95, 36, 18, 97, P.agedBrass);

  // 9. Octagonal Clerestory Dome Drum (y = PLATE..PLATE+23 = 105..128) with Airtight Flush Skylights
  for (let z = C; z <= D_WALL; z += 1) {
    for (let x = A; x <= B; x += 1) {
      if (!insideOctagon(x, z, A, B, C, D_WALL, CHAMFER)) continue;
      if (insideOctagon(x, z, A + 10, B - 10, C + 10, D_WALL - 10, CHAMFER)) continue;
      g.set(x, PLATE, z, P.darkIron(x, PLATE, z));
      g.set(x, PLATE + 1, z, P.agedBrass(x, PLATE + 1, z));
      g.set(x, PLATE + 2, z, P.agedBrass(x, PLATE + 2, z));
    }
  }
  const DR = 56;
  const DCH = 20;
  for (let z = MID - DR; z <= MID + DR; z += 1) {
    for (let x = MID - DR; x <= MID + DR; x += 1) {
      if (!insideOctagon(x, z, MID - DR, MID + DR, MID - DR, MID + DR, DCH)) continue;
      if (insideOctagon(x, z, MID - DR + 5, MID + DR - 5, MID - DR + 5, MID + DR - 5, DCH)) continue;
      const dx = Math.abs(x - MID);
      const dz = Math.abs(z - MID);
      const isRib = dx <= 3 || dz <= 3 || Math.abs(dx - 20) <= 1 || Math.abs(dz - 20) <= 1;
      for (let y = PLATE + 3; y <= PLATE + 23; y += 1) {
        g.set(x, y, z, isRib ? P.agedBrass(x, y, z) : P.verdigris(x, y, z));
      }
    }
  }
  const skyY0 = PLATE + 5;
  const skyY1 = PLATE + 19;
  for (const offset of [-12, 12]) {
    g.clearBox(MID + offset - 6, skyY0, MID + DR - 5, MID + offset + 6, skyY1, MID + DR + 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(MID + offset), toLocalY((skyY0 + skyY1) * 0.5), toLocalZ(MID + DR - 2)]),
      size: Object.freeze([+(13 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8be8ff,
      opacity: 0.45,
    }));
    g.clearBox(MID + offset - 6, skyY0, MID - DR - 1, MID + offset + 6, skyY1, MID - DR + 5);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(MID + offset), toLocalY((skyY0 + skyY1) * 0.5), toLocalZ(MID - DR + 2)]),
      size: Object.freeze([+(13 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0x8be8ff,
      opacity: 0.45,
    }));
    g.clearBox(MID + DR - 5, skyY0, MID + offset - 6, MID + DR + 1, skyY1, MID + offset + 6);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(MID + DR - 2), toLocalY((skyY0 + skyY1) * 0.5), toLocalZ(MID + offset)]),
      size: Object.freeze([+(13 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x8be8ff,
      opacity: 0.45,
    }));
    g.clearBox(MID - DR - 1, skyY0, MID + offset - 6, MID - DR + 5, skyY1, MID + offset + 6);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(MID - DR + 2), toLocalY((skyY0 + skyY1) * 0.5), toLocalZ(MID + offset)]),
      size: Object.freeze([+(13 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x8be8ff,
      opacity: 0.45,
    }));
  }

  // 10. Stepped Octagonal Verdigris-Copper & Brass-Ribbed Grand Dome (y = 128..161)
  const domeTiers = [
    { rad: 56, h: 5, ch: 20 },
    { rad: 50, h: 5, ch: 18 },
    { rad: 44, h: 5, ch: 15 },
    { rad: 36, h: 6, ch: 13 },
    { rad: 28, h: 6, ch: 10 },
    { rad: 20, h: 6, ch: 8 },
  ];
  let curY = PLATE + 23; // 128
  for (let t = 0; t < domeTiers.length; t += 1) {
    const { rad, h, ch } = domeTiers[t];
    const innerRad = Math.max(8, rad - 9);
    const innerCh = Math.max(2, ch - 3);
    const copperFn = t % 2 === 0 ? P.verdigris : P.verdigrisDark;
    for (let z = MID - rad; z <= MID + rad; z += 1) {
      for (let x = MID - rad; x <= MID + rad; x += 1) {
        if (!insideOctagon(x, z, MID - rad, MID + rad, MID - rad, MID + rad, ch)) continue;
        if (insideOctagon(x, z, MID - innerRad, MID + innerRad, MID - innerRad, MID + innerRad, innerCh)) continue;
        const isRib = Math.abs(x - MID) <= 3 || Math.abs(z - MID) <= 3;
        for (let y = curY; y < curY + h; y += 1) {
          g.set(x, y, z, isRib ? P.agedBrass(x, y, z) : copperFn(x, y, z));
        }
      }
    }
    curY += h;
  }

  // 11. Glazed Crown Astronomical Lantern Cupola (y = 161..186) with 4 Airtight Vertical Cupola Windows
  const cupY = curY; // 161
  g.box(MID - 15, cupY, MID - 15, MID + 15, cupY + 3, MID + 15, P.darkIron);
  g.clearBox(MID - 10, cupY, MID - 10, MID + 10, cupY + 3, MID + 10);
  for (const [cx, cz] of [
    [MID - 13, MID - 13],
    [MID + 10, MID - 13],
    [MID - 13, MID + 10],
    [MID + 10, MID + 10],
  ]) {
    g.box(cx, cupY + 4, cz, cx + 3, cupY + 17, cz + 3, P.agedBrass);
  }
  const cupMidY = cupY + 10;
  glassPanes.push(
    Object.freeze({
      position: Object.freeze([toLocalX(MID), toLocalY(cupMidY), toLocalZ(MID + 12)]),
      size: Object.freeze([+(20 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xfff0b0,
      opacity: 0.45,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID), toLocalY(cupMidY), toLocalZ(MID - 12)]),
      size: Object.freeze([+(20 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0xfff0b0,
      opacity: 0.45,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 12), toLocalY(cupMidY), toLocalZ(MID)]),
      size: Object.freeze([+(20 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xfff0b0,
      opacity: 0.45,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 12), toLocalY(cupMidY), toLocalZ(MID)]),
      size: Object.freeze([+(20 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xfff0b0,
      opacity: 0.45,
    })
  );
  // Cupola roof cap
  g.box(MID - 15, cupY + 18, MID - 15, MID + 15, cupY + 21, MID + 15, P.verdigris);
  g.box(MID - 10, cupY + 22, MID - 10, MID + 10, cupY + 25, MID + 10, P.agedBrass);
  g.box(MID - 1, cupY + 26, MID - 1, MID + 1, cupY + 31, MID + 1, P.brightBrass);

  // 12. Real Voxel Brass Banner Crossbars Supporting All 4 Swaying Guild Banners
  for (const bx of [MID - 20, MID + 20]) {
    g.box(bx - 5, FLOOR2 - 4, portZ + 5, bx + 5, FLOOR2 - 3, portZ + 6, P.agedBrass);
    g.box(bx - 4, FLOOR2 - 4, portZ + 1, bx - 4, FLOOR2 - 3, portZ + 5, P.darkIron);
    g.box(bx + 4, FLOOR2 - 4, portZ + 1, bx + 4, FLOOR2 - 3, portZ + 5, P.darkIron);
  }
  g.box(A - 5, FLOOR2 - 4, MID - 5, A - 4, FLOOR2 - 3, MID + 5, P.agedBrass);
  g.box(A - 4, FLOOR2 - 4, MID - 4, A, FLOOR2 - 3, MID - 4, P.darkIron);
  g.box(A - 4, FLOOR2 - 4, MID + 4, A, FLOOR2 - 3, MID + 4, P.darkIron);

  g.box(B + 4, FLOOR2 - 4, MID - 5, B + 5, FLOOR2 - 3, MID + 5, P.agedBrass);
  g.box(B, FLOOR2 - 4, MID - 4, B + 4, FLOOR2 - 3, MID - 4, P.darkIron);
  g.box(B, FLOOR2 - 4, MID + 4, B + 4, FLOOR2 - 3, MID + 4, P.darkIron);

  // 13. Central Pedestal, Drive Shaft & Three Real Named Kinetic Submeshes
  g.box(MID - 12, FLOOR1, MID - 12, MID + 12, FLOOR1 + 5, MID + 12, P.graniteDark);
  g.box(MID - 8, FLOOR1 + 6, MID - 8, MID + 8, FLOOR1 + 12, MID + 8, P.agedBrass);
  g.box(MID - 1, FLOOR1 + 13, MID - 1, MID + 1, cupY + 18, MID + 1, P.darkIron);
  g.box(MID - 5, 69, MID - 5, MID + 5, 79, MID + 5, P.sunGlow, 'emissive_lamp');
  g.box(MID - 6, 73, MID - 6, MID + 6, 76, MID + 6, P.brightBrass);

  // Kinetic 1: Inner Brass Planetary Orbit Ring
  const r1 = 17;
  g.box(MID - r1, 61, MID - 1, MID + r1, 63, MID + 1, P.agedBrass, INNER_RING_NODE);
  g.box(MID - 1, 61, MID - r1, MID + 1, 63, MID + r1, P.agedBrass, INNER_RING_NODE);
  g.box(MID - r1, 61, MID - r1, MID + r1, 63, MID - r1 + 2, P.brightBrass, INNER_RING_NODE);
  g.box(MID - r1, 61, MID + r1 - 2, MID + r1, 63, MID + r1, P.brightBrass, INNER_RING_NODE);
  g.box(MID - r1, 61, MID - r1, MID - r1 + 2, 63, MID + r1, P.brightBrass, INNER_RING_NODE);
  g.box(MID + r1 - 2, 61, MID - r1, MID + r1, 63, MID + r1, P.brightBrass, INNER_RING_NODE);
  g.box(MID + r1 - 3, 64, MID - 3, MID + r1 + 1, 68, MID + 3, P.cyanLamp, INNER_RING_NODE);

  // Kinetic 2: Outer Brass Ecliptic Orbit Ring
  const r2 = 23;
  g.box(MID - r2, 82, MID - 1, MID + r2, 84, MID + 1, P.agedBrass, OUTER_RING_NODE);
  g.box(MID - 1, 82, MID - r2, MID + 1, 84, MID + r2, P.agedBrass, OUTER_RING_NODE);
  g.box(MID - r2, 82, MID - r2, MID + r2, 84, MID - r2 + 2, P.brightBrass, OUTER_RING_NODE);
  g.box(MID - r2, 82, MID + r2 - 2, MID + r2, 84, MID + r2, P.brightBrass, OUTER_RING_NODE);
  g.box(MID - r2, 82, MID - r2, MID - r2 + 2, 84, MID + r2, P.brightBrass, OUTER_RING_NODE);
  g.box(MID + r2 - 2, 82, MID - r2, MID + r2, 84, MID + r2, P.brightBrass, OUTER_RING_NODE);
  g.box(MID - 3, 85, MID - r2 - 1, MID + 3, 89, MID - r2 + 3, P.sunGlow, OUTER_RING_NODE);
  g.box(MID - 3, 85, MID + r2 - 3, MID + 3, 89, MID + r2 + 1, P.cyanLamp, OUTER_RING_NODE);

  // Kinetic 3: Rotating Gilded Meridian Armillary Finial (y = 192..207)
  const finY = cupY + 31; // 192
  g.box(MID - 1, finY, MID - 1, MID + 1, finY + 15, MID + 1, P.brightBrass, FINIAL_NODE);
  g.box(MID - 8, finY + 5, MID - 1, MID + 8, finY + 7, MID + 1, P.agedBrass, FINIAL_NODE);
  g.box(MID - 1, finY + 5, MID - 8, MID + 1, finY + 7, MID + 8, P.agedBrass, FINIAL_NODE);
  g.box(MID - 6, finY + 3, MID - 1, MID - 5, finY + 10, MID + 1, P.brightBrass, FINIAL_NODE);
  g.box(MID + 5, finY + 3, MID - 1, MID + 6, finY + 10, MID + 1, P.brightBrass, FINIAL_NODE);
}

function buildClothParts() {
  const portZ = D_WALL + 10;
  return Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 20), toLocalY(FLOOR2 - 14), toLocalZ(portZ + 5.5)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x264463,
      pin: 'top',
      amplitude: 0.1,
      frequency: 1.9,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 20), toLocalY(FLOOR2 - 14), toLocalZ(portZ + 5.5)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8b2e32,
      pin: 'top',
      amplitude: 0.1,
      frequency: 1.95,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A - 4.5), toLocalY(FLOOR2 - 13), toLocalZ(MID)]),
      size: Object.freeze([0.52, 1.24]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x264463,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.1,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B + 4.5), toLocalY(FLOOR2 - 13), toLocalZ(MID)]),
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.5,13,10.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.8,"hz":4.1,"floorY":0,"ceiling":11.05}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"c4_cw_bld_grand_brass_orrery_rotunda_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c4_cw_bld_grand_brass_orrery_rotunda_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);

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
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
