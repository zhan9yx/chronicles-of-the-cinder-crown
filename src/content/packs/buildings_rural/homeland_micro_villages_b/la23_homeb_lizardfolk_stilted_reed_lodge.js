/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la23_homeb_lizardfolk_stilted_reed_lodge.js
 * Session 4 LA23 Seat 10 Dedicated Mastercraft Architecture Module:
 * `c7_homeb_lizardfolk_stilted_reed_lodge` (Lizardfolk Stilted Reed Lodge / 蜥蜴人高脚芦苇屋)
 *
 * Elevated Wetland Stilt-House & Woven-Reed Marsh Lodge:
 *  1. Deep Solid Marsh-Stone Sub-Grade Bed (`minY = -1.0m`) & Stout Ironwood Pilings:
 *     continuous dark silt-stone footing descending to `gy = 0`, shifted cleanly via direct
 *     `object3D.buffers[i].positions` Y-offset (`groundOffsetY = 0`, `bufMinY === bounds.min.y`).
 *  2. Zero Baked Water Voxels & Dry-Carved Wetland Basin (`spec.waterBasin`,
 *     `interiorMeta.waterBasins`): dry-carved under-lodge marsh lagoon (`floorY = -0.5m`,
 *     `rimY = 0.0m`, `waterLevelY = -0.1875m`) and southeast canoe mooring slip carved 100%
 *     DRY & HOLLOW for runtime dynamic water mounting.
 *  3. Wrap-Around Stilted Boardwalk, Fish-Smoking Rack, Walkable Reed Hall & True Smoke Flue:
 *     elevated boardwalk (`+0.875m`) with stepped south access ramp, west fish-smoking drying
 *     rack, mooring bollards, walkable `stilted_reed_hall` with solid interior stair to
 *     `reed_rafter_loft` (`+3.125m`), and a raised stone hearth with a TRUE UNOBSTRUCTED
 *     VERTICAL SMOKE FLUE rising straight through the roof smoke louver hood to `+7.875m`
 *     (`interiorMeta.hearth`, `interiorMeta.smokeFlue`).
 *  4. Thick Bundled Reed Pitched Roof, Bone-and-Vine Eaves Charms & Woven Curtains:
 *     overhanging golden-brown thatched reed gable roof with flared bone ridge horns,
 *     marsh-glow amber lanterns and woven bamboo windows (`14 glassPanes`), and woven reed
 *     and hide sun-awnings and marsh pennants (`8 clothParts`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, timber, thatch, plaster, iron (1-voxel paint())
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_lizardfolk_stilted_reed_lodge';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid marsh-silt foundation bed -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 160;
const DIM_Y = 148;
const DIM_Z = 140;

const PLAN_A = 22;
const PLAN_B = 138;
const PLAN_C = 24;
const PLAN_D = 116;
const MID_X = 80;
const MID_Z = 70;

const FLOOR_1_Y = 30; // +0.875m elevated ironwood stilt deck
const LOFT_Y = 66; // +3.125m upper reed rafter drying loft
const PLATE = 92; // +4.750m overhanging reed roof eaves plate

// Unobstructed stone hearth & fish-smoking vertical smoke flue rising through ridge louver hood
const HEARTH_FLUE = Object.freeze({ x0: 78, x1: 82, z0: 44, z1: 48, topY: 142 });

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const LOFT_M = toY(LOFT_Y);
const STORY1_H = +((LOFT_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - LOFT_Y) * VS).toFixed(4);

// Dry-carved under-lodge marsh lagoon & southeast canoe mooring slip (ZERO static water voxels)
const MARSH_STILT_BASIN = Object.freeze({
  id: 'marsh_under_lodge_lagoon',
  kind: 'marsh_wetland_basin',
  dryCarved: true,
  floorY: toY(8),
  rimY: toY(16),
  waterLevelY: toY(13),
  inlet: Object.freeze({ x: toX(16), y: toY(13), z: toZ(MID_Z) }),
  outlet: Object.freeze({ x: toX(DIM_X - 16), y: toY(13), z: toZ(MID_Z) }),
  flowDirection: Object.freeze({ x: 1, y: 0, z: 0 }),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(14), y: toY(8), z: toZ(14) }),
    max: Object.freeze({ x: toX(DIM_X - 14), y: toY(16), z: toZ(DIM_Z - 14) }),
  }),
});

