/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la11_realms_compass_fountain.js
 * Session 4 LA11 Seat 8 Dedicated Mastercraft Architecture Module:
 * `c9_fpt_realms_compass_fountain` (Four-Realms Compass Fountain Pergola / 罗盘喷泉花廊)
 *
 * Greysail Grand Freeport Harbor Garden Walk Centerpiece:
 *  1. Deep Coastal Foundation & Marble Promenade (`minY = -1.0m`): solid dressed slate-stone
 *     sub-grade plinth with tide-moss water-table, four cardinal ceremonial step flights, and
 *     an inlaid bronze Four-Realms compass rose radiating across the walkable marble court.
 *  2. Three-Tier Dry-Masonry Octagonal Compass Fountain (ZERO baked water voxels or planes):
 *     deeply carved octagonal main basin with inlaid bronze compass star on the dry slate floor,
 *     sculpted middle octagonal catch bowl with 8 overflow lip spouts, upper astrolabe cup basin,
 *     and openwork bronze nautical compass-rose & armillary spire. Exact world coordinates of all
 *     3 basins and all spouts/nozzles are exported in `interiorMeta.waterBasins` for Turn 14
 *     procedural 3D water hookup.
 *  3. Four-Sided Deep Architectural Relief & Walkable Perimeter Pergola: four corner marble-and-
 *     verdigris pavilions (`wallFrame` + `steppedPier`), four cardinal triumphal walk-through
 *     arched gateways (`archRing`), rhythmic Tuscan colonnade with pierced stone balustrades,
 *     carved garden planters and stone benches, overhead cypress-timber vine trellises with
 *     Mediterranean foliage and blossoms, 16 bronze-framed lantern panes (`glassPanes`), and
 *     8 Freeport teal-and-gold harbor banners & pergola valances (`clothParts`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_fpt_realms_compass_fountain';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid coastal foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 176;
const DIM_Y = 156;
const DIM_Z = 176;

const MID_X = 88;
const MID_Z = 88;

const PLAN_A = 16;
const PLAN_B = 160;
const PLAN_C = 16;
const PLAN_D = 160;

const DECK_Y = 20; // +0.25m walkable marble promenade deck
const GALLERY_Y = 74; // +3.625m upper pergola entablature & vine-trellis arcade base
const PLATE = 104; // +5.50m pergola cornice crown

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
  name: '罗盘喷泉花廊',
  nameEn: 'Four-Realms Compass Fountain Pergola',
  districtId: 'freeport_harbor_garden_walk',
  paletteKey: 'garden_marble_cypress',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 36 / 16,
  doorH: 46 / 16,
});

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const DECK_M = toY(DECK_Y);
const GALLERY_M = toY(GALLERY_Y);
const STORY1_H = +((GALLERY_Y - DECK_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - GALLERY_Y) * VS).toFixed(4);

/**
 * Exact 3D dry-masonry water basin cavity & spout coordinates (world meters)
 * for Turn 14 procedural 3D water hookup. Zero water voxels are baked in the mesh.
 */
