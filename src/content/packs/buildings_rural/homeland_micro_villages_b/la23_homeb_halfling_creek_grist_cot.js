/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la23_homeb_halfling_creek_grist_cot.js
 * Session 4 LA23 Seat 6 Dedicated Mastercraft Architecture Module:
 * `c7_homeb_halfling_creek_grist_cot` (Halfling Creekside Waterwheel Mill / 河畔磨麦屋)
 *
 * Cozy Rivervale Mossy-Cobble & Half-Timbered Waterwheel Gristmill Cottage:
 *  1. Deep Solid River-Cobble Foundation (`minY = -1.0m`): continuous mossy cobblestone
 *     sub-grade footing descending to `gy = 0`, shifted cleanly via direct
 *     `object3D.buffers[i].positions` Y-offset (`groundOffsetY = 0`, `bufMinY === bounds.min.y`).
 *  2. Zero Baked Water Voxels & Dry-Carved Creek Millrace (`spec.waterBasin`,
 *     `interiorMeta.waterBasins`): stone-lined east creek channel (`floorY = -0.5m`,
 *     `rimY = +0.125m`, `waterLevelY = -0.125m`) and raised timber headrace flume trough
 *     carved 100% DRY & HOLLOW for runtime dynamic water mounting.
 *  3. 100% 6-Connected Stepped-Paddle Oak Waterwheel, Walkable Gristmill Floor, Grain Loft
 *     & True Unobstructed Cottage Chimney Flue: iron-banded oak waterwheel mounted on an
 *     oak axle piercing into the stone millstone assembly inside `grist_milling_floor`,
 *     solid stepped oak staircase to `grain_storage_loft` (`+3.0m`), and a projecting west
 *     cobblestone baking hearth with a TRUE UNOBSTRUCTED VERTICAL FLUE rising cleanly to
 *     `+7.875m` (`interiorMeta.hearth`, `interiorMeta.smokeFlue`).
 *  4. Pitched Shingle Gable Roof with Twin Dormers, Mullioned Windows & Striped Awnings:
 *     warm cream plaster with oak half-timbering, arched front veranda stacked with oat
 *     sacks and grain sieves, emerald shutters and flowerboxes (`16 glassPanes`), and
 *     rivervale green-and-cream awnings and guild pennants (`8 clothParts`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, plaster, timber, tile, forged_metal via 1-voxel paint()
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_halfling_creek_grist_cot';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid river-cobble foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_rune';

const DIM_X = 168;
const DIM_Y = 148;
const DIM_Z = 140;

const PLAN_A = 20;
const PLAN_B = 132;
const PLAN_C = 24;
const PLAN_D = 114;
const MID_X = 76;
const MID_Z = 69;

const FLOOR_1_Y = 18; // +0.125m oak-planked gristmill floor
const LOFT_Y = 64; // +3.000m upper grain-storage loft
const PLATE = 92; // +4.750m gable eaves plate

// Unobstructed west cobblestone baking hearth & chimney flue
const HEARTH_FLUE = Object.freeze({ x0: 15, x1: 19, z0: 61, z1: 65, topY: 142 });

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const LOFT_M = toY(LOFT_Y);
const STORY1_H = +((LOFT_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - LOFT_Y) * VS).toFixed(4);

// Dry-carved creek millrace channel & overhead timber headrace flume (ZERO static water voxels)
const CREEK_MILLRACE_BASIN = Object.freeze({
  id: 'east_creek_millrace_channel',
  kind: 'millrace_creek',
  dryCarved: true,
  floorY: toY(8),
  rimY: toY(18),
  waterLevelY: toY(14),
  inlet: Object.freeze({ x: toX(146), y: toY(14), z: toZ(12) }),
  outlet: Object.freeze({ x: toX(146), y: toY(14), z: toZ(DIM_Z - 12) }),
  flowDirection: Object.freeze({ x: 0, y: 0, z: 1 }),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(136), y: toY(8), z: toZ(12) }),
    max: Object.freeze({ x: toX(156), y: toY(18), z: toZ(DIM_Z - 12) }),
  }),
});