const CANOE_SLIP_BASIN = Object.freeze({
  id: 'southeast_canoe_mooring_slip',
  kind: 'canoe_slip_channel',
  dryCarved: true,
  floorY: toY(8),
  rimY: toY(16),
  waterLevelY: toY(13),
  inlet: Object.freeze({ x: toX(124), y: toY(13), z: toZ(114) }),
  outlet: Object.freeze({ x: toX(124), y: toY(13), z: toZ(134) }),
  flowDirection: Object.freeze({ x: 0, y: 0, z: 1 }),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(104), y: toY(8), z: toZ(114) }),
    max: Object.freeze({ x: toX(144), y: toY(16), z: toZ(134) }),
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
  name: '蜥蜴人高脚芦苇屋',
  nameEn: 'Lizardfolk Stilted Reed Lodge',
  buildingRole: 'lizardfolk_reed_lodge',
  tier: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 24 / 16,
  doorH: 34 / 16,
  waterBasin: MARSH_STILT_BASIN,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  waterBasins: Object.freeze([MARSH_STILT_BASIN, CANOE_SLIP_BASIN]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_boardwalk_portal',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(34 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_marsh_dock_door',
      side: 'rear',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(20 * VS).toFixed(4),
      clearHeightM: +(32 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_marsh_access_ramp',
      fromFloor: -1,
      toFloor: 0,
      start: Object.freeze({ x: toX(MID_X), y: toY(16), z: toZ(134) }),
      end: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(PLAN_D + 6) }),
      widthM: +(20 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_ironwood_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(34), y: FLOOR1_M, z: toZ(102) }),
      end: Object.freeze({ x: toX(34), y: LOFT_M, z: toZ(66) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  hearth: Object.freeze({
    id: 'marsh_stone_smoking_hearth',
    hearthCenter: Object.freeze({ x: toX(80), y: toY(36), z: toZ(46) }),
  }),
  smokeFlue: Object.freeze({
    id: 'reed_lodge_ridge_smoke_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toX(80), y: toY(36), z: toZ(46) }),
    outlet: Object.freeze({ x: toX(80), y: toY(HEARTH_FLUE.topY), z: toZ(46) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(HEARTH_FLUE.x0), y: toY(34), z: toZ(HEARTH_FLUE.z0) }),
      max: Object.freeze({ x: toX(HEARTH_FLUE.x1), y: toY(HEARTH_FLUE.topY), z: toZ(HEARTH_FLUE.z1) }),
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'stilted_reed_hall',
      name: '高脚干栏芦苇主厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: LOFT_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(26), y: FLOOR1_M, z: toZ(28) }),
        max: Object.freeze({ x: toX(134), y: LOFT_M, z: toZ(112) }),
      }),
    }),
    Object.freeze({
      id: 'reed_rafter_loft',
      name: '上层熏鱼草药梁架阁楼',
      floor: 1,
      floorY: LOFT_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(26), y: LOFT_M, z: toZ(28) }),
        max: Object.freeze({ x: toX(134), y: toY(PLATE), z: toZ(66) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'central_smoking_hearth', role: 'hearth', x: toX(80), y: FLOOR1_M, z: toZ(46) }),
    Object.freeze({ id: 'west_fish_drying_rack', role: 'rack', x: toX(16), y: FLOOR1_M, z: toZ(70) }),
    Object.freeze({ id: 'southeast_mooring_pier', role: 'dock', x: toX(124), y: FLOOR1_M, z: toZ(124) }),
  ]),
});

// Lizardfolk Marsh Silt-Stone, Ironwood, Woven Reed, Bone Totem & Marsh-Glow Palette
const PAL = Object.freeze({
  siltDark: 0x2f3831,
  siltMid: 0x3f4a42,
  marshStone: 0x5e6958,
  mossGreen: 0x456944,
  vineLight: 0x488248,
  vineDark: 0x2e572e,
  reedWallA: 0x9c8b67,
  reedWallB: 0x807152,
  ironwoodDark: 0x382d20,
  ironwoodMid: 0x4a3d2c,
  ironwoodLight: 0x6b5a3f,
  deckPlankA: 0x8a7554,
  deckPlankB: 0x6b5a3f,
  roofReedA: 0x6e5c3d,
  roofReedB: 0x85704b,
  roofRidge: 0x54452d,
  boneIvory: 0xd9d2be,
  smokedFish: 0x9e6c42,
  shutterMoss: 0x425941,
  clothGreen: 0x4b6e46,
  clothHide: 0xd4c8a5,
  windowJade: 0x9cd4a6,
  marshGlow: 0xc9f26e,
  hearthEmber: 0xff8c2e,
  ironDark: 0x333830,
});

const P_SILT_STONE = paint('ashlar', PAL.siltMid);
const P_MARSH_STONE = paint('ashlar', PAL.marshStone);
const P_REED_WALL = paint('thatch', PAL.reedWallA);
const P_REED_ROOF = paint('thatch', PAL.roofReedA);

