/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/p3b_c10_frm_timber_water_windmill.js
 * Phase 3 Wave P3B08 Seat 4 Standalone Architectural Module:
 * `c10_frm_timber_water_windmill` - 木翼提水风车 (Timber Sail Irrigation Windmill).
 *
 * Reworked rural dual-drive timber-and-fieldstone irrigation windmill:
 *  1. Two unobstructed true-carved doorways (South main mill portal & North grain-loading portal,
 *     zero glass in passage) plus a continuous two-flight L-shaped interior oak staircase
 *     (0.08m rise / 0.16m tread, 1.28m clear width) linking 1F pump hall to 2F wind-gear loft.
 *  2. Three real named movable submeshes bound via `handle.object3D.getObjectByName`:
 *     `windmill_sail_rotor` (four-blade lattice sail rotor on South turret windshaft),
 *     `windmill_lifting_waterwheel` (spoked oak waterwheel on West axle), and
 *     `windmill_cap_weathervane` (forged-iron wind-vane atop shingled dome).
 *  3. Four swaying cloth banners/streamers (`clothParts`, `pin: 'top'|'left'`, active wind-sway)
 *     hung from real timber crossbars and catwalk poles; 3D `waterLayout` v2 metadata for the
 *     dry-carved West fieldstone irrigation cistern and wooden aqueduct flume.
 *  4. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *     `furnishingMeta`, `kineticParts`) passing `readAtomicSpec(entry)` without calling `build()`.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_frm_timber_water_windmill';

const VS = 0.08;
const W = 160;
const H = 176;
const D = 148;

const A = 48;
const B = 120;
const C = 36;
const D_WALL = 108;
const MID_X = 84;
const MID_Z = 72;

const FLOOR1 = 2; // 0.16m
const FLOOR2 = 40; // 3.20m
const PLATE = 80; // 6.40m
const HUB_Y = 112;
const HUB_Z = D_WALL + 4;