const MILLRACE_FLUME_BASIN = Object.freeze({
  id: 'headrace_timber_sluice_flume',
  kind: 'millrace_flume',
  dryCarved: true,
  floorY: toY(45),
  rimY: toY(50),
  waterLevelY: toY(48),
  inlet: Object.freeze({ x: toX(142), y: toY(48), z: toZ(14) }),
  outlet: Object.freeze({ x: toX(142), y: toY(48), z: toZ(54) }),
  flowDirection: Object.freeze({ x: 0, y: 0, z: 1 }),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(139), y: toY(45), z: toZ(14) }),
    max: Object.freeze({ x: toX(145), y: toY(50), z: toZ(54) }),
  }),
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '河畔磨麦屋',
  nameEn: 'Halfling Creekside Waterwheel Mill',
  buildingRole: 'halfling_watermill',
  tier: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 24 / 16,
  doorH: 36 / 16,
  waterBasin: CREEK_MILLRACE_BASIN,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  waterBasins: Object.freeze([CREEK_MILLRACE_BASIN, MILLRACE_FLUME_BASIN]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_veranda_round_door',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_grain_receiving_door',
      side: 'rear',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(20 * VS).toFixed(4),
      clearHeightM: +(34 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'southwest_oak_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(32), y: FLOOR1_M, z: toZ(102) }),
      end: Object.freeze({ x: toX(32), y: LOFT_M, z: toZ(70) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  hearth: Object.freeze({
    id: 'cottage_baking_hearth',
    hearthCenter: Object.freeze({ x: toX(17), y: toY(24), z: toZ(63) }),
  }),
  smokeFlue: Object.freeze({
    id: 'cottage_baking_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toX(17), y: toY(24), z: toZ(63) }),
    outlet: Object.freeze({ x: toX(17), y: toY(HEARTH_FLUE.topY), z: toZ(63) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(HEARTH_FLUE.x0), y: toY(22), z: toZ(HEARTH_FLUE.z0) }),
      max: Object.freeze({ x: toX(HEARTH_FLUE.x1), y: toY(HEARTH_FLUE.topY), z: toZ(HEARTH_FLUE.z1) }),
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'grist_milling_floor',
      name: '一层水车石磨碾麦厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: LOFT_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: FLOOR1_M, z: toZ(28) }),
        max: Object.freeze({ x: toX(128), y: LOFT_M, z: toZ(110) }),
      }),
    }),
    Object.freeze({
      id: 'grain_storage_loft',
      name: '二层燕麦粮袋阁楼',
      floor: 1,
      floorY: LOFT_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: LOFT_M, z: toZ(28) }),
        max: Object.freeze({ x: toX(128), y: toY(PLATE), z: toZ(68) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'grist_millstone_pair', role: 'millstone', x: toX(110), y: FLOOR1_M, z: toZ(69) }),
    Object.freeze({ id: 'baking_hearth_nook', role: 'hearth', x: toX(26), y: FLOOR1_M, z: toZ(63) }),
    Object.freeze({ id: 'oat_sack_veranda', role: 'storage', x: toX(60), y: FLOOR1_M, z: toZ(120) }),
  ]),
});

// Halfling Rivervale Mossy-Cobble, Cream Plaster, Oak Timber & Emerald Shutter Palette
const PAL = Object.freeze({
  cobbleDark: 0x454c45,
  cobbleMid: 0x596159,
  cobbleLight: 0x868f84,
  mossGreen: 0x4e7548,
  foliageLight: 0x528a46,
  foliageDark: 0x36612d,
  plasterCream: 0xe6decb,
  plasterWarm: 0xc9bfa8,
  timberDark: 0x4a3320,
  timberOak: 0x61442b,
  timberLight: 0x7d5a3b,
  floorPlankA: 0xbfa178,
  floorPlankB: 0x997d58,
  shutterGreen: 0x456e54,
  awningGreen: 0x487856,
  awningCream: 0xefe8d5,
  roofMain: 0x7d6245,
  roofAlt: 0x947553,
  roofRidge: 0x5e4933,
  grainSack: 0xd9b875,
  grainGold: 0xc7a056,
  millstone: 0x7b827a,
  ironDark: 0x303630,
  windowSky: 0x95cbd6,
  lanternWarm: 0xffc754,
  hearthEmber: 0xff8c2e,
});

const PAINT_COBBLE = paint('ashlar', PAL.cobbleMid);
const PAINT_PLASTER = paint('plaster', PAL.plasterCream);
const PAINT_SHINGLE = paint('tile', PAL.roofMain);

function mossyCobble(x, y, z) {
  const m = (x * 7 + y * 13 + z * 11) % 11;
  if (m === 0 && y <= 34) return PAL.mossGreen;
  return PAINT_COBBLE(x, y, z);
}

function creamPlaster(x, y, z) {
  return PAINT_PLASTER(x, y, z);
}

function shingleRoof(x, y, z) {
  const m = (x * 5 + y * 11 + z * 7) % 17;
  if (m === 0) return PAL.mossGreen;
  return PAINT_SHINGLE(x, y, z);
}

/**
 * 1. Deep Solid River-Cobble Foundation (`minY = -1.0m`) & Dry-Carved Creek Channel.
 */
function buildFoundationAndDryCreek(g) {
  // Continuous solid sub-grade footing across the full footprint (`y = 0..17`)
  g.box(8, 0, 10, DIM_X - 8, 11, DIM_Z - 8, PAL.cobbleDark, 'stone');
  g.box(8, 12, 10, DIM_X - 8, 15, DIM_Z - 8, mossyCobble, 'stone');
  g.box(10, 16, 12, DIM_X - 10, 17, DIM_Z - 10, PAL.cobbleLight, 'ashlar');

  // Carve the East Creek Millrace Channel 100% DRY & HOLLOW (`x = 136..156, z = 12..DIM_Z - 12, y = 9..18`)
  // Channel stone bed remains solid at `y = 0..8`; banks remain solid on west (`x <= 135`) and east (`x >= 157`)
  g.clear(136, 9, 12, 156, 20, DIM_Z - 12);
  // Dressed stone channel curbing along east & west banks
  g.box(133, 16, 12, 135, 19, DIM_Z - 12, PAL.cobbleLight, 'ashlar');
  g.box(157, 16, 12, 160, 19, DIM_Z - 12, PAL.cobbleLight, 'ashlar');

  // Dry stone footbridge / sluice weir spanning north end of creek (`z = 14..24`)
  g.box(132, 18, 14, 160, 21, 24, mossyCobble, 'stone');
  g.box(134, 22, 14, 158, 25, 16, PAL.timberOak, 'timber');
  g.box(134, 22, 22, 158, 25, 24, PAL.timberOak, 'timber');

  // Warm oak plank interior floor & front porch deck (`y = 18`)
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, 18, PLAN_D + 14, (x, y, z) =>
    ((x >> 2) & 1) === 0 ? PAL.floorPlankA : PAL.floorPlankB,
    'timber'
  );
}