function marshSiltStone(x, y, z) {
  const m = (x * 7 + y * 11 + z * 13) % 9;
  if (m === 0 && y >= 6) return PAL.mossGreen;
  return (((x >> 2) + (y >> 1) + (z >> 2)) & 1) === 0 ? P_SILT_STONE(x, y, z) : P_MARSH_STONE(x, y, z);
}

function wovenReedWall(x, y, z) {
  return P_REED_WALL(x, y, z);
}

function bundledReedRoof(x, y, z) {
  const m = (x * 5 + y * 13 + z * 7) % 15;
  if (m === 0) return PAL.vineLight;
  return P_REED_ROOF(x, y, z);
}

/**
 * 1. Deep Solid Marsh-Silt Foundation Bed (`minY = -1.0m`), Dry-Carved Wetland Basin,
 *    Stout Ironwood Stilts, Wrap-Around Elevated Boardwalk & Access Ramp.
 */
function buildFoundationStiltsAndBoardwalk(g, isLod1) {
  // Continuous solid sub-grade marsh-silt & river-stone bed (`y = 0..8`)
  g.box(8, 0, 8, DIM_X - 8, 8, DIM_Z - 8, PAL.siltDark);
  // Perimeter raised dry marsh-stone embankment curbs (`y = 9..16`), leaving interior wetland basin DRY & HOLLOW
  g.box(8, 9, 8, DIM_X - 8, 16, 13, marshSiltStone);
  g.box(8, 9, DIM_Z - 13, DIM_X - 8, 16, DIM_Z - 8, marshSiltStone);
  g.box(8, 9, 8, 13, 16, DIM_Z - 8, marshSiltStone);
  g.box(DIM_X - 13, 9, 8, DIM_X - 8, 16, DIM_Z - 8, marshSiltStone);
  // Carve the entire under-lodge marsh lagoon & canoe slip 100% DRY & HOLLOW (`y = 9..28`)
  g.clear(14, 9, 14, DIM_X - 14, 28, DIM_Z - 14);

  // 4x4 Matrix of Stout Rot-Resistant Ironwood Pilings grounded solidly at `y = 0..30`
  const stiltXs = [18, 44, 80, 116, 142];
  const stiltZs = [18, 44, 70, 96, 122];
  for (const sx of stiltXs) {
    for (const sz of stiltZs) {
      g.box(sx - 2, 0, sz - 2, sx + 2, 30, sz + 2, PAL.ironwoodDark);
      g.box(sx - 3, 6, sz - 3, sx + 3, 12, sz + 3, marshSiltStone); // stone piling collar at marsh bed
      // Mossy waterline rings on stilts
      g.box(sx - 2, 13, sz - 2, sx + 2, 15, sz + 2, PAL.mossGreen);
    }
  }
  // Heavy mortised horizontal stilt tie-beams along X and Z at `y = 19..21` and `y = 26..28`
  for (const sz of [18, 44, 70, 96, 122]) {
    g.box(16, 26, sz - 1, 144, 28, sz + 1, PAL.ironwoodMid);
    if (!isLod1 || sz === 18 || sz === 122) {
      g.box(18, 19, sz - 1, 142, 21, sz + 1, PAL.ironwoodDark);
    }
  }
  for (const sx of [18, 44, 80, 116, 142]) {
    g.box(sx - 1, 26, 16, sx + 1, 28, 124, PAL.ironwoodMid);
    if (!isLod1 || sx === 18 || sx === 142) {
      g.box(sx - 1, 19, 18, sx + 1, 21, 122, PAL.ironwoodDark);
    }
  }

  // Elevated Wrap-Around Timber Boardwalk & Lodge Floor Deck (`y = 29..30`)
  g.box(13, 29, 15, 147, 30, 125, (x, y, z) =>
    ((x >> 2) & 1) === 0 ? PAL.deckPlankA : PAL.deckPlankB
  );

  // Boardwalk timber guardrail posts & woven rail bars around outer perimeter
  for (const px of [15, 36, 56, 104, 124, 145]) {
    g.box(px - 1, 31, 123, px + 1, 41, 125, PAL.ironwoodMid);
    g.box(px - 1, 31, 15, px + 1, 41, 17, PAL.ironwoodMid);
  }
  g.box(15, 38, 123, 66, 40, 125, PAL.ironwoodLight);
  g.box(94, 38, 123, 145, 40, 125, PAL.ironwoodLight);
  g.box(15, 38, 15, 66, 40, 17, PAL.ironwoodLight);
  g.box(94, 38, 15, 145, 40, 17, PAL.ironwoodLight);

  // South-Front Stepped Timber Access Ramp descending cleanly to the south embankment (`z = 124..134`)
  for (let step = 0; step < 7; step++) {
    const sy = 29 - step * 2;
    const sz = 124 + step * 1;
    g.box(68, 8, sz, 92, sy, sz + 2, PAL.ironwoodDark);
    g.box(68, sy, sz, 92, sy, sz + 2, PAL.deckPlankA);
  }
  // Ramp handrail posts
  g.box(67, 16, 131, 69, 32, 133, PAL.ironwoodMid);
  g.box(91, 16, 131, 93, 32, 133, PAL.ironwoodMid);

  // Southeast Canoe Mooring Bollards & Carved Dugout Canoe resting on dry slip embankment (`y = 8..16`)
  for (const [bx, bz] of [[112, 128], [136, 128]]) {
    g.box(bx - 1, 0, bz - 1, bx + 1, 24, bz + 1, PAL.ironwoodDark);
    g.box(bx - 1, 24, bz - 1, bx + 1, 26, bz + 1, PAL.boneIvory); // bone cap ornament
  }
  g.box(116, 9, 118, 132, 13, 131, paint('timber', PAL.ironwoodMid));
  g.clear(119, 11, 120, 129, 14, 129); // hollow carved dugout canoe hull

  // West Boardwalk Fish-Smoking & Drying Rack (`x = 13..21, z = 44..94, y = 31..56`)
  for (const rz of [46, 70, 92]) {
    g.box(14, 31, rz - 1, 16, 56, rz + 1, PAL.ironwoodDark);
  }
  g.box(14, 52, 46, 16, 54, 92, PAL.ironwoodLight);
  g.box(14, 42, 46, 16, 44, 92, PAL.ironwoodLight);
  // Hanging smoked marsh-fish bundles (100% 6-connected to crossbars)
  for (let fz = 50; fz <= 88; fz += 8) {
    g.box(14, 45, fz, 16, 52, fz + 2, PAL.smokedFish);
    g.box(14, 35, fz, 16, 42, fz + 2, PAL.smokedFish);
  }
}

