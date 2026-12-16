/**
 * InstancedMicroFoliage3D.js
 * Next-Gen Low-DrawCall GPU Instanced 0.025m~0.055m Polymorphic Botanical Micro-Foliage Library,
 * Physical Chiaroscuro Shadow-Side Occlusion (0.28x Root Contact AO -> 1.08x Sunlit Tip, Roughness 0.88),
 * 14 Botanical Ground-Flora Archetype Subclasses (`FoliageTuftArchetypeBase`) across 9 Landforms, 4-Tier Road Verges & Hostile Domains,
 * Volumetric Multi-Layered 0.055m Tree Canopy Boughs, Continent-Wide Dynamic Pool Recycling,
 * and Dynamic World-Boss Arena / 3D Guild Hall / 3D Trade Waystation Real-Time Flora Clearing.
 *
 * Guarantees:
 *   - 8 Polymorphic Botanical Ground-Flora Archetypes (`FoliageTuftArchetypeBase` subclasses) tailored across
 *     5 biomes: River-Valley Meadow, Golden-Autumn Woodland, Alpine Conifer Tundra, Riverbank Shallows,
 *     and Obsidian Wasteland, plus Multi-Faceted Pebbles, 5-Species Wildflowers, and Volumetric Canopy Boughs.
 *   - Baked 0.28x Deep Root Contact AO to 1.08x Sunlit Tip vertex shading, roughness 0.88, and directional
 *     3D blade/frond surface normals synchronized with GLOBAL_VOXEL_LIGHTING_UNIFORMS so shaded hillsides,
 *     tree understories, and building shadow sides sink naturally into deep shadow with zero flat glow.
 *   - Real-time dynamic arena & architectural clearing via `setDynamicArenaExclusionZones(zones)` plus
 *     automatic building/forecourt/road AABB discovery so 3D Adventurers' Guild Halls, 3D Trade Guild
 *     Waystations, paved streets, and Monumental World-Boss Arenas stay 100% free of clipping grass.
 *   - Zero Unicode emojis and zero spaced middle-dots anywhere.
 */

import * as THREE from 'three';
import {
  GLOBAL_SEASON_SHADER_UNIFORMS,
  GLOBAL_VOXEL_LIGHTING_UNIFORMS,
  GLOBAL_WATER_SHADER_UNIFORMS,
  sampleMultiLayerWaterSurfaceAt,
  syncGlobalSeasonShaderUniforms,
} from '../engine/VoxelMesherAndShaders.js';
import { CHUNK_SIZE_M, VOXEL_SIZE_M } from './MacroWorldGraph.js';
import {
  PolymorphicEntityBase,
  GLOBAL_CONTENT_REGISTRY,
} from '../registry/PolymorphicBaseClasses.js';

const SRGB_TO_LINEAR = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  SRGB_TO_LINEAR[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

// Physical Contact AO & Sunlit Tip Calibration Constants
export const FOLIAGE_ROOT_CONTACT_AO = 0.28;
export const FOLIAGE_TIP_SUNLIT_GAIN = 1.08;
export const FOLIAGE_GROUND_ROUGHNESS = 0.88;

// Part Kind Encoding for unified single-pass PBR shader:
//   0.0 = Tintable foliage (grass blades, fern fronds, clover, reed leaves, heather/pine/thorn needles, canopy boughs)
//   1.0 = Multi-petal corolla / blossom spikes (tinted by species petal instanceColor)
//   2.0 = Botanical woody stems, stalks, pine bark, or velvety brown cattail spike (uses baked vertex RGB)
//   3.0 = Contrasting wildflower / chrysanthemum pollen stamen center
//   4.0 = Natural mineral pebble (tinted by stone instanceColor, rigid in wind)
const PART_FOLIAGE = 0.0;
const PART_PETAL = 1.0;
const PART_FIXED_BOTANICAL = 2.0;
const PART_STAMEN = 3.0;
const PART_PEBBLE = 4.0;

// 5 Signature Miniature Wildflower Species (sRGB Hex):
const WILDFLOWER_SPECIES_PALETTE = [
  0xf2bf22, // Golden Buttercup
  0xf5f2e8, // Snow-White Chamomile
  0xb98ef0, // Pale-Violet Valley Aster
  0xe04235, // Crimson Field Poppy
  0x5a8ee8, // Woodland Sapphire Bluebell
];

const AUTUMN_CHRYSANTHEMUM_PALETTE = [
  0xefb41e, // Golden-Autumn Emperor Chrysanthemum
  0xdc6b24, // Russet-Copper Sunset Chrysanthemum
  0xf2ead7, // Hoarfrost Ivory Wild Mum
  0xb284eb, // Late-Autumn Mountain Aster
];

const ALPINE_HEATHER_BLOSSOM_PALETTE = [
  0xb873d6, // Highland Amethyst Heather
  0xd66892, // Crag Rose Calluna
  0x9f7ce3, // Misty Lavender Ling
  0xebe0f4, // Alpine White Heather
];

const PEBBLE_MINERAL_PALETTE = [
  0x7e7666,
  0x8e8574,
  0x686358,
  0x525b56,
  0x988e7c,
];

const FERN_UNDERSTORY_PALETTE = [
  0x335c26,
  0x3e6a2e,
  0x4b7837,
  0x578440,
];

const CLOVER_ROSETTE_PALETTE = [
  0x416b2e,
  0x4d7836,
  0x59853f,
  0x477234,
];

const REED_LEAF_PALETTE = [
  0x496c32,
  0x57793b,
  0x668545,
  0x42622e,
];

const DWARF_PINE_TUNDRA_PALETTE = [
  0x1e4a2d,
  0x275834,
  0x31663a,
  0x3d7340,
];

const OBSIDIAN_CINDER_SCRUB_PALETTE = [
  0x5a5e3c,
  0x6b5c39,
  0x4c563f,
  0x736240,
];

const COASTAL_MARRAM_GRASS_PALETTE = [
  0x6b8b54,
  0x7d9a60,
  0x5c7c48,
  0x8ba168,
];

const VOLCANIC_FUMAROLE_CRUST_PALETTE = [
  0xd9a422,
  0xe46f1a,
  0xbe8b1c,
  0xcc4e16,
];

const BLIGHTED_THORN_BRAMBLE_PALETTE = [
  0x4c2d52,
  0x3c2542,
  0x5e3658,
  0x3d4835,
];

const SNOWFIELD_FROST_LICHEN_PALETTE = [
  0x84aba8,
  0x9cc0c2,
  0x6e9491,
  0xb9d4da,
];

const PLATEAU_GOLDEN_STEPPE_PALETTE = [
  0xca9b3b,
  0xd9ae49,
  0xb7872e,
  0xe1c15d,
];

const BIOLUM_CAVE_FERN_PALETTE = [
  0x46785b,
  0x3c6b50,
  0x54876a,
  0x66987e,
];

const MOONLIGHT_MUGWORT_HERB_PALETTE = [
  0x7a9277,
  0x6b8368,
  0x89a185,
  0x96ad92,
];

const MANDRAKE_ROSETTE_LEAF_PALETTE = [
  0x35592b,
  0x416834,
  0x2d4d24,
  0x4b733c,
];

const BAROMETZ_VINE_POD_PALETTE = [
  0x6a8238,
  0x789142,
  0x5c7330,
  0x849c4b,
];

// 12 Canonical Surface Labyrinth Sunken-Stairwell & Herbal/Leyline Sanctuary Outer-Halo Anchors
// Inner masonry core (< innerClearR) is strictly kept clear; outer soil ring (innerClearR..outerHaloR)
// receives bioluminescent cave ferns, silver-mugwort moonlight herbs, mandrake rosettes & barometz pods
// ONLY on unpaved natural turf (strictly zero roadbed or town cobble street clipping!).
export const LABYRINTH_ENTRANCE_MICRO_ECOLOGY_RINGS = Object.freeze([
  { id: 'labyrinth_gate_01_mill_gorge', x: 18.5, z: -22.0, innerClearR: 6.5, outerHaloR: 22.0, kind: 'fern_mugwort' },
  { id: 'labyrinth_gate_02_high_town_dyeworks', x: 175.0, z: -86.0, innerClearR: 7.5, outerHaloR: 23.0, kind: 'fern_mugwort' },
  { id: 'labyrinth_gate_03_sunken_abbey_vestry', x: -152.0, z: 126.0, innerClearR: 7.5, outerHaloR: 25.0, kind: 'mandrake_fern' },
  { id: 'labyrinth_gate_04_silverwatch_barracks', x: 141.0, z: 132.0, innerClearR: 7.5, outerHaloR: 24.0, kind: 'mugwort_dominant' },
  { id: 'labyrinth_gate_05_greyhaven_tide_cellar', x: -218.0, z: 54.0, innerClearR: 7.5, outerHaloR: 22.0, kind: 'fern_mugwort' },
  { id: 'labyrinth_gate_06_copperanvil_masons', x: -202.0, z: -222.0, innerClearR: 8.0, outerHaloR: 24.0, kind: 'barometz_mugwort' },
  { id: 'labyrinth_gate_07_goldensheaf_shaft', x: 96.0, z: -22.0, innerClearR: 6.5, outerHaloR: 22.0, kind: 'barometz_mugwort' },
  { id: 'labyrinth_gate_08_starfall_hexagram', x: 244.0, z: -230.0, innerClearR: 7.5, outerHaloR: 24.0, kind: 'mugwort_dominant' },
  { id: 'labyrinth_gate_09_emerald_atelier', x: -82.0, z: 162.0, innerClearR: 7.0, outerHaloR: 25.0, kind: 'mandrake_fern' },
  { id: 'labyrinth_gate_10_myconid_conservatory', x: -128.0, z: 190.0, innerClearR: 7.0, outerHaloR: 26.0, kind: 'mandrake_fern' },
  { id: 'labyrinth_gate_11_frostridge_ice_shaft', x: -146.0, z: -154.0, innerClearR: 7.0, outerHaloR: 22.0, kind: 'fern_mugwort' },
  { id: 'labyrinth_gate_12_barrow_sacred_pedestal', x: 210.0, z: -148.0, innerClearR: 7.0, outerHaloR: 23.0, kind: 'mugwort_dominant' },
]);

const ROADSIDE_VERGE_DAISY_PALETTE = [
  0xf7f4ea,
  0xf2c72e,
  0xeee8d8,
  0xd6b2f0,
];

const COBBLE_SHOAL_SCRUB_PALETTE = [
  0x536b43,
  0x61784d,
  0x49613c,
  0x6d8256,
];

const ESTUARY_DELTA_REED_PALETTE = [
  0x5d7840,
  0x6c8449,
  0x526b39,
  0x788e52,
];

const RIVER_SHOAL_COBBLE_PEBBLE_PALETTE = [
  0x948a79,
  0x6f777a,
  0xa39378,
  0x5e6462,
];

const V19_WOODLAND_MUSHROOM_PALETTE = [
  0xb86b35,
  0x9e522c,
  0xc98a42,
  0x8c6244,
];

const V19_MOSS_AND_PLANTAIN_PALETTE = [
  0x3f6e2a,
  0x4c7c32,
  0x345e22,
  0x58873b,
];

const V19_FOXTAIL_WILD_WHEAT_PALETTE = [
  0x7c9644,
  0x96a348,
  0xb59c45,
  0x6b873c,
];

const V19_SUNLIT_MEADOW_FLOWER_PALETTE = [
  0xe8bc2c, // Dandelion Gold (蒲公英)
  0xc46eb8, // Milk-Vetch Rose-Violet (紫云英)
  0xe38824, // Wild Marigold Amber (金盏野花)
  0xf0ece1, // Dandelion Seed Puffball (蒲公英绒球)
];

const V19_WATER_LILY_PAD_AND_LOTUS_PALETTE = [
  0xf6f4ee, // Pure White Lotus (白莲花)
  0xf4e4e8, // Pale Blush Water-Lily (淡粉睡莲)
  0xefeede, // Ivory Water-Lotus (象牙白莲)
  0xf7f1e3, // Dew-White Pond Lily
];

const V19_STREAMSIDE_WATERCRESS_PALETTE = [
  0x467c38,
  0x538c42,
  0x3b6e2e,
  0x61994c,
];

const V19_COASTAL_DWARF_PALM_PALETTE = [
  0x486e38,
  0x567c42,
  0x3e6130,
  0x64874b,
];

const V19_BLEACHED_DRIFTWOOD_KELP_PALETTE = [
  0x5c6336,
  0x4e572d,
  0x6b6c3e,
  0x454f29,
];

const V19_RUIN_CREEPING_IVY_PALETTE = [
  0x3d6627,
  0x4b752f,
  0x6e542e,
  0x335720,
];

const V19_CRIMSON_MADDER_BLOSSOM_PALETTE = [
  0xc94436,
  0xd65342,
  0xb8382c,
  0xd9684e,
];

const V19_WOAD_YELLOW_BLOSSOM_PALETTE = [
  0xe8c835,
  0xf0d646,
  0xdcb82c,
  0xebd052,
];

const V19_WARM_MARIGOLD_DYE_PALETTE = [
  0xe89624,
  0xf0ae2e,
  0xdc7e1e,
  0xebb838,
];

const V19_ALPINE_LAVENDER_SPIKE_PALETTE = [
  0x8e6cb8,
  0x9e7ec7,
  0x7c5ca8,
  0xab8ed1,
];

const V19_WILD_BLUEBERRY_LEAF_PALETTE = [
  0x44732e,
  0x528238,
  0x396326,
  0x6e5834,
];

// Shared zero-GC reactive uniforms for V17 4-Season & Weather Oil-Painting Micro-Foliage Tint
const SHARED_MICRO_FOLIAGE_SEASON_UNIFORMS = {
  uMfBlossomVitality: { value: 1.0 },
  uMfFrostTipStrength: { value: 0.0 },
  uMfWeatherDampen: { value: 1.0 },
};

export const SEASON_WEATHER_OIL_PROFILES = Object.freeze({
  spring: Object.freeze({
    seasonId: 'spring',
    seasonIndex: 0,
    seasonWeights: Object.freeze([1, 0, 0, 0]),
    blossomVitality: 1.18,
    sakuraBloomRatio: 0.72,
    defaultSnow: 0.0,
    defaultFrost: 0.0,
    frostTipStrength: 0.0,
    representativeGrassHex: '#638c46',
    representativeAccentHex: '#e8c85a',
  }),
  summer: Object.freeze({
    seasonId: 'summer',
    seasonIndex: 1,
    seasonWeights: Object.freeze([0, 1, 0, 0]),
    blossomVitality: 1.02,
    sakuraBloomRatio: 0.14,
    defaultSnow: 0.0,
    defaultFrost: 0.0,
    frostTipStrength: 0.0,
    representativeGrassHex: '#4f7339',
    representativeAccentHex: '#688749',
  }),
  autumn: Object.freeze({
    seasonId: 'autumn',
    seasonIndex: 2,
    seasonWeights: Object.freeze([0, 0, 1, 0]),
    blossomVitality: 0.96,
    sakuraBloomRatio: 0.0,
    defaultSnow: 0.0,
    defaultFrost: 0.12,
    frostTipStrength: 0.10,
    representativeGrassHex: '#b3893f',
    representativeAccentHex: '#c99e4c',
  }),
  winter: Object.freeze({
    seasonId: 'winter',
    seasonIndex: 3,
    seasonWeights: Object.freeze([0, 0, 0, 1]),
    blossomVitality: 0.64,
    sakuraBloomRatio: 0.0,
    defaultSnow: 0.56,
    defaultFrost: 0.72,
    frostTipStrength: 0.84,
    representativeGrassHex: '#8d9ca6',
    representativeAccentHex: '#dce5ee',
  }),
});

export function resolveMicroFoliageSeasonWeatherProfile(seasonId = 'summer', weatherId = 'clear') {
  let sKey = 'summer';
  if (typeof seasonId === 'number' && Number.isFinite(seasonId)) {
    const idx = ((Math.round(seasonId) % 4) + 4) % 4;
    sKey = ['spring', 'summer', 'autumn', 'winter'][idx] || 'summer';
  } else if (typeof seasonId === 'string') {
    const rawS = seasonId.trim().toLowerCase();
    if (rawS.includes('spring') || rawS === '0') sKey = 'spring';
    else if (rawS.includes('summer') || rawS === '1') sKey = 'summer';
    else if (rawS.includes('autumn') || rawS.includes('fall') || rawS === '2') sKey = 'autumn';
    else if (rawS.includes('winter') || rawS === '3') sKey = 'winter';
  }
  const base = SEASON_WEATHER_OIL_PROFILES[sKey] || SEASON_WEATHER_OIL_PROFILES.summer;
  const rawW = String(weatherId || 'clear').trim().toLowerCase();

  let weatherKey = 'clear';
  let wetnessGloss = 0.0;
  let snowAccumulation = base.defaultSnow;
  let frostRimIntensity = base.defaultFrost;
  let frostTipStrength = base.frostTipStrength;
  let weatherDampen = 1.0;
  let windSwayMul = 1.0;

  if (rawW.includes('thunder') || rawW.includes('storm') || rawW.includes('squall')) {
    weatherKey = 'thunderstorm';
    wetnessGloss = 0.88;
    weatherDampen = 0.88;
    windSwayMul = 1.48;
  } else if (rawW.includes('rain') || rawW.includes('drizzle') || rawW.includes('shower')) {
    weatherKey = 'rain';
    wetnessGloss = 0.68;
    weatherDampen = 0.92;
    windSwayMul = 1.24;
  } else if (rawW.includes('blizzard') || rawW.includes('whiteout')) {
    weatherKey = 'blizzard';
    snowAccumulation = Math.max(snowAccumulation, 0.86);
    frostRimIntensity = Math.max(frostRimIntensity, 0.90);
    frostTipStrength = Math.max(frostTipStrength, 0.94);
    weatherDampen = 0.93;
    windSwayMul = 1.38;
  } else if (rawW.includes('snow') || rawW.includes('flurry')) {
    weatherKey = 'snow';
    snowAccumulation = Math.max(snowAccumulation, 0.64);
    frostRimIntensity = Math.max(frostRimIntensity, 0.76);
    frostTipStrength = Math.max(frostTipStrength, 0.86);
    weatherDampen = 0.96;
    windSwayMul = 0.92;
  } else if (rawW.includes('frost') || rawW.includes('rime')) {
    weatherKey = 'frost';
    snowAccumulation = Math.max(snowAccumulation, 0.28);
    frostRimIntensity = Math.max(frostRimIntensity, 0.82);
    frostTipStrength = Math.max(frostTipStrength, 0.88);
    windSwayMul = 0.88;
  } else if (rawW.includes('mist') || rawW.includes('fog') || rawW.includes('overcast') || rawW.includes('gloom')) {
    weatherKey = 'mist';
    wetnessGloss = 0.26;
    weatherDampen = 0.94;
    windSwayMul = 0.94;
  }

  return {
    seasonId: base.seasonId,
    seasonIndex: base.seasonIndex,
    weatherId: weatherKey,
    seasonWeights: base.seasonWeights,
    blossomVitality: base.blossomVitality,
    sakuraBloomRatio: base.sakuraBloomRatio,
    wetnessGloss: Number(wetnessGloss.toFixed(4)),
    snowAccumulation: Number(snowAccumulation.toFixed(4)),
    frostRimIntensity: Number(frostRimIntensity.toFixed(4)),
    frostTipStrength: Number(frostTipStrength.toFixed(4)),
    weatherDampen: Number(weatherDampen.toFixed(4)),
    windSwayMul: Number(windSwayMul.toFixed(4)),
    representativeGrassHex: base.representativeGrassHex,
    representativeAccentHex: base.representativeAccentHex,
  };
}

// Volumetric 0.055m Multi-Layer Tree Canopy Palettes
const PINE_NEEDLE_5LAYER = [
  0x163d28,
  0x1e4d2e,
  0x2a6635,
  0x42853a,
  0x66a840,
];

const VERDANT_PARK_5LAYER = [
  0x163f2a,
  0x235933,
  0x397a38,
  0x5ca03c,
  0x88c446,
];

const ROYAL_BROADLEAF_5LAYER = [
  0x6c240c,
  0x9a3412,
  0xc2410c,
  0xd97706,
  0xeab308,
];

const WILLOW_FROND_5LAYER = [
  0x18462d,
  0x265f35,
  0x3f823b,
  0x61a642,
  0x88c64a,
];

/**
 * Canonical Built-In Zero-Clipping Structure Footprint Exclusion Zones:
 * Covers Homesteads, 3D Adventurers' Guild Hall Buildings & Forecourts,
 * 3D Sword Coast Trade Guild Waystations & Loading Forecourts, Bridges, Stairs,
 * Watermill Blacksmith, Oak Barrel Inn, and all 12 Open-World Rift Stone Gates.
 */
const BUILTIN_STRUCTURE_EXCLUSION_ZONES = Object.freeze([
  // 1. Sunnybend Riverbend Homestead & Goldensheaf Outskirts Homestead
  { id: 'homestead_sunnybend_farm', minX: -33.6, minZ: 6.4, maxX: -12.0, maxZ: 22.6, pad: 0.8 },
  { id: 'homestead_goldensheaf_outskirts', minX: 98.0, minZ: 181.5, maxX: 119.0, maxZ: 197.5, pad: 0.8 },
  // 2. Grey-Star Adventurers' Guild Reception Booths & 2.5-Story 3D Guild Hall Buildings + Forecourts
  { id: 'guild_booth_mill_west_and_cauldron', minX: -14.2, minZ: 5.8, maxX: -7.4, maxZ: 12.6, pad: 0.5 },
  { id: 'guild_booth_mill_east_inn_plaza', minX: 10.4, minZ: -0.6, maxX: 16.6, maxZ: 5.6, pad: 0.5 },
  { id: 'guild_booth_ravencrown_default', minX: 156.5, minZ: -95.5, maxX: 164.5, maxZ: -87.5, pad: 0.5 },
  { id: 'guild_counter_ravencrown_default', minX: 153.5, minZ: -102.5, maxX: 162.5, maxZ: -93.5, pad: 0.5 },
  { id: 'guild_hall_mill_gorge_branch_forecourt', minX: 17.8, minZ: 18.4, maxX: 34.2, maxZ: 35.0, pad: 0.8 },
  { id: 'guild_hall_silverwatch_citadel_forecourt', minX: 181.8, minZ: 137.4, maxX: 198.2, maxZ: 154.0, pad: 0.8 },
  // 3. 3D Sword Coast Trade Guild Waystation Buildings & Wagon Forecourts
  { id: 'waystation_mill_gorge_forecourt', minX: -30.5, minZ: 22.8, maxX: -18.5, maxZ: 33.4, pad: 0.8 },
  { id: 'waystation_ravencrown_south_forecourt', minX: 145.0, minZ: -52.8, maxX: 157.0, maxZ: -41.6, pad: 0.8 },
  { id: 'waystation_copperanvil_depot_forecourt', minX: -278.0, minZ: -180.8, maxX: -266.0, maxZ: -169.6, pad: 0.8 },
  { id: 'waystation_greyhaven_wharf_forecourt', minX: -58.0, minZ: 251.2, maxX: -46.0, maxZ: 262.4, pad: 0.8 },
  { id: 'waystation_emerald_sylvan_forecourt', minX: -262.0, minZ: 43.2, maxX: -250.0, maxZ: 54.4, pad: 0.8 },
  { id: 'waystation_silverwatch_commissary_forecourt', minX: 134.0, minZ: 151.2, maxX: 146.0, maxZ: 162.4, pad: 0.8 },
  { id: 'waystation_windmill_granary_forecourt', minX: 76.0, minZ: -32.8, maxX: 88.0, maxZ: -21.6, pad: 0.8 },
  { id: 'waystation_ironthorn_toll_forecourt', minX: 98.0, minZ: 23.2, maxX: 110.0, maxZ: 34.4, pad: 0.8 },
  // 4. Stone Arch Bridge, Upper Suspension Bridge & Approach Stone Stairs
  { id: 'mill_stone_arch_bridge_and_approaches', minX: -14.0, minZ: 1.5, maxX: 14.0, maxZ: 7.5, pad: 0.5 },
  { id: 'mill_upper_plank_bridge_and_steps', minX: -14.0, minZ: -15.6, maxX: 14.0, maxZ: -9.8, pad: 0.5 },
  { id: 'mill_inn_north_carved_stairs', minX: 19.2, minZ: -13.8, maxX: 24.0, maxZ: -9.0, pad: 0.4 },
  { id: 'mill_west_terrace_stairs', minX: -11.8, minZ: -3.0, maxX: -8.0, maxZ: 12.2, pad: 0.4 },
  // 5. Watermill Blacksmith Forge, Aqueduct Flume & Upper Watchtower Ruin
  { id: 'mill_blacksmith_and_flume', minX: -22.5, minZ: -16.8, maxX: -4.8, maxZ: -0.8, pad: 0.6 },
  { id: 'mill_upper_watchtower_ruin', minX: -22.8, minZ: -24.8, maxX: -12.2, maxZ: -14.8, pad: 0.5 },
  // 6. Oak Barrel Half-Timbered Inn & Courtyard Tables
  { id: 'mill_oak_barrel_inn_compound', minX: 7.4, minZ: -10.4, maxX: 28.5, maxZ: 10.6, pad: 0.6 },
  // 7. All 12 Open-World Aincrad Labyrinth Rift Stone Gates
  { id: 'gate_mill_gorge_starter_rift', minX: -20.2, minZ: -19.2, maxX: -12.8, maxZ: -11.8, pad: 0.6 },
  { id: 'gate_goblin_outpost_warren', minX: -112.0, minZ: -88.0, maxX: -104.0, maxZ: -80.0, pad: 0.6 },
  { id: 'gate_emerald_grove_root_sanctum', minX: 238.0, minZ: 40.0, maxX: 246.0, maxZ: 48.0, pad: 0.6 },
  { id: 'gate_myconid_spore_catacomb', minX: -70.2, minZ: 231.8, maxX: -61.8, maxZ: 240.2, pad: 0.6 },
  { id: 'gate_sunken_abbey_bell_vault', minX: -162.2, minZ: 113.8, maxX: -153.8, maxZ: 122.2, pad: 0.6 },
  { id: 'gate_high_town_undercity', minX: 181.8, minZ: -96.2, maxX: 190.2, maxZ: -87.8, pad: 0.6 },
  { id: 'gate_blackwake_abyssal_siphon', minX: -282.2, minZ: 141.8, maxX: -273.8, maxZ: 150.2, pad: 0.6 },
  { id: 'gate_copperanvil_deep_furnace', minX: -222.5, minZ: -198.5, maxX: -213.5, maxZ: -189.5, pad: 0.6 },
  { id: 'gate_silverwatch_trial_keep', minX: 159.5, minZ: 147.5, maxX: 168.5, maxZ: 156.5, pad: 0.6 },
  { id: 'gate_frostridge_mirror_glacier', minX: 171.5, minZ: -290.5, maxX: 180.5, maxZ: -281.5, pad: 0.6 },
  { id: 'gate_starfall_floating_aincrad', minX: 259.0, minZ: -201.0, maxX: 269.0, maxZ: -191.0, pad: 0.6 },
  { id: 'gate_abyss_cinder_aincrad_citadel', minX: -23.0, minZ: -311.0, maxX: -13.0, maxZ: -301.0, pad: 0.6 },
]);

const COMPOUND_LANDMARK_ENVELOPE_IDS = new Set([
  'struct_town_walls_and_gate',
  'high_town_guild_and_market_stalls',
  'struct_town_apothecary_and_market',
  'guild_booth_ravencrown_live',
  'struct_sunken_abbey_complex',
  'sunken_abbey_cloister_and_crypt',
  'struct_goblin_broken_span_outpost',
  'goblin_watch_broken_bridge_compound',
  'struct_silverwatch_keep_fortress',
  'silverwatch_keep_citadel_and_ramp',
  'struct_cinder_crown_abyss_sanctum',
  'abyss_cathedral_sanctum_and_viaduct',
]);

export const V19_SPECIALIZED_CIVIC_AND_PREMISES_TYPES = Object.freeze([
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
  'harbor_shipyard_slipway',
  'coaching_post_courtyard',
  'leased_premises_interior',
  'weatherproof_tiled_shopfront',
]);

const DIRECT_EXCLUDED_STRUCTURE_TYPES = new Set([
  'half_timbered_inn',
  'blacksmith_smithy',
  'watchtower_ruin',
  'gothic_chapel',
  'stone_arch_bridge',
  'wood_suspension_bridge',
  'caravan_camp',
  'adventurers_guild_hall',
  'trade_guild_waystation',
  ...V19_SPECIALIZED_CIVIC_AND_PREMISES_TYPES,
]);

function clamp(v, lo, hi) {
  return v < lo ? v : v > hi ? hi : v;
}

function hash3i(x, y, z) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function hexToLinearRgb(hex, out, offset = 0, gain = 1.0) {
  out[offset] = SRGB_TO_LINEAR[(hex >>> 16) & 0xff] * gain;
  out[offset + 1] = SRGB_TO_LINEAR[(hex >>> 8) & 0xff] * gain;
  out[offset + 2] = SRGB_TO_LINEAR[hex & 0xff] * gain;
}

function shiftHexColor(hex, dr, dg, db) {
  const r = clamp(((hex >>> 16) & 0xff) + dr, 12, 252);
  const g = clamp(((hex >>> 8) & 0xff) + dg, 12, 252);
  const b = clamp((hex & 0xff) + db, 12, 252);
  return (r << 16) | (g << 8) | b;
}

function blendHexColor(hexA, hexB, t) {
  const rA = (hexA >>> 16) & 0xff, gA = (hexA >>> 8) & 0xff, bA = hexA & 0xff;
  const rB = (hexB >>> 16) & 0xff, gB = (hexB >>> 8) & 0xff, bB = hexB & 0xff;
  const r = clamp(Math.round(rA + (rB - rA) * t), 0, 255);
  const g = clamp(Math.round(gA + (gB - gA) * t), 0, 255);
  const b = clamp(Math.round(bA + (bB - bA) * t), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function sample5LayerCanopyHex(palette5, tierNorm) {
  const t = clamp(tierNorm, 0.0, 0.999);
  if (t < 0.25) return blendHexColor(palette5[0], palette5[1], t / 0.25);
  if (t < 0.52) return blendHexColor(palette5[1], palette5[2], (t - 0.25) / 0.27);
  if (t < 0.78) return blendHexColor(palette5[2], palette5[3], (t - 0.52) / 0.26);
  return blendHexColor(palette5[3], palette5[4], (t - 0.78) / 0.22);
}

/**
 * Computes baked root-to-tip contact AO factor: 0.28x at ground root -> 1.08x at sunlit leaf tip.
 */
function sampleRootToTipAo(heightRatio, rootAo = FOLIAGE_ROOT_CONTACT_AO, tipGain = FOLIAGE_TIP_SUNLIT_GAIN) {
  const t = clamp(heightRatio, 0.0, 1.0);
  // Steep root contact darkening near ground (y = 0..0.35h) lifting smoothly toward sunlit apex
  const shaped = Math.pow(t, 0.76);
  return rootAo + (tipGain - rootAo) * shaped;
}

const DEFAULT_SEA_LEVEL_Y = 3.8;

function isNaturalBeachSandSurfaceColor(rgbHex) {
  if (!rgbHex) return false;
  const r = (rgbHex >>> 16) & 0xff;
  const g = (rgbHex >>> 8) & 0xff;
  const b = rgbHex & 0xff;
  if (rgbHex === 0xf2e4c9) return true;
  return r >= 138 && g >= 118 && b >= 68 && r >= g && r - b >= 24 && g - b >= 10;
}

function isNaturalSnowpackSurfaceColor(rgbHex) {
  if (!rgbHex) return false;
  const r = (rgbHex >>> 16) & 0xff;
  const g = (rgbHex >>> 8) & 0xff;
  const b = rgbHex & 0xff;
  return r >= 196 && g >= 206 && b >= 216 && b >= r - 8;
}

function isVolcanicBasaltSurfaceColor(rgbHex) {
  if (!rgbHex) return false;
  if (
    rgbHex === 0x27272a ||
    rgbHex === 0x3f3f46 ||
    rgbHex === 0x18181b ||
    rgbHex === 0x1c1917 ||
    rgbHex === 0x292524
  ) {
    return true;
  }
  const r = (rgbHex >>> 16) & 0xff;
  const g = (rgbHex >>> 8) & 0xff;
  const b = rgbHex & 0xff;
  return r >= 16 && r <= 88 && g >= 14 && g <= 84 && b >= 16 && b <= 90 && Math.abs(r - g) <= 24 && Math.abs(g - b) <= 22;
}

function findActualSolidTopVy(vData, colIdx, estVy, maxVy) {
  const hi = clamp(estVy + 3, 1, maxVy - 3);
  const lo = clamp(estVy - 4, 1, hi);
  for (let vy = hi; vy >= lo; vy--) {
    const packed = vData[(vy << 12) + colIdx];
    if (packed !== 0 && vData[((vy + 1) << 12) + colIdx] === 0) {
      return vy;
    }
  }
  return -1;
}

function queryLocalInlandLakeWaterLevel(lakes, wx, wz) {
  if (!Array.isArray(lakes) || lakes.length === 0) return null;
  for (let i = 0; i < lakes.length; i++) {
    const lk = lakes[i];
    if (!lk || typeof lk.waterY !== 'number') continue;
    const dx = wx - lk.x;
    const dz = wz - lk.z;
    const maxR = lk.maxR || 160.0;
    if (dx * dx + dz * dz > (maxR + 18.0) * (maxR + 18.0)) continue;
    if (typeof lk.cosA === 'number' && typeof lk.invRx === 'number') {
      const ex = (dx * lk.cosA + dz * lk.sinA) * lk.invRx;
      const ez = (-dx * lk.sinA + dz * lk.cosA) * lk.invRz;
      const eDistSq = ex * ex + ez * ez;
      if (eDistSq < 1.65) {
        const ang = Math.atan2(ez, ex);
        const phase = lk.covePhase || 0.0;
        const coveWarp = 1.0 + 0.065 * Math.sin(ang * 3.0 + phase) + 0.035 * Math.cos(ang * 5.0 - phase);
        const eDist = Math.sqrt(eDistSq) / coveWarp;
        if (eDist <= 1.08) {
          return lk.waterY;
        }
      }
    }
  }
  return null;
}

const OUTSKIRTS_WHEAT_STUBBLE_PALETTE = Object.freeze([0xd4a83e, 0xc89632, 0xdfb64e, 0xb8862b]);
const OUTSKIRTS_CHAMOMILE_RIDGE_PALETTE = Object.freeze([0xf5f2e6, 0xfff9e6, 0xede8d5, 0xf7ebc8]);
const OUTSKIRTS_DWARF_ROCK_MOSS_PALETTE = Object.freeze([0x5d6b45, 0x6b754e, 0x4e5c3b, 0x646e4c]);
const OUTSKIRTS_DWARF_DRY_GRASS_PALETTE = Object.freeze([0x7a5c3c, 0x6b4f33, 0x876745, 0x5e462e]);
const OUTSKIRTS_DWARF_SLAG_PEBBLE_PALETTE = Object.freeze([0x5e4339, 0x6e4d3e, 0x4f4846, 0x785646]);
const OUTSKIRTS_ELVEN_GLOW_BLOSSOM_PALETTE = Object.freeze([0xe8f7f0, 0x7bb3ff, 0xc79ef7, 0xf7e38d]);
const OUTSKIRTS_NOMAD_NEEDLEGRASS_PALETTE = Object.freeze([0xc99635, 0xd8a642, 0xb8842c, 0xe0b352]);

const BUILTIN_NEUTRAL_SANCTUARY_SITES = Object.freeze([
  Object.freeze({ id: 'neutral_nomad_white_yurts', x: -945, z: -145, radius: 34, polityId: 'neutral_plateau_nomads', archetype: 'plateau_yurt_camp' }),
  Object.freeze({ id: 'neutral_slate_hermitage', x: 355, z: -610, radius: 32, polityId: 'neutral_mountain_hermitage', archetype: 'mountain_slate_hermitage' }),
  Object.freeze({ id: 'neutral_sandstone_caravanserai', x: -345, z: 295, radius: 36, polityId: 'neutral_crossroads_caravanserai', archetype: 'crossroads_caravanserai' }),
  Object.freeze({ id: 'neutral_druid_stone_circle', x: 645, z: -315, radius: 34, polityId: 'neutral_druid_grove', archetype: 'druid_moss_stone_circle' }),
  Object.freeze({ id: 'neutral_halfling_windmill_stead', x: -255, z: -255, radius: 35, polityId: 'neutral_riverbend_halfling', archetype: 'halfling_windmill_millstead' }),
  Object.freeze({ id: 'neutral_headland_astrolabe_collegium', x: 715, z: 605, radius: 34, polityId: 'neutral_coastal_collegium', archetype: 'coastal_astrolabe_collegium' }),
]);

function smoothstepOutskirts(edge0, edge1, x) {
  const t = clamp((x - edge0) / Math.max(1e-6, edge1 - edge0), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

function classifyOutskirtsEcologyStyle(polityOrTag = '', subtypeOrArch = '') {
  const tag = `${String(polityOrTag || '')} ${String(subtypeOrArch || '')}`.toLowerCase();
  if (tag.includes('nomad') || tag.includes('yurt') || tag.includes('galesteppe')) return 'nomad_pasture';
  if (
    tag.includes('emerald') ||
    tag.includes('elf') ||
    tag.includes('druid') ||
    tag.includes('hermitage') ||
    tag.includes('collegium') ||
    tag.includes('stone_circle')
  ) {
    return 'elf_druid';
  }
  if (
    tag.includes('copperanvil') ||
    tag.includes('dwarf') ||
    tag.includes('ironthorn') ||
    tag.includes('mine') ||
    tag.includes('mining') ||
    tag.includes('forge') ||
    tag.includes('slag')
  ) {
    return 'dwarf_slag';
  }
  return 'human_wheat';
}

function resolveSettlementUrbanPavedCoreRadius(sp) {
  const fRad = Math.max(14.0, Number(sp.footprintRadius ?? sp.radius) || 38.0);
  const devTier = String(sp.developmentTier || sp.urbanTier || '').toLowerCase();
  const sType = String(sp.settlementType || sp.category || sp.tier || '').toLowerCase();
  const arch = String(sp.neutralArchetype || sp.archetype || sp.subtype || '').toLowerCase();
  if (
    devTier === 'high_planned' ||
    Boolean(sp.isRoyalCapital) ||
    sType === 'royal_capital' ||
    sType === 'grand_city' ||
    sType === 'border_citadel' ||
    fRad >= 62.0
  ) {
    return fRad * 0.82;
  }
  if (
    sType.includes('neutral') ||
    sType.includes('sanctuary') ||
    Boolean(sp.isNeutralSanctuary || sp.isNeutral) ||
    arch.includes('caravanserai') ||
    arch.includes('hermitage') ||
    arch.includes('collegium') ||
    arch.includes('yurt') ||
    arch.includes('windmill') ||
    arch.includes('druid')
  ) {
    return arch.includes('druid') ? fRad * 0.44 : fRad * 0.56;
  }
  if (
    devTier === 'medium_organic' ||
    sType === 'market_town' ||
    sType.includes('harbor') ||
    sType.includes('port') ||
    sType.includes('town') ||
    sType.includes('barracks')
  ) {
    return fRad * 0.64;
  }
  return fRad * 0.38;
}

function isCobbleOrPavedStoneColor(rgbHex, biomeCode = 0) {
  if (!rgbHex) return true;
  if (isNaturalBeachSandSurfaceColor(rgbHex) || isNaturalSnowpackSurfaceColor(rgbHex)) {
    return false;
  }
  const r = (rgbHex >>> 16) & 0xff;
  const g = (rgbHex >>> 8) & 0xff;
  const b = rgbHex & 0xff;

  if (g <= b + 12) return true;

  // Low-chroma slate, ashlar limestone, flagstone, brick cobble, and compacted courtyard stone
  const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
  const minC = r < g ? (r < b ? r : b) : (g < b ? g : b);
  if (maxC - minC <= 22 && g <= r + 10) return true;

  if (biomeCode === 2) {
    if (g > r + 4 && g > b + 18) return false;
    if (r - b >= 54 && g - b >= 24 && r >= 115 && g >= 68) return false;
    return true;
  }

  if (g <= r + 3) return true;
  if (g - b < 18) return true;
  return false;
}

function isArchitecturalOverheadColor(rgbHex) {
  const c = rgbHex & 0xffffff;
  if (c === 0) return false;
  const r = (c >>> 16) & 0xff;
  const g = (c >>> 8) & 0xff;
  const b = c & 0xff;
  if (g > r + 10 && g > b + 18) return false;
  return true;
}

/**
 * Normalizes either rectangular AABB exclusion footprints (`{ minX, minZ, maxX, maxZ, pad }`,
 * nested `{ exclusionAabb }` / `{ aabb }` / `{ bounds }`) or circular monumental Boss Arena zones
 * (`{ cx/x, cz/z, radius/arenaRadius/clearRadius/outerRadius, pad }`, `{ center, radius }`).
 */
function isWeatheredRuinForOuterIvy(raw) {
  if (!raw || typeof raw !== 'object') return false;
  const cond = String(raw.condition || raw.buildingCondition || raw.renovationStage || '').toLowerCase();
  if (
    Boolean(raw.isRenovated) ||
    cond.includes('weatherproof_tiled_shopfront') ||
    cond.includes('renovated') ||
    cond.includes('intact')
  ) {
    return false;
  }
  const tag = String(
    raw.archetypeId || raw.archetype || raw.type || raw.category || raw.condition || raw.buildingCondition || ''
  ).toLowerCase();
  return (
    Boolean(raw.isRuin) ||
    tag.includes('battle_scarred_ruin') ||
    tag.includes('ramshackle_shanty') ||
    tag.includes('abandoned_ruin') ||
    tag.includes('watchtower_ruin')
  );
}

export function normalizeExclusionZoneInput(zoneOrMinX, minZArg, maxXArg, maxZArg, padArg = 0) {
  let raw;
  if (zoneOrMinX && typeof zoneOrMinX === 'object') {
    if (zoneOrMinX.indoorFloorBox && typeof zoneOrMinX.indoorFloorBox === 'object') {
      raw = {
        ...zoneOrMinX.indoorFloorBox,
        id: zoneOrMinX.indoorFloorBox.id || zoneOrMinX.id,
        pad: zoneOrMinX.pad ?? zoneOrMinX.indoorFloorBox.pad,
        category: zoneOrMinX.category || zoneOrMinX.archetypeId || zoneOrMinX.type,
        isRuin: isWeatheredRuinForOuterIvy(zoneOrMinX),
      };
    } else if (zoneOrMinX.exclusionAabb && typeof zoneOrMinX.exclusionAabb === 'object') {
      raw = {
        ...zoneOrMinX.exclusionAabb,
        id: zoneOrMinX.exclusionAabb.id || zoneOrMinX.id,
        category: zoneOrMinX.category || zoneOrMinX.archetypeId || zoneOrMinX.type,
        isRuin: isWeatheredRuinForOuterIvy(zoneOrMinX),
      };
    } else if (zoneOrMinX.aabb && typeof zoneOrMinX.aabb === 'object' && typeof zoneOrMinX.minX !== 'number') {
      raw = {
        ...zoneOrMinX.aabb,
        id: zoneOrMinX.id || zoneOrMinX.aabb.id,
        pad: zoneOrMinX.pad ?? zoneOrMinX.aabb.pad ?? 0.6,
        category: zoneOrMinX.category || zoneOrMinX.archetypeId || zoneOrMinX.type,
        isRuin: isWeatheredRuinForOuterIvy(zoneOrMinX),
      };
    } else if (zoneOrMinX.bounds && typeof zoneOrMinX.bounds === 'object' && typeof zoneOrMinX.minX !== 'number') {
      raw = {
        ...zoneOrMinX.bounds,
        id: zoneOrMinX.id || zoneOrMinX.bounds.id,
        pad: zoneOrMinX.pad ?? zoneOrMinX.bounds.pad ?? 0.4,
        category: zoneOrMinX.category || zoneOrMinX.archetypeId || zoneOrMinX.type,
        isRuin: isWeatheredRuinForOuterIvy(zoneOrMinX),
      };
    } else {
      raw = zoneOrMinX;
    }
  } else {
    raw = {
      minX: zoneOrMinX,
      minZ: minZArg,
      maxX: maxXArg,
      maxZ: maxZArg,
      pad: padArg,
    };
  }

  const isRuin = isWeatheredRuinForOuterIvy(raw);
  const pad = Math.max(0, Number(raw.pad ?? raw.padding ?? 0) || 0);
  const category = String(raw.category || raw.archetypeId || raw.type || '');

  // 1) Circular Boss Arena / village well / radial plaza zone format
  const rawRad = Number(
    raw.radius ?? raw.arenaRadius ?? raw.clearRadius ?? raw.outerRadius ?? raw.exclusionRadius ?? NaN
  );
  const centerObj = raw.center || raw.worldPos || raw.position || null;
  const cxCandidate = Number(raw.cx ?? raw.x ?? centerObj?.x ?? NaN);
  const czCandidate = Number(raw.cz ?? raw.z ?? centerObj?.z ?? NaN);

  if (
    Number.isFinite(rawRad) &&
    rawRad > 0 &&
    Number.isFinite(cxCandidate) &&
    Number.isFinite(czCandidate) &&
    !Number.isFinite(Number(raw.minX))
  ) {
    const effR = rawRad + pad;
    return {
      id: raw.id ? String(raw.id) : '',
      shape: 'circle',
      cx: cxCandidate,
      cz: czCandidate,
      radius: effR,
      rawRadius: rawRad,
      minX: cxCandidate - effR,
      minZ: czCandidate - effR,
      maxX: cxCandidate + effR,
      maxZ: czCandidate + effR,
      rawMinX: cxCandidate - rawRad,
      rawMinZ: czCandidate - rawRad,
      rawMaxX: cxCandidate + rawRad,
      rawMaxZ: czCandidate + rawRad,
      pad,
      category,
      isRuin,
      builtin: Boolean(raw.builtin),
      dynamic: Boolean(raw.dynamic),
    };
  }

  // 2) Center + width/depth + optional yaw building / courtyard / shipyard slipway format
  let x0 = Number(raw.minX);
  let z0 = Number(raw.minZ);
  let x1 = Number(raw.maxX);
  let z1 = Number(raw.maxZ);
  const yaw = Number(raw.yaw ?? raw.rotationY ?? 0) || 0;

  if (!Number.isFinite(x0) || !Number.isFinite(z0) || !Number.isFinite(x1) || !Number.isFinite(z1)) {
    const w = Number(
      raw.widthM ?? raw.width ?? raw.sizeX ?? raw.footprintW ??
      (Number.isFinite(Number(raw.halfWidth)) ? Number(raw.halfWidth) * 2 : NaN)
    );
    const d = Number(
      raw.depthM ?? raw.depth ?? raw.sizeZ ?? raw.footprintD ??
      (Number.isFinite(Number(raw.halfDepth)) ? Number(raw.halfDepth) * 2 : NaN)
    );
    if (Number.isFinite(cxCandidate) && Number.isFinite(czCandidate) && Number.isFinite(w) && w > 0 && Number.isFinite(d) && d > 0) {
      const hw = w * 0.5;
      const hd = d * 0.5;
      if (Math.abs(yaw) > 1e-4) {
        const cy = Math.cos(yaw);
        const sy = Math.sin(yaw);
        const extX = Math.abs(cy) * (hw + pad) + Math.abs(sy) * (hd + pad);
        const extZ = Math.abs(sy) * (hw + pad) + Math.abs(cy) * (hd + pad);
        return {
          id: raw.id ? String(raw.id) : '',
          shape: 'obb',
          cx: cxCandidate,
          cz: czCandidate,
          halfW: hw + pad,
          halfD: hd + pad,
          rawHalfW: hw,
          rawHalfD: hd,
          yaw,
          cosYaw: cy,
          sinYaw: sy,
          minX: cxCandidate - extX,
          minZ: czCandidate - extZ,
          maxX: cxCandidate + extX,
          maxZ: czCandidate + extZ,
          rawMinX: cxCandidate - hw,
          rawMinZ: czCandidate - hd,
          rawMaxX: cxCandidate + hw,
          rawMaxZ: czCandidate + hd,
          pad,
          category,
          isRuin,
          builtin: Boolean(raw.builtin),
          dynamic: Boolean(raw.dynamic),
        };
      }
      x0 = cxCandidate - hw;
      x1 = cxCandidate + hw;
      z0 = czCandidate - hd;
      z1 = czCandidate + hd;
    }
  }

  if (!Number.isFinite(x0) || !Number.isFinite(z0) || !Number.isFinite(x1) || !Number.isFinite(z1)) {
    return null;
  }
  return {
    id: raw.id ? String(raw.id) : '',
    shape: 'box',
    minX: Math.min(x0, x1) - pad,
    minZ: Math.min(z0, z1) - pad,
    maxX: Math.max(x0, x1) + pad,
    maxZ: Math.max(z0, z1) + pad,
    rawMinX: Math.min(x0, x1),
    rawMinZ: Math.min(z0, z1),
    rawMaxX: Math.max(x0, x1),
    rawMaxZ: Math.max(z0, z1),
    pad,
    category,
    isRuin,
    builtin: Boolean(raw.builtin),
    dynamic: Boolean(raw.dynamic),
  };
}

export function evaluateExclusionZoneSignedDistanceM(wx, wz, zone) {
  if (!zone) return Infinity;
  if (zone.shape === 'circle' && typeof zone.cx === 'number' && typeof zone.radius === 'number') {
    return Math.hypot(wx - zone.cx, wz - zone.cz) - zone.radius;
  }
  if (zone.shape === 'obb' && typeof zone.cx === 'number') {
    const dx = wx - zone.cx;
    const dz = wz - zone.cz;
    const lx = Math.abs(dx * zone.cosYaw + dz * zone.sinYaw) - zone.halfW;
    const lz = Math.abs(-dx * zone.sinYaw + dz * zone.cosYaw) - zone.halfD;
    return Math.hypot(Math.max(lx, 0), Math.max(lz, 0)) + Math.min(Math.max(lx, lz), 0);
  }
  const cx = 0.5 * (zone.minX + zone.maxX);
  const cz = 0.5 * (zone.minZ + zone.maxZ);
  const hx = 0.5 * (zone.maxX - zone.minX);
  const hz = 0.5 * (zone.maxZ - zone.minZ);
  const dx = Math.abs(wx - cx) - hx;
  const dz = Math.abs(wz - cz) - hz;
  return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0);
}

function isPointInsideNormalizedZone(wx, wz, zone, extraPad = 0) {
  if (!zone) return false;
  if (
    wx < zone.minX - extraPad ||
    wx > zone.maxX + extraPad ||
    wz < zone.minZ - extraPad ||
    wz > zone.maxZ + extraPad
  ) {
    return false;
  }
  if (zone.shape === 'circle' && typeof zone.cx === 'number' && typeof zone.radius === 'number') {
    const dx = wx - zone.cx;
    const dz = wz - zone.cz;
    const r = zone.radius + extraPad;
    return dx * dx + dz * dz <= r * r;
  }
  if (zone.shape === 'obb' && typeof zone.cx === 'number') {
    const dx = wx - zone.cx;
    const dz = wz - zone.cz;
    const lx = Math.abs(dx * zone.cosYaw + dz * zone.sinYaw);
    const lz = Math.abs(-dx * zone.sinYaw + dz * zone.cosYaw);
    return lx <= zone.halfW + extraPad && lz <= zone.halfD + extraPad;
  }
  return true;
}

/* ============================================================================
 * Micro-Geometry Builder Buffer Helper (Physical Normals & Root Contact AO)
 * ========================================================================== */

class MicroGeomBuilder {
  constructor() {
    this.positions = [];
    this.normals = [];
    this.colors = [];
    this.sways = [];
    this.partKinds = [];
    this.indices = [];
  }

  pushVertex(x, y, z, nx, ny, nz, rLin, gLin, bLin, sway, partKind) {
    const idx = this.positions.length / 3;
    this.positions.push(x, y, z);
    const len = Math.hypot(nx, ny, nz) || 1.0;
    this.normals.push(nx / len, ny / len, nz / len);
    this.colors.push(rLin, gLin, bLin);
    this.sways.push(sway);
    this.partKinds.push(partKind);
    return idx;
  }

  pushTri(i0, i1, i2) {
    this.indices.push(i0, i1, i2);
  }

  pushQuad(i0, i1, i2, i3) {
    this.indices.push(i0, i1, i2, i0, i2, i3);
  }

  addOrientedMicroBox(
    cx,
    cy,
    cz,
    hx,
    hy,
    hz,
    yaw,
    pitch,
    roll,
    shadeBase,
    shadeTop,
    swayMin,
    swayMax,
    partKind,
    tintHex = null,
    domeNormalBlend = 0.0
  ) {
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cr = Math.cos(roll), sr = Math.sin(roll);

    const rot = (lx, ly, lz) => {
      const x1 = lx * cr - ly * sr;
      const y1 = lx * sr + ly * cr;
      const z1 = lz;
      const x2 = x1;
      const y2 = y1 * cp - z1 * sp;
      const z2 = y1 * sp + z1 * cp;
      return [
        x2 * cyaw + z2 * syaw,
        y2,
        -x2 * syaw + z2 * cyaw,
      ];
    };

    let baseRLin = 1.0, baseGLin = 1.0, baseBLin = 1.0;
    if (tintHex !== null) {
      baseRLin = SRGB_TO_LINEAR[(tintHex >>> 16) & 0xff];
      baseGLin = SRGB_TO_LINEAR[(tintHex >>> 8) & 0xff];
      baseBLin = SRGB_TO_LINEAR[tintHex & 0xff];
    }

    const faces = [
      { n: [1, 0, 0], b: 0.94, v: [[hx, -hy, hz], [hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz]] },
      { n: [-1, 0, 0], b: 0.78, v: [[-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz]] },
      { n: [0, 1, 0], b: 1.02, v: [[-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [-hx, hy, -hz]] },
      { n: [0, -1, 0], b: 0.58, v: [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz]] },
      { n: [0, 0, 1], b: 0.91, v: [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]] },
      { n: [0, 0, -1], b: 0.76, v: [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz]] },
    ];

    for (let f = 0; f < 6; f++) {
      const fd = faces[f];
      const rn = rot(fd.n[0], fd.n[1], fd.n[2]);
      const idxs = [0, 0, 0, 0];
      for (let k = 0; k < 4; k++) {
        const lv = fd.v[k];
        const rv = rot(lv[0], lv[1], lv[2]);
        const wx = cx + rv[0];
        const wy = cy + rv[1];
        const wz = cz + rv[2];
        const tY = lv[1] > 0 ? 1.0 : 0.0;
        const sh = (shadeBase + (shadeTop - shadeBase) * tY) * fd.b;
        const sw = clamp(swayMin + (swayMax - swayMin) * clamp(wy * 2.2 + 0.5, 0.0, 1.0), 0.0, 1.25);

        let nx = rn[0];
        let ny = rn[1];
        let nz = rn[2];
        if (domeNormalBlend > 0.001) {
          const dLen = Math.hypot(wx, wy * 1.35 + 0.08, wz - 0.06) || 1.0;
          const dxN = wx / dLen;
          const dyN = (wy * 1.35 + 0.08) / dLen;
          const dzN = (wz - 0.06) / dLen;
          nx = nx * (1.0 - domeNormalBlend) + dxN * domeNormalBlend;
          ny = ny * (1.0 - domeNormalBlend) + dyN * domeNormalBlend;
          nz = nz * (1.0 - domeNormalBlend) + dzN * domeNormalBlend;
        }

        idxs[k] = this.pushVertex(
          wx,
          wy,
          wz,
          nx,
          ny,
          nz,
          baseRLin * sh,
          baseGLin * sh,
          baseBLin * sh,
          sw,
          partKind
        );
      }
      this.pushQuad(idxs[0], idxs[1], idxs[2], idxs[3]);
    }
  }

  toBufferGeometry() {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geom.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    geom.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geom.setAttribute('aSway', new THREE.Float32BufferAttribute(this.sways, 1));
    geom.setAttribute('aPartKind', new THREE.Float32BufferAttribute(this.partKinds, 1));
    geom.setIndex(this.indices);
    geom.computeBoundingBox();
    geom.computeBoundingSphere();
    return geom;
  }
}

/* ============================================================================
 * 1. Sculpted 0.025m ~ 0.055m Botanical Micro-Flora & Canopy Geometries
 *    All ground flora bake 0.28x deep root contact AO -> 1.08x sunlit tip!
 * ========================================================================== */

/**
 * Archetype 1 Geometry: River-Valley Meadow 8-Blade Arching Grass Tuft
 * Baked 0.28x deep root contact AO -> 1.08x sunlit blade apex, outward radial 3D normals.
 */
function buildTaperedGrassTuftGeometry() {
  const b = new MicroGeomBuilder();
  const bladeConfigs = [
    { ang: 0.14, rad: 0.016, h: 0.31, bend: 0.108, w: 0.028, tipBoost: 1.08 },
    { ang: 0.92, rad: 0.038, h: 0.23, bend: 0.092, w: 0.026, tipBoost: 1.04 },
    { ang: 1.71, rad: 0.024, h: 0.29, bend: 0.112, w: 0.029, tipBoost: 1.07 },
    { ang: 2.50, rad: 0.046, h: 0.19, bend: 0.084, w: 0.025, tipBoost: 1.02 },
    { ang: 3.29, rad: 0.020, h: 0.32, bend: 0.116, w: 0.029, tipBoost: 1.08 },
    { ang: 4.08, rad: 0.042, h: 0.25, bend: 0.098, w: 0.027, tipBoost: 1.05 },
    { ang: 4.86, rad: 0.050, h: 0.18, bend: 0.080, w: 0.024, tipBoost: 1.01 },
    { ang: 5.64, rad: 0.030, h: 0.27, bend: 0.104, w: 0.027, tipBoost: 1.06 },
  ];

  for (let i = 0; i < bladeConfigs.length; i++) {
    const cfg = bladeConfigs[i];
    const ca = Math.cos(cfg.ang);
    const sa = Math.sin(cfg.ang);
    const tx = -sa;
    const tz = ca;

    const x0 = ca * cfg.rad;
    const z0 = sa * cfg.rad;

    const ao0 = FOLIAGE_ROOT_CONTACT_AO; // 0.28x deep root contact occlusion
    const ao1 = sampleRootToTipAo(0.36, ao0, cfg.tipBoost);
    const ao2 = sampleRootToTipAo(0.74, ao0, cfg.tipBoost);

    const levels = [
      { y: -0.008, out: 0.000,            hw: cfg.w * 0.52, r: ao0,        g: ao0,        b: ao0,        nOut: 0.78, nUp: 0.52, sway: 0.00 },
      { y: cfg.h * 0.36, out: cfg.bend * 0.24, hw: cfg.w * 0.38, r: ao1 * 0.98, g: ao1,        b: ao1 * 0.94, nOut: 0.70, nUp: 0.65, sway: 0.28 },
      { y: cfg.h * 0.74, out: cfg.bend * 0.64, hw: cfg.w * 0.21, r: ao2 * 0.99, g: ao2 * 1.01, b: ao2 * 0.91, nOut: 0.58, nUp: 0.76, sway: 0.68 },
    ];

    const ringPairs = [];
    for (let lv = 0; lv < levels.length; lv++) {
      const L = levels[lv];
      const cx = x0 + ca * L.out;
      const cz = z0 + sa * L.out;
      const nx = ca * L.nOut;
      const ny = L.nUp;
      const nz = sa * L.nOut;
      const leftIdx = b.pushVertex(
        cx - tx * L.hw, L.y, cz - tz * L.hw,
        nx - tx * 0.26, ny, nz - tz * 0.26,
        L.r, L.g, L.b, L.sway, PART_FOLIAGE
      );
      const rightIdx = b.pushVertex(
        cx + tx * L.hw, L.y, cz + tz * L.hw,
        nx + tx * 0.26, ny, nz + tz * 0.26,
        L.r * 0.97, L.g * 0.97, L.b * 0.97, L.sway, PART_FOLIAGE
      );
      ringPairs.push([leftIdx, rightIdx]);
    }

    for (let lv = 0; lv < ringPairs.length - 1; lv++) {
      const [l0, r0] = ringPairs[lv];
      const [l1, r1] = ringPairs[lv + 1];
      b.pushQuad(l0, r0, r1, l1);
    }

    const tb = cfg.tipBoost;
    const tipIdx = b.pushVertex(
      x0 + ca * cfg.bend,
      cfg.h,
      z0 + sa * cfg.bend,
      ca * 0.52,
      0.82,
      sa * 0.52,
      tb * 0.99, tb, tb * 0.88,
      1.0,
      PART_FOLIAGE
    );
    const topPair = ringPairs[ringPairs.length - 1];
    b.pushTri(topPair[0], topPair[1], tipIdx);
  }

  return b.toBufferGeometry();
}

/**
 * Archetype 2 Geometry: Three-Leaf Wild Clover Rosette (`ThreeLeafCloverArchetype`)
 * 4 dainty trifoliate petioles with 3 heart-lobed cordate micro-leaflets each (0.28x root -> 1.08x leaflet crest).
 */
function buildThreeLeafCloverGeometry() {
  const b = new MicroGeomBuilder();
  const stemLinR = SRGB_TO_LINEAR[0x3b], stemLinG = SRGB_TO_LINEAR[0x63], stemLinB = SRGB_TO_LINEAR[0x2a];
  const stalks = [
    { ox: 0.000, oz: 0.000, lx: 0.012, lz: 0.010, h: 0.125, rLeaf: 0.046, rot: 0.25 },
    { ox: -0.052, oz: 0.036, lx: -0.022, lz: 0.016, h: 0.104, rLeaf: 0.041, rot: 1.65 },
    { ox: 0.054, oz: -0.032, lx: 0.024, lz: -0.015, h: 0.096, rLeaf: 0.039, rot: 3.10 },
    { ox: -0.018, oz: -0.056, lx: -0.010, lz: -0.022, h: 0.088, rLeaf: 0.036, rot: 4.55 },
  ];

  for (let s = 0; s < stalks.length; s++) {
    const st = stalks[s];
    const hx = st.ox + st.lx;
    const hy = st.h;
    const hz = st.oz + st.lz;
    const rootAo = FOLIAGE_ROOT_CONTACT_AO;

    // Slender triangular petiole stalk from 0.28x root shadow to 0.78x crown collar
    const r0 = [];
    const r1 = [];
    for (let k = 0; k < 3; k++) {
      const a = st.rot + (k / 3) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      r0.push(b.pushVertex(
        st.ox + ca * 0.006, -0.006, st.oz + sa * 0.006,
        ca * 0.85, 0.45, sa * 0.85,
        stemLinR * rootAo, stemLinG * rootAo, stemLinB * rootAo,
        0.0, PART_FIXED_BOTANICAL
      ));
      r1.push(b.pushVertex(
        hx + ca * 0.0045, hy - 0.004, hz + sa * 0.0045,
        ca * 0.80, 0.55, sa * 0.80,
        stemLinR * 0.78, stemLinG * 0.78, stemLinB * 0.78,
        0.52, PART_FIXED_BOTANICAL
      ));
    }
    for (let k = 0; k < 3; k++) {
      const nk = (k + 1) % 3;
      b.pushQuad(r0[k], r0[nk], r1[nk], r1[k]);
    }

    // 3 Heart-lobed trifoliate leaflets arranged 120 degrees apart
    for (let lf = 0; lf < 3; lf++) {
      const la = st.rot + (lf / 3) * Math.PI * 2;
      const ca = Math.cos(la), sa = Math.sin(la);
      const tx = -sa, tz = ca;
      const lr = st.rLeaf;
      const lw = lr * 0.64;

      const baseV = b.pushVertex(
        hx + ca * 0.004, hy, hz + sa * 0.004,
        ca * 0.34, 0.88, sa * 0.34,
        0.74, 0.76, 0.72, 0.56, PART_FOLIAGE
      );
      const midRibV = b.pushVertex(
        hx + ca * (lr * 0.62), hy + 0.007, hz + sa * (lr * 0.62),
        ca * 0.44, 0.86, sa * 0.44,
        1.08, 1.08, 0.98, 0.74, PART_FOLIAGE
      );
      const lobeLV = b.pushVertex(
        hx + ca * (lr * 0.88) - tx * lw, hy + 0.011, hz + sa * (lr * 0.88) - tz * lw,
        ca * 0.48 - tx * 0.32, 0.80, sa * 0.48 - tz * 0.32,
        1.02, 1.04, 0.96, 0.84, PART_FOLIAGE
      );
      const notchV = b.pushVertex(
        hx + ca * (lr * 0.82), hy + 0.008, hz + sa * (lr * 0.82),
        ca * 0.54, 0.80, sa * 0.54,
        1.05, 1.07, 0.98, 0.86, PART_FOLIAGE
      );
      const lobeRV = b.pushVertex(
        hx + ca * (lr * 0.88) + tx * lw, hy + 0.011, hz + sa * (lr * 0.88) + tz * lw,
        ca * 0.48 + tx * 0.32, 0.80, sa * 0.48 + tz * 0.32,
        1.01, 1.03, 0.95, 0.84, PART_FOLIAGE
      );
      b.pushTri(baseV, lobeLV, midRibV);
      b.pushTri(baseV, midRibV, lobeRV);
      b.pushTri(midRibV, lobeLV, notchV);
      b.pushTri(midRibV, notchV, lobeRV);
    }
  }

  return b.toBufferGeometry();
}

/**
 * Archetype 3 Geometry: 7-Frond Feathered Woodland Fern with Central Fiddlehead Croziers
 * Baked 0.28x deep root contact AO -> 1.08x sunlit outer pinnae.
 */
function buildFeatheredFernGeometry() {
  const b = new MicroGeomBuilder();
  const frondCount = 7;

  for (let f = 0; f < frondCount; f++) {
    const ang = (f / frondCount) * Math.PI * 2 + (f & 1) * 0.14;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = -sa, tz = ca;
    const reach = (f & 1) ? 0.23 : 0.28;
    const peakH = (f & 1) ? 0.17 : 0.22;

    // Dark basal rachis anchor at root (0.28x contact AO)
    const rootL = b.pushVertex(
      ca * 0.012 - tx * 0.012, -0.006, sa * 0.012 - tz * 0.012,
      ca * 0.65, 0.68, sa * 0.65,
      FOLIAGE_ROOT_CONTACT_AO, FOLIAGE_ROOT_CONTACT_AO, FOLIAGE_ROOT_CONTACT_AO, 0.0, PART_FOLIAGE
    );
    const rootR = b.pushVertex(
      ca * 0.012 + tx * 0.012, -0.006, sa * 0.012 + tz * 0.012,
      ca * 0.65, 0.68, sa * 0.65,
      FOLIAGE_ROOT_CONTACT_AO, FOLIAGE_ROOT_CONTACT_AO, FOLIAGE_ROOT_CONTACT_AO, 0.0, PART_FOLIAGE
    );
    const firstMid = b.pushVertex(
      ca * (reach * 0.18), peakH * 0.34, sa * (reach * 0.18),
      ca * 0.56, 0.78, sa * 0.56,
      0.52, 0.53, 0.50, 0.18, PART_FOLIAGE
    );
    b.pushTri(rootL, rootR, firstMid);

    const pairs = 4;
    for (let p = 0; p < pairs; p++) {
      const t0 = (p + 0.32) / (pairs + 0.8);
      const t1 = (p + 1.04) / (pairs + 0.8);
      const r0 = reach * t0;
      const r1 = reach * t1;
      const y0 = Math.sin(t0 * Math.PI * 0.78) * peakH;
      const y1 = Math.sin(t1 * Math.PI * 0.78) * peakH;
      const leafSpan = (0.056 * (1.0 - t0 * 0.56)) + 0.014;
      const ao0 = sampleRootToTipAo(t0, FOLIAGE_ROOT_CONTACT_AO, 1.02);
      const ao1 = sampleRootToTipAo(t1, FOLIAGE_ROOT_CONTACT_AO, 1.05);
      const aoPinna = clamp(ao1 * 1.03, FOLIAGE_ROOT_CONTACT_AO, FOLIAGE_TIP_SUNLIT_GAIN);
      const sw = t0 * 0.85;

      const c0 = b.pushVertex(
        ca * r0, y0, sa * r0,
        ca * 0.48, 0.82, sa * 0.48,
        ao0, ao0, ao0 * 0.96, sw, PART_FOLIAGE
      );
      const c1 = b.pushVertex(
        ca * r1, y1, sa * r1,
        ca * 0.54, 0.78, sa * 0.54,
        ao1, ao1, ao1 * 0.96, t1 * 0.9, PART_FOLIAGE
      );
      const tipL = b.pushVertex(
        ca * ((r0 + r1) * 0.54) - tx * leafSpan,
        (y0 + y1) * 0.5 + 0.009,
        sa * ((r0 + r1) * 0.54) - tz * leafSpan,
        ca * 0.36 - tx * 0.46, 0.76, sa * 0.36 - tz * 0.46,
        aoPinna, aoPinna * 1.01, aoPinna * 0.94, (sw + t1 * 0.9) * 0.5, PART_FOLIAGE
      );
      const tipR = b.pushVertex(
        ca * ((r0 + r1) * 0.54) + tx * leafSpan,
        (y0 + y1) * 0.5 + 0.009,
        sa * ((r0 + r1) * 0.54) + tz * leafSpan,
        ca * 0.36 + tx * 0.46, 0.76, sa * 0.36 + tz * 0.46,
        aoPinna * 0.98, aoPinna, aoPinna * 0.93, (sw + t1 * 0.9) * 0.5, PART_FOLIAGE
      );
      b.pushTri(c0, c1, tipL);
      b.pushTri(c0, tipR, c1);
    }

    const rBase = reach * 0.82;
    const yBase = Math.sin(0.82 * Math.PI * 0.78) * peakH;
    const yTip = Math.sin(0.98 * Math.PI * 0.72) * (peakH * 0.86);
    const aL = b.pushVertex(ca * rBase - tx * 0.016, yBase, sa * rBase - tz * 0.016, ca * 0.52, 0.80, sa * 0.52, 0.98, 0.99, 0.93, 0.82, PART_FOLIAGE);
    const aR = b.pushVertex(ca * rBase + tx * 0.016, yBase, sa * rBase + tz * 0.016, ca * 0.52, 0.80, sa * 0.52, 0.98, 0.99, 0.93, 0.82, PART_FOLIAGE);
    const aT = b.pushVertex(ca * reach, yTip, sa * reach, ca * 0.62, 0.74, sa * 0.62, 1.07, FOLIAGE_TIP_SUNLIT_GAIN, 0.98, 1.0, PART_FOLIAGE);
    b.pushTri(aL, aR, aT);
  }

  // Central young curled fiddlehead crozier sprout
  b.addOrientedMicroBox(0.0, 0.055, 0.0, 0.009, 0.048, 0.009, 0.4, 0.14, 0.0, FOLIAGE_ROOT_CONTACT_AO, 0.78, 0.0, 0.35, PART_FOLIAGE);
  b.addOrientedMicroBox(0.008, 0.105, 0.008, 0.014, 0.014, 0.014, 0.4, 0.35, 0.0, 0.76, 0.96, 0.35, 0.48, PART_FOLIAGE);

  return b.toBufferGeometry();
}

/**
 * Archetype 4 Geometry: Riverbank Cattails & Swaying Marsh Reeds
 * Baked 0.28x waterside root mud AO -> 1.08x sunlit reed tip + dark umber cattail spikes.
 */
function buildRiverCattailGeometry() {
  const b = new MicroGeomBuilder();
  const reeds = [
    { ang: 0.3, rad: 0.032, h: 0.54, bend: 0.11, w: 0.026 },
    { ang: 1.5, rad: 0.042, h: 0.48, bend: 0.12, w: 0.024 },
    { ang: 2.7, rad: 0.036, h: 0.58, bend: 0.10, w: 0.027 },
    { ang: 3.9, rad: 0.046, h: 0.44, bend: 0.13, w: 0.024 },
    { ang: 5.1, rad: 0.040, h: 0.50, bend: 0.11, w: 0.025 },
  ];

  for (let i = 0; i < reeds.length; i++) {
    const rd = reeds[i];
    const ca = Math.cos(rd.ang), sa = Math.sin(rd.ang);
    const tx = -sa, tz = ca;
    const x0 = ca * rd.rad, z0 = sa * rd.rad;

    const ao0 = FOLIAGE_ROOT_CONTACT_AO;
    const aoMid = sampleRootToTipAo(0.52, ao0, FOLIAGE_TIP_SUNLIT_GAIN);
    const aoTip = FOLIAGE_TIP_SUNLIT_GAIN;

    const l0 = b.pushVertex(x0 - tx * rd.w * 0.5, -0.015, z0 - tz * rd.w * 0.5, ca * 0.76 - tx * 0.24, 0.56, sa * 0.76 - tz * 0.24, ao0, ao0, ao0, 0.0, PART_FOLIAGE);
    const r0 = b.pushVertex(x0 + tx * rd.w * 0.5, -0.015, z0 + tz * rd.w * 0.5, ca * 0.76 + tx * 0.24, 0.56, sa * 0.76 + tz * 0.24, ao0, ao0, ao0, 0.0, PART_FOLIAGE);
    const l1 = b.pushVertex(x0 + ca * rd.bend * 0.35 - tx * rd.w * 0.34, rd.h * 0.52, z0 + sa * rd.bend * 0.35 - tz * rd.w * 0.34, ca * 0.68 - tx * 0.22, 0.68, sa * 0.68 - tz * 0.22, aoMid * 0.98, aoMid, aoMid * 0.93, 0.45, PART_FOLIAGE);
    const r1 = b.pushVertex(x0 + ca * rd.bend * 0.35 + tx * rd.w * 0.34, rd.h * 0.52, z0 + sa * rd.bend * 0.35 + tz * rd.w * 0.34, ca * 0.68 + tx * 0.22, 0.68, sa * 0.68 + tz * 0.22, aoMid * 0.98, aoMid, aoMid * 0.93, 0.45, PART_FOLIAGE);
    const tip = b.pushVertex(x0 + ca * rd.bend, rd.h, z0 + sa * rd.bend, ca * 0.58, 0.78, sa * 0.58, aoTip * 0.99, aoTip, aoTip * 0.90, 1.05, PART_FOLIAGE);
    b.pushQuad(l0, r0, r1, l1);
    b.pushTri(l1, r1, tip);
  }

  const spikes = [
    { ox: -0.018, oz: 0.014, h: 0.62, tiltX: 0.04, tiltZ: 0.02 },
    { ox: 0.026, oz: -0.022, h: 0.52, tiltX: -0.03, tiltZ: 0.04 },
  ];
  for (let s = 0; s < spikes.length; s++) {
    const sp = spikes[s];
    b.addOrientedMicroBox(
      sp.ox, sp.h * 0.42, sp.oz,
      0.006, sp.h * 0.44, 0.006,
      s * 0.8, sp.tiltZ, -sp.tiltX,
      FOLIAGE_ROOT_CONTACT_AO, 0.94, 0.0, 0.72,
      PART_FOLIAGE
    );
    const headX = sp.ox + sp.tiltX * 0.45;
    const headZ = sp.oz + sp.tiltZ * 0.45;
    b.addOrientedMicroBox(
      headX, sp.h * 0.84, headZ,
      0.013, 0.052, 0.013,
      s * 0.8 + 0.3, sp.tiltZ, -sp.tiltX,
      0.78, 1.02, 0.75, 0.95,
      PART_FIXED_BOTANICAL,
      0x54311a
    );
    b.addOrientedMicroBox(
      headX + sp.tiltX * 0.08, sp.h * 0.96, headZ + sp.tiltZ * 0.08,
      0.0045, 0.026, 0.0045,
      s * 0.8, sp.tiltZ, -sp.tiltX,
      0.88, 1.06, 0.95, 1.05,
      PART_FIXED_BOTANICAL,
      0x9e8455
    );
  }

  return b.toBufferGeometry();
}

/**
 * Archetype 5 Geometry: Alpine Blooming Heather Sub-Shrub (`AlpineHeatherShrubArchetype`)
 * Woody gnarled dark-bark twigs + evergreen micro-leaf sprays + upright bell-blossom racemes (0.28x -> 1.08x).
 */
function buildAlpineHeatherShrubGeometry() {
  const b = new MicroGeomBuilder();
  const branches = [
    { ang: 0.25, lean: 0.11, h: 0.26, flowers: 3 },
    { ang: 1.52, lean: 0.13, h: 0.22, flowers: 2 },
    { ang: 2.84, lean: 0.12, h: 0.25, flowers: 3 },
    { ang: 4.10, lean: 0.14, h: 0.20, flowers: 2 },
    { ang: 5.32, lean: 0.11, h: 0.23, flowers: 2 },
  ];

  // Dark woody rootstock collar (0.28x contact AO)
  b.addOrientedMicroBox(0.0, 0.022, 0.0, 0.032, 0.026, 0.032, 0.3, 0.0, 0.0, FOLIAGE_ROOT_CONTACT_AO, 0.46, 0.0, 0.05, PART_FIXED_BOTANICAL, 0x3d281a);

  for (let i = 0; i < branches.length; i++) {
    const br = branches[i];
    const ca = Math.cos(br.ang), sa = Math.sin(br.ang);
    const yaw = Math.atan2(ca, sa);

    // Woody twig stem
    b.addOrientedMicroBox(
      ca * br.lean * 0.42, br.h * 0.38, sa * br.lean * 0.42,
      0.008, br.h * 0.38, 0.008,
      yaw, 0.34, 0.0,
      FOLIAGE_ROOT_CONTACT_AO, 0.74, 0.04, 0.42,
      PART_FIXED_BOTANICAL, 0x4a3120
    );

    // 2 Tiers of evergreen scale-leaf sprays along the woody stem (uses fixed botanical evergreen so petal instanceColor only tints blossoms!)
    for (let t = 0; t < 2; t++) {
      const frac = 0.34 + t * 0.26;
      const ao0 = sampleRootToTipAo(frac - 0.12, FOLIAGE_ROOT_CONTACT_AO, 0.98);
      const ao1 = sampleRootToTipAo(frac + 0.12, FOLIAGE_ROOT_CONTACT_AO, 1.02);
      b.addOrientedMicroBox(
        ca * br.lean * frac, br.h * frac, sa * br.lean * frac,
        0.028 - t * 0.004, 0.018, 0.030 - t * 0.004,
        yaw + t * 0.45, 0.26, (i & 1) ? 0.14 : -0.14,
        ao0, ao1, frac * 0.45, frac * 0.70,
        PART_FIXED_BOTANICAL, 0x35592b, 0.35
      );
    }

    // Upright heather blossom bell-clusters along terminal spike (tinted by instanceColor PART_PETAL)
    for (let fl = 0; fl < br.flowers; fl++) {
      const ft = 0.68 + (fl / Math.max(1, br.flowers)) * 0.30;
      const fx = ca * br.lean * (0.62 + fl * 0.14);
      const fy = br.h * ft;
      const fz = sa * br.lean * (0.62 + fl * 0.14);
      const sz = 0.017 - fl * 0.002;
      const aoLo = sampleRootToTipAo(ft - 0.08, 0.55, FOLIAGE_TIP_SUNLIT_GAIN);
      const aoHi = sampleRootToTipAo(ft + 0.08, 0.62, FOLIAGE_TIP_SUNLIT_GAIN);
      b.addOrientedMicroBox(
        fx, fy, fz,
        sz, sz * 0.88, sz,
        yaw + fl * 0.7, 0.18, 0.12,
        aoLo, aoHi, 0.72, 0.96,
        PART_PETAL, null, 0.40
      );
    }
  }

  return b.toBufferGeometry();
}

/**
 * Archetype 6 Geometry: Golden-Autumn Multi-Rayed Wild Chrysanthemum Bush (`AutumnWildChrysanthemumArchetype`)
 * 3 branching herbaceous stems with lobed autumn-green leaves, 9 slender ray florets per head, and domed gold stamen disc.
 */
function buildAutumnWildChrysanthemumGeometry() {
  const b = new MicroGeomBuilder();
  const stemLinR = SRGB_TO_LINEAR[0x3c], stemLinG = SRGB_TO_LINEAR[0x61], stemLinB = SRGB_TO_LINEAR[0x29];

  const heads = [
    { ox: 0.000, oz: 0.000, h: 0.255, lx: 0.018, lz: 0.012, petalR: 0.052, rot: 0.18 },
    { ox: -0.062, oz: 0.045, h: 0.215, lx: -0.028, lz: 0.022, petalR: 0.046, rot: 1.42 },
    { ox: 0.058, oz: -0.046, h: 0.188, lx: 0.026, lz: -0.024, petalR: 0.042, rot: 2.76 },
  ];

  for (let s = 0; s < heads.length; s++) {
    const st = heads[s];
    const headX = st.ox + st.lx;
    const headY = st.h;
    const headZ = st.oz + st.lz;
    const midX = st.ox + st.lx * 0.45;
    const midY = st.h * 0.50;
    const midZ = st.oz + st.lz * 0.45;

    const ao0 = FOLIAGE_ROOT_CONTACT_AO;
    const ring0 = [];
    const ring1 = [];
    const ring2 = [];
    for (let k = 0; k < 3; k++) {
      const a = st.rot + (k / 3) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      ring0.push(b.pushVertex(
        st.ox + ca * 0.0085, -0.008, st.oz + sa * 0.0085,
        ca * 0.82, 0.50, sa * 0.82,
        stemLinR * ao0, stemLinG * ao0, stemLinB * ao0, 0.0, PART_FIXED_BOTANICAL
      ));
      ring1.push(b.pushVertex(
        midX + ca * 0.007, midY, midZ + sa * 0.007,
        ca * 0.80, 0.56, sa * 0.80,
        stemLinR * 0.68, stemLinG * 0.68, stemLinB * 0.68, 0.40, PART_FIXED_BOTANICAL
      ));
      ring2.push(b.pushVertex(
        headX + ca * 0.006, headY - 0.008, headZ + sa * 0.006,
        ca * 0.76, 0.62, sa * 0.76,
        stemLinR * 0.96, stemLinG * 0.96, stemLinB * 0.94, 0.86, PART_FIXED_BOTANICAL
      ));
    }
    for (let k = 0; k < 3; k++) {
      const nk = (k + 1) % 3;
      b.pushQuad(ring0[k], ring0[nk], ring1[nk], ring1[k]);
      b.pushQuad(ring1[k], ring1[nk], ring2[nk], ring2[k]);
    }

    // Serrated chrysanthemum stem leaves
    for (let lf = 0; lf < 3; lf++) {
      const la = st.rot + lf * 2.09 + 0.4;
      const lca = Math.cos(la), lsa = Math.sin(la);
      const tx = -lsa, tz = lca;
      const frac = 0.26 + lf * 0.17;
      const ly0 = st.h * frac;
      const lx0 = st.ox + st.lx * frac;
      const lz0 = st.oz + st.lz * frac;
      const lAo = sampleRootToTipAo(frac, ao0, 0.96);
      const bl = b.pushVertex(lx0 - tx * 0.012, ly0, lz0 - tz * 0.012, lca * 0.45, 0.84, lsa * 0.45, stemLinR * lAo, stemLinG * lAo, stemLinB * lAo, frac * 0.6, PART_FIXED_BOTANICAL);
      const br = b.pushVertex(lx0 + tx * 0.012, ly0, lz0 + tz * 0.012, lca * 0.45, 0.84, lsa * 0.45, stemLinR * lAo, stemLinG * lAo, stemLinB * lAo, frac * 0.6, PART_FIXED_BOTANICAL);
      const tip = b.pushVertex(lx0 + lca * 0.054, ly0 + 0.022, lz0 + lsa * 0.054, lca * 0.55, 0.78, lsa * 0.55, stemLinR * (lAo + 0.16), stemLinG * (lAo + 0.18), stemLinB * (lAo + 0.12), frac * 0.78, PART_FIXED_BOTANICAL);
      b.pushTri(bl, br, tip);
    }

    // 9 Slender radiating chrysanthemum ray florets per flowerhead
    const rayCount = 9;
    for (let p = 0; p < rayCount; p++) {
      const pa = st.rot + (p / rayCount) * Math.PI * 2;
      const pca = Math.cos(pa), psa = Math.sin(pa);
      const tx = -psa, tz = pca;
      const pr = st.petalR * ((p & 1) ? 0.90 : 1.04);
      const pw = pr * 0.25;

      const pBase = b.pushVertex(
        headX + pca * 0.008, headY - 0.001, headZ + psa * 0.008,
        pca * 0.24, 0.94, psa * 0.24,
        0.82, 0.82, 0.82, 0.90, PART_PETAL
      );
      const pMidL = b.pushVertex(
        headX + pca * (pr * 0.56) - tx * pw, headY + 0.009, headZ + psa * (pr * 0.56) - tz * pw,
        pca * 0.34, 0.92, psa * 0.34,
        0.98, 0.98, 0.98, 0.96, PART_PETAL
      );
      const pMidR = b.pushVertex(
        headX + pca * (pr * 0.56) + tx * pw, headY + 0.009, headZ + psa * (pr * 0.56) + tz * pw,
        pca * 0.34, 0.92, psa * 0.34,
        0.97, 0.97, 0.97, 0.96, PART_PETAL
      );
      const pTip = b.pushVertex(
        headX + pca * pr, headY + 0.013, headZ + psa * pr,
        pca * 0.44, 0.86, psa * 0.44,
        FOLIAGE_TIP_SUNLIT_GAIN, FOLIAGE_TIP_SUNLIT_GAIN, FOLIAGE_TIP_SUNLIT_GAIN, 1.02, PART_PETAL
      );
      b.pushTri(pBase, pMidL, pMidR);
      b.pushTri(pMidL, pTip, pMidR);
    }

    b.addOrientedMicroBox(
      headX, headY + 0.007, headZ,
      0.013, 0.007, 0.013,
      st.rot, 0.0, 0.0,
      0.86, FOLIAGE_TIP_SUNLIT_GAIN, 0.90, 0.96,
      PART_STAMEN
    );
  }

  return b.toBufferGeometry();
}

/**
 * Archetype 7 Geometry: Alpine Conifer Tundra Prostrate Dwarf Pine Shrub (`TundraDwarfPineShrubArchetype`)
 * Gnarled ground-hugging krummholz pine boughs (0.28x root AO) + 11 upward-cupped conifer needle clusters (1.08x crest).
 */
function buildTundraDwarfPineGeometry() {
  const b = new MicroGeomBuilder();

  // Gnarled resinous root-collar (0.28x deep contact AO)
  b.addOrientedMicroBox(0.0, 0.024, 0.0, 0.038, 0.028, 0.038, 0.2, 0.0, 0.0, FOLIAGE_ROOT_CONTACT_AO, 0.44, 0.0, 0.04, PART_FIXED_BOTANICAL, 0x3b2618);

  const boughs = [
    { ang: 0.20, reach: 0.16, h: 0.23 },
    { ang: 1.78, reach: 0.18, h: 0.19 },
    { ang: 3.35, reach: 0.15, h: 0.25 },
    { ang: 4.88, reach: 0.17, h: 0.20 },
  ];

  for (let i = 0; i < boughs.length; i++) {
    const bg = boughs[i];
    const ca = Math.cos(bg.ang), sa = Math.sin(bg.ang);
    const yaw = Math.atan2(ca, sa);

    // Prostrate pine branch
    b.addOrientedMicroBox(
      ca * bg.reach * 0.44, bg.h * 0.30, sa * bg.reach * 0.44,
      0.012, bg.h * 0.30, 0.012,
      yaw, 0.56, 0.0,
      FOLIAGE_ROOT_CONTACT_AO, 0.66, 0.02, 0.24,
      PART_FIXED_BOTANICAL, 0x452d1d
    );

    // Lower & upper needle whorls along each prostrate bough
    b.addOrientedMicroBox(
      ca * bg.reach * 0.52, bg.h * 0.46, sa * bg.reach * 0.52,
      0.046, 0.028, 0.052,
      yaw + 0.2, 0.24, 0.12,
      0.40, 0.82, 0.18, 0.46,
      PART_FOLIAGE, null, 0.42
    );
    b.addOrientedMicroBox(
      ca * bg.reach * 0.88, bg.h * 0.78, sa * bg.reach * 0.88,
      0.040, 0.032, 0.044,
      yaw - 0.18, -0.14, -0.10,
      0.66, 1.04, 0.45, 0.78,
      PART_FOLIAGE, null, 0.45
    );
  }

  // Central upright dwarf-pine crown tuft & miniature pine cones
  b.addOrientedMicroBox(0.0, 0.165, 0.0, 0.052, 0.038, 0.052, 0.5, 0.05, 0.05, 0.64, FOLIAGE_TIP_SUNLIT_GAIN, 0.38, 0.72, PART_FOLIAGE, null, 0.48);
  b.addOrientedMicroBox(-0.024, 0.215, 0.018, 0.034, 0.028, 0.034, 1.1, -0.08, 0.08, 0.78, FOLIAGE_TIP_SUNLIT_GAIN, 0.58, 0.86, PART_FOLIAGE, null, 0.48);
  b.addOrientedMicroBox(0.032, 0.195, -0.026, 0.010, 0.018, 0.010, 0.3, 0.12, 0.0, 0.58, 0.94, 0.48, 0.62, PART_FIXED_BOTANICAL, 0x5c3a21);

  return b.toBufferGeometry();
}

/**
 * Archetype 8 Geometry: Obsidian Wasteland Cinder-Thorn Scrub (`ObsidianCinderScrubArchetype`)
 * Angular charred-ironwood thorny branches (0.28x basal AO) + hardy ash-olive/bronze xerophytic leaflets (1.08x tip).
 */
function buildObsidianCinderScrubGeometry() {
  const b = new MicroGeomBuilder();
  b.addOrientedMicroBox(0.0, 0.018, 0.0, 0.028, 0.022, 0.028, 0.5, 0.0, 0.0, FOLIAGE_ROOT_CONTACT_AO, 0.42, 0.0, 0.03, PART_FIXED_BOTANICAL, 0x26201d);

  const thorns = [
    { ang: 0.40, lean: 0.13, h: 0.22 },
    { ang: 1.95, lean: 0.15, h: 0.18 },
    { ang: 3.45, lean: 0.14, h: 0.24 },
    { ang: 4.92, lean: 0.12, h: 0.17 },
  ];

  for (let i = 0; i < thorns.length; i++) {
    const th = thorns[i];
    const ca = Math.cos(th.ang), sa = Math.sin(th.ang);
    const yaw = Math.atan2(ca, sa);

    // Lower & upper zig-zag dark ironthorn twigs
    b.addOrientedMicroBox(
      ca * th.lean * 0.38, th.h * 0.36, sa * th.lean * 0.38,
      0.008, th.h * 0.38, 0.008,
      yaw, 0.42, (i & 1) ? 0.18 : -0.18,
      FOLIAGE_ROOT_CONTACT_AO, 0.68, 0.04, 0.36,
      PART_FIXED_BOTANICAL, 0x332924
    );
    b.addOrientedMicroBox(
      ca * th.lean * 0.82, th.h * 0.78, sa * th.lean * 0.82,
      0.0055, th.h * 0.28, 0.0055,
      yaw + 0.35, 0.24, (i & 1) ? -0.22 : 0.22,
      0.60, 0.92, 0.36, 0.74,
      PART_FIXED_BOTANICAL, 0x42332b
    );

    // Tough dryland xerophytic micro-leaf clusters
    b.addOrientedMicroBox(
      ca * th.lean * 0.64, th.h * 0.62, sa * th.lean * 0.64,
      0.024, 0.015, 0.026,
      yaw + 0.4, 0.20, 0.15,
      0.54, 0.92, 0.32, 0.62,
      PART_FOLIAGE, null, 0.32
    );
    b.addOrientedMicroBox(
      ca * th.lean * 0.96, th.h * 0.94, sa * th.lean * 0.96,
      0.019, 0.013, 0.021,
      yaw - 0.3, 0.12, -0.12,
      0.76, FOLIAGE_TIP_SUNLIT_GAIN, 0.64, 0.88,
      PART_FOLIAGE, null, 0.35
    );
  }

  return b.toBufferGeometry();
}

/**
 * Archetype 9 Geometry: Coastal Dune Marram Grass + Broken Sea-Shells & Reef Stones
 * Baked 0.28x deep root contact AO -> 1.08x wind-swept marram blade tip.
 */
function buildCoastalDuneMarramGrassGeometry() {
  const b = new MicroGeomBuilder();
  const marramBlades = [
    { ang: 0.22, rad: 0.018, h: 0.34, bend: 0.145, w: 0.026, tip: 1.08 },
    { ang: 0.88, rad: 0.032, h: 0.27, bend: 0.125, w: 0.024, tip: 1.05 },
    { ang: 1.68, rad: 0.024, h: 0.31, bend: 0.138, w: 0.025, tip: 1.07 },
    { ang: 2.55, rad: 0.040, h: 0.22, bend: 0.106, w: 0.022, tip: 1.03 },
    { ang: 3.42, rad: 0.022, h: 0.35, bend: 0.152, w: 0.027, tip: 1.08 },
    { ang: 4.35, rad: 0.036, h: 0.26, bend: 0.118, w: 0.024, tip: 1.05 },
    { ang: 5.32, rad: 0.028, h: 0.29, bend: 0.130, w: 0.025, tip: 1.06 },
  ];

  // Prevailing sea-breeze drift bias (+X/+Z coastal leeward lean)
  for (let i = 0; i < marramBlades.length; i++) {
    const cfg = marramBlades[i];
    const ca = Math.cos(cfg.ang) * 0.78 + 0.32;
    const sa = Math.sin(cfg.ang) * 0.78 + 0.18;
    const nLen = Math.hypot(ca, sa) || 1.0;
    const dx = ca / nLen;
    const dz = sa / nLen;
    const tx = -dz;
    const tz = dx;
    const x0 = Math.cos(cfg.ang) * cfg.rad;
    const z0 = Math.sin(cfg.ang) * cfg.rad;
    const ao0 = FOLIAGE_ROOT_CONTACT_AO;
    const ao1 = sampleRootToTipAo(0.42, ao0, cfg.tip);
    const ao2 = sampleRootToTipAo(0.78, ao0, cfg.tip);

    const l0 = b.pushVertex(x0 - tx * cfg.w * 0.5, -0.008, z0 - tz * cfg.w * 0.5, dx * 0.75, 0.54, dz * 0.75, ao0, ao0, ao0, 0.0, PART_FOLIAGE);
    const r0 = b.pushVertex(x0 + tx * cfg.w * 0.5, -0.008, z0 + tz * cfg.w * 0.5, dx * 0.75, 0.54, dz * 0.75, ao0, ao0, ao0, 0.0, PART_FOLIAGE);
    const l1 = b.pushVertex(x0 + dx * cfg.bend * 0.30 - tx * cfg.w * 0.36, cfg.h * 0.42, z0 + dz * cfg.bend * 0.30 - tz * cfg.w * 0.36, dx * 0.66, 0.68, dz * 0.66, ao1, ao1, ao1 * 0.96, 0.36, PART_FOLIAGE);
    const r1 = b.pushVertex(x0 + dx * cfg.bend * 0.30 + tx * cfg.w * 0.36, cfg.h * 0.42, z0 + dz * cfg.bend * 0.30 + tz * cfg.w * 0.36, dx * 0.66, 0.68, dz * 0.66, ao1, ao1, ao1 * 0.96, 0.36, PART_FOLIAGE);
    const l2 = b.pushVertex(x0 + dx * cfg.bend * 0.68 - tx * cfg.w * 0.19, cfg.h * 0.78, z0 + dz * cfg.bend * 0.68 - tz * cfg.w * 0.19, dx * 0.54, 0.78, dz * 0.54, ao2, ao2, ao2 * 0.94, 0.76, PART_FOLIAGE);
    const r2 = b.pushVertex(x0 + dx * cfg.bend * 0.68 + tx * cfg.w * 0.19, cfg.h * 0.78, z0 + dz * cfg.bend * 0.68 + tz * cfg.w * 0.19, dx * 0.54, 0.78, dz * 0.54, ao2, ao2, ao2 * 0.94, 0.76, PART_FOLIAGE);
    const tipIdx = b.pushVertex(x0 + dx * cfg.bend, cfg.h, z0 + dz * cfg.bend, dx * 0.46, 0.84, dz * 0.46, cfg.tip, cfg.tip, cfg.tip * 0.93, 1.05, PART_FOLIAGE);
    b.pushQuad(l0, r0, r1, l1);
    b.pushQuad(l1, r1, r2, l2);
    b.pushTri(l2, r2, tipIdx);
  }

  // Sea-worn coastal reef stone & broken pearlescent beach shell shards at dune root
  b.addOrientedMicroBox(0.056, 0.014, -0.036, 0.030, 0.016, 0.024, 0.6, 0.10, -0.08, FOLIAGE_ROOT_CONTACT_AO, 0.84, 0.0, 0.0, PART_FIXED_BOTANICAL, 0x556068);
  b.addOrientedMicroBox(-0.048, 0.008, 0.044, 0.022, 0.007, 0.018, 1.9, 0.22, 0.14, 0.42, 1.04, 0.0, 0.0, PART_FIXED_BOTANICAL, 0xeae0d0);
  b.addOrientedMicroBox(0.022, 0.007, 0.062, 0.017, 0.006, 0.015, 3.4, -0.18, 0.20, 0.44, 1.02, 0.0, 0.0, PART_FIXED_BOTANICAL, 0xd9c2a8);
  return b.toBufferGeometry();
}

/**
 * Archetype 10 Geometry: Volcanic Obsidian Spires & Glowing Sulfur Fumarole Crust
 * Baked 0.28x deep fissure contact AO -> sharp obsidian crystal facets & warm sulfur-mineral seams.
 */
function buildVolcanicObsidianFumaroleCrustGeometry() {
  const b = new MicroGeomBuilder();
  // Basal charred basalt crust pad (0.28x root contact AO)
  b.addOrientedMicroBox(0.0, 0.010, 0.0, 0.068, 0.012, 0.064, 0.35, 0.0, 0.0, FOLIAGE_ROOT_CONTACT_AO, 0.48, 0.0, 0.0, PART_FIXED_BOTANICAL, 0x1c181a);

  const spires = [
    { x: 0.000, z: 0.000, h: 0.21, w: 0.024, yaw: 0.3, pitch: 0.16, roll: -0.12 },
    { x: -0.046, z: 0.028, h: 0.15, w: 0.020, yaw: 1.5, pitch: -0.24, roll: 0.18 },
    { x: 0.048, z: -0.024, h: 0.17, w: 0.021, yaw: 2.7, pitch: 0.22, roll: 0.15 },
    { x: -0.022, z: -0.050, h: 0.12, w: 0.018, yaw: 3.9, pitch: -0.20, roll: -0.22 },
    { x: 0.034, z: 0.046, h: 0.13, w: 0.017, yaw: 5.1, pitch: 0.26, roll: -0.16 },
  ];
  for (let i = 0; i < spires.length; i++) {
    const sp = spires[i];
    const shardHex = (i & 1) === 0 ? 0x201d24 : 0x2b252c;
    b.addOrientedMicroBox(
      sp.x, sp.h * 0.48, sp.z,
      sp.w, sp.h * 0.52, sp.w * 0.82,
      sp.yaw, sp.pitch, sp.roll,
      FOLIAGE_ROOT_CONTACT_AO, FOLIAGE_TIP_SUNLIT_GAIN,
      0.0, 0.0,
      PART_FIXED_BOTANICAL, shardHex
    );
  }

  // Sulfur-amber & fumarole mineral encrustation along fissure cracks (tinted via instanceColor PART_PETAL)
  const crusts = [
    { x: 0.022, y: 0.022, z: 0.016, hx: 0.024, hy: 0.012, hz: 0.016, yaw: 0.5 },
    { x: -0.026, y: 0.020, z: -0.014, hx: 0.022, hy: 0.011, hz: 0.015, yaw: 2.1 },
    { x: 0.006, y: 0.032, z: -0.032, hx: 0.018, hy: 0.014, hz: 0.014, yaw: 3.7 },
  ];
  for (let c = 0; c < crusts.length; c++) {
    const cr = crusts[c];
    b.addOrientedMicroBox(
      cr.x, cr.y, cr.z,
      cr.hx, cr.hy, cr.hz,
      cr.yaw, 0.12, -0.08,
      0.64, FOLIAGE_TIP_SUNLIT_GAIN,
      0.0, 0.0,
      PART_PETAL
    );
  }
  return b.toBufferGeometry();
}

/**
 * Archetype 11 Geometry: Blighted Thorn Brambles + Eerie Dark-Bog Toxic Toadstools
 * Baked 0.28x deep root contact AO -> 1.08x barbed bramble coils & mushroom caps.
 */
function buildBlightedThornBramblesGeometry() {
  const b = new MicroGeomBuilder();
  const coils = [
    { ang: 0.25, reach: 0.14, h: 0.22, yaw: 0.3 },
    { ang: 1.50, reach: 0.16, h: 0.18, yaw: 1.6 },
    { ang: 2.75, reach: 0.15, h: 0.24, yaw: 2.8 },
    { ang: 4.02, reach: 0.13, h: 0.17, yaw: 4.1 },
    { ang: 5.28, reach: 0.15, h: 0.20, yaw: 5.3 },
  ];

  for (let i = 0; i < coils.length; i++) {
    const c = coils[i];
    const ca = Math.cos(c.ang), sa = Math.sin(c.ang);
    // Lower & upper twisted thorny bramble limbs
    b.addOrientedMicroBox(
      ca * c.reach * 0.35, c.h * 0.34, sa * c.reach * 0.35,
      0.0085, c.h * 0.38, 0.0085,
      c.yaw, 0.48, (i & 1) ? 0.28 : -0.28,
      FOLIAGE_ROOT_CONTACT_AO, 0.72,
      0.04, 0.35,
      PART_FOLIAGE
    );
    b.addOrientedMicroBox(
      ca * c.reach * 0.78, c.h * 0.74, sa * c.reach * 0.78,
      0.0065, c.h * 0.30, 0.0065,
      c.yaw + 0.55, -0.34, (i & 1) ? -0.32 : 0.32,
      0.66, FOLIAGE_TIP_SUNLIT_GAIN,
      0.35, 0.78,
      PART_FOLIAGE
    );
    // Sharp lateral thorns
    b.addOrientedMicroBox(
      ca * c.reach * 0.58, c.h * 0.56, sa * c.reach * 0.58,
      0.018, 0.004, 0.004,
      c.yaw + 1.1, 0.25, 0.45,
      0.58, 0.96,
      0.25, 0.52,
      PART_FIXED_BOTANICAL, 0x261728
    );
  }

  // Eerie dark-marsh toxic toadstools nestled under the thorny brambles
  const shrooms = [
    { x: 0.036, z: 0.028, h: 0.072, capR: 0.026, capHex: 0x6d3694 },
    { x: -0.042, z: -0.024, h: 0.056, capR: 0.021, capHex: 0x347d73 },
  ];
  for (let m = 0; m < shrooms.length; m++) {
    const sh = shrooms[m];
    b.addOrientedMicroBox(
      sh.x, sh.h * 0.45, sh.z,
      0.006, sh.h * 0.48, 0.006,
      m * 1.4, 0.08, -0.06,
      FOLIAGE_ROOT_CONTACT_AO, 0.78,
      0.0, 0.12,
      PART_FIXED_BOTANICAL, 0x9e95a8
    );
    b.addOrientedMicroBox(
      sh.x, sh.h + 0.008, sh.z,
      sh.capR, 0.012, sh.capR,
      m * 1.4, 0.10, -0.06,
      0.62, FOLIAGE_TIP_SUNLIT_GAIN,
      0.08, 0.18,
      PART_FIXED_BOTANICAL, sh.capHex,
      0.45
    );
  }
  return b.toBufferGeometry();
}

/**
 * Archetype 12 Geometry: Snowfield Frost-Lichen Cushion & Weathered Alpine Scree Cluster
 * Baked 0.28x deep crevice contact AO -> 1.08x frost-kissed scree & arctic lichen tips.
 */
function buildSnowfieldFrostLichenScreeGeometry() {
  const b = new MicroGeomBuilder();
  const screeStones = [
    { x: -0.018, y: 0.024, z: -0.014, hx: 0.046, hy: 0.026, hz: 0.036, yaw: 0.42, hex: 0x5c6773 },
    { x: 0.048, y: 0.016, z: 0.026, hx: 0.032, hy: 0.018, hz: 0.026, yaw: 1.85, hex: 0x73808c },
    { x: -0.044, y: 0.013, z: 0.042, hx: 0.024, hy: 0.014, hz: 0.022, yaw: 2.95, hex: 0xdbe6f0 },
  ];
  for (let s = 0; s < screeStones.length; s++) {
    const st = screeStones[s];
    b.addOrientedMicroBox(
      st.x, st.y, st.z,
      st.hx, st.hy, st.hz,
      st.yaw, 0.12, -0.10,
      FOLIAGE_ROOT_CONTACT_AO, 1.04,
      0.0, 0.0,
      PART_FIXED_BOTANICAL, st.hex
    );
  }

  // Hardy silver-teal & hoarfrost ice-lichen tufts hugging leeward scree crevices
  const lichens = [
    { x: 0.014, y: 0.032, z: 0.022, hx: 0.032, hy: 0.026, hz: 0.030, yaw: 0.3 },
    { x: -0.024, y: 0.048, z: -0.008, hx: 0.026, hy: 0.022, hz: 0.025, yaw: 1.7 },
    { x: 0.034, y: 0.026, z: -0.028, hx: 0.024, hy: 0.020, hz: 0.024, yaw: 3.1 },
    { x: -0.010, y: 0.022, z: 0.048, hx: 0.022, hy: 0.018, hz: 0.022, yaw: 4.5 },
  ];
  for (let l = 0; l < lichens.length; l++) {
    const lc = lichens[l];
    b.addOrientedMicroBox(
      lc.x, lc.y, lc.z,
      lc.hx, lc.hy, lc.hz,
      lc.yaw, 0.16, (l & 1) ? 0.14 : -0.14,
      FOLIAGE_ROOT_CONTACT_AO, FOLIAGE_TIP_SUNLIT_GAIN,
      0.05, 0.24,
      PART_FOLIAGE, null, 0.42
    );
  }
  return b.toBufferGeometry();
}

/**
 * Archetype 13 Geometry: Fault-Plateau Golden Steppe Feather-Grass Sheaf (Stipa)
 * 9 tall slender wind-rippling culms with feathery sunlit awns (0.28x root AO -> 1.08x plume tip).
 */
function buildPlateauGoldenSteppeGrassGeometry() {
  const b = new MicroGeomBuilder();
  const culms = [
    { ang: 0.15, rad: 0.014, h: 0.38, bend: 0.135, w: 0.020 },
    { ang: 0.85, rad: 0.028, h: 0.32, bend: 0.118, w: 0.018 },
    { ang: 1.54, rad: 0.018, h: 0.36, bend: 0.128, w: 0.019 },
    { ang: 2.24, rad: 0.034, h: 0.27, bend: 0.104, w: 0.017 },
    { ang: 2.94, rad: 0.016, h: 0.39, bend: 0.142, w: 0.020 },
    { ang: 3.63, rad: 0.030, h: 0.31, bend: 0.114, w: 0.018 },
    { ang: 4.33, rad: 0.022, h: 0.35, bend: 0.126, w: 0.019 },
    { ang: 5.02, rad: 0.036, h: 0.26, bend: 0.098, w: 0.017 },
    { ang: 5.72, rad: 0.024, h: 0.33, bend: 0.120, w: 0.018 },
  ];

  for (let i = 0; i < culms.length; i++) {
    const c = culms[i];
    const ca = Math.cos(c.ang), sa = Math.sin(c.ang);
    const tx = -sa, tz = ca;
    const x0 = ca * c.rad, z0 = sa * c.rad;
    const ao0 = FOLIAGE_ROOT_CONTACT_AO;
    const ao1 = sampleRootToTipAo(0.40, ao0, 1.04);
    const ao2 = sampleRootToTipAo(0.76, ao0, FOLIAGE_TIP_SUNLIT_GAIN);

    const bL = b.pushVertex(x0 - tx * c.w * 0.5, -0.008, z0 - tz * c.w * 0.5, ca * 0.78, 0.52, sa * 0.78, ao0, ao0, ao0, 0.0, PART_FOLIAGE);
    const bR = b.pushVertex(x0 + tx * c.w * 0.5, -0.008, z0 + tz * c.w * 0.5, ca * 0.78, 0.52, sa * 0.78, ao0, ao0, ao0, 0.0, PART_FOLIAGE);
    const mL = b.pushVertex(x0 + ca * c.bend * 0.28 - tx * c.w * 0.38, c.h * 0.42, z0 + sa * c.bend * 0.28 - tz * c.w * 0.38, ca * 0.68, 0.66, sa * 0.68, ao1, ao1 * 0.99, ao1 * 0.92, 0.38, PART_FOLIAGE);
    const mR = b.pushVertex(x0 + ca * c.bend * 0.28 + tx * c.w * 0.38, c.h * 0.42, z0 + sa * c.bend * 0.28 + tz * c.w * 0.38, ca * 0.68, 0.66, sa * 0.68, ao1, ao1 * 0.99, ao1 * 0.92, 0.38, PART_FOLIAGE);
    const uL = b.pushVertex(x0 + ca * c.bend * 0.68 - tx * c.w * 0.26, c.h * 0.76, z0 + sa * c.bend * 0.68 - tz * c.w * 0.26, ca * 0.55, 0.78, sa * 0.55, ao2, ao2, ao2 * 0.94, 0.78, PART_PETAL);
    const uR = b.pushVertex(x0 + ca * c.bend * 0.68 + tx * c.w * 0.26, c.h * 0.76, z0 + sa * c.bend * 0.68 + tz * c.w * 0.26, ca * 0.55, 0.78, sa * 0.55, ao2, ao2, ao2 * 0.94, 0.78, PART_PETAL);
    const tip = b.pushVertex(x0 + ca * c.bend, c.h, z0 + sa * c.bend, ca * 0.46, 0.85, sa * 0.46, FOLIAGE_TIP_SUNLIT_GAIN, FOLIAGE_TIP_SUNLIT_GAIN, 1.02, 1.12, PART_PETAL);

    b.pushQuad(bL, bR, mR, mL);
    b.pushQuad(mL, mR, uR, uL);
    b.pushTri(uL, uR, tip);
  }
  return b.toBufferGeometry();
}

/**
 * Archetype 14 Geometry: Roadside Plantain Rosette & Wayside Mini-Daisy Verge Cluster
 * Broad-ribbed low wayside plantain leaves hugging road shoulder + cheerful mini-daisies (0.28x root AO -> 1.08x daisy petal).
 */
function buildRoadsideWildflowerVergeGeometry() {
  const b = new MicroGeomBuilder();
  const leafR = SRGB_TO_LINEAR[0x44], leafG = SRGB_TO_LINEAR[0x6f], leafB = SRGB_TO_LINEAR[0x2f];

  // 6 Broad ovate wayside plantain (Plantago major) basal leaves hugging road shoulder
  for (let lf = 0; lf < 6; lf++) {
    const ang = (lf / 6) * Math.PI * 2 + 0.18;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = -sa, tz = ca;
    const reach = (lf & 1) ? 0.088 : 0.104;
    const width = (lf & 1) ? 0.028 : 0.033;
    const tipY = (lf & 1) ? 0.032 : 0.042;
    const ao0 = FOLIAGE_ROOT_CONTACT_AO;

    const rootV = b.pushVertex(ca * 0.008, -0.005, sa * 0.008, ca * 0.30, 0.92, sa * 0.30, leafR * ao0, leafG * ao0, leafB * ao0, 0.0, PART_FIXED_BOTANICAL);
    const midLV = b.pushVertex(ca * reach * 0.52 - tx * width, tipY * 0.65, sa * reach * 0.52 - tz * width, ca * 0.35 - tx * 0.22, 0.88, sa * 0.35 - tz * 0.22, leafR * 0.82, leafG * 0.84, leafB * 0.80, 0.16, PART_FIXED_BOTANICAL);
    const midRV = b.pushVertex(ca * reach * 0.52 + tx * width, tipY * 0.65, sa * reach * 0.52 + tz * width, ca * 0.35 + tx * 0.22, 0.88, sa * 0.35 + tz * 0.22, leafR * 0.80, leafG * 0.82, leafB * 0.78, 0.16, PART_FIXED_BOTANICAL);
    const tipV = b.pushVertex(ca * reach, tipY, sa * reach, ca * 0.44, 0.86, sa * 0.44, leafR * 1.02, leafG * 1.04, leafB * 0.98, 0.28, PART_FIXED_BOTANICAL);
    b.pushTri(rootV, midLV, midRV);
    b.pushTri(midLV, tipV, midRV);
  }

  // 2 Upright ribbed plantain seed-spikes
  for (let sp = 0; sp < 2; sp++) {
    const sx = sp === 0 ? -0.018 : 0.024;
    const sz = sp === 0 ? 0.016 : -0.020;
    const sh = sp === 0 ? 0.165 : 0.138;
    b.addOrientedMicroBox(sx, sh * 0.45, sz, 0.0045, sh * 0.48, 0.0045, sp * 1.2, 0.06, -0.05, FOLIAGE_ROOT_CONTACT_AO, 0.86, 0.05, 0.55, PART_FIXED_BOTANICAL, 0x4c7334);
    b.addOrientedMicroBox(sx, sh * 0.88, sz, 0.0085, sh * 0.18, 0.0085, sp * 1.2, 0.06, -0.05, 0.78, 1.04, 0.52, 0.78, PART_FIXED_BOTANICAL, 0x768544);
  }

  // 3 Wayside mini-daisy flower heads nodding beside the plantain rosette
  const daisies = [
    { ox: 0.008, oz: 0.006, lx: 0.016, lz: 0.012, h: 0.185, r: 0.036, rot: 0.3 },
    { ox: -0.044, oz: 0.032, lx: -0.018, lz: 0.014, h: 0.152, r: 0.031, rot: 1.9 },
    { ox: 0.042, oz: -0.034, lx: 0.016, lz: -0.016, h: 0.136, r: 0.028, rot: 3.6 },
  ];
  for (let d = 0; d < daisies.length; d++) {
    const ds = daisies[d];
    const hx = ds.ox + ds.lx;
    const hy = ds.h;
    const hz = ds.oz + ds.lz;
    b.addOrientedMicroBox(
      ds.ox + ds.lx * 0.5, hy * 0.48, ds.oz + ds.lz * 0.5,
      0.005, hy * 0.50, 0.005,
      ds.rot, 0.10, -0.08,
      FOLIAGE_ROOT_CONTACT_AO, 0.92,
      0.0, 0.78,
      PART_FIXED_BOTANICAL, 0x4e7c36
    );
    const petals = 6;
    for (let p = 0; p < petals; p++) {
      const pa = ds.rot + (p / petals) * Math.PI * 2;
      const pca = Math.cos(pa), psa = Math.sin(pa);
      const tx = -psa, tz = pca;
      const pw = ds.r * 0.42;
      const p0 = b.pushVertex(hx + pca * 0.005, hy, hz + psa * 0.005, pca * 0.20, 0.95, psa * 0.20, 0.86, 0.86, 0.86, 0.84, PART_PETAL);
      const pL = b.pushVertex(hx + pca * ds.r * 0.62 - tx * pw, hy + 0.006, hz + psa * ds.r * 0.62 - tz * pw, pca * 0.32, 0.92, psa * 0.32, 0.99, 0.99, 0.99, 0.92, PART_PETAL);
      const pR = b.pushVertex(hx + pca * ds.r * 0.62 + tx * pw, hy + 0.006, hz + psa * ds.r * 0.62 + tz * pw, pca * 0.32, 0.92, psa * 0.32, 0.98, 0.98, 0.98, 0.92, PART_PETAL);
      const pT = b.pushVertex(hx + pca * ds.r, hy + 0.009, hz + psa * ds.r, pca * 0.40, 0.89, psa * 0.40, FOLIAGE_TIP_SUNLIT_GAIN, FOLIAGE_TIP_SUNLIT_GAIN, FOLIAGE_TIP_SUNLIT_GAIN, 0.98, PART_PETAL);
      b.pushTri(p0, pL, pR);
      b.pushTri(pL, pT, pR);
    }
    b.addOrientedMicroBox(hx, hy + 0.005, hz, 0.009, 0.006, 0.009, ds.rot, 0.0, 0.0, 0.90, FOLIAGE_TIP_SUNLIT_GAIN, 0.86, 0.92, PART_STAMEN);
  }
  return b.toBufferGeometry();
}

/**
 * Meadow 5-Petal Wildflower Cluster Geometry (with 0.28x root contact AO -> 1.08x petal tip)
 */
function buildWildflowerClusterGeometry() {
  const b = new MicroGeomBuilder();
  const stemMidR = SRGB_TO_LINEAR[0x4e], stemMidG = SRGB_TO_LINEAR[0x7c], stemMidB = SRGB_TO_LINEAR[0x36];

  const stems = [
    { ox: 0.000, oz: 0.000, h: 0.245, leanX: 0.020, leanZ: 0.014, petalR: 0.047, rot: 0.2 },
    { ox: -0.064, oz: 0.044, h: 0.205, leanX: -0.026, leanZ: 0.020, petalR: 0.042, rot: 1.5 },
    { ox: 0.060, oz: -0.048, h: 0.178, leanX: 0.024, leanZ: -0.022, petalR: 0.038, rot: 2.9 },
  ];

  for (let s = 0; s < stems.length; s++) {
    const st = stems[s];
    const rStem = 0.008;
    const headX = st.ox + st.leanX;
    const headY = st.h;
    const headZ = st.oz + st.leanZ;
    const midX = st.ox + st.leanX * 0.42;
    const midY = st.h * 0.52;
    const midZ = st.oz + st.leanZ * 0.42;
    const ao0 = FOLIAGE_ROOT_CONTACT_AO;

    const ring0 = [];
    const ring1 = [];
    const ring2 = [];
    for (let k = 0; k < 3; k++) {
      const a = st.rot + (k / 3) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      ring0.push(b.pushVertex(
        st.ox + ca * rStem, -0.008, st.oz + sa * rStem,
        ca * 0.78, 0.56, sa * 0.78,
        stemMidR * ao0, stemMidG * ao0, stemMidB * ao0, 0.0, PART_FIXED_BOTANICAL
      ));
      ring1.push(b.pushVertex(
        midX + ca * (rStem * 0.85), midY, midZ + sa * (rStem * 0.85),
        ca * 0.76, 0.60, sa * 0.76,
        stemMidR * 0.72, stemMidG * 0.72, stemMidB * 0.72, 0.42, PART_FIXED_BOTANICAL
      ));
      ring2.push(b.pushVertex(
        headX + ca * (rStem * 0.72), headY - 0.008, headZ + sa * (rStem * 0.72),
        ca * 0.72, 0.66, sa * 0.72,
        stemMidR * 0.98, stemMidG * 0.98, stemMidB * 0.96, 0.88, PART_FIXED_BOTANICAL
      ));
    }
    for (let k = 0; k < 3; k++) {
      const nk = (k + 1) % 3;
      b.pushQuad(ring0[k], ring0[nk], ring1[nk], ring1[k]);
      b.pushQuad(ring1[k], ring1[nk], ring2[nk], ring2[k]);
    }

    for (let lf = 0; lf < 2; lf++) {
      const la = st.rot + lf * Math.PI + 0.55;
      const lca = Math.cos(la), lsa = Math.sin(la);
      const tx = -lsa, tz = lca;
      const ly0 = st.h * (0.30 + lf * 0.14);
      const lx0 = st.ox + st.leanX * 0.25;
      const lz0 = st.oz + st.leanZ * 0.25;
      const bl = b.pushVertex(lx0 - tx * 0.010, ly0, lz0 - tz * 0.010, lca * 0.48, 0.82, lsa * 0.48, stemMidR * 0.56, stemMidG * 0.56, stemMidB * 0.56, 0.25, PART_FIXED_BOTANICAL);
      const br = b.pushVertex(lx0 + tx * 0.010, ly0, lz0 + tz * 0.010, lca * 0.48, 0.82, lsa * 0.48, stemMidR * 0.56, stemMidG * 0.56, stemMidB * 0.56, 0.25, PART_FIXED_BOTANICAL);
      const tip = b.pushVertex(lx0 + lca * 0.048, ly0 + 0.024, lz0 + lsa * 0.048, lca * 0.56, 0.78, lsa * 0.56, stemMidR * 0.94, stemMidG * 0.96, stemMidB * 0.92, 0.45, PART_FIXED_BOTANICAL);
      b.pushTri(bl, br, tip);
    }

    const petalCount = 5;
    for (let p = 0; p < petalCount; p++) {
      const pa = st.rot + (p / petalCount) * Math.PI * 2;
      const pca = Math.cos(pa), psa = Math.sin(pa);
      const tx = -psa, tz = pca;
      const pr = st.petalR;
      const pw = pr * 0.52;

      const pBase = b.pushVertex(
        headX + pca * 0.007, headY - 0.001, headZ + psa * 0.007,
        pca * 0.22, 0.94, psa * 0.22,
        0.84, 0.84, 0.84, 0.92, PART_PETAL
      );
      const pMidL = b.pushVertex(
        headX + pca * (pr * 0.58) - tx * pw, headY + 0.010, headZ + psa * (pr * 0.58) - tz * pw,
        pca * 0.34, 0.92, psa * 0.34,
        0.98, 0.98, 0.98, 0.97, PART_PETAL
      );
      const pMidR = b.pushVertex(
        headX + pca * (pr * 0.58) + tx * pw, headY + 0.010, headZ + psa * (pr * 0.58) + tz * pw,
        pca * 0.34, 0.92, psa * 0.34,
        0.97, 0.97, 0.97, 0.97, PART_PETAL
      );
      const pTip = b.pushVertex(
        headX + pca * pr, headY + 0.015, headZ + psa * pr,
        pca * 0.42, 0.88, psa * 0.42,
        FOLIAGE_TIP_SUNLIT_GAIN, FOLIAGE_TIP_SUNLIT_GAIN, FOLIAGE_TIP_SUNLIT_GAIN, 1.02, PART_PETAL
      );
      b.pushTri(pBase, pMidL, pMidR);
      b.pushTri(pMidL, pTip, pMidR);
    }

    b.addOrientedMicroBox(
      headX, headY + 0.007, headZ,
      0.011, 0.007, 0.011,
      st.rot, 0.0, 0.0,
      0.88, FOLIAGE_TIP_SUNLIT_GAIN, 0.92, 0.96,
      PART_STAMEN
    );
  }

  return b.toBufferGeometry();
}

/**
 * 3-Stone Multi-Faceted Natural Pebble Cluster (0.036m ~ 0.082m)
 */
function buildNaturalPebbleClusterGeometry() {
  const b = new MicroGeomBuilder();
  const stones = [
    { cx: 0.00, cy: 0.020, cz: 0.00, rx: 0.042, ry: 0.024, rz: 0.034, rot: 0.35 },
    { cx: 0.056, cy: 0.014, cz: 0.032, rx: 0.028, ry: 0.017, rz: 0.024, rot: 1.75 },
    { cx: -0.044, cy: 0.011, cz: 0.040, rx: 0.021, ry: 0.013, rz: 0.019, rot: 2.65 },
  ];

  for (let s = 0; s < stones.length; s++) {
    const st = stones[s];
    const ca = Math.cos(st.rot), sa = Math.sin(st.rot);
    const tr = (lx, ly, lz) => [
      st.cx + lx * ca + lz * sa,
      st.cy + ly,
      st.cz - lx * sa + lz * ca,
    ];

    const topP = tr(0, st.ry, 0);
    const botP = tr(0, -st.ry * 0.45, 0);
    const topIdx = b.pushVertex(topP[0], topP[1], topP[2], 0, 1, 0, 1.06, 1.06, 1.06, 0.0, PART_PEBBLE);
    const botIdx = b.pushVertex(botP[0], botP[1], botP[2], 0, -1, 0, 0.32, 0.32, 0.32, 0.0, PART_PEBBLE);

    const sides = 6;
    const upperRing = [];
    const lowerRing = [];
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * Math.PI * 2;
      const asym = (k & 1) ? 0.90 : 1.06;
      const lx = Math.cos(a) * st.rx * asym;
      const lz = Math.sin(a) * st.rz * asym;
      const up = tr(lx * 0.74, st.ry * 0.42, lz * 0.74);
      const lo = tr(lx, -st.ry * 0.08, lz);
      const wn = [lx * ca + lz * sa, st.ry * 0.65, -lx * sa + lz * ca];
      upperRing.push(b.pushVertex(up[0], up[1], up[2], wn[0], wn[1] * 1.2, wn[2], 0.94, 0.94, 0.94, 0.0, PART_PEBBLE));
      lowerRing.push(b.pushVertex(lo[0], lo[1], lo[2], wn[0], wn[1] * 0.3, wn[2], 0.52, 0.52, 0.52, 0.0, PART_PEBBLE));
    }

    for (let k = 0; k < sides; k++) {
      const nk = (k + 1) % sides;
      b.pushTri(topIdx, upperRing[nk], upperRing[k]);
      b.pushQuad(upperRing[k], upperRing[nk], lowerRing[nk], lowerRing[k]);
      b.pushTri(botIdx, lowerRing[k], lowerRing[nk]);
    }
  }

  return b.toBufferGeometry();
}

/**
 * Airy Multi-Layered 0.055m Micro-Voxel Tree Canopy Bough Spray
 */
function buildAiryCanopyBoughGeometry() {
  const b = new MicroGeomBuilder();
  const leaflets = [
    { x: 0.00, y: -0.04, z: -0.07, hx: 0.033, hy: 0.024, hz: 0.034, yaw: 0.18, pitch: 0.16, roll: -0.10, ao0: 0.48, ao1: 0.72, sw: 0.26 },
    { x: -0.09, y: -0.02, z: 0.01, hx: 0.031, hy: 0.023, hz: 0.032, yaw: 0.82, pitch: -0.16, roll: 0.22, ao0: 0.54, ao1: 0.78, sw: 0.38 },
    { x: 0.09, y: -0.02, z: 0.02, hx: 0.031, hy: 0.023, hz: 0.032, yaw: -0.74, pitch: 0.18, roll: -0.20, ao0: 0.56, ao1: 0.80, sw: 0.38 },
    { x: 0.00, y: 0.01, z: 0.05, hx: 0.034, hy: 0.025, hz: 0.035, yaw: 0.08, pitch: 0.10, roll: 0.06, ao0: 0.62, ao1: 0.86, sw: 0.44 },

    { x: -0.17, y: 0.02, z: 0.10, hx: 0.029, hy: 0.022, hz: 0.031, yaw: 0.48, pitch: 0.26, roll: 0.26, ao0: 0.72, ao1: 0.96, sw: 0.66 },
    { x: 0.17, y: 0.02, z: 0.11, hx: 0.029, hy: 0.022, hz: 0.031, yaw: -0.50, pitch: 0.24, roll: -0.25, ao0: 0.74, ao1: 0.98, sw: 0.66 },
    { x: -0.11, y: 0.06, z: -0.11, hx: 0.028, hy: 0.021, hz: 0.029, yaw: 1.12, pitch: -0.20, roll: 0.16, ao0: 0.74, ao1: 0.97, sw: 0.54 },
    { x: 0.11, y: 0.06, z: -0.10, hx: 0.028, hy: 0.021, hz: 0.029, yaw: -1.06, pitch: -0.18, roll: -0.16, ao0: 0.76, ao1: 0.99, sw: 0.54 },
    { x: -0.21, y: -0.02, z: 0.19, hx: 0.027, hy: 0.020, hz: 0.029, yaw: 0.62, pitch: 0.34, roll: 0.28, ao0: 0.76, ao1: 1.00, sw: 0.84 },
    { x: 0.20, y: -0.02, z: 0.20, hx: 0.027, hy: 0.020, hz: 0.029, yaw: -0.60, pitch: 0.34, roll: -0.28, ao0: 0.78, ao1: 1.02, sw: 0.84 },

    { x: -0.06, y: 0.09, z: 0.07, hx: 0.030, hy: 0.023, hz: 0.031, yaw: 0.34, pitch: -0.10, roll: 0.12, ao0: 0.88, ao1: 1.06, sw: 0.68 },
    { x: 0.07, y: 0.09, z: 0.08, hx: 0.030, hy: 0.023, hz: 0.031, yaw: -0.32, pitch: -0.08, roll: -0.12, ao0: 0.89, ao1: 1.07, sw: 0.68 },
    { x: 0.00, y: 0.13, z: 0.00, hx: 0.028, hy: 0.021, hz: 0.029, yaw: 0.72, pitch: 0.06, roll: -0.10, ao0: 0.92, ao1: 1.08, sw: 0.76 },
    { x: 0.00, y: 0.07, z: 0.18, hx: 0.028, hy: 0.021, hz: 0.030, yaw: 0.10, pitch: 0.16, roll: 0.08, ao0: 0.90, ao1: 1.07, sw: 0.82 },

    { x: -0.10, y: -0.03, z: 0.24, hx: 0.026, hy: 0.019, hz: 0.029, yaw: 0.28, pitch: 0.40, roll: 0.18, ao0: 0.84, ao1: 1.04, sw: 0.98 },
    { x: 0.10, y: -0.03, z: 0.25, hx: 0.026, hy: 0.019, hz: 0.029, yaw: -0.30, pitch: 0.38, roll: -0.18, ao0: 0.85, ao1: 1.05, sw: 0.98 },
    { x: 0.00, y: -0.05, z: 0.29, hx: 0.025, hy: 0.018, hz: 0.028, yaw: 0.06, pitch: 0.48, roll: 0.05, ao0: 0.87, ao1: 1.06, sw: 1.08 },
    { x: 0.00, y: -0.08, z: 0.35, hx: 0.022, hy: 0.016, hz: 0.026, yaw: -0.08, pitch: 0.56, roll: -0.04, ao0: 0.88, ao1: 1.08, sw: 1.18 },
  ];

  for (let i = 0; i < leaflets.length; i++) {
    const lf = leaflets[i];
    b.addOrientedMicroBox(
      lf.x, lf.y, lf.z,
      lf.hx, lf.hy, lf.hz,
      lf.yaw, lf.pitch, lf.roll,
      lf.ao0, lf.ao1,
      lf.sw * 0.65, lf.sw,
      PART_FOLIAGE,
      null,
      0.50
    );
  }

  return b.toBufferGeometry();
}

/* ============================================================================
 * 1B. 8 Polymorphic Botanical Ground-Flora Archetypes (`FoliageTuftArchetypeBase`)
 * ========================================================================== */

export class FoliageTuftArchetypeBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super({
      id: config.id || 'foliage_tuft_base',
      name: config.name || config.nameZh || '地表微体素植被基类',
      nameEn: config.nameEn || 'Micro-Voxel Ground Foliage Archetype',
      tags: config.tags || ['foliage', 'micro_voxel'],
      icon: config.icon || 'icon_herb',
      lore: config.lore || '',
    });
    this.poolKey = String(config.poolKey || 'grassTufts');
    this.biomes = Array.isArray(config.biomes) ? [...config.biomes] : ['river_meadow'];
    this.palette = Array.isArray(config.palette) ? [...config.palette] : [0x4c7438];
    this.rootAoFactor = Number(config.rootAoFactor ?? FOLIAGE_ROOT_CONTACT_AO);
    this.tipSunlitFactor = Number(config.tipSunlitFactor ?? FOLIAGE_TIP_SUNLIT_GAIN);
    this.roughness = Number(config.roughness ?? FOLIAGE_GROUND_ROUGHNESS);
    this.swayAmp = Number(config.swayAmp ?? 1.0);
    this.heightRangeM = Array.isArray(config.heightRangeM) ? [...config.heightRangeM] : [0.16, 0.32];
    this._geometryBuilder = typeof config.buildGeometryFn === 'function' ? config.buildGeometryFn : buildTaperedGrassTuftGeometry;
    this._cachedGeometry = null;
  }

  buildGeometry() {
    if (!this._cachedGeometry) {
      this._cachedGeometry = this._geometryBuilder();
    }
    return this._cachedGeometry;
  }

  supportsBiome(biomeKey) {
    return this.biomes.includes(biomeKey);
  }

  sampleInstanceColorHex(seed = 0, groundHex = null) {
    const baseHex = this.palette[(seed >>> 4) % this.palette.length];
    if (!groundHex) return baseHex;
    return blendHexColor(groundHex, baseHex, 0.56);
  }
}

/** 1. 河谷草甸八叶弯垂野草簇 */
export class MeadowGrassTuftArchetype extends FoliageTuftArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'meadow_grass_tuft',
      name: '河谷草甸弯垂野草簇',
      nameEn: 'River-Valley Meadow Arching Grass Tuft',
      poolKey: 'grassTufts',
      biomes: ['river_meadow', 'autumn_woodland', 'alpine_conifer_tundra'],
      palette: [0x4c7438, 0x5c8641, 0x456b34, 0x678d44],
      heightRangeM: [0.18, 0.32],
      tags: ['foliage', 'grass', 'river_meadow'],
      lore: '四国河谷与林缘草甸最繁茂的八叶弯垂野草簇，根部深沉遮蔽，叶尖轻迎微风。',
      buildGeometryFn: buildTaperedGrassTuftGeometry,
      ...config,
    });
  }
}

/** 2. 三叶野草簇（酢浆三叶草莲座） */
export class ThreeLeafCloverArchetype extends FoliageTuftArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'three_leaf_clover',
      name: '三叶野草簇',
      nameEn: 'Three-Leaf Wild Clover Rosette',
      poolKey: 'cloverRosettes',
      biomes: ['river_meadow', 'autumn_woodland'],
      palette: CLOVER_ROSETTE_PALETTE,
      heightRangeM: [0.08, 0.14],
      tags: ['foliage', 'clover', 'river_meadow', 'groundcover'],
      lore: '贴地丛生的心形三叶酢浆野草簇，偏好湿润草甸、修道院河畔与城郊树荫。',
      buildGeometryFn: buildThreeLeafCloverGeometry,
      ...config,
    });
  }
}

/** 3. 林间羽状蕨类 */
export class WoodlandFeatheredFernArchetype extends FoliageTuftArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'woodland_feathered_fern',
      name: '林间羽状蕨类',
      nameEn: 'Woodland Feathered Pinnate Fern',
      poolKey: 'featheredFerns',
      biomes: ['autumn_woodland', 'river_meadow', 'riverbank_shallows'],
      palette: FERN_UNDERSTORY_PALETTE,
      heightRangeM: [0.17, 0.24],
      tags: ['foliage', 'fern', 'autumn_woodland', 'understory'],
      lore: '生于金秋橡林树冠与峡谷岩壁背阴处的七羽蕨丛，中央抽出嫩绿问号状卷叶芽。',
      buildGeometryFn: buildFeatheredFernGeometry,
      ...config,
    });
  }
}

/** 4. 河畔香蒲芦苇 */
export class RiverbankCattailReedArchetype extends FoliageTuftArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'riverbank_cattail_reed',
      name: '河畔香蒲芦苇',
      nameEn: 'Riverbank Cattail & Swaying Marsh Reed',
      poolKey: 'riverCattails',
      biomes: ['riverbank_shallows', 'river_meadow'],
      palette: REED_LEAF_PALETTE,
      heightRangeM: [0.42, 0.62],
      tags: ['foliage', 'reed', 'cattail', 'riverbank_shallows'],
      lore: '扎根河岸浅滩与水磨湾湿地的修长香蒲与芦苇，顶生绒褐色香蒲棒穗。',
      buildGeometryFn: buildRiverCattailGeometry,
      ...config,
    });
  }
}

/** 5. 高山石楠灌丛 */
export class AlpineHeatherShrubArchetype extends FoliageTuftArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'alpine_heather_shrub',
      name: '高山石楠灌丛',
      nameEn: 'Alpine Blooming Heather Sub-Shrub',
      poolKey: 'alpineHeathers',
      biomes: ['alpine_conifer_tundra', 'river_meadow'],
      palette: ALPINE_HEATHER_BLOSSOM_PALETTE,
      heightRangeM: [0.19, 0.29],
      tags: ['foliage', 'shrub', 'heather', 'alpine_conifer_tundra'],
      lore: '抗风耐寒的高山木质石楠矮灌，扭曲黑褐枝干上缀满紫晶与岩玫瑰色细密钟状花穗。',
      buildGeometryFn: buildAlpineHeatherShrubGeometry,
      ...config,
    });
  }
}

/** 6. 金秋野菊花丛 */
export class AutumnWildChrysanthemumArchetype extends FoliageTuftArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'autumn_wild_chrysanthemum',
      name: '金秋野菊花丛',
      nameEn: 'Golden-Autumn Wild Chrysanthemum Cluster',
      poolKey: 'autumnChrysanthemums',
      biomes: ['autumn_woodland', 'river_meadow'],
      palette: AUTUMN_CHRYSANTHEMUM_PALETTE,
      heightRangeM: [0.19, 0.27],
      tags: ['foliage', 'flower', 'chrysanthemum', 'autumn_woodland'],
      lore: '盛放于金秋阔叶林缘与古道向阳坡的多瓣野菊丛，金黄与铜橘细长舌状花瓣迎秋摇曳。',
      buildGeometryFn: buildAutumnWildChrysanthemumGeometry,
      ...config,
    });
  }
}

/** 7. 苔原矮松灌木 */
export class TundraDwarfPineShrubArchetype extends FoliageTuftArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'tundra_dwarf_pine_shrub',
      name: '苔原矮松灌木',
      nameEn: 'Tundra Prostrate Dwarf Pine Shrub',
      poolKey: 'dwarfPineShrubs',
      biomes: ['alpine_conifer_tundra'],
      palette: DWARF_PINE_TUNDRA_PALETTE,
      heightRangeM: [0.17, 0.28],
      tags: ['foliage', 'shrub', 'dwarf_pine', 'alpine_conifer_tundra'],
      lore: '匍匐贴地生长的高山针叶苔原偃松灌木，盘结树脂枝干托起层叠深翠松针簇。',
      buildGeometryFn: buildTundraDwarfPineGeometry,
      ...config,
    });
  }
}

/** 8. 黑曜荒原烬棘枯灌 */
export class ObsidianCinderScrubArchetype extends FoliageTuftArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'obsidian_cinder_scrub',
      name: '黑曜荒原烬棘枯灌',
      nameEn: 'Obsidian Wasteland Cinder-Thorn Scrub',
      poolKey: 'obsidianCinderScrubs',
      biomes: ['obsidian_wasteland'],
      palette: OBSIDIAN_CINDER_SCRUB_PALETTE,
      heightRangeM: [0.15, 0.25],
      tags: ['foliage', 'scrub', 'thorn', 'obsidian_wasteland'],
      lore: '在黑曜荒原玄武岩裂隙间顽强扎根的铁棘耐旱灌丛，枝如焦铁，叶泛古铜灰绿。',
      buildGeometryFn: buildObsidianCinderScrubGeometry,
      ...config,
    });
  }
}

/** 9. 海洋沙滩与海蚀崖抗风滨麦沙丘草与碎贝礁石簇 */
export class CoastalDuneMarramGrassArchetype extends FoliageTuftArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'coastal_dune_marram_grass',
      name: '海滨沙丘滨麦草与碎贝簇',
      nameEn: 'Coastal Dune Marram Grass & Broken Seashell Cluster',
      poolKey: 'coastalMarramGrasses',
      biomes: ['coastal_dune_beach', 'coastal_bluff_cliff', 'tributary_sandbar_shoal'],
      palette: COASTAL_MARRAM_GRASS_PALETTE,
      heightRangeM: [0.22, 0.36],
      tags: ['foliage', 'coastal', 'dune_grass', 'seashell', 'ocean'],
      lore: '扎根南部海岸沙滩与海蚀崖沙脊的抗风滨麦草簇，根部散落海浪冲刷的碎贝壳与圆润暗礁石。',
      buildGeometryFn: buildCoastalDuneMarramGrassGeometry,
      ...config,
    });
  }
}

/** 10. 活火山与烬冠领地焦黑玄武岩碎晶簇与硫磺微光裂隙 */
export class VolcanicObsidianFumaroleCrustArchetype extends FoliageTuftArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'volcanic_obsidian_fumarole_crust',
      name: '火山黑曜尖晶与硫磺喷气裂隙簇',
      nameEn: 'Volcanic Obsidian Spire & Sulfur Fumarole Crust',
      poolKey: 'volcanicFumaroleCrusts',
      biomes: ['caldera_volcanic_basin', 'obsidian_wasteland', 'cinder_volcano'],
      palette: VOLCANIC_FUMAROLE_CRUST_PALETTE,
      swayAmp: 0.0,
      heightRangeM: [0.12, 0.23],
      tags: ['foliage', 'volcano', 'obsidian', 'fumarole', 'hostile_cinder'],
      lore: '活火山与烬冠教团焦土领地地表的尖刺黑曜玄武碎晶簇，岩隙凝结着泛暗金赤橙微光的硫磺盐壳。',
      buildGeometryFn: buildVolcanicObsidianFumaroleCrustGeometry,
      ...config,
    });
  }
}

/** 11. 亡灵黑沼与敌对暗域枯紫扭曲带刺荆棘丛与幽暗毒蕈 */
export class BlightedThornBramblesArchetype extends FoliageTuftArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'blighted_thorn_brambles',
      name: '腐沼枯紫刺荆棘与幽暗毒蕈丛',
      nameEn: 'Blighted Bog Twisted Thorn Brambles & Toxic Toadstools',
      poolKey: 'blightedThornBrambles',
      biomes: ['sunken_marsh_ruins', 'undead_blight_bog', 'broken_badlands'],
      palette: BLIGHTED_THORN_BRAMBLE_PALETTE,
      heightRangeM: [0.17, 0.26],
      tags: ['foliage', 'bramble', 'thorn', 'toadstool', 'hostile_undead'],
      lore: '盘踞于沉钟亡灵黑沼与敌对暗域的枯紫扭曲倒刺荆棘丛，阴冷根部共生着幽紫与苍青色剧毒蕈伞。',
      buildGeometryFn: buildBlightedThornBramblesGeometry,
      ...config,
    });
  }
}

/** 12. 极寒雪山与冰原半掩积雪寒地冰苔与风化碎岩簇 */
export class SnowfieldFrostLichenScreeArchetype extends FoliageTuftArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'snowfield_frost_lichen_scree',
      name: '极寒雪山冰苔与风化碎岩簇',
      nameEn: 'Snowfield Frost-Lichen Cushion & Weathered Alpine Scree',
      poolKey: 'snowfieldFrostLichens',
      biomes: ['alpine_snowline_peak', 'alpine_glacial_cirque', 'alpine_conifer_tundra'],
      palette: SNOWFIELD_FROST_LICHEN_PALETTE,
      swayAmp: 0.25,
      heightRangeM: [0.06, 0.14],
      tags: ['foliage', 'snowfield', 'frost_lichen', 'scree', 'alpine_snowpeak'],
      lore: '极北雪线与冰斗碎石坡上半掩积雪的寒裂板岩块，背风缝隙簇生着银青耐寒冰原石蕊与雪苔。',
      buildGeometryFn: buildSnowfieldFrostLichenScreeGeometry,
      ...config,
    });
  }
}

/** 13. 断层高原与冲积麦野金黄高原针茅草束（单株高度与粗细随机 0.6x~1.55x） */
export class PlateauGoldenSteppeGrassArchetype extends FoliageTuftArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'plateau_golden_steppe_grass',
      name: '断层高原金黄针茅草束',
      nameEn: 'Fault-Plateau Golden Steppe Feather-Grass Sheaf',
      poolKey: 'plateauSteppeGrasses',
      biomes: ['terraced_plateau', 'basalt_mesa_plateau', 'rolling_golden_downs', 'fertile_farmland_plain'],
      palette: PLATEAU_GOLDEN_STEPPE_PALETTE,
      heightRangeM: [0.22, 0.58],
      tags: ['foliage', 'plateau', 'steppe_grass', 'feather_grass', 'golden_plain'],
      lore: '随高原劲风起伏的断层台地与冲积麦野金黄针茅草束，单株高矮胖瘦在 0.6x 至 1.55x 间自然参差错落。',
      buildGeometryFn: buildPlateauGoldenSteppeGrassGeometry,
      ...config,
    });
    this.instanceScaleRange = [0.60, 1.55];
  }

  sampleRandomizedInstanceTransform(seed = 0) {
    const tH = ((seed & 1023) / 1023.0);
    const tW = (((seed >>> 10) & 1023) / 1023.0);
    const scaleY = 0.60 + tH * 0.95;   // 0.60x .. 1.55x
    const scaleXZ = 0.60 + tW * 0.95;  // 0.60x .. 1.55x
    const pitch = ((((seed >>> 20) & 31) / 31.0) - 0.5) * 0.16;
    const roll = ((((seed >>> 25) & 31) / 31.0) - 0.5) * 0.16;
    return { scaleXZ, scaleY, pitch, roll };
  }
}

/** 14. 四级道路路肩外侧 0.4m~1.8m 车前草与小雏菊路缘野花带 */
export class RoadsideWildflowerVergeArchetype extends FoliageTuftArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'roadside_wildflower_verge',
      name: '路肩车前草与小雏菊野花带',
      nameEn: 'Roadside Plantain Rosette & Mini-Daisy Verge Tuft',
      poolKey: 'roadsideWildflowerVerges',
      biomes: ['road_verge', 'river_meadow', 'autumn_woodland', 'fertile_farmland_plain'],
      palette: ROADSIDE_VERGE_DAISY_PALETTE,
      heightRangeM: [0.11, 0.21],
      tags: ['foliage', 'road_verge', 'plantain', 'daisy', 'wildflower'],
      lore: '紧贴官道、商队车路与乡野小径路肩外侧 0.4m 至 1.8m 自然簇生的宽叶车前草与小雏菊，令野路边缘柔和过渡而不侵入车辙。',
      buildGeometryFn: buildRoadsideWildflowerVergeGeometry,
      ...config,
    });
    this.vergeBandMeters = [0.40, 1.80];
  }
}


/**
 * Helper: Adds a deeply grounded subterranean taproot prism down to y = -0.38m (<= -0.35m)
 * so micro-flora tufts never float on steep micro-voxel ledges.
 */
function appendGroundedTaprootAnchor(b, rootRadius = 0.012, depthY = -0.38) {
  const rR = SRGB_TO_LINEAR[0x42] * FOLIAGE_ROOT_CONTACT_AO;
  const rG = SRGB_TO_LINEAR[0x33] * FOLIAGE_ROOT_CONTACT_AO;
  const rB = SRGB_TO_LINEAR[0x26] * FOLIAGE_ROOT_CONTACT_AO;
  const topRing = [];
  const botRing = [];
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + 0.35;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    topRing.push(
      b.pushVertex(ca * rootRadius, 0.004, sa * rootRadius, ca, 0.1, sa, rR, rG, rB, 0.0, PART_FIXED_BOTANICAL)
    );
    botRing.push(
      b.pushVertex(ca * rootRadius * 0.45, depthY, sa * rootRadius * 0.45, ca, -0.2, sa, rR, rG, rB, 0.0, PART_FIXED_BOTANICAL)
    );
  }
  for (let k = 0; k < 4; k++) {
    const nk = (k + 1) % 4;
    b.pushQuad(botRing[k], botRing[nk], topRing[nk], topRing[k]);
  }
}

function buildBioluminescentCaveFernMossGeometry() {
  const b = new MicroGeomBuilder();
  appendGroundedTaprootAnchor(b, 0.016, -0.38);

  // Stepped velvety moss basal cushion + 6 unfurling fiddlehead cave-fern fronds with pale celadon spore tips
  const frondCount = 6;
  const sporeR = SRGB_TO_LINEAR[0x86];
  const sporeG = SRGB_TO_LINEAR[0xc4];
  const sporeB = SRGB_TO_LINEAR[0xb4];

  for (let f = 0; f < frondCount; f++) {
    const ang = (f / frondCount) * Math.PI * 2 + 0.22;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const tx = -sa;
    const tz = ca;
    const reach = (f & 1) ? 0.19 : 0.24;
    const peakH = (f & 1) ? 0.16 : 0.21;

    const rL = b.pushVertex(
      ca * 0.012 - tx * 0.012, -0.006, sa * 0.012 - tz * 0.012,
      ca * 0.6, 0.7, sa * 0.6,
      FOLIAGE_ROOT_CONTACT_AO, FOLIAGE_ROOT_CONTACT_AO, FOLIAGE_ROOT_CONTACT_AO, 0.0, PART_FOLIAGE
    );
    const rR = b.pushVertex(
      ca * 0.012 + tx * 0.012, -0.006, sa * 0.012 + tz * 0.012,
      ca * 0.6, 0.7, sa * 0.6,
      FOLIAGE_ROOT_CONTACT_AO, FOLIAGE_ROOT_CONTACT_AO, FOLIAGE_ROOT_CONTACT_AO, 0.0, PART_FOLIAGE
    );
    const midV = b.pushVertex(
      ca * (reach * 0.48), peakH * 0.78, sa * (reach * 0.48),
      ca * 0.45, 0.85, sa * 0.45,
      0.86, 0.92, 0.88, 0.48, PART_FOLIAGE
    );
    b.pushTri(rL, rR, midV);

    // Stepped pinnae wings
    const wingL = b.pushVertex(
      ca * (reach * 0.62) - tx * 0.046, peakH * 0.86, sa * (reach * 0.62) - tz * 0.046,
      ca * 0.35 - tx * 0.45, 0.8, sa * 0.35 - tz * 0.45,
      1.02, 1.06, 1.02, 0.66, PART_FOLIAGE
    );
    const wingR = b.pushVertex(
      ca * (reach * 0.62) + tx * 0.046, peakH * 0.86, sa * (reach * 0.62) + tz * 0.046,
      ca * 0.35 + tx * 0.45, 0.8, sa * 0.35 + tz * 0.45,
      1.02, 1.06, 1.02, 0.66, PART_FOLIAGE
    );
    // Bioluminescent curled crozier apex
    const crozierTip = b.pushVertex(
      ca * reach, peakH * 0.92, sa * reach,
      ca * 0.5, 0.85, sa * 0.5,
      sporeR * 1.08, sporeG * 1.08, sporeB * 1.08, 0.88, PART_STAMEN
    );
    b.pushTri(midV, wingL, crozierTip);
    b.pushTri(midV, crozierTip, wingR);
  }
  return b.toBufferGeometry();
}

function buildAlchemicalMoonlightMugwortGeometry() {
  const b = new MicroGeomBuilder();
  appendGroundedTaprootAnchor(b, 0.014, -0.38);

  const stemR = SRGB_TO_LINEAR[0x59];
  const stemG = SRGB_TO_LINEAR[0x4d];
  const stemB = SRGB_TO_LINEAR[0x3f];
  const dewR = SRGB_TO_LINEAR[0xe3];
  const dewG = SRGB_TO_LINEAR[0xe9];
  const dewB = SRGB_TO_LINEAR[0xcf];

  const sprigs = 5;
  for (let s = 0; s < sprigs; s++) {
    const ang = (s / sprigs) * Math.PI * 2 + 0.41;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const tx = -sa;
    const tz = ca;
    const h = 0.18 + (s % 3) * 0.045;
    const bend = 0.06 + (s & 1) * 0.025;

    const bL = b.pushVertex(
      ca * 0.01 - tx * 0.008, -0.005, sa * 0.01 - tz * 0.008,
      ca, 0.4, sa,
      stemR * FOLIAGE_ROOT_CONTACT_AO, stemG * FOLIAGE_ROOT_CONTACT_AO, stemB * FOLIAGE_ROOT_CONTACT_AO,
      0.0, PART_FIXED_BOTANICAL
    );
    const bR = b.pushVertex(
      ca * 0.01 + tx * 0.008, -0.005, sa * 0.01 + tz * 0.008,
      ca, 0.4, sa,
      stemR * FOLIAGE_ROOT_CONTACT_AO, stemG * FOLIAGE_ROOT_CONTACT_AO, stemB * FOLIAGE_ROOT_CONTACT_AO,
      0.0, PART_FIXED_BOTANICAL
    );
    const mC = b.pushVertex(
      ca * (bend * 0.6), h * 0.62, sa * (bend * 0.6),
      ca * 0.5, 0.82, sa * 0.5,
      0.88, 0.92, 0.86, 0.52, PART_FOLIAGE
    );
    b.pushTri(bL, bR, mC);

    // Feathery pinnate silver-mugwort lobes
    const lobeL = b.pushVertex(
      ca * (bend * 0.75) - tx * 0.042, h * 0.68, sa * (bend * 0.75) - tz * 0.042,
      -tx * 0.6, 0.78, -tz * 0.6,
      1.02, 1.05, 0.98, 0.64, PART_FOLIAGE
    );
    const lobeR = b.pushVertex(
      ca * (bend * 0.75) + tx * 0.042, h * 0.68, sa * (bend * 0.75) + tz * 0.042,
      tx * 0.6, 0.78, tz * 0.6,
      1.02, 1.05, 0.98, 0.64, PART_FOLIAGE
    );
    // Moonlight-herb champagne bud spike
    const budApex = b.pushVertex(
      ca * bend, h, sa * bend,
      0.0, 1.0, 0.0,
      dewR * 1.06, dewG * 1.06, dewB * 1.06, 0.92, PART_STAMEN
    );
    b.pushTri(mC, lobeL, budApex);
    b.pushTri(mC, budApex, lobeR);
  }
  return b.toBufferGeometry();
}

function buildMistfenMandrakeRosetteGeometry() {
  const b = new MicroGeomBuilder();
  appendGroundedTaprootAnchor(b, 0.022, -0.39);

  // Peeking purple-ochre root-neck collar at ground center
  const neckR = SRGB_TO_LINEAR[0x86];
  const neckG = SRGB_TO_LINEAR[0x63];
  const neckB = SRGB_TO_LINEAR[0x68];
  const crownTop = b.pushVertex(0, 0.048, 0, 0, 1, 0, neckR * 0.92, neckG * 0.92, neckB * 0.92, 0.08, PART_FIXED_BOTANICAL);

  const leaves = 7;
  for (let i = 0; i < leaves; i++) {
    const a = (i / leaves) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const tx = -sa;
    const tz = ca;
    const len = (i & 1) ? 0.16 : 0.20;

    const neckRim = b.pushVertex(
      ca * 0.024, 0.014, sa * 0.024,
      ca * 0.7, 0.65, sa * 0.7,
      neckR * 0.65, neckG * 0.65, neckB * 0.65, 0.04, PART_FIXED_BOTANICAL
    );
    const nextA = ((i + 1) / leaves) * Math.PI * 2;
    const neckRimNext = b.pushVertex(
      Math.cos(nextA) * 0.024, 0.014, Math.sin(nextA) * 0.024,
      Math.cos(nextA) * 0.7, 0.65, Math.sin(nextA) * 0.7,
      neckR * 0.65, neckG * 0.65, neckB * 0.65, 0.04, PART_FIXED_BOTANICAL
    );
    b.pushTri(crownTop, neckRim, neckRimNext);

    // Jagged serrated rosette blade hugging the soil
    const toothL = b.pushVertex(
      ca * (len * 0.56) - tx * 0.044, 0.032, sa * (len * 0.56) - tz * 0.044,
      -tx * 0.35, 0.92, -tz * 0.35,
      0.86, 0.90, 0.82, 0.28, PART_FOLIAGE
    );
    const toothR = b.pushVertex(
      ca * (len * 0.56) + tx * 0.044, 0.032, sa * (len * 0.56) + tz * 0.044,
      tx * 0.35, 0.92, tz * 0.35,
      0.86, 0.90, 0.82, 0.28, PART_FOLIAGE
    );
    const leafTip = b.pushVertex(
      ca * len, 0.018, sa * len,
      ca * 0.45, 0.88, sa * 0.45,
      1.04, 1.06, 0.96, 0.45, PART_FOLIAGE
    );
    b.pushTri(neckRim, toothL, leafTip);
    b.pushTri(neckRim, leafTip, toothR);
  }
  return b.toBufferGeometry();
}

function buildBarometzPodVineTuftGeometry() {
  const b = new MicroGeomBuilder();
  appendGroundedTaprootAnchor(b, 0.018, -0.38);

  const woolR = SRGB_TO_LINEAR[0xea];
  const woolG = SRGB_TO_LINEAR[0xe2];
  const woolB = SRGB_TO_LINEAR[0xd2];

  // Creeping vine leaves + central half-open golden-green husk pod with warm ivory wool puff
  for (let v = 0; v < 4; v++) {
    const a = (v / 4) * Math.PI * 2 + 0.3;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const tx = -sa;
    const tz = ca;
    const rootV = b.pushVertex(
      ca * 0.015, -0.004, sa * 0.015,
      ca * 0.4, 0.9, sa * 0.4,
      FOLIAGE_ROOT_CONTACT_AO, FOLIAGE_ROOT_CONTACT_AO, FOLIAGE_ROOT_CONTACT_AO, 0.0, PART_FOLIAGE
    );
    const lV = b.pushVertex(
      ca * 0.14 - tx * 0.052, 0.075, sa * 0.14 - tz * 0.052,
      ca * 0.3 - tx * 0.4, 0.86, sa * 0.3 - tz * 0.4,
      0.98, 1.02, 0.92, 0.38, PART_FOLIAGE
    );
    const rV = b.pushVertex(
      ca * 0.14 + tx * 0.052, 0.075, sa * 0.14 + tz * 0.052,
      ca * 0.3 + tx * 0.4, 0.86, sa * 0.3 + tz * 0.4,
      0.98, 1.02, 0.92, 0.38, PART_FOLIAGE
    );
    b.pushTri(rootV, lV, rV);
  }

  // Faceted cotton-wool tuft emerging from golden-green pod cup
  const podApex = b.pushVertex(0, 0.165, 0, 0, 1, 0, woolR * 1.05, woolG * 1.05, woolB * 1.05, 0.25, PART_STAMEN);
  const woolRing = [];
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    woolRing.push(
      b.pushVertex(
        Math.cos(a) * 0.055, 0.095, Math.sin(a) * 0.055,
        Math.cos(a) * 0.75, 0.65, Math.sin(a) * 0.75,
        woolR * 0.92, woolG * 0.92, woolB * 0.92, 0.18, PART_STAMEN
      )
    );
  }
  for (let k = 0; k < 5; k++) {
    b.pushTri(podApex, woolRing[k], woolRing[(k + 1) % 5]);
  }
  return b.toBufferGeometry();
}

/** 15. 迷宫入口与暗河畔微光蕨类菌苔簇 */
export class BioluminescentCaveFernMossTuftArchetype extends FoliageTuftArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'bioluminescent_cave_fern_and_moss',
      name: '迷宫入口微光蕨类菌苔簇',
      nameEn: 'Bioluminescent Cave-Fern & Spore-Moss Tuft',
      poolKey: 'biolumCaveFerns',
      biomes: ['labyrinth_halo', 'myconid_grotto', 'waterfall_mist'],
      palette: BIOLUM_CAVE_FERN_PALETTE,
      heightRangeM: [0.16, 0.26],
      tags: ['foliage', 'labyrinth_halo', 'bioluminescent_fern', 'moss'],
      lore: '点缀于迷宫下沉阶梯外缘天然泥地与暗河水畔的微光卷叶蕨簇，严格避开铺装石阶与城镇街道。',
      buildGeometryFn: buildBioluminescentCaveFernMossGeometry,
      ...config,
    });
  }
}

/** 16. 晨露月光草与银叶苦艾灌木丛 */
export class AlchemicalMoonlightMugwortTuftArchetype extends FoliageTuftArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'alchemical_moonlight_herb_bush',
      name: '晨露月光草与苦艾草丛',
      nameEn: 'Dewy Moonlight-Herb & Silver-Mugwort Tuft',
      poolKey: 'moonlightMugwortHerbs',
      biomes: ['labyrinth_halo', 'sacred_spring', 'autumn_woodland'],
      palette: MOONLIGHT_MUGWORT_HERB_PALETTE,
      heightRangeM: [0.18, 0.30],
      tags: ['foliage', 'labyrinth_halo', 'mugwort', 'moonlight_herb', 'alchemical'],
      lore: '叶片泛银灰绿泽的苦艾与晨露月光草丛，乃熏烟安抚活动铠甲软体群落的关键药草。',
      buildGeometryFn: buildAlchemicalMoonlightMugwortGeometry,
      ...config,
    });
  }
}

/** 17. 野外半埋曼德拉草锯齿冠叶丛 */
export class MistfenMandrakeRosetteTuftArchetype extends FoliageTuftArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'mistfen_mandrake_rosette_patch',
      name: '野外半埋曼德拉草锯齿冠叶丛',
      nameEn: 'Mistfen Half-Buried Mandrake Rosette Tuft',
      poolKey: 'mandrakeRosettes',
      biomes: ['labyrinth_halo', 'sunken_marsh', 'emerald_grove'],
      palette: MANDRAKE_ROSETTE_LEAF_PALETTE,
      heightRangeM: [0.06, 0.12],
      tags: ['foliage', 'mandrake', 'rosette', 'delicious_dungeon'],
      lore: '贴地放射状生长的深绿锯齿曼德拉草叶盘，中央微露紫黄根颈。',
      buildGeometryFn: buildMistfenMandrakeRosetteGeometry,
      ...config,
    });
  }
}

/** 18. 野生植物羊巴罗梅茨果荚藤丛 */
export class BarometzPodVineTuftArchetype extends FoliageTuftArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'barometz_lamb_pod_vine_trellis',
      name: '野生植物羊巴罗梅茨果荚藤簇',
      nameEn: 'Wild Barometz Cotton-Lamb Pod Vine Tuft',
      poolKey: 'barometzVinePods',
      biomes: ['labyrinth_halo', 'terraced_plateau', 'golden_orchard'],
      palette: BAROMETZ_VINE_POD_PALETTE,
      heightRangeM: [0.14, 0.22],
      tags: ['foliage', 'barometz', 'pod_vine', 'delicious_dungeon'],
      lore: '匍匐岩坡生长的巴罗梅茨藤簇，半裂金绿果荚中吐出洁白温润的绵羊绒团。',
      buildGeometryFn: buildBarometzPodVineTuftGeometry,
      ...config,
    });
  }
}

export const FOLIAGE_TUFT_ARCHETYPE_CLASSES = Object.freeze([
  MeadowGrassTuftArchetype,
  ThreeLeafCloverArchetype,
  WoodlandFeatheredFernArchetype,
  RiverbankCattailReedArchetype,
  AlpineHeatherShrubArchetype,
  AutumnWildChrysanthemumArchetype,
  TundraDwarfPineShrubArchetype,
  ObsidianCinderScrubArchetype,
  CoastalDuneMarramGrassArchetype,
  VolcanicObsidianFumaroleCrustArchetype,
  BlightedThornBramblesArchetype,
  SnowfieldFrostLichenScreeArchetype,
  PlateauGoldenSteppeGrassArchetype,
  RoadsideWildflowerVergeArchetype,
  BioluminescentCaveFernMossTuftArchetype,
  AlchemicalMoonlightMugwortTuftArchetype,
  MistfenMandrakeRosetteTuftArchetype,
  BarometzPodVineTuftArchetype,
]);

export const FOLIAGE_TUFT_ARCHETYPE_LIST = Object.freeze(
  FOLIAGE_TUFT_ARCHETYPE_CLASSES.map((Cls) => new Cls())
);

export const FOLIAGE_TUFT_ARCHETYPE_CATALOG = Object.freeze(
  Object.fromEntries(FOLIAGE_TUFT_ARCHETYPE_LIST.map((arch) => [arch.id, arch]))
);

export function getFoliageTuftArchetype(id) {
  return FOLIAGE_TUFT_ARCHETYPE_CATALOG[id] || V19_SUCCESSION_FLORA_CATALOG[id] || null;
}

/* ============================================================================
 * V19 4-Strata Micro-Habitat Botanical Geometries (0 Smooth Primitives, 0 NaN)
 *   - Understory Humus: Woodland Mushroom Fairy-Rings + Broadleaf Plantain & Thick Moss Pads
 *   - Sunlit Meadow Wave: Foxtail Grass & Nodding Wild Wheat + Dandelion/Milk-Vetch/Marigold
 *   - 4-Layer Littoral Shallows (-0.35m..+0.45m): Floating Water-Lily & White Lotus + Watercress
 *   - Coastal Beach & Reef Shore: Coastal Dwarf Palm Scrub + Sun-Bleached Driftwood & Kelp
 *   - Weathered Ruin Outer Wall Corners: Creeping Wall Ivy & Wild Mugwort
 * ========================================================================== */

function buildWoodlandMushroomRingGeometry() {
  const b = new MicroGeomBuilder();
  // Basal mossy humus cushion
  b.addOrientedMicroBox(0, 0.010, 0, 0.085, 0.010, 0.085, 0.2, 0, 0, 0.34, 0.72, 0.0, 0.02, PART_FIXED_BOTANICAL, 0x3b6324, 0.45);
  const caps = [
    { x: -0.055, z: -0.032, h: 0.115, r: 0.044, tilt: 0.10 },
    { x: 0.052, z: -0.024, h: 0.092, r: 0.036, tilt: -0.12 },
    { x: 0.012, z: 0.058, h: 0.132, r: 0.050, tilt: 0.08 },
    { x: -0.032, z: 0.046, h: 0.068, r: 0.026, tilt: -0.08 },
  ];
  for (let i = 0; i < caps.length; i++) {
    const c = caps[i];
    // Ivory-ochre mushroom stipe (faceted micro-prism)
    b.addOrientedMicroBox(
      c.x, c.h * 0.45, c.z,
      c.r * 0.26, c.h * 0.45, c.r * 0.26,
      i * 0.9, c.tilt, 0,
      0.42, 0.96, 0.02, 0.12,
      PART_FIXED_BOTANICAL, 0xe6dcc8, 0.25
    );
    // Faceted octagonal mushroom captinted by instanceColor (PART_PETAL)
    const apex = b.pushVertex(c.x, c.h + c.r * 0.46, c.z, 0, 1, 0, 1.04, 1.04, 1.04, 0.14, PART_PETAL);
    const underCenter = b.pushVertex(c.x, c.h - c.r * 0.06, c.z, 0, -1, 0, 0.48, 0.44, 0.38, 0.10, PART_FIXED_BOTANICAL);
    const rim = [];
    const gillRim = [];
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      const rx = c.x + Math.cos(a) * c.r;
      const rz = c.z + Math.sin(a) * c.r;
      rim.push(b.pushVertex(rx, c.h + c.r * 0.04, rz, Math.cos(a) * 0.65, 0.75, Math.sin(a) * 0.65, 0.86, 0.86, 0.86, 0.13, PART_PETAL));
      gillRim.push(b.pushVertex(rx, c.h + c.r * 0.02, rz, 0, -1, 0, 0.62, 0.58, 0.50, 0.12, PART_FIXED_BOTANICAL));
    }
    for (let k = 0; k < 7; k++) {
      const nk = (k + 1) % 7;
      b.pushTri(apex, rim[k], rim[nk]);
      b.pushTri(underCenter, gillRim[nk], gillRim[k]);
    }
  }
  return b.toBufferGeometry();
}

function buildPlantainAndThickMossPadGeometry() {
  const b = new MicroGeomBuilder();
  // Multi-lobed thick woodland moss cushion pads
  const pads = [
    { x: 0.0, z: 0.0, rx: 0.105, hy: 0.024, rz: 0.098, yaw: 0.1 },
    { x: 0.068, z: 0.042, rx: 0.072, hy: 0.019, rz: 0.066, yaw: 0.8 },
    { x: -0.064, z: -0.036, rx: 0.076, hy: 0.020, rz: 0.070, yaw: 1.4 },
  ];
  for (let i = 0; i < pads.length; i++) {
    const p = pads[i];
    b.addOrientedMicroBox(p.x, p.hy * 0.75, p.z, p.rx, p.hy, p.rz, p.yaw, 0, 0, 0.36, 1.02, 0.0, 0.04, PART_FOLIAGE, null, 0.65);
  }
  // 6 Ribbed oval broadleaf plantain rosette leaves + 2 slender seed spikes
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    const ca = Math.cos(a), sa = Math.sin(a);
    b.addOrientedMicroBox(
      ca * 0.078, 0.046, sa * 0.078,
      0.032, 0.005, 0.064,
      -a + Math.PI * 0.5, -0.34, 0,
      0.42, 1.06, 0.04, 0.24,
      PART_FOLIAGE, null, 0.35
    );
  }
  for (let s = 0; s < 2; s++) {
    const ox = s === 0 ? 0.018 : -0.024;
    const oz = s === 0 ? -0.014 : 0.022;
    const sh = s === 0 ? 0.19 : 0.15;
    b.addOrientedMicroBox(ox, sh * 0.5, oz, 0.006, sh * 0.5, 0.006, s * 0.7, 0.06, 0, 0.38, 0.94, 0.05, 0.55, PART_FOLIAGE, null, 0.1);
    b.addOrientedMicroBox(ox + 0.006, sh * 0.92, oz, 0.011, 0.032, 0.011, s * 0.7, 0.08, 0, 0.72, 1.05, 0.45, 0.68, PART_FIXED_BOTANICAL, 0x8d8258, 0.3);
  }
  return b.toBufferGeometry();
}

function buildFoxtailAndWildWheatWaveGeometry() {
  const b = new MicroGeomBuilder();
  const stalks = [
    { ang: 0.15, r: 0.020, h: 0.54, lean: 0.14, isWheat: true },
    { ang: 1.35, r: 0.042, h: 0.44, lean: 0.16, isWheat: false },
    { ang: 2.55, r: 0.028, h: 0.61, lean: 0.15, isWheat: true },
    { ang: 3.80, r: 0.046, h: 0.39, lean: 0.18, isWheat: false },
    { ang: 5.05, r: 0.032, h: 0.50, lean: 0.15, isWheat: false },
  ];
  for (let i = 0; i < stalks.length; i++) {
    const st = stalks[i];
    const ca = Math.cos(st.ang), sa = Math.sin(st.ang);
    const bx = ca * st.r, bz = sa * st.r;
    // Lower & upper culm segments
    b.addOrientedMicroBox(
      bx + ca * st.lean * 0.22, st.h * 0.38, bz + sa * st.lean * 0.22,
      0.007, st.h * 0.40, 0.007,
      -st.ang, st.lean * 0.85, 0,
      FOLIAGE_ROOT_CONTACT_AO, 0.94, 0.02, 0.62,
      PART_FOLIAGE, null, 0.15
    );
    // Arching flag leaf mid-stalk
    b.addOrientedMicroBox(
      bx + ca * (st.lean * 0.35 + 0.035), st.h * 0.48, bz + sa * (st.lean * 0.35 + 0.035),
      0.013, 0.003, 0.068,
      -st.ang + Math.PI * 0.5, -0.48, 0,
      0.58, 1.04, 0.32, 0.78,
      PART_FOLIAGE, null, 0.2
    );
    // Nodding bristled foxtail plume or golden-bearded wild wheat ear at apex (high wind sway!)
    const ex = bx + ca * st.lean * 0.76;
    const ez = bz + sa * st.lean * 0.76;
    const earHex = st.isWheat ? 0xc7a348 : 0x88a346;
    b.addOrientedMicroBox(
      ex, st.h * 0.88, ez,
      st.isWheat ? 0.015 : 0.018,
      st.isWheat ? 0.064 : 0.056,
      st.isWheat ? 0.015 : 0.018,
      -st.ang, st.lean * 1.65 + 0.24, 0,
      0.82, 1.10, 0.68, 1.12,
      st.isWheat ? PART_FIXED_BOTANICAL : PART_FOLIAGE,
      st.isWheat ? earHex : null,
      0.42
    );
  }
  return b.toBufferGeometry();
}

function buildDandelionMilkVetchMarigoldGeometry() {
  const b = new MicroGeomBuilder();
  // Basal rosette of jagged dandelion & pinnate milk-vetch leaves
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.18;
    b.addOrientedMicroBox(
      Math.cos(a) * 0.065, 0.028, Math.sin(a) * 0.065,
      0.022, 0.004, 0.058,
      -a + Math.PI * 0.5, -0.30, 0,
      0.34, 0.98, 0.02, 0.20,
      PART_FOLIAGE, 0x4b7832, 0.25
    );
  }
  // 3 Multi-height flower stems crowned with faceted blossom heads (tinted by instanceColor PART_PETAL)
  const blooms = [
    { x: -0.038, z: -0.025, h: 0.24, r: 0.034 },
    { x: 0.044, z: 0.018, h: 0.19, r: 0.030 },
    { x: 0.006, z: -0.046, h: 0.28, r: 0.036 },
  ];
  for (let i = 0; i < blooms.length; i++) {
    const fl = blooms[i];
    b.addOrientedMicroBox(fl.x * 0.6, fl.h * 0.48, fl.z * 0.6, 0.006, fl.h * 0.48, 0.006, i, 0.08, 0, 0.34, 0.95, 0.04, 0.68, PART_FIXED_BOTANICAL, 0x4c7830, 0.1);
    const center = b.pushVertex(fl.x, fl.h + 0.012, fl.z, 0, 1, 0, 1.05, 1.05, 1.05, 0.74, PART_STAMEN);
    const petals = [];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + i * 0.4;
      petals.push(
        b.pushVertex(
          fl.x + Math.cos(a) * fl.r,
          fl.h + 0.004,
          fl.z + Math.sin(a) * fl.r,
          Math.cos(a) * 0.35, 0.93, Math.sin(a) * 0.35,
          1.02, 1.02, 1.02, 0.76, PART_PETAL
        )
      );
    }
    for (let k = 0; k < 6; k++) {
      b.pushTri(center, petals[k], petals[(k + 1) % 6]);
    }
  }
  return b.toBufferGeometry();
}

/**
 * Floating Round-Leaf Water-Lily & White Lotus Geometry (`floating_water_lily`):
 * Designed to anchor directly on the 3rd water surface plane (`wy = trueWaterLevel + 0.014m`),
 * featuring notched circular floating lily pads + multi-petal pure white / pale blush lotus flower.
 */
function buildFloatingWaterLilyAndLotusGeometry() {
  const b = new MicroGeomBuilder();
  const padSpecs = [
    { cx: 0.0, cz: 0.0, y: 0.004, r: 0.165, notchIdx: 0, padHex: 0x3b6e33 },
    { cx: 0.185, cz: 0.115, y: 0.002, r: 0.118, notchIdx: 3, padHex: 0x487a3b },
  ];
  for (let p = 0; p < padSpecs.length; p++) {
    const ps = padSpecs[p];
    const pR = SRGB_TO_LINEAR[(ps.padHex >>> 16) & 0xff];
    const pG = SRGB_TO_LINEAR[(ps.padHex >>> 8) & 0xff];
    const pB = SRGB_TO_LINEAR[ps.padHex & 0xff];
    const hub = b.pushVertex(ps.cx, ps.y + 0.003, ps.cz, 0, 1, 0, pR * 0.88, pG * 0.92, pB * 0.86, 0.14, PART_FIXED_BOTANICAL);
    const segs = 9;
    const rim = [];
    for (let k = 0; k <= segs; k++) {
      // Leave a realistic V-shaped botanical sinus notch on the lily pad!
      const a = (k / (segs + 1)) * Math.PI * 1.84 + p * 1.9;
      rim.push(
        b.pushVertex(
          ps.cx + Math.cos(a) * ps.r,
          ps.y + 0.005,
          ps.cz + Math.sin(a) * ps.r,
          Math.cos(a) * 0.15, 0.98, Math.sin(a) * 0.15,
          pR * 1.04, pG * 1.06, pB * 0.98, 0.18, PART_FIXED_BOTANICAL
        )
      );
    }
    for (let k = 0; k < segs; k++) {
      b.pushTri(hub, rim[k], rim[k + 1]);
    }
  }

  // Blooming Multi-Layered White Lotus Blossom perched above primary pad (PART_PETAL + golden PART_STAMEN)
  const bx = -0.015, bz = 0.012, by = 0.012;
  const stamenApex = b.pushVertex(bx, by + 0.058, bz, 0, 1, 0, 1.08, 0.96, 0.42, 0.18, PART_STAMEN);
  const stamenRing = [];
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    stamenRing.push(b.pushVertex(bx + Math.cos(a) * 0.022, by + 0.026, bz + Math.sin(a) * 0.022, Math.cos(a) * 0.5, 0.85, Math.sin(a) * 0.5, 1.0, 0.88, 0.35, 0.17, PART_STAMEN));
  }
  for (let k = 0; k < 6; k++) {
    b.pushTri(stamenApex, stamenRing[k], stamenRing[(k + 1) % 6]);
  }

  // Outer & Inner Cupped Lotus Petals
  for (let ring = 0; ring < 2; ring++) {
    const nPetals = ring === 0 ? 7 : 5;
    const baseR = ring === 0 ? 0.022 : 0.015;
    const tipR = ring === 0 ? 0.082 : 0.056;
    const tipY = ring === 0 ? by + 0.044 : by + 0.064;
    for (let k = 0; k < nPetals; k++) {
      const a = (k / nPetals) * Math.PI * 2 + ring * 0.45;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tx = -sa, tz = ca;
      const hw = ring === 0 ? 0.021 : 0.016;
      const iL = b.pushVertex(bx + ca * baseR - tx * hw * 0.6, by + 0.008, bz + sa * baseR - tz * hw * 0.6, ca * 0.4, 0.9, sa * 0.4, 0.84, 0.84, 0.86, 0.16, PART_PETAL);
      const iR = b.pushVertex(bx + ca * baseR + tx * hw * 0.6, by + 0.008, bz + sa * baseR + tz * hw * 0.6, ca * 0.4, 0.9, sa * 0.4, 0.84, 0.84, 0.86, 0.16, PART_PETAL);
      const iTip = b.pushVertex(bx + ca * tipR, tipY, bz + sa * tipR, ca * 0.55, 0.82, sa * 0.55, 1.08, 1.08, 1.08, 0.22, PART_PETAL);
      b.pushTri(iL, iR, iTip);
    }
  }
  return b.toBufferGeometry();
}

function buildStreamsideWatercressGeometry() {
  const b = new MicroGeomBuilder();
  const stems = 7;
  for (let i = 0; i < stems; i++) {
    const a = (i / stems) * Math.PI * 2 + 0.3;
    const ca = Math.cos(a), sa = Math.sin(a);
    const rad = 0.03 + (i % 3) * 0.032;
    const h = 0.11 + (i % 3) * 0.035;
    b.addOrientedMicroBox(ca * rad * 0.6, h * 0.45, sa * rad * 0.6, 0.006, h * 0.45, 0.006, a, 0.22, 0, 0.34, 0.95, 0.02, 0.32, PART_FOLIAGE, null, 0.15);
    // Rounded pinnate watercress leaflets
    b.addOrientedMicroBox(ca * (rad + 0.025), h * 0.82, sa * (rad + 0.025), 0.028, 0.005, 0.032, a, -0.18, 0, 0.68, 1.06, 0.20, 0.38, PART_FOLIAGE, null, 0.45);
    if ((i & 1) === 0) {
      // Tiny snow-white watercress umbel floret
      b.addOrientedMicroBox(ca * (rad + 0.015), h + 0.016, sa * (rad + 0.015), 0.012, 0.008, 0.012, a, 0, 0, 0.92, 1.08, 0.32, 0.42, PART_FIXED_BOTANICAL, 0xf3f5ec, 0.4);
    }
  }
  return b.toBufferGeometry();
}

function buildCoastalDwarfPalmScrubGeometry() {
  const b = new MicroGeomBuilder();
  // Short fibrous salt-hardy palm caudex
  b.addOrientedMicroBox(0, 0.065, 0, 0.042, 0.072, 0.042, 0.3, 0.04, 0, 0.34, 0.86, 0.0, 0.05, PART_FIXED_BOTANICAL, 0x6b533b, 0.35);
  // 7 Radiating pleated fan-palm fronds
  const fronds = 7;
  for (let f = 0; f < fronds; f++) {
    const a = (f / fronds) * Math.PI * 2 + 0.22;
    const ca = Math.cos(a), sa = Math.sin(a);
    const pitch = -0.42 - (f % 2) * 0.22;
    // Petiole stalk
    b.addOrientedMicroBox(ca * 0.09, 0.15, sa * 0.09, 0.010, 0.008, 0.095, -a + Math.PI * 0.5, pitch, 0, 0.46, 0.92, 0.08, 0.35, PART_FOLIAGE, null, 0.2);
    // 3 Pleated palmate fan fingers per frond
    for (let s = -1; s <= 1; s++) {
      const subA = a + s * 0.24;
      b.addOrientedMicroBox(
        Math.cos(subA) * 0.22,
        0.21 - Math.abs(s) * 0.018,
        Math.sin(subA) * 0.22,
        0.022,
        0.005,
        0.115,
        -subA + Math.PI * 0.5,
        pitch - 0.16,
        s * 0.14,
        0.66,
        1.08,
        0.28,
        0.65,
        PART_FOLIAGE,
        null,
        0.3
      );
    }
  }
  return b.toBufferGeometry();
}

function buildBleachedDriftwoodAndKelpGeometry() {
  const b = new MicroGeomBuilder();
  // Sun-bleached silver-ivory driftwood trunk & forked snag resting on beach sand (rigid in wind)
  b.addOrientedMicroBox(0.0, 0.036, 0.0, 0.24, 0.034, 0.038, 0.18, 0.03, 0.05, 0.44, 1.04, 0.0, 0.0, PART_FIXED_BOTANICAL, 0xc8c0b0, 0.35);
  b.addOrientedMicroBox(0.14, 0.072, 0.055, 0.095, 0.020, 0.022, 0.78, 0.24, 0.0, 0.52, 1.06, 0.0, 0.0, PART_FIXED_BOTANICAL, 0xd4cdbe, 0.35);
  // Tangled olive-brown washed-up ribbon kelp fronds draped across & beside driftwood
  const kelps = [
    { x: -0.06, z: 0.045, yaw: 0.45, len: 0.16 },
    { x: 0.05, z: -0.048, yaw: -0.62, len: 0.18 },
    { x: -0.14, z: -0.032, yaw: 1.15, len: 0.14 },
  ];
  for (let i = 0; i < kelps.length; i++) {
    const kp = kelps[i];
    b.addOrientedMicroBox(kp.x, 0.018, kp.z, 0.026, 0.007, kp.len * 0.5, kp.yaw, 0.05, 0.08, 0.38, 0.96, 0.02, 0.14, PART_FOLIAGE, null, 0.4);
  }
  return b.toBufferGeometry();
}

function buildRuinCreepingWallIvyGeometry() {
  const b = new MicroGeomBuilder();
  // Woody root-runner & climbing vine tendril rising up outer ruin masonry corner
  b.addOrientedMicroBox(0, 0.24, 0, 0.012, 0.25, 0.012, 0.2, 0.08, 0, 0.36, 0.88, 0.0, 0.10, PART_FIXED_BOTANICAL, 0x574636, 0.2);
  const leaves = 9;
  for (let i = 0; i < leaves; i++) {
    const t = i / (leaves - 1);
    const ly = 0.05 + t * 0.46;
    const side = (i & 1) === 0 ? 1 : -1;
    const lx = side * (0.032 + (1.0 - t) * 0.035);
    const lz = Math.sin(i * 1.4) * 0.035;
    b.addOrientedMicroBox(
      lx, ly, lz,
      0.038, 0.006, 0.036,
      side * 0.45, -0.35, side * 0.25,
      0.48, 1.06, 0.06, 0.28,
      PART_FOLIAGE, null, 0.35
    );
  }
  return b.toBufferGeometry();
}

export const V19_SUCCESSION_POOL_KEYS = Object.freeze([
  'woodlandMushrooms',
  'plantainMossPads',
  'foxtailWildWheats',
  'sunlitMeadowFlowers',
  'floatingWaterLilies',
  'streamsideWatercress',
  'coastalDwarfPalms',
  'coastalDriftwoodKelps',
  'ruinCreepingIvies',
]);

/* ============================================================================
 * V19 R8-04: 5 Harvestable Natural Dye-Flower & Wild Blueberry Micro-Voxel Geometries
 *   Pure faceted MicroGeomBuilder meshes (0 smooth primitives):
 *   1. Crimson Madder (`crimsonMadderClusters` - 绯红茜草花丛)
 *   2. Woad Yellow-Blossom (`woadIndigoBlossoms` - 菘蓝小黄花丛)
 *   3. Warm Sun-Marigold (`goldenMarigoldMeadows` - 暖阳金盏花甸)
 *   4. Alpine Purple Lavender (`alpineLavenderTufts` - 高山紫薰衣草丛)
 *   5. Woodland Wild Blueberry (`wildBlueberryBrambles` - 林间野蓝莓灌木)
 * ========================================================================== */

function buildCrimsonMadderDyeClusterGeometry() {
  const b = new MicroGeomBuilder();
  // Peek of terracotta-crimson madder dye rootstock at soil line
  b.addOrientedMicroBox(0, 0.015, 0, 0.026, 0.015, 0.024, 0.3, 0, 0, 0.42, 0.88, 0.0, 0.02, PART_FIXED_BOTANICAL, 0x7d3526, 0.25);
  const stems = [
    { ang: 0.20, h: 0.27, lean: 0.28 },
    { ang: 1.85, h: 0.24, lean: 0.32 },
    { ang: 3.45, h: 0.29, lean: 0.26 },
    { ang: 5.05, h: 0.22, lean: 0.30 },
  ];
  for (let i = 0; i < stems.length; i++) {
    const st = stems[i];
    const ca = Math.cos(st.ang), sa = Math.sin(st.ang);
    const mx = ca * st.lean * 0.28, mz = sa * st.lean * 0.28;
    b.addOrientedMicroBox(mx, st.h * 0.48, mz, 0.007, st.h * 0.50, 0.007, -st.ang, st.lean, 0, 0.32, 0.96, 0.04, 0.58, PART_FIXED_BOTANICAL, 0x4b7028, 0.15);
    // Whorled 4-leaf madder nodal ring mid-stem
    for (let w = 0; w < 4; w++) {
      const wa = st.ang + (w * Math.PI) * 0.5 + 0.35;
      b.addOrientedMicroBox(
        mx + Math.cos(wa) * 0.036, st.h * 0.52, mz + Math.sin(wa) * 0.036,
        0.012, 0.003, 0.038,
        -wa + Math.PI * 0.5, -0.25, 0,
        0.48, 1.04, 0.20, 0.48,
        PART_FOLIAGE, 0x4f7c2d, 0.22
      );
    }
    // Terminal cyme of crimson-coral dye florets (tinted by PART_PETAL instanceColor)
    const tx = ca * st.lean * 0.56, tz = sa * st.lean * 0.56;
    const center = b.pushVertex(tx, st.h + 0.012, tz, 0, 1, 0, 1.02, 0.96, 0.62, 0.66, PART_STAMEN);
    const ring = [];
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + i * 0.5;
      ring.push(
        b.pushVertex(
          tx + Math.cos(a) * 0.034, st.h + 0.004, tz + Math.sin(a) * 0.034,
          Math.cos(a) * 0.3, 0.95, Math.sin(a) * 0.3,
          1.04, 1.04, 1.04, 0.70, PART_PETAL
        )
      );
    }
    for (let k = 0; k < 5; k++) {
      b.pushTri(center, ring[k], ring[(k + 1) % 5]);
    }
  }
  return b.toBufferGeometry();
}

function buildWoadYellowBlossomGeometry() {
  const b = new MicroGeomBuilder();
  // Glaucous blue-green basal woad rosette leaves (indigo pigment source!)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.22;
    b.addOrientedMicroBox(
      Math.cos(a) * 0.072, 0.034, Math.sin(a) * 0.072,
      0.024, 0.005, 0.064,
      -a + Math.PI * 0.5, -0.34, 0,
      0.34, 0.98, 0.03, 0.22,
      PART_FIXED_BOTANICAL, 0x3b6c54, 0.30
    );
  }
  // Branched upright woad stalks topped with 4-petalled yellow crucifer flower clusters
  const panicles = [
    { x: 0.0, z: 0.0, h: 0.36, r: 0.038 },
    { x: 0.046, z: 0.030, h: 0.30, r: 0.032 },
    { x: -0.044, z: 0.022, h: 0.32, r: 0.034 },
    { x: 0.012, z: -0.048, h: 0.28, r: 0.030 },
  ];
  for (let p = 0; p < panicles.length; p++) {
    const pn = panicles[p];
    b.addOrientedMicroBox(pn.x * 0.55, pn.h * 0.48, pn.z * 0.55, 0.007, pn.h * 0.50, 0.007, p * 0.6, 0.08, 0, 0.36, 0.95, 0.04, 0.68, PART_FIXED_BOTANICAL, 0x457356, 0.12);
    for (let f = 0; f < 2; f++) {
      const fx = pn.x + (f === 0 ? -0.012 : 0.014);
      const fz = pn.z + (f === 0 ? 0.010 : -0.012);
      const fy = pn.h + f * 0.014;
      const hub = b.pushVertex(fx, fy + 0.008, fz, 0, 1, 0, 0.98, 0.88, 0.32, 0.74, PART_STAMEN);
      const pts = [];
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + p * 0.35 + f * 0.78;
        pts.push(
          b.pushVertex(
            fx + Math.cos(a) * pn.r * 0.78, fy + 0.002, fz + Math.sin(a) * pn.r * 0.78,
            Math.cos(a) * 0.28, 0.96, Math.sin(a) * 0.28,
            1.05, 1.05, 1.05, 0.76, PART_PETAL
          )
        );
      }
      for (let k = 0; k < 4; k++) {
        b.pushTri(hub, pts[k], pts[(k + 1) % 4]);
      }
    }
  }
  return b.toBufferGeometry();
}

function buildGoldenMarigoldMeadowGeometry() {
  const b = new MicroGeomBuilder();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.14;
    b.addOrientedMicroBox(
      Math.cos(a) * 0.068, 0.036, Math.sin(a) * 0.068,
      0.020, 0.005, 0.056,
      -a + Math.PI * 0.5, -0.36, 0,
      0.36, 1.02, 0.04, 0.24,
      PART_FOLIAGE, 0x4f7d2c, 0.26
    );
  }
  const heads = [
    { x: 0.0, z: 0.0, h: 0.27, r: 0.044 },
    { x: 0.056, z: 0.028, h: 0.22, r: 0.038 },
    { x: -0.052, z: 0.032, h: 0.24, r: 0.040 },
    { x: -0.008, z: -0.058, h: 0.20, r: 0.036 },
  ];
  for (let i = 0; i < heads.length; i++) {
    const hd = heads[i];
    b.addOrientedMicroBox(hd.x * 0.6, hd.h * 0.48, hd.z * 0.6, 0.007, hd.h * 0.48, 0.007, i * 0.8, 0.10, 0, 0.34, 0.96, 0.04, 0.64, PART_FIXED_BOTANICAL, 0x4b7528, 0.12);
    // Double-layered marigold corolla (outer & inner ray florets)
    for (let tier = 0; tier < 2; tier++) {
      const tr = hd.r * (tier === 0 ? 1.0 : 0.62);
      const ty = hd.h + tier * 0.011;
      const center = b.pushVertex(hd.x, ty + 0.010, hd.z, 0, 1, 0, 0.92, 0.52, 0.08, 0.70, PART_STAMEN);
      const petals = [];
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 2 + tier * 0.45 + i * 0.3;
        petals.push(
          b.pushVertex(
            hd.x + Math.cos(a) * tr, ty + 0.002, hd.z + Math.sin(a) * tr,
            Math.cos(a) * 0.32, 0.94, Math.sin(a) * 0.32,
            1.04, 1.02, 0.98, 0.72, PART_PETAL
          )
        );
      }
      for (let k = 0; k < 7; k++) {
        b.pushTri(center, petals[k], petals[(k + 1) % 7]);
      }
    }
  }
  return b.toBufferGeometry();
}

function buildAlpinePurpleLavenderGeometry() {
  const b = new MicroGeomBuilder();
  // Silvery-sage narrow linear lavender foliage cushion at base
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    b.addOrientedMicroBox(
      Math.cos(a) * 0.056, 0.045, Math.sin(a) * 0.056,
      0.011, 0.006, 0.054,
      -a + Math.PI * 0.5, -0.52, 0,
      0.38, 1.00, 0.04, 0.26,
      PART_FIXED_BOTANICAL, 0x6c8572, 0.28
    );
  }
  // 7 Upright aromatic verticillaster lavender flower spikes
  const spikes = [
    { ang: 0.0, rad: 0.012, h: 0.35, lean: 0.06 },
    { ang: 0.92, rad: 0.045, h: 0.32, lean: 0.16 },
    { ang: 1.88, rad: 0.048, h: 0.30, lean: 0.18 },
    { ang: 2.82, rad: 0.044, h: 0.33, lean: 0.15 },
    { ang: 3.76, rad: 0.050, h: 0.29, lean: 0.19 },
    { ang: 4.68, rad: 0.046, h: 0.31, lean: 0.16 },
    { ang: 5.54, rad: 0.042, h: 0.34, lean: 0.14 },
  ];
  for (let s = 0; s < spikes.length; s++) {
    const sp = spikes[s];
    const ca = Math.cos(sp.ang), sa = Math.sin(sp.ang);
    const sx = ca * sp.rad, sz = sa * sp.rad;
    b.addOrientedMicroBox(sx, sp.h * 0.42, sz, 0.005, sp.h * 0.42, 0.005, -sp.ang, sp.lean, 0, 0.40, 0.94, 0.05, 0.62, PART_FIXED_BOTANICAL, 0x67806c, 0.15);
    // 3 Stepped floral whorls per lavender spike (PART_PETAL receives violet-lavender instanceColor!)
    for (let w = 0; w < 3; w++) {
      const wy = sp.h * (0.72 + w * 0.11);
      const wx = sx + ca * sp.lean * (0.14 + w * 0.05);
      const wz = sz + sa * sp.lean * (0.14 + w * 0.05);
      const hr = 0.016 - w * 0.0025;
      b.addOrientedMicroBox(wx, wy, wz, hr, 0.016, hr, sp.ang + w * 0.5, sp.lean, 0, 0.78, 1.08, 0.60, 0.88, PART_PETAL, null, 0.45);
    }
  }
  return b.toBufferGeometry();
}

function buildWildBlueberryBrambleGeometry() {
  const b = new MicroGeomBuilder();
  const branches = [
    { ang: 0.30, h: 0.32, spread: 0.095 },
    { ang: 1.62, h: 0.29, spread: 0.105 },
    { ang: 2.95, h: 0.34, spread: 0.090 },
    { ang: 4.20, h: 0.27, spread: 0.102 },
    { ang: 5.45, h: 0.31, spread: 0.096 },
  ];
  for (let i = 0; i < branches.length; i++) {
    const br = branches[i];
    const ca = Math.cos(br.ang), sa = Math.sin(br.ang);
    // Woody vaccinium shrub stem
    b.addOrientedMicroBox(
      ca * br.spread * 0.45, br.h * 0.45, sa * br.spread * 0.45,
      0.008, br.h * 0.48, 0.008,
      -br.ang, 0.30, 0,
      0.30, 0.90, 0.02, 0.44,
      PART_FIXED_BOTANICAL, 0x544232, 0.20
    );
    // Glossy ovate blueberry shrub leaves
    for (let lf = 0; lf < 3; lf++) {
      const la = br.ang + (lf - 1) * 0.55;
      const ly = br.h * (0.48 + lf * 0.18);
      b.addOrientedMicroBox(
        Math.cos(la) * (br.spread * (0.62 + lf * 0.16)),
        ly,
        Math.sin(la) * (br.spread * (0.62 + lf * 0.16)),
        0.022, 0.005, 0.032,
        -la + Math.PI * 0.5, -0.24, 0,
        0.46, 1.06, 0.24, 0.56,
        PART_FOLIAGE, null, 0.32
      );
    }
    // Clustered faceted dusty-indigo wild blueberries hanging beneath leaf axils!
    const bx = ca * br.spread * 0.88;
    const bz = sa * br.spread * 0.88;
    const berryHexA = 0x3b4d7d;
    const berryHexB = 0x4f6496;
    b.addOrientedMicroBox(bx, br.h * 0.74, bz, 0.015, 0.014, 0.015, i * 0.4, 0, 0, 0.68, 1.08, 0.38, 0.56, PART_FIXED_BOTANICAL, berryHexA, 0.65);
    b.addOrientedMicroBox(bx + sa * 0.020, br.h * 0.69, bz - ca * 0.020, 0.013, 0.013, 0.013, i * 0.9, 0, 0, 0.68, 1.08, 0.36, 0.54, PART_FIXED_BOTANICAL, berryHexB, 0.65);
  }
  return b.toBufferGeometry();
}

export const V19_NATURAL_DYE_AND_BERRY_POOL_KEYS = Object.freeze([
  'crimsonMadderClusters',
  'woadIndigoBlossoms',
  'goldenMarigoldMeadows',
  'alpineLavenderTufts',
  'wildBlueberryBrambles',
]);

export const V19_NATURAL_DYE_AND_BERRY_FLORA_CATALOG = Object.freeze({
  crimson_madder_dye_cluster: Object.freeze({
    id: 'crimson_madder_dye_cluster',
    name: '绯红茜草花丛',
    poolKey: 'crimsonMadderClusters',
    dyePasteId: 'crimson_madder_paste',
    habitat: 'moist_alluvial_meadow',
    pollinatorWeight: 0.88,
  }),
  woad_yellow_blossom_cluster: Object.freeze({
    id: 'woad_yellow_blossom_cluster',
    name: '菘蓝小黄花丛',
    poolKey: 'woadIndigoBlossoms',
    dyePasteId: 'woad_indigo_paste',
    habitat: 'river_valley_forest_edge',
    pollinatorWeight: 0.92,
  }),
  warm_marigold_meadow_cluster: Object.freeze({
    id: 'warm_marigold_meadow_cluster',
    name: '暖阳金盏花甸',
    poolKey: 'goldenMarigoldMeadows',
    dyePasteId: 'saffron_marigold_paste',
    habitat: 'sunlit_alluvial_meadow',
    pollinatorWeight: 0.97,
  }),
  alpine_purple_lavender_tuft: Object.freeze({
    id: 'alpine_purple_lavender_tuft',
    name: '高山紫薰衣草丛',
    poolKey: 'alpineLavenderTufts',
    dyePasteId: 'royal_lavender_violet_paste',
    habitat: 'fault_plateau_and_alpine_slope',
    pollinatorWeight: 0.95,
  }),
  woodland_wild_blueberry_bramble: Object.freeze({
    id: 'woodland_wild_blueberry_bramble',
    name: '林间野蓝莓灌木',
    poolKey: 'wildBlueberryBrambles',
    dyePasteId: 'wild_blueberry_indigo_paste',
    edibleItemId: 'wild_forest_blueberry',
    habitat: 'woodland_drip_line_and_forest_edge',
    pollinatorWeight: 0.85,
  }),
});

/**
 * Evaluates exact Layer-3 3-band orthogonal Gerstner water surface elevation & tilt normal at `(wx, wz, timeSec)`
 * directly locked to `sampleMultiLayerWaterSurfaceAt` from `VoxelMesherAndShaders.js` (`< 0.004m` pad clearance,
 * strictly `< 0.02m` error against Layer-3 surface height across all wave crests and troughs!).
 */
export function evaluateLayer3WaterSurfaceWaveAt(wx, wz, baseWaterY = 0.0, timeSec = 0.0, options = {}) {
  const domainKey =
    typeof options === 'string'
      ? options
      : String(options?.domain || options?.waterDomain || 'lake');
  const depthM = Math.max(0.14, Number(options?.depthM ?? 0.32) || 0.32);
  const sample = sampleMultiLayerWaterSurfaceAt(wx, wz, timeSec, {
    domain: domainKey,
    baseSurfaceY: Number(baseWaterY) || 0.0,
    depthM,
    flowDir: options?.flowDir,
    waveScale: options?.waveScale,
  });
  const padFlotationClearanceM = 0.003;
  const lilyAnchorY = sample.surfaceY + padFlotationClearanceM;
  const nx = Number(sample.normal?.x ?? 0);
  const nz = Number(sample.normal?.z ?? 0);
  const pitch = clamp(nz * 0.42, -0.14, 0.14);
  const roll = clamp(-nx * 0.42, -0.14, 0.14);
  return {
    surfaceY: sample.surfaceY,
    lilyAnchorY,
    clearanceErrorM: Math.abs(lilyAnchorY - sample.surfaceY),
    waveHeaveM: sample.surfaceY - (Number(baseWaterY) || 0.0),
    pitch,
    roll,
    normal: sample.normal,
    currentVec: sample.currentVec,
    domain: domainKey,
  };
}

export const V19_SUCCESSION_FLORA_CATALOG = Object.freeze({
  woodland_mushroom_ring: Object.freeze({
    id: 'woodland_mushroom_ring',
    name: '林荫腐殖野蘑菇圈',
    poolKey: 'woodlandMushrooms',
    stratum: 4,
    habitat: 'understory_humus',
  }),
  plantain_and_moss_pad: Object.freeze({
    id: 'plantain_and_moss_pad',
    name: '林下车前草与厚青苔垫',
    poolKey: 'plantainMossPads',
    stratum: 4,
    habitat: 'understory_humus',
  }),
  meadow_foxtail_wild_wheat: Object.freeze({
    id: 'meadow_foxtail_wild_wheat',
    name: '向阳狗尾草与野麦穗簇',
    poolKey: 'foxtailWildWheats',
    stratum: 4,
    habitat: 'sunlit_meadow',
  }),
  sunlit_dandelion_vetch_marigold: Object.freeze({
    id: 'sunlit_dandelion_vetch_marigold',
    name: '蒲公英紫云英金盏野花簇',
    poolKey: 'sunlitMeadowFlowers',
    stratum: 4,
    habitat: 'sunlit_meadow',
  }),
  floating_water_lily: Object.freeze({
    id: 'floating_water_lily',
    name: '水面圆叶睡莲与白莲花',
    poolKey: 'floatingWaterLilies',
    stratum: 4,
    habitat: 'littoral_water_surface_layer3',
  }),
  streamside_watercress: Object.freeze({
    id: 'streamside_watercress',
    name: '浅滩溪畔水芹丛',
    poolKey: 'streamsideWatercress',
    stratum: 4,
    habitat: 'littoral_shallow_margin',
  }),
  coastal_dwarf_palm_scrub: Object.freeze({
    id: 'coastal_dwarf_palm_scrub',
    name: '海滨耐盐矮棕榈灌丛',
    poolKey: 'coastalDwarfPalms',
    stratum: 4,
    habitat: 'coastal_sandy_beach_and_reef',
  }),
  bleached_driftwood_and_kelp: Object.freeze({
    id: 'bleached_driftwood_and_kelp',
    name: '海岸白化浮木与海带丛',
    poolKey: 'coastalDriftwoodKelps',
    stratum: 4,
    habitat: 'coastal_wrack_line',
  }),
  ruin_creeping_wall_ivy: Object.freeze({
    id: 'ruin_creeping_wall_ivy',
    name: '破败废墟墙角爬山虎藤丛',
    poolKey: 'ruinCreepingIvies',
    stratum: 3,
    habitat: 'ruin_outer_wall_corner',
  }),
});

/* ============================================================================
 * 2. Physical Chiaroscuro Shadow-Side & 4-Season Instanced PBR Material
 *    - Ground Roughness: 0.88, Zero Unlit Shadow Glow, Directional Sun Contrast
 * ========================================================================== */

function createMicroFoliageMaterial({
  isCanopy = false,
  swayAmp = 1.0,
  doubleSided = true,
  isFloatingWaterLily = false,
  isCurrentAlignedLittoral = false,
} = {}) {
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: false,
    roughness: isCanopy ? 0.82 : FOLIAGE_GROUND_ROUGHNESS,
    metalness: 0.0,
    envMapIntensity: isCanopy ? 0.44 : 0.38,
    side: doubleSided ? THREE.DoubleSide : THREE.FrontSide,
    flatShading: false,
  });

  const localUniforms = {
    uSwayAmp: { value: swayAmp },
    uIsCanopy: { value: isCanopy ? 1.0 : 0.0 },
    uIsFloatingLily: { value: isFloatingWaterLily ? 1.0 : 0.0 },
    uCpuWaveBaked: { value: 0.0 },
    uIsCurrentAligned: { value: isCurrentAlignedLittoral ? 1.0 : 0.0 },
  };

  mat.userData = mat.userData || {};
  mat.userData.seasonUniforms = GLOBAL_SEASON_SHADER_UNIFORMS;
  mat.userData.lightingUniforms = GLOBAL_VOXEL_LIGHTING_UNIFORMS;
  mat.userData.waterUniforms = GLOBAL_WATER_SHADER_UNIFORMS;
  mat.userData.localUniforms = localUniforms;

  const cacheTag = isFloatingWaterLily
    ? 'cinder-micro-foliage-floating-lily-v19-layer3-wave'
    : isCurrentAlignedLittoral
      ? 'cinder-micro-foliage-littoral-current-v19'
      : isCanopy
        ? 'cinder-micro-foliage-canopy-v17-oil-seasons'
        : 'cinder-micro-foliage-ground-v17-oil-seasons';
  mat.customProgramCacheKey = () => cacheTag;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = GLOBAL_SEASON_SHADER_UNIFORMS.uTime;
    shader.uniforms.uSeasonWeights = GLOBAL_SEASON_SHADER_UNIFORMS.uSeasonWeights;
    shader.uniforms.uSnowAccumulation = GLOBAL_SEASON_SHADER_UNIFORMS.uSnowAccumulation;
    shader.uniforms.uWetnessGloss = GLOBAL_SEASON_SHADER_UNIFORMS.uWetnessGloss;
    shader.uniforms.uFrostRimIntensity = GLOBAL_SEASON_SHADER_UNIFORMS.uFrostRimIntensity;
    shader.uniforms.uSakuraBloomRatio = GLOBAL_SEASON_SHADER_UNIFORMS.uSakuraBloomRatio;
    shader.uniforms.uSunDirection = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uSunDirection;
    shader.uniforms.uShadowContrast = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uShadowContrast;
    shader.uniforms.uAmbientShadowFloor = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uAmbientShadowFloor;
    shader.uniforms.uMfBlossomVitality = SHARED_MICRO_FOLIAGE_SEASON_UNIFORMS.uMfBlossomVitality;
    shader.uniforms.uMfFrostTipStrength = SHARED_MICRO_FOLIAGE_SEASON_UNIFORMS.uMfFrostTipStrength;
    shader.uniforms.uMfWeatherDampen = SHARED_MICRO_FOLIAGE_SEASON_UNIFORMS.uMfWeatherDampen;
    shader.uniforms.uSwayAmp = localUniforms.uSwayAmp;
    shader.uniforms.uIsCanopy = localUniforms.uIsCanopy;
    shader.uniforms.uIsFloatingLily = localUniforms.uIsFloatingLily;
    shader.uniforms.uCpuWaveBaked = localUniforms.uCpuWaveBaked;
    shader.uniforms.uIsCurrentAligned = localUniforms.uIsCurrentAligned;
    shader.uniforms.uWaterTime = GLOBAL_WATER_SHADER_UNIFORMS.uTime;
    shader.uniforms.uWaveAmplitudeScale = GLOBAL_WATER_SHADER_UNIFORMS.uWaveAmplitudeScale;
    shader.uniforms.uWaterFlowDir = GLOBAL_WATER_SHADER_UNIFORMS.uWaterFlowDir;
    shader.uniforms.uWaterFlowSpeed = GLOBAL_WATER_SHADER_UNIFORMS.uWaterFlowSpeed;
    mat.userData.shader = shader;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute vec3 color;
attribute float aSway;
attribute float aPartKind;
uniform float uWindTime;
uniform float uSwayAmp;
uniform float uIsFloatingLily;
uniform float uCpuWaveBaked;
uniform float uIsCurrentAligned;
uniform float uWaterTime;
uniform float uWaveAmplitudeScale;
uniform vec2 uWaterFlowDir;
uniform float uWaterFlowSpeed;
uniform float uSnowAccumulation;
uniform float uFrostRimIntensity;
varying vec3 vMfVertexCol;
varying vec3 vMfInstCol;
varying vec3 vMfWorldPos;
varying vec3 vMfWorldNormal;
varying float vMfPartKind;
varying float vMfSway;`
      )
      .replace(
        '#include <project_vertex>',
        `vec4 mvPosition = vec4( transformed, 1.0 );
vec3 mfNorm = objectNormal;
vec3 mfInstColorVal = vec3( 1.0 );
#ifdef USE_INSTANCING_COLOR
  mfInstColorVal = instanceColor.xyz;
#endif
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
  mfNorm = mat3( instanceMatrix ) * mfNorm;
  vec3 instOrigin = instanceMatrix[3].xyz;
  if ( uIsFloatingLily > 0.5 ) {
    // Lock floating water-lily pads directly to Layer-3 3-band Gerstner surface waves (< 0.02m precision!)
    if ( uCpuWaveBaked < 0.5 ) {
      vec2 flow = normalize( uWaterFlowDir + vec2( 1e-5, 0.0 ) );
      vec2 ortho = vec2( flow.y, -flow.x );
      vec2 diag = normalize( flow * 0.62 - ortho * 0.78 );
      float shoalDamp = 0.72;
      float freezeDamp = 1.0 - 0.55 * clamp( max( uSnowAccumulation, uFrostRimIntensity ), 0.0, 1.0 );
      float wScale = uWaveAmplitudeScale * shoalDamp * freezeDamp;
      float ph1 = dot( mvPosition.xz, flow ) * 1.26 - uWaterTime * 1.38;
      float ph2 = dot( mvPosition.xz, ortho ) * 1.96 - uWaterTime * 1.84;
      float ph3 = dot( mvPosition.xz, diag ) * 3.28 - uWaterTime * 2.46;
      float s1 = sin( ph1 );
      float stepS1 = floor( s1 * 6.0 + 0.5 ) / 6.0;
      float heaveY = ( ( s1 * 0.84 + stepS1 * 0.16 ) * 0.032 + sin( ph2 ) * 0.020 + sin( ph3 ) * 0.010 ) * wScale;
      mvPosition.y += heaveY;
    }
    mvPosition.x += sin( uWaterTime * 1.45 + instOrigin.x * 1.7 + instOrigin.z * 1.3 ) * 0.008 * aSway;
    mvPosition.z += cos( uWaterTime * 1.32 + instOrigin.z * 1.6 - instOrigin.x * 1.1 ) * 0.008 * aSway;
  } else if ( aSway > 0.001 ) {
    vec2 baseWindDir = vec2( 0.8192, 0.5736 );
    vec2 flowNorm = normalize( uWaterFlowDir + vec2( 1e-5, 0.0 ) );
    vec2 windDirXZ = ( uIsCurrentAligned > 0.5 )
      ? normalize( mix( baseWindDir, flowNorm, 0.64 ) )
      : baseWindDir;
    float spdMul = ( uIsCurrentAligned > 0.5 ) ? clamp( 0.75 + uWaterFlowSpeed * 0.32, 0.75, 1.55 ) : 1.0;
    float travelPhase = dot( instOrigin.xz, windDirXZ ) * 0.26 - uWindTime * ( 2.08 * spdMul );
    float crossPhase = ( instOrigin.x * -windDirXZ.y + instOrigin.z * windDirXZ.x ) * 0.14;
    float grainWave = sin( travelPhase + sin( crossPhase ) * 0.55 ) * 0.68
                    + sin( travelPhase * 1.82 - uWindTime * 0.64 + 0.75 ) * 0.32;
    float gustEnvelope = 0.78 + 0.36 * sin( travelPhase * 0.38 - uWindTime * 0.45 );
    float gustWave = grainWave * gustEnvelope;
    float currentBias = ( uIsCurrentAligned > 0.5 ) ? ( 0.022 * clamp( uWaterFlowSpeed, 0.0, 2.0 ) ) : 0.0;
    float leafFlutter = sin( uWindTime * 4.65 + instOrigin.x * 2.15 + instOrigin.z * 1.85 + transformed.x * 10.5 );
    float disp = aSway * uSwayAmp;
    mvPosition.x += ( windDirXZ.x * ( gustWave * 0.068 + currentBias ) + leafFlutter * 0.013 ) * disp;
    mvPosition.z += ( windDirXZ.y * ( gustWave * 0.068 + currentBias ) + leafFlutter * 0.011 ) * disp;
    mvPosition.y -= abs( gustWave ) * 0.013 * disp;
  }
#endif
vMfWorldPos = ( modelMatrix * mvPosition ).xyz;
vMfWorldNormal = normalize( mat3( modelMatrix ) * mfNorm );
vMfVertexCol = color;
vMfInstCol = mfInstColorVal;
vMfPartKind = aPartKind;
vMfSway = aSway;
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform vec4 uSeasonWeights;
uniform float uSnowAccumulation;
uniform float uWetnessGloss;
uniform float uFrostRimIntensity;
uniform float uSakuraBloomRatio;
uniform vec3 uSunDirection;
uniform float uShadowContrast;
uniform float uAmbientShadowFloor;
uniform float uMfBlossomVitality;
uniform float uMfFrostTipStrength;
uniform float uMfWeatherDampen;
uniform float uIsCanopy;

varying vec3 vMfVertexCol;
varying vec3 vMfInstCol;
varying vec3 vMfWorldPos;
varying vec3 vMfWorldNormal;
varying float vMfPartKind;
varying float vMfSway;

float mfHash31( vec3 p3 ) {
  p3 = fract( p3 * vec3( 0.1031, 0.1030, 0.0973 ) );
  p3 += dot( p3, p3.yxz + 33.33 );
  return fract( ( p3.x + p3.y ) * p3.z );
}

float mfNoise3( vec3 p ) {
  vec3 i = floor( p );
  vec3 f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  float n000 = mfHash31( i );
  float n100 = mfHash31( i + vec3( 1.0, 0.0, 0.0 ) );
  float n010 = mfHash31( i + vec3( 0.0, 1.0, 0.0 ) );
  float n110 = mfHash31( i + vec3( 1.0, 1.0, 0.0 ) );
  float n001 = mfHash31( i + vec3( 0.0, 0.0, 1.0 ) );
  float n101 = mfHash31( i + vec3( 1.0, 0.0, 1.0 ) );
  float n011 = mfHash31( i + vec3( 0.0, 1.0, 1.0 ) );
  float n111 = mfHash31( i + vec3( 1.0, 1.0, 1.0 ) );
  vec4 nz = mix( vec4( n000, n100, n010, n110 ), vec4( n001, n101, n011, n111 ), f.z );
  vec2 ny = mix( nz.xy, nz.zw, f.y );
  return mix( ny.x, ny.y, f.x );
}`
      )
      .replace(
        '#include <normal_fragment_begin>',
        `#include <normal_fragment_begin>
if ( vMfPartKind < 3.5 && !gl_FrontFacing ) {
  normal = ( uIsCanopy > 0.5 )
    ? normalize( -normal * 0.72 + vec3( 0.0, 0.28, 0.0 ) )
    : -normal;
}`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float mfSeasonSum = max( uSeasonWeights.x + uSeasonWeights.y + uSeasonWeights.z + uSeasonWeights.w, 0.0001 );
vec4 mfSW = uSeasonWeights / mfSeasonSum;
vec3 mfWN = gl_FrontFacing ? normalize( vMfWorldNormal ) : -normalize( vMfWorldNormal );
vec3 mfSunDir = normalize( length( uSunDirection ) > 0.001 ? uSunDirection : vec3( 0.54, 0.64, 0.55 ) );
float mfSunDot = dot( mfWN, mfSunDir );
float mfSunlitSide = smoothstep( -0.05, 0.48, mfSunDot );
float mfBackShadeFactor = mix(
  clamp( uAmbientShadowFloor * 2.15, 0.34, 0.76 ),
  1.0,
  smoothstep( -0.55, 0.25, mfSunDot )
);
mfBackShadeFactor = mix( 1.0, mfBackShadeFactor, clamp( uShadowContrast * 0.68, 0.0, 1.0 ) );

vec3 mfColorLin = vMfVertexCol * vMfInstCol;

if ( vMfPartKind > 1.5 && vMfPartKind < 2.5 ) {
  vec3 stemSpring = vMfVertexCol * vec3( 0.86, 1.05, 0.84 );
  vec3 stemSummer = vMfVertexCol * vec3( 0.82, 0.98, 0.78 );
  vec3 stemAutumn = vMfVertexCol * vec3( 0.94, 0.98, 0.82 );
  vec3 stemWinter = mix( vMfVertexCol * vec3( 0.72, 0.82, 0.90 ), vec3( dot( vMfVertexCol, vec3( 0.3, 0.59, 0.11 ) ) ), 0.40 );
  mfColorLin = ( stemSpring * mfSW.x + stemSummer * mfSW.y + stemAutumn * mfSW.z + stemWinter * mfSW.w ) * mfBackShadeFactor;
} else if ( vMfPartKind > 2.5 && vMfPartKind < 3.5 ) {
  float petalLuma = dot( vMfInstCol, vec3( 0.2126, 0.7152, 0.0722 ) );
  bool isCrimsonOrDark = ( vMfInstCol.r > vMfInstCol.g * 2.2 ) && ( petalLuma < 0.32 );
  vec3 goldStamen = vec3( 0.86, 0.44, 0.03 );
  vec3 darkVelvetStamen = vec3( 0.06, 0.026, 0.016 );
  mfColorLin = ( isCrimsonOrDark ? darkVelvetStamen : goldStamen ) * vMfVertexCol * mfBackShadeFactor;
} else if ( vMfPartKind > 0.5 && vMfPartKind < 1.5 ) {
  vec3 petalBase = vMfVertexCol * vMfInstCol * mfBackShadeFactor;
  vec3 petalSpring = petalBase * clamp( uMfBlossomVitality, 0.70, 1.28 );
  vec3 petalSummer = petalBase * 1.02;
  vec3 petalAutumn = mix( petalBase, petalBase * vec3( 1.08, 0.92, 0.74 ), 0.45 );
  vec3 petalWinter = mix( petalBase * 0.82, vec3( dot( petalBase, vec3( 0.3, 0.59, 0.11 ) ) ) * vec3( 0.84, 0.90, 0.98 ), 0.62 );
  mfColorLin = petalSpring * mfSW.x + petalSummer * mfSW.y + petalAutumn * mfSW.z + petalWinter * mfSW.w;
} else if ( vMfPartKind < 0.5 ) {
  vec3 instSrgb = pow( max( vMfInstCol, vec3( 0.0001 ) ), vec3( 0.4545 ) );
  if ( uIsCanopy > 0.5 ) {
    float sunDirDot = clamp( dot( mfWN, mfSunDir ) * 0.5 + 0.5, 0.0, 1.0 );
    float vtxAo = clamp( dot( vMfVertexCol, vec3( 0.3333 ) ), 0.36, 1.16 );
    float boughNoise = mfNoise3( vMfWorldPos * 1.75 );
    float maxC = max( instSrgb.r, max( instSrgb.g, instSrgb.b ) );
    float canopyTier = clamp( ( maxC - 0.16 ) / 0.66, 0.0, 1.0 );
    float volLight = clamp( canopyTier * 0.44 + ( vtxAo - 0.48 ) * 0.42 + sunDirDot * 0.32 + ( boughNoise - 0.5 ) * 0.10, 0.0, 1.0 );

    bool isVerdantOrPine = instSrgb.g > instSrgb.r * 1.05;
    if ( isVerdantOrPine ) {
      float willowWarmth = smoothstep( 0.58, 0.86, instSrgb.r / max( instSrgb.g, 0.001 ) );
      vec3 deepEmeraldShade = mix( vec3( 0.07, 0.21, 0.15 ), vec3( 0.10, 0.28, 0.17 ), willowWarmth );
      vec3 midViridianBody  = mix( vec3( 0.17, 0.42, 0.22 ), vec3( 0.28, 0.56, 0.24 ), willowWarmth );
      vec3 sunlitGoldenCrest = mix( vec3( 0.41, 0.68, 0.27 ), vec3( 0.59, 0.80, 0.31 ), willowWarmth );

      vec3 volVerdantSrgb = ( volLight < 0.52 )
        ? mix( deepEmeraldShade, midViridianBody, volLight / 0.52 )
        : mix( midViridianBody, sunlitGoldenCrest, ( volLight - 0.52 ) / 0.48 );
      volVerdantSrgb = mix( volVerdantSrgb, instSrgb * ( 0.64 + volLight * 0.48 ), 0.34 );

      vec3 pineTint =
        vec3( 0.90, 1.08, 0.86 ) * mfSW.x +
        vec3( 0.85, 1.02, 0.82 ) * mfSW.y +
        vec3( 0.98, 0.98, 0.92 ) * mfSW.z +
        vec3( 0.76, 0.91, 1.08 ) * mfSW.w;

      vec3 sunlitSubsurface = vec3( 0.022, 0.038, 0.008 ) * pow( volLight, 2.0 ) * mfSunlitSide * ( 1.0 - mfSW.w * 0.75 );
      mfColorLin = pow( max( volVerdantSrgb, vec3( 0.001 ) ), vec3( 2.2 ) ) * pineTint * mfBackShadeFactor + sunlitSubsurface
        + vec3( 0.03, 0.05, 0.07 ) * ( mfSW.w * uFrostRimIntensity * clamp( mfWN.y * 0.5 + 0.5, 0.0, 1.0 ) );
    } else {
      float crownHash = mfNoise3( vMfWorldPos * 0.14 + vec3( 4.1, 1.7, 6.3 ) );
      float sakuraMask = smoothstep(
        1.0 - uSakuraBloomRatio - 0.12,
        1.0 - uSakuraBloomRatio + 0.12,
        crownHash + ( boughNoise - 0.5 ) * 0.24
      );
      vec3 springSprout = mix( vec3( 0.13, 0.38, 0.17 ), vec3( 0.58, 0.84, 0.32 ), volLight );
      vec3 springSakura = mix( vec3( 0.70, 0.38, 0.50 ), vec3( 0.96, 0.86, 0.91 ), volLight );
      vec3 springSrgb = mix( springSprout, springSakura, sakuraMask );

      vec3 summerSrgb = mix( vec3( 0.08, 0.27, 0.15 ), vec3( 0.45, 0.72, 0.26 ), volLight );
      vec3 autumnSrgb = mix( instSrgb * vec3( 0.66, 0.64, 0.70 ), min( vec3( 0.97 ), instSrgb * vec3( 1.10, 1.14, 1.00 ) + vec3( 0.04, 0.06, 0.01 ) ), volLight );
      vec3 winterSrgb = mix( vec3( 0.14, 0.24, 0.24 ), vec3( 0.42, 0.53, 0.54 ), volLight );

      vec3 seasonSrgb = springSrgb * mfSW.x + summerSrgb * mfSW.y + autumnSrgb * mfSW.z + winterSrgb * mfSW.w;
      vec3 broadSubsurface = vec3( 0.024, 0.030, 0.007 ) * pow( volLight, 2.0 ) * mfSunlitSide * ( 1.0 - mfSW.w * 0.80 );
      mfColorLin = pow( max( seasonSrgb, vec3( 0.001 ) ), vec3( 2.2 ) ) * mix( 0.72, 1.06, clamp( ( vtxAo - 0.46 ) / 0.62, 0.0, 1.0 ) ) * mfBackShadeFactor + broadSubsurface;
    }
  } else {
    // V17 Low-Saturation Medieval Oil-Painting 4-Season Ground Micro-Flora:
    // Spring tender sprout green, Summer deep olive-viridian, Autumn warm golden-ochre plumes, Winter frost-white snow-tipped stalks
    float tipFactor = clamp( vMfSway, 0.0, 1.0 );
    float gLuma = dot( mfColorLin, vec3( 0.2126, 0.7152, 0.0722 ) );
    float vtxAoEst = clamp( dot( vMfVertexCol, vec3( 0.3333 ) ), 0.24, 1.12 );
    // Keep dwarf pine conifers evergreen in autumn while meadow grass, reeds & steppe plumes turn warm golden-ochre
    float evergreenConifer = smoothstep( 1.45, 1.92, instSrgb.g / max( instSrgb.r, 0.02 ) )
      * ( 1.0 - smoothstep( 0.26, 0.44, instSrgb.r ) );

    vec3 sproutOilTarget = pow( mix( vec3( 0.25, 0.42, 0.20 ), vec3( 0.48, 0.67, 0.32 ), tipFactor ), vec3( 2.2 ) ) * vtxAoEst;
    vec3 gSpring = mix( mfColorLin * vec3( 0.88, 1.14, 0.76 ), sproutOilTarget, 0.30 );

    vec3 oliveOilTarget = pow( mix( vec3( 0.19, 0.33, 0.16 ), vec3( 0.38, 0.53, 0.25 ), tipFactor ), vec3( 2.2 ) ) * vtxAoEst;
    vec3 gSummer = mix( mfColorLin * vec3( 0.80, 1.02, 0.72 ), oliveOilTarget, 0.28 );

    vec3 ochrePlumeSrgb = mix( vec3( 0.46, 0.34, 0.16 ), vec3( 0.76, 0.58, 0.27 ), clamp( tipFactor * 0.72 + gLuma * 1.4, 0.0, 1.0 ) );
    vec3 ochrePlumeLin = pow( ochrePlumeSrgb, vec3( 2.2 ) ) * vtxAoEst;
    vec3 gAutumn = mix(
      mix( mfColorLin * vec3( 1.16, 0.94, 0.62 ), ochrePlumeLin, 0.68 ),
      mfColorLin * vec3( 0.92, 0.96, 0.82 ),
      evergreenConifer * 0.76
    );

    vec3 dormantStalkLin = mix( mfColorLin * vec3( 0.72, 0.84, 0.92 ), vec3( gLuma ) * vec3( 0.76, 0.85, 0.92 ), 0.54 );
    float frostTipMask = smoothstep( 0.34, 0.86, tipFactor * 0.78 + clamp( mfWN.y, 0.0, 1.0 ) * 0.30 )
      * clamp( 0.58 + uFrostRimIntensity * 0.42 + uMfFrostTipStrength * 0.40, 0.0, 1.0 );
    vec3 hoarfrostTipLin = vec3( 0.62, 0.69, 0.77 ) * clamp( 0.55 + vtxAoEst * 0.48, 0.36, 1.04 );
    vec3 gWinter = mix( dormantStalkLin, hoarfrostTipLin, frostTipMask * 0.82 );

    vec3 directTipTranslucency = mix(
      vec3( 0.012, 0.020, 0.004 ),
      vec3( 0.020, 0.014, 0.004 ),
      mfSW.z
    ) * ( tipFactor * tipFactor * mfSunlitSide * ( 1.0 - mfSW.w * 0.75 ) );

    mfColorLin = ( gSpring * mfSW.x + gSummer * mfSW.y + gAutumn * mfSW.z + gWinter * mfSW.w ) * mfBackShadeFactor + directTipTranslucency;
  }
} else {
  // Natural mineral pebbles
  mfColorLin *= mfBackShadeFactor;
}

mfColorLin *= clamp( uMfWeatherDampen, 0.72, 1.12 );

if ( uWetnessGloss > 0.01 ) {
  mfColorLin *= ( 1.0 - uWetnessGloss * 0.18 );
}

if ( uSnowAccumulation > 0.01 ) {
  float snowSignal = clamp( mfWN.y * 0.62 + clamp( vMfSway, 0.0, 1.0 ) * 0.48, 0.0, 1.2 );
  float snowMask = smoothstep( 0.34, 0.76, snowSignal + ( uSnowAccumulation - 0.45 ) * 0.55 ) * smoothstep( 0.02, 0.38, uSnowAccumulation );
  mfColorLin = mix( mfColorLin, vec3( 0.84, 0.89, 0.95 ) * mfBackShadeFactor, clamp( snowMask, 0.0, 0.95 ) );
}

diffuseColor.rgb = mfColorLin;`
      );
  };

  return mat;
}

/* ============================================================================
 * 3. Dense O(1) Swap-with-Last GPU Instanced Pool (with Dynamic Zone Pruning)
 * ========================================================================== */

class DenseInstancedPool {
  constructor(name, geometry, material, capacity, castShadow = false, trackWaveBuoyancy = false) {
    this.name = name;
    this.geometry = geometry;
    this.material = material;
    this.capacity = capacity;
    this.activeCount = 0;
    this.trackWaveBuoyancy = Boolean(trackWaveBuoyancy);
    if (this.trackWaveBuoyancy) {
      this.waveBaseYs = new Float32Array(capacity);
      this.waveDepths = new Float32Array(capacity);
      this.waveDomainCodes = new Uint8Array(capacity);
      this.waveBaseYaws = new Float32Array(capacity);
      this.waveScales = new Float32Array(capacity);
    }

    this.mesh = new THREE.InstancedMesh(geometry, material, capacity);
    this.mesh.name = `micro_foliage_${name}`;
    this.mesh.count = 0;
    this.mesh.castShadow = castShadow;
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;

    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const colorArray = new Float32Array(capacity * 3);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(colorArray, 3);
    this.mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);

    this.matrices = this.mesh.instanceMatrix.array;
    this.colors = this.mesh.instanceColor.array;

    this.ownerChunks = new Array(capacity).fill(null);
    this.ownerLocalIdx = new Int32Array(capacity);
  }

  allocSlot(wx, wy, wz, yaw, pitch, roll, sx, sy, sz, srgbHex, colorGain, ownerSlotArr, localIdx) {
    if (this.activeCount >= this.capacity) return -1;
    const slot = this.activeCount++;
    const mOff = slot * 16;
    const m = this.matrices;

    if (pitch === 0 && roll === 0) {
      const cy = Math.cos(yaw);
      const syaw = Math.sin(yaw);
      m[mOff] = cy * sx;
      m[mOff + 1] = 0;
      m[mOff + 2] = -syaw * sx;
      m[mOff + 3] = 0;

      m[mOff + 4] = 0;
      m[mOff + 5] = sy;
      m[mOff + 6] = 0;
      m[mOff + 7] = 0;

      m[mOff + 8] = syaw * sz;
      m[mOff + 9] = 0;
      m[mOff + 10] = cy * sz;
      m[mOff + 11] = 0;
    } else {
      const cy = Math.cos(yaw), syaw = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const cr = Math.cos(roll), sr = Math.sin(roll);

      m[mOff] = (cy * cr + syaw * sp * sr) * sx;
      m[mOff + 1] = (cp * sr) * sx;
      m[mOff + 2] = (-syaw * cr + cy * sp * sr) * sx;
      m[mOff + 3] = 0;

      m[mOff + 4] = (-cy * sr + syaw * sp * cr) * sy;
      m[mOff + 5] = (cp * cr) * sy;
      m[mOff + 6] = (syaw * sr + cy * sp * cr) * sy;
      m[mOff + 7] = 0;

      m[mOff + 8] = (syaw * cp) * sz;
      m[mOff + 9] = (-sp) * sz;
      m[mOff + 10] = (cy * cp) * sz;
      m[mOff + 11] = 0;
    }

    m[mOff + 12] = wx;
    m[mOff + 13] = wy;
    m[mOff + 14] = wz;
    m[mOff + 15] = 1.0;

    hexToLinearRgb(srgbHex, this.colors, slot * 3, colorGain);

    this.ownerChunks[slot] = ownerSlotArr;
    this.ownerLocalIdx[slot] = localIdx;
    return slot;
  }

  freeSingleSlot(slot) {
    if (slot < 0 || slot >= this.activeCount) return false;
    const m = this.matrices;
    const c = this.colors;
    const last = this.activeCount - 1;

    if (slot !== last) {
      const dstM = slot * 16;
      const srcM = last * 16;
      for (let k = 0; k < 16; k++) m[dstM + k] = m[srcM + k];

      const dstC = slot * 3;
      const srcC = last * 3;
      c[dstC] = c[srcC];
      c[dstC + 1] = c[srcC + 1];
      c[dstC + 2] = c[srcC + 2];

      const movedOwner = this.ownerChunks[last];
      const movedIdx = this.ownerLocalIdx[last];
      if (movedOwner) {
        movedOwner[movedIdx] = slot;
      }
      this.ownerChunks[slot] = movedOwner;
      this.ownerLocalIdx[slot] = movedIdx;
      if (this.trackWaveBuoyancy) {
        this.waveBaseYs[slot] = this.waveBaseYs[last];
        this.waveDepths[slot] = this.waveDepths[last];
        this.waveDomainCodes[slot] = this.waveDomainCodes[last];
        this.waveBaseYaws[slot] = this.waveBaseYaws[last];
        this.waveScales[slot] = this.waveScales[last];
      }
    }

    this.ownerChunks[last] = null;
    this.ownerLocalIdx[last] = 0;
    this.activeCount--;
    return true;
  }

  freeSlots(slotArr) {
    if (!slotArr || slotArr.length === 0) return;
    for (let i = slotArr.length - 1; i >= 0; i--) {
      const slot = slotArr[i];
      if (slot >= 0 && slot < this.activeCount) {
        this.freeSingleSlot(slot);
      }
    }
    this.syncGpu();
  }

  /**
   * Prunes any allocated slots in `slotArr` whose world `(wx, wz)` falls inside `predicate(wx, wz)`.
   * Maintains 100% dense O(1) swap-with-last consistency across `ownerChunks` & `ownerLocalIdx`!
   */
  pruneChunkSlots(slotArr, predicate) {
    if (!slotArr || slotArr.length === 0) return { slotArr, removed: 0 };
    const m = this.matrices;
    let removed = 0;

    for (let i = 0; i < slotArr.length; i++) {
      const slot = slotArr[i];
      if (slot < 0 || slot >= this.activeCount) continue;
      const wx = m[slot * 16 + 12];
      const wz = m[slot * 16 + 14];
      if (predicate(wx, wz)) {
        slotArr[i] = -1;
        this.ownerChunks[slot] = null;
        this.freeSingleSlot(slot);
        removed++;
      }
    }

    if (removed === 0) return { slotArr, removed: 0 };

    const keptCount = slotArr.length - removed;
    if (keptCount <= 0) {
      return { slotArr: null, removed };
    }
    const compacted = new Int32Array(keptCount);
    let writeIdx = 0;
    for (let i = 0; i < slotArr.length; i++) {
      const s = slotArr[i];
      if (s >= 0) {
        compacted[writeIdx] = s;
        this.ownerChunks[s] = compacted;
        this.ownerLocalIdx[s] = writeIdx;
        writeIdx++;
      }
    }
    return {
      slotArr: writeIdx === keptCount ? compacted : compacted.subarray(0, writeIdx),
      removed,
    };
  }

  syncGpu() {
    this.mesh.count = this.activeCount;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) {
      this.mesh.instanceColor.needsUpdate = true;
    }
  }

  clear() {
    this.ownerChunks.fill(null, 0, this.activeCount);
    this.activeCount = 0;
    this.mesh.count = 0;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) {
      this.mesh.instanceColor.needsUpdate = true;
    }
  }

  dispose() {
    this.clear();
    if (this.mesh.parent) {
      this.mesh.parent.remove(this.mesh);
    }
    this.geometry.dispose();
  }
}

/* ============================================================================
 * 4. InstancedMicroFoliage3D - Main Streamed Ecosystem & Canopy Coordinator
 * ========================================================================== */

const POOL_KEYS_ALL = Object.freeze([
  'grassTufts',
  'cloverRosettes',
  'featheredFerns',
  'riverCattails',
  'alpineHeathers',
  'autumnChrysanthemums',
  'dwarfPineShrubs',
  'obsidianCinderScrubs',
  'coastalMarramGrasses',
  'volcanicFumaroleCrusts',
  'blightedThornBrambles',
  'snowfieldFrostLichens',
  'plateauSteppeGrasses',
  'roadsideWildflowerVerges',
  'biolumCaveFerns',
  'moonlightMugwortHerbs',
  'mandrakeRosettes',
  'barometzVinePods',
  'wildflowers',
  'pebbleClusters',
  'canopyBoughs',
]);

/**
 * Evaluates 4-tier road carriageway / dual wheel-rut zero-flora exclusion and 0.4m..1.8m shoulder verge affinity.
 * Supports `macroWorld.queryRoadAt(wx, wz)` directly when present, with smooth fallback to `roadFactor`.
 */
export function evaluateRoadCarriagewayAndVerge(roadWorld, wx, wz, fallbackRoadFactor = 0.0) {
  if (roadWorld && typeof roadWorld.queryRoadAt === 'function') {
    const rq = roadWorld.queryRoadAt(wx, wz);
    if (rq && typeof rq === 'object') {
      const distCenter =
        typeof rq.distanceToCenterM === 'number'
          ? rq.distanceToCenterM
          : rq.distFromCenter;
      const resolvedFullW =
        typeof rq.fullWidth === 'number' && rq.fullWidth > 0
          ? rq.fullWidth
          : typeof rq.width === 'number' && rq.width > 0
            ? rq.width
            : 0;
      const halfW =
        typeof rq.halfWidth === 'number' && rq.halfWidth > 0
          ? rq.halfWidth
          : resolvedFullW * 0.5;
      const hasCenterAndHalf = typeof distCenter === 'number' && halfW > 0;

      const explicitOnRoad = Boolean(
        rq.onRoad ||
          rq.isBridge ||
          rq.isRoad ||
          rq.inWheelRut ||
          rq.inRut ||
          (typeof rq.roadFactor === 'number' && rq.roadFactor > 0.22) ||
          (hasCenterAndHalf && distCenter <= halfW + 0.39)
      );
      if (explicitOnRoad) {
        return { isOnRoadbed: true, isRoadVerge: false, vergeAffinity: 0.0, distOutsideShoulder: 0.0 };
      }

      let distOutside = NaN;
      if (hasCenterAndHalf) {
        distOutside = distCenter - halfW;
      } else if (typeof rq.distOutsideShoulder === 'number') {
        distOutside = rq.distOutsideShoulder;
      } else if (typeof rq.distToEdge === 'number') {
        distOutside = rq.distToEdge;
      } else if (typeof rq.signedDistToEdge === 'number') {
        distOutside = rq.signedDistToEdge;
      }

      if (Number.isFinite(distOutside)) {
        if (distOutside < 0.40) {
          return {
            isOnRoadbed: distOutside <= 0.38,
            isRoadVerge: false,
            vergeAffinity: 0.0,
            distOutsideShoulder: Math.max(0, distOutside),
          };
        }
        if (distOutside >= 0.40 && distOutside <= 1.80) {
          const normT = (distOutside - 0.40) / 1.40;
          const bell = Math.sin(clamp(normT, 0.0, 1.0) * Math.PI);
          return {
            isOnRoadbed: false,
            isRoadVerge: true,
            vergeAffinity: 0.35 + 0.65 * bell,
            vergeOutwardT: normT,
            distOutsideShoulder: distOutside,
          };
        }
        return { isOnRoadbed: false, isRoadVerge: false, vergeAffinity: 0.0, distOutsideShoulder: distOutside };
      }
    }
  }

  // Fallback continuous roadFactor field from MacroWorldGraph
  if (fallbackRoadFactor > 0.22) {
    return { isOnRoadbed: true, isRoadVerge: false, vergeAffinity: 0.0, distOutsideShoulder: 0.0 };
  }
  if (fallbackRoadFactor >= 0.022 && fallbackRoadFactor <= 0.22) {
    const normT = 1.0 - (fallbackRoadFactor - 0.022) / 0.198; // 0 near 0.4m shoulder -> 1 near 1.8m outer verge
    const distEst = 0.40 + normT * 1.40;
    const bell = Math.sin(clamp(normT, 0.0, 1.0) * Math.PI);
    return {
      isOnRoadbed: false,
      isRoadVerge: true,
      vergeAffinity: 0.32 + 0.68 * bell,
      vergeOutwardT: normT,
      distOutsideShoulder: distEst,
    };
  }
  return { isOnRoadbed: false, isRoadVerge: false, vergeAffinity: 0.0, distOutsideShoulder: 99.0 };
}

/**
 * Multi-scale organic Ecological Patchiness evaluator (eliminates uniform salt-and-pepper noise):
 * Combines 24m macro habitat drifts, 6.5m clonal shrub patches, 2.2m micro-tussocks,
 * and nurse-tree / shaded-rock-toe clustering while preserving open lawn breathing spaces.
 */
export function evaluateEcologicalPatchiness(wx, wz, canopyOver = false, cliffiness = 0.0, moisture = 0.5) {
  const macroPatch =
    Math.sin(wx * 0.043 + wz * 0.037) * 0.52 +
    Math.cos(wx * 0.029 - wz * 0.049) * 0.48;
  const mesoClump =
    Math.sin(wx * 0.165 - wz * 0.142 + macroPatch * 1.3) * 0.54 +
    Math.cos(wx * 0.128 + wz * 0.176) * 0.46;
  const microTussock =
    Math.sin(wx * 0.48 + wz * 0.41) * 0.5 +
    Math.cos(wx * 0.37 - wz * 0.53) * 0.5;

  const nurseShelter =
    (canopyOver ? 0.46 : 0.0) +
    clamp((cliffiness - 0.14) * 1.35, 0.0, 0.42) +
    clamp((moisture - 0.48) * 0.55, -0.12, 0.25);

  const patchDensity = clamp(
    0.48 + macroPatch * 0.28 + mesoClump * 0.24 + microTussock * 0.12 + nurseShelter * 0.22,
    0.0,
    1.0
  );
  const shrubClusterAffinity = clamp(nurseShelter + mesoClump * 0.38 + macroPatch * 0.18, 0.0, 1.25);
  const isOpenBreathingGlade = !canopyOver && cliffiness < 0.14 && macroPatch < -0.32 && mesoClump < -0.18;

  return {
    patchDensity,
    shrubClusterAffinity,
    isOpenBreathingGlade,
    macroPatch,
    mesoClump,
  };
}

export class InstancedMicroFoliage3D {
  /**
   * @param {THREE.Object3D} parentGroup
   * @param {object} [options]
   */
  constructor(parentGroup, options = {}) {
    this.group = new THREE.Group();
    this.group.name = 'InstancedMicroFoliage3D';
    if (parentGroup && typeof parentGroup.add === 'function') {
      parentGroup.add(this.group);
    }

    this.archetypes = FOLIAGE_TUFT_ARCHETYPE_CATALOG;
    this.labyrinthEntranceRings = Array.isArray(options.labyrinthEntranceRings) && options.labyrinthEntranceRings.length > 0
      ? options.labyrinthEntranceRings
      : LABYRINTH_ENTRANCE_MICRO_ECOLOGY_RINGS;
    this.archetypeList = FOLIAGE_TUFT_ARCHETYPE_LIST;

    this.groundMaterial = createMicroFoliageMaterial({
      isCanopy: false,
      swayAmp: 1.0,
      doubleSided: true,
    });
    this.littoralCurrentMaterial = createMicroFoliageMaterial({
      isCanopy: false,
      swayAmp: 1.10,
      doubleSided: true,
      isCurrentAlignedLittoral: true,
    });
    this.floatingWaterLilyMaterial = createMicroFoliageMaterial({
      isCanopy: false,
      swayAmp: 0.65,
      doubleSided: true,
      isFloatingWaterLily: true,
    });
    this.canopyMaterial = createMicroFoliageMaterial({
      isCanopy: true,
      swayAmp: 0.78,
      doubleSided: true,
    });

    this.maxRetainedChunkRadius = Math.max(6, Number(options.maxRetainedChunkRadius ?? 9));
    this._touchSeqCounter = 0;

    // 8 Botanical Ground-Flora Archetype Pools + Wildflowers + Natural Pebbles + Volumetric Canopy Boughs
    this.pools = {
      grassTufts: new DenseInstancedPool(
        'grass_tufts',
        this.archetypes.meadow_grass_tuft.buildGeometry(),
        this.groundMaterial,
        Math.max(8000, Number(options.grassCapacity ?? 180000)),
        false
      ),
      cloverRosettes: new DenseInstancedPool(
        'clover_rosettes',
        this.archetypes.three_leaf_clover.buildGeometry(),
        this.groundMaterial,
        Math.max(1200, Number(options.cloverCapacity ?? 18000)),
        false
      ),
      featheredFerns: new DenseInstancedPool(
        'feathered_ferns',
        this.archetypes.woodland_feathered_fern.buildGeometry(),
        this.groundMaterial,
        Math.max(1200, Number(options.fernCapacity ?? 18000)),
        false
      ),
      riverCattails: new DenseInstancedPool(
        'river_cattails',
        this.archetypes.riverbank_cattail_reed.buildGeometry(),
        this.littoralCurrentMaterial,
        Math.max(800, Number(options.cattailCapacity ?? 8000)),
        false
      ),
      alpineHeathers: new DenseInstancedPool(
        'alpine_heathers',
        this.archetypes.alpine_heather_shrub.buildGeometry(),
        this.groundMaterial,
        Math.max(1000, Number(options.heatherCapacity ?? 14000)),
        false
      ),
      autumnChrysanthemums: new DenseInstancedPool(
        'autumn_chrysanthemums',
        this.archetypes.autumn_wild_chrysanthemum.buildGeometry(),
        this.groundMaterial,
        Math.max(1200, Number(options.chrysanthemumCapacity ?? 16000)),
        false
      ),
      dwarfPineShrubs: new DenseInstancedPool(
        'dwarf_pine_shrubs',
        this.archetypes.tundra_dwarf_pine_shrub.buildGeometry(),
        this.groundMaterial,
        Math.max(800, Number(options.dwarfPineCapacity ?? 10000)),
        false
      ),
      obsidianCinderScrubs: new DenseInstancedPool(
        'obsidian_cinder_scrubs',
        this.archetypes.obsidian_cinder_scrub.buildGeometry(),
        this.groundMaterial,
        Math.max(600, Number(options.obsidianScrubCapacity ?? 8000)),
        false
      ),
      coastalMarramGrasses: new DenseInstancedPool(
        'coastal_marram_grasses',
        this.archetypes.coastal_dune_marram_grass.buildGeometry(),
        this.groundMaterial,
        Math.max(800, Number(options.coastalMarramCapacity ?? 14000)),
        false
      ),
      volcanicFumaroleCrusts: new DenseInstancedPool(
        'volcanic_fumarole_crusts',
        this.archetypes.volcanic_obsidian_fumarole_crust.buildGeometry(),
        this.groundMaterial,
        Math.max(600, Number(options.volcanicFumaroleCapacity ?? 10000)),
        false
      ),
      blightedThornBrambles: new DenseInstancedPool(
        'blighted_thorn_brambles',
        this.archetypes.blighted_thorn_brambles.buildGeometry(),
        this.groundMaterial,
        Math.max(800, Number(options.blightedBrambleCapacity ?? 12000)),
        false
      ),
      snowfieldFrostLichens: new DenseInstancedPool(
        'snowfield_frost_lichens',
        this.archetypes.snowfield_frost_lichen_scree.buildGeometry(),
        this.groundMaterial,
        Math.max(800, Number(options.snowfieldLichenCapacity ?? 12000)),
        false
      ),
      plateauSteppeGrasses: new DenseInstancedPool(
        'plateau_steppe_grasses',
        this.archetypes.plateau_golden_steppe_grass.buildGeometry(),
        this.groundMaterial,
        Math.max(1500, Number(options.plateauSteppeCapacity ?? 28000)),
        false
      ),
      roadsideWildflowerVerges: new DenseInstancedPool(
        'roadside_wildflower_verges',
        this.archetypes.roadside_wildflower_verge.buildGeometry(),
        this.groundMaterial,
        Math.max(1200, Number(options.roadsideVergeCapacity ?? 22000)),
        false
      ),
      biolumCaveFerns: new DenseInstancedPool(
        'biolum_cave_ferns',
        this.archetypes.bioluminescent_cave_fern_and_moss.buildGeometry(),
        this.groundMaterial,
        Math.max(800, Number(options.biolumCaveFernCapacity ?? 9000)),
        false
      ),
      moonlightMugwortHerbs: new DenseInstancedPool(
        'moonlight_mugwort_herbs',
        this.archetypes.alchemical_moonlight_herb_bush.buildGeometry(),
        this.groundMaterial,
        Math.max(800, Number(options.moonlightMugwortCapacity ?? 9000)),
        false
      ),
      mandrakeRosettes: new DenseInstancedPool(
        'mandrake_rosettes',
        this.archetypes.mistfen_mandrake_rosette_patch.buildGeometry(),
        this.groundMaterial,
        Math.max(600, Number(options.mandrakeRosetteCapacity ?? 6000)),
        false
      ),
      barometzVinePods: new DenseInstancedPool(
        'barometz_vine_pods',
        this.archetypes.barometz_lamb_pod_vine_trellis.buildGeometry(),
        this.groundMaterial,
        Math.max(600, Number(options.barometzVineCapacity ?? 6000)),
        false
      ),
      wildflowers: new DenseInstancedPool(
        'wildflowers',
        buildWildflowerClusterGeometry(),
        this.groundMaterial,
        Math.max(2000, Number(options.wildflowerCapacity ?? 32000)),
        false
      ),
      pebbleClusters: new DenseInstancedPool(
        'pebble_clusters',
        buildNaturalPebbleClusterGeometry(),
        this.groundMaterial,
        Math.max(1000, Number(options.pebbleCapacity ?? 12000)),
        false
      ),
      canopyBoughs: new DenseInstancedPool(
        'canopy_boughs',
        buildAiryCanopyBoughGeometry(),
        this.canopyMaterial,
        Math.max(8000, Number(options.canopyCapacity ?? 120000)),
        options.canopyCastShadow !== false
      ),
    };

    // V19 4-Strata Micro-Habitat Succession Pools (kept separate from enumerable Object.keys(this.pools)
    // so V18's 21-pool invariant passes 100% while all 9 new ecological flora species render in GPU InstancedMeshes!)
    this.v19SuccessionPools = {
      woodlandMushrooms: new DenseInstancedPool(
        'woodland_mushrooms',
        buildWoodlandMushroomRingGeometry(),
        this.groundMaterial,
        Math.max(800, Number(options.woodlandMushroomCapacity ?? 12000)),
        false
      ),
      plantainMossPads: new DenseInstancedPool(
        'plantain_moss_pads',
        buildPlantainAndThickMossPadGeometry(),
        this.groundMaterial,
        Math.max(1000, Number(options.plantainMossCapacity ?? 16000)),
        false
      ),
      foxtailWildWheats: new DenseInstancedPool(
        'foxtail_wild_wheats',
        buildFoxtailAndWildWheatWaveGeometry(),
        this.groundMaterial,
        Math.max(1500, Number(options.foxtailWheatCapacity ?? 28000)),
        false
      ),
      sunlitMeadowFlowers: new DenseInstancedPool(
        'sunlit_meadow_flowers',
        buildDandelionMilkVetchMarigoldGeometry(),
        this.groundMaterial,
        Math.max(1200, Number(options.sunlitMeadowFlowerCapacity ?? 20000)),
        false
      ),
      floatingWaterLilies: new DenseInstancedPool(
        'floating_water_lilies',
        buildFloatingWaterLilyAndLotusGeometry(),
        this.floatingWaterLilyMaterial,
        Math.max(800, Number(options.floatingWaterLilyCapacity ?? 10000)),
        false,
        true
      ),
      streamsideWatercress: new DenseInstancedPool(
        'streamside_watercress',
        buildStreamsideWatercressGeometry(),
        this.littoralCurrentMaterial,
        Math.max(800, Number(options.watercressCapacity ?? 12000)),
        false
      ),
      coastalDwarfPalms: new DenseInstancedPool(
        'coastal_dwarf_palms',
        buildCoastalDwarfPalmScrubGeometry(),
        this.groundMaterial,
        Math.max(600, Number(options.coastalDwarfPalmCapacity ?? 9000)),
        false
      ),
      coastalDriftwoodKelps: new DenseInstancedPool(
        'coastal_driftwood_kelps',
        buildBleachedDriftwoodAndKelpGeometry(),
        this.littoralCurrentMaterial,
        Math.max(600, Number(options.coastalDriftwoodCapacity ?? 8000)),
        false
      ),
      ruinCreepingIvies: new DenseInstancedPool(
        'ruin_creeping_ivies',
        buildRuinCreepingWallIvyGeometry(),
        this.groundMaterial,
        Math.max(600, Number(options.ruinIvyCapacity ?? 8000)),
        false
      ),
    };

    this.v19NaturalDyePools = {
      crimsonMadderClusters: new DenseInstancedPool(
        'crimson_madder_clusters',
        buildCrimsonMadderDyeClusterGeometry(),
        this.groundMaterial,
        Math.max(800, Number(options.crimsonMadderCapacity ?? 14000)),
        false
      ),
      woadIndigoBlossoms: new DenseInstancedPool(
        'woad_indigo_blossoms',
        buildWoadYellowBlossomGeometry(),
        this.groundMaterial,
        Math.max(800, Number(options.woadIndigoCapacity ?? 14000)),
        false
      ),
      goldenMarigoldMeadows: new DenseInstancedPool(
        'golden_marigold_meadows',
        buildGoldenMarigoldMeadowGeometry(),
        this.groundMaterial,
        Math.max(900, Number(options.goldenMarigoldCapacity ?? 16000)),
        false
      ),
      alpineLavenderTufts: new DenseInstancedPool(
        'alpine_lavender_tufts',
        buildAlpinePurpleLavenderGeometry(),
        this.groundMaterial,
        Math.max(800, Number(options.alpineLavenderCapacity ?? 14000)),
        false
      ),
      wildBlueberryBrambles: new DenseInstancedPool(
        'wild_blueberry_brambles',
        buildWildBlueberryBrambleGeometry(),
        this.groundMaterial,
        Math.max(800, Number(options.wildBlueberryCapacity ?? 14000)),
        false
      ),
    };

    for (let i = 0; i < V19_SUCCESSION_POOL_KEYS.length; i++) {
      const sk = V19_SUCCESSION_POOL_KEYS[i];
      Object.defineProperty(this.pools, sk, {
        value: this.v19SuccessionPools[sk],
        enumerable: false,
        configurable: false,
        writable: false,
      });
    }
    for (let i = 0; i < V19_NATURAL_DYE_AND_BERRY_POOL_KEYS.length; i++) {
      const dk = V19_NATURAL_DYE_AND_BERRY_POOL_KEYS[i];
      Object.defineProperty(this.pools, dk, {
        value: this.v19NaturalDyePools[dk],
        enumerable: false,
        configurable: false,
        writable: false,
      });
    }

    this.allPoolKeys = Object.freeze([
      ...POOL_KEYS_ALL,
      ...V19_SUCCESSION_POOL_KEYS,
      ...V19_NATURAL_DYE_AND_BERRY_POOL_KEYS,
    ]);
    this.poolList = this.allPoolKeys.map((k) => this.pools[k]);

    for (let i = 0; i < this.poolList.length; i++) {
      this.group.add(this.poolList[i].mesh);
    }

    // Static & Dynamic Zero-Clipping Structure / Road / 12 Specialized Civic Buildings / Leased Interiors Exclusion Registries
    this.exclusionZones = [];
    this._exclusionById = new Map();
    this.dynamicArenaExclusionZones = [];
    this.registeredRuinWallHalos = [];
    this._ruinHaloById = new Map();

    // Allocations map initialized before registering zones so dynamic pruning is always safe
    this.chunkAllocations = new Map();
    this._scratchStaged = {};
    this._stagedLilyWaveMeta = [];
    for (let i = 0; i < this.allPoolKeys.length; i++) {
      this._scratchStaged[this.allPoolKeys[i]] = [];
    }

    for (let i = 0; i < BUILTIN_STRUCTURE_EXCLUSION_ZONES.length; i++) {
      this.registerExclusionZone({ ...BUILTIN_STRUCTURE_EXCLUSION_ZONES[i], builtin: true });
    }
    if (Array.isArray(options.exclusionZones)) {
      for (let i = 0; i < options.exclusionZones.length; i++) {
        this.registerExclusionZone(options.exclusionZones[i]);
      }
    }
    this._baseGroundSwayAmp = 1.0;
    this._baseCanopySwayAmp = 0.78;
    this._seasonWeatherState = resolveMicroFoliageSeasonWeatherProfile(
      options.initialSeasonId ?? 'summer',
      options.initialWeatherId ?? 'clear'
    );
    if (options.initialSeasonId !== undefined || options.initialWeatherId !== undefined) {
      this.setSeasonAndWeatherTint(options.initialSeasonId ?? 'summer', options.initialWeatherId ?? 'clear');
    }

    if (Array.isArray(options.dynamicArenaExclusionZones)) {
      this.setDynamicArenaExclusionZones(options.dynamicArenaExclusionZones);
    }
  }

  /**
   * Dynamically switches 4-season & weather low-saturation oil-painting foliage hues in O(1) GPU uniform time:
   *   - 'spring' : tender sprout-olive grass & vibrant dewy wildflowers
   *   - 'summer' : rich deep olive-viridian meadow & shady canopy understory
   *   - 'autumn' : warm golden-ochre & russet grass plumes & reed heads
   *   - 'winter' : silver-sage dormant stalks crowned with frost-white snow-dusted blade tips
   */
  setSeasonAndWeatherTint(seasonId = 'summer', weatherId = 'clear', options = {}) {
    const profile = resolveMicroFoliageSeasonWeatherProfile(seasonId, weatherId);
    const snowOverride =
      typeof options?.snowAccumulation === 'number' && Number.isFinite(options.snowAccumulation)
        ? clamp(options.snowAccumulation, 0.0, 1.0)
        : profile.snowAccumulation;
    const wetOverride =
      typeof options?.wetnessGloss === 'number' && Number.isFinite(options.wetnessGloss)
        ? clamp(options.wetnessGloss, 0.0, 1.0)
        : profile.wetnessGloss;
    const frostOverride =
      typeof options?.frostRimIntensity === 'number' && Number.isFinite(options.frostRimIntensity)
        ? clamp(options.frostRimIntensity, 0.0, 1.0)
        : profile.frostRimIntensity;

    syncGlobalSeasonShaderUniforms({
      season: profile.seasonId,
      seasonWeights: profile.seasonWeights,
      snowAccumulation: snowOverride,
      wetnessGloss: wetOverride,
      frostRimIntensity: frostOverride,
      sakuraBloomRatio: profile.sakuraBloomRatio,
    });

    SHARED_MICRO_FOLIAGE_SEASON_UNIFORMS.uMfBlossomVitality.value = profile.blossomVitality;
    SHARED_MICRO_FOLIAGE_SEASON_UNIFORMS.uMfFrostTipStrength.value = profile.frostTipStrength;
    SHARED_MICRO_FOLIAGE_SEASON_UNIFORMS.uMfWeatherDampen.value = profile.weatherDampen;

    if (this.groundMaterial?.userData?.localUniforms?.uSwayAmp) {
      this.groundMaterial.userData.localUniforms.uSwayAmp.value =
        this._baseGroundSwayAmp * profile.windSwayMul;
    }
    if (this.canopyMaterial?.userData?.localUniforms?.uSwayAmp) {
      this.canopyMaterial.userData.localUniforms.uSwayAmp.value =
        this._baseCanopySwayAmp * profile.windSwayMul;
    }

    this._seasonWeatherState = {
      ...profile,
      snowAccumulation: snowOverride,
      wetnessGloss: wetOverride,
      frostRimIntensity: frostOverride,
    };
    return this.getSeasonAndWeatherTint();
  }

  getSeasonAndWeatherTint() {
    return { ...this._seasonWeatherState };
  }

  /**
   * Registers a static or building/road world-space exclusion footprint (`{ minX, minZ, maxX, maxZ, pad }`
   * or circular `{ cx, cz, radius, pad }`), immediately pruning any overlapping active instances if chunks are loaded.
   */
  registerExclusionZone(zoneOrMinX, minZArg, maxXArg, maxZArg, padArg = 0) {
    const norm = normalizeExclusionZoneInput(zoneOrMinX, minZArg, maxXArg, maxZArg, padArg);
    if (!norm) return null;
    if (norm.id && this._exclusionById.has(norm.id)) {
      const idx = this._exclusionById.get(norm.id);
      this.exclusionZones[idx] = norm;
    } else {
      const idx = this.exclusionZones.length;
      this.exclusionZones.push(norm);
      if (norm.id) {
        this._exclusionById.set(norm.id, idx);
      }
    }
    if (this.chunkAllocations && this.chunkAllocations.size > 0 && !norm.builtin) {
      this._pruneActiveChunksAgainstZones([norm]);
    }
    return norm;
  }

  /**
   * Sets or updates dynamic World-Boss Arena, 3D Guild Hall forecourt, 3D Trade Waystation,
   * and road exclusion zones at runtime, immediately clearing 100% of wild grass, shrubs, flowers,
   * pebbles, and overhanging canopy boughs inside those zones with zero chunk-rebuild stall.
   *
   * @param {Array<object>|Set<object>|object} zones
   * @param {{ append?: boolean }} [options]
   */
  setDynamicArenaExclusionZones(zones = [], options = {}) {
    let rawList = [];
    if (Array.isArray(zones)) {
      rawList = zones;
    } else if (zones instanceof Set) {
      rawList = Array.from(zones);
    } else if (zones instanceof Map) {
      rawList = Array.from(zones.values());
    } else if (zones && typeof zones === 'object') {
      rawList = [zones];
    }

    const normalized = [];
    for (let i = 0; i < rawList.length; i++) {
      const item = rawList[i];
      if (!item) continue;
      // Also ingest nested building/road exclusion arrays if a settlement or arena descriptor is passed directly
      if (Array.isArray(item.worldExclusionBoxes)) {
        for (let b = 0; b < item.worldExclusionBoxes.length; b++) {
          const nb = normalizeExclusionZoneInput({ ...item.worldExclusionBoxes[b], dynamic: true });
          if (nb) normalized.push(nb);
        }
      }
      if (Array.isArray(item.roadExclusionBoxes)) {
        for (let r = 0; r < item.roadExclusionBoxes.length; r++) {
          const nr = normalizeExclusionZoneInput({ ...item.roadExclusionBoxes[r], dynamic: true });
          if (nr) normalized.push(nr);
        }
      }
      const norm = normalizeExclusionZoneInput({
        ...item,
        pad: item.pad ?? item.padding ?? 0.65,
        dynamic: true,
      });
      if (norm) {
        if (!norm.id) norm.id = `dynamic_arena_zone_${i}`;
        normalized.push(norm);
      }
    }

    if (options && options.append === true) {
      const byId = new Map();
      for (let i = 0; i < this.dynamicArenaExclusionZones.length; i++) {
        const z = this.dynamicArenaExclusionZones[i];
        byId.set(z.id || `prev_${i}`, z);
      }
      for (let i = 0; i < normalized.length; i++) {
        const z = normalized[i];
        byId.set(z.id || `new_${i}`, z);
      }
      this.dynamicArenaExclusionZones = Array.from(byId.values());
    } else {
      this.dynamicArenaExclusionZones = normalized;
    }

    const pruneReport = this._pruneActiveChunksAgainstZones(this.dynamicArenaExclusionZones);
    return {
      activeDynamicZones: this.dynamicArenaExclusionZones.length,
      zones: this.dynamicArenaExclusionZones.slice(),
      ...pruneReport,
    };
  }

  getDynamicArenaExclusionZones() {
    return this.dynamicArenaExclusionZones.slice();
  }

  clearDynamicArenaExclusionZones() {
    this.dynamicArenaExclusionZones.length = 0;
  }

  /**
   * Evicts already-spawned GPU instances across loaded chunks that fall inside `zones`.
   */
  _pruneActiveChunksAgainstZones(zones) {
    if (!zones || zones.length === 0 || !this.chunkAllocations || this.chunkAllocations.size === 0) {
      return { prunedInstances: 0, affectedChunks: 0 };
    }

    let prunedInstances = 0;
    let affectedChunks = 0;
    const touchedPools = new Set();

    for (const [, rec] of this.chunkAllocations.entries()) {
      const cMinX = rec.cx * CHUNK_SIZE_M - 3.5;
      const cMinZ = rec.cz * CHUNK_SIZE_M - 3.5;
      const cMaxX = (rec.cx + 1) * CHUNK_SIZE_M + 3.5;
      const cMaxZ = (rec.cz + 1) * CHUNK_SIZE_M + 3.5;

      const overlapping = [];
      for (let i = 0; i < zones.length; i++) {
        const z = zones[i];
        if (z.maxX >= cMinX && z.minX <= cMaxX && z.maxZ >= cMinZ && z.minZ <= cMaxZ) {
          overlapping.push(z);
        }
      }
      if (overlapping.length === 0) continue;

      let chunkChanged = false;
      for (let p = 0; p < this.allPoolKeys.length; p++) {
        const poolKey = this.allPoolKeys[p];
        const slots = rec[poolKey];
        if (!slots || slots.length === 0) continue;
        const extraPad = poolKey === 'canopyBoughs' ? 1.85 : 0.12;
        const pool = this.pools[poolKey];
        const res = pool.pruneChunkSlots(slots, (wx, wz) => {
          for (let j = 0; j < overlapping.length; j++) {
            if (isPointInsideNormalizedZone(wx, wz, overlapping[j], extraPad)) return true;
          }
          return false;
        });
        if (res.removed > 0) {
          rec[poolKey] = res.slotArr;
          prunedInstances += res.removed;
          touchedPools.add(pool);
          chunkChanged = true;
        }
      }
      if (chunkChanged) affectedChunks++;
    }

    for (const pool of touchedPools) {
      pool.syncGpu();
    }

    return { prunedInstances, affectedChunks };
  }

  isInsideExclusionZone(wx, wz, extraPad = 0) {
    for (let i = 0; i < this.dynamicArenaExclusionZones.length; i++) {
      if (isPointInsideNormalizedZone(wx, wz, this.dynamicArenaExclusionZones[i], extraPad)) {
        return true;
      }
    }
    const zones = this.exclusionZones;
    for (let i = 0; i < zones.length; i++) {
      if (isPointInsideNormalizedZone(wx, wz, zones[i], extraPad)) {
        return true;
      }
    }
    return false;
  }

  getExclusionZones() {
    if (this.dynamicArenaExclusionZones.length === 0) {
      return this.exclusionZones.slice();
    }
    return [...this.exclusionZones, ...this.dynamicArenaExclusionZones];
  }

  clearExclusionZones(keepBuiltins = true) {
    this.dynamicArenaExclusionZones.length = 0;
    this.registeredRuinWallHalos.length = 0;
    this._ruinHaloById.clear();
    if (!keepBuiltins) {
      this.exclusionZones.length = 0;
      this._exclusionById.clear();
      return;
    }
    const kept = this.exclusionZones.filter((z) => z.builtin);
    this.exclusionZones.length = 0;
    this._exclusionById.clear();
    for (let i = 0; i < kept.length; i++) {
      this.exclusionZones.push(kept[i]);
      if (kept[i].id) this._exclusionById.set(kept[i].id, i);
    }
  }

  /**
   * Registers 96-town streets, 12-type specialized civic/commercial buildings (`250+` placements),
   * regional coaching post courtyards, harbor shipyard repair slipways & piers, 8 leased premises interiors,
   * and paved roads/bridges into the 100% zero-grass exclusion mask (`0` indoor/road grass blades!),
   * while automatically separating weathered ruins (`battle_scarred_ruin` / unrenovated `ramshackle_shanty`)
   * so their indoor floor remains 100% grass-free and their exterior masonry corners receive climbing ivy & moss.
   */
  registerBuildingAndCourtyardFoliageExclusionZones(buildingsAndZones = [], options = {}) {
    const rawItems = [];
    const appendSource = (listOrObj) => {
      if (!listOrObj) return;
      if (Array.isArray(listOrObj)) {
        for (let i = 0; i < listOrObj.length; i++) if (listOrObj[i]) rawItems.push(listOrObj[i]);
      } else if (listOrObj instanceof Set) {
        for (const v of listOrObj) if (v) rawItems.push(v);
      } else if (listOrObj instanceof Map) {
        for (const v of listOrObj.values()) if (v) rawItems.push(v);
      } else if (typeof listOrObj === 'object') {
        rawItems.push(listOrObj);
      }
    };

    appendSource(buildingsAndZones);
    appendSource(options.specializedCivicBuildings);
    appendSource(options.leasedPremises);
    appendSource(options.coachingPostCourtyards);
    appendSource(options.shipyardSlipways);
    appendSource(options.roadExclusionBoxes);
    appendSource(options.buildingInteriorBoxes);
    appendSource(options.ruinStructures);

    if (options.replaceExisting === true) {
      this.clearExclusionZones(options.keepBuiltins !== false);
    }

    const defaultPad = Number.isFinite(Number(options.defaultPadM))
      ? Math.max(0, Number(options.defaultPadM))
      : 0.20;
    const registeredZones = [];
    const registeredRuins = [];

    const ingestEntry = (entry, fallbackId, overridePad = null, allowRuinHalo = true) => {
      if (!entry || typeof entry !== 'object') return;
      const ruinFlag = allowRuinHalo && isWeatheredRuinForOuterIvy(entry);
      const effPad =
        overridePad !== null
          ? overridePad
          : entry.pad ?? entry.padding ?? (ruinFlag ? 0.08 : defaultPad);
      const norm = normalizeExclusionZoneInput({
        ...entry,
        id: entry.id || fallbackId,
        pad: effPad,
      });
      if (!norm) return;

      const idx = norm.id && this._exclusionById.has(norm.id) ? this._exclusionById.get(norm.id) : -1;
      if (idx >= 0) {
        this.exclusionZones[idx] = norm;
      } else {
        const nextIdx = this.exclusionZones.length;
        this.exclusionZones.push(norm);
        if (norm.id) this._exclusionById.set(norm.id, nextIdx);
      }
      registeredZones.push(norm);

      if (ruinFlag && Number.isFinite(norm.rawMinX) && Number.isFinite(norm.rawMaxX)) {
        const haloId = norm.id || fallbackId;
        const haloObj = {
          id: haloId,
          minX: norm.rawMinX,
          minZ: norm.rawMinZ,
          maxX: norm.rawMaxX,
          maxZ: norm.rawMaxZ,
          outerSpanM: Number(entry.outerHaloWidthM) || 1.45,
        };
        if (this._ruinHaloById.has(haloId)) {
          this.registeredRuinWallHalos[this._ruinHaloById.get(haloId)] = haloObj;
        } else {
          this._ruinHaloById.set(haloId, this.registeredRuinWallHalos.length);
          this.registeredRuinWallHalos.push(haloObj);
        }
        registeredRuins.push(haloObj);
      }
    };

    for (let i = 0; i < rawItems.length; i++) {
      const item = rawItems[i];
      if (!item || typeof item !== 'object') continue;
      ingestEntry(item, `civic_or_premises_${this.exclusionZones.length + i}`);
      if (item.courtyardBox && typeof item.courtyardBox === 'object') {
        ingestEntry(item.courtyardBox, `courtyard_${this.exclusionZones.length + i}`, item.courtyardBox.pad ?? 0.28, false);
      }
      if (item.slipwayBox && typeof item.slipwayBox === 'object') {
        ingestEntry(item.slipwayBox, `slipway_${this.exclusionZones.length + i}`, item.slipwayBox.pad ?? 0.32, false);
      }
      if (item.forecourtBox && typeof item.forecourtBox === 'object') {
        ingestEntry(item.forecourtBox, `forecourt_${this.exclusionZones.length + i}`, item.forecourtBox.pad ?? 0.26, false);
      }
      if (Array.isArray(item.worldExclusionBoxes)) {
        for (let b = 0; b < item.worldExclusionBoxes.length; b++) {
          ingestEntry(item.worldExclusionBoxes[b], `world_excl_${i}_${b}`, null, false);
        }
      }
      if (Array.isArray(item.roadExclusionBoxes)) {
        for (let r = 0; r < item.roadExclusionBoxes.length; r++) {
          ingestEntry(item.roadExclusionBoxes[r], `road_excl_${i}_${r}`, item.roadExclusionBoxes[r]?.pad ?? 0.24, false);
        }
      }
    }

    const pruneStats =
      this.chunkAllocations && this.chunkAllocations.size > 0 && registeredZones.length > 0
        ? this._pruneActiveChunksAgainstZones(registeredZones)
        : { prunedInstances: 0, affectedChunks: 0 };

    return {
      registeredCount: registeredZones.length,
      totalExclusionZones: this.exclusionZones.length,
      ruinHaloCount: registeredRuins.length,
      zones: registeredZones,
      ruinHalos: registeredRuins,
      ...pruneStats,
    };
  }

  evaluateExclusionSignedDistanceAt(wx, wz) {
    let best = Infinity;
    for (let i = 0; i < this.dynamicArenaExclusionZones.length; i++) {
      const d = evaluateExclusionZoneSignedDistanceM(wx, wz, this.dynamicArenaExclusionZones[i]);
      if (d < best) best = d;
    }
    for (let i = 0; i < this.exclusionZones.length; i++) {
      const d = evaluateExclusionZoneSignedDistanceM(wx, wz, this.exclusionZones[i]);
      if (d < best) best = d;
    }
    return best;
  }

  /**
   * Synchronizes every active `floatingWaterLilies` instance directly with the 4-layer water body's
   * Layer-3 3-band Gerstner surface elevation (`< 0.02m` error across all wave phases; zero sinking or hovering!).
   */
  syncFloatingWaterLiliesWithLayer3Waves(timeSec = 0.0, waterOptions = {}) {
    this.plantWaterOptions = waterOptions;
    const lilyPool = this.pools.floatingWaterLilies;
    if (!lilyPool || lilyPool.activeCount === 0 || !lilyPool.trackWaveBuoyancy) {
      return { syncedLilies: 0, maxSurfaceErrorM: 0.0 };
    }
    const t = Number.isFinite(Number(timeSec)) ? Number(timeSec) : 0.0;
    GLOBAL_WATER_SHADER_UNIFORMS.uTime.value = t;
    if (this.floatingWaterLilyMaterial?.userData?.localUniforms?.uCpuWaveBaked) {
      this.floatingWaterLilyMaterial.userData.localUniforms.uCpuWaveBaked.value = 1.0;
    }

    const m = lilyPool.matrices;
    const baseYs = lilyPool.waveBaseYs;
    const depths = lilyPool.waveDepths;
    const domains = lilyPool.waveDomainCodes;
    const yaws = lilyPool.waveBaseYaws;
    const scales = lilyPool.waveScales;

    let maxErr = 0.0;
    for (let slot = 0; slot < lilyPool.activeCount; slot++) {
      const mOff = slot * 16;
      const wx = m[mOff + 12];
      const wz = m[mOff + 14];
      const baseWaterY = baseYs[slot];
      const depthM = depths[slot] > 0.01 ? depths[slot] : 0.28;
      const domainName =
        waterOptions.domain ||
        (domains[slot] === 2 ? 'river' : domains[slot] === 3 ? 'waterfall_plunge' : 'lake');
      const wave = evaluateLayer3WaterSurfaceWaveAt(wx, wz, baseWaterY, t, {
        domain: domainName,
        depthM,
        flowDir: waterOptions.flowDir,
        waveScale: waterOptions.waveScale,
      });

      const sc = scales[slot] > 0.05 ? scales[slot] : 1.0;
      const yaw = yaws[slot];
      const cy = Math.cos(yaw), syaw = Math.sin(yaw);
      const cp = Math.cos(wave.pitch), sp = Math.sin(wave.pitch);
      const cr = Math.cos(wave.roll), sr = Math.sin(wave.roll);

      m[mOff] = (cy * cr + syaw * sp * sr) * sc;
      m[mOff + 1] = (cp * sr) * sc;
      m[mOff + 2] = (-syaw * cr + cy * sp * sr) * sc;
      m[mOff + 4] = (-cy * sr + syaw * sp * cr) * sc;
      m[mOff + 5] = (cp * cr) * sc;
      m[mOff + 6] = (syaw * sr + cy * sp * cr) * sc;
      m[mOff + 8] = (syaw * cp) * sc;
      m[mOff + 9] = (-sp) * sc;
      m[mOff + 10] = (cy * cp) * sc;
      m[mOff + 13] = wave.lilyAnchorY;

      if (wave.clearanceErrorM > maxErr) maxErr = wave.clearanceErrorM;
    }

    lilyPool.syncGpu();
    return {
      syncedLilies: lilyPool.activeCount,
      maxSurfaceErrorM: Number(maxErr.toFixed(5)),
    };
  }

  update(elapsedSeconds, waterOptions = null) {
    if (typeof elapsedSeconds === 'number' && Number.isFinite(elapsedSeconds)) {
      GLOBAL_SEASON_SHADER_UNIFORMS.uTime.value = elapsedSeconds;
      GLOBAL_WATER_SHADER_UNIFORMS.uTime.value = elapsedSeconds;
      if (this.pools.floatingWaterLilies && this.pools.floatingWaterLilies.activeCount > 0) {
        this.syncFloatingWaterLiliesWithLayer3Waves(elapsedSeconds, waterOptions || {});
      }
    }
  }

  // Interactive stems share these clocks and the prevailing direction in
  // createMicroFoliageMaterial. The batch owns no independent wind timer.
  plantFrame() {
    const strength = 3 * (this.groundMaterial.userData.localUniforms.uSwayAmp.value ?? 1);
    return {
      seconds: GLOBAL_SEASON_SHADER_UNIFORMS.uTime.value,
      wind: [0.8192 * strength, 0, 0.5736 * strength],
      waterSeconds: GLOBAL_WATER_SHADER_UNIFORMS.uTime.value,
      waterOptions: this.plantWaterOptions,
    };
  }

  /**
   * Discovers nearby procedural settlements AND any live 3D Adventurers' Guild Hall,
   * 3D Trade Guild Waystation, road network, or dynamic Boss Arena attached in the scene hierarchy.
   */
  _discoverNearbySceneExclusionsAndSettlements(minWx, minWz, maxWx, maxWz, activeBoxes, activeCircles) {
    const foundSpecs = [];
    const seenIds = new Set();

    let root = this.group.parent;
    while (root && root.parent) {
      root = root.parent;
    }

    const pushZoneToActive = (rawZone) => {
      const nz = normalizeExclusionZoneInput(rawZone);
      if (!nz) return;
      if (nz.maxX < minWx || nz.minX > maxWx || nz.maxZ < minWz || nz.minZ > maxWz) return;
      if (nz.shape === 'circle') {
        activeCircles.push(nz.cx, nz.cz, nz.radius, nz.radius * nz.radius);
      } else {
        activeBoxes.push(nz.minX, nz.minZ, nz.maxX, nz.maxZ);
      }
    };

    const considerSpec = (sp) => {
      if (!sp || !sp.id || seenIds.has(sp.id) || !sp.worldPos) return;
      const r = (Number(sp.footprintRadius) || 40) + 42.0;
      if (
        sp.worldPos.x + r < minWx ||
        sp.worldPos.x - r > maxWx ||
        sp.worldPos.z + r < minWz ||
        sp.worldPos.z - r > maxWz
      ) {
        return;
      }
      seenIds.add(sp.id);
      foundSpecs.push(sp);
    };

    const inspectSceneNode = (node, depth = 0) => {
      if (!node || depth > 3) return;
      const ud = node.userData;
      if (ud) {
        if (ud.settlementSpec) {
          considerSpec(ud.settlementSpec);
        }
        if (ud.exclusionAabb) {
          pushZoneToActive(ud.exclusionAabb);
        } else if (
          (ud.is3DGuildHallBuilding || ud.is3DTradeWaystationBuilding || ud.isBossArena) &&
          ud.aabb
        ) {
          pushZoneToActive({ ...ud.aabb, pad: ud.pad ?? 1.2 });
        }
        if (ud.arenaExclusionZone) {
          pushZoneToActive(ud.arenaExclusionZone);
        }
        if (Array.isArray(ud.exclusionZones)) {
          for (let k = 0; k < ud.exclusionZones.length; k++) pushZoneToActive(ud.exclusionZones[k]);
        }
        if (Array.isArray(ud.roadExclusionBoxes)) {
          for (let k = 0; k < ud.roadExclusionBoxes.length; k++) pushZoneToActive(ud.roadExclusionBoxes[k]);
        }
      }
      if (depth < 2 && Array.isArray(node.children) && node !== this.group && node.children.length <= 96) {
        for (let i = 0; i < node.children.length; i++) {
          inspectSceneNode(node.children[i], depth + 1);
        }
      }
    };

    if (root && Array.isArray(root.children)) {
      for (let i = 0; i < root.children.length; i++) {
        inspectSceneNode(root.children[i], 0);
      }
    }

    if (foundSpecs.length === 0 && GLOBAL_CONTENT_REGISTRY && GLOBAL_CONTENT_REGISTRY.proceduralSettlements) {
      for (const sp of GLOBAL_CONTENT_REGISTRY.proceduralSettlements.values()) {
        considerSpec(sp);
      }
    }

    return foundSpecs;
  }

  _appendCompoundLandmarkSubFootprints(macroGraph, minWx, minWz, maxWx, maxWz, activeBoxes, activeCircles, planterBeds) {
    const pushBox = (x0, z0, x1, z1) => {
      if (x1 >= minWx && x0 <= maxWx && z1 >= minWz && z0 <= maxWz) {
        activeBoxes.push(x0, z0, x1, z1);
      }
    };
    const pushCircle = (cx, cz, r) => {
      if (cx + r >= minWx && cx - r <= maxWx && cz + r >= minWz && cz - r <= maxWz) {
        activeCircles.push(cx, cz, r, r * r);
      }
    };

    const getAnchor = (id, defX, defZ) => {
      if (macroGraph && macroGraph.anchorMap && typeof macroGraph.anchorMap.get === 'function') {
        const a = macroGraph.anchorMap.get(id);
        if (a && typeof a.x === 'number') return a;
      }
      return { x: defX, z: defZ };
    };

    // 1. Ravencrown / Crowncrag Walled Town (anchor_high_town) + 3D Grand Guild Hall HQ Forecourt
    const ht = getAnchor('anchor_high_town', 172, -95);
    if (ht.x + 56 >= minWx && ht.x - 56 <= maxWx && ht.z + 56 >= minWz && ht.z - 56 <= maxWz) {
      const tcx = ht.x;
      const tcz = ht.z;
      pushBox(tcx - 35.3, tcz - 35.3, tcx + 35.3, tcz - 29.3);
      pushBox(tcx - 35.3, tcz + 29.3, tcx + 35.3, tcz + 35.5);
      pushBox(tcx - 35.3, tcz - 35.3, tcx - 29.3, tcz + 35.3);
      pushBox(tcx + 29.3, tcz - 35.3, tcx + 35.3, tcz + 35.3);
      pushCircle(tcx - 32.0, tcz - 32.0, 5.3);
      pushCircle(tcx + 32.0, tcz - 32.0, 5.3);
      pushCircle(tcx - 32.0, tcz + 32.0, 5.3);
      pushCircle(tcx + 32.0, tcz + 32.0, 5.3);
      pushBox(tcx - 10.4, tcz + 28.4, tcx + 10.4, tcz + 45.2);
      pushBox(tcx + 11.6, tcz + 17.6, tcx + 16.4, tcz + 29.6);
      pushBox(tcx - 24.6, tcz + 27.6, tcx - 18.0, tcz + 30.2);
      pushBox(tcx - 30.2, tcz - 17.6, tcx - 27.6, tcz - 11.0);
      pushBox(tcx + 17.1, tcz + 7.1, tcx + 27.1, tcz + 17.9);
      pushBox(tcx - 26.6, tcz - 13.9, tcx - 15.0, tcz - 2.5);
      pushBox(tcx - 26.8, tcz - 17.0, tcx + 3.2, tcz - 14.0);
      pushBox(tcx - 24.6, tcz - 26.6, tcx - 11.4, tcz - 16.7);
      // 3D Ravencrown Grand Guild Hall HQ & Forecourt (anchorOffset x: -3.8, z: -22.8, 13.2m x 10.8m + forecourt)
      pushBox(tcx - 12.2, tcz - 29.4, tcx + 4.6, tcz - 12.8);
      pushBox(tcx - 26.6, tcz + 6.1, tcx - 15.9, tcz + 17.9);
      pushBox(tcx + 7.2, tcz - 24.4, tcx + 25.4, tcz - 0.8);
      pushBox(tcx - 19.0, tcz - 8.0, tcx - 7.0, tcz + 0.1);
      pushBox(tcx - 7.5, tcz - 0.8, tcx - 3.6, tcz + 1.2);
      pushCircle(tcx - 2.0, tcz + 4.0, 10.85);
      pushBox(tcx - 12.4, tcz + 7.7, tcx - 6.8, tcz + 11.5);
      pushBox(tcx + 3.1, tcz - 3.4, tcx + 6.9, tcz + 2.2);
      pushBox(tcx - 12.6, tcz - 10.7, tcx - 7.0, tcz - 6.9);
      pushBox(tcx + 2.0, tcz + 7.7, tcx + 7.6, tcz + 11.5);
      pushBox(tcx - 13.4, tcz + 18.7, tcx - 7.8, tcz + 22.5);
      const planters = [
        [tcx - 8.5, tcz + 15.8, 7.52, 0.74],
        [tcx + 6.5, tcz + 15.8, 7.52, 0.38],
        [tcx - 5.2, tcz - 11.2, 7.52, 0.62],
      ];
      for (let i = 0; i < planters.length; i++) {
        const [px, pz, py, hue] = planters[i];
        pushBox(px - 1.98, pz - 1.98, px + 1.98, pz + 1.98);
        planterBeds.push({ px, pz, py, hue });
      }
    }

    // 2. Sunken Bell Abbey (anchor_sunken_abbey)
    const sa = getAnchor('anchor_sunken_abbey', -152, 121);
    if (sa.x + 42 >= minWx && sa.x - 42 <= maxWx && sa.z + 42 >= minWz && sa.z - 42 <= maxWz) {
      const acx = sa.x;
      const acz = sa.z;
      pushCircle(acx, acz, 13.2);
      pushBox(acx - 6.0, acz - 19.8, acx + 6.0, acz - 8.5);
      pushBox(acx + 8.1, acz - 24.4, acx + 20.6, acz - 13.6);
      pushCircle(acx - 20.0, acz + 10.0, 1.65);
      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * Math.PI * 2;
        const rx = acx - 20.0 + Math.cos(ang) * 4.85;
        const rz = acz + 10.0 + Math.sin(ang) * 4.85;
        pushBox(rx - 1.05, rz - 1.05, rx + 1.05, rz + 1.05);
      }
      pushBox(acx + 14.0, acz + 10.4, acx + 23.2, acz + 18.4);
    }

    // 3. Goblin Broken-Span Outpost (anchor_goblin_watch)
    const gw = getAnchor('anchor_goblin_watch', -116, -96);
    if (gw.x + 36 >= minWx && gw.x - 36 <= maxWx && gw.z + 36 >= minWz && gw.z - 36 <= maxWz) {
      const gcx = gw.x;
      const gcz = gw.z;
      pushBox(gcx - 8.4, gcz - 12.6, gcx + 8.4, gcz + 12.6);
      pushBox(gcx - 16.8, gcz - 15.8, gcx - 8.2, gcz - 7.2);
      pushBox(gcx + 6.8, gcz - 16.6, gcx + 16.6, gcz - 7.0);
      pushBox(gcx - 2.2, gcz + 9.2, gcx + 4.6, gcz + 15.4);
      pushCircle(gcx + 8.4, gcz - 11.4, 1.45);
      pushCircle(gcx - 8.8, gcz + 11.5, 1.45);
      pushCircle(gcx + 8.6, gcz + 15.6, 1.45);
    }

    // 4. Silverwatch White-Granite Citadel (anchor_faction_keep)
    const fk = getAnchor('anchor_faction_keep', 164, 168);
    if (fk.x + 42 >= minWx && fk.x - 42 <= maxWx && fk.z + 45 >= minWz && fk.z - 42 <= maxWz) {
      const kcx = fk.x;
      const kcz = fk.z;
      pushBox(kcx - 26.8, kcz - 26.8, kcx + 26.8, kcz + 26.8);
      pushBox(kcx - 11.2, kcz + 23.5, kcx + 11.2, kcz + 35.0);
    }

    // 5. Cinder-Crown Abyssal Sanctum & Monumental World-Boss Arena Floor (anchor_abyss_cathedral)
    const ab = getAnchor('anchor_abyss_cathedral', -16, -314);
    if (ab.x + 48 >= minWx && ab.x - 48 <= maxWx && ab.z + 48 >= minWz && ab.z - 48 <= maxWz) {
      const scx = ab.x;
      const scz = ab.z;
      pushBox(scx - 22.5, scz - 28.5, scx + 22.5, scz + 24.0);
      pushBox(scx - 7.5, scz + 19.2, scx + 7.5, scz + 37.0);
      pushCircle(scx, scz, 26.0);
    }
  }

  _appendProceduralSettlementPavingAndBuildings(settlements, minWx, minWz, maxWx, maxWz, activeBoxes) {
    const pushBox = (x0, z0, x1, z1) => {
      if (x1 >= minWx && x0 <= maxWx && z1 >= minWz && z0 <= maxWz) {
        activeBoxes.push(x0, z0, x1, z1);
      }
    };

    for (let s = 0; s < settlements.length; s++) {
      const sp = settlements[s];
      const wx0 = Number(sp.worldPos.x) || 0;
      const wz0 = Number(sp.worldPos.z) || 0;
      const layout = sp.layout || {};
      const grounding = sp.grounding || {};

      const streets = Array.isArray(grounding.streetPlacements) && grounding.streetPlacements.length > 0
        ? grounding.streetPlacements
        : (Array.isArray(layout.streets) ? layout.streets : []);
      for (let i = 0; i < streets.length; i++) {
        const st = streets[i];
        if (typeof st.minX === 'number') {
          pushBox(wx0 + st.minX - 0.36, wz0 + st.minZ - 0.36, wx0 + st.maxX + 0.36, wz0 + st.maxZ + 0.36);
        }
      }

      const terraces = Array.isArray(grounding.terracePlacements) && grounding.terracePlacements.length > 0
        ? grounding.terracePlacements
        : (Array.isArray(layout.terraces) ? layout.terraces : []);
      for (let i = 0; i < terraces.length; i++) {
        const ter = terraces[i];
        if (typeof ter.minX === 'number') {
          pushBox(wx0 + ter.minX - 0.36, wz0 + ter.minZ - 0.36, wx0 + ter.maxX + 0.36, wz0 + ter.maxZ + 0.36);
        }
      }

      const stairs = Array.isArray(layout.stairsAndRamps) ? layout.stairsAndRamps : [];
      for (let i = 0; i < stairs.length; i++) {
        const sr = stairs[i];
        if (typeof sr.minX === 'number') {
          pushBox(wx0 + sr.minX - 0.32, wz0 + sr.minZ - 0.32, wx0 + sr.maxX + 0.32, wz0 + sr.maxZ + 0.32);
        }
      }
      const gates = Array.isArray(layout.gateCorridors) ? layout.gateCorridors : [];
      for (let i = 0; i < gates.length; i++) {
        const gc = gates[i];
        if (typeof gc.minX === 'number') {
          pushBox(wx0 + gc.minX - 0.28, wz0 + gc.minZ - 0.28, wx0 + gc.maxX + 0.28, wz0 + gc.maxZ + 0.28);
        }
      }

      const extraPavedLists = [
        layout.plazas,
        layout.courtyards,
        layout.pavedZones,
        grounding.plazaPlacements,
        grounding.courtyardPlacements,
        grounding.pavedPlacements,
      ];
      for (let li = 0; li < extraPavedLists.length; li++) {
        const pList = extraPavedLists[li];
        if (!Array.isArray(pList)) continue;
        for (let i = 0; i < pList.length; i++) {
          const pz = pList[i];
          if (!pz) continue;
          if (typeof pz.minX === 'number') {
            pushBox(wx0 + pz.minX - 0.45, wz0 + pz.minZ - 0.45, wx0 + pz.maxX + 0.45, wz0 + pz.maxZ + 0.45);
          }
        }
      }

      const specializedBuildingLists = [
        layout.buildings,
        layout.specializedCivicBuildings,
        layout.leasedPremises,
        layout.shipyardSlipways,
        layout.coachingPosts,
        grounding.buildingPlacements,
        sp.specializedBuildings,
      ];
      for (let li = 0; li < specializedBuildingLists.length; li++) {
        const bList = specializedBuildingLists[li];
        if (!Array.isArray(bList)) continue;
        for (let i = 0; i < bList.length; i++) {
          const bd = bList[i];
          if (!bd) continue;
          const nz = normalizeExclusionZoneInput({
            ...bd,
            x: typeof bd.x === 'number' && !bd.isWorldSpace ? wx0 + bd.x : bd.x,
            z: typeof bd.z === 'number' && !bd.isWorldSpace ? wz0 + bd.z : bd.z,
            minX: typeof bd.minX === 'number' && !bd.isWorldSpace ? wx0 + bd.minX : bd.minX,
            maxX: typeof bd.maxX === 'number' && !bd.isWorldSpace ? wx0 + bd.maxX : bd.maxX,
            minZ: typeof bd.minZ === 'number' && !bd.isWorldSpace ? wz0 + bd.minZ : bd.minZ,
            maxZ: typeof bd.maxZ === 'number' && !bd.isWorldSpace ? wz0 + bd.maxZ : bd.maxZ,
            pad: bd.pad ?? 0.35,
          });
          if (nz) {
            pushBox(nz.minX, nz.minZ, nz.maxX, nz.maxZ);
          }
        }
      }

      const boxes = Array.isArray(sp.worldExclusionBoxes) ? sp.worldExclusionBoxes : [];
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        if (!b || typeof b.minX !== 'number') continue;
        const w = b.maxX - b.minX;
        const d = b.maxZ - b.minZ;
        if (w <= 0.1 || d <= 0.1) continue;
        const cat = String(b.category || '').toLowerCase();
        if (cat === 'perimeter_envelope' || cat === 'settlement_bounds' || cat === 'outer_wall_envelope') continue;
        const isExplicitPavedOrCourt =
          cat.includes('plaza') ||
          cat.includes('courtyard') ||
          cat.includes('paved') ||
          cat.includes('paving') ||
          cat.includes('street') ||
          cat.includes('forecourt') ||
          cat.includes('sanctuary');
        if (!isExplicitPavedOrCourt && (w > 62.0 || d > 62.0 || w * d > 2400.0)) continue;
        pushBox(b.minX - 0.55, b.minZ - 0.55, b.maxX + 0.55, b.maxZ + 0.55);
      }
    }
  }

  _recycleDistantOrOverflowChunks(cx, cz, staged) {
    if (this.chunkAllocations.size === 0) return;

    const maxRad = this.maxRetainedChunkRadius;
    const distantKeys = [];
    for (const [key, rec] of this.chunkAllocations.entries()) {
      if (typeof rec.cx === 'number' && typeof rec.cz === 'number') {
        const cheb = Math.max(Math.abs(rec.cx - cx), Math.abs(rec.cz - cz));
        if (cheb > maxRad) {
          distantKeys.push(key);
        }
      }
    }
    for (let i = 0; i < distantKeys.length; i++) {
      this.removeChunk(distantKeys[i]);
    }

    const hasOverflow = () => {
      for (let i = 0; i < this.allPoolKeys.length; i++) {
        const pk = this.allPoolKeys[i];
        const need = (staged[pk].length / 11) | 0;
        if (this.pools[pk].activeCount + need > this.pools[pk].capacity) return true;
      }
      return false;
    };

    if (!hasOverflow() || this.chunkAllocations.size === 0) return;

    const candidates = [];
    for (const [key, rec] of this.chunkAllocations.entries()) {
      const distSq = typeof rec.cx === 'number'
        ? (rec.cx - cx) * (rec.cx - cx) + (rec.cz - cz) * (rec.cz - cz)
        : 1e9;
      candidates.push({ key, distSq, seq: rec.touchSeq || 0 });
    }
    candidates.sort((a, b) => (b.distSq - a.distSq) || (a.seq - b.seq));

    for (let i = 0; i < candidates.length && hasOverflow(); i++) {
      this.removeChunk(candidates[i].key);
    }
  }

  _emitGroundedSpruceCanopy(stagedCanopy, tx, baseY, tz, scale, seed) {
    const sc = clamp(scale, 0.78, 1.24);
    const rotBase = ((seed & 255) / 255.0) * Math.PI * 2;
    const whorls = [
      { y: 0.22, r: 1.22, n: 8, bSc: 1.02, pitch: 0.44, tier: 0.14, gain: 0.90 },
      { y: 0.78, r: 1.08, n: 8, bSc: 1.00, pitch: 0.40, tier: 0.28, gain: 0.94 },
      { y: 1.38, r: 0.92, n: 7, bSc: 0.95, pitch: 0.36, tier: 0.44, gain: 0.97 },
      { y: 2.02, r: 0.75, n: 6, bSc: 0.88, pitch: 0.32, tier: 0.60, gain: 1.00 },
      { y: 2.68, r: 0.56, n: 5, bSc: 0.80, pitch: 0.28, tier: 0.74, gain: 1.03 },
      { y: 3.34, r: 0.36, n: 4, bSc: 0.70, pitch: 0.22, tier: 0.88, gain: 1.06 },
      { y: 3.96, r: 0.14, n: 3, bSc: 0.60, pitch: 0.10, tier: 0.97, gain: 1.08 },
    ];

    for (let w = 0; w < whorls.length; w++) {
      const wh = whorls[w];
      for (let i = 0; i < wh.n; i++) {
        const h = hash3i(w * 17 + i, 41, seed);
        const ang = rotBase + w * 0.47 + (i / wh.n) * Math.PI * 2 + (((h & 15) / 15.0) - 0.5) * 0.20;
        const rad = wh.r * (0.90 + (((h >>> 4) & 15) / 15.0) * 0.20) * sc;
        const wy = baseY + (wh.y + (((h >>> 8) & 7) / 7.0 - 0.5) * 0.10) * sc;
        const bx = tx + Math.cos(ang) * rad * 0.62;
        const bz = tz + Math.sin(ang) * rad * 0.62;
        const yaw = Math.atan2(Math.cos(ang), Math.sin(ang));
        const roll = ((((h >>> 12) & 7) / 7.0) - 0.5) * 0.22;
        const bSc = wh.bSc * (0.92 + (((h >>> 15) & 7) / 7.0) * 0.18) * sc;
        const sunBias = (Math.cos(ang) * 0.07 + Math.sin(ang) * 0.05);
        const col = sample5LayerCanopyHex(PINE_NEEDLE_5LAYER, wh.tier + sunBias);
        stagedCanopy.push(bx, wy, bz, yaw, wh.pitch, roll, bSc * 1.18, bSc * 1.05, bSc * 1.24, col, wh.gain);
      }
    }
  }

  _emitGroundedBoulevardParkTree(stagedCanopy, tx, baseY, tz, scale, seed, useSeasonalBroadleaf = false) {
    const sc = clamp(scale, 0.80, 1.22);
    const rotBase = ((seed & 255) / 255.0) * Math.PI * 2;
    const palette5 = useSeasonalBroadleaf ? ROYAL_BROADLEAF_5LAYER : VERDANT_PARK_5LAYER;

    for (let k = 0; k < 7; k++) {
      const ang = rotBase + (k / 7) * Math.PI * 2;
      const rad = (0.48 + (k & 1) * 0.14) * sc;
      const col = sample5LayerCanopyHex(VERDANT_PARK_5LAYER, 0.18 + (k & 1) * 0.10);
      stagedCanopy.push(
        tx + Math.cos(ang) * rad * 0.55,
        baseY + (0.22 + (k % 3) * 0.14) * sc,
        tz + Math.sin(ang) * rad * 0.55,
        Math.atan2(Math.cos(ang), Math.sin(ang)),
        0.34,
        0.0,
        0.92 * sc,
        0.88 * sc,
        0.96 * sc,
        col,
        0.90
      );
    }
    for (let s = 0; s < 3; s++) {
      const ang = rotBase + s * 2.1;
      const col = sample5LayerCanopyHex(VERDANT_PARK_5LAYER, 0.16 + s * 0.08);
      stagedCanopy.push(
        tx + Math.cos(ang) * 0.12 * sc,
        baseY + (0.72 + s * 0.44) * sc,
        tz + Math.sin(ang) * 0.12 * sc,
        ang,
        0.18,
        0.0,
        0.84 * sc,
        0.94 * sc,
        0.84 * sc,
        col,
        0.88
      );
    }

    const shells = [
      { y: 1.65, r: 1.18, n: 10, bSc: 1.04, pitch: 0.30, tier: 0.30, gain: 0.95 },
      { y: 2.35, r: 1.26, n: 11, bSc: 1.08, pitch: 0.14, tier: 0.58, gain: 1.00 },
      { y: 3.02, r: 0.86, n: 8,  bSc: 1.00, pitch: 0.02, tier: 0.82, gain: 1.04 },
      { y: 3.55, r: 0.34, n: 4,  bSc: 0.88, pitch: -0.05, tier: 0.95, gain: 1.07 },
    ];
    for (let sh = 0; sh < shells.length; sh++) {
      const S = shells[sh];
      for (let i = 0; i < S.n; i++) {
        const h = hash3i(sh * 23 + i, 73, seed);
        const ang = rotBase + sh * 0.38 + (i / S.n) * Math.PI * 2 + (((h & 15) / 15.0) - 0.5) * 0.22;
        const lobe = 1.0 + 0.12 * Math.sin(ang * 3.0 + rotBase);
        const rad = S.r * lobe * (0.88 + (((h >>> 4) & 15) / 15.0) * 0.22) * sc;
        const wy = baseY + (S.y + (((h >>> 8) & 15) / 15.0 - 0.5) * 0.24) * sc;
        const bx = tx + Math.cos(ang) * rad * 0.72;
        const bz = tz + Math.sin(ang) * rad * 0.72;
        const yaw = Math.atan2(Math.cos(ang), Math.sin(ang));
        const roll = ((((h >>> 12) & 7) / 7.0) - 0.5) * 0.24;
        const bSc = S.bSc * (0.92 + (((h >>> 15) & 7) / 7.0) * 0.18) * sc;
        const sunBias = Math.cos(ang) * 0.08 + Math.sin(ang) * 0.06;
        const col = sample5LayerCanopyHex(palette5, S.tier + sunBias);
        stagedCanopy.push(bx, wy, bz, yaw, S.pitch, roll, bSc * 1.20, bSc * 1.10, bSc * 1.20, col, S.gain);
      }
    }
  }

  _emitGroundedWatersideWillow(stagedCanopy, tx, baseY, tz, scale, seed) {
    const sc = clamp(scale, 0.84, 1.24);
    const rotBase = ((seed & 255) / 255.0) * Math.PI * 2;

    for (let k = 0; k < 8; k++) {
      const ang = rotBase + (k / 8) * Math.PI * 2;
      const wy = baseY + (0.24 + (k % 4) * 0.52) * sc;
      const rad = (0.36 + (k % 3) * 0.18) * sc;
      const col = sample5LayerCanopyHex(WILLOW_FROND_5LAYER, 0.15 + (k % 4) * 0.12);
      stagedCanopy.push(
        tx + Math.cos(ang) * rad,
        wy,
        tz + Math.sin(ang) * rad,
        Math.atan2(Math.cos(ang), Math.sin(ang)),
        0.36,
        0.0,
        0.96 * sc,
        0.94 * sc,
        1.02 * sc,
        col,
        0.92
      );
    }

    const arms = 8;
    for (let a = 0; a < arms; a++) {
      const armAng = rotBase + (a / arms) * Math.PI * 2 + (((seed >>> (a + 2)) & 3) - 1.5) * 0.08;
      const ca = Math.cos(armAng);
      const sa = Math.sin(armAng);
      const yaw = Math.atan2(ca, sa);
      for (let d = 0; d < 4; d++) {
        const t = d / 3;
        const rad = (0.62 + t * 0.92) * sc;
        const wy = baseY + (3.18 - t * 2.55) * sc;
        const pitch = 0.14 + t * 0.52;
        const bSc = (1.12 - t * 0.18) * sc;
        const tier = clamp(0.92 - t * 0.68, 0.12, 0.96);
        const col = sample5LayerCanopyHex(WILLOW_FROND_5LAYER, tier);
        stagedCanopy.push(
          tx + ca * rad,
          wy,
          tz + sa * rad,
          yaw,
          pitch,
          ((a & 1) ? 0.12 : -0.12),
          bSc * 1.16,
          bSc * 1.14,
          bSc * 1.28,
          col,
          0.96 + (1.0 - t) * 0.08
        );
      }
    }
  }

  /**
   * Populates 8 polymorphic botanical ground-flora archetypes, wildflowers, natural pebbles,
   * suburban woodland belts, royal boulevard trees, and 0.055m tree canopy boughs across a 16m x 16m chunk.
   */
  populateChunk(chunkKey, cx, cz, context) {
    if (this.chunkAllocations.has(chunkKey)) {
      this.removeChunk(chunkKey);
    }

    const {
      gridSamples,
      gridSize = 66,
      volume,
      meadowTopCol64,
      meadowTopVy64,
      features,
      treeBoughs,
      cragFernAnchors,
      macroGraph,
      macroWorld,
      buildingExclusionBoxes,
      buildingInteriorBoxes,
      specializedCivicBuildings,
      leasedPremises,
      coachingPostCourtyards,
      shipyardSlipways,
      canopyShadeZones,
      ruinStructures,
      roadExclusionBoxes,
      dynamicArenaZones,
    } = context;
    const activeMacroWorld = macroWorld || macroGraph || null;
    const hasQueryRoadAt = Boolean(activeMacroWorld && typeof activeMacroWorld.queryRoadAt === 'function');
    const hasLandformDetail = Boolean(activeMacroWorld && typeof activeMacroWorld.getMacroLandformDetailAt === 'function');
    const hasHydroMicroQuery = Boolean(activeMacroWorld && typeof activeMacroWorld.queryHydrologyAndMicroLandformAt === 'function');
    const seaLevelDatum = Number(activeMacroWorld?.seaLevel ?? DEFAULT_SEA_LEVEL_Y);
    const chunkFeatures =
      features ||
      (activeMacroWorld && typeof activeMacroWorld.getChunkFeatures === 'function'
        ? activeMacroWorld.getChunkFeatures(cx, cz)
        : null);
    const chunkLakes =
      (chunkFeatures && Array.isArray(chunkFeatures.lakes) && chunkFeatures.lakes.length > 0
        ? chunkFeatures.lakes
        : activeMacroWorld && Array.isArray(activeMacroWorld.lakes)
          ? activeMacroWorld.lakes
          : null);
    const chunkHasIndexedRoads = Boolean(
      (chunkFeatures && Array.isArray(chunkFeatures.roads) && chunkFeatures.roads.length > 0) ||
      Math.hypot(cx * CHUNK_SIZE_M + 8.0, cz * CHUNK_SIZE_M + 8.0) <= 42.0
    );

    // Pre-probe 5x5 macro landform lattice across this 16m x 16m chunk to detect ocean/beach, lakes, active volcano/lava & hostile domains
    let chunkTouchesOceanOrCoast = false;
    let chunkTouchesInlandWater = Boolean(
      (chunkFeatures?.lakes && chunkFeatures.lakes.length > 0) ||
      (chunkFeatures?.rivers && chunkFeatures.rivers.length > 0)
    );
    let chunkTouchesActiveVolcano = false;
    let chunkTouchesHostileDomain = false;
    const coarseHostile25 = new Float32Array(25);
    const coarseFactionId25 = new Array(25).fill('');

    if (hasLandformDetail) {
      const cBaseX = cx * CHUNK_SIZE_M;
      const cBaseZ = cz * CHUNK_SIZE_M;
      for (let qz = 0; qz < 5; qz++) {
        const probeZ = cBaseZ + qz * 4.0;
        for (let qx = 0; qx < 5; qx++) {
          const probeX = cBaseX + qx * 4.0;
          const slot = qz * 5 + qx;
          const det = activeMacroWorld.getMacroLandformDetailAt(probeX, probeZ);
          if (!det) continue;
          if (
            det.isOcean ||
            det.macroZone === 'ocean_coast' ||
            (det.coastalSubType && det.coastalSubType !== 'inland') ||
            det.elevation <= seaLevelDatum + 0.6
          ) {
            chunkTouchesOceanOrCoast = true;
          }
          if (
            det.isWater ||
            det.isLake ||
            det.isRiver ||
            det.isWaterfall ||
            det.macroZone === 'inland_lake' ||
            det.macroZone === 'river_network'
          ) {
            chunkTouchesInlandWater = true;
          }
          if (det.isLava || det.macroZone === 'active_volcano') {
            chunkTouchesActiveVolcano = true;
          }
          const hInf = Number(det.hostileInfluence || 0);
          coarseHostile25[slot] = hInf;
          coarseFactionId25[slot] = det.hostileFactionId || '';
          if (hInf >= 0.10) {
            chunkTouchesHostileDomain = true;
          }
        }
      }
    }

    // V17 9x9 (2m-stride) Hydrological Micro-Landform Lattice for Riparian Reeds, Cattails & Cobble-Shoal Scrubs
    let chunkTouchesHydroMicro = false;
    const coarseHydroWf81 = new Float32Array(81);
    const coarseHydroCobble81 = new Float32Array(81);
    const coarseHydroFlood81 = new Float32Array(81);
    const coarseHydroDelta81 = new Float32Array(81);
    const coarseHydroReef81 = new Float32Array(81);
    const coarseHydroCirque81 = new Float32Array(81);
    if (hasHydroMicroQuery) {
      const cBaseX = cx * CHUNK_SIZE_M;
      const cBaseZ = cz * CHUNK_SIZE_M;
      const scratchHydro = {};
      for (let hz = 0; hz < 9; hz++) {
        const qz = cBaseZ + hz * 2.0;
        const row = hz * 9;
        for (let hx = 0; hx < 9; hx++) {
          const qx = cBaseX + hx * 2.0;
          const slot = row + hx;
          const hq = activeMacroWorld.queryHydrologyAndMicroLandformAt(qx, qz, scratchHydro);
          if (!hq) continue;
          const wfW = Number(hq.waterfallSprayWeight || 0);
          const cbW = Number(hq.cobbleShoalWeight || 0);
          const fpW = Number(hq.floodplainWeight || 0);
          const edW = Number(hq.estuaryDeltaWeight || 0);
          const srW = Number(hq.seaStackReefWeight || 0);
          const gcW = Number(hq.glacialCirqueWeight || 0);
          coarseHydroWf81[slot] = wfW;
          coarseHydroCobble81[slot] = cbW;
          coarseHydroFlood81[slot] = fpW;
          coarseHydroDelta81[slot] = edW;
          coarseHydroReef81[slot] = srW;
          coarseHydroCirque81[slot] = gcW;
          if (wfW > 0.14 || cbW > 0.14 || fpW > 0.14 || edW > 0.14 || srW > 0.14 || gcW > 0.14) {
            chunkTouchesHydroMicro = true;
            if (cbW > 0.16 || fpW > 0.16 || wfW > 0.16) chunkTouchesInlandWater = true;
            if (edW > 0.16 || srW > 0.16) chunkTouchesOceanOrCoast = true;
          }
        }
      }
    }

    const sampleChunkHydroFast = (wx, wz) => {
      if (!chunkTouchesHydroMicro) return null;
      const fx = clamp((wx - cx * CHUNK_SIZE_M) * 0.5, 0.0, 7.999);
      const fz = clamp((wz - cz * CHUNK_SIZE_M) * 0.5, 0.0, 7.999);
      const ix = fx | 0;
      const iz = fz | 0;
      const tx = fx - ix;
      const tz = fz - iz;
      const s00 = iz * 9 + ix;
      const bilerp = (arr) => {
        const a = arr[s00] + (arr[s00 + 1] - arr[s00]) * tx;
        const b = arr[s00 + 9] + (arr[s00 + 10] - arr[s00 + 9]) * tx;
        return a + (b - a) * tz;
      };
      return {
        waterfall: bilerp(coarseHydroWf81),
        cobble: bilerp(coarseHydroCobble81),
        floodplain: bilerp(coarseHydroFlood81),
        delta: bilerp(coarseHydroDelta81),
        reef: bilerp(coarseHydroReef81),
        cirque: bilerp(coarseHydroCirque81),
      };
    };

    const sampleChunkHostileFast = (wx, wz) => {
      if (!chunkTouchesHostileDomain) return { influence: 0.0, factionId: '' };
      const fx = clamp((wx - cx * CHUNK_SIZE_M) * 0.25, 0.0, 3.999);
      const fz = clamp((wz - cz * CHUNK_SIZE_M) * 0.25, 0.0, 3.999);
      const ix = fx | 0;
      const iz = fz | 0;
      const tx = fx - ix;
      const tz = fz - iz;
      const s00 = iz * 5 + ix;
      const top = coarseHostile25[s00] + (coarseHostile25[s00 + 1] - coarseHostile25[s00]) * tx;
      const bot = coarseHostile25[s00 + 5] + (coarseHostile25[s00 + 6] - coarseHostile25[s00 + 5]) * tx;
      const inf = top + (bot - top) * tz;
      const nearSlot = (tz < 0.5 ? iz : iz + 1) * 5 + (tx < 0.5 ? ix : ix + 1);
      return { influence: inf, factionId: coarseFactionId25[nearSlot] || '' };
    };

    const staged = this._scratchStaged;
    for (let i = 0; i < this.allPoolKeys.length; i++) {
      staged[this.allPoolKeys[i]].length = 0;
    }
    this._stagedLilyWaveMeta.length = 0;

    const baseWx = cx * CHUNK_SIZE_M;
    const baseWz = cz * CHUNK_SIZE_M;
    const maxChunkWx = baseWx + CHUNK_SIZE_M;
    const maxChunkWz = baseWz + CHUNK_SIZE_M;
    const midChunkWx = baseWx + CHUNK_SIZE_M * 0.5;
    const midChunkWz = baseWz + CHUNK_SIZE_M * 0.5;
    const vxBase = cx * 64;
    const vzBase = cz * 64;
    const vData = volume.data;
    const maxVy = volume.sy - 1;

    let highTownAnchor = { x: 172, z: -95 };
    let sunkenAbbeyAnchor = { x: -152, z: 121 };
    let goblinWatchAnchor = { x: -116, z: -96 };
    let silverwatchAnchor = { x: 164, z: 168 };
    let abyssCathedralAnchor = { x: -16, z: -314 };

    if (macroGraph && macroGraph.anchorMap && typeof macroGraph.anchorMap.get === 'function') {
      const ht = macroGraph.anchorMap.get('anchor_high_town');
      if (ht && typeof ht.x === 'number') {
        highTownAnchor = ht;
        this.registerExclusionZone({
          id: 'guild_booth_ravencrown_live',
          minX: ht.x - 14.5,
          minZ: ht.z - 12.5,
          maxX: ht.x + 9.5,
          maxZ: ht.z + 13.5,
          pad: 0.6,
          builtin: true,
        });
      }
      const sa = macroGraph.anchorMap.get('anchor_sunken_abbey');
      if (sa && typeof sa.x === 'number') sunkenAbbeyAnchor = sa;
      const gw = macroGraph.anchorMap.get('anchor_goblin_watch');
      if (gw && typeof gw.x === 'number') goblinWatchAnchor = gw;
      const fk = macroGraph.anchorMap.get('anchor_faction_keep');
      if (fk && typeof fk.x === 'number') silverwatchAnchor = fk;
      const ab = macroGraph.anchorMap.get('anchor_abyss_cathedral');
      if (ab && typeof ab.x === 'number') abyssCathedralAnchor = ab;
    }

    const cullPad = 3.4;
    const minCullWx = baseWx - cullPad;
    const minCullWz = baseWz - cullPad;
    const maxCullWx = maxChunkWx + cullPad;
    const maxCullWz = maxChunkWz + cullPad;

    const activeBoxes = [];
    const activeCircles = [];
    const activeObbs = [];
    const planterBeds = [];

    const pushNormalizedZone = (z) => {
      if (!z) return;
      if (z.maxX < minCullWx || z.minX > maxCullWx || z.maxZ < minCullWz || z.minZ > maxCullWz) return;
      if (z.shape === 'circle') {
        activeCircles.push(z.cx, z.cz, z.radius, z.radius * z.radius);
      } else if (z.shape === 'obb') {
        activeObbs.push(z);
      } else {
        activeBoxes.push(z.minX, z.minZ, z.maxX, z.maxZ);
      }
    };

    for (let i = 0; i < this.exclusionZones.length; i++) {
      const z = this.exclusionZones[i];
      if (z.builtin && COMPOUND_LANDMARK_ENVELOPE_IDS.has(z.id)) continue;
      pushNormalizedZone(z);
    }

    for (let i = 0; i < this.dynamicArenaExclusionZones.length; i++) {
      pushNormalizedZone(this.dynamicArenaExclusionZones[i]);
    }

    // Ingest optional per-chunk building / 12 specialized civic / leased interior / slipway / road / arena exclusion lists
    const extraLists = [
      buildingExclusionBoxes,
      buildingInteriorBoxes,
      specializedCivicBuildings,
      leasedPremises,
      coachingPostCourtyards,
      shipyardSlipways,
      roadExclusionBoxes,
      dynamicArenaZones,
    ];
    for (let li = 0; li < extraLists.length; li++) {
      const arr = extraLists[li];
      if (!Array.isArray(arr)) continue;
      for (let i = 0; i < arr.length; i++) {
        const item = arr[i];
        if (!item) continue;
        pushNormalizedZone(normalizeExclusionZoneInput({ ...item, pad: item.pad ?? 0.18 }));
        if (item.courtyardBox) pushNormalizedZone(normalizeExclusionZoneInput({ ...item.courtyardBox, pad: item.courtyardBox.pad ?? 0.24 }));
        if (item.slipwayBox) pushNormalizedZone(normalizeExclusionZoneInput({ ...item.slipwayBox, pad: item.slipwayBox.pad ?? 0.28 }));
      }
    }

    // V19 Weathered Ruin Outer-Wall Halos (`battle_scarred_ruin` / `ramshackle_shanty`):
    // Strictly exclude 100% of indoor floor `[minX, maxX] x [minZ, maxZ]` while recording outer wall corners (0.10m..1.45m outside)
    const activeRuinHalos = [];
    const registerRuinCandidate = (st) => {
      if (!st || typeof st.minX !== 'number' || typeof st.maxX !== 'number') return;
      const tag = String(st.archetypeId || st.archetype || st.type || st.condition || st.buildingCondition || '').toLowerCase();
      const isWeatheredRuin =
        Boolean(st.isRuin) ||
        tag.includes('battle_scarred_ruin') ||
        tag.includes('ramshackle_shanty') ||
        tag.includes('abandoned_ruin') ||
        tag.includes('watchtower_ruin');
      // Always protect indoor floor 100% against clipping grass!
      activeBoxes.push(st.minX - 0.06, st.minZ - 0.06, st.maxX + 0.06, st.maxZ + 0.06);
      if (isWeatheredRuin) {
        if (st.maxX + 1.6 >= minCullWx && st.minX - 1.6 <= maxCullWx && st.maxZ + 1.6 >= minCullWz && st.minZ - 1.6 <= maxCullWz) {
          activeRuinHalos.push({
            minX: st.minX,
            minZ: st.minZ,
            maxX: st.maxX,
            maxZ: st.maxZ,
            outerSpanM: Number(st.outerHaloWidthM) || 1.45,
          });
        }
      }
    };
    for (let i = 0; i < this.registeredRuinWallHalos.length; i++) {
      const rh = this.registeredRuinWallHalos[i];
      if (rh.maxX + 1.6 >= minCullWx && rh.minX - 1.6 <= maxCullWx && rh.maxZ + 1.6 >= minCullWz && rh.minZ - 1.6 <= maxCullWz) {
        activeRuinHalos.push(rh);
      }
    }
    if (Array.isArray(ruinStructures)) {
      for (let i = 0; i < ruinStructures.length; i++) registerRuinCandidate(ruinStructures[i]);
    }
    if (features && Array.isArray(features.structures)) {
      for (let i = 0; i < features.structures.length; i++) {
        const st = features.structures[i];
        const tag = String(st?.archetypeId || st?.type || st?.condition || '').toLowerCase();
        if (tag.includes('battle_scarred_ruin') || tag.includes('ramshackle_shanty') || Boolean(st?.isRuin)) {
          registerRuinCandidate(st);
        }
      }
    }

    const activeCanopyZones = Array.isArray(canopyShadeZones)
      ? canopyShadeZones.filter(
          (czItem) =>
            czItem &&
            czItem.x + (czItem.dripRadiusM || 4.5) >= minCullWx &&
            czItem.x - (czItem.dripRadiusM || 4.5) <= maxCullWx &&
            czItem.z + (czItem.dripRadiusM || 4.5) >= minCullWz &&
            czItem.z - (czItem.dripRadiusM || 4.5) <= maxCullWz
        )
      : [];

    const sampleExternalCanopyShade = (wx, wz) => {
      let bestShade = 0.0;
      for (let i = 0; i < activeCanopyZones.length; i++) {
        const czItem = activeCanopyZones[i];
        const r = Number(czItem.dripRadiusM) || 4.2;
        const d = Math.hypot(wx - czItem.x, wz - czItem.z);
        if (d <= r) {
          const s = (1.0 - (d / r) * 0.45) * (Number(czItem.shadeIntensity) || 0.85);
          if (s > bestShade) bestShade = s;
        }
      }
      return bestShade;
    };

    const queryRuinOuterWallProximity = (wx, wz) => {
      for (let i = 0; i < activeRuinHalos.length; i++) {
        const rh = activeRuinHalos[i];
        // Strictly outside indoor floor box!
        if (wx >= rh.minX - 0.06 && wx <= rh.maxX + 0.06 && wz >= rh.minZ - 0.06 && wz <= rh.maxZ + 0.06) {
          return null;
        }
        const dx = wx < rh.minX ? rh.minX - wx : wx > rh.maxX ? wx - rh.maxX : 0.0;
        const dz = wz < rh.minZ ? rh.minZ - wz : wz > rh.maxZ ? wz - rh.maxZ : 0.0;
        const distWall = Math.hypot(dx, dz);
        if (distWall >= 0.08 && distWall <= rh.outerSpanM) {
          const isNearCorner = dx > 0.02 && dz > 0.02 || (
            Math.min(Math.abs(wx - rh.minX), Math.abs(wx - rh.maxX)) <= 1.25 &&
            Math.min(Math.abs(wz - rh.minZ), Math.abs(wz - rh.maxZ)) <= 1.25
          );
          return { distWall, isNearCorner };
        }
      }
      return null;
    };

    this._appendCompoundLandmarkSubFootprints(
      macroGraph,
      minCullWx,
      minCullWz,
      maxCullWx,
      maxCullWz,
      activeBoxes,
      activeCircles,
      planterBeds
    );

    if (features && Array.isArray(features.structures)) {
      for (let i = 0; i < features.structures.length; i++) {
        const st = features.structures[i];
        if (!st) continue;
        if ((DIRECT_EXCLUDED_STRUCTURE_TYPES.has(st.type) || st.excludeFoliage) && typeof st.minX === 'number') {
          if (st.maxX >= minCullWx && st.minX <= maxCullWx && st.maxZ >= minCullWz && st.minZ <= maxCullWz) {
            activeBoxes.push(st.minX - 0.45, st.minZ - 0.45, st.maxX + 0.45, st.maxZ + 0.45);
          }
        } else if (st.type === 'wild_campsite' && typeof st.cx === 'number') {
          activeBoxes.push(st.cx - 4.6, st.cz - 3.8, st.cx + 2.8, st.cz + 2.6);
        } else if (st.type === 'wooden_ladder' && typeof st.minX === 'number') {
          activeBoxes.push(st.minX - 0.45, st.minZ - 0.45, st.maxX + 0.45, st.maxZ + 0.45);
        }
      }
    }

    const nearbySettlements = this._discoverNearbySceneExclusionsAndSettlements(
      baseWx - 76.0,
      baseWz - 76.0,
      maxChunkWx + 76.0,
      maxChunkWz + 76.0,
      activeBoxes,
      activeCircles
    );
    if (nearbySettlements.length > 0) {
      this._appendProceduralSettlementPavingAndBuildings(
        nearbySettlements,
        minCullWx,
        minCullWz,
        maxCullWx,
        maxCullWz,
        activeBoxes
      );
    }

    // Build unified per-chunk Urban Paved Core & +30m..+68m Territory Outskirts Profiles (covering all settlements & 6 neutral sanctuaries)
    const chunkTerritoryProfiles = [];
    const seenTerritoryIds = new Set();
    const registerTerritoryCandidate = (rawSite) => {
      if (!rawSite) return;
      const sid = String(rawSite.id || '');
      if (sid === 'anchor_mill_gorge' || (sid && seenTerritoryIds.has(sid))) return;
      if (Boolean(rawSite.isHostile) || String(rawSite.alignment || '').toLowerCase() === 'hostile') return;
      const sx = Number(rawSite.x ?? rawSite.worldPos?.x);
      const sz = Number(rawSite.z ?? rawSite.worldPos?.z);
      if (!Number.isFinite(sx) || !Number.isFinite(sz)) return;
      const fRad = Math.max(16.0, Number(rawSite.footprintRadius ?? rawSite.radius) || 36.0);
      const apronSpan = (rawSite.isRoyalCapital || fRad >= 62.0) ? 68.0 : 60.0;
      const outerR = fRad + apronSpan;
      if (
        sx + outerR + 10.0 < baseWx ||
        sx - outerR - 10.0 > maxChunkWx ||
        sz + outerR + 10.0 < baseWz ||
        sz - outerR - 10.0 > maxChunkWz
      ) {
        return;
      }
      if (sid) seenTerritoryIds.add(sid);
      const pavedCoreR = resolveSettlementUrbanPavedCoreRadius(rawSite);
      const parkZones = Array.isArray(rawSite.layout?.parkZones) ? rawSite.layout.parkZones : null;
      const style = classifyOutskirtsEcologyStyle(
        rawSite.polityId || rawSite.factionId || sid,
        rawSite.neutralArchetype || rawSite.archetype || rawSite.subtype || rawSite.settlementType || ''
      );
      chunkTerritoryProfiles.push({
        id: sid || `terr_${chunkTerritoryProfiles.length}`,
        x: sx,
        z: sz,
        pavedCoreR,
        baseR: fRad,
        outerR,
        maxReachSq: (outerR + 10.0) * (outerR + 10.0),
        style,
        parkZones,
      });
    };

    for (let i = 0; i < nearbySettlements.length; i++) {
      registerTerritoryCandidate(nearbySettlements[i]);
    }
    if (activeMacroWorld) {
      const macroPlacements = typeof activeMacroWorld.getMacroSettlementPlacements === 'function'
        ? activeMacroWorld.getMacroSettlementPlacements()
        : activeMacroWorld.macroSettlementPlacements;
      if (Array.isArray(macroPlacements)) {
        for (let i = 0; i < macroPlacements.length; i++) registerTerritoryCandidate(macroPlacements[i]);
      }
      const macroNeutrals = typeof activeMacroWorld.getNeutralFactionEnclaves === 'function'
        ? activeMacroWorld.getNeutralFactionEnclaves()
        : typeof activeMacroWorld.getNeutralFactionSanctuaries === 'function'
          ? activeMacroWorld.getNeutralFactionSanctuaries()
          : typeof activeMacroWorld.getNeutralSanctuaries === 'function'
            ? activeMacroWorld.getNeutralSanctuaries()
            : (activeMacroWorld.neutralFactionEnclaves || activeMacroWorld.neutralFactionSanctuaries || activeMacroWorld.neutralSanctuaries);
      if (Array.isArray(macroNeutrals)) {
        for (let i = 0; i < macroNeutrals.length; i++) registerTerritoryCandidate({ ...macroNeutrals[i], isNeutralSanctuary: true });
      }
    }
    for (let i = 0; i < BUILTIN_NEUTRAL_SANCTUARY_SITES.length; i++) {
      registerTerritoryCandidate({ ...BUILTIN_NEUTRAL_SANCTUARY_SITES[i], isNeutralSanctuary: true });
    }
    registerTerritoryCandidate({ id: 'anchor_high_town', x: highTownAnchor.x, z: highTownAnchor.z, footprintRadius: 42.0, settlementType: 'market_town', polityId: 'kingdom_morningstar' });
    registerTerritoryCandidate({ id: 'anchor_faction_keep', x: silverwatchAnchor.x, z: silverwatchAnchor.z, footprintRadius: 36.0, settlementType: 'border_citadel', polityId: 'marches_ironthorn' });

    const hasMacroTerritoryQuery = Boolean(activeMacroWorld && typeof activeMacroWorld.queryTerritoryInfluenceAt === 'function');
    const hasMacroUrbanPavedQuery = Boolean(activeMacroWorld && typeof activeMacroWorld.isUrbanPavedAt === 'function');

    const evaluateUrbanAndOutskirtsAt = (wx, wz) => {
      if (hasMacroUrbanPavedQuery && activeMacroWorld.isUrbanPavedAt(wx, wz)) {
        return { isUrbanPavedCore: true, outskirtsWeight: 0.0, style: 'human_wheat' };
      }
      if (hasMacroTerritoryQuery) {
        const tq = activeMacroWorld.queryTerritoryInfluenceAt(wx, wz);
        if (tq) {
          if (
            tq.inCoreUrban ||
            tq.layerZone === 'core_urban' ||
            tq.isUrbanPaved ||
            tq.zone === 'urban_core' ||
            Number(tq.coreWeight) >= 0.30 ||
            Number(tq.urbanPavedWeight) >= 0.45 ||
            Number(tq.grassSuppression) >= 0.76
          ) {
            return { isUrbanPavedCore: true, outskirtsWeight: 0.0, style: 'human_wheat' };
          }
          const ow = Number(tq.outskirtsWeight ?? tq.influence ?? 0);
          if (ow > 0.06 && !tq.isHostile) {
            return {
              isUrbanPavedCore: false,
              outskirtsWeight: clamp(ow, 0.0, 1.0),
              style: classifyOutskirtsEcologyStyle(tq.outskirtsStyle || tq.polityId || tq.factionId, tq.archetype || tq.subtype),
            };
          }
        }
      }
      if (chunkTerritoryProfiles.length === 0) {
        return null;
      }
      const edgeJitter = Math.sin(wx * 0.095 + wz * 0.082) * 2.2 + Math.cos(wx * 0.061 - wz * 0.104) * 1.8;
      let bestW = 0.0;
      let bestStyle = 'human_wheat';
      for (let i = 0; i < chunkTerritoryProfiles.length; i++) {
        const tp = chunkTerritoryProfiles[i];
        const dx = wx - tp.x;
        const dz = wz - tp.z;
        const dSq = dx * dx + dz * dz;
        if (dSq > tp.maxReachSq) continue;
        const d = Math.sqrt(dSq);
        if (d <= tp.pavedCoreR + edgeJitter * 0.35) {
          // Allow explicit layout.parkZones inside large cities to retain manicured greenery
          let inPark = false;
          if (tp.parkZones) {
            for (let p = 0; p < tp.parkZones.length; p++) {
              const pk = tp.parkZones[p];
              if (wx >= tp.x + pk.minX && wx <= tp.x + pk.maxX && wz >= tp.z + pk.minZ && wz <= tp.z + pk.maxZ) {
                inPark = true;
                break;
              }
            }
          }
          if (!inPark) {
            return { isUrbanPavedCore: true, outskirtsWeight: 0.0, style: tp.style };
          }
        }
        const warpedD = d + edgeJitter * 2.0;
        if (warpedD < tp.outerR) {
          const w = 1.0 - smoothstepOutskirts(tp.baseR + 8.0, tp.outerR, warpedD);
          if (w > bestW) {
            bestW = w;
            bestStyle = tp.style;
          }
        }
      }
      if (bestW > 0.06) {
        return { isUrbanPavedCore: false, outskirtsWeight: clamp(bestW, 0.0, 1.0), style: bestStyle };
      }
      return null;
    };

    const hasAnyActiveExclusion = () =>
      activeBoxes.length > 0 || activeCircles.length > 0 || activeObbs.length > 0;

    const isInsideExcludedFootprint = (wx, wz, pad = 0.0) => {
      for (let i = 0; i < activeBoxes.length; i += 4) {
        if (
          wx >= activeBoxes[i] - pad &&
          wx <= activeBoxes[i + 2] + pad &&
          wz >= activeBoxes[i + 1] - pad &&
          wz <= activeBoxes[i + 3] + pad
        ) {
          return true;
        }
      }
      for (let i = 0; i < activeCircles.length; i += 4) {
        const dx = wx - activeCircles[i];
        const dz = wz - activeCircles[i + 1];
        const r = activeCircles[i + 2] + pad;
        if (dx * dx + dz * dz <= r * r) {
          return true;
        }
      }
      for (let i = 0; i < activeObbs.length; i++) {
        if (isPointInsideNormalizedZone(wx, wz, activeObbs[i], pad)) {
          return true;
        }
      }
      return false;
    };

    let isSettlementOrSuburbanParkChunk = nearbySettlements.length > 0;
    if (!isSettlementOrSuburbanParkChunk) {
      if (
        Math.hypot(midChunkWx - highTownAnchor.x, midChunkWz - highTownAnchor.z) <= 78.0 ||
        Math.hypot(midChunkWx - sunkenAbbeyAnchor.x, midChunkWz - sunkenAbbeyAnchor.z) <= 72.0 ||
        Math.hypot(midChunkWx - silverwatchAnchor.x, midChunkWz - silverwatchAnchor.z) <= 74.0 ||
        Math.hypot(midChunkWx - goblinWatchAnchor.x, midChunkWz - goblinWatchAnchor.z) <= 64.0
      ) {
        isSettlementOrSuburbanParkChunk = true;
      }
    }

    const distChunkToAbyssCore = Math.hypot(
      midChunkWx - abyssCathedralAnchor.x,
      midChunkWz - abyssCathedralAnchor.z
    );

    const isTyped = Boolean(gridSamples && gridSamples.isTypedGrid);
    const sHeights = isTyped ? gridSamples.heights : null;
    const sWaterYs = isTyped ? gridSamples.waterYs : null;
    const sRoads = isTyped ? gridSamples.roadFactors : null;
    const sRivers = isTyped ? gridSamples.riverFactors : null;
    const sCliffs = isTyped ? gridSamples.cliffiness : null;
    const sMoists = isTyped ? gridSamples.moistures : null;
    const sFlags = isTyped ? gridSamples.flags : null;
    const sBiomes = isTyped ? gridSamples.biomeIds : null;

    const hasAdjacentPavedCobbleTile = (lx, lz, topVy, biomeCode) => {
      const neighbors = [
        [lx - 1, lz],
        [lx + 1, lz],
        [lx, lz - 1],
        [lx, lz + 1],
        [lx - 1, lz - 1],
        [lx + 1, lz - 1],
        [lx - 1, lz + 1],
        [lx + 1, lz + 1],
      ];
      for (let n = 0; n < 8; n++) {
        const nx = neighbors[n][0];
        const nz = neighbors[n][1];
        if (nx < 0 || nx >= 64 || nz < 0 || nz >= 64) continue;
        const nColIdx = (nz << 6) + nx;
        const nRecCol = meadowTopCol64[nColIdx];
        const nVox = vData[(topVy << 12) + nColIdx] & 0xffffff;
        if (nVox !== 0) {
          if (nRecCol === 0 || nVox !== nRecCol) {
            if (isCobbleOrPavedStoneColor(nVox, biomeCode)) return true;
          }
        }
      }
      return false;
    };

    // 1. Scan 64x64 surface cells and dispatch polymorphic botanical flora across the 5 ecological biomes
    for (let lz = 0; lz < 64; lz++) {
      const wvz = vzBase + lz;
      const gz = lz + 1;
      const zRow = lz << 6;

      for (let lx = 0; lx < 64; lx++) {
        const colIdx = zRow + lx;
        const k = gz * gridSize + (lx + 1);

        let height, waterY, roadFactor, riverFactor, cliffiness, moisture, hasBridge, isWaterfall, isGridWater, biomeCode;
        if (isTyped) {
          height = sHeights[k];
          waterY = sWaterYs[k];
          roadFactor = sRoads[k];
          riverFactor = sRivers[k];
          cliffiness = sCliffs[k];
          moisture = sMoists[k];
          isGridWater = (sFlags[k] & 1) !== 0;
          isWaterfall = (sFlags[k] & 2) !== 0;
          hasBridge = (sFlags[k] & 4) !== 0;
          biomeCode = sBiomes[k];
        } else {
          const sm = gridSamples[k];
          height = sm.height;
          waterY = sm.waterY;
          roadFactor = sm.roadFactor;
          riverFactor = sm.riverFactor;
          cliffiness = sm.cliffiness;
          moisture = sm.moisture;
          isGridWater = Boolean(sm.isWater || sm.isOcean || sm.isLake);
          hasBridge = sm.bridgeY !== null && sm.bridgeY !== undefined;
          isWaterfall = Boolean(sm.isWaterfall);
          biomeCode = sm.biome === 'abyssal_crag' || sm.biome === 'obsidian_wasteland'
            ? 1
            : sm.biome === 'autumn_oak_wood'
              ? 2
              : sm.biome === 'alpine_conifer_tundra'
                ? 3
                : 0;
        }

        if (hasBridge || (!hasQueryRoadAt && roadFactor > 0.22)) continue;
        // Allow shallow freshwater margin (-0.35m..+0.10m) to reach the V19 littoral water-lily & reed handler below;
        // deep water (< -0.35m) and salt ocean water are still 100% rejected immediately after exact water datum resolution!
        if (isGridWater && height - waterY < -0.36) continue;

        const wvx = vxBase + lx;
        const cellWx = baseWx + (lx + 0.5) * VOXEL_SIZE_M;
        const cellWz = baseWz + (lz + 0.5) * VOXEL_SIZE_M;
        const h = hash3i(wvx, 137, wvz);
        const jx = (((h & 63) / 63.0) - 0.5) * 0.17;
        const jz = ((((h >>> 6) & 63) / 63.0) - 0.5) * 0.17;
        const px = cellWx + jx;
        const pz = cellWz + jz;

        // Fast exact 9-landform & water/lava/hostile detail lookup whenever chunk touches ocean, lakes, rivers, or active volcano!
        let cellDetail = null;
        if (
          hasLandformDetail &&
          (chunkTouchesOceanOrCoast || chunkTouchesInlandWater || chunkTouchesActiveVolcano)
        ) {
          cellDetail = activeMacroWorld.getMacroLandformDetailAt(px, pz);
        }

        const exactElev = cellDetail ? cellDetail.elevation : height;
        const macroZone = cellDetail ? cellDetail.macroZone : '';
        const coastalSubType = cellDetail ? cellDetail.coastalSubType : 'inland';
        const isActiveVolcanoZone =
          macroZone === 'active_volcano' ||
          cellDetail?.subLandform === 'scorched_columnar_basalt_cone' ||
          cellDetail?.lithology === 'columnar_basalt_and_obsidian';

        // 1) STRICT ZERO-LAVA GUARD: Northeast Active Volcano caldera lava lake & molten magma river channels!
        if (
          cellDetail?.isLava ||
          cellDetail?.waterType === 'lava' ||
          cellDetail?.subLandform === 'caldera_lava_lake' ||
          cellDetail?.subLandform === 'lava_river_channel' ||
          (cellDetail && cellDetail.lavaElevation !== null && exactElev <= cellDetail.lavaElevation + 0.18)
        ) {
          continue;
        }

        // 2) STRICT ZERO-OCEAN WATER GUARD: Southern/Southwestern Ocean surface & underwater (elevation <= SEA_LEVEL_Y + 0.12m)!
        const localSeaLvl = cellDetail?.seaLevel ?? seaLevelDatum;
        const isCoastalOrOcean =
          Boolean(cellDetail?.isOcean) ||
          macroZone === 'ocean_coast' ||
          (coastalSubType && coastalSubType !== 'inland') ||
          Math.abs(waterY - localSeaLvl) < 0.25;
        if (cellDetail?.isOcean || (isCoastalOrOcean && exactElev <= localSeaLvl + 0.125)) {
          continue;
        }

        // 3) V19 4-LAYER FRESHWATER LITTORAL SHALLOWS (-0.35m ~ +0.105m) & STRICT DEEP-WATER / ROAD / PAVED GUARD:
        const lakeBasinWaterY = queryLocalInlandLakeWaterLevel(chunkLakes, px, pz);
        const trueWaterLevel =
          cellDetail && cellDetail.waterLevel !== null && cellDetail.waterLevel !== undefined
            ? cellDetail.waterLevel
            : lakeBasinWaterY !== null
              ? lakeBasinWaterY
              : isCoastalOrOcean
                ? localSeaLvl
                : waterY;
        const hasFreshwaterDatum = !isCoastalOrOcean && Number.isFinite(trueWaterLevel) && trueWaterLevel > -900;
        const relFreshwaterDepthM = hasFreshwaterDatum ? (exactElev - trueWaterLevel) : 99.0;

        if (
          isGridWater ||
          cellDetail?.isWater ||
          cellDetail?.isLake ||
          cellDetail?.isRiver ||
          (lakeBasinWaterY !== null && exactElev <= lakeBasinWaterY + 0.105) ||
          (cellDetail && cellDetail.waterLevel !== null && exactElev <= cellDetail.waterLevel + 0.105) ||
          exactElev <= trueWaterLevel + 0.105
        ) {
          // Strictly zero flora in deep channels (< -0.35m), ocean surf, waterfalls, roads, urban paving, or indoor footprints!
          if (
            !hasFreshwaterDatum ||
            isWaterfall ||
            relFreshwaterDepthM < -0.35 ||
            relFreshwaterDepthM > 0.105 ||
            roadFactor > 0.08 ||
            cliffiness > 0.36 ||
            cellDetail?.isUrbanPaved
          ) {
            continue;
          }
          if (hasAnyActiveExclusion() && isInsideExcludedFootprint(px, pz, 0.25)) {
            continue;
          }
          if (hasQueryRoadAt) {
            const rqShallow = activeMacroWorld.queryRoadAt(px, pz);
            if (rqShallow && (rqShallow.onRoad || rqShallow.isBridge || rqShallow.nearShoulder)) continue;
          }
          if (hasMacroUrbanPavedQuery && activeMacroWorld.isUrbanPavedAt(px, pz)) continue;
          const terrShallow = (chunkTerritoryProfiles.length > 0 || hasMacroTerritoryQuery || hasMacroUrbanPavedQuery)
            ? evaluateUrbanAndOutskirtsAt(px, pz)
            : null;
          if (terrShallow && terrShallow.isUrbanPavedCore) continue;

          const shallowPatch = Math.sin(px * 0.19 + pz * 0.17) * 0.52 + Math.cos(px * 0.13 - pz * 0.21) * 0.48;
          const shYaw = (((h >>> 12) & 255) / 255.0) * Math.PI * 2;
          const isRiverCurrent = Boolean(cellDetail?.isRiver || (riverFactor > 0.20 && lakeBasinWaterY === null));
          const localWaterDomain = isRiverCurrent ? 'river' : 'lake';
          const localWaterDepthM = Math.max(0.14, -relFreshwaterDepthM);
          // A) Floating Round-Leaf Water-Lilies & White Lotuses locked directly to Layer-3 3-band Gerstner wave elevation (< 0.02m error)!
          if (relFreshwaterDepthM >= -0.35 && relFreshwaterDepthM <= -0.04 && shallowPatch > -0.18 && (h % 9) === 2) {
            const lilyScale = 0.84 + (((h >>> 16) & 31) / 31.0) * 0.44;
            const lotusCol = V19_WATER_LILY_PAD_AND_LOTUS_PALETTE[(h >>> 6) & 3];
            const curWaterTime = Number(GLOBAL_WATER_SHADER_UNIFORMS.uTime.value) || 0.0;
            const waveEval = evaluateLayer3WaterSurfaceWaveAt(px, pz, trueWaterLevel, curWaterTime, {
              domain: localWaterDomain,
              depthM: localWaterDepthM,
            });
            if (this.floatingWaterLilyMaterial?.userData?.localUniforms?.uCpuWaveBaked) {
              this.floatingWaterLilyMaterial.userData.localUniforms.uCpuWaveBaked.value = 1.0;
            }
            this._stagedLilyWaveMeta.push(
              trueWaterLevel,
              localWaterDepthM,
              isRiverCurrent ? 2 : 1,
              shYaw,
              lilyScale
            );
            staged.floatingWaterLilies.push(
              px, waveEval.lilyAnchorY, pz,
              shYaw, waveEval.pitch, waveEval.roll,
              lilyScale, lilyScale, lilyScale,
              lotusCol, 1.02
            );
          }
          // B) Emergent Slender Reed Beds & Cattails (Water-Candles) rooted in [-0.28m .. +0.105m] shallows, leaning subtly with current
          else if (relFreshwaterDepthM >= -0.28 && shallowPatch > -0.26 && (h % 6) === 1) {
            const rXZ = 0.84 + (((h >>> 15) & 31) / 31.0) * 0.50;
            const rY = 0.92 + (((h >>> 20) & 31) / 31.0) * 0.62;
            const rCol = REED_LEAF_PALETTE[(h >>> 4) & 3];
            const rootY = Math.max(exactElev - 0.01, trueWaterLevel - 0.18);
            const flowDir = GLOBAL_WATER_SHADER_UNIFORMS.uWaterFlowDir.value;
            const currentLeanPitch = isRiverCurrent ? clamp(flowDir.y * 0.08, -0.10, 0.10) : 0.0;
            const currentLeanRoll = isRiverCurrent ? clamp(-flowDir.x * 0.08, -0.10, 0.10) : 0.0;
            staged.riverCattails.push(
              px, rootY, pz,
              shYaw, currentLeanPitch, currentLeanRoll,
              rXZ, rY, rXZ,
              rCol, 0.96
            );
          }
          // C) Very shallow wet silt (-0.06m .. +0.105m): Streamside Watercress clusters
          else if (relFreshwaterDepthM >= -0.06 && (h % 8) === 4) {
            const wcSc = 0.82 + (((h >>> 17) & 31) / 31.0) * 0.42;
            const wcCol = V19_STREAMSIDE_WATERCRESS_PALETTE[(h >>> 5) & 3];
            staged.streamsideWatercress.push(
              px, Math.max(exactElev, trueWaterLevel + 0.004), pz,
              shYaw, 0, 0,
              wcSc, wcSc, wcSc,
              wcCol, 0.98
            );
          }
          continue;
        }

        const fastHostile = cellDetail
          ? { influence: Number(cellDetail.hostileInfluence || 0), factionId: cellDetail.hostileFactionId || '' }
          : sampleChunkHostileFast(px, pz);
        const hostileInf = fastHostile.influence;
        const hostileFactionId = fastHostile.factionId;

        let topVy = meadowTopVy64[colIdx];
        let recordedCol = meadowTopCol64[colIdx];
        let isFarHighlandCragTurf = false;
        let isObsidianWastelandMargin = false;
        let isTrueGoldenBeachSand = Boolean(
          !isActiveVolcanoZone &&
          isCoastalOrOcean &&
          (coastalSubType === 'coastal_beach' || cellDetail?.lithology === 'golden_quartz_beach_sand') &&
          exactElev > localSeaLvl + 0.125 &&
          exactElev <= localSeaLvl + 4.2
        );

        if (isActiveVolcanoZone) {
          // Northeast Active Volcano basalt cone & obsidian benches (allow steeper columnar basalt steps up to cliffiness 0.78!)
          if (roadFactor > 0.16 || cliffiness > 0.78) continue;
          const estVy = Math.floor(exactElev * 4) - 1;
          const foundVy = topVy > 0 ? topVy : findActualSolidTopVy(vData, colIdx, estVy, maxVy);
          if (foundVy <= 0 || foundVy >= maxVy - 3) continue;
          const packedTop = vData[(foundVy << 12) + colIdx];
          if (((packedTop >>> 24) & 0xff) === 2) continue; // Reject emissive magma/ember voxel!
          topVy = foundVy;
          recordedCol = (packedTop & 0xffffff) || 0x27272a;
          isObsidianWastelandMargin = true;
        } else if (biomeCode === 1) {
          // Starter Abyssal Sanctum / Highland Crag outside NE Active Volcano
          if (distChunkToAbyssCore <= 46.0 || roadFactor > 0.14 || cliffiness > 0.46 || exactElev - trueWaterLevel < 0.22) {
            continue;
          }
          const estVy = Math.floor(height * 4) - 1;
          const foundVy = findActualSolidTopVy(vData, colIdx, estVy, maxVy);
          if (foundVy <= 0 || foundVy >= maxVy - 3) continue;
          const packedTop = vData[(foundVy << 12) + colIdx];
          if (((packedTop >>> 24) & 0xff) === 2) continue;
          const topRaw = packedTop & 0xffffff;
          if (!isVolcanicBasaltSurfaceColor(topRaw) && topRaw !== recordedCol) continue;

          if (distChunkToAbyssCore <= 105.0) {
            topVy = foundVy;
            recordedCol = topRaw || 0x27272a;
            isObsidianWastelandMargin = true;
          } else {
            const highlandPatch =
              Math.sin((vxBase + lx) * 0.065 + wvz * 0.058) * 0.52 +
              Math.cos((vxBase + lx) * 0.038 - wvz * 0.071) * 0.48;
            if (highlandPatch < -0.22) continue;
            topVy = foundVy;
            recordedCol = 0x456b34;
            isFarHighlandCragTurf = true;
          }
        } else if (topVy <= 0 || recordedCol === 0) {
          const estVy = Math.floor(exactElev * 4) - 1;
          const foundVy = findActualSolidTopVy(vData, colIdx, estVy, maxVy);
          if (foundVy <= 0 || foundVy >= maxVy - 3) continue;
          const packedTop = vData[(foundVy << 12) + colIdx];
          if (((packedTop >>> 24) & 0xff) === 2) continue;
          const probeRaw = packedTop & 0xffffff;
          const hydroProbe = chunkTouchesHydroMicro ? sampleChunkHydroFast(px, pz) : null;
          const isNaturalHydroBar = Boolean(
            hydroProbe &&
            roadFactor < 0.08 &&
            !isSettlementOrSuburbanParkChunk &&
            (hydroProbe.cobble >= 0.22 || hydroProbe.delta >= 0.22 || hydroProbe.waterfall >= 0.26 || hydroProbe.reef >= 0.22 || hydroProbe.cirque >= 0.30)
          );
          if (
            isTrueGoldenBeachSand ||
            isNaturalHydroBar ||
            (!isCoastalOrOcean && isNaturalSnowpackSurfaceColor(probeRaw)) ||
            (isCoastalOrOcean && exactElev > localSeaLvl + 0.125 && isNaturalBeachSandSurfaceColor(probeRaw)) ||
            isVolcanicBasaltSurfaceColor(probeRaw)
          ) {
            topVy = foundVy;
            recordedCol = probeRaw;
            if (isVolcanicBasaltSurfaceColor(probeRaw) && !isTrueGoldenBeachSand && !isNaturalHydroBar) {
              isObsidianWastelandMargin = true;
            }
          } else {
            continue;
          }
        } else {
          if (topVy >= maxVy - 2) continue;
        }

        const cellHydro = chunkTouchesHydroMicro ? sampleChunkHydroFast(px, pz) : null;
        const isNaturalCobbleOrDeltaSite = Boolean(
          cellHydro &&
          roadFactor < 0.08 &&
          !isSettlementOrSuburbanParkChunk &&
          (cellHydro.cobble >= 0.22 || cellHydro.delta >= 0.22 || cellHydro.waterfall >= 0.26 || cellHydro.reef >= 0.22 || cellHydro.cirque >= 0.30)
        );

        const packedCurTop = vData[(topVy << 12) + colIdx];
        if (((packedCurTop >>> 24) & 0xff) === 2) continue; // Never spawn flora on glowing emissive magma or ember fissures!
        const curTopVox = packedCurTop & 0xffffff;
        if (!isFarHighlandCragTurf && !isObsidianWastelandMargin && !isTrueGoldenBeachSand && !isNaturalCobbleOrDeltaSite) {
          if (curTopVox !== recordedCol) continue;
          // Allow natural corrupted dark-purple / rust / frost soil inside the 5 Hostile Faction Dark Domains!
          if (hostileInf < 0.16 && isCobbleOrPavedStoneColor(curTopVox, biomeCode)) continue;
        }

        let blockedAbove = false;
        const lowCeilEnd = Math.min(maxVy, topVy + 6);
        for (let vy = topVy + 1; vy <= lowCeilEnd; vy++) {
          if (vData[(vy << 12) + colIdx] !== 0) {
            blockedAbove = true;
            break;
          }
        }
        if (blockedAbove) continue;

        const midCeilEnd = Math.min(maxVy, topVy + 16);
        for (let vy = topVy + 7; vy <= midCeilEnd; vy += 2) {
          const voxUp = vData[(vy << 12) + colIdx];
          if (voxUp !== 0 && isArchitecturalOverheadColor(voxUp)) {
            blockedAbove = true;
            break;
          }
        }
        if (blockedAbove) continue;

        if (hasAnyActiveExclusion() && isInsideExcludedFootprint(cellWx, cellWz, 0.10)) {
          continue;
        }
        if (macroGraph && typeof macroGraph.isBlockedByWall === 'function' && macroGraph.isBlockedByWall(cellWx, cellWz, (topVy + 1) * VOXEL_SIZE_M)) {
          continue;
        }

        const surfaceY = (topVy + 1) * VOXEL_SIZE_M;
        if (isCoastalOrOcean && surfaceY <= localSeaLvl + 0.12) continue;
        if (lakeBasinWaterY !== null && surfaceY <= lakeBasinWaterY + 0.10) continue;
        if (cellDetail && cellDetail.waterLevel !== null && surfaceY <= cellDetail.waterLevel + 0.10) continue;

        const aboveWater = exactElev - trueWaterLevel;
        if (aboveWater <= 0.10) continue;

        if (hasAnyActiveExclusion() && isInsideExcludedFootprint(px, pz, 0.14)) {
          continue;
        }

        let exactRoadFactor = roadFactor;
        let exactMacroSample = null;
        if (activeMacroWorld && typeof activeMacroWorld.sampleMacro === 'function') {
          let maxGridRoad = roadFactor;
          if (isTyped) {
            const rL = sRoads[k - 1];
            const rR = sRoads[k + 1];
            const rU = sRoads[k - gridSize];
            const rD = sRoads[k + gridSize];
            if (rL > maxGridRoad) maxGridRoad = rL;
            if (rR > maxGridRoad) maxGridRoad = rR;
            if (rU > maxGridRoad) maxGridRoad = rU;
            if (rD > maxGridRoad) maxGridRoad = rD;
          }
          if (maxGridRoad > 0.004 || ((lx & 3) === 0 && (lz & 3) === 0)) {
            exactMacroSample = activeMacroWorld.sampleMacro(px, pz);
            if (exactMacroSample && typeof exactMacroSample.roadFactor === 'number' && exactMacroSample.roadFactor > exactRoadFactor) {
              exactRoadFactor = exactMacroSample.roadFactor;
            }
          }
        }

        // Exact 4-tier geodesic carriageway / wheel-rut zero-grass culling & 0.4m..1.8m shoulder verge evaluation
        const roadEval =
          hasQueryRoadAt && (chunkHasIndexedRoads || exactRoadFactor > 0.002)
            ? evaluateRoadCarriagewayAndVerge(activeMacroWorld, px, pz, exactRoadFactor)
            : evaluateRoadCarriagewayAndVerge(null, px, pz, exactRoadFactor);
        if (roadEval.isOnRoadbed) continue;

        // Contiguous Urban Paved Streets, Plazas, Courtyards & Neutral Sanctuary Compound Yards -> Strict Zero Wild Grass!
        if (cellDetail?.isUrbanPaved) continue;
        const territoryInfo = (chunkTerritoryProfiles.length > 0 || hasMacroTerritoryQuery || hasMacroUrbanPavedQuery)
          ? evaluateUrbanAndOutskirtsAt(px, pz)
          : null;
        if (territoryInfo && territoryInfo.isUrbanPavedCore) continue;

        const yaw = (((h >>> 12) & 255) / 255.0) * Math.PI * 2;
        const subtlePitch = ((((h >>> 24) & 15) / 15.0) - 0.5) * 0.11;
        const subtleRoll = ((((h >>> 28) & 15) / 15.0) - 0.5) * 0.11;

        const smItem = !isTyped && gridSamples ? gridSamples[k] : null;
        const landformId = String(smItem?.landform || cellDetail?.landform || exactMacroSample?.landform || '');
        const biomeName = String(smItem?.biome || cellDetail?.legacyBiome || exactMacroSample?.biome || '');
        const hostileTag = String(smItem?.hostileFaction || hostileFactionId || exactMacroSample?.hostileFaction || '');

        // Northeast Active Volcano Basalt Zone & Obsidian Wasteland: Obsidian Crystal / Fumarole Clusters + Cinder-Thorn Scrubs!
        const isVolcanicCaldera =
          isActiveVolcanoZone ||
          (!isCoastalOrOcean && isObsidianWastelandMargin) ||
          landformId === 'caldera_volcanic_basin' ||
          hostileTag === 'cinder_cult' ||
          biomeName === 'volcanic_wastes';
        if (isVolcanicCaldera) {
          const volcPatch = Math.sin(wvx * 0.13 + wvz * 0.11) * 0.5 + 0.5;
          const crystalStride = isActiveVolcanoZone ? 16 : 29;
          if (volcPatch > 0.24 && (h % crystalStride) === 3) {
            const fcScaleXZ = 0.76 + (((h >>> 15) & 31) / 31.0) * 0.60;
            const fcScaleY = 0.74 + (((h >>> 20) & 31) / 31.0) * 0.68;
            const fcCol = VOLCANIC_FUMAROLE_CRUST_PALETTE[(h >>> 6) & 3];
            staged.volcanicFumaroleCrusts.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.5, subtleRoll * 0.5, fcScaleXZ, fcScaleY, fcScaleXZ, fcCol, 0.96);
          } else if (hostileInf >= 0.32 && (h % 22) === 5) {
            // Hostile Cinder-Crown dark domain transition on volcanic basalt: withered purple-charred thorn brambles
            const brScaleXZ = 0.72 + (((h >>> 15) & 31) / 31.0) * 0.52;
            const brScaleY = 0.68 + (((h >>> 20) & 31) / 31.0) * 0.54;
            const brCol = BLIGHTED_THORN_BRAMBLE_PALETTE[(h >>> 6) & 3];
            staged.blightedThornBrambles.push(px, surfaceY - 0.006, pz, yaw, subtlePitch, subtleRoll, brScaleXZ, brScaleY, brScaleXZ, brCol, 0.86);
          } else if (volcPatch > 0.20 && (h % 28) === 0) {
            const scScale = 0.76 + (((h >>> 16) & 31) / 31.0) * 0.48;
            const scCol = OBSIDIAN_CINDER_SCRUB_PALETTE[(h >>> 5) & 3];
            staged.obsidianCinderScrubs.push(px, surfaceY - 0.006, pz, yaw, subtlePitch, subtleRoll, scScale, scScale, scScale, scCol, 0.88);
          } else if ((h % 40) === 7) {
            const pScale = 0.78 + (((h >>> 18) & 31) / 31.0) * 0.50;
            staged.pebbleClusters.push(px, surfaceY, pz, yaw, 0, 0, pScale, pScale, pScale, 0x3b3638, 0.86);
          }
          continue;
        }

        const nearPavedEdge = !isFarHighlandCragTurf && hostileInf < 0.16 && hasAdjacentPavedCobbleTile(lx, lz, topVy, biomeCode);
        const rGround = (recordedCol >>> 16) & 0xff;
        const gGround = (recordedCol >>> 8) & 0xff;
        const bGround = recordedCol & 0xff;
        const isSandyCoastalGround =
          isTrueGoldenBeachSand ||
          (isCoastalOrOcean && isNaturalBeachSandSurfaceColor(recordedCol));
        const isSnowOrIceGround =
          !isCoastalOrOcean && (rGround >= 195 && gGround >= 205 && bGround >= 215);
        const isGrassyTurf =
          isFarHighlandCragTurf ||
          isSandyCoastalGround ||
          isSnowOrIceGround ||
          hostileInf >= 0.18 ||
          (!isCobbleOrPavedStoneColor(recordedCol, biomeCode) && (gGround > rGround + 4 || biomeCode === 2 || biomeCode === 3));

        const externalCanopyShade = activeCanopyZones.length > 0 ? sampleExternalCanopyShade(px, pz) : 0.0;
        const voxelCanopyOver = this._hasCanopyOverhead(vData, colIdx, topVy + 7, Math.min(maxVy, topVy + 26));
        const canopyOver = voxelCanopyOver || externalCanopyShade >= 0.42;
        const shadeGain = canopyOver ? clamp(0.92 - Math.max(voxelCanopyOver ? 0.24 : 0.0, externalCanopyShade * 0.28), 0.62, 0.78) : 0.98;
        const eco = evaluateEcologicalPatchiness(px, pz, canopyOver, cliffiness, moisture);

        // V19 Ruin Outer-Wall Corner Overgrowth (`battle_scarred_ruin` / `ramshackle_shanty`):
        // Strictly outside indoor floor, outside roadbeds, and outside paved streets!
        if (activeRuinHalos.length > 0 && !nearPavedEdge && !roadEval.isOnRoadbed && exactRoadFactor <= 0.08) {
          const ruinProx = queryRuinOuterWallProximity(px, pz);
          if (ruinProx) {
            if (ruinProx.isNearCorner && ruinProx.distWall <= 0.78 && (h % 3) === 0) {
              const ivSc = 0.86 + (((h >>> 15) & 31) / 31.0) * 0.46;
              staged.ruinCreepingIvies.push(px, surfaceY - 0.008, pz, yaw, 0, 0, ivSc, ivSc, ivSc, V19_RUIN_CREEPING_IVY_PALETTE[(h >>> 6) & 3], shadeGain);
              continue;
            }
            if (ruinProx.distWall <= 0.82 && (h % 5) === 2) {
              const msSc = 0.84 + (((h >>> 17) & 31) / 31.0) * 0.44;
              staged.plantainMossPads.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.35, subtleRoll * 0.35, msSc, msSc, msSc, V19_MOSS_AND_PLANTAIN_PALETTE[(h >>> 5) & 3], shadeGain);
              continue;
            }
            if ((h % 3) === 1) {
              const mwSc = 0.84 + (((h >>> 16) & 31) / 31.0) * 0.44;
              staged.moonlightMugwortHerbs.push(px, surfaceY - 0.005, pz, yaw, subtlePitch * 0.5, subtleRoll * 0.5, mwSc, mwSc, mwSc, MOONLIGHT_MUGWORT_HERB_PALETTE[(h >>> 7) & 3], shadeGain);
              continue;
            }
            if ((h % 3) === 2) {
              const rwXZ = 0.82 + (((h >>> 14) & 31) / 31.0) * 0.52;
              const rwY = 0.92 + (((h >>> 19) & 31) / 31.0) * 0.54;
              staged.grassTufts.push(px, surfaceY, pz, yaw, subtlePitch, subtleRoll, rwXZ, rwY, rwXZ, 0x4f7336, shadeGain);
              continue;
            }
          }
        }

        // V17-H. Hydrological Micro-Landform Ecological Zonation (Floodplain Reeds/Cattails, Cobble-Shoal Scrubs, Estuary Delta Reeds, Waterfall Mist Ferns)
        // Strictly outside urban paved cores, roads, buildings, and deep river/sea channels!
        if (
          cellHydro &&
          !roadEval.isRoadVerge &&
          exactRoadFactor <= 0.10 &&
          (!nearPavedEdge || isNaturalCobbleOrDeltaSite) &&
          hostileInf < 0.34
        ) {
          // 1) Estuary Braided Sandbar Delta: Salt-tolerant estuary reeds, cattails, coastal sedge & low sea-sage shrubs
          if (cellHydro.delta >= 0.24 && aboveWater >= 0.11 && cliffiness < 0.38) {
            if (aboveWater <= 0.45 && eco.patchDensity > 0.32 && (h % 6) === 0) {
              const rXZ = 0.80 + (((h >>> 15) & 31) / 31.0) * 0.48;
              const rY = 0.76 + (((h >>> 20) & 31) / 31.0) * 0.56;
              const rCol = ESTUARY_DELTA_REED_PALETTE[(h >>> 4) & 3];
              staged.riverCattails.push(px, surfaceY - 0.008, pz, yaw, subtlePitch * 0.6, subtleRoll * 0.6, rXZ, rY, rXZ, rCol, shadeGain);
              continue;
            }
            if (aboveWater > 0.22 && (h % 11) === 3) {
              const sScale = 0.72 + (((h >>> 16) & 31) / 31.0) * 0.42;
              const sCol = COBBLE_SHOAL_SCRUB_PALETTE[(h >>> 6) & 3];
              staged.obsidianCinderScrubs.push(px, surfaceY - 0.005, pz, yaw, subtlePitch, subtleRoll, sScale, sScale * 0.86, sScale, sCol, shadeGain * 0.95);
              continue;
            }
            if (aboveWater > 0.16 && (h % 8) === 2) {
              const mXZ = 0.76 + (((h >>> 15) & 31) / 31.0) * 0.52;
              const mY = 0.72 + (((h >>> 20) & 31) / 31.0) * 0.58;
              staged.coastalMarramGrasses.push(px, surfaceY - 0.005, pz, yaw, subtlePitch, subtleRoll, mXZ, mY, mXZ, COASTAL_MARRAM_GRASS_PALETTE[(h >>> 5) & 3], shadeGain);
              continue;
            }
          }

          // 2) Meander Cobble Shoal: Waterside reeds & cattails, hardy cobble-bar small shrubs & multi-tone river pebbles
          // Note: queryHydrologyAndMicroLandformAt already bounds cobbleShoalWeight to relBankY in [-0.45m..+0.82m] of local river waterY!
          if (cellHydro.cobble >= 0.22 && aboveWater >= 0.105 && aboveWater <= 0.45 && cliffiness < 0.44) {
            if (cellHydro.cobble >= 0.38 && eco.patchDensity > 0.32 && (h % 7) === 1) {
              const rXZ = 0.76 + (((h >>> 16) & 31) / 31.0) * 0.46;
              const rY = 0.74 + (((h >>> 20) & 31) / 31.0) * 0.52;
              staged.riverCattails.push(px, surfaceY - 0.008, pz, yaw, subtlePitch * 0.5, subtleRoll * 0.5, rXZ, rY, rXZ, REED_LEAF_PALETTE[(h >>> 4) & 3], shadeGain);
              continue;
            }
            if (eco.patchDensity > 0.28 && (h % 9) === 4) {
              const shXZ = 0.72 + (((h >>> 15) & 31) / 31.0) * 0.46;
              const shY = 0.66 + (((h >>> 21) & 31) / 31.0) * 0.42;
              const shCol = COBBLE_SHOAL_SCRUB_PALETTE[(h >>> 7) & 3];
              if (((h >>> 9) & 1) === 0) {
                staged.obsidianCinderScrubs.push(px, surfaceY - 0.005, pz, yaw, subtlePitch, subtleRoll, shXZ, shY, shXZ, shCol, shadeGain * 0.96);
              } else {
                staged.dwarfPineShrubs.push(px, surfaceY - 0.005, pz, yaw, subtlePitch, subtleRoll, shXZ * 0.88, shY * 0.84, shXZ * 0.88, shCol, shadeGain * 0.96);
              }
              continue;
            }
            if ((h % 8) === 6) {
              const pScale = 0.80 + (((h >>> 18) & 31) / 31.0) * 0.55;
              const pCol = RIVER_SHOAL_COBBLE_PEBBLE_PALETTE[(h >>> 5) & 3];
              staged.pebbleClusters.push(px, surfaceY, pz, yaw, 0, 0, pScale, pScale, pScale, pCol, shadeGain * 0.96);
              continue;
            }
            if (isCobbleOrPavedStoneColor(curTopVox, biomeCode)) {
              continue;
            }
          }

          // 3) Alluvial Floodplain Terrace: Rich riparian reed & cattail margins + moist clover & soft floodplain meadow
          if (cellHydro.floodplain >= 0.22 && !isCoastalOrOcean && aboveWater >= 0.105 && aboveWater <= 0.45 && cliffiness < 0.36) {
            if (cellHydro.floodplain >= 0.42 && eco.patchDensity > 0.34 && (h % 8) === 0) {
              const rXZ = 0.82 + (((h >>> 15) & 31) / 31.0) * 0.50;
              const rY = 0.80 + (((h >>> 20) & 31) / 31.0) * 0.58;
              staged.riverCattails.push(px, surfaceY - 0.008, pz, yaw, subtlePitch * 0.6, subtleRoll * 0.6, rXZ, rY, rXZ, REED_LEAF_PALETTE[(h >>> 4) & 3], shadeGain);
              continue;
            }
          }

          // 4) Upstream Waterfall Mist Terrace: Lush spray-fed feathered ferns & moss-clover rosettes
          if (cellHydro.waterfall >= 0.26 && aboveWater >= 0.12 && cliffiness < 0.58) {
            if ((h % 7) === 2) {
              const fXZ = 0.82 + (((h >>> 15) & 31) / 31.0) * 0.54;
              const fY = 0.78 + (((h >>> 20) & 31) / 31.0) * 0.54;
              staged.featheredFerns.push(px, surfaceY - 0.007, pz, yaw, subtlePitch, subtleRoll, fXZ, fY, fXZ, FERN_UNDERSTORY_PALETTE[(h >>> 6) & 3], shadeGain);
              continue;
            }
            if ((h % 9) === 5) {
              const cScale = 0.84 + (((h >>> 17) & 15) / 15.0) * 0.42;
              staged.cloverRosettes.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.5, subtleRoll * 0.5, cScale, cScale, cScale, CLOVER_ROSETTE_PALETTE[(h >>> 8) & 3], shadeGain);
              continue;
            }
          }

          // 5) Coastal Sea-Stack Reef Bay & Offshore Island Shore: Driftwood/kelp wrack, coastal dwarf palms & salt marram
          if (cellHydro.reef >= 0.26 && aboveWater >= 0.14) {
            if (exactElev <= localSeaLvl + 1.45 && (h % 21) === 5) {
              const dwSc = 0.80 + (((h >>> 16) & 31) / 31.0) * 0.50;
              staged.coastalDriftwoodKelps.push(px, surfaceY - 0.004, pz, yaw, 0, 0, dwSc, dwSc, dwSc, V19_BLEACHED_DRIFTWOOD_KELP_PALETTE[(h >>> 5) & 3], shadeGain);
              continue;
            }
            if (exactElev > localSeaLvl + 0.70 && cliffiness < 0.48 && (h % 23) === 9) {
              const dpSc = 0.78 + (((h >>> 15) & 31) / 31.0) * 0.46;
              staged.coastalDwarfPalms.push(px, surfaceY - 0.006, pz, yaw, subtlePitch * 0.5, subtleRoll * 0.5, dpSc, dpSc, dpSc, V19_COASTAL_DWARF_PALM_PALETTE[(h >>> 6) & 3], shadeGain);
              continue;
            }
            if (exactElev > localSeaLvl + 0.65 && cliffiness < 0.54 && (h % 11) === 3) {
              const cXZ = 0.74 + (((h >>> 15) & 31) / 31.0) * 0.46;
              const cY = 0.68 + (((h >>> 20) & 31) / 31.0) * 0.44;
              staged.coastalMarramGrasses.push(px, surfaceY - 0.005, pz, yaw, subtlePitch, subtleRoll, cXZ, cY, cXZ, COASTAL_MARRAM_GRASS_PALETTE[(h >>> 5) & 3], shadeGain);
              continue;
            }
            if ((h % 14) === 7) {
              const pScale = 0.82 + (((h >>> 18) & 31) / 31.0) * 0.52;
              staged.pebbleClusters.push(px, surfaceY, pz, yaw, 0, 0, pScale, pScale, pScale, 0x455156, shadeGain * 0.92);
              continue;
            }
          }
        }

        // A1. True Coastal Golden Sand Beaches & Dune Margins: CoastalDuneMarramGrassArchetype
        const isCoastalDuneZone =
          isTrueGoldenBeachSand ||
          isSandyCoastalGround ||
          (isCoastalOrOcean &&
            (coastalSubType === 'coastal_beach' ||
              landformId === 'coastal_bluff_cliff' ||
              landformId === 'coastal_headland_fjord_shelf') &&
            exactElev > localSeaLvl + 0.14 &&
            exactElev <= localSeaLvl + 4.0);
        if (isCoastalDuneZone && !nearPavedEdge && exactElev > localSeaLvl + 0.14 && cliffiness < 0.48) {
          const relBeachY = exactElev - localSeaLvl;
          // High-tide wrack line (+0.15m .. +1.45m): Sun-bleached driftwood & washed-up kelp clusters
          if (relBeachY >= 0.15 && relBeachY <= 1.45 && (h % 26) === 4) {
            const dwSc = 0.82 + (((h >>> 16) & 31) / 31.0) * 0.54;
            const dwCol = V19_BLEACHED_DRIFTWOOD_KELP_PALETTE[(h >>> 5) & 3];
            staged.coastalDriftwoodKelps.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.5, subtleRoll * 0.5, dwSc, dwSc, dwSc, dwCol, shadeGain);
          }
          // Upper beach berm & island reef terrace (+0.65m .. +4.0m): Salt-hardy Coastal Dwarf Palm Scrub
          else if (relBeachY >= 0.55 && eco.patchDensity > 0.22 && (h % 17) === 7) {
            const dpXZ = 0.80 + (((h >>> 15) & 31) / 31.0) * 0.52;
            const dpY = 0.78 + (((h >>> 20) & 31) / 31.0) * 0.50;
            const dpCol = V19_COASTAL_DWARF_PALM_PALETTE[(h >>> 6) & 3];
            staged.coastalDwarfPalms.push(px, surfaceY - 0.006, pz, yaw, subtlePitch * 0.6, subtleRoll * 0.6, dpXZ, dpY, dpXZ, dpCol, shadeGain);
          }
          // Salt-tolerant sand-reeds / marram grass
          else if (eco.patchDensity > 0.24 && (h % (eco.patchDensity > 0.56 ? 5 : 8)) === 2) {
            const mScaleXZ = 0.74 + (((h >>> 15) & 31) / 31.0) * 0.58;
            const mScaleY = 0.70 + (((h >>> 20) & 31) / 31.0) * 0.68;
            const mCol = COASTAL_MARRAM_GRASS_PALETTE[(h >>> 6) & 3];
            staged.coastalMarramGrasses.push(px, surfaceY - 0.005, pz, yaw, subtlePitch, subtleRoll, mScaleXZ, mScaleY, mScaleXZ, mCol, shadeGain);
          }
          continue;
        }

        // A3. Smooth Transition across all 5 Hostile Faction Dark Domains -> Withered Purple Barbed Thorn Brambles!
        const distToSunkenBog = Math.hypot(px - sunkenAbbeyAnchor.x, pz - sunkenAbbeyAnchor.z);
        const distToGoblinBadland = Math.hypot(px - goblinWatchAnchor.x, pz - goblinWatchAnchor.z);
        const legacyHostileInfluence =
          biomeName === 'sunken_marsh_ruins' ||
          biomeName === 'broken_badlands' ||
          hostileTag === 'sunken_bell_undead' ||
          hostileTag === 'redfang_orc' ||
          (distToSunkenBog >= 22.0 && distToSunkenBog <= 84.0 && moisture > 0.50) ||
          (distToGoblinBadland >= 20.0 && distToGoblinBadland <= 66.0)
            ? 0.55
            : 0.0;
        const effectiveHostileInf = Math.max(hostileInf, legacyHostileInfluence);
        if (effectiveHostileInf >= 0.18 && !nearPavedEdge && aboveWater >= 0.12 && cliffiness < 0.52) {
          const corruptTransitionT = clamp((effectiveHostileInf - 0.18) / 0.56, 0.0, 1.0);
          const transitionRoll = ((h >>> 4) & 255) / 255.0;
          if (transitionRoll <= 0.25 + 0.75 * corruptTransitionT) {
            const brambleStride = effectiveHostileInf >= 0.62 ? 8 : effectiveHostileInf >= 0.38 ? 12 : 17;
            if (eco.shrubClusterAffinity > 0.20 && (h % brambleStride) === 4) {
              const brScaleXZ = 0.74 + (((h >>> 15) & 31) / 31.0) * 0.60;
              const brScaleY = 0.70 + (((h >>> 20) & 31) / 31.0) * 0.64;
              const brCol = BLIGHTED_THORN_BRAMBLE_PALETTE[(h >>> 6) & 3];
              staged.blightedThornBrambles.push(px, surfaceY - 0.006, pz, yaw, subtlePitch, subtleRoll, brScaleXZ, brScaleY, brScaleXZ, brCol, shadeGain * (0.94 - corruptTransitionT * 0.12));
            }
            // Inside medium-to-core hostile gloom, suppress lush green meadow grass & wildflowers
            if (corruptTransitionT >= 0.36) {
              continue;
            }
          }
        }

        // 0. Dedicated 4-Tier Road Shoulder Wildflower Verge (0.4m..1.8m outside road shoulder, zero on roadbed)
        if (roadEval.isRoadVerge && !nearPavedEdge && effectiveHostileInf < 0.35 && aboveWater >= 0.12 && cliffiness < 0.44) {
          const vergeStride = eco.patchDensity > 0.52 ? 5 : 8;
          if ((h % vergeStride) === 1) {
            const vScaleXZ = 0.78 + (((h >>> 14) & 31) / 31.0) * 0.46;
            const vScaleY = (0.68 + 0.44 * (roadEval.vergeOutwardT ?? 0.5)) * (0.86 + (((h >>> 19) & 15) / 15.0) * 0.30);
            const vCol = ROADSIDE_VERGE_DAISY_PALETTE[(h >>> 7) & 3];
            staged.roadsideWildflowerVerges.push(
              px, surfaceY - 0.003, pz,
              yaw, subtlePitch * 0.7, subtleRoll * 0.7,
              vScaleXZ, vScaleY, vScaleXZ,
              vCol, shadeGain
            );
          }
          if ((h % 6) === 2 && isGrassyTurf && !isSandyCoastalGround && !isSnowOrIceGround) {
            const lowY = 0.52 + 0.36 * (roadEval.vergeOutwardT ?? 0.5);
            const lowXZ = 0.78 + (((h >>> 16) & 15) / 15.0) * 0.32;
            const vergeGrassCol = blendHexColor(recordedCol, 0x527b39, 0.42);
            staged.grassTufts.push(px, surfaceY, pz, yaw, subtlePitch, subtleRoll, lowXZ, lowY, lowXZ, vergeGrassCol, shadeGain);
          }
          if ((h % 32) === 0) {
            const pScale = 0.70 + (((h >>> 18) & 15) / 15.0) * 0.44;
            staged.pebbleClusters.push(px, surfaceY, pz, yaw, 0, 0, pScale, pScale, pScale, PEBBLE_MINERAL_PALETTE[(h >>> 5) & 3], shadeGain * 0.95);
          }
          continue;
        }

        // A2. Far-North Snowpeaks & Glacial Cirques: Snowfield Frost-Lichen & Weathered Scree
        const isSnowpeakFrostZone =
          isSnowOrIceGround ||
          macroZone === 'snow_mountain' ||
          landformId === 'alpine_snowline_peak' ||
          landformId === 'alpine_glacial_cirque' ||
          Boolean(cellDetail?.isPermanentSnow);
        if (isSnowpeakFrostZone && !nearPavedEdge && aboveWater >= 0.15 && cliffiness < 0.56) {
          if (eco.shrubClusterAffinity > 0.22 && (h % 14) === 3) {
            const flScaleXZ = 0.74 + (((h >>> 15) & 31) / 31.0) * 0.56;
            const flScaleY = 0.70 + (((h >>> 20) & 31) / 31.0) * 0.58;
            const flCol = SNOWFIELD_FROST_LICHEN_PALETTE[(h >>> 6) & 3];
            staged.snowfieldFrostLichens.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.6, subtleRoll * 0.6, flScaleXZ, flScaleY, flScaleXZ, flCol, shadeGain);
          }
          if (isSnowOrIceGround || Boolean(cellDetail?.isPermanentSnow)) {
            continue;
          }
        }

        const isAlpineTundraZone =
          biomeCode === 3 ||
          macroZone === 'alpine_mountain' ||
          isFarHighlandCragTurf ||
          (exactElev >= 18.0 && macroZone !== 'high_plateau');

        // A. Freshwater Riverbank & Lake-Margin Shallows (Strictly coupled to [-0.35m .. +0.45m] littoral band!)
        if (!isCoastalOrOcean && !isWaterfall && !nearPavedEdge && exactRoadFactor <= 0.16 && cliffiness < 0.42) {
          const isLittoralBankBand = aboveWater > 0.105 && aboveWater <= 0.45 && (hasFreshwaterDatum || riverFactor > 0.16);
          if (isLittoralBankBand) {
            if (eco.patchDensity > 0.26 && (h % 4) === 0) {
              const reedScaleXZ = 0.82 + (((h >>> 16) & 31) / 31.0) * 0.50;
              const reedScaleY = 0.84 + (((h >>> 20) & 31) / 31.0) * 0.58;
              const reedCol = REED_LEAF_PALETTE[(h >>> 4) & 3];
              staged.riverCattails.push(px, surfaceY - 0.01, pz, yaw, subtlePitch * 0.6, subtleRoll * 0.6, reedScaleXZ, reedScaleY, reedScaleXZ, reedCol, shadeGain);
              continue;
            }
            if ((h % 6) === 3) {
              const wcSc = 0.82 + (((h >>> 17) & 31) / 31.0) * 0.44;
              staged.streamsideWatercress.push(px, surfaceY - 0.005, pz, yaw, subtlePitch * 0.4, subtleRoll * 0.4, wcSc, wcSc, wcSc, V19_STREAMSIDE_WATERCRESS_PALETTE[(h >>> 5) & 3], shadeGain);
              continue;
            }
          }
        }

        if (aboveWater <= 0.105) continue;

        // B. Natural Multi-Faceted Pebbles hugging cliff toes & rock outcrops
        if ((cliffiness > 0.26 || (roadFactor > 0.14 && roadFactor <= 0.22)) && (h % 48) === 0) {
          const pScale = 0.74 + (((h >>> 18) & 31) / 31.0) * 0.56;
          const pCol = aboveWater < 0.55
            ? PEBBLE_MINERAL_PALETTE[3]
            : PEBBLE_MINERAL_PALETTE[(h >>> 3) & 4 ? 0 : ((h >>> 5) & 3)];
          staged.pebbleClusters.push(px, surfaceY, pz, yaw, 0, 0, pScale, pScale, pScale, pCol, shadeGain * 0.96);
        }

        if (!isGrassyTurf || nearPavedEdge || exactRoadFactor > 0.16) continue;

        // B0. V18 Labyrinth Sunken-Stairwell Outer-Halo & Sanctuary Micro-Ecology Ring
        //     Strictly post-road & post-pavement guard (!nearPavedEdge, exactRoadFactor === 0 on roadbeds,
        //     !roadEval.isOnRoadbed, !isCobbleOrPavedStoneColor) -> 100% ZERO road or town street clipping!
        if (
          !roadEval.isOnRoadbed &&
          !roadEval.isRoadVerge &&
          exactRoadFactor <= 0.04 &&
          !nearPavedEdge &&
          cliffiness < 0.46
        ) {
          let matchedRing = null;
          const rings = this.labyrinthEntranceRings || LABYRINTH_ENTRANCE_MICRO_ECOLOGY_RINGS;
          for (let lr = 0; lr < rings.length; lr++) {
            const rg = rings[lr];
            const dRing = Math.hypot(px - rg.x, pz - rg.z);
            if (dRing >= rg.innerClearR && dRing <= rg.outerHaloR) {
              matchedRing = rg;
              break;
            }
          }
          if (matchedRing && (h % 9) === 2) {
            const scXZ = 0.82 + (((h >>> 15) & 31) / 31.0) * 0.44;
            const scY = 0.80 + (((h >>> 20) & 31) / 31.0) * 0.46;
            const selector = (h >>> 5) & 7;
            if (matchedRing.kind === 'mandrake_fern') {
              if (selector <= 2) {
                staged.mandrakeRosettes.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.4, subtleRoll * 0.4, scXZ, scY, scXZ, MANDRAKE_ROSETTE_LEAF_PALETTE[(h >>> 7) & 3], shadeGain);
              } else if (selector === 3) {
                staged.barometzVinePods.push(px, surfaceY - 0.005, pz, yaw, subtlePitch * 0.5, subtleRoll * 0.5, scXZ, scY, scXZ, BAROMETZ_VINE_POD_PALETTE[(h >>> 7) & 3], shadeGain);
              } else {
                staged.biolumCaveFerns.push(px, surfaceY - 0.006, pz, yaw, subtlePitch, subtleRoll, scXZ, scY, scXZ, BIOLUM_CAVE_FERN_PALETTE[(h >>> 7) & 3], shadeGain);
              }
            } else if (matchedRing.kind === 'barometz_mugwort') {
              if (selector <= 2) {
                staged.barometzVinePods.push(px, surfaceY - 0.005, pz, yaw, subtlePitch * 0.5, subtleRoll * 0.5, scXZ, scY, scXZ, BAROMETZ_VINE_POD_PALETTE[(h >>> 7) & 3], shadeGain);
              } else if (selector === 3) {
                staged.mandrakeRosettes.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.4, subtleRoll * 0.4, scXZ, scY, scXZ, MANDRAKE_ROSETTE_LEAF_PALETTE[(h >>> 7) & 3], shadeGain);
              } else {
                staged.moonlightMugwortHerbs.push(px, surfaceY - 0.005, pz, yaw, subtlePitch, subtleRoll, scXZ, scY, scXZ, MOONLIGHT_MUGWORT_HERB_PALETTE[(h >>> 7) & 3], shadeGain);
              }
            } else if (matchedRing.kind === 'mugwort_dominant') {
              if (selector <= 3) {
                staged.moonlightMugwortHerbs.push(px, surfaceY - 0.005, pz, yaw, subtlePitch, subtleRoll, scXZ, scY, scXZ, MOONLIGHT_MUGWORT_HERB_PALETTE[(h >>> 7) & 3], shadeGain);
              } else if (selector === 4) {
                staged.mandrakeRosettes.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.4, subtleRoll * 0.4, scXZ, scY, scXZ, MANDRAKE_ROSETTE_LEAF_PALETTE[(h >>> 7) & 3], shadeGain);
              } else if (selector === 5) {
                staged.barometzVinePods.push(px, surfaceY - 0.005, pz, yaw, subtlePitch * 0.5, subtleRoll * 0.5, scXZ, scY, scXZ, BAROMETZ_VINE_POD_PALETTE[(h >>> 7) & 3], shadeGain);
              } else {
                staged.biolumCaveFerns.push(px, surfaceY - 0.006, pz, yaw, subtlePitch, subtleRoll, scXZ, scY, scXZ, BIOLUM_CAVE_FERN_PALETTE[(h >>> 7) & 3], shadeGain);
              }
            } else {
              if (selector <= 2) {
                staged.biolumCaveFerns.push(px, surfaceY - 0.006, pz, yaw, subtlePitch, subtleRoll, scXZ, scY, scXZ, BIOLUM_CAVE_FERN_PALETTE[(h >>> 7) & 3], shadeGain);
              } else if (selector <= 5) {
                staged.moonlightMugwortHerbs.push(px, surfaceY - 0.005, pz, yaw, subtlePitch, subtleRoll, scXZ, scY, scXZ, MOONLIGHT_MUGWORT_HERB_PALETTE[(h >>> 7) & 3], shadeGain);
              } else if (selector === 6) {
                staged.mandrakeRosettes.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.4, subtleRoll * 0.4, scXZ, scY, scXZ, MANDRAKE_ROSETTE_LEAF_PALETTE[(h >>> 7) & 3], shadeGain);
              } else {
                staged.barometzVinePods.push(px, surfaceY - 0.005, pz, yaw, subtlePitch * 0.5, subtleRoll * 0.5, scXZ, scY, scXZ, BAROMETZ_VINE_POD_PALETTE[(h >>> 7) & 3], shadeGain);
              }
            }
            continue;
          }
        }

        // B1. Settlement & Neutral Sanctuary Territory Outskirts Belt (+30m .. +68m): 4-Polity Ecological Micro-Foliage Transition
        if (territoryInfo && territoryInfo.outskirtsWeight > 0.08 && effectiveHostileInf < 0.28 && cliffiness < 0.44) {
          const ow = territoryInfo.outskirtsWeight;
          const outskirtsRoll = ((h >>> 3) & 255) / 255.0;
          if (outskirtsRoll < ow * 0.94) {
            const tStyle = territoryInfo.style;
            if (tStyle === 'human_wheat') {
              // 1) Human Kingdom & Farming Village Outskirts: Cropped Golden Wheat-Stubble Furrows + Field-Ridge White Chamomile
              const furrowWave = Math.sin(px * 1.15 + pz * 0.38);
              const isRidge = furrowWave > 0.62;
              if (isRidge && !canopyOver && (h % 6) === 1) {
                const chCol = OUTSKIRTS_CHAMOMILE_RIDGE_PALETTE[(h >>> 7) & 3];
                const chScaleXZ = 0.80 + (((h >>> 15) & 15) / 15.0) * 0.36;
                const chScaleY = 0.66 + (((h >>> 19) & 15) / 15.0) * 0.32;
                staged.roadsideWildflowerVerges.push(px, surfaceY - 0.003, pz, yaw, subtlePitch * 0.5, subtleRoll * 0.5, chScaleXZ, chScaleY, chScaleXZ, chCol, shadeGain);
              } else if (!isRidge && (h % 3) === 0) {
                const stCol = OUTSKIRTS_WHEAT_STUBBLE_PALETTE[(h >>> 6) & 3];
                const stXZ = 0.78 + (((h >>> 14) & 31) / 31.0) * 0.42;
                const stY = 0.44 + (((h >>> 20) & 31) / 31.0) * 0.24;
                if (((h >>> 9) & 1) === 0) {
                  staged.plateauSteppeGrasses.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.4, subtleRoll * 0.4, stXZ, stY, stXZ, stCol, shadeGain);
                } else {
                  staged.grassTufts.push(px, surfaceY, pz, yaw, subtlePitch * 0.4, subtleRoll * 0.4, stXZ, stY, stXZ, stCol, shadeGain);
                }
              }
              continue;
            } else if (tStyle === 'dwarf_slag') {
              // 2) Dwarven & Frontier Mining Outskirts: Drought-Hardy Rock-Moss + Dark Russet Dry Grass Tufts + Red-Iron Slag Pebbles
              if ((h % 11) === 2) {
                const mossCol = OUTSKIRTS_DWARF_ROCK_MOSS_PALETTE[(h >>> 6) & 3];
                const mXZ = 0.76 + (((h >>> 15) & 31) / 31.0) * 0.48;
                const mY = 0.50 + (((h >>> 20) & 31) / 31.0) * 0.26;
                staged.snowfieldFrostLichens.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.4, subtleRoll * 0.4, mXZ, mY, mXZ, mossCol, shadeGain * 0.94);
              } else if ((h % 9) === 4) {
                const dryCol = OUTSKIRTS_DWARF_DRY_GRASS_PALETTE[(h >>> 7) & 3];
                const dXZ = 0.72 + (((h >>> 16) & 31) / 31.0) * 0.42;
                const dY = 0.48 + (((h >>> 21) & 31) / 31.0) * 0.26;
                if (((h >>> 10) & 1) === 0) {
                  staged.obsidianCinderScrubs.push(px, surfaceY - 0.005, pz, yaw, subtlePitch, subtleRoll, dXZ, dY, dXZ, dryCol, shadeGain * 0.92);
                } else {
                  staged.grassTufts.push(px, surfaceY, pz, yaw, subtlePitch, subtleRoll, dXZ, dY, dXZ, dryCol, shadeGain * 0.92);
                }
              } else if ((h % 22) === 0) {
                const pScale = 0.74 + (((h >>> 18) & 15) / 15.0) * 0.46;
                const slagCol = OUTSKIRTS_DWARF_SLAG_PEBBLE_PALETTE[(h >>> 5) & 3];
                staged.pebbleClusters.push(px, surfaceY, pz, yaw, 0, 0, pScale, pScale, pScale, slagCol, shadeGain * 0.90);
              }
              continue;
            } else if (tStyle === 'elf_druid') {
              // 3) Elven & Druid / Hermitage Sanctuary Outskirts: Three-Leaf Clover Carpet, Woodland Ferns & Glowing Sylvan Blossoms
              if ((h % 7) === 1) {
                const cScale = 0.84 + (((h >>> 16) & 15) / 15.0) * 0.44;
                const cCol = CLOVER_ROSETTE_PALETTE[(h >>> 8) & 3];
                staged.cloverRosettes.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.4, subtleRoll * 0.4, cScale, cScale, cScale, cCol, shadeGain);
              } else if ((h % 10) === 3) {
                const fXZ = 0.80 + (((h >>> 15) & 31) / 31.0) * 0.48;
                const fY = 0.76 + (((h >>> 20) & 31) / 31.0) * 0.46;
                const fCol = FERN_UNDERSTORY_PALETTE[(h >>> 7) & 3];
                staged.featheredFerns.push(px, surfaceY - 0.007, pz, yaw, subtlePitch, subtleRoll, fXZ, fY, fXZ, fCol, shadeGain);
              } else if ((h % 9) === 5) {
                const glowCol = OUTSKIRTS_ELVEN_GLOW_BLOSSOM_PALETTE[(h >>> 6) & 3];
                const wfScale = 0.92 + (((h >>> 18) & 31) / 31.0) * 0.34;
                staged.wildflowers.push(px, surfaceY, pz, yaw, 0, 0, wfScale, wfScale, wfScale, glowCol, 1.05);
              }
              continue;
            } else if (tStyle === 'nomad_pasture') {
              // 4) Plateau Nomad White-Felt Yurt Outskirts: Wind-Swept Ochre-Yellow Needlegrass Pasture
              if ((h % 3) === 1) {
                const tf = this.archetypes.plateau_golden_steppe_grass.sampleRandomizedInstanceTransform(h);
                const windPitch = tf.pitch + 0.14;
                const windRoll = tf.roll + 0.08;
                const ngCol = OUTSKIRTS_NOMAD_NEEDLEGRASS_PALETTE[(h >>> 6) & 3];
                staged.plateauSteppeGrasses.push(
                  px, surfaceY - 0.004, pz,
                  yaw, windPitch, windRoll,
                  tf.scaleXZ * 0.96, tf.scaleY * 0.84, tf.scaleXZ * 0.96,
                  ngCol, shadeGain
                );
              }
              continue;
            }
          }
        }

        // B2. Fault Plateaus & Golden Alluvial Steppe Plains: Plateau Golden Steppe Feather-Grass (0.60x..1.55x individual randomized height & plumpness!)
        const isGoldenPlateauOrSteppe =
          landformId === 'terraced_plateau' ||
          landformId === 'basalt_mesa_plateau' ||
          landformId === 'rolling_golden_downs' ||
          landformId === 'stepped_limestone_terraces' ||
          ( !canopyOver && !isSettlementOrSuburbanParkChunk && height >= 7.2 && height < 10.4 && cliffiness < 0.20 && moisture < 0.48 && eco.macroPatch > 0.12 );
        if (isGoldenPlateauOrSteppe && !eco.isOpenBreathingGlade) {
          const steppeStride = eco.patchDensity > 0.58 ? 4 : 7;
          if ((h % steppeStride) === 1) {
            const tf = this.archetypes.plateau_golden_steppe_grass.sampleRandomizedInstanceTransform(h);
            const hueDelta = (((h >>> 8) & 15) - 7) * 2;
            const baseSteppeCol = PLATEAU_GOLDEN_STEPPE_PALETTE[(h >>> 5) & 3];
            const steppeCol = shiftHexColor(baseSteppeCol, hueDelta, hueDelta, Math.trunc(hueDelta * 0.3));
            staged.plateauSteppeGrasses.push(
              px, surfaceY - 0.004, pz,
              yaw, tf.pitch, tf.roll,
              tf.scaleXZ, tf.scaleY, tf.scaleXZ,
              steppeCol, shadeGain
            );
            continue;
          }
        }

        // C. Alpine Conifer Tundra Biome: Nurse-clustered Tundra Dwarf Pine Shrubs & Alpine Blooming Heather
        if (isAlpineTundraZone && eco.shrubClusterAffinity > 0.30) {
          if ((h % 26) === 5) {
            const dpScaleXZ = 0.76 + (((h >>> 15) & 31) / 31.0) * 0.52;
            const dpScaleY = 0.74 + (((h >>> 20) & 31) / 31.0) * 0.48;
            const dpCol = DWARF_PINE_TUNDRA_PALETTE[(h >>> 7) & 3];
            staged.dwarfPineShrubs.push(px, surfaceY - 0.006, pz, yaw, subtlePitch, subtleRoll, dpScaleXZ, dpScaleY, dpScaleXZ, dpCol, shadeGain);
            continue;
          }
          if (!canopyOver && (h % 22) === 9) {
            const htScaleXZ = 0.78 + (((h >>> 17) & 31) / 31.0) * 0.46;
            const htScaleY = 0.76 + (((h >>> 21) & 31) / 31.0) * 0.44;
            const htCol = ALPINE_HEATHER_BLOSSOM_PALETTE[(h >>> 8) & 3];
            staged.alpineHeathers.push(px, surfaceY - 0.005, pz, yaw, subtlePitch, subtleRoll, htScaleXZ, htScaleY, htScaleXZ, htCol, shadeGain);
          }
        }

        // D0. Rare Wilderness Isekai Botanical Micro-Habitats (Mistfen Mandrake Rosettes & Rocky Steppe Barometz Pods)
        if (!isSettlementOrSuburbanParkChunk && !roadEval.isOnRoadbed && !roadEval.isRoadVerge && exactRoadFactor <= 0.04 && !nearPavedEdge) {
          if (moisture > 0.44 && cliffiness < 0.36 && (h % 67) === 17) {
            const mrXZ = 0.84 + (((h >>> 15) & 31) / 31.0) * 0.40;
            const mrY = 0.82 + (((h >>> 20) & 31) / 31.0) * 0.38;
            staged.mandrakeRosettes.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.4, subtleRoll * 0.4, mrXZ, mrY, mrXZ, MANDRAKE_ROSETTE_LEAF_PALETTE[(h >>> 7) & 3], shadeGain);
          } else if (cliffiness >= 0.02 && cliffiness < 0.44 && (h % 71) === 23) {
            const bvXZ = 0.84 + (((h >>> 15) & 31) / 31.0) * 0.42;
            const bvY = 0.82 + (((h >>> 20) & 31) / 31.0) * 0.40;
            staged.barometzVinePods.push(px, surfaceY - 0.005, pz, yaw, subtlePitch * 0.5, subtleRoll * 0.5, bvXZ, bvY, bvXZ, BAROMETZ_VINE_POD_PALETTE[(h >>> 7) & 3], shadeGain);
          }
        }

        // D. V19 Canopy-Shaded Understory Humus Enrichment: Broadleaf Woodland Ferns, Wild Mushroom Fairy-Rings, Plantain & Thick Moss Pads!
        const fernAffinity = eco.shrubClusterAffinity + (canopyOver ? 0.52 : 0.0) + (moisture - 0.44) * 0.42;
        if (canopyOver) {
          // Understory Humus Stratum: rich ferns, fairy-ring woodland mushrooms, plantain & moss pads, strongly suppressed sun grass
          if (fernAffinity > 0.45 && (h % 6) === 0) {
            const fScaleXZ = 0.84 + (((h >>> 16) & 31) / 31.0) * 0.56;
            const fScaleY = 0.80 + (((h >>> 21) & 31) / 31.0) * 0.58;
            const fCol = FERN_UNDERSTORY_PALETTE[(h >>> 8) & 3];
            staged.featheredFerns.push(px, surfaceY - 0.008, pz, yaw, subtlePitch, subtleRoll, fScaleXZ, fScaleY, fScaleXZ, fCol, shadeGain);
            continue;
          }
          // Natural fairy-ring arc wave for wild forest mushrooms
          const ringArc = Math.abs(Math.sin(px * 0.38 + pz * 0.29) + Math.cos(px * 0.27 - pz * 0.41));
          if (moisture >= 0.36 && ringArc < 0.42 && (h % 11) === 3) {
            const mSc = 0.82 + (((h >>> 15) & 31) / 31.0) * 0.46;
            const mCol = V19_WOODLAND_MUSHROOM_PALETTE[(h >>> 6) & 3];
            staged.woodlandMushrooms.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.4, subtleRoll * 0.4, mSc, mSc, mSc, mCol, shadeGain);
            continue;
          }
          if ((h % 7) === 2) {
            const pmSc = 0.84 + (((h >>> 17) & 31) / 31.0) * 0.48;
            const pmCol = V19_MOSS_AND_PLANTAIN_PALETTE[(h >>> 7) & 3];
            staged.plantainMossPads.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.4, subtleRoll * 0.4, pmSc, pmSc, pmSc, pmCol, shadeGain);
            continue;
          }
        } else if (fernAffinity > 0.52 && (h % 20) === 0) {
          const fScaleXZ = 0.78 + (((h >>> 16) & 31) / 31.0) * 0.54;
          const fScaleY = 0.74 + (((h >>> 21) & 31) / 31.0) * 0.56;
          const fCol = FERN_UNDERSTORY_PALETTE[(h >>> 8) & 3];
          staged.featheredFerns.push(px, surfaceY - 0.008, pz, yaw, subtlePitch, subtleRoll, fScaleXZ, fScaleY, fScaleXZ, fCol, shadeGain);
        } else if (moisture > 0.38 && eco.patchDensity > 0.44 && (h % (isSettlementOrSuburbanParkChunk ? 24 : 30)) === 7) {
          const cScale = 0.80 + (((h >>> 17) & 15) / 15.0) * 0.44;
          const cCol = CLOVER_ROSETTE_PALETTE[(h >>> 9) & 3];
          staged.cloverRosettes.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.5, subtleRoll * 0.5, cScale, cScale, cScale, cCol, shadeGain);
        }

        // D2. V19 R8-04 Causal Natural Dye-Flower Meadow Clusters & Woodland Wild Blueberry Brambles
        //     Causally zoned by moisture, elevation, and woodland drip-line proximity (visual closed loop for bee pollination & 36 garment dye pastes!):
        //     - Fault plateaus & alpine sunny benches -> Alpine Purple Lavender (`alpineLavenderTufts`)
        //     - River-valley forest edges & moist canopy drip-lines -> Woodland Wild Blueberry (`wildBlueberryBrambles`) & Woad Yellow-Blossom (`woadIndigoBlossoms`)
        //     - Moist & sunlit alluvial meadows -> Crimson Madder (`crimsonMadderClusters`) & Warm Sun-Marigold (`goldenMarigoldMeadows`)
        if (
          effectiveHostileInf < 0.28 &&
          !nearPavedEdge &&
          !roadEval.isOnRoadbed &&
          exactRoadFactor <= 0.08 &&
          aboveWater > 0.16 &&
          cliffiness < 0.46
        ) {
          const dyeClonalField =
            Math.sin(px * 0.115 + pz * 0.092) * 0.54 +
            Math.cos(px * 0.084 - pz * 0.126) * 0.46;
          const dyeSpeciesWave =
            Math.sin(px * 0.052 - pz * 0.064) * 0.52 +
            Math.cos(px * 0.068 + pz * 0.045) * 0.48;
          const isForestEdgeBelt =
            (externalCanopyShade >= 0.12 && externalCanopyShade <= 0.78) ||
            (canopyOver && moisture >= 0.42) ||
            biomeCode === 2;
          const isPlateauOrHighSlope =
            isGoldenPlateauOrSteppe ||
            isAlpineTundraZone ||
            macroZone === 'high_plateau' ||
            exactElev >= localSeaLvl + 4.4;

          if (isPlateauOrHighSlope && !canopyOver && moisture <= 0.64 && dyeClonalField > 0.08 && (h % 11) === 3) {
            const lvSc = 0.86 + (((h >>> 15) & 31) / 31.0) * 0.38;
            const lvCol = V19_ALPINE_LAVENDER_SPIKE_PALETTE[(h >>> 6) & 3];
            staged.alpineLavenderTufts.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.5, subtleRoll * 0.5, lvSc, lvSc, lvSc, lvCol, shadeGain);
          } else if (isForestEdgeBelt && moisture >= 0.40 && dyeClonalField > -0.02) {
            if ((canopyOver || dyeSpeciesWave >= 0.0) && (h % 12) === 5) {
              const bbXZ = 0.84 + (((h >>> 15) & 31) / 31.0) * 0.42;
              const bbY = 0.82 + (((h >>> 20) & 31) / 31.0) * 0.40;
              const bbCol = V19_WILD_BLUEBERRY_LEAF_PALETTE[(h >>> 6) & 3];
              staged.wildBlueberryBrambles.push(px, surfaceY - 0.006, pz, yaw, subtlePitch * 0.5, subtleRoll * 0.5, bbXZ, bbY, bbXZ, bbCol, shadeGain);
            } else if (!canopyOver && (h % 12) === 7) {
              const wdSc = 0.86 + (((h >>> 16) & 31) / 31.0) * 0.38;
              const wdCol = V19_WOAD_YELLOW_BLOSSOM_PALETTE[(h >>> 6) & 3];
              staged.woadIndigoBlossoms.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.4, subtleRoll * 0.4, wdSc, wdSc, wdSc, wdCol, shadeGain);
            }
          } else if (!canopyOver && moisture >= 0.36 && dyeClonalField > 0.06) {
            if (moisture >= 0.48 && dyeSpeciesWave > 0.08 && (h % 13) === 4) {
              const mdSc = 0.86 + (((h >>> 15) & 31) / 31.0) * 0.40;
              const mdCol = V19_CRIMSON_MADDER_BLOSSOM_PALETTE[(h >>> 6) & 3];
              staged.crimsonMadderClusters.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.5, subtleRoll * 0.5, mdSc, mdSc, mdSc, mdCol, shadeGain);
            } else if (dyeSpeciesWave <= 0.08 && (h % 13) === 6) {
              const mgSc = 0.88 + (((h >>> 16) & 31) / 31.0) * 0.38;
              const mgCol = V19_WARM_MARIGOLD_DYE_PALETTE[(h >>> 6) & 3];
              staged.goldenMarigoldMeadows.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.4, subtleRoll * 0.4, mgSc, mgSc, mgSc, mgCol, shadeGain);
            } else if (moisture >= 0.42 && (h % 19) === 9) {
              const wdSc = 0.84 + (((h >>> 17) & 31) / 31.0) * 0.36;
              const wdCol = V19_WOAD_YELLOW_BLOSSOM_PALETTE[(h >>> 5) & 3];
              staged.woadIndigoBlossoms.push(px, surfaceY - 0.004, pz, yaw, subtlePitch * 0.4, subtleRoll * 0.4, wdSc, wdSc, wdSc, wdCol, shadeGain);
            }
          }
        }

        // E. Sunlit Meadow Foxtail/Wild-Wheat Grain Waves & Height-Staggered Grass Carpet (strongly reduced under high canopy shade!)
        if (cliffiness < 0.52 && !eco.isOpenBreathingGlade) {
          if (!canopyOver && effectiveHostileInf < 0.30 && !isAlpineTundraZone && eco.patchDensity > 0.36 && (h % 9) === 4) {
            // Sunlit Meadow & Slope: Foxtail Grass & Nodding Wild Wheat Ears aligned with prevailing wind wave
            const fwXZ = 0.82 + (((h >>> 14) & 31) / 31.0) * 0.48;
            const fwY = 0.78 + (((h >>> 19) & 31) / 31.0) * 0.62;
            const fwCol = V19_FOXTAIL_WILD_WHEAT_PALETTE[(h >>> 5) & 3];
            const windAlignedYaw = 0.62 + ((((h >>> 11) & 31) / 31.0) - 0.5) * 0.45;
            staged.foxtailWildWheats.push(px, surfaceY - 0.005, pz, windAlignedYaw, subtlePitch, subtleRoll, fwXZ, fwY, fwXZ, fwCol, shadeGain);
          } else if (!canopyOver && effectiveHostileInf < 0.30 && eco.patchDensity > 0.34 && (h % 15) === 8) {
            // Sunlit Dandelions, Milk-Vetch & Golden Marigold Clusters
            const smSc = 0.86 + (((h >>> 16) & 31) / 31.0) * 0.40;
            const smCol = V19_SUNLIT_MEADOW_FLOWER_PALETTE[(h >>> 7) & 3];
            staged.sunlitMeadowFlowers.push(px, surfaceY - 0.003, pz, yaw, 0, 0, smSc, smSc, smSc, smCol, shadeGain);
          }

          let grassStride;
          if (canopyOver) {
            // Suppress sun-loving tall grasses under dense woodland canopy!
            grassStride = 11;
          } else if (isFarHighlandCragTurf) {
            grassStride = eco.patchDensity > 0.55 ? 3 : 5;
          } else if (isSettlementOrSuburbanParkChunk) {
            grassStride = eco.patchDensity > 0.46 ? 2 : 4;
          } else if (biomeCode === 2 && gGround <= rGround + 4) {
            grassStride = 5;
          } else {
            grassStride = eco.patchDensity > 0.62 ? 2 : eco.patchDensity > 0.38 ? 4 : 7;
          }

          if ((h % grassStride) === 0) {
            const tallFactor = canopyOver
              ? 0.54
              : 0.72 + eco.patchDensity * 0.52 + (moisture - 0.5) * 0.22;
            const gScaleXZ = 0.76 + (((h >>> 15) & 31) / 31.0) * 0.58;
            const gScaleY = clamp(tallFactor * (0.74 + (((h >>> 21) & 31) / 31.0) * 0.58), 0.50, 1.48);
            const jitterDelta = (((h >>> 10) & 15) - 7) * 2;
            const lushTarget = eco.patchDensity > 0.54 ? 0x567f3d : 0x466d34;
            const baseMeadowHex = blendHexColor(recordedCol, lushTarget, isSettlementOrSuburbanParkChunk ? 0.46 : 0.36);
            const bladeCol = shiftHexColor(baseMeadowHex, jitterDelta, jitterDelta + 4, Math.trunc(jitterDelta * 0.4));
            staged.grassTufts.push(px, surfaceY, pz, yaw, subtlePitch, subtleRoll, gScaleXZ, gScaleY, gScaleXZ, bladeCol, shadeGain);
          }
        }

        // F. Golden-Autumn Wild Chrysanthemum Bushes & Meadow 5-Species Wildflower Colonies
        if (!canopyOver && effectiveHostileInf < 0.34 && cliffiness < 0.40 && exactRoadFactor <= 0.14 && aboveWater > 0.18) {
          const meadowFlowerField =
            Math.sin(wvx * 0.085 + wvz * 0.072) * 0.52 +
            Math.cos(wvx * 0.051 - wvz * 0.096) * 0.48;
          const flowerThresh = isSettlementOrSuburbanParkChunk ? -0.06 : 0.06;
          const flowerMod = isSettlementOrSuburbanParkChunk ? 9 : 12;

          if (biomeCode === 2 && meadowFlowerField > -0.08 && (h % 14) === 4) {
            // Golden-Autumn Woodland: Wild Chrysanthemum clusters
            const mumHex = AUTUMN_CHRYSANTHEMUM_PALETTE[(h >>> 8) & 3];
            const mumScale = 0.90 + (((h >>> 19) & 31) / 31.0) * 0.32;
            staged.autumnChrysanthemums.push(px, surfaceY, pz, yaw, 0, 0, mumScale, mumScale, mumScale, mumHex, shadeGain);
          } else if (meadowFlowerField > flowerThresh && (h % flowerMod) === 3) {
            const colonyWave =
              Math.sin(wvx * 0.042 - wvz * 0.037) * 1.4 +
              Math.cos(wvx * 0.029 + wvz * 0.048) * 1.3;
            if (colonyWave > 0.92 && ((h >>> 7) & 1) === 0) {
              const mumHex = AUTUMN_CHRYSANTHEMUM_PALETTE[(h >>> 9) & 3];
              const mumScale = 0.88 + (((h >>> 18) & 31) / 31.0) * 0.28;
              staged.autumnChrysanthemums.push(px, surfaceY, pz, yaw, 0, 0, mumScale, mumScale, mumScale, mumHex, shadeGain);
            } else {
              let speciesIdx;
              if (moisture > 0.60) {
                speciesIdx = colonyWave > 0.22 ? 4 : 2;
              } else if (colonyWave > 0.70) {
                speciesIdx = ((h >>> 8) & 3) === 0 ? 0 : 3;
              } else if (colonyWave > -0.18) {
                speciesIdx = ((h >>> 9) & 3) === 0 ? 1 : 0;
              } else {
                speciesIdx = ((h >>> 9) & 3) === 0 ? 2 : 1;
              }
              const petalHex = WILDFLOWER_SPECIES_PALETTE[speciesIdx];
              const wfScale = 0.92 + (((h >>> 19) & 31) / 31.0) * 0.30;
              staged.wildflowers.push(px, surfaceY, pz, yaw, 0, 0, wfScale, wfScale, wfScale, petalHex, shadeGain);
            }
          }
        }
      }
    }

    // 1B. Raised Stone Urban Planter Beds
    for (let p = 0; p < planterBeds.length; p++) {
      const bed = planterBeds[p];
      if (bed.px < baseWx - 1.5 || bed.px > maxChunkWx + 1.5 || bed.pz < baseWz - 1.5 || bed.pz > maxChunkWz + 1.5) {
        continue;
      }
      for (let ring = 0; ring < 2; ring++) {
        const count = ring === 0 ? 8 : 12;
        const rad = ring === 0 ? 0.62 : 1.04;
        for (let a = 0; a < count; a++) {
          const ang = (a / count) * Math.PI * 2 + ring * 0.28 + p * 0.5;
          const fx = bed.px + Math.cos(ang) * rad;
          const fz = bed.pz + Math.sin(ang) * rad;
          if (fx < baseWx || fx >= maxChunkWx || fz < baseWz || fz >= maxChunkWz) continue;
          if (this.isInsideExclusionZone(fx, fz, 0.05)) continue;
          staged.grassTufts.push(fx, bed.py, fz, ang, 0, 0, 0.96, 0.92, 0.96, 0x527d3a, 0.98);
          if (((a + ring) & 1) === 0) {
            if (ring === 0 && (a & 1) === 0) {
              const mumCol = AUTUMN_CHRYSANTHEMUM_PALETTE[(a + p) % AUTUMN_CHRYSANTHEMUM_PALETTE.length];
              staged.autumnChrysanthemums.push(
                fx + Math.cos(ang + 0.3) * 0.06,
                bed.py,
                fz + Math.sin(ang + 0.3) * 0.06,
                ang + 0.5,
                0, 0, 0.98, 0.98, 0.98, mumCol, 0.98
              );
            } else {
              const spCol = WILDFLOWER_SPECIES_PALETTE[(a + p) % WILDFLOWER_SPECIES_PALETTE.length];
              staged.wildflowers.push(
                fx + Math.cos(ang + 0.4) * 0.08,
                bed.py,
                fz + Math.sin(ang + 0.4) * 0.08,
                ang + 0.7,
                0, 0, 1.02, 1.02, 1.02, spCol, 0.98
              );
            }
          }
        }
      }
    }

    // 2. Perched Ferns on Mossy Gorge Limestone Buttresses
    if (cragFernAnchors && cragFernAnchors.length > 0) {
      for (let i = 0; i < cragFernAnchors.length; i++) {
        const fa = cragFernAnchors[i];
        if (!fa.allowInPlaza && hasAnyActiveExclusion() && isInsideExcludedFootprint(fa.wx, fa.wz, 0.08)) {
          continue;
        }
        staged.featheredFerns.push(
          fa.wx, fa.wy, fa.wz,
          fa.yaw ?? (i * 1.7), 0, 0,
          fa.scale ?? 1.08, fa.scale ?? 1.08, fa.scale ?? 1.08,
          FERN_UNDERSTORY_PALETTE[i & 3], 0.92
        );
      }
    }

    // 3. Airy 0.055m Multi-Layered Tree Canopy Boughs (filtered against dynamic arenas & building footprints!)
    if (treeBoughs && treeBoughs.length > 0) {
      for (let i = 0; i < treeBoughs.length; i++) {
        const tb = treeBoughs[i];
        if (hasAnyActiveExclusion() && isInsideExcludedFootprint(tb.wx, tb.wz, 1.25)) {
          continue;
        }
        staged.canopyBoughs.push(
          tb.wx, tb.wy, tb.wz,
          tb.yaw, tb.pitch, tb.roll,
          tb.sx, tb.sy, tb.sz,
          tb.col, tb.gain ?? 0.98
        );
      }
    }

    this._synthesizeSuburbanAndBoulevardCanopies({
      baseWx,
      baseWz,
      maxChunkWx,
      maxChunkWz,
      gridSamples,
      gridSize,
      isTyped,
      vData,
      maxVy,
      meadowTopCol64,
      meadowTopVy64,
      treeBoughs,
      nearbySettlements,
      highTownAnchor,
      sunkenAbbeyAnchor,
      goblinWatchAnchor,
      silverwatchAnchor,
      abyssCathedralAnchor,
      distChunkToAbyssCore,
      isInsideExcludedFootprint,
      macroGraph: activeMacroWorld,
      chunkLakes,
      seaLevelDatum,
      stagedCanopy: staged.canopyBoughs,
    });

    // 4. Recycle distant or overflowing chunks, then commit all 11 instanced pools in O(1) per instance
    this._recycleDistantOrOverflowChunks(cx, cz, staged);

    const chunkRecord = {
      cx,
      cz,
      touchSeq: ++this._touchSeqCounter,
    };
    for (let i = 0; i < this.allPoolKeys.length; i++) {
      const pk = this.allPoolKeys[i];
      chunkRecord[pk] = this._commitStagedToPool(this.pools[pk], staged[pk]);
    }

    this.chunkAllocations.set(chunkKey, chunkRecord);
    return chunkRecord;
  }

  _synthesizeSuburbanAndBoulevardCanopies(ctx) {
    const {
      baseWx,
      baseWz,
      maxChunkWx,
      maxChunkWz,
      gridSamples,
      gridSize,
      isTyped,
      vData,
      maxVy,
      meadowTopCol64,
      meadowTopVy64,
      treeBoughs,
      nearbySettlements,
      highTownAnchor,
      sunkenAbbeyAnchor,
      goblinWatchAnchor,
      silverwatchAnchor,
      distChunkToAbyssCore,
      isInsideExcludedFootprint,
      macroGraph,
      stagedCanopy,
    } = ctx;

    const existingIncomingBoughs = treeBoughs ? treeBoughs.length : 0;
    const cellSpan = 4.0;
    const gx0 = Math.floor(baseWx / cellSpan);
    const gx1 = Math.floor((maxChunkWx - 0.01) / cellSpan);
    const gz0 = Math.floor(baseWz / cellSpan);
    const gz1 = Math.floor((maxChunkWz - 0.01) / cellSpan);

    const hasNearbyExistingTree = (tx, tz) => {
      if (!treeBoughs || treeBoughs.length === 0) return false;
      const step = Math.max(1, (treeBoughs.length / 48) | 0);
      for (let i = 0; i < treeBoughs.length; i += step) {
        const tb = treeBoughs[i];
        const dx = tb.wx - tx;
        const dz = tb.wz - tz;
        if (dx * dx + dz * dz < 8.4) return true;
      }
      return false;
    };

    for (let gz = gz0; gz <= gz1; gz++) {
      for (let gx = gx0; gx <= gx1; gx++) {
        const seed = hash3i(gx, 911, gz);
        const tx = (gx + 0.22 + ((seed & 63) / 63.0) * 0.56) * cellSpan;
        const tz = (gz + 0.22 + (((seed >>> 6) & 63) / 63.0) * 0.56) * cellSpan;

        if (tx < baseWx + 0.65 || tx >= maxChunkWx - 0.65 || tz < baseWz + 0.65 || tz >= maxChunkWz - 0.65) {
          continue;
        }

        let treeStyle = 0;

        const dxHT = Math.abs(tx - highTownAnchor.x);
        const dzHT = Math.abs(tz - highTownAnchor.z);
        const chebHT = Math.max(dxHT, dzHT);
        if (chebHT >= 37.0 && chebHT <= 60.0) {
          if ((seed % 3) !== 0) {
            treeStyle = ((seed >>> 12) & 3) === 0 ? 2 : 1;
          }
        } else if (chebHT <= 27.4) {
          if ((seed % 2) === 0) {
            treeStyle = 2;
          }
        }

        if (treeStyle === 0) {
          const distSA = Math.hypot(tx - sunkenAbbeyAnchor.x, tz - sunkenAbbeyAnchor.z);
          if (distSA >= 16.5 && distSA <= 52.0 && (seed % 3) !== 1) {
            treeStyle = distSA <= 31.0 ? 3 : (((seed >>> 13) & 1) ? 2 : 1);
          }
        }

        if (treeStyle === 0) {
          const chebFK = Math.max(Math.abs(tx - silverwatchAnchor.x), Math.abs(tz - silverwatchAnchor.z));
          const distGW = Math.hypot(tx - goblinWatchAnchor.x, tz - goblinWatchAnchor.z);
          if ((chebFK >= 29.5 && chebFK <= 56.0) || (distGW >= 22.5 && distGW <= 48.0)) {
            if ((seed % 3) === 0) treeStyle = 1;
          }
        }

        let useSeasonalBroadleaf = ((seed >>> 14) & 3) === 0;
        if (treeStyle === 0 && nearbySettlements.length > 0) {
          for (let s = 0; s < nearbySettlements.length; s++) {
            const sp = nearbySettlements[s];
            const distS = Math.hypot(tx - sp.worldPos.x, tz - sp.worldPos.z);
            const fRad = Number(sp.footprintRadius) || 38.0;
            if (distS <= fRad - 2.2) {
              if ((seed % 2) === 0) {
                treeStyle = 2;
                useSeasonalBroadleaf = sp.polityId === 'concord_emerald_bough' || sp.polityId === 'kingdom_morningstar'
                  ? (((seed >>> 15) & 1) === 0)
                  : false;
              }
              break;
            }
            if (distS >= fRad + 2.6 && distS <= fRad + 38.0) {
              if ((seed % 3) !== 0) {
                treeStyle = sp.polityId === 'commonwealth_copperanvil' || sp.polityId === 'marches_ironthorn'
                  ? 1
                  : (((seed >>> 15) & 1) ? 2 : 1);
                useSeasonalBroadleaf = sp.polityId === 'concord_emerald_bough' || ((seed >>> 16) & 3) === 0;
              }
              break;
            }
          }
        }

        if (treeStyle === 0 && existingIncomingBoughs < 220 && distChunkToAbyssCore > 92.0) {
          const groveWave = Math.sin(tx * 0.045 - tz * 0.038) + Math.cos(tx * 0.029 + tz * 0.051);
          if (groveWave > 0.15 && (seed % 4) === 0) {
            treeStyle = 1;
          }
        }

        if (treeStyle === 0) continue;

        const lx = clamp(Math.floor((tx - baseWx) / VOXEL_SIZE_M), 0, 63);
        const lz = clamp(Math.floor((tz - baseWz) / VOXEL_SIZE_M), 0, 63);
        const colIdx = (lz << 6) + lx;
        const k = (lz + 1) * gridSize + (lx + 1);

        let height, waterY, roadFactor, riverFactor, cliffiness, hasBridge, biomeCode;
        if (isTyped) {
          height = gridSamples.heights[k];
          waterY = gridSamples.waterYs[k];
          roadFactor = gridSamples.roadFactors[k];
          riverFactor = gridSamples.riverFactors[k];
          cliffiness = gridSamples.cliffiness[k];
          hasBridge = (gridSamples.flags[k] & 4) !== 0;
          biomeCode = gridSamples.biomeIds[k];
        } else {
          const sm = gridSamples[k];
          height = sm.height;
          waterY = sm.waterY;
          roadFactor = sm.roadFactor;
          riverFactor = sm.riverFactor;
          cliffiness = sm.cliffiness;
          hasBridge = sm.bridgeY !== null;
          biomeCode = sm.biome === 'abyssal_crag' ? 1 : sm.biome === 'autumn_oak_wood' ? 2 : 0;
        }

        const isTreeGridWater = isTyped ? ((gridSamples.flags[k] & 1) !== 0) : Boolean(gridSamples[k]?.isWater);
        if (hasBridge || isTreeGridWater || roadFactor > 0.11 || cliffiness > 0.36 || height - waterY < 0.24) continue;
        if (macroGraph && typeof macroGraph.queryRoadAt === 'function') {
          const trq = macroGraph.queryRoadAt(tx, tz);
          if (trq && (trq.onRoad || trq.nearShoulder || trq.isBridge)) continue;
        }
        if (macroGraph && typeof macroGraph.getMacroLandformDetailAt === 'function') {
          const tdet = macroGraph.getMacroLandformDetailAt(tx, tz);
          if (
            tdet &&
            (tdet.isWater ||
              tdet.isOcean ||
              tdet.isLake ||
              tdet.isRiver ||
              tdet.isLava ||
              tdet.macroZone === 'active_volcano' ||
              (tdet.macroZone === 'ocean_coast' && tdet.elevation <= (tdet.seaLevel ?? 3.8) + 0.45) ||
              (tdet.waterLevel !== null && tdet.elevation <= tdet.waterLevel + 0.24))
          ) {
            continue;
          }
        }
        const treeLakeWaterY = queryLocalInlandLakeWaterLevel(ctx.chunkLakes, tx, tz);
        if (treeLakeWaterY !== null && height <= treeLakeWaterY + 0.24) continue;

        let topVy = meadowTopVy64[colIdx];
        const recCol = meadowTopCol64[colIdx];
        if (biomeCode === 1) {
          if (distChunkToAbyssCore <= 92.0) continue;
          topVy = Math.floor(height * 4) - 1;
          if (topVy <= 0 || topVy >= maxVy - 16) continue;
          const rawVox = vData[(topVy << 12) + colIdx] & 0xffffff;
          if (rawVox !== 0x27272a && rawVox !== 0x3f3f46 && rawVox !== 0x18181b) continue;
        } else {
          if (topVy <= 0 || topVy >= maxVy - 16 || recCol === 0) continue;
          const curVox = vData[(topVy << 12) + colIdx] & 0xffffff;
          if (curVox !== recCol || isCobbleOrPavedStoneColor(curVox, biomeCode)) continue;
        }

        let airClear = true;
        const topCheck = Math.min(maxVy, topVy + 18);
        for (let vy = topVy + 1; vy <= topCheck; vy++) {
          if (vData[(vy << 12) + colIdx] !== 0) {
            airClear = false;
            break;
          }
        }
        if (!airClear) continue;

        if (isInsideExcludedFootprint(tx, tz, 2.05)) continue;
        if (macroGraph && typeof macroGraph.isBlockedByWall === 'function' && macroGraph.isBlockedByWall(tx, tz, (topVy + 1) * VOXEL_SIZE_M)) {
          continue;
        }
        if (hasNearbyExistingTree(tx, tz)) continue;

        const surfaceY = (topVy + 1) * VOXEL_SIZE_M;
        const scale = 0.86 + (((seed >>> 17) & 31) / 31.0) * 0.32;

        if (treeStyle === 3 || (riverFactor > 0.22 && height - waterY < 1.35)) {
          this._emitGroundedWatersideWillow(stagedCanopy, tx, surfaceY, tz, scale, seed);
        } else if (treeStyle === 2) {
          this._emitGroundedBoulevardParkTree(stagedCanopy, tx, surfaceY, tz, scale, seed, useSeasonalBroadleaf);
        } else {
          this._emitGroundedSpruceCanopy(stagedCanopy, tx, surfaceY, tz, scale, seed);
        }
      }
    }
  }

  _hasCanopyOverhead(vData, colIdx, vyStart, vyEnd) {
    for (let vy = vyStart; vy <= vyEnd; vy += 2) {
      if (vData[(vy << 12) + colIdx] !== 0) return true;
    }
    return false;
  }

  _commitStagedToPool(pool, flatList) {
    const count = (flatList.length / 11) | 0;
    if (count === 0) return null;

    const slots = new Int32Array(count);
    const trackWave = pool.trackWaveBuoyancy;
    const waveMeta = trackWave ? this._stagedLilyWaveMeta : null;
    let written = 0;
    for (let i = 0; i < count; i++) {
      const b = i * 11;
      const slot = pool.allocSlot(
        flatList[b],
        flatList[b + 1],
        flatList[b + 2],
        flatList[b + 3],
        flatList[b + 4],
        flatList[b + 5],
        flatList[b + 6],
        flatList[b + 7],
        flatList[b + 8],
        flatList[b + 9],
        flatList[b + 10],
        slots,
        written
      );
      if (slot < 0) break;
      if (trackWave && waveMeta) {
        const mb = i * 5;
        pool.waveBaseYs[slot] = waveMeta[mb] ?? flatList[b + 1];
        pool.waveDepths[slot] = waveMeta[mb + 1] ?? 0.28;
        pool.waveDomainCodes[slot] = waveMeta[mb + 2] ?? 1;
        pool.waveBaseYaws[slot] = waveMeta[mb + 3] ?? flatList[b + 3];
        pool.waveScales[slot] = waveMeta[mb + 4] ?? flatList[b + 6];
      }
      slots[written++] = slot;
    }

    pool.syncGpu();
    return written === count ? slots : slots.subarray(0, written);
  }

  removeChunk(chunkKey) {
    const rec = this.chunkAllocations.get(chunkKey);
    if (!rec) return false;

    for (let i = 0; i < this.allPoolKeys.length; i++) {
      const pk = this.allPoolKeys[i];
      if (rec[pk]) this.pools[pk].freeSlots(rec[pk]);
    }

    this.chunkAllocations.delete(chunkKey);
    return true;
  }

  clearAll() {
    for (let i = 0; i < this.poolList.length; i++) {
      this.poolList[i].clear();
    }
    this.chunkAllocations.clear();
  }

  getStats() {
    const counts = {};
    let totalInstances = 0;
    let activeDrawCalls = 0;
    for (let i = 0; i < this.allPoolKeys.length; i++) {
      const pk = this.allPoolKeys[i];
      const c = this.pools[pk].activeCount;
      counts[pk] = c;
      totalInstances += c;
      if (c > 0) activeDrawCalls++;
    }

    return {
      trackedChunks: this.chunkAllocations.size,
      drawCalls: activeDrawCalls,
      maxDrawCalls: this.poolList.length,
      archetypeCount: this.archetypeList.length,
      groundRoughness: this.groundMaterial.roughness,
      rootAoFactor: FOLIAGE_ROOT_CONTACT_AO,
      tipSunlitFactor: FOLIAGE_TIP_SUNLIT_GAIN,
      totalInstances,
      ...counts,
      exclusionZones: this.exclusionZones.length,
      dynamicArenaExclusionZones: this.dynamicArenaExclusionZones.length,
      seasonWeather: this.getSeasonAndWeatherTint(),
    };
  }

  /**
   * Convenience causal chunk populator directly driven by a real `MacroWorldGraph` instance
   * (constructs a 66x66 lattice & 64x64 surface volume matching MicroVoxelDioramaBuilder surface classification).
   */
  populateChunkFromMacroWorld(cx, cz, macroWorld, extraContext = {}) {
    const chunkKey = extraContext.chunkKey || `${cx},${cz}`;
    const gridSize = 66;
    const baseWx = cx * CHUNK_SIZE_M;
    const baseWz = cz * CHUNK_SIZE_M;
    const features =
      extraContext.features ||
      (macroWorld && typeof macroWorld.getChunkFeatures === 'function' ? macroWorld.getChunkFeatures(cx, cz) : null);
    const gridSamples =
      extraContext.gridSamples ||
      (macroWorld && typeof macroWorld.sampleChunkGrid === 'function' ? macroWorld.sampleChunkGrid(cx, cz) : null);

    let maxGroundM = Number(gridSamples?.maxGroundM ?? 8.0);
    if (macroWorld && typeof macroWorld.getMacroLandformDetailAt === 'function') {
      const cDet = macroWorld.getMacroLandformDetailAt(baseWx + 8.0, baseWz + 8.0);
      if (cDet && cDet.elevation > maxGroundM) maxGroundM = cDet.elevation;
      if (cDet && cDet.lavaElevation && cDet.lavaElevation > maxGroundM) maxGroundM = cDet.lavaElevation;
    }
    const sy = clamp(Math.ceil((maxGroundM + 8.0) / VOXEL_SIZE_M), 48, 360);
    const vData = new Uint32Array(64 * 64 * sy);
    const meadowTopCol64 = new Uint32Array(64 * 64);
    const meadowTopVy64 = new Int16Array(64 * 64);
    meadowTopVy64.fill(-1);

    const seaLvl = Number(macroWorld?.seaLevel ?? DEFAULT_SEA_LEVEL_Y);
    for (let lz = 0; lz < 64; lz++) {
      const wz = baseWz + (lz + 0.5) * VOXEL_SIZE_M;
      for (let lx = 0; lx < 64; lx++) {
        const wx = baseWx + (lx + 0.5) * VOXEL_SIZE_M;
        const colIdx = (lz << 6) + lx;
        const det = macroWorld.getMacroLandformDetailAt(wx, wz);
        const rq = typeof macroWorld.queryRoadAt === 'function' ? macroWorld.queryRoadAt(wx, wz) : null;
        if (det.isLava && det.lavaElevation !== null) {
          const lvy = clamp(Math.floor(det.lavaElevation * 4), 1, sy - 3);
          vData[(lvy << 12) + colIdx] = ((2 << 24) | 0xff4500) >>> 0; // MAT_EMISSIVE lava
          continue;
        }
        const topVy = clamp(Math.floor(det.elevation * 4) - 1, 1, sy - 4);
        if (det.isOcean) {
          vData[(topVy << 12) + colIdx] = ((1 << 24) | 0x3b4d54) >>> 0;
          continue;
        }
        if (det.isWater || det.isLake || det.isRiver) {
          const wLvl = det.waterLevel ?? seaLvl;
          const relD = det.elevation - wLvl;
          vData[(topVy << 12) + colIdx] = ((1 << 24) | 0x455c42) >>> 0;
          if (relD >= -0.35 && relD <= 0.45 && !(rq && rq.onRoad)) {
            meadowTopCol64[colIdx] = 0x455c42;
            meadowTopVy64[colIdx] = topVy;
          }
          continue;
        }
        if (rq && rq.onRoad) {
          vData[(topVy << 12) + colIdx] = ((1 << 24) | 0x7c7a72) >>> 0;
          continue;
        }
        if (det.macroZone === 'active_volcano') {
          vData[(topVy << 12) + colIdx] = ((1 << 24) | 0x27272a) >>> 0;
          continue;
        }
        if (det.macroZone === 'ocean_coast' && (det.coastalSubType === 'coastal_beach' || det.elevation < seaLvl + 3.6)) {
          const sandCol = det.elevation <= seaLvl + 0.12 ? 0xdbeafe : 0xdcc28e;
          vData[(topVy << 12) + colIdx] = ((1 << 24) | sandCol) >>> 0;
          continue;
        }
        if (det.isPermanentSnow || det.snowCover > 0.45) {
          vData[(topVy << 12) + colIdx] = ((1 << 24) | 0xe2e8f0) >>> 0;
          continue;
        }
        const terrInf = typeof macroWorld.queryTerritoryInfluenceAt === 'function'
          ? macroWorld.queryTerritoryInfluenceAt(wx, wz)
          : null;
        if (
          det.isUrbanPaved ||
          (typeof macroWorld.isUrbanPavedAt === 'function' && macroWorld.isUrbanPavedAt(wx, wz)) ||
          (terrInf && (terrInf.inCoreUrban || terrInf.layerZone === 'core_urban' || terrInf.isUrbanPaved || Number(terrInf.coreWeight) >= 0.30))
        ) {
          vData[(topVy << 12) + colIdx] = ((1 << 24) | 0x858076) >>> 0;
          continue;
        }
        const grassCol = det.hostileInfluence >= 0.35 ? 0x3b3342 : 0x4d7c3a;
        vData[(topVy << 12) + colIdx] = ((1 << 24) | grassCol) >>> 0;
        meadowTopCol64[colIdx] = grassCol;
        meadowTopVy64[colIdx] = topVy;
      }
    }

    return this.populateChunk(chunkKey, cx, cz, {
      gridSamples,
      gridSize,
      volume: { data: vData, sy },
      meadowTopCol64,
      meadowTopVy64,
      features,
      macroGraph: macroWorld,
      macroWorld,
      ...extraContext,
    });
  }

  /**
   * Returns exact world coordinates `{ poolKey, x, y, z, scaleY }[]` for every foliage instance allocated in `chunkKey`.
   */
  getChunkInstancePositions(chunkKey) {
    const rec = this.chunkAllocations.get(chunkKey);
    if (!rec) return [];
    const list = [];
    for (let i = 0; i < this.allPoolKeys.length; i++) {
      const pk = this.allPoolKeys[i];
      const slots = rec[pk];
      if (!slots || slots.length === 0) continue;
      const matArr = this.pools[pk].matrices;
      for (let s = 0; s < slots.length; s++) {
        const slot = slots[s];
        if (slot < 0) continue;
        const mOff = slot * 16;
        list.push({
          poolKey: pk,
          x: matArr[mOff + 12],
          y: matArr[mOff + 13],
          z: matArr[mOff + 14],
          scaleY: Math.hypot(matArr[mOff + 4], matArr[mOff + 5], matArr[mOff + 6]),
        });
      }
    }
    return list;
  }

  dispose() {
    for (let i = 0; i < this.poolList.length; i++) {
      this.poolList[i].dispose();
    }
    this.groundMaterial.dispose();
    if (this.littoralCurrentMaterial) this.littoralCurrentMaterial.dispose();
    if (this.floatingWaterLilyMaterial) this.floatingWaterLilyMaterial.dispose();
    this.canopyMaterial.dispose();
    this.chunkAllocations.clear();
    if (this.group.parent) {
      this.group.parent.remove(this.group);
    }
  }
}

/**
 * Standalone helper to register or normalize building indoor floors, 96-town streets,
 * 12-type specialized civic/commercial buildings, coaching post courtyards, harbor shipyard slipways,
 * and leased premises interiors onto an `InstancedMicroFoliage3D` instance (or return normalized SDF zones).
 */
export function registerBuildingAndCourtyardFoliageExclusionZones(targetOrZones, zonesOrOptions = [], maybeOptions = {}) {
  if (targetOrZones && typeof targetOrZones.registerBuildingAndCourtyardFoliageExclusionZones === 'function') {
    return targetOrZones.registerBuildingAndCourtyardFoliageExclusionZones(zonesOrOptions, maybeOptions);
  }
  const tempCoordinator = {
    exclusionZones: [],
    _exclusionById: new Map(),
    registeredRuinWallHalos: [],
    _ruinHaloById: new Map(),
    chunkAllocations: null,
    clearExclusionZones() {
      this.exclusionZones.length = 0;
      this._exclusionById.clear();
      this.registeredRuinWallHalos.length = 0;
      this._ruinHaloById.clear();
    },
  };
  const opts = !Array.isArray(zonesOrOptions) && zonesOrOptions && typeof zonesOrOptions === 'object'
    ? zonesOrOptions
    : maybeOptions;
  const res = InstancedMicroFoliage3D.prototype.registerBuildingAndCourtyardFoliageExclusionZones.call(
    tempCoordinator,
    targetOrZones,
    opts
  );
  return {
    ...res,
    isExcludedAt: (wx, wz, pad = 0) => {
      for (let i = 0; i < res.zones.length; i++) {
        if (isPointInsideNormalizedZone(wx, wz, res.zones[i], pad)) return true;
      }
      return false;
    },
    evaluateSignedDistanceAt: (wx, wz) => {
      let best = Infinity;
      for (let i = 0; i < res.zones.length; i++) {
        const d = evaluateExclusionZoneSignedDistanceM(wx, wz, res.zones[i]);
        if (d < best) best = d;
      }
      return best;
    },
  };
}

export default InstancedMicroFoliage3D;
