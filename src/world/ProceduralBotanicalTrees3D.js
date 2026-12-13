/**
 * src/world/ProceduralBotanicalTrees3D.js
 * 16-Species Polymorphic Botanical Tree & Forest-Floor Debris Sculpting Engine with 6-Dimensional Organic Randomness
 * for Chronicles of the Cinder Crown (《烬冠之门》).
 *
 * Six Organic Randomization Dimensions per Tree Instance:
 *   1. Height Multiplier (0.55x ~ 1.95x continuous distribution mixing saplings, mature trees & ancient elders;
 *      measured physical heights spanning ~2.5m orchard saplings up to ~21.8m alpine spruces & world-bough elders)
 *   2. Trunk Thickness, Taper & Root Flare (1-voxel slender saplings to 3~5-voxel gnarled oaks and 6~8-voxel
 *      colossal world-bough mother trees, plus radiating plank buttress roots & root burls)
 *   3. Trunk Curvature, Lean Angle & Asymmetric Branch Azimuths (3D Bezier S-curves, waterside/windward lean,
 *      non-uniform multi-fork limbs eliminating rigid lollipop symmetry)
 *   4. Species-Authentic Asymmetric Multi-Cluster Crown Geometry (14 distinct botanical crown architectures)
 *   5. Per-Tree HSL Hue/Lightness/Warm-Cool Micro-Shift + 3D Chiaroscuro Canopy Baking (sunlit crest highlights
 *      down to 0.38x deep interior & under-bough shadow pockets)
 *   6. Multi-Factor Ecological Stand Mixing (elevation, moisture, temperature, coastline, river proximity,
 *      cliffiness, settlement proximity, volcanic heat & abyssal/undead corruption)
 *
 * Dual Output Modes:
 *   A. stampProceduralTreeIntoVoxelGrid(grid, worldToGridFn, wx, wy, wz, options)
 *   B. buildProceduralTreeMesh3D(speciesId, seed, options) & getProceduralTreeLodProfile(speciesId, seed, options)
 *
 * Coordinate Contract: Right-handed Three.js (+Y Up, +X East, +Z South), default micro-voxel size = 0.25m.
 * Strict Hygiene: ZERO Unicode emojis and ZERO middle-dot characters anywhere.
 */

import * as THREE from 'three';

import {
  MicroVoxelVolume,
  buildVoxelMeshGroup,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  MAT_MATTE,
  MAT_EMISSIVE,
  DEFAULT_VOXEL_SIZE,
} from '../engine/VoxelMesherAndShaders.js';

import { PolymorphicEntityBase } from '../registry/PolymorphicBaseClasses.js';

export const TREE_VOXEL_SIZE = DEFAULT_VOXEL_SIZE; // 0.25m (4 micro-voxels per meter)
const ROOT_EMBED_VOXELS = 4; // -1.0m underground root anchor so sloped terrain never leaves floating trunks

const _RAW_BOTANICAL_TREE_SPECIES_IDS = {
  ANCIENT_GNARLED_OAK: 'ancient_gnarled_oak',
  TOWERING_ALPINE_SPRUCE: 'towering_alpine_spruce',
  SLENDER_SILVER_BIRCH: 'slender_silver_birch',
  WEEPING_RIVER_WILLOW: 'weeping_river_willow',
  WINDSWEPT_CLIFF_PINE: 'windswept_cliff_pine',
  CRIMSON_AUTUMN_MAPLE: 'crimson_autumn_maple',
  BLOSSOM_SAKURA_JACARANDA: 'blossom_sakura_jacaranda',
  CHARRED_VOLCANIC_DEADWOOD: 'charred_volcanic_deadwood',
  BLIGHTED_TWISTED_SWAMP: 'blighted_twisted_swamp',
  COASTAL_SALT_CYPRESS_PALM: 'coastal_salt_cypress_palm',
  PLATEAU_FLAT_ACACIA: 'plateau_flat_acacia',
  ORCHARD_FRUIT_BEARING: 'orchard_fruit_bearing',
  COLOSSAL_ELVEN_WORLD_BOUGH: 'colossal_elven_world_bough',
  SUBALPINE_LARCH: 'subalpine_larch',
  COASTAL_UMBRELLA_STONE_PINE: 'coastal_umbrella_stone_pine',
  ALPINE_BRISTLECONE_GNARLED: 'alpine_bristlecone_gnarled',
  ISEKAI_SPIRIT_SAKURA_TREE: 'isekai_spirit_sakura_tree',
  SUBTERRANEAN_COLOSSAL_AZURE_SHROOM: 'subterranean_colossal_azure_shroom',
  GOLDEN_COUNTRY_SUN_APPLE_TREE: 'golden_country_sun_apple_tree',
  LEYLINE_MANA_CRYSTAL_WILLOW: 'leyline_mana_crystal_willow',
  BAROMETZ_LAMB_POD_VINE_TRELLIS: 'barometz_lamb_pod_vine_trellis',
  MISTFEN_MANDRAKE_ROSETTE_PATCH: 'mistfen_mandrake_rosette_patch',
  BIOLUMINESCENT_CAVE_FERN_AND_MOSS: 'bioluminescent_cave_fern_and_moss',
  ALCHEMICAL_MOONLIGHT_HERB_BUSH: 'alchemical_moonlight_herb_bush',
  FROST_CRYSTAL_RIME_PINE: 'frost_crystal_rime_pine',
  VOLCANIC_CINDER_OBSIDIAN_THORN_TREE: 'volcanic_cinder_obsidian_thorn_tree',
};
Object.defineProperties(_RAW_BOTANICAL_TREE_SPECIES_IDS, {
  VOLCANIC_CHARRED_SNAG: { value: 'charred_volcanic_deadwood', enumerable: false },
  CORRUPTED_BLIGHT_WILLOW: { value: 'blighted_twisted_swamp', enumerable: false },
  WILD_HAWTHORN_BERRY_SHRUB: { value: 'wild_hawthorn_berry_shrub', enumerable: false },
  HAZELNUT_UNDERSTORY_SHRUB: { value: 'hazelnut_understory_shrub', enumerable: false },
  BRIAR_WILD_ROSE_THICKET: { value: 'briar_wild_rose_thicket', enumerable: false },
  WOODLAND_CAMELLIA_SHRUB: { value: 'woodland_camellia_shrub', enumerable: false },
  MOSSY_FALLEN_LOG: { value: 'mossy_fallen_log', enumerable: false },
  HOLLOW_TREE_STUMP: { value: 'hollow_tree_stump', enumerable: false },
  CREEPING_WALL_IVY: { value: 'creeping_wall_ivy', enumerable: false },
  WINDSWEPT_KRUMMHOLZ_PINE: { value: 'windswept_krummholz_pine', enumerable: false },
  CRIMSON_MADDER_DYE_SHRUB: { value: 'crimson_madder_dye_shrub', enumerable: false },
  WOAD_YELLOW_BLOSSOM_SHRUB: { value: 'woad_yellow_blossom_shrub', enumerable: false },
  WARM_MARIGOLD_MEADOW_CLUSTER: { value: 'warm_marigold_meadow_cluster', enumerable: false },
  ALPINE_PURPLE_LAVENDER_SHRUB: { value: 'alpine_purple_lavender_shrub', enumerable: false },
  WOODLAND_WILD_BLUEBERRY_SHRUB: { value: 'woodland_wild_blueberry_shrub', enumerable: false },
});
export const BOTANICAL_TREE_SPECIES_IDS = Object.freeze(_RAW_BOTANICAL_TREE_SPECIES_IDS);

export const V19_UNDERSTORY_COMPANION_SPECIES_IDS = Object.freeze({
  WILD_HAWTHORN_BERRY_SHRUB: 'wild_hawthorn_berry_shrub',
  HAZELNUT_UNDERSTORY_SHRUB: 'hazelnut_understory_shrub',
  BRIAR_WILD_ROSE_THICKET: 'briar_wild_rose_thicket',
  WOODLAND_CAMELLIA_SHRUB: 'woodland_camellia_shrub',
  MOSSY_FALLEN_LOG: 'mossy_fallen_log',
  HOLLOW_TREE_STUMP: 'hollow_tree_stump',
  CREEPING_WALL_IVY: 'creeping_wall_ivy',
  WINDSWEPT_KRUMMHOLZ_PINE: 'windswept_krummholz_pine',
});

export const V19_UNDERSTORY_COMPANION_SPECIES_LIST = Object.freeze(
  Object.values(V19_UNDERSTORY_COMPANION_SPECIES_IDS)
);

export const V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS = Object.freeze({
  CRIMSON_MADDER_DYE_SHRUB: 'crimson_madder_dye_shrub',
  WOAD_YELLOW_BLOSSOM_SHRUB: 'woad_yellow_blossom_shrub',
  WARM_MARIGOLD_MEADOW_CLUSTER: 'warm_marigold_meadow_cluster',
  ALPINE_PURPLE_LAVENDER_SHRUB: 'alpine_purple_lavender_shrub',
  WOODLAND_WILD_BLUEBERRY_SHRUB: 'woodland_wild_blueberry_shrub',
});

export const V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_LIST = Object.freeze(
  Object.values(V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS)
);

export const V19_SPECIALIZED_CIVIC_BUILDING_EXCLUSION_TYPES = Object.freeze([
  'royal_bastion_prison_dungeon',
  'grand_domed_auction_house',
  'silk_brocade_fashion_boutique',
  'master_luthier_instrument_conservatory',
  'grand_three_story_banquet_restaurant',
  'weapon_and_armory_guild_shop',
  'timber_stone_building_material_yard',
  'blooming_florist_and_herb_garden_shop',
  'companion_pet_and_feed_emporium',
  'artisan_furniture_carpentry_hall',
  'regional_coaching_post_and_stables',
  'rustic_village_barter_stall_and_well',
  'shipyard_repair_slipway_and_pier',
  'leased_premises_interior',
  'weatherproof_tiled_shopfront',
]);

export const FANTASY_ISEKAI_BOTANICAL_SPECIES_IDS = Object.freeze([
  BOTANICAL_TREE_SPECIES_IDS.ISEKAI_SPIRIT_SAKURA_TREE,
  BOTANICAL_TREE_SPECIES_IDS.SUBTERRANEAN_COLOSSAL_AZURE_SHROOM,
  BOTANICAL_TREE_SPECIES_IDS.GOLDEN_COUNTRY_SUN_APPLE_TREE,
  BOTANICAL_TREE_SPECIES_IDS.LEYLINE_MANA_CRYSTAL_WILLOW,
  BOTANICAL_TREE_SPECIES_IDS.BAROMETZ_LAMB_POD_VINE_TRELLIS,
  BOTANICAL_TREE_SPECIES_IDS.MISTFEN_MANDRAKE_ROSETTE_PATCH,
  BOTANICAL_TREE_SPECIES_IDS.BIOLUMINESCENT_CAVE_FERN_AND_MOSS,
  BOTANICAL_TREE_SPECIES_IDS.ALCHEMICAL_MOONLIGHT_HERB_BUSH,
  BOTANICAL_TREE_SPECIES_IDS.FROST_CRYSTAL_RIME_PINE,
  BOTANICAL_TREE_SPECIES_IDS.VOLCANIC_CINDER_OBSIDIAN_THORN_TREE,
]);

/* ============================================================================
 * Deterministic Spatial Hashing, Seeded PRNG & Botanical Color Chiaroscuro
 * ========================================================================== */

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hashBotanicalCoords(x, y, z, seed = 0) {
  let h = (
    Math.imul(x | 0, 73856093) ^
    Math.imul(y | 0, 19349663) ^
    Math.imul(z | 0, 83492791) ^
    Math.imul(seed | 0, 374761393)
  ) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function normalizeSeed32(seed, salt = 0x9e3779b9) {
  let s = 0;
  if (typeof seed === 'number' && Number.isFinite(seed)) {
    s = (Math.round(seed * 1000) ^ Math.imul(seed | 0, 0x85ebca6b)) >>> 0;
  } else if (typeof seed === 'string') {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    s = h;
  }
  s = (s ^ (salt >>> 0)) >>> 0;
  s = Math.imul(s ^ (s >>> 16), 0x7feb352d) >>> 0;
  s = Math.imul(s ^ (s >>> 15), 0x846ca68b) >>> 0;
  return ((s ^ (s >>> 16)) >>> 0) || 0x6d2b79f5;
}

function createSeededRng(seed, salt = 0x9e3779b9) {
  let state = normalizeSeed32(seed, salt);
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296.0;
  };
  return {
    seedInt: state,
    next,
    range(lo, hi) {
      return lo + (hi - lo) * next();
    },
    int(lo, hi) {
      return lo + Math.floor(next() * (hi - lo + 1));
    },
    bell(lo, hi) {
      const u = 0.5 * (next() + next());
      return lo + (hi - lo) * u;
    },
    pick(arr) {
      return arr[Math.floor(next() * arr.length) % arr.length];
    },
  };
}

function rgbHexToHsl(hex) {
  const r = ((hex >>> 16) & 0xff) / 255.0;
  const g = ((hex >>> 8) & 0xff) / 255.0;
  const b = (hex & 0xff) / 255.0;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = 0.5 * (max + min);

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2.0 - max - min) : d / (max + min);
    if (max === r) {
      h = (g - b) / d + (g < b ? 6.0 : 0.0);
    } else if (max === g) {
      h = (b - r) / d + 2.0;
    } else {
      h = (r - g) / d + 4.0;
    }
    h /= 6.0;
  }
  return { h, s, l };
}

function hue2rgb(p, q, t) {
  let tt = t;
  if (tt < 0.0) tt += 1.0;
  if (tt > 1.0) tt -= 1.0;
  if (tt < 1.0 / 6.0) return p + (q - p) * 6.0 * tt;
  if (tt < 0.5) return q;
  if (tt < 2.0 / 3.0) return p + (q - p) * (2.0 / 3.0 - tt) * 6.0;
  return p;
}

function hslToRgbHex(h, s, l) {
  const hh = ((h % 1.0) + 1.0) % 1.0;
  const ss = clamp(s, 0.0, 1.0);
  const ll = clamp(l, 0.0, 1.0);
  let r;
  let g;
  let b;
  if (ss <= 1e-5) {
    r = ll;
    g = ll;
    b = ll;
  } else {
    const q = ll < 0.5 ? ll * (1.0 + ss) : ll + ss - ll * ss;
    const p = 2.0 * ll - q;
    r = hue2rgb(p, q, hh + 1.0 / 3.0);
    g = hue2rgb(p, q, hh);
    b = hue2rgb(p, q, hh - 1.0 / 3.0);
  }
  const ri = clamp(Math.round(r * 255), 0, 255);
  const gi = clamp(Math.round(g * 255), 0, 255);
  const bi = clamp(Math.round(b * 255), 0, 255);
  return (ri << 16) | (gi << 8) | bi;
}

function lerpRgbHex(hexA, hexB, t) {
  const u = clamp(t, 0.0, 1.0);
  const ar = (hexA >>> 16) & 0xff;
  const ag = (hexA >>> 8) & 0xff;
  const ab = hexA & 0xff;
  const br = (hexB >>> 16) & 0xff;
  const bg = (hexB >>> 8) & 0xff;
  const bb = hexB & 0xff;
  const r = clamp(Math.round(ar + (br - ar) * u), 0, 255);
  const g = clamp(Math.round(ag + (bg - ag) * u), 0, 255);
  const b = clamp(Math.round(ab + (bb - ab) * u), 0, 255);
  return (r << 16) | (g << 8) | b;
}

/**
 * Enforces a classical landscape oil-painting botanical gamut across all 16 tree species:
 * strictly forbids jarring royal-blue, fluorescent-purple, or neon-cyan foliage crowns while
 * preserving natural olive/emerald/sage greens, ochre/amber/terracotta autumns, soft pale
 * sakura/pear blossoms, and somber low-saturation deadwood ash tones.
 */
export function enforceHarmoniousBotanicalHex(hex, role = 'foliage') {
  if (typeof hex !== 'number' || !Number.isFinite(hex)) return 0x4d742c;
  if (role === 'bark') return hex & 0xffffff;

  const hsl = rgbHexToHsl(hex & 0xffffff);
  let hDeg = ((hsl.h * 360.0) % 360.0 + 360.0) % 360.0;
  let s = hsl.s;
  let l = hsl.l;

  if (role === 'somber') {
    // Low-saturation somber charcoal / deadwood ash / murky moss (forbid vivid blue/violet)
    s = Math.min(s, hDeg >= 175.0 && hDeg <= 330.0 ? 0.13 : 0.22);
    l = clamp(l, 0.06, 0.36);
    const outSomber = hslToRgbHex(hDeg / 360.0, s, l);
    const sr = (outSomber >>> 16) & 0xff;
    const sg = (outSomber >>> 8) & 0xff;
    const sb = outSomber & 0xff;
    const cappedB = Math.min(sb, Math.max(sr, sg) + 5);
    return (sr << 16) | (sg << 8) | cappedB;
  }

  if (role === 'blossom') {
    // Soft classical oil-painting pale sakura blush & warm ivory-pear blossom (zero electric purple/blue)
    if (hDeg > 48.0 && hDeg < 338.0) {
      hDeg = hDeg < 180.0 ? 34.0 : 349.0;
    }
    s = clamp(s, 0.04, 0.25);
    l = clamp(l, 0.22, 0.93);
    const outBlossom = hslToRgbHex(hDeg / 360.0, s, l);
    const br = (outBlossom >>> 16) & 0xff;
    const bg = (outBlossom >>> 8) & 0xff;
    const bb = Math.min(outBlossom & 0xff, Math.max(1, Math.round(br * 0.97)));
    return (br << 16) | (bg << 8) | bb;
  }

  if (role === 'emissive') {
    // Restrained warm moonlight-champagne, pale celadon, muted twilight-slate, or smoldering ember glow (zero harsh neon!)
    if (hDeg >= 135.0 && hDeg <= 290.0) {
      s = clamp(s, 0.10, 0.34);
      l = clamp(l, 0.52, 0.80);
      return hslToRgbHex(hDeg / 360.0, s, l);
    }
    if (hDeg < 38.0 || hDeg > 335.0) {
      s = clamp(s, 0.22, 0.52);
      l = clamp(l, 0.42, 0.66);
      return hslToRgbHex(hDeg / 360.0, s, l);
    }
    hDeg = clamp(hDeg, 42.0, 134.0);
    s = clamp(s, 0.08, 0.34);
    l = clamp(l, 0.58, 0.85);
    return hslToRgbHex(hDeg / 360.0, s, l);
  }

  if (role === 'shroom_cap' || role === 'mana_willow' || role === 'frost_rime') {
    // Muted classical mineral celadon-slate, dusty frost-pine, or hoarfrost ivory-blue (s <= 0.28, zero electric blue)
    s = clamp(s, 0.05, 0.28);
    l = clamp(l, 0.14, 0.92);
    return hslToRgbHex(hDeg / 360.0, s, l);
  }

  if (role === 'dye_blossom' || role === 'berry_indigo') {
    // Low-saturation oil-painting natural dye petals (crimson madder, golden marigold, yellow woad, alpine purple lavender) & wild indigo blueberries
    s = clamp(s, 0.14, role === 'berry_indigo' ? 0.44 : 0.56);
    l = clamp(l, role === 'berry_indigo' ? 0.16 : 0.24, 0.78);
    return hslToRgbHex(hDeg / 360.0, s, l);
  }

  if (role === 'autumn' || role === 'fruit_accent') {
    // Antique terracotta-crimson, burnt sienna, warm amber, and ochre gold
    if (hDeg > 64.0 && hDeg < 344.0) {
      hDeg = hDeg < 200.0 ? 48.0 : 352.0;
    }
    s = clamp(s, 0.12, 0.62);
    l = clamp(l, 0.12, 0.72);
    const outAut = hslToRgbHex(hDeg / 360.0, s, l);
    const ar = (outAut >>> 16) & 0xff;
    const ag = (outAut >>> 8) & 0xff;
    const ab = Math.min(outAut & 0xff, Math.max(1, Math.round(Math.max(ar, ag) * 0.86)));
    return (ar << 16) | (ag << 8) | ab;
  }

  // Default 'foliage': olive, forest emerald, silver-sage, and warm sunlit celadon/gold
  if (hDeg >= 160.0 && hDeg <= 260.0) {
    hDeg = 146.0 + ((hDeg - 160.0) / 100.0) * 8.0;
    s = Math.min(s, 0.34);
  } else if (hDeg > 260.0 && hDeg < 342.0) {
    hDeg = 32.0;
    s = Math.min(s, 0.32);
  }
  const maxAllowedSat = l > 0.58 ? 0.43 : 0.50;
  s = clamp(s, 0.06, maxAllowedSat);
  l = clamp(l, 0.08, 0.70);

  const outHex = hslToRgbHex(hDeg / 360.0, s, l);
  const fr = (outHex >>> 16) & 0xff;
  const fg = (outHex >>> 8) & 0xff;
  const fb = Math.min(outHex & 0xff, Math.max(1, Math.round(Math.max(fr, fg) * 0.88)));
  return (fr << 16) | (fg << 8) | fb;
}

/**
 * Shifts a base botanical hex color by individual tree hue, saturation, lightness,
 * and warm/cool micro-temperature bias so no two neighboring trees share identical flat RGBs.
 */
export function shiftBotanicalColorHex(
  baseHex,
  hueShiftDeg = 0,
  satDelta = 0,
  lightDelta = 0,
  warmCoolBias = 0
) {
  const hsl = rgbHexToHsl(baseHex);
  const clampedShift = clamp(hueShiftDeg, -11.0, 11.0);
  const shiftedHex = hslToRgbHex(
    hsl.h + clampedShift / 360.0,
    clamp(hsl.s + satDelta, 0.02, 0.78),
    clamp(hsl.l + lightDelta, 0.04, 0.94)
  );
  if (Math.abs(warmCoolBias) < 1e-4) return shiftedHex;
  const bias = clamp(warmCoolBias, -0.10, 0.10);
  const r = clamp(Math.round(((shiftedHex >>> 16) & 0xff) * (1.0 + bias * 0.11)), 1, 255);
  const g = clamp(Math.round(((shiftedHex >>> 8) & 0xff) * (1.0 + bias * 0.03)), 1, 255);
  const b = clamp(Math.round((shiftedHex & 0xff) * (1.0 - bias * 0.11)), 1, 255);
  return (r << 16) | (g << 8) | b;
}

/**
 * Scales RGB luminance while keeping deep shadows natural cool-olive/umber (never royal blue),
 * used to bake exact 0.38x deep interior/underside canopy chiaroscuro shadows.
 */
export function bakeChiaroscuroShadeHex(baseHex, factor, coolShadowBias = 0.025) {
  const f = clamp(factor, 0.12, 1.45);
  const effBias = clamp(coolShadowBias, 0.0, 0.035);
  const cool = f < 0.75 ? (0.75 - f) * effBias : 0.0;
  const r = clamp(Math.round(((baseHex >>> 16) & 0xff) * Math.max(0.1, f - cool * 0.30)), 1, 255);
  const g = clamp(Math.round(((baseHex >>> 8) & 0xff) * Math.max(0.1, f - cool * 0.06)), 1, 255);
  const rawB = clamp(Math.round((baseHex & 0xff) * Math.max(0.1, f + cool * 0.28)), 1, 255);
  const b = Math.min(rawB, Math.max(r, g) + 4);
  return (r << 16) | (g << 8) | b;
}

/**
 * Computes baked 3D canopy voxel color blending sunlit upper-crest highlight, mid-crown hue,
 * and 0.38x deep interior / under-bough chiaroscuro self-shadowing.
 */
function sampleCanopyChiaroscuroHex(
  midHex,
  sunlitHex,
  shadowHex038,
  lx,
  ly,
  lz,
  cx,
  cy,
  cz,
  rx,
  ry,
  rz,
  treeHeightV,
  seedInt
) {
  const nx = (lx - cx) / Math.max(1.0, rx);
  const ny = (ly - cy) / Math.max(1.0, ry);
  const nz = (lz - cz) / Math.max(1.0, rz);
  const radialNorm = clamp(Math.hypot(nx, ny, nz), 0.0, 1.25);

  // Sun direction (+0.54, +0.64, +0.55) combined with global crown height
  const sunDot = clamp(nx * 0.54 + ny * 0.64 + nz * 0.55, -1.0, 1.0);
  const globalH = clamp(ly / Math.max(6.0, treeHeightV), 0.0, 1.0);

  // Leaf cluster micro-dapple (+/- 0.08)
  const h = hashBotanicalCoords(lx >> 1, ly >> 1, lz >> 1, seedInt);
  const dapple = (((h & 0xff) / 255.0) - 0.5) * 0.16;

  // Interior depth: deep inside crown (radialNorm < 0.58) or underside (ny < -0.25) -> 0.38x shadowHex038
  const shellExposure = clamp((radialNorm - 0.30) / 0.68, 0.0, 1.0);
  const verticalLight = clamp((ny + 0.85) / 1.75, 0.0, 1.0);
  const sunTerm = clamp((sunDot + 0.85) / 1.85, 0.0, 1.0);

  const illumination = clamp(
    shellExposure * (0.34 * verticalLight + 0.44 * sunTerm + 0.22 * globalH) + dapple,
    0.0,
    1.0
  );

  if (illumination < 0.46) {
    return lerpRgbHex(shadowHex038, midHex, illumination / 0.46);
  }
  return lerpRgbHex(midHex, sunlitHex, (illumination - 0.46) / 0.54);
}

/* ============================================================================
 * Universal Local-Space Voxel Sculpting Canvas
 * Adapts MicroVoxelVolume, ChunkWorldPainter, or custom grid + worldToGridFn.
 * ========================================================================== */

class BotanicalVoxelCanvas {
  constructor(writerFn, voxelSize = TREE_VOXEL_SIZE, options = {}) {
    this.writerFn = writerFn;
    this.voxelSize = voxelSize;
    this.invVoxel = 1.0 / voxelSize;
    this.seedInt = options.seedInt || 0;
    this.voxelsWritten = 0;
    this.minVX = Infinity;
    this.maxVX = -Infinity;
    this.minVY = Infinity;
    this.maxVY = -Infinity;
    this.minVZ = Infinity;
    this.maxVZ = -Infinity;
    this.sampledColors = new Set();
  }

  setV(lx, ly, lz, rgbHex, matFlag = MAT_MATTE, onlyIfAir = false) {
    if (!rgbHex) return;
    const ix = Math.round(lx);
    const iy = Math.round(ly);
    const iz = Math.round(lz);
    const ok = this.writerFn(ix, iy, iz, rgbHex & 0xffffff, matFlag, onlyIfAir);
    if (ok !== false) {
      this.voxelsWritten++;
      if (ix < this.minVX) this.minVX = ix;
      if (ix > this.maxVX) this.maxVX = ix;
      if (iy < this.minVY) this.minVY = iy;
      if (iy > this.maxVY) this.maxVY = iy;
      if (iz < this.minVZ) this.minVZ = iz;
      if (iz > this.maxVZ) this.maxVZ = iz;
      if (this.sampledColors.size < 4096) {
        this.sampledColors.add(rgbHex & 0xffffff);
      }
    }
  }

  /**
   * Sculpts a 3D quadratic Bezier curved tapered trunk or branch segment in voxel coordinates.
   * Supports diameters from 1 voxel (slender sapling/twig) up to 8+ voxels (colossal world-tree)
   * with optional longitudinal bark ridge & dark fissure shading.
   */
  drawCurvedLimb(p0, pCtrl, p1, diam0V, diam1V, barkPalette, opts = {}) {
    const dist =
      Math.hypot(pCtrl[0] - p0[0], pCtrl[1] - p0[1], pCtrl[2] - p0[2]) +
      Math.hypot(p1[0] - pCtrl[0], p1[1] - pCtrl[1], p1[2] - pCtrl[2]);
    const steps = Math.max(4, Math.ceil(dist * 1.65));
    const matFlag = opts.matFlag ?? MAT_MATTE;
    const ridgeCount = opts.ridgeCount || 0;
    const twistRate = opts.twistRate || 0.0;
    const fissureHex = opts.fissureHex || bakeChiaroscuroShadeHex(barkPalette[0], 0.48, 0.04);
    const birchEyes = Boolean(opts.birchEyes);
    const birchEyeHex = opts.birchEyeHex || 0x2b241f;
    const ashTopHex = opts.ashTopHex || null;

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const omt = 1.0 - t;
      const cx = omt * omt * p0[0] + 2.0 * omt * t * pCtrl[0] + t * t * p1[0];
      const cy = omt * omt * p0[1] + 2.0 * omt * t * pCtrl[1] + t * t * p1[1];
      const cz = omt * omt * p0[2] + 2.0 * omt * t * pCtrl[2] + t * t * p1[2];

      const diam = Math.max(0.85, lerp(diam0V, diam1V, t));
      if (diam <= 1.28) {
        const ix = Math.round(cx);
        const iy = Math.round(cy);
        const iz = Math.round(cz);
        const h = hashBotanicalCoords(ix, iy, iz, this.seedInt);
        let col = barkPalette[h % barkPalette.length];
        if (birchEyes && iy > 2 && (iy % 5 === (h & 1)) && ((h >>> 4) & 3) === 0) {
          col = birchEyeHex;
        } else if (iy <= 3) {
          col = bakeChiaroscuroShadeHex(col, 0.72 + Math.max(0, iy) * 0.07, 0.03);
        }
        this.setV(ix, iy, iz, col, matFlag, false);
        continue;
      }

      const rad = 0.5 * diam;
      const rCeil = Math.ceil(rad + 0.55);
      const iy = Math.round(cy);

      for (let dz = -rCeil; dz <= rCeil; dz++) {
        for (let dx = -rCeil; dx <= rCeil; dx++) {
          const vx = Math.round(cx) + dx;
          const vz = Math.round(cz) + dz;
          const fdx = vx - cx;
          const fdz = vz - cz;
          const rDist = Math.hypot(fdx, fdz);

          let effRad = rad;
          let isFissure = false;
          if (ridgeCount >= 3 && rad >= 1.6) {
            const ang = Math.atan2(fdz, fdx) + t * twistRate;
            const wave = Math.cos(ang * ridgeCount);
            effRad = rad * (0.90 + 0.14 * wave);
            isFissure = wave < -0.42 && rDist >= effRad - 0.85;
          }

          if (rDist <= effRad) {
            const h = hashBotanicalCoords(vx, iy >> 1, vz, this.seedInt);
            let col = isFissure ? fissureHex : barkPalette[h % barkPalette.length];

            if (birchEyes) {
              if (iy <= 4) {
                col = birchEyeHex;
              } else if (((iy + (h & 1)) % 4 === 0) && ((h >>> 3) % 3 === 0) && rDist >= effRad - 0.9) {
                col = birchEyeHex;
              }
            }

            // Sunward vs shaded bark side + ground contact AO
            const barkSun = (fdx * 0.54 + fdz * 0.55) / Math.max(0.6, effRad);
            let shade = 0.92 + barkSun * 0.14;
            if (iy <= 4) {
              shade *= 0.72 + clamp(iy / 4.0, 0.0, 1.0) * 0.28;
            }
            col = bakeChiaroscuroShadeHex(col, shade, 0.04);

            if (ashTopHex && fdz < -0.2 && ((h >>> 5) & 3) === 0 && rDist >= effRad - 0.8) {
              col = ashTopHex;
            }

            this.setV(vx, iy, vz, col, matFlag, false);
          }
        }
      }
    }
  }

  /**
   * Sculpts radiating flared plank buttress roots & root burls gripping down to -ROOT_EMBED_VOXELS.
   */
  drawButtressRoots(trunkBaseRadiusV, rootCount, reachV, heightV, barkPalette, opts = {}) {
    const baseAz = opts.baseAzimuth || 0;
    const archedStilts = Boolean(opts.archedStilts);
    for (let i = 0; i < rootCount; i++) {
      const h = hashBotanicalCoords(i, 19, rootCount, this.seedInt);
      const jitter = (((h & 0xff) / 255.0) - 0.5) * 0.42;
      const ang = baseAz + (i / rootCount) * Math.PI * 2.0 + jitter;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      const rReach = reachV * (0.82 + (((h >>> 8) & 0xff) / 255.0) * 0.38);
      const rTopY = heightV * (0.78 + (((h >>> 16) & 0xff) / 255.0) * 0.40);

      const p0 = [cosA * Math.max(0.4, trunkBaseRadiusV * 0.55), rTopY, sinA * Math.max(0.4, trunkBaseRadiusV * 0.55)];
      const pCtrl = archedStilts
        ? [cosA * rReach * 0.76, rTopY * 0.72, sinA * rReach * 0.76]
        : [cosA * rReach * 0.52, rTopY * 0.26, sinA * rReach * 0.52];
      const p1 = [cosA * rReach, -ROOT_EMBED_VOXELS + 1, sinA * rReach];

      this.drawCurvedLimb(
        p0,
        pCtrl,
        p1,
        Math.max(1.2, trunkBaseRadiusV * 0.75),
        1.05,
        barkPalette,
        opts
      );
    }
  }

  /**
   * Stamps an organic, noise-eroded 3D foliage cluster (dome, cloud-pad, flame puff, or flat umbrella wafer)
   * with porous scalloped edges, sunlit crown highlights, and 0.38x deep interior chiaroscuro shadow baking.
   */
  stampFoliageCluster(cx, cy, cz, rx, ry, rz, paletteSpec, opts = {}) {
    const {
      midHex,
      sunlitHex,
      shadowHex,
      accentHex = null,
      accentProb = 0.0,
      snowCap = false,
      snowHex = 0xf1f6fd,
    } = paletteSpec;

    const treeHeightV = opts.treeHeightV || Math.max(16, cy + ry);
    const flatBottom = Boolean(opts.flatBottom);
    const flatTop = Boolean(opts.flatTop);
    const airyPorosity = opts.airyPorosity ?? 0.14;
    const onlyIfAir = opts.onlyIfAir !== false;

    const x0 = Math.floor(cx - rx - 1);
    const x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(flatBottom ? cy - ry * 0.36 : cy - ry - 1);
    const y1 = Math.ceil(flatTop ? cy + ry * 0.52 : cy + ry + 1);
    const z0 = Math.floor(cz - rz - 1);
    const z1 = Math.ceil(cz + rz + 1);

    const invRx = 1.0 / Math.max(0.8, rx);
    const invRy = 1.0 / Math.max(0.8, ry);
    const invRz = 1.0 / Math.max(0.8, rz);

    for (let ly = y0; ly <= y1; ly++) {
      if (ly < 1) continue;
      const ny = (ly - cy) * invRy;
      for (let lz = z0; lz <= z1; lz++) {
        const nz = (lz - cz) * invRz;
        for (let lx = x0; lx <= x1; lx++) {
          const nx = (lx - cx) * invRx;
          let d2 = nx * nx + ny * ny + nz * nz;
          if (d2 > 1.32) continue;

          // Multi-frequency organic tuft modulation (breaks smooth geometric sphere/box look!)
          const hCell = hashBotanicalCoords(lx >> 1, ly >> 1, lz >> 1, this.seedInt ^ 0x45d9f3b);
          const hFine = hashBotanicalCoords(lx, ly, lz, this.seedInt ^ 0x27d4eb2d);
          const lobe = (((hCell & 0xff) / 255.0) - 0.5) * 0.34;
          const micro = (((hFine & 0xff) / 255.0) - 0.5) * 0.18;

          if (d2 > 1.0 + lobe + micro) continue;

          // Airy outer leaf porosity so light & branches peek naturally through leaf clusters
          if (d2 > 0.72 && ((hFine >>> 8) & 0xff) / 255.0 < airyPorosity) continue;

          let col = sampleCanopyChiaroscuroHex(
            midHex,
            sunlitHex,
            shadowHex,
            lx,
            ly,
            lz,
            cx,
            cy,
            cz,
            rx,
            ry,
            rz,
            treeHeightV,
            this.seedInt
          );

          // Snow cap on upper exposed leaf surfaces at high altitude
          if (snowCap && ny > 0.28 && d2 >= 0.52 && ((hFine >>> 16) & 0xff) < 195) {
            col = ny > 0.58 ? snowHex : lerpRgbHex(col, snowHex, 0.75);
          } else if (accentHex && accentProb > 0 && d2 >= 0.62) {
            if (((hFine >>> 16) & 0xffff) / 65535.0 < accentProb) {
              col = accentHex;
            }
          }

          this.setV(lx, ly, lz, col, MAT_MATTE, onlyIfAir);
        }
      }
    }
  }

  /**
   * Stamps a swaying pendulous curtain strand (willow fronds, bioluminescent swamp moss, or glowing moon-shadow vines).
   */
  stampHangingStrand(topX, topY, topZ, dropLenV, swayX, swayZ, topHex, tipHex, matFlag = MAT_MATTE, glowTipHex = null) {
    const steps = Math.max(2, Math.round(dropLenV));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const vy = Math.round(topY - i);
      if (vy < 2) break;
      const curve = t * t;
      const vx = Math.round(topX + swayX * curve);
      const vz = Math.round(topZ + swayZ * curve);
      const isGlowTip = glowTipHex !== null && i >= steps - 1;
      const col = isGlowTip ? glowTipHex : lerpRgbHex(topHex, tipHex, t);
      const mat = isGlowTip ? MAT_EMISSIVE : matFlag;
      this.setV(vx, vy, vz, col, mat, true);
    }
  }

  /**
   * V19 Mother-Elder Signature Detail:
   * Sculpts undulating gnarled surface roots gripping above humus down to -ROOT_EMBED_VOXELS
   * plus a mossy bark-callus tree-hollow cavity on the lower trunk.
   */
  drawAncientSurfaceRootsAndMossyHollow(trunkBaseRadiusV, trunkHeightV, barkPalette, opts = {}) {
    const radV = Math.max(1.6, Number(trunkBaseRadiusV) || 2.0);
    const rootCount = clamp(Math.round(Number(opts.surfaceRootCount) || 6), 4, 8);
    const baseAz = Number(opts.baseAzimuth) || 0.0;
    const mossPalette = opts.mossPalette || [0x456e28, 0x548032, 0x365920];
    const humusHex = 0x1e150e;

    for (let i = 0; i < rootCount; i++) {
      const h = hashBotanicalCoords(i, 71, rootCount, this.seedInt ^ 0x19a3d7);
      const jitter = (((h & 0xff) / 255.0) - 0.5) * 0.38;
      const ang = baseAz + (i / rootCount) * Math.PI * 2.0 + jitter;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      const reachV = radV * (1.55 + (((h >>> 8) & 0xff) / 255.0) * 0.85) + 1.8;
      const crestH = 1.6 + (((h >>> 16) & 0xff) / 255.0) * 1.9;

      this.drawCurvedLimb(
        [cosA * (radV * 0.62), crestH, sinA * (radV * 0.62)],
        [cosA * (reachV * 0.58), crestH * 0.72 + 0.55, sinA * (reachV * 0.58)],
        [cosA * reachV, -ROOT_EMBED_VOXELS + 1, sinA * reachV],
        Math.max(1.35, radV * 0.68),
        1.05,
        barkPalette,
        { ridgeCount: 3 }
      );

      // Drape damp woodland moss pads along the upper crest of gnarled surface roots
      const mossSteps = Math.max(2, Math.round(reachV * 0.62));
      for (let ms = 1; ms <= mossSteps; ms++) {
        const u = ms / (mossSteps + 1);
        const mx = Math.round(cosA * (radV * 0.65 + u * reachV * 0.56));
        const mz = Math.round(sinA * (radV * 0.65 + u * reachV * 0.56));
        const my = Math.max(1, Math.round(lerp(crestH + 0.7, 0.8, u)));
        if (((h >>> (ms % 12)) & 1) === 0) {
          this.setV(mx, my, mz, mossPalette[(h + ms) % mossPalette.length], MAT_MATTE, true);
        }
      }
    }

    // Sculpt a bark-rimmed mossy tree-hollow pocket on one flank of the ancient mother trunk
    if (opts.withTreeHollow !== false && radV >= 1.75 && trunkHeightV >= 10) {
      const hollowAz = Number.isFinite(opts.hollowAzimuthRad) ? opts.hollowAzimuthRad : baseAz + 0.85;
      const hxDir = Math.cos(hollowAz);
      const hzDir = Math.sin(hollowAz);
      const perpX = -hzDir;
      const perpZ = hxDir;
      const centerY = clamp(Math.round(trunkHeightV * 0.20), 4, 11);
      const halfH = radV >= 2.6 ? 3 : 2;
      const halfW = radV >= 2.6 ? 2 : 1;

      for (let dy = -halfH; dy <= halfH; dy++) {
        const vy = centerY + dy;
        if (vy < 2) continue;
        for (let dw = -halfW - 1; dw <= halfW + 1; dw++) {
          const normEll = (dy * dy) / ((halfH + 0.45) * (halfH + 0.45)) + (dw * dw) / ((halfW + 0.55) * (halfW + 0.55));
          if (normEll > 1.35) continue;
          const rimR = radV * 0.88;
          const vx = Math.round(hxDir * rimR + perpX * dw);
          const vz = Math.round(hzDir * rimR + perpZ * dw);
          if (normEll <= 0.78) {
            // Recessed dark humus hollow pocket
            const innerX = Math.round(hxDir * Math.max(0.4, radV * 0.42) + perpX * (dw * 0.6));
            const innerZ = Math.round(hzDir * Math.max(0.4, radV * 0.42) + perpZ * (dw * 0.6));
            this.setV(innerX, vy, innerZ, humusHex, MAT_MATTE, false);
          } else {
            // Raised callus bark & mossy lip framing the tree hollow
            const isMossLip = dy <= -halfH + 1 || ((Math.abs(dy + dw) & 1) === 0);
            const lipCol = isMossLip
              ? mossPalette[Math.abs(dy + dw) % mossPalette.length]
              : bakeChiaroscuroShadeHex(barkPalette[0], 0.64, 0.03);
            this.setV(vx, vy, vz, lipCol, MAT_MATTE, false);
          }
        }
      }
    }
  }
}

/* ============================================================================
 * Base Class: TreeSpeciesArchetypeBase & 14 Concrete Botanical Subclasses
 * ========================================================================== */

export class TreeSpeciesArchetypeBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super({
      icon: 'icon_heal',
      ...config,
    });
    this.speciesId = this.id;
    this.crownArchetype = config.crownArchetype || 'multi_dome';
    this.baseHeightM = Number(config.baseHeightM ?? 8.5);
    this.minHeightM = Number(config.minHeightM ?? 2.6);
    this.maxHeightM = Number(config.maxHeightM ?? 21.5);
    this.trunkVoxelRange = config.trunkVoxelRange || [1, 5]; // [saplingMinVoxels, elderMaxVoxels]
    this.taperRange = config.taperRange || [0.38, 0.62];
    this.leanDegRange = config.leanDegRange || [3, 15];
    this.crownAspect = config.crownAspect || { widthToHeight: 0.62 };
    this.barkBasePalette = config.barkBasePalette || [0x4c3622, 0x3d2a1a, 0x5c422b];
    this.foliageBasePalette = config.foliageBasePalette || {
      sunlit: 0x7cb332,
      mid: 0x4f8422,
      accent: null,
      emissive: null,
    };
    this.habitatPrefs = {
      elevationRange: [2.0, 14.0],
      moistureRange: [0.3, 0.85],
      temperatureRange: [0.25, 0.78],
      ...(config.habitatPrefs || {}),
    };
  }

  /**
   * Computes the 6-Dimensional Organic Botanical Genome for a single tree instance.
   */
  sampleGenome(seed = 0, options = {}) {
    const rng = createSeededRng(seed, this.id.length * 2654435761);

    // 1. Height Multiplier & V19 Succession Role Polymorphism
    //    - 'mother_elder': 1.25x ~ 1.45x towering canopy elder with exposed surface roots & mossy trunk hollow
    //    - 'mature':       0.88x ~ 1.18x mid-story mature arbor
    //    - 'offspring_sapling': 0.35x ~ 0.58x slender drip-line offspring sapling
    const successionRole = String(options.successionRole || options.ageRole || '').toLowerCase();
    let roleScaleDefault = 1.0;
    let defaultRawMult;
    if (successionRole === 'mother_elder' || successionRole === 'ancient_mother') {
      defaultRawMult = rng.range(1.42, 1.86);
      roleScaleDefault = rng.range(1.25, 1.45);
    } else if (successionRole === 'offspring_sapling' || successionRole === 'sapling') {
      defaultRawMult = rng.range(0.55, 0.72);
      roleScaleDefault = rng.range(0.35, 0.58);
    } else if (successionRole === 'mature') {
      defaultRawMult = rng.range(0.92, 1.36);
      roleScaleDefault = rng.range(0.90, 1.15);
    } else {
      defaultRawMult = clamp(0.55 + Math.pow(rng.next(), 0.94) * 1.40, 0.55, 1.95);
    }

    const rawMult =
      typeof options.heightMultiplier === 'number'
        ? clamp(options.heightMultiplier, 0.35, 1.95)
        : defaultRawMult;
    const scaleOpt =
      typeof options.scale === 'number'
        ? clamp(options.scale, 0.30, 2.25)
        : roleScaleDefault;
    const uAge =
      successionRole === 'mother_elder' || successionRole === 'ancient_mother'
        ? clamp(Math.max(0.82, (rawMult - 0.55) / 1.40), 0.82, 1.0)
        : successionRole === 'offspring_sapling' || successionRole === 'sapling'
          ? clamp(Math.min(0.18, (rawMult - 0.55) / 1.40), 0.0, 0.18)
          : clamp((rawMult - 0.55) / 1.40, 0.0, 1.0);
    const ageStage = uAge < 0.24 ? 'sapling' : uAge < 0.72 ? 'mature' : 'ancient';

    let heightM = this.computePhysicalHeightM(rawMult, uAge, rng);
    if (successionRole === 'offspring_sapling' || successionRole === 'sapling' || scaleOpt < 0.65) {
      heightM = Math.max(0.85, this.baseHeightM * scaleOpt * rng.range(0.92, 1.08));
    } else {
      heightM = heightM * scaleOpt;
    }
    if (typeof options.maxHeightM === 'number' && heightM > options.maxHeightM) {
      heightM = options.maxHeightM;
    }
    if (typeof options.minHeightM === 'number' && heightM < options.minHeightM) {
      heightM = options.minHeightM;
    }

    // 2. Trunk Thickness (voxels) & Taper + Root Flare
    const [minDiamV, maxDiamV] = this.trunkVoxelRange;
    const rawDiamV = lerp(minDiamV, maxDiamV, Math.pow(uAge, 0.88)) * Math.sqrt(scaleOpt);
    const trunkDiameterVoxels = clamp(Math.round(rawDiamV + rng.range(-0.32, 0.35)), minDiamV, Math.max(minDiamV, Math.round(maxDiamV * Math.max(1.0, scaleOpt))));
    const taperRatio = rng.range(this.taperRange[0], this.taperRange[1]);
    const rootFlareVoxels = trunkDiameterVoxels >= 3 ? rng.int(2, 5) : trunkDiameterVoxels >= 2 ? rng.int(1, 2) : 0;

    // 3. Trunk Curvature, Lean Angle & Branch Azimuths
    const leanDeg = rng.range(this.leanDegRange[0], this.leanDegRange[1]) * (0.75 + 0.45 * uAge);
    const leanAngleRad = (leanDeg * Math.PI) / 180.0;
    const leanAzimuthRad = typeof options.leanAzimuthRad === 'number' ? options.leanAzimuthRad : rng.range(0, Math.PI * 2.0);
    const sCurveAmpM = rng.range(0.14, 0.52) * (heightM / 8.5);
    const sCurvePhase = rng.range(0, Math.PI * 2.0);

    const branchCount = this.computeBranchCount(uAge, rng);
    const branchAzimuths = [];
    const baseBranchRot = rng.range(0, Math.PI * 2.0);
    for (let b = 0; b < branchCount; b++) {
      const goldenStep = (b / Math.max(1, branchCount)) * Math.PI * 2.0;
      branchAzimuths.push(baseBranchRot + goldenStep + rng.range(-0.42, 0.42));
    }

    // 4 & 5. Per-Tree HSL Hue / Lightness / Warm-Cool Shift + Harmonious Oil-Painting Gamut + 0.38x Chiaroscuro
    const hueShiftDeg = clamp(
      rng.range(-8.5, 8.5) + (typeof options.hueShiftDeg === 'number' ? options.hueShiftDeg * 0.55 : 0),
      -10.5,
      10.5
    );
    const satDelta = rng.range(-0.07, 0.04);
    const lightDelta = rng.range(-0.06, 0.06);
    const warmCoolBias = rng.range(-0.09, 0.09);

    const basePalette = this.selectBaseFoliagePalette(rng, options);
    const isSomberDarkTree = Boolean(basePalette.maxSrgbSat);
    const paletteRole = isSomberDarkTree ? 'somber' : (basePalette.paletteRole || 'foliage');
    const accentRole = isSomberDarkTree ? 'somber' : (basePalette.accentRole || paletteRole);
    const effHueShift = isSomberDarkTree ? hueShiftDeg * 0.35 : hueShiftDeg;
    const effSatDelta = isSomberDarkTree ? Math.min(0.0, satDelta * 0.3) : satDelta;
    const effLightDelta = isSomberDarkTree ? clamp(lightDelta * 0.45, -0.04, 0.03) : lightDelta;
    const effWarmBias = isSomberDarkTree ? warmCoolBias * 0.25 : warmCoolBias;

    const clampSrgbChroma = (hex, maxSat = 0.26, maxVal = 0.42) => {
      let r = ((hex >>> 16) & 0xff) / 255.0;
      let g = ((hex >>> 8) & 0xff) / 255.0;
      let b = (hex & 0xff) / 255.0;
      const peak = Math.max(r, g, b);
      if (peak > maxVal && peak > 1e-5) {
        const sc = maxVal / peak;
        r *= sc;
        g *= sc;
        b *= sc;
      }
      const hi = Math.max(r, g, b);
      const lo = Math.min(r, g, b);
      const sat = hi > 1e-5 ? (hi - lo) / hi : 0.0;
      if (sat > maxSat && hi > 1e-5) {
        const keep = maxSat / sat;
        r = hi - (hi - r) * keep;
        g = hi - (hi - g) * keep;
        b = hi - (hi - b) * keep;
      }
      return (clamp(Math.round(r * 255), 1, 255) << 16) |
             (clamp(Math.round(g * 255), 1, 255) << 8) |
             clamp(Math.round(b * 255), 1, 255);
    };

    let midCrownHex = shiftBotanicalColorHex(
      basePalette.mid,
      effHueShift,
      effSatDelta,
      effLightDelta,
      effWarmBias
    );
    let sunlitCrownHex = shiftBotanicalColorHex(
      basePalette.sunlit,
      effHueShift * 0.85 - (isSomberDarkTree ? 0.0 : 3.0),
      effSatDelta + (isSomberDarkTree ? 0.0 : 0.04),
      effLightDelta + (isSomberDarkTree ? 0.02 : 0.06),
      effWarmBias + (isSomberDarkTree ? 0.0 : 0.08)
    );
    midCrownHex = enforceHarmoniousBotanicalHex(midCrownHex, paletteRole);
    sunlitCrownHex = enforceHarmoniousBotanicalHex(sunlitCrownHex, paletteRole);
    if (isSomberDarkTree) {
      const capSat = Number(basePalette.maxSrgbSat) || 0.24;
      const capVal = Number(basePalette.maxSrgbVal) || 0.35;
      midCrownHex = clampSrgbChroma(midCrownHex, capSat, capVal * 0.85);
      sunlitCrownHex = clampSrgbChroma(sunlitCrownHex, capSat, capVal);
    }
    // Exact 0.38x deep interior & crown-underside chiaroscuro shadow color (harmonious olive/umber shade, zero blue!)
    const shadowCrownHex = enforceHarmoniousBotanicalHex(
      bakeChiaroscuroShadeHex(midCrownHex, 0.38, isSomberDarkTree ? 0.015 : 0.025),
      paletteRole
    );

    let accentHex = basePalette.accent
      ? shiftBotanicalColorHex(
          basePalette.accent,
          rng.range(-7, 7) * (isSomberDarkTree ? 0.35 : 1.0),
          isSomberDarkTree ? -0.02 : 0.02,
          rng.range(-0.04, 0.04),
          effWarmBias
        )
      : null;
    if (accentHex !== null) {
      accentHex = enforceHarmoniousBotanicalHex(accentHex, accentRole);
      if (isSomberDarkTree) {
        accentHex = clampSrgbChroma(accentHex, Number(basePalette.maxSrgbSat) || 0.24, Number(basePalette.maxSrgbVal) || 0.35);
      }
    }
    const emissiveHex = basePalette.emissive
      ? enforceHarmoniousBotanicalHex(basePalette.emissive, 'emissive')
      : null;

    const selectedBarkBase = Array.isArray(basePalette.barkOverride) && basePalette.barkOverride.length > 0
      ? basePalette.barkOverride
      : this.barkBasePalette;
    const barkShiftDeg = rng.range(-9.0, 9.0) * (isSomberDarkTree ? 0.4 : 1.0);
    const barkLight = rng.range(-0.05, 0.05) * (isSomberDarkTree ? 0.6 : 1.0);
    const barkPalette = selectedBarkBase.map((hex) => {
      const shifted = shiftBotanicalColorHex(hex, barkShiftDeg, rng.range(-0.04, 0.03), barkLight, effWarmBias * 0.4);
      return isSomberDarkTree ? clampSrgbChroma(shifted, 0.20, 0.48) : shifted;
    });

    const elevation = Number(options.elevation ?? 6.0);
    const temperature = Number(options.temperature ?? 0.5);
    const hasSnowCap =
      Boolean(options.snowCap) ||
      (this.supportsAlpineSnowCap && (elevation >= 10.2 || temperature <= 0.24 || (options.snowAmount ?? 0) > 0.2));

    const crownRadiusM = Number(
      Math.max(0.95, heightM * this.crownAspect.widthToHeight * rng.range(0.44, 0.58)).toFixed(3)
    );

    return {
      speciesId: this.id,
      speciesName: this.name,
      crownArchetype: this.crownArchetype,
      seedInt: rng.seedInt,
      ageStage,
      uAge: Number(uAge.toFixed(4)),
      heightMultiplier: Number(rawMult.toFixed(4)),
      heightM: Number(heightM.toFixed(3)),
      trunkDiameterVoxels,
      trunkRadiusM: Number(((trunkDiameterVoxels * TREE_VOXEL_SIZE) * 0.5).toFixed(3)),
      rootFlareVoxels,
      taperRatio: Number(taperRatio.toFixed(3)),
      leanAngleRad: Number(leanAngleRad.toFixed(4)),
      leanAzimuthRad: Number(leanAzimuthRad.toFixed(4)),
      sCurveAmpM: Number(sCurveAmpM.toFixed(3)),
      sCurvePhase: Number(sCurvePhase.toFixed(3)),
      branchCount,
      branchAzimuths,
      crownRadiusM,
      hueShiftDeg: Number(hueShiftDeg.toFixed(2)),
      warmCoolBias: Number(warmCoolBias.toFixed(3)),
      barkPalette,
      barkHex: barkPalette[0],
      sunlitCrownHex,
      midCrownHex,
      shadowCrownHex,
      accentHex,
      emissiveHex,
      hasSnowCap,
      subVariant: basePalette.subVariant || 'default',
      successionRole: successionRole || ageStage,
      statureScale: Number(scaleOpt.toFixed(4)),
      hasExposedSurfaceRoots: Boolean(ageStage === 'ancient' && trunkDiameterVoxels >= 3 && !this.isUnderstoryShrubOrFeature),
      hasMossyTreeHollow: Boolean(
        (successionRole === 'mother_elder' || successionRole === 'ancient_mother' || (ageStage === 'ancient' && uAge >= 0.84)) &&
        trunkDiameterVoxels >= 3 &&
        !this.isUnderstoryShrubOrFeature
      ),
      hollowAzimuthRad: Number(rng.range(0, Math.PI * 2.0).toFixed(4)),
      dripLineRadiusM: Number(Math.max(1.2, crownRadiusM * 1.06).toFixed(3)),
    };
  }

  computePhysicalHeightM(heightMultiplier, _uAge, _rng) {
    return clamp(this.baseHeightM * heightMultiplier, this.minHeightM, this.maxHeightM);
  }

  computeBranchCount(uAge, rng) {
    return uAge < 0.25 ? rng.int(2, 3) : rng.int(3, 5);
  }

  selectBaseFoliagePalette(_rng, _options) {
    return this.foliageBasePalette;
  }

  evaluateHabitatAffinity(_env) {
    return 1.0;
  }

  /**
   * Default Distant Horizons stepped voxel silhouette profile (overridden or tailored per crownArchetype).
   */
  buildLodProfile(genome) {
    const h = genome.heightM;
    const cr = genome.crownRadiusM;
    const trR = Math.max(0.18, genome.trunkRadiusM);
    const leanX = Math.cos(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * h * 0.45;
    const leanZ = Math.sin(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * h * 0.45;

    const boxes = this.buildArchetypeLodBoxes(genome, h, cr, trR, leanX, leanZ);
    return {
      speciesId: this.id,
      speciesName: this.name,
      crownArchetype: this.crownArchetype,
      seed: genome.seedInt,
      ageStage: genome.ageStage,
      heightMultiplier: genome.heightMultiplier,
      heightM: h,
      trunkDiameterVoxels: genome.trunkDiameterVoxels,
      trunkRadiusM: trR,
      taperRatio: genome.taperRatio,
      crownRadiusM: cr,
      leanOffsetXZ: { x: Number(leanX.toFixed(3)), z: Number(leanZ.toFixed(3)) },
      colors: {
        barkHex: genome.barkHex,
        sunlitCrownHex: genome.sunlitCrownHex,
        midCrownHex: genome.midCrownHex,
        shadowCrownHex: genome.shadowCrownHex,
        accentHex: genome.accentHex,
        emissiveHex: genome.emissiveHex,
        hasSnowCap: genome.hasSnowCap,
      },
      steppedVoxelBoxes: boxes,
    };
  }

  buildArchetypeLodBoxes(genome, h, cr, trR, leanX, leanZ) {
    const boxes = [
      {
        dx: leanX * 0.35,
        dz: leanZ * 0.35,
        halfW: trR,
        halfD: trR,
        y0: -0.4,
        y1: h * 0.52,
        topHex: genome.barkHex,
        sideHex: bakeChiaroscuroShadeHex(genome.barkHex, 0.72, 0.04),
        isTrunk: true,
      },
    ];

    if (this.crownArchetype === 'conical_spruce' || this.crownArchetype === 'subalpine_cone') {
      const tiers = 3;
      for (let i = 0; i < tiers; i++) {
        const t0 = i / tiers;
        const t1 = (i + 1) / tiers;
        const rad = cr * (1.0 - t0 * 0.62);
        const topCol = genome.hasSnowCap && i === tiers - 1 ? 0xf1f6fd : i === tiers - 1 ? genome.sunlitCrownHex : genome.midCrownHex;
        boxes.push({
          dx: leanX * (0.4 + 0.5 * t0),
          dz: leanZ * (0.4 + 0.5 * t0),
          halfW: rad,
          halfD: rad,
          y0: h * (0.22 + t0 * 0.72),
          y1: h * (0.26 + t1 * 0.74),
          topHex: topCol,
          sideHex: i === 0 ? genome.shadowCrownHex : genome.midCrownHex,
          isTrunk: false,
          isSnow: Boolean(genome.hasSnowCap && i === tiers - 1),
        });
      }
    } else if (this.crownArchetype === 'flat_umbrella') {
      boxes.push(
        {
          dx: leanX * 0.85,
          dz: leanZ * 0.85,
          halfW: cr * 1.18,
          halfD: cr * 1.12,
          y0: h * 0.76,
          y1: h * 0.92,
          topHex: genome.sunlitCrownHex,
          sideHex: genome.shadowCrownHex,
          isTrunk: false,
        },
        {
          dx: leanX + cr * 0.32,
          dz: leanZ - cr * 0.25,
          halfW: cr * 0.78,
          halfD: cr * 0.74,
          y0: h * 0.86,
          y1: h,
          topHex: genome.sunlitCrownHex,
          sideHex: genome.midCrownHex,
          isTrunk: false,
        }
      );
    } else if (this.crownArchetype === 'charred_snag') {
      boxes.push({
        dx: leanX * 0.9,
        dz: leanZ * 0.9,
        halfW: Math.max(0.15, trR * 0.65),
        halfD: Math.max(0.15, trR * 0.65),
        y0: h * 0.48,
        y1: h,
        topHex: genome.barkHex,
        sideHex: genome.accentHex || genome.barkHex,
        isTrunk: true,
        isEmissive: Boolean(genome.emissiveHex),
      });
    } else {
      // Asymmetric 3-cluster non-lollipop broad crown
      const a0 = genome.branchAzimuths[0] || 0.4;
      const a1 = genome.branchAzimuths[1] || 2.5;
      boxes.push(
        {
          dx: leanX + Math.cos(a0) * cr * 0.28,
          dz: leanZ + Math.sin(a0) * cr * 0.28,
          halfW: cr * 0.92,
          halfD: cr * 0.86,
          y0: h * 0.42,
          y1: h * 0.74,
          topHex: genome.midCrownHex,
          sideHex: genome.shadowCrownHex,
          isTrunk: false,
        },
        {
          dx: leanX + Math.cos(a1) * cr * 0.30,
          dz: leanZ + Math.sin(a1) * cr * 0.30,
          halfW: cr * 0.82,
          halfD: cr * 0.88,
          y0: h * 0.54,
          y1: h * 0.86,
          topHex: genome.sunlitCrownHex,
          sideHex: genome.midCrownHex,
          isTrunk: false,
        },
        {
          dx: leanX * 1.05,
          dz: leanZ * 1.05,
          halfW: cr * 0.64,
          halfD: cr * 0.62,
          y0: h * 0.74,
          y1: h,
          topHex: genome.sunlitCrownHex,
          sideHex: genome.midCrownHex,
          isTrunk: false,
        }
      );
    }

    return boxes;
  }
}

/* ----------------------------------------------------------------------------
 * 1. AncientGnarledOakTree (苍劲百年古橡树)
 *    Trunk 3~5 voxels thick (mature/ancient), sprawling plank buttress roots,
 *    slightly curved furrowed trunk splitting into 3~5 heavy asymmetric limbs,
 *    multi-cluster billowing staggered canopy domes.
 * -------------------------------------------------------------------------- */
export class AncientGnarledOakTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.ANCIENT_GNARLED_OAK,
      name: '苍劲百年古橡树',
      nameEn: 'Ancient Gnarled Oak',
      crownArchetype: 'multi_dome',
      baseHeightM: 9.0,
      minHeightM: 4.8,
      maxHeightM: 17.6,
      trunkVoxelRange: [2, 5],
      taperRange: [0.48, 0.68],
      leanDegRange: [4, 16],
      crownAspect: { widthToHeight: 0.78 },
      barkBasePalette: [0x4b3522, 0x3b2919, 0x5d432c],
      foliageBasePalette: {
        sunlit: 0x7fa632,
        mid: 0x4c7822,
      },
      tags: ['broadleaf', 'oak', 'temperate', 'buttress_roots'],
      lore: '盘根错节的百年古橡，深裂树皮包裹着粗壮弯干，三至五根不对称巨枝托起层叠起伏的浓荫华盖。',
    });
  }

  selectBaseFoliagePalette(rng, options = {}) {
    if (options.autumnBias || rng.next() < 0.28) {
      return { sunlit: 0xc89232, mid: 0x876224, paletteRole: 'autumn', subVariant: 'russet_oak' };
    }
    return { sunlit: 0x7b9e3b, mid: 0x4b7028, paletteRole: 'foliage', subVariant: 'verdant_oak' };
  }

  computeBranchCount(uAge, rng) {
    return uAge < 0.22 ? 3 : rng.int(3, 5);
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.5 || env.elevation > 13.5) return 0.05;
    const tempFit = 1.0 - Math.abs(env.temperature - 0.54) * 1.4;
    const moistFit = 1.0 - Math.abs(env.moisture - 0.56) * 1.2;
    return Math.max(0.05, tempFit * moistFit * 3.2);
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x101);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = genome.trunkDiameterVoxels; // 2 (sapling) up to 3..5 (mature/ancient)
    const forkYV = hV * rng.range(0.38, 0.52);

    const leanDX = Math.cos(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV;
    const leanDZ = Math.sin(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV;
    const curveX = Math.cos(genome.sCurvePhase) * (genome.sCurveAmpM / vs);
    const curveZ = Math.sin(genome.sCurvePhase) * (genome.sCurveAmpM / vs);

    // Flared plank buttress roots (4~7 radiating root fins)
    if (diamV >= 2) {
      canvas.drawButtressRoots(
        diamV * 0.55,
        rng.int(4, 7),
        diamV * 1.15 + rng.range(1.5, 3.8),
        Math.min(7, forkYV * 0.42),
        genome.barkPalette,
        { ridgeCount: 5, baseAzimuth: rng.range(0, 6.28) }
      );
    }

    // Gnarled furrowed main trunk
    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS + 1, 0],
      [curveX, forkYV * 0.52, curveZ],
      [leanDX, forkYV, leanDZ],
      diamV + (diamV >= 3 ? 0.8 : 0.2),
      Math.max(1.5, diamV * genome.taperRatio),
      genome.barkPalette,
      { ridgeCount: diamV >= 3 ? 6 : 0, twistRate: 0.45 }
    );

    const pal = {
      midHex: genome.midCrownHex,
      sunlitHex: genome.sunlitCrownHex,
      shadowHex: genome.shadowCrownHex,
    };

    // 3~5 Asymmetric primary boughs + staggered billowing canopy puffs
    const crV = genome.crownRadiusM / vs;
    for (let i = 0; i < genome.branchCount; i++) {
      const az = genome.branchAzimuths[i];
      const bReach = crV * rng.range(0.58, 0.96);
      const startY = forkYV * rng.range(0.78, 1.04);
      const endY = hV * rng.range(0.62, 0.88);
      const endX = leanDX + Math.cos(az) * bReach;
      const endZ = leanDZ + Math.sin(az) * bReach;
      const ctrlX = leanDX + Math.cos(az + 0.25) * bReach * 0.55;
      const ctrlZ = leanDZ + Math.sin(az + 0.25) * bReach * 0.55;

      canvas.drawCurvedLimb(
        [leanDX * (startY / forkYV), startY, leanDZ * (startY / forkYV)],
        [ctrlX, lerp(startY, endY, 0.62) + rng.range(0.5, 2.2), ctrlZ],
        [endX, endY, endZ],
        Math.max(1.2, diamV * 0.54),
        Math.max(1.0, diamV * 0.26),
        genome.barkPalette
      );

      const rx = crV * rng.range(0.42, 0.58);
      const ry = hV * rng.range(0.14, 0.21);
      const rz = crV * rng.range(0.42, 0.58);
      canvas.stampFoliageCluster(endX, endY + ry * 0.35, endZ, rx, ry, rz, pal, {
        treeHeightV: hV,
        airyPorosity: 0.13,
      });

      // Secondary upper/outer sub-puff
      const subAz = az + rng.range(-0.55, 0.55);
      const subX = endX + Math.cos(subAz) * rx * 0.52;
      const subZ = endZ + Math.sin(subAz) * rz * 0.52;
      canvas.stampFoliageCluster(
        subX,
        endY + ry * rng.range(0.55, 0.95),
        subZ,
        rx * 0.74,
        ry * 0.82,
        rz * 0.74,
        pal,
        { treeHeightV: hV, airyPorosity: 0.16 }
      );
    }

    // High asymmetric central crown dome
    const apexOffX = leanDX + rng.range(-1.8, 1.8);
    const apexOffZ = leanDZ + rng.range(-1.8, 1.8);
    const apexRy = hV * 0.19;
    canvas.drawCurvedLimb(
      [leanDX, forkYV, leanDZ],
      [lerp(leanDX, apexOffX, 0.5), lerp(forkYV, hV - apexRy, 0.5), lerp(leanDZ, apexOffZ, 0.5)],
      [apexOffX, hV - apexRy * 0.65, apexOffZ],
      Math.max(1.2, diamV * 0.45),
      1.0,
      genome.barkPalette
    );
    canvas.stampFoliageCluster(
      apexOffX,
      hV - apexRy * 0.82,
      apexOffZ,
      crV * 0.56,
      apexRy,
      crV * 0.54,
      pal,
      { treeHeightV: hV, airyPorosity: 0.11 }
    );
  }
}

/* ----------------------------------------------------------------------------
 * 2. ToweringAlpineSpruceTree (高耸云杉/冷杉)
 *    Height strictly 9.0m ~ 21.0m, tall slender spire with tiered drooping
 *    conical needle whorls; high-altitude trees automatically accumulate snow caps!
 * -------------------------------------------------------------------------- */
export class ToweringAlpineSpruceTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.TOWERING_ALPINE_SPRUCE,
      name: '高耸云杉冷杉',
      nameEn: 'Towering Alpine Spruce',
      crownArchetype: 'conical_spruce',
      baseHeightM: 13.8,
      minHeightM: 9.0,
      maxHeightM: 21.0,
      trunkVoxelRange: [2, 4],
      taperRange: [0.28, 0.42],
      leanDegRange: [1.0, 5.5],
      crownAspect: { widthToHeight: 0.34 },
      barkBasePalette: [0x3d281c, 0x2f1e15, 0x4c3324],
      foliageBasePalette: {
        sunlit: 0x2e6f40,
        mid: 0x1b4d2e,
      },
      tags: ['conifer', 'alpine', 'spruce', 'snow_capable'],
      lore: '拔地九至二十一米的高山针叶巨杉，层叠下垂的宝塔松枝在雪线之上披覆着皑皑霜雪。',
    });
    this.supportsAlpineSnowCap = true;
  }

  computePhysicalHeightM(heightMultiplier, uAge) {
    // Maps 0.55x ~ 1.95x multiplier smoothly onto the botanical 9.0m ~ 21.0m range
    return lerp(9.0, 21.0, uAge);
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.45) return 0.02;
    const altBoost = env.elevation >= 8.0 ? 3.8 : env.elevation >= 5.5 ? 1.8 : 0.45;
    const coldBoost = env.temperature <= 0.42 ? 2.4 : 0.7;
    return altBoost * coldBoost;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x202);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = genome.trunkDiameterVoxels;

    const topDX = Math.cos(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * hV * 0.65;
    const topDZ = Math.sin(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * hV * 0.65;

    canvas.drawButtressRoots(diamV * 0.5, 4, diamV + 1.8, 3.5, genome.barkPalette);

    // Tall straight-flexed spire trunk right up to 94% height
    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS + 1, 0],
      [topDX * 0.42 + rng.range(-0.6, 0.6), hV * 0.48, topDZ * 0.42 + rng.range(-0.6, 0.6)],
      [topDX, hV * 0.95, topDZ],
      diamV,
      1.0,
      genome.barkPalette
    );

    const maxRadV = (genome.crownRadiusM / vs) * 1.06;
    const skirtStartV = hV * rng.range(0.16, 0.24);
    const crownSpanV = hV - skirtStartV;
    const whorlCount = clamp(Math.round(crownSpanV / 4.2), 7, 14);
    const snowHex = 0xf2f7fd;

    for (let w = 0; w < whorlCount; w++) {
      const t = w / Math.max(1, whorlCount - 1);
      const wy = skirtStartV + t * (crownSpanV - 2.0);
      const uTrunk = clamp(wy / (hV * 0.95), 0.0, 1.0);
      const tx = topDX * uTrunk;
      const tz = topDZ * uTrunk;

      const whorlRad = Math.max(1.6, maxRadV * Math.pow(1.0 - t, 0.78) * rng.range(0.90, 1.10));
      const arms = w < 4 ? rng.int(5, 7) : w < whorlCount - 3 ? rng.int(4, 6) : 4;
      const baseRot = rng.range(0, Math.PI * 2.0);

      for (let a = 0; a < arms; a++) {
        const ang = baseRot + (a / arms) * Math.PI * 2.0 + rng.range(-0.24, 0.24);
        const cosA = Math.cos(ang);
        const sinA = Math.sin(ang);
        const armLen = whorlRad * rng.range(0.84, 1.14);
        const steps = Math.max(2, Math.ceil(armLen * 1.15));

        for (let s = 1; s <= steps; s++) {
          const u = s / steps;
          const droop = u * u * Math.min(3.8, armLen * 0.42);
          const px = tx + cosA * armLen * u;
          const py = wy - droop;
          const pz = tz + sinA * armLen * u;
          const padR = Math.max(0.8, (1.0 - u * 0.55) * (t > 0.7 ? 1.0 : 1.55));

          for (let dy = -1; dy <= 1; dy++) {
            for (let dz = -Math.ceil(padR); dz <= Math.ceil(padR); dz++) {
              for (let dx = -Math.ceil(padR); dx <= Math.ceil(padR); dx++) {
                if (dx * dx + dz * dz > padR * padR + 0.35) continue;
                const vx = Math.round(px) + dx;
                const vy = Math.round(py) + dy;
                const vz = Math.round(pz) + dz;
                if (vy < 2) continue;

                let col;
                if (genome.hasSnowCap && dy >= 1 && u > 0.25 && ((hashBotanicalCoords(vx, vy, vz, genome.seedInt) & 3) !== 0)) {
                  col = snowHex;
                } else if (dy < 0 || u < 0.36) {
                  col = lerpRgbHex(genome.shadowCrownHex, genome.midCrownHex, u * 0.65);
                } else if (dy > 0 || t > 0.68) {
                  col = lerpRgbHex(genome.midCrownHex, genome.sunlitCrownHex, 0.45 + 0.55 * t);
                } else {
                  col = genome.midCrownHex;
                }
                canvas.setV(vx, vy, vz, col, MAT_MATTE, true);
              }
            }
          }
        }
      }
    }

    // Crisp needle spire leader tip
    for (let dy = 0; dy <= 4; dy++) {
      const vy = Math.round(hV * 0.94) + dy;
      const tipCol = genome.hasSnowCap && dy >= 2 ? snowHex : genome.sunlitCrownHex;
      canvas.setV(Math.round(topDX), vy, Math.round(topDZ), tipCol, MAT_MATTE, false);
    }
  }
}

/* ----------------------------------------------------------------------------
 * 3. SlenderSilverBirchTree (修长白桦树)
 *    Slender slightly leaning chalky ivory-white bark with dark lenticel "eye" bands,
 *    airy luminous lemon-gold / spring-lime foliage, frequently 2~3 stems clumped!
 * -------------------------------------------------------------------------- */
export class SlenderSilverBirchTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.SLENDER_SILVER_BIRCH,
      name: '修长白桦树',
      nameEn: 'Slender Silver Birch',
      crownArchetype: 'birch_clump',
      baseHeightM: 8.6,
      minHeightM: 4.5,
      maxHeightM: 16.5,
      trunkVoxelRange: [1, 2],
      taperRange: [0.45, 0.72],
      leanDegRange: [5, 19],
      crownAspect: { widthToHeight: 0.44 },
      barkBasePalette: [0xeeefe9, 0xe0e2da, 0xf5f6f2],
      foliageBasePalette: {
        sunlit: 0xc9b94a,
        mid: 0x8a9c36,
      },
      tags: ['broadleaf', 'birch', 'multi_stem', 'subalpine_transition'],
      lore: '象牙白树皮点缀黑褐树眼横纹的修长白桦，常两三株依偎丛生，疏朗枝叶透出明亮柠檬金与嫩绿晨光。',
    });
  }

  selectBaseFoliagePalette(rng) {
    return rng.next() < 0.48
      ? { sunlit: 0xd9be4c, mid: 0xa88a2c, paletteRole: 'autumn', subVariant: 'lemon_autumn_birch' }
      : { sunlit: 0xaec24e, mid: 0x769434, paletteRole: 'foliage', subVariant: 'tender_lime_birch' };
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.4 || env.corruption > 0.55) return 0.04;
    const coolFit = 1.0 - Math.abs(env.temperature - 0.40) * 1.3;
    const moistFit = 0.5 + env.moisture * 0.8;
    return Math.max(0.08, coolFit * moistFit * 2.8);
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x303);
    const vs = canvas.voxelSize;
    const mainHV = genome.heightM / vs;
    const stemCount = rng.next() < 0.74 ? rng.int(2, 3) : 1;

    const pal = {
      midHex: genome.midCrownHex,
      sunlitHex: genome.sunlitCrownHex,
      shadowHex: genome.shadowCrownHex,
    };

    for (let s = 0; s < stemCount; s++) {
      const stemScale = s === 0 ? 1.0 : rng.range(0.66, 0.88);
      const hV = mainHV * stemScale;
      const az = genome.leanAzimuthRad + s * ((Math.PI * 2.0) / stemCount) + rng.range(-0.35, 0.35);
      const spread = s === 0 ? 0.0 : rng.range(1.0, 2.2);
      const baseX = Math.cos(az) * spread;
      const baseZ = Math.sin(az) * spread;

      const leanDist = (s === 0 ? Math.sin(genome.leanAngleRad) : rng.range(0.10, 0.24)) * hV * 0.75;
      const topX = baseX + Math.cos(az) * leanDist;
      const topZ = baseZ + Math.sin(az) * leanDist;

      canvas.drawCurvedLimb(
        [baseX, -ROOT_EMBED_VOXELS + 2, baseZ],
        [lerp(baseX, topX, 0.45) + rng.range(-0.8, 0.8), hV * 0.45, lerp(baseZ, topZ, 0.45) + rng.range(-0.8, 0.8)],
        [topX, hV * 0.86, topZ],
        s === 0 ? genome.trunkDiameterVoxels : 1.0,
        1.0,
        genome.barkPalette,
        { birchEyes: true, birchEyeHex: 0x2c2520 }
      );

      // Light, airy, high-set birch sub-crowns
      const tufts = rng.int(4, 6);
      const baseRadV = (genome.crownRadiusM / vs) * stemScale;
      for (let k = 0; k < tufts; k++) {
        const u = 0.46 + (k / tufts) * 0.48;
        const cx = lerp(baseX, topX, u) + rng.range(-baseRadV * 0.45, baseRadV * 0.45);
        const cz = lerp(baseZ, topZ, u) + rng.range(-baseRadV * 0.45, baseRadV * 0.45);
        const cy = hV * u + rng.range(0.5, 2.2);
        const rx = baseRadV * rng.range(0.42, 0.64) * (1.12 - (u - 0.46) * 0.65);
        const ry = rx * rng.range(0.75, 1.08);
        canvas.stampFoliageCluster(cx, cy, cz, rx, ry, rx, pal, {
          treeHeightV: mainHV,
          airyPorosity: 0.28, // Airy lacy birch transparency!
        });
      }
    }
  }
}

/* ----------------------------------------------------------------------------
 * 4. WeepingRiverWillowTree (临水垂柳)
 *    Waterside leaning gnarled trunk with long emerald willow-frond curtains
 *    cascading down close to water/ground surface.
 * -------------------------------------------------------------------------- */
export class WeepingRiverWillowTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.WEEPING_RIVER_WILLOW,
      name: '临水垂柳',
      nameEn: 'Weeping River Willow',
      crownArchetype: 'weeping_curtain',
      baseHeightM: 7.4,
      minHeightM: 4.0,
      maxHeightM: 14.2,
      trunkVoxelRange: [2, 4],
      taperRange: [0.46, 0.66],
      leanDegRange: [18, 36],
      crownAspect: { widthToHeight: 0.82 },
      barkBasePalette: [0x52412f, 0x403224, 0x63503b],
      foliageBasePalette: {
        sunlit: 0x88ad46,
        mid: 0x57802c,
      },
      tags: ['riparian', 'willow', 'weeping_curtains', 'waterside'],
      lore: '斜倚河湖水岸的沧桑古柳，拱起柔韧高枝，万千翠绿流苏柳丝如帘幕般垂落至波光水面之上。',
    });
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.35 || env.elevation > 11.5) return 0.02;
    const waterBonus = Math.max(env.riverFactor * 4.5, env.moisture > 0.74 ? 3.2 : 0.15);
    return waterBonus * (env.temperature > 0.25 ? 1.4 : 0.3);
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x404);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = genome.trunkDiameterVoxels;
    const forkYV = hV * 0.48;

    const leanDX = Math.cos(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV * 1.25;
    const leanDZ = Math.sin(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV * 1.25;

    canvas.drawButtressRoots(diamV * 0.55, 5, diamV + 2.2, 4.0, genome.barkPalette);
    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS + 1, 0],
      [leanDX * 0.55, forkYV * 0.58, leanDZ * 0.55],
      [leanDX, forkYV, leanDZ],
      diamV + 0.4,
      Math.max(1.4, diamV * 0.6),
      genome.barkPalette,
      { ridgeCount: 5 }
    );

    const pal = {
      midHex: genome.midCrownHex,
      sunlitHex: genome.sunlitCrownHex,
      shadowHex: genome.shadowCrownHex,
    };

    const crV = genome.crownRadiusM / vs;
    const archCount = rng.int(4, 6);
    const tipColor = enforceHarmoniousBotanicalHex(
      shiftBotanicalColorHex(genome.sunlitCrownHex, 5, 0.02, 0.03, 0.03),
      'foliage'
    );

    for (let i = 0; i < archCount; i++) {
      const az = (i / archCount) * Math.PI * 2.0 + rng.range(-0.3, 0.3);
      const reach = crV * rng.range(0.68, 1.02);
      const peakY = hV * rng.range(0.76, 0.94);
      const tipY = hV * rng.range(0.58, 0.74);
      const endX = leanDX + Math.cos(az) * reach;
      const endZ = leanDZ + Math.sin(az) * reach;

      // Fountain-arching limb curving up then drooping outward
      canvas.drawCurvedLimb(
        [leanDX, forkYV, leanDZ],
        [leanDX + Math.cos(az) * reach * 0.52, peakY, leanDZ + Math.sin(az) * reach * 0.52],
        [endX, tipY, endZ],
        Math.max(1.1, diamV * 0.45),
        1.0,
        genome.barkPalette
      );

      canvas.stampFoliageCluster(
        leanDX + Math.cos(az) * reach * 0.65,
        peakY - 1.2,
        leanDZ + Math.sin(az) * reach * 0.65,
        crV * 0.46,
        hV * 0.14,
        crV * 0.46,
        pal,
        { treeHeightV: hV, airyPorosity: 0.18 }
      );

      // Cascading willow frond curtains hanging down to y = 2..6 voxels (0.5m..1.5m above water/soil!)
      const strands = rng.int(4, 6);
      for (let s = 0; s < strands; s++) {
        const sAng = az + rng.range(-0.45, 0.45);
        const sR = reach * rng.range(0.58, 1.06);
        const sx = leanDX + Math.cos(sAng) * sR;
        const sz = leanDZ + Math.sin(sAng) * sR;
        const sy = lerp(peakY, tipY, rng.range(0.2, 0.95));
        const bottomTargetV = rng.int(2, 6);
        const dropLen = Math.max(4, sy - bottomTargetV);
        canvas.stampHangingStrand(
          sx,
          sy,
          sz,
          dropLen,
          Math.cos(genome.leanAzimuthRad) * rng.range(0.6, 1.8),
          Math.sin(genome.leanAzimuthRad) * rng.range(0.6, 1.8),
          genome.midCrownHex,
          tipColor
        );
      }
    }
  }
}

/* ----------------------------------------------------------------------------
 * 5. WindsweptCliffPineTree (迎客断崖劲松)
 *    Grows on high cliffs & sea bluffs: dramatically twisted trunk, long
 *    horizontal cantilevered hero bough, flattened cloud-like needle cushions.
 * -------------------------------------------------------------------------- */
export class WindsweptCliffPineTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.WINDSWEPT_CLIFF_PINE,
      name: '迎客断崖劲松',
      nameEn: 'Windswept Cliff Pine',
      crownArchetype: 'windswept_cantilever',
      baseHeightM: 5.2,
      minHeightM: 2.7,
      maxHeightM: 9.2,
      trunkVoxelRange: [1, 4],
      taperRange: [0.42, 0.65],
      leanDegRange: [24, 46],
      crownAspect: { widthToHeight: 0.96 },
      barkBasePalette: [0x473327, 0x36251c, 0x5c4333],
      foliageBasePalette: {
        sunlit: 0x3b7d4f,
        mid: 0x1f5434,
      },
      tags: ['conifer', 'cliff_pine', 'cantilever', 'coastal_crag'],
      lore: '扎根高山绝壁与怒涛海崖的苍劲奇松，扭曲躯干横探出悬挑迎客长枝，托起层叠扁平如云的松针翠垫。',
    });
  }

  evaluateHabitatAffinity(env) {
    const cragScore = Math.max(env.cliffiness * 4.8, env.coastalFactor * 2.4, env.elevation > 9.0 ? 2.0 : 0.25);
    return cragScore;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x505);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = genome.trunkDiameterVoxels;
    const windAz = genome.leanAzimuthRad;
    const cosW = Math.cos(windAz);
    const sinW = Math.sin(windAz);

    // Exposed rock-gripping claw roots
    canvas.drawButtressRoots(Math.max(1.0, diamV * 0.6), rng.int(3, 5), diamV + 2.8, 3.5, genome.barkPalette);

    // Contorted S-bent trunk leaning into/away from cliff abyss
    const kneeX = -cosW * hV * 0.16 + Math.sin(windAz) * 1.8;
    const kneeZ = -sinW * hV * 0.16 - Math.cos(windAz) * 1.8;
    const crownX = cosW * hV * 0.34;
    const crownZ = sinW * hV * 0.34;

    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS + 1, 0],
      [kneeX, hV * 0.40, kneeZ],
      [crownX, hV * 0.84, crownZ],
      diamV + 0.3,
      Math.max(1.1, diamV * 0.52),
      genome.barkPalette,
      { ridgeCount: 4, twistRate: 0.9 }
    );

    const pal = {
      midHex: genome.midCrownHex,
      sunlitHex: genome.sunlitCrownHex,
      shadowHex: genome.shadowCrownHex,
      snowCap: genome.hasSnowCap,
    };

    // Signature cantilevered "Welcoming Pine" sweeping horizontal/descending arm!
    const cantReach = (genome.crownRadiusM / vs) * rng.range(1.05, 1.42);
    const cantEndX = crownX + cosW * cantReach;
    const cantEndZ = crownZ + sinW * cantReach;
    const cantEndY = hV * rng.range(0.46, 0.64);

    canvas.drawCurvedLimb(
      [lerp(kneeX, crownX, 0.6), hV * 0.58, lerp(kneeZ, crownZ, 0.6)],
      [crownX + cosW * cantReach * 0.52, hV * 0.66, crownZ + sinW * cantReach * 0.52],
      [cantEndX, cantEndY, cantEndZ],
      Math.max(1.1, diamV * 0.55),
      1.0,
      genome.barkPalette
    );

    // 4~6 Flattened horizontal cloud-pad pine needle cushions (wide XZ, thin crisp Y!)
    const pads = [
      [cantEndX, cantEndY + 1.0, cantEndZ, cantReach * 0.42, 1.8],
      [crownX + cosW * cantReach * 0.52, hV * 0.70, crownZ + sinW * cantReach * 0.52, cantReach * 0.38, 1.7],
      [crownX, hV * 0.90, crownZ, cantReach * 0.46, 2.0],
      [
        crownX + Math.cos(windAz + 2.2) * cantReach * 0.44,
        hV * 0.76,
        crownZ + Math.sin(windAz + 2.2) * cantReach * 0.44,
        cantReach * 0.34,
        1.6,
      ],
    ];

    for (let i = 0; i < pads.length; i++) {
      const [px, py, pz, rXZ, rY] = pads[i];
      if (i === 3) {
        canvas.drawCurvedLimb([crownX, hV * 0.70, crownZ], [lerp(crownX, px, 0.5), py - 0.5, lerp(crownZ, pz, 0.5)], [px, py - 0.5, pz], 1.3, 1.0, genome.barkPalette);
      }
      canvas.stampFoliageCluster(px, py, pz, Math.max(2.2, rXZ), Math.max(1.3, rY), Math.max(2.2, rXZ * 0.9), pal, {
        treeHeightV: hV,
        flatBottom: true,
        airyPorosity: 0.12,
      });
    }
  }
}

/* ----------------------------------------------------------------------------
 * 6. CrimsonAutumnMapleTree (绯红金秋枫树)
 *    Multi-forked graceful dark limbs bearing a multi-layered flame gradient
 *    canopy transitioning from deep crimson-wine through amber-orange to gold!
 * -------------------------------------------------------------------------- */
export class CrimsonAutumnMapleTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.CRIMSON_AUTUMN_MAPLE,
      name: '绯红金秋枫树',
      nameEn: 'Crimson Autumn Maple',
      crownArchetype: 'layered_flame',
      baseHeightM: 7.5,
      minHeightM: 4.0,
      maxHeightM: 14.5,
      trunkVoxelRange: [1, 4],
      taperRange: [0.40, 0.58],
      leanDegRange: [4, 15],
      crownAspect: { widthToHeight: 0.74 },
      barkBasePalette: [0x3b302c, 0x2e2421, 0x4d3f3a],
      foliageBasePalette: {
        sunlit: 0xd4872c,
        mid: 0x9e3424,
        accent: 0xdfb048,
        paletteRole: 'autumn',
        accentRole: 'autumn',
      },
      tags: ['broadleaf', 'maple', 'autumn_flame', 'crimson'],
      lore: '多叉舒展的深褐枝干托起由朱红、琥珀橙至灿金层层渐变的火焰枫冠，山风拂过如流霞漫卷。',
    });
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.45 || env.elevation > 12.8) return 0.04;
    const hillFit = env.elevation >= 3.5 && env.elevation <= 10.5 ? 2.6 : 1.0;
    return hillFit * (1.0 - Math.abs(env.temperature - 0.48));
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x606);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = genome.trunkDiameterVoxels;
    const forkYV = hV * rng.range(0.30, 0.42);

    const leanX = Math.cos(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV;
    const leanZ = Math.sin(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV;

    if (diamV >= 2) {
      canvas.drawButtressRoots(diamV * 0.5, 4, diamV + 1.6, 3.0, genome.barkPalette);
    }
    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS + 1, 0],
      [leanX * 0.5, forkYV * 0.5, leanZ * 0.5],
      [leanX, forkYV, leanZ],
      diamV,
      Math.max(1.2, diamV * 0.62),
      genome.barkPalette
    );

    // Three-stage vertical oil-painting autumn gradient (Antique terracotta-crimson -> Burnt amber -> Warm ochre-gold)
    const crimsonMid = enforceHarmoniousBotanicalHex(
      shiftBotanicalColorHex(0x9e3324, genome.hueShiftDeg * 0.5, 0.01, 0, genome.warmCoolBias),
      'autumn'
    );
    const orangeMid = enforceHarmoniousBotanicalHex(
      shiftBotanicalColorHex(0xc45e24, genome.hueShiftDeg * 0.5, 0.02, 0.01, genome.warmCoolBias),
      'autumn'
    );
    const goldTop = enforceHarmoniousBotanicalHex(
      shiftBotanicalColorHex(0xdca23c, genome.hueShiftDeg * 0.45, 0.01, 0.02, genome.warmCoolBias),
      'autumn'
    );

    const tierPalettes = [
      {
        midHex: crimsonMid,
        sunlitHex: orangeMid,
        shadowHex: enforceHarmoniousBotanicalHex(bakeChiaroscuroShadeHex(crimsonMid, 0.38, 0.02), 'autumn'),
      },
      {
        midHex: orangeMid,
        sunlitHex: goldTop,
        shadowHex: enforceHarmoniousBotanicalHex(bakeChiaroscuroShadeHex(crimsonMid, 0.38, 0.02), 'autumn'),
        accentHex: goldTop,
        accentProb: 0.18,
      },
      {
        midHex: lerpRgbHex(orangeMid, goldTop, 0.55),
        sunlitHex: enforceHarmoniousBotanicalHex(shiftBotanicalColorHex(0xe6c468, genome.hueShiftDeg * 0.3, -0.02, 0, 0), 'autumn'),
        shadowHex: enforceHarmoniousBotanicalHex(bakeChiaroscuroShadeHex(orangeMid, 0.38, 0.02), 'autumn'),
      },
    ];

    const crV = genome.crownRadiusM / vs;
    const forks = rng.int(4, 6);
    for (let i = 0; i < forks; i++) {
      const az = (i / forks) * Math.PI * 2.0 + rng.range(-0.32, 0.32);
      const tierIdx = i % 3;
      const reach = crV * rng.range(0.55, 0.94);
      const endY = hV * (0.54 + tierIdx * 0.14 + rng.range(-0.04, 0.06));
      const endX = leanX + Math.cos(az) * reach;
      const endZ = leanZ + Math.sin(az) * reach;

      canvas.drawCurvedLimb(
        [leanX, forkYV, leanZ],
        [leanX + Math.cos(az) * reach * 0.45, lerp(forkYV, endY, 0.55), leanZ + Math.sin(az) * reach * 0.45],
        [endX, endY, endZ],
        Math.max(1.0, diamV * 0.48),
        1.0,
        genome.barkPalette
      );

      canvas.stampFoliageCluster(
        endX,
        endY + 1.0,
        endZ,
        crV * rng.range(0.42, 0.56),
        hV * rng.range(0.11, 0.16),
        crV * rng.range(0.42, 0.56),
        tierPalettes[tierIdx],
        { treeHeightV: hV, airyPorosity: 0.15 }
      );
    }

    // Flame spire crown crest
    canvas.stampFoliageCluster(
      leanX + rng.range(-1.2, 1.2),
      hV * 0.88,
      leanZ + rng.range(-1.2, 1.2),
      crV * 0.48,
      hV * 0.15,
      crV * 0.48,
      tierPalettes[2],
      { treeHeightV: hV, airyPorosity: 0.14 }
    );
  }
}

/* ----------------------------------------------------------------------------
 * 7. BlossomSakuraJacarandaTree (落樱/蓝花楹古树)
 *    Crooked dark-umber limbs lifting billowing soft sakura-pink or misty
 *    jacaranda-violet blossom clouds, plus fallen petals at the root collar.
 * -------------------------------------------------------------------------- */
export class BlossomSakuraJacarandaTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.BLOSSOM_SAKURA_JACARANDA,
      name: '落樱春梨古树',
      nameEn: 'Mountain Sakura & Spring Pear Blossom Tree',
      crownArchetype: 'cloud_blossom',
      baseHeightM: 6.8,
      minHeightM: 3.6,
      maxHeightM: 13.0,
      trunkVoxelRange: [2, 4],
      taperRange: [0.42, 0.62],
      leanDegRange: [10, 26],
      crownAspect: { widthToHeight: 0.86 },
      barkBasePalette: [0x332621, 0x261b17, 0x42312b],
      foliageBasePalette: {
        sunlit: 0xf3e1e4,
        mid: 0xcca0a8,
        accent: 0xfaf2f0,
        paletteRole: 'blossom',
        accentRole: 'blossom',
      },
      tags: ['blossom', 'sakura', 'jacaranda', 'pear_blossom', 'sacred_lake', 'ornamental'],
      lore: '曲折深褐古枝横向舒展，托起低饱和度柔粉山樱与暖白春梨花云冠，微风拂过落英缤纷。',
    });
  }

  selectBaseFoliagePalette(rng, options = {}) {
    const isIvoryPearBlossom =
      options.blossomVariant === 'pear' ||
      options.blossomVariant === 'jacaranda' ||
      (options.blossomVariant !== 'sakura' && rng.next() < 0.46);
    if (isIvoryPearBlossom) {
      return {
        sunlit: 0xf2ece1,
        mid: 0xc9b2a3,
        accent: 0x859972,
        paletteRole: 'blossom',
        accentRole: 'foliage',
        subVariant: 'ivory_pear_blossom',
      };
    }
    return {
      sunlit: 0xf3e0e3,
      mid: 0xc99ca4,
      accent: 0xf9f1ef,
      paletteRole: 'blossom',
      accentRole: 'blossom',
      subVariant: 'pale_mountain_sakura',
    };
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.3 || env.corruption > 0.4 || env.elevation > 10.5) return 0.02;
    const bonus = Math.max(env.sacredGroveFactor * 3.5, env.settlementFactor * 2.8, env.riverFactor * 1.8, 0.6);
    return bonus * (env.temperature >= 0.38 ? 1.5 : 0.3);
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x707);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = genome.trunkDiameterVoxels;
    const forkYV = hV * 0.38;

    const leanX = Math.cos(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV * 1.15;
    const leanZ = Math.sin(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV * 1.15;

    canvas.drawButtressRoots(diamV * 0.55, 4, diamV + 2.0, 3.2, genome.barkPalette);
    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS + 1, 0],
      [leanX * 0.4 - 1.0, forkYV * 0.55, leanZ * 0.4 + 1.0],
      [leanX, forkYV, leanZ],
      diamV + 0.3,
      Math.max(1.3, diamV * 0.58),
      genome.barkPalette,
      { ridgeCount: 4 }
    );

    const pal = {
      midHex: genome.midCrownHex,
      sunlitHex: genome.sunlitCrownHex,
      shadowHex: genome.shadowCrownHex,
      accentHex: genome.accentHex,
      accentProb: 0.22,
    };

    const crV = genome.crownRadiusM / vs;
    const boughs = rng.int(4, 6);
    for (let i = 0; i < boughs; i++) {
      const az = (i / boughs) * Math.PI * 2.0 + rng.range(-0.35, 0.35);
      const reach = crV * rng.range(0.65, 1.05);
      const endY = hV * rng.range(0.58, 0.86);
      const endX = leanX + Math.cos(az) * reach;
      const endZ = leanZ + Math.sin(az) * reach;

      canvas.drawCurvedLimb(
        [leanX, forkYV, leanZ],
        [leanX + Math.cos(az + 0.3) * reach * 0.55, lerp(forkYV, endY, 0.68), leanZ + Math.sin(az + 0.3) * reach * 0.55],
        [endX, endY, endZ],
        Math.max(1.1, diamV * 0.48),
        1.0,
        genome.barkPalette
      );

      // Broad cloud-like blossom layer + delicate hanging blossom tassels
      const rx = crV * rng.range(0.46, 0.62);
      const ry = hV * rng.range(0.11, 0.16);
      canvas.stampFoliageCluster(endX, endY + 1.0, endZ, rx, ry, rx, pal, {
        treeHeightV: hV,
        airyPorosity: 0.14,
      });

      for (let t = 0; t < 2; t++) {
        const tx = endX + rng.range(-rx * 0.5, rx * 0.5);
        const tz = endZ + rng.range(-rx * 0.5, rx * 0.5);
        canvas.stampHangingStrand(tx, endY - 0.5, tz, rng.int(2, 4), 0, 0, genome.midCrownHex, genome.sunlitCrownHex);
      }
    }

    canvas.stampFoliageCluster(leanX, hV * 0.86, leanZ, crV * 0.56, hV * 0.14, crV * 0.56, pal, {
      treeHeightV: hV,
      airyPorosity: 0.12,
    });
  }
}

/* ----------------------------------------------------------------------------
 * 8. CharredVolcanicDeadwoodTree (火山焦黑枯木 / volcanic_charred_snag)
 *    Leafless jagged lightning-split charcoal-brown snag with dark ash-grey
 *    crust and sparse charred cinder twigs (zero bright orange crowns or green vines!).
 * -------------------------------------------------------------------------- */
export class CharredVolcanicDeadwoodTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.CHARRED_VOLCANIC_DEADWOOD,
      name: '火山焦黑枯木',
      nameEn: 'Charred Volcanic Deadwood',
      crownArchetype: 'charred_snag',
      baseHeightM: 6.0,
      minHeightM: 3.1,
      maxHeightM: 11.8,
      trunkVoxelRange: [2, 5],
      taperRange: [0.35, 0.58],
      leanDegRange: [8, 28],
      crownAspect: { widthToHeight: 0.46 },
      barkBasePalette: [0x1c1817, 0x292220, 0x131010],
      foliageBasePalette: {
        sunlit: 0x3d3532,
        mid: 0x26201e,
        accent: 0x4f3830,
        emissive: null,
      },
      tags: ['volcanic', 'volcanic_charred_snag', 'deadwood', 'charred', 'cinder_crown', 'hostile'],
      lore: '活火山与烬冠裂谷中雷击火焚的焦炭黑褐枯木，狰狞分叉的炭化枝干寸叶不生，仅余少量暗灰褐余烬枯枝。',
    });
  }

  selectBaseFoliagePalette(rng) {
    const isAshBrown = rng.next() < 0.5;
    return {
      sunlit: isAshBrown ? 0x423a36 : 0x383234,
      mid: isAshBrown ? 0x292320 : 0x221e20,
      accent: 0x4f3830,
      emissive: null,
      barkOverride: isAshBrown
        ? [0x211b19, 0x2e2623, 0x161211]
        : [0x1a1719, 0x262123, 0x110f11],
      maxSrgbSat: 0.24,
      maxSrgbVal: 0.30,
      subVariant: 'volcanic_charred_snag',
    };
  }

  evaluateHabitatAffinity(env) {
    return env.volcanicFactor >= 0.30 ? env.volcanicFactor * 40.0 : env.corruption > 0.65 ? 2.4 : 0.01;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x808);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = genome.trunkDiameterVoxels;
    const splitYV = hV * rng.range(0.42, 0.62);

    const leanX = Math.cos(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * splitYV;
    const leanZ = Math.sin(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * splitYV;

    canvas.drawButtressRoots(diamV * 0.6, rng.int(4, 6), diamV + 2.2, 3.8, genome.barkPalette, {
      ashTopHex: 0x3b3533,
    });

    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS + 1, 0],
      [leanX * 0.45 + rng.range(-1.0, 1.0), splitYV * 0.52, leanZ * 0.45 + rng.range(-1.0, 1.0)],
      [leanX, splitYV, leanZ],
      diamV + 0.5,
      Math.max(1.4, diamV * 0.58),
      genome.barkPalette,
      { ridgeCount: 5, ashTopHex: 0x3e3836 }
    );

    // Jagged splintered charcoal claw limbs & sparse dark grey-brown cinder dead twigs (zero leaf puffs!)
    const cinderTwigPalette = [genome.midCrownHex, genome.sunlitCrownHex, genome.accentHex || 0x4a352e];
    const claws = rng.int(3, 5);
    const reachBase = (genome.crownRadiusM / vs) * 0.92;
    for (let i = 0; i < claws; i++) {
      const az = (i / claws) * Math.PI * 2.0 + rng.range(-0.4, 0.4);
      const reach = reachBase * rng.range(0.55, 1.05);
      const endY = i === 0 ? hV : hV * rng.range(0.65, 0.95);
      const endX = leanX + Math.cos(az) * reach;
      const endZ = leanZ + Math.sin(az) * reach;
      const elbowX = leanX + Math.cos(az - 0.35) * reach * 0.58;
      const elbowZ = leanZ + Math.sin(az - 0.35) * reach * 0.58;
      const elbowY = lerp(splitYV, endY, 0.52);

      canvas.drawCurvedLimb(
        [leanX, splitYV * rng.range(0.82, 1.0), leanZ],
        [elbowX, elbowY, elbowZ],
        [endX, endY, endZ],
        Math.max(1.2, diamV * 0.48),
        1.0,
        genome.barkPalette,
        { ashTopHex: 0x403a38 }
      );

      // Sparse dark grey-brown / warm-ash dead ember twigs branching off the charred boughs
      const subTwigCount = rng.next() < 0.80 ? rng.int(1, 2) : 0;
      for (let st = 0; st < subTwigCount; st++) {
        const twigAz = az + (st === 0 ? 1 : -1) * rng.range(0.45, 1.05);
        const anchorT = st === 0 ? 0.52 : 0.78;
        const bx = lerp(leanX, endX, anchorT);
        const by = lerp(splitYV, endY, anchorT);
        const bz = lerp(leanZ, endZ, anchorT);
        canvas.drawCurvedLimb(
          [bx, by, bz],
          [bx + Math.cos(twigAz) * 1.5, by + 1.5, bz + Math.sin(twigAz) * 1.5],
          [bx + Math.cos(twigAz) * 2.8, by + rng.range(2.0, 4.0), bz + Math.sin(twigAz) * 2.8],
          1.05,
          0.85,
          cinderTwigPalette
        );
      }
    }
  }
}

/* ----------------------------------------------------------------------------
 * 9. BlightedTwistedSwampTree (幽暗腐化鬼柳枯柏 / corrupted_blight_willow)
 *    Pale bone grey-brown or deep charcoal trunk, high-arched aerial stilt roots,
 *    and low-saturation somber dark grey-purple, withered dark moss murky green,
 *    and grey-brown deadwood drooping strands (zero bright orange or neon cyan!).
 * -------------------------------------------------------------------------- */
export class BlightedTwistedSwampTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.BLIGHTED_TWISTED_SWAMP,
      name: '幽暗腐化鬼柳枯柏',
      nameEn: 'Blighted Twisted Swamp Cypress',
      crownArchetype: 'blighted_weeping',
      baseHeightM: 6.9,
      minHeightM: 3.7,
      maxHeightM: 13.4,
      trunkVoxelRange: [2, 5],
      taperRange: [0.36, 0.56],
      leanDegRange: [12, 30],
      crownAspect: { widthToHeight: 0.70 },
      barkBasePalette: [0x58524c, 0x423e39, 0x262426],
      foliageBasePalette: {
        sunlit: 0x3e3745,
        mid: 0x2b362f,
        accent: 0x453f3b,
        emissive: null,
      },
      tags: ['swamp', 'corrupted', 'corrupted_blight_willow', 'undead_blight', 'aerial_roots'],
      lore: '黑沼与亡灵天灾暗域中的阴郁枯柳怪柏，苍白枯骨灰褐或深炭黑躯干盘曲拱起，垂落低饱和度暗灰紫、枯苔墨绿与灰褐枯枝。',
    });
  }

  selectBaseFoliagePalette(rng) {
    const paleBoneTrunk = rng.next() < 0.56;
    const barkOverride = paleBoneTrunk
      ? [0x5e5851, 0x4a4540, 0x6d675f] // Pale weathered bone grey-brown
      : [0x242225, 0x1a181b, 0x312e32]; // Deep charcoal bog-black

    const roll = rng.next();
    if (roll < 0.40) {
      // Somber low-saturation dark grey-purple shroud + withered grey-brown twigs
      return {
        sunlit: 0x463e4d,
        mid: 0x322b38,
        accent: 0x453f3b,
        emissive: null,
        barkOverride,
        maxSrgbSat: 0.24,
        maxSrgbVal: 0.34,
        subVariant: 'somber_ash_purple',
      };
    }
    if (roll < 0.76) {
      // Withered dark moss murky green + somber ash-violet undertones
      return {
        sunlit: 0x39463c,
        mid: 0x27332b,
        accent: 0x3d3840,
        emissive: null,
        barkOverride,
        maxSrgbSat: 0.24,
        maxSrgbVal: 0.33,
        subVariant: 'withered_murky_moss',
      };
    }
    // Ashen grey-brown withered branches & dead swamp moss
    return {
      sunlit: 0x48423d,
      mid: 0x332f2b,
      accent: 0x2c362f,
      emissive: null,
      barkOverride,
      maxSrgbSat: 0.22,
      maxSrgbVal: 0.33,
      subVariant: 'ashen_withered_bough',
    };
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor >= 0.35) return 0.0;
    const blightScore = env.corruption * 8.5 + (env.moisture > 0.76 && env.elevation < 4.5 ? 2.4 : 0.0);
    return Math.max(0.01, blightScore);
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x909);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = genome.trunkDiameterVoxels;
    const stiltTopY = Math.min(9.0, hV * 0.28);

    // High-arched aerial stilt roots lifting the trunk over bog mire!
    canvas.drawButtressRoots(
      diamV * 0.65,
      rng.int(5, 7),
      diamV + rng.range(3.0, 5.2),
      stiltTopY,
      genome.barkPalette,
      { archedStilts: true, baseAzimuth: rng.range(0, 6.28) }
    );

    const leanX = Math.cos(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * hV * 0.42;
    const leanZ = Math.sin(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * hV * 0.42;
    const twistMidX = leanX * 0.4 + Math.cos(genome.sCurvePhase) * 2.4;
    const twistMidZ = leanZ * 0.4 + Math.sin(genome.sCurvePhase) * 2.4;

    canvas.drawCurvedLimb(
      [0, stiltTopY * 0.45, 0],
      [twistMidX, hV * 0.48, twistMidZ],
      [leanX, hV * 0.72, leanZ],
      diamV + 0.4,
      Math.max(1.2, diamV * 0.48),
      genome.barkPalette,
      { ridgeCount: 5, twistRate: 1.35 }
    );

    const pal = {
      midHex: genome.midCrownHex,
      sunlitHex: genome.sunlitCrownHex,
      shadowHex: genome.shadowCrownHex,
      accentHex: genome.accentHex,
      accentProb: 0.14,
    };

    const crV = genome.crownRadiusM / vs;
    const limbs = rng.int(4, 6);
    const tipTwigHex = genome.accentHex || 0x3f3a36;
    for (let i = 0; i < limbs; i++) {
      const az = (i / limbs) * Math.PI * 2.0 + rng.range(-0.4, 0.4);
      const reach = crV * rng.range(0.60, 1.04);
      const endY = hV * rng.range(0.62, 0.92);
      const endX = leanX + Math.cos(az) * reach;
      const endZ = leanZ + Math.sin(az) * reach;

      canvas.drawCurvedLimb(
        [lerp(twistMidX, leanX, 0.7), hV * rng.range(0.55, 0.72), lerp(twistMidZ, leanZ, 0.7)],
        [leanX + Math.cos(az - 0.4) * reach * 0.55, endY + 1.8, leanZ + Math.sin(az - 0.4) * reach * 0.55],
        [endX, endY - 1.0, endZ],
        Math.max(1.1, diamV * 0.44),
        1.0,
        genome.barkPalette
      );

      // Tattered sparse somber swamp foliage shroud (porous irregular clusters, never solid bright balls)
      canvas.stampFoliageCluster(endX, endY, endZ, crV * 0.38, hV * 0.085, crV * 0.38, pal, {
        treeHeightV: hV,
        airyPorosity: 0.42,
      });

      // Somber drooping withered moss & deadwood twig curtains (matte low-saturation, zero neon emissive!)
      const mossCount = rng.int(2, 4);
      for (let m = 0; m < mossCount; m++) {
        const mx = lerp(leanX, endX, rng.range(0.45, 1.0));
        const mz = lerp(leanZ, endZ, rng.range(0.45, 1.0));
        const drop = rng.int(4, Math.max(5, Math.round(hV * 0.28)));
        canvas.stampHangingStrand(
          mx,
          endY - 0.8,
          mz,
          drop,
          rng.range(-0.8, 0.8),
          rng.range(-0.8, 0.8),
          genome.shadowCrownHex,
          tipTwigHex,
          MAT_MATTE,
          null
        );
      }
    }
  }
}

/* ----------------------------------------------------------------------------
 * 10. CoastalSaltCypressPalmTree (海岸防风柏/海湾椰风树)
 *     Sea-breeze curved resilient trunk with radiating pinnate coastal palm
 *     fronds (& coconuts) or wind-flagged salt-cypress sprays for ocean beaches!
 * -------------------------------------------------------------------------- */
export class CoastalSaltCypressPalmTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.COASTAL_SALT_CYPRESS_PALM,
      name: '海岸防风柏椰风树',
      nameEn: 'Coastal Salt-Cypress & Bay Palm',
      crownArchetype: 'coastal_frond',
      baseHeightM: 7.8,
      minHeightM: 4.2,
      maxHeightM: 15.2,
      trunkVoxelRange: [1, 3],
      taperRange: [0.55, 0.78],
      leanDegRange: [16, 38],
      crownAspect: { widthToHeight: 0.66 },
      barkBasePalette: [0x8a7256, 0x735d44, 0x9e8568],
      foliageBasePalette: {
        sunlit: 0x78a13e,
        mid: 0x43732a,
        accent: 0x754922,
        accentRole: 'autumn',
      },
      tags: ['coastal', 'ocean_beach', 'palm', 'salt_cypress'],
      lore: '迎着南部海风优雅弯弧的韧木躯干与羽状海滨冠叶，随涛声摇曳于金色沙滩与礁石海湾之间。',
    });
  }

  evaluateHabitatAffinity(env) {
    if (env.elevation > 7.5 || env.temperature < 0.36) return 0.01;
    return env.coastalFactor > 0.2 ? env.coastalFactor * 8.5 : 0.03;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0xa0a);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = genome.trunkDiameterVoxels;

    const az = genome.leanAzimuthRad;
    const cosA = Math.cos(az);
    const sinA = Math.sin(az);
    const sweep = Math.sin(genome.leanAngleRad) * hV * 0.85;

    const crownX = cosA * sweep;
    const crownZ = sinA * sweep;
    const crownY = hV * 0.86;

    // Swollen sandy root bulb + ringed sweeping palm/cypress trunk
    canvas.drawButtressRoots(diamV * 0.6, 4, diamV + 1.4, 2.5, genome.barkPalette);
    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS + 1, 0],
      [cosA * sweep * 0.68, crownY * 0.42, sinA * sweep * 0.68],
      [crownX, crownY, crownZ],
      diamV + 0.4,
      Math.max(1.1, diamV * 0.65),
      genome.barkPalette,
      { birchEyes: true, birchEyeHex: bakeChiaroscuroShadeHex(genome.barkHex, 0.68, 0.02) }
    );

    // Cluster of coconuts / sea-cones nestled under the frond crown heart
    const nutHex = genome.accentHex || 0x6b3e1a;
    for (let c = 0; c < 4; c++) {
      const ca = (c / 4) * Math.PI * 2.0 + 0.4;
      canvas.setV(crownX + Math.cos(ca) * 1.1, crownY - 1.0, crownZ + Math.sin(ca) * 1.1, nutHex, MAT_MATTE, false);
    }

    // 8~11 Arching pinnate palm fronds with drooping side leaflets!
    const frondCount = rng.int(8, 11);
    const frondLenBase = (genome.crownRadiusM / vs) * 1.18;
    for (let f = 0; f < frondCount; f++) {
      const fAng = (f / frondCount) * Math.PI * 2.0 + rng.range(-0.18, 0.18);
      const isUpper = (f & 1) === 0;
      const fLen = frondLenBase * rng.range(0.82, 1.14);
      const rise = isUpper ? hV * 0.14 : hV * 0.06;
      const droop = isUpper ? fLen * 0.34 : fLen * 0.56;

      const fCos = Math.cos(fAng);
      const fSin = Math.sin(fAng);
      const perpX = -fSin;
      const perpZ = fCos;

      const steps = Math.max(5, Math.ceil(fLen * 1.25));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const px = crownX + fCos * fLen * u;
        const pz = crownZ + fSin * fLen * u;
        const py = crownY + Math.sin(u * Math.PI * 0.72) * rise - u * u * droop;

        const spineCol = u < 0.35 ? genome.midCrownHex : lerpRgbHex(genome.midCrownHex, genome.sunlitCrownHex, u);
        canvas.setV(px, py, pz, spineCol, MAT_MATTE, false);

        // Pinnate side leaflets hanging gracefully off the frond midrib
        if (u >= 0.18 && u <= 0.94) {
          const wingSpan = Math.sin(u * Math.PI) * 2.4;
          const wSteps = Math.max(1, Math.round(wingSpan));
          for (let w = 1; w <= wSteps; w++) {
            const leafCol = w === wSteps ? genome.shadowCrownHex : lerpRgbHex(genome.midCrownHex, genome.sunlitCrownHex, 0.5 * (1 - w / (wSteps + 1)));
            canvas.setV(px + perpX * w, py - w * 0.65, pz + perpZ * w, leafCol, MAT_MATTE, true);
            canvas.setV(px - perpX * w, py - w * 0.65, pz - perpZ * w, leafCol, MAT_MATTE, true);
          }
        }
      }
    }
  }
}

/* ----------------------------------------------------------------------------
 * 11. PlateauFlatAcaciaTree (高原平顶金合欢/疏林树)
 *     Tall lean Y-forking trunk holding up razor-distinct wide flat-topped
 *     umbrella canopy wafers across faulted plateaus & golden badlands!
 * -------------------------------------------------------------------------- */
export class PlateauFlatAcaciaTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.PLATEAU_FLAT_ACACIA,
      name: '高原平顶金合欢',
      nameEn: 'Plateau Flat-Top Acacia',
      crownArchetype: 'flat_umbrella',
      baseHeightM: 7.6,
      minHeightM: 4.2,
      maxHeightM: 14.8,
      trunkVoxelRange: [1, 4],
      taperRange: [0.42, 0.64],
      leanDegRange: [8, 22],
      crownAspect: { widthToHeight: 1.06 },
      barkBasePalette: [0x5e452d, 0x4a3522, 0x73563a],
      foliageBasePalette: {
        sunlit: 0x8e9e3a,
        mid: 0x596e28,
      },
      tags: ['plateau', 'savanna', 'acacia', 'flat_umbrella', 'arid'],
      lore: '断层高原与荒原上的标志性乔木，高挑斜分枝干如伞骨般撑起宽阔平展的水平层云树冠。',
    });
  }

  evaluateHabitatAffinity(env) {
    if (env.moisture > 0.62 || env.temperature < 0.42 || env.volcanicFactor > 0.45) return 0.03;
    const dryWarm = (1.0 - env.moisture) * env.temperature * 5.2;
    const plateauBonus = env.elevation >= 4.5 && env.elevation <= 13.0 ? 1.8 : 0.8;
    return dryWarm * plateauBonus;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0xb0b);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = genome.trunkDiameterVoxels;
    const forkYV = hV * rng.range(0.45, 0.58);

    const leanX = Math.cos(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV;
    const leanZ = Math.sin(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV;

    canvas.drawButtressRoots(diamV * 0.5, 4, diamV + 1.6, 2.8, genome.barkPalette);
    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS + 1, 0],
      [leanX * 0.45, forkYV * 0.5, leanZ * 0.45],
      [leanX, forkYV, leanZ],
      diamV,
      Math.max(1.2, diamV * 0.58),
      genome.barkPalette
    );

    const pal = {
      midHex: genome.midCrownHex,
      sunlitHex: genome.sunlitCrownHex,
      shadowHex: genome.shadowCrownHex,
    };

    // 2~3 Wide diagonal Y-struts supporting crisp flat-topped horizontal umbrella wafers!
    const crV = genome.crownRadiusM / vs;
    const decks = rng.int(2, 3);
    for (let d = 0; d < decks; d++) {
      const az = genome.leanAzimuthRad + d * 2.15 + rng.range(-0.35, 0.35);
      const deckSpread = d === 0 ? crV * 0.22 : crV * rng.range(0.52, 0.78);
      const deckY = d === 0 ? hV * 0.92 : hV * rng.range(0.76, 0.86);
      const dx = leanX + Math.cos(az) * deckSpread;
      const dz = leanZ + Math.sin(az) * deckSpread;
      const plateRad = d === 0 ? crV * 0.88 : crV * rng.range(0.56, 0.72);

      // Diagonal umbrella rib struts radiating to the flat canopy underside
      for (let rib = 0; rib < 3; rib++) {
        const rAng = az + (rib - 1) * 0.85;
        const rxEnd = dx + Math.cos(rAng) * plateRad * 0.55;
        const rzEnd = dz + Math.sin(rAng) * plateRad * 0.55;
        canvas.drawCurvedLimb(
          [leanX, forkYV, leanZ],
          [lerp(leanX, rxEnd, 0.5), lerp(forkYV, deckY - 1.2, 0.48), lerp(leanZ, rzEnd, 0.5)],
          [rxEnd, deckY - 1.0, rzEnd],
          Math.max(1.0, diamV * 0.45),
          1.0,
          genome.barkPalette
        );
      }

      // Razor-flat horizontal acacia canopy plate (wide XZ, thin wafer Y = 1.6..2.4 voxels!)
      canvas.stampFoliageCluster(
        dx,
        deckY,
        dz,
        Math.max(3.5, plateRad),
        Math.max(1.6, hV * 0.065),
        Math.max(3.5, plateRad * 0.92),
        pal,
        { treeHeightV: hV, flatTop: true, flatBottom: true, airyPorosity: 0.10 }
      );
    }
  }
}

/* ----------------------------------------------------------------------------
 * 12. OrchardFruitBearingTree (庄园结实果木)
 *     Compact, rounded, friendly orchard crown studded on outer boughs with
 *     ruby-red apples or golden pears around villages & farmsteads.
 * -------------------------------------------------------------------------- */
export class OrchardFruitBearingTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.ORCHARD_FRUIT_BEARING,
      name: '庄园结实果木',
      nameEn: 'Orchard Fruit-Bearing Tree',
      crownArchetype: 'round_orchard',
      baseHeightM: 4.6,
      minHeightM: 2.5,
      maxHeightM: 7.4,
      trunkVoxelRange: [1, 3],
      taperRange: [0.50, 0.72],
      leanDegRange: [3, 12],
      crownAspect: { widthToHeight: 0.78 },
      barkBasePalette: [0x593e28, 0x47301e, 0x6b4c33],
      foliageBasePalette: {
        sunlit: 0x73a338,
        mid: 0x457523,
        accent: 0xb53828,
        accentRole: 'fruit_accent',
      },
      tags: ['orchard', 'fruit', 'apple', 'pear', 'pastoral'],
      lore: '农庄与田园村落周边精心修剪的低矮果木，圆润浓绿的枝头挂满红润苹果或金黄秋梨。',
    });
  }

  selectBaseFoliagePalette(rng, options = {}) {
    const isGoldenPear = options.fruitType === 'pear' || (options.fruitType !== 'apple' && rng.next() < 0.42);
    return {
      sunlit: 0x74a639,
      mid: 0x457523,
      accent: isGoldenPear ? 0xd48e2c : 0xb53828,
      paletteRole: 'foliage',
      accentRole: 'fruit_accent',
      subVariant: isGoldenPear ? 'golden_pear' : 'crimson_apple',
    };
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.25 || env.corruption > 0.35 || env.elevation > 10.0) return 0.01;
    return env.settlementFactor > 0.15 ? env.settlementFactor * 7.5 : 0.22;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0xc0c);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = genome.trunkDiameterVoxels;
    const forkYV = hV * 0.36;

    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS + 2, 0],
      [rng.range(-0.5, 0.5), forkYV * 0.5, rng.range(-0.5, 0.5)],
      [0, forkYV, 0],
      diamV,
      Math.max(1.0, diamV * 0.65),
      genome.barkPalette
    );

    const pal = {
      midHex: genome.midCrownHex,
      sunlitHex: genome.sunlitCrownHex,
      shadowHex: genome.shadowCrownHex,
      accentHex: genome.accentHex,
      accentProb: 0.085, // Ripe apples / golden pears dotting outer foliage!
    };

    const crV = genome.crownRadiusM / vs;
    const limbs = rng.int(3, 5);
    for (let i = 0; i < limbs; i++) {
      const az = (i / limbs) * Math.PI * 2.0 + rng.range(-0.3, 0.3);
      const reach = crV * rng.range(0.45, 0.72);
      const endY = hV * rng.range(0.62, 0.78);
      const endX = Math.cos(az) * reach;
      const endZ = Math.sin(az) * reach;

      canvas.drawCurvedLimb([0, forkYV, 0], [endX * 0.5, lerp(forkYV, endY, 0.55), endZ * 0.5], [endX, endY, endZ], Math.max(1.0, diamV * 0.5), 1.0, genome.barkPalette);
      canvas.stampFoliageCluster(endX, endY + 0.6, endZ, crV * 0.52, hV * 0.20, crV * 0.52, pal, {
        treeHeightV: hV,
        airyPorosity: 0.10,
      });

      // Distinct hanging fruit cluster under outer bough rim
      const fx = Math.round(endX * 1.18);
      const fz = Math.round(endZ * 1.18);
      const fy = Math.round(endY - 0.8);
      if (fy >= 3 && genome.accentHex) {
        canvas.setV(fx, fy, fz, genome.accentHex, MAT_MATTE, true);
      }
    }

    canvas.stampFoliageCluster(0, hV * 0.78, 0, crV * 0.58, hV * 0.22, crV * 0.58, pal, {
      treeHeightV: hV,
      airyPorosity: 0.09,
    });
  }
}

/* ----------------------------------------------------------------------------
 * 13. ColossalElvenWorldBoughTree (翠环圣林巨冠母树)
 *     6~8 voxels thick multi-person-embrace spiraling trunk, sweeping root
 *     buttresses, soaring cathedral canopy & luminescent moon-shadow vines!
 * -------------------------------------------------------------------------- */
export class ColossalElvenWorldBoughTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.COLOSSAL_ELVEN_WORLD_BOUGH,
      name: '翠环圣林巨冠母树',
      nameEn: 'Colossal Elven World-Bough Mother Tree',
      crownArchetype: 'colossal_bough',
      baseHeightM: 16.4,
      minHeightM: 11.2,
      maxHeightM: 21.8,
      trunkVoxelRange: [6, 8], // Strictly 6~8 voxels thick monumental trunk!
      taperRange: [0.54, 0.72],
      leanDegRange: [2, 9],
      crownAspect: { widthToHeight: 0.84 },
      barkBasePalette: [0x4f3a28, 0x3d2c1e, 0x634a35],
      foliageBasePalette: {
        sunlit: 0x7ea663,
        mid: 0x336137,
        accent: 0xc9b466,
        emissive: 0xcfd4a6,
        paletteRole: 'foliage',
        accentRole: 'autumn',
      },
      tags: ['world_tree', 'elven', 'druid', 'colossal', 'luminescent_vines'],
      lore: '需数人合抱的六至八格巨型盘旋古干直入云霄，遮天翡翠华盖间垂落着散发月影柔光的灵藤。',
    });
  }

  computePhysicalHeightM(_heightMultiplier, uAge) {
    return lerp(11.5, 21.8, uAge);
  }

  computeBranchCount(_uAge, rng) {
    return rng.int(5, 7);
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.2 || env.corruption > 0.3) return 0.0;
    return env.sacredGroveFactor > 0.2 ? env.sacredGroveFactor * 8.0 : env.moisture > 0.56 && env.temperature > 0.4 ? 0.32 : 0.02;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0xd0d);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = clamp(genome.trunkDiameterVoxels, 6, 8);
    const forkYV = hV * 0.48;

    // Monumental sweeping root buttresses (6~9 root arch fins)
    canvas.drawButtressRoots(
      diamV * 0.58,
      rng.int(6, 9),
      diamV * 1.15 + rng.range(3.5, 6.0),
      Math.min(12.0, forkYV * 0.46),
      genome.barkPalette,
      { ridgeCount: 8, archedStilts: true, baseAzimuth: rng.range(0, 6.28) }
    );

    const leanX = Math.cos(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV;
    const leanZ = Math.sin(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV;

    // Spiraling deeply-furrowed 6~8 voxel thick trunk
    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS + 1, 0],
      [leanX * 0.5 + 0.8, forkYV * 0.52, leanZ * 0.5 - 0.8],
      [leanX, forkYV, leanZ],
      diamV + 0.8,
      diamV * genome.taperRatio,
      genome.barkPalette,
      { ridgeCount: 8, twistRate: 0.78 }
    );

    const pal = {
      midHex: genome.midCrownHex,
      sunlitHex: genome.sunlitCrownHex,
      shadowHex: genome.shadowCrownHex,
      accentHex: genome.accentHex,
      accentProb: 0.05,
    };

    const crV = genome.crownRadiusM / vs;
    for (let i = 0; i < genome.branchCount; i++) {
      const az = genome.branchAzimuths[i];
      const reach = crV * rng.range(0.66, 1.02);
      const startY = forkYV * rng.range(0.84, 1.02);
      const endY = hV * rng.range(0.68, 0.90);
      const endX = leanX + Math.cos(az) * reach;
      const endZ = leanZ + Math.sin(az) * reach;

      canvas.drawCurvedLimb(
        [leanX, startY, leanZ],
        [leanX + Math.cos(az + 0.22) * reach * 0.54, lerp(startY, endY, 0.65) + 1.5, leanZ + Math.sin(az + 0.22) * reach * 0.54],
        [endX, endY, endZ],
        Math.max(2.2, diamV * 0.48),
        1.4,
        genome.barkPalette,
        { ridgeCount: 4 }
      );

      const rx = crV * rng.range(0.42, 0.56);
      const ry = hV * rng.range(0.12, 0.17);
      canvas.stampFoliageCluster(endX, endY + 1.4, endZ, rx, ry, rx, pal, {
        treeHeightV: hV,
        airyPorosity: 0.11,
      });

      // Luminescent Moon-Shadow Vines (发光月影藤蔓) hanging gracefully below great boughs
      const vineCount = rng.int(2, 3);
      for (let v = 0; v < vineCount; v++) {
        const vx = lerp(leanX, endX, rng.range(0.45, 0.95)) + rng.range(-1.5, 1.5);
        const vz = lerp(leanZ, endZ, rng.range(0.45, 0.95)) + rng.range(-1.5, 1.5);
        const drop = rng.int(5, Math.max(7, Math.round(hV * 0.22)));
        canvas.stampHangingStrand(
          vx,
          endY - 0.6,
          vz,
          drop,
          0,
          0,
          genome.midCrownHex,
          genome.sunlitCrownHex,
          MAT_MATTE,
          genome.emissiveHex || 0xcfd4a6
        );
      }
    }

    // Soaring cathedral crown dome
    canvas.drawCurvedLimb([leanX, forkYV, leanZ], [leanX, hV * 0.68, leanZ], [leanX, hV * 0.84, leanZ], diamV * 0.46, 1.5, genome.barkPalette);
    canvas.stampFoliageCluster(leanX, hV * 0.87, leanZ, crV * 0.64, hV * 0.16, crV * 0.64, pal, {
      treeHeightV: hV,
      airyPorosity: 0.10,
    });
  }
}

/* ----------------------------------------------------------------------------
 * 14. SubalpineLarchTree (亚高山金叶落叶松)
 *     Radiant autumn-winter golden-needle conifer with airy tiered horizontal-
 *     to-upturned whorls on subalpine mountain slopes & glacial lakeshores.
 * -------------------------------------------------------------------------- */
export class SubalpineLarchTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.SUBALPINE_LARCH,
      name: '亚高山金叶落叶松',
      nameEn: 'Subalpine Golden Larch',
      crownArchetype: 'subalpine_cone',
      baseHeightM: 9.4,
      minHeightM: 5.0,
      maxHeightM: 18.0,
      trunkVoxelRange: [1, 3],
      taperRange: [0.32, 0.48],
      leanDegRange: [3, 11],
      crownAspect: { widthToHeight: 0.40 },
      barkBasePalette: [0x574438, 0x45342b, 0x6b5446],
      foliageBasePalette: {
        sunlit: 0xdba642,
        mid: 0xa86722,
        accent: 0xe6c46a,
        paletteRole: 'autumn',
        accentRole: 'autumn',
      },
      tags: ['conifer', 'deciduous_conifer', 'larch', 'golden_needles', 'subalpine'],
      lore: '扎根亚高山寒带的金叶落叶松，秋冬之际满树松针化作璀璨耀金，与墨绿云杉交织成壮丽山林色谱。',
    });
    this.supportsAlpineSnowCap = true;
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.4) return 0.02;
    const bandFit = env.elevation >= 6.8 && env.elevation <= 15.5 ? 3.4 : 0.45;
    const coolFit = env.temperature <= 0.48 ? 2.1 : 0.4;
    return bandFit * coolFit;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0xe0e);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = genome.trunkDiameterVoxels;

    const topX = Math.cos(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * hV * 0.7;
    const topZ = Math.sin(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * hV * 0.7;
    const midBendX = topX * 0.45 + Math.cos(genome.sCurvePhase) * 1.4;
    const midBendZ = topZ * 0.45 + Math.sin(genome.sCurvePhase) * 1.4;

    canvas.drawButtressRoots(Math.max(1.0, diamV * 0.5), 4, diamV + 1.5, 3.0, genome.barkPalette);
    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS + 1, 0],
      [midBendX, hV * 0.48, midBendZ],
      [topX, hV * 0.94, topZ],
      diamV,
      1.0,
      genome.barkPalette
    );

    const pal = {
      midHex: genome.midCrownHex,
      sunlitHex: genome.sunlitCrownHex,
      shadowHex: genome.shadowCrownHex,
      accentHex: genome.accentHex,
      accentProb: 0.16,
      snowCap: genome.hasSnowCap,
    };

    // Airy, irregularly-spaced golden needle tufts along slender horizontal-upturned branchlets
    const maxRadV = (genome.crownRadiusM / vs) * 1.05;
    const startY = hV * 0.24;
    const tiers = clamp(Math.round((hV - startY) / 4.0), 5, 11);

    for (let tIdx = 0; tIdx < tiers; tIdx++) {
      const t = tIdx / Math.max(1, tiers - 1);
      const wy = startY + t * (hV * 0.70);
      const u = wy / (hV * 0.94);
      const tx = lerp(0, topX, u) + Math.sin(u * Math.PI) * (midBendX - topX * 0.5);
      const tz = lerp(0, topZ, u) + Math.sin(u * Math.PI) * (midBendZ - topZ * 0.5);

      const tierRad = Math.max(1.6, maxRadV * Math.pow(1.0 - t, 0.72) * rng.range(0.85, 1.15));
      const branches = tIdx < 3 ? rng.int(4, 5) : rng.int(3, 4);
      const rot = rng.range(0, Math.PI * 2.0);

      for (let b = 0; b < branches; b++) {
        const ang = rot + (b / branches) * Math.PI * 2.0 + rng.range(-0.35, 0.35);
        const reach = tierRad * rng.range(0.75, 1.12);
        const endX = tx + Math.cos(ang) * reach;
        const endZ = tz + Math.sin(ang) * reach;
        const endY = wy + rng.range(-0.4, 1.0); // Slightly upturned tip unlike spruce's deep droop!

        if (reach >= 2.2) {
          canvas.drawCurvedLimb([tx, wy, tz], [lerp(tx, endX, 0.5), wy - 0.5, lerp(tz, endZ, 0.5)], [endX, endY, endZ], 1.0, 0.9, genome.barkPalette);
        }

        canvas.stampFoliageCluster(
          lerp(tx, endX, 0.72),
          endY + 0.5,
          lerp(tz, endZ, 0.72),
          Math.max(1.5, reach * 0.52),
          Math.max(1.3, 2.0 - t * 0.7),
          Math.max(1.5, reach * 0.52),
          pal,
          { treeHeightV: hV, airyPorosity: 0.24 }
        );
      }
    }

    // Golden spire pinnacle
    canvas.stampFoliageCluster(topX, hV * 0.94, topZ, 1.8, 2.4, 1.8, pal, {
      treeHeightV: hV,
      airyPorosity: 0.14,
    });
  }
}

/* ----------------------------------------------------------------------------
 * 15. CoastalUmbrellaStonePineTree (海岸地中海式高干宽伞顶石松)
 *     Tall bare scaly reddish-grey trunk rising 65%+ before branching like
 *     cathedral ribs into a broad Mediterranean stone-pine umbrella canopy!
 * -------------------------------------------------------------------------- */
export class CoastalUmbrellaStonePineTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.COASTAL_UMBRELLA_STONE_PINE,
      name: '海岸千年宽伞顶石松',
      nameEn: 'Coastal Mediterranean Umbrella Stone Pine',
      crownArchetype: 'stone_pine_umbrella',
      baseHeightM: 11.6,
      minHeightM: 6.4,
      maxHeightM: 19.6,
      trunkVoxelRange: [2, 5],
      taperRange: [0.54, 0.74],
      leanDegRange: [4, 15],
      crownAspect: { widthToHeight: 0.94 },
      barkBasePalette: [0x6e4a35, 0x543726, 0x855c43],
      foliageBasePalette: {
        sunlit: 0x678f56,
        mid: 0x335e35,
        accent: 0x784824,
        paletteRole: 'foliage',
        accentRole: 'autumn',
      },
      tags: ['conifer', 'stone_pine', 'coastal', 'umbrella_canopy', 'mediterranean'],
      lore: '伫立于海湾断崖与暖风海岸的高干石松，修长赤褐鳞皮树干直上云端，顶部如巨伞般撑开浓密苍翠的松冠。',
    });
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.35 || env.corruption > 0.45 || env.temperature < 0.34) return 0.02;
    const coastScore = env.coastalFactor > 0.10 ? env.coastalFactor * 6.8 : 0.45;
    const warmCliffBonus = env.temperature >= 0.46 && env.elevation <= 11.5 ? (1.0 + env.cliffiness * 1.4) : 0.35;
    return coastScore * warmCliffBonus;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0xf0f);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = genome.trunkDiameterVoxels;
    const forkYV = hV * rng.range(0.63, 0.73);

    const leanX = Math.cos(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV;
    const leanZ = Math.sin(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV;
    const midX = leanX * 0.44 + Math.cos(genome.sCurvePhase) * 1.5;
    const midZ = leanZ * 0.44 + Math.sin(genome.sCurvePhase) * 1.5;

    // Gripping coastal stone-fissure root flare + tall bare scaly-plated trunk
    canvas.drawButtressRoots(Math.max(1.2, diamV * 0.58), rng.int(4, 6), diamV + 2.2, 3.6, genome.barkPalette, {
      ridgeCount: 5,
    });
    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS + 1, 0],
      [midX, forkYV * 0.52, midZ],
      [leanX, forkYV, leanZ],
      diamV + 0.5,
      Math.max(1.4, diamV * genome.taperRatio),
      genome.barkPalette,
      { ridgeCount: 5 }
    );

    const pal = {
      midHex: genome.midCrownHex,
      sunlitHex: genome.sunlitCrownHex,
      shadowHex: genome.shadowCrownHex,
      accentHex: genome.accentHex,
      accentProb: 0.045,
    };

    // Radial umbrella-rib boughs spreading wide to support the broad domed-top / flat-underside pine crown
    const crV = (genome.crownRadiusM / vs) * 0.96;
    const ribCount = rng.int(5, 8);
    const crownBaseY = hV * 0.80;
    for (let i = 0; i < ribCount; i++) {
      const az = (i / ribCount) * Math.PI * 2.0 + rng.range(-0.26, 0.26);
      const reach = crV * rng.range(0.62, 0.94);
      const endY = crownBaseY + rng.range(-0.8, 1.4);
      const endX = leanX + Math.cos(az) * reach;
      const endZ = leanZ + Math.sin(az) * reach;

      canvas.drawCurvedLimb(
        [leanX, forkYV * rng.range(0.92, 1.0), leanZ],
        [lerp(leanX, endX, 0.48), lerp(forkYV, endY, 0.56), lerp(leanZ, endZ, 0.48)],
        [endX, endY, endZ],
        Math.max(1.2, diamV * 0.46),
        1.0,
        genome.barkPalette
      );

      // Peripheral umbrella pine cushion pad with crisp flat underside
      canvas.stampFoliageCluster(
        endX,
        endY + hV * 0.055,
        endZ,
        Math.max(2.8, crV * rng.range(0.42, 0.56)),
        Math.max(2.0, hV * 0.10),
        Math.max(2.8, crV * rng.range(0.42, 0.56)),
        pal,
        { treeHeightV: hV, flatBottom: true, airyPorosity: 0.11 }
      );
    }

    // Broad unified Mediterranean umbrella dome cap bridging the radial boughs
    canvas.stampFoliageCluster(
      leanX,
      hV * 0.88,
      leanZ,
      Math.max(3.8, crV * 0.82),
      Math.max(2.4, hV * 0.13),
      Math.max(3.8, crV * 0.80),
      pal,
      { treeHeightV: hV, flatBottom: true, airyPorosity: 0.09 }
    );
  }
}

/* ----------------------------------------------------------------------------
 * 16. AlpineBristleconeGnarledTree (高海拔风雪雕刻的千年盘曲龙骨刺果松)
 *     Millennia-old twisted amber cambium & bleached silver-bone deadwood keel
 *     trunk with asymmetrical leeward dark bottle-brush needle tufts!
 * -------------------------------------------------------------------------- */
export class AlpineBristleconeGnarledTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.ALPINE_BRISTLECONE_GNARLED,
      name: '高山千年龙骨刺果松',
      nameEn: 'Ancient Alpine Gnarled Bristlecone Pine',
      crownArchetype: 'gnarled_bristlecone_keel',
      baseHeightM: 6.5,
      minHeightM: 3.3,
      maxHeightM: 12.2,
      trunkVoxelRange: [3, 6],
      taperRange: [0.44, 0.68],
      leanDegRange: [14, 32],
      crownAspect: { widthToHeight: 0.74 },
      barkBasePalette: [0x7c4d2b, 0x5c371d, 0x99633a],
      foliageBasePalette: {
        sunlit: 0x4d8c57,
        mid: 0x1f4f33,
        accent: 0xcbc5b8,
      },
      tags: ['conifer', 'bristlecone', 'alpine', 'ancient_gnarled', 'deadwood_keel'],
      lore: '在雪线狂风与冰霜磨砺下存活数千年的刺果古松，银白枯骨龙脊与琥珀活皮盘曲交缠，苍翠针簇迎风傲立。',
    });
    this.supportsAlpineSnowCap = true;
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.42 || env.moisture > 0.78) return 0.02;
    const highScore = env.elevation >= 8.2 ? 4.8 : env.elevation >= 6.0 ? 1.5 : 0.08;
    const windCragBonus = 1.0 + env.cliffiness * 3.2 + (1.0 - env.temperature) * 2.2;
    return highScore * windCragBonus;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x1010);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = Math.max(2, genome.trunkDiameterVoxels);

    const leeAz = genome.leanAzimuthRad;
    const cosL = Math.cos(leeAz);
    const sinL = Math.sin(leeAz);
    const sweep = Math.sin(genome.leanAngleRad) * hV * 0.62;

    // Bleached silver-ivory deadwood keel palette vs living amber-ochre strip-bark palette
    const boneKeelPalette = [0xcfc9bc, 0xb2aca0, 0xe0dbd0];

    // Crag-clinging gnarled root talons
    canvas.drawButtressRoots(diamV * 0.65, rng.int(5, 7), diamV + 2.6, 4.2, genome.barkPalette, {
      ridgeCount: 6,
      archedStilts: true,
      baseAzimuth: rng.range(0, 6.28),
    });

    // 1. Corkscrew-twisted living cambium trunk sweeping leeward
    const midX = -cosL * 1.8 + Math.cos(genome.sCurvePhase) * 2.2;
    const midZ = -sinL * 1.8 + Math.sin(genome.sCurvePhase) * 2.2;
    const forkYV = hV * 0.56;
    const forkX = cosL * sweep * 0.65;
    const forkZ = sinL * sweep * 0.65;

    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS + 1, 0],
      [midX, forkYV * 0.48, midZ],
      [forkX, forkYV, forkZ],
      diamV + 0.6,
      Math.max(1.5, diamV * 0.58),
      genome.barkPalette,
      { ridgeCount: 6, twistRate: 1.65 }
    );

    // 2. Wind-scoured bleached silver-bone deadwood dragon-keel spire piercing bare into the alpine sky!
    const keelTopX = -cosL * sweep * 0.35 + rng.range(-1.5, 1.5);
    const keelTopZ = -sinL * sweep * 0.35 + rng.range(-1.5, 1.5);
    canvas.drawCurvedLimb(
      [-cosL * 0.6, 1.5, -sinL * 0.6],
      [midX - cosL * 1.1, hV * 0.55, midZ - sinL * 1.1],
      [keelTopX, hV * 0.98, keelTopZ],
      Math.max(1.6, diamV * 0.62),
      0.95,
      boneKeelPalette,
      { ridgeCount: 5, twistRate: 1.85 }
    );
    // Secondary jagged bleached deadwood antler horn
    const hornAz = leeAz + Math.PI + rng.range(-0.7, 0.7);
    canvas.drawCurvedLimb(
      [lerp(midX, keelTopX, 0.55), hV * 0.62, lerp(midZ, keelTopZ, 0.55)],
      [keelTopX + Math.cos(hornAz) * 2.4, hV * 0.76, keelTopZ + Math.sin(hornAz) * 2.4],
      [keelTopX + Math.cos(hornAz) * 4.2, hV * 0.88, keelTopZ + Math.sin(hornAz) * 4.2],
      1.35,
      0.9,
      boneKeelPalette
    );

    const pal = {
      midHex: genome.midCrownHex,
      sunlitHex: genome.sunlitCrownHex,
      shadowHex: genome.shadowCrownHex,
      snowCap: genome.hasSnowCap,
    };

    // 3. Asymmetrical leeward living boughs clothed in dense bottle-brush needle clusters
    const crV = genome.crownRadiusM / vs;
    const liveLimbs = rng.int(3, 5);
    for (let i = 0; i < liveLimbs; i++) {
      const bAz = leeAz + rng.range(-0.95, 0.95);
      const reach = crV * rng.range(0.55, 0.96);
      const startY = forkYV * rng.range(0.75, 1.05);
      const endY = hV * rng.range(0.58, 0.88);
      const endX = forkX + Math.cos(bAz) * reach;
      const endZ = forkZ + Math.sin(bAz) * reach;

      canvas.drawCurvedLimb(
        [forkX, startY, forkZ],
        [lerp(forkX, endX, 0.52) + rng.range(-1.2, 1.2), lerp(startY, endY, 0.45) - 0.8, lerp(forkZ, endZ, 0.52)],
        [endX, endY, endZ],
        Math.max(1.2, diamV * 0.44),
        1.0,
        genome.barkPalette,
        { twistRate: 1.1 }
      );

      canvas.stampFoliageCluster(
        endX,
        endY + 0.6,
        endZ,
        Math.max(2.0, crV * rng.range(0.32, 0.46)),
        Math.max(1.6, hV * rng.range(0.10, 0.15)),
        Math.max(2.0, crV * rng.range(0.32, 0.46)),
        pal,
        { treeHeightV: hV, airyPorosity: 0.12 }
      );
    }
  }
}

/* ============================================================================
 * Singleton Registry, Alias Resolution & Ecological Mixed-Forest Selector
 * ========================================================================== */


/* ----------------------------------------------------------------------------
 * 17. IsekaiSpiritSakuraTree (异界古灵樱树 - isekai_spirit_sakura_tree)
 *     Gnarled deep-umber ancient trunk & sweeping limbs supporting three-tier
 *     low-saturation oil-painting blossom clouds (soft blush, warm ivory, pale coral)
 *     and delicate hanging petal tassels, rooted deeply to -1.0m.
 * -------------------------------------------------------------------------- */
export class IsekaiSpiritSakuraTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.ISEKAI_SPIRIT_SAKURA_TREE,
      name: '异界古灵樱树',
      nameEn: 'Isekai Ancient Spirit-Sakura Tree',
      crownArchetype: 'multi_dome',
      baseHeightM: 8.6,
      minHeightM: 5.2,
      maxHeightM: 13.4,
      trunkVoxelRange: [2, 5],
      taperRange: [0.44, 0.64],
      leanDegRange: [7, 19],
      crownAspect: { widthToHeight: 0.88 },
      barkBasePalette: [0x3d2a22, 0x4c352b, 0x2e1f19],
      foliageBasePalette: {
        sunlit: 0xebe1dc,
        mid: 0xd7aeb4,
        accent: 0xc5929b,
        emissive: 0xe6dfd0,
        paletteRole: 'blossom',
        accentRole: 'blossom',
      },
      tags: ['isekai_fantasy', 'sakura', 'spirit_blossom', 'spring_petal_gust'],
      lore: '苍劲曲折的深褐古木托起柔粉、象牙白与浅绯三层温润花云，随春樱花风徐徐飘落花瓣，常见于花灵茶泉与异界纪念碑畔。',
    });
  }

  selectBaseFoliagePalette(_rng, _options = {}) {
    return {
      sunlit: 0xebe1dc,
      mid: 0xd7aeb4,
      accent: 0xc5929b,
      emissive: 0xe6dfd0,
      paletteRole: 'blossom',
      accentRole: 'blossom',
      subVariant: 'tri_layer_spirit_sakura',
    };
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.35 || env.corruption > 0.35 || env.elevation > 14.5) return 0.0;
    const sacredBoost = env.sacredGroveFactor > 0.2 ? 2.4 : 0.45;
    const waterBoost = env.riverFactor > 0.15 ? 1.35 : 1.0;
    return Math.max(0.04, sacredBoost * waterBoost * (1.0 - Math.abs(env.temperature - 0.56)));
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x1701);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = Math.max(2, genome.trunkDiameterVoxels);
    const forkYV = hV * rng.range(0.34, 0.46);

    // Deeply grounded root flare collar & mossy root-clasping stones (-ROOT_EMBED_VOXELS = -1.0m)
    canvas.drawButtressRoots(
      diamV * 0.62,
      rng.int(5, 7),
      diamV * 1.35 + rng.range(2.0, 3.6),
      Math.min(7, forkYV * 0.48),
      genome.barkPalette,
      { ridgeCount: 5, baseAzimuth: rng.range(0, 6.28) }
    );
    for (let ry = -ROOT_EMBED_VOXELS; ry <= 1; ry++) {
      for (let dz = -2; dz <= 2; dz++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dz * dz <= 5) {
            canvas.setV(dx, ry, dz, ry >= 1 ? 0x526b38 : genome.barkPalette[0], MAT_MATTE, true);
          }
        }
      }
    }

    const leanDX = Math.cos(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV * 1.25;
    const leanDZ = Math.sin(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV * 1.25;
    const sX = Math.cos(genome.sCurvePhase) * (genome.sCurveAmpM / vs) * 1.4;
    const sZ = Math.sin(genome.sCurvePhase) * (genome.sCurveAmpM / vs) * 1.4;

    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS, 0],
      [sX, forkYV * 0.52, sZ],
      [leanDX, forkYV, leanDZ],
      diamV + 0.9,
      Math.max(1.6, diamV * genome.taperRatio),
      genome.barkPalette,
      { ridgeCount: 5, twistRate: 0.9 }
    );

    // Three oil-painting blossom palettes: lower pale coral, middle soft blush, upper warm ivory
    const tierPalettes = [
      {
        midHex: enforceHarmoniousBotanicalHex(0xc6939c, 'blossom'),
        sunlitHex: enforceHarmoniousBotanicalHex(0xdcb7be, 'blossom'),
        shadowHex: bakeChiaroscuroShadeHex(0xa87680, 0.44, 0.02),
        accentHex: enforceHarmoniousBotanicalHex(0xe8ded8, 'blossom'),
        accentProb: 0.18,
      },
      {
        midHex: genome.midCrownHex,
        sunlitHex: genome.sunlitCrownHex,
        shadowHex: genome.shadowCrownHex,
        accentHex: genome.accentHex,
        accentProb: 0.22,
      },
      {
        midHex: enforceHarmoniousBotanicalHex(0xe3d2d3, 'blossom'),
        sunlitHex: enforceHarmoniousBotanicalHex(0xf0e8e4, 'blossom'),
        shadowHex: bakeChiaroscuroShadeHex(0xc4a3a8, 0.46, 0.02),
        accentHex: enforceHarmoniousBotanicalHex(0xd8aeb4, 'blossom'),
        accentProb: 0.24,
      },
    ];

    const limbCount = Math.max(4, genome.branchCount + 1);
    const crV = genome.crownRadiusM / vs;
    for (let i = 0; i < limbCount; i++) {
      const az = genome.branchAzimuths[i % genome.branchAzimuths.length] + i * 0.28;
      const tierIdx = i % 3;
      const reachV = crV * rng.range(0.68, 1.06);
      const endY = forkYV + (hV - forkYV) * (0.46 + tierIdx * 0.22 + rng.range(-0.06, 0.08));
      const endX = leanDX + Math.cos(az) * reachV;
      const endZ = leanDZ + Math.sin(az) * reachV;
      const ctrlX = leanDX + Math.cos(az + 0.24) * reachV * 0.55;
      const ctrlZ = leanDZ + Math.sin(az + 0.24) * reachV * 0.55;

      canvas.drawCurvedLimb(
        [leanDX, forkYV * 0.94, leanDZ],
        [ctrlX, (forkYV + endY) * 0.54, ctrlZ],
        [endX, endY, endZ],
        Math.max(1.4, diamV * 0.56),
        1.0,
        genome.barkPalette
      );

      const rx = crV * rng.range(0.46, 0.64);
      const ry = Math.max(2.6, rx * rng.range(0.46, 0.58));
      const rz = crV * rng.range(0.46, 0.64);
      canvas.stampFoliageCluster(endX, endY + 1.0, endZ, rx, ry, rz, tierPalettes[tierIdx], {
        treeHeightV: hV,
        flatBottom: true,
        airyPorosity: 0.16,
      });

      // Delicate stepped blossom tassels & occasional spirit-dew bud beneath bough
      for (let st = 0; st < 3; st++) {
        const sa = az + (st - 1) * 0.55;
        const sx = endX + Math.cos(sa) * rx * 0.56;
        const sz = endZ + Math.sin(sa) * rz * 0.56;
        canvas.stampHangingStrand(
          sx,
          endY - 0.5,
          sz,
          rng.int(3, 6),
          Math.cos(sa) * 0.8,
          Math.sin(sa) * 0.8,
          tierPalettes[tierIdx].midHex,
          tierPalettes[2].sunlitHex,
          MAT_MATTE,
          st === 1 ? genome.emissiveHex : null
        );
      }
    }

    // Upper central ivory-blush crest cloud
    canvas.stampFoliageCluster(
      leanDX * 1.05,
      hV * 0.88,
      leanDZ * 1.05,
      crV * 0.58,
      Math.max(2.8, hV * 0.16),
      crV * 0.56,
      tierPalettes[2],
      { treeHeightV: hV, airyPorosity: 0.14 }
    );
  }
}

/* ----------------------------------------------------------------------------
 * 18. SubterraneanColossalAzureShroomTree (《迷宫饭》地下巨型荧光伞菇树 - 4.2m ~ 8.8m)
 *     Stout slightly curved cream-ivory stipe, stepped pleated annulus skirt ring,
 *     tiered spotted pileus cap, and radial bioluminescent celadon-azure &
 *     amethyst-slate underside gills with mycelial basal anchor to -1.0m.
 * -------------------------------------------------------------------------- */
export class SubterraneanColossalAzureShroomTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.SUBTERRANEAN_COLOSSAL_AZURE_SHROOM,
      name: '地下巨型荧光伞菇树',
      nameEn: 'Subterranean Colossal Bioluminescent Azure-Shroom',
      crownArchetype: 'flat_umbrella',
      baseHeightM: 6.2,
      minHeightM: 4.2,
      maxHeightM: 8.8,
      trunkVoxelRange: [3, 6],
      taperRange: [0.64, 0.82],
      leanDegRange: [5, 14],
      crownAspect: { widthToHeight: 0.82 },
      barkBasePalette: [0xd6cebe, 0xc3baa8, 0xaea593],
      foliageBasePalette: {
        sunlit: 0x5d7885,
        mid: 0x465e6b,
        accent: 0xd4ccb8,
        emissive: 0x76b4af,
        paletteRole: 'shroom_cap',
        accentRole: 'shroom_cap',
      },
      tags: ['delicious_dungeon', 'subterranean', 'colossal_mushroom', 'bioluminescent_gills'],
      lore: '高达四至八米的地下迷宫巨型伞菇，米白粗壮弯柄腰缠褶皱菌裙，伞盖下密布放射状苍青与幽紫微光菌褶，照亮半沉民居与暗河水畔。',
    });
  }

  computePhysicalHeightM(heightMultiplier, _uAge, _rng) {
    const norm = clamp((heightMultiplier - 0.55) / 1.40, 0.0, 1.0);
    return lerp(4.2, 8.8, norm);
  }

  selectBaseFoliagePalette(_rng) {
    return {
      sunlit: 0x5e7986,
      mid: 0x465e6b,
      accent: 0xd6cebc,
      emissive: 0x76b4af,
      paletteRole: 'shroom_cap',
      accentRole: 'shroom_cap',
      subVariant: 'azure_amethyst_gill_shroom',
    };
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.4) return 0.0;
    if (env.biome.includes('myconid') || env.biome.includes('grotto') || env.biome.includes('sunken')) {
      return 2.8;
    }
    return env.moisture > 0.72 && env.temperature < 0.58 ? 0.18 : 0.0;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x1802);
    const vs = canvas.voxelSize;
    const hV = clamp(genome.heightM / vs, 17, 35); // strictly 4.25m .. 8.75m
    const stipeDiamV = Math.max(3, genome.trunkDiameterVoxels);
    const capCenterYV = hV * 0.78;
    const capRadV = Math.max(6.5, (genome.crownRadiusM / vs) * 1.08);

    const leanX = Math.cos(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * capCenterYV;
    const leanZ = Math.sin(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * capCenterYV;
    const bowX = leanX * 0.42 + Math.cos(genome.sCurvePhase) * 2.2;
    const bowZ = leanZ * 0.42 + Math.sin(genome.sCurvePhase) * 2.2;

    // 1. Deeply grounded mycelial volva bulb & mossy stone anchor (-ROOT_EMBED_VOXELS = -1.0m)
    const baseRad = Math.ceil(stipeDiamV * 0.85 + 2.0);
    for (let ly = -ROOT_EMBED_VOXELS; ly <= 2; ly++) {
      const rLayer = baseRad - Math.max(0, ly) * 0.45;
      for (let lz = -baseRad - 1; lz <= baseRad + 1; lz++) {
        for (let lx = -baseRad - 1; lx <= baseRad + 1; lx++) {
          const d = Math.hypot(lx, lz);
          if (d <= rLayer) {
            const col = ly <= 0 ? 0x5c584e : d > rLayer - 1.1 ? 0x4b6a52 : genome.barkPalette[1];
            canvas.setV(lx, ly, lz, col, MAT_MATTE, false);
          }
        }
      }
    }

    // 2. Stout curved striated cream-ivory stipe
    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS, 0],
      [bowX, capCenterYV * 0.52, bowZ],
      [leanX, capCenterYV + 1.5, leanZ],
      stipeDiamV + 1.4,
      Math.max(2.4, stipeDiamV * 0.72),
      genome.barkPalette,
      { ridgeCount: 6, twistRate: 0.45 }
    );

    // 3. Stepped pleated annulus skirt ring (环状菌裙) at ~54% stipe height
    const skirtT = 0.54;
    const omt = 1.0 - skirtT;
    const skX = omt * omt * 0 + 2 * omt * skirtT * bowX + skirtT * skirtT * leanX;
    const skY = Math.round(capCenterYV * skirtT);
    const skZ = omt * omt * 0 + 2 * omt * skirtT * bowZ + skirtT * skirtT * leanZ;
    const skR = stipeDiamV * 0.82 + 2.2;
    for (let dz = -Math.ceil(skR); dz <= Math.ceil(skR); dz++) {
      for (let dx = -Math.ceil(skR); dx <= Math.ceil(skR); dx++) {
        const d = Math.hypot(dx, dz);
        if (d >= stipeDiamV * 0.35 && d <= skR) {
          const ang = Math.atan2(dz, dx);
          const pleat = Math.sin(ang * 8.0) > 0 ? 0 : -1;
          const drop = d > skR - 1.2 ? -1 + pleat : 0;
          canvas.setV(skX + dx, skY + drop, skZ + dz, genome.barkPalette[0], MAT_MATTE, false);
        }
      }
    }

    // 4. Stepped multi-tier spotted pileus cap + underside radial bioluminescent azure/amethyst gills
    const capH = Math.max(4.5, hV - capCenterYV);
    const azureGillHex = enforceHarmoniousBotanicalHex(0x74b3ae, 'emissive');
    const violetGillHex = enforceHarmoniousBotanicalHex(0x8e83ad, 'emissive');
    const spotIvoryHex = 0xd7cfbd;
    const rBound = Math.ceil(capRadV + 2);

    for (let dy = -2; dy <= Math.ceil(capH); dy++) {
      const ly = Math.round(capCenterYV + dy);
      for (let dz = -rBound; dz <= rBound; dz++) {
        for (let dx = -rBound; dx <= rBound; dx++) {
          const r = Math.hypot(dx, dz);
          const ang = Math.atan2(dz, dx);
          const scallop = 1.0 + 0.07 * Math.sin(ang * 7.0 + genome.sCurvePhase) + 0.04 * Math.cos(ang * 11.0);
          const normR = r / (capRadV * scallop);
          if (normR > 1.04) continue;

          // Upper stepped dome envelope
          const domeTopDy = Math.round(capH * Math.max(0.0, 1.0 - Math.pow(normR, 1.45)));
          const underRimDy = normR > 0.75 ? -1 : 0;

          if (dy >= underRimDy && dy <= domeTopDy) {
            if (dy <= underRimDy + 1 && normR >= 0.24 && normR <= 0.96) {
              // Radial bioluminescent lamellae gills on underside!
              const gillSpoke = Math.cos(ang * 16.0);
              if (gillSpoke > 0.18) {
                const gillCol = Math.sin(ang * 8.0) >= 0 ? azureGillHex : violetGillHex;
                canvas.setV(leanX + dx, ly, leanZ + dz, gillCol, MAT_EMISSIVE, false);
              } else {
                canvas.setV(leanX + dx, ly, leanZ + dz, 0x2d3a42, MAT_MATTE, true);
              }
            } else {
              // Stepped spotted upper pileus surface
              const spotHash = hashBotanicalCoords((dx >> 1) + 17, (dy >> 1) + 5, (dz >> 1) + 23, genome.seedInt);
              const isSpot = dy >= domeTopDy - 1 && normR < 0.86 && (spotHash % 11 === 0);
              const shadeT = clamp((dy + 2) / (capH + 2), 0.0, 1.0);
              const capCol = isSpot
                ? spotIvoryHex
                : lerpRgbHex(genome.shadowCrownHex, genome.sunlitCrownHex, shadeT);
              canvas.setV(leanX + dx, ly, leanZ + dz, capCol, MAT_MATTE, false);
            }
          }
        }
      }
    }

    // 5. Companion juvenile glowing side-shrooms at mossy base
    for (let m = 0; m < 2; m++) {
      const ma = genome.leanAzimuthRad + 2.1 + m * 2.2;
      const mx = Math.round(Math.cos(ma) * (baseRad - 0.5));
      const mz = Math.round(Math.sin(ma) * (baseRad - 0.5));
      for (let sy = 0; sy <= 4; sy++) {
        canvas.setV(mx, sy, mz, genome.barkPalette[0], MAT_MATTE, false);
      }
      for (let dz = -2; dz <= 2; dz++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dz * dz <= 4) {
            canvas.setV(mx + dx, 5, mz + dz, genome.midCrownHex, MAT_MATTE, false);
            if (dx * dx + dz * dz >= 1) {
              canvas.setV(mx + dx, 4, mz + dz, m === 0 ? azureGillHex : violetGillHex, MAT_EMISSIVE, true);
            }
          }
        }
      }
    }
  }
}

/* ----------------------------------------------------------------------------
 * 19. GoldenCountrySunAppleTree (地下黄金乡日耀金果树 - golden_country_sun_apple_tree)
 *     Warm olive-emerald orchard crown richly laden with multi-voxel amber-gold
 *     apple clusters, trunk roots encircled by a mossy dry-stone ring (-1.0m).
 * -------------------------------------------------------------------------- */
export class GoldenCountrySunAppleTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.GOLDEN_COUNTRY_SUN_APPLE_TREE,
      name: '地下黄金乡日耀金果树',
      nameEn: 'Golden-Country Sun-Apple Orchard Tree',
      crownArchetype: 'multi_dome',
      baseHeightM: 6.8,
      minHeightM: 4.4,
      maxHeightM: 9.8,
      trunkVoxelRange: [2, 4],
      taperRange: [0.50, 0.70],
      leanDegRange: [4, 13],
      crownAspect: { widthToHeight: 0.84 },
      barkBasePalette: [0x543c26, 0x432f1d, 0x664a30],
      foliageBasePalette: {
        sunlit: 0x7da13c,
        mid: 0x527528,
        accent: 0xc99c4a,
        emissive: 0xd4be7a,
        paletteRole: 'foliage',
        accentRole: 'fruit_accent',
      },
      tags: ['golden_country', 'sun_apple', 'mossy_stone_ring', 'orchard'],
      lore: '地下五层沉没黄金乡与向阳田庄共育的日耀金果树，树根环抱古老青苔干砌石围，温润绿荫间垂挂饱满琥珀金苹果簇。',
    });
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.35 || env.corruption > 0.35 || env.elevation > 12.5) return 0.0;
    return env.settlementFactor > 0.15 || env.sacredGroveFactor > 0.15 ? 1.45 : 0.22;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x1903);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = Math.max(2, genome.trunkDiameterVoxels);
    const forkYV = hV * 0.40;

    // 1. Moss-covered dry-stone ring planter & deep root anchor down to -ROOT_EMBED_VOXELS (-1.0m)
    const ringR = Math.max(4, diamV + 2);
    const stoneCols = [0x8c8576, 0x787265, 0x9c9484];
    const mossCols = [0x587339, 0x4a6330];
    for (let ly = -ROOT_EMBED_VOXELS; ly <= 3; ly++) {
      for (let dz = -ringR - 1; dz <= ringR + 1; dz++) {
        for (let dx = -ringR - 1; dx <= ringR + 1; dx++) {
          const d = Math.hypot(dx, dz);
          if (ly <= 0 && d <= ringR) {
            canvas.setV(dx, ly, dz, 0x4d3a28, MAT_MATTE, false);
          } else if (ly >= 1 && d >= ringR - 1.3 && d <= ringR + 0.4) {
            const h = hashBotanicalCoords(dx, ly, dz, genome.seedInt);
            const isMossTop = ly === 3 && (h % 3 !== 0);
            const col = isMossTop ? mossCols[h & 1] : stoneCols[h % 3];
            canvas.setV(dx, ly, dz, col, MAT_MATTE, false);
          }
        }
      }
    }

    canvas.drawButtressRoots(diamV * 0.58, 5, ringR - 0.5, 4.0, genome.barkPalette);

    const leanX = Math.cos(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV;
    const leanZ = Math.sin(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV;
    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS, 0],
      [leanX * 0.4, forkYV * 0.5, leanZ * 0.4],
      [leanX, forkYV, leanZ],
      diamV + 0.7,
      Math.max(1.5, diamV * 0.65),
      genome.barkPalette,
      { ridgeCount: 4 }
    );

    const crV = genome.crownRadiusM / vs;
    const appleGold = enforceHarmoniousBotanicalHex(0xc99c4a, 'fruit_accent');
    const appleAmber = enforceHarmoniousBotanicalHex(0xb88438, 'fruit_accent');
    const appleGlow = enforceHarmoniousBotanicalHex(0xd4be7a, 'emissive');

    const branches = Math.max(4, genome.branchCount);
    for (let b = 0; b < branches; b++) {
      const az = genome.branchAzimuths[b % genome.branchAzimuths.length];
      const reach = crV * rng.range(0.62, 0.94);
      const bx = leanX + Math.cos(az) * reach;
      const by = forkYV + (hV - forkYV) * rng.range(0.45, 0.78);
      const bz = leanZ + Math.sin(az) * reach;

      canvas.drawCurvedLimb(
        [leanX, forkYV * 0.95, leanZ],
        [leanX + Math.cos(az) * reach * 0.5, (forkYV + by) * 0.55, leanZ + Math.sin(az) * reach * 0.5],
        [bx, by, bz],
        Math.max(1.3, diamV * 0.52),
        1.0,
        genome.barkPalette
      );

      const rx = crV * rng.range(0.48, 0.62);
      const ry = Math.max(2.6, rx * 0.62);
      canvas.stampFoliageCluster(
        bx,
        by + 1.0,
        bz,
        rx,
        ry,
        rx,
        {
          midHex: genome.midCrownHex,
          sunlitHex: genome.sunlitCrownHex,
          shadowHex: genome.shadowCrownHex,
          accentHex: appleGold,
          accentProb: 0.08,
        },
        { treeHeightV: hV, airyPorosity: 0.13 }
      );

      // Sculpt 2~3 multi-voxel plump sun-apple clusters hanging beneath each foliage dome
      for (let f = 0; f < 3; f++) {
        const fa = az + (f - 1) * 0.85;
        const fx = Math.round(bx + Math.cos(fa) * (rx * 0.66));
        const fy = Math.round(by - ry * 0.25);
        const fz = Math.round(bz + Math.sin(fa) * (rx * 0.66));
        canvas.setV(fx, fy + 1, fz, 0x4b3824, MAT_MATTE, false);
        canvas.setV(fx, fy, fz, appleGold, MAT_MATTE, false);
        canvas.setV(fx + 1, fy, fz, appleAmber, MAT_MATTE, true);
        canvas.setV(fx, fy - 1, fz, f === 1 ? appleGlow : appleGold, f === 1 ? MAT_EMISSIVE : MAT_MATTE, true);
      }
    }

    canvas.stampFoliageCluster(
      leanX,
      hV * 0.86,
      leanZ,
      crV * 0.56,
      Math.max(2.6, hV * 0.16),
      crV * 0.56,
      {
        midHex: genome.midCrownHex,
        sunlitHex: genome.sunlitCrownHex,
        shadowHex: genome.shadowCrownHex,
        accentHex: appleGold,
        accentProb: 0.10,
      },
      { treeHeightV: hV }
    );
  }
}

/* ----------------------------------------------------------------------------
 * 20. LeylineManaCrystalWillowTree (魔脉星辉垂柳 - leyline_mana_crystal_willow)
 *     Graceful water-leaning silver-bark trunk, arching limbs, and cascading
 *     micro-voxel willow curtains tipped with ice-blue & celadon mana crystals (-1.0m).
 * -------------------------------------------------------------------------- */
export class LeylineManaCrystalWillowTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.LEYLINE_MANA_CRYSTAL_WILLOW,
      name: '魔脉星辉垂柳',
      nameEn: 'Leyline Mana-Crystal Weeping Willow',
      crownArchetype: 'weeping_curtain',
      baseHeightM: 8.8,
      minHeightM: 5.6,
      maxHeightM: 12.8,
      trunkVoxelRange: [2, 5],
      taperRange: [0.45, 0.65],
      leanDegRange: [9, 22],
      crownAspect: { widthToHeight: 0.86 },
      barkBasePalette: [0x4c5049, 0x3b3f39, 0x5f645b],
      foliageBasePalette: {
        sunlit: 0x7ba184,
        mid: 0x53785c,
        accent: 0x8ab8bf,
        emissive: 0x84bdb8,
        paletteRole: 'mana_willow',
        accentRole: 'mana_willow',
      },
      tags: ['leyline', 'mana_crystal', 'weeping_willow', 'sacred_spring'],
      lore: '扎根灵泉与六芒古阵水畔的魔脉垂柳，万千低垂柔枝末端凝结着温润冰蓝与翠青色魔素微晶穗，夜风拂过清音如磬。',
    });
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.35 || env.corruption > 0.38) return 0.0;
    return env.riverFactor > 0.22 && env.sacredGroveFactor > 0.1 ? 1.85 : env.riverFactor > 0.35 ? 0.45 : 0.0;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x2004);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = Math.max(2, genome.trunkDiameterVoxels);
    const forkYV = hV * 0.46;

    canvas.drawButtressRoots(diamV * 0.65, 6, diamV * 1.4 + 2.5, 5.0, genome.barkPalette, {
      archedStilts: true,
    });
    for (let ry = -ROOT_EMBED_VOXELS; ry <= 0; ry++) {
      for (let dz = -2; dz <= 2; dz++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dz * dz <= 4) {
            canvas.setV(dx, ry, dz, genome.barkPalette[0], MAT_MATTE, true);
          }
        }
      }
    }

    const leanX = Math.cos(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV * 1.3;
    const leanZ = Math.sin(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV * 1.3;
    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS, 0],
      [leanX * 0.45, forkYV * 0.55, leanZ * 0.45],
      [leanX, forkYV, leanZ],
      diamV + 0.8,
      Math.max(1.5, diamV * 0.6),
      genome.barkPalette,
      { ridgeCount: 5 }
    );

    const crV = genome.crownRadiusM / vs;
    const iceBlueCrystal = enforceHarmoniousBotanicalHex(0x88bac4, 'emissive');
    const celadonCrystal = enforceHarmoniousBotanicalHex(0x7ebaa4, 'emissive');
    const branches = Math.max(5, genome.branchCount + 1);

    for (let b = 0; b < branches; b++) {
      const az = genome.branchAzimuths[b % genome.branchAzimuths.length] + b * 0.18;
      const reach = crV * rng.range(0.72, 1.05);
      const peakY = forkYV + (hV - forkYV) * rng.range(0.65, 0.95);
      const archTipY = peakY - rng.range(2.0, 4.0);
      const endX = leanX + Math.cos(az) * reach;
      const endZ = leanZ + Math.sin(az) * reach;

      canvas.drawCurvedLimb(
        [leanX, forkYV, leanZ],
        [leanX + Math.cos(az) * reach * 0.55, peakY + 1.5, leanZ + Math.sin(az) * reach * 0.55],
        [endX, archTipY, endZ],
        Math.max(1.2, diamV * 0.48),
        0.95,
        genome.barkPalette
      );

      canvas.stampFoliageCluster(
        endX * 0.85 + leanX * 0.15,
        peakY,
        endZ * 0.85 + leanZ * 0.15,
        crV * 0.44,
        Math.max(2.2, hV * 0.12),
        crV * 0.44,
        {
          midHex: genome.midCrownHex,
          sunlitHex: genome.sunlitCrownHex,
          shadowHex: genome.shadowCrownHex,
        },
        { treeHeightV: hV, airyPorosity: 0.18 }
      );

      // Cascading willow strands ending in stepped 2-voxel mana crystal spikes
      for (let s = 0; s < 5; s++) {
        const sa = az + (s - 2) * 0.28;
        const sr = reach * (0.62 + (s % 3) * 0.16);
        const sx = leanX + Math.cos(sa) * sr;
        const sz = leanZ + Math.sin(sa) * sr;
        const dropV = Math.max(6, Math.round(archTipY - rng.range(3.0, 6.5)));
        const crystalHex = (b + s) % 2 === 0 ? iceBlueCrystal : celadonCrystal;
        canvas.stampHangingStrand(
          sx,
          archTipY,
          sz,
          dropV,
          Math.cos(sa) * 1.1,
          Math.sin(sa) * 1.1,
          genome.sunlitCrownHex,
          genome.midCrownHex,
          MAT_MATTE,
          crystalHex
        );
        // Second stepped facet on crystal spike tip
        const tipY = Math.max(2, Math.round(archTipY - dropV));
        canvas.setV(Math.round(sx + Math.cos(sa) * 1.1), tipY + 1, Math.round(sz + Math.sin(sa) * 1.1), 0x82a8b0, MAT_MATTE, true);
      }
    }
  }
}

/* ----------------------------------------------------------------------------
 * 21. BarometzLambPodVineTrellisTree (野生植物羊巴罗梅茨果荚藤丛 - barometz_lamb_pod_vine_trellis)
 *     Weathered boulder & timber trellis wrapped in thick woody vines with
 *     half-open golden-green seed pods revealing warm ivory cotton-wool tufts (-0.75m).
 * -------------------------------------------------------------------------- */
export class BarometzLambPodVineTrellisTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.BAROMETZ_LAMB_POD_VINE_TRELLIS,
      name: '野生植物羊巴罗梅茨果荚藤丛',
      nameEn: 'Wild Barometz Vegetable-Lamb Pod Vine Trellis',
      crownArchetype: 'multi_dome',
      baseHeightM: 3.4,
      minHeightM: 2.4,
      maxHeightM: 4.8,
      trunkVoxelRange: [2, 3],
      taperRange: [0.65, 0.85],
      leanDegRange: [4, 12],
      crownAspect: { widthToHeight: 0.95 },
      barkBasePalette: [0x57412a, 0x44321f, 0x695036],
      foliageBasePalette: {
        sunlit: 0x849c42,
        mid: 0x5c752b,
        accent: 0xe8dfd0,
        paletteRole: 'foliage',
        accentRole: 'blossom',
      },
      tags: ['delicious_dungeon', 'barometz', 'vegetable_lamb', 'vine_trellis'],
      lore: '盘绕山岩生长的奇异粗藤，结有巨大的金绿色半裂果荚，荚内裹着洁白蓬松如绵羊绒毛的果实肉纤维，兼具植物清香与蟹肉般口感。',
    });
  }

  computePhysicalHeightM(heightMultiplier) {
    const norm = clamp((heightMultiplier - 0.55) / 1.40, 0.0, 1.0);
    return lerp(2.5, 4.7, norm);
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.3 || env.corruption > 0.35 || env.elevation > 13.0) return 0.0;
    return env.cliffiness > 0.16 && env.temperature > 0.42 ? 0.35 : 0.04;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x2105);
    const vs = canvas.voxelSize;
    const hV = Math.max(10, Math.round(genome.heightM / vs));

    // 1. Stepped weathered karst anchor boulder embedded down to -3 voxels (-0.75m <= -0.35m)
    const rockCols = [0x827b6e, 0x6e685d, 0x948c7e];
    for (let ly = -3; ly <= Math.round(hV * 0.62); ly++) {
      const rLayer = Math.max(1.6, 4.4 - Math.max(0, ly) * 0.32);
      for (let lz = -5; lz <= 5; lz++) {
        for (let lx = -5; lx <= 5; lx++) {
          const d = Math.hypot(lx * 0.9, lz * 1.1);
          const h = hashBotanicalCoords(lx, ly, lz, genome.seedInt);
          if (d <= rLayer + (((h & 7) - 3) * 0.14)) {
            canvas.setV(lx, ly, lz, rockCols[h % 3], MAT_MATTE, false);
          }
        }
      }
    }

    // 2. Spiraling woody Barometz vines & broad foliage pads climbing over boulder crest
    const vineCount = 3;
    for (let v = 0; v < vineCount; v++) {
      const a0 = (v / vineCount) * Math.PI * 2.0;
      const a1 = a0 + 1.45;
      canvas.drawCurvedLimb(
        [Math.cos(a0) * 3.2, -3, Math.sin(a0) * 3.2],
        [Math.cos(a0 + 0.7) * 3.8, hV * 0.48, Math.sin(a0 + 0.7) * 3.8],
        [Math.cos(a1) * 2.6, hV * 0.88, Math.sin(a1) * 2.6],
        2.1,
        1.2,
        genome.barkPalette
      );

      const fx = Math.cos(a1) * 2.8;
      const fy = hV * (0.68 + v * 0.08);
      const fz = Math.sin(a1) * 2.8;
      canvas.stampFoliageCluster(
        fx,
        fy,
        fz,
        3.6,
        2.2,
        3.6,
        {
          midHex: genome.midCrownHex,
          sunlitHex: genome.sunlitCrownHex,
          shadowHex: genome.shadowCrownHex,
        },
        { treeHeightV: hV, airyPorosity: 0.15 }
      );

      // 3. Half-open golden-green husk pod cradling fluffy warm-ivory Barometz wool tuft!
      const px = Math.round(fx + Math.cos(a1) * 1.6);
      const py = Math.round(fy - 0.8);
      const pz = Math.round(fz + Math.sin(a1) * 1.6);
      const huskGoldGreen = 0x87993e;
      const woolIvory = 0xeae2d3;
      const woolCream = 0xd6ccb9;
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          canvas.setV(px + dx, py - 1, pz + dz, huskGoldGreen, MAT_MATTE, false);
          if (Math.abs(dx) === 1 || Math.abs(dz) === 1) {
            canvas.setV(px + dx, py, pz + dz, huskGoldGreen, MAT_MATTE, false);
          }
          canvas.setV(px + dx, py + (dx === 0 && dz === 0 ? 1 : 0), pz + dz, (dx + dz) & 1 ? woolCream : woolIvory, MAT_MATTE, false);
        }
      }
    }
  }
}

/* ----------------------------------------------------------------------------
 * 22. MistfenMandrakeRosettePatchTree (野外半埋曼德拉草锯齿冠叶丛 - mistfen_mandrake_rosette_patch)
 *     Ground-hugging radiating dark-green serrated rosette leaves & slightly
 *     exposed purple-ochre root-necks in a deep humus mound (-0.75m).
 * -------------------------------------------------------------------------- */
export class MistfenMandrakeRosettePatchTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.MISTFEN_MANDRAKE_ROSETTE_PATCH,
      name: '野外半埋曼德拉草锯齿冠叶丛',
      nameEn: 'Mistfen Half-Buried Mandrake Rosette Patch',
      crownArchetype: 'flat_umbrella',
      baseHeightM: 1.8,
      minHeightM: 1.3,
      maxHeightM: 2.5,
      trunkVoxelRange: [2, 3],
      taperRange: [0.70, 0.90],
      leanDegRange: [2, 8],
      crownAspect: { widthToHeight: 1.65 },
      barkBasePalette: [0x997954, 0x735363, 0x523b2b],
      foliageBasePalette: {
        sunlit: 0x4d7539,
        mid: 0x355729,
        accent: 0xc2b4d1,
        paletteRole: 'foliage',
        accentRole: 'shroom_cap',
      },
      tags: ['delicious_dungeon', 'mandrake', 'rosette_leaves', 'alchemical_flora'],
      lore: '湿润腐殖泥垄间贴地放射状铺开的深绿锯齿叶片丛，泥面微露紫黄色肉质根颈与淡紫铃兰小花，需备蜂蜡耳罩与温红茶方可无伤采收。',
    });
  }

  computePhysicalHeightM(heightMultiplier) {
    const norm = clamp((heightMultiplier - 0.55) / 1.40, 0.0, 1.0);
    return lerp(1.35, 2.45, norm);
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.25 || env.elevation > 12.0) return 0.0;
    return env.moisture > 0.66 ? 0.28 : 0.0;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x2206);
    // 1. Rich damp humus soil mound & subterranean taproots embedded to -3 voxels (-0.75m <= -0.35m)
    const soilCols = [0x3d3024, 0x4b3b2c, 0x384729];
    for (let ly = -3; ly <= 1; ly++) {
      const rMound = ly <= 0 ? 5.2 : 4.2;
      for (let lz = -6; lz <= 6; lz++) {
        for (let lx = -6; lx <= 6; lx++) {
          if (Math.hypot(lx, lz) <= rMound) {
            const h = hashBotanicalCoords(lx, ly, lz, genome.seedInt);
            canvas.setV(lx, ly, lz, soilCols[h % 3], MAT_MATTE, false);
          }
        }
      }
    }

    // 2. 3 Mandrake plants in patch: buried plump root, peeking purple-ochre root-neck, serrated radiating leaves
    const offsets = [
      [0, 0, 1.0],
      [-2.4, 1.8, 0.78],
      [2.3, -1.6, 0.82],
    ];
    const neckPurple = 0x765466;
    const neckOchre = 0xa3825c;
    const bellFlower = 0xc6bad4;

    for (let p = 0; p < offsets.length; p++) {
      const [ox, oz, sc] = offsets[p];
      const ix = Math.round(ox);
      const iz = Math.round(oz);
      // Subterranean root body & peeking root-neck collar
      for (let ry = -3; ry <= 2; ry++) {
        canvas.setV(ix, ry, iz, ry >= 1 ? neckPurple : neckOchre, MAT_MATTE, false);
        if (ry <= 1) {
          canvas.setV(ix + 1, ry, iz, ry === 1 ? neckPurple : neckOchre, MAT_MATTE, false);
        }
      }

      // 8 radiating stepped serrated rosette leaves
      const leafCount = 8;
      const leafLen = Math.max(3, Math.round(4.8 * sc));
      for (let lf = 0; lf < leafCount; lf++) {
        const la = (lf / leafCount) * Math.PI * 2.0 + p * 0.4;
        const ca = Math.cos(la);
        const sa = Math.sin(la);
        const tx = -sa;
        const tz = ca;
        for (let step = 1; step <= leafLen; step++) {
          const lx = Math.round(ix + ca * step);
          const lz = Math.round(iz + sa * step);
          const ly = 2 + (step === 2 || step === 3 ? 1 : 0);
          const col = step >= leafLen - 1 ? genome.sunlitCrownHex : genome.midCrownHex;
          canvas.setV(lx, ly, lz, col, MAT_MATTE, false);
          // Serrated tooth lobes on alternating steps
          if (step % 2 === 0 && step < leafLen) {
            canvas.setV(Math.round(lx + tx), ly, Math.round(lz + tz), genome.sunlitCrownHex, MAT_MATTE, true);
            canvas.setV(Math.round(lx - tx), ly, Math.round(lz - tz), genome.shadowCrownHex, MAT_MATTE, true);
          }
        }
      }

      // Small bell-flower bud crown atop root-neck
      canvas.setV(ix, 3, iz, 0x456934, MAT_MATTE, false);
      canvas.setV(ix, 4, iz, bellFlower, MAT_MATTE, false);
    }
  }
}

/* ----------------------------------------------------------------------------
 * 23. BioluminescentCaveFernAndMossTree (迷宫入口与暗河畔微光蕨类菌苔簇 - bioluminescent_cave_fern_and_moss)
 *     Stepped fiddlehead crozier fronds & velvety moss rock-cushion (-0.75m)
 *     rimmed with soft celadon-jade bioluminescent spore glow.
 * -------------------------------------------------------------------------- */
export class BioluminescentCaveFernAndMossTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.BIOLUMINESCENT_CAVE_FERN_AND_MOSS,
      name: '迷宫入口微光蕨类菌苔簇',
      nameEn: 'Bioluminescent Cave-Fern & Spore-Moss Cluster',
      crownArchetype: 'multi_dome',
      baseHeightM: 2.4,
      minHeightM: 1.6,
      maxHeightM: 3.4,
      trunkVoxelRange: [1, 3],
      taperRange: [0.60, 0.80],
      leanDegRange: [5, 16],
      crownAspect: { widthToHeight: 1.25 },
      barkBasePalette: [0x3d4d42, 0x2f3d34, 0x4d6153],
      foliageBasePalette: {
        sunlit: 0x5c8f6e,
        mid: 0x3d6b4f,
        accent: 0x7cb8a8,
        emissive: 0x82c2b2,
        paletteRole: 'mana_willow',
        accentRole: 'mana_willow',
      },
      tags: ['labyrinth_entrance', 'bioluminescent_fern', 'cave_moss', 'understory'],
      lore: '簇生于十二处迷宫下沉阶梯外缘与暗河岩壁的微光卷叶蕨与绒苔，羽叶边缘凝着柔和翠青孢光，为夜行探险者标示地下入口。',
    });
  }

  computePhysicalHeightM(heightMultiplier) {
    const norm = clamp((heightMultiplier - 0.55) / 1.40, 0.0, 1.0);
    return lerp(1.6, 3.3, norm);
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.35) return 0.0;
    return env.moisture > 0.64 && env.cliffiness > 0.14 ? 0.38 : 0.02;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x2307);
    const vs = canvas.voxelSize;
    const hV = Math.max(7, Math.round(genome.heightM / vs));
    const sporeGlow = enforceHarmoniousBotanicalHex(0x82c2b2, 'emissive');

    // 1. Damp slate rock & thick bioluminescent moss cushion embedded down to -3 voxels (-0.75m <= -0.35m)
    for (let ly = -3; ly <= 2; ly++) {
      const rad = ly <= 0 ? 4.8 : 4.2 - ly * 0.5;
      for (let lz = -5; lz <= 5; lz++) {
        for (let lx = -5; lx <= 5; lx++) {
          const d = Math.hypot(lx, lz);
          if (d <= rad) {
            const h = hashBotanicalCoords(lx, ly, lz, genome.seedInt);
            const isGlowDot = ly === 2 && (h % 9 === 0);
            const col = ly <= 0 ? 0x444b48 : isGlowDot ? sporeGlow : (h & 1 ? 0x3b6347 : 0x4c7858);
            canvas.setV(lx, ly, lz, col, isGlowDot ? MAT_EMISSIVE : MAT_MATTE, false);
          }
        }
      }
    }

    // 2. 7 arching stepped fern fronds with curled fiddlehead crozier tips
    const fronds = 7;
    for (let f = 0; f < fronds; f++) {
      const ang = (f / fronds) * Math.PI * 2.0 + rng.range(-0.18, 0.18);
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const tx = -sa;
      const tz = ca;
      const reach = rng.range(4.2, 6.4);
      const peakY = Math.max(5, Math.round(hV * rng.range(0.72, 1.0)));

      for (let s = 0; s <= 7; s++) {
        const t = s / 7.0;
        const r = reach * t;
        const y = Math.round(2 + Math.sin(t * Math.PI * 0.78) * (peakY - 2));
        const cx = Math.round(ca * r);
        const cz = Math.round(sa * r);
        canvas.setV(cx, y, cz, genome.midCrownHex, MAT_MATTE, false);

        if (s >= 2 && s <= 6) {
          const pinnaSpan = s <= 4 ? 2 : 1;
          for (let p = 1; p <= pinnaSpan; p++) {
            const isTip = p === pinnaSpan && (s === 4 || s === 6);
            canvas.setV(
              Math.round(cx + tx * p),
              y,
              Math.round(cz + tz * p),
              isTip ? sporeGlow : genome.sunlitCrownHex,
              isTip ? MAT_EMISSIVE : MAT_MATTE,
              true
            );
            canvas.setV(
              Math.round(cx - tx * p),
              y,
              Math.round(cz - tz * p),
              genome.sunlitCrownHex,
              MAT_MATTE,
              true
            );
          }
        }
        // Curled fiddlehead spiral at frond apex
        if (s === 7) {
          canvas.setV(cx, y - 1, cz, sporeGlow, MAT_EMISSIVE, true);
        }
      }
    }
  }
}

/* ----------------------------------------------------------------------------
 * 24. AlchemicalMoonlightHerbBushTree (晨露月光草与苦艾灌木丛 - alchemical_moonlight_herb_bush)
 *     Aromatic woody rootstock (-0.75m), feathery silver-sage mugwort leaves
 *     (the exact puzzle herb for pacifying Living Armors!) & moonlight buds.
 * -------------------------------------------------------------------------- */
export class AlchemicalMoonlightHerbBushTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.ALCHEMICAL_MOONLIGHT_HERB_BUSH,
      name: '晨露月光草与苦艾灌木丛',
      nameEn: 'Dewy Moonlight-Herb & Silver-Mugwort Shrub',
      crownArchetype: 'multi_dome',
      baseHeightM: 2.5,
      minHeightM: 1.7,
      maxHeightM: 3.5,
      trunkVoxelRange: [1, 3],
      taperRange: [0.55, 0.75],
      leanDegRange: [4, 14],
      crownAspect: { widthToHeight: 1.15 },
      barkBasePalette: [0x594d3f, 0x473d31, 0x6b5d4d],
      foliageBasePalette: {
        sunlit: 0x9ab096,
        mid: 0x738c70,
        accent: 0xdbe3c8,
        emissive: 0xdfe6ca,
        paletteRole: 'mana_willow',
        accentRole: 'mana_willow',
      },
      tags: ['alchemical_herb', 'mugwort_puzzle', 'moonlight_herb', 'living_armor_pacifier'],
      lore: '枝叶覆银灰绒毛的苦艾与晨露月光草共生灌丛，晒干燃烟可温和劝退活动铠甲内的拟态软体虫群，花穗在夜露中泛香槟微光。',
    });
  }

  computePhysicalHeightM(heightMultiplier) {
    const norm = clamp((heightMultiplier - 0.55) / 1.40, 0.0, 1.0);
    return lerp(1.7, 3.4, norm);
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.3) return 0.0;
    return env.sacredGroveFactor > 0.1 || (env.moisture > 0.42 && env.moisture < 0.80) ? 0.32 : 0.04;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x2408);
    const vs = canvas.voxelSize;
    const hV = Math.max(7, Math.round(genome.heightM / vs));
    const moonBudHex = enforceHarmoniousBotanicalHex(0xdfe6ca, 'emissive');

    // 1. Woody aromatic rootstock & loamy stone base embedded to -3 voxels (-0.75m <= -0.35m)
    for (let ly = -3; ly <= 1; ly++) {
      const r = ly <= 0 ? 4.0 : 2.8;
      for (let lz = -4; lz <= 4; lz++) {
        for (let lx = -4; lx <= 4; lx++) {
          if (Math.hypot(lx, lz) <= r) {
            canvas.setV(lx, ly, lz, ly <= 0 ? 0x4c4033 : genome.barkPalette[0], MAT_MATTE, false);
          }
        }
      }
    }

    // 2. Multi-stemmed silver-sage mugwort bush mounds + erect moonlight flower spikes
    const stems = 5;
    for (let s = 0; s < stems; s++) {
      const az = (s / stems) * Math.PI * 2.0 + rng.range(-0.2, 0.2);
      const reach = rng.range(2.2, 3.8);
      const sx = Math.cos(az) * reach;
      const sz = Math.sin(az) * reach;
      const sy = hV * rng.range(0.56, 0.78);

      canvas.drawCurvedLimb(
        [0, -2, 0],
        [sx * 0.5, sy * 0.5, sz * 0.5],
        [sx, sy, sz],
        1.6,
        1.0,
        genome.barkPalette
      );

      canvas.stampFoliageCluster(
        sx,
        sy,
        sz,
        2.8,
        2.0,
        2.8,
        {
          midHex: genome.midCrownHex,
          sunlitHex: genome.sunlitCrownHex,
          shadowHex: genome.shadowCrownHex,
          accentHex: 0xc9d6be,
          accentProb: 0.16,
        },
        { treeHeightV: hV, airyPorosity: 0.16 }
      );

      // Erect dewy moonlight-herb raceme spike rising 2~3 voxels above silver-mugwort foliage
      const spX = Math.round(sx * 0.85);
      const spZ = Math.round(sz * 0.85);
      const spBaseY = Math.round(sy + 1);
      canvas.setV(spX, spBaseY, spZ, 0x839c7e, MAT_MATTE, false);
      canvas.setV(spX, spBaseY + 1, spZ, moonBudHex, MAT_EMISSIVE, false);
      if (s % 2 === 0) {
        canvas.setV(spX, spBaseY + 2, spZ, moonBudHex, MAT_EMISSIVE, true);
      }
    }
  }
}

/* ----------------------------------------------------------------------------
 * 25. FrostCrystalRimePineTree (霜脊雾凇冰晶冷杉 - frost_crystal_rime_pine)
 *     Towering subalpine conifer heavily draped in thick stepped micro-voxel
 *     hoarfrost & snow mantles + hanging ice-crystal prisms (-1.0m).
 * -------------------------------------------------------------------------- */
export class FrostCrystalRimePineTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.FROST_CRYSTAL_RIME_PINE,
      name: '霜脊雾凇冰晶冷杉',
      nameEn: 'Frostridge Rime-Crystal Snow Fir',
      crownArchetype: 'conical_spruce',
      baseHeightM: 11.2,
      minHeightM: 6.4,
      maxHeightM: 17.2,
      trunkVoxelRange: [2, 5],
      taperRange: [0.35, 0.52],
      leanDegRange: [2, 9],
      crownAspect: { widthToHeight: 0.48 },
      barkBasePalette: [0x3b383c, 0x2c292d, 0x4b474c],
      foliageBasePalette: {
        sunlit: 0xe8f0f6,
        mid: 0x3b5e58,
        accent: 0xc5d8e5,
        emissive: 0xbdd6e2,
        paletteRole: 'frost_rime',
        accentRole: 'frost_rime',
      },
      supportsAlpineSnowCap: true,
      tags: ['alpine_snowpeak', 'rime_frost', 'blizzard_flora', 'conifer'],
      lore: '屹立于极北霜脊风雪线的雾凇冷杉，深翠针叶层叠披覆尺许厚的阶梯状微体素雪冠与冰晶挂棱，与一角兔驼铃雪道相伴。',
    });
  }

  evaluateHabitatAffinity(env) {
    if (env.volcanicFactor > 0.2) return 0.0;
    if (env.temperature <= 0.28 || env.elevation >= 12.0 || env.macroZone === 'snow_mountain') {
      return 2.65;
    }
    return 0.0;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x2509);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = Math.max(2, genome.trunkDiameterVoxels);

    // Snow-banked buttress roots embedded down to -ROOT_EMBED_VOXELS (-1.0m)
    canvas.drawButtressRoots(diamV * 0.6, 5, diamV * 1.3 + 2.2, 5.0, genome.barkPalette);
    for (let ly = -ROOT_EMBED_VOXELS; ly <= 2; ly++) {
      const r = diamV + 2.5 - Math.max(0, ly) * 0.6;
      for (let dz = -5; dz <= 5; dz++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (Math.hypot(dx, dz) <= r) {
            canvas.setV(dx, ly, dz, ly >= 1 ? 0xe4edf4 : genome.barkPalette[0], MAT_MATTE, true);
          }
        }
      }
    }

    const leanX = Math.cos(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * hV * 0.5;
    const leanZ = Math.sin(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * hV * 0.5;
    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS, 0],
      [leanX * 0.45, hV * 0.5, leanZ * 0.45],
      [leanX, hV * 0.94, leanZ],
      diamV + 0.8,
      1.1,
      genome.barkPalette,
      { ridgeCount: 4 }
    );

    const snowCrestHex = 0xeaf1f7;
    const rimeIceHex = 0xc4d8e6;
    const deepFirHex = 0x2b4a45;
    const midFirHex = 0x3b615a;
    const crV = Math.max(4.5, genome.crownRadiusM / vs);
    const whorlCount = Math.max(5, Math.round(hV / 4.2));

    for (let w = 0; w < whorlCount; w++) {
      const t = w / Math.max(1, whorlCount - 1);
      const wy = hV * (0.22 + t * 0.70);
      const wx = leanX * (0.22 + t * 0.75);
      const wz = leanZ * (0.22 + t * 0.75);
      const tierRad = Math.max(2.2, crV * (1.05 - t * 0.72));

      // Stepped conifer needle skirt + thick upper micro-voxel snow mantle
      canvas.stampFoliageCluster(
        wx,
        wy,
        wz,
        tierRad,
        Math.max(1.8, tierRad * 0.48),
        tierRad,
        {
          midHex: midFirHex,
          sunlitHex: snowCrestHex,
          shadowHex: deepFirHex,
          accentHex: rimeIceHex,
          accentProb: 0.25,
          snowCap: true,
          snowHex: snowCrestHex,
        },
        { treeHeightV: hV, flatBottom: true, airyPorosity: 0.08 }
      );

      // Hanging rime-crystal icicle tips on outer whorl eaves
      const icicles = Math.max(3, Math.round(6 - t * 3));
      for (let ic = 0; ic < icicles; ic++) {
        const ia = (ic / icicles) * Math.PI * 2.0 + w * 0.65;
        const ix = Math.round(wx + Math.cos(ia) * (tierRad * 0.82));
        const iz = Math.round(wz + Math.sin(ia) * (tierRad * 0.82));
        const iy = Math.round(wy - 1);
        if (iy >= 3) {
          canvas.setV(ix, iy, iz, rimeIceHex, MAT_MATTE, true);
          if ((ic + w) % 2 === 0) {
            canvas.setV(ix, iy - 1, iz, snowCrestHex, MAT_MATTE, true);
          }
        }
      }
    }

    // Stepped rime-snow pinnacle spire
    const topX = Math.round(leanX);
    const topZ = Math.round(leanZ);
    const topY = Math.round(hV);
    for (let k = -2; k <= 1; k++) {
      canvas.setV(topX, topY + k, topZ, snowCrestHex, MAT_MATTE, false);
    }
  }
}

/* ----------------------------------------------------------------------------
 * 26. VolcanicCinderObsidianThornTree (烬冠余烬焦木黑曜棘树 - volcanic_cinder_obsidian_thorn_tree)
 *     Fissured charcoal-black deadwood trunk & jagged obsidian-thorn limbs
 *     revealing restrained dark-orange smoldering ember veins inside cracks (-1.0m).
 * -------------------------------------------------------------------------- */
export class VolcanicCinderObsidianThornTree extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: BOTANICAL_TREE_SPECIES_IDS.VOLCANIC_CINDER_OBSIDIAN_THORN_TREE,
      name: '烬冠余烬焦木黑曜棘树',
      nameEn: 'Cinder-Crown Smoldering Charwood & Obsidian-Thorn Tree',
      crownArchetype: 'dead_snag',
      baseHeightM: 6.8,
      minHeightM: 4.0,
      maxHeightM: 10.4,
      trunkVoxelRange: [2, 5],
      taperRange: [0.40, 0.62],
      leanDegRange: [8, 22],
      crownAspect: { widthToHeight: 0.72 },
      barkBasePalette: [0x221f21, 0x2d282a, 0x181517],
      foliageBasePalette: {
        sunlit: 0x383336,
        mid: 0x262225,
        accent: 0x474145,
        emissive: 0xb55d35,
        maxSrgbSat: 0.22,
        maxSrgbVal: 0.34,
        paletteRole: 'somber',
        accentRole: 'somber',
      },
      tags: ['volcano', 'cinder_cult', 'obsidian_thorn', 'smoldering_ember'],
      lore: '扎根东北活火山与烬冠暗域的黑曜棘刺焦木，干裂炭黑树干缝隙间透出暗橙余烬火脉，枝头凝结锋利如刃的火山黑玻璃棘刺。',
    });
  }

  evaluateHabitatAffinity(env) {
    return isVolcanicHabitatContext(env) ? 2.4 : 0.0;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x2610);
    const vs = canvas.voxelSize;
    const hV = genome.heightM / vs;
    const diamV = Math.max(2, genome.trunkDiameterVoxels);
    const forkYV = hV * 0.44;
    const emberDarkOrange = 0xb86238;
    const emberDeepRed = 0x8c4a2b;
    const obsidianSpikeHex = 0x2f2d34;

    // 1. Clawed obsidian & ash basal root mound embedded to -ROOT_EMBED_VOXELS (-1.0m)
    canvas.drawButtressRoots(diamV * 0.68, 6, diamV * 1.45 + 2.2, 5.0, genome.barkPalette, {
      ridgeCount: 5,
    });
    for (let ly = -ROOT_EMBED_VOXELS; ly <= 1; ly++) {
      for (let dz = -3; dz <= 3; dz++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dz * dz <= 10) {
            canvas.setV(dx, ly, dz, ly === 1 && ((dx + dz) & 3) === 0 ? emberDeepRed : genome.barkPalette[2], ly === 1 && ((dx + dz) & 3) === 0 ? MAT_EMISSIVE : MAT_MATTE, true);
          }
        }
      }
    }

    const leanX = Math.cos(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV * 1.3;
    const leanZ = Math.sin(genome.leanAzimuthRad) * Math.sin(genome.leanAngleRad) * forkYV * 1.3;

    // 2. Cracked charcoal main trunk
    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS, 0],
      [leanX * 0.45, forkYV * 0.5, leanZ * 0.45],
      [leanX, forkYV, leanZ],
      diamV + 0.9,
      Math.max(1.6, diamV * 0.62),
      genome.barkPalette,
      { ridgeCount: 5, twistRate: 1.1, ashTopHex: 0x423d3f }
    );

    // Carve restrained glowing dark-orange ember vein along trunk fissure!
    const veinSteps = Math.max(6, Math.round(forkYV));
    for (let s = 1; s < veinSteps; s += 2) {
      const t = s / veinSteps;
      const va = genome.sCurvePhase + t * 2.8;
      const vx = Math.round(leanX * t + Math.cos(va) * (diamV * 0.36));
      const vz = Math.round(leanZ * t + Math.sin(va) * (diamV * 0.36));
      canvas.setV(vx, s, vz, s % 4 === 1 ? emberDarkOrange : emberDeepRed, MAT_EMISSIVE, false);
    }

    // 3. Twisted black-thorn boughs & stepped obsidian blade thorns
    const crV = genome.crownRadiusM / vs;
    const limbs = Math.max(4, genome.branchCount + 1);
    for (let b = 0; b < limbs; b++) {
      const az = genome.branchAzimuths[b % genome.branchAzimuths.length] + b * 0.25;
      const reach = crV * rng.range(0.65, 1.05);
      const endY = forkYV + (hV - forkYV) * rng.range(0.48, 0.98);
      const endX = leanX + Math.cos(az) * reach;
      const endZ = leanZ + Math.sin(az) * reach;

      canvas.drawCurvedLimb(
        [leanX, forkYV * 0.92, leanZ],
        [leanX + Math.cos(az - 0.3) * reach * 0.55, (forkYV + endY) * 0.56, leanZ + Math.sin(az - 0.3) * reach * 0.55],
        [endX, endY, endZ],
        Math.max(1.3, diamV * 0.5),
        0.9,
        genome.barkPalette
      );

      // Stepped jagged obsidian thorns jutting along limb
      for (let th = 1; th <= 3; th++) {
        const tt = th / 3.5;
        const tx = Math.round(lerp(leanX, endX, tt));
        const ty = Math.round(lerp(forkYV, endY, tt));
        const tz = Math.round(lerp(leanZ, endZ, tt));
        const dir = th % 2 === 0 ? 1 : -1;
        canvas.setV(tx + dir, ty + 1, tz, obsidianSpikeHex, MAT_MATTE, false);
        canvas.setV(tx + dir * 2, ty + 2, tz, obsidianSpikeHex, MAT_MATTE, true);
        if (th === 2) {
          canvas.setV(tx, ty, tz, emberDarkOrange, MAT_EMISSIVE, false);
        }
      }
    }
  }
}

export const BOTANICAL_TREE_ARCHETYPES = Object.freeze([
  new AncientGnarledOakTree(),
  new ToweringAlpineSpruceTree(),
  new SlenderSilverBirchTree(),
  new WeepingRiverWillowTree(),
  new WindsweptCliffPineTree(),
  new CrimsonAutumnMapleTree(),
  new BlossomSakuraJacarandaTree(),
  new CharredVolcanicDeadwoodTree(),
  new BlightedTwistedSwampTree(),
  new CoastalSaltCypressPalmTree(),
  new PlateauFlatAcaciaTree(),
  new OrchardFruitBearingTree(),
  new ColossalElvenWorldBoughTree(),
  new SubalpineLarchTree(),
  new CoastalUmbrellaStonePineTree(),
  new AlpineBristleconeGnarledTree(),
  new IsekaiSpiritSakuraTree(),
  new SubterraneanColossalAzureShroomTree(),
  new GoldenCountrySunAppleTree(),
  new LeylineManaCrystalWillowTree(),
  new BarometzLambPodVineTrellisTree(),
  new MistfenMandrakeRosettePatchTree(),
  new BioluminescentCaveFernAndMossTree(),
  new AlchemicalMoonlightHerbBushTree(),
  new FrostCrystalRimePineTree(),
  new VolcanicCinderObsidianThornTree(),
]);

/* ============================================================================
 * V19 8 Companion Understory Shrubs, Creeping Wall Ivy, Krummholz & Forest-Floor Archetypes
 * ========================================================================== */

export class WildHawthornBerryShrubArchetype extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: V19_UNDERSTORY_COMPANION_SPECIES_IDS.WILD_HAWTHORN_BERRY_SHRUB,
      name: '野山楂浆果灌木丛',
      crownArchetype: 'understory_berry_shrub',
      baseHeightM: 2.15,
      minHeightM: 1.15,
      maxHeightM: 3.35,
      trunkVoxelRange: [1, 2],
      taperRange: [0.55, 0.78],
      leanDegRange: [6, 22],
      crownAspect: { widthToHeight: 1.18 },
      barkBasePalette: [0x544232, 0x433325, 0x634f3d],
      foliageBasePalette: {
        sunlit: 0x698f38,
        mid: 0x476b27,
        accent: 0xb24332,
        accentRole: 'fruit_accent',
      },
      habitatPrefs: { elevationRange: [3.8, 11.5], moistureRange: [0.32, 0.82], temperatureRange: [0.30, 0.76] },
    });
    this.isUnderstoryShrubOrFeature = true;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x811a);
    const hV = Math.max(5, Math.round(genome.heightM / canvas.voxelSize));
    const stems = rng.int(4, 6);
    canvas.drawButtressRoots(1.2, 4, 2.4, 1.5, genome.barkPalette, { baseAzimuth: rng.range(0, 6.28) });
    for (let i = 0; i < stems; i++) {
      const ang = (i / stems) * Math.PI * 2.0 + rng.range(-0.32, 0.32);
      const spread = (2.4 + rng.range(0.6, 2.2)) * (hV / 8.0);
      const topY = Math.max(4, Math.round(hV * rng.range(0.62, 0.96)));
      const tx = Math.cos(ang) * spread;
      const tz = Math.sin(ang) * spread;
      canvas.drawCurvedLimb(
        [Math.cos(ang) * 0.4, -ROOT_EMBED_VOXELS + 1, Math.sin(ang) * 0.4],
        [tx * 0.55, topY * 0.48, tz * 0.55],
        [tx, topY, tz],
        1.45,
        0.95,
        genome.barkPalette
      );
      canvas.stampFoliageCluster(
        tx,
        topY,
        tz,
        rng.range(2.2, 3.3),
        rng.range(1.7, 2.5),
        rng.range(2.2, 3.3),
        {
          midHex: genome.midCrownHex,
          sunlitHex: genome.sunlitCrownHex,
          shadowHex: genome.shadowCrownHex,
          accentHex: genome.accentHex || 0xad3e2f,
          accentProb: 0.14,
          snowCap: genome.hasSnowCap,
        },
        { treeHeightV: hV, airyPorosity: 0.16 }
      );
    }
  }
}

export class HazelnutUnderstoryShrubArchetype extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: V19_UNDERSTORY_COMPANION_SPECIES_IDS.HAZELNUT_UNDERSTORY_SHRUB,
      name: '榛子矮灌丛',
      crownArchetype: 'understory_hazel_clump',
      baseHeightM: 2.35,
      minHeightM: 1.25,
      maxHeightM: 3.60,
      trunkVoxelRange: [1, 2],
      taperRange: [0.52, 0.76],
      leanDegRange: [8, 24],
      crownAspect: { widthToHeight: 1.24 },
      barkBasePalette: [0x5c4733, 0x4b3828, 0x6e563f],
      foliageBasePalette: {
        sunlit: 0x759c3e,
        mid: 0x4f752b,
        accent: 0x9c7342,
        accentRole: 'autumn',
      },
      habitatPrefs: { elevationRange: [3.8, 10.8], moistureRange: [0.36, 0.86], temperatureRange: [0.32, 0.75] },
    });
    this.isUnderstoryShrubOrFeature = true;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x822b);
    const hV = Math.max(5, Math.round(genome.heightM / canvas.voxelSize));
    const shoots = rng.int(5, 7);
    canvas.drawButtressRoots(1.2, 4, 2.2, 1.4, genome.barkPalette);
    for (let s = 0; s < shoots; s++) {
      const ang = (s / shoots) * Math.PI * 2.0 + rng.range(-0.26, 0.26);
      const outR = rng.range(2.2, 4.1) * (hV / 9.0);
      const sy = Math.max(4, Math.round(hV * rng.range(0.58, 0.98)));
      const ex = Math.cos(ang) * outR;
      const ez = Math.sin(ang) * outR;
      canvas.drawCurvedLimb(
        [0, -ROOT_EMBED_VOXELS + 1, 0],
        [ex * 0.46, sy * 0.54, ez * 0.46],
        [ex, sy, ez],
        1.3,
        0.9,
        genome.barkPalette
      );
      canvas.stampFoliageCluster(
        ex,
        sy + 0.4,
        ez,
        rng.range(2.3, 3.5),
        rng.range(1.6, 2.4),
        rng.range(2.3, 3.5),
        {
          midHex: genome.midCrownHex,
          sunlitHex: genome.sunlitCrownHex,
          shadowHex: genome.shadowCrownHex,
          accentHex: genome.accentHex || 0x9c7342,
          accentProb: 0.09,
          snowCap: genome.hasSnowCap,
        },
        { treeHeightV: hV, airyPorosity: 0.15 }
      );
    }
  }
}

export class BriarWildRoseThicketArchetype extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: V19_UNDERSTORY_COMPANION_SPECIES_IDS.BRIAR_WILD_ROSE_THICKET,
      name: '荆棘蔷薇丛',
      crownArchetype: 'arching_briar_thicket',
      baseHeightM: 1.75,
      minHeightM: 1.0,
      maxHeightM: 2.75,
      trunkVoxelRange: [1, 2],
      taperRange: [0.60, 0.85],
      leanDegRange: [10, 28],
      crownAspect: { widthToHeight: 1.36 },
      barkBasePalette: [0x473a2b, 0x3b3022, 0x564833],
      foliageBasePalette: {
        sunlit: 0x5f8733,
        mid: 0x3e6222,
        accent: 0xdca5ab,
        accentRole: 'blossom',
      },
      habitatPrefs: { elevationRange: [3.8, 10.5], moistureRange: [0.28, 0.78], temperatureRange: [0.34, 0.80] },
    });
    this.isUnderstoryShrubOrFeature = true;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x833c);
    const hV = Math.max(4, Math.round(genome.heightM / canvas.voxelSize));
    const canes = rng.int(5, 8);
    canvas.drawButtressRoots(1.15, 4, 2.2, 1.2, genome.barkPalette);
    for (let c = 0; c < canes; c++) {
      const ang = (c / canes) * Math.PI * 2.0 + rng.range(-0.3, 0.3);
      const archR = rng.range(2.4, 4.4) * (hV / 7.0);
      const peakY = Math.max(3, Math.round(hV * rng.range(0.68, 1.0)));
      const tipY = Math.max(2, Math.round(peakY * 0.58));
      canvas.drawCurvedLimb(
        [0, -ROOT_EMBED_VOXELS + 1, 0],
        [Math.cos(ang) * archR * 0.58, peakY + 0.8, Math.sin(ang) * archR * 0.58],
        [Math.cos(ang) * archR, tipY, Math.sin(ang) * archR],
        1.25,
        0.9,
        genome.barkPalette
      );
      canvas.stampFoliageCluster(
        Math.cos(ang) * archR * 0.68,
        peakY * 0.82,
        Math.sin(ang) * archR * 0.68,
        rng.range(1.9, 2.9),
        rng.range(1.4, 2.0),
        rng.range(1.9, 2.9),
        {
          midHex: genome.midCrownHex,
          sunlitHex: genome.sunlitCrownHex,
          shadowHex: genome.shadowCrownHex,
          accentHex: (c & 1) === 0 ? (genome.accentHex || 0xdca5ab) : 0xf0e9df,
          accentProb: 0.13,
          snowCap: genome.hasSnowCap,
        },
        { treeHeightV: hV, airyPorosity: 0.18 }
      );
    }
  }
}

export class WoodlandCamelliaShrubArchetype extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: V19_UNDERSTORY_COMPANION_SPECIES_IDS.WOODLAND_CAMELLIA_SHRUB,
      name: '山茶灌木',
      crownArchetype: 'glossy_camellia_mound',
      baseHeightM: 2.05,
      minHeightM: 1.15,
      maxHeightM: 3.15,
      trunkVoxelRange: [1, 2],
      taperRange: [0.55, 0.75],
      leanDegRange: [4, 16],
      crownAspect: { widthToHeight: 1.12 },
      barkBasePalette: [0x58493a, 0x473a2e, 0x695848],
      foliageBasePalette: {
        sunlit: 0x4f7c33,
        mid: 0x315922,
        accent: 0xba4c52,
        accentRole: 'fruit_accent',
      },
      habitatPrefs: { elevationRange: [4.0, 10.2], moistureRange: [0.42, 0.90], temperatureRange: [0.38, 0.82] },
    });
    this.isUnderstoryShrubOrFeature = true;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x844d);
    const hV = Math.max(5, Math.round(genome.heightM / canvas.voxelSize));
    canvas.drawButtressRoots(1.25, 4, 2.3, 1.4, genome.barkPalette);
    const branches = rng.int(4, 6);
    for (let b = 0; b < branches; b++) {
      const ang = (b / branches) * Math.PI * 2.0 + rng.range(-0.24, 0.24);
      const rad = rng.range(1.6, 3.0) * (hV / 8.0);
      const by = Math.max(3, Math.round(hV * rng.range(0.55, 0.92)));
      canvas.drawCurvedLimb(
        [0, -ROOT_EMBED_VOXELS + 1, 0],
        [Math.cos(ang) * rad * 0.5, by * 0.5, Math.sin(ang) * rad * 0.5],
        [Math.cos(ang) * rad, by, Math.sin(ang) * rad],
        1.4,
        0.95,
        genome.barkPalette
      );
      canvas.stampFoliageCluster(
        Math.cos(ang) * rad * 0.88,
        by + 0.5,
        Math.sin(ang) * rad * 0.88,
        rng.range(2.1, 3.1),
        rng.range(1.8, 2.5),
        rng.range(2.1, 3.1),
        {
          midHex: genome.midCrownHex,
          sunlitHex: genome.sunlitCrownHex,
          shadowHex: genome.shadowCrownHex,
          accentHex: (b % 3 === 0) ? 0xefe9df : (genome.accentHex || 0xb5484e),
          accentProb: 0.11,
          snowCap: genome.hasSnowCap,
        },
        { treeHeightV: hV, airyPorosity: 0.10 }
      );
    }
  }
}

export class MossyFallenLogArchetype extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: V19_UNDERSTORY_COMPANION_SPECIES_IDS.MOSSY_FALLEN_LOG,
      name: '青苔木耳朽烂倒木',
      crownArchetype: 'forest_floor_nurse_log',
      baseHeightM: 1.25,
      minHeightM: 0.85,
      maxHeightM: 1.95,
      trunkVoxelRange: [2, 4],
      taperRange: [0.80, 0.92],
      leanDegRange: [0, 6],
      crownAspect: { widthToHeight: 2.8 },
      barkBasePalette: [0x4b3522, 0x3b2819, 0x5c422b],
      foliageBasePalette: {
        sunlit: 0x628f34,
        mid: 0x456e25,
        accent: 0xbf682a,
        accentRole: 'autumn',
      },
      habitatPrefs: { elevationRange: [3.8, 13.0], moistureRange: [0.38, 0.95], temperatureRange: [0.22, 0.80] },
    });
    this.isUnderstoryShrubOrFeature = true;
  }

  sculptTree(canvas, genome, options = {}) {
    const rng = createSeededRng(genome.seedInt, 0x855e);
    const palette = {
      barkPalette: genome.barkPalette,
      mossPalette: [genome.midCrownHex, genome.sunlitCrownHex, genome.shadowCrownHex],
      sapwoodLightHex: 0xd4ae78,
      heartwoodRingHex: 0x8c6035,
      humusHex: 0x241911,
      fungiCapHex: genome.accentHex || 0xbf682a,
      fungiRimHex: 0xf2e4c4,
      stemDarkHex: 0x57402a,
      stemGreenHex: 0x4d7820,
      leafSunHex: genome.sunlitCrownHex,
      leafMidHex: genome.midCrownHex,
      leafTipHex: 0x8ab846,
    };
    const yawRad = typeof options.yaw === 'number' ? options.yaw : genome.leanAzimuthRad;
    const lenV = Math.max(11, Math.round((rng.range(3.2, 4.8) * (genome.statureScale || 1.0)) / canvas.voxelSize));
    const radV = Math.max(1.9, (rng.range(0.42, 0.62) * Math.sqrt(genome.statureScale || 1.0)) / canvas.voxelSize);
    const res = sculptMossyFallenNurseLog(canvas, 0, 0, yawRad, lenV, radV, ROOT_EMBED_VOXELS, rng, palette);
    const shoots = rng.int(2, 4);
    for (let i = 0; i < shoots; i++) {
      const u = rng.range(0.20, 0.80);
      const s = (u - 0.5) * lenV;
      const onSpine = i === 0;
      const lat = onSpine ? 0 : (i % 2 === 0 ? 1 : -1) * (radV + rng.range(1.0, 2.0));
      sculptCompanionSaplingShoot(
        canvas,
        res.dirX * s + res.perpX * lat,
        onSpine ? Math.round(radV * 1.55) : 0,
        res.dirZ * s + res.perpZ * lat,
        rng.range(0.60, 1.15) / canvas.voxelSize,
        rng,
        palette
      );
    }
  }
}

export class HollowTreeStumpArchetype extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: V19_UNDERSTORY_COMPANION_SPECIES_IDS.HOLLOW_TREE_STUMP,
      name: '中空青苔老树桩',
      crownArchetype: 'hollow_ringed_stump',
      baseHeightM: 1.15,
      minHeightM: 0.78,
      maxHeightM: 1.75,
      trunkVoxelRange: [3, 5],
      taperRange: [0.78, 0.90],
      leanDegRange: [0, 5],
      crownAspect: { widthToHeight: 1.6 },
      barkBasePalette: [0x4c3522, 0x3a2718, 0x5d422b],
      foliageBasePalette: {
        sunlit: 0x628f34,
        mid: 0x446d24,
        accent: 0xc26a2b,
        accentRole: 'autumn',
      },
      habitatPrefs: { elevationRange: [3.8, 13.5], moistureRange: [0.30, 0.92], temperatureRange: [0.20, 0.80] },
    });
    this.isUnderstoryShrubOrFeature = true;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x866f);
    const palette = {
      barkPalette: genome.barkPalette,
      mossPalette: [genome.midCrownHex, genome.sunlitCrownHex, genome.shadowCrownHex],
      sapwoodLightHex: 0xd6b07a,
      heartwoodRingHex: 0x8e6135,
      humusHex: 0x22170f,
      fungiCapHex: genome.accentHex || 0xc26a2b,
      fungiRimHex: 0xf4e6c6,
      stemDarkHex: 0x57402a,
      stemGreenHex: 0x4c7820,
      leafSunHex: genome.sunlitCrownHex,
      leafMidHex: genome.midCrownHex,
      leafTipHex: 0x8ab846,
    };
    const radV = Math.max(2.6, (rng.range(0.58, 0.88) * Math.sqrt(genome.statureScale || 1.0)) / canvas.voxelSize);
    const hV = Math.max(4, Math.round(genome.heightM / canvas.voxelSize));
    sculptHollowRingedStump(canvas, 0, 0, radV, hV, ROOT_EMBED_VOXELS, rng, palette);
    for (let i = 0; i < 2; i++) {
      const a = rng.range(0, Math.PI * 2.0);
      const d = radV + rng.range(1.2, 2.4);
      sculptCompanionSaplingShoot(canvas, Math.cos(a) * d, 0, Math.sin(a) * d, rng.range(0.55, 1.05) / canvas.voxelSize, rng, palette);
    }
  }
}

export class CreepingWallIvyArchetype extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: V19_UNDERSTORY_COMPANION_SPECIES_IDS.CREEPING_WALL_IVY,
      name: '攀壁垂挂常春藤爬山虎',
      crownArchetype: 'cliff_and_ruin_wall_ivy',
      baseHeightM: 2.95,
      minHeightM: 1.60,
      maxHeightM: 4.80,
      trunkVoxelRange: [1, 2],
      taperRange: [0.65, 0.88],
      leanDegRange: [2, 10],
      crownAspect: { widthToHeight: 0.92 },
      barkBasePalette: [0x544434, 0x423426, 0x655240],
      foliageBasePalette: {
        sunlit: 0x5e8a33,
        mid: 0x3b6321,
        accent: 0xa84a2d,
        accentRole: 'autumn',
      },
      habitatPrefs: { elevationRange: [3.8, 14.0], moistureRange: [0.32, 0.92], temperatureRange: [0.26, 0.82] },
    });
    this.isUnderstoryShrubOrFeature = true;
  }

  sculptTree(canvas, genome, options = {}) {
    const rng = createSeededRng(genome.seedInt, 0x8771);
    const hV = Math.max(7, Math.round(genome.heightM / canvas.voxelSize));
    const wallAz = typeof options.wallNormalAzimuthRad === 'number'
      ? options.wallNormalAzimuthRad
      : genome.leanAzimuthRad;
    const nx = Math.cos(wallAz);
    const nz = Math.sin(wallAz);
    const tx = -nz;
    const tz = nx;

    // Grounded woody rootstock gripping down to -ROOT_EMBED_VOXELS at the wall/cliff toe
    for (let ry = -ROOT_EMBED_VOXELS; ry <= 2; ry++) {
      canvas.setV(0, ry, 0, genome.barkPalette[0], MAT_MATTE, false);
      canvas.setV(Math.round(tx), ry, Math.round(tz), genome.barkPalette[1], MAT_MATTE, false);
    }

    const vineCount = rng.int(4, 6);
    const halfSpanV = rng.range(3.2, 5.4);
    for (let v = 0; v < vineCount; v++) {
      const lat0 = lerp(-halfSpanV * 0.45, halfSpanV * 0.45, v / Math.max(1, vineCount - 1));
      const latTop = lat0 + rng.range(-2.2, 2.2);
      const topY = Math.max(6, Math.round(hV * rng.range(0.68, 1.0)));
      canvas.drawCurvedLimb(
        [tx * lat0 * 0.4, -ROOT_EMBED_VOXELS + 1, tz * lat0 * 0.4],
        [tx * ((lat0 + latTop) * 0.5) + nx * 0.45, topY * 0.52, tz * ((lat0 + latTop) * 0.5) + nz * 0.45],
        [tx * latTop + nx * 0.65, topY, tz * latTop + nz * 0.65],
        1.2,
        0.88,
        genome.barkPalette
      );

      // Overlapping palmate ivy leaf pads & cascading hanging tendrils
      const pads = rng.int(2, 4);
      for (let p = 0; p < pads; p++) {
        const u = (p + 1) / (pads + 0.4);
        const py = Math.max(3, Math.round(topY * u));
        const plat = lerp(lat0 * 0.5, latTop, u);
        const px = tx * plat + nx * 0.85;
        const pz = tz * plat + nz * 0.85;
        canvas.stampFoliageCluster(
          px,
          py,
          pz,
          rng.range(1.4, 2.2),
          rng.range(1.3, 2.0),
          rng.range(1.4, 2.2),
          {
            midHex: genome.midCrownHex,
            sunlitHex: genome.sunlitCrownHex,
            shadowHex: genome.shadowCrownHex,
            accentHex: genome.accentHex || 0xa84a2d,
            accentProb: 0.10,
            snowCap: genome.hasSnowCap,
          },
          { treeHeightV: hV, airyPorosity: 0.16 }
        );
      }

      // Cascading curtain strands draping outward from cliff ledge / broken ruin wall crest
      const dropV = rng.range(3.0, Math.max(4.0, topY * 0.58));
      canvas.stampHangingStrand(
        tx * latTop + nx * 1.25,
        topY,
        tz * latTop + nz * 1.25,
        dropV,
        nx * rng.range(0.4, 1.2) + tx * rng.range(-0.5, 0.5),
        nz * rng.range(0.4, 1.2) + tz * rng.range(-0.5, 0.5),
        genome.sunlitCrownHex,
        (v & 1) === 0 ? genome.midCrownHex : (genome.accentHex || 0xa84a2d)
      );
    }
  }
}

export class WindsweptKrummholzPineArchetype extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: V19_UNDERSTORY_COMPANION_SPECIES_IDS.WINDSWEPT_KRUMMHOLZ_PINE,
      name: '高山风口弯曲旗形矮松',
      crownArchetype: 'alpine_flag_krummholz',
      baseHeightM: 2.45,
      minHeightM: 1.35,
      maxHeightM: 3.85,
      trunkVoxelRange: [2, 3],
      taperRange: [0.46, 0.68],
      leanDegRange: [28, 48],
      crownAspect: { widthToHeight: 1.55 },
      barkBasePalette: [0x5e5347, 0x4a4036, 0x786d60],
      foliageBasePalette: {
        sunlit: 0x4a7540,
        mid: 0x2d542b,
        accent: 0x8b9e8c,
      },
      habitatPrefs: { elevationRange: [8.2, 16.0], moistureRange: [0.18, 0.72], temperatureRange: [0.08, 0.42] },
    });
    this.isUnderstoryShrubOrFeature = true;
    this.supportsAlpineSnowCap = true;
  }

  sculptTree(canvas, genome, options = {}) {
    const rng = createSeededRng(genome.seedInt, 0x8882);
    const hV = Math.max(5, Math.round(genome.heightM / canvas.voxelSize));
    const windAz = typeof options.windAzimuthRad === 'number' ? options.windAzimuthRad : genome.leanAzimuthRad;
    const wxDir = Math.cos(windAz);
    const wzDir = Math.sin(windAz);
    const pxDir = -wzDir;
    const pzDir = wxDir;

    // Clinging rock-crevice roots gripping down to -ROOT_EMBED_VOXELS
    canvas.drawButtressRoots(1.6, 5, 3.4, 2.0, genome.barkPalette, { baseAzimuth: windAz });

    // Contorted prostrate trunk bent sharply leeward by alpine gales (bleached windward ash bark)
    const reachV = Math.max(6, Math.round(hV * rng.range(1.25, 1.65)));
    canvas.drawCurvedLimb(
      [0, -ROOT_EMBED_VOXELS + 1, 0],
      [wxDir * reachV * 0.35, hV * 0.68, wzDir * reachV * 0.35],
      [wxDir * reachV, hV * 0.86, wzDir * reachV],
      2.3,
      1.1,
      genome.barkPalette,
      { ridgeCount: 4, ashTopHex: 0x9c958a }
    );

    // 3 Leeward horizontal flag-shaped needle mats (bare windward stem, dense leeward banner!)
    const tiers = 3;
    for (let t = 0; t < tiers; t++) {
      const u = 0.36 + (t / Math.max(1, tiers - 1)) * 0.64;
      const latJitter = (t - 1) * rng.range(1.1, 1.9);
      const bx = wxDir * (reachV * u) + pxDir * latJitter;
      const bz = wzDir * (reachV * u) + pzDir * latJitter;
      const by = Math.max(3, Math.round(hV * (0.54 + u * 0.36)));
      canvas.drawCurvedLimb(
        [wxDir * (reachV * (u - 0.18)), by - 0.8, wzDir * (reachV * (u - 0.18))],
        [bx * 0.85, by, bz * 0.85],
        [bx + wxDir * 1.8, by + 0.3, bz + wzDir * 1.8],
        1.35,
        0.9,
        genome.barkPalette
      );
      canvas.stampFoliageCluster(
        bx + wxDir * 1.4,
        by + 0.5,
        bz + wzDir * 1.4,
        rng.range(2.6, 3.8),
        rng.range(1.1, 1.6),
        rng.range(2.4, 3.5),
        {
          midHex: genome.midCrownHex,
          sunlitHex: genome.sunlitCrownHex,
          shadowHex: genome.shadowCrownHex,
          snowCap: genome.hasSnowCap,
        },
        { treeHeightV: hV, flatBottom: true, flatTop: true, airyPorosity: 0.11 }
      );
    }
  }
}

export const V19_UNDERSTORY_COMPANION_ARCHETYPES = Object.freeze([
  new WildHawthornBerryShrubArchetype(),
  new HazelnutUnderstoryShrubArchetype(),
  new BriarWildRoseThicketArchetype(),
  new WoodlandCamelliaShrubArchetype(),
  new MossyFallenLogArchetype(),
  new HollowTreeStumpArchetype(),
  new CreepingWallIvyArchetype(),
  new WindsweptKrummholzPineArchetype(),
]);

export const V19_UNDERSTORY_COMPANION_ARCHETYPE_MAP = Object.freeze(
  Object.fromEntries(V19_UNDERSTORY_COMPANION_ARCHETYPES.map((arch) => [arch.id, arch]))
);

/* ============================================================================
 * V19 R8-04: 5 Harvestable Natural Dye-Flower & Wild Blueberry Shrub Archetypes
 *   Pure stepped 0.25m MicroVoxelVolume (0 smooth geometry primitives), causally
 *   distributed across alluvial meadows, river-valley forest edges, and fault plateaus.
 * ========================================================================== */

export class CrimsonMadderDyeShrubArchetype extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.CRIMSON_MADDER_DYE_SHRUB,
      name: '绯红茜草花丛',
      crownArchetype: 'sprawling_madder_dye_bush',
      baseHeightM: 1.25,
      minHeightM: 0.80,
      maxHeightM: 1.85,
      trunkVoxelRange: [1, 2],
      taperRange: [0.65, 0.85],
      leanDegRange: [8, 22],
      crownAspect: { widthToHeight: 1.48 },
      barkBasePalette: [0x7a3828, 0x5c2b1f, 0x8f4632],
      foliageBasePalette: {
        sunlit: 0x678f34,
        mid: 0x456b24,
        accent: 0xc94838,
        accentRole: 'dye_blossom',
      },
      habitatPrefs: { elevationRange: [3.9, 8.2], moistureRange: [0.44, 0.86], temperatureRange: [0.40, 0.84] },
    });
    this.isUnderstoryShrubOrFeature = true;
    this.dyePasteCategory = 'crimson_madder_paste';
    this.pollinatorAttraction = 0.86;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x8911);
    const hV = Math.max(4, Math.round(genome.heightM / canvas.voxelSize));
    // Terracotta-red dye rootstock anchored into soil
    canvas.drawButtressRoots(1.25, 4, 2.2, 1.3, genome.barkPalette, { baseAzimuth: rng.range(0, 6.28) });
    const runners = rng.int(5, 7);
    const blossomHex = enforceHarmoniousBotanicalHex(genome.accentHex || 0xc94838, 'dye_blossom');
    for (let i = 0; i < runners; i++) {
      const ang = (i / runners) * Math.PI * 2.0 + rng.range(-0.28, 0.28);
      const outR = rng.range(1.8, 3.3) * (hV / 5.5);
      const topY = Math.max(3, Math.round(hV * rng.range(0.68, 1.0)));
      const tx = Math.cos(ang) * outR;
      const tz = Math.sin(ang) * outR;
      canvas.drawCurvedLimb(
        [0, -ROOT_EMBED_VOXELS + 1, 0],
        [tx * 0.52, topY * 0.55, tz * 0.52],
        [tx, topY, tz],
        1.15,
        0.85,
        genome.barkPalette
      );
      canvas.stampFoliageCluster(
        tx * 0.88,
        topY,
        tz * 0.88,
        rng.range(1.6, 2.5),
        rng.range(1.2, 1.8),
        rng.range(1.6, 2.5),
        {
          midHex: genome.midCrownHex,
          sunlitHex: genome.sunlitCrownHex,
          shadowHex: genome.shadowCrownHex,
          accentHex: blossomHex,
          accentProb: 0.24,
          snowCap: genome.hasSnowCap,
        },
        { treeHeightV: hV, airyPorosity: 0.14 }
      );
      canvas.setV(Math.round(tx), topY + 1, Math.round(tz), blossomHex, MAT_MATTE, true);
    }
  }
}

export class WoadYellowBlossomShrubArchetype extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.WOAD_YELLOW_BLOSSOM_SHRUB,
      name: '菘蓝小黄花丛',
      crownArchetype: 'corymbose_woad_panicle_bush',
      baseHeightM: 1.45,
      minHeightM: 0.92,
      maxHeightM: 2.15,
      trunkVoxelRange: [1, 2],
      taperRange: [0.60, 0.82],
      leanDegRange: [4, 16],
      crownAspect: { widthToHeight: 1.22 },
      barkBasePalette: [0x4c5c43, 0x3b4934, 0x5d6e52],
      foliageBasePalette: {
        sunlit: 0x52825e,
        mid: 0x376347,
        accent: 0xe6c335,
        accentRole: 'dye_blossom',
      },
      habitatPrefs: { elevationRange: [4.0, 9.6], moistureRange: [0.42, 0.84], temperatureRange: [0.36, 0.78] },
    });
    this.isUnderstoryShrubOrFeature = true;
    this.dyePasteCategory = 'woad_indigo_paste';
    this.pollinatorAttraction = 0.90;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x8922);
    const hV = Math.max(4, Math.round(genome.heightM / canvas.voxelSize));
    canvas.drawButtressRoots(1.15, 4, 2.0, 1.2, genome.barkPalette);
    // Basal glaucous woad rosette leaves near ground (indigo-bearing foliage!)
    canvas.stampFoliageCluster(
      0,
      1.4,
      0,
      2.4,
      1.1,
      2.4,
      {
        midHex: genome.midCrownHex,
        sunlitHex: genome.sunlitCrownHex,
        shadowHex: genome.shadowCrownHex,
        snowCap: false,
      },
      { treeHeightV: hV, flatBottom: true, airyPorosity: 0.08 }
    );
    const yellowFloretHex = enforceHarmoniousBotanicalHex(genome.accentHex || 0xe6c335, 'dye_blossom');
    const stalks = rng.int(4, 6);
    for (let s = 0; s < stalks; s++) {
      const ang = (s / stalks) * Math.PI * 2.0 + rng.range(-0.24, 0.24);
      const rad = rng.range(1.2, 2.4) * (hV / 6.0);
      const sy = Math.max(4, Math.round(hV * rng.range(0.75, 1.05)));
      const ex = Math.cos(ang) * rad;
      const ez = Math.sin(ang) * rad;
      canvas.drawCurvedLimb(
        [0, -ROOT_EMBED_VOXELS + 1, 0],
        [ex * 0.45, sy * 0.55, ez * 0.45],
        [ex, sy, ez],
        1.1,
        0.85,
        genome.barkPalette
      );
      canvas.stampFoliageCluster(
        ex,
        sy + 0.4,
        ez,
        rng.range(1.5, 2.3),
        rng.range(1.0, 1.5),
        rng.range(1.5, 2.3),
        {
          midHex: yellowFloretHex,
          sunlitHex: shiftBotanicalColorHex(yellowFloretHex, 4, 0.04, 0.08),
          shadowHex: genome.sunlitCrownHex,
          accentHex: genome.midCrownHex,
          accentProb: 0.22,
          snowCap: genome.hasSnowCap,
        },
        { treeHeightV: hV, flatTop: true, airyPorosity: 0.14 }
      );
    }
  }
}

export class WarmMarigoldMeadowClusterArchetype extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.WARM_MARIGOLD_MEADOW_CLUSTER,
      name: '暖阳金盏花甸丛',
      crownArchetype: 'sunlit_marigold_cushion',
      baseHeightM: 1.05,
      minHeightM: 0.72,
      maxHeightM: 1.55,
      trunkVoxelRange: [1, 2],
      taperRange: [0.68, 0.88],
      leanDegRange: [4, 15],
      crownAspect: { widthToHeight: 1.56 },
      barkBasePalette: [0x4c6130, 0x3b4d24, 0x5c733b],
      foliageBasePalette: {
        sunlit: 0x6d9938,
        mid: 0x4b7526,
        accent: 0xe39424,
        accentRole: 'dye_blossom',
      },
      habitatPrefs: { elevationRange: [3.8, 8.6], moistureRange: [0.38, 0.80], temperatureRange: [0.42, 0.88] },
    });
    this.isUnderstoryShrubOrFeature = true;
    this.dyePasteCategory = 'saffron_marigold_paste';
    this.pollinatorAttraction = 0.96;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x8933);
    const hV = Math.max(4, Math.round(genome.heightM / canvas.voxelSize));
    canvas.drawButtressRoots(1.1, 4, 1.9, 1.1, genome.barkPalette);
    const saffronHex = enforceHarmoniousBotanicalHex(genome.accentHex || 0xe39424, 'dye_blossom');
    const goldHex = enforceHarmoniousBotanicalHex(0xebb82c, 'dye_blossom');
    const stems = rng.int(5, 8);
    for (let i = 0; i < stems; i++) {
      const ang = (i / stems) * Math.PI * 2.0 + rng.range(-0.3, 0.3);
      const rad = rng.range(1.2, 2.7);
      const topY = Math.max(3, Math.round(hV * rng.range(0.65, 1.0)));
      const tx = Math.cos(ang) * rad;
      const tz = Math.sin(ang) * rad;
      canvas.drawCurvedLimb(
        [0, -ROOT_EMBED_VOXELS + 1, 0],
        [tx * 0.5, topY * 0.5, tz * 0.5],
        [tx, topY, tz],
        1.05,
        0.85,
        genome.barkPalette
      );
      canvas.stampFoliageCluster(
        tx * 0.9,
        topY * 0.72,
        tz * 0.9,
        rng.range(1.5, 2.2),
        rng.range(1.1, 1.5),
        rng.range(1.5, 2.2),
        {
          midHex: genome.midCrownHex,
          sunlitHex: genome.sunlitCrownHex,
          shadowHex: genome.shadowCrownHex,
          accentHex: (i & 1) === 0 ? saffronHex : goldHex,
          accentProb: 0.32,
          snowCap: genome.hasSnowCap,
        },
        { treeHeightV: hV, airyPorosity: 0.12 }
      );
      const ix = Math.round(tx);
      const iz = Math.round(tz);
      canvas.setV(ix, topY + 1, iz, (i & 1) === 0 ? saffronHex : goldHex, MAT_MATTE, false);
    }
  }
}

export class AlpinePurpleLavenderShrubArchetype extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.ALPINE_PURPLE_LAVENDER_SHRUB,
      name: '高山紫薰衣草丛',
      crownArchetype: 'aromatic_lavender_spike_mound',
      baseHeightM: 1.18,
      minHeightM: 0.78,
      maxHeightM: 1.72,
      trunkVoxelRange: [1, 2],
      taperRange: [0.64, 0.84],
      leanDegRange: [3, 14],
      crownAspect: { widthToHeight: 1.38 },
      barkBasePalette: [0x63584b, 0x4f453b, 0x75695b],
      foliageBasePalette: {
        sunlit: 0x748f78,
        mid: 0x56705b,
        accent: 0x8e6cb8,
        accentRole: 'dye_blossom',
      },
      habitatPrefs: { elevationRange: [6.8, 13.8], moistureRange: [0.22, 0.62], temperatureRange: [0.22, 0.66] },
    });
    this.isUnderstoryShrubOrFeature = true;
    this.dyePasteCategory = 'royal_lavender_violet_paste';
    this.pollinatorAttraction = 0.94;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x8944);
    const hV = Math.max(4, Math.round(genome.heightM / canvas.voxelSize));
    canvas.drawButtressRoots(1.2, 4, 2.0, 1.2, genome.barkPalette);
    // Compact silvery-sage woody basal cushion
    canvas.stampFoliageCluster(
      0,
      1.6,
      0,
      2.5,
      1.4,
      2.5,
      {
        midHex: genome.midCrownHex,
        sunlitHex: genome.sunlitCrownHex,
        shadowHex: genome.shadowCrownHex,
        snowCap: genome.hasSnowCap,
      },
      { treeHeightV: hV, flatBottom: true, airyPorosity: 0.10 }
    );
    const lavenderDeep = enforceHarmoniousBotanicalHex(genome.accentHex || 0x8e6cb8, 'dye_blossom');
    const lavenderLight = enforceHarmoniousBotanicalHex(0xa688cc, 'dye_blossom');
    const spikes = rng.int(8, 12);
    for (let s = 0; s < spikes; s++) {
      const ang = (s / spikes) * Math.PI * 2.0 + rng.range(-0.18, 0.18);
      const rad = rng.range(0.8, 2.3);
      const baseX = Math.round(Math.cos(ang) * rad * 0.65);
      const baseZ = Math.round(Math.sin(ang) * rad * 0.65);
      const tipX = Math.round(Math.cos(ang) * rad);
      const tipZ = Math.round(Math.sin(ang) * rad);
      const topY = Math.max(4, Math.round(hV * rng.range(0.78, 1.12)));
      canvas.drawCurvedLimb(
        [baseX, 1, baseZ],
        [(baseX + tipX) * 0.5, topY * 0.6, (baseZ + tipZ) * 0.5],
        [tipX, topY - 1, tipZ],
        0.92,
        0.80,
        [genome.midCrownHex, genome.sunlitCrownHex, genome.barkPalette[0]]
      );
      canvas.setV(tipX, topY - 1, tipZ, lavenderDeep, MAT_MATTE, false);
      canvas.setV(tipX, topY, tipZ, (s & 1) === 0 ? lavenderLight : lavenderDeep, MAT_MATTE, false);
    }
  }
}

export class WoodlandWildBlueberryShrubArchetype extends TreeSpeciesArchetypeBase {
  constructor() {
    super({
      id: V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.WOODLAND_WILD_BLUEBERRY_SHRUB,
      name: '林间野蓝莓灌木',
      crownArchetype: 'woodland_vaccinium_berry_bush',
      baseHeightM: 1.55,
      minHeightM: 0.95,
      maxHeightM: 2.35,
      trunkVoxelRange: [1, 2],
      taperRange: [0.58, 0.80],
      leanDegRange: [6, 20],
      crownAspect: { widthToHeight: 1.28 },
      barkBasePalette: [0x544335, 0x423327, 0x665242],
      foliageBasePalette: {
        sunlit: 0x5c8a38,
        mid: 0x3d6625,
        accent: 0x425482,
        accentRole: 'berry_indigo',
      },
      habitatPrefs: { elevationRange: [4.0, 11.2], moistureRange: [0.44, 0.90], temperatureRange: [0.28, 0.74] },
    });
    this.isUnderstoryShrubOrFeature = true;
    this.dyePasteCategory = 'wild_blueberry_indigo_paste';
    this.edibleWildFruitId = 'wild_forest_blueberry';
    this.pollinatorAttraction = 0.84;
  }

  sculptTree(canvas, genome) {
    const rng = createSeededRng(genome.seedInt, 0x8955);
    const hV = Math.max(4, Math.round(genome.heightM / canvas.voxelSize));
    canvas.drawButtressRoots(1.2, 4, 2.1, 1.3, genome.barkPalette);
    const berryIndigo = enforceHarmoniousBotanicalHex(genome.accentHex || 0x425482, 'berry_indigo');
    const berryBloom = enforceHarmoniousBotanicalHex(0x5b6fa1, 'berry_indigo');
    const branches = rng.int(5, 7);
    for (let b = 0; b < branches; b++) {
      const ang = (b / branches) * Math.PI * 2.0 + rng.range(-0.26, 0.26);
      const rad = rng.range(1.7, 3.2) * (hV / 6.5);
      const by = Math.max(3, Math.round(hV * rng.range(0.62, 0.98)));
      const ex = Math.cos(ang) * rad;
      const ez = Math.sin(ang) * rad;
      canvas.drawCurvedLimb(
        [0, -ROOT_EMBED_VOXELS + 1, 0],
        [ex * 0.5, by * 0.52, ez * 0.5],
        [ex, by, ez],
        1.25,
        0.88,
        genome.barkPalette
      );
      canvas.stampFoliageCluster(
        ex * 0.92,
        by + 0.3,
        ez * 0.92,
        rng.range(1.9, 2.8),
        rng.range(1.4, 2.0),
        rng.range(1.9, 2.8),
        {
          midHex: genome.midCrownHex,
          sunlitHex: genome.sunlitCrownHex,
          shadowHex: genome.shadowCrownHex,
          accentHex: (b & 1) === 0 ? berryIndigo : berryBloom,
          accentProb: 0.20,
          snowCap: genome.hasSnowCap,
        },
        { treeHeightV: hV, airyPorosity: 0.14 }
      );
    }
  }
}

export const V19_NATURAL_DYE_AND_BERRY_SHRUB_ARCHETYPES = Object.freeze([
  new CrimsonMadderDyeShrubArchetype(),
  new WoadYellowBlossomShrubArchetype(),
  new WarmMarigoldMeadowClusterArchetype(),
  new AlpinePurpleLavenderShrubArchetype(),
  new WoodlandWildBlueberryShrubArchetype(),
]);

export const V19_NATURAL_DYE_AND_BERRY_SHRUB_ARCHETYPE_MAP = Object.freeze(
  Object.fromEntries(V19_NATURAL_DYE_AND_BERRY_SHRUB_ARCHETYPES.map((arch) => [arch.id, arch]))
);

const SPECIES_ALIASES = Object.freeze({
  crimson_madder: V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.CRIMSON_MADDER_DYE_SHRUB,
  madder: V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.CRIMSON_MADDER_DYE_SHRUB,
  woad: V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.WOAD_YELLOW_BLOSSOM_SHRUB,
  woad_indigo: V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.WOAD_YELLOW_BLOSSOM_SHRUB,
  marigold: V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.WARM_MARIGOLD_MEADOW_CLUSTER,
  warm_marigold: V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.WARM_MARIGOLD_MEADOW_CLUSTER,
  lavender: V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.ALPINE_PURPLE_LAVENDER_SHRUB,
  alpine_lavender: V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.ALPINE_PURPLE_LAVENDER_SHRUB,
  wild_blueberry: V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.WOODLAND_WILD_BLUEBERRY_SHRUB,
  blueberry_shrub: V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.WOODLAND_WILD_BLUEBERRY_SHRUB,
  hawthorn: V19_UNDERSTORY_COMPANION_SPECIES_IDS.WILD_HAWTHORN_BERRY_SHRUB,
  wild_hawthorn: V19_UNDERSTORY_COMPANION_SPECIES_IDS.WILD_HAWTHORN_BERRY_SHRUB,
  hazelnut: V19_UNDERSTORY_COMPANION_SPECIES_IDS.HAZELNUT_UNDERSTORY_SHRUB,
  hazel_shrub: V19_UNDERSTORY_COMPANION_SPECIES_IDS.HAZELNUT_UNDERSTORY_SHRUB,
  briar_rose: V19_UNDERSTORY_COMPANION_SPECIES_IDS.BRIAR_WILD_ROSE_THICKET,
  wild_rose: V19_UNDERSTORY_COMPANION_SPECIES_IDS.BRIAR_WILD_ROSE_THICKET,
  camellia: V19_UNDERSTORY_COMPANION_SPECIES_IDS.WOODLAND_CAMELLIA_SHRUB,
  fallen_log: V19_UNDERSTORY_COMPANION_SPECIES_IDS.MOSSY_FALLEN_LOG,
  hollow_ancient_stump: V19_UNDERSTORY_COMPANION_SPECIES_IDS.HOLLOW_TREE_STUMP,
  tree_stump: V19_UNDERSTORY_COMPANION_SPECIES_IDS.HOLLOW_TREE_STUMP,
  wall_ivy: V19_UNDERSTORY_COMPANION_SPECIES_IDS.CREEPING_WALL_IVY,
  boston_ivy: V19_UNDERSTORY_COMPANION_SPECIES_IDS.CREEPING_WALL_IVY,
  krummholz: V19_UNDERSTORY_COMPANION_SPECIES_IDS.WINDSWEPT_KRUMMHOLZ_PINE,
  oak: BOTANICAL_TREE_SPECIES_IDS.ANCIENT_GNARLED_OAK,
  AncientGnarledOakTree: BOTANICAL_TREE_SPECIES_IDS.ANCIENT_GNARLED_OAK,
  spruce: BOTANICAL_TREE_SPECIES_IDS.TOWERING_ALPINE_SPRUCE,
  pine: BOTANICAL_TREE_SPECIES_IDS.TOWERING_ALPINE_SPRUCE,
  ToweringAlpineSpruceTree: BOTANICAL_TREE_SPECIES_IDS.TOWERING_ALPINE_SPRUCE,
  birch: BOTANICAL_TREE_SPECIES_IDS.SLENDER_SILVER_BIRCH,
  SlenderSilverBirchTree: BOTANICAL_TREE_SPECIES_IDS.SLENDER_SILVER_BIRCH,
  willow: BOTANICAL_TREE_SPECIES_IDS.WEEPING_RIVER_WILLOW,
  WeepingRiverWillowTree: BOTANICAL_TREE_SPECIES_IDS.WEEPING_RIVER_WILLOW,
  cliff_pine: BOTANICAL_TREE_SPECIES_IDS.WINDSWEPT_CLIFF_PINE,
  WindsweptCliffPineTree: BOTANICAL_TREE_SPECIES_IDS.WINDSWEPT_CLIFF_PINE,
  maple: BOTANICAL_TREE_SPECIES_IDS.CRIMSON_AUTUMN_MAPLE,
  CrimsonAutumnMapleTree: BOTANICAL_TREE_SPECIES_IDS.CRIMSON_AUTUMN_MAPLE,
  sakura: BOTANICAL_TREE_SPECIES_IDS.BLOSSOM_SAKURA_JACARANDA,
  jacaranda: BOTANICAL_TREE_SPECIES_IDS.BLOSSOM_SAKURA_JACARANDA,
  BlossomSakuraJacarandaTree: BOTANICAL_TREE_SPECIES_IDS.BLOSSOM_SAKURA_JACARANDA,
  deadwood: BOTANICAL_TREE_SPECIES_IDS.CHARRED_VOLCANIC_DEADWOOD,
  volcanic_charred_snag: BOTANICAL_TREE_SPECIES_IDS.CHARRED_VOLCANIC_DEADWOOD,
  CharredVolcanicDeadwoodTree: BOTANICAL_TREE_SPECIES_IDS.CHARRED_VOLCANIC_DEADWOOD,
  swamp: BOTANICAL_TREE_SPECIES_IDS.BLIGHTED_TWISTED_SWAMP,
  corrupted_blight_willow: BOTANICAL_TREE_SPECIES_IDS.BLIGHTED_TWISTED_SWAMP,
  BlightedTwistedSwampTree: BOTANICAL_TREE_SPECIES_IDS.BLIGHTED_TWISTED_SWAMP,
  palm: BOTANICAL_TREE_SPECIES_IDS.COASTAL_SALT_CYPRESS_PALM,
  CoastalSaltCypressPalmTree: BOTANICAL_TREE_SPECIES_IDS.COASTAL_SALT_CYPRESS_PALM,
  acacia: BOTANICAL_TREE_SPECIES_IDS.PLATEAU_FLAT_ACACIA,
  PlateauFlatAcaciaTree: BOTANICAL_TREE_SPECIES_IDS.PLATEAU_FLAT_ACACIA,
  fruit: BOTANICAL_TREE_SPECIES_IDS.ORCHARD_FRUIT_BEARING,
  orchard: BOTANICAL_TREE_SPECIES_IDS.ORCHARD_FRUIT_BEARING,
  OrchardFruitBearingTree: BOTANICAL_TREE_SPECIES_IDS.ORCHARD_FRUIT_BEARING,
  world_bough: BOTANICAL_TREE_SPECIES_IDS.COLOSSAL_ELVEN_WORLD_BOUGH,
  world_tree: BOTANICAL_TREE_SPECIES_IDS.COLOSSAL_ELVEN_WORLD_BOUGH,
  ColossalElvenWorldBoughTree: BOTANICAL_TREE_SPECIES_IDS.COLOSSAL_ELVEN_WORLD_BOUGH,
  larch: BOTANICAL_TREE_SPECIES_IDS.SUBALPINE_LARCH,
  SubalpineLarchTree: BOTANICAL_TREE_SPECIES_IDS.SUBALPINE_LARCH,
  stone_pine: BOTANICAL_TREE_SPECIES_IDS.COASTAL_UMBRELLA_STONE_PINE,
  umbrella_pine: BOTANICAL_TREE_SPECIES_IDS.COASTAL_UMBRELLA_STONE_PINE,
  CoastalUmbrellaStonePineTree: BOTANICAL_TREE_SPECIES_IDS.COASTAL_UMBRELLA_STONE_PINE,
  bristlecone: BOTANICAL_TREE_SPECIES_IDS.ALPINE_BRISTLECONE_GNARLED,
  bristlecone_pine: BOTANICAL_TREE_SPECIES_IDS.ALPINE_BRISTLECONE_GNARLED,
  AlpineBristleconeGnarledTree: BOTANICAL_TREE_SPECIES_IDS.ALPINE_BRISTLECONE_GNARLED,
});

export const BOTANICAL_TREE_ARCHETYPE_MAP = Object.freeze(
  Object.fromEntries(BOTANICAL_TREE_ARCHETYPES.map((arch) => [arch.id, arch]))
);

export function resolveTreeSpeciesArchetype(speciesIdOrObj, fallbackSeed = 0) {
  if (speciesIdOrObj instanceof TreeSpeciesArchetypeBase) {
    return speciesIdOrObj;
  }
  if (typeof speciesIdOrObj === 'function' && speciesIdOrObj.prototype instanceof TreeSpeciesArchetypeBase) {
    const inst = new speciesIdOrObj();
    return BOTANICAL_TREE_ARCHETYPE_MAP[inst.id] || inst;
  }
  if (typeof speciesIdOrObj === 'string' && speciesIdOrObj.length > 0) {
    const canonical = SPECIES_ALIASES[speciesIdOrObj] || speciesIdOrObj;
    if (BOTANICAL_TREE_ARCHETYPE_MAP[canonical]) {
      return BOTANICAL_TREE_ARCHETYPE_MAP[canonical];
    }
    if (V19_UNDERSTORY_COMPANION_ARCHETYPE_MAP[canonical]) {
      return V19_UNDERSTORY_COMPANION_ARCHETYPE_MAP[canonical];
    }
    if (V19_NATURAL_DYE_AND_BERRY_SHRUB_ARCHETYPE_MAP[canonical]) {
      return V19_NATURAL_DYE_AND_BERRY_SHRUB_ARCHETYPE_MAP[canonical];
    }
  }
  const idx = (normalizeSeed32(fallbackSeed) >>> 0) % BOTANICAL_TREE_ARCHETYPES.length;
  return BOTANICAL_TREE_ARCHETYPES[idx];
}

function isVolcanicHabitatContext(env = {}) {
  if (!env || typeof env !== 'object') return false;
  const mz = String(env.macroZone || '').toLowerCase();
  const biome = String(env.biome || '').toLowerCase();
  const faction = String(env.hostileFactionId || '').toLowerCase();
  const vFac = Math.max(Number(env.volcanicFactor ?? 0), Number(env.volcanicHeat ?? 0));
  return (
    mz === 'active_volcano' ||
    biome === 'abyssal_crag' ||
    biome === 'volcanic_caldera' ||
    biome === 'basalt_wastes' ||
    faction.includes('cinder') ||
    vFac >= 0.35
  );
}

function isUndeadOrHighCorruptionContext(env = {}) {
  if (!env || typeof env !== 'object' || isVolcanicHabitatContext(env)) return false;
  const biome = String(env.biome || '').toLowerCase();
  const faction = String(env.hostileFactionId || '').toLowerCase();
  const corr = Number(env.corruption ?? 0);
  return (
    biome === 'sunken_marsh_ruins' ||
    biome === 'blighted_fen' ||
    biome === 'deadwood_mire' ||
    faction.includes('sunken_bell') ||
    faction.includes('undead') ||
    corr >= 0.42
  );
}

function coerceSpeciesForHostileHabitat(speciesId, options = {}, fallbackSeed = 0) {
  if (options && options.ignoreHabitatOverride === true) {
    return speciesId;
  }
  const envCtx = (options && typeof options.env === 'object' && options.env) ? options.env : options;
  if (
    typeof speciesId === 'string' &&
    (FANTASY_ISEKAI_BOTANICAL_SPECIES_IDS.includes(speciesId) ||
      Boolean(V19_UNDERSTORY_COMPANION_ARCHETYPE_MAP[SPECIES_ALIASES[speciesId] || speciesId]) ||
      Boolean(V19_NATURAL_DYE_AND_BERRY_SHRUB_ARCHETYPE_MAP[SPECIES_ALIASES[speciesId] || speciesId])) &&
    !envCtx?.forceHostileCoercion
  ) {
    return SPECIES_ALIASES[speciesId] || speciesId;
  }
  if (isVolcanicHabitatContext(envCtx)) {
    if (speciesId === BOTANICAL_TREE_SPECIES_IDS.VOLCANIC_CINDER_OBSIDIAN_THORN_TREE) {
      return BOTANICAL_TREE_SPECIES_IDS.VOLCANIC_CINDER_OBSIDIAN_THORN_TREE;
    }
    return BOTANICAL_TREE_SPECIES_IDS.CHARRED_VOLCANIC_DEADWOOD;
  }
  if (isUndeadOrHighCorruptionContext(envCtx)) {
    const resolved = resolveTreeSpeciesArchetype(speciesId, fallbackSeed);
    if (
      resolved.id === BOTANICAL_TREE_SPECIES_IDS.CHARRED_VOLCANIC_DEADWOOD ||
      resolved.id === BOTANICAL_TREE_SPECIES_IDS.BLIGHTED_TWISTED_SWAMP ||
      resolved.id === BOTANICAL_TREE_SPECIES_IDS.VOLCANIC_CINDER_OBSIDIAN_THORN_TREE
    ) {
      return resolved.id;
    }
    return BOTANICAL_TREE_SPECIES_IDS.BLIGHTED_TWISTED_SWAMP;
  }
  return speciesId;
}

function normalizeHabitatEnv(wx = 0, wz = 0, env = {}) {
  const volcanicSite = isVolcanicHabitatContext(env);
  const undeadSite = isUndeadOrHighCorruptionContext(env);
  return {
    wx,
    wz,
    macroZone: String(env.macroZone || ''),
    biome: String(env.biome || ''),
    hostileFactionId: String(env.hostileFactionId || ''),
    elevation: Number(env.elevation ?? env.height ?? 6.0),
    moisture: clamp(Number(env.moisture ?? 0.52), 0.0, 1.0),
    temperature: clamp(Number(env.temperature ?? 0.50), 0.0, 1.0),
    coastalFactor: clamp(Number(env.coastalFactor ?? 0.0), 0.0, 1.0),
    riverFactor: clamp(Number(env.riverFactor ?? 0.0), 0.0, 1.0),
    cliffiness: clamp(Number(env.cliffiness ?? 0.0), 0.0, 1.0),
    corruption: clamp(Math.max(Number(env.corruption ?? 0.0), undeadSite ? 0.85 : 0.0), 0.0, 1.0),
    volcanicFactor: clamp(Math.max(Number(env.volcanicFactor ?? env.volcanicHeat ?? 0.0), volcanicSite ? 0.95 : 0.0), 0.0, 1.0),
    settlementFactor: clamp(Number(env.settlementFactor ?? 0.0), 0.0, 1.0),
    sacredGroveFactor: clamp(Number(env.sacredGroveFactor ?? 0.0), 0.0, 1.0),
  };
}

/**
 * Returns normalized ecological mixed-stand weights across all tree species.
 * Enforces strict volcanic charred-snag exclusivity in active_volcano / cinder cult domains
 * and somber corrupted deadwood/blight-willow exclusivity in undead black-marsh domains.
 */
export function getMixedForestStandWeights(env = {}) {
  const normEnv = normalizeHabitatEnv(env.wx ?? 0, env.wz ?? 0, env);
  if (isVolcanicHabitatContext(normEnv)) {
    return BOTANICAL_TREE_ARCHETYPES.map((arch) => ({
      speciesId: arch.id,
      probability:
        arch.id === BOTANICAL_TREE_SPECIES_IDS.CHARRED_VOLCANIC_DEADWOOD
          ? 0.64
          : arch.id === BOTANICAL_TREE_SPECIES_IDS.VOLCANIC_CINDER_OBSIDIAN_THORN_TREE
            ? 0.36
            : 0.0,
    }));
  }
  if (isUndeadOrHighCorruptionContext(normEnv)) {
    return BOTANICAL_TREE_ARCHETYPES.map((arch) => ({
      speciesId: arch.id,
      probability:
        arch.id === BOTANICAL_TREE_SPECIES_IDS.BLIGHTED_TWISTED_SWAMP
          ? 0.78
          : arch.id === BOTANICAL_TREE_SPECIES_IDS.CHARRED_VOLCANIC_DEADWOOD
            ? 0.22
            : 0.0,
    }));
  }

  const raw = [];
  let sum = 0;

  for (let i = 0; i < BOTANICAL_TREE_ARCHETYPES.length; i++) {
    const arch = BOTANICAL_TREE_ARCHETYPES[i];
    const w = Math.max(0.0, arch.evaluateHabitatAffinity(normEnv));
    raw.push({ speciesId: arch.id, weight: w });
    sum += w;
  }

  const inv = sum > 1e-6 ? 1.0 / sum : 1.0 / raw.length;
  return raw.map((item) => ({
    speciesId: item.speciesId,
    probability: Number((sum > 1e-6 ? item.weight * inv : inv).toFixed(5)),
  }));
}

/**
 * Selects an ecologically mixed tree species for world coordinates (wx, wz) using spatial patch noise + jitter
 * so natural groves exhibit realistic dominant + companion species diversity.
 */
export function selectProceduralTreeSpeciesForSite(wx, wz, env = {}, seed = 0) {
  let effWx = wx;
  let effWz = wz;
  let effEnv = env;
  let effSeed = seed;
  if (wx && typeof wx === 'object') {
    effEnv = wx;
    effWx = Number(wx.wx ?? wx.x ?? 0);
    effWz = Number(wx.wz ?? wx.z ?? 0);
    effSeed = wz !== undefined ? wz : Number(wx.seed ?? 0);
  }
  if (isVolcanicHabitatContext(effEnv)) {
    const vh = hashBotanicalCoords(Math.round(Number(effWx || 0) * 2), 41, Math.round(Number(effWz || 0) * 2), normalizeSeed32(effSeed));
    return (vh & 255) < 92
      ? BOTANICAL_TREE_SPECIES_IDS.VOLCANIC_CINDER_OBSIDIAN_THORN_TREE
      : BOTANICAL_TREE_SPECIES_IDS.CHARRED_VOLCANIC_DEADWOOD;
  }
  const weights = getMixedForestStandWeights({ ...effEnv, wx: effWx, wz: effWz });
  const h = hashBotanicalCoords(
    Math.round(Number(effWx || 0) * 2),
    97,
    Math.round(Number(effWz || 0) * 2),
    normalizeSeed32(effSeed)
  );
  const roll = (h & 0xffff) / 65536.0;

  let acc = 0.0;
  for (let i = 0; i < weights.length; i++) {
    acc += weights[i].probability;
    if (roll <= acc && weights[i].probability > 0) {
      return weights[i].speciesId;
    }
  }
  return weights[weights.length - 1].speciesId;
}

export function sampleBotanicalTreeGenome(speciesId, seed = 0, options = {}) {
  const effSpeciesId = coerceSpeciesForHostileHabitat(speciesId, options, seed);
  const arch = resolveTreeSpeciesArchetype(effSpeciesId, seed);
  return arch.sampleGenome(seed, options);
}

/* ============================================================================
 * Mode A: Direct Voxel Grid Stamper
 *   stampProceduralTreeIntoVoxelGrid(grid, worldToGridFn, wx, wy, wz, options)
 * ========================================================================== */

export function stampProceduralTreeIntoVoxelGrid(
  grid,
  worldToGridFn,
  wx = 0,
  wy = 0,
  wz = 0,
  options = {}
) {
  if (!grid) {
    throw new Error('[ProceduralBotanicalTrees3D] stampProceduralTreeIntoVoxelGrid requires a target grid');
  }

  const voxelSize = Number(options.voxelSize ?? TREE_VOXEL_SIZE);
  const effectiveSeed =
    options.seed !== undefined
      ? options.seed
      : hashBotanicalCoords(Math.round(wx * 4), Math.round(wy * 4), Math.round(wz * 4), 0x5f3759df);

  const rawSpeciesId =
    options.speciesId ||
    selectProceduralTreeSpeciesForSite(wx, wz, options.env || options, effectiveSeed);
  const speciesId = coerceSpeciesForHostileHabitat(rawSpeciesId, options, effectiveSeed);
  const arch = resolveTreeSpeciesArchetype(speciesId, effectiveSeed);
  const genome = arch.sampleGenome(effectiveSeed, options);

  // Fast chunk AABB early-out when stamping into ChunkWorldPainter
  const maxSpanM = genome.crownRadiusM + 2.5;
  if (typeof grid.overlapsM === 'function' && !worldToGridFn) {
    if (!grid.overlapsM(wx - maxSpanM, wz - maxSpanM, wx + maxSpanM, wz + maxSpanM, 0.5)) {
      return {
        speciesId: arch.id,
        seed: genome.seedInt,
        culledByChunkBounds: true,
        voxelsWritten: 0,
        heightM: genome.heightM,
        heightMultiplier: genome.heightMultiplier,
        trunkDiameterVoxels: genome.trunkDiameterVoxels,
      };
    }
  }

  let writerFn;
  if (typeof worldToGridFn === 'function') {
    writerFn = (lx, ly, lz, rgbHex, matFlag, onlyIfAir) => {
      const worldX = wx + lx * voxelSize;
      const worldY = wy + ly * voxelSize;
      const worldZ = wz + lz * voxelSize;
      const mapped = worldToGridFn(worldX, worldY, worldZ);
      if (!mapped) return false;
      const gx = Array.isArray(mapped) ? mapped[0] : (mapped.x ?? mapped.gx ?? mapped.vx);
      const gy = Array.isArray(mapped) ? mapped[1] : (mapped.y ?? mapped.gy ?? mapped.vy);
      const gz = Array.isArray(mapped) ? mapped[2] : (mapped.z ?? mapped.gz ?? mapped.vz);
      if (!Number.isFinite(gx) || !Number.isFinite(gy) || !Number.isFinite(gz)) return false;
      const ix = Math.round(gx);
      const iy = Math.round(gy);
      const iz = Math.round(gz);

      if (typeof grid.inBounds === 'function' && !grid.inBounds(ix, iy, iz)) return false;
      if (onlyIfAir) {
        if (typeof grid.setIfAirV === 'function') {
          grid.setIfAirV(ix, iy, iz, rgbHex, matFlag);
          return true;
        }
        if (typeof grid.get === 'function' && grid.get(ix, iy, iz) !== 0) return false;
        if (typeof grid.getVoxel === 'function' && grid.getVoxel(ix, iy, iz) !== 0) return false;
      }
      if (typeof grid.set === 'function') {
        grid.set(ix, iy, iz, rgbHex, matFlag);
        return true;
      }
      if (typeof grid.setV === 'function') {
        grid.setV(ix, iy, iz, rgbHex, matFlag);
        return true;
      }
      if (typeof grid.setVoxel === 'function') {
        grid.setVoxel(ix, iy, iz, rgbHex, matFlag);
        return true;
      }
      if (grid.data instanceof Uint32Array && grid.sx && grid.sy && grid.sz) {
        if (ix < 0 || ix >= grid.sx || iy < 0 || iy >= grid.sy || iz < 0 || iz >= grid.sz) return false;
        const idx = ix + grid.sx * iz + grid.sx * grid.sz * iy;
        if (onlyIfAir && grid.data[idx] !== 0) return false;
        grid.data[idx] = ((matFlag & 0x03) << 24) | (rgbHex & 0xffffff);
        return true;
      }
      return false;
    };
  } else if (typeof grid.setV === 'function') {
    // ChunkWorldPainter world-micro-voxel space
    const baseWvx = Math.round(wx / voxelSize);
    const baseWvy = Math.round(wy / voxelSize);
    const baseWvz = Math.round(wz / voxelSize);
    writerFn = (lx, ly, lz, rgbHex, matFlag, onlyIfAir) => {
      const tx = baseWvx + lx;
      const ty = baseWvy + ly;
      const tz = baseWvz + lz;
      if (onlyIfAir && typeof grid.setIfAirV === 'function') {
        grid.setIfAirV(tx, ty, tz, rgbHex, matFlag);
      } else {
        grid.setV(tx, ty, tz, rgbHex, matFlag);
      }
      return true;
    };
  } else if (typeof grid.set === 'function') {
    // MicroVoxelVolume space (supports options.coordsAreVoxel or options.originOffset)
    const coordsAreVoxel = Boolean(options.coordsAreVoxel);
    const off = options.originOffset || { x: 0, y: 0, z: 0 };
    const baseVx = coordsAreVoxel ? Math.round(wx) : Math.round((wx - off.x) / voxelSize);
    const baseVy = coordsAreVoxel ? Math.round(wy) : Math.round((wy - off.y) / voxelSize);
    const baseVz = coordsAreVoxel ? Math.round(wz) : Math.round((wz - off.z) / voxelSize);
    const matOverride = options.materialTierOverride;

    writerFn = (lx, ly, lz, rgbHex, matFlag, onlyIfAir) => {
      const gx = baseVx + lx;
      const gy = baseVy + ly;
      const gz = baseVz + lz;
      if (gx < 0 || gx >= grid.sx || gy < 0 || gy >= grid.sy || gz < 0 || gz >= grid.sz) return false;
      if (onlyIfAir && typeof grid.get === 'function' && grid.get(gx, gy, gz) !== 0) return false;
      const effMat = matFlag === MAT_EMISSIVE ? MAT_EMISSIVE : (matOverride ?? matFlag);
      grid.set(gx, gy, gz, rgbHex, effMat);
      return true;
    };
  } else {
    throw new Error('[ProceduralBotanicalTrees3D] Unsupported grid object passed without worldToGridFn');
  }

  const canvas = new BotanicalVoxelCanvas(writerFn, voxelSize, { seedInt: genome.seedInt });
  arch.sculptTree(canvas, genome, options);
  if (genome.hasExposedSurfaceRoots && !arch.isUnderstoryShrubOrFeature) {
    canvas.drawAncientSurfaceRootsAndMossyHollow(
      Math.max(1.6, genome.trunkDiameterVoxels * 0.5),
      Math.round(genome.heightM / voxelSize),
      genome.barkPalette,
      {
        surfaceRootCount: genome.hasMossyTreeHollow ? 7 : 5,
        baseAzimuth: genome.leanAzimuthRad,
        withTreeHollow: genome.hasMossyTreeHollow,
        hollowAzimuthRad: genome.hollowAzimuthRad,
      }
    );
  }

  const aboveGroundMaxV = canvas.maxVY > -Infinity ? canvas.maxVY + 1 : 0;
  return {
    speciesId: arch.id,
    speciesName: arch.name,
    seed: genome.seedInt,
    ageStage: genome.ageStage,
    heightMultiplier: genome.heightMultiplier,
    targetHeightM: genome.heightM,
    measuredHeightM: Number(Math.max(0.25, aboveGroundMaxV * voxelSize).toFixed(3)),
    trunkDiameterVoxels: genome.trunkDiameterVoxels,
    trunkRadiusM: genome.trunkRadiusM,
    crownRadiusM: genome.crownRadiusM,
    voxelsWritten: canvas.voxelsWritten,
    uniqueColorsUsed: canvas.sampledColors.size,
    barkHex: genome.barkHex,
    sunlitCrownHex: genome.sunlitCrownHex,
    midCrownHex: genome.midCrownHex,
    shadowCrownHex: genome.shadowCrownHex,
    hasSnowCap: genome.hasSnowCap,
  };
}

/* ============================================================================
 * Mode B: Standalone 3D Mesh Builder, Prototype Cache & Distant Horizons LOD
 * ========================================================================== */

let sharedBotanicalMaterials = null;
const proceduralTreeGeometryCache = new Map();
const MAX_TREE_PROTOTYPE_CACHE = 192;

function getSharedBotanicalMaterials(customMaterials = null) {
  if (!sharedBotanicalMaterials) {
    const pbrMaterial = createVoxelPBRMaterial({
      roughness: 0.88,
      metalness: 0.02,
    });
    pbrMaterial.name = 'BotanicalTreePBR';

    const emissiveMaterial = createVoxelEmissiveMaterial({
      peakHdr: 0.92,
      opacity: 0.96,
    });
    emissiveMaterial.name = 'BotanicalTreeRestrainedEmissive';

    sharedBotanicalMaterials = { pbrMaterial, emissiveMaterial };
  }
  if (!customMaterials) return sharedBotanicalMaterials;
  return {
    pbrMaterial: customMaterials.pbrMaterial || customMaterials.solidMaterial || sharedBotanicalMaterials.pbrMaterial,
    emissiveMaterial: customMaterials.emissiveMaterial || sharedBotanicalMaterials.emissiveMaterial,
  };
}

const forestFloorDebrisGeometryCache = new Map();

export function clearProceduralTreePrototypeCache() {
  for (const entry of proceduralTreeGeometryCache.values()) {
    if (entry.solidGeometry) entry.solidGeometry.dispose();
    if (entry.emissiveGeometry) entry.emissiveGeometry.dispose();
  }
  proceduralTreeGeometryCache.clear();
  for (const entry of forestFloorDebrisGeometryCache.values()) {
    if (entry.solidGeometry) entry.solidGeometry.dispose();
    if (entry.emissiveGeometry) entry.emissiveGeometry.dispose();
  }
  forestFloorDebrisGeometryCache.clear();
}

function cropTightTreeVolume(vol, rawOriginOffset, voxelSize) {
  const { sx, sy, sz, data } = vol;
  let minX = sx;
  let maxX = -1;
  let minY = sy;
  let maxY = -1;
  let minZ = sz;
  let maxZ = -1;

  for (let y = 0; y < sy; y++) {
    const yOff = y * vol.strideY;
    for (let z = 0; z < sz; z++) {
      const zOff = yOff + z * sx;
      for (let x = 0; x < sx; x++) {
        if (data[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }

  if (maxX < minX) {
    return {
      volume: new MicroVoxelVolume(1, 1, 1),
      originOffset: rawOriginOffset,
      aboveGroundHeightM: 0.25,
    };
  }

  const nx = maxX - minX + 1;
  const ny = maxY - minY + 1;
  const nz = maxZ - minZ + 1;
  const cropped = new MicroVoxelVolume(nx, ny, nz);
  for (let y = 0; y < ny; y++) {
    const srcY = (minY + y) * vol.strideY;
    const dstY = y * cropped.strideY;
    for (let z = 0; z < nz; z++) {
      const srcOff = srcY + (minZ + z) * sx + minX;
      const dstOff = dstY + z * nx;
      cropped.data.set(data.subarray(srcOff, srcOff + nx), dstOff);
    }
  }

  const originOffset = {
    x: Number((rawOriginOffset.x + minX * voxelSize).toFixed(4)),
    y: Number((rawOriginOffset.y + minY * voxelSize).toFixed(4)),
    z: Number((rawOriginOffset.z + minZ * voxelSize).toFixed(4)),
  };
  const aboveGroundHeightM = Number(Math.max(voxelSize, originOffset.y + ny * voxelSize).toFixed(3));

  return { volume: cropped, originOffset, aboveGroundHeightM };
}

export function buildProceduralTreeVolume(speciesId, seed = 0, options = {}) {
  if (speciesId && typeof speciesId === 'object' && !(speciesId instanceof TreeSpeciesArchetypeBase)) {
    options = speciesId;
    seed = options.seed ?? seed ?? 0;
    speciesId = options.speciesId || selectProceduralTreeSpeciesForSite(options.wx ?? 0, options.wz ?? 0, options.env || options, seed);
  }
  const voxelSize = Number(options.voxelSize ?? TREE_VOXEL_SIZE);
  const arch = resolveTreeSpeciesArchetype(coerceSpeciesForHostileHabitat(speciesId, options, seed), seed);
  const genome = arch.sampleGenome(seed, options);

  const halfSpanM = Math.max(4.5, genome.crownRadiusM * 1.75 + genome.heightM * 0.35 + 2.0);
  const topSpanM = genome.heightM + 3.0;
  const halfV = Math.ceil(halfSpanM / voxelSize);
  const sx = halfV * 2 + 1;
  const sz = halfV * 2 + 1;
  const sy = Math.ceil(topSpanM / voxelSize) + ROOT_EMBED_VOXELS + 4;

  const rawVolume = new MicroVoxelVolume(sx, sy, sz);
  const stampMeta = stampProceduralTreeIntoVoxelGrid(
    rawVolume,
    null,
    halfV,
    ROOT_EMBED_VOXELS,
    halfV,
    {
      ...options,
      speciesId: arch.id,
      seed,
      voxelSize,
      coordsAreVoxel: true,
    }
  );

  const rawOriginOffset = {
    x: -halfV * voxelSize,
    y: -ROOT_EMBED_VOXELS * voxelSize,
    z: -halfV * voxelSize,
  };

  const { volume, originOffset, aboveGroundHeightM } = cropTightTreeVolume(
    rawVolume,
    rawOriginOffset,
    voxelSize
  );

  return {
    speciesId: arch.id,
    speciesName: arch.name,
    seed: genome.seedInt,
    genome,
    volume,
    voxelSize,
    originOffset,
    aboveGroundHeightM,
    stampMeta,
  };
}

/**
 * Builds a standalone shadow-casting THREE.Group for any of the 14 botanical tree species,
 * backed by an optional geometry prototype cache for fast open-world & wonder instantiation.
 */
export function buildProceduralTreeMesh3D(speciesId, seed = 0, options = {}) {
  if (speciesId && typeof speciesId === 'object' && !(speciesId instanceof TreeSpeciesArchetypeBase)) {
    options = speciesId;
    seed = options.seed ?? seed ?? 0;
    speciesId = options.speciesId || selectProceduralTreeSpeciesForSite(options.wx ?? 0, options.wz ?? 0, options.env || options, seed);
  }
  const voxelSize = Number(options.voxelSize ?? TREE_VOXEL_SIZE);
  const arch = resolveTreeSpeciesArchetype(coerceSpeciesForHostileHabitat(speciesId, options, seed), seed);
  const useCache = options.useCache !== false;
  const cacheVariantSeed =
    typeof options.maxCachedVariantsPerSpecies === 'number' && options.maxCachedVariantsPerSpecies > 0
      ? normalizeSeed32(seed) % options.maxCachedVariantsPerSpecies
      : seed;

  const cacheKey = `${arch.id}::${String(cacheVariantSeed)}::${voxelSize.toFixed(3)}::${options.scale ?? 1}::${options.snowCap ? 1 : 0}`;
  const mats = getSharedBotanicalMaterials(options.materials);

  let cached = useCache ? proceduralTreeGeometryCache.get(cacheKey) : null;
  if (!cached) {
    const built = buildProceduralTreeVolume(arch.id, cacheVariantSeed, options);
    const rawGroup = buildVoxelMeshGroup(built.volume, built.voxelSize, built.originOffset, mats);
    const stats = rawGroup.userData.voxelStats || { solidQuads: 0, emissiveQuads: 0 };

    let solidGeometry = null;
    let emissiveGeometry = null;
    for (const child of rawGroup.children) {
      if (child.name === 'voxel_solid') {
        if (stats.solidQuads > 0) {
          solidGeometry = child.geometry;
          solidGeometry.computeBoundingBox();
          solidGeometry.computeBoundingSphere();
        } else if (child.geometry) {
          child.geometry.dispose();
        }
      } else if (child.name === 'voxel_emissive') {
        if (stats.emissiveQuads > 0) {
          emissiveGeometry = child.geometry;
          emissiveGeometry.computeBoundingBox();
        } else if (child.geometry) {
          child.geometry.dispose();
        }
      }
    }

    cached = {
      speciesId: built.speciesId,
      speciesName: built.speciesName,
      genome: built.genome,
      aboveGroundHeightM: built.aboveGroundHeightM,
      stampMeta: built.stampMeta,
      voxelStats: stats,
      solidGeometry,
      emissiveGeometry,
      lodProfile: arch.buildLodProfile(built.genome),
    };

    if (useCache) {
      if (proceduralTreeGeometryCache.size >= MAX_TREE_PROTOTYPE_CACHE) {
        const oldestKey = proceduralTreeGeometryCache.keys().next().value;
        const oldEntry = proceduralTreeGeometryCache.get(oldestKey);
        if (oldEntry?.solidGeometry) oldEntry.solidGeometry.dispose();
        if (oldEntry?.emissiveGeometry) oldEntry.emissiveGeometry.dispose();
        proceduralTreeGeometryCache.delete(oldestKey);
      }
      proceduralTreeGeometryCache.set(cacheKey, cached);
    }
  }

  const group = new THREE.Group();
  group.name = `botanical_tree_${cached.speciesId}`;

  if (cached.solidGeometry) {
    const geom = useCache ? cached.solidGeometry : cached.solidGeometry;
    const solidMesh = new THREE.Mesh(geom, mats.pbrMaterial);
    solidMesh.name = 'voxel_solid';
    solidMesh.castShadow = true;
    solidMesh.receiveShadow = true;
    group.add(solidMesh);
  }

  if (cached.emissiveGeometry) {
    const emMesh = new THREE.Mesh(cached.emissiveGeometry, mats.emissiveMaterial);
    emMesh.name = 'voxel_emissive';
    group.add(emMesh);
  }

  if (options.position) {
    group.position.set(
      Number(options.position.x ?? 0),
      Number(options.position.y ?? 0),
      Number(options.position.z ?? 0)
    );
  }

  group.userData = {
    speciesId: cached.speciesId,
    speciesName: cached.speciesName,
    seed: cached.genome.seedInt,
    ageStage: cached.genome.ageStage,
    heightMultiplier: cached.genome.heightMultiplier,
    targetHeightM: cached.genome.heightM,
    measuredHeightM: cached.aboveGroundHeightM,
    trunkDiameterVoxels: cached.genome.trunkDiameterVoxels,
    crownRadiusM: cached.genome.crownRadiusM,
    genome: cached.genome,
    lodProfile: cached.lodProfile,
    voxelStats: cached.voxelStats,
    sharedPrototypeGeometry: useCache,
  };

  return group;
}

/**
 * Far-horizon stepped voxel silhouette & palette sampler for Distant Horizons 64-chunk LOD.
 * Shares 100% deterministic height, lean, crown proportion, and HSL-shifted 0.38x chiaroscuro
 * colors with near-field ProceduralBotanicalTrees3D without requiring full 3D voxelization.
 */
export function getProceduralTreeLodProfile(speciesId, seed = 0, options = {}) {
  const arch = resolveTreeSpeciesArchetype(coerceSpeciesForHostileHabitat(speciesId, options, seed), seed);
  const genome = arch.sampleGenome(seed, options);
  return arch.buildLodProfile(genome);
}

/* ============================================================================
 * Native Old-Growth Forest-Floor Micro-Landscape Engine
 *   - Mossy Fallen Nurse Logs with Shelf Bracket Fungi (横卧青苔与木耳菌菇腐木树干)
 *   - Annual-Ringed Hollow Ancient Stumps (年轮清晰的中空老树桩)
 *   - Root-Clasping Forest Boulder Vignettes (树根抱石微景)
 *   - Companion Young Sapling & Fern Shoots (伴生幼苗簇)
 * ========================================================================== */

export const FOREST_FLOOR_DEBRIS_VOXEL_SIZE = 0.125;

export const FOREST_FLOOR_DEBRIS_VARIANTS = Object.freeze({
  MOSSY_FALLEN_LOG: 'mossy_fallen_log',
  HOLLOW_ANCIENT_STUMP: 'hollow_ancient_stump',
  ROOT_CLASPING_BOULDER: 'root_clasping_boulder',
  COMPOSITE_LOG_AND_STUMP: 'composite_log_and_stump',
});

const DEBRIS_VARIANT_LIST = Object.freeze([
  FOREST_FLOOR_DEBRIS_VARIANTS.MOSSY_FALLEN_LOG,
  FOREST_FLOOR_DEBRIS_VARIANTS.HOLLOW_ANCIENT_STUMP,
  FOREST_FLOOR_DEBRIS_VARIANTS.ROOT_CLASPING_BOULDER,
  FOREST_FLOOR_DEBRIS_VARIANTS.COMPOSITE_LOG_AND_STUMP,
]);

function resolveForestDebrisVariant(variantOrHint, rng) {
  if (typeof variantOrHint === 'string' && variantOrHint.length > 0) {
    const v = variantOrHint.trim().toLowerCase();
    if (v === 'log' || v === 'fallen_log' || v === 'mossy_fallen_log') {
      return FOREST_FLOOR_DEBRIS_VARIANTS.MOSSY_FALLEN_LOG;
    }
    if (v === 'stump' || v === 'hollow_stump' || v === 'hollow_ancient_stump') {
      return FOREST_FLOOR_DEBRIS_VARIANTS.HOLLOW_ANCIENT_STUMP;
    }
    if (v === 'boulder' || v === 'root_boulder' || v === 'root_clasping_boulder') {
      return FOREST_FLOOR_DEBRIS_VARIANTS.ROOT_CLASPING_BOULDER;
    }
    if (v === 'composite' || v === 'log_and_stump' || v === 'composite_log_and_stump') {
      return FOREST_FLOOR_DEBRIS_VARIANTS.COMPOSITE_LOG_AND_STUMP;
    }
  }
  return rng.pick(DEBRIS_VARIANT_LIST);
}

function createUniversalGridWriter(grid, worldToGridFn, wx, wy, wz, voxelSize, options = {}) {
  if (typeof worldToGridFn === 'function') {
    return (lx, ly, lz, rgbHex, matFlag, onlyIfAir) => {
      const mapped = worldToGridFn(wx + lx * voxelSize, wy + ly * voxelSize, wz + lz * voxelSize);
      if (!mapped) return false;
      const gx = Array.isArray(mapped) ? mapped[0] : (mapped.x ?? mapped.gx ?? mapped.vx);
      const gy = Array.isArray(mapped) ? mapped[1] : (mapped.y ?? mapped.gy ?? mapped.vy);
      const gz = Array.isArray(mapped) ? mapped[2] : (mapped.z ?? mapped.gz ?? mapped.vz);
      if (!Number.isFinite(gx) || !Number.isFinite(gy) || !Number.isFinite(gz)) return false;
      const ix = Math.round(gx);
      const iy = Math.round(gy);
      const iz = Math.round(gz);
      if (typeof grid.inBounds === 'function' && !grid.inBounds(ix, iy, iz)) return false;
      if (onlyIfAir && typeof grid.get === 'function' && grid.get(ix, iy, iz) !== 0) return false;
      if (typeof grid.set === 'function') {
        grid.set(ix, iy, iz, rgbHex, matFlag);
        return true;
      }
      if (typeof grid.setV === 'function') {
        grid.setV(ix, iy, iz, rgbHex, matFlag);
        return true;
      }
      return false;
    };
  }
  if (typeof grid.setV === 'function') {
    const baseWvx = Math.round(wx / voxelSize);
    const baseWvy = Math.round(wy / voxelSize);
    const baseWvz = Math.round(wz / voxelSize);
    return (lx, ly, lz, rgbHex, matFlag, onlyIfAir) => {
      const tx = baseWvx + lx;
      const ty = baseWvy + ly;
      const tz = baseWvz + lz;
      if (onlyIfAir && typeof grid.setIfAirV === 'function') {
        grid.setIfAirV(tx, ty, tz, rgbHex, matFlag);
      } else {
        grid.setV(tx, ty, tz, rgbHex, matFlag);
      }
      return true;
    };
  }
  if (typeof grid.set === 'function') {
    const coordsAreVoxel = Boolean(options.coordsAreVoxel);
    const off = options.originOffset || { x: 0, y: 0, z: 0 };
    const baseVx = coordsAreVoxel ? Math.round(wx) : Math.round((wx - off.x) / voxelSize);
    const baseVy = coordsAreVoxel ? Math.round(wy) : Math.round((wy - off.y) / voxelSize);
    const baseVz = coordsAreVoxel ? Math.round(wz) : Math.round((wz - off.z) / voxelSize);
    return (lx, ly, lz, rgbHex, matFlag, onlyIfAir) => {
      const gx = baseVx + lx;
      const gy = baseVy + ly;
      const gz = baseVz + lz;
      if (gx < 0 || gx >= grid.sx || gy < 0 || gy >= grid.sy || gz < 0 || gz >= grid.sz) return false;
      if (onlyIfAir && typeof grid.get === 'function' && grid.get(gx, gy, gz) !== 0) return false;
      grid.set(gx, gy, gz, rgbHex, matFlag);
      return true;
    };
  }
  throw new Error('[ProceduralBotanicalTrees3D] Unsupported grid passed to stampForestFloorNaturalLogAndStump');
}

function sculptCompanionSaplingShoot(canvas, baseX, baseY, baseZ, heightV, rng, palette) {
  const stemH = Math.max(3, Math.round(heightV));
  const leanDx = rng.range(-0.35, 0.35);
  const leanDz = rng.range(-0.35, 0.35);
  for (let s = 0; s <= stemH; s++) {
    const t = s / stemH;
    canvas.setV(
      baseX + leanDx * s,
      baseY + s,
      baseZ + leanDz * s,
      t < 0.45 ? palette.stemDarkHex : palette.stemGreenHex,
      MAT_MATTE,
      false
    );
  }
  const topX = baseX + leanDx * stemH;
  const topY = baseY + stemH;
  const topZ = baseZ + leanDz * stemH;
  // Whorl of young tender leaves
  const leafDirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (let i = 0; i < leafDirs.length; i++) {
    const [dx, dz] = leafDirs[i];
    canvas.setV(topX + dx, topY, topZ + dz, palette.leafSunHex, MAT_MATTE, true);
    if (stemH >= 5 && (i & 1) === 0) {
      canvas.setV(topX + dx * 1.8, topY - 1, topZ + dz * 1.8, palette.leafMidHex, MAT_MATTE, true);
    }
  }
  canvas.setV(topX, topY + 1, topZ, palette.leafTipHex, MAT_MATTE, true);
}

function sculptBracketFungiShelf(canvas, cx, cy, cz, normalX, normalZ, radiusV, palette) {
  const rCeil = Math.max(1, Math.ceil(radiusV));
  for (let dz = -rCeil; dz <= rCeil; dz++) {
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      const dist = Math.hypot(dx, dz);
      if (dist > radiusV + 0.25) continue;
      // Only project outward on the exposed bark side
      if (dx * normalX + dz * normalZ < -0.15) continue;
      const isOuterRim = dist >= radiusV - 0.75;
      const col = isOuterRim ? palette.fungiRimHex : palette.fungiCapHex;
      canvas.setV(cx + dx, cy, cz + dz, col, MAT_MATTE, true);
    }
  }
}

function sculptHollowRingedStump(canvas, cx, cz, radiusV, heightV, embedV, rng, palette) {
  // Flared buttress roots gripping down to -embedV
  canvas.drawButtressRoots(
    Math.max(1.5, radiusV * 0.72),
    rng.int(5, 7),
    radiusV + rng.range(2.2, 4.2),
    Math.max(2.5, heightV * 0.65),
    palette.barkPalette,
    { baseAzimuth: rng.range(0, 6.28) }
  );

  const rCeil = Math.ceil(radiusV + 1.5);
  const notchAz = rng.range(0, Math.PI * 2.0);
  const hollowR = radiusV * rng.range(0.36, 0.48);

  for (let iy = -embedV; iy <= heightV; iy++) {
    const tY = clamp(iy / Math.max(1, heightV), 0.0, 1.0);
    const flare = iy < 2 ? (2 - iy) * 0.22 : 0.0;
    const curOuterR = radiusV * (1.0 - tY * 0.14) + flare;

    for (let dz = -rCeil; dz <= rCeil; dz++) {
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        const ang = Math.atan2(dz, dx);
        const ridge = 1.0 + 0.08 * Math.cos(ang * 7.0);
        const r = Math.hypot(dx, dz);
        const effOuter = curOuterR * ridge;
        if (r > effOuter) continue;

        // Jagged uneven weathered rim cut on one sector of the stump top
        const angDiff = Math.abs(Math.atan2(Math.sin(ang - notchAz), Math.cos(ang - notchAz)));
        const localTopY = Math.round(heightV - (angDiff < 0.85 ? (0.85 - angDiff) * Math.max(1.5, heightV * 0.32) : 0));
        if (iy > localTopY) continue;

        // Hollow decayed humus interior in upper 68% of stump!
        if (iy > Math.round(heightV * 0.28) && r < hollowR) {
          if (iy === Math.round(heightV * 0.28) + 1) {
            canvas.setV(cx + dx, iy, cz + dz, palette.humusHex, MAT_MATTE, false);
          }
          continue;
        }

        let col;
        if (r >= effOuter - 1.05) {
          // Outer furrowed bark + patchy moss cushions near rim and damp north face
          const h = hashBotanicalCoords(dx, iy, dz, canvas.seedInt);
          const isMoss = (iy >= localTopY - 1 && (h & 3) === 0) || (dz < 0 && iy <= 3 && (h % 3) === 0);
          col = isMoss ? palette.mossPalette[h % palette.mossPalette.length] : palette.barkPalette[h % palette.barkPalette.length];
        } else {
          // Crisp concentric annual growth rings (年轮清晰) across the cut wood cross-section!
          const ringBand = Math.floor(r * 1.35);
          col = (ringBand & 1) === 0 ? palette.sapwoodLightHex : palette.heartwoodRingHex;
          if (iy < localTopY) {
            col = bakeChiaroscuroShadeHex(col, 0.78, 0.02);
          }
        }
        canvas.setV(cx + dx, iy, cz + dz, col, MAT_MATTE, false);
      }
    }
  }

  // Shelf bracket fungi conks along stump bark
  let fungiCount = 0;
  const conks = rng.int(2, 4);
  for (let f = 0; f < conks; f++) {
    const fAng = notchAz + Math.PI * 0.65 + f * 1.35;
    const nx = Math.cos(fAng);
    const nz = Math.sin(fAng);
    const fy = Math.max(2, Math.round(heightV * rng.range(0.32, 0.72)));
    sculptBracketFungiShelf(
      canvas,
      cx + nx * radiusV,
      fy,
      cz + nz * radiusV,
      nx,
      nz,
      rng.range(1.2, 2.2),
      palette
    );
    fungiCount++;
  }
  return fungiCount;
}

function sculptMossyFallenNurseLog(canvas, startX, startZ, yawRad, lengthV, radiusV, embedV, rng, palette) {
  const dirX = Math.cos(yawRad);
  const dirZ = Math.sin(yawRad);
  const perpX = -dirZ;
  const perpZ = dirX;
  const bendAmp = rng.range(-1.6, 1.6);
  const tiltSlope = rng.range(-0.04, 0.07);
  const rCeil = Math.ceil(radiusV + 1.2);
  const hollowEndDepth = Math.max(2.5, lengthV * 0.22);

  for (let s = 0; s <= lengthV; s++) {
    const u = s / Math.max(1, lengthV);
    const curveLat = Math.sin(u * Math.PI) * bendAmp;
    const axisX = startX + dirX * (s - lengthV * 0.5) + perpX * curveLat;
    const axisZ = startZ + dirZ * (s - lengthV * 0.5) + perpZ * curveLat;
    // Center rests settled into forest humus & root cradle down to -embedV so steep slopes never show air gaps!
    const axisY = Math.max(radiusV * 0.42, radiusV * 0.48 + (s - lengthV * 0.5) * tiltSlope);
    const curR = radiusV * lerp(1.06, 0.84, u);
    const hollowHere = (s < hollowEndDepth || s > lengthV - hollowEndDepth) ? curR * 0.48 : 0.0;

    for (let dy = -rCeil - embedV; dy <= rCeil + 1; dy++) {
      const wy = Math.round(axisY) + dy;
      if (wy < -embedV) continue;
      const fdy = wy - axisY;

      for (let lat = -rCeil; lat <= rCeil; lat++) {
        const vx = Math.round(axisX + perpX * lat);
        const vz = Math.round(axisZ + perpZ * lat);
        const isSoilRootSkirt = wy <= 0 && Math.abs(lat) <= curR * 0.72 && wy >= -embedV;
        const r = Math.hypot(lat, fdy);
        if (r > curR && !isSoilRootSkirt) continue;

        // Splintered jagged log ends
        const h = hashBotanicalCoords(vx, wy, vz, canvas.seedInt);
        if ((s <= 1 || s >= lengthV - 1) && ((h & 3) === 0) && fdy > 0) continue;
        if (hollowHere > 0 && r < hollowHere && wy > 0) continue;

        let col;
        if (fdy >= curR * 0.42 && r >= curR - 1.05) {
          // Lush green moss carpet draped over upper spine of fallen nurse log!
          col = palette.mossPalette[h % palette.mossPalette.length];
        } else if (r >= curR - 0.95) {
          col = palette.barkPalette[h % palette.barkPalette.length];
          if (fdy < -curR * 0.25) {
            col = bakeChiaroscuroShadeHex(col, 0.62, 0.04);
          }
        } else {
          // Concentric annual rings visible at broken cross-section ends
          const ringIdx = Math.floor(r * 1.4);
          col = (ringIdx & 1) === 0 ? palette.sapwoodLightHex : palette.heartwoodRingHex;
        }
        canvas.setV(vx, wy, vz, col, MAT_MATTE, false);
      }
    }
  }

  // Wood-ear & shelf bracket fungi clusters clinging along both damp flanks of the log
  let fungiCount = 0;
  const clusterCount = rng.int(3, 6);
  for (let c = 0; c < clusterCount; c++) {
    const u = rng.range(0.16, 0.86);
    const s = u * lengthV;
    const curveLat = Math.sin(u * Math.PI) * bendAmp;
    const side = (c & 1) === 0 ? 1 : -1;
    const curR = radiusV * lerp(1.06, 0.84, u);
    const fx = startX + dirX * (s - lengthV * 0.5) + perpX * (curveLat + side * curR);
    const fz = startZ + dirZ * (s - lengthV * 0.5) + perpZ * (curveLat + side * curR);
    const fy = Math.max(1, Math.round(radiusV * 0.78 + rng.range(-0.5, 0.8)));
    sculptBracketFungiShelf(
      canvas,
      fx,
      fy,
      fz,
      perpX * side,
      perpZ * side,
      rng.range(1.2, 2.3),
      palette
    );
    fungiCount++;
  }

  return { fungiCount, dirX, dirZ, perpX, perpZ, bendAmp };
}

function sculptRootClaspingBoulder(canvas, cx, cz, boulderRadV, embedV, rng, palette) {
  const rCeil = Math.ceil(boulderRadV + 1.5);
  const ryScale = rng.range(0.72, 0.90);
  const stonePalette = [0x7c786e, 0x69655c, 0x8f8a7f];

  // 1. Craggy grounded forest granite boulder embedded down to -embedV
  for (let iy = -embedV; iy <= Math.ceil(boulderRadV * 1.45); iy++) {
    const ny = (iy - boulderRadV * 0.38) / (boulderRadV * ryScale);
    for (let dz = -rCeil; dz <= rCeil; dz++) {
      const nz = dz / boulderRadV;
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        const nx = dx / boulderRadV;
        const h = hashBotanicalCoords(dx >> 1, iy >> 1, dz >> 1, canvas.seedInt ^ 0x517cc1);
        const facetNoise = (((h & 0xff) / 255.0) - 0.5) * 0.26;
        if (nx * nx + ny * ny + nz * nz > 1.0 + facetNoise) continue;
        const isMossCap = ny > 0.46 && ((h >>> 8) & 3) !== 0;
        const baseCol = isMossCap
          ? palette.mossPalette[h % palette.mossPalette.length]
          : stonePalette[h % stonePalette.length];
        const shade = clamp(0.76 + (nx * 0.35 + ny * 0.45 + nz * 0.25) * 0.34, 0.48, 1.16);
        canvas.setV(cx + dx, iy, cz + dz, bakeChiaroscuroShadeHex(baseCol, shade, 0.04), MAT_MATTE, false);
      }
    }
  }

  // 2. Ancient gnarled root crown perched atop the boulder with 6 root talons clasping tightly around rock into soil!
  const crownY = boulderRadV * 1.15;
  const talonCount = rng.int(5, 7);
  for (let t = 0; t < talonCount; t++) {
    const ang = (t / talonCount) * Math.PI * 2.0 + rng.range(-0.24, 0.24);
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const hugR = boulderRadV * 1.08;
    const footR = boulderRadV * rng.range(1.22, 1.48);

    canvas.drawCurvedLimb(
      [cx + cosA * 0.6, crownY + 1.2, cz + sinA * 0.6],
      [cx + cosA * hugR * 1.16, boulderRadV * 0.58, cz + sinA * hugR * 1.16],
      [cx + cosA * footR, -embedV + 1, cz + sinA * footR],
      Math.max(1.5, boulderRadV * 0.36),
      1.1,
      palette.barkPalette,
      { ridgeCount: 4 }
    );
  }

  // Weathered hollow root-stump collar crowning the boulder + moss & bracket fungi
  const collarR = Math.max(2.0, boulderRadV * 0.52);
  for (let dy = 0; dy <= Math.ceil(boulderRadV * 0.55); dy++) {
    const wy = Math.round(crownY) + dy;
    const cCeil = Math.ceil(collarR + 1);
    for (let dz = -cCeil; dz <= cCeil; dz++) {
      for (let dx = -cCeil; dx <= cCeil; dx++) {
        const r = Math.hypot(dx, dz);
        if (r > collarR || (dy > 1 && r < collarR * 0.42)) continue;
        const ringCol = r >= collarR - 0.85
          ? palette.barkPalette[(Math.abs(dx + dz)) % palette.barkPalette.length]
          : ((Math.floor(r * 1.4) & 1) === 0 ? palette.sapwoodLightHex : palette.heartwoodRingHex);
        canvas.setV(cx + dx, wy, cz + dz, ringCol, MAT_MATTE, false);
      }
    }
  }
  sculptBracketFungiShelf(canvas, cx + boulderRadV * 0.9, Math.round(crownY), cz, 1, 0, 1.6, palette);
  return 1;
}

/**
 * Stamps a mossy fallen nurse log (with wood-ear / bracket fungi), annual-ringed hollow ancient stump,
 * root-clasping boulder, and companion young sapling cluster directly into any voxel grid.
 */
export function stampForestFloorNaturalLogAndStump(
  grid,
  worldToGridFn,
  wx = 0,
  wy = 0,
  wz = 0,
  options = {}
) {
  if (!grid) {
    throw new Error('[ProceduralBotanicalTrees3D] stampForestFloorNaturalLogAndStump requires a target grid');
  }
  const voxelSize = Number(options.voxelSize ?? TREE_VOXEL_SIZE);
  const effectiveSeed =
    options.seed !== undefined
      ? options.seed
      : hashBotanicalCoords(Math.round(wx * 4), Math.round(wy * 4), Math.round(wz * 4), 0x77b13c91);
  const rng = createSeededRng(effectiveSeed, 0x51a9e3);
  const variant = resolveForestDebrisVariant(options.variant || options.type, rng);
  const scale = clamp(Number(options.scale ?? 1.0), 0.6, 1.8);
  const embedV = Math.max(2, Math.round(0.45 / voxelSize));

  const hueShift = rng.range(-12, 12);
  const palette = {
    barkPalette: [0x4c3522, 0x3b2819, 0x5d422b].map((c) => shiftBotanicalColorHex(c, hueShift * 0.6, 0, 0)),
    mossPalette: [0x4d7c2b, 0x65a30d, 0x38611e].map((c) => shiftBotanicalColorHex(c, hueShift, 0.04, 0)),
    sapwoodLightHex: shiftBotanicalColorHex(0xd6b07a, hueShift * 0.4, 0, 0),
    heartwoodRingHex: shiftBotanicalColorHex(0x8f6236, hueShift * 0.4, 0, 0),
    humusHex: 0x241911,
    fungiCapHex: shiftBotanicalColorHex(0xc46929, rng.range(-14, 14), 0.05, 0),
    fungiRimHex: 0xf7e8c6,
    stemDarkHex: 0x59412a,
    stemGreenHex: 0x4d7c0f,
    leafSunHex: shiftBotanicalColorHex(0x84cc16, hueShift, 0.05, 0.04),
    leafMidHex: shiftBotanicalColorHex(0x4d8c1e, hueShift, 0.02, 0),
    leafTipHex: 0xa3e635,
  };

  const writerFn = createUniversalGridWriter(grid, worldToGridFn, wx, wy, wz, voxelSize, options);
  const canvas = new BotanicalVoxelCanvas(writerFn, voxelSize, { seedInt: rng.seedInt });

  const yawRad = typeof options.yaw === 'number' ? options.yaw : rng.range(0, Math.PI * 2.0);
  let lengthM = 0;
  let radiusM = 0;
  let fungiCount = 0;
  let saplingCount = 0;
  let hasBoulder = false;

  if (variant === FOREST_FLOOR_DEBRIS_VARIANTS.MOSSY_FALLEN_LOG) {
    lengthM = rng.range(3.0, 5.0) * scale;
    radiusM = rng.range(0.38, 0.58) * scale;
    const lenV = Math.max(8, Math.round(lengthM / voxelSize));
    const radV = Math.max(1.8, radiusM / voxelSize);
    const res = sculptMossyFallenNurseLog(canvas, 0, 0, yawRad, lenV, radV, embedV, rng, palette);
    fungiCount += res.fungiCount;

    const shoots = rng.int(2, 4);
    for (let i = 0; i < shoots; i++) {
      const u = rng.range(0.22, 0.78);
      const onNurseTop = i === 0;
      const s = (u - 0.5) * lenV;
      const lat = onNurseTop ? 0 : (i % 2 === 0 ? 1 : -1) * (radV + rng.range(1.2, 2.4));
      const sx = res.dirX * s + res.perpX * lat;
      const sz = res.dirZ * s + res.perpZ * lat;
      const sy = onNurseTop ? Math.round(radV * 1.65) : 0;
      sculptCompanionSaplingShoot(canvas, sx, sy, sz, rng.range(0.55, 1.15) / voxelSize, rng, palette);
      saplingCount++;
    }
  } else if (variant === FOREST_FLOOR_DEBRIS_VARIANTS.HOLLOW_ANCIENT_STUMP) {
    radiusM = rng.range(0.54, 0.86) * scale;
    const heightM = rng.range(0.78, 1.32) * scale;
    lengthM = radiusM * 2.6;
    const radV = Math.max(2.6, radiusM / voxelSize);
    const hV = Math.max(3, Math.round(heightM / voxelSize));
    fungiCount += sculptHollowRingedStump(canvas, 0, 0, radV, hV, embedV, rng, palette);

    const shoots = rng.int(2, 3);
    for (let i = 0; i < shoots; i++) {
      const a = rng.range(0, Math.PI * 2.0);
      const distV = radV + rng.range(1.4, 2.8);
      sculptCompanionSaplingShoot(
        canvas,
        Math.cos(a) * distV,
        0,
        Math.sin(a) * distV,
        rng.range(0.60, 1.25) / voxelSize,
        rng,
        palette
      );
      saplingCount++;
    }
  } else if (variant === FOREST_FLOOR_DEBRIS_VARIANTS.ROOT_CLASPING_BOULDER) {
    hasBoulder = true;
    radiusM = rng.range(0.68, 1.02) * scale;
    lengthM = radiusM * 2.8;
    const bRadV = Math.max(3.0, radiusM / voxelSize);
    fungiCount += sculptRootClaspingBoulder(canvas, 0, 0, bRadV, embedV, rng, palette);

    const shoots = rng.int(2, 3);
    for (let i = 0; i < shoots; i++) {
      const a = rng.range(0, Math.PI * 2.0);
      const distV = bRadV * 1.35 + rng.range(0.8, 1.8);
      sculptCompanionSaplingShoot(
        canvas,
        Math.cos(a) * distV,
        0,
        Math.sin(a) * distV,
        rng.range(0.55, 1.15) / voxelSize,
        rng,
        palette
      );
      saplingCount++;
    }
  } else {
    // COMPOSITE_LOG_AND_STUMP: Hollow ringed stump + snapped mossy fallen log beside it + companion saplings!
    radiusM = rng.range(0.46, 0.68) * scale;
    lengthM = rng.range(3.2, 4.6) * scale;
    const radV = Math.max(2.2, radiusM / voxelSize);
    const stumpHV = Math.max(3, Math.round((0.88 * scale) / voxelSize));
    const dirX = Math.cos(yawRad);
    const dirZ = Math.sin(yawRad);
    const stumpX = -dirX * (lengthM * 0.36 / voxelSize);
    const stumpZ = -dirZ * (lengthM * 0.36 / voxelSize);
    fungiCount += sculptHollowRingedStump(canvas, stumpX, stumpZ, radV * 1.12, stumpHV, embedV, rng, palette);

    const logLenV = Math.max(7, Math.round((lengthM * 0.74) / voxelSize));
    const logCenterX = dirX * (lengthM * 0.18 / voxelSize);
    const logCenterZ = dirZ * (lengthM * 0.18 / voxelSize);
    const logRes = sculptMossyFallenNurseLog(canvas, logCenterX, logCenterZ, yawRad, logLenV, radV * 0.88, embedV, rng, palette);
    fungiCount += logRes.fungiCount;

    for (let i = 0; i < 3; i++) {
      const a = yawRad + 1.3 + i * 1.85;
      const distV = radV * 1.6 + 1.5;
      sculptCompanionSaplingShoot(
        canvas,
        stumpX + Math.cos(a) * distV,
        0,
        stumpZ + Math.sin(a) * distV,
        rng.range(0.58, 1.20) / voxelSize,
        rng,
        palette
      );
      saplingCount++;
    }
  }

  const aboveGroundMaxV = canvas.maxVY > -Infinity ? canvas.maxVY + 1 : 1;
  return {
    variant,
    seed: rng.seedInt,
    voxelSize,
    lengthM: Number(lengthM.toFixed(3)),
    radiusM: Number(radiusM.toFixed(3)),
    measuredHeightM: Number(Math.max(voxelSize, aboveGroundMaxV * voxelSize).toFixed(3)),
    voxelsWritten: canvas.voxelsWritten,
    uniqueColorsUsed: canvas.sampledColors.size,
    hasMoss: true,
    fungiCount,
    saplingCount,
    hasBoulder,
  };
}

function normalizeDebrisBuildArgs(variantOrSeed, seedOrOptions, maybeOptions) {
  if (variantOrSeed && typeof variantOrSeed === 'object') {
    return {
      variant: variantOrSeed.variant || variantOrSeed.type || null,
      seed: variantOrSeed.seed ?? 0,
      options: variantOrSeed,
    };
  }
  if (typeof variantOrSeed === 'string' && DEBRIS_VARIANT_LIST.includes(variantOrSeed)) {
    const isSeedObj = seedOrOptions && typeof seedOrOptions === 'object';
    return {
      variant: variantOrSeed,
      seed: isSeedObj ? (seedOrOptions.seed ?? 0) : (seedOrOptions ?? 0),
      options: isSeedObj ? { ...seedOrOptions, variant: variantOrSeed } : { ...(maybeOptions || {}), variant: variantOrSeed },
    };
  }
  if (typeof variantOrSeed === 'string' && ['log', 'fallen_log', 'stump', 'hollow_stump', 'boulder', 'root_boulder', 'composite'].includes(variantOrSeed.toLowerCase())) {
    const isSeedObj = seedOrOptions && typeof seedOrOptions === 'object';
    return {
      variant: variantOrSeed,
      seed: isSeedObj ? (seedOrOptions.seed ?? 0) : (seedOrOptions ?? 0),
      options: isSeedObj ? { ...seedOrOptions, variant: variantOrSeed } : { ...(maybeOptions || {}), variant: variantOrSeed },
    };
  }
  const opts = (seedOrOptions && typeof seedOrOptions === 'object') ? seedOrOptions : (maybeOptions || {});
  return {
    variant: opts.variant || opts.type || null,
    seed: variantOrSeed ?? opts.seed ?? 0,
    options: opts,
  };
}

export function buildForestFloorNaturalDebrisVolume(variantOrSeed = 0, seedOrOptions = {}, maybeOptions = {}) {
  const { variant, seed, options } = normalizeDebrisBuildArgs(variantOrSeed, seedOrOptions, maybeOptions);
  const voxelSize = Number(options.voxelSize ?? FOREST_FLOOR_DEBRIS_VOXEL_SIZE);
  const scale = clamp(Number(options.scale ?? 1.0), 0.6, 1.8);
  const embedV = Math.max(2, Math.round(0.45 / voxelSize));

  const halfSpanM = 3.6 * scale;
  const topSpanM = 2.8 * scale;
  const halfV = Math.ceil(halfSpanM / voxelSize);
  const sx = halfV * 2 + 1;
  const sz = halfV * 2 + 1;
  const sy = Math.ceil(topSpanM / voxelSize) + embedV + 4;

  const rawVolume = new MicroVoxelVolume(sx, sy, sz);
  const stampMeta = stampForestFloorNaturalLogAndStump(
    rawVolume,
    null,
    halfV,
    embedV,
    halfV,
    {
      ...options,
      variant,
      seed,
      scale,
      voxelSize,
      coordsAreVoxel: true,
    }
  );

  const rawOriginOffset = {
    x: -halfV * voxelSize,
    y: -embedV * voxelSize,
    z: -halfV * voxelSize,
  };
  const { volume, originOffset, aboveGroundHeightM } = cropTightTreeVolume(
    rawVolume,
    rawOriginOffset,
    voxelSize
  );

  return {
    variant: stampMeta.variant,
    seed: stampMeta.seed,
    volume,
    voxelSize,
    originOffset,
    aboveGroundHeightM,
    stampMeta,
  };
}

/**
 * Builds a standalone shadow-casting THREE.Group for old-growth forest-floor micro-landscapes:
 * horizontal mossy fallen nurse logs with shelf fungi, annual-ringed hollow ancient stumps,
 * root-clasping boulders, and sprouting companion sapling clusters.
 */
export function buildForestFloorNaturalDebrisMesh3D(variantOrSeed = 0, seedOrOptions = {}, maybeOptions = {}) {
  const { variant, seed, options } = normalizeDebrisBuildArgs(variantOrSeed, seedOrOptions, maybeOptions);
  const voxelSize = Number(options.voxelSize ?? FOREST_FLOOR_DEBRIS_VOXEL_SIZE);
  const useCache = options.useCache !== false;
  const cacheKey = `debris::${String(variant || 'auto')}::${String(seed)}::${voxelSize.toFixed(3)}::${options.scale ?? 1}`;
  const mats = getSharedBotanicalMaterials(options.materials);

  let cached = useCache ? forestFloorDebrisGeometryCache.get(cacheKey) : null;
  if (!cached) {
    const built = buildForestFloorNaturalDebrisVolume(variant, seed, { ...options, voxelSize });
    const rawGroup = buildVoxelMeshGroup(built.volume, built.voxelSize, built.originOffset, mats);
    const stats = rawGroup.userData.voxelStats || { solidQuads: 0, emissiveQuads: 0 };

    let solidGeometry = null;
    let emissiveGeometry = null;
    for (const child of rawGroup.children) {
      if (child.name === 'voxel_solid' && stats.solidQuads > 0) {
        solidGeometry = child.geometry;
        solidGeometry.computeBoundingBox();
        solidGeometry.computeBoundingSphere();
      } else if (child.name === 'voxel_emissive' && stats.emissiveQuads > 0) {
        emissiveGeometry = child.geometry;
        emissiveGeometry.computeBoundingBox();
      } else if (child.geometry) {
        child.geometry.dispose();
      }
    }

    cached = {
      variant: built.variant,
      seed: built.seed,
      aboveGroundHeightM: built.aboveGroundHeightM,
      stampMeta: built.stampMeta,
      voxelStats: stats,
      solidGeometry,
      emissiveGeometry,
    };

    if (useCache) {
      if (forestFloorDebrisGeometryCache.size >= 96) {
        const oldestKey = forestFloorDebrisGeometryCache.keys().next().value;
        const oldEntry = forestFloorDebrisGeometryCache.get(oldestKey);
        if (oldEntry?.solidGeometry) oldEntry.solidGeometry.dispose();
        if (oldEntry?.emissiveGeometry) oldEntry.emissiveGeometry.dispose();
        forestFloorDebrisGeometryCache.delete(oldestKey);
      }
      forestFloorDebrisGeometryCache.set(cacheKey, cached);
    }
  }

  const group = new THREE.Group();
  group.name = `forest_floor_debris_${cached.variant}`;

  if (cached.solidGeometry) {
    const solidMesh = new THREE.Mesh(cached.solidGeometry, mats.pbrMaterial);
    solidMesh.name = 'voxel_solid';
    solidMesh.castShadow = true;
    solidMesh.receiveShadow = true;
    group.add(solidMesh);
  }

  if (cached.emissiveGeometry) {
    const emMesh = new THREE.Mesh(cached.emissiveGeometry, mats.emissiveMaterial);
    emMesh.name = 'voxel_emissive';
    group.add(emMesh);
  }

  if (options.position) {
    group.position.set(
      Number(options.position.x ?? 0),
      Number(options.position.y ?? 0),
      Number(options.position.z ?? 0)
    );
  }

  group.userData = {
    variant: cached.variant,
    seed: cached.seed,
    measuredHeightM: cached.aboveGroundHeightM,
    stampMeta: cached.stampMeta,
    voxelStats: cached.voxelStats,
    sharedPrototypeGeometry: useCache,
  };

  return group;
}

/* ============================================================================
 * V19 4-Strata Botanical Succession & Mother-Sapling-Understory Grove Planner
 *   Stratum 1: Canopy Mother Elders (1.25x ~ 1.45x, surface roots + mossy hollow) & Mature Arbors
 *   Stratum 2: Drip-Line Offspring Saplings (2~4 conspecific saplings at 3.5m~9.0m, 0.35x~0.58x)
 *              + Companion Shrubs (Hawthorn, Hazelnut, Briar Rose, Camellia, Alpine Krummholz)
 *   Stratum 3: Forest-Floor Nurse Deadwood (Mossy Fallen Logs, Hollow Stumps)
 *              + Cliff / Ruin-Outer-Wall Creeping Ivy (`battle_scarred_ruin` / `ramshackle_shanty`)
 *   Stratum 4: Canopy-Shade & Ruin-Edge Micro-Habitat Descriptors handed off to InstancedMicroFoliage3D
 * ========================================================================== */

function _isRuinStructureEligibleForOuterIvy(st) {
  if (!st || typeof st !== 'object') return false;
  const cond = String(st.condition || st.buildingCondition || st.renovationStage || '').toLowerCase();
  if (
    Boolean(st.isRenovated) ||
    cond.includes('weatherproof_tiled_shopfront') ||
    cond.includes('renovated') ||
    cond.includes('intact')
  ) {
    return false;
  }
  const tag = String(
    st.archetypeId || st.archetype || st.type || st.condition || st.buildingCondition || ''
  ).toLowerCase();
  return (
    Boolean(st.isRuin) ||
    tag.includes('battle_scarred_ruin') ||
    tag.includes('ramshackle_shanty') ||
    tag.includes('abandoned_ruin') ||
    tag.includes('watchtower_ruin')
  );
}

/**
 * Normalizes and registers building indoor floors, 96-town streets, 12 specialized civic/commercial buildings,
 * coaching post courtyards, harbor shipyard slipways/piers, and 8 leased premises interiors into exact
 * signed-distance foliage exclusion zones (`0` indoor/road vegetation intrusions), while separating
 * exterior masonry halos for weathered ruins (`battle_scarred_ruin` / unrenovated `ramshackle_shanty`).
 */
export function registerBuildingAndCourtyardFoliageExclusionZones(zonesOrStructures = [], options = {}) {
  const rawInputs = [];
  const collect = (srcList) => {
    if (!srcList) return;
    if (Array.isArray(srcList)) {
      for (let i = 0; i < srcList.length; i++) {
        if (srcList[i]) rawInputs.push(srcList[i]);
      }
    } else if (srcList instanceof Set) {
      for (const item of srcList) if (item) rawInputs.push(item);
    } else if (srcList instanceof Map) {
      for (const item of srcList.values()) if (item) rawInputs.push(item);
    } else if (typeof srcList === 'object') {
      rawInputs.push(srcList);
    }
  };

  collect(zonesOrStructures);
  collect(options.buildingInteriorBoxes);
  collect(options.specializedCivicBuildings);
  collect(options.leasedPremises);
  collect(options.coachingPostCourtyards);
  collect(options.shipyardSlipways);
  collect(options.roadExclusionBoxes);
  collect(options.structures);
  collect(options.ruinStructures);

  const defaultIndoorPad = Number.isFinite(Number(options.defaultPadM))
    ? Math.max(0, Number(options.defaultPadM))
    : 0.25;

  const exclusionZones = [];
  const eligibleRuins = [];
  const seenIds = new Set();

  const pushSingleFootprint = (item, fallbackId, extraPad = null, allowRuinExtract = true) => {
    if (!item || typeof item !== 'object') return;
    const baseBox =
      (item.indoorFloorBox && typeof item.indoorFloorBox === 'object' ? item.indoorFloorBox : null) ||
      (item.exclusionAabb && typeof item.exclusionAabb === 'object' ? item.exclusionAabb : null) ||
      (item.aabb && typeof item.aabb === 'object' && typeof item.minX !== 'number' ? item.aabb : null) ||
      (item.bounds && typeof item.bounds === 'object' && typeof item.minX !== 'number' ? item.bounds : null) ||
      item;

    const isRuin = allowRuinExtract && _isRuinStructureEligibleForOuterIvy(item);
    const pad = Math.max(
      0,
      Number(
        extraPad ??
          item.pad ??
          item.padding ??
          baseBox.pad ??
          (isRuin ? 0.08 : defaultIndoorPad)
      ) || 0
    );
    const id = String(item.id || baseBox.id || fallbackId);

    const rad = Number(
      baseBox.radius ?? baseBox.clearRadius ?? baseBox.arenaRadius ?? baseBox.outerRadius ?? NaN
    );
    const centerObj = baseBox.center || baseBox.worldPos || baseBox.position || item.worldPos || item.position || null;
    const cx = Number(baseBox.cx ?? baseBox.x ?? item.cx ?? item.x ?? centerObj?.x ?? NaN);
    const cz = Number(baseBox.cz ?? baseBox.z ?? item.cz ?? item.z ?? centerObj?.z ?? NaN);

    if (Number.isFinite(rad) && rad > 0 && Number.isFinite(cx) && Number.isFinite(cz) && !Number.isFinite(Number(baseBox.minX))) {
      const effR = rad + pad;
      exclusionZones.push({
        id,
        shape: 'circle',
        cx,
        cz,
        radius: effR,
        rawRadius: rad,
        minX: cx - effR,
        minZ: cz - effR,
        maxX: cx + effR,
        maxZ: cz + effR,
        pad,
        isRuin,
        category: String(item.archetypeId || item.type || item.category || 'civic_or_courtyard'),
      });
      return;
    }

    let minX = Number(baseBox.minX);
    let minZ = Number(baseBox.minZ);
    let maxX = Number(baseBox.maxX);
    let maxZ = Number(baseBox.maxZ);
    const yaw = Number(baseBox.yaw ?? baseBox.rotationY ?? item.yaw ?? item.rotationY ?? 0) || 0;

    if (!Number.isFinite(minX) || !Number.isFinite(maxX) || !Number.isFinite(minZ) || !Number.isFinite(maxZ)) {
      const w = Number(
        baseBox.widthM ?? baseBox.width ?? baseBox.sizeX ?? baseBox.footprintW ??
        (Number.isFinite(Number(baseBox.halfWidth)) ? Number(baseBox.halfWidth) * 2 : NaN)
      );
      const d = Number(
        baseBox.depthM ?? baseBox.depth ?? baseBox.sizeZ ?? baseBox.footprintD ??
        (Number.isFinite(Number(baseBox.halfDepth)) ? Number(baseBox.halfDepth) * 2 : NaN)
      );
      if (Number.isFinite(cx) && Number.isFinite(cz) && Number.isFinite(w) && w > 0 && Number.isFinite(d) && d > 0) {
        const hw = w * 0.5;
        const hd = d * 0.5;
        if (Math.abs(yaw) > 1e-4) {
          const c = Math.cos(yaw);
          const s = Math.sin(yaw);
          const extX = Math.abs(c) * hw + Math.abs(s) * hd + pad;
          const extZ = Math.abs(s) * hw + Math.abs(c) * hd + pad;
          exclusionZones.push({
            id,
            shape: 'obb',
            cx,
            cz,
            halfW: hw + pad,
            halfD: hd + pad,
            rawHalfW: hw,
            rawHalfD: hd,
            yaw,
            cosYaw: c,
            sinYaw: s,
            minX: cx - extX,
            minZ: cz - extZ,
            maxX: cx + extX,
            maxZ: cz + extZ,
            pad,
            isRuin,
            category: String(item.archetypeId || item.type || item.category || 'civic_or_courtyard'),
          });
          if (isRuin && !seenIds.has(`ruin_${id}`)) {
            seenIds.add(`ruin_${id}`);
            eligibleRuins.push({
              ...item,
              id,
              minX: cx - hw,
              minZ: cz - hd,
              maxX: cx + hw,
              maxZ: cz + hd,
            });
          }
          return;
        }
        minX = cx - hw;
        maxX = cx + hw;
        minZ = cz - hd;
        maxZ = cz + hd;
      }
    }

    if (!Number.isFinite(minX) || !Number.isFinite(minZ) || !Number.isFinite(maxX) || !Number.isFinite(maxZ)) {
      return;
    }
    const x0 = Math.min(minX, maxX);
    const x1 = Math.max(minX, maxX);
    const z0 = Math.min(minZ, maxZ);
    const z1 = Math.max(minZ, maxZ);
    exclusionZones.push({
      id,
      shape: 'box',
      minX: x0 - pad,
      minZ: z0 - pad,
      maxX: x1 + pad,
      maxZ: z1 + pad,
      rawMinX: x0,
      rawMinZ: z0,
      rawMaxX: x1,
      rawMaxZ: z1,
      pad,
      isRuin,
      category: String(item.archetypeId || item.type || item.category || 'civic_or_courtyard'),
    });
    if (isRuin && !seenIds.has(`ruin_${id}`)) {
      seenIds.add(`ruin_${id}`);
      eligibleRuins.push({
        ...item,
        id,
        minX: x0,
        minZ: z0,
        maxX: x1,
        maxZ: z1,
      });
    }
  };

  for (let i = 0; i < rawInputs.length; i++) {
    const entry = rawInputs[i];
    if (!entry || typeof entry !== 'object') continue;
    pushSingleFootprint(entry, `bldg_excl_${i}`);
    if (entry.courtyardBox && typeof entry.courtyardBox === 'object') {
      pushSingleFootprint(entry.courtyardBox, `courtyard_excl_${i}`, entry.courtyardBox.pad ?? 0.30, false);
    }
    if (entry.slipwayBox && typeof entry.slipwayBox === 'object') {
      pushSingleFootprint(entry.slipwayBox, `slipway_excl_${i}`, entry.slipwayBox.pad ?? 0.35, false);
    }
    if (Array.isArray(entry.worldExclusionBoxes)) {
      for (let k = 0; k < entry.worldExclusionBoxes.length; k++) {
        pushSingleFootprint(entry.worldExclusionBoxes[k], `sub_excl_${i}_${k}`, null, false);
      }
    }
    if (Array.isArray(entry.roadExclusionBoxes)) {
      for (let k = 0; k < entry.roadExclusionBoxes.length; k++) {
        pushSingleFootprint(entry.roadExclusionBoxes[k], `road_excl_${i}_${k}`, 0.25, false);
      }
    }
  }

  const evaluateSignedDistanceAt = (wx, wz) => {
    let minSignedDist = Infinity;
    for (let i = 0; i < exclusionZones.length; i++) {
      const z = exclusionZones[i];
      let sd;
      if (z.shape === 'circle') {
        sd = Math.hypot(wx - z.cx, wz - z.cz) - z.radius;
      } else if (z.shape === 'obb') {
        const dx = wx - z.cx;
        const dz = wz - z.cz;
        const lx = Math.abs(dx * z.cosYaw + dz * z.sinYaw) - z.halfW;
        const lz = Math.abs(-dx * z.sinYaw + dz * z.cosYaw) - z.halfD;
        const outD = Math.hypot(Math.max(lx, 0), Math.max(lz, 0));
        const inD = Math.min(Math.max(lx, lz), 0);
        sd = outD + inD;
      } else {
        const cx = 0.5 * (z.minX + z.maxX);
        const cz = 0.5 * (z.minZ + z.maxZ);
        const hx = 0.5 * (z.maxX - z.minX);
        const hz = 0.5 * (z.maxZ - z.minZ);
        const dx = Math.abs(wx - cx) - hx;
        const dz = Math.abs(wz - cz) - hz;
        sd = Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0);
      }
      if (sd < minSignedDist) minSignedDist = sd;
    }
    return minSignedDist;
  };

  const isExcludedAt = (wx, wz, extraPad = 0) => evaluateSignedDistanceAt(wx, wz) <= extraPad;

  if (options.targetFoliageSystem && typeof options.targetFoliageSystem.registerBuildingAndCourtyardFoliageExclusionZones === 'function') {
    options.targetFoliageSystem.registerBuildingAndCourtyardFoliageExclusionZones(exclusionZones);
  }

  return {
    exclusionZones,
    eligibleRuins,
    zoneCount: exclusionZones.length,
    ruinCount: eligibleRuins.length,
    evaluateSignedDistanceAt,
    isExcludedAt,
  };
}

function _selectCompanionShrubSpeciesForHabitat(normEnv, rng) {
  const isAlpineWind =
    normEnv.elevation >= 8.6 ||
    normEnv.temperature <= 0.34 ||
    normEnv.macroZone === 'alpine_mountain' ||
    normEnv.macroZone === 'snow_mountain';
  if (isAlpineWind) {
    return V19_UNDERSTORY_COMPANION_SPECIES_IDS.WINDSWEPT_KRUMMHOLZ_PINE;
  }
  const pool = [];
  pool.push([V19_UNDERSTORY_COMPANION_SPECIES_IDS.WILD_HAWTHORN_BERRY_SHRUB, 0.30]);
  pool.push([V19_UNDERSTORY_COMPANION_SPECIES_IDS.HAZELNUT_UNDERSTORY_SHRUB, normEnv.moisture >= 0.42 ? 0.30 : 0.18]);
  pool.push([V19_UNDERSTORY_COMPANION_SPECIES_IDS.BRIAR_WILD_ROSE_THICKET, normEnv.moisture < 0.65 ? 0.24 : 0.15]);
  pool.push([V19_UNDERSTORY_COMPANION_SPECIES_IDS.WOODLAND_CAMELLIA_SHRUB, normEnv.moisture >= 0.48 && normEnv.temperature >= 0.38 ? 0.28 : 0.10]);
  let sum = 0;
  for (let i = 0; i < pool.length; i++) sum += pool[i][1];
  let r = rng.next() * sum;
  for (let i = 0; i < pool.length; i++) {
    r -= pool[i][1];
    if (r <= 0) return pool[i][0];
  }
  return V19_UNDERSTORY_COMPANION_SPECIES_IDS.WILD_HAWTHORN_BERRY_SHRUB;
}

/**
 * Plans a complete 4-Strata Botanical Succession stand inside a target world region,
 * enforcing 100% Zero Intrusion on urban paved streets, road wheel-ruts, building/shop indoor floors,
 * deep-sea channels, and lava surfaces while clustering 2~4 conspecific saplings around each mother tree's
 * 3.5m ~ 9.0m drip-line halo and allowing creeping ivy along `battle_scarred_ruin` / `ramshackle_shanty` outer walls.
 */
export function planFourStrataBotanicalGroveSuccession(options = {}) {
  const seed = options.seed ?? 'CINDER-V19-GROVE-SUCCESSION';
  const rng = createSeededRng(seed, 0x190205);
  const minX = Number(options.minX ?? (Number(options.centerX ?? 0) - Number(options.halfExtentM ?? 20)));
  const maxX = Number(options.maxX ?? (Number(options.centerX ?? 0) + Number(options.halfExtentM ?? 20)));
  const minZ = Number(options.minZ ?? (Number(options.centerZ ?? 0) - Number(options.halfExtentM ?? 20)));
  const maxZ = Number(options.maxZ ?? (Number(options.centerZ ?? 0) + Number(options.halfExtentM ?? 20)));

  const exclusionRegistry = registerBuildingAndCourtyardFoliageExclusionZones(
    options.exclusionZones || [],
    {
      buildingInteriorBoxes: options.buildingInteriorBoxes,
      specializedCivicBuildings: options.specializedCivicBuildings,
      leasedPremises: options.leasedPremises,
      coachingPostCourtyards: options.coachingPostCourtyards,
      shipyardSlipways: options.shipyardSlipways,
      roadExclusionBoxes: options.roadExclusionBoxes,
      structures: options.structures,
      ruinStructures: options.ruinStructures,
      defaultPadM: options.buildingExclusionPadM ?? 0.16,
    }
  );
  const ruinStructures = exclusionRegistry.eligibleRuins;
  const macroWorld = options.macroWorld || options.macroGraph || null;
  const seaLevel = Number(options.seaLevel ?? macroWorld?.seaLevel ?? 3.8);

  const isInsideIndoorFloor = (wx, wz, pad = 0.0) => exclusionRegistry.isExcludedAt(wx, wz, pad);

  const sampleSite = (wx, wz) => {
    if (typeof options.sampleHabitatAt === 'function') {
      return options.sampleHabitatAt(wx, wz);
    }
    if (macroWorld && typeof macroWorld.getMacroLandformDetailAt === 'function') {
      const det = macroWorld.getMacroLandformDetailAt(wx, wz);
      const rq = typeof macroWorld.queryRoadAt === 'function' ? macroWorld.queryRoadAt(wx, wz) : null;
      const isPaved = Boolean(det?.isUrbanPaved || (typeof macroWorld.isUrbanPavedAt === 'function' && macroWorld.isUrbanPavedAt(wx, wz)));
      return {
        elevationM: det?.elevation ?? 6.0,
        elevation: clamp(4.2 + ((det?.elevation ?? 6.0) - seaLevel) * 0.30, 3.8, 15.6),
        waterLevel: det?.waterLevel ?? (det?.isOcean ? seaLevel : -999),
        seaLevel: det?.seaLevel ?? seaLevel,
        moisture: det?.moisture ?? 0.56,
        temperature: det?.temperature ?? 0.52,
        cliffiness: det?.slope ?? det?.cliffiness ?? 0.08,
        macroZone: det?.macroZone || '',
        coastalSubType: det?.coastalSubType || 'inland',
        isOcean: Boolean(det?.isOcean),
        isWater: Boolean(det?.isWater || det?.isLake || det?.isRiver),
        isLava: Boolean(det?.isLava),
        onRoad: Boolean(rq?.onRoad || rq?.isBridge || (det?.roadFactor ?? 0) > 0.20),
        isUrbanPaved: isPaved,
      };
    }
    return {
      elevationM: 7.5,
      elevation: 6.2,
      waterLevel: -999,
      seaLevel,
      moisture: 0.58,
      temperature: 0.52,
      cliffiness: 0.08,
      macroZone: String(options.macroZone || 'rolling_hills'),
      coastalSubType: 'inland',
      isOcean: false,
      isWater: false,
      isLava: false,
      onRoad: false,
      isUrbanPaved: false,
    };
  };

  const isSiteBlockedForWoodyPlant = (wx, wz, pad = 0.45, allowRuinOuterSkirt = false) => {
    if (wx < minX + 0.5 || wx > maxX - 0.5 || wz < minZ + 0.5 || wz > maxZ - 0.5) return true;
    // Strictly 0 trees/shrubs/vines on ANY indoor floor (including ruins!)
    if (isInsideIndoorFloor(wx, wz, allowRuinOuterSkirt ? 0.04 : pad)) return true;
    if (typeof options.isExcludedAt === 'function' && options.isExcludedAt(wx, wz, pad)) return true;
    const s = sampleSite(wx, wz);
    if (!s) return true;
    if (s.isLava || s.onRoad || s.isUrbanPaved) return true;
    if (s.isOcean || (s.macroZone === 'ocean_coast' && s.elevationM <= (s.seaLevel ?? seaLevel) + 0.35)) return true;
    if (s.isWater || (Number.isFinite(s.waterLevel) && s.waterLevel > -900 && s.elevationM <= s.waterLevel + 0.22)) return true;
    return false;
  };

  const motherTrees = [];
  const matureTrees = [];
  const offspringSaplings = [];
  const companionShrubs = [];
  const deadwoodAndStumps = [];
  const creepingWallIvies = [];
  const canopyShadeZones = [];
  const ruinOuterWallHalos = [];

  const placedTrunks = [];
  const hasTrunkCollision = (wx, wz, minSepM) => {
    for (let i = 0; i < placedTrunks.length; i++) {
      const p = placedTrunks[i];
      if (Math.hypot(wx - p.x, wz - p.z) < minSepM) return true;
    }
    return false;
  };

  // Stratum 1: Place Mother-Elder Groves on natural ecological wave peaks (~11.5m cell lattice)
  const cellSpan = Number(options.motherCellSpanM) || 11.5;
  const gx0 = Math.floor(minX / cellSpan);
  const gx1 = Math.floor(maxX / cellSpan);
  const gz0 = Math.floor(minZ / cellSpan);
  const gz1 = Math.floor(maxZ / cellSpan);

  for (let gz = gz0; gz <= gz1; gz++) {
    for (let gx = gx0; gx <= gx1; gx++) {
      const cSeed = hashBotanicalCoords(gx, 313, gz, rng.seedInt);
      const cellRng = createSeededRng(cSeed, 0x91a7);
      const mx = (gx + cellRng.range(0.20, 0.80)) * cellSpan;
      const mz = (gz + cellRng.range(0.20, 0.80)) * cellSpan;
      if (isSiteBlockedForWoodyPlant(mx, mz, 1.35, false)) continue;

      const s = sampleSite(mx, mz);
      if (s.cliffiness > 0.46) continue;
      // Natural grove patchiness (avoids monotonous uniform grid!)
      const groveSignal =
        Math.sin(mx * 0.047 + mz * 0.039) * 0.54 +
        Math.cos(mx * 0.031 - mz * 0.052) * 0.46 +
        (s.moisture - 0.45) * 0.45;
      if (groveSignal < -0.26) continue;
      if (hasTrunkCollision(mx, mz, 7.2)) continue;

      const normEnv = normalizeHabitatEnv(mx, mz, s);
      const motherSpeciesId = options.forceMotherSpeciesId || selectProceduralTreeSpeciesForSite(mx, mz, normEnv, cSeed);
      const motherScale = Number(cellRng.range(1.25, 1.45).toFixed(3));
      const motherGenome = sampleBotanicalTreeGenome(motherSpeciesId, cSeed, {
        ...normEnv,
        successionRole: 'mother_elder',
        scale: motherScale,
      });

      const dripR = clamp(motherGenome.dripLineRadiusM || motherGenome.crownRadiusM || 4.2, 3.5, 6.8);
      const motherEntry = {
        stratum: 1,
        role: 'mother_elder',
        speciesId: motherGenome.speciesId,
        x: Number(mx.toFixed(3)),
        y: Number((s.elevationM ?? 0).toFixed(3)),
        z: Number(mz.toFixed(3)),
        scale: motherScale,
        seed: cSeed,
        dripLineRadiusM: Number(dripR.toFixed(3)),
        hasExposedSurfaceRoots: motherGenome.hasExposedSurfaceRoots,
        hasMossyTreeHollow: motherGenome.hasMossyTreeHollow,
        genome: motherGenome,
      };
      motherTrees.push(motherEntry);
      placedTrunks.push({ x: mx, z: mz, r: 1.5 });
      canopyShadeZones.push({
        x: motherEntry.x,
        z: motherEntry.z,
        dripRadiusM: Number((dripR * 1.18).toFixed(3)),
        shadeIntensity: 0.88,
      });

      // Optional Mature Co-Dominant Tree at 5.2m ~ 8.8m
      if (groveSignal > 0.18 && cellRng.next() < 0.55) {
        const mAng = cellRng.range(0, Math.PI * 2.0);
        const mDist = cellRng.range(5.2, 8.6);
        const cx2 = mx + Math.cos(mAng) * mDist;
        const cz2 = mz + Math.sin(mAng) * mDist;
        if (!isSiteBlockedForWoodyPlant(cx2, cz2, 1.0, false) && !hasTrunkCollision(cx2, cz2, 4.4)) {
          const s2 = sampleSite(cx2, cz2);
          if (s2.cliffiness <= 0.46) {
            const matScale = Number(cellRng.range(0.90, 1.14).toFixed(3));
            const matSeed = cSeed ^ 0x55aa31;
            const matSpecies = cellRng.next() < 0.65
              ? motherGenome.speciesId
              : selectProceduralTreeSpeciesForSite(cx2, cz2, normalizeHabitatEnv(cx2, cz2, s2), matSeed);
            const matGenome = sampleBotanicalTreeGenome(matSpecies, matSeed, {
              ...s2,
              successionRole: 'mature',
              scale: matScale,
            });
            matureTrees.push({
              stratum: 1,
              role: 'mature',
              speciesId: matGenome.speciesId,
              x: Number(cx2.toFixed(3)),
              y: Number((s2.elevationM ?? 0).toFixed(3)),
              z: Number(cz2.toFixed(3)),
              scale: matScale,
              seed: matSeed,
              genome: matGenome,
            });
            placedTrunks.push({ x: cx2, z: cz2, r: 1.1 });
            canopyShadeZones.push({
              x: Number(cx2.toFixed(3)),
              z: Number(cz2.toFixed(3)),
              dripRadiusM: Number(clamp(matGenome.crownRadiusM * 1.1, 2.6, 5.2).toFixed(3)),
              shadeIntensity: 0.72,
            });
          }
        }
      }

      // Stratum 2A: 2 ~ 4 Conspecific Offspring Saplings (0.35x ~ 0.58x) along Mother Drip-Line Halo (3.5m ~ 9.0m)!
      const targetSaplings = cellRng.int(2, 4);
      const baseSapAz = cellRng.range(0, Math.PI * 2.0);
      let spawnedForMother = 0;
      for (let attempt = 0; attempt < targetSaplings * 3 && spawnedForMother < targetSaplings; attempt++) {
        const sAng = baseSapAz + (attempt / (targetSaplings + 1)) * Math.PI * 2.0 + cellRng.range(-0.32, 0.32);
        const minHalo = Math.max(3.5, Math.min(6.2, dripR * 0.88));
        const maxHalo = Math.min(9.0, Math.max(minHalo + 1.4, dripR + 4.2));
        const sDist = cellRng.range(minHalo, maxHalo);
        const sx = mx + Math.cos(sAng) * sDist;
        const sz = mz + Math.sin(sAng) * sDist;
        if (isSiteBlockedForWoodyPlant(sx, sz, 0.65, false) || hasTrunkCollision(sx, sz, 2.0)) continue;
        const ss = sampleSite(sx, sz);
        if (ss.cliffiness > 0.52) continue;

        const sapScale = Number(cellRng.range(0.35, 0.58).toFixed(3));
        const sapSeed = (cSeed + (attempt + 1) * 7919) >>> 0;
        const sapGenome = sampleBotanicalTreeGenome(motherGenome.speciesId, sapSeed, {
          ...ss,
          successionRole: 'offspring_sapling',
          scale: sapScale,
        });
        offspringSaplings.push({
          stratum: 2,
          role: 'offspring_sapling',
          motherSeed: cSeed,
          speciesId: motherGenome.speciesId,
          distanceFromMotherM: Number(Math.hypot(sx - mx, sz - mz).toFixed(3)),
          x: Number(sx.toFixed(3)),
          y: Number((ss.elevationM ?? 0).toFixed(3)),
          z: Number(sz.toFixed(3)),
          scale: sapScale,
          seed: sapSeed,
          genome: sapGenome,
        });
        placedTrunks.push({ x: sx, z: sz, r: 0.6 });
        spawnedForMother++;
      }

      // Stratum 2B: 1 ~ 3 Ecologically Paired Companion Understory Shrubs (Hawthorn, Hazelnut, Briar Rose, Camellia, or Krummholz)
      const shrubGoal = cellRng.int(1, 3);
      for (let sh = 0; sh < shrubGoal; sh++) {
        const shAng = baseSapAz + 0.95 + sh * 2.15 + cellRng.range(-0.35, 0.35);
        const shDist = cellRng.range(2.8, 8.4);
        const shX = mx + Math.cos(shAng) * shDist;
        const shZ = mz + Math.sin(shAng) * shDist;
        if (isSiteBlockedForWoodyPlant(shX, shZ, 0.55, false) || hasTrunkCollision(shX, shZ, 1.75)) continue;
        const shSample = sampleSite(shX, shZ);
        if (shSample.cliffiness > 0.58) continue;

        const shrubSpeciesId = _selectCompanionShrubSpeciesForHabitat(normalizeHabitatEnv(shX, shZ, shSample), cellRng);
        const shScale = Number(cellRng.range(0.82, 1.18).toFixed(3));
        const shSeed = (cSeed ^ ((sh + 5) * 0x45d9f3)) >>> 0;
        companionShrubs.push({
          stratum: 2,
          role: 'companion_shrub',
          speciesId: shrubSpeciesId,
          x: Number(shX.toFixed(3)),
          y: Number((shSample.elevationM ?? 0).toFixed(3)),
          z: Number(shZ.toFixed(3)),
          scale: shScale,
          seed: shSeed,
        });
        placedTrunks.push({ x: shX, z: shZ, r: 0.65 });
      }

      // Stratum 3A: Shaded Understory Mossy Fallen Nurse Log or Hollow Ancient Tree Stump
      if (s.moisture >= 0.34 && cellRng.next() < 0.78) {
        const dwAng = cellRng.range(0, Math.PI * 2.0);
        const dwDist = cellRng.range(2.4, Math.min(6.8, dripR + 1.8));
        const dwX = mx + Math.cos(dwAng) * dwDist;
        const dwZ = mz + Math.sin(dwAng) * dwDist;
        if (!isSiteBlockedForWoodyPlant(dwX, dwZ, 0.75, false) && !hasTrunkCollision(dwX, dwZ, 1.85)) {
          const dwSample = sampleSite(dwX, dwZ);
          if (dwSample.cliffiness <= 0.42) {
            const dwSpecies = cellRng.next() < 0.62
              ? V19_UNDERSTORY_COMPANION_SPECIES_IDS.MOSSY_FALLEN_LOG
              : V19_UNDERSTORY_COMPANION_SPECIES_IDS.HOLLOW_TREE_STUMP;
            deadwoodAndStumps.push({
              stratum: 3,
              role: 'forest_floor_deadwood',
              speciesId: dwSpecies,
              x: Number(dwX.toFixed(3)),
              y: Number((dwSample.elevationM ?? 0).toFixed(3)),
              z: Number(dwZ.toFixed(3)),
              yaw: Number(cellRng.range(0, Math.PI * 2.0).toFixed(4)),
              scale: Number(cellRng.range(0.88, 1.18).toFixed(3)),
              seed: (cSeed ^ 0x77b13c) >>> 0,
            });
            placedTrunks.push({ x: dwX, z: dwZ, r: 0.8 });
          }
        }
      }
    }
  }

  // Stratum 2C (Alpine Timberline Krummholz Sweep): Even above tall-tree limit or windswept crags, spawn Krummholz dwarf pines!
  const kStep = 9.0;
  for (let kz = minZ + 3.0; kz <= maxZ - 3.0; kz += kStep) {
    for (let kx = minX + 3.0; kx <= maxX - 3.0; kx += kStep) {
      if (isSiteBlockedForWoodyPlant(kx, kz, 0.75, false) || hasTrunkCollision(kx, kz, 3.2)) continue;
      const ks = sampleSite(kx, kz);
      const isAlpineTimberline =
        ks.macroZone === 'alpine_mountain' ||
        ks.macroZone === 'snow_mountain' ||
        (ks.elevation ?? 6.0) >= 9.0 ||
        (ks.temperature ?? 0.5) <= 0.30;
      if (isAlpineTimberline && ks.cliffiness <= 0.62) {
        const kSeed = hashBotanicalCoords(Math.round(kx * 2), 619, Math.round(kz * 2), rng.seedInt);
        if ((kSeed & 3) <= 1) {
          companionShrubs.push({
            stratum: 2,
            role: 'alpine_timberline_krummholz',
            speciesId: V19_UNDERSTORY_COMPANION_SPECIES_IDS.WINDSWEPT_KRUMMHOLZ_PINE,
            x: Number(kx.toFixed(3)),
            y: Number((ks.elevationM ?? 0).toFixed(3)),
            z: Number(kz.toFixed(3)),
            scale: Number((0.85 + ((kSeed & 31) / 31.0) * 0.35).toFixed(3)),
            seed: kSeed,
          });
          placedTrunks.push({ x: kx, z: kz, r: 0.9 });
        }
      } else if (ks.cliffiness >= 0.38 && ks.cliffiness <= 0.84 && ks.moisture >= 0.34) {
        // Steep natural cliff ledge creeping ivy
        const ivSeed = hashBotanicalCoords(Math.round(kx * 2), 823, Math.round(kz * 2), rng.seedInt);
        if ((ivSeed % 3) === 0) {
          creepingWallIvies.push({
            stratum: 3,
            role: 'cliff_face_ivy',
            speciesId: V19_UNDERSTORY_COMPANION_SPECIES_IDS.CREEPING_WALL_IVY,
            x: Number(kx.toFixed(3)),
            y: Number((ks.elevationM ?? 0).toFixed(3)),
            z: Number(kz.toFixed(3)),
            wallNormalAzimuthRad: Number((((ivSeed & 255) / 255.0) * Math.PI * 2.0).toFixed(4)),
            scale: Number((0.88 + (((ivSeed >>> 8) & 31) / 31.0) * 0.32).toFixed(3)),
            seed: ivSeed,
          });
        }
      }
    }
  }

  // Stratum 3B: Weathered Ruin Outer-Wall Corner Creeping Ivy (`battle_scarred_ruin` / `ramshackle_shanty`)
  //             100% outside indoor floor, clinging 0.28m outside masonry corners!
  for (let i = 0; i < ruinStructures.length; i++) {
    const ruin = ruinStructures[i];
    if (!_isRuinStructureEligibleForOuterIvy(ruin)) continue;
    if (typeof ruin.minX !== 'number' || typeof ruin.maxX !== 'number') continue;

    ruinOuterWallHalos.push({
      id: String(ruin.id || `ruin_${i}`),
      minX: ruin.minX,
      minZ: ruin.minZ,
      maxX: ruin.maxX,
      maxZ: ruin.maxZ,
      outerHaloWidthM: 1.45,
    });

    const corners = [
      { x: ruin.minX - 0.32, z: ruin.minZ - 0.32, az: Math.PI * 1.25 },
      { x: ruin.maxX + 0.32, z: ruin.minZ - 0.32, az: Math.PI * 1.75 },
      { x: ruin.maxX + 0.32, z: ruin.maxZ + 0.32, az: Math.PI * 0.25 },
      { x: ruin.minX - 0.32, z: ruin.maxZ + 0.32, az: Math.PI * 0.75 },
    ];
    for (let c = 0; c < corners.length; c++) {
      const cn = corners[c];
      if (isSiteBlockedForWoodyPlant(cn.x, cn.z, 0.12, true)) continue;
      const cs = sampleSite(cn.x, cn.z);
      const ivSeed = hashBotanicalCoords(Math.round(cn.x * 4), 947 + c, Math.round(cn.z * 4), rng.seedInt);
      creepingWallIvies.push({
        stratum: 3,
        role: 'ruin_outer_wall_ivy',
        ruinId: String(ruin.id || `ruin_${i}`),
        speciesId: V19_UNDERSTORY_COMPANION_SPECIES_IDS.CREEPING_WALL_IVY,
        x: Number(cn.x.toFixed(3)),
        y: Number((ruin.groundY ?? cs.elevationM ?? 0).toFixed(3)),
        z: Number(cn.z.toFixed(3)),
        wallNormalAzimuthRad: Number(cn.az.toFixed(4)),
        scale: Number((0.86 + ((ivSeed & 15) / 15.0) * 0.28).toFixed(3)),
        seed: ivSeed,
      });
    }
  }

  // Stratum 2D: Causal Natural Dye-Flower & Wild Blueberry Shrub Clusters (Moisture x Elevation x Forest-Edge)
  //   - Alluvial sunlit meadows -> Crimson Madder & Warm Sun-Marigold
  //   - River-valley forest edges / drip-line skirts -> Woad Yellow-Blossom & Woodland Wild Blueberry
  //   - Fault plateaus / highland benches -> Alpine Purple Lavender
  const naturalDyeAndBerryClusters = [];
  const dyeStep = Number(options.dyePatchCellSpanM) || 8.5;
  for (let dz = minZ + 2.2; dz <= maxZ - 2.2; dz += dyeStep) {
    for (let dx = minX + 2.2; dx <= maxX - 2.2; dx += dyeStep) {
      const dSeed = hashBotanicalCoords(Math.round(dx * 2), 1297, Math.round(dz * 2), rng.seedInt);
      const dRng = createSeededRng(dSeed, 0x8a4d);
      const cxPatch = dx + dRng.range(-1.8, 1.8);
      const czPatch = dz + dRng.range(-1.8, 1.8);
      if (isSiteBlockedForWoodyPlant(cxPatch, czPatch, 0.55, false)) continue;
      const ds = sampleSite(cxPatch, czPatch);
      if (!ds || ds.cliffiness > 0.48) continue;

      const patchWave =
        Math.sin(cxPatch * 0.072 + czPatch * 0.061) * 0.52 +
        Math.cos(cxPatch * 0.054 - czPatch * 0.079) * 0.48;
      if (patchWave < -0.16) continue;

      let nearCanopyEdge = false;
      let deepCanopyCore = false;
      for (let i = 0; i < canopyShadeZones.length; i++) {
        const cz0 = canopyShadeZones[i];
        const distC = Math.hypot(cxPatch - cz0.x, czPatch - cz0.z);
        if (distC < cz0.dripRadiusM * 0.58) {
          deepCanopyCore = true;
          break;
        }
        if (distC <= cz0.dripRadiusM * 1.48) {
          nearCanopyEdge = true;
        }
      }
      if (deepCanopyCore && ds.moisture < 0.46) continue;

      const mz = String(ds.macroZone || '').toLowerCase();
      const elev = Number(ds.elevation ?? 6.0);
      const moist = Number(ds.moisture ?? 0.52);

      let chosenDyeSpecies = null;
      let habitatBand = 'alluvial_meadow';
      if (mz === 'high_plateau' || mz === 'alpine_mountain' || (elev >= 7.6 && moist <= 0.62)) {
        chosenDyeSpecies = V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.ALPINE_PURPLE_LAVENDER_SHRUB;
        habitatBand = 'fault_plateau_and_alpine_bench';
      } else if (nearCanopyEdge || deepCanopyCore || mz === 'river_valley_forest') {
        chosenDyeSpecies =
          moist >= 0.54 || (dSeed & 1) === 0
            ? V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.WOODLAND_WILD_BLUEBERRY_SHRUB
            : V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.WOAD_YELLOW_BLOSSOM_SHRUB;
        habitatBand = 'river_valley_forest_edge';
      } else if (moist >= 0.48 && ((dSeed >>> 3) & 1) === 0) {
        chosenDyeSpecies = V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.CRIMSON_MADDER_DYE_SHRUB;
        habitatBand = 'moist_alluvial_meadow';
      } else if (moist >= 0.36) {
        chosenDyeSpecies =
          ((dSeed >>> 4) % 3) === 0
            ? V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.WOAD_YELLOW_BLOSSOM_SHRUB
            : V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS.WARM_MARIGOLD_MEADOW_CLUSTER;
        habitatBand = 'sunlit_alluvial_meadow';
      }
      if (!chosenDyeSpecies) continue;

      const arch = V19_NATURAL_DYE_AND_BERRY_SHRUB_ARCHETYPE_MAP[chosenDyeSpecies];
      const clumpCount = dRng.int(2, 3);
      for (let k = 0; k < clumpCount; k++) {
        const ang = (k / clumpCount) * Math.PI * 2.0 + dRng.range(-0.4, 0.4);
        const rad = k === 0 ? dRng.range(0.0, 0.45) : dRng.range(0.95, 2.05);
        const px = cxPatch + Math.cos(ang) * rad;
        const pz = czPatch + Math.sin(ang) * rad;
        if (isSiteBlockedForWoodyPlant(px, pz, 0.48, false) || hasTrunkCollision(px, pz, 0.92)) continue;
        const ps = sampleSite(px, pz);
        if (!ps || ps.cliffiness > 0.50) continue;
        const itemSeed = (dSeed ^ ((k + 3) * 0x517cc1)) >>> 0;
        naturalDyeAndBerryClusters.push({
          stratum: 2,
          role: 'natural_dye_or_berry_cluster',
          speciesId: chosenDyeSpecies,
          habitatBand,
          dyePasteCategory: arch?.dyePasteCategory || 'natural_botanical_dye',
          pollinatorAttraction: arch?.pollinatorAttraction ?? 0.85,
          x: Number(px.toFixed(3)),
          y: Number((ps.elevationM ?? 0).toFixed(3)),
          z: Number(pz.toFixed(3)),
          scale: Number(dRng.range(0.84, 1.16).toFixed(3)),
          seed: itemSeed,
        });
        placedTrunks.push({ x: px, z: pz, r: 0.48 });
      }
    }
  }

  return {
    motherTrees,
    matureTrees,
    offspringSaplings,
    companionShrubs,
    naturalDyeAndBerryClusters,
    deadwoodAndStumps,
    creepingWallIvies,
    canopyShadeZones,
    ruinOuterWallHalos,
    exclusionZones: exclusionRegistry.exclusionZones,
    stats: {
      motherCount: motherTrees.length,
      matureCount: matureTrees.length,
      saplingCount: offspringSaplings.length,
      shrubCount: companionShrubs.length,
      dyeAndBerryClusterCount: naturalDyeAndBerryClusters.length,
      deadwoodCount: deadwoodAndStumps.length,
      ivyCount: creepingWallIvies.length,
      exclusionZoneCount: exclusionRegistry.zoneCount,
      totalWoodyPlacements:
        motherTrees.length +
        matureTrees.length +
        offspringSaplings.length +
        companionShrubs.length +
        naturalDyeAndBerryClusters.length +
        deadwoodAndStumps.length +
        creepingWallIvies.length,
    },
  };
}

/**
 * Instantiates aplanned 4-Strata Botanical Grove Succession stand into a single THREE.Group
 * with pure micro-voxel meshes (0 smooth primitives) positioned in world space.
 */
export function buildFourStrataBotanicalGrove3D(planOrOptions = {}, buildOpts = {}) {
  const plan = Array.isArray(planOrOptions?.motherTrees)
    ? planOrOptions
    : planFourStrataBotanicalGroveSuccession(planOrOptions);
  const group = new THREE.Group();
  group.name = 'four_strata_botanical_grove_v19';

  const addEntryMesh = (entry, extraOpts = {}) => {
    const meshGrp = buildProceduralTreeMesh3D(entry.speciesId, entry.seed, {
      scale: entry.scale,
      successionRole: entry.role,
      yaw: entry.yaw,
      wallNormalAzimuthRad: entry.wallNormalAzimuthRad,
      position: { x: entry.x, y: entry.y, z: entry.z },
      useCache: buildOpts.useCache !== false,
      maxCachedVariantsPerSpecies: buildOpts.maxCachedVariantsPerSpecies ?? 6,
      ...extraOpts,
    });
    meshGrp.userData.stratum = entry.stratum;
    meshGrp.userData.successionRole = entry.role;
    if (entry.dyePasteCategory) meshGrp.userData.dyePasteCategory = entry.dyePasteCategory;
    group.add(meshGrp);
  };

  for (const m of plan.motherTrees) addEntryMesh(m);
  for (const m of plan.matureTrees) addEntryMesh(m);
  for (const s of plan.offspringSaplings) addEntryMesh(s);
  for (const sh of plan.companionShrubs) addEntryMesh(sh);
  if (Array.isArray(plan.naturalDyeAndBerryClusters)) {
    for (const db of plan.naturalDyeAndBerryClusters) addEntryMesh(db);
  }
  for (const dw of plan.deadwoodAndStumps) addEntryMesh(dw);
  for (const iv of plan.creepingWallIvies) addEntryMesh(iv);

  group.userData = {
    successionPlan: plan,
    stats: plan.stats,
  };
  return group;
}

export default {
  TREE_VOXEL_SIZE,
  V19_UNDERSTORY_COMPANION_SPECIES_IDS,
  V19_UNDERSTORY_COMPANION_SPECIES_LIST,
  V19_UNDERSTORY_COMPANION_ARCHETYPES,
  V19_UNDERSTORY_COMPANION_ARCHETYPE_MAP,
  V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_IDS,
  V19_NATURAL_DYE_AND_BERRY_SHRUB_SPECIES_LIST,
  V19_NATURAL_DYE_AND_BERRY_SHRUB_ARCHETYPES,
  V19_NATURAL_DYE_AND_BERRY_SHRUB_ARCHETYPE_MAP,
  V19_SPECIALIZED_CIVIC_BUILDING_EXCLUSION_TYPES,
  CrimsonMadderDyeShrubArchetype,
  WoadYellowBlossomShrubArchetype,
  WarmMarigoldMeadowClusterArchetype,
  AlpinePurpleLavenderShrubArchetype,
  WoodlandWildBlueberryShrubArchetype,
  registerBuildingAndCourtyardFoliageExclusionZones,
  WildHawthornBerryShrubArchetype,
  HazelnutUnderstoryShrubArchetype,
  BriarWildRoseThicketArchetype,
  WoodlandCamelliaShrubArchetype,
  MossyFallenLogArchetype,
  HollowTreeStumpArchetype,
  CreepingWallIvyArchetype,
  WindsweptKrummholzPineArchetype,
  planFourStrataBotanicalGroveSuccession,
  buildFourStrataBotanicalGrove3D,
  BOTANICAL_TREE_SPECIES_IDS,
  TreeSpeciesArchetypeBase,
  AncientGnarledOakTree,
  ToweringAlpineSpruceTree,
  SlenderSilverBirchTree,
  WeepingRiverWillowTree,
  WindsweptCliffPineTree,
  CrimsonAutumnMapleTree,
  BlossomSakuraJacarandaTree,
  CharredVolcanicDeadwoodTree,
  BlightedTwistedSwampTree,
  CoastalSaltCypressPalmTree,
  PlateauFlatAcaciaTree,
  OrchardFruitBearingTree,
  ColossalElvenWorldBoughTree,
  SubalpineLarchTree,
  CoastalUmbrellaStonePineTree,
  AlpineBristleconeGnarledTree,
  IsekaiSpiritSakuraTree,
  SubterraneanColossalAzureShroomTree,
  GoldenCountrySunAppleTree,
  LeylineManaCrystalWillowTree,
  BarometzLambPodVineTrellisTree,
  MistfenMandrakeRosettePatchTree,
  BioluminescentCaveFernAndMossTree,
  AlchemicalMoonlightHerbBushTree,
  FrostCrystalRimePineTree,
  VolcanicCinderObsidianThornTree,
  FANTASY_ISEKAI_BOTANICAL_SPECIES_IDS,
  FOREST_FLOOR_DEBRIS_VOXEL_SIZE,
  FOREST_FLOOR_DEBRIS_VARIANTS,
  BOTANICAL_TREE_ARCHETYPES,
  BOTANICAL_TREE_ARCHETYPE_MAP,
  resolveTreeSpeciesArchetype,
  sampleBotanicalTreeGenome,
  getMixedForestStandWeights,
  selectProceduralTreeSpeciesForSite,
  stampProceduralTreeIntoVoxelGrid,
  buildProceduralTreeVolume,
  buildProceduralTreeMesh3D,
  getProceduralTreeLodProfile,
  stampForestFloorNaturalLogAndStump,
  buildForestFloorNaturalDebrisVolume,
  buildForestFloorNaturalDebrisMesh3D,
  clearProceduralTreePrototypeCache,
};