const WATER_BASINS = Object.freeze([
  Object.freeze({
    id: 'main_octagonal_compass_basin',
    kind: 'octagonal_fountain_basin',
    shape: 'octagon',
    center: Object.freeze({ x: toX(MID_X), z: toZ(MID_Z) }),
    innerRadiusM: +(27 * VS).toFixed(4),
    floorY: toY(17),
    rimY: toY(30),
    waterLevelY: toY(27.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(MID_X - 27), y: toY(17), z: toZ(MID_Z - 27) }),
      max: Object.freeze({ x: toX(MID_X + 27), y: toY(30), z: toZ(MID_Z + 27) }),
    }),
    spouts: Object.freeze([
      Object.freeze({ id: 'pedestal_spout_north', x: toX(MID_X), y: toY(40), z: toZ(MID_Z - 11), dir: Object.freeze([0, -0.35, -1]) }),
      Object.freeze({ id: 'pedestal_spout_south', x: toX(MID_X), y: toY(40), z: toZ(MID_Z + 11), dir: Object.freeze([0, -0.35, 1]) }),
      Object.freeze({ id: 'pedestal_spout_west', x: toX(MID_X - 11), y: toY(40), z: toZ(MID_Z), dir: Object.freeze([-1, -0.35, 0]) }),
      Object.freeze({ id: 'pedestal_spout_east', x: toX(MID_X + 11), y: toY(40), z: toZ(MID_Z), dir: Object.freeze([1, -0.35, 0]) }),
    ]),
    nozzles: Object.freeze([
      Object.freeze({ id: 'basin_ring_jet_nw', x: toX(MID_X - 16), y: toY(19), z: toZ(MID_Z - 16), dir: Object.freeze([0.55, 1, 0.55]) }),
      Object.freeze({ id: 'basin_ring_jet_ne', x: toX(MID_X + 16), y: toY(19), z: toZ(MID_Z - 16), dir: Object.freeze([-0.55, 1, 0.55]) }),
      Object.freeze({ id: 'basin_ring_jet_sw', x: toX(MID_X - 16), y: toY(19), z: toZ(MID_Z + 16), dir: Object.freeze([0.55, 1, -0.55]) }),
      Object.freeze({ id: 'basin_ring_jet_se', x: toX(MID_X + 16), y: toY(19), z: toZ(MID_Z + 16), dir: Object.freeze([-0.55, 1, -0.55]) }),
    ]),
  }),
  Object.freeze({
    id: 'upper_compass_catch_basin',
    kind: 'octagonal_catch_bowl',
    shape: 'octagon',
    center: Object.freeze({ x: toX(MID_X), z: toZ(MID_Z) }),
    innerRadiusM: +(12 * VS).toFixed(4),
    floorY: toY(53),
    rimY: toY(62),
    waterLevelY: toY(59.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(MID_X - 12), y: toY(53), z: toZ(MID_Z - 12) }),
      max: Object.freeze({ x: toX(MID_X + 12), y: toY(62), z: toZ(MID_Z + 12) }),
    }),
    spouts: Object.freeze([
      Object.freeze({ id: 'upper_lip_n', x: toX(MID_X), y: toY(60), z: toZ(MID_Z - 16), dir: Object.freeze([0, -0.5, -1]) }),
      Object.freeze({ id: 'upper_lip_s', x: toX(MID_X), y: toY(60), z: toZ(MID_Z + 16), dir: Object.freeze([0, -0.5, 1]) }),
      Object.freeze({ id: 'upper_lip_w', x: toX(MID_X - 16), y: toY(60), z: toZ(MID_Z), dir: Object.freeze([-1, -0.5, 0]) }),
      Object.freeze({ id: 'upper_lip_e', x: toX(MID_X + 16), y: toY(60), z: toZ(MID_Z), dir: Object.freeze([1, -0.5, 0]) }),
      Object.freeze({ id: 'upper_lip_nw', x: toX(MID_X - 11), y: toY(60), z: toZ(MID_Z - 11), dir: Object.freeze([-0.7, -0.5, -0.7]) }),
      Object.freeze({ id: 'upper_lip_ne', x: toX(MID_X + 11), y: toY(60), z: toZ(MID_Z - 11), dir: Object.freeze([0.7, -0.5, -0.7]) }),
      Object.freeze({ id: 'upper_lip_sw', x: toX(MID_X - 11), y: toY(60), z: toZ(MID_Z + 11), dir: Object.freeze([-0.7, -0.5, 0.7]) }),
      Object.freeze({ id: 'upper_lip_se', x: toX(MID_X + 11), y: toY(60), z: toZ(MID_Z + 11), dir: Object.freeze([0.7, -0.5, 0.7]) }),
    ]),
    nozzles: Object.freeze([]),
  }),
  Object.freeze({
    id: 'crown_astrolabe_cup',
    kind: 'crown_fountain_cup',
    shape: 'octagon',
    center: Object.freeze({ x: toX(MID_X), z: toZ(MID_Z) }),
    innerRadiusM: +(4 * VS).toFixed(4),
    floorY: toY(84),
    rimY: toY(90),
    waterLevelY: toY(88.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(MID_X - 4), y: toY(84), z: toZ(MID_Z - 4) }),
      max: Object.freeze({ x: toX(MID_X + 4), y: toY(90), z: toZ(MID_Z + 4) }),
    }),
    spouts: Object.freeze([
      Object.freeze({ id: 'crown_lip_n', x: toX(MID_X), y: toY(89), z: toZ(MID_Z - 7), dir: Object.freeze([0, -0.6, -1]) }),
      Object.freeze({ id: 'crown_lip_s', x: toX(MID_X), y: toY(89), z: toZ(MID_Z + 7), dir: Object.freeze([0, -0.6, 1]) }),
      Object.freeze({ id: 'crown_lip_w', x: toX(MID_X - 7), y: toY(89), z: toZ(MID_Z), dir: Object.freeze([-1, -0.6, 0]) }),
      Object.freeze({ id: 'crown_lip_e', x: toX(MID_X + 7), y: toY(89), z: toZ(MID_Z), dir: Object.freeze([1, -0.6, 0]) }),
    ]),
    nozzles: Object.freeze([
      Object.freeze({ id: 'apex_compass_jet', x: toX(MID_X), y: toY(126), z: toZ(MID_Z), dir: Object.freeze([0, 1, 0]) }),
    ]),
  }),
]);

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({ id: 'south_compass_arch', side: 'front', x: toX(MID_X), y: DECK_M, z: toZ(PLAN_D), clearWidthM: +(36 * VS).toFixed(4), clearHeightM: +(46 * VS).toFixed(4) }),
    Object.freeze({ id: 'north_compass_arch', side: 'rear', x: toX(MID_X), y: DECK_M, z: toZ(PLAN_C), clearWidthM: +(36 * VS).toFixed(4), clearHeightM: +(46 * VS).toFixed(4) }),
    Object.freeze({ id: 'west_compass_arch', side: 'left', x: toX(PLAN_A), y: DECK_M, z: toZ(MID_Z), clearWidthM: +(36 * VS).toFixed(4), clearHeightM: +(46 * VS).toFixed(4) }),
    Object.freeze({ id: 'east_compass_arch', side: 'right', x: toX(PLAN_B), y: DECK_M, z: toZ(MID_Z), clearWidthM: +(36 * VS).toFixed(4), clearHeightM: +(46 * VS).toFixed(4) }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'compass_fountain_court',
      name: '罗盘喷泉中庭',
      floor: 0,
      floorY: DECK_M,
      ceilingY: toY(126),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(44), y: DECK_M, z: toZ(44) }),
        max: Object.freeze({ x: toX(132), y: toY(126), z: toZ(132) }),
      }),
    }),
    Object.freeze({
      id: 'south_vine_pergola_walk',
      name: '南向藤蔓游廊',
      floor: 0,
      floorY: DECK_M,
      ceilingY: GALLERY_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: DECK_M, z: toZ(126) }),
        max: Object.freeze({ x: toX(152), y: GALLERY_M, z: toZ(154) }),
      }),
    }),
    Object.freeze({
      id: 'north_vine_pergola_walk',
      name: '北向藤蔓游廊',
      floor: 0,
      floorY: DECK_M,
      ceilingY: GALLERY_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: DECK_M, z: toZ(22) }),
        max: Object.freeze({ x: toX(152), y: GALLERY_M, z: toZ(50) }),
      }),
    }),
    Object.freeze({
      id: 'west_vine_pergola_walk',
      name: '西向藤蔓游廊',
      floor: 0,
      floorY: DECK_M,
      ceilingY: GALLERY_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(22), y: DECK_M, z: toZ(24) }),
        max: Object.freeze({ x: toX(50), y: GALLERY_M, z: toZ(152) }),
      }),
    }),
    Object.freeze({
      id: 'east_vine_pergola_walk',
      name: '东向藤蔓游廊',
      floor: 0,
      floorY: DECK_M,
      ceilingY: GALLERY_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(126), y: DECK_M, z: toZ(24) }),
        max: Object.freeze({ x: toX(154), y: GALLERY_M, z: toZ(152) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'nw_garden_bench', role: 'bench', x: toX(38), y: DECK_M, z: toZ(38) }),
    Object.freeze({ id: 'ne_garden_bench', role: 'bench', x: toX(138), y: DECK_M, z: toZ(38) }),
    Object.freeze({ id: 'sw_garden_bench', role: 'bench', x: toX(38), y: DECK_M, z: toZ(138) }),
    Object.freeze({ id: 'se_garden_bench', role: 'bench', x: toX(138), y: DECK_M, z: toZ(138) }),
  ]),
  waterBasins: WATER_BASINS,
});

// Freeport garden_marble_cypress palette (sourced from freeportLandmarkSpecs.js)
const PAL = Object.freeze({
  foundA: 0x586361,
  foundB: 0x6e7a78,
  foundTrim: 0x889491,
  tideMossA: 0x2f5938,
  tideMossB: 0x41754b,
  marbleA: 0xe3e0d8,
  marbleB: 0xcfcbc0,
  marbleC: 0xbab5a8,
  marbleShadow: 0xa19c8f,
  quoinDark: 0x74807d,
  quoinLight: 0x8f9c99,
  pilaster: 0xedeae2,
  cornice: 0xf7f5ef,
  basinSlateA: 0x435252,
  basinSlateB: 0x516261,
  timberDark: 0x4a3625,
  timberMid: 0x73563d,
  timberLight: 0x916f51,
  verdigrisA: 0x3f6963,
  verdigrisB: 0x30524d,
  verdigrisLight: 0x54857e,
  verdigrisDark: 0x223b37,
  ridgeGold: 0xad873e,
  metalDark: 0x303838,
  bronzeMid: 0x9e7b38,
  bronzeBright: 0xc9a04d,
  vineDark: 0x2a563a,
  vineMid: 0x3b734e,
  vineBright: 0x538f5f,
  blossomCoral: 0xc75c54,
  blossomGold: 0xdfb152,
  lampGlow: 0xfff0c2,
});