/**
 * 2. 100% 6-Connected Stepped-Paddle Oak Waterwheel & Dry-Carved Timber Headrace Flume.
 */
function buildWaterwheelAndDryFlume(g, isLod1) {
  // Outer stone-and-timber axle bearing pier grounded solidly on the dry creek bed (`y = 8..42`)
  g.box(148, 8, 64, 154, 34, 74, mossyCobble, 'stone');
  g.box(149, 35, 65, 153, 42, 73, PAL.timberDark, 'timber');
  g.box(148, 36, 66, 154, 40, 72, PAL.ironDark, MAT_METAL);

  // Heavy horizontal iron-banded oak drive axle piercing East wall into millstone hall (`y = 36..40, z = 67..71`)
  g.box(106, 36, 67, 151, 40, 71, PAL.timberOak, 'timber');
  g.box(133, 35, 66, 135, 41, 72, PAL.ironDark, MAT_METAL);
  g.box(146, 35, 66, 148, 41, 72, PAL.ironDark, MAT_METAL);

  // Stepped-Paddle Oak Waterwheel (`x = 136..146`, center `(cy = 38, cz = 69)`, outer radius = 22)
  const cy = 38;
  const cz = 69;
  const rInner = 16;
  const rOuter = 22;
  // Twin circular oak rims at `x = 136..137` and `x = 145..146`
  for (let dy = -rOuter; dy <= rOuter; dy++) {
    for (let dz = -rOuter; dz <= rOuter; dz++) {
      const d2 = dy * dy + dz * dz;
      if (d2 >= rInner * rInner && d2 <= rOuter * rOuter) {
        const y = cy + dy;
        const z = cz + dz;
        if (y >= 12 && y < DIM_Y - 4 && z >= 12 && z < DIM_Z - 12) {
          g.box(136, y, z, 137, y, z, PAL.timberOak, 'timber');
          g.box(145, y, z, 146, y, z, PAL.timberOak, 'timber');
        }
      }
    }
  }
  // 8 radial oak spokes connecting hub to rims (100% 6-connected!)
  const spokeDirs = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [0.707, 0.707], [-0.707, 0.707], [0.707, -0.707], [-0.707, -0.707],
  ];
  for (const [sy, sz] of spokeDirs) {
    for (let t = 0; t <= rOuter; t++) {
      const y = Math.round(cy + sy * t);
      const z = Math.round(cz + sz * t);
      g.box(136, y - 1, z - 1, 138, y + 1, z + 1, PAL.timberDark, 'timber');
      g.box(144, y - 1, z - 1, 146, y + 1, z + 1, PAL.timberDark, 'timber');
    }
  }
  // 16 horizontal stepped oak water-paddles spanning between rims (`x = 136..146`)
  const paddleCount = isLod1 ? 12 : 16;
  for (let i = 0; i < paddleCount; i++) {
    const ang = (i / paddleCount) * Math.PI * 2;
    const py = Math.round(cy + Math.sin(ang) * 19);
    const pz = Math.round(cz + Math.cos(ang) * 19);
    g.box(136, py - 1, pz - 1, 146, py + 1, pz + 1, PAL.timberLight, 'timber');
  }

  // Raised Dry-Carved Timber Headrace Sluice Flume (`x = 138..146, z = 14..54, y = 44..50`)
  // Supported by sturdy timber trestle bents anchored on dry creek bed (`y = 8..44`)
  for (const tz of [18, 32, 46]) {
    g.box(137, 8, tz - 1, 139, 44, tz + 1, PAL.timberDark, 'timber');
    g.box(145, 8, tz - 1, 147, 44, tz + 1, PAL.timberDark, 'timber');
    g.box(137, 26, tz - 1, 147, 28, tz + 1, PAL.timberOak, 'timber');
    g.box(137, 42, tz - 1, 147, 44, tz + 1, PAL.timberOak, 'timber');
  }
  // Flume trough walls & bottom, carved 100% DRY & HOLLOW inside (`x = 139..145, y = 45..50`)
  g.box(138, 44, 14, 146, 50, 54, paint('timber', PAL.timberOak), 'timber');
  g.clear(139, 45, 14, 145, 51, 55);
  // Sluice control gate frame at north end (`z = 22`)
  g.box(137, 44, 21, 138, 60, 23, PAL.timberDark, 'timber');
  g.box(146, 44, 21, 147, 60, 23, PAL.timberDark, 'timber');
  g.box(137, 58, 21, 147, 60, 23, PAL.ironDark, MAT_METAL);
}

/**
 * 3. Mossy-Cobble & Half-Timbered Mill Cottage Body, Front Veranda, West Baking Chimney,
 *    Walkable Millstone Interior, Grain Loft & Recessed Mullioned Windows.
 */
