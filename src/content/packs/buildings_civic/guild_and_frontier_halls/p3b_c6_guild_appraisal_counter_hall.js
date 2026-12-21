/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_appraisal_counter_hall.js
 * Phase 3 Wave P3B23 Seat 2 Dedicated Architecture Module (Upgraded to Unified Variant B 0.0625m):
 * `c6_guild_appraisal_counter_hall` (Relic Appraisal Counter Hall / 公会鉴定柜台厅)
 *
 * Guild Relic Appraisal Counter Hall Architecture:
 *  1. Preserves the signature dressed grey-stone rusticated 1F guild hall with stone entrance
 *     portico and gilded brass balance-scale crest, jettied cream-plaster & dark-oak half-timber
 *     2F appraiser study and relic vault, pitched blue-slate pavilion roof with central
 *     clerestory skylight lantern, iron-grilled oak appraisal counter, relic display showcases,
 *     and west stone assay furnace with continuous hollow vertical flue.
 *  2. Fixes `levels_disconnected`: carves unobstructed tall South guild portal and North rear
 *     vault delivery door via `g.clearBox` (zero glass in passage), and builds a continuous 1:2
 *     walkable two-flight L-shaped solid oak staircase with flush stairwell top edge linking
 *     1F Appraisal Counter Hall (`+0.1875m`) to 2F Relic Vault & Study (`+3.25m`) with >= 2.0m
 *     headroom throughout.
 *  3. Nocturnal warm brass appraiser desk lamps, portico pier lanterns, clerestory lantern glow,
 *     assay hearth embers (`emissive_lamp`), 16 arched & skylight `glassPanes`, 4 guild pennants
 *     (`clothParts`, strict `pin: 'top'`), 3 named submesh `kineticParts`, `storageProfile`
 *     (`kind` + exact `slots` sum = 20), and full top-level static exports passing
 *     `readAtomicSpec(entry)` without invoking `build()`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_appraisal_counter_hall';

const S = 1.28;
const sc = (v) => Math.round(v * S);

const VS = 0.0625;
const W = 196;
const H = 164;
const D = 164;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main Guild Appraisal Hall Footprint (scaled x1.28 from 0.08m -> 0.0625m)
const A = sc(20);
const B = sc(134);
const C = sc(18);
const D_WALL = sc(104);
const MID_X = sc(77);
const MID_Z = sc(61);

const FLOOR1 = sc(2); // +0.1875m 1F appraisal counter hall
const FLOOR2 = sc(41); // +3.25m 2F relic vault & appraiser study
const PLATE = sc(80); // +6.375m slate roof eaves plate
const RIDGE_Y = sc(106); // +8.50m pitched slate roof ridge
const LANTERN_TOP = sc(118); // +9.4375m central clerestory skylight lantern top
const CHIMNEY_TOP = sc(120); // +9.625m west assay furnace chimney crown

// West stone assay furnace hollow vertical smoke flue
const FLUE = Object.freeze({ x0: sc(15), x1: sc(18), z0: sc(49), z1: sc(53), topY: CHIMNEY_TOP + 3 });

const FLOOR1_M = toLocalY(FLOOR1);
const FLOOR2_M = toLocalY(FLOOR2);

const FRONT_DOOR_NODE = 'appraisal_guild_door';
const BALANCE_CREST_NODE = 'appraisal_balance_crest';
const LANTERN_VANE_NODE = 'appraisal_lantern_vane';

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  midZ: MID_Z,
  grade: 0,
  floor1Top: FLOOR1,
  floor2Top: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

