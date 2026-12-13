/**
 * @file tests/fixtures/world-fixtures.js
 * Deterministic World, Seed, BodyProfile, Starter Class, Character, NPC, Quest,
 * Inventory, Merchant, Combat, and WorldClock fixtures for WP-00-07 regression
 * testing and Tier 0 Core Journey verification across Waves 1-5.
 *
 * Invariants:
 * - Zero dependency on Three.js, DOM, or mutable singletons.
 * - Canonical units: length='meter', time='second', angle='radian', currency='gp' (1 gp = 100 cp).
 * - Canonical coordinates: +Y up, +Z forward, actor origin at feet (footPlaneY === 0).
 * - Zero Unicode emojis and zero spaced middle-dots anywhere in fixture data.
 * - All factory helpers return fresh deep clones to prevent cross-test state pollution.
 */

export const FIXTURE_CONTRACT_VERSION = 1;

export const DEFAULT_BENCHMARK_SEED = 'CINDER-7042-GORGE';

export const DEFAULT_BENCHMARK_FOCUS = Object.freeze({
  x: 0,
  y: 0,
  z: 5,
});

export const DEFAULT_REGION_ID = 'anchor_mill_gorge';
export const DEFAULT_REGION_NAME = '碎石水车峡谷驿';
export const DEFAULT_GENERATOR_VERSION = 2;

/**
 * 10 deterministic campaign seeds covering the benchmark gorge plus nine
 * distinct continental regions, climates, and settlement layouts.
 */