function buildMillCottageBody(g, frames, isLod1, panesRaw, clothRaw) {
  // Lower mossy cobblestone walls (`y = 18..48`) & upper cream plaster walls (`y = 49..PLATE`)
  for (const [x0, z0, x1, z1] of [
    [PLAN_A, PLAN_C, PLAN_B, PLAN_C + 3],
    [PLAN_A, PLAN_D - 3, PLAN_B, PLAN_D],
    [PLAN_A, PLAN_C, PLAN_A + 3, PLAN_D],
    [PLAN_B - 3, PLAN_C, PLAN_B, PLAN_D],
  ]) {
    g.box(x0, 18, z0, x1, 48, z1, mossyCobble, 'stone');
    g.box(x0, 49, z0, x1, PLATE, z1, creamPlaster, 'plaster');
  }

  // Sculpted oak timber jetty / stringcourse beams (`y = 48..51` & `y = 88..92`)
  g.box(PLAN_A - 2, 48, PLAN_C - 2, PLAN_B + 2, 51, PLAN_D + 2, PAL.timberOak, 'timber');
  g.box(PLAN_A - 2, 88, PLAN_C - 2, PLAN_B + 2, 92, PLAN_D + 2, PAL.timberDark, 'timber');

  // Hollow out walkable interior mill hall
  g.clear(PLAN_A + 4, 19, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Four-sided `steppedPier` mossy stone corner & bay buttresses
  for (const cx of [24, 50, 102, 128]) {
    steppedPier(frames.front, { center: cx, base: 18, spring: 88, half: 3, stone: PAL.cobbleLight, trim: PAL.timberOak });
    steppedPier(frames.rear, { center: cx, base: 18, spring: 88, half: 3, stone: PAL.cobbleLight, trim: PAL.timberOak });
  }
  for (const cz of [28, 52, 86, 110]) {
    steppedPier(frames.left, { center: cz, base: 18, spring: 88, half: 3, stone: PAL.cobbleLight, trim: PAL.timberOak });
    steppedPier(frames.right, { center: cz, base: 18, spring: 88, half: 3, stone: PAL.cobbleLight, trim: PAL.timberOak });
  }

  // Half-timbered vertical & diagonal oak wall framing + eaves corbel brackets on all 4 faces
  for (const cx of [36, 62, 90, 116]) {
    g.box(cx - 1, 51, PLAN_D - 1, cx + 1, 88, PLAN_D + 2, PAL.timberOak, 'timber');
    g.box(cx - 1, 51, PLAN_C - 2, cx + 1, 88, PLAN_C + 1, PAL.timberOak, 'timber');
    g.box(cx - 2, 82, PLAN_D + 1, cx + 2, 91, PLAN_D + 4, PAL.timberDark, 'timber');
    g.box(cx - 2, 82, PLAN_C - 4, cx + 2, 91, PLAN_C - 1, PAL.timberDark, 'timber');
  }
  for (const cz of [38, 69, 98]) {
    g.box(PLAN_A - 2, 51, cz - 1, PLAN_A + 1, 88, cz + 1, PAL.timberOak, 'timber');
    g.box(PLAN_B - 1, 51, cz - 1, PLAN_B + 2, 88, cz + 1, PAL.timberOak, 'timber');
    g.box(PLAN_A - 4, 82, cz - 2, PLAN_A - 1, 91, cz + 2, PAL.timberDark, 'timber');
    g.box(PLAN_B + 1, 82, cz - 2, PLAN_B + 4, 91, cz + 2, PAL.timberDark, 'timber');
  }

  // --- SOUTH FRONT ROUND-ARCHED HALFLING DOOR & COVERED VERANDA WITH OAT SACKS ---
  g.clear(MID_X - 12, 19, PLAN_D - 4, MID_X + 12, 52, PLAN_D + 3);
  archRing(frames.front, {
    center: MID_X,
    spring: 38,
    radius: 12,
    thickness: 4,
    depth: 4,
    stone: PAL.cobbleLight,
    joint: PAL.cobbleDark,
    key: PAL.timberOak,
  });
  // Veranda timber columns & pitched porch brow (`x = 50..102, z = PLAN_D..PLAN_D + 13`)
  for (const vx of [52, 66, 86, 100]) {
    g.box(vx - 1, 19, PLAN_D + 11, vx + 1, 58, PLAN_D + 13, PAL.timberOak, 'timber');
    g.box(vx - 2, 19, PLAN_D + 10, vx + 2, 23, PLAN_D + 14, PAL.cobbleLight, 'ashlar');
  }
  g.box(48, 57, PLAN_D, 104, 61, PLAN_D + 15, PAL.timberDark, 'timber');
  g.box(50, 61, PLAN_D, 102, 65, PLAN_D + 11, shingleRoof, 'tile');
  g.box(52, 65, PLAN_D, 100, 68, PLAN_D + 7, shingleRoof, 'tile');
  // Porch balustrade & plump stacked oat/flour sacks + wooden sieve barrels on veranda deck
  g.box(52, 26, PLAN_D + 11, 66, 28, PLAN_D + 13, PAL.timberLight, 'timber');
  g.box(86, 26, PLAN_D + 11, 100, 28, PLAN_D + 13, PAL.timberLight, 'timber');
  g.box(54, 19, PLAN_D + 3, 62, 27, PLAN_D + 9, PAL.grainSack, 'fabric');
  g.box(56, 28, PLAN_D + 4, 61, 33, PLAN_D + 8, PAL.grainGold, 'thatch');
  g.box(90, 19, PLAN_D + 3, 98, 28, PLAN_D + 9, PAL.timberLight, 'timber'); // grain barrel
  g.box(91, 29, PLAN_D + 4, 97, 30, PLAN_D + 8, PAL.grainSack, 'fabric'); // heaped flour

  // Warm honey hanging porch lanterns
  for (const [lx, ly, lz] of [
    [66, 52, PLAN_D + 14],
    [86, 52, PLAN_D + 14],
    [66, 50, PLAN_C - 9],
    [86, 50, PLAN_C - 9],
  ]) {
    g.box(lx - 1, ly + 2, lz - 1, lx + 1, ly + 4, lz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, PAL.lanternWarm, MAT_LAMP);
    g.box(lx - 1, ly - 2, lz - 1, lx + 1, ly - 2, lz + 1, PAL.ironDark, MAT_METAL);
  }

  // --- NORTH REAR GRAIN RECEIVING PORCH & CANOPY ---
  g.clear(MID_X - 10, 19, PLAN_C - 4, MID_X + 10, 50, PLAN_C + 4);
  archRing(frames.rear, {
    center: MID_X,
    spring: 36,
    radius: 10,
    thickness: 4,
    depth: 4,
    stone: PAL.cobbleLight,
    joint: PAL.cobbleDark,
    key: PAL.timberOak,
  });
  g.box(58, 19, PLAN_C - 9, 61, 56, PLAN_C - 6, PAL.timberOak, 'timber');
  g.box(91, 19, PLAN_C - 9, 94, 56, PLAN_C - 6, PAL.timberOak, 'timber');
  g.box(56, 55, PLAN_C - 11, 96, 59, PLAN_C, PAL.timberDark, 'timber');
  g.box(58, 59, PLAN_C - 9, 94, 63, PLAN_C, shingleRoof, 'tile');
  // Projecting upper grain hoist beam on North & East gables (100% 6-connected)
  g.box(MID_X - 2, 82, PLAN_C - 12, MID_X + 2, 86, PLAN_C + 2, PAL.timberDark, 'timber');
  g.box(MID_X - 1, 68, PLAN_C - 10, MID_X + 1, 82, PLAN_C - 9, PAL.ironDark, MAT_METAL);
  g.box(MID_X - 3, 62, PLAN_C - 12, MID_X + 3, 69, PLAN_C - 7, PAL.grainSack, 'fabric');

  // --- WEST PROJECTING COBBLESTONE BAKING HEARTH & CHIMNEY + WOODSHED LEAN-TO ---
  // Massive stepped river-cobble chimney (`x = 12..24, z = 56..70, y = 18..HEARTH_FLUE.topY`)
  g.box(12, 18, 56, 24, 62, 70, mossyCobble, 'stone');
  g.box(13, 63, 57, 23, 108, 69, mossyCobble, 'stone');
  g.box(13, 109, 58, 22, HEARTH_FLUE.topY, 68, PAL.cobbleLight, 'ashlar');
  g.box(12, HEARTH_FLUE.topY - 2, 57, 23, HEARTH_FLUE.topY, 69, PAL.ironDark, MAT_METAL);
  // Open baking hearth firebox facing east into gristmill hall (`y = 20..32`)
  g.clear(16, 20, 60, 26, 32, 66);
  g.box(16, 20, 61, 20, 22, 65, PAL.hearthEmber, MAT_LAMP);
  // West firewood storage lean-to (`x = 11..20, z = 28..52, y = 19..46`)
  g.box(11, 19, 28, 13, 42, 30, PAL.timberOak, 'timber');
  g.box(11, 19, 50, 13, 42, 52, PAL.timberOak, 'timber');
  g.box(10, 42, 26, 20, 46, 54, shingleRoof, 'tile');
  g.box(13, 19, 31, 19, 31, 49, paint('timber', PAL.timberLight), 'timber'); // stacked cordwood logs

  // --- WALKABLE INTERIOR MILLSTONES, GRAIN LOFT & SOLID OAK STAIR ---
  // Twin circular millstones driven by the East waterwheel shaft (`x = 100..118, z = 60..78`)
  g.box(100, 19, 60, 118, 27, 78, paint('timber', PAL.timberOak), 'timber'); // millstone hurst frame
  g.box(102, 28, 62, 116, 34, 76, PAL.millstone, 'stone'); // bedstone & runner stone
  g.box(106, 35, 66, 112, 43, 72, PAL.timberLight, 'timber'); // wooden grain feed hopper
  // Interior grain storage loft deck (`LOFT_Y = 64, z = 28..68`) with balustrade
  g.box(24, LOFT_Y, 28, 128, LOFT_Y + 2, 68, PAL.floorPlankB, 'timber');
  g.box(24, LOFT_Y + 3, 66, 128, LOFT_Y + 11, 68, PAL.timberOak, 'timber');
  g.clear(26, LOFT_Y + 4, 66, 126, LOFT_Y + 9, 68);
  for (let rx = 30; rx <= 122; rx += 12) {
    g.box(rx, LOFT_Y + 3, 66, rx + 2, LOFT_Y + 11, 68, PAL.timberDark, 'timber');
  }
  // Solid stepped oak staircase along southwest interior wall (`x = 26..38, z = 102..70`)
  for (let step = 0; step < 15; step++) {
    const sy = 19 + step * 3;
    const sz = 102 - step * 2;
    g.box(26, 19, sz - 1, 38, sy + 2, sz + 1, PAL.timberOak, 'timber');
    g.box(26, sy + 2, sz - 1, 38, sy + 2, sz + 1, PAL.floorPlankA, 'timber');
  }
  g.clear(26, LOFT_Y, 64, 39, LOFT_Y + 20, 74);

  // --- RECESSED MULLIONED WINDOWS WITH EMERALD SHUTTERS & FLOWERBOXES (`glassPanes`) ---
  const addCottageWindow = (face, u0, u1, y0, y1, wallPos, outwardSign) => {
    if (face === 'front' || face === 'rear') {
      const zMin = outwardSign > 0 ? wallPos - 2 : wallPos;
      const zMax = outwardSign > 0 ? wallPos : wallPos + 2;
      g.box(u0 - 2, y0 - 2, zMin - 1, u1 + 2, y1 + 2, zMax + 1, PAL.timberOak, 'timber');
      g.clear(u0, y0, zMin - 1, u1, y1, zMax + 1);
      // Emerald green shutters flanking window
      const zShut = wallPos + outwardSign * 2;
      g.box(u0 - 5, y0, zShut, u0 - 2, y1, zShut, PAL.shutterGreen, 'timber');
      g.box(u1 + 2, y0, zShut, u1 + 5, y1, zShut, PAL.shutterGreen, 'timber');
      // Flowerbox with moss/foliage beneath sill
      g.box(u0 - 1, y0 - 4, zShut - outwardSign, u1 + 1, y0 - 2, zShut + outwardSign, PAL.timberDark, 'timber');
      g.box(u0, y0 - 2, zShut, u1, y0 - 1, zShut, PAL.foliageLight, 'foliage');
      // Mullion cross
      const um = (u0 + u1) >> 1;
      const ym = (y0 + y1) >> 1;
      g.box(um, y0, wallPos, um, y1, wallPos, PAL.timberLight, 'timber');
      g.box(u0, ym, wallPos, u1, ym, wallPos, PAL.timberLight, 'timber');
      panesRaw.push({
        cx: toX((u0 + u1) * 0.5),
        cy: toY((y0 + y1) * 0.5),
        cz: toZ(wallPos + (outwardSign > 0 ? -0.5 : 0.5)),
        w: +((u1 - u0) * VS).toFixed(4),
        h: +((y1 - y0) * VS).toFixed(4),
        rotY: outwardSign > 0 ? 0 : Math.PI,
        tintHex: PAL.windowSky,
      });
    } else {
      const xMin = outwardSign > 0 ? wallPos - 2 : wallPos;
      const xMax = outwardSign > 0 ? wallPos : wallPos + 2;
      g.box(xMin - 1, y0 - 2, u0 - 2, xMax + 1, y1 + 2, u1 + 2, PAL.timberOak, 'timber');
      g.clear(xMin - 1, y0, u0, xMax + 1, y1, u1);
      const xShut = wallPos + outwardSign * 2;
      g.box(xShut, y0, u0 - 5, xShut, y1, u0 - 2, PAL.shutterGreen, 'timber');
      g.box(xShut, y0, u1 + 2, xShut, y1, u1 + 5, PAL.shutterGreen, 'timber');
      g.box(xShut - outwardSign, y0 - 4, u0 - 1, xShut + outwardSign, y0 - 2, u1 + 1, PAL.timberDark, 'timber');
      g.box(xShut, y0 - 2, u0, xShut, y0 - 1, u1, PAL.foliageLight, 'foliage');
      const um = (u0 + u1) >> 1;
      const ym = (y0 + y1) >> 1;
      g.box(wallPos, y0, um, wallPos, y1, um, PAL.timberLight, 'timber');
      g.box(wallPos, ym, u0, wallPos, ym, u1, PAL.timberLight, 'timber');
      panesRaw.push({
        cx: toX(wallPos + (outwardSign > 0 ? -0.5 : 0.5)),
        cy: toY((y0 + y1) * 0.5),
        cz: toZ((u0 + u1) * 0.5),
        w: +((u1 - u0) * VS).toFixed(4),
        h: +((y1 - y0) * VS).toFixed(4),
        rotY: outwardSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        tintHex: PAL.windowSky,
      });
    }
  };

  // Front windows
  addCottageWindow('front', 32, 44, 30, 44, PLAN_D, 1);
  addCottageWindow('front', 108, 120, 30, 44, PLAN_D, 1);
  addCottageWindow('front', 32, 44, 66, 80, PLAN_D, 1);
  addCottageWindow('front', 108, 120, 66, 80, PLAN_D, 1);
  // Rear windows
  addCottageWindow('rear', 32, 44, 30, 44, PLAN_C, -1);
  addCottageWindow('rear', 108, 120, 30, 44, PLAN_C, -1);
  addCottageWindow('rear', 32, 44, 66, 80, PLAN_C, -1);
  addCottageWindow('rear', 108, 120, 66, 80, PLAN_C, -1);
  // Left (West) windows
  addCottageWindow('left', 78, 92, 30, 44, PLAN_A, -1);
  addCottageWindow('left', 34, 48, 66, 80, PLAN_A, -1);
  addCottageWindow('left', 78, 92, 66, 80, PLAN_A, -1);
  // Right (East) upper loft windows above waterwheel & sluice
  addCottageWindow('right', 34, 48, 66, 80, PLAN_B, 1);
  addCottageWindow('right', 64, 78, 66, 80, PLAN_B, 1);
  addCottageWindow('right', 92, 104, 66, 80, PLAN_B, 1);

  // --- RIVERVALE STRIPED AWNINGS & MILL GUILD PENNANTS (`clothParts`) ---
  const addCloth = (gx, gy, gz, wVox, hVox, rotY, colorHex) => {
    clothRaw.push({
      cx: toX(gx),
      cy: toY(gy),
      cz: toZ(gz),
      w: +(wVox * VS).toFixed(4),
      h: +(hVox * VS).toFixed(4),
      rotY,
      colorHex,
    });
  };
  addCloth(38, 49, PLAN_D + 3, 18, 6, 0, PAL.awningGreen);
  addCloth(114, 49, PLAN_D + 3, 18, 6, 0, PAL.awningCream);
  addCloth(54, 52, PLAN_D + 14, 6, 16, 0, PAL.awningGreen);
  addCloth(98, 52, PLAN_D + 14, 6, 16, 0, PAL.awningGreen);
  addCloth(38, 49, PLAN_C - 3, 18, 6, Math.PI, PAL.awningGreen);
  addCloth(114, 49, PLAN_C - 3, 18, 6, Math.PI, PAL.awningCream);
  addCloth(PLAN_B + 3, 84, 71, 20, 6, Math.PI * 0.5, PAL.awningGreen);
  addCloth(PLAN_A - 3, 49, 85, 18, 6, -Math.PI * 0.5, PAL.awningCream);

  if (!isLod1) {
    // Climbing ivy tufts along mossy stone plinth corners
    for (const [ix, iz] of [[PLAN_A - 1, PLAN_D + 1], [PLAN_B + 1, PLAN_D + 1], [PLAN_A - 1, PLAN_C - 1]]) {
      g.box(ix - 1, 19, iz - 1, ix + 1, 36, iz + 1, PAL.foliageDark, 'foliage');
      g.box(ix - 1, 28, iz - 1, ix + 1, 44, iz + 1, PAL.foliageLight, 'foliage');
    }
  }
}

/**
 * 4. Pitched Timber-Shingle Gable Roof with Twin Dormers + FINAL Unobstructed Hearth Flue Carve.
 */
function buildGableRoofAndCarveFlue(g) {
  // East-West ridge pitched gable roof (`y = 91..135`)
  const halfSpan = Math.floor((PLAN_D - PLAN_C) * 0.5) + 6; // 51 voxels
  for (let s = 0; s <= 22; s++) {
    const y0 = 91 + s * 2;
    const zInset = s * 2;
    const z0 = PLAN_C - 6 + zInset;
    const z1 = PLAN_D + 6 - zInset;
    if (z0 > z1) break;
    // Solid gable infill walls on West & East ends
    g.box(PLAN_A, y0, Math.max(PLAN_C, z0 + 4), PLAN_A + 3, y0 + 1, Math.min(PLAN_D, z1 - 4), creamPlaster, 'plaster');
    g.box(PLAN_B - 3, y0, Math.max(PLAN_C, z0 + 4), PLAN_B, y0 + 1, Math.min(PLAN_D, z1 - 4), creamPlaster, 'plaster');
    // Overhanging shingle roof courses
    g.box(PLAN_A - 6, y0, z0, PLAN_B + 6, y0 + 1, z0 + 3, shingleRoof, 'tile');
    g.box(PLAN_A - 6, y0, z1 - 3, PLAN_B + 6, y0 + 1, z1, shingleRoof, 'tile');
    // Carved timber bargeboards on West & East gable overhangs
    g.box(PLAN_A - 6, y0, z0, PLAN_A - 4, y0 + 2, z0 + 3, PAL.timberDark, 'timber');
    g.box(PLAN_A - 6, y0, z1 - 3, PLAN_A - 4, y0 + 2, z1, PAL.timberDark, 'timber');
    g.box(PLAN_B + 4, y0, z0, PLAN_B + 6, y0 + 2, z0 + 3, PAL.timberDark, 'timber');
    g.box(PLAN_B + 4, y0, z1 - 3, PLAN_B + 6, y0 + 2, z1, PAL.timberDark, 'timber');
    if (z1 - z0 <= 6) {
      g.box(PLAN_A - 6, y0, z0, PLAN_B + 6, y0 + 2, z1, PAL.roofRidge, 'tile');
      break;
    }
  }
  // Cap the top ridge cleanly
  g.box(PLAN_A - 6, 134, MID_Z - 3, PLAN_B + 6, 137, MID_Z + 3, PAL.roofRidge, 'tile');
  // Decorative carved timber ridge finials
  g.box(PLAN_A - 6, 134, MID_Z - 1, PLAN_A - 4, 142, MID_Z + 1, PAL.timberDark, 'timber');
  g.box(PLAN_B + 4, 134, MID_Z - 1, PLAN_B + 6, 142, MID_Z + 1, PAL.timberDark, 'timber');

  // Twin Pitched Dormers on South & North roof slopes (`x = 64..88, y = 96..118`)
  for (const [z0, z1] of [[PLAN_D - 14, PLAN_D + 2], [PLAN_C - 2, PLAN_C + 14]]) {
    g.box(64, 96, z0, 88, 110, z1, creamPlaster, 'plaster');
    g.box(63, 96, z0, 65, 110, z1, PAL.timberOak, 'timber');
    g.box(87, 96, z0, 89, 110, z1, PAL.timberOak, 'timber');
    for (let ds = 0; ds <= 7; ds++) {
      g.box(62 + ds * 2, 110 + ds, z0 - 2, 90 - ds * 2, 111 + ds, z1 + 2, shingleRoof, 'tile');
    }
  }

  // Re-assert West cobblestone chimney stack cleanly through the roof overhang
  g.box(13, 90, 58, 22, HEARTH_FLUE.topY, 68, PAL.cobbleLight, 'ashlar');
  g.box(12, HEARTH_FLUE.topY - 2, 57, 23, HEARTH_FLUE.topY, 69, PAL.ironDark, MAT_METAL);

  // FINAL PASS: Carve the West Baking Hearth Flue 100% unobstructed from hearth to open sky!
  g.clear(HEARTH_FLUE.x0, 23, HEARTH_FLUE.z0, HEARTH_FLUE.x1, HEARTH_FLUE.topY + 4, HEARTH_FLUE.z1);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const isLod1 = ctx.lod === 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const frames = {
    front: ((_w) => (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _w(u0, v0, d0, u1, v1, d1, c, k))(wallFrame(g, 'front', PLAN_D)),
    rear: ((_w) => (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _w(u0, v0, d0, u1, v1, d1, c, k))(wallFrame(g, 'rear', PLAN_C)),
    left: ((_w) => (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _w(u0, v0, d0, u1, v1, d1, c, k))(wallFrame(g, 'left', PLAN_A)),
    right: ((_w) => (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _w(u0, v0, d0, u1, v1, d1, c, k))(wallFrame(g, 'right', PLAN_B)),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildFoundationAndDryCreek(g);
  buildWaterwheelAndDryFlume(g, isLod1);
  buildMillCottageBody(g, frames, isLod1, panesRaw, clothRaw);
  buildGableRoofAndCarveFlue(g);

  ctx.inspectGrid?.(g, 'root');

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta: {
      minY: ORIGIN_Y,
      gradeVoxels: GRADE,
      plinthHeightM: +(GRADE * VS).toFixed(4),
      solidSkirt: true,
    },
    groundOffsetY: 0,
    glassPanes: panesRaw,
    clothParts: clothRaw,
  });

  // Direct Y-shift of every vertex buffer by ORIGIN_Y so bufMinY === bounds.min.y === -1.0m
  if (h?.object3D?.buffers) {
    for (let bi = 0; bi < h.object3D.buffers.length; bi++) {
      const pos = h.object3D.buffers[bi]?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += ORIGIN_Y;
      }
    }
  }
  if (h?.bounds) {
    h.groundOffsetY = 0;
    h.bounds.min.y = ORIGIN_Y;
    h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
    if (h.object3D) h.object3D.bounds = h.bounds;
  }

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.125,"z":4.5938},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.125,"z":3.6938},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.125,"z":4.5938},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0041,"y":0.125,"z":0.1734},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0041,"y":0.125,"z":-0.5766},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0041,"y":0.125,"z":0.1734},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.0041,"y":0.125,"z":1.0959},"yaw":3.1416},"contactLocal":{"position":{"x":1.0041,"y":0.125,"z":0.3459},"yaw":3.1416},"exitLocal":{"position":{"x":1.0041,"y":0.125,"z":1.0959},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0041,"y":0.125,"z":0.0081},"yaw":3.1416},"contactLocal":{"position":{"x":1.0041,"y":0.125,"z":-0.6919},"yaw":3.1416},"exitLocal":{"position":{"x":1.0041,"y":0.125,"z":0.0081},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.525,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.725,"z":3.4938},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.725,"z":2.6438},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.725,"z":3.4938},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.125,3.6938]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0041,0.125,-0.5766],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.0041,0.125,0.3459]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0041,0.125,-0.6919],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.525,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.725,2.6438]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.3626,9.7375,8.4876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.0349,0.25,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.7442,0.25,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.0349,0.25,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-1.7442,"z":0,"hx":1.8896,"hz":2.9213,"floorY":0.25,"ceiling":2.6},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":1.9296,"z":0,"hx":1.7042,"hz":2.9213,"floorY":0.25,"ceiling":2.6},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-1.7442,"z":0,"hx":1.8896,"hz":2.9213,"floorY":3,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":1.9296,"z":0,"hx":1.7042,"hz":2.9213,"floorY":3,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-0.7994,0.25,0],[1.0775,0.25,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-0.7994,3,0],[1.0775,3,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-1.7442,0.25,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[1.9296,0.25,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-1.7442,3,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[1.9296,3,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.0349,"z":0,"hx":1.5989,"hz":2.9213,"floorY":0.25,"ceiling":2.6},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":1.6389,"z":0,"hx":1.995,"hz":2.9213,"floorY":0.25,"ceiling":2.6},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-2.0349,"z":0,"hx":1.5989,"hz":2.9213,"floorY":3,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":1.6389,"z":0,"hx":1.995,"hz":2.9213,"floorY":3,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.2354,0.25,0],[0.6414,0.25,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-1.2354,3,0],[0.6414,3,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.0349,0.25,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[1.6389,0.25,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-2.0349,3,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[1.6389,3,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c7_homeb_halfling_creek_grist_cot_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c7_homeb_halfling_creek_grist_cot_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