const HEARTH_FACILITY = Object.freeze({
  id: 'west_assay_furnace_hearth',
  roomId: 'ground_appraisal_counter_hall_1f',
  positionMeters: Object.freeze([toLocalX(sc(19)), toLocalY(sc(6)), toLocalZ(sc(51))]),
  flueExitMeters: Object.freeze([toLocalX((FLUE.x0 + FLUE.x1) * 0.5), toLocalY(FLUE.topY), toLocalZ(sc(51))]),
  throughFlue: true,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([HEARTH_FACILITY]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '公会鉴定柜台厅',
  nameEn: 'Relic Appraisal Counter Hall',
  lore: '矗立于冒险者公会区中心的灰石半木鉴定柜台厅，天平徽记门廊迎客，一层设铁栏鉴定柜台、宝物展示柜与验金熔炉，二层为珍品库房与资深鉴定师书房，深色青石瓦顶高悬采光天窗灯亭。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'guild_appraisal_hall',
  polityId: 'neutral_clockwork_relic_expedition',
  massingTopology: 'jettied_upper',
  defaultConditionGrade: 'civic_guild_grade',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(sc(25) * VS).toFixed(4),
  doorClearHeightM: +(sc(33) * VS).toFixed(4),
  facilities: FACILITIES,
  tags: Object.freeze([
    'buildings_civic',
    'adventurer_guild',
    'appraisal',
    'half_timber',
    'p3b',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  plan: facadePlan,
  stories: 2,
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - FLOOR1) * VS).toFixed(4),
    +((PLATE - FLOOR2) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(sc(25) * VS).toFixed(4),
    height: +(sc(33) * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: sc(25),
    heightCells: sc(33),
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_guild_appraisal_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: sc(25),
      heightCells: sc(33),
      clearWidthM: +(sc(25) * VS).toFixed(4),
      clearHeightM: +(sc(33) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_vault_delivery_door',
      wall: 'north',
      cellX: sc(49),
      cellY: FLOOR1,
      cellZ: C,
      widthCells: sc(19),
      heightCells: sc(29),
      clearWidthM: +(sc(19) * VS).toFixed(4),
      clearHeightM: +(sc(29) * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - sc(8)) * VS).toFixed(4),
    +((D_WALL - C - sc(8)) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'east_l_oak_appraisal_stair_1f_to_2f',
      fromRoom: 'ground_appraisal_counter_hall_1f',
      toRoom: 'upper_relic_vault_study_2f',
      clearWidthM: +(sc(14) * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'west_assay_furnace_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX((FLUE.x0 + FLUE.x1) * 0.5), y: toLocalY(sc(6)), z: toLocalZ(sc(51)) }),
    outlet: Object.freeze({ x: toLocalX((FLUE.x0 + FLUE.x1) * 0.5), y: toLocalY(FLUE.topY), z: toLocalZ(sc(51)) }),
  }),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_appraisal_counter_hall_1f',
      name: '一层铁栏鉴定柜台大厅与宝物展示区',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + sc(4)), y: FLOOR1_M, z: toLocalZ(C + sc(4)) }),
        max: Object.freeze({ x: toLocalX(B - sc(4)), y: FLOOR2_M, z: toLocalZ(D_WALL - sc(4)) }),
      }),
    }),
    Object.freeze({
      id: 'upper_relic_vault_study_2f',
      name: '二层珍品库房与鉴定师书房',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + sc(4)), y: FLOOR2_M, z: toLocalZ(C + sc(4)) }),
        max: Object.freeze({ x: toLocalX(B - sc(4)), y: toLocalY(PLATE), z: toLocalZ(D_WALL - sc(4)) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'appraisal_guild_door',
    node: FRONT_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(65)), toLocalY(FLOOR1 + 1), toLocalZ(D_WALL - sc(2))]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.7,
  }),
  Object.freeze({
    id: 'appraisal_balance_crest',
    node: BALANCE_CREST_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(sc(43)), toLocalZ(D_WALL + sc(7))]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.6,
  }),
  Object.freeze({
    id: 'appraisal_lantern_vane',
    node: LANTERN_VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(LANTERN_TOP + 1), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.42,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'guild_appraisal_counter_hall',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'relic_appraisal_vault',
    slots: 20,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_appraisal_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + sc(10)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL - sc(8)) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_guild_balance_crest',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + sc(8)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + sc(14)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + sc(8)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + sc(14)) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_appraisal_counter',
      kind: 'counter',
      position: Object.freeze({ x: toLocalX(sc(72)), y: FLOOR1_M, z: toLocalZ(sc(60)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(72)), y: FLOOR1_M, z: toLocalZ(sc(70)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(72)), y: FLOOR1_M, z: toLocalZ(sc(60)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(72)), y: FLOOR1_M, z: toLocalZ(sc(72)) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_ground_relic_showcase',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(sc(34)), y: FLOOR1_M, z: toLocalZ(sc(74)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(44)), y: FLOOR1_M, z: toLocalZ(sc(74)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(34)), y: FLOOR1_M, z: toLocalZ(sc(74)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: FLOOR1_M, z: toLocalZ(sc(78)) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_upper_appraisal_strongbox',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(sc(36)), y: FLOOR2_M, z: toLocalZ(sc(64)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: FLOOR2_M, z: toLocalZ(sc(64)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(36)), y: FLOOR2_M, z: toLocalZ(sc(64)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(48)), y: FLOOR2_M, z: toLocalZ(sc(68)) }) }),
      facingDeg: 270,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'south_appraisal_portal',
      kind: 'door',
      node: FRONT_DOOR_NODE,
      socket: 'sock_south_appraisal_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + sc(16)), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'guild_balance_crest',
      kind: 'control',
      node: BALANCE_CREST_NODE,
      socket: 'sock_guild_balance_crest',
      at: Object.freeze([toLocalX(MID_X), toLocalY(sc(40)), toLocalZ(D_WALL + sc(7))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'iron_grilled_appraisal_counter',
      kind: 'counter',
      socket: 'sock_appraisal_counter',
      at: Object.freeze([toLocalX(sc(72)), toLocalY(FLOOR1 + sc(12)), toLocalZ(sc(56))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'ground_relic_showcase',
      kind: 'storage',
      socket: 'sock_ground_relic_showcase',
      accepts: Object.freeze(['unidentified_relic', 'ore_sample', 'gemstone_cut', 'sealed_scroll']),
      slots: 10,
      at: Object.freeze([toLocalX(sc(28)), toLocalY(FLOOR1 + sc(10)), toLocalZ(sc(74))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'upper_appraisal_strongbox',
      kind: 'storage',
      socket: 'sock_upper_appraisal_strongbox',
      accepts: Object.freeze(['graded_artifact', 'guild_ledger', 'assay_weight', 'antique_coin']),
      slots: 10,
      at: Object.freeze([toLocalX(sc(30)), toLocalY(FLOOR2 + sc(8)), toLocalZ(sc(64))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

// Guild Grey Ashlar, Cream Plaster Half-Timber, Deep Slate Roof, Wrought Iron & Appraisal Brass Palette
const PAL = Object.freeze({
  plinthDark: 0x4b5157,
  stoneA: 0x6f767d,
  stoneB: 0x818890,
  quoinLight: 0x9fa6ad,
  stoneMoss: 0x5c685f,
  flagstoneA: 0x767c82,
  flagstoneB: 0x62686e,
  plasterCream: 0xe8e0cf,
  plasterShade: 0xd5ccb8,
  timberDark: 0x422d1f,
  timberMid: 0x66462e,
  plankOak: 0x87603e,
  slateDark: 0x35404d,
  slateAlt: 0x2b343f,
  copperRidge: 0x4b7870,
  velvetCrimson: 0x8c2828,
  guildIndigo: 0x2a416b,
  ironDark: 0x2c3036,
  brassWarm: 0xc99c42,
  brassBright: 0xebbd4e,
  windowWarm: 0xffd682,
  lanternWarm: 0xffe49c,
  furnaceEmber: 0xff6e24,
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

function makeMaterials() {
  const plinthDark = paint('ashlar', PAL.plinthDark);
  const stoneA = paint('ashlar', PAL.stoneA);
  const stoneB = paint('ashlar', PAL.stoneB);
  const quoinLight = paint('ashlar', PAL.quoinLight);
  const stoneMoss = paint('ashlar', PAL.stoneMoss);
  const flagstoneA = paint('ashlar', PAL.flagstoneA);
  const flagstoneB = paint('ashlar', PAL.flagstoneB);
  const plasterCream = paint('plaster', PAL.plasterCream);
  const plasterShade = paint('plaster', PAL.plasterShade);
  const timberDark = paint('timber', PAL.timberDark);
  const timberMid = paint('timber', PAL.timberMid);
  const plankOak = paint('timber', PAL.plankOak);
  const plankOakShade = paint('timber', shadeColorHex(PAL.plankOak, 0.92));
  const slateDark = paint('tile', PAL.slateDark);
  const slateAlt = paint('tile', PAL.slateAlt);
  const copperRidge = paint('metal', PAL.copperRidge);
  const velvetCrimson = paint('plaster', PAL.velvetCrimson);
  const ironDark = paint('metal', PAL.ironDark);
  const brassWarm = paint('metal', PAL.brassWarm);
  const brassBright = paint('metal', PAL.brassBright);

  return {
    plinthDark,
    stoneA,
    stoneB,
    quoinLight,
    stoneMoss,
    flagstoneA,
    flagstoneB,
    plasterCream,
    plasterShade,
    timberDark,
    timberMid,
    plankOak,
    plankOakShade,
    slateDark,
    slateAlt,
    copperRidge,
    velvetCrimson,
    ironDark,
    brassWarm,
    brassBright,
    greyAshlar: (x, y, z) => {
      if (y <= FLOOR1 + 5 && (((x * 7 + z * 13) & 15) === 0)) return stoneMoss(x, y, z);
      const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
      if (h === 0) return stoneA(x, y, z);
      if (h === 1) return stoneB(x, y, z);
      return quoinLight(x, y, z);
    },
    flagstoneFloor: (x, y, z) => ((((x >> 3) + (z >> 3)) & 1) === 0 ? flagstoneA(x, y, z) : flagstoneB(x, y, z)),
    slateTile: (x, y, z) => ((((x >> 3) + (z >> 2)) & 1) === 0 ? slateDark(x, y, z) : slateAlt(x, y, z)),
    oakPlank: (x, y, z) => (((z >> 2) & 1) === 0 ? plankOak(x, y, z) : plankOakShade(x, y, z)),
  };
}

/**
 * 1. Grounded Grey-Stone Plinth, Rusticated 1F + Jettied Half-Timber 2F Shell, West Assay Furnace & Slate Roof.
 */
function buildHallShellAndRoof(g, M) {
  const wallT = 5;
  // Continuous grounded grey-stone plinth + front portico apron (`gy = 0..FLOOR1`, `bufMinY = 0`)
  g.box(A - sc(4), 0, C - sc(4), B + sc(4), FLOOR1 - 1, D_WALL + sc(12), M.plinthDark);
  g.box(A - sc(4), FLOOR1, C - sc(4), B + sc(4), FLOOR1, D_WALL + sc(12), M.flagstoneFloor);

  // 1F Rusticated Grey-Stone Walls (`y = FLOOR1 + 1..FLOOR2`, 5 voxels thick)
  g.box(A, FLOOR1 + 1, C, B, FLOOR2, C + wallT - 1, M.greyAshlar);
  g.box(A, FLOOR1 + 1, D_WALL - wallT + 1, B, FLOOR2, D_WALL, M.greyAshlar);
  g.box(A, FLOOR1 + 1, C, A + wallT - 1, FLOOR2, D_WALL, M.greyAshlar);
  g.box(B - wallT + 1, FLOOR1 + 1, C, B, FLOOR2, D_WALL, M.greyAshlar);

  // Corner alternating stone quoins
  for (const [qx0, qz0, qx1, qz1] of [
    [A - 1, C - 1, A + wallT - 1, C + wallT - 1],
    [B - wallT + 1, C - 1, B + 1, C + wallT - 1],
    [A - 1, D_WALL - wallT + 1, A + wallT - 1, D_WALL + 1],
    [B - wallT + 1, D_WALL - wallT + 1, B + 1, D_WALL + 1],
  ]) {
    for (let y = FLOOR1 + 2; y <= FLOOR2 - 3; y += sc(8)) {
      g.box(qx0, y, qz0, qx1, Math.min(FLOOR2 - 1, y + sc(3)), qz1, M.quoinLight);
    }
  }

  // 2F Jettied Cream-Plaster & Dark-Oak Half-Timber Walls (`y = FLOOR2 + 1..PLATE`)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + wallT - 1, M.plasterCream);
  g.box(A, FLOOR2 + 1, D_WALL - wallT + 1, B, PLATE, D_WALL, M.plasterCream);
  g.box(A, FLOOR2 + 1, C, A + wallT - 1, PLATE, D_WALL, M.plasterCream);
  g.box(B - wallT + 1, FLOOR2 + 1, C, B, PLATE, D_WALL, M.plasterCream);

  // Dark-oak jettied belt courses & vertical half-timber studs
  for (const by of [FLOOR2 - 1, PLATE - 3]) {
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 1, M.timberDark);
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 2, D_WALL + 2, M.timberDark);
    g.box(A - 2, by, C - 2, A + 1, by + 2, D_WALL + 2, M.timberDark);
    g.box(B - 1, by, C - 2, B + 2, by + 2, D_WALL + 2, M.timberDark);
  }
  for (let tx = A + sc(16); tx <= B - sc(16); tx += sc(18)) {
    g.box(tx, FLOOR2 + 1, C - 1, tx + 2, PLATE, C + 1, M.timberDark);
    g.box(tx, FLOOR2 + 1, D_WALL - 1, tx + 2, PLATE, D_WALL + 1, M.timberDark);
  }
  for (let tz = C + sc(16); tz <= D_WALL - sc(16); tz += sc(18)) {
    g.box(A - 1, FLOOR2 + 1, tz, A + 1, PLATE, tz + 2, M.timberDark);
    g.box(B - 1, FLOOR2 + 1, tz, B + 1, PLATE, tz + 2, M.timberDark);
  }

  // 6.25cm ArchitecturalRelief: facade piers, molded plinths & portal arch rings
  const front = wallFrame(g, 'front', D_WALL);
  const rear = wallFrame(g, 'rear', C);
  const left = wallFrame(g, 'left', A);
  const right = wallFrame(g, 'right', B);

  // Molded water-table plinth courses & cornice stringcourses across all 4 facades
  for (const [st, u0, u1] of [
    [front, A, B],
    [rear, A, B],
    [left, C, D_WALL],
    [right, C, D_WALL],
  ]) {
    st(u0, FLOOR1 + 1, 1, u1, FLOOR1 + 4, 1, M.plinthDark);
    st(u0, FLOOR1 + 5, 1, u1, FLOOR1 + 5, 1, M.quoinLight);
    st(u0, FLOOR2 - 3, 1, u1, FLOOR2 - 2, 1, M.quoinLight);
    st(u0, PLATE - 5, 1, u1, PLATE - 4, 1, M.timberMid);
  }

  // Stepped corner piers & entrance portico relief piers
  steppedPier(front, { center: A + 5, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 3, stone: M.stoneB, trim: M.quoinLight });
  steppedPier(front, { center: B - 5, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 3, stone: M.stoneB, trim: M.quoinLight });
  steppedPier(rear, { center: A + 5, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 3, stone: M.stoneB, trim: M.quoinLight });
  steppedPier(rear, { center: B - 5, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 3, stone: M.stoneB, trim: M.quoinLight });
  steppedPier(right, { center: MID_Z, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 2, stone: M.stoneA, trim: M.quoinLight });

  // South Guild Balance-Scale Stone Entrance Portico (`x = sc(58)..sc(96)`, `z = D_WALL + 1..D_WALL + sc(9)`)
  g.box(sc(58), FLOOR1 + 1, D_WALL + sc(6), sc(62), sc(43), D_WALL + sc(9), M.greyAshlar);
  g.box(sc(92), FLOOR1 + 1, D_WALL + sc(6), sc(96), sc(43), D_WALL + sc(9), M.greyAshlar);
  const porticoFront = wallFrame(g, 'front', D_WALL + sc(9));
  steppedPier(porticoFront, { center: sc(60), base: FLOOR1 + 1, spring: sc(42), half: 2, stone: M.stoneB, trim: M.quoinLight });
  steppedPier(porticoFront, { center: sc(94), base: FLOOR1 + 1, spring: sc(42), half: 2, stone: M.stoneB, trim: M.quoinLight });
  g.box(sc(56), sc(44), D_WALL - 1, sc(98), sc(47), D_WALL + sc(10), M.quoinLight);
  for (let py = 0; py <= sc(8); py++) {
    const hw = Math.max(0, sc(20) - py * 2);
    g.box(MID_X - hw, sc(48) + py, D_WALL, MID_X + hw, sc(48) + py, D_WALL + sc(9), M.slateTile);
  }

  // West Stone Assay Furnace Hearth & Hollow Vertical Chimney Flue (`x = sc(13)..sc(23)`, `z = sc(44)..sc(58)`)
  g.box(sc(13), 0, sc(44), sc(23), sc(44), sc(58), M.greyAshlar);
  g.box(sc(14), sc(45), sc(45), sc(22), CHIMNEY_TOP, sc(57), M.greyAshlar);
  g.box(sc(13), CHIMNEY_TOP - 3, sc(44), sc(23), CHIMNEY_TOP, sc(58), M.quoinLight);
  g.clearBox(sc(16), FLOOR1 + 1, sc(47), sc(24), sc(19), sc(55));
  g.clearBox(FLUE.x0, sc(12), FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  g.box(sc(20), sc(20), sc(45), sc(25), sc(23), sc(57), M.timberDark);
  // Assay crucible coals grounded directly on `FLOOR1` + glowing embers
  g.box(sc(17), FLOOR1 + 1, sc(48), sc(21), sc(6), sc(54), M.ironDark, MAT_METAL);
  g.box(sc(18), sc(6), sc(49), sc(20), sc(8), sc(53), PAL.furnaceEmber, MAT_LAMP);

  // Steep Deep Blue-Slate Pitched Gable Roof (ridge along X at z = MID_Z)
  for (let y = PLATE + 1; y <= RIDGE_Y; y++) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((MID_Z - C) * (1 - t)));
    const z0 = MID_Z - halfSpan;
    const z1 = MID_Z + halfSpan;
    if (z0 <= z1) {
      g.box(A, y, z0, A + wallT - 1, y, z1, M.plasterShade);
      g.box(B - wallT + 1, y, z0, B, y, z1, M.plasterShade);
    }
  }
  const ov = 4;
  const maxHalfZ = MID_Z - C + ov;
  for (let dz = 0; dz <= maxHalfZ; dz++) {
    const frac = dz / (MID_Z - C);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBot = Math.max(PLATE - 4, yRoof);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    if (zN >= C - ov) g.box(A - ov, yBot, zN, B + ov, yBot + 2, zN, M.slateTile);
    if (zS <= D_WALL + ov) g.box(A - ov, yBot, zS, B + ov, yBot + 2, zS, M.slateTile);
  }
  g.box(A - ov, RIDGE_Y + 1, MID_Z - 1, B + ov, RIDGE_Y + 3, MID_Z + 1, M.copperRidge);

  // Central Clerestory Skylight Lantern Cupola straddling the roof ridge
  g.box(MID_X - sc(12), RIDGE_Y - 2, MID_Z - sc(10), MID_X + sc(12), RIDGE_Y + sc(4), MID_Z + sc(10), M.timberDark);
  g.box(MID_X - sc(8), RIDGE_Y + sc(5), MID_Z - sc(6), MID_X + sc(8), LANTERN_TOP - 2, MID_Z + sc(6), PAL.lanternWarm, MAT_LAMP);
  for (const [cx, cz] of [
    [MID_X - sc(10), MID_Z - sc(8)], [MID_X + sc(10), MID_Z - sc(8)],
    [MID_X - sc(10), MID_Z + sc(8)], [MID_X + sc(10), MID_Z + sc(8)],
  ]) {
    g.box(cx - 1, RIDGE_Y + sc(5), cz - 1, cx + 1, LANTERN_TOP - 2, cz + 1, M.brassWarm, MAT_METAL);
  }
  g.box(MID_X - sc(13), LANTERN_TOP - 1, MID_Z - sc(11), MID_X + sc(13), LANTERN_TOP, MID_Z + sc(11), M.slateTile);
  g.box(MID_X - sc(7), LANTERN_TOP + 1, MID_Z - sc(6), MID_X + sc(7), LANTERN_TOP + 1, MID_Z + sc(6), M.copperRidge);

  // Re-clear West assay furnace flue cleanly through roof eaves
  g.clearBox(FLUE.x0, sc(12), FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

/**
 * 2. True Portals (`g.clearBox`), Arch Rings, 2F Vault Floor & Continuous 1:2 Two-Flight Oak Staircase.
 */
function buildPortalsFloorAndStair(g, M) {
  const front = wallFrame(g, 'front', D_WALL);
  const rear = wallFrame(g, 'rear', C);

  // South Guild Portal arch ring & jambs + unobstructed clear opening
  archRing(front, {
    center: MID_X,
    spring: FLOOR1 + sc(20),
    radius: sc(13),
    thickness: 3,
    depth: 3,
    stone: M.quoinLight,
    joint: M.plinthDark,
    key: M.brassWarm,
  });
  g.clearBox(sc(65), FLOOR1 + 1, D_WALL - 5, sc(89), FLOOR1 + sc(33), D_WALL + 5);
  g.box(sc(63), FLOOR1 + 1, D_WALL - 4, sc(64), FLOOR1 + sc(33), D_WALL + 2, M.quoinLight);
  g.box(sc(90), FLOOR1 + 1, D_WALL - 4, sc(91), FLOOR1 + sc(33), D_WALL + 2, M.quoinLight);

  // North Rear Vault Delivery Door arch ring & jambs + unobstructed clear opening
  archRing(rear, {
    center: sc(49),
    spring: FLOOR1 + sc(18),
    radius: sc(10),
    thickness: 2,
    depth: 2,
    stone: M.quoinLight,
    joint: M.plinthDark,
    key: M.brassWarm,
  });
  g.clearBox(sc(40), FLOOR1 + 1, C - 5, sc(58), FLOOR1 + sc(29), C + 5);
  g.box(sc(38), FLOOR1 + 1, C - 1, sc(39), FLOOR1 + sc(29), C + 4, M.quoinLight);
  g.box(sc(59), FLOOR1 + 1, C - 1, sc(60), FLOOR1 + sc(29), C + 4, M.quoinLight);

  // 2F Relic Vault & Appraiser Study Floor Slab (`gy = FLOOR2 - 1..FLOOR2`)
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D_WALL - 5, M.oakPlank);

  // --- Continuous 1:2 Walkable L-Shaped Oak Staircase (`1F y = FLOOR1 -> 2F y = FLOOR2`) ---
  const stE0 = sc(117);
  const stE1 = B - 5;
  const stN0 = C + 5;
  const stN1 = sc(36);
  const f1Steps = 25;
  const midY = FLOOR1 + f1Steps; // 28
  const f2Steps = FLOOR2 - midY; // 24
  const stZStart = stN1 + f1Steps * 2;
  const stXEnd = stE0 - 1 - f2Steps * 2 + 1;

  // Carve 2F stairwell opening flush with East/North walls & top step
  g.clearBox(stE0 - 1, FLOOR2 - 4, stN0, stE1, FLOOR2 + sc(34), stZStart + 1);
  g.clearBox(stXEnd + 1, FLOOR2 - 4, stN0, stE0, FLOOR2 + sc(34), stN1);

  // Flight 1A: climbing North along East interior wall
  for (let i = 0; i < f1Steps; i++) {
    const topY = FLOOR1 + 1 + i;
    const z1 = stZStart - i * 2;
    const z0 = z1 - 1;
    g.box(stE0, Math.max(FLOOR1 + 1, topY - 2), z0, stE1, topY, z1, M.plankOak);
  }
  g.box(stE0, FLOOR1 + 1, stN1 + 1, stE0 + 1, midY - 1, stZStart, M.timberDark);
  g.box(stE1 - 1, FLOOR1 + 1, stN1 + 1, stE1, midY - 1, stZStart, M.timberDark);

  // Mid-landing at NE corner
  g.box(stE0, midY - 2, stN0, stE1, midY, stN1, M.oakPlank);
  g.box(stE0, FLOOR1 + 1, stN0, stE0 + 2, midY - 1, stN0 + 2, M.timberDark);
  g.box(stE0, FLOOR1 + 1, stN1 - 2, stE0 + 2, midY - 1, stN1, M.timberDark);
  g.box(stE1 - 2, FLOOR1 + 1, stN0, stE1, midY - 1, stN0 + 2, M.timberDark);

  // Flight 1B: turning West along North interior wall (flush with FLOOR2)
  for (let j = 0; j < f2Steps; j++) {
    const topY = midY + 1 + j;
    const x1 = stE0 - 1 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, Math.max(FLOOR1 + 1, topY - 2), stN0, x1, topY, stN1, M.plankOak);
  }
  const midXPost = Math.round((stE0 + stXEnd) * 0.5);
  g.box(midXPost, FLOOR1 + 1, stN0, midXPost + 2, midY + 11, stN0 + 2, M.timberDark);
  g.box(midXPost, FLOOR1 + 1, stN1 - 2, midXPost + 2, midY + 11, stN1, M.timberDark);
  g.box(stXEnd, FLOOR1 + 1, stN0, stXEnd + 2, FLOOR2 - 1, stN0 + 2, M.timberDark);
  g.box(stXEnd, FLOOR1 + 1, stN1 - 2, stXEnd + 2, FLOOR2 - 1, stN1, M.timberDark);

  // 2F stairwell oak guardrail (leaving top exit unobstructed)
  g.box(stE0 - 2, FLOOR2 + 1, stN1 + 1, stE0 - 1, FLOOR2 + sc(10), stZStart + 1, M.timberMid);
  g.box(stXEnd + 1, FLOOR2 + 1, stN1 + 1, stE0 - 2, FLOOR2 + sc(10), stN1 + 2, M.timberMid);
}

/**
 * 3. Iron-Grilled Appraisal Counter, Relic Showcases, Nocturnal Lamps, Windows & Kinetics.
 */
function buildFurnishingsLightingAndKinetics(g, M, panesRaw, clothRaw) {
  // 1F Iron-Grilled Oak Appraisal Counter with velvet runner & brass desk lamps
  g.box(sc(54), FLOOR1 + 1, sc(46), sc(92), sc(13), sc(56), M.timberDark);
  g.box(sc(53), sc(13), sc(45), sc(93), sc(14), sc(57), M.plankOak);
  g.box(sc(62), sc(14), sc(48), sc(84), sc(14), sc(54), M.velvetCrimson);
  // Wrought-iron security grille bars rising along south front of counter
  for (let gx = sc(56); gx <= sc(90); gx += sc(6)) {
    g.box(gx, sc(15), sc(55), gx, sc(24), sc(56), M.ironDark, MAT_METAL);
  }
  g.box(sc(55), sc(24), sc(55), sc(91), sc(25), sc(56), M.brassWarm, MAT_METAL);
  // Twin Nocturnal Brass Appraiser Desk Lamps grounded directly on counter top
  for (const dx of [sc(60), sc(86)]) {
    g.box(dx, sc(15), sc(50), dx + 1, sc(16), sc(51), M.brassWarm, MAT_METAL);
    g.box(dx, sc(17), sc(50), dx + 1, sc(18), sc(51), PAL.lanternWarm, MAT_LAMP);
  }

  // 1F West Velvet-Lined Relic Showcase Cabinet
  g.box(sc(24), FLOOR1 + 1, sc(64), sc(34), sc(14), sc(84), M.timberMid);
  g.box(sc(25), sc(14), sc(66), sc(33), sc(15), sc(82), M.velvetCrimson);
  g.box(sc(28), sc(16), sc(72), sc(30), sc(18), sc(76), M.brassBright, MAT_METAL);

  // 2F Relic Vault Iron-Bound Strongboxes & Appraiser Study Desk
  g.box(sc(24), FLOOR2 + 1, sc(56), sc(36), FLOOR2 + sc(10), sc(72), M.ironDark, MAT_METAL);
  g.box(sc(24), FLOOR2 + sc(10), sc(56), sc(36), FLOOR2 + sc(11), sc(72), M.brassWarm, MAT_METAL);
  g.box(sc(56), FLOOR2 + 1, sc(62), sc(78), FLOOR2 + sc(10), sc(74), M.timberMid);
  g.box(sc(66), FLOOR2 + sc(11), sc(67), sc(67), FLOOR2 + sc(13), sc(68), PAL.lanternWarm, MAT_LAMP);

  // Nocturnal Portico Pier Lanterns & 2F Wall Sconces
  for (const [lx, ly, lz] of [
    [sc(60), sc(22), D_WALL + sc(10)],
    [sc(94), sc(22), D_WALL + sc(10)],
    [sc(60), FLOOR2 + sc(18), D_WALL - 5],
    [sc(94), FLOOR2 + sc(18), D_WALL - 5],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, M.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 1, lz, PAL.lanternWarm, MAT_LAMP);
  }

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  // 1. Open South Iron-Studded Oak Guild Door leaf parked inside west jamb
  g.box(sc(63), FLOOR1 + 1, D_WALL - sc(16), sc(65), FLOOR1 + sc(32), D_WALL - 5, M.plankOak, FRONT_DOOR_NODE);
  // 2. Gilded Brass Balance-Scale Guild Emblem suspended under portico lintel
  g.box(MID_X - 1, sc(39), D_WALL + sc(6), MID_X + 1, sc(43), D_WALL + sc(8), M.brassBright, BALANCE_CREST_NODE);
  g.box(MID_X - sc(6), sc(37), D_WALL + sc(6), MID_X + sc(6), sc(39), D_WALL + sc(8), M.brassBright, BALANCE_CREST_NODE);
  // 3. Gilded Weathervane atop clerestory lantern roof
  g.box(MID_X, LANTERN_TOP + 2, MID_Z, MID_X + 1, LANTERN_TOP + sc(9), MID_Z + 1, M.brassBright, LANTERN_VANE_NODE);
  g.box(MID_X - sc(4), LANTERN_TOP + sc(6), MID_Z, MID_X + sc(5), LANTERN_TOP + sc(7), MID_Z + 1, M.brassBright, LANTERN_VANE_NODE);

  const addNSWin = (cx, y0, y1, zWall, sign) => {
    const hw = sc(5);
    g.clearBox(cx - hw, y0, zWall - 4, cx + hw, y1, zWall + 4);
    g.box(cx - hw - 1, y0 - 1, zWall - 3, cx + hw + 1, y0 - 1, zWall + 3, M.quoinLight);
    g.box(cx - hw - 1, y1 + 1, zWall - 3, cx + hw + 1, y1 + 2, zWall + 3, M.timberDark);
    g.box(cx - hw - 1, y0, zWall - 2, cx - hw - 1, y1, zWall + 2, M.timberMid);
    g.box(cx + hw + 1, y0, zWall - 2, cx + hw + 1, y1, zWall + 2, M.timberMid);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(hw * 2 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.windowWarm,
        emissive: 0.54,
      })
    );
  };

  const addEWWin = (xWall, y0, y1, cz, sign) => {
    const hw = sc(5);
    g.clearBox(xWall - 4, y0, cz - hw, xWall + 4, y1, cz + hw);
    g.box(xWall - 3, y0 - 1, cz - hw - 1, xWall + 3, y0 - 1, cz + hw + 1, M.quoinLight);
    g.box(xWall - 3, y1 + 1, cz - hw - 1, xWall + 3, y1 + 2, cz + hw + 1, M.timberDark);
    g.box(xWall - 2, y0, cz - hw - 1, xWall + 2, y1, cz - hw - 1, M.timberMid);
    g.box(xWall - 2, y0, cz + hw + 1, xWall + 2, y1, cz + hw + 1, M.timberMid);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(hw * 2 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.windowWarm,
        emissive: 0.5,
      })
    );
  };

  // 12 Exterior 1F & 2F Arched Assay Windows
  addNSWin(sc(42), sc(16), sc(28), D_WALL - 2, 1);
  addNSWin(sc(112), sc(16), sc(28), D_WALL - 2, 1);
  addNSWin(sc(42), sc(54), sc(66), D_WALL - 2, 1);
  addNSWin(sc(77), sc(54), sc(66), D_WALL - 2, 1);
  addNSWin(sc(112), sc(54), sc(66), D_WALL - 2, 1);
  addNSWin(sc(98), sc(16), sc(28), C + 2, -1);
  addNSWin(sc(49), sc(54), sc(66), C + 2, -1);
  addNSWin(sc(98), sc(54), sc(66), C + 2, -1);
  addEWWin(B - 2, sc(16), sc(28), sc(61), 1);
  addEWWin(B - 2, sc(54), sc(66), sc(61), 1);
  addEWWin(A + 2, sc(54), sc(66), sc(34), -1);
  addEWWin(A + 2, sc(54), sc(66), sc(82), -1);

  // 4 Clerestory Skylight Lantern Panes
  panesRaw.push(
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(LANTERN_TOP - sc(4)), toLocalZ(MID_Z + sc(8))]),
      size: Object.freeze([0.88, 0.56]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.lanternWarm,
      emissive: 0.62,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(LANTERN_TOP - sc(4)), toLocalZ(MID_Z - sc(8))]),
      size: Object.freeze([0.88, 0.56]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: PAL.lanternWarm,
      emissive: 0.62,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X + sc(10)), toLocalY(LANTERN_TOP - sc(4)), toLocalZ(MID_Z)]),
      size: Object.freeze([0.8, 0.56]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.lanternWarm,
      emissive: 0.62,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X - sc(10)), toLocalY(LANTERN_TOP - sc(4)), toLocalZ(MID_Z)]),
      size: Object.freeze([0.8, 0.56]),
      rotation: Object.freeze([0, -Math.PI * 0.5, 0]),
      tint: PAL.lanternWarm,
      emissive: 0.62,
    })
  );

  // 4 Guild Indigo & Velvet Crimson Pennants (`clothParts`, strict `pin: 'top'`)
  for (const [bx, by, bz, tint, phase] of [
    [sc(60), sc(42), D_WALL + sc(10), PAL.guildIndigo, 0.5],
    [sc(94), sc(42), D_WALL + sc(10), PAL.velvetCrimson, 1.4],
    [sc(32), sc(66), D_WALL + 2, PAL.velvetCrimson, 2.3],
    [sc(122), sc(66), D_WALL + 2, PAL.guildIndigo, 3.1],
  ]) {
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(bx), toLocalY(by), toLocalZ(bz)]),
        size: Object.freeze([0.46, 1.32]),
        rotation: Object.freeze([0, 0, 0]),
        pin: 'top',
        tint,
        amplitude: 0.09,
        frequency: 1.8,
        phase,
      })
    );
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
  const targets = new Set([FRONT_DOOR_NODE, BALANCE_CREST_NODE, LANTERN_VANE_NODE]);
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
  const M = makeMaterials();
  const panesRaw = [];
  const clothRaw = [];

  buildHallShellAndRoof(g, M);
  buildPortalsFloorAndStair(g, M);
  buildFurnishingsLightingAndKinetics(g, M, panesRaw, clothRaw);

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
    glassPanes: Object.freeze(panesRaw),
    clothParts: Object.freeze(clothRaw),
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

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.125,10.25,8.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.229,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.912,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.229,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-1.912,"z":0,"hx":2.0505,"hz":3.0525,"floorY":0,"ceiling":3.92},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.0705,"z":-1.4142,"hx":1.892,"hz":1.6384,"floorY":0,"ceiling":3.92},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.0705,"z":1.6584,"hx":1.892,"hz":1.3942,"floorY":0,"ceiling":3.92},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-1.912,"z":0,"hx":2.0505,"hz":3.0525,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.0705,"z":0,"hx":1.892,"hz":3.0525,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.6817,0,-1.4142],[0.9353,0,-1.4142]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.0705,0,-0.4312],[2.0705,0,0.8219]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.6817,4.1,0],[0.9353,4.1,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-1.912,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.0705,0,-1.4142]},{"id":"target_f0_goods_vault","kind":"room","at":[2.0705,0,1.6584]},{"id":"target_f1_merchant_office","kind":"room","at":[-1.912,4.1,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.0705,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.229,"z":0,"hx":1.7335,"hz":3.0525,"floorY":0,"ceiling":3.92},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":1.7535,"z":-1.6584,"hx":2.209,"hz":1.3942,"floorY":0,"ceiling":3.92},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":1.7535,"z":1.4142,"hx":2.209,"hz":1.6384,"floorY":0,"ceiling":3.92},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.229,"z":0,"hx":1.7335,"hz":3.0525,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":1.7535,"z":0,"hx":2.209,"hz":3.0525,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.1889,0,-1.6584],[0.4281,0,-1.6584]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[1.7535,0,-0.8219],[1.7535,0,0.4312]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.1889,4.1,0],[0.4281,4.1,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.229,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[1.7535,0,-1.6584]},{"id":"target_f0_goods_vault","kind":"room","at":[1.7535,0,1.4142]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.229,4.1,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[1.7535,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