export const CAMPAIGN_SEEDS_10 = Object.freeze([
  Object.freeze({
    index: 0,
    seed: 'CINDER-7042-GORGE',
    labelZh: '碎石水车峡谷基准',
    labelEn: 'Stonemill Gorge Benchmark',
    biomeFocus: 'temperate_river_gorge',
    expectedRegionId: 'anchor_mill_gorge',
    expectedRegionName: '碎石水车峡谷驿',
    generatorVersion: 2,
    difficultyId: 'balanced',
    worldPresetId: 'standard_continent',
    rulesetId: 'dnd5e_cinder_v1',
    spawnWorldPos: Object.freeze({ x: 0, y: 4.5, z: 5 }),
  }),
  Object.freeze({
    index: 1,
    seed: 'DAWNCROWN-1018-VALE',
    labelZh: '晨辉王畿麦浪谷',
    labelEn: 'Dawncrown Wheat Vale',
    biomeFocus: 'pastoral_farmland',
    expectedRegionId: 'settlement_goldensheaf_windmill',
    expectedRegionName: '风车麦浪农庄',
    generatorVersion: 2,
    difficultyId: 'balanced',
    worldPresetId: 'standard_continent',
    rulesetId: 'dnd5e_cinder_v1',
    spawnWorldPos: Object.freeze({ x: 88, y: 3.2, z: -28 }),
  }),
  Object.freeze({
    index: 2,
    seed: 'VERDANT-2049-GLADE',
    labelZh: '翠枝古树林间寨',
    labelEn: 'Verdant Bough Glade',
    biomeFocus: 'ancient_temperate_forest',
    expectedRegionId: 'verdant_bough_glade',
    expectedRegionName: '翠枝林栖木寨',
    generatorVersion: 2,
    difficultyId: 'balanced',
    worldPresetId: 'standard_continent',
    rulesetId: 'dnd5e_cinder_v1',
    spawnWorldPos: Object.freeze({ x: -420, y: 8.2, z: -260 }),
  }),
  Object.freeze({
    index: 3,
    seed: 'ANVIL-3107-HOLD',
    labelZh: '铜砧山脉矿炉堡',
    labelEn: 'Copperanvil Mountain Hold',
    biomeFocus: 'alpine_mining_ridge',
    expectedRegionId: 'settlement_copperanvil_hold',
    expectedRegionName: '铜砧矮人矿业山城',
    generatorVersion: 2,
    difficultyId: 'tactical',
    worldPresetId: 'standard_continent',
    rulesetId: 'dnd5e_cinder_v1',
    spawnWorldPos: Object.freeze({ x: -195, y: 18.0, z: -215 }),
  }),
  Object.freeze({
    index: 4,
    seed: 'WHITEGULL-4221-PORT',
    labelZh: '白鸥海港潮汐湾',
    labelEn: 'Whitegull Free Port',
    biomeFocus: 'coastal_harbor_estuary',
    expectedRegionId: 'whitegull_harbor',
    expectedRegionName: '白鸥自由海港',
    generatorVersion: 2,
    difficultyId: 'balanced',
    worldPresetId: 'standard_continent',
    rulesetId: 'dnd5e_cinder_v1',
    spawnWorldPos: Object.freeze({ x: -210, y: 2.1, z: 45 }),
  }),
  Object.freeze({
    index: 5,
    seed: 'CHILE-5388-STEPPE',
    labelZh: '敕勒金帐牧马原',
    labelEn: 'Chile Golden Steppe',
    biomeFocus: 'windswept_grassland',
    expectedRegionId: 'chile_golden_camp',
    expectedRegionName: '敕勒金帐牧场',
    generatorVersion: 2,
    difficultyId: 'balanced',
    worldPresetId: 'standard_continent',
    rulesetId: 'dnd5e_cinder_v1',
    spawnWorldPos: Object.freeze({ x: 520, y: 9.5, z: 240 }),
  }),
  Object.freeze({
    index: 6,
    seed: 'GREYHAVEN-6412-FORD',
    labelZh: '灰港河湾渡口镇',
    labelEn: 'Greyhaven Riverport',
    biomeFocus: 'river_delta_crossing',
    expectedRegionId: 'settlement_greyhaven_port',
    expectedRegionName: '灰港河湾渡镇',
    generatorVersion: 2,
    difficultyId: 'story',
    worldPresetId: 'standard_continent',
    rulesetId: 'dnd5e_cinder_v1',
    spawnWorldPos: Object.freeze({ x: -210, y: 3.0, z: 45 }),
  }),
  Object.freeze({
    index: 7,
    seed: 'FROSTRIDGE-7590-PEAK',
    labelZh: '霜脊冰川哨塔道',
    labelEn: 'Frostridge Watch Pass',
    biomeFocus: 'subarctic_snow_pass',
    expectedRegionId: 'frostridge_watch_post',
    expectedRegionName: '霜脊雪道哨站',
    generatorVersion: 2,
    difficultyId: 'tactical',
    worldPresetId: 'standard_continent',
    rulesetId: 'dnd5e_cinder_v1',
    spawnWorldPos: Object.freeze({ x: 310, y: 24.5, z: -510 }),
  }),
  Object.freeze({
    index: 8,
    seed: 'STARFALL-8645-SPIRE',
    labelZh: '星陨观星高塔丘',
    labelEn: 'Starfall Observatory Hill',
    biomeFocus: 'highland_ruins_moor',
    expectedRegionId: 'starfall_observatory_ridge',
    expectedRegionName: '星陨观星高塔',
    generatorVersion: 2,
    difficultyId: 'balanced',
    worldPresetId: 'standard_continent',
    rulesetId: 'dnd5e_cinder_v1',
    spawnWorldPos: Object.freeze({ x: -120, y: 14.0, z: -340 }),
  }),
  Object.freeze({
    index: 9,
    seed: 'MYCONID-9731-CAVERN',
    labelZh: '幽暗天坑蕈人驿',
    labelEn: 'Myconid Lantern Cavern',
    biomeFocus: 'subterranean_bioluminescent_cavern',
    expectedRegionId: 'underdark_lantern_bazaar',
    expectedRegionName: '幽暗提灯蕈人墟市',
    generatorVersion: 2,
    difficultyId: 'honor',
    worldPresetId: 'standard_continent',
    rulesetId: 'dnd5e_cinder_v1',
    spawnWorldPos: Object.freeze({ x: -42, y: -38.0, z: 118 }),
  }),
]);

/**
 * 3 representative race body profiles spanning tall/slender, medium/balanced,
 * and short/broad proportions (strictly meters, footPlaneY === 0).
 */