const MARBLE_A_PAINT = paint('ashlar', PAL.marbleA); // garden_marble_ashlar
const MARBLE_B_PAINT = paint('ashlar', PAL.marbleB); // shaded_marble_ashlar
const MARBLE_C_PAINT = paint('ashlar', PAL.marbleC); // deep_marble_ashlar
const VERDIGRIS_A_PAINT = paint('tile', PAL.verdigrisA); // verdigris_copper_roof
const VERDIGRIS_B_PAINT = paint('tile', PAL.verdigrisB); // shaded_verdigris_roof
const FOUND_A_PAINT = paint('ashlar', PAL.foundA); // coastal_foundation_stone
const FOUND_B_PAINT = paint('ashlar', PAL.foundB); // dressed_foundation_course

function ashlarMarble(x, y, z) {
  const rel = Math.max(0, y - DECK_Y);
  const band = Math.floor(rel / 8) % 3;
  if (band === 0) return MARBLE_A_PAINT(x, y, z);
  if (band === 1) return MARBLE_B_PAINT(x, y, z);
  return MARBLE_C_PAINT(x, y, z);
}

function verdigrisRoof(x, y, z) {
  const band = (y >> 1) & 1;
  return band === 0 ? VERDIGRIS_A_PAINT(x, y, z) : VERDIGRIS_B_PAINT(x, y, z);
}

function octMetric(dx, dz, cut) {
  return Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - cut);
}

/**
 * 1. Deep coastal foundation skirt (`minY = -1.0m`), promenade deck, cardinal steps,
 *    and inlaid Four-Realms bronze compass rays on the court floor.
 */
function buildFoundationAndPromenade(g) {
  g.box(10, 0, 10, 166, 9, 166, FOUND_A_PAINT);
  g.box(10, 10, 10, 166, 13, 166, FOUND_B_PAINT);
  g.box(10, 14, 10, 166, 14, 166, paint('fur', PAL.tideMossA));
  g.box(10, 15, 10, 166, 16, 166, paint('ashlar', PAL.foundTrim));

  g.box(12, 17, 12, 164, 18, 164, paint('ashlar', PAL.quoinLight));
  g.box(14, 19, 14, 162, 19, 162, paint('ashlar', PAL.marbleB));
  g.box(15, 20, 15, 161, 20, 161, paint('ashlar', PAL.marbleA));

  g.box(28, 20, 28, 148, 20, 148, paint('ashlar', PAL.marbleB));
  g.box(32, 20, 32, 144, 20, 144, paint('ashlar', PAL.marbleA));
  g.box(46, 20, 46, 130, 20, 130, paint('ashlar', PAL.pilaster));

  g.box(MID_X - 2, 20, 16, MID_X + 2, 20, 160, PAL.bronzeMid, MAT_METAL);
  g.box(16, 20, MID_Z - 2, 160, 20, MID_Z + 2, PAL.bronzeMid, MAT_METAL);
  g.box(MID_X, 20, 16, MID_X, 20, 160, PAL.bronzeBright, MAT_METAL);
  g.box(16, 20, MID_Z, 160, 20, MID_Z, PAL.bronzeBright, MAT_METAL);

  for (let d = 34; d <= 56; d++) {
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const rx = MID_X + sx * d;
      const rz = MID_Z + sz * d;
      g.box(rx - 1, 20, rz - 1, rx + 1, 20, rz + 1, PAL.bronzeMid, MAT_METAL);
    }
  }

  for (let s = 0; s < 4; s++) {
    const sy = 17 + s;
    const span = 22 - s;
    g.box(MID_X - span, sy, 164 - s, MID_X + span, sy, 168 - s, PAL.pilaster);
    g.box(MID_X - span, sy, 8 + s, MID_X + span, sy, 12 + s, PAL.pilaster);
    g.box(8 + s, sy, MID_Z - span, 12 + s, sy, MID_Z + span, PAL.pilaster);
    g.box(164 - s, sy, MID_Z - span, 168 - s, sy, MID_Z + span, PAL.pilaster);
  }

  for (const side of [-23, 21]) {
    g.box(MID_X + side, 16, 162, MID_X + side + 2, 24, 168, PAL.quoinDark);
    g.box(MID_X + side, 25, 162, MID_X + side + 2, 25, 168, PAL.cornice);
    g.box(MID_X + side, 16, 8, MID_X + side + 2, 24, 14, PAL.quoinDark);
    g.box(MID_X + side, 25, 8, MID_X + side + 2, 25, 14, PAL.cornice);
    g.box(8, 16, MID_Z + side, 14, 24, MID_Z + side + 2, PAL.quoinDark);
    g.box(8, 25, MID_Z + side, 14, 25, MID_Z + side + 2, PAL.cornice);
    g.box(162, 16, MID_Z + side, 168, 24, MID_Z + side + 2, PAL.quoinDark);
    g.box(162, 25, MID_Z + side, 168, 25, MID_Z + side + 2, PAL.cornice);
  }
}

/**
 * 2. Three-tier sculpted dry-masonry octagonal compass fountain (ZERO baked water voxels).
 */
