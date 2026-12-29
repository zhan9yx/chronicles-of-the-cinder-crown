#!/usr/bin/env node
/**
 * Deterministic Scale / Story / Style / Compound / Lair World-Tag Enricher.
 *
 * Derives and populates five controlled world-placement dimensions across all
 * entries in data/asset_standards/world_tag_reviews.v1.json and keeps
 * godot/data/world_asset_pool_v1.json byte-identical:
 *   - world.settlementTiers[]
 *   - world.storyBand
 *   - world.footprintClass
 *   - world.styleFamily
 *   - world.compoundRole
 *
 * Usage:
 *   node scripts/engineering/enrich-world-scale-tags.mjs --apply [--json]
 *   node scripts/engineering/enrich-world-scale-tags.mjs --check [--json]
 */

import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const fromRoot = rel => fileURLToPath(new URL(`../../${rel}`, import.meta.url));

export const REGISTRY_PATH = fromRoot('godot/data/full_catalog_registry.json');
export const REVIEWS_PATH = fromRoot('data/asset_standards/world_tag_reviews.v1.json');
export const POOL_PATH = fromRoot('godot/data/world_asset_pool_v1.json');
export const DICTIONARY_PATH = fromRoot('data/asset_standards/world_tag_dictionary.v1.json');
export const CONSTRAINTS_PATH = fromRoot('data/asset_standards/world_role_constraints.v1.json');
export const WILDERNESS_COMPOSITION_PATH = fromRoot('godot/scripts/seed_wilderness_composition.gd');

export const TIER_ORDER = Object.freeze([
  'camp_lair',
  'hamlet',
  'village',
  'market_town',
  'fortified_town',
  'capital_district',
]);

const STRUCTURE_CATEGORIES = new Set(['building', 'complex']);

const RUIN_LAIR_PACKS = new Set([
  'pack_c10_ancient_ruins_and_shrines',
  'pack_c11_deepwell_traps_puzzles_and_camps',
  'pack_c8_deepwell_boss_arenas_and_relics',
  'pack_c9_rare_encounter_clue_sites',
]);

const DEEPWELL_PACKS = new Set([
  'pack_c11_deepwell_traps_puzzles_and_camps',
  'pack_c9_deepwell_secret_floors_and_bosses',
  'pack_c8_deepwell_boss_arenas_and_relics',
  'pack_c7_deepwell_biomes_and_living_npcs',
  'pack_c6_labyrinth_floors_and_ff_crystals',
  'pack_c1_labyrinth_structures_enclaves',
]);

const MEGACITY_PACKS = new Set([
  'pack_megacity_pilot_kit',
  'pack_megacity_pilot_landmarks',
  'pack_megacity_epic_new',
]);

const GRAND_CAPITAL_PACKS = new Set([
  'pack_megacity_pilot_kit',
  'pack_megacity_pilot_landmarks',
  'pack_megacity_epic_new',
  'pack_c9_grand_capital_core_plazas',
  'pack_c9_grand_freeport_landmarks',
  'pack_c1_buildings_civic_landmarks',
]);

const RURAL_PACKS = new Set([
  'pack_c1_buildings_rural_massing',
  'pack_c10_farmlands_pastures_and_fences',
  'pack_c8_ranch_livestock_pets_and_coops',
]);

const TOWN_HALF_TIMBER_PACKS = new Set([
  'pack_c7_territory_town_building_kits',
  'pack_c8_living_town_streets_and_squares',
  'pack_c8_interior_shops_and_guild_rooms',
  'pack_c1_premises_leasable_blueprints',
  'pack_c6_guild_and_frontier_halls',
  'pack_c6_homeland_spawns_villages',
  'pack_c7_homeland_micro_villages_b',
  'pack_streetwall_connectors',
  'pack_urban_section_kit',
  'pack_city_enrichment_v2',
  'pack_city_and_road_lighting_fixtures',
  'pack_foundation_edge_kit',
  'pack_c8_seasonal_festivals_and_fairs',
]);

const STREET_VERGE_PROP_PACKS = new Set([
  'pack_city_and_road_lighting_fixtures',
  'pack_c10_roads_bridges_and_waystations',
  'pack_urban_section_kit',
]);

const COURTYARD_PROP_PACKS = new Set([
  'pack_foundation_edge_kit',
  'pack_city_enrichment_v2',
  'pack_c8_ranch_livestock_pets_and_coops',
  'pack_c10_farmlands_pastures_and_fences',
  'pack_c11_artisan_workshops_and_machines',
  'pack_c8_seasonal_festivals_and_fairs',
]);

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function loadWildernessCampTemplateIds() {
  const ids = new Set();
  if (!existsSync(WILDERNESS_COMPOSITION_PATH)) return ids;
  const src = readFileSync(WILDERNESS_COMPOSITION_PATH, 'utf8');
  for (const m of src.matchAll(/"entry"\s*:\s*"([^"]+)"/g)) {
    ids.add(m[1]);
  }
  return ids;
}

function tokenizeParts(parts) {
  const tokens = new Set();
  const bigrams = new Set();
  for (const part of parts) {
    if (typeof part !== 'string' || !part.trim()) continue;
    const words = part.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    for (let i = 0; i < words.length; i++) {
      tokens.add(words[i]);
      if (i + 1 < words.length) bigrams.add(`${words[i]}_${words[i + 1]}`);
    }
  }
  return { tokens, bigrams };
}

function hasAny(set, list) {
  for (const item of list) {
    if (set.has(item)) return true;
  }
  return false;
}

export function deriveFootprintClass(boundsM) {
  const [bx, by, bz] = boundsM;
  const maxH = Math.max(bx, bz);
  const maxD = Math.max(bx, by, bz);
  const area = bx * bz;
  if (maxH >= 20.0 || area >= 320.0 || by >= 20.0) return 'monumental';
  if (maxH >= 10.5 || area >= 100.0) return 'large';
  if (maxH >= 4.0 || maxD >= 5.0) return 'medium';
  if (maxH >= 1.0 || maxD >= 1.5) return 'small';
  return 'micro';
}

