/**
 * @file src/content/packs/cultures/commonwealth_copperanvil/p3b_c3_ca_bld_geothermal_malt_brewhouse.js
 * Phase 3 Wave P3B10 Seat 4 Standalone Architectural Module:
 * `c3_ca_bld_geothermal_malt_brewhouse` - 铜砧地热麦芽酿酒坊 (Copperanvil Geothermal Copper-Kettle Malt Brewhouse).
 *
 * Reworked Commonwealth Copperanvil two-story basalt & riveted red-copper brewhouse:
 *  1. Preserves heavy basalt masonry, stepped dwarven gables, verdigris-slate roof, colossal East
 *     riveted red-copper mash kettle with brass hoops and overhead steam pipes, Northeast hollow-flue
 *     geothermal kiln chimney (`facilities.hearths`), and warm nocturnal furnace/amber window glow.
 *  2. Fixes `levels_disconnected` via a continuous two-flight L-shaped interior oak staircase
 *     (0.08m rise / 0.16m tread, 1.28m clear width, generous stairwell headroom) linking 1F
 *     geothermal mash hall (`0.16m`) to 2F malt-kilning loft (`3.28m`).
 *  3. Two unobstructed true-carved portals (South main brewhouse entry & West cask-loading bay,
 *     zero glass in passage), dry-carved copper-rimmed malt cooling trough (`waterLayout` v2),
 *     12 recessed warm-amber windows (`glassPanes`), and 4 wind-swaying banners (`clothParts`).
 *  4. Three real named kinetic submeshes bound via `handle.object3D.getObjectByName`:
 *     `brewhouse_cooling_fan_wheel`, `brewhouse_steam_gauge_needle`, and
 *     `brewhouse_vent_cowl_spinner`, wired to top-level static `atomicSpec` & `kineticParts`.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_ca_bld_geothermal_malt_brewhouse';

const VS = 0.08;
const W = 152;
const H = 136;
const D = 136;

const A = 20;
const B = 122;
const C = 22;
const D_WALL = 108;
const MID_X = 71;
const MID_Z = 65;

const FLOOR1 = 2; // 0.16m
const FLOOR2 = 40; // 3.20m (slab top 41 -> 3.28m)
const PLATE = 80; // 6.40m

const FAN_NODE = 'brewhouse_cooling_fan_wheel';
const GAUGE_NODE = 'brewhouse_steam_gauge_needle';
const COWL_NODE = 'brewhouse_vent_cowl_spinner';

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
      id: 'brewhouse_malt_wort_cooling_trough',
      kind: 'copper_malt_cooling_trough',
      dryCarved: true,
      floorY: toLocalY(4),
      rimY: toLocalY(10),
      waterLevelY: toLocalY(8),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(28), y: toLocalY(4), z: toLocalZ(86) }),
        max: Object.freeze({ x: toLocalX(44), y: toLocalY(10), z: toLocalZ(100) }),
      }),
    }),
  ]),
  channels: Object.freeze([]),
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'geothermal_malt_kiln_hearth',
      roomId: 'brewhouse_mash_hall_1f',
      positionMeters: Object.freeze([toLocalX(111), toLocalY(6), toLocalZ(20)]),
      flueExitMeters: Object.freeze([toLocalX(111), toLocalY(124), toLocalZ(20)]),
      throughFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '地热麦芽酿酒坊',
  nameEn: 'Copperanvil Geothermal Copper-Kettle Malt Brewhouse',
  lore: '铜砧邦联双层玄武岩与铆接红铜地热酿酒坊，东侧矗立巨型黄铜箍红铜糖化釜与蒸汽总管，室内橡木双跑折梯直通二层烘麦发酵阁楼，夜色下炉火与暖琥珀窗光交相辉映。',
  category: 'building',
  domain: 'cultures',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'commonwealth_copperanvil',
  buildingRole: 'geothermal_malt_brewhouse',
  massingTopology: 'stepped_gable_brewhouse',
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
    'culture_commonwealth_copperanvil',
    'building',
    'brewhouse',
    'geothermal',
    'copper_kettle',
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
    width: +(25 * VS).toFixed(4),
    height: +(30 * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(FLOOR1),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 25,
    heightCells: 30,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_brewhouse_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 25,
      heightCells: 30,
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(30 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_cask_loading_portal',
      wall: 'west',
      cellX: A,
      cellY: FLOOR1,
      cellZ: MID_Z,
      widthCells: 23,
      heightCells: 28,
      clearWidthM: +(23 * VS).toFixed(4),
      clearHeightM: +(28 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(4),
    +((D_WALL - C - 8) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'brewhouse_mash_hall_1f',
      name: '一层地热糖化酿酒大厅',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: toLocalY(FLOOR1), z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(FLOOR2 - 1), z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'malt_kilning_loft_2f',
      name: '二层黑麦烘麦与发酵阁楼',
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
      id: 'brewhouse_l_oak_stair_1f_to_2f',
      fromRoom: 'brewhouse_mash_hall_1f',
      toRoom: 'malt_kilning_loft_2f',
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
    id: 'gable_geothermal_cooling_fan',
    node: FAN_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(94), toLocalZ(D_WALL + 2)]),
    speedRadPerSec: 1.4,
  }),
  Object.freeze({
    id: 'porch_steam_pressure_needle',
    node: GAUGE_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(MID_X + 20), toLocalY(24), toLocalZ(D_WALL + 3)]),
    amplitudeRad: 0.45,
    speedRadPerSec: 0.9,
  }),
  Object.freeze({
    id: 'kettle_steam_vent_cowl',
    node: COWL_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(132), toLocalY(82), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.65,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'geothermal_malt_brewhouse',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_brewhouse_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 4) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_cooling_fan_switch',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 12) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 17) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 11) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 17) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_steam_gauge_valve',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X + 20), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 8) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 20), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 20), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 6) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 20), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 14) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_kettle_vent_lever',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(B - 12), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(B - 18), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(B - 11), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(B - 18), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_mash_brewing_station',
      kind: 'station',
      position: Object.freeze({ x: toLocalX(MID_X + 18), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 12), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 19), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 12), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z) }) }),
      facingDeg: 90,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'brewhouse_cooling_fan_control',
      kind: 'control',
      node: FAN_NODE,
      socket: 'sock_cooling_fan_switch',
      at: Object.freeze([toLocalX(MID_X), toLocalY(94), toLocalZ(D_WALL + 2)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'brewhouse_steam_gauge_control',
      kind: 'control',
      node: GAUGE_NODE,
      socket: 'sock_steam_gauge_valve',
      at: Object.freeze([toLocalX(MID_X + 20), toLocalY(24), toLocalZ(D_WALL + 3)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'brewhouse_vent_cowl_control',
      kind: 'control',
      node: COWL_NODE,
      socket: 'sock_kettle_vent_lever',
      at: Object.freeze([toLocalX(132), toLocalY(82), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'brewhouse_south_portal_door',
      kind: 'door',
      socket: 'sock_south_brewhouse_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 15), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'brewhouse_malt_brewing_station',
      kind: 'station',
      domain: 'brewing',
      socket: 'sock_mash_brewing_station',
      at: Object.freeze([toLocalX(MID_X + 18), toLocalY(FLOOR1 + 8), toLocalZ(MID_Z)]),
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
    basaltDark: makeStone(0x3a3d45, 0x454952),
    basaltMid: makeStone(0x4f535c, 0x5c616b),
    graniteTrim: makeStone(0x7c7e85, 0x8d8f96),
    copperRed: makeStone(0xb85e36, 0xc76c42),
    brassGold: makeSolid(0xd4a442),
    ironRiveted: makeSolid(0x2c3038),
    verdigrisSlate: makeStone(0x3b695e, 0x487a6e),
    oakDark: makeSolid(0x52341e),
    oakPlank: makeSolid(0x7a5230),
    oakLight: makeSolid(0x94663d),
    amberGlow: makeSolid(0xffb84d),
    furnaceGlow: makeSolid(0xff7224),
  };
}

function buildBrewhouse(g, P, glassPanes) {
  // 1. Grounded Basalt Plinth & 1F Flagstone Mash Floor (y = 0..1)
  g.box(A - 2, 0, C - 2, B + 2, 1, D_WALL + 2, P.basaltDark(MID_X, 0, MID_Z));
  g.box(A + 4, 1, C + 4, B - 4, 1, D_WALL - 4, P.basaltMid(MID_X, 1, MID_Z));

  // 2. Two-Story Heavy Basalt Masonry Shell (x = A..B, z = C..D_WALL, y = 2..PLATE)
  g.box(A, 2, C, B, PLATE, D_WALL, P.basaltMid(MID_X, 40, MID_Z));
  g.clearBox(A + 4, FLOOR1, C + 4, B - 4, FLOOR2 - 2, D_WALL - 4);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 4, PLATE - 1, D_WALL - 4);
  // 2F oak malt-kilning loft slab (y = FLOOR2 - 1 .. FLOOR2)
  g.box(A + 4, FLOOR2 - 1, C + 4, B - 4, FLOOR2, D_WALL - 4, P.oakPlank(MID_X, FLOOR2, MID_Z));

  // Stepped granite corner buttresses & riveted red-copper geothermal belt bands
  for (const bx of [A, A + 34, B - 34, B]) {
    g.box(bx - 2, 0, C - 2, bx + 2, PLATE, C + 1, P.graniteTrim(bx, 40, C));
    g.box(bx - 2, 0, D_WALL - 1, bx + 2, PLATE, D_WALL + 2, P.graniteTrim(bx, 40, D_WALL));
  }
  for (const bz of [C, MID_Z - 16, MID_Z + 16, D_WALL]) {
    g.box(A - 2, 0, bz - 2, A + 1, PLATE, bz + 2, P.graniteTrim(A, 40, bz));
    g.box(B - 1, 0, bz - 2, B + 2, PLATE, bz + 2, P.graniteTrim(B, 40, bz));
  }
  for (const by of [FLOOR2 - 1, PLATE - 2]) {
    g.box(A - 2, by, C - 2, B + 2, by + 1, C + 1, P.copperRed(MID_X, by, C));
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 1, D_WALL + 2, P.copperRed(MID_X, by, D_WALL));
    g.box(A - 2, by, C - 2, A + 1, by + 1, D_WALL + 2, P.copperRed(A, by, MID_Z));
    g.box(B - 1, by, C - 2, B + 2, by + 1, D_WALL + 2, P.copperRed(B, by, MID_Z));
  }

  // 3. Two Unobstructed True-Carved Doorways (South Main & West Cask-Loading, ZERO glass in passage)
  // South main portal (x = 59..83, y = 2..31, 2.00m x 2.40m)
  g.clearBox(MID_X - 12, FLOOR1, D_WALL - 5, MID_X + 12, FLOOR1 + 30, D_WALL + 4);
  g.box(MID_X - 16, 0, D_WALL + 1, MID_X + 16, 1, D_WALL + 9, P.graniteTrim(MID_X, 1, D_WALL + 5));
  g.box(MID_X - 18, 0, D_WALL + 10, MID_X + 18, 0, D_WALL + 13, P.basaltDark(MID_X, 0, D_WALL + 11));
  // Copper-banded porch piers & awning canopy (y = 33..38)
  for (const px of [MID_X - 15, MID_X + 15]) {
    g.box(px - 2, 0, D_WALL + 5, px + 2, 33, D_WALL + 8, P.basaltDark(px, 16, D_WALL + 6));
    g.box(px - 2, 16, D_WALL + 5, px + 2, 18, D_WALL + 8, P.copperRed(px, 17, D_WALL + 6));
  }
  g.box(MID_X - 18, 33, D_WALL + 1, MID_X + 18, 35, D_WALL + 9, P.ironRiveted(MID_X, 34, D_WALL + 5));
  g.box(MID_X - 19, 36, D_WALL + 1, MID_X + 19, 38, D_WALL + 10, P.verdigrisSlate(MID_X, 37, D_WALL + 5));
  // Warm amber porch lanterns
  g.box(MID_X - 15, 25, D_WALL + 9, MID_X - 14, 28, D_WALL + 10, P.amberGlow(MID_X - 15, 26, D_WALL + 9), 'emissive_lamp');
  g.box(MID_X + 14, 25, D_WALL + 9, MID_X + 15, 28, D_WALL + 10, P.amberGlow(MID_X + 15, 26, D_WALL + 9), 'emissive_lamp');

  // West cask-loading portal (z = 54..76, y = 2..29, 1.84m x 2.24m)
  g.clearBox(A - 4, FLOOR1, MID_Z - 11, A + 5, FLOOR1 + 28, MID_Z + 11);
  g.box(A - 9, 0, MID_Z - 14, A - 1, 1, MID_Z + 14, P.graniteTrim(A - 5, 1, MID_Z));

  // 4. Continuous Two-Flight L-Shaped Interior Oak Staircase (1F y = 2 -> 2F y = 40)
  g.clearBox(26, FLOOR2 - 1, 28, 44, FLOOR2 + 12, 86);
  g.clearBox(26, FLOOR2 - 1, 28, 84, FLOOR2 + 12, 44);
  // Flight 1 (West-North wall: x = 27..42, 16 cells = 1.28m wide): 18 steps climbing North from z = 82..47 (y = 3..20)
  for (let i = 0; i < 18; i += 1) {
    const sy = FLOOR1 + 1 + i; // 3..20
    const z1 = 82 - i * 2;
    const z0 = z1 - 1;
    g.box(27, FLOOR1, z0, 42, sy, z1, P.oakDark(35, sy, z0));
    g.box(27, sy, z0, 42, sy, z1, P.oakLight(35, sy, z0));
  }
  // Mid-landing (x = 27..42, z = 28..46, y = 20)
  g.box(27, FLOOR1, 28, 42, 20, 46, P.oakDark(35, 18, 37));
  g.box(27, 20, 28, 42, 20, 46, P.oakLight(35, 20, 37));
  // Flight 2 (North wall: z = 28..43, 16 cells = 1.28m wide): 20 steps climbing East from x = 43..82 (y = 21..40)
  for (let i = 0; i < 20; i += 1) {
    const sy = 21 + i; // 21..40
    const x0 = 43 + i * 2;
    const x1 = x0 + 1;
    g.box(x0, sy - 2, 28, x1, sy, 43, P.oakDark(x0, sy, 35));
    g.box(x0, sy, 28, x1, sy, 43, P.oakLight(x0, sy, 35));
  }
  // Support posts under Flight 2 outer end
  g.box(80, FLOOR1, 28, 82, 39, 30, P.ironRiveted(81, 20, 29));
  g.box(80, FLOOR1, 41, 82, 39, 43, P.ironRiveted(81, 20, 42));

  // 5. Interior Mash Brewing Station, Oak Casks & Dry-Carved Copper Malt Cooling Trough
  // Mash brewing table & copper tap console at 1F East-Center
  g.box(MID_X + 14, FLOOR1, MID_Z - 8, MID_X + 26, FLOOR1 + 8, MID_Z + 8, P.oakDark(MID_X + 20, FLOOR1 + 4, MID_Z));
  g.box(MID_X + 15, FLOOR1 + 9, MID_Z - 7, MID_X + 25, FLOOR1 + 10, MID_Z + 7, P.copperRed(MID_X + 20, FLOOR1 + 9, MID_Z));
  // Dry-carved copper-rimmed basalt malt cooling trough at 1F South-West (zero baked water voxels)
  g.box(26, FLOOR1, 84, 46, 10, 102, P.basaltDark(36, 6, 93));
  g.box(26, 10, 84, 46, 10, 102, P.copperRed(36, 10, 93));
  g.clearBox(28, 4, 86, 44, 12, 100);

  // 6. Twelve Recessed Warm-Amber Leaded Windows (`glassPanes`, strictly outside passages)
  // South & North 2F windows (3 per face = 6)
  for (const wx of [MID_X - 26, MID_X, MID_X + 26]) {
    const wy = FLOOR2 + 12;
    // South (+Z)
    g.clearBox(wx - 5, wy, D_WALL - 4, wx + 5, wy + 14, D_WALL + 2);
    g.box(wx - 6, wy - 2, D_WALL - 1, wx + 6, wy - 1, D_WALL + 2, P.copperRed(wx, wy - 1, D_WALL));
    g.box(wx - 6, wy + 15, D_WALL - 1, wx + 6, wy + 16, D_WALL + 2, P.ironRiveted(wx, wy + 15, D_WALL));
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + 7), toLocalZ(D_WALL - 1)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffc878,
      opacity: 0.48,
    }));
    // North (-Z)
    g.clearBox(wx - 5, wy, C - 2, wx + 5, wy + 14, C + 4);
    g.box(wx - 6, wy - 2, C - 2, wx + 6, wy - 1, C + 1, P.copperRed(wx, wy - 1, C));
    g.box(wx - 6, wy + 15, C - 2, wx + 6, wy + 16, C + 1, P.ironRiveted(wx, wy + 15, C));
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + 7), toLocalZ(C + 1)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0xffc878,
      opacity: 0.48,
    }));
  }
  // West & East 2F windows (2 per face = 4) + South 1F flanking windows (2) = 12 total
  for (const wz of [MID_Z - 18, MID_Z + 18]) {
    const wy = FLOOR2 + 12;
    g.clearBox(A - 2, wy, wz - 5, A + 4, wy + 14, wz + 5);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(wy + 7), toLocalZ(wz)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xffc878,
      opacity: 0.48,
    }));
    g.clearBox(B - 4, wy, wz - 5, B + 2, wy + 14, wz + 5);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(wy + 7), toLocalZ(wz)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xffc878,
      opacity: 0.48,
    }));
  }
  for (const wx of [MID_X - 30, MID_X + 30]) {
    const wy = 14;
    g.clearBox(wx - 4, wy, D_WALL - 4, wx + 4, wy + 12, D_WALL + 2);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + 6), toLocalZ(D_WALL - 1)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffc878,
      opacity: 0.48,
    }));
  }

  // 7. Stepped Dwarven Basalt Gables & Verdigris-Slate Pitched Roof (y = PLATE..114)
  // Continuous eave soffit ring bonding roof slopes solidly to masonry walls
  g.box(A - 4, PLATE, C - 4, B + 4, PLATE, D_WALL + 4, P.ironRiveted(MID_X, PLATE, MID_Z));
  for (let s = 0; s <= 30; s += 1) {
    const ry = PLATE + 1 + s;
    const z0 = C - 4 + Math.floor(s * 1.45);
    const z1 = D_WALL + 4 - Math.floor(s * 1.45);
    if (z0 > z1) break;
    // Verdigris-slate roof slopes (thickened 4-cell shell for continuous 6-connectivity)
    g.box(A - 4, ry, z0, B + 4, ry, Math.min(z0 + 4, z1), P.verdigrisSlate(MID_X, ry, z0));
    g.box(A - 4, ry, Math.max(z1 - 4, z0), B + 4, ry, z1, P.verdigrisSlate(MID_X, ry, z1));
    // Solid stepped basalt end gables on West & East
    g.box(A, ry, z0 + 2, A + 3, ry, z1 - 2, P.basaltMid(A, ry, MID_Z));
    g.box(B - 3, ry, z0 + 2, B, ry, z1 - 2, P.basaltMid(B, ry, MID_Z));
    // South gable dormer parapet backing the cooling exhaust fan
    if (s <= 22) {
      g.box(MID_X - 14, ry, D_WALL - 2, MID_X + 14, ry, D_WALL + 1, P.basaltDark(MID_X, ry, D_WALL));
    }
  }
  // Copper ridge cap along roof crest
  g.box(A - 4, PLATE + 30, MID_Z - 3, B + 4, PLATE + 33, MID_Z + 3, P.copperRed(MID_X, PLATE + 31, MID_Z));

  // 8. Colossal East Riveted Red-Copper Mash Kettle (x = 122..142, z = 48..82, y = 0..76) & Steam Headers
  // Grounded basalt firebox plinth with warm nocturnal furnace glow
  g.box(B, 0, MID_Z - 16, B + 20, 14, MID_Z + 16, P.basaltDark(132, 7, MID_Z));
  g.clearBox(B + 14, 2, MID_Z - 6, B + 20, 10, MID_Z + 6);
  g.box(B + 15, 2, MID_Z - 5, B + 19, 5, MID_Z + 5, P.furnaceGlow(139, 3, MID_Z), 'emissive_lamp');
  // Red-copper mash kettle drum & brass tension hoops (y = 15..66)
  g.box(B + 1, 15, MID_Z - 14, B + 19, 64, MID_Z + 14, P.copperRed(132, 40, MID_Z));
  for (const hy of [22, 36, 50, 62]) {
    g.box(B, hy, MID_Z - 15, B + 20, hy + 1, MID_Z + 15, P.brassGold(132, hy, MID_Z));
  }
  // Stepped copper kettle dome cap (y = 65..76)
  for (let s = 0; s < 10; s += 1) {
    const ry = 65 + s;
    const inset = Math.floor(s * 0.7);
    g.box(B + 2 + inset, ry, MID_Z - 13 + inset, B + 18 - inset, ry, MID_Z + 13 - inset, P.copperRed(132, ry, MID_Z));
  }
  // Overhead riveted iron steam headers piping into 2F kiln loft
  g.box(B - 2, 56, MID_Z - 10, B + 6, 59, MID_Z - 7, P.ironRiveted(B + 2, 57, MID_Z - 8));
  g.box(B - 2, 56, MID_Z + 7, B + 6, 59, MID_Z + 10, P.ironRiveted(B + 2, 57, MID_Z + 8));
  // Static vent neck rising from kettle dome (y = 75..80)
  g.box(131, 75, MID_Z - 1, 133, 80, MID_Z + 1, P.ironRiveted(132, 77, MID_Z));

  // 9. Northeast Geothermal Malt-Kiln Hearth & Uninterrupted Hollow-Flue Chimney (x = 104..118, z = 12..26, y = 0..124)
  g.box(104, 0, 12, 118, 42, 26, P.basaltDark(111, 20, 19));
  g.clearBox(107, 2, 14, 115, 10, 22);
  g.box(108, 2, 15, 114, 4, 21, P.furnaceGlow(111, 3, 18), 'emissive_lamp');
  g.box(106, 43, 14, 116, 122, 24, P.basaltMid(111, 82, 19));
  for (let by = 52; by <= 116; by += 16) {
    g.box(105, by, 13, 117, by + 1, 25, P.copperRed(111, by, 19));
  }
  g.box(105, 122, 13, 117, 124, 25, P.ironRiveted(111, 123, 19));
  // Uninterrupted hollow vertical through-flue
  g.clearBox(109, 6, 17, 113, 126, 21);

  // 10. Real Voxel Copper-Iron Crossbars Supporting All 4 Swaying Brewery Banners
  for (const bx of [MID_X - 30, MID_X + 30]) {
    g.box(bx - 4, 34, D_WALL + 4, bx + 4, 35, D_WALL + 5, P.ironRiveted(bx, 34, D_WALL + 4));
    g.box(bx - 3, 34, D_WALL, bx - 3, 35, D_WALL + 4, P.copperRed(bx - 3, 34, D_WALL + 2));
    g.box(bx + 3, 34, D_WALL, bx + 3, 35, D_WALL + 4, P.copperRed(bx + 3, 34, D_WALL + 2));

    g.box(bx - 4, 34, C - 5, bx + 4, 35, C - 4, P.ironRiveted(bx, 34, C - 4));
    g.box(bx - 3, 34, C - 4, bx - 3, 35, C, P.copperRed(bx - 3, 34, C - 2));
    g.box(bx + 3, 34, C - 4, bx + 3, 35, C, P.copperRed(bx + 3, 34, C - 2));
  }

  // 11. Three Real Named Kinetic Submeshes (100% bonded to static housings -> 0 detached cells)
  // Kinetic 1: South Gable Geothermal Cooling Exhaust Fan (`brewhouse_cooling_fan_wheel`)
  g.box(MID_X - 2, 92, D_WALL + 1, MID_X + 2, 96, D_WALL + 3, P.brassGold(MID_X, 94, D_WALL + 2), FAN_NODE);
  g.box(MID_X - 10, 93, D_WALL + 2, MID_X + 10, 95, D_WALL + 3, P.copperRed(MID_X, 94, D_WALL + 2), FAN_NODE);
  g.box(MID_X - 1, 84, D_WALL + 2, MID_X + 1, 104, D_WALL + 3, P.copperRed(MID_X, 94, D_WALL + 2), FAN_NODE);

  // Kinetic 2: South Porch Steam Pressure Gauge Pointer (`brewhouse_steam_gauge_needle`)
  g.box(MID_X + 16, 20, D_WALL + 1, MID_X + 24, 28, D_WALL + 2, P.ironRiveted(MID_X + 20, 24, D_WALL + 1));
  g.box(MID_X + 17, 21, D_WALL + 2, MID_X + 23, 27, D_WALL + 2, P.amberGlow(MID_X + 20, 24, D_WALL + 2), 'emissive_lamp');
  g.box(MID_X + 19, 23, D_WALL + 3, MID_X + 21, 25, D_WALL + 4, P.brassGold(MID_X + 20, 24, D_WALL + 3), GAUGE_NODE);
  g.box(MID_X + 20, 24, D_WALL + 3, MID_X + 23, 27, D_WALL + 4, P.ironRiveted(MID_X + 21, 25, D_WALL + 3), GAUGE_NODE);

  // Kinetic 3: Revolving Copper Steam-Vent Cowl (`brewhouse_vent_cowl_spinner`) atop East mash kettle
  g.box(130, 80, MID_Z - 2, 134, 85, MID_Z + 2, P.brassGold(132, 82, MID_Z), COWL_NODE);
  g.box(128, 83, MID_Z - 4, 136, 86, MID_Z + 4, P.copperRed(132, 84, MID_Z), COWL_NODE);
  g.box(131, 87, MID_Z - 1, 133, 89, MID_Z + 1, P.brassGold(132, 88, MID_Z), COWL_NODE);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X - 30), toLocalY(26), toLocalZ(D_WALL + 4.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8f2d28,
      pin: 'top',
      amplitude: 0.1,
      frequency: 1.95,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X + 30), toLocalY(26), toLocalZ(D_WALL + 4.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x3b3e47,
      pin: 'top',
      amplitude: 0.1,
      frequency: 2.0,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X - 30), toLocalY(26), toLocalZ(C - 4.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0x8f2d28,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.1,
      phase: 2.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X + 30), toLocalY(26), toLocalZ(C - 4.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0x3b3e47,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.05,
      phase: 3.6,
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
  const targets = new Set([FAN_NODE, GAUGE_NODE, COWL_NODE]);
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

  buildBrewhouse(g, P, glassPanes);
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