function buildCompassFountain(g, isLod1) {
  const cx = MID_X;
  const cz = MID_Z;

  for (let dx = -34; dx <= 34; dx++) {
    for (let dz = -34; dz <= 34; dz++) {
      const oct = octMetric(dx, dz, 19);
      const gx = cx + dx;
      const gz = cz + dz;
      if (oct <= 27) {
        g.clear(gx, 18, gz, gx, 34, gz);
        const checker = ((dx >> 2) + (dz >> 2)) & 1;
        g.set(gx, 17, gz, checker === 0 ? PAL.basinSlateA : PAL.basinSlateB);
      } else if (oct <= 32) {
        g.box(gx, 17, gz, gx, 22, gz, PAL.quoinLight);
        g.box(gx, 23, gz, gx, 28, gz, PAL.pilaster);
        g.set(gx, 29, gz, PAL.marbleB);
        g.set(gx, 30, gz, PAL.cornice);
      } else if (oct <= 34) {
        g.box(gx, 20, gz, gx, 22, gz, PAL.marbleC);
        if (oct === 33) {
          g.set(gx, 30, gz, PAL.cornice);
        }
      }
    }
  }

  for (let i = -24; i <= 24; i++) {
    const w = Math.max(0, Math.floor((25 - Math.abs(i)) / 7));
    g.box(cx + i, 18, cz - w, cx + i, 18, cz + w, PAL.bronzeBright, MAT_METAL);
    g.box(cx - w, 18, cz + i, cx + w, 18, cz + i, PAL.bronzeBright, MAT_METAL);
  }
  for (let d = -18; d <= 18; d++) {
    const w = Math.abs(d) < 12 ? 1 : 0;
    g.box(cx + d - w, 18, cz + d - w, cx + d + w, 18, cz + d + w, PAL.bronzeMid, MAT_METAL);
    g.box(cx + d - w, 18, cz - d - w, cx + d + w, 18, cz - d + w, PAL.bronzeMid, MAT_METAL);
  }

  for (const [sx, sz] of [[-16, -16], [16, -16], [-16, 16], [16, 16]]) {
    g.box(cx + sx - 1, 18, cz + sz - 1, cx + sx + 1, 18, cz + sz + 1, PAL.quoinDark);
    g.set(cx + sx, 19, cz + sz, PAL.bronzeBright, MAT_METAL);
  }

  const rimVerts = [
    [-31, -13], [-31, 13], [31, -13], [31, 13],
    [-13, -31], [13, -31], [-13, 31], [13, 31],
  ];
  for (const [vx, vz] of rimVerts) {
    g.box(cx + vx - 1, 31, cz + vz - 1, cx + vx + 1, 33, cz + vz + 1, PAL.bronzeMid, MAT_METAL);
    g.set(cx + vx, 34, cz + vz, PAL.bronzeBright, MAT_METAL);
    g.set(cx + vx, 35, cz + vz, PAL.bronzeBright, MAT_METAL);
  }

  for (let y = 18; y <= 52; y++) {
    let rad = 9;
    if (y <= 24) rad = 12;
    else if (y <= 32) rad = 10;
    else if (y <= 44) rad = 8;
    else if (y <= 48) rad = 10;
    else rad = 12;
    const cut = Math.floor(rad * 0.6);
    const isBronzeBand = y === 24 || y === 32 || y === 45 || y === 50;
    const col = isBronzeBand ? PAL.bronzeMid : (y % 4 === 0 ? PAL.pilaster : PAL.marbleA);
    const mat = isBronzeBand ? MAT_METAL : undefined;
    for (let dx = -rad; dx <= rad; dx++) {
      for (let dz = -rad; dz <= rad; dz++) {
        if (octMetric(dx, dz, cut) <= rad) {
          g.set(cx + dx, y, cz + dz, col, mat);
        }
      }
    }
  }

  for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    const px = cx + dx * 9;
    const pz = cz + dz * 9;
    g.box(px - 1, 39, pz - 1, px + 1, 42, pz + 1, PAL.bronzeMid, MAT_METAL);
    g.box(
      cx + dx * 11 - Math.abs(dz),
      40,
      cz + dz * 11 - Math.abs(dx),
      cx + dx * 11 + Math.abs(dz),
      41,
      cz + dz * 11 + Math.abs(dx),
      PAL.bronzeBright,
      MAT_METAL,
    );
  }

  for (let dx = -17; dx <= 17; dx++) {
    for (let dz = -17; dz <= 17; dz++) {
      const oct = octMetric(dx, dz, 10);
      const gx = cx + dx;
      const gz = cz + dz;
      if (oct <= 12) {
        g.box(gx, 51, gz, gx, 53, gz, PAL.basinSlateB);
        g.clear(gx, 54, gz, gx, 64, gz);
      } else if (oct <= 16) {
        g.box(gx, 52, gz, gx, 54, gz, PAL.marbleC);
        g.box(gx, 55, gz, gx, 60, gz, PAL.pilaster);
        g.box(gx, 61, gz, gx, 62, gz, PAL.cornice);
      } else if (oct === 17) {
        g.box(gx, 60, gz, gx, 62, gz, PAL.cornice);
      }
    }
  }

  const upperSpouts = [
    [0, -16], [0, 16], [-16, 0], [16, 0],
    [-11, -11], [11, -11], [-11, 11], [11, 11],
  ];
  for (const [sx, sz] of upperSpouts) {
    g.box(cx + sx - 1, 59, cz + sz - 1, cx + sx + 1, 61, cz + sz + 1, PAL.bronzeBright, MAT_METAL);
  }

  for (let y = 53; y <= 84; y++) {
    const rad = y < 60 ? 5 : (y < 78 ? 4 : 6);
    const isBronzeBand = y === 64 || y === 76;
    const col = isBronzeBand ? PAL.bronzeBright : PAL.pilaster;
    const mat = isBronzeBand ? MAT_METAL : undefined;
    for (let dx = -rad; dx <= rad; dx++) {
      for (let dz = -rad; dz <= rad; dz++) {
        if (octMetric(dx, dz, Math.floor(rad * 0.55)) <= rad) {
          g.set(cx + dx, y, cz + dz, col, mat);
        }
      }
    }
  }

  for (let dx = -7; dx <= 7; dx++) {
    for (let dz = -7; dz <= 7; dz++) {
      const oct = octMetric(dx, dz, 4);
      const gx = cx + dx;
      const gz = cz + dz;
      if (oct <= 4) {
        g.box(gx, 82, gz, gx, 84, gz, PAL.basinSlateA);
        g.clear(gx, 85, gz, gx, 92, gz);
      } else if (oct <= 7) {
        g.box(gx, 84, gz, gx, 88, gz, PAL.bronzeMid, MAT_METAL);
        g.box(gx, 89, gz, gx, 90, gz, PAL.bronzeBright, MAT_METAL);
      }
    }
  }
  for (const [dx, dz] of [[0, -7], [0, 7], [-7, 0], [7, 0]]) {
    g.set(cx + dx, 89, cz + dz, PAL.bronzeBright, MAT_METAL);
  }

  g.box(cx - 1, 85, cz - 1, cx + 1, 125, cz + 1, PAL.bronzeMid, MAT_METAL);
  g.set(cx, 126, cz, PAL.bronzeBright, MAT_METAL);

  g.box(cx - 14, 103, cz, cx + 14, 105, cz, PAL.bronzeBright, MAT_METAL);
  g.box(cx, 103, cz - 14, cx, 105, cz + 14, PAL.bronzeBright, MAT_METAL);
  g.box(cx - 16, 104, cz, cx + 16, 104, cz, PAL.ridgeGold, MAT_METAL);
  g.box(cx, 104, cz - 16, cx, 104, cz + 16, PAL.ridgeGold, MAT_METAL);

  const armCy = 106;
  const armR = 11;
  const step = isLod1 ? 18 : 9;
  for (let deg = 0; deg < 360; deg += step) {
    const a = (deg * Math.PI) / 180;
    const c = Math.round(Math.cos(a) * armR);
    const s = Math.round(Math.sin(a) * armR);
    g.set(cx, armCy + s, cz + c, PAL.bronzeBright, MAT_METAL);
    g.set(cx + c, armCy + s, cz, PAL.bronzeBright, MAT_METAL);
    g.set(cx + c, armCy, cz + s, PAL.bronzeMid, MAT_METAL);
    if (!isLod1) {
      g.set(cx + c, armCy + Math.round(s * 0.6), cz + Math.round(s * 0.8), PAL.ridgeGold, MAT_METAL);
    }
  }
}

/**
 * 3. Four Corner Marble & Verdigris Pavilions with `wallFrame` + `steppedPier`,
 *    arched lantern niches (`archRing` + `glassPanes`), and pyramidal verdigris roofs.
 */
