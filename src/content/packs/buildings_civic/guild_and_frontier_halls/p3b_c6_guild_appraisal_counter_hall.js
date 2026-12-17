/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_appraisal_counter_hall.js
 * Phase 3 Wave P3B23 Seat 2 Dedicated Architecture Module:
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
 *     1F Appraisal Counter Hall (`+0.16m`) to 2F Relic Vault & Study (`+3.28m`) with >= 2.0m
 *     headroom throughout.
 *  3. Nocturnal warm brass appraiser desk lamps, portico pier lanterns, clerestory lantern glow,
 *     assay hearth embers (`emissive_lamp`), 16 arched & skylight `glassPanes`, 4 guild pennants
 *     (`clothParts`, strict `pin: 'top'`), 3 named submesh `kineticParts`, `storageProfile`
 *     (`kind` + exact `slots` sum = 20), and full top-level static exports passing
 *     `readAtomicSpec(entry)` without invoking `build()`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_appraisal_counter_hall';

const VS = 0.08;
const W = 152;
const H = 128;
const D = 128;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main Guild Appraisal Hall Footprint (x = 20..134, z = 18..104)
const A = 20;
const B = 134;
const C = 18;
const D_WALL = 104;
const MID_X = 77;
const MID_Z = 61;

const FLOOR1 = 2; // +0.16m 1F appraisal counter hall
const FLOOR2 = 41; // +3.28m 2F relic vault & appraiser study
const PLATE = 80; // +6.40m slate roof eaves plate
const RIDGE_Y = 106; // +8.48m pitched slate roof ridge
const LANTERN_TOP = 118; // +9.44m central clerestory skylight lantern top
const CHIMNEY_TOP = 120; // +9.60m west assay furnace chimney crown

