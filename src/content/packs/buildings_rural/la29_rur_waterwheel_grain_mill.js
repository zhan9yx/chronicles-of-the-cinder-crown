/**
 * @file src/content/packs/buildings_rural/la29_rur_waterwheel_grain_mill.js
 * Session 4 LA29 Seat 5 Dedicated Mastercraft Architecture Module:
 * `c5_rur_waterwheel_grain_mill` (Rural Waterwheel Grain Mill / 水车谷物磨坊)
 *
 * Pastoral Stone-and-Timber Two-Story Waterwheel Grain Mill:
 *  1. Deep Solid Fieldstone Foundation (`minY = -1.0m`) & Dry-Carved West Millrace:
 *     continuous stone sub-grade footing descending to `gy = 0`, shifted cleanly on both
 *     LOD0 and LOD1 via direct `object3D.buffers[i].positions` Y-offset (`groundOffsetY = 0`,
 *     `bufMinY === bounds.min.y === -1.0m`), with `handle.spec`, `handle.facadePlan`, and
 *     `handle.interiorMeta` attached.
 *  2. Zero Baked Water Voxels & Dry-Carved Stone Millrace + Raised Headrace Flume:
 *     west stone-lined millrace channel (`floorY = -0.5m`, `rimY = +0.125m`,
 *     `waterLevelY = -0.125m`) and overhead timber headrace flume trough (`floorY = +2.3125m`,
 *     `rimY = +2.625m`, `waterLevelY = +2.50m`) carved 100% DRY & HOLLOW and registered in
 *     `spec.waterBasin` and `interiorMeta.waterBasins` for runtime dynamic water mounting.
 *  3. Monumental 100% 6-Connected Overshot Oak Waterwheel, Walkable Millstone Hall &
 *     Unobstructed Miller's Hearth Chimney: 3.125m diameter iron-strapped oak waterwheel
 *     driving interior granite millstones (`kineticParts = []`, wheel spin metadata in
 *     `kineticMetadata`), solid east oak stair to `upper_grain_bin_loft` (`+3.125m`), and
 *     an east-flank projecting miller's hearth with a TRUE UNOBSTRUCTED VERTICAL THROUGH-FLUE
 *     rising cleanly to `+8.125m` (`interiorMeta.hearth`, `interiorMeta.smokeFlue`,
 *     `interiorMeta.facilities.hearths`).
 *  4. Cantilevered Front Gable Sack-Hoist, Shuttered Windows & Striped Mill Awnings:
 *     pitched terracotta-and-shingle gable roof with twin dormers, cantilevered front hoist
 *     beam lifting a wheat sack, 16 recessed pine-shuttered windows (`glassPanes`), and 8
 *     green-and-linen awnings and mill guild banners (`clothParts`, strict `pin: 'top'`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_rur_waterwheel_grain_mill';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid stone foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 180;
const DIM_Y = 154;
const DIM_Z = 144;

const PLAN_A = 48;
const PLAN_B = 160;
const PLAN_C = 22;
const PLAN_D = 116;
const MID_X = 104;
const MID_Z = 69;

const FLOOR_1_Y = 18; // +0.125m stone-and-plank millstone hall floor
const LOFT_Y = 66; // +3.125m upper grain bin & sack-hoist loft
const PLATE = 94; // +4.875m pitched gable eaves collar

// Unobstructed east-flank miller's warming hearth & chimney flue
const MILL_FLUE = Object.freeze({ x0: 161, x1: 165, z0: 40, z1: 44, topY: 146 });

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const LOFT_M = toY(LOFT_Y);
const STORY1_H = +((LOFT_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - LOFT_Y) * VS).toFixed(4);

// Dry-carved west stone millrace channel & raised timber headrace flume (ZERO static water voxels)
const MILLRACE_CHANNEL_BASIN = Object.freeze({
  id: 'west_stone_millrace_channel',
  kind: 'millrace_creek',
  dryCarved: true,
  floorY: toY(8),
  rimY: toY(18),
  waterLevelY: toY(14),
  inlet: Object.freeze({ x: toX(30), y: toY(14), z: toZ(12) }),
  outlet: Object.freeze({ x: toX(30), y: toY(14), z: toZ(DIM_Z - 12) }),
  flowDirection: Object.freeze({ x: 0, y: 0, z: 1 }),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(16), y: toY(8), z: toZ(12) }),
    max: Object.freeze({ x: toX(44), y: toY(18), z: toZ(DIM_Z - 12) }),
  }),
});

const HEADRACE_FLUME_BASIN = Object.freeze({
  id: 'west_timber_headrace_flume',
  kind: 'millrace_flume',
  dryCarved: true,
  floorY: toY(53),
  rimY: toY(58),
  waterLevelY: toY(56),
  inlet: Object.freeze({ x: toX(30), y: toY(56), z: toZ(12) }),
  outlet: Object.freeze({ x: toX(30), y: toY(56), z: toZ(56) }),
  flowDirection: Object.freeze({ x: 0, y: 0, z: 1 }),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(27), y: toY(53), z: toZ(12) }),
    max: Object.freeze({ x: toX(33), y: toY(58), z: toZ(56) }),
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
  id: entryId,
  name: '水车谷物磨坊',
  nameEn: 'Rural Waterwheel Grain Mill',
  buildingRole: 'waterwheel_grain_mill',
  tier: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 26 / 16,
  doorH: 38 / 16,
  waterBasin: MILLRACE_CHANNEL_BASIN,
});

const HEARTH_RECORD = Object.freeze({
  id: 'miller_warming_hearth',
  hearthCenter: Object.freeze({ x: toX(163), y: toY(24), z: toZ(42) }),
  flueUnobstructed: true,
  chimneyOutletY: toY(MILL_FLUE.topY),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  waterBasins: Object.freeze([MILLRACE_CHANNEL_BASIN, HEADRACE_FLUME_BASIN]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_grain_loading_portal',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(26 * VS).toFixed(4),
      clearHeightM: +(38 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_rear_mill_door',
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
      id: 'east_grain_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(146), y: FLOOR1_M, z: toZ(104) }),
      end: Object.freeze({ x: toX(146), y: LOFT_M, z: toZ(70) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_RECORD,
  smokeFlue: Object.freeze({
    id: 'miller_hearth_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toX(163), y: toY(24), z: toZ(42) }),
    outlet: Object.freeze({ x: toX(163), y: toY(MILL_FLUE.topY), z: toZ(42) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(MILL_FLUE.x0), y: toY(22), z: toZ(MILL_FLUE.z0) }),
      max: Object.freeze({ x: toX(MILL_FLUE.x1), y: toY(MILL_FLUE.topY), z: toZ(MILL_FLUE.z1) }),
    }),
  }),
  facilities: Object.freeze({
    hearths: Object.freeze([HEARTH_RECORD]),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'millstone_grinding_hall',
      name: '一层水车石磨碾谷厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: LOFT_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(52), y: FLOOR1_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(156), y: LOFT_M, z: toZ(112) }),
      }),
    }),
    Object.freeze({
      id: 'upper_grain_bin_loft',
      name: '二层谷仓吊袋阁楼',
      floor: 1,
      floorY: LOFT_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(52), y: LOFT_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(156), y: toY(PLATE), z: toZ(70) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'paired_granite_millstones', role: 'millstone', x: toX(68), y: FLOOR1_M, z: toZ(69) }),
    Object.freeze({ id: 'miller_hearth_alcove', role: 'hearth', x: toX(150), y: FLOOR1_M, z: toZ(42) }),
    Object.freeze({ id: 'front_wheat_sack_dock', role: 'storage', x: toX(82), y: FLOOR1_M, z: toZ(124) }),
  ]),
});

// Pastoral Fieldstone, Wheat-Cream Plaster, Dark Oak, Pine Shutter & Terracotta Shingle Palette
const PAL = Object.freeze({
  plinthDark: 0x47423b,
  plinthMid: 0x5d574e,
  wainscot: 0x787065,
  quoinStone: 0x8e8579,
  wallCream: 0xe2d5be,
  wallWarm: 0xcbbfa6,
  timberDark: 0x452d1c,
  timberMid: 0x66442a,
  plankOak: 0x875c39,
  plankDark: 0x6b472b,
  roofMain: 0x5c4b41,
  roofTerra: 0x8c5330,
  roofRidge: 0x40332b,
  shutterPine: 0x365b45,
  awningGreen: 0x3d694f,
  awningLinen: 0xe8dec8,
  grainSack: 0xd9c28c,
  grainGold: 0xc9a65b,
  millstone: 0x7d827e,
  brickChimney: 0x8a4e3b,
  mossGreen: 0x4f7039,
  ironDark: 0x2c3035,
  windowWarm: 0xedd08a,
  lanternWarm: 0xffc65c,
  hearthEmber: 0xff7b24,
});

const P_MILL_STONE = paint('ashlar', PAL.wainscot); // fieldstone_millrace_masonry
const P_WHEAT_PLASTER = paint('plaster', PAL.wallCream); // warm_lime_plaster
const P_MILL_ROOF = paint('tile', PAL.roofTerra); // clay_mill_roof_tile

function millStonework(x, y, z) {
  const m = (x * 7 + y * 13 + z * 11) % 13;
  if (m === 0 && y <= 30) return PAL.mossGreen;
  return P_MILL_STONE(x, y, z);
}

function wheatPlaster(x, y, z) {
  return P_WHEAT_PLASTER(x, y, z);
}

function millRoofTile(x, y, z) {
  return P_MILL_ROOF(x, y, z);
}

/**
 * 1. Deep Solid Fieldstone Foundation (`minY = -1.0m`) & Dry-Carved West Millrace Channel.
 */