export function deriveStoryBand(entry, footprintClass) {
  if (!STRUCTURE_CATEGORIES.has(entry.category)) return 'prop_only';
  const [bx, by, bz] = entry.boundsM;
  const maxH = Math.max(bx, bz);
  const role = entry.world?.role;
  if (by < 3.5 && maxH <= 3.5) return 'prop_only';
  if (by <= 8.5 && maxH < 20.0 && footprintClass !== 'monumental') return '1_story';
  if (by <= 11.5 && maxH < 20.0 && footprintClass !== 'monumental') return '2_story';
  if (
    by <= 16.0 &&
    maxH < 28.0 &&
    footprintClass !== 'monumental' &&
    !(role === 'monument' && by >= 15.0)
  ) {
    return '3_story';
  }
  return 'monumental';
}

function isRenewalBuild(tokens) {
  return hasAny(tokens, ['renewed', 'renewal', 'rebuild', 'postwar']);
}

function isExplicitRuinOrLairSignal(entry, reg, idTokens, tokens, bigrams, campTemplateIds) {
  const packId = reg?.packId || '';
  const role = entry.world?.role || '';
  const isStruct = STRUCTURE_CATEGORIES.has(entry.category);

  // Postwar renewed intact buildings are not ruins.
  if (isStruct && isRenewalBuild(idTokens) && !hasAny(idTokens, ['ruin', 'ruins', 'ruined', 'collapsed', 'charred', 'broken'])) {
    return false;
  }

  // Grand capital and freeport landmarks (e.g. Deepwell collar plaza) are civic/maritime landmarks, not wilderness ruins.
  if (isStruct && GRAND_CAPITAL_PACKS.has(packId) && !hasAny(idTokens, ['ruin', 'ruins', 'ruined', 'collapsed', 'charred', 'dungeon'])) {
    return false;
  }

  // Rural massing buildings are intact rural structures unless the assetId itself denotes a ruin/shanty/hovel.
  if (packId === 'pack_c1_buildings_rural_massing' && isStruct) {
    return hasAny(idTokens, ['ruin', 'ruins', 'ruined', 'charred', 'shanty', 'hovel', 'collapsed']);
  }

  if (isStruct && (role === 'ruin' || role === 'dungeon')) return true;
  const checkSet = isStruct ? idTokens : tokens;
  if (hasAny(checkSet, [
    'ruin', 'ruins', 'ruined', 'collapsed', 'charred', 'sunken', 'rusted',
    'lair', 'den', 'laager', 'bivouac', 'bandit', 'raider', 'goblin', 'orc', 'orcish',
    'gnoll', 'kobold', 'troll', 'necromancer', 'crypt', 'barrow', 'dungeon',
    'bonespike', 'bone', 'skull', 'totem', 'snapped', 'withered', 'trivet',
    'safehouse', 'refuge', 'delver', 'cocoon', 'gibbet', 'shanty', 'hovel',
  ])) {
    return true;
  }
  if (hasAny(bigrams, [
    'arrow_riddled', 'beast_den', 'canvas_tent', 'felt_tent', 'campfire_log',
    'campfire_supply', 'stake_palisade', 'timber_palisade', 'bone_sand',
    'stolen_tax', 'field_cot', 'broken_chain', 'broken_pillar', 'broken_belfry',
    'half_buried', 'half_sunken', 'half_collapsed', 'camp_stake', 'deepwell_dungeon',
    'outpost_stockade', 'safe_lodge', 'basalt_shelter', 'relief_shelter',
    'command_camp', 'memorial_camp', 'banner_camp', 'field_triage',
  ])) {
    return true;
  }
  if (RUIN_LAIR_PACKS.has(packId) && (isStruct || entry.category === 'prop' || entry.category === 'biome_wonder')) {
    return true;
  }
  if (campTemplateIds.has(entry.assetId) && (entry.category === 'prop' || entry.category === 'biome_wonder')) {
    return true;
  }
  return false;
}

function isFortificationKeepSignal(entry, idTokens, bigrams) {
  const role = entry.world?.role || '';
  const isStruct = STRUCTURE_CATEGORIES.has(entry.category);
  if (isStruct && role === 'fortification') return true;
  if (hasAny(idTokens, [
    'watchtower', 'watchpost', 'barbican', 'citadel', 'bastion', 'keep',
    'fortress', 'fort', 'gatehouse', 'battlement', 'rampart', 'garrison',
    'barracks', 'armory', 'portcullis', 'stockade', 'guardhouse', 'nightwatch',
    'parapet', 'turret', 'woodgate', 'stonewall', 'palisade', 'bulwark', 'keepgate',
  ])) {
    return isStruct || entry.category === 'prop';
  }
  if (hasAny(bigrams, ['city_gate', 'fort_gate', 'tower_gate', 'guard_tower', 'signal_tower', 'defense_wall'])) {
    return true;
  }
  return false;
}