export const BODY_PROFILES_3 = Object.freeze({
  human_balanced: Object.freeze({
    profileId: 'human_balanced',
    labelZh: '人类匀称体型',
    bodyBuildId: 'balanced',
    subraceId: 'sword_coast_human',
    bodyProfile: Object.freeze({
      raceId: 'human',
      stature: 1.76,
      shoulderWidth: 0.44,
      chestDepth: 0.24,
      waistWidth: 0.31,
      hipWidth: 0.35,
      armLength: 0.64,
      legLength: 0.86,
      headScale: 1.0,
      footPlaneY: 0,
    }),
    defaultAppearanceMorph: Object.freeze({
      faceShapeId: 'face_01_balanced',
      hairstyleId: 'hair_06_wavy_ronin',
      hairColorId: 'hair_col_02_chestnut',
      eyeStyleId: 'eye_01_dark_chestnut',
      facialMarkId: 'mark_01_clean',
      skinToneId: 'skin_03_warm_wheat',
      bodyBuildId: 'balanced',
      heightScale: 1.0,
      morphHash: '1a7c4e920b5d3f10',
    }),
  }),
  elf_slender: Object.freeze({
    profileId: 'elf_slender',
    labelZh: '精灵纤细修长体型',
    bodyBuildId: 'slender',
    subraceId: 'high_elf',
    bodyProfile: Object.freeze({
      raceId: 'elf',
      stature: 1.84,
      shoulderWidth: 0.39,
      chestDepth: 0.21,
      waistWidth: 0.27,
      hipWidth: 0.32,
      armLength: 0.68,
      legLength: 0.93,
      headScale: 0.96,
      footPlaneY: 0,
    }),
    defaultAppearanceMorph: Object.freeze({
      faceShapeId: 'face_07_noble_oval',
      hairstyleId: 'hair_04_elven_cascade',
      hairColorId: 'hair_col_08_moon_silver',
      eyeStyleId: 'eye_03_forest_jade',
      facialMarkId: 'mark_01_clean',
      skinToneId: 'skin_08_moon_alabaster',
      bodyBuildId: 'slender',
      heightScale: 1.04,
      earType: 'elven_long',
      morphHash: '2b8d5f031c6e4a21',
    }),
  }),
  dwarf_broad: Object.freeze({
    profileId: 'dwarf_broad',
    labelZh: '矮人宽阔敦实体型',
    bodyBuildId: 'broad',
    subraceId: 'mountain_dwarf',
    bodyProfile: Object.freeze({
      raceId: 'dwarf',
      stature: 1.38,
      shoulderWidth: 0.52,
      chestDepth: 0.31,
      waistWidth: 0.41,
      hipWidth: 0.42,
      armLength: 0.54,
      legLength: 0.62,
      headScale: 1.08,
      footPlaneY: 0,
    }),
    defaultAppearanceMorph: Object.freeze({
      faceShapeId: 'face_03_resolute_square',
      hairstyleId: 'hair_08_dwarven_warbraid',
      hairColorId: 'hair_col_06_copper',
      eyeStyleId: 'eye_02_amber_gold',
      facialMarkId: 'mark_09_dwarven_twin_braid',
      skinToneId: 'skin_06_dwarven_granite',
      bodyBuildId: 'broad',
      heightScale: 0.92,
      beardType: 'dwarven_braid_beard',
      morphHash: '3c9e6a142d7f5b32',
    }),
  }),
});

export const BODY_PROFILE_LIST = Object.freeze(Object.values(BODY_PROFILES_3));

/**
 * 3 canonical starter class configurations using bounded D&D 5e 27-point-buy
 * ability scores (all values within [8, 17]) and grounded V19 origins.
 */