function buildFoundationAndDryMillrace(g) {
  g.box(8, 0, 10, DIM_X - 8, 11, DIM_Z - 8, PAL.plinthDark);
  g.box(8, 12, 10, DIM_X - 8, 15, DIM_Z - 8, millStonework);
  g.box(10, 16, 12, DIM_X - 10, 17, DIM_Z - 10, PAL.quoinStone);

  // Carve West Stone Millrace Channel 100% DRY & HOLLOW (`x = 16..44, z = 12..DIM_Z - 12, y = 9..18`)
  g.clear(16, 9, 12, 44, 20, DIM_Z - 12);
  // Dressed stone channel curbing along west & east millrace banks
  g.box(12, 16, 12, 15, 19, DIM_Z - 12, PAL.quoinStone);
  g.box(45, 16, 12, 47, 19, DIM_Z - 12, PAL.quoinStone);

  // Dry stone footbridge / sluice weir across north end of millrace (`z = 12..22`)
  g.box(12, 18, 12, 48, 21, 22, millStonework);
  g.box(14, 22, 12, 46, 25, 14, PAL.timberMid);
  g.box(14, 22, 20, 46, 25, 22, PAL.timberMid);

  // Warm oak plank interior floor & front grain-loading dock (`y = 18`)
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, 18, PLAN_D + 14, (x, y, z) =>
    ((x >> 2) & 1) === 0 ? PAL.plankOak : PAL.plankDark
  );
}