export function deriveStyleFamily(entry, reg, idTokens, tokens, bigrams, campTemplateIds) {
  const cat = entry.category;
  const role = entry.world?.role || '';
  const biomes = entry.world?.biomes || [];
  const cultures = entry.world?.cultures || [];
  const packId = reg?.packId || '';
  const isStruct = STRUCTURE_CATEGORIES.has(cat);
  const by = entry.boundsM[1];

  // Calibration and abstract non-spatial records remain neutral unless explicitly regional
  if (entry.previewOnlyMesh && cat === 'prop') return 'neutral_universal';

  // 1. Explicit ruin / monster lair / wilderness camp
  if (isExplicitRuinOrLairSignal(entry, reg, idTokens, tokens, bigrams, campTemplateIds)) {
    return 'ruin_lair';
  }

  // 2. Intact fortification / keep / watchtower / gatehouse
  if (isFortificationKeepSignal(entry, idTokens, bigrams)) {
    return 'fortification_keep';
  }

  // 3. Volcanic / forge / foundry / obsidian / deepforge
  if (
    biomes.includes('volcanic_ash') ||
    hasAny(tokens, [
      'volcanic', 'volcano', 'magma', 'lava', 'obsidian', 'basalt', 'slag',
      'cinder', 'ember', 'ash', 'ashland', 'sulfur', 'geothermal', 'deepforge',
      'forge', 'furnace', 'smelter', 'smeltery', 'foundry', 'kiln', 'smithy',
      'blacksmith', 'anvil', 'copperfurnace', 'copperanvil', 'dwarf', 'dwarven',
      'railworks', 'crucible', 'minecart',
    ]) ||
    (isStruct && cultures.includes('commonwealth_copperanvil') && ['workshop', 'infrastructure', 'dwelling', 'market_stall', 'precinct'].includes(role))
  ) {
    return 'volcanic_forge';
  }

  // 4. Coastal / maritime / harbor / freeport / pelagic
  const hasCoastalToken = hasAny(tokens, [
    'coastal', 'coast', 'harbor', 'harbour', 'wharf', 'dock', 'quay',
    'shipyard', 'admiralty', 'freeport', 'fpt', 'pelagic', 'coral', 'saltpan',
    'saltmarsh', 'fisher', 'fishmarket', 'seafood', 'boathouse', 'lighthouse',
    'seawall', 'breakwater', 'reef', 'tidal', 'anchor', 'hawser', 'shipwood',
    'maritime', 'landing', 'dugout', 'boardwalk', 'regatta', 'smokefish', 'seagull', 'crab',
  ]) || (tokens.has('pier') && !tokens.has('bridge'));
  if (
    biomes.includes('coastal_harbor') ||
    role === 'harbor_warehouse' ||
    (cat === 'vessel' && ['ship', 'boat'].includes(role)) ||
    hasCoastalToken ||
    (isStruct && cultures.includes('kingdom_greyharbor_south'))
  ) {
    return 'coastal_maritime';
  }

  // 5. Sylvan / organic / emerald bough / mistfen / living wood
  const isSteppeNomad = cultures.includes('neutral_steppe_nomad_khanate') && biomes.includes('steppe_grassland');
  if (
    (!isSteppeNomad && hasAny(tokens, [
      'sylvan', 'elf', 'elven', 'bough', 'canopy', 'heartwood', 'treehouse',
      'moonwell', 'mistfen', 'spore', 'sporelight', 'myconid', 'fungal', 'biolume',
      'glowcap', 'reed', 'willow', 'birch', 'oak', 'maple', 'apiary', 'herb',
      'moss', 'mossy', 'vine', 'ivy', 'glade', 'grove', 'botanical', 'coven',
      'apothecary', 'lizardfolk', 'bamboo', 'catfolk', 'emeraldbough', 'drow',
    ])) ||
    (isStruct && (cultures.includes('concord_emerald_bough') || cultures.includes('neutral_mistfen_apothecary_coven'))) ||
    ((cat === 'flora' || cat === 'biome_wonder') && biomes.includes('emerald_forest'))
  ) {
    return 'sylvan_organic';
  }

  // 6. Alpine / slate / snow / frost / ironthorn highland
  if (
    biomes.includes('highland_alpine') ||
    hasAny(tokens, [
      'alpine', 'snow', 'snowroof', 'snowline', 'snowclad', 'snowfield', 'snowcap',
      'snowridge', 'frost', 'frostpass', 'frostleaf', 'glacier', 'glacial', 'ice',
      'icicle', 'icecavern', 'slate', 'highland', 'tundra', 'permafrost', 'larch',
      'pine', 'fir', 'spruce', 'cypress', 'crag', 'ridge', 'ridgeborn', 'bighorn',
      'edelweiss', 'ironthorn', 'hotspring', 'giantkin', 'mossstone',
    ]) ||
    (isStruct && cultures.includes('marches_ironthorn'))
  ) {
    return 'alpine_slate';
  }

  // 7. Sunstone arcade / desert / astral monastic / steppe bazaar / alabaster colonnade
  if (
    biomes.includes('arid_desert') ||
    hasAny(tokens, [
      'sunstone', 'sandstone', 'desert', 'arid', 'dune', 'oasis', 'gobi', 'redrock',
      'canyon', 'alabaster', 'travertine', 'terracotta', 'arcade', 'colonnade',
      'bazaar', 'caravan', 'scriptorium', 'observatory', 'sanctum', 'cloister',
      'zenith', 'starfall', 'starlight', 'astral', 'dome', 'amphitheatre', 'rotunda',
      'naadam', 'khanate', 'nomad', 'yurt', 'sunmeadow', 'vellum', 'monastic',
    ]) ||
    (isStruct && (cultures.includes('neutral_astral_monastic_order') || cultures.includes('neutral_steppe_nomad_khanate')))
  ) {
    return 'sunstone_arcade';
  }

  // 8. Rural timber & thatch
  if (
    role === 'farm' ||
    RURAL_PACKS.has(packId) ||
    hasAny(tokens, [
      'rural', 'rur', 'thatch', 'thatched', 'barn', 'farm', 'farmhouse', 'farmstead',
      'farmland', 'cottage', 'croft', 'stonecroft', 'granary', 'mill', 'windmill',
      'waterwheel', 'cider', 'shepherd', 'sheepfold', 'corral', 'pasture', 'hay',
      'haystack', 'coop', 'henhouse', 'sawmill', 'lumber', 'cabin', 'hut', 'teashed',
      'stable', 'postroad', 'livestock', 'firewood', 'woodpile', 'orchard', 'homestead',
      'ranch', 'hedgerow', 'quarry', 'country', 'beekeeper', 'forester', 'angler',
    ])
  ) {
    return 'rural_timber_thatch';
  }

  // 9. Dressed stone civic / capital / megacity / clockwork grand
  if (
    GRAND_CAPITAL_PACKS.has(packId) ||
    packId === 'pack_c4_culture_clockwork_grand_orrery_foundry' ||
    (isStruct && ['civic_building', 'monument', 'precinct'].includes(role) && (biomes.includes('urban_capital') || by >= 11.5)) ||
    hasAny(tokens, [
      'cathedral', 'palace', 'acropolis', 'reservoir', 'viaduct', 'aqueduct',
      'courthouse', 'library', 'conservatory', 'opera', 'theatre', 'bank', 'mint',
      'embassy', 'academy', 'belfry', 'spire', 'obelisk', 'monument', 'fountain',
      'plaza', 'manor', 'ashlar', 'marble', 'limestone', 'bluestone', 'granite',
      'causeway', 'overlook', 'orrery', 'chronometer', 'clockwork', 'imperial',
      'royal', 'civic', 'temple', 'shrine', 'statue', 'memorial', 'bellhouse',
    ])
  ) {
    return 'dressed_stone_civic';
  }

  // 10. Half-timber town / urban street & market
  if (
    TOWN_HALF_TIMBER_PACKS.has(packId) ||
    (isStruct && ['dwelling', 'inn', 'shop', 'workshop', 'market_stall', 'infrastructure'].includes(role)) ||
    hasAny(tokens, [
      'timber', 'tavern', 'inn', 'shop', 'bakery', 'butcher', 'tailor', 'joinery',
      'carpenter', 'guild', 'guildhall', 'stall', 'awning', 'street', 'streetlamp',
      'lamppost', 'alley', 'square', 'town', 'kiosk', 'signpost', 'signboard',
      'noticeboard', 'handcart', 'market', 'house', 'lodge', 'hall', 'booth',
      'waystation', 'cobble', 'bridge', 'redbrick', 'wainscot', 'cornice', 'shutter',
    ])
  ) {
    return 'half_timber_town';
  }

  // 11. Neutral / universal fallback (everyday items, gear, fauna, pets, narrative, weather)
  return 'neutral_universal';
}