export const STARTER_CLASSES_3 = Object.freeze({
  fighter: Object.freeze({
    classId: 'fighter',
    subclassId: 'champion',
    titleZh: '百战武士',
    defaultHeroName: '艾尔文·灰炉',
    defaultOriginId: 'origin_border_hunter',
    defaultAllegianceFactionId: 'faction_dawncrown_realm',
    startingLevel: 1,
    startingMaxHp: 12,
    startingGoldGp: 22,
    abilities: Object.freeze({ STR: 15, DEX: 13, CON: 14, INT: 8, WIS: 12, CHA: 10 }),
    startingSkills: Object.freeze(['athletics', 'perception', 'survival']),
    startingInventory: Object.freeze([
      Object.freeze({ id: 'wpn_iron_longsword', quantity: 1, durability: 100 }),
      Object.freeze({ id: 'arm_chain_shirt_starter', quantity: 1, durability: 100 }),
      Object.freeze({ id: 'item_dried_venison_ration', quantity: 3 }),
      Object.freeze({ id: 'item_healing_salve_minor', quantity: 2 }),
    ]),
    startingEquipped: Object.freeze({
      mainHand: 'wpn_iron_longsword',
      offHand: null,
      ranged: null,
      armor: 'arm_chain_shirt_starter',
    }),
  }),
  wizard: Object.freeze({
    classId: 'wizard',
    subclassId: 'evocation',
    titleZh: '奥术法师',
    defaultHeroName: '希尔薇·星卷',
    defaultOriginId: 'origin_fallen_scholar',
    defaultAllegianceFactionId: 'faction_verdant_bough_pact',
    startingLevel: 1,
    startingMaxHp: 8,
    startingGoldGp: 18,
    abilities: Object.freeze({ STR: 8, DEX: 14, CON: 14, INT: 15, WIS: 12, CHA: 8 }),
    startingSkills: Object.freeze(['arcana', 'history', 'investigation']),
    startingInventory: Object.freeze([
      Object.freeze({ id: 'wpn_ashwood_quarterstaff', quantity: 1, durability: 100 }),
      Object.freeze({ id: 'item_apprentice_spellbook', quantity: 1 }),
      Object.freeze({ id: 'item_wax_sealed_scroll', quantity: 2 }),
      Object.freeze({ id: 'item_healing_salve_minor', quantity: 1 }),
    ]),
    startingEquipped: Object.freeze({
      mainHand: 'wpn_ashwood_quarterstaff',
      offHand: null,
      ranged: null,
      armor: null,
    }),
  }),
  ranger: Object.freeze({
    classId: 'ranger',
    subclassId: 'hunter',
    titleZh: '荒野游侠',
    defaultHeroName: '布兰·松径',
    defaultOriginId: 'origin_woodland_scout',
    defaultAllegianceFactionId: 'faction_bronze_anvil_court',
    startingLevel: 1,
    startingMaxHp: 11,
    startingGoldGp: 28,
    abilities: Object.freeze({ STR: 12, DEX: 15, CON: 14, INT: 8, WIS: 14, CHA: 8 }),
    startingSkills: Object.freeze(['stealth', 'survival', 'perception']),
    startingInventory: Object.freeze([
      Object.freeze({ id: 'wpn_yew_hunting_shortbow', quantity: 1, durability: 100 }),
      Object.freeze({ id: 'item_iron_broadhead_arrow', quantity: 20 }),
      Object.freeze({ id: 'arm_cured_leather_jerkin', quantity: 1, durability: 100 }),
      Object.freeze({ id: 'item_brass_spyglass', quantity: 1 }),
    ]),
    startingEquipped: Object.freeze({
      mainHand: null,
      offHand: null,
      ranged: 'wpn_yew_hunting_shortbow',
      armor: 'arm_cured_leather_jerkin',
    }),
  }),
});

export const STARTER_CLASS_LIST = Object.freeze(Object.values(STARTER_CLASSES_3));

/**
 * Deterministic WorldClockState presets (all valid against validateWorldClockState).
 */
export const CLOCK_FIXTURES = Object.freeze({
  launchDawn: Object.freeze({
    schemaVersion: 1,
    totalGameSeconds: 28800,
    fractionalSecond: 0,
    epochDay: 0,
    calendarId: 'cinder_imperial',
    baseRate: 60,
    lastEventSequence: 0,
  }),
  middayExploration: Object.freeze({
    schemaVersion: 1,
    totalGameSeconds: 43200,
    fractionalSecond: 0.25,
    epochDay: 0,
    calendarId: 'cinder_imperial',
    baseRate: 60,
    lastEventSequence: 14,
  }),
  goldenHourSave: Object.freeze({
    schemaVersion: 1,
    totalGameSeconds: 61200,
    fractionalSecond: 0.5,
    epochDay: 0,
    calendarId: 'cinder_imperial',
    baseRate: 60,
    lastEventSequence: 32,
  }),
  midnightBoundary: Object.freeze({
    schemaVersion: 1,
    totalGameSeconds: 86395,
    fractionalSecond: 0.75,
    epochDay: 0,
    calendarId: 'cinder_imperial',
    baseRate: 60,
    lastEventSequence: 88,
  }),
  weeklyLeaseCycleDay7: Object.freeze({
    schemaVersion: 1,
    totalGameSeconds: 604800,
    fractionalSecond: 0,
    epochDay: 7,
    calendarId: 'cinder_imperial',
    baseRate: 60,
    lastEventSequence: 420,
  }),
});

/**
 * Deterministic NPC fixtures for Tier 0 dialogue, questing, trading, and V19 lease/maritime hooks.
 * Note: Zero raw numeric affinity fields; only qualitative tier / opaque cipher reference.
 */