function buildCornerPavilions(g, frames, isLod1, panesRaw) {
  const corners = [
    { x0: PLAN_A, z0: PLAN_C, sx: -1, sz: -1, xFace: 'left', zFace: 'rear' },
    { x0: PLAN_B - 20, z0: PLAN_C, sx: 1, sz: -1, xFace: 'right', zFace: 'rear' },
    { x0: PLAN_A, z0: PLAN_D - 20, sx: -1, sz: 1, xFace: 'left', zFace: 'front' },
    { x0: PLAN_B - 20, z0: PLAN_D - 20, sx: 1, sz: 1, xFace: 'right', zFace: 'front' },
  ];

  for (const c of corners) {
    const x1 = c.x0 + 20;
    const z1 = c.z0 + 20;
    const cx = c.x0 + 10;
    const cz = c.z0 + 10;

    for (const [px, pz] of [[c.x0, c.z0], [x1 - 4, c.z0], [c.x0, z1 - 4], [x1 - 4, z1 - 4]]) {
      g.box(px, DECK_Y, pz, px + 4, GALLERY_Y - 1, pz + 4, ashlarMarble);
      g.box(px - 1, DECK_Y, pz - 1, px + 5, DECK_Y + 3, pz + 5, PAL.cornice);
      g.box(px - 1, GALLERY_Y - 3, pz - 1, px + 5, GALLERY_Y - 1, pz + 5, PAL.cornice);
    }

    steppedPier(frames[c.xFace], {
      center: c.z0 + 2,
      base: DECK_Y,
      spring: GALLERY_Y - 1,
      half: 2,
      stone: PAL.pilaster,
      trim: PAL.cornice,
    });
    steppedPier(frames[c.xFace], {
      center: z1 - 2,
      base: DECK_Y,
      spring: GALLERY_Y - 1,
      half: 2,
      stone: PAL.pilaster,
      trim: PAL.cornice,
    });
    steppedPier(frames[c.zFace], {
      center: c.x0 + 2,
      base: DECK_Y,
      spring: GALLERY_Y - 1,
      half: 2,
      stone: PAL.pilaster,
      trim: PAL.cornice,
    });
    steppedPier(frames[c.zFace], {
      center: x1 - 2,
      base: DECK_Y,
      spring: GALLERY_Y - 1,
      half: 2,
      stone: PAL.pilaster,
      trim: PAL.cornice,
    });

    const outerX = c.sx < 0 ? c.x0 : x1 - 4;
    const outerZ = c.sz < 0 ? c.z0 : z1 - 4;

    g.box(outerX, DECK_Y, c.z0 + 4, outerX + 4, GALLERY_Y - 1, z1 - 4, ashlarMarble);
    g.clear(outerX + (c.sx < 0 ? 0 : 2), DECK_Y + 14, cz - 4, outerX + (c.sx < 0 ? 2 : 4), DECK_Y + 38, cz + 4);
    archRing(frames[c.xFace], {
      center: cz,
      spring: DECK_Y + 36,
      radius: 5,
      thickness: 2,
      depth: 3,
      stone: PAL.pilaster,
      joint: PAL.quoinLight,
      key: PAL.bronzeBright,
    });
    g.box(outerX + (c.sx < 0 ? 0 : 3), DECK_Y + 12, cz - 5, outerX + (c.sx < 0 ? 1 : 4), DECK_Y + 14, cz + 5, PAL.cornice);
    g.box(outerX + 2, DECK_Y + 20, cz - 2, outerX + 2, DECK_Y + 32, cz + 2, PAL.lampGlow, MAT_LAMP);
    panesRaw.push({
      gx: outerX + (c.sx < 0 ? 0.5 : 3.5),
      gy: DECK_Y + 26,
      gz: cz,
      rot: [0, Math.PI * 0.5, 0],
      size: [+(8 * VS).toFixed(4), +(22 * VS).toFixed(4)],
      tint: 0xdff4e8,
    });

    g.box(c.x0 + 4, DECK_Y, outerZ, x1 - 4, GALLERY_Y - 1, outerZ + 4, ashlarMarble);
    g.clear(cx - 4, DECK_Y + 14, outerZ + (c.sz < 0 ? 0 : 2), cx + 4, DECK_Y + 38, outerZ + (c.sz < 0 ? 2 : 4));
    archRing(frames[c.zFace], {
      center: cx,
      spring: DECK_Y + 36,
      radius: 5,
      thickness: 2,
      depth: 3,
      stone: PAL.pilaster,
      joint: PAL.quoinLight,
      key: PAL.bronzeBright,
    });
    g.box(cx - 5, DECK_Y + 12, outerZ + (c.sz < 0 ? 0 : 3), cx + 5, DECK_Y + 14, outerZ + (c.sz < 0 ? 1 : 4), PAL.cornice);
    g.box(cx - 2, DECK_Y + 20, outerZ + 2, cx + 2, DECK_Y + 32, outerZ + 2, PAL.lampGlow, MAT_LAMP);
    panesRaw.push({
      gx: cx,
      gy: DECK_Y + 26,
      gz: outerZ + (c.sz < 0 ? 0.5 : 3.5),
      rot: [0, 0, 0],
      size: [+(8 * VS).toFixed(4), +(22 * VS).toFixed(4)],
      tint: 0xdff4e8,
    });

    g.box(c.x0 - 2, GALLERY_Y, c.z0 - 2, x1 + 2, GALLERY_Y + 3, z1 + 2, PAL.cornice);
    g.box(c.x0, GALLERY_Y + 4, c.z0, x1, PLATE - 4, z1, ashlarMarble);
    g.clear(c.x0 + 4, GALLERY_Y + 6, c.z0 + 4, x1 - 4, PLATE - 5, z1 - 4);
    g.clear(cx - 4, GALLERY_Y + 8, c.z0, cx + 4, PLATE - 7, z1);
    g.clear(c.x0, GALLERY_Y + 8, cz - 4, x1, PLATE - 7, cz + 4);
    g.box(c.x0 - 2, PLATE - 3, c.z0 - 2, x1 + 2, PLATE, z1 + 2, PAL.cornice);

    for (let h = 0; h <= 18; h++) {
      const inset = Math.floor(h * 0.65);
      const rx0 = c.x0 - 2 + inset;
      const rx1 = x1 + 2 - inset;
      const rz0 = c.z0 - 2 + inset;
      const rz1 = z1 + 2 - inset;
      if (rx0 > rx1 || rz0 > rz1) break;
      g.box(rx0, PLATE + 1 + h, rz0, rx1, PLATE + 1 + h, rz1, verdigrisRoof);
      if (rx1 - rx0 >= 4 && rz1 - rz0 >= 4) {
        g.clear(rx0 + 2, PLATE + 1 + h, rz0 + 2, rx1 - 2, PLATE + 1 + h, rz1 - 2);
      }
      g.set(rx0, PLATE + 1 + h, rz0, PAL.ridgeGold, MAT_METAL);
      g.set(rx1, PLATE + 1 + h, rz0, PAL.ridgeGold, MAT_METAL);
      g.set(rx0, PLATE + 1 + h, rz1, PAL.ridgeGold, MAT_METAL);
      g.set(rx1, PLATE + 1 + h, rz1, PAL.ridgeGold, MAT_METAL);
    }
    g.box(cx - 1, PLATE + 19, cz - 1, cx + 1, PLATE + 24, cz + 1, PAL.bronzeMid, MAT_METAL);
    g.box(cx, PLATE + 25, cz, cx, PLATE + 30, cz, PAL.bronzeBright, MAT_METAL);

    if (!isLod1) {
      const bx = c.sx < 0 ? x1 + 1 : c.x0 - 5;
      const bz = c.sz < 0 ? z1 + 1 : c.z0 - 5;
      g.box(bx, DECK_Y + 1, bz, bx + 4, DECK_Y + 6, bz + 4, PAL.pilaster);
      g.box(bx - 1, DECK_Y + 7, bz - 1, bx + 5, DECK_Y + 8, bz + 5, PAL.cornice);
    }
  }
}