const SAIL_NODE = 'windmill_sail_rotor';
const WHEEL_NODE = 'windmill_lifting_waterwheel';
const VANE_NODE = 'windmill_cap_weathervane';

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
  mid: MID_X,
  grade: 0,
  floor1Top: FLOOR1,
  floor2Top: FLOOR2 + 1,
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
      id: 'west_irrigation_cistern_basin',
      kind: 'irrigation_cistern',
      dryCarved: true,
      floorY: toLocalY(4),
      rimY: toLocalY(14),
      waterLevelY: toLocalY(11),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(18), y: toLocalY(4), z: toLocalZ(50) }),
        max: Object.freeze({ x: toLocalX(42), y: toLocalY(14), z: toLocalZ(94) }),
      }),
    }),
  ]),
  channels: Object.freeze([
    Object.freeze({
      id: 'south_wooden_aqueduct_flume',
      kind: 'aqueduct_flume',
      dryCarved: true,
      floorY: toLocalY(15),
      rimY: toLocalY(20),
      waterLevelY: toLocalY(18),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(22), y: toLocalY(15), z: toLocalZ(94) }),
        max: Object.freeze({ x: toLocalX(32), y: toLocalY(20), z: toLocalZ(126) }),
      }),
    }),
  ]),
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'east_watchman_stone_stove',
      roomId: 'mill_ground_pump_hall_1f',
      positionMeters: Object.freeze([toLocalX(126), toLocalY(6), toLocalZ(MID_Z)]),
      flueExitMeters: Object.freeze([toLocalX(126), toLocalY(116), toLocalZ(MID_Z)]),
      throughFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '木翼提水风车',
  nameEn: 'Timber Sail Irrigation Windmill',
  lore: '干砌毛石台基托起双层半木灰泥磨坊与八角木瓦风车顶塔，四叶帆布木格风翼与西侧辐条橡木水车双轮联动提水，经架空木渡槽日夜灌溉田畦。',
  category: 'building',
  domain: 'buildings_rural',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'irrigation_windmill',
  massingTopology: 'timber_tower_windmill',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(23 * VS).toFixed(4),
  doorClearHeightM: +(30 * VS).toFixed(4),
  waterLayout: WATER_LAYOUT_V2,
  facilities: FACILITIES,
  tags: Object.freeze([
    'farmlands_pastures_and_fences',
    'building',
    'windmill',
    'waterwheel',
    'half_timber',
    'irrigation',
    'p3b',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - FLOOR1 + 1) * VS).toFixed(4),
    +((PLATE - FLOOR2) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(23 * VS).toFixed(4),
    height: +(30 * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(FLOOR1),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 23,
    heightCells: 30,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_mill_main_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 23,
      heightCells: 30,
      clearWidthM: +(23 * VS).toFixed(4),
      clearHeightM: +(30 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_grain_loading_portal',
      wall: 'north',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: C,
      widthCells: 19,
      heightCells: 28,
      clearWidthM: +(19 * VS).toFixed(4),
      clearHeightM: +(28 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(4),
    +((D_WALL - C - 8) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'mill_ground_pump_hall_1f',
      name: '一层提水齿轴与磨盘大厅',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: toLocalY(FLOOR1), z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(FLOOR2 - 1), z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'mill_upper_gear_loft_2f',
      name: '二层风轴齿轮与储粮阁楼',
      floor: 2,
      floorY: toLocalY(FLOOR2 + 1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: toLocalY(FLOOR2 + 1), z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 4) }),
      }),
    }),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'mill_l_oak_stair_1f_to_2f',
      fromRoom: 'mill_ground_pump_hall_1f',
      toRoom: 'mill_upper_gear_loft_2f',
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
    id: 'windmill_four_blade_rotor',
    node: SAIL_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(HUB_Y), toLocalZ(HUB_Z)]),
    speedRadPerSec: 0.45,
  }),
  Object.freeze({
    id: 'west_lifting_waterwheel_drive',
    node: WHEEL_NODE,
    kind: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(42), toLocalY(32), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.62,
  }),
  Object.freeze({
    id: 'turret_cap_weathervane_spin',
    node: VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(134), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.35,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'irrigation_windmill',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_mill_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 4) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_sail_brake_lever',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X - 10), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 14) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 10), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 10), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 13) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 10), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 18) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_waterwheel_sluice_valve',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(A + 10), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(A + 16), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(A + 9), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(A + 16), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_millstone_workbench',
      kind: 'workbench',
      position: Object.freeze({ x: toLocalX(MID_X - 14), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z + 10) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 14), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z + 16) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 14), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z + 9) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 14), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z + 16) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_turret_vane_gauge',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z + 12) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z + 11) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z + 18) }) }),
      facingDeg: 180,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'windmill_sail_brake_control',
      kind: 'control',
      node: SAIL_NODE,
      socket: 'sock_sail_brake_lever',
      at: Object.freeze([toLocalX(MID_X), toLocalY(HUB_Y), toLocalZ(HUB_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'windmill_waterwheel_sluice_control',
      kind: 'control',
      node: WHEEL_NODE,
      socket: 'sock_waterwheel_sluice_valve',
      at: Object.freeze([toLocalX(42), toLocalY(32), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'windmill_weathervane_control',
      kind: 'control',
      node: VANE_NODE,
      socket: 'sock_turret_vane_gauge',
      at: Object.freeze([toLocalX(MID_X), toLocalY(134), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'windmill_south_portal_door',
      kind: 'door',
      socket: 'sock_south_mill_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 15), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'windmill_grain_mill_workbench',
      kind: 'station',
      domain: 'milling',
      socket: 'sock_millstone_workbench',
      at: Object.freeze([toLocalX(MID_X - 14), toLocalY(FLOOR1 + 8), toLocalZ(MID_Z + 10)]),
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
    stoneDark: makeStone(0x5e5a52, 0x6c675e),
    stoneMid: makeStone(0x757067, 0x847e74),
    plaster: makeStone(0xded2ba, 0xd5c6aa),
    timberDark: makeSolid(0x583820),
    timberMid: makeSolid(0x734b2c),
    oakPlank: makeSolid(0x8c603a),
    oakLight: makeSolid(0xa47449),
    shutterGreen: makeSolid(0x385c48),
    shingleGold: makeStone(0xb68238, 0x9f702d),
    sailCream: makeSolid(0xf2ead9),
    sailShade: makeSolid(0xd8ccb4),
    iron: makeSolid(0x2b2f36),
    brass: makeSolid(0xc99c42),
    lanternGlow: makeSolid(0xffcc5c),
    emberGlow: makeSolid(0xff7a2b),
  };
}

function insideOctagon(x, z, cx, cz, rad, chamfer) {
  const dx = Math.floor(Math.min(x - (cx - rad), cx + rad - x) / 2) * 2;
  const dz = Math.floor(Math.min(z - (cz - rad), cz + rad - z) / 2) * 2;
  return x >= cx - rad && x <= cx + rad && z >= cz - rad && z <= cz + rad && dx + dz >= chamfer;
}

function buildWindmill(g, P, glassPanes) {
  // 1. Grounded Fieldstone Plinth & 1F Oak Millhouse Floor (y = 0..1)
  g.box(A - 2, 0, C - 2, B + 2, 1, D_WALL + 2, P.stoneDark(MID_X, 0, MID_Z));
  g.box(A + 4, 1, C + 4, B - 4, 1, D_WALL - 4, P.oakPlank(MID_X, 1, MID_Z));

  // 2. Two-Story Half-Timber & Warm Plaster Millhouse Shell (x = A..B, z = C..D_WALL)
  // Lower fieldstone wainscot (y = 2..14) + 1F plaster walls (y = 15..39)
  g.box(A, 2, C, B, 14, D_WALL, P.stoneMid(MID_X, 8, MID_Z));
  g.box(A, 15, C, B, FLOOR2 - 1, D_WALL, P.plaster(MID_X, 26, MID_Z));
  // Cantilevered 2F jetty (1-cell overhang) + 2F plaster walls (y = 40..PLATE)
  g.box(A - 1, FLOOR2, C - 1, B + 1, FLOOR2 + 1, D_WALL + 1, P.timberDark(MID_X, FLOOR2, MID_Z));
  g.box(A - 1, FLOOR2 + 2, C - 1, B + 1, PLATE, D_WALL + 1, P.plaster(MID_X, 60, MID_Z));
  // Hollow 1F & 2F interior cavities
  g.clearBox(A + 4, FLOOR1, C + 4, B - 4, FLOOR2 - 2, D_WALL - 4);
  g.clearBox(A + 3, FLOOR2 + 1, C + 3, B - 3, PLATE - 1, D_WALL - 3);
  // 2F oak floorboard slab (y = FLOOR2 - 1 .. FLOOR2)
  g.box(A + 3, FLOOR2 - 1, C + 3, B - 3, FLOOR2, D_WALL - 3, P.oakPlank(MID_X, FLOOR2, MID_Z));

  // Exposed dark-oak half-timber corner posts, belt rails & cross-studs on all 4 walls
  for (const px of [A, A + 24, B - 24, B]) {
    g.box(px - 1, 2, C - 1, px + 1, PLATE, C + 1, P.timberDark(px, 40, C));
    g.box(px - 1, 2, D_WALL - 1, px + 1, PLATE, D_WALL + 1, P.timberDark(px, 40, D_WALL));
  }
  for (const pz of [C, C + 24, D_WALL - 24, D_WALL]) {
    g.box(A - 1, 2, pz - 1, A + 1, PLATE, pz + 1, P.timberDark(A, 40, pz));
    g.box(B - 1, 2, pz - 1, B + 1, PLATE, pz + 1, P.timberDark(B, 40, pz));
  }
  for (const by of [14, FLOOR2, 60, PLATE - 1]) {
    g.box(A - 2, by, C - 2, B + 2, by + 1, C + 1, P.timberDark(MID_X, by, C));
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 1, D_WALL + 2, P.timberDark(MID_X, by, D_WALL));
    g.box(A - 2, by, C - 2, A + 1, by + 1, D_WALL + 2, P.timberDark(A, by, MID_Z));
    g.box(B - 1, by, C - 2, B + 2, by + 1, D_WALL + 2, P.timberDark(B, by, MID_Z));
  }

  // 3. Two True-Carved Unobstructed Doorways (South Main & North Grain-Loading, ZERO glass in passage)
  // South main portal (x = 73..95, y = 2..31, 1.84m x 2.40m)
  g.clearBox(MID_X - 11, FLOOR1, D_WALL - 5, MID_X + 11, FLOOR1 + 30, D_WALL + 3);
  g.box(MID_X - 15, 0, D_WALL + 1, MID_X + 15, 1, D_WALL + 9, P.stoneDark(MID_X, 1, D_WALL + 5));
  g.box(MID_X - 17, 0, D_WALL + 10, MID_X + 17, 0, D_WALL + 13, P.stoneMid(MID_X, 0, D_WALL + 11));
  // South timber porch canopy & flanking posts (y = 32..38, clear above doorway!)
  for (const px of [MID_X - 14, MID_X + 14]) {
    g.box(px - 1, 0, D_WALL + 6, px + 1, 33, D_WALL + 8, P.timberDark(px, 16, D_WALL + 7));
  }
  g.box(MID_X - 16, 33, D_WALL + 1, MID_X + 16, 35, D_WALL + 9, P.timberMid(MID_X, 34, D_WALL + 5));
  g.box(MID_X - 17, 36, D_WALL + 1, MID_X + 17, 38, D_WALL + 10, P.shingleGold(MID_X, 37, D_WALL + 5));
  // Porch lantern
  g.box(MID_X - 14, 24, D_WALL + 9, MID_X - 13, 27, D_WALL + 10, P.lanternGlow(MID_X - 14, 25, D_WALL + 9), 'emissive_lamp');
  g.box(MID_X + 13, 24, D_WALL + 9, MID_X + 14, 27, D_WALL + 10, P.lanternGlow(MID_X + 14, 25, D_WALL + 9), 'emissive_lamp');

  // North grain-loading portal (x = 75..93, y = 2..29, 1.52m x 2.24m)
  g.clearBox(MID_X - 9, FLOOR1, C - 3, MID_X + 9, FLOOR1 + 28, C + 5);
  g.box(MID_X - 13, 0, C - 8, MID_X + 13, 1, C - 1, P.stoneDark(MID_X, 1, C - 4));
  // 2F North grain hoist beam
  g.box(MID_X - 1, PLATE - 6, C - 12, MID_X + 1, PLATE - 4, C + 2, P.timberDark(MID_X, PLATE - 5, C - 5));

  // 4. Continuous Two-Flight L-Shaped Interior Oak Staircase (1F y = 2 -> 2F y = 40)
  // Carve generous stairwell opening in 2F slab along East & North-East side
  g.clearBox(99, FLOOR2 - 1, 41, 116, FLOOR2 + 12, 96);
  g.clearBox(58, FLOOR2 - 1, 41, 116, FLOOR2 + 12, 57);
  // Flight 1 (East wall: x = 99..115, 16 cells = 1.28m wide): 18 steps climbing North from z = 94..59 (y = 3..20)
  for (let i = 0; i < 18; i += 1) {
    const sy = FLOOR1 + 1 + i; // 3..20
    const z1 = 94 - i * 2;
    const z0 = z1 - 1;
    g.box(99, FLOOR1, z0, 115, sy, z1, P.timberMid(107, sy, z0));
    g.box(99, sy, z0, 115, sy, z1, P.oakLight(107, sy, z0));
  }
  // Mid-landing (x = 99..115, z = 41..58, y = 20)
  g.box(99, FLOOR1, 41, 115, 20, 58, P.timberMid(107, 18, 50));
  g.box(99, 20, 41, 115, 20, 58, P.oakLight(107, 20, 50));
  // Flight 2 (North-East wall: z = 41..56, 16 cells = 1.28m wide): 20 steps climbing West from x = 98..59 (y = 21..40)
  for (let i = 0; i < 20; i += 1) {
    const sy = 21 + i; // 21..40
    const x1 = 98 - i * 2;
    const x0 = x1 - 1;
    g.box(x0, sy - 2, 41, x1, sy, 56, P.timberMid(x0, sy, 48));
    g.box(x0, sy, 41, x1, sy, 56, P.oakLight(x0, sy, 48));
  }
  // Support posts under Flight 2 outer end
  g.box(59, FLOOR1, 41, 61, 39, 43, P.timberDark(60, 20, 42));
  g.box(59, FLOOR1, 54, 61, 39, 56, P.timberDark(60, 20, 55));

  // 5. Interior Millstone Workbench & Central Vertical Drive Shaft (bonded continuously)
  g.box(MID_X - 2, FLOOR1, MID_Z - 2, MID_X + 2, 114, MID_Z + 2, P.timberDark(MID_X, 58, MID_Z));
  // Horizontal oak millstone table & grain workbench at 1F West-South
  g.box(MID_X - 20, FLOOR1, MID_Z + 4, MID_X - 8, FLOOR1 + 8, MID_Z + 16, P.stoneMid(MID_X - 14, FLOOR1 + 4, MID_Z + 10));
  g.box(MID_X - 19, FLOOR1 + 9, MID_Z + 5, MID_X - 9, FLOOR1 + 10, MID_Z + 15, P.oakPlank(MID_X - 14, FLOOR1 + 9, MID_Z + 10));

  // 6. Shuttered Leaded Windows on 1F & 2F (strictly vertical flush `glassPanes`, zero blockage)
  // South & North 2F twin windows
  for (const wx of [MID_X - 18, MID_X + 18]) {
    const wy = FLOOR2 + 12;
    // South (+Z)
    g.clearBox(wx - 4, wy, D_WALL - 4, wx + 4, wy + 12, D_WALL + 2);
    g.box(wx - 7, wy, D_WALL + 1, wx - 5, wy + 12, D_WALL + 2, P.shutterGreen(wx - 6, wy + 6, D_WALL + 1));
    g.box(wx + 5, wy, D_WALL + 1, wx + 7, wy + 12, D_WALL + 2, P.shutterGreen(wx + 6, wy + 6, D_WALL + 1));
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + 6), toLocalZ(D_WALL - 1)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd8eef5,
      opacity: 0.42,
    }));
    // North (-Z)
    g.clearBox(wx - 4, wy, C - 2, wx + 4, wy + 12, C + 4);
    g.box(wx - 7, wy, C - 2, wx - 5, wy + 12, C - 1, P.shutterGreen(wx - 6, wy + 6, C - 1));
    g.box(wx + 5, wy, C - 2, wx + 7, wy + 12, C - 1, P.shutterGreen(wx + 6, wy + 6, C - 1));
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + 6), toLocalZ(C + 1)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0xd8eef5,
      opacity: 0.42,
    }));
  }
  // West & East 2F windows
  for (const wz of [MID_Z - 16, MID_Z + 16]) {
    const wy = FLOOR2 + 12;
    // West (-X)
    g.clearBox(A - 2, wy, wz - 4, A + 4, wy + 12, wz + 4);
    g.box(A - 2, wy, wz - 7, A - 1, wy + 12, wz - 5, P.shutterGreen(A - 1, wy + 6, wz - 6));
    g.box(A - 2, wy, wz + 5, A - 1, wy + 12, wz + 7, P.shutterGreen(A - 1, wy + 6, wz + 6));
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(wy + 6), toLocalZ(wz)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xd8eef5,
      opacity: 0.42,
    }));
    // East (+X)
    g.clearBox(B - 4, wy, wz - 4, B + 2, wy + 12, wz + 4);
    g.box(B + 1, wy, wz - 7, B + 2, wy + 12, wz - 5, P.shutterGreen(B + 1, wy + 6, wz - 6));
    g.box(B + 1, wy, wz + 5, B + 2, wy + 12, wz + 7, P.shutterGreen(B + 1, wy + 6, wz + 6));
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(wy + 6), toLocalZ(wz)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xd8eef5,
      opacity: 0.42,
    }));
  }

  // 7. Octagonal Timber Wind-Cap Turret, Catwalk Balcony & Golden-Ochre Shingled Dome (y = PLATE..128)
  // Solid octagonal cornice slab bonding millhouse roof to turret
  g.box(A - 2, PLATE, C - 2, B + 2, PLATE + 2, D_WALL + 2, P.timberDark(MID_X, PLATE + 1, MID_Z));
  // Octagonal timber wind-cap turret drum (y = 83..114, rad = 32 -> 28)
  for (let y = PLATE + 3; y <= 114; y += 1) {
    const rad = y < 96 ? 32 : 28;
    const ch = y < 96 ? 12 : 10;
    const innerRad = rad - 5;
    const innerCh = ch - 2;
    for (let z = MID_Z - rad; z <= MID_Z + rad; z += 1) {
      for (let x = MID_X - rad; x <= MID_X + rad; x += 1) {
        if (!insideOctagon(x, z, MID_X, MID_Z, rad, ch)) continue;
        if (insideOctagon(x, z, MID_X, MID_Z, innerRad, innerCh)) continue;
        const isTimber = (y === 96 || y === 114) || Math.abs(x - MID_X) <= 1 || Math.abs(z - MID_Z) <= 1;
        g.set(x, y, z, isTimber ? P.timberDark(x, y, z) : P.oakPlank(x, y, z));
      }
    }
  }
  // Stepped golden-ochre shingled dome roof (y = 115..128)
  const capTiers = [
    { rad: 30, h: 3, ch: 10 },
    { rad: 24, h: 3, ch: 8 },
    { rad: 18, h: 3, ch: 6 },
    { rad: 12, h: 3, ch: 4 },
    { rad: 6, h: 2, ch: 2 },
  ];
  let capY = 115;
  for (const { rad, h, ch } of capTiers) {
    for (let y = capY; y < capY + h; y += 1) {
      for (let z = MID_Z - rad; z <= MID_Z + rad; z += 1) {
        for (let x = MID_X - rad; x <= MID_X + rad; x += 1) {
          if (!insideOctagon(x, z, MID_X, MID_Z, rad, ch)) continue;
          g.set(x, y, z, P.shingleGold(x, y, z));
        }
      }
    }
    capY += h;
  }
  // Static iron mast rising from dome cap (y = 129..133)
  g.box(MID_X - 1, 129, MID_Z - 1, MID_X + 1, 133, MID_Z + 1, P.iron(MID_X, 131, MID_Z));

  // North rear tail-pole rudder & diagonal braces bonded to turret wall
  g.box(MID_X - 1, 98, C - 12, MID_X + 1, 100, MID_Z - 26, P.timberDark(MID_X, 99, C - 4));
  g.box(MID_X - 4, 94, C - 14, MID_X + 4, 104, C - 12, P.timberMid(MID_X, 99, C - 13));

  // 8. East Watchman's Stone Stove Hearth & Hollow-Flue Chimney (x = 120..134, z = 64..80, y = 0..116)
  g.box(B, 0, MID_Z - 8, B + 14, 38, MID_Z + 8, P.stoneDark(B + 7, 18, MID_Z));
  g.clearBox(B + 2, 2, MID_Z - 4, B + 10, 10, MID_Z + 4);
  g.box(B + 3, 2, MID_Z - 3, B + 9, 4, MID_Z + 3, P.emberGlow(B + 6, 3, MID_Z), 'emissive_lamp');
  g.box(B + 2, 39, MID_Z - 5, B + 12, 114, MID_Z + 5, P.stoneMid(B + 7, 75, MID_Z));
  g.box(B + 1, 114, MID_Z - 6, B + 13, 116, MID_Z + 6, P.iron(B + 7, 115, MID_Z));
  // Uninterrupted hollow vertical through-flue
  g.clearBox(B + 5, 6, MID_Z - 2, B + 9, 118, MID_Z + 2);

  // 9. West Fieldstone Irrigation Cistern & Elevated Wooden Aqueduct Flume (dry-carved, zero baked water)
  // Fieldstone catch basin (x = 16..44, z = 48..96, y = 0..14)
  g.box(16, 0, 48, 44, 14, 96, P.stoneDark(30, 7, 72));
  g.box(16, 14, 48, 44, 14, 96, P.stoneMid(30, 14, 72));
  g.clearBox(18, 4, 50, 42, 16, 94);
  // Elevated wooden aqueduct flume running South from basin to farmland ditch (z = 96..126)
  for (const tz of [104, 114, 124]) {
    g.box(22, 0, tz - 1, 24, 14, tz + 1, P.timberDark(23, 7, tz));
    g.box(30, 0, tz - 1, 32, 14, tz + 1, P.timberDark(31, 7, tz));
    g.box(22, 13, tz - 1, 32, 14, tz + 1, P.timberMid(27, 13, tz));
  }
  g.box(21, 15, 95, 33, 20, 126, P.oakPlank(27, 17, 110));
  g.clearBox(23, 16, 96, 31, 22, 126);

  // 10. Real Voxel Timber Crossbars & Catwalk Poles Supporting All 4 Swaying `clothParts`
  // 2 South porch banners (x = MID_X - 24, MID_X + 24, z = D_WALL + 4)
  for (const bx of [MID_X - 24, MID_X + 24]) {
    g.box(bx - 4, 34, D_WALL + 4, bx + 4, 35, D_WALL + 5, P.timberDark(bx, 34, D_WALL + 4));
    g.box(bx - 3, 34, D_WALL, bx - 3, 35, D_WALL + 4, P.iron(bx - 3, 34, D_WALL + 2));
    g.box(bx + 3, 34, D_WALL, bx + 3, 35, D_WALL + 4, P.iron(bx + 3, 34, D_WALL + 2));
  }
  // 2 Turret catwalk wind-streamer poles (East & West at y = 96, z = MID_Z)
  g.box(MID_X - 38, 96, MID_Z - 1, MID_X - 28, 97, MID_Z + 1, P.timberDark(MID_X - 33, 96, MID_Z));
  g.box(MID_X + 28, 96, MID_Z - 1, MID_X + 38, 97, MID_Z + 1, P.timberDark(MID_X + 33, 96, MID_Z));

  // 11. Three Real Named Kinetic Submeshes (100% bonded to static shafts/axles -> 0 detached cells)
  // Static horizontal windshaft projecting South from turret at y = HUB_Y (112)
  g.box(MID_X - 2, HUB_Y - 2, MID_Z, MID_X + 2, HUB_Y + 2, HUB_Z + 1, P.iron(MID_X, HUB_Y, HUB_Z));

  // Kinetic 1: Four-Blade Lattice Oak-and-Canvas Windmill Sail Rotor (`windmill_sail_rotor`)
  // Hub & 4 orthogonal 38-cell oak spars + cream canvas sail panels (y = 74..150, well clear of doorway!)
  g.box(MID_X - 3, HUB_Y - 3, HUB_Z + 1, MID_X + 3, HUB_Y + 3, HUB_Z + 4, P.brass(MID_X, HUB_Y, HUB_Z + 2), SAIL_NODE);
  // Vertical spars (Up & Down)
  g.box(MID_X - 1, HUB_Y - 38, HUB_Z + 2, MID_X + 1, HUB_Y + 38, HUB_Z + 3, P.timberDark(MID_X, HUB_Y, HUB_Z + 2), SAIL_NODE);
  // Horizontal spars (Left & Right)
  g.box(MID_X - 38, HUB_Y - 1, HUB_Z + 2, MID_X + 38, HUB_Y + 1, HUB_Z + 3, P.timberDark(MID_X, HUB_Y, HUB_Z + 2), SAIL_NODE);
  // 4 Canvas sail frames bonded to spars
  g.box(MID_X + 2, HUB_Y + 8, HUB_Z + 2, MID_X + 9, HUB_Y + 36, HUB_Z + 2, P.sailCream(MID_X + 5, HUB_Y + 22, HUB_Z + 2), SAIL_NODE);
  g.box(MID_X - 9, HUB_Y - 36, HUB_Z + 2, MID_X - 2, HUB_Y - 8, HUB_Z + 2, P.sailCream(MID_X - 5, HUB_Y - 22, HUB_Z + 2), SAIL_NODE);
  g.box(MID_X + 8, HUB_Y - 9, HUB_Z + 2, MID_X + 36, HUB_Y - 2, HUB_Z + 2, P.sailShade(MID_X + 22, HUB_Y - 5, HUB_Z + 2), SAIL_NODE);
  g.box(MID_X - 36, HUB_Y + 2, HUB_Z + 2, MID_X - 8, HUB_Y + 9, HUB_Z + 2, P.sailShade(MID_X - 22, HUB_Y + 5, HUB_Z + 2), SAIL_NODE);

  // Kinetic 2: West Spoked Oak Lifting Waterwheel (`windmill_lifting_waterwheel`)
  // Static iron horizontal axle projecting West from millhouse wall (x = 41..49, y = 31..33, z = MID_Z - 1 .. MID_Z + 1)
  g.box(41, 31, MID_Z - 1, A + 1, 33, MID_Z + 1, P.iron(45, 32, MID_Z));
  // Spoked oak wheel centered at (x = 37..43, y = 32, z = MID_Z, radius = 16)
  const WY = 32;
  const WR = 16;
  g.box(38, WY - 2, MID_Z - 2, 42, WY + 2, MID_Z + 2, P.brass(40, WY, MID_Z), WHEEL_NODE);
  g.box(39, WY - WR, MID_Z - 1, 41, WY + WR, MID_Z + 1, P.timberDark(40, WY, MID_Z), WHEEL_NODE);
  g.box(39, WY - 1, MID_Z - WR, 41, WY + 1, MID_Z + WR, P.timberDark(40, WY, MID_Z), WHEEL_NODE);
  // Outer octagonal wooden rim & lifting buckets
  g.box(38, WY + WR - 2, MID_Z - 12, 42, WY + WR, MID_Z + 12, P.oakPlank(40, WY + WR, MID_Z), WHEEL_NODE);
  g.box(38, WY - WR, MID_Z - 12, 42, WY - WR + 2, MID_Z + 12, P.oakPlank(40, WY - WR, MID_Z), WHEEL_NODE);
  g.box(38, WY - 12, MID_Z - WR, 42, WY + 12, MID_Z - WR + 2, P.oakPlank(40, WY, MID_Z - WR), WHEEL_NODE);
  g.box(38, WY - 12, MID_Z + WR - 2, 42, WY + 12, MID_Z + WR, P.oakPlank(40, WY, MID_Z + WR), WHEEL_NODE);
  // Corner diagonal rim links bonding rim cleanly to spokes
  for (const [sy, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    g.box(38, WY + sy * 12, MID_Z + sz * 12, 42, WY + sy * 14, MID_Z + sz * 14, P.timberMid(40, WY + sy * 13, MID_Z + sz * 13), WHEEL_NODE);
  }

  // Kinetic 3: Forged-Iron Turret Cap Weathervane (`windmill_cap_weathervane`, y = 133..144)
  g.box(MID_X, 133, MID_Z, MID_X, 144, MID_Z, P.iron(MID_X, 138, MID_Z), VANE_NODE);
  g.box(MID_X - 7, 138, MID_Z, MID_X + 7, 140, MID_Z, P.brass(MID_X, 139, MID_Z), VANE_NODE);
  g.box(MID_X - 7, 137, MID_Z, MID_X - 5, 141, MID_Z, P.brass(MID_X - 6, 139, MID_Z), VANE_NODE);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X - 24), toLocalY(26), toLocalZ(D_WALL + 4.5)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x385c48,
      pin: 'top',
      amplitude: 0.1,
      frequency: 2.0,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X + 24), toLocalY(26), toLocalZ(D_WALL + 4.5)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xb68238,
      pin: 'top',
      amplitude: 0.1,
      frequency: 2.05,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X - 38), toLocalY(94), toLocalZ(MID_Z)]),
      size: Object.freeze([0.88, 0.36]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xf2ead9,
      pin: 'left',
      amplitude: 0.12,
      frequency: 2.4,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X + 38), toLocalY(94), toLocalZ(MID_Z)]),
      size: Object.freeze([0.88, 0.36]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0xf2ead9,
      pin: 'left',
      amplitude: 0.12,
      frequency: 2.35,
      phase: 2.1,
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
  const targets = new Set([SAIL_NODE, WHEEL_NODE, VANE_NODE]);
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

  buildWindmill(g, P, glassPanes);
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