export function deriveCompoundRole(entry, reg, tokens, bigrams, styleFamily, storyBand, footprintClass, campTemplateIds) {
  const cat = entry.category;
  const role = entry.world?.role || '';
  const packId = reg?.packId || '';
  const isStruct = STRUCTURE_CATEGORIES.has(cat);
  const by = entry.boundsM[1];
  const isLair = styleFamily === 'ruin_lair' || (!isStruct && campTemplateIds.has(entry.assetId));

  if (entry.previewOnlyMesh) return 'standalone';

  // 1. Gatehouse
  if (
    hasAny(tokens, ['gatehouse', 'barbican', 'archway', 'woodgate', 'portcullis', 'keepgate']) ||
    (tokens.has('gate') && (isStruct || cat === 'prop' || cat === 'biome_wonder') && !tokens.has('kiosk')) ||
    hasAny(bigrams, ['portal_door', 'triumphal_arch', 'city_gate', 'dungeon_gate', 'stone_gate'])
  ) {
    return 'gatehouse';
  }

  // 2. Perimeter wall
  if (
    packId === 'pack_streetwall_connectors' ||
    role === 'field_boundary' ||
    hasAny(tokens, [
      'palisade', 'rampart', 'stockade', 'barricade', 'fence', 'hedgerow',
      'stonewall', 'battlement', 'parapet', 'breakwater', 'seawall', 'streetwall',
      'railing', 'bulwark',
    ]) ||
    hasAny(bigrams, ['wall_bay', 'curtain_wall', 'stone_wall', 'retaining_wall', 'boundary_wall', 'stake_palisade', 'corral_palisade'])
  ) {
    return 'perimeter_wall';
  }

  // 3. Lair totem (markers, totems, bone/skull pikes, cairns, wilderness/ruin braziers & altars)
  if (
    isLair &&
    !isStruct &&
    (
      hasAny(tokens, [
        'totem', 'skull', 'bone', 'bonespike', 'pike', 'stake', 'cairn', 'brazier',
        'bonfire', 'banner', 'altar', 'effigy', 'idol', 'cage', 'gibbet', 'trophy',
        'signpost', 'waylamp', 'bell', 'obelisk', 'pillar', 'megalith', 'cocoon',
      ]) ||
      ['ritual_object', 'roadside_landmark', 'sign', 'lighting'].includes(role)
    )
  ) {
    return 'lair_totem';
  }

  // 4. Lair den (monster dens, ruins, camps, shelters, tents, yurts, hovels, dungeons)
  if (
    isLair &&
    (
      isStruct ||
      hasAny(tokens, [
        'den', 'tent', 'yurt', 'laager', 'bivouac', 'camp', 'campsite', 'hovel',
        'shanty', 'shelter', 'refuge', 'safehouse', 'outpost', 'ruin', 'dungeon',
        'crypt', 'hollow', 'stairwell', 'niche', 'hut', 'cabin', 'lodge', 'cot',
      ])
    )
  ) {
    return 'lair_den';
  }

  // 5. Street verge (bridges, causeways, roadside landmarks, streetlamps, signs, benches, stalls, awnings)
  if (
    (isStruct && (
      hasAny(tokens, ['bridge', 'causeway', 'trestle', 'viaduct', 'aqueduct', 'boardwalk', 'waystation', 'teashed', 'kiosk', 'stair', 'overlook']) ||
      (role === 'infrastructure' && by <= 9.0 && !tokens.has('reservoir'))
    )) ||
    ['roadside_landmark', 'road_surface', 'sign'].includes(role) ||
    (cat === 'prop' && (
      STREET_VERGE_PROP_PACKS.has(packId) ||
      role === 'lighting' ||
      hasAny(tokens, [
        'streetlamp', 'lamppost', 'lamp', 'lantern', 'signpost', 'signboard',
        'notice', 'noticeboard', 'milestone', 'waystone', 'bollard', 'bench',
        'drain', 'awning', 'stall', 'handcart', 'planter', 'mailbox', 'curb',
        'verge', 'banner', 'bunting', 'waylamp', 'kiosk',
      ])
    ))
  ) {
    return 'street_verge';
  }

  // 6. Precinct anchor (major compound/plaza centerpiece structures)
  if (
    cat === 'complex' ||
    (cat === 'building' && (
      storyBand === 'monumental' ||
      footprintClass === 'monumental' ||
      ['civic_building', 'shrine'].includes(role) ||
      (role === 'fortification' && by >= 10.5) ||
      hasAny(tokens, [
        'cathedral', 'palace', 'manor', 'guildhall', 'townhall', 'observatory',
        'library', 'conservatory', 'sanctum', 'temple', 'plaza', 'fountain',
        'belfry', 'spire', 'acropolis', 'citadel', 'keep', 'admiralty', 'customs',
        'academy', 'embassy', 'reservoir', 'orrery', 'bellhouse',
      ])
    ))
  ) {
    return 'precinct_anchor';
  }

  // 7. Flanking wing (supporting workshops, warehouses, stalls, barns, inns, shops, wall bays)
  if (
    cat === 'building' && (
      ['workshop', 'harbor_warehouse', 'market_stall', 'shop', 'inn', 'farm', 'infrastructure'].includes(role) ||
      storyBand === 'prop_only' ||
      hasAny(tokens, [
        'wing', 'annex', 'shed', 'barn', 'granary', 'stable', 'depot', 'stall',
        'booth', 'scaffolding', 'hatch', 'lift', 'sluice', 'turnout', 'barracks',
        'armory', 'bakery', 'smithy', 'joinery', 'mill', 'sawmill', 'quarry',
        'lumber', 'storehouse', 'warehouse', 'brewhouse', 'foundry', 'kiln',
        'watchpost', 'pavilion', 'window', 'cornice',
      ])
    )
  ) {
    return 'flanking_wing';
  }

  // 8. Courtyard prop (compound yard & exterior-compatible furnishings/props)
  if (
    (cat === 'prop' && (
      COURTYARD_PROP_PACKS.has(packId) ||
      ['container', 'workstation', 'decoration', 'mechanism', 'prop'].includes(role)
    ) && !(role === 'natural_landmark')) ||
    (cat === 'furnishing' && (
      ['workstation', 'storage', 'lighting', 'decoration', 'display', 'seat', 'table'].includes(role) &&
      !entry.world?.zones?.every(z => z === 'interior')
    ))
  ) {
    return 'courtyard_prop';
  }

  // 9. Standalone (cottages/dwellings, natural landmarks, flora, fauna, actors, items, indoor furniture)
  return 'standalone';
}