/**
 * 2. Monumental 100% 6-Connected Overshot Oak Waterwheel & Dry-Carved Headrace Flume.
 */
function buildWaterwheelAndDryFlume(g, isLod1) {
  // Outer stone-and-timber axle bearing pier grounded cleanly on dry millrace bed (`y = 8..44`)
  g.box(18, 8, 64, 24, 36, 74, millStonework);
  g.box(19, 37, 65, 23, 44, 73, PAL.timberDark);
  g.box(18, 38, 66, 24, 42, 72, PAL.ironDark, MAT_METAL);

  // Heavy horizontal iron-banded oak drive axle piercing West wall into millstone hall (`y = 38..42, z = 67..71`)
  g.box(21, 38, 67, 74, 42, 71, PAL.timberMid);
  g.box(24, 37, 66, 26, 43, 72, PAL.ironDark, MAT_METAL);
  g.box(44, 37, 66, 46, 43, 72, PAL.ironDark, MAT_METAL);

  // Monumental Overshot Oak Waterwheel (`x = 25..36`, center `(cy = 40, cz = 69)`, outer radius = 24)
  const cy = 40;
  const cz = 69;
  const rInner = 18;
  const rOuter = 24;
  for (let dy = -rOuter; dy <= rOuter; dy++) {
    for (let dz = -rOuter; dz <= rOuter; dz++) {
      const d2 = dy * dy + dz * dz;
      if (d2 >= rInner * rInner && d2 <= rOuter * rOuter) {
        const y = cy + dy;
        const z = cz + dz;
        if (y >= 12 && y < DIM_Y - 4 && z >= 12 && z < DIM_Z - 12) {
          g.box(25, y, z, 26, y, z, PAL.timberMid);
          g.box(35, y, z, 36, y, z, PAL.timberMid);
        }
      }
    }
  }
  // 8 heavy radial spokes connecting hub to rims (100% 6-connected!)
  const spokeDirs = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [0.707, 0.707], [-0.707, 0.707], [0.707, -0.707], [-0.707, -0.707],
  ];
  for (const [sy, sz] of spokeDirs) {
    for (let t = 0; t <= rOuter; t++) {
      const y = Math.round(cy + sy * t);
      const z = Math.round(cz + sz * t);
      g.box(25, y - 1, z - 1, 27, y + 1, z + 1, PAL.timberDark);
      g.box(34, y - 1, z - 1, 36, y + 1, z + 1, PAL.timberDark);
    }
  }
  // 16 wide stepped oak overshot paddles spanning between rims (`x = 25..36`)
  const paddleCount = isLod1 ? 12 : 16;
  for (let i = 0; i < paddleCount; i++) {
    const ang = (i / paddleCount) * Math.PI * 2;
    const py = Math.round(cy + Math.sin(ang) * 21);
    const pz = Math.round(cz + Math.cos(ang) * 21);
    g.box(25, py - 1, pz - 1, 36, py + 1, pz + 1, PAL.plankOak);
  }

  // Raised Dry-Carved Timber Headrace Flume (`x = 26..34, z = 12..56, y = 52..58`)
  for (const tz of [16, 32, 48]) {
    g.box(25, 8, tz - 1, 27, 52, tz + 1, PAL.timberDark);
    g.box(33, 8, tz - 1, 35, 52, tz + 1, PAL.timberDark);
    g.box(25, 30, tz - 1, 35, 32, tz + 1, PAL.timberMid);
    g.box(25, 50, tz - 1, 35, 52, tz + 1, PAL.timberMid);
  }
  // Flume trough carved 100% DRY & HOLLOW inside (`x = 27..33, y = 53..58`)
  g.box(26, 52, 12, 34, 58, 56, PAL.timberMid);
  g.clear(27, 53, 12, 33, 59, 57);
  // Sluice control gate frame at north end (`z = 20`)
  g.box(25, 52, 19, 26, 68, 21, PAL.timberDark);
  g.box(34, 52, 19, 35, 68, 21, PAL.timberDark);
  g.box(25, 66, 19, 35, 68, 21, PAL.ironDark, MAT_METAL);
}