/**
 * 4. Four Cardinal Triumphal Walk-Through Arched Gateways (N, S, W, E)
 *    with `steppedPier`, `archRing`, pediment gables, bronze compass medallions,
 *    hanging lantern boxes (`glassPanes`), and harbor festival banners (`clothParts`).
 */
function buildCardinalGateways(g, frames, panesRaw, clothRaw) {
  const halfOpen = 18;
  const archSpringY = DECK_Y + 30;

  for (const [gz, face] of [[PLAN_C, 'rear'], [PLAN_D, 'front']]) {
    const isSouth = face === 'front';
    const zIn = isSouth ? gz - 6 : gz;
    const zOut = isSouth ? gz : gz + 6;

    for (const side of [-1, 1]) {
      const px0 = MID_X + side * (halfOpen + 1) - (side < 0 ? 7 : 0);
      const px1 = px0 + 7;
      g.box(px0, DECK_Y, zIn, px1, PLATE - 2, zOut, ashlarMarble);
      steppedPier(frames[face], {
        center: px0 + 3,
        base: DECK_Y,
        spring: GALLERY_Y - 1,
        half: 3,
        stone: PAL.pilaster,
        trim: PAL.cornice,
      });

      const lx = MID_X + side * (halfOpen + 4);
      const lz = isSouth ? zOut + 3 : zIn - 3;
      g.box(lx - 1, DECK_Y + 30, lz - 1, lx + 1, DECK_Y + 31, lz + 1, PAL.metalDark, MAT_METAL);
      g.box(lx - 1, DECK_Y + 22, lz - 1, lx + 1, DECK_Y + 29, lz + 1, PAL.lampGlow, MAT_LAMP);
      g.box(lx - 1, DECK_Y + 20, lz - 1, lx + 1, DECK_Y + 21, lz + 1, PAL.bronzeMid, MAT_METAL);
      panesRaw.push({
        gx: lx,
        gy: DECK_Y + 25,
        gz: lz + (isSouth ? 1 : -1),
        rot: [0, 0, 0],
        size: [+(4 * VS).toFixed(4), +(9 * VS).toFixed(4)],
        tint: 0xfff2cc,
      });
    }

    g.box(MID_X - halfOpen, archSpringY, zIn, MID_X + halfOpen, PLATE - 2, zOut, ashlarMarble);
    for (let dx = -halfOpen; dx <= halfOpen; dx++) {
      const topY = archSpringY + Math.floor(Math.sqrt(Math.max(0, halfOpen * halfOpen - dx * dx)));
      g.clear(MID_X + dx, DECK_Y + 1, zIn - 1, MID_X + dx, topY, zOut + 1);
    }
    archRing(frames[face], {
      center: MID_X,
      spring: archSpringY,
      radius: halfOpen,
      thickness: 3,
      depth: 6,
      stone: PAL.pilaster,
      joint: PAL.quoinLight,
      key: PAL.bronzeBright,
    });

    g.box(MID_X - halfOpen - 9, PLATE - 2, zIn - 2, MID_X + halfOpen + 9, PLATE + 1, zOut + 2, PAL.cornice);
    for (let h = 0; h <= 16; h++) {
      const span = halfOpen + 6 - Math.floor(h * 1.45);
      if (span < 1) break;
      g.box(MID_X - span, PLATE + 2 + h, zIn + 1, MID_X + span, PLATE + 2 + h, zOut - 1, PAL.marbleA);
      g.box(MID_X - span - 1, PLATE + 2 + h, zIn - 1, MID_X - span, PLATE + 2 + h, zOut + 1, PAL.verdigrisA);
      g.box(MID_X + span, PLATE + 2 + h, zIn - 1, MID_X + span + 1, PLATE + 2 + h, zOut + 1, PAL.verdigrisA);
    }
    g.box(MID_X - 4, PLATE + 5, gz + (isSouth ? 0 : -1), MID_X + 4, PLATE + 11, gz + (isSouth ? 1 : 0), PAL.bronzeMid, MAT_METAL);
    g.box(MID_X - 2, PLATE + 7, gz + (isSouth ? 1 : -1), MID_X + 2, PLATE + 9, gz + (isSouth ? 1 : -1), PAL.bronzeBright, MAT_METAL);
    g.box(MID_X - 1, PLATE + 19, zIn + 3, MID_X + 1, PLATE + 24, zIn + 3, PAL.bronzeBright, MAT_METAL);

    clothRaw.push({
      gx: MID_X,
      gy: PLATE - 10,
      gz: isSouth ? zOut + 2.5 : zIn - 2.5,
      rot: [0, 0, 0],
      size: [+(10 * VS).toFixed(4), +(18 * VS).toFixed(4)],
      tint: 0x2e665e,
      pin: 'top',
      amplitude: 0.055,
    });
  }

  for (const [gx, face] of [[PLAN_A, 'left'], [PLAN_B, 'right']]) {
    const isEast = face === 'right';
    const xIn = isEast ? gx - 6 : gx;
    const xOut = isEast ? gx : gx + 6;

    for (const side of [-1, 1]) {
      const pz0 = MID_Z + side * (halfOpen + 1) - (side < 0 ? 7 : 0);
      const pz1 = pz0 + 7;
      g.box(xIn, DECK_Y, pz0, xOut, PLATE - 2, pz1, ashlarMarble);
      steppedPier(frames[face], {
        center: pz0 + 3,
        base: DECK_Y,
        spring: GALLERY_Y - 1,
        half: 3,
        stone: PAL.pilaster,
        trim: PAL.cornice,
      });

      const lz = MID_Z + side * (halfOpen + 4);
      const lx = isEast ? xOut + 3 : xIn - 3;
      g.box(lx - 1, DECK_Y + 30, lz - 1, lx + 1, DECK_Y + 31, lz + 1, PAL.metalDark, MAT_METAL);
      g.box(lx - 1, DECK_Y + 22, lz - 1, lx + 1, DECK_Y + 29, lz + 1, PAL.lampGlow, MAT_LAMP);
      g.box(lx - 1, DECK_Y + 20, lz - 1, lx + 1, DECK_Y + 21, lz + 1, PAL.bronzeMid, MAT_METAL);
      panesRaw.push({
        gx: lx + (isEast ? 1 : -1),
        gy: DECK_Y + 25,
        gz: lz,
        rot: [0, Math.PI * 0.5, 0],
        size: [+(4 * VS).toFixed(4), +(9 * VS).toFixed(4)],
        tint: 0xfff2cc,
      });
    }

    g.box(xIn, archSpringY, MID_Z - halfOpen, xOut, PLATE - 2, MID_Z + halfOpen, ashlarMarble);
    for (let dz = -halfOpen; dz <= halfOpen; dz++) {
      const topY = archSpringY + Math.floor(Math.sqrt(Math.max(0, halfOpen * halfOpen - dz * dz)));
      g.clear(xIn - 1, DECK_Y + 1, MID_Z + dz, xOut + 1, topY, MID_Z + dz);
    }
    archRing(frames[face], {
      center: MID_Z,
      spring: archSpringY,
      radius: halfOpen,
      thickness: 3,
      depth: 6,
      stone: PAL.pilaster,
      joint: PAL.quoinLight,
      key: PAL.bronzeBright,
    });

    g.box(xIn - 2, PLATE - 2, MID_Z - halfOpen - 9, xOut + 2, PLATE + 1, MID_Z + halfOpen + 9, PAL.cornice);
    for (let h = 0; h <= 16; h++) {
      const span = halfOpen + 6 - Math.floor(h * 1.45);
      if (span < 1) break;
      g.box(xIn + 1, PLATE + 2 + h, MID_Z - span, xOut - 1, PLATE + 2 + h, MID_Z + span, PAL.marbleA);
      g.box(xIn - 1, PLATE + 2 + h, MID_Z - span - 1, xOut + 1, PLATE + 2 + h, MID_Z - span, PAL.verdigrisA);
      g.box(xIn - 1, PLATE + 2 + h, MID_Z + span, xOut + 1, PLATE + 2 + h, MID_Z + span + 1, PAL.verdigrisA);
    }
    g.box(gx + (isEast ? 0 : -1), PLATE + 5, MID_Z - 4, gx + (isEast ? 1 : 0), PLATE + 11, MID_Z + 4, PAL.bronzeMid, MAT_METAL);
    g.box(gx + (isEast ? 1 : -1), PLATE + 7, MID_Z - 2, gx + (isEast ? 1 : -1), PLATE + 9, MID_Z + 2, PAL.bronzeBright, MAT_METAL);
    g.box(xIn + 3, PLATE + 19, MID_Z - 1, xIn + 3, PLATE + 24, MID_Z + 1, PAL.bronzeBright, MAT_METAL);

    clothRaw.push({
      gx: isEast ? xOut + 2.5 : xIn - 2.5,
      gy: PLATE - 10,
      gz: MID_Z,
      rot: [0, Math.PI * 0.5, 0],
      size: [+(10 * VS).toFixed(4), +(18 * VS).toFixed(4)],
      tint: 0x2e665e,
      pin: 'top',
      amplitude: 0.055,
    });
  }
}