export function isAllowedInTier(tierName, entry, derived, tierConstraints) {
  const rule = tierConstraints?.tiers?.[tierName];
  if (!rule) return true;
  const isStruct = STRUCTURE_CATEGORIES.has(entry.category);
  const [bx, by, bz] = entry.boundsM;
  const maxH = Math.max(bx, bz);
  const role = entry.world?.role || '';
  const zones = entry.world?.zones || [];

  if (isStruct) {
    if (Number.isFinite(rule.maxBuildingHeightM) && by > rule.maxBuildingHeightM) return false;
    if (Number.isFinite(rule.maxFootprintSpanM) && maxH > rule.maxFootprintSpanM) return false;
    if (Array.isArray(rule.allowedStoryBands) && rule.allowedStoryBands.length && !rule.allowedStoryBands.includes(derived.storyBand)) {
      return false;
    }
    if (Array.isArray(rule.forbiddenStoryBands) && rule.forbiddenStoryBands.includes(derived.storyBand)) {
      return false;
    }
    if (Array.isArray(rule.forbiddenFootprintClasses) && rule.forbiddenFootprintClasses.includes(derived.footprintClass)) {
      return false;
    }
    if (Array.isArray(rule.forbiddenStyleFamiliesForStructures) && rule.forbiddenStyleFamiliesForStructures.includes(derived.styleFamily)) {
      return false;
    }
    if (Array.isArray(rule.forbiddenBuildingRoles) && rule.forbiddenBuildingRoles.includes(role)) {
      return false;
    }
    if (Array.isArray(rule.forbiddenZonesForStructures) && zones.some(z => rule.forbiddenZonesForStructures.includes(z))) {
      return false;
    }
  }
  return true;
}