export const NPC_FIXTURES = Object.freeze([
  Object.freeze({
    id: 'npc_warden_helen_mill_gorge',
    nameZh: '水车驿卫队长海伦',
    nameEn: 'Warden Helen of Stonemill',
    role: 'quest_giver',
    regionId: 'anchor_mill_gorge',
    worldPos: Object.freeze({ x: -6.5, y: 4.5, z: 11.0 }),
    dialogueId: 'dlg_mill_gorge_warden_patrol',
    questIds: Object.freeze(['quest_tier0_mill_gorge_patrol']),
    qualitativeStanding: 'cordial',
    affinityCipherRef: 'aff_cipher_v19_helen_01',
  }),
  Object.freeze({
    id: 'npc_merchant_brennan_mill_gorge',
    nameZh: '百货行商布伦南',
    nameEn: 'Merchant Brennan',
    role: 'merchant',
    regionId: 'anchor_mill_gorge',
    worldPos: Object.freeze({ x: 8.0, y: 4.5, z: 9.5 }),
    dialogueId: 'dlg_mill_gorge_merchant_trade',
    questIds: Object.freeze([]),
    qualitativeStanding: 'neutral',
    affinityCipherRef: 'aff_cipher_v19_brennan_02',
    buyRateRatio: 0.5,
    stock: Object.freeze([
      Object.freeze({ itemId: 'item_healing_salve_minor', quantity: 8, priceGp: 10, priceCp: 1000 }),
      Object.freeze({ itemId: 'wpn_tempered_steel_dagger', quantity: 2, priceGp: 18, priceCp: 1800 }),
    ]),
  }),
  Object.freeze({
    id: 'steward_zhou_mill_gorge',
    nameZh: '周掌簿',
    nameEn: 'Steward Zhou',
    role: 'property_steward',
    regionId: 'anchor_mill_gorge',
    worldPos: Object.freeze({ x: 22.2, y: 5.2, z: -16.75 }),
    dialogueId: 'dlg_valley_corner_shop_steward',
    questIds: Object.freeze(['quest_v19_01_riverside_shack_new_signboard']),
    qualitativeStanding: 'cordial',
    affinityCipherRef: 'aff_cipher_v19_zhou_03',
  }),
  Object.freeze({
    id: 'npc_old_keeper_orion',
    nameZh: '守塔老水手奥里安',
    nameEn: 'Old Keeper Orion',
    role: 'maritime_lighthouse_keeper',
    regionId: 'island_01_cliff_lighthouse_islet',
    worldPos: Object.freeze({ x: -237.5, y: 5.4, z: 1117.0 }),
    dialogueId: 'dlg_island_01_orion_beacon',
    questIds: Object.freeze([]),
    qualitativeStanding: 'warm_kinship',
    affinityCipherRef: 'aff_cipher_v19_orion_04',
  }),
]);

/**
 * Deterministic Quest fixtures for Tier 0 core loop and V19 regression hooks.
 */
export const QUEST_FIXTURES = Object.freeze({
  tier0CorePatrol: Object.freeze({
    id: 'quest_tier0_mill_gorge_patrol',
    titleZh: '峡谷河堤清剿伏匪',
    titleEn: 'Clear the Gorge Embankment Raiders',
    tier: 'tier0',
    giverNpcId: 'npc_warden_helen_mill_gorge',
    turnInNpcId: 'npc_warden_helen_mill_gorge',
    regionId: 'anchor_mill_gorge',
    stages: Object.freeze([
      Object.freeze({ stageId: 'stage_accept', descriptionZh: '与海伦卫队长交谈并接取河堤巡逻委托' }),
      Object.freeze({ stageId: 'stage_defeat_raiders', targetEncounterId: 'enc_tier0_gorge_goblin_scouts', requiredDefeats: 1 }),
      Object.freeze({ stageId: 'stage_report_back', targetNpcId: 'npc_warden_helen_mill_gorge' }),
    ]),
    rewards: Object.freeze({
      goldGp: 35,
      xp: 120,
      items: Object.freeze([
        Object.freeze({ id: 'item_warden_signet_badge', quantity: 1 }),
      ]),
    }),
  }),
  v19SignboardQuest: Object.freeze({
    id: 'quest_v19_01_riverside_shack_new_signboard',
    titleZh: '河畔老屋重悬商幌',
    titleEn: 'New Signboard for the Riverside Shack',
    tier: 'tier1',
    giverNpcId: 'steward_zhou_mill_gorge',
    turnInNpcId: 'steward_zhou_mill_gorge',
    regionId: 'anchor_mill_gorge',
    stages: Object.freeze([
      Object.freeze({ stageId: 'stage_inspect_premises', premisesId: 'valley_corner_shop' }),
      Object.freeze({ stageId: 'stage_place_counter', furnishingId: 'oak_cashier_abacus_counter' }),
    ]),
    rewards: Object.freeze({
      goldGp: 50,
      xp: 150,
      items: Object.freeze([
        Object.freeze({ id: 'item_lacquered_oak_signboard', quantity: 1 }),
      ]),
    }),
  }),
});