/**
 * 5. Perimeter Colonnade, Pierced Stone Balustrades, Overhead Timber Vine Pergola,
 *    Upper Trellis Arcade, Blooming Mediterranean Foliage & Sun-Awning Valances.
 */
function buildColonnadeAndVinePergola(g, isLod1, clothRaw) {
  const spans = [[36, 62], [114, 140]];

  for (const gz of [PLAN_C, PLAN_D]) {
    const isSouth = gz === PLAN_D;
    const zOuter = gz;
    const zInner = isSouth ? gz - 18 : gz + 18;
    const zMin = Math.min(zOuter, zInner);
    const zMax = Math.max(zOuter, zInner);

    for (const [x0, x1] of spans) {
      g.box(x0, DECK_Y + 1, zOuter - (isSouth ? 3 : 0), x1, DECK_Y + 5, zOuter + (isSouth ? 0 : 3), PAL.quoinLight);
      g.box(x0, DECK_Y + 14, zOuter - (isSouth ? 3 : 0), x1, DECK_Y + 16, zOuter + (isSouth ? 0 : 3), PAL.cornice);
      for (let bx = x0 + 2; bx <= x1 - 2; bx += 4) {
        g.box(bx, DECK_Y + 6, zOuter - (isSouth ? 2 : 0), bx + 1, DECK_Y + 13, zOuter + (isSouth ? 0 : 2), PAL.pilaster);
      }

      const mx = (x0 + x1) >> 1;
      for (const cz of [zOuter + (isSouth ? -2 : 2), zInner]) {
        g.box(mx - 2, DECK_Y + 1, cz - 2, mx + 2, DECK_Y + 4, cz + 2, PAL.cornice);
        g.box(mx - 1, DECK_Y + 5, cz - 1, mx + 1, GALLERY_Y - 4, cz + 1, PAL.pilaster);
        g.box(mx - 2, GALLERY_Y - 3, cz - 2, mx + 2, GALLERY_Y - 1, cz + 2, PAL.cornice);
      }

      g.box(x0, GALLERY_Y, zOuter - (isSouth ? 4 : 0), x1, GALLERY_Y + 4, zOuter + (isSouth ? 0 : 4), PAL.cornice);
      g.box(x0, GALLERY_Y, zInner - 2, x1, GALLERY_Y + 4, zInner + 2, PAL.marbleB);

      g.box(x0, PLATE - 4, zOuter - (isSouth ? 4 : 0), x1, PLATE - 1, zOuter + (isSouth ? 0 : 4), PAL.timberDark);
      for (let rx = x0 + 2; rx <= x1 - 2; rx += 6) {
        g.box(rx, GALLERY_Y + 5, zMin - 2, rx + 1, GALLERY_Y + 8, zMax + 2, PAL.timberMid);
        g.box(rx, GALLERY_Y + 5, zOuter - (isSouth ? 2 : 0), rx + 1, PLATE - 5, zOuter + (isSouth ? 0 : 2), PAL.pilaster);
      }
      for (let pz = zMin + 3; pz <= zMax - 3; pz += 5) {
        g.box(x0, GALLERY_Y + 9, pz, x1, GALLERY_Y + 10, pz + 1, PAL.timberLight);
      }

      const vineStep = isLod1 ? 4 : 2;
      for (let vx = x0; vx <= x1; vx += vineStep) {
        const wave = ((vx * 7) % 5) - 2;
        const vCol = (vx % 6 === 0) ? PAL.vineBright : (vx % 4 === 0 ? PAL.vineDark : PAL.vineMid);
        g.box(vx, GALLERY_Y + 10, zMin - 1, vx + 1, GALLERY_Y + 13 + Math.abs(wave), zMax + 1, vCol);
        const drop = 4 + ((vx * 5) % 9);
        g.box(vx, GALLERY_Y - drop, zOuter + (isSouth ? 1 : -1), vx, GALLERY_Y + 6, zOuter + (isSouth ? 1 : -1), vCol);
        if (!isLod1 && vx % 6 === 0) {
          const bloom = (vx % 12 === 0) ? PAL.blossomCoral : PAL.blossomGold;
          g.set(vx, GALLERY_Y + 12, zOuter + (isSouth ? 1 : -1), bloom);
          g.set(vx, GALLERY_Y - Math.min(drop, 5), zOuter + (isSouth ? 1 : -1), bloom);
        }
      }
    }

    clothRaw.push({
      gx: 49,
      gy: GALLERY_Y - 4,
      gz: isSouth ? zOuter + 1.5 : zOuter - 1.5,
      rot: [0, 0, 0],
      size: [+(20 * VS).toFixed(4), +(6 * VS).toFixed(4)],
      tint: 0xd9c7a3,
      pin: 'top',
      amplitude: 0.04,
    });
  }

  for (const gx of [PLAN_A, PLAN_B]) {
    const isEast = gx === PLAN_B;
    const xOuter = gx;
    const xInner = isEast ? gx - 18 : gx + 18;
    const xMin = Math.min(xOuter, xInner);
    const xMax = Math.max(xOuter, xInner);

    for (const [z0, z1] of spans) {
      g.box(xOuter - (isEast ? 3 : 0), DECK_Y + 1, z0, xOuter + (isEast ? 0 : 3), DECK_Y + 5, z1, PAL.quoinLight);
      g.box(xOuter - (isEast ? 3 : 0), DECK_Y + 14, z0, xOuter + (isEast ? 0 : 3), DECK_Y + 16, z1, PAL.cornice);
      for (let bz = z0 + 2; bz <= z1 - 2; bz += 4) {
        g.box(xOuter - (isEast ? 2 : 0), DECK_Y + 6, bz, xOuter + (isEast ? 0 : 2), DECK_Y + 13, bz + 1, PAL.pilaster);
      }

      const mz = (z0 + z1) >> 1;
      for (const cx of [xOuter + (isEast ? -2 : 2), xInner]) {
        g.box(cx - 2, DECK_Y + 1, mz - 2, cx + 2, DECK_Y + 4, mz + 2, PAL.cornice);
        g.box(cx - 1, DECK_Y + 5, mz - 1, cx + 1, GALLERY_Y - 4, mz + 1, PAL.pilaster);
        g.box(cx - 2, GALLERY_Y - 3, mz - 2, cx + 2, GALLERY_Y - 1, mz + 2, PAL.cornice);
      }

      g.box(xOuter - (isEast ? 4 : 0), GALLERY_Y, z0, xOuter + (isEast ? 0 : 4), GALLERY_Y + 4, z1, PAL.cornice);
      g.box(xInner - 2, GALLERY_Y, z0, xInner + 2, GALLERY_Y + 4, z1, PAL.marbleB);

      g.box(xOuter - (isEast ? 4 : 0), PLATE - 4, z0, xOuter + (isEast ? 0 : 4), PLATE - 1, z1, PAL.timberDark);
      for (let rz = z0 + 2; rz <= z1 - 2; rz += 6) {
        g.box(xMin - 2, GALLERY_Y + 5, rz, xMax + 2, GALLERY_Y + 8, rz + 1, PAL.timberMid);
        g.box(xOuter - (isEast ? 2 : 0), GALLERY_Y + 5, rz, xOuter + (isEast ? 0 : 2), PLATE - 5, rz + 1, PAL.pilaster);
      }
      for (let px = xMin + 3; px <= xMax - 3; px += 5) {
        g.box(px, GALLERY_Y + 9, z0, px + 1, GALLERY_Y + 10, z1, PAL.timberLight);
      }

      const vineStep = isLod1 ? 4 : 2;
      for (let vz = z0; vz <= z1; vz += vineStep) {
        const wave = ((vz * 7) % 5) - 2;
        const vCol = (vz % 6 === 0) ? PAL.vineBright : (vz % 4 === 0 ? PAL.vineDark : PAL.vineMid);
        g.box(xMin - 1, GALLERY_Y + 10, vz, xMax + 1, GALLERY_Y + 13 + Math.abs(wave), vz + 1, vCol);
        const drop = 4 + ((vz * 5) % 9);
        g.box(xOuter + (isEast ? 1 : -1), GALLERY_Y - drop, vz, xOuter + (isEast ? 1 : -1), GALLERY_Y + 6, vz, vCol);
        if (!isLod1 && vz % 6 === 0) {
          const bloom = (vz % 12 === 0) ? PAL.blossomCoral : PAL.blossomGold;
          g.set(xOuter + (isEast ? 1 : -1), GALLERY_Y + 12, vz, bloom);
          g.set(xOuter + (isEast ? 1 : -1), GALLERY_Y - Math.min(drop, 5), vz, bloom);
        }
      }
    }

    clothRaw.push({
      gx: isEast ? xOuter + 1.5 : xOuter - 1.5,
      gy: GALLERY_Y - 4,
      gz: 127,
      rot: [0, Math.PI * 0.5, 0],
      size: [+(20 * VS).toFixed(4), +(6 * VS).toFixed(4)],
      tint: 0xd9c7a3,
      pin: 'top',
      amplitude: 0.04,
    });
  }

  const urns = [
    [48, 48],
    [128, 48],
    [48, 128],
    [128, 128],
  ];
  for (const [ux, uz] of urns) {
    g.box(ux - 3, DECK_Y + 1, uz - 3, ux + 3, DECK_Y + 3, uz + 3, PAL.quoinLight);
    g.box(ux - 2, DECK_Y + 4, uz - 2, ux + 2, DECK_Y + 9, uz + 2, PAL.pilaster);
    g.box(ux - 3, DECK_Y + 10, uz - 3, ux + 3, DECK_Y + 11, uz + 3, PAL.cornice);
    const shrubH = isLod1 ? 14 : 20;
    for (let h = 0; h < shrubH; h++) {
      const r = Math.max(0, Math.round(3 * (1 - h / (shrubH + 2))));
      const col = shadeColorHex(h % 3 === 0 ? PAL.vineDark : PAL.vineMid, (h / shrubH) * 0.14);
      g.box(ux - r, DECK_Y + 12 + h, uz - r, ux + r, DECK_Y + 12 + h, uz + r, col);
    }
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const panesRaw = [];
  const clothRaw = [];

  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  buildFoundationAndPromenade(g);
  buildCompassFountain(g, isLod1);
  buildCornerPavilions(g, frames, isLod1, panesRaw);
  buildCardinalGateways(g, frames, panesRaw, clothRaw);
  buildColonnadeAndVinePergola(g, isLod1, clothRaw);

  ctx.inspectGrid?.(g, 'root');

  const glassPanes = Object.freeze(
    panesRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([toX(p.gx), toY(p.gy), toZ(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xdff4e8,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([toX(cp.gx), toY(cp.gy), toZ(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.05,
        phase: +(idx * 0.77).toFixed(2),
      }),
    ),
  );

  const halfWM = +((DIM_X * VS) * 0.5).toFixed(4);
  const halfDM = +((DIM_Z * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.25,"z":5.7813},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.25,"z":4.8813},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.25,"z":5.7813},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.9056,"y":1.15,"z":0.0962},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9056,"y":1.15,"z":-0.6038},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9056,"y":1.15,"z":0.0962},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0566,"y":0.25,"z":-0.2056},"yaw":3.1416},"contactLocal":{"position":{"x":1.0566,"y":0.25,"z":-0.9056},"yaw":3.1416},"exitLocal":{"position":{"x":1.0566,"y":0.25,"z":-0.2056},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.65,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.85,"z":4.6813},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.85,"z":3.8313},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.85,"z":4.6813},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.25,4.8813]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.9056,1.15,-0.6038]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0566,0.25,-0.9056],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.65,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.85,3.8313]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.8626,9.2375,10.8626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1413,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.8354,"z":0,"hx":1.9884,"hz":3.8238,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.0284,"z":0,"hx":1.7954,"hz":3.8238,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.8412,0,0],[1.1307,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.8354,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.0284,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.1413,"z":0,"hx":1.6825,"hz":3.8238,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.7224,"z":0,"hx":2.1014,"hz":3.8238,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.3001,0,0],[0.6717,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.1413,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.7224,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c9_fpt_realms_compass_fountain_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c9_fpt_realms_compass_fountain_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