export function deriveSettlementTiers(entry, reg, idTokens, tokens, bigrams, derived, tierConstraints, campTemplateIds) {
  if (entry.previewOnlyMesh) return [];

  const cat = entry.category;
  const role = entry.world?.role || '';
  const biomes = entry.world?.biomes || [];
  const zones = entry.world?.zones || [];
  const packId = reg?.packId || '';
  const isStruct = STRUCTURE_CATEGORIES.has(cat);
  const by = entry.boundsM[1];
  const isDeepwellOnly = biomes.length > 0 && biomes.every(b => b === 'deepwell_subterranean');
  const isUrbanOnly = biomes.length > 0 && biomes.every(b => b === 'urban_capital');
  const isRuinOrLair = derived.styleFamily === 'ruin_lair' || derived.compoundRole === 'lair_den' || derived.compoundRole === 'lair_totem';
  const isCrudeShelter = hasAny(idTokens, ['shanty', 'hovel', 'yurt', 'tent', 'laager', 'bivouac', 'refuge', 'safehouse', 'sheepfold', 'dugout']);
  const isGrandCivicKeyword = hasAny(idTokens, ['cathedral', 'palace', 'acropolis', 'opera', 'theatre', 'embassy', 'bank', 'mint', 'reservoir', 'citadel', 'keep']);

  const picked = new Set();

  if (isStruct) {
    // 1. camp_lair
    const hasCampSignal =
      isRuinOrLair ||
      campTemplateIds.has(entry.assetId) ||
      RUIN_LAIR_PACKS.has(packId) ||
      DEEPWELL_PACKS.has(packId) ||
      isCrudeShelter ||
      (zones.includes('wilderness') && by <= 11.5) ||
      hasAny(tokens, ['palisade', 'stockade', 'watchpost', 'outpost', 'camp', 'shelter', 'ruin', 'dungeon']);
    if (hasCampSignal && !GRAND_CAPITAL_PACKS.has(packId)) {
      picked.add('camp_lair');
    }

    // 2. hamlet (strict <= 8.5m, 1_story, non-fortification, non-megacity, non-deepwell)
    const isHamletExcluded =
      MEGACITY_PACKS.has(packId) ||
      GRAND_CAPITAL_PACKS.has(packId) ||
      DEEPWELL_PACKS.has(packId) ||
      isDeepwellOnly ||
      derived.storyBand !== '1_story' ||
      isUrbanOnly ||
      hasAny(tokens, ['ruin', 'collapsed', 'dungeon', 'hatch', 'sluice', 'zipline', 'minecart', 'turnout', 'lift']);
    if (!isHamletExcluded) {
      picked.add('hamlet');
    }

    // 3. village (strict <= 10.5m, 1_story or 2_story, no fortification_keep / citadel / grand capital / ruins)
    const isVillageExcluded =
      GRAND_CAPITAL_PACKS.has(packId) ||
      packId === 'pack_c9_deepwell_secret_floors_and_bosses' ||
      packId === 'pack_c8_deepwell_boss_arenas_and_relics' ||
      packId === 'pack_c10_ancient_ruins_and_shrines' ||
      packId === 'pack_c8_warfront_and_calamity_setpieces' ||
      isDeepwellOnly ||
      isGrandCivicKeyword ||
      (derived.styleFamily === 'ruin_lair' && !hasAny(tokens, ['yurt', 'shanty', 'hovel', 'laager', 'safehouse'])) ||
      derived.storyBand === 'prop_only';
    if (!isVillageExcluded) {
      picked.add('village');
    }

    // 4. market_town (<= 16.0m, 1_story..3_story, trade/craft/civic/town/rural)
    const isMarketTownExcluded =
      isDeepwellOnly ||
      DEEPWELL_PACKS.has(packId) ||
      packId === 'pack_c10_ancient_ruins_and_shrines' ||
      packId === 'pack_megacity_epic_new' ||
      packId === 'pack_megacity_pilot_landmarks' ||
      isRuinOrLair ||
      (derived.styleFamily === 'fortification_keep' && by > 12.5);
    if (!isMarketTownExcluded) {
      picked.add('market_town');
    }

    // 5. fortified_town (<= 22.0m, includes watchtowers/keeps/gatehouses/garrisons/civic/towns)
    const isFortifiedTownExcluded =
      isDeepwellOnly ||
      DEEPWELL_PACKS.has(packId) ||
      packId === 'pack_c10_ancient_ruins_and_shrines' ||
      (isRuinOrLair && !hasAny(tokens, ['triage', 'relief', 'command', 'scaffolding', 'stockade', 'palisade'])) ||
      hasAny(tokens, ['shanty', 'hovel']);
    if (!isFortifiedTownExcluded) {
      picked.add('fortified_town');
    }

    // 6. capital_district (unbounded, grand civic/urban/monumental/fortifications/towns)
    const isCapitalExcluded =
      isDeepwellOnly ||
      DEEPWELL_PACKS.has(packId) ||
      packId === 'pack_c10_ancient_ruins_and_shrines' ||
      isRuinOrLair ||
      isCrudeShelter ||
      hasAny(tokens, ['palisade', 'woodgate', 'sawmill', 'quarry', 'lumber', 'fishmarket', 'livestock']);
    if (!isCapitalExcluded) {
      picked.add('capital_district');
    }

    // Apply hard SSOT constraints from world_role_constraints.v1.json
    const valid = TIER_ORDER.filter(t => picked.has(t) && isAllowedInTier(t, entry, derived, tierConstraints));
    if (valid.length > 0) return valid;

    // Deterministic fallback for oversized deepwell/ruin structures that exceeded camp_lair cap
    for (const fallbackTier of ['camp_lair', 'fortified_town', 'capital_district']) {
      if (isAllowedInTier(fallbackTier, entry, derived, tierConstraints)) {
        return [fallbackTier];
      }
    }
    return ['capital_district'];
  }

  // Non-structure categories (prop, furnishing, biome_wonder, flora, fauna, creature, pet,
  // garment, weapon_tool, dish_tableware, relic, vessel, narrative, weather_curtain)
  if (cat === 'prop') {
    const hasWild = isRuinOrLair || campTemplateIds.has(entry.assetId) || zones.includes('wilderness') || zones.includes('underground') || isDeepwellOnly;
    const hasRural = zones.some(z => ['rural_outskirts', 'rural_road', 'trade_route', 'settlement_edge', 'hydro_mill', 'waterway', 'universal'].includes(z)) || RURAL_PACKS.has(packId);
    const hasTown = zones.some(z => ['market', 'guild', 'harbor', 'settlement_edge', 'trade_route', 'interior', 'universal'].includes(z)) || TOWN_HALF_TIMBER_PACKS.has(packId);
    const hasCapital = zones.some(z => ['inner_city', 'citadel', 'harbor', 'market', 'guild', 'interior', 'universal'].includes(z)) || GRAND_CAPITAL_PACKS.has(packId);

    if (hasWild) picked.add('camp_lair');
    if (hasRural && !isRuinOrLair && !isUrbanOnly && !isDeepwellOnly) {
      picked.add('hamlet');
      picked.add('village');
    }
    if (hasTown && !isRuinOrLair && !isDeepwellOnly) {
      picked.add('village');
      picked.add('market_town');
      picked.add('fortified_town');
    }
    if (hasCapital && !isRuinOrLair && !isDeepwellOnly) {
      picked.add('fortified_town');
      picked.add('capital_district');
    }
    if (picked.size === 0) {
      if (isRuinOrLair || isDeepwellOnly) picked.add('camp_lair');
      else {
        picked.add('hamlet');
        picked.add('village');
        picked.add('market_town');
      }
    }
    return TIER_ORDER.filter(t => picked.has(t));
  }

  if (cat === 'creature') {
    if (['monster', 'boss'].includes(role)) {
      return ['camp_lair'];
    }
    if (zones.includes('wilderness') || zones.includes('underground')) {
      picked.add('camp_lair');
      picked.add('hamlet');
    }
    if (zones.some(z => ['rural_outskirts', 'settlement_edge', 'rural_road', 'trade_route', 'universal'].includes(z))) {
      picked.add('hamlet');
      picked.add('village');
      picked.add('market_town');
    }
    if (zones.some(z => ['inner_city', 'market', 'guild', 'harbor', 'citadel', 'interior', 'universal'].includes(z))) {
      picked.add('market_town');
      picked.add('fortified_town');
      picked.add('capital_district');
    }
    return picked.size ? TIER_ORDER.filter(t => picked.has(t)) : ['hamlet', 'village', 'market_town', 'fortified_town', 'capital_district'];
  }

  if (cat === 'flora' || cat === 'fauna' || cat === 'biome_wonder') {
    if (zones.includes('wilderness') || zones.includes('underground') || zones.includes('waterway') || isRuinOrLair || campTemplateIds.has(entry.assetId)) {
      picked.add('camp_lair');
      picked.add('hamlet');
    }
    if (zones.some(z => ['rural_outskirts', 'settlement_edge', 'rural_road', 'trade_route', 'hydro_mill', 'universal'].includes(z))) {
      picked.add('hamlet');
      picked.add('village');
    }
    if (zones.some(z => ['market', 'harbor', 'inner_city', 'citadel', 'guild', 'universal'].includes(z))) {
      picked.add('market_town');
      picked.add('fortified_town');
      picked.add('capital_district');
    }
    return picked.size ? TIER_ORDER.filter(t => picked.has(t)) : ['camp_lair', 'hamlet', 'village'];
  }

  if (cat === 'furnishing') {
    if (isRuinOrLair || campTemplateIds.has(entry.assetId) || zones.includes('wilderness') || zones.includes('underground')) {
      picked.add('camp_lair');
    }
    if (zones.some(z => ['interior', 'rural_outskirts', 'settlement_edge', 'universal'].includes(z))) {
      picked.add('hamlet');
      picked.add('village');
      picked.add('market_town');
      picked.add('fortified_town');
      picked.add('capital_district');
    }
    if (zones.some(z => ['market', 'guild', 'harbor', 'inner_city', 'citadel'].includes(z))) {
      picked.add('market_town');
      picked.add('fortified_town');
      picked.add('capital_district');
    }
    return picked.size ? TIER_ORDER.filter(t => picked.has(t)) : ['hamlet', 'village', 'market_town', 'fortified_town', 'capital_district'];
  }

  if (cat === 'vessel') {
    if (role === 'cart' || role === 'vehicle') {
      return ['camp_lair', 'hamlet', 'village', 'market_town', 'fortified_town', 'capital_district'];
    }
    if (role === 'airship') {
      return ['fortified_town', 'capital_district'];
    }
    if (role === 'boat') {
      return ['camp_lair', 'hamlet', 'village', 'market_town', 'fortified_town', 'capital_district'];
    }
    return ['market_town', 'fortified_town', 'capital_district'];
  }

  if (cat === 'relic' || cat === 'weapon_tool') {
    if (zones.includes('wilderness') || zones.includes('underground') || isRuinOrLair || campTemplateIds.has(entry.assetId) || ['weapon', 'shield', 'ammunition', 'artifact', 'treasure', 'ritual_object', 'clue'].includes(role)) {
      picked.add('camp_lair');
    }
    picked.add('hamlet');
    picked.add('village');
    picked.add('market_town');
    picked.add('fortified_town');
    picked.add('capital_district');
    return TIER_ORDER.filter(t => picked.has(t));
  }

  if (cat === 'garment' || cat === 'dish_tableware' || cat === 'pet') {
    if (zones.includes('wilderness') || zones.includes('underground') || isRuinOrLair) {
      picked.add('camp_lair');
    }
    if (zones.includes('citadel') && !zones.includes('universal') && !zones.includes('interior')) {
      return ['fortified_town', 'capital_district'];
    }
    picked.add('hamlet');
    picked.add('village');
    picked.add('market_town');
    picked.add('fortified_town');
    picked.add('capital_district');
    return TIER_ORDER.filter(t => picked.has(t));
  }

  // narrative / weather_curtain
  if (zones.includes('not_applicable')) {
    return [];
  }
  if (zones.includes('wilderness') || zones.includes('underground') || zones.includes('universal')) {
    picked.add('camp_lair');
  }
  if (zones.some(z => ['rural_outskirts', 'settlement_edge', 'rural_road', 'trade_route', 'universal'].includes(z))) {
    picked.add('hamlet');
    picked.add('village');
  }
  if (zones.some(z => ['market', 'guild', 'harbor', 'inner_city', 'citadel', 'interior', 'universal'].includes(z))) {
    picked.add('market_town');
    picked.add('fortified_town');
    picked.add('capital_district');
  }
  return picked.size ? TIER_ORDER.filter(t => picked.has(t)) : [...TIER_ORDER];
}