/**
 * Deterministic Inventory, Loot, and Merchant Pricing fixtures.
 */
export const INVENTORY_FIXTURES = Object.freeze({
  empty: Object.freeze([]),
  combatLootDrop: Object.freeze({
    equippable: Object.freeze({
      id: 'wpn_raider_notched_scimitar',
      instanceId: 'inst_loot_scimitar_01',
      nameZh: '劫匪精铁弯刀',
      slot: 'mainHand',
      quantity: 1,
      durability: 92,
      baseValueGp: 24,
      sellPriceGp: 12,
    }),
    sellable: Object.freeze({
      id: 'item_silver_wolf_pelt',
      instanceId: 'inst_loot_pelt_01',
      nameZh: '完整灰狼皮毛',
      slot: null,
      quantity: 1,
      baseValueGp: 20,
      sellPriceGp: 10,
    }),
  }),
});

/**
 * Deterministic Tier 0 Combat Encounter fixture.
 */
export const COMBAT_ENCOUNTER_FIXTURE = Object.freeze({
  encounterId: 'enc_tier0_gorge_goblin_scouts',
  regionId: 'anchor_mill_gorge',
  worldPos: Object.freeze({ x: 14.5, y: 4.5, z: 22.0 }),
  enemies: Object.freeze([
    Object.freeze({
      id: 'enemy_gorge_goblin_scout_01',
      nameZh: '河堤哥布林斥候',
      hp: 7,
      maxHp: 7,
      ac: 12,
      initiativeBonus: 2,
      xpValue: 50,
    }),
  ]),
  guaranteedLoot: Object.freeze([
    INVENTORY_FIXTURES.combatLootDrop.equippable,
    INVENTORY_FIXTURES.combatLootDrop.sellable,
  ]),
});

function deepClone(value) {
  return structuredClone(value);
}

export function getSeedFixture(seedOrIndex = 0) {
  if (typeof seedOrIndex === 'number') {
    const found = CAMPAIGN_SEEDS_10[seedOrIndex];
    if (!found) {
      throw new RangeError(`Seed index ${seedOrIndex} out of range [0, ${CAMPAIGN_SEEDS_10.length - 1}]`);
    }
    return deepClone(found);
  }
  const found = CAMPAIGN_SEEDS_10.find((entry) => entry.seed === seedOrIndex);
  if (!found) {
    throw new Error(`Unknown campaign seed fixture: ${String(seedOrIndex)}`);
  }
  return deepClone(found);
}

export function getBodyProfileFixture(profileKey = 'human_balanced') {
  const entry =
    typeof profileKey === 'number'
      ? BODY_PROFILE_LIST[profileKey]
      : BODY_PROFILES_3[profileKey];
  if (!entry) {
    throw new Error(`Unknown body profile fixture: ${String(profileKey)}`);
  }
  return deepClone(entry);
}

export function getStarterClassFixture(classKey = 'fighter') {
  const entry =
    typeof classKey === 'number'
      ? STARTER_CLASS_LIST[classKey]
      : STARTER_CLASSES_3[classKey];
  if (!entry) {
    throw new Error(`Unknown starter class fixture: ${String(classKey)}`);
  }
  return deepClone(entry);
}

export function createCharacterDraftFixture({
  classKey = 'fighter',
  profileKey = 'human_balanced',
  overrides = {},
} = {}) {
  const cls = getStarterClassFixture(classKey);
  const prof = getBodyProfileFixture(profileKey);
  return deepClone({
    name: cls.defaultHeroName,
    raceId: prof.bodyProfile.raceId,
    subraceId: prof.subraceId,
    classId: cls.classId,
    subclassId: cls.subclassId,
    originId: cls.defaultOriginId,
    allegianceFactionId: cls.defaultAllegianceFactionId,
    abilities: cls.abilities,
    bodyProfile: prof.bodyProfile,
    appearanceMorph: prof.defaultAppearanceMorph,
    startingSkills: cls.startingSkills,
    ...overrides,
  });
}

