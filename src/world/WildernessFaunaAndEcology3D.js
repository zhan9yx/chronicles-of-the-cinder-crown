/**
 * src/world/WildernessFaunaAndEcology3D.js
 * Continent-Wide 3D Wilderness Wildlife, Huntable Culinary Game, Underwater 3D Fish Schools,
 * JRPG Elemental Slimes / Mimics / Megafauna & Dynamic Ecological Behavior Simulator
 * for Chronicles of the Cinder Crown (《烬冠之门》).
 *
 * Core Responsibilities:
 *   1. FAUNA_LOOT_AND_INGREDIENT_TABLE: Seamless culinary ingredient, pelt, mithril ore, and trophy
 *      drop tables + Druid/Ranger [Speak with Animals] peaceful hidden-cache clue tables +
 *      Adventurer's Guild hunting/foraging commission bindings across all 12 Natural Biomes.
 *   2. FISHING_SPOT_ECOLOGY_ANCHORS & Underwater 3D Fish Schools: Visible 0.25m-submerged 3D
 *      micro-voxel fish schools (Rainbow Trout, Golden Koi, Silver Salmon & Monarch Koi) swimming
 *      along smooth Figure-8 (Lemniscate) trajectories around continent fishing waters.
 *   3. WildernessFaunaManager3D: Seed-deterministic placement, spatial streaming, and 60fps
 *      ecological AI state machine managing 65..90 living creatures across all 12 biomes while
 *      automatically keeping the central stone-bridge opening battlefield clear.
 *
 * Coordinate Contract:
 *   Right-handed Three.js space (+Y UP, +X East, +Z South).
 *   ZERO Unicode Emojis anywhere in file.
 */

import * as THREE from 'three';
import {
  MacroWorldGraph,
  SeededRNG,
  WATER_LEVEL_Y,
  SEA_LEVEL_Y,
  WORLD_HALF_M,
  MACRO_GEOMORPHOLOGY_ZONES,
  ROAD_TIERS,
  HOSTILE_FACTIONS,
} from './MacroWorldGraph.js';
import {
  NATURAL_BIOMES,
  NATURAL_BIOME_MAP,
  GEOLOGICAL_WONDER_PLACEMENTS,
  classifyNaturalBiome,
} from './expansions/NaturalBiomesAndWonders.js';
import {
  MicroVoxelVolume,
  buildVoxelMeshGroup,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
  sampleMultiLayerWaterSurfaceAt,
} from '../engine/VoxelMesherAndShaders.js';
import {
  CreatureSculptFactory,
  CREATURE_SCULPT_CATALOG,
  WILDERNESS_FAUNA_AND_JRPG_IDS,
  SPECIES_GENETIC_MORPH_CATALOG,
  resolveCreatureGeneticPhenotype,
  buildProceduralMonsterFromArchetype,
  getCreatureSpatialProfile,
  normalizeScaleClass,
  ISEKAI_AND_DUNGEON_MONSTER_CATALOG,
  ISEKAI_AND_DUNGEON_MONSTER_BY_ID,
  buildIsekaiMonsterSculpt3D,
  FIVE_TIER_SIZE_CLASSES,
  FIVE_TIER_NATURAL_FAUNA_IDS,
  FIVE_TIER_NATURAL_FAUNA_ID_SET,
  resolveFiveTierSizeClassForSpecies,
} from './expansions/CreatureAndMonsterSculpts.js';
import {
  SMALL_ECOLOGY_ENTITIES_28,
  SMALL_CRITTER_HARVEST_ITEMS_CATALOG,
  ECOLOGICAL_LOOT_AND_HARVEST_TABLE,
  CRITTER_HARVEST_CANONICAL_DOWNSTREAM_LEDGER,
  buildMicroVoxelWaterSplashCrown3D,
  evaluateCrossSpeciesEcologicalInteractions,
  MOUSER_CAT_RAT_DETERRENCE_RADIUS_M,
  HONEYBEE_POLLINATION_RADIUS_M,
  HONEYBEE_POLLINATION_YIELD_BONUS_PCT,
  FROG_PLOP_SPLASH_TRIGGER_RADIUS_M,
  SEAGULL_SHIP_WAKE_FOLLOW_RADIUS_M,
  OTTER_FISH_SUBSURFACE_PLAY_RADIUS_M,
} from './SmallCrittersAndDropReachability3D.js';

export const V18_ECOLOGY_WEATHER_STATES = Object.freeze([
  'clear_radiant_breeze',
  'spring_blossom_petal_gust',
  'summer_sunshower_rainbow_mist',
  'monsoon_downpour_storm',
  'thunder_tempest_lightning',
  'autumn_amber_leaf_gale',
  'dense_valley_spirit_fog',
  'winter_snowfall_flurry',
  'howling_alpine_blizzard',
  'volcanic_cinder_ashfall',
  'isekai_mana_aurora_spore_tide',
  'eclipse_crimson_miasma',
]);

export const ISEKAI_V18_SPECIES_ID_SET = new Set(
  ISEKAI_AND_DUNGEON_MONSTER_CATALOG.map((entry) => entry.id)
);

export const SHALLOW_SHOAL_WADING_SPECIES_SET = new Set([
  'white_heron',
  'snow_crane',
  'mistfen_giant_salamander',
  'river_beaver',
  'riverbank_otter',
  'swamp_snapping_turtle',
  'marsh_giant_crocodile',
  'giant_river_crab',
  'kelpie_water_steed',
  'frog',
  'river_crab',
  'brown_bear',
  'moose_elk',
  'harbor_seal',
]);

export const STARTLE_FLEE_RADIUS_M = 6.5;
export const SAFE_CALM_RADIUS_M = 14.0;
export const MIMIC_AMBUSH_RADIUS_M = 3.8;
export const PREDATOR_ALERT_RADIUS_M = 9.5;
export const CENTRAL_BATTLEFIELD_EXCLUSION_CENTER = Object.freeze({ x: 0.0, z: 2.5 });
export const CENTRAL_BATTLEFIELD_TERRESTRIAL_RADIUS_M = 33.0;
export const CENTRAL_BATTLEFIELD_AQUATIC_RADIUS_M = 33.0;
export const UNDERWATER_FISH_DEPTH_M = 0.28;
export const MIN_FISH_WATER_DEPTH_M = 0.45;
export const MAX_FAUNA_SPAWN_SLOPE_DELTA_M = 0.45;

export const SUNBEND_HOMESTEAD_EXCLUSION_ZONE = Object.freeze({
  id: 'homestead_sunbend_farmstead',
  tag: 'homestead',
  shape: 'box',
  minX: -34.5,
  maxX: -14.5,
  minZ: 5.5,
  maxZ: 23.5,
  radius: 0,
});

export const FAUNA_CAPSULE_RADII = Object.freeze({
  red_stag: 0.65,
  forest_doe: 0.65,
  wild_boar: 0.65,
  frost_winter_wolf: 0.65,
  griffon_skyhunter: 0.82,
  mossback_tortoise: 0.92,
  highland_ibex: 0.62,
  giant_river_crab: 0.60,
  swimming_fish_school: 0.65,
  golden_koi_solo: 0.52,
  treasure_mimic: 0.55,
  emerald_slime: 0.50,
  ruby_flame_slime: 0.50,
  sapphire_frost_slime: 0.50,
  metal_king_slime: 0.50,
  red_fox: 0.48,
  river_mallard: 0.45,
  white_heron: 0.44,
  snow_hare: 0.42,
  woodland_pheasant: 0.42,
  wild_mustang_herd: 0.72,
  meadow_donkey: 0.60,
  pasture_wool_sheep: 0.52,
  shepherd_collie_dog: 0.48,
  coastal_seagull: 0.42,
  beach_sand_crab: 0.44,
  offshore_leaping_dolphin: 0.68,
  plateau_woolly_yak: 0.84,
  wild_cliff_griffon: 0.84,
  highland_hunting_falcon: 0.42,
  glacial_mammoth_calf: 0.82,
  magma_salamander: 0.64,
  obsidian_lava_scorpion: 0.72,
  cinderwing_fire_crow: 0.42,
  marsh_giant_crocodile: 0.82,
  venom_mist_lizard: 0.54,
  goblin_warg_raider: 0.80,
  skeletal_dreadsteed: 0.74,
  carrion_plague_hound: 0.60,
  abyssal_hellhound: 0.68,
  ice_troll: 0.96,
  giant_phase_spider: 0.88,
  bactrian_pack_camel: 0.84,
  steppe_hunting_falcon: 0.42,
  ancient_moss_treant: 0.92,
  snow_crane: 0.46,
  clockwork_carrier_beetle: 0.64,
  mistfen_giant_salamander: 0.52,
  river_beaver: 0.46,
  snow_leopard: 0.64,
  alpine_marmot: 0.42,
  coastal_sea_turtle: 0.66,
  truffle_wild_boar: 0.64,
  steppe_saiga_antelope: 0.60,
  forest_badger: 0.46,
  meadow_ringneck_pheasant: 0.42,
  coastal_pelican: 0.48,
  coral_giant_hermit_crab: 0.62,
  lake_black_swan: 0.48,
  obsidian_basilisk: 0.80,
  ash_cinder_vulture: 0.46,
  swamp_snapping_turtle: 0.68,
  cavern_crystal_stag_beetle: 0.62,
  frost_musk_ox: 0.82,
  dune_fennec_fox: 0.42,
  riverbank_otter: 0.44,
  // Legacy Dungeon-Outskirt & Stronghold Species (18)
  owlbear: 0.86,
  dire_wolf: 0.66,
  myconid_sovereign: 0.78,
  myconid_sprout: 0.44,
  spectator_beholder: 0.62,
  quicksilver_golem: 0.88,
  gnoll_fang_lord: 0.64,
  bugbear_chieftain: 0.72,
  duergar_hammerer: 0.58,
  drow_shadowblade: 0.54,
  wight_death_knight: 0.64,
  swamp_hag: 0.58,
  inquisitor_justiciar: 0.62,
  blackwake_corsair: 0.56,
  bronze_wyrmling: 0.76,
  red_wyrmling: 0.78,
  treant_guardian: 0.94,
  obsidian_avatar: 0.96,
  // V18 18 Isekai & Delicious-in-Dungeon Species
  gelatinous_mana_slime: 0.54,
  walking_shriek_mushroom: 0.44,
  treasure_chest_mimic: 0.58,
  screaming_mandrake: 0.40,
  colonial_living_armor: 0.62,
  basilisk_cockatrice: 0.64,
  giant_dungeon_scorpion: 0.76,
  kelpie_water_steed: 0.72,
  barometz_plant_lamb: 0.56,
  crimson_labyrinth_red_dragon: 0.98,
  dungeon_cleaner_beetle: 0.46,
  appraisal_grimoire_beholder: 0.54,
  horned_almiraj_rabbit: 0.42,
  dungeon_orc_forager: 0.64,
  kobold_trapwright: 0.48,
  harpy_cliff_songstress: 0.58,
  dryad_blossom_spirit: 0.54,
  demon_general_dullahan: 0.74,
  // V19 R2-04: 24 Plain-Named 5-Tier Foundational Natural Fauna Capsule Radii
  sparrow: 0.16,
  crow: 0.18,
  squirrel: 0.17,
  frog: 0.16,
  river_crab: 0.17,
  field_mouse: 0.15,
  hedgehog: 0.17,
  wild_hare: 0.28,
  hen_and_rooster: 0.28,
  mallard_duck: 0.30,
  seagull: 0.30,
  badger: 0.32,
  salmon_trout: 0.28,
  sheep: 0.52,
  goat: 0.52,
  spotted_deer: 0.58,
  gray_wolf: 0.58,
  brown_bear: 0.86,
  farm_ox: 0.90,
  moose_elk: 0.90,
  harbor_seal: 0.76,
  baleen_whale: 2.85,
  giant_sea_turtle: 1.65,
  woolly_mammoth: 1.75,
});

const QUADRUPED_SLOPE_ALIGNMENT_SPECIES = new Set([
  'red_stag',
  'forest_doe',
  'wild_boar',
  'red_fox',
  'snow_hare',
  'highland_ibex',
  'mossback_tortoise',
  'griffon_skyhunter',
  'frost_winter_wolf',
  'giant_river_crab',
  'wild_mustang_herd',
  'meadow_donkey',
  'pasture_wool_sheep',
  'shepherd_collie_dog',
  'beach_sand_crab',
  'plateau_woolly_yak',
  'wild_cliff_griffon',
  'glacial_mammoth_calf',
  'magma_salamander',
  'obsidian_lava_scorpion',
  'marsh_giant_crocodile',
  'venom_mist_lizard',
  'goblin_warg_raider',
  'skeletal_dreadsteed',
  'carrion_plague_hound',
  'abyssal_hellhound',
  'bactrian_pack_camel',
  'clockwork_carrier_beetle',
  'mistfen_giant_salamander',
  'river_beaver',
  'snow_leopard',
  'alpine_marmot',
  'coastal_sea_turtle',
  'truffle_wild_boar',
  'steppe_saiga_antelope',
  'forest_badger',
  'coral_giant_hermit_crab',
  'obsidian_basilisk',
  'swamp_snapping_turtle',
  'cavern_crystal_stag_beetle',
  'frost_musk_ox',
  'dune_fennec_fox',
  'riverbank_otter',
  'owlbear',
  'dire_wolf',
  'bronze_wyrmling',
  'red_wyrmling',
  'giant_dungeon_scorpion',
  'kelpie_water_steed',
  'crimson_labyrinth_red_dragon',
  'dungeon_cleaner_beetle',
  'horned_almiraj_rabbit',
  'squirrel',
  'frog',
  'river_crab',
  'field_mouse',
  'hedgehog',
  'wild_hare',
  'badger',
  'sheep',
  'goat',
  'spotted_deer',
  'gray_wolf',
  'brown_bear',
  'farm_ox',
  'moose_elk',
  'harbor_seal',
  'woolly_mammoth',
]);

export const HARD_FAUNA_EXCLUSION_ZONES = Object.freeze([
  // 1. Sunbend Riverbend Homestead & Goldensheaf Outskirts Homestead Protection Zones
  SUNBEND_HOMESTEAD_EXCLUSION_ZONE,
  Object.freeze({
    id: 'homestead_goldensheaf_outskirts',
    tag: 'homestead',
    shape: 'box',
    minX: 96.0,
    maxX: 120.0,
    minZ: 179.5,
    maxZ: 199.5,
    radius: 0,
  }),

  // 2. Mill Gorge Waterwheel Blacksmith Smithy Indoor Walls, Forge Bay & Flume
  Object.freeze({ id: 'mill_smithy_indoor_walls', tag: 'architecture', shape: 'box', minX: -22.2, maxX: -11.2, minZ: -11.0, maxZ: -1.55, radius: 0 }),
  Object.freeze({ id: 'mill_waterwheel_flume_walls', tag: 'architecture', shape: 'box', minX: -11.2, maxX: -5.0, minZ: -15.8, maxZ: -2.9, radius: 0 }),
  Object.freeze({ id: 'mill_smithy_bellows_rack', tag: 'market_stall', shape: 'circle', x: -15.6, z: -0.35, radius: 1.05 }),
  Object.freeze({ id: 'mill_smithy_beer_vat', tag: 'market_stall', shape: 'circle', x: -11.5, z: -0.55, radius: 0.88 }),
  Object.freeze({ id: 'mill_west_river_fence', tag: 'fence', shape: 'box', minX: -9.65, maxX: -9.05, minZ: -3.9, maxZ: 1.6, radius: 0 }),
  Object.freeze({ id: 'mill_upper_watchtower_ruin', tag: 'architecture', shape: 'circle', x: -17.5, z: -19.5, radius: 3.95 }),

  // 3. Mill Gorge Oak Barrel Tudor Inn Solid Walls, North Wing & Veranda Barrels
  Object.freeze({ id: 'mill_oak_barrel_inn_walls', tag: 'architecture', shape: 'box', minX: 15.7, maxX: 28.35, minZ: -10.35, maxZ: 6.35, radius: 0 }),
  Object.freeze({ id: 'mill_oak_barrel_inn_north_wing', tag: 'architecture', shape: 'box', minX: 14.1, maxX: 16.4, minZ: -10.35, maxZ: -5.7, radius: 0 }),
  Object.freeze({ id: 'mill_oak_barrel_inn_veranda_barrels', tag: 'architecture', shape: 'box', minX: 13.75, maxX: 15.7, minZ: 3.15, maxZ: 5.55, radius: 0 }),
  Object.freeze({ id: 'mill_east_river_fence_north', tag: 'fence', shape: 'box', minX: 7.45, maxX: 8.05, minZ: -9.85, maxZ: 1.85, radius: 0 }),
  Object.freeze({ id: 'mill_east_river_fence_south', tag: 'fence', shape: 'box', minX: 7.45, maxX: 8.05, minZ: 9.4, maxZ: 14.1, radius: 0 }),

  // 4. Mill Gorge Market Stalls, Courtyard Wooden Tables, Well & Carts
  Object.freeze({ id: 'mill_market_table_north', tag: 'market_stall', shape: 'box', minX: 11.4, maxX: 13.8, minZ: -6.15, maxZ: -3.45, radius: 0 }),
  Object.freeze({ id: 'mill_market_table_south', tag: 'market_stall', shape: 'box', minX: 11.2, maxX: 13.6, minZ: 7.05, maxZ: 9.75, radius: 0 }),
  Object.freeze({ id: 'mill_courtyard_hearth_table_west', tag: 'market_stall', shape: 'box', minX: 13.9, maxX: 15.7, minZ: 0.25, maxZ: 2.05, radius: 0 }),
  Object.freeze({ id: 'mill_courtyard_hearth_table_south', tag: 'market_stall', shape: 'box', minX: 18.1, maxX: 20.3, minZ: 6.7, maxZ: 8.5, radius: 0 }),
  Object.freeze({ id: 'mill_courtyard_well', tag: 'architecture', shape: 'circle', x: 12.6, z: -6.8, radius: 1.35 }),
  Object.freeze({ id: 'mill_bounty_notice_board', tag: 'market_stall', shape: 'box', minX: 13.1, maxX: 14.5, minZ: -4.45, maxZ: -3.35, radius: 0 }),
  Object.freeze({ id: 'mill_autumn_pumpkin_cart', tag: 'market_stall', shape: 'box', minX: 21.5, maxX: 24.1, minZ: 6.7, maxZ: 8.9, radius: 0 }),

  // 5. Grey-Star Adventurers Guild Reception Booth Wooden Platforms
  Object.freeze({ id: 'mill_guild_booth_west_plaza', tag: 'guild_booth', shape: 'box', minX: -12.15, maxX: -9.05, minZ: 7.0, maxZ: 9.8, radius: 0 }),
  Object.freeze({ id: 'mill_guild_booth_inn_plaza', tag: 'guild_booth', shape: 'box', minX: 12.0, maxX: 15.0, minZ: 1.1, maxZ: 3.9, radius: 0 }),

  // 6. Stone Arch Bridge Parapets, Piers & Deck + Upper Suspension Bridge Railings
  Object.freeze({ id: 'mill_stone_bridge_parapet_north', tag: 'bridge_parapet', shape: 'box', minX: -10.8, maxX: 10.8, minZ: 1.85, maxZ: 2.75, radius: 0 }),
  Object.freeze({ id: 'mill_stone_bridge_parapet_south', tag: 'bridge_parapet', shape: 'box', minX: -10.8, maxX: 10.8, minZ: 6.25, maxZ: 7.15, radius: 0 }),
  Object.freeze({ id: 'mill_stone_bridge_span_deck', tag: 'bridge_deck', shape: 'box', minX: -11.5, maxX: 11.5, minZ: 1.85, maxZ: 7.15, radius: 0 }),
  Object.freeze({ id: 'mill_bridge_lantern_nw', tag: 'bridge_parapet', shape: 'circle', x: -13.35, z: 1.65, radius: 0.62 }),
  Object.freeze({ id: 'mill_bridge_lantern_sw', tag: 'bridge_parapet', shape: 'circle', x: -13.35, z: 7.35, radius: 0.62 }),
  Object.freeze({ id: 'mill_bridge_lantern_ne', tag: 'bridge_parapet', shape: 'circle', x: 13.35, z: 1.65, radius: 0.62 }),
  Object.freeze({ id: 'mill_bridge_lantern_se', tag: 'bridge_parapet', shape: 'circle', x: 13.35, z: 7.35, radius: 0.62 }),
  Object.freeze({ id: 'mill_upper_plank_railing_north', tag: 'bridge_parapet', shape: 'box', minX: -11.6, maxX: 11.6, minZ: -12.95, maxZ: -12.18, radius: 0 }),
  Object.freeze({ id: 'mill_upper_plank_railing_south', tag: 'bridge_parapet', shape: 'box', minX: -11.6, maxX: 11.6, minZ: -10.82, maxZ: -10.05, radius: 0 }),

  // 7. Gorge Limestone Buttress Pillars
  Object.freeze({ id: 'mill_crag_buttress_nw1', tag: 'cliff_pillar', shape: 'box', minX: -5.6, maxX: -3.7, minZ: -10.1, maxZ: -7.7, radius: 0 }),
  Object.freeze({ id: 'mill_crag_buttress_ne1', tag: 'cliff_pillar', shape: 'box', minX: 3.7, maxX: 5.7, minZ: -10.3, maxZ: -7.5, radius: 0 }),
  Object.freeze({ id: 'mill_crag_buttress_nw2', tag: 'cliff_pillar', shape: 'box', minX: -5.3, maxX: -3.6, minZ: -2.5, maxZ: -0.3, radius: 0 }),
  Object.freeze({ id: 'mill_crag_buttress_ne2', tag: 'cliff_pillar', shape: 'box', minX: 3.8, maxX: 5.9, minZ: -4.9, maxZ: -2.3, radius: 0 }),
  Object.freeze({ id: 'mill_crag_buttress_sw1', tag: 'cliff_pillar', shape: 'box', minX: -5.7, maxX: -3.8, minZ: 6.9, maxZ: 8.9, radius: 0 }),
  Object.freeze({ id: 'mill_crag_buttress_se1', tag: 'cliff_pillar', shape: 'box', minX: 3.9, maxX: 5.9, minZ: 6.8, maxZ: 9.0, radius: 0 }),
]);

const SHARED_FAUNA_OBSTACLE_KEY = '__CINDER_V13_DYNAMIC_COLLISION_OBSTACLES__';

function getSharedDynamicObstacles() {
  if (!Array.isArray(globalThis[SHARED_FAUNA_OBSTACLE_KEY])) {
    globalThis[SHARED_FAUNA_OBSTACLE_KEY] = [];
  }
  return globalThis[SHARED_FAUNA_OBSTACLE_KEY];
}

function normalizeFaunaObstacleSpec(obstacle = {}, fallbackIdx = 1) {
  if (!obstacle || typeof obstacle !== 'object') return null;
  const hasBox =
    obstacle.minX !== undefined &&
    obstacle.maxX !== undefined &&
    obstacle.minZ !== undefined &&
    obstacle.maxZ !== undefined &&
    Number.isFinite(Number(obstacle.minX)) &&
    Number.isFinite(Number(obstacle.maxX)) &&
    Number.isFinite(Number(obstacle.minZ)) &&
    Number.isFinite(Number(obstacle.maxZ));
  const hasRadius = obstacle.radius !== undefined && Number.isFinite(Number(obstacle.radius)) && Number(obstacle.radius) > 0;
  if (!hasBox && !hasRadius) return null;

  if (hasBox) {
    return {
      id: String(obstacle.id || `dyn_obstacle_box_${fallbackIdx}`),
      tag: String(obstacle.tag || 'dynamic_obstacle'),
      shape: 'box',
      minX: Math.min(Number(obstacle.minX), Number(obstacle.maxX)),
      maxX: Math.max(Number(obstacle.minX), Number(obstacle.maxX)),
      minZ: Math.min(Number(obstacle.minZ), Number(obstacle.maxZ)),
      maxZ: Math.max(Number(obstacle.minZ), Number(obstacle.maxZ)),
      radius: hasRadius ? Number(obstacle.radius) : 0,
    };
  }
  return {
    id: String(obstacle.id || `dyn_obstacle_circle_${fallbackIdx}`),
    tag: String(obstacle.tag || 'dynamic_obstacle'),
    shape: 'circle',
    x: Number(obstacle.x ?? obstacle.cx ?? obstacle.minX ?? 0),
    z: Number(obstacle.z ?? obstacle.cz ?? obstacle.minZ ?? 0),
    radius: Number(obstacle.radius),
  };
}

export function registerCollisionObstacle(obstacleSpec = {}) {
  const store = getSharedDynamicObstacles();
  const rec = normalizeFaunaObstacleSpec(obstacleSpec, store.length + 1);
  if (!rec) return null;
  if (obstacleSpec.id) {
    const existingIdx = store.findIndex((item) => item.id === rec.id);
    if (existingIdx >= 0) {
      store[existingIdx] = rec;
      return rec;
    }
  }
  store.push(rec);
  return rec;
}

export function clearDynamicCollisionObstacles() {
  const store = getSharedDynamicObstacles();
  store.length = 0;
}

export function resolveFaunaCapsuleRadius(creatureId = '') {
  return FAUNA_CAPSULE_RADII[creatureId] || 0.52;
}

/* ============================================================================
 * 1. FAUNA_LOOT_AND_INGREDIENT_TABLE — Culinary, Fishing & Guild Commission Table
 * ========================================================================== */

export const FAUNA_LOOT_AND_INGREDIENT_TABLE = Object.freeze({
  red_stag: Object.freeze({
    creatureId: 'red_stag',
    nameZh: '赤鹿',
    nameEn: 'Golden-Oak Antlered Red Stag',
    ecologicalRole: 'herbivore',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['emerald_druid_grove', 'karst_cascade_pillars', 'autumn_oak_wood', 'highland_meadow'],
    xpReward: 75,
    ingredients: [
      {
        itemId: 'ing_prime_venison_tenderloin',
        nameZh: '鲜嫩鹿里脊',
        nameEn: 'Prime Venison Tenderloin',
        category: 'cooking_meat',
        rarity: 'rare',
        chance: 1.0,
        minQty: 1,
        maxQty: 2,
        culinaryBuffZh: '烹制【红酒浆果炙鹿排】：全队最大生命值 +12，运动与察觉检定 +2。',
      },
    ],
    materialsAndTrophies: [
      {
        itemId: 'mat_branched_velvet_antler',
        nameZh: '分叉鹿茸',
        nameEn: 'Branched Velvet Antler',
        category: 'alchemy_and_tonic',
        rarity: 'rare',
        chance: 0.72,
        minQty: 1,
        maxQty: 2,
      },
      {
        itemId: 'mat_autumn_stag_hide',
        nameZh: '金秋赤鹿整皮',
        nameEn: 'Supple Stag Hide',
        category: 'leatherworking',
        rarity: 'uncommon',
        chance: 0.9,
        minQty: 1,
        maxQty: 1,
      },
    ],
    guildCommissionIds: ['comm_oakwood_venison_feast', 'comm_alchemist_velvet_antler'],
    peacefulInteraction: {
      preferredFeedId: 'wild_acorn_and_apple',
      preferredFeedNameZh: '蜜渍橡果与野苹果',
      animalSpeechZh: '「持绿叶印记的旅人，古橡树根北侧的覆苔石缝下，藏着我们秋天蜕落的鹿茸与甘甜灵泉露。」',
      hiddenCacheTitleZh: '赤鹿指引的树根蜕角秘藏',
      hiddenCacheLoot: [
        { itemId: 'mat_branched_velvet_antler', nameZh: '分叉鹿茸', qty: 2 },
        { itemId: 'ing_golden_chanterelle', nameZh: '金秋鸡油菌', qty: 3 },
      ],
    },
  }),

  forest_doe: Object.freeze({
    creatureId: 'forest_doe',
    nameZh: '母鹿',
    nameEn: 'Dappled Autumn Forest Doe',
    ecologicalRole: 'herbivore',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['emerald_druid_grove', 'travertine_hot_springs', 'windmill_terraced_fields', 'autumn_oak_wood'],
    xpReward: 45,
    ingredients: [
      {
        itemId: 'ing_prime_venison_tenderloin',
        nameZh: '鲜嫩鹿里脊',
        nameEn: 'Prime Venison Tenderloin',
        category: 'cooking_meat',
        rarity: 'uncommon',
        chance: 1.0,
        minQty: 1,
        maxQty: 1,
        culinaryBuffZh: '肉质细腻无腥，适合慢炖【奶油野菌鹿肉浓汤】。',
      },
      {
        itemId: 'ing_sweet_forest_berries',
        nameZh: '林间甜浆果',
        nameEn: 'Sweet Woodland Berries',
        category: 'cooking_fruit',
        rarity: 'common',
        chance: 0.55,
        minQty: 1,
        maxQty: 3,
        culinaryBuffZh: '可熬制解腻果酱或调配野营果茶。',
      },
    ],
    materialsAndTrophies: [
      {
        itemId: 'mat_dappled_fawn_pelt',
        nameZh: '梅花斑纹软鹿皮',
        nameEn: 'Dappled Doe Pelt',
        category: 'leatherworking',
        rarity: 'uncommon',
        chance: 0.85,
        minQty: 1,
        maxQty: 1,
      },
    ],
    guildCommissionIds: ['comm_oakwood_venison_feast'],
    peacefulInteraction: {
      preferredFeedId: 'sweet_clover_bundle',
      preferredFeedNameZh: '鲜嫩三叶草束',
      animalSpeechZh: '「溪湾暖泉边的灌木丛里结满了紫云莓，小心别踩到灰狼留下的脚印呀。」',
      hiddenCacheTitleZh: '梅花鹿分享的暖泉浆果丛',
      hiddenCacheLoot: [
        { itemId: 'ing_sweet_forest_berries', nameZh: '林间甜浆果', qty: 4 },
        { itemId: 'herb_silverleaf_sprig', nameZh: '银叶治愈草', qty: 2 },
      ],
    },
  }),

  wild_boar: Object.freeze({
    creatureId: 'wild_boar',
    nameZh: '野猪',
    nameEn: 'Oakwood Tusked Wild Boar',
    ecologicalRole: 'forager',
    temperament: 'territorial_forager',
    nativeBiomes: ['emerald_druid_grove', 'windmill_terraced_fields', 'sandstone_wind_arches', 'autumn_oak_wood'],
    xpReward: 85,
    ingredients: [
      {
        itemId: 'ing_marbled_boar_ribs',
        nameZh: '霜降野猪肋排',
        nameEn: 'Marbled Wild Boar Ribs',
        category: 'cooking_meat',
        rarity: 'rare',
        chance: 1.0,
        minQty: 1,
        maxQty: 2,
        culinaryBuffZh: '烹制【炭烤迷迭香霜降猪肋排】：力量检定 +2，短休额外恢复 1d8 生命。',
      },
      {
        itemId: 'ing_oakwood_black_truffle',
        nameZh: '林间黑松露',
        nameEn: 'Oakwood Black Truffle',
        category: 'cooking_truffle',
        rarity: 'epic',
        chance: 0.58,
        minQty: 1,
        maxQty: 2,
        culinaryBuffZh: '四国主厨梦寐以求的钻石级菌菇香料，大幅提升任意炖菜与煎排品质！',
      },
    ],
    materialsAndTrophies: [
      {
        itemId: 'mat_boar_ivory_tusk',
        nameZh: '野猪弯獠牙',
        nameEn: 'Curved Boar Ivory Tusk',
        category: 'crafting_bone',
        rarity: 'uncommon',
        chance: 0.8,
        minQty: 1,
        maxQty: 2,
      },
      {
        itemId: 'mat_coarse_bristle_hide',
        nameZh: '厚重刚毛猪皮',
        nameEn: 'Coarse Bristle Hide',
        category: 'leatherworking',
        rarity: 'common',
        chance: 0.9,
        minQty: 1,
        maxQty: 1,
      },
    ],
    guildCommissionIds: ['comm_tavern_boar_rib_roast', 'comm_gourmet_black_truffle'],
    peacefulInteraction: {
      preferredFeedId: 'roasted_chestnut',
      preferredFeedNameZh: '焦香烤栗子',
      animalSpeechZh: '「哼哼！算你识相！那棵老橡树板根底下埋着三颗拳头大的黑松露，分你一半！」',
      hiddenCacheTitleZh: '野猪拱出的古橡黑松露窝',
      hiddenCacheLoot: [
        { itemId: 'ing_oakwood_black_truffle', nameZh: '林间黑松露', qty: 3 },
      ],
    },
  }),

  red_fox: Object.freeze({
    creatureId: 'red_fox',
    nameZh: '赤狐',
    nameEn: 'Brush-Tailed Meadow Red Fox',
    ecologicalRole: 'forager',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['windmill_terraced_fields', 'emerald_druid_grove', 'highland_meadow'],
    xpReward: 40,
    ingredients: [
      {
        itemId: 'ing_wild_fowl_egg_clutch',
        nameZh: '赤狐藏匿的野禽蛋',
        nameEn: 'Foraged Wild Fowl Eggs',
        category: 'cooking_egg',
        rarity: 'common',
        chance: 0.75,
        minQty: 1,
        maxQty: 2,
        culinaryBuffZh: '可烘烤松露滑蛋或制作史莱姆布丁蛋奶糊。',
      },
    ],
    materialsAndTrophies: [
      {
        itemId: 'mat_crimson_fox_brush_pelt',
        nameZh: '赤狐白尖蓬松毛皮',
        nameEn: 'Crimson Fox Brush Pelt',
        category: 'leatherworking',
        rarity: 'rare',
        chance: 1.0,
        minQty: 1,
        maxQty: 1,
      },
    ],
    guildCommissionIds: ['comm_tailor_winter_furs'],
    peacefulInteraction: {
      preferredFeedId: 'dried_salmon_strip',
      preferredFeedNameZh: '风干鲑鱼条',
      animalSpeechZh: '「啾呜！风车石墙第三块松动的灰砖后面，有个粗心行商落下的闪亮钱袋和香料包！」',
      hiddenCacheTitleZh: '赤狐私藏的石墙树洞秘匣',
      hiddenCacheLoot: [
        { itemId: 'ing_saffron_spice_pouch', nameZh: '金华藏红花香料袋', qty: 2 },
        { itemId: 'loot_ancient_silver_coins', nameZh: '古银币小袋', qty: 1 },
      ],
    },
  }),

  snow_hare: Object.freeze({
    creatureId: 'snow_hare',
    nameZh: '雪兔',
    nameEn: 'Frostridge Long-Eared Snow Hare',
    ecologicalRole: 'herbivore',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['alpine_snow_ridge', 'alpine_pine_ridge'],
    nativeMacroTerrains: ['snow_mountain'],
    xpReward: 25,
    ingredients: [
      {
        itemId: 'ing_frost_hare_leg',
        nameZh: '霜原嫩兔腿肉',
        nameEn: 'Tender Snow-Hare Haunch',
        category: 'cooking_meat',
        rarity: 'common',
        chance: 1.0,
        minQty: 1,
        maxQty: 2,
        culinaryBuffZh: '烹制【黄油香草煎雪兔腿】：敏捷豁免 +1，移动速度提升 0.5m。',
      },
    ],
    materialsAndTrophies: [
      {
        itemId: 'mat_snow_hare_velvet_fur',
        nameZh: '雪兔暖绒白皮',
        nameEn: 'Snow-White Rabbit Fur',
        category: 'leatherworking',
        rarity: 'common',
        chance: 0.92,
        minQty: 1,
        maxQty: 1,
      },
    ],
    guildCommissionIds: ['comm_tailor_winter_furs', 'comm_camp_stew_ingredients'],
    peacefulInteraction: {
      preferredFeedId: 'crisp_mountain_carrot',
      preferredFeedNameZh: '脆甜高山胡萝卜',
      animalSpeechZh: '「咔嚓咔嚓……雪松岩石背风处的冰缝里长着不怕冻的冰绒花，摘一朵带在身上就不冷啦！」',
      hiddenCacheTitleZh: '雪兔窝旁的冰绒草丛',
      hiddenCacheLoot: [
        { itemId: 'herb_frostbloom_edelweiss', nameZh: '霜脊雪绒花', qty: 3 },
      ],
    },
  }),

  highland_ibex: Object.freeze({
    creatureId: 'highland_ibex',
    nameZh: '盘羊',
    nameEn: 'Crag-Horn Highland Ibex',
    ecologicalRole: 'herbivore',
    temperament: 'cliff_herbivore',
    nativeBiomes: ['basalt_hex_cliffs', 'alpine_snow_ridge', 'sandstone_wind_arches', 'dragon_fossil_wastes'],
    xpReward: 80,
    ingredients: [
      {
        itemId: 'ing_highland_mutton_rack',
        nameZh: '高地雪山羊排',
        nameEn: 'Highland Crag Mutton Rack',
        category: 'cooking_meat',
        rarity: 'uncommon',
        chance: 1.0,
        minQty: 1,
        maxQty: 2,
        culinaryBuffZh: '烹制【孜然岩盐炙烤盘羊排】：寒冷抗性提升，体质豁免 +2。',
      },
    ],
    materialsAndTrophies: [
      {
        itemId: 'mat_spiral_ibex_great_horn',
        nameZh: '螺旋盘羊巨角',
        nameEn: 'Ridged Spiral Ibex Horn',
        category: 'crafting_horn',
        rarity: 'rare',
        chance: 0.78,
        minQty: 1,
        maxQty: 2,
      },
      {
        itemId: 'mat_mountain_thick_fleece',
        nameZh: '山地御寒厚羊毛',
        nameEn: 'Highland Thick Fleece',
        category: 'leatherworking',
        rarity: 'uncommon',
        chance: 0.9,
        minQty: 1,
        maxQty: 2,
      },
    ],
    guildCommissionIds: ['comm_warden_warhorn_craft', 'comm_frost_expedition_rations'],
    peacefulInteraction: {
      preferredFeedId: 'rock_salt_crystal',
      preferredFeedNameZh: '天然岩盐块',
      animalSpeechZh: '「站在最高的那根玄武六方岩柱往东看，鹰巢下方的岩台裸露着发亮的星铁矿石。」',
      hiddenCacheTitleZh: '盘羊踏出的悬崖矿脉岩槽',
      hiddenCacheLoot: [
        { itemId: 'mat_pure_mithril_ore', nameZh: '纯耀秘银原矿', qty: 1 },
        { itemId: 'ing_cliff_rock_salt', nameZh: '高崖雪花岩盐', qty: 3 },
      ],
    },
  }),

  river_mallard: Object.freeze({
    creatureId: 'river_mallard',
    nameZh: '野鸭',
    nameEn: 'Emerald-Crest River Mallard',
    ecologicalRole: 'waterfowl',
    temperament: 'skittish_waterfowl',
    nativeBiomes: ['willow_reed_marsh', 'shipwreck_river_cove', 'river_gorge', 'basalt_hex_cliffs'],
    xpReward: 25,
    ingredients: [
      {
        itemId: 'ing_plump_mallard_breast',
        nameZh: '肥美野鸭胸肉',
        nameEn: 'Plump River-Mallard Breast',
        category: 'cooking_poultry',
        rarity: 'uncommon',
        chance: 1.0,
        minQty: 1,
        maxQty: 2,
        culinaryBuffZh: '烹制【香橙脆皮煎野鸭胸】：全队敏捷检定 +2，游泳与涉水不受地形减速。',
      },
    ],
    materialsAndTrophies: [
      {
        itemId: 'mat_emerald_waterproof_plume',
        nameZh: '翠绿防水鸭翎',
        nameEn: 'Iridescent Mallard Plume',
        category: 'fletching',
        rarity: 'common',
        chance: 0.85,
        minQty: 1,
        maxQty: 3,
      },
    ],
    guildCommissionIds: ['comm_innkeeper_roast_duck', 'comm_ranger_arrow_fletching'],
    peacefulInteraction: {
      preferredFeedId: 'toasted_barley_crumbs',
      preferredFeedNameZh: '麦香面包碎',
      animalSpeechZh: '「嘎嘎！芦苇栈道尽头的沉木桩下面水最清，大群红带虹鳟每天都在那儿打转呢！」',
      hiddenCacheTitleZh: '绿头鸭领路的芦苇沉木鱼窝',
      hiddenCacheLoot: [
        { itemId: 'ing_water_chestnut_bulb', nameZh: '清甜河湾马蹄果', qty: 4 },
        { itemId: 'ing_wild_fowl_egg_clutch', nameZh: '芦荡野鸭蛋', qty: 2 },
      ],
    },
  }),

  white_heron: Object.freeze({
    creatureId: 'white_heron',
    nameZh: '白鹭',
    nameEn: 'Shoal-Wading White Heron',
    ecologicalRole: 'waterfowl',
    temperament: 'skittish_waterfowl',
    nativeBiomes: ['willow_reed_marsh', 'shipwreck_river_cove', 'travertine_hot_springs', 'karst_cascade_pillars'],
    xpReward: 30,
    ingredients: [
      {
        itemId: 'ing_fresh_shoal_silverfish',
        nameZh: '白鹭刚捕的浅滩银鱼',
        nameEn: 'Fresh Shoal Silver-Minnow',
        category: 'cooking_seafood',
        rarity: 'common',
        chance: 0.9,
        minQty: 1,
        maxQty: 3,
        culinaryBuffZh: '酥炸或滚豆腐鱼汤皆鲜美无比。',
      },
    ],
    materialsAndTrophies: [
      {
        itemId: 'mat_snowy_aigrette_plume',
        nameZh: '白鹭雪冠长翎',
        nameEn: 'Snowy Heron Crest Plume',
        category: 'fletching_and_charm',
        rarity: 'rare',
        chance: 0.82,
        minQty: 1,
        maxQty: 2,
      },
    ],
    guildCommissionIds: ['comm_angler_guild_survey'],
    peacefulInteraction: {
      preferredFeedId: 'small_river_shrimp',
      preferredFeedNameZh: '鲜活青河虾',
      animalSpeechZh: '「静心凝神……当水面泛起金色涟漪时抛竿，那尾活了五十年的瑞兆金鲤就会浮出深潭。」',
      hiddenCacheTitleZh: '白鹭守望的浅滩珍珠蚌床',
      hiddenCacheLoot: [
        { itemId: 'loot_river_moon_pearl', nameZh: '河湾莹月珍珠', qty: 1 },
        { itemId: 'ing_rainbow_trout_fillet', nameZh: '绯带虹鳟鱼柳', qty: 2 },
      ],
    },
  }),

  woodland_pheasant: Object.freeze({
    creatureId: 'woodland_pheasant',
    nameZh: '锦鸡',
    nameEn: 'Gilded-Plume Woodland Pheasant',
    ecologicalRole: 'waterfowl',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['windmill_terraced_fields', 'emerald_druid_grove', 'highland_meadow'],
    xpReward: 25,
    ingredients: [
      {
        itemId: 'ing_pheasant_supreme_breast',
        nameZh: '金翎山鸡嫩胸肉',
        nameEn: 'Woodland Pheasant Supreme',
        category: 'cooking_poultry',
        rarity: 'uncommon',
        chance: 1.0,
        minQty: 1,
        maxQty: 2,
        culinaryBuffZh: '烹制【黄油栗子焖山鸡】：魅力与游说检定 +2。',
      },
    ],
    materialsAndTrophies: [
      {
        itemId: 'mat_gilded_pheasant_tail',
        nameZh: '斑斓锦鸡长尾翎',
        nameEn: 'Barred Golden Tail Plume',
        category: 'fletching',
        rarity: 'uncommon',
        chance: 0.88,
        minQty: 1,
        maxQty: 2,
      },
    ],
    guildCommissionIds: ['comm_camp_stew_ingredients', 'comm_ranger_arrow_fletching'],
    peacefulInteraction: {
      preferredFeedId: 'golden_wheat_kernels',
      preferredFeedNameZh: '饱满金麦粒',
      animalSpeechZh: '「咯咯！麦田干砌石墙根下长着一圈香喷喷的黄油羊肚菌，快去捡吧！」',
      hiddenCacheTitleZh: '锦鸡啄食的麦垄羊肚菌圈',
      hiddenCacheLoot: [
        { itemId: 'ing_golden_chanterelle', nameZh: '金秋羊肚菌', qty: 3 },
      ],
    },
  }),

  swimming_fish_school: Object.freeze({
    creatureId: 'swimming_fish_school',
    nameZh: '游鱼群',
    nameEn: 'Underwater Trout, Koi & Salmon School',
    ecologicalRole: 'aquatic_fish',
    temperament: 'aquatic_school',
    nativeBiomes: ['river_gorge', 'willow_reed_marsh', 'shipwreck_river_cove', 'karst_cascade_pillars', 'basalt_hex_cliffs'],
    xpReward: 30,
    ingredients: [
      {
        itemId: 'ing_rainbow_trout_fillet',
        nameZh: '绯带虹鳟鱼柳',
        nameEn: 'Rainbow Trout Fillet',
        category: 'cooking_seafood',
        rarity: 'uncommon',
        chance: 0.85,
        minQty: 1,
        maxQty: 2,
        culinaryBuffZh: '烹制【柠檬香草纸包烤虹鳟】：感知与豁免检定 +1。',
      },
      {
        itemId: 'ing_millstream_silver_salmon',
        nameZh: '急流肥美银鲑',
        nameEn: 'Millstream Silver Salmon',
        category: 'cooking_seafood',
        rarity: 'rare',
        chance: 0.65,
        minQty: 1,
        maxQty: 2,
        culinaryBuffZh: '烹制【烟熏蜜汁炙银鲑排】：恢复法术位活力，专注豁免 +2。',
      },
      {
        itemId: 'ing_golden_salmon_roe',
        nameZh: '晶莹黄金鲑鱼籽',
        nameEn: 'Sparkling Golden Salmon Roe',
        category: 'cooking_roe',
        rarity: 'rare',
        chance: 0.35,
        minQty: 1,
        maxQty: 1,
        culinaryBuffZh: '日系海鲜盖饭与法式冷盘的点睛珍馐。',
      },
    ],
    materialsAndTrophies: [],
    guildCommissionIds: ['comm_angler_guild_survey', 'comm_greyhaven_fish_market'],
    peacefulInteraction: null,
  }),

  golden_koi_solo: Object.freeze({
    creatureId: 'golden_koi_solo',
    nameZh: '锦鲤',
    nameEn: 'Auspicious Monarch Golden Koi',
    ecologicalRole: 'aquatic_fish',
    temperament: 'aquatic_school',
    nativeBiomes: ['travertine_hot_springs', 'willow_reed_marsh', 'shipwreck_river_cove', 'karst_cascade_pillars'],
    xpReward: 120,
    ingredients: [
      {
        itemId: 'ing_auspicious_golden_koi',
        nameZh: '瑞兆锦鳞金鲤',
        nameEn: 'Auspicious Monarch Golden Koi',
        category: 'cooking_legendary_fish',
        rarity: 'legendary',
        chance: 1.0,
        minQty: 1,
        maxQty: 1,
        culinaryBuffZh: '烹制传说料理【金鳞瑞跃龙门羹】：全属性检定 +2，获得 1 次幸运重骰机会！',
      },
    ],
    materialsAndTrophies: [
      {
        itemId: 'mat_iridescent_koi_scale',
        nameZh: '流金锦鲤宝鳞',
        nameEn: 'Iridescent Golden Koi Scale',
        category: 'enchanting',
        rarity: 'epic',
        chance: 0.9,
        minQty: 1,
        maxQty: 2,
      },
    ],
    guildCommissionIds: ['comm_legendary_angler_king'],
    peacefulInteraction: null,
  }),

  emerald_slime: Object.freeze({
    creatureId: 'emerald_slime',
    nameZh: '翠露结晶史莱姆',
    nameEn: 'Emerald Dew Crystal Slime',
    ecologicalRole: 'jrpg_slime',
    temperament: 'bouncy_curious_monster',
    nativeBiomes: ['emerald_druid_grove', 'willow_reed_marsh', 'myconid_sinkhole', 'windmill_terraced_fields', 'karst_cascade_pillars'],
    xpReward: 95,
    ingredients: [
      {
        itemId: 'ing_emerald_slime_gelatin',
        nameZh: '翠露清凉史莱姆凝露',
        nameEn: 'Emerald Slime Culinary Gelatin',
        category: 'cooking_jrpg_dessert',
        rarity: 'uncommon',
        chance: 1.0,
        minQty: 1,
        maxQty: 3,
        culinaryBuffZh: '烹制日系RPG招牌甜点【翠露果冻史莱姆芭菲】：解除中毒与疲劳，恢复 2d6 生命！',
      },
    ],
    materialsAndTrophies: [
      {
        itemId: 'mat_zephyr_slime_crystal_core',
        nameZh: '微光风森元素晶核',
        nameEn: 'Zephyr-Dew Elemental Core',
        category: 'alchemy_and_enchanting',
        rarity: 'rare',
        chance: 0.52,
        minQty: 1,
        maxQty: 1,
      },
    ],
    guildCommissionIds: ['comm_jrpg_slime_gelatin_harvest'],
    peacefulInteraction: null,
  }),

  ruby_flame_slime: Object.freeze({
    creatureId: 'ruby_flame_slime',
    nameZh: '红莲火结晶史莱姆',
    nameEn: 'Ruby Lotus Flame Slime',
    ecologicalRole: 'jrpg_slime',
    temperament: 'hostile_patrol',
    nativeBiomes: ['obsidian_fumarole_rift', 'travertine_hot_springs', 'sandstone_wind_arches'],
    xpReward: 165,
    ingredients: [
      {
        itemId: 'ing_ruby_flame_spice_jelly',
        nameZh: '红莲辛香辣味凝露',
        nameEn: 'Ruby-Flame Spicy Jelly',
        category: 'cooking_jrpg_spice',
        rarity: 'rare',
        chance: 1.0,
        minQty: 1,
        maxQty: 2,
        culinaryBuffZh: '烹制【红莲火辣魔物咖喱锅】：近战与火焰法术伤害 +3，免疫极寒冻伤！',
      },
    ],
    materialsAndTrophies: [
      {
        itemId: 'mat_ember_lotus_slime_core',
        nameZh: '炽热红莲火晶核',
        nameEn: 'Crimson Flame Crystal Core',
        category: 'alchemy_and_enchanting',
        rarity: 'rare',
        chance: 0.6,
        minQty: 1,
        maxQty: 1,
      },
    ],
    guildCommissionIds: ['comm_jrpg_slime_gelatin_harvest', 'comm_rift_elemental_cores'],
    peacefulInteraction: null,
  }),

  sapphire_frost_slime: Object.freeze({
    creatureId: 'sapphire_frost_slime',
    nameZh: '霜华冰晶史莱姆',
    nameEn: 'Sapphire Rime Frost Slime',
    ecologicalRole: 'jrpg_slime',
    temperament: 'bouncy_curious_monster',
    nativeBiomes: ['alpine_snow_ridge', 'alpine_pine_ridge'],
    xpReward: 160,
    ingredients: [
      {
        itemId: 'ing_sapphire_frost_sorbet_gel',
        nameZh: '霜华冰镇蜜露冻',
        nameEn: 'Sapphire Frost Sorbet Gel',
        category: 'cooking_jrpg_dessert',
        rarity: 'rare',
        chance: 1.0,
        minQty: 1,
        maxQty: 2,
        culinaryBuffZh: '烹制【霜华雪山冰晶刨冰】：火焰抗性提升，法术专注检定获得优势。',
      },
    ],
    materialsAndTrophies: [
      {
        itemId: 'mat_rime_slime_crystal_core',
        nameZh: '六棱寒霜元素晶核',
        nameEn: 'Rime-Star Frost Core',
        category: 'alchemy_and_enchanting',
        rarity: 'rare',
        chance: 0.58,
        minQty: 1,
        maxQty: 1,
      },
    ],
    guildCommissionIds: ['comm_jrpg_slime_gelatin_harvest'],
    peacefulInteraction: null,
  }),

  metal_king_slime: Object.freeze({
    creatureId: 'metal_king_slime',
    nameZh: '秘银皇冠金属史莱姆',
    nameEn: 'Veinsilver-Crowned Coinclam',
    ecologicalRole: 'jrpg_rare_slime',
    temperament: 'elusive_metal_slime',
    nativeBiomes: ['alpine_snow_ridge', 'myconid_sinkhole', 'obsidian_fumarole_rift', 'dragon_fossil_wastes'],
    xpReward: 2500,
    ingredients: [
      {
        itemId: 'ing_royal_mithril_pudding_gel',
        nameZh: '王家银辉星露凝冻',
        nameEn: 'Royal Star-Silver Pudding Gel',
        category: 'cooking_jrpg_legendary',
        rarity: 'legendary',
        chance: 0.75,
        minQty: 1,
        maxQty: 1,
        culinaryBuffZh: '烹制【王冠史莱姆黄金焦糖布丁】：全队获得 18 点临时生命值与护甲 AC +1！',
      },
    ],
    materialsAndTrophies: [
      {
        itemId: 'mat_pure_mithril_ore',
        nameZh: '纯耀秘银原矿',
        nameEn: 'Pure Radiant Mithril Ore',
        category: 'masterwork_smithing',
        rarity: 'legendary',
        chance: 1.0,
        minQty: 2,
        maxQty: 3,
      },
      {
        itemId: 'trophy_mini_gilded_slime_crown',
        nameZh: '史莱姆鎏金红宝小王冠',
        nameEn: 'Miniature Gilded Slime Crown',
        category: 'rare_trophy',
        rarity: 'legendary',
        chance: 0.45,
        minQty: 1,
        maxQty: 1,
      },
    ],
    guildCommissionIds: ['comm_rare_metal_slime_bounty', 'comm_dwarf_mithril_smelting'],
    peacefulInteraction: null,
  }),

  treasure_mimic: Object.freeze({
    creatureId: 'treasure_mimic',
    nameZh: '伪装贪婪宝箱怪',
    nameEn: 'Avaricious Ironbound Treasure Mimic',
    ecologicalRole: 'ambush_mimic',
    temperament: 'ambush_predator',
    nativeBiomes: ['shipwreck_river_cove', 'myconid_sinkhole', 'dragon_fossil_wastes', 'sandstone_wind_arches', 'obsidian_fumarole_rift'],
    xpReward: 420,
    ingredients: [
      {
        itemId: 'ing_mimic_aged_smoked_ham',
        nameZh: '宝箱怪私藏陈年橡木火腿',
        nameEn: 'Mimic-Hoarded Oak-Smoked Ham',
        category: 'cooking_cured_meat',
        rarity: 'rare',
        chance: 0.7,
        minQty: 1,
        maxQty: 2,
        culinaryBuffZh: '橡木箱内陈酿风干的极品火腿切片，搭配芝士与黑松露风味绝佳。',
      },
    ],
    materialsAndTrophies: [
      {
        itemId: 'loot_mimic_hoard_gold_pouch',
        nameZh: '贪婪宝箱金币袋',
        nameEn: 'Mimic Hoard Gold Pouch',
        category: 'treasure_currency',
        rarity: 'epic',
        chance: 1.0,
        minQty: 1,
        maxQty: 2,
      },
      {
        itemId: 'mat_avarice_amethyst_eye',
        nameZh: '贪婪紫晶魔眼',
        nameEn: 'Avarice Amethyst Eye',
        category: 'alchemy_and_enchanting',
        rarity: 'epic',
        chance: 0.78,
        minQty: 1,
        maxQty: 1,
      },
    ],
    guildCommissionIds: ['comm_ruin_mimic_clearance'],
    peacefulInteraction: null,
  }),

  giant_river_crab: Object.freeze({
    creatureId: 'giant_river_crab',
    nameZh: '大河蟹',
    nameEn: 'Greyhaven Ironclaw Giant Crab',
    ecologicalRole: 'crustacean',
    temperament: 'territorial_crustacean',
    nativeBiomes: ['shipwreck_river_cove', 'willow_reed_marsh', 'basalt_hex_cliffs', 'river_gorge'],
    xpReward: 240,
    ingredients: [
      {
        itemId: 'ing_supreme_snow_crab_roe',
        nameZh: '极品雪蟹黄',
        nameEn: 'Supreme Golden Snow-Crab Roe',
        category: 'cooking_legendary_seafood',
        rarity: 'epic',
        chance: 0.85,
        minQty: 1,
        maxQty: 2,
        culinaryBuffZh: '顶级料理食材！烹制【灰港黄金蟹黄烩饭 / 蟹粉狮子头】：全队生命上限 +16，护甲 AC +1！',
      },
      {
        itemId: 'ing_giant_crab_claw_meat',
        nameZh: '巨蟹铁螯雪花肉',
        nameEn: 'Sweet Ironclaw Crab Meat',
        category: 'cooking_seafood',
        rarity: 'rare',
        chance: 1.0,
        minQty: 1,
        maxQty: 3,
        culinaryBuffZh: '饱满弹牙的雪白蟹钳肉，清蒸或蒜蓉黄油焗烤皆可。',
      },
    ],
    materialsAndTrophies: [
      {
        itemId: 'mat_ironclaw_chitin_plate',
        nameZh: '赤青巨蟹重甲壳',
        nameEn: 'Ironclaw Chitin Carapace',
        category: 'armor_crafting',
        rarity: 'rare',
        chance: 0.85,
        minQty: 1,
        maxQty: 2,
      },
    ],
    guildCommissionIds: ['comm_greyhaven_crab_banquet', 'comm_harbor_shoal_clearance'],
    peacefulInteraction: null,
  }),

  griffon_skyhunter: Object.freeze({
    creatureId: 'griffon_skyhunter',
    nameZh: '狮鹫巡天兽',
    nameEn: 'High-Crag Griffon Skyhunter',
    ecologicalRole: 'apex_predator',
    temperament: 'hostile_patrol',
    nativeBiomes: ['sandstone_wind_arches', 'alpine_snow_ridge', 'karst_cascade_pillars', 'dragon_fossil_wastes', 'basalt_hex_cliffs'],
    xpReward: 480,
    ingredients: [
      {
        itemId: 'ing_griffon_royal_breast_cut',
        nameZh: '狮鹫极品胸排肉',
        nameEn: 'Griffon Skyhunter Prime Cut',
        category: 'cooking_apex_meat',
        rarity: 'epic',
        chance: 0.9,
        minQty: 1,
        maxQty: 2,
        culinaryBuffZh: '烹制【王城骑士团烈焰炙狮鹫排】：跳跃距离 +50%，攻击检定 +2！',
      },
    ],
    materialsAndTrophies: [
      {
        itemId: 'mat_griffon_storm_pinion',
        nameZh: '狮鹫巡天风暴金翎',
        nameEn: 'Skyhunter Golden Storm-Pinion',
        category: 'masterwork_fletching',
        rarity: 'epic',
        chance: 1.0,
        minQty: 2,
        maxQty: 3,
      },
    ],
    guildCommissionIds: ['comm_high_crag_griffon_bounty'],
    peacefulInteraction: null,
  }),

  frost_winter_wolf: Object.freeze({
    creatureId: 'frost_winter_wolf',
    nameZh: '雪狼',
    nameEn: 'Frostridge Glacial Winter Wolf',
    ecologicalRole: 'apex_predator',
    temperament: 'hostile_patrol',
    nativeBiomes: ['alpine_snow_ridge', 'dragon_fossil_wastes', 'alpine_pine_ridge'],
    xpReward: 360,
    ingredients: [
      {
        itemId: 'ing_spiced_game_sausage_cut',
        nameZh: '极寒野兽精瘦腱肉',
        nameEn: 'Lean Alpine Game Cut',
        category: 'cooking_meat',
        rarity: 'uncommon',
        chance: 0.75,
        minQty: 1,
        maxQty: 2,
        culinaryBuffZh: '适合烟熏风干制成远征耐寒肉脯。',
      },
    ],
    materialsAndTrophies: [
      {
        itemId: 'mat_winter_wolf_glacial_pelt',
        nameZh: '极寒冬狼霜白厚毛皮',
        nameEn: 'Glacial Winter-Wolf Pelt',
        category: 'masterwork_leatherworking',
        rarity: 'epic',
        chance: 1.0,
        minQty: 1,
        maxQty: 2,
      },
      {
        itemId: 'mat_frost_breath_crystal_gland',
        nameZh: '冰霜吐息结晶腺',
        nameEn: 'Frost-Breath Crystal Gland',
        category: 'alchemy_and_enchanting',
        rarity: 'rare',
        chance: 0.68,
        minQty: 1,
        maxQty: 1,
      },
    ],
    guildCommissionIds: ['comm_frostridge_wolf_pack_hunt'],
    peacefulInteraction: null,
  }),

  mossback_tortoise: Object.freeze({
    creatureId: 'mossback_tortoise',
    nameZh: '苔背古树巨陆龟',
    nameEn: 'Ancient Bonsai-Mossback Great Tortoise',
    ecologicalRole: 'ancient_grazer',
    temperament: 'gentle_colossus',
    nativeBiomes: ['emerald_druid_grove', 'myconid_sinkhole', 'karst_cascade_pillars', 'willow_reed_marsh'],
    xpReward: 420,
    ingredients: [
      {
        itemId: 'ing_ancient_mossback_lumishroom',
        nameZh: '龟背古树灵芝荧光蕈',
        nameEn: 'Mossback Bonsai Lumishroom',
        category: 'cooking_truffle',
        rarity: 'epic',
        chance: 1.0,
        minQty: 1,
        maxQty: 2,
        culinaryBuffZh: '烹制【古树灵蕈翡翠清汤】：恢复 1 个一环/二环法术位，感知豁免 +2！',
      },
    ],
    materialsAndTrophies: [
      {
        itemId: 'mat_mossback_mithril_geode',
        nameZh: '苔背秘银伴生晶簇',
        nameEn: 'Mossback Mithril Crystal Geode',
        category: 'masterwork_smithing',
        rarity: 'epic',
        chance: 0.72,
        minQty: 1,
        maxQty: 2,
      },
    ],
    guildCommissionIds: ['comm_druid_mossback_symbiosis'],
    peacefulInteraction: {
      preferredFeedId: 'glowing_bog_fern',
      preferredFeedNameZh: '鲜嫩荧光蕨叶',
      animalSpeechZh: '「唔……两百年没见过懂古林语的小家伙了。我背壳左侧熟透的灵芝荧光蕈与松动的秘银晶块，你尽管拿去吧。」',
      hiddenCacheTitleZh: '苔背巨陆龟赠予的壳顶灵蕈与秘银簇',
      hiddenCacheLoot: [
        { itemId: 'ing_ancient_mossback_lumishroom', nameZh: '龟背古树灵芝荧光蕈', qty: 2 },
        { itemId: 'mat_pure_mithril_ore', nameZh: '纯耀秘银原矿', qty: 1 },
      ],
    },
  }),

  wild_mustang_herd: Object.freeze({
    creatureId: 'wild_mustang_herd',
    nameZh: '野马',
    nameEn: 'Plains Wild Mustang',
    ecologicalRole: 'herbivore',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['windmill_terraced_fields', 'highland_meadow'],
    nativeMacroTerrains: ['plains'],
    xpReward: 80,
    ingredients: [
      { itemId: 'ing_sweet_oat_bundle', nameZh: '野生金穗燕麦束', nameEn: 'Wild Golden Oats', category: 'mount_feed', rarity: 'common', chance: 0.85, minQty: 1, maxQty: 2, culinaryBuffZh: '可熬煮燕麦粥或投喂骏马提升亲密度。' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_mustang_tail_horsehair', nameZh: '柔韧骏马长尾鬃', nameEn: 'Mustang Tail Horsehair', category: 'bowstring_and_craft', rarity: 'uncommon', chance: 0.9, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_oakwood_venison_feast'],
    tamingSpec: {
      canTame: true,
      animalHandlingDC: 12,
      acceptedFeeds: ['carrot', 'crisp_mountain_carrot', 'red_apple', 'apple', 'wild_acorn_and_apple', 'feed_honeyed_highland_oats', 'feed_sweet_clover_hay'],
      preferredFeedNameZh: '农庄脆胡萝卜或红苹果',
      unlockedMountId: 'mount_wild_mustang',
      compatibleSystemMountId: 'mount_morningstar_warhorse',
      unlockedPackBeastId: null,
    },
    peacefulInteraction: {
      preferredFeedId: 'crisp_mountain_carrot',
      preferredFeedNameZh: '农庄脆胡萝卜与红苹果',
      animalSpeechZh: '「嘶律律！这颗红苹果真清甜，跨上我的背吧，整片冲积平原没有比我更快的风！」',
      hiddenCacheTitleZh: '野马群踏出的溪畔甘泉草滩',
      hiddenCacheLoot: [
        { itemId: 'feed_honeyed_highland_oats', nameZh: '蜜渍高地燕麦', qty: 2 },
      ],
    },
  }),

  meadow_donkey: Object.freeze({
    creatureId: 'meadow_donkey',
    nameZh: '毛驴',
    nameEn: 'Meadow Dorsal-Cross Donkey',
    ecologicalRole: 'herbivore',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['windmill_terraced_fields', 'emerald_druid_grove', 'highland_meadow'],
    nativeMacroTerrains: ['plains', 'hills'],
    xpReward: 50,
    ingredients: [
      { itemId: 'ing_crisp_meadow_carrot', nameZh: '草甸甜胡萝卜', nameEn: 'Meadow Sweet Carrot', category: 'cooking_veg', rarity: 'common', chance: 0.9, minQty: 1, maxQty: 3, culinaryBuffZh: '农庄炖肉与投喂毛驴皆宜。' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_sturdy_hemp_halter', nameZh: '结实麻编驴缰绳', nameEn: 'Sturdy Hemp Halter', category: 'utility_gear', rarity: 'common', chance: 0.75, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: ['comm_camp_stew_ingredients'],
    tamingSpec: {
      canTame: true,
      animalHandlingDC: 10,
      acceptedFeeds: ['carrot', 'crisp_mountain_carrot', 'red_apple', 'apple', 'sweet_clover_bundle', 'feed_sweet_clover_hay', 'toasted_barley_crumbs'],
      preferredFeedNameZh: '农庄胡萝卜或甜苜蓿草',
      unlockedMountId: 'mount_meadow_donkey',
      compatibleSystemMountId: 'mount_copperanvil_battle_ram',
      unlockedPackBeastId: 'pack_meadow_donkey',
      carryCapacityBonusKg: 95,
    },
    peacefulInteraction: {
      preferredFeedId: 'crisp_mountain_carrot',
      preferredFeedNameZh: '农庄脆甜胡萝卜',
      animalSpeechZh: '「嗯啊！只要每天有两根胡萝卜，不管多沉的行囊和矿石我都能稳稳替你们驮着走遍山丘！」',
      hiddenCacheTitleZh: '长耳毛驴熟识的古道歇脚草棚藏袋',
      hiddenCacheLoot: [
        { itemId: 'ing_saffron_spice_pouch', nameZh: '行商遗落的香料包', qty: 2 },
      ],
    },
  }),

  pasture_wool_sheep: Object.freeze({
    creatureId: 'pasture_wool_sheep',
    nameZh: '牧场绵羊',
    nameEn: 'Rolling-Meadow Wool Sheep',
    ecologicalRole: 'herbivore',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['windmill_terraced_fields', 'highland_meadow'],
    nativeMacroTerrains: ['plains', 'hills'],
    xpReward: 30,
    ingredients: [
      { itemId: 'ing_highland_mutton_rack', nameZh: '鲜嫩草饲羔羊排', nameEn: 'Pasture Lamb Rack', category: 'cooking_meat', rarity: 'uncommon', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '炙烤后奶香浓郁，恢复体力。' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_cloud_soft_fleece', nameZh: '蓬松云绒羊毛团', nameEn: 'Cloud-Soft Sheep Wool', category: 'tailoring', rarity: 'common', chance: 1.0, minQty: 1, maxQty: 3 },
    ],
    guildCommissionIds: ['comm_tailor_winter_furs'],
    peacefulInteraction: {
      preferredFeedId: 'sweet_clover_bundle',
      preferredFeedNameZh: '鲜嫩三叶草束',
      animalSpeechZh: '「咩咩……跟着花斑牧羊犬走就不会迷路，草坡石圈旁边长着一丛白蘑菇呢。」',
      hiddenCacheTitleZh: '绵羊群吃草围出的白蘑菇圈',
      hiddenCacheLoot: [
        { itemId: 'ing_golden_chanterelle', nameZh: '草甸奶油蘑菇', qty: 3 },
      ],
    },
  }),

  shepherd_collie_dog: Object.freeze({
    creatureId: 'shepherd_collie_dog',
    nameZh: '牧羊犬',
    nameEn: 'Meadow Shepherd Collie',
    ecologicalRole: 'companion_herder',
    temperament: 'gentle_colossus',
    nativeBiomes: ['windmill_terraced_fields', 'highland_meadow'],
    nativeMacroTerrains: ['plains', 'hills'],
    xpReward: 45,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_brass_shepherd_whistle', nameZh: '牧羊铜哨', nameEn: 'Brass Shepherd Whistle', category: 'charm', rarity: 'uncommon', chance: 0.65, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'feed_prime_venison_jerky',
      preferredFeedNameZh: '熏肉干条',
      animalSpeechZh: '「汪！羊群一只是也没少！北边岔路口的矮灌木后面刚才有地精斥候鬼鬼祟祟埋了个铁匣子！」',
      hiddenCacheTitleZh: '巡牧犬嗅出的路畔秘密铁匣',
      hiddenCacheLoot: [
        { itemId: 'loot_ancient_silver_coins', nameZh: '古银币小袋', qty: 2 },
      ],
    },
  }),

  coastal_seagull: Object.freeze({
    creatureId: 'coastal_seagull',
    nameZh: '海岸海鸥',
    nameEn: 'Sea-Cliff Soaring Gull & Gannet',
    ecologicalRole: 'waterfowl',
    temperament: 'skittish_waterfowl',
    nativeBiomes: ['shipwreck_river_cove'],
    nativeMacroTerrains: ['ocean'],
    xpReward: 25,
    ingredients: [
      { itemId: 'ing_fresh_shoal_silverfish', nameZh: '海鸥衔来的近海银丁鱼', nameEn: 'Coastal Silver Sardine', category: 'cooking_seafood', rarity: 'common', chance: 0.9, minQty: 1, maxQty: 3, culinaryBuffZh: '海盐香煎风味鲜甜。' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_sea_wind_primary_plume', nameZh: '海风雪白飞羽', nameEn: 'Saltwind White Pinion', category: 'fletching', rarity: 'common', chance: 0.9, minQty: 1, maxQty: 3 },
    ],
    guildCommissionIds: ['comm_ranger_arrow_fletching'],
    peacefulInteraction: {
      preferredFeedId: 'small_river_shrimp',
      preferredFeedNameZh: '鲜海虾与面包碎',
      animalSpeechZh: '「咿呀！退潮后的海蚀崖礁石缝里卡着一只亮闪闪的航海罗盘匣！」',
      hiddenCacheTitleZh: '海鸥俯冲指引的潮间礁石沉船匣',
      hiddenCacheLoot: [
        { itemId: 'loot_river_moon_pearl', nameZh: '南海潮汐珍珠', qty: 2 },
      ],
    },
  }),

  beach_sand_crab: Object.freeze({
    creatureId: 'beach_sand_crab',
    nameZh: '沙蟹',
    nameEn: 'Golden-Shoal Beach Sand Crab',
    ecologicalRole: 'crustacean',
    temperament: 'territorial_crustacean',
    nativeBiomes: ['shipwreck_river_cove'],
    nativeMacroTerrains: ['ocean'],
    xpReward: 35,
    ingredients: [
      { itemId: 'ing_giant_crab_claw_meat', nameZh: '金沙鲜甜海蟹肉', nameEn: 'Sweet Beach Crab Meat', category: 'cooking_seafood', rarity: 'uncommon', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '可熬制海鲜浓汤。' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_coral_crab_shell', nameZh: '珊瑚橙海蟹壳', nameEn: 'Coral Sand-Crab Carapace', category: 'alchemy', rarity: 'common', chance: 0.85, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_greyhaven_crab_banquet'],
    peacefulInteraction: null,
  }),

  offshore_leaping_dolphin: Object.freeze({
    creatureId: 'offshore_leaping_dolphin',
    nameZh: '海豚',
    nameEn: 'Offshore Wave-Leaping Dolphin',
    ecologicalRole: 'aquatic_fish',
    temperament: 'aquatic_school',
    nativeBiomes: ['shipwreck_river_cove'],
    nativeMacroTerrains: ['ocean'],
    xpReward: 65,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'loot_river_moon_pearl', nameZh: '海豚赠予的深海明珠', nameEn: 'Deep-Sea Lustrous Pearl', category: 'treasure', rarity: 'rare', chance: 0.9, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: ['comm_angler_guild_survey'],
    peacefulInteraction: {
      preferredFeedId: 'ing_fresh_shoal_silverfish',
      preferredFeedNameZh: '鲜活银鱼',
      animalSpeechZh: '「咔哒啾啾！顺着碧波海流往西南暗礁望去，沉船桅杆下有古代水手留下的金银箱！」',
      hiddenCacheTitleZh: '跃波海豚顶上浅滩的浪花宝匣',
      hiddenCacheLoot: [
        { itemId: 'loot_river_moon_pearl', nameZh: '深海浪花明珠', qty: 2 },
      ],
    },
  }),

  plateau_woolly_yak: Object.freeze({
    creatureId: 'plateau_woolly_yak',
    nameZh: '高原长毛牦牛',
    nameEn: 'Tectonic-Plateau Woolly Yak',
    ecologicalRole: 'herbivore',
    temperament: 'cliff_herbivore',
    nativeBiomes: ['sandstone_wind_arches', 'alpine_snow_ridge', 'basalt_hex_cliffs'],
    nativeMacroTerrains: ['plateau', 'snow_mountain'],
    xpReward: 135,
    ingredients: [
      { itemId: 'ing_plateau_yak_butter_cut', nameZh: '高原雪花牦牛腩', nameEn: 'Plateau Marbled Yak Brisket', category: 'cooking_meat', rarity: 'rare', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '慢炖【高原酥油牦牛肉汤】：极寒免疫，体质与力量检定 +2。' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_yak_winter_shag_pelt', nameZh: '御寒牦牛厚长绒皮', nameEn: 'Thick Plateau Yak Pelt', category: 'leatherworking', rarity: 'rare', chance: 0.92, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_frost_expedition_rations'],
    tamingSpec: {
      canTame: true,
      animalHandlingDC: 11,
      acceptedFeeds: ['rock_salt_crystal', 'feed_sweet_clover_hay', 'feed_honeyed_highland_oats', 'carrot', 'crisp_mountain_carrot'],
      preferredFeedNameZh: '天然岩盐块或高地牧草',
      unlockedMountId: 'mount_plateau_woolly_yak',
      compatibleSystemMountId: 'mount_copperanvil_battle_ram',
      unlockedPackBeastId: 'pack_plateau_woolly_yak',
      carryCapacityBonusKg: 150,
    },
    peacefulInteraction: {
      preferredFeedId: 'rock_salt_crystal',
      preferredFeedNameZh: '天然岩盐块',
      animalSpeechZh: '「哞……高原风大路险，只要给点岩盐舔舔，再陡的断层石阶我也能驮着你们稳步爬上去。」',
      hiddenCacheTitleZh: '牦牛群避风岩壁下的盐晶矿袋',
      hiddenCacheLoot: [
        { itemId: 'ing_cliff_rock_salt', nameZh: '高崖雪花岩盐', qty: 4 },
      ],
    },
  }),

  wild_cliff_griffon: Object.freeze({
    creatureId: 'wild_cliff_griffon',
    nameZh: '高崖筑巢野生狮鹫',
    nameEn: 'High-Peak Nesting Wild Griffon',
    ecologicalRole: 'apex_predator',
    temperament: 'cliff_herbivore',
    nativeBiomes: ['alpine_snow_ridge', 'basalt_hex_cliffs', 'karst_cascade_pillars'],
    nativeMacroTerrains: ['high_mountain', 'snow_mountain'],
    xpReward: 460,
    ingredients: [
      { itemId: 'ing_griffon_royal_breast_cut', nameZh: '高崖狮鹫精肉排', nameEn: 'Cliff Griffon Prime Cut', category: 'cooking_apex_meat', rarity: 'epic', chance: 0.9, minQty: 1, maxQty: 2, culinaryBuffZh: '跳跃与高空耐力大幅强化。' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_griffon_storm_pinion', nameZh: '孤峰狮鹫巡风金翎', nameEn: 'High-Peak Griffon Pinion', category: 'masterwork_fletching', rarity: 'epic', chance: 1.0, minQty: 2, maxQty: 3 },
    ],
    guildCommissionIds: ['comm_high_crag_griffon_bounty'],
    tamingSpec: {
      canTame: true,
      animalHandlingDC: 14,
      acceptedFeeds: ['venison', 'ing_prime_venison_tenderloin', 'feed_prime_venison_jerky', 'ing_marbled_boar_ribs', 'meat', 'dried_salmon_strip'],
      preferredFeedNameZh: '鲜嫩鹿里脊或霜岭精熏鹿肉干',
      unlockedMountId: 'mount_royal_sky_griffon',
      compatibleSystemMountId: 'mount_royal_sky_griffon',
      unlockedPackBeastId: null,
      canFly: true,
    },
    peacefulInteraction: {
      preferredFeedId: 'ing_prime_venison_tenderloin',
      preferredFeedNameZh: '鲜嫩鹿里脊',
      animalSpeechZh: '「唳——！有胆魄攀上孤峰向我献上鲜鹿肉的勇者，我愿收拢双翼，载你直上云霄浮岛！」',
      hiddenCacheTitleZh: '高崖狮鹫鹰巢中的星铁秘藏',
      hiddenCacheLoot: [
        { itemId: 'mat_pure_mithril_ore', nameZh: '纯耀秘银原矿', qty: 2 },
      ],
    },
  }),

  highland_hunting_falcon: Object.freeze({
    creatureId: 'highland_hunting_falcon',
    nameZh: '游隼',
    nameEn: 'Highland Sky-Scout Falcon',
    ecologicalRole: 'forager',
    temperament: 'skittish_waterfowl',
    nativeBiomes: ['basalt_hex_cliffs', 'sandstone_wind_arches', 'highland_meadow'],
    nativeMacroTerrains: ['plateau', 'high_mountain'],
    xpReward: 55,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_falcon_razor_plume', nameZh: '猎隼破风剑翎', nameEn: 'Falcon Razor Pinion', category: 'fletching', rarity: 'rare', chance: 1.0, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_ranger_arrow_fletching'],
    guidingSpec: {
      canGuide: true,
      acceptedFeeds: ['dried_salmon_strip', 'feed_prime_venison_jerky', 'venison', 'ing_prime_venison_tenderloin', 'meat'],
      preferredFeedNameZh: '风干鲑鱼条或熏鹿肉干',
      highlightTypes: ['rare_ore_vein', 'secret_realm_chest', 'rare_truffle_patch'],
    },
    peacefulInteraction: {
      preferredFeedId: 'dried_salmon_strip',
      preferredFeedNameZh: '风干鲑鱼条',
      animalSpeechZh: '「唳！我从百丈高空俯瞰得一清二楚——东侧断崖石隙裸露着秘银富矿脉，崖底还藏着古遗迹秘宝箱！」',
      hiddenCacheTitleZh: '高原猎隼高空锁定的秘银矿脉与古宝箱',
      hiddenCacheLoot: [
        { itemId: 'mat_pure_mithril_ore', nameZh: '纯耀秘银原矿', qty: 2 },
        { itemId: 'loot_mimic_hoard_gold_pouch', nameZh: '秘境遗宝金币袋', qty: 1 },
      ],
    },
  }),

  glacial_mammoth_calf: Object.freeze({
    creatureId: 'glacial_mammoth_calf',
    nameZh: '小猛犸象',
    nameEn: 'Glacial Tundra Woolly Mammoth Calf',
    ecologicalRole: 'herbivore',
    temperament: 'gentle_colossus',
    nativeBiomes: ['alpine_snow_ridge'],
    nativeMacroTerrains: ['snow_mountain'],
    xpReward: 150,
    ingredients: [
      { itemId: 'ing_frost_prime_roast', nameZh: '极寒厚脂兽排', nameEn: 'Glacial Prime Cut', category: 'cooking_meat', rarity: 'rare', chance: 0.9, minQty: 1, maxQty: 2, culinaryBuffZh: '极寒雪山长途跋涉御寒珍馐。' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_woolly_mammoth_fleece', nameZh: '冰原猛犸暖绒厚毛', nameEn: 'Woolly Mammoth Winter Fur', category: 'tailoring', rarity: 'rare', chance: 1.0, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_tailor_winter_furs'],
    peacefulInteraction: {
      preferredFeedId: 'crisp_mountain_carrot',
      preferredFeedNameZh: '脆甜高山胡萝卜与红苹果',
      animalSpeechZh: '「啪呜！雪坡松树根底下被我用鼻子拱开了一簇千年冰晶雪绒花，送给你暖身子！」',
      hiddenCacheTitleZh: '猛犸幼象长鼻拱开的冰晶灵草窝',
      hiddenCacheLoot: [
        { itemId: 'herb_frostbloom_edelweiss', nameZh: '霜脊冰晶雪绒花', qty: 3 },
      ],
    },
  }),

  magma_salamander: Object.freeze({
    creatureId: 'magma_salamander',
    nameZh: '熔岩火蜥蜴',
    nameEn: 'Caldera Magma Salamander',
    ecologicalRole: 'apex_predator',
    temperament: 'hostile_patrol',
    nativeBiomes: ['obsidian_fumarole_rift'],
    nativeMacroTerrains: ['volcano'],
    xpReward: 240,
    ingredients: [
      { itemId: 'ing_ruby_flame_spice_jelly', nameZh: '火蜥蜴炽热辛香髓', nameEn: 'Salamander Magma Marrow', category: 'cooking_jrpg_spice', rarity: 'rare', chance: 0.88, minQty: 1, maxQty: 2, culinaryBuffZh: '烹制火山辛辣炖锅，火焰抗性大幅提升。' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_salamander_flame_gland', nameZh: '熔岩火蜥焰囊腺', nameEn: 'Magma Flame Gland', category: 'alchemy_and_enchanting', rarity: 'rare', chance: 0.95, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_rift_elemental_cores'],
    peacefulInteraction: null,
  }),

  obsidian_lava_scorpion: Object.freeze({
    creatureId: 'obsidian_lava_scorpion',
    nameZh: '黑曜甲壳熔岩巨蝎',
    nameEn: 'Obsidian-Carapace Lava Scorpion',
    ecologicalRole: 'crustacean',
    temperament: 'territorial_crustacean',
    nativeBiomes: ['obsidian_fumarole_rift'],
    nativeMacroTerrains: ['volcano'],
    xpReward: 340,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_obsidian_scorpion_carapace', nameZh: '镜面黑曜巨蝎重甲片', nameEn: 'Mirror-Obsidian Carapace', category: 'armor_crafting', rarity: 'epic', chance: 0.95, minQty: 1, maxQty: 2 },
      { itemId: 'mat_magma_stinger_barb', nameZh: '白炽熔岩毒针尾刺', nameEn: 'Incandescent Lava Stinger', category: 'weapon_smithing', rarity: 'epic', chance: 0.8, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: ['comm_rift_elemental_cores'],
    peacefulInteraction: null,
  }),

  cinderwing_fire_crow: Object.freeze({
    creatureId: 'cinderwing_fire_crow',
    nameZh: '烬翼火鸦',
    nameEn: 'Cinderwing Volcanic Fire-Crow',
    ecologicalRole: 'forager',
    temperament: 'hostile_patrol',
    nativeBiomes: ['obsidian_fumarole_rift'],
    nativeMacroTerrains: ['volcano'],
    xpReward: 95,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_ember_spark_feather', nameZh: '不灭余烬火鸦翎', nameEn: 'Ember-Spark Crow Pinion', category: 'fletching_and_alchemy', rarity: 'rare', chance: 0.92, minQty: 1, maxQty: 3 },
    ],
    guildCommissionIds: ['comm_rift_elemental_cores'],
    peacefulInteraction: null,
  }),

  marsh_giant_crocodile: Object.freeze({
    creatureId: 'marsh_giant_crocodile',
    nameZh: '鳄鱼',
    nameEn: 'Mire-Armored Giant Crocodile',
    ecologicalRole: 'apex_predator',
    temperament: 'hostile_patrol',
    nativeBiomes: ['willow_reed_marsh'],
    nativeMacroTerrains: ['lake'],
    xpReward: 290,
    ingredients: [
      { itemId: 'ing_crocodile_tail_steak', nameZh: '胶质弹牙巨鳄尾排', nameEn: 'Prime Crocodile Tail Steak', category: 'cooking_meat', rarity: 'rare', chance: 0.92, minQty: 1, maxQty: 2, culinaryBuffZh: '炭烤巨鳄尾排：水中呼吸与强酸毒雾抗性提升。' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_armored_croc_osteoderm', nameZh: '沼泽巨鳄骨板重鳞皮', nameEn: 'Armored Crocodile Hide', category: 'armor_crafting', rarity: 'rare', chance: 0.95, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_harbor_shoal_clearance'],
    peacefulInteraction: null,
  }),

  venom_mist_lizard: Object.freeze({
    creatureId: 'venom_mist_lizard',
    nameZh: '毒雾颈褶蜥蜴',
    nameEn: 'Venom-Mist Frilled Bog Lizard',
    ecologicalRole: 'forager',
    temperament: 'hostile_patrol',
    nativeBiomes: ['willow_reed_marsh', 'myconid_sinkhole'],
    nativeMacroTerrains: ['lake'],
    xpReward: 175,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_bioluminescent_venom_frill', nameZh: '荧光毒雾蜥颈褶膜', nameEn: 'Bioluminescent Venom Frill', category: 'alchemy', rarity: 'rare', chance: 0.9, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_harbor_shoal_clearance'],
    peacefulInteraction: null,
  }),

  goblin_warg_raider: Object.freeze({
    creatureId: 'goblin_warg_raider',
    nameZh: '赤牙地精座狼骑手兽',
    nameEn: 'Crimson-Fang Goblin Warg Raider',
    ecologicalRole: 'hostile_legion_beast',
    temperament: 'hostile_patrol',
    hostileFactionId: 'crimson_fang_goblin_territory',
    nativeBiomes: ['sandstone_wind_arches', 'broken_badlands'],
    nativeMacroTerrains: ['hills', 'plateau'],
    xpReward: 320,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_crimson_fang_warg_harness', nameZh: '赤牙铁刺座狼战具', nameEn: 'Crimson-Fang Spiked Harness', category: 'war_trophy', rarity: 'rare', chance: 0.92, minQty: 1, maxQty: 1 },
      { itemId: 'loot_raider_plunder_pouch', nameZh: '劫掠狼骑赃物钱袋', nameEn: 'Raider Plunder Coin Pouch', category: 'treasure_currency', rarity: 'uncommon', chance: 0.85, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_high_crag_griffon_bounty'],
    peacefulInteraction: null,
  }),

  skeletal_dreadsteed: Object.freeze({
    creatureId: 'skeletal_dreadsteed',
    nameZh: '亡灵天灾骸骨战马',
    nameEn: 'Undead Scourge Skeletal Dreadsteed',
    ecologicalRole: 'hostile_legion_beast',
    temperament: 'hostile_patrol',
    hostileFactionId: 'undead_scourge_barrow_territory',
    nativeBiomes: ['sunken_marsh_ruins', 'willow_reed_marsh'],
    nativeMacroTerrains: ['hills', 'lake'],
    xpReward: 360,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_soulfire_steed_barding', nameZh: '冥火残破黑铁马铠', nameEn: 'Soulfire Dreadsteed Barding', category: 'necrotic_smithing', rarity: 'epic', chance: 0.88, minQty: 1, maxQty: 1 },
      { itemId: 'mat_barrow_ectoplasm_core', nameZh: '古冢幽青魂火核', nameEn: 'Barrow Soulfire Core', category: 'alchemy_and_enchanting', rarity: 'rare', chance: 0.9, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_ruin_mimic_clearance'],
    peacefulInteraction: null,
  }),

  carrion_plague_hound: Object.freeze({
    creatureId: 'carrion_plague_hound',
    nameZh: '天灾腐尸猎犬',
    nameEn: 'Scourge Carrion Plague-Hound',
    ecologicalRole: 'hostile_legion_beast',
    temperament: 'hostile_patrol',
    hostileFactionId: 'undead_scourge_barrow_territory',
    nativeBiomes: ['sunken_marsh_ruins', 'willow_reed_marsh'],
    nativeMacroTerrains: ['hills', 'lake'],
    xpReward: 220,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_plague_bone_fang', nameZh: '腐尸猎犬白骨毒牙', nameEn: 'Plague-Hound Bone Fang', category: 'alchemy', rarity: 'uncommon', chance: 0.9, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_ruin_mimic_clearance'],
    peacefulInteraction: null,
  }),

  abyssal_hellhound: Object.freeze({
    creatureId: 'abyssal_hellhound',
    nameZh: '烬冠教团深渊猎魔犬',
    nameEn: 'Cinder-Crown Cult Abyssal Hellhound',
    ecologicalRole: 'hostile_legion_beast',
    temperament: 'hostile_patrol',
    hostileFactionId: 'cinder_crown_cult_territory',
    nativeBiomes: ['obsidian_fumarole_rift', 'abyssal_crag'],
    nativeMacroTerrains: ['volcano'],
    xpReward: 390,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_cinder_cult_obsidian_collar', nameZh: '烬冠黑曜锁魔项圈', nameEn: 'Cinder-Cult Obsidian Collar', category: 'war_trophy', rarity: 'epic', chance: 0.9, minQty: 1, maxQty: 1 },
      { itemId: 'mat_hellhound_infernal_heart', nameZh: '深渊猎魔犬硫火之心', nameEn: 'Hellhound Infernal Heart', category: 'alchemy_and_enchanting', rarity: 'epic', chance: 0.85, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: ['comm_rift_elemental_cores'],
    peacefulInteraction: null,
  }),

  ice_troll: Object.freeze({
    creatureId: 'ice_troll',
    nameZh: '霜骸冰原雪巨魔',
    nameEn: 'Frostbone Glacial Ice Troll',
    ecologicalRole: 'hostile_legion_beast',
    temperament: 'hostile_patrol',
    hostileFactionId: 'frostbone_troll_glacier_territory',
    nativeBiomes: ['alpine_snow_ridge'],
    nativeMacroTerrains: ['snow_mountain'],
    xpReward: 620,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_frostbone_regenerating_marrow', nameZh: '霜骸雪巨魔寒冰再生髓', nameEn: 'Frostbone Troll Marrow', category: 'alchemy_and_enchanting', rarity: 'epic', chance: 0.95, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_frostridge_wolf_pack_hunt'],
    peacefulInteraction: null,
  }),

  giant_phase_spider: Object.freeze({
    creatureId: 'giant_phase_spider',
    nameZh: '幽暗裂隙相位巨蛛',
    nameEn: 'Underdark Rift Phase Spider',
    ecologicalRole: 'hostile_legion_beast',
    temperament: 'hostile_patrol',
    hostileFactionId: 'mire_shadow_blight_territory',
    nativeBiomes: ['myconid_sinkhole', 'willow_reed_marsh'],
    nativeMacroTerrains: ['lake', 'hills'],
    xpReward: 320,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_ethereal_phase_silk', nameZh: '以太幽光蛛丝束', nameEn: 'Ethereal Phase-Spider Silk', category: 'tailoring_and_enchanting', rarity: 'epic', chance: 0.95, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_ruin_mimic_clearance'],
    peacefulInteraction: null,
  }),

  bactrian_pack_camel: Object.freeze({
    creatureId: 'bactrian_pack_camel',
    nameZh: '荒原双峰行商驮驼',
    nameEn: 'Steppe Caravan Bactrian Pack-Camel',
    ecologicalRole: 'tameable_pack_beast',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['sandstone_wind_arches', 'windmill_terraced_fields', 'dragon_fossil_wastes'],
    nativeMacroTerrains: ['plateau', 'plains'],
    xpReward: 90,
    tamingSpec: Object.freeze({
      canTame: true,
      canHire: true,
      hireCostGold: 45,
      animalHandlingDC: 11,
      acceptedFeeds: ['carrot', 'crisp_mountain_carrot', 'apple', 'wild_acorn_and_apple', 'alfalfa', 'salt', 'oats', 'hay'],
      preferredFeedNameZh: '脆甜胡萝卜或牧草盐砖',
      unlockedMountId: 'mount_steppe_bactrian_camel',
      compatibleSystemMountId: 'mount_steppe_bactrian_camel',
      unlockedPackBeastId: 'pack_bactrian_caravan_camel',
      carryCapacityBonusKg: 105,
      canFly: false,
    }),
    ingredients: [
      { itemId: 'ing_steppe_camel_milk_cheese', nameZh: '荒原醇厚驼奶酪', nameEn: 'Steppe Camel-Milk Cheese', category: 'cooking_dairy', rarity: 'uncommon', chance: 0.85, minQty: 1, maxQty: 2, culinaryBuffZh: '长途跋涉耐寒与体力上限 +12' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_bactrian_winter_wool_felt', nameZh: '双峰驼厚绒防风毡', nameEn: 'Bactrian Winter Camel-Wool Felt', category: 'tailoring', rarity: 'rare', chance: 0.90, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'crisp_mountain_carrot',
      preferredFeedNameZh: '脆甜胡萝卜或牧草盐砖',
      animalSpeechZh: '「呼噜……只要备齐胡萝卜与清水，再重的波斯织毯与矿石行囊我也能稳稳驮过断层荒原。」',
      hiddenCacheTitleZh: '行商驼队埋藏的荒原补给铜匣',
      hiddenCacheLoot: [
        { itemId: 'ing_saffron_spice_pouch', nameZh: '金华藏红花香料袋', qty: 2 },
        { itemId: 'crisp_mountain_carrot', nameZh: '农庄脆甜胡萝卜', qty: 3 },
      ],
    },
  }),

  steppe_hunting_falcon: Object.freeze({
    creatureId: 'steppe_hunting_falcon',
    nameZh: '猎隼',
    nameEn: 'Steppe Nomad Hunting Saker Falcon',
    ecologicalRole: 'scout_guide_raptor',
    temperament: 'aerial_soarer',
    nativeBiomes: ['sandstone_wind_arches', 'basalt_hex_cliffs'],
    nativeMacroTerrains: ['plateau', 'plains', 'high_mountain'],
    xpReward: 75,
    guidingSpec: Object.freeze({
      canGuide: true,
      scoutRadiusM: 180,
      acceptedFeeds: ['meat', 'jerky', 'feed_prime_venison_jerky', 'venison', 'boar', 'mutton', 'fish'],
      preferredFeedNameZh: '风干肉条或鲜肉片',
      highlightsNodes: ['secret_realm_chest', 'rare_ore_vein', 'ambusher_outpost'],
    }),
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_steppe_saker_wind_pinion', nameZh: '苍风游牧猎隼长翎', nameEn: 'Steppe Saker Wind Pinion', category: 'fletching', rarity: 'rare', chance: 0.90, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'feed_prime_venison_jerky',
      preferredFeedNameZh: '风干肉条',
      animalSpeechZh: '「唳——！高空顺风百八十步之内，岩缝矿脉、遗落秘匣与草丛伏兵皆逃不过我的金瞳！」',
      hiddenCacheTitleZh: '游牧猎隼盘旋锁定的高原秘匣',
      hiddenCacheLoot: [
        { itemId: 'mat_pure_mithril_ore', nameZh: '纯耀秘银原矿', qty: 2 },
      ],
    },
  }),

  ancient_moss_treant: Object.freeze({
    creatureId: 'ancient_moss_treant',
    nameZh: '古橡翡翠苔须树人',
    nameEn: 'Druid Grove Ancient Moss-Beard Treant',
    ecologicalRole: 'neutral_enclave_guardian',
    temperament: 'gentle_colossus',
    nativeBiomes: ['emerald_druid_grove'],
    nativeMacroTerrains: ['hills'],
    xpReward: 420,
    sanctuarySpec: Object.freeze({
      canBless: true,
      acceptedHerbs: ['herb', 'saffron', 'moss', 'mushroom', 'truffle', 'acorn', 'berry', 'flower'],
      preferredHerbNameZh: '林间草药或金华藏红花',
      buffId: 'buff_druid_natures_sanctuary',
      buffNameZh: '古橡翡翠自然庇护',
      acBonus: 2,
      regenHpPerTurn: 6,
      poisonResistance: true,
      durationSec: 600,
    }),
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_amber_elder_heartwood', nameZh: '千年琥珀古橡心木', nameEn: 'Millennial Amber Heartwood', category: 'crafting_wood', rarity: 'epic', chance: 0.95, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'ing_saffron_spice_pouch',
      preferredFeedNameZh: '林间芬芳草药',
      animalSpeechZh: '「愿古橡年轮与晨露青苔护佑旅人……收下这缕林环翡翠生机吧。」',
      hiddenCacheTitleZh: '古橡树根托起的琥珀草药匣',
      hiddenCacheLoot: [
        { itemId: 'ing_oakwood_black_truffle', nameZh: '林间黑松露', qty: 2 },
      ],
    },
  }),

  snow_crane: Object.freeze({
    creatureId: 'snow_crane',
    nameZh: '丹顶鹤',
    nameEn: 'Cloud-Peak Cinnabar Snow Crane',
    ecologicalRole: 'neutral_enclave_companion',
    temperament: 'skittish_waterfowl',
    nativeBiomes: ['alpine_snow_ridge', 'travertine_hot_springs'],
    nativeMacroTerrains: ['snow_mountain', 'high_mountain', 'lake'],
    xpReward: 80,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_cloud_crane_snow_plume', nameZh: '云顶仙鹤素白长翎', nameEn: 'Cloud-Crane Snow Plume', category: 'enchanting_and_fletching', rarity: 'rare', chance: 0.88, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'ing_silver_stream_trout',
      preferredFeedNameZh: '清泉银鳟小鱼',
      animalSpeechZh: '「清唳穿云——星穹隐修院石阶之下，冰泉洗净的灵晶正映着星光。」',
      hiddenCacheTitleZh: '雪鹤引路的星穹冰泉遗匣',
      hiddenCacheLoot: [
        { itemId: 'mat_pure_mithril_ore', nameZh: '纯耀秘银原矿', qty: 1 },
      ],
    },
  }),

  clockwork_carrier_beetle: Object.freeze({
    creatureId: 'clockwork_carrier_beetle',
    nameZh: '秘银发条勘探驮甲虫',
    nameEn: 'Mithril Clockwork Expedition Carrier-Beetle',
    ecologicalRole: 'neutral_enclave_construct',
    temperament: 'gentle_colossus',
    nativeBiomes: ['basalt_hex_cliffs', 'myconid_sinkhole'],
    nativeMacroTerrains: ['high_mountain', 'hills', 'plateau'],
    xpReward: 210,
    guidingSpec: Object.freeze({
      canGuide: true,
      scoutRadiusM: 145,
      acceptedFeeds: ['oil', 'gear', 'copper', 'mithril', 'crystal', 'coal'],
      preferredFeedNameZh: '精炼机油或黄铜发条栓',
      highlightsNodes: ['rare_ore_vein', 'ancient_relic_cache'],
    }),
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_antique_brass_escapement_gear', nameZh: '古铜精密擒纵齿轮组', nameEn: 'Antique Brass Escapement Gear', category: 'engineering_and_smithing', rarity: 'rare', chance: 0.92, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'mat_pure_mithril_ore',
      preferredFeedNameZh: '发条润滑晶油',
      animalSpeechZh: '「咔哒、嗡——琥珀透镜光谱谐振完毕，前方岩层深处侦测到高纯度秘银矿脉与古代遗物反应！」',
      hiddenCacheTitleZh: '发条甲虫测绘标定的古遗物勘探箱',
      hiddenCacheLoot: [
        { itemId: 'mat_pure_mithril_ore', nameZh: '纯耀秘银原矿', qty: 2 },
      ],
    },
  }),

  mistfen_giant_salamander: Object.freeze({
    creatureId: 'mistfen_giant_salamander',
    nameZh: '大鲵',
    nameEn: 'Mistfen Feathered-Gill Giant Salamander',
    ecologicalRole: 'neutral_enclave_amphibian',
    temperament: 'gentle_colossus',
    nativeBiomes: ['willow_reed_marsh', 'travertine_hot_springs'],
    nativeMacroTerrains: ['lake', 'river'],
    xpReward: 85,
    alchemicalSpec: Object.freeze({
      canSecreteMucus: true,
      preferredFeedNameZh: '清泉苔虾或水草嫩芽',
      secretedItem: Object.freeze({
        itemId: 'ing_mistfen_salamander_mucus',
        nameZh: '迷雾灵螈炼金凝露粘液',
        nameEn: 'Mistfen Alchemical Salamander Mucus',
        category: 'alchemy_rare',
        rarity: 'epic',
        qty: 2,
      }),
    }),
    ingredients: [
      { itemId: 'ing_mistfen_salamander_mucus', nameZh: '迷雾灵螈炼金凝露粘液', nameEn: 'Mistfen Alchemical Salamander Mucus', category: 'alchemy_rare', rarity: 'epic', chance: 0.90, minQty: 1, maxQty: 2, culinaryBuffZh: '调配高阶抗毒与再生灵药基底' },
    ],
    materialsAndTrophies: [],
    guildCommissionIds: ['comm_jrpg_slime_gelatin_harvest'],
    peacefulInteraction: {
      preferredFeedId: 'ing_emerald_slime_gelatin',
      preferredFeedNameZh: '清泉苔虾',
      animalSpeechZh: '「咕噜……木栈道下的清泉最养外鳃，这些温润凝露便赠予炼金旅人调配秘药吧。」',
      hiddenCacheTitleZh: '草泽炼金栈道水草暗格',
      hiddenCacheLoot: [
        { itemId: 'ing_mistfen_salamander_mucus', nameZh: '迷雾灵螈炼金凝露粘液', qty: 2 },
      ],
    },
  }),

  river_beaver: Object.freeze({
    creatureId: 'river_beaver',
    nameZh: '河狸',
    nameEn: 'Riverbend Dam-Building Timber Beaver',
    ecologicalRole: 'herbivore',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['willow_reed_marsh', 'karst_cascade_pillars'],
    nativeMacroTerrains: ['river', 'lake'],
    xpReward: 40,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_waterproof_beaver_pelt', nameZh: '油亮防水河狸绒皮', nameEn: 'Waterproof Glossy Beaver Pelt', category: 'leatherworking', rarity: 'uncommon', chance: 0.88, minQty: 1, maxQty: 1 },
      { itemId: 'mat_gnawed_ironwood_branch', nameZh: '河狸精啃铁木水坝枝', nameEn: 'Beaver-Chiseled Ironwood Branch', category: 'crafting_wood', rarity: 'common', chance: 0.95, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'wild_acorn_and_apple',
      preferredFeedNameZh: '脆嫩柳芽与红苹果',
      animalSpeechZh: '「咔嚓咔嚓……我们筑起的木水坝底下，冲积着上游漂来的闪亮金砂与老宝箱！」',
      hiddenCacheTitleZh: '河狸木水坝暗槽冲积宝匣',
      hiddenCacheLoot: [
        { itemId: 'loot_mimic_hoard_gold_pouch', nameZh: '溪金砂与古币袋', qty: 1 },
      ],
    },
  }),

  snow_leopard: Object.freeze({
    creatureId: 'snow_leopard',
    nameZh: '雪豹',
    nameEn: 'Northern Crag Rosette Snow Leopard',
    ecologicalRole: 'predator',
    temperament: 'territorial_guardian',
    nativeBiomes: ['alpine_snow_ridge', 'basalt_hex_cliffs'],
    nativeMacroTerrains: ['snow_mountain', 'high_mountain'],
    xpReward: 260,
    ingredients: [
      { itemId: 'ing_lean_highland_game_cut', nameZh: '高岭精瘦野味肉排', nameEn: 'Highland Lean Game Cut', category: 'cooking_meat', rarity: 'uncommon', chance: 0.75, minQty: 1, maxQty: 2, culinaryBuffZh: '敏捷检定与闪避反应 +1' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_rosette_snow_leopard_fur', nameZh: '玫瑰斑银灰雪豹厚裘', nameEn: 'Rosette Silver Snow-Leopard Pelt', category: 'leatherworking_epic', rarity: 'epic', chance: 0.88, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  alpine_marmot: Object.freeze({
    creatureId: 'alpine_marmot',
    nameZh: '旱獭',
    nameEn: 'Alpine Meadow Sentry Marmot',
    ecologicalRole: 'small_herbivore',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['alpine_snow_ridge', 'basalt_hex_cliffs'],
    nativeMacroTerrains: ['high_mountain', 'plateau', 'snow_mountain'],
    xpReward: 35,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_warm_marmot_underfur', nameZh: '高山旱獭暖绒内衬毛', nameEn: 'Warm Alpine Marmot Underfur', category: 'tailoring', rarity: 'common', chance: 0.85, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'crisp_mountain_carrot',
      preferredFeedNameZh: '高山草籽与胡萝卜丁',
      animalSpeechZh: '「啾——！我站在石头上看得清清楚楚，东边岩缝里藏着登山客落下的草药包！」',
      hiddenCacheTitleZh: '旱獭洞口石板下的登山补给包',
      hiddenCacheLoot: [
        { itemId: 'ing_saffron_spice_pouch', nameZh: '高山藏红花药草袋', qty: 1 },
      ],
    },
  }),

  coastal_sea_turtle: Object.freeze({
    creatureId: 'coastal_sea_turtle',
    nameZh: '海龟',
    nameEn: 'Southern Golden-Coast Loggerhead Sea Turtle',
    ecologicalRole: 'gentle_colossus',
    temperament: 'gentle_colossus',
    nativeBiomes: ['shipwreck_river_cove'],
    nativeMacroTerrains: ['ocean'],
    xpReward: 110,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_shed_amber_turtle_scute', nameZh: '自然褪落的古琥珀海龟盾片', nameEn: 'Naturally Shed Amber Sea-Turtle Scute', category: 'shieldcraft', rarity: 'rare', chance: 0.88, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'ing_kelp_seaweed_frond',
      preferredFeedNameZh: '鲜嫩海带芽',
      animalSpeechZh: '「潮起潮落百年……金沙海湾芦苇墩旁埋着远洋商船冲上岸的珍珠匣。」',
      hiddenCacheTitleZh: '海龟沙巢畔的远洋沉船珠匣',
      hiddenCacheLoot: [
        { itemId: 'loot_mimic_hoard_gold_pouch', nameZh: '远洋珍珠古币袋', qty: 1 },
      ],
    },
  }),

  truffle_wild_boar: Object.freeze({
    creatureId: 'truffle_wild_boar',
    nameZh: '林间野猪',
    nameEn: 'Oakwood Truffle-Rooting Tusked Boar',
    ecologicalRole: 'omnivore_forager',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['emerald_druid_grove', 'windmill_terraced_fields'],
    nativeMacroTerrains: ['hills', 'plains'],
    xpReward: 145,
    guidingSpec: Object.freeze({
      canGuide: true,
      scoutRadiusM: 65,
      acceptedFeeds: ['acorn', 'apple', 'wild_acorn_and_apple', 'carrot', 'mushroom', 'corn'],
      preferredFeedNameZh: '甜橡子与红苹果',
      highlightsNodes: ['rare_truffle_patch'],
    }),
    ingredients: [
      { itemId: 'ing_marbled_boar_ribs', nameZh: '霜降橡果野猪肋排', nameEn: 'Acorn-Fed Marbled Boar Ribs', category: 'cooking_meat', rarity: 'uncommon', chance: 0.90, minQty: 1, maxQty: 2, culinaryBuffZh: '体质豁免 +1，负重上限 +15%' },
      { itemId: 'ing_oakwood_black_truffle', nameZh: '林间黑松露', nameEn: 'Oakwood Black Truffle', category: 'cooking_truffle', rarity: 'epic', chance: 0.72, minQty: 1, maxQty: 2, culinaryBuffZh: '全属性料理风味升华，短休额外恢复 +6 HP' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_boar_ivory_tusk', nameZh: '松露野猪弯獠牙', nameEn: 'Truffle Boar Ivory Tusk', category: 'carving', rarity: 'uncommon', chance: 0.85, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_gourmet_black_truffle'],
    peacefulInteraction: {
      preferredFeedId: 'wild_acorn_and_apple',
      preferredFeedNameZh: '甜橡子与野苹果',
      animalSpeechZh: '「哼哼！这株老橡树根须底下香气浓郁，快跟着我的鼻尖把整窝极品黑松露刨出来！」',
      hiddenCacheTitleZh: '拱松露野猪翻出的老橡根黑松露窝',
      hiddenCacheLoot: [
        { itemId: 'ing_oakwood_black_truffle', nameZh: '林间黑松露', qty: 3 },
      ],
    },
  }),

  steppe_saiga_antelope: Object.freeze({
    creatureId: 'steppe_saiga_antelope',
    nameZh: '高鼻羚羊',
    nameEn: 'Steppe Migratory Ring-Horned Saiga Antelope',
    ecologicalRole: 'herbivore',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['sandstone_wind_arches', 'dragon_fossil_wastes'],
    nativeMacroTerrains: ['plateau', 'plains'],
    xpReward: 70,
    ingredients: [
      { itemId: 'ing_prime_venison_tenderloin', nameZh: '高原鲜嫩羚里脊', nameEn: 'Steppe Saiga Tenderloin', category: 'cooking_meat', rarity: 'uncommon', chance: 0.86, minQty: 1, maxQty: 2, culinaryBuffZh: '奔跑速度 +0.8m/s' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_amber_ringed_saiga_horn', nameZh: '温润琥珀环纹羚角', nameEn: 'Amber Ringed Saiga Horn', category: 'alchemy_and_carving', rarity: 'rare', chance: 0.80, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_oakwood_venison_feast'],
    peacefulInteraction: null,
  }),

  forest_badger: Object.freeze({
    creatureId: 'forest_badger',
    nameZh: '花獾',
    nameEn: 'Oakwood Striped Sett Badger',
    ecologicalRole: 'omnivore_forager',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['emerald_druid_grove'],
    nativeMacroTerrains: ['hills', 'plains'],
    xpReward: 65,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_striped_badger_bristle_pelt', nameZh: '黑白条纹花獾韧毛皮', nameEn: 'Striped Badger Bristle Pelt', category: 'leatherworking', rarity: 'uncommon', chance: 0.85, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'wild_acorn_and_apple',
      preferredFeedNameZh: '林间甜浆果与蚯蚓干',
      animalSpeechZh: '「呼哧……树洞深处刚挖到几块发光琥珀与松露，分你一半！」',
      hiddenCacheTitleZh: '花獾地穴口翻出的树根储藏窝',
      hiddenCacheLoot: [
        { itemId: 'ing_oakwood_black_truffle', nameZh: '林间黑松露', qty: 1 },
      ],
    },
  }),

  meadow_ringneck_pheasant: Object.freeze({
    creatureId: 'meadow_ringneck_pheasant',
    nameZh: '雉鸡',
    nameEn: 'Meadow Ochre-Gold Ringneck Pheasant',
    ecologicalRole: 'ground_fowl',
    temperament: 'skittish_waterfowl',
    nativeBiomes: ['windmill_terraced_fields', 'emerald_druid_grove'],
    nativeMacroTerrains: ['plains', 'hills'],
    xpReward: 30,
    ingredients: [
      { itemId: 'ing_meadow_pheasant_breast', nameZh: '草甸肥美环颈雉胸肉', nameEn: 'Meadow Ringneck Pheasant Breast', category: 'cooking_poultry', rarity: 'common', chance: 0.92, minQty: 1, maxQty: 2, culinaryBuffZh: '轻盈步伐，远程命中 +1' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_ochre_barred_pheasant_tail', nameZh: '赭金横斑雉鸡长尾翎', nameEn: 'Ochre Barred Pheasant Tail Feather', category: 'fletching', rarity: 'uncommon', chance: 0.88, minQty: 1, maxQty: 3 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  coastal_pelican: Object.freeze({
    creatureId: 'coastal_pelican',
    nameZh: '鹈鹕',
    nameEn: 'Harbor Pier Ochre-Pouched Pelican',
    ecologicalRole: 'waterfowl',
    temperament: 'skittish_waterfowl',
    nativeBiomes: ['shipwreck_river_cove'],
    nativeMacroTerrains: ['ocean', 'lake'],
    xpReward: 60,
    ingredients: [
      { itemId: 'ing_fresh_coastal_herring', nameZh: '鹈鹕囊藏银海鲱', nameEn: 'Fresh Coastal Silver Herring', category: 'cooking_fish', rarity: 'common', chance: 0.85, minQty: 1, maxQty: 2 },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_saltwind_pelican_pinion', nameZh: '海风宽幅鹈鹕飞羽', nameEn: 'Saltwind Pelican Pinion', category: 'fletching', rarity: 'uncommon', chance: 0.86, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'ing_silver_stream_trout',
      preferredFeedNameZh: '鲜活小银鱼',
      animalSpeechZh: '「咕哒！码头第三根缆桩下面的礁石缝里，卡着水手掉下去的金币匣子呢！」',
      hiddenCacheTitleZh: '木码头礁缝卡住的水手钱匣',
      hiddenCacheLoot: [
        { itemId: 'loot_mimic_hoard_gold_pouch', nameZh: '海港水手银币袋', qty: 1 },
      ],
    },
  }),

  coral_giant_hermit_crab: Object.freeze({
    creatureId: 'coral_giant_hermit_crab',
    nameZh: '寄居蟹',
    nameEn: 'Coastal Spiral-Conch Giant Hermit Crab',
    ecologicalRole: 'riverbank_crustacean',
    temperament: 'territorial_crustacean',
    nativeBiomes: ['shipwreck_river_cove'],
    nativeMacroTerrains: ['ocean'],
    xpReward: 135,
    ingredients: [
      { itemId: 'ing_supreme_snow_crab_roe', nameZh: '甜美海螺寄居蟹膏', nameEn: 'Sweet Conch Hermit-Crab Roe', category: 'cooking_seafood', rarity: 'rare', chance: 0.78, minQty: 1, maxQty: 2, culinaryBuffZh: '火焰与寒冰抗性小幅提升' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_spiral_sandstone_conch_shell', nameZh: '天然砂岩巨型旋螺壳', nameEn: 'Giant Spiral Sandstone Conch', category: 'shieldcraft_and_decor', rarity: 'rare', chance: 0.92, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: ['comm_greyhaven_crab_banquet'],
    peacefulInteraction: null,
  }),

  lake_black_swan: Object.freeze({
    creatureId: 'lake_black_swan',
    nameZh: '黑天鹅',
    nameEn: 'Mirror-Lake Velvet Black Swan',
    ecologicalRole: 'waterfowl',
    temperament: 'skittish_waterfowl',
    nativeBiomes: ['willow_reed_marsh', 'karst_cascade_pillars'],
    nativeMacroTerrains: ['lake', 'river'],
    xpReward: 45,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_velvet_ebony_swan_plume', nameZh: '丝绒炭黑雪边天鹅翎', nameEn: 'Velvet Ebony White-Edged Swan Plume', category: 'tailoring_and_fletching', rarity: 'rare', chance: 0.90, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'crisp_mountain_carrot',
      preferredFeedNameZh: '水草嫩芯与麦粒',
      animalSpeechZh: '「曲颈映清波……芦苇洲浅滩的鹅卵石下沉着一枚古老银戒。」',
      hiddenCacheTitleZh: '明镜湖芦苇浅滩遗落银匣',
      hiddenCacheLoot: [
        { itemId: 'loot_mimic_hoard_gold_pouch', nameZh: '湖畔古银币袋', qty: 1 },
      ],
    },
  }),

  obsidian_basilisk: Object.freeze({
    creatureId: 'obsidian_basilisk',
    nameZh: '活火山玄武岩六足黑曜巨蜥',
    nameEn: 'Caldera Hexapod Basalt-Obsidian Basilisk',
    ecologicalRole: 'volcanic_predator',
    temperament: 'territorial_guardian',
    nativeBiomes: ['obsidian_fumarole_rift'],
    nativeMacroTerrains: ['volcano'],
    xpReward: 380,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_basalt_hexapod_scale_plate', nameZh: '六足黑曜巨蜥玄武重鳞', nameEn: 'Hexapod Basalt-Basilisk Scale Plate', category: 'smithing_armor', rarity: 'epic', chance: 0.94, minQty: 1, maxQty: 2 },
      { itemId: 'mat_amber_petrifying_gland', nameZh: '暗琥珀晶化凝视腺体', nameEn: 'Amber Crystallizing Basilisk Gland', category: 'alchemy_rare', rarity: 'epic', chance: 0.76, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  ash_cinder_vulture: Object.freeze({
    creatureId: 'ash_cinder_vulture',
    nameZh: '秃鹫',
    nameEn: 'Volcanic Thermal Ash-Cinder Vulture',
    ecologicalRole: 'aerial_scavenger',
    temperament: 'aerial_soarer',
    nativeBiomes: ['obsidian_fumarole_rift', 'dragon_fossil_wastes'],
    nativeMacroTerrains: ['volcano', 'plateau'],
    xpReward: 85,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_thermal_vulture_broad_pinion', nameZh: '耐热炭褐秃鹫宽飞羽', nameEn: 'Thermal Ash-Vulture Broad Pinion', category: 'fletching', rarity: 'uncommon', chance: 0.90, minQty: 1, maxQty: 3 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  swamp_snapping_turtle: Object.freeze({
    creatureId: 'swamp_snapping_turtle',
    nameZh: '鳄龟',
    nameEn: 'Mire Three-Keeled Spiked Snapping Turtle',
    ecologicalRole: 'amphibious_predator',
    temperament: 'territorial_guardian',
    nativeBiomes: ['willow_reed_marsh'],
    nativeMacroTerrains: ['lake', 'river'],
    xpReward: 230,
    ingredients: [
      { itemId: 'ing_mire_turtle_herbal_broth_meat', nameZh: '古泽鳄龟滋补裙边肉', nameEn: 'Mire Snapper Gelatinous Rim-Meat', category: 'cooking_seafood', rarity: 'rare', chance: 0.85, minQty: 1, maxQty: 2, culinaryBuffZh: '护甲韧性与毒素豁免 +1' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_spiked_three_keel_carapace', nameZh: '三棱锯齿泥炭鳄龟甲', nameEn: 'Three-Keeled Spiked Peat Carapace', category: 'shieldcraft', rarity: 'rare', chance: 0.90, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  cavern_crystal_stag_beetle: Object.freeze({
    creatureId: 'cavern_crystal_stag_beetle',
    nameZh: '山丘矿晶锹甲虫',
    nameEn: 'Hillside Smoky-Quartz Stag Beetle',
    ecologicalRole: 'mineral_insect',
    temperament: 'territorial_crustacean',
    nativeBiomes: ['myconid_sinkhole', 'basalt_hex_cliffs'],
    nativeMacroTerrains: ['hills', 'high_mountain'],
    xpReward: 165,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_smoky_quartz_beetle_elytra', nameZh: '烟琥珀矿晶锹甲鞘翅', nameEn: 'Smoky-Quartz Stag-Beetle Elytra', category: 'smithing_and_enchanting', rarity: 'rare', chance: 0.92, minQty: 1, maxQty: 2 },
      { itemId: 'mat_pure_mithril_ore', nameZh: '伴生秘银矿晶碎块', nameEn: 'Symbiotic Mithril Crystal Shard', category: 'smithing', rarity: 'epic', chance: 0.48, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: ['comm_rare_metal_slime_bounty'],
    peacefulInteraction: null,
  }),

  frost_musk_ox: Object.freeze({
    creatureId: 'frost_musk_ox',
    nameZh: '麝牛',
    nameEn: 'Far-North Tundra Qiviut Musk-Ox',
    ecologicalRole: 'herbivore',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['alpine_snow_ridge'],
    nativeMacroTerrains: ['snow_mountain', 'plateau'],
    xpReward: 240,
    ingredients: [
      { itemId: 'ing_tundra_musk_ox_brisket', nameZh: '极北厚脂麝牛胸肉', nameEn: 'Tundra Marbled Musk-Ox Brisket', category: 'cooking_meat', rarity: 'rare', chance: 0.90, minQty: 1, maxQty: 2, culinaryBuffZh: '严寒免疫，生命上限临时 +14' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_arctic_qiviut_royal_fleece', nameZh: '极北麝牛御寒底绒', nameEn: 'Arctic Qiviut Under-Fleece', category: 'tailoring_epic', rarity: 'epic', chance: 0.92, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'crisp_mountain_carrot',
      preferredFeedNameZh: '苔原干草与胡萝卜',
      animalSpeechZh: '「哞——暴风雪来临时我们会结成铁角圆阵护住幼崽，岩石背风处有先民留下的火绒箱。」',
      hiddenCacheTitleZh: '麝牛防风岩壁下的极北补给箱',
      hiddenCacheLoot: [
        { itemId: 'feed_prime_venison_jerky', nameZh: '霜岭精熏鹿肉干', qty: 2 },
      ],
    },
  }),

  dune_fennec_fox: Object.freeze({
    creatureId: 'dune_fennec_fox',
    nameZh: '耳廓狐',
    nameEn: 'Coastal Sand-Dune Radar-Eared Fennec Fox',
    ecologicalRole: 'small_forager',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['shipwreck_river_cove', 'sandstone_wind_arches'],
    nativeMacroTerrains: ['ocean', 'plains', 'plateau'],
    xpReward: 40,
    guidingSpec: Object.freeze({
      canGuide: true,
      scoutRadiusM: 90,
      acceptedFeeds: ['jerky', 'berry', 'apple', 'egg', 'crab'],
      preferredFeedNameZh: '甜浆果或蟹肉干',
      highlightsNodes: ['secret_realm_chest'],
    }),
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_sand_gold_fennec_tuft', nameZh: '奶油沙金灵狐绒毛束', nameEn: 'Cream-Sand Fennec Fur Tuft', category: 'tailoring', rarity: 'uncommon', chance: 0.84, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'wild_acorn_and_apple',
      preferredFeedNameZh: '海滩甜果与肉干',
      animalSpeechZh: '「嘤嘤！我的大耳朵听见沙丘背风坡下埋着海盗藏起来的古金币罐子！」',
      hiddenCacheTitleZh: '大耳沙狐听音寻获的沙丘藏宝罐',
      hiddenCacheLoot: [
        { itemId: 'loot_mimic_hoard_gold_pouch', nameZh: '海岸沙丘古金币袋', qty: 1 },
      ],
    },
  }),

  riverbank_otter: Object.freeze({
    creatureId: 'riverbank_otter',
    nameZh: '水獭',
    nameEn: 'Clearwater Pebble-Clutching River Otter',
    ecologicalRole: 'small_forager',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['karst_cascade_pillars', 'willow_reed_marsh'],
    nativeMacroTerrains: ['river', 'lake'],
    xpReward: 40,
    ingredients: [
      { itemId: 'ing_silver_stream_trout', nameZh: '水獭捕捞的清溪银鳟', nameEn: 'Otter-Caught Stream Trout', category: 'cooking_fish', rarity: 'common', chance: 0.88, minQty: 1, maxQty: 2 },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_polished_otter_river_pearl', nameZh: '水獭抱石敲出的河蚌珍珠', nameEn: 'Otter-Cracked Freshwater Pearl', category: 'jewelry_and_enchanting', rarity: 'rare', chance: 0.72, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'ing_silver_stream_trout',
      preferredFeedNameZh: '鲜嫩小河鱼',
      animalSpeechZh: '「吱吱！这块圆石头是我最宝贝的开蚌锤，送你两颗刚敲出来的河蚌明珠！」',
      hiddenCacheTitleZh: '水獭卵石窝里的河蚌珍珠堆',
      hiddenCacheLoot: [
        { itemId: 'mat_polished_otter_river_pearl', nameZh: '水獭抱石敲出的河蚌珍珠', qty: 2 },
      ],
    },
  }),

  // --- Legacy Stronghold / Dungeon-Threshold & Wilderness Guardians (18) ---
  owlbear: Object.freeze({
    creatureId: 'owlbear',
    nameZh: '巨爪枭熊',
    nameEn: 'Primeval Greatclaw Owlbear',
    ecologicalRole: 'apex_predator',
    temperament: 'territorial_guardian',
    nativeBiomes: ['emerald_druid_grove'],
    nativeMacroTerrains: ['hills', 'plains'],
    xpReward: 450,
    ingredients: [
      { itemId: 'ing_owlbear_breast_steak', nameZh: '枭熊厚切胸排肉', nameEn: 'Owlbear Prime Breast Steak', category: 'cooking_apex_meat', rarity: 'epic', chance: 0.92, minQty: 1, maxQty: 2, culinaryBuffZh: '炙烤枭熊胸排：力量与威吓检定 +2，生命上限临时 +14。' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_owlbear_hooked_beak_plume', nameZh: '枭熊铁钩喙与斑纹厚羽', nameEn: 'Owlbear Beak & Barred Plume', category: 'armor_crafting', rarity: 'epic', chance: 0.95, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_high_crag_griffon_bounty'],
    peacefulInteraction: null,
  }),

  dire_wolf: Object.freeze({
    creatureId: 'dire_wolf',
    nameZh: '恐狼',
    nameEn: 'Timberland Dire Wolf',
    ecologicalRole: 'predator',
    temperament: 'hostile_patrol',
    nativeBiomes: ['emerald_druid_grove', 'sandstone_wind_arches'],
    nativeMacroTerrains: ['hills', 'plateau', 'plains'],
    xpReward: 220,
    ingredients: [
      { itemId: 'ing_spiced_game_sausage_cut', nameZh: '荒原精瘦猎兽腱肉', nameEn: 'Lean Dire-Game Cut', category: 'cooking_meat', rarity: 'uncommon', chance: 0.8, minQty: 1, maxQty: 2, culinaryBuffZh: '可熏制远征猎人耐饥肉肠。' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_dire_wolf_alpha_pelt', nameZh: '恐狼苍灰厚背皮', nameEn: 'Dire Wolf Alpha Pelt', category: 'leatherworking', rarity: 'rare', chance: 0.95, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  myconid_sovereign: Object.freeze({
    creatureId: 'myconid_sovereign',
    nameZh: '幽窟蕈人君主',
    nameEn: 'Grotto Myconid Sovereign',
    ecologicalRole: 'neutral_enclave_guardian',
    temperament: 'gentle_colossus',
    nativeBiomes: ['myconid_sinkhole'],
    nativeMacroTerrains: ['hills', 'lake'],
    xpReward: 480,
    ingredients: [
      { itemId: 'ing_ancient_mossback_lumishroom', nameZh: '蕈王馈赠的共鸣荧光灵蕈', nameEn: 'Sovereign Rapport Lumishroom', category: 'cooking_truffle', rarity: 'epic', chance: 0.88, minQty: 1, maxQty: 2, culinaryBuffZh: '感知豁免 +2，获得心灵共鸣清明视野。' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_sovereign_rapport_spore_vial', nameZh: '金色宁神共鸣孢粉瓶', nameEn: 'Golden Rapport Spore Vial', category: 'alchemy_rare', rarity: 'epic', chance: 0.92, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'glowing_bog_fern',
      preferredFeedNameZh: '温润泉苔与安神红茶露',
      animalSpeechZh: '「孢子随呼吸起落……迷宫三层花房的曼德拉草在子夜无人惊扰时，唱的是四声部摇篮曲。」',
      hiddenCacheTitleZh: '蕈人君主共享的荧光菌床秘匣',
      hiddenCacheLoot: [
        { itemId: 'ing_ancient_mossback_lumishroom', nameZh: '共鸣荧光灵蕈', qty: 2 },
      ],
    },
  }),

  myconid_sprout: Object.freeze({
    creatureId: 'myconid_sprout',
    nameZh: '荧光小蕈人幼体',
    nameEn: 'Bioluminescent Myconid Sprout',
    ecologicalRole: 'neutral_enclave_companion',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['myconid_sinkhole', 'emerald_druid_grove'],
    nativeMacroTerrains: ['hills', 'lake'],
    xpReward: 65,
    ingredients: [
      { itemId: 'ing_golden_chanterelle', nameZh: '蕈洞伴生金鸡油菌', nameEn: 'Grotto Symbiotic Chanterelle', category: 'cooking_truffle', rarity: 'uncommon', chance: 0.9, minQty: 1, maxQty: 2, culinaryBuffZh: '炖汤鲜香清甜。' },
    ],
    materialsAndTrophies: [],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'glowing_bog_fern',
      preferredFeedNameZh: '清泉露珠与腐殖苔叶',
      animalSpeechZh: '「噗呼……大石头后面长着好几朵会走路的圆伞表亲呢！」',
      hiddenCacheTitleZh: '小蕈人指点的苔石伴生菌窝',
      hiddenCacheLoot: [
        { itemId: 'ing_golden_chanterelle', nameZh: '金秋鸡油菌', qty: 3 },
      ],
    },
  }),

  spectator_beholder: Object.freeze({
    creatureId: 'spectator_beholder',
    nameZh: '古遗迹守望眼魔',
    nameEn: 'Arcane Vault Glassback Sentinel',
    ecologicalRole: 'dungeon_threshold_sentinel',
    temperament: 'territorial_guardian',
    nativeBiomes: ['myconid_sinkhole', 'dragon_fossil_wastes'],
    nativeMacroTerrains: ['hills', 'plateau', 'high_mountain'],
    xpReward: 390,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_spectator_refraction_lens', nameZh: '折魔水晶复眼晶状体', nameEn: 'Spell-Refraction Eye Lens', category: 'alchemy_and_enchanting', rarity: 'epic', chance: 0.92, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: ['comm_ruin_mimic_clearance'],
    peacefulInteraction: null,
  }),

  quicksilver_golem: Object.freeze({
    creatureId: 'quicksilver_golem',
    nameZh: '秘银水银魔像守卫',
    nameEn: 'Ancient Quicksilver Sentinel Golem',
    ecologicalRole: 'dungeon_threshold_sentinel',
    temperament: 'territorial_guardian',
    nativeBiomes: ['basalt_hex_cliffs', 'dragon_fossil_wastes'],
    nativeMacroTerrains: ['high_mountain', 'plateau'],
    xpReward: 680,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_pure_mithril_ore', nameZh: '纯耀秘银原矿', nameEn: 'Pure Radiant Mithril Ore', category: 'masterwork_smithing', rarity: 'epic', chance: 0.95, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_rare_metal_slime_bounty'],
    peacefulInteraction: null,
  }),

  gnoll_fang_lord: Object.freeze({
    creatureId: 'gnoll_fang_lord',
    nameZh: '荒原豺狼人血牙督军',
    nameEn: 'Badlands Gnoll Fang-Lord',
    ecologicalRole: 'hostile_legion_beast',
    temperament: 'hostile_patrol',
    hostileFactionId: 'crimson_fang_goblin_territory',
    nativeBiomes: ['sandstone_wind_arches'],
    nativeMacroTerrains: ['plateau', 'hills'],
    xpReward: 340,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'loot_raider_plunder_pouch', nameZh: '血牙劫掠战利钱袋', nameEn: 'Fang-Lord Plunder Pouch', category: 'treasure_currency', rarity: 'rare', chance: 0.9, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  bugbear_chieftain: Object.freeze({
    creatureId: 'bugbear_chieftain',
    nameZh: '荆棘关卡熊地精酋长',
    nameEn: 'Ironthorn Bugbear Chieftain',
    ecologicalRole: 'hostile_legion_beast',
    temperament: 'hostile_patrol',
    hostileFactionId: 'crimson_fang_goblin_territory',
    nativeBiomes: ['sandstone_wind_arches'],
    nativeMacroTerrains: ['hills', 'plateau'],
    xpReward: 380,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_spiked_morningstar_head', nameZh: '重锻晨星铁锤头', nameEn: 'Forged Spiked Morningstar Head', category: 'weapon_smithing', rarity: 'rare', chance: 0.9, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  duergar_hammerer: Object.freeze({
    creatureId: 'duergar_hammerer',
    nameZh: '灰矮人熔炉重锤卫',
    nameEn: 'Duergar Foundry Hammerer',
    ecologicalRole: 'dungeon_threshold_sentinel',
    temperament: 'territorial_guardian',
    nativeBiomes: ['basalt_hex_cliffs', 'obsidian_fumarole_rift'],
    nativeMacroTerrains: ['high_mountain', 'volcano', 'hills'],
    xpReward: 360,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_duergar_darksteel_ingot', nameZh: '灰矮人地热黑钢锭', nameEn: 'Duergar Darksteel Ingot', category: 'smithing', rarity: 'rare', chance: 0.92, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  drow_shadowblade: Object.freeze({
    creatureId: 'drow_shadowblade',
    nameZh: '幽暗地域卓尔影刃斥候',
    nameEn: 'Underdark Drow Shadowblade Scout',
    ecologicalRole: 'dungeon_threshold_sentinel',
    temperament: 'hostile_patrol',
    nativeBiomes: ['myconid_sinkhole'],
    nativeMacroTerrains: ['hills', 'high_mountain'],
    xpReward: 350,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_ethereal_phase_silk', nameZh: '卓尔暗影蛛丝斗篷布', nameEn: 'Drow Shadow-Silk Weave', category: 'tailoring_and_enchanting', rarity: 'epic', chance: 0.88, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  wight_death_knight: Object.freeze({
    creatureId: 'wight_death_knight',
    nameZh: '碎颅古冢尸妖死骑',
    nameEn: 'Shattered-Barrow Wight Death-Knight',
    ecologicalRole: 'hostile_legion_beast',
    temperament: 'hostile_patrol',
    hostileFactionId: 'undead_scourge_barrow_territory',
    nativeBiomes: ['willow_reed_marsh'],
    nativeMacroTerrains: ['hills', 'lake', 'plains'],
    xpReward: 440,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_barrow_ectoplasm_core', nameZh: '古冢寒霜魂火晶核', nameEn: 'Barrow Wight Soulfire Core', category: 'alchemy_and_enchanting', rarity: 'epic', chance: 0.92, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  swamp_hag: Object.freeze({
    creatureId: 'swamp_hag',
    nameZh: '幽沼熬药鬼婆',
    nameEn: 'Mistfen Cauldron Swamp Hag',
    ecologicalRole: 'hostile_legion_beast',
    temperament: 'territorial_guardian',
    hostileFactionId: 'mire_shadow_blight_territory',
    nativeBiomes: ['willow_reed_marsh'],
    nativeMacroTerrains: ['lake', 'hills'],
    xpReward: 410,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_hag_bog_witch_tonic', nameZh: '沼泽鬼婆秘藏解石化草露', nameEn: 'Bog-Witch De-Petrifying Tonic', category: 'alchemy_rare', rarity: 'epic', chance: 0.88, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  inquisitor_justiciar: Object.freeze({
    creatureId: 'inquisitor_justiciar',
    nameZh: '异端审判庭铁甲裁决官',
    nameEn: 'Iron-Gaol Inquisitor Justiciar',
    ecologicalRole: 'dungeon_threshold_sentinel',
    temperament: 'territorial_guardian',
    nativeBiomes: ['windmill_terraced_fields', 'basalt_hex_cliffs'],
    nativeMacroTerrains: ['plains', 'hills', 'plateau'],
    xpReward: 430,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'loot_ancient_silver_coins', nameZh: '审判庭封存纹章银币袋', nameEn: 'Inquisitor Sealed Silver Pouch', category: 'treasure_currency', rarity: 'rare', chance: 0.9, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  blackwake_corsair: Object.freeze({
    creatureId: 'blackwake_corsair',
    nameZh: '黑帆暗湾海盗掠袭者',
    nameEn: 'Blackwake Smuggler Cove Corsair',
    ecologicalRole: 'hostile_legion_beast',
    temperament: 'hostile_patrol',
    hostileFactionId: 'mire_shadow_blight_territory',
    nativeBiomes: ['shipwreck_river_cove'],
    nativeMacroTerrains: ['ocean', 'river'],
    xpReward: 295,
    ingredients: [
      { itemId: 'ing_saffron_spice_pouch', nameZh: '黑帆走私远洋香料包', nameEn: 'Smuggled Maritime Spice Pouch', category: 'cooking_jrpg_spice', rarity: 'rare', chance: 0.82, minQty: 1, maxQty: 2, culinaryBuffZh: '提鲜去腥，全队料理增益持续时间延长 25%。' },
    ],
    materialsAndTrophies: [
      { itemId: 'loot_mimic_hoard_gold_pouch', nameZh: '海盗私藏海贸金币袋', nameEn: 'Corsair Sea-Trade Gold Pouch', category: 'treasure_currency', rarity: 'rare', chance: 0.9, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  bronze_wyrmling: Object.freeze({
    creatureId: 'bronze_wyrmling',
    nameZh: '海崖风暴青铜幼龙',
    nameEn: 'Sea-Cliff Storm Bronze Wyrmling',
    ecologicalRole: 'neutral_enclave_guardian',
    temperament: 'gentle_colossus',
    nativeBiomes: ['shipwreck_river_cove', 'basalt_hex_cliffs'],
    nativeMacroTerrains: ['ocean', 'high_mountain'],
    xpReward: 520,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_shed_bronze_dragonscale', nameZh: '青铜幼龙自然蜕落的雷纹鳞', nameEn: 'Shed Storm-Bronze Dragonscale', category: 'smithing_legendary', rarity: 'epic', chance: 0.92, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'ing_rainbow_trout_fillet',
      preferredFeedNameZh: '肥美海鲑与闪亮古银币',
      animalSpeechZh: '「嗷呜！黑帆海盗不敢靠近我守护的灯塔礁，退潮岩洞里有我捡到的雷击秘银块！」',
      hiddenCacheTitleZh: '青铜幼龙守护的海蚀崖秘银巢',
      hiddenCacheLoot: [
        { itemId: 'mat_pure_mithril_ore', nameZh: '纯耀秘银原矿', qty: 2 },
      ],
    },
  }),

  red_wyrmling: Object.freeze({
    creatureId: 'red_wyrmling',
    nameZh: '熔岩裂谷赤红幼龙',
    nameEn: 'Caldera Rift Red Wyrmling',
    ecologicalRole: 'apex_predator',
    temperament: 'hostile_patrol',
    nativeBiomes: ['obsidian_fumarole_rift'],
    nativeMacroTerrains: ['volcano'],
    xpReward: 640,
    ingredients: [
      { itemId: 'ing_draconic_ember_marrow', nameZh: '炙热幼龙浓汤髓骨', nameEn: 'Wyrmling Ember Soup-Marrow', category: 'cooking_legendary', rarity: 'epic', chance: 0.88, minQty: 1, maxQty: 2, culinaryBuffZh: '火焰抗性与力量豁免 +2。' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_elder_crimson_dragonscale', nameZh: '炽红幼龙胸鳞片', nameEn: 'Crimson Wyrmling Scale', category: 'smithing_legendary', rarity: 'epic', chance: 0.95, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_rift_elemental_cores'],
    peacefulInteraction: null,
  }),

  treant_guardian: Object.freeze({
    creatureId: 'treant_guardian',
    nameZh: '森海古树精魂守卫',
    nameEn: 'Primeval Canopy Treant Guardian',
    ecologicalRole: 'neutral_enclave_guardian',
    temperament: 'gentle_colossus',
    nativeBiomes: ['emerald_druid_grove'],
    nativeMacroTerrains: ['hills'],
    xpReward: 680,
    ingredients: [
      { itemId: 'ing_oakwood_black_truffle', nameZh: '古树伴生极品黑松露', nameEn: 'Elder-Root Black Truffle', category: 'cooking_truffle', rarity: 'epic', chance: 0.9, minQty: 1, maxQty: 2, culinaryBuffZh: '短休额外恢复 +8 HP。' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_amber_elder_heartwood', nameZh: '千年琥珀古橡心木', nameEn: 'Millennial Amber Heartwood', category: 'crafting_wood', rarity: 'epic', chance: 0.95, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_druid_mossback_symbiosis'],
    peacefulInteraction: {
      preferredFeedId: 'herb_silverleaf_sprig',
      preferredFeedNameZh: '林泉晨露与草药花束',
      animalSpeechZh: '「林荫之下万物共生……树根石窝里结着甘甜黑松露，愿旅人不伤幼苗。」',
      hiddenCacheTitleZh: '古树精魂开启的树洞松露匣',
      hiddenCacheLoot: [
        { itemId: 'ing_oakwood_black_truffle', nameZh: '林间黑松露', qty: 2 },
      ],
    },
  }),

  obsidian_avatar: Object.freeze({
    creatureId: 'obsidian_avatar',
    nameZh: '烬冠黑曜熔核化身',
    nameEn: 'Cinder-Crown Obsidian Avatar',
    ecologicalRole: 'apex_predator',
    temperament: 'territorial_guardian',
    hostileFactionId: 'cinder_crown_cult_territory',
    nativeBiomes: ['obsidian_fumarole_rift'],
    nativeMacroTerrains: ['volcano'],
    xpReward: 980,
    ingredients: [],
    materialsAndTrophies: [
      { itemId: 'mat_titan_rune_furnace_core', nameZh: '烬冠黑曜熔炉大魔核', nameEn: 'Obsidian Avatar Furnace Core', category: 'enchanting', rarity: 'legendary', chance: 1.0, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: ['comm_rift_elemental_cores'],
    peacefulInteraction: null,
  }),

  // --- V18 18 Classic Isekai & Delicious-in-Dungeon Monsters / Creatures ---
  gelatinous_mana_slime: Object.freeze({
    creatureId: 'gelatinous_mana_slime',
    nameZh: '异界魔核凝胶史莱姆',
    nameEn: 'Gelatinous Mana-Core Slime',
    ecologicalRole: 'jrpg_slime',
    temperament: 'bouncy_curious_monster',
    nativeBiomes: ['windmill_terraced_fields', 'emerald_druid_grove', 'karst_cascade_pillars'],
    nativeMacroTerrains: ['plains', 'hills', 'river'],
    xpReward: 75,
    manaStoneGrade: 'E',
    sagaThreadId: 'saga_09_slime_aqueduct_purification_project',
    ingredients: [
      { itemId: 'ing_dried_slime_gelatin_strips', nameZh: '晾干史莱姆凝胶粉条', nameEn: 'Dried Slime Gelatin Strips', category: 'cooking_dungeon_meshi', rarity: 'uncommon', chance: 1.0, minQty: 1, maxQty: 3, culinaryBuffZh: '烹制《地下食材手册》招牌【大蝎走路菇史莱姆宽粉锅】：全队毒素与酸蚀抗性提升，恢复 2d6+4 生命！' },
      { itemId: 'item_purified_spring_water', nameZh: '史莱姆滤净甘泉水', nameEn: 'Slime-Purified Sweet Spring Water', category: 'cooking_liquid', rarity: 'common', chance: 0.9, minQty: 1, maxQty: 2, culinaryBuffZh: '任何汤锅料理品质提升一阶，解除轻度疲劳。' },
    ],
    materialsAndTrophies: [
      { itemId: 'mana_stone_grade_e_slime_core', nameZh: '澄净凝胶八面小魔石(E级)', nameEn: 'Octahedral Slime Mana-Core (Grade E)', category: 'mana_stone', rarity: 'uncommon', chance: 0.95, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: ['comm_jrpg_slime_gelatin_harvest'],
    peacefulInteraction: {
      preferredFeedId: 'apple_peel_and_bran',
      preferredFeedNameZh: '削下的苹果皮与烤麦麸',
      animalSpeechZh: '「噗噜、咕噜……果皮与麦麸已被净水凝胶迅速分解，凝结出澄澈甘泉与柔韧无酸的凝胶粉条片！」',
      hiddenCacheTitleZh: '净水史莱姆滤出的溪渠古银币窝',
      hiddenCacheLoot: [
        { itemId: 'ing_dried_slime_gelatin_strips', nameZh: '晾干史莱姆凝胶粉条', qty: 2 },
        { itemId: 'item_purified_spring_water', nameZh: '史莱姆滤净甘泉水', qty: 2 },
      ],
    },
  }),

  walking_shriek_mushroom: Object.freeze({
    creatureId: 'walking_shriek_mushroom',
    nameZh: '阔伞走路菇',
    nameEn: 'Broad-Cap Walking Shriek Mushroom',
    ecologicalRole: 'isekai_forage_flora',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['emerald_druid_grove', 'myconid_sinkhole'],
    nativeMacroTerrains: ['hills', 'plains'],
    xpReward: 55,
    manaStoneGrade: 'F',
    sagaThreadId: 'saga_01_golden_country_chef',
    ingredients: [
      { itemId: 'ing_walking_mushroom_cap_steak', nameZh: '阔伞走路菇厚切伞盖', nameEn: 'Walking Mushroom Thick Cap Steak', category: 'cooking_dungeon_meshi', rarity: 'common', chance: 1.0, minQty: 1, maxQty: 3, culinaryBuffZh: '烹制【炭烤黄油阔伞走路菇排】：短休恢复量 +1d8，体质检定 +1。' },
    ],
    materialsAndTrophies: [
      { itemId: 'seed_homestead_walking_mushroom_spores', nameZh: '可移栽走路菇活性孢子菌种', nameEn: 'Transplantable Walking-Mushroom Spores', category: 'homestead_seed', rarity: 'rare', chance: 0.85, minQty: 1, maxQty: 2 },
      { itemId: 'mana_stone_grade_f_spore_shard', nameZh: '微光孢子碎魔晶(F级)', nameEn: 'Spore Mana Shard (Grade F)', category: 'mana_stone', rarity: 'common', chance: 0.8, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: ['comm_camp_stew_ingredients'],
    peacefulInteraction: {
      preferredFeedId: 'compost_oak_leaf',
      preferredFeedNameZh: '潮湿橡叶腐殖土',
      animalSpeechZh: '「噗叽、啪嗒……小短根脚欢快地原地踏步，抖落下几撮可在向阳农庄菌圃移栽的饱满孢子粉！」',
      hiddenCacheTitleZh: '走路菇家族歇脚树桩下的松露窝',
      hiddenCacheLoot: [
        { itemId: 'seed_homestead_walking_mushroom_spores', nameZh: '可移栽走路菇活性孢子菌种', qty: 2 },
        { itemId: 'ing_walking_mushroom_cap_steak', nameZh: '阔伞走路菇厚切伞盖', qty: 2 },
      ],
    },
  }),

  treasure_chest_mimic: Object.freeze({
    creatureId: 'treasure_chest_mimic',
    nameZh: '寄居蟹宝箱怪',
    nameEn: 'Hermit-Crab Treasure Chest Mimic',
    ecologicalRole: 'ambush_mimic',
    temperament: 'ambush_predator',
    nativeBiomes: ['sandstone_wind_arches', 'myconid_sinkhole', 'dragon_fossil_wastes', 'basalt_hex_cliffs'],
    nativeMacroTerrains: ['plateau', 'high_mountain', 'hills'],
    xpReward: 285,
    manaStoneGrade: 'C',
    sagaThreadId: 'saga_01_golden_country_chef',
    ingredients: [
      { itemId: 'ing_mimic_chela_crab_meat', nameZh: '宝箱怪雪白巨螯蟹肉', nameEn: 'Hermit-Mimic Sweet Chela Crab Meat', category: 'cooking_dungeon_meshi', rarity: 'epic', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '烹制《地下食材手册》【盐水清蒸宝箱怪巨螯配蒜香黄油】：全队察觉与解除陷阱检定 +3，最大生命值 +14！' },
    ],
    materialsAndTrophies: [
      { itemId: 'mana_stone_grade_c_mimic_prism', nameZh: '赤甲拟态棱魔石(C级)', nameEn: 'Crimson-Shell Mimic Mana Stone (Grade C)', category: 'mana_stone', rarity: 'rare', chance: 0.95, minQty: 1, maxQty: 1 },
      { itemId: 'loot_mimic_hoard_gold_pouch', nameZh: '宝箱底垫壳古金币袋', nameEn: 'Mimic Shell-Bed Gold Pouch', category: 'treasure_currency', rarity: 'rare', chance: 0.9, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: ['comm_ruin_mimic_clearance', 'comm_greyhaven_crab_banquet'],
    peacefulInteraction: null,
  }),

  screaming_mandrake: Object.freeze({
    creatureId: 'screaming_mandrake',
    nameZh: '尖叫曼德拉草',
    nameEn: 'Screaming Mandrake Tuber',
    ecologicalRole: 'isekai_forage_flora',
    temperament: 'buried_mandrake_flora',
    nativeBiomes: ['emerald_druid_grove', 'willow_reed_marsh', 'myconid_sinkhole'],
    nativeMacroTerrains: ['hills', 'plains', 'lake'],
    xpReward: 110,
    manaStoneGrade: 'D',
    sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
    ingredients: [
      { itemId: 'ing_mandrake_plump_tuber_root', nameZh: '去毒甜脆曼德拉肥厚块根', nameEn: 'Detoxified Plump Mandrake Tuber', category: 'cooking_dungeon_meshi', rarity: 'rare', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '烹制【曼德拉草块根大蒜浓汤 / 鹰身女妖巨蛋欧姆饭】：恢复 1 个二环法术位，免疫魅惑与精神震荡！' },
    ],
    materialsAndTrophies: [
      { itemId: 'mana_stone_grade_d_mandrake', nameZh: '催眠草灵棱魔石(D级)', nameEn: 'Soporific Mandrake Mana Stone (Grade D)', category: 'mana_stone', rarity: 'uncommon', chance: 0.95, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  colonial_living_armor: Object.freeze({
    creatureId: 'colonial_living_armor',
    nameZh: '群生软体活动铠甲',
    nameEn: 'Colonial Mollusk Living Armor',
    ecologicalRole: 'dungeon_threshold_sentinel',
    temperament: 'territorial_guardian',
    nativeBiomes: ['basalt_hex_cliffs', 'myconid_sinkhole', 'dragon_fossil_wastes'],
    nativeMacroTerrains: ['hills', 'high_mountain', 'plateau'],
    xpReward: 340,
    manaStoneGrade: 'B',
    sagaThreadId: 'saga_01_golden_country_chef',
    ingredients: [
      { itemId: 'ing_living_armor_abalone_muscle', nameZh: '活动铠甲鲜弹软体贝柱肉', nameEn: 'Living-Armor Plump Mollusk Adductor', category: 'cooking_dungeon_meshi', rarity: 'epic', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '烹制《地下食材手册》【蒜香黄油铁板炙烤铠甲贝肉 / 铠甲酒蒸蛤蜊】：护甲 AC +1，物理钝击抗性提升！' },
    ],
    materialsAndTrophies: [
      { itemId: 'mana_stone_grade_b_colonial_pearl', nameZh: '群生琥珀贝核魔石(B级)', nameEn: 'Colonial Mollusk Pearl Mana Stone (Grade B)', category: 'mana_stone', rarity: 'epic', chance: 0.92, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  basilisk_cockatrice: Object.freeze({
    creatureId: 'basilisk_cockatrice',
    nameZh: '石化鸡蛇兽',
    nameEn: 'Petrifying Serpent-Tailed Cockatrice',
    ecologicalRole: 'predator',
    temperament: 'territorial_guardian',
    nativeBiomes: ['basalt_hex_cliffs', 'sandstone_wind_arches', 'dragon_fossil_wastes'],
    nativeMacroTerrains: ['high_mountain', 'plateau'],
    xpReward: 330,
    manaStoneGrade: 'B',
    sagaThreadId: 'saga_01_golden_country_chef',
    ingredients: [
      { itemId: 'ing_cockatrice_poultry_serpent_cut', nameZh: '鸡蛇兽双味胸脯与蛇尾段', nameEn: 'Cockatrice Breast & Serpent Fillet', category: 'cooking_dungeon_meshi', rarity: 'rare', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '烹制【曼德拉草酱汁炖鸡蛇兽亲子锅】：免疫石化凝视，体质豁免 +2！' },
    ],
    materialsAndTrophies: [
      { itemId: 'mana_stone_grade_b_cockatrice_amber', nameZh: '凝视金瞳魔石(B级)', nameEn: 'Petrifying Golden-Eye Mana Stone (Grade B)', category: 'mana_stone', rarity: 'epic', chance: 0.9, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  giant_dungeon_scorpion: Object.freeze({
    creatureId: 'giant_dungeon_scorpion',
    nameZh: '迷宫黑曜大蝎子',
    nameEn: 'Obsidian Giant Dungeon Scorpion',
    ecologicalRole: 'crustacean',
    temperament: 'territorial_crustacean',
    nativeBiomes: ['sandstone_wind_arches', 'basalt_hex_cliffs', 'obsidian_fumarole_rift'],
    nativeMacroTerrains: ['plateau', 'high_mountain', 'volcano'],
    xpReward: 270,
    manaStoneGrade: 'C',
    sagaThreadId: 'saga_01_golden_country_chef',
    ingredients: [
      { itemId: 'ing_dungeon_scorpion_broth_chela', nameZh: '迷宫大蝎高汤壳髓与雪白螯肉', nameEn: 'Dungeon Scorpion Broth-Shell & Chela Meat', category: 'cooking_dungeon_meshi', rarity: 'rare', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '熬制《地下食材手册》第一道经典【大蝎子走路菇史莱姆火锅】：全队生命恢复 +18，毒素豁免获得优势！' },
    ],
    materialsAndTrophies: [
      { itemId: 'mana_stone_grade_c_scorpion_stinger', nameZh: '琥珀毒晶魔石(C级)', nameEn: 'Amber Stinger Mana Stone (Grade C)', category: 'mana_stone', rarity: 'rare', chance: 0.92, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  kelpie_water_steed: Object.freeze({
    creatureId: 'kelpie_water_steed',
    nameZh: '水栖凯尔派藻鬃魔马',
    nameEn: 'Shoal-Treading Kelp-Mane Kelpie',
    ecologicalRole: 'amphibious_predator',
    temperament: 'shoal_kelpie_steed',
    nativeBiomes: ['willow_reed_marsh', 'karst_cascade_pillars', 'river_gorge'],
    nativeMacroTerrains: ['river', 'lake'],
    xpReward: 320,
    manaStoneGrade: 'B',
    sagaThreadId: 'saga_01_golden_country_chef',
    ingredients: [
      { itemId: 'ing_kelpie_umami_kelp_mane', nameZh: '凯尔派鲜美昆布海藻鬃', nameEn: 'Kelpie Umami Dashi Kelp-Mane', category: 'cooking_dungeon_meshi', rarity: 'rare', chance: 1.0, minQty: 1, maxQty: 3, culinaryBuffZh: '熬制高汤灵魂昆布底或炼制水中呼吸滑润油脂膏：涉水移动无视阻力，感知 +2。' },
    ],
    materialsAndTrophies: [
      { itemId: 'mana_stone_grade_b_kelpie_pearl', nameZh: '碧涛磷光水魔石(B级)', nameEn: 'Phosphorescent Tidal Mana Stone (Grade B)', category: 'mana_stone', rarity: 'epic', chance: 0.9, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'ing_silver_stream_trout',
      preferredFeedNameZh: '清溪鲜银鳟与岩盐',
      animalSpeechZh: '「嘶鸣如潮……浅滩鹅卵石不湿马蹄，这束吸饱灵泉的昆布藻鬃便分予知晓水性的旅人熬汤吧。」',
      hiddenCacheTitleZh: '凯尔派踏水浅滩的昆布珍珠窝',
      hiddenCacheLoot: [
        { itemId: 'ing_kelpie_umami_kelp_mane', nameZh: '凯尔派鲜美昆布海藻鬃', qty: 2 },
        { itemId: 'loot_river_moon_pearl', nameZh: '河湾莹月珍珠', qty: 1 },
      ],
    },
  }),

  barometz_plant_lamb: Object.freeze({
    creatureId: 'barometz_plant_lamb',
    nameZh: '植物羊巴罗梅茨果荚',
    nameEn: 'Barometz Vegetable-Lamb Pod',
    ecologicalRole: 'isekai_forage_flora',
    temperament: 'gentle_colossus',
    nativeBiomes: ['emerald_druid_grove', 'windmill_terraced_fields'],
    nativeMacroTerrains: ['hills', 'plains'],
    xpReward: 180,
    manaStoneGrade: 'C',
    sagaThreadId: 'saga_01_golden_country_chef',
    ingredients: [
      { itemId: 'ing_barometz_succulent_lamb_cutlet', nameZh: '植物羊巴罗梅茨果肉排', nameEn: 'Barometz Fruity Crab-Lamb Cutlet', category: 'cooking_dungeon_meshi', rarity: 'epic', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '香煎《地下食材手册》梦幻珍馐【巴罗梅茨果香羊排】：兼具帝王蟹鲜甜与蜜果清香，全属性豁免 +1，恢复 3d6 生命！' },
    ],
    materialsAndTrophies: [
      { itemId: 'mana_stone_grade_c_barometz', nameZh: '金荚绵绒魔石(C级)', nameEn: 'Golden-Pod Fleece Mana Stone (Grade C)', category: 'mana_stone', rarity: 'rare', chance: 0.88, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'item_purified_spring_water',
      preferredFeedNameZh: '史莱姆滤净甘泉水浇灌',
      animalSpeechZh: '「咩唔……果荚吸饱清泉后自然熟透半裂，轻轻摘下成熟果肉排，母藤明年还会结出新羔羊果！」',
      hiddenCacheTitleZh: '巴罗梅茨母藤根畔的蜜露果篮',
      hiddenCacheLoot: [
        { itemId: 'ing_barometz_succulent_lamb_cutlet', nameZh: '植物羊巴罗梅茨果肉排', qty: 2 },
      ],
    },
  }),

  crimson_labyrinth_red_dragon: Object.freeze({
    creatureId: 'crimson_labyrinth_red_dragon',
    nameZh: '深渊迷宫炎龙',
    nameEn: 'Abyssal Labyrinth Crimson Red Dragon',
    ecologicalRole: 'apex_predator',
    temperament: 'territorial_guardian',
    nativeBiomes: ['obsidian_fumarole_rift', 'dragon_fossil_wastes'],
    nativeMacroTerrains: ['volcano', 'high_mountain'],
    xpReward: 1650,
    manaStoneGrade: 'S',
    sagaThreadId: 'saga_01_golden_country_chef',
    ingredients: [
      { itemId: 'ing_aged_red_dragon_roast_sirloin', nameZh: '熟成深渊炎龙厚切里脊排', nameEn: 'Aged Crimson-Dragon Prime Sirloin', category: 'cooking_dungeon_meshi', rarity: 'legendary', chance: 1.0, minQty: 2, maxQty: 3, culinaryBuffZh: '烹制《地下食材手册》终极盛宴【红酒炖炎龙肉排与龙骨烤披萨】：全队最大生命值 +25，攻击与法术伤害 +4，免疫火焰！' },
    ],
    materialsAndTrophies: [
      { itemId: 'mana_stone_grade_s_crimson_dragon_heart', nameZh: '深渊炎龙熔炉逆鳞大魔核(S级)', nameEn: 'Crimson Dragon Furnace Mana-Heart (Grade S)', category: 'mana_stone', rarity: 'legendary', chance: 1.0, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: ['comm_rift_elemental_cores'],
    peacefulInteraction: null,
  }),

  dungeon_cleaner_beetle: Object.freeze({
    creatureId: 'dungeon_cleaner_beetle',
    nameZh: '迷宫清道夫拟态砖甲虫',
    nameEn: 'Masonry-Mimic Dungeon Cleaner Beetle',
    ecologicalRole: 'mineral_insect',
    temperament: 'gentle_colossus',
    nativeBiomes: ['myconid_sinkhole', 'basalt_hex_cliffs'],
    nativeMacroTerrains: ['hills', 'plateau', 'high_mountain'],
    xpReward: 45,
    manaStoneGrade: 'F',
    sagaThreadId: 'saga_09_slime_aqueduct_purification_project',
    ingredients: [
      { itemId: 'item_cleaner_beetle_mint_balm', nameZh: '清道夫薄荷除臭净衣凝膏', nameEn: 'Cleaner-Beetle Mint Deodorizing Balm', category: 'alchemy_utility', rarity: 'uncommon', chance: 0.95, minQty: 1, maxQty: 2, culinaryBuffZh: '非食用生态益虫分泌物：一抹即可去除小队血腥气味，潜行检定 +3！' },
    ],
    materialsAndTrophies: [
      { itemId: 'mana_stone_grade_f_masonry_chip', nameZh: '拟态苔砖微魔晶(F级)', nameEn: 'Moss-Brick Carapace Mana Chip (Grade F)', category: 'mana_stone', rarity: 'common', chance: 0.75, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'dried_slime_crumbs',
      preferredFeedNameZh: '残余魔物碎屑',
      animalSpeechZh: '「沙沙……拟态灰砖甲虫勤快地用前须扫净石板油污，留下了带有清凉薄荷香的净衣凝膏！」',
      hiddenCacheTitleZh: '清道夫甲虫推聚的墙角遗落银币堆',
      hiddenCacheLoot: [
        { itemId: 'item_cleaner_beetle_mint_balm', nameZh: '清道夫薄荷除臭净衣凝膏', qty: 2 },
        { itemId: 'loot_ancient_silver_coins', nameZh: '墙角遗落古银币袋', qty: 1 },
      ],
    },
  }),

  appraisal_grimoire_beholder: Object.freeze({
    creatureId: 'appraisal_grimoire_beholder',
    nameZh: '异界禁忌魔导书凝视魔',
    nameEn: 'Forbidden Appraisal-Grimoire Glassback',
    ecologicalRole: 'eclipse_arcane_anomaly',
    temperament: 'eclipse_nocturnal_elite',
    nativeBiomes: ['dragon_fossil_wastes', 'willow_reed_marsh', 'myconid_sinkhole'],
    nativeMacroTerrains: ['plateau', 'hills', 'high_mountain'],
    xpReward: 460,
    manaStoneGrade: 'B',
    sagaThreadId: 'saga_01_golden_country_chef',
    ingredients: [
      { itemId: 'ing_grimoire_vellum_gelatin_crisp', nameZh: '魔导羊皮胶原脆片', nameEn: 'Enchanted Vellum Collagen Crisp', category: 'cooking_dungeon_meshi', rarity: 'rare', chance: 0.9, minQty: 1, maxQty: 2, culinaryBuffZh: '黄油酥炸羊皮魔导脆片：奥术与历史鉴定检定 +3！' },
    ],
    materialsAndTrophies: [
      { itemId: 'mana_stone_grade_b_grimoire_eye', nameZh: '真知符文独眼魔石(B级)', nameEn: 'Appraisal Rune-Eye Mana Stone (Grade B)', category: 'mana_stone', rarity: 'epic', chance: 0.95, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  horned_almiraj_rabbit: Object.freeze({
    creatureId: 'horned_almiraj_rabbit',
    nameZh: '草原一角兔阿尔米拉奇',
    nameEn: 'Horned Meadow Almiraj Rabbit',
    ecologicalRole: 'herbivore',
    temperament: 'skittish_herbivore',
    nativeBiomes: ['windmill_terraced_fields', 'emerald_druid_grove', 'highland_meadow'],
    nativeMacroTerrains: ['plains', 'hills'],
    xpReward: 45,
    manaStoneGrade: 'E',
    sagaThreadId: 'saga_01_golden_country_chef',
    ingredients: [
      { itemId: 'ing_almiraj_herb_hare_haunch', nameZh: '香草一角兔鲜嫩后腿肉', nameEn: 'Herb-Fed Almiraj Tender Haunch', category: 'cooking_dungeon_meshi', rarity: 'uncommon', chance: 0.9, minQty: 1, maxQty: 2, culinaryBuffZh: '香草白葡萄酒焖一角兔腿：暴击闪避与先攻检定 +2。' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_almiraj_pearl_spiral_horn', nameZh: '自然蜕落的珍珠金螺旋兔角', nameEn: 'Shed Pearl-Gold Spiral Almiraj Horn', category: 'enchanting', rarity: 'rare', chance: 0.88, minQty: 1, maxQty: 1 },
      { itemId: 'mana_stone_grade_e_almiraj', nameZh: '轻风金角小魔石(E级)', nameEn: 'Breeze-Horn Mana Stone (Grade E)', category: 'mana_stone', rarity: 'uncommon', chance: 0.85, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: {
      preferredFeedId: 'crisp_mountain_carrot',
      preferredFeedNameZh: '农庄脆甜胡萝卜与三叶草花球',
      animalSpeechZh: '「啾咪！小独角闪起暖金色微光，一角兔亲昵地跳上你的靴尖，愿意跟你回向阳河湾农庄当巡田吉祥物啦！」',
      hiddenCacheTitleZh: '一角兔草窝旁埋藏的幸运金三叶草匣',
      hiddenCacheLoot: [
        { itemId: 'mat_almiraj_pearl_spiral_horn', nameZh: '自然蜕落的珍珠金螺旋兔角', qty: 1 },
        { itemId: 'crisp_mountain_carrot', nameZh: '农庄脆甜胡萝卜', qty: 3 },
      ],
    },
  }),

  dungeon_orc_forager: Object.freeze({
    creatureId: 'dungeon_orc_forager',
    nameZh: '迷宫半兽人采食猎兵',
    nameEn: 'Dungeon Orc Spice-Sack Forager',
    ecologicalRole: 'dungeon_forager_band',
    temperament: 'territorial_forager',
    nativeBiomes: ['emerald_druid_grove', 'sandstone_wind_arches'],
    nativeMacroTerrains: ['hills', 'plateau'],
    xpReward: 195,
    manaStoneGrade: 'D',
    sagaThreadId: 'saga_01_golden_country_chef',
    ingredients: [
      { itemId: 'ing_orc_forager_dungeon_spice_sack', nameZh: '半兽人采食袋装迷宫野辛料与岩盐', nameEn: 'Orc Forager Wild Dungeon Spice & Cheese Pack', category: 'cooking_dungeon_meshi', rarity: 'rare', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '智人种严禁入菜，但战利/交换所得野蒜芝士与胡椒袋可令任何迷宫料理美味度翻倍！' },
    ],
    materialsAndTrophies: [
      { itemId: 'mana_stone_grade_d_forager_charm', nameZh: '猎兵护符魔石(D级)', nameEn: 'Forager Talisman Mana Stone (Grade D)', category: 'mana_stone', rarity: 'uncommon', chance: 0.85, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  kobold_trapwright: Object.freeze({
    creatureId: 'kobold_trapwright',
    nameZh: '迷宫狗头人机关匠',
    nameEn: 'Dungeon Kobold Lantern Trapwright',
    ecologicalRole: 'dungeon_forager_band',
    temperament: 'territorial_forager',
    nativeBiomes: ['myconid_sinkhole', 'basalt_hex_cliffs'],
    nativeMacroTerrains: ['hills', 'high_mountain', 'plateau'],
    xpReward: 165,
    manaStoneGrade: 'D',
    sagaThreadId: 'saga_01_golden_country_chef',
    ingredients: [
      { itemId: 'ing_kobold_cured_jerky_and_cooking_oil', nameZh: '机关匠精炼煎炸油与熏肉干包', nameEn: 'Trapwright Refined Frying Oil & Jerky Ration', category: 'cooking_dungeon_meshi', rarity: 'uncommon', chance: 0.95, minQty: 1, maxQty: 2, culinaryBuffZh: '智人种不入食谱，掉落的高温煎炸油可解锁迷宫天妇罗与酥炸料理！' },
    ],
    materialsAndTrophies: [
      { itemId: 'mat_kobold_brass_trap_spring', nameZh: '精密捕兽夹黄铜齿轮簧', nameEn: 'Brass Bear-Trap Gear Spring', category: 'engineering_and_smithing', rarity: 'rare', chance: 0.9, minQty: 1, maxQty: 2 },
      { itemId: 'mana_stone_grade_d_lantern_core', nameZh: '矿灯火芯魔石(D级)', nameEn: 'Lantern-Wick Mana Stone (Grade D)', category: 'mana_stone', rarity: 'uncommon', chance: 0.85, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  harpy_cliff_songstress: Object.freeze({
    creatureId: 'harpy_cliff_songstress',
    nameZh: '断崖歌姬鹰身女妖',
    nameEn: 'Crag-Eyrie Harpy Songstress',
    ecologicalRole: 'scout_guide_raptor',
    temperament: 'aerial_soarer',
    nativeBiomes: ['basalt_hex_cliffs', 'sandstone_wind_arches', 'karst_cascade_pillars'],
    nativeMacroTerrains: ['high_mountain', 'plateau'],
    xpReward: 260,
    manaStoneGrade: 'C',
    sagaThreadId: 'saga_01_golden_country_chef',
    ingredients: [
      { itemId: 'ing_cliff_nest_giant_speckled_egg', nameZh: '断崖巢穴星斑鲜禽巨蛋', nameEn: 'Cliff-Eyrie Giant Speckled Nest Egg', category: 'cooking_dungeon_meshi', rarity: 'rare', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '烹制【断崖巨蛋曼德拉草舒芙蕾欧姆饭】：魅力与音波豁免 +2，恢复 2d8 生命！' },
    ],
    materialsAndTrophies: [
      { itemId: 'mana_stone_grade_c_wind_diadem', nameZh: '风咏苍羽魔石(C级)', nameEn: 'Wind-Song Plume Mana Stone (Grade C)', category: 'mana_stone', rarity: 'rare', chance: 0.9, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),

  dryad_blossom_spirit: Object.freeze({
    creatureId: 'dryad_blossom_spirit',
    nameZh: '古树花灵树精',
    nameEn: 'Birch-Antler Blossom Dryad Spirit',
    ecologicalRole: 'neutral_enclave_guardian',
    temperament: 'gentle_colossus',
    nativeBiomes: ['emerald_druid_grove', 'karst_cascade_pillars'],
    nativeMacroTerrains: ['hills', 'plains'],
    xpReward: 290,
    manaStoneGrade: 'B',
    sagaThreadId: 'saga_01_golden_country_chef',
    ingredients: [
      { itemId: 'ing_dryad_blossom_nectar_gourd', nameZh: '花灵蜜露甜瓜与糖渍花瓣', nameEn: 'Dryad Blossom Nectar-Gourd & Candied Petals', category: 'cooking_dungeon_meshi', rarity: 'epic', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '烹制《地下食材手册》【奶香浓汤炖花灵甜瓜盅】：恢复法术专注并立刻回复 1 个一环/二环法术位！' },
    ],
    materialsAndTrophies: [
      { itemId: 'mana_stone_grade_b_blossom_amber', nameZh: '繁花木灵琥珀魔石(B级)', nameEn: 'Blossom-Spirit Amber Mana Stone (Grade B)', category: 'mana_stone', rarity: 'epic', chance: 0.9, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: ['comm_druid_mossback_symbiosis'],
    peacefulInteraction: {
      preferredFeedId: 'item_purified_spring_water',
      preferredFeedNameZh: '清冽灵泉水与蜜蜂花粉',
      animalSpeechZh: '「白桦鹿角上的花苞随魔素微风舒展……收下这枚自然熟落的蜜露甜瓜吧，愿林间芬芳洗去你们的疲惫。」',
      hiddenCacheTitleZh: '花灵树精垂枝捧出的花蜜甜瓜篮',
      hiddenCacheLoot: [
        { itemId: 'ing_dryad_blossom_nectar_gourd', nameZh: '花灵蜜露甜瓜与糖渍花瓣', qty: 2 },
      ],
    },
  }),

  demon_general_dullahan: Object.freeze({
    creatureId: 'demon_general_dullahan',
    nameZh: '魔王军第七干部·无头骑士杜拉汉',
    nameEn: 'Demon Army 7th General Dullahan',
    ecologicalRole: 'eclipse_arcane_anomaly',
    temperament: 'eclipse_nocturnal_elite',
    hostileFactionId: 'undead_scourge_barrow_territory',
    nativeBiomes: ['dragon_fossil_wastes', 'obsidian_fumarole_rift', 'willow_reed_marsh'],
    nativeMacroTerrains: ['plateau', 'hills', 'volcano', 'plains'],
    xpReward: 1280,
    manaStoneGrade: 'A',
    sagaThreadId: 'saga_01_golden_country_chef',
    ingredients: [
      { itemId: 'ing_dullahan_chill_soulflame_salt', nameZh: '圣水净化冥火急冻灵盐', nameEn: 'Purified Soulflame Instant-Chill Culinary Salt', category: 'cooking_dungeon_meshi', rarity: 'epic', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '调制《地下食材手册》深层奇珍【冥盐急冻花灵蜜果雪葩冰激凌】：全队士气大振，暗蚀与寒冷豁免 +3！' },
    ],
    materialsAndTrophies: [
      { itemId: 'mana_stone_grade_a_dullahan_core', nameZh: '魔王军干部冥焰暗金大魔核(A级)', nameEn: 'Demon-General Soulflame Great Mana-Core (Grade A)', category: 'mana_stone', rarity: 'legendary', chance: 1.0, minQty: 1, maxQty: 1 },
    ],
    guildCommissionIds: [],
    peacefulInteraction: null,
  }),
  // --- V19 R2-04: 24 Plain-Named 5-Tier Foundational Natural Fauna ---
  sparrow: Object.freeze({
    creatureId: 'sparrow', nameZh: '麻雀', nameEn: 'Sparrow', sizeTier: 'tiny_critter',
    ecologicalRole: 'passerine_flock', temperament: 'tiny_perch_bird',
    nativeBiomes: ['windmill_terraced_fields', 'emerald_druid_grove'], xpReward: 5,
    ingredients: [{ itemId: 'ing_grain_seed_pouch', nameZh: '麻雀衔落的谷粒', nameEn: 'Foraged Grain Seeds', category: 'cooking_grain', rarity: 'common', chance: 0.75, minQty: 1, maxQty: 2, culinaryBuffZh: '可熬煮农家麦粥或投喂鸟雀。' }],
    materialsAndTrophies: [{ itemId: 'mat_sparrow_down_feather', nameZh: '麻雀细绒羽', nameEn: 'Sparrow Down Feather', category: 'fletching', rarity: 'common', chance: 1.0, minQty: 1, maxQty: 2 }],
    guildCommissionIds: [],
  }),
  crow: Object.freeze({
    creatureId: 'crow', nameZh: '乌鸦', nameEn: 'Crow', sizeTier: 'tiny_critter',
    ecologicalRole: 'passerine_flock', temperament: 'tiny_perch_bird',
    nativeBiomes: ['windmill_terraced_fields', 'sandstone_wind_arches', 'willow_reed_marsh'], xpReward: 8,
    ingredients: [],
    materialsAndTrophies: [{ itemId: 'mat_crow_black_pinion', nameZh: '乌鸦黑翎羽', nameEn: 'Crow Black Pinion', category: 'fletching', rarity: 'common', chance: 1.0, minQty: 1, maxQty: 2 }],
    guildCommissionIds: [],
  }),
  squirrel: Object.freeze({
    creatureId: 'squirrel', nameZh: '松鼠', nameEn: 'Squirrel', sizeTier: 'tiny_critter',
    ecologicalRole: 'forager', temperament: 'tiny_tree_climber',
    nativeBiomes: ['emerald_druid_grove', 'alpine_pine_ridge'], xpReward: 6,
    ingredients: [{ itemId: 'ing_pine_nut_cone', nameZh: '饱满松子球果', nameEn: 'Pine Nut Cone', category: 'cooking_nut', rarity: 'common', chance: 0.9, minQty: 1, maxQty: 2, culinaryBuffZh: '烘烤后清香酥脆，可入沙拉与炖饭。' }],
    materialsAndTrophies: [{ itemId: 'mat_squirrel_soft_tail_fur', nameZh: '松鼠软毛', nameEn: 'Squirrel Soft Fur', category: 'leatherworking', rarity: 'common', chance: 0.85, minQty: 1, maxQty: 1 }],
    guildCommissionIds: [],
  }),
  frog: Object.freeze({
    creatureId: 'frog', nameZh: '青蛙', nameEn: 'Frog', sizeTier: 'tiny_critter',
    ecologicalRole: 'amphibian', temperament: 'tiny_shore_hopper',
    nativeBiomes: ['willow_reed_marsh', 'karst_cascade_pillars', 'emerald_druid_grove'], xpReward: 5,
    ingredients: [{ itemId: 'ing_fresh_frog_leg', nameZh: '鲜嫩田鸡腿', nameEn: 'Fresh Frog Legs', category: 'cooking_meat', rarity: 'common', chance: 0.9, minQty: 1, maxQty: 2, culinaryBuffZh: '蒜香黄油快炒鲜嫩爽滑。' }],
    materialsAndTrophies: [], guildCommissionIds: [],
  }),
  river_crab: Object.freeze({
    creatureId: 'river_crab', nameZh: '河蟹', nameEn: 'River Crab', sizeTier: 'tiny_critter',
    ecologicalRole: 'shore_crustacean', temperament: 'tiny_sideways_crab',
    nativeBiomes: ['karst_cascade_pillars', 'willow_reed_marsh', 'shipwreck_river_cove'], xpReward: 8,
    ingredients: [{ itemId: 'ing_sweet_river_crab', nameZh: '鲜活河蟹', nameEn: 'Fresh River Crab', category: 'cooking_seafood', rarity: 'uncommon', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '紫苏清蒸膏黄肥美，恢复 1d6 生命。' }],
    materialsAndTrophies: [{ itemId: 'mat_small_crab_carapace', nameZh: '河蟹青壳', nameEn: 'River Crab Shell', category: 'alchemy_and_tonic', rarity: 'common', chance: 0.8, minQty: 1, maxQty: 1 }],
    guildCommissionIds: [],
  }),
  field_mouse: Object.freeze({
    creatureId: 'field_mouse', nameZh: '田鼠', nameEn: 'Field Mouse', sizeTier: 'tiny_critter',
    ecologicalRole: 'herbivore', temperament: 'skittish_herbivore',
    nativeBiomes: ['windmill_terraced_fields', 'emerald_druid_grove'], xpReward: 4,
    ingredients: [{ itemId: 'ing_grain_seed_pouch', nameZh: '麦穗谷粒', nameEn: 'Wheat Kernels', category: 'cooking_grain', rarity: 'common', chance: 0.7, minQty: 1, maxQty: 2, culinaryBuffZh: '农田常见谷物。' }],
    materialsAndTrophies: [], guildCommissionIds: [],
  }),
  hedgehog: Object.freeze({
    creatureId: 'hedgehog', nameZh: '刺猬', nameEn: 'Hedgehog', sizeTier: 'tiny_critter',
    ecologicalRole: 'forager', temperament: 'tiny_curling_hedgehog',
    nativeBiomes: ['emerald_druid_grove', 'windmill_terraced_fields'], xpReward: 8,
    ingredients: [{ itemId: 'ing_sweet_forest_berries', nameZh: '林间甜浆果', nameEn: 'Sweet Woodland Berries', category: 'cooking_fruit', rarity: 'common', chance: 0.8, minQty: 1, maxQty: 2, culinaryBuffZh: '刺猬背刺上挂落的新鲜野果。' }],
    materialsAndTrophies: [{ itemId: 'mat_hedgehog_quill', nameZh: '刺猬硬刺', nameEn: 'Hedgehog Quills', category: 'crafting_bone', rarity: 'common', chance: 0.9, minQty: 1, maxQty: 3 }],
    guildCommissionIds: [],
  }),
  wild_hare: Object.freeze({
    creatureId: 'wild_hare', nameZh: '野兔', nameEn: 'Wild Hare', sizeTier: 'small_fauna',
    ecologicalRole: 'herbivore', temperament: 'skittish_herbivore',
    nativeBiomes: ['windmill_terraced_fields', 'emerald_druid_grove'], xpReward: 15,
    ingredients: [{ itemId: 'ing_wild_hare_haunch', nameZh: '野兔腿肉', nameEn: 'Wild Hare Haunch', category: 'cooking_meat', rarity: 'common', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '香草慢炖兔肉汤，敏捷检定 +1。' }],
    materialsAndTrophies: [{ itemId: 'mat_soft_hare_pelt', nameZh: '野兔软毛皮', nameEn: 'Soft Hare Pelt', category: 'leatherworking', rarity: 'common', chance: 0.95, minQty: 1, maxQty: 1 }],
    guildCommissionIds: [],
  }),
  hen_and_rooster: Object.freeze({
    creatureId: 'hen_and_rooster', nameZh: '母鸡与公鸡', nameEn: 'Hen and Rooster', sizeTier: 'small_fauna',
    ecologicalRole: 'farmyard_fowl', temperament: 'farmyard_scratch_fowl',
    nativeBiomes: ['windmill_terraced_fields'], xpReward: 10,
    ingredients: [
      { itemId: 'ing_farm_fresh_egg', nameZh: '农家鲜鸡蛋', nameEn: 'Farm Fresh Egg', category: 'cooking_egg', rarity: 'common', chance: 0.95, minQty: 1, maxQty: 2, culinaryBuffZh: '煎蛋与烘焙糕点的基础食材。' },
      { itemId: 'ing_free_range_poultry', nameZh: '走地嫩鸡肉', nameEn: 'Free-Range Poultry', category: 'cooking_meat', rarity: 'common', chance: 1.0, minQty: 1, maxQty: 1, culinaryBuffZh: '清炖鸡汤温暖提神。' },
    ],
    materialsAndTrophies: [{ itemId: 'mat_rooster_tail_plume', nameZh: '公鸡尾翎', nameEn: 'Rooster Tail Plume', category: 'fletching', rarity: 'common', chance: 0.85, minQty: 1, maxQty: 2 }],
    guildCommissionIds: [],
  }),
  mallard_duck: Object.freeze({
    creatureId: 'mallard_duck', nameZh: '绿头野鸭', nameEn: 'Mallard Duck', sizeTier: 'small_fauna',
    ecologicalRole: 'waterfowl', temperament: 'skittish_waterfowl',
    nativeBiomes: ['willow_reed_marsh', 'karst_cascade_pillars'], xpReward: 14,
    ingredients: [{ itemId: 'ing_mallard_duck_breast', nameZh: '野鸭胸肉', nameEn: 'Mallard Duck Breast', category: 'cooking_meat', rarity: 'uncommon', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '香橙煎鸭胸皮脆肉嫩。' }],
    materialsAndTrophies: [{ itemId: 'mat_waterproof_duck_down', nameZh: '绿头鸭防水绒羽', nameEn: 'Mallard Down', category: 'leatherworking', rarity: 'common', chance: 0.9, minQty: 1, maxQty: 2 }],
    guildCommissionIds: [],
  }),
  seagull: Object.freeze({
    creatureId: 'seagull', nameZh: '海鸥', nameEn: 'Seagull', sizeTier: 'small_fauna',
    ecologicalRole: 'seabird', temperament: 'skittish_herbivore',
    nativeBiomes: ['shipwreck_river_cove'], xpReward: 15,
    ingredients: [],
    materialsAndTrophies: [{ itemId: 'mat_white_seagull_pinion', nameZh: '海鸥白羽', nameEn: 'Seagull Pinion', category: 'fletching', rarity: 'common', chance: 1.0, minQty: 1, maxQty: 2 }],
    guildCommissionIds: [],
  }),
  badger: Object.freeze({
    creatureId: 'badger', nameZh: '狗獾', nameEn: 'Badger', sizeTier: 'small_fauna',
    ecologicalRole: 'forager', temperament: 'territorial_forager',
    nativeBiomes: ['emerald_druid_grove', 'windmill_terraced_fields'], xpReward: 28,
    ingredients: [{ itemId: 'ing_root_tuber_bundle', nameZh: '鲜甜林间块根', nameEn: 'Woodland Tubers', category: 'cooking_vegetable', rarity: 'common', chance: 0.8, minQty: 1, maxQty: 2, culinaryBuffZh: '炖肉汤底佳品。' }],
    materialsAndTrophies: [{ itemId: 'mat_badger_bristle_pelt', nameZh: '狗獾韧毛皮', nameEn: 'Badger Bristle Pelt', category: 'leatherworking', rarity: 'uncommon', chance: 0.9, minQty: 1, maxQty: 1 }],
    guildCommissionIds: [],
  }),
  salmon_trout: Object.freeze({
    creatureId: 'salmon_trout', nameZh: '鳟鱼', nameEn: 'Salmon Trout', sizeTier: 'small_fauna',
    ecologicalRole: 'aquatic_fish', temperament: 'aquatic_school',
    nativeBiomes: ['karst_cascade_pillars', 'willow_reed_marsh'], xpReward: 12,
    ingredients: [{ itemId: 'ing_fresh_salmon_trout', nameZh: '鲜活溪流鳟鱼', nameEn: 'Fresh Stream Trout', category: 'cooking_fish', rarity: 'uncommon', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '柠檬黄油香煎鳟鱼，察觉检定 +1。' }],
    materialsAndTrophies: [], guildCommissionIds: [],
  }),
  sheep: Object.freeze({
    creatureId: 'sheep', nameZh: '绵羊', nameEn: 'Sheep', sizeTier: 'medium_herd_predator',
    ecologicalRole: 'herbivore', temperament: 'skittish_herbivore',
    nativeBiomes: ['windmill_terraced_fields', 'emerald_druid_grove'], xpReward: 25,
    ingredients: [{ itemId: 'ing_tender_mutton_chop', nameZh: '鲜嫩绵羊排', nameEn: 'Tender Mutton Chop', category: 'cooking_meat', rarity: 'uncommon', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '迷迭香炙烤羊排，体质检定 +1。' }],
    materialsAndTrophies: [{ itemId: 'mat_thick_white_fleece', nameZh: '厚实绵羊毛', nameEn: 'Thick White Fleece', category: 'leatherworking', rarity: 'common', chance: 1.0, minQty: 1, maxQty: 2 }],
    guildCommissionIds: [],
  }),
  goat: Object.freeze({
    creatureId: 'goat', nameZh: '山羊', nameEn: 'Goat', sizeTier: 'medium_herd_predator',
    ecologicalRole: 'herbivore', temperament: 'cliff_herbivore',
    nativeBiomes: ['sandstone_wind_arches', 'basalt_hex_cliffs'], xpReward: 30,
    ingredients: [{ itemId: 'ing_mountain_goat_meat', nameZh: '精瘦山羊肉', nameEn: 'Mountain Goat Meat', category: 'cooking_meat', rarity: 'uncommon', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '砂锅慢炖羊肉驱寒暖身。' }],
    materialsAndTrophies: [{ itemId: 'mat_curved_goat_horn', nameZh: '山羊弯角', nameEn: 'Curved Goat Horn', category: 'crafting_bone', rarity: 'common', chance: 0.85, minQty: 1, maxQty: 2 }],
    guildCommissionIds: [],
  }),
  spotted_deer: Object.freeze({
    creatureId: 'spotted_deer', nameZh: '梅花鹿', nameEn: 'Spotted Deer', sizeTier: 'medium_herd_predator',
    ecologicalRole: 'herbivore', temperament: 'skittish_herbivore',
    nativeBiomes: ['emerald_druid_grove', 'windmill_terraced_fields'], xpReward: 40,
    ingredients: [{ itemId: 'ing_prime_venison_tenderloin', nameZh: '鲜嫩鹿里脊', nameEn: 'Prime Venison Tenderloin', category: 'cooking_meat', rarity: 'uncommon', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '浆果红酒煎鹿排。' }],
    materialsAndTrophies: [{ itemId: 'mat_dappled_fawn_pelt', nameZh: '梅花斑纹鹿皮', nameEn: 'Spotted Deer Pelt', category: 'leatherworking', rarity: 'uncommon', chance: 0.9, minQty: 1, maxQty: 1 }],
    guildCommissionIds: [],
  }),
  gray_wolf: Object.freeze({
    creatureId: 'gray_wolf', nameZh: '灰狼', nameEn: 'Gray Wolf', sizeTier: 'medium_herd_predator',
    ecologicalRole: 'apex_predator', temperament: 'hostile_patrol',
    nativeBiomes: ['emerald_druid_grove', 'sandstone_wind_arches'], xpReward: 90,
    ingredients: [{ itemId: 'ing_lean_game_cut', nameZh: '野味精瘦肉', nameEn: 'Lean Game Cut', category: 'cooking_meat', rarity: 'common', chance: 0.7, minQty: 1, maxQty: 1, culinaryBuffZh: '可风干制成猎人肉脯。' }],
    materialsAndTrophies: [
      { itemId: 'mat_gray_wolf_pelt', nameZh: '灰狼毛皮', nameEn: 'Gray Wolf Pelt', category: 'leatherworking', rarity: 'uncommon', chance: 0.95, minQty: 1, maxQty: 1 },
      { itemId: 'mat_wolf_fang', nameZh: '灰狼尖牙', nameEn: 'Gray Wolf Fang', category: 'crafting_bone', rarity: 'common', chance: 0.8, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: [],
  }),
  brown_bear: Object.freeze({
    creatureId: 'brown_bear', nameZh: '棕熊', nameEn: 'Brown Bear', sizeTier: 'large_beast',
    ecologicalRole: 'forest_guardian_bear', temperament: 'warning_brown_bear',
    nativeBiomes: ['emerald_druid_grove', 'karst_cascade_pillars'], xpReward: 260,
    ingredients: [
      { itemId: 'ing_fresh_salmon_trout', nameZh: '棕熊拍上岸的鳟鱼', nameEn: 'Stream-Caught Trout', category: 'cooking_fish', rarity: 'uncommon', chance: 0.85, minQty: 1, maxQty: 2, culinaryBuffZh: '新鲜肥美的溪流鳟鱼。' },
      { itemId: 'ing_wild_forest_honeycomb', nameZh: '野蜂巢蜜', nameEn: 'Wild Forest Honeycomb', category: 'cooking_sweet', rarity: 'rare', chance: 0.65, minQty: 1, maxQty: 2, culinaryBuffZh: '甘甜醇厚，恢复精力。' },
    ],
    materialsAndTrophies: [{ itemId: 'mat_thick_brown_bear_hide', nameZh: '厚重棕熊皮', nameEn: 'Thick Brown Bear Hide', category: 'leatherworking', rarity: 'rare', chance: 0.95, minQty: 1, maxQty: 1 }],
    guildCommissionIds: [],
  }),
  farm_ox: Object.freeze({
    creatureId: 'farm_ox', nameZh: '耕牛', nameEn: 'Farm Ox', sizeTier: 'large_beast',
    ecologicalRole: 'farmyard_grazer', temperament: 'ruminating_farm_ox',
    nativeBiomes: ['windmill_terraced_fields'], xpReward: 85,
    ingredients: [{ itemId: 'ing_prime_beef_brisket', nameZh: '醇厚牛腩肉', nameEn: 'Prime Beef Brisket', category: 'cooking_meat', rarity: 'rare', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '番茄根菜慢炖牛腩，全队最大生命 +10。' }],
    materialsAndTrophies: [{ itemId: 'mat_sturdy_ox_hide', nameZh: '坚韧耕牛皮', nameEn: 'Sturdy Ox Hide', category: 'leatherworking', rarity: 'uncommon', chance: 0.95, minQty: 1, maxQty: 1 }],
    guildCommissionIds: [],
  }),
  moose_elk: Object.freeze({
    creatureId: 'moose_elk', nameZh: '驼鹿', nameEn: 'Moose', sizeTier: 'large_beast',
    ecologicalRole: 'herbivore', temperament: 'gentle_colossus',
    nativeBiomes: ['alpine_snow_ridge', 'emerald_druid_grove', 'willow_reed_marsh'], xpReward: 165,
    ingredients: [{ itemId: 'ing_northern_moose_roast', nameZh: '驼鹿厚切腰肉', nameEn: 'Northern Moose Roast', category: 'cooking_meat', rarity: 'rare', chance: 1.0, minQty: 1, maxQty: 2, culinaryBuffZh: '炭火慢烤驼鹿排，力量与体质检定 +1。' }],
    materialsAndTrophies: [{ itemId: 'mat_palmate_moose_antler', nameZh: '掌状驼鹿巨角', nameEn: 'Palmate Moose Antler', category: 'crafting_bone', rarity: 'rare', chance: 0.85, minQty: 1, maxQty: 2 }],
    guildCommissionIds: [],
  }),
  harbor_seal: Object.freeze({
    creatureId: 'harbor_seal', nameZh: '海豹', nameEn: 'Harbor Seal', sizeTier: 'large_beast',
    ecologicalRole: 'coastal_mammal', temperament: 'skittish_herbivore',
    nativeBiomes: ['shipwreck_river_cove'], xpReward: 65,
    ingredients: [{ itemId: 'ing_coastal_cod_fillet', nameZh: '海豹衔岸的海鱼', nameEn: 'Coastal Sea Fish', category: 'cooking_fish', rarity: 'common', chance: 0.8, minQty: 1, maxQty: 2, culinaryBuffZh: '鲜美海鱼肉片。' }],
    materialsAndTrophies: [{ itemId: 'mat_sleek_seal_pelt', nameZh: '斑纹海豹皮', nameEn: 'Harbor Seal Pelt', category: 'leatherworking', rarity: 'uncommon', chance: 0.9, minQty: 1, maxQty: 1 }],
    guildCommissionIds: [],
  }),
  baleen_whale: Object.freeze({
    creatureId: 'baleen_whale', nameZh: '须鲸', nameEn: 'Baleen Whale', sizeTier: 'colossal_megafauna',
    ecologicalRole: 'ocean_megafauna', temperament: 'pelagic_baleen_whale',
    nativeBiomes: ['shipwreck_river_cove'], xpReward: 680,
    ingredients: [],
    materialsAndTrophies: [{ itemId: 'mat_ocean_ambergris_drift', nameZh: '海浪漂流龙涎香', nameEn: 'Ocean Drift Ambergris', category: 'alchemy_and_tonic', rarity: 'epic', chance: 0.75, minQty: 1, maxQty: 1 }],
    guildCommissionIds: [],
  }),
  giant_sea_turtle: Object.freeze({
    creatureId: 'giant_sea_turtle', nameZh: '大海龟', nameEn: 'Giant Sea Turtle', sizeTier: 'colossal_megafauna',
    ecologicalRole: 'ocean_megafauna', temperament: 'pelagic_sea_turtle',
    nativeBiomes: ['shipwreck_river_cove'], xpReward: 420,
    ingredients: [{ itemId: 'ing_kelp_frond_bundle', nameZh: '深海鲜嫩昆布', nameEn: 'Deep-Sea Kelp Fronds', category: 'cooking_vegetable', rarity: 'uncommon', chance: 0.9, minQty: 1, maxQty: 3, culinaryBuffZh: '熬制鲜美海洋高汤。' }],
    materialsAndTrophies: [{ itemId: 'mat_ancient_sea_scute', nameZh: '大海龟脱落古盾片', nameEn: 'Shed Giant Sea Scute', category: 'crafting_bone', rarity: 'rare', chance: 0.8, minQty: 1, maxQty: 1 }],
    guildCommissionIds: [],
  }),
  woolly_mammoth: Object.freeze({
    creatureId: 'woolly_mammoth', nameZh: '长毛猛犸象', nameEn: 'Woolly Mammoth', sizeTier: 'colossal_megafauna',
    ecologicalRole: 'tundra_megafauna', temperament: 'gentle_colossus',
    nativeBiomes: ['alpine_snow_ridge'], xpReward: 650,
    ingredients: [{ itemId: 'ing_mammoth_prime_rib', nameZh: '猛犸厚切肋排', nameEn: 'Mammoth Prime Rib', category: 'cooking_meat', rarity: 'epic', chance: 1.0, minQty: 2, maxQty: 3, culinaryBuffZh: '极北篝火盛宴主菜，全队最大生命 +16、抗寒检定优势。' }],
    materialsAndTrophies: [
      { itemId: 'mat_curved_mammoth_ivory', nameZh: '猛犸长弯象牙', nameEn: 'Curved Mammoth Ivory', category: 'crafting_bone', rarity: 'epic', chance: 0.9, minQty: 1, maxQty: 2 },
      { itemId: 'mat_shaggy_mammoth_wool', nameZh: '长毛猛犸厚绒皮', nameEn: 'Shaggy Mammoth Wool Hide', category: 'leatherworking', rarity: 'rare', chance: 1.0, minQty: 1, maxQty: 2 },
    ],
    guildCommissionIds: [],
  }),
});

/**
 * Adventurer's Guild Hunting, Fishing & Culinary Commission Templates
 * directly referencing FAUNA_LOOT_AND_INGREDIENT_TABLE items and creatureIds.
 */
export const ADVENTURER_GUILD_ECOLOGY_COMMISSIONS = Object.freeze([
  {
    id: 'comm_oakwood_venison_feast',
    titleZh: '【料理委托】橡木桶旅店的金秋鹿肉盛宴',
    rank: 'D',
    targetCreatures: ['red_stag', 'forest_doe'],
    requiredItems: [{ itemId: 'ing_prime_venison_tenderloin', qty: 3 }],
    goldReward: 85,
    xpReward: 180,
  },
  {
    id: 'comm_gourmet_black_truffle',
    titleZh: '【采集/狩猎】寻觅橡林黑松露与霜降野猪排',
    rank: 'C',
    targetCreatures: ['wild_boar'],
    requiredItems: [
      { itemId: 'ing_oakwood_black_truffle', qty: 2 },
      { itemId: 'ing_marbled_boar_ribs', qty: 2 },
    ],
    goldReward: 140,
    xpReward: 260,
  },
  {
    id: 'comm_greyhaven_crab_banquet',
    titleZh: '【讨伐/珍馐】灰港巨型铁钳河蟹与极品雪蟹黄',
    rank: 'C',
    targetCreatures: ['giant_river_crab'],
    requiredItems: [{ itemId: 'ing_supreme_snow_crab_roe', qty: 2 }],
    goldReward: 180,
    xpReward: 320,
  },
  {
    id: 'comm_jrpg_slime_gelatin_harvest',
    titleZh: '【炼金/甜品】三色元素结晶史莱姆凝露采集',
    rank: 'C',
    targetCreatures: ['emerald_slime', 'ruby_flame_slime', 'sapphire_frost_slime'],
    requiredItems: [{ itemId: 'ing_emerald_slime_gelatin', qty: 3 }],
    goldReward: 125,
    xpReward: 240,
  },
  {
    id: 'comm_rare_metal_slime_bounty',
    titleZh: '【S级奇遇悬赏】追踪秘银皇冠金属史莱姆！',
    rank: 'A',
    targetCreatures: ['metal_king_slime'],
    requiredItems: [{ itemId: 'mat_pure_mithril_ore', qty: 2 }],
    goldReward: 500,
    xpReward: 1200,
  },
  {
    id: 'comm_high_crag_griffon_bounty',
    titleZh: '【高危讨伐】威胁商道的狮鹫巡天兽与极寒冬狼',
    rank: 'B',
    targetCreatures: ['griffon_skyhunter', 'frost_winter_wolf'],
    requiredItems: [{ itemId: 'mat_griffon_storm_pinion', qty: 2 }],
    goldReward: 320,
    xpReward: 650,
  },
]);

/**
 * Deterministic loot roller for hunting, combat victory, or fishing catch.
 */
const ARCHETYPE_BEHEMOTH_BONUS_LOOT = Object.freeze({
  red_wyrmling: {
    nameZh: '荒原烬炎古龙霸主',
    xpReward: 1450,
    guildCommissionIds: ['comm_high_crag_griffon_bounty'],
    drops: [
      { itemId: 'mat_elder_crimson_dragonscale', nameZh: '烬炎古龙逆鳞', nameEn: 'Elder Cinder Dragonscale', category: 'smithing_legendary', rarity: 'legendary', chance: 1.0, qty: 2 },
      { itemId: 'ing_draconic_ember_marrow', nameZh: '龙火炙髓浓汤骨', nameEn: 'Draconic Ember Marrow', category: 'cooking_legendary', rarity: 'epic', chance: 0.9, qty: 1 },
    ],
  },
  quicksilver_golem: {
    nameZh: '山岭符文熔炉泰坦',
    xpReward: 1380,
    guildCommissionIds: ['comm_rare_metal_slime_bounty'],
    drops: [
      { itemId: 'mat_pure_mithril_ore', nameZh: '纯耀秘银原矿', nameEn: 'Pure Mithril Ore', category: 'smithing', rarity: 'epic', chance: 1.0, qty: 3 },
      { itemId: 'mat_titan_rune_furnace_core', nameZh: '泰坦符文炉心晶核', nameEn: 'Titan Rune Furnace Core', category: 'enchanting', rarity: 'legendary', chance: 0.95, qty: 1 },
    ],
  },
  treant_guardian: {
    nameZh: '森海古树精魂守护王',
    xpReward: 1120,
    guildCommissionIds: ['comm_druid_mossback_symbiosis'],
    drops: [
      { itemId: 'mat_amber_elder_heartwood', nameZh: '千年琥珀古橡心木', nameEn: 'Millennial Amber Heartwood', category: 'crafting_wood', rarity: 'epic', chance: 1.0, qty: 2 },
      { itemId: 'ing_oakwood_black_truffle', nameZh: '林间黑松露', nameEn: 'Oakwood Black Truffle', category: 'cooking_truffle', rarity: 'epic', chance: 0.9, qty: 2 },
    ],
  },
});

export function rollFaunaLoot(creatureId, seedOrRng = 101, bonusFindChance = 0.0) {
  const entry = FAUNA_LOOT_AND_INGREDIENT_TABLE[creatureId];
  if (!entry) {
    const bossFallback = ARCHETYPE_BEHEMOTH_BONUS_LOOT[creatureId];
    if (bossFallback) {
      return {
        creatureId,
        nameZh: bossFallback.nameZh,
        xpReward: bossFallback.xpReward,
        guildCommissionIds: bossFallback.guildCommissionIds,
        items: bossFallback.drops.map((d) => ({ ...d, culinaryBuffZh: '' })),
      };
    }
    return { creatureId, xpReward: 35, items: [] };
  }
  const rng =
    seedOrRng && typeof seedOrRng.next === 'function'
      ? seedOrRng
      : new SeededRNG(`loot::${creatureId}::${String(seedOrRng)}`);

  const items = [];
  const pools = [...(entry.ingredients || []), ...(entry.materialsAndTrophies || [])];
  for (const drop of pools) {
    const p = Math.min(1.0, drop.chance + bonusFindChance);
    if (rng.next() <= p) {
      const span = Math.max(0, (drop.maxQty || 1) - (drop.minQty || 1));
      const qty = (drop.minQty || 1) + (span > 0 ? Math.floor(rng.next() * (span + 1)) : 0);
      items.push({
        itemId: drop.itemId,
        nameZh: drop.nameZh,
        nameEn: drop.nameEn,
        category: drop.category,
        rarity: drop.rarity,
        qty,
        culinaryBuffZh: drop.culinaryBuffZh || '',
      });
    }
  }
  return {
    creatureId,
    nameZh: entry.nameZh,
    xpReward: entry.xpReward,
    guildCommissionIds: entry.guildCommissionIds,
    items,
  };
}

/* ============================================================================
 * 2. 12-Biome Ecological Community Profiles & Curated Continent Fishing Waters
 * ========================================================================== */

export const NINE_MACRO_TERRAIN_HABITATS = Object.freeze([
  'high_mountain',
  'plateau',
  'plains',
  'hills',
  'ocean',
  'lake',
  'river',
  'volcano',
  'snow_mountain',
]);

export const MACRO_TERRAIN_HABITAT_PROFILES = Object.freeze({
  plains: Object.freeze({
    id: 'plains',
    nameZh: '冲积平原与牧草旷野',
    species: [
      { creatureId: 'wild_mustang_herd', weight: 24, groupMin: 2, groupMax: 3 },
      { creatureId: 'horned_almiraj_rabbit', weight: 22, groupMin: 2, groupMax: 3 },
      { creatureId: 'gelatinous_mana_slime', weight: 18, groupMin: 1, groupMax: 2 },
      { creatureId: 'bactrian_pack_camel', weight: 16, groupMin: 1, groupMax: 2 },
      { creatureId: 'meadow_donkey', weight: 18, groupMin: 1, groupMax: 2 },
      { creatureId: 'pasture_wool_sheep', weight: 20, groupMin: 2, groupMax: 3 },
      { creatureId: 'shepherd_collie_dog', weight: 10, groupMin: 1, groupMax: 1 },
      { creatureId: 'meadow_ringneck_pheasant', weight: 16, groupMin: 1, groupMax: 2 },
      { creatureId: 'steppe_saiga_antelope', weight: 14, groupMin: 2, groupMax: 3 },
    ],
  }),
  hills: Object.freeze({
    id: 'hills',
    nameZh: '起伏丘陵与金秋橡林',
    species: [
      { creatureId: 'red_stag', weight: 18, groupMin: 1, groupMax: 2 },
      { creatureId: 'forest_doe', weight: 18, groupMin: 1, groupMax: 2 },
      { creatureId: 'walking_shriek_mushroom', weight: 20, groupMin: 3, groupMax: 4 },
      { creatureId: 'screaming_mandrake', weight: 16, groupMin: 2, groupMax: 3 },
      { creatureId: 'dryad_blossom_spirit', weight: 14, groupMin: 1, groupMax: 2 },
      { creatureId: 'barometz_plant_lamb', weight: 14, groupMin: 1, groupMax: 2 },
      { creatureId: 'truffle_wild_boar', weight: 16, groupMin: 2, groupMax: 3 },
      { creatureId: 'forest_badger', weight: 14, groupMin: 1, groupMax: 2 },
      { creatureId: 'ancient_moss_treant', weight: 10, groupMin: 1, groupMax: 1 },
      { creatureId: 'meadow_ringneck_pheasant', weight: 14, groupMin: 1, groupMax: 2 },
      { creatureId: 'cavern_crystal_stag_beetle', weight: 12, groupMin: 1, groupMax: 2 },
      { creatureId: 'red_fox', weight: 14, groupMin: 1, groupMax: 1 },
    ],
  }),
  ocean: Object.freeze({
    id: 'ocean',
    nameZh: '南部海洋与金沙海蚀崖',
    species: [
      { creatureId: 'coastal_seagull', weight: 24, groupMin: 2, groupMax: 3 },
      { creatureId: 'coastal_pelican', weight: 18, groupMin: 1, groupMax: 2 },
      { creatureId: 'coastal_sea_turtle', weight: 18, groupMin: 1, groupMax: 2 },
      { creatureId: 'coral_giant_hermit_crab', weight: 18, groupMin: 1, groupMax: 2 },
      { creatureId: 'dune_fennec_fox', weight: 14, groupMin: 1, groupMax: 2 },
      { creatureId: 'beach_sand_crab', weight: 18, groupMin: 1, groupMax: 2 },
      { creatureId: 'offshore_leaping_dolphin', weight: 20, groupMin: 1, groupMax: 2 },
    ],
  }),
  plateau: Object.freeze({
    id: 'plateau',
    nameZh: '断层高原与寒风台地',
    species: [
      { creatureId: 'bactrian_pack_camel', weight: 24, groupMin: 2, groupMax: 3 },
      { creatureId: 'steppe_saiga_antelope', weight: 24, groupMin: 2, groupMax: 4 },
      { creatureId: 'plateau_woolly_yak', weight: 26, groupMin: 2, groupMax: 3 },
      { creatureId: 'steppe_hunting_falcon', weight: 18, groupMin: 1, groupMax: 2 },
      { creatureId: 'highland_ibex', weight: 18, groupMin: 1, groupMax: 2 },
      { creatureId: 'alpine_marmot', weight: 14, groupMin: 2, groupMax: 3 },
    ],
  }),
  high_mountain: Object.freeze({
    id: 'high_mountain',
    nameZh: '崇山孤峰与断崖峭壁',
    species: [
      { creatureId: 'wild_cliff_griffon', weight: 24, groupMin: 1, groupMax: 2 },
      { creatureId: 'highland_ibex', weight: 26, groupMin: 1, groupMax: 2 },
      { creatureId: 'alpine_marmot', weight: 20, groupMin: 2, groupMax: 3 },
      { creatureId: 'clockwork_carrier_beetle', weight: 14, groupMin: 1, groupMax: 2 },
      { creatureId: 'cavern_crystal_stag_beetle', weight: 14, groupMin: 1, groupMax: 2 },
      { creatureId: 'snow_leopard', weight: 14, groupMin: 1, groupMax: 1 },
    ],
  }),
  snow_mountain: Object.freeze({
    id: 'snow_mountain',
    nameZh: '巍峨雪山与极寒冰原',
    species: [
      { creatureId: 'frost_musk_ox', weight: 24, groupMin: 3, groupMax: 4 },
      { creatureId: 'snow_leopard', weight: 18, groupMin: 1, groupMax: 2 },
      { creatureId: 'snow_crane', weight: 18, groupMin: 1, groupMax: 2 },
      { creatureId: 'glacial_mammoth_calf', weight: 18, groupMin: 1, groupMax: 2 },
      { creatureId: 'snow_hare', weight: 20, groupMin: 2, groupMax: 3 },
      { creatureId: 'frost_winter_wolf', weight: 14, groupMin: 1, groupMax: 2 },
    ],
  }),
  volcano: Object.freeze({
    id: 'volcano',
    nameZh: '活火山口与黑曜熔岩荒原',
    species: [
      { creatureId: 'obsidian_basilisk', weight: 24, groupMin: 1, groupMax: 2 },
      { creatureId: 'ash_cinder_vulture', weight: 20, groupMin: 1, groupMax: 2 },
      { creatureId: 'magma_salamander', weight: 24, groupMin: 1, groupMax: 2 },
      { creatureId: 'obsidian_lava_scorpion', weight: 20, groupMin: 1, groupMax: 2 },
      { creatureId: 'cinderwing_fire_crow', weight: 16, groupMin: 1, groupMax: 2 },
    ],
  }),
  lake: Object.freeze({
    id: 'lake',
    nameZh: '内陆大湖与幽暗芦沼',
    species: [
      { creatureId: 'lake_black_swan', weight: 24, groupMin: 2, groupMax: 2 },
      { creatureId: 'mistfen_giant_salamander', weight: 18, groupMin: 1, groupMax: 2 },
      { creatureId: 'swamp_snapping_turtle', weight: 18, groupMin: 1, groupMax: 2 },
      { creatureId: 'white_heron', weight: 16, groupMin: 1, groupMax: 2 },
      { creatureId: 'river_mallard', weight: 18, groupMin: 2, groupMax: 3 },
      { creatureId: 'marsh_giant_crocodile', weight: 16, groupMin: 1, groupMax: 2 },
    ],
  }),
  river: Object.freeze({
    id: 'river',
    nameZh: '蜿蜒河流与峡谷浅滩',
    species: [
      { creatureId: 'river_beaver', weight: 24, groupMin: 2, groupMax: 3 },
      { creatureId: 'riverbank_otter', weight: 22, groupMin: 2, groupMax: 2 },
      { creatureId: 'swimming_fish_school', weight: 24, groupMin: 1, groupMax: 1 },
      { creatureId: 'river_mallard', weight: 16, groupMin: 1, groupMax: 2 },
      { creatureId: 'white_heron', weight: 14, groupMin: 1, groupMax: 2 },
    ],
  }),

});

export const HOSTILE_FACTION_TERRITORIES = Object.freeze({
  crimson_fang_goblin_territory: Object.freeze({
    id: 'crimson_fang_goblin_territory',
    nameZh: '赤牙地精劫掠荒原领',
    centers: [
      { x: -116, z: -92, radius: 66 },
      { x: 75, z: -135, radius: 56 },
    ],
    exclusiveSpecies: ['goblin_warg_raider'],
    warningRumorsZh: '前方赤牙地精哨卡一带游荡着披挂赤铁刺甲的地精座狼骑手队，商旅切勿单骑夜行！',
  }),
  undead_scourge_barrow_territory: Object.freeze({
    id: 'undead_scourge_barrow_territory',
    nameZh: '亡灵天灾古冢阴霾领',
    centers: [
      { x: 35, z: -205, radius: 64 },
      { x: -166, z: 146, radius: 52 },
    ],
    exclusiveSpecies: ['skeletal_dreadsteed', 'carrion_plague_hound'],
    warningRumorsZh: '碎颅古冢与沉钟外围阴雾弥漫，夜间有燃着幽青冥火的骸骨战马与天灾腐尸猎犬成群巡弋！',
  }),
  cinder_crown_cult_territory: Object.freeze({
    id: 'cinder_crown_cult_territory',
    nameZh: '烬冠教团深渊裂冠领',
    centers: [
      { x: -24, z: -316, radius: 74 },
      { x: 36, z: -432, radius: 78 },
    ],
    exclusiveSpecies: ['abyssal_hellhound'],
    warningRumorsZh: '北境破火山口已被烬冠教团封锁，戴着黑曜铁链的深渊猎魔犬正循着活人气息搜山！',
  }),
  frostbone_troll_glacier_territory: Object.freeze({
    id: 'frostbone_troll_glacier_territory',
    nameZh: '霜骸氏族极寒冰渊领',
    centers: [
      { x: 185, z: -285, radius: 70 },
      { x: -235, z: -395, radius: 72 },
    ],
    exclusiveSpecies: ['ice_troll', 'frost_winter_wolf'],
    warningRumorsZh: '霜脊雪线以北盘踞着霜骸雪巨魔与极寒头狼群，没有火焰法术或火油瓶千万别贸然深入！',
  }),
  mire_shadow_blight_territory: Object.freeze({
    id: 'mire_shadow_blight_territory',
    nameZh: '幽沼毒契与暗影裂隙领',
    centers: [
      { x: -316, z: -52, radius: 62 },
      { x: -112, z: 318, radius: 58 },
    ],
    exclusiveSpecies: ['giant_phase_spider', 'venom_mist_lizard', 'marsh_giant_crocodile'],
    warningRumorsZh: '西境天坑与南泽深处潜伏着相位巨蛛与毒雾蜥群，记得备足解毒药剂再下道！',
  }),
});

export const ALLOWED_TERRAINS_BY_SPECIES = Object.freeze({
  wild_mustang_herd: ['plains'],
  meadow_donkey: ['plains', 'hills'],
  pasture_wool_sheep: ['plains', 'hills'],
  shepherd_collie_dog: ['plains', 'hills'],
  woodland_pheasant: ['plains', 'hills'],
  red_stag: ['hills', 'high_mountain'],
  forest_doe: ['hills', 'plains'],
  wild_boar: ['hills', 'plateau'],
  red_fox: ['hills', 'plains'],
  coastal_seagull: ['ocean'],
  beach_sand_crab: ['ocean'],
  offshore_leaping_dolphin: ['ocean'],
  plateau_woolly_yak: ['plateau', 'snow_mountain'],
  wild_cliff_griffon: ['high_mountain', 'snow_mountain'],
  griffon_skyhunter: ['high_mountain', 'plateau', 'snow_mountain'],
  highland_hunting_falcon: ['plateau', 'high_mountain'],
  highland_ibex: ['high_mountain', 'plateau', 'snow_mountain'],
  snow_hare: ['snow_mountain'],
  glacial_mammoth_calf: ['snow_mountain'],
  frost_winter_wolf: ['snow_mountain'],
  sapphire_frost_slime: ['snow_mountain'],
  ice_troll: ['snow_mountain'],
  magma_salamander: ['volcano'],
  obsidian_lava_scorpion: ['volcano'],
  cinderwing_fire_crow: ['volcano'],
  ruby_flame_slime: ['volcano'],
  abyssal_hellhound: ['volcano'],
  red_wyrmling: ['volcano'],
  marsh_giant_crocodile: ['lake'],
  venom_mist_lizard: ['lake', 'hills'],
  white_heron: ['lake', 'river'],
  river_mallard: ['lake', 'river'],
  swimming_fish_school: ['river', 'lake', 'ocean'],
  golden_koi_solo: ['lake', 'river'],
  giant_river_crab: ['river', 'lake', 'ocean'],
  mossback_tortoise: ['lake', 'hills'],
  emerald_slime: ['hills', 'plains', 'lake'],
  metal_king_slime: ['hills', 'high_mountain', 'snow_mountain', 'volcano'],
  treasure_mimic: ['hills', 'plateau', 'ocean', 'volcano'],
  quicksilver_golem: ['high_mountain', 'plateau'],
  treant_guardian: ['hills'],
  goblin_warg_raider: ['hills', 'plateau', 'plains'],
  skeletal_dreadsteed: ['hills', 'lake', 'plains'],
  carrion_plague_hound: ['hills', 'lake', 'plains'],
  giant_phase_spider: ['hills', 'lake'],
  bactrian_pack_camel: ['plateau', 'plains', 'hills'],
  steppe_hunting_falcon: ['plateau', 'plains', 'high_mountain'],
  ancient_moss_treant: ['hills', 'plains'],
  snow_crane: ['snow_mountain', 'high_mountain', 'lake'],
  clockwork_carrier_beetle: ['high_mountain', 'hills', 'plateau'],
  mistfen_giant_salamander: ['lake', 'river', 'hills'],
  river_beaver: ['river', 'lake', 'hills', 'plains'],
  snow_leopard: ['snow_mountain', 'high_mountain'],
  alpine_marmot: ['high_mountain', 'plateau', 'snow_mountain'],
  coastal_sea_turtle: ['ocean'],
  truffle_wild_boar: ['hills', 'plains'],
  steppe_saiga_antelope: ['plateau', 'plains'],
  forest_badger: ['hills', 'plains'],
  meadow_ringneck_pheasant: ['plains', 'hills'],
  coastal_pelican: ['ocean', 'lake'],
  coral_giant_hermit_crab: ['ocean'],
  lake_black_swan: ['lake', 'river'],
  obsidian_basilisk: ['volcano'],
  ash_cinder_vulture: ['volcano', 'plateau', 'high_mountain'],
  swamp_snapping_turtle: ['lake', 'river', 'hills'],
  cavern_crystal_stag_beetle: ['hills', 'high_mountain', 'plateau'],
  frost_musk_ox: ['snow_mountain', 'plateau'],
  dune_fennec_fox: ['ocean', 'plains', 'plateau'],
  riverbank_otter: ['river', 'lake', 'hills', 'plains'],
  // Legacy Dungeon-Outskirt & Stronghold Species (15 remaining)
  owlbear: ['hills', 'plains'],
  dire_wolf: ['hills', 'plateau', 'plains'],
  myconid_sovereign: ['hills', 'lake'],
  myconid_sprout: ['hills', 'lake'],
  spectator_beholder: ['hills', 'plateau', 'high_mountain'],
  gnoll_fang_lord: ['plateau', 'hills', 'plains'],
  bugbear_chieftain: ['hills', 'plateau', 'plains'],
  duergar_hammerer: ['high_mountain', 'volcano', 'hills', 'plateau'],
  drow_shadowblade: ['hills', 'high_mountain', 'lake'],
  wight_death_knight: ['hills', 'lake', 'plains'],
  swamp_hag: ['lake', 'hills'],
  inquisitor_justiciar: ['plains', 'hills', 'plateau'],
  blackwake_corsair: ['ocean', 'river', 'lake'],
  bronze_wyrmling: ['ocean', 'high_mountain', 'hills'],
  obsidian_avatar: ['volcano'],
  // V18 18 Isekai & Delicious-in-Dungeon Species
  gelatinous_mana_slime: ['plains', 'hills', 'river', 'lake'],
  walking_shriek_mushroom: ['hills', 'plains', 'lake'],
  treasure_chest_mimic: ['plateau', 'high_mountain', 'hills'],
  screaming_mandrake: ['hills', 'plains', 'lake'],
  colonial_living_armor: ['hills', 'high_mountain', 'plateau'],
  basilisk_cockatrice: ['high_mountain', 'plateau', 'hills'],
  giant_dungeon_scorpion: ['plateau', 'high_mountain', 'volcano', 'hills'],
  kelpie_water_steed: ['river', 'lake', 'hills', 'plains'],
  barometz_plant_lamb: ['hills', 'plains'],
  crimson_labyrinth_red_dragon: ['volcano', 'high_mountain'],
  dungeon_cleaner_beetle: ['hills', 'plateau', 'high_mountain'],
  appraisal_grimoire_beholder: ['plateau', 'hills', 'high_mountain', 'lake'],
  horned_almiraj_rabbit: ['plains', 'hills'],
  dungeon_orc_forager: ['hills', 'plateau', 'plains'],
  kobold_trapwright: ['hills', 'high_mountain', 'plateau'],
  harpy_cliff_songstress: ['high_mountain', 'plateau', 'hills'],
  dryad_blossom_spirit: ['hills', 'plains'],
  demon_general_dullahan: ['plateau', 'hills', 'volcano', 'plains'],
  // V19 R2-04: 24 Plain-Named 5-Tier Foundational Natural Fauna Allowed Terrains
  sparrow: ['plains', 'hills'],
  crow: ['plains', 'hills', 'plateau'],
  squirrel: ['hills', 'plains', 'high_mountain'],
  frog: ['river', 'lake', 'plains', 'hills'],
  river_crab: ['river', 'lake', 'ocean', 'plains', 'hills'],
  field_mouse: ['plains', 'hills'],
  hedgehog: ['hills', 'plains'],
  wild_hare: ['plains', 'hills'],
  hen_and_rooster: ['plains', 'hills'],
  mallard_duck: ['river', 'lake'],
  seagull: ['ocean', 'lake'],
  badger: ['hills', 'plains'],
  salmon_trout: ['river', 'lake'],
  sheep: ['plains', 'hills'],
  goat: ['hills', 'plateau', 'high_mountain'],
  spotted_deer: ['hills', 'plains'],
  gray_wolf: ['hills', 'plateau', 'plains'],
  brown_bear: ['hills', 'river', 'plains', 'high_mountain'],
  farm_ox: ['plains', 'hills'],
  moose_elk: ['snow_mountain', 'hills', 'lake', 'high_mountain'],
  harbor_seal: ['ocean'],
  baleen_whale: ['ocean'],
  giant_sea_turtle: ['ocean'],
  woolly_mammoth: ['snow_mountain', 'plateau'],
});

export function isSpeciesAllowedInMacroTerrain(creatureId, macroTerrain, hostileFactionId = null, workingRole = null) {
  if (workingRole === 'wandering_peddler_pack_donkey' || workingRole === 'waystation_relay_horse') {
    return macroTerrain !== 'ocean' && macroTerrain !== 'volcano' && macroTerrain !== 'snow_mountain';
  }
  const lootEntry = FAUNA_LOOT_AND_INGREDIENT_TABLE[creatureId];
  if (lootEntry?.hostileFactionId) {
    if (hostileFactionId && hostileFactionId === lootEntry.hostileFactionId) return true;
  }
  const allowed = ALLOWED_TERRAINS_BY_SPECIES[creatureId];
  if (!allowed) return true;
  return allowed.includes(macroTerrain);
}

export const BIOME_FAUNA_SPAWN_PROFILES = Object.freeze({
  emerald_druid_grove: [
    { creatureId: 'red_stag', weight: 20, groupMin: 1, groupMax: 2 },
    { creatureId: 'forest_doe', weight: 20, groupMin: 2, groupMax: 3 },
    { creatureId: 'walking_shriek_mushroom', weight: 22, groupMin: 3, groupMax: 4 },
    { creatureId: 'screaming_mandrake', weight: 16, groupMin: 2, groupMax: 3 },
    { creatureId: 'dryad_blossom_spirit', weight: 14, groupMin: 1, groupMax: 2 },
    { creatureId: 'barometz_plant_lamb', weight: 14, groupMin: 1, groupMax: 2 },
    { creatureId: 'wild_boar', weight: 16, groupMin: 1, groupMax: 2 },
    { creatureId: 'red_fox', weight: 14, groupMin: 1, groupMax: 1 },
    { creatureId: 'emerald_slime', weight: 12, groupMin: 1, groupMax: 2 },
    { creatureId: 'mossback_tortoise', weight: 8, groupMin: 1, groupMax: 1 },
  ],
  windmill_terraced_fields: [
    { creatureId: 'wild_mustang_herd', weight: 24, groupMin: 2, groupMax: 3 },
    { creatureId: 'horned_almiraj_rabbit', weight: 24, groupMin: 2, groupMax: 3 },
    { creatureId: 'gelatinous_mana_slime', weight: 18, groupMin: 1, groupMax: 2 },
    { creatureId: 'meadow_donkey', weight: 18, groupMin: 1, groupMax: 2 },
    { creatureId: 'pasture_wool_sheep', weight: 20, groupMin: 2, groupMax: 3 },
    { creatureId: 'shepherd_collie_dog', weight: 12, groupMin: 1, groupMax: 1 },
    { creatureId: 'woodland_pheasant', weight: 14, groupMin: 1, groupMax: 2 },
    { creatureId: 'red_fox', weight: 10, groupMin: 1, groupMax: 1 },
  ],
  alpine_snow_ridge: [
    { creatureId: 'snow_hare', weight: 24, groupMin: 2, groupMax: 3 },
    { creatureId: 'glacial_mammoth_calf', weight: 20, groupMin: 1, groupMax: 2 },
    { creatureId: 'wild_cliff_griffon', weight: 18, groupMin: 1, groupMax: 1 },
    { creatureId: 'frost_winter_wolf', weight: 18, groupMin: 1, groupMax: 2 },
    { creatureId: 'highland_ibex', weight: 16, groupMin: 1, groupMax: 2 },
    { creatureId: 'sapphire_frost_slime', weight: 10, groupMin: 1, groupMax: 1 },
  ],
  willow_reed_marsh: [
    { creatureId: 'river_mallard', weight: 24, groupMin: 2, groupMax: 3 },
    { creatureId: 'white_heron', weight: 22, groupMin: 1, groupMax: 2 },
    { creatureId: 'marsh_giant_crocodile', weight: 20, groupMin: 1, groupMax: 2 },
    { creatureId: 'venom_mist_lizard', weight: 18, groupMin: 1, groupMax: 2 },
    { creatureId: 'mossback_tortoise', weight: 10, groupMin: 1, groupMax: 1 },
  ],
  shipwreck_river_cove: [
    { creatureId: 'coastal_seagull', weight: 32, groupMin: 2, groupMax: 3 },
    { creatureId: 'beach_sand_crab', weight: 28, groupMin: 1, groupMax: 2 },
    { creatureId: 'offshore_leaping_dolphin', weight: 22, groupMin: 1, groupMax: 2 },
    { creatureId: 'giant_river_crab', weight: 18, groupMin: 1, groupMax: 2 },
  ],
  travertine_hot_springs: [
    { creatureId: 'white_heron', weight: 32, groupMin: 1, groupMax: 2 },
    { creatureId: 'river_mallard', weight: 28, groupMin: 1, groupMax: 2 },
    { creatureId: 'mossback_tortoise', weight: 20, groupMin: 1, groupMax: 1 },
  ],
  basalt_hex_cliffs: [
    { creatureId: 'highland_ibex', weight: 32, groupMin: 1, groupMax: 2 },
    { creatureId: 'wild_cliff_griffon', weight: 26, groupMin: 1, groupMax: 1 },
    { creatureId: 'highland_hunting_falcon', weight: 22, groupMin: 1, groupMax: 1 },
    { creatureId: 'griffon_skyhunter', weight: 14, groupMin: 1, groupMax: 1 },
  ],
  karst_cascade_pillars: [
    { creatureId: 'red_stag', weight: 24, groupMin: 1, groupMax: 2 },
    { creatureId: 'white_heron', weight: 22, groupMin: 1, groupMax: 2 },
    { creatureId: 'wild_cliff_griffon', weight: 18, groupMin: 1, groupMax: 1 },
    { creatureId: 'mossback_tortoise', weight: 16, groupMin: 1, groupMax: 1 },
  ],
  myconid_sinkhole: [
    { creatureId: 'venom_mist_lizard', weight: 28, groupMin: 1, groupMax: 2 },
    { creatureId: 'emerald_slime', weight: 28, groupMin: 1, groupMax: 2 },
    { creatureId: 'treasure_mimic', weight: 22, groupMin: 1, groupMax: 1 },
    { creatureId: 'metal_king_slime', weight: 16, groupMin: 1, groupMax: 1 },
  ],
  sandstone_wind_arches: [
    { creatureId: 'plateau_woolly_yak', weight: 36, groupMin: 2, groupMax: 3 },
    { creatureId: 'highland_ibex', weight: 28, groupMin: 1, groupMax: 2 },
    { creatureId: 'highland_hunting_falcon', weight: 24, groupMin: 1, groupMax: 1 },
  ],
  obsidian_fumarole_rift: [
    { creatureId: 'magma_salamander', weight: 34, groupMin: 1, groupMax: 2 },
    { creatureId: 'obsidian_lava_scorpion', weight: 26, groupMin: 1, groupMax: 2 },
    { creatureId: 'cinderwing_fire_crow', weight: 22, groupMin: 1, groupMax: 2 },
    { creatureId: 'ruby_flame_slime', weight: 18, groupMin: 1, groupMax: 1 },
  ],
  dragon_fossil_wastes: [
    { creatureId: 'plateau_woolly_yak', weight: 34, groupMin: 1, groupMax: 2 },
    { creatureId: 'highland_ibex', weight: 28, groupMin: 1, groupMax: 2 },
    { creatureId: 'highland_hunting_falcon', weight: 22, groupMin: 1, groupMax: 1 },
  ],
});

/**
 * Curated Open-World Fishing Hotspots where visible 3D underwater fish schools
 * (and surface ducks/wading herons) gather right out of the box!
 * Note: Outer Mill Gorge pools sit at z = +29m and z = -31m — completely outside
 * the central stone bridge battlefield (z = +4.5m), giving players immediate scenic
 * river fishing just downstream/upstream of the tavern & waterwheel!
 */
export const CONTINENT_FISHING_HOTSPOTS = Object.freeze([
  {
    id: 'fish_spot_mill_downstream_pool',
    nameZh: '水车峡谷南湾碧潭垂钓点',
    biomeId: 'basalt_hex_cliffs',
    x: 2.5,
    z: 41.0,
    waterY: WATER_LEVEL_Y,
    radiusX: 3.4,
    radiusZ: 2.0,
    hasMonarchKoi: false,
  },
  {
    id: 'fish_spot_mill_upstream_falls',
    nameZh: '飞瀑上游回水潭垂钓点',
    biomeId: 'karst_cascade_pillars',
    x: -2.0,
    z: -39.0,
    waterY: WATER_LEVEL_Y,
    radiusX: 3.0,
    radiusZ: 1.8,
    hasMonarchKoi: true,
  },
  {
    id: 'fish_spot_greyhaven_delta',
    nameZh: '灰港渡镇三角洲渔码头',
    biomeId: 'shipwreck_river_cove',
    x: -232.0,
    z: 56.0,
    waterY: WATER_LEVEL_Y,
    radiusX: 4.5,
    radiusZ: 2.6,
    hasMonarchKoi: false,
  },
  {
    id: 'fish_spot_sunken_abbey_cloister',
    nameZh: '沉钟水庭遗迹莲池钓台',
    biomeId: 'willow_reed_marsh',
    x: -146.0,
    z: 136.0,
    waterY: WATER_LEVEL_Y,
    radiusX: 3.8,
    radiusZ: 2.2,
    hasMonarchKoi: true,
  },
  {
    id: 'fish_spot_mist_willow_causeway',
    nameZh: '烟柳芦荡沉木栈桥渔湾',
    biomeId: 'willow_reed_marsh',
    x: -78.0,
    z: 270.0,
    waterY: WATER_LEVEL_Y,
    radiusX: 4.2,
    radiusZ: 2.4,
    hasMonarchKoi: false,
  },
  {
    id: 'fish_spot_broken_galleon_shoal',
    nameZh: '碎帆沉船龙骨暗礁渔场',
    biomeId: 'shipwreck_river_cove',
    x: -386.0,
    z: 376.0,
    waterY: WATER_LEVEL_Y,
    radiusX: 4.6,
    radiusZ: 2.5,
    hasMonarchKoi: false,
  },
  {
    id: 'fish_spot_jade_veil_cascade',
    nameZh: '翠帘叠瀑天生桥深潭',
    biomeId: 'karst_cascade_pillars',
    x: 72.0,
    z: 360.0,
    waterY: WATER_LEVEL_Y,
    radiusX: 3.8,
    radiusZ: 2.2,
    hasMonarchKoi: true,
  },
  {
    id: 'fish_spot_blackwake_smuggler_cove',
    nameZh: '黑帆水洞暗河出口渔点',
    biomeId: 'shipwreck_river_cove',
    x: -282.0,
    z: 158.0,
    waterY: WATER_LEVEL_Y,
    radiusX: 4.0,
    radiusZ: 2.3,
    hasMonarchKoi: false,
  },
  {
    id: 'fish_spot_travertine_warm_pool',
    nameZh: '瑶月钙华暖泉灵鲤池',
    biomeId: 'travertine_hot_springs',
    x: -244.0,
    z: 234.0,
    waterY: 5.5,
    radiusX: 2.8,
    radiusZ: 1.8,
    hasMonarchKoi: true,
  },
  {
    id: 'fish_spot_titan_organ_rapids',
    nameZh: '巨神六方崖激流回水湾',
    biomeId: 'basalt_hex_cliffs',
    x: 274.0,
    z: -36.0,
    waterY: WATER_LEVEL_Y,
    radiusX: 3.6,
    radiusZ: 2.1,
    hasMonarchKoi: false,
  },
]);

/* ============================================================================
 * 2B. Adaptive 3D Behemoth Lair Clearing & Nest Arena Engine (18m ~ 34m Radius)
 *     Eliminates cramped forest/ravine boss spawns by dynamically selecting open
 *     flat highlands and constructing biome-matched 3D monumental lair arenas:
 *       1) scorched_dragon_crater      (焦土龙巢熔岩岩环)
 *       2) behemoth_bone_totem_ring    (巨兽骸骨领地界碑环)
 *       3) frost_crystal_beast_plateau (寒霜晶簇兽穴台地)
 *       4) ancient_moss_tree_sanctum   (古树苔藓圣环)
 * ========================================================================== */

export const BEHEMOTH_LAIR_MIN_RADIUS_M = 18.0;
export const BEHEMOTH_LAIR_MAX_RADIUS_M = 34.0;

export const BEHEMOTH_LAIR_STYLES = Object.freeze({
  scorched_dragon_crater: Object.freeze({
    id: 'scorched_dragon_crater',
    nameZh: '焦土龙巢熔岩岩环',
    pillarCountBase: 12,
    stoneA: 0x27272a,
    stoneB: 0x3f3f46,
    stoneAo: 0x141417,
    accentHex: 0x57534e,
    glowHex: 0xff5722,
  }),
  behemoth_bone_totem_ring: Object.freeze({
    id: 'behemoth_bone_totem_ring',
    nameZh: '巨兽骸骨领地界碑环',
    pillarCountBase: 10,
    stoneA: 0x78716c,
    stoneB: 0xa8a29e,
    stoneAo: 0x44403c,
    accentHex: 0xe7e5e4,
    glowHex: 0xf59e0b,
  }),
  frost_crystal_beast_plateau: Object.freeze({
    id: 'frost_crystal_beast_plateau',
    nameZh: '寒霜晶簇兽穴台地',
    pillarCountBase: 11,
    stoneA: 0x475569,
    stoneB: 0x64748b,
    stoneAo: 0x1e293b,
    accentHex: 0xcbd5e1,
    glowHex: 0x38bdf8,
  }),
  ancient_moss_tree_sanctum: Object.freeze({
    id: 'ancient_moss_tree_sanctum',
    nameZh: '古树苔藓圣环',
    pillarCountBase: 10,
    stoneA: 0x57534e,
    stoneB: 0x4d7c0f,
    stoneAo: 0x292524,
    accentHex: 0x452c1e,
    glowHex: 0x34d399,
  }),
});

// Fixed world coordinates & clearance radii of Settlements Group A & Strongholds Group B
// ensuring 0 collision even when WildernessFaunaManager3D runs standalone without WorldDirector.
const KNOWN_SETTLEMENT_AND_STRONGHOLD_EXCLUSIONS = Object.freeze([
  { id: 'settlement_greyhaven_port', x: -245, z: 45, radius: 36 },
  { id: 'settlement_copperanvil_hold', x: -220, z: -195, radius: 36 },
  { id: 'settlement_goldensheaf_hamlet', x: 95, z: 185, radius: 36 },
  { id: 'settlement_starfall_observatory', x: 265, z: -210, radius: 34 },
  { id: 'settlement_emerald_grove', x: 235, z: 35, radius: 36 },
  { id: 'settlement_myconid_grotto', x: -75, z: 235, radius: 34 },
  { id: 'dungeon_ironthorn_tollgate', x: 75, z: -135, radius: 24 },
  { id: 'dungeon_blackwake_cove', x: -295, z: 165, radius: 25 },
  { id: 'dungeon_shattered_barrow', x: 35, z: -205, radius: 24 },
  { id: 'dungeon_duergar_foundry', x: -165, z: -255, radius: 24 },
  { id: 'dungeon_frostridge_crag', x: 185, z: -285, radius: 24 },
  { id: 'dungeon_inquisitor_gaol', x: 255, z: 195, radius: 25 },
]);

const CURATED_CONTINENT_BEHEMOTH_LAIR_SEEDS = Object.freeze([
  {
    lairId: 'lair_emerald_mossback_elder',
    titleZh: '翠环古苔圣环领地',
    creatureId: 'mossback_tortoise',
    archetypeId: 'chelonian_worldback',
    scaleClass: 'alpha_elite',
    dorsalMutation: 'autumn_tree',
    affix: 'verdant_moss',
    lairType: 'ancient_moss_tree_sanctum',
    biomeId: 'emerald_druid_grove',
    nominalX: -108,
    nominalZ: 82,
    useArchetypeRig: true,
  },
  {
    lairId: 'lair_karst_worldback_colossus',
    titleZh: '叠瀑世界背残塔龟王圣域',
    creatureId: 'mossback_tortoise',
    archetypeId: 'chelonian_worldback',
    scaleClass: 'colossal_apex',
    dorsalMutation: 'ruined_watchtower',
    affix: 'verdant_moss',
    lairType: 'ancient_moss_tree_sanctum',
    biomeId: 'karst_cascade_pillars',
    nominalX: 118,
    nominalZ: 334,
    useArchetypeRig: true,
  },
  {
    lairId: 'lair_sandstone_griffon_overlord',
    titleZh: '赤砂骸骨界碑狮鹫王巢',
    creatureId: 'griffon_skyhunter',
    archetypeId: 'avian_griffon_raptor',
    scaleClass: 'huge_behemoth',
    affix: 'storm_bronze',
    crownMutation: 'thunderbird_lightning_plumes',
    lairType: 'behemoth_bone_totem_ring',
    biomeId: 'sandstone_wind_arches',
    nominalX: 326,
    nominalZ: 294,
    useArchetypeRig: true,
  },
  {
    lairId: 'lair_frostridge_direwolf_monarch',
    titleZh: '霜脊寒晶巨狼王兽穴台地',
    creatureId: 'frost_winter_wolf',
    archetypeId: 'lupine_feline_predator',
    scaleClass: 'alpha_elite',
    affix: 'glacial_frost',
    crownMutation: 'frost_mane_crest',
    dorsalMutation: 'razor_spine_spikes',
    tailMutation: 'twin_whip_tails',
    lairType: 'frost_crystal_beast_plateau',
    biomeId: 'alpine_snow_ridge',
    nominalX: 242,
    nominalZ: -362,
    useArchetypeRig: true,
  },
  {
    lairId: 'lair_wastes_cinder_elder_wyvern',
    titleZh: '北渊火山口焦土熔岩龙巢',
    creatureId: 'red_wyrmling',
    archetypeId: 'winged_wyvern_draconic',
    scaleClass: 'colossal_apex',
    affix: 'ember_cinder',
    crownMutation: 'royal_crown_dragon_horns',
    dorsalMutation: 'bat_membrane_wings',
    tailMutation: 'spiked_tail_mace',
    lairType: 'scorched_dragon_crater',
    biomeId: 'obsidian_fumarole_rift',
    nominalX: -144,
    nominalZ: -436,
    useArchetypeRig: true,
  },
  {
    lairId: 'lair_basalt_rune_furnace_titan',
    titleZh: '六方断崖山岭泰坦熔炉台',
    creatureId: 'quicksilver_golem',
    archetypeId: 'colossal_golem_titan',
    scaleClass: 'huge_behemoth',
    affix: 'mithril_arcane',
    dorsalMutation: 'pauldron_watchtowers',
    tailMutation: 'asymmetric_crystal_crusher_arm',
    lairType: 'scorched_dragon_crater',
    biomeId: 'basalt_hex_cliffs',
    nominalX: 334,
    nominalZ: -96,
    useArchetypeRig: true,
  },
  {
    lairId: 'lair_marsh_penta_hydra_sanctum',
    titleZh: '深泽五首海德拉古苔祭环',
    creatureId: 'giant_river_crab',
    archetypeId: 'serpentine_hydra',
    scaleClass: 'huge_behemoth',
    affix: 'abyssal_void',
    crownMutation: 'penta_hydra_heads',
    lairType: 'ancient_moss_tree_sanctum',
    biomeId: 'willow_reed_marsh',
    nominalX: -116,
    nominalZ: 348,
    useArchetypeRig: true,
  },
  {
    lairId: 'lair_grove_amber_treant_sovereign',
    titleZh: '西境森海古树精魂圣环',
    creatureId: 'treant_guardian',
    archetypeId: 'sylvan_treant_fey',
    scaleClass: 'huge_behemoth',
    affix: 'amber_spore',
    crownMutation: 'autumn_crimson_canopy',
    lairType: 'ancient_moss_tree_sanctum',
    biomeId: 'emerald_druid_grove',
    nominalX: -336,
    nominalZ: 122,
    useArchetypeRig: true,
  },
]);

const SHARED_BEHEMOTH_LAIR_ZONES_KEY = '__CINDER_ACTIVE_BEHEMOTH_LAIR_EXCLUSION_ZONES__';
const BEHEMOTH_LAIR_GEOMETRY_CACHE = new Map();
const _SHARED_MACRO_WORLD_GRAPHS_KEY = '__CINDER_V19_SHARED_MACRO_WORLD_GRAPHS__';
function _resolveSharedMacroWorldGraph(seed = 'CINDER-7042-GORGE') {
  const key = String(seed || 'CINDER-7042-GORGE').split('::')[0] || 'CINDER-7042-GORGE';
  if (typeof MacroWorldGraph?.getShared === 'function') {
    return MacroWorldGraph.getShared(key);
  }
  if (!globalThis[_SHARED_MACRO_WORLD_GRAPHS_KEY]) {
    globalThis[_SHARED_MACRO_WORLD_GRAPHS_KEY] = new Map();
  }
  const sharedMap = globalThis[_SHARED_MACRO_WORLD_GRAPHS_KEY];
  let inst = sharedMap.get(key);
  if (!inst) {
    inst = new MacroWorldGraph(key);
    sharedMap.set(key, inst);
  }
  return inst;
}

let _SHARED_NOCTURNAL_VOXEL_ASSETS = null;
function _getSharedNocturnalVoxelAssets() {
  if (!_SHARED_NOCTURNAL_VOXEL_ASSETS) {
    _SHARED_NOCTURNAL_VOXEL_ASSETS = {
      fireflyMat: new THREE.MeshBasicMaterial({ color: 0xbef264 }),
      owlBodyMat: new THREE.MeshStandardMaterial({ color: 0x5c4938, roughness: 0.85 }),
      owlEyeMat: new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
      moteGeom: new THREE.BoxGeometry(0.09, 0.09, 0.09),
      owlTorsoGeom: new THREE.BoxGeometry(0.26, 0.34, 0.24),
      owlWingGeom: new THREE.BoxGeometry(0.38, 0.06, 0.20),
      owlEyeGeom: new THREE.BoxGeometry(0.05, 0.05, 0.04),
    };
  }
  return _SHARED_NOCTURNAL_VOXEL_ASSETS;
}

export function getActiveBehemothLairExclusionZones() {
  const list = globalThis[SHARED_BEHEMOTH_LAIR_ZONES_KEY];
  return Array.isArray(list) ? list.map((z) => ({ ...z })) : [];
}

function getOrBuildLairPropTemplate(cacheKey, voxelSize, originOffset, buildVolumeFn) {
  const fullKey = `${cacheKey}:${voxelSize}`;
  let tpl = BEHEMOTH_LAIR_GEOMETRY_CACHE.get(fullKey);
  if (tpl) return tpl;
  const vol = buildVolumeFn();
  const built = buildVoxelMeshGroup(vol, voxelSize, originOffset, {});
  let solidGeometry = null;
  let emissiveGeometry = null;
  let defaultPbrMat = null;
  let defaultEmissiveMat = null;
  const stats = built.userData.voxelStats || { solidQuads: 0, emissiveQuads: 0 };
  for (const ch of built.children) {
    if (ch.name === 'voxel_solid') {
      defaultPbrMat = ch.material;
      if (stats.solidQuads > 0) solidGeometry = ch.geometry;
      else if (ch.geometry) ch.geometry.dispose();
    } else if (ch.name === 'voxel_emissive') {
      defaultEmissiveMat = ch.material;
      if (stats.emissiveQuads > 0) emissiveGeometry = ch.geometry;
      else if (ch.geometry) ch.geometry.dispose();
    }
  }
  tpl = {
    solidGeometry,
    emissiveGeometry,
    defaultPbrMat,
    defaultEmissiveMat,
    hasSolid: Boolean(solidGeometry),
    hasEmissive: Boolean(emissiveGeometry),
  };
  BEHEMOTH_LAIR_GEOMETRY_CACHE.set(fullKey, tpl);
  return tpl;
}

function instantiateLairPropMesh(name, tpl, materials, x, y, z, yaw = 0, scale = 1.0) {
  const grp = new THREE.Group();
  grp.name = name;
  grp.position.set(x, y, z);
  grp.rotation.y = yaw;
  if (scale !== 1.0) grp.scale.setScalar(scale);

  const pbrMat = materials?.pbrMaterial || materials?.solid || tpl.defaultPbrMat;
  const emiMat = materials?.emissiveMaterial || materials?.emissive || tpl.defaultEmissiveMat;
  if (tpl.hasSolid) {
    const m = new THREE.Mesh(tpl.solidGeometry, pbrMat);
    m.castShadow = true;
    m.receiveShadow = true;
    grp.add(m);
  }
  if (tpl.hasEmissive) {
    const e = new THREE.Mesh(tpl.emissiveGeometry, emiMat);
    grp.add(e);
  }
  return grp;
}

/**
 * Sculpts cached 3D micro-voxel perimeter monuments & flush threshold slabs for the 4 Lair Arena styles.
 * Every monument includes a 6-voxel (1.44m) downward stone foundation skirt so it embeds cleanly into slopes.
 */
function getLairStyleTemplates(lairType = 'behemoth_bone_totem_ring') {
  const style = BEHEMOTH_LAIR_STYLES[lairType] || BEHEMOTH_LAIR_STYLES.behemoth_bone_totem_ring;
  const vs = 0.24;
  const skirtVox = 6; // 1.44m downward anti-floating foundation skirt

  const primaryMonument = getOrBuildLairPropTemplate(`lair_monument_A_${style.id}`, vs, { x: -4.5 * vs, y: -skirtVox * vs, z: -4.5 * vs }, () => {
    const vol = new MicroVoxelVolume(9, 24, 9);
    const stoneFn = (x, y, z) => (y < skirtVox + 2 ? style.stoneAo : ((x * 13 + y * 7 + z * 19) & 1) ? style.stoneA : style.stoneB);
    // Deep foundation plinth
    vol.cylinder(4, 4, 0, skirtVox + 3, 3.6, 3.2, stoneFn, MAT_MATTE);

    if (style.id === 'scorched_dragon_crater') {
      // Jagged basalt & obsidian crag spire with glowing magma fissure vein
      vol.cylinder(4, 4, skirtVox + 2, 18, 3.0, 1.4, stoneFn, MAT_MATTE);
      vol.box(3, skirtVox + 4, 2, 5, 22, 4, style.stoneA, MAT_MATTE);
      vol.box(4, skirtVox + 3, 5, 4, 15, 6, style.glowHex, MAT_EMISSIVE);
      vol.set(4, 19, 3, style.glowHex, MAT_EMISSIVE);
    } else if (style.id === 'behemoth_bone_totem_ring') {
      // Giant bleached leviathan rib-arch & horned skull boundary stele
      vol.box(2, skirtVox + 2, 3, 6, skirtVox + 6, 5, stoneFn, MAT_MATTE);
      vol.line(4, skirtVox + 6, 4, 4, 21, 2, 1.35, style.accentHex, MAT_MATTE);
      vol.line(4, 14, 3, 1, 17, 5, 0.9, style.accentHex, MAT_MATTE);
      vol.line(4, 14, 3, 7, 17, 5, 0.9, style.accentHex, MAT_MATTE);
      vol.box(3, 11, 5, 5, 12, 6, 0x92400e, MAT_METAL);
      vol.set(3, 15, 5, style.glowHex, MAT_EMISSIVE);
      vol.set(5, 15, 5, style.glowHex, MAT_EMISSIVE);
    } else if (style.id === 'frost_crystal_beast_plateau') {
      // Permafrost slate plinth crowned with multi-spire sapphire rime crystal cluster
      vol.box(2, skirtVox + 1, 2, 6, skirtVox + 6, 6, stoneFn, MAT_METAL);
      vol.line(4, skirtVox + 5, 4, 4, 22, 4, 1.45, style.glowHex, MAT_EMISSIVE);
      vol.line(3, skirtVox + 5, 3, 1, 16, 2, 1.05, style.accentHex, MAT_METAL);
      vol.line(5, skirtVox + 5, 5, 7, 17, 6, 1.05, style.glowHex, MAT_EMISSIVE);
    } else {
      // Moss-draped druidic standing runestone & hollow root arch lantern
      vol.box(2, skirtVox + 1, 3, 6, 19, 5, stoneFn, MAT_MATTE);
      vol.box(3, 19, 3, 5, 21, 5, 0x4d7c0f, MAT_MATTE);
      vol.box(4, skirtVox + 5, 5, 4, 15, 6, style.glowHex, MAT_EMISSIVE);
      vol.line(1, skirtVox + 1, 4, 3, 12, 6, 0.95, style.accentHex, MAT_MATTE);
    }
    return vol;
  });

  const secondaryCairn = getOrBuildLairPropTemplate(`lair_cairn_B_${style.id}`, vs, { x: -3.5 * vs, y: -skirtVox * vs, z: -3.5 * vs }, () => {
    const vol = new MicroVoxelVolume(7, 14, 7);
    const stoneFn = (x, y, z) => (y < skirtVox + 1 ? style.stoneAo : ((x + y + z) & 1) ? style.stoneA : style.stoneB);
    vol.cylinder(3, 3, 0, skirtVox + 4, 2.8, 2.2, stoneFn, MAT_MATTE);
    vol.cylinder(3, 3, skirtVox + 4, 11, 2.0, 1.1, style.accentHex, style.id === 'frost_crystal_beast_plateau' ? MAT_METAL : MAT_MATTE);
    vol.set(3, 11, 3, style.glowHex, MAT_EMISSIVE);
    return vol;
  });

  // Ground-flush arena hearth / rune threshold slab (protrudes only 1 voxel = 0.24m above ground with 1.2m skirt below)
  const floorMedallion = getOrBuildLairPropTemplate(`lair_medallion_${style.id}`, vs, { x: -5.5 * vs, y: -5 * vs, z: -5.5 * vs }, () => {
    const vol = new MicroVoxelVolume(11, 6, 11);
    vol.cylinder(5, 5, 0, 5, 4.8, 4.6, (x, _y, z) => (((x + z) & 1) ? style.stoneA : style.stoneAo), MAT_MATTE);
    vol.set(5, 5, 5, style.glowHex, MAT_EMISSIVE);
    vol.set(5, 5, 2, style.glowHex, MAT_EMISSIVE);
    vol.set(5, 5, 8, style.glowHex, MAT_EMISSIVE);
    vol.set(2, 5, 5, style.glowHex, MAT_EMISSIVE);
    vol.set(8, 5, 5, style.glowHex, MAT_EMISSIVE);
    return vol;
  });

  return { style, primaryMonument, secondaryCairn, floorMedallion };
}

/* ============================================================================
 * 3. WildernessFaunaManager3D — Streaming & Ecological AI State Machine
 * ========================================================================== */

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function wrapAngle(a) {
  let ang = a;
  while (ang > Math.PI) ang -= Math.PI * 2;
  while (ang < -Math.PI) ang += Math.PI * 2;
  return ang;
}

function sampleFaunaObstaclePenetration(wx, wz, entityRadius = 0, obs = null) {
  if (!obs) return null;
  const rEnt = Math.max(0, Number(entityRadius) || 0);
  if (obs.shape === 'circle') {
    const totalR = Math.max(0.01, Number(obs.radius || 0) + rEnt);
    const dx = wx - obs.x;
    const dz = wz - obs.z;
    const dSq = dx * dx + dz * dz;
    if (dSq >= totalR * totalR) return null;
    const dist = Math.sqrt(dSq);
    if (dist > 1e-5) {
      return { obstacle: obs, nx: dx / dist, nz: dz / dist, penetration: totalR - dist };
    }
    return { obstacle: obs, nx: 1, nz: 0, penetration: totalR };
  }

  const pad = Math.max(0, Number(obs.radius || 0)) + rEnt;
  if (wx < obs.minX - pad || wx > obs.maxX + pad || wz < obs.minZ - pad || wz > obs.maxZ + pad) {
    return null;
  }
  const qx = clamp(wx, obs.minX, obs.maxX);
  const qz = clamp(wz, obs.minZ, obs.maxZ);
  const dx = wx - qx;
  const dz = wz - qz;
  const dSq = dx * dx + dz * dz;
  if (dSq > 1e-8) {
    if (dSq >= pad * pad) return null;
    const d = Math.sqrt(dSq);
    return { obstacle: obs, nx: dx / d, nz: dz / d, penetration: pad - d };
  }

  const dLeft = wx - (obs.minX - pad);
  const dRight = (obs.maxX + pad) - wx;
  const dNorth = wz - (obs.minZ - pad);
  const dSouth = (obs.maxZ + pad) - wz;
  let minPen = dLeft;
  let nx = -1;
  let nz = 0;
  if (dRight < minPen) {
    minPen = dRight;
    nx = 1;
    nz = 0;
  }
  if (dNorth < minPen) {
    minPen = dNorth;
    nx = 0;
    nz = -1;
  }
  if (dSouth < minPen) {
    minPen = dSouth;
    nx = 0;
    nz = 1;
  }
  return { obstacle: obs, nx, nz, penetration: Math.max(0.001, minPen) };
}

const MACRO_ZONE_TO_FAUNA_HABITAT = Object.freeze({
  [MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN]: 'snow_mountain',
  [MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO]: 'volcano',
  [MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU]: 'plateau',
  [MACRO_GEOMORPHOLOGY_ZONES.ALLUVIAL_PLAIN]: 'plains',
  [MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS]: 'hills',
  [MACRO_GEOMORPHOLOGY_ZONES.ALPINE_MOUNTAIN]: 'high_mountain',
  [MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST]: 'ocean',
  [MACRO_GEOMORPHOLOGY_ZONES.INLAND_LAKE]: 'lake',
  [MACRO_GEOMORPHOLOGY_ZONES.RIVER_NETWORK]: 'river',
  snow_mountain: 'snow_mountain',
  active_volcano: 'volcano',
  volcano: 'volcano',
  high_plateau: 'plateau',
  plateau: 'plateau',
  alluvial_plain: 'plains',
  plains: 'plains',
  rolling_hills: 'hills',
  hills: 'hills',
  alpine_mountain: 'high_mountain',
  high_mountain: 'high_mountain',
  ocean_coast: 'ocean',
  ocean: 'ocean',
  inland_lake: 'lake',
  lake: 'lake',
  river_network: 'river',
  river: 'river',
});

const MACRO_FACTION_TO_FAUNA_TERRITORY = Object.freeze({
  [HOSTILE_FACTIONS.CINDER_ABYSS_CULT]: 'cinder_crown_cult_territory',
  [HOSTILE_FACTIONS.REDFANG_ORC_LEGION]: 'crimson_fang_goblin_territory',
  [HOSTILE_FACTIONS.SUNKEN_BELL_SCOURGE]: 'undead_scourge_barrow_territory',
  [HOSTILE_FACTIONS.FROSTBONE_TROLL_CLAN]: 'frostbone_troll_glacier_territory',
  [HOSTILE_FACTIONS.BLACKSAIL_PIRATE_FLEET]: 'mire_shadow_blight_territory',
  cinder_crown_cult_territory: 'cinder_crown_cult_territory',
  crimson_fang_goblin_territory: 'crimson_fang_goblin_territory',
  undead_scourge_barrow_territory: 'undead_scourge_barrow_territory',
  frostbone_troll_glacier_territory: 'frostbone_troll_glacier_territory',
  mire_shadow_blight_territory: 'mire_shadow_blight_territory',
});

export const COHESIVE_SOCIAL_HERD_TEMPLATES = Object.freeze({
  wild_mustang_family: Object.freeze({
    id: 'wild_mustang_family',
    nameZh: '荒原野马自然家族群',
    primarySpeciesId: 'wild_mustang_herd',
    macroTerrain: 'plains',
    biomeId: 'windmill_terraced_fields',
    roamRadiusM: 22.0,
    canterSpeed: 2.35,
    fleeSpeed: 7.6,
  }),
  meadow_donkey_band: Object.freeze({
    id: 'meadow_donkey_band',
    nameZh: '丘陵草甸毛驴结伴群',
    primarySpeciesId: 'meadow_donkey',
    macroTerrain: 'hills',
    biomeId: 'emerald_druid_grove',
    roamRadiusM: 16.0,
    canterSpeed: 1.82,
    fleeSpeed: 5.9,
  }),
  plateau_yak_family: Object.freeze({
    id: 'plateau_yak_family',
    nameZh: '断层高原牦牛母子群',
    primarySpeciesId: 'plateau_woolly_yak',
    macroTerrain: 'plateau',
    biomeId: 'sandstone_wind_arches',
    roamRadiusM: 17.0,
    canterSpeed: 1.65,
    fleeSpeed: 5.4,
  }),
  coastal_seagull_flock: Object.freeze({
    id: 'coastal_seagull_flock',
    nameZh: '海岸编队盘旋海鸥群',
    primarySpeciesId: 'coastal_seagull',
    macroTerrain: 'ocean',
    biomeId: 'shipwreck_river_cove',
    roamRadiusM: 24.0,
    canterSpeed: 3.4,
    fleeSpeed: 6.2,
  }),
  offshore_dolphin_pod: Object.freeze({
    id: 'offshore_dolphin_pod',
    nameZh: '近海跃波海豚结伴群',
    primarySpeciesId: 'offshore_leaping_dolphin',
    macroTerrain: 'ocean',
    biomeId: 'shipwreck_river_cove',
    roamRadiusM: 18.0,
    canterSpeed: 2.8,
    fleeSpeed: 5.5,
  }),
  crimson_warg_patrol_pack: Object.freeze({
    id: 'crimson_warg_patrol_pack',
    nameZh: '赤牙座狼巡逻群',
    primarySpeciesId: 'goblin_warg_raider',
    macroTerrain: 'high_mountain',
    biomeId: 'sandstone_wind_arches',
    roamRadiusM: 18.0,
    canterSpeed: 2.45,
    fleeSpeed: 5.8,
  }),
  bactrian_camel_caravan: Object.freeze({
    id: 'bactrian_camel_caravan',
    nameZh: '游牧金帐双峰驮驼商群',
    primarySpeciesId: 'bactrian_pack_camel',
    macroTerrain: 'plateau',
    biomeId: 'sandstone_wind_arches',
    roamRadiusM: 16.0,
    canterSpeed: 1.72,
    fleeSpeed: 5.4,
  }),
  steppe_saiga_herd: Object.freeze({
    id: 'steppe_saiga_herd',
    nameZh: '断层高原赛加羚迁徙群',
    primarySpeciesId: 'steppe_saiga_antelope',
    macroTerrain: 'plateau',
    biomeId: 'sandstone_wind_arches',
    roamRadiusM: 22.0,
    canterSpeed: 2.45,
    fleeSpeed: 7.8,
  }),
  frost_musk_ox_ring: Object.freeze({
    id: 'frost_musk_ox_ring',
    nameZh: '极北雪原麝牛环形防风群',
    primarySpeciesId: 'frost_musk_ox',
    macroTerrain: 'snow_mountain',
    biomeId: 'alpine_snow_ridge',
    roamRadiusM: 14.0,
    canterSpeed: 1.55,
    fleeSpeed: 4.9,
  }),
  truffle_boar_sounder: Object.freeze({
    id: 'truffle_boar_sounder',
    nameZh: '古橡林拱松露野猪家族群',
    primarySpeciesId: 'truffle_wild_boar',
    macroTerrain: 'hills',
    biomeId: 'emerald_druid_grove',
    roamRadiusM: 15.0,
    canterSpeed: 1.75,
    fleeSpeed: 5.8,
  }),
  alpine_marmot_colony: Object.freeze({
    id: 'alpine_marmot_colony',
    nameZh: '高山草甸旱獭放哨家族群',
    primarySpeciesId: 'alpine_marmot',
    macroTerrain: 'high_mountain',
    biomeId: 'basalt_hex_cliffs',
    roamRadiusM: 11.0,
    canterSpeed: 1.65,
    fleeSpeed: 5.6,
  }),
  lake_black_swan_pair: Object.freeze({
    id: 'lake_black_swan_pair',
    nameZh: '黑天鹅伴侣群',
    primarySpeciesId: 'lake_black_swan',
    macroTerrain: 'lake',
    biomeId: 'willow_reed_marsh',
    roamRadiusM: 12.0,
    canterSpeed: 1.25,
    fleeSpeed: 4.8,
  }),
  sheep_pasture_flock: Object.freeze({
    id: 'sheep_pasture_flock',
    nameZh: '绵羊群',
    primarySpeciesId: 'sheep',
    macroTerrain: 'plains',
    biomeId: 'windmill_terraced_fields',
    roamRadiusM: 16.0,
    canterSpeed: 1.65,
    fleeSpeed: 5.8,
  }),
  goat_ridge_herd: Object.freeze({
    id: 'goat_ridge_herd',
    nameZh: '山羊群',
    primarySpeciesId: 'goat',
    macroTerrain: 'plateau',
    biomeId: 'sandstone_wind_arches',
    roamRadiusM: 16.0,
    canterSpeed: 1.85,
    fleeSpeed: 6.2,
  }),
  spotted_deer_herd: Object.freeze({
    id: 'spotted_deer_herd',
    nameZh: '梅花鹿群',
    primarySpeciesId: 'spotted_deer',
    macroTerrain: 'hills',
    biomeId: 'emerald_druid_grove',
    roamRadiusM: 18.0,
    canterSpeed: 2.05,
    fleeSpeed: 7.2,
  }),
  gray_wolf_fan_pack: Object.freeze({
    id: 'gray_wolf_fan_pack',
    nameZh: '灰狼群',
    primarySpeciesId: 'gray_wolf',
    macroTerrain: 'hills',
    biomeId: 'emerald_druid_grove',
    roamRadiusM: 20.0,
    canterSpeed: 2.35,
    fleeSpeed: 6.4,
  }),
});

export const DEFAULT_NEUTRAL_ENCLAVE_TEMPLATES = Object.freeze([
  Object.freeze({
    id: 'enclave_steppe_nomad_golden_tents',
    enclaveType: 'steppe_nomad_confederacy',
    nameZh: '苍风游牧金帐聚落',
    macroTerrain: 'plateau',
    biomeId: 'sandstone_wind_arches',
    nominalX: -685,
    nominalZ: -295,
    tetherRadiusM: 26.0,
    companionSpecies: ['bactrian_pack_camel', 'steppe_hunting_falcon', 'steppe_saiga_antelope'],
  }),
  Object.freeze({
    id: 'enclave_free_caravan_oasis_post',
    enclaveType: 'free_caravan_waystation',
    nameZh: '荒原自由行商驼驿',
    macroTerrain: 'plains',
    biomeId: 'windmill_terraced_fields',
    nominalX: 238,
    nominalZ: 212,
    tetherRadiusM: 22.0,
    companionSpecies: ['bactrian_pack_camel', 'meadow_donkey'],
  }),
  Object.freeze({
    id: 'enclave_druid_emerald_circle',
    enclaveType: 'druid_nature_circle',
    nameZh: '古橡德鲁伊自然圣环',
    macroTerrain: 'hills',
    biomeId: 'emerald_druid_grove',
    nominalX: -84,
    nominalZ: 66,
    tetherRadiusM: 22.0,
    companionSpecies: ['ancient_moss_treant', 'truffle_wild_boar', 'forest_badger'],
  }),
  Object.freeze({
    id: 'enclave_star_vault_alpine_hermitage',
    enclaveType: 'alpine_star_hermitage',
    nameZh: '高山星穹云顶隐修院',
    macroTerrain: 'snow_mountain',
    biomeId: 'alpine_snow_ridge',
    nominalX: 168,
    nominalZ: -815,
    tetherRadiusM: 22.0,
    companionSpecies: ['snow_crane', 'snow_leopard'],
  }),
  Object.freeze({
    id: 'enclave_clockwork_archaeology_camp',
    enclaveType: 'clockwork_archaeology_expedition',
    nameZh: '秘银发条考古探险营地',
    macroTerrain: 'high_mountain',
    biomeId: 'basalt_hex_cliffs',
    nominalX: -735,
    nominalZ: 96,
    tetherRadiusM: 22.0,
    companionSpecies: ['clockwork_carrier_beetle', 'cavern_crystal_stag_beetle'],
  }),
  Object.freeze({
    id: 'enclave_mistfen_alchemist_boardwalk',
    enclaveType: 'mistfen_alchemist_hut',
    nameZh: '迷雾草泽炼金木栈道',
    macroTerrain: 'lake',
    biomeId: 'willow_reed_marsh',
    nominalX: -124,
    nominalZ: 268,
    tetherRadiusM: 20.0,
    companionSpecies: ['mistfen_giant_salamander', 'swamp_snapping_turtle'],
  }),
]);

export const DEFAULT_HABITAT_DEN_TEMPLATES = Object.freeze([
  Object.freeze({
    id: 'den_riverbend_beaver_log_dam',
    denType: 'beaver_wooden_dam',
    nameZh: '河湾木水坝河狸水獭巢',
    macroTerrain: 'river',
    biomeId: 'karst_cascade_pillars',
    nominalX: -14,
    nominalZ: 56,
    radiusM: 14.0,
    residentSpecies: ['river_beaver', 'riverbank_otter'],
  }),
  Object.freeze({
    id: 'den_north_crag_snow_leopard_lair',
    denType: 'snow_leopard_crag_cave',
    nameZh: '北境绝壁雪豹岩窟',
    macroTerrain: 'snow_mountain',
    biomeId: 'alpine_snow_ridge',
    nominalX: 256,
    nominalZ: -876,
    radiusM: 16.0,
    residentSpecies: ['snow_leopard'],
  }),
  Object.freeze({
    id: 'den_alpine_meadow_marmot_burrows',
    denType: 'marmot_meadow_burrows',
    nameZh: '高山草甸旱獭放哨洞穴群',
    macroTerrain: 'high_mountain',
    biomeId: 'basalt_hex_cliffs',
    nominalX: -765,
    nominalZ: 162,
    radiusM: 13.0,
    residentSpecies: ['alpine_marmot'],
  }),
  Object.freeze({
    id: 'den_golden_coast_sea_turtle_nesting_beach',
    denType: 'sea_turtle_golden_sand_nest',
    nameZh: '南海金沙海龟产卵滩与寄居蟹礁',
    macroTerrain: 'ocean',
    biomeId: 'shipwreck_river_cove',
    nominalX: 145,
    nominalZ: 792,
    radiusM: 20.0,
    residentSpecies: ['coastal_sea_turtle', 'coral_giant_hermit_crab', 'coastal_pelican', 'dune_fennec_fox'],
  }),
  Object.freeze({
    id: 'den_ancient_oak_truffle_boar_wallow',
    denType: 'oakroot_truffle_boar_nest',
    nameZh: '古橡树根松露野猪拱土窝与獾穴',
    macroTerrain: 'hills',
    biomeId: 'emerald_druid_grove',
    nominalX: 74,
    nominalZ: 58,
    radiusM: 16.0,
    residentSpecies: ['truffle_wild_boar', 'forest_badger', 'meadow_ringneck_pheasant'],
  }),
  Object.freeze({
    id: 'den_far_north_tundra_musk_ox_windbreak',
    denType: 'tundra_musk_ox_phalanx_ground',
    nameZh: '极北冰原麝牛环形防风阵地',
    macroTerrain: 'snow_mountain',
    biomeId: 'alpine_snow_ridge',
    nominalX: -195,
    nominalZ: -885,
    radiusM: 16.0,
    residentSpecies: ['frost_musk_ox'],
  }),
  Object.freeze({
    id: 'den_mirror_lake_black_swan_reedbed',
    denType: 'mirror_lake_swan_reedbed',
    nameZh: '内陆明镜湖芦荡黑天鹅双栖湾',
    macroTerrain: 'lake',
    biomeId: 'willow_reed_marsh',
    nominalX: -88,
    nominalZ: 294,
    radiusM: 14.0,
    residentSpecies: ['lake_black_swan'],
  }),
  Object.freeze({
    id: 'den_caldera_basalt_basilisk_ridge',
    denType: 'volcanic_basalt_basilisk_nest',
    nameZh: '活火山干热玄武岩黑曜巨蜥巢脊',
    macroTerrain: 'volcano',
    biomeId: 'obsidian_fumarole_rift',
    nominalX: 935,
    nominalZ: -765,
    radiusM: 18.0,
    residentSpecies: ['obsidian_basilisk', 'ash_cinder_vulture'],
  }),
  Object.freeze({
    id: 'den_high_cliff_ibex_rock_ledge',
    denType: 'steep_cliff_ibex_ledge',
    nameZh: '崇山断崖弯角羱羊栖岩台',
    macroTerrain: 'high_mountain',
    biomeId: 'basalt_hex_cliffs',
    nominalX: -802,
    nominalZ: 126,
    radiusM: 14.0,
    residentSpecies: ['highland_ibex'],
  }),
]);

export const FAUNA_DAILY_ECOLOGY_PERIODS = Object.freeze({
  dawn: Object.freeze({ id: 'dawn', startHour: 5.5, endHour: 8.5, labelZh: '晨曦饮水期 (05:30-08:30)' }),
  day: Object.freeze({ id: 'day', startHour: 8.5, endHour: 17.5, labelZh: '白昼牧食与盘旋期 (08:30-17:30)' }),
  dusk: Object.freeze({ id: 'dusk', startHour: 17.5, endHour: 21.0, labelZh: '黄昏归巢与暮猎期 (17:30-21:00)' }),
  deep_night: Object.freeze({ id: 'deep_night', startHour: 21.0, endHour: 5.5, labelZh: '深夜栖息与夜行期 (21:00-05:30)' }),
});

export const NOCTURNAL_ACTIVE_SPECIES_SET = new Set([
  'magma_salamander',
  'obsidian_lava_scorpion',
  'cinderwing_fire_crow',
  'dune_fennec_fox',
  'forest_badger',
  'venom_mist_lizard',
  'cavern_crystal_stag_beetle',
  'skeletal_dreadsteed',
  'carrion_plague_hound',
  'abyssal_hellhound',
  'giant_phase_spider',
  'treasure_mimic',
  'treasure_chest_mimic',
  'mistfen_giant_salamander',
  'giant_dungeon_scorpion',
  'dungeon_cleaner_beetle',
  'kobold_trapwright',
  'drow_shadowblade',
  'wight_death_knight',
  'swamp_hag',
  'demon_general_dullahan',
  'appraisal_grimoire_beholder',
]);

export const SHORELINE_DRINKING_HERBIVORE_SET = new Set([
  'wild_mustang_herd',
  'bactrian_pack_camel',
  'plateau_woolly_yak',
  'red_stag',
  'forest_doe',
  'steppe_saiga_antelope',
  'meadow_donkey',
  'pasture_wool_sheep',
  'truffle_wild_boar',
  'wild_boar',
  'frost_musk_ox',
  'glacial_mammoth_calf',
  'highland_ibex',
  'horned_almiraj_rabbit',
]);

export const PREDATOR_PREY_FOOD_CHAIN_MATRIX = Object.freeze({
  snow_leopard: Object.freeze(['highland_ibex', 'alpine_marmot', 'snow_hare', 'steppe_saiga_antelope', 'frost_musk_ox']),
  frost_winter_wolf: Object.freeze(['frost_musk_ox', 'snow_hare', 'glacial_mammoth_calf', 'plateau_woolly_yak', 'alpine_marmot']),
  goblin_warg_raider: Object.freeze(['steppe_saiga_antelope', 'plateau_woolly_yak', 'bactrian_pack_camel', 'wild_mustang_herd']),
  gray_wolf: Object.freeze(['wild_hare', 'spotted_deer', 'sheep', 'goat', 'snow_hare', 'red_stag', 'forest_doe']),
  red_fox: Object.freeze(['wild_hare', 'field_mouse', 'snow_hare', 'horned_almiraj_rabbit', 'woodland_pheasant', 'meadow_ringneck_pheasant', 'alpine_marmot']),
  abyssal_hellhound: Object.freeze(['wild_mustang_herd', 'red_stag', 'forest_doe', 'wild_boar']),
  carrion_plague_hound: Object.freeze(['pasture_wool_sheep', 'meadow_donkey', 'red_stag', 'forest_doe']),
  marsh_giant_crocodile: Object.freeze(['river_beaver', 'riverbank_otter', 'white_heron', 'red_stag']),
  dire_wolf: Object.freeze(['horned_almiraj_rabbit', 'red_stag', 'forest_doe', 'pasture_wool_sheep']),
  owlbear: Object.freeze(['wild_boar', 'truffle_wild_boar', 'red_stag', 'horned_almiraj_rabbit']),
  basilisk_cockatrice: Object.freeze(['horned_almiraj_rabbit', 'dungeon_cleaner_beetle', 'meadow_ringneck_pheasant']),
  giant_dungeon_scorpion: Object.freeze(['walking_shriek_mushroom', 'dungeon_cleaner_beetle']),
  dungeon_orc_forager: Object.freeze(['walking_shriek_mushroom', 'truffle_wild_boar']),
});

export function normalizeEcologyHour(hourOfDay = 12.0) {
  if (typeof hourOfDay === 'string') {
    const s = hourOfDay.trim().toLowerCase();
    if (s === 'dawn' || s === 'sunrise' || s === 'morning') return 6.75;
    if (s === 'day' || s === 'daytime' || s === 'noon' || s === 'midday') return 12.5;
    if (s === 'dusk' || s === 'sunset' || s === 'evening' || s === 'twilight') return 19.0;
    if (s === 'night' || s === 'deep_night' || s === 'midnight') return 1.5;
    const n = Number(s);
    if (Number.isFinite(n)) return ((n % 24) + 24) % 24;
    return 12.0;
  }
  const n = Number(hourOfDay);
  if (!Number.isFinite(n)) return 12.0;
  return ((n % 24) + 24) % 24;
}

export function normalizeEcologyWeather(weatherState = 'clear') {
  let raw = 'clear';
  if (typeof weatherState === 'string') {
    raw = weatherState.trim().toLowerCase();
  } else if (weatherState && typeof weatherState === 'object') {
    raw = String(
      weatherState.v18ProfileId ||
        weatherState.weatherId ||
        weatherState.type ||
        weatherState.id ||
        weatherState.condition ||
        weatherState.state ||
        'clear'
    )
      .trim()
      .toLowerCase();
  }

  const isEclipseMiasma =
    raw === 'eclipse_crimson_miasma' ||
    raw.includes('eclipse') ||
    raw.includes('miasma') ||
    raw === 'necro_graveyard_mist' ||
    raw.includes('蚀日') ||
    raw.includes('瘴');
  const isManaAuroraTide =
    raw === 'isekai_mana_aurora_spore_tide' ||
    raw === 'summer_fireflies' ||
    raw.includes('mana_aurora') ||
    raw.includes('spore_tide') ||
    raw.includes('魔素') ||
    raw.includes('极光');
  const isVolcanicAsh =
    raw === 'volcanic_cinder_ashfall' ||
    raw.includes('cinder_ash') ||
    raw.includes('ash_embers') ||
    raw.includes('火山灰');
  const isBlossomGust =
    raw === 'spring_blossom_petal_gust' ||
    raw === 'spring_blossoms' ||
    raw.includes('blossom');
  const isAutumnGale =
    raw === 'autumn_amber_leaf_gale' ||
    raw === 'falling_leaves' ||
    raw.includes('leaf_gale');
  const isSunshower =
    raw === 'summer_sunshower_rainbow_mist' ||
    raw.includes('sunshower');
  const isSpiritFog =
    !isEclipseMiasma &&
    !isSunshower &&
    (raw === 'dense_valley_spirit_fog' || raw.includes('fog') || raw.includes('mist') || raw.includes('雾'));

  const isSnow = raw.includes('snow') || raw.includes('blizzard') || raw.includes('hail') || raw.includes('雪');
  const isStorm =
    raw.includes('thunder') ||
    raw.includes('tempest') ||
    raw.includes('blizzard') ||
    (raw.includes('storm') && !raw.includes('monsoon_downpour_storm')) ||
    raw.includes('暴');
  const isRain =
    isSunshower ||
    raw === 'monsoon_downpour_storm' ||
    raw.includes('rain') ||
    raw.includes('shower') ||
    raw.includes('downpour') ||
    (isStorm && !isSnow) ||
    raw.includes('雨');
  const isPrecipitation = Boolean((isRain && !isSunshower) || isSnow || isStorm);

  let weatherId = 'clear';
  let v18ProfileId = 'clear_radiant_breeze';
  if (isEclipseMiasma) {
    weatherId = 'eclipse_crimson_miasma';
    v18ProfileId = 'eclipse_crimson_miasma';
  } else if (isManaAuroraTide) {
    weatherId = 'isekai_mana_aurora_spore_tide';
    v18ProfileId = 'isekai_mana_aurora_spore_tide';
  } else if (isVolcanicAsh) {
    weatherId = 'volcanic_cinder_ashfall';
    v18ProfileId = 'volcanic_cinder_ashfall';
  } else if (raw.includes('blizzard')) {
    weatherId = raw === 'howling_alpine_blizzard' ? 'howling_alpine_blizzard' : 'blizzard';
    v18ProfileId = 'howling_alpine_blizzard';
  } else if (isSnow) {
    weatherId = raw === 'winter_snowfall_flurry' ? 'winter_snowfall_flurry' : 'snow';
    v18ProfileId = 'winter_snowfall_flurry';
  } else if (raw === 'thunder_tempest_lightning' || raw === 'thunderstorm' || isStorm) {
    weatherId = V18_ECOLOGY_WEATHER_STATES.includes(raw) ? raw : 'storm';
    v18ProfileId = 'thunder_tempest_lightning';
  } else if (isSunshower) {
    weatherId = 'summer_sunshower_rainbow_mist';
    v18ProfileId = 'summer_sunshower_rainbow_mist';
  } else if (isRain) {
    weatherId = raw === 'monsoon_downpour_storm' ? 'monsoon_downpour_storm' : 'rain';
    v18ProfileId = 'monsoon_downpour_storm';
  } else if (isBlossomGust) {
    weatherId = raw === 'spring_blossom_petal_gust' ? 'spring_blossom_petal_gust' : 'spring_blossoms';
    v18ProfileId = 'spring_blossom_petal_gust';
  } else if (isAutumnGale) {
    weatherId = raw === 'autumn_amber_leaf_gale' ? 'autumn_amber_leaf_gale' : 'falling_leaves';
    v18ProfileId = 'autumn_amber_leaf_gale';
  } else if (isSpiritFog) {
    weatherId = raw === 'dense_valley_spirit_fog' ? 'dense_valley_spirit_fog' : 'fog';
    v18ProfileId = 'dense_valley_spirit_fog';
  } else if (raw === 'clear_radiant_breeze') {
    weatherId = 'clear_radiant_breeze';
    v18ProfileId = 'clear_radiant_breeze';
  } else if (raw.includes('cloud') || raw.includes('overcast')) {
    weatherId = 'overcast';
    v18ProfileId = 'clear_radiant_breeze';
  }

  return {
    weatherId,
    v18ProfileId,
    isRain,
    isSnow,
    isStorm,
    isPrecipitation,
    isEclipseMiasma,
    isManaAuroraTide,
    isVolcanicAsh,
    isBlossomGust,
    isAutumnGale,
    isSunshower,
    isSpiritFog,
  };
}

function _resolveEcologyPeriodId(hour) {
  if (hour >= 5.5 && hour < 8.5) return 'dawn';
  if (hour >= 8.5 && hour < 17.5) return 'day';
  if (hour >= 17.5 && hour < 21.0) return 'dusk';
  return 'deep_night';
}

export function evaluateFaunaDailyEcologyBehavior(entity, hourOfDay = 12.0, weatherState = 'clear') {
  const e = entity && typeof entity === 'object' ? entity : {};
  const cid = String(e.creatureId || e.primarySpeciesId || 'red_stag');
  const hour = normalizeEcologyHour(hourOfDay);
  const weather = normalizeEcologyWeather(weatherState);
  const periodId = _resolveEcologyPeriodId(hour);
  const periodMeta = FAUNA_DAILY_ECOLOGY_PERIODS[periodId];
  const isNocturnal = NOCTURNAL_ACTIVE_SPECIES_SET.has(cid);
  const isShorelineDrinker = SHORELINE_DRINKING_HERBIVORE_SET.has(cid) && !e.workingRole;
  const isPredator = Boolean(PREDATOR_PREY_FOOD_CHAIN_MATRIX[cid]);
  const isAerial = Boolean(e.isAerialSoarer || e.isAerialFlock);
  const isAmphibianOrSlime =
    cid === 'mistfen_giant_salamander' ||
    cid === 'riverbank_otter' ||
    cid === 'river_beaver' ||
    cid === 'gelatinous_mana_slime' ||
    cid === 'walking_shriek_mushroom' ||
    cid === 'kelpie_water_steed' ||
    e.ecologicalRole === 'jrpg_slime';

  const isMidnightWindow = hour >= 22.0 || hour < 4.5;

  // V18 Elite Anomaly 1: Demon General Dullahan Vanguard (active at Midnight / Deep Night or Eclipse Crimson Miasma!)
  if (cid === 'demon_general_dullahan') {
    const awakened = Boolean(weather.isEclipseMiasma || periodId === 'deep_night' || isMidnightWindow);
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      v18ProfileId: weather.v18ProfileId,
      isPrecipitation: weather.isPrecipitation,
      isNocturnalSpecies: true,
      anomalyActive: awakened,
      ecologyPhaseId: awakened ? 'eclipse_dullahan_vanguard_march' : 'dormant_cursed_armor_vigil',
      ecologyLabelZh: awakened
        ? (weather.isEclipseMiasma
            ? '魔王蚀日绯红瘴雾降临，无头骑士杜拉汉先锋高举冥火头盔巡弋古战场'
            : '子夜阴霾笼罩荒原，无头骑士杜拉汉先锋燃起幽蓝冥火巡行古战场')
        : '白昼阳气鼎盛，杜拉汉暗金重铠敛去冥火静立古冢残碑旁蛰伏',
      speedMultiplier: awakened ? (weather.isEclipseMiasma ? 1.46 : 1.32) : 0.0,
      roamRadiusMultiplier: awakened ? 1.55 : 0.15,
      soarAltitudeBoostM: 0,
      nocturnalGlowMultiplier: awakened ? 1.95 : 0.45,
      prefersShorelineDrink: false,
      prefersDenRoost: !awakened,
      prefersWeatherShelter: false,
    };
  }

  // V18 Elite Anomaly 2: Forbidden Appraisal Grimoire Beholder (active at Midnight/Night, Mana-Aurora Spore Tide, or Eclipse Miasma!)
  if (cid === 'appraisal_grimoire_beholder') {
    const awakened = Boolean(
      weather.isEclipseMiasma ||
      weather.isManaAuroraTide ||
      periodId === 'deep_night' ||
      periodId === 'dusk'
    );
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      v18ProfileId: weather.v18ProfileId,
      isPrecipitation: weather.isPrecipitation,
      isNocturnalSpecies: true,
      anomalyActive: awakened,
      ecologyPhaseId: awakened ? 'forbidden_grimoire_arcane_vigil' : 'sealed_grimoire_pedestal_rest',
      ecologyLabelZh: awakened
        ? '魔素极光与夜幕共振，禁忌魔导书展开金边书页翼环绕符文独眼悬浮巡视古遗迹'
        : '白昼魔素平缓，禁忌魔导书合拢书页静悬于古遗迹石台休眠',
      speedMultiplier: awakened ? 1.34 : 0.18,
      roamRadiusMultiplier: awakened ? 1.42 : 0.24,
      soarAltitudeBoostM: awakened ? 0.55 : -0.35,
      nocturnalGlowMultiplier: awakened ? 1.85 : 0.6,
      prefersShorelineDrink: false,
      prefersDenRoost: !awakened,
      prefersWeatherShelter: false,
    };
  }

  // V18 Screaming Mandrake Colony: Half-buried serrated crown leaves by day; soft 4-part lullaby choir at midnight/mana-aurora!
  if (cid === 'screaming_mandrake') {
    const choirActive = Boolean(isMidnightWindow || weather.isManaAuroraTide);
    const uprooted = Boolean(e.isMandrakeUprooted);
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      v18ProfileId: weather.v18ProfileId,
      isPrecipitation: weather.isPrecipitation,
      isNocturnalSpecies: false,
      ecologyPhaseId: uprooted
        ? 'mandrake_uprooted_wobble'
        : choirActive
          ? 'mandrake_midnight_lullaby_choir'
          : 'mandrake_subterranean_crown_camo',
      ecologyLabelZh: uprooted
        ? '已被拔出泥土显露肥厚人形块根'
        : choirActive
          ? '子夜与魔素潮浸润林地，半埋泥土的曼德拉草群落轻唱低频催眠摇篮曲'
          : '曼德拉草块根深埋腐殖泥土，仅露出翠绿锯齿冠叶伪装成普通野草',
      speedMultiplier: uprooted ? 0.65 : 0.0,
      roamRadiusMultiplier: uprooted ? 0.35 : 0.0,
      soarAltitudeBoostM: 0,
      nocturnalGlowMultiplier: choirActive ? 1.45 : 1.0,
      prefersShorelineDrink: false,
      prefersDenRoost: !uprooted,
      prefersWeatherShelter: false,
    };
  }

  // V18 Walking Shriek Mushroom Family: Single-file waddling queue thriving in rain, fog & mana-aurora spore tide!
  if (cid === 'walking_shriek_mushroom') {
    const sporeBoom = Boolean(weather.isManaAuroraTide || weather.isRain || weather.isSpiritFog);
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      v18ProfileId: weather.v18ProfileId,
      isPrecipitation: weather.isPrecipitation,
      isNocturnalSpecies: false,
      ecologyPhaseId: sporeBoom ? 'mushroom_spore_tide_parade' : 'walking_mushroom_family_queue',
      ecologyLabelZh: sporeBoom
        ? '湿润雨雾与魔素孢子潮滋养林荫，阔伞走路菇家族欢快加速排队散步'
        : '阔伞走路菇家族迈着小短根脚在潮湿林荫与迷宫入口摇晃列队巡游',
      speedMultiplier: sporeBoom ? 1.24 : (periodId === 'deep_night' ? 0.72 : 0.98),
      roamRadiusMultiplier: sporeBoom ? 1.25 : 1.0,
      soarAltitudeBoostM: 0,
      nocturnalGlowMultiplier: sporeBoom || periodId === 'deep_night' ? 1.55 : 1.0,
      prefersShorelineDrink: false,
      prefersDenRoost: false,
      prefersWeatherShelter: false,
    };
  }

  // V18 Gelatinous Mana Slime: Creekside & farmstead canal water-purifying gelatinous filter
  if (cid === 'gelatinous_mana_slime') {
    const purifyBoost = Boolean(weather.isRain || weather.isSunshower || weather.isManaAuroraTide);
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      v18ProfileId: weather.v18ProfileId,
      isPrecipitation: weather.isPrecipitation,
      isNocturnalSpecies: false,
      ecologyPhaseId: purifyBoost ? 'mana_slime_rain_filtration_surge' : 'mana_slime_stream_purification',
      ecologyLabelZh: purifyBoost
        ? '雨水汇入溪渠，苍蓝净水史莱姆鼓动八面体魔核高效滤净渠水杂质'
        : '温和净水史莱姆沿农庄溪渠干岸弹跳巡回，吞食水垢净化水质',
      speedMultiplier: purifyBoost ? 1.22 : 1.0,
      roamRadiusMultiplier: purifyBoost ? 1.18 : 1.0,
      soarAltitudeBoostM: 0,
      nocturnalGlowMultiplier: periodId === 'deep_night' || weather.isManaAuroraTide ? 1.5 : 1.1,
      prefersShorelineDrink: false,
      prefersDenRoost: false,
      prefersWeatherShelter: false,
    };
  }

  // V18 Kelpie Water Steed: Safe dry-bank & shallow-shoal water-treading patrol (0 drowning)
  if (cid === 'kelpie_water_steed') {
    const mistActive = Boolean(weather.isSpiritFog || weather.isRain || periodId === 'dusk' || periodId === 'deep_night');
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      v18ProfileId: weather.v18ProfileId,
      isPrecipitation: weather.isPrecipitation,
      isNocturnalSpecies: false,
      ecologyPhaseId: mistActive ? 'kelpie_mist_shoal_prowl' : 'kelpie_shoal_water_tread',
      ecologyLabelZh: mistActive
        ? '水雾弥漫河湾浅滩，凯尔派藻鬃泛起幽蓝磷光踏水巡游'
        : '水栖凯尔派沿河流湖畔安全浅滩与干岸轻踏水花巡视领地',
      speedMultiplier: mistActive ? 1.24 : 1.04,
      roamRadiusMultiplier: mistActive ? 1.22 : 1.0,
      soarAltitudeBoostM: 0,
      nocturnalGlowMultiplier: mistActive ? 1.65 : 1.1,
      prefersShorelineDrink: false,
      prefersDenRoost: false,
      prefersWeatherShelter: false,
    };
  }

  // V18 Dryad Blossom Spirit & Barometz Plant Lamb: Radiant bloom in spring blossom gust & mana-aurora tide
  if (cid === 'dryad_blossom_spirit' || cid === 'barometz_plant_lamb') {
    const isPod = cid === 'barometz_plant_lamb';
    const bloomResonance = Boolean(weather.isBlossomGust || weather.isManaAuroraTide || weather.isSunshower);
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      v18ProfileId: weather.v18ProfileId,
      isPrecipitation: weather.isPrecipitation,
      isNocturnalSpecies: false,
      ecologyPhaseId: bloomResonance ? 'fey_flora_aurora_bloom' : (isPod ? 'barometz_vine_cradle_sway' : 'dryad_grove_blossom_patrol'),
      ecologyLabelZh: bloomResonance
        ? '落英与魔素极光拂过林冠，花灵树精鹿角繁花与巴罗梅茨金绿果荚流溢蜜香微光'
        : (isPod ? '植物羊巴罗梅茨果荚悬于粗壮脐带藤茎间随林风轻晃熟化' : '古树花灵树精冠顶繁花散发柔光巡护林地'),
      speedMultiplier: isPod ? 0.0 : (bloomResonance ? 1.16 : 0.92),
      roamRadiusMultiplier: isPod ? 0.0 : (bloomResonance ? 1.2 : 0.9),
      soarAltitudeBoostM: 0,
      nocturnalGlowMultiplier: bloomResonance || periodId === 'deep_night' ? 1.72 : 1.2,
      prefersShorelineDrink: false,
      prefersDenRoost: !isPod && periodId === 'deep_night' && !bloomResonance,
      prefersWeatherShelter: false,
    };
  }

  // Rain / Snow / Blizzard Leeward Shelter for terrestrial diurnal fauna
  if (
    weather.isPrecipitation &&
    !isNocturnal &&
    !isPredator &&
    !isAmphibianOrSlime &&
    !e.isMarineDolphin &&
    !e.isSurfaceSwimmer &&
    e.temperament !== 'aquatic_school'
  ) {
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: true,
      isNocturnalSpecies: false,
      ecologyPhaseId: 'weather_leeward_shelter',
      ecologyLabelZh: weather.isSnow ? '风雪天气退回背风巢穴抱团避寒' : '降雨天气聚拢林冠岩檐避雨',
      speedMultiplier: 0.72,
      roamRadiusMultiplier: 0.36,
      soarAltitudeBoostM: isAerial ? -1.4 : 0,
      nocturnalGlowMultiplier: 1.0,
      prefersShorelineDrink: false,
      prefersDenRoost: true,
      prefersWeatherShelter: true,
    };
  }

  if (isNocturnal) {
    const activeAtNight = periodId === 'deep_night' || periodId === 'dusk';
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: weather.isPrecipitation,
      isNocturnalSpecies: true,
      ecologyPhaseId: activeAtNight ? 'nocturnal_active_forage' : 'diurnal_burrow_bask_rest',
      ecologyLabelZh: activeAtNight
        ? (cid === 'magma_salamander' ? '熔岩火蜥夜间地热脉动活跃觅食' : '夜行生物夜间出巢高频巡猎觅食')
        : '夜行生物白昼潜伏岩缝洞穴休整',
      speedMultiplier: activeAtNight ? 1.34 : 0.48,
      roamRadiusMultiplier: activeAtNight ? 1.44 : 0.42,
      soarAltitudeBoostM: 0,
      nocturnalGlowMultiplier: activeAtNight ? 1.48 : 0.85,
      prefersShorelineDrink: false,
      prefersDenRoost: !activeAtNight,
      prefersWeatherShelter: false,
    };
  }

  if (cid === 'coastal_sea_turtle') {
    const onGoldenBeach = periodId === 'dawn' || periodId === 'day';
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: weather.isPrecipitation,
      isNocturnalSpecies: false,
      ecologyPhaseId: onGoldenBeach ? 'golden_beach_haulout_bask' : 'dusk_tidal_surf_return',
      ecologyLabelZh: onGoldenBeach ? '海龟爬上金沙滩晒背筑巢' : '海龟向潮线湿沙浅滩回游歇息',
      speedMultiplier: onGoldenBeach ? 0.92 : 0.75,
      roamRadiusMultiplier: onGoldenBeach ? 1.0 : 0.55,
      soarAltitudeBoostM: 0,
      nocturnalGlowMultiplier: 1.0,
      prefersShorelineDrink: false,
      prefersDenRoost: !onGoldenBeach,
      prefersWeatherShelter: false,
    };
  }

  if (cid === 'river_beaver') {
    const activeDamWork = periodId === 'dawn' || periodId === 'day' || periodId === 'dusk';
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: weather.isPrecipitation,
      isNocturnalSpecies: false,
      ecologyPhaseId: activeDamWork ? 'beaver_dam_gnaw_and_patrol' : 'night_lodge_roost',
      ecologyLabelZh: activeDamWork ? '河狸啃木筑坝与沿岸巡视水坝' : '河狸返回木坝巢室夜宿',
      speedMultiplier: activeDamWork ? 1.08 : 0.35,
      roamRadiusMultiplier: activeDamWork ? 1.12 : 0.3,
      soarAltitudeBoostM: 0,
      nocturnalGlowMultiplier: 1.0,
      prefersShorelineDrink: false,
      prefersDenRoost: !activeDamWork,
      prefersWeatherShelter: false,
    };
  }

  if (cid === 'white_heron' || cid === 'snow_crane' || cid === 'coastal_pelican') {
    const activeFishing = periodId === 'dawn' || periodId === 'day';
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: weather.isPrecipitation,
      isNocturnalSpecies: false,
      ecologyPhaseId: activeFishing ? 'shoal_wading_fish_spear' : 'reedbed_night_roost',
      ecologyLabelZh: activeFishing ? '涉水禽鸟浅滩静立捕鱼突刺' : '水禽归返芦苇滩涂收翅栖息',
      speedMultiplier: activeFishing ? 1.05 : 0.35,
      roamRadiusMultiplier: activeFishing ? 1.1 : 0.3,
      soarAltitudeBoostM: 0,
      nocturnalGlowMultiplier: 1.0,
      prefersShorelineDrink: false,
      prefersDenRoost: periodId === 'deep_night',
      prefersWeatherShelter: false,
    };
  }

  if (isAerial) {
    if (periodId === 'deep_night') {
      return {
        periodId,
        periodLabelZh: periodMeta.labelZh,
        hourOfDay: hour,
        weatherId: weather.weatherId,
        isPrecipitation: weather.isPrecipitation,
        isNocturnalSpecies: false,
        ecologyPhaseId: 'cliff_eyrie_night_roost',
        ecologyLabelZh: '昼行猛禽与飞鸟归返崖巢收翼夜栖',
        speedMultiplier: 0.25,
        roamRadiusMultiplier: 0.22,
        soarAltitudeBoostM: -3.6,
        nocturnalGlowMultiplier: 1.0,
        prefersShorelineDrink: false,
        prefersDenRoost: true,
        prefersWeatherShelter: false,
      };
    }
    const middayThermal = periodId === 'day';
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: weather.isPrecipitation,
      isNocturnalSpecies: false,
      ecologyPhaseId: middayThermal ? 'midday_thermal_updraft_soar' : 'dawn_dusk_ridge_glide',
      ecologyLabelZh: middayThermal ? '猛禽乘正午上升热气流高空盘旋侦察' : '晨昏低空掠岭滑翔巡视',
      speedMultiplier: middayThermal ? 1.16 : 0.96,
      roamRadiusMultiplier: middayThermal ? 1.24 : 0.95,
      soarAltitudeBoostM: middayThermal ? 1.75 : 0.0,
      nocturnalGlowMultiplier: 1.0,
      prefersShorelineDrink: false,
      prefersDenRoost: false,
      prefersWeatherShelter: false,
    };
  }

  if (isPredator) {
    const primeHunt = periodId === 'dawn' || periodId === 'dusk' || periodId === 'deep_night';
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: weather.isPrecipitation,
      isNocturnalSpecies: false,
      ecologyPhaseId: primeHunt ? 'predator_active_stalk_prowl' : 'predator_day_territory_patrol',
      ecologyLabelZh: primeHunt ? '掠食者晨昏夜间追踪食草兽群潜伏狩猎' : '掠食者白昼巡视领地岩脊',
      speedMultiplier: primeHunt ? 1.22 : 0.95,
      roamRadiusMultiplier: primeHunt ? 1.32 : 1.0,
      soarAltitudeBoostM: 0,
      nocturnalGlowMultiplier: 1.0,
      prefersShorelineDrink: false,
      prefersDenRoost: false,
      prefersWeatherShelter: false,
    };
  }

  if (periodId === 'dawn' && isShorelineDrinker) {
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: weather.isPrecipitation,
      isNocturnalSpecies: false,
      ecologyPhaseId: 'morning_river_drink',
      ecologyLabelZh: '晨曦食草兽群迁往安全河岸湖畔低头饮水',
      speedMultiplier: 1.06,
      roamRadiusMultiplier: 1.0,
      soarAltitudeBoostM: 0,
      nocturnalGlowMultiplier: 1.0,
      prefersShorelineDrink: true,
      prefersDenRoost: false,
      prefersWeatherShelter: false,
    };
  }

  if (periodId === 'deep_night') {
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: weather.isPrecipitation,
      isNocturnalSpecies: false,
      ecologyPhaseId: 'night_den_roost',
      ecologyLabelZh: '夜晚群落归返栖息地巢穴卧地安眠',
      speedMultiplier: 0.35,
      roamRadiusMultiplier: 0.28,
      soarAltitudeBoostM: 0,
      nocturnalGlowMultiplier: 1.0,
      prefersShorelineDrink: false,
      prefersDenRoost: true,
      prefersWeatherShelter: false,
    };
  }

  if (periodId === 'dusk') {
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: weather.isPrecipitation,
      isNocturnalSpecies: false,
      ecologyPhaseId: 'dusk_homing_to_den',
      ecologyLabelZh: '暮色收牧向栖息巢穴缓慢聚拢归巢',
      speedMultiplier: 0.88,
      roamRadiusMultiplier: 0.65,
      soarAltitudeBoostM: 0,
      nocturnalGlowMultiplier: 1.0,
      prefersShorelineDrink: false,
      prefersDenRoost: true,
      prefersWeatherShelter: false,
    };
  }

  return {
    periodId,
    periodLabelZh: periodMeta.labelZh,
    hourOfDay: hour,
    weatherId: weather.weatherId,
    isPrecipitation: weather.isPrecipitation,
    isNocturnalSpecies: false,
    ecologyPhaseId: 'midday_meadow_graze',
    ecologyLabelZh: '正午开阔草甸悠闲啃草觅食',
    speedMultiplier: 1.0,
    roamRadiusMultiplier: 1.08,
    soarAltitudeBoostM: 0,
    nocturnalGlowMultiplier: 1.0,
    prefersShorelineDrink: false,
    prefersDenRoost: false,
    prefersWeatherShelter: false,
  };
}

export class WildernessFaunaManager3D {
  /**
   * Supports `new WildernessFaunaManager3D({ scene, macroWorld, macroGraph, worldDirector, seed, ... })`,
   * `new WildernessFaunaManager3D(scene, options)`, or `new WildernessFaunaManager3D(macroWorldInstance, options)`.
   */
  constructor(sceneOrOptions = {}, maybeOptions = {}) {
    let scene = null;
    let options = {};
    let directMacroWorld = null;
    if (
      sceneOrOptions &&
      typeof sceneOrOptions === 'object' &&
      typeof sceneOrOptions.getMacroLandformDetailAt === 'function'
    ) {
      directMacroWorld = sceneOrOptions;
      options = maybeOptions || {};
      scene = options.scene || options.worldDirector?.scene || new THREE.Scene();
    } else if (
      sceneOrOptions &&
      typeof sceneOrOptions === 'object' &&
      (sceneOrOptions.isScene || sceneOrOptions.isObject3D || typeof sceneOrOptions.add === 'function')
    ) {
      scene = sceneOrOptions;
      options = maybeOptions || {};
    } else {
      options = sceneOrOptions || {};
      scene = options.scene || options.worldDirector?.scene || new THREE.Scene();
    }

    this.scene = scene;
    this.worldDirector = options.worldDirector || null;
    this.seed = String(
      options.seed ||
        directMacroWorld?.seed ||
        options.macroWorld?.seed ||
        options.macroGraph?.seed ||
        this.worldDirector?.seed ||
        'CINDER-7042-GORGE'
    );
    this.macroGraph =
      directMacroWorld ||
      options.macroWorld ||
      options.macroGraph ||
      this.worldDirector?.macroWorld ||
      this.worldDirector?.macroGraph ||
      _resolveSharedMacroWorldGraph(this.seed);
    this.macroWorld = this.macroGraph;
    this.seaLevel = Number(this.macroGraph?.seaLevel ?? SEA_LEVEL_Y);
    this.worldBoundM = Math.max(485, (Number(this.macroGraph?.halfSize || WORLD_HALF_M) || 1408) - 24);
    this.materials = options.materials || this.worldDirector?.sharedMaterials || null;

    this.rng = new SeededRNG(`${this.seed}::wilderness_fauna_v15_cohesive`);
    this.targetPopulation = clamp(Math.round(Number(options.targetPopulation ?? 204)), 65, 260);
    this.streamLoadRadius = Number(options.streamLoadRadius ?? 115.0);
    this.streamUnloadRadius = Number(options.streamUnloadRadius ?? Math.max(this.streamLoadRadius + 32.0, 150.0));
    this.materializeAllOnBoot = Boolean(options.materializeAllOnBoot ?? false);

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'WildernessFaunaAndEcology3D';
    this.scene.add(this.rootGroup);

    this.lairRootGroup = new THREE.Group();
    this.lairRootGroup.name = 'BehemothLairArenas3D';
    this.rootGroup.add(this.lairRootGroup);

    this.discoveryBeaconGroup = new THREE.Group();
    this.discoveryBeaconGroup.name = 'FaunaGuidedDiscoveryBeacons3D';
    this.rootGroup.add(this.discoveryBeaconGroup);

    this.nocturnalAmbientGroup = new THREE.Group();
    this.nocturnalAmbientGroup.name = 'NocturnalFirefliesAndOwls3D';
    this.rootGroup.add(this.nocturnalAmbientGroup);

    this._hourOfDay = normalizeEcologyHour(options.hourOfDay ?? 12.0);
    this._weatherInfo = normalizeEcologyWeather(options.weatherState ?? 'clear');
    this._weatherState = this._weatherInfo.weatherId;
    this.nocturnalAmbientClusters = [];
    this.activeFoodChainInteractions = [];
    this._foodChainHistoryCount = 0;
    this.activeCrossSpeciesEcologyReport = null;
    this._activeSailingVessels = [];

    this.localObstacles = this._buildMacroAnchorDynamicObstacles();
    this.behemothLairs = [];
    this.behemothLairById = new Map();
    this.entities = [];
    this.entityById = new Map();
    this.socialHerds = [];
    this.socialHerdById = new Map();
    this.neutralEnclaves = [];
    this.neutralEnclaveById = new Map();
    this.habitatDens = [];
    this.habitatDenById = new Map();
    this._externalNeutralEnclaves = Array.isArray(options.neutralEnclaves)
      ? options.neutralEnclaves
      : Array.isArray(this.worldDirector?.neutralEnclaves)
        ? this.worldDirector.neutralEnclaves
        : null;
    this._externalHabitatDens = Array.isArray(options.habitatDens)
      ? options.habitatDens
      : Array.isArray(this.worldDirector?.habitatDens)
        ? this.worldDirector.habitatDens
        : null;
    this.fishingSpots = [];
    this.roadsideWorkingBeasts = [];
    this.discoveredHiddenCaches = [];
    this.highlightedResourceNodes = [];
    this.grantedNatureBlessings = [];
    this.unlockedMountIds = new Set(['mount_morningstar_warhorse']);
    this.unlockedPackBeastIds = new Set();
    this.unlockedMascotCompanionIds = new Set();
    this.homesteadTransplantedSpores = [];
    this.monsterEcologyCompendium = new Map();
    this.triggeredSagaEchoes = [];
    this.activeMountId = null;
    this.activePackBeastId = null;
    this.activeMascotCompanionId = null;
    this.tamedCreatures = [];
    this._spatialGrid = new Map();
    this._spatialCellSize = 4.0;
    this._elapsed = 0;
    this._cachedOceanSites = null;
    this._focusPos = {
      x: Number(options.initialFocus?.x ?? 0),
      y: Number(options.initialFocus?.y ?? 6.0),
      z: Number(options.initialFocus?.z ?? 0),
    };

    this._sanitizeWorldDirectorPatrolWaypoints();
    this._generateContinentEcology();
    this._initNocturnalFireflyAndWoodlandOwlClusters();
    this._syncGlobalBehemothLairExclusionZones();

    if (this.materializeAllOnBoot) {
      this.materializeAllRigs();
    } else {
      this._streamRigsAroundFocus(this._focusPos.x, this._focusPos.z);
    }
  }

  _buildMacroAnchorDynamicObstacles() {
    const out = [];
    const town = this.macroGraph?.anchorMap?.get?.('anchor_high_town');
    if (town) {
      const tx = town.x;
      const tz = town.z;
      const mcx = tx - 10.0;
      const mcz = tz + 2.0;
      out.push(
        { id: 'hightown_gothic_chapel', tag: 'architecture', shape: 'box', minX: tx + 9.2, maxX: tx + 22.8, minZ: tz - 23.3, maxZ: tz - 5.7, radius: 0 },
        { id: 'hightown_market_stall_sw', tag: 'market_stall', shape: 'box', minX: mcx - 12.1, maxX: mcx - 7.5, minZ: mcz + 7.3, maxZ: mcz + 10.3, radius: 0 },
        { id: 'hightown_market_stall_se', tag: 'market_stall', shape: 'box', minX: mcx + 2.5, maxX: mcx + 7.1, minZ: mcz + 7.7, maxZ: mcz + 10.7, radius: 0 },
        { id: 'hightown_market_stall_nw', tag: 'market_stall', shape: 'box', minX: mcx - 12.7, maxX: mcx - 9.7, minZ: mcz - 3.1, maxZ: mcz + 1.5, radius: 0 },
        { id: 'hightown_market_stall_ne', tag: 'market_stall', shape: 'box', minX: mcx + 3.7, maxX: mcx + 6.7, minZ: mcz - 2.8, maxZ: mcz + 1.8, radius: 0 },
        { id: 'hightown_guild_booth', tag: 'guild_booth', shape: 'box', minX: tx - 9.1, maxX: tx - 5.9, minZ: tz + 3.0, maxZ: tz + 6.0, radius: 0 },
        { id: 'hightown_guild_counter', tag: 'guild_booth', shape: 'box', minX: tx - 12.2, maxX: tx - 7.8, minZ: tz - 3.6, maxZ: tz - 0.4, radius: 0 }
      );
    }

    const macroSettlements =
      typeof this.macroGraph?.getMacroSettlementPlacements === 'function'
        ? this.macroGraph.getMacroSettlementPlacements()
        : this.macroGraph?.macroSettlementPlacements || [];
    for (let i = 0; i < macroSettlements.length; i++) {
      const s = macroSettlements[i];
      if (!s || !Number.isFinite(s.x) || !Number.isFinite(s.z)) continue;
      const exclR = Math.max(24.0, Number(s.radius || 28.0) + 6.0);
      out.push({
        id: `macro_settlement_${s.id || i}`,
        tag: 'settlement_interior',
        shape: 'circle',
        x: Number(s.x),
        z: Number(s.z),
        radius: exclR,
      });
    }

    const grandArenas =
      typeof this.macroGraph?.getMacroGrandArenaSites === 'function'
        ? this.macroGraph.getMacroGrandArenaSites()
        : [];
    for (let i = 0; i < grandArenas.length; i++) {
      const a = grandArenas[i];
      if (!a || !Number.isFinite(a.x) || !Number.isFinite(a.z)) continue;
      const arenaCoreR = Math.max(44.0, Number(a.flatRadiusM || a.rimRadiusM || 48.0) + 4.0);
      out.push({
        id: `macro_grand_arena_${a.id || i}`,
        tag: 'colossal_boss_arena',
        shape: 'circle',
        x: Number(a.x),
        z: Number(a.z),
        radius: arenaCoreR,
      });
    }

    const cBoxes = this.macroGraph?.collisionBoxes || [];
    for (let i = 0; i < cBoxes.length; i++) {
      const cb = cBoxes[i];
      if (!cb) continue;
      if (Number.isFinite(cb.minX) && Number.isFinite(cb.maxX) && Number.isFinite(cb.minZ) && Number.isFinite(cb.maxZ)) {
        out.push({
          id: cb.id || `macro_cbox_${i}`,
          tag: 'architecture',
          shape: 'box',
          minX: cb.minX,
          maxX: cb.maxX,
          minZ: cb.minZ,
          maxZ: cb.maxZ,
          radius: 0.25,
        });
      }
    }

    return out;
  }

  registerCollisionObstacle(obstacleSpec = {}) {
    return registerCollisionObstacle(obstacleSpec);
  }

  queryObstaclePenetration(wx, wz, entityRadius = 0.5) {
    for (let i = 0; i < HARD_FAUNA_EXCLUSION_ZONES.length; i++) {
      const hit = sampleFaunaObstaclePenetration(wx, wz, entityRadius, HARD_FAUNA_EXCLUSION_ZONES[i]);
      if (hit) return hit;
    }
    for (let i = 0; i < this.localObstacles.length; i++) {
      const hit = sampleFaunaObstaclePenetration(wx, wz, entityRadius, this.localObstacles[i]);
      if (hit) return hit;
    }
    const dyn = getSharedDynamicObstacles();
    for (let i = 0; i < dyn.length; i++) {
      const hit = sampleFaunaObstaclePenetration(wx, wz, entityRadius, dyn[i]);
      if (hit) return hit;
    }
    return null;
  }

  _sanitizeWorldDirectorPatrolWaypoints() {
    const squads = this.worldDirector?.factionSimulator?.patrolSquads;
    if (!Array.isArray(squads)) return;
    for (let s = 0; s < squads.length; s++) {
      const sq = squads[s];
      const rad =
        String(sq.archetype || '').includes('caravan') ||
        String(sq.archetype || '').includes('freight') ||
        String(sq.archetype || '').includes('convoy')
          ? 1.65
          : 0.55;
      if (Array.isArray(sq.waypoints)) {
        for (let w = 0; w < sq.waypoints.length; w++) {
          const wp = sq.waypoints[w];
          if (this.queryObstaclePenetration(wp.x, wp.z, rad) || this.isPositionBlocked(wp.x, wp.z, rad)) {
            const safeWp = this._resolveSafeTerrestrialPoint(wp.x, wp.z, rad, { allowCentralGorge: true, ignoreEntities: true });
            wp.x = safeWp.x;
            wp.z = safeWp.z;
          }
        }
      }
      if (this.queryObstaclePenetration(sq.x, sq.z, rad) || this.isPositionBlocked(sq.x, sq.z, rad)) {
        const safeSq = this._resolveSafeTerrestrialPoint(sq.x, sq.z, rad, { allowCentralGorge: true, ignoreEntities: true });
        sq.x = safeSq.x;
        sq.y = safeSq.y;
        sq.z = safeSq.z;
      }
    }
  }

  /* --------------------------------------------------------------------------
   * 1:1 MacroWorldGraph Terrain, Ocean (SEA_LEVEL_Y = 3.8m), Lava & Road Adapters
   * ------------------------------------------------------------------------ */

  sampleTerrainState(wx, wz) {
    if (this.macroGraph && typeof this.macroGraph.getMacroLandformDetailAt === 'function') {
      const detail = this.macroGraph.getMacroLandformDetailAt(wx, wz);
      const surfElev =
        typeof this.macroGraph.getSurfaceElevation === 'function'
          ? this.macroGraph.getSurfaceElevation(wx, wz)
          : Number(detail.elevation ?? detail.height ?? 6.0);
      const rawMacro =
        typeof this.macroGraph.sampleMacro === 'function' ? this.macroGraph.sampleMacro(wx, wz) : null;
      const bridgeY = rawMacro?.bridgeY ?? null;
      const hasBridge = bridgeY !== null && bridgeY !== undefined;

      const rawWalkY =
        this.worldDirector && typeof this.worldDirector.getWalkableY === 'function'
          ? this.worldDirector.getWalkableY(wx, wz, detail.walkableY ?? surfElev)
          : Number(detail.walkableY ?? surfElev);

      const seaLevel = Number(detail.seaLevel ?? SEA_LEVEL_Y);
      const isOcean = Boolean(detail.isOcean && !hasBridge);
      const isLake = Boolean(detail.isLake && !hasBridge);
      const isRiver = Boolean(detail.isRiver && !hasBridge);
      const isWater = Boolean((detail.isWater || isOcean || isLake || isRiver) && !hasBridge);
      const waterY = isOcean
        ? seaLevel
        : Number(detail.waterLevel ?? rawMacro?.waterY ?? WATER_LEVEL_Y);
      const waterDepth = isWater ? Math.max(0, Number(detail.waterDepth ?? (waterY - surfElev))) : 0;

      const lavaElevation =
        detail.lavaElevation !== undefined ? detail.lavaElevation : (rawMacro?.lavaElevation ?? null);
      const isLava = Boolean(
        detail.isLava ||
          (lavaElevation !== null && lavaElevation !== undefined && surfElev <= lavaElevation + 0.16)
      );
      const lavaDepth =
        isLava && lavaElevation !== null && lavaElevation !== undefined
          ? Math.max(0, lavaElevation - surfElev)
          : Number(detail.lavaDepth || 0);

      const groundY = isWater ? surfElev : rawWalkY;
      const slopeDelta4 = Number(detail.slope ?? 0);
      const temp = Number(
        detail.temperature ?? clamp(0.55 - (surfElev - 6.0) * 0.045 + (wz / 900) * 0.25, 0.02, 0.98)
      );
      const natBiome = classifyNaturalBiome(wx, wz, surfElev, detail.moisture ?? 0.5, temp);
      const naturalBiomeId = natBiome?.id || 'emerald_druid_grove';

      const mappedTerrain =
        MACRO_ZONE_TO_FAUNA_HABITAT[detail.macroZone] ||
        this._resolveCausalMacroTerrainAndFaction(wx, wz, rawMacro || detail, naturalBiomeId, isWater, slopeDelta4)
          .macroTerrain;

      let hostileFactionId = null;
      if (detail.hostileFactionId && Number(detail.hostileInfluence ?? 0) >= 0.12) {
        hostileFactionId =
          MACRO_FACTION_TO_FAUNA_TERRITORY[detail.hostileFactionId] || detail.hostileFactionId;
      }

      return {
        height: surfElev,
        surfaceElevation: surfElev,
        walkableY: rawWalkY,
        groundY,
        waterY,
        seaLevel,
        isWater,
        isOcean,
        isLake,
        isRiver,
        isWaterfall: Boolean(detail.isWaterfall),
        isLava,
        lavaElevation,
        lavaDepth,
        waterDepth,
        bridgeY,
        slope: slopeDelta4,
        slopeDelta4,
        coastalSubType: detail.coastalSubType || 'inland',
        subLandform: detail.subLandform || null,
        riverFactor: Number(detail.riverFactor ?? rawMacro?.riverFactor ?? 0),
        roadFactor: Number(detail.roadFactor ?? rawMacro?.roadFactor ?? 0),
        roadStyle: rawMacro?.roadStyle || null,
        landform: detail.landform || rawMacro?.landform || null,
        moisture: detail.moisture ?? 0.5,
        cliffiness: Number(detail.cliffiness || 0),
        macroZone: detail.macroZone,
        macroBiome: detail.legacyBiome || detail.macroZone,
        naturalBiomeId,
        macroTerrain: mappedTerrain,
        hostileFactionId,
        hostileInfluence: Number(detail.hostileInfluence || 0),
      };
    }

    if (this.macroGraph && typeof this.macroGraph.sampleMacro === 'function') {
      const s = this.macroGraph.sampleMacro(wx, wz);
      const rawWalkY =
        this.worldDirector && typeof this.worldDirector.getWalkableY === 'function'
          ? this.worldDirector.getWalkableY(wx, wz, s.walkableY)
          : s.walkableY;
      const waterY = s.waterY ?? WATER_LEVEL_Y;
      const isWater = Boolean(s.isWater && !s.bridgeY);
      const waterDepth = isWater ? Math.max(0, waterY - s.height) : 0;
      const groundY = isWater ? s.height : rawWalkY;

      const step = 0.5;
      const sE = this.macroGraph.sampleMacro(wx + step, wz);
      const sW = this.macroGraph.sampleMacro(wx - step, wz);
      const sS = this.macroGraph.sampleMacro(wx, wz + step);
      const sN = this.macroGraph.sampleMacro(wx, wz - step);
      const hC = Number(s.walkableY ?? s.height ?? groundY);
      const hE = Number(sE.walkableY ?? sE.height ?? hC);
      const hW = Number(sW.walkableY ?? sW.height ?? hC);
      const hS = Number(sS.walkableY ?? sS.height ?? hC);
      const hN = Number(sN.walkableY ?? sN.height ?? hC);
      const slopeDelta4 = Math.max(hC, hE, hW, hS, hN) - Math.min(hC, hE, hW, hS, hN);

      const temp = clamp(0.55 - (s.height - 6.0) * 0.045 + (wz / 900) * 0.25, 0.02, 0.98);
      const natBiome = classifyNaturalBiome(wx, wz, s.height, s.moisture, temp);
      const naturalBiomeId = natBiome?.id || 'emerald_druid_grove';
      const habitatMeta = this._resolveCausalMacroTerrainAndFaction(wx, wz, s, naturalBiomeId, isWater, slopeDelta4);
      const isLava = Boolean(s.isLava || (s.lavaElevation !== null && s.lavaElevation !== undefined && s.height <= s.lavaElevation + 0.16));
      return {
        height: s.height,
        surfaceElevation: s.height,
        walkableY: rawWalkY,
        groundY,
        waterY,
        seaLevel: SEA_LEVEL_Y,
        isWater,
        isOcean: Boolean(s.isOcean && !s.bridgeY),
        isLake: Boolean(s.isLake && !s.bridgeY),
        isRiver: Boolean(s.isRiver && !s.bridgeY),
        isWaterfall: Boolean(s.isWaterfall),
        isLava,
        lavaElevation: s.lavaElevation ?? null,
        lavaDepth: isLava && s.lavaElevation ? Math.max(0, s.lavaElevation - s.height) : 0,
        waterDepth,
        bridgeY: s.bridgeY ?? null,
        slope: slopeDelta4,
        slopeDelta4,
        coastalSubType: 'inland',
        subLandform: null,
        riverFactor: s.riverFactor || 0,
        roadFactor: s.roadFactor || 0,
        roadStyle: s.roadStyle || null,
        landform: s.landform || null,
        moisture: s.moisture ?? 0.5,
        cliffiness: s.cliffiness || 0,
        macroZone: s.macroZone || null,
        macroBiome: s.biome,
        naturalBiomeId,
        macroTerrain: habitatMeta.macroTerrain,
        hostileFactionId: habitatMeta.hostileFactionId,
        hostileInfluence: 0,
      };
    }

    return {
      height: 6.0,
      surfaceElevation: 6.0,
      walkableY: 6.0,
      groundY: 6.0,
      waterY: WATER_LEVEL_Y,
      seaLevel: SEA_LEVEL_Y,
      isWater: false,
      isOcean: false,
      isLake: false,
      isRiver: false,
      isWaterfall: false,
      isLava: false,
      lavaElevation: null,
      lavaDepth: 0,
      waterDepth: 0,
      bridgeY: null,
      slope: 0,
      slopeDelta4: 0,
      coastalSubType: 'inland',
      subLandform: null,
      riverFactor: 0,
      roadFactor: 0,
      roadStyle: null,
      landform: 'rolling_highland',
      moisture: 0.55,
      cliffiness: 0,
      macroZone: 'rolling_hills',
      macroBiome: 'autumn_oak_wood',
      naturalBiomeId: 'emerald_druid_grove',
      macroTerrain: 'hills',
      hostileFactionId: null,
      hostileInfluence: 0,
    };
  }

  _resolveCausalMacroTerrainAndFaction(wx, wz, s = {}, naturalBiomeId = '', isWater = false, slopeDelta4 = 0) {
    let hostileFactionId = s.hostileFactionId
      ? MACRO_FACTION_TO_FAUNA_TERRITORY[s.hostileFactionId] || s.hostileFactionId
      : null;
    if (!hostileFactionId && typeof this.macroGraph?.getHostileAtmosphereInfluenceAt === 'function') {
      const h = this.macroGraph.getHostileAtmosphereInfluenceAt(wx, wz);
      if (h?.factionId && h.influence >= 0.12) {
        hostileFactionId = MACRO_FACTION_TO_FAUNA_TERRITORY[h.factionId] || h.factionId;
      }
    }
    if (!hostileFactionId) {
      let bestScore = 1.0;
      for (const fac of Object.values(HOSTILE_FACTION_TERRITORIES)) {
        for (let i = 0; i < fac.centers.length; i++) {
          const c = fac.centers[i];
          const dRatio = Math.hypot(wx - c.x, wz - c.z) / c.radius;
          if (dRatio <= bestScore) {
            bestScore = dRatio;
            hostileFactionId = fac.id;
          }
        }
      }
    }

    if (s.macroZone && MACRO_ZONE_TO_FAUNA_HABITAT[s.macroZone]) {
      return { macroTerrain: MACRO_ZONE_TO_FAUNA_HABITAT[s.macroZone], hostileFactionId };
    }
    if (s.macroTerrain && NINE_MACRO_TERRAIN_HABITATS.includes(s.macroTerrain)) {
      return { macroTerrain: s.macroTerrain, hostileFactionId };
    }

    const lf = String(s.landform || '');
    const bm = String(s.biome || '');
    if (Boolean(s.isSnowMountain) || lf === 'alpine_snowline_peak' || lf === 'alpine_glacial_cirque') {
      return { macroTerrain: 'snow_mountain', hostileFactionId };
    }
    if (Boolean(s.isVolcano) || Boolean(s.isLava) || bm === 'abyssal_crag' || lf === 'caldera_volcanic_basin') {
      return { macroTerrain: 'volcano', hostileFactionId };
    }
    if (Boolean(s.isOcean) || lf === 'coastal_bluff_cliff' || lf === 'coastal_headland_fjord_shelf') {
      return { macroTerrain: 'ocean', hostileFactionId };
    }
    if (Boolean(s.isLake) || bm === 'sunken_marsh_ruins' || naturalBiomeId === 'willow_reed_marsh') {
      return { macroTerrain: 'lake', hostileFactionId };
    }
    if (isWater || (s.riverFactor || 0) >= 0.30) {
      return { macroTerrain: 'river', hostileFactionId };
    }
    if (Number(s.height || 6) >= 12.0 && Number(s.cliffiness || 0) >= 0.34) {
      return { macroTerrain: 'high_mountain', hostileFactionId };
    }
    if (lf === 'terraced_plateau' || lf === 'basalt_mesa_plateau') {
      return { macroTerrain: 'plateau', hostileFactionId };
    }
    if (lf === 'fertile_farmland_plain' || slopeDelta4 <= 0.16) {
      return { macroTerrain: 'plains', hostileFactionId };
    }
    return { macroTerrain: 'hills', hostileFactionId };
  }

  classifyTerrainAndFactionAt(wx, wz) {
    const ts = this.sampleTerrainState(wx, wz);
    return {
      macroTerrain: ts.macroTerrain,
      macroZone: ts.macroZone,
      hostileFactionId: ts.hostileFactionId,
      naturalBiomeId: ts.naturalBiomeId,
      height: ts.height,
      walkableY: ts.walkableY,
      isWater: ts.isWater,
      isOcean: ts.isOcean,
      isLake: ts.isLake,
      isRiver: ts.isRiver,
      isLava: ts.isLava,
      lavaElevation: ts.lavaElevation,
      waterDepth: ts.waterDepth,
    };
  }

  sampleExactGroundHeight(wx, wz, creatureId = '') {
    const ts = this.sampleTerrainState(wx, wz);
    if (creatureId === 'offshore_leaping_dolphin') {
      return (ts.isOcean ? ts.seaLevel : SEA_LEVEL_Y) - 0.18;
    }
    if (creatureId === 'swimming_fish_school' || creatureId === 'golden_koi_solo') {
      return ts.waterY - UNDERWATER_FISH_DEPTH_M;
    }
    if (creatureId === 'river_mallard') {
      return ts.waterY;
    }
    if (creatureId === 'white_heron') {
      return ts.isWater ? Math.max(ts.height, ts.waterY - 0.06) : ts.walkableY;
    }
    return ts.isWater ? ts.height : ts.walkableY;
  }

  isInsideCentralBattlefieldExclusion(wx, wz, isAquatic = false) {
    const dx = wx - CENTRAL_BATTLEFIELD_EXCLUSION_CENTER.x;
    const dz = wz - CENTRAL_BATTLEFIELD_EXCLUSION_CENTER.z;
    const r = isAquatic ? CENTRAL_BATTLEFIELD_AQUATIC_RADIUS_M : CENTRAL_BATTLEFIELD_TERRESTRIAL_RADIUS_M;
    return dx * dx + dz * dz < r * r;
  }

  isPositionBlocked(wx, wz, entityRadius = 0.45) {
    if (this.queryObstaclePenetration(wx, wz, entityRadius)) return true;
    if (this.macroGraph && typeof this.macroGraph.isBlockedByWall === 'function') {
      if (this.macroGraph.isBlockedByWall(wx, wz)) return true;
      const r = Math.max(0.22, entityRadius * 0.85);
      if (
        this.macroGraph.isBlockedByWall(wx + r, wz) ||
        this.macroGraph.isBlockedByWall(wx - r, wz) ||
        this.macroGraph.isBlockedByWall(wx, wz + r) ||
        this.macroGraph.isBlockedByWall(wx, wz - r)
      ) {
        return true;
      }
    }
    return false;
  }

  _isLavaHazardAt(ts) {
    if (!ts) return true;
    if (ts.isLava) return true;
    if (ts.lavaElevation !== null && ts.lavaElevation !== undefined) {
      if (Math.min(ts.height, ts.walkableY) <= ts.lavaElevation + 0.28) return true;
    }
    return false;
  }

  _isTerrestrialSampleDryAndSafe(ts, opts = {}) {
    if (!ts) return false;
    if (this._isLavaHazardAt(ts)) return false;
    if (ts.bridgeY !== null && ts.bridgeY !== undefined && !opts.allowBridgeDeck) return false;

    const allowBeachSand = Boolean(opts.allowCoastalBeachSand);
    const allowFreshWade = Boolean(opts.allowShallowWade);

    if (allowBeachSand) {
      if (ts.isOcean || ts.isWater || ts.isLake || ts.isRiver) return false;
      if (ts.height < (ts.seaLevel ?? SEA_LEVEL_Y) + 0.06) return false;
      return true;
    }

    if (ts.isOcean) return false;
    if (ts.macroTerrain === 'ocean' && ts.height < (ts.seaLevel ?? SEA_LEVEL_Y) + 0.35) {
      return false;
    }

    if (ts.isWater || ts.isLake || ts.isRiver) {
      if (!allowFreshWade) return false;
      if (ts.waterDepth > 0.20) return false;
    }
    return true;
  }

  _checkFootprintDryAndSafe(wx, wz, radius = 0.55, opts = {}) {
    const tsCenter = this.sampleTerrainState(wx, wz);
    if (!this._isTerrestrialSampleDryAndSafe(tsCenter, opts)) return null;
    const probeR = Math.max(0.35, radius * 0.85);
    const offsets = [
      [probeR, 0],
      [-probeR, 0],
      [0, probeR],
      [0, -probeR],
    ];
    for (let i = 0; i < offsets.length; i++) {
      const pTs = this.sampleTerrainState(wx + offsets[i][0], wz + offsets[i][1]);
      if (!this._isTerrestrialSampleDryAndSafe(pTs, opts)) return null;
    }
    return tsCenter;
  }

  _overlapsExistingEntity(wx, wz, radius, ignoreEntity = null, extraMargin = 0.06) {
    for (let i = 0; i < this.entities.length; i++) {
      const other = this.entities[i];
      if (!other || !other.alive || other === ignoreEntity) continue;
      const minSep = radius + (other.radius || 0.52) + extraMargin;
      const dx = wx - other.x;
      const dz = wz - other.z;
      if (dx * dx + dz * dz < minSep * minSep) return true;
    }
    return false;
  }

  _resolveSafeTerrestrialPoint(rawX, rawZ, radius = 0.55, opts = {}) {
    const bound = this.worldBoundM;
    const allowCentral = Boolean(opts.allowCentralGorge);
    const allowShallowWade = Boolean(opts.allowShallowWade);
    const allowCoastalBeachSand = Boolean(opts.allowCoastalBeachSand);
    const ignoreEntities = Boolean(opts.ignoreEntities);
    const creatureId = opts.creatureId || '';
    const maxSlope = Number(opts.maxSlope ?? MAX_FAUNA_SPAWN_SLOPE_DELTA_M);
    const allowedTerrains =
      Array.isArray(opts.allowedTerrains) && opts.allowedTerrains.length > 0 ? opts.allowedTerrains : null;
    const requiredFactionId = opts.requiredFactionId || null;

    const isCandidateValid = (cx, cz, slopeLimit, enforceHabitat = true) => {
      if (cx < -bound || cx > bound || cz < -bound || cz > bound) return null;
      if (!allowCentral && this.isInsideCentralBattlefieldExclusion(cx, cz, false)) return null;
      if (this.isPositionBlocked(cx, cz, radius)) return null;
      if (this._isInsideHostileBehemothLair(cx, cz, creatureId)) return null;

      const ts = this._checkFootprintDryAndSafe(cx, cz, radius, {
        allowShallowWade,
        allowCoastalBeachSand,
      });
      if (!ts) return null;
      if (ts.slopeDelta4 > slopeLimit) return null;

      if (enforceHabitat && allowedTerrains && !allowedTerrains.includes(ts.macroTerrain)) {
        return null;
      }
      if (enforceHabitat && requiredFactionId && ts.hostileFactionId !== requiredFactionId) {
        return null;
      }
      if (!ignoreEntities && this._overlapsExistingEntity(cx, cz, radius, opts.ignoreEntity || null, 0.14)) {
        return null;
      }
      return ts;
    };

    const t0 = isCandidateValid(rawX, rawZ, maxSlope, true);
    if (t0) {
      const y0 = t0.isWater ? Math.max(t0.height, t0.waterY - 0.06) : t0.walkableY;
      return { x: rawX, y: y0, z: rawZ, waterY: t0.waterY, macroTerrain: t0.macroTerrain, relocated: false };
    }

    const GOLDEN_ANGLE = 2.399963229728653;
    const baseAngle = Number(
      opts.baseAngle ?? (((Math.abs(Math.round(rawX * 37 + rawZ * 91))) % 628) * 0.01)
    );

    for (let stepIdx = 1; stepIdx <= 320; stepIdx++) {
      const r = 1.2 + Math.sqrt(stepIdx) * 2.2 + stepIdx * 0.45;
      const theta = baseAngle + stepIdx * GOLDEN_ANGLE;
      const cx = clamp(rawX + Math.cos(theta) * r, -bound + 4, bound - 4);
      const cz = clamp(rawZ + Math.sin(theta) * r, -bound + 4, bound - 4);
      const ts = isCandidateValid(cx, cz, maxSlope, true);
      if (ts) {
        const cy = ts.isWater ? Math.max(ts.height, ts.waterY - 0.06) : ts.walkableY;
        return { x: cx, y: cy, z: cz, waterY: ts.waterY, macroTerrain: ts.macroTerrain, relocated: true };
      }
    }

    for (let stepIdx = 1; stepIdx <= 260; stepIdx++) {
      const r = 4.0 + stepIdx * 1.45;
      const theta = baseAngle + stepIdx * GOLDEN_ANGLE;
      const cx = clamp(rawX + Math.cos(theta) * r, -bound + 4, bound - 4);
      const cz = clamp(rawZ + Math.sin(theta) * r, -bound + 4, bound - 4);
      const ts = isCandidateValid(cx, cz, Math.max(maxSlope, 0.78), true);
      if (ts) {
        const cy = ts.isWater ? Math.max(ts.height, ts.waterY - 0.06) : ts.walkableY;
        return { x: cx, y: cy, z: cz, waterY: ts.waterY, macroTerrain: ts.macroTerrain, relocated: true };
      }
    }

    for (let stepIdx = 1; stepIdx <= 240; stepIdx++) {
      const r = 3.0 + stepIdx * 1.65;
      const theta = baseAngle + stepIdx * GOLDEN_ANGLE;
      const cx = clamp(rawX + Math.cos(theta) * r, -bound + 4, bound - 4);
      const cz = clamp(rawZ + Math.sin(theta) * r, -bound + 4, bound - 4);
      const ts = isCandidateValid(cx, cz, 0.85, false);
      if (ts) {
        const cy = ts.isWater ? Math.max(ts.height, ts.waterY - 0.06) : ts.walkableY;
        return { x: cx, y: cy, z: cz, waterY: ts.waterY, macroTerrain: ts.macroTerrain, relocated: true };
      }
    }

    for (const [fx, fz] of [[-52.0, 36.0], [54.0, 34.0], [148.0, 128.0], [-68.0, -44.0]]) {
      const ts = isCandidateValid(fx, fz, 0.9, false);
      if (ts) {
        return { x: fx, y: ts.walkableY, z: fz, waterY: ts.waterY, macroTerrain: ts.macroTerrain, relocated: true };
      }
    }
    const fb = this.sampleTerrainState(-52.0, 36.0);
    return { x: -52.0, y: fb.walkableY, z: 36.0, waterY: fb.waterY, macroTerrain: fb.macroTerrain, relocated: true };
  }

  _discoverAuthenticOceanCoastSites() {
    if (this._cachedOceanSites) return this._cachedOceanSites;

    const bound = this.worldBoundM;
    const southBaseZ = Number(this.macroGraph?._tectonics?.southCoastBaseZ ?? 780.0);
    const beachSites = [];
    const shallowOceanSites = [];

    const hasNearbyOceanWater = (bx, bz) => {
      const probes = [
        [0, 18], [0, 32], [16, 22], [-16, 22], [-24, 0], [0, -18],
      ];
      for (let i = 0; i < probes.length; i++) {
        const pTs = this.sampleTerrainState(bx + probes[i][0], bz + probes[i][1]);
        if (pTs.isOcean && pTs.waterDepth >= 0.35) return true;
      }
      return false;
    };

    const isOpenShallowOcean = (ox, oz) => {
      const cTs = this.sampleTerrainState(ox, oz);
      if (!cTs.isOcean || this._isLavaHazardAt(cTs)) return null;
      if (cTs.waterDepth < 1.25 || cTs.waterDepth > 8.5) return null;
      if (this.isPositionBlocked(ox, oz, 1.2)) return null;
      for (let a = 0; a < 8; a++) {
        const ang = (a * Math.PI) / 4;
        const rTs = this.sampleTerrainState(ox + Math.cos(ang) * 7.5, oz + Math.sin(ang) * 7.5);
        if (!rTs.isOcean || rTs.waterDepth < 0.85) return null;
      }
      return cTs;
    };

    for (let x = -860; x <= 940; x += 48) {
      for (let dz = -150; dz <= 240; dz += 16) {
        const z = clamp(southBaseZ + dz, -bound + 20, bound - 20);
        const ts = this.sampleTerrainState(x, z);
        if (this._isLavaHazardAt(ts)) continue;

        if (
          beachSites.length < 10 &&
          ts.macroTerrain === 'ocean' &&
          !ts.isOcean &&
          !ts.isWater &&
          ts.height >= (ts.seaLevel ?? SEA_LEVEL_Y) + 0.14 &&
          ts.height <= (ts.seaLevel ?? SEA_LEVEL_Y) + 2.15 &&
          ts.slopeDelta4 <= 0.32 &&
          !this.isPositionBlocked(x, z, 1.4) &&
          hasNearbyOceanWater(x, z)
        ) {
          if (beachSites.every((s) => Math.hypot(s.x - x, s.z - z) >= 85.0)) {
            beachSites.push({ x, y: ts.walkableY, z, seaLevel: ts.seaLevel ?? SEA_LEVEL_Y });
          }
        }

        if (shallowOceanSites.length < 10 && ts.isOcean) {
          const validSea = isOpenShallowOcean(x, z);
          if (validSea && shallowOceanSites.every((s) => Math.hypot(s.x - x, s.z - z) >= 90.0)) {
            shallowOceanSites.push({
              x,
              y: (validSea.seaLevel ?? SEA_LEVEL_Y) - 0.18,
              z,
              waterY: validSea.seaLevel ?? SEA_LEVEL_Y,
              waterDepth: validSea.waterDepth,
            });
          }
        }
      }
    }

    this._cachedOceanSites = { beachSites, shallowOceanSites };
    return this._cachedOceanSites;
  }

  _resolveMarineOceanWaterPoint(targetX, targetZ, radius = 0.68, opts = {}) {
    const bound = this.worldBoundM;
    const minDepth = Number(opts.minDepthM ?? 1.15);

    const testOcean = (ox, oz) => {
      if (ox < -bound || ox > bound || oz < -bound || oz > bound) return null;
      if (this.isPositionBlocked(ox, oz, radius)) return null;
      const ts = this.sampleTerrainState(ox, oz);
      if (!ts.isOcean || ts.waterDepth < minDepth || this._isLavaHazardAt(ts)) return null;
      if (!opts.ignoreEntities && this._overlapsExistingEntity(ox, oz, radius, opts.ignoreEntity || null, 0.22)) {
        return null;
      }
      return ts;
    };

    const t0 = testOcean(targetX, targetZ);
    if (t0) {
      return {
        x: targetX,
        y: (t0.seaLevel ?? SEA_LEVEL_Y) - 0.18,
        z: targetZ,
        waterY: t0.seaLevel ?? SEA_LEVEL_Y,
        waterDepth: t0.waterDepth,
        orbitYaw: 0,
        safeRadiusX: 5.5,
        safeRadiusZ: 3.4,
      };
    }

    const GOLDEN_ANGLE = 2.399963229728653;
    for (let k = 1; k <= 160; k++) {
      const r = 1.5 + Math.sqrt(k) * 2.2 + k * 0.35;
      const th = k * GOLDEN_ANGLE;
      const cx = targetX + Math.cos(th) * r;
      const cz = targetZ + Math.sin(th) * r;
      const ts = testOcean(cx, cz);
      if (ts) {
        return {
          x: cx,
          y: (ts.seaLevel ?? SEA_LEVEL_Y) - 0.18,
          z: cz,
          waterY: ts.seaLevel ?? SEA_LEVEL_Y,
          waterDepth: ts.waterDepth,
          orbitYaw: 0,
          safeRadiusX: 5.2,
          safeRadiusZ: 3.2,
        };
      }
    }

    const { shallowOceanSites } = this._discoverAuthenticOceanCoastSites();
    for (let i = 0; i < shallowOceanSites.length; i++) {
      const s = shallowOceanSites[i];
      const ts = testOcean(s.x, s.z);
      if (ts) {
        return {
          x: s.x,
          y: (ts.seaLevel ?? SEA_LEVEL_Y) - 0.18,
          z: s.z,
          waterY: ts.seaLevel ?? SEA_LEVEL_Y,
          waterDepth: ts.waterDepth,
          orbitYaw: 0,
          safeRadiusX: 5.5,
          safeRadiusZ: 3.4,
        };
      }
    }

    const fbZ = clamp(Number(this.macroGraph?._tectonics?.southCoastBaseZ ?? 780) + 95, -bound + 10, bound - 10);
    const fbTs = this.sampleTerrainState(120, fbZ);
    return {
      x: 120,
      y: (fbTs.seaLevel ?? SEA_LEVEL_Y) - 0.18,
      z: fbZ,
      waterY: fbTs.seaLevel ?? SEA_LEVEL_Y,
      waterDepth: Math.max(1.5, fbTs.waterDepth || 2.0),
      orbitYaw: 0,
      safeRadiusX: 4.5,
      safeRadiusZ: 2.8,
    };
  }

  _solveCausalMacroHabitatCenter(targetTerrain, nominalX, nominalZ, clearRadiusM = 8.0, opts = {}) {
    const bound = this.worldBoundM;
    const maxSlope = Number(opts.maxSlope ?? 0.36);
    const requiredFactionId = opts.requiredFactionId || null;

    const seeds = [[nominalX, nominalZ]];
    const tc = this.macroGraph?._tectonics;
    const volc = this.macroGraph?._volcano;

    if (requiredFactionId && typeof this.macroGraph?.getHostileFactionDomains === 'function') {
      const doms = this.macroGraph.getHostileFactionDomains();
      for (let i = 0; i < doms.length; i++) {
        const mapped = MACRO_FACTION_TO_FAUNA_TERRITORY[doms[i].factionId] || doms[i].factionId;
        if (mapped === requiredFactionId) {
          seeds.unshift([doms[i].x + 28, doms[i].z + 24], [doms[i].x - 32, doms[i].z - 22]);
        }
      }
    }

    if (targetTerrain === 'volcano' && volc) {
      const rSlope = Number(volc.calderaRadiusM || 70) + 75.0;
      seeds.unshift(
        [volc.cx - rSlope * 0.75, volc.cz - rSlope * 0.65],
        [volc.cx + rSlope * 0.72, volc.cz - rSlope * 0.68],
        [volc.cx - rSlope * 0.85, volc.cz + rSlope * 0.35],
        [volc.cx + rSlope * 0.82, volc.cz + rSlope * 0.42]
      );
    } else if (targetTerrain === 'plateau' && tc) {
      seeds.unshift(
        [tc.plateauCenterX, tc.plateauCenterZ],
        [tc.plateauCenterX + 95, tc.plateauCenterZ - 65],
        [tc.plateauCenterX - 85, tc.plateauCenterZ + 75]
      );
    } else if (targetTerrain === 'snow_mountain' && tc) {
      const sz = Number(tc.snowSpineBaseZ ?? -860);
      seeds.unshift([180, sz - 45], [-260, sz - 55], [420, sz - 35], [-520, sz - 40]);
    } else if (targetTerrain === 'high_mountain' && tc) {
      seeds.unshift(
        [Number(tc.alpineCenterX ?? -820), Number(tc.alpineCenterZ ?? 180)],
        [Number(tc.alpineCenterX ?? -820) + 90, Number(tc.alpineCenterZ ?? 180) - 80]
      );
    } else if (targetTerrain === 'ocean') {
      const { beachSites } = this._discoverAuthenticOceanCoastSites();
      for (let i = 0; i < beachSites.length; i++) {
        seeds.unshift([beachSites[i].x, beachSites[i].z]);
      }
    } else if (targetTerrain === 'lake' && Array.isArray(this.macroGraph?.lakes)) {
      for (let i = 0; i < this.macroGraph.lakes.length; i++) {
        const lk = this.macroGraph.lakes[i];
        const shoreR = Math.max(lk.rx || 36, lk.rz || 32) + 14.0;
        seeds.unshift([lk.x + shoreR, lk.z], [lk.x - shoreR, lk.z], [lk.x, lk.z + shoreR]);
      }
    } else if (targetTerrain === 'plains') {
      seeds.push([165, 145], [260, 310], [340, 210], [115, 295], [-120, 240]);
    } else if (targetTerrain === 'hills') {
      seeds.push([-65, 48], [68, 42], [-145, -85], [140, -95], [220, -45]);
    }

    const isClearingValid = (cx, cz) => {
      if (cx < -bound + 16 || cx > bound - 16 || cz < -bound + 16 || cz > bound - 16) return null;
      if (this.isInsideCentralBattlefieldExclusion(cx, cz, false)) return null;
      if (this.isPositionBlocked(cx, cz, clearRadiusM)) return null;
      if (this._isInsideHostileBehemothLair(cx, cz, '')) return null;

      const cTs = this.sampleTerrainState(cx, cz);
      if (!this._isTerrestrialSampleDryAndSafe(cTs, { allowCoastalBeachSand: targetTerrain === 'ocean' })) {
        return null;
      }
      if (cTs.slopeDelta4 > maxSlope) return null;
      if (targetTerrain && cTs.macroTerrain !== targetTerrain) return null;
      if (requiredFactionId && cTs.hostileFactionId !== requiredFactionId) return null;

      if (clearRadiusM >= 3.0) {
        for (let a = 0; a < 6; a++) {
          const ang = (a * Math.PI) / 3;
          const px = cx + Math.cos(ang) * (clearRadiusM * 0.8);
          const pz = cz + Math.sin(ang) * (clearRadiusM * 0.8);
          if (this.isPositionBlocked(px, pz, 1.0)) return null;
          const pTs = this.sampleTerrainState(px, pz);
          if (!this._isTerrestrialSampleDryAndSafe(pTs, { allowCoastalBeachSand: targetTerrain === 'ocean' })) {
            return null;
          }
          if (pTs.slopeDelta4 > maxSlope + 0.16) return null;
        }
      }
      return cTs;
    };

    const GOLDEN_ANGLE = 2.399963229728653;
    for (let sIdx = 0; sIdx < seeds.length; sIdx++) {
      const [sx, sz] = seeds[sIdx];
      const direct = isClearingValid(sx, sz);
      if (direct && (!opts.avoidPoints || opts.avoidPoints.every((p) => Math.hypot(p.x - sx, p.z - sz) >= (opts.minSeparationM || 65)))) {
        return { x: sx, y: direct.walkableY, z: sz, macroTerrain: direct.macroTerrain };
      }
      for (let step = 1; step <= 140; step++) {
        const r = 4.0 + Math.sqrt(step) * 8.5 + step * 1.15;
        const th = step * GOLDEN_ANGLE + sIdx * 1.3;
        const cx = clamp(sx + Math.cos(th) * r, -bound + 18, bound - 18);
        const cz = clamp(sz + Math.sin(th) * r, -bound + 18, bound - 18);
        if (opts.avoidPoints && !opts.avoidPoints.every((p) => Math.hypot(p.x - cx, p.z - cz) >= (opts.minSeparationM || 65))) {
          continue;
        }
        const ok = isClearingValid(cx, cz);
        if (ok) {
          return { x: cx, y: ok.walkableY, z: cz, macroTerrain: ok.macroTerrain };
        }
      }
    }

    const safe = this._resolveSafeTerrestrialPoint(nominalX, nominalZ, 0.9, {
      allowedTerrains: targetTerrain ? [targetTerrain] : null,
      allowCoastalBeachSand: targetTerrain === 'ocean',
      maxSlope: Math.max(maxSlope, 0.65),
    });
    return { x: safe.x, y: safe.y, z: safe.z, macroTerrain: safe.macroTerrain || targetTerrain || 'hills' };
  }

  _resolveDeepWaterChannelPoint(targetX, targetZ, radius = 0.65, opts = {}) {
    const bound = this.worldBoundM;
    const minDepth = Math.max(MIN_FISH_WATER_DEPTH_M + 0.05, Number(opts.minDepthM ?? 0.54));
    const allowCentral = Boolean(opts.allowCentralGorge);
    const ignoreEntities = Boolean(opts.ignoreEntities);

    const testWaterPoint = (wx, wz) => {
      if (wx < -bound || wx > bound || wz < -bound || wz > bound) return null;
      if (!allowCentral && this.isInsideCentralBattlefieldExclusion(wx, wz, true)) return null;
      if (this.isPositionBlocked(wx, wz, radius)) return null;
      const ts = this.sampleTerrainState(wx, wz);
      if (!ts.isWater || this._isLavaHazardAt(ts) || ts.waterDepth < minDepth) return null;
      if (!ignoreEntities && this._overlapsExistingEntity(wx, wz, radius, opts.ignoreEntity || null, 0.25)) {
        return null;
      }
      return ts;
    };

    let chosenX = targetX;
    let chosenZ = targetZ;
    let chosenTs = testWaterPoint(targetX, targetZ);
    let flowYaw = Number(opts.preferredYaw ?? 0);

    if (!chosenTs) {
      const GOLDEN_ANGLE = 2.399963229728653;
      for (let k = 1; k <= 160; k++) {
        const r = 0.75 + Math.sqrt(k) * 1.25 + k * 0.16;
        if (r > 42.0) break;
        const th = k * GOLDEN_ANGLE;
        const cx = targetX + Math.cos(th) * r;
        const cz = targetZ + Math.sin(th) * r;
        const ts = testWaterPoint(cx, cz);
        if (ts) {
          chosenX = cx;
          chosenZ = cz;
          chosenTs = ts;
          break;
        }
      }
    }

    if (!chosenTs && this.macroGraph) {
      const candidates = [];
      const segs = this.macroGraph.riverSegments || [];
      for (let i = 0; i < segs.length; i++) {
        const seg = segs[i];
        const mx = (seg.ax + seg.bx) * 0.5;
        const mz = (seg.az + seg.bz) * 0.5;
        const dSq = (mx - targetX) * (mx - targetX) + (mz - targetZ) * (mz - targetZ);
        candidates.push({ x: mx, z: mz, yaw: Math.atan2(seg.vx, seg.vz), dSq });
      }
      const lakes = this.macroGraph.lakes || [];
      for (let i = 0; i < lakes.length; i++) {
        const lk = lakes[i];
        const dSq = (lk.x - targetX) * (lk.x - targetX) + (lk.z - targetZ) * (lk.z - targetZ);
        candidates.push({ x: lk.x, z: lk.z, yaw: lk.angle || 0, dSq });
      }
      candidates.sort((a, b) => a.dSq - b.dSq);

      for (let i = 0; i < candidates.length && !chosenTs; i++) {
        const c = candidates[i];
        const tsCenter = testWaterPoint(c.x, c.z);
        if (tsCenter) {
          chosenX = c.x;
          chosenZ = c.z;
          chosenTs = tsCenter;
          flowYaw = c.yaw;
          break;
        }
        const sinY = Math.sin(c.yaw);
        const cosY = Math.cos(c.yaw);
        const offsets = [
          [2.8, 0], [-2.8, 0], [0, 1.2], [0, -1.2], [5.2, 0], [-5.2, 0],
        ];
        for (let o = 0; o < offsets.length; o++) {
          const [along, across] = offsets[o];
          const px = c.x + sinY * along + cosY * across;
          const pz = c.z + cosY * along - sinY * across;
          const tsOff = testWaterPoint(px, pz);
          if (tsOff) {
            chosenX = px;
            chosenZ = pz;
            chosenTs = tsOff;
            flowYaw = c.yaw;
            break;
          }
        }
      }
    }

    if (!chosenTs) {
      chosenX = 0.2;
      chosenZ = allowCentral ? 16.5 : 36.5;
      chosenTs = this.sampleTerrainState(chosenX, chosenZ);
      flowYaw = 0;
    }

    let bestOrbitYaw = flowYaw;
    let bestSpanScore = -1;
    let bestSafeRx = 0.85;
    let bestSafeRz = 0.55;
    const reqRx = Number(opts.desiredRx ?? 2.6);
    const reqRz = Number(opts.desiredRz ?? 1.4);

    for (let aIdx = 0; aIdx < 8; aIdx++) {
      const testYaw = (aIdx * Math.PI) / 8;
      const cY = Math.cos(testYaw);
      const sY = Math.sin(testYaw);

      let maxRx = 0.35;
      for (let r = 0.5; r <= reqRx; r += 0.3) {
        const sPos = this.sampleTerrainState(chosenX + r * cY, chosenZ + r * sY);
        const sNeg = this.sampleTerrainState(chosenX - r * cY, chosenZ - r * sY);
        if (sPos.isWater && sPos.waterDepth > 0.49 && sNeg.isWater && sNeg.waterDepth > 0.49) {
          maxRx = r;
        } else {
          break;
        }
      }

      let maxRz = 0.28;
      for (let r = 0.35; r <= reqRz; r += 0.25) {
        const sPos = this.sampleTerrainState(chosenX - r * sY, chosenZ + r * cY);
        const sNeg = this.sampleTerrainState(chosenX + r * sY, chosenZ - r * cY);
        if (sPos.isWater && sPos.waterDepth > 0.49 && sNeg.isWater && sNeg.waterDepth > 0.49) {
          maxRz = r;
        } else {
          break;
        }
      }

      const score = maxRx * 1.4 + maxRz;
      if (score > bestSpanScore) {
        bestSpanScore = score;
        bestOrbitYaw = testYaw;
        bestSafeRx = maxRx;
        bestSafeRz = maxRz;
      }
    }

    return {
      x: chosenX,
      y: chosenTs.waterY - UNDERWATER_FISH_DEPTH_M,
      z: chosenZ,
      waterY: chosenTs.waterY,
      waterDepth: chosenTs.waterDepth,
      orbitYaw: bestOrbitYaw,
      safeRadiusX: Math.max(0.35, bestSafeRx * 0.88),
      safeRadiusZ: Math.max(0.25, bestSafeRz * 0.88),
    };
  }

  _resolveSurfaceWaterPoint(targetX, targetZ, radius = 0.45, opts = {}) {
    return this._resolveDeepWaterChannelPoint(targetX, targetZ, radius, {
      ...opts,
      minDepthM: 0.24,
      desiredRx: 1.2,
      desiredRz: 1.0,
    });
  }

  /* --------------------------------------------------------------------------
   * Adaptive Behemoth Open Highland Lair Clearing Solver & 3D Nest Builder
   * ------------------------------------------------------------------------ */

  _collectProtectedSettlementAndBridgeZones() {
    const zones = [
      { id: 'starter_mill_gorge_protected', shape: 'circle', x: CENTRAL_BATTLEFIELD_EXCLUSION_CENTER.x, z: CENTRAL_BATTLEFIELD_EXCLUSION_CENTER.z, radius: 62.0 },
    ];

    for (let i = 0; i < HARD_FAUNA_EXCLUSION_ZONES.length; i++) {
      zones.push(HARD_FAUNA_EXCLUSION_ZONES[i]);
    }
    for (let i = 0; i < this.localObstacles.length; i++) {
      zones.push(this.localObstacles[i]);
    }
    const dyn = getSharedDynamicObstacles();
    for (let i = 0; i < dyn.length; i++) {
      zones.push(dyn[i]);
    }

    const anchors = this.macroGraph?.anchors || [];
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i];
      zones.push({
        id: `anchor_${a.id}`,
        shape: 'circle',
        x: Number(a.x || 0),
        z: Number(a.z || 0),
        radius: Math.max(52.0, Number(a.radius || 56.0)),
      });
    }

    for (let i = 0; i < KNOWN_SETTLEMENT_AND_STRONGHOLD_EXCLUSIONS.length; i++) {
      const s = KNOWN_SETTLEMENT_AND_STRONGHOLD_EXCLUSIONS[i];
      zones.push({ id: s.id, shape: 'circle', x: s.x, z: s.z, radius: s.radius });
    }

    const kdSettlements = this.worldDirector?.kingdomDirector?.settlements || this.worldDirector?.settlements || [];
    if (Array.isArray(kdSettlements)) {
      for (let i = 0; i < kdSettlements.length; i++) {
        const ks = kdSettlements[i];
        const sx = Number(ks.center?.x ?? ks.worldPos?.x ?? ks.x ?? NaN);
        const sz = Number(ks.center?.z ?? ks.worldPos?.z ?? ks.z ?? NaN);
        const sr = Number(ks.outerRadius ?? ks.footprintRadius ?? ks.radius ?? 45.0);
        if (Number.isFinite(sx) && Number.isFinite(sz)) {
          zones.push({ id: ks.id || `kd_settlement_${i}`, shape: 'circle', x: sx, z: sz, radius: sr });
        }
      }
    }

    const wonders = this.worldDirector?.wonders ?? GEOLOGICAL_WONDER_PLACEMENTS;
    for (let i = 0; i < wonders.length; i++) {
      const w = wonders[i];
      if (w?.worldPos) {
        zones.push({
          id: `wonder_${w.id || i}`,
          shape: 'circle',
          x: w.worldPos.x,
          z: w.worldPos.z,
          radius: Math.max(10.0, Number(w.footprintRadius || 12.0)),
        });
      }
    }
    return zones;
  }

  _doesLairOverlapProtectedZones(cx, cz, arenaRadius, protectedZones, extraPadM = 8.0) {
    const clearR = arenaRadius + extraPadM;
    for (let i = 0; i < protectedZones.length; i++) {
      const z = protectedZones[i];
      if (z.shape === 'box') {
        const qx = clamp(cx, z.minX, z.maxX);
        const qz = clamp(cz, z.minZ, z.maxZ);
        const dx = cx - qx;
        const dz = cz - qz;
        const pad = clearR + Number(z.radius || 0);
        if (dx * dx + dz * dz < pad * pad) return true;
      } else {
        const dx = cx - z.x;
        const dz = cz - z.z;
        const minSep = clearR + Number(z.radius || 0);
        if (dx * dx + dz * dz < minSep * minSep) return true;
      }
    }

    for (let i = 0; i < this.behemothLairs.length; i++) {
      const other = this.behemothLairs[i];
      const minSep = arenaRadius + other.arenaRadius + 16.0;
      const dx = cx - other.x;
      const dz = cz - other.z;
      if (dx * dx + dz * dz < minSep * minSep) return true;
    }
    return false;
  }

  _evaluateOpenHighlandLairCandidate(cx, cz, arenaRadius, protectedZones, allowedTerrains = null) {
    const bound = this.worldBoundM;
    const margin = Math.max(36.0, arenaRadius + 10.0);
    if (cx < -bound + margin || cx > bound - margin || cz < -bound + margin || cz > bound - margin) {
      return null;
    }
    if (this._doesLairOverlapProtectedZones(cx, cz, arenaRadius, protectedZones, 8.0)) {
      return null;
    }
    if (this.isPositionBlocked(cx, cz, 2.2)) return null;

    const centerTs = this.sampleTerrainState(cx, cz);
    if (
      !this._isTerrestrialSampleDryAndSafe(centerTs) ||
      centerTs.riverFactor > 0.22 ||
      centerTs.slopeDelta4 > 0.36
    ) {
      return null;
    }
    if (Array.isArray(allowedTerrains) && allowedTerrains.length > 0 && !allowedTerrains.includes(centerTs.macroTerrain)) {
      return null;
    }

    let minH = centerTs.walkableY;
    let maxH = centerTs.walkableY;
    let slopeSum = centerTs.slopeDelta4;

    const ringRadii = [arenaRadius * 0.45, arenaRadius * 0.86];
    for (let rIdx = 0; rIdx < ringRadii.length; rIdx++) {
      const rr = ringRadii[rIdx];
      for (let a = 0; a < 8; a++) {
        const ang = (a * Math.PI) / 4;
        const px = cx + Math.cos(ang) * rr;
        const pz = cz + Math.sin(ang) * rr;
        if (this.isPositionBlocked(px, pz, 1.2)) return null;
        const ts = this.sampleTerrainState(px, pz);
        if (!this._isTerrestrialSampleDryAndSafe(ts) || ts.riverFactor > 0.28) return null;
        if (ts.walkableY < minH) minH = ts.walkableY;
        if (ts.walkableY > maxH) maxH = ts.walkableY;
        slopeSum += ts.slopeDelta4;
      }
    }

    const relief = maxH - minH;
    const highlandBonus = Math.min(3.5, Math.max(0, centerTs.walkableY - WATER_LEVEL_Y) * 0.28);
    const score = highlandBonus - relief * 1.45 - slopeSum * 0.55;
    return {
      x: Number(cx.toFixed(2)),
      y: Number(centerTs.walkableY.toFixed(3)),
      z: Number(cz.toFixed(2)),
      relief: Number(relief.toFixed(3)),
      naturalBiomeId: centerTs.naturalBiomeId,
      score,
    };
  }

  _resolveOpenBehemothLairSite(nominalX, nominalZ, arenaRadius, protectedZones = null, allowedTerrains = null) {
    const zones = protectedZones || this._collectProtectedSettlementAndBridgeZones();
    const clampedR = clamp(Number(arenaRadius) || 24.0, BEHEMOTH_LAIR_MIN_RADIUS_M, BEHEMOTH_LAIR_MAX_RADIUS_M);
    const GOLDEN_ANGLE = 2.399963229728653;

    let startX = nominalX;
    let startZ = nominalZ;
    if (Array.isArray(allowedTerrains) && allowedTerrains.includes('volcano') && this.macroGraph?._volcano) {
      startX = this.macroGraph._volcano.cx - (this.macroGraph._volcano.calderaRadiusM + 95);
      startZ = this.macroGraph._volcano.cz - (this.macroGraph._volcano.calderaRadiusM + 85);
    } else if (Array.isArray(allowedTerrains) && allowedTerrains.includes('snow_mountain') && this.macroGraph?._tectonics) {
      startX = 220;
      startZ = Number(this.macroGraph._tectonics.snowSpineBaseZ ?? -860) - 35;
    }

    let best = this._evaluateOpenHighlandLairCandidate(startX, startZ, clampedR, zones, allowedTerrains);
    if (best && best.relief <= 1.85) {
      return best;
    }

    for (let step = 1; step <= 260; step++) {
      const dist = 6.0 + Math.sqrt(step) * 16.5 + step * 0.85;
      const th = step * GOLDEN_ANGLE;
      const cx = startX + Math.cos(th) * dist;
      const cz = startZ + Math.sin(th) * dist;
      const cand = this._evaluateOpenHighlandLairCandidate(cx, cz, clampedR, zones, allowedTerrains);
      if (!cand) continue;
      if (!best || cand.score > best.score) {
        best = cand;
        if (cand.relief <= 1.45 && step >= 8) break;
      }
    }

    if (best) return best;

    for (let step = 1; step <= 320; step++) {
      const dist = 140.0 + ((step * 29) % 880);
      const th = step * GOLDEN_ANGLE;
      const cx = Math.cos(th) * dist;
      const cz = Math.sin(th) * dist;
      const cand = this._evaluateOpenHighlandLairCandidate(cx, cz, clampedR, zones, null);
      if (cand && (!best || cand.score > best.score)) {
        best = cand;
        if (cand.relief <= 1.65) break;
      }
    }

    if (best) return best;
    const safeFb = this._resolveSafeTerrestrialPoint(-340, 290, 2.5, { ignoreEntities: true });
    return { x: safeFb.x, y: safeFb.y, z: safeFb.z, relief: 1.2, naturalBiomeId: 'emerald_druid_grove', score: 0 };
  }

  _inferLairStyleForEntity(biomeId, spatialProfile, explicitStyle = null) {
    if (explicitStyle && BEHEMOTH_LAIR_STYLES[explicitStyle]) return explicitStyle;
    const b = String(biomeId || '');
    if (b.includes('snow') || b.includes('alpine') || b.includes('frost')) {
      return 'frost_crystal_beast_plateau';
    }
    if (b.includes('obsidian') || b.includes('fumarole') || b.includes('fossil')) {
      return 'scorched_dragon_crater';
    }
    if (b.includes('sandstone') || b.includes('basalt')) {
      return spatialProfile?.preferredLairStyle === 'scorched_dragon_crater'
        ? 'scorched_dragon_crater'
        : 'behemoth_bone_totem_ring';
    }
    if (b.includes('grove') || b.includes('marsh') || b.includes('karst') || b.includes('myconid')) {
      return 'ancient_moss_tree_sanctum';
    }
    return spatialProfile?.preferredLairStyle || 'behemoth_bone_totem_ring';
  }

  _buildBehemothLairGroup3D(lair) {
    const tplBundle = getLairStyleTemplates(lair.lairType);
    const group = new THREE.Group();
    group.name = `BehemothLairArena_${lair.id}`;
    group.userData.lairId = lair.id;
    group.userData.lairType = lair.lairType;
    group.userData.arenaRadius = lair.arenaRadius;

    const R = lair.arenaRadius;
    const count = Math.max(8, Math.round(tplBundle.style.pillarCountBase * (R / 24.0)));
    const scaleFactor = clamp(R / 24.0, 0.85, 1.38);

    const gateIndexB = Math.floor(count / 2);
    for (let i = 0; i < count; i++) {
      if (i === 0 || i === gateIndexB) continue;
      const ang = lair.orientationYaw + (i * Math.PI * 2) / count;
      const rRing = R * (i % 2 === 0 ? 0.89 : 0.93);
      const px = lair.x + Math.cos(ang) * rRing;
      const pz = lair.z + Math.sin(ang) * rRing;
      const py = this.sampleExactGroundHeight(px, pz);
      const isPrimary = i % 2 === 1;
      const prop = instantiateLairPropMesh(
        isPrimary ? `lair_monument_${i}` : `lair_cairn_${i}`,
        isPrimary ? tplBundle.primaryMonument : tplBundle.secondaryCairn,
        this.materials,
        px,
        py,
        pz,
        ang + Math.PI,
        scaleFactor * (isPrimary ? 1.0 : 0.88)
      );
      group.add(prop);
    }

    for (let m = 0; m < 4; m++) {
      const mAng = lair.orientationYaw + (m * Math.PI) / 2 + Math.PI / 4;
      const mr = R * 0.36;
      const mx = lair.x + Math.cos(mAng) * mr;
      const mz = lair.z + Math.sin(mAng) * mr;
      const my = this.sampleExactGroundHeight(mx, mz);
      const med = instantiateLairPropMesh(
        `lair_medallion_${m}`,
        tplBundle.floorMedallion,
        this.materials,
        mx,
        my,
        mz,
        mAng,
        scaleFactor * 0.95
      );
      group.add(med);
    }

    return group;
  }

  _ensureLairGroup(lair) {
    if (lair.lairGroup) return lair.lairGroup;
    const grp = this._buildBehemothLairGroup3D(lair);
    lair.lairGroup = grp;
    this.lairRootGroup.add(grp);
    return grp;
  }

  _unloadLairGroup(lair) {
    if (!lair.lairGroup) return;
    this.lairRootGroup.remove(lair.lairGroup);
    lair.lairGroup = null;
  }

  _syncGlobalBehemothLairExclusionZones() {
    const exported = this.behemothLairs.map((lair) => ({
      id: lair.id,
      tag: 'behemoth_lair_clearing',
      lairType: lair.lairType,
      nameZh: lair.nameZh,
      ownerEntityUid: lair.ownerEntityUid,
      creatureId: lair.creatureId,
      archetypeId: lair.archetypeId,
      scaleClass: lair.scaleClass,
      biomeId: lair.biomeId,
      shape: 'circle',
      x: lair.x,
      y: lair.y,
      z: lair.z,
      radius: lair.arenaRadius,
      arenaRadius: lair.arenaRadius,
      treeClearanceRadius: Number((lair.arenaRadius + 4.5).toFixed(2)),
      structureExclusionRadius: Number((lair.arenaRadius + 6.0).toFixed(2)),
      minX: Number((lair.x - lair.arenaRadius).toFixed(2)),
      maxX: Number((lair.x + lair.arenaRadius).toFixed(2)),
      minZ: Number((lair.z - lair.arenaRadius).toFixed(2)),
      maxZ: Number((lair.z + lair.arenaRadius).toFixed(2)),
    }));
    globalThis[SHARED_BEHEMOTH_LAIR_ZONES_KEY] = exported;
    return exported;
  }

  getActiveBehemothLairExclusionZones() {
    return this._syncGlobalBehemothLairExclusionZones();
  }

  _isInsideHostileBehemothLair(wx, wz, creatureId = '') {
    for (let i = 0; i < this.behemothLairs.length; i++) {
      const lair = this.behemothLairs[i];
      if (creatureId && lair.creatureId === creatureId) continue;
      const dx = wx - lair.x;
      const dz = wz - lair.z;
      const r = lair.arenaRadius * 0.94;
      if (dx * dx + dz * dz < r * r) return true;
    }
    return false;
  }

  spawnBehemothWithAdaptiveLair(config = {}) {
    const scaleClass = normalizeScaleClass(config.scaleClass || 'huge_behemoth');
    const spatial = getCreatureSpatialProfile({
      archetypeId: config.archetypeId,
      creatureId: config.creatureId,
      scaleClass,
      variantSeed: config.variantSeed || 1,
    });
    const arenaRadius = clamp(
      Number(config.arenaRadius || spatial.requiredArenaRadius || 24.0),
      BEHEMOTH_LAIR_MIN_RADIUS_M,
      BEHEMOTH_LAIR_MAX_RADIUS_M
    );
    const protectedZones = this._collectProtectedSettlementAndBridgeZones();
    const site = this._resolveOpenBehemothLairSite(
      Number(config.homeX ?? config.nominalX ?? -260),
      Number(config.homeZ ?? config.nominalZ ?? 240),
      arenaRadius,
      protectedZones
    );
    const biomeId = config.biomeId || site.naturalBiomeId || 'emerald_druid_grove';
    const lairType = this._inferLairStyleForEntity(biomeId, spatial, config.lairType);
    const styleDef = BEHEMOTH_LAIR_STYLES[lairType] || BEHEMOTH_LAIR_STYLES.behemoth_bone_totem_ring;

    const lairId = config.lairId || `behemoth_lair_${this.behemothLairs.length + 1}_${spatial.archetypeId}`;
    const lairRecord = {
      id: lairId,
      nameZh: config.titleZh || styleDef.nameZh,
      lairType,
      biomeId,
      creatureId: config.creatureId || spatial.creatureId || 'griffon_skyhunter',
      archetypeId: config.archetypeId || spatial.archetypeId,
      scaleClass,
      x: site.x,
      y: site.y,
      z: site.z,
      reliefM: site.relief,
      arenaRadius: Number(arenaRadius.toFixed(2)),
      orientationYaw: this.rng.range(0, Math.PI * 2),
      ownerEntityUid: null,
      lairGroup: null,
    };
    this.behemothLairs.push(lairRecord);
    this.behemothLairById.set(lairRecord.id, lairRecord);

    const entity = this._registerEntity({
      ...config,
      uid: config.uid || `fauna_behemoth_${this.entities.length + 1}_${lairRecord.archetypeId}`,
      creatureId: lairRecord.creatureId,
      archetypeId: lairRecord.archetypeId,
      scaleClass,
      useArchetypeRig: config.useArchetypeRig ?? Boolean(config.archetypeId),
      biomeId,
      homeX: site.x,
      homeY: site.y,
      homeZ: site.z,
      lairId: lairRecord.id,
      arenaRadius: lairRecord.arenaRadius,
      skipLairAutoCreate: true,
    });
    lairRecord.ownerEntityUid = entity.uid;
    this._syncGlobalBehemothLairExclusionZones();
    if (this.materializeAllOnBoot) {
      this._ensureLairGroup(lairRecord);
      this._ensureEntityRig(entity);
    }
    return { entity, lair: lairRecord };
  }

  /* --------------------------------------------------------------------------
   * Cohesive Herd & Flock Social Grouping Spawner + 1:1 MacroWorld Continent Ecology
   * ------------------------------------------------------------------------ */

  _spawnCohesiveSocialHerd(seqStart, herdSpec) {
    let seq = seqStart;
    const headingYaw = this.rng.range(0, Math.PI * 2);
    const sinH = Math.sin(headingYaw);
    const cosH = Math.cos(headingYaw);
    const rightX = cosH;
    const rightZ = -sinH;

    const herdRecord = {
      herdId: herdSpec.herdId,
      herdArchetype: herdSpec.herdArchetype || 'herbivore_family',
      nameZh: herdSpec.nameZh,
      primarySpeciesId: herdSpec.primarySpeciesId,
      macroTerrain: herdSpec.macroTerrain,
      hostileFactionId: herdSpec.hostileFactionId || null,
      homeX: Number(herdSpec.centerX.toFixed(2)),
      homeZ: Number(herdSpec.centerZ.toFixed(2)),
      baseHomeX: Number(herdSpec.centerX.toFixed(2)),
      baseHomeZ: Number(herdSpec.centerZ.toFixed(2)),
      drinkingAnchor: null,
      ecologyPhaseId: 'midday_meadow_graze',
      roamRadiusM: Number(herdSpec.roamRadiusM ?? 20.0),
      cruiseSpeed: Number(herdSpec.cruiseSpeed ?? 1.95),
      fleeSpeed: Number(herdSpec.fleeSpeed ?? 6.8),
      enclaveId: herdSpec.enclaveId || null,
      habitatDenId: herdSpec.habitatDenId || null,
      isAerialFlock: Boolean(herdSpec.isAerialFlock),
      isMarinePod: Boolean(herdSpec.isMarinePod),
      isSurfaceSwimmerHerd: Boolean(herdSpec.isSurfaceSwimmerHerd),
      isDefensiveCircleHerd: Boolean(herdSpec.isDefensiveCircleHerd),
      isHostilePack: Boolean(herdSpec.isHostilePack),
      herdState: herdSpec.isAerialFlock
        ? 'flock_soar'
        : herdSpec.isMarinePod
          ? 'pod_swim'
          : herdSpec.isHostilePack
            ? 'pack_patrol'
            : 'herd_graze',
      stateTimer: this.rng.range(2.2, 4.6),
      headingYaw,
      roamTargetX: herdSpec.centerX + sinH * 9.5,
      roamTargetZ: herdSpec.centerZ + cosH * 9.5,
      collectiveVx: sinH,
      collectiveVz: cosH,
      orbitTheta: this.rng.range(0, Math.PI * 2),
      alphaUid: null,
      motherUid: null,
      memberUids: [],
    };

    const createdMembers = [];
    for (let mIdx = 0; mIdx < herdSpec.members.length; mIdx++) {
      const m = herdSpec.members[mIdx];
      const along = Number(m.along ?? 0);
      const lateral = Number(m.lateral ?? 0);
      const worldX = herdSpec.centerX + sinH * along + rightX * lateral;
      const worldZ = herdSpec.centerZ + cosH * along + rightZ * lateral;

      const ent = this._registerEntity({
        uid: `fauna_${seq++}_${herdSpec.herdId}_${m.role || mIdx}`,
        creatureId: m.creatureId || herdSpec.primarySpeciesId,
        biomeId: herdSpec.biomeId || 'windmill_terraced_fields',
        expectedMacroTerrain: herdSpec.macroTerrain,
        hostileFactionId: herdSpec.hostileFactionId || null,
        homeX: worldX,
        homeZ: worldZ,
        isAerialSoarer: Boolean(herdSpec.isAerialFlock || m.isAerialSoarer),
        soarAltitudeAgl: Number(m.soarAltitudeAgl ?? herdSpec.soarAltitudeAgl ?? 5.4),
        isMarineDolphin: Boolean(herdSpec.isMarinePod || m.isMarineDolphin),
        isSurfaceSwimmer: Boolean(herdSpec.isSurfaceSwimmerHerd || m.isSurfaceSwimmer),
        enclaveId: herdSpec.enclaveId || null,
        habitatDenId: herdSpec.habitatDenId || null,
        geneticScaleOverride: m.scaleOverride,
        coatMorphIndex: m.coatMorphIndex ?? mIdx,
        variantSeed: m.seed || seq * 73 + mIdx * 19,
        herdId: herdRecord.herdId,
        herdRole: m.role || 'adult_member',
        formationSlotOffset: {
          along,
          lateral,
          altDelta: Number(m.altDelta || 0),
        },
        skipLairAutoCreate: true,
      });

      ent.yaw = headingYaw + this.rng.range(-0.18, 0.18);
      if (m.role === 'alpha_leader') {
        herdRecord.alphaUid = ent.uid;
        if (!herdRecord.isAerialFlock && !herdRecord.isMarinePod && !herdRecord.isHostilePack) {
          ent.aiState = 'graze_lookout';
          ent.animState = this._mapAiToRigAnimState('graze_lookout', ent.creatureId);
        }
      } else if (m.role === 'mother') {
        herdRecord.motherUid = ent.uid;
      }
      herdRecord.memberUids.push(ent.uid);
      createdMembers.push(ent);
    }

    if (!herdRecord.alphaUid && createdMembers[0]) {
      herdRecord.alphaUid = createdMembers[0].uid;
    }
    if (!herdRecord.motherUid) {
      const fallbackMother =
        createdMembers.find((e) => e.herdRole === 'adult_member') || createdMembers[0] || null;
      herdRecord.motherUid = fallbackMother ? fallbackMother.uid : null;
    }

    for (let i = 0; i < createdMembers.length; i++) {
      const ent = createdMembers[i];
      ent.herdLeaderUid = herdRecord.alphaUid;
      if (ent.herdRole === 'juvenile_offspring') {
        ent.motherUid = herdRecord.motherUid;
      }
    }

    this.socialHerds.push(herdRecord);
    this.socialHerdById.set(herdRecord.herdId, herdRecord);
    return seq;
  }

  _generateContinentEcology() {
    let seq = 1;

    // 0. Establish 8 Monumental Open-Highland Behemoth Lairs (18m ~ 34m Radius)
    const protectedZones = this._collectProtectedSettlementAndBridgeZones();
    for (let i = 0; i < CURATED_CONTINENT_BEHEMOTH_LAIR_SEEDS.length; i++) {
      const seedCfg = CURATED_CONTINENT_BEHEMOTH_LAIR_SEEDS[i];
      const vSeed = seq * 131 + i * 47;
      const spatial = getCreatureSpatialProfile({
        archetypeId: seedCfg.archetypeId,
        creatureId: seedCfg.creatureId,
        scaleClass: seedCfg.scaleClass,
        variantSeed: vSeed,
      });
      const arenaRadius = clamp(
        spatial.requiredArenaRadius,
        BEHEMOTH_LAIR_MIN_RADIUS_M,
        BEHEMOTH_LAIR_MAX_RADIUS_M
      );
      const site = this._resolveOpenBehemothLairSite(
        seedCfg.nominalX,
        seedCfg.nominalZ,
        arenaRadius,
        protectedZones,
        ALLOWED_TERRAINS_BY_SPECIES[seedCfg.creatureId] || null
      );
      const lairType = this._inferLairStyleForEntity(seedCfg.biomeId, spatial, seedCfg.lairType);
      const styleDef = BEHEMOTH_LAIR_STYLES[lairType];
      const lairRecord = {
        id: seedCfg.lairId,
        nameZh: seedCfg.titleZh || styleDef.nameZh,
        lairType,
        biomeId: seedCfg.biomeId,
        creatureId: seedCfg.creatureId,
        archetypeId: seedCfg.archetypeId,
        scaleClass: seedCfg.scaleClass,
        x: site.x,
        y: site.y,
        z: site.z,
        reliefM: site.relief,
        arenaRadius: Number(arenaRadius.toFixed(2)),
        orientationYaw: this.rng.range(0, Math.PI * 2),
        ownerEntityUid: null,
        lairGroup: null,
      };
      this.behemothLairs.push(lairRecord);
      this.behemothLairById.set(lairRecord.id, lairRecord);

      const bossEnt = this._registerEntity({
        uid: `fauna_${seq++}_lord_${seedCfg.creatureId}`,
        creatureId: seedCfg.creatureId,
        archetypeId: seedCfg.archetypeId,
        scaleClass: seedCfg.scaleClass,
        useArchetypeRig: seedCfg.useArchetypeRig,
        affix: seedCfg.affix,
        crownMutation: seedCfg.crownMutation,
        dorsalMutation: seedCfg.dorsalMutation,
        tailMutation: seedCfg.tailMutation,
        biomeId: seedCfg.biomeId,
        homeX: site.x,
        homeY: site.y,
        homeZ: site.z,
        lairId: lairRecord.id,
        arenaRadius: lairRecord.arenaRadius,
        skipLairAutoCreate: true,
        variantSeed: vSeed,
      });
      lairRecord.ownerEntityUid = bossEnt.uid;
    }

    // 1. Spawn Underwater 3D Fish Schools + Companion Waterfowl around Fishing Hotspots
    for (let i = 0; i < CONTINENT_FISHING_HOTSPOTS.length; i++) {
      const spot = CONTINENT_FISHING_HOTSPOTS[i];
      const deepAnchor = this._resolveDeepWaterChannelPoint(
        spot.x,
        spot.z,
        FAUNA_CAPSULE_RADII.swimming_fish_school,
        {
          minDepthM: 0.56,
          desiredRx: spot.radiusX,
          desiredRz: spot.radiusZ,
          allowCentralGorge: false,
        }
      );

      const spotRecord = {
        ...spot,
        x: Number(deepAnchor.x.toFixed(2)),
        z: Number(deepAnchor.z.toFixed(2)),
        nominalX: spot.x,
        nominalZ: spot.z,
        waterY: deepAnchor.waterY,
        schoolEntityIds: [],
      };
      this.fishingSpots.push(spotRecord);

      const schoolEnt = this._registerEntity({
        uid: `fauna_${seq++}_fish_school`,
        creatureId: 'swimming_fish_school',
        biomeId: spot.biomeId,
        homeX: deepAnchor.x,
        homeY: deepAnchor.waterY - UNDERWATER_FISH_DEPTH_M,
        homeZ: deepAnchor.z,
        waterY: deepAnchor.waterY,
        fishingSpotId: spot.id,
        figure8RadiusX: deepAnchor.safeRadiusX,
        figure8RadiusZ: deepAnchor.safeRadiusZ,
        figure8Speed: this.rng.range(0.52, 0.78),
        figure8OrbitYaw: deepAnchor.orbitYaw,
        figure8Theta: this.rng.range(0, Math.PI * 2),
        variantSeed: seq * 37,
      });
      spotRecord.schoolEntityIds.push(schoolEnt.uid);

      if (spot.hasMonarchKoi && i < 5) {
        const alongX = Math.cos(deepAnchor.orbitYaw) * 3.0;
        const alongZ = Math.sin(deepAnchor.orbitYaw) * 3.0;
        const koiEnt = this._registerEntity({
          uid: `fauna_${seq++}_monarch_koi`,
          creatureId: 'golden_koi_solo',
          biomeId: spot.biomeId,
          homeX: deepAnchor.x + alongX,
          homeY: deepAnchor.waterY - UNDERWATER_FISH_DEPTH_M,
          homeZ: deepAnchor.z + alongZ,
          waterY: deepAnchor.waterY,
          fishingSpotId: spot.id,
          figure8RadiusX: spot.radiusX * 0.72,
          figure8RadiusZ: spot.radiusZ * 0.72,
          figure8Speed: 0.44,
          figure8OrbitYaw: deepAnchor.orbitYaw,
          figure8Theta: this.rng.range(0, Math.PI * 2),
          variantSeed: seq * 53,
        });
        spotRecord.schoolEntityIds.push(koiEnt.uid);
      }

      if (i < 2) {
        const duckOffX = -Math.cos(deepAnchor.orbitYaw) * 3.4;
        const duckOffZ = -Math.sin(deepAnchor.orbitYaw) * 3.4;
        this._registerEntity({
          uid: `fauna_${seq++}_river_mallard`,
          creatureId: 'river_mallard',
          biomeId: spot.biomeId,
          homeX: deepAnchor.x + duckOffX,
          homeY: deepAnchor.waterY,
          homeZ: deepAnchor.z + duckOffZ,
          waterY: deepAnchor.waterY,
          isSurfaceSwimmer: true,
          variantSeed: seq * 29,
        });
      }
      if (i === 0) {
        const shoalAngle = this.rng.range(0, Math.PI * 2);
        const heronX = deepAnchor.x + Math.cos(shoalAngle) * (spot.radiusX + 4.2);
        const heronZ = deepAnchor.z + Math.sin(shoalAngle) * (spot.radiusZ + 4.2);
        this._registerEntity({
          uid: `fauna_${seq++}_white_heron`,
          creatureId: 'white_heron',
          biomeId: spot.biomeId,
          homeX: heronX,
          homeY: deepAnchor.waterY,
          homeZ: heronZ,
          waterY: deepAnchor.waterY,
          variantSeed: seq * 41,
        });
      }
    }

    // 2. Authentic Natural Social Herds & Flocks (Boids Alpha-Led Family & Flock Formations)
    const usedHerdCenters = [];

    // 2A. Wild Mustang Family Herd A (4 horses: 1.22x alert stallion + 2 grazing adult mares + 0.78x foal following mother)
    const mustangSiteA = this._solveCausalMacroHabitatCenter('plains', 165, 140, 9.5, {
      avoidPoints: usedHerdCenters,
      minSeparationM: 120,
    });
    usedHerdCenters.push(mustangSiteA);
    seq = this._spawnCohesiveSocialHerd(seq, {
      herdId: 'herd_mustang_dawnplain_alpha',
      herdArchetype: 'wild_mustang_family',
      nameZh: '晨曦平原野马家族群',
      primarySpeciesId: 'wild_mustang_herd',
      macroTerrain: 'plains',
      biomeId: 'windmill_terraced_fields',
      centerX: mustangSiteA.x,
      centerZ: mustangSiteA.z,
      roamRadiusM: 22.0,
      cruiseSpeed: 2.3,
      fleeSpeed: 7.6,
      members: [
        { role: 'alpha_leader', scaleOverride: 1.22, coatMorphIndex: 0, along: 0.0, lateral: 0.0, seed: 1001 },
        { role: 'mother', scaleOverride: 1.04, coatMorphIndex: 1, along: -2.9, lateral: -1.7, seed: 1002 },
        { role: 'adult_member', scaleOverride: 0.99, coatMorphIndex: 2, along: -3.4, lateral: 1.85, seed: 1003 },
        { role: 'juvenile_offspring', scaleOverride: 0.78, coatMorphIndex: 1, along: -4.1, lateral: -2.85, seed: 1004 },
      ],
    });

    // 2B. Wild Mustang Family Herd B (3 horses on distant alluvial pasture: 1.22x stallion + 1.02x mare + 0.78x foal)
    const mustangSiteB = this._solveCausalMacroHabitatCenter('plains', 320, 285, 8.5, {
      avoidPoints: usedHerdCenters,
      minSeparationM: 135,
    });
    usedHerdCenters.push(mustangSiteB);
    seq = this._spawnCohesiveSocialHerd(seq, {
      herdId: 'herd_mustang_southplain_beta',
      herdArchetype: 'wild_mustang_family',
      nameZh: '金穗原野马母子群',
      primarySpeciesId: 'wild_mustang_herd',
      macroTerrain: 'plains',
      biomeId: 'windmill_terraced_fields',
      centerX: mustangSiteB.x,
      centerZ: mustangSiteB.z,
      roamRadiusM: 20.0,
      cruiseSpeed: 2.25,
      fleeSpeed: 7.5,
      members: [
        { role: 'alpha_leader', scaleOverride: 1.22, coatMorphIndex: 2, along: 0.0, lateral: 0.0, seed: 1006 },
        { role: 'mother', scaleOverride: 1.02, coatMorphIndex: 0, along: -2.7, lateral: 1.55, seed: 1007 },
        { role: 'juvenile_offspring', scaleOverride: 0.78, coatMorphIndex: 0, along: -3.85, lateral: 2.65, seed: 1008 },
      ],
    });

    // 2C. Meadow Donkey Social Companion Group (4 donkeys: 1.18x Alpha + 2 Adults + 0.78x Foal)
    const donkeySite = this._solveCausalMacroHabitatCenter('hills', 68, 38, 8.0, {
      avoidPoints: usedHerdCenters,
      minSeparationM: 75,
    });
    usedHerdCenters.push(donkeySite);
    seq = this._spawnCohesiveSocialHerd(seq, {
      herdId: 'herd_meadow_donkey_hills',
      herdArchetype: 'meadow_donkey_band',
      nameZh: '丘陵草甸灰耳毛驴群',
      primarySpeciesId: 'meadow_donkey',
      macroTerrain: donkeySite.macroTerrain,
      biomeId: 'emerald_druid_grove',
      centerX: donkeySite.x,
      centerZ: donkeySite.z,
      roamRadiusM: 16.0,
      cruiseSpeed: 1.78,
      fleeSpeed: 5.8,
      members: [
        { role: 'alpha_leader', scaleOverride: 1.18, coatMorphIndex: 0, along: 0.0, lateral: 0.0, seed: 1011 },
        { role: 'mother', scaleOverride: 1.02, coatMorphIndex: 1, along: -2.3, lateral: -1.45, seed: 1012 },
        { role: 'adult_member', scaleOverride: 0.96, coatMorphIndex: 2, along: -2.8, lateral: 1.5, seed: 1013 },
        { role: 'juvenile_offspring', scaleOverride: 0.78, coatMorphIndex: 1, along: -3.45, lateral: -2.4, seed: 1014 },
      ],
    });

    // 2D. Plateau Woolly Yak Family Herd (4 yaks on authentic MacroWorldGraph High Plateau)
    const yakSite = this._solveCausalMacroHabitatCenter(
      'plateau',
      Number(this.macroGraph?._tectonics?.plateauCenterX ?? -720),
      Number(this.macroGraph?._tectonics?.plateauCenterZ ?? -360),
      9.5,
      { avoidPoints: usedHerdCenters, minSeparationM: 90 }
    );
    usedHerdCenters.push(yakSite);
    seq = this._spawnCohesiveSocialHerd(seq, {
      herdId: 'herd_plateau_woolly_yak_family',
      herdArchetype: 'plateau_yak_family',
      nameZh: '断层高原长毛牦牛家族群',
      primarySpeciesId: 'plateau_woolly_yak',
      macroTerrain: 'plateau',
      biomeId: 'sandstone_wind_arches',
      centerX: yakSite.x,
      centerZ: yakSite.z,
      roamRadiusM: 17.0,
      cruiseSpeed: 1.62,
      fleeSpeed: 5.3,
      members: [
        { role: 'alpha_leader', scaleOverride: 1.26, coatMorphIndex: 0, along: 0.0, lateral: 0.0, seed: 1301 },
        { role: 'mother', scaleOverride: 1.05, coatMorphIndex: 1, along: -3.1, lateral: -1.8, seed: 1302 },
        { role: 'adult_member', scaleOverride: 0.98, coatMorphIndex: 2, along: -3.5, lateral: 1.9, seed: 1303 },
        { role: 'juvenile_offspring', scaleOverride: 0.77, coatMorphIndex: 1, along: -4.3, lateral: -2.9, seed: 1304 },
      ],
    });

    // 2E. Authentic Southern Ocean Shoreline: Cohesive V-Echelon Seagull Flock + Nearshore Leaping Dolphin Pod (SEA_LEVEL_Y = 3.8m)
    const { beachSites, shallowOceanSites } = this._discoverAuthenticOceanCoastSites();
    const gullBeach = beachSites[0] || this._solveCausalMacroHabitatCenter('ocean', 120, 780, 6.0);
    seq = this._spawnCohesiveSocialHerd(seq, {
      herdId: 'flock_coastal_seagulls_bay',
      herdArchetype: 'coastal_seagull_flock',
      nameZh: '南海金沙湾编队盘旋海鸥群',
      primarySpeciesId: 'coastal_seagull',
      macroTerrain: 'ocean',
      biomeId: 'shipwreck_river_cove',
      centerX: gullBeach.x,
      centerZ: gullBeach.z,
      isAerialFlock: true,
      soarAltitudeAgl: 5.2,
      roamRadiusM: 22.0,
      cruiseSpeed: 3.2,
      members: [
        { role: 'alpha_leader', scaleOverride: 1.20, coatMorphIndex: 0, along: 0.0, lateral: 0.0, altDelta: 0.0, seed: 1201 },
        { role: 'adult_member', scaleOverride: 1.04, coatMorphIndex: 1, along: -2.1, lateral: -1.8, altDelta: 0.35, seed: 1202 },
        { role: 'adult_member', scaleOverride: 0.98, coatMorphIndex: 2, along: -2.2, lateral: 1.85, altDelta: -0.25, seed: 1203 },
        { role: 'juvenile_offspring', scaleOverride: 0.84, coatMorphIndex: 0, along: -4.1, lateral: -3.2, altDelta: 0.55, seed: 1204 },
      ],
    });

    const dolphinSea = shallowOceanSites[0] || this._resolveMarineOceanWaterPoint(80, Number(this.macroGraph?._tectonics?.southCoastBaseZ ?? 780) + 85);
    seq = this._spawnCohesiveSocialHerd(seq, {
      herdId: 'pod_offshore_leaping_dolphins',
      herdArchetype: 'offshore_dolphin_pod',
      nameZh: '南海浅湾跃波海豚群',
      primarySpeciesId: 'offshore_leaping_dolphin',
      macroTerrain: 'ocean',
      biomeId: 'shipwreck_river_cove',
      centerX: dolphinSea.x,
      centerZ: dolphinSea.z,
      isMarinePod: true,
      roamRadiusM: 14.0,
      cruiseSpeed: 2.7,
      members: [
        { role: 'alpha_leader', scaleOverride: 1.24, coatMorphIndex: 0, along: 0.0, lateral: 0.0, isMarineDolphin: true, seed: 1221 },
        { role: 'mother', scaleOverride: 1.04, coatMorphIndex: 1, along: -2.6, lateral: -1.8, isMarineDolphin: true, seed: 1222 },
        { role: 'juvenile_offspring', scaleOverride: 0.80, coatMorphIndex: 1, along: -3.8, lateral: -2.9, isMarineDolphin: true, seed: 1223 },
      ],
    });

    // 2F. Woodland Red Stag & Forest Doe Family Herd (4 cervids in Rolling Hills)
    const deerSite = this._solveCausalMacroHabitatCenter('hills', -56, 42, 8.0, {
      avoidPoints: usedHerdCenters,
      minSeparationM: 70,
    });
    usedHerdCenters.push(deerSite);
    seq = this._spawnCohesiveSocialHerd(seq, {
      herdId: 'herd_woodland_red_stag_family',
      herdArchetype: 'cervid_family',
      nameZh: '橡林叉角赤鹿母子群',
      primarySpeciesId: 'red_stag',
      macroTerrain: 'hills',
      biomeId: 'emerald_druid_grove',
      centerX: deerSite.x,
      centerZ: deerSite.z,
      roamRadiusM: 17.0,
      cruiseSpeed: 1.85,
      fleeSpeed: 7.2,
      members: [
        { creatureId: 'red_stag', role: 'alpha_leader', scaleOverride: 1.24, coatMorphIndex: 0, along: 0.0, lateral: 0.0, seed: 1101 },
        { creatureId: 'forest_doe', role: 'mother', scaleOverride: 1.00, coatMorphIndex: 0, along: -2.5, lateral: -1.5, seed: 1111 },
        { creatureId: 'forest_doe', role: 'adult_member', scaleOverride: 0.95, coatMorphIndex: 1, along: -2.9, lateral: 1.6, seed: 1112 },
        { creatureId: 'forest_doe', role: 'juvenile_offspring', scaleOverride: 0.78, coatMorphIndex: 0, along: -3.6, lateral: -2.4, seed: 1113 },
      ],
    });

    // 2G. Pasture Wool Sheep & Shepherd Collie Flock (4 animals in Alluvial Plains)
    const sheepSite = this._solveCausalMacroHabitatCenter('plains', 188, 172, 7.5, {
      avoidPoints: usedHerdCenters,
      minSeparationM: 75,
    });
    usedHerdCenters.push(sheepSite);
    seq = this._spawnCohesiveSocialHerd(seq, {
      herdId: 'herd_pasture_sheep_and_collie',
      herdArchetype: 'pasture_sheep_flock',
      nameZh: '晴野绵羊与巡牧犬群',
      primarySpeciesId: 'pasture_wool_sheep',
      macroTerrain: 'plains',
      biomeId: 'windmill_terraced_fields',
      centerX: sheepSite.x,
      centerZ: sheepSite.z,
      roamRadiusM: 14.0,
      cruiseSpeed: 1.55,
      fleeSpeed: 5.5,
      members: [
        { creatureId: 'pasture_wool_sheep', role: 'alpha_leader', scaleOverride: 1.16, coatMorphIndex: 0, along: 0.0, lateral: 0.0, seed: 1021 },
        { creatureId: 'pasture_wool_sheep', role: 'mother', scaleOverride: 1.00, coatMorphIndex: 1, along: -1.9, lateral: -1.3, seed: 1022 },
        { creatureId: 'pasture_wool_sheep', role: 'juvenile_offspring', scaleOverride: 0.78, coatMorphIndex: 0, along: -2.8, lateral: -2.1, seed: 1023 },
        { creatureId: 'shepherd_collie_dog', role: 'adult_member', scaleOverride: 1.05, coatMorphIndex: 0, along: -3.2, lateral: 2.1, seed: 1031 },
      ],
    });

    // 2H. Crimson-Fang Warg Patrol Pack (3 wargs led by 1.24x Alpha in Redfang Orc Hostile Domain)
    const wargSite = this._solveCausalMacroHabitatCenter('high_mountain', -980, 220, 8.0, {
      requiredFactionId: 'crimson_fang_goblin_territory',
      maxSlope: 0.55,
    });
    seq = this._spawnCohesiveSocialHerd(seq, {
      herdId: 'pack_crimson_fang_warg_patrol',
      herdArchetype: 'crimson_warg_patrol_pack',
      nameZh: '赤牙座狼骑兵巡逻群',
      primarySpeciesId: 'goblin_warg_raider',
      macroTerrain: wargSite.macroTerrain,
      hostileFactionId: 'crimson_fang_goblin_territory',
      biomeId: 'sandstone_wind_arches',
      centerX: wargSite.x,
      centerZ: wargSite.z,
      isHostilePack: true,
      roamRadiusM: 18.0,
      cruiseSpeed: 2.35,
      members: [
        { role: 'alpha_leader', scaleOverride: 1.24, coatMorphIndex: 0, along: 0.0, lateral: 0.0, seed: 2101 },
        { role: 'adult_member', scaleOverride: 1.02, coatMorphIndex: 1, along: -2.6, lateral: -1.75, seed: 2102 },
        { role: 'adult_member', scaleOverride: 0.96, coatMorphIndex: 2, along: -2.7, lateral: 1.75, seed: 2103 },
      ],
    });

    // 2I. Frostbone Winter Wolf Pack (3 winter wolves in Frostbone Snow Domain)
    const wolfSite = this._solveCausalMacroHabitatCenter('snow_mountain', -640, -920, 8.0, {
      requiredFactionId: 'frostbone_troll_glacier_territory',
      maxSlope: 0.55,
    });
    seq = this._spawnCohesiveSocialHerd(seq, {
      herdId: 'pack_frostbone_winter_wolves',
      herdArchetype: 'frost_wolf_pack',
      nameZh: '霜骸极寒冬狼狩猎群',
      primarySpeciesId: 'frost_winter_wolf',
      macroTerrain: 'snow_mountain',
      hostileFactionId: 'frostbone_troll_glacier_territory',
      biomeId: 'alpine_snow_ridge',
      centerX: wolfSite.x,
      centerZ: wolfSite.z,
      isHostilePack: true,
      roamRadiusM: 18.0,
      cruiseSpeed: 2.45,
      members: [
        { role: 'alpha_leader', scaleOverride: 1.26, coatMorphIndex: 0, along: 0.0, lateral: 0.0, seed: 2411 },
        { role: 'adult_member', scaleOverride: 1.02, coatMorphIndex: 1, along: -2.4, lateral: -1.6, seed: 2412 },
        { role: 'juvenile_offspring', scaleOverride: 0.81, coatMorphIndex: 2, along: -3.2, lateral: 1.5, seed: 2413 },
      ],
    });

    // 2J. Glacial Mammoth Mother & Calf Pair (Snow Mountain)
    const mammothSite = this._solveCausalMacroHabitatCenter(
      'snow_mountain',
      210,
      Number(this.macroGraph?._tectonics?.snowSpineBaseZ ?? -860) - 40,
      8.0,
      { maxSlope: 0.48 }
    );
    seq = this._spawnCohesiveSocialHerd(seq, {
      herdId: 'herd_glacial_mammoth_mother_calf',
      herdArchetype: 'mammoth_family',
      nameZh: '霜脊猛犸母子群',
      primarySpeciesId: 'glacial_mammoth_calf',
      macroTerrain: 'snow_mountain',
      biomeId: 'alpine_snow_ridge',
      centerX: mammothSite.x,
      centerZ: mammothSite.z,
      roamRadiusM: 14.0,
      cruiseSpeed: 1.45,
      fleeSpeed: 4.8,
      members: [
        { role: 'mother', scaleOverride: 1.24, coatMorphIndex: 0, along: 0.0, lateral: 0.0, seed: 1511 },
        { role: 'juvenile_offspring', scaleOverride: 0.78, coatMorphIndex: 1, along: -2.4, lateral: -1.5, seed: 1512 },
      ],
    });

    // 3. Spawn Causal Regional & Hostile Ecosystem Specialists Aligned 1:1 with MacroWorldGraph
    const beachCrabA = beachSites[0] || gullBeach;
    const beachCrabB = beachSites[1] || beachCrabA;
    const volcSlopeA = this._solveCausalMacroHabitatCenter('volcano', 860, -720, 5.5, { maxSlope: 0.55 });
    const volcSlopeB = this._solveCausalMacroHabitatCenter('volcano', 1080, -840, 5.5, {
      avoidPoints: [volcSlopeA],
      minSeparationM: 60,
      maxSlope: 0.55,
    });
    const highMtnSite = this._solveCausalMacroHabitatCenter('high_mountain', -780, 140, 6.0, { maxSlope: 0.72 });
    const lakeShoreSite = this._solveCausalMacroHabitatCenter('lake', -96, 282, 5.0, { maxSlope: 0.42 });
    const undeadSite = this._solveCausalMacroHabitatCenter('plains', -160, 470, 6.0, {
      requiredFactionId: 'undead_scourge_barrow_territory',
      maxSlope: 0.48,
    });
    const cultSite = this._solveCausalMacroHabitatCenter('volcano', 895, -590, 6.0, {
      requiredFactionId: 'cinder_crown_cult_territory',
      maxSlope: 0.58,
    });

    const regionalSpecialists = [
      { creatureId: 'beach_sand_crab', macroTerrain: 'ocean', biomeId: 'shipwreck_river_cove', x: beachCrabA.x + 4.5, z: beachCrabA.z + 2.0, seed: 1211, scaleOverride: 1.22, allowCoastalBeachSand: true },
      { creatureId: 'beach_sand_crab', macroTerrain: 'ocean', biomeId: 'shipwreck_river_cove', x: beachCrabB.x - 4.0, z: beachCrabB.z + 1.5, seed: 1212, scaleOverride: 0.81, allowCoastalBeachSand: true },

      { creatureId: 'wild_boar', macroTerrain: 'hills', biomeId: 'emerald_druid_grove', x: 52, z: 44, seed: 1121, scaleOverride: 1.20 },
      { creatureId: 'red_fox', macroTerrain: 'hills', biomeId: 'emerald_druid_grove', x: 46, z: -38, seed: 1131, scaleOverride: 1.15 },
      { creatureId: 'red_fox', macroTerrain: 'hills', biomeId: 'emerald_druid_grove', x: -64, z: 26, seed: 1132, scaleOverride: 0.83 },
      { creatureId: 'woodland_pheasant', macroTerrain: 'hills', biomeId: 'windmill_terraced_fields', x: 60, z: 18, seed: 1141 },
      { creatureId: 'emerald_slime', macroTerrain: 'hills', biomeId: 'emerald_druid_grove', x: -60, z: 18, seed: 1151 },
      { creatureId: 'metal_king_slime', macroTerrain: 'hills', biomeId: 'myconid_sinkhole', x: -296, z: -48, seed: 1811 },

      { creatureId: 'highland_hunting_falcon', macroTerrain: 'plateau', biomeId: 'sandstone_wind_arches', x: yakSite.x + 18, z: yakSite.z - 14, seed: 1311, isAerialSoarer: true, soarAltitudeAgl: 5.4, scaleOverride: 1.18 },
      { creatureId: 'highland_hunting_falcon', macroTerrain: 'high_mountain', biomeId: 'basalt_hex_cliffs', x: highMtnSite.x - 14, z: highMtnSite.z + 12, seed: 1312, isAerialSoarer: true, soarAltitudeAgl: 4.8, scaleOverride: 0.85 },
      { creatureId: 'wild_cliff_griffon', macroTerrain: 'high_mountain', biomeId: 'basalt_hex_cliffs', x: highMtnSite.x, z: highMtnSite.z, seed: 1401, isAerialSoarer: true, soarAltitudeAgl: 6.4, scaleOverride: 1.26 },
      { creatureId: 'highland_ibex', macroTerrain: 'high_mountain', biomeId: 'basalt_hex_cliffs', x: highMtnSite.x + 10, z: highMtnSite.z - 8, seed: 1411, forceCliffOverlook: true, scaleOverride: 1.25 },
      { creatureId: 'highland_ibex', macroTerrain: 'high_mountain', biomeId: 'basalt_hex_cliffs', x: highMtnSite.x - 9, z: highMtnSite.z + 9, seed: 1412, forceCliffOverlook: true, scaleOverride: 0.82 },

      { creatureId: 'wild_cliff_griffon', macroTerrain: 'snow_mountain', biomeId: 'alpine_snow_ridge', x: mammothSite.x + 22, z: mammothSite.z - 16, seed: 1501, isAerialSoarer: true, soarAltitudeAgl: 6.8, scaleOverride: 1.08 },
      { creatureId: 'snow_hare', macroTerrain: 'snow_mountain', biomeId: 'alpine_snow_ridge', x: mammothSite.x - 14, z: mammothSite.z + 10, seed: 1521, scaleOverride: 1.16 },
      { creatureId: 'snow_hare', macroTerrain: 'snow_mountain', biomeId: 'alpine_snow_ridge', x: mammothSite.x - 11, z: mammothSite.z + 12, seed: 1522, scaleOverride: 0.78 },
      { creatureId: 'sapphire_frost_slime', macroTerrain: 'snow_mountain', biomeId: 'alpine_snow_ridge', x: wolfSite.x + 20, z: wolfSite.z + 16, seed: 1531 },
      { creatureId: 'ice_troll', macroTerrain: 'snow_mountain', hostileFactionId: 'frostbone_troll_glacier_territory', biomeId: 'alpine_snow_ridge', x: wolfSite.x - 18, z: wolfSite.z + 14, seed: 2401, scaleOverride: 1.22, skipLairAutoCreate: true },

      { creatureId: 'magma_salamander', macroTerrain: 'volcano', biomeId: 'obsidian_fumarole_rift', x: volcSlopeA.x, z: volcSlopeA.z, seed: 1601, scaleOverride: 1.26 },
      { creatureId: 'magma_salamander', macroTerrain: 'volcano', biomeId: 'obsidian_fumarole_rift', x: volcSlopeB.x, z: volcSlopeB.z, seed: 1602, scaleOverride: 0.84 },
      { creatureId: 'obsidian_lava_scorpion', macroTerrain: 'volcano', biomeId: 'obsidian_fumarole_rift', x: volcSlopeA.x + 9, z: volcSlopeA.z - 7, seed: 1611, scaleOverride: 1.28 },
      { creatureId: 'cinderwing_fire_crow', macroTerrain: 'volcano', biomeId: 'obsidian_fumarole_rift', x: volcSlopeA.x - 6, z: volcSlopeA.z + 6, seed: 1621, isAerialSoarer: true, soarAltitudeAgl: 5.2, scaleOverride: 1.18 },
      { creatureId: 'ruby_flame_slime', macroTerrain: 'volcano', biomeId: 'obsidian_fumarole_rift', x: volcSlopeB.x - 8, z: volcSlopeB.z + 6, seed: 1631 },
      { creatureId: 'abyssal_hellhound', macroTerrain: 'volcano', hostileFactionId: 'cinder_crown_cult_territory', biomeId: 'obsidian_fumarole_rift', x: cultSite.x, z: cultSite.z, seed: 2301, scaleOverride: 1.26 },

      { creatureId: 'marsh_giant_crocodile', macroTerrain: 'lake', biomeId: 'willow_reed_marsh', x: lakeShoreSite.x, z: lakeShoreSite.z, seed: 1701, scaleOverride: 1.28 },
      { creatureId: 'venom_mist_lizard', macroTerrain: 'lake', biomeId: 'willow_reed_marsh', x: lakeShoreSite.x + 12, z: lakeShoreSite.z - 9, seed: 1711, scaleOverride: 1.19 },
      { creatureId: 'mossback_tortoise', macroTerrain: 'lake', biomeId: 'willow_reed_marsh', x: lakeShoreSite.x - 14, z: lakeShoreSite.z + 11, seed: 1721 },
      { creatureId: 'giant_river_crab', macroTerrain: 'river', biomeId: 'river_gorge', x: -8, z: 44, seed: 1801, scaleOverride: 1.18 },
      { creatureId: 'skeletal_dreadsteed', macroTerrain: 'plains', hostileFactionId: 'undead_scourge_barrow_territory', biomeId: 'willow_reed_marsh', x: undeadSite.x, z: undeadSite.z, seed: 2201, scaleOverride: 1.24 },
      { creatureId: 'carrion_plague_hound', macroTerrain: 'plains', hostileFactionId: 'undead_scourge_barrow_territory', biomeId: 'willow_reed_marsh', x: undeadSite.x + 6, z: undeadSite.z - 5, seed: 2211, scaleOverride: 1.16 },
      { creatureId: 'giant_phase_spider', macroTerrain: 'hills', hostileFactionId: 'mire_shadow_blight_territory', biomeId: 'myconid_sinkhole', x: -312, z: -56, seed: 2501, scaleOverride: 1.16, skipLairAutoCreate: true },
      { creatureId: 'treasure_mimic', macroTerrain: 'hills', hostileFactionId: 'mire_shadow_blight_territory', biomeId: 'myconid_sinkhole', x: -116, z: 314, seed: 2511 },
    ];

    const speciesMorphCounter = Object.create(null);
    for (let i = 0; i < regionalSpecialists.length; i++) {
      const c = regionalSpecialists[i];
      const morphTurn = speciesMorphCounter[c.creatureId] || 0;
      speciesMorphCounter[c.creatureId] = morphTurn + 1;
      this._registerEntity({
        uid: `fauna_${seq++}_${c.creatureId}`,
        creatureId: c.creatureId,
        biomeId: c.biomeId,
        expectedMacroTerrain: c.macroTerrain,
        hostileFactionId: c.hostileFactionId || null,
        homeX: c.x,
        homeZ: c.z,
        isAerialSoarer: Boolean(c.isAerialSoarer),
        soarAltitudeAgl: Number(c.soarAltitudeAgl || 0),
        forceCliffOverlook: Boolean(c.forceCliffOverlook),
        allowCoastalBeachSand: Boolean(c.allowCoastalBeachSand),
        geneticScaleOverride: c.scaleOverride,
        coatMorphIndex: morphTurn,
        skipLairAutoCreate: Boolean(c.skipLairAutoCreate),
        variantSeed: c.seed || seq * 61,
      });
    }

    // 4. Spawn Road-Bound Peddler Pack-Donkeys & Relay Horses Aligned 1:1 to `queryRoadAt` (`wagon_road` & `country_lane`)
    seq = this._spawnRoadsideWorkingBeasts(seq);

    // 5. Causal Habitat-Tethered Spawning: 6 Neutral Faction Enclaves & 9 All-Terrain Wildlife Habitat Dens
    seq = this._spawnTetheredNeutralEnclaveAndHabitatFauna(seq);

    // 6. V18 18 Isekai & Delicious-in-Dungeon Ecosystems + 15 Dungeon-Threshold Guardians (102/102 Total Species!)
    seq = this._spawnV18IsekaiAndFullCatalogEcology(seq);
  }

  _spawnV18IsekaiAndFullCatalogEcology(startSeq = 1) {
    let seq = startSeq;

    // 6A. Plains Meadows & Homestead Outskirts (strictly outside homestead AABB exclusions!):
    //     Bonded hopping pairs of Horned Almiraj Rabbits + Creek-Purifying Azure Gelatinous Mana Slimes!
    const sunbendOutskirtSite = this._resolveSafeTerrestrialPoint(-42.0, 29.0, 0.85, {
      allowedTerrains: ['plains', 'hills'],
      ignoreEntities: true,
      maxSlope: 0.42,
    });
    seq = this._spawnCohesiveSocialHerd(seq, {
      herdId: 'herd_sunbend_almiraj_pair',
      herdArchetype: 'almiraj_bonded_pair',
      nameZh: '向阳农庄外围一角兔伴侣对',
      primarySpeciesId: 'horned_almiraj_rabbit',
      macroTerrain: sunbendOutskirtSite.macroTerrain || 'plains',
      biomeId: 'windmill_terraced_fields',
      centerX: sunbendOutskirtSite.x,
      centerZ: sunbendOutskirtSite.z,
      roamRadiusM: 10.5,
      cruiseSpeed: 1.95,
      fleeSpeed: 6.9,
      members: [
        { role: 'alpha_leader', scaleOverride: 1.08, coatMorphIndex: 0, along: 0.0, lateral: 0.0, seed: 6101 },
        { role: 'adult_member', scaleOverride: 0.92, coatMorphIndex: 2, along: -1.35, lateral: 1.05, seed: 6102 },
      ],
    });

    const goldensheafOutskirtSite = this._solveCausalMacroHabitatCenter('plains', 132.0, 168.0, 6.0, {
      maxSlope: 0.40,
    });
    seq = this._spawnCohesiveSocialHerd(seq, {
      herdId: 'herd_goldensheaf_almiraj_pair',
      herdArchetype: 'almiraj_bonded_pair',
      nameZh: '金穗麦原一角兔蹦跳伴侣对',
      primarySpeciesId: 'horned_almiraj_rabbit',
      macroTerrain: 'plains',
      biomeId: 'windmill_terraced_fields',
      centerX: goldensheafOutskirtSite.x,
      centerZ: goldensheafOutskirtSite.z,
      roamRadiusM: 11.5,
      cruiseSpeed: 2.0,
      fleeSpeed: 7.0,
      members: [
        { role: 'alpha_leader', scaleOverride: 1.14, coatMorphIndex: 1, along: 0.0, lateral: 0.0, seed: 6103 },
        { role: 'juvenile_offspring', scaleOverride: 0.84, coatMorphIndex: 0, along: -1.25, lateral: -0.95, seed: 6104 },
      ],
    });

    // Gentle Azure Purewater Gelatinous Mana Slimes purifying creek & farmstead irrigation channels
    const slimeCreekA = this._resolveSafeTerrestrialPoint(-39.5, 36.5, 0.65, {
      creatureId: 'gelatinous_mana_slime',
      ignoreEntities: true,
      maxSlope: 0.44,
    });
    const slimeCreekB = this._resolveSafeTerrestrialPoint(128.0, 206.0, 0.65, {
      creatureId: 'gelatinous_mana_slime',
      ignoreEntities: true,
      maxSlope: 0.44,
    });
    this._registerEntity({
      uid: `fauna_${seq++}_aqueduct_azure_mana_slime`,
      creatureId: 'gelatinous_mana_slime',
      biomeId: 'windmill_terraced_fields',
      expectedMacroTerrain: slimeCreekA.macroTerrain,
      homeX: slimeCreekA.x,
      homeZ: slimeCreekA.z,
      coatMorphIndex: 0,
      geneticScaleOverride: 1.04,
      variantSeed: 6111,
    });
    this._registerEntity({
      uid: `fauna_${seq++}_meadow_herb_mana_slime`,
      creatureId: 'gelatinous_mana_slime',
      biomeId: 'windmill_terraced_fields',
      expectedMacroTerrain: slimeCreekB.macroTerrain,
      homeX: slimeCreekB.x,
      homeZ: slimeCreekB.z,
      coatMorphIndex: 1,
      geneticScaleOverride: 0.94,
      variantSeed: 6112,
    });

    // 6B. Emerald Druid Grove, Dungeon Surface Entrances & Shady Woodlands:
    //     Single-file Walking Shriek Mushroom family queue + Half-buried Screaming Mandrake colony +
    //     Glowing Blossom Dryads + Barometz Plant-Lamb pods!
    const groveShadeSite = this._solveCausalMacroHabitatCenter('hills', -76.0, 54.0, 7.5, { maxSlope: 0.44 });
    seq = this._spawnCohesiveSocialHerd(seq, {
      herdId: 'queue_emerald_walking_mushroom_family',
      herdArchetype: 'walking_mushroom_family_queue',
      nameZh: '翠环林荫阔伞走路菇排队家族',
      primarySpeciesId: 'walking_shriek_mushroom',
      macroTerrain: groveShadeSite.macroTerrain || 'hills',
      biomeId: 'emerald_druid_grove',
      centerX: groveShadeSite.x,
      centerZ: groveShadeSite.z,
      roamRadiusM: 12.0,
      cruiseSpeed: 1.28,
      fleeSpeed: 3.9,
      members: [
        { role: 'alpha_leader', scaleOverride: 1.22, coatMorphIndex: 0, along: 0.0, lateral: 0.0, seed: 6201 },
        { role: 'mother', scaleOverride: 1.06, coatMorphIndex: 2, along: -1.45, lateral: 0.12, seed: 6202 },
        { role: 'adult_member', scaleOverride: 0.94, coatMorphIndex: 1, along: -2.85, lateral: -0.10, seed: 6203 },
        { role: 'juvenile_offspring', scaleOverride: 0.82, coatMorphIndex: 0, along: -4.05, lateral: 0.06, seed: 6204 },
      ],
    });

    const mandrakeCoords = [
      { x: groveShadeSite.x + 8.5, z: groveShadeSite.z - 5.5, morph: 0, scale: 1.05, seed: 6211 },
      { x: groveShadeSite.x + 10.4, z: groveShadeSite.z - 4.2, morph: 1, scale: 1.18, seed: 6212 },
      { x: -102.0, z: 218.0, morph: 2, scale: 0.92, seed: 6213 },
    ];
    for (let i = 0; i < mandrakeCoords.length; i++) {
      const mc = mandrakeCoords[i];
      const mEnt = this._registerEntity({
        uid: `fauna_${seq++}_buried_screaming_mandrake`,
        creatureId: 'screaming_mandrake',
        biomeId: 'emerald_druid_grove',
        expectedMacroTerrain: 'hills',
        homeX: mc.x,
        homeZ: mc.z,
        coatMorphIndex: mc.morph,
        geneticScaleOverride: mc.scale,
        variantSeed: mc.seed,
      });
      mEnt.isMandrakeUprooted = false;
      mEnt.aiState = 'mandrake_buried_crown';
      mEnt.animState = 'idle';
    }

    const groveFloraSpecs = [
      { creatureId: 'dryad_blossom_spirit', x: 196.0, z: 42.0, morph: 0, scale: 1.14, seed: 6221 },
      { creatureId: 'dryad_blossom_spirit', x: -94.0, z: 78.0, morph: 1, scale: 0.98, seed: 6222 },
      { creatureId: 'barometz_plant_lamb', x: 188.0, z: 48.0, morph: 0, scale: 1.12, seed: 6231 },
      { creatureId: 'barometz_plant_lamb', x: -88.0, z: 84.0, morph: 1, scale: 0.96, seed: 6232 },
    ];
    for (const gf of groveFloraSpecs) {
      this._registerEntity({
        uid: `fauna_${seq++}_${gf.creatureId}`,
        creatureId: gf.creatureId,
        biomeId: 'emerald_druid_grove',
        expectedMacroTerrain: 'hills',
        homeX: gf.x,
        homeZ: gf.z,
        coatMorphIndex: gf.morph,
        geneticScaleOverride: gf.scale,
        variantSeed: gf.seed,
      });
    }

    // 6C. River & Lakeshore Shallow Shoals (strictly dry bank / <=0.20m shallow shoal, 0 drowning!):
    //     Kelpie Water Steeds patrolling riverbend shoals & mirror-lake reedbanks!
    const riverSpot0 = this.fishingSpots[0] || { x: 2.5, z: 41.0 };
    const lakeSpot0 = this.fishingSpots[3] || { x: -146.0, z: 136.0 };
    const kelpieBankA = this._resolveSafeShorelineDrinkingPoint(riverSpot0.x + 8.0, riverSpot0.z + 7.5, {
      creatureId: 'kelpie_water_steed',
      radius: FAUNA_CAPSULE_RADII.kelpie_water_steed,
      allowCentralGorge: false,
    });
    const kelpieBankB = this._resolveSafeShorelineDrinkingPoint(lakeSpot0.x + 9.0, lakeSpot0.z - 8.0, {
      creatureId: 'kelpie_water_steed',
      radius: FAUNA_CAPSULE_RADII.kelpie_water_steed,
      allowCentralGorge: false,
    });
    this._registerEntity({
      uid: `fauna_${seq++}_river_shoal_kelpie`,
      creatureId: 'kelpie_water_steed',
      biomeId: 'karst_cascade_pillars',
      expectedMacroTerrain: 'river',
      homeX: kelpieBankA.x,
      homeZ: kelpieBankA.z,
      coatMorphIndex: 0,
      geneticScaleOverride: 1.16,
      variantSeed: 6301,
    });
    this._registerEntity({
      uid: `fauna_${seq++}_lakeshore_shoal_kelpie`,
      creatureId: 'kelpie_water_steed',
      biomeId: 'willow_reed_marsh',
      expectedMacroTerrain: 'lake',
      homeX: kelpieBankB.x,
      homeZ: kelpieBankB.z,
      coatMorphIndex: 1,
      geneticScaleOverride: 1.04,
      variantSeed: 6302,
    });

    // 6D. Crag Canyons, Wasteland Ruins & Dungeon Surface Thresholds:
    //     Harpy Cliff Songstresses, Petrifying Basilisk Cockatrices, Hermit-Crab Chest Mimics,
    //     Giant Dungeon Scorpions, Cleaner Beetles, Colonial Living Armors, Orc Foragers, Kobold Trapwrights,
    //     and Abyssal Crimson Labyrinth Red Dragon!
    const cragCliffSite = this._solveCausalMacroHabitatCenter('high_mountain', 284.0, -58.0, 6.5, { maxSlope: 0.68 });
    const ruinArchSite = this._solveCausalMacroHabitatCenter('plateau', 112.0, -148.0, 6.5, { maxSlope: 0.48 });
    const calderaDragonSite = this._solveCausalMacroHabitatCenter('volcano', 835.0, -685.0, 8.0, { maxSlope: 0.48 });

    const cragAndDungeonSpecs = [
      { creatureId: 'harpy_cliff_songstress', macroTerrain: 'high_mountain', biomeId: 'basalt_hex_cliffs', x: cragCliffSite.x, z: cragCliffSite.z, isAerialSoarer: true, soarAltitudeAgl: 5.8, morph: 0, scale: 1.15, seed: 6401 },
      { creatureId: 'harpy_cliff_songstress', macroTerrain: 'plateau', biomeId: 'sandstone_wind_arches', x: ruinArchSite.x + 12.0, z: ruinArchSite.z - 9.0, isAerialSoarer: true, soarAltitudeAgl: 5.2, morph: 1, scale: 0.98, seed: 6402 },
      { creatureId: 'basilisk_cockatrice', macroTerrain: 'high_mountain', biomeId: 'basalt_hex_cliffs', x: cragCliffSite.x + 8.5, z: cragCliffSite.z + 6.0, morph: 0, scale: 1.18, seed: 6411 },
      { creatureId: 'basilisk_cockatrice', macroTerrain: 'plateau', biomeId: 'sandstone_wind_arches', x: ruinArchSite.x - 9.5, z: ruinArchSite.z + 7.5, morph: 2, scale: 1.02, seed: 6412 },
      { creatureId: 'treasure_chest_mimic', macroTerrain: 'plateau', biomeId: 'sandstone_wind_arches', x: 108.0, z: -132.0, morph: 0, scale: 1.10, seed: 6421 },
      { creatureId: 'treasure_chest_mimic', macroTerrain: 'hills', biomeId: 'myconid_sinkhole', x: -132.0, z: -236.0, morph: 1, scale: 1.02, seed: 6422 },
      { creatureId: 'giant_dungeon_scorpion', macroTerrain: 'plateau', biomeId: 'sandstone_wind_arches', x: ruinArchSite.x + 6.5, z: ruinArchSite.z + 8.0, morph: 0, scale: 1.20, seed: 6431 },
      { creatureId: 'giant_dungeon_scorpion', macroTerrain: 'volcano', biomeId: 'obsidian_fumarole_rift', x: calderaDragonSite.x - 16.0, z: calderaDragonSite.z + 12.0, morph: 1, scale: 1.06, seed: 6432 },
      { creatureId: 'dungeon_cleaner_beetle', macroTerrain: 'hills', biomeId: 'myconid_sinkhole', x: 104.0, z: -124.0, morph: 0, scale: 1.06, seed: 6441 },
      { creatureId: 'dungeon_cleaner_beetle', macroTerrain: 'high_mountain', biomeId: 'basalt_hex_cliffs', x: -136.0, z: -228.0, morph: 1, scale: 0.94, seed: 6442 },
      { creatureId: 'colonial_living_armor', macroTerrain: 'hills', biomeId: 'basalt_hex_cliffs', x: 64.0, z: -176.0, morph: 0, scale: 1.14, seed: 6451 },
      { creatureId: 'colonial_living_armor', macroTerrain: 'high_mountain', biomeId: 'basalt_hex_cliffs', x: -140.0, z: -222.0, morph: 1, scale: 1.04, seed: 6452 },
      { creatureId: 'dungeon_orc_forager', macroTerrain: 'hills', biomeId: 'emerald_druid_grove', x: 106.0, z: -106.0, morph: 0, scale: 1.16, seed: 6461 },
      { creatureId: 'kobold_trapwright', macroTerrain: 'hills', biomeId: 'myconid_sinkhole', x: -144.0, z: -218.0, morph: 0, scale: 1.08, seed: 6471 },
      { creatureId: 'crimson_labyrinth_red_dragon', macroTerrain: 'volcano', biomeId: 'obsidian_fumarole_rift', x: calderaDragonSite.x, z: calderaDragonSite.z, morph: 0, scale: 1.24, seed: 6481, skipLairAutoCreate: true },
    ];
    for (const sp of cragAndDungeonSpecs) {
      this._registerEntity({
        uid: `fauna_${seq++}_${sp.creatureId}`,
        creatureId: sp.creatureId,
        biomeId: sp.biomeId,
        expectedMacroTerrain: sp.macroTerrain,
        homeX: sp.x,
        homeZ: sp.z,
        isAerialSoarer: Boolean(sp.isAerialSoarer),
        soarAltitudeAgl: Number(sp.soarAltitudeAgl || 0),
        coatMorphIndex: sp.morph,
        geneticScaleOverride: sp.scale,
        skipLairAutoCreate: Boolean(sp.skipLairAutoCreate),
        variantSeed: sp.seed,
      });
    }

    // 6E. Midnight / Mana-Aurora / Demon-Eclipse Special Weather Elite Anomalies:
    //     Demon Army 7th General Dullahan Vanguard Knights & Forbidden Appraisal Grimoire Beholders!
    const barrowBattlefieldA = this._resolveSafeTerrestrialPoint(62.0, -234.0, 0.85, {
      creatureId: 'demon_general_dullahan',
      ignoreEntities: true,
      maxSlope: 0.46,
    });
    const riftBattlefieldB = this._resolveSafeTerrestrialPoint(-52.0, -282.0, 0.85, {
      creatureId: 'demon_general_dullahan',
      ignoreEntities: true,
      maxSlope: 0.48,
    });
    const arcaneRuinA = this._resolveSafeTerrestrialPoint(226.0, -178.0, 0.72, {
      creatureId: 'appraisal_grimoire_beholder',
      ignoreEntities: true,
      maxSlope: 0.48,
    });
    const sunkenRuinB = this._resolveSafeTerrestrialPoint(-178.0, 158.0, 0.72, {
      creatureId: 'appraisal_grimoire_beholder',
      ignoreEntities: true,
      maxSlope: 0.46,
    });

    const eclipseElites = [
      { creatureId: 'demon_general_dullahan', biomeId: 'dragon_fossil_wastes', x: barrowBattlefieldA.x, z: barrowBattlefieldA.z, morph: 0, scale: 1.22, seed: 6501, skipLairAutoCreate: true },
      { creatureId: 'demon_general_dullahan', biomeId: 'obsidian_fumarole_rift', x: riftBattlefieldB.x, z: riftBattlefieldB.z, morph: 1, scale: 1.14, seed: 6502, skipLairAutoCreate: true },
      { creatureId: 'appraisal_grimoire_beholder', biomeId: 'dragon_fossil_wastes', x: arcaneRuinA.x, z: arcaneRuinA.z, morph: 0, scale: 1.16, seed: 6511 },
      { creatureId: 'appraisal_grimoire_beholder', biomeId: 'willow_reed_marsh', x: sunkenRuinB.x, z: sunkenRuinB.z, morph: 1, scale: 1.04, seed: 6512 },
    ];
    for (const el of eclipseElites) {
      const eEnt = this._registerEntity({
        uid: `fauna_${seq++}_eclipse_elite_${el.creatureId}`,
        creatureId: el.creatureId,
        biomeId: el.biomeId,
        homeX: el.x,
        homeZ: el.z,
        coatMorphIndex: el.morph,
        geneticScaleOverride: el.scale,
        skipLairAutoCreate: Boolean(el.skipLairAutoCreate),
        variantSeed: el.seed,
      });
      eEnt.isEclipseOrMidnightElite = true;
    }

    // 6F. Complete 102/102 Catalog Coverage: 15 Legacy Dungeon-Outskirt & Wilderness Guardians
    const { beachSites } = this._discoverAuthenticOceanCoastSites();
    const coastOutskirt = beachSites[0] || { x: -268.0, z: 188.0 };
    const legacyDungeonThresholdSpecs = [
      { creatureId: 'owlbear', macroTerrain: 'hills', biomeId: 'emerald_druid_grove', x: -124.0, z: 68.0, scale: 1.18, seed: 6601, skipLairAutoCreate: true },
      { creatureId: 'dire_wolf', macroTerrain: 'hills', biomeId: 'emerald_druid_grove', x: -138.0, z: -64.0, scale: 1.12, seed: 6602 },
      { creatureId: 'myconid_sovereign', macroTerrain: 'hills', biomeId: 'myconid_sinkhole', x: -112.0, z: 228.0, scale: 1.16, seed: 6603, skipLairAutoCreate: true },
      { creatureId: 'myconid_sprout', macroTerrain: 'hills', biomeId: 'myconid_sinkhole', x: -108.0, z: 232.0, scale: 0.96, seed: 6604 },
      { creatureId: 'spectator_beholder', macroTerrain: 'hills', biomeId: 'myconid_sinkhole', x: 58.0, z: -182.0, scale: 1.08, seed: 6605 },
      { creatureId: 'gnoll_fang_lord', macroTerrain: 'hills', biomeId: 'sandstone_wind_arches', x: 102.0, z: -158.0, scale: 1.14, seed: 6606 },
      { creatureId: 'bugbear_chieftain', macroTerrain: 'hills', biomeId: 'sandstone_wind_arches', x: 96.0, z: -162.0, scale: 1.18, seed: 6607 },
      { creatureId: 'duergar_hammerer', macroTerrain: 'hills', biomeId: 'basalt_hex_cliffs', x: -194.0, z: -242.0, scale: 1.08, seed: 6608 },
      { creatureId: 'drow_shadowblade', macroTerrain: 'hills', biomeId: 'myconid_sinkhole', x: -188.0, z: -248.0, scale: 1.04, seed: 6609 },
      { creatureId: 'wight_death_knight', macroTerrain: 'hills', biomeId: 'willow_reed_marsh', x: 54.0, z: -224.0, scale: 1.15, seed: 6610 },
      { creatureId: 'swamp_hag', macroTerrain: 'lake', biomeId: 'willow_reed_marsh', x: -136.0, z: 296.0, scale: 1.06, seed: 6611 },
      { creatureId: 'inquisitor_justiciar', macroTerrain: 'hills', biomeId: 'windmill_terraced_fields', x: 224.0, z: 184.0, scale: 1.12, seed: 6612 },
      { creatureId: 'blackwake_corsair', macroTerrain: 'ocean', biomeId: 'shipwreck_river_cove', x: coastOutskirt.x + 8.0, z: coastOutskirt.z - 3.0, scale: 1.08, seed: 6613, allowCoastalBeachSand: true },
      { creatureId: 'bronze_wyrmling', macroTerrain: 'ocean', biomeId: 'shipwreck_river_cove', x: coastOutskirt.x - 10.0, z: coastOutskirt.z - 4.0, scale: 1.14, seed: 6614, allowCoastalBeachSand: true, skipLairAutoCreate: true },
      { creatureId: 'obsidian_avatar', macroTerrain: 'volcano', biomeId: 'obsidian_fumarole_rift', x: calderaDragonSite.x + 22.0, z: calderaDragonSite.z - 18.0, scale: 1.24, seed: 6615, skipLairAutoCreate: true },
    ];
    for (const lg of legacyDungeonThresholdSpecs) {
      this._registerEntity({
        uid: `fauna_${seq++}_${lg.creatureId}`,
        creatureId: lg.creatureId,
        biomeId: lg.biomeId,
        expectedMacroTerrain: lg.macroTerrain,
        homeX: lg.x,
        homeZ: lg.z,
        allowCoastalBeachSand: Boolean(lg.allowCoastalBeachSand),
        geneticScaleOverride: lg.scale,
        skipLairAutoCreate: Boolean(lg.skipLairAutoCreate),
        variantSeed: lg.seed,
      });
    }

    seq = this._spawnFiveTierFoundationalNaturalFauna(seq);
    return seq;
  }

  _spawnFiveTierFoundationalNaturalFauna(startSeq = 1) {
    let seq = startSeq;
    const farmSite = this._solveCausalMacroHabitatCenter('plains', -56.0, 24.0, 6.0, { maxSlope: 0.42 });
    const groveSite = this._solveCausalMacroHabitatCenter('hills', -76.0, 58.0, 6.5, { maxSlope: 0.45 });
    const ridgeSite = this._solveCausalMacroHabitatCenter('plateau', -168.0, -78.0, 6.5, { maxSlope: 0.48 });
    const tundraSite = this._solveCausalMacroHabitatCenter('snow_mountain', 196.0, -742.0, 7.5, { maxSlope: 0.46 });
    const streamAnchor = this.fishingSpots[0] || { x: -16.0, z: 54.0, biomeId: 'karst_cascade_pillars' };
    const lakeAnchor = this.fishingSpots[1] || streamAnchor;
    const coastInfo = this._discoverAuthenticOceanCoastSites() || {};
    const beachList = coastInfo.beachSites || [];
    const oceanList = coastInfo.marineSites || coastInfo.marineWaterSites || [];
    const beachAnchor = beachList[0] || { x: -268.0, z: 188.0 };
    const deepOceanA = oceanList[0] || { x: -420.0, z: 360.0 };
    const deepOceanB = oceanList[1] || { x: 430.0, z: 380.0 };

    // Tier 1: Tiny Critters (7 species: sparrow, crow, squirrel, frog, river_crab, field_mouse, hedgehog)
    const tinySpecs = [
      { creatureId: 'sparrow', macroTerrain: 'plains', biomeId: 'windmill_terraced_fields', x: farmSite.x + 3.2, z: farmSite.z - 2.4, morph: 0, seed: 7101 },
      { creatureId: 'sparrow', macroTerrain: 'plains', biomeId: 'windmill_terraced_fields', x: farmSite.x + 4.1, z: farmSite.z - 1.9, morph: 1, seed: 7102 },
      { creatureId: 'sparrow', macroTerrain: 'plains', biomeId: 'windmill_terraced_fields', x: farmSite.x + 2.6, z: farmSite.z - 1.5, morph: 0, seed: 7103 },
      { creatureId: 'crow', macroTerrain: 'plains', biomeId: 'windmill_terraced_fields', x: farmSite.x - 6.5, z: farmSite.z + 4.5, morph: 0, seed: 7111 },
      { creatureId: 'crow', macroTerrain: 'hills', biomeId: 'emerald_druid_grove', x: groveSite.x + 7.2, z: groveSite.z - 5.4, morph: 1, seed: 7112 },
      { creatureId: 'squirrel', macroTerrain: 'hills', biomeId: 'emerald_druid_grove', x: groveSite.x - 4.2, z: groveSite.z + 3.6, morph: 0, seed: 7121 },
      { creatureId: 'squirrel', macroTerrain: 'hills', biomeId: 'emerald_druid_grove', x: groveSite.x + 5.0, z: groveSite.z + 4.8, morph: 1, seed: 7122 },
      { creatureId: 'frog', macroTerrain: 'hills', biomeId: 'willow_reed_marsh', x: streamAnchor.x + 4.2, z: streamAnchor.z + 3.8, morph: 0, seed: 7131 },
      { creatureId: 'frog', macroTerrain: 'hills', biomeId: 'willow_reed_marsh', x: lakeAnchor.x - 4.5, z: lakeAnchor.z + 3.5, morph: 1, seed: 7132 },
      { creatureId: 'river_crab', macroTerrain: 'hills', biomeId: 'karst_cascade_pillars', x: streamAnchor.x - 3.8, z: streamAnchor.z - 3.2, morph: 0, seed: 7141 },
      { creatureId: 'river_crab', macroTerrain: 'ocean', biomeId: 'shipwreck_river_cove', x: beachAnchor.x + 3.4, z: beachAnchor.z + 2.2, allowCoastalBeachSand: true, morph: 1, seed: 7142 },
      { creatureId: 'field_mouse', macroTerrain: 'plains', biomeId: 'windmill_terraced_fields', x: farmSite.x - 3.8, z: farmSite.z - 5.2, morph: 0, seed: 7151 },
      { creatureId: 'field_mouse', macroTerrain: 'plains', biomeId: 'windmill_terraced_fields', x: farmSite.x + 6.4, z: farmSite.z + 5.6, morph: 1, seed: 7152 },
      { creatureId: 'hedgehog', macroTerrain: 'hills', biomeId: 'emerald_druid_grove', x: groveSite.x - 6.6, z: groveSite.z - 3.2, morph: 0, seed: 7161 },
      { creatureId: 'hedgehog', macroTerrain: 'plains', biomeId: 'windmill_terraced_fields', x: farmSite.x + 7.8, z: farmSite.z - 4.8, morph: 1, seed: 7162 },
    ];
    for (const sp of tinySpecs) {
      this._registerEntity({
        uid: `fauna_${seq++}_${sp.creatureId}`,
        creatureId: sp.creatureId,
        biomeId: sp.biomeId,
        expectedMacroTerrain: sp.macroTerrain,
        homeX: sp.x,
        homeZ: sp.z,
        allowCoastalBeachSand: Boolean(sp.allowCoastalBeachSand),
        coatMorphIndex: sp.morph,
        variantSeed: sp.seed,
      });
    }

    // Tier 2: Small Fauna (6 species: wild_hare, hen_and_rooster, mallard_duck, seagull, badger, salmon_trout)
    const smallSpecs = [
      { creatureId: 'hen_and_rooster', macroTerrain: 'plains', biomeId: 'windmill_terraced_fields', x: farmSite.x - 1.8, z: farmSite.z + 2.4, morph: 1, seed: 7201 },
      { creatureId: 'hen_and_rooster', macroTerrain: 'plains', biomeId: 'windmill_terraced_fields', x: farmSite.x - 0.6, z: farmSite.z + 3.2, morph: 0, seed: 7202 },
      { creatureId: 'hen_and_rooster', macroTerrain: 'plains', biomeId: 'windmill_terraced_fields', x: farmSite.x - 2.4, z: farmSite.z + 3.6, morph: 0, seed: 7203 },
      { creatureId: 'wild_hare', macroTerrain: 'plains', biomeId: 'windmill_terraced_fields', x: farmSite.x + 11.5, z: farmSite.z + 8.5, morph: 0, seed: 7211 },
      { creatureId: 'wild_hare', macroTerrain: 'hills', biomeId: 'emerald_druid_grove', x: groveSite.x + 11.0, z: groveSite.z + 9.0, morph: 1, seed: 7212 },
      { creatureId: 'mallard_duck', macroTerrain: 'river', biomeId: 'willow_reed_marsh', x: streamAnchor.x + 1.2, z: streamAnchor.z + 0.8, isSurfaceSwimmer: true, morph: 0, seed: 7221 },
      { creatureId: 'mallard_duck', macroTerrain: 'river', biomeId: 'willow_reed_marsh', x: streamAnchor.x - 1.1, z: streamAnchor.z - 0.6, isSurfaceSwimmer: true, morph: 1, seed: 7222 },
      { creatureId: 'mallard_duck', macroTerrain: 'lake', biomeId: 'willow_reed_marsh', x: lakeAnchor.x + 1.4, z: lakeAnchor.z - 1.0, isSurfaceSwimmer: true, morph: 0, seed: 7223 },
      { creatureId: 'seagull', macroTerrain: 'ocean', biomeId: 'shipwreck_river_cove', x: beachAnchor.x - 3.5, z: beachAnchor.z + 1.5, allowCoastalBeachSand: true, morph: 0, seed: 7231 },
      { creatureId: 'seagull', macroTerrain: 'ocean', biomeId: 'shipwreck_river_cove', x: beachAnchor.x + 2.0, z: beachAnchor.z - 2.5, isAerialSoarer: true, soarAltitudeAgl: 4.4, morph: 1, seed: 7232 },
      { creatureId: 'badger', macroTerrain: 'hills', biomeId: 'emerald_druid_grove', x: groveSite.x - 8.5, z: groveSite.z + 7.2, morph: 0, seed: 7241 },
      { creatureId: 'badger', macroTerrain: 'hills', biomeId: 'emerald_druid_grove', x: groveSite.x - 9.8, z: groveSite.z + 5.6, morph: 1, seed: 7242 },
      { creatureId: 'salmon_trout', macroTerrain: 'river', biomeId: 'karst_cascade_pillars', x: streamAnchor.x, z: streamAnchor.z, morph: 0, seed: 7251 },
      { creatureId: 'salmon_trout', macroTerrain: 'lake', biomeId: 'willow_reed_marsh', x: lakeAnchor.x, z: lakeAnchor.z, morph: 1, seed: 7252 },
    ];
    for (const sp of smallSpecs) {
      this._registerEntity({
        uid: `fauna_${seq++}_${sp.creatureId}`,
        creatureId: sp.creatureId,
        biomeId: sp.biomeId,
        expectedMacroTerrain: sp.macroTerrain,
        homeX: sp.x,
        homeZ: sp.z,
        isSurfaceSwimmer: Boolean(sp.isSurfaceSwimmer),
        isAerialSoarer: Boolean(sp.isAerialSoarer),
        soarAltitudeAgl: Number(sp.soarAltitudeAgl || 0),
        allowCoastalBeachSand: Boolean(sp.allowCoastalBeachSand),
        coatMorphIndex: sp.morph,
        variantSeed: sp.seed,
      });
    }

    // Tier 3: Medium Boids Herds (sheep, goat, spotted_deer) & Fan-Flanking Gray Wolf Pack
    seq = this._spawnCohesiveSocialHerd(seq, {
      herdId: 'flock_pasture_plain_sheep',
      herdArchetype: 'sheep_pasture_flock',
      nameZh: '绵羊群',
      primarySpeciesId: 'sheep',
      macroTerrain: 'plains',
      biomeId: 'windmill_terraced_fields',
      centerX: farmSite.x + 15.0,
      centerZ: farmSite.z - 11.0,
      roamRadiusM: 14.0,
      cruiseSpeed: 1.65,
      fleeSpeed: 5.8,
      members: [
        { role: 'alpha_leader', scaleOverride: 1.04, coatMorphIndex: 0, along: 0.0, lateral: 0.0, seed: 7301 },
        { role: 'mother', scaleOverride: 0.99, coatMorphIndex: 1, along: -2.0, lateral: -1.4, seed: 7302 },
        { role: 'juvenile_offspring', scaleOverride: 0.93, coatMorphIndex: 0, along: -3.0, lateral: 1.3, seed: 7303 },
      ],
    });

    seq = this._spawnCohesiveSocialHerd(seq, {
      herdId: 'herd_ridge_mountain_goats',
      herdArchetype: 'goat_ridge_herd',
      nameZh: '山羊群',
      primarySpeciesId: 'goat',
      macroTerrain: 'plateau',
      biomeId: 'sandstone_wind_arches',
      centerX: ridgeSite.x,
      centerZ: ridgeSite.z,
      roamRadiusM: 15.0,
      cruiseSpeed: 1.85,
      fleeSpeed: 6.2,
      members: [
        { role: 'alpha_leader', scaleOverride: 1.05, coatMorphIndex: 0, along: 0.0, lateral: 0.0, seed: 7311 },
        { role: 'mother', scaleOverride: 0.98, coatMorphIndex: 1, along: -2.1, lateral: 1.5, seed: 7312 },
        { role: 'adult_member', scaleOverride: 0.95, coatMorphIndex: 0, along: -2.5, lateral: -1.6, seed: 7313 },
      ],
    });

    seq = this._spawnCohesiveSocialHerd(seq, {
      herdId: 'herd_woodland_spotted_deer',
      herdArchetype: 'spotted_deer_herd',
      nameZh: '梅花鹿群',
      primarySpeciesId: 'spotted_deer',
      macroTerrain: 'hills',
      biomeId: 'emerald_druid_grove',
      centerX: groveSite.x + 14.0,
      centerZ: groveSite.z + 12.0,
      roamRadiusM: 16.0,
      cruiseSpeed: 2.05,
      fleeSpeed: 7.2,
      members: [
        { role: 'alpha_leader', scaleOverride: 1.04, coatMorphIndex: 0, along: 0.0, lateral: 0.0, seed: 7321 },
        { role: 'mother', scaleOverride: 0.98, coatMorphIndex: 1, along: -2.3, lateral: -1.6, seed: 7322 },
        { role: 'juvenile_offspring', scaleOverride: 0.93, coatMorphIndex: 1, along: -3.2, lateral: 1.4, seed: 7323 },
      ],
    });

    seq = this._spawnCohesiveSocialHerd(seq, {
      herdId: 'pack_timber_gray_wolves',
      herdArchetype: 'gray_wolf_fan_pack',
      nameZh: '灰狼群',
      primarySpeciesId: 'gray_wolf',
      macroTerrain: 'hills',
      biomeId: 'emerald_druid_grove',
      isHostilePack: true,
      centerX: groveSite.x + 34.0,
      centerZ: groveSite.z + 24.0,
      roamRadiusM: 18.0,
      cruiseSpeed: 2.35,
      fleeSpeed: 6.4,
      members: [
        { role: 'alpha_leader', scaleOverride: 1.04, coatMorphIndex: 1, along: 0.0, lateral: 0.0, seed: 7331 },
        { role: 'flank_left', scaleOverride: 0.98, coatMorphIndex: 0, along: -2.2, lateral: -2.8, seed: 7332 },
        { role: 'flank_right', scaleOverride: 0.97, coatMorphIndex: 0, along: -2.2, lateral: 2.8, seed: 7333 },
      ],
    });

    // Tier 4: Large Beasts (brown_bear, farm_ox, moose_elk, harbor_seal)
    const largeSpecs = [
      { creatureId: 'brown_bear', macroTerrain: 'hills', biomeId: 'emerald_druid_grove', x: groveSite.x - 14.5, z: groveSite.z - 11.5, morph: 0, scale: 1.02, seed: 7401 },
      { creatureId: 'brown_bear', macroTerrain: 'hills', biomeId: 'karst_cascade_pillars', x: streamAnchor.x + 9.5, z: streamAnchor.z - 7.5, morph: 1, scale: 0.98, seed: 7402 },
      { creatureId: 'farm_ox', macroTerrain: 'plains', biomeId: 'windmill_terraced_fields', x: farmSite.x - 9.5, z: farmSite.z - 8.5, morph: 0, scale: 1.02, seed: 7411 },
      { creatureId: 'farm_ox', macroTerrain: 'plains', biomeId: 'windmill_terraced_fields', x: farmSite.x - 13.0, z: farmSite.z - 6.5, morph: 1, scale: 0.98, seed: 7412 },
      { creatureId: 'moose_elk', macroTerrain: 'snow_mountain', biomeId: 'alpine_snow_ridge', x: tundraSite.x - 16.0, z: tundraSite.z + 14.0, morph: 0, scale: 1.02, seed: 7421 },
      { creatureId: 'moose_elk', macroTerrain: 'hills', biomeId: 'emerald_druid_grove', x: lakeAnchor.x + 12.0, z: lakeAnchor.z + 9.0, morph: 1, scale: 0.97, seed: 7422 },
      { creatureId: 'harbor_seal', macroTerrain: 'ocean', biomeId: 'shipwreck_river_cove', x: beachAnchor.x - 6.5, z: beachAnchor.z + 3.2, allowCoastalBeachSand: true, morph: 0, scale: 1.01, seed: 7431 },
      { creatureId: 'harbor_seal', macroTerrain: 'ocean', biomeId: 'shipwreck_river_cove', x: beachAnchor.x - 8.8, z: beachAnchor.z + 1.8, allowCoastalBeachSand: true, morph: 1, scale: 0.96, seed: 7432 },
    ];
    for (const sp of largeSpecs) {
      this._registerEntity({
        uid: `fauna_${seq++}_${sp.creatureId}`,
        creatureId: sp.creatureId,
        biomeId: sp.biomeId,
        expectedMacroTerrain: sp.macroTerrain,
        homeX: sp.x,
        homeZ: sp.z,
        allowCoastalBeachSand: Boolean(sp.allowCoastalBeachSand),
        coatMorphIndex: sp.morph,
        geneticScaleOverride: sp.scale,
        variantSeed: sp.seed,
      });
    }

    // Tier 5: Colossal Megafauna (baleen_whale, giant_sea_turtle, woolly_mammoth)
    const colossalSpecs = [
      { creatureId: 'baleen_whale', macroTerrain: 'ocean', biomeId: 'shipwreck_river_cove', x: deepOceanA.x - 36.0, z: deepOceanA.z + 28.0, isMarineMegafauna: true, morph: 0, scale: 1.02, seed: 7501 },
      { creatureId: 'baleen_whale', macroTerrain: 'ocean', biomeId: 'shipwreck_river_cove', x: deepOceanB.x + 34.0, z: deepOceanB.z + 32.0, isMarineMegafauna: true, morph: 1, scale: 0.97, seed: 7502 },
      { creatureId: 'giant_sea_turtle', macroTerrain: 'ocean', biomeId: 'shipwreck_river_cove', x: deepOceanA.x + 18.0, z: deepOceanA.z - 16.0, isMarineMegafauna: true, morph: 0, scale: 1.01, seed: 7511 },
      { creatureId: 'giant_sea_turtle', macroTerrain: 'ocean', biomeId: 'shipwreck_river_cove', x: deepOceanB.x - 20.0, z: deepOceanB.z - 14.0, isMarineMegafauna: true, morph: 1, scale: 0.96, seed: 7512 },
      { creatureId: 'woolly_mammoth', macroTerrain: 'snow_mountain', biomeId: 'alpine_snow_ridge', x: tundraSite.x + 12.0, z: tundraSite.z - 10.0, morph: 0, scale: 1.03, seed: 7521, skipLairAutoCreate: true },
      { creatureId: 'woolly_mammoth', macroTerrain: 'snow_mountain', biomeId: 'alpine_snow_ridge', x: tundraSite.x + 20.0, z: tundraSite.z - 4.0, morph: 1, scale: 0.96, seed: 7522, skipLairAutoCreate: true },
    ];
    for (const sp of colossalSpecs) {
      this._registerEntity({
        uid: `fauna_${seq++}_${sp.creatureId}`,
        creatureId: sp.creatureId,
        biomeId: sp.biomeId,
        expectedMacroTerrain: sp.macroTerrain,
        homeX: sp.x,
        homeZ: sp.z,
        isMarineMegafauna: Boolean(sp.isMarineMegafauna),
        coatMorphIndex: sp.morph,
        geneticScaleOverride: sp.scale,
        skipLairAutoCreate: Boolean(sp.skipLairAutoCreate),
        variantSeed: sp.seed,
      });
    }

    return seq;
  }

  _resolveNeutralEnclavesList() {
    const rawList =
      Array.isArray(this._externalNeutralEnclaves) && this._externalNeutralEnclaves.length > 0
        ? this._externalNeutralEnclaves
        : DEFAULT_NEUTRAL_ENCLAVE_TEMPLATES;
    const resolved = [];
    for (let i = 0; i < rawList.length; i++) {
      const item = rawList[i] || {};
      const id = String(item.id || `enclave_custom_${i + 1}`);
      const macroTerrain = item.macroTerrain || 'hills';
      const nx = Number(item.x ?? item.centerX ?? item.nominalX ?? 0);
      const nz = Number(item.z ?? item.centerZ ?? item.nominalZ ?? 0);
      const site =
        item.x !== undefined && item.z !== undefined
          ? this._resolveSafeTerrestrialPoint(nx, nz, 1.2, { ignoreEntities: true, maxSlope: 0.52 })
          : this._solveCausalMacroHabitatCenter(macroTerrain, nx, nz, 8.0, { maxSlope: 0.48 });
      const rec = {
        id,
        enclaveType: item.enclaveType || item.type || 'neutral_enclave',
        nameZh: item.nameZh || item.name || id,
        macroTerrain: site.macroTerrain || macroTerrain,
        biomeId: item.biomeId || 'emerald_druid_grove',
        x: Number(site.x.toFixed(2)),
        y: Number((site.y ?? 6.0).toFixed(2)),
        z: Number(site.z.toFixed(2)),
        tetherRadiusM: Number(item.tetherRadiusM || item.radius || 22.0),
        companionSpecies: Array.isArray(item.companionSpecies) ? [...item.companionSpecies] : [],
        residentEntityUids: [],
      };
      resolved.push(rec);
    }
    return resolved;
  }

  _resolveHabitatDensList() {
    const { beachSites } = this._discoverAuthenticOceanCoastSites();
    const rawList =
      Array.isArray(this._externalHabitatDens) && this._externalHabitatDens.length > 0
        ? this._externalHabitatDens
        : DEFAULT_HABITAT_DEN_TEMPLATES;
    const resolved = [];
    for (let i = 0; i < rawList.length; i++) {
      const item = rawList[i] || {};
      const id = String(item.id || `habitat_den_${i + 1}`);
      const macroTerrain = item.macroTerrain || 'hills';
      let nx = Number(item.x ?? item.centerX ?? item.nominalX ?? 0);
      let nz = Number(item.z ?? item.centerZ ?? item.nominalZ ?? 0);
      let site = null;

      if (macroTerrain === 'ocean') {
        const beach = beachSites[1] || beachSites[0];
        if (item.x === undefined && beach) {
          nx = beach.x;
          nz = beach.z;
        }
        site = this._resolveSafeTerrestrialPoint(nx, nz, 0.9, {
          allowCoastalBeachSand: true,
          ignoreEntities: true,
          maxSlope: 0.45,
        });
      } else if (item.denType === 'mirror_lake_swan_reedbed') {
        const surf = this._resolveSurfaceWaterPoint(nx, nz, 0.55, { allowCentralGorge: false });
        site = { x: surf.x, y: surf.waterY, z: surf.z, macroTerrain: 'lake' };
      } else if (macroTerrain === 'river') {
        const riverSpot = this.fishingSpots[0] || { x: -14, z: 54 };
        if (item.x === undefined) {
          nx = riverSpot.x + 4.8;
          nz = riverSpot.z + 3.6;
        }
        site = this._resolveSafeTerrestrialPoint(nx, nz, 0.65, {
          allowShallowWade: true,
          ignoreEntities: true,
          maxSlope: 0.46,
        });
      } else if (item.x !== undefined && item.z !== undefined) {
        site = this._resolveSafeTerrestrialPoint(nx, nz, 0.85, { ignoreEntities: true, maxSlope: 0.62 });
      } else {
        site = this._solveCausalMacroHabitatCenter(macroTerrain, nx, nz, 7.0, {
          maxSlope: item.denType === 'steep_cliff_ibex_ledge' || item.denType === 'snow_leopard_crag_cave' ? 0.72 : 0.48,
        });
      }

      const rec = {
        id,
        denType: item.denType || item.type || 'wildlife_den',
        nameZh: item.nameZh || item.name || id,
        macroTerrain: site.macroTerrain || macroTerrain,
        biomeId: item.biomeId || 'emerald_druid_grove',
        x: Number(site.x.toFixed(2)),
        y: Number((site.y ?? 6.0).toFixed(2)),
        z: Number(site.z.toFixed(2)),
        radiusM: Number(item.radiusM || item.radius || 15.0),
        residentSpecies: Array.isArray(item.residentSpecies) ? [...item.residentSpecies] : [],
        residentEntityUids: [],
      };
      resolved.push(rec);
    }
    return resolved;
  }

  _spawnTetheredNeutralEnclaveAndHabitatFauna(startSeq = 1) {
    let seq = startSeq;
    this.neutralEnclaves = this._resolveNeutralEnclavesList();
    this.neutralEnclaveById.clear();
    for (const enc of this.neutralEnclaves) {
      this.neutralEnclaveById.set(enc.id, enc);
    }

    this.habitatDens = this._resolveHabitatDensList();
    this.habitatDenById.clear();
    for (const den of this.habitatDens) {
      this.habitatDenById.set(den.id, den);
    }

    const bindToEnclave = (enc, ent) => {
      if (enc && ent && !enc.residentEntityUids.includes(ent.uid)) {
        enc.residentEntityUids.push(ent.uid);
      }
    };
    const bindToDen = (den, ent) => {
      if (den && ent && !den.residentEntityUids.includes(ent.uid)) {
        den.residentEntityUids.push(ent.uid);
      }
    };

    // A. Tether 6 Neutral Faction Enclaves to Signature Companion & Utility Beasts
    const nomadEnc = this.neutralEnclaveById.get('enclave_steppe_nomad_golden_tents') || this.neutralEnclaves[0];
    if (nomadEnc) {
      const prevLen = this.entities.length;
      seq = this._spawnCohesiveSocialHerd(seq, {
        herdId: 'herd_nomad_bactrian_pack_camels',
        herdArchetype: 'bactrian_camel_caravan',
        nameZh: '苍风金帐双峰行商驮驼群',
        primarySpeciesId: 'bactrian_pack_camel',
        macroTerrain: nomadEnc.macroTerrain,
        biomeId: nomadEnc.biomeId,
        enclaveId: nomadEnc.id,
        centerX: nomadEnc.x + 5.5,
        centerZ: nomadEnc.z - 4.0,
        roamRadiusM: 14.0,
        cruiseSpeed: 1.68,
        fleeSpeed: 5.3,
        members: [
          { role: 'alpha_leader', scaleOverride: 1.24, coatMorphIndex: 0, along: 0.0, lateral: 0.0, seed: 3101 },
          { role: 'mother', scaleOverride: 1.05, coatMorphIndex: 1, along: -3.4, lateral: -1.8, seed: 3102 },
          { role: 'juvenile_offspring', scaleOverride: 0.80, coatMorphIndex: 2, along: -4.8, lateral: 1.7, seed: 3103 },
        ],
      });
      seq = this._spawnCohesiveSocialHerd(seq, {
        herdId: 'herd_plateau_steppe_saiga_migration',
        herdArchetype: 'steppe_saiga_herd',
        nameZh: '断层高原高鼻羚羊迁徙群',
        primarySpeciesId: 'steppe_saiga_antelope',
        macroTerrain: nomadEnc.macroTerrain,
        biomeId: nomadEnc.biomeId,
        enclaveId: nomadEnc.id,
        centerX: nomadEnc.x - 16.0,
        centerZ: nomadEnc.z + 14.0,
        roamRadiusM: 20.0,
        cruiseSpeed: 2.35,
        fleeSpeed: 7.8,
        members: [
          { role: 'alpha_leader', scaleOverride: 1.20, coatMorphIndex: 0, along: 0.0, lateral: 0.0, seed: 3111 },
          { role: 'mother', scaleOverride: 1.02, coatMorphIndex: 1, along: -2.4, lateral: -1.5, seed: 3112 },
          { role: 'adult_member', scaleOverride: 0.96, coatMorphIndex: 3, along: -2.8, lateral: 1.6, seed: 3113 },
          { role: 'juvenile_offspring', scaleOverride: 0.78, coatMorphIndex: 2, along: -3.8, lateral: -2.3, seed: 3114 },
        ],
      });
      const falconA = this._registerEntity({
        uid: `fauna_${seq++}_steppe_hunting_falcon`,
        creatureId: 'steppe_hunting_falcon',
        biomeId: nomadEnc.biomeId,
        expectedMacroTerrain: nomadEnc.macroTerrain,
        enclaveId: nomadEnc.id,
        homeX: nomadEnc.x,
        homeZ: nomadEnc.z,
        isAerialSoarer: true,
        soarAltitudeAgl: 5.6,
        soarOrbitRadius: 8.5,
        geneticScaleOverride: 1.18,
        coatMorphIndex: 0,
        variantSeed: 3121,
      });
      const falconB = this._registerEntity({
        uid: `fauna_${seq++}_steppe_hunting_falcon`,
        creatureId: 'steppe_hunting_falcon',
        biomeId: nomadEnc.biomeId,
        expectedMacroTerrain: nomadEnc.macroTerrain,
        enclaveId: nomadEnc.id,
        homeX: nomadEnc.x + 10.0,
        homeZ: nomadEnc.z + 8.0,
        isAerialSoarer: true,
        soarAltitudeAgl: 6.4,
        soarOrbitRadius: 7.2,
        geneticScaleOverride: 0.92,
        coatMorphIndex: 1,
        variantSeed: 3122,
      });
      for (let k = prevLen; k < this.entities.length; k++) bindToEnclave(nomadEnc, this.entities[k]);
      bindToEnclave(nomadEnc, falconA);
      bindToEnclave(nomadEnc, falconB);
    }

    const caravanEnc = this.neutralEnclaveById.get('enclave_free_caravan_oasis_post');
    if (caravanEnc) {
      const camelPost = this._registerEntity({
        uid: `fauna_${seq++}_caravan_bactrian_camel`,
        creatureId: 'bactrian_pack_camel',
        biomeId: caravanEnc.biomeId,
        expectedMacroTerrain: caravanEnc.macroTerrain,
        enclaveId: caravanEnc.id,
        homeX: caravanEnc.x + 3.5,
        homeZ: caravanEnc.z + 2.5,
        geneticScaleOverride: 1.16,
        coatMorphIndex: 3,
        variantSeed: 3131,
      });
      bindToEnclave(caravanEnc, camelPost);
    }

    const druidEnc = this.neutralEnclaveById.get('enclave_druid_emerald_circle');
    if (druidEnc) {
      for (let tIdx = 0; tIdx < 2; tIdx++) {
        const treant = this._registerEntity({
          uid: `fauna_${seq++}_ancient_moss_treant`,
          creatureId: 'ancient_moss_treant',
          biomeId: druidEnc.biomeId,
          expectedMacroTerrain: druidEnc.macroTerrain,
          enclaveId: druidEnc.id,
          homeX: druidEnc.x + (tIdx === 0 ? -5.0 : 6.5),
          homeZ: druidEnc.z + (tIdx === 0 ? 4.0 : -5.0),
          geneticScaleOverride: tIdx === 0 ? 1.18 : 0.94,
          coatMorphIndex: tIdx,
          skipLairAutoCreate: true,
          variantSeed: 3201 + tIdx * 17,
        });
        bindToEnclave(druidEnc, treant);
      }
    }

    const hermitEnc = this.neutralEnclaveById.get('enclave_star_vault_alpine_hermitage');
    if (hermitEnc) {
      for (let cIdx = 0; cIdx < 2; cIdx++) {
        const crane = this._registerEntity({
          uid: `fauna_${seq++}_snow_crane`,
          creatureId: 'snow_crane',
          biomeId: hermitEnc.biomeId,
          expectedMacroTerrain: hermitEnc.macroTerrain,
          enclaveId: hermitEnc.id,
          homeX: hermitEnc.x + (cIdx === 0 ? 4.2 : -4.6),
          homeZ: hermitEnc.z + (cIdx === 0 ? 3.4 : 5.2),
          geneticScaleOverride: cIdx === 0 ? 1.14 : 0.96,
          coatMorphIndex: cIdx,
          variantSeed: 3301 + cIdx * 13,
        });
        bindToEnclave(hermitEnc, crane);
      }
    }

    const clockEnc = this.neutralEnclaveById.get('enclave_clockwork_archaeology_camp');
    if (clockEnc) {
      for (let bIdx = 0; bIdx < 2; bIdx++) {
        const beetle = this._registerEntity({
          uid: `fauna_${seq++}_clockwork_carrier_beetle`,
          creatureId: 'clockwork_carrier_beetle',
          biomeId: clockEnc.biomeId,
          expectedMacroTerrain: clockEnc.macroTerrain,
          enclaveId: clockEnc.id,
          homeX: clockEnc.x + (bIdx === 0 ? 3.8 : -4.4),
          homeZ: clockEnc.z + (bIdx === 0 ? -3.2 : 3.6),
          geneticScaleOverride: bIdx === 0 ? 1.16 : 0.92,
          coatMorphIndex: bIdx,
          variantSeed: 3401 + bIdx * 19,
        });
        bindToEnclave(clockEnc, beetle);
      }
      const stagB = this._registerEntity({
        uid: `fauna_${seq++}_cavern_crystal_stag_beetle`,
        creatureId: 'cavern_crystal_stag_beetle',
        biomeId: clockEnc.biomeId,
        expectedMacroTerrain: clockEnc.macroTerrain,
        enclaveId: clockEnc.id,
        homeX: clockEnc.x + 8.5,
        homeZ: clockEnc.z + 7.0,
        geneticScaleOverride: 1.18,
        coatMorphIndex: 0,
        variantSeed: 3421,
      });
      bindToEnclave(clockEnc, stagB);
    }

    const fenEnc = this.neutralEnclaveById.get('enclave_mistfen_alchemist_boardwalk');
    if (fenEnc) {
      for (let sIdx = 0; sIdx < 2; sIdx++) {
        const sal = this._registerEntity({
          uid: `fauna_${seq++}_mistfen_giant_salamander`,
          creatureId: 'mistfen_giant_salamander',
          biomeId: fenEnc.biomeId,
          expectedMacroTerrain: fenEnc.macroTerrain,
          enclaveId: fenEnc.id,
          homeX: fenEnc.x + (sIdx === 0 ? 3.2 : -3.8),
          homeZ: fenEnc.z + (sIdx === 0 ? 2.8 : -2.6),
          geneticScaleOverride: sIdx === 0 ? 1.20 : 0.88,
          coatMorphIndex: sIdx,
          variantSeed: 3501 + sIdx * 23,
        });
        bindToEnclave(fenEnc, sal);
      }
      const snapper = this._registerEntity({
        uid: `fauna_${seq++}_swamp_snapping_turtle`,
        creatureId: 'swamp_snapping_turtle',
        biomeId: fenEnc.biomeId,
        expectedMacroTerrain: fenEnc.macroTerrain,
        enclaveId: fenEnc.id,
        homeX: fenEnc.x - 7.5,
        homeZ: fenEnc.z + 6.5,
        geneticScaleOverride: 1.22,
        coatMorphIndex: 0,
        variantSeed: 3521,
      });
      bindToEnclave(fenEnc, snapper);
    }

    // B. Tether 9 Terrain Habitat Dens / Dams / Nests / Burrows to Native Species
    const beaverDen = this.habitatDenById.get('den_riverbend_beaver_log_dam');
    if (beaverDen) {
      for (let i = 0; i < 2; i++) {
        const bv = this._registerEntity({
          uid: `fauna_${seq++}_river_beaver`,
          creatureId: 'river_beaver',
          biomeId: beaverDen.biomeId,
          expectedMacroTerrain: beaverDen.macroTerrain,
          habitatDenId: beaverDen.id,
          homeX: beaverDen.x + (i === 0 ? 1.8 : -2.2),
          homeZ: beaverDen.z + (i === 0 ? 1.5 : -1.6),
          geneticScaleOverride: i === 0 ? 1.16 : 0.86,
          coatMorphIndex: i,
          variantSeed: 4101 + i * 11,
        });
        const ot = this._registerEntity({
          uid: `fauna_${seq++}_riverbank_otter`,
          creatureId: 'riverbank_otter',
          biomeId: beaverDen.biomeId,
          expectedMacroTerrain: beaverDen.macroTerrain,
          habitatDenId: beaverDen.id,
          homeX: beaverDen.x + (i === 0 ? 4.4 : -4.2),
          homeZ: beaverDen.z + (i === 0 ? -2.2 : 2.8),
          geneticScaleOverride: i === 0 ? 1.12 : 0.88,
          coatMorphIndex: i,
          variantSeed: 4121 + i * 13,
        });
        bindToDen(beaverDen, bv);
        bindToDen(beaverDen, ot);
      }
    }

    const leopardDen = this.habitatDenById.get('den_north_crag_snow_leopard_lair');
    if (leopardDen) {
      for (let i = 0; i < 2; i++) {
        const sl = this._registerEntity({
          uid: `fauna_${seq++}_snow_leopard`,
          creatureId: 'snow_leopard',
          biomeId: leopardDen.biomeId,
          expectedMacroTerrain: leopardDen.macroTerrain,
          habitatDenId: leopardDen.id,
          homeX: leopardDen.x + (i === 0 ? 0.0 : -5.5),
          homeZ: leopardDen.z + (i === 0 ? 0.0 : 4.5),
          forceCliffOverlook: i === 0,
          geneticScaleOverride: i === 0 ? 1.22 : 0.90,
          coatMorphIndex: i,
          variantSeed: 4201 + i * 17,
        });
        bindToDen(leopardDen, sl);
      }
    }

    const marmotDen = this.habitatDenById.get('den_alpine_meadow_marmot_burrows');
    if (marmotDen) {
      const p0 = this.entities.length;
      seq = this._spawnCohesiveSocialHerd(seq, {
        herdId: 'colony_alpine_meadow_marmots',
        herdArchetype: 'alpine_marmot_colony',
        nameZh: '高山草甸旱獭放哨家族群',
        primarySpeciesId: 'alpine_marmot',
        macroTerrain: marmotDen.macroTerrain,
        biomeId: marmotDen.biomeId,
        habitatDenId: marmotDen.id,
        centerX: marmotDen.x,
        centerZ: marmotDen.z,
        roamRadiusM: 10.0,
        cruiseSpeed: 1.6,
        fleeSpeed: 5.5,
        members: [
          { role: 'alpha_leader', scaleOverride: 1.22, coatMorphIndex: 0, along: 0.0, lateral: 0.0, seed: 4301 },
          { role: 'mother', scaleOverride: 1.02, coatMorphIndex: 1, along: -1.8, lateral: -1.4, seed: 4302 },
          { role: 'juvenile_offspring', scaleOverride: 0.78, coatMorphIndex: 2, along: -2.5, lateral: 1.2, seed: 4303 },
        ],
      });
      for (let k = p0; k < this.entities.length; k++) bindToDen(marmotDen, this.entities[k]);
    }

    const coastalDen = this.habitatDenById.get('den_golden_coast_sea_turtle_nesting_beach');
    if (coastalDen) {
      const coastalSpecs = [
        { creatureId: 'coastal_sea_turtle', dx: 0.0, dz: 1.5, scale: 1.24, morph: 0, seed: 4401 },
        { creatureId: 'coastal_sea_turtle', dx: 4.5, dz: 2.2, scale: 0.84, morph: 1, seed: 4402 },
        { creatureId: 'coral_giant_hermit_crab', dx: -4.8, dz: 1.2, scale: 1.20, morph: 0, seed: 4411 },
        { creatureId: 'coral_giant_hermit_crab', dx: -8.2, dz: -1.0, scale: 0.88, morph: 1, seed: 4412 },
        { creatureId: 'coastal_pelican', dx: 7.5, dz: -1.8, scale: 1.15, morph: 0, seed: 4421 },
        { creatureId: 'coastal_pelican', dx: 9.8, dz: -0.6, scale: 0.96, morph: 1, seed: 4422 },
        { creatureId: 'dune_fennec_fox', dx: -3.2, dz: -6.5, scale: 1.12, morph: 0, seed: 4431 },
        { creatureId: 'dune_fennec_fox', dx: -0.8, dz: -7.8, scale: 0.82, morph: 1, seed: 4432 },
      ];
      for (const cs of coastalSpecs) {
        const ce = this._registerEntity({
          uid: `fauna_${seq++}_${cs.creatureId}`,
          creatureId: cs.creatureId,
          biomeId: coastalDen.biomeId,
          expectedMacroTerrain: 'ocean',
          habitatDenId: coastalDen.id,
          homeX: coastalDen.x + cs.dx,
          homeZ: coastalDen.z + cs.dz,
          allowCoastalBeachSand: true,
          geneticScaleOverride: cs.scale,
          coatMorphIndex: cs.morph,
          variantSeed: cs.seed,
        });
        bindToDen(coastalDen, ce);
      }
    }

    const oakTruffleDen = this.habitatDenById.get('den_ancient_oak_truffle_boar_wallow');
    if (oakTruffleDen) {
      const p0 = this.entities.length;
      seq = this._spawnCohesiveSocialHerd(seq, {
        herdId: 'sounder_oakwood_truffle_boars',
        herdArchetype: 'truffle_boar_sounder',
        nameZh: '古橡林拱松露野猪家族群',
        primarySpeciesId: 'truffle_wild_boar',
        macroTerrain: oakTruffleDen.macroTerrain,
        biomeId: oakTruffleDen.biomeId,
        habitatDenId: oakTruffleDen.id,
        centerX: oakTruffleDen.x,
        centerZ: oakTruffleDen.z,
        roamRadiusM: 14.0,
        cruiseSpeed: 1.72,
        fleeSpeed: 5.8,
        members: [
          { role: 'alpha_leader', scaleOverride: 1.22, coatMorphIndex: 0, along: 0.0, lateral: 0.0, seed: 4501 },
          { role: 'mother', scaleOverride: 1.04, coatMorphIndex: 2, along: -2.3, lateral: -1.5, seed: 4502 },
          { role: 'juvenile_offspring', scaleOverride: 0.77, coatMorphIndex: 1, along: -3.2, lateral: -2.3, seed: 4503 },
        ],
      });
      for (let k = p0; k < this.entities.length; k++) bindToDen(oakTruffleDen, this.entities[k]);

      for (let i = 0; i < 2; i++) {
        const bdg = this._registerEntity({
          uid: `fauna_${seq++}_forest_badger`,
          creatureId: 'forest_badger',
          biomeId: oakTruffleDen.biomeId,
          expectedMacroTerrain: oakTruffleDen.macroTerrain,
          habitatDenId: oakTruffleDen.id,
          homeX: oakTruffleDen.x + 6.2 + i * 2.4,
          homeZ: oakTruffleDen.z - 4.5,
          geneticScaleOverride: i === 0 ? 1.14 : 0.86,
          coatMorphIndex: i,
          variantSeed: 4511 + i * 13,
        });
        const phs = this._registerEntity({
          uid: `fauna_${seq++}_meadow_ringneck_pheasant`,
          creatureId: 'meadow_ringneck_pheasant',
          biomeId: oakTruffleDen.biomeId,
          expectedMacroTerrain: oakTruffleDen.macroTerrain,
          habitatDenId: oakTruffleDen.id,
          homeX: oakTruffleDen.x - 6.8,
          homeZ: oakTruffleDen.z + 5.2 + i * 2.2,
          geneticScaleOverride: i === 0 ? 1.12 : 0.90,
          coatMorphIndex: i,
          variantSeed: 4521 + i * 17,
        });
        bindToDen(oakTruffleDen, bdg);
        bindToDen(oakTruffleDen, phs);
      }
      const hillBeetle = this._registerEntity({
        uid: `fauna_${seq++}_cavern_crystal_stag_beetle`,
        creatureId: 'cavern_crystal_stag_beetle',
        biomeId: oakTruffleDen.biomeId,
        expectedMacroTerrain: oakTruffleDen.macroTerrain,
        habitatDenId: oakTruffleDen.id,
        homeX: oakTruffleDen.x - 9.2,
        homeZ: oakTruffleDen.z - 7.4,
        geneticScaleOverride: 1.08,
        coatMorphIndex: 2,
        variantSeed: 4531,
      });
      bindToDen(oakTruffleDen, hillBeetle);
    }

    const muskOxDen = this.habitatDenById.get('den_far_north_tundra_musk_ox_windbreak');
    if (muskOxDen) {
      const p0 = this.entities.length;
      seq = this._spawnCohesiveSocialHerd(seq, {
        herdId: 'phalanx_frost_tundra_musk_oxen',
        herdArchetype: 'frost_musk_ox_ring',
        nameZh: '极北冰原厚毛麝牛环形防御群',
        primarySpeciesId: 'frost_musk_ox',
        macroTerrain: muskOxDen.macroTerrain,
        biomeId: muskOxDen.biomeId,
        habitatDenId: muskOxDen.id,
        isDefensiveCircleHerd: true,
        centerX: muskOxDen.x,
        centerZ: muskOxDen.z,
        roamRadiusM: 13.0,
        cruiseSpeed: 1.52,
        fleeSpeed: 4.8,
        members: [
          { role: 'alpha_leader', scaleOverride: 1.26, coatMorphIndex: 0, along: 2.5, lateral: 0.0, seed: 4601 },
          { role: 'mother', scaleOverride: 1.08, coatMorphIndex: 1, along: -1.6, lateral: -2.2, seed: 4602 },
          { role: 'adult_member', scaleOverride: 1.04, coatMorphIndex: 2, along: -1.6, lateral: 2.2, seed: 4603 },
          { role: 'juvenile_offspring', scaleOverride: 0.77, coatMorphIndex: 0, along: 0.0, lateral: 0.0, seed: 4604 },
        ],
      });
      for (let k = p0; k < this.entities.length; k++) bindToDen(muskOxDen, this.entities[k]);
    }

    const swanDen = this.habitatDenById.get('den_mirror_lake_black_swan_reedbed');
    if (swanDen) {
      for (let i = 0; i < 2; i++) {
        const swan = this._registerEntity({
          uid: `fauna_${seq++}_lake_black_swan`,
          creatureId: 'lake_black_swan',
          biomeId: swanDen.biomeId,
          expectedMacroTerrain: 'lake',
          habitatDenId: swanDen.id,
          homeX: swanDen.x + (i === 0 ? 0.0 : 2.6),
          homeZ: swanDen.z + (i === 0 ? 0.0 : -1.8),
          isSurfaceSwimmer: true,
          geneticScaleOverride: i === 0 ? 1.12 : 1.00,
          coatMorphIndex: i,
          variantSeed: 4701 + i * 19,
        });
        bindToDen(swanDen, swan);
      }
      const snapB = this._registerEntity({
        uid: `fauna_${seq++}_swamp_snapping_turtle`,
        creatureId: 'swamp_snapping_turtle',
        biomeId: swanDen.biomeId,
        expectedMacroTerrain: 'lake',
        habitatDenId: swanDen.id,
        homeX: swanDen.x + 8.5,
        homeZ: swanDen.z + 6.5,
        geneticScaleOverride: 0.94,
        coatMorphIndex: 1,
        variantSeed: 4721,
      });
      bindToDen(swanDen, snapB);
    }

    const basiliskDen = this.habitatDenById.get('den_caldera_basalt_basilisk_ridge');
    if (basiliskDen) {
      for (let i = 0; i < 2; i++) {
        const bas = this._registerEntity({
          uid: `fauna_${seq++}_obsidian_basilisk`,
          creatureId: 'obsidian_basilisk',
          biomeId: basiliskDen.biomeId,
          expectedMacroTerrain: 'volcano',
          habitatDenId: basiliskDen.id,
          homeX: basiliskDen.x + (i === 0 ? 0.0 : 7.5),
          homeZ: basiliskDen.z + (i === 0 ? 0.0 : -6.2),
          geneticScaleOverride: i === 0 ? 1.24 : 0.92,
          coatMorphIndex: i,
          variantSeed: 4801 + i * 17,
        });
        const vult = this._registerEntity({
          uid: `fauna_${seq++}_ash_cinder_vulture`,
          creatureId: 'ash_cinder_vulture',
          biomeId: basiliskDen.biomeId,
          expectedMacroTerrain: 'volcano',
          habitatDenId: basiliskDen.id,
          homeX: basiliskDen.x + (i === 0 ? -4.0 : 9.0),
          homeZ: basiliskDen.z + (i === 0 ? 4.0 : 5.0),
          isAerialSoarer: true,
          soarAltitudeAgl: 6.2 + i * 1.1,
          soarOrbitRadius: 9.0,
          geneticScaleOverride: i === 0 ? 1.18 : 0.94,
          coatMorphIndex: i,
          variantSeed: 4821 + i * 13,
        });
        bindToDen(basiliskDen, bas);
        bindToDen(basiliskDen, vult);
      }
    }

    const ibexDen = this.habitatDenById.get('den_high_cliff_ibex_rock_ledge');
    if (ibexDen) {
      const cliffIbex = this._registerEntity({
        uid: `fauna_${seq++}_cliff_ledge_ibex`,
        creatureId: 'highland_ibex',
        biomeId: ibexDen.biomeId,
        expectedMacroTerrain: 'high_mountain',
        habitatDenId: ibexDen.id,
        homeX: ibexDen.x,
        homeZ: ibexDen.z,
        forceCliffOverlook: true,
        geneticScaleOverride: 1.24,
        coatMorphIndex: 1,
        variantSeed: 4901,
      });
      bindToDen(ibexDen, cliffIbex);

      // Ridge-hunting Snow Leopard sharing crag hunting range (~23m from Ibex ledge) for natural food-chain stalking
      const ridgeLeopard = this._registerEntity({
        uid: `fauna_${seq++}_ridge_prowler_snow_leopard`,
        creatureId: 'snow_leopard',
        biomeId: ibexDen.biomeId,
        expectedMacroTerrain: ibexDen.macroTerrain,
        habitatDenId: leopardDen ? leopardDen.id : ibexDen.id,
        homeX: ibexDen.x + 18.5,
        homeZ: ibexDen.z - 13.5,
        geneticScaleOverride: 1.14,
        coatMorphIndex: 2,
        variantSeed: 4917,
      });
      if (leopardDen) bindToDen(leopardDen, ridgeLeopard);
    }

    // Tundra lone scout Frost Winter Wolf prowling ~16m windward of Musk-Ox Windbreak in Snow Mountain
    if (muskOxDen) {
      const oxRef = this.entities.find((e) => e.creatureId === 'frost_musk_ox') || muskOxDen;
      this._registerEntity({
        uid: `fauna_${seq++}_tundra_prowler_winter_wolf`,
        creatureId: 'frost_winter_wolf',
        biomeId: muskOxDen.biomeId,
        expectedMacroTerrain: 'snow_mountain',
        hostileFactionId: 'frostbone_troll_glacier_territory',
        homeX: oxRef.x + 14.5,
        homeZ: oxRef.z + 9.5,
        geneticScaleOverride: 1.16,
        coatMorphIndex: 1,
        variantSeed: 4629,
      });
    }

    return seq;
  }

  _findWagonAndCountryLaneShoulderPoints() {
    const candidates = [];
    const hasQueryRoad = typeof this.macroGraph?.queryRoadAt === 'function';

    const tryRegisterRoadPoint = (px, pz, fallbackRoadId = 'wagon_road', fallbackTier = 'wagon_road') => {
      if (Math.hypot(px, pz) < 48.0) return false;
      if (hasQueryRoad) {
        const rd = this.macroGraph.queryRoadAt(px, pz);
        const tier = rd.roadTier || rd.nearestRoadTier;
        if (!rd.onRoad || rd.isBridge) return false;
        if (tier !== ROAD_TIERS.WAGON_ROAD && tier !== ROAD_TIERS.COUNTRY_LANE && tier !== 'wagon_road' && tier !== 'country_lane') {
          return false;
        }
        const tx = Number(rd.tangent?.x ?? 0);
        const tz = Number(rd.tangent?.z ?? 1);
        const tLen = Math.hypot(tx, tz) || 1.0;
        const ux = tx / tLen;
        const uz = tz / tLen;
        const nx = -uz;
        const nz = ux;
        const halfW = Number(rd.fullWidth || rd.width || 3.6) * 0.5;
        const shoulderOffset = halfW + 0.55;

        for (const sideSign of [1, -1]) {
          const sx = px + nx * shoulderOffset * sideSign;
          const sz = pz + nz * shoulderOffset * sideSign;
          if (this.isPositionBlocked(sx, sz, 0.8)) continue;
          const ts = this._checkFootprintDryAndSafe(sx, sz, 0.8);
          if (!ts || ts.macroTerrain === 'volcano' || ts.macroTerrain === 'snow_mountain' || ts.macroTerrain === 'ocean') {
            continue;
          }
          const rdShoulder = this.macroGraph.queryRoadAt(sx, sz);
          if (!rdShoulder.nearShoulder && !rdShoulder.onRoad) continue;
          candidates.push({
            x: sx,
            z: sz,
            roadCenterX: px,
            roadCenterZ: pz,
            roadId: rd.roadId || fallbackRoadId,
            roadTier: tier,
            tangent: { x: ux, z: uz },
            shoulderSide: sideSign,
            shoulderOffsetM: shoulderOffset,
            yaw: Math.atan2(ux, uz),
          });
          return true;
        }
      }
      return false;
    };

    if (typeof this.macroGraph?.getRoadNetworkGraph === 'function') {
      const rn = this.macroGraph.getRoadNetworkGraph();
      const orderedEdges = [
        ...(rn?.tiers?.[ROAD_TIERS.WAGON_ROAD] || []),
        ...(rn?.tiers?.[ROAD_TIERS.COUNTRY_LANE] || []),
      ];
      for (let eIdx = 0; eIdx < orderedEdges.length; eIdx++) {
        const edge = orderedEdges[eIdx];
        const pts = edge.points || [];
        if (pts.length < 4) continue;
        const sampleIndices = [
          Math.floor(pts.length * 0.35),
          Math.floor(pts.length * 0.65),
        ];
        for (const pIdx of sampleIndices) {
          const pt = pts[pIdx];
          if (pt) tryRegisterRoadPoint(pt.x, pt.z, edge.id, edge.roadTier);
        }
      }
    }

    if (candidates.length < 4 && Array.isArray(this.macroGraph?.roadSegments)) {
      const segs = this.macroGraph.roadSegments;
      for (let i = 0; i < segs.length; i += 5) {
        const seg = segs[i];
        if (!seg || seg.isBridgeSpan) continue;
        const tier = String(seg.roadTier || seg.tier || '');
        if (tier !== 'wagon_road' && tier !== 'country_lane') continue;
        const mx = (seg.ax + seg.bx) * 0.5;
        const mz = (seg.az + seg.bz) * 0.5;
        tryRegisterRoadPoint(mx, mz, seg.roadId || 'wagon_road', tier);
        if (candidates.length >= 10) break;
      }
    }

    if (candidates.length < 4) {
      const fallbackPts = [
        { x: 64.0, z: -26.0, roadId: 'wagon_road_east_town', roadTier: 'wagon_road', yaw: 1.15 },
        { x: -68.0, z: 48.0, roadId: 'country_lane_south_abbey', roadTier: 'country_lane', yaw: -0.85 },
        { x: 88.0, z: 76.0, roadId: 'wagon_road_silverwatch', roadTier: 'wagon_road', yaw: 0.65 },
        { x: -72.0, z: -38.0, roadId: 'country_lane_west_pass', roadTier: 'country_lane', yaw: -1.25 },
      ];
      for (const fb of fallbackPts) {
        candidates.push({
          ...fb,
          tangent: { x: Math.sin(fb.yaw), z: Math.cos(fb.yaw) },
          shoulderSide: 1,
          shoulderOffsetM: 2.4,
        });
      }
    }
    return candidates;
  }

  _resolveNearestHostileIntel(wx, wz) {
    if (typeof this.macroGraph?.getHostileFactionDomains === 'function') {
      const doms = this.macroGraph.getHostileFactionDomains();
      if (doms.length > 0) {
        let nearestDom = doms[0];
        let bestDist = Infinity;
        for (let i = 0; i < doms.length; i++) {
          const d = Math.hypot(wx - doms[i].x, wz - doms[i].z);
          if (d < bestDist) {
            bestDist = d;
            nearestDom = doms[i];
          }
        }
        const mappedId = MACRO_FACTION_TO_FAUNA_TERRITORY[nearestDom.factionId] || 'crimson_fang_goblin_territory';
        const facMeta = HOSTILE_FACTION_TERRITORIES[mappedId] || HOSTILE_FACTION_TERRITORIES.crimson_fang_goblin_territory;
        const dirEw = nearestDom.x >= wx ? '偏东' : '偏西';
        const dirNs = nearestDom.z <= wz ? '北面' : '南面';
        return {
          hostileFactionId: mappedId,
          territoryNameZh: nearestDom.nameZh || facMeta.nameZh,
          distanceMeters: Math.round(bestDist),
          directionHintZh: `${dirNs}${dirEw}约 ${Math.round(bestDist)} 米`,
          rumorTextZh: facMeta.warningRumorsZh,
          exclusiveThreatBeasts: [...facMeta.exclusiveSpecies],
        };
      }
    }

    let nearestFac = HOSTILE_FACTION_TERRITORIES.crimson_fang_goblin_territory;
    let bestDist = Infinity;
    let threatCenter = { x: -116, z: -92 };
    for (const fac of Object.values(HOSTILE_FACTION_TERRITORIES)) {
      for (let i = 0; i < fac.centers.length; i++) {
        const c = fac.centers[i];
        const d = Math.hypot(wx - c.x, wz - c.z);
        if (d < bestDist) {
          bestDist = d;
          nearestFac = fac;
          threatCenter = c;
        }
      }
    }
    const dirEw = threatCenter.x >= wx ? '偏东' : '偏西';
    const dirNs = threatCenter.z <= wz ? '北面' : '南面';
    return {
      hostileFactionId: nearestFac.id,
      territoryNameZh: nearestFac.nameZh,
      distanceMeters: Math.round(bestDist),
      directionHintZh: `${dirNs}${dirEw}约 ${Math.round(bestDist)} 米`,
      rumorTextZh: nearestFac.warningRumorsZh,
      exclusiveThreatBeasts: [...nearestFac.exclusiveSpecies],
    };
  }

  _spawnRoadsideWorkingBeasts(startSeq = 1) {
    let seq = startSeq;
    const spots = this._findWagonAndCountryLaneShoulderPoints();
    const wagonSpots = spots.filter((s) => s.roadTier === 'wagon_road');
    const laneSpots = spots.filter((s) => s.roadTier === 'country_lane');
    const orderedPool = [];
    const maxLen = Math.max(wagonSpots.length, laneSpots.length);
    for (let i = 0; i < maxLen; i++) {
      if (wagonSpots[i]) orderedPool.push(wagonSpots[i]);
      if (laneSpots[i]) orderedPool.push(laneSpots[i]);
    }
    for (const s of spots) {
      if (!orderedPool.includes(s)) orderedPool.push(s);
    }

    const selected = [];
    for (let i = 0; i < orderedPool.length && selected.length < 4; i++) {
      const cand = orderedPool[i];
      if (selected.every((s) => Math.hypot(s.x - cand.x, s.z - cand.z) >= 85.0)) {
        selected.push(cand);
      }
    }
    while (selected.length < 4 && orderedPool.length > 0) {
      selected.push(orderedPool[selected.length % orderedPool.length]);
    }

    const peddlerNames = ['游方货郎老周', '金穗行脚商阿芸', '灰港驿道马夫巴伦', '晨曦乡道歇脚驿马'];
    for (let i = 0; i < selected.length; i++) {
      const sp = selected[i];
      const isPeddlerDonkey = i < 2;
      const intel = this._resolveNearestHostileIntel(sp.x, sp.z);
      const workingRole = isPeddlerDonkey ? 'wandering_peddler_pack_donkey' : 'waystation_relay_horse';
      const seedBase = isPeddlerDonkey ? 900101 + i * 17 : 800201 + i * 19;

      const ent = this._registerEntity({
        uid: `fauna_${seq++}_${isPeddlerDonkey ? 'road_peddler_donkey' : 'road_relay_horse'}`,
        creatureId: isPeddlerDonkey ? 'meadow_donkey' : 'wild_mustang_herd',
        biomeId: 'windmill_terraced_fields',
        workingRole,
        roadId: sp.roadId,
        roadTier: sp.roadTier,
        roadTangent: sp.tangent,
        roadShoulderSide: sp.shoulderSide ?? 1,
        roadShoulderOffsetM: sp.shoulderOffsetM ?? 2.4,
        peddlerNameZh: peddlerNames[i],
        hasCargoPanniers: isPeddlerDonkey,
        isRelayHorse: !isPeddlerDonkey,
        banditIntel: intel,
        homeX: sp.x,
        homeZ: sp.z,
        variantSeed: seedBase,
      });
      ent.yaw = sp.yaw ?? Math.atan2(sp.tangent?.x ?? 0, sp.tangent?.z ?? 1);

      this.roadsideWorkingBeasts.push({
        entityUid: ent.uid,
        creatureId: ent.creatureId,
        workingRole,
        peddlerNameZh: peddlerNames[i],
        roadId: ent.roadId,
        roadTier: ent.roadTier,
        roadTangent: { ...(sp.tangent || { x: 0, z: 1 }) },
        x: ent.x,
        y: ent.y,
        z: ent.z,
        banditIntel: intel,
        tradeCatalog: [
          { itemId: 'crisp_mountain_carrot', nameZh: '农庄脆甜胡萝卜', priceGold: 6, stock: 8, purposeZh: '投喂驯服野马、毛驴与牦牛' },
          { itemId: 'wild_acorn_and_apple', nameZh: '蜜渍红苹果袋', priceGold: 8, stock: 6, purposeZh: '旅途补给或亲近骏马草食兽' },
          { itemId: 'feed_prime_venison_jerky', nameZh: '霜岭精熏鹿肉干', priceGold: 18, stock: 5, purposeZh: '投喂驯服高崖野生狮鹫或猎隼' },
          { itemId: 'potion_roadside_healing_salve', nameZh: '行商跌打止血药膏', priceGold: 22, stock: 4, purposeZh: '恢复 2d4+2 生命值' },
        ],
      });
    }
    return seq;
  }

  _pickWeightedProfile(list) {
    let total = 0;
    for (let i = 0; i < list.length; i++) total += list[i].weight;
    let roll = this.rng.next() * total;
    for (let i = 0; i < list.length; i++) {
      roll -= list[i].weight;
      if (roll <= 0) return list[i];
    }
    return list[0] || null;
  }

  _registerEntity(cfg) {
    const lootMeta = FAUNA_LOOT_AND_INGREDIENT_TABLE[cfg.creatureId] || {};
    const sculptDef = CreatureSculptFactory.getSculptDefinition(cfg.archetypeId || cfg.creatureId);
    const spatial = getCreatureSpatialProfile({
      archetypeId: cfg.archetypeId,
      creatureId: cfg.creatureId,
      scaleClass: cfg.scaleClass,
      variantSeed: cfg.variantSeed || 1,
    });
    const isBehemoth = Boolean(spatial.isBehemothTier);
    const baseStats = sculptDef?.combatStats || { maxHp: 16, ac: 13, speed: 9.0, xpReward: 50 };
    const hpMult =
      spatial.scaleClass === 'colossal_apex'
        ? 4.2
        : spatial.scaleClass === 'huge_behemoth'
          ? 2.8
          : spatial.scaleClass === 'alpha_elite'
            ? 1.75
            : 1.0;
    const stats = {
      ...baseStats,
      maxHp: Math.round((baseStats.maxHp || 24) * hpMult),
      ac: (baseStats.ac || 13) + (isBehemoth ? 2 : 0),
    };
    const temperament =
      lootMeta.temperament ||
      (isBehemoth ? 'hostile_patrol' : 'skittish_herbivore');
    const radius = isBehemoth
      ? Math.max(resolveFaunaCapsuleRadius(cfg.creatureId), spatial.capsuleRadius)
      : resolveFaunaCapsuleRadius(cfg.creatureId);
    const allowCentralGorge = String(cfg.uid || '').startsWith('fauna_gorge_');
    const isMarineDolphin = Boolean(cfg.isMarineDolphin || cfg.creatureId === 'offshore_leaping_dolphin');
    const isMarineMegafauna = Boolean(
      cfg.isMarineMegafauna ||
      cfg.creatureId === 'baleen_whale' ||
      cfg.creatureId === 'giant_sea_turtle'
    );

    let safeHomeX = Number(cfg.homeX ?? 0);
    let safeHomeZ = Number(cfg.homeZ ?? 0);
    let safeHomeY = Number(cfg.homeY ?? 6.0);
    let safeWaterY = Number(cfg.waterY ?? WATER_LEVEL_Y);
    let isSurfaceSwimmer = Boolean(
      cfg.isSurfaceSwimmer ||
      cfg.creatureId === 'river_mallard' ||
      cfg.creatureId === 'mallard_duck' ||
      cfg.creatureId === 'lake_black_swan'
    );
    let figRx = Number(cfg.figure8RadiusX || 2.4);
    let figRz = Number(cfg.figure8RadiusZ || 1.4);
    let figOrbitYaw = Number(cfg.figure8OrbitYaw || 0);

    if (isMarineDolphin || isMarineMegafauna) {
      const marine = this._resolveMarineOceanWaterPoint(safeHomeX, safeHomeZ, radius, {
        minDepthM: cfg.creatureId === 'baleen_whale' ? 2.15 : isMarineMegafauna ? 1.35 : 1.15,
      });
      safeHomeX = marine.x;
      safeHomeZ = marine.z;
      safeWaterY = marine.waterY;
      safeHomeY = marine.y;
      figOrbitYaw = marine.orbitYaw;
      figRx = marine.safeRadiusX;
      figRz = marine.safeRadiusZ;
    } else if (temperament === 'aquatic_school') {
      const deep = this._resolveDeepWaterChannelPoint(safeHomeX, safeHomeZ, radius, {
        minDepthM: 0.54,
        desiredRx: figRx,
        desiredRz: figRz,
        preferredYaw: figOrbitYaw,
        allowCentralGorge,
      });
      safeHomeX = deep.x;
      safeHomeZ = deep.z;
      safeWaterY = deep.waterY;
      safeHomeY = deep.waterY - UNDERWATER_FISH_DEPTH_M;
      figOrbitYaw = deep.orbitYaw;
      figRx = Math.min(figRx, deep.safeRadiusX);
      figRz = Math.min(figRz, deep.safeRadiusZ);
    } else if (isSurfaceSwimmer) {
      const surf = this._resolveSurfaceWaterPoint(safeHomeX, safeHomeZ, radius, {
        allowCentralGorge,
      });
      safeHomeX = surf.x;
      safeHomeZ = surf.z;
      safeWaterY = surf.waterY;
      safeHomeY = surf.waterY;
    } else if (isBehemoth && !cfg.skipLairAutoCreate && !cfg.lairId) {
      const autoArenaR = clamp(
        Number(cfg.arenaRadius || spatial.requiredArenaRadius || 22.0),
        BEHEMOTH_LAIR_MIN_RADIUS_M,
        BEHEMOTH_LAIR_MAX_RADIUS_M
      );
      const site = this._resolveOpenBehemothLairSite(safeHomeX, safeHomeZ, autoArenaR);
      const lairType = this._inferLairStyleForEntity(cfg.biomeId || site.naturalBiomeId, spatial, cfg.lairType);
      const autoLair = {
        id: `auto_lair_${this.behemothLairs.length + 1}_${cfg.creatureId}`,
        nameZh: BEHEMOTH_LAIR_STYLES[lairType].nameZh,
        lairType,
        biomeId: cfg.biomeId || site.naturalBiomeId,
        creatureId: cfg.creatureId,
        archetypeId: spatial.archetypeId,
        scaleClass: spatial.scaleClass,
        x: site.x,
        y: site.y,
        z: site.z,
        reliefM: site.relief,
        arenaRadius: Number(autoArenaR.toFixed(2)),
        orientationYaw: this.rng.range(0, Math.PI * 2),
        ownerEntityUid: cfg.uid,
        lairGroup: null,
      };
      this.behemothLairs.push(autoLair);
      this.behemothLairById.set(autoLair.id, autoLair);
      cfg.lairId = autoLair.id;
      cfg.arenaRadius = autoLair.arenaRadius;
      safeHomeX = site.x;
      safeHomeY = site.y;
      safeHomeZ = site.z;
    } else if (cfg.isAerialSoarer) {
      const tsAir = this.sampleTerrainState(safeHomeX, safeHomeZ);
      if (this._isLavaHazardAt(tsAir) || this.isPositionBlocked(safeHomeX, safeHomeZ, radius)) {
        const safeAir = this._resolveSafeTerrestrialPoint(safeHomeX, safeHomeZ, radius, {
          allowCentralGorge,
          allowCoastalBeachSand: cfg.creatureId === 'coastal_seagull',
          ignoreEntities: true,
        });
        safeHomeX = safeAir.x;
        safeHomeZ = safeAir.z;
      }
      const verifiedAirTs = this.sampleTerrainState(safeHomeX, safeHomeZ);
      safeWaterY = verifiedAirTs.waterY;
      safeHomeY = Math.max(verifiedAirTs.walkableY, verifiedAirTs.waterY) + Number(cfg.soarAltitudeAgl || 4.8);
    } else {
      const allowCoastalBeachSand = Boolean(
        cfg.allowCoastalBeachSand ||
        cfg.creatureId === 'beach_sand_crab' ||
        cfg.creatureId === 'coastal_sea_turtle' ||
        cfg.creatureId === 'coral_giant_hermit_crab' ||
        cfg.creatureId === 'coastal_pelican' ||
        cfg.creatureId === 'dune_fennec_fox' ||
        cfg.creatureId === 'harbor_seal' ||
        cfg.creatureId === 'seagull'
      );
      const allowShallowWade =
        !allowCoastalBeachSand && SHALLOW_SHOAL_WADING_SPECIES_SET.has(cfg.creatureId);
      const allowedTerrains = cfg.workingRole
        ? null
        : cfg.expectedMacroTerrain
          ? [cfg.expectedMacroTerrain]
          : ALLOWED_TERRAINS_BY_SPECIES[cfg.creatureId] || null;
      const safeLand = this._resolveSafeTerrestrialPoint(safeHomeX, safeHomeZ, radius, {
        creatureId: cfg.creatureId,
        allowCentralGorge,
        allowShallowWade,
        allowCoastalBeachSand,
        allowedTerrains,
        requiredFactionId: cfg.hostileFactionId || null,
        maxSlope:
          cfg.creatureId === 'highland_ibex' ||
          cfg.creatureId === 'wild_cliff_griffon' ||
          cfg.creatureId === 'snow_leopard' ||
          cfg.creatureId === 'alpine_marmot'
            ? 0.85
            : isBehemoth
              ? 0.35
              : MAX_FAUNA_SPAWN_SLOPE_DELTA_M,
        baseAngle: (Number(cfg.variantSeed || 1) % 360) * (Math.PI / 180),
      });
      safeHomeX = safeLand.x;
      safeHomeY = safeLand.y;
      safeHomeZ = safeLand.z;
      safeWaterY = safeLand.waterY;
    }

    const seedBucket = Math.abs(Number(cfg.variantSeed) || 1);
    const seedAngle = ((seedBucket * 137) % 360) * (Math.PI / 180);
    let initRoamX = safeHomeX;
    let initRoamZ = safeHomeZ;

    let initialState = 'graze';
    if (cfg.workingRole) {
      initialState = 'road_shoulder_walk';
    } else if (temperament === 'aquatic_school') {
      initialState = 'figure8_swim';
    } else if (isSurfaceSwimmer) {
      initialState = seedBucket % 3 === 0 ? 'swim_dabble' : 'swim';
    } else if (temperament === 'ambush_predator') {
      initialState = 'disguise';
    } else if (cfg.forceCliffOverlook) {
      initialState = 'overlook';
    } else if (
      temperament === 'bouncy_curious_monster' ||
      temperament === 'elusive_metal_slime' ||
      lootMeta.ecologicalRole === 'jrpg_slime'
    ) {
      if (seedBucket % 2 === 0) {
        initialState = 'slime_patrol';
        initRoamX = safeHomeX + Math.cos(seedAngle) * 2.8;
        initRoamZ = safeHomeZ + Math.sin(seedAngle) * 2.8;
      } else {
        initialState = 'slime_breathe';
      }
    } else if (temperament === 'territorial_crustacean') {
      initialState = 'crab_patrol';
      initRoamX = safeHomeX + Math.cos(seedAngle) * 2.4;
      initRoamZ = safeHomeZ + Math.sin(seedAngle) * 2.4;
    } else if (temperament === 'hostile_patrol') {
      initialState = 'territory_patrol';
      initRoamX = safeHomeX + Math.cos(seedAngle) * 3.4;
      initRoamZ = safeHomeZ + Math.sin(seedAngle) * 3.4;
    } else if (cfg.creatureId === 'red_fox') {
      if (seedBucket % 2 === 0) {
        initialState = 'fox_pounce';
      } else {
        initialState = 'roam';
        initRoamX = safeHomeX + Math.cos(seedAngle) * 3.2;
        initRoamZ = safeHomeZ + Math.sin(seedAngle) * 3.2;
      }
    } else if (cfg.creatureId === 'river_beaver') {
      initialState = seedBucket % 2 === 0 ? 'gnaw_wood' : 'roam';
    } else if (cfg.creatureId === 'alpine_marmot' && (cfg.herdRole === 'alpha_leader' || seedBucket % 2 === 0)) {
      initialState = 'sentry_stand';
    } else if (cfg.creatureId === 'white_heron' || cfg.creatureId === 'snow_crane') {
      initialState = seedBucket % 2 === 0 ? 'wade_strike' : 'idle';
    } else if (cfg.herdRole === 'alpha_leader') {
      initialState = cfg.creatureId === 'alpine_marmot' ? 'sentry_stand' : 'graze_lookout';
    } else if (
      cfg.creatureId === 'red_stag' ||
      cfg.creatureId === 'forest_doe' ||
      cfg.creatureId === 'highland_ibex'
    ) {
      initialState = seedBucket % 3 === 0 ? 'graze_lookout' : 'graze';
    }

    const rawTimer = this.rng.range(1.8, 6.5);
    const staggeredTimer = 0.85 + (rawTimer - 1.8) * 0.68;

    const geneticPhenotype = resolveCreatureGeneticPhenotype(cfg.creatureId, cfg.variantSeed || 1, {
      overrideOverallScale: cfg.geneticScaleOverride,
      coatMorphIndex: cfg.coatMorphIndex,
      hasCargoPanniers: Boolean(cfg.hasCargoPanniers),
    });
    const verifiedTs = this.sampleTerrainState(safeHomeX, safeHomeZ);
    const resolvedMacroTerrain = verifiedTs.macroTerrain || cfg.expectedMacroTerrain || 'hills';
    const resolvedHostileFaction =
      cfg.hostileFactionId || lootMeta.hostileFactionId || verifiedTs.hostileFactionId || null;

    if (cfg.isAerialSoarer) {
      initialState = 'soar';
      safeHomeY = Math.max(verifiedTs.walkableY, verifiedTs.waterY) + Number(cfg.soarAltitudeAgl || 4.8);
    }

    const entity = {
      uid: cfg.uid,
      creatureId: cfg.creatureId,
      archetypeId: cfg.archetypeId || spatial.archetypeId,
      scaleClass: spatial.scaleClass,
      geneticPhenotype,
      coatMorphId: geneticPhenotype.coatMorphId,
      coatLabelZh: geneticPhenotype.coatLabelZh,
      geneticScale: geneticPhenotype.overallScale,
      macroTerrain: resolvedMacroTerrain,
      hostileFactionId: resolvedHostileFaction,
      enclaveId: cfg.enclaveId || null,
      habitatDenId: cfg.habitatDenId || null,
      herdId: cfg.herdId || null,
      herdRole: cfg.herdRole || null,
      herdLeaderUid: cfg.herdLeaderUid || null,
      motherUid: cfg.motherUid || null,
      formationSlotOffset: cfg.formationSlotOffset || null,
      workingRole: cfg.workingRole || null,
      roadId: cfg.roadId || null,
      roadTier: cfg.roadTier || null,
      roadTangent: cfg.roadTangent ? { ...cfg.roadTangent } : { x: 0, z: 1 },
      roadShoulderSide: Number(cfg.roadShoulderSide ?? 1),
      roadShoulderOffsetM: Number(cfg.roadShoulderOffsetM ?? 2.4),
      roadTravelDir: 1,
      roadWalkTimer: this.rng.range(6.5, 11.5),
      roadRestTimer: 0,
      peddlerNameZh: cfg.peddlerNameZh || null,
      hasCargoPanniers: Boolean(cfg.hasCargoPanniers || geneticPhenotype.hasCargoPanniers),
      isRelayHorse: Boolean(cfg.isRelayHorse),
      banditIntel: cfg.banditIntel || null,
      isAerialSoarer: Boolean(cfg.isAerialSoarer),
      soarAltitudeAgl: Number(cfg.soarAltitudeAgl || 4.8),
      soarOrbitRadius: Number(cfg.soarOrbitRadius || this.rng.range(4.2, 7.6)),
      soarAngularSpeed: Number(cfg.soarAngularSpeed || this.rng.range(0.42, 0.68)),
      soarTheta: this.rng.range(0, Math.PI * 2),
      isMarineDolphin,
      isMarineMegafauna,
      fiveTierClass: resolveFiveTierSizeClassForSpecies(cfg.creatureId)?.id || null,
      birdFlightOffsetAgl: 0,
      squirrelClimbOffsetY: 0,
      whaleCyclePhase: (Number(cfg.variantSeed || 1) % 19) * 0.9,
      wolfHowlCooldown: 4.5 + (Number(cfg.variantSeed || 1) % 7),
      allowCoastalBeachSand: Boolean(
        cfg.allowCoastalBeachSand ||
        cfg.creatureId === 'beach_sand_crab' ||
        cfg.creatureId === 'coastal_sea_turtle' ||
        cfg.creatureId === 'coral_giant_hermit_crab' ||
        cfg.creatureId === 'coastal_pelican' ||
        cfg.creatureId === 'dune_fennec_fox' ||
        cfg.creatureId === 'harbor_seal' ||
        cfg.creatureId === 'seagull'
      ),
      isTamed: false,
      useArchetypeRig: Boolean(cfg.useArchetypeRig),
      archetypeOptions: cfg.useArchetypeRig
        ? {
            scaleClass: spatial.scaleClass,
            variantSeed: cfg.variantSeed || 1,
            affix: cfg.affix,
            crownMutation: cfg.crownMutation,
            dorsalMutation: cfg.dorsalMutation,
            tailMutation: cfg.tailMutation,
          }
        : null,
      spatialProfile: spatial,
      requiredArenaRadius: Number(cfg.arenaRadius || spatial.requiredArenaRadius),
      lairId: cfg.lairId || null,
      isBehemoth,
      nameZh: lootMeta.nameZh || sculptDef?.name || cfg.creatureId,
      biomeId: cfg.biomeId || 'emerald_druid_grove',
      ecologicalRole: isBehemoth ? 'apex_predator' : (lootMeta.ecologicalRole || 'herbivore'),
      temperament,
      radius,
      capsuleRadius: radius,
      allowCentralGorge,
      homeX: safeHomeX,
      homeY: safeHomeY,
      homeZ: safeHomeZ,
      baseHomeX: safeHomeX,
      baseHomeY: safeHomeY,
      baseHomeZ: safeHomeZ,
      baseSoarAltitudeAgl: Number(cfg.soarAltitudeAgl || 4.8),
      baseSoarOrbitRadius: Number(cfg.soarOrbitRadius || this.rng.range(4.2, 7.6)),
      drinkingAnchor: null,
      ecologyBehavior: null,
      ecologyPhaseId: 'midday_meadow_graze',
      predatorTargetUid: null,
      predatorHuntTimer: 0,
      predatorHuntCooldown: 0,
      x: safeHomeX,
      y: safeHomeY,
      z: safeHomeZ,
      vx: 0,
      vz: 0,
      yaw: this.rng.range(0, Math.PI * 2),
      pitch: 0,
      waterY: safeWaterY,
      isSurfaceSwimmer,
      forceCliffOverlook: Boolean(cfg.forceCliffOverlook),
      fishingSpotId: cfg.fishingSpotId || null,
      figure8RadiusX: figRx,
      figure8RadiusZ: figRz,
      figure8Speed: cfg.figure8Speed || 0.62,
      figure8OrbitYaw: figOrbitYaw,
      figure8Theta: cfg.figure8Theta || 0,
      variantSeed: cfg.variantSeed || 1,
      hp: stats.maxHp,
      maxHp: stats.maxHp,
      ac: stats.ac,
      alive: true,
      pacifiedTimer: 0,
      hiddenClueRevealed: false,
      aiState: initialState,
      animState: this._mapAiToRigAnimState(initialState, cfg.creatureId),
      stateTimer: staggeredTimer,
      roamTargetX: initRoamX,
      roamTargetZ: initRoamZ,
      rigGroup: null,
    };

    this._clampSingleEntityVerticalAndSlope(entity, 0.16);
    this.entities.push(entity);
    this.entityById.set(entity.uid, entity);
    return entity;
  }

  _mapAiToRigAnimState(aiState, creatureId) {
    if (aiState === 'dead') return 'dead';
    const FIVE_TIER_DIRECT_ANIM_STATES = new Set([
      'tiny_perch_peck',
      'tiny_startled_fly_treetop',
      'wing_flap_ascend',
      'tiny_treetop_perch',
      'squirrel_hold_pinecone',
      'squirrel_climb_trunk',
      'frog_shore_hop',
      'frog_plop_shallow_dive',
      'crab_sideways_scuttle',
      'crab_sand_burrow',
      'hedgehog_curl_ball',
      'duck_upend_dabble',
      'chicken_scratch_peck',
      'herd_ears_up_alert',
      'herd_stampede_flee',
      'wolf_fan_flank_stalk',
      'wolf_pack_howl',
      'bear_stream_swipe_fish',
      'bear_tree_back_scratch',
      'bear_rear_warning_growl',
      'ox_lie_ruminate_swish_tail',
      'whale_breach_ascend',
      'whale_surface_spout',
      'whale_fluke_slap_dive',
    ]);
    if (FIVE_TIER_DIRECT_ANIM_STATES.has(aiState)) return aiState;
    if (aiState === 'whale_deep_cruise') return 'swim';
    if (aiState === 'soar' || aiState === 'glide' || aiState === 'flock_soar') return 'soar';
    if (aiState === 'figure8_swim' || aiState === 'swim' || aiState === 'pod_swim') return 'swim';
    if (aiState === 'swim_dabble') return 'swim_dabble';
    if (aiState === 'wade_strike') return 'wade_strike';
    if (aiState === 'sentry_stand') return 'sentry_stand';
    if (aiState === 'defensive_circle') return 'defensive_circle';
    if (aiState === 'gnaw_wood' || aiState === 'dam_build_gnaw') return 'gnaw_wood';
    if (aiState === 'wing_spread') return 'wing_spread';
    if (aiState === 'morning_river_drink') return 'graze';
    if (aiState === 'night_roost_rest' || aiState === 'weather_shelter_huddle') return 'idle';
    if (aiState === 'beach_haul_out' || aiState === 'dam_patrol_walk' || aiState === 'predator_stalk') return 'walk';
    if (aiState === 'beach_bask_nest') return 'idle';
    if (aiState === 'predator_chase') return 'attack';
    if (aiState === 'predator_alert') return 'alert';
    if (aiState === 'nocturnal_active_forage') {
      return creatureId === 'forest_badger' || creatureId === 'truffle_wild_boar' ? 'forage' : 'walk';
    }
    if (aiState === 'graze_lookout') return creatureId === 'alpine_marmot' ? 'sentry_stand' : 'graze_lookout';
    if (aiState === 'fox_pounce') return 'fox_pounce';
    if (aiState === 'slime_breathe') return 'slime_breathe';
    if (aiState === 'disguise') return 'disguise';
    if (aiState === 'ambush_chomp' || aiState === 'attack') return 'attack';
    if (aiState === 'startled_flee') return 'startled_flee';
    if (aiState === 'alert') return 'alert';
    if (aiState === 'pacified') return 'pacified';
    if (aiState === 'overlook') return 'overlook';
    if (aiState === 'graze') {
      if (creatureId === 'river_beaver') return 'gnaw_wood';
      if (creatureId === 'wild_boar' || creatureId === 'truffle_wild_boar' || creatureId === 'forest_badger') {
        return 'forage';
      }
      return 'graze';
    }
    if (aiState === 'slime_patrol') return 'slime_hop';
    if (aiState === 'crab_patrol') return 'crab_walk';
    if (
      aiState === 'roam' ||
      aiState === 'herd_roam' ||
      aiState === 'road_shoulder_walk' ||
      aiState === 'territory_patrol'
    ) {
      if (creatureId === 'snow_hare' || creatureId === 'wild_hare' || creatureId === 'horned_almiraj_rabbit') return 'hop';
      if (creatureId === 'red_fox') return 'fox_hop';
      return 'walk';
    }
    if (aiState === 'mandrake_buried_crown' || aiState === 'dormant_cursed_armor_vigil') {
      return 'idle';
    }
    return 'idle';
  }

  /* --------------------------------------------------------------------------
   * Spatial Streaming of 3D Micro-Voxel Rigs
   * ------------------------------------------------------------------------ */

  materializeAllRigs() {
    for (let i = 0; i < this.behemothLairs.length; i++) {
      this._ensureLairGroup(this.behemothLairs[i]);
    }
    for (let i = 0; i < this.entities.length; i++) {
      this._ensureEntityRig(this.entities[i]);
    }
    for (let i = 0; i < this.nocturnalAmbientClusters.length; i++) {
      this._ensureNocturnalClusterGroup(this.nocturnalAmbientClusters[i]);
    }
    return this.entities.length;
  }

  _ensureEntityRig(entity) {
    if (entity.rigGroup) return entity.rigGroup;
    const rig =
      entity.useArchetypeRig && entity.archetypeId
        ? buildProceduralMonsterFromArchetype(entity.archetypeId, {
            ...(entity.archetypeOptions || {}),
            materials: this.materials,
            variantSeed: entity.variantSeed,
            scaleClass: entity.scaleClass,
          })
        : ISEKAI_V18_SPECIES_ID_SET.has(entity.creatureId)
          ? buildIsekaiMonsterSculpt3D(entity.creatureId, {
              materials: this.materials,
              variantSeed: entity.variantSeed,
              subspeciesId: entity.coatMorphId,
              scaleClass: entity.scaleClass,
              scaleOverride: entity.geneticPhenotype?.overallScale,
            })
          : CreatureSculptFactory.buildCreature(entity.creatureId, this.materials, entity.variantSeed, {
              scaleClass: entity.scaleClass,
              hasCargoPanniers: entity.hasCargoPanniers,
              isRelayHorse: entity.isRelayHorse,
              overrideOverallScale: entity.geneticPhenotype?.overallScale,
            });
    if (entity.geneticPhenotype && !entity.useArchetypeRig) {
      rig.scale.set(
        entity.geneticPhenotype.girthScale,
        entity.geneticPhenotype.heightScale,
        entity.geneticPhenotype.lengthScale
      );
      rig.userData.geneticPhenotype = entity.geneticPhenotype;
    }
    rig.rotation.order = 'YXZ';
    rig.position.set(entity.x, entity.y, entity.z);
    rig.rotation.y = entity.yaw;
    rig.rotation.x = entity.pitch || 0;
    rig.userData.faunaUid = entity.uid;
    rig.userData.biomeId = entity.biomeId;
    rig.userData.ecologicalRole = entity.ecologicalRole;
    rig.userData.lairId = entity.lairId;
    rig.userData.scaleClass = entity.scaleClass;
    rig.userData.herdId = entity.herdId;
    rig.userData.herdRole = entity.herdRole;
    if (rig.userData.displayNameZh && entity.useArchetypeRig) {
      entity.nameZh = rig.userData.displayNameZh;
    }
    entity.rigGroup = rig;
    this.rootGroup.add(rig);
    return rig;
  }

  _unloadEntityRig(entity) {
    if (!entity.rigGroup) return;
    this.rootGroup.remove(entity.rigGroup);
    entity.rigGroup = null;
  }

  _ensureNocturnalClusterGroup(node) {
    if (!node || node.group) return node?.group || null;
    const assets = _getSharedNocturnalVoxelAssets();
    if (node.kind === 'valley_firefly_swarm') {
      const swarmGrp = new THREE.Group();
      swarmGrp.name = node.id;
      const motes = [];
      for (let m = 0; m < 7; m++) {
        const mote = new THREE.Mesh(assets.moteGeom, assets.fireflyMat);
        const ang = (m / 7) * Math.PI * 2;
        mote.position.set(Math.cos(ang) * 1.15, 0.9 + (m % 3) * 0.35, Math.sin(ang) * 1.15);
        swarmGrp.add(mote);
        motes.push(mote);
      }
      swarmGrp.position.set(node.x, node.y, node.z);
      swarmGrp.visible = Boolean(node.active);
      this.nocturnalAmbientGroup.add(swarmGrp);
      node.group = swarmGrp;
      node.motes = motes;
      return swarmGrp;
    }
    const owlGrp = new THREE.Group();
    owlGrp.name = node.id;
    const torso = new THREE.Mesh(assets.owlTorsoGeom, assets.owlBodyMat);
    torso.position.set(0, 0.17, 0);
    const wingL = new THREE.Mesh(assets.owlWingGeom, assets.owlBodyMat);
    wingL.position.set(-0.28, 0.22, 0);
    const wingR = new THREE.Mesh(assets.owlWingGeom, assets.owlBodyMat);
    wingR.position.set(0.28, 0.22, 0);
    const eyeL = new THREE.Mesh(assets.owlEyeGeom, assets.owlEyeMat);
    eyeL.position.set(-0.06, 0.28, 0.13);
    const eyeR = new THREE.Mesh(assets.owlEyeGeom, assets.owlEyeMat);
    eyeR.position.set(0.06, 0.28, 0.13);
    owlGrp.add(torso, wingL, wingR, eyeL, eyeR);
    owlGrp.position.set(node.x, node.y, node.z);
    owlGrp.visible = Boolean(node.active);
    this.nocturnalAmbientGroup.add(owlGrp);
    node.group = owlGrp;
    node.wingL = wingL;
    node.wingR = wingR;
    return owlGrp;
  }

  _unloadNocturnalClusterGroup(node) {
    if (!node || !node.group) return;
    if (node.group.parent) {
      node.group.parent.remove(node.group);
    }
    node.group = null;
    node.motes = null;
    node.wingL = null;
    node.wingR = null;
  }

  _streamRigsAroundFocus(fx, fz) {
    const loadSq = this.streamLoadRadius * this.streamLoadRadius;
    const unloadSq = this.streamUnloadRadius * this.streamUnloadRadius;
    const lairLoadR = this.streamLoadRadius + 16.0;
    const lairUnloadR = this.streamUnloadRadius + 24.0;
    const lairLoadSq = lairLoadR * lairLoadR;
    const lairUnloadSq = lairUnloadR * lairUnloadR;

    for (let i = 0; i < this.behemothLairs.length; i++) {
      const lair = this.behemothLairs[i];
      const dx = lair.x - fx;
      const dz = lair.z - fz;
      const dSq = dx * dx + dz * dz;
      if (!lair.lairGroup && dSq <= lairLoadSq) {
        this._ensureLairGroup(lair);
      } else if (lair.lairGroup && !this.materializeAllOnBoot && dSq > lairUnloadSq) {
        this._unloadLairGroup(lair);
      }
    }

    for (let i = 0; i < this.entities.length; i++) {
      const e = this.entities[i];
      const eLoadSq = e.isBehemoth ? lairLoadSq : loadSq;
      const eUnloadSq = e.isBehemoth ? lairUnloadSq : unloadSq;
      const dx = e.x - fx;
      const dz = e.z - fz;
      const dSq = dx * dx + dz * dz;
      if (!e.rigGroup && dSq <= eLoadSq) {
        this._ensureEntityRig(e);
      } else if (e.rigGroup && !this.materializeAllOnBoot && dSq > eUnloadSq) {
        this._unloadEntityRig(e);
      }
    }

    for (let i = 0; i < this.nocturnalAmbientClusters.length; i++) {
      const node = this.nocturnalAmbientClusters[i];
      const dx = node.homeX - fx;
      const dz = node.homeZ - fz;
      const dSq = dx * dx + dz * dz;
      if (!node.group && dSq <= loadSq) {
        this._ensureNocturnalClusterGroup(node);
      } else if (node.group && !this.materializeAllOnBoot && dSq > unloadSq) {
        this._unloadNocturnalClusterGroup(node);
      }
    }
  }

  /* --------------------------------------------------------------------------
   * 60-FPS Frame Update: Cohesive Boids Herds, Road-Tangent Working Beasts & Capsule Separation
   * ------------------------------------------------------------------------ */

  _initNocturnalFireflyAndWoodlandOwlClusters() {
    this.nocturnalAmbientClusters = [];
    while (this.nocturnalAmbientGroup.children.length > 0) {
      this.nocturnalAmbientGroup.remove(this.nocturnalAmbientGroup.children[0]);
    }

    const fireflySeeds = [
      { id: 'firefly_grove_stream_1', nameZh: '翠环溪谷萤火虫群', x: 48, z: 32 },
      { id: 'firefly_oak_hollow_2', nameZh: '古橡幽谷萤火虫群', x: -54, z: 36 },
      { id: 'firefly_mirror_reed_3', nameZh: '镜湖芦苇萤火虫群', x: -92, z: 276 },
      { id: 'firefly_druid_spring_4', nameZh: '德鲁伊圣泉萤火虫群', x: 534, z: 116 },
      { id: 'firefly_mistfen_5', nameZh: '草泽睡莲萤火虫群', x: -334, z: 424 },
      { id: 'firefly_beaver_bend_6', nameZh: '河狸木坝浅湾萤火虫群', x: -12, z: 52 },
    ];

    for (let i = 0; i < fireflySeeds.length; i++) {
      const seedPt = fireflySeeds[i];
      const safe = this._resolveSafeTerrestrialPoint(seedPt.x, seedPt.z, 0.5, { ignoreEntities: true });
      this.nocturnalAmbientClusters.push({
        id: seedPt.id,
        kind: 'valley_firefly_swarm',
        nameZh: seedPt.nameZh,
        homeX: safe.x,
        homeY: safe.y,
        homeZ: safe.z,
        x: safe.x,
        y: safe.y,
        z: safe.z,
        active: false,
        group: null,
        motes: null,
      });
    }

    const owlSeeds = [
      { id: 'woodland_owl_oak_1', nameZh: '古橡林间夜巡猫头鹰', x: -46, z: 48 },
      { id: 'woodland_owl_druid_2', nameZh: '翠环秘林夜巡猫头鹰', x: 546, z: 126 },
      { id: 'woodland_owl_hills_3', nameZh: '丘陵松林夜巡猫头鹰', x: 64, z: 28 },
      { id: 'woodland_owl_abbey_4', nameZh: '幽谷林缘夜巡猫头鹰', x: -148, z: 224 },
    ];

    for (let i = 0; i < owlSeeds.length; i++) {
      const os = owlSeeds[i];
      const safe = this._resolveSafeTerrestrialPoint(os.x, os.z, 0.55, { ignoreEntities: true });
      this.nocturnalAmbientClusters.push({
        id: os.id,
        kind: 'woodland_night_owl',
        nameZh: os.nameZh,
        homeX: safe.x,
        homeY: safe.y,
        homeZ: safe.z,
        x: safe.x,
        y: safe.y + 3.6,
        z: safe.z,
        orbitTheta: i * 1.57,
        active: false,
        group: null,
        wingL: null,
        wingR: null,
      });
    }
  }

  _updateNocturnalFirefliesAndOwls(dt) {
    const periodId = _resolveEcologyPeriodId(this._hourOfDay);
    const isNightOrDusk = periodId === 'dusk' || periodId === 'deep_night';
    const rainHidesFireflies = this._weatherInfo.isPrecipitation;

    for (let i = 0; i < this.nocturnalAmbientClusters.length; i++) {
      const node = this.nocturnalAmbientClusters[i];
      if (node.kind === 'valley_firefly_swarm') {
        const active = isNightOrDusk && !rainHidesFireflies;
        node.active = active;
        if (node.group) {
          node.group.visible = active;
          if (active && node.motes) {
            for (let m = 0; m < node.motes.length; m++) {
              const mote = node.motes[m];
              const ph = this._elapsed * 1.85 + m * 0.92 + i;
              mote.position.x = Math.cos(ph * 0.7) * (1.1 + (m % 3) * 0.35);
              mote.position.y = 0.85 + Math.sin(ph * 1.3) * 0.38 + (m % 2) * 0.25;
              mote.position.z = Math.sin(ph * 0.8) * (1.1 + (m % 2) * 0.4);
            }
          }
        }
      } else if (node.kind === 'woodland_night_owl') {
        const active = isNightOrDusk && !this._weatherInfo.isStorm;
        node.active = active;
        if (active) {
          node.orbitTheta += dt * 0.54;
          const rx = 5.8;
          const rz = 4.4;
          node.x = node.homeX + Math.cos(node.orbitTheta) * rx;
          node.z = node.homeZ + Math.sin(node.orbitTheta) * rz;
          if (node.group) {
            const ts = this.sampleTerrainState(node.x, node.z);
            node.y = Math.max(ts.walkableY, ts.waterY) + 3.6 + Math.sin(this._elapsed * 1.6 + i) * 0.28;
            node.group.position.set(node.x, node.y, node.z);
            node.group.rotation.y = Math.atan2(-Math.sin(node.orbitTheta) * rx, Math.cos(node.orbitTheta) * rz);
            const flap = Math.sin(this._elapsed * 5.2 + i) * 0.26;
            if (node.wingL) node.wingL.rotation.z = flap;
            if (node.wingR) node.wingR.rotation.z = -flap;
          }
        }
        if (node.group) {
          node.group.visible = active;
        }
      }
    }
  }

  _resolveSafeShorelineDrinkingPoint(originX, originZ, entityLike) {
    const candidateWaterSources = [];
    for (let i = 0; i < this.fishingSpots.length; i++) {
      const sp = this.fishingSpots[i];
      const d = Math.hypot(sp.x - originX, sp.z - originZ);
      if (d <= 125.0) {
        candidateWaterSources.push({ x: sp.x, z: sp.z, d });
      }
    }
    const rSegs = this.macroGraph?.riverSegments || [];
    for (let i = 0; i < rSegs.length; i += 2) {
      const seg = rSegs[i];
      const mx = (seg.ax + seg.bx) * 0.5;
      const mz = (seg.az + seg.bz) * 0.5;
      const d = Math.hypot(mx - originX, mz - originZ);
      if (d <= 125.0) {
        candidateWaterSources.push({ x: mx, z: mz, d });
      }
    }
    const lakes = this.macroGraph?.lakes || [];
    for (let i = 0; i < lakes.length; i++) {
      const lk = lakes[i];
      const d = Math.hypot(lk.x - originX, lk.z - originZ);
      if (d <= 145.0) {
        candidateWaterSources.push({ x: lk.x, z: lk.z, d });
      }
    }
    candidateWaterSources.sort((a, b) => a.d - b.d);

    const checkDryDrinkFootprint = (bx, bz) => {
      if (!this._canEntityOccupy(entityLike, bx, bz)) return null;
      const ts = this.sampleTerrainState(bx, bz);
      if (ts.isWater || ts.isOcean || this._isLavaHazardAt(ts) || ts.walkableY < SEA_LEVEL_Y) return null;
      const pad = Math.max(0.75, (entityLike.radius || 0.65) + 0.35);
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (let k = 0; k < dirs.length; k++) {
        const nTs = this.sampleTerrainState(bx + dirs[k][0] * pad, bz + dirs[k][1] * pad);
        if (nTs.isWater || nTs.isOcean || this._isLavaHazardAt(nTs)) return null;
      }
      return ts;
    };

    for (let i = 0; i < Math.min(6, candidateWaterSources.length); i++) {
      const ws = candidateWaterSources[i];
      const baseAng = Math.atan2(originZ - ws.z, originX - ws.x);
      for (let dist = 2.4; dist <= 11.5; dist += 1.15) {
        for (const angOff of [0, 0.35, -0.35, 0.75, -0.75]) {
          const ang = baseAng + angOff;
          const bx = ws.x + Math.cos(ang) * dist;
          const bz = ws.z + Math.sin(ang) * dist;
          const okTs = checkDryDrinkFootprint(bx, bz);
          if (okTs) {
            return {
              x: Number(bx.toFixed(2)),
              y: Number(okTs.walkableY.toFixed(2)),
              z: Number(bz.toFixed(2)),
              waterLookYaw: Math.atan2(ws.x - bx, ws.z - bz),
              isAuthenticRiparianBank: true,
            };
          }
        }
      }
    }

    // High-altitude plateau / snowfield fallback: safe dry dew-spring hollow near home pasture (0 water risk)
    for (let step = 0; step < 12; step++) {
      const ang = (step / 12) * Math.PI * 2;
      const bx = originX + Math.cos(ang) * 7.5;
      const bz = originZ + Math.sin(ang) * 7.5;
      const okTs = checkDryDrinkFootprint(bx, bz);
      if (okTs) {
        return {
          x: Number(bx.toFixed(2)),
          y: Number(okTs.walkableY.toFixed(2)),
          z: Number(bz.toFixed(2)),
          waterLookYaw: ang,
          isAuthenticRiparianBank: false,
        };
      }
    }
    return {
      x: originX,
      y: entityLike.baseHomeY || entityLike.y || 6.0,
      z: originZ,
      waterLookYaw: entityLike.yaw || 0,
      isAuthenticRiparianBank: false,
    };
  }

  _resolveDenOrRoostAnchorFor(owner) {
    if (owner.habitatDenId && this.habitatDenById.has(owner.habitatDenId)) {
      const den = this.habitatDenById.get(owner.habitatDenId);
      return { x: den.x, z: den.z };
    }
    if (owner.enclaveId && this.neutralEnclaveById.has(owner.enclaveId)) {
      const enc = this.neutralEnclaveById.get(owner.enclaveId);
      return { x: enc.x, z: enc.z };
    }
    return { x: owner.baseHomeX ?? owner.homeX, z: owner.baseHomeZ ?? owner.homeZ };
  }

  setEcologyClockAndWeather(hourOfDay = 12.0, weatherState = this._weatherState) {
    this._hourOfDay = normalizeEcologyHour(hourOfDay);
    this._weatherInfo = normalizeEcologyWeather(weatherState);
    this._weatherState = this._weatherInfo.weatherId;
    this._updateNocturnalFirefliesAndOwls(0.016);
    return this.evaluateEcologySnapshot(this._hourOfDay, this._weatherState);
  }

  evaluateEcologySnapshot(hourOfDay = this._hourOfDay, weatherState = this._weatherState) {
    const h = normalizeEcologyHour(hourOfDay);
    const w = normalizeEcologyWeather(weatherState);
    const byPhase = Object.create(null);
    let drinkingCount = 0;
    let roostingCount = 0;
    let nocturnalActiveCount = 0;
    let weatherShelteredCount = 0;
    let eclipseAndMidnightEliteActiveCount = 0;

    for (let i = 0; i < this.entities.length; i++) {
      const e = this.entities[i];
      if (!e.alive) continue;
      const ev = evaluateFaunaDailyEcologyBehavior(e, h, w.weatherId);
      byPhase[ev.ecologyPhaseId] = (byPhase[ev.ecologyPhaseId] || 0) + 1;
      if (ev.prefersShorelineDrink || e.aiState === 'morning_river_drink') drinkingCount++;
      if (ev.prefersDenRoost || e.aiState === 'night_roost_rest') roostingCount++;
      if (
        ev.ecologyPhaseId === 'nocturnal_active_forage' ||
        ev.ecologyPhaseId === 'eclipse_dullahan_vanguard_march' ||
        ev.ecologyPhaseId === 'forbidden_grimoire_arcane_vigil'
      ) {
        nocturnalActiveCount++;
      }
      if (ev.anomalyActive) {
        eclipseAndMidnightEliteActiveCount++;
      }
      if (ev.prefersWeatherShelter) weatherShelteredCount++;
    }

    const activeFireflySwarms = this.nocturnalAmbientClusters.filter((c) => c.kind === 'valley_firefly_swarm' && c.active).length;
    const activeWoodlandOwls = this.nocturnalAmbientClusters.filter((c) => c.kind === 'woodland_night_owl' && c.active).length;

    return {
      hourOfDay: h,
      periodId: _resolveEcologyPeriodId(h),
      weatherState: w.weatherId,
      v18WeatherProfileId: w.v18ProfileId,
      isPrecipitation: w.isPrecipitation,
      isEclipseMiasma: w.isEclipseMiasma,
      isManaAuroraTide: w.isManaAuroraTide,
      drinkingCount,
      roostingCount,
      nocturnalActiveCount,
      eclipseAndMidnightEliteActiveCount,
      weatherShelteredCount,
      activeFireflySwarms,
      activeWoodlandOwls,
      activeFoodChainCount: this.activeFoodChainInteractions.length,
      totalFoodChainEventsTriggered: this._foodChainHistoryCount,
      byPhase,
    };
  }

  getNocturnalAmbientClusters() {
    return this.nocturnalAmbientClusters.map((c) => ({
      id: c.id,
      kind: c.kind,
      nameZh: c.nameZh,
      active: c.active,
      x: Number(c.x.toFixed(2)),
      y: Number(c.y.toFixed(2)),
      z: Number(c.z.toFixed(2)),
    }));
  }

  getFoodChainInteractions() {
    return this.activeFoodChainInteractions.map((fc) => ({ ...fc }));
  }

  _updateFoodChainPredatorPreyStep(dt, threatsOut) {
    const PREDATOR_DETECT_M = 36.0;
    const PREDATOR_CHASE_M = 17.5;
    const newInteractions = [];

    for (let i = 0; i < this.entities.length; i++) {
      const pred = this.entities[i];
      if (!pred.alive || pred.isTamed || pred.pacifiedTimer > 0) continue;
      const preyList = PREDATOR_PREY_FOOD_CHAIN_MATRIX[pred.creatureId];
      if (!preyList) continue;

      if (pred.predatorHuntCooldown > 0) {
        pred.predatorHuntCooldown = Math.max(0, pred.predatorHuntCooldown - dt);
        pred.predatorTargetUid = null;
        continue;
      }

      let bestPrey = null;
      let bestDist = PREDATOR_DETECT_M;
      for (let j = 0; j < this.entities.length; j++) {
        if (i === j) continue;
        const cand = this.entities[j];
        if (!cand.alive || cand.isTamed) continue;
        if (!preyList.includes(cand.creatureId)) continue;
        const d = Math.hypot(cand.x - pred.x, cand.z - pred.z);
        if (d <= bestDist) {
          bestDist = d;
          bestPrey = cand;
        }
      }

      if (!bestPrey) {
        pred.predatorTargetUid = null;
        pred.predatorHuntTimer = 0;
        continue;
      }

      if (pred.predatorTargetUid !== bestPrey.uid) {
        pred.predatorTargetUid = bestPrey.uid;
        pred.predatorHuntTimer = 4.2;
        this._foodChainHistoryCount++;
      } else {
        pred.predatorHuntTimer -= dt;
      }

      const mode = bestDist <= PREDATOR_CHASE_M ? 'predator_chase' : 'predator_stalk';
      // Broadcast predator position as ecological threat so prey herds stampede or lock musk-ox horn shield!
      threatsOut.push({
        x: pred.x,
        z: pred.z,
        isCombat: true,
        isPredatorThreat: true,
        predatorUid: pred.uid,
        predatorSpecies: pred.creatureId,
      });

      newInteractions.push({
        predatorUid: pred.uid,
        predatorSpecies: pred.creatureId,
        preyUid: bestPrey.uid,
        preySpecies: bestPrey.creatureId,
        preyHerdId: bestPrey.herdId || null,
        distanceM: Number(bestDist.toFixed(2)),
        interactionState:
          bestPrey.creatureId === 'frost_musk_ox'
            ? 'musk_ox_horn_phalanx_vs_predator'
            : mode,
      });

      if (pred.predatorHuntTimer <= 0 || bestDist <= 3.1) {
        pred.predatorHuntCooldown = 14.0;
        pred.predatorTargetUid = null;
        pred.predatorHuntTimer = 0;
      }
    }

    this.activeFoodChainInteractions = newInteractions;
  }

  update(dtSeconds = 0.016, context = null) {
    const dt = clamp(Number(dtSeconds) || 0.016, 0.001, 0.1);
    this._elapsed += dt;

    if (context && typeof context === 'object') {
      const inHour = context.hourOfDay ?? context.timeOfDay ?? context.worldHour;
      const inWeather = context.weatherState ?? context.weather ?? context.weatherId;
      if (inHour !== undefined && inHour !== null) {
        this._hourOfDay = normalizeEcologyHour(inHour);
      }
      if (inWeather !== undefined && inWeather !== null) {
        this._weatherInfo = normalizeEcologyWeather(inWeather);
        this._weatherState = this._weatherInfo.weatherId;
      }
    }

    if (context?.focusPos) {
      this._focusPos.x = Number(context.focusPos.x) || 0;
      this._focusPos.z = Number(context.focusPos.z) || 0;
    } else if (context?.playerPos) {
      this._focusPos.x = Number(context.playerPos.x) || 0;
      this._focusPos.z = Number(context.playerPos.z) || 0;
    }
    if (Array.isArray(context?.sailingVessels)) {
      this._activeSailingVessels = context.sailingVessels;
    } else if (context?.activeShip) {
      this._activeSailingVessels = [context.activeShip];
    }

    this._streamRigsAroundFocus(this._focusPos.x, this._focusPos.z);
    this._updateNocturnalFirefliesAndOwls(dt);

    const threats = this._collectProximitySources(context);
    this._updateFoodChainPredatorPreyStep(dt, threats);

    // 1A. Advance Cohesive Social Herds & Flocks (with 24-hour Shoreline Drinking, Den Homing & Weather Huddle)
    const herdControlledUids = this._updateSocialHerdsStep(dt, threats);

    // 1B. Advance Individual & Road-Tangent Working Beasts
    for (let i = 0; i < this.entities.length; i++) {
      const e = this.entities[i];
      if (!e.alive) {
        if (e.rigGroup) {
          CreatureSculptFactory.animateCreature(e.creatureId, e.rigGroup, 'dead', this._elapsed, dt);
        }
        continue;
      }

      if (e.pacifiedTimer > 0) {
        e.pacifiedTimer = Math.max(0, e.pacifiedTimer - dt);
      }

      const eco = evaluateFaunaDailyEcologyBehavior(e, this._hourOfDay, this._weatherState);
      e.ecologyBehavior = eco;
      e.ecologyPhaseId = eco.ecologyPhaseId;

      if (herdControlledUids.has(e.uid)) {
        continue;
      }

      if (e.workingRole) {
        this._updateRoadsideWorkingBeast(e, dt);
      } else if (this._updateFiveTierIndividualBehavior(e, dt, threats)) {
        // Handled by V19 R2-04 5-Tier Ecological Behavior State Machine
      } else if (e.isAerialSoarer && !e.isTamed && e.pacifiedTimer <= 0) {
        const bound = this.worldBoundM;
        if (eco.ecologyPhaseId === 'cliff_eyrie_night_roost') {
          const roost = this._resolveDenOrRoostAnchorFor(e);
          e.x += (clamp(roost.x, -bound, bound) - e.x) * Math.min(1, dt * 2.2);
          e.z += (clamp(roost.z, -bound, bound) - e.z) * Math.min(1, dt * 2.2);
          e.soarAltitudeAgl = 0.65;
          e.aiState = 'night_roost_rest';
          e.animState = 'idle';
        } else {
          const orbitR = e.baseSoarOrbitRadius * (eco.roamRadiusMultiplier || 1.0);
          e.soarAltitudeAgl = Math.max(2.6, e.baseSoarAltitudeAgl + (eco.soarAltitudeBoostM || 0));
          e.soarTheta += dt * e.soarAngularSpeed * (eco.speedMultiplier || 1.0);
          const ox = Math.cos(e.soarTheta) * orbitR;
          const oz = Math.sin(e.soarTheta) * orbitR;
          e.x = clamp(e.baseHomeX + ox, -bound, bound);
          e.z = clamp(e.baseHomeZ + oz, -bound, bound);
          const tx = -Math.sin(e.soarTheta);
          const tz = Math.cos(e.soarTheta);
          e.yaw = Math.atan2(tx, tz);
          e.aiState = 'soar';
          e.animState = 'soar';
        }
      } else if (e.temperament === 'aquatic_school') {
        this._updateFigure8UnderwaterFish(e, dt, threats);
      } else if (e.temperament === 'ambush_predator') {
        this._updateAmbushMimic(e, dt, threats);
      } else if (e.creatureId === 'screaming_mandrake' && !e.isMandrakeUprooted) {
        e.aiState = 'mandrake_buried_crown';
        e.animState = 'idle';
      } else if (e.creatureId === 'barometz_plant_lamb') {
        e.aiState = 'idle';
        e.animState = 'idle';
      } else if (e.temperament === 'eclipse_nocturnal_elite' && !eco.anomalyActive) {
        e.aiState = 'dormant_cursed_armor_vigil';
        e.animState = 'idle';
      } else if (
        e.temperament === 'skittish_herbivore' ||
        e.temperament === 'skittish_waterfowl' ||
        e.temperament === 'cliff_herbivore' ||
        e.temperament === 'gentle_colossus'
      ) {
        this._updateHerbivoreOrWaterfowl(e, dt, threats);
      } else {
        this._updatePatrolMonsterOrForager(e, dt, threats);
      }
    }

    // 2. O(N) Spatial-Hash Grid Pairwise Capsule Separation (rA + rB)
    this._resolveSpatialGridCapsuleSeparation();

    // 3. Exact Ground Foot Clamping, Underwater/Ocean Depth Invariant & Quadruped Slope Pitch
    for (let i = 0; i < this.entities.length; i++) {
      const e = this.entities[i];
      if (!e.alive) continue;
      this._clampSingleEntityVerticalAndSlope(e, dt);

      if (e.rigGroup) {
        e.rigGroup.rotation.order = 'YXZ';
        e.rigGroup.position.set(e.x, e.y, e.z);
        e.rigGroup.rotation.y = e.yaw;
        e.rigGroup.rotation.x = e.pitch;
        CreatureSculptFactory.animateCreature(e.creatureId, e.rigGroup, e.animState, this._elapsed, dt);
        // Half-bury unharvested Screaming Mandrake tuber body visually so only serrated emerald crown leaves poke out of soil!
        if (e.creatureId === 'screaming_mandrake' && e.rigGroup.children[0]) {
          if (!e.isMandrakeUprooted) {
            e.rigGroup.children[0].position.y = -0.32;
          }
        }
        // Stepped micro-voxel water splash crown for shoreline frog (< 3.0m footstep plop dive)
        if (e.creatureId === 'frog') {
          if ((e.frogSplashTimer || 0) > 0) {
            if (!e.rigGroup.userData.microVoxelSplashCrown) {
              const splash = buildMicroVoxelWaterSplashCrown3D();
              e.rigGroup.add(splash);
              e.rigGroup.userData.microVoxelSplashCrown = splash;
            }
            const splash = e.rigGroup.userData.microVoxelSplashCrown;
            splash.visible = true;
            const prog = clamp(1.0 - e.frogSplashTimer / 0.85, 0, 1);
            const sc = 0.55 + prog * 0.90;
            splash.scale.set(sc, Math.max(0.25, 1.18 - prog * 0.72), sc);
            splash.position.set(0, 0.02, 0.16);
          } else if (e.rigGroup.userData.microVoxelSplashCrown) {
            e.rigGroup.userData.microVoxelSplashCrown.visible = false;
          }
        }
      }
    }

    this.activeCrossSpeciesEcologyReport = evaluateCrossSpeciesEcologicalInteractions({
      dtSec: dt,
      elapsedSec: this._elapsed,
      hourOfDay: this._hourOfDay,
      weatherState: this._weatherState,
      isPrecipitation: this._weatherInfo.isPrecipitation,
      playerPos: context?.playerPos || this._focusPos,
      wildEntities: this.entities,
      smallCritters: context?.smallCritters || [],
      guardianCats: context?.guardianCats || [],
      ratPacks: context?.ratPacks || [],
      beehives: context?.beehives || [],
      cropPlots: context?.cropPlots || [],
      flowerPatches: context?.flowerPatches || [],
      granaryOrRestaurantStorages: context?.granaryOrRestaurantStorages || [],
      sailingVessels: this._activeSailingVessels,
      fireflyClusters: this.nocturnalAmbientClusters.filter((n) => n.kind === 'valley_firefly_swarm'),
      nightOwls: this.nocturnalAmbientClusters.filter((n) => n.kind === 'woodland_night_owl'),
    });

    for (let i = 0; i < this.roadsideWorkingBeasts.length; i++) {
      const rec = this.roadsideWorkingBeasts[i];
      const ent = this.entityById.get(rec.entityUid);
      if (ent) {
        rec.x = ent.x;
        rec.y = ent.y;
        rec.z = ent.z;
      }
    }

    this._enforceWorldDirectorPatrolExclusion();
  }

  _updateSocialHerdsStep(dt, threats) {
    const controlled = new Set();
    const bound = this.worldBoundM;

    for (let hIdx = 0; hIdx < this.socialHerds.length; hIdx++) {
      const herd = this.socialHerds[hIdx];
      const activeMembers = [];
      for (let m = 0; m < herd.memberUids.length; m++) {
        const ent = this.entityById.get(herd.memberUids[m]);
        if (!ent || !ent.alive) continue;
        if (ent.isTamed || ent.pacifiedTimer > 0) continue;
        activeMembers.push(ent);
      }
      if (activeMembers.length === 0) continue;

      let alpha = this.entityById.get(herd.alphaUid);
      if (!alpha || !alpha.alive || alpha.isTamed || alpha.pacifiedTimer > 0) {
        alpha = activeMembers[0];
        herd.alphaUid = alpha.uid;
      }
      let mother = this.entityById.get(herd.motherUid);
      if (!mother || !mother.alive || mother.isTamed || mother.pacifiedTimer > 0) {
        mother = alpha;
      }

      for (let i = 0; i < activeMembers.length; i++) {
        controlled.add(activeMembers[i].uid);
      }

      if (herd.isAerialFlock) {
        herd.orbitTheta += dt * 0.36;
        const rx = herd.roamRadiusM;
        const rz = herd.roamRadiusM * 0.58;
        const leaderX = clamp(herd.homeX + Math.sin(herd.orbitTheta) * rx, -bound, bound);
        const leaderZ = clamp(herd.homeZ + Math.sin(herd.orbitTheta * 2.0) * rz * 0.5, -bound, bound);
        const dLx = Math.cos(herd.orbitTheta) * rx;
        const dLz = Math.cos(herd.orbitTheta * 2.0) * rz;
        herd.headingYaw = Math.atan2(dLx, dLz);

        const sinY = Math.sin(herd.headingYaw);
        const cosY = Math.cos(herd.headingYaw);
        const rightX = cosY;
        const rightZ = -sinY;

        for (let i = 0; i < activeMembers.length; i++) {
          const e = activeMembers[i];
          const slot = e.formationSlotOffset || { along: -i * 2.0, lateral: (i % 2 === 0 ? 1 : -1) * 1.8, altDelta: 0 };
          const targetX = clamp(leaderX + sinY * slot.along + rightX * slot.lateral, -bound, bound);
          const targetZ = clamp(leaderZ + cosY * slot.along + rightZ * slot.lateral, -bound, bound);
          e.x += (targetX - e.x) * Math.min(1, dt * 4.5);
          e.z += (targetZ - e.z) * Math.min(1, dt * 4.5);
          e.yaw += wrapAngle(herd.headingYaw - e.yaw) * Math.min(1, dt * 6.5);
          e.aiState = 'soar';
          e.animState = 'soar';
        }
        continue;
      }

      if (herd.isMarinePod) {
        herd.orbitTheta += dt * 0.42;
        const rx = herd.roamRadiusM;
        const rz = herd.roamRadiusM * 0.62;
        const rawLx = herd.homeX + Math.sin(herd.orbitTheta) * rx;
        const rawLz = herd.homeZ + Math.cos(herd.orbitTheta) * rz;
        const dLx = Math.cos(herd.orbitTheta) * rx;
        const dLz = -Math.sin(herd.orbitTheta) * rz;
        herd.headingYaw = Math.atan2(dLx, dLz);

        const sinY = Math.sin(herd.headingYaw);
        const cosY = Math.cos(herd.headingYaw);
        const rightX = cosY;
        const rightZ = -sinY;

        for (let i = 0; i < activeMembers.length; i++) {
          const e = activeMembers[i];
          const slot = e.formationSlotOffset || { along: 0, lateral: 0 };
          const candX = clamp(rawLx + sinY * slot.along + rightX * slot.lateral, -bound, bound);
          const candZ = clamp(rawLz + cosY * slot.along + rightZ * slot.lateral, -bound, bound);
          if (this._canEntityOccupy(e, candX, candZ)) {
            e.x += (candX - e.x) * Math.min(1, dt * 3.8);
            e.z += (candZ - e.z) * Math.min(1, dt * 3.8);
          }
          e.figure8Theta = herd.orbitTheta - i * 0.55;
          e.yaw += wrapAngle(herd.headingYaw - e.yaw) * Math.min(1, dt * 6.0);
          e.aiState = 'figure8_swim';
          e.animState = 'swim';
        }
        continue;
      }

      let nearestHerdThreat = null;
      if (!herd.isHostilePack) {
        for (let i = 0; i < activeMembers.length; i++) {
          const near = this._findNearestThreat(activeMembers[i], threats);
          if (near && (!nearestHerdThreat || near.dist < nearestHerdThreat.dist)) {
            nearestHerdThreat = near;
          }
        }
      }

      const startleDist = nearestHerdThreat?.threat?.isCombat
        ? STARTLE_FLEE_RADIUS_M + 3.0
        : STARTLE_FLEE_RADIUS_M;

      const phalanxTriggerDist = nearestHerdThreat?.threat?.isPredatorThreat ? Math.max(28.5, startleDist + 6.5) : startleDist + 6.5;
      const triggerPhalanxNow = herd.isDefensiveCircleHerd && nearestHerdThreat && nearestHerdThreat.dist < phalanxTriggerDist;
      const holdActivePhalanx = herd.isDefensiveCircleHerd && herd.herdState === 'defensive_circle' && herd.stateTimer > 0;
      if (triggerPhalanxNow || holdActivePhalanx) {
        // Musk-ox herd forms & holds outward-facing circular horn-shield phalanx around calf at centroid!
        herd.herdState = 'defensive_circle';
        if (triggerPhalanxNow) {
          herd.stateTimer = 4.5;
        } else {
          herd.stateTimer -= dt;
        }
        const ringAdults = activeMembers.filter((m) => m.herdRole !== 'juvenile_offspring');
        const calves = activeMembers.filter((m) => m.herdRole === 'juvenile_offspring');
        const ringR = 2.6;
        for (let i = 0; i < calves.length; i++) {
          const calf = calves[i];
          const toCenterX = herd.homeX - calf.x;
          const toCenterZ = herd.homeZ - calf.z;
          if (Math.hypot(toCenterX, toCenterZ) > 0.35) {
            this._advanceEntityMovement(calf, clamp(toCenterX, -1.6, 1.6), clamp(toCenterZ, -1.6, 1.6), dt);
          }
          calf.aiState = 'alert';
          calf.animState = 'alert';
        }
        for (let i = 0; i < ringAdults.length; i++) {
          const ox = ringAdults[i];
          const ang = (i / Math.max(1, ringAdults.length)) * Math.PI * 2;
          const gx = herd.homeX + Math.sin(ang) * ringR;
          const gz = herd.homeZ + Math.cos(ang) * ringR;
          const dx = gx - ox.x;
          const dz = gz - ox.z;
          if (Math.hypot(dx, dz) > 0.3) {
            this._advanceEntityMovement(ox, clamp(dx * 1.8, -2.2, 2.2), clamp(dz * 1.8, -2.2, 2.2), dt);
          }
          ox.yaw += wrapAngle(ang - ox.yaw) * Math.min(1, dt * 8.0);
          ox.aiState = 'defensive_circle';
          ox.animState = 'defensive_circle';
        }
        continue;
      }

      const isWolfHowlHeard = Boolean(nearestHerdThreat?.threat?.isWolfHowl && nearestHerdThreat.dist < 28.0);
      const isRunningPlayerNear = Boolean(nearestHerdThreat?.threat?.isPlayerRunning && nearestHerdThreat.dist < 11.5);
      if (
        nearestHerdThreat &&
        (nearestHerdThreat.dist < startleDist || isWolfHowlHeard || isRunningPlayerNear) &&
        herd.herdState !== 'herd_stampede_flee' &&
        herd.herdState !== 'herd_ears_up_alert'
      ) {
        let cx = 0;
        let cz = 0;
        for (let i = 0; i < activeMembers.length; i++) {
          cx += activeMembers[i].x;
          cz += activeMembers[i].z;
        }
        cx /= activeMembers.length;
        cz /= activeMembers.length;

        let awayX = cx - nearestHerdThreat.threat.x;
        let awayZ = cz - nearestHerdThreat.threat.z;
        const aLen = Math.hypot(awayX, awayZ) || 1.0;
        awayX /= aLen;
        awayZ /= aLen;

        herd.collectiveVx = awayX;
        herd.collectiveVz = awayZ;
        herd.headingYaw = Math.atan2(awayX, awayZ);
        herd.herdState = 'herd_ears_up_alert';
        herd.stateTimer = 0.55;
      }

      if (herd.herdState === 'herd_ears_up_alert') {
        herd.stateTimer -= dt;
        const lookThreatX = nearestHerdThreat ? nearestHerdThreat.threat.x : herd.homeX;
        const lookThreatZ = nearestHerdThreat ? nearestHerdThreat.threat.z : herd.homeZ;
        for (let i = 0; i < activeMembers.length; i++) {
          const e = activeMembers[i];
          const lYaw = Math.atan2(lookThreatX - e.x, lookThreatZ - e.z);
          e.yaw += wrapAngle(lYaw - e.yaw) * Math.min(1, dt * 10.0);
          e.aiState = 'herd_ears_up_alert';
          e.animState = 'herd_ears_up_alert';
        }
        if (herd.stateTimer <= 0) {
          herd.herdState = 'herd_stampede_flee';
          herd.stateTimer = 2.8;
        }
        continue;
      }

      if (herd.herdState === 'herd_stampede_flee') {
        herd.stateTimer -= dt;
        const sinY = Math.sin(herd.headingYaw);
        const cosY = Math.cos(herd.headingYaw);
        const rightX = cosY;
        const rightZ = -sinY;

        this._advanceEntityMovement(
          alpha,
          herd.collectiveVx * herd.fleeSpeed,
          herd.collectiveVz * herd.fleeSpeed,
          dt
        );
        const isTier3Herd = FIVE_TIER_NATURAL_FAUNA_ID_SET.has(alpha.creatureId);
        alpha.aiState = isTier3Herd ? 'herd_stampede_flee' : 'startled_flee';
        alpha.animState = alpha.aiState;

        for (let i = 0; i < activeMembers.length; i++) {
          const e = activeMembers[i];
          if (e === alpha) continue;
          const anchorEnt = e.herdRole === 'juvenile_offspring' && mother ? mother : alpha;
          const slot =
            e.herdRole === 'juvenile_offspring'
              ? { along: -1.15, lateral: -1.25 }
              : e.formationSlotOffset || { along: -2.6, lateral: 1.5 };
          const goalX = anchorEnt.x + sinY * slot.along + rightX * slot.lateral;
          const goalZ = anchorEnt.z + cosY * slot.along + rightZ * slot.lateral;
          const toGoalX = goalX - e.x;
          const toGoalZ = goalZ - e.z;
          const vx = herd.collectiveVx * herd.fleeSpeed + clamp(toGoalX * 1.6, -2.4, 2.4);
          const vz = herd.collectiveVz * herd.fleeSpeed + clamp(toGoalZ * 1.6, -2.4, 2.4);
          this._advanceEntityMovement(e, vx, vz, dt);
          e.aiState = FIVE_TIER_NATURAL_FAUNA_ID_SET.has(e.creatureId) ? 'herd_stampede_flee' : 'startled_flee';
          e.animState = e.aiState;
        }

        const safeNow = !nearestHerdThreat || nearestHerdThreat.dist >= SAFE_CALM_RADIUS_M;
        if (herd.stateTimer <= 0 && safeNow) {
          herd.herdState = herd.isHostilePack ? 'pack_patrol' : 'herd_graze';
          herd.stateTimer = this.rng.range(3.4, 6.2);
          herd.homeX = alpha.x;
          herd.homeZ = alpha.z;
        }
        continue;
      }

      const herdEco = evaluateFaunaDailyEcologyBehavior(alpha, this._hourOfDay, this._weatherState);
      herd.ecologyPhaseId = herdEco.ecologyPhaseId;

      if (!herd.isHostilePack && herdEco.prefersShorelineDrink) {
        if (!herd.drinkingAnchor) {
          herd.drinkingAnchor = this._resolveSafeShorelineDrinkingPoint(herd.baseHomeX, herd.baseHomeZ, alpha);
        }
        herd.homeX = herd.drinkingAnchor.x;
        herd.homeZ = herd.drinkingAnchor.z;
        herd.roamTargetX = herd.drinkingAnchor.x;
        herd.roamTargetZ = herd.drinkingAnchor.z;
        const dDrink = Math.hypot(herd.drinkingAnchor.x - alpha.x, herd.drinkingAnchor.z - alpha.z);
        herd.herdState = dDrink <= 3.6 ? 'morning_river_drink' : 'herd_roam';
      } else if (!herd.isHostilePack && (herdEco.prefersDenRoost || herdEco.prefersWeatherShelter)) {
        const denPt = this._resolveDenOrRoostAnchorFor(herd);
        herd.homeX = denPt.x;
        herd.homeZ = denPt.z;
        herd.roamTargetX = denPt.x;
        herd.roamTargetZ = denPt.z;
        const dDen = Math.hypot(denPt.x - alpha.x, denPt.z - alpha.z);
        herd.herdState =
          dDen <= 3.4
            ? (herdEco.prefersWeatherShelter ? 'weather_leeward_shelter' : 'night_den_roost')
            : 'herd_roam';
      } else {
        herd.homeX = herd.baseHomeX;
        herd.homeZ = herd.baseHomeZ;
        if (
          herd.herdState === 'morning_river_drink' ||
          herd.herdState === 'night_den_roost' ||
          herd.herdState === 'weather_leeward_shelter'
        ) {
          herd.herdState = 'herd_roam';
          herd.stateTimer = 0;
        }
      }

      // If hostile predator pack alpha has an active food-chain prey target, steer pack in coordinated stalk/chase!
      let packPreyTarget = null;
      if (herd.isHostilePack && alpha.predatorTargetUid) {
        packPreyTarget = this.entityById.get(alpha.predatorTargetUid) || null;
      }

      if (herd.primarySpeciesId === 'gray_wolf') {
        alpha.wolfHowlCooldown = (alpha.wolfHowlCooldown ?? 5.0) - dt;
        if (alpha.wolfHowlCooldown <= 0 && herd.herdState !== 'wolf_pack_howl') {
          herd.herdState = 'wolf_pack_howl';
          herd.stateTimer = 1.6;
          alpha.wolfHowlCooldown = 14.5;
        }
        if (herd.herdState === 'wolf_pack_howl') {
          herd.stateTimer -= dt;
          for (let i = 0; i < activeMembers.length; i++) {
            activeMembers[i].aiState = 'wolf_pack_howl';
            activeMembers[i].animState = 'wolf_pack_howl';
          }
          if (herd.stateTimer <= 0) {
            herd.herdState = 'pack_patrol';
            herd.stateTimer = 3.2;
          }
          continue;
        }
        if (packPreyTarget && packPreyTarget.alive) {
          herd.herdState = 'wolf_fan_flank_stalk';
          const baseAng = Math.atan2(alpha.x - packPreyTarget.x, alpha.z - packPreyTarget.z);
          const dPrey = Math.hypot(packPreyTarget.x - alpha.x, packPreyTarget.z - alpha.z);
          const desiredR = Math.max(3.6, dPrey - herd.cruiseSpeed * 1.18 * dt);
          const fanAngles = [0.0, -0.733, 0.733, -1.15, 1.15];
          for (let i = 0; i < activeMembers.length; i++) {
            const w = activeMembers[i];
            const fanAng = baseAng + fanAngles[i % fanAngles.length];
            const gx = packPreyTarget.x + Math.sin(fanAng) * desiredR;
            const gz = packPreyTarget.z + Math.cos(fanAng) * desiredR;
            const dxW = gx - w.x;
            const dzW = gz - w.z;
            const distW = Math.hypot(dxW, dzW);
            if (distW > 0.35) {
              const spd = herd.cruiseSpeed * (i === 0 ? 1.08 : 1.24);
              this._advanceEntityMovement(w, (dxW / distW) * spd, (dzW / distW) * spd, dt);
            }
            const lookPreyYaw = Math.atan2(packPreyTarget.x - w.x, packPreyTarget.z - w.z);
            w.yaw += wrapAngle(lookPreyYaw - w.yaw) * Math.min(1, dt * 8.0);
            w.aiState = 'wolf_fan_flank_stalk';
            w.animState = 'wolf_fan_flank_stalk';
          }
          continue;
        }
      }

      if (packPreyTarget && packPreyTarget.alive) {
        herd.herdState = 'pack_predator_hunt';
        herd.roamTargetX = packPreyTarget.x;
        herd.roamTargetZ = packPreyTarget.z;
      } else if (
        herd.herdState !== 'morning_river_drink' &&
        herd.herdState !== 'night_den_roost' &&
        herd.herdState !== 'weather_leeward_shelter'
      ) {
        herd.stateTimer -= dt;
        if (herd.stateTimer <= 0) {
          if (herd.herdState === 'herd_roam' && !herd.isHostilePack) {
            herd.herdState = 'herd_graze';
            herd.stateTimer = this.rng.range(3.6, 6.8);
          } else {
            herd.herdState = herd.isHostilePack ? 'pack_patrol' : 'herd_roam';
            const ang = this.rng.range(0, Math.PI * 2);
            const effRoamR = herd.roamRadiusM * (herdEco.roamRadiusMultiplier || 1.0);
            const dist = this.rng.range(effRoamR * 0.45, effRoamR);
            const candX = clamp(herd.homeX + Math.cos(ang) * dist, -bound + 10, bound - 10);
            const candZ = clamp(herd.homeZ + Math.sin(ang) * dist, -bound + 10, bound - 10);
            if (this._canEntityOccupy(alpha, candX, candZ)) {
              herd.roamTargetX = candX;
              herd.roamTargetZ = candZ;
            } else {
              herd.roamTargetX = herd.homeX;
              herd.roamTargetZ = herd.homeZ;
            }
            herd.stateTimer = this.rng.range(4.2, 7.6);
          }
        }
      }

      let alphaMoving = false;
      let alphaVelX = 0;
      let alphaVelZ = 0;
      const effCruiseSpeed = herd.cruiseSpeed * (herdEco.speedMultiplier || 1.0);

      if (
        herd.herdState === 'herd_roam' ||
        herd.herdState === 'pack_patrol' ||
        herd.herdState === 'pack_predator_hunt'
      ) {
        const dx = herd.roamTargetX - alpha.x;
        const dz = herd.roamTargetZ - alpha.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.75) {
          alphaMoving = true;
          const huntMult = herd.herdState === 'pack_predator_hunt' ? (dist <= 16.0 ? 1.32 : 0.92) : 1.0;
          alphaVelX = (dx / dist) * effCruiseSpeed * huntMult;
          alphaVelZ = (dz / dist) * effCruiseSpeed * huntMult;
          this._advanceEntityMovement(alpha, alphaVelX, alphaVelZ, dt);
          herd.headingYaw = alpha.yaw;
          alpha.aiState =
            herd.herdState === 'pack_predator_hunt'
              ? (dist <= 16.0 ? 'predator_chase' : 'predator_stalk')
              : herd.isHostilePack
                ? 'territory_patrol'
                : 'roam';
          alpha.animState = this._mapAiToRigAnimState(alpha.aiState, alpha.creatureId);
        } else if (!herd.isHostilePack) {
          herd.herdState = 'herd_graze';
          herd.stateTimer = this.rng.range(3.2, 5.8);
        }
      }

      if (!alphaMoving) {
        if (herd.herdState === 'morning_river_drink') {
          if (herd.drinkingAnchor) {
            alpha.yaw += wrapAngle(herd.drinkingAnchor.waterLookYaw - alpha.yaw) * Math.min(1, dt * 4.0);
          }
          alpha.aiState = 'morning_river_drink';
        } else if (herd.herdState === 'night_den_roost') {
          alpha.aiState = 'night_roost_rest';
        } else if (herd.herdState === 'weather_leeward_shelter') {
          alpha.aiState = 'weather_shelter_huddle';
        } else {
          alpha.aiState = herd.isHostilePack ? 'idle' : (alpha.creatureId === 'alpine_marmot' ? 'sentry_stand' : 'graze_lookout');
        }
        alpha.animState = this._mapAiToRigAnimState(alpha.aiState, alpha.creatureId);
      }

      for (let i = 0; i < activeMembers.length; i++) {
        const e = activeMembers[i];
        if (e === alpha) continue;

        const isJuvenile = e.herdRole === 'juvenile_offspring';
        const anchorEnt = isJuvenile && mother && mother !== e ? mother : alpha;
        const aSin = Math.sin(anchorEnt.yaw);
        const aCos = Math.cos(anchorEnt.yaw);
        const aRightX = aCos;
        const aRightZ = -aSin;

        const slot = isJuvenile
          ? { along: -1.15, lateral: -1.25 }
          : e.formationSlotOffset || { along: -2.8, lateral: (i % 2 === 0 ? 1 : -1) * 1.7 };

        const slotX = anchorEnt.x + aSin * slot.along + aRightX * slot.lateral;
        const slotZ = anchorEnt.z + aCos * slot.along + aRightZ * slot.lateral;

        let sepX = 0;
        let sepZ = 0;
        for (let j = 0; j < activeMembers.length; j++) {
          const other = activeMembers[j];
          if (other === e) continue;
          const desiredGap = e.radius + other.radius + (isJuvenile && other === mother ? 0.25 : 0.65);
          const odx = e.x - other.x;
          const odz = e.z - other.z;
          const od = Math.hypot(odx, odz);
          if (od > 1e-4 && od < desiredGap) {
            const push = (desiredGap - od) / desiredGap;
            sepX += (odx / od) * push * 1.8;
            sepZ += (odz / od) * push * 1.8;
          }
        }

        const toSlotX = slotX - e.x;
        const toSlotZ = slotZ - e.z;
        const slotDist = Math.hypot(toSlotX, toSlotZ);
        const settleThreshold = alphaMoving ? 0.45 : isJuvenile ? 0.65 : 1.15;

        if (slotDist > settleThreshold || Math.hypot(sepX, sepZ) > 0.35) {
          const catchupFactor = clamp(slotDist * 0.75, 0.55, herd.cruiseSpeed * 1.22);
          const cohX = slotDist > 1e-4 ? (toSlotX / slotDist) * catchupFactor : 0;
          const cohZ = slotDist > 1e-4 ? (toSlotZ / slotDist) * catchupFactor : 0;
          const vx = cohX * 0.72 + alphaVelX * 0.48 + sepX;
          const vz = cohZ * 0.72 + alphaVelZ * 0.48 + sepZ;
          this._advanceEntityMovement(e, vx, vz, dt);
          e.aiState = herd.isHostilePack ? 'territory_patrol' : 'roam';
          e.animState = this._mapAiToRigAnimState(e.aiState, e.creatureId);
        } else {
          const naturalOffsetYaw = ((e.variantSeed % 7) - 3) * 0.09;
          const baseMemberYaw =
            herd.herdState === 'morning_river_drink' && herd.drinkingAnchor
              ? herd.drinkingAnchor.waterLookYaw
              : anchorEnt.yaw;
          e.yaw += wrapAngle(baseMemberYaw + naturalOffsetYaw - e.yaw) * Math.min(1, dt * 3.0);
          e.aiState =
            herd.herdState === 'morning_river_drink'
              ? 'morning_river_drink'
              : herd.herdState === 'night_den_roost'
                ? 'night_roost_rest'
                : herd.herdState === 'weather_leeward_shelter'
                  ? 'weather_shelter_huddle'
                  : herd.isHostilePack
                    ? 'idle'
                    : 'graze';
          e.animState = this._mapAiToRigAnimState(e.aiState, e.creatureId);
        }
      }
    }

    return controlled;
  }

  _updateRoadsideWorkingBeast(e, dt) {
    if (e.pacifiedTimer > 0) {
      e.aiState = 'pacified';
      e.animState = 'pacified';
      return;
    }

    if (e.roadRestTimer > 0) {
      e.roadRestTimer -= dt;
      e.aiState = 'graze';
      e.animState = 'graze';
      if (e.roadRestTimer <= 0) {
        e.roadWalkTimer = this.rng.range(7.0, 12.0);
      }
      return;
    }

    e.roadWalkTimer -= dt;
    if (e.roadWalkTimer <= 0) {
      e.roadRestTimer = this.rng.range(2.8, 4.8);
      e.aiState = 'graze';
      e.animState = 'graze';
      return;
    }

    const hasQueryRoad = typeof this.macroGraph?.queryRoadAt === 'function';
    let tx = Number(e.roadTangent?.x ?? 0);
    let tz = Number(e.roadTangent?.z ?? 1);
    let lateralCorrX = 0;
    let lateralCorrZ = 0;

    if (hasQueryRoad) {
      const rd = this.macroGraph.queryRoadAt(e.x, e.z);
      if (rd && (rd.onRoad || rd.nearShoulder) && rd.tangent) {
        tx = Number(rd.tangent.x);
        tz = Number(rd.tangent.z);
        e.roadTangent = { x: tx, z: tz };
        const nx = -tz;
        const nz = tx;
        const desiredLat = e.roadShoulderSide * (Number(rd.fullWidth || 3.6) * 0.5 + 0.55);
        const latErr = desiredLat - Number(rd.lateralOffsetM || 0);
        lateralCorrX = nx * clamp(latErr * 0.85, -0.65, 0.65);
        lateralCorrZ = nz * clamp(latErr * 0.85, -0.65, 0.65);
      }
    }

    const walkSpeed = e.isRelayHorse ? 1.52 : 1.24;
    const dirSign = e.roadTravelDir >= 0 ? 1 : -1;
    const vx = tx * dirSign * walkSpeed + lateralCorrX;
    const vz = tz * dirSign * walkSpeed + lateralCorrZ;

    const lookAheadX = e.x + tx * dirSign * 1.9;
    const lookAheadZ = e.z + tz * dirSign * 1.9;
    const distFromHome = Math.hypot(lookAheadX - e.homeX, lookAheadZ - e.homeZ);

    let roadContinues = distFromHome <= 38.0 && this._canEntityOccupy(e, lookAheadX, lookAheadZ);
    if (roadContinues && hasQueryRoad) {
      const rdAhead = this.macroGraph.queryRoadAt(lookAheadX, lookAheadZ);
      if ((!rdAhead.onRoad && !rdAhead.nearShoulder) || rdAhead.isBridge) {
        roadContinues = false;
      }
    }

    if (!roadContinues) {
      e.roadTravelDir = -dirSign;
      e.roadRestTimer = 1.6;
      e.aiState = 'graze';
      e.animState = 'graze';
      return;
    }

    this._advanceEntityMovement(e, vx, vz, dt);
    e.aiState = 'road_shoulder_walk';
    e.animState = 'walk';
  }

  _enforceWorldDirectorPatrolExclusion() {
    const squads = this.worldDirector?.factionSimulator?.patrolSquads;
    if (!Array.isArray(squads)) return;
    for (let i = 0; i < squads.length; i++) {
      const sq = squads[i];
      if (!sq.active) continue;
      const rad =
        String(sq.archetype || '').includes('caravan') ||
        String(sq.archetype || '').includes('freight') ||
        String(sq.archetype || '').includes('convoy')
          ? 1.65
          : 0.55;
      const hit = this.queryObstaclePenetration(sq.x, sq.z, rad);
      if (hit) {
        sq.x += hit.nx * (hit.penetration + 0.06);
        sq.z += hit.nz * (hit.penetration + 0.06);
        if (this.worldDirector && typeof this.worldDirector.getWalkableY === 'function') {
          sq.y = this.worldDirector.getWalkableY(sq.x, sq.z, sq.y);
        }
        const activeRec = this.worldDirector?.activePatrolRigs?.get?.(sq.id);
        if (activeRec?.leaderGroup) {
          activeRec.leaderGroup.position.set(sq.x, sq.y, sq.z);
        }
      }
    }
  }

  _canEntityOccupy(e, wx, wz) {
    const bound = this.worldBoundM;
    if (wx < -bound || wx > bound || wz < -bound || wz > bound) return false;
    if (
      !e.allowCentralGorge &&
      this.isInsideCentralBattlefieldExclusion(
        wx,
        wz,
        e.temperament === 'aquatic_school' || e.isSurfaceSwimmer
      )
    ) {
      return false;
    }
    if (this.isPositionBlocked(wx, wz, e.radius)) return false;
    if (!e.isBehemoth && this._isInsideHostileBehemothLair(wx, wz, e.creatureId)) return false;

    const ts = this.sampleTerrainState(wx, wz);
    if (this._isLavaHazardAt(ts)) return false;

    if (e.isMarineMegafauna || e.creatureId === 'baleen_whale' || e.creatureId === 'giant_sea_turtle') {
      return ts.isOcean && ts.waterDepth >= 1.25;
    }
    if (e.isMarineMegafauna || e.creatureId === 'baleen_whale' || e.creatureId === 'giant_sea_turtle') {
      let ts = this.sampleTerrainState(e.x, e.z);
      const minD = e.creatureId === 'baleen_whale' ? 1.85 : 1.20;
      if (!ts.isOcean || ts.waterDepth < minD) {
        const marine = this._resolveMarineOceanWaterPoint(e.homeX, e.homeZ, e.radius, {
          minDepthM: minD + 0.15,
          ignoreEntity: e,
        });
        e.homeX = marine.x;
        e.homeZ = marine.z;
        e.x = marine.x;
        e.z = marine.z;
        ts = this.sampleTerrainState(e.x, e.z);
      }
      const seaY = ts.seaLevel ?? SEA_LEVEL_Y;
      const wave = sampleMultiLayerWaterSurfaceAt(e.x, e.z, this._elapsed, {
        domain: 'ocean',
        baseSurfaceY: seaY,
        bedY: ts.height,
      });
      e.waterY = wave.surfaceY;
      if (e.creatureId === 'baleen_whale') {
        if (e.aiState === 'whale_breach_ascend') {
          e.y = wave.surfaceY - 0.35;
          e.pitch = -0.22;
        } else if (e.aiState === 'whale_surface_spout') {
          e.y = wave.surfaceY - 0.62;
          e.pitch = 0.0;
        } else if (e.aiState === 'whale_fluke_slap_dive') {
          e.y = wave.surfaceY - 0.85;
          e.pitch = 0.28;
        } else {
          e.y = wave.surfaceY - 1.38;
          e.pitch = Math.sin(this._elapsed * 0.9 + (e.variantSeed % 11)) * 0.06;
        }
      } else {
        e.y = wave.surfaceY - 0.34;
        e.pitch = Math.sin(this._elapsed * 1.1 + (e.variantSeed % 13)) * 0.07;
      }
      return;
    }

    if (e.isMarineDolphin || e.creatureId === 'offshore_leaping_dolphin') {
      return ts.isOcean && ts.waterDepth >= 1.05;
    }
    if (e.temperament === 'aquatic_school') {
      return ts.isWater && ts.waterDepth > MIN_FISH_WATER_DEPTH_M + 0.02;
    }
    if (e.isSurfaceSwimmer || e.creatureId === 'river_mallard' || e.creatureId === 'mallard_duck' || e.creatureId === 'lake_black_swan') {
      return ts.isWater && ts.waterDepth > 0.16;
    }
    if (e.isAerialSoarer && !e.isTamed && e.pacifiedTimer <= 0) {
      return true;
    }

    const allowCoastalBeachSand = Boolean(
      e.allowCoastalBeachSand || e.creatureId === 'beach_sand_crab' || e.creatureId === 'harbor_seal' || e.creatureId === 'seagull'
    );
    const allowShallowWade =
      !allowCoastalBeachSand && SHALLOW_SHOAL_WADING_SPECIES_SET.has(e.creatureId);

    if (
      !this._isTerrestrialSampleDryAndSafe(ts, {
        allowCoastalBeachSand,
        allowShallowWade,
        allowBridgeDeck: Boolean(e.workingRole),
      })
    ) {
      return false;
    }
    if (ts.slopeDelta4 > 0.78 && e.creatureId !== 'highland_ibex' && e.creatureId !== 'wild_cliff_griffon') {
      return false;
    }
    return true;
  }

  _estimateBlockingNormal(e, wx, wz) {
    const obsHit = this.queryObstaclePenetration(wx, wz, e.radius);
    if (obsHit) {
      return { nx: obsHit.nx, nz: obsHit.nz };
    }
    if (!e.allowCentralGorge && this.isInsideCentralBattlefieldExclusion(wx, wz, e.isSurfaceSwimmer)) {
      const bx = wx - CENTRAL_BATTLEFIELD_EXCLUSION_CENTER.x;
      const bz = wz - CENTRAL_BATTLEFIELD_EXCLUSION_CENTER.z;
      const bLen = Math.hypot(bx, bz) || 1;
      return { nx: bx / bLen, nz: bz / bLen };
    }

    const probe = Math.max(0.45, e.radius * 0.85);
    let gx = 0;
    let gz = 0;
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (let i = 0; i < dirs.length; i++) {
      const [dx, dz] = dirs[i];
      if (this._canEntityOccupy(e, wx + dx * probe, wz + dz * probe)) {
        gx += dx;
        gz += dz;
      } else {
        gx -= dx;
        gz -= dz;
      }
    }
    const len = Math.hypot(gx, gz);
    if (len > 1e-4) return { nx: gx / len, nz: gz / len };
    return { nx: 0, nz: 1 };
  }

  _resolveSpatialGridCapsuleSeparation() {
    const invCell = 1.0 / this._spatialCellSize;

    for (let pass = 0; pass < 2; pass++) {
      this._spatialGrid.clear();
      for (let i = 0; i < this.entities.length; i++) {
        const e = this.entities[i];
        if (!e.alive) continue;
        const cx = Math.floor(e.x * invCell);
        const cz = Math.floor(e.z * invCell);
        const key = ((cx + 32768) << 16) | ((cz + 32768) & 0xffff);
        let bucket = this._spatialGrid.get(key);
        if (!bucket) {
          bucket = [];
          this._spatialGrid.set(key, bucket);
        }
        bucket.push(i);
      }

      for (let i = 0; i < this.entities.length; i++) {
        const a = this.entities[i];
        if (!a.alive) continue;
        if (a.isAerialSoarer && !a.isTamed && a.pacifiedTimer <= 0) continue;
        const cx = Math.floor(a.x * invCell);
        const cz = Math.floor(a.z * invCell);

        for (let dzCell = -1; dzCell <= 1; dzCell++) {
          for (let dxCell = -1; dxCell <= 1; dxCell++) {
            const key = ((cx + dxCell + 32768) << 16) | ((cz + dzCell + 32768) & 0xffff);
            const bucket = this._spatialGrid.get(key);
            if (!bucket) continue;

            for (let k = 0; k < bucket.length; k++) {
              const j = bucket[k];
              if (j <= i) continue;
              const b = this.entities[j];
              if (!b.alive) continue;
              if (b.isAerialSoarer && !b.isTamed && b.pacifiedTimer <= 0) continue;

              const minSep = a.radius + b.radius;
              const dx = b.x - a.x;
              const dz = b.z - a.z;
              const dSq = dx * dx + dz * dz;
              if (dSq >= minSep * minSep) continue;

              const dist = Math.sqrt(dSq);
              let nx = 1;
              let nz = 0;
              if (dist > 1e-5) {
                nx = dx / dist;
                nz = dz / dist;
              } else {
                const ang = (i * 2.399963 + j * 1.19) % (Math.PI * 2);
                nx = Math.cos(ang);
                nz = Math.sin(ang);
              }

              const overlap = minSep - dist + 0.004;
              const nextAx = a.x - nx * overlap * 0.5;
              const nextAz = a.z - nz * overlap * 0.5;
              const nextBx = b.x + nx * overlap * 0.5;
              const nextBz = b.z + nz * overlap * 0.5;

              const aOk = this._canEntityOccupy(a, nextAx, nextAz);
              const bOk = this._canEntityOccupy(b, nextBx, nextBz);

              if (aOk && bOk) {
                a.x = nextAx;
                a.z = nextAz;
                b.x = nextBx;
                b.z = nextBz;
              } else if (!aOk && bOk) {
                const fbX = b.x + nx * overlap;
                const fbZ = b.z + nz * overlap;
                if (this._canEntityOccupy(b, fbX, fbZ)) {
                  b.x = fbX;
                  b.z = fbZ;
                }
              } else if (aOk && !bOk) {
                const faX = a.x - nx * overlap;
                const faZ = a.z - nz * overlap;
                if (this._canEntityOccupy(a, faX, faZ)) {
                  a.x = faX;
                  a.z = faZ;
                }
              }
            }
          }
        }
      }
    }
  }

  _clampSingleEntityVerticalAndSlope(e, dt) {
    const obsHit = this.queryObstaclePenetration(e.x, e.z, e.radius);
    if (obsHit) {
      e.x += obsHit.nx * (obsHit.penetration + 0.03);
      e.z += obsHit.nz * (obsHit.penetration + 0.03);
    }

    if (e.isAerialSoarer && !e.isTamed && e.pacifiedTimer <= 0) {
      const ts = this.sampleTerrainState(e.x, e.z);
      const baseFloor = Math.max(ts.walkableY, ts.waterY);
      const altOffset = Number(e.formationSlotOffset?.altDelta || 0);
      const thermalWave = Math.sin(this._elapsed * 1.4 + (e.variantSeed % 17)) * 0.42;
      e.y = baseFloor + e.soarAltitudeAgl + altOffset + thermalWave;
      e.pitch = 0;
      return;
    }

    if (e.isMarineDolphin || e.creatureId === 'offshore_leaping_dolphin') {
      let ts = this.sampleTerrainState(e.x, e.z);
      if (!ts.isOcean || ts.waterDepth < 1.0) {
        const marine = this._resolveMarineOceanWaterPoint(e.homeX, e.homeZ, e.radius, {
          ignoreEntity: e,
        });
        e.homeX = marine.x;
        e.homeZ = marine.z;
        e.x = marine.x;
        e.z = marine.z;
        ts = this.sampleTerrainState(e.x, e.z);
      }
      const seaY = ts.seaLevel ?? SEA_LEVEL_Y;
      e.waterY = seaY;
      const leapCycle = Math.sin(this._elapsed * 1.95 + e.figure8Theta);
      const leapHeight = leapCycle > 0.15 ? (leapCycle - 0.15) * 0.85 : leapCycle * 0.16;
      e.y = seaY - 0.18 + leapHeight;
      e.pitch = clamp(-Math.cos(this._elapsed * 1.95 + e.figure8Theta) * 0.34, -0.35, 0.35);
      return;
    }

    if (e.temperament === 'aquatic_school') {
      let ts = this.sampleTerrainState(e.x, e.z);
      if (!ts.isWater || this._isLavaHazardAt(ts) || ts.waterDepth <= MIN_FISH_WATER_DEPTH_M) {
        let recovered = false;
        for (let s = 1; s <= 5; s++) {
          const t = s / 5;
          const rx = e.x + (e.homeX - e.x) * t;
          const rz = e.z + (e.homeZ - e.z) * t;
          const rTs = this.sampleTerrainState(rx, rz);
          if (rTs.isWater && !this._isLavaHazardAt(rTs) && rTs.waterDepth > MIN_FISH_WATER_DEPTH_M + 0.02) {
            e.x = rx;
            e.z = rz;
            ts = rTs;
            recovered = true;
            break;
          }
        }
        if (!recovered) {
          const deep = this._resolveDeepWaterChannelPoint(e.homeX, e.homeZ, e.radius, {
            allowCentralGorge: e.allowCentralGorge,
            ignoreEntity: e,
          });
          e.homeX = deep.x;
          e.homeZ = deep.z;
          e.x = deep.x;
          e.z = deep.z;
          ts = this.sampleTerrainState(e.x, e.z);
        }
      }
      e.waterY = ts.waterY;
      e.y = ts.waterY - UNDERWATER_FISH_DEPTH_M;
      e.pitch = 0;
      return;
    }

    if (e.isSurfaceSwimmer || e.creatureId === 'river_mallard' || e.creatureId === 'mallard_duck') {
      e.isSurfaceSwimmer = true;
      let ts = this.sampleTerrainState(e.x, e.z);
      if (!ts.isWater || this._isLavaHazardAt(ts) || ts.waterDepth < 0.14) {
        const surf = this._resolveSurfaceWaterPoint(e.homeX, e.homeZ, e.radius, {
          allowCentralGorge: e.allowCentralGorge,
          ignoreEntity: e,
        });
        e.homeX = surf.x;
        e.homeZ = surf.z;
        e.x = surf.x;
        e.z = surf.z;
        ts = this.sampleTerrainState(e.x, e.z);
      }
      const wave = sampleMultiLayerWaterSurfaceAt(e.x, e.z, this._elapsed, {
        domain: ts.macroTerrain === 'river' ? 'river' : 'lake',
        baseSurfaceY: ts.waterY,
        bedY: ts.height,
      });
      e.waterY = wave.surfaceY;
      e.y = wave.surfaceY - 0.04;
      e.pitch = 0;
      return;
    }

    let ts = this.sampleTerrainState(e.x, e.z);
    const allowCoastalBeachSand = Boolean(
      e.allowCoastalBeachSand ||
      e.creatureId === 'beach_sand_crab' ||
      e.creatureId === 'coastal_sea_turtle' ||
      e.creatureId === 'coral_giant_hermit_crab' ||
      e.creatureId === 'coastal_pelican' ||
      e.creatureId === 'dune_fennec_fox'
    );
    const allowsWade =
      !allowCoastalBeachSand && SHALLOW_SHOAL_WADING_SPECIES_SET.has(e.creatureId);

    if (
      !this._isTerrestrialSampleDryAndSafe(ts, {
        allowCoastalBeachSand,
        allowShallowWade: allowsWade,
        allowBridgeDeck: Boolean(e.workingRole),
      }) ||
      this.isPositionBlocked(e.x, e.z, e.radius) ||
      (!e.isBehemoth && this._isInsideHostileBehemothLair(e.x, e.z, e.creatureId))
    ) {
      const safeLand = this._resolveSafeTerrestrialPoint(e.x, e.z, e.radius, {
        creatureId: e.creatureId,
        allowCentralGorge: e.allowCentralGorge,
        allowShallowWade: allowsWade,
        allowCoastalBeachSand,
        ignoreEntity: e,
      });
      e.x = safeLand.x;
      e.z = safeLand.z;
      ts = this.sampleTerrainState(e.x, e.z);
    }

    const baseLandY = ts.isWater ? Math.max(ts.height, ts.waterY - 0.06) : ts.walkableY;
    const verticalOffset = Math.max(0, Number(e.birdFlightOffsetAgl || 0)) + Math.max(0, Number(e.squirrelClimbOffsetY || 0));
    e.y = baseLandY + verticalOffset;

    if (QUADRUPED_SLOPE_ALIGNMENT_SPECIES.has(e.creatureId)) {
      const step = 0.45;
      const sinY = Math.sin(e.yaw);
      const cosY = Math.cos(e.yaw);
      const frontY = this.sampleExactGroundHeight(e.x + sinY * step, e.z + cosY * step, e.creatureId);
      const backY = this.sampleExactGroundHeight(e.x - sinY * step, e.z - cosY * step, e.creatureId);
      const targetPitch = clamp(-Math.atan2(frontY - backY, step * 2.0), -0.36, 0.36);
      e.pitch += (targetPitch - e.pitch) * Math.min(1, dt * 10.0);
    } else {
      e.pitch = 0;
    }
  }

  _collectProximitySources(context) {
    const out = [];
    if (context) {
      const pSpeed = Number(context.playerSpeed ?? context.moveSpeed ?? 0);
      const isRunning = Boolean(context.isPlayerRunning || pSpeed >= 3.4);
      if (context.playerPos && typeof context.playerPos.x === 'number') {
        out.push({
          x: context.playerPos.x,
          z: context.playerPos.z,
          isPlayer: true,
          isPlayerRunning: isRunning,
          isCombat: Boolean(context.combatActive),
        });
      }
      if (Array.isArray(context.partyPositions)) {
        for (const p of context.partyPositions) {
          if (p && typeof p.x === 'number') {
            out.push({ x: p.x, z: p.z, isPlayerRunning: isRunning, isCombat: Boolean(context.combatActive) });
          }
        }
      }
      if (context.combatCenter && typeof context.combatCenter.x === 'number') {
        out.push({ x: context.combatCenter.x, z: context.combatCenter.z, isCombat: true });
      }
    }
    for (let i = 0; i < this.entities.length; i++) {
      const w = this.entities[i];
      if (w.alive && w.creatureId === 'gray_wolf' && w.aiState === 'wolf_pack_howl') {
        out.push({
          x: w.x,
          z: w.z,
          isWolfHowl: true,
          isPredatorThreat: true,
          isCombat: false,
          predatorUid: w.uid,
          predatorSpecies: 'gray_wolf',
        });
      }
    }
    return out;
  }

  _unusedLegacyCollectPlaceholder() {
    return [];
  }

  _findNearestThreat(entity, threats) {
    let best = null;
    let bestDistSq = Infinity;
    for (let i = 0; i < threats.length; i++) {
      const th = threats[i];
      const dx = entity.x - th.x;
      const dz = entity.z - th.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = th;
      }
    }
    return best ? { threat: best, dist: Math.sqrt(bestDistSq) } : null;
  }

  _updateFiveTierIndividualBehavior(e, dt, threats) {
    const cid = e.creatureId;
    const near = this._findNearestThreat(e, threats);

    const periodId = _resolveEcologyPeriodId(this._hourOfDay);
    const isHeavyRain = Boolean(this._weatherInfo?.isPrecipitation);

    // 1. Tier 1 Tiny Birds (sparrow, crow): emerge at dawn to forage; retreat into tree hollows in heavy rain or night; startle-fly at <= 4.5m!
    if (cid === 'sparrow' || cid === 'crow') {
      if (isHeavyRain || periodId === 'deep_night') {
        const dx = e.homeX - e.x;
        const dz = e.homeZ - e.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.35) this._advanceEntityMovement(e, (dx / d) * 2.2, (dz / d) * 2.2, dt);
        e.birdFlightOffsetAgl = Math.max(0, (e.birdFlightOffsetAgl || 0) - dt * 3.2);
        e.isShelteredFromDownpour = isHeavyRain;
        e.aiState = isHeavyRain ? 'downpour_tree_hollow_crevice_shelter' : 'night_nest_roost';
      } else if (near && near.dist <= 4.5) {
        const awayX = (e.x - near.threat.x) / Math.max(0.1, near.dist);
        const awayZ = (e.z - near.threat.z) / Math.max(0.1, near.dist);
        this._advanceEntityMovement(e, awayX * 3.8, awayZ * 3.8, dt);
        e.birdFlightOffsetAgl = Math.min(4.4, (e.birdFlightOffsetAgl || 0) + dt * 5.2);
        e.aiState = e.birdFlightOffsetAgl >= 3.8 ? 'tiny_treetop_perch' : 'tiny_startled_fly_treetop';
        e.stateTimer = 2.6;
      } else if ((e.birdFlightOffsetAgl || 0) > 0.05) {
        e.stateTimer -= dt;
        if (e.stateTimer > 0 && (!near || near.dist < 8.5)) {
          e.aiState = 'tiny_treetop_perch';
        } else {
          e.birdFlightOffsetAgl = Math.max(0, e.birdFlightOffsetAgl - dt * 2.4);
          e.aiState = e.birdFlightOffsetAgl > 0.15 ? 'wing_flap_ascend' : 'tiny_perch_peck';
        }
      } else {
        e.birdFlightOffsetAgl = 0;
        e.isShelteredFromDownpour = false;
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          if (e.aiState === 'tiny_perch_peck' || e.aiState === 'dawn_emerge_from_nest_forage') {
            e.aiState = 'roam';
            const ang = this.rng.range(0, Math.PI * 2);
            e.roamTargetX = e.homeX + Math.cos(ang) * 2.2;
            e.roamTargetZ = e.homeZ + Math.sin(ang) * 2.2;
            e.stateTimer = this.rng.range(1.2, 2.2);
          } else {
            e.aiState = periodId === 'dawn' ? 'dawn_emerge_from_nest_forage' : 'tiny_perch_peck';
            e.stateTimer = this.rng.range(2.2, 4.0);
          }
        }
        if (e.aiState === 'roam') {
          const dx = e.roamTargetX - e.x;
          const dz = e.roamTargetZ - e.z;
          const d = Math.hypot(dx, dz);
          if (d > 0.25) this._advanceEntityMovement(e, (dx / d) * 1.4, (dz / d) * 1.4, dt);
          else e.aiState = 'tiny_perch_peck';
        }
      }
      e.animState = this._mapAiToRigAnimState(e.aiState, cid);
      return true;
    }

    // 2. Tier 1 Squirrel: emerge at sunrise to forage pinecones; hide inside tree hollow in heavy rain; scramble vertically up trunks!
    if (cid === 'squirrel') {
      if (isHeavyRain || periodId === 'deep_night') {
        const dx = e.homeX - e.x;
        const dz = e.homeZ - e.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.35) this._advanceEntityMovement(e, (dx / d) * 2.4, (dz / d) * 2.4, dt);
        e.squirrelClimbOffsetY = 1.15;
        e.isShelteredFromDownpour = isHeavyRain;
        e.aiState = isHeavyRain ? 'downpour_tree_hollow_crevice_shelter' : 'night_hollow_sleep';
      } else if (near && near.dist <= 5.0) {
        e.squirrelClimbOffsetY = Math.min(2.1, (e.squirrelClimbOffsetY || 0) + dt * 3.8);
        e.aiState = 'squirrel_climb_trunk';
        e.stateTimer = 2.2;
      } else {
        e.isShelteredFromDownpour = false;
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          if (e.aiState === 'squirrel_hold_pinecone') {
            e.aiState = 'squirrel_climb_trunk';
            e.stateTimer = this.rng.range(1.6, 2.8);
          } else if (e.aiState === 'squirrel_climb_trunk') {
            e.aiState = 'roam';
            const ang = this.rng.range(0, Math.PI * 2);
            e.roamTargetX = e.homeX + Math.cos(ang) * 2.8;
            e.roamTargetZ = e.homeZ + Math.sin(ang) * 2.8;
            e.stateTimer = this.rng.range(1.5, 2.6);
          } else {
            e.aiState = 'squirrel_hold_pinecone';
            e.stateTimer = this.rng.range(2.4, 4.2);
          }
        }
        if (e.aiState === 'squirrel_climb_trunk') {
          e.squirrelClimbOffsetY = Math.min(1.65, (e.squirrelClimbOffsetY || 0) + dt * 1.4);
        } else {
          e.squirrelClimbOffsetY = Math.max(0, (e.squirrelClimbOffsetY || 0) - dt * 2.2);
          if (e.aiState === 'roam') {
            const dx = e.roamTargetX - e.x;
            const dz = e.roamTargetZ - e.z;
            const d = Math.hypot(dx, dz);
            if (d > 0.3) this._advanceEntityMovement(e, (dx / d) * 2.1, (dz / d) * 2.1, dt);
          }
        }
      }
      e.animState = this._mapAiToRigAnimState(e.aiState, cid);
      return true;
    }

    // 3. Tier 1 Frog: rhythmic shoreline hops & < 3.0m footstep parabolic "plop" dive into shallow water with stepped micro-voxel splash!
    if (cid === 'frog') {
      if ((e.frogSplashTimer || 0) > 0) {
        e.frogSplashTimer = Math.max(0, e.frogSplashTimer - dt);
      }
      const plopDistThreshold = near?.threat?.isCombat ? 4.8 : FROG_PLOP_SPLASH_TRIGGER_RADIUS_M;
      if (near && near.dist < plopDistThreshold) {
        const awayX = (e.x - near.threat.x) / Math.max(0.1, near.dist);
        const awayZ = (e.z - near.threat.z) / Math.max(0.1, near.dist);
        this._advanceEntityMovement(e, awayX * 2.9, awayZ * 2.9, dt);
        if (e.aiState !== 'frog_plop_shallow_dive' || (e.frogSplashTimer || 0) <= 0.05) {
          e.frogSplashTimer = 0.85;
        }
        e.plopSplashActive = true;
        e.aiState = 'frog_plop_shallow_dive';
        e.stateTimer = 1.6;
      } else {
        e.plopSplashActive = (e.frogSplashTimer || 0) > 0;
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          if (e.aiState === 'frog_shore_hop') {
            e.aiState = 'idle';
            e.stateTimer = this.rng.range(2.0, 3.6);
          } else {
            e.aiState = 'frog_shore_hop';
            const ang = this.rng.range(0, Math.PI * 2);
            e.roamTargetX = e.homeX + Math.cos(ang) * 2.4;
            e.roamTargetZ = e.homeZ + Math.sin(ang) * 2.4;
            e.stateTimer = this.rng.range(1.4, 2.4);
          }
        }
        if (e.aiState === 'frog_shore_hop') {
          const dx = e.roamTargetX - e.x;
          const dz = e.roamTargetZ - e.z;
          const d = Math.hypot(dx, dz);
          if (d > 0.25) this._advanceEntityMovement(e, (dx / d) * 1.45, (dz / d) * 1.45, dt);
        }
      }
      e.animState = this._mapAiToRigAnimState(e.aiState, cid);
      return true;
    }

    // 4. Tier 1 River Crab & Beach Sand Crab: sideways scuttling & sand-burrowing when startled
    if (cid === 'river_crab' || cid === 'beach_sand_crab') {
      if (near && near.dist <= 5.0) {
        e.aiState = 'crab_sand_burrow';
        e.stateTimer = 2.4;
      } else {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          if (e.aiState === 'crab_sideways_scuttle') {
            e.aiState = 'idle';
            e.stateTimer = this.rng.range(1.6, 2.8);
          } else {
            e.aiState = 'crab_sideways_scuttle';
            const ang = this.rng.range(0, Math.PI * 2);
            e.roamTargetX = e.homeX + Math.cos(ang) * 2.6;
            e.roamTargetZ = e.homeZ + Math.sin(ang) * 2.6;
            e.stateTimer = this.rng.range(1.8, 3.2);
          }
        }
        if (e.aiState === 'crab_sideways_scuttle') {
          const dx = e.roamTargetX - e.x;
          const dz = e.roamTargetZ - e.z;
          const d = Math.hypot(dx, dz);
          if (d > 0.25) this._advanceEntityMovement(e, (dx / d) * 1.55, (dz / d) * 1.55, dt, true);
        }
      }
      e.animState = this._mapAiToRigAnimState(e.aiState, cid);
      return true;
    }

    // 5. Tier 1 Hedgehog: curls into tight spiny ball when startled
    if (cid === 'hedgehog') {
      if (near && near.dist <= 5.6) {
        e.aiState = 'hedgehog_curl_ball';
        e.stateTimer = 3.0;
      } else {
        e.stateTimer -= dt;
        if (e.aiState === 'hedgehog_curl_ball' && e.stateTimer > 0) {
          // Stay curled briefly after threat recedes
        } else if (e.stateTimer <= 0) {
          if (e.aiState === 'roam') {
            e.aiState = 'forage';
            e.stateTimer = this.rng.range(2.4, 4.0);
          } else {
            e.aiState = 'roam';
            const ang = this.rng.range(0, Math.PI * 2);
            e.roamTargetX = e.homeX + Math.cos(ang) * 2.5;
            e.roamTargetZ = e.homeZ + Math.sin(ang) * 2.5;
            e.stateTimer = this.rng.range(2.0, 3.5);
          }
        }
        if (e.aiState === 'roam') {
          const dx = e.roamTargetX - e.x;
          const dz = e.roamTargetZ - e.z;
          const d = Math.hypot(dx, dz);
          if (d > 0.25) this._advanceEntityMovement(e, (dx / d) * 1.05, (dz / d) * 1.05, dt);
        }
      }
      e.animState = this._mapAiToRigAnimState(e.aiState, cid);
      return true;
    }

    // 6. Tier 2 Hen & Rooster: farmyard soil scratching & bug pecking
    if (cid === 'hen_and_rooster') {
      if (near && near.dist <= 3.6 && near.threat.isCombat) {
        const awayX = (e.x - near.threat.x) / Math.max(0.1, near.dist);
        const awayZ = (e.z - near.threat.z) / Math.max(0.1, near.dist);
        this._advanceEntityMovement(e, awayX * 3.4, awayZ * 3.4, dt);
        e.aiState = 'startled_flee';
      } else {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          if (e.aiState === 'chicken_scratch_peck') {
            e.aiState = 'roam';
            const ang = this.rng.range(0, Math.PI * 2);
            e.roamTargetX = e.homeX + Math.cos(ang) * 3.0;
            e.roamTargetZ = e.homeZ + Math.sin(ang) * 3.0;
            e.stateTimer = this.rng.range(1.6, 2.8);
          } else {
            e.aiState = 'chicken_scratch_peck';
            e.stateTimer = this.rng.range(2.6, 4.6);
          }
        }
        if (e.aiState === 'roam') {
          const dx = e.roamTargetX - e.x;
          const dz = e.roamTargetZ - e.z;
          const d = Math.hypot(dx, dz);
          if (d > 0.3) this._advanceEntityMovement(e, (dx / d) * 1.25, (dz / d) * 1.25, dt);
          else e.aiState = 'chicken_scratch_peck';
        }
      }
      e.animState = this._mapAiToRigAnimState(e.aiState, cid);
      return true;
    }

    // 7. Tier 2 Mallard Duck: formation swimming on 4-layer waves & upending tail-up underwater dabbling!
    if (cid === 'mallard_duck') {
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        if (e.aiState === 'swim') {
          e.aiState = 'duck_upend_dabble';
          e.stateTimer = this.rng.range(1.8, 3.0);
        } else {
          e.aiState = 'swim';
          e.stateTimer = this.rng.range(2.8, 4.8);
        }
      }
      if (e.aiState === 'swim') {
        const th = this._elapsed * 0.52 + (e.variantSeed % 7) * 0.22;
        this._advanceEntityMovement(e, Math.sin(th) * 0.55, Math.cos(th * 0.85) * 0.55, dt);
      }
      e.animState = this._mapAiToRigAnimState(e.aiState, cid);
      return true;
    }

    // 8. Tier 4 Brown Bear: stream fish-swiping, tree back-scratching, and standing low-growl warning (NO mindless charge; de-escalates if player backs off!)
    if (cid === 'brown_bear') {
      if (near && near.dist <= 9.6 && !near.threat.isPredatorThreat) {
        const dx = near.threat.x - e.x;
        const dz = near.threat.z - e.z;
        if (Math.abs(dx) > 1e-4 || Math.abs(dz) > 1e-4) {
          e.yaw += wrapAngle(Math.atan2(dx, dz) - e.yaw) * Math.min(1, dt * 7.5);
        }
        e.aiState = 'bear_rear_warning_growl';
        e.stateTimer = 1.2;
      } else {
        if (e.aiState === 'bear_rear_warning_growl') {
          e.aiState = 'bear_stream_swipe_fish';
          e.stateTimer = this.rng.range(3.0, 4.8);
        }
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          if (e.aiState === 'bear_stream_swipe_fish') {
            e.aiState = 'bear_tree_back_scratch';
            e.stateTimer = this.rng.range(2.8, 4.4);
          } else if (e.aiState === 'bear_tree_back_scratch') {
            e.aiState = 'roam';
            const ang = this.rng.range(0, Math.PI * 2);
            e.roamTargetX = e.homeX + Math.cos(ang) * 5.2;
            e.roamTargetZ = e.homeZ + Math.sin(ang) * 5.2;
            e.stateTimer = this.rng.range(2.4, 4.0);
          } else {
            e.aiState = 'bear_stream_swipe_fish';
            e.stateTimer = this.rng.range(3.2, 5.2);
          }
        }
        if (e.aiState === 'roam') {
          const dx = e.roamTargetX - e.x;
          const dz = e.roamTargetZ - e.z;
          const d = Math.hypot(dx, dz);
          if (d > 0.45) this._advanceEntityMovement(e, (dx / d) * 1.55, (dz / d) * 1.55, dt);
        }
      }
      e.animState = this._mapAiToRigAnimState(e.aiState, cid);
      return true;
    }

    // 9. Tier 4 Farm Ox: lies on grass ruminating & swishing tail to shoo flies, mixed with slow pasture strolls
    if (cid === 'farm_ox') {
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        if (e.aiState === 'ox_lie_ruminate_swish_tail') {
          e.aiState = 'graze';
          e.stateTimer = this.rng.range(3.2, 5.0);
        } else if (e.aiState === 'graze') {
          e.aiState = 'roam';
          const ang = this.rng.range(0, Math.PI * 2);
          e.roamTargetX = e.homeX + Math.cos(ang) * 3.8;
          e.roamTargetZ = e.homeZ + Math.sin(ang) * 3.8;
          e.stateTimer = this.rng.range(2.4, 3.8);
        } else {
          e.aiState = 'ox_lie_ruminate_swish_tail';
          e.stateTimer = this.rng.range(4.5, 7.5);
        }
      }
      if (e.aiState === 'roam') {
        const dx = e.roamTargetX - e.x;
        const dz = e.roamTargetZ - e.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.4) this._advanceEntityMovement(e, (dx / d) * 1.15, (dz / d) * 1.15, dt);
      }
      e.animState = this._mapAiToRigAnimState(e.aiState, cid);
      return true;
    }

    // 10. Tier 5 Baleen Whale & Giant Sea Turtle: pelagic deep-ocean cruising, blowhole water-mist spout & tail-fluke wave-slap!
    if (cid === 'baleen_whale' || cid === 'giant_sea_turtle') {
      e.figure8Theta = (e.figure8Theta || 0) + dt * (cid === 'baleen_whale' ? 0.16 : 0.22);
      const rx = Math.max(10.0, e.figure8RadiusX || 16.0);
      const rz = Math.max(7.0, e.figure8RadiusZ || 11.0);
      const candX = e.homeX + Math.sin(e.figure8Theta) * rx;
      const candZ = e.homeZ + Math.cos(e.figure8Theta) * rz;
      if (this._canEntityOccupy(e, candX, candZ)) {
        const tx = Math.cos(e.figure8Theta) * rx;
        const tz = -Math.sin(e.figure8Theta) * rz;
        e.x = candX;
        e.z = candZ;
        if (Math.abs(tx) > 1e-4 || Math.abs(tz) > 1e-4) {
          e.yaw += wrapAngle(Math.atan2(tx, tz) - e.yaw) * Math.min(1, dt * 3.5);
        }
      }
      if (cid === 'baleen_whale') {
        e.whaleCyclePhase = ((e.whaleCyclePhase || 0) + dt) % 12.0;
        const p = e.whaleCyclePhase;
        if (p < 2.2) {
          e.aiState = 'whale_breach_ascend';
        } else if (p < 5.6) {
          e.aiState = 'whale_surface_spout';
        } else if (p < 8.0) {
          e.aiState = 'whale_fluke_slap_dive';
        } else {
          e.aiState = 'whale_deep_cruise';
        }
      } else {
        e.aiState = 'swim';
      }
      e.animState = this._mapAiToRigAnimState(e.aiState, cid);
      return true;
    }

    // 11. Coastal White Seagulls (seagull, coastal_seagull): follow fishing boats & player sailing ship stern wakes (<= 42m)
    if ((cid === 'seagull' || cid === 'coastal_seagull') && !isHeavyRain && this._activeSailingVessels.length > 0) {
      let bestShip = null;
      let bestShipDist = Infinity;
      for (let s = 0; s < this._activeSailingVessels.length; s++) {
        const sh = this._activeSailingVessels[s];
        const sx = Number(sh?.worldPos?.x ?? sh?.x ?? 0);
        const sz = Number(sh?.worldPos?.z ?? sh?.z ?? 0);
        const d = Math.hypot(e.x - sx, e.z - sz);
        if (d < bestShipDist) {
          bestShipDist = d;
          bestShip = sh;
        }
      }
      if (bestShip && bestShipDist <= SEAGULL_SHIP_WAKE_FOLLOW_RADIUS_M) {
        const sx = Number(bestShip?.worldPos?.x ?? bestShip?.x ?? 0);
        const sz = Number(bestShip?.worldPos?.z ?? bestShip?.z ?? 0);
        const sYaw = Number(bestShip?.yaw ?? bestShip?.headingRad ?? 0);
        const ph = this._elapsed * 1.5 + (e.variantSeed % 11) * 0.57;
        const sternDist = 5.2 + Math.sin(ph) * 1.6;
        const latOff = Math.cos(ph) * 2.8;
        const tx = sx - Math.sin(sYaw) * sternDist + Math.cos(sYaw) * latOff;
        const tz = sz - Math.cos(sYaw) * sternDist - Math.sin(sYaw) * latOff;
        e.x += (tx - e.x) * Math.min(1, dt * 3.6);
        e.z += (tz - e.z) * Math.min(1, dt * 3.6);
        e.birdFlightOffsetAgl = 3.0 + Math.sin(ph * 1.4) * 0.45;
        e.yaw += wrapAngle(sYaw - e.yaw) * Math.min(1, dt * 5.0);
        e.aiState = 'seagull_follow_ship_stern_wake';
        e.animState = 'soar';
        return true;
      }
    }

    // 12. Stream Riverbank Otter: playful figure-8 fish chasing near 4-layer water subsurface fish schools
    if (cid === 'riverbank_otter') {
      let nearFish = null;
      let bestFishD = Infinity;
      for (let k = 0; k < this.entities.length; k++) {
        const fe = this.entities[k];
        if (!fe.alive) continue;
        if (fe.creatureId !== 'salmon_trout' && fe.creatureId !== 'swimming_fish_school' && fe.creatureId !== 'golden_koi_solo') continue;
        const d = Math.hypot(e.x - fe.x, e.z - fe.z);
        if (d < bestFishD) {
          bestFishD = d;
          nearFish = fe;
        }
      }
      if (nearFish && bestFishD <= OTTER_FISH_SUBSURFACE_PLAY_RADIUS_M) {
        const orbit = this._elapsed * 1.65 + (e.variantSeed % 7);
        const tx = nearFish.x + Math.cos(orbit) * 1.8;
        const tz = nearFish.z + Math.sin(orbit) * 1.8;
        const dx = tx - e.x;
        const dz = tz - e.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.2) this._advanceEntityMovement(e, (dx / d) * 2.2, (dz / d) * 2.2, dt);
        e.aiState = 'otter_playful_stream_fish_chase';
        e.animState = this._mapAiToRigAnimState('swim', cid);
        return true;
      }
    }

    return false;
  }

  getFiveTierEcologyTelemetry() {
    const byTier = {
      tiny_critter: [],
      small_fauna: [],
      medium_herd_predator: [],
      large_beast: [],
      colossal_megafauna: [],
    };
    const activeStates = Object.create(null);
    for (let i = 0; i < this.entities.length; i++) {
      const e = this.entities[i];
      if (!e.alive) continue;
      const tier = resolveFiveTierSizeClassForSpecies(e.creatureId);
      if (!tier) continue;
      byTier[tier.id].push({
        uid: e.uid,
        creatureId: e.creatureId,
        nameZh: e.nameZh,
        aiState: e.aiState,
        animState: e.animState,
        x: Number(e.x.toFixed(2)),
        y: Number(e.y.toFixed(2)),
        z: Number(e.z.toFixed(2)),
      });
      activeStates[e.aiState] = (activeStates[e.aiState] || 0) + 1;
    }
    return { byTier, activeStates };
  }

  _updateFigure8UnderwaterFish(e, dt, threats) {
    const near = this._findNearestThreat(e, threats);
    const speedBoost = near && near.dist < 3.0 && near.threat.isCombat ? 1.8 : 1.0;
    e.figure8Theta += dt * e.figure8Speed * speedBoost;

    const th = e.figure8Theta;
    const sinT = Math.sin(th);
    const cosT = Math.cos(th);

    const lx = e.figure8RadiusX * sinT;
    const lz = e.figure8RadiusZ * sinT * cosT;
    const dlx = e.figure8RadiusX * cosT;
    const dlz = e.figure8RadiusZ * Math.cos(2.0 * th);

    const cYaw = Math.cos(e.figure8OrbitYaw);
    const sYaw = Math.sin(e.figure8OrbitYaw);

    const offX = lx * cYaw - lz * sYaw;
    const offZ = lx * sYaw + lz * cYaw;

    let chosenX = e.homeX;
    let chosenZ = e.homeZ;
    let chosenWaterY = e.waterY;
    const scales = [1.0, 0.75, 0.5, 0.25, 0.0];
    for (let s = 0; s < scales.length; s++) {
      const k = scales[s];
      const cx = e.homeX + offX * k;
      const cz = e.homeZ + offZ * k;
      if (this._canEntityOccupy(e, cx, cz)) {
        const ts = this.sampleTerrainState(cx, cz);
        if (ts.isWater && ts.waterDepth > MIN_FISH_WATER_DEPTH_M + 0.02) {
          chosenX = cx;
          chosenZ = cz;
          chosenWaterY = ts.waterY;
          break;
        }
      }
    }

    e.x = chosenX;
    e.z = chosenZ;
    e.waterY = chosenWaterY;
    e.y = chosenWaterY - UNDERWATER_FISH_DEPTH_M;

    const tx = dlx * cYaw - dlz * sYaw;
    const tz = dlx * sYaw + dlz * cYaw;
    if (Math.abs(tx) > 1e-5 || Math.abs(tz) > 1e-5) {
      const targetYaw = Math.atan2(tx, tz);
      e.yaw += wrapAngle(targetYaw - e.yaw) * Math.min(1, dt * 8.0);
    }
    e.aiState = 'figure8_swim';
    e.animState = speedBoost > 1.2 ? 'startled_flee' : 'swim';
  }

  _updateHerbivoreOrWaterfowl(e, dt, threats) {
    if (e.pacifiedTimer > 0) {
      e.aiState = 'pacified';
      e.animState = 'pacified';
      return;
    }

    const near = this._findNearestThreat(e, threats);
    const startleDist = near?.threat?.isCombat ? STARTLE_FLEE_RADIUS_M + 2.5 : STARTLE_FLEE_RADIUS_M;

    if (near && near.dist < startleDist && e.temperament !== 'gentle_colossus') {
      if (e.aiState !== 'startled_flee' && e.aiState !== 'alert') {
        e.aiState = 'alert';
        e.stateTimer = 0.22;
      }
      let awayX = e.x - near.threat.x;
      let awayZ = e.z - near.threat.z;
      const len = Math.hypot(awayX, awayZ) || 1.0;
      awayX /= len;
      awayZ /= len;

      if (!e.allowCentralGorge && this.isInsideCentralBattlefieldExclusion(e.x + awayX * 5, e.z + awayZ * 5, e.isSurfaceSwimmer)) {
        const bx = e.x - CENTRAL_BATTLEFIELD_EXCLUSION_CENTER.x;
        const bz = e.z - CENTRAL_BATTLEFIELD_EXCLUSION_CENTER.z;
        const bLen = Math.hypot(bx, bz) || 1.0;
        awayX = bx / bLen;
        awayZ = bz / bLen;
      }

      e.vx = awayX;
      e.vz = awayZ;
      e.yaw += wrapAngle(Math.atan2(awayX, awayZ) - e.yaw) * Math.min(1, dt * 14.0);

      if (e.aiState === 'alert') {
        e.stateTimer -= dt;
        e.animState = 'alert';
        if (e.stateTimer <= 0) {
          e.aiState = 'startled_flee';
          e.stateTimer = 2.6;
        }
        return;
      }
    }

    if (e.aiState === 'startled_flee') {
      e.stateTimer -= dt;
      const fleeSpeed =
        e.creatureId === 'red_stag' || e.creatureId === 'forest_doe' || e.creatureId === 'wild_mustang_herd'
          ? 7.4
          : e.creatureId === 'snow_hare' || e.creatureId === 'red_fox'
            ? 6.8
            : 5.8;
      this._advanceEntityMovement(e, e.vx * fleeSpeed, e.vz * fleeSpeed, dt);
      e.animState = 'startled_flee';

      const safeNow = !near || near.dist >= SAFE_CALM_RADIUS_M;
      if (e.stateTimer <= 0 && safeNow) {
        e.aiState = e.isSurfaceSwimmer ? 'swim' : 'graze';
        e.stateTimer = this.rng.range(3.2, 6.8);
      }
      return;
    }

    const eco = e.ecologyBehavior || evaluateFaunaDailyEcologyBehavior(e, this._hourOfDay, this._weatherState);

    // Solitary herbivore Dawn Riverbank Drinking
    if (eco.prefersShorelineDrink && !e.isSurfaceSwimmer) {
      if (!e.drinkingAnchor) {
        e.drinkingAnchor = this._resolveSafeShorelineDrinkingPoint(e.baseHomeX, e.baseHomeZ, e);
      }
      const dDrink = Math.hypot(e.drinkingAnchor.x - e.x, e.drinkingAnchor.z - e.z);
      if (dDrink > 1.35) {
        this._advanceEntityMovement(e, ((e.drinkingAnchor.x - e.x) / dDrink) * 1.75, ((e.drinkingAnchor.z - e.z) / dDrink) * 1.75, dt);
        e.aiState = 'roam';
        e.animState = this._mapAiToRigAnimState('roam', e.creatureId);
      } else {
        e.yaw += wrapAngle(e.drinkingAnchor.waterLookYaw - e.yaw) * Math.min(1, dt * 4.0);
        e.aiState = 'morning_river_drink';
        e.animState = 'graze';
      }
      return;
    }

    // Coastal Sea Turtle Golden Beach Morning/Day Haul-out & Nesting
    if (e.creatureId === 'coastal_sea_turtle') {
      const denPt = this._resolveDenOrRoostAnchorFor(e);
      if (eco.ecologyPhaseId === 'golden_beach_haulout_bask') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          if (e.aiState === 'beach_bask_nest') {
            e.aiState = 'beach_haul_out';
            const ang = this.rng.range(0, Math.PI * 2);
            e.roamTargetX = denPt.x + Math.cos(ang) * 3.8;
            e.roamTargetZ = denPt.z + Math.sin(ang) * 2.8;
            e.stateTimer = this.rng.range(3.0, 5.0);
          } else {
            e.aiState = 'beach_bask_nest';
            e.stateTimer = this.rng.range(4.0, 6.8);
          }
        }
        if (e.aiState === 'beach_haul_out') {
          const dx = e.roamTargetX - e.x;
          const dz = e.roamTargetZ - e.z;
          const dist = Math.hypot(dx, dz);
          if (dist > 0.4) {
            this._advanceEntityMovement(e, (dx / dist) * 0.78, (dz / dist) * 0.78, dt);
          }
        }
        e.animState = this._mapAiToRigAnimState(e.aiState, e.creatureId);
        return;
      }
    }

    // River Beaver Timber Dam Gnawing & Dam Perimeter Patrol
    if (e.creatureId === 'river_beaver') {
      const denPt = this._resolveDenOrRoostAnchorFor(e);
      if (eco.prefersDenRoost) {
        const dDen = Math.hypot(denPt.x - e.x, denPt.z - e.z);
        if (dDen > 1.2) {
          this._advanceEntityMovement(e, ((denPt.x - e.x) / dDen) * 1.25, ((denPt.z - e.z) / dDen) * 1.25, dt);
          e.aiState = 'dam_patrol_walk';
        } else {
          e.aiState = 'night_roost_rest';
        }
        e.animState = this._mapAiToRigAnimState(e.aiState, e.creatureId);
        return;
      }
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        if (e.aiState === 'dam_build_gnaw' || e.aiState === 'gnaw_wood') {
          e.aiState = 'dam_patrol_walk';
          const ang = this.rng.range(0, Math.PI * 2);
          e.roamTargetX = denPt.x + Math.cos(ang) * 4.6;
          e.roamTargetZ = denPt.z + Math.sin(ang) * 4.6;
          e.stateTimer = this.rng.range(2.8, 4.6);
        } else {
          e.aiState = 'dam_build_gnaw';
          e.stateTimer = this.rng.range(3.2, 5.4);
        }
      }
      if (e.aiState === 'dam_patrol_walk') {
        const dx = e.roamTargetX - e.x;
        const dz = e.roamTargetZ - e.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.45) {
          this._advanceEntityMovement(e, (dx / dist) * 1.38, (dz / dist) * 1.38, dt);
        } else {
          e.aiState = 'dam_build_gnaw';
        }
      }
      e.animState = this._mapAiToRigAnimState(e.aiState, e.creatureId);
      return;
    }

    // Deep Night / Storm Den Roost & Shelter for diurnal herbivores & wading birds
    if (!e.isSurfaceSwimmer && (eco.prefersDenRoost || eco.prefersWeatherShelter) && !eco.isNocturnalSpecies) {
      const denPt = this._resolveDenOrRoostAnchorFor(e);
      const dDen = Math.hypot(denPt.x - e.x, denPt.z - e.z);
      if (dDen > 1.6) {
        this._advanceEntityMovement(e, ((denPt.x - e.x) / dDen) * 1.45, ((denPt.z - e.z) / dDen) * 1.45, dt);
        e.aiState = 'roam';
      } else {
        e.aiState = eco.prefersWeatherShelter ? 'weather_shelter_huddle' : 'night_roost_rest';
      }
      e.animState = this._mapAiToRigAnimState(e.aiState, e.creatureId);
      return;
    }

    const isCervidOrIbex =
      e.creatureId === 'red_stag' ||
      e.creatureId === 'forest_doe' ||
      e.creatureId === 'highland_ibex';

    e.stateTimer -= dt;
    if (e.stateTimer <= 0) {
      if (e.forceCliffOverlook) {
        if (e.aiState === 'overlook') {
          e.aiState = 'graze';
          e.stateTimer = this.rng.range(3.2, 5.4);
        } else if (e.aiState === 'graze') {
          e.aiState = 'graze_lookout';
          e.stateTimer = this.rng.range(1.5, 2.4);
        } else {
          e.aiState = 'overlook';
          e.stateTimer = this.rng.range(4.0, 7.5);
        }
      } else if (e.isSurfaceSwimmer) {
        if (e.aiState === 'swim') {
          e.aiState = this.rng.next() < 0.55 ? 'swim_dabble' : 'roam';
          if (e.aiState === 'roam') {
            const ang = this.rng.range(0, Math.PI * 2);
            const rad = this.rng.range(1.8, 4.6);
            e.roamTargetX = e.homeX + Math.cos(ang) * rad;
            e.roamTargetZ = e.homeZ + Math.sin(ang) * rad;
            e.stateTimer = this.rng.range(2.6, 4.6);
          } else {
            e.stateTimer = this.rng.range(1.6, 2.6);
          }
        } else if (e.aiState === 'swim_dabble') {
          e.aiState = 'roam';
          const ang = this.rng.range(0, Math.PI * 2);
          const rad = this.rng.range(1.8, 4.6);
          e.roamTargetX = e.homeX + Math.cos(ang) * rad;
          e.roamTargetZ = e.homeZ + Math.sin(ang) * rad;
          e.stateTimer = this.rng.range(2.6, 4.8);
        } else {
          e.aiState = 'swim';
          e.stateTimer = this.rng.range(2.8, 5.2);
        }
      } else if (e.creatureId === 'red_fox') {
        if (e.aiState === 'graze') {
          e.aiState = 'fox_pounce';
          e.stateTimer = this.rng.range(1.3, 1.9);
        } else if (e.aiState === 'fox_pounce') {
          e.aiState = 'roam';
          const ang = this.rng.range(0, Math.PI * 2);
          const rad = this.rng.range(2.4, 6.2);
          e.roamTargetX = e.homeX + Math.cos(ang) * rad;
          e.roamTargetZ = e.homeZ + Math.sin(ang) * rad;
          e.stateTimer = this.rng.range(2.2, 4.2);
        } else {
          e.aiState = 'graze';
          e.stateTimer = this.rng.range(2.2, 3.8);
        }
      } else if (e.creatureId === 'white_heron' || e.creatureId === 'snow_crane' || e.creatureId === 'coastal_pelican') {
        if (e.aiState === 'idle' || e.aiState === 'graze') {
          e.aiState = 'wade_strike';
          e.stateTimer = this.rng.range(1.4, 2.2);
        } else if (e.aiState === 'wade_strike') {
          e.aiState = 'roam';
          const ang = this.rng.range(0, Math.PI * 2);
          const rad = this.rng.range(1.6, 4.2);
          e.roamTargetX = e.homeX + Math.cos(ang) * rad;
          e.roamTargetZ = e.homeZ + Math.sin(ang) * rad;
          e.stateTimer = this.rng.range(2.0, 3.6);
        } else {
          e.aiState = 'idle';
          e.stateTimer = this.rng.range(2.8, 5.0);
        }
      } else if (isCervidOrIbex && e.aiState === 'graze') {
        e.aiState = 'graze_lookout';
        e.stateTimer = this.rng.range(1.5, 2.5);
      } else if (e.aiState === 'roam') {
        e.aiState = 'graze';
        e.stateTimer = this.rng.range(3.2, 6.4);
      } else {
        e.aiState = 'roam';
        const ang = this.rng.range(0, Math.PI * 2);
        const rad = this.rng.range(2.2, 6.5);
        e.roamTargetX = e.homeX + Math.cos(ang) * rad;
        e.roamTargetZ = e.homeZ + Math.sin(ang) * rad;
        e.stateTimer = this.rng.range(2.4, 4.8);
      }
    }

    if (e.isSurfaceSwimmer && e.aiState === 'swim') {
      const driftTheta = this._elapsed * 0.45 + (e.variantSeed % 31) * 0.2;
      const driftVx = Math.sin(driftTheta) * 0.42;
      const driftVz = Math.cos(driftTheta * 0.8) * 0.42;
      this._advanceEntityMovement(e, driftVx, driftVz, dt);
    }

    if (e.aiState === 'roam') {
      const dx = e.roamTargetX - e.x;
      const dz = e.roamTargetZ - e.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.45) {
        e.aiState = e.isSurfaceSwimmer ? 'swim' : e.creatureId === 'white_heron' ? 'idle' : 'graze';
        e.stateTimer = this.rng.range(2.8, 5.6);
      } else {
        const roamSpeed =
          e.creatureId === 'mossback_tortoise'
            ? 0.85
            : e.creatureId === 'white_heron'
              ? 1.15
              : e.isSurfaceSwimmer
                ? 1.25
                : e.creatureId === 'red_fox'
                  ? 2.05
                  : 1.75;
        this._advanceEntityMovement(e, (dx / dist) * roamSpeed, (dz / dist) * roamSpeed, dt);
        if (e.isSurfaceSwimmer) {
          e.animState = 'swim';
          return;
        }
      }
    }

    e.animState = this._mapAiToRigAnimState(e.aiState, e.creatureId);
  }

  _updateAmbushMimic(e, dt, threats) {
    const near = this._findNearestThreat(e, threats);
    if (near && near.dist < MIMIC_AMBUSH_RADIUS_M) {
      e.aiState = 'ambush_chomp';
      const dx = near.threat.x - e.x;
      const dz = near.threat.z - e.z;
      if (Math.abs(dx) > 1e-4 || Math.abs(dz) > 1e-4) {
        e.yaw += wrapAngle(Math.atan2(dx, dz) - e.yaw) * Math.min(1, dt * 12.0);
      }
    } else if (!near || near.dist > MIMIC_AMBUSH_RADIUS_M + 3.5) {
      e.aiState = 'disguise';
    }
    e.animState = this._mapAiToRigAnimState(e.aiState, e.creatureId);
  }

  _updatePatrolMonsterOrForager(e, dt, threats) {
    const eco = e.ecologyBehavior || evaluateFaunaDailyEcologyBehavior(e, this._hourOfDay, this._weatherState);

    // 1. Food-Chain Apex / Pack Predator Stalking & Burst Chase toward Wild Herbivore Prey
    if (e.predatorTargetUid) {
      const prey = this.entityById.get(e.predatorTargetUid);
      if (prey && prey.alive) {
        const dxP = prey.x - e.x;
        const dzP = prey.z - e.z;
        const distP = Math.hypot(dxP, dzP);
        if (distP > 2.2) {
          const isChase = distP <= 17.5;
          const huntSpeed = (isChase ? 3.85 : 2.15) * (eco.speedMultiplier || 1.0);
          this._advanceEntityMovement(e, (dxP / distP) * huntSpeed, (dzP / distP) * huntSpeed, dt);
          e.aiState = isChase ? 'predator_chase' : 'predator_stalk';
          e.animState = this._mapAiToRigAnimState(e.aiState, e.creatureId);
          return;
        }
      }
    }

    const near = this._findNearestThreat(e, threats);

    if (e.temperament === 'elusive_metal_slime' && near && near.dist < 7.5) {
      const awayX = (e.x - near.threat.x) / Math.max(0.1, near.dist);
      const awayZ = (e.z - near.threat.z) / Math.max(0.1, near.dist);
      e.vx = awayX;
      e.vz = awayZ;
      this._advanceEntityMovement(e, awayX * 7.8, awayZ * 7.8, dt);
      e.aiState = 'startled_flee';
      e.animState = 'startled_flee';
      return;
    }

    const isSlime = e.ecologicalRole === 'jrpg_slime' || e.ecologicalRole === 'jrpg_rare_slime';
    e.stateTimer -= dt;
    if (e.stateTimer <= 0) {
      const ang = this.rng.range(0, Math.PI * 2);
      const basePatrolR = e.isBehemoth
        ? Math.min((e.requiredArenaRadius || 22.0) * 0.62, 19.5)
        : e.ecologicalRole === 'apex_predator'
          ? 8.5
          : isSlime
            ? 4.4
            : 5.2;
      const patrolR = basePatrolR * (e.isBehemoth ? 1.0 : (eco.roamRadiusMultiplier || 1.0));
      const minR = e.isBehemoth ? Math.max(4.5, patrolR * 0.35) : Math.min(patrolR * 0.5, isSlime ? 1.8 : 2.0);
      e.roamTargetX = e.baseHomeX + Math.cos(ang) * this.rng.range(minR, Math.max(minR + 0.5, patrolR));
      e.roamTargetZ = e.baseHomeZ + Math.sin(ang) * this.rng.range(minR, Math.max(minR + 0.5, patrolR));
      e.stateTimer = isSlime ? this.rng.range(3.0, 5.2) : this.rng.range(2.6, 5.4);
    }

    const dx = e.roamTargetX - e.x;
    const dz = e.roamTargetZ - e.z;
    const dist = Math.hypot(dx, dz);

    if (dist > 0.55) {
      const baseSpeed = isSlime
        ? 2.15
        : e.temperament === 'territorial_crustacean'
          ? 1.65
          : e.ecologicalRole === 'apex_predator'
            ? 3.1
            : 1.9;
      const speed = baseSpeed * (eco.speedMultiplier || 1.0);
      const sidewaysCrab = e.temperament === 'territorial_crustacean';
      this._advanceEntityMovement(e, (dx / dist) * speed, (dz / dist) * speed, dt, sidewaysCrab);

      if (isSlime) {
        e.aiState = 'slime_patrol';
      } else if (sidewaysCrab) {
        e.aiState = 'crab_patrol';
      } else if (eco.ecologyPhaseId === 'nocturnal_active_forage') {
        e.aiState = 'nocturnal_active_forage';
      } else {
        e.aiState = 'territory_patrol';
      }
    } else {
      e.aiState = isSlime ? 'slime_breathe' : e.creatureId === 'wild_boar' ? 'graze' : 'idle';
    }

    e.animState = this._mapAiToRigAnimState(e.aiState, e.creatureId);
  }

  _advanceEntityMovement(e, velX, velZ, dt, sidewaysFacing = false) {
    const speed = Math.hypot(velX, velZ);
    if (speed < 1e-5) return;

    const bound = this.worldBoundM;
    const dirX = velX / speed;
    const dirZ = velZ / speed;
    const stepDist = speed * dt;
    const probeDist = Math.max(stepDist, e.radius * 0.6 + 0.28);

    const nx = clamp(e.x + velX * dt, -bound, bound);
    const nz = clamp(e.z + velZ * dt, -bound, bound);
    const probeX = clamp(e.x + dirX * probeDist, -bound, bound);
    const probeZ = clamp(e.z + dirZ * probeDist, -bound, bound);

    if (this._canEntityOccupy(e, nx, nz) && this._canEntityOccupy(e, probeX, probeZ)) {
      e.x = nx;
      e.z = nz;
      const moveYaw = Math.atan2(velX, velZ) + (sidewaysFacing ? Math.PI * 0.5 : 0);
      e.yaw += wrapAngle(moveYaw - e.yaw) * Math.min(1, dt * 10.0);
      return;
    }

    const norm = this._estimateBlockingNormal(e, probeX, probeZ);
    const t1x = -norm.nz;
    const t1z = norm.nx;
    const t2x = norm.nz;
    const t2z = -norm.nx;
    const dot1 = dirX * t1x + dirZ * t1z;
    const dot2 = dirX * t2x + dirZ * t2z;
    const preferT1 = Math.abs(dot1 - dot2) < 0.08 ? (e.variantSeed & 1) === 0 : dot1 >= dot2;
    const tx = preferT1 ? t1x : t2x;
    const tz = preferT1 ? t1z : t2z;

    const slideOptions = [
      [tx + norm.nx * 0.28, tz + norm.nz * 0.28],
      [-tx + norm.nx * 0.28, -tz + norm.nz * 0.28],
      [norm.nx, norm.nz],
    ];

    for (let i = 0; i < slideOptions.length; i++) {
      const [sxDir, szDir] = slideOptions[i];
      const len = Math.hypot(sxDir, szDir) || 1.0;
      const ux = sxDir / len;
      const uz = szDir / len;
      const candX = clamp(e.x + ux * stepDist * 0.9, -bound, bound);
      const candZ = clamp(e.z + uz * stepDist * 0.9, -bound, bound);
      if (this._canEntityOccupy(e, candX, candZ)) {
        e.x = candX;
        e.z = candZ;
        e.vx = ux;
        e.vz = uz;
        e.roamTargetX = clamp(e.x + ux * 4.0, -bound + 4, bound - 4);
        e.roamTargetZ = clamp(e.z + uz * 4.0, -bound + 4, bound - 4);
        const slideYaw = Math.atan2(ux, uz) + (sidewaysFacing ? Math.PI * 0.5 : 0);
        e.yaw += wrapAngle(slideYaw - e.yaw) * Math.min(1, dt * 12.0);
        return;
      }
    }

    e.roamTargetX = e.homeX;
    e.roamTargetZ = e.homeZ;
  }

  /* --------------------------------------------------------------------------
   * Gameplay Hooks: Ranged/Spell Hunting, Taming, Animal Speech & Fishing
   * ------------------------------------------------------------------------ */

  huntFaunaWithRangedOrSpell(entityId, damageAmount = 18, attackerOptions = {}) {
    const entity = this.entityById.get(entityId);
    if (!entity || !entity.alive) {
      return { hit: false, reason: 'target_unavailable' };
    }

    const studiedBonus = this.monsterEcologyCompendium.get(entity.creatureId);
    const damageMult = studiedBonus ? 1.0 + studiedBonus.critChanceBonus + studiedBonus.weaknessCounterHitBonus * 0.5 : 1.0;
    const actualDamage = Math.max(1, Math.round((Number(damageAmount) || 1) * damageMult));
    entity.hp = Math.max(0, entity.hp - actualDamage);

    if (entity.herdId) {
      const herd = this.socialHerdById.get(entity.herdId);
      if (herd && !herd.isHostilePack && !herd.isAerialFlock && !herd.isMarinePod) {
        const srcPos = attackerOptions.attackerPos || { x: entity.x - 1, z: entity.z - 1 };
        const ax = entity.x - srcPos.x;
        const az = entity.z - srcPos.z;
        const aLen = Math.hypot(ax, az) || 1.0;
        herd.collectiveVx = ax / aLen;
        herd.collectiveVz = az / aLen;
        herd.headingYaw = Math.atan2(herd.collectiveVx, herd.collectiveVz);
        herd.herdState = 'herd_stampede_flee';
        herd.stateTimer = 3.2;
      }
    }

    for (let i = 0; i < this.entities.length; i++) {
      const other = this.entities[i];
      if (!other.alive || other.uid === entity.uid) continue;
      if (other.temperament === 'skittish_herbivore' || other.temperament === 'skittish_waterfowl') {
        const dist = Math.hypot(other.x - entity.x, other.z - entity.z);
        if (dist <= 11.5) {
          other.aiState = 'startled_flee';
          other.animState = 'startled_flee';
          other.vx = (other.x - entity.x) / Math.max(0.2, dist);
          other.vz = (other.z - entity.z) / Math.max(0.2, dist);
          other.stateTimer = 3.0;
        }
      }
    }

    if (entity.hp <= 0) {
      entity.alive = false;
      entity.aiState = 'dead';
      entity.animState = 'dead';
      const bonusChance = attackerOptions.survivalBonus ? 0.18 : 0.0;
      const loot = rollFaunaLoot(entity.creatureId, `${this.seed}::kill::${entity.uid}`, bonusChance);
      return {
        hit: true,
        defeated: true,
        entityUid: entity.uid,
        creatureId: entity.creatureId,
        nameZh: entity.nameZh,
        position: { x: entity.x, y: entity.y, z: entity.z },
        loot,
      };
    }

    if (entity.temperament === 'skittish_herbivore' || entity.temperament === 'skittish_waterfowl') {
      entity.aiState = 'startled_flee';
      entity.animState = 'startled_flee';
      entity.stateTimer = 3.2;
      if (attackerOptions.attackerPos) {
        const dx = entity.x - attackerOptions.attackerPos.x;
        const dz = entity.z - attackerOptions.attackerPos.z;
        const d = Math.hypot(dx, dz) || 1.0;
        entity.vx = dx / d;
        entity.vz = dz / d;
      }
    } else {
      entity.aiState = 'attack';
      entity.animState = 'attack';
      entity.stateTimer = 1.6;
    }

    return {
      hit: true,
      defeated: false,
      entityUid: entity.uid,
      creatureId: entity.creatureId,
      remainingHp: entity.hp,
      maxHp: entity.maxHp,
    };
  }

  _resolveTargetCreatureEntity(creatureIdOrUid, preferWorkingRole = null, nearPos = null) {
    if (!creatureIdOrUid) return null;
    const direct = this.entityById.get(creatureIdOrUid);
    if (direct && direct.alive) return direct;

    const key = String(creatureIdOrUid).trim();
    const px = Number(nearPos?.x ?? this._focusPos.x ?? 0);
    const pz = Number(nearPos?.z ?? this._focusPos.z ?? 0);

    let best = null;
    let bestScore = Infinity;
    for (let i = 0; i < this.entities.length; i++) {
      const e = this.entities[i];
      if (!e || !e.alive) continue;
      const matchesId = e.creatureId === key || e.workingRole === key || e.uid === key;
      if (!matchesId) continue;
      if (preferWorkingRole && e.workingRole !== preferWorkingRole) continue;
      const d = Math.hypot(e.x - px, e.z - pz);
      if (d < bestScore) {
        bestScore = d;
        best = e;
      }
    }
    if (best) return best;

    for (let i = 0; i < this.entities.length; i++) {
      const e = this.entities[i];
      if (e && e.alive && (e.creatureId === key || e.workingRole === key)) {
        return e;
      }
    }
    return null;
  }

  _spawnDiscoveryHighlightBeacon3D(node) {
    if (!this.discoveryBeaconGroup || !node) return null;
    const vs = 0.14;
    const colorHex =
      node.nodeType === 'rare_ore_vein'
        ? 0x38bdf8
        : node.nodeType === 'secret_realm_chest'
          ? 0xfacc15
          : 0x34d399;
    const tpl = getOrBuildLairPropTemplate(
      `fauna_discovery_beacon_${node.nodeType}`,
      vs,
      { x: -1.5 * vs, y: 0, z: -1.5 * vs },
      () => {
        const vol = new MicroVoxelVolume(3, 12, 3);
        vol.box(0, 0, 0, 2, 1, 2, 0x475569, MAT_METAL);
        vol.box(1, 2, 1, 1, 10, 1, colorHex, MAT_EMISSIVE);
        vol.set(1, 11, 1, 0xffffff, MAT_EMISSIVE);
        return vol;
      }
    );
    const marker = instantiateLairPropMesh(
      `DiscoveryBeacon_${node.nodeId}`,
      tpl,
      this.materials,
      node.x,
      node.y,
      node.z,
      0,
      1.0
    );
    marker.userData.discoveryNode = node;
    this.discoveryBeaconGroup.add(marker);
    return marker;
  }

  interactWithWildCreature(creatureId, actionType = 'auto', partyContext = {}) {
    const act = String(actionType || 'auto').trim().toLowerCase();
    const ctx = partyContext && typeof partyContext === 'object' ? partyContext : {};
    const wantsRoadTradeOrIntel =
      act === 'trade' ||
      act === 'buy_supplies' ||
      act === 'ask_intel' ||
      act === 'bandit_intel' ||
      act === 'rumor' ||
      act === 'road_interact';

    const entity = this._resolveTargetCreatureEntity(
      creatureId,
      wantsRoadTradeOrIntel ? 'wandering_peddler_pack_donkey' : null,
      ctx.playerPos || ctx.position || null
    );
    if (!entity || !entity.alive) {
      return {
        success: false,
        reason: 'creature_unavailable',
        unlockedMountId: null,
        unlockedPackBeastId: null,
        message: '目标野生生物不在附近或已离开。',
      };
    }

    const tableEntry = FAUNA_LOOT_AND_INGREDIENT_TABLE[entity.creatureId] || {};
    const pheno = entity.geneticPhenotype || resolveCreatureGeneticPhenotype(entity.creatureId, entity.variantSeed);

    // V18 Action A: study_monster_ecology (撰写《迷宫魔物生态观察笔记》 -> 解锁生态弱点图鉴标识 + 暴击/弱点命中提升 + saga_01/07/09 回响)
    if (
      act === 'study_monster_ecology' ||
      act === 'observe_ecology' ||
      act === 'write_ecology_notes' ||
      act === 'study_ecology'
    ) {
      return this._executeStudyMonsterEcology(entity, pheno, tableEntry, ctx);
    }

    // V18 Action B: harvest_mandrake (拔取曼德拉草 -> 检测隔音绒耳罩或温蜂蜜红茶 vs 尖啸精神震荡检定!)
    if (
      act === 'harvest_mandrake' ||
      act === 'pull_mandrake' ||
      (entity.creatureId === 'screaming_mandrake' && (act === 'auto' || act === 'harvest' || act === 'forage'))
    ) {
      return this._executeHarvestMandrake(entity, pheno, tableEntry, ctx);
    }

    // V18 Action C: forage_isekai_ingredient (果皮投喂净水史莱姆 / 修剪走路菇孢子移栽农庄 / 采巴罗梅茨熟果排 / 亲近一角兔解锁随行与农庄吉祥物!)
    const isIsekaiForageSpecies =
      entity.creatureId === 'gelatinous_mana_slime' ||
      entity.creatureId === 'walking_shriek_mushroom' ||
      entity.creatureId === 'barometz_plant_lamb' ||
      entity.creatureId === 'horned_almiraj_rabbit' ||
      entity.creatureId === 'dryad_blossom_spirit' ||
      entity.creatureId === 'kelpie_water_steed' ||
      entity.creatureId === 'dungeon_cleaner_beetle' ||
      entity.creatureId === 'harpy_cliff_songstress';
    if (
      act === 'forage_isekai_ingredient' ||
      act === 'extract_slime_core' ||
      act === 'feed_fruit_peel' ||
      act === 'trim_mushroom_spores' ||
      act === 'harvest_barometz' ||
      act === 'befriend_almiraj' ||
      (isIsekaiForageSpecies && (act === 'auto' || act === 'forage' || act === 'feed_friendly'))
    ) {
      return this._executeForageIsekaiIngredient(entity, pheno, tableEntry, act, ctx);
    }

    if (
      (entity.workingRole && (act === 'auto' || act === 'interact' || wantsRoadTradeOrIntel)) ||
      wantsRoadTradeOrIntel
    ) {
      const rec =
        this.roadsideWorkingBeasts.find((r) => r.entityUid === entity.uid) ||
        this.roadsideWorkingBeasts[0] || {
          peddlerNameZh: entity.peddlerNameZh || '官道游方货郎',
          roadTier: entity.roadTier || 'wagon_road',
          banditIntel: entity.banditIntel || this._resolveNearestHostileIntel(entity.x, entity.z),
          tradeCatalog: [
            { itemId: 'crisp_mountain_carrot', nameZh: '农庄脆甜胡萝卜', priceGold: 6, stock: 8 },
            { itemId: 'wild_acorn_and_apple', nameZh: '蜜渍红苹果袋', priceGold: 8, stock: 6 },
            { itemId: 'feed_prime_venison_jerky', nameZh: '霜岭精熏鹿肉干', priceGold: 18, stock: 5 },
          ],
        };

      let purchasedItem = null;
      if (ctx.buyItemId) {
        const found = rec.tradeCatalog.find((it) => it.itemId === ctx.buyItemId) || rec.tradeCatalog[0];
        if (found && found.stock > 0) {
          found.stock = Math.max(0, found.stock - 1);
          purchasedItem = { itemId: found.itemId, nameZh: found.nameZh, qty: 1, paidGold: found.priceGold };
        }
      }

      entity.pacifiedTimer = 45.0;
      entity.aiState = 'pacified';
      entity.animState = 'pacified';

      const intel = rec.banditIntel;
      const msg = purchasedItem
        ? `${rec.peddlerNameZh}拍了拍满载货篓的${pheno.coatLabelZh}，递给你【${purchasedItem.nameZh}】，并低声提醒：${intel.rumorTextZh}`
        : `${rec.peddlerNameZh}牵着${pheno.coatLabelZh}沿道肩歇脚饮水，向你展示行囊补给并告知前方敌情：${intel.directionHintZh}属【${intel.territoryNameZh}】，${intel.rumorTextZh}`;

      return {
        success: true,
        ok: true,
        interactionCategory: 'roadside_working_beast',
        entityUid: entity.uid,
        creatureId: entity.creatureId,
        workingRole: entity.workingRole || 'wandering_peddler_pack_donkey',
        roadTier: rec.roadTier,
        peddlerNameZh: rec.peddlerNameZh,
        tradeCatalog: rec.tradeCatalog.map((it) => ({ ...it })),
        purchasedItem,
        banditIntel: { ...intel },
        unlockedMountId: null,
        unlockedPackBeastId: null,
        message: msg,
      };
    }

    const tamingSpec = tableEntry.tamingSpec;
    const isTameAction =
      act === 'tame' ||
      act === 'feed' ||
      act === 'feed_and_tame' ||
      act === 'hire' ||
      act === 'hire_pack_camel' ||
      act === 'hire_pack_beast' ||
      act === 'mount' ||
      act === 'tame_mount' ||
      act === 'adopt_pack_beast' ||
      act === 'animal_handling' ||
      (act === 'auto' && Boolean(tamingSpec?.canTame));

    if (tamingSpec?.canTame && isTameAction) {
      const rawFeed = String(ctx.feedItem || ctx.feedItemId || ctx.itemId || '').trim().toLowerCase();
      let matchedFeed =
        rawFeed && tamingSpec.acceptedFeeds.some((f) => rawFeed.includes(f) || f.includes(rawFeed))
          ? rawFeed
          : null;
      if (!matchedFeed && Array.isArray(ctx.inventory)) {
        for (const invItem of ctx.inventory) {
          const idStr = String(typeof invItem === 'string' ? invItem : invItem?.itemId || '').toLowerCase();
          if (idStr && tamingSpec.acceptedFeeds.some((f) => idStr.includes(f) || f.includes(idStr))) {
            matchedFeed = idStr;
            break;
          }
        }
      }

      const classBonus = ctx.classId === 'druid' || ctx.classId === 'ranger' ? 4 : 0;
      const handlingBonus =
        Number(ctx.animalHandlingBonus ?? ctx.wisdomMod ?? 3) + classBonus + (matchedFeed ? 8 : 0);
      const deterministicRoll =
        ctx.skillRoll !== undefined
          ? Number(ctx.skillRoll)
          : 12 + ((Math.abs(entity.variantSeed) + this.tamedCreatures.length * 7) % 8);
      const totalCheck = deterministicRoll + handlingBonus;
      const dc = Number(tamingSpec.animalHandlingDC || 12);
      const hiredWithGold =
        Boolean(tamingSpec.canHire) &&
        (act === 'hire' || act === 'hire_pack_camel' || act === 'hire_pack_beast') &&
        Number(ctx.gold ?? 999) >= Number(tamingSpec.hireCostGold || 45);
      const passed = Boolean(matchedFeed) || hiredWithGold || Boolean(ctx.autoSucceed) || totalCheck >= dc;

      if (!passed) {
        entity.aiState = 'alert';
        entity.animState = 'alert';
        entity.stateTimer = 1.8;
        return {
          success: false,
          interactionCategory: 'tame_transport_or_pack',
          reason: 'animal_handling_check_failed',
          entityUid: entity.uid,
          creatureId: entity.creatureId,
          animalHandlingCheck: { roll: deterministicRoll, bonus: handlingBonus, total: totalCheck, dc, passed: false },
          unlockedMountId: null,
          unlockedPackBeastId: null,
          message: `${pheno.coatLabelZh}（体型 ${pheno.overallScale}x）警觉地后退了半步。建议投喂【${tamingSpec.preferredFeedNameZh}】或由游侠与德鲁伊安抚后再试。`,
        };
      }

      entity.isTamed = true;
      entity.isAerialSoarer = false;
      entity.pacifiedTimer = 300.0;
      entity.aiState = 'pacified';
      entity.animState = 'pacified';
      this._clampSingleEntityVerticalAndSlope(entity, 0.05);
      if (entity.rigGroup) {
        entity.rigGroup.position.set(entity.x, entity.y, entity.z);
      }

      const unlockedMountId = tamingSpec.unlockedMountId || null;
      const unlockedPackBeastId = tamingSpec.unlockedPackBeastId || null;

      if (unlockedMountId) {
        this.unlockedMountIds.add(unlockedMountId);
        if (tamingSpec.compatibleSystemMountId) {
          this.unlockedMountIds.add(tamingSpec.compatibleSystemMountId);
        }
        this.activeMountId = unlockedMountId;
        ctx.activeMountId = unlockedMountId;
        if (Array.isArray(ctx.unlockedMounts) && !ctx.unlockedMounts.includes(unlockedMountId)) {
          ctx.unlockedMounts.push(unlockedMountId);
        } else if (ctx.unlockedMounts instanceof Set) {
          ctx.unlockedMounts.add(unlockedMountId);
        }
      }

      if (unlockedPackBeastId) {
        this.unlockedPackBeastIds.add(unlockedPackBeastId);
        this.activePackBeastId = unlockedPackBeastId;
        ctx.activePackBeastId = unlockedPackBeastId;
        if (tamingSpec.carryCapacityBonusKg) {
          ctx.carryCapacityBonusKg = (Number(ctx.carryCapacityBonusKg) || 0) + tamingSpec.carryCapacityBonusKg;
        }
        if (Array.isArray(ctx.unlockedPackBeasts) && !ctx.unlockedPackBeasts.includes(unlockedPackBeastId)) {
          ctx.unlockedPackBeasts.push(unlockedPackBeastId);
        } else if (ctx.unlockedPackBeasts instanceof Set) {
          ctx.unlockedPackBeasts.add(unlockedPackBeastId);
        }
      }

      this.tamedCreatures.push({
        entityUid: entity.uid,
        creatureId: entity.creatureId,
        coatLabelZh: pheno.coatLabelZh,
        overallScale: pheno.overallScale,
        unlockedMountId,
        unlockedPackBeastId,
      });

      const roleDescZh =
        unlockedMountId && unlockedPackBeastId
          ? '已解锁并切换为当前队伍的随行负重驮兽与代步坐骑'
          : unlockedPackBeastId
            ? '已解锁并编入当前队伍成为随行负重驮驴'
            : tamingSpec.canFly
              ? '已解锁并切换为当前队伍的高空翱翔飞行坐骑'
              : '已解锁并切换为当前队伍的陆地疾驰交通坐骑';

      const methodDescZh = matchedFeed
        ? `享用了你投喂的【${tamingSpec.preferredFeedNameZh}】`
        : `通过温和驯兽检定（${totalCheck} >= DC ${dc}）`;

      return {
        success: true,
        ok: true,
        tamed: true,
        interactionCategory: 'tame_transport_or_pack',
        entityUid: entity.uid,
        creatureId: entity.creatureId,
        nameZh: entity.nameZh,
        geneticPhenotype: pheno,
        consumedFeed: matchedFeed,
        animalHandlingCheck: { roll: deterministicRoll, bonus: handlingBonus, total: totalCheck, dc, passed: true },
        unlockedMountId,
        compatibleSystemMountId: tamingSpec.compatibleSystemMountId || unlockedMountId,
        unlockedPackBeastId,
        carryCapacityBonusKg: tamingSpec.carryCapacityBonusKg || 0,
        canFly: Boolean(tamingSpec.canFly),
        message: `${pheno.coatLabelZh}（${pheno.ageRankLabelZh}，体型 ${pheno.overallScale}x）${methodDescZh}后温顺地低头蹭了蹭你的掌心，${roleDescZh}！`,
      };
    }

    // Druid Grove Ancient Moss Treant: Gifting herbs grants Nature's Sanctuary Buff
    if (
      tableEntry.sanctuarySpec?.canBless &&
      (act === 'auto' || act === 'gift_herb' || act === 'bless' || act === 'feed' || act === 'interact')
    ) {
      const spec = tableEntry.sanctuarySpec;
      entity.pacifiedTimer = 120.0;
      entity.aiState = 'pacified';
      entity.animState = 'cast';
      const blessingRecord = {
        buffId: spec.buffId,
        buffNameZh: spec.buffNameZh,
        grantedByEntityUid: entity.uid,
        grantedBySpecies: entity.creatureId,
        acBonus: spec.acBonus,
        regenHpPerTurn: spec.regenHpPerTurn,
        poisonResistance: spec.poisonResistance,
        durationSec: spec.durationSec,
      };
      this.grantedNatureBlessings.push(blessingRecord);
      if (Array.isArray(ctx.activeBuffs)) {
        ctx.activeBuffs.push(blessingRecord);
      }
      return {
        success: true,
        ok: true,
        interactionCategory: 'druid_treant_sanctuary_blessing',
        entityUid: entity.uid,
        creatureId: entity.creatureId,
        nameZh: entity.nameZh,
        geneticPhenotype: pheno,
        grantedBuff: blessingRecord,
        unlockedMountId: null,
        unlockedPackBeastId: null,
        message: `${pheno.coatLabelZh}温和地接过你敬献的【${spec.preferredHerbNameZh}】，琥珀树脂双眸亮起柔和翠芒，为你降下【${spec.buffNameZh}】（护甲 +${spec.acBonus}，每回合自然恢复 +${spec.regenHpPerTurn} HP，获得毒素抗性）！`,
      };
    }

    // Mistfen Giant Salamander: Gentle feeding secretes rare Alchemical Mucus without combat
    if (
      tableEntry.alchemicalSpec?.canSecreteMucus &&
      (act === 'auto' || act === 'harvest_mucus' || act === 'feed' || act === 'interact')
    ) {
      const spec = tableEntry.alchemicalSpec;
      entity.pacifiedTimer = 95.0;
      entity.aiState = 'pacified';
      entity.animState = 'pacified';
      const harvestedItem = { ...spec.secretedItem };
      if (Array.isArray(ctx.inventory)) {
        ctx.inventory.push(harvestedItem);
      }
      return {
        success: true,
        ok: true,
        interactionCategory: 'alchemical_mucus_secretion',
        entityUid: entity.uid,
        creatureId: entity.creatureId,
        nameZh: entity.nameZh,
        geneticPhenotype: pheno,
        harvestedItem,
        unlockedMountId: null,
        unlockedPackBeastId: null,
        message: `${pheno.coatLabelZh}舒展三对羽状外鳃吞下【${spec.preferredFeedNameZh}】，温顺地分泌出珍贵的【${harvestedItem.nameZh} x${harvestedItem.qty}】！`,
      };
    }

    const isGuidingSpecies =
      entity.creatureId === 'red_fox' ||
      entity.creatureId === 'highland_hunting_falcon' ||
      entity.creatureId === 'steppe_hunting_falcon' ||
      entity.creatureId === 'clockwork_carrier_beetle' ||
      entity.creatureId === 'truffle_wild_boar' ||
      entity.creatureId === 'dune_fennec_fox' ||
      Boolean(tableEntry.guidingSpec?.canGuide) ||
      act === 'guide' ||
      act === 'scout' ||
      act === 'prospect' ||
      act === 'follow_rooting' ||
      act === 'forage_truffle' ||
      act === 'highlight_nodes';

    if (isGuidingSpecies || tableEntry.peacefulInteraction) {
      entity.pacifiedTimer = 80.0;
      const isFalconSoarer =
        entity.creatureId === 'highland_hunting_falcon' ||
        entity.creatureId === 'steppe_hunting_falcon';
      entity.aiState = isFalconSoarer ? 'soar' : entity.creatureId === 'snow_crane' ? 'wing_spread' : 'pacified';
      entity.animState = isFalconSoarer ? 'soar' : entity.creatureId === 'snow_crane' ? 'wing_spread' : 'pacified';

      const scoutRadiusM = Number(tableEntry.guidingSpec?.scoutRadiusM || (isFalconSoarer ? 180 : 85));
      const nearestAmbushIntel = isFalconSoarer ? this._resolveNearestHostileIntel(entity.x, entity.z) : null;

      const nodeBlueprints =
        entity.creatureId === 'steppe_hunting_falcon'
          ? [
              {
                nodeType: 'rare_ore_vein',
                titleZh: '苍风猎隼 180m 高空锁定的高原秘银富矿脉',
                rewards: [{ itemId: 'mat_pure_mithril_ore', nameZh: '纯耀秘银原矿', qty: 3 }],
              },
              {
                nodeType: 'secret_realm_chest',
                titleZh: '苍风猎隼 180m 侦察标记的荒原古游牧秘匣',
                rewards: [{ itemId: 'loot_mimic_hoard_gold_pouch', nameZh: '古游牧金币袋', qty: 2 }],
              },
              {
                nodeType: 'ambusher_outpost',
                titleZh: `苍风猎隼 180m 预警侦知的敌军伏兵哨点（${nearestAmbushIntel?.territoryNameZh || '荒原伏兵'}）`,
                rewards: [{ itemId: 'feed_prime_venison_jerky', nameZh: '截获斥候风干肉条', qty: 2 }],
              },
            ]
          : entity.creatureId === 'clockwork_carrier_beetle'
            ? [
                {
                  nodeType: 'rare_ore_vein',
                  titleZh: '发条甲虫光谱测绘锁定的秘银石英共生矿脉',
                  rewards: [{ itemId: 'mat_pure_mithril_ore', nameZh: '纯耀秘银原矿', qty: 3 }],
                },
                {
                  nodeType: 'ancient_relic_cache',
                  titleZh: '发条甲虫探地齿轮定位的先民考古遗物箱',
                  rewards: [{ itemId: 'mat_antique_brass_escapement_gear', nameZh: '先民精密黄铜星盘件', qty: 2 }],
                },
              ]
            : entity.creatureId === 'truffle_wild_boar'
              ? [
                  {
                    nodeType: 'rare_truffle_patch',
                    titleZh: '拱松露野猪鼻盘翻出的千年古橡黑松露窝',
                    rewards: [{ itemId: 'ing_oakwood_black_truffle', nameZh: '林间黑松露', qty: 3 }],
                  },
                ]
              : entity.creatureId === 'highland_hunting_falcon'
                ? [
              {
                nodeType: 'rare_ore_vein',
                titleZh: '猎隼高空锁定的纯耀秘银富矿脉',
                rewards: [{ itemId: 'mat_pure_mithril_ore', nameZh: '纯耀秘银原矿', qty: 2 }],
              },
              {
                nodeType: 'secret_realm_chest',
                titleZh: '猎隼盘旋标记的断崖秘境古宝箱',
                rewards: [{ itemId: 'loot_mimic_hoard_gold_pouch', nameZh: '秘境古金币袋', qty: 1 }],
              },
            ]
          : [
              {
                nodeType: 'rare_truffle_patch',
                titleZh: '灵狐嗅探高亮的古橡树根黑松露窝',
                rewards: [{ itemId: 'ing_oakwood_black_truffle', nameZh: '林间黑松露', qty: 3 }],
              },
              {
                nodeType: 'secret_realm_chest',
                titleZh: '灵狐引路标记的石墙隐秘藏宝箱',
                rewards: [{ itemId: 'ing_saffron_spice_pouch', nameZh: '金华藏红花香料袋', qty: 2 }],
              },
            ];

      const newlyHighlighted = [];
      for (let i = 0; i < nodeBlueprints.length; i++) {
        const bp = nodeBlueprints[i];
        const ang = ((entity.variantSeed % 17) + i * 2.1) % (Math.PI * 2);
        const dist = 6.2 + i * 3.4;
        const safePt = this._resolveSafeTerrestrialPoint(
          entity.homeX + Math.cos(ang) * dist,
          entity.homeZ + Math.sin(ang) * dist,
          0.45,
          { ignoreEntities: true }
        );
        const nodeRecord = {
          nodeId: `guided_node_${entity.uid}_${i + 1}`,
          guidedByEntityUid: entity.uid,
          guidedBySpecies: entity.creatureId,
          nodeType: bp.nodeType,
          titleZh: bp.titleZh,
          macroTerrain: entity.macroTerrain,
          x: Number(safePt.x.toFixed(2)),
          y: Number(safePt.y.toFixed(2)),
          z: Number(safePt.z.toFixed(2)),
          highlighted: true,
          rewards: bp.rewards.map((r) => ({ ...r })),
        };
        this.highlightedResourceNodes.push(nodeRecord);
        this.discoveredHiddenCaches.push(nodeRecord);
        this._spawnDiscoveryHighlightBeacon3D(nodeRecord);
        newlyHighlighted.push(nodeRecord);
      }

      const feedLabel =
        tableEntry.guidingSpec?.preferredFeedNameZh ||
        tableEntry.peacefulInteraction?.preferredFeedNameZh ||
        '美味肉干与浆果';
      const titles = newlyHighlighted.map((n) => `【${n.titleZh}】`).join('与');

      return {
        success: true,
        ok: true,
        interactionCategory: 'scout_highlight_discovery',
        entityUid: entity.uid,
        creatureId: entity.creatureId,
        nameZh: entity.nameZh,
        geneticPhenotype: pheno,
        scoutRadiusM,
        ambushIntel: nearestAmbushIntel,
        highlightedNodes: newlyHighlighted,
        unlockedMountId: null,
        unlockedPackBeastId: null,
        message: `${pheno.coatLabelZh}欢快地享用了${feedLabel}，立即在 ${scoutRadiusM}m 范围内为你侦察并高亮标记了${titles}！`,
      };
    }

    return {
      success: false,
      reason: 'hostile_or_untameable_creature',
      entityUid: entity.uid,
      creatureId: entity.creatureId,
      hostileFactionId: entity.hostileFactionId,
      unlockedMountId: null,
      unlockedPackBeastId: null,
      message: `${entity.nameZh}充满敌意与野性，无法直接投喂驯服。可尝试远距执行【观察生态】记录魔物习性以洞察其弱点！`,
    };
  }

  /* --------------------------------------------------------------------------
   * V18 Delicious-in-Dungeon & Isekai Ecological Interaction Implementations
   * ------------------------------------------------------------------------ */

  _recordSagaCausalEcho(sagaId, unlockedFlag, echoTextZh, ctx = {}) {
    const shortSagaId = String(sagaId).slice(0, 7);
    const echoRecord = {
      sagaId,
      shortSagaId,
      unlockedFlag,
      echoTextZh,
      timestampSec: Number(this._elapsed.toFixed(2)),
    };
    if (!this.triggeredSagaEchoes.some((e) => e.unlockedFlag === unlockedFlag)) {
      this.triggeredSagaEchoes.push(echoRecord);
    }
    if (Array.isArray(ctx.unlockedStoryFlags) && !ctx.unlockedStoryFlags.includes(unlockedFlag)) {
      ctx.unlockedStoryFlags.push(unlockedFlag);
    } else if (ctx.unlockedStoryFlags instanceof Set) {
      ctx.unlockedStoryFlags.add(unlockedFlag);
    }
    return echoRecord;
  }

  _partyHasItemMatching(ctx = {}, keywords = []) {
    const pools = [];
    for (const field of ['feedItem', 'feedItemId', 'itemId', 'consumableId', 'toolId', 'headgearId']) {
      if (ctx[field]) pools.push(String(ctx[field]));
    }
    for (const arrField of ['inventory', 'equippedItems', 'equipment', 'activeBuffs']) {
      const val = ctx[arrField];
      if (Array.isArray(val)) {
        for (const it of val) {
          if (typeof it === 'string') pools.push(it);
          else if (it && typeof it === 'object') {
            pools.push(String(it.itemId || it.id || it.buffId || it.nameZh || it.name || ''));
          }
        }
      } else if (val && typeof val === 'object') {
        for (const v of Object.values(val)) {
          if (typeof v === 'string') pools.push(v);
          else if (v && typeof v === 'object') pools.push(String(v.itemId || v.id || v.nameZh || ''));
        }
      }
    }
    for (const raw of pools) {
      const lower = raw.toLowerCase();
      for (const kw of keywords) {
        if (lower.includes(kw.toLowerCase())) return raw;
      }
    }
    return null;
  }

  _executeHarvestMandrake(entity, pheno, tableEntry, ctx = {}) {
    const hasEarmuffsFlag = Boolean(
      ctx.hasSoundproofEarmuffs ||
      ctx.wearingEarmuffs ||
      ctx.earmuffsEquipped ||
      this._partyHasItemMatching(ctx, [
        'earmuff',
        'soundproof',
        'beeswax_wool',
        'silence_hood',
        '隔音绒耳罩',
        '隔音耳罩',
        '蜂蜡绵羊耳罩',
      ])
    );
    const hasWarmHoneyTea = Boolean(
      ctx.hasPouredHoneyBlackTea ||
      ctx.usedWarmHoneyTea ||
      ctx.pouredHoneyTea ||
      this._partyHasItemMatching(ctx, [
        'honey_black_tea',
        'warm_honey_tea',
        'milk_black_tea',
        'mandrake_tea',
        '温蜂蜜红茶',
        '牛奶红茶',
        '蜂蜜红茶',
      ])
    );

    const protectedHarvest = Boolean(hasEarmuffsFlag || hasWarmHoneyTea);
    entity.isMandrakeUprooted = true;

    if (protectedHarvest) {
      entity.alive = false;
      entity.aiState = 'dead';
      entity.animState = 'dead';
      const protectionMethodZh = hasWarmHoneyTea && hasEarmuffsFlag
        ? '佩戴【炼金隔音绒耳罩】并浇入【温蜂蜜红茶】'
        : hasWarmHoneyTea
          ? '缓缓浇入【温蜂蜜红茶】令曼德拉草酣睡滑出泥床'
          : '全队戴好【炼金隔音绒耳罩】隔绝高频尖啸';

      const harvestedItems = [
        {
          itemId: 'ing_mandrake_plump_tuber_root',
          nameZh: '高品质《地下食材手册》甜脆曼德拉块根',
          category: 'cooking_dungeon_meshi',
          rarity: 'rare',
          qty: hasWarmHoneyTea ? 3 : 2,
          qualityTier: 'S',
        },
        {
          itemId: 'mana_stone_grade_d_mandrake',
          nameZh: '催眠草灵棱魔石(D级)',
          category: 'mana_stone',
          rarity: 'uncommon',
          manaStoneGrade: 'D',
          qty: 1,
        },
      ];
      if (Array.isArray(ctx.inventory)) {
        for (const it of harvestedItems) ctx.inventory.push({ ...it });
      }
      const sagaEcho = this._recordSagaCausalEcho(
        'saga_07_mandrake_midnight_choir_earmuffs',
        'saga_07_mandrake_gently_harvested',
        '薇薇安花房手札记载的温柔采药法果然灵验：喝饱温蜂蜜红茶或隔绝声波拔出的曼德拉块根汁液莹润饱满，药效与鲜甜度远胜硬拔干瘪货！',
        ctx
      );

      return {
        success: true,
        ok: true,
        interactionCategory: 'harvest_mandrake',
        entityUid: entity.uid,
        creatureId: entity.creatureId,
        nameZh: entity.nameZh,
        geneticPhenotype: pheno,
        protectedHarvest: true,
        usedSoundproofEarmuffs: hasEarmuffsFlag,
        usedWarmHoneyBlackTea: hasWarmHoneyTea,
        psychicShockCheck: null,
        psychicDamageTaken: 0,
        statusAfflicted: null,
        manaStoneGrade: 'D',
        harvestedItems,
        sagaEcho,
        unlockedMountId: null,
        unlockedPackBeastId: null,
        message: `你通过${protectionMethodZh}，毫发无伤地采获了白胖饱满的【高品质《地下食材手册》甜脆曼德拉块根 x${harvestedItems[0].qty}】与【催眠草灵棱魔石(D级)】，触发故事线回响（${sagaEcho.shortSagaId}）！`,
      };
    }

    // Unprotected raw pull -> Screaming Mandrake Psychic Shock Saving Throw!
    const dc = 15;
    const saveMod = Number(ctx.wisdomSaveMod ?? ctx.constitutionMod ?? ctx.wisdomMod ?? 1);
    const roll =
      ctx.skillRoll !== undefined
        ? Number(ctx.skillRoll)
        : 6 + ((Math.abs(entity.variantSeed) + Math.round(this._elapsed * 10)) % 9);
    const total = roll + saveMod;
    const savePassed = total >= dc;
    const psychicDamageTaken = savePassed ? 6 : 14;
    const statusAfflicted = savePassed ? 'ear_ringing_mild' : 'psychic_scream_stunned';

    entity.aiState = 'alert';
    entity.animState = 'attack';
    entity.stateTimer = 2.4;

    // Startle nearby skittish wildlife within 14m!
    for (let i = 0; i < this.entities.length; i++) {
      const other = this.entities[i];
      if (!other.alive || other.uid === entity.uid) continue;
      if (other.temperament === 'skittish_herbivore' || other.temperament === 'skittish_waterfowl') {
        const d = Math.hypot(other.x - entity.x, other.z - entity.z);
        if (d <= 14.0) {
          other.aiState = 'startled_flee';
          other.animState = 'startled_flee';
          other.vx = (other.x - entity.x) / Math.max(0.25, d);
          other.vz = (other.z - entity.z) / Math.max(0.25, d);
          other.stateTimer = 2.8;
        }
      }
    }

    const shriveledLoot = [
      {
        itemId: 'ing_shriveled_mandrake_tuber',
        nameZh: '惊叫缩水的苦涩曼德拉须根',
        category: 'cooking_dungeon_meshi',
        rarity: 'common',
        qty: 1,
        qualityTier: 'C',
      },
    ];
    if (Array.isArray(ctx.inventory)) {
      ctx.inventory.push({ ...shriveledLoot[0] });
    }
    if (typeof ctx.partyHp === 'number') {
      ctx.partyHp = Math.max(1, ctx.partyHp - psychicDamageTaken);
    }

    const sagaEcho = this._recordSagaCausalEcho(
      'saga_07_mandrake_midnight_choir_earmuffs',
      'saga_07_raw_pull_ear_ringing_lesson',
      '刺耳欲裂的高频尖叫震得全队耳膜嗡鸣——正如湿原路口药徒皮普吃过的苦头，下次务必备齐【炼金隔音绒耳罩】或浇入【温蜂蜜红茶】再拔！',
      ctx
    );

    return {
      success: true,
      ok: true,
      interactionCategory: 'harvest_mandrake',
      entityUid: entity.uid,
      creatureId: entity.creatureId,
      nameZh: entity.nameZh,
      geneticPhenotype: pheno,
      protectedHarvest: false,
      usedSoundproofEarmuffs: false,
      usedWarmHoneyBlackTea: false,
      psychicShockCheck: { roll, bonus: saveMod, total, dc, passed: savePassed },
      psychicDamageTaken,
      statusAfflicted,
      manaStoneGrade: null,
      harvestedItems: shriveledLoot,
      sagaEcho,
      unlockedMountId: null,
      unlockedPackBeastId: null,
      message: `未戴隔音耳罩亦未浇温蜂蜜红茶便强行拔起${entity.nameZh}！凄厉尖啸触发精神震荡检定（${total} vs DC ${dc}，${savePassed ? '豁免勉强减半' : '检定失败陷入耳鸣眩晕'}），受到 ${psychicDamageTaken} 点精神震荡伤害，仅获干瘪须根。`,
    };
  }

  _executeForageIsekaiIngredient(entity, pheno, tableEntry, act, ctx = {}) {
    entity.pacifiedTimer = 95.0;
    entity.aiState = 'pacified';
    entity.animState = 'pacified';

    const cid = entity.creatureId;
    const harvestedItems = [];
    let sagaEcho = null;
    let unlockedMascotId = null;
    let homesteadSporeBatch = null;
    let msg = '';

    if (cid === 'gelatinous_mana_slime') {
      const extractCore = act === 'extract_slime_core' || Boolean(ctx.extractManaCore);
      harvestedItems.push(
        {
          itemId: 'ing_dried_slime_gelatin_strips',
          nameZh: '晾干史莱姆凝胶粉条',
          category: 'cooking_dungeon_meshi',
          rarity: 'uncommon',
          qty: 2,
        },
        {
          itemId: 'item_purified_spring_water',
          nameZh: '史莱姆滤净甘泉水',
          category: 'cooking_liquid',
          rarity: 'common',
          qty: 2,
        },
        {
          itemId: 'mana_stone_grade_e_slime_core',
          nameZh: extractCore ? '摘取的八面体澄净凝胶魔核(E级)' : '史莱姆代谢凝结的净水微魔石(E级)',
          category: 'mana_stone',
          manaStoneGrade: 'E',
          rarity: 'uncommon',
          qty: 1,
        }
      );
      if (extractCore) {
        entity.alive = false;
        entity.aiState = 'dead';
        entity.animState = 'dead';
      }
      sagaEcho = this._recordSagaCausalEcho(
        'saga_09_slime_aqueduct_purification_project',
        'saga_09_wild_slime_fruit_peel_purification_verified',
        '投喂果皮与烤麦麸后，苍蓝净水史莱姆迅速滤净水垢并分泌出无酸弹牙的凝胶条，印证了水务司丞莱纳斯暗渠生态净水工程的实测结论！',
        ctx
      );
      msg = extractCore
        ? `你精准探入${pheno.coatLabelZh}果冻体腔摘出八面体【澄净凝胶魔核(E级)】，并滤净晾晒获得【晾干史莱姆凝胶粉条 x2】与【滤净甘泉水 x2】！`
        : `你用削下的果皮与麦麸亲近投喂${pheno.coatLabelZh}，史莱姆欢快鼓动八面体魔核，无损回馈【晾干史莱姆凝胶粉条 x2】、【史莱姆滤净甘泉水 x2】与净水微魔石（触发 ${sagaEcho.shortSagaId} 回响）！`;
    } else if (cid === 'walking_shriek_mushroom') {
      harvestedItems.push(
        {
          itemId: 'ing_walking_mushroom_cap_steak',
          nameZh: '阔伞走路菇厚切伞盖边',
          category: 'cooking_dungeon_meshi',
          rarity: 'common',
          qty: 2,
        },
        {
          itemId: 'seed_homestead_walking_mushroom_spores',
          nameZh: '可农庄移栽的走路菇活性孢子菌种',
          category: 'homestead_seed',
          homesteadTransplantable: true,
          rarity: 'rare',
          qty: 2,
        }
      );
      homesteadSporeBatch = {
        sporeItemId: 'seed_homestead_walking_mushroom_spores',
        subspeciesId: pheno.coatMorphId,
        subspeciesLabelZh: pheno.coatLabelZh,
        targetHomesteadPlot: 'sunbend_shaded_mushroom_log_bed',
        qty: 2,
      };
      this.homesteadTransplantedSpores.push(homesteadSporeBatch);
      if (Array.isArray(ctx.homesteadSeeds)) {
        ctx.homesteadSeeds.push({ ...homesteadSporeBatch });
      }
      sagaEcho = this._recordSagaCausalEcho(
        'saga_01_golden_country_chef',
        'saga_01_sustainable_harvest_learned',
        '遵循矮人森西在暗河水车屋亲授的“留柄放归、修边采孢”生态铁律，走路菇抖了抖圆伞迈着小短脚继续散步，孢子还可带回向阳河湾农庄移栽！',
        ctx
      );
      msg = `你轻柔修剪${pheno.coatLabelZh}肥厚伞边并收集菌褶孢粉，无损收获【阔伞走路菇厚切伞盖边 x2】与可移栽农庄的【走路菇活性孢子菌种 x2】（触发 ${sagaEcho.shortSagaId} 回响）！`;
    } else if (cid === 'barometz_plant_lamb') {
      harvestedItems.push(
        {
          itemId: 'ing_barometz_succulent_lamb_cutlet',
          nameZh: '植物羊巴罗梅茨熟果肉排',
          category: 'cooking_dungeon_meshi',
          rarity: 'epic',
          qty: 2,
        },
        {
          itemId: 'mana_stone_grade_c_barometz',
          nameZh: '金荚绵绒魔石(C级)',
          category: 'mana_stone',
          manaStoneGrade: 'C',
          rarity: 'rare',
          qty: 1,
        }
      );
      sagaEcho = this._recordSagaCausalEcho(
        'saga_01_golden_country_chef',
        'saga_01_barometz_vine_pod_harvested',
        '保留粗壮脐带母藤仅采熟透半裂的巴罗梅茨果排，果肉兼具帝王蟹丝缕甘甜与蜜桃清香，正是《百味魔物本草》推崇的上品！',
        ctx
      );
      msg = `你保留母藤脐带轻摘熟透果荚，收获梦幻食材【植物羊巴罗梅茨熟果肉排 x2】与【金荚绵绒魔石(C级)】（触发 ${sagaEcho.shortSagaId} 回响）！`;
    } else if (cid === 'horned_almiraj_rabbit') {
      unlockedMascotId = 'mascot_horned_almiraj_companion';
      this.unlockedMascotCompanionIds.add(unlockedMascotId);
      this.activeMascotCompanionId = unlockedMascotId;
      entity.isTamed = true;
      if (Array.isArray(ctx.unlockedMascots) && !ctx.unlockedMascots.includes(unlockedMascotId)) {
        ctx.unlockedMascots.push(unlockedMascotId);
      }
      ctx.activeMascotCompanionId = unlockedMascotId;
      harvestedItems.push({
        itemId: 'mat_almiraj_pearl_spiral_horn',
        nameZh: '一角兔赠予的幸运珍珠金蜕角护符',
        category: 'charm',
        rarity: 'rare',
        qty: 1,
      });
      sagaEcho = this._recordSagaCausalEcho(
        'saga_01_golden_country_chef',
        'saga_01_homestead_almiraj_mascot_bonded',
        '温顺的草原一角兔竖起长耳蹭向你的手心，既可随队预警迷宫陷阱，又能入驻向阳河湾农庄守护菜畦！',
        ctx
      );
      msg = `${pheno.coatLabelZh}欢快地啃完脆甜胡萝卜，额顶螺旋珍珠金角闪起微光，正式解锁为【农庄与随行吉祥物伙伴（${unlockedMascotId}）】并赠予蜕角护符！`;
    } else {
      const meta = ISEKAI_AND_DUNGEON_MONSTER_BY_ID[cid];
      const ing = meta?.culinaryIngredients?.[0];
      harvestedItems.push({
        itemId: ing?.itemId || tableEntry.ingredients?.[0]?.itemId || 'ing_isekai_foraged_specialty',
        nameZh: ing?.nameZh || tableEntry.ingredients?.[0]?.nameZh || `${entity.nameZh}生态特产`,
        category: 'cooking_dungeon_meshi',
        rarity: 'rare',
        qty: 2,
      });
      sagaEcho = this._recordSagaCausalEcho(
        tableEntry.sagaThreadId || 'saga_01_golden_country_chef',
        `isekai_foraged_${cid}`,
        `通过顺应习性的无损采集，你从${entity.nameZh}栖息处获取了珍贵迷宫生态馈赠。`,
        ctx
      );
      msg = `你顺应${pheno.coatLabelZh}的自然习性完成生态无损采集，获得【${harvestedItems[0].nameZh} x${harvestedItems[0].qty}】！`;
    }

    if (Array.isArray(ctx.inventory)) {
      for (const it of harvestedItems) ctx.inventory.push({ ...it });
    }

    return {
      success: true,
      ok: true,
      interactionCategory: 'forage_isekai_ingredient',
      entityUid: entity.uid,
      creatureId: cid,
      nameZh: entity.nameZh,
      geneticPhenotype: pheno,
      harvestedItems,
      homesteadSporeBatch,
      unlockedMascotCompanionId: unlockedMascotId,
      sagaEcho,
      unlockedMountId: null,
      unlockedPackBeastId: null,
      message: msg,
    };
  }

  _executeStudyMonsterEcology(entity, pheno, tableEntry, ctx = {}) {
    const cid = entity.creatureId;
    const isekaiMeta = ISEKAI_AND_DUNGEON_MONSTER_BY_ID[cid] || null;
    const weaknesses = isekaiMeta?.weaknesses ? [...isekaiMeta.weaknesses] : ['FlankingStrike', 'ElementalCounter'];
    const resistances = isekaiMeta?.resistances ? [...isekaiMeta.resistances] : [];
    const manaStoneGrade = isekaiMeta?.manaStoneGrade || tableEntry.manaStoneGrade || 'D';
    const ecologyZh =
      isekaiMeta?.ecologyZh ||
      `栖息于${entity.macroTerrain}群系，当前处于【${entity.ecologyPhaseId}】昼夜天象节律态。`;
    const culinaryNoteZh =
      isekaiMeta?.culinaryIngredients?.[0]?.recommendedDishZh ||
      tableEntry.ingredients?.[0]?.culinaryBuffZh ||
      '记录于随队《百味魔物本草》生态附录。';

    let targetSagaId = tableEntry.sagaThreadId || 'saga_01_golden_country_chef';
    if (cid === 'screaming_mandrake' || cid === 'myconid_sovereign' || cid === 'myconid_sprout') {
      targetSagaId = 'saga_07_mandrake_midnight_choir_earmuffs';
    } else if (cid === 'gelatinous_mana_slime' || cid === 'emerald_slime' || cid === 'dungeon_cleaner_beetle') {
      targetSagaId = 'saga_09_slime_aqueduct_purification_project';
    }

    const badgeId = `compendium_weakness_badge_${cid}`;
    const noteRecord = {
      creatureId: cid,
      nameZh: entity.nameZh,
      badgeId,
      badgeTitleZh: `【生态弱点图鉴标识】${entity.nameZh}`,
      observedMacroTerrain: entity.macroTerrain,
      observedWeatherState: this._weatherState,
      observedHourOfDay: Number(this._hourOfDay.toFixed(2)),
      observedPhaseId: entity.ecologyPhaseId,
      weaknesses,
      resistances,
      manaStoneGrade,
      ecologyZh,
      culinaryNoteZh,
      critChanceBonus: 0.12,
      weaknessCounterHitBonus: 0.18,
      attackRollAdvantageBonus: 2,
      sagaThreadId: targetSagaId,
    };

    this.monsterEcologyCompendium.set(cid, noteRecord);
    if (ctx.unlockedEcologyBadges instanceof Set) {
      ctx.unlockedEcologyBadges.add(badgeId);
    } else if (Array.isArray(ctx.unlockedEcologyBadges) && !ctx.unlockedEcologyBadges.includes(badgeId)) {
      ctx.unlockedEcologyBadges.push(badgeId);
    }

    const sagaEcho = this._recordSagaCausalEcho(
      targetSagaId,
      `ecology_compendium_studied_${cid}`,
      `你将${entity.nameZh}的栖息节律、魔核要害（${weaknesses.join('/')}）与料理特性详尽绘入《迷宫魔物生态观察笔记》，与${targetSagaId.slice(0, 7)}叙事线索产生深度印证！`,
      ctx
    );

    return {
      success: true,
      ok: true,
      interactionCategory: 'study_monster_ecology',
      entityUid: entity.uid,
      creatureId: cid,
      nameZh: entity.nameZh,
      geneticPhenotype: pheno,
      weaknessCompendiumBadge: noteRecord,
      combatBonusGranted: {
        critChanceBonus: noteRecord.critChanceBonus,
        weaknessCounterHitBonus: noteRecord.weaknessCounterHitBonus,
        attackRollAdvantageBonus: noteRecord.attackRollAdvantageBonus,
        weaknesses,
      },
      sagaEcho,
      unlockedMountId: null,
      unlockedPackBeastId: null,
      message: `你远距细致观察${pheno.coatLabelZh}并撰入《迷宫魔物生态观察笔记》，成功解锁${noteRecord.badgeTitleZh}（对该魔物暴击率 +12%、弱点反制命中率 +18%，揭示弱点：${weaknesses.join('/')}，触发 ${sagaEcho.shortSagaId} 因果回响）！`,
    };
  }

  harvestMandrake(targetIdOrUid = 'screaming_mandrake', partyContext = {}) {
    return this.interactWithWildCreature(targetIdOrUid, 'harvest_mandrake', partyContext);
  }

  forageIsekaiIngredient(targetIdOrUid, partyContext = {}) {
    return this.interactWithWildCreature(targetIdOrUid, 'forage_isekai_ingredient', partyContext);
  }

  studyMonsterEcology(targetIdOrUid, partyContext = {}) {
    return this.interactWithWildCreature(targetIdOrUid, 'study_monster_ecology', partyContext);
  }

  getMonsterEcologyCombatBonus(creatureId) {
    const rec = this.monsterEcologyCompendium.get(creatureId);
    if (!rec) {
      return { unlocked: false, critChanceBonus: 0, weaknessCounterHitBonus: 0, weaknesses: [] };
    }
    return {
      unlocked: true,
      badgeId: rec.badgeId,
      critChanceBonus: rec.critChanceBonus,
      weaknessCounterHitBonus: rec.weaknessCounterHitBonus,
      attackRollAdvantageBonus: rec.attackRollAdvantageBonus,
      weaknesses: [...rec.weaknesses],
      manaStoneGrade: rec.manaStoneGrade,
    };
  }

  getStudiedMonsterEcologyNotes() {
    return Array.from(this.monsterEcologyCompendium.values()).map((r) => ({
      ...r,
      weaknesses: [...r.weaknesses],
      resistances: [...r.resistances],
    }));
  }

  getActiveEclipseAndMidnightElites() {
    const out = [];
    for (let i = 0; i < this.entities.length; i++) {
      const e = this.entities[i];
      if (!e.alive) continue;
      if (e.creatureId === 'demon_general_dullahan' || e.creatureId === 'appraisal_grimoire_beholder') {
        const ev = evaluateFaunaDailyEcologyBehavior(e, this._hourOfDay, this._weatherState);
        out.push({
          uid: e.uid,
          creatureId: e.creatureId,
          nameZh: e.nameZh,
          anomalyActive: Boolean(ev.anomalyActive),
          ecologyPhaseId: ev.ecologyPhaseId,
          x: Number(e.x.toFixed(2)),
          y: Number(e.y.toFixed(2)),
          z: Number(e.z.toFixed(2)),
        });
      }
    }
    return out;
  }

  auditZeroDrowningAndFiniteState() {
    const drowningViolations = [];
    const nanViolations = [];
    for (let i = 0; i < this.entities.length; i++) {
      const e = this.entities[i];
      if (
        !Number.isFinite(e.x) ||
        !Number.isFinite(e.y) ||
        !Number.isFinite(e.z) ||
        !Number.isFinite(e.yaw) ||
        !Number.isFinite(e.pitch)
      ) {
        nanViolations.push({ uid: e.uid, creatureId: e.creatureId, x: e.x, y: e.y, z: e.z });
        continue;
      }
      if (!e.alive) continue;
      if (e.isAerialSoarer && !e.isTamed && e.pacifiedTimer <= 0) continue;
      if (e.isMarineDolphin || e.isMarineMegafauna || e.temperament === 'aquatic_school' || e.isSurfaceSwimmer) continue;

      const ts = this.sampleTerrainState(e.x, e.z);
      const allowsWade = SHALLOW_SHOAL_WADING_SPECIES_SET.has(e.creatureId);
      const maxSafeDepth = allowsWade ? 0.22 : 0.02;
      if (ts.isOcean || this._isLavaHazardAt(ts) || (ts.isWater && ts.waterDepth > maxSafeDepth)) {
        drowningViolations.push({
          uid: e.uid,
          creatureId: e.creatureId,
          x: e.x,
          y: e.y,
          z: e.z,
          waterDepth: ts.waterDepth,
          isOcean: ts.isOcean,
          isLava: ts.isLava,
        });
      }
    }
    return {
      ok: drowningViolations.length === 0 && nanViolations.length === 0,
      checkedEntities: this.entities.length,
      drowningCount: drowningViolations.length,
      nanCount: nanViolations.length,
      drowningViolations,
      nanViolations,
    };
  }

  getNeutralEnclaves() {
    return this.neutralEnclaves.map((e) => ({
      ...e,
      companionSpecies: [...e.companionSpecies],
      residentEntityUids: [...e.residentEntityUids],
    }));
  }

  getHabitatDens() {
    return this.habitatDens.map((d) => ({
      ...d,
      residentSpecies: [...d.residentSpecies],
      residentEntityUids: [...d.residentEntityUids],
    }));
  }

  bindNeutralEnclavesAndHabitatDens({ neutralEnclaves = null, habitatDens = null } = {}) {
    if (Array.isArray(neutralEnclaves) && neutralEnclaves.length > 0) {
      this._externalNeutralEnclaves = neutralEnclaves;
      const updated = this._resolveNeutralEnclavesList();
      for (let i = 0; i < updated.length; i++) {
        const prev = this.neutralEnclaveById.get(updated[i].id);
        if (prev) updated[i].residentEntityUids = [...prev.residentEntityUids];
      }
      this.neutralEnclaves = updated;
      this.neutralEnclaveById.clear();
      for (const enc of this.neutralEnclaves) {
        this.neutralEnclaveById.set(enc.id, enc);
      }
    }
    if (Array.isArray(habitatDens) && habitatDens.length > 0) {
      this._externalHabitatDens = habitatDens;
      const updated = this._resolveHabitatDensList();
      for (let i = 0; i < updated.length; i++) {
        const prev = this.habitatDenById.get(updated[i].id);
        if (prev) updated[i].residentEntityUids = [...prev.residentEntityUids];
      }
      this.habitatDens = updated;
      this.habitatDenById.clear();
      for (const den of this.habitatDens) {
        this.habitatDenById.set(den.id, den);
      }
    }
    return {
      neutralEnclaves: this.getNeutralEnclaves(),
      habitatDens: this.getHabitatDens(),
    };
  }

  getRoadsideWorkingBeasts() {
    return this.roadsideWorkingBeasts.map((r) => ({ ...r }));
  }

  getHighlightedResourceNodes() {
    return this.highlightedResourceNodes.map((n) => ({ ...n }));
  }

  getPartyTransportState() {
    return {
      activeMountId: this.activeMountId,
      activePackBeastId: this.activePackBeastId,
      unlockedMountIds: [...this.unlockedMountIds],
      unlockedPackBeastIds: [...this.unlockedPackBeastIds],
      tamedCount: this.tamedCreatures.length,
    };
  }

  getSocialHerdsSummary() {
    return this.socialHerds.map((h) => {
      const members = h.memberUids
        .map((uid) => this.entityById.get(uid))
        .filter(Boolean);
      let cx = 0;
      let cz = 0;
      for (let i = 0; i < members.length; i++) {
        cx += members[i].x;
        cz += members[i].z;
      }
      if (members.length > 0) {
        cx /= members.length;
        cz /= members.length;
      }
      let maxDistFromCentroid = 0;
      for (let i = 0; i < members.length; i++) {
        const d = Math.hypot(members[i].x - cx, members[i].z - cz);
        if (d > maxDistFromCentroid) maxDistFromCentroid = d;
      }
      return {
        herdId: h.herdId,
        herdArchetype: h.herdArchetype,
        nameZh: h.nameZh,
        primarySpeciesId: h.primarySpeciesId,
        macroTerrain: h.macroTerrain,
        hostileFactionId: h.hostileFactionId,
        herdState: h.herdState,
        memberCount: members.length,
        alphaUid: h.alphaUid,
        motherUid: h.motherUid,
        centroid: { x: Number(cx.toFixed(2)), z: Number(cz.toFixed(2)) },
        cohesionSpreadRadiusM: Number(maxDistFromCentroid.toFixed(2)),
        members: members.map((m) => ({
          uid: m.uid,
          creatureId: m.creatureId,
          role: m.herdRole,
          scale: m.geneticScale,
          coatMorphId: m.coatMorphId,
          aiState: m.aiState,
          x: Number(m.x.toFixed(2)),
          y: Number(m.y.toFixed(2)),
          z: Number(m.z.toFixed(2)),
          yaw: Number(m.yaw.toFixed(3)),
        })),
      };
    });
  }

  interactPeacefullyWithAnimal(entityId, actorContext = {}) {
    const entity = this.entityById.get(entityId);
    if (!entity || !entity.alive) {
      return { success: false, reason: 'animal_unavailable' };
    }
    const tableEntry = FAUNA_LOOT_AND_INGREDIENT_TABLE[entity.creatureId];
    const peacefulSpec = tableEntry?.peacefulInteraction;
    if (!peacefulSpec) {
      return {
        success: false,
        reason: 'not_pacifiable_species',
        messageZh: `${entity.nameZh}充满野性戒备，无法进行和平动物交谈。`,
      };
    }

    const canSpeak =
      Boolean(actorContext.hasSpeakWithAnimals) ||
      actorContext.classId === 'druid' ||
      actorContext.classId === 'ranger';
    const hasFeed = Boolean(actorContext.feedItem);

    if (!canSpeak && !hasFeed) {
      return {
        success: false,
        reason: 'requires_speak_with_animals_or_feed',
        messageZh: `需要施展【动物交谈】、具备德鲁伊/游侠亲和，或投喂【${peacefulSpec.preferredFeedNameZh}】。`,
      };
    }

    entity.pacifiedTimer = 65.0;
    entity.aiState = 'pacified';
    entity.animState = 'pacified';

    let hiddenCache = null;
    if (!entity.hiddenClueRevealed) {
      entity.hiddenClueRevealed = true;
      const clueAng = (entity.variantSeed % 12) * ((Math.PI * 2) / 12);
      const rawCacheX = entity.homeX + Math.cos(clueAng) * 6.5;
      const rawCacheZ = entity.homeZ + Math.sin(clueAng) * 6.5;
      const safeCache = this._resolveSafeTerrestrialPoint(rawCacheX, rawCacheZ, 0.45, { ignoreEntities: true });
      hiddenCache = {
        cacheId: `hidden_cache_${entity.uid}`,
        titleZh: peacefulSpec.hiddenCacheTitleZh,
        biomeId: entity.biomeId,
        x: Number(safeCache.x.toFixed(2)),
        y: Number(safeCache.y.toFixed(2)),
        z: Number(safeCache.z.toFixed(2)),
        rewards: peacefulSpec.hiddenCacheLoot.map((it) => ({ ...it })),
      };
      this.discoveredHiddenCaches.push(hiddenCache);
    }

    return {
      success: true,
      entityUid: entity.uid,
      creatureId: entity.creatureId,
      nameZh: entity.nameZh,
      dialogueLineZh: canSpeak
        ? peacefulSpec.animalSpeechZh
        : `${entity.nameZh}欢快地享用了${peacefulSpec.preferredFeedNameZh}，亲昵地用鼻尖指向不远处的隐秘角落。`,
      hiddenCache,
    };
  }

  fishAtWaterPosition(wx, wz, anglerOptions = {}) {
    let bestSpot = null;
    let bestDist = Infinity;
    for (let i = 0; i < this.fishingSpots.length; i++) {
      const sp = this.fishingSpots[i];
      const dActual = Math.hypot(wx - sp.x, wz - sp.z);
      const dNominal = sp.nominalX !== undefined ? Math.hypot(wx - sp.nominalX, wz - sp.nominalZ) : dActual;
      const d = Math.min(dActual, dNominal);
      if (d < bestDist) {
        bestDist = d;
        bestSpot = sp;
      }
    }

    const maxRange = Number(anglerOptions.maxRange ?? 16.0);
    if (!bestSpot || bestDist > maxRange) {
      return { caught: false, reason: 'no_fish_school_in_range', nearestDistanceM: bestDist };
    }

    const rng = new SeededRNG(`${this.seed}::fishing::${bestSpot.id}::${Math.round(this._elapsed * 100)}`);
    const monarchChance = bestSpot.hasMonarchKoi ? 0.24 + (Number(anglerOptions.luckBonus) || 0) : 0.0;
    const targetSpecies = rng.next() < monarchChance ? 'golden_koi_solo' : 'swimming_fish_school';
    const catchLoot = rollFaunaLoot(targetSpecies, rng, 0.25);

    return {
      caught: true,
      spotId: bestSpot.id,
      spotNameZh: bestSpot.nameZh,
      biomeId: bestSpot.biomeId,
      hookedSpeciesId: targetSpecies,
      waterY: bestSpot.waterY,
      underwaterSchoolDepthM: UNDERWATER_FISH_DEPTH_M,
      loot: catchLoot,
    };
  }

  getFaunaNear(wx, wz, radiusM = 35.0, includeDead = false) {
    const rSq = radiusM * radiusM;
    const res = [];
    for (let i = 0; i < this.entities.length; i++) {
      const e = this.entities[i];
      if (!includeDead && !e.alive) continue;
      const dx = e.x - wx;
      const dz = e.z - wz;
      if (dx * dx + dz * dz <= rSq) {
        res.push(e);
      }
    }
    return res;
  }

  getEcologySummary() {
    const bySpecies = Object.create(null);
    const byBiome = Object.create(null);
    const byScaleClass = Object.create(null);
    const byMacroTerrain = Object.create(null);
    const byHostileFaction = Object.create(null);
    const uniqueCoatMorphs = new Set();
    let materializedCount = 0;
    let aliveCount = 0;
    let minGeneticScale = Infinity;
    let maxGeneticScale = -Infinity;

    for (let i = 0; i < this.entities.length; i++) {
      const e = this.entities[i];
      bySpecies[e.creatureId] = (bySpecies[e.creatureId] || 0) + 1;
      byBiome[e.biomeId] = (byBiome[e.biomeId] || 0) + 1;
      const mt = e.macroTerrain || 'hills';
      byMacroTerrain[mt] = (byMacroTerrain[mt] || 0) + 1;
      if (e.hostileFactionId) {
        byHostileFaction[e.hostileFactionId] = (byHostileFaction[e.hostileFactionId] || 0) + 1;
      }
      if (e.coatMorphId) {
        uniqueCoatMorphs.add(`${e.creatureId}:${e.coatMorphId}`);
      }
      const gs = Number(e.geneticScale || e.geneticPhenotype?.overallScale || 1.0);
      if (gs < minGeneticScale) minGeneticScale = gs;
      if (gs > maxGeneticScale) maxGeneticScale = gs;
      const sc = e.scaleClass || 'standard';
      byScaleClass[sc] = (byScaleClass[sc] || 0) + 1;
      if (e.rigGroup) materializedCount++;
      if (e.alive) aliveCount++;
    }

    return {
      seed: this.seed,
      totalPopulation: this.entities.length,
      aliveCount,
      materializedRigs: materializedCount,
      socialHerdCount: this.socialHerds.length,
      fishingHotspotCount: this.fishingSpots.length,
      behemothLairCount: this.behemothLairs.length,
      neutralEnclaveCount: this.neutralEnclaves.length,
      habitatDenCount: this.habitatDens.length,
      roadsideWorkingBeastCount: this.roadsideWorkingBeasts.length,
      highlightedNodeCount: this.highlightedResourceNodes.length,
      speciesCount: Object.keys(bySpecies).length,
      macroTerrainCount: Object.keys(byMacroTerrain).length,
      hostileFactionTerritoryCount: Object.keys(byHostileFaction).length,
      coatMorphCombinationCount: uniqueCoatMorphs.size,
      geneticScaleRange: {
        min: Number.isFinite(minGeneticScale) ? minGeneticScale : 1.0,
        max: Number.isFinite(maxGeneticScale) ? maxGeneticScale : 1.0,
      },
      bySpecies,
      hourOfDay: this._hourOfDay,
      periodId: _resolveEcologyPeriodId(this._hourOfDay),
      weatherState: this._weatherState,
      nocturnalAmbientClusterCount: this.nocturnalAmbientClusters.length,
      activeFoodChainCount: this.activeFoodChainInteractions.length,
      crossSpeciesEcology: this.activeCrossSpeciesEcologyReport,
      byBiome,
      byMacroTerrain,
      byHostileFaction,
      byScaleClass,
      socialHerds: this.getSocialHerdsSummary(),
    };
  }

  getCrossSpeciesEcologyReport() {
    return this.activeCrossSpeciesEcologyReport;
  }

  dispose() {
    for (let i = 0; i < this.behemothLairs.length; i++) {
      this._unloadLairGroup(this.behemothLairs[i]);
    }
    for (let i = 0; i < this.entities.length; i++) {
      this._unloadEntityRig(this.entities[i]);
    }
    for (let i = 0; i < this.nocturnalAmbientClusters.length; i++) {
      this._unloadNocturnalClusterGroup(this.nocturnalAmbientClusters[i]);
    }
    if (this.rootGroup.parent) {
      this.rootGroup.parent.remove(this.rootGroup);
    }
  }
}

/**
 * Deterministic Downstream Utility & Reachability Resolver across all 126 Five-Tier Fauna Species
 * + 28 Concrete Small Critters: maps every gentle harvest & hunting drop item to verified concrete
 * V19 downstream sinks (399 culinary dishes, 68 alchemy potions & 36 dyes, 140 garments/metallurgy,
 * and 12 specialized urban shops).
 */
export function resolveFaunaDropDownstreamUtility(itemObj = {}) {
  const id = String(itemObj.itemId || itemObj.id || '');
  if (CRITTER_HARVEST_CANONICAL_DOWNSTREAM_LEDGER[id]) {
    return CRITTER_HARVEST_CANONICAL_DOWNSTREAM_LEDGER[id];
  }
  const cat = String(itemObj.category || '').toLowerCase();
  if (cat.includes('fish') || cat.includes('seafood')) {
    return Object.freeze({
      cookingIds: ['recipe_01_pan_seared_trout_lemongrass', 'recipe_06_cinder_crown_emperor_sashimi_boat'],
      shopIds: ['grand_three_story_banquet_restaurant'],
    });
  }
  if (cat.includes('cooking') || cat.includes('meat') || cat.includes('grain') || cat.includes('fruit') || cat.includes('nut') || cat.includes('egg') || cat.includes('sweet') || cat.includes('vegetable') || cat.includes('truffle')) {
    return Object.freeze({
      cookingIds: ['recipe_02_copperanvil_ale_braised_boar_ribs', 'recipe_04_starfall_truffle_seared_venison'],
      shopIds: ['grand_three_story_banquet_restaurant', 'rustic_village_barter_stall_and_well'],
    });
  }
  if (cat.includes('alchemy') || cat.includes('tonic') || cat.includes('reagent')) {
    return Object.freeze({
      alchemyIds: ['potion_greater_herbal_restorative', 'potion_antidote_miasma_draught'],
      dyeIds: ['dye_marigold_warm_yellow'],
      shopIds: ['blooming_florist_and_herb_garden_shop'],
    });
  }
  if (cat.includes('leather') || cat.includes('fletching') || cat.includes('wool') || cat.includes('textile')) {
    return Object.freeze({
      garmentIds: ['hat_sunspire_velvet_cavalier', 'hat_elven_canopy_stalker_hood'],
      dyeIds: ['dye_madder_crimson'],
      shopIds: ['silk_brocade_fashion_boutique', 'weapon_and_armory_guild_shop'],
    });
  }
  if (cat.includes('smith') || cat.includes('metal') || cat.includes('ore') || cat.includes('engineering')) {
    return Object.freeze({
      metallurgyIds: ['ingot_tin_bronze', 'ingot_sterling_silver'],
      shopIds: ['weapon_and_armory_guild_shop'],
    });
  }
  return Object.freeze({
    shopIds: ['grand_domed_auction_house', 'weapon_and_armory_guild_shop'],
  });
}

const _rawFaunaDownstreamUtilityLedger = {};
let _faunaDownstreamLedgerBuilt = false;
function _ensureFaunaDownstreamUtilityLedger() {
  if (_faunaDownstreamLedgerBuilt) return _rawFaunaDownstreamUtilityLedger;
  _faunaDownstreamLedgerBuilt = true;
  for (const entry of Object.values(FAUNA_LOOT_AND_INGREDIENT_TABLE)) {
    for (const drop of [...(entry.ingredients || []), ...(entry.materialsAndTrophies || [])]) {
      if (!drop || !drop.itemId || _rawFaunaDownstreamUtilityLedger[drop.itemId]) continue;
      _rawFaunaDownstreamUtilityLedger[drop.itemId] = Object.freeze({
        itemId: drop.itemId,
        nameZh: drop.nameZh || drop.itemId,
        sourceSpeciesId: entry.creatureId,
        downstreamTargets: resolveFaunaDropDownstreamUtility(drop),
      });
    }
  }
  for (const [cid, cSpec] of Object.entries(SMALL_CRITTER_HARVEST_ITEMS_CATALOG)) {
    _rawFaunaDownstreamUtilityLedger[cid] = Object.freeze({
      itemId: cid,
      nameZh: cSpec.nameZh,
      sourceSpeciesId: 'small_ecology_entities_28',
      downstreamTargets: CRITTER_HARVEST_CANONICAL_DOWNSTREAM_LEDGER[cid],
    });
  }
  return _rawFaunaDownstreamUtilityLedger;
}

export const FAUNA_DOWNSTREAM_UTILITY_AND_REACHABILITY_LEDGER = new Proxy(_rawFaunaDownstreamUtilityLedger, {
  get(target, prop, receiver) {
    if (typeof prop !== 'symbol') _ensureFaunaDownstreamUtilityLedger();
    return Reflect.get(target, prop, receiver);
  },
  has(target, prop) {
    _ensureFaunaDownstreamUtilityLedger();
    return Reflect.has(target, prop);
  },
  ownKeys(target) {
    _ensureFaunaDownstreamUtilityLedger();
    return Reflect.ownKeys(target);
  },
  getOwnPropertyDescriptor(target, prop) {
    if (typeof prop !== 'symbol') _ensureFaunaDownstreamUtilityLedger();
    return Reflect.getOwnPropertyDescriptor(target, prop);
  },
});

export {
  WILDERNESS_FAUNA_AND_JRPG_IDS,
  SPECIES_GENETIC_MORPH_CATALOG,
  resolveCreatureGeneticPhenotype,
  ISEKAI_AND_DUNGEON_MONSTER_CATALOG,
  ISEKAI_AND_DUNGEON_MONSTER_BY_ID,
  buildIsekaiMonsterSculpt3D,
  FIVE_TIER_SIZE_CLASSES,
  FIVE_TIER_NATURAL_FAUNA_IDS,
  FIVE_TIER_NATURAL_FAUNA_ID_SET,
  resolveFiveTierSizeClassForSpecies,
  SMALL_ECOLOGY_ENTITIES_28,
  SMALL_CRITTER_HARVEST_ITEMS_CATALOG,
  ECOLOGICAL_LOOT_AND_HARVEST_TABLE,
  CRITTER_HARVEST_CANONICAL_DOWNSTREAM_LEDGER,
  buildMicroVoxelWaterSplashCrown3D,
  evaluateCrossSpeciesEcologicalInteractions,
  MOUSER_CAT_RAT_DETERRENCE_RADIUS_M,
  HONEYBEE_POLLINATION_RADIUS_M,
  HONEYBEE_POLLINATION_YIELD_BONUS_PCT,
  FROG_PLOP_SPLASH_TRIGGER_RADIUS_M,
  SEAGULL_SHIP_WAKE_FOLLOW_RADIUS_M,
  OTTER_FISH_SUBSURFACE_PLAY_RADIUS_M,
};
export default WildernessFaunaManager3D;