export function deriveWorldScaleTags(entry, reg, tierConstraints, campTemplateIds) {
  const { tokens: idTokens } = tokenizeParts([entry.assetId]);
  const { tokens, bigrams } = tokenizeParts([
    entry.assetId,
    reg?.packId,
    reg?.biome,
    reg?.culture,
    reg?.slot,
    reg?.roomKit,
    ...(Array.isArray(reg?.tags) ? reg.tags : []),
  ]);

  const footprintClass = deriveFootprintClass(entry.boundsM);
  const storyBand = deriveStoryBand(entry, footprintClass);
  const styleFamily = deriveStyleFamily(entry, reg, idTokens, tokens, bigrams, campTemplateIds);
  const compoundRole = deriveCompoundRole(entry, reg, tokens, bigrams, styleFamily, storyBand, footprintClass, campTemplateIds);
  const settlementTiers = deriveSettlementTiers(
    entry,
    reg,
    idTokens,
    tokens,
    bigrams,
    { footprintClass, storyBand, styleFamily, compoundRole },
    tierConstraints,
    campTemplateIds,
  );

  return {
    settlementTiers,
    storyBand,
    footprintClass,
    styleFamily,
    compoundRole,
  };
}

export function enrichDocument({ reviews, registry, constraints, dictionary }) {
  const regById = new Map(registry.entries.map(row => [row.id, row]));
  const campTemplateIds = loadWildernessCampTemplateIds();
  const tierConstraints = constraints.settlementTierConstraints;

  const validTiers = new Set(dictionary.settlementTiers);
  const validStories = new Set(dictionary.storyBands);
  const validFootprints = new Set(dictionary.footprintClasses);
  const validStyles = new Set(dictionary.styleFamilies);
  const validCompounds = new Set(dictionary.compoundRoles);

  const enrichedEntries = reviews.entries.map(entry => {
    const reg = regById.get(entry.assetId) || null;
    const derived = deriveWorldScaleTags(entry, reg, tierConstraints, campTemplateIds);

    for (const t of derived.settlementTiers) {
      if (!validTiers.has(t)) throw Error(`Invalid derived settlementTier ${t} for ${entry.assetId}`);
    }
    if (!validStories.has(derived.storyBand)) throw Error(`Invalid derived storyBand ${derived.storyBand} for ${entry.assetId}`);
    if (!validFootprints.has(derived.footprintClass)) throw Error(`Invalid derived footprintClass ${derived.footprintClass} for ${entry.assetId}`);
    if (!validStyles.has(derived.styleFamily)) throw Error(`Invalid derived styleFamily ${derived.styleFamily} for ${entry.assetId}`);
    if (!validCompounds.has(derived.compoundRole)) throw Error(`Invalid derived compoundRole ${derived.compoundRole} for ${entry.assetId}`);

    const {
      role,
      biomes,
      cultures,
      zones,
      placement,
      integration,
      rarity,
    } = entry.world;

    return {
      ...entry,
      world: {
        role,
        biomes,
        cultures,
        zones,
        placement,
        integration,
        rarity,
        settlementTiers: derived.settlementTiers,
        storyBand: derived.storyBand,
        footprintClass: derived.footprintClass,
        styleFamily: derived.styleFamily,
        compoundRole: derived.compoundRole,
      },
    };
  });

  const body = enrichedEntries.map(entry => `    ${JSON.stringify(entry)}`).join(',\n');
  const serialized = `{\n  "schemaVersion": 1,\n  "entries": [\n${body}\n  ]\n}\n`;

  return { entries: enrichedEntries, serialized };
}