export function createCharacterRecordFixture({
  id = 'hero_01',
  classKey = 'fighter',
  profileKey = 'human_balanced',
  seedOrIndex = 0,
  overrides = {},
} = {}) {
  const cls = getStarterClassFixture(classKey);
  const prof = getBodyProfileFixture(profileKey);
  const seedInfo = getSeedFixture(seedOrIndex);
  return deepClone({
    id,
    name: cls.defaultHeroName,
    level: cls.startingLevel,
    raceId: prof.bodyProfile.raceId,
    subraceId: prof.subraceId,
    classId: cls.classId,
    subclassId: cls.subclassId,
    originId: cls.defaultOriginId,
    allegianceFactionId: cls.defaultAllegianceFactionId,
    abilities: cls.abilities,
    bodyProfile: prof.bodyProfile,
    appearanceMorph: prof.defaultAppearanceMorph,
    spawnWorldPos: seedInfo.spawnWorldPos,
    goldGp: cls.startingGoldGp,
    inventory: cls.startingInventory,
    equipped: cls.startingEquipped,
    ...overrides,
  });
}

export function createClockFixture(preset = 'launchDawn', overrides = {}) {
  const base = CLOCK_FIXTURES[preset];
  if (!base) {
    throw new Error(`Unknown clock fixture preset: ${String(preset)}`);
  }
  return deepClone({ ...base, ...overrides });
}

export function createNpcFixtures() {
  return deepClone(NPC_FIXTURES);
}

export function createQuestFixtures() {
  return deepClone(QUEST_FIXTURES);
}

export function createInventoryFixtures() {
  return deepClone(INVENTORY_FIXTURES);
}

export function createCombatEncounterFixture() {
  return deepClone(COMBAT_ENCOUNTER_FIXTURE);
}

/**
 * Produces a complete deterministic Tier 0 Core Journey input configuration
 * combining one of the 10 seeds, 3 body profiles, and 3 starter classes.
 */
export function createCoreJourneyConfig({
  seedOrIndex = 0,
  profileKey = 'human_balanced',
  classKey = 'fighter',
  slotId = 'slot_1',
} = {}) {
  const seedFixture = getSeedFixture(seedOrIndex);
  const profileFixture = getBodyProfileFixture(profileKey);
  const classFixture = getStarterClassFixture(classKey);
  const characterDraft = createCharacterDraftFixture({ classKey, profileKey });
  const initialCharacter = createCharacterRecordFixture({
    id: `hero_${seedFixture.index}_${classFixture.classId}`,
    classKey,
    profileKey,
    seedOrIndex,
  });

  return deepClone({
    contractVersion: FIXTURE_CONTRACT_VERSION,
    draftId: `draft_${seedFixture.seed.toLowerCase()}_${profileFixture.profileId}_${classFixture.classId}`,
    campaignId: `camp_${seedFixture.seed.toLowerCase()}_${classFixture.classId}`,
    slotId,
    seed: seedFixture.seed,
    generatorVersion: seedFixture.generatorVersion,
    difficultyId: seedFixture.difficultyId,
    worldPresetId: seedFixture.worldPresetId,
    rulesetId: seedFixture.rulesetId,
    regionId: seedFixture.expectedRegionId,
    regionName: seedFixture.expectedRegionName,
    profileId: profileFixture.profileId,
    classId: classFixture.classId,
    disabledFeatureTiers: ['tier1', 'tier2'],
    characterDraft,
    expectedHero: initialCharacter,
    initialClock: createClockFixture('launchDawn'),
    explorationWaypoints: {
      wasdDelta: { x: 2.5, y: 0, z: 3.0 },
      clickTarget: {
        x: seedFixture.spawnWorldPos.x - 4.0,
        y: seedFixture.spawnWorldPos.y,
        z: seedFixture.spawnWorldPos.z + 6.0,
      },
    },
    questGiverNpc: NPC_FIXTURES[0],
    merchantNpc: NPC_FIXTURES[1],
    quest: QUEST_FIXTURES.tier0CorePatrol,
    encounter: COMBAT_ENCOUNTER_FIXTURE,
    lootToEquip: INVENTORY_FIXTURES.combatLootDrop.equippable,
    lootToSell: INVENTORY_FIXTURES.combatLootDrop.sellable,
  });
}