// West stone assay furnace hollow vertical smoke flue
const FLUE = Object.freeze({ x0: 15, x1: 18, z0: 49, z1: 53, topY: CHIMNEY_TOP + 2 });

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
  positionMeters: Object.freeze([toLocalX(19), toLocalY(6), toLocalZ(51)]),
  flueExitMeters: Object.freeze([toLocalX(16.5), toLocalY(FLUE.topY), toLocalZ(51)]),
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
  doorClearWidthM: +(25 * VS).toFixed(4),
  doorClearHeightM: +(33 * VS).toFixed(4),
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
    width: +(25 * VS).toFixed(4),
    height: +(33 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 25,
    heightCells: 33,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_guild_appraisal_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 25,
      heightCells: 33,
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(33 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_vault_delivery_door',
      wall: 'north',
      cellX: 49,
      cellY: FLOOR1,
      cellZ: C,
      widthCells: 19,
      heightCells: 29,
      clearWidthM: +(19 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(4),
    +((D_WALL - C - 8) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'east_l_oak_appraisal_stair_1f_to_2f',
      fromRoom: 'ground_appraisal_counter_hall_1f',
      toRoom: 'upper_relic_vault_study_2f',
      clearWidthM: +(14 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'west_assay_furnace_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX(16.5), y: toLocalY(6), z: toLocalZ(51) }),
    outlet: Object.freeze({ x: toLocalX(16.5), y: toLocalY(FLUE.topY), z: toLocalZ(51) }),
  }),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_appraisal_counter_hall_1f',
      name: '一层铁栏鉴定柜台大厅与宝物展示区',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR1_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: FLOOR2_M, z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'upper_relic_vault_study_2f',
      name: '二层珍品库房与鉴定师书房',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR2_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 4) }),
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
    pivot: Object.freeze([toLocalX(65), toLocalY(3), toLocalZ(D_WALL - 2)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.7,
  }),
  Object.freeze({
    id: 'appraisal_balance_crest',
    node: BALANCE_CREST_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(43), toLocalZ(D_WALL + 7)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_guild_balance_crest',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 8) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 14) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_appraisal_counter',
      kind: 'counter',
      position: Object.freeze({ x: toLocalX(72), y: FLOOR1_M, z: toLocalZ(60) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(72), y: FLOOR1_M, z: toLocalZ(70) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(72), y: FLOOR1_M, z: toLocalZ(60) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(72), y: FLOOR1_M, z: toLocalZ(72) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_ground_relic_showcase',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(34), y: FLOOR1_M, z: toLocalZ(74) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: FLOOR1_M, z: toLocalZ(74) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(34), y: FLOOR1_M, z: toLocalZ(74) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: FLOOR1_M, z: toLocalZ(78) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_upper_appraisal_strongbox',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(36), y: FLOOR2_M, z: toLocalZ(64) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: FLOOR2_M, z: toLocalZ(64) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: FLOOR2_M, z: toLocalZ(64) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: FLOOR2_M, z: toLocalZ(68) }) }),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 16), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'guild_balance_crest',
      kind: 'control',
      node: BALANCE_CREST_NODE,
      socket: 'sock_guild_balance_crest',
      at: Object.freeze([toLocalX(MID_X), toLocalY(40), toLocalZ(D_WALL + 7)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'iron_grilled_appraisal_counter',
      kind: 'counter',
      socket: 'sock_appraisal_counter',
      at: Object.freeze([toLocalX(72), toLocalY(FLOOR1 + 12), toLocalZ(56)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'ground_relic_showcase',
      kind: 'storage',
      socket: 'sock_ground_relic_showcase',
      accepts: Object.freeze(['unidentified_relic', 'ore_sample', 'gemstone_cut', 'sealed_scroll']),
      slots: 10,
      at: Object.freeze([toLocalX(28), toLocalY(FLOOR1 + 10), toLocalZ(74)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'upper_appraisal_strongbox',
      kind: 'storage',
      socket: 'sock_upper_appraisal_strongbox',
      accepts: Object.freeze(['graded_artifact', 'guild_ledger', 'assay_weight', 'antique_coin']),
      slots: 10,
      at: Object.freeze([toLocalX(30), toLocalY(FLOOR2 + 8), toLocalZ(64)]),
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

function greyAshlar(x, y, z) {
  const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
  if (h === 0) return PAL.stoneA;
  if (h === 1) return PAL.stoneB;
  return PAL.quoinLight;
}

function flagstoneFloor(x, _y, z) {
  return (((x >> 3) + (z >> 3)) & 1) === 0 ? PAL.flagstoneA : PAL.flagstoneB;
}

function slateTile(x, _y, z) {
  return (((x >> 3) + (z >> 2)) & 1) === 0 ? PAL.slateDark : PAL.slateAlt;
}

function oakPlank(_x, _y, z) {
  return ((z >> 2) & 1) === 0 ? PAL.plankOak : shadeColorHex(PAL.plankOak, 0.92);
}

/**
 * 1. Grounded Grey-Stone Plinth, Rusticated 1F + Jettied Half-Timber 2F Shell, West Assay Furnace & Slate Roof.
 */
function buildHallShellAndRoof(g) {
  // Continuous grounded grey-stone plinth + front portico apron (`gy = 0..2`, `bufMinY = 0`)
  g.box(A - 4, 0, C - 4, B + 4, 1, D_WALL + 12, PAL.plinthDark);
  g.box(A - 4, 2, C - 4, B + 4, 2, D_WALL + 12, flagstoneFloor);

  // 1F Rusticated Grey-Stone Walls (`y = 3..FLOOR2`, 4 voxels thick)
  g.box(A, 3, C, B, FLOOR2, C + 3, greyAshlar);
  g.box(A, 3, D_WALL - 3, B, FLOOR2, D_WALL, greyAshlar);
  g.box(A, 3, C, A + 3, FLOOR2, D_WALL, greyAshlar);
  g.box(B - 3, 3, C, B, FLOOR2, D_WALL, greyAshlar);

  // Corner alternating stone quoins
  for (const [qx0, qz0, qx1, qz1] of [
    [A - 1, C - 1, A + 3, C + 3],
    [B - 3, C - 1, B + 1, C + 3],
    [A - 1, D_WALL - 3, A + 3, D_WALL + 1],
    [B - 3, D_WALL - 3, B + 1, D_WALL + 1],
  ]) {
    for (let y = 4; y <= FLOOR2 - 2; y += 8) {
      g.box(qx0, y, qz0, qx1, y + 3, qz1, PAL.quoinLight);
    }
  }

  // 2F Jettied Cream-Plaster & Dark-Oak Half-Timber Walls (`y = FLOOR2 + 1..PLATE`)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 3, PAL.plasterCream);
  g.box(A, FLOOR2 + 1, D_WALL - 3, B, PLATE, D_WALL, PAL.plasterCream);
  g.box(A, FLOOR2 + 1, C, A + 3, PLATE, D_WALL, PAL.plasterCream);
  g.box(B - 3, FLOOR2 + 1, C, B, PLATE, D_WALL, PAL.plasterCream);

  // Dark-oak jettied belt courses & vertical half-timber studs
  for (const by of [FLOOR2 - 1, PLATE - 2]) {
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 1, PAL.timberDark);
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 2, D_WALL + 2, PAL.timberDark);
    g.box(A - 2, by, C - 2, A + 1, by + 2, D_WALL + 2, PAL.timberDark);
    g.box(B - 1, by, C - 2, B + 2, by + 2, D_WALL + 2, PAL.timberDark);
  }
  for (let tx = A + 16; tx <= B - 16; tx += 18) {
    g.box(tx, FLOOR2 + 1, C - 1, tx + 2, PLATE, C + 1, PAL.timberDark);
    g.box(tx, FLOOR2 + 1, D_WALL - 1, tx + 2, PLATE, D_WALL + 1, PAL.timberDark);
  }
  for (let tz = C + 16; tz <= D_WALL - 16; tz += 18) {
    g.box(A - 1, FLOOR2 + 1, tz, A + 1, PLATE, tz + 2, PAL.timberDark);
    g.box(B - 1, FLOOR2 + 1, tz, B + 1, PLATE, tz + 2, PAL.timberDark);
  }

  // South Guild Balance-Scale Stone Entrance Portico (`x = 58..96`, `z = D_WALL + 1..D_WALL + 9`)
  g.box(58, 3, D_WALL + 6, 62, 43, D_WALL + 9, greyAshlar);
  g.box(92, 3, D_WALL + 6, 96, 43, D_WALL + 9, greyAshlar);
  g.box(56, 44, D_WALL - 1, 98, 47, D_WALL + 10, PAL.quoinLight);
  for (let py = 0; py <= 8; py++) {
    const hw = Math.max(0, 20 - py * 2);
    g.box(MID_X - hw, 48 + py, D_WALL, MID_X + hw, 48 + py, D_WALL + 9, slateTile);
  }

  // West Stone Assay Furnace Hearth & Hollow Vertical Chimney Flue (`x = 13..23`, `z = 44..58`)
  g.box(13, 0, 44, 23, 44, 58, greyAshlar);
  g.box(14, 45, 45, 22, CHIMNEY_TOP, 57, greyAshlar);
  g.box(13, CHIMNEY_TOP - 2, 44, 23, CHIMNEY_TOP, 58, PAL.quoinLight);
  g.clearBox(16, 3, 47, 24, 19, 55);
  g.clearBox(FLUE.x0, 12, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  g.box(20, 20, 45, 25, 23, 57, PAL.timberDark);
  // Assay crucible coals grounded directly on `y = 2` (`y = 3..6`) + glowing embers (`y = 6..8`)
  g.box(17, 3, 48, 21, 6, 54, PAL.ironDark, MAT_METAL);
  g.box(18, 6, 49, 20, 8, 53, PAL.furnaceEmber, MAT_LAMP);

  // Steep Deep Blue-Slate Pitched Gable Roof (ridge along X at z = MID_Z = 61)
  for (let y = PLATE + 1; y <= RIDGE_Y; y++) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((MID_Z - C) * (1 - t)));
    const z0 = MID_Z - halfSpan;
    const z1 = MID_Z + halfSpan;
    if (z0 <= z1) {
      g.box(A, y, z0, A + 3, y, z1, PAL.plasterShade);
      g.box(B - 3, y, z0, B, y, z1, PAL.plasterShade);
    }
  }
  const ov = 3;
  const maxHalfZ = MID_Z - C + ov;
  for (let dz = 0; dz <= maxHalfZ; dz++) {
    const frac = dz / (MID_Z - C);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBot = Math.max(PLATE - 3, yRoof);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    if (zN >= C - ov) g.box(A - ov, yBot, zN, B + ov, yBot + 2, zN, slateTile);
    if (zS <= D_WALL + ov) g.box(A - ov, yBot, zS, B + ov, yBot + 2, zS, slateTile);
  }
  g.box(A - ov, RIDGE_Y + 1, MID_Z - 1, B + ov, RIDGE_Y + 3, MID_Z + 1, PAL.copperRidge);

  // Central Clerestory Skylight Lantern Cupola straddling the roof ridge (`y = RIDGE_Y - 2..LANTERN_TOP`)
  g.box(MID_X - 12, RIDGE_Y - 2, MID_Z - 10, MID_X + 12, RIDGE_Y + 4, MID_Z + 10, PAL.timberDark);
  g.box(MID_X - 8, RIDGE_Y + 5, MID_Z - 6, MID_X + 8, LANTERN_TOP - 2, MID_Z + 6, PAL.lanternWarm, MAT_LAMP);
  for (const [cx, cz] of [
    [MID_X - 10, MID_Z - 8], [MID_X + 10, MID_Z - 8],
    [MID_X - 10, MID_Z + 8], [MID_X + 10, MID_Z + 8],
  ]) {
    g.box(cx - 1, RIDGE_Y + 5, cz - 1, cx + 1, LANTERN_TOP - 2, cz + 1, PAL.brassWarm, MAT_METAL);
  }
  g.box(MID_X - 13, LANTERN_TOP - 1, MID_Z - 11, MID_X + 13, LANTERN_TOP, MID_Z + 11, slateTile);
  g.box(MID_X - 7, LANTERN_TOP + 1, MID_Z - 6, MID_X + 7, LANTERN_TOP + 1, MID_Z + 6, PAL.copperRidge);

  // Re-clear West assay furnace flue cleanly through roof eaves
  g.clearBox(FLUE.x0, 12, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

/**
 * 2. True Portals (`g.clearBox`), 2F Vault Floor & Continuous 1:2 Two-Flight Oak Staircase.
 */
function buildPortalsFloorAndStair(g) {
  // Carve South Guild Portal (`x = 65..89`, `y = 3..35`, 2.00m x 2.64m, zero glass)
  g.clearBox(65, 3, D_WALL - 4, 89, 35, D_WALL + 4);
  g.box(63, 3, D_WALL - 3, 64, 35, D_WALL + 2, PAL.quoinLight);
  g.box(90, 3, D_WALL - 3, 91, 35, D_WALL + 2, PAL.quoinLight);
  g.box(63, 36, D_WALL - 3, 91, 38, D_WALL + 2, PAL.quoinLight);

  // Carve North Rear Vault Delivery Door (`x = 40..58`, `y = 3..31`, 1.52m x 2.32m, zero glass)
  g.clearBox(40, 3, C - 4, 58, 31, C + 4);
  g.box(38, 3, C - 1, 39, 31, C + 3, PAL.quoinLight);
  g.box(59, 3, C - 1, 60, 31, C + 3, PAL.quoinLight);
  g.box(38, 32, C - 1, 60, 34, C + 3, PAL.timberDark);

  // 2F Relic Vault & Appraiser Study Floor Slab (`gy = 40..41`, `floor2Top = 41`)
  g.box(A + 4, FLOOR2 - 1, C + 4, B - 4, FLOOR2, D_WALL - 4, oakPlank);

  // --- Continuous 1:2 Walkable L-Shaped Oak Staircase (`1F y = 2 -> 2F y = 41`) ---
  // Carve 2F stairwell opening flush with East/North walls (`x = 130`, `z = 22`) & top step (`x = 77..78`)
  g.clearBox(116, FLOOR2 - 3, 22, 130, FLOOR2 + 34, 75);
  g.clearBox(79, FLOOR2 - 3, 22, 117, FLOOR2 + 34, 36);

  // Flight 1A: climbing North along East interior wall (`x = 117..130`, 14 voxels = 1.12m wide)
  // 19 steps (2-voxel tread, 1-voxel rise): topY = 3..21, z = 74 down to z = 37
  for (let i = 0; i < 19; i++) {
    const topY = 3 + i;
    const z1 = 74 - i * 2;
    const z0 = z1 - 1;
    g.box(117, Math.max(3, topY - 2), z0, 130, topY, z1, PAL.plankOak);
  }
  g.box(117, 3, 37, 118, 20, 74, PAL.timberDark);
  g.box(129, 3, 37, 130, 20, 74, PAL.timberDark);

  // Mid-landing at NE corner (`x = 117..130`, `z = 22..36`, `topY = 21`)
  g.box(117, 19, 22, 130, 21, 36, oakPlank);
  g.box(117, 3, 22, 119, 20, 24, PAL.timberDark);
  g.box(117, 3, 34, 119, 20, 36, PAL.timberDark);
  g.box(128, 3, 22, 130, 20, 24, PAL.timberDark);

  // Flight 1B: turning West along North interior wall (`z = 22..36`, 15 voxels = 1.20m wide)
  // 20 steps (2-voxel tread, 1-voxel rise): topY = 22..41, x = 116 down to x = 77 (flush with 2F slab `x = 24..78`)
  for (let j = 0; j < 20; j++) {
    const topY = 22 + j;
    const x1 = 116 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, Math.max(3, topY - 2), 22, x1, topY, 36, PAL.plankOak);
  }
  g.box(96, 3, 22, 98, 30, 24, PAL.timberDark);
  g.box(96, 3, 34, 98, 30, 36, PAL.timberDark);
  g.box(77, 3, 22, 79, 40, 24, PAL.timberDark);
  g.box(77, 3, 34, 79, 40, 36, PAL.timberDark);

  // 2F stairwell oak guardrail (leaving top exit `x = 24..78, z = 22..36` unobstructed)
  g.box(115, FLOOR2 + 1, 37, 116, FLOOR2 + 10, 75, PAL.timberMid);
  g.box(79, FLOOR2 + 1, 37, 115, FLOOR2 + 10, 38, PAL.timberMid);
}

/**
 * 3. Iron-Grilled Appraisal Counter, Relic Showcases, Nocturnal Lamps, Windows & Kinetics.
 */
function buildFurnishingsLightingAndKinetics(g, panesRaw, clothRaw) {
  // 1F Iron-Grilled Oak Appraisal Counter (`x = 54..92`, `z = 46..56`) with velvet runner & brass desk lamps
  g.box(54, 3, 46, 92, 13, 56, PAL.timberDark);
  g.box(53, 13, 45, 93, 14, 57, PAL.plankOak);
  g.box(62, 14, 48, 84, 14, 54, PAL.velvetCrimson);
  // Wrought-iron security grille bars rising along south front of counter (`y = 15..24`)
  for (let gx = 56; gx <= 90; gx += 6) {
    g.box(gx, 15, 55, gx, 24, 56, PAL.ironDark, MAT_METAL);
  }
  g.box(55, 24, 55, 91, 25, 56, PAL.brassWarm, MAT_METAL);
  // Twin Nocturnal Brass Appraiser Desk Lamps grounded directly on counter top (`y = 15..18`)
  for (const dx of [60, 86]) {
    g.box(dx, 15, 50, dx + 1, 16, 51, PAL.brassWarm, MAT_METAL);
    g.box(dx, 17, 50, dx + 1, 18, 51, PAL.lanternWarm, MAT_LAMP);
  }

  // 1F West Velvet-Lined Relic Showcase Cabinet (`x = 24..34`, `z = 64..84`)
  g.box(24, 3, 64, 34, 14, 84, PAL.timberMid);
  g.box(25, 14, 66, 33, 15, 82, PAL.velvetCrimson);
  g.box(28, 16, 72, 30, 18, 76, PAL.brassBright, MAT_METAL);

  // 2F Relic Vault Iron-Bound Strongboxes (`x = 24..36`, `z = 56..72`) & Appraiser Study Desk (`x = 56..78`, `z = 62..74`)
  g.box(24, FLOOR2 + 1, 56, 36, FLOOR2 + 10, 72, PAL.ironDark, MAT_METAL);
  g.box(24, FLOOR2 + 10, 56, 36, FLOOR2 + 11, 72, PAL.brassWarm, MAT_METAL);
  g.box(56, FLOOR2 + 1, 62, 78, FLOOR2 + 10, 74, PAL.timberMid);
  g.box(66, FLOOR2 + 11, 67, 67, FLOOR2 + 13, 68, PAL.lanternWarm, MAT_LAMP);

  // Nocturnal Portico Pier Lanterns & 2F Wall Sconces (all anchored directly into solid stone/plaster)
  for (const [lx, ly, lz] of [
    [60, 22, D_WALL + 10],
    [94, 22, D_WALL + 10],
    [60, FLOOR2 + 18, D_WALL - 4],
    [94, FLOOR2 + 18, D_WALL - 4],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 1, lz, PAL.lanternWarm, MAT_LAMP);
  }

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  // 1. Open South Iron-Studded Oak Guild Door leaf parked inside west jamb
  g.box(63, 3, D_WALL - 16, 65, 34, D_WALL - 4, PAL.plankOak, FRONT_DOOR_NODE);
  // 2. Gilded Brass Balance-Scale Guild Emblem suspended under portico lintel (`y = 37..43`, touches lintel `y = 44`)
  g.box(MID_X - 1, 39, D_WALL + 6, MID_X + 1, 43, D_WALL + 8, PAL.brassBright, BALANCE_CREST_NODE);
  g.box(MID_X - 6, 37, D_WALL + 6, MID_X + 6, 39, D_WALL + 8, PAL.brassBright, BALANCE_CREST_NODE);
  // 3. Gilded Weathervane atop clerestory lantern roof (`y = LANTERN_TOP + 2..LANTERN_TOP + 9`)
  g.box(MID_X, LANTERN_TOP + 2, MID_Z, MID_X + 1, LANTERN_TOP + 9, MID_Z + 1, PAL.brassBright, LANTERN_VANE_NODE);
  g.box(MID_X - 4, LANTERN_TOP + 6, MID_Z, MID_X + 5, LANTERN_TOP + 7, MID_Z + 1, PAL.brassBright, LANTERN_VANE_NODE);

  const addNSWin = (cx, y0, y1, zWall, sign) => {
    g.clearBox(cx - 5, y0, zWall - 3, cx + 5, y1, zWall + 3);
    g.box(cx - 6, y0 - 1, zWall - 2, cx + 6, y0 - 1, zWall + 2, PAL.quoinLight);
    g.box(cx - 6, y1 + 1, zWall - 2, cx + 6, y1 + 2, zWall + 2, PAL.timberDark);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.windowWarm,
        emissive: 0.54,
      })
    );
  };

  const addEWWin = (xWall, y0, y1, cz, sign) => {
    g.clearBox(xWall - 3, y0, cz - 5, xWall + 3, y1, cz + 5);
    g.box(xWall - 2, y0 - 1, cz - 6, xWall + 2, y0 - 1, cz + 6, PAL.quoinLight);
    g.box(xWall - 2, y1 + 1, cz - 6, xWall + 2, y1 + 2, cz + 6, PAL.timberDark);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.windowWarm,
        emissive: 0.5,
      })
    );
  };

  // 12 Exterior 1F & 2F Arched Assay Windows (clear of South/North doors & West furnace z = 44..58)
  addNSWin(42, 16, 28, D_WALL - 1, 1);
  addNSWin(112, 16, 28, D_WALL - 1, 1);
  addNSWin(42, 54, 66, D_WALL - 1, 1);
  addNSWin(77, 54, 66, D_WALL - 1, 1);
  addNSWin(112, 54, 66, D_WALL - 1, 1);
  addNSWin(98, 16, 28, C + 1, -1);
  addNSWin(49, 54, 66, C + 1, -1);
  addNSWin(98, 54, 66, C + 1, -1);
  addEWWin(B - 1, 16, 28, 61, 1);
  addEWWin(B - 1, 54, 66, 61, 1);
  addEWWin(A + 1, 54, 66, 34, -1);
  addEWWin(A + 1, 54, 66, 82, -1);

  // 4 Clerestory Skylight Lantern Panes
  panesRaw.push(
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(LANTERN_TOP - 4), toLocalZ(MID_Z + 8)]),
      size: Object.freeze([0.88, 0.56]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.lanternWarm,
      emissive: 0.62,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(LANTERN_TOP - 4), toLocalZ(MID_Z - 8)]),
      size: Object.freeze([0.88, 0.56]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: PAL.lanternWarm,
      emissive: 0.62,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X + 10), toLocalY(LANTERN_TOP - 4), toLocalZ(MID_Z)]),
      size: Object.freeze([0.8, 0.56]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.lanternWarm,
      emissive: 0.62,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X - 10), toLocalY(LANTERN_TOP - 4), toLocalZ(MID_Z)]),
      size: Object.freeze([0.8, 0.56]),
      rotation: Object.freeze([0, -Math.PI * 0.5, 0]),
      tint: PAL.lanternWarm,
      emissive: 0.62,
    })
  );

  // 4 Guild Indigo & Velvet Crimson Pennants (`clothParts`, strict `pin: 'top'`)
  for (const [bx, by, bz, tint, phase] of [
    [60, 42, D_WALL + 10, PAL.guildIndigo, 0.5],
    [94, 42, D_WALL + 10, PAL.velvetCrimson, 1.4],
    [32, 66, D_WALL + 2, PAL.velvetCrimson, 2.3],
    [122, 66, D_WALL + 2, PAL.guildIndigo, 3.1],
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

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const panesRaw = [];
  const clothRaw = [];

  buildHallShellAndRoof(g);
  buildPortalsFloorAndStair(g);
  buildFurnishingsLightingAndKinetics(g, panesRaw, clothRaw);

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