export function summarizeDistributions(entries) {
  const initMap = keys => Object.fromEntries(keys.map(k => [k, 0]));
  const summary = {
    totalEntries: entries.length,
    structureEntries: 0,
    propEntries: 0,
    all: {
      settlementTiers: initMap(TIER_ORDER),
      storyBand: {},
      footprintClass: {},
      styleFamily: {},
      compoundRole: {},
    },
    structures: {
      settlementTiers: initMap(TIER_ORDER),
      storyBand: {},
      footprintClass: {},
      styleFamily: {},
      compoundRole: {},
    },
    props: {
      settlementTiers: initMap(TIER_ORDER),
      storyBand: {},
      footprintClass: {},
      styleFamily: {},
      compoundRole: {},
    },
  };

  const bump = (bucket, world) => {
    for (const t of world.settlementTiers || []) {
      bucket.settlementTiers[t] = (bucket.settlementTiers[t] || 0) + 1;
    }
    bucket.storyBand[world.storyBand] = (bucket.storyBand[world.storyBand] || 0) + 1;
    bucket.footprintClass[world.footprintClass] = (bucket.footprintClass[world.footprintClass] || 0) + 1;
    bucket.styleFamily[world.styleFamily] = (bucket.styleFamily[world.styleFamily] || 0) + 1;
    bucket.compoundRole[world.compoundRole] = (bucket.compoundRole[world.compoundRole] || 0) + 1;
  };

  for (const e of entries) {
    bump(summary.all, e.world);
    if (STRUCTURE_CATEGORIES.has(e.category)) {
      summary.structureEntries++;
      bump(summary.structures, e.world);
    } else if (e.category === 'prop') {
      summary.propEntries++;
      bump(summary.props, e.world);
    }
  }
  return summary;
}

function atomicWrite(filePath, content) {
  const temp = `${filePath}.${process.pid}.tmp`;
  try {
    writeFileSync(temp, content, { flag: 'wx' });
    renameSync(temp, filePath);
  } finally {
    rmSync(temp, { force: true });
  }
}

function main() {
  const { values } = parseArgs({
    options: {
      apply: { type: 'boolean', default: false },
      check: { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });

  if (values.help || (!values.apply && !values.check)) {
    console.log('Usage: node scripts/engineering/enrich-world-scale-tags.mjs (--apply | --check) [--json]');
    if (!values.help) process.exitCode = 1;
    return;
  }
  if (values.apply && values.check) {
    throw Error('Specify either --apply or --check, not both');
  }

  const registry = readJson(REGISTRY_PATH);
  const reviews = readJson(REVIEWS_PATH);
  const constraints = readJson(CONSTRAINTS_PATH);
  const dictionary = readJson(DICTIONARY_PATH);

  const { entries, serialized } = enrichDocument({ reviews, registry, constraints, dictionary });
  const summary = summarizeDistributions(entries);

  if (values.apply) {
    atomicWrite(REVIEWS_PATH, serialized);
    atomicWrite(POOL_PATH, serialized);
  } else if (values.check) {
    const revRaw = readFileSync(REVIEWS_PATH, 'utf8');
    const poolRaw = readFileSync(POOL_PATH, 'utf8');
    const errors = [];
    if (revRaw !== serialized) {
      errors.push('data/asset_standards/world_tag_reviews.v1.json differs from deterministic enriched output');
    }
    if (poolRaw !== serialized) {
      errors.push('godot/data/world_asset_pool_v1.json differs from deterministic enriched output');
    }
    if (revRaw !== poolRaw) {
      errors.push('godot/data/world_asset_pool_v1.json is not byte-identical to data/asset_standards/world_tag_reviews.v1.json');
    }
    if (errors.length) {
      for (const err of errors) console.error('[enrich-world-scale-tags] FAIL:', err);
      process.exitCode = 1;
      return;
    }
  }

  if (values.json) {
    console.log(JSON.stringify({ mode: values.apply ? 'apply' : 'check', ok: true, summary }, null, 2));
  } else {
    console.log(JSON.stringify({
      mode: values.apply ? 'apply' : 'check',
      ok: true,
      totalEntries: summary.totalEntries,
      structureEntries: summary.structureEntries,
      propEntries: summary.propEntries,
      structureTiers: summary.structures.settlementTiers,
      allTiers: summary.all.settlementTiers,
      storyBand: summary.all.storyBand,
      footprintClass: summary.all.footprintClass,
      styleFamily: summary.all.styleFamily,
      compoundRole: summary.all.compoundRole,
    }, null, 2));
  }
}

const isCli = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (isCli) {
  try {
    main();
  } catch (error) {
    console.error('[enrich-world-scale-tags]', error.message);
    process.exitCode = 1;
  }
}