/**
 * 2. Woven Reed & Ironwood Lodge Body, Bone-and-Vine Portals, Stone Smoking Hearth,
 *    Walkable Interior Loft, Mullioned Bamboo Windows & Hide/Reed Curtains.
 */
function buildReedLodgeBody(g, frames, isLod1, panesRaw, clothRaw) {
  // Woven golden-brown reed & marsh-clay walls (`4 voxels thick`, `y = 30..PLATE`)
  g.box(PLAN_A, 30, PLAN_C, PLAN_B, PLATE, PLAN_C + 3, wovenReedWall);
  g.box(PLAN_A, 30, PLAN_D - 3, PLAN_B, PLATE, PLAN_D, wovenReedWall);
  g.box(PLAN_A, 30, PLAN_C, PLAN_A + 3, PLATE, PLAN_D, wovenReedWall);
  g.box(PLAN_B - 3, 30, PLAN_C, PLAN_B, PLATE, PLAN_D, wovenReedWall);

  // Heavy dark ironwood horizontal ring-beams & bundled reed eaves collars (`y = 58..61` & `y = 87..91`)
  g.box(PLAN_A - 2, 58, PLAN_C - 2, PLAN_B + 2, 61, PLAN_D + 2, PAL.ironwoodMid);
  g.box(PLAN_A - 3, 87, PLAN_C - 3, PLAN_B + 3, 91, PLAN_D + 3, PAL.ironwoodDark);

  // Hollow out walkable interior reed hall
  g.clear(PLAN_A + 4, 31, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Four-sided `steppedPier` ironwood timber buttresses & vine-wrapped corner columns
  for (const cx of [26, 54, 106, 134]) {
    steppedPier(frames.front, { center: cx, base: 30, spring: 87, half: 3, stone: PAL.ironwoodMid, trim: PAL.boneIvory });
    steppedPier(frames.rear, { center: cx, base: 30, spring: 87, half: 3, stone: PAL.ironwoodMid, trim: PAL.boneIvory });
  }
  for (const cz of [28, 56, 84, 112]) {
    steppedPier(frames.left, { center: cz, base: 30, spring: 87, half: 3, stone: PAL.ironwoodMid, trim: PAL.boneIvory });
    steppedPier(frames.right, { center: cz, base: 30, spring: 87, half: 3, stone: PAL.ironwoodMid, trim: PAL.boneIvory });
  }

  // Projecting ironwood eaves brackets & bone wind-chime ornaments on all 4 faces
  for (const cx of [38, 66, 94, 122]) {
    g.box(cx - 1, 78, PLAN_D + 1, cx + 1, 90, PLAN_D + 5, PAL.ironwoodDark);
    g.box(cx - 1, 74, PLAN_D + 3, cx + 1, 78, PLAN_D + 5, PAL.boneIvory);
    g.box(cx - 1, 78, PLAN_C - 5, cx + 1, 90, PLAN_C - 1, PAL.ironwoodDark);
    g.box(cx - 1, 74, PLAN_C - 5, cx + 1, 78, PLAN_C - 3, PAL.boneIvory);
  }
  for (const cz of [40, 70, 100]) {
    g.box(PLAN_A - 5, 78, cz - 1, PLAN_A - 1, 90, cz + 1, PAL.ironwoodDark);
    g.box(PLAN_A - 5, 74, cz - 1, PLAN_A - 3, 78, cz + 1, PAL.boneIvory);
    g.box(PLAN_B + 1, 78, cz - 1, PLAN_B + 5, 90, cz + 1, PAL.ironwoodDark);
    g.box(PLAN_B + 3, 74, cz - 1, PLAN_B + 5, 78, cz + 1, PAL.boneIvory);
  }

  // --- SOUTH FRONT & NORTH REAR ARCHED TIMBER-AND-BONE PORTALS ---
  g.clear(MID_X - 12, 31, PLAN_D - 4, MID_X + 12, 64, PLAN_D + 3);
  archRing(frames.front, {
    center: MID_X,
    spring: 48,
    radius: 12,
    thickness: 4,
    depth: 4,
    stone: PAL.ironwoodMid,
    joint: PAL.ironwoodDark,
    key: PAL.boneIvory,
  });
  // Projecting reed-thatched porch canopy over South entrance
  g.box(64, 31, PLAN_D + 7, 67, 66, PLAN_D + 10, PAL.ironwoodDark);
  g.box(93, 31, PLAN_D + 7, 96, 66, PLAN_D + 10, PAL.ironwoodDark);
  g.box(62, 65, PLAN_D, 98, 69, PLAN_D + 12, PAL.ironwoodMid);
  g.box(64, 69, PLAN_D, 96, 73, PLAN_D + 9, bundledReedRoof);
  g.box(66, 73, PLAN_D, 94, 76, PLAN_D + 5, bundledReedRoof);

  g.clear(MID_X - 10, 31, PLAN_C - 4, MID_X + 10, 62, PLAN_C + 4);
  archRing(frames.rear, {
    center: MID_X,
    spring: 46,
    radius: 10,
    thickness: 4,
    depth: 4,
    stone: PAL.ironwoodMid,
    joint: PAL.ironwoodDark,
    key: PAL.boneIvory,
  });
  g.box(66, 31, PLAN_C - 9, 69, 64, PLAN_C - 6, PAL.ironwoodDark);
  g.box(91, 31, PLAN_C - 9, 94, 64, PLAN_C - 6, PAL.ironwoodDark);
  g.box(64, 63, PLAN_C - 11, 96, 67, PLAN_C, PAL.ironwoodMid);
  g.box(66, 67, PLAN_C - 8, 94, 71, PLAN_C, bundledReedRoof);

  // Hanging marsh-firefly bioluminescent gourd lanterns
  for (const [lx, ly, lz] of [
    [66, 58, PLAN_D + 11],
    [94, 58, PLAN_D + 11],
    [68, 56, PLAN_C - 10],
    [92, 56, PLAN_C - 10],
  ]) {
    g.box(lx - 1, ly + 2, lz - 1, lx + 1, ly + 5, lz + 1, PAL.ironwoodDark);
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, PAL.marshGlow, MAT_LAMP);
    g.box(lx - 1, ly - 2, lz - 1, lx + 1, ly - 2, lz + 1, PAL.boneIvory);
  }

  // --- CENTRAL-REAR STONE SMOKING HEARTH & VERTICAL CLAY-STONE SMOKE CHIMNEY ---
  // Solid stone hearth pedestal supported down to the sub-grade bed so fire never touches timber!
  g.box(74, 0, 40, 86, 36, 52, marshSiltStone);
  g.box(76, 37, 42, 84, HEARTH_FLUE.topY, 50, marshSiltStone);
  // Open smoking firepit facing south into the reed hall (`y = 33..44`)
  g.clear(77, 33, 44, 83, 44, 54);
  g.box(78, 33, 44, 82, 35, 48, PAL.hearthEmber, MAT_LAMP);

  // --- INTERIOR RAFTER LOFT (`LOFT_Y = 66`) & SOLID STEPPED IRONWOOD STAIR ---
  g.box(26, LOFT_Y, 28, 134, LOFT_Y + 2, 66, PAL.deckPlankB);
  g.box(26, LOFT_Y + 3, 64, 134, LOFT_Y + 11, 66, PAL.ironwoodMid);
  g.clear(28, LOFT_Y + 4, 64, 132, LOFT_Y + 9, 66);
  for (let rx = 32; rx <= 128; rx += 12) {
    g.box(rx, LOFT_Y + 3, 64, rx + 2, LOFT_Y + 11, 66, PAL.ironwoodDark);
  }
  // Solid stepped staircase along west interior wall (`x = 28..40, z = 102..66`)
  for (let step = 0; step < 12; step++) {
    const sy = 31 + step * 3;
    const sz = 102 - step * 3;
    g.box(28, 31, sz - 2, 40, sy + 2, sz + 1, PAL.ironwoodMid);
    g.box(28, sy + 2, sz - 2, 40, sy + 2, sz + 1, PAL.deckPlankA);
  }
  g.clear(28, LOFT_Y, 60, 41, LOFT_Y + 20, 72);

  // --- RECESSED BAMBOO-MULLIONED WINDOWS WITH MOSS SHUTTERS (`glassPanes`) ---
  const addReedWindow = (face, u0, u1, y0, y1, wallPos, outwardSign) => {
    if (face === 'front' || face === 'rear') {
      const zMin = outwardSign > 0 ? wallPos - 2 : wallPos;
      const zMax = outwardSign > 0 ? wallPos : wallPos + 2;
      g.box(u0 - 2, y0 - 2, zMin - 1, u1 + 2, y1 + 2, zMax + 1, PAL.ironwoodDark);
      g.clear(u0, y0, zMin - 1, u1, y1, zMax + 1);
      const zShut = wallPos + outwardSign * 2;
      g.box(u0 - 4, y0, zShut, u0 - 2, y1, zShut, PAL.shutterMoss);
      g.box(u1 + 2, y0, zShut, u1 + 4, y1, zShut, PAL.shutterMoss);
      const um = (u0 + u1) >> 1;
      g.box(um, y0, wallPos, um, y1, wallPos, PAL.ironwoodLight);
      panesRaw.push({
        cx: toX((u0 + u1) * 0.5),
        cy: toY((y0 + y1) * 0.5),
        cz: toZ(wallPos + (outwardSign > 0 ? -0.5 : 0.5)),
        w: +((u1 - u0) * VS).toFixed(4),
        h: +((y1 - y0) * VS).toFixed(4),
        rotY: outwardSign > 0 ? 0 : Math.PI,
        tintHex: PAL.windowJade,
      });
    } else {
      const xMin = outwardSign > 0 ? wallPos - 2 : wallPos;
      const xMax = outwardSign > 0 ? wallPos : wallPos + 2;
      g.box(xMin - 1, y0 - 2, u0 - 2, xMax + 1, y1 + 2, u1 + 2, PAL.ironwoodDark);
      g.clear(xMin - 1, y0, u0, xMax + 1, y1, u1);
      const xShut = wallPos + outwardSign * 2;
      g.box(xShut, y0, u0 - 4, xShut, y1, u0 - 2, PAL.shutterMoss);
      g.box(xShut, y0, u1 + 2, xShut, y1, u1 + 4, PAL.shutterMoss);
      const um = (u0 + u1) >> 1;
      g.box(wallPos, y0, um, wallPos, y1, um, PAL.ironwoodLight);
      panesRaw.push({
        cx: toX(wallPos + (outwardSign > 0 ? -0.5 : 0.5)),
        cy: toY((y0 + y1) * 0.5),
        cz: toZ((u0 + u1) * 0.5),
        w: +((u1 - u0) * VS).toFixed(4),
        h: +((y1 - y0) * VS).toFixed(4),
        rotY: outwardSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        tintHex: PAL.windowJade,
      });
    }
  };

  // Front & Rear windows
  addReedWindow('front', 34, 46, 40, 54, PLAN_D, 1);
  addReedWindow('front', 114, 126, 40, 54, PLAN_D, 1);
  addReedWindow('front', 34, 46, 68, 82, PLAN_D, 1);
  addReedWindow('front', 114, 126, 68, 82, PLAN_D, 1);
  addReedWindow('rear', 34, 46, 40, 54, PLAN_C, -1);
  addReedWindow('rear', 114, 126, 40, 54, PLAN_C, -1);
  addReedWindow('rear', 34, 46, 68, 82, PLAN_C, -1);
  addReedWindow('rear', 114, 126, 68, 82, PLAN_C, -1);
  // Left & Right windows
  addReedWindow('left', 36, 48, 68, 82, PLAN_A, -1);
  addReedWindow('left', 64, 76, 68, 82, PLAN_A, -1);
  addReedWindow('left', 92, 104, 68, 82, PLAN_A, -1);
  addReedWindow('right', 36, 48, 40, 54, PLAN_B, 1);
  addReedWindow('right', 92, 104, 40, 54, PLAN_B, 1);
  addReedWindow('right', 64, 76, 68, 82, PLAN_B, 1);

  // --- WOVEN MARSH-GREEN TAPESTRIES & HIDE SUN-AWNINGS (`clothParts`) ---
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
  addCloth(40, 62, PLAN_D + 3, 18, 6, 0, PAL.clothGreen);
  addCloth(120, 62, PLAN_D + 3, 18, 6, 0, PAL.clothHide);
  addCloth(62, 54, PLAN_D + 11, 6, 18, 0, PAL.clothGreen);
  addCloth(98, 54, PLAN_D + 11, 6, 18, 0, PAL.clothGreen);
  addCloth(40, 62, PLAN_C - 3, 18, 6, Math.PI, PAL.clothHide);
  addCloth(120, 62, PLAN_C - 3, 18, 6, Math.PI, PAL.clothGreen);
  addCloth(PLAN_A - 3, 64, 70, 20, 6, -Math.PI * 0.5, PAL.clothHide);
  addCloth(PLAN_B + 3, 64, 70, 20, 6, Math.PI * 0.5, PAL.clothGreen);

  if (!isLod1) {
    // Trailing marsh vines draping down the four corner stilt columns
    for (const [vx, vz] of [
      [PLAN_A - 1, PLAN_D + 1],
      [PLAN_B + 1, PLAN_D + 1],
      [PLAN_A - 1, PLAN_C - 1],
      [PLAN_B + 1, PLAN_C - 1],
    ]) {
      g.box(vx - 1, 32, vz - 1, vx + 1, 62, vz + 1, PAL.vineDark);
      g.box(vx - 1, 46, vz - 1, vx + 1, 74, vz + 1, PAL.vineLight);
    }
  }
}

