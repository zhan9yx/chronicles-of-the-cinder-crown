import { smooth as roadFeather } from './terrain/SettlementGradingSolver.js';
/**
 * src/world/ContinuousHorizonAndRoadside3D.js
 * Chronicles of the Cinder Crown (《烬冠之门》) — Distant Horizons 64-Chunk Voxel Engine V2:
 * Quad-Ring Stepped Voxel Column LOD (LOD1..LOD4), 9 Grand Landforms (Ocean, Active Volcano,
 * Snow Peaks & Glaciers, Faulted Mesa Plateaus, Inland Mirror Lakes, Plains, Hills, Rivers,
 * High Mountains), 4-Tier Winding Road Ribbons, Multi-Species x Random Height/Girth/Hue
 * Clustered Voxel Forest Sea, Well-Spaced Distant City Skylines & Hostile Dark Fortresses,
 * and Seed-Driven Procedural Roadside POIs.
 *
 * Coordinate Contract:
 *   Right-handed Three.js 3D space: +Y is UP, +X is East, +Z is South.
 *   100% axis-aligned orthogonal voxel normals across LOD1..LOD4 (nonOrthogonal = 0).
 *   ZERO Unicode emojis and ZERO spaced middle-dots anywhere.
 */

import * as THREE from 'three';
import {
  MacroWorldGraph,
  BIOMES,
  LANDFORMS,
  MACRO_GEOMORPHOLOGY_ZONES,
  ROAD_TIERS,
  HOSTILE_FACTIONS,
  WORLD_HALF_M,
  CHUNK_SIZE_M,
  WATER_LEVEL_Y,
  SEA_LEVEL_Y,
  PERMANENT_SNOWLINE_Y,
  SeededRNG,
  SimplexNoise2D,
} from './MacroWorldGraph.js';
import {
  MicroVoxelVolume,
  buildGreedyVoxelGeometry,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  createWaterfallAndRiverMaterial,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
} from '../engine/VoxelMesherAndShaders.js';

export const HORIZON_HALF_EXTENT_M = 1344;
export const HORIZON_INNER_MID_M = 160;
export const HORIZON_OUTER_MID_M = 320;
export const HORIZON_NEAR_PAD_CHUNKS = 1;
export const HORIZON_REANCHOR_THRESHOLD_M = 32;
export const HORIZON_ANCHOR_SNAP_M = 32;

export const DISTANT_HORIZONS_CELLS_PER_CHUNK = 16;

export const DISTANT_HORIZONS_DEFAULT_CONFIG = Object.freeze({
  enabled: true,
  renderDistanceChunks: 48,
  lodQuality: 'high',
  showDistantTreesAndCities: true,
});

export const DISTANT_HORIZONS_QUALITY_PRESETS = Object.freeze({
  low: Object.freeze({
    id: 'low',
    rings: Object.freeze([
      Object.freeze({ lodLevel: 1, stepXZ: 2.0, stepY: 1.0, chunkSpanM: 32, maxExtentM: 128, skirtDropM: 2.2 }),
      Object.freeze({ lodLevel: 2, stepXZ: 4.0, stepY: 2.0, chunkSpanM: 64, maxExtentM: 256, skirtDropM: 3.0 }),
      Object.freeze({ lodLevel: 3, stepXZ: 8.0, stepY: 4.0, chunkSpanM: 128, maxExtentM: 512, skirtDropM: 4.8 }),
      Object.freeze({ lodLevel: 4, stepXZ: 16.0, stepY: 4.0, chunkSpanM: 256, maxExtentM: 1024, skirtDropM: 5.8 }),
    ]),
    treeDensity: 0.36,
    maxTreeLod: 2,
    maxChunksPerFrame: 6,
  }),
  medium: Object.freeze({
    id: 'medium',
    rings: Object.freeze([
      Object.freeze({ lodLevel: 1, stepXZ: 1.0, stepY: 0.25, chunkSpanM: 16, maxExtentM: 128, skirtDropM: 2.0 }),
      Object.freeze({ lodLevel: 2, stepXZ: 2.0, stepY: 1.0, chunkSpanM: 32, maxExtentM: 256, skirtDropM: 2.5 }),
      Object.freeze({ lodLevel: 3, stepXZ: 4.0, stepY: 2.0, chunkSpanM: 64, maxExtentM: 512, skirtDropM: 3.4 }),
      Object.freeze({ lodLevel: 4, stepXZ: 8.0, stepY: 4.0, chunkSpanM: 128, maxExtentM: 1024, skirtDropM: 5.2 }),
    ]),
    treeDensity: 0.68,
    maxTreeLod: 3,
    maxChunksPerFrame: 8,
  }),
  high: Object.freeze({
    id: 'high',
    rings: Object.freeze([
      Object.freeze({ lodLevel: 1, stepXZ: 1.0, stepY: 0.25, chunkSpanM: 16, maxExtentM: 160, skirtDropM: 2.0 }),
      Object.freeze({ lodLevel: 2, stepXZ: 2.0, stepY: 0.5, chunkSpanM: 32, maxExtentM: 320, skirtDropM: 2.5 }),
      Object.freeze({ lodLevel: 3, stepXZ: 4.0, stepY: 2.0, chunkSpanM: 64, maxExtentM: 640, skirtDropM: 3.4 }),
      Object.freeze({ lodLevel: 4, stepXZ: 8.0, stepY: 4.0, chunkSpanM: 128, maxExtentM: 1024, skirtDropM: 5.2 }),
    ]),
    treeDensity: 1.0,
    maxTreeLod: 3,
    maxChunksPerFrame: 8,
  }),
  ultra: Object.freeze({
    id: 'ultra',
    rings: Object.freeze([
      Object.freeze({ lodLevel: 1, stepXZ: 0.5, stepY: 0.25, chunkSpanM: 8, maxExtentM: 128, skirtDropM: 1.8 }),
      Object.freeze({ lodLevel: 2, stepXZ: 2.0, stepY: 1.0, chunkSpanM: 32, maxExtentM: 320, skirtDropM: 2.5 }),
      Object.freeze({ lodLevel: 3, stepXZ: 4.0, stepY: 2.0, chunkSpanM: 64, maxExtentM: 640, skirtDropM: 3.4 }),
      Object.freeze({ lodLevel: 4, stepXZ: 8.0, stepY: 4.0, chunkSpanM: 128, maxExtentM: 1024, skirtDropM: 5.2 }),
    ]),
    treeDensity: 1.30,
    maxTreeLod: 3,
    maxChunksPerFrame: 10,
  }),
});

export const DISTANT_HORIZONS_TREE_SPECIES = Object.freeze([
  'spruce_fir',
  'ancient_oak_beech',
  'white_birch_poplar',
  'autumn_maple_larch',
  'plateau_acacia',
  'coastal_palm_cypress',
  'charred_ghost_deadwood',
]);

export const DISTANT_HORIZONS_ROAD_TIERS = Object.freeze({
  NONE: 0,
  IMPERIAL_HIGHWAY: 1,
  CARAVAN_WAGON_ROAD: 2,
  RURAL_HORSE_TRACK: 3,
  WILD_FOOTPATH: 4,
});

export const DISTANT_HORIZONS_LANDFORM_ZONES = Object.freeze({
  ALLUVIAL_PLAIN: 0,
  ROLLING_HILLS: 1,
  HIGH_MOUNTAIN: 2,
  ALPINE_SNOW_GLACIER: 3,
  FAULTED_MESA_PLATEAU: 4,
  ACTIVE_VOLCANO: 5,
  PELAGIC_OCEAN_COAST: 6,
  INLAND_MIRROR_LAKE: 7,
  RIVER_VALLEY_GORGE: 8,
});

const TREE_SP_SPRUCE_FIR = 0;
const TREE_SP_OAK_BEECH = 1;
const TREE_SP_BIRCH_POPLAR = 2;
const TREE_SP_MAPLE_LARCH = 3;
const TREE_SP_PLATEAU_ACACIA = 4;
const TREE_SP_COASTAL_PALM = 5;
const TREE_SP_CHARRED_DEADWOOD = 6;
const TREE_SPECIES_COUNT = 7;

const HORIZON_EXACT_MACRO_EXTENT_M = WORLD_HALF_M;
const HORIZON_MACRO_CROSSFADE_END_M = WORLD_HALF_M + 220.0;
const BITMAP_CHUNK_HALF = 128; // Supports base 16m chunk coordinates [-128 .. +127] => [-2048m .. +2048m]
const BITMAP_CHUNK_DIM = 256;
const DH_TREE_GRID_M = 11.5;
const DH_MAX_CHUNK_CACHE_ENTRIES = 6400;

// Road ribbon 2m spatial raster field covering full [-1408m .. +1408m] continent domain
const ROAD_FIELD_MIN_M = -1408.0;
const ROAD_FIELD_STEP_M = 2.0;
const ROAD_FIELD_INV_STEP = 1.0 / ROAD_FIELD_STEP_M;
const ROAD_FIELD_DIM = 1408;

// Surface role tags for GPU seasonal foliage, snowline & volcanic magma shading
const ROLE_ROCK_STONE = 0.0;
const ROLE_TURF_MEADOW = 1.0;
const ROLE_PINE_CANOPY = 2.0;
const ROLE_OAK_CANOPY = 3.0;
const ROLE_STRUCTURE_ROOF = 4.0;
const ROLE_VOLCANIC_EMBER = 5.0;

const MREG_CONTINENT = 0;
const MREG_NORTH = 1;
const MREG_WEST = 2;
const MREG_EAST = 3;
const MREG_SOUTH = 4;
const MREG_VOLCANO = 5;
const MREG_OCEAN = 6;
const MREG_NAMES = [
  'continent',
  'north_frostspine',
  'west_copperanvil',
  'east_verdant',
  'south_greyharbor',
  'northwest_cinder_volcano',
  'south_pelagic_ocean',
];

// Sunny Riverbend Homestead exclusion rectangle
const HOMESTEAD_EXCL_MIN_X = -34.5;
const HOMESTEAD_EXCL_MAX_X = -13.0;
const HOMESTEAD_EXCL_MIN_Z = 5.5;
const HOMESTEAD_EXCL_MAX_Z = 23.5;

/* ============================================================================
 * Color, Season Palette & Voxel Shading Utilities
 * ========================================================================== */

const SRGB_TO_LINEAR_LUT = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  SRGB_TO_LINEAR_LUT[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

const FACE_BOUNCE = {
  PX: [0.94, 0.91, 0.88],
  NX: [0.68, 0.72, 0.79],
  PY: [1.04, 1.03, 1.00],
  NY: [0.54, 0.56, 0.62],
  PZ: [0.88, 0.87, 0.85],
  NZ: [0.64, 0.68, 0.75],
};

// Baked Voxel Step Corner AO Curve (strictly within [0.45 .. 1.0])
const VOXEL_STEP_AO_LUT = new Float32Array([1.0, 0.78, 0.60, 0.45]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

const INV_TAU = 0.15915494309189535;
function fastSin(rad) {
  let u = rad * INV_TAU;
  u -= Math.floor(u);
  const s = u < 0.5 ? u * 4.0 - 1.0 : 3.0 - u * 4.0;
  return s * (1.5 - 0.5 * s * s);
}

function fastCos(rad) {
  return fastSin(rad + 1.5707963267948966);
}

function hash2i(x, z, seed = 0) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function lerpHexColor(hexA, hexB, t) {
  const k = t <= 0 ? 0 : t >= 1 ? 1 : t;
  const ar = (hexA >>> 16) & 0xff;
  const ag = (hexA >>> 8) & 0xff;
  const ab = hexA & 0xff;
  const br = (hexB >>> 16) & 0xff;
  const bg = (hexB >>> 8) & 0xff;
  const bb = hexB & 0xff;
  const r = ((ar + (br - ar) * k + 0.5) | 0) & 0xff;
  const g = ((ag + (bg - ag) * k + 0.5) | 0) & 0xff;
  const b = ((ab + (bb - ab) * k + 0.5) | 0) & 0xff;
  return (r << 16) | (g << 8) | b;
}

function tintAndJitterHex(baseHex, rDelta, gDelta, bDelta, valMul = 1.0) {
  const r = clamp((((baseHex >>> 16) & 0xff) * valMul + rDelta + 0.5) | 0, 8, 252);
  const g = clamp((((baseHex >>> 8) & 0xff) * valMul + gDelta + 0.5) | 0, 8, 252);
  const b = clamp(((baseHex & 0xff) * valMul + bDelta + 0.5) | 0, 8, 252);
  return (r << 16) | (g << 8) | b;
}

function distSqToSegment2D(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const lenSq = vx * vx + vz * vz;
  let t = 0;
  if (lenSq > 1e-8) {
    t = (wx * vx + wz * vz) / lenSq;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
  }
  const dx = wx - vx * t;
  const dz = wz - vz * t;
  return dx * dx + dz * dz;
}

function normalizeSeasonId(rawSeason) {
  const s = String(rawSeason || 'autumn').trim().toLowerCase();
  if (s === 'spring' || s === 'chun' || s === '0') return 'spring';
  if (s === 'summer' || s === 'xia' || s === '1') return 'summer';
  if (s === 'winter' || s === 'dong' || s === '3') return 'winter';
  return 'autumn';
}

function normalizeLodQuality(rawQuality) {
  const q = String(rawQuality || 'high').trim().toLowerCase();
  if (q === 'low') return 'low';
  if (q === 'medium' || q === 'med') return 'medium';
  if (q === 'ultra' || q === 'extreme') return 'ultra';
  return 'high';
}

function resolveFogThreeColor(input, targetColor) {
  if (input === null || input === undefined) return false;
  if (typeof input === 'number' && Number.isFinite(input)) {
    targetColor.setHex(input & 0xffffff);
    return true;
  }
  if (typeof input === 'string' && input.trim().length > 0) {
    targetColor.set(input.trim());
    return true;
  }
  if (typeof input === 'object') {
    if (input.isColor) {
      targetColor.copy(input);
      return true;
    }
    if (typeof input.r === 'number' && typeof input.g === 'number' && typeof input.b === 'number') {
      const scale = (input.r > 1 || input.g > 1 || input.b > 1) ? (1 / 255) : 1;
      targetColor.setRGB(input.r * scale, input.g * scale, input.b * scale);
      return true;
    }
  }
  return false;
}

// Quantized Discrete Voxel Block Palettes (enables high-ratio 2D Greedy Top-Face Merging)
const SPRING_TURF_BLOCKS = [0x3f6d34, 0x4d7e3e, 0x5c8f48, 0x6c9f54, 0x7cad60];
const SUMMER_TURF_BLOCKS = [0x345b28, 0x416c31, 0x507d3b, 0x5f8c45, 0x6e9850];
const AUTUMN_TURF_BLOCKS = [0x436334, 0x52733c, 0x647e42, 0x778747, 0x89904d];
const WINTER_TURF_BLOCKS = [0x546352, 0x637060, 0x727d6f, 0x818a7e, 0x8f968d];

// Sub-Alpine Krummholz, Heather-Moor & Scree-Moss Elevation Ecotone Palettes (4 Seasons)
const SUBALPINE_SPRING_HEATHER_BLOCKS = [0x4c6b42, 0x5b794d, 0x6a835a, 0x7a8c6b];
const SUBALPINE_SUMMER_KRUMMHOLZ_BLOCKS = [0x3d5c37, 0x4b6b41, 0x5a774d, 0x69815b];
const SUBALPINE_AUTUMN_MOOR_BLOCKS = [0x6b673c, 0x7d7243, 0x8d7b4b, 0x7a6848];
const SUBALPINE_WINTER_HOARFROST_BLOCKS = [0x64726b, 0x73817b, 0x83908b, 0x93a09d];
const ALPINE_SCREE_MOSS_TRANSITION_BLOCKS = [0x676b5c, 0x747668, 0x818275, 0x5d6155];

// Granite / Basalt / Limestone / Faulted Mesa / Volcanic / Glacial / Ocean Palettes
const GRANITE_BASALT_CLIFF_BLOCKS = [
  0x4a494e, // Dark columnar basalt
  0x5d5750, // Deep granite-gneiss
  0x6f675d, // Weathered gray-brown granite
  0x7f7568, // Warm ashlar limestone-granite
  0x8d8273, // Sunlit crag stratum
];
const FROSTSPINE_CLIFF_BLOCKS = [0x424c58, 0x53606e, 0x657485, 0x798899];
const COPPER_CLIFF_BLOCKS = [0x5c3828, 0x734632, 0x88543d, 0x9b6349];
const PLATEAU_STRATA_BLOCKS = [0x583629, 0x794a36, 0x965f45, 0xae7455, 0x664334];
const PLATEAU_SAVANNA_TOP_BLOCKS = [0x71783c, 0x838342, 0x948b48, 0x8c774c];
const RIVER_SHOAL_BLOCKS = [0x6e6758, 0x7f7766, 0x918774, 0x565e55];
const HYDRO_WATERFALL_MIST_ROCK_BLOCKS = [0x59656c, 0x67757c, 0x77868d, 0x8a9aa1];
const HYDRO_COBBLE_POINTBAR_SHOAL_BLOCKS = [0x9c9586, 0xaba393, 0xb8b0a0, 0x8b8476];
const HYDRO_FLOODPLAIN_MEADOW_BLOCKS = [0x587844, 0x64854d, 0x709156, 0x4e6c3c];
const HYDRO_ESTUARY_DELTA_SANDBAR_BLOCKS = [0xb59f72, 0xc4ae80, 0xa58f64, 0xd0bc90];
const HYDRO_SEA_STACK_REEF_BLOCKS = [0x464d54, 0x525a62, 0x3b4148, 0x606870];
const SCRATCH_HYDRO_QUERY = {};
const ALPINE_SNOW_BLOCKS = [0xd6e3f0, 0xe6eff8, 0xf4f9fe];
const GLACIER_ICE_BLOCKS = [0x76a6cc, 0x8ebde0, 0xa8d2ef, 0xc3e3f7];

// Ocean, Shallow Reef & Stepped Golden Sandy Coastline Blocks
const OCEAN_DEEP_INDIGO_BLOCKS = [0x0b253f, 0x0f2f4f, 0x13395c];
const OCEAN_MID_CERULEAN_BLOCKS = [0x174d6e, 0x1e5d80, 0x246d91];
const OCEAN_CYAN_SHALLOW_BLOCKS = [0x2a7f86, 0x389393, 0x4ba69f];
const COASTAL_GOLDEN_SAND_BLOCKS = [0xdac48c, 0xccb37a, 0xbea168, 0xe3cf9b];
const LAKE_BED_MIRROR_BLOCKS = [0x23555c, 0x2f6b6e, 0x3e7e7a];

// Active Volcano Basalt, Tephra Ash & Glowing Magma Caldera Blocks
const VOLCANIC_BASALT_BLOCKS = [0x1e1c20, 0x282429, 0x342e33, 0x41393d];
const VOLCANIC_CRUST_SLAG_BLOCKS = [0x542219, 0x73291b, 0x8f331d];
const VOLCANIC_MAGMA_GLOW_BLOCKS = [0xd63613, 0xf05a18, 0xff8c24];

// Hostile Faction Territory Scorched, Withered, Iron-War, Frost-Blight & Sea-Wreck Ground Belts
const HOSTILE_SCORCHED_BLOCKS = [0x262225, 0x332b2d, 0x43332d, 0x523b30];
const HOSTILE_WITHERED_BLOCKS = [0x2e3b34, 0x3b473a, 0x353942, 0x48523f];
const HOSTILE_ORC_WAR_BLOCKS = [0x382a23, 0x47342a, 0x563f32, 0x2d221d];
const HOSTILE_FROSTBONE_BLOCKS = [0x4c5c6e, 0x5e7082, 0x3d4b59, 0x738699];
const HOSTILE_CORSAIR_BLOCKS = [0x28323b, 0x34404a, 0x404d57, 0x212930];

// 4-Tier Winding Road Network Voxel Colors
const ROAD_TIER1_HIGHWAY_BLOCKS = [0xa9a397, 0x989185, 0xb6b0a4]; // Light-gray ashlar stone highway
const ROAD_TIER2_WAGON_BLOCKS = [0x96795a, 0x866a4d, 0xa38564];   // Warm-brown caravan gravel wagon road
const ROAD_TIER3_HORSE_BLOCKS = [0x7c6247, 0x6e563e];             // Country packed-loam horse road
const ROAD_TIER4_TRAIL_BLOCKS = [0x665a4a, 0x594f41];             // Wilderness footpath
const ROAD_HOSTILE_CINDER_BLOCKS = [0x483f43, 0x3b3337];          // Dark raid path in hostile lands

// Rich Multi-Species Foliage Base Palettes (each tree further applies deterministic micro-hue/value jitter)
const SPRUCE_CROWN_PALETTES = [
  [0x163824, 0x1e4a2f, 0x275d3b, 0x337047],
  [0x15362a, 0x1c4637, 0x255945, 0x316d55],
  [0x1c3d22, 0x254f2c, 0x306337, 0x3d7744],
  [0x132f22, 0x1a3f2d, 0x22513a, 0x2c6448],
];
const OAK_BEECH_PALETTES = [
  [0x365924, 0x466d2d, 0x588037, 0x6b9243],
  [0x455e26, 0x58732f, 0x6c8739, 0x809a45],
  [0x546128, 0x697630, 0x7f8b3a, 0x949e45],
  [0x3b5c2c, 0x4b7037, 0x5d8443, 0x719751],
];
const BIRCH_POPLAR_PALETTES = [
  [0x9e9c28, 0xb8b230, 0xd0c63a, 0xe2d848],
  [0x7d9c2a, 0x94b533, 0xabcc3e, 0xc0de4c],
  [0xb08e24, 0xc9a42c, 0xdeba36, 0xedd047],
];
const MAPLE_LARCH_PALETTES = [
  [0x8a221c, 0xa82c22, 0xc43a2b, 0xdb4d37], // Deep vermilion crimson maple
  [0x9c381c, 0xba4922, 0xd45d2a, 0xe67435], // Scarlet-ochre flame maple
  [0xa8551e, 0xc46924, 0xdc7f2c, 0xec9838], // Burnt orange-amber maple
  [0x9e6e20, 0xba8526, 0xd49d2f, 0xe6b53c], // Golden-amber larch
  [0x6f6e28, 0x888430, 0xa39938, 0xbbae42], // Olive-gold transition maple
];
const ACACIA_CROWN_PALETTES = [
  [0x556328, 0x687631, 0x7c893b, 0x8e9946],
  [0x66682a, 0x7b7b33, 0x908d3d, 0xa39d48],
  [0x5c5f2c, 0x707236, 0x858540, 0x97954c],
];
const PALM_CYPRESS_PALETTES = [
  [0x24542e, 0x306b3b, 0x3f8249, 0x52995a],
  [0x1e4d34, 0x286344, 0x357955, 0x458f67],
  [0x355e28, 0x467632, 0x598e3e, 0x6da44d],
];

export const HARMONIOUS_DISTANT_ROOF_PALETTES = Object.freeze({
  terracottaTile: 0x7e4738,
  terracottaWarm: 0x8a5242,
  terracottaAged: 0x6e3f32,
  weatheredSlate: 0x4a5560,
  weatheredSlateLight: 0x56626e,
  weatheredSlateDeep: 0x3e4852,
  darkTimberShingle: 0x6c563c,
  darkTimberWarm: 0x7a6246,
  darkTimberAged: 0x5c4832,
  patinaVerdigris: 0x4d6961,
  patinaVerdigrisLight: 0x5a786f,
  patinaVerdigrisDeep: 0x405851,
  nomadCreamFelt: 0xe5dfd0,
});

const OUTSKIRTS_HUMAN_WHEAT_LOAM_BLOCKS = [0x9e8344, 0xb0934c, 0xc2a356, 0x8a703b];
const OUTSKIRTS_DWARF_IRON_SLAG_BLOCKS = [0x614c42, 0x6e5549, 0x54433c, 0x7a5d4e];
const OUTSKIRTS_ELF_MOSS_GLADE_BLOCKS = [0x4c7348, 0x588252, 0x648f5c, 0x436641];
const OUTSKIRTS_NOMAD_OCHRE_PASTURE_BLOCKS = [0xa68546, 0xb5934e, 0x94753d, 0xc29f58];
const OUTSKIRTS_CARAVAN_SANDSTONE_BLOCKS = [0xa8926a, 0xb8a178, 0x96815d, 0xc4ad84];

const OUTSKIRTS_KIND_NONE = 0;
const OUTSKIRTS_KIND_HUMAN_WHEAT = 1;
const OUTSKIRTS_KIND_DWARF_SLAG = 2;
const OUTSKIRTS_KIND_ELF_MOSS = 3;
const OUTSKIRTS_KIND_NOMAD_PASTURE = 4;
const OUTSKIRTS_KIND_CARAVAN_TERRACE = 5;
const OUTSKIRTS_KIND_HOSTILE_BLIGHT = 6;

export const CANONICAL_NEUTRAL_SANCTUARY_ARCHETYPES = Object.freeze([
  Object.freeze({
    id: 'neutral_nomad_white_yurts',
    nameZh: '高原白毡大帐群',
    archetype: 'plateau_yurt_camp',
    polityId: 'neutral_plateau_nomads',
    outskirtsKind: OUTSKIRTS_KIND_NOMAD_PASTURE,
    defaultX: -945,
    defaultZ: -145,
    radius: 34,
  }),
  Object.freeze({
    id: 'neutral_slate_hermitage',
    nameZh: '山巅青瓦隐修院',
    archetype: 'mountain_slate_hermitage',
    polityId: 'neutral_mountain_hermitage',
    outskirtsKind: OUTSKIRTS_KIND_ELF_MOSS,
    defaultX: 355,
    defaultZ: -610,
    radius: 32,
  }),
  Object.freeze({
    id: 'neutral_sandstone_caravanserai',
    nameZh: '十字路砂岩商栈',
    archetype: 'crossroads_caravanserai',
    polityId: 'neutral_crossroads_caravanserai',
    outskirtsKind: OUTSKIRTS_KIND_CARAVAN_TERRACE,
    defaultX: -345,
    defaultZ: 295,
    radius: 36,
  }),
  Object.freeze({
    id: 'neutral_druid_stone_circle',
    nameZh: '圣林德鲁伊苔石树环',
    archetype: 'druid_moss_stone_circle',
    polityId: 'neutral_druid_grove',
    outskirtsKind: OUTSKIRTS_KIND_ELF_MOSS,
    defaultX: 645,
    defaultZ: -315,
    radius: 34,
  }),
  Object.freeze({
    id: 'neutral_halfling_windmill_stead',
    nameZh: '河湾半身人风车水磨坊庄',
    archetype: 'halfling_windmill_millstead',
    polityId: 'neutral_riverbend_halfling',
    outskirtsKind: OUTSKIRTS_KIND_HUMAN_WHEAT,
    defaultX: -255,
    defaultZ: -255,
    radius: 35,
  }),
  Object.freeze({
    id: 'neutral_headland_astrolabe_collegium',
    nameZh: '海岬学者观潮星象院',
    archetype: 'coastal_astrolabe_collegium',
    polityId: 'neutral_coastal_collegium',
    outskirtsKind: OUTSKIRTS_KIND_CARAVAN_TERRACE,
    defaultX: 715,
    defaultZ: 605,
    radius: 34,
  }),
]);

const POLITY_SKYLINE_PALETTES = Object.freeze({
  kingdom_morningstar: {
    wallHex: 0xcfc8b8,
    plinthHex: 0x888175,
    roofHex: 0x7e4738,
    accentHex: 0x4a5560,
    secondaryRoofHex: 0x6c563c,
    finialHex: 0xc9a84e,
  },
  polity_morningstar: {
    wallHex: 0xcfc8b8,
    plinthHex: 0x888175,
    roofHex: 0x7e4738,
    accentHex: 0x4a5560,
    secondaryRoofHex: 0x6c563c,
    finialHex: 0xc9a84e,
  },
  commonwealth_copperanvil: {
    wallHex: 0x786e65,
    plinthHex: 0x574e47,
    roofHex: 0x4a5560,
    accentHex: 0x6c563c,
    secondaryRoofHex: 0x7e4738,
    finialHex: 0xc49545,
  },
  polity_copperanvil: {
    wallHex: 0x786e65,
    plinthHex: 0x574e47,
    roofHex: 0x4a5560,
    accentHex: 0x6c563c,
    secondaryRoofHex: 0x7e4738,
    finialHex: 0xc49545,
  },
  concord_emerald_bough: {
    wallHex: 0xd5ddd5,
    plinthHex: 0x8e9990,
    roofHex: 0x4d6961,
    accentHex: 0x6c563c,
    secondaryRoofHex: 0x4a5560,
    finialHex: 0xd1b95e,
  },
  polity_emeraldbough: {
    wallHex: 0xd5ddd5,
    plinthHex: 0x8e9990,
    roofHex: 0x4d6961,
    accentHex: 0x6c563c,
    secondaryRoofHex: 0x4a5560,
    finialHex: 0xd1b95e,
  },
  marches_ironthorn: {
    wallHex: 0x62656e,
    plinthHex: 0x454850,
    roofHex: 0x4a5560,
    accentHex: 0x6c563c,
    secondaryRoofHex: 0x3e4852,
    finialHex: 0xb89446,
  },
  polity_ironthorn: {
    wallHex: 0x62656e,
    plinthHex: 0x454850,
    roofHex: 0x4a5560,
    accentHex: 0x6c563c,
    secondaryRoofHex: 0x3e4852,
    finialHex: 0xb89446,
  },
  neutral_plateau_nomads: {
    wallHex: 0xe5dfd0,
    plinthHex: 0x8f7a5b,
    roofHex: 0xdfd8c6,
    accentHex: 0x7e4738,
    secondaryRoofHex: 0x6c563c,
    finialHex: 0xc49a48,
  },
  neutral_mountain_hermitage: {
    wallHex: 0xd6d2c8,
    plinthHex: 0x777c82,
    roofHex: 0x4a5560,
    accentHex: 0x6c563c,
    secondaryRoofHex: 0x4d6961,
    finialHex: 0xbfa863,
  },
  neutral_crossroads_caravanserai: {
    wallHex: 0xc9b38c,
    plinthHex: 0x947e5c,
    roofHex: 0x7e4738,
    accentHex: 0x6c563c,
    secondaryRoofHex: 0xb89f78,
    finialHex: 0xc99f49,
  },
  neutral_druid_grove: {
    wallHex: 0x7c8578,
    plinthHex: 0x566353,
    roofHex: 0x4d6961,
    accentHex: 0x6c563c,
    secondaryRoofHex: 0x576e4a,
    finialHex: 0xc6be68,
  },
  neutral_riverbend_halfling: {
    wallHex: 0xd9ceb8,
    plinthHex: 0x877863,
    roofHex: 0x6c563c,
    accentHex: 0x7e4738,
    secondaryRoofHex: 0x4a5560,
    finialHex: 0xd4b157,
  },
  neutral_coastal_collegium: {
    wallHex: 0xd6d1c4,
    plinthHex: 0x8a877d,
    roofHex: 0x4d6961,
    accentHex: 0x4a5560,
    secondaryRoofHex: 0x6c563c,
    finialHex: 0xc9a84e,
  },
  hostile_obsidian_pact: {
    wallHex: 0x28262e,
    plinthHex: 0x1c1a20,
    roofHex: 0x38343a,
    accentHex: 0x4d3d37,
    finialHex: 0xc76632,
  },
  faction_cinder_abyss_cult: {
    wallHex: 0x262229,
    plinthHex: 0x19161c,
    roofHex: 0x3a3338,
    accentHex: 0x523f37,
    finialHex: 0xc9642e,
  },
  faction_redfang_orc_legion: {
    wallHex: 0x4a3b30,
    plinthHex: 0x332923,
    roofHex: 0x574336,
    accentHex: 0x6c563c,
    finialHex: 0xc87433,
  },
  hostile_blight_necropolis: {
    wallHex: 0x39383d,
    plinthHex: 0x26252a,
    roofHex: 0x2f3538,
    accentHex: 0x45424d,
    finialHex: 0x686173,
  },
  faction_sunken_bell_scourge: {
    wallHex: 0x37383d,
    plinthHex: 0x242529,
    roofHex: 0x2c3436,
    accentHex: 0x43494a,
    finialHex: 0x646e6c,
  },
  domain_sunken_bell_necropolis: {
    wallHex: 0x37383d,
    plinthHex: 0x242529,
    roofHex: 0x2c3436,
    accentHex: 0x43494a,
    finialHex: 0x646e6c,
  },
  faction_frostbone_troll_clan: {
    wallHex: 0x6d7f91,
    plinthHex: 0x536373,
    roofHex: 0xdbe7f2,
    accentHex: 0xb6cadb,
    finialHex: 0xe6eff8,
  },
  domain_frostbone_troll_clan: {
    wallHex: 0x6d7f91,
    plinthHex: 0x536373,
    roofHex: 0xdbe7f2,
    accentHex: 0xb6cadb,
    finialHex: 0xe6eff8,
  },
  domain_cinder_abyss_cult: {
    wallHex: 0x262229,
    plinthHex: 0x19161c,
    roofHex: 0x3a3338,
    accentHex: 0x523f37,
    finialHex: 0xc25e2c,
  },
  domain_redfang_orc_wastes: {
    wallHex: 0x4a3b30,
    plinthHex: 0x332923,
    roofHex: 0x574336,
    accentHex: 0x6c563c,
    finialHex: 0xc87433,
  },
  faction_blacksail_pirate_fleet: {
    wallHex: 0x303942,
    plinthHex: 0x222930,
    roofHex: 0x38424a,
    accentHex: 0x574738,
    finialHex: 0xc79638,
  },
  domain_blacksail_archipelago: {
    wallHex: 0x303942,
    plinthHex: 0x222930,
    roofHex: 0x38424a,
    accentHex: 0x574738,
    finialHex: 0xc79638,
  },
  default_polity: {
    wallHex: 0xbdb5a5,
    plinthHex: 0x7a7368,
    roofHex: 0x7e4738,
    accentHex: 0x6c563c,
    secondaryRoofHex: 0x4a5560,
    finialHex: 0xc8a64b,
  },
});

const SCRATCH_MACRO_FAST = {
  height: 6.0,
  waterY: WATER_LEVEL_Y,
  isWater: false,
  roadFactor: 0.0,
  riverFactor: 0.0,
  cliffiness: 0.15,
  moisture: 0.5,
  biome: BIOMES.AUTUMN_OAK_WOOD,
};

const SCRATCH_SAMPLE = {
  y: 6.0,
  rawHeight: 6.0,
  groundHeight: 6.0,
  lavaElevation: 0.0,
  topHex: 0x52733c,
  cliffHex: 0x6f675d,
  surfaceRole: ROLE_TURF_MEADOW,
  roleCode: 1,
  matKind: 0.0,
  isWater: false,
  isOcean: false,
  isLake: false,
  isRiver: false,
  isVolcanicLava: false,
  waterY: WATER_LEVEL_Y,
  roadFactor: 0,
  roadTier: 0,
  riverFactor: 0,
  cliffiness: 0.15,
  moisture: 0.5,
  biome: BIOMES.AUTUMN_OAK_WOOD,
  macroZone: 'rolling_hills',
  coastalSubCode: 0,
  treeDensityMacro: -1.0,
  landformZone: DISTANT_HORIZONS_LANDFORM_ZONES.ROLLING_HILLS,
  mountainRegion: 'continent',
  mregCode: 0,
  snowCover: 0,
  forestStand: 0.5,
  volcanoWeight: 0.0,
  hostileWeight: 0.0,
  hostileBlightCode: 0, // 0=none, 1=scorched, 2=withered, 3=orc_war, 4=frostbone, 5=corsair
  plateauWeight: 0.0,
  coastalWeight: 0.0,
  lakeMirrorWeight: 0.0,
};

// Scratch arrays for zero-GC 16x16 LOD chunk greedy meshing
const CHUNK_PAD_DIM = 18;
const CHUNK_PAD_TOTAL = CHUNK_PAD_DIM * CHUNK_PAD_DIM;
const CHUNK_CELL_TOTAL = 256;

const SCRATCH_LOD_GRID = {
  padQY: new Float32Array(CHUNK_PAD_TOTAL),
  padQYInt: new Int32Array(CHUNK_PAD_TOTAL),
  activeCell: new Uint8Array(CHUNK_CELL_TOTAL),
  visited: new Uint8Array(CHUNK_CELL_TOTAL),
  topHex: new Uint32Array(CHUNK_CELL_TOTAL),
  cliffHex: new Uint32Array(CHUNK_CELL_TOTAL),
  roleCode: new Uint8Array(CHUNK_CELL_TOTAL),
  matKindCode: new Uint8Array(CHUNK_CELL_TOTAL),
  aoMask: new Uint8Array(CHUNK_CELL_TOTAL),
  waterQInt: new Int16Array(CHUNK_CELL_TOTAL),
  waterDepthDm: new Uint16Array(CHUNK_CELL_TOTAL),
  canTree: new Uint8Array(CHUNK_CELL_TOTAL),
  standByte: new Uint8Array(CHUNK_CELL_TOTAL),
  ecozoneCode: new Uint8Array(CHUNK_CELL_TOTAL),
  snowByte: new Uint8Array(CHUNK_CELL_TOTAL),
};

// Ecozone hint codes stored per 16x16 cell for O(1) polymorphic tree species selection
const ECO_TEMPERATE_MIXED = 0;
const ECO_ALPINE_CONIFER = 1;
const ECO_AUTUMN_MAPLE_BELT = 2;
const ECO_RIPARIAN_BIRCH = 3;
const ECO_PLATEAU_SAVANNA = 4;
const ECO_COASTAL_LITTORAL = 5;
const ECO_VOLCANIC_SCORCHED = 6;
const ECO_WITHERED_SWAMP_BLIGHT = 7;

/* ============================================================================
 * Orthogonal Voxel Quad Buffer (100% Axis-Aligned Normals Only)
 * ========================================================================== */

export class HorizonQuadBuffer {
  constructor(initialQuads = 512) {
    this.quadCount = 0;
    this.capacityQuads = Math.max(16, initialQuads);
    this.positions = new Float32Array(this.capacityQuads * 12);
    this.normals = new Float32Array(this.capacityQuads * 12);
    this.colors = new Float32Array(this.capacityQuads * 12);
    this.uvs = new Float32Array(this.capacityQuads * 8);
    this.aAO = new Float32Array(this.capacityQuads * 4);
    this.aMatKind = new Float32Array(this.capacityQuads * 4);
    this.aMetal = new Float32Array(this.capacityQuads * 4);
    this.aCavity = new Float32Array(this.capacityQuads * 4);
    this.aSurfaceRole = new Float32Array(this.capacityQuads * 4);
    this.indices = new Uint32Array(this.capacityQuads * 6);
  }

  reset() {
    this.quadCount = 0;
  }

  _ensureCapacity(nextQuads) {
    if (nextQuads <= this.capacityQuads) return;
    let nextCap = this.capacityQuads * 2;
    while (nextCap < nextQuads) nextCap *= 2;

    const grow = (Type, src, mult) => {
      const dst = new Type(nextCap * mult);
      dst.set(src);
      return dst;
    };

    this.positions = grow(Float32Array, this.positions, 12);
    this.normals = grow(Float32Array, this.normals, 12);
    this.colors = grow(Float32Array, this.colors, 12);
    this.uvs = grow(Float32Array, this.uvs, 8);
    this.aAO = grow(Float32Array, this.aAO, 4);
    this.aMatKind = grow(Float32Array, this.aMatKind, 4);
    this.aMetal = grow(Float32Array, this.aMetal, 4);
    this.aCavity = grow(Float32Array, this.aCavity, 4);
    this.aSurfaceRole = grow(Float32Array, this.aSurfaceRole, 4);
    this.indices = grow(Uint32Array, this.indices, 6);
    this.capacityQuads = nextCap;
  }

  pushQuad(
    x0, y0, z0,
    x1, y1, z1,
    x2, y2, z2,
    x3, y3, z3,
    nx, ny, nz,
    rgbHex,
    bounce,
    ao0, ao1, ao2, ao3,
    uSpan, vSpan,
    matKind = 0.0,
    surfaceRole = ROLE_TURF_MEADOW
  ) {
    const q = this.quadCount;
    if (q + 1 > this.capacityQuads) this._ensureCapacity(q + 1);

    const vBase = q * 4;
    const pOff = q * 12;
    const uvOff = q * 8;
    const iOff = q * 6;

    const pos = this.positions;
    pos[pOff] = x0;     pos[pOff + 1] = y0;  pos[pOff + 2] = z0;
    pos[pOff + 3] = x1; pos[pOff + 4] = y1;  pos[pOff + 5] = z1;
    pos[pOff + 6] = x2; pos[pOff + 7] = y2;  pos[pOff + 8] = z2;
    pos[pOff + 9] = x3; pos[pOff + 10] = y3; pos[pOff + 11] = z3;

    const nrm = this.normals;
    nrm[pOff] = nx;     nrm[pOff + 1] = ny;  nrm[pOff + 2] = nz;
    nrm[pOff + 3] = nx; nrm[pOff + 4] = ny;  nrm[pOff + 5] = nz;
    nrm[pOff + 6] = nx; nrm[pOff + 7] = ny;  nrm[pOff + 8] = nz;
    nrm[pOff + 9] = nx; nrm[pOff + 10] = ny; nrm[pOff + 11] = nz;

    const rLin = SRGB_TO_LINEAR_LUT[(rgbHex >>> 16) & 0xff] * bounce[0];
    const gLin = SRGB_TO_LINEAR_LUT[(rgbHex >>> 8) & 0xff] * bounce[1];
    const bLin = SRGB_TO_LINEAR_LUT[rgbHex & 0xff] * bounce[2];

    const col = this.colors;
    col[pOff] = rLin * ao0;     col[pOff + 1] = gLin * ao0;  col[pOff + 2] = bLin * ao0;
    col[pOff + 3] = rLin * ao1; col[pOff + 4] = gLin * ao1;  col[pOff + 5] = bLin * ao1;
    col[pOff + 6] = rLin * ao2; col[pOff + 7] = gLin * ao2;  col[pOff + 8] = bLin * ao2;
    col[pOff + 9] = rLin * ao3; col[pOff + 10] = gLin * ao3; col[pOff + 11] = bLin * ao3;

    this.aAO[vBase] = ao0;
    this.aAO[vBase + 1] = ao1;
    this.aAO[vBase + 2] = ao2;
    this.aAO[vBase + 3] = ao3;

    const metalVal = matKind >= 0.5 ? 1.0 : 0.0;
    this.aMatKind[vBase] = matKind;
    this.aMatKind[vBase + 1] = matKind;
    this.aMatKind[vBase + 2] = matKind;
    this.aMatKind[vBase + 3] = matKind;
    this.aMetal[vBase] = metalVal;
    this.aMetal[vBase + 1] = metalVal;
    this.aMetal[vBase + 2] = metalVal;
    this.aMetal[vBase + 3] = metalVal;

    this.aCavity[vBase] = clamp((1.0 - ao0) / 0.66, 0.0, 1.0);
    this.aCavity[vBase + 1] = clamp((1.0 - ao1) / 0.66, 0.0, 1.0);
    this.aCavity[vBase + 2] = clamp((1.0 - ao2) / 0.66, 0.0, 1.0);
    this.aCavity[vBase + 3] = clamp((1.0 - ao3) / 0.66, 0.0, 1.0);

    this.aSurfaceRole[vBase] = surfaceRole;
    this.aSurfaceRole[vBase + 1] = surfaceRole;
    this.aSurfaceRole[vBase + 2] = surfaceRole;
    this.aSurfaceRole[vBase + 3] = surfaceRole;

    const uvs = this.uvs;
    uvs[uvOff] = 0;         uvs[uvOff + 1] = 0;
    uvs[uvOff + 2] = uSpan; uvs[uvOff + 3] = 0;
    uvs[uvOff + 4] = uSpan; uvs[uvOff + 5] = vSpan;
    uvs[uvOff + 6] = 0;     uvs[uvOff + 7] = vSpan;

    const idx = this.indices;
    if (ao0 + ao2 < ao1 + ao3) {
      idx[iOff] = vBase;
      idx[iOff + 1] = vBase + 1;
      idx[iOff + 2] = vBase + 3;
      idx[iOff + 3] = vBase + 1;
      idx[iOff + 4] = vBase + 2;
      idx[iOff + 5] = vBase + 3;
    } else {
      idx[iOff] = vBase;
      idx[iOff + 1] = vBase + 1;
      idx[iOff + 2] = vBase + 2;
      idx[iOff + 3] = vBase;
      idx[iOff + 4] = vBase + 2;
      idx[iOff + 5] = vBase + 3;
    }

    this.quadCount = q + 1;
  }

  emitTopQuad(x0, z0, x1, z1, y, hex, ao0, ao1, ao2, ao3, role = ROLE_TURF_MEADOW, matKind = 0.0) {
    this.pushQuad(
      x0, y, z0,
      x0, y, z1,
      x1, y, z1,
      x1, y, z0,
      0, 1, 0,
      hex, FACE_BOUNCE.PY,
      ao0, ao1, ao2, ao3,
      z1 - z0, x1 - x0,
      matKind, role
    );
  }

  emitBottomQuad(x0, z0, x1, z1, y, hex, ao = 0.55, role = ROLE_ROCK_STONE, matKind = 0.0) {
    this.pushQuad(
      x0, y, z0,
      x1, y, z0,
      x1, y, z1,
      x0, y, z1,
      0, -1, 0,
      hex, FACE_BOUNCE.NY,
      ao, ao, ao, ao,
      x1 - x0, z1 - z0,
      matKind, role
    );
  }

  emitWallNX(x, z0, z1, yBot, yTop, hex, aoBot = 0.48, aoTop = 0.92, role = ROLE_ROCK_STONE, matKind = 0.0) {
    if (yTop <= yBot) return;
    this.pushQuad(
      x, yBot, z0,
      x, yBot, z1,
      x, yTop, z1,
      x, yTop, z0,
      -1, 0, 0,
      hex, FACE_BOUNCE.NX,
      aoBot, aoBot, aoTop, aoTop,
      z1 - z0, yTop - yBot,
      matKind, role
    );
  }

  emitWallPX(x, z0, z1, yBot, yTop, hex, aoBot = 0.48, aoTop = 0.92, role = ROLE_ROCK_STONE, matKind = 0.0) {
    if (yTop <= yBot) return;
    this.pushQuad(
      x, yBot, z1,
      x, yBot, z0,
      x, yTop, z0,
      x, yTop, z1,
      1, 0, 0,
      hex, FACE_BOUNCE.PX,
      aoBot, aoBot, aoTop, aoTop,
      z1 - z0, yTop - yBot,
      matKind, role
    );
  }

  emitWallNZ(x0, x1, z, yBot, yTop, hex, aoBot = 0.48, aoTop = 0.92, role = ROLE_ROCK_STONE, matKind = 0.0) {
    if (yTop <= yBot) return;
    this.pushQuad(
      x1, yBot, z,
      x0, yBot, z,
      x0, yTop, z,
      x1, yTop, z,
      0, 0, -1,
      hex, FACE_BOUNCE.NZ,
      aoBot, aoBot, aoTop, aoTop,
      x1 - x0, yTop - yBot,
      matKind, role
    );
  }

  emitWallPZ(x0, x1, z, yBot, yTop, hex, aoBot = 0.48, aoTop = 0.92, role = ROLE_ROCK_STONE, matKind = 0.0) {
    if (yTop <= yBot) return;
    this.pushQuad(
      x0, yBot, z,
      x1, yBot, z,
      x1, yTop, z,
      x0, yTop, z,
      0, 0, 1,
      hex, FACE_BOUNCE.PZ,
      aoBot, aoBot, aoTop, aoTop,
      x1 - x0, yTop - yBot,
      matKind, role
    );
  }

  emitVoxelBox(
    x0, y0, z0,
    x1, y1, z1,
    topHex, wallHex,
    aoBot = 0.54, aoTop = 0.96,
    role = ROLE_STRUCTURE_ROOF,
    matKind = 0.0,
    emitBottom = false
  ) {
    if (x1 <= x0 || y1 <= y0 || z1 <= z0) return;
    this.emitTopQuad(x0, z0, x1, z1, y1, topHex, aoTop, aoTop, aoTop, aoTop, role, matKind);
    if (emitBottom) {
      this.emitBottomQuad(x0, z0, x1, z1, y0, wallHex, aoBot, role, matKind);
    }
    this.emitWallNX(x0, z0, z1, y0, y1, wallHex, aoBot, aoTop, role, matKind);
    this.emitWallPX(x1, z0, z1, y0, y1, wallHex, aoBot, aoTop, role, matKind);
    this.emitWallNZ(x0, x1, z0, y0, y1, wallHex, aoBot, aoTop, role, matKind);
    this.emitWallPZ(x0, x1, z1, y0, y1, wallHex, aoBot, aoTop, role, matKind);
  }

  snapshotCompactPayload() {
    const q = this.quadCount;
    const vCount = q * 4;
    const iCount = q * 6;
    const triSwap = new Uint8Array(q);
    for (let k = 0; k < q; k++) {
      const iOff = k * 6;
      triSwap[k] = this.indices[iOff + 2] === k * 4 + 3 ? 1 : 0;
    }
    return {
      quadCount: q,
      triangleCount: q * 2,
      positions: this.positions.slice(0, vCount * 3),
      normals: this.normals.slice(0, vCount * 3),
      colors: this.colors.slice(0, vCount * 3),
      uvs: this.uvs.slice(0, vCount * 2),
      aAO: this.aAO.slice(0, vCount),
      aMatKind: this.aMatKind.slice(0, vCount),
      aCavity: this.aCavity.slice(0, vCount),
      aSurfaceRole: this.aSurfaceRole.slice(0, vCount),
      triSwap,
      indicesCount: iCount,
    };
  }

  toBufferGeometry(boundingRadius = HORIZON_HALF_EXTENT_M * 1.48) {
    const geom = new THREE.BufferGeometry();
    const vCount = this.quadCount * 4;
    const iCount = this.quadCount * 6;

    geom.setAttribute('position', new THREE.BufferAttribute(this.positions.slice(0, vCount * 3), 3));
    geom.setAttribute('normal', new THREE.BufferAttribute(this.normals.slice(0, vCount * 3), 3));
    geom.setAttribute('color', new THREE.BufferAttribute(this.colors.slice(0, vCount * 3), 3));
    geom.setAttribute('uv', new THREE.BufferAttribute(this.uvs.slice(0, vCount * 2), 2));
    geom.setAttribute('aAO', new THREE.BufferAttribute(this.aAO.slice(0, vCount), 1));
    geom.setAttribute('aMatKind', new THREE.BufferAttribute(this.aMatKind.slice(0, vCount), 1));
    geom.setAttribute('aMetal', new THREE.BufferAttribute(this.aMetal.slice(0, vCount), 1));
    geom.setAttribute('aCavity', new THREE.BufferAttribute(this.aCavity.slice(0, vCount), 1));
    geom.setAttribute('aSurfaceRole', new THREE.BufferAttribute(this.aSurfaceRole.slice(0, vCount), 1));

    if (vCount <= 65535) {
      const idx16 = new Uint16Array(iCount);
      const src = this.indices;
      for (let i = 0; i < iCount; i++) idx16[i] = src[i];
      geom.setIndex(new THREE.BufferAttribute(idx16, 1));
    } else {
      geom.setIndex(new THREE.BufferAttribute(this.indices.slice(0, iCount), 1));
    }

    geom.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 12, 0), boundingRadius);
    return geom;
  }
}

class SteppedWaterQuadBuffer {
  constructor(initialQuads = 128) {
    this.quadCount = 0;
    this.capacityQuads = Math.max(8, initialQuads);
    this.positions = new Float32Array(this.capacityQuads * 12);
    this.normals = new Float32Array(this.capacityQuads * 12);
    this.uvs = new Float32Array(this.capacityQuads * 8);
    this.aWaterDepth = new Float32Array(this.capacityQuads * 4);
  }

  reset() {
    this.quadCount = 0;
  }

  _ensure(nextQuads) {
    if (nextQuads <= this.capacityQuads) return;
    let nextCap = this.capacityQuads * 2;
    while (nextCap < nextQuads) nextCap *= 2;
    const grow = (src, mult) => {
      const dst = new Float32Array(nextCap * mult);
      dst.set(src);
      return dst;
    };
    this.positions = grow(this.positions, 12);
    this.normals = grow(this.normals, 12);
    this.uvs = grow(this.uvs, 8);
    this.aWaterDepth = grow(this.aWaterDepth, 4);
    this.capacityQuads = nextCap;
  }

  pushWaterQuad(x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3, nx, ny, nz, uSpan, vSpan, depthM = 1.6) {
    const q = this.quadCount;
    if (q + 1 > this.capacityQuads) this._ensure(q + 1);
    const pOff = q * 12;
    const uvOff = q * 8;
    const vBase = q * 4;
    const pos = this.positions;
    pos[pOff] = x0;     pos[pOff + 1] = y0;  pos[pOff + 2] = z0;
    pos[pOff + 3] = x1; pos[pOff + 4] = y1;  pos[pOff + 5] = z1;
    pos[pOff + 6] = x2; pos[pOff + 7] = y2;  pos[pOff + 8] = z2;
    pos[pOff + 9] = x3; pos[pOff + 10] = y3; pos[pOff + 11] = z3;

    const nrm = this.normals;
    nrm[pOff] = nx;     nrm[pOff + 1] = ny;  nrm[pOff + 2] = nz;
    nrm[pOff + 3] = nx; nrm[pOff + 4] = ny;  nrm[pOff + 5] = nz;
    nrm[pOff + 6] = nx; nrm[pOff + 7] = ny;  nrm[pOff + 8] = nz;
    nrm[pOff + 9] = nx; nrm[pOff + 10] = ny; nrm[pOff + 11] = nz;

    const uvs = this.uvs;
    uvs[uvOff] = 0;         uvs[uvOff + 1] = 0;
    uvs[uvOff + 2] = uSpan; uvs[uvOff + 3] = 0;
    uvs[uvOff + 4] = uSpan; uvs[uvOff + 5] = vSpan;
    uvs[uvOff + 6] = 0;     uvs[uvOff + 7] = vSpan;

    const wd = this.aWaterDepth;
    wd[vBase] = depthM;
    wd[vBase + 1] = depthM;
    wd[vBase + 2] = depthM;
    wd[vBase + 3] = depthM;

    this.quadCount = q + 1;
  }

  snapshotCompactPayload() {
    if (this.quadCount === 0) return null;
    const vCount = this.quadCount * 4;
    return {
      quadCount: this.quadCount,
      triangleCount: this.quadCount * 2,
      positions: this.positions.slice(0, vCount * 3),
      normals: this.normals.slice(0, vCount * 3),
      uvs: this.uvs.slice(0, vCount * 2),
      aWaterDepth: this.aWaterDepth.slice(0, vCount),
    };
  }
}

/* ============================================================================
 * Custom Distant Horizons Voxel PBR Material (Micro-Block Grain + Cliff Strata
 * + Painterly Foliage Hue Preservation + Active Volcanic Magma Glow)
 * ========================================================================== */

export function createHorizonTerrainPBRMaterial(overrides = {}) {
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.84,
    metalness: 0.04,
    flatShading: false,
    fog: true,
    ...overrides,
  });

  const seasonUniforms = {
    uSeasonWeights: { value: new THREE.Vector4(0.0, 0.0, 1.0, 0.0) },
    uSnowAccumulation: { value: 0.0 },
    uSnowlineY: { value: 38.0 },
    uWetness: { value: 0.0 },
    uFogOverrideColor: { value: new THREE.Color(0xc8d6e5) },
    uFogOverrideMix: { value: 0.0 },
  };
  material.userData.seasonUniforms = seasonUniforms;

  material.customProgramCacheKey = () => 'cinder-crown-dh-voxel-lod-pbr-v15';
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, seasonUniforms);
    material.userData.compiledShader = shader;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float aAO;
attribute float aMatKind;
attribute float aCavity;
attribute float aSurfaceRole;
varying float vHzAO;
varying float vHzMatKind;
varying float vHzSurfaceRole;
varying vec3 vHzWorldPos;
varying vec3 vHzWorldNormal;`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
vec4 hzWorld = vec4( transformed, 1.0 );
vec3 hzNorm = objectNormal;
#ifdef USE_INSTANCING
  hzWorld = instanceMatrix * hzWorld;
  hzNorm = mat3( instanceMatrix ) * hzNorm;
#endif
vHzWorldPos = ( modelMatrix * hzWorld ).xyz;
vHzWorldNormal = normalize( mat3( modelMatrix ) * hzNorm );
float attrAO = ( aAO > 0.001 ) ? aAO : clamp( 1.0 - aCavity, 0.0, 1.0 );
vHzAO = clamp( attrAO, 0.25, 1.0 );
vHzMatKind = aMatKind;
vHzSurfaceRole = aSurfaceRole;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform vec4 uSeasonWeights;
uniform float uSnowAccumulation;
uniform float uSnowlineY;
uniform float uWetness;
uniform vec3 uFogOverrideColor;
uniform float uFogOverrideMix;
varying float vHzAO;
varying float vHzMatKind;
varying float vHzSurfaceRole;
varying vec3 vHzWorldPos;
varying vec3 vHzWorldNormal;

float hzHash21( vec2 p ) {
  vec3 p3 = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) );
  p3 += dot( p3, p3.yzx + 33.33 );
  return fract( ( p3.x + p3.y ) * p3.z );
}

float hzNoise2( vec2 p ) {
  vec2 i = floor( p );
  vec2 f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix(
    mix( hzHash21( i ), hzHash21( i + vec2( 1.0, 0.0 ) ), f.x ),
    mix( hzHash21( i + vec2( 0.0, 1.0 ) ), hzHash21( i + vec2( 1.0, 1.0 ) ), f.x ),
    f.y
  );
}`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float hzCamDist = length( cameraPosition - vHzWorldPos );
float hzDetailFade = 1.0 - smoothstep( 80.0, 420.0, hzCamDist );
float patchMacro = hzNoise2( vHzWorldPos.xz * 0.045 );
float isVerticalWall = 1.0 - smoothstep( 0.25, 0.75, abs( vHzWorldNormal.y ) );
float isRockRole = 1.0 - smoothstep( 0.22, 0.78, abs( vHzSurfaceRole - 0.0 ) );
float isVolcanicEmber = 1.0 - smoothstep( 0.25, 0.75, abs( vHzSurfaceRole - 5.0 ) );

// Crisp Voxel Block Micro-Texture so greedily merged faces retain tactile voxel block grain
if ( hzDetailFade > 0.01 && isVolcanicEmber < 0.5 ) {
  vec2 voxCell = floor( vHzWorldPos.xz * 1.0 );
  float blockVar = ( hzHash21( voxCell ) - 0.5 ) * 0.075 * hzDetailFade;
  diffuseColor.rgb *= clamp( 1.0 + blockVar, 0.90, 1.10 );
}

// Stratified Granite, Basalt & Sandstone Voxel Bedding Courses on Vertical Cliff Faces
if ( isVerticalWall > 0.5 && isRockRole > 0.4 ) {
  float strataCourse = floor( vHzWorldPos.y * 0.85 + ( patchMacro - 0.5 ) * 1.4 );
  float strataHash = hzHash21( vec2( strataCourse, floor( ( vHzWorldPos.x + vHzWorldPos.z ) * 0.22 ) ) );
  vec3 basaltDark = diffuseColor.rgb * vec3( 0.78, 0.78, 0.82 );
  vec3 graniteWarm = diffuseColor.rgb * vec3( 1.11, 1.07, 1.01 );
  diffuseColor.rgb = mix( basaltDark, graniteWarm, strataHash );
}

// Four-Season Turf & Diverse Tree Canopy Remapping (preserves per-tree oil-painting hue variation!)
float isTurf = ( 1.0 - smoothstep( 0.22, 0.78, abs( vHzSurfaceRole - 1.0 ) ) ) * ( 1.0 - isVerticalWall * isRockRole );
float isPine = 1.0 - smoothstep( 0.25, 0.75, abs( vHzSurfaceRole - 2.0 ) );
float isOak  = 1.0 - smoothstep( 0.25, 0.75, abs( vHzSurfaceRole - 3.0 ) );

if ( isTurf > 0.01 ) {
  float lum = dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) );
  float valleyLushT = 1.0 - smoothstep( 4.2, 11.5, vHzWorldPos.y );
  float subAlpineT = smoothstep( 15.0, 27.5, vHzWorldPos.y + ( patchMacro - 0.5 ) * 2.8 );
  vec3 springTurf = mix(
    vec3( 0.125, 0.325, 0.080 ),
    vec3( 0.195, 0.275, 0.155 ),
    subAlpineT
  ) * ( 0.78 + lum * 1.32 + valleyLushT * 0.06 );
  vec3 summerTurf = mix(
    vec3( 0.092, 0.268, 0.060 ),
    vec3( 0.150, 0.235, 0.125 ),
    subAlpineT
  ) * ( 0.80 + lum * 1.36 + valleyLushT * 0.05 );
  vec3 autumnTurf = mix(
    diffuseColor.rgb,
    vec3( 0.265, 0.232, 0.132 ) * ( 0.82 + lum * 1.26 ),
    subAlpineT * 0.62
  );
  vec3 winterTurf = mix(
    vec3( 0.175, 0.210, 0.168 ),
    vec3( 0.255, 0.285, 0.278 ),
    subAlpineT
  ) * ( 0.80 + lum * 1.24 );
  vec3 targetTurf =
    springTurf * uSeasonWeights.x +
    summerTurf * uSeasonWeights.y +
    autumnTurf * uSeasonWeights.z +
    winterTurf * uSeasonWeights.w;
  diffuseColor.rgb = mix( diffuseColor.rgb, targetTurf, 0.84 * isTurf );
}

if ( isOak > 0.01 ) {
  float lum = dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) );
  vec3 blossomTint = mix( vec3( 0.18, 0.43, 0.09 ), vec3( 0.68, 0.46, 0.52 ), smoothstep( 0.62, 0.92, patchMacro ) * 0.45 );
  vec3 springOak = mix( blossomTint * ( 0.72 + lum * 1.24 ), diffuseColor.rgb * vec3( 0.88, 1.18, 0.86 ), 0.32 );
  vec3 summerOak = mix( vec3( 0.095, 0.305, 0.065 ) * ( 0.75 + lum * 1.35 ), diffuseColor.rgb * vec3( 0.74, 1.16, 0.76 ), 0.34 );
  vec3 winterOak = mix( vec3( 0.22, 0.20, 0.18 ) * ( 0.74 + lum * 1.12 ), diffuseColor.rgb * 0.68, 0.26 );
  vec3 targetOak =
    springOak * uSeasonWeights.x +
    summerOak * uSeasonWeights.y +
    diffuseColor.rgb * uSeasonWeights.z +
    winterOak * uSeasonWeights.w;
  diffuseColor.rgb = mix( diffuseColor.rgb, targetOak, 0.86 * isOak );
}

if ( isPine > 0.01 ) {
  vec3 springPine = diffuseColor.rgb * vec3( 1.05, 1.18, 0.96 );
  vec3 winterPine = mix( diffuseColor.rgb, vec3( 0.18, 0.25, 0.24 ), 0.34 );
  vec3 targetPine =
    springPine * uSeasonWeights.x +
    diffuseColor.rgb * ( uSeasonWeights.y + uSeasonWeights.z ) +
    winterPine * uSeasonWeights.w;
  diffuseColor.rgb = mix( diffuseColor.rgb, targetPine, isPine );
}

// Altitude-Driven Snow Blanket on Horizontal Voxel Tops (masked off active volcanic magma/ember!)
float hzSnowCover = 0.0;
if ( uSnowAccumulation > 0.005 && isVolcanicEmber < 0.35 ) {
  float windDrift = ( patchMacro - 0.5 ) * 6.0;
  float altBand = smoothstep( uSnowlineY - 4.5, uSnowlineY + 5.5, vHzWorldPos.y + windDrift );
  float upFacing = smoothstep( 0.45, 0.85, vHzWorldNormal.y );
  hzSnowCover = clamp( altBand * upFacing * smoothstep( 0.0, 0.22, uSnowAccumulation ), 0.0, 0.95 );
  if ( vHzWorldPos.y < 2.08 ) {
    hzSnowCover *= smoothstep( 1.85, 2.15, vHzWorldPos.y );
  }
  vec3 crispSnowLinear = vec3( 0.84, 0.89, 0.96 ) * vHzAO;
  diffuseColor.rgb = mix( diffuseColor.rgb, crispSnowLinear, hzSnowCover );
}

if ( uWetness > 0.01 && isVolcanicEmber < 0.35 ) {
  diffuseColor.rgb *= ( 1.0 - uWetness * ( 1.0 - hzSnowCover ) * 0.18 );
}`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
if ( isVolcanicEmber > 0.5 ) {
  totalEmissiveRadiance += diffuseColor.rgb * 1.15;
}`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
float hzMetal = clamp( vHzMatKind, 0.0, 1.0 );
roughnessFactor = clamp( mix( roughnessFactor, 0.28, hzMetal ), 0.18, 0.96 );
if ( uWetness > 0.01 && uSnowAccumulation < 0.65 ) {
  roughnessFactor = mix( roughnessFactor, 0.30, uWetness * 0.58 );
}`
      )
      .replace(
        '#include <fog_fragment>',
        `#ifdef USE_FOG
  vec3 effectiveFogCol = mix( fogColor, uFogOverrideColor, clamp( uFogOverrideMix, 0.0, 1.0 ) );
  #ifdef FOG_EXP2
    float rawExpFog = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
    float farT = smoothstep( 110.0, 420.0, vFogDepth );
    float elevClear = smoothstep( 14.0, 88.0, vHzWorldPos.y ) * 0.22;
    float rayleighCap = clamp( 0.82 - elevClear, 0.54, 0.84 );
    float longRangeHaze = rayleighCap * ( 1.0 - exp( - vFogDepth * 0.0020 ) );
    float fogFactor = mix( rawExpFog, min( rawExpFog, 0.30 + longRangeHaze * 0.62 ), farT );
    fogFactor = clamp( fogFactor, 0.0, rayleighCap );
  #else
    float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
  #endif
  gl_FragColor.rgb = mix( gl_FragColor.rgb, effectiveFogCol, fogFactor );
#endif`
      );
  };

  return material;
}

/* ============================================================================
 * Pure Orthogonal Stacked Voxel Landmark Templates (Zero Curved Normals)
 * ========================================================================== */

let _sharedHorizonTemplates = null;

function buildFastStackedVoxelTemplate(boxes, scale = 1.0, defaultRole = ROLE_STRUCTURE_ROOF) {
  const buf = new HorizonQuadBuffer(boxes.length * 6);
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    const x0 = b[0] * scale;
    const y0 = b[1] * scale;
    const z0 = b[2] * scale;
    const x1 = b[3] * scale;
    const y1 = b[4] * scale;
    const z1 = b[5] * scale;
    const hex = b[6];
    const aoBot = b[7] ?? 0.68;
    const aoTop = b[8] ?? 0.98;
    const role = b[9] ?? defaultRole;
    const matKind = b[10] ?? 0.0;
    buf.emitVoxelBox(x0, y0, z0, x1, y1, z1, hex, hex, aoBot, aoTop, role, matKind, true);
  }
  return buf.toBufferGeometry(96.0);
}

function getOrBuildHorizonInstancedTemplates() {
  if (_sharedHorizonTemplates) return _sharedHorizonTemplates;

  // 1. Stepped Voxel Alpine Spruce Template (100% orthogonal voxel blocks)
  const pineGeom = buildFastStackedVoxelTemplate([
    [-0.45, -0.6, -0.45, 0.45, 2.2, 0.45, 0x3f2817, 0.55, 0.82, ROLE_STRUCTURE_ROOF],
    [-2.0, 1.6, -2.0, 2.0, 3.3, 2.0, 0x22502c, 0.54, 0.90, ROLE_PINE_CANOPY],
    [-1.5, 3.3, -1.5, 1.5, 5.0, 1.5, 0x2f6833, 0.62, 0.95, ROLE_PINE_CANOPY],
    [-0.9, 5.0, -0.9, 0.9, 6.8, 0.9, 0x43823c, 0.72, 0.99, ROLE_PINE_CANOPY],
  ]);

  // 2. Stepped Voxel Broadleaf Oak Template (100% orthogonal voxel blocks)
  const oakGeom = buildFastStackedVoxelTemplate([
    [-0.55, -0.6, -0.55, 0.55, 2.6, 0.55, 0x4a301c, 0.55, 0.82, ROLE_STRUCTURE_ROOF],
    [-2.3, 2.3, -2.1, 2.3, 4.2, 2.1, 0x738036, 0.54, 0.92, ROLE_OAK_CANOPY],
    [-1.8, 3.2, -2.4, 2.1, 4.9, 1.7, 0x918434, 0.64, 0.96, ROLE_OAK_CANOPY],
    [-1.3, 4.9, -1.3, 1.3, 6.1, 1.3, 0xb58632, 0.76, 1.00, ROLE_OAK_CANOPY],
  ]);

  // 3. Alpine Frontier Beacon Watchtower
  const towerGeom = buildFastStackedVoxelTemplate([
    [-3.1, -3.5, -3.1, 3.1, 0.2, 3.1, 0x5c554c, 0.56, 0.84, ROLE_ROCK_STONE],
    [-2.6, 0.2, -2.6, 2.6, 2.6, 2.6, 0x665e54, 0.64, 0.90, ROLE_ROCK_STONE],
    [-1.9, 2.6, -1.9, 1.9, 11.2, 1.9, 0x7a7166, 0.72, 0.95, ROLE_ROCK_STONE],
    [-2.5, 11.2, -2.5, 2.5, 12.6, 2.5, 0x4a3220, 0.76, 0.96, ROLE_STRUCTURE_ROOF],
    [-2.7, 14.0, -2.7, 2.7, 15.1, 2.7, 0x684c36, 0.82, 0.98, ROLE_STRUCTURE_ROOF],
    [-1.4, 15.1, -1.4, 1.4, 16.2, 1.4, 0x7a5b43, 0.88, 1.00, ROLE_STRUCTURE_ROOF],
  ]);

  // 4. Distant Cardinal Royal Citadel Voxel Silhouette
  const royalCitadelGeom = buildFastStackedVoxelTemplate([
    [-18.0, -6.0, -14.0, 18.0, 12.0, 14.0, 0x6f7480, 0.60, 0.88, ROLE_ROCK_STONE],
    [-21.0, -6.0, -16.0, -14.0, 18.0, -9.0, 0x7d8391, 0.66, 0.92, ROLE_ROCK_STONE],
    [14.0, -6.0, -16.0, 21.0, 18.0, -9.0, 0x7d8391, 0.66, 0.92, ROLE_ROCK_STONE],
    [-21.0, -6.0, 9.0, -14.0, 18.0, 16.0, 0x7d8391, 0.66, 0.92, ROLE_ROCK_STONE],
    [14.0, -6.0, 9.0, 21.0, 18.0, 16.0, 0x7d8391, 0.66, 0.92, ROLE_ROCK_STONE],
    [-11.0, 12.0, -9.0, 11.0, 26.0, 9.0, 0x8d93a1, 0.72, 0.94, ROLE_ROCK_STONE],
    [-5.5, 26.0, -5.5, 5.5, 44.0, 5.5, 0xb2b7c4, 0.80, 0.97, ROLE_ROCK_STONE],
    [-3.8, 44.0, -3.8, 3.8, 52.5, 3.8, 0x4a5560, 0.86, 0.99, ROLE_STRUCTURE_ROOF],
    [-2.4, 52.5, -2.4, 2.4, 57.5, 2.4, 0x4d6961, 0.90, 0.99, ROLE_STRUCTURE_ROOF],
    [-1.4, 57.5, -1.4, 1.4, 65.0, 1.4, 0xc9a84e, 0.94, 1.00, ROLE_STRUCTURE_ROOF, 1.0],
  ]);

  // 5. Aincrad Sky-Piercing Labyrinth Voxel Colossus
  const aincradColossusGeom = buildFastStackedVoxelTemplate([
    [-12.0, -12.0, -12.0, 12.0, 4.0, 12.0, 0x2c303a, 0.56, 0.80, ROLE_ROCK_STONE],
    [-24.0, 4.0, -24.0, 24.0, 20.0, 24.0, 0x3d4454, 0.62, 0.88, ROLE_ROCK_STONE],
    [-32.0, 20.0, -32.0, 32.0, 36.0, 32.0, 0x4b5466, 0.68, 0.91, ROLE_ROCK_STONE],
    [-26.0, 36.0, -26.0, 26.0, 62.0, 26.0, 0x586278, 0.72, 0.94, ROLE_ROCK_STONE],
    [-19.0, 62.0, -19.0, 19.0, 92.0, 19.0, 0x68748c, 0.78, 0.96, ROLE_ROCK_STONE],
    [-12.0, 92.0, -12.0, 12.0, 124.0, 12.0, 0x7c89a3, 0.84, 0.98, ROLE_ROCK_STONE],
    [-6.0, 124.0, -6.0, 6.0, 148.0, 6.0, 0x9aa8c2, 0.90, 1.00, ROLE_STRUCTURE_ROOF, 1.0],
    [-2.0, 148.0, -2.0, 2.0, 166.0, 2.0, 0xd8e3f2, 0.96, 1.00, ROLE_STRUCTURE_ROOF, 1.0],
  ]);

  _sharedHorizonTemplates = {
    pineGeom,
    oakGeom,
    towerGeom,
    royalCitadelGeom,
    aincradColossusGeom,
  };
  return _sharedHorizonTemplates;
}

/* ============================================================================
 * 1. FarHorizonTerrainSkirt3D — Distant Horizons Style 4-Ring Stepped Voxel
 *    Column LOD Chunk Renderer V2 (LOD1..LOD4, 9 Landforms, 4-Tier Roads,
 *    7-Species Clustered Forest Sea & Hostile Dark Fortress Skylines)
 * ========================================================================== */

export class FarHorizonTerrainSkirt3D {
  constructor(rawOptions = {}) {
    const directMacro = (rawOptions && typeof rawOptions.sampleMacro === 'function') ? rawOptions : null;
    const options = directMacro ? { macroWorld: directMacro } : (rawOptions || {});
    this.scene = options.scene || null;
    this.macroWorld = options.macroWorld || options.macroGraph || null;
    this.macroGraph = this.macroWorld;
    this.wonderWorld = options.wonderWorld ?? null;
    this.seed = this.macroWorld?.seed || String(options.seed || 'CINDER-7042-GORGE');
    this.seedInt = this.macroWorld?.seedHashInt || 2166136261;
    this.horizonRng = new SeededRNG(`${this.seed}::dh_voxel_lod_v15`);
    this.mountainNoise = new SimplexNoise2D(this.horizonRng.fork('mountain_ranges'));
    this.ridgeNoise = new SimplexNoise2D(this.horizonRng.fork('alpine_ridges'));
    this.forestStandNoise = new SimplexNoise2D(this.horizonRng.fork('forest_stand_clusters'));
    this.roadMeanderNoise = new SimplexNoise2D(this.horizonRng.fork('four_tier_road_meander'));

    this.horizonMaterial = options.horizonMaterial || createHorizonTerrainPBRMaterial();
    if (!this.horizonMaterial.userData?.seasonUniforms) {
      this.horizonMaterial.userData = this.horizonMaterial.userData || {};
      this.horizonMaterial.userData.seasonUniforms = {
        uSeasonWeights: { value: new THREE.Vector4(0, 0, 1, 0) },
        uSnowAccumulation: { value: 0.0 },
        uSnowlineY: { value: 38.0 },
        uWetness: { value: 0.0 },
        uFogOverrideColor: { value: new THREE.Color(0xc8d6e5) },
        uFogOverrideMix: { value: 0.0 },
      };
    }

    this.beaconEmissiveMaterial =
      options.materials?.emissiveMaterial || createVoxelEmissiveMaterial();
    this.waterMaterial =
      options.waterMaterial ||
      createWaterfallAndRiverMaterial({
        deepColor: '#0b2438',
        midColor: '#16455c',
        shallowColor: '#357b7d',
        shallowJadeColor: '#2f6d6c',
        foamColor: '#dce9f0',
        skyColor: '#9ac5eb',
        fogColor: '#324756',
        flowDir: { x: 0.05, y: 1.0 },
        flowSpeed: 1.15,
        opacity: 0.84,
      });

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'FarHorizonTerrainSkirt3D';
    if (this.scene && typeof this.scene.add === 'function') {
      this.scene.add(this.rootGroup);
    }

    // Distant Horizons Runtime Config (real-time adjustable via setDistantHorizonsConfig)
    const initCfg = options.distantHorizonsConfig || options.distantHorizons || {};
    this._dhConfig = {
      enabled: initCfg.enabled !== undefined ? Boolean(initCfg.enabled) : DISTANT_HORIZONS_DEFAULT_CONFIG.enabled,
      renderDistanceChunks: clamp(
        Math.round(Number(initCfg.renderDistanceChunks ?? options.renderDistanceChunks ?? DISTANT_HORIZONS_DEFAULT_CONFIG.renderDistanceChunks)),
        12,
        64
      ),
      lodQuality: normalizeLodQuality(initCfg.lodQuality ?? options.lodQuality ?? DISTANT_HORIZONS_DEFAULT_CONFIG.lodQuality),
      showDistantTreesAndCities:
        initCfg.showDistantTreesAndCities !== undefined
          ? Boolean(initCfg.showDistantTreesAndCities)
          : DISTANT_HORIZONS_DEFAULT_CONFIG.showDistantTreesAndCities,
    };

    this._seasonState = {
      seasonId: normalizeSeasonId(options.initialSeason || 'autumn'),
      snowAccumulation: 0.0,
      effectiveSnow: 0.0,
      snowlineY: 38.0,
      snowBucket: 0,
      wetness: 0.0,
      hasFogOverride: false,
      fogHex: 0xc8d6e5,
    };

    const initX = Number(options.initialFocus?.x ?? 0);
    const initZ = Number(options.initialFocus?.z ?? 0);
    this.reanchorThresholdM = Math.max(16, Number(options.reanchorThresholdM ?? HORIZON_REANCHOR_THRESHOLD_M));
    this.anchorSnapM = HORIZON_ANCHOR_SNAP_M;
    this.anchorX = Math.round(initX / HORIZON_ANCHOR_SNAP_M) * HORIZON_ANCHOR_SNAP_M;
    this.anchorZ = Math.round(initZ / HORIZON_ANCHOR_SNAP_M) * HORIZON_ANCHOR_SNAP_M;
    this._anchorInitialized = true;
    this._lastFocusX = initX;
    this._lastFocusZ = initZ;
    this._lastNearRenderRadius = clamp(Math.floor(Number(options.renderRadius) || 3), 1, 8);
    this._lastLoadedChunksRef = options.loadedChunks || null;
    this._reanchorCount = 0;
    this._lastReanchorMs = 0;
    this._lastSyncMs = 0;
    this._lastFrameBuildMs = 0;
    this._elapsedSec = 0;

    this._nearWindowChunks = { minCx: -4, maxCx: 3, minCz: -4, maxCz: 3 };
    this._lastPlanSignature = '';
    this._lastLoadedSet = new Set();
    this._loadedChunkBitmap = new Uint8Array(BITMAP_CHUNK_DIM * BITMAP_CHUNK_DIM);
    this._hasFastMacroSurface = Boolean(this.macroGraph && typeof this.macroGraph.sampleMacroSurfaceInto === 'function');

    this._northRiverMouthX = this.macroGraph?._mainRiverNorthX ?? 34;
    this._southRiverMouthX = this.macroGraph?._mainRiverSouthX ?? -255;

    // Chunk Geometry Cache Pool keyed by "(lodLevel, chunkX, chunkZ, qualityMode, season)"
    this._chunkGeometryCache = new Map();
    this._pendingBuildQueue = [];
    this._pendingBuildKeySet = new Set();
    this._activeChunksByRing = [[], [], [], []]; // LOD1..LOD4 active chunk records
    this._ringDirty = [true, true, true, true];
    this._ringNeedsFullRepack = [true, true, true, true];
    this._waterDirty = true;
    this._ringGpuPools = [0, 1, 2, 3].map(() => ({
      capQuads: 0,
      packedChunks: 0,
      packedQuads: 0,
      positions: null,
      normals: null,
      colors: null,
      uvs: null,
      aAO: null,
      aMatKind: null,
      aCavity: null,
      aSurfaceRole: null,
      indices: null,
    }));
    this._waterGpuPool = {
      capQuads: 0,
      positions: null,
      normals: null,
      uvs: null,
      aWaterDepth: null,
      indices: null,
    };

    this._chunkBuildSolidBuf = new HorizonQuadBuffer(1024);
    this._chunkBuildWaterBuf = new SteppedWaterQuadBuffer(256);

    // 4 Batched Opaque LOD Ring Meshes (LOD1..LOD4) + 1 Stepped Voxel Water Mesh
    this.lodRingMeshes = [null, null, null, null];
    for (let i = 0; i < 4; i++) {
      const emptyGeom = new THREE.BufferGeometry();
      emptyGeom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(0), 3));
      emptyGeom.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(0), 3));
      emptyGeom.setAttribute('color', new THREE.BufferAttribute(new Float32Array(0), 3));
      emptyGeom.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(0), 2));
      emptyGeom.setAttribute('aAO', new THREE.BufferAttribute(new Float32Array(0), 1));
      emptyGeom.setAttribute('aMatKind', new THREE.BufferAttribute(new Float32Array(0), 1));
      emptyGeom.setAttribute('aCavity', new THREE.BufferAttribute(new Float32Array(0), 1));
      emptyGeom.setAttribute('aSurfaceRole', new THREE.BufferAttribute(new Float32Array(0), 1));
      emptyGeom.setIndex([]);
      const mesh = new THREE.Mesh(emptyGeom, this.horizonMaterial);
      mesh.name = i === 0 ? 'horizon_near_skirt_solid' : `dh_voxel_lod${i + 1}_solid`;
      mesh.receiveShadow = true;
      mesh.castShadow = false;
      mesh.frustumCulled = false;
      mesh.userData.isHorizonTerrain = true;
      mesh.userData.dhLodLevel = i + 1;
      this.lodRingMeshes[i] = mesh;
      this.rootGroup.add(mesh);
    }

    // Backwards-compatible mesh aliases
    this.nearSkirtMesh = this.lodRingMeshes[0];
    this.outerContinentMesh = this.lodRingMeshes[1];

    const emptyWaterGeom = new THREE.BufferGeometry();
    emptyWaterGeom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(0), 3));
    emptyWaterGeom.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(0), 3));
    emptyWaterGeom.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(0), 2));
    emptyWaterGeom.setAttribute('aWaterDepth', new THREE.BufferAttribute(new Float32Array(0), 1));
    emptyWaterGeom.setIndex([]);
    this.horizonRiverMesh = new THREE.Mesh(emptyWaterGeom, this.waterMaterial);
    this.horizonRiverMesh.name = 'horizon_long_river_and_estuary';
    this.horizonRiverMesh.renderOrder = 1;
    this.horizonRiverMesh.frustumCulled = false;
    this.rootGroup.add(this.horizonRiverMesh);

    // Settlement exclusions, Distant Voxel City Skylines & Hostile Dark Strongholds
    this._settlementExclusions = [];
    this._battlefieldExclusions = [];
    this._dynamicArenaExclusions = [];
    this._dynamicArenaExclSig = '';
    this._loadedSettlementIds = new Set();
    this._loadedSettlementSig = '';
    this._citySkylineRecords = [];
    this._cityRecordById = new Map();
    this._neutralSanctuaryRecords = [];
    this._scenicSkylineRecords = [];
    this._hostileTerritoryZones = [];
    this._territoryInfluenceSources = [];
    this._territoryBounds = { minX: 1e9, maxX: -1e9, minZ: 1e9, maxZ: -1e9 };
    this.horizonLandmarks = [];
    this._watchtowerPlacements = [];
    this._royalCitadelPlacements = [];
    this._aincradPlacements = [];

    // Road Ribbon O(1) 2m raster lookup field (tier + weight packed per byte)
    this._roadRibbonField = new Uint8Array(ROAD_FIELD_DIM * ROAD_FIELD_DIM);
    this._horizonRoadSegments = [];

    // Initialize 9-Landform macro features, outer lattice, macro settlements, 5 hostile dark domains & landmarks
    this._initNineLandformMacroFeatures();
    this._buildOuterMountainAndForestLattice();
    this._ingestNativeMacroWorldPlacements();
    this._initHostileDarkStrongholds(options.hostileStrongholds || this.macroWorld?.hostileStrongholds || null);
    this._initNeutralFactionSanctuaries(options.neutralSanctuaries || null);

    if (Array.isArray(options.settlementExclusions) && options.settlementExclusions.length > 0) {
      this._ingestSettlementsAndSkylines(options.settlementExclusions);
    }
    if (Array.isArray(options.kingdomSettlements) && options.kingdomSettlements.length > 0) {
      this._ingestSettlementsAndSkylines(options.kingdomSettlements);
    }
    this._initDistantScenicArchitectureSkylines(options.scenicArchitecturePlacements || null);
    this._rebuildTerritoryInfluenceSources();
    this._initDistantHorizonLandmarks();
    if (options.loadedSettlementIds) {
      for (const id of options.loadedSettlementIds) {
        this._loadedSettlementIds.add(String(id));
      }
      this._loadedSettlementSig = Array.from(this._loadedSettlementIds).sort().join('|');
    }

    // Build initial 4-tier winding road ribbon field across [-1088m .. +1088m]
    this._rebuildFourTierRoadRibbonField();

    if (options.initialSeason || options.snowAccumulation !== undefined) {
      this.setSeasonAndWeatherVisuals({
        seasonId: options.initialSeason || 'autumn',
        snowAccumulation: options.snowAccumulation ?? 0,
        wetness: options.wetness ?? 0,
        fogColor: options.fogColor ?? null,
      });
    }

    if (options.deferInitialFlush !== true) {
      this.flushImmediateAround(initX, initZ, options.loadedChunks ?? null, this._lastNearRenderRadius);
    }
  }

  /* ==========================================================================
   * Real-Time Distant Horizons Settings & Telemetry API
   * ======================================================================== */

  setDistantHorizonsConfig(config = {}) {
    if (!config || typeof config !== 'object') {
      return this.getDistantHorizonsConfig();
    }

    const nextEnabled =
      config.enabled !== undefined ? Boolean(config.enabled) : this._dhConfig.enabled;
    const nextChunks =
      config.renderDistanceChunks !== undefined
        ? clamp(Math.round(Number(config.renderDistanceChunks) || 48), 12, 64)
        : this._dhConfig.renderDistanceChunks;
    const nextQuality =
      config.lodQuality !== undefined
        ? normalizeLodQuality(config.lodQuality)
        : this._dhConfig.lodQuality;
    const nextShowDecor =
      config.showDistantTreesAndCities !== undefined
        ? Boolean(config.showDistantTreesAndCities)
        : this._dhConfig.showDistantTreesAndCities;

    const changed =
      nextEnabled !== this._dhConfig.enabled ||
      nextChunks !== this._dhConfig.renderDistanceChunks ||
      nextQuality !== this._dhConfig.lodQuality ||
      nextShowDecor !== this._dhConfig.showDistantTreesAndCities;

    this._dhConfig.enabled = nextEnabled;
    this._dhConfig.renderDistanceChunks = nextChunks;
    this._dhConfig.lodQuality = nextQuality;
    this._dhConfig.showDistantTreesAndCities = nextShowDecor;

    this.rootGroup.visible = nextEnabled;

    if (!nextEnabled) {
      this._pendingBuildQueue.length = 0;
      this._pendingBuildKeySet.clear();
      return this.getDistantHorizonsConfig();
    }

    if (changed) {
      this._lastPlanSignature = '';
      if (config.deferQueue === true) {
        this.syncWithChunkWindow(
          this._lastFocusX,
          this._lastFocusZ,
          this._lastLoadedChunksRef,
          this._lastNearRenderRadius,
          true
        );
      } else {
        this.flushImmediateAround(
          this._lastFocusX,
          this._lastFocusZ,
          this._lastLoadedChunksRef,
          this._lastNearRenderRadius
        );
      }
    }

    return this.getDistantHorizonsConfig();
  }

  getDistantHorizonsConfig() {
    return {
      enabled: this._dhConfig.enabled,
      renderDistanceChunks: this._dhConfig.renderDistanceChunks,
      viewDistanceMeters: this._dhConfig.renderDistanceChunks * CHUNK_SIZE_M,
      lodQuality: this._dhConfig.lodQuality,
      showDistantTreesAndCities: this._dhConfig.showDistantTreesAndCities,
    };
  }

  getDistantHorizonsStats() {
    const viewDistanceMeters = this._dhConfig.renderDistanceChunks * CHUNK_SIZE_M;
    const speciesBreakdown = {};
    for (let s = 0; s < TREE_SPECIES_COUNT; s++) {
      speciesBreakdown[DISTANT_HORIZONS_TREE_SPECIES[s]] = 0;
    }

    if (!this._dhConfig.enabled) {
      return {
        enabled: false,
        renderDistanceChunks: this._dhConfig.renderDistanceChunks,
        viewDistanceMeters,
        lodQuality: this._dhConfig.lodQuality,
        showDistantTreesAndCities: this._dhConfig.showDistantTreesAndCities,
        activeLodChunks: 0,
        totalTriangles: 0,
        waterTriangles: 0,
        queuedLodChunks: 0,
        cachedLodChunks: this._chunkGeometryCache.size,
        ringChunks: [0, 0, 0, 0],
        ringTriangles: [0, 0, 0, 0],
        distantTrees: 0,
        treeSpeciesBreakdown: speciesBreakdown,
        minTreeHeightM: 0,
        maxTreeHeightM: 0,
        distantCitySkylines: 0,
        hostileStrongholdSkylines: 0,
        roadRibbonSegments: this._horizonRoadSegments.length,
        lastFrameBuildMs: Number(this._lastFrameBuildMs.toFixed(3)),
      };
    }

    let activeLodChunks = 0;
    let solidTriangles = 0;
    let waterTriangles = 0;
    let distantTrees = 0;
    let distantCityBlocks = 0;
    let minTreeH = Infinity;
    let maxTreeH = 0;
    const spTotals = new Uint32Array(TREE_SPECIES_COUNT);
    const ringChunks = [0, 0, 0, 0];
    const ringTriangles = [0, 0, 0, 0];

    for (let r = 0; r < 4; r++) {
      const list = this._activeChunksByRing[r];
      ringChunks[r] = list.length;
      activeLodChunks += list.length;
      let rTris = 0;
      for (let i = 0; i < list.length; i++) {
        const c = list[i];
        rTris += c.solid.triangleCount;
        if (c.water) waterTriangles += c.water.triangleCount;
        distantTrees += c.treeCount;
        distantCityBlocks += c.cityBlockCount;
        if (c.treeCount > 0) {
          if (c.minTreeHeightM < minTreeH) minTreeH = c.minTreeHeightM;
          if (c.maxTreeHeightM > maxTreeH) maxTreeH = c.maxTreeHeightM;
          if (c.speciesCounts) {
            for (let s = 0; s < TREE_SPECIES_COUNT; s++) {
              spTotals[s] += c.speciesCounts[s];
            }
          }
        }
      }
      ringTriangles[r] = rTris;
      solidTriangles += rTris;
    }

    for (let s = 0; s < TREE_SPECIES_COUNT; s++) {
      speciesBreakdown[DISTANT_HORIZONS_TREE_SPECIES[s]] = spTotals[s];
    }

    return {
      enabled: true,
      renderDistanceChunks: this._dhConfig.renderDistanceChunks,
      viewDistanceMeters,
      lodQuality: this._dhConfig.lodQuality,
      showDistantTreesAndCities: this._dhConfig.showDistantTreesAndCities,
      activeLodChunks,
      totalTriangles: solidTriangles + waterTriangles,
      solidTriangles,
      waterTriangles,
      queuedLodChunks: this._pendingBuildQueue.length,
      cachedLodChunks: this._chunkGeometryCache.size,
      ringChunks,
      ringTriangles,
      distantTrees,
      treeSpeciesBreakdown: speciesBreakdown,
      minTreeHeightM: distantTrees > 0 ? Number(minTreeH.toFixed(2)) : 0,
      maxTreeHeightM: distantTrees > 0 ? Number(maxTreeH.toFixed(2)) : 0,
      distantCitySkylines: this._countVisibleDistantCitySkylines(),
      neutralSanctuarySkylines: this._countVisibleNeutralSanctuaries(),
      hostileStrongholdSkylines: this._countVisibleHostileStrongholds(),
      scenicLandmarkSkylines: this._countVisibleScenicLandmarkSkylines(),
      territoryOutskirtsSources: this._territoryInfluenceSources.length,
      distantCityVoxelBlocks: distantCityBlocks,
      roadRibbonSegments: this._horizonRoadSegments.length,
      lastFrameBuildMs: Number(this._lastFrameBuildMs.toFixed(3)),
    };
  }

  getRaycastMeshes() {
    if (!this._dhConfig.enabled) return [];
    const out = [];
    for (let i = 0; i < 4; i++) {
      const m = this.lodRingMeshes[i];
      if (m && m.visible && m.geometry?.index?.count > 0) {
        out.push(m);
      }
    }
    return out;
  }

  /* ==========================================================================
   * Four-Season & Progressive Snowline Synchronizer
   * ======================================================================== */

  setSeason(seasonId) {
    return this.setSeasonAndWeatherVisuals({ seasonId });
  }

  setSeasonAndWeatherVisuals({
    seasonId = this._seasonState.seasonId,
    snowAccumulation = this._seasonState.snowAccumulation,
    wetness = this._seasonState.wetness,
    fogColor = null,
  } = {}) {
    const normSeason = normalizeSeasonId(seasonId);
    const rawSnow = clamp(Number.isFinite(Number(snowAccumulation)) ? Number(snowAccumulation) : 0.0, 0.0, 1.0);
    const normWetness = clamp(Number.isFinite(Number(wetness)) ? Number(wetness) : 0.0, 0.0, 1.0);

    const winterBase = normSeason === 'winter' ? 0.26 : 0.0;
    const effectiveSnow = clamp(winterBase + rawSnow * (1.0 - winterBase), 0.0, 1.0);
    const snowlineY = lerp(38.0, 2.05, Math.pow(effectiveSnow, 0.82));
    const snowBucket = Math.round(effectiveSnow * 4);

    const su = this.horizonMaterial?.userData?.seasonUniforms;
    if (su) {
      su.uSeasonWeights.value.set(
        normSeason === 'spring' ? 1.0 : 0.0,
        normSeason === 'summer' ? 1.0 : 0.0,
        normSeason === 'autumn' ? 1.0 : 0.0,
        normSeason === 'winter' ? 1.0 : 0.0
      );
      su.uSnowAccumulation.value = effectiveSnow;
      su.uSnowlineY.value = snowlineY;
      su.uWetness.value = normWetness;

      if (fogColor !== null && fogColor !== undefined) {
        const ok = resolveFogThreeColor(fogColor, su.uFogOverrideColor.value);
        su.uFogOverrideMix.value = ok ? 0.88 : 0.0;
        if (ok) {
          this._seasonState.hasFogOverride = true;
          this._seasonState.fogHex = su.uFogOverrideColor.value.getHex();
          if (this.waterMaterial?.uniforms?.uFogColor?.value?.copy) {
            this.waterMaterial.uniforms.uFogColor.value.copy(su.uFogOverrideColor.value);
          }
        }
      } else if (fogColor === null && this._seasonState.hasFogOverride) {
        su.uFogOverrideMix.value = 0.0;
        this._seasonState.hasFogOverride = false;
      }
    }

    if (this.horizonMaterial) {
      this.horizonMaterial.roughness = clamp(0.84 - normWetness * 0.22 + effectiveSnow * 0.10, 0.35, 0.94);
    }
    if (this.waterMaterial?.uniforms?.uFlowSpeed) {
      this.waterMaterial.uniforms.uFlowSpeed.value = lerp(1.05, 0.42, effectiveSnow * 0.75);
    }

    const seasonChanged = normSeason !== this._seasonState.seasonId || snowBucket !== this._seasonState.snowBucket;

    this._seasonState.seasonId = normSeason;
    this._seasonState.snowAccumulation = rawSnow;
    this._seasonState.effectiveSnow = effectiveSnow;
    this._seasonState.snowlineY = snowlineY;
    this._seasonState.snowBucket = snowBucket;
    this._seasonState.wetness = normWetness;

    if (seasonChanged && this._dhConfig.enabled) {
      this._lastPlanSignature = '';
      this.syncWithChunkWindow(
        this._lastFocusX,
        this._lastFocusZ,
        this._lastLoadedChunksRef,
        this._lastNearRenderRadius,
        true
      );
      this._drainPendingQueueBudget(10, 8.0);
      this._packDirtyRingMeshes();
    }

    return {
      seasonId: normSeason,
      snowAccumulation: rawSnow,
      effectiveSnow,
      snowlineY,
      wetness: normWetness,
    };
  }

  getSeasonAndWeatherState() {
    return { ...this._seasonState };
  }

  getHorizonLandmarks() {
    return this.horizonLandmarks.slice();
  }

  /* ==========================================================================
   * 9-Landform Macro Geography, Hostile Dark Territories & 4-Tier Road Field
   * ======================================================================== */

  _initNineLandformMacroFeatures() {
    const rng = this.horizonRng.fork('nine_landform_wonders');
    this._volcanoSites = [];
    this._outerMirrorLakes = [];
    this._oceanIslets = [];

    // Priority 1: Direct 1:1 link to MacroWorldGraph NE Active Volcano, 4 Mirror Lakes & Southern Ocean
    if (this.macroWorld) {
      const mv = this.macroWorld._volcano;
      if (mv && Number.isFinite(mv.cx) && Number.isFinite(mv.cz)) {
        this._volcanoSites.push({
          id: 'volcano_northeast_cindercrown',
          nameZh: '东北烬冠活火山与破火山口岩浆湖',
          x: Number(mv.cx),
          z: Number(mv.cz),
          outerRadiusM: Number(mv.wastelandRadiusM || mv.coneRadiusM || 420.0),
          coneRadiusM: Number(mv.coneRadiusM || 210.0),
          rimRadiusM: Number(mv.calderaRadiusM || 68.0),
          craterFloorRadiusM: Number(mv.calderaRadiusM || 68.0) * 0.76,
          lavaLakeY: Number(mv.lavaLakeY || 58.6),
          peakLiftM: Number(mv.rimPeakY || 71.0),
          calderaDepthM: Math.max(8.0, Number(mv.rimPeakY || 71.0) - Number(mv.calderaFloorY || 52.8)),
          fissureYawA: Number(mv.breachAngleSW ?? 2.38),
          fissureYawB: Number(mv.breachAngleSSE ?? 1.38),
          externalManaged: true,
        });
      }
      const extVolcanoes = this.macroWorld.volcanoes || this.macroWorld.volcanicSites;
      if (this._volcanoSites.length === 0 && Array.isArray(extVolcanoes)) {
        for (let i = 0; i < extVolcanoes.length; i++) {
          const v = extVolcanoes[i];
          if (!v || !Number.isFinite(v.x) || !Number.isFinite(v.z)) continue;
          this._volcanoSites.push({
            id: String(v.id || `volcano_${i + 1}`),
            nameZh: String(v.nameZh || '活火山玄武岩巨锥'),
            x: Number(v.x),
            z: Number(v.z),
            outerRadiusM: Number(v.outerRadiusM || v.radius || 240.0),
            rimRadiusM: Number(v.rimRadiusM || 44.0),
            craterFloorRadiusM: Number(v.craterFloorRadiusM || 24.0),
            lavaLakeY: Number(v.lavaLakeY || 58.6),
            peakLiftM: Number(v.peakLiftM || 62.0),
            calderaDepthM: Number(v.calderaDepthM || 22.0),
            fissureYawA: Number(v.fissureYawA ?? 0.65),
            fissureYawB: Number(v.fissureYawB ?? 2.35),
            externalManaged: true,
          });
        }
      }
      if (Array.isArray(this.macroWorld.lakes)) {
        for (let i = 0; i < this.macroWorld.lakes.length; i++) {
          const lk = this.macroWorld.lakes[i];
          if (!lk || !Number.isFinite(lk.x) || !Number.isFinite(lk.z)) continue;
          this._outerMirrorLakes.push({
            id: String(lk.id || `lake_${i + 1}`),
            nameZh: String(lk.nameZh || '内陆明镜大湖'),
            x: Number(lk.x),
            z: Number(lk.z),
            rx: Number(lk.rx || 80.0),
            rz: Number(lk.rz || 60.0),
            invRx: Number(lk.invRx || (1.0 / (lk.rx || 80.0))),
            invRz: Number(lk.invRz || (1.0 / (lk.rz || 60.0))),
            cosA: Number(lk.cosA ?? 1.0),
            sinA: Number(lk.sinA ?? 0.0),
            waterY: Number(lk.waterY ?? lk.waterLevel ?? 8.5),
            bedDepthM: Number(lk.bedDepthM || 2.8),
            covePhase: Number(lk.covePhase || 0.0),
            externalManaged: true,
          });
        }
      }
      return;
    }

    // Standalone fallback only when no MacroWorldGraph instance is supplied
    this._volcanoSites.push({
      id: 'volcano_cindermaw_caldera',
      nameZh: '烬喉活火山玄武岩巨锥',
      x: 986.0 + Math.round(rng.range(-8, 8)),
      z: -789.0 + Math.round(rng.range(-8, 8)),
      outerRadiusM: 252.0,
      rimRadiusM: 58.0,
      craterFloorRadiusM: 36.0,
      lavaLakeY: 58.6,
      peakLiftM: 64.0,
      calderaDepthM: 18.0,
      fissureYawA: 2.38,
      fissureYawB: 1.38,
      externalManaged: false,
    });
  }

  _mapHostileFactionToBlightCode(factionId = '', atmosphereStyle = '') {
    const f = String(factionId || '').toLowerCase();
    const a = String(atmosphereStyle || '').toLowerCase();
    if (f.includes('sunken_bell') || f.includes('undead') || a.includes('necrotic')) return 2;
    if (f.includes('redfang') || f.includes('orc') || a.includes('war_canyon')) return 3;
    if (f.includes('frostbone') || f.includes('troll') || a.includes('frost')) return 4;
    if (f.includes('blacksail') || f.includes('pirate') || a.includes('sea_cliff')) return 5;
    return 1; // Volcanic scorched cinder cult
  }

  _mapHostileFactionToSkylineType(factionId = '') {
    const f = String(factionId || '').toLowerCase();
    if (f.includes('redfang') || f.includes('orc')) return 'hostile_orc_beacon_stockade';
    if (f.includes('sunken_bell') || f.includes('undead')) return 'hostile_sunken_bell_abbey';
    if (f.includes('frostbone') || f.includes('troll')) return 'hostile_frostbone_citadel';
    if (f.includes('blacksail') || f.includes('pirate')) return 'hostile_blacksail_sea_fort';
    return 'hostile_cinder_obsidian_spire';
  }

  _ingestNativeMacroWorldPlacements() {
    if (!this.macroWorld) return;

    // 1. Starter Quest Anchors
    if (typeof this.macroWorld.getAnchors === 'function') {
      const starterAnchors = this.macroWorld.getAnchors(true);
      if (Array.isArray(starterAnchors) && starterAnchors.length > 0) {
        this._ingestSettlementsAndSkylines(starterAnchors);
      }
    }

    // 2. Causally Placed Macro Settlements (4 Royal Capitals, 6 Harbor/Pass/Mine/Market Towns, 10 Villages)
    if (typeof this.macroWorld.getMacroSettlementPlacements === 'function') {
      const macroSettlements = this.macroWorld.getMacroSettlementPlacements();
      if (Array.isArray(macroSettlements) && macroSettlements.length > 0) {
        this._ingestSettlementsAndSkylines(macroSettlements);
      }
    } else if (Array.isArray(this.macroWorld.macroSettlementPlacements)) {
      this._ingestSettlementsAndSkylines(this.macroWorld.macroSettlementPlacements);
    }

    // 3. Grand Battlefields / Colossal Boss Arena Exclusions (zero trees or fake towers inside boss arenas)
    if (typeof this.macroWorld.getMacroGrandArenaSites === 'function') {
      const arenas = this.macroWorld.getMacroGrandArenaSites();
      if (Array.isArray(arenas)) {
        for (let i = 0; i < arenas.length; i++) {
          const ar = arenas[i];
          if (!ar || !Number.isFinite(ar.x) || !Number.isFinite(ar.z)) continue;
          this._battlefieldExclusions.push({
            id: String(ar.id || `battlefield_${i}`),
            x: Number(ar.x),
            z: Number(ar.z),
            radius: Number(ar.rimRadiusM || ar.flatRadiusM || 68.0) + 6.0,
          });
        }
      }
    }
  }

  _initHostileDarkStrongholds(customStrongholds = null) {
    // Priority 1: Read the 5 canonical Hostile Faction Domains directly from MacroWorldGraph
    const macroDomains =
      typeof this.macroWorld?.getHostileFactionDomains === 'function'
        ? this.macroWorld.getHostileFactionDomains()
        : Array.isArray(this.macroWorld?.hostileFactionDomains)
          ? this.macroWorld.hostileFactionDomains
          : null;

    if (Array.isArray(macroDomains) && macroDomains.length > 0) {
      const converted = [];
      for (let i = 0; i < macroDomains.length; i++) {
        const dom = macroDomains[i];
        if (!dom || !Number.isFinite(dom.x) || !Number.isFinite(dom.z)) continue;
        const factionId = String(dom.factionId || dom.id || `hostile_${i}`);
        const surfY = typeof this.macroWorld.getSurfaceElevation === 'function'
          ? this.macroWorld.getSurfaceElevation(dom.x, dom.z)
          : Number(dom.baseY ?? 12.0);
        const isPirate = factionId.includes('blacksail') || factionId.includes('pirate');
        const baseY = isPirate ? Math.max(surfY, SEA_LEVEL_Y + 0.65) : surfY;
        const domainRadius = Number(dom.radius || 130.0);
        const falloffRadius = Number(dom.falloffRadius || domainRadius * 1.38);
        const strongholdFootprintR = clamp(domainRadius * 0.27, 30.0, 42.0);

        converted.push({
          id: String(dom.id || factionId),
          factionId,
          nameZh: String(dom.strongholdNameZh || dom.nameZh || dom.id),
          x: Number(dom.x),
          y: baseY,
          z: Number(dom.z),
          radius: strongholdFootprintR,
          domainRadius,
          blightRadius: falloffRadius,
          blightCode: this._mapHostileFactionToBlightCode(factionId, dom.atmosphereStyle),
          settlementType: this._mapHostileFactionToSkylineType(factionId),
          polityId: factionId,
          isHostile: true,
        });
      }
      if (Array.isArray(customStrongholds) && customStrongholds.length > 0) {
        converted.push(...customStrongholds);
      }
      this._ingestSettlementsAndSkylines(converted);
      return;
    }

    if (Array.isArray(customStrongholds) && customStrongholds.length > 0) {
      this._ingestSettlementsAndSkylines(customStrongholds);
    }
  }

  _resolveNeutralArchetypeKey(raw = {}) {
    const tag = String(
      raw.neutralArchetype ||
      raw.archetype ||
      raw.subtype ||
      raw.settlementType ||
      raw.category ||
      raw.id ||
      ''
    ).toLowerCase();
    if (tag.includes('yurt') || tag.includes('nomad') || tag.includes('steppe_tent')) return 'plateau_yurt_camp';
    if (tag.includes('hermitage') || tag.includes('monastery') || tag.includes('abbey_zen') || tag.includes('cloister')) return 'mountain_slate_hermitage';
    if (tag.includes('caravanserai') || tag.includes('sandstone') || tag.includes('post_inn') || tag.includes('khan')) return 'crossroads_caravanserai';
    if (tag.includes('druid') || tag.includes('stone_circle') || tag.includes('grove') || tag.includes('hengetree')) return 'druid_moss_stone_circle';
    if (tag.includes('halfling') || tag.includes('windmill') || tag.includes('millstead') || tag.includes('watermill')) return 'halfling_windmill_millstead';
    if (tag.includes('astrolabe') || tag.includes('collegium') || tag.includes('observatory') || tag.includes('scholar') || tag.includes('headland')) return 'coastal_astrolabe_collegium';
    return '';
  }

  _mapArchetypeToNeutralPolity(archetypeKey) {
    switch (archetypeKey) {
      case 'plateau_yurt_camp': return 'neutral_plateau_nomads';
      case 'mountain_slate_hermitage': return 'neutral_mountain_hermitage';
      case 'crossroads_caravanserai': return 'neutral_crossroads_caravanserai';
      case 'druid_moss_stone_circle': return 'neutral_druid_grove';
      case 'halfling_windmill_millstead': return 'neutral_riverbend_halfling';
      case 'coastal_astrolabe_collegium': return 'neutral_coastal_collegium';
      default: return 'neutral_riverbend_halfling';
    }
  }

  _initNeutralFactionSanctuaries(customSanctuaries = null) {
    const liveMacroSanctuaries =
      typeof this.macroWorld?.getNeutralFactionSanctuaries === 'function'
        ? this.macroWorld.getNeutralFactionSanctuaries()
        : typeof this.macroWorld?.getNeutralSanctuaries === 'function'
          ? this.macroWorld.getNeutralSanctuaries()
          : Array.isArray(this.macroWorld?.neutralFactionSanctuaries)
            ? this.macroWorld.neutralFactionSanctuaries
            : Array.isArray(this.macroWorld?.neutralSanctuaries)
              ? this.macroWorld.neutralSanctuaries
              : null;

    const incoming = [];
    if (Array.isArray(liveMacroSanctuaries)) incoming.push(...liveMacroSanctuaries);
    if (Array.isArray(customSanctuaries)) incoming.push(...customSanctuaries);

    const coveredArchetypes = new Set();
    for (let i = 0; i < this._citySkylineRecords.length; i++) {
      const rec = this._citySkylineRecords[i];
      if (rec.isNeutralSanctuary && rec.neutralArchetype) {
        coveredArchetypes.add(rec.neutralArchetype);
      }
    }

    const toIngest = [];
    for (let i = 0; i < incoming.length; i++) {
      const item = incoming[i];
      if (!item) continue;
      const x = Number(item.x ?? item.worldPos?.x);
      const z = Number(item.z ?? item.worldPos?.z);
      if (!Number.isFinite(x) || !Number.isFinite(z)) continue;
      const arch = this._resolveNeutralArchetypeKey(item) || CANONICAL_NEUTRAL_SANCTUARY_ARCHETYPES[i % CANONICAL_NEUTRAL_SANCTUARY_ARCHETYPES.length].archetype;
      coveredArchetypes.add(arch);
      const pol = String(item.polityId || item.factionId || this._mapArchetypeToNeutralPolity(arch));
      const surfY = typeof this.macroWorld?.getSurfaceElevation === 'function'
        ? this.macroWorld.getSurfaceElevation(x, z)
        : this._sampleRawElevationOnly(x, z);
      toIngest.push({
        id: String(item.id || `neutral_${arch}_${i}`),
        nameZh: String(item.nameZh || item.name || arch),
        x,
        y: Number.isFinite(Number(item.y ?? item.baseY)) ? Number(item.y ?? item.baseY) : surfY,
        z,
        radius: Number(item.footprintRadius ?? item.radius ?? 34),
        settlementType: 'neutral_sanctuary',
        subtype: arch,
        neutralArchetype: arch,
        polityId: POLITY_SKYLINE_PALETTES[pol] ? pol : this._mapArchetypeToNeutralPolity(arch),
        isNeutralSanctuary: true,
        isHostile: false,
      });
    }

    // Fill any missing archetypes from the 6 canonical neutral sanctuaries so all 6 distinct silhouettes exist on the continent
    for (let i = 0; i < CANONICAL_NEUTRAL_SANCTUARY_ARCHETYPES.length; i++) {
      const def = CANONICAL_NEUTRAL_SANCTUARY_ARCHETYPES[i];
      if (coveredArchetypes.has(def.archetype)) continue;
      let sx = def.defaultX;
      let sz = def.defaultZ;
      if (this.macroWorld && typeof this.macroWorld.sampleMacro === 'function') {
        const probe = this.macroWorld.sampleMacro(sx, sz);
        if (probe && (probe.isWater || probe.isLava)) {
          for (let ring = 1; ring <= 4; ring++) {
            let foundDry = false;
            for (let a = 0; a < 8; a++) {
              const ang = (a / 8) * Math.PI * 2;
              const tx = sx + Math.cos(ang) * ring * 28.0;
              const tz = sz + Math.sin(ang) * ring * 28.0;
              const tp = this.macroWorld.sampleMacro(tx, tz);
              if (tp && !tp.isWater && !tp.isLava && tp.height > SEA_LEVEL_Y + 1.5) {
                sx = Math.round(tx);
                sz = Math.round(tz);
                foundDry = true;
                break;
              }
            }
            if (foundDry) break;
          }
        }
      }
      const surfY = typeof this.macroWorld?.getSurfaceElevation === 'function'
        ? this.macroWorld.getSurfaceElevation(sx, sz)
        : this._sampleRawElevationOnly(sx, sz);
      toIngest.push({
        id: def.id,
        nameZh: def.nameZh,
        x: sx,
        y: surfY,
        z: sz,
        radius: def.radius,
        settlementType: 'neutral_sanctuary',
        subtype: def.archetype,
        neutralArchetype: def.archetype,
        polityId: def.polityId,
        isNeutralSanctuary: true,
        isHostile: false,
      });
    }

    if (toIngest.length > 0) {
      this._ingestSettlementsAndSkylines(toIngest);
    }
  }

  setNeutralSanctuaries(sanctuaries = []) {
    if (!Array.isArray(sanctuaries) || sanctuaries.length === 0) {
      return this._neutralSanctuaryRecords.length;
    }
    this._initNeutralFactionSanctuaries(sanctuaries);
    this._rebuildTerritoryInfluenceSources();
    this._rebuildFourTierRoadRibbonField();
    return this._neutralSanctuaryRecords.length;
  }

  _resolveScenicLandmarkSkylineType(raw = {}) {
    const tag = String(
      raw.scenicLandmarkType ||
      raw.archetypeId ||
      raw.className ||
      raw.subtype ||
      raw.id ||
      ''
    ).toLowerCase();
    if (
      tag.includes('astrolabe_mage_tower') ||
      tag.includes('astrolabe_tower') ||
      tag.includes('mage_tower') ||
      tag.includes('summoning_hexagram') ||
      tag.includes('runic_carriage')
    ) {
      return 'scenic_astrolabe_mage_tower';
    }
    if (
      tag.includes('leyline') ||
      tag.includes('amethyst_obelisk') ||
      tag.includes('mana_crystal') ||
      tag.includes('astral_circle')
    ) {
      return 'scenic_leyline_amethyst_obelisk';
    }
    if (
      tag.includes('guild_twin_spire') ||
      tag.includes('twin_spire') ||
      tag.includes('guild_belltower') ||
      tag.includes('labyrinth_surface_descent') ||
      tag.includes('relay_post') ||
      tag.includes('hostelry')
    ) {
      return 'scenic_guild_twin_spire_belltower';
    }
    if (tag.includes('lighthouse') || tag.includes('beacon_pilot') || tag.includes('pilot_tower')) {
      return 'scenic_coastal_lighthouse';
    }
    if (tag.includes('windmill')) {
      return 'scenic_dutch_windmill';
    }
    if (tag.includes('viaduct') || tag.includes('aqueduct')) {
      return 'scenic_valley_viaduct_watchtower';
    }
    if (tag.includes('toll') || tag.includes('watchtower') || tag.includes('watchpost')) {
      return 'scenic_highway_toll_watchtower';
    }
    if (tag.includes('coaching_inn')) {
      return 'scenic_caravan_relay_hostelry';
    }
    return '';
  }

  ingestScenicArchitecturePlacements(placements = []) {
    if (!Array.isArray(placements) || placements.length === 0) {
      return this._scenicSkylineRecords.length;
    }
    const batch = [];
    for (let i = 0; i < placements.length; i++) {
      const p = placements[i];
      if (!p) continue;
      const scenicType = this._resolveScenicLandmarkSkylineType(p);
      if (!scenicType) continue;
      const x = Number(p.x ?? p.worldPos?.x);
      const z = Number(p.z ?? p.worldPos?.z);
      if (!Number.isFinite(x) || !Number.isFinite(z)) continue;
      let tooClose = false;
      for (let k = 0; k < this._citySkylineRecords.length; k++) {
        const ex = this._citySkylineRecords[k];
        const minGap = ex.isScenicLandmark ? 65.0 : Math.max(42.0, (ex.radius || 32.0) + 16.0);
        if ((ex.x - x) * (ex.x - x) + (ex.z - z) * (ex.z - z) < minGap * minGap) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;
      const surfY = typeof this.macroWorld?.getSurfaceElevation === 'function'
        ? this.macroWorld.getSurfaceElevation(x, z)
        : this._sampleRawElevationOnly(x, z);
      batch.push({
        id: String(p.id || `scenic_${scenicType}_${i}`),
        nameZh: String(p.nameZh || p.name || scenicType),
        x,
        y: Number.isFinite(Number(p.y ?? p.baseY)) ? Number(p.y ?? p.baseY) : surfY,
        z,
        radius:
          scenicType === 'scenic_valley_viaduct_watchtower' || scenicType === 'scenic_guild_twin_spire_belltower'
            ? 16.5
            : scenicType === 'scenic_astrolabe_mage_tower'
              ? 15.0
              : 13.5,
        settlementType: scenicType,
        subtype: scenicType,
        scenicLandmarkType: scenicType,
        isScenicLandmark: true,
        polityId: 'default_polity',
      });
    }
    if (batch.length > 0) {
      this._ingestSettlementsAndSkylines(batch);
    }
    return this._scenicSkylineRecords.length;
  }

  _initDistantScenicArchitectureSkylines(customPlacements = null) {
    if (Array.isArray(customPlacements) && customPlacements.length > 0) {
      this.ingestScenicArchitecturePlacements(customPlacements);
    }
    if (!this.macroWorld || typeof this.macroWorld.sampleMacro !== 'function') return;

    const isClearOfAllExclusions = (wx, wz, minSettlementClearM = 74.0, minScenicClearM = 175.0) => {
      if (Math.abs(wx) > WORLD_HALF_M - 56 || Math.abs(wz) > WORLD_HALF_M - 56) return false;
      for (let i = 0; i < this._settlementExclusions.length; i++) {
        const ex = this._settlementExclusions[i];
        const gap = Math.max(minSettlementClearM, (ex.radius || 30.0) + 28.0);
        if ((wx - ex.x) * (wx - ex.x) + (wz - ex.z) * (wz - ex.z) < gap * gap) return false;
      }
      for (let i = 0; i < this._battlefieldExclusions.length; i++) {
        const bf = this._battlefieldExclusions[i];
        const gap = (bf.radius || 68.0) + 24.0;
        if ((wx - bf.x) * (wx - bf.x) + (wz - bf.z) * (wz - bf.z) < gap * gap) return false;
      }
      for (let i = 0; i < this._scenicSkylineRecords.length; i++) {
        const sc = this._scenicSkylineRecords[i];
        if ((wx - sc.x) * (wx - sc.x) + (wz - sc.z) * (wz - sc.z) < minScenicClearM * minScenicClearM) return false;
      }
      return true;
    };

    const discovered = [];

    // 1. Coastal Headland Beacon Lighthouses overlooking the Southern Pelagic Sea
    const lighthouseProbes = [-860, -540, -210, 140, 480, 820];
    let lhCount = 0;
    for (let i = 0; i < lighthouseProbes.length && lhCount < 3; i++) {
      const px = lighthouseProbes[i];
      for (let pz = 520; pz <= 880; pz += 28) {
        const s = this.macroWorld.sampleMacro(px, pz);
        if (!s || s.isWater || s.isOcean || s.isLava || s.roadFactor > 0.15) continue;
        if (s.height < SEA_LEVEL_Y + 3.2 || s.height > 28.0) continue;
        const southProbe = this.macroWorld.sampleMacro(px, pz + 52);
        if (!southProbe || !(southProbe.isOcean || southProbe.waterType === 'ocean')) continue;
        if (!isClearOfAllExclusions(px, pz, 76.0, 230.0)) continue;
        const tooClose = discovered.some((d) => Math.hypot(d.x - px, d.z - pz) < 230.0);
        if (tooClose) continue;
        discovered.push({
          id: `dh_scenic_coastal_lighthouse_${lhCount + 1}`,
          nameZh: `远景海岸领航灯塔_${lhCount + 1}`,
          x: px,
          y: s.height,
          z: pz,
          radius: 13.5,
          settlementType: 'scenic_coastal_lighthouse',
          subtype: 'scenic_coastal_lighthouse',
          scenicLandmarkType: 'scenic_coastal_lighthouse',
          isScenicLandmark: true,
          polityId: 'crown_heartland',
        });
        lhCount++;
        break;
      }
    }

    // 2. Breezy Agricultural Hillcrest Four-Sail Dutch Windmills
    const windmillProbes = [
      [-640, -140], [-340, 195], [285, -240], [610, 120],
      [-510, 310], [430, 310], [-190, -350], [720, -190],
    ];
    let wmCount = 0;
    for (let i = 0; i < windmillProbes.length && wmCount < 4; i++) {
      const [bx, bz] = windmillProbes[i];
      for (let r = 0; r <= 72; r += 24) {
        let placed = false;
        const angles = r === 0 ? [0] : [0, 1.57, 3.14, 4.71];
        for (let a = 0; a < angles.length; a++) {
          const px = Math.round(bx + Math.cos(angles[a]) * r);
          const pz = Math.round(bz + Math.sin(angles[a]) * r);
          const s = this.macroWorld.sampleMacro(px, pz);
          if (!s || s.isWater || s.isLava || s.roadFactor > 0.14) continue;
          if (s.macroZone === MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO || s.macroZone === MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN) continue;
          if (s.height < 8.2 || s.height > 23.5 || (s.cliffiness ?? 0) > 0.28 || (s.snowCover ?? 0) > 0.25) continue;
          if (!isClearOfAllExclusions(px, pz, 80.0, 210.0)) continue;
          if (discovered.some((d) => Math.hypot(d.x - px, d.z - pz) < 210.0)) continue;
          discovered.push({
            id: `dh_scenic_dutch_windmill_${wmCount + 1}`,
            nameZh: `远景山丘四翼大风车_${wmCount + 1}`,
            x: px,
            y: s.height,
            z: pz,
            radius: 13.5,
            settlementType: 'scenic_dutch_windmill',
            subtype: 'scenic_dutch_windmill',
            scenicLandmarkType: 'scenic_dutch_windmill',
            isScenicLandmark: true,
            polityId: 'neutral_riverbend_halfling',
          });
          wmCount++;
          placed = true;
          break;
        }
        if (placed) break;
      }
    }

    // 3. Highway Stone-Arch Toll Watchtowers & Valley Viaduct Landmarks along Major Trunk Roads
    const roads = Array.isArray(this.macroWorld.roads) ? this.macroWorld.roads : [];
    let twCount = 0;
    for (let i = 0; i < roads.length && twCount < 3; i++) {
      const rd = roads[i];
      if (!rd || !Array.isArray(rd.points) || rd.points.length < 8) continue;
      if (rd.tier !== ROAD_TIERS.IMPERIAL_HIGHWAY && rd.tier !== ROAD_TIERS.WAGON_ROAD) continue;
      const midIdx = rd.points.length >> 1;
      const pt = rd.points[midIdx];
      const ptNext = rd.points[Math.min(rd.points.length - 1, midIdx + 1)];
      if (!pt || !ptNext) continue;
      const tx = ptNext.x - pt.x;
      const tz = ptNext.z - pt.z;
      const tLen = Math.hypot(tx, tz) || 1.0;
      const nx = -tz / tLen;
      const nz = tx / tLen;
      const px = Math.round(pt.x + nx * 14.0);
      const pz = Math.round(pt.z + nz * 14.0);
      const s = this.macroWorld.sampleMacro(px, pz);
      if (!s || s.isWater || s.isLava || s.roadFactor > 0.22) continue;
      if (s.height < SEA_LEVEL_Y + 1.5 || s.height > 27.5 || (s.snowCover ?? 0) > 0.35) continue;
      if (!isClearOfAllExclusions(px, pz, 82.0, 220.0)) continue;
      if (discovered.some((d) => Math.hypot(d.x - px, d.z - pz) < 220.0)) continue;
      const kind = twCount === 0 ? 'scenic_valley_viaduct_watchtower' : 'scenic_highway_toll_watchtower';
      discovered.push({
        id: `dh_scenic_road_watch_${twCount + 1}`,
        nameZh: twCount === 0 ? '远景跨谷高架输水石渠与哨楼' : `远景官道石拱税卡哨楼_${twCount + 1}`,
        x: px,
        y: s.height,
        z: pz,
        radius: 14.5,
        settlementType: kind,
        subtype: kind,
        scenicLandmarkType: kind,
        isScenicLandmark: true,
        polityId: 'crown_heartland',
      });
      twCount++;
    }

    // 4. V18 Distant Isekai Astrolabe Mage Towers (异界星盘魔导高塔) on elevated plateau/hillside overlooks
    const mageTowerProbes = [
      [-740, -320], [520, -430], [-460, -520], [830, 80], [-820, 110],
    ];
    let mtCount = 0;
    for (let i = 0; i < mageTowerProbes.length && mtCount < 2; i++) {
      const [bx, bz] = mageTowerProbes[i];
      for (let r = 0; r <= 72; r += 24) {
        let placed = false;
        const angles = r === 0 ? [0] : [0, 1.57, 3.14, 4.71];
        for (let a = 0; a < angles.length; a++) {
          const px = Math.round(bx + Math.cos(angles[a]) * r);
          const pz = Math.round(bz + Math.sin(angles[a]) * r);
          const s = this.macroWorld.sampleMacro(px, pz);
          if (!s || s.isWater || s.isOcean || s.isLava || s.roadFactor > 0.16) continue;
          if (s.height < 11.5 || s.height > 34.0 || (s.snowCover ?? 0) > 0.45) continue;
          if (!isClearOfAllExclusions(px, pz, 80.0, 200.0)) continue;
          if (discovered.some((d) => Math.hypot(d.x - px, d.z - pz) < 200.0)) continue;
          discovered.push({
            id: `dh_scenic_astrolabe_mage_tower_${mtCount + 1}`,
            nameZh: `远景异界星盘魔导高塔_${mtCount + 1}`,
            x: px,
            y: s.height,
            z: pz,
            radius: 15.0,
            settlementType: 'scenic_astrolabe_mage_tower',
            subtype: 'scenic_astrolabe_mage_tower',
            scenicLandmarkType: 'scenic_astrolabe_mage_tower',
            isScenicLandmark: true,
            polityId: 'neutral_mountain_hermitage',
          });
          mtCount++;
          placed = true;
          break;
        }
        if (placed) break;
      }
    }

    // 5. V18 Distant Leyline Amethyst Obelisks (魔脉紫晶方尖碑) on continental leyline ridges
    const obeliskProbes = [
      [-580, 75], [390, -145], [760, -390], [-290, -560], [640, 380],
    ];
    let obCount = 0;
    for (let i = 0; i < obeliskProbes.length && obCount < 3; i++) {
      const [bx, bz] = obeliskProbes[i];
      for (let r = 0; r <= 72; r += 24) {
        let placed = false;
        const angles = r === 0 ? [0] : [0, 1.57, 3.14, 4.71];
        for (let a = 0; a < angles.length; a++) {
          const px = Math.round(bx + Math.cos(angles[a]) * r);
          const pz = Math.round(bz + Math.sin(angles[a]) * r);
          const s = this.macroWorld.sampleMacro(px, pz);
          if (!s || s.isWater || s.isOcean || s.isLava || s.roadFactor > 0.16) continue;
          if (s.height < 10.5 || s.height > 32.0 || (s.cliffiness ?? 0) > 0.42) continue;
          if (!isClearOfAllExclusions(px, pz, 80.0, 195.0)) continue;
          if (discovered.some((d) => Math.hypot(d.x - px, d.z - pz) < 195.0)) continue;
          discovered.push({
            id: `dh_scenic_leyline_amethyst_obelisk_${obCount + 1}`,
            nameZh: `远景魔脉共鸣紫晶方尖碑_${obCount + 1}`,
            x: px,
            y: s.height,
            z: pz,
            radius: 13.5,
            settlementType: 'scenic_leyline_amethyst_obelisk',
            subtype: 'scenic_leyline_amethyst_obelisk',
            scenicLandmarkType: 'scenic_leyline_amethyst_obelisk',
            isScenicLandmark: true,
            polityId: 'concord_emerald_bough',
          });
          obCount++;
          placed = true;
          break;
        }
        if (placed) break;
      }
    }

    // 6. V18 Distant Adventurers Guild Twin-Spire Belltowers (公会双尖钟楼) near major crossroads & labyrinth gates
    const guildSpireProbes = [
      [-235, 355], [320, 215], [-485, -185], [185, -420],
    ];
    let gbCount = 0;
    for (let i = 0; i < guildSpireProbes.length && gbCount < 2; i++) {
      const [bx, bz] = guildSpireProbes[i];
      for (let r = 0; r <= 72; r += 24) {
        let placed = false;
        const angles = r === 0 ? [0] : [0, 1.57, 3.14, 4.71];
        for (let a = 0; a < angles.length; a++) {
          const px = Math.round(bx + Math.cos(angles[a]) * r);
          const pz = Math.round(bz + Math.sin(angles[a]) * r);
          const s = this.macroWorld.sampleMacro(px, pz);
          if (!s || s.isWater || s.isOcean || s.isLava || s.roadFactor > 0.22) continue;
          if (s.height < SEA_LEVEL_Y + 1.5 || s.height > 28.5 || (s.snowCover ?? 0) > 0.35) continue;
          if (!isClearOfAllExclusions(px, pz, 80.0, 195.0)) continue;
          if (discovered.some((d) => Math.hypot(d.x - px, d.z - pz) < 195.0)) continue;
          discovered.push({
            id: `dh_scenic_guild_twin_spire_belltower_${gbCount + 1}`,
            nameZh: `远景冒险者公会双尖钟楼_${gbCount + 1}`,
            x: px,
            y: s.height,
            z: pz,
            radius: 16.5,
            settlementType: 'scenic_guild_twin_spire_belltower',
            subtype: 'scenic_guild_twin_spire_belltower',
            scenicLandmarkType: 'scenic_guild_twin_spire_belltower',
            isScenicLandmark: true,
            polityId: 'kingdom_morningstar',
          });
          gbCount++;
          placed = true;
          break;
        }
        if (placed) break;
      }
    }

    if (discovered.length > 0) {
      this._ingestSettlementsAndSkylines(discovered);
    }
  }

  _classifyPolityOutskirtsKind(city) {
    if (!city) return OUTSKIRTS_KIND_HUMAN_WHEAT;
    if (city.isHostile) return OUTSKIRTS_KIND_HOSTILE_BLIGHT;
    const arch = String(city.neutralArchetype || city.subtype || '').toLowerCase();
    const pol = String(city.polityId || '').toLowerCase();
    if (arch === 'plateau_yurt_camp' || pol.includes('nomad')) return OUTSKIRTS_KIND_NOMAD_PASTURE;
    if (arch === 'crossroads_caravanserai' || arch === 'coastal_astrolabe_collegium' || pol.includes('caravanserai') || pol.includes('collegium')) {
      return OUTSKIRTS_KIND_CARAVAN_TERRACE;
    }
    if (
      arch === 'druid_moss_stone_circle' ||
      arch === 'mountain_slate_hermitage' ||
      pol.includes('emerald') ||
      pol.includes('druid') ||
      pol.includes('hermitage')
    ) {
      return OUTSKIRTS_KIND_ELF_MOSS;
    }
    if (
      pol.includes('copperanvil') ||
      pol.includes('ironthorn') ||
      arch.includes('mine') ||
      arch.includes('mining') ||
      arch.includes('forge')
    ) {
      return OUTSKIRTS_KIND_DWARF_SLAG;
    }
    return OUTSKIRTS_KIND_HUMAN_WHEAT;
  }

  _rebuildTerritoryInfluenceSources() {
    const list = [];
    let minX = 1e9;
    let maxX = -1e9;
    let minZ = 1e9;
    let maxZ = -1e9;

    for (let i = 0; i < this._citySkylineRecords.length; i++) {
      const c = this._citySkylineRecords[i];
      if (!c || c.excludeOnly || c.isScenicLandmark) continue;
      const baseR = Math.max(18.0, Number(c.radius) || 34.0);
      const innerR = Math.max(12.0, Number(c.acropolisRadius) || baseR * 0.65);
      const apronSpan = c.isRoyalCapital ? 68.0 : c.isNeutralSanctuary ? 52.0 : c.isHostile ? 66.0 : 58.0;
      const outerR = baseR + apronSpan;
      const outskirtsKind = this._classifyPolityOutskirtsKind(c);
      const blightCode = c.isHostile ? this._mapHostileFactionToBlightCode(c.polityId, c.settlementType) : 0;
      list.push({
        id: c.id,
        x: c.x,
        z: c.z,
        innerR,
        baseR,
        outerR,
        maxReachSq: (outerR + 12.0) * (outerR + 12.0),
        outskirtsKind,
        blightCode,
        isHostile: Boolean(c.isHostile),
      });
      if (c.x - outerR - 12.0 < minX) minX = c.x - outerR - 12.0;
      if (c.x + outerR + 12.0 > maxX) maxX = c.x + outerR + 12.0;
      if (c.z - outerR - 12.0 < minZ) minZ = c.z - outerR - 12.0;
      if (c.z + outerR + 12.0 > maxZ) maxZ = c.z + outerR + 12.0;
    }

    this._territoryInfluenceSources = list;
    this._territoryBounds = { minX, maxX, minZ, maxZ };
  }

  _evalTerritoryOutskirtsInto(wx, wz, out) {
    out.outskirtsWeight = 0.0;
    out.outskirtsKind = OUTSKIRTS_KIND_NONE;
    out.outskirtsBlightCode = 0;

    // Priority 1: Delegate to MacroWorldGraph.queryTerritoryInfluenceAt when available
    if (this.macroWorld && typeof this.macroWorld.queryTerritoryInfluenceAt === 'function') {
      const tq = this.macroWorld.queryTerritoryInfluenceAt(wx, wz);
      if (tq && (tq.outskirtsWeight > 0.04 || tq.influence > 0.04)) {
        const w = Number(tq.outskirtsWeight ?? tq.influence ?? 0);
        if (w > 0.04 && !tq.isUrbanPaved && tq.zone !== 'urban_core') {
          const tag = String(tq.outskirtsStyle || tq.polityId || tq.factionId || '').toLowerCase();
          let kind = OUTSKIRTS_KIND_HUMAN_WHEAT;
          if (tq.isHostile || tag.includes('hostile') || tag.includes('cinder') || tag.includes('redfang') || tag.includes('sunken') || tag.includes('frostbone') || tag.includes('blacksail')) {
            kind = OUTSKIRTS_KIND_HOSTILE_BLIGHT;
          } else if (tag.includes('nomad') || tag.includes('yurt') || tag.includes('pasture')) {
            kind = OUTSKIRTS_KIND_NOMAD_PASTURE;
          } else if (tag.includes('caravan') || tag.includes('sandstone') || tag.includes('collegium')) {
            kind = OUTSKIRTS_KIND_CARAVAN_TERRACE;
          } else if (tag.includes('emerald') || tag.includes('elf') || tag.includes('druid') || tag.includes('hermitage') || tag.includes('moss')) {
            kind = OUTSKIRTS_KIND_ELF_MOSS;
          } else if (tag.includes('copperanvil') || tag.includes('dwarf') || tag.includes('ironthorn') || tag.includes('slag') || tag.includes('mine')) {
            kind = OUTSKIRTS_KIND_DWARF_SLAG;
          }
          out.outskirtsWeight = clamp(w, 0.0, 1.0);
          out.outskirtsKind = kind;
          out.outskirtsBlightCode = kind === OUTSKIRTS_KIND_HOSTILE_BLIGHT
            ? this._mapHostileFactionToBlightCode(tag, tag)
            : 0;
          return;
        }
      }
    }

    const tb = this._territoryBounds;
    if (wx < tb.minX || wx > tb.maxX || wz < tb.minZ || wz > tb.maxZ) return;

    const sources = this._territoryInfluenceSources;
    if (sources.length === 0) return;

    const warp =
      fastSin(wx * 0.042 + wz * 0.037) * 5.5 +
      fastCos(wx * 0.027 - wz * 0.049) * 4.5;

    let bestW = 0.0;
    let bestKind = OUTSKIRTS_KIND_NONE;
    let bestBlight = 0;

    for (let i = 0; i < sources.length; i++) {
      const src = sources[i];
      const dx = wx - src.x;
      const dz = wz - src.z;
      const dSq = dx * dx + dz * dz;
      if (dSq > src.maxReachSq) continue;
      const d = Math.sqrt(dSq) + warp;
      if (d > src.outerR) continue;
      // Smoothly ramp across the settlement perimeter and +30m..+68m outskirts belt
      const outerFade = 1.0 - smoothstep(src.baseR + 12.0, src.outerR, d);
      const innerRamp = smoothstep(src.innerR * 0.72, src.innerR + 6.0, d);
      const w = outerFade * (0.35 + 0.65 * innerRamp);
      if (w > bestW) {
        bestW = w;
        bestKind = src.outskirtsKind;
        bestBlight = src.blightCode;
      }
    }

    if (bestW > 0.05) {
      out.outskirtsWeight = clamp(bestW, 0.0, 1.0);
      out.outskirtsKind = bestKind;
      out.outskirtsBlightCode = bestBlight;
    }
  }

  _buildOuterMountainAndForestLattice() {
    // 16m-step precomputed macro & forest stand lattice across [-2048m .. +2048m] (257 x 257 = 66,049 cells)
    const L_MIN = -2048.0;
    const L_STEP = 16.0;
    const L_DIM = 257;
    const total = L_DIM * L_DIM;
    this._latMin = L_MIN;
    this._latInvStep = 1.0 / L_STEP;
    this._latDim = L_DIM;
    this._latSynthH = new Float32Array(total);
    this._latSynthC = new Float32Array(total);
    this._latMMacro = new Float32Array(total);
    this._latMRidge = new Float32Array(total);
    this._latForestStand = new Float32Array(total);

    const cNoise = this.macroGraph?.noise || this.mountainNoise;
    const mNoise = this.mountainNoise;
    const rNoise = this.ridgeNoise;
    const fNoise = this.forestStandNoise;

    for (let iz = 0; iz < L_DIM; iz++) {
      const wz = L_MIN + iz * L_STEP;
      const northTilt = clamp((-wz + 120) / 780, -0.35, 1.0) * 3.4;
      const row = iz * L_DIM;
      for (let ix = 0; ix < L_DIM; ix++) {
        const wx = L_MIN + ix * L_STEP;
        const k = row + ix;

        const cont = cNoise.noise2D(wx * 0.0045, wz * 0.0045);
        const rRaw = 1.0 - Math.abs(cNoise.noise2D(wx * 0.009 + 3.1, wz * 0.009 - 5.7));
        const hills = fastSin(wx * 0.015 - 1.4) * fastCos(wz * 0.014 + 0.8) * 0.65;
        this._latSynthH[k] = clamp(5.6 + northTilt + cont * 2.65 + rRaw * rRaw * 2.65 + hills, 2.8, 15.0);
        this._latSynthC[k] = clamp(rRaw * 0.58, 0.12, 0.82);

        this._latMMacro[k] =
          0.5 +
          0.36 * mNoise.noise2D(wx * 0.0024 + 5.1, wz * 0.0024 - 8.7) +
          0.14 * mNoise.noise2D(wx * 0.0052 - 2.3, wz * 0.0052 + 4.1);
        const r0 = 1.0 - Math.abs(rNoise.noise2D(wx * 0.0044 - 13.4, wz * 0.0044 + 9.2));
        const r1 = 1.0 - Math.abs(rNoise.noise2D(wx * 0.0092 + 7.8, wz * 0.0092 - 4.6));
        this._latMRidge[k] = clamp(r0 * r0 * 0.72 + r1 * r1 * 0.34, 0.0, 1.0);

        // Natural Forest Stand Clustering: domain-warped macro forest belts + open meadow pastures + edge copses
        const warpX = wx + fNoise.noise2D(wx * 0.0038 + 17.2, wz * 0.0038 - 9.4) * 58.0;
        const warpZ = wz + fNoise.noise2D(wx * 0.0038 - 23.6, wz * 0.0038 + 14.8) * 58.0;
        const belt = 0.5 + 0.5 * fNoise.noise2D(warpX * 0.0046, warpZ * 0.0046);
        const grove = 0.5 + 0.5 * fNoise.noise2D(warpX * 0.0135 + 31.1, warpZ * 0.0135 - 19.7);
        const meadowClearing = fNoise.noise2D(wx * 0.0068 - 41.3, wz * 0.0068 + 27.5);
        const openPlainCut = meadowClearing > 0.24 ? (1.0 - smoothstep(0.24, 0.60, meadowClearing)) : 1.0;
        const rawStand = clamp((belt * 0.64 + grove * 0.44 - 0.12) * openPlainCut, 0.0, 1.0);
        this._latForestStand[k] = rawStand;
      }
    }
  }

  _rebuildFourTierRoadRibbonField() {
    const field = this._roadRibbonField;
    field.fill(0);
    const segments = [];

    const rasterizeSeg = (ax, az, bx, bz, tierCode, halfWidthM) => {
      if (!Number.isFinite(ax) || !Number.isFinite(az) || !Number.isFinite(bx) || !Number.isFinite(bz)) return;
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 0.4) return;
      segments.push({ ax, az, bx, bz, tier: tierCode, halfWidth: halfWidthM });

      const reach = halfWidthM + 2.2;
      const minIx = clamp(Math.floor((Math.min(ax, bx) - reach - ROAD_FIELD_MIN_M) * ROAD_FIELD_INV_STEP), 0, ROAD_FIELD_DIM - 1);
      const maxIx = clamp(Math.ceil((Math.max(ax, bx) + reach - ROAD_FIELD_MIN_M) * ROAD_FIELD_INV_STEP), 0, ROAD_FIELD_DIM - 1);
      const minIz = clamp(Math.floor((Math.min(az, bz) - reach - ROAD_FIELD_MIN_M) * ROAD_FIELD_INV_STEP), 0, ROAD_FIELD_DIM - 1);
      const maxIz = clamp(Math.ceil((Math.max(az, bz) + reach - ROAD_FIELD_MIN_M) * ROAD_FIELD_INV_STEP), 0, ROAD_FIELD_DIM - 1);

      const vx = bx - ax;
      const vz = bz - az;
      const invLenSq = 1.0 / (vx * vx + vz * vz);
      const outerR = halfWidthM + 1.85;
      const outerRSq = outerR * outerR;

      for (let iz = minIz; iz <= maxIz; iz++) {
        const pz = ROAD_FIELD_MIN_M + (iz + 0.5) * ROAD_FIELD_STEP_M;
        const rowOff = iz * ROAD_FIELD_DIM;
        const wz = pz - az;
        for (let ix = minIx; ix <= maxIx; ix++) {
          const px = ROAD_FIELD_MIN_M + (ix + 0.5) * ROAD_FIELD_STEP_M;
          const wx = px - ax;
          let t = (wx * vx + wz * vz) * invLenSq;
          if (t < 0) t = 0;
          else if (t > 1) t = 1;
          const dx = wx - vx * t;
          const dz = wz - vz * t;
          const dSq = dx * dx + dz * dz;
          if (dSq >= outerRSq) continue;

          const d = Math.sqrt(dSq);
          const wFloat = 1.0 - smoothstep(halfWidthM * 0.58, outerR, d);
          const w6 = clamp((wFloat * 63 + 0.5) | 0, 0, 63);
          if (w6 <= 1) continue;

          const idx = rowOff + ix;
          const prev = field[idx];
          if (prev === 0) {
            field[idx] = ((tierCode - 1) << 6) | w6;
          } else {
            const prevTier = (prev >>> 6) + 1;
            const prevW = prev & 63;
            // Higher road tier (smaller tierCode, e.g. Tier 1 Highway over Tier 3 Dirt) or stronger centerline wins
            if (tierCode < prevTier && w6 >= 20) {
              field[idx] = ((tierCode - 1) << 6) | Math.max(w6, prevW >> 1);
            } else if (tierCode === prevTier && w6 > prevW) {
              field[idx] = ((tierCode - 1) << 6) | w6;
            } else if (w6 > prevW + 16) {
              field[idx] = ((tierCode - 1) << 6) | w6;
            }
          }
        }
      }
    };

    // 1. Ingest MacroWorldGraph native 4-tier geodesic road segments 1:1
    const coreRoads = this.macroWorld?.roadSegments || [];
    for (let i = 0; i < coreRoads.length; i++) {
      const seg = coreRoads[i];
      const rtStr = String(seg.roadTier || seg.tier || '').toLowerCase();
      const st = String(seg.style || 'cobble').toLowerCase();
      let tier = Number(seg.tier) || 0;
      if (!tier) {
        if (rtStr === ROAD_TIERS.IMPERIAL_HIGHWAY || rtStr.includes('highway') || st === 'cobble' || st === 'ancient_stone_bridge') {
          tier = DISTANT_HORIZONS_ROAD_TIERS.IMPERIAL_HIGHWAY;
        } else if (rtStr === ROAD_TIERS.WAGON_ROAD || rtStr.includes('wagon') || rtStr.includes('caravan') || st === 'ancient_flagstone') {
          tier = DISTANT_HORIZONS_ROAD_TIERS.CARAVAN_WAGON_ROAD;
        } else if (rtStr === ROAD_TIERS.COUNTRY_LANE || rtStr.includes('lane') || rtStr.includes('country')) {
          tier = DISTANT_HORIZONS_ROAD_TIERS.RURAL_HORSE_TRACK;
        } else if (rtStr === ROAD_TIERS.WILD_FOOTPATH || rtStr.includes('foot') || rtStr.includes('trail') || st.includes('path')) {
          tier = DISTANT_HORIZONS_ROAD_TIERS.WILD_FOOTPATH;
        } else {
          tier = DISTANT_HORIZONS_ROAD_TIERS.RURAL_HORSE_TRACK;
        }
      }
      const hw = Number(seg.halfWidth) > 0
        ? Number(seg.halfWidth)
        : (tier === 1 ? 3.0 : tier === 2 ? 2.1 : tier === 3 ? 1.5 : 1.0);
      rasterizeSeg(seg.ax, seg.az, seg.bx, seg.bz, clamp(tier, 1, 4), hw);
    }

    // When MacroWorldGraph provides the complete continent-wide geodesic road network, do NOT invent synthetic roads!
    if (coreRoads.length >= 256) {
      this._horizonRoadSegments = segments;
      return;
    }

    // 2. Fallback only when no full MacroWorldGraph road network is present
    const nodes = [
      { id: 'hub_high_town', x: 174, z: -91, tierRank: 1, hostile: false },
      { id: 'hub_faction_keep', x: 145, z: 146, tierRank: 1, hostile: false },
      { id: 'hub_sunken_abbey', x: -148, z: 122, tierRank: 2, hostile: false },
      { id: 'hub_goblin_watch', x: -113, z: -101, tierRank: 3, hostile: false },
      { id: 'hub_abyss_cathedral', x: -13, z: -317, tierRank: 2, hostile: false },
    ];

    for (let i = 0; i < this._royalCitadelPlacements.length; i++) {
      const rc = this._royalCitadelPlacements[i];
      nodes.push({ id: rc.id, x: rc.wx, z: rc.wz, tierRank: 1, hostile: false });
    }

    for (let i = 0; i < this._citySkylineRecords.length; i++) {
      const c = this._citySkylineRecords[i];
      if (c.excludeOnly || c.isScenicLandmark) continue;
      // Avoid ocean-submerged road targets
      if (c.z > 685) continue;
      const tierRank = c.isHostile
        ? 4
        : c.isRoyalCapital
          ? 1
          : (c.settlementType === 'market_town' || c.settlementType === 'border_citadel')
            ? 2
            : c.settlementType === 'village' || c.settlementType === 'military_barracks'
              ? 3
              : 4;
      nodes.push({ id: c.id, x: c.x, z: c.z, tierRank, hostile: Boolean(c.isHostile) });
    }

    const connectedEdges = new Set();
    const mNoise = this.roadMeanderNoise;

    const addMeanderingRoadLink = (a, b, tierCode) => {
      const key = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
      if (connectedEdges.has(key)) return;
      connectedEdges.add(key);

      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 24.0 || dist > 980.0) return;

      const nx = -dz / dist;
      const nz = dx / dist;
      const steps = Math.max(6, Math.ceil(dist / 22.0));
      const amp1 = clamp(dist * (tierCode === 1 ? 0.085 : tierCode === 2 ? 0.115 : 0.145), 10.0, 68.0);
      const amp2 = amp1 * 0.38;
      const phase = ((hash2i(a.x | 0, b.z | 0, this.seedInt) & 0xff) / 255.0) * 6.283;
      const halfW = tierCode === 1 ? 2.85 : tierCode === 2 ? 2.15 : tierCode === 3 ? 1.55 : 1.15;

      let prevX = a.x;
      let prevZ = a.z;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const env = Math.sin(t * Math.PI);
        const lx = lerp(a.x, b.x, t);
        const lz = lerp(a.z, b.z, t);
        const nBend =
          mNoise.noise2D(lx * 0.0055 + 11.4, lz * 0.0055 - 7.9) * amp1 +
          Math.sin(t * Math.PI * 2.0 + phase) * amp2;
        let curX = lx + nx * nBend * env;
        let curZ = lz + nz * nBend * env;

        // Deflect away from active volcano cone core & southern pelagic ocean
        for (let v = 0; v < this._volcanoSites.length; v++) {
          const vol = this._volcanoSites[v];
          const vdx = curX - vol.x;
          const vdz = curZ - vol.z;
          const vd = Math.hypot(vdx, vdz);
          const minSafe = vol.outerRadiusM * 0.72;
          if (vd < minSafe && vd > 1e-3) {
            const push = (minSafe - vd) * env;
            curX += (vdx / vd) * push;
            curZ += (vdz / vd) * push;
          }
        }
        if (curZ > 675.0) {
          curZ = lerp(curZ, 668.0, env * 0.85);
        }

        rasterizeSeg(prevX, prevZ, curX, curZ, tierCode, halfW);
        prevX = curX;
        prevZ = curZ;
      }
    };

    // Connect each node to its nearest appropriate hubs so highways, caravan wagon roads, horse tracks & wild trails form an organic hierarchy
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      const candidates = [];
      for (let j = 0; j < nodes.length; j++) {
        if (i === j) continue;
        const b = nodes[j];
        const d = Math.hypot(b.x - a.x, b.z - a.z);
        if (d < 28.0 || d > 920.0) continue;
        // Avoid crossing directly through starter Mill Gorge (0,0) inner sanctuary
        if (distSqToSegment2D(0, 0, a.x, a.z, b.x, b.z) < 58.0 * 58.0) continue;
        candidates.push({ node: b, dist: d });
      }
      candidates.sort((u, v) => u.dist - v.dist);

      const maxLinks = a.hostile ? 1 : a.tierRank === 1 ? 3 : a.tierRank === 2 ? 2 : 1;
      let linked = 0;
      for (let k = 0; k < candidates.length && linked < maxLinks; k++) {
        const b = candidates[k].node;
        if (!a.hostile && b.hostile) continue;
        const tierCode = (a.hostile || b.hostile)
          ? DISTANT_HORIZONS_ROAD_TIERS.WILD_FOOTPATH
          : Math.max(a.tierRank, b.tierRank);
        addMeanderingRoadLink(a, b, clamp(tierCode, 1, 4));
        linked++;
      }
    }

    // Add a few scenic wilderness hunter footpaths spurring into hills & mirror lakes
    const spurTargets = [
      { id: 'spur_verdant_lake', x: 735, z: -105 },
      { id: 'spur_mesa_overlook', x: -755, z: 240 },
      { id: 'spur_frost_pass', x: 245, z: -725 },
    ];
    for (let s = 0; s < spurTargets.length; s++) {
      const sp = spurTargets[s];
      let best = null;
      let bestD = Infinity;
      for (let i = 0; i < nodes.length; i++) {
        if (nodes[i].hostile) continue;
        const d = Math.hypot(nodes[i].x - sp.x, nodes[i].z - sp.z);
        if (d < bestD) {
          bestD = d;
          best = nodes[i];
        }
      }
      if (best) {
        addMeanderingRoadLink(best, sp, DISTANT_HORIZONS_ROAD_TIERS.WILD_FOOTPATH);
      }
    }

    this._horizonRoadSegments = segments;
  }

  _sampleRoadRibbonField(wx, wz, stepXZ) {
    if (
      wx <= ROAD_FIELD_MIN_M ||
      wx >= -ROAD_FIELD_MIN_M ||
      wz <= ROAD_FIELD_MIN_M ||
      wz >= -ROAD_FIELD_MIN_M
    ) {
      return 0;
    }
    const fx = (wx - ROAD_FIELD_MIN_M) * ROAD_FIELD_INV_STEP;
    const fz = (wz - ROAD_FIELD_MIN_M) * ROAD_FIELD_INV_STEP;
    const ix = fx | 0;
    const iz = fz | 0;
    if (ix < 0 || ix >= ROAD_FIELD_DIM || iz < 0 || iz >= ROAD_FIELD_DIM) return 0;

    const field = this._roadRibbonField;
    if (stepXZ <= 2.0) {
      return field[iz * ROAD_FIELD_DIM + ix];
    }

    // Multi-tap max filter for coarser LOD2/LOD3 cells so imperial highways & wagon roads remain 100% continuous
    const span = stepXZ <= 4.0 ? 1 : 2;
    let bestPacked = 0;
    let bestScore = 0;
    const z0 = Math.max(0, iz - span);
    const z1 = Math.min(ROAD_FIELD_DIM - 1, iz + span);
    const x0 = Math.max(0, ix - span);
    const x1 = Math.min(ROAD_FIELD_DIM - 1, ix + span);
    for (let zz = z0; zz <= z1; zz++) {
      const rOff = zz * ROAD_FIELD_DIM;
      for (let xx = x0; xx <= x1; xx++) {
        const val = field[rOff + xx];
        if (val === 0) continue;
        const tier = (val >>> 6) + 1;
        if (stepXZ >= 4.0 && tier > 2) continue; // Only Tier 1 & Tier 2 major roads in coarse LOD3
        const w = val & 63;
        const score = (5 - tier) * 64 + w;
        if (score > bestScore) {
          bestScore = score;
          bestPacked = val;
        }
      }
    }
    return bestPacked;
  }

  /* ==========================================================================
   * Distant Procedural Settlements, Royal Capitals & Hostile Fortress Skylines
   * ======================================================================== */

  setSettlementExclusions(settlements = []) {
    this._ingestSettlementsAndSkylines(settlements);
    return this._settlementExclusions.length;
  }

  setDynamicArenaExclusions(zones = []) {
    if (!Array.isArray(zones)) return 0;
    const next = [];
    for (let i = 0; i < zones.length; i++) {
      const z = zones[i];
      if (!z) continue;
      const pad = Number.isFinite(Number(z.pad)) ? Number(z.pad) : 2.0;
      if (Number.isFinite(Number(z.cx)) && Number.isFinite(Number(z.cz)) && Number.isFinite(Number(z.radius))) {
        const cx = Number(z.cx);
        const cz = Number(z.cz);
        const r = Math.max(4.0, Number(z.radius) + pad + 8.0);
        next.push({ id: String(z.id || `arena_${i}`), x: cx, z: cz, radius: r, isCircle: true });
      } else if (
        Number.isFinite(Number(z.minX)) &&
        Number.isFinite(Number(z.maxX)) &&
        Number.isFinite(Number(z.minZ)) &&
        Number.isFinite(Number(z.maxZ))
      ) {
        const minX = Math.min(Number(z.minX), Number(z.maxX)) - pad - 3.0;
        const maxX = Math.max(Number(z.minX), Number(z.maxX)) + pad + 3.0;
        const minZ = Math.min(Number(z.minZ), Number(z.maxZ)) - pad - 3.0;
        const maxZ = Math.max(Number(z.minZ), Number(z.maxZ)) + pad + 3.0;
        const cx = 0.5 * (minX + maxX);
        const cz = 0.5 * (minZ + maxZ);
        const r = 0.5 * Math.hypot(maxX - minX, maxZ - minZ);
        next.push({ id: String(z.id || `box_${i}`), x: cx, z: cz, radius: r, minX, maxX, minZ, maxZ, isCircle: false });
      }
    }
    const sig = next
      .map((e) => `${e.id}:${Math.round(e.x)}:${Math.round(e.z)}:${Math.round(e.radius)}`)
      .sort()
      .join('|');
    if (sig !== this._dynamicArenaExclSig) {
      const combinedChanged = [...(this._dynamicArenaExclusions || []), ...next];
      this._dynamicArenaExclusions = next;
      this._dynamicArenaExclSig = sig;
      if (combinedChanged.length > 0) {
        this._invalidateCachedChunksOverlappingCities(combinedChanged);
        if (Array.isArray(this._activeChunksByRing)) {
          for (let r = 0; r < this._activeChunksByRing.length; r++) {
            if (Array.isArray(this._activeChunksByRing[r])) {
              this._activeChunksByRing[r].length = 0;
            }
            if (this._ringDirty) this._ringDirty[r] = true;
            if (this._ringNeedsFullRepack) this._ringNeedsFullRepack[r] = true;
          }
        }
        this._waterDirty = true;
        this._lastPlanSignature = '';
      }
    }
    return this._dynamicArenaExclusions ? this._dynamicArenaExclusions.length : 0;
  }

  setKingdomSettlements(settlements = [], loadedIds = null) {
    const changed = this._ingestSettlementsAndSkylines(settlements);
    if (changed) {
      this._rebuildTerritoryInfluenceSources();
      this._rebuildFourTierRoadRibbonField();
    }
    if (loadedIds) {
      this.syncLoadedSettlementIds(loadedIds);
    }
    return this._citySkylineRecords.length;
  }

  syncLoadedSettlementIds(loadedIds) {
    const nextSet = new Set();
    if (loadedIds && typeof loadedIds[Symbol.iterator] === 'function') {
      for (const id of loadedIds) {
        if (id) nextSet.add(String(id));
      }
    }
    const sig = Array.from(nextSet).sort().join('|');
    if (sig === this._loadedSettlementSig) return false;

    const flippedCities = [];
    for (const city of this._citySkylineRecords) {
      if (this._loadedSettlementIds.has(city.id) !== nextSet.has(city.id)) {
        flippedCities.push(city);
      }
    }

    this._loadedSettlementIds = nextSet;
    this._loadedSettlementSig = sig;

    if (flippedCities.length > 0) {
      this._invalidateCachedChunksOverlappingCities(flippedCities);
      this._lastPlanSignature = '';
    }
    return true;
  }

  _invalidateCachedChunksOverlappingCities(cities) {
    if (this._chunkGeometryCache.size === 0 || cities.length === 0) return;
    for (const [key, entry] of Array.from(this._chunkGeometryCache.entries())) {
      const pad = 22.0;
      for (let i = 0; i < cities.length; i++) {
        const c = cities[i];
        const r = (c.blightRadius || c.radius || 40) + pad;
        if (
          entry.maxX >= c.x - r &&
          entry.minX <= c.x + r &&
          entry.maxZ >= c.z - r &&
          entry.minZ <= c.z + r
        ) {
          this._chunkGeometryCache.delete(key);
          break;
        }
      }
    }
  }

  _detectIsHostileRecord(raw, spec, settlementType, polityId) {
    if (Boolean(raw.isHostile || spec.isHostile)) return true;
    const align = String(raw.alignment || spec.alignment || raw.factionType || '').toLowerCase();
    if (align === 'hostile' || align === 'dark' || align === 'corrupted' || align === 'enemy') return true;
    if (
      settlementType.includes('hostile') ||
      settlementType.includes('obsidian') ||
      settlementType.includes('necropolis') ||
      settlementType.includes('stockade') ||
      settlementType.includes('bandit') ||
      settlementType.includes('cult') ||
      settlementType.includes('dark_fortress')
    ) {
      return true;
    }
    if (polityId.includes('hostile') || polityId.includes('obsidian') || polityId.includes('blight')) {
      return true;
    }
    return false;
  }

  _ingestSettlementsAndSkylines(settlements = []) {
    if (!Array.isArray(settlements)) return false;
    let addedOrChanged = false;

    for (let i = 0; i < settlements.length; i++) {
      const raw = settlements[i];
      if (!raw) continue;
      const spec = raw.proceduralSpec || raw;
      const id = String(raw.id || spec.id || `settlement_${i}`);
      if (id === 'anchor_mill_gorge') {
        if (!this._cityRecordById.has(id)) {
          const x = Number(raw.x ?? raw.worldPos?.x ?? 0);
          const z = Number(raw.z ?? raw.worldPos?.z ?? 0);
          const r = Number(raw.footprintRadius ?? raw.radius ?? 54);
          this._settlementExclusions.push({ id, x, z, radius: r });
          this._cityRecordById.set(id, { id, x, z, radius: r, excludeOnly: true });
        }
        continue;
      }

      const x = Number(raw.x ?? raw.worldPos?.x ?? spec.worldPos?.x);
      const z = Number(raw.z ?? raw.worldPos?.z ?? spec.worldPos?.z);
      const r = Number(raw.footprintRadius ?? raw.radius ?? spec.footprintRadius ?? 38);
      if (!Number.isFinite(x) || !Number.isFinite(z) || !Number.isFinite(r) || r <= 4) continue;

      const settlementType = String(spec.settlementType || raw.settlementType || raw.category || raw.tier || 'village').toLowerCase();
      const subtype = String(spec.subtype || raw.subtype || '').toLowerCase();
      let polityId = String(spec.polityId || raw.polityId || raw.factionId || 'default_polity');
      const prosperityState = String(spec.prosperityState || raw.prosperityState || 'prosperous').toLowerCase();
      const isScenicLandmark = Boolean(raw.isScenicLandmark || spec.isScenicLandmark || settlementType.startsWith('scenic_'));
      const scenicLandmarkType = isScenicLandmark
        ? (String(raw.scenicLandmarkType || spec.scenicLandmarkType || this._resolveScenicLandmarkSkylineType({ ...spec, ...raw }) || 'scenic_dutch_windmill'))
        : '';
      const isHostile = !isScenicLandmark && this._detectIsHostileRecord(raw, spec, settlementType, polityId);
      const detectedNeutralArch = (!isHostile && !isScenicLandmark) ? this._resolveNeutralArchetypeKey({ ...spec, ...raw }) : '';
      const isNeutralSanctuary =
        !isHostile &&
        !isScenicLandmark &&
        (Boolean(raw.isNeutralSanctuary || spec.isNeutralSanctuary || raw.isNeutral || spec.isNeutral) ||
          String(raw.alignment || spec.alignment || '').toLowerCase() === 'neutral' ||
          settlementType.includes('neutral') ||
          settlementType.includes('sanctuary') ||
          polityId.toLowerCase().startsWith('neutral_') ||
          Boolean(detectedNeutralArch));
      const neutralArchetype = isNeutralSanctuary
        ? (detectedNeutralArch || 'halfling_windmill_millstead')
        : '';
      if (isNeutralSanctuary && !POLITY_SKYLINE_PALETTES[polityId]) {
        polityId = this._mapArchetypeToNeutralPolity(neutralArchetype);
      }
      const isRoyalCapital =
        !isHostile &&
        !isNeutralSanctuary &&
        !isScenicLandmark &&
        (Boolean(spec.isRoyalCapital || raw.isRoyalCapital) ||
          String(raw.tier || '').toLowerCase() === 'royal_capital' ||
          settlementType === 'grand_city' ||
          settlementType === 'royal_capital' ||
          r >= 64);

      const prev = this._cityRecordById.get(id);
      if (prev && !prev.excludeOnly && prev.prosperityState === prosperityState && Math.abs(prev.x - x) < 0.5) {
        continue;
      }

      const baseSampleY = Number(raw.y ?? raw.baseY ?? raw.worldPos?.y ?? spec.worldPos?.y);
      const y = Number.isFinite(baseSampleY) ? baseSampleY : this._sampleRawElevationOnly(x, z);

      if (!prev) {
        this._settlementExclusions.push({ id, x, z, radius: r, isHostile });
      }

      if (isHostile) {
        const domainRadius = Number(raw.domainRadius || raw.blightRadius || spec.blightRadius || Math.max(115.0, r * 2.8));
        const blightRadius = Number(raw.blightRadius || spec.blightRadius || domainRadius * 1.35);
        const blightCode = Number(raw.blightCode) || this._mapHostileFactionToBlightCode(polityId, settlementType);
        const existingHz = this._hostileTerritoryZones.findIndex((hz) => hz.id === id);
        const hzRec = { id, factionId: raw.factionId || polityId, x, z, radius: r, domainRadius, blightRadius, blightCode };
        if (existingHz >= 0) this._hostileTerritoryZones[existingHz] = hzRec;
        else this._hostileTerritoryZones.push(hzRec);
      }

      const cityRec = this._compileDistantCityVoxelSkyline({
        id,
        nameZh: String(raw.nameZh || spec.name || raw.name || id),
        x,
        y,
        z,
        radius: r,
        settlementType,
        subtype,
        neutralArchetype,
        scenicLandmarkType,
        polityId,
        prosperityState,
        isRoyalCapital,
        isNeutralSanctuary,
        isScenicLandmark,
        isHostile,
        blightRadius: isHostile ? Number(raw.blightRadius || Math.max(115.0, r * 2.8)) : 0,
      });

      this._cityRecordById.set(id, cityRec);
      const existingIdx = this._citySkylineRecords.findIndex((c) => c.id === id);
      if (existingIdx >= 0) {
        this._citySkylineRecords[existingIdx] = cityRec;
      } else {
        this._citySkylineRecords.push(cityRec);
      }
      if (isNeutralSanctuary) {
        const nIdx = this._neutralSanctuaryRecords.findIndex((n) => n.id === id);
        if (nIdx >= 0) this._neutralSanctuaryRecords[nIdx] = cityRec;
        else this._neutralSanctuaryRecords.push(cityRec);
      }
      if (isScenicLandmark) {
        const sIdx = this._scenicSkylineRecords.findIndex((n) => n.id === id);
        if (sIdx >= 0) this._scenicSkylineRecords[sIdx] = cityRec;
        else this._scenicSkylineRecords.push(cityRec);
      }
      addedOrChanged = true;
    }

    if (addedOrChanged) {
      this._rebuildTerritoryInfluenceSources();
      if (this._chunkGeometryCache.size > 0) {
        this._invalidateCachedChunksOverlappingCities(this._citySkylineRecords);
        this._lastPlanSignature = '';
      }
    }
    return addedOrChanged;
  }

  _compileDistantCityVoxelSkyline(cityMeta) {
    const {
      id,
      nameZh,
      x,
      y,
      z,
      radius,
      settlementType,
      subtype = '',
      neutralArchetype = '',
      scenicLandmarkType = '',
      polityId,
      prosperityState,
      isRoyalCapital,
      isNeutralSanctuary = false,
      isScenicLandmark = false,
      isHostile,
      blightRadius = 0,
    } = cityMeta;

    const defaultPal = isHostile ? POLITY_SKYLINE_PALETTES.hostile_obsidian_pact : POLITY_SKYLINE_PALETTES.default_polity;
    const pal = POLITY_SKYLINE_PALETTES[polityId] || defaultPal;
    const isRuined = prosperityState === 'ruined';
    const blocks = [];
    const baseY = Math.round(y * 2.0) * 0.5;
    const footDown = 4.0;
    const hSeed = hash2i(x | 0, z | 0, this.seedInt);
    const heightVar = 0.88 + ((hSeed & 0xff) / 255.0) * 0.32;

    const pushBox = (lx0, ly0, lz0, lx1, ly1, lz1, topHex, wallHex, role = ROLE_ROCK_STONE, matKind = 0.0) => {
      const wx0 = x + lx0;
      const wz0 = z + lz0;
      const wx1 = x + lx1;
      const wz1 = z + lz1;
      blocks.push({
        cx: (wx0 + wx1) * 0.5,
        cz: (wz0 + wz1) * 0.5,
        x0: wx0,
        y0: baseY + ly0,
        z0: wz0,
        x1: wx1,
        y1: baseY + ly1,
        z1: wz1,
        topHex,
        wallHex,
        role,
        matKind,
      });
    };

    if (isHostile) {
      // 5 Distinct Hostile Dark Stronghold Skylines aligned with MacroWorldGraph Hostile Domains
      const isStockade = settlementType.includes('stockade') || settlementType.includes('orc') || settlementType.includes('bandit');
      const isSunkenAbbey = settlementType.includes('abbey') || settlementType.includes('necropolis') || polityId.includes('sunken_bell');
      const isFrostCitadel = settlementType.includes('frostbone') || polityId.includes('frostbone');
      const isPirateFort = settlementType.includes('blacksail') || settlementType.includes('sea_fort') || polityId.includes('blacksail');
      const hostFoot = isPirateFort ? 7.5 : 6.0;
      const wHalf = clamp(radius * 0.62, 19.0, 32.0);

      // Outer dark ramparts with deep foundation skirt so cliff/reef strongholds never float
      const wallH = (isStockade ? 6.2 : isPirateFort ? 5.8 : 7.6) * heightVar;
      for (const side of [-1, 1]) {
        pushBox(-wHalf, -hostFoot, side * wHalf - 1.5, -4.8, wallH, side * wHalf + 1.5, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
        pushBox(4.8, -hostFoot, side * wHalf - 1.5, wHalf, wallH, side * wHalf + 1.5, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
        pushBox(side * wHalf - 1.5, -hostFoot, -wHalf, side * wHalf + 1.5, wallH, -4.8, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
        pushBox(side * wHalf - 1.5, -hostFoot, 4.8, side * wHalf + 1.5, wallH, wHalf, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
      }

      // 4 Corner Spiked Bastion Pylons (snow-mantled and low-profile in alpine permafrost citadels)
      for (const sx of [-wHalf, wHalf]) {
        for (const sz of [-wHalf, wHalf]) {
          const bH = (isFrostCitadel ? 9.5 : isStockade ? 13.5 : isPirateFort ? 12.5 : 17.0) * heightVar;
          const capTopHex = isFrostCitadel ? ALPINE_SNOW_BLOCKS[1] : pal.wallHex;
          const roofTopHex = isFrostCitadel ? ALPINE_SNOW_BLOCKS[2] : pal.roofHex;
          pushBox(sx - 3.0, -hostFoot, sz - 3.0, sx + 3.0, bH, sz + 3.0, capTopHex, pal.plinthHex, ROLE_ROCK_STONE);
          pushBox(sx - 1.8, bH, sz - 1.8, sx + 1.8, bH + 2.8, sz + 1.8, roofTopHex, pal.wallHex, isFrostCitadel ? ROLE_ROCK_STONE : ROLE_STRUCTURE_ROOF);
          if (!isFrostCitadel) {
            pushBox(sx - 1.1, bH + 2.8, sz - 1.1, sx + 1.1, bH + 4.2, sz + 1.1, pal.finialHex, pal.accentHex, ROLE_VOLCANIC_EMBER, 1.0);
          }
        }
      }

      if (isStockade) {
        // Redfang Orc Legion: Iron-Spiked War Hall & Twin Smoky Beacon Watchtowers
        pushBox(-11.0, -hostFoot, -8.5, 11.0, 10.5 * heightVar, 8.5, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushBox(-12.0, 10.5 * heightVar, -9.2, 12.0, 13.2 * heightVar, 9.2, pal.roofHex, pal.accentHex, ROLE_STRUCTURE_ROOF);
        for (const [tx, tz, th] of [[-7.5, -3.0, 26.5 * heightVar], [7.5, 3.5, 22.0 * heightVar]]) {
          pushBox(tx - 3.0, -hostFoot, tz - 3.0, tx + 3.0, th, tz + 3.0, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
          pushBox(tx - 3.8, th, tz - 3.8, tx + 3.8, th + 2.2, tz + 3.8, pal.roofHex, pal.accentHex, ROLE_STRUCTURE_ROOF);
          pushBox(tx - 1.5, th + 2.2, tz - 1.5, tx + 1.5, th + 3.9, tz + 1.5, 0xd97828, 0x9e5324, ROLE_VOLCANIC_EMBER, 1.0);
        }
      } else if (isSunkenAbbey) {
        // Sunken Bell Scourge: Ruined Ossuary Nave & Tall Blighted Bell-Tower
        pushBox(-12.0, -hostFoot, -7.0, 8.0, 11.5 * heightVar, 7.0, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushBox(-12.6, 11.5 * heightVar, -7.6, 8.6, 14.8 * heightVar, 7.6, pal.roofHex, pal.accentHex, ROLE_STRUCTURE_ROOF);
        pushBox(5.5, -hostFoot, -5.2, 14.5, 29.0 * heightVar, 5.2, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushBox(6.8, 29.0 * heightVar, -3.8, 13.2, 36.5 * heightVar, 3.8, pal.roofHex, pal.wallHex, ROLE_STRUCTURE_ROOF);
        pushBox(8.6, 36.5 * heightVar, -1.8, 11.4, 41.0 * heightVar, 1.8, pal.finialHex, pal.accentHex, ROLE_VOLCANIC_EMBER, 1.0);
      } else if (isFrostCitadel) {
        // Frostbone Troll Clan: Snow-Mantled Permafrost Rib-Arch Cavern (low alpine profile blended into glacier snow)
        pushBox(-11.5, -hostFoot, -9.5, 11.5, 7.8 * heightVar, 9.5, ALPINE_SNOW_BLOCKS[1], FROSTSPINE_CLIFF_BLOCKS[2], ROLE_ROCK_STONE);
        pushBox(-7.5, 7.8 * heightVar, -7.5, 7.5, 13.2 * heightVar, 7.5, ALPINE_SNOW_BLOCKS[2], FROSTSPINE_CLIFF_BLOCKS[3], ROLE_ROCK_STONE);
        for (const ribX of [-9.0, -3.5, 3.5, 9.0]) {
          pushBox(ribX - 1.1, 4.5 * heightVar, -10.5, ribX + 1.1, 12.0 * heightVar, 10.5, ALPINE_SNOW_BLOCKS[2], 0xb8cade, ROLE_ROCK_STONE);
        }
      } else if (isPirateFort) {
        // Blacksail Pirate Fleet: Reef Sea-Fort Quay, Black Mast Keep & False Lighthouse Beacon
        pushBox(-15.0, -hostFoot, -10.0, 15.0, 3.2, 12.0, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
        pushBox(-11.0, 3.2, -7.5, 6.0, 12.5 * heightVar, 6.5, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushBox(-11.8, 12.5 * heightVar, -8.2, 6.8, 15.2 * heightVar, 7.2, pal.roofHex, pal.accentHex, ROLE_STRUCTURE_ROOF);
        // Tall False-Beacon Reef Lighthouse Tower
        pushBox(8.0, -hostFoot, 3.0, 14.5, 26.5 * heightVar, 9.5, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushBox(7.4, 26.5 * heightVar, 2.4, 15.1, 28.6 * heightVar, 10.1, pal.roofHex, pal.accentHex, ROLE_STRUCTURE_ROOF);
        pushBox(9.2, 28.6 * heightVar, 4.2, 13.3, 32.8 * heightVar, 8.3, pal.finialHex, pal.accentHex, ROLE_VOLCANIC_EMBER, 1.0);
      } else {
        // Cinder Volcano Cult: Cold Jagged Obsidian Dread-Spire rising 38m..48m on the NE Volcano Flank
        const spireH1 = 16.0 * heightVar;
        const spireH2 = 28.0 * heightVar;
        const spireH3 = 38.5 * heightVar;
        const spireH4 = 46.5 * heightVar;
        pushBox(-10.5, -hostFoot, -10.5, 10.5, spireH1, 10.5, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
        pushBox(-7.2, spireH1, -7.2, 7.2, spireH2, 7.2, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushBox(-9.6, spireH1 * 0.6, -1.8, -7.2, spireH2 * 0.92, 1.8, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
        pushBox(7.2, spireH1 * 0.6, -1.8, 9.6, spireH2 * 0.92, 1.8, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
        pushBox(-1.8, spireH1 * 0.6, -9.6, 1.8, spireH2 * 0.92, -7.2, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
        pushBox(-1.8, spireH1 * 0.6, 7.2, 1.8, spireH2 * 0.92, 9.6, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
        pushBox(-4.4, spireH2, -4.4, 4.4, spireH3, 4.4, pal.roofHex, pal.wallHex, ROLE_STRUCTURE_ROOF, 0.8);
        pushBox(-2.1, spireH3, -2.1, 2.1, spireH4, 2.1, pal.finialHex, pal.accentHex, ROLE_VOLCANIC_EMBER, 1.0);
      }

      return {
        id,
        nameZh,
        x,
        y: baseY,
        z,
        radius,
        blightRadius,
        acropolisRadius: radius * 0.76,
        settlementType,
        polityId,
        prosperityState,
        isRoyalCapital: false,
        isHostile: true,
        excludeOnly: false,
        blocks,
      };
    }

    const pickHarmoniousRoof = (salt = 0) => {
      const m = (hSeed + salt * 37) & 7;
      if (m <= 3) return pal.roofHex;
      if (m <= 5) return pal.accentHex;
      return pal.secondaryRoofHex || HARMONIOUS_DISTANT_ROOF_PALETTES.darkTimberShingle;
    };

    // Emits a 3-tier stepped pitched gable roof + ridge beam instead of a flat slab so distant skylines show crisp roof pitches
    const pushSteppedGableRoof = (lx0, lz0, lx1, lz1, eaveY, ridgeH, axis = 'x', mainHex = pal.roofHex, ridgeHex = pal.accentHex) => {
      const tiers = ridgeH >= 2.6 ? 3 : 2;
      const tierH = ridgeH / tiers;
      for (let t = 0; t < tiers; t++) {
        const inset = t / (tiers + 0.35);
        const y0 = eaveY + t * tierH;
        const y1 = eaveY + (t + 1) * tierH;
        const isTop = t === tiers - 1;
        if (axis === 'x') {
          const halfSpan = (lz1 - lz0) * 0.5;
          const curHalf = Math.max(0.45, halfSpan * (1.0 - inset * 0.78));
          const cz = (lz0 + lz1) * 0.5;
          pushBox(lx0 - 0.35, y0, cz - curHalf, lx1 + 0.35, y1, cz + curHalf, isTop ? ridgeHex : mainHex, mainHex, ROLE_STRUCTURE_ROOF);
        } else {
          const halfSpan = (lx1 - lx0) * 0.5;
          const curHalf = Math.max(0.45, halfSpan * (1.0 - inset * 0.78));
          const cx = (lx0 + lx1) * 0.5;
          pushBox(cx - curHalf, y0, lz0 - 0.35, cx + curHalf, y1, lz1 + 0.35, isTop ? ridgeHex : mainHex, mainHex, ROLE_STRUCTURE_ROOF);
        }
      }
    };

    if (isScenicLandmark) {
      const sType = scenicLandmarkType || 'scenic_dutch_windmill';
      const terraHex = HARMONIOUS_DISTANT_ROOF_PALETTES.terracottaTile;
      const slateHex = HARMONIOUS_DISTANT_ROOF_PALETTES.weatheredSlate;
      const shingleHex = HARMONIOUS_DISTANT_ROOF_PALETTES.darkTimberShingle;
      const verdigrisHex = HARMONIOUS_DISTANT_ROOF_PALETTES.patinaVerdigris;

      if (sType === 'scenic_coastal_lighthouse') {
        // Tapered Banded Coastal Headland Lighthouse (31m) + Glowing Fresnel Lantern + Keeper Cottage
        pushBox(-5.8, -footDown - 2.0, -5.8, 5.8, 2.2, 5.8, pal.plinthHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushBox(-3.6, 2.2, -3.6, 3.6, 10.2 * heightVar, 3.6, 0xd8d1c3, pal.wallHex, ROLE_ROCK_STONE);
        pushBox(-3.2, 10.2 * heightVar, -3.2, 3.2, 16.4 * heightVar, 3.2, terraHex, terraHex, ROLE_ROCK_STONE);
        pushBox(-2.8, 16.4 * heightVar, -2.8, 2.8, 22.8 * heightVar, 2.8, 0xe2dcd0, pal.wallHex, ROLE_ROCK_STONE);
        // Corbelled stone watch gallery + glowing Fresnel beacon + verdigris conical cap
        pushBox(-3.5, 22.8 * heightVar, -3.5, 3.5, 24.4 * heightVar, 3.5, slateHex, pal.plinthHex, ROLE_STRUCTURE_ROOF);
        pushBox(-2.1, 24.4 * heightVar, -2.1, 2.1, 28.0 * heightVar, 2.1, 0xffcf6e, 0xffaa3b, ROLE_VOLCANIC_EMBER, 1.0);
        pushBox(-2.5, 28.0 * heightVar, -2.5, 2.5, 29.8 * heightVar, 2.5, verdigrisHex, slateHex, ROLE_STRUCTURE_ROOF);
        pushBox(-0.8, 29.8 * heightVar, -0.8, 0.8, 32.4 * heightVar, 0.8, pal.finialHex, verdigrisHex, ROLE_STRUCTURE_ROOF, 1.0);
        // Keeper's pitched-roof annex cottage
        pushBox(3.4, -footDown, -3.2, 9.6, 5.2 * heightVar, 2.8, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushSteppedGableRoof(3.4, -3.2, 9.6, 2.8, 5.2 * heightVar, 2.5 * heightVar, 'x', terraHex, shingleHex);
      } else if (sType === 'scenic_astrolabe_mage_tower') {
        // V18 Isekai Astrolabe Magitek Observatory Tower (异界星盘魔导高塔: 31m Stepped Tower + Verdigris Dome + Brass Armillary Cross)
        const brassHex = 0xc9a34e;
        const starCoreHex = 0xf0d27a;
        pushBox(-6.2, -footDown - 2.2, -6.2, 6.2, 2.6, 6.2, pal.plinthHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushBox(-4.2, 2.6, -4.2, 4.2, 11.4 * heightVar, 4.2, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushBox(-3.6, 11.4 * heightVar, -3.6, 3.6, 19.2 * heightVar, 3.6, 0xd8d2c5, pal.wallHex, ROLE_ROCK_STONE);
        // Cantilevered Timber & Weathered-Slate Astronomer Balcony Gallery
        pushBox(-4.8, 19.2 * heightVar, -4.8, 4.8, 21.0 * heightVar, 4.8, slateHex, shingleHex, ROLE_STRUCTURE_ROOF);
        // Patina Verdigris Observatory Dome + Orthogonal Brass Armillary Rings & Glowing Astral Core
        pushBox(-3.2, 21.0 * heightVar, -3.2, 3.2, 24.4 * heightVar, 3.2, verdigrisHex, verdigrisHex, ROLE_STRUCTURE_ROOF);
        pushBox(-5.6, 25.8 * heightVar, -0.75, 5.6, 27.3 * heightVar, 0.75, brassHex, shingleHex, ROLE_STRUCTURE_ROOF, 0.85);
        pushBox(-0.75, 23.8 * heightVar, -5.6, 0.75, 29.4 * heightVar, 5.6, brassHex, shingleHex, ROLE_STRUCTURE_ROOF, 0.85);
        pushBox(-1.45, 25.4 * heightVar, -1.45, 1.45, 28.2 * heightVar, 1.45, starCoreHex, brassHex, ROLE_VOLCANIC_EMBER, 1.0);
        pushBox(-0.65, 29.4 * heightVar, -0.65, 0.65, 32.0 * heightVar, 0.65, brassHex, verdigrisHex, ROLE_STRUCTURE_ROOF, 1.0);
        // Adjoining Scholar Scriptorium Wing
        pushBox(4.0, -footDown - 1.5, -3.4, 10.4, 5.8 * heightVar, 3.0, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushSteppedGableRoof(4.0, -3.4, 10.4, 3.0, 5.8 * heightVar, 2.7 * heightVar, 'x', slateHex, shingleHex);
      } else if (sType === 'scenic_leyline_amethyst_obelisk') {
        // V18 Leyline Resonance Amethyst Monolith (魔脉紫晶方尖碑: Columnar Basalt Plinth + Faceted Royal-Amethyst Obelisk + Hovering Runic Ring)
        const basaltDark = 0x35333b;
        const basaltMid = 0x47444f;
        const amyDeep = 0x5c407d;
        const amyMid = 0x7b5aa3;
        const amyCrown = 0x9b77c4;
        const amyGlow = 0xc7a2f0;
        pushBox(-6.0, -footDown - 2.2, -6.0, 6.0, 2.4, 6.0, basaltMid, basaltDark, ROLE_ROCK_STONE);
        pushBox(-3.8, 2.4, -3.8, 3.8, 4.6 * heightVar, 3.8, basaltDark, basaltMid, ROLE_ROCK_STONE);
        for (const px of [-4.6, 4.6]) {
          for (const pz of [-4.6, 4.6]) {
            pushBox(px - 1.1, 2.4, pz - 1.1, px + 1.1, 7.6 * heightVar, pz + 1.1, basaltMid, basaltDark, ROLE_ROCK_STONE);
            pushBox(px - 0.7, 7.6 * heightVar, pz - 0.7, px + 0.7, 9.2 * heightVar, pz + 0.7, amyCrown, amyMid, ROLE_VOLCANIC_EMBER, 0.9);
          }
        }
        // Multi-tier tapered faceted amethyst crystal monolith
        pushBox(-2.4, 4.6 * heightVar, -2.4, 2.4, 12.6 * heightVar, 2.4, amyDeep, amyDeep, ROLE_ROCK_STONE, 0.45);
        pushBox(-1.85, 12.6 * heightVar, -1.85, 1.85, 19.6 * heightVar, 1.85, amyMid, amyDeep, ROLE_ROCK_STONE, 0.55);
        pushBox(-1.25, 19.6 * heightVar, -1.25, 1.25, 24.8 * heightVar, 1.25, amyCrown, amyMid, ROLE_STRUCTURE_ROOF, 0.75);
        pushBox(-0.70, 24.8 * heightVar, -0.70, 0.70, 27.6 * heightVar, 0.70, amyGlow, amyCrown, ROLE_VOLCANIC_EMBER, 1.0);
        // Hovering Orthogonal Runic Stone & Antique-Bronze Guard Ring around mid-shaft
        const ringY0 = 13.4 * heightVar;
        const ringY1 = 15.0 * heightVar;
        pushBox(-4.6, ringY0, -4.6, 4.6, ringY1, -3.4, basaltMid, 0xa88948, ROLE_STRUCTURE_ROOF, 0.7);
        pushBox(-4.6, ringY0, 3.4, 4.6, ringY1, 4.6, basaltMid, 0xa88948, ROLE_STRUCTURE_ROOF, 0.7);
        pushBox(-4.6, ringY0, -3.4, -3.4, ringY1, 3.4, basaltMid, 0xa88948, ROLE_STRUCTURE_ROOF, 0.7);
        pushBox(3.4, ringY0, -3.4, 4.6, ringY1, 3.4, basaltMid, 0xa88948, ROLE_STRUCTURE_ROOF, 0.7);
      } else if (sType === 'scenic_guild_twin_spire_belltower' || sType === 'scenic_caravan_relay_hostelry') {
        // V18 Adventurers Guild Twin-Spire Belltower & Grand Relay Hall (公会双尖钟楼: Nave + Skybridge + Symmetric Twin Slate Bell-Spires)
        pushBox(-10.6, -footDown - 2.0, -6.4, 10.6, 2.0, 6.4, pal.plinthHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushBox(-9.2, 2.0, -4.8, 9.2, 8.6 * heightVar, 4.8, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushSteppedGableRoof(-9.2, -4.8, 9.2, 4.8, 8.6 * heightVar, 3.4 * heightVar, 'x', terraHex, shingleHex);
        // Elevated Covered Timber-and-Slate Skybridge linking the Twin Belltowers
        pushBox(-4.4, 13.8 * heightVar, -1.8, 4.4, 16.0 * heightVar, 1.8, shingleHex, pal.wallHex, ROLE_STRUCTURE_ROOF);
        for (const tx of [-6.4, 6.4]) {
          pushBox(tx - 2.7, 2.0, -2.7, tx + 2.7, 18.6 * heightVar, 2.7, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
          // Warm Bronze-Lit Belfry Lantern Chamber
          pushBox(tx - 2.2, 18.6 * heightVar, -2.2, tx + 2.2, 21.2 * heightVar, 2.2, 0xffca6b, shingleHex, ROLE_VOLCANIC_EMBER, 1.0);
          // 3-Tier Stepped Weathered-Slate Needle Spire + Gilt Finial
          pushBox(tx - 3.1, 21.2 * heightVar, -3.1, tx + 3.1, 23.6 * heightVar, 3.1, slateHex, slateHex, ROLE_STRUCTURE_ROOF);
          pushBox(tx - 2.0, 23.6 * heightVar, -2.0, tx + 2.0, 26.8 * heightVar, 2.0, HARMONIOUS_DISTANT_ROOF_PALETTES.weatheredSlateDeep, slateHex, ROLE_STRUCTURE_ROOF);
          pushBox(tx - 0.85, 26.8 * heightVar, -0.85, tx + 0.85, 30.2 * heightVar, 0.85, pal.finialHex, slateHex, ROLE_STRUCTURE_ROOF, 1.0);
        }
      } else if (sType === 'scenic_valley_viaduct_watchtower' || sType === 'scenic_highway_toll_watchtower') {
        // Multi-Pier Stone Viaduct Aqueduct Span & Stepped-Spire Highway Toll Watchtower
        for (const px of [-9.5, -2.5, 4.5]) {
          pushBox(px - 1.8, -footDown - 2.5, -2.4, px + 1.8, 9.6 * heightVar, 2.4, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
        }
        pushBox(-12.5, 9.6 * heightVar, -2.8, 8.0, 12.2 * heightVar, 2.8, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
        // Flanking Ashlar Toll Watchtower with Stepped Slate Spire
        pushBox(6.2, -footDown - 1.5, -3.6, 12.6, 17.6 * heightVar, 3.6, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushBox(5.6, 17.6 * heightVar, -4.2, 13.2, 19.4 * heightVar, 4.2, shingleHex, pal.plinthHex, ROLE_STRUCTURE_ROOF);
        pushBox(6.8, 19.4 * heightVar, -3.0, 12.0, 22.4 * heightVar, 3.0, slateHex, slateHex, ROLE_STRUCTURE_ROOF);
        pushBox(8.4, 22.4 * heightVar, -1.4, 10.4, 25.6 * heightVar, 1.4, terraHex, slateHex, ROLE_STRUCTURE_ROOF);
      } else {
        // Tapered Four-Sail Dutch Smock Windmill + Crisp Orthogonal Sail Cross + Granary Barn
        const sailHex = 0xebe4d4;
        pushBox(-4.6, -footDown, -4.6, 4.6, 5.4 * heightVar, 4.6, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
        pushBox(-3.6, 5.4 * heightVar, -3.6, 3.6, 15.2 * heightVar, 3.6, shingleHex, shingleHex, ROLE_ROCK_STONE);
        pushBox(-4.1, 15.2 * heightVar, -4.1, 4.1, 18.2 * heightVar, 4.1, slateHex, shingleHex, ROLE_STRUCTURE_ROOF);
        const hubY = 13.8 * heightVar;
        // Bold 22m-span horizontal & vertical windmill sail blades clearly recognizable on distant ridgelines
        pushBox(-11.4, hubY - 1.05, 3.8, 11.4, hubY + 1.05, 5.1, sailHex, shingleHex, ROLE_STRUCTURE_ROOF);
        pushBox(-1.05, hubY - 10.4, 3.8, 1.05, hubY + 10.4, 5.1, sailHex, shingleHex, ROLE_STRUCTURE_ROOF);
        pushBox(-1.6, hubY - 1.6, 3.6, 1.6, hubY + 1.6, 5.4, shingleHex, shingleHex, ROLE_ROCK_STONE);
        // Adjoining Pitched-Roof Miller's Granary & Golden Haystack
        pushBox(5.2, -footDown, -4.0, 12.4, 5.4 * heightVar, 2.4, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushSteppedGableRoof(5.2, -4.0, 12.4, 2.4, 5.4 * heightVar, 2.6 * heightVar, 'x', terraHex, shingleHex);
        pushBox(-10.2, -footDown, -2.8, -6.2, 3.4 * heightVar, 1.2, 0xc4a45e, 0xa88a4a, ROLE_STRUCTURE_ROOF);
      }

      return {
        id,
        nameZh,
        x,
        y: baseY,
        z,
        radius,
        blightRadius: 0,
        acropolisRadius: 0,
        settlementType,
        scenicLandmarkType: sType,
        polityId,
        prosperityState,
        isRoyalCapital: false,
        isNeutralSanctuary: false,
        isScenicLandmark: true,
        isHostile: false,
        excludeOnly: false,
        blocks,
      };
    }

    if (isNeutralSanctuary) {
      const arch = neutralArchetype || 'halfling_windmill_millstead';
      if (arch === 'plateau_yurt_camp') {
        // 1. Plateau Nomad White-Felt Grand Yurt Circle (domed cream-felt yurts + terracotta-ochre wool bands + timber corral)
        const feltMain = 0xe5dfd0;
        const feltCrown = 0xd6cebc;
        const bandHex = HARMONIOUS_DISTANT_ROOF_PALETTES.terracottaTile;
        const woodHex = HARMONIOUS_DISTANT_ROOF_PALETTES.darkTimberShingle;
        // Central Khan Grand Yurt + Toono Skylight Crown + Twin Tall Tug Banner Standards
        pushBox(-7.6, -footDown, -7.6, 7.6, 4.8 * heightVar, 7.6, feltMain, feltMain, ROLE_ROCK_STONE);
        pushBox(-7.8, 2.8 * heightVar, -7.8, 7.8, 3.7 * heightVar, 7.8, bandHex, bandHex, ROLE_STRUCTURE_ROOF);
        pushBox(-5.8, 4.8 * heightVar, -5.8, 5.8, 7.2 * heightVar, 5.8, feltCrown, feltMain, ROLE_STRUCTURE_ROOF);
        pushBox(-3.6, 7.2 * heightVar, -3.6, 3.6, 8.8 * heightVar, 3.6, feltMain, feltCrown, ROLE_STRUCTURE_ROOF);
        pushBox(-1.8, 8.8 * heightVar, -1.8, 1.8, 10.1 * heightVar, 1.8, woodHex, bandHex, ROLE_STRUCTURE_ROOF);
        for (const bx of [-9.4, 9.4]) {
          pushBox(bx - 0.45, -footDown, 8.2, bx + 0.45, 13.2 * heightVar, 9.1, woodHex, bandHex, ROLE_STRUCTURE_ROOF);
        }
        // 5 Surrounding White-Felt Yurts
        const ringYurts = [
          [-15.5, -6.0, 4.4],
          [15.0, -7.0, 4.2],
          [-13.0, 13.0, 4.0],
          [13.5, 12.5, 4.5],
          [0.5, -17.0, 4.1],
        ];
        for (let i = 0; i < ringYurts.length; i++) {
          const [yx, yz, yr] = ringYurts[i];
          pushBox(yx - yr, -footDown, yz - yr, yx + yr, 3.4 * heightVar, yz + yr, feltMain, feltMain, ROLE_ROCK_STONE);
          pushBox(yx - yr * 0.72, 3.4 * heightVar, yz - yr * 0.72, yx + yr * 0.72, 5.2 * heightVar, yz + yr * 0.72, feltCrown, bandHex, ROLE_STRUCTURE_ROOF);
          pushBox(yx - 1.2, 5.2 * heightVar, yz - 1.2, yx + 1.2, 6.1 * heightVar, yz + 1.2, woodHex, woodHex, ROLE_STRUCTURE_ROOF);
        }
      } else if (arch === 'mountain_slate_hermitage') {
        // 2. Mountain-Crest Weathered Slate Hermitage Monastery (cloister courtyard + multi-eave blue-grey slate bell pavilion)
        const slateMain = HARMONIOUS_DISTANT_ROOF_PALETTES.weatheredSlate;
        const slateDeep = HARMONIOUS_DISTANT_ROOF_PALETTES.weatheredSlateDeep;
        const timberHex = HARMONIOUS_DISTANT_ROOF_PALETTES.darkTimberShingle;
        const wHalf = 17.5;
        pushBox(-wHalf, -footDown, -wHalf, wHalf, 1.4, wHalf, pal.plinthHex, pal.plinthHex, ROLE_ROCK_STONE);
        for (const s of [-1, 1]) {
          pushBox(-wHalf, 1.4, s * wHalf - 1.1, wHalf, 4.8 * heightVar, s * wHalf + 1.1, slateMain, pal.wallHex, ROLE_ROCK_STONE);
          pushBox(s * wHalf - 1.1, 1.4, -wHalf, s * wHalf + 1.1, 4.8 * heightVar, wHalf, slateMain, pal.wallHex, ROLE_ROCK_STONE);
        }
        // Main Scripture Hall with double weathered-slate eaves
        pushBox(-8.8, 1.4, -6.5, 8.8, 8.6 * heightVar, 4.5, pal.wallHex, pal.wallHex, ROLE_ROCK_STONE);
        pushBox(-10.2, 8.6 * heightVar, -7.8, 10.2, 10.6 * heightVar, 5.8, slateMain, slateDeep, ROLE_STRUCTURE_ROOF);
        pushBox(-6.4, 10.6 * heightVar, -4.6, 6.4, 13.0 * heightVar, 3.0, slateDeep, timberHex, ROLE_STRUCTURE_ROOF);
        // Bell-Pavilion Pagoda Tower
        pushBox(8.2, 1.4, 6.2, 14.2, 16.8 * heightVar, 12.2, pal.wallHex, timberHex, ROLE_ROCK_STONE);
        pushBox(7.2, 16.8 * heightVar, 5.2, 15.2, 19.2 * heightVar, 13.2, slateMain, slateDeep, ROLE_STRUCTURE_ROOF);
        pushBox(9.4, 19.2 * heightVar, 7.4, 13.0, 22.0 * heightVar, 11.0, HARMONIOUS_DISTANT_ROOF_PALETTES.patinaVerdigris, slateMain, ROLE_STRUCTURE_ROOF);
      } else if (arch === 'crossroads_caravanserai') {
        // 3. Crossroads Sandstone Caravanserai (warm sandstone courtyard walls + muted terracotta gatehouse & corner domes)
        const terraHex = HARMONIOUS_DISTANT_ROOF_PALETTES.terracottaTile;
        const shingleHex = HARMONIOUS_DISTANT_ROOF_PALETTES.darkTimberShingle;
        const wHalf = 19.5;
        for (const s of [-1, 1]) {
          pushBox(-wHalf, -footDown, s * wHalf - 2.2, wHalf, 6.4 * heightVar, s * wHalf + 2.2, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
          pushBox(s * wHalf - 2.2, -footDown, -wHalf, s * wHalf + 2.2, 6.4 * heightVar, wHalf, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
        }
        // Grand Terracotta-Roofed Caravan Gatehouse
        pushBox(-6.5, -footDown, wHalf - 3.2, 6.5, 11.4 * heightVar, wHalf + 3.4, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushBox(-7.2, 11.4 * heightVar, wHalf - 3.8, 7.2, 14.0 * heightVar, wHalf + 4.0, terraHex, shingleHex, ROLE_STRUCTURE_ROOF);
        // 4 Corner Sandstone Turrets + Central Well Shade Pavilion
        for (const sx of [-wHalf, wHalf]) {
          for (const sz of [-wHalf, wHalf]) {
            pushBox(sx - 3.2, -footDown, sz - 3.2, sx + 3.2, 9.6 * heightVar, sz + 3.2, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
            pushBox(sx - 2.6, 9.6 * heightVar, sz - 2.6, sx + 2.6, 11.8 * heightVar, sz + 2.6, terraHex, terraHex, ROLE_STRUCTURE_ROOF);
          }
        }
        pushBox(-4.2, -footDown, -4.2, 4.2, 5.2 * heightVar, 4.2, shingleHex, pal.wallHex, ROLE_STRUCTURE_ROOF);
      } else if (arch === 'druid_moss_stone_circle') {
        // 4. Sacred Grove Druid Moss-Stone Megalithic Ring & Verdigris Sanctuary Canopy
        const verdigrisHex = HARMONIOUS_DISTANT_ROOF_PALETTES.patinaVerdigris;
        const mossCapHex = 0x567049;
        const ringR = 16.5;
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2;
          const mx = Math.cos(ang) * ringR;
          const mz = Math.sin(ang) * ringR;
          const pilH = (7.4 + (k & 1) * 1.6) * heightVar;
          pushBox(mx - 1.8, -footDown, mz - 1.8, mx + 1.8, pilH, mz + 1.8, mossCapHex, pal.wallHex, ROLE_ROCK_STONE);
          pushBox(mx - 2.4, pilH, mz - 2.4, mx + 2.4, pilH + 1.5, mz + 2.4, mossCapHex, pal.plinthHex, ROLE_STRUCTURE_ROOF);
        }
        // Central Living-Stone Sanctuary Mound & Patina Verdigris Shrine Dome
        pushBox(-6.2, -footDown, -6.2, 6.2, 4.2 * heightVar, 6.2, mossCapHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushBox(-4.5, 4.2 * heightVar, -4.5, 4.5, 9.4 * heightVar, 4.5, verdigrisHex, pal.wallHex, ROLE_STRUCTURE_ROOF);
        pushBox(-2.2, 9.4 * heightVar, -2.2, 2.2, 12.2 * heightVar, 2.2, HARMONIOUS_DISTANT_ROOF_PALETTES.patinaVerdigrisLight, verdigrisHex, ROLE_STRUCTURE_ROOF);
      } else if (arch === 'coastal_astrolabe_collegium') {
        // 6. Coastal Headland Scholar Astrolabe Collegium (stepped limestone terrace + oxidized-copper verdigris observatory dome)
        const verdigrisHex = HARMONIOUS_DISTANT_ROOF_PALETTES.patinaVerdigris;
        const slateHex = HARMONIOUS_DISTANT_ROOF_PALETTES.weatheredSlate;
        pushBox(-16.0, -footDown - 2.0, -14.0, 16.0, 2.2, 14.0, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
        // Colonnade Library Wing
        pushBox(-14.5, 2.2, -10.5, 3.5, 8.8 * heightVar, -1.5, pal.wallHex, pal.wallHex, ROLE_ROCK_STONE);
        pushBox(-15.2, 8.8 * heightVar, -11.2, 4.2, 11.2 * heightVar, -0.8, slateHex, slateHex, ROLE_STRUCTURE_ROOF);
        // Stepped Observatory Rotunda & Patina Verdigris Dome + Brass Armillary Finial
        pushBox(1.5, 2.2, -2.5, 13.5, 14.2 * heightVar, 9.5, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushBox(2.2, 14.2 * heightVar, -1.8, 12.8, 18.8 * heightVar, 8.8, verdigrisHex, verdigrisHex, ROLE_STRUCTURE_ROOF);
        pushBox(4.4, 18.8 * heightVar, 0.4, 10.6, 21.8 * heightVar, 6.6, HARMONIOUS_DISTANT_ROOF_PALETTES.patinaVerdigrisLight, verdigrisHex, ROLE_STRUCTURE_ROOF);
        pushBox(6.4, 21.8 * heightVar, 2.4, 8.6, 25.4 * heightVar, 4.6, pal.finialHex, pal.finialHex, ROLE_STRUCTURE_ROOF, 1.0);
      } else {
        // 5. Riverbend Halfling Windmill & Timber Watermill Homestead (dark-shingle granary + 4-sail stone-timber windmill tower)
        const shingleHex = HARMONIOUS_DISTANT_ROOF_PALETTES.darkTimberShingle;
        const terraHex = HARMONIOUS_DISTANT_ROOF_PALETTES.terracottaTile;
        const sailHex = 0xe6dfd0;
        // Windmill Stone-and-Timber Tower + Cap + 4 Orthogonal Sail Blades
        pushBox(-4.2, -footDown, -4.2, 4.2, 14.6 * heightVar, 4.2, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushBox(-4.8, 14.6 * heightVar, -4.8, 4.8, 17.8 * heightVar, 4.8, shingleHex, shingleHex, ROLE_STRUCTURE_ROOF);
        const hubY = 12.6 * heightVar;
        pushBox(-11.5, hubY - 1.1, 4.3, 11.5, hubY + 1.1, 5.4, sailHex, shingleHex, ROLE_STRUCTURE_ROOF);
        pushBox(-1.1, hubY - 9.5, 4.3, 1.1, hubY + 9.5, 5.4, sailHex, shingleHex, ROLE_STRUCTURE_ROOF);
        // Watermill Granary Barn & Halfling Cottages
        pushBox(7.0, -footDown, -8.5, 16.5, 6.2 * heightVar, -1.0, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
        pushBox(6.4, 6.2 * heightVar, -9.1, 17.1, 8.8 * heightVar, -0.4, terraHex, shingleHex, ROLE_STRUCTURE_ROOF);
        pushBox(-15.5, -footDown, 3.0, -7.5, 5.2 * heightVar, 10.5, pal.wallHex, pal.wallHex, ROLE_ROCK_STONE);
        pushBox(-16.1, 5.2 * heightVar, 2.4, -6.9, 7.4 * heightVar, 11.1, shingleHex, terraHex, ROLE_STRUCTURE_ROOF);
      }

      return {
        id,
        nameZh,
        x,
        y: baseY,
        z,
        radius,
        blightRadius: 0,
        acropolisRadius: radius * 0.56,
        settlementType,
        neutralArchetype: arch,
        polityId,
        prosperityState,
        isRoyalCapital: false,
        isNeutralSanctuary: true,
        isHostile: false,
        excludeOnly: false,
        blocks,
      };
    }

    const pushWatchtowerWithSpire = (tx, tz, halfW, shaftH, spireH) => {
      pushBox(tx - halfW, -footDown, tz - halfW, tx + halfW, shaftH, tz + halfW, pal.wallHex, pal.wallHex, ROLE_ROCK_STONE);
      const cW = halfW + 0.45;
      pushBox(tx - cW, shaftH, tz - cW, tx + cW, shaftH + 1.4, tz + cW, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
      if (!isRuined || ((hash2i(tx | 0, tz | 0, this.seedInt) & 3) !== 0)) {
        const r1 = halfW + 0.6;
        const r2 = halfW * 0.68;
        const r3 = Math.max(0.7, halfW * 0.34);
        const h1 = spireH * 0.36;
        const h2 = spireH * 0.72;
        pushBox(tx - r1, shaftH + 1.4, tz - r1, tx + r1, shaftH + 1.4 + h1, tz + r1, pal.roofHex, pal.roofHex, ROLE_STRUCTURE_ROOF);
        pushBox(tx - r2, shaftH + 1.4 + h1, tz - r2, tx + r2, shaftH + 1.4 + h2, tz + r2, pal.roofHex, pal.accentHex, ROLE_STRUCTURE_ROOF);
        pushBox(tx - r3, shaftH + 1.4 + h2, tz - r3, tx + r3, shaftH + 1.4 + spireH, tz + r3, pal.finialHex, pal.finialHex, ROLE_STRUCTURE_ROOF, 1.0);
      }
    };

    const pushCrenellatedWallSpan = (ax, az, bx, bz, halfThick, wallH, merlonStep = 6.0) => {
      const dx = bx - ax;
      const dz = bz - az;
      const len = Math.hypot(dx, dz);
      const segs = Math.max(1, Math.ceil(len / 10.0));
      const alongX = Math.abs(dx) >= Math.abs(dz);

      for (let s = 0; s < segs; s++) {
        const t0 = s / segs;
        const t1 = (s + 1) / segs;
        const sx0 = lerp(ax, bx, t0);
        const sz0 = lerp(az, bz, t0);
        const sx1 = lerp(ax, bx, t1);
        const sz1 = lerp(az, bz, t1);
        const minX = Math.min(sx0, sx1) - (alongX ? 0 : halfThick);
        const maxX = Math.max(sx0, sx1) + (alongX ? 0 : halfThick);
        const minZ = Math.min(sz0, sz1) - (alongX ? halfThick : 0);
        const maxZ = Math.max(sz0, sz1) + (alongX ? halfThick : 0);
        if ((alongX && Math.abs((minX + maxX) * 0.5) < 4.2) || (!alongX && Math.abs((minZ + maxZ) * 0.5) < 4.2)) {
          continue;
        }
        const effH = isRuined && ((s & 3) === 2) ? wallH * 0.58 : wallH;
        pushBox(minX, -footDown, minZ, maxX, effH, maxZ, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
      }

      const mCount = Math.floor(len / merlonStep);
      for (let m = 0; m <= mCount; m++) {
        if (isRuined && ((m * 3) % 5 === 0)) continue;
        const tm = mCount > 0 ? m / mCount : 0.5;
        const mx = lerp(ax, bx, tm);
        const mz = lerp(az, bz, tm);
        if ((alongX && Math.abs(mx) < 5.2) || (!alongX && Math.abs(mz) < 5.2)) continue;
        const mw = alongX ? 1.25 : halfThick + 0.15;
        const md = alongX ? halfThick + 0.15 : 1.25;
        pushBox(mx - mw, wallH, mz - md, mx + mw, wallH + 1.6, mz + md, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
      }
    };

    const isHarbor = subtype.includes('harbor') || subtype.includes('port') || id.includes('harbor') || id.includes('port');
    const isCitadel = settlementType === 'border_citadel' || subtype.includes('fortress') || id === 'anchor_faction_keep' || id === 'anchor_abyss_cathedral';
    const isTown = isHarbor || settlementType === 'market_town' || subtype.includes('mine') || subtype.includes('mining') || id === 'anchor_high_town';
    const isMilitary = settlementType === 'military_barracks' || settlementType === 'outpost_camp';

    if (isRoyalCapital) {
      const wHalf = clamp(radius * 0.72, 46.0, 68.0);
      const wallH = 8.4 * heightVar;
      pushCrenellatedWallSpan(-wHalf, -wHalf, wHalf, -wHalf, 1.9, wallH, 6.2);
      pushCrenellatedWallSpan(-wHalf, wHalf, wHalf, wHalf, 1.9, wallH, 6.2);
      pushCrenellatedWallSpan(-wHalf, -wHalf, -wHalf, wHalf, 1.9, wallH, 6.2);
      pushCrenellatedWallSpan(wHalf, -wHalf, wHalf, wHalf, 1.9, wallH, 6.2);

      // 4 Corner Bastion Keeps with Tall Stepped Spires
      for (const sx of [-wHalf, wHalf]) {
        for (const sz of [-wHalf, wHalf]) {
          pushWatchtowerWithSpire(sx, sz, 3.8, 15.5 * heightVar, 8.5 * heightVar);
        }
      }

      // 4 Cardinal Twin-Tower Gatehouse Barbicans framing N/S/E/W Curtain-Wall Portals
      for (const gz of [-wHalf, wHalf]) {
        pushWatchtowerWithSpire(-6.4, gz, 2.7, 14.2 * heightVar, 6.8 * heightVar);
        pushWatchtowerWithSpire(6.4, gz, 2.7, 14.2 * heightVar, 6.8 * heightVar);
        pushBox(-4.2, wallH * 0.72, gz - 2.2, 4.2, wallH + 3.0 * heightVar, gz + 2.2, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
      }
      for (const gx of [-wHalf, wHalf]) {
        pushWatchtowerWithSpire(gx, -6.4, 2.7, 14.2 * heightVar, 6.8 * heightVar);
        pushWatchtowerWithSpire(gx, 6.4, 2.7, 14.2 * heightVar, 6.8 * heightVar);
        pushBox(gx - 2.2, wallH * 0.72, -4.2, gx + 2.2, wallH + 3.0 * heightVar, 4.2, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
      }

      // 12 Multi-Story Urban Ward Townhouses & Guildhalls with Alternating Stepped Pitched Gable Roofs
      const wardOffsets = [
        [-25, -23, 6.0, 4.8, 7.8, 'x'],
        [25, -23, 6.0, 4.8, 9.0, 'z'],
        [-25, 23, 5.6, 5.0, 7.4, 'z'],
        [25, 23, 6.2, 5.0, 9.4, 'x'],
        [-33, 0, 5.0, 6.6, 8.4, 'z'],
        [33, 0, 5.0, 6.6, 8.0, 'z'],
        [0, -31, 6.8, 4.6, 8.8, 'x'],
        [0, 31, 6.8, 4.6, 8.2, 'x'],
        [-34, -17, 4.5, 4.2, 6.8, 'x'],
        [34, 17, 4.5, 4.2, 7.2, 'x'],
        [-17, 33, 4.4, 5.2, 6.9, 'z'],
        [17, -33, 4.4, 5.2, 7.5, 'z'],
      ];
      for (let i = 0; i < wardOffsets.length; i++) {
        const [ox, oz, hw, hd, bh, gAxis] = wardOffsets[i];
        pushBox(ox - hw, -footDown, oz - hd, ox + hw, bh * heightVar, oz + hd, pal.wallHex, pal.wallHex, ROLE_ROCK_STONE);
        const wRoof = pickHarmoniousRoof(i + 1);
        pushSteppedGableRoof(ox - hw, oz - hd, ox + hw, oz + hd, bh * heightVar, 3.1 * heightVar, gAxis, wRoof, pal.accentHex);
      }

      // Cruciform Royal Acropolis & Soaring Gothic Cathedral Skyline (Nave + Transept + Flying Buttresses + Twin West Bell-Spires + 53m Central Sanctuary Needle Spire)
      pushBox(-15.5, -footDown, -18.5, 15.5, 5.8 * heightVar, 18.5, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
      // Long N-S Cathedral Nave & Pitched Clerestory Roof
      pushBox(-6.6, 5.8 * heightVar, -16.8, 6.6, 18.2 * heightVar, 16.8, pal.wallHex, pal.wallHex, ROLE_ROCK_STONE);
      pushSteppedGableRoof(-6.6, -16.8, 6.6, 16.8, 18.2 * heightVar, 4.8 * heightVar, 'z', pal.roofHex, pal.accentHex);
      // E-W Crossing Transept Arms & Pitched Transept Roof
      pushBox(-13.8, 5.8 * heightVar, -5.6, 13.8, 17.4 * heightVar, 5.6, pal.wallHex, pal.wallHex, ROLE_ROCK_STONE);
      pushSteppedGableRoof(-13.8, -5.6, 13.8, 5.6, 17.4 * heightVar, 4.4 * heightVar, 'x', pal.accentHex, pal.roofHex);
      // 3 Pairs of Stepped Stone Flying Buttress Piers flanking the Nave
      for (const bz of [-13.0, -7.8, 9.6, 14.4]) {
        pushBox(-9.8, 5.8 * heightVar, bz - 1.0, -6.6, 14.6 * heightVar, bz + 1.0, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
        pushBox(6.6, 5.8 * heightVar, bz - 1.0, 9.8, 14.6 * heightVar, bz + 1.0, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
      }
      // Twin Flanking Facade Lancet Bell-Spires (+Z Grand Facade) & Rear Apse Turrets
      pushWatchtowerWithSpire(-8.8, 15.2, 2.9, 25.0 * heightVar, 10.2 * heightVar);
      pushWatchtowerWithSpire(8.8, 15.2, 2.9, 25.0 * heightVar, 10.2 * heightVar);
      pushWatchtowerWithSpire(-8.4, -14.8, 2.4, 20.5 * heightVar, 7.6 * heightVar);
      pushWatchtowerWithSpire(8.4, -14.8, 2.4, 20.5 * heightVar, 7.6 * heightVar);
      // Central Crossing Octagonal Lantern Drum & Soaring 53m Multi-Tiered Cathedral Needle Spire
      pushBox(-5.2, 22.0 * heightVar, -5.2, 5.2, 32.8 * heightVar, 5.2, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
      pushBox(-5.6, 32.8 * heightVar, -5.6, 5.6, 36.8 * heightVar, 5.6, pal.roofHex, pal.roofHex, ROLE_STRUCTURE_ROOF);
      pushBox(-3.6, 36.8 * heightVar, -3.6, 3.6, 42.4 * heightVar, 3.6, pal.accentHex, pal.roofHex, ROLE_STRUCTURE_ROOF);
      pushBox(-2.0, 42.4 * heightVar, -2.0, 2.0, 48.2 * heightVar, 2.0, pal.roofHex, pal.accentHex, ROLE_STRUCTURE_ROOF);
      pushBox(-0.95, 48.2 * heightVar, -0.95, 0.95, 53.5 * heightVar, 0.95, pal.finialHex, pal.finialHex, ROLE_STRUCTURE_ROOF, 1.0);
    } else if (isCitadel) {
      const wHalf = clamp(radius * 0.68, 30.0, 46.0);
      pushCrenellatedWallSpan(-wHalf, -wHalf, wHalf, -wHalf, 1.7, 7.5 * heightVar, 6.0);
      pushCrenellatedWallSpan(-wHalf, wHalf, wHalf, wHalf, 1.7, 7.5 * heightVar, 6.0);
      pushCrenellatedWallSpan(-wHalf, -wHalf, -wHalf, wHalf, 1.7, 7.5 * heightVar, 6.0);
      pushCrenellatedWallSpan(wHalf, -wHalf, wHalf, wHalf, 1.7, 7.5 * heightVar, 6.0);
      for (const sx of [-wHalf, wHalf]) {
        for (const sz of [-wHalf, wHalf]) {
          pushWatchtowerWithSpire(sx, sz, 3.3, 14.0 * heightVar, 6.8);
        }
      }
      pushBox(-9.5, -footDown, -9.5, 9.5, 18.5 * heightVar, 9.5, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
      pushWatchtowerWithSpire(0, 0, 4.5, 23.0 * heightVar, 8.8);
    } else if (isTown) {
      const wHalf = clamp(radius * 0.65, 24.0, 38.0);
      pushCrenellatedWallSpan(-wHalf, -wHalf, wHalf, -wHalf, 1.3, 5.2 * heightVar, 6.5);
      if (!isHarbor) {
        pushCrenellatedWallSpan(-wHalf, wHalf, wHalf, wHalf, 1.3, 5.2 * heightVar, 6.5);
      } else {
        // Canal Harbor Quayside Seawall, Stone Breakwater Jetty & 33m Tapered Banded Coastal Lighthouse
        pushBox(-wHalf, -6.5, wHalf - 2.4, wHalf, 2.6, wHalf + 2.4, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
        pushBox(-4.5, -6.5, wHalf + 2.4, 4.5, 2.2, wHalf + 16.5, pal.plinthHex, pal.wallHex, ROLE_ROCK_STONE);
        pushBox(wHalf - 3.6, -6.5, wHalf - 3.6, wHalf + 3.6, 12.0 * heightVar, wHalf + 3.6, 0xdad3c5, pal.plinthHex, ROLE_ROCK_STONE);
        pushBox(wHalf - 3.0, 12.0 * heightVar, wHalf - 3.0, wHalf + 3.0, 20.5 * heightVar, wHalf + 3.0, HARMONIOUS_DISTANT_ROOF_PALETTES.terracottaTile, pal.wallHex, ROLE_ROCK_STONE);
        pushBox(wHalf - 2.5, 20.5 * heightVar, wHalf - 2.5, wHalf + 2.5, 27.2 * heightVar, wHalf + 2.5, 0xe4ded2, pal.wallHex, ROLE_ROCK_STONE);
        pushBox(wHalf - 3.2, 27.2 * heightVar, wHalf - 3.2, wHalf + 3.2, 28.8 * heightVar, wHalf + 3.2, HARMONIOUS_DISTANT_ROOF_PALETTES.weatheredSlate, pal.plinthHex, ROLE_STRUCTURE_ROOF);
        pushBox(wHalf - 1.9, 28.8 * heightVar, wHalf - 1.9, wHalf + 1.9, 32.2 * heightVar, wHalf + 1.9, 0xffcf6e, pal.accentHex, ROLE_VOLCANIC_EMBER, 1.0);
        pushBox(wHalf - 2.2, 32.2 * heightVar, wHalf - 2.2, wHalf + 2.2, 34.4 * heightVar, wHalf + 2.2, HARMONIOUS_DISTANT_ROOF_PALETTES.patinaVerdigris, pal.roofHex, ROLE_STRUCTURE_ROOF);
      }
      pushCrenellatedWallSpan(-wHalf, -wHalf, -wHalf, wHalf, 1.3, 5.2 * heightVar, 6.5);
      pushCrenellatedWallSpan(wHalf, -wHalf, wHalf, wHalf, 1.3, 5.2 * heightVar, 6.5);
      pushWatchtowerWithSpire(-wHalf, -wHalf, 2.6, 11.5 * heightVar, 5.5);
      if (!isHarbor) pushWatchtowerWithSpire(wHalf, wHalf, 2.6, 10.5 * heightVar, 5.2);
      // Town Central Adventurers Guild Hall & Twin-Spire Belltower Silhouette
      pushBox(-6.8, -footDown, -4.2, 6.8, 8.2 * heightVar, 1.4, pal.wallHex, pal.plinthHex, ROLE_ROCK_STONE);
      pushSteppedGableRoof(-6.8, -4.2, 6.8, 1.4, 8.2 * heightVar, 2.8 * heightVar, 'x', pal.roofHex, pal.accentHex);
      pushWatchtowerWithSpire(-3.8, -1.5, 2.4, 17.8 * heightVar, 8.2);
      pushWatchtowerWithSpire(3.8, -1.5, 2.4, 17.8 * heightVar, 8.2);
      pushBox(-2.2, 13.2 * heightVar, -2.5, 2.2, 15.0 * heightVar, -0.5, pal.accentHex, pal.wallHex, ROLE_STRUCTURE_ROOF);
      const townHouses = [[-12, -10, 6.4, 'x'], [12, -10, 5.8, 'z'], [-12, 11, 7.2, 'z'], [12, 11, 6.2, 'x']];
      for (let ti = 0; ti < townHouses.length; ti++) {
        const [ox, oz, bh, gAxis] = townHouses[ti];
        const tRoof = pickHarmoniousRoof(ti + 3);
        pushBox(ox - 4.4, -footDown, oz - 3.6, ox + 4.4, bh * heightVar, oz + 3.6, pal.wallHex, pal.wallHex, ROLE_ROCK_STONE);
        pushSteppedGableRoof(ox - 4.4, oz - 3.6, ox + 4.4, oz + 3.6, bh * heightVar, 2.6 * heightVar, gAxis, tRoof, pal.accentHex);
      }
    } else if (isMilitary) {
      const wHalf = clamp(radius * 0.58, 16.0, 26.0);
      pushCrenellatedWallSpan(-wHalf, -wHalf, wHalf, -wHalf, 1.1, 4.4 * heightVar, 6.0);
      pushCrenellatedWallSpan(-wHalf, wHalf, wHalf, wHalf, 1.1, 4.4 * heightVar, 6.0);
      pushWatchtowerWithSpire(-wHalf, -wHalf, 2.3, 11.0 * heightVar, 4.8);
      pushWatchtowerWithSpire(wHalf, wHalf, 2.3, 9.8 * heightVar, 4.6);
      pushBox(-5.5, -footDown, -4.5, 5.5, 6.8 * heightVar, 4.5, pal.wallHex, pal.wallHex, ROLE_ROCK_STONE);
      pushSteppedGableRoof(-5.5, -4.5, 5.5, 4.5, 6.8 * heightVar, 2.6 * heightVar, 'x', pal.roofHex, pal.accentHex);
    } else {
      pushWatchtowerWithSpire(-5.0, -4.0, 2.5, 11.6 * heightVar, 6.0);
      for (const [ox, oz, rf, gAxis] of [[7.5, -3.5, pickHarmoniousRoof(1), 'x'], [-3.0, 8.0, pickHarmoniousRoof(2), 'z'], [7.0, 7.5, pickHarmoniousRoof(4), 'x']]) {
        pushBox(ox - 3.6, -footDown, oz - 3.1, ox + 3.6, 4.6 * heightVar, oz + 3.1, pal.wallHex, pal.wallHex, ROLE_ROCK_STONE);
        pushSteppedGableRoof(ox - 3.6, oz - 3.1, ox + 3.6, oz + 3.1, 4.6 * heightVar, 2.3 * heightVar, gAxis, rf, pal.accentHex);
      }
    }

    return {
      id,
      nameZh,
      x,
      y: baseY,
      z,
      radius,
      blightRadius: 0,
      acropolisRadius: radius * (isRoyalCapital || isCitadel ? 0.80 : 0.64),
      settlementType,
      polityId,
      prosperityState,
      isRoyalCapital,
      isHostile: false,
      excludeOnly: false,
      blocks,
    };
  }

  _countVisibleDistantCitySkylines() {
    if (!this._dhConfig.enabled || !this._dhConfig.showDistantTreesAndCities) return 0;
    const viewM = this._dhConfig.renderDistanceChunks * CHUNK_SIZE_M;
    let count = 0;
    for (let i = 0; i < this._citySkylineRecords.length; i++) {
      const c = this._citySkylineRecords[i];
      if (this._loadedSettlementIds.has(c.id)) continue;
      const cx = Math.floor(c.x / CHUNK_SIZE_M);
      const cz = Math.floor(c.z / CHUNK_SIZE_M);
      if (this._isChunkLoadedFast(cx, cz)) continue;
      if (
        Math.abs(c.x - this._lastFocusX) <= viewM + c.radius &&
        Math.abs(c.z - this._lastFocusZ) <= viewM + c.radius
      ) {
        count++;
      }
    }
    return count;
  }

  _countVisibleHostileStrongholds() {
    if (!this._dhConfig.enabled || !this._dhConfig.showDistantTreesAndCities) return 0;
    const viewM = this._dhConfig.renderDistanceChunks * CHUNK_SIZE_M;
    let count = 0;
    for (let i = 0; i < this._citySkylineRecords.length; i++) {
      const c = this._citySkylineRecords[i];
      if (!c.isHostile || this._loadedSettlementIds.has(c.id)) continue;
      if (
        Math.abs(c.x - this._lastFocusX) <= viewM + c.radius &&
        Math.abs(c.z - this._lastFocusZ) <= viewM + c.radius
      ) {
        count++;
      }
    }
    return count;
  }

  _countVisibleNeutralSanctuaries() {
    if (!this._dhConfig.enabled || !this._dhConfig.showDistantTreesAndCities) return 0;
    const viewM = this._dhConfig.renderDistanceChunks * CHUNK_SIZE_M;
    let count = 0;
    for (let i = 0; i < this._neutralSanctuaryRecords.length; i++) {
      const c = this._neutralSanctuaryRecords[i];
      if (this._loadedSettlementIds.has(c.id)) continue;
      if (
        Math.abs(c.x - this._lastFocusX) <= viewM + c.radius &&
        Math.abs(c.z - this._lastFocusZ) <= viewM + c.radius
      ) {
        count++;
      }
    }
    return count;
  }

  _countVisibleScenicLandmarkSkylines() {
    if (!this._dhConfig.enabled || !this._dhConfig.showDistantTreesAndCities) return 0;
    const viewM = this._dhConfig.renderDistanceChunks * CHUNK_SIZE_M;
    let count = 0;
    for (let i = 0; i < this._scenicSkylineRecords.length; i++) {
      const c = this._scenicSkylineRecords[i];
      if (this._loadedSettlementIds.has(c.id)) continue;
      if (
        Math.abs(c.x - this._lastFocusX) <= viewM + c.radius &&
        Math.abs(c.z - this._lastFocusZ) <= viewM + c.radius
      ) {
        count++;
      }
    }
    return count;
  }

  /* ==========================================================================
   * 9-Landform Continental & Outer Horizon Terrain + Voxel Color Evaluator
   * ======================================================================== */

  _evalSettlementProtectionMask(wx, wz) {
    // Protects core quest hub (|x|,|z| < 420m) and all registered settlements from synthetic outer ocean/volcano deformation
    let keep = 0.0;
    const list = this._settlementExclusions;
    for (let i = 0; i < list.length; i++) {
      const st = list[i];
      if (st.isHostile) continue;
      const dx = wx - st.x;
      const dz = wz - st.z;
      const outer = st.radius + 76.0;
      const dSq = dx * dx + dz * dz;
      if (dSq < outer * outer) {
        const d = Math.sqrt(dSq);
        const w = 1.0 - smoothstep(st.radius + 12.0, outer, d);
        if (w > keep) keep = w;
        if (keep >= 0.99) return 1.0;
      }
    }
    return keep;
  }

  _sampleRawElevationOnly(wx, wz) {
    this._evalHorizonPointInto(wx, wz, SCRATCH_SAMPLE, true, 2.0);
    return SCRATCH_SAMPLE.rawHeight;
  }

  _mapRoadTierStringToCode(rt) {
    if (!rt) return 0;
    if (typeof rt === 'number') return clamp(rt | 0, 0, 4);
    const s = String(rt).toLowerCase();
    if (s === ROAD_TIERS.IMPERIAL_HIGHWAY || s.includes('highway')) return DISTANT_HORIZONS_ROAD_TIERS.IMPERIAL_HIGHWAY;
    if (s === ROAD_TIERS.WAGON_ROAD || s.includes('wagon') || s.includes('caravan')) return DISTANT_HORIZONS_ROAD_TIERS.CARAVAN_WAGON_ROAD;
    if (s === ROAD_TIERS.COUNTRY_LANE || s.includes('lane') || s.includes('country')) return DISTANT_HORIZONS_ROAD_TIERS.RURAL_HORSE_TRACK;
    if (s === ROAD_TIERS.WILD_FOOTPATH || s.includes('foot') || s.includes('trail') || s.includes('path')) return DISTANT_HORIZONS_ROAD_TIERS.WILD_FOOTPATH;
    return 0;
  }

  _evalHorizonPointInto(rawWx, rawWz, out, heightOnly = false, stepXZ = 2.0) {
    const wx = +rawWx + 0.0;
    const wz = +rawWz + 0.0;
    const absX = wx < 0 ? -wx : wx;
    const absZ = wz < 0 ? -wz : wz;
    const maxAxis = absX > absZ ? absX : absZ;

    // Bilinear lookup into 16m precomputed forest-stand lattice
    const fx = (wx - this._latMin) * this._latInvStep;
    const fz = (wz - this._latMin) * this._latInvStep;
    const ix = clamp(fx | 0, 0, this._latDim - 2);
    const iz = clamp(fz | 0, 0, this._latDim - 2);
    const ltx = clamp(fx - ix, 0, 1);
    const ltz = clamp(fz - iz, 0, 1);
    const l00 = iz * this._latDim + ix;
    const l10 = l00 + 1;
    const l01 = l00 + this._latDim;
    const l11 = l01 + 1;

    // =========================================================================
    // PRIORITY 1: 100% Direct 1:1 Ground-Truth Sampling from MacroWorldGraph
    // Zero synthetic volcano/coastline/lake overrides -> zero seam at chunk borders!
    // =========================================================================
    if (this.macroWorld && typeof this.macroWorld.sampleMacro === 'function') {
      const s = this.macroWorld.sampleMacro(wx, wz);
      const groundH = s.height;
      const isVolcanicLava = Boolean(s.isLava && Number.isFinite(s.lavaElevation) && s.lavaElevation > 0.5);
      const lavaElev = isVolcanicLava ? Number(s.lavaElevation) : 0.0;
      const hasBridge = s.bridgeY !== null && Number.isFinite(s.bridgeY) && stepXZ <= 2.5;

      let rawHeight = isVolcanicLava ? Math.max(groundH, lavaElev) : groundH;
      if (hasBridge) {
        rawHeight = Math.max(rawHeight, Number(s.bridgeY));
      }

      if (heightOnly) {
        out.y = rawHeight;
        out.rawHeight = rawHeight;
        out.groundHeight = groundH;
        out.lavaElevation = lavaElev;
        return out;
      }

      const macroZone = s.macroZone || 'rolling_hills';
      const coastalSubCode = s.coastalSubCode || 0;
      const isOcean = Boolean(s.isOcean || s.waterType === 'ocean');
      const isLake = Boolean(s.isLake || s.waterType === 'lake');
      const isRiver = Boolean(s.isRiver || s.isWaterfall || s.waterType === 'river' || s.waterType === 'waterfall');
      const isWater = Boolean(s.isWater && !isVolcanicLava && !hasBridge);
      const waterY = isOcean
        ? SEA_LEVEL_Y
        : (s.isWater ? s.waterY : (macroZone === MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST ? SEA_LEVEL_Y : WATER_LEVEL_Y));

      let roadFactor = Number(s.roadFactor) || 0.0;
      let roadTier = this._mapRoadTierStringToCode(s.roadTier);
      let cliffiness = Number(s.cliffiness) || 0.0;

      // Combine native MacroWorldGraph road sample + 2m multi-tap road ribbon field (keeps highways unbroken in LOD2/LOD3)
      if (!isWater && !isVolcanicLava && stepXZ <= 8.0) {
        const packedRoad = this._sampleRoadRibbonField(wx, wz, stepXZ);
        if (packedRoad !== 0) {
          const rTier = (packedRoad >>> 6) + 1;
          const rWeight = (packedRoad & 63) / 63.0;
          if (stepXZ <= 2.0 && typeof this.macroWorld.queryRoadAt === 'function') {
            const rq = this.macroWorld.queryRoadAt(wx, wz);
            if (rq && rq.onRoad) {
              const qTier = this._mapRoadTierStringToCode(rq.roadTier) || rTier;
              roadTier = qTier;
              roadFactor = Math.max(roadFactor, rq.isBridge ? 0.96 : 0.88);
              if (rq.isBridge && Number.isFinite(rq.targetElevation)) {
                rawHeight = Math.max(rawHeight, Number(rq.targetElevation));
              }
            } else if (rWeight > 0.34 && roadTier === 0) {
              roadTier = rTier;
              roadFactor = Math.max(roadFactor, rWeight * 0.75);
            }
          } else if (rWeight > 0.24) {
            if (roadTier === 0 || rTier < roadTier || rWeight > roadFactor) {
              roadTier = rTier;
            }
            roadFactor = Math.max(roadFactor, rWeight);
          }
        } else if (stepXZ <= 2.0 && roadFactor > 0.08 && roadTier === 0 && typeof this.macroWorld.queryRoadAt === 'function') {
          const rq = this.macroWorld.queryRoadAt(wx, wz);
          if (rq && rq.onRoad) {
            roadTier = this._mapRoadTierStringToCode(rq.roadTier) || 1;
            roadFactor = Math.max(roadFactor, 0.86);
          }
        }
      }
      if (roadFactor > 0.28 && roadTier === 0) {
        roadTier = roadFactor > 0.72
          ? DISTANT_HORIZONS_ROAD_TIERS.IMPERIAL_HIGHWAY
          : DISTANT_HORIZONS_ROAD_TIERS.CARAVAN_WAGON_ROAD;
      }

      // Derive 9-Landform continuous weights directly from MacroWorldGraph zones
      let volcanoWeight = 0.0;
      let plateauWeight = 0.0;
      let glacierWeight = 0.0;
      let coastalWeight = 0.0;
      let lakeMirrorWeight = 0.0;
      let mregCode = MREG_CONTINENT;

      if (macroZone === MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO || isVolcanicLava) {
        mregCode = MREG_VOLCANO;
        const mv = this.macroWorld._volcano;
        if (mv) {
          const vd = Math.hypot(wx - mv.cx, wz - mv.cz);
          const wasteR = Math.max(120.0, Number(mv.wastelandRadiusM || 420.0));
          volcanoWeight = isVolcanicLava ? 1.0 : clamp(1.0 - (vd / wasteR) * 0.72, 0.32, 1.0);
        } else {
          volcanoWeight = isVolcanicLava ? 1.0 : 0.75;
        }
      } else if (macroZone === MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST || isOcean) {
        mregCode = MREG_OCEAN;
        coastalWeight = isOcean ? 1.0 : (coastalSubCode === 1 ? 0.92 : 0.65);
      } else if (macroZone === MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU) {
        mregCode = MREG_WEST;
        plateauWeight = 0.92;
      } else if (macroZone === MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN || (s.snowCover ?? 0) > 0.35) {
        mregCode = MREG_NORTH;
        glacierWeight = rawHeight >= PERMANENT_SNOWLINE_Y + 3.0 && cliffiness < 0.64 ? 0.58 : 0.28;
      } else if (macroZone === MACRO_GEOMORPHOLOGY_ZONES.INLAND_LAKE || isLake) {
        lakeMirrorWeight = isLake ? 1.0 : 0.68;
      } else if (macroZone === MACRO_GEOMORPHOLOGY_ZONES.ALPINE_MOUNTAIN) {
        mregCode = wx < 0 ? MREG_WEST : MREG_EAST;
      }

      // Direct Hostile Dark Domain Atmosphere & Ground Corruption Influence (fast bounding check -> exact query)
      let hostileWeight = 0.0;
      let hostileBlightCode = 0;
      const hzList = this._hostileTerritoryZones;
      let nearAnyHostile = false;
      for (let i = 0; i < hzList.length; i++) {
        const hz = hzList[i];
        const dx = wx - hz.x;
        const dz = wz - hz.z;
        const reach = (hz.blightRadius || 210.0) + 28.0;
        if (dx * dx + dz * dz <= reach * reach) {
          nearAnyHostile = true;
          break;
        }
      }
      if (nearAnyHostile && typeof this.macroWorld.getHostileAtmosphereInfluenceAt === 'function') {
        const hInfo = this.macroWorld.getHostileAtmosphereInfluenceAt(wx, wz);
        if (hInfo && hInfo.influence > 0.05) {
          hostileWeight = hInfo.influence;
          hostileBlightCode = this._mapHostileFactionToBlightCode(hInfo.factionId, hInfo.atmosphereStyle);
        }
      }

      // Blend MacroWorldGraph native treeDensity with domain-warped stand lattice for natural copse/glade continuity
      const fsA = this._latForestStand[l00] + (this._latForestStand[l10] - this._latForestStand[l00]) * ltx;
      const fsB = this._latForestStand[l01] + (this._latForestStand[l11] - this._latForestStand[l01]) * ltx;
      let forestStand = fsA + (fsB - fsA) * ltz;
      if (typeof s.treeDensity === 'number') {
        forestStand = s.treeDensity <= 0.004
          ? 0.0
          : clamp(forestStand * 0.45 + Math.sqrt(clamp(s.treeDensity, 0, 1)) * 0.68, 0.0, 1.0);
      }

      out.y = rawHeight;
      out.rawHeight = rawHeight;
      out.groundHeight = groundH;
      out.lavaElevation = lavaElev;
      out.isWater = isWater;
      out.isOcean = isOcean;
      out.isLake = isLake;
      out.isRiver = isRiver;
      out.isVolcanicLava = isVolcanicLava;
      out.waterY = waterY;
      out.roadFactor = roadFactor;
      out.roadTier = roadTier;
      out.riverFactor = Number(s.riverFactor) || 0.0;
      out.cliffiness = cliffiness;
      out.moisture = Number(s.moisture) || 0.5;
      out.biome = s.biome || BIOMES.AUTUMN_OAK_WOOD;
      out.macroZone = macroZone;
      out.coastalSubCode = coastalSubCode;
      out.treeDensityMacro = typeof s.treeDensity === 'number' ? s.treeDensity : -1.0;
      out.mregCode = mregCode;
      out.mountainRegion = MREG_NAMES[mregCode] || 'continent';
      out.forestStand = forestStand;
      out.volcanoWeight = volcanoWeight;
      out.plateauWeight = plateauWeight;
      out.glacierWeight = glacierWeight;
      out.coastalWeight = coastalWeight;
      out.lakeMirrorWeight = lakeMirrorWeight;
      out.hostileWeight = hostileWeight;
      out.hostileBlightCode = hostileBlightCode;
      out.snowCover = Number(s.snowCover) || 0.0;
      if (typeof this.macroWorld.queryHydrologyAndMicroLandformAt === 'function') {
        const hq = this.macroWorld.queryHydrologyAndMicroLandformAt(wx, wz, SCRATCH_HYDRO_QUERY);
        out.hydroMicroCode = hq.microCode || 0;
        out.hydroWeight = hq.weight || 0.0;
        out.hydroWaterfallW = hq.waterfallSprayWeight || 0.0;
        out.hydroShoalW = hq.cobbleShoalWeight || 0.0;
        out.hydroFloodplainW = hq.floodplainWeight || 0.0;
        out.hydroDeltaW = hq.estuaryDeltaWeight || 0.0;
        out.hydroReefW = hq.seaStackReefWeight || 0.0;
        out.hydroCirqueW = hq.glacialCirqueWeight || 0.0;
      } else {
        out.hydroMicroCode = 0;
        out.hydroWeight = 0.0;
        out.hydroWaterfallW = 0.0;
        out.hydroShoalW = 0.0;
        out.hydroFloodplainW = 0.0;
        out.hydroDeltaW = 0.0;
        out.hydroReefW = 0.0;
        out.hydroCirqueW = 0.0;
      }
      this._evalTerritoryOutskirtsInto(wx, wz, out);
      if (out.outskirtsKind === OUTSKIRTS_KIND_HOSTILE_BLIGHT && out.outskirtsWeight > out.hostileWeight) {
        out.hostileWeight = out.outskirtsWeight;
        if (!out.hostileBlightCode) out.hostileBlightCode = out.outskirtsBlightCode || 1;
      }
      return this._quantizeVoxelBlockColorsInto(wx, wz, rawHeight, out);
    }

    // =========================================================================
    // Fallback Standalone Synthetic Sampler (used only when macroWorld is null)
    // =========================================================================
    const shA = this._latSynthH[l00] + (this._latSynthH[l10] - this._latSynthH[l00]) * ltx;
    const shB = this._latSynthH[l01] + (this._latSynthH[l11] - this._latSynthH[l01]) * ltx;
    const rawHeight = shA + (shB - shA) * ltz;
    if (heightOnly) {
      out.y = rawHeight;
      out.rawHeight = rawHeight;
      out.groundHeight = rawHeight;
      out.lavaElevation = 0.0;
      return out;
    }
    const scA = this._latSynthC[l00] + (this._latSynthC[l10] - this._latSynthC[l00]) * ltx;
    const scB = this._latSynthC[l01] + (this._latSynthC[l11] - this._latSynthC[l01]) * ltx;
    const fsA = this._latForestStand[l00] + (this._latForestStand[l10] - this._latForestStand[l00]) * ltx;
    const fsB = this._latForestStand[l01] + (this._latForestStand[l11] - this._latForestStand[l01]) * ltx;

    out.y = rawHeight;
    out.rawHeight = rawHeight;
    out.groundHeight = rawHeight;
    out.lavaElevation = 0.0;
    out.isWater = false;
    out.isOcean = false;
    out.isLake = false;
    out.isRiver = false;
    out.isVolcanicLava = false;
    out.waterY = WATER_LEVEL_Y;
    out.roadFactor = 0;
    out.roadTier = 0;
    out.riverFactor = 0;
    out.cliffiness = scA + (scB - scA) * ltz;
    out.moisture = 0.5;
    out.biome = BIOMES.AUTUMN_OAK_WOOD;
    out.macroZone = 'rolling_hills';
    out.coastalSubCode = 0;
    out.treeDensityMacro = -1.0;
    out.mregCode = MREG_CONTINENT;
    out.mountainRegion = 'continent';
    out.forestStand = fsA + (fsB - fsA) * ltz;
    out.volcanoWeight = 0.0;
    out.plateauWeight = 0.0;
    out.glacierWeight = 0.0;
    out.coastalWeight = 0.0;
    out.lakeMirrorWeight = 0.0;
    out.hostileWeight = 0.0;
    out.hostileBlightCode = 0;
    out.snowCover = 0.0;
    out.hydroMicroCode = 0;
    out.hydroWeight = 0.0;
    out.hydroWaterfallW = 0.0;
    out.hydroShoalW = 0.0;
    out.hydroFloodplainW = 0.0;
    out.hydroDeltaW = 0.0;
    out.hydroReefW = 0.0;
    out.hydroCirqueW = 0.0;
    this._evalTerritoryOutskirtsInto(wx, wz, out);
    if (out.outskirtsKind === OUTSKIRTS_KIND_HOSTILE_BLIGHT && out.outskirtsWeight > out.hostileWeight) {
      out.hostileWeight = out.outskirtsWeight;
      out.hostileBlightCode = out.outskirtsBlightCode || 1;
    }
    return this._quantizeVoxelBlockColorsInto(wx, wz, rawHeight, out);
  }

  /**
   * Assigns discrete quantized voxel block colors across all 9 Grand Landforms,
   * 4-Tier Winding Road Ribbons, and Hostile Scorched/Withered Territory Belts
   * while preserving high-ratio 2D Greedy Top-Face Merging.
   */
  _quantizeVoxelBlockColorsInto(wx, wz, rawHeight, out) {
    const seasonId = this._seasonState.seasonId;
    const effSnow = this._seasonState.effectiveSnow;
    const snowlineY = this._seasonState.snowlineY;
    const {
      isWater,
      isOcean,
      isVolcanicLava,
      waterY,
      roadFactor,
      roadTier,
      riverFactor,
      cliffiness,
      moisture,
      biome,
      mregCode,
      volcanoWeight,
      plateauWeight,
      glacierWeight,
      coastalWeight,
      lakeMirrorWeight,
      hostileWeight,
      hostileBlightCode,
    } = out;

    const patchTone = clamp(
      0.5 + 0.30 * fastSin(wx * 0.016 + wz * 0.013 + 1.1) + 0.20 * fastCos(wx * 0.028 - wz * 0.023 - 0.6),
      0.0,
      0.999
    );
    const strataBandIdx = clamp(((Math.floor(rawHeight * 0.5) & 3) + (patchTone > 0.55 ? 1 : 0)), 0, 4);
    let cliffHex = GRANITE_BASALT_CLIFF_BLOCKS[strataBandIdx];
    let matKind = 0.0;
    let landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.ROLLING_HILLS;

    const turfPalette =
      seasonId === 'spring' ? SPRING_TURF_BLOCKS :
      seasonId === 'summer' ? SUMMER_TURF_BLOCKS :
      seasonId === 'winter' ? WINTER_TURF_BLOCKS :
      AUTUMN_TURF_BLOCKS;

    const sunIdx = clamp(
      Math.floor((patchTone * 0.72 + clamp(0.5 - (moisture - 0.45) * 0.45, 0, 1) * 0.28) * turfPalette.length),
      0,
      turfPalette.length - 1
    );
    let topHex = turfPalette[sunIdx];
    let roleCode = 1; // 1=TURF, 0=ROCK/ROAD/SAND/OCEAN, 5=VOLCANIC_EMBER

    if (biome === BIOMES.SUNKEN_MARSH_RUINS) {
      topHex = seasonId === 'winter' ? 0x5c6b5a : seasonId === 'spring' ? 0x4b6b45 : 0x455f41;
    } else if (biome === BIOMES.ALPINE_PINE_RIDGE) {
      topHex =
        seasonId === 'winter' ? 0x5e6e60 :
        seasonId === 'spring' ? 0x4e7040 :
        seasonId === 'summer' ? 0x406134 :
        0x52693b;
    } else if (biome === BIOMES.BROKEN_BADLANDS) {
      topHex = 0x7b604b;
      roleCode = 0;
    }

    if (rawHeight < 8.5 && cliffiness < 0.24) {
      landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.ALLUVIAL_PLAIN;
    } else if (rawHeight >= 15.5) {
      if (rawHeight > 22.0) {
        landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.HIGH_MOUNTAIN;
      }
      // Four-Season Sub-Alpine Heather/Krummholz & Scree-Moss Elevation Ecotone Bands
      if (roleCode === 1 && cliffiness < 0.56) {
        const subPalette =
          seasonId === 'spring' ? SUBALPINE_SPRING_HEATHER_BLOCKS :
          seasonId === 'summer' ? SUBALPINE_SUMMER_KRUMMHOLZ_BLOCKS :
          seasonId === 'winter' ? SUBALPINE_WINTER_HOARFROST_BLOCKS :
          SUBALPINE_AUTUMN_MOOR_BLOCKS;
        const ecotoneIdx = clamp(sunIdx & 3, 0, 3);
        const jitterY = rawHeight + (patchTone - 0.5) * 2.4;
        if (jitterY >= 24.5) {
          topHex = lerpHexColor(subPalette[ecotoneIdx], ALPINE_SCREE_MOSS_TRANSITION_BLOCKS[ecotoneIdx], 0.58);
        } else if (jitterY >= 19.5) {
          topHex = lerpHexColor(topHex, subPalette[ecotoneIdx], 0.72);
        } else if (jitterY >= 15.5) {
          topHex = lerpHexColor(topHex, subPalette[ecotoneIdx], 0.45);
        }
      }
    }

    // Faulted Horizontal-Strata Mesa Plateau
    if (plateauWeight > 0.42 || mregCode === MREG_WEST) {
      const hBand = Math.abs(Math.floor(rawHeight * 0.45)) % PLATEAU_STRATA_BLOCKS.length;
      cliffHex = PLATEAU_STRATA_BLOCKS[hBand];
      if (plateauWeight > 0.45 && rawHeight > 11.5) {
        landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.FAULTED_MESA_PLATEAU;
        if (cliffiness > 0.54) {
          topHex = cliffHex;
          roleCode = 0;
        } else {
          topHex = PLATEAU_SAVANNA_TOP_BLOCKS[sunIdx & 3];
          roleCode = 1;
        }
      }
    }

    // Riverbank sandbars, lake shores & stepped golden ocean beaches / wave-cut sea cliffs
    const coastalSubCode = out.coastalSubCode || 0;
    const macroZone = out.macroZone || '';
    if (macroZone === MACRO_GEOMORPHOLOGY_ZONES.ALLUVIAL_PLAIN && roleCode === 1) {
      landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.ALLUVIAL_PLAIN;
      topHex = lerpHexColor(topHex, 0x6d8c52, 0.24);
    } else if (macroZone === MACRO_GEOMORPHOLOGY_ZONES.ALPINE_MOUNTAIN) {
      landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.HIGH_MOUNTAIN;
      if (cliffiness > 0.56) {
        topHex = cliffHex;
        roleCode = 0;
      }
    }

    if (!isWater) {
      if (
        coastalSubCode === 1 ||
        (coastalWeight > 0.25 && coastalSubCode !== 2 && rawHeight < SEA_LEVEL_Y + 2.35)
      ) {
        topHex = rawHeight < SEA_LEVEL_Y + 0.42
          ? lerpHexColor(COASTAL_GOLDEN_SAND_BLOCKS[2], 0x9e8859, 0.45)
          : COASTAL_GOLDEN_SAND_BLOCKS[sunIdx & 3];
        cliffHex = COASTAL_GOLDEN_SAND_BLOCKS[1];
        roleCode = 0;
        landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.PELAGIC_OCEAN_COAST;
      } else if (coastalSubCode === 2 && cliffiness > 0.42) {
        topHex = cliffiness > 0.62 ? GRANITE_BASALT_CLIFF_BLOCKS[strataBandIdx] : topHex;
        cliffHex = GRANITE_BASALT_CLIFF_BLOCKS[Math.max(0, strataBandIdx - 1)];
        if (cliffiness > 0.62) roleCode = 0;
        landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.PELAGIC_OCEAN_COAST;
      } else if (lakeMirrorWeight > 0.18 && rawHeight < waterY + 0.95) {
        topHex = RIVER_SHOAL_BLOCKS[sunIdx & 3];
        roleCode = 0;
        landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.INLAND_MIRROR_LAKE;
      } else if ((macroZone === MACRO_GEOMORPHOLOGY_ZONES.RIVER_NETWORK || riverFactor > 0.34) && rawHeight < waterY + 0.65) {
        topHex = RIVER_SHOAL_BLOCKS[sunIdx & 3];
        roleCode = 0;
        landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.RIVER_VALLEY_GORGE;
      }

      // V17 Macro Hydrology & River-Valley Micro-Landforms (Waterfall Mist Terraces, Meander Cobble Point Bars, Braided Estuary Sandbar Deltas, Alluvial Floodplains, Coastal Sea-Stack Reefs & Glacial Cirques)
      const hCode = out.hydroMicroCode || 0;
      const hW = out.hydroWeight || 0.0;
      if (hCode !== 0 && hW > 0.20 && !isVolcanicLava && roadFactor <= 0.28 && hostileWeight <= 0.24) {
        const qIdx = sunIdx & 3;
        if (hCode === 1 && hW > 0.24) {
          // Upstream alpine cascade / waterfall mist-slicked travertine-granite terrace
          topHex = HYDRO_WATERFALL_MIST_ROCK_BLOCKS[qIdx];
          cliffHex = HYDRO_WATERFALL_MIST_ROCK_BLOCKS[0];
          roleCode = 0;
          matKind = 0.35;
          landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.RIVER_VALLEY_GORGE;
        } else if (hCode === 2 && hW > 0.22) {
          // Midstream meander point-bar cobble & sun-bleached river shingle shoal
          topHex = HYDRO_COBBLE_POINTBAR_SHOAL_BLOCKS[qIdx];
          cliffHex = HYDRO_COBBLE_POINTBAR_SHOAL_BLOCKS[3];
          roleCode = 0;
          landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.RIVER_VALLEY_GORGE;
        } else if (hCode === 4 && hW > 0.22) {
          // River-mouth braided estuary golden silt & tidal sandbar delta
          topHex = HYDRO_ESTUARY_DELTA_SANDBAR_BLOCKS[qIdx];
          cliffHex = HYDRO_ESTUARY_DELTA_SANDBAR_BLOCKS[2];
          roleCode = 0;
          landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.PELAGIC_OCEAN_COAST;
        } else if (hCode === 3 && hW > 0.28 && cliffiness < 0.38) {
          // Fertile alluvial floodplain terrace bench flanking mid/lower river valleys
          topHex = seasonId === 'winter'
            ? lerpHexColor(topHex, HYDRO_FLOODPLAIN_MEADOW_BLOCKS[qIdx], 0.45)
            : HYDRO_FLOODPLAIN_MEADOW_BLOCKS[qIdx];
          roleCode = 1;
          landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.ALLUVIAL_PLAIN;
        } else if (hCode === 5 && hW > 0.26) {
          // Wave-cut coastal sea-stack basalt reef bay
          topHex = HYDRO_SEA_STACK_REEF_BLOCKS[qIdx];
          cliffHex = HYDRO_SEA_STACK_REEF_BLOCKS[2];
          roleCode = 0;
          landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.PELAGIC_OCEAN_COAST;
        } else if (hCode === 6 && hW > 0.28 && cliffiness < 0.64) {
          // High-snowline glacial cirque blue-ice firn hollow
          topHex = GLACIER_ICE_BLOCKS[qIdx];
          cliffHex = FROSTSPINE_CLIFF_BLOCKS[strataBandIdx & 3];
          roleCode = 0;
          matKind = 0.50;
          landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.ALPINE_SNOW_GLACIER;
        }
      }
    }

    // Polity & Neutral Sanctuary Outskirts Territory Ground Apron (+30m .. +68m domain transition ring)
    const outskirtsW = out.outskirtsWeight || 0.0;
    const outskirtsKind = out.outskirtsKind || 0;
    if (
      outskirtsW > 0.14 &&
      outskirtsKind !== OUTSKIRTS_KIND_NONE &&
      outskirtsKind !== OUTSKIRTS_KIND_HOSTILE_BLIGHT &&
      !isWater &&
      !isVolcanicLava &&
      hostileWeight <= 0.22 &&
      cliffiness < 0.50 &&
      (out.snowCover || 0) < 0.45 &&
      !(coastalSubCode === 1 || (coastalWeight > 0.25 && rawHeight < SEA_LEVEL_Y + 2.35))
    ) {
      // Quantized 3-step blend weight so 2D Greedy Top-Face Merging stays compact across distant chunks
      const qBlend = outskirtsW >= 0.66 ? 0.88 : outskirtsW >= 0.36 ? 0.62 : 0.36;
      let apronHex = topHex;
      if (outskirtsKind === OUTSKIRTS_KIND_HUMAN_WHEAT) {
        // Golden cultivated wheat-field strips & fertile dark loam furrows
        const fieldWave = fastSin(wx * 0.055 + wz * 0.018) + fastCos(wx * 0.016 - wz * 0.052) * 0.65;
        const fIdx = fieldWave > 0.45 ? 2 : fieldWave > -0.15 ? 1 : fieldWave > -0.65 ? 0 : 3;
        apronHex = OUTSKIRTS_HUMAN_WHEAT_LOAM_BLOCKS[fIdx];
      } else if (outskirtsKind === OUTSKIRTS_KIND_DWARF_SLAG) {
        apronHex = OUTSKIRTS_DWARF_IRON_SLAG_BLOCKS[sunIdx & 3];
        if (qBlend >= 0.60) roleCode = 0;
      } else if (outskirtsKind === OUTSKIRTS_KIND_ELF_MOSS) {
        apronHex = OUTSKIRTS_ELF_MOSS_GLADE_BLOCKS[sunIdx & 3];
      } else if (outskirtsKind === OUTSKIRTS_KIND_NOMAD_PASTURE) {
        apronHex = OUTSKIRTS_NOMAD_OCHRE_PASTURE_BLOCKS[sunIdx & 3];
      } else if (outskirtsKind === OUTSKIRTS_KIND_CARAVAN_TERRACE) {
        apronHex = OUTSKIRTS_CARAVAN_SANDSTONE_BLOCKS[sunIdx & 3];
      }
      topHex = qBlend >= 0.85 ? apronHex : lerpHexColor(topHex, apronHex, qBlend);
    }

    // 5-Faction Hostile Dark Territory Corruption Ground Belts
    if (hostileWeight > 0.22 && !isWater && !isVolcanicLava) {
      const hIdx = clamp(Math.floor((patchTone * 0.65 + hostileWeight * 0.35) * 3.99), 0, 3);
      const blendT = clamp((hostileWeight - 0.18) * 1.15, 0.0, 0.92);
      let corruptHex = HOSTILE_SCORCHED_BLOCKS[hIdx];
      let corruptCliff = 0x2c272a;
      if (hostileBlightCode === 2) {
        corruptHex = HOSTILE_WITHERED_BLOCKS[hIdx];
        corruptCliff = 0x2e3633;
      } else if (hostileBlightCode === 3) {
        corruptHex = HOSTILE_ORC_WAR_BLOCKS[hIdx];
        corruptCliff = 0x3b2c24;
      } else if (hostileBlightCode === 4) {
        corruptHex = HOSTILE_FROSTBONE_BLOCKS[hIdx];
        corruptCliff = 0x415061;
      } else if (hostileBlightCode === 5) {
        corruptHex = HOSTILE_CORSAIR_BLOCKS[hIdx];
        corruptCliff = 0x28323b;
      }
      topHex = blendT > 0.72 ? corruptHex : lerpHexColor(topHex, corruptHex, blendT);
      cliffHex = lerpHexColor(cliffHex, corruptCliff, blendT);
      if (blendT > 0.42) roleCode = 0;
    }

    // 4-Tier Winding Distant Road Ribbons (Ashlar Highway / Caravan Gravel / Horse Track / Wild Trail)
    if (!isWater && !isVolcanicLava && roadFactor > 0.28) {
      const groundHex = topHex;
      const rTone = patchTone > 0.62 ? 2 : patchTone > 0.30 ? 0 : 1;
      if (roadTier === DISTANT_HORIZONS_ROAD_TIERS.IMPERIAL_HIGHWAY) {
        topHex = ROAD_TIER1_HIGHWAY_BLOCKS[rTone];
        roleCode = 0;
      } else if (roadTier === DISTANT_HORIZONS_ROAD_TIERS.CARAVAN_WAGON_ROAD) {
        topHex = ROAD_TIER2_WAGON_BLOCKS[rTone];
        roleCode = 0;
      } else if (roadTier === DISTANT_HORIZONS_ROAD_TIERS.RURAL_HORSE_TRACK && roadFactor > 0.36) {
        topHex = ROAD_TIER3_HORSE_BLOCKS[rTone & 1];
        roleCode = 0;
      } else if (roadTier === DISTANT_HORIZONS_ROAD_TIERS.WILD_FOOTPATH && roadFactor > 0.42) {
        topHex = hostileWeight > 0.25
          ? ROAD_HOSTILE_CINDER_BLOCKS[rTone & 1]
          : ROAD_TIER4_TRAIL_BLOCKS[rTone & 1];
        roleCode = 0;
      }
      const start = roadTier === DISTANT_HORIZONS_ROAD_TIERS.WILD_FOOTPATH ? .42
        : roadTier === DISTANT_HORIZONS_ROAD_TIERS.RURAL_HORSE_TRACK ? .36 : .28;
      topHex = lerpHexColor(groundHex, topHex, roadFeather((roadFactor-start)/.38));
    }

    // Water Seabeds: Vast Indigo Ocean -> Cerulean Shelf -> Cyan Turquoise Shallows -> Inland Mirror Lake -> Riverbed
    if (isWater && rawHeight < waterY) {
      const depth = waterY - rawHeight;
      if (isOcean || coastalWeight > 0.45) {
        landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.PELAGIC_OCEAN_COAST;
        if (depth > 2.65) {
          topHex = OCEAN_DEEP_INDIGO_BLOCKS[sunIdx % 3];
        } else if (depth > 1.15) {
          topHex = OCEAN_MID_CERULEAN_BLOCKS[sunIdx % 3];
        } else {
          topHex = OCEAN_CYAN_SHALLOW_BLOCKS[sunIdx % 3];
        }
        cliffHex = OCEAN_MID_CERULEAN_BLOCKS[0];
      } else if (lakeMirrorWeight > 0.25) {
        landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.INLAND_MIRROR_LAKE;
        topHex = LAKE_BED_MIRROR_BLOCKS[depth > 1.2 ? 0 : 1];
      } else {
        landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.RIVER_VALLEY_GORGE;
        topHex = depth > 1.2 ? 0x344242 : 0x4b5954;
      }
      roleCode = 0;
    } else if (isVolcanicLava || volcanoWeight > 0.24) {
      // Active Volcano Basalt Cone, Ash Apron & Glowing Crimson Magma Caldera
      landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.ACTIVE_VOLCANO;
      cliffHex = VOLCANIC_BASALT_BLOCKS[strataBandIdx & 3];
      if (isVolcanicLava) {
        const lavaIdx = patchTone > 0.68 ? 2 : patchTone > 0.34 ? 1 : 0;
        topHex = VOLCANIC_MAGMA_GLOW_BLOCKS[lavaIdx];
        cliffHex = VOLCANIC_CRUST_SLAG_BLOCKS[1];
        roleCode = 5; // ROLE_VOLCANIC_EMBER
        matKind = 1.0;
      } else if (volcanoWeight > 0.56) {
        topHex = patchTone > 0.76 ? VOLCANIC_CRUST_SLAG_BLOCKS[0] : VOLCANIC_BASALT_BLOCKS[sunIdx & 3];
        roleCode = 0;
      } else {
        topHex = HOSTILE_SCORCHED_BLOCKS[sunIdx & 3];
        roleCode = 0;
      }
    } else if ((mregCode === MREG_NORTH && rawHeight > 17.5) || glacierWeight > 0.36) {
      // Alpine Snow Peaks, Knife-Edge Arêtes & Hanging Blue Glaciers
      landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.ALPINE_SNOW_GLACIER;
      cliffHex = FROSTSPINE_CLIFF_BLOCKS[strataBandIdx & 3];
      if (glacierWeight > 0.42 && cliffiness < 0.62 && rawHeight > 16.0) {
        topHex = GLACIER_ICE_BLOCKS[sunIdx & 3];
        cliffHex = GLACIER_ICE_BLOCKS[0];
        roleCode = 0;
        matKind = 0.55;
      } else if (rawHeight > 27.5 && cliffiness < 0.74) {
        topHex = ALPINE_SNOW_BLOCKS[Math.min(2, sunIdx >> 1)];
        roleCode = 0;
      } else if (rawHeight > 20.0) {
        topHex = cliffHex;
        roleCode = 0;
      }
    } else if (mregCode === MREG_WEST && rawHeight > 18.5 && roadFactor < 0.28) {
      cliffHex = COPPER_CLIFF_BLOCKS[strataBandIdx & 3];
      if (cliffiness > 0.48) {
        topHex = cliffHex;
        roleCode = 0;
      }
    } else if (mregCode === MREG_EAST && rawHeight > 38.0) {
      topHex = cliffHex;
      roleCode = 0;
    } else if (biome === BIOMES.ABYSSAL_CRAG) {
      const abyssCol = patchTone > 0.5 ? 0x383840 : 0x28282f;
      topHex = abyssCol;
      cliffHex = abyssCol;
      roleCode = 0;
    } else if (cliffiness > 0.64 && roadFactor < 0.25) {
      topHex = cliffHex;
      roleCode = 0;
    }

    let snowCover = Number(out.snowCover) || 0.0;
    if (!isWater && !isVolcanicLava && roleCode !== 5 && volcanoWeight < 0.22) {
      if (effSnow > 0.04 && rawHeight > 2.05) {
        const drift = (patchTone - 0.5) * 4.5;
        const weatherSnow = clamp(smoothstep(snowlineY - 3.5, snowlineY + 4.5, rawHeight + drift) * effSnow, 0.0, 0.96);
        snowCover = Math.max(snowCover, weatherSnow);
      }
      if (rawHeight >= PERMANENT_SNOWLINE_Y - 1.5) {
        const permSnow = clamp(smoothstep(PERMANENT_SNOWLINE_Y - 2.0, PERMANENT_SNOWLINE_Y + 2.0, rawHeight), 0.0, 0.98);
        snowCover = Math.max(snowCover, permSnow);
      }
      if (snowCover > 0.42 && cliffiness < 0.72) {
        topHex = ALPINE_SNOW_BLOCKS[snowCover > 0.76 ? 2 : 1];
        cliffHex = FROSTSPINE_CLIFF_BLOCKS[strataBandIdx & 3];
        roleCode = 0;
        landformZone = DISTANT_HORIZONS_LANDFORM_ZONES.ALPINE_SNOW_GLACIER;
      }
    }

    out.topHex = topHex;
    out.cliffHex = cliffHex;
    out.roleCode = roleCode;
    out.matKind = matKind;
    out.landformZone = landformZone;
    out.surfaceRole =
      roleCode === 5 ? ROLE_VOLCANIC_EMBER :
      roleCode === 1 ? ROLE_TURF_MEADOW :
      ROLE_ROCK_STONE;
    out.snowCover = snowCover;
    return out;
  }

  sampleHorizonPoint(wx, wz, quantizeStepM = 0.0) {
    this._evalHorizonPointInto(wx, wz, SCRATCH_SAMPLE, false, quantizeStepM > 0 ? quantizeStepM : 1.0);
    const res = { ...SCRATCH_SAMPLE };
    if (quantizeStepM > 0) {
      res.y = Math.round(res.rawHeight / quantizeStepM) * quantizeStepM;
    }
    return res;
  }

  /* ==========================================================================
   * Single 16x16 Stepped Voxel Column LOD Chunk Builder (2D Greedy + 1D Cliffs)
   * ======================================================================== */

  _isInsideAnySettlementExclusion(wx, wz, padM = 2.0) {
    if (
      wx >= HOMESTEAD_EXCL_MIN_X - 4.0 &&
      wx <= HOMESTEAD_EXCL_MAX_X + 4.0 &&
      wz >= HOMESTEAD_EXCL_MIN_Z - 4.0 &&
      wz <= HOMESTEAD_EXCL_MAX_Z + 4.0
    ) {
      return true;
    }
    const anchors = this.macroGraph?.anchors || [];
    for (let a = 0; a < anchors.length; a++) {
      const anc = anchors[a];
      const dx = wx - anc.x;
      const dz = wz - anc.z;
      const r = (anc.radius || 50) * 0.62 + padM;
      if (dx * dx + dz * dz < r * r) return true;
    }
    const list = this._settlementExclusions;
    for (let i = 0; i < list.length; i++) {
      const st = list[i];
      const dx = wx - st.x;
      const dz = wz - st.z;
      const r = st.radius * 0.98 + padM;
      if (dx * dx + dz * dz < r * r) return true;
    }
    const bfList = this._battlefieldExclusions;
    for (let i = 0; i < bfList.length; i++) {
      const bf = bfList[i];
      const dx = wx - bf.x;
      const dz = wz - bf.z;
      const r = bf.radius + padM;
      if (dx * dx + dz * dz < r * r) return true;
    }
    const pads = this.macroWorld?.levelingPads;
    if (Array.isArray(pads)) {
      for (let i = 0; i < pads.length; i++) {
        const p = pads[i];
        const dx = wx - p.x;
        const dz = wz - p.z;
        const pr = (p.kind === 'homestead_box' ? Math.max(p.halfX || 12, p.halfZ || 12) : (p.flatR || 24)) + padM;
        if (dx * dx + dz * dz < pr * pr) return true;
      }
    }
    const dynList = this._dynamicArenaExclusions;
    if (Array.isArray(dynList)) {
      for (let i = 0; i < dynList.length; i++) {
        const dz0 = dynList[i];
        if (dz0.isCircle) {
          const dx = wx - dz0.x;
          const dz = wz - dz0.z;
          const r = dz0.radius + padM;
          if (dx * dx + dz * dz < r * r) return true;
        } else if (
          wx >= dz0.minX - padM &&
          wx <= dz0.maxX + padM &&
          wz >= dz0.minZ - padM &&
          wz <= dz0.maxZ + padM
        ) {
          return true;
        }
      }
    }
    return false;
  }

  _buildChunkCacheKey(lodLevel, chunkX, chunkZ, qualityMode, seasonId, showDecor, subChunkMask) {
    let key = `${lodLevel}:${chunkX}:${chunkZ}:${qualityMode}:${seasonId}`;
    if (this._seasonState.snowBucket > 0) key += `:s${this._seasonState.snowBucket}`;
    if (!showDecor) key += ':bare';
    if (subChunkMask > 0) key += `:m${subChunkMask}`;
    return key;
  }

  _getOrBuildLodChunkNow(task) {
    const cached = this._chunkGeometryCache.get(task.key);
    if (cached !== undefined) return cached;
    const built = this._buildSingleLodChunk(task);
    if (this._chunkGeometryCache.size >= DH_MAX_CHUNK_CACHE_ENTRIES) {
      let evicted = 0;
      for (const oldKey of this._chunkGeometryCache.keys()) {
        this._chunkGeometryCache.delete(oldKey);
        if (++evicted >= 640) break;
      }
    }
    this._chunkGeometryCache.set(task.key, built);
    return built;
  }

  _buildSingleLodChunk(task) {
    const { lodLevel, chunkX, chunkZ, ringSpec, qualityPreset, showDecor, subChunkMask } = task;
    const N = DISTANT_HORIZONS_CELLS_PER_CHUNK; // 16
    const stepXZ = ringSpec.stepXZ;
    const stepY = ringSpec.stepY;
    const invStepY = 1.0 / stepY;
    const skirtDropM = ringSpec.skirtDropM;
    const chunkSpanM = ringSpec.chunkSpanM;
    const originX = chunkX * chunkSpanM;
    const originZ = chunkZ * chunkSpanM;
    const maxX = originX + chunkSpanM;
    const maxZ = originZ + chunkSpanM;

    const solidBuf = this._chunkBuildSolidBuf;
    const waterBuf = this._chunkBuildWaterBuf;
    solidBuf.reset();
    waterBuf.reset();

    const g = SCRATCH_LOD_GRID;
    const padQY = g.padQY;
    const padQYInt = g.padQYInt;
    const activeCell = g.activeCell;
    const visited = g.visited;
    const topHexArr = g.topHex;
    const cliffHexArr = g.cliffHex;
    const roleCodeArr = g.roleCode;
    const matKindCodeArr = g.matKindCode;
    const aoMaskArr = g.aoMask;
    const waterQIntArr = g.waterQInt;
    const waterDepthDmArr = g.waterDepthDm;
    const canTreeArr = g.canTree;
    const standByteArr = g.standByte;
    const ecozoneArr = g.ecozoneCode;
    const snowByteArr = g.snowByte;

    // Collect distant unloaded settlements & hostile fortresses overlapping this chunk
    const localUnloadedCities = [];
    if (showDecor && this._citySkylineRecords.length > 0) {
      for (let i = 0; i < this._citySkylineRecords.length; i++) {
        const c = this._citySkylineRecords[i];
        if (this._loadedSettlementIds.has(c.id)) continue;
        const pad = c.radius + 16.0;
        if (maxX >= c.x - pad && originX <= c.x + pad && maxZ >= c.z - pad && originZ <= c.z + pad) {
          localUnloadedCities.push(c);
        }
      }
    }

    // 1. Initialize active cell mask
    let activeCount = 0;
    for (let iz = 0; iz < N; iz++) {
      for (let ix = 0; ix < N; ix++) {
        let act = 1;
        if (subChunkMask !== 0) {
          const bit = 1 << ((iz >= 8 ? 2 : 0) + (ix >= 8 ? 1 : 0));
          if ((subChunkMask & bit) !== 0) act = 0;
        }
        activeCell[iz * N + ix] = act;
        activeCount += act;
      }
    }

    if (activeCount === 0) {
      return {
        key: task.key,
        lodLevel,
        chunkX,
        chunkZ,
        minX: originX,
        maxX,
        minZ: originZ,
        maxZ,
        solid: solidBuf.snapshotCompactPayload(),
        water: null,
        treeCount: 0,
        minTreeHeightM: 0,
        maxTreeHeightM: 0,
        speciesCounts: null,
        cityBlockCount: 0,
      };
    }

    // 2. Sample 18x18 padded voxel column heights & discrete voxel block materials
    const sample = SCRATCH_SAMPLE;
    for (let hz = 0; hz < CHUNK_PAD_DIM; hz++) {
      const iz = hz - 1;
      const wz = originZ + (iz + 0.5) * stepXZ;
      for (let hx = 0; hx < CHUNK_PAD_DIM; hx++) {
        const ix = hx - 1;
        const wx = originX + (ix + 0.5) * stepXZ;
        const isInterior = ix >= 0 && ix < N && iz >= 0 && iz < N;
        const pIdx = hz * CHUNK_PAD_DIM + hx;

        this._evalHorizonPointInto(wx, wz, sample, !isInterior, stepXZ);
        let rawH = sample.rawHeight;
        const wonder = this.wonderWorld?.column(wx, wz);
        if (wonder) {
          // Raised runs are supplied by the streamed 3D relief. A single
          // heightfield here would fill in the aperture of the sea arch.
          rawH = Math.min(wonder.baseY, wonder.groundY);
          sample.isWater = wonder.waterY !== null;
          sample.waterY = wonder.waterY ?? rawH;
          sample.topHex = sample.cliffHex = wonder.color;
        }
        let underDistantCity = null;

        if (localUnloadedCities.length > 0) {
          for (let c = 0; c < localUnloadedCities.length; c++) {
            const city = localUnloadedCities[c];
            const dist = Math.hypot(wx - city.x, wz - city.z);
            if (dist < city.acropolisRadius + stepXZ) {
              const blend = 1.0 - smoothstep(city.acropolisRadius * 0.78, city.acropolisRadius + stepXZ, dist);
              // When MacroWorldGraph exists, its native levelingPads already grade settlements 1:1 with near-field chunks
              if (!this.macroWorld) {
                rawH = lerp(rawH, city.y, blend);
              }
              if (blend > 0.45 && !sample.isWater) underDistantCity = city;
            }
          }
        }

        let qInt = Math.round(rawH * invStepY);
        // Prevent submerged seabed / lakebed / riverbed columns in coarse LOD2..LOD4 from rounding above the water surface
        if (isInterior && sample.isWater && !sample.isVolcanicLava && rawH < sample.waterY - 0.04) {
          const maxSubmergedQInt = Math.floor((sample.waterY - 0.08) * invStepY);
          if (qInt > maxSubmergedQInt) qInt = maxSubmergedQInt;
        }
        const qY = qInt * stepY;
        padQYInt[pIdx] = qInt;
        padQY[pIdx] = qY;

        if (isInterior) {
          const cIdx = iz * N + ix;
          if (underDistantCity) {
            const defaultPal = underDistantCity.isHostile
              ? POLITY_SKYLINE_PALETTES.hostile_obsidian_pact
              : POLITY_SKYLINE_PALETTES.default_polity;
            const pal = POLITY_SKYLINE_PALETTES[underDistantCity.polityId] || defaultPal;
            topHexArr[cIdx] = pal.plinthHex;
            cliffHexArr[cIdx] = pal.plinthHex;
            roleCodeArr[cIdx] = 0;
            matKindCodeArr[cIdx] = 0;
            waterQIntArr[cIdx] = -32768;
            waterDepthDmArr[cIdx] = 0;
            canTreeArr[cIdx] = 0;
            standByteArr[cIdx] = 0;
            ecozoneArr[cIdx] = ECO_TEMPERATE_MIXED;
            snowByteArr[cIdx] = 0;
          } else {
            topHexArr[cIdx] = sample.topHex;
            cliffHexArr[cIdx] = sample.cliffHex;
            roleCodeArr[cIdx] = sample.roleCode;
            matKindCodeArr[cIdx] = sample.matKind >= 0.5 ? 1 : 0;
            snowByteArr[cIdx] = clamp((sample.snowCover * 255) | 0, 0, 255);

            // Exact 0.05m water quantization: Ocean SEA_LEVEL_Y (3.80m -> 76) & Lakes (39.50m/22.80m/12.60m/5.40m) have 0.00m error!
            let qWaterY = sample.waterY;
            if (!sample.isOcean && !sample.isLake && Math.abs(sample.waterY - SEA_LEVEL_Y) >= 0.08) {
              const rStep = stepY <= 0.5 ? 0.25 : 0.5;
              qWaterY = Math.round(sample.waterY / rStep) * rStep;
            } else if (Math.abs(sample.waterY - SEA_LEVEL_Y) < 0.08) {
              qWaterY = SEA_LEVEL_Y;
            }
            if (sample.isWater && !sample.isVolcanicLava && qY < qWaterY - 0.03) {
              waterQIntArr[cIdx] = Math.round(qWaterY * 20.0);
              waterDepthDmArr[cIdx] = clamp(Math.round(Math.max(0.1, qWaterY - rawH) * 10.0), 1, 600);
            } else {
              waterQIntArr[cIdx] = -32768;
              waterDepthDmArr[cIdx] = 0;
            }

            // Determine ecological zone & natural forest stand eligibility for 7-species tree generator
            const isDeadwoodRealm =
              (sample.volcanoWeight > 0.16 && sample.volcanoWeight < 0.66 && !sample.isVolcanicLava) ||
              sample.hostileWeight > 0.24 ||
              sample.biome === BIOMES.SUNKEN_MARSH_RUINS ||
              sample.biome === BIOMES.ABYSSAL_CRAG;

            const isCoastalBelt =
              !sample.isWater &&
              (sample.coastalWeight > 0.18 || sample.macroZone === MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST);

            const isPlateauBelt =
              sample.plateauWeight > 0.36 ||
              sample.macroZone === MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU ||
              sample.biome === BIOMES.BROKEN_BADLANDS;

            const minDryGroundY = isCoastalBelt
              ? SEA_LEVEL_Y + 1.25
              : Math.max(WATER_LEVEL_Y, sample.waterY) + 0.35;

            const isSnowMountainZone =
              sample.macroZone === MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN ||
              sample.landformZone === DISTANT_HORIZONS_LANDFORM_ZONES.ALPINE_SNOW_GLACIER;
            const isHighSnowlineBelt = isSnowMountainZone || rawH >= 28.5 || sample.snowCover >= 0.36;
            const aboveBarrenSnowPeakLine =
              rawH >= PERMANENT_SNOWLINE_Y + 1.8 ||
              (isSnowMountainZone && (rawH >= 33.2 || sample.snowCover >= 0.60 || sample.cliffiness >= 0.36)) ||
              (rawH >= 30.0 && (sample.snowCover >= 0.62 || sample.cliffiness >= 0.38));

            if (
              showDecor && !wonder &&
              lodLevel <= qualityPreset.maxTreeLod &&
              !sample.isWater &&
              !sample.isOcean &&
              !sample.isLake &&
              !sample.isVolcanicLava &&
              !aboveBarrenSnowPeakLine &&
              sample.volcanoWeight < 0.68 &&
              sample.roadFactor < 0.18 &&
              sample.riverFactor < 0.48 &&
              sample.cliffiness < 0.56 &&
              rawH > minDryGroundY &&
              sample.snowCover < 0.66 &&
              (sample.glacierWeight ?? 0) < 0.34 &&
              (sample.treeDensityMacro < 0 || sample.treeDensityMacro > 0.006 || isDeadwoodRealm)
            ) {
              canTreeArr[cIdx] = 1;
              let eco = ECO_TEMPERATE_MIXED;
              let effStand = sample.forestStand;

              if (sample.volcanoWeight > 0.18 || (sample.hostileWeight > 0.24 && sample.hostileBlightCode === 1)) {
                eco = ECO_VOLCANIC_SCORCHED;
                effStand = Math.max(0.32, sample.forestStand * 0.65);
              } else if (isHighSnowlineBelt) {
                // High-altitude snowline transition belt (>=28.5m or snow_mountain): sparse hardy snow-capped conifers only
                eco = ECO_ALPINE_CONIFER;
                effStand = clamp(sample.forestStand * 0.62, 0.0, 0.46);
              } else if (
                (sample.hostileWeight > 0.24 && sample.hostileBlightCode === 2) ||
                sample.biome === BIOMES.SUNKEN_MARSH_RUINS ||
                sample.biome === BIOMES.ABYSSAL_CRAG
              ) {
                eco = ECO_WITHERED_SWAMP_BLIGHT;
                effStand = Math.max(0.34, sample.forestStand * 0.72);
              } else if (isCoastalBelt) {
                eco = ECO_COASTAL_LITTORAL;
                effStand = Math.max(0.34, sample.forestStand * 0.85);
              } else if (isPlateauBelt) {
                eco = ECO_PLATEAU_SAVANNA;
                // Savanna acacias form scattered groves across plateaus rather than solid walls
                effStand = clamp(sample.forestStand * 0.88, 0.0, 0.82);
              } else if (
                sample.mregCode === MREG_NORTH ||
                sample.biome === BIOMES.ALPINE_PINE_RIDGE ||
                rawH > 16.5 ||
                wz < -260.0
              ) {
                eco = ECO_ALPINE_CONIFER;
              } else if (
                sample.riverFactor > 0.16 ||
                (sample.lakeMirrorWeight ?? 0) > 0.10 ||
                (sample.moisture > 0.62 && rawH < 12.5)
              ) {
                eco = ECO_RIPARIAN_BIRCH;
              } else if (sample.biome === BIOMES.AUTUMN_OAK_WOOD || sample.mregCode === MREG_EAST) {
                eco = ECO_AUTUMN_MAPLE_BELT;
              }

              // Keep cultivated farmland, nomad pastures, and dwarven slag outskirts open with only sparse hedgerow trees
              if ((sample.outskirtsWeight || 0) > 0.30) {
                const ok = sample.outskirtsKind || 0;
                if (ok === OUTSKIRTS_KIND_HUMAN_WHEAT || ok === OUTSKIRTS_KIND_NOMAD_PASTURE || ok === OUTSKIRTS_KIND_CARAVAN_TERRACE) {
                  effStand *= 0.18;
                  if (effStand < 0.09) canTreeArr[cIdx] = 0;
                } else if (ok === OUTSKIRTS_KIND_DWARF_SLAG) {
                  effStand *= 0.24;
                  if (effStand < 0.10) canTreeArr[cIdx] = 0;
                }
              }

              // Suppress non-deadwood/non-acacia trees in stark badlands
              if (sample.biome === BIOMES.BROKEN_BADLANDS && !isDeadwoodRealm && !isPlateauBelt) {
                canTreeArr[cIdx] = 0;
              }

              ecozoneArr[cIdx] = eco;
              standByteArr[cIdx] = clamp((effStand * 255) | 0, 0, 255);
            } else {
              canTreeArr[cIdx] = 0;
              ecozoneArr[cIdx] = ECO_TEMPERATE_MIXED;
              standByteArr[cIdx] = 0;
            }
          }
        }
      }
    }

    // 3. Bake 4-Corner Voxel Step AO (0.45 .. 1.0) for each active cell
    for (let iz = 0; iz < N; iz++) {
      const hz = iz + 1;
      for (let ix = 0; ix < N; ix++) {
        const cIdx = iz * N + ix;
        if (!activeCell[cIdx]) {
          aoMaskArr[cIdx] = 0;
          continue;
        }
        const hx = ix + 1;
        const cY = padQYInt[hz * CHUNK_PAD_DIM + hx];

        const wH = padQYInt[hz * CHUNK_PAD_DIM + (hx - 1)] > cY ? 1 : 0;
        const eH = padQYInt[hz * CHUNK_PAD_DIM + (hx + 1)] > cY ? 1 : 0;
        const nH = padQYInt[(hz - 1) * CHUNK_PAD_DIM + hx] > cY ? 1 : 0;
        const sH = padQYInt[(hz + 1) * CHUNK_PAD_DIM + hx] > cY ? 1 : 0;

        const nwH = padQYInt[(hz - 1) * CHUNK_PAD_DIM + (hx - 1)] > cY ? 1 : 0;
        const swH = padQYInt[(hz + 1) * CHUNK_PAD_DIM + (hx - 1)] > cY ? 1 : 0;
        const seH = padQYInt[(hz + 1) * CHUNK_PAD_DIM + (hx + 1)] > cY ? 1 : 0;
        const neH = padQYInt[(hz - 1) * CHUNK_PAD_DIM + (hx + 1)] > cY ? 1 : 0;

        const occ0 = (wH && nH) ? 3 : (wH + nH + nwH);
        const occ1 = (wH && sH) ? 3 : (wH + sH + swH);
        const occ2 = (eH && sH) ? 3 : (eH + sH + seH);
        const occ3 = (eH && nH) ? 3 : (eH + nH + neH);

        aoMaskArr[cIdx] = occ0 | (occ1 << 2) | (occ2 << 4) | (occ3 << 6);
      }
    }

    // 4. 2D Greedy Top-Face Merging across 16x16 Horizontal Voxel Tops (normal strictly (0, 1, 0))
    visited.fill(0);
    for (let iz = 0; iz < N; iz++) {
      for (let ix = 0; ix < N; ix++) {
        const idx0 = iz * N + ix;
        if (visited[idx0] || !activeCell[idx0]) continue;

        const qInt = padQYInt[(iz + 1) * CHUNK_PAD_DIM + (ix + 1)];
        const tHex = topHexArr[idx0];
        const rCode = roleCodeArr[idx0];
        const mCode = matKindCodeArr[idx0];
        const aMask = aoMaskArr[idx0];

        let w = 1;
        while (ix + w < N) {
          const nIdx = iz * N + (ix + w);
          if (
            visited[nIdx] ||
            !activeCell[nIdx] ||
            padQYInt[(iz + 1) * CHUNK_PAD_DIM + (ix + w + 1)] !== qInt ||
            topHexArr[nIdx] !== tHex ||
            roleCodeArr[nIdx] !== rCode ||
            matKindCodeArr[nIdx] !== mCode ||
            aoMaskArr[nIdx] !== aMask
          ) {
            break;
          }
          w++;
        }

        let h = 1;
        outerH: while (iz + h < N) {
          const rowBase = (iz + h) * N;
          const pRowBase = (iz + h + 1) * CHUNK_PAD_DIM;
          for (let dx = 0; dx < w; dx++) {
            const nIdx = rowBase + ix + dx;
            if (
              visited[nIdx] ||
              !activeCell[nIdx] ||
              padQYInt[pRowBase + (ix + dx + 1)] !== qInt ||
              topHexArr[nIdx] !== tHex ||
              roleCodeArr[nIdx] !== rCode ||
              matKindCodeArr[nIdx] !== mCode ||
              aoMaskArr[nIdx] !== aMask
            ) {
              break outerH;
            }
          }
          h++;
        }

        for (let dz = 0; dz < h; dz++) {
          const rOff = (iz + dz) * N + ix;
          for (let dx = 0; dx < w; dx++) {
            visited[rOff + dx] = 1;
          }
        }

        const x0 = originX + ix * stepXZ;
        const x1 = x0 + w * stepXZ;
        const z0 = originZ + iz * stepXZ;
        const z1 = z0 + h * stepXZ;
        const y = qInt * stepY;

        const isEmber = rCode === 5;
        const ao0 = isEmber ? 1.0 : VOXEL_STEP_AO_LUT[aMask & 3];
        const ao1 = isEmber ? 1.0 : VOXEL_STEP_AO_LUT[(aMask >>> 2) & 3];
        const ao2 = isEmber ? 1.0 : VOXEL_STEP_AO_LUT[(aMask >>> 4) & 3];
        const ao3 = isEmber ? 1.0 : VOXEL_STEP_AO_LUT[(aMask >>> 6) & 3];
        const surfRole = isEmber ? ROLE_VOLCANIC_EMBER : rCode === 1 ? ROLE_TURF_MEADOW : ROLE_ROCK_STONE;

        solidBuf.emitTopQuad(
          x0, z0, x1, z1, y,
          tHex,
          ao0, ao1, ao2, ao3,
          surfRole,
          mCode ? 1.0 : 0.0
        );
      }
    }

    // 5. 1D Greedy Vertical Voxel Cliff Risers + Watertight Inter-LOD Boundary Skirts
    this._emitGreedyChunkVerticalWalls(solidBuf, originX, originZ, stepXZ, skirtDropM);

    // 6. 2D Greedy Stepped Voxel Water Surface & Waterfall Cascade Risers (Rivers, Lakes & Ocean)
    this._emitGreedyChunkSteppedWater(waterBuf, originX, originZ, stepXZ);

    // 7. Polymorphic 7-Species x Random Height/Girth/Hue Clustered Voxel Forest Sea (LOD1..LOD3)
    let treeCount = 0;
    let minTreeHeightM = 0;
    let maxTreeHeightM = 0;
    let speciesCounts = null;
    if (showDecor && lodLevel <= qualityPreset.maxTreeLod) {
      const treeStats = this._emitChunkMergedVoxelTrees(
        solidBuf,
        lodLevel,
        originX,
        originZ,
        maxX,
        maxZ,
        stepXZ,
        qualityPreset.treeDensity
      );
      treeCount = treeStats.count;
      minTreeHeightM = treeStats.minH;
      maxTreeHeightM = treeStats.maxH;
      speciesCounts = treeStats.speciesCounts;
    }

    // 8. Distant Procedural Settlement, Royal Capital & Hostile Dark Stronghold Voxel Skylines
    let cityBlockCount = 0;
    if (showDecor && localUnloadedCities.length > 0) {
      for (let c = 0; c < localUnloadedCities.length; c++) {
        const blocks = localUnloadedCities[c].blocks;
        for (let b = 0; b < blocks.length; b++) {
          const blk = blocks[b];
          if (blk.cx >= originX && blk.cx < maxX && blk.cz >= originZ && blk.cz < maxZ) {
            const cellX = clamp(Math.floor((blk.cx - originX) / stepXZ), 0, N - 1);
            const cellZ = clamp(Math.floor((blk.cz - originZ) / stepXZ), 0, N - 1);
            if (!activeCell[cellZ * N + cellX]) continue;
            const isEmberRole = blk.role === ROLE_VOLCANIC_EMBER;
            solidBuf.emitVoxelBox(
              blk.x0, blk.y0, blk.z0,
              blk.x1, blk.y1, blk.z1,
              blk.topHex, blk.wallHex,
              isEmberRole ? 0.96 : 0.56,
              isEmberRole ? 1.00 : 0.96,
              blk.role,
              blk.matKind,
              false
            );
            cityBlockCount++;
          }
        }
      }
    }

    return {
      key: task.key,
      lodLevel,
      chunkX,
      chunkZ,
      minX: originX,
      maxX,
      minZ: originZ,
      maxZ,
      solid: solidBuf.snapshotCompactPayload(),
      water: waterBuf.snapshotCompactPayload(),
      treeCount,
      minTreeHeightM,
      maxTreeHeightM,
      speciesCounts,
      cityBlockCount,
    };
  }

  _resolveVerticalStepWallSpec(cIdx, yTop, yNei, isBorder, skirtDropM, outSpec) {
    const g = SCRATCH_LOD_GRID;
    const actualDrop = yTop - yNei;
    const isRockTop = g.roleCode[cIdx] !== 1;
    const cliffHex = g.cliffHex[cIdx];
    const topHex = g.topHex[cIdx];

    if (isBorder) {
      const yBot = Math.min(yTop, yNei) - skirtDropM;
      if (yTop <= yBot) return false;
      if (actualDrop >= 1.5 || actualDrop <= 0.01 || isRockTop) {
        outSpec.hasUpperLip = false;
        outSpec.yBot = yBot;
        outSpec.yTop = yTop;
        outSpec.hex = cliffHex;
        outSpec.role = ROLE_ROCK_STONE;
        outSpec.aoBot = 0.46;
        outSpec.aoTop = actualDrop > 0.01 ? 0.90 : 0.78;
        return true;
      }
      outSpec.hasUpperLip = true;
      outSpec.lipBot = yNei;
      outSpec.lipTop = yTop;
      outSpec.lipHex = lerpHexColor(topHex, 0x5c503f, 0.48);
      outSpec.yBot = yBot;
      outSpec.yTop = yNei;
      outSpec.hex = cliffHex;
      outSpec.role = ROLE_ROCK_STONE;
      outSpec.aoBot = 0.46;
      outSpec.aoTop = 0.68;
      return true;
    }

    if (actualDrop <= 0.001) return false;
    outSpec.hasUpperLip = false;
    outSpec.yBot = yNei;
    outSpec.yTop = yTop;

    if (actualDrop >= 1.5 || isRockTop) {
      outSpec.hex = cliffHex;
      outSpec.role = ROLE_ROCK_STONE;
      outSpec.aoBot = 0.46;
      outSpec.aoTop = 0.92;
    } else {
      outSpec.hex = lerpHexColor(topHex, 0x5c503f, 0.46);
      outSpec.role = ROLE_TURF_MEADOW;
      outSpec.aoBot = 0.54;
      outSpec.aoTop = 0.95;
    }
    return true;
  }

  _emitGreedyChunkVerticalWalls(solidBuf, originX, originZ, stepXZ, skirtDropM) {
    const N = DISTANT_HORIZONS_CELLS_PER_CHUNK;
    const g = SCRATCH_LOD_GRID;
    const padQY = g.padQY;
    const activeCell = g.activeCell;
    const spec = {
      hasUpperLip: false,
      lipBot: 0,
      lipTop: 0,
      lipHex: 0,
      yBot: 0,
      yTop: 0,
      hex: 0,
      role: ROLE_ROCK_STONE,
      aoBot: 0.46,
      aoTop: 0.92,
    };

    // -X (West) & +X (East) walls: scan runs along Z
    for (let dir = 0; dir < 2; dir++) {
      const dx = dir === 0 ? -1 : 1;
      for (let ix = 0; ix < N; ix++) {
        const wallX = originX + (dir === 0 ? ix : ix + 1) * stepXZ;
        let runActive = false;
        let runStartIz = 0;
        let rYBot = 0, rYTop = 0, rHex = 0, rRole = 0, rAoBot = 0, rAoTop = 0;

        const flushRunX = (endIz) => {
          if (!runActive) return;
          const z0 = originZ + runStartIz * stepXZ;
          const z1 = originZ + endIz * stepXZ;
          if (dir === 0) {
            solidBuf.emitWallNX(wallX, z0, z1, rYBot, rYTop, rHex, rAoBot, rAoTop, rRole, 0.0);
          } else {
            solidBuf.emitWallPX(wallX, z0, z1, rYBot, rYTop, rHex, rAoBot, rAoTop, rRole, 0.0);
          }
          runActive = false;
        };

        for (let iz = 0; iz < N; iz++) {
          const cIdx = iz * N + ix;
          if (!activeCell[cIdx]) {
            flushRunX(iz);
            continue;
          }
          const nx = ix + dx;
          const isBorder = nx < 0 || nx >= N || !activeCell[iz * N + nx];
          const yTop = padQY[(iz + 1) * CHUNK_PAD_DIM + (ix + 1)];
          const yNei = padQY[(iz + 1) * CHUNK_PAD_DIM + (nx + 1)];

          if (!this._resolveVerticalStepWallSpec(cIdx, yTop, yNei, isBorder, skirtDropM, spec)) {
            flushRunX(iz);
            continue;
          }

          if (spec.hasUpperLip) {
            const z0 = originZ + iz * stepXZ;
            const z1 = z0 + stepXZ;
            if (dir === 0) {
              solidBuf.emitWallNX(wallX, z0, z1, spec.lipBot, spec.lipTop, spec.lipHex, 0.56, 0.95, ROLE_TURF_MEADOW, 0.0);
            } else {
              solidBuf.emitWallPX(wallX, z0, z1, spec.lipBot, spec.lipTop, spec.lipHex, 0.56, 0.95, ROLE_TURF_MEADOW, 0.0);
            }
          }

          if (
            runActive &&
            Math.abs(rYBot - spec.yBot) < 1e-4 &&
            Math.abs(rYTop - spec.yTop) < 1e-4 &&
            rHex === spec.hex &&
            rRole === spec.role
          ) {
            continue;
          }
          flushRunX(iz);
          runActive = true;
          runStartIz = iz;
          rYBot = spec.yBot;
          rYTop = spec.yTop;
          rHex = spec.hex;
          rRole = spec.role;
          rAoBot = spec.aoBot;
          rAoTop = spec.aoTop;
        }
        flushRunX(N);
      }
    }

    // -Z (North) & +Z (South) walls: scan runs along X
    for (let dir = 0; dir < 2; dir++) {
      const dz = dir === 0 ? -1 : 1;
      for (let iz = 0; iz < N; iz++) {
        const wallZ = originZ + (dir === 0 ? iz : iz + 1) * stepXZ;
        let runActive = false;
        let runStartIx = 0;
        let rYBot = 0, rYTop = 0, rHex = 0, rRole = 0, rAoBot = 0, rAoTop = 0;

        const flushRunZ = (endIx) => {
          if (!runActive) return;
          const x0 = originX + runStartIx * stepXZ;
          const x1 = originX + endIx * stepXZ;
          if (dir === 0) {
            solidBuf.emitWallNZ(x0, x1, wallZ, rYBot, rYTop, rHex, rAoBot, rAoTop, rRole, 0.0);
          } else {
            solidBuf.emitWallPZ(x0, x1, wallZ, rYBot, rYTop, rHex, rAoBot, rAoTop, rRole, 0.0);
          }
          runActive = false;
        };

        for (let ix = 0; ix < N; ix++) {
          const cIdx = iz * N + ix;
          if (!activeCell[cIdx]) {
            flushRunZ(ix);
            continue;
          }
          const nz = iz + dz;
          const isBorder = nz < 0 || nz >= N || !activeCell[nz * N + ix];
          const yTop = padQY[(iz + 1) * CHUNK_PAD_DIM + (ix + 1)];
          const yNei = padQY[(nz + 1) * CHUNK_PAD_DIM + (ix + 1)];

          if (!this._resolveVerticalStepWallSpec(cIdx, yTop, yNei, isBorder, skirtDropM, spec)) {
            flushRunZ(ix);
            continue;
          }

          if (spec.hasUpperLip) {
            const x0 = originX + ix * stepXZ;
            const x1 = x0 + stepXZ;
            if (dir === 0) {
              solidBuf.emitWallNZ(x0, x1, wallZ, spec.lipBot, spec.lipTop, spec.lipHex, 0.56, 0.95, ROLE_TURF_MEADOW, 0.0);
            } else {
              solidBuf.emitWallPZ(x0, x1, wallZ, spec.lipBot, spec.lipTop, spec.lipHex, 0.56, 0.95, ROLE_TURF_MEADOW, 0.0);
            }
          }

          if (
            runActive &&
            Math.abs(rYBot - spec.yBot) < 1e-4 &&
            Math.abs(rYTop - spec.yTop) < 1e-4 &&
            rHex === spec.hex &&
            rRole === spec.role
          ) {
            continue;
          }
          flushRunZ(ix);
          runActive = true;
          runStartIx = ix;
          rYBot = spec.yBot;
          rYTop = spec.yTop;
          rHex = spec.hex;
          rRole = spec.role;
          rAoBot = spec.aoBot;
          rAoTop = spec.aoTop;
        }
        flushRunZ(N);
      }
    }
  }

  _emitGreedyChunkSteppedWater(waterBuf, originX, originZ, stepXZ) {
    const N = DISTANT_HORIZONS_CELLS_PER_CHUNK;
    const g = SCRATCH_LOD_GRID;
    const activeCell = g.activeCell;
    const waterQInt = g.waterQInt;
    const waterDepthDm = g.waterDepthDm;
    const visited = g.visited;
    visited.fill(0);

    for (let iz = 0; iz < N; iz++) {
      for (let ix = 0; ix < N; ix++) {
        const idx0 = iz * N + ix;
        const wq = waterQInt[idx0];
        if (visited[idx0] || !activeCell[idx0] || wq <= -32768) continue;

        let w = 1;
        while (ix + w < N) {
          const nIdx = iz * N + (ix + w);
          if (visited[nIdx] || !activeCell[nIdx] || waterQInt[nIdx] !== wq) break;
          w++;
        }

        let h = 1;
        outerW: while (iz + h < N) {
          const rBase = (iz + h) * N;
          for (let dx = 0; dx < w; dx++) {
            const nIdx = rBase + ix + dx;
            if (visited[nIdx] || !activeCell[nIdx] || waterQInt[nIdx] !== wq) break outerW;
          }
          h++;
        }

        let sumDepthDm = 0;
        for (let dz = 0; dz < h; dz++) {
          const rOff = (iz + dz) * N + ix;
          for (let dx = 0; dx < w; dx++) {
            visited[rOff + dx] = 1;
            sumDepthDm += waterDepthDm[rOff + dx];
          }
        }

        const x0 = originX + ix * stepXZ;
        const x1 = x0 + w * stepXZ;
        const z0 = originZ + iz * stepXZ;
        const z1 = z0 + h * stepXZ;
        const wy = wq * 0.05;
        const avgDepthM = Math.max(0.10, sumDepthDm / (w * h * 10.0));

        waterBuf.pushWaterQuad(
          x0, wy, z0,
          x0, wy, z1,
          x1, wy, z1,
          x1, wy, z0,
          0, 1, 0,
          (x1 - x0) * 0.12,
          (z1 - z0) * 0.12,
          avgDepthM
        );
      }
    }

    for (let iz = 0; iz < N; iz++) {
      for (let ix = 0; ix < N; ix++) {
        const cIdx = iz * N + ix;
        const wq = waterQInt[cIdx];
        if (!activeCell[cIdx] || wq <= -32768) continue;
        const wy = wq * 0.05;
        const dHere = Math.max(0.15, waterDepthDm[cIdx] * 0.1);
        const x0 = originX + ix * stepXZ;
        const x1 = x0 + stepXZ;
        const z0 = originZ + iz * stepXZ;
        const z1 = z0 + stepXZ;

        if (ix + 1 < N && activeCell[cIdx + 1] && waterQInt[cIdx + 1] > -32768 && waterQInt[cIdx + 1] !== wq) {
          const wyE = waterQInt[cIdx + 1] * 0.05;
          if (wy > wyE) {
            waterBuf.pushWaterQuad(x1, wyE, z1, x1, wyE, z0, x1, wy, z0, x1, wy, z1, 1, 0, 0, stepXZ * 0.12, (wy - wyE) * 0.25, dHere);
          } else {
            waterBuf.pushWaterQuad(x1, wy, z0, x1, wy, z1, x1, wyE, z1, x1, wyE, z0, -1, 0, 0, stepXZ * 0.12, (wyE - wy) * 0.25, dHere);
          }
        }
        if (iz + 1 < N && activeCell[cIdx + N] && waterQInt[cIdx + N] > -32768 && waterQInt[cIdx + N] !== wq) {
          const wyS = waterQInt[cIdx + N] * 0.05;
          if (wy > wyS) {
            waterBuf.pushWaterQuad(x0, wyS, z1, x1, wyS, z1, x1, wy, z1, x0, wy, z1, 0, 0, 1, stepXZ * 0.12, (wy - wyS) * 0.25, dHere);
          } else {
            waterBuf.pushWaterQuad(x1, wy, z1, x0, wy, z1, x0, wyS, z1, x1, wyS, z1, 0, 0, -1, stepXZ * 0.12, (wyS - wy) * 0.25, dHere);
          }
        }
      }
    }
  }

  /* ==========================================================================
   * Polymorphic 7-Species x Random Height/Girth/Hue Clustered Voxel Forest Sea
   * ======================================================================== */

  _selectTreeSpeciesForEcozone(ecozone, baseY, pick01, subPick01) {
    // Strictly forbid broadleaf / savanna / giant trees at high altitude (baseY >= 28.5m)
    if (baseY >= 28.5 && ecozone !== ECO_VOLCANIC_SCORCHED && ecozone !== ECO_WITHERED_SWAMP_BLIGHT) {
      return TREE_SP_SPRUCE_FIR;
    }
    switch (ecozone) {
      case ECO_VOLCANIC_SCORCHED:
      case ECO_WITHERED_SWAMP_BLIGHT:
        return TREE_SP_CHARRED_DEADWOOD;

      case ECO_COASTAL_LITTORAL:
        if (pick01 < 0.68) return TREE_SP_COASTAL_PALM;
        if (pick01 < 0.86) return TREE_SP_OAK_BEECH;
        return TREE_SP_PLATEAU_ACACIA;

      case ECO_PLATEAU_SAVANNA:
        if (pick01 < 0.64) return TREE_SP_PLATEAU_ACACIA;
        if (pick01 < 0.84) return TREE_SP_OAK_BEECH;
        return subPick01 < 0.5 ? TREE_SP_MAPLE_LARCH : TREE_SP_CHARRED_DEADWOOD;

      case ECO_ALPINE_CONIFER:
        if (baseY >= 19.5 || pick01 < 0.78) return TREE_SP_SPRUCE_FIR;
        if (pick01 < 0.90) return TREE_SP_BIRCH_POPLAR;
        return TREE_SP_MAPLE_LARCH;

      case ECO_RIPARIAN_BIRCH:
        if (pick01 < 0.54) return TREE_SP_BIRCH_POPLAR;
        if (pick01 < 0.80) return TREE_SP_OAK_BEECH;
        return TREE_SP_MAPLE_LARCH;

      case ECO_AUTUMN_MAPLE_BELT:
        if (pick01 < 0.48) return TREE_SP_MAPLE_LARCH;
        if (pick01 < 0.78) return TREE_SP_OAK_BEECH;
        if (pick01 < 0.91) return TREE_SP_BIRCH_POPLAR;
        return TREE_SP_SPRUCE_FIR;

      case ECO_TEMPERATE_MIXED:
      default:
        if (pick01 < 0.34) return TREE_SP_OAK_BEECH;
        if (pick01 < 0.58) return TREE_SP_MAPLE_LARCH;
        if (pick01 < 0.76) return TREE_SP_SPRUCE_FIR;
        if (pick01 < 0.92) return TREE_SP_BIRCH_POPLAR;
        return TREE_SP_PLATEAU_ACACIA;
    }
  }

  /**
   * Emits a single polymorphic stepped voxel tree (100% axis-aligned orthogonal boxes)
   * across 7 distinct silhouettes with continuous height (4.5m .. 20.0m), variable trunk
   * girth (0.55m .. 2.10m), asymmetric multi-cluster crowns, and oil-painting per-tree hue shifts.
   * Returns exact emitted tree height above baseY in meters.
   */
  _emitSinglePolymorphicVoxelTree(solidBuf, lodLevel, species, ecozone, sx, sz, baseY, snowByte, stand01, h0, h1, h2) {
    const uHeight = ((h1 >>> 16) & 0xffff) / 65535.0;
    const uGirth = (h2 & 0xff) / 255.0;
    const uAsymX = (((h2 >>> 8) & 0x3f) / 63.0) * 2.0 - 1.0;
    const uAsymZ = (((h2 >>> 14) & 0x3f) / 63.0) * 2.0 - 1.0;

    // 3-Tier Vertical Canopy Stratification (Understory Saplings / Main Co-Dominant Canopy / Towering Forest-Heart Emergents)
    const stratumRoll = ((h2 >>> 25) & 0x7f) / 127.0;
    const stratumBoost =
      stand01 >= 0.58 && stratumRoll > 0.80
        ? 1.24 // Emergent veteran giant rising boldly above main forest roof
        : stratumRoll < 0.24
          ? 0.72 // Young understory sapling creating ragged multi-height edge & gap relief
          : 1.00;
    const vigor = lerp(0.74, 1.16, smoothstep(0.22, 0.85, stand01)) * stratumBoost;

    // Deterministic per-tree micro-hue & value shift so neighboring trees form an oil-painting tapestry
    const valMul = 0.87 + (((h2 >>> 20) & 0x1f) / 31.0) * 0.26;
    const rJitter = (((h0 >>> 16) & 0x1f) - 15.5) * 1.15;
    const gJitter = (((h0 >>> 21) & 0x1f) - 15.5) * 0.90;
    const bJitter = -rJitter * 0.55;
    const palIdx = (h0 >>> 26) & 7;

    switch (species) {
      case TREE_SP_SPRUCE_FIR: {
        // 1. Conifer Spruce / Alpine Fir (natural <= 11.0m snow-mantled hardy spruce at surfaceY >= 30.0m / northern snowline belt)
        const isHighSnowline = baseY >= 23.5 || sz < -520.0 || snowByte >= 58;
        const totalH = isHighSnowline
          ? clamp(lerp(5.2, 10.6, Math.pow(uHeight, 0.90)) * clamp(vigor, 0.76, 1.02), 5.0, 10.8)
          : clamp(lerp(6.4, 18.2, Math.pow(uHeight, 0.84)) * clamp(vigor, 0.74, 1.18), 5.4, 21.2);
        const trunkHalf = clamp(lerp(0.30, 0.64, uGirth) * (totalH / 13.5), 0.28, isHighSnowline ? 0.54 : 0.74);
        const baseRadius = isHighSnowline
          ? clamp(totalH * lerp(0.15, 0.20, uGirth), 1.10, 2.10)
          : clamp(totalH * lerp(0.16, 0.22, uGirth), 1.40, 3.35);
        const pal = SPRUCE_CROWN_PALETTES[palIdx % SPRUCE_CROWN_PALETTES.length];
        const c0 = tintAndJitterHex(pal[0], rJitter * 0.5, gJitter, bJitter, valMul);
        const c1 = tintAndJitterHex(pal[1], rJitter * 0.6, gJitter, bJitter, valMul);
        const c2 = tintAndJitterHex(pal[2], rJitter * 0.6, gJitter, bJitter, valMul);
        const c3 = tintAndJitterHex(pal[3], rJitter * 0.7, gJitter, bJitter, valMul);
        const hasSnowCap = isHighSnowline || baseY > 18.0 || snowByte > 58 || (this._seasonState.seasonId === 'winter' && baseY > 8.5);
        const topCapHex = hasSnowCap ? ALPINE_SNOW_BLOCKS[isHighSnowline || snowByte > 150 ? 2 : 1] : c3;
        const topCapRole = hasSnowCap ? ROLE_ROCK_STONE : ROLE_PINE_CANOPY;

        // Exposed dark resinous spruce trunk
        solidBuf.emitVoxelBox(
          sx - trunkHalf, baseY - 0.5, sz - trunkHalf,
          sx + trunkHalf, baseY + totalH * 0.24, sz + trunkHalf,
          0x3c2617, 0x321f12, 0.46, 0.76, ROLE_STRUCTURE_ROOF, 0.0, false
        );

        const tiers = lodLevel <= 2 ? (totalH > 13.0 ? 5 : 4) : 3;
        const crownStart = totalH * 0.17;
        const spireBase = totalH * 0.85;
        const tierSpan = (spireBase - crownStart) / tiers;
        const snowTierStart = isHighSnowline ? 1 : tiers - 1;

        for (let t = 0; t < tiers; t++) {
          const frac0 = t / tiers;
          const y0 = baseY + crownStart + t * tierSpan - (t > 0 ? 0.18 : 0.0);
          const y1 = baseY + crownStart + (t + 1) * tierSpan;
          const r = baseRadius * (1.0 - frac0 * 0.66);
          const baseWall = t === 0 ? c0 : t === 1 ? c1 : c2;
          const isUpperSnow = hasSnowCap && t >= snowTierStart;
          const tierWall = isHighSnowline && isUpperSnow
            ? lerpHexColor(baseWall, topCapHex, t >= tiers - 1 ? 0.52 : 0.26)
            : baseWall;
          const tierTop = isUpperSnow ? topCapHex : (t >= tiers - 2 ? c3 : c2);
          const role = isUpperSnow ? topCapRole : ROLE_PINE_CANOPY;
          solidBuf.emitVoxelBox(
            sx - r, y0, sz - r,
            sx + r, y1, sz + r,
            tierTop, tierWall,
            0.50 + frac0 * 0.22,
            0.88 + frac0 * 0.11,
            role, 0.0, t === 0
          );
        }

        // Sharp vertical leader spire tip
        const spireR = Math.max(0.32, baseRadius * 0.22);
        solidBuf.emitVoxelBox(
          sx - spireR, baseY + spireBase - 0.1, sz - spireR,
          sx + spireR, baseY + totalH, sz + spireR,
          topCapHex, hasSnowCap ? lerpHexColor(c2, topCapHex, isHighSnowline ? 0.72 : 0.55) : c2,
          0.76, 1.00, topCapRole, 0.0, false
        );
        return totalH;
      }

      case TREE_SP_OAK_BEECH: {
        // 2. Gnarled Broadleaf Ancient Oak / Beech (Height 4.8m saplings .. 18.2m veteran emergents, eccentric multi-cluster crown)
        const totalH = clamp(lerp(5.6, 15.8, uHeight) * clamp(vigor, 0.76, 1.16), 4.8, 18.2);
        const trunkWidth = clamp(lerp(1.0, 2.05, uGirth) * (0.78 + totalH * 0.025), 1.0, 2.10);
        const trHalf = trunkWidth * 0.5;
        const crownSpan = clamp(totalH * lerp(0.30, 0.40, uGirth), 2.15, 5.20);
        const pal = OAK_BEECH_PALETTES[palIdx % OAK_BEECH_PALETTES.length];
        const cDark = tintAndJitterHex(pal[0], rJitter, gJitter, bJitter, valMul);
        const cMid = tintAndJitterHex(pal[1], rJitter, gJitter, bJitter, valMul);
        const cBright = tintAndJitterHex(pal[2], rJitter, gJitter, bJitter, valMul);
        const cSun = tintAndJitterHex(pal[3], rJitter, gJitter, bJitter, valMul);

        // Flared root buttress & thick gnarled trunk
        if (lodLevel <= 2 && trunkWidth >= 1.35) {
          const rootR = trHalf * 1.28;
          solidBuf.emitVoxelBox(
            sx - rootR, baseY - 0.55, sz - rootR,
            sx + rootR, baseY + totalH * 0.11, sz + rootR,
            0x462d1a, 0x382314, 0.44, 0.72, ROLE_STRUCTURE_ROOF, 0.0, false
          );
        }
        solidBuf.emitVoxelBox(
          sx - trHalf, baseY - 0.5, sz - trHalf,
          sx + trHalf, baseY + totalH * 0.44, sz + trHalf,
          0x4d321e, 0x3e2717, 0.48, 0.78, ROLE_STRUCTURE_ROOF, 0.0, false
        );

        // Cluster 1: Wide eccentric primary lower bough canopy
        const off1X = uAsymX * crownSpan * 0.24;
        const off1Z = uAsymZ * crownSpan * 0.22;
        const rx1 = crownSpan * (0.94 + Math.abs(uAsymX) * 0.12);
        const rz1 = crownSpan * (0.88 + Math.abs(uAsymZ) * 0.12);
        solidBuf.emitVoxelBox(
          sx + off1X - rx1, baseY + totalH * 0.38, sz + off1Z - rz1,
          sx + off1X + rx1, baseY + totalH * 0.68, sz + off1Z + rz1,
          cBright, cDark, 0.50, 0.90, ROLE_OAK_CANOPY, 0.0, true
        );

        // Cluster 2: Counter-offset lateral bough puff (creates unmistakable twin/triple billowy cloud silhouette)
        if (lodLevel <= 2) {
          const off2X = -uAsymX * crownSpan * 0.34 + uAsymZ * 0.35;
          const off2Z = -uAsymZ * crownSpan * 0.32 - uAsymX * 0.35;
          const r2 = crownSpan * 0.74;
          solidBuf.emitVoxelBox(
            sx + off2X - r2, baseY + totalH * 0.48, sz + off2Z - r2 * 0.92,
            sx + off2X + r2, baseY + totalH * 0.82, sz + off2Z + r2 * 0.92,
            cBright, cMid, 0.58, 0.94, ROLE_OAK_CANOPY, 0.0, true
          );
        }

        // Cluster 3: Sunlit upper oblate crown dome
        const off3X = uAsymX * crownSpan * 0.12;
        const off3Z = -uAsymZ * crownSpan * 0.12;
        const r3 = crownSpan * 0.60;
        solidBuf.emitVoxelBox(
          sx + off3X - r3, baseY + totalH * (lodLevel <= 2 ? 0.72 : 0.66), sz + off3Z - r3,
          sx + off3X + r3, baseY + totalH, sz + off3Z + r3,
          cSun, cBright, 0.72, 0.99, ROLE_OAK_CANOPY, 0.0, false
        );
        return totalH;
      }

      case TREE_SP_BIRCH_POPLAR: {
        // 3. Slender White Birch / Golden Poplar (Height 7.0m .. 14.5m, gleaming white bark column + tall ellipsoidal crown)
        const totalH = clamp(lerp(7.0, 14.5, uHeight) * clamp(vigor, 0.86, 1.06), 7.0, 14.5);
        const trHalf = clamp(lerp(0.28, 0.48, uGirth), 0.28, 0.50);
        const crownR = clamp(totalH * lerp(0.12, 0.17, uGirth), 0.95, 2.15);
        const pal = BIRCH_POPLAR_PALETTES[palIdx % BIRCH_POPLAR_PALETTES.length];
        const cLow = tintAndJitterHex(pal[0], rJitter, gJitter, bJitter, valMul);
        const cMid = tintAndJitterHex(pal[2], rJitter, gJitter, bJitter, valMul);
        const cTop = tintAndJitterHex(pal[3], rJitter, gJitter, bJitter, valMul);

        // Dark basal bark collar + tall chalk-white birch trunk column (exposed up to 44% of height!)
        solidBuf.emitVoxelBox(
          sx - trHalf * 1.08, baseY - 0.5, sz - trHalf * 1.08,
          sx + trHalf * 1.08, baseY + totalH * 0.10, sz + trHalf * 1.08,
          0x48443f, 0x3c3834, 0.48, 0.74, ROLE_STRUCTURE_ROOF, 0.0, false
        );
        solidBuf.emitVoxelBox(
          sx - trHalf, baseY + totalH * 0.10, sz - trHalf,
          sx + trHalf, baseY + totalH * 0.48, sz + trHalf,
          0xe2dfd6, 0xd4d0c5, 0.68, 0.96, ROLE_STRUCTURE_ROOF, 0.0, false
        );

        // Slender tall 3-tier ellipsoidal spindle crown with subtle breeze lean
        const leanX = uAsymX * 0.28;
        const leanZ = uAsymZ * 0.28;
        solidBuf.emitVoxelBox(
          sx - crownR * 0.82, baseY + totalH * 0.38, sz - crownR * 0.82,
          sx + crownR * 0.82, baseY + totalH * 0.56, sz + crownR * 0.82,
          cMid, cLow, 0.54, 0.88, ROLE_OAK_CANOPY, 0.0, true
        );
        solidBuf.emitVoxelBox(
          sx + leanX * 0.5 - crownR, baseY + totalH * 0.54, sz + leanZ * 0.5 - crownR,
          sx + leanX * 0.5 + crownR, baseY + totalH * 0.82, sz + leanZ * 0.5 + crownR,
          cTop, cMid, 0.62, 0.95, ROLE_OAK_CANOPY, 0.0, false
        );
        const tipR = crownR * 0.62;
        solidBuf.emitVoxelBox(
          sx + leanX - tipR, baseY + totalH * 0.82, sz + leanZ - tipR,
          sx + leanX + tipR, baseY + totalH, sz + leanZ + tipR,
          cTop, cMid, 0.76, 1.00, ROLE_OAK_CANOPY, 0.0, false
        );
        return totalH;
      }

      case TREE_SP_MAPLE_LARCH: {
        // 4. Crimson-Gold Autumn Maple & Golden Larch (Height 5.5m .. 15.0m, rich vermilion/ochre/amber oil-painting layers)
        const isLarchForm = ((h1 >>> 8) & 3) === 0;
        const totalH = clamp(lerp(5.5, 15.0, uHeight) * clamp(vigor, 0.85, 1.08), 5.5, 15.0);
        const trHalf = clamp(lerp(0.36, 0.72, uGirth), 0.35, 0.75);
        const pal = MAPLE_LARCH_PALETTES[(isLarchForm ? 3 : palIdx) % MAPLE_LARCH_PALETTES.length];
        const c0 = tintAndJitterHex(pal[0], rJitter * 1.2, gJitter, bJitter, valMul);
        const c1 = tintAndJitterHex(pal[1], rJitter * 1.2, gJitter, bJitter, valMul);
        const c2 = tintAndJitterHex(pal[2], rJitter * 1.2, gJitter, bJitter, valMul);
        const c3 = tintAndJitterHex(pal[3], rJitter * 1.2, gJitter, bJitter, valMul);

        solidBuf.emitVoxelBox(
          sx - trHalf, baseY - 0.5, sz - trHalf,
          sx + trHalf, baseY + totalH * 0.38, sz + trHalf,
          0x4a2c1d, 0x3b2216, 0.48, 0.78, ROLE_STRUCTURE_ROOF, 0.0, false
        );

        if (isLarchForm) {
          // Graceful tiered golden-amber larch cone
          const rBase = clamp(totalH * 0.22, 1.4, 3.1);
          solidBuf.emitVoxelBox(
            sx - rBase, baseY + totalH * 0.26, sz - rBase,
            sx + rBase, baseY + totalH * 0.52, sz + rBase,
            c2, c0, 0.52, 0.88, ROLE_OAK_CANOPY, 0.0, true
          );
          solidBuf.emitVoxelBox(
            sx - rBase * 0.72, baseY + totalH * 0.52, sz - rBase * 0.72,
            sx + rBase * 0.72, baseY + totalH * 0.78, sz + rBase * 0.72,
            c3, c1, 0.62, 0.94, ROLE_OAK_CANOPY, 0.0, false
          );
          solidBuf.emitVoxelBox(
            sx - rBase * 0.40, baseY + totalH * 0.78, sz - rBase * 0.40,
            sx + rBase * 0.40, baseY + totalH, sz + rBase * 0.40,
            c3, c2, 0.76, 1.00, ROLE_OAK_CANOPY, 0.0, false
          );
        } else {
          // Multi-shelved spreading crimson/scarlet/amber Japanese/sugar maple
          const rSpan = clamp(totalH * lerp(0.28, 0.36, uGirth), 1.85, 4.55);
          const offX = uAsymX * rSpan * 0.26;
          const offZ = uAsymZ * rSpan * 0.26;
          solidBuf.emitVoxelBox(
            sx - rSpan, baseY + totalH * 0.34, sz - rSpan * 0.84,
            sx + rSpan, baseY + totalH * 0.56, sz + rSpan * 0.84,
            c2, c0, 0.50, 0.89, ROLE_OAK_CANOPY, 0.0, true
          );
          if (lodLevel <= 2) {
            solidBuf.emitVoxelBox(
              sx + offX - rSpan * 0.78, baseY + totalH * 0.50, sz + offZ - rSpan * 0.90,
              sx + offX + rSpan * 0.86, baseY + totalH * 0.78, sz + offZ + rSpan * 0.74,
              c3, c1, 0.60, 0.95, ROLE_OAK_CANOPY, 0.0, true
            );
          }
          const topR = rSpan * 0.54;
          solidBuf.emitVoxelBox(
            sx - offX * 0.4 - topR, baseY + totalH * (lodLevel <= 2 ? 0.76 : 0.56), sz - offZ * 0.4 - topR,
            sx - offX * 0.4 + topR, baseY + totalH, sz - offZ * 0.4 + topR,
            c3, c2, 0.74, 1.00, ROLE_OAK_CANOPY, 0.0, false
          );
        }
        return totalH;
      }

      case TREE_SP_PLATEAU_ACACIA: {
        // 5. Plateau Flat-Top Umbrella Acacia (Height 5.5m .. 11.5m, exposed forked trunk + wide flat table canopy)
        const totalH = clamp(lerp(5.5, 11.5, uHeight) * clamp(vigor, 0.88, 1.06), 5.5, 11.5);
        const trHalf = clamp(lerp(0.40, 0.72, uGirth), 0.38, 0.74);
        const umbrellaR = clamp(totalH * lerp(0.36, 0.46, uGirth), 2.25, 4.55);
        const pal = ACACIA_CROWN_PALETTES[palIdx % ACACIA_CROWN_PALETTES.length];
        const cUnder = tintAndJitterHex(pal[0], rJitter, gJitter, bJitter, valMul);
        const cRim = tintAndJitterHex(pal[1], rJitter, gJitter, bJitter, valMul);
        const cFlatTop = tintAndJitterHex(pal[3], rJitter, gJitter, bJitter, valMul);

        const offX = uAsymX * umbrellaR * 0.22;
        const offZ = uAsymZ * umbrellaR * 0.22;

        // Tall exposed savanna trunk + forked upper bough collar supporting the umbrella slab
        solidBuf.emitVoxelBox(
          sx - trHalf, baseY - 0.5, sz - trHalf,
          sx + trHalf, baseY + totalH * 0.68, sz + trHalf,
          0x573a24, 0x472e1c, 0.48, 0.80, ROLE_STRUCTURE_ROOF, 0.0, false
        );
        if (lodLevel <= 2) {
          const forkR = trHalf * 1.95;
          solidBuf.emitVoxelBox(
            sx + offX * 0.4 - forkR, baseY + totalH * 0.62, sz + offZ * 0.4 - forkR,
            sx + offX * 0.4 + forkR, baseY + totalH * 0.78, sz + offZ * 0.4 + forkR,
            0x5c3e26, 0x4b311e, 0.54, 0.84, ROLE_STRUCTURE_ROOF, 0.0, true
          );
          // Secondary lower offset flat acacia shelf
          const subR = umbrellaR * 0.56;
          solidBuf.emitVoxelBox(
            sx - offX * 1.4 - subR, baseY + totalH * 0.64, sz - offZ * 1.4 - subR * 0.88,
            sx - offX * 1.4 + subR, baseY + totalH * 0.77, sz - offZ * 1.4 + subR * 0.88,
            cRim, cUnder, 0.56, 0.93, ROLE_OAK_CANOPY, 0.0, true
          );
        }

        // Signature wide flat-topped umbrella canopy slab
        solidBuf.emitVoxelBox(
          sx + offX - umbrellaR, baseY + totalH * 0.78, sz + offZ - umbrellaR * 0.88,
          sx + offX + umbrellaR, baseY + totalH, sz + offZ + umbrellaR * 0.88,
          cFlatTop, cRim, 0.58, 0.99, ROLE_OAK_CANOPY, 0.0, true
        );
        return totalH;
      }

      case TREE_SP_COASTAL_PALM: {
        // 6. Coastal Wind-Leaning Palm & Windbreak Cypress (Height 4.5m .. 13.5m)
        const isCypress = baseY > WATER_LEVEL_Y + 2.8 && ((h1 >>> 10) & 1) === 1;
        const pal = PALM_CYPRESS_PALETTES[palIdx % PALM_CYPRESS_PALETTES.length];
        const c0 = tintAndJitterHex(pal[0], rJitter * 0.6, gJitter, bJitter, valMul);
        const c1 = tintAndJitterHex(pal[2], rJitter * 0.6, gJitter, bJitter, valMul);
        const c2 = tintAndJitterHex(pal[3], rJitter * 0.6, gJitter, bJitter, valMul);

        if (isCypress) {
          // Wind-sheared narrow coastal cypress pillar (4.5m .. 11.2m)
          const totalH = clamp(lerp(4.5, 11.2, uHeight), 4.5, 11.2);
          const trHalf = 0.34;
          const cR = clamp(totalH * 0.13, 0.75, 1.35);
          const windX = uAsymX * 0.35;
          solidBuf.emitVoxelBox(
            sx - trHalf, baseY - 0.5, sz - trHalf,
            sx + trHalf, baseY + totalH * 0.22, sz + trHalf,
            0x4a3322, 0x3b281a, 0.48, 0.78, ROLE_STRUCTURE_ROOF, 0.0, false
          );
          solidBuf.emitVoxelBox(
            sx - cR, baseY + totalH * 0.18, sz - cR,
            sx + cR, baseY + totalH * 0.72, sz + cR,
            c1, c0, 0.54, 0.92, ROLE_PINE_CANOPY, 0.0, true
          );
          solidBuf.emitVoxelBox(
            sx + windX - cR * 0.64, baseY + totalH * 0.72, sz - cR * 0.64,
            sx + windX + cR * 0.64, baseY + totalH, sz + cR * 0.64,
            c2, c1, 0.72, 0.99, ROLE_PINE_CANOPY, 0.0, false
          );
          return totalH;
        }

        // Wind-leaning 3-segment stepped coastal palm + cruciform overhanging frond bars (5.2m .. 13.5m)
        const totalH = clamp(lerp(5.2, 13.5, uHeight), 5.2, 13.5);
        const trHalf = clamp(lerp(0.28, 0.46, uGirth), 0.28, 0.48);
        const leanDirX = Math.abs(uAsymX) > 0.2 ? uAsymX : 0.65;
        const leanDirZ = -0.55 + uAsymZ * 0.35; // Prevailing sea-breeze lean inland (-Z)
        const crownY = totalH * 0.83;
        const topX = sx + leanDirX * totalH * 0.18;
        const topZ = sz + leanDirZ * totalH * 0.18;

        if (lodLevel <= 2) {
          const mid1X = lerp(sx, topX, 0.35);
          const mid1Z = lerp(sz, topZ, 0.35);
          const mid2X = lerp(sx, topX, 0.72);
          const mid2Z = lerp(sz, topZ, 0.72);
          solidBuf.emitVoxelBox(
            sx - trHalf * 1.1, baseY - 0.5, sz - trHalf * 1.1,
            sx + trHalf * 1.1, baseY + crownY * 0.38, sz + trHalf * 1.1,
            0x785b40, 0x634a33, 0.50, 0.80, ROLE_STRUCTURE_ROOF, 0.0, false
          );
          solidBuf.emitVoxelBox(
            mid1X - trHalf, baseY + crownY * 0.34, mid1Z - trHalf,
            mid1X + trHalf, baseY + crownY * 0.70, mid1Z + trHalf,
            0x856648, 0x6e5339, 0.56, 0.86, ROLE_STRUCTURE_ROOF, 0.0, false
          );
          solidBuf.emitVoxelBox(
            mid2X - trHalf * 0.9, baseY + crownY * 0.66, mid2Z - trHalf * 0.9,
            mid2X + trHalf * 0.9, baseY + crownY, mid2Z + trHalf * 0.9,
            0x8f6f50, 0x765a3f, 0.62, 0.92, ROLE_STRUCTURE_ROOF, 0.0, false
          );
        } else {
          solidBuf.emitVoxelBox(
            topX - trHalf, baseY - 0.5, topZ - trHalf,
            topX + trHalf, baseY + crownY, topZ + trHalf,
            0x7e6043, 0x664c34, 0.50, 0.86, ROLE_STRUCTURE_ROOF, 0.0, false
          );
        }

        // Cruciform 4-way palm frond bars + central coconut crown heart
        const frondSpan = clamp(totalH * 0.25, 1.65, 3.25);
        const frondHalfW = clamp(frondSpan * 0.28, 0.48, 0.85);
        solidBuf.emitVoxelBox(
          topX - frondSpan, baseY + crownY - 0.25, topZ - frondHalfW,
          topX + frondSpan, baseY + crownY + (totalH - crownY) * 0.58, topZ + frondHalfW,
          c1, c0, 0.58, 0.95, ROLE_PINE_CANOPY, 0.0, true
        );
        solidBuf.emitVoxelBox(
          topX - frondHalfW, baseY + crownY - 0.25, topZ - frondSpan,
          topX + frondHalfW, baseY + crownY + (totalH - crownY) * 0.58, topZ + frondSpan,
          c1, c0, 0.58, 0.95, ROLE_PINE_CANOPY, 0.0, true
        );
        const heartR = frondHalfW * 1.25;
        solidBuf.emitVoxelBox(
          topX - heartR, baseY + crownY + (totalH - crownY) * 0.42, topZ - heartR,
          topX + heartR, baseY + totalH, topZ + heartR,
          c2, c1, 0.72, 1.00, ROLE_PINE_CANOPY, 0.0, false
        );
        return totalH;
      }

      case TREE_SP_CHARRED_DEADWOOD:
      default: {
        // 7. Volcanic Charred Forked Snag & Undead Swamp Twisted Ghost-Tree (Height 4.5m .. 13.0m, leafless forked limbs!)
        const isVolcanicChar = ecozone === ECO_VOLCANIC_SCORCHED;
        const totalH = clamp(lerp(4.5, 13.0, uHeight), 4.5, 13.0);
        const trHalf = clamp(lerp(0.42, 0.88, uGirth), 0.40, 0.90);

        const barkWall = isVolcanicChar
          ? tintAndJitterHex(0x1f1a19, rJitter * 0.25, 0, 0, valMul)
          : tintAndJitterHex(0x3e3b38, rJitter * 0.25, gJitter * 0.20, 0, valMul);
        const barkTop = isVolcanicChar
          ? tintAndJitterHex(0x2e2725, rJitter * 0.30, 0, 0, valMul)
          : tintAndJitterHex(0x524d48, rJitter * 0.25, gJitter * 0.20, 0, valMul);
        const tipHex = isVolcanicChar ? tintAndJitterHex(0x4a342d, rJitter * 0.25, 0, 0, valMul) : barkTop;
        const tipRole = ROLE_STRUCTURE_ROOF;

        // Thick gnarled dead trunk
        const forkY = totalH * 0.52;
        solidBuf.emitVoxelBox(
          sx - trHalf, baseY - 0.5, sz - trHalf,
          sx + trHalf, baseY + forkY, sz + trHalf,
          barkTop, barkWall, 0.44, 0.78, ROLE_STRUCTURE_ROOF, 0.0, false
        );

        // Primary crooked high forked dead limb reaching totalH
        const limbR1 = Math.max(0.28, trHalf * 0.62);
        const dirX = uAsymX >= 0 ? 1 : -1;
        const dirZ = uAsymZ >= 0 ? 1 : -1;
        const span1 = clamp(totalH * 0.18, 0.85, 2.15);

        // Horizontal fork cross-arm
        solidBuf.emitVoxelBox(
          Math.min(sx - limbR1, sx + dirX * span1 - limbR1),
          baseY + forkY - 0.35,
          sz - limbR1,
          Math.max(sx + limbR1, sx + dirX * span1 + limbR1),
          baseY + forkY + limbR1 * 1.6,
          sz + limbR1,
          barkTop, barkWall, 0.52, 0.84, ROLE_STRUCTURE_ROOF, 0.0, true
        );
        // Vertical jagged skyward dead claw 1 (reaches exact totalH)
        solidBuf.emitVoxelBox(
          sx + dirX * span1 - limbR1, baseY + forkY, sz - limbR1,
          sx + dirX * span1 + limbR1, baseY + totalH, sz + limbR1,
          tipHex, barkWall, 0.58, 0.96, tipRole, 0.0, false
        );

        // Secondary shorter counter-forked dead branch
        if (lodLevel <= 2) {
          const limbR2 = Math.max(0.25, trHalf * 0.50);
          const span2 = clamp(totalH * 0.16, 0.75, 1.85);
          const fork2Y = totalH * 0.40;
          const limb2Top = totalH * (0.74 + ((h1 & 7) / 35.0));
          solidBuf.emitVoxelBox(
            sx - limbR2,
            baseY + fork2Y,
            Math.min(sz - limbR2, sz - dirZ * span2 - limbR2),
            sx + limbR2,
            baseY + fork2Y + limbR2 * 1.5,
            Math.max(sz + limbR2, sz - dirZ * span2 + limbR2),
            barkTop, barkWall, 0.50, 0.82, ROLE_STRUCTURE_ROOF, 0.0, true
          );
          solidBuf.emitVoxelBox(
            sx - limbR2, baseY + fork2Y + limbR2, sz - dirZ * span2 - limbR2,
            sx + limbR2, baseY + limb2Top, sz - dirZ * span2 + limbR2,
            barkTop, barkWall, 0.56, 0.92, ROLE_STRUCTURE_ROOF, 0.0, false
          );
        }
        return totalH;
      }
    }
  }

  _emitChunkMergedVoxelTrees(solidBuf, lodLevel, minX, minZ, maxX, maxZ, stepXZ, treeDensity) {
    const N = DISTANT_HORIZONS_CELLS_PER_CHUNK;
    const g = SCRATCH_LOD_GRID;
    const tMinX = Math.floor(minX / DH_TREE_GRID_M);
    const tMaxX = Math.floor((maxX - 0.001) / DH_TREE_GRID_M);
    const tMinZ = Math.floor(minZ / DH_TREE_GRID_M);
    const tMaxZ = Math.floor((maxZ - 0.001) / DH_TREE_GRID_M);
    const lodThin = lodLevel === 3 ? 0.64 : lodLevel === 2 ? 0.88 : 1.0;

    let emitted = 0;
    let minH = Infinity;
    let maxH = 0;
    const speciesCounts = new Uint32Array(TREE_SPECIES_COUNT);

    for (let tcz = tMinZ; tcz <= tMaxZ; tcz++) {
      for (let tcx = tMinX; tcx <= tMaxX; tcx++) {
        const h1 = hash2i(tcx * 3 + 7, tcz * 5 - 11, this.seedInt ^ 0x9e3779b9);
        const tx = (tcx + 0.08 + ((h1 & 0xff) / 255.0) * 0.84) * DH_TREE_GRID_M;
        const tz = (tcz + 0.08 + (((h1 >>> 8) & 0xff) / 255.0) * 0.84) * DH_TREE_GRID_M;

        if (tx < minX || tx >= maxX || tz < minZ || tz >= maxZ) continue;
        if (Math.abs(tx) > WORLD_HALF_M - 16 || Math.abs(tz) > WORLD_HALF_M - 16) continue;

        const ix = clamp(Math.floor((tx - minX) / stepXZ), 0, N - 1);
        const iz = clamp(Math.floor((tz - minZ) / stepXZ), 0, N - 1);
        const cIdx = iz * N + ix;
        if (!g.activeCell[cIdx] || !g.canTree[cIdx]) continue;

        // Natural Forest Stand Clustering: open meadows (< 0.24) stay clear; edges (0.24..0.48) form sparse copses; hearts (>= 0.48) form rich stands
        const stand01 = g.standByte[cIdx] / 255.0;
        const ecozone = g.ecozoneCode[cIdx];
        const isSparseSpecialty =
          ecozone === ECO_VOLCANIC_SCORCHED ||
          ecozone === ECO_WITHERED_SWAMP_BLIGHT ||
          ecozone === ECO_COASTAL_LITTORAL ||
          ecozone === ECO_PLATEAU_SAVANNA;

        const standFloor = isSparseSpecialty ? 0.16 : 0.24;
        if (stand01 < standFloor) continue;

        const standCurve = smoothstep(standFloor, 0.82, stand01);
        const maxCap = isSparseSpecialty ? 0.48 : 0.90;
        const spawnProb = clamp(standCurve * maxCap * treeDensity * lodThin, 0.0, maxCap);

        const h0 = hash2i(tcx, tcz, this.seedInt ^ 0x51f3a9);
        if ((h0 & 0xffff) / 65535.0 > spawnProb) continue;

        // Suppress if adjacent cells have an extreme cliff drop
        const pIdx = (iz + 1) * CHUNK_PAD_DIM + (ix + 1);
        const baseY = g.padQY[pIdx];
        const reliefX = Math.abs(g.padQY[pIdx + 1] - g.padQY[pIdx - 1]);
        const reliefZ = Math.abs(g.padQY[pIdx + CHUNK_PAD_DIM] - g.padQY[pIdx - CHUNK_PAD_DIM]);
        if (Math.max(reliefX, reliefZ) > Math.max(2.6, stepXZ * 0.88)) continue;

        const qSnap = lodLevel === 1 ? 0.25 : 0.5;
        const sx = Math.round(tx / qSnap) * qSnap;
        const sz = Math.round(tz / qSnap) * qSnap;

        if (this._isInsideAnySettlementExclusion(sx, sz, 3.6)) continue;

        let effEcozone = ecozone;
        let effSnowByte = g.snowByte[cIdx];

        // Exact point-level MacroWorldGraph check: 0 distant trees in ocean, lakes, rivers, lava channels, barren high snow peaks, or 4-tier roads!
        if (this.macroWorld && typeof this.macroWorld.sampleMacro === 'function') {
          const ts = this.macroWorld.sampleMacro(sx, sz);
          if (ts.isWater || ts.isOcean || ts.isLake || ts.isRiver || ts.isWaterfall || ts.isLava) continue;
          if (ts.bridgeY !== null || ts.roadFactor >= 0.14 || ts.riverFactor >= 0.52) continue;
          const minTreeGround = ts.macroZone === MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST
            ? SEA_LEVEL_Y + 1.25
            : ts.waterY + 0.35;
          if (ts.height <= minTreeGround || Math.abs(ts.height - baseY) > Math.max(2.2, stepXZ * 0.85)) continue;
          if (ts.macroZone === MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO) {
            effEcozone = ECO_VOLCANIC_SCORCHED;
          } else if (
            ts.macroZone === MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN ||
            ts.height >= 30.0 ||
            baseY >= 30.0 ||
            (ts.snowCover ?? 0) >= 0.36
          ) {
            // High barren snow peaks stay pure snow-clad granite ridges; transition belt grows only <=11m snow-capped conifers
            if (
              ts.height >= 33.2 ||
              baseY >= 33.2 ||
              (ts.snowCover ?? 0) >= 0.60 ||
              (ts.cliffiness ?? 0) >= 0.36
            ) {
              continue;
            }
            effEcozone = ECO_ALPINE_CONIFER;
            effSnowByte = Math.max(effSnowByte, 185);
          }
          if (typeof this.macroWorld.queryRoadAt === 'function') {
            const rq = this.macroWorld.queryRoadAt(sx, sz);
            if (rq && (rq.onRoad || rq.wearLevel > 0.06)) continue;
          }
        } else if (baseY >= 30.0 && effEcozone !== ECO_VOLCANIC_SCORCHED) {
          if (baseY >= 33.2) continue;
          effEcozone = ECO_ALPINE_CONIFER;
          effSnowByte = Math.max(effSnowByte, 185);
        }

        const h2 = hash2i(tcx * 13 - 19, tcz * 17 + 23, this.seedInt ^ 0x27d4eb2f);
        const pick01 = ((h0 >>> 16) & 0xff) / 255.0;
        const subPick01 = ((h0 >>> 24) & 0xff) / 255.0;
        const species =
          (baseY >= 24.5 || sz < -520.0 || effSnowByte >= 96) &&
          effEcozone !== ECO_VOLCANIC_SCORCHED &&
          effEcozone !== ECO_WITHERED_SWAMP_BLIGHT
            ? TREE_SP_SPRUCE_FIR
            : this._selectTreeSpeciesForEcozone(effEcozone, baseY, pick01, subPick01);

        const treeH = this._emitSinglePolymorphicVoxelTree(
          solidBuf,
          lodLevel,
          species,
          effEcozone,
          sx,
          sz,
          baseY,
          effSnowByte,
          stand01,
          h0,
          h1,
          h2
        );

        emitted++;
        speciesCounts[species]++;
        if (treeH < minH) minH = treeH;
        if (treeH > maxH) maxH = treeH;
      }
    }

    return {
      count: emitted,
      minH: emitted > 0 ? minH : 0,
      maxH: emitted > 0 ? maxH : 0,
      speciesCounts: emitted > 0 ? speciesCounts : null,
    };
  }

  /* ==========================================================================
   * Quadtree Concentric Ring Planner, Streaming Queue & Batched Ring Packer
   * ======================================================================== */

  _isChunkLoadedFast(cx, cz) {
    if (
      cx < -BITMAP_CHUNK_HALF ||
      cx >= BITMAP_CHUNK_HALF ||
      cz < -BITMAP_CHUNK_HALF ||
      cz >= BITMAP_CHUNK_HALF
    ) {
      return false;
    }
    return this._loadedChunkBitmap[((cz + BITMAP_CHUNK_HALF) << 8) + (cx + BITMAP_CHUNK_HALF)] === 1;
  }

  _updateLoadedChunkBitmap(fx, fz, loadedChunksMap, nearRenderRadius) {
    const bitmap = this._loadedChunkBitmap;
    bitmap.fill(0);
    const loadedSet = new Set();

    const effRadius = clamp(Math.floor(Number(nearRenderRadius) || 3), 1, 8);
    const centerCx = Math.floor(fx / CHUNK_SIZE_M);
    const centerCz = Math.floor(fz / CHUNK_SIZE_M);

    let minLoadedCx = Infinity;
    let maxLoadedCx = -Infinity;
    let minLoadedCz = Infinity;
    let maxLoadedCz = -Infinity;

    if (loadedChunksMap && typeof loadedChunksMap.keys === 'function') {
      for (const k of loadedChunksMap.keys()) {
        loadedSet.add(k);
        const comma = k.indexOf(',');
        if (comma > 0) {
          const cx = Number(k.slice(0, comma)) | 0;
          const cz = Number(k.slice(comma + 1)) | 0;
          if (
            cx >= -BITMAP_CHUNK_HALF &&
            cx < BITMAP_CHUNK_HALF &&
            cz >= -BITMAP_CHUNK_HALF &&
            cz < BITMAP_CHUNK_HALF
          ) {
            bitmap[((cz + BITMAP_CHUNK_HALF) << 8) + (cx + BITMAP_CHUNK_HALF)] = 1;
            if (Math.abs(cx - centerCx) <= effRadius + 3 && Math.abs(cz - centerCz) <= effRadius + 3) {
              if (cx < minLoadedCx) minLoadedCx = cx;
              if (cx > maxLoadedCx) maxLoadedCx = cx;
              if (cz < minLoadedCz) minLoadedCz = cz;
              if (cz > maxLoadedCz) maxLoadedCz = cz;
            }
          }
        }
      }
    } else {
      for (let dz = -effRadius; dz <= effRadius; dz++) {
        for (let dx = -effRadius; dx <= effRadius; dx++) {
          const cx = centerCx + dx;
          const cz = centerCz + dz;
          if (cx >= -88 && cx <= 87 && cz >= -88 && cz <= 87) {
            loadedSet.add(`${cx},${cz}`);
            bitmap[((cz + BITMAP_CHUNK_HALF) << 8) + (cx + BITMAP_CHUNK_HALF)] = 1;
            if (cx < minLoadedCx) minLoadedCx = cx;
            if (cx > maxLoadedCx) maxLoadedCx = cx;
            if (cz < minLoadedCz) minLoadedCz = cz;
            if (cz > maxLoadedCz) maxLoadedCz = cz;
          }
        }
      }
    }

    this._lastLoadedSet = loadedSet;
    return { centerCx, centerCz, effRadius, minLoadedCx, maxLoadedCx, minLoadedCz, maxLoadedCz };
  }

  _computeNestedQuadRingBounds(fx, fz, viewDistM, preset, nearInfo) {
    const rSpecs = preset.rings;
    const span1 = rSpecs[0].chunkSpanM;
    const span2 = rSpecs[1].chunkSpanM;
    const span3 = rSpecs[2].chunkSpanM;
    const span4 = rSpecs[3].chunkSpanM;

    const snap = (v, s) => Math.round(v / s) * s;

    let maxActiveRing = 1;
    if (viewDistM > rSpecs[0].maxExtentM) maxActiveRing = 2;
    if (viewDistM > rSpecs[1].maxExtentM) maxActiveRing = 3;
    if (viewDistM > rSpecs[2].maxExtentM) maxActiveRing = 4;

    const align1 = maxActiveRing >= 2 ? span2 : span1;
    const c1x = snap(fx, align1);
    const c1z = snap(fz, align1);
    const rawExt1 = Math.min(viewDistM, rSpecs[0].maxExtentM);
    const h1 = Math.max(align1, Math.floor(rawExt1 / align1) * align1);

    let b1MinX = c1x - h1;
    let b1MaxX = c1x + h1;
    let b1MinZ = c1z - h1;
    let b1MaxZ = c1z + h1;

    if (nearInfo.minLoadedCx <= nearInfo.maxLoadedCx) {
      const lMinX = nearInfo.minLoadedCx * CHUNK_SIZE_M;
      const lMaxX = (nearInfo.maxLoadedCx + 1) * CHUNK_SIZE_M;
      const lMinZ = nearInfo.minLoadedCz * CHUNK_SIZE_M;
      const lMaxZ = (nearInfo.maxLoadedCz + 1) * CHUNK_SIZE_M;
      b1MinX = Math.min(b1MinX, Math.floor(lMinX / align1) * align1);
      b1MaxX = Math.max(b1MaxX, Math.ceil(lMaxX / align1) * align1);
      b1MinZ = Math.min(b1MinZ, Math.floor(lMinZ / align1) * align1);
      b1MaxZ = Math.max(b1MaxZ, Math.ceil(lMaxZ / align1) * align1);
    }

    const align2 = maxActiveRing >= 3 ? span3 : span2;
    const c2x = snap(fx, align2);
    const c2z = snap(fz, align2);
    const rawExt2 = Math.min(viewDistM, rSpecs[1].maxExtentM);
    const h2 = maxActiveRing >= 2 ? Math.max(align2, Math.round(rawExt2 / align2) * align2) : 0;
    const b2MinX = maxActiveRing >= 2 ? Math.min(c2x - h2, Math.floor(b1MinX / align2) * align2) : b1MinX;
    const b2MaxX = maxActiveRing >= 2 ? Math.max(c2x + h2, Math.ceil(b1MaxX / align2) * align2) : b1MaxX;
    const b2MinZ = maxActiveRing >= 2 ? Math.min(c2z - h2, Math.floor(b1MinZ / align2) * align2) : b1MinZ;
    const b2MaxZ = maxActiveRing >= 2 ? Math.max(c2z + h2, Math.ceil(b1MaxZ / align2) * align2) : b1MaxZ;

    const align3 = maxActiveRing >= 4 ? span4 : span3;
    const c3x = snap(fx, align3);
    const c3z = snap(fz, align3);
    const rawExt3 = Math.min(viewDistM, rSpecs[2].maxExtentM);
    const h3 = maxActiveRing >= 3 ? Math.max(align3, Math.round(rawExt3 / align3) * align3) : 0;
    const b3MinX = maxActiveRing >= 3 ? Math.min(c3x - h3, Math.floor(b2MinX / align3) * align3) : b2MinX;
    const b3MaxX = maxActiveRing >= 3 ? Math.max(c3x + h3, Math.ceil(b2MaxX / align3) * align3) : b2MaxX;
    const b3MinZ = maxActiveRing >= 3 ? Math.min(c3z - h3, Math.floor(b2MinZ / align3) * align3) : b2MinZ;
    const b3MaxZ = maxActiveRing >= 3 ? Math.max(c3z + h3, Math.ceil(b2MaxZ / align3) * align3) : b2MaxZ;

    const c4x = snap(fx, span4);
    const c4z = snap(fz, span4);
    const h4 = maxActiveRing >= 4 ? Math.max(span4, Math.ceil(viewDistM / span4) * span4) : 0;
    const b4MinX = maxActiveRing >= 4 ? Math.min(c4x - h4, Math.floor(b3MinX / span4) * span4) : b3MinX;
    const b4MaxX = maxActiveRing >= 4 ? Math.max(c4x + h4, Math.ceil(b3MaxX / span4) * span4) : b3MaxX;
    const b4MinZ = maxActiveRing >= 4 ? Math.min(c4z - h4, Math.floor(b3MinZ / span4) * span4) : b3MinZ;
    const b4MaxZ = maxActiveRing >= 4 ? Math.max(c4z + h4, Math.ceil(b3MaxZ / span4) * span4) : b3MaxZ;

    return {
      maxActiveRing,
      boxes: [
        { minX: b1MinX, maxX: b1MaxX, minZ: b1MinZ, maxZ: b1MaxZ },
        { minX: b2MinX, maxX: b2MaxX, minZ: b2MinZ, maxZ: b2MaxZ },
        { minX: b3MinX, maxX: b3MaxX, minZ: b3MinZ, maxZ: b3MaxZ },
        { minX: b4MinX, maxX: b4MaxX, minZ: b4MinZ, maxZ: b4MaxZ },
      ],
    };
  }

  _planDesiredLodChunks(fx, fz, nearInfo) {
    const qualityId = this._dhConfig.lodQuality;
    const preset = DISTANT_HORIZONS_QUALITY_PRESETS[qualityId] || DISTANT_HORIZONS_QUALITY_PRESETS.high;
    const viewDistM = this._dhConfig.renderDistanceChunks * CHUNK_SIZE_M;
    const showDecor = this._dhConfig.showDistantTreesAndCities;
    const seasonId = this._seasonState.seasonId;

    const bounds = this._computeNestedQuadRingBounds(fx, fz, viewDistM, preset, nearInfo);
    const maxRing = bounds.maxActiveRing;
    const boxes = bounds.boxes;

    this._nearWindowChunks = {
      minCx: Math.floor(boxes[0].minX / CHUNK_SIZE_M),
      maxCx: Math.floor(boxes[0].maxX / CHUNK_SIZE_M) - 1,
      minCz: Math.floor(boxes[0].minZ / CHUNK_SIZE_M),
      maxCz: Math.floor(boxes[0].maxZ / CHUNK_SIZE_M) - 1,
    };

    const nextActiveByRing = [[], [], [], []];
    const nextQueue = [];
    this._pendingBuildKeySet.clear();

    for (let rIdx = 0; rIdx < 4; rIdx++) {
      const lodLevel = rIdx + 1;
      if (lodLevel > maxRing) continue;

      const ringSpec = preset.rings[rIdx];
      const span = ringSpec.chunkSpanM;
      const outerBox = boxes[rIdx];
      const innerBox = rIdx > 0 ? boxes[rIdx - 1] : null;
      const isOutermost = lodLevel === maxRing;

      const minCx = Math.round(outerBox.minX / span);
      const maxCx = Math.round(outerBox.maxX / span) - 1;
      const minCz = Math.round(outerBox.minZ / span);
      const maxCz = Math.round(outerBox.maxZ / span) - 1;

      for (let cz = minCz; cz <= maxCz; cz++) {
        const z0 = cz * span;
        const z1 = z0 + span;
        const midZ = z0 + span * 0.5;

        for (let cx = minCx; cx <= maxCx; cx++) {
          const x0 = cx * span;
          const x1 = x0 + span;
          const midX = x0 + span * 0.5;

          if (
            innerBox &&
            x0 >= innerBox.minX &&
            x1 <= innerBox.maxX &&
            z0 >= innerBox.minZ &&
            z1 <= innerBox.maxZ
          ) {
            continue;
          }

          if (isOutermost) {
            const closestDx = fx < x0 ? x0 - fx : fx > x1 ? fx - x1 : 0;
            const closestDz = fz < z0 ? z0 - fz : fz > z1 ? fz - z1 : 0;
            const overlapsInner =
              innerBox &&
              x0 < innerBox.maxX &&
              x1 > innerBox.minX &&
              z0 < innerBox.maxZ &&
              z1 > innerBox.minZ;
            if (!overlapsInner && Math.max(closestDx, closestDz) > viewDistM + 0.5) {
              continue;
            }
          }

          let subChunkMask = 0;
          if (span <= 16) {
            const baseCx = Math.floor(midX / CHUNK_SIZE_M);
            const baseCz = Math.floor(midZ / CHUNK_SIZE_M);
            if (this._isChunkLoadedFast(baseCx, baseCz)) continue;
          } else if (span === 32 && lodLevel === 1) {
            const bCx0 = cx * 2;
            const bCz0 = cz * 2;
            if (this._isChunkLoadedFast(bCx0, bCz0)) subChunkMask |= 1;
            if (this._isChunkLoadedFast(bCx0 + 1, bCz0)) subChunkMask |= 2;
            if (this._isChunkLoadedFast(bCx0, bCz0 + 1)) subChunkMask |= 4;
            if (this._isChunkLoadedFast(bCx0 + 1, bCz0 + 1)) subChunkMask |= 8;
            if (subChunkMask === 15) continue;
          } else if (lodLevel > 1) {
            const bCx0 = Math.floor(x0 / CHUNK_SIZE_M);
            const bCz0 = Math.floor(z0 / CHUNK_SIZE_M);
            if (
              span === 32 &&
              this._isChunkLoadedFast(bCx0, bCz0) &&
              this._isChunkLoadedFast(bCx0 + 1, bCz0) &&
              this._isChunkLoadedFast(bCx0, bCz0 + 1) &&
              this._isChunkLoadedFast(bCx0 + 1, bCz0 + 1)
            ) {
              continue;
            }
          }

          const key = this._buildChunkCacheKey(lodLevel, cx, cz, qualityId, seasonId, showDecor, subChunkMask);
          const cached = this._chunkGeometryCache.get(key);
          if (cached !== undefined) {
            nextActiveByRing[rIdx].push(cached);
          } else {
            const dx = midX - fx;
            const dz = midZ - fz;
            const priority = (dx * dx + dz * dz) + rIdx * 4096;
            nextQueue.push({
              key,
              lodLevel,
              ringIdx: rIdx,
              chunkX: cx,
              chunkZ: cz,
              ringSpec,
              qualityPreset: preset,
              showDecor,
              subChunkMask,
              priority,
            });
            this._pendingBuildKeySet.add(key);
          }
        }
      }
    }

    nextQueue.sort((a, b) => a.priority - b.priority);
    this._pendingBuildQueue = nextQueue;

    for (let r = 0; r < 4; r++) {
      const prevList = this._activeChunksByRing[r];
      const nextList = nextActiveByRing[r];
      let same = prevList.length === nextList.length;
      if (same) {
        for (let i = 0; i < prevList.length; i++) {
          if (prevList[i].key !== nextList[i].key) {
            same = false;
            break;
          }
        }
      }
      if (!same) {
        this._activeChunksByRing[r] = nextList;
        this._ringDirty[r] = true;
        this._ringNeedsFullRepack[r] = true;
        this._waterDirty = true;
      }
    }
  }

  _drainPendingQueueBudget(maxChunks = 8, maxBudgetMs = 4.5) {
    if (this._pendingBuildQueue.length === 0) {
      this._lastFrameBuildMs = 0;
      return 0;
    }
    const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
    let builtCount = 0;

    while (this._pendingBuildQueue.length > 0 && builtCount < maxChunks) {
      const task = this._pendingBuildQueue.shift();
      this._pendingBuildKeySet.delete(task.key);
      const chunkRec = this._getOrBuildLodChunkNow(task);
      this._activeChunksByRing[task.ringIdx].push(chunkRec);
      this._ringDirty[task.ringIdx] = true;
      if (chunkRec.water) this._waterDirty = true;
      builtCount++;

      if (
        maxBudgetMs < 900 &&
        builtCount >= 2 &&
        typeof performance !== 'undefined' &&
        performance.now() - t0 >= maxBudgetMs
      ) {
        break;
      }
    }

    this._lastFrameBuildMs = typeof performance !== 'undefined' ? performance.now() - t0 : 0;
    return builtCount;
  }

  _ensureRingGpuPoolCapacity(pool, neededQuads) {
    if (neededQuads <= pool.capQuads) return;
    let nextCap = Math.max(4096, pool.capQuads * 2);
    while (nextCap < neededQuads) nextCap *= 2;

    const grow = (Type, src, mult) => {
      const dst = new Type(nextCap * mult);
      if (src) dst.set(src);
      return dst;
    };

    pool.positions = grow(Float32Array, pool.positions, 12);
    pool.normals = grow(Float32Array, pool.normals, 12);
    pool.colors = grow(Float32Array, pool.colors, 12);
    pool.uvs = grow(Float32Array, pool.uvs, 8);
    pool.aAO = grow(Float32Array, pool.aAO, 4);
    pool.aMatKind = grow(Float32Array, pool.aMatKind, 4);
    pool.aCavity = grow(Float32Array, pool.aCavity, 4);
    pool.aSurfaceRole = grow(Float32Array, pool.aSurfaceRole, 4);
    pool.indices = grow(Uint32Array, pool.indices, 6);
    pool.capQuads = nextCap;
  }

  _packDirtyRingMeshes() {
    const viewDistM = this._dhConfig.renderDistanceChunks * CHUNK_SIZE_M;

    for (let r = 0; r < 4; r++) {
      if (!this._ringDirty[r]) continue;
      this._ringDirty[r] = false;

      const chunks = this._activeChunksByRing[r];
      const pool = this._ringGpuPools[r];
      let totalQuads = 0;
      for (let i = 0; i < chunks.length; i++) {
        totalQuads += chunks[i].solid.quadCount;
      }

      const mesh = this.lodRingMeshes[r];
      if (totalQuads === 0) {
        pool.packedChunks = 0;
        pool.packedQuads = 0;
        mesh.visible = false;
        continue;
      }
      mesh.visible = true;

      this._ensureRingGpuPoolCapacity(pool, totalQuads);

      let startChunkIdx = 0;
      let qOffset = 0;
      if (!this._ringNeedsFullRepack[r] && pool.packedChunks <= chunks.length) {
        startChunkIdx = pool.packedChunks;
        qOffset = pool.packedQuads;
      }
      this._ringNeedsFullRepack[r] = false;

      const positions = pool.positions;
      const normals = pool.normals;
      const colors = pool.colors;
      const uvs = pool.uvs;
      const aAO = pool.aAO;
      const aMatKind = pool.aMatKind;
      const aCavity = pool.aCavity;
      const aSurfaceRole = pool.aSurfaceRole;
      const indices = pool.indices;

      for (let i = startChunkIdx; i < chunks.length; i++) {
        const s = chunks[i].solid;
        const qCount = s.quadCount;
        if (qCount === 0) continue;

        const vOff = qOffset * 4;
        positions.set(s.positions, vOff * 3);
        normals.set(s.normals, vOff * 3);
        colors.set(s.colors, vOff * 3);
        uvs.set(s.uvs, vOff * 2);
        aAO.set(s.aAO, vOff);
        aMatKind.set(s.aMatKind, vOff);
        aCavity.set(s.aCavity, vOff);
        aSurfaceRole.set(s.aSurfaceRole, vOff);

        const swapArr = s.triSwap;
        let iPtr = qOffset * 6;
        for (let q = 0; q < qCount; q++) {
          const vb = (qOffset + q) * 4;
          if (swapArr[q] === 1) {
            indices[iPtr] = vb;
            indices[iPtr + 1] = vb + 1;
            indices[iPtr + 2] = vb + 3;
            indices[iPtr + 3] = vb + 1;
            indices[iPtr + 4] = vb + 2;
            indices[iPtr + 5] = vb + 3;
          } else {
            indices[iPtr] = vb;
            indices[iPtr + 1] = vb + 1;
            indices[iPtr + 2] = vb + 2;
            indices[iPtr + 3] = vb;
            indices[iPtr + 4] = vb + 2;
            indices[iPtr + 5] = vb + 3;
          }
          iPtr += 6;
        }
        qOffset += qCount;
      }

      pool.packedChunks = chunks.length;
      pool.packedQuads = qOffset;

      const vTotal = qOffset * 4;
      const iTotal = qOffset * 6;
      const geom = mesh.geometry;
      geom.setAttribute('position', new THREE.BufferAttribute(positions.subarray(0, vTotal * 3), 3));
      geom.setAttribute('normal', new THREE.BufferAttribute(normals.subarray(0, vTotal * 3), 3));
      geom.setAttribute('color', new THREE.BufferAttribute(colors.subarray(0, vTotal * 3), 3));
      geom.setAttribute('uv', new THREE.BufferAttribute(uvs.subarray(0, vTotal * 2), 2));
      geom.setAttribute('aAO', new THREE.BufferAttribute(aAO.subarray(0, vTotal), 1));
      geom.setAttribute('aMatKind', new THREE.BufferAttribute(aMatKind.subarray(0, vTotal), 1));
      geom.setAttribute('aCavity', new THREE.BufferAttribute(aCavity.subarray(0, vTotal), 1));
      geom.setAttribute('aSurfaceRole', new THREE.BufferAttribute(aSurfaceRole.subarray(0, vTotal), 1));
      geom.setIndex(new THREE.BufferAttribute(indices.subarray(0, iTotal), 1));
      if (!geom.boundingSphere) {
        geom.boundingSphere = new THREE.Sphere();
      }
      geom.boundingSphere.center.set(this._lastFocusX, 24, this._lastFocusZ);
      geom.boundingSphere.radius = viewDistM * 1.75 + 256;
    }

    if (this._waterDirty) {
      this._waterDirty = false;
      let wQuads = 0;
      for (let r = 0; r < 4; r++) {
        const list = this._activeChunksByRing[r];
        for (let i = 0; i < list.length; i++) {
          if (list[i].water) wQuads += list[i].water.quadCount;
        }
      }

      if (wQuads === 0) {
        this.horizonRiverMesh.visible = false;
      } else {
        this.horizonRiverMesh.visible = true;
        const wPool = this._waterGpuPool;
        if (wQuads > wPool.capQuads) {
          let nextCap = Math.max(2048, wPool.capQuads * 2);
          while (nextCap < wQuads) nextCap *= 2;
          wPool.positions = new Float32Array(nextCap * 12);
          wPool.normals = new Float32Array(nextCap * 12);
          wPool.uvs = new Float32Array(nextCap * 8);
          wPool.aWaterDepth = new Float32Array(nextCap * 4);
          wPool.indices = new Uint32Array(nextCap * 6);
          wPool.capQuads = nextCap;
        }

        const positions = wPool.positions;
        const normals = wPool.normals;
        const uvs = wPool.uvs;
        const aWaterDepth = wPool.aWaterDepth;
        const indices = wPool.indices;

        let qOffset = 0;
        for (let r = 0; r < 4; r++) {
          const list = this._activeChunksByRing[r];
          for (let i = 0; i < list.length; i++) {
            const w = list[i].water;
            if (!w || w.quadCount === 0) continue;
            const vOff = qOffset * 4;
            positions.set(w.positions, vOff * 3);
            normals.set(w.normals, vOff * 3);
            uvs.set(w.uvs, vOff * 2);
            if (w.aWaterDepth) aWaterDepth.set(w.aWaterDepth, vOff);
            let iPtr = qOffset * 6;
            for (let q = 0; q < w.quadCount; q++) {
              const vb = (qOffset + q) * 4;
              indices[iPtr] = vb;
              indices[iPtr + 1] = vb + 1;
              indices[iPtr + 2] = vb + 2;
              indices[iPtr + 3] = vb;
              indices[iPtr + 4] = vb + 2;
              indices[iPtr + 5] = vb + 3;
              iPtr += 6;
            }
            qOffset += w.quadCount;
          }
        }

        const vTotal = qOffset * 4;
        const iTotal = qOffset * 6;
        const wGeom = this.horizonRiverMesh.geometry;
        wGeom.setAttribute('position', new THREE.BufferAttribute(positions.subarray(0, vTotal * 3), 3));
        wGeom.setAttribute('normal', new THREE.BufferAttribute(normals.subarray(0, vTotal * 3), 3));
        wGeom.setAttribute('uv', new THREE.BufferAttribute(uvs.subarray(0, vTotal * 2), 2));
        wGeom.setAttribute('aWaterDepth', new THREE.BufferAttribute(aWaterDepth.subarray(0, vTotal), 1));
        wGeom.setIndex(new THREE.BufferAttribute(indices.subarray(0, iTotal), 1));
        if (!wGeom.boundingSphere) {
          wGeom.boundingSphere = new THREE.Sphere();
        }
        wGeom.boundingSphere.center.set(this._lastFocusX, 8, this._lastFocusZ);
        wGeom.boundingSphere.radius = viewDistM * 1.75 + 256;
      }
    }
  }

  /* ==========================================================================
   * Distant Horizon Orthogonal Voxel Landmarks (Well-Spaced Royal Citadels,
   * Watchtowers & Aincrad Spires — 100% Orthogonal 90-Degree Yaws Only)
   * ======================================================================== */

  _initDistantHorizonLandmarks() {
    const rng = this.horizonRng.fork('dh_voxel_landmarks');
    const templates = getOrBuildHorizonInstancedTemplates();
    this.horizonLandmarks = [];
    this._watchtowerPlacements = [];
    this._royalCitadelPlacements = [];
    this._aincradPlacements = [];

    const watchtowerCandidates = [
      { x: -168, z: -64 }, { x: 138, z: -178 }, { x: -72, z: -214 }, { x: 215, z: -38 },
      { x: -224, z: 92 }, { x: 96, z: 218 }, { x: -135, z: 268 }, { x: 265, z: 145 },
      { x: -355, z: -165 }, { x: 365, z: -215 }, { x: -56, z: -455 }, { x: 185, z: -485 },
      { x: -455, z: 62 }, { x: 475, z: 78 }, { x: -185, z: 540 }, { x: 515, z: 410 },
    ];

    for (let i = 0; i < watchtowerCandidates.length; i++) {
      const c = watchtowerCandidates[i];
      const wx = Math.round(c.x + rng.range(-8, 8));
      const wz = Math.round(c.z + rng.range(-8, 8));
      this._evalHorizonPointInto(wx, wz, SCRATCH_SAMPLE, false, 2.0);
      if (SCRATCH_SAMPLE.isWater || SCRATCH_SAMPLE.isOcean || SCRATCH_SAMPLE.isLake || SCRATCH_SAMPLE.isVolcanicLava) continue;
      if (
        SCRATCH_SAMPLE.rawHeight >= 30.0 ||
        SCRATCH_SAMPLE.macroZone === MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN ||
        SCRATCH_SAMPLE.snowCover >= 0.40
      ) {
        continue;
      }
      if (SCRATCH_SAMPLE.roadFactor > 0.16 || this._isInsideAnySettlementExclusion(wx, wz, 14.0)) continue;
      const rec = {
        id: `horizon_beacon_${i + 1}`,
        kind: 'alpine_beacon_watchtower',
        nameZh: '高山烽火台',
        wx,
        wz,
        y: Math.max(WATER_LEVEL_Y + 0.5, Math.round(SCRATCH_SAMPLE.rawHeight)),
        cx: Math.floor(wx / CHUNK_SIZE_M),
        cz: Math.floor(wz / CHUNK_SIZE_M),
        scale: 1.0,
        yaw: (i & 3) * (Math.PI * 0.5),
      };
      this._watchtowerPlacements.push(rec);
      this.horizonLandmarks.push(rec);
    }

    // Align Distant Royal Citadel Landmarks 1:1 with MacroWorldGraph's real Royal Capitals (or fallback specs)
    const macroCapitals = Array.isArray(this.macroWorld?.royalCapitals) && this.macroWorld.royalCapitals.length > 0
      ? this.macroWorld.royalCapitals.map((rc) => ({
          id: rc.id,
          nameZh: rc.nameZh || rc.name || rc.id,
          x: rc.x,
          z: rc.z,
          y: rc.baseY ?? rc.y,
          scale: 1.18,
        }))
      : [
          { id: 'citadel_crowncrag_dawn_capital', nameZh: '鸦冠王都晨曦尖塔城', x: 810, z: -360, scale: 1.25 },
          { id: 'citadel_copperanvil_mountain_throne', nameZh: '铜砧赤岩王座巨堡', x: -732, z: 157, scale: 1.28 },
          { id: 'citadel_starfall_arcane_acropolis', nameZh: '铁荆霜关重城', x: -90, z: -704, scale: 1.18 },
        ];

    for (let i = 0; i < macroCapitals.length; i++) {
      const sp = macroCapitals[i];
      const y = Number.isFinite(sp.y)
        ? Math.round(sp.y)
        : Math.max(SEA_LEVEL_Y + 1.5, Math.round(this._sampleRawElevationOnly(sp.x, sp.z)));
      const rec = {
        id: sp.id,
        kind: 'royal_citadel_spires',
        nameZh: sp.nameZh,
        wx: sp.x,
        wz: sp.z,
        y,
        cx: Math.floor(sp.x / CHUNK_SIZE_M),
        cz: Math.floor(sp.z / CHUNK_SIZE_M),
        scale: sp.scale,
        yaw: (i & 3) * (Math.PI * 0.5),
      };
      this._royalCitadelPlacements.push(rec);
      this.horizonLandmarks.push(rec);
    }

    // Register Hostile Dark Strongholds & Active Volcano into horizonLandmarks metadata
    for (let i = 0; i < this._citySkylineRecords.length; i++) {
      const c = this._citySkylineRecords[i];
      if (!c.isHostile) continue;
      this.horizonLandmarks.push({
        id: c.id,
        kind: 'hostile_dark_stronghold',
        nameZh: c.nameZh,
        wx: c.x,
        wz: c.z,
        y: c.y,
        cx: Math.floor(c.x / CHUNK_SIZE_M),
        cz: Math.floor(c.z / CHUNK_SIZE_M),
        scale: 1.0,
        yaw: 0,
      });
    }

    for (let v = 0; v < this._volcanoSites.length; v++) {
      const vol = this._volcanoSites[v];
      this.horizonLandmarks.push({
        id: vol.id,
        kind: 'active_volcano_caldera',
        nameZh: vol.nameZh || '活火山玄武岩巨锥',
        wx: vol.x,
        wz: vol.z,
        y: Math.round(this._sampleRawElevationOnly(vol.x, vol.z)),
        cx: Math.floor(vol.x / CHUNK_SIZE_M),
        cz: Math.floor(vol.z / CHUNK_SIZE_M),
        scale: 1.0,
        yaw: 0,
      });
    }

    const aincradSpecs = [
      { id: 'aincrad_hundred_floor_colossus', nameZh: '深井百层通天迷宫巨塔', x: -58, z: -920, scale: 1.35, liftY: 8.0 },
      { id: 'aincrad_west_sky_pylon', nameZh: '通天迷宫西翼浮空副塔', x: -178, z: -960, scale: 0.70, liftY: 14.0 },
      { id: 'aincrad_east_sky_pylon', nameZh: '通天迷宫东翼浮空副塔', x: 68, z: -955, scale: 0.68, liftY: 12.0 },
    ];

    for (let i = 0; i < aincradSpecs.length; i++) {
      const sp = aincradSpecs[i];
      this._evalHorizonPointInto(sp.x, sp.z, SCRATCH_SAMPLE, false, 2.0);
      // Strictly forbid un-snowed giant dark landmark voxel columns in high-altitude snow mountains (>=30.0m / snow_mountain) or water bodies
      if (
        SCRATCH_SAMPLE.isWater ||
        SCRATCH_SAMPLE.isOcean ||
        SCRATCH_SAMPLE.isLake ||
        SCRATCH_SAMPLE.isVolcanicLava ||
        SCRATCH_SAMPLE.rawHeight >= 30.0 ||
        SCRATCH_SAMPLE.macroZone === MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN ||
        SCRATCH_SAMPLE.landformZone === DISTANT_HORIZONS_LANDFORM_ZONES.ALPINE_SNOW_GLACIER ||
        SCRATCH_SAMPLE.snowCover >= 0.35
      ) {
        continue;
      }
      const y = Math.max(24.0, Math.round(SCRATCH_SAMPLE.rawHeight + sp.liftY));
      const rec = {
        id: sp.id,
        kind: 'aincrad_labyrinth_colossus',
        nameZh: sp.nameZh,
        wx: sp.x,
        wz: sp.z,
        y,
        cx: Math.floor(sp.x / CHUNK_SIZE_M),
        cz: Math.floor(sp.z / CHUNK_SIZE_M),
        scale: sp.scale,
        yaw: 0,
      };
      this._aincradPlacements.push(rec);
      this.horizonLandmarks.push(rec);
    }

    this.watchtowerInstancedMesh = new THREE.InstancedMesh(
      templates.towerGeom,
      this.horizonMaterial,
      Math.max(1, this._watchtowerPlacements.length)
    );
    this.watchtowerInstancedMesh.name = 'horizon_beacon_watchtowers_instanced';
    this.watchtowerInstancedMesh.frustumCulled = false;

    const beaconBox = new THREE.BoxGeometry(1.25, 1.15, 1.25);
    const bCols = new Float32Array(beaconBox.attributes.position.count * 3);
    for (let k = 0; k < beaconBox.attributes.position.count; k++) {
      bCols[k * 3] = 1.0;
      bCols[k * 3 + 1] = 0.54;
      bCols[k * 3 + 2] = 0.16;
    }
    beaconBox.setAttribute('color', new THREE.BufferAttribute(bCols, 3));
    this.beaconGlowInstancedMesh = new THREE.InstancedMesh(
      beaconBox,
      this.beaconEmissiveMaterial,
      Math.max(1, this._watchtowerPlacements.length)
    );
    this.beaconGlowInstancedMesh.name = 'horizon_watchtower_beacons_instanced';
    this.beaconGlowInstancedMesh.frustumCulled = false;

    this.royalCitadelInstancedMesh = new THREE.InstancedMesh(
      templates.royalCitadelGeom,
      this.horizonMaterial,
      Math.max(1, this._royalCitadelPlacements.length)
    );
    this.royalCitadelInstancedMesh.name = 'horizon_royal_citadel_spires_instanced';
    this.royalCitadelInstancedMesh.frustumCulled = false;

    this.aincradColossusInstancedMesh = new THREE.InstancedMesh(
      templates.aincradColossusGeom,
      this.horizonMaterial,
      Math.max(1, this._aincradPlacements.length)
    );
    this.aincradColossusInstancedMesh.name = 'horizon_aincrad_labyrinth_colossus_instanced';
    this.aincradColossusInstancedMesh.frustumCulled = false;

    this.rootGroup.add(
      this.watchtowerInstancedMesh,
      this.beaconGlowInstancedMesh,
      this.royalCitadelInstancedMesh,
      this.aincradColossusInstancedMesh
    );
  }

  _writeInstancedYawScaleMatrix(arr, idx, wx, wy, wz, yaw, scale) {
    const o = idx * 16;
    if (scale <= 0.0) {
      arr.fill(0, o, o + 16);
      arr[o + 12] = wx;
      arr[o + 13] = -300.0;
      arr[o + 14] = wz;
      arr[o + 15] = 1.0;
      return;
    }
    const c = Math.round(Math.cos(yaw)) * scale;
    const s = Math.round(Math.sin(yaw)) * scale;
    arr[o] = c;      arr[o + 1] = 0;     arr[o + 2] = -s;    arr[o + 3] = 0;
    arr[o + 4] = 0;  arr[o + 5] = scale; arr[o + 6] = 0;     arr[o + 7] = 0;
    arr[o + 8] = s;  arr[o + 9] = 0;     arr[o + 10] = c;    arr[o + 11] = 0;
    arr[o + 12] = wx;
    arr[o + 13] = wy;
    arr[o + 14] = wz;
    arr[o + 15] = 1.0;
  }

  _syncInstancedLandmarkVisibility() {
    const show = this._dhConfig.enabled && this._dhConfig.showDistantTreesAndCities;
    const viewDistM = this._dhConfig.renderDistanceChunks * CHUNK_SIZE_M;

    const syncList = (mesh, list, minCamDist = 36.0) => {
      if (!mesh) return;
      mesh.count = list.length;
      if (!show || list.length === 0) {
        mesh.visible = false;
        if (mesh.instanceMatrix?.array?.length >= 16) {
          this._writeInstancedYawScaleMatrix(mesh.instanceMatrix.array, 0, 0.0, -300.0, 0.0, 0.0, 0.0);
          mesh.instanceMatrix.needsUpdate = true;
        }
        return;
      }
      mesh.visible = true;
      const arr = mesh.instanceMatrix.array;
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        const dx = Math.abs(p.wx - this._lastFocusX);
        const dz = Math.abs(p.wz - this._lastFocusZ);
        const hidden =
          Math.max(dx, dz) > viewDistM + 64.0 ||
          Math.hypot(dx, dz) < minCamDist ||
          this._isChunkLoadedFast(p.cx, p.cz) ||
          this._isInsideAnySettlementExclusion(p.wx, p.wz, 12.0);
        if (hidden) {
          this._writeInstancedYawScaleMatrix(arr, i, p.wx, -300.0, p.wz, 0.0, 0.0);
        } else {
          this._writeInstancedYawScaleMatrix(arr, i, p.wx, p.y, p.wz, p.yaw, p.scale);
        }
      }
      mesh.instanceMatrix.needsUpdate = true;
    };

    syncList(this.watchtowerInstancedMesh, this._watchtowerPlacements, 48.0);
    syncList(this.royalCitadelInstancedMesh, this._royalCitadelPlacements, 165.0);
    syncList(this.aincradColossusInstancedMesh, this._aincradPlacements, 96.0);

    if (this.beaconGlowInstancedMesh) {
      this.beaconGlowInstancedMesh.count = this._watchtowerPlacements.length;
      const showBeacons = show && this._watchtowerPlacements.length > 0;
      this.beaconGlowInstancedMesh.visible = showBeacons;
      if (showBeacons) {
        const arr = this.beaconGlowInstancedMesh.instanceMatrix.array;
        for (let i = 0; i < this._watchtowerPlacements.length; i++) {
          const p = this._watchtowerPlacements[i];
          const dx = Math.abs(p.wx - this._lastFocusX);
          const dz = Math.abs(p.wz - this._lastFocusZ);
          const hidden =
            Math.max(dx, dz) > viewDistM + 64.0 ||
            this._isChunkLoadedFast(p.cx, p.cz) ||
            this._isInsideAnySettlementExclusion(p.wx, p.wz, 12.0);
          if (hidden) {
            this._writeInstancedYawScaleMatrix(arr, i, p.wx, -300.0, p.wz, 0.0, 0.0);
          } else {
            this._writeInstancedYawScaleMatrix(arr, i, p.wx, p.y + 13.3 * p.scale, p.wz, 0.0, p.scale);
          }
        }
        this.beaconGlowInstancedMesh.instanceMatrix.needsUpdate = true;
      }
    }
  }

  /* ==========================================================================
   * Synchronous Immediate Flush & Per-Frame Incremental Streaming API
   * ======================================================================== */

  getAnchorState() {
    return {
      anchorX: this.anchorX,
      anchorZ: this.anchorZ,
      focusX: this._lastFocusX,
      focusZ: this._lastFocusZ,
      reanchorThresholdM: this.reanchorThresholdM,
      anchorSnapM: this.anchorSnapM,
      reanchorCount: this._reanchorCount,
      lastReanchorMs: this._lastReanchorMs,
      lastSyncMs: this._lastSyncMs,
      nearWindowChunks: { ...this._nearWindowChunks },
    };
  }

  reanchorHorizonAt(focusX, focusZ, loadedChunksMap = null, renderRadius = 3) {
    return this.flushImmediateAround(focusX, focusZ, loadedChunksMap, renderRadius);
  }

  flushImmediateAround(
    focusX = this._lastFocusX,
    focusZ = this._lastFocusZ,
    loadedChunksMap = this._lastLoadedChunksRef,
    renderRadius = this._lastNearRenderRadius
  ) {
    let fx = this._lastFocusX;
    let fz = this._lastFocusZ;
    if (focusX && typeof focusX === 'object') {
      fx = Number(focusX.x ?? this._lastFocusX) || 0;
      fz = Number(focusX.z ?? this._lastFocusZ) || 0;
    } else {
      fx = Number.isFinite(Number(focusX)) ? Number(focusX) : this._lastFocusX;
      fz = Number.isFinite(Number(focusZ)) ? Number(focusZ) : this._lastFocusZ;
    }

    const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
    this.syncWithChunkWindow(fx, fz, loadedChunksMap, renderRadius, true);
    if (this._dhConfig.enabled && this._pendingBuildQueue.length > 0) {
      this._drainPendingQueueBudget(this._pendingBuildQueue.length, 9999.0);
      this._packDirtyRingMeshes();
    }
    const elapsed = typeof performance !== 'undefined' ? performance.now() - t0 : 0;
    this._lastReanchorMs = elapsed;
    this._lastSyncMs = elapsed;
    return this.getDistantHorizonsStats();
  }

  syncWithChunkWindow(focusX, focusZ, loadedChunksMap = null, renderRadius = 3, forceRebuild = false) {
    const syncT0 = typeof performance !== 'undefined' ? performance.now() : 0;
    const fx = Number(focusX) || 0;
    const fz = Number(focusZ) || 0;
    this._lastFocusX = fx;
    this._lastFocusZ = fz;
    if (loadedChunksMap !== null && loadedChunksMap !== undefined) {
      this._lastLoadedChunksRef = loadedChunksMap;
    }
    const effRadius = clamp(Math.floor(Number(renderRadius) || this._lastNearRenderRadius || 3), 1, 8);
    this._lastNearRenderRadius = effRadius;

    this.rootGroup.visible = this._dhConfig.enabled;
    if (!this._dhConfig.enabled) {
      return false;
    }

    const nearInfo = this._updateLoadedChunkBitmap(fx, fz, this._lastLoadedChunksRef, effRadius);
    const snappedX = Math.round(fx / HORIZON_ANCHOR_SNAP_M) * HORIZON_ANCHOR_SNAP_M;
    const snappedZ = Math.round(fz / HORIZON_ANCHOR_SNAP_M) * HORIZON_ANCHOR_SNAP_M;
    const distFromAnchor = Math.hypot(fx - this.anchorX, fz - this.anchorZ);
    const needReanchor = forceRebuild || !this._anchorInitialized || distFromAnchor > this.reanchorThresholdM;

    if (needReanchor) {
      this.anchorX = snappedX;
      this.anchorZ = snappedZ;
      this._anchorInitialized = true;
      this._reanchorCount++;
    }

    let planSig =
      `${this._dhConfig.renderDistanceChunks}:${this._dhConfig.lodQuality}:` +
      `${this._dhConfig.showDistantTreesAndCities ? 1 : 0}:${this._seasonState.seasonId}:` +
      `${this._seasonState.snowBucket}:${this.anchorX},${this.anchorZ}:${nearInfo.centerCx},${nearInfo.centerCz}|`;

    const checkR = effRadius + 3;
    for (let dz = -checkR; dz <= checkR; dz++) {
      const cz = nearInfo.centerCz + dz;
      for (let dx = -checkR; dx <= checkR; dx++) {
        const cx = nearInfo.centerCx + dx;
        if (this._isChunkLoadedFast(cx, cz)) {
          planSig += `${cx},${cz};`;
        }
      }
    }

    if (!forceRebuild && planSig === this._lastPlanSignature) {
      return false;
    }
    this._lastPlanSignature = planSig;

    this._planDesiredLodChunks(this.anchorX, this.anchorZ, nearInfo);
    this._packDirtyRingMeshes();
    this._syncInstancedLandmarkVisibility();

    this._lastSyncMs = typeof performance !== 'undefined' ? performance.now() - syncT0 : 0;
    return true;
  }

  update(arg0, arg1, arg2, arg3, arg4) {
    let focusX = this._lastFocusX;
    let focusZ = this._lastFocusZ;
    let loadedChunksMap = this._lastLoadedChunksRef;
    let renderRadius = this._lastNearRenderRadius;
    let elapsedSec = this._elapsedSec;

    if (arg0 && typeof arg0 === 'object') {
      focusX = Number(arg0.x ?? this._lastFocusX) || 0;
      focusZ = Number(arg0.z ?? this._lastFocusZ) || 0;
      const dt = Number.isFinite(Number(arg1)) ? Number(arg1) : 0.016;
      elapsedSec = this._elapsedSec + clamp(dt, 0.0, 0.25);
    } else if (typeof arg0 === 'number' && typeof arg1 === 'number') {
      focusX = arg0;
      focusZ = arg1;
      if (arg2 && typeof arg2 === 'object') loadedChunksMap = arg2;
      if (typeof arg3 === 'number') renderRadius = arg3;
      if (typeof arg4 === 'number') elapsedSec = arg4;
      else elapsedSec = this._elapsedSec + 0.016;
    }

    this._elapsedSec = elapsedSec;

    if (!this._dhConfig.enabled) {
      this.rootGroup.visible = false;
      this._lastFrameBuildMs = 0;
      return;
    }

    this.syncWithChunkWindow(focusX, focusZ, loadedChunksMap, renderRadius, false);

    if (this._pendingBuildQueue.length > 0) {
      const preset =
        DISTANT_HORIZONS_QUALITY_PRESETS[this._dhConfig.lodQuality] ||
        DISTANT_HORIZONS_QUALITY_PRESETS.high;
      const built = this._drainPendingQueueBudget(preset.maxChunksPerFrame, 4.0);
      if (built > 0) {
        this._packDirtyRingMeshes();
      }
    } else {
      this._lastFrameBuildMs = 0;
    }

    if (this.waterMaterial?.uniforms?.uTime) {
      this.waterMaterial.uniforms.uTime.value = elapsedSec;
    }
  }

  getStats() {
    const dh = this.getDistantHorizonsStats();
    let totalQuads = 0;
    for (let r = 0; r < 4; r++) {
      const list = this._activeChunksByRing[r];
      for (let i = 0; i < list.length; i++) totalQuads += list[i].solid.quadCount;
    }
    const sp = dh.treeSpeciesBreakdown || {};
    const coniferTotal = (sp.spruce_fir || 0) + (sp.coastal_palm_cypress || 0);
    return {
      ...dh,
      anchorX: this.anchorX,
      anchorZ: this.anchorZ,
      reanchorThresholdM: this.reanchorThresholdM,
      reanchorCount: this._reanchorCount,
      lastReanchorMs: Number(this._lastReanchorMs.toFixed(3)),
      lastSyncMs: Number(this._lastSyncMs.toFixed(3)),
      nearWindowChunks: { ...this._nearWindowChunks },
      totalTrees: dh.distantTrees,
      pineCount: coniferTotal,
      oakCount: Math.max(0, dh.distantTrees - coniferTotal),
      watchtowerCount: this._watchtowerPlacements.length,
      royalCitadelCount: this._royalCitadelPlacements.length + dh.distantCitySkylines,
      neutralSanctuaryCount: this._neutralSanctuaryRecords.length,
      scenicSkylineCount: this._scenicSkylineRecords.length,
      scenicSkylineBreakdown: this._scenicSkylineRecords.reduce((acc, rec) => {
        const k = rec.scenicLandmarkType || rec.settlementType || 'scenic_other';
        acc[k] = (acc[k] || 0) + 1;
        return acc;
      }, {}),
      hostileStrongholdCount: this._hostileTerritoryZones.length,
      aincradSpireCount: this._aincradPlacements.length,
      totalHorizonLandmarks: this.horizonLandmarks.length + dh.distantCitySkylines,
      nearQuads: this._activeChunksByRing[0].reduce((acc, c) => acc + c.solid.quadCount, 0),
      outerQuads: totalQuads,
      nearVertices: this._activeChunksByRing[0].reduce((acc, c) => acc + c.solid.quadCount * 4, 0),
      outerVertices: totalQuads * 4,
      extentMeters: dh.viewDistanceMeters * 2,
      seasonId: this._seasonState.seasonId,
      effectiveSnow: this._seasonState.effectiveSnow,
      snowlineY: this._seasonState.snowlineY,
    };
  }

  dispose() {
    for (let i = 0; i < this.lodRingMeshes.length; i++) {
      if (this.lodRingMeshes[i]?.geometry) {
        this.lodRingMeshes[i].geometry.dispose();
      }
    }
    for (const m of [
      this.horizonRiverMesh,
      this.beaconGlowInstancedMesh,
    ]) {
      if (m?.geometry) m.geometry.dispose();
    }
    this._chunkGeometryCache.clear();
    this._pendingBuildQueue.length = 0;
    this._pendingBuildKeySet.clear();
    if (this.rootGroup.parent) {
      this.rootGroup.parent.remove(this.rootGroup);
    }
  }
}

export const DistantHorizonsVoxelLOD3D = FarHorizonTerrainSkirt3D;
export const ContinuousHorizonAndRoadside3D = FarHorizonTerrainSkirt3D;

/* ============================================================================
 * 2. ProceduralRoadsideDirector3D — Seed-Driven Continent Roadside & Wild POIs
 *    13 Handcrafted Micro-Voxel Archetypes x 58..66 Anti-Clipping Placements
 *    with 4-Tier Winding Wild Road Network & Slope-Conforming Masonry Plinths
 * ========================================================================== */

export const ROADSIDE_POI_ARCHETYPES = Object.freeze([
  {
    id: 'wayside_crossroad_pavilion',
    nameZh: '古驿道十字路碑与风灯驿亭',
    nameEn: 'Wayside Milestone & Lantern Pavilion',
    category: 'roadside_waypost',
    icon: 'icon_crown',
    placementMode: 'road',
    footprintRadius: 4.2,
    plinthHalfX: 2.35,
    plinthHalfZ: 2.35,
    deckOffset: null,
    loreZh: '风化灰岩十字路碑旁立着雪松木瓦驿亭，锻铁风灯在暮色中为往来行商指引十八聚落的里程。',
  },
  {
    id: 'ruined_imperial_arch',
    nameZh: '坍塌的古帝国石拱门遗迹',
    nameEn: 'Collapsed Imperial Stone Archway',
    category: 'ancient_ruin',
    icon: 'icon_scroll',
    placementMode: 'road_or_wild',
    footprintRadius: 4.8,
    plinthHalfX: 2.95,
    plinthHalfZ: 1.35,
    deckOffset: null,
    loreZh: '旧帝国北疆驿道的巨型楔石残拱，倾颓的拱顶散落青苔草甸，残存的界碑符文仍泛着幽蓝微光。',
  },
  {
    id: 'hunter_timber_watchtower',
    nameZh: '林间猎人木瞭望台',
    nameEn: 'Woodland Hunter Timber Watchtower',
    category: 'wilderness_outpost',
    icon: 'icon_eye',
    placementMode: 'wild',
    footprintRadius: 4.0,
    plinthHalfX: 2.05,
    plinthHalfZ: 2.05,
    deckOffset: { minX: -1.65, maxX: 1.65, minZ: -1.65, maxZ: 1.65, dy: 3.15 },
    loreZh: '边疆巡林客用整根冷杉原木搭建的高脚哨台，木梯通向视野开阔的望楼平台，火盆余烬尚温。',
  },
  {
    id: 'abandoned_dwarf_mine_portal',
    nameZh: '废弃矮人矿道入口与矿车',
    nameEn: 'Abandoned Dwarf Adit & Rail Minecart',
    category: 'mine_ruin',
    icon: 'icon_anvil',
    placementMode: 'wild',
    footprintRadius: 4.8,
    plinthHalfX: 2.60,
    plinthHalfZ: 3.25,
    deckOffset: null,
    loreZh: '嵌于岩坡中的铜砧矮人旧矿坑木梁门洞，窄轨铁道自幽暗坑口延伸而出，倾覆矿车内散落着秘银原矿。',
  },
  {
    id: 'riverside_bridge_and_dock',
    nameZh: '河畔小木桥与渔夫码头',
    nameEn: 'Riverside Footbridge & Angler Pier',
    category: 'river_crossing',
    icon: 'icon_misty',
    placementMode: 'river',
    footprintRadius: 5.0,
    plinthHalfX: 3.50,
    plinthHalfZ: 1.15,
    deckOffset: { minX: -2.9, maxX: 2.9, minZ: -1.3, maxZ: 1.3, dy: 1.2 },
    loreZh: '深入碧绿河湾的橡木桩栈桥与系缆桩，杆顶悬着渔夫防风油灯，木篓与渔网静候渡客。',
  },
  {
    id: 'wayfarer_campfire_camp',
    nameZh: '旅人篝火营地',
    nameEn: 'Wayfarer Campfire & Tent Bivouac',
    category: 'campsite',
    icon: 'icon_heal',
    placementMode: 'road_or_wild',
    footprintRadius: 4.2,
    plinthHalfX: 2.55,
    plinthHalfZ: 2.55,
    deckOffset: null,
    loreZh: '碎石围砌的旅人篝火上架着铸铁行军锅，斜撑帆布帐篷与原木坐凳可供远征小队暂歇整备。',
  },
  {
    id: 'starlight_votive_shrine',
    nameZh: '路旁星辰祈愿石龛',
    nameEn: 'Starlight Wayside Votive Shrine',
    category: 'sacred_shrine',
    icon: 'icon_heal',
    placementMode: 'road',
    footprintRadius: 3.4,
    plinthHalfX: 1.95,
    plinthHalfZ: 1.95,
    deckOffset: null,
    loreZh: '雕有尖拱壁龛与星辰圣母浮雕的雪花石祈愿龛，旅人敬献的黄铜香钵与星辉烛火彻夜不灭。',
  },
  {
    id: 'ambushed_caravan_wreck',
    nameZh: '遭劫毁的商队货车现场',
    nameEn: 'Ambushed Caravan Wagon Wreckage',
    category: 'encounter_site',
    icon: 'icon_sword',
    placementMode: 'road',
    footprintRadius: 4.6,
    plinthHalfX: 2.55,
    plinthHalfZ: 2.25,
    deckOffset: null,
    loreZh: '断轴倾覆的行商篷车横陈古道旁，破损车轮、散落木箱与折断羽箭昭示着不久前的劫掠激战。',
  },
  {
    id: 'imperial_direction_milestone',
    nameZh: '帝国四方指路石碑',
    nameEn: 'Imperial Four-Kingdom Milestone Obelisk',
    category: 'roadside_waypost',
    icon: 'icon_scroll',
    placementMode: 'road',
    footprintRadius: 3.4,
    plinthHalfX: 1.65,
    plinthHalfZ: 1.65,
    deckOffset: null,
    loreZh: '镌刻四大王国疆界徽记的花岗岩方尖里程碑，木质指路牌与黄铜风灯为旅人标示王城与古桥方位。',
  },
  {
    id: 'traveler_rest_pergola',
    nameZh: '旅人歇脚凉亭',
    nameEn: 'Traveler Timber Rest Pavilion',
    category: 'roadside_waypost',
    icon: 'icon_heal',
    placementMode: 'road',
    footprintRadius: 4.6,
    plinthHalfX: 2.60,
    plinthHalfZ: 2.60,
    deckOffset: { minX: -2.1, maxX: 2.1, minZ: -2.1, maxZ: 2.1, dy: 0.42 },
    loreZh: '飞檐攒尖的石础木构歇脚凉亭，亭内设青石茶案、长凳与山泉木桶，供远行商旅避雨纳凉。',
  },
  {
    id: 'wilderness_ancient_kami_shrine',
    nameZh: '荒野古神龛',
    nameEn: 'Wilderness Moss-Draped Ancient Shrine',
    category: 'sacred_shrine',
    icon: 'icon_scroll',
    placementMode: 'road_or_wild',
    footprintRadius: 4.4,
    plinthHalfX: 2.30,
    plinthHalfZ: 2.30,
    deckOffset: null,
    loreZh: '藤萝青苔覆满石梁的荒野古神龛，双座石灯笼拱卫着幽翠灵晶神座，庇佑穿越深林与溶洞的行者。',
  },
  {
    id: 'abandoned_merchant_wagon',
    nameZh: '荒草覆顶的废弃商车',
    nameEn: 'Overgrown Abandoned Merchant Wagon',
    category: 'encounter_site',
    icon: 'icon_anvil',
    placementMode: 'road',
    footprintRadius: 4.5,
    plinthHalfX: 2.55,
    plinthHalfZ: 2.25,
    deckOffset: null,
    loreZh: '遗弃在古驿道边的旧帆布商车，车辕已生满野花青藤，密封橡木货箱与铁箍钱匣仍留在车斗深处。',
  },
  {
    id: 'flower_field_windmill',
    nameZh: '花田石木风车',
    nameEn: 'Floral Meadow Pastoral Windmill',
    category: 'pastoral_landmark',
    icon: 'icon_crown',
    placementMode: 'road_or_wild',
    footprintRadius: 5.4,
    plinthHalfX: 3.55,
    plinthHalfZ: 3.55,
    deckOffset: { minX: -2.2, maxX: 2.2, minZ: -2.2, maxZ: 2.2, dy: 2.88 },
    loreZh: '伫立于草甸花畦中央的灰泥石木风车，四叶白帆迎风舒展，外圈木廊可远眺沃野农庄。',
  },
]);

const _ARCHETYPE_BY_ID = new Map(ROADSIDE_POI_ARCHETYPES.map((a) => [a.id, a]));
const _cachedRoadsideArchetypeGeoms = new Map();

function getOrBuildRoadsideArchetypeGeometry(archetypeId) {
  if (_cachedRoadsideArchetypeGeoms.has(archetypeId)) {
    return _cachedRoadsideArchetypeGeoms.get(archetypeId);
  }

  const vs = 0.32;
  let vol;
  let offX = 0;
  let offY = -0.64;
  let offZ = 0;

  const stoneFn = (x, y, z) => ((((x >> 1) + y + (z >> 1)) & 1) ? 0x7d7569 : 0x6b6358);
  const mossyStoneFn = (x, y, z) => (((x * 5 + y * 3 + z * 7) % 7 === 0) ? 0x54683a : stoneFn(x, y, z));
  const shingleFn = (x, _y, z) => ((((x + z) >> 1) & 1) ? 0x684c36 : 0x7a5b43);

  switch (archetypeId) {
    case 'wayside_crossroad_pavilion': {
      vol = new MicroVoxelVolume(18, 20, 18);
      offX = -9 * vs;
      offZ = -9 * vs;
      vol.box(2, 0, 2, 15, 2, 15, stoneFn);
      vol.box(3, 2, 3, 14, 2, 14, 0x8c8273);
      for (const px of [3, 13]) {
        for (const pz of [3, 13]) {
          vol.box(px, 3, pz, px + 1, 11, pz + 1, 0x3b2618);
        }
      }
      for (let layer = 0; layer < 5; layer++) {
        vol.box(2 + layer, 11 + layer, 2 + layer, 15 - layer, 12 + layer, 15 - layer, shingleFn);
      }
      vol.box(8, 16, 8, 9, 18, 9, 0x3a3f45, MAT_METAL);
      vol.box(4, 3, 10, 10, 4, 12, 0x6e492d);
      vol.box(11, 3, 6, 13, 10, 8, mossyStoneFn);
      vol.box(9, 8, 7, 16, 9, 7, 0x7a5b43);
      vol.box(12, 7, 4, 12, 8, 10, 0x684c36);
      vol.box(13, 10, 9, 16, 11, 9, 0x3a3f45, MAT_METAL);
      vol.box(15, 8, 9, 16, 10, 9, 0xffb84d, MAT_EMISSIVE);
      break;
    }

    case 'ruined_imperial_arch': {
      vol = new MicroVoxelVolume(22, 22, 14);
      offX = -11 * vs;
      offZ = -7 * vs;
      vol.box(2, 0, 3, 19, 2, 10, mossyStoneFn);
      vol.box(9, 2, 8, 12, 4, 10, mossyStoneFn);
      vol.box(3, 2, 5, 6, 14, 8, mossyStoneFn);
      vol.box(15, 2, 5, 18, 12, 8, mossyStoneFn);
      for (let deg = 0; deg <= 180; deg += 10) {
        if (deg > 74 && deg < 118) continue;
        const rad = (deg * Math.PI) / 180;
        const ax = Math.round(10.5 - Math.cos(rad) * 6.5);
        const ay = Math.round(12.5 + Math.sin(rad) * 5.8);
        vol.box(ax - 1, ay, 5, ax + 1, ay + 1, 8, (deg & 1) ? 0x9c9282 : 0x7d7569);
      }
      vol.box(4, 7, 4, 5, 10, 5, 0x5ce1ff, MAT_EMISSIVE);
      break;
    }

    case 'hunter_timber_watchtower': {
      vol = new MicroVoxelVolume(18, 25, 18);
      offX = -9 * vs;
      offZ = -9 * vs;
      vol.box(3, 0, 3, 14, 2, 14, mossyStoneFn);
      for (const lx of [4, 13]) {
        for (const lz of [4, 13]) {
          vol.box(lx, 2, lz, lx, 19, lz, 0x422b1b);
        }
      }
      vol.line(4, 3, 4, 13, 11, 4, 0.55, 0x593a24);
      vol.line(13, 3, 13, 4, 11, 13, 0.55, 0x593a24);
      vol.box(3, 11, 3, 14, 12, 14, 0x7a5b43);
      vol.box(3, 13, 3, 14, 14, 3, 0x593a24);
      vol.box(3, 13, 14, 7, 14, 14, 0x593a24);
      vol.box(10, 13, 14, 14, 14, 14, 0x593a24);
      vol.box(3, 13, 3, 3, 14, 14, 0x593a24);
      vol.box(14, 13, 3, 14, 14, 14, 0x593a24);
      vol.box(8, 2, 14, 8, 12, 15, 0x3b2618);
      vol.box(10, 2, 14, 10, 12, 15, 0x3b2618);
      for (let ry = 4; ry <= 11; ry += 2) vol.box(8, ry, 14, 10, ry, 15, 0x8c6b50);
      for (let z = 2; z <= 15; z++) {
        const ry = 19 + Math.floor((15 - z) * 0.25);
        vol.box(2, ry, z, 15, ry + 1, z, shingleFn);
      }
      vol.box(12, 13, 5, 13, 14, 6, 0x3a3f45, MAT_METAL);
      vol.box(12, 14, 5, 13, 15, 6, 0xff8c38, MAT_EMISSIVE);
      break;
    }

    case 'abandoned_dwarf_mine_portal': {
      vol = new MicroVoxelVolume(20, 18, 24);
      offX = -10 * vs;
      offZ = -12 * vs;
      vol.ellipsoid(10, 6, 6, 8, 7, 5, (x, y, z) => (((x + y + z) % 5 === 0) ? 0x8f4c34 : stoneFn(x, y, z)));
      vol.box(2, 0, 2, 17, 2, 21, stoneFn);
      vol.box(7, 3, 4, 12, 10, 9, 0x0b0b0e);
      vol.box(5, 2, 8, 6, 11, 10, 0x422b1b);
      vol.box(13, 2, 8, 14, 11, 10, 0x422b1b);
      vol.box(5, 11, 8, 14, 12, 10, 0x593a24);
      vol.box(9, 11, 10, 10, 13, 11, 0xb86b35, MAT_METAL);
      for (let sz = 8; sz <= 20; sz += 2) vol.box(7, 2, sz, 12, 2, sz, 0x4a301c);
      vol.box(7, 3, 8, 8, 3, 20, 0x767f89, MAT_METAL);
      vol.box(11, 3, 8, 12, 3, 20, 0x767f89, MAT_METAL);
      vol.box(7, 4, 14, 12, 7, 19, 0x3a3f45, MAT_METAL);
      vol.box(8, 7, 15, 11, 8, 18, (x, _y, z) => (((x + z) & 1) ? 0x5ce1ff : 0xffb84d), MAT_EMISSIVE);
      vol.box(13, 9, 10, 14, 10, 11, 0xffb84d, MAT_EMISSIVE);
      break;
    }

    case 'riverside_bridge_and_dock': {
      vol = new MicroVoxelVolume(24, 15, 14);
      offX = -12 * vs;
      offZ = -7 * vs;
      for (const px of [2, 8, 15, 21]) {
        for (const pz of [4, 9]) {
          vol.box(px, 0, pz, px, 7, pz, 0x3b2618);
        }
      }
      for (let x = 1; x <= 22; x++) {
        const py = 5 + Math.round(Math.sin(((x - 1) / 21) * Math.PI) * 1.4);
        vol.box(x, py, 4, x, py, 9, (x & 1) ? 0x7a5b43 : 0x684c36);
        if (x % 4 === 0) {
          vol.box(x, py + 1, 4, x, py + 3, 4, 0x422b1b);
          vol.box(x, py + 1, 9, x, py + 3, 9, 0x422b1b);
        }
        vol.box(x, py + 3, 4, x, py + 3, 4, 0x8c6b50);
        vol.box(x, py + 3, 9, x, py + 3, 9, 0x8c6b50);
      }
      vol.box(20, 6, 9, 20, 12, 9, 0x3b2618);
      vol.box(20, 11, 10, 20, 12, 10, 0xffcf70, MAT_EMISSIVE);
      vol.box(3, 6, 7, 5, 7, 8, 0x825d3e);
      break;
    }

    case 'wayfarer_campfire_camp': {
      vol = new MicroVoxelVolume(20, 14, 20);
      offX = -10 * vs;
      offZ = -10 * vs;
      vol.box(2, 0, 2, 17, 2, 17, (x, _y, z) => (((x + z) % 3 === 0) ? 0x665848 : 0x5b703d));
      vol.cylinder(10, 10, 2, 3, 2.2, 2.0, stoneFn);
      vol.cone(10, 10, 3, 6, 1.5, 0.3, (_x, y) => (y > 4 ? 0xffdf6b : 0xff5917), MAT_EMISSIVE);
      vol.line(8, 2, 8, 10, 8, 10, 0.4, 0x3a3f45, MAT_METAL);
      vol.line(12, 2, 8, 10, 8, 10, 0.4, 0x3a3f45, MAT_METAL);
      for (let ty = 0; ty < 6; ty++) {
        vol.box(3 + (ty >> 1), 2 + ty, 3, 8 - (ty >> 1), 3 + ty, 10, (ty & 1) ? 0xe7dcc6 : 0xd9cbb0);
      }
      vol.box(11, 2, 13, 16, 3, 14, 0x593a24);
      vol.box(13, 2, 5, 15, 4, 7, 0x7a5b43);
      break;
    }

    case 'starlight_votive_shrine': {
      vol = new MicroVoxelVolume(16, 20, 16);
      offX = -8 * vs;
      offZ = -8 * vs;
      vol.box(2, 0, 2, 13, 2, 13, mossyStoneFn);
      vol.box(4, 2, 4, 11, 3, 11, 0xcbc8be);
      vol.box(5, 4, 5, 10, 13, 9, 0xe6e4de);
      vol.carve(7, 6, 8, 8, 11, 10);
      for (let k = 0; k < 4; k++) {
        vol.box(4 + k, 13 + k, 4, 11 - k, 14 + k, 10, 0x888279);
      }
      vol.box(7, 17, 7, 8, 18, 8, 0xd9b24c, MAT_METAL);
      vol.box(7, 7, 8, 8, 10, 8, 0x63f5ff, MAT_EMISSIVE);
      vol.box(6, 4, 10, 6, 5, 10, 0xffcf70, MAT_EMISSIVE);
      vol.box(9, 4, 10, 9, 5, 10, 0xffcf70, MAT_EMISSIVE);
      break;
    }

    case 'imperial_direction_milestone': {
      vol = new MicroVoxelVolume(14, 20, 14);
      offX = -7 * vs;
      offZ = -7 * vs;
      vol.box(2, 0, 2, 11, 2, 11, mossyStoneFn);
      vol.box(4, 2, 4, 9, 4, 9, 0x8c857b);
      vol.box(5, 4, 5, 8, 15, 8, (x, y, z) => (((x + y + z) & 1) ? 0x9c958b : 0x827b72));
      vol.box(6, 15, 6, 7, 17, 7, 0xd9b24c, MAT_METAL);
      vol.box(8, 12, 6, 13, 13, 7, 0x6e492d);
      vol.box(1, 10, 6, 5, 11, 7, 0x7a5b43);
      vol.box(6, 11, 8, 7, 12, 13, 0x6e492d);
      vol.box(8, 14, 7, 11, 14, 7, 0x3a3f45, MAT_METAL);
      vol.box(10, 12, 7, 11, 13, 7, 0xffcf70, MAT_EMISSIVE);
      vol.box(3, 2, 9, 3, 3, 10, 0xd4a638);
      vol.box(10, 2, 3, 10, 3, 4, 0x8b6bb5);
      break;
    }

    case 'traveler_rest_pergola': {
      vol = new MicroVoxelVolume(20, 21, 20);
      offX = -10 * vs;
      offZ = -10 * vs;
      vol.box(2, 0, 2, 17, 3, 17, mossyStoneFn);
      vol.box(3, 3, 3, 16, 3, 16, 0x948c80);
      for (const px of [3, 15]) {
        for (const pz of [3, 15]) {
          vol.box(px, 4, pz, px + 1, 13, pz + 1, 0x422b1b);
        }
      }
      vol.box(3, 4, 3, 16, 5, 3, 0x684c36);
      vol.box(3, 4, 16, 7, 5, 16, 0x684c36);
      vol.box(12, 4, 16, 16, 5, 16, 0x684c36);
      vol.box(3, 4, 3, 3, 5, 16, 0x684c36);
      vol.box(16, 4, 3, 16, 5, 16, 0x684c36);
      vol.box(8, 4, 8, 11, 6, 11, 0x737880);
      vol.box(6, 4, 8, 6, 5, 11, 0x7a5b43);
      vol.box(13, 4, 8, 13, 5, 11, 0x7a5b43);
      vol.box(4, 4, 4, 6, 7, 6, 0x5e3e26);
      for (let k = 0; k < 6; k++) {
        vol.box(1 + k, 13 + k, 1 + k, 18 - k, 14 + k, 18 - k, (x, _y, z) => ((((x + z) >> 1) & 1) ? 0x2b3644 : 0x3a4859));
      }
      vol.box(9, 19, 9, 10, 20, 10, 0xd9b24c, MAT_METAL);
      vol.box(5, 11, 15, 6, 12, 16, 0xffb84d, MAT_EMISSIVE);
      vol.box(13, 11, 15, 14, 12, 16, 0xffb84d, MAT_EMISSIVE);
      break;
    }

    case 'wilderness_ancient_kami_shrine': {
      vol = new MicroVoxelVolume(18, 20, 18);
      offX = -9 * vs;
      offZ = -9 * vs;
      vol.box(2, 0, 2, 15, 2, 15, mossyStoneFn);
      vol.box(4, 2, 11, 5, 13, 12, mossyStoneFn);
      vol.box(12, 2, 11, 13, 13, 12, mossyStoneFn);
      vol.box(2, 13, 10, 15, 15, 13, mossyStoneFn);
      vol.box(3, 15, 11, 14, 16, 12, 0x4d7430);
      vol.box(6, 2, 4, 11, 10, 8, mossyStoneFn);
      vol.box(5, 10, 3, 12, 12, 9, 0x55693a);
      vol.carve(8, 4, 6, 9, 8, 9);
      vol.box(8, 5, 6, 9, 8, 7, 0x44f2c8, MAT_EMISSIVE);
      vol.box(3, 2, 14, 4, 6, 15, stoneFn);
      vol.box(3, 6, 14, 4, 7, 15, 0xffcf70, MAT_EMISSIVE);
      vol.box(13, 2, 14, 14, 6, 15, stoneFn);
      vol.box(13, 6, 14, 14, 7, 15, 0xffcf70, MAT_EMISSIVE);
      break;
    }

    case 'abandoned_merchant_wagon': {
      vol = new MicroVoxelVolume(20, 16, 18);
      offX = -10 * vs;
      offZ = -9 * vs;
      vol.box(2, 0, 2, 17, 2, 15, (x, _y, z) => {
        const m = (x * 7 + z * 11) % 13;
        return m === 0 ? 0xcba135 : m === 1 ? 0x6f675b : 0x566e3b;
      });
      vol.box(4, 4, 5, 15, 5, 12, 0x5e3e26);
      vol.box(4, 5, 5, 15, 7, 5, 0x6e492d);
      vol.box(4, 5, 12, 15, 7, 12, 0x6e492d);
      for (const hx of [5, 8, 11, 14]) {
        vol.box(hx, 7, 5, hx, 12, 5, 0xcbc2ad);
        vol.box(hx, 7, 12, hx, 12, 12, 0xcbc2ad);
        vol.box(hx, 12, 6, hx, 13, 11, (hx & 1) ? 0xd8cfb8 : 0x55693a);
      }
      for (const wx of [6, 13]) {
        vol.cylinder(wx, 4, 2, 5, 1.8, 1.8, 0x3b2618);
        vol.cylinder(wx, 13, 2, 5, 1.8, 1.8, 0x3b2618);
      }
      vol.box(6, 5, 7, 9, 8, 10, 0x7a5b43);
      vol.box(10, 5, 7, 13, 7, 10, 0xa67c37, MAT_METAL);
      vol.box(15, 8, 8, 16, 9, 9, 0xffb84d, MAT_EMISSIVE);
      break;
    }

    case 'flower_field_windmill': {
      vol = new MicroVoxelVolume(24, 30, 24);
      offX = -12 * vs;
      offZ = -12 * vs;
      vol.box(1, 0, 1, 22, 2, 22, (x, y, z) => {
        const dCenter = Math.hypot(x - 11.5, z - 11.5);
        if (dCenter <= 7.2 || y === 0) {
          return mossyStoneFn(x, y, z);
        }
        const m = (x * 5 + z * 9) % 11;
        if (m === 0) return 0xc89d32;
        if (m === 3) return 0x7e68a8;
        return ((x + z) & 1) ? 0x547338 : 0x627e40;
      });
      vol.cylinder(12, 12, 2, 10, 5.2, 4.6, stoneFn);
      vol.box(5, 10, 5, 18, 11, 18, 0x6e492d);
      vol.box(5, 11, 5, 18, 12, 5, 0x422b1b);
      vol.box(5, 11, 18, 18, 12, 18, 0x422b1b);
      vol.box(5, 11, 5, 5, 12, 18, 0x422b1b);
      vol.box(18, 11, 5, 18, 12, 18, 0x422b1b);
      vol.cylinder(12, 12, 11, 21, 4.2, 3.4, (x, y, z) => (((x + y + z) & 1) ? 0xe7dcc6 : 0xd9cbb0));
      vol.cone(12, 12, 21, 26, 4.4, 0.6, 0x2b3644);
      vol.box(11, 15, 15, 12, 17, 16, 0xffb84d, MAT_EMISSIVE);
      vol.box(11, 20, 15, 12, 21, 19, 0x3b2618);
      vol.line(4, 13, 18, 19, 28, 18, 0.6, 0x4a301c);
      vol.line(4, 28, 18, 19, 13, 18, 0.6, 0x4a301c);
      vol.line(5, 15, 19, 10, 20, 19, 1.2, 0xf2ead9);
      vol.line(14, 22, 19, 18, 26, 19, 1.2, 0xf2ead9);
      vol.line(5, 26, 19, 10, 22, 19, 1.2, 0xe8dec8);
      vol.line(14, 19, 19, 18, 15, 19, 1.2, 0xe8dec8);
      break;
    }

    case 'ambushed_caravan_wreck':
    default: {
      vol = new MicroVoxelVolume(20, 14, 18);
      offX = -10 * vs;
      offZ = -9 * vs;
      vol.box(2, 0, 2, 17, 2, 15, (x, _y, z) => (((x + z) & 1) ? 0x5c723c : 0x786f62));
      for (let x = 4; x <= 14; x++) {
        const tiltY = 3 + Math.floor((x - 4) * 0.2);
        vol.box(x, tiltY, 5, x, tiltY + 1, 11, 0x6e492d);
        if ((x - 4) % 4 === 0) {
          vol.box(x, tiltY + 2, 5, x, tiltY + 5, 5, 0xd9cbb0);
          vol.box(x, tiltY + 2, 11, x, tiltY + 5, 11, 0xd9cbb0);
          vol.box(x, tiltY + 5, 6, x, tiltY + 6, 10, 0xe7dcc6);
        }
      }
      vol.cylinder(13, 4, 3, 7, 1.8, 1.8, 0x3b2618);
      vol.cylinder(13, 12, 3, 7, 1.8, 1.8, 0x3b2618);
      vol.cylinder(5, 13, 2, 3, 1.8, 1.8, 0x3b2618);
      vol.box(15, 2, 7, 17, 4, 9, 0x825d3e);
      vol.box(16, 4, 8, 16, 5, 8, 0xff5917, MAT_EMISSIVE);
      break;
    }
  }

  const built = buildGreedyVoxelGeometry(vol, vs, { x: offX, y: offY, z: offZ });
  const record = {
    solidGeometry: built.geometry,
    emissiveGeometry: built.emissiveGeometry || null,
    stats: built.stats,
  };
  _cachedRoadsideArchetypeGeoms.set(archetypeId, record);
  return record;
}

function buildPoiSlopeFoundationPlinthGeometry(poi) {
  const buf = new HorizonQuadBuffer(32);
  const arch = _ARCHETYPE_BY_ID.get(poi.archetype) || ROADSIDE_POI_ARCHETYPES[0];
  const hx = arch.plinthHalfX || 2.1;
  const hz = arch.plinthHalfZ || 2.1;
  const dropM = clamp(poi.plinthDropM || 1.65, 1.30, 4.20);

  const pushBox = (x0, y0, z0, x1, y1, z1, topHex, sideHex, aoBot, aoTop) => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dz = z1 - z0;
    buf.pushQuad(x0, y1, z0, x0, y1, z1, x1, y1, z1, x1, y1, z0, 0, 1, 0, topHex, FACE_BOUNCE.PY, aoTop, aoTop, aoTop, aoTop, dz, dx, 0.0, ROLE_ROCK_STONE);
    buf.pushQuad(x0, y0, z0, x1, y0, z0, x1, y0, z1, x0, y0, z1, 0, -1, 0, sideHex, FACE_BOUNCE.NY, aoBot, aoBot, aoBot, aoBot, dx, dz, 0.0, ROLE_ROCK_STONE);
    buf.pushQuad(x0, y0, z0, x0, y0, z1, x0, y1, z1, x0, y1, z0, -1, 0, 0, sideHex, FACE_BOUNCE.NX, aoBot, aoBot, aoTop, aoTop, dz, dy, 0.0, ROLE_ROCK_STONE);
    buf.pushQuad(x1, y0, z0, x1, y1, z0, x1, y1, z1, x1, y0, z1, 1, 0, 0, sideHex, FACE_BOUNCE.PX, aoBot, aoTop, aoTop, aoBot, dy, dz, 0.0, ROLE_ROCK_STONE);
    buf.pushQuad(x0, y0, z0, x0, y1, z0, x1, y1, z0, x1, y0, z0, 0, 0, -1, sideHex, FACE_BOUNCE.NZ, aoBot, aoTop, aoTop, aoBot, dy, dx, 0.0, ROLE_ROCK_STONE);
    buf.pushQuad(x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1, 0, 0, 1, sideHex, FACE_BOUNCE.PZ, aoBot, aoBot, aoTop, aoTop, dx, dy, 0.0, ROLE_ROCK_STONE);
  };

  if (poi.archetype === 'riverside_bridge_and_dock') {
    for (const px of [-3.2, -1.28, 0.96, 2.88]) {
      for (const pz of [-0.96, 0.64]) {
        pushBox(px - 0.19, -dropM, pz - 0.19, px + 0.19, -0.48, pz + 0.19, 0x4a301c, 0x3b2618, 0.58, 0.86);
      }
    }
    pushBox(-3.65, -dropM, -1.15, -2.55, 0.12, 0.95, 0x7b7368, 0x676056, 0.62, 0.92);
    return buf.toBufferGeometry(8.0);
  }

  const ux = hx + 0.14;
  const uz = hz + 0.14;
  pushBox(-ux, -0.64, -uz, ux, -0.03, uz, 0x867e72, 0x756d62, 0.74, 0.96);

  const mx = hx + 0.30;
  const mz = hz + 0.30;
  const midBot = -Math.min(dropM, 1.18);
  pushBox(-mx, midBot, -mz, mx, -0.62, mz, 0x7a7367, 0x686257, 0.66, 0.88);

  if (dropM > 1.16) {
    const lx = hx + 0.44;
    const lz = hz + 0.44;
    pushBox(-lx, -dropM, -lz, lx, -1.14, lz, 0x6b6759, 0x59584a, 0.56, 0.78);
  }

  if ((poi.slopeDeltaM || 0) > 0.28) {
    const stepW = Math.min(1.05, hx * 0.55);
    pushBox(-stepW, -0.96, uz - 0.05, stepW, -0.34, uz + 0.46, 0x8a8275, 0x726a5f, 0.68, 0.94);
    if ((poi.slopeDeltaM || 0) > 0.62) {
      pushBox(-stepW * 0.92, -Math.min(dropM, 1.55), uz + 0.36, stepW * 0.92, -0.66, uz + 0.84, 0x7d7569, 0x655f55, 0.60, 0.88);
    }
  }

  return buf.toBufferGeometry(9.0);
}

export class ProceduralRoadsideDirector3D {
  constructor(options = {}) {
    this.scene = options.scene || null;
    this.macroWorld = options.macroWorld || options.macroGraph || null;
    this.macroGraph = this.macroWorld;
    this.seed = String(options.seed || this.macroWorld?.seed || 'CINDER-7042-GORGE');
    this.rng = new SeededRNG(`${this.seed}::procedural_roadside_v3`);
    this.masterLocations = options.masterLocations || [];
    this.wonders = options.wonders || [];

    this.materials = {
      pbrMaterial: options.materials?.pbrMaterial || createVoxelPBRMaterial(),
      emissiveMaterial: options.materials?.emissiveMaterial || createVoxelEmissiveMaterial(),
    };

    this.loadRadius = Number(options.loadRadius ?? 175.0);
    this.unloadRadius = Number(options.unloadRadius ?? 240.0);
    this.maxBuildsPerFrame = Math.max(1, Number(options.maxBuildsPerFrame ?? 2));

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'ProceduralRoadsideAndWildernessPOIs';
    if (this.scene && typeof this.scene.add === 'function') {
      this.scene.add(this.rootGroup);
    }

    this._seasonState = {
      seasonId: 'autumn',
      snowAccumulation: 0.0,
      wetness: 0.0,
    };

    this.pois = [];
    this.poiMap = new Map();
    this.loadedPois = new Map();
    this.interSettlementRoadSamples = [];
    this.interSettlementRoadSegments = [];

    this._generateSeedDrivenPois();
  }

  setSeasonAndWeatherVisuals({ seasonId = 'autumn', snowAccumulation = 0, wetness = 0 } = {}) {
    this._seasonState.seasonId = normalizeSeasonId(seasonId);
    this._seasonState.snowAccumulation = clamp(Number(snowAccumulation) || 0, 0, 1);
    this._seasonState.wetness = clamp(Number(wetness) || 0, 0, 1);
    return { ...this._seasonState };
  }

  _buildExtendedContinentRoadNetwork() {
    const segments = [];
    const samples = [];
    const coreRoads = this.macroWorld?.roadSegments || [];

    for (const seg of coreRoads) {
      const rt = String(seg.roadTier || seg.tier || '').toLowerCase();
      const rawStyle = String(seg.style || 'cobble').toLowerCase();
      const tier =
        rt === ROAD_TIERS.IMPERIAL_HIGHWAY || rawStyle === 'cobble' ? 1 :
        rt === ROAD_TIERS.WAGON_ROAD || rawStyle === 'ancient_flagstone' ? 2 :
        rt === ROAD_TIERS.COUNTRY_LANE ? 3 :
        rt === ROAD_TIERS.WILD_FOOTPATH ? 4 : 3;
      segments.push({
        roadId: seg.roadId || 'core_road',
        style: seg.style || 'cobble',
        tier,
        ax: seg.ax,
        az: seg.az,
        bx: seg.bx,
        bz: seg.bz,
        width: (seg.halfWidth || 2.5) * 2,
      });
    }

    const locs = coreRoads.length >= 256
      ? []
      : (this.masterLocations.length > 0 ? this.masterLocations : (this.macroWorld?.anchors || []));
    const connectedPairs = new Set();
    for (let i = 0; i < locs.length; i++) {
      const a = locs[i];
      const neighbors = [];
      for (let j = 0; j < locs.length; j++) {
        if (i === j) continue;
        const b = locs[j];
        neighbors.push({ loc: b, dist: Math.hypot(b.x - a.x, b.z - a.z) });
      }
      neighbors.sort((u, v) => u.dist - v.dist);
      const links = Math.min(2, neighbors.length);
      for (let k = 0; k < links; k++) {
        const b = neighbors[k].loc;
        const pairKey = a.id < b.id ? `${a.id}::${b.id}` : `${b.id}::${a.id}`;
        if (connectedPairs.has(pairKey)) continue;
        connectedPairs.add(pairKey);

        const dist = neighbors[k].dist;
        const aType = String(a.settlementType || a.category || '').toLowerCase();
        const bType = String(b.settlementType || b.category || '').toLowerCase();
        const isMajor =
          aType.includes('city') || bType.includes('city') ||
          aType.includes('citadel') || bType.includes('citadel') ||
          (a.footprintRadius || a.radius || 40) >= 65;
        const isTownLink =
          aType.includes('town') || bType.includes('town') || dist > 260.0;

        const tier = isMajor ? 2 : isTownLink ? 3 : 4;
        const roadStyle = tier === 2 ? 'wagon_road' : tier === 3 ? 'horse_track' : 'wild_footpath';
        const roadWidth = tier === 2 ? 4.4 : tier === 3 ? 3.2 : 2.1;

        const steps = Math.max(5, Math.ceil(dist / 24.0));
        const perpX = -(b.z - a.z) / Math.max(1, dist);
        const perpZ = (b.x - a.x) / Math.max(1, dist);
        const curveAmp1 = this.rng.range(-24.0, 24.0);
        const curveAmp2 = this.rng.range(-11.0, 11.0);

        let prevX = a.x;
        let prevZ = a.z;
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          const bend = Math.sin(t * Math.PI) * curveAmp1 + Math.sin(t * Math.PI * 2.0) * curveAmp2;
          const nx = lerp(a.x, b.x, t) + perpX * bend;
          const nz = lerp(a.z, b.z, t) + perpZ * bend;
          segments.push({
            roadId: `trail_${pairKey}`,
            style: roadStyle,
            tier,
            ax: prevX,
            az: prevZ,
            bx: nx,
            bz: nz,
            width: roadWidth,
          });
          prevX = nx;
          prevZ = nz;
        }
      }
    }

    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      const dx = seg.bx - seg.ax;
      const dz = seg.bz - seg.az;
      const len = Math.hypot(dx, dz);
      if (len < 0.5) continue;
      const count = Math.max(1, Math.ceil(len / 9.0));
      const yaw = Math.atan2(dx, dz);
      for (let s = 0; s < count; s++) {
        const t = (s + 0.5) / count;
        samples.push({
          roadId: seg.roadId,
          style: seg.style,
          tier: seg.tier || 3,
          x: seg.ax + dx * t,
          z: seg.az + dz * t,
          yaw,
        });
      }
    }

    this.interSettlementRoadSegments = segments;
    this.interSettlementRoadSamples = samples;
  }

  _isTooCloseToAnyRoadCenterline(wx, wz, footprintRadius = 4.2) {
    const coreRoads = this.macroGraph?.roadSegments || [];
    const coreClearance = Math.max(2.35, footprintRadius * 0.68);
    for (let i = 0; i < coreRoads.length; i++) {
      const seg = coreRoads[i];
      const minD = (seg.halfWidth || 2.4) + coreClearance;
      if (wx < Math.min(seg.ax, seg.bx) - minD || wx > Math.max(seg.ax, seg.bx) + minD) continue;
      if (wz < Math.min(seg.az, seg.bz) - minD || wz > Math.max(seg.az, seg.bz) + minD) continue;
      if (distSqToSegment2D(wx, wz, seg.ax, seg.az, seg.bx, seg.bz) < minD * minD) {
        return true;
      }
    }

    const extSegs = this.interSettlementRoadSegments || [];
    const trailClearance = Math.max(1.85, footprintRadius * 0.56);
    for (let i = 0; i < extSegs.length; i++) {
      const seg = extSegs[i];
      const minD = (seg.width || 3.6) * 0.5 + trailClearance;
      if (wx < Math.min(seg.ax, seg.bx) - minD || wx > Math.max(seg.ax, seg.bx) + minD) continue;
      if (wz < Math.min(seg.az, seg.bz) - minD || wz > Math.max(seg.az, seg.bz) + minD) continue;
      if (distSqToSegment2D(wx, wz, seg.ax, seg.az, seg.bx, seg.bz) < minD * minD) {
        return true;
      }
    }
    return false;
  }

  _isValidPoiCoordinate(wx, wz, minPoiSpacing = 32.0, allowWaterEdge = false, footprintRadius = 4.2) {
    if (Math.hypot(wx, wz) < 38.0) return false;
    if (Math.abs(wx) > 820 || Math.abs(wz) > 820) return false;

    const homePad = Math.max(2.5, footprintRadius + 2.0);
    if (
      wx >= HOMESTEAD_EXCL_MIN_X - homePad &&
      wx <= HOMESTEAD_EXCL_MAX_X + homePad &&
      wz >= HOMESTEAD_EXCL_MIN_Z - homePad &&
      wz <= HOMESTEAD_EXCL_MAX_Z + homePad
    ) {
      return false;
    }

    if (Math.hypot(wx - 108.0, wz - 189.5) < 14.0 + footprintRadius) return false;
    const pads = this.macroGraph?.levelingPads || [];
    for (let i = 0; i < pads.length; i++) {
      const p = pads[i];
      const exclR = (p.kind === 'homestead_box' ? Math.max(p.halfX, p.halfZ) : p.flatR) + p.blendM + footprintRadius + 2.0;
      if (Math.hypot(wx - p.x, wz - p.z) < exclR) return false;
    }

    const locs = this.masterLocations.length > 0 ? this.masterLocations : (this.macroGraph?.anchors || []);
    for (let i = 0; i < locs.length; i++) {
      const loc = locs[i];
      const excl = Math.max(30.0, (loc.footprintRadius || loc.radius || 42) * 0.72);
      if (Math.hypot(wx - loc.x, wz - loc.z) < excl) return false;
    }

    for (let i = 0; i < this.wonders.length; i++) {
      const w = this.wonders[i];
      const wxW = w.worldPos?.x ?? w.x ?? 0;
      const wzW = w.worldPos?.z ?? w.z ?? 0;
      if (Math.hypot(wx - wxW, wz - wzW) < 21.0) return false;
    }

    for (let i = 0; i < this.pois.length; i++) {
      const p = this.pois[i];
      if (Math.hypot(wx - p.x, wz - p.z) < minPoiSpacing) return false;
    }

    if (this.macroGraph.isBlockedByWall?.(wx, wz)) return false;
    if (this._isTooCloseToAnyRoadCenterline(wx, wz, footprintRadius)) return false;

    const s = this.macroWorld.sampleMacro(wx, wz);
    const d0 = typeof this.macroWorld.getMacroLandformDetailAt === 'function'
      ? this.macroWorld.getMacroLandformDetailAt(wx, wz)
      : null;
    if (s.isWaterfall || s.isLava || s.isOcean || s.isLake || d0?.isOcean || d0?.isLake || d0?.isLava || s.bridgeY !== null) {
      return false;
    }
    if (s.macroZone === MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST && s.height < SEA_LEVEL_Y + 1.25) return false;
    if (!allowWaterEdge) {
      if (s.isWater || d0?.isRiver || s.riverFactor > 0.36 || s.height < s.waterY + 0.55) return false;
      if (s.roadFactor > 0.22 || s.cliffiness > 0.48) return false;
    } else {
      if (s.isWater || s.height < s.waterY + 0.25 || s.roadFactor > 0.26 || s.cliffiness > 0.72) return false;
    }

    const rProbe = Math.max(2.4, footprintRadius * 0.85);
    let minFootY = s.height;
    let maxFootY = s.height;
    for (let k = 0; k < 8; k++) {
      const ang = k * (Math.PI * 0.25);
      const px = wx + Math.cos(ang) * rProbe;
      const pz = wz + Math.sin(ang) * rProbe;
      const ps = this.macroGraph.sampleMacro(px, pz);
      const pd = typeof this.macroWorld.getMacroLandformDetailAt === 'function'
        ? this.macroWorld.getMacroLandformDetailAt(px, pz)
        : null;
      if (ps.isWaterfall || ps.isOcean || ps.isLake || ps.isLava || pd?.isOcean || pd?.isLake || pd?.isLava || ps.bridgeY !== null) {
        return false;
      }
      if (!allowWaterEdge) {
        if (ps.isWater || pd?.isRiver || ps.riverFactor > 0.44 || ps.height < ps.waterY + 0.42) return false;
        if (ps.roadFactor > 0.36 || ps.cliffiness > 0.58) return false;
      }
      if (ps.height < minFootY) minFootY = ps.height;
      if (ps.height > maxFootY) maxFootY = ps.height;
    }

    const maxAllowedRelief = allowWaterEdge ? 2.45 : 1.35;
    if (maxFootY - minFootY > maxAllowedRelief) return false;

    return true;
  }

  _samplePoiFootprintProfile(px, pz, yaw, arch) {
    const hx = (arch.plinthHalfX || 2.1) + 0.28;
    const hz = (arch.plinthHalfZ || 2.1) + 0.28;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);

    const centerS = this.macroGraph.sampleMacro(px, pz);
    let minY = centerS.height;
    let maxY = centerS.height;
    let frontMidY = centerS.height;

    for (let iz = -1; iz <= 1; iz++) {
      for (let ix = -1; ix <= 1; ix++) {
        const lx = ix * hx;
        const lz = iz * hz;
        const sx = px + lx * cosY + lz * sinY;
        const sz = pz - lx * sinY + lz * cosY;
        const s = this.macroGraph.sampleMacro(sx, sz);
        if (s.height < minY) minY = s.height;
        if (s.height > maxY) maxY = s.height;
        if (ix === 0 && iz === 1) frontMidY = s.height;
      }
    }

    return {
      centerS,
      minY,
      maxY,
      frontMidY,
      slopeDeltaM: maxY - minY,
    };
  }

  _generateSeedDrivenPois() {
    this._buildExtendedContinentRoadNetwork();
    this.pois = [];
    this.poiMap.clear();

    const targetCount = this.rng.int(58, 66);
    const roadArchetypes = ROADSIDE_POI_ARCHETYPES.filter(
      (a) => a.placementMode === 'road' || a.placementMode === 'road_or_wild'
    );
    const wildArchetypes = ROADSIDE_POI_ARCHETYPES.filter(
      (a) => a.placementMode === 'wild' || a.placementMode === 'road_or_wild'
    );
    const riverArchetype = ROADSIDE_POI_ARCHETYPES.find((a) => a.id === 'riverside_bridge_and_dock');
    const flowerWindmillArch = ROADSIDE_POI_ARCHETYPES.find((a) => a.id === 'flower_field_windmill');

    const addPoiRecord = (arch, rawWx, rawWz, yaw, roadId = null) => {
      const px = Math.round(rawWx * 4) * 0.25;
      const pz = Math.round(rawWz * 4) * 0.25;
      const prof = this._samplePoiFootprintProfile(px, pz, yaw, arch);
      const s = prof.centerS;

      const baseY = arch.id === 'riverside_bridge_and_dock'
        ? Math.max(s.waterY - 0.05, Math.min(prof.maxY, s.waterY + 0.50))
        : Math.max((Math.floor(prof.maxY * 4) + 1) * 0.25, prof.maxY + 0.04);

      const plinthDropM = clamp((baseY - prof.minY) + 1.15, 1.35, 4.10);

      const idx = this.pois.length + 1;
      const poi = {
        id: `proc_poi_${String(idx).padStart(2, '0')}_${arch.id}`,
        index: idx,
        archetype: arch.id,
        name: arch.nameZh,
        nameZh: arch.nameZh,
        nameEn: arch.nameEn,
        category: arch.category,
        icon: arch.icon,
        lore: arch.loreZh,
        roadId,
        biome: s.biome,
        x: px,
        y: baseY,
        z: pz,
        yaw,
        footprintRadius: arch.footprintRadius,
        plinthDropM,
        slopeDeltaM: Math.max(prof.slopeDeltaM, baseY - prof.frontMidY),
        deckOffset: arch.deckOffset,
      };
      this.pois.push(poi);
      this.poiMap.set(poi.id, poi);
    };

    const shuffledRivers = this.rng.shuffle(this.macroGraph?.riverSegments || []);
    for (let i = 0; i < shuffledRivers.length && this.pois.length < 6; i++) {
      const seg = shuffledRivers[i];
      const t = this.rng.range(0.2, 0.8);
      const cx = lerp(seg.ax, seg.bx, t);
      const cz = lerp(seg.az, seg.bz, t);
      const len = Math.max(0.01, Math.hypot(seg.vx, seg.vz));
      const nx = -seg.vz / len;
      const nz = seg.vx / len;
      const side = this.rng.chance(0.5) ? 1 : -1;
      const bankX = cx + nx * side * (seg.halfWidth + 1.4);
      const bankZ = cz + nz * side * (seg.halfWidth + 1.4);
      const qx = Math.round(bankX * 4) * 0.25;
      const qz = Math.round(bankZ * 4) * 0.25;
      if (this._isValidPoiCoordinate(qx, qz, 42.0, true, riverArchetype.footprintRadius)) {
        addPoiRecord(riverArchetype, qx, qz, Math.atan2(-nx * side, -nz * side), 'river_bank');
      }
    }

    const nearRoadSamples = this.rng.shuffle(
      this.interSettlementRoadSamples.filter((s) => {
        const d = Math.hypot(s.x, s.z);
        return d >= 40.0 && d <= 155.0;
      })
    );
    const farRoadSamples = this.rng.shuffle(
      this.interSettlementRoadSamples.filter((s) => Math.hypot(s.x, s.z) > 155.0)
    );
    const orderedRoadSamples = [...nearRoadSamples, ...farRoadSamples];
    const shuffledRoadArchs = this.rng.shuffle(roadArchetypes);
    let roadPlaced = 0;

    for (let i = 0; i < orderedRoadSamples.length && this.pois.length < Math.floor(targetCount * 0.72); i++) {
      const rs = orderedRoadSamples[i];
      let arch = shuffledRoadArchs[roadPlaced % shuffledRoadArchs.length];
      if (
        flowerWindmillArch &&
        roadPlaced % 9 === 4 &&
        typeof this.macroGraph?.sampleKingdomAndBiomeAt === 'function'
      ) {
        const kb = this.macroGraph.sampleKingdomAndBiomeAt(rs.x, rs.z);
        if (kb.soilFertility >= 0.52) arch = flowerWindmillArch;
      }

      const side = this.rng.chance(0.5) ? 1 : -1;
      const minOffset = arch.footprintRadius * 0.72 + 3.4;
      const latDist = (minOffset + this.rng.range(0.5, 2.8)) * side;
      const px = Math.round((rs.x + Math.cos(rs.yaw) * latDist) * 4) * 0.25;
      const pz = Math.round((rs.z - Math.sin(rs.yaw) * latDist) * 4) * 0.25;

      const spacing = Math.hypot(px, pz) < 155.0 ? 27.0 : 32.0;
      if (!this._isValidPoiCoordinate(px, pz, spacing, false, arch.footprintRadius)) continue;

      roadPlaced++;
      const faceRoadYaw = Math.atan2(rs.x - px, rs.z - pz);
      addPoiRecord(arch, px, pz, faceRoadYaw, rs.roadId);
    }

    const shuffledWildArchs = this.rng.shuffle(wildArchetypes);
    let wildPlaced = 0;
    let attempts = 0;
    while (this.pois.length < targetCount && attempts < 1800) {
      attempts++;
      const arch = shuffledWildArchs[wildPlaced % shuffledWildArchs.length];
      const nearRing = this.pois.length < targetCount - 12 && attempts < 260;
      const wx = Math.round((nearRing ? this.rng.range(-180, 180) : this.rng.range(-455, 455)) * 4) * 0.25;
      const wz = Math.round((nearRing ? this.rng.range(-180, 180) : this.rng.range(-455, 455)) * 4) * 0.25;
      const adaptiveSpacing = attempts > 900 ? 26.5 : 32.0;
      if (!this._isValidPoiCoordinate(wx, wz, adaptiveSpacing, false, arch.footprintRadius)) continue;

      wildPlaced++;
      addPoiRecord(arch, wx, wz, this.rng.range(0, Math.PI * 2), 'wilderness');
    }
  }

  _materializePoiNow(poi) {
    if (!poi || this.loadedPois.has(poi.id)) {
      return this.loadedPois.get(poi?.id) || null;
    }

    const built = getOrBuildRoadsideArchetypeGeometry(poi.archetype);
    const group = new THREE.Group();
    group.name = `ProceduralPOI_${poi.id}`;
    group.position.set(poi.x, poi.y, poi.z);
    group.rotation.y = poi.yaw;
    group.userData.isProceduralRoadsidePoi = true;
    group.userData.poiId = poi.id;
    group.userData.poi = poi;

    const solidMesh = new THREE.Mesh(built.solidGeometry, this.materials.pbrMaterial);
    solidMesh.name = 'voxel_solid';
    solidMesh.castShadow = true;
    solidMesh.receiveShadow = true;
    solidMesh.userData.sharedCachedGeometry = true;
    solidMesh.userData.poiId = poi.id;
    group.add(solidMesh);

    const plinthGeometry = buildPoiSlopeFoundationPlinthGeometry(poi);
    const plinthMesh = new THREE.Mesh(plinthGeometry, this.materials.pbrMaterial);
    plinthMesh.name = 'poi_masonry_plinth';
    plinthMesh.castShadow = true;
    plinthMesh.receiveShadow = true;
    plinthMesh.userData.poiId = poi.id;
    group.add(plinthMesh);

    if (built.emissiveGeometry) {
      const emMesh = new THREE.Mesh(built.emissiveGeometry, this.materials.emissiveMaterial);
      emMesh.name = 'voxel_emissive';
      emMesh.userData.sharedCachedGeometry = true;
      group.add(emMesh);
    }

    this.rootGroup.add(group);
    const rec = { id: poi.id, poi, group, plinthGeometry };
    this.loadedPois.set(poi.id, rec);
    return rec;
  }

  _unloadPoiNow(poiId) {
    const rec = this.loadedPois.get(poiId);
    if (!rec) return false;
    if (rec.plinthGeometry) {
      rec.plinthGeometry.dispose();
    }
    this.rootGroup.remove(rec.group);
    this.loadedPois.delete(poiId);
    return true;
  }

  primeAround(focusX, focusZ, radiusM = this.loadRadius) {
    const unloadSq = Math.max(this.unloadRadius, radiusM + 35) ** 2;
    for (const [id, rec] of this.loadedPois.entries()) {
      const dx = rec.poi.x - focusX;
      const dz = rec.poi.z - focusZ;
      if (dx * dx + dz * dz > unloadSq) {
        this._unloadPoiNow(id);
      }
    }

    const loadSq = radiusM * radiusM;
    let builtCount = 0;
    for (let i = 0; i < this.pois.length; i++) {
      const p = this.pois[i];
      if (this.loadedPois.has(p.id)) continue;
      const dx = p.x - focusX;
      const dz = p.z - focusZ;
      if (dx * dx + dz * dz <= loadSq) {
        this._materializePoiNow(p);
        builtCount++;
      }
    }
    return builtCount;
  }

  update(focusX, focusZ) {
    let changed = false;
    const unloadSq = this.unloadRadius * this.unloadRadius;
    for (const [id, rec] of this.loadedPois.entries()) {
      const dx = rec.poi.x - focusX;
      const dz = rec.poi.z - focusZ;
      if (dx * dx + dz * dz > unloadSq) {
        this._unloadPoiNow(id);
        changed = true;
      }
    }

    const loadSq = this.loadRadius * this.loadRadius;
    const candidates = [];
    for (let i = 0; i < this.pois.length; i++) {
      const p = this.pois[i];
      if (this.loadedPois.has(p.id)) continue;
      const dx = p.x - focusX;
      const dz = p.z - focusZ;
      const dSq = dx * dx + dz * dz;
      if (dSq <= loadSq) {
        candidates.push({ poi: p, dSq });
      }
    }

    if (candidates.length > 0) {
      candidates.sort((a, b) => a.dSq - b.dSq);
      const count = Math.min(this.maxBuildsPerFrame, candidates.length);
      for (let i = 0; i < count; i++) {
        this._materializePoiNow(candidates[i].poi);
        changed = true;
      }
    }
    return changed;
  }

  queryWalkableFloorY(wx, wz, refY = null) {
    let bestY = null;
    let bestDelta = Infinity;
    const hasRef = typeof refY === 'number' && Number.isFinite(refY);

    for (let i = 0; i < this.pois.length; i++) {
      const p = this.pois[i];
      if (!p.deckOffset) continue;
      const dx = wx - p.x;
      const dz = wz - p.z;
      if (Math.abs(dx) > p.footprintRadius || Math.abs(dz) > p.footprintRadius) continue;

      const cosY = Math.cos(-p.yaw);
      const sinY = Math.sin(-p.yaw);
      const lx = dx * cosY - dz * sinY;
      const lz = dx * sinY + dz * cosY;
      const d = p.deckOffset;
      if (lx >= d.minX && lx <= d.maxX && lz >= d.minZ && lz <= d.maxZ) {
        const deckY = p.y + d.dy;
        if (!hasRef) {
          if (bestY === null || deckY > bestY) bestY = deckY;
        } else {
          const diff = Math.abs(deckY - refY);
          if (diff < bestDelta) {
            bestDelta = diff;
            bestY = deckY;
          }
        }
      }
    }
    return bestY;
  }

  getPoisNear(centerX, centerZ, radiusM = 160) {
    const rSq = radiusM * radiusM;
    const out = [];
    for (let i = 0; i < this.pois.length; i++) {
      const p = this.pois[i];
      const dx = p.x - centerX;
      const dz = p.z - centerZ;
      const dSq = dx * dx + dz * dz;
      if (dSq <= rSq) {
        out.push({
          id: p.id,
          archetype: p.archetype,
          name: p.nameZh,
          nameZh: p.nameZh,
          nameEn: p.nameEn,
          category: p.category,
          icon: p.icon,
          x: p.x,
          y: p.y,
          z: p.z,
          yaw: p.yaw,
          roadId: p.roadId,
          dx,
          dz,
          distance: Math.sqrt(dSq),
          loaded: this.loadedPois.has(p.id),
        });
      }
    }
    out.sort((a, b) => a.distance - b.distance);
    return out;
  }

  getRoadRadarFeaturesNear(centerX, centerZ, radiusM = 160) {
    const rSq = radiusM * radiusM;
    const padR = radiusM + 22.0;
    const padRSq = padR * padR;

    const roadPoints = [];
    for (let i = 0; i < this.interSettlementRoadSamples.length; i++) {
      const pt = this.interSettlementRoadSamples[i];
      const dx = pt.x - centerX;
      const dz = pt.z - centerZ;
      const dSq = dx * dx + dz * dz;
      if (dSq <= rSq) {
        roadPoints.push({
          roadId: pt.roadId,
          style: pt.style,
          tier: pt.tier,
          x: pt.x,
          z: pt.z,
          dx,
          dz,
          distance: Math.sqrt(dSq),
        });
      }
    }

    const roadSegments = [];
    for (let i = 0; i < this.interSettlementRoadSegments.length; i++) {
      const seg = this.interSettlementRoadSegments[i];
      const mx = (seg.ax + seg.bx) * 0.5 - centerX;
      const mz = (seg.az + seg.bz) * 0.5 - centerZ;
      if (mx * mx + mz * mz <= padRSq) {
        roadSegments.push(seg);
      }
    }

    return { roadPoints, roadSegments };
  }

  dispose() {
    for (const id of Array.from(this.loadedPois.keys())) {
      this._unloadPoiNow(id);
    }
    if (this.rootGroup.parent) {
      this.rootGroup.parent.remove(this.rootGroup);
    }
  }
}

export default {
  FarHorizonTerrainSkirt3D,
  DistantHorizonsVoxelLOD3D,
  ContinuousHorizonAndRoadside3D,
  ProceduralRoadsideDirector3D,
  createHorizonTerrainPBRMaterial,
  ROADSIDE_POI_ARCHETYPES,
  DISTANT_HORIZONS_CELLS_PER_CHUNK,
  DISTANT_HORIZONS_DEFAULT_CONFIG,
  DISTANT_HORIZONS_QUALITY_PRESETS,
  DISTANT_HORIZONS_TREE_SPECIES,
  DISTANT_HORIZONS_ROAD_TIERS,
  DISTANT_HORIZONS_LANDFORM_ZONES,
  HORIZON_HALF_EXTENT_M,
  HORIZON_INNER_MID_M,
  HORIZON_OUTER_MID_M,
  HORIZON_NEAR_PAD_CHUNKS,
  HORIZON_REANCHOR_THRESHOLD_M,
  HORIZON_ANCHOR_SNAP_M,
};