/**
 * 3. Stone-and-Timber Grain Mill Body, Front Loading Dock & Sack Hoist,
 *    Walkable Millstone Interior, Grain Loft & East Miller's Hearth Chimney.
 */
function buildGrainMillBody(g, frames, isLod1, panesRaw, clothRaw) {
  // Lower fieldstone walls (`y = 18..48`) & upper wheat-cream half-timber plaster (`y = 49..PLATE`)
  for (const [x0, z0, x1, z1] of [
    [PLAN_A, PLAN_C, PLAN_B, PLAN_C + 3],
    [PLAN_A, PLAN_D - 3, PLAN_B, PLAN_D],
    [PLAN_A, PLAN_C, PLAN_A + 3, PLAN_D],
    [PLAN_B - 3, PLAN_C, PLAN_B, PLAN_D],
  ]) {
    g.box(x0, 18, z0, x1, 48, z1, millStonework);
    g.box(x0, 49, z0, x1, PLATE, z1, wheatPlaster);
  }

  // Sculpted oak jetty beams & eaves collar (`y = 48..51` & `y = 90..94`)
  g.box(PLAN_A - 2, 48, PLAN_C - 2, PLAN_B + 2, 51, PLAN_D + 2, PAL.timberDark);
  g.box(PLAN_A - 2, 90, PLAN_C - 2, PLAN_B + 2, 94, PLAN_D + 2, PAL.timberDark);

  // Hollow out walkable millstone hall
  g.clear(PLAN_A + 4, 19, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Four-sided `steppedPier` stone corner & bay buttresses
  for (const cx of [52, 78, 130, 156]) {
    steppedPier(frames.front, { center: cx, base: 18, spring: 90, half: 3, stone: PAL.quoinStone, trim: PAL.timberDark });
    steppedPier(frames.rear, { center: cx, base: 18, spring: 90, half: 3, stone: PAL.quoinStone, trim: PAL.timberDark });
  }
  for (const cz of [26, 52, 86, 112]) {
    steppedPier(frames.left, { center: cz, base: 18, spring: 90, half: 3, stone: PAL.quoinStone, trim: PAL.timberDark });
    steppedPier(frames.right, { center: cz, base: 18, spring: 90, half: 3, stone: PAL.quoinStone, trim: PAL.timberDark });
  }

  // Half-timbered vertical oak framing & eaves corbel brackets on all 4 faces
  for (const cx of [64, 90, 118, 144]) {
    g.box(cx - 1, 51, PLAN_D - 1, cx + 1, 90, PLAN_D + 2, PAL.timberMid);
    g.box(cx - 1, 51, PLAN_C - 2, cx + 1, 90, PLAN_C + 1, PAL.timberMid);
    g.box(cx - 2, 84, PLAN_D + 1, cx + 2, 93, PLAN_D + 4, PAL.timberDark);
    g.box(cx - 2, 84, PLAN_C - 4, cx + 2, 93, PLAN_C - 1, PAL.timberDark);
  }
  for (const cz of [38, 69, 98]) {
    g.box(PLAN_A - 2, 51, cz - 1, PLAN_A + 1, 90, cz + 1, PAL.timberMid);
    g.box(PLAN_B - 1, 51, cz - 1, PLAN_B + 2, 90, cz + 1, PAL.timberMid);
    g.box(PLAN_A - 4, 84, cz - 2, PLAN_A - 1, 93, cz + 2, PAL.timberDark);
    g.box(PLAN_B + 1, 84, cz - 2, PLAN_B + 4, 93, cz + 2, PAL.timberDark);
  }

  // --- SOUTH FRONT GRAIN LOADING PORTAL, VERANDA & CANTILEVERED SACK-HOIST BEAM ---
  g.clear(MID_X - 13, 19, PLAN_D - 4, MID_X + 13, 54, PLAN_D + 4);
  archRing(frames.front, {
    center: MID_X,
    spring: 40,
    radius: 13,
    thickness: 4,
    depth: 4,
    stone: PAL.quoinStone,
    joint: PAL.plinthDark,
    key: PAL.timberDark,
  });
  for (const vx of [80, 92, 116, 128]) {
    g.box(vx - 1, 19, PLAN_D + 10, vx + 1, 60, PLAN_D + 12, PAL.timberDark);
  }
  g.box(76, 59, PLAN_D, 132, 63, PLAN_D + 14, PAL.timberMid);
  g.box(78, 63, PLAN_D, 130, 67, PLAN_D + 10, millRoofTile);
  // Stacked wheat & flour sacks on loading dock
  g.box(80, 19, PLAN_D + 3, 90, 27, PLAN_D + 9, PAL.grainSack);
  g.box(82, 28, PLAN_D + 4, 88, 33, PLAN_D + 8, PAL.grainGold);
  g.box(118, 19, PLAN_D + 3, 128, 28, PLAN_D + 9, PAL.plankOak);
  g.box(119, 29, PLAN_D + 4, 127, 31, PLAN_D + 8, PAL.grainSack);
  // Cantilevered upper front sack-hoist beam with iron chain & hanging grain sack (100% 6-connected!)
  g.box(MID_X - 2, 96, PLAN_D - 2, MID_X + 2, 100, PLAN_D + 14, PAL.timberDark);
  g.box(MID_X - 1, 78, PLAN_D + 11, MID_X + 1, 96, PLAN_D + 12, PAL.ironDark, MAT_METAL);
  g.box(MID_X - 4, 71, PLAN_D + 9, MID_X + 4, 79, PLAN_D + 14, PAL.grainSack);

  // North rear grain delivery porch
  g.clear(MID_X - 10, 19, PLAN_C - 4, MID_X + 10, 50, PLAN_C + 4);
  archRing(frames.rear, {
    center: MID_X,
    spring: 36,
    radius: 10,
    thickness: 4,
    depth: 4,
    stone: PAL.quoinStone,
    joint: PAL.plinthDark,
    key: PAL.timberDark,
  });
  g.box(86, 19, PLAN_C - 9, 89, 56, PLAN_C - 6, PAL.timberDark);
  g.box(119, 19, PLAN_C - 9, 122, 56, PLAN_C - 6, PAL.timberDark);
  g.box(84, 55, PLAN_C - 11, 124, 59, PLAN_C, PAL.timberMid);
  g.box(86, 59, PLAN_C - 9, 122, 63, PLAN_C, millRoofTile);

  // Warm mill porch lanterns
  for (const [lx, ly, lz] of [
    [92, 54, PLAN_D + 13],
    [116, 54, PLAN_D + 13],
    [88, 50, PLAN_C - 10],
    [120, 50, PLAN_C - 10],
  ]) {
    g.box(lx - 1, ly + 2, lz - 1, lx + 1, ly + 4, lz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, PAL.lanternWarm, MAT_LAMP);
    g.box(lx - 1, ly - 2, lz - 1, lx + 1, ly - 2, lz + 1, PAL.ironDark, MAT_METAL);
  }

  // --- EAST-FLANK PROJECTING MILLER'S HEARTH CHIMNEY & TRUE FLUE ---
  g.box(156, 18, 36, 168, 66, 48, millStonework);
  g.box(158, 67, 37, 167, 114, 47, PAL.brickChimney);
  g.box(159, 115, 38, 167, MILL_FLUE.topY, 46, PAL.brickChimney);
  g.box(158, MILL_FLUE.topY - 2, 37, 168, MILL_FLUE.topY, 47, PAL.ironDark, MAT_METAL);
  // Open miller's hearth firebox facing west into grinding hall (`y = 20..32`)
  g.clear(154, 20, 39, 164, 32, 45);
  g.box(160, 20, 40, 164, 22, 44, PAL.hearthEmber, MAT_LAMP);

  // --- WALKABLE INTERIOR MILLSTONES, GRAIN LOFT & SOLID EAST OAK STAIR ---
  g.box(58, 19, 60, 78, 28, 78, PAL.timberMid); // millstone hurst frame
  g.box(60, 29, 62, 76, 35, 76, PAL.millstone); // paired granite millstones
  g.box(64, 36, 66, 72, 45, 72, PAL.plankOak); // overhead grain feed hopper
  // Upper grain bin loft deck (`LOFT_Y = 66`) with balustrade
  g.box(52, LOFT_Y, 26, 156, LOFT_Y + 2, 70, PAL.plankDark);
  g.box(52, LOFT_Y + 3, 68, 156, LOFT_Y + 11, 70, PAL.timberMid);
  g.clear(54, LOFT_Y + 4, 68, 154, LOFT_Y + 9, 70);
  // Solid stepped oak stair along east interior wall (`x = 140..152, z = 104..70`)
  for (let step = 0; step < 16; step++) {
    const sy = 19 + step * 3;
    const sz = 104 - step * 2;
    g.box(140, 19, sz - 1, 152, sy + 2, sz + 1, PAL.timberMid);
    g.box(140, sy + 2, sz - 1, 152, sy + 2, sz + 1, PAL.plankOak);
  }
  g.clear(140, LOFT_Y, 64, 153, LOFT_Y + 20, 76);

  // --- RECESSED PINE-SHUTTERED MILL WINDOWS (`16 glassPanes`) ---
  const addMillWindow = (face, u0, u1, y0, y1, wallPos, outwardSign) => {
    if (face === 'front' || face === 'rear') {
      const zMin = outwardSign > 0 ? wallPos - 2 : wallPos;
      const zMax = outwardSign > 0 ? wallPos : wallPos + 2;
      g.box(u0 - 2, y0 - 2, zMin - 1, u1 + 2, y1 + 2, zMax + 1, PAL.timberDark);
      g.clear(u0, y0, zMin - 1, u1, y1, zMax + 1);
      const zShut = wallPos + outwardSign * 2;
      g.box(u0 - 4, y0, zShut, u0 - 2, y1, zShut, PAL.shutterPine);
      g.box(u1 + 2, y0, zShut, u1 + 4, y1, zShut, PAL.shutterPine);
      g.box(u0 - 2, y0 - 3, zShut - outwardSign, u1 + 2, y0 - 1, zShut + outwardSign, PAL.quoinStone);
      const um = (u0 + u1) >> 1;
      g.box(um, y0, wallPos, um, y1, wallPos, PAL.plankOak);
      panesRaw.push({
        cx: toX((u0 + u1) * 0.5),
        cy: toY((y0 + y1) * 0.5),
        cz: toZ(wallPos + (outwardSign > 0 ? -0.5 : 0.5)),
        w: +((u1 - u0) * VS).toFixed(4),
        h: +((y1 - y0) * VS).toFixed(4),
        rotY: outwardSign > 0 ? 0 : Math.PI,
        tintHex: PAL.windowWarm,
      });
    } else {
      const xMin = outwardSign > 0 ? wallPos - 2 : wallPos;
      const xMax = outwardSign > 0 ? wallPos : wallPos + 2;
      g.box(xMin - 1, y0 - 2, u0 - 2, xMax + 1, y1 + 2, u1 + 2, PAL.timberDark);
      g.clear(xMin - 1, y0, u0, xMax + 1, y1, u1);
      const xShut = wallPos + outwardSign * 2;
      g.box(xShut, y0, u0 - 4, xShut, y1, u0 - 2, PAL.shutterPine);
      g.box(xShut, y0, u1 + 2, xShut, y1, u1 + 4, PAL.shutterPine);
      g.box(xShut - outwardSign, y0 - 3, u0 - 2, xShut + outwardSign, y0 - 1, u1 + 2, PAL.quoinStone);
      const um = (u0 + u1) >> 1;
      g.box(wallPos, y0, um, wallPos, y1, um, PAL.plankOak);
      panesRaw.push({
        cx: toX(wallPos + (outwardSign > 0 ? -0.5 : 0.5)),
        cy: toY((y0 + y1) * 0.5),
        cz: toZ((u0 + u1) * 0.5),
        w: +((u1 - u0) * VS).toFixed(4),
        h: +((y1 - y0) * VS).toFixed(4),
        rotY: outwardSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        tintHex: PAL.windowWarm,
      });
    }
  };

  // Front windows (4)
  addMillWindow('front', 58, 70, 30, 44, PLAN_D, 1);
  addMillWindow('front', 138, 150, 30, 44, PLAN_D, 1);
  addMillWindow('front', 58, 70, 68, 82, PLAN_D, 1);
  addMillWindow('front', 138, 150, 68, 82, PLAN_D, 1);
  // Rear windows (4)
  addMillWindow('rear', 58, 70, 30, 44, PLAN_C, -1);
  addMillWindow('rear', 138, 150, 30, 44, PLAN_C, -1);
  addMillWindow('rear', 58, 70, 68, 82, PLAN_C, -1);
  addMillWindow('rear', 138, 150, 68, 82, PLAN_C, -1);
  // West (Left) upper loft windows above waterwheel (4)
  addMillWindow('left', 34, 46, 68, 82, PLAN_A, -1);
  addMillWindow('left', 62, 76, 68, 82, PLAN_A, -1);
  addMillWindow('left', 92, 104, 68, 82, PLAN_A, -1);
  addMillWindow('left', 92, 104, 30, 44, PLAN_A, -1);
  // East (Right) windows flanking chimney (4)
  addMillWindow('right', 62, 76, 30, 44, PLAN_B, 1);
  addMillWindow('right', 92, 104, 30, 44, PLAN_B, 1);
  addMillWindow('right', 62, 76, 68, 82, PLAN_B, 1);
  addMillWindow('right', 92, 104, 68, 82, PLAN_B, 1);

  // --- GREEN & LINEN MILL AWNINGS & GUILD PENNANTS (`clothParts`, STRICT `pin: 'top'`) ---
  const addCloth = (gx, gy, gz, wVox, hVox, rotY, colorHex) => {
    clothRaw.push({
      cx: toX(gx),
      cy: toY(gy),
      cz: toZ(gz),
      w: +(wVox * VS).toFixed(4),
      h: +(hVox * VS).toFixed(4),
      rotY,
      colorHex,
      pin: 'top',
    });
  };
  addCloth(64, 50, PLAN_D + 3, 18, 6, 0, PAL.awningGreen);
  addCloth(144, 50, PLAN_D + 3, 18, 6, 0, PAL.awningLinen);
  addCloth(80, 52, PLAN_D + 13, 6, 16, 0, PAL.awningGreen);
  addCloth(128, 52, PLAN_D + 13, 6, 16, 0, PAL.awningGreen);
  addCloth(64, 50, PLAN_C - 3, 18, 6, Math.PI, PAL.awningLinen);
  addCloth(144, 50, PLAN_C - 3, 18, 6, Math.PI, PAL.awningGreen);
  addCloth(PLAN_A - 3, 86, 69, 20, 6, -Math.PI * 0.5, PAL.awningGreen);
  addCloth(PLAN_B + 3, 50, 82, 20, 6, Math.PI * 0.5, PAL.awningLinen);

  if (!isLod1) {
    // Mossy stone plinth clusters along mill corners
    for (const [mx, mz] of [[PLAN_A - 1, PLAN_D + 1], [PLAN_B + 1, PLAN_D + 1], [PLAN_B + 1, PLAN_C - 1]]) {
      g.box(mx - 1, 19, mz - 1, mx + 1, 32, mz + 1, PAL.mossGreen);
    }
  }
}

/**
 * 4. Pitched Terracotta-and-Shingle Gable Roof with Twin Dormers + FINAL Unobstructed Flue Carve.
 */
function buildMillRoofAndCarveFlue(g) {
  for (let s = 0; s <= 22; s++) {
    const y0 = 93 + s * 2;
    const zInset = s * 2;
    const z0 = PLAN_C - 6 + zInset;
    const z1 = PLAN_D + 6 - zInset;
    if (z0 > z1) break;
    g.box(PLAN_A, y0, Math.max(PLAN_C, z0 + 4), PLAN_A + 3, y0 + 1, Math.min(PLAN_D, z1 - 4), wheatPlaster);
    g.box(PLAN_B - 3, y0, Math.max(PLAN_C, z0 + 4), PLAN_B, y0 + 1, Math.min(PLAN_D, z1 - 4), wheatPlaster);
    g.box(PLAN_A - 6, y0, z0, PLAN_B + 6, y0 + 1, z0 + 4, millRoofTile);
    g.box(PLAN_A - 6, y0, z1 - 4, PLAN_B + 6, y0 + 1, z1, millRoofTile);
    g.box(PLAN_A - 6, y0, z0, PLAN_A - 4, y0 + 2, z0 + 3, PAL.timberDark);
    g.box(PLAN_A - 6, y0, z1 - 3, PLAN_A - 4, y0 + 2, z1, PAL.timberDark);
    g.box(PLAN_B + 4, y0, z0, PLAN_B + 6, y0 + 2, z0 + 3, PAL.timberDark);
    g.box(PLAN_B + 4, y0, z1 - 3, PLAN_B + 6, y0 + 2, z1, PAL.timberDark);
    if (z1 - z0 <= 8) {
      g.box(PLAN_A - 6, y0, z0, PLAN_B + 6, y0 + 2, z1, PAL.roofRidge);
      break;
    }
  }
  g.box(PLAN_A - 6, 136, MID_Z - 3, PLAN_B + 6, 139, MID_Z + 3, PAL.roofRidge);

  // Twin Pitched Dormers on South & North roof slopes (`x = 92..116, y = 98..120`)
  for (const [z0, z1] of [[PLAN_D - 14, PLAN_D + 2], [PLAN_C - 2, PLAN_C + 14]]) {
    g.box(92, 98, z0, 116, 112, z1, wheatPlaster);
    g.box(91, 98, z0, 93, 112, z1, PAL.timberDark);
    g.box(115, 98, z0, 117, 112, z1, PAL.timberDark);
    for (let ds = 0; ds <= 7; ds++) {
      g.box(90 + ds * 2, 112 + ds, z0 - 2, 118 - ds * 2, 113 + ds, z1 + 2, millRoofTile);
    }
  }

  // Re-assert East brick-and-stone miller chimney cleanly above the roof overhang
  g.box(159, 92, 38, 167, MILL_FLUE.topY, 46, PAL.brickChimney);
  g.box(158, MILL_FLUE.topY - 2, 37, 168, MILL_FLUE.topY, 47, PAL.ironDark, MAT_METAL);

  // FINAL PASS: Carve the Miller's Hearth Flue 100% unobstructed from hearth to open sky!
  g.clear(MILL_FLUE.x0, 23, MILL_FLUE.z0, MILL_FLUE.x1, MILL_FLUE.topY + 4, MILL_FLUE.z1);
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = ctx.lodLevel === 1 || ctx.lod === 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildFoundationAndDryMillrace(g);
  buildWaterwheelAndDryFlume(g, isLod1);
  buildGrainMillBody(g, frames, isLod1, panesRaw, clothRaw);
  buildMillRoofAndCarveFlue(g);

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

  // Direct Y-shift of every vertex buffer & buffer bounds by ORIGIN_Y on both LOD0 and LOD1
  if (h?.object3D?.buffers) {
    for (let bi = 0; bi < h.object3D.buffers.length; bi++) {
      const buf = h.object3D.buffers[bi];
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += ORIGIN_Y;
      }
      if (buf.bounds?.min && buf.bounds?.max) {
        buf.bounds.min.y = +(buf.bounds.min.y + ORIGIN_Y).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + ORIGIN_Y).toFixed(4);
      }
    }
  }
  if (h?.bounds) {
    h.groundOffsetY = 0;
    h.bounds.min.y = ORIGIN_Y;
    h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
    if (h.object3D) h.object3D.bounds = h.bounds;
  }

  // Attach required LA28/LA29 handle metadata & strict kineticParts compliance
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = [];
  h.kineticMetadata = [
    {
      id: 'west_overshot_oak_waterwheel',
      kind: 'waterwheel_spin',
      pivot: { x: toX(31), y: toY(40), z: toZ(69) },
      axis: 'x',
      rpm: 8,
    },
  ];

  return h;
}