/**
 * 3. Thick Bundled Golden-Brown Reed Pitched Roof, Bone Ridge Horns &
 *    FINAL Unobstructed Hearth Smoke Flue Carve.
 */
function buildReedRoofAndCarveFlue(g) {
  // Steeply pitched bundled reed roof overhanging the wrap-around boardwalk (`y = 90..134`)
  for (let s = 0; s <= 21; s++) {
    const y0 = 90 + s * 2;
    const zInset = s * 2;
    const z0 = PLAN_C - 8 + zInset;
    const z1 = PLAN_D + 8 - zInset;
    if (z0 > z1) break;
    // Woven reed gable infill triangles on West & East ends
    g.box(PLAN_A, y0, Math.max(PLAN_C, z0 + 4), PLAN_A + 3, y0 + 1, Math.min(PLAN_D, z1 - 4), wovenReedWall);
    g.box(PLAN_B - 3, y0, Math.max(PLAN_C, z0 + 4), PLAN_B, y0 + 1, Math.min(PLAN_D, z1 - 4), wovenReedWall);
    // Thick overhanging reed bundles
    g.box(PLAN_A - 8, y0, z0, PLAN_B + 8, y0 + 1, z0 + 4, bundledReedRoof);
    g.box(PLAN_A - 8, y0, z1 - 4, PLAN_B + 8, y0 + 1, z1, bundledReedRoof);
    // Ironwood lashed verge rafters along gable edges
    g.box(PLAN_A - 8, y0, z0, PLAN_A - 6, y0 + 2, z0 + 3, PAL.ironwoodDark);
    g.box(PLAN_A - 8, y0, z1 - 3, PLAN_A - 6, y0 + 2, z1, PAL.ironwoodDark);
    g.box(PLAN_B + 6, y0, z0, PLAN_B + 8, y0 + 2, z0 + 3, PAL.ironwoodDark);
    g.box(PLAN_B + 6, y0, z1 - 3, PLAN_B + 8, y0 + 2, z1, PAL.ironwoodDark);
    if (z1 - z0 <= 8) {
      g.box(PLAN_A - 8, y0, z0, PLAN_B + 8, y0 + 2, z1, PAL.roofRidge);
      break;
    }
  }
  // Thick woven ridge beam & flared carved bone-and-timber gable horns
  g.box(PLAN_A - 8, 132, MID_Z - 4, PLAN_B + 8, 136, MID_Z + 4, PAL.roofRidge);
  g.box(PLAN_A - 9, 132, MID_Z - 2, PLAN_A - 6, 143, MID_Z + 2, PAL.boneIvory);
  g.box(PLAN_B + 6, 132, MID_Z - 2, PLAN_B + 9, 143, MID_Z + 2, PAL.boneIvory);

  // Re-assert stone-and-clay chimney & raised louver collar cleanly above the reed roof
  g.box(76, 90, 42, 84, HEARTH_FLUE.topY, 50, marshSiltStone);
  g.box(75, HEARTH_FLUE.topY - 2, 41, 85, HEARTH_FLUE.topY, 51, PAL.ironDark, MAT_METAL);

  // FINAL PASS: Carve the Hearth Smoke Flue 100% unobstructed from firepit to open sky!
  g.clear(HEARTH_FLUE.x0, 35, HEARTH_FLUE.z0, HEARTH_FLUE.x1, HEARTH_FLUE.topY + 4, HEARTH_FLUE.z1);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const isLod1 = ctx.lod === 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildFoundationStiltsAndBoardwalk(g, isLod1);
  buildReedLodgeBody(g, frames, isLod1, panesRaw, clothRaw);
  buildReedRoofAndCarveFlue(g);

  // Assign canonical semantic materials to slot-1 voxels (zero geometry/RGB change)
  if (g?.cells && g._matIndexByKey && Array.isArray(g.materialKeys)) {
    const _pal = [
      [0x2f3831, 'soil'], [0x3f4a42, 'stone'], [0x5e6958, 'stone'],
      [0x456944, 'foliage'], [0x488248, 'foliage'], [0x2e572e, 'foliage'],
      [0x9c8b67, 'thatch'], [0x807152, 'thatch'], [0x6e5c3d, 'thatch'], [0x85704b, 'thatch'], [0x54452d, 'thatch'],
      [0x382d20, 'timber'], [0x4a3d2c, 'timber'], [0x6b5a3f, 'timber'], [0x8a7554, 'timber'], [0x9e6c42, 'timber'],
      [0xd9d2be, 'ashlar'],
      [0x425941, 'fabric'], [0x4b6e46, 'fabric'], [0xd4c8a5, 'fabric'],
      [0x9cd4a6, 'glass'],
      [0xc9f26e, 'emissive_rune'], [0xff8c2e, 'emissive_rune'],
      [0x333830, 'iron'],
    ];
    const _cache = new Map();
    const _matId = (k) => {
      if (!g._matIndexByKey.has(k)) {
        g.materialKeys.push(k);
        g._matIndexByKey.set(k, g.materialKeys.length);
      }
      return g._matIndexByKey.get(k);
    };
    const cells = g.cells;
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i];
      if (!c || (c >>> 24) !== 1) continue;
      const rgb = c & 0xffffff;
      let id = _cache.get(rgb);
      if (id === undefined) {
        const r = (rgb >> 16) & 255, gg = (rgb >> 8) & 255, b = rgb & 255;
        let best = 'thatch', bestD = 1e12;
        for (let p = 0; p < _pal.length; p++) {
          const ph = _pal[p][0];
          const dr = r - ((ph >> 16) & 255), dg = gg - ((ph >> 8) & 255), db = b - (ph & 255);
          const d = dr * dr + dg * dg + db * db;
          if (d < bestD) { bestD = d; best = _pal[p][1]; }
        }
        id = _matId(best);
        _cache.set(rgb, id);
      }
      cells[i] = ((id & 0xff) << 24) | rgb;
    }
  }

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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.875,"z":4.6875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.875,"z":3.7875},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.875,"z":4.6875},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.9516,"y":0.875,"z":0.1594},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9516,"y":0.875,"z":-0.5906},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9516,"y":0.875,"z":0.1594},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.9516,"y":0.875,"z":-0.0087},"yaw":3.1416},"contactLocal":{"position":{"x":0.9516,"y":0.875,"z":-0.7087},"yaw":3.1416},"exitLocal":{"position":{"x":0.9516,"y":0.875,"z":-0.0087},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.275,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.275,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.275,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":1.475,"z":3.5875},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":1.475,"z":2.7375},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":1.475,"z":3.5875},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.875,3.7875]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.9516,0.875,-0.5906],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.9516,0.875,-0.7087],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.275,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,1.475,2.7375]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.8626,9.8,8.675],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.9285,1,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.653,1,0],"yaw":0,"sizeM":[0.93,2.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.9285,1,0],"yaw":0,"sizeM":[0.93,2.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.653,"z":0,"hx":1.7908,"hz":2.9925,"floorY":1,"ceiling":2.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.8308,"z":0,"hx":1.613,"hz":2.9925,"floorY":1,"ceiling":2.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-1.653,"z":0,"hx":1.7908,"hz":2.9925,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.8308,"z":0,"hx":1.613,"hz":2.9925,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.7576,1,0],[1.0243,1,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-0.7576,3.25,0],[1.0243,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.653,1,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.8308,1,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-1.653,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.8308,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.9285,"z":0,"hx":1.5153,"hz":2.9925,"floorY":1,"ceiling":2.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.5553,"z":0,"hx":1.8886,"hz":2.9925,"floorY":1,"ceiling":2.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-1.9285,"z":0,"hx":1.5153,"hz":2.9925,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.5553,"z":0,"hx":1.8886,"hz":2.9925,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.1709,1,0],[0.611,1,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.1709,3.25,0],[0.611,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.9285,1,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.5553,1,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-1.9285,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.5553,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c7_homeb_lizardfolk_stilted_reed_lodge_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c7_homeb_lizardfolk_stilted_reed_lodge_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
