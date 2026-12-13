/**
 * src/systems/LogHorizonEncountersAndWorldEvents.js
 * 《烬冠之门》(Chronicles of the Cinder Crown) — V14 Expansion (Subagent W5-10)
 * Log Horizon-Inspired Dynamic World Encounters, People-of-the-Land (Earthling) Diplomatic Contracts,
 * Culinary & Economic Rule-Bending Breakthroughs, Overskill Enlightenment, World Raid Anomaly System,
 * & 12-Class Polymorphic Adaptive World-Boss Battleground Base-Class Architecture (`WorldArenaArchetypeBase`).
 *
 * Strict Engineering & Style Compliance:
 * - ZERO Unicode Emoji characters anywhere in code, strings, or comments.
 * - ZERO spaced middle-dots anywhere in code, strings, or comments.
 * - Adaptive 3-tier 3D battlegrounds scaling dynamically to encounter & Boss physical size:
 *     * Skirmish / Social (`10m ~ 15m` radius, `20m ~ 30m` diameter, >= 22m net clearance from farms/buildings)
 *     * Elite Stronghold (`22m ~ 30m` radius, `44m ~ 60m` diameter, >= 28m net clearance from farms/buildings)
 *     * Colossal World Boss (`38m ~ 54m` radius, `76m ~ 108m` diameter, >= 65m net clearance from starter gorge & homestead)
 * - Every arena includes a sub-grade leveling masonry/strata skirt (`y < 0`) for 0 floating and 0 clipping.
 */

import * as THREE from 'three';
import {
  MicroVoxelVolume,
  buildGreedyVoxelGeometry,
  buildVoxelMeshGroup,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
} from '../engine/VoxelMesherAndShaders.js';
import {
  PolymorphicEntityBase,
  GLOBAL_CONTENT_REGISTRY,
} from '../registry/PolymorphicBaseClasses.js';
import {
  buildFortressMechanism3D,
  assembleBattlefieldMechanismLayout,
} from '../world/expansions/DungeonFortressMechanisms.js';
import { MacroWorldGraph } from '../world/MacroWorldGraph.js';

export const ENCOUNTER_VOXEL_SIZE = 0.045;

/* ============================================================================
 * 1. Canonical Constants: Seasons, Guild Ranks, Factions, Settlements & Tiers
 * ========================================================================== */

export const SEASONS = Object.freeze({
  SPRING: 'SPRING',
  SUMMER: 'SUMMER',
  AUTUMN: 'AUTUMN',
  WINTER: 'WINTER',
});

export const SEASON_LABELS_ZH = Object.freeze({
  SPRING: '阳春樱风播种季',
  SUMMER: '仲夏河灯流萤季',
  AUTUMN: '金秋麦浪新酿季',
  WINTER: '凛冬极光守夜季',
});

export const GUILD_RANK_ORDER = Object.freeze(['F', 'E', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS']);

export function normalizeEncounterGuildRank(rawRank = 'F') {
  const code = String(rawRank || 'F').trim().toUpperCase();
  if (code === 'SSS') return 'SSS';
  if (code === 'SS') return 'SS';
  return GUILD_RANK_ORDER.includes(code) ? code : 'F';
}

export function compareEncounterGuildRanks(rankA = 'F', rankB = 'F') {
  const normA = normalizeEncounterGuildRank(rankA);
  const normB = normalizeEncounterGuildRank(rankB);
  const idxA = normA === 'SSS' ? 7 : GUILD_RANK_ORDER.indexOf(normA);
  const idxB = normB === 'SSS' ? 7 : GUILD_RANK_ORDER.indexOf(normB);
  return (idxA < 0 ? 0 : idxA) - (idxB < 0 ? 0 : idxB);
}

export const ENCOUNTER_CATEGORIES = Object.freeze({
  CULINARY_DIPLOMACY: {
    id: 'CULINARY_DIPLOMACY',
    code: 'A',
    nameZh: '【味觉觉醒与铁锅外交】',
    subtitleZh: '手作真实热食打破大地人与自由冒险者隔阂',
    defaultBeaconArchetype: 'ironpot_culinary_camp',
    accentHex: '#c97336',
    iconKey: 'icon_heal',
  },
  ROUND_TABLE_CONTRACT: {
    id: 'ROUND_TABLE_CONTRACT',
    code: 'B',
    nameZh: '【圆桌律法、商会买断与契约智谋】',
    subtitleZh: '奥术条文漏洞推演与资本反向收购的兵不血刃破局',
    defaultBeaconArchetype: 'amber_round_table_scales',
    accentHex: '#c49a3e',
    iconKey: 'icon_scroll',
  },
  WORLD_RAID_ANOMALY: {
    id: 'WORLD_RAID_ANOMALY',
    code: 'C',
    nameZh: '【大地人聚落兴衰危机与动态区域异变】',
    subtitleZh: '倒计时大规模灾厄预警、军民联防与聚落繁荣兴衰',
    defaultBeaconArchetype: 'crimson_anomaly_rift',
    accentHex: '#a84632',
    iconKey: 'icon_fireball',
  },
  OVERSKILL_ENLIGHTENMENT: {
    id: 'OVERSKILL_ENLIGHTENMENT',
    code: 'D',
    nameZh: '【口传秘技顿悟与古代供贽遗迹奇遇】',
    subtitleZh: '超脱既有剑谱藩篱的心技合一顿悟，以及云端古碑试炼',
    defaultBeaconArchetype: 'celestial_monolith_starring',
    accentHex: '#8aa6b8',
    iconKey: 'icon_sword',
  },
  ADVENTURER_CAMARADERIE: {
    id: 'ADVENTURER_CAMARADERIE',
    code: 'E',
    nameZh: '【迷途新手救援、猎杀者仲裁与劲敌篝火偶遇】',
    subtitleZh: '冒险者自治公约传承、食谱情报互换与前辈守望',
    defaultBeaconArchetype: 'distress_caravan_campfire',
    accentHex: '#6d8f72',
    iconKey: 'icon_shield',
  },
  SEASONAL_FESTIVAL: {
    id: 'SEASONAL_FESTIVAL',
    code: 'F',
    nameZh: '【四季风物祭典奇遇】',
    subtitleZh: '春夏秋冬节令庆典、河灯夜钓大赛与极光守夜盛宴',
    defaultBeaconArchetype: 'seasonal_festival_pavilion',
    accentHex: '#c87d55',
    iconKey: 'icon_crown',
  },
});

export const CHOICE_APPROACH_TYPES = Object.freeze({
  MARTIAL_TACTICAL: 'MARTIAL_TACTICAL',
  SKILL_CHECK_D20: 'SKILL_CHECK_D20',
  CRAFT_DELIVERY: 'CRAFT_DELIVERY',
  GUILD_PRIVILEGE: 'GUILD_PRIVILEGE',
  MONSTER_CUISINE_FEEDING: 'MONSTER_CUISINE_FEEDING',
  TRUE_SIGHT_APPRAISAL: 'TRUE_SIGHT_APPRAISAL',
  DIPLOMATIC_PACT: 'DIPLOMATIC_PACT',
});

export const ISEKAI_RESOLUTION_PATH_TYPES = Object.freeze({
  SKILL_CHECK_D20: 'SKILL_CHECK_D20',
  MONSTER_CUISINE_FEEDING: 'MONSTER_CUISINE_FEEDING',
  TRUE_SIGHT_APPRAISAL: 'TRUE_SIGHT_APPRAISAL',
  DIPLOMATIC_ALLIANCE_PRIVILEGE: 'DIPLOMATIC_ALLIANCE_PRIVILEGE',
  MARTIAL_TACTICAL: 'MARTIAL_TACTICAL',
});

export const R1_09_SAGA_THREAD_REGISTRY = Object.freeze({
  saga_01: 'saga_01_golden_country_chef',
  saga_02: 'saga_02_otherworlder_hoshino_pocketwatch',
  saga_03: 'saga_03_living_armor_old_veteran',
  saga_04: 'saga_04_greysail_mimic_smuggling_case',
  saga_05: 'saga_05_petrified_gorge_cockatrice_mirror',
  saga_06: 'saga_06_dullahan_seventh_general_oath',
  saga_07: 'saga_07_mandrake_midnight_choir_earmuffs',
  saga_08: 'saga_08_almiraj_courier_camel_blizzard_rescue',
  saga_09: 'saga_09_slime_aqueduct_purification_project',
  saga_10: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
  saga_11: 'saga_11_sky_island_dragon_recipe_griffon_knight',
  saga_12: 'saga_12_four_companions_campfire_hotpot_memories',
});

/**
 * 10 Canonical Faction Diplomatic Spillover Graph (aligned with FactionTerritoriesAndDiplomacy.js)
 */
export const CANONICAL_FACTION_RELATIONS = Object.freeze({
  wayfarer_guild: {
    nameZh: '灰铁行商同盟',
    allies: ['copperanvil_dwarves', 'border_wardens'],
    rivals: ['blackwake_syndicate', 'cinder_crown_cabal'],
  },
  sunken_bell_abbey: {
    nameZh: '沉钟修道院守夜派',
    allies: ['emerald_circle_druids', 'starfall_arcanists'],
    rivals: ['silver_dawn_inquisition', 'cinder_crown_cabal'],
  },
  border_wardens: {
    nameZh: '霜松断崖巡林卫',
    allies: ['wayfarer_guild', 'copperanvil_dwarves', 'emerald_circle_druids'],
    rivals: ['silver_dawn_inquisition', 'blackwake_syndicate'],
  },
  cinder_crown_cabal: {
    nameZh: '裂冠秘铸司离叛派',
    allies: ['blackwake_syndicate'],
    rivals: ['silver_dawn_inquisition', 'wayfarer_guild', 'sunken_bell_abbey'],
  },
  silver_dawn_inquisition: {
    nameZh: '白银黎明审判庭',
    allies: ['copperanvil_dwarves'],
    rivals: ['starfall_arcanists', 'myconid_spore_choir', 'cinder_crown_cabal', 'blackwake_syndicate'],
  },
  emerald_circle_druids: {
    nameZh: '翠环荒野德鲁伊结社',
    allies: ['sunken_bell_abbey', 'myconid_spore_choir', 'border_wardens'],
    rivals: ['cinder_crown_cabal', 'blackwake_syndicate'],
  },
  copperanvil_dwarves: {
    nameZh: '铜砧盾矮人矿业公会',
    allies: ['wayfarer_guild', 'border_wardens'],
    rivals: ['blackwake_syndicate', 'cinder_crown_cabal'],
  },
  blackwake_syndicate: {
    nameZh: '黑帆暗河走私兄弟会',
    allies: ['cinder_crown_cabal'],
    rivals: ['wayfarer_guild', 'silver_dawn_inquisition', 'copperanvil_dwarves'],
  },
  starfall_arcanists: {
    nameZh: '星陨奥术观星议会',
    allies: ['sunken_bell_abbey', 'myconid_spore_choir'],
    rivals: ['silver_dawn_inquisition'],
  },
  myconid_spore_choir: {
    nameZh: '幽暗天坑蕈人共鸣群落',
    allies: ['emerald_circle_druids', 'starfall_arcanists'],
    rivals: ['silver_dawn_inquisition', 'cinder_crown_cabal'],
  },
  undead_sunken_bell_legion: {
    nameZh: '亡灵黑沼沉钟尸潮',
    allies: ['cinder_crown_cabal'],
    rivals: ['sunken_bell_abbey', 'silver_dawn_inquisition', 'emerald_circle_druids'],
  },
  ironjaw_orc_raiders: {
    nameZh: '铁颚兽人拦路劫掠军',
    allies: ['blackwake_syndicate'],
    rivals: ['wayfarer_guild', 'border_wardens', 'copperanvil_dwarves'],
  },
  frostbone_titan_cult: {
    nameZh: '霜骸雪山猛犸蛮族',
    allies: ['cinder_crown_cabal'],
    rivals: ['border_wardens', 'starfall_arcanists', 'copperanvil_dwarves'],
  },
  neutral_steppe_nomad_khanate: {
    nameZh: '敕勒双峰驼帮与高原游牧汗国',
    allies: ['wayfarer_guild', 'border_wardens', 'neutral_free_caravan_harbor_league'],
    rivals: ['ironjaw_orc_raiders', 'frostbone_titan_cult'],
  },
  neutral_druidic_grove_circle: {
    nameZh: '森海翠环古林德鲁伊结社',
    allies: ['emerald_circle_druids', 'border_wardens', 'neutral_mistfen_apothecary_coven'],
    rivals: ['cinder_crown_cabal', 'undead_sunken_bell_legion'],
  },
  neutral_astral_monastic_order: {
    nameZh: '星穹山岳观星苦修院',
    allies: ['starfall_arcanists', 'sunken_bell_abbey', 'neutral_clockwork_relic_expedition'],
    rivals: ['frostbone_titan_cult', 'cinder_crown_cabal'],
  },
  neutral_free_caravan_harbor_league: {
    nameZh: '自由行商与灰帆海湾港盟',
    allies: ['wayfarer_guild', 'copperanvil_dwarves', 'neutral_steppe_nomad_khanate'],
    rivals: ['blackwake_syndicate', 'ironjaw_orc_raiders'],
  },
  neutral_mistfen_apothecary_coven: {
    nameZh: '迷泽百草炼金药师聚落',
    allies: ['emerald_circle_druids', 'myconid_spore_choir', 'neutral_druidic_grove_circle'],
    rivals: ['undead_sunken_bell_legion', 'cinder_crown_cabal'],
  },
  neutral_clockwork_relic_expedition: {
    nameZh: '发条泰坦遗迹考古发掘团',
    allies: ['copperanvil_dwarves', 'starfall_arcanists', 'neutral_astral_monastic_order'],
    rivals: ['cinder_crown_cabal', 'ironjaw_orc_raiders'],
  },
});

export const NEUTRAL_FACTION_ENCOUNTER_PROFILES = Object.freeze({
  neutral_steppe_nomad_khanate: Object.freeze({
    factionId: 'neutral_steppe_nomad_khanate',
    correlateProfileKey: 'chile_steppe_nomads',
    nameZh: '敕勒双峰驼帮与高原游牧汗国',
    signatureMechanismId: 'mech_nomad_wind_prayer_wheel',
    primaryEnclaveId: 'enclave_nomad_amberhill_pasture_yurt',
  }),
  neutral_druidic_grove_circle: Object.freeze({
    factionId: 'neutral_druidic_grove_circle',
    correlateProfileKey: 'emerald_druid_circle',
    nameZh: '森海翠环古林德鲁伊结社',
    signatureMechanismId: 'mech_ancient_elevating_altar',
    primaryEnclaveId: 'enclave_druid_deepwood_heart_grove',
  }),
  neutral_astral_monastic_order: Object.freeze({
    factionId: 'neutral_astral_monastic_order',
    correlateProfileKey: 'cloudpeak_ascetic_monastery',
    nameZh: '星穹山岳观星苦修院',
    signatureMechanismId: 'mech_brass_astrolabe_orrery',
    primaryEnclaveId: 'enclave_monastic_cloudridge_west_eyrie',
  }),
  neutral_free_caravan_harbor_league: Object.freeze({
    factionId: 'neutral_free_caravan_harbor_league',
    correlateProfileKey: 'greysail_freeport_league',
    nameZh: '自由行商与灰帆海湾港盟',
    signatureMechanismId: 'mech_coastal_harbor_capstan_crane',
    primaryEnclaveId: 'enclave_caravan_greysail_cove_port',
  }),
  neutral_mistfen_apothecary_coven: Object.freeze({
    factionId: 'neutral_mistfen_apothecary_coven',
    correlateProfileKey: 'fen_alchemist_conclave',
    nameZh: '迷泽百草炼金药师聚落',
    signatureMechanismId: 'mech_apothecary_steam_alembic_tower',
    primaryEnclaveId: 'enclave_mistfen_willowbend_river_coven',
  }),
  neutral_clockwork_relic_expedition: Object.freeze({
    factionId: 'neutral_clockwork_relic_expedition',
    correlateProfileKey: 'mithril_archaeology_expedition',
    nameZh: '发条泰坦遗迹考古发掘团',
    signatureMechanismId: 'mech_clockwork_steam_winch_derrick',
    primaryEnclaveId: 'enclave_clockwork_northplain_titan_trench',
  }),
});

export const HOSTILE_SUBDIVIDED_UNIT_ROSTER = Object.freeze({
  cinder_crown_cabal: Object.freeze([
    { id: 'cinder_obsidian_inquisitor', nameZh: '黑曜铁冠审判祭司' },
    { id: 'cinder_magma_halberdier', nameZh: '裂冠重甲熔炉戟卫' },
    { id: 'cinder_ash_arbalist', nameZh: '火山灰风衣重弩手' },
    { id: 'cinder_hellforged_construct', nameZh: '炼狱铸铁魔像重卫' },
    { id: 'cinder_abyssal_cult_zealot', nameZh: '赤纹双刃狂信刺客' },
  ]),
  ironjaw_orc_raiders: Object.freeze([
    { id: 'redfang_ironjaw_warlord_brute', nameZh: '铁颚重甲督军巨汉' },
    { id: 'redfang_goblin_warg_lancer', nameZh: '赤牙座狼突骑枪兵' },
    { id: 'redfang_siege_powder_sapper', nameZh: '攻城火药工兵' },
    { id: 'redfang_blood_totem_shaman', nameZh: '荒原骨冠战鼓萨满' },
    { id: 'redfang_javelin_skirmisher', nameZh: '赤牙猎头标枪手' },
  ]),
  undead_sunken_bell_legion: Object.freeze([
    { id: 'sunken_bell_executioner_knight', nameZh: '沉钟断头台重装死骑' },
    { id: 'sunken_spectral_lantern_wraith', nameZh: '提灯引魂幽冥缚灵' },
    { id: 'sunken_bone_tower_phalanx', nameZh: '万骨塔盾骸骨重步兵' },
    { id: 'sunken_lich_bell_chanter', nameZh: '丧钟死灵巫师' },
    { id: 'sunken_plague_censer_ghoul', nameZh: '黑沼瘟疫铁笼尸鬼' },
  ]),
  frostbone_titan_cult: Object.freeze([
    { id: 'frostbone_glacial_troll_crusher', nameZh: '霜骸冰岩巨魔碎骨者' },
    { id: 'frostbone_mammoth_harpooner', nameZh: '猛犸骨矛猎鲸勇士' },
    { id: 'frostbone_blizzard_runewitch', nameZh: '极北寒霜符文女巫' },
    { id: 'frostbone_ice_shield_marauder', nameZh: '冻土圆盾维京劫掠者' },
    { id: 'frostbone_wendigo_stalker', nameZh: '雪原长爪霜魇猎手' },
  ]),
  blackwake_syndicate: Object.freeze([
    { id: 'blacksail_flintlock_captain', nameZh: '黑帆三角帽燧发枪船长' },
    { id: 'blacksail_cutlass_boarder', nameZh: '跳帮弯刀水手暴徒' },
    { id: 'blacksail_swivel_cannoneer', nameZh: '扛炮散弹重炮手' },
    { id: 'blacksail_abyssal_tide_siren', nameZh: '暗礁海妖唤潮祭司' },
    { id: 'blacksail_harpoon_netter', nameZh: '黑礁飞爪捕网手' },
  ]),
});

export const GRIM_ATMOSPHERE_PROFILES = Object.freeze({
  volcanic_ember_ash_sacrifice: Object.freeze({
    profileId: 'volcanic_ember_ash_sacrifice',
    moodNameZh: '黑曜灰烬暗幕与滚烫血祭熔岩沟渠',
    fogColorHex: 0x0c0605,
    fogDensity: 0.0112,
    ambientShadowTintHex: 0x24110e,
    primaryFlameHex: 0xc85a28,
    secondaryColdFireHex: 0xde8738,
    bannerClothHex: 0x2b1614,
    totemStoneHex: 0x1a1312,
    emberDensity: 0.92,
    chiaroscuroContrastRatio: 9.0,
    weatherMood: 'volcanic_ashfall_gloom',
  }),
  corsair_brine_fog_wreckage: Object.freeze({
    profileId: 'corsair_brine_fog_wreckage',
    moodNameZh: '咸腥暗礁浓雾与断桅鬼火篝火滩',
    fogColorHex: 0x081117,
    fogDensity: 0.0108,
    ambientShadowTintHex: 0x13242e,
    primaryFlameHex: 0x6b968e,
    secondaryColdFireHex: 0xd4833b,
    bannerClothHex: 0x151e26,
    totemStoneHex: 0x202d33,
    emberDensity: 0.64,
    chiaroscuroContrastRatio: 8.3,
    weatherMood: 'coastal_black_squall',
  }),
  undead_crypt_soulfire_miasma: Object.freeze({
    profileId: 'undead_crypt_soulfire_miasma',
    moodNameZh: '黑沼腐雾枯树与幽绿冥火死寂墓园',
    fogColorHex: 0x070d0b,
    fogDensity: 0.0118,
    ambientShadowTintHex: 0x15241e,
    primaryFlameHex: 0x6f997c,
    secondaryColdFireHex: 0x766a80,
    bannerClothHex: 0x1f1b24,
    totemStoneHex: 0x1d2421,
    emberDensity: 0.78,
    chiaroscuroContrastRatio: 8.8,
    weatherMood: 'necrotic_marsh_miasma',
  }),
  orc_highway_pillage_smoke: Object.freeze({
    profileId: 'orc_highway_pillage_smoke',
    moodNameZh: '劫掠焦烟铁笼与暗红血锈战旗压迫',
    fogColorHex: 0x120b08,
    fogDensity: 0.0104,
    ambientShadowTintHex: 0x291a13,
    primaryFlameHex: 0xb85032,
    secondaryColdFireHex: 0xd98236,
    bannerClothHex: 0x3b1e1a,
    totemStoneHex: 0x261d18,
    emberDensity: 0.80,
    chiaroscuroContrastRatio: 8.1,
    weatherMood: 'pillage_tar_smoke',
  }),
  blizzard_mammoth_frost_gloom: Object.freeze({
    profileId: 'blizzard_mammoth_frost_gloom',
    moodNameZh: '极寒暴雪暗云与惨白象牙冰魄冷火',
    fogColorHex: 0x09121c,
    fogDensity: 0.0106,
    ambientShadowTintHex: 0x182a3b,
    primaryFlameHex: 0x8eaab8,
    secondaryColdFireHex: 0xb5cad4,
    bannerClothHex: 0x1c2a38,
    totemStoneHex: 0x223140,
    emberDensity: 0.72,
    chiaroscuroContrastRatio: 8.2,
    weatherMood: 'howling_blizzard_shadow',
  }),
});

export const HOSTILE_FACTIONS_CATALOG = Object.freeze({
  cinder_crown_cabal: Object.freeze({
    id: 'cinder_crown_cabal',
    nameZh: '裂冠火山黑曜血祭邪教',
    nameEn: 'Cinder-Crown Volcanic Obsidian Cult',
    terrainDomain: 'volcanic_obsidian_wastes',
    defaultGrimProfileId: 'volcanic_ember_ash_sacrifice',
    signatureArenaId: 'volcanic_obsidian_sacrifice_altar',
  }),
  blackwake_syndicate: Object.freeze({
    id: 'blackwake_syndicate',
    nameZh: '黑帆断桅海盗劫掠舰团',
    nameEn: 'Blackwake Shipwreck Corsair Syndicate',
    terrainDomain: 'coastal_beach_reef',
    defaultGrimProfileId: 'corsair_brine_fog_wreckage',
    signatureArenaId: 'coastal_shipwreck_corsair_cove',
  }),
  undead_sunken_bell_legion: Object.freeze({
    id: 'undead_sunken_bell_legion',
    nameZh: '亡灵黑沼沉钟尸潮',
    nameEn: 'Undead Black-Marsh Crypt Legion',
    terrainDomain: 'undead_black_marsh',
    defaultGrimProfileId: 'undead_crypt_soulfire_miasma',
    signatureArenaId: 'undead_graveyard_crypt_gate',
  }),
  ironjaw_orc_raiders: Object.freeze({
    id: 'ironjaw_orc_raiders',
    nameZh: '铁颚兽人拦路劫掠军',
    nameEn: 'Ironjaw Highway Marauder Horde',
    terrainDomain: 'caravan_highway_throat',
    defaultGrimProfileId: 'orc_highway_pillage_smoke',
    signatureArenaId: 'orcish_highway_toll_ambush',
  }),
  frostbone_titan_cult: Object.freeze({
    id: 'frostbone_titan_cult',
    nameZh: '霜骸雪山猛犸蛮族',
    nameEn: 'Frostbone Blizzard Mammoth Clan',
    terrainDomain: 'alpine_snow_pass',
    defaultGrimProfileId: 'blizzard_mammoth_frost_gloom',
    signatureArenaId: 'alpine_blizzard_mammoth_shrine',
  }),
});

export const CAUSAL_TERRAIN_DOMAINS = Object.freeze({
  volcanic_obsidian_wastes: Object.freeze({
    id: 'volcanic_obsidian_wastes',
    nameZh: '东北活火山坡麓与黑曜荒原',
    bounds: Object.freeze({ minX: 420, maxX: 1165, minZ: -1165, maxZ: -260 }),
  }),
  volcanic_lava_river_span: Object.freeze({
    id: 'volcanic_lava_river_span',
    nameZh: '东北活火山赤金熔岩河道天梁',
    bounds: Object.freeze({ minX: 560, maxX: 1120, minZ: -1020, maxZ: -380 }),
  }),
  coastal_beach_reef: Object.freeze({
    id: 'coastal_beach_reef',
    nameZh: '南部与西南海洋沙滩及暗礁海湾',
    bounds: Object.freeze({ minX: -1140, maxX: 1120, minZ: 240, maxZ: 1040 }),
  }),
  coastal_cliff_headland: Object.freeze({
    id: 'coastal_cliff_headland',
    nameZh: '南部与西南海蚀断崖岬角',
    bounds: Object.freeze({ minX: -1140, maxX: 1100, minZ: 320, maxZ: 1020 }),
  }),
  river_ford_crossing: Object.freeze({
    id: 'river_ford_crossing',
    nameZh: '大陆主河浅滩古渡口与漫水石坝',
    bounds: Object.freeze({ minX: -520, maxX: 680, minZ: -560, maxZ: 660 }),
  }),
  alluvial_aqueduct_plain: Object.freeze({
    id: 'alluvial_aqueduct_plain',
    nameZh: '冲积平原古帝国断拱高架引水渠走廊',
    bounds: Object.freeze({ minX: -380, maxX: 760, minZ: -320, maxZ: 620 }),
  }),
  undead_black_marsh: Object.freeze({
    id: 'undead_black_marsh',
    nameZh: '西南亡灵黑沼边缘与沉水湿地',
    bounds: Object.freeze({ minX: -1060, maxX: -110, minZ: 160, maxZ: 680 }),
  }),
  caravan_highway_throat: Object.freeze({
    id: 'caravan_highway_throat',
    nameZh: '大陆主干商队车路咽喉关卡',
    bounds: Object.freeze({ minX: -1100, maxX: 1100, minZ: -820, maxZ: 820 }),
  }),
  alpine_snow_pass: Object.freeze({
    id: 'alpine_snow_pass',
    nameZh: '极北雪山垭口与冰川断崖',
    bounds: Object.freeze({ minX: -980, maxX: 560, minZ: -1160, maxZ: -520 }),
  }),
  fault_plateau_meadow: Object.freeze({
    id: 'fault_plateau_meadow',
    nameZh: '西北断层高原游牧草甸',
    bounds: Object.freeze({ minX: -1140, maxX: -340, minZ: -660, maxZ: -40 }),
  }),
  inland_lakeside_shoal: Object.freeze({
    id: 'inland_lakeside_shoal',
    nameZh: '内陆明镜大湖浅滩与水岸长堤',
    bounds: Object.freeze({ minX: -880, maxX: 1060, minZ: -1080, maxZ: 540 }),
  }),
  mountain_ore_quarry: Object.freeze({
    id: 'mountain_ore_quarry',
    nameZh: '西境山丘矿脉与阶梯采石坑',
    bounds: Object.freeze({ minX: -1140, maxX: -300, minZ: -320, maxZ: 520 }),
  }),
});

/**
 * Settlement Prosperity Tiers & Canonical Coordinates (aligned with SWORD_COAST_SETTLEMENT_ATLAS)
 */
export const SETTLEMENT_PROSPERITY_TIERS = Object.freeze([
  { id: 'RUINED', minScore: 0, maxScore: 24, labelZh: '破败待建', merchantPriceMod: 1.25, dailyTaxYield: 0 },
  { id: 'DEPRESSED', minScore: 25, maxScore: 49, labelZh: '萧条凋敝', merchantPriceMod: 1.12, dailyTaxYield: 10 },
  { id: 'STABLE', minScore: 50, maxScore: 74, labelZh: '平稳安宁', merchantPriceMod: 1.0, dailyTaxYield: 25 },
  { id: 'THRIVING', minScore: 75, maxScore: 89, labelZh: '兴旺活络', merchantPriceMod: 0.92, dailyTaxYield: 55 },
  { id: 'PROSPEROUS', minScore: 90, maxScore: 100, labelZh: '繁荣鼎盛', merchantPriceMod: 0.85, dailyTaxYield: 95 },
]);

export const SETTLEMENT_DEFAULTS = Object.freeze({
  anchor_mill_gorge: { nameZh: '碎石水车峡谷驿', ownerFactionId: 'wayfarer_guild', baseProsperity: 46, x: 0, y: 6.0, z: 0 },
  anchor_high_town: { nameZh: '鸦冠设防边城', ownerFactionId: 'wayfarer_guild', baseProsperity: 62, x: 168, y: 7.0, z: -96 },
  anchor_sunken_abbey: { nameZh: '沉钟修道院遗迹', ownerFactionId: 'sunken_bell_abbey', baseProsperity: 38, x: -152, y: 5.5, z: 128 },
  anchor_goblin_watch: { nameZh: '断桥地精哨卡', ownerFactionId: 'border_wardens', baseProsperity: 34, x: -116, y: 6.0, z: -92 },
  anchor_faction_keep: { nameZh: '白银守望军塞', ownerFactionId: 'silver_dawn_inquisition', baseProsperity: 58, x: 152, y: 8.0, z: 144 },
  anchor_abyss_cathedral: { nameZh: '裂冠深渊圣堂外环', ownerFactionId: 'cinder_crown_cabal', baseProsperity: 28, x: -24, y: 11.5, z: -316 },
  settlement_emerald_grove: { nameZh: '翠环古橡圣林', ownerFactionId: 'emerald_circle_druids', baseProsperity: 54, x: -268, y: 6.5, z: 36 },
  settlement_copperanvil_hold: { nameZh: '铜砧矮人山堡', ownerFactionId: 'copperanvil_dwarves', baseProsperity: 56, x: -284, y: 9.5, z: -188 },
  settlement_greyhaven_port: { nameZh: '灰港暗河渡口', ownerFactionId: 'blackwake_syndicate', baseProsperity: 44, x: -64, y: 3.5, z: 268 },
  settlement_starfall_observatory: { nameZh: '星陨断崖观星台', ownerFactionId: 'starfall_arcanists', baseProsperity: 52, x: 276, y: 12.0, z: -244 },
  settlement_myconid_grotto: { nameZh: '幽暗天坑蕈人窟', ownerFactionId: 'myconid_spore_choir', baseProsperity: 42, x: -188, y: 3.0, z: -276 },
  settlement_frostpine_outpost: { nameZh: '霜松北峡烽火台', ownerFactionId: 'border_wardens', baseProsperity: 36, x: 54, y: 10.0, z: -184 },
  dungeon_ironthorn_tollgate: { nameZh: '铁棘峡道税卡', ownerFactionId: 'silver_dawn_inquisition', baseProsperity: 45, x: 96, y: 6.8, z: 24 },
  dungeon_coldiron_delve: { nameZh: '寒铁深渊矿坑', ownerFactionId: 'copperanvil_dwarves', baseProsperity: 40, x: -224, y: 8.0, z: -112 },
  dungeon_quicksilver_sluice: { nameZh: '银汞排污暗渠', ownerFactionId: 'cinder_crown_cabal', baseProsperity: 30, x: -216, y: 4.5, z: 184 },
});

export function resolveProsperityTier(score) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  for (let i = SETTLEMENT_PROSPERITY_TIERS.length - 1; i >= 0; i--) {
    const t = SETTLEMENT_PROSPERITY_TIERS[i];
    if (clamped >= t.minScore) return t;
  }
  return SETTLEMENT_PROSPERITY_TIERS[0];
}

/* ============================================================================
 * 2. Deterministic Seeded RNG for Reproducible Skill Checks & Event Rolls
 * ========================================================================== */

export class EncounterSeededRNG {
  constructor(seedStr = 'log-horizon-cinder-crown-v11') {
    const str = String(seedStr);
    let h1 = 0x9e3779b9;
    let h2 = 0x85ebca6b;
    let h3 = 0xc2b2ae35;
    let h4 = 0x27d4eb2f;
    for (let i = 0; i < str.length; i++) {
      const k = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ k, 0x85ebca6b);
      h2 = Math.imul(h2 ^ k, 0xc2b2ae35);
      h3 = Math.imul(h3 ^ k, 0x27d4eb2f);
      h4 = Math.imul(h4 ^ k, 0x165667b1);
    }
    this.a = h1 >>> 0;
    this.b = h2 >>> 0;
    this.c = h3 >>> 0;
    this.d = h4 >>> 0;
    for (let i = 0; i < 8; i++) this.next();
  }

  next() {
    this.a >>>= 0;
    this.b >>>= 0;
    this.c >>>= 0;
    this.d >>>= 0;
    let t = (this.a + this.b) | 0;
    this.a = this.b ^ (this.b >>> 9);
    this.b = (this.c + (this.c << 3)) | 0;
    this.c = (this.c << 21) | (this.c >>> 11);
    this.d = (this.d + 1) | 0;
    t = (t + this.d) | 0;
    this.c = (this.c + t) | 0;
    return (t >>> 0) / 4294967296;
  }

  int(min, maxInclusive) {
    return Math.floor(this.next() * (maxInclusive - min + 1)) + min;
  }

  d20() {
    return this.int(1, 20);
  }
}

/* ============================================================================
 * 3. Overskills Catalog (口传秘技 — Transcending System Menu Rules)
 * ========================================================================== */

export const OVERSKILLS_CATALOG = Object.freeze({
  overskill_iaido_azure_star_slash: {
    id: 'overskill_iaido_azure_star_slash',
    nameZh: '《拔刀秘剑：苍星连斩》',
    nameEn: 'Iaido: Azure Star Continuous Slash',
    schoolZh: '古王朝剑圣一脉之无想居合',
    cooldownSec: 18,
    passiveBonuses: {
      initiativeBonus: 3,
      critRangeBonus: 1,
      firstStrikeDamagePct: 35,
    },
    activeEffectZh: '收剑敛息踏前六米，瞬斩三道无视偏斜的苍星剑弧（附加 3d8 斩击与星辉伤害）。',
    summaryZh: '踏前六米三连居合，无视护盾偏斜',
    loreQuoteZh: '“死板的剑谱定式不过是庸人的桎梏；当手腕与心跳一同压入刀镡的刹那，第四刀自会破鞘而出。”',
  },
  overskill_hawkeye_horizon_snipe: {
    id: 'overskill_hawkeye_horizon_snipe',
    nameZh: '《风眼极意：超视距破魔狙击》',
    nameEn: 'Hawkeye: Beyond-Horizon Spellbreaker Snipe',
    schoolZh: '云端折光古碑传授之风眼观测术',
    cooldownSec: 22,
    passiveBonuses: {
      rangedRangeMultiplier: 1.75,
      rangedAttackBonus: 3,
      ignoreCoverPenalty: true,
    },
    activeEffectZh: '借风纹折光锁定超视距目标，一击打断首领蓄力施法并削减其 25% 护甲。',
    summaryZh: '超视距破魔一击，打断蓄力并破甲 25%',
    loreQuoteZh: '“瞄准镜看不见的地方，风的纹路早已替你标出了靶心。”',
  },
  overskill_earth_grace_harvest_chant: {
    id: 'overskill_earth_grace_harvest_chant',
    nameZh: '《大地恩宠：丰收之咏唱》',
    nameEn: 'Grace of the Earth: Bountiful Harvest Chant',
    schoolZh: '远古供贽氏族传承之地脉共鸣歌',
    cooldownSec: 30,
    passiveBonuses: {
      cropYieldMultiplier: 1.5,
      cookingGreatSuccessBonusPct: 25,
      partyRegenPerTurn: 4,
    },
    activeEffectZh: '以料理生机同调地脉，周身 12 米友军持续回血解毒，领地当季农产收成翻倍。',
    summaryZh: '12米持续回血解毒，领地当季农产翻倍',
    loreQuoteZh: '“大地人耕耘土壤，冒险者带回火种；当两者的歌声合二为一，荒原亦会结出金麦。”',
  },
  overskill_castle_of_stone_bulwark: {
    id: 'overskill_castle_of_stone_bulwark',
    nameZh: '《巨石之城：不灭铁壁》',
    nameEn: 'Castle of Stone: Undying Bulwark',
    schoolZh: '铜砧深炉一脉之守护者铁誓',
    cooldownSec: 45,
    passiveBonuses: {
      armorClassBonus: 2,
      damageReductionFlat: 4,
      knockbackImmunity: true,
    },
    activeEffectZh: '双足锚地展开守护领域，2 回合内替全体同伴分担 60% 范围伤害且自身不低于 1 血。',
    summaryZh: '分担全队 60% 范围伤，2 回合屹立不倒',
    loreQuoteZh: '“所谓前卫，不是为了杀敌而挥剑，而是只要我还站着，身后的伙伴就可以安心推演胜局！”',
  },
  overskill_full_control_encounter: {
    id: 'overskill_full_control_encounter',
    nameZh: '《全力管制战斗：三十秒先机》',
    nameEn: 'Full Control Encounter: Thirty-Second Foresight',
    schoolZh: '圆桌参谋推演极意之全域军略',
    cooldownSec: 40,
    passiveBonuses: {
      partyAttackBonus: 2,
      partySaveDCBonus: 2,
      tacticalCheckAdvantage: true,
    },
    activeEffectZh: '推算三十秒仇恨与魔力断层，赋予全队下轮攻击必中重击协同并令首领主技落空。',
    summaryZh: '掌控三十秒先机，全队必中且首领主技落空',
    loreQuoteZh: '“轻轻推了一下眼镜——三十秒后的魔力枯竭点与仇恨断层，已经全部写在我的账本上了。”',
  },
  overskill_supply_clan_armament_override: {
    id: 'overskill_supply_clan_armament_override',
    nameZh: '《供贽秘传：心象武装覆写》',
    nameEn: ' Offerings Clan Secret: Soul-Armament Override',
    schoolZh: '幽暗供贽石殿秘传之魂魄铭刻术',
    cooldownSec: 28,
    passiveBonuses: {
      weaponElementalBonusDice: '1d6',
      constructAndAbyssalBanePct: 25,
      durabilityLossImmunity: true,
    },
    activeEffectZh: '以心象记忆覆写兵刃概念，全队武器暂时无视深渊银汞护盾造成真实穿透伤害。',
    summaryZh: '全队兵刃化真名灵装，穿透银汞护盾',
    loreQuoteZh: '“器物本无灵魂，但握剑之人记住的每一次并肩作战，终会化作斩断法则的锋芒。”',
  },
});

/* ============================================================================
 * 4. WORLD_ENCOUNTERS_CATALOG — 36 Multi-Branch Dynamic Encounters (6 x 6)
 * ========================================================================== */

const RAW_WORLD_ENCOUNTERS_LIST = [
  /* ------------------------------------------------------------------------
   * CATEGORY A — 【味觉觉醒与铁锅外交】 (6 Items — Culinary Diplomacy)
   * ---------------------------------------------------------------------- */
  {
    id: 'enc_a01_gorge_ironpot_soup',
    category: 'CULINARY_DIPLOMACY',
    titleZh: '《古道寒雨与干硬口粮：边防骑士团的铁锅觉醒》',
    subtitleZh: '用滚烫手作浓汤击碎“食物只是饲料”的隔阂',
    summaryZh: '边防巡骑困于寒雨冷粮，亟待热汤破冰',
    briefZh: '边防巡骑困于寒雨冷粮，亟待热汤破冰',
    settlementId: 'anchor_mill_gorge',
    beaconArchetype: 'ironpot_culinary_camp',
    defaultActiveOnBoot: true,
    worldPos: { x: 26.5, y: 6.2, z: 16.5 },
    recommendedLevel: 1,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['大地人边防巡骑分队长 康拉德·铁穗', '饥寒交迫的峡谷年轻枪兵们'],
    openingNarrativeZh:
      '青石古道寒雨凄迷，边防巡骑康拉德正将干硬如木屑的配给麦饼泡入冷水；一口鲜香热汤便能消融军民戒备。',
    choices: [
      {
        id: 'choice_a01_serve_handmade_soup',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【铁锅热汤】架锅现烹星级鲜鱼浓汤犒军',
        shortLabelZh: '架锅现烹鲜鱼浓汤犒军',
        summaryZh: '架锅现烹鲜鱼浓汤犒军',
        requirements: {
          minCookingLevel: 1,
          acceptedDishTags: ['trout', 'soup', 'stew', 'fish', 'rib', 'steak', 'parfait', 'handmade_meal'],
          minDishStars: 1,
          fallbackAllowRawIngredients: ['emerald_gorge_trout', 'moonpetal_herb'],
        },
        resolutionNarrativeZh:
          '黄油与鲜美鱼骨浓汤在铸铁锅中咕嘟翻滚的瞬间，金黄焦香顺着峡谷夜风席卷整座营地！康拉德队长颤抖着舀起一勺送入口中，瞳孔猛然放大——那绝非嚼食军需硬饼时的干瘪木屑味，而是鱼肉鲜甜与香草辛香在舌尖炸开的真实感动！整队大地人骑士热泪盈眶地将汤碗一饮而尽，当场代表军需处与你签署《碎石驿鲜食与农产免税直供契约》！',
        effects: {
          prosperityDelta: 18,
          taxFreeContract: {
            contractId: 'contract_gorge_taxfree_produce',
            titleZh: '《碎石水车峡谷驿鲜食农产免税专供契》',
            settlementId: 'anchor_mill_gorge',
            dailyDividendGold: 35,
            perkZh: '碎石峡谷农庄食材与种子采购永久免税，每日获得边防军伙食专供分红 35 金镑',
          },
          factionDeltas: { border_wardens: 16, wayfarer_guild: 12 },
          guildGp: 45,
          goldDelta: 90,
          xpDelta: 180,
          unlockedRecipes: ['recipe_nyanta_golden_consomme_trout'],
          unlockedSeeds: [{ id: 'seed_gorge_sweet_leek', nameZh: '峡谷霜甜葱良种', count: 4 }],
        },
      },
      {
        id: 'choice_a01_culinary_lecture_cha',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '游说',
        ability: 'CHA',
        dc: 12,
        labelZh: '【炊技点拨】借野蒜岩盐亲授锁汁吊汤改良军粮',
        shortLabelZh: '借野蒜岩盐亲授吊汤技法',
        summaryZh: '借野蒜岩盐亲授吊汤技法',
        resolutionNarrativeZh:
          '你没有保留半点秘诀，亲自握着铁铲示范如何用岩盐逼出肉脂焦香、再以溪水冲出奶白浓汤。炊事兵恍然大悟，原本形同嚼蜡的配给肉干竟化作了香气扑鼻的蒜香肉汤！康拉德敬佩地向你行骑士抚胸礼，承诺在古道哨卡为你的小队敞开补给绿灯。',
        failNarrativeZh:
          '营地柴火太过潮湿导致火候稍欠，汤汁略显烟熏味，但你坦诚分享异界厨艺的善意依然打动了巡骑们，双方结下了初步互信。',
        effects: {
          prosperityDelta: 11,
          factionDeltas: { border_wardens: 12, wayfarer_guild: 6 },
          guildGp: 30,
          goldDelta: 55,
          xpDelta: 140,
        },
        failEffects: {
          prosperityDelta: 4,
          factionDeltas: { border_wardens: 5 },
          guildGp: 15,
          goldDelta: 20,
          xpDelta: 80,
        },
      },
      {
        id: 'choice_a01_guild_ration_relief',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'E',
        labelZh: '【铭牌调粮】凭公会信用调拨旅店麦芽炖肉驰援',
        shortLabelZh: '凭公会信用调拨旅店热食',
        summaryZh: '凭公会信用调拨旅店热食',
        resolutionNarrativeZh:
          '你亮出刻纹铭牌，以灰星公会信用担保直接从橡木桶旅店调来两大桶热腾腾的麦芽炖肉。康拉德郑重在联防回执上签字，灰星冒险者在当地军民心中的声望大幅攀升。',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { border_wardens: 10, wayfarer_guild: 10 },
          guildGp: 40,
          goldDelta: 40,
          xpDelta: 150,
        },
      },
      {
        id: 'choice_a01_hunt_boar_for_pot',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【猎猪犒军】入林猎回肥硕剑齿野猪并肩炙烤',
        shortLabelZh: '猎回剑齿野猪篝火同烤',
        summaryZh: '猎回剑齿野猪篝火同烤',
        resolutionNarrativeZh:
          '不过半刻钟，你便提着刚猎获的高地野猪排凯旋而归！油脂滴落篝火噼啪作响，豪迈的实力与慷慨让整支边防分队彻底折服，士气高涨的巡骑当即重新肃清了古道外围。',
        effects: {
          prosperityDelta: 9,
          factionDeltas: { border_wardens: 14 },
          guildGp: 35,
          goldDelta: 65,
          xpDelta: 165,
          items: [{ id: 'itm_frostpine_patrol_whistle', nameZh: '边防巡骑协防铜哨', count: 1 }],
        },
      },
    ],
  },

  {
    id: 'enc_a02_ravencrown_envoy_pancake',
    category: 'CULINARY_DIPLOMACY',
    titleZh: '《傲慢王都特使的银盘：新月枫糖松饼破冰宴》',
    subtitleZh: '以松软枫糖茶席消融王都特使的傲慢偏见',
    summaryZh: '王都特使饥乏拒签减税令，宜以甜点茶席破局',
    briefZh: '王都特使饥乏拒签减税令，宜以甜点茶席破局',
    settlementId: 'anchor_high_town',
    beaconArchetype: 'ironpot_culinary_camp',
    defaultActiveOnBoot: false,
    worldPos: { x: 138.0, y: 7.2, z: -72.0 },
    recommendedLevel: 3,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['王都内务府特使 科尔温子爵', '鸦冠市政书记官 艾琳娜'],
    openingNarrativeZh:
      '鸦冠外驿凉亭内，王都特使科尔温子爵冷眼推开减税请愿书，却对面前干瘪冷肉派一口未动，难掩旅途饥乏。',
    choices: [
      {
        id: 'choice_a02_crescent_pancakes',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【新月茶席】呈上晨露蜂蜜松饼与红茶破冰',
        shortLabelZh: '呈晨露蜂蜜松饼配红茶破冰',
        summaryZh: '呈晨露蜂蜜松饼配红茶破冰',
        requirements: {
          minCookingLevel: 2,
          acceptedDishTags: ['pancake', 'parfait', 'honey', 'tart', 'sweet', 'dessert', 'handmade_meal'],
          minDishStars: 2,
          fallbackAllowRawIngredients: ['highland_honey', 'emerald_slime_gel'],
        },
        resolutionNarrativeZh:
          '蓬松如云朵的金黄松饼叠在洁白瓷盘上，融化的黄油与温热高地蜂蜜顺着边缘缓缓流淌。科尔温子爵起初矜持地切下一小角，入口的刹那却彻底僵住——绵密蛋奶香与清冽柑橘甘甜令他想起了幼年王都温室的春日午后。五分钟后银盘见底，子爵放下傲慢身段，不仅当场批准了自由市集免税令，更签发了王都贵族沙龙的长期甜点专供契约！',
        effects: {
          prosperityDelta: 20,
          taxFreeContract: {
            contractId: 'contract_ravencrown_salon_pastry',
            titleZh: '《鸦冠贵族茶席与自由市集免税特许契约》',
            settlementId: 'anchor_high_town',
            dailyDividendGold: 55,
            perkZh: '鸦冠边城全部商铺进货关税减免 15%，每日获得贵族茶点专供分红 55 金镑',
          },
          factionDeltas: { wayfarer_guild: 18, starfall_arcanists: 8, silver_dawn_inquisition: 6 },
          guildGp: 70,
          goldDelta: 180,
          xpDelta: 320,
          unlockedRecipes: ['recipe_crescent_alliance_honey_pancake'],
        },
      },
      {
        id: 'choice_a02_etiquette_persuasion',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '历史',
        ability: 'INT',
        dc: 14,
        labelZh: '【税表论政】剖析边疆互市税基盈余说服特使',
        shortLabelZh: '以互市税基盈余数据说服特使',
        summaryZh: '以互市税基盈余数据说服特使',
        resolutionNarrativeZh:
          '你条理分明地列出冒险者带回的魔物素材如何使鸦冠皮革与炼金税基翻了三倍。科尔温子爵审视账目良久，终于不得不承认自由市集对王室国库利大于弊，提笔用火漆盖下了核准印。',
        failNarrativeZh:
          '子爵对枯燥的数字并不感冒，但在市政书记官圆场下同意暂缓加征新税。',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { wayfarer_guild: 14 },
          guildGp: 50,
          goldDelta: 110,
          xpDelta: 250,
        },
        failEffects: {
          prosperityDelta: 4,
          factionDeltas: { wayfarer_guild: 5 },
          guildGp: 20,
          goldDelta: 35,
          xpDelta: 110,
        },
      },
      {
        id: 'choice_a02_guild_rank_diplomacy',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'C',
        labelZh: '【使节礼遇】呈总会长联署公函按对等规格交涉',
        shortLabelZh: '呈总会长联署公函对等交涉',
        summaryZh: '呈总会长联署公函对等交涉',
        resolutionNarrativeZh:
          '狮鹫鎏金铭牌在阳光下熠熠生辉，代表的是曾数次拯救边城于魔兽狂潮之下的精锐武力。科尔温子爵收敛了轻视之色，以正式外交礼仪签署了双边商贸备忘录。',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { wayfarer_guild: 15, border_wardens: 8 },
          guildGp: 60,
          goldDelta: 140,
          xpDelta: 280,
        },
      },
    ],
  },

  {
    id: 'enc_a03_copperanvil_malt_stew',
    category: 'CULINARY_DIPLOMACY',
    titleZh: '《熄火的矮人深井食堂：烈麦炖枭熊肋排协定》',
    subtitleZh: '以烈麦炖肉浓香唤醒铜砧矿工的铁锤斗志',
    summaryZh: '铜砧矿工苦于冷硬伙食罢工，冷铁面临断供',
    briefZh: '铜砧矿工苦于冷硬伙食罢工，冷铁面临断供',
    settlementId: 'settlement_copperanvil_hold',
    beaconArchetype: 'ironpot_culinary_camp',
    defaultActiveOnBoot: false,
    worldPos: { x: -272.0, y: 9.5, z: -176.0 },
    recommendedLevel: 4,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['铜砧伙食总管 巴林·焦胡', '三十名拒绝下井的盾矮人老矿工'],
    openingNarrativeZh:
      '铜砧三号矿井前，盾矮人矿工因连啃四十天盐渍硬肉干横锄罢工，前线急需的冷铁兵甲眼看即将断供。',
    choices: [
      {
        id: 'choice_a03_cook_owlbear_malt_stew',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【烈麦炖肉】借锻炉余温猛火慢炖枭熊厚肋排',
        shortLabelZh: '借锻炉余温慢炖黑啤枭熊肋排',
        summaryZh: '借锻炉余温慢炖黑啤枭熊肋排',
        requirements: {
          minCookingLevel: 2,
          acceptedDishTags: ['owlbear', 'boar', 'rib', 'steak', 'stew', 'roast', 'handmade_meal'],
          minDishStars: 2,
          fallbackAllowRawIngredients: ['wild_boar_rib', 'owlbear_prime_tenderloin'],
        },
        resolutionNarrativeZh:
          '矮人黑麦酒浇入滚烫铁釜的瞬间，琥珀色肉汁包裹着酥烂脱骨的厚切肋排翻涌出霸道浓香！老矿工们端起海碗大口吃肉大口喝汤，豪迈笑声震得山堡穹顶嗡嗡作响：“这才是配得上铜砧铁锤的真家伙！”矿工全员满状态复工，索尔加领主拍着你的肩膀签下《铜砧精煤与冷铁边角料免税直供契约》！',
        effects: {
          prosperityDelta: 19,
          taxFreeContract: {
            contractId: 'contract_copperanvil_forge_ration',
            titleZh: '《铜砧山堡深井食堂专供与冷铁免税契约》',
            settlementId: 'settlement_copperanvil_hold',
            dailyDividendGold: 60,
            perkZh: '铜砧锻造与冷铁矿石采购享额外免税配额，每日获矿业伙食分红 60 金镑',
          },
          factionDeltas: { copperanvil_dwarves: 20, wayfarer_guild: 10 },
          guildGp: 75,
          goldDelta: 210,
          xpDelta: 360,
          unlockedRecipes: ['recipe_copperanvil_stout_braised_ribs'],
          items: [{ id: 'itm_refined_coldiron_ingots', nameZh: '高纯度铜砧冷铁锭', count: 3 }],
        },
      },
      {
        id: 'choice_a03_drinking_contest_con',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '运动',
        ability: 'CON',
        dc: 14,
        labelZh: '【烈酒论交】豪饮岩浆烈麦酒与工头定下庆功宴',
        shortLabelZh: '与罢工工头豪饮烈麦酒定约',
        summaryZh: '与罢工工头豪饮烈麦酒定约',
        resolutionNarrativeZh:
          '你连干三大木杯烈麦酒面不改色，矮人们轰然叫好，爽快答应先行下井采足今日份额，晚间再回酒馆痛饮！',
        failNarrativeZh:
          '矮人烈酒后劲惊人呛得你眼眶发红，但你的豪爽赢得了工头好感，矿工们同意恢复半数班次。',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { copperanvil_dwarves: 14 },
          guildGp: 50,
          goldDelta: 100,
          xpDelta: 260,
        },
        failEffects: {
          prosperityDelta: 5,
          factionDeltas: { copperanvil_dwarves: 6 },
          guildGp: 20,
          goldDelta: 30,
          xpDelta: 120,
        },
      },
      {
        id: 'choice_a03_clear_shaft_spiders',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【清道夺粮】肃清通风井相位巨蛛夺回被劫粮车',
        shortLabelZh: '肃清矿道相位巨蛛夺回粮车',
        summaryZh: '肃清矿道相位巨蛛夺回粮车',
        resolutionNarrativeZh:
          '你深入侧翼矿道斩杀三头巨型相位蛛，将被蛛丝封存的熏肉与麦酒桶完好无损地推回升降梯，矿工们欢呼着扛锄下井！',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { copperanvil_dwarves: 16, border_wardens: 6 },
          guildGp: 65,
          goldDelta: 165,
          xpDelta: 330,
        },
      },
    ],
  },

  {
    id: 'enc_a04_greyhaven_steamed_eel_bun',
    category: 'CULINARY_DIPLOMACY',
    titleZh: '《暗河雾夜的蒸汽笼屉：灰港船工热食摊》',
    subtitleZh: '用热腾腾的鲜鳗脆皮包平息两派船工火并',
    summaryZh: '灰港两派船工饥寒争泊，随时爆发栈桥械斗',
    briefZh: '灰港两派船工饥寒争泊，随时爆发栈桥械斗',
    settlementId: 'settlement_greyhaven_port',
    beaconArchetype: 'ironpot_culinary_camp',
    defaultActiveOnBoot: false,
    worldPos: { x: -42.0, y: 3.6, z: 248.0 },
    recommendedLevel: 3,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['灰港老舵工 托马斯', '黑帆走私纤夫与行商装卸工'],
    openingNarrativeZh:
      '灰港夜雾湿冷，黑帆纤夫与灰铁装卸工饿着肚子争抢栈桥泊位，一言不合便要挥桨械斗砸毁船坞。',
    choices: [
      {
        id: 'choice_a04_open_crescent_street_stall',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【笼屉快餐】现做炭烤脆皮河鳗夹饼免费试吃',
        shortLabelZh: '现做炭烤脆皮河鳗夹饼收服船工',
        summaryZh: '现做炭烤脆皮河鳗夹饼收服船工',
        requirements: {
          minCookingLevel: 2,
          acceptedDishTags: ['eel', 'fish', 'burger', 'bun', 'skewer', 'trout', 'handmade_meal'],
          minDishStars: 1,
          fallbackAllowRawIngredients: ['sunken_shadow_eel', 'emerald_gorge_trout'],
        },
        resolutionNarrativeZh:
          '掀开木笼屉的刹那，滚烫白雾裹挟着秘制酱汁炙烤河鳗与麦香面饼的诱人气息笼罩整座栈桥！原本握着船桨准备火并的两派船工不由自主排起了长队，咬下外酥里嫩的第一口便彻底没了脾气。盲眼船长科尔闻香而来，拍板将三号栈桥设为“新月自由食街”，两派达成停火轮泊契约并每日向你缴纳摊位分红！',
        effects: {
          prosperityDelta: 21,
          taxFreeContract: {
            contractId: 'contract_greyhaven_crescent_dock_food',
            titleZh: '《灰港三号栈桥新月食肆免税停火公约》',
            settlementId: 'settlement_greyhaven_port',
            dailyDividendGold: 50,
            perkZh: '灰港水路货运与鱼市交易免征码头保护费，每日获美食街流水抽成 50 金镑',
          },
          factionDeltas: { blackwake_syndicate: 16, wayfarer_guild: 16 },
          guildGp: 68,
          goldDelta: 175,
          xpDelta: 310,
          unlockedRecipes: ['recipe_greyhaven_crispy_eel_burger'],
        },
      },
      {
        id: 'choice_a04_mediate_berth_schedule',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '洞悉',
        ability: 'WIS',
        dc: 13,
        labelZh: '【错峰轮泊】测算早晚潮汐排定共用滑轮时刻表',
        shortLabelZh: '排定早晚潮错峰装卸时刻表',
        summaryZh: '排定早晚潮错峰装卸时刻表',
        resolutionNarrativeZh:
          '你用粉笔在货箱上画出清晰的潮汐轮泊表，证明错峰共用滑轮反而能省下一半工时。两边工头心服口服地收起棍棒握手言和。',
        failNarrativeZh:
          '船工们吵得不可开交没听清细则，但总算被你劝开未酿成流血冲突。',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { blackwake_syndicate: 10, wayfarer_guild: 12 },
          guildGp: 45,
          goldDelta: 95,
          xpDelta: 220,
        },
        failEffects: {
          prosperityDelta: 4,
          factionDeltas: { wayfarer_guild: 5 },
          guildGp: 18,
          goldDelta: 30,
          xpDelta: 100,
        },
      },
      {
        id: 'choice_a04_intimidate_brawlers',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【断桩立威】一剑劈断腐木系桩勒令按序卸货',
        shortLabelZh: '劈断系船木桩震慑两派守序',
        summaryZh: '劈断系船木桩震慑两派守序',
        resolutionNarrativeZh:
          '寒光闪过木桩齐根而断，闹事头目顿时冷汗直流，乖乖退回各自泊位有序卸货，码头恢复了高效运转。',
        effects: {
          prosperityDelta: 9,
          factionDeltas: { blackwake_syndicate: 12, border_wardens: 5 },
          guildGp: 40,
          goldDelta: 85,
          xpDelta: 210,
        },
      },
    ],
  },

  {
    id: 'enc_a05_sunken_abbey_herbal_broth',
    category: 'CULINARY_DIPLOMACY',
    titleZh: '《苦艾修道院的暖胃圣餐：月瓣灵草煨鲜汤》',
    subtitleZh: '化苦涩祛汞汤为清甜药膳，开启百年药圃',
    summaryZh: '修道院祛汞药汤苦涩难咽，孩童拒服寒毒侵体',
    briefZh: '修道院祛汞药汤苦涩难咽，孩童拒服寒毒侵体',
    settlementId: 'anchor_sunken_abbey',
    beaconArchetype: 'ironpot_culinary_camp',
    defaultActiveOnBoot: false,
    worldPos: { x: -140.0, y: 5.6, z: 118.0 },
    recommendedLevel: 3,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['执事修女 玛格达', '受银汞寒气侵蚀的流民孩童'],
    openingNarrativeZh:
      '沉钟回廊下，流民孩童被刺鼻苦涩的祛汞黑药汤呛得直掉眼泪，玛格达修女正为无力熬出甘甜救命汤而叹息。',
    choices: [
      {
        id: 'choice_a05_herbal_medicated_consomme',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【温润药膳】以菌菇高汤萃月瓣灵草熬成清甜煨汤',
        shortLabelZh: '以菌菇高汤熬制清甜月瓣药膳',
        summaryZh: '以菌菇高汤熬制清甜月瓣药膳',
        requirements: {
          minCookingLevel: 2,
          acceptedDishTags: ['herb', 'soup', 'broth', 'mushroom', 'tea', 'handmade_meal'],
          minDishStars: 1,
          fallbackAllowRawIngredients: ['moonpetal_herb', 'glowcap_mushroom'],
        },
        resolutionNarrativeZh:
          '你以蜂蜜与菌菇高汤中和苦艾碱涩，只留月瓣灵草的清幽花香与暖胃药力。孩子们争相把药膳汤喝得一滴不剩，原本苍白的脸颊迅速泛起健康红润！玛格达修女震惊地品尝了一小口，虔诚划下圣印：“原来治愈不必伴随苦痛……修道院内院百年药圃从此向你们敞开！”',
        effects: {
          prosperityDelta: 18,
          taxFreeContract: {
            contractId: 'contract_abbey_monastic_herb_garden',
            titleZh: '《沉钟修道院百年药圃共管免税契》',
            settlementId: 'anchor_sunken_abbey',
            dailyDividendGold: 40,
            perkZh: '修道院圣水与灵草药材免税直供，每日获药膳工坊奉纳结余 40 金镑',
          },
          factionDeltas: { sunken_bell_abbey: 20, emerald_circle_druids: 10 },
          guildGp: 65,
          goldDelta: 130,
          xpDelta: 290,
          unlockedSeeds: [{ id: 'seed_sunken_moonpetal_prime', nameZh: '沉钟月瓣灵草母株种子', count: 5 }],
          unlockedRecipes: ['recipe_abbey_moonpetal_healing_potage'],
        },
      },
      {
        id: 'choice_a05_medicine_check_wis',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '医药',
        ability: 'WIS',
        dc: 13,
        labelZh: '【糖衣丸剂】调配薄荷甘草裹野果糖霜助孩童服药',
        shortLabelZh: '研制野果糖霜祛汞药丸',
        summaryZh: '研制野果糖霜祛汞药丸',
        resolutionNarrativeZh:
          '你精准剔除了苦艾茎部的杂毒并裹上野果糖霜，病患顺利服药入睡，玛格达修女对你的医理造诣赞不绝口。',
        failNarrativeZh:
          '糖霜略薄仍留少许苦味，但在你的耐心哄劝下孩子们还是喝完了药汤。',
        effects: {
          prosperityDelta: 11,
          factionDeltas: { sunken_bell_abbey: 14 },
          guildGp: 45,
          goldDelta: 80,
          xpDelta: 220,
        },
        failEffects: {
          prosperityDelta: 5,
          factionDeltas: { sunken_bell_abbey: 6 },
          guildGp: 20,
          goldDelta: 30,
          xpDelta: 110,
        },
      },
      {
        id: 'choice_a05_guild_healer_endorsement',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'D',
        labelZh: '【医药调拨】调用公会医疗配额无偿拨付疗伤药箱',
        shortLabelZh: '无偿拨付公会特制疗伤药剂箱',
        summaryZh: '无偿拨付公会特制疗伤药剂箱',
        resolutionNarrativeZh:
          '刻有双剑星辰纹章的药箱解了修道院燃眉之急，守夜僧侣们将灰星公会列为修道院坚实的守望盟友。',
        effects: {
          prosperityDelta: 13,
          factionDeltas: { sunken_bell_abbey: 16, wayfarer_guild: 6 },
          guildGp: 55,
          goldDelta: 70,
          xpDelta: 240,
        },
      },
    ],
  },

  {
    id: 'enc_a06_emerald_grove_berry_tart',
    category: 'CULINARY_DIPLOMACY',
    titleZh: '《古橡林境的野果蜜塔：德鲁伊与农夫的边界茶会》',
    subtitleZh: '一席酥香野果蜜塔化解铁犁与古橡的芥蒂',
    summaryZh: '铁犁误伤古树致水渠被封，农夫与德鲁伊僵持',
    briefZh: '铁犁误伤古树致水渠被封，农夫与德鲁伊僵持',
    settlementId: 'settlement_emerald_grove',
    beaconArchetype: 'ironpot_culinary_camp',
    defaultActiveOnBoot: false,
    worldPos: { x: -252.0, y: 6.5, z: 44.0 },
    recommendedLevel: 3,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['翠环护林德鲁伊 洛兰', '西境大地人垦荒村长 汉斯'],
    openingNarrativeZh:
      '农夫铁犁误伤古橡表根，护林德鲁伊当即召荆棘封死麦田水渠，村长汉斯捧着干麦饼在林界急得团团转。',
    choices: [
      {
        id: 'choice_a06_bake_forest_berry_tart',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【林境茶会】合新麦与圣林落果烘焙金黄蜜塔共品',
        shortLabelZh: '烘焙新麦野果蜜塔邀双方共品',
        summaryZh: '烘焙新麦野果蜜塔邀双方共品',
        requirements: {
          minCookingLevel: 2,
          acceptedDishTags: ['tart', 'berry', 'honey', 'pie', 'parfait', 'bread', 'handmade_meal'],
          minDishStars: 1,
          fallbackAllowRawIngredients: ['highland_honey', 'moonpetal_herb'],
        },
        resolutionNarrativeZh:
          '当麦粉的醇厚奶香与圣林野莓的酸甜果香在齿间交融，德鲁伊洛兰惊讶地发现：农夫种出的麦子与森林馈赠竟能相辅相成化作如此绝味！双方在茶桌前冰释前嫌，当场缔结《林粮共生轮耕盟约》——德鲁伊以自然祝圣催熟麦田，农夫则守护古树边界，并向你献上珍稀灵植良种与长期农产红利！',
        effects: {
          prosperityDelta: 19,
          taxFreeContract: {
            contractId: 'contract_emerald_agroforestry_pact',
            titleZh: '《翠环林境林粮共生免税轮耕契》',
            settlementId: 'settlement_emerald_grove',
            dailyDividendGold: 45,
            perkZh: '圣林草药与西境农庄谷物永久免税互市，每日获生态农庄丰产分红 45 金镑',
          },
          factionDeltas: { emerald_circle_druids: 18, wayfarer_guild: 10, sunken_bell_abbey: 6 },
          guildGp: 65,
          goldDelta: 145,
          xpDelta: 300,
          unlockedSeeds: [{ id: 'seed_emerald_starberry', nameZh: '翠环星露莓果良种', count: 6 }],
          unlockedRecipes: ['recipe_emerald_grove_starberry_tart'],
        },
      },
      {
        id: 'choice_a06_nature_rotation_plan',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '自然',
        ability: 'INT',
        dc: 13,
        labelZh: '【测根划渠】勘明古树主根走向划出护脉弧形梯田',
        shortLabelZh: '测绘古树主根划出护脉梯田线',
        summaryZh: '测绘古树主根划出护脉梯田线',
        resolutionNarrativeZh:
          '你精准标出避开灵脉根须的浅耕带并引入苜蓿固氮轮作法，洛兰欣然撤去荆棘，水渠重归畅通。',
        failNarrativeZh:
          '部分边界仍需二次勘定，但双方同意停手协商，水渠先行恢复半数供水。',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { emerald_circle_druids: 14 },
          guildGp: 48,
          goldDelta: 90,
          xpDelta: 230,
        },
        failEffects: {
          prosperityDelta: 5,
          factionDeltas: { emerald_circle_druids: 6 },
          guildGp: 20,
          goldDelta: 30,
          xpDelta: 110,
        },
      },
      {
        id: 'choice_a06_purge_blighted_boars',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【追凶除猪】循蹄印歼灭啃伤树根的银汞狂化野猪',
        shortLabelZh: '歼灭啃断古树根的狂化野猪群',
        summaryZh: '歼灭啃断古树根的狂化野猪群',
        resolutionNarrativeZh:
          '你提着沾满银汞毒涎的狂化野猪獠牙返回林边，误会瞬间澄清！德鲁伊惭愧致歉并主动降下春雨祝福农庄麦田。',
        effects: {
          prosperityDelta: 15,
          factionDeltas: { emerald_circle_druids: 16, border_wardens: 8 },
          guildGp: 58,
          goldDelta: 125,
          xpDelta: 275,
        },
      },
    ],
  },

  /* ------------------------------------------------------------------------
   * CATEGORY B — 【圆桌律法、商会买断与契约智谋】 (6 Items — Glasses-Push Wit)
   * ---------------------------------------------------------------------- */
  {
    id: 'enc_b01_gorge_mill_deed_gambit',
    category: 'ROUND_TABLE_CONTRACT',
    titleZh: '《碎石古道地契迷局：水车使用权反向收购案》',
    subtitleZh: '与其拔剑砍翻打手，不如直接买断他东家的母契',
    summaryZh: '钱庄借霸王断赎契强封水车，企图垄断峡谷粮铁',
    briefZh: '钱庄借霸王断赎契强封水车，企图垄断峡谷粮铁',
    settlementId: 'anchor_mill_gorge',
    beaconArchetype: 'amber_round_table_scales',
    defaultActiveOnBoot: true,
    worldPos: { x: -31.5, y: 6.2, z: -5.5 },
    recommendedLevel: 1,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['金秤钱庄执达吏 格里高利', '碎石水车老磨坊主 欧文', '围观的大地人佃农们'],
    openingNarrativeZh:
      '金秤钱庄执达吏率私兵高举《水车断赎契》欲锁死磨坊大门，索要三百金镑罚息并妄图垄断整条峡谷水权。',
    choices: [
      {
        id: 'choice_b01_arcane_clause_deduction',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '调查',
        ability: 'INT',
        dc: 12,
        labelZh: '【条文推演】揪出官闸停水免责条款与伪造复利印',
        shortLabelZh: '勘破不可抗力免责与伪造复利漏洞',
        summaryZh: '勘破不可抗力免责与伪造复利漏洞',
        resolutionNarrativeZh:
          '你指尖轻叩羊皮卷第三款附注，不紧不慢地指出：“依据剑湾河道公有律，上游铁闸非磨坊主可控之停水概不计入违约期；更妙的是，这枚奥术防伪火漆的魔力波长只有三天，而你声称附款签于半年前。”奥术契约天平瞬间亮起刺目金光判定罚息条款自始无效！格里高利面如土色仓皇逃窜，老欧文感激涕零地将磨坊二成水力干股永久赠予你的小队！',
        failNarrativeZh:
          '格里高利死咬字眼狡辩拖延，但你当众揭露其利滚利黑幕令围观商贾哗然，钱庄被迫免除罚息并展期三个月。',
        effects: {
          prosperityDelta: 17,
          taxFreeContract: {
            contractId: 'contract_mill_gorge_waterwheel_equity',
            titleZh: '《碎石水车磨坊水力干股与免磨税契》',
            settlementId: 'anchor_mill_gorge',
            dailyDividendGold: 40,
            perkZh: '持有碎石水车磨坊二成永久保护干股，每日自动结算水力加工分红 40 金镑',
          },
          factionDeltas: { wayfarer_guild: 18, border_wardens: 8, blackwake_syndicate: -6 },
          guildGp: 50,
          goldDelta: 105,
          xpDelta: 200,
        },
        failEffects: {
          prosperityDelta: 6,
          factionDeltas: { wayfarer_guild: 8 },
          guildGp: 20,
          goldDelta: 30,
          xpDelta: 95,
        },
      },
      {
        id: 'choice_b01_hostile_parent_buyout',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【反向收购】斥资买断钱庄底层母票反成新债主',
        shortLabelZh: '买断金秤钱庄底层贴现母票',
        summaryZh: '买断金秤钱庄底层贴现母票',
        requirements: {
          goldCost: 160,
          acceptedItemsOrTradeNotes: ['itm_coldiron_freight_crate', 'itm_refined_coldiron_ingots'],
        },
        resolutionNarrativeZh:
          '当格里高利还在嚣张叫嚣时，灰铁同盟信使快步赶到，将盖有总账房铁秤金印的《债权母票全额买断书》拍在他脸上——就在刚才，你已折价买下了金秤钱庄在灰铁货栈质押的全部债权！“从现在起，整间钱庄在峡谷的账本归我管。第一道命令：销毁违规罚息单，磨坊收益与农庄按圆桌公平章程分成。”全场大地人爆发出震天欢呼，你一举成为碎石水车与河道水权的控股合伙人！',
        effects: {
          prosperityDelta: 22,
          taxFreeContract: {
            contractId: 'contract_mill_gorge_controlling_charter',
            titleZh: '《碎石水车总控股母契暨圆桌公平水权章程》',
            settlementId: 'anchor_mill_gorge',
            dailyDividendGold: 65,
            perkZh: '全面掌控碎石峡谷水车磨坊与水力锻锤优先权，每日获商业控股分红 65 金镑',
          },
          factionDeltas: { wayfarer_guild: 22, copperanvil_dwarves: 10 },
          guildGp: 65,
          goldDelta: 40,
          xpDelta: 240,
          items: [{ id: 'itm_gorge_waterwheel_master_deed', nameZh: '碎石水车控股金漆母契', count: 1 }],
        },
      },
      {
        id: 'choice_b01_guild_charter_injunction',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'E',
        labelZh: '【战备征用】援引防卫法将水车列为军粮点禁封',
        shortLabelZh: '宣布水车磨坊为公会军粮点禁封',
        summaryZh: '宣布水车磨坊为公会军粮点禁封',
        resolutionNarrativeZh:
          '灰星铭牌与边防联防条款具备高于民间钱庄的优先效力，格里高利不敢触犯冒险者公会众怒，只得灰溜溜收起铁链退走。',
        effects: {
          prosperityDelta: 13,
          factionDeltas: { wayfarer_guild: 12, border_wardens: 12 },
          guildGp: 42,
          goldDelta: 75,
          xpDelta: 170,
        },
      },
      {
        id: 'choice_b01_disarm_mercenaries',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【缴械碎链】三招震飞私兵铁戟当众劈碎查封锁链',
        shortLabelZh: '击飞私兵铁戟震碎违规封锁链',
        summaryZh: '击飞私兵铁戟震碎违规封锁链',
        resolutionNarrativeZh:
          '清脆的金铁交鸣声中，私兵们的长戟尽数插进路旁泥地。执达吏见势不妙抱头鼠窜，佃农们欢呼着重新推转水车，但也需提防奸商日后在城里兴讼。',
        effects: {
          prosperityDelta: 10,
          factionDeltas: { border_wardens: 12, wayfarer_guild: 6, silver_dawn_inquisition: -4 },
          guildGp: 35,
          goldDelta: 60,
          xpDelta: 160,
        },
      },
    ],
  },

  {
    id: 'enc_b02_coldiron_vein_buyout',
    category: 'ROUND_TABLE_CONTRACT',
    titleZh: '《寒铁矿脉垄断破局：公会大楼式控股奇袭》',
    subtitleZh: '买下矿脉唯一通风井地皮，反制垄断投机商团',
    summaryZh: '投机商团买断主矿道哄抬冷铁三倍，亟待反制',
    briefZh: '投机商团买断主矿道哄抬冷铁三倍，亟待反制',
    settlementId: 'dungeon_coldiron_delve',
    beaconArchetype: 'amber_round_table_scales',
    defaultActiveOnBoot: false,
    worldPos: { x: -214.0, y: 8.2, z: -104.0 },
    recommendedLevel: 5,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['赤铜投机商团理事 巴尔德', '铜砧矿脉监工 杜尔金'],
    openingNarrativeZh:
      '赤铜商团趁乱买断三号主矿道采掘证，将冷铁牌价哄抬三倍卡住重锻咽喉，理事巴尔德正恃契得意叫嚣。',
    choices: [
      {
        id: 'choice_b02_buy_ventilation_easement',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【买断风井】斥资购下三号矿道唯一排烟竖井地皮',
        shortLabelZh: '买下矿道唯一通风竖井地表产权',
        summaryZh: '买下矿道唯一通风竖井地表产权',
        requirements: {
          goldCost: 280,
          acceptedItemsOrTradeNotes: ['mithril_ore_sand', 'itm_refined_coldiron_ingots'],
        },
        resolutionNarrativeZh:
          '你微笑着展开刚在鸦冠地政厅办妥的《北坡地表永久产权证》：“三号矿道确实归贵商团所有；不过五分钟后，我准备在自家牧羊坡上砌墙封死那口通风竖井。”没有通风井，整条深井一天都无法点火开锤！巴尔德额头冷汗涔涔，不到一刻钟便彻底认输，乖乖签下《圆桌冷铁平价供应与五成干股转让总契》！',
        effects: {
          prosperityDelta: 24,
          taxFreeContract: {
            contractId: 'contract_coldiron_ventilation_holding',
            titleZh: '《寒铁三号矿脉平价控股与五成干股契》',
            settlementId: 'dungeon_coldiron_delve',
            dailyDividendGold: 85,
            perkZh: '全境冷铁装备锻造材料费永久降低 20%，每日获寒铁矿脉干股分红 85 金镑',
          },
          factionDeltas: { copperanvil_dwarves: 24, wayfarer_guild: 16 },
          guildGp: 95,
          goldDelta: 60,
          xpDelta: 450,
          items: [{ id: 'itm_coldiron_mine_share_certificate', nameZh: '寒铁矿脉五成优先股金券', count: 1 }],
        },
      },
      {
        id: 'choice_b02_arcana_royal_mining_law',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '奥秘',
        ability: 'INT',
        dc: 15,
        labelZh: '【矿律反制】指出退魔矿哄抬逾三成触发王室强赎',
        shortLabelZh: '援引战略退魔矿产强赎律条反制',
        summaryZh: '援引战略退魔矿产强赎律条反制',
        resolutionNarrativeZh:
          '你准确背出旧王朝《退魔矿脉特许令》第七条并激活卷轴隐形水印，巴尔德害怕契约被作废充公，当即恢复原价并向矮人公会让出三成分润！',
        failNarrativeZh:
          '水印年代久远字迹模糊，但你的律法威慑迫使商团将涨幅压回合理区间。',
        effects: {
          prosperityDelta: 16,
          taxFreeContract: {
            contractId: 'contract_coldiron_royalty_arbitration',
            titleZh: '《寒铁矿脉平价监管顾问契约》',
            settlementId: 'dungeon_coldiron_delve',
            dailyDividendGold: 45,
            perkZh: '每日获得矿业公会监管顾问津贴 45 金镑',
          },
          factionDeltas: { copperanvil_dwarves: 18, starfall_arcanists: 8 },
          guildGp: 75,
          goldDelta: 160,
          xpDelta: 380,
        },
        failEffects: {
          prosperityDelta: 6,
          factionDeltas: { copperanvil_dwarves: 8 },
          guildGp: 30,
          goldDelta: 50,
          xpDelta: 160,
        },
      },
      {
        id: 'choice_b02_guild_boycott_decree',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'B',
        labelZh: '【撤卫封锁】撤回矿区全部护卫令商团独对灰矮人',
        shortLabelZh: '撤回公会护卫迫使垄断商团让步',
        summaryZh: '撤回公会护卫迫使垄断商团让步',
        resolutionNarrativeZh:
          '听说灰星精锐护卫即将全员撤离，手无缚鸡之力的巴尔德吓得魂飞魄散，当场撕毁涨价告示求你留驻！',
        effects: {
          prosperityDelta: 15,
          factionDeltas: { copperanvil_dwarves: 16, wayfarer_guild: 12 },
          guildGp: 80,
          goldDelta: 190,
          xpDelta: 390,
        },
      },
    ],
  },

  {
    id: 'enc_b03_ironthorn_toll_arbitration',
    category: 'ROUND_TABLE_CONTRACT',
    titleZh: '《铁棘税卡的双重账册：圆桌自由通商裁决》',
    subtitleZh: '以复式账法戳穿阴阳税册，贯通峡道商脉',
    summaryZh: '铁棘税官设阴阳账强征三成苛税，商队滞留关外',
    briefZh: '铁棘税官设阴阳账强征三成苛税，商队滞留关外',
    settlementId: 'dungeon_ironthorn_tollgate',
    beaconArchetype: 'amber_round_table_scales',
    defaultActiveOnBoot: false,
    worldPos: { x: 88.0, y: 6.8, z: 20.0 },
    recommendedLevel: 4,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['铁棘税卡典狱税官 莫里斯', '被扣押货车的十余支大地人行商'],
    openingNarrativeZh:
      '铁棘税卡骡马排成长龙，税官莫里斯借筹军费之名强征三成查验金，大批鲜菜与草药眼看烂在关外。',
    choices: [
      {
        id: 'choice_b03_double_entry_audit',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '调查',
        ability: 'INT',
        dc: 14,
        labelZh: '【复式审计】当众推算通关存根揭穿税吏私吞七成',
        shortLabelZh: '以复式平衡表戳穿税官私吞亏空',
        summaryZh: '以复式平衡表戳穿税官私吞亏空',
        resolutionNarrativeZh:
          '你只凭关卡外货车吃水轮印与存根编号，十息之内便算出了莫里斯阴阳账册里整整八百金镑的对账差额！一旁巡逻的执律骑士脸色铁青地将贪官当场收押，铁棘税卡改由灰铁同盟与圆桌代表联合监理，商队畅通无阻！',
        failNarrativeZh:
          '莫里斯慌忙藏起内账，但心虚之下立刻免除了现场商队的附加税放行。',
        effects: {
          prosperityDelta: 18,
          taxFreeContract: {
            contractId: 'contract_ironthorn_joint_customs',
            titleZh: '《铁棘峡道联合监税与免检通行契》',
            settlementId: 'dungeon_ironthorn_tollgate',
            dailyDividendGold: 50,
            perkZh: '全境干道货运通行税减半，每日获联合监税公证津贴 50 金镑',
          },
          factionDeltas: { wayfarer_guild: 20, silver_dawn_inquisition: 8, border_wardens: 10 },
          guildGp: 70,
          goldDelta: 170,
          xpDelta: 340,
        },
        failEffects: {
          prosperityDelta: 7,
          factionDeltas: { wayfarer_guild: 9 },
          guildGp: 28,
          goldDelta: 45,
          xpDelta: 140,
        },
      },
      {
        id: 'choice_b03_underwrite_road_security',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【承包防务】联手灰铁买断全年护路权取代附加税',
        shortLabelZh: '注资买断峡道护路权取代苛税',
        summaryZh: '注资买断峡道护路权取代苛税',
        requirements: {
          goldCost: 200,
        },
        resolutionNarrativeZh:
          '既然附加税的名义是“道路护卫费”，你干脆买断整段峡道安保特许权并挂上灰星与灰铁双旗！莫里斯失去了征税法理依据，而过往商帮心甘情愿按极低费率向你的护路基金缴纳通行红利。',
        effects: {
          prosperityDelta: 20,
          taxFreeContract: {
            contractId: 'contract_ironthorn_turnpike_trust',
            titleZh: '《铁棘干道护路信托控股契约》',
            settlementId: 'dungeon_ironthorn_tollgate',
            dailyDividendGold: 68,
            perkZh: '掌控碎石至鸦冠主干道护路信托，每日分红 68 金镑',
          },
          factionDeltas: { wayfarer_guild: 22, border_wardens: 12 },
          guildGp: 75,
          goldDelta: 30,
          xpDelta: 360,
        },
      },
      {
        id: 'choice_b03_guild_escort_override',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'C',
        labelZh: '【铭牌护航】将滞留民商编入特级补给队免检通关',
        shortLabelZh: '将民商编入公会特级补给队通关',
        summaryZh: '将民商编入公会特级补给队通关',
        resolutionNarrativeZh:
          '十八辆满载农产的马车插上灰星委托三角旗浩浩荡荡驶过吊桥，莫里斯慑于鎏金剑卫威名不敢阻拦半分。',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { wayfarer_guild: 16, silver_dawn_inquisition: -5 },
          guildGp: 60,
          goldDelta: 130,
          xpDelta: 290,
        },
      },
    ],
  },

  {
    id: 'enc_b04_ravencrown_guildhall_lease',
    category: 'ROUND_TABLE_CONTRACT',
    titleZh: '《鸦冠钟楼空置库房：冒险者自治圆桌议事厅契约》',
    subtitleZh: '买断市政旧钟楼产权，立起冒险者圆桌议事厅',
    summaryZh: '旧地主联手暴涨五倍房租，逼迫冒险者就范',
    briefZh: '旧地主联手暴涨五倍房租，逼迫冒险者就范',
    settlementId: 'anchor_high_town',
    beaconArchetype: 'amber_round_table_scales',
    defaultActiveOnBoot: false,
    worldPos: { x: 176.0, y: 7.2, z: -102.0 },
    recommendedLevel: 6,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['鸦冠旧贵族地产联合会会长 范德尔', '灰星总堂书记官、各大小冒险团代表'],
    openingNarrativeZh:
      '鸦冠三大旧地主暗中联手将工坊与公会副楼租金暴涨五倍，企图逼自由冒险者沦为私兵或拔剑背上叛名。',
    choices: [
      {
        id: 'choice_b04_buy_municipal_clocktower',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【买断钟楼】拍下欠税旧钟楼挂牌立圆桌议事厅',
        shortLabelZh: '拍下旧钟楼创立圆桌自治议事厅',
        summaryZh: '拍下旧钟楼创立圆桌自治议事厅',
        requirements: {
          goldCost: 450,
        },
        resolutionNarrativeZh:
          '当范德尔等着冒险者们低头签卖身契时，市政拍卖槌轰然落下——你直接买断了毗邻中心广场的整座哥特旧钟楼及其附属十二间地下石库，并将产权铸入奥术契印永世封存！所有生产系与战斗系冒险团集体迁入圆桌大楼，旧贵族商铺瞬间空置断租。三天后，范德尔不得不亲自登门拜会圆桌会议，乞求签署《鸦冠自由自治与永久平价租约宪章》！',
        effects: {
          prosperityDelta: 26,
          taxFreeContract: {
            contractId: 'contract_ravencrown_round_table_hall',
            titleZh: '《鸦冠旧钟楼自治议事厅总产权宪章》',
            settlementId: 'anchor_high_town',
            dailyDividendGold: 110,
            perkZh: '拥有鸦冠圆桌议事厅创始席位，全城工坊免租特权，每日获商业联盟入驻分红 110 金镑',
          },
          factionDeltas: { wayfarer_guild: 25, starfall_arcanists: 15, copperanvil_dwarves: 12 },
          guildGp: 130,
          goldDelta: 80,
          xpDelta: 620,
          items: [{ id: 'itm_round_table_founder_signet', nameZh: '剑湾圆桌会议创始席金戒', count: 1 }],
        },
      },
      {
        id: 'choice_b04_charisma_unite_guilds',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '游说',
        ability: 'CHA',
        dc: 16,
        labelZh: '【合纵迁市】联合各大团宣告迁建新集倒逼降租',
        shortLabelZh: '结成集体谈判同盟倒逼地主妥协',
        summaryZh: '结成集体谈判同盟倒逼地主妥协',
        resolutionNarrativeZh:
          '面对全城冒险者整齐划一的撤离通牒，害怕边城税收与城防瞬间崩盘的市政议会紧急介入，强令地主联盟撤回涨租令并让出议事席位！',
        failNarrativeZh:
          '部分中小佣兵团犹豫动摇，但大公会联署施压依然迫使地主将租金涨幅削减了八成。',
        effects: {
          prosperityDelta: 18,
          taxFreeContract: {
            contractId: 'contract_ravencrown_fair_lease_accord',
            titleZh: '《鸦冠冒险者集体议价平租协定》',
            settlementId: 'anchor_high_town',
            dailyDividendGold: 55,
            perkZh: '每日获圆桌协调委员会公费回馈 55 金镑',
          },
          factionDeltas: { wayfarer_guild: 18, border_wardens: 12 },
          guildGp: 95,
          goldDelta: 200,
          xpDelta: 480,
        },
        failEffects: {
          prosperityDelta: 7,
          factionDeltas: { wayfarer_guild: 8 },
          guildGp: 35,
          goldDelta: 60,
          xpDelta: 190,
        },
      },
      {
        id: 'choice_b04_s_rank_authority',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'A',
        labelZh: '【防务听证】联同老会长以边城防务续约换自治街',
        shortLabelZh: '召开城防听证会换取自治街区',
        summaryZh: '召开城防听证会换取自治街区',
        resolutionNarrativeZh:
          '王牌铭牌分量千钧，城防司令当场拍板将东城军需旧库永久划归冒险者自治管理！',
        effects: {
          prosperityDelta: 20,
          factionDeltas: { wayfarer_guild: 20, border_wardens: 16 },
          guildGp: 110,
          goldDelta: 240,
          xpDelta: 520,
        },
      },
    ],
  },

  {
    id: 'enc_b05_starfall_patent_alchemy',
    category: 'ROUND_TABLE_CONTRACT',
    titleZh: '《魔导蒸汽水泵专利战：大地人工坊技术授权契约》',
    subtitleZh: '用分级专利授权契护住异界蒸汽水泵火种',
    summaryZh: '王都买办威逼贱卖蒸汽水泵图纸，工匠危在旦夕',
    briefZh: '王都买办威逼贱卖蒸汽水泵图纸，工匠危在旦夕',
    settlementId: 'settlement_starfall_observatory',
    beaconArchetype: 'amber_round_table_scales',
    defaultActiveOnBoot: false,
    worldPos: { x: 262.0, y: 11.8, z: -232.0 },
    recommendedLevel: 5,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['星陨青年炼金师 菲利克斯', '王都军工辛迪加买办 卢修斯'],
    openingNarrativeZh:
      '青年工匠菲利克斯造出首台火素蒸汽抽水机，王都买办正威逼其五十金贱卖图纸，否则便诬告异端构装罪。',
    choices: [
      {
        id: 'choice_b05_draft_patent_licensing_charter',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '奥秘',
        ability: 'INT',
        dc: 15,
        labelZh: '【专利分级】起草产值抽成授权契并开源民用灌溉',
        shortLabelZh: '起草奥术专利分级抽成与开源契',
        summaryZh: '起草奥术专利分级抽成与开源契',
        resolutionNarrativeZh:
          '你将图纸核心火素回路拆解为星陨奥术议会与铜砧锻炉交叉托管的双重密印契约——卢修斯若想强抢只会拿到无法运转的废纸，若签分级授权则能合法赚取王都渠道利润。买办权衡利弊只得低头签约，菲利克斯保住了毕生心血，并将你列为跨区域蒸汽工坊首席专利合伙人！',
        failNarrativeZh:
          '买办拒绝签署抽成条款愤然离去，但在星陨导师庇护下工坊图纸得以安全留存。',
        effects: {
          prosperityDelta: 21,
          taxFreeContract: {
            contractId: 'contract_starfall_steam_pump_royalty',
            titleZh: '《星陨火素蒸汽机跨城工坊专利版税契》',
            settlementId: 'settlement_starfall_observatory',
            dailyDividendGold: 75,
            perkZh: '享有火素蒸汽抽水机跨阵营授权版税，每日自动进账 75 金镑',
          },
          factionDeltas: { starfall_arcanists: 22, copperanvil_dwarves: 14, wayfarer_guild: 12 },
          guildGp: 85,
          goldDelta: 190,
          xpDelta: 420,
          items: [{ id: 'itm_thermic_steam_valve_blueprint', nameZh: '火素蒸汽核心阀体蓝图', count: 1 }],
        },
        failEffects: {
          prosperityDelta: 8,
          factionDeltas: { starfall_arcanists: 10 },
          guildGp: 32,
          goldDelta: 55,
          xpDelta: 170,
        },
      },
      {
        id: 'choice_b05_angel_investment_workshop',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【注资合股】投金与秘银机件入股量产农矿抽水机',
        shortLabelZh: '注资入股组建联合机巧工坊量产',
        summaryZh: '注资入股组建联合机巧工坊量产',
        requirements: {
          goldCost: 220,
          acceptedItemsOrTradeNotes: ['mithril_ore_sand', 'cold_iron_ore', 'quicksilver_golem_blueprint'],
        },
        resolutionNarrativeZh:
          '充沛资金与精良矿材到位，首批六台蒸汽水泵当周便在铜砧矿坑与碎石农田轰鸣运转！既成事实的产业联盟令买办再也不敢染指，你的工坊股份源源不断产出丰厚红利！',
        effects: {
          prosperityDelta: 23,
          taxFreeContract: {
            contractId: 'contract_starfall_machinery_syndicate',
            titleZh: '《星陨联合机巧工坊创始股东契约》',
            settlementId: 'settlement_starfall_observatory',
            dailyDividendGold: 82,
            perkZh: '每日获得联合机巧工坊设备租赁分红 82 金镑',
          },
          factionDeltas: { starfall_arcanists: 20, copperanvil_dwarves: 18 },
          guildGp: 90,
          goldDelta: 45,
          xpDelta: 440,
        },
      },
      {
        id: 'choice_b05_escort_inventor_away',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【拔剑护匠】击退封魔打手护送工匠与样机入高塔',
        shortLabelZh: '击退买办打手护送工匠入观星塔',
        summaryZh: '击退买办打手护送工匠入观星塔',
        resolutionNarrativeZh:
          '打手们在你的剑锋下溃不成军，占星导师艾洛温亲自开启高塔结界接纳了年轻工匠，并赠予你星界护符致谢。',
        effects: {
          prosperityDelta: 13,
          factionDeltas: { starfall_arcanists: 18, silver_dawn_inquisition: -6 },
          guildGp: 65,
          goldDelta: 140,
          xpDelta: 350,
        },
      },
    ],
  },

  {
    id: 'enc_b06_myconid_salt_futures',
    category: 'ROUND_TABLE_CONTRACT',
    titleZh: '《幽暗荧光岩盐期货战：粉碎黑市囤积居奇》',
    subtitleZh: '签下天坑岩盐远期交割契，击穿盐枭囤积黑幕',
    summaryZh: '盐枭囤盐致冬盐暴涨四倍，唯天坑岩盐可破局',
    briefZh: '盐枭囤盐致冬盐暴涨四倍，唯天坑岩盐可破局',
    settlementId: 'settlement_myconid_grotto',
    beaconArchetype: 'amber_round_table_scales',
    defaultActiveOnBoot: false,
    worldPos: { x: -180.0, y: 3.2, z: -264.0 },
    recommendedLevel: 5,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['主权孢母 奥玛·静脉', '灰铁行商采买代表 诺亚'],
    openingNarrativeZh:
      '入冬前黑市盐枭买空海盐致盐价飙升四倍，百姓冬粮面临腐坏；唯幽暗蕈人窟底层藏有纯净白晶岩盐脉。',
    choices: [
      {
        id: 'choice_b06_myconid_barter_futures',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '洞悉',
        ability: 'WIS',
        dc: 14,
        labelZh: '【岩盐期货】以腐殖净水签三千袋远期盐票平抑市价',
        shortLabelZh: '签定三千袋岩盐远期契抛售平价',
        summaryZh: '签定三千袋岩盐远期契抛售平价',
        resolutionNarrativeZh:
          '当灰铁货栈挂出半价《天坑白晶盐远期提货券》的消息传开，恐慌囤盐的黑市盐枭一夜之间资金链崩断、争相踩踏平仓甩卖库存！边疆盐价应声回落至正常水平，蕈人菌林获得了丰沛腐殖养分，而你在期货差价与长期盐道代理中赚得盆满钵满！',
        failNarrativeZh:
          '心灵感应沟通稍有偏差，首批仅达成小规模岩盐互换，但也有效缓解了周边村落的缺盐燃眉之急。',
        effects: {
          prosperityDelta: 20,
          taxFreeContract: {
            contractId: 'contract_myconid_rocksalt_exchange',
            titleZh: '《幽暗天坑白晶岩盐易物专营契》',
            settlementId: 'settlement_myconid_grotto',
            dailyDividendGold: 62,
            perkZh: '全境腌制食材与烹饪盐料永久免税供应，每日获岩盐专营差价分红 62 金镑',
          },
          factionDeltas: { myconid_spore_choir: 22, wayfarer_guild: 16, emerald_circle_druids: 10 },
          guildGp: 80,
          goldDelta: 230,
          xpDelta: 400,
          items: [{ id: 'itm_pure_underdark_crystal_salt', nameZh: '天坑特级白晶岩盐', count: 8 }],
        },
        failEffects: {
          prosperityDelta: 8,
          factionDeltas: { myconid_spore_choir: 10, wayfarer_guild: 6 },
          guildGp: 30,
          goldDelta: 65,
          xpDelta: 165,
        },
      },
      {
        id: 'choice_b06_deliver_compost_and_herbs',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【灵草易盐】奉上灵草菌肥开启首批百袋岩盐驼运',
        shortLabelZh: '奉上灵草菌肥换取百袋白晶岩盐',
        summaryZh: '奉上灵草菌肥换取百袋白晶岩盐',
        requirements: {
          acceptedItemsOrTradeNotes: ['moonpetal_herb', 'glowcap_mushroom', 'emerald_slime_gel'],
          goldCost: 120,
        },
        resolutionNarrativeZh:
          '柔和的荧光孢子围绕着你欢快起舞，蕈人护卫们用菌丝藤筐将雪白纯净的岩盐源源不断托举至天坑平台，一举平抑了北境盐荒！',
        effects: {
          prosperityDelta: 18,
          taxFreeContract: {
            contractId: 'contract_myconid_spore_salt_route',
            titleZh: '《天坑菌丝盐道互助契约》',
            settlementId: 'settlement_myconid_grotto',
            dailyDividendGold: 48,
            perkZh: '每日获得盐道驼队分润 48 金镑',
          },
          factionDeltas: { myconid_spore_choir: 20, wayfarer_guild: 14 },
          guildGp: 70,
          goldDelta: 110,
          xpDelta: 360,
        },
      },
      {
        id: 'choice_b06_raid_hoarder_barge',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【查抄私船】协同巡林卫突袭芦苇荡囤盐船平价赈民',
        shortLabelZh: '突袭盐枭囤货驳船依法平价发卖',
        summaryZh: '突袭盐枭囤货驳船依法平价发卖',
        resolutionNarrativeZh:
          '你率队击溃盐枭雇佣的打手，起获四百麻袋囤积海盐平价投放市集，百姓拍手称快！',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { border_wardens: 16, wayfarer_guild: 12, blackwake_syndicate: -10 },
          guildGp: 65,
          goldDelta: 160,
          xpDelta: 340,
        },
      },
    ],
  },

  /* ------------------------------------------------------------------------
   * CATEGORY C — 【大地人聚落兴衰危机与动态区域异变 (World Raid Anomaly)】 (6 Items)
   * ---------------------------------------------------------------------- */
  {
    id: 'enc_c01_goblin_king_vanguard',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《区域异变预警：断桥地精王的先锋狼骑集结》',
    subtitleZh: '断桥对岸百骑恐狼集结，失守即断西北商路',
    summaryZh: '地精王百骑狼军兵临断桥，哨卡箭矢即将告罄',
    briefZh: '地精王百骑狼军兵临断桥，哨卡箭矢即将告罄',
    settlementId: 'anchor_goblin_watch',
    beaconArchetype: 'crimson_anomaly_rift',
    defaultActiveOnBoot: false,
    isWorldRaidAnomaly: true,
    countdownHours: 24,
    worldPos: { x: -90.0, y: 6.1, z: -70.0 },
    recommendedLevel: 5,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['断桥驻防百夫长 加雷斯', '铜砧火枪协防小队'],
    openingNarrativeZh:
      '西北荒原升起三道血色狼烟，地精王先锋狼骑逾百骑集结峡谷对岸，断桥哨卡箭矢仅够支撑最后一昼夜！',
    expirationPenalty: {
      prosperityDelta: -28,
      suspendShops: true,
      chronicleFailureZh: '【异变失守】断桥地精王先锋狼骑冲垮了外围木栅，断桥地精哨卡陷入破败萧条，驻地商铺与铁匠铺暂时停业等待重建。',
    },
    choices: [
      {
        id: 'choice_c01_decapitate_warg_warlord',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【栈道斩首】沿桥下栈道奇袭中军斩杀狼骑督军',
        shortLabelZh: '奇袭中军王帐斩杀狼骑先锋督军',
        summaryZh: '奇袭中军王帐斩杀狼骑先锋督军',
        resolutionNarrativeZh:
          '你如利刃般凿穿恐狼亲卫阵，在断桥残拱之上斩落地精督军格鲁什的黑铁战旗！群龙无首的地精狼骑大军相互践踏溃逃百里，断桥哨卡转危为安，更缴获大批军资晋升为边疆兴旺重镇！',
        effects: {
          prosperityDelta: 26,
          restoreShops: true,
          factionDeltas: { border_wardens: 24, copperanvil_dwarves: 16, wayfarer_guild: 12 },
          guildGp: 110,
          goldDelta: 320,
          xpDelta: 580,
          unlockedMounts: [
            {
              id: 'mount_tamed_silvermane_warg',
              nameZh: '驯服的银鬃战狼坐骑',
              canFly: false,
              speedMultiplier: 1.45,
              perkZh: '荒原与山地疾驰速度提升 45%，附带恐狼威慑气场',
            },
          ],
        },
      },
      {
        id: 'choice_c01_tactical_fireoil_trap',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '求生',
        ability: 'WIS',
        dc: 14,
        labelZh: '【火油诱伏】算准桥面承重引燃火油沟炸塌诱敌桥',
        shortLabelZh: '引燃火油沟并炸塌假桥瓦解冲锋',
        summaryZh: '引燃火油沟并炸塌假桥瓦解冲锋',
        resolutionNarrativeZh:
          '烈焰火墙在狼骑冲入隘口的瞬间拔地而起！受惊的恐狼群调头冲乱了后方地精步兵阵脚，守军趁势齐射大获全胜，加雷斯百夫长对你的战场调度叹为观止！',
        failNarrativeZh:
          '风向突变令火墙偏斜三分，虽经历一番苦战付出些许轻伤，仍成功守住了哨卡主门。',
        effects: {
          prosperityDelta: 22,
          restoreShops: true,
          factionDeltas: { border_wardens: 20, copperanvil_dwarves: 14 },
          guildGp: 95,
          goldDelta: 260,
          xpDelta: 500,
        },
        failEffects: {
          prosperityDelta: 10,
          restoreShops: true,
          factionDeltas: { border_wardens: 10 },
          guildGp: 45,
          goldDelta: 110,
          xpDelta: 240,
        },
      },
      {
        id: 'choice_c01_donate_timber_iron_rations',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【军资驰援】调拨冷铁箭簇与热食连夜筑双层铁砦',
        shortLabelZh: '捐献冷铁箭簇粮木加固双层铁砦',
        summaryZh: '捐献冷铁箭簇粮木加固双层铁砦',
        requirements: {
          goldCost: 180,
          acceptedItemsOrTradeNotes: ['cold_iron_ore', 'itm_refined_coldiron_ingots', 'guild_trail_ration'],
        },
        resolutionNarrativeZh:
          '充足的破甲箭匣与热腾腾的伙食令守军战力倍增！地精狼骑在铁刺重栅前撞得头破血流后知难而退，焕然一新的石木要塞吸引来更多过境行商落脚！',
        effects: {
          prosperityDelta: 24,
          restoreShops: true,
          factionDeltas: { border_wardens: 18, wayfarer_guild: 18, copperanvil_dwarves: 12 },
          guildGp: 88,
          goldDelta: 80,
          xpDelta: 460,
        },
      },
      {
        id: 'choice_c01_guild_raid_mobilization',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'C',
        labelZh: '【远征合围】鸣红火漆信号集结二十四人联军合围',
        shortLabelZh: '召集公会精锐分队结成联军合围',
        summaryZh: '召集公会精锐分队结成联军合围',
        resolutionNarrativeZh:
          '三支冒险团在圆桌战术频道统一指挥下分进合击，宛如教科书般的大规模联合作战在一小时内荡平了整座地精前线营地！',
        effects: {
          prosperityDelta: 25,
          restoreShops: true,
          factionDeltas: { border_wardens: 22, wayfarer_guild: 16 },
          guildGp: 105,
          goldDelta: 280,
          xpDelta: 540,
        },
      },
    ],
  },

  {
    id: 'enc_c02_abyssal_mana_stampede',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《区域异变预警：裂冠外环魔力溢流兽潮》',
    subtitleZh: '深渊地脉高压喷发，狂暴兽潮直扑外环补给营',
    summaryZh: '地脉魔力喷发驱使狂暴兽潮碾向裂冠外环营地',
    briefZh: '地脉魔力喷发驱使狂暴兽潮碾向裂冠外环营地',
    settlementId: 'anchor_abyss_cathedral',
    beaconArchetype: 'crimson_anomaly_rift',
    defaultActiveOnBoot: false,
    isWorldRaidAnomaly: true,
    countdownHours: 18,
    worldPos: { x: -18.0, y: 11.2, z: -298.0 },
    recommendedLevel: 8,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['离叛监炉官 维克多·灰指', '北境前线警戒营守军'],
    openingNarrativeZh:
      '裂冠外环地缝喷涌紫黑魔力蒸汽，受激狂暴的重甲地行龙、飞龙与失控水银魔像正汇成洪流碾向补给营！',
    expirationPenalty: {
      prosperityDelta: -30,
      suspendShops: true,
      chronicleFailureZh: '【异变失守】深渊魔力兽潮踏平了裂冠外环前线营地，黑市补给点与炼金台全部损毁停业。',
    },
    choices: [
      {
        id: 'choice_c02_slay_alpha_behemoth',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【迎斩兽王】正面迎击黑曜地行龙王斩断兽潮锋矢',
        shortLabelZh: '正面斩杀领头地行龙王与双魔像',
        summaryZh: '正面斩杀领头地行龙王与双魔像',
        resolutionNarrativeZh:
          '你在震耳欲聋的兽蹄声中稳住前线阵脚，精准击碎黑曜地行龙王的魔力晶核！失去头兽牵引的兽群四散退入荒谷，前线营地声威大振！',
        effects: {
          prosperityDelta: 25,
          restoreShops: true,
          factionDeltas: { cinder_crown_cabal: 18, border_wardens: 18, starfall_arcanists: 12 },
          guildGp: 135,
          goldDelta: 420,
          xpDelta: 780,
          items: [{ id: 'obsidian_star_ore', nameZh: '裂冠黑曜星辰矿簇', count: 4 }],
        },
      },
      {
        id: 'choice_c02_leyline_diversion_arcana',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '奥秘',
        ability: 'INT',
        dc: 16,
        labelZh: '【地脉泄压】逆改三座导魔碑将溢流魔力导入荒谷',
        shortLabelZh: '重构导魔方尖碑泄压引走狂兽群',
        summaryZh: '重构导魔方尖碑泄压引走狂兽群',
        resolutionNarrativeZh:
          '三道湛蓝导魔光束冲天而起，狂躁的魔力场瞬间平复，兽潮顺着泄压通道转向空谷散去，整座前线营地毫发无损！',
        failNarrativeZh:
          '一座方尖碑过载碎裂，但仍成功分流了大半兽群，守军顺利击退了残余零散魔兽。',
        effects: {
          prosperityDelta: 24,
          restoreShops: true,
          factionDeltas: { starfall_arcanists: 22, cinder_crown_cabal: 16 },
          guildGp: 125,
          goldDelta: 360,
          xpDelta: 720,
        },
        failEffects: {
          prosperityDelta: 11,
          restoreShops: true,
          factionDeltas: { starfall_arcanists: 10 },
          guildGp: 55,
          goldDelta: 150,
          xpDelta: 320,
        },
      },
      {
        id: 'choice_c02_supply_alchemy_barricade',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【驱兽烟障】调配红莲结晶与战备物资筑起驱兽障',
        shortLabelZh: '调配驱兽炼金烟幕稳固营地防线',
        summaryZh: '调配驱兽炼金烟幕稳固营地防线',
        requirements: {
          goldCost: 240,
          acceptedItemsOrTradeNotes: ['crimson_slime_spice', 'obsidian_star_ore'],
        },
        resolutionNarrativeZh:
          '辛辣刺鼻的驱兽炼金烟墙横亘三里，狂暴巨兽畏惧火焰与刺激气味纷纷绕道，前线补给站得以扩建升级！',
        effects: {
          prosperityDelta: 22,
          restoreShops: true,
          factionDeltas: { cinder_crown_cabal: 20, wayfarer_guild: 12 },
          guildGp: 110,
          goldDelta: 100,
          xpDelta: 650,
        },
      },
    ],
  },

  {
    id: 'enc_c03_frostpine_blizzard_siege',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《区域异变预警：凛冬白灾暴风雪围困孤塞》',
    subtitleZh: '连环雪崩封死北峡山口，孤塞薪尽粮绝',
    summaryZh: '雪崩封死霜松烽火台且冰巨魔环伺，薪粮将尽',
    briefZh: '雪崩封死霜松烽火台且冰巨魔环伺，薪粮将尽',
    settlementId: 'settlement_frostpine_outpost',
    beaconArchetype: 'crimson_anomaly_rift',
    defaultActiveOnBoot: false,
    isWorldRaidAnomaly: true,
    countdownHours: 20,
    worldPos: { x: 34.0, y: 10.1, z: -162.0 },
    recommendedLevel: 5,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['独眼统领 伊格纳茨', '冻伤受困的北峡樵夫与眷属三十余人'],
    openingNarrativeZh:
      '冰元素暴雪引发雪崩堵死霜松北峡山道，烽火台薪柴口粮不足二十小时，风雪暗影中更有冰巨魔游骑窥伺。',
    expirationPenalty: {
      prosperityDelta: -26,
      suspendShops: true,
      chronicleFailureZh: '【异变失守】暴风雪彻底冻封了霜松北峡烽火台，军民被迫弃塞南撤，北峡军需铺与索道站暂时关闭待修。',
    },
    choices: [
      {
        id: 'choice_c03_deliver_firewood_and_hot_stew',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【雪岭送炭】强翻雪脊押运干柴精煤与滚烫炖菜驰援',
        shortLabelZh: '翻越雪脊押送薪炭热汤驰援孤塞',
        summaryZh: '翻越雪脊押送薪炭热汤驰援孤塞',
        requirements: {
          goldCost: 160,
          acceptedDishTags: ['stew', 'soup', 'rib', 'roast', 'tea', 'handmade_meal'],
          acceptedItemsOrTradeNotes: ['guild_trail_ration', 'wild_boar_rib'],
        },
        resolutionNarrativeZh:
          '当满载松木炭与热气腾腾浓汤的雪橇冲破风雪驶入寨门时，冻得嘴唇发紫的妇孺与哨兵发出了劫后余生的欢呼！烽火重新熊熊燃起，霜松军民同心协力将孤塞修筑得比往日更加坚固兴旺！',
        effects: {
          prosperityDelta: 25,
          restoreShops: true,
          factionDeltas: { border_wardens: 25, wayfarer_guild: 14 },
          guildGp: 95,
          goldDelta: 90,
          xpDelta: 480,
          unlockedSeeds: [{ id: 'seed_frostpine_winter_barley', nameZh: '霜松耐寒冬青麦种', count: 6 }],
        },
      },
      {
        id: 'choice_c03_blast_ice_avalanche_martial',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【破冰歼魔】重锤烈焰炸通冰坝并全歼冰巨魔游骑',
        shortLabelZh: '炸开三丈冰坝并全歼冰巨魔狩猎队',
        summaryZh: '炸开三丈冰坝并全歼冰巨魔狩猎队',
        resolutionNarrativeZh:
          '轰然巨响中冰坝崩塌，北峡官道重见天日！你斩杀三头冰霜巨魔将其油脂充作烽火燃料，商队补给车得以长驱直入！',
        effects: {
          prosperityDelta: 23,
          restoreShops: true,
          factionDeltas: { border_wardens: 22, copperanvil_dwarves: 12 },
          guildGp: 100,
          goldDelta: 270,
          xpDelta: 520,
        },
      },
      {
        id: 'choice_c03_flying_airdrop_guild',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'B',
        labelZh: '【狮鹫空投】调度飞行骑队自云端空投火素炉与药箱',
        shortLabelZh: '驭飞骑自云端空投火素暖炉药箱',
        summaryZh: '驭飞骑自云端空投火素暖炉药箱',
        resolutionNarrativeZh:
          '狮鹫嘹亮啼鸣穿透暴风雪，一箱箱火素取暖晶石精准降落在烽火台内院，瞬间化解冻馁危机，创造了剑湾空投救援的佳话！',
        effects: {
          prosperityDelta: 24,
          restoreShops: true,
          factionDeltas: { border_wardens: 20, starfall_arcanists: 12 },
          guildGp: 105,
          goldDelta: 240,
          xpDelta: 510,
        },
      },
    ],
  },

  {
    id: 'enc_c04_quicksilver_flood_breach',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《区域异变预警：银汞排污暗渠决堤毒潮》',
    subtitleZh: '暗渠锈闸濒临崩裂，剧毒银汞即将漫灌河湾',
    summaryZh: '银汞排污暗渠铁闸将溃，毒泥外涌危及西岸河湾',
    briefZh: '银汞排污暗渠铁闸将溃，毒泥外涌危及西岸河湾',
    settlementId: 'dungeon_quicksilver_sluice',
    beaconArchetype: 'crimson_anomaly_rift',
    defaultActiveOnBoot: false,
    isWorldRaidAnomaly: true,
    countdownHours: 16,
    worldPos: { x: -206.0, y: 4.6, z: 176.0 },
    recommendedLevel: 6,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['翠环净水德鲁伊 希尔薇', '沉钟河湾护堤民夫队'],
    openingNarrativeZh:
      '暴雨倒灌令银汞暗渠锈闸濒临崩裂，剧毒软泥怪顺管涌成群爬出；若不及时锁闸净毒，西岸良田将尽毁！',
    expirationPenalty: {
      prosperityDelta: -27,
      suspendShops: true,
      chronicleFailureZh: '【异变失守】银汞毒水漫过暗渠堤坝，周边水泽聚落遭重金属毒雾侵蚀，药铺与渡船暂时停业清理。',
    },
    choices: [
      {
        id: 'choice_c04_purge_oozes_and_drop_gate',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【斩母落闸】冲入毒渠斩软泥母体扳下千斤断流闸',
        shortLabelZh: '斩杀银汞软泥母体落下断流石闸',
        summaryZh: '斩杀银汞软泥母体落下断流石闸',
        resolutionNarrativeZh:
          '你冒着腐蚀酸雾一剑劈散软泥母体核心，双臂青筋暴起硬生生将备用花岗岩闸门砸入底槽，彻底截断了毒源！',
        effects: {
          prosperityDelta: 24,
          restoreShops: true,
          factionDeltas: { emerald_circle_druids: 20, sunken_bell_abbey: 18, cinder_crown_cabal: 8 },
          guildGp: 105,
          goldDelta: 290,
          xpDelta: 550,
        },
      },
      {
        id: 'choice_c04_alchemical_neutralization',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '自然',
        ability: 'INT',
        dc: 15,
        labelZh: '【螯合净毒】投硫磺石灰与灵草粉令银汞沉淀成砂',
        shortLabelZh: '投入炼金螯合剂令剧毒银汞沉淀',
        summaryZh: '投入炼金螯合剂令剧毒银汞沉淀',
        resolutionNarrativeZh:
          '金紫色沉淀反应在渠水中迅速扩散，致命银汞尽数凝结成高价值的朱红辰砂晶块，不但化解了生态浩劫，更白捡了一笔炼金矿财！',
        failNarrativeZh:
          '剂量略少未能完全沉淀，但在民夫队抢筑土堤配合下成功将毒水困在沉淀池内。',
        effects: {
          prosperityDelta: 25,
          restoreShops: true,
          factionDeltas: { emerald_circle_druids: 22, starfall_arcanists: 14, sunken_bell_abbey: 14 },
          guildGp: 110,
          goldDelta: 340,
          xpDelta: 560,
          items: [{ id: 'itm_purified_cinnabar_cluster', nameZh: '净化辰砂炼金晶簇', count: 5 }],
        },
        failEffects: {
          prosperityDelta: 10,
          restoreShops: true,
          factionDeltas: { emerald_circle_druids: 10 },
          guildGp: 45,
          goldDelta: 110,
          xpDelta: 250,
        },
      },
      {
        id: 'choice_c04_deliver_herbs_and_stone',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【筑坝滤毒】调拨条石与月瓣灵草修筑永久净水坝',
        shortLabelZh: '调拨石料与解毒灵草修筑净水坝',
        summaryZh: '调拨石料与解毒灵草修筑净水坝',
        requirements: {
          goldCost: 175,
          acceptedItemsOrTradeNotes: ['moonpetal_herb', 'glowcap_mushroom'],
        },
        resolutionNarrativeZh:
          '三层木炭与灵草砂石过滤坝稳稳锁住涵洞出口，流向河湾的溪水重归清澈甘冽！',
        effects: {
          prosperityDelta: 22,
          restoreShops: true,
          factionDeltas: { sunken_bell_abbey: 18, emerald_circle_druids: 18 },
          guildGp: 90,
          goldDelta: 95,
          xpDelta: 470,
        },
      },
    ],
  },

  {
    id: 'enc_c05_greyhaven_kraken_fog',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《区域异变预警：赤红夜雾与暗河触须怪袭港》',
    subtitleZh: '赤红妖雾致罗盘尽失，深渊巨腕缠向满载商船',
    summaryZh: '赤雾笼罩灰港，深渊巨乌贼拍碎栈桥封锁航道',
    briefZh: '赤雾笼罩灰港，深渊巨乌贼拍碎栈桥封锁航道',
    settlementId: 'settlement_greyhaven_port',
    beaconArchetype: 'crimson_anomaly_rift',
    defaultActiveOnBoot: false,
    isWorldRaidAnomaly: true,
    countdownHours: 22,
    worldPos: { x: -70.0, y: 3.5, z: 274.0 },
    recommendedLevel: 6,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['盲眼船长 科尔·黑潮', '灰港船坞造船匠师与渔民'],
    openingNarrativeZh:
      '暗河升起诡异赤雾令罗盘尽失，绯雾巨腕魔乌贼伸出八条巨型触须拍碎外栈桥，灰港渡船与鱼市全面停摆！',
    expirationPenalty: {
      prosperityDelta: -26,
      suspendShops: true,
      chronicleFailureZh: '【异变失守】绯雾巨腕乌贼拖沉了三艘主驳船，灰港暗河渡口船坞与黑市商铺被迫停业抢修。',
    },
    choices: [
      {
        id: 'choice_c05_sever_kraken_tentacles',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【甲板断腕】跃上旗舰以雷火剑技斩断缠船主触须',
        shortLabelZh: '登旗舰以雷火剑技斩断海怪巨腕',
        summaryZh: '登旗舰以雷火剑技斩断海怪巨腕',
        resolutionNarrativeZh:
          '雷火刀光撕裂赤红夜雾，被斩落三根主腕的深渊巨乌贼吃痛潜逃回地底暗渊！码头欢声雷动，主厨巴尔托更用战利品办起了全港铁板烤鱿鱼庆功宴！',
        effects: {
          prosperityDelta: 25,
          restoreShops: true,
          factionDeltas: { blackwake_syndicate: 22, wayfarer_guild: 16 },
          guildGp: 115,
          goldDelta: 330,
          xpDelta: 590,
          unlockedRecipes: ['recipe_greyhaven_charred_kraken_tentacle'],
          items: [{ id: 'itm_abyssal_kraken_calamari', nameZh: '深渊巨乌贼霜降腕肉', count: 4 }],
        },
      },
      {
        id: 'choice_c05_relight_starfall_lighthouse',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '奥秘',
        ability: 'INT',
        dc: 14,
        labelZh: '【重燃灯塔】校准星陨聚光透镜发射日光脉冲驱雾',
        shortLabelZh: '重燃折光灯塔驱散赤雾逼退海怪',
        summaryZh: '重燃折光灯塔驱散赤雾逼退海怪',
        resolutionNarrativeZh:
          '炽白光柱横扫河面，赤红夜雾如冰雪消融！畏惧强光的巨腕魔乌贼松开商船仓皇潜入深水，修复后的灯塔更令灰港夜航贸易从此翻倍兴盛！',
        failNarrativeZh:
          '透镜裂纹导致光束偏弱，但仍照亮了河面盲区，协助水手弩炮队顺利射退了触须怪。',
        effects: {
          prosperityDelta: 24,
          restoreShops: true,
          factionDeltas: { blackwake_syndicate: 18, wayfarer_guild: 18, starfall_arcanists: 10 },
          guildGp: 100,
          goldDelta: 270,
          xpDelta: 520,
        },
        failEffects: {
          prosperityDelta: 10,
          restoreShops: true,
          factionDeltas: { blackwake_syndicate: 10 },
          guildGp: 45,
          goldDelta: 110,
          xpDelta: 240,
        },
      },
      {
        id: 'choice_c05_fund_harbor_ballistae',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【船坞重弩】拨付冷铁钢索加装四座破甲捕鲸炮台',
        shortLabelZh: '加装四座冷铁破甲捕鲸重弩炮台',
        summaryZh: '加装四座冷铁破甲捕鲸重弩炮台',
        requirements: {
          goldCost: 190,
          acceptedItemsOrTradeNotes: ['itm_refined_coldiron_ingots'],
        },
        resolutionNarrativeZh:
          '四支冷铁倒刺巨叉齐射钉穿主触须，巨怪哀鸣逃窜，灰港自此拥有了固若金汤的水门防线！',
        effects: {
          prosperityDelta: 22,
          restoreShops: true,
          factionDeltas: { blackwake_syndicate: 18, copperanvil_dwarves: 10, wayfarer_guild: 14 },
          guildGp: 92,
          goldDelta: 85,
          xpDelta: 480,
        },
      },
    ],
  },

  {
    id: 'enc_c06_sunken_abbey_bell_wraiths',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《区域异变预警：沉钟河湾的百鬼夜行冥潮》',
    subtitleZh: '水底断钟午夜自鸣，百鬼涉水围困流民庇护所',
    summaryZh: '水底古钟邪鸣召来百鬼登岸，围困沉钟修道院',
    briefZh: '水底古钟邪鸣召来百鬼登岸，围困沉钟修道院',
    settlementId: 'anchor_sunken_abbey',
    beaconArchetype: 'crimson_anomaly_rift',
    defaultActiveOnBoot: false,
    isWorldRaidAnomaly: true,
    countdownHours: 18,
    worldPos: { x: -158.0, y: 5.5, z: 136.0 },
    recommendedLevel: 6,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['苦艾修女 玛格达', '护院提灯苦修僧团'],
    openingNarrativeZh:
      '河底百年裂钟午夜诡异轰鸣，数百披腐甲的古战场缚灵踏惨绿磷火登岸，将收容流民的沉钟修道院团团围困！',
    expirationPenalty: {
      prosperityDelta: -26,
      suspendShops: true,
      chronicleFailureZh: '【异变失守】百鬼冥潮冲破外院石墙，沉钟修道院抄本室与草药柜台被迫封闭避难，等待净化重建。',
    },
    choices: [
      {
        id: 'choice_c06_vanquish_wraith_commander',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【圣焰斩将】杀入磷火雾阵击碎无头冥潮骑士长',
        shortLabelZh: '突入雾阵正面击碎无头冥潮统领',
        summaryZh: '突入雾阵正面击碎无头冥潮统领',
        resolutionNarrativeZh:
          '光耀与剑锋劈碎无头冥将的怨念核心，漫天磷火化作柔和白光升空消散，修道院流民与僧侣齐声诵唱赞歌，庇护所声名远播！',
        effects: {
          prosperityDelta: 24,
          restoreShops: true,
          factionDeltas: { sunken_bell_abbey: 24, silver_dawn_inquisition: 10 },
          guildGp: 110,
          goldDelta: 300,
          xpDelta: 560,
        },
      },
      {
        id: 'choice_c06_harmonic_bell_ritual',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '宗教',
        ability: 'WIS',
        dc: 15,
        labelZh: '【安魂钟律】登钟楼按安魂谱敲响冷铁副钟平邪鸣',
        shortLabelZh: '敲响冷铁副钟以安魂圣音镇邪鸣',
        summaryZh: '敲响冷铁副钟以安魂圣音镇邪鸣',
        resolutionNarrativeZh:
          '庄严澄澈的钟声荡平河湾阴霾，徘徊的古战场亡灵纷纷放下残剑向钟楼俯首行礼，安然归于尘土！',
        failNarrativeZh:
          '末段节拍稍慢一拍，虽未能瞬间渡化全部怨灵，但大幅削弱了冥潮战力，助僧侣团顺利守住山门。',
        effects: {
          prosperityDelta: 23,
          restoreShops: true,
          factionDeltas: { sunken_bell_abbey: 22, starfall_arcanists: 10 },
          guildGp: 100,
          goldDelta: 250,
          xpDelta: 510,
        },
        failEffects: {
          prosperityDelta: 10,
          restoreShops: true,
          factionDeltas: { sunken_bell_abbey: 10 },
          guildGp: 45,
          goldDelta: 105,
          xpDelta: 235,
        },
      },
      {
        id: 'choice_c06_guild_cleric_reinforcement',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'C',
        labelZh: '【神官驰援】征调驻会神官与圣水车张开黎明圣域',
        shortLabelZh: '调遣驻会神官张开整夜黎明圣域',
        summaryZh: '调遣驻会神官张开整夜黎明圣域',
        resolutionNarrativeZh:
          '金白圣域护盾笼罩整座哥特残垣，任何触碰光幕的怨灵尽数净化，修道院与灰星公会结下生死同盟！',
        effects: {
          prosperityDelta: 22,
          restoreShops: true,
          factionDeltas: { sunken_bell_abbey: 20, wayfarer_guild: 10 },
          guildGp: 98,
          goldDelta: 230,
          xpDelta: 500,
        },
      },
    ],
  },

  /* ------------------------------------------------------------------------
   * CATEGORY D — 【口传秘技 (Overskill) 顿悟与古代供贽遗迹奇遇】 (6 Items)
   * ---------------------------------------------------------------------- */
  {
    id: 'enc_d01_waterfall_iaido_remnant',
    category: 'OVERSKILL_ENLIGHTENMENT',
    titleZh: '《碎石飞瀑绝壁：隐世剑圣残魂与拔刀术顿悟》',
    subtitleZh: '摒弃死板剑谱套路，凭吐纳与刀镡挥出真剑',
    summaryZh: '飞瀑古碑剑圣残魂现身，指点超脱剑谱的拔刀术',
    briefZh: '飞瀑古碑剑圣残魂现身，指点超脱剑谱的拔刀术',
    settlementId: 'anchor_mill_gorge',
    beaconArchetype: 'celestial_monolith_starring',
    defaultActiveOnBoot: false,
    worldPos: { x: 14.0, y: 11.5, z: -24.0 },
    recommendedLevel: 4,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['古王朝剑圣残魂 苍星之克劳斯'],
    openingNarrativeZh:
      '飞瀑水雾后的青灰供贽古碑前，白发剑圣残魂凝视你的起手式：“忘掉死记硬背的定式，凭腰腹与刀镡斩断落珠！”',
    choices: [
      {
        id: 'choice_d01_blade_duel_enlightenment',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【断瀑居合】弃尽套路于飞瀑重压下硬接三剑反击',
        shortLabelZh: '飞瀑重压下接残魂三快剑并反击',
        summaryZh: '飞瀑重压下接残魂三快剑并反击',
        resolutionNarrativeZh:
          '水帘轰鸣声在你耳中骤然静止！第三剑袭来的毫厘之间，你的身体先于意识踏碎青石，刀锋贴着水珠缝隙拉出三道璀璨苍星弧光，将瀑布拦腰截断一瞬！剑圣残魂欣慰颔首化作星尘融入你的剑脊——你已彻底领悟口传秘技【《拔刀秘剑：苍星连斩》】！',
        effects: {
          prosperityDelta: 8,
          unlockOverskillId: 'overskill_iaido_azure_star_slash',
          factionDeltas: { border_wardens: 12 },
          guildGp: 85,
          goldDelta: 120,
          xpDelta: 480,
        },
      },
      {
        id: 'choice_d01_acrobatics_breath_sync',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '体操',
        ability: 'DEX',
        dc: 14,
        labelZh: '【吐纳同调】循落瀑水滴节拍校准重心参透拔刀劲',
        shortLabelZh: '循落瀑节拍校准步法参透拔刀轨迹',
        summaryZh: '循落瀑节拍校准步法参透拔刀轨迹',
        resolutionNarrativeZh:
          '你如风中柳叶立于激流礁石，将呼吸与落水节律合二为一，水珠触及刀尖即一分为四！古碑铭文亮起湛蓝微光，口传秘技【《拔刀秘剑：苍星连斩》】烙印于心！',
        failNarrativeZh:
          '湿滑岩面令收刀步伐微乱半寸，虽未当场顿悟终极奥义，剑圣残魂仍指点了你珍贵的实战步法心得。',
        effects: {
          prosperityDelta: 6,
          unlockOverskillId: 'overskill_iaido_azure_star_slash',
          factionDeltas: { border_wardens: 10 },
          guildGp: 75,
          goldDelta: 90,
          xpDelta: 450,
        },
        failEffects: {
          prosperityDelta: 2,
          factionDeltas: { border_wardens: 4 },
          guildGp: 25,
          goldDelta: 40,
          xpDelta: 180,
        },
      },
      {
        id: 'choice_d01_offer_fine_sake_tribute',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【酒鱼祭剑】奉炙烤虹鳟与清冽麦酒静聆剑圣口诀',
        shortLabelZh: '奉烤虹鳟与麦酒聆听剑圣口诀',
        summaryZh: '奉烤虹鳟与麦酒聆听剑圣口诀',
        requirements: {
          minCookingLevel: 1,
          acceptedDishTags: ['trout', 'fish', 'malt', 'wine', 'tea', 'handmade_meal'],
          fallbackAllowRawIngredients: ['emerald_gorge_trout'],
        },
        resolutionNarrativeZh:
          '剑圣残魂轻嗅久违的人间酒香，朗声长笑间将毕生《苍星无想拔刀口诀》倾囊相授，助你水到渠成领悟【《拔刀秘剑：苍星连斩》】！',
        effects: {
          prosperityDelta: 8,
          unlockOverskillId: 'overskill_iaido_azure_star_slash',
          factionDeltas: { border_wardens: 10, sunken_bell_abbey: 8 },
          guildGp: 80,
          goldDelta: 100,
          xpDelta: 460,
        },
      },
    ],
  },

  {
    id: 'enc_d02_sky_island_hawkeye_monolith',
    category: 'OVERSKILL_ENLIGHTENMENT',
    titleZh: '《星陨高空浮岛古碑：超视距鹰眼狙击试炼》',
    subtitleZh: '冲破云海罡风登临浮岛，窥见三千米外风之轨线',
    summaryZh: '星陨高空浮岛古碑试炼，测算侧风洞穿千米星标',
    briefZh: '星陨高空浮岛古碑试炼，测算侧风洞穿千米星标',
    settlementId: 'settlement_starfall_observatory',
    beaconArchetype: 'celestial_monolith_starring',
    defaultActiveOnBoot: false,
    worldPos: { x: 292.0, y: 48.0, z: -256.0 },
    recommendedLevel: 7,
    requiresFlyingMount: true,
    seasonRequirement: null,
    earthlingActorsZh: ['供贽观星神射手碑灵 阿斯特拉'],
    openingNarrativeZh:
      '驭飞骑降落海拔四十八米的悬浮陨石孤岛，三道金环绕供贽古碑缓转，碑灵遥指三千米外风暴云隙中的浮游星标。',
    choices: [
      {
        id: 'choice_d02_perception_wind_snipe',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '察觉',
        ability: 'WIS',
        dc: 15,
        labelZh: '【风眼测算】凭云絮流速修正侧风一箭洞穿三星标',
        shortLabelZh: '修正三道高空侧风洞穿千米星标',
        summaryZh: '修正三道高空侧风洞穿千米星标',
        resolutionNarrativeZh:
          '弓弦轻响，箭矢借着高空急流划出一道不可思议的抛物弧线，接连击碎三枚云外星标！古碑星环轰然共鸣，你的视界豁然开朗——成功领悟口传秘技【《风眼极意：超视距破魔狙击》】！',
        failNarrativeZh:
          '末段乱流令箭矢擦过第三枚星标边缘，碑灵嘉许你的眼力并赠予星陨测风羽毛。',
        effects: {
          prosperityDelta: 10,
          unlockOverskillId: 'overskill_hawkeye_horizon_snipe',
          factionDeltas: { starfall_arcanists: 18, border_wardens: 12 },
          guildGp: 105,
          goldDelta: 220,
          xpDelta: 580,
        },
        failEffects: {
          prosperityDelta: 3,
          factionDeltas: { starfall_arcanists: 8 },
          guildGp: 35,
          goldDelta: 65,
          xpDelta: 220,
        },
      },
      {
        id: 'choice_d02_aerial_wyvern_trial',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【云端猎龙】驭飞骑搏击雷霆飞龙精准贯穿逆鳞',
        shortLabelZh: '驭飞骑于乱流间贯穿飞龙逆鳞',
        summaryZh: '驭飞骑于乱流间贯穿飞龙逆鳞',
        resolutionNarrativeZh:
          '你在云海翻滚间人骑合一，于狂风中心射出贯穿雷云的绝杀一击！碑灵赞叹你的实战神技，当场传授口传秘技【《风眼极意：超视距破魔狙击》】！',
        effects: {
          prosperityDelta: 12,
          unlockOverskillId: 'overskill_hawkeye_horizon_snipe',
          factionDeltas: { starfall_arcanists: 16, border_wardens: 16 },
          guildGp: 115,
          goldDelta: 280,
          xpDelta: 620,
          items: [{ id: 'wyvern_marrow_tail', nameZh: '双足飞龙髓尾肉', count: 2 }],
        },
      },
      {
        id: 'choice_d02_guild_ace_astrolabe',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'B',
        labelZh: '【星盘解码】嵌秘银铭牌入星轨槽直解高空风道式',
        shortLabelZh: '嵌秘银铭牌入碑槽解码风道方程',
        summaryZh: '嵌秘银铭牌入碑槽解码风道方程',
        resolutionNarrativeZh:
          '秘银铭牌上的八芒灰星与古碑严丝合缝，远古供贽弹道图谱直接投射入你的眼底，完美领悟【《风眼极意：超视距破魔狙击》】！',
        effects: {
          prosperityDelta: 10,
          unlockOverskillId: 'overskill_hawkeye_horizon_snipe',
          factionDeltas: { starfall_arcanists: 20 },
          guildGp: 100,
          goldDelta: 200,
          xpDelta: 560,
        },
      },
    ],
  },

  {
    id: 'enc_d03_emerald_earth_grace_chant',
    category: 'OVERSKILL_ENLIGHTENMENT',
    titleZh: '《千年古橡心脉：大地人之歌与丰收咏唱》',
    subtitleZh: '当铁锅与犁耙的韵律汇入地脉，荒原亦结金麦',
    summaryZh: '古橡母树地脉冻伤，需以烟火佳肴与耕歌唤醒',
    briefZh: '古橡母树地脉冻伤，需以烟火佳肴与耕歌唤醒',
    settlementId: 'settlement_emerald_grove',
    beaconArchetype: 'celestial_monolith_starring',
    defaultActiveOnBoot: false,
    worldPos: { x: -278.0, y: 7.0, z: 28.0 },
    recommendedLevel: 4,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['首席大德鲁伊 瑟兰妮·苔冠', '供贽农神石碑残响'],
    openingNarrativeZh:
      '千年母树根系环抱刻满麦穗音符的翡翠碑，瑟兰妮轻叹唯有热爱耕作与烹饪者的歌谣方能唤醒冻伤的地脉。',
    choices: [
      {
        id: 'choice_d03_culinary_life_offering',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【丰收飨宴】母树前现烹星级百味热食唤醒翡翠碑',
        shortLabelZh: '母树碑前现烹星级热食唤醒碑灵',
        summaryZh: '母树碑前现烹星级热食唤醒碑灵',
        requirements: {
          minCookingLevel: 2,
          acceptedDishTags: ['soup', 'tart', 'bread', 'stew', 'trout', 'herb', 'handmade_meal'],
          minDishStars: 1,
          fallbackAllowRawIngredients: ['moonpetal_herb', 'highland_honey'],
        },
        resolutionNarrativeZh:
          '热汤与麦香化作肉眼可见的翠金光点渗入母树根脉，干枯枝头瞬间抽出漫天嫩芽与白花！翡翠古碑奏响温润地脉和弦，你成功领悟生活与战斗双栖口传秘技【《大地恩宠：丰收之咏唱》】，更获赠绝版太古黄金麦种！',
        effects: {
          prosperityDelta: 18,
          unlockOverskillId: 'overskill_earth_grace_harvest_chant',
          factionDeltas: { emerald_circle_druids: 22, myconid_spore_choir: 12 },
          guildGp: 90,
          goldDelta: 160,
          xpDelta: 500,
          unlockedSeeds: [{ id: 'seed_ancient_golden_earthwheat', nameZh: '供贽太古黄金灵麦种', count: 8 }],
        },
      },
      {
        id: 'choice_d03_performance_earth_hymn',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '表演',
        ability: 'CHA',
        dc: 14,
        labelZh: '【地脉咏唱】合橡叶溪流节拍即兴吟唱四季耕耘诗',
        shortLabelZh: '合溪流风声即兴咏唱四季耕耘诗',
        summaryZh: '合溪流风声即兴咏唱四季耕耘诗',
        resolutionNarrativeZh:
          '你的歌声与森林心跳完美共振，母树降下甘霖荧光，口传秘技【《大地恩宠：丰收之咏唱》】自心底自然流淌而出！',
        failNarrativeZh:
          '尾音略显生涩未能完全唤醒碑灵，但母树依然赐予你一片生机盎然的祝福橡叶。',
        effects: {
          prosperityDelta: 14,
          unlockOverskillId: 'overskill_earth_grace_harvest_chant',
          factionDeltas: { emerald_circle_druids: 18 },
          guildGp: 80,
          goldDelta: 130,
          xpDelta: 460,
        },
        failEffects: {
          prosperityDelta: 5,
          factionDeltas: { emerald_circle_druids: 8 },
          guildGp: 28,
          goldDelta: 45,
          xpDelta: 175,
        },
      },
      {
        id: 'choice_d03_defend_tree_heart',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【护心除虫】拔除母树根底吸食生机的深渊蚀根虫',
        shortLabelZh: '肃清潜伏母树根底的深渊蚀根虫',
        summaryZh: '肃清潜伏母树根底的深渊蚀根虫',
        resolutionNarrativeZh:
          '随着最后一头蚀根魔虫化为灰烬，重获新生的千年古橡将地脉恩宠注入你的掌心，成功觉醒【《大地恩宠：丰收之咏唱》】！',
        effects: {
          prosperityDelta: 16,
          unlockOverskillId: 'overskill_earth_grace_harvest_chant',
          factionDeltas: { emerald_circle_druids: 20, border_wardens: 8 },
          guildGp: 88,
          goldDelta: 175,
          xpDelta: 490,
        },
      },
    ],
  },

  {
    id: 'enc_d04_copperanvil_castle_of_stone',
    category: 'OVERSKILL_ENLIGHTENMENT',
    titleZh: '《熔岩断桥孤砧：不动磐石绝对防御奥义》',
    subtitleZh: '巨盾钉入熔岩断桥，身后便是不可逾越的铁壁',
    summaryZh: '失控铁魔像猛击熔岩桥学徒，绝境参悟守护极意',
    briefZh: '失控铁魔像猛击熔岩桥学徒，绝境参悟守护极意',
    settlementId: 'settlement_copperanvil_hold',
    beaconArchetype: 'celestial_monolith_starring',
    defaultActiveOnBoot: false,
    worldPos: { x: -294.0, y: 8.8, z: -198.0 },
    recommendedLevel: 6,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['铜砧初代盾王石像鬼试炼官', '受困熔炉栈桥的两名大地人少年铁匠学徒'],
    openingNarrativeZh:
      '地热熔岩桥蒸汽暴发，失控符文铁魔像挥锤砸向跌坐铁砧旁的两名少年学徒；黑铁古碑亮起守护者铁誓铭文！',
    choices: [
      {
        id: 'choice_d04_hold_the_bridge_martial',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【铁壁死守】挡在学徒身前双足犁地硬撼三次重锤',
        shortLabelZh: '护住学徒硬接铁魔像三记重锤反震',
        summaryZh: '护住学徒硬接铁魔像三记重锤反震',
        resolutionNarrativeZh:
          '轰！轰！轰！三记足以轰塌城门的巨锤砸在你的盾刃之上，火花四溅却未能令你后退半步！在绝对守护意志突破极限的刹那，脚下岩层顺着护甲攀升凝成不灭石铠——你当场觉醒守护者终极口传秘技【《巨石之城：不灭铁壁》】！',
        effects: {
          prosperityDelta: 15,
          unlockOverskillId: 'overskill_castle_of_stone_bulwark',
          factionDeltas: { copperanvil_dwarves: 22, border_wardens: 10 },
          guildGp: 105,
          goldDelta: 240,
          xpDelta: 560,
        },
      },
      {
        id: 'choice_d04_athletics_stance_con',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '运动',
        ability: 'CON',
        dc: 15,
        labelZh: '【卸力入岩】仿矮人铁砧导力将锤劲导入花岗桥墩',
        shortLabelZh: '将重锤动能导入桥墩反锁魔像关节',
        summaryZh: '将重锤动能导入桥墩反锁魔像关节',
        resolutionNarrativeZh:
          '重锤落下的狂暴冲击被你悉数导入地脉岩床，铁魔像反被自身震波卡死核心！古碑金光灌顶，你成功领悟【《巨石之城：不灭铁壁》】！',
        failNarrativeZh:
          '虎口震裂退后半步，但依然死死护住了两名学徒直至矮人卫队赶到支援。',
        effects: {
          prosperityDelta: 13,
          unlockOverskillId: 'overskill_castle_of_stone_bulwark',
          factionDeltas: { copperanvil_dwarves: 18 },
          guildGp: 95,
          goldDelta: 195,
          xpDelta: 520,
        },
        failEffects: {
          prosperityDelta: 6,
          factionDeltas: { copperanvil_dwarves: 10 },
          guildGp: 35,
          goldDelta: 70,
          xpDelta: 210,
        },
      },
      {
        id: 'choice_d04_guild_vanguard_oath',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'C',
        labelZh: '【龟甲联防】举鎏金铭牌偕矮人重盾卫结阵镇魔像',
        shortLabelZh: '偕矮人重盾卫结连环龟甲阵镇压',
        summaryZh: '偕矮人重盾卫结连环龟甲阵镇压',
        resolutionNarrativeZh:
          '双剑星辰徽记与供贽黑铁碑产生强烈誓约共鸣，军民一体筑成铜墙铁壁，顺利领悟【《巨石之城：不灭铁壁》】！',
        effects: {
          prosperityDelta: 14,
          unlockOverskillId: 'overskill_castle_of_stone_bulwark',
          factionDeltas: { copperanvil_dwarves: 20, wayfarer_guild: 8 },
          guildGp: 100,
          goldDelta: 210,
          xpDelta: 530,
        },
      },
    ],
  },

  {
    id: 'enc_d05_high_spire_full_control_encounter',
    category: 'OVERSKILL_ENLIGHTENMENT',
    titleZh: '《高空风暴尖塔：星环沙盘与全力管制之战》',
    subtitleZh: '统御全场仇恨与魔力时间轴，决胜三十秒之前',
    summaryZh: '云顶残塔二十四星阵合围，考校三十秒全局管制',
    briefZh: '云顶残塔二十四星阵合围，考校三十秒全局管制',
    settlementId: 'anchor_faction_keep',
    beaconArchetype: 'celestial_monolith_starring',
    defaultActiveOnBoot: false,
    worldPos: { x: 164.0, y: 52.0, z: 152.0 },
    recommendedLevel: 8,
    requiresFlyingMount: true,
    seasonRequirement: null,
    earthlingActorsZh: ['云顶残塔战略幻象棋盘与古圆桌大参谋碑灵'],
    openingNarrativeZh:
      '乘飞骑登临白银军塞上空五十二米云顶残塔，星环沙盘幻化二十四尊奥术棋子齐攻，考校未来三十秒全局推演！',
    choices: [
      {
        id: 'choice_d05_deduce_thirty_seconds_int',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '调查',
        ability: 'INT',
        dc: 16,
        labelZh: '【沙盘推演】心算二十四幻影破绽三令诱敌自溃',
        shortLabelZh: '心算全场节拍三道号令诱敌自溃',
        summaryZh: '心算全场节拍三道号令诱敌自溃',
        resolutionNarrativeZh:
          '你平静地推了推鼻梁，在脑海中拉出精确到半秒的仇恨与魔力曲线：“左翼三秒后魔力见底，右翼重骑五秒后转向过载，中军主将在第二十九秒必定露出破绽。”随着你一声令下，二十四尊幻影分毫不差地踏入预设死局瞬间溃散！云顶星环化作智慧冠冕融入你的双眸——成功觉醒最高参谋口传秘技【《全力管制战斗：三十秒先机》】！',
        failNarrativeZh:
          '第二十七秒的一道连锁闪电略超算力预期，虽未一次通关全盘，碑灵亦赠予你珍贵的战术推演手记。',
        effects: {
          prosperityDelta: 12,
          unlockOverskillId: 'overskill_full_control_encounter',
          factionDeltas: { starfall_arcanists: 20, silver_dawn_inquisition: 12, wayfarer_guild: 12 },
          guildGp: 130,
          goldDelta: 310,
          xpDelta: 680,
        },
        failEffects: {
          prosperityDelta: 4,
          factionDeltas: { starfall_arcanists: 8 },
          guildGp: 40,
          goldDelta: 80,
          xpDelta: 250,
        },
      },
      {
        id: 'choice_d05_tactical_command_clear',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【无缝协同】率队踏雷云棋盘拉扯打断击穿星阵',
        shortLabelZh: '前中后卫无缝协同正面击穿星阵',
        summaryZh: '前中后卫无缝协同正面击穿星阵',
        resolutionNarrativeZh:
          '小队四人如同一具精密咬合的钟表齿轮，在雷光风暴中零失误粉碎全部幻影守卫，实战顿悟【《全力管制战斗：三十秒先机》】！',
        effects: {
          prosperityDelta: 12,
          unlockOverskillId: 'overskill_full_control_encounter',
          factionDeltas: { border_wardens: 18, silver_dawn_inquisition: 14 },
          guildGp: 135,
          goldDelta: 330,
          xpDelta: 700,
        },
      },
      {
        id: 'choice_d05_ace_rank_command_seal',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'A',
        labelZh: '【兵法印证】凭王牌战报记忆与古参谋碑灵跨世印证',
        shortLabelZh: '调阅历代讨伐战报完成兵法印证',
        summaryZh: '调阅历代讨伐战报完成兵法印证',
        resolutionNarrativeZh:
          '百场委托锤炼出的统帅直觉令碑灵肃然起敬，星环核心直接向你敞开【《全力管制战斗：三十秒先机》】的终极传承！',
        effects: {
          prosperityDelta: 12,
          unlockOverskillId: 'overskill_full_control_encounter',
          factionDeltas: { starfall_arcanists: 18, wayfarer_guild: 16 },
          guildGp: 125,
          goldDelta: 290,
          xpDelta: 660,
        },
      },
    ],
  },

  {
    id: 'enc_d06_abyssal_supply_clan_tablet',
    category: 'OVERSKILL_ENLIGHTENMENT',
    titleZh: '《深渊古供贽碑文：魂魄具现与秘传附魔式》',
    subtitleZh: '将旅途羁绊锻入凡铁，重现破除银汞的真名灵装',
    summaryZh: '天坑底层供贽石殿传承，以心象羁绊覆写兵刃',
    briefZh: '天坑底层供贽石殿传承，以心象羁绊覆写兵刃',
    settlementId: 'settlement_myconid_grotto',
    beaconArchetype: 'celestial_monolith_starring',
    defaultActiveOnBoot: false,
    worldPos: { x: -196.0, y: 3.1, z: -286.0 },
    recommendedLevel: 7,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['幽暗天坑供贽守碑遗族 艾莉亚', '主权孢母 奥玛·静脉'],
    openingNarrativeZh:
      '幽暗天坑底层白银石殿内，守碑少女艾莉亚轻抚失落符文：“凡铁因无记忆而惧银汞；将真实羁绊覆写入刃即为灵装。”',
    choices: [
      {
        id: 'choice_d06_inscribe_soul_armament_arcana',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '奥秘',
        ability: 'INT',
        dc: 15,
        labelZh: '【指尖铭魂】调合荧光孢子亲手在刃身铭写心象契',
        shortLabelZh: '以指尖魔力在兵刃铭写心象覆写契',
        summaryZh: '以指尖魔力在兵刃铭写心象覆写契',
        resolutionNarrativeZh:
          '随着最后一笔古供贽真名落下，你手中的武器迸发出澄澈如星河的魂魄辉光，一切深渊污秽触之即溃！你成功掌握了口传秘技【《供贽秘传：心象武装覆写》】！',
        failNarrativeZh:
          '古符文笔触晦涩未能一次成型，但守碑少女为你拓下了完整的护身秘纹卷轴。',
        effects: {
          prosperityDelta: 14,
          unlockOverskillId: 'overskill_supply_clan_armament_override',
          factionDeltas: { myconid_spore_choir: 20, starfall_arcanists: 16, sunken_bell_abbey: 10 },
          guildGp: 110,
          goldDelta: 250,
          xpDelta: 600,
        },
        failEffects: {
          prosperityDelta: 5,
          factionDeltas: { myconid_spore_choir: 8 },
          guildGp: 35,
          goldDelta: 75,
          xpDelta: 230,
        },
      },
      {
        id: 'choice_d06_trial_shadow_construct',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【素剑破影】持无附魔凡铁素剑凭剑意斩碎虚影卫',
        shortLabelZh: '持凡铁素剑凭纯粹剑意斩碎虚影',
        summaryZh: '持凡铁素剑凭纯粹剑意斩碎虚影',
        resolutionNarrativeZh:
          '在生死交锋间你的意志自然流注剑锋，原本普通的铁刃竟亮起破魔白焰将虚影一刀两断，实战顿悟【《供贽秘传：心象武装覆写》】！',
        effects: {
          prosperityDelta: 14,
          unlockOverskillId: 'overskill_supply_clan_armament_override',
          factionDeltas: { myconid_spore_choir: 18, copperanvil_dwarves: 12 },
          guildGp: 115,
          goldDelta: 270,
          xpDelta: 620,
        },
      },
      {
        id: 'choice_d06_offer_star_ore_and_meal',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【热食奉碑】赠地表手作热食与星辰矿换口授真言',
        shortLabelZh: '奉手作热食与星辰矿换取口授真言',
        summaryZh: '奉手作热食与星辰矿换取口授真言',
        requirements: {
          minCookingLevel: 1,
          acceptedDishTags: ['soup', 'stew', 'bread', 'tart', 'trout', 'handmade_meal'],
          acceptedItemsOrTradeNotes: ['obsidian_star_ore', 'mithril_ore_sand', 'glowcap_mushroom'],
        },
        resolutionNarrativeZh:
          '品尝到地表阳光麦香的守碑遗族热泪盈眶，艾莉亚亲自握着你的手在古碑前完成心象铭刻仪式，助你领悟【《供贽秘传：心象武装覆写》】！',
        effects: {
          prosperityDelta: 16,
          unlockOverskillId: 'overskill_supply_clan_armament_override',
          factionDeltas: { myconid_spore_choir: 22, sunken_bell_abbey: 12 },
          guildGp: 105,
          goldDelta: 210,
          xpDelta: 590,
        },
      },
    ],
  },

  /* ------------------------------------------------------------------------
   * CATEGORY E — 【迷途新手冒险者救援、恶意猎杀者仲裁与劲敌小队篝火偶遇】 (6 Items)
   * ---------------------------------------------------------------------- */
  {
    id: 'enc_e01_rookie_slime_ambush_rescue',
    category: 'ADVENTURER_CAMARADERIE',
    titleZh: '《迷途新手救援：「青苹果史莱姆讨伐队」的绝境》',
    subtitleZh: '指点后辈控仇恨、递上一碗热汤，胜过替其挥剑',
    summaryZh: '新人小队误引红莲史莱姆仇恨失控，危在旦夕',
    briefZh: '新人小队误引红莲史莱姆仇恨失控，危在旦夕',
    settlementId: 'anchor_mill_gorge',
    beaconArchetype: 'distress_caravan_campfire',
    defaultActiveOnBoot: false,
    worldPos: { x: 34.0, y: 6.4, z: -12.0 },
    recommendedLevel: 2,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['新人队长 热血见习剑士雷欧', '青苹果小队见习牧师米娅与盾卫托比'],
    openingNarrativeZh:
      '荆棘裂谷外，F阶新人队「青苹果讨伐队」误引三只高蚀红莲史莱姆，木盾蚀穿、仇恨失控，全员被逼入岩角！',
    choices: [
      {
        id: 'choice_e01_mentor_aggro_control_int',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '洞悉',
        ability: 'WIS',
        dc: 12,
        labelZh: '【仇恨教学】挡下酸液并高声指点卡口嘲讽与切核',
        shortLabelZh: '挡酸液不抢怪，现场指点仇恨走位',
        summaryZh: '挡酸液不抢怪，现场指点仇恨走位',
        resolutionNarrativeZh:
          '在你的沉稳口令引导下，慌乱的三名少年少女瞬间稳住阵型，第一次靠自己的双手打出了教科书般的三人仇恨协同斩杀！雷欧激动得双眼发亮，将偶然在溪底捡到的珍稀发光鱼饵双手奉上，并立誓追随圆桌前辈的脚步守护峡谷！',
        failNarrativeZh:
          '新人太过紧张漏听了一拍口令，你及时补上一剑替他们解围，并耐心地在战后复盘了走位要领。',
        effects: {
          prosperityDelta: 10,
          factionDeltas: { wayfarer_guild: 12, border_wardens: 10 },
          guildGp: 55,
          goldDelta: 75,
          xpDelta: 240,
          items: [{ id: 'itm_starlight_kingfisher_lure', nameZh: '星辉翠鸟特级路亚饵', count: 3 }],
        },
        failEffects: {
          prosperityDelta: 5,
          factionDeltas: { wayfarer_guild: 6 },
          guildGp: 25,
          goldDelta: 35,
          xpDelta: 120,
        },
      },
      {
        id: 'choice_e01_sweep_and_share_hot_meal',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【解围赐汤】驱散史莱姆群并端出热汤甜点安抚后辈',
        shortLabelZh: '驱散魔物并端出篝火热汤安抚新人',
        summaryZh: '驱散魔物并端出篝火热汤安抚新人',
        requirements: {
          minCookingLevel: 1,
          acceptedDishTags: ['parfait', 'soup', 'stew', 'trout', 'tart', 'handmade_meal'],
          fallbackAllowRawIngredients: ['emerald_slime_gel', 'guild_trail_ration'],
        },
        resolutionNarrativeZh:
          '一口温热鲜美的料理下肚，小牧师米娅破涕为笑！新人们把收集到的草药种子倾囊相赠，灰星公会内部团结度与声望大幅提升！',
        effects: {
          prosperityDelta: 11,
          factionDeltas: { wayfarer_guild: 14, emerald_circle_druids: 6 },
          guildGp: 60,
          goldDelta: 65,
          xpDelta: 250,
          unlockedSeeds: [{ id: 'seed_crisp_green_apple_mint', nameZh: '青苹果薄荷香草种', count: 5 }],
        },
      },
      {
        id: 'choice_e01_instant_blade_rescue',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【雷霆拔剑】身形疾闪两回合斩尽变异史莱姆解围',
        shortLabelZh: '疾闪切入两回合斩尽变异史莱姆',
        summaryZh: '疾闪切入两回合斩尽变异史莱姆',
        resolutionNarrativeZh:
          '压倒性的剑技令三名新人崇拜得五体投地，他们将掉落的红莲辛香结晶分出一半作为谢礼！',
        effects: {
          prosperityDelta: 8,
          factionDeltas: { border_wardens: 12 },
          guildGp: 48,
          goldDelta: 80,
          xpDelta: 220,
          items: [{ id: 'crimson_slime_spice', nameZh: '红莲史莱姆辛香结晶', count: 2 }],
        },
      },
    ],
  },

  {
    id: 'enc_e02_pk_marauder_round_table_trial',
    category: 'ADVENTURER_CAMARADERIE',
    titleZh: '《恶意猎杀者仲裁：荒道劫掠团与圆桌律法》',
    subtitleZh: '王室律法不及的荒野，由冒险者自治公约立规',
    summaryZh: '恶意猎杀团堵截生活系药师劫掠素材，亟待制裁',
    briefZh: '恶意猎杀团堵截生活系药师劫掠素材，亟待制裁',
    settlementId: 'dungeon_ironthorn_tollgate',
    beaconArchetype: 'distress_caravan_campfire',
    defaultActiveOnBoot: false,
    worldPos: { x: 108.0, y: 6.9, z: 12.0 },
    recommendedLevel: 5,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['恶意猎杀团「血牙豺狗」头目 萨克', '遭劫持的采药冒险者与大地人药农'],
    openingNarrativeZh:
      '铁棘背阴林路旁，恶意猎杀团「血牙豺狗」正堵截生活系药师与民夫马车，依仗复活机制肆意劫掠背包素材。',
    choices: [
      {
        id: 'choice_e02_guild_banishment_arbitration',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'C',
        labelZh: '【圆桌禁令】宣读自治公约冻结劫掠者全境神殿货栈',
        shortLabelZh: '签发圆桌禁令冻结其货栈与神殿权限',
        summaryZh: '签发圆桌禁令冻结其货栈与神殿权限',
        resolutionNarrativeZh:
          '听说一旦被记入圆桌黑名单就再也无法进入鸦冠与碎石驿补给修理、等同被放逐为荒野孤魂，萨克手下的喽啰当场吓得丢下赃物四散逃命！兵不血刃瓦解恶意团伙，获救商农对圆桌公约感恩戴德！',
        effects: {
          prosperityDelta: 18,
          factionDeltas: { wayfarer_guild: 20, border_wardens: 16, silver_dawn_inquisition: 10 },
          guildGp: 90,
          goldDelta: 190,
          xpDelta: 410,
        },
      },
      {
        id: 'choice_e02_crush_and_arrest_pks',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【武力缉拿】正面击溃血牙团全员缴械押送哨所苦役',
        shortLabelZh: '正面击溃劫掠团捆押巡林哨所苦役',
        summaryZh: '正面击溃劫掠团捆押巡林哨所苦役',
        resolutionNarrativeZh:
          '习惯欺软怕硬的恶意猎杀者在真正百战精锐面前不堪一击！赃物悉数物归原主，商道治安为之一清！',
        effects: {
          prosperityDelta: 16,
          factionDeltas: { border_wardens: 20, wayfarer_guild: 14 },
          guildGp: 85,
          goldDelta: 220,
          xpDelta: 430,
        },
      },
      {
        id: 'choice_e02_deception_honeytrap_cha',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '欺瞒',
        ability: 'CHA',
        dc: 14,
        labelZh: '【设饵诱捕】扮落单富商诱敌入执律骑兵巡逻圈合围',
        shortLabelZh: '扮富商诱劫匪入执律铁骑包围圈',
        summaryZh: '扮富商诱劫匪入执律铁骑包围圈',
        resolutionNarrativeZh:
          '贪婪的萨克一头撞进执律铁骑枪阵，当场被戴上封魔冷铁镣铐押往黑牢，你顺势收下悬赏红利潇洒离去！',
        failNarrativeZh:
          '萨克生疑提前撤退，但你成功吓走了劫匪保住了药农全部货物。',
        effects: {
          prosperityDelta: 15,
          factionDeltas: { silver_dawn_inquisition: 16, wayfarer_guild: 14 },
          guildGp: 78,
          goldDelta: 205,
          xpDelta: 390,
        },
        failEffects: {
          prosperityDelta: 6,
          factionDeltas: { wayfarer_guild: 8 },
          guildGp: 30,
          goldDelta: 50,
          xpDelta: 160,
        },
      },
    ],
  },

  {
    id: 'enc_e03_iron_skillet_campfire_swap',
    category: 'ADVENTURER_CAMARADERIE',
    titleZh: '《劲敌篝火夜话：「铁锅与战锤」的秘藏魔物食谱》',
    subtitleZh: '旅途夜色至味，莫过于隔壁营火飘来的煎肉香',
    summaryZh: '偶遇美食劲敌「铁锅与战锤」，篝火拼桌切磋食谱',
    briefZh: '偶遇美食劲敌「铁锅与战锤」，篝火拼桌切磋食谱',
    settlementId: 'settlement_emerald_grove',
    beaconArchetype: 'distress_caravan_campfire',
    defaultActiveOnBoot: false,
    worldPos: { x: -222.0, y: 6.4, z: 64.0 },
    recommendedLevel: 4,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['灰星风云榜第六席「铁锅与战锤」团长 美食剑士玛格丽特'],
    openingNarrativeZh:
      '秋橡林溪畔篝火正旺，风云榜第六席「铁锅与战锤」团长玛格丽特正为飞龙尾肉去腥提鲜发愁，笑着邀你拼桌换绝活。',
    choices: [
      {
        id: 'choice_e03_culinary_potluck_exchange',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【篝火拼桌】端出得意星级佳肴互换秘藏食谱与拟饵',
        shortLabelZh: '合办森林晚宴互换秘藏魔物食谱',
        summaryZh: '合办森林晚宴互换秘藏魔物食谱',
        requirements: {
          minCookingLevel: 2,
          acceptedDishTags: ['trout', 'soup', 'stew', 'rib', 'steak', 'tart', 'parfait', 'handmade_meal'],
          minDishStars: 1,
          fallbackAllowRawIngredients: ['highland_honey', 'crimson_slime_spice'],
        },
        resolutionNarrativeZh:
          '玛格丽特尝了一口你的手艺后拍案叫绝，当场掏出珍藏的《黄金脆皮飞龙排秘传食谱》与一盒大师拟饵倾情相赠，两支小队在星空下畅饮至深夜！',
        effects: {
          prosperityDelta: 10,
          factionDeltas: { wayfarer_guild: 12, emerald_circle_druids: 10 },
          guildGp: 75,
          goldDelta: 95,
          xpDelta: 340,
          unlockedRecipes: ['recipe_margaret_golden_wyvern_cutlet'],
          items: [{ id: 'itm_master_dragonfly_spinner', nameZh: '玛格丽特秘藏蜻蜓亮片饵', count: 4 }],
        },
      },
      {
        id: 'choice_e03_friendly_spar_martial',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【饭前切磋】点到为止比试十合剑锤赢得美食团认可',
        shortLabelZh: '比试十合剑锤攻防赢得团长认可',
        summaryZh: '比试十合剑锤攻防赢得团长认可',
        resolutionNarrativeZh:
          '锤剑相交火花四射，十招过后双方酣畅淋漓收手大笑！玛格丽特爽快请你喝了一大碗飞龙骨汤并分享了迷宫食材分布图！',
        effects: {
          prosperityDelta: 8,
          factionDeltas: { border_wardens: 12, copperanvil_dwarves: 8 },
          guildGp: 70,
          goldDelta: 110,
          xpDelta: 350,
          unlockedRecipes: ['recipe_margaret_golden_wyvern_cutlet'],
        },
      },
      {
        id: 'choice_e03_spice_chemistry_advice',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '自然',
        ability: 'INT',
        dc: 13,
        labelZh: '【去腥点拨】点明月瓣草酸与红莲焦化反应去腥妙诀',
        shortLabelZh: '点明灵草酸度与焦化去腥提鲜妙诀',
        summaryZh: '点明灵草酸度与焦化去腥提鲜妙诀',
        resolutionNarrativeZh:
          '下入灵草汁的瞬间腥气尽化浓郁脂香，玛格丽特惊为天人，硬塞给你一份珍稀食谱手抄本与礼金！',
        failNarrativeZh:
          '火候稍猛辣味偏重，但矮人团员反而吃得大呼过瘾，愉快赠送了旅行调料包。',
        effects: {
          prosperityDelta: 9,
          factionDeltas: { emerald_circle_druids: 10 },
          guildGp: 65,
          goldDelta: 120,
          xpDelta: 320,
          unlockedRecipes: ['recipe_margaret_golden_wyvern_cutlet'],
        },
        failEffects: {
          prosperityDelta: 4,
          factionDeltas: { wayfarer_guild: 5 },
          guildGp: 25,
          goldDelta: 45,
          xpDelta: 140,
        },
      },
    ],
  },

  {
    id: 'enc_e04_crimson_meteor_dragon_intel',
    category: 'ADVENTURER_CAMARADERIE',
    titleZh: '《王牌小队偶遇：「绯红流星团」瓦尔特的深渊情报》',
    subtitleZh: '榜首王牌的篝火烈酒旁，藏着深渊换防盲区密图',
    summaryZh: '偶遇S阶榜首瓦尔特，篝火对换裂冠深渊侦察底牌',
    briefZh: '偶遇S阶榜首瓦尔特，篝火对换裂冠深渊侦察底牌',
    settlementId: 'settlement_frostpine_outpost',
    beaconArchetype: 'distress_caravan_campfire',
    defaultActiveOnBoot: false,
    worldPos: { x: 64.0, y: 10.2, z: -192.0 },
    recommendedLevel: 7,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['灰星风云榜第一席「绯红流星团」团长 “炎枪”瓦尔特'],
    openingNarrativeZh:
      '霜松高坡上，S阶榜首「绯红流星团」刚自深渊侦察归来，“炎枪”瓦尔特抛来烈酒邀你对换深渊外环最新换防底牌。',
    choices: [
      {
        id: 'choice_e04_share_conspiracy_intel_int',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '历史',
        ability: 'INT',
        dc: 15,
        labelZh: '【底牌互换】以银汞假币线索换取深渊魔像换防盲区图',
        shortLabelZh: '以银汞线索换取深渊魔像换防盲区图',
        summaryZh: '以银汞线索换取深渊魔像换防盲区图',
        resolutionNarrativeZh:
          '瓦尔特听完你的推演神色肃然：“原来如此，难怪外环守卫都在护卫排污渠！”他当即展开羊皮卷为你标出全部暗哨死角，并赠予一匹随团驯养的霜脊幼年狮鹫坐骑契约作为王牌同盟信物！',
        failNarrativeZh:
          '双方情报尚有缺口未能完全拼合，但瓦尔特仍大方标出了外围两处安全营地坐标。',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { border_wardens: 18, starfall_arcanists: 14 },
          guildGp: 115,
          goldDelta: 200,
          xpDelta: 550,
          unlockedMounts: [
            {
              id: 'mount_crimson_meteor_sky_gryphon',
              nameZh: '苍穹霜羽狮鹫（飞行坐骑）',
              canFly: true,
              speedMultiplier: 1.75,
              perkZh: '具备高空飞行能力，可自由登临星陨浮岛与风暴云顶尖塔奇遇秘境',
            },
          ],
        },
        failEffects: {
          prosperityDelta: 5,
          factionDeltas: { border_wardens: 8 },
          guildGp: 40,
          goldDelta: 80,
          xpDelta: 220,
        },
      },
      {
        id: 'choice_e04_duel_ace_spear_martial',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【邀战炎枪】拔剑请教榜首瓦尔特三招印证自身器量',
        shortLabelZh: '迎接S阶榜首炎枪三招印证器量',
        summaryZh: '迎接S阶榜首炎枪三招印证器量',
        resolutionNarrativeZh:
          '赤红枪芒如流星坠地，你硬生生架住第三记破军突刺并反削断其一缕披风！瓦尔特仰天大笑：“好胆魄！这头备用的苍穹霜羽狮鹫配得上你们小队！”',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { border_wardens: 20, copperanvil_dwarves: 10 },
          guildGp: 125,
          goldDelta: 240,
          xpDelta: 590,
          unlockedMounts: [
            {
              id: 'mount_crimson_meteor_sky_gryphon',
              nameZh: '苍穹霜羽狮鹫（飞行坐骑）',
              canFly: true,
              speedMultiplier: 1.75,
              perkZh: '具备高空飞行能力，可自由登临星陨浮岛与风暴云顶尖塔奇遇秘境',
            },
          ],
        },
      },
      {
        id: 'choice_e04_feast_for_vanguard',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【浓汤犒师】为刚出深渊的绯红流星团现烹驱寒浓汤',
        shortLabelZh: '现烹驱寒辛香浓汤犒劳远征王牌',
        summaryZh: '现烹驱寒辛香浓汤犒劳远征王牌',
        requirements: {
          minCookingLevel: 2,
          acceptedDishTags: ['soup', 'stew', 'rib', 'steak', 'roast', 'handmade_meal'],
          fallbackAllowRawIngredients: ['crimson_slime_spice', 'owlbear_prime_tenderloin'],
        },
        resolutionNarrativeZh:
          '滚烫辛香浓汤驱散了深渊阴寒，绯红流星团全员精神大振，瓦尔特不仅共享了深渊迷宫情报，更把团里驯养的苍穹霜羽狮鹫托付给你助战高空秘境！',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { border_wardens: 16, wayfarer_guild: 14 },
          guildGp: 110,
          goldDelta: 180,
          xpDelta: 540,
          unlockedMounts: [
            {
              id: 'mount_crimson_meteor_sky_gryphon',
              nameZh: '苍穹霜羽狮鹫（飞行坐骑）',
              canFly: true,
              speedMultiplier: 1.75,
              perkZh: '具备高空飞行能力，可自由登临星陨浮岛与风暴云顶尖塔奇遇秘境',
            },
          ],
        },
      },
    ],
  },

  {
    id: 'enc_e05_lost_scribe_cartographer',
    category: 'ADVENTURER_CAMARADERIE',
    titleZh: '《迷宫脱出救援：受困的生活系制图师与采药学徒》',
    subtitleZh: '护住每一位绘图的同伴，版图方能延伸至地平线',
    summaryZh: '制图师与药徒携西境矿脉图受困，遭灰矮人围堵',
    briefZh: '制图师与药徒携西境矿脉图受困，遭灰矮人围堵',
    settlementId: 'dungeon_coldiron_delve',
    beaconArchetype: 'distress_caravan_campfire',
    defaultActiveOnBoot: false,
    worldPos: { x: -232.0, y: 7.9, z: -120.0 },
    recommendedLevel: 4,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['副职业制图师 诺伦', '大地人采药少女 莉赛特'],
    openingNarrativeZh:
      '寒铁矿坑外层塌方裂隙内，制图师诺伦与采药少女死护《西境灵泉矿脉全图》，被五名灰矮人掠奴斥候堵在矿车后。',
    choices: [
      {
        id: 'choice_e05_break_siege_martial',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【强攻护图】借矿车掩体击溃灰矮人斥候护送两人归哨',
        shortLabelZh: '击溃灰矮人斥候护送制图师归哨',
        summaryZh: '击溃灰矮人斥候护送制图师归哨',
        resolutionNarrativeZh:
          '灰矮人斥候丢盔弃甲逃回地底，诺伦感激地奉上亲手绘制的矿脉抄本与岩隙珍稀菌种！',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { copperanvil_dwarves: 16, myconid_spore_choir: 8, wayfarer_guild: 10 },
          guildGp: 72,
          goldDelta: 155,
          xpDelta: 350,
          unlockedSeeds: [{ id: 'seed_coldiron_glowcap_spore', nameZh: '寒铁荧光灵蕈菌种', count: 5 }],
        },
      },
      {
        id: 'choice_e05_flashbang_stealth_extract',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '隐匿',
        ability: 'DEX',
        dc: 13,
        labelZh: '【强光脱出】投镁粉照明弹致盲敌群自通风暗道撤离',
        shortLabelZh: '投镁粉闪光致盲灰矮人暗道脱出',
        summaryZh: '投镁粉闪光致盲灰矮人暗道脱出',
        resolutionNarrativeZh:
          '刺目白光令灰矮人捂眼惨叫，你带着两名学者悄无声息滑出古矿道，兵不血刃大获全胜！',
        failNarrativeZh:
          '碎石声惊动了哨兵，短暂交手击退追兵后依然平安将两人带出险境。',
        effects: {
          prosperityDelta: 13,
          factionDeltas: { copperanvil_dwarves: 14, starfall_arcanists: 10 },
          guildGp: 68,
          goldDelta: 140,
          xpDelta: 330,
          items: [{ id: 'itm_western_hidden_vein_atlas', nameZh: '西境隐秘矿脉手绘全图', count: 1 }],
        },
        failEffects: {
          prosperityDelta: 6,
          factionDeltas: { copperanvil_dwarves: 8 },
          guildGp: 30,
          goldDelta: 60,
          xpDelta: 150,
        },
      },
      {
        id: 'choice_e05_guild_flare_relief',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'D',
        labelZh: '【鸣哨合围】吹响斥候铜哨召巡山矮人重盾卫里应外合',
        shortLabelZh: '鸣斥候铜哨召矮人重盾卫里应外合',
        summaryZh: '鸣斥候铜哨召矮人重盾卫里应外合',
        resolutionNarrativeZh:
          '矮人火枪齐射轰退掠奴队，制图师诺伦正式加入灰星公会舆图室持续为冒险者提供情报！',
        effects: {
          prosperityDelta: 15,
          factionDeltas: { copperanvil_dwarves: 18, wayfarer_guild: 12 },
          guildGp: 75,
          goldDelta: 150,
          xpDelta: 340,
        },
      },
    ],
  },

  {
    id: 'enc_e06_astrolabe_arcana_campfire_debate',
    category: 'ADVENTURER_CAMARADERIE',
    titleZh: '《星夜篝火推演：「星盘秘仪会」的世界法则辩论》',
    subtitleZh: '风味文字正在化作现实，星空篝火旁推演世界法则',
    summaryZh: '与「星盘秘仪会」夜坐观星，推演风味文本具现法则',
    briefZh: '与「星盘秘仪会」夜坐观星，推演风味文本具现法则',
    settlementId: 'settlement_starfall_observatory',
    beaconArchetype: 'distress_caravan_campfire',
    defaultActiveOnBoot: false,
    worldPos: { x: 248.0, y: 11.4, z: -218.0 },
    recommendedLevel: 6,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['灰星风云榜第三席「星盘秘仪会」团长 占星学者洛伦佐'],
    openingNarrativeZh:
      '星陨古驿篝火旁，「星盘秘仪会」学者洛伦佐指着铭文正发光实体化的古遗物，邀你共推“风味文本成真”的世界法则。',
    choices: [
      {
        id: 'choice_e06_world_law_deduction_int',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '奥秘',
        ability: 'INT',
        dc: 15,
        labelZh: '【法则推演】结合味觉觉醒提出心象与文本具现化定理',
        shortLabelZh: '提出心象认知与描述文本具现化定理',
        summaryZh: '提出心象认知与描述文本具现化定理',
        resolutionNarrativeZh:
          '洛伦佐拍案而起，眼镜片在篝火下闪过一道精光：“精辟！认知与契约本身就在改写世界物理法则！”他郑重将共同署名的论文呈报观星议会，并回赠你珍稀星界翼马坐骑缰绳与迷宫传送捷径坐标！',
        failNarrativeZh:
          '部分位面常数尚待实测验证，但这场深度学术夜话令双方受益匪浅。',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { starfall_arcanists: 22, sunken_bell_abbey: 10 },
          guildGp: 95,
          goldDelta: 190,
          xpDelta: 480,
          unlockedMounts: [
            {
              id: 'mount_starfall_astral_pegasus',
              nameZh: '星陨幻翼天马（飞行坐骑）',
              canFly: true,
              speedMultiplier: 1.8,
              perkZh: '踏空翱翔之星界天马，可自由抵达一切高空浮岛古碑与云顶奇遇',
            },
          ],
        },
        failEffects: {
          prosperityDelta: 5,
          factionDeltas: { starfall_arcanists: 9 },
          guildGp: 35,
          goldDelta: 70,
          xpDelta: 190,
        },
      },
      {
        id: 'choice_e06_brew_midnight_fish_tea',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【夜宵茶饭】烹制哲罗鲑茶泡饭款待彻夜观星学者',
        shortLabelZh: '烹制鲜鱼茶泡饭款待熬夜观星学者',
        summaryZh: '烹制鲜鱼茶泡饭款待熬夜观星学者',
        requirements: {
          minCookingLevel: 2,
          acceptedDishTags: ['fish', 'trout', 'taimen', 'soup', 'tea', 'handmade_meal'],
          fallbackAllowRawIngredients: ['frostlake_aurora_taimen', 'emerald_gorge_trout'],
        },
        resolutionNarrativeZh:
          '鲜美暖汤洗去通宵推演的疲惫，洛伦佐大为感动，不仅赠予秘藏的《星界夜宵提神食谱》，还将一匹已驯化的星陨幻翼天马借予你探索高空浮岛！',
        effects: {
          prosperityDelta: 13,
          factionDeltas: { starfall_arcanists: 18, wayfarer_guild: 10 },
          guildGp: 90,
          goldDelta: 160,
          xpDelta: 460,
          unlockedRecipes: ['recipe_starfall_aurora_ochazuke'],
          unlockedMounts: [
            {
              id: 'mount_starfall_astral_pegasus',
              nameZh: '星陨幻翼天马（飞行坐骑）',
              canFly: true,
              speedMultiplier: 1.8,
              perkZh: '踏空翱翔之星界天马，可自由抵达一切高空浮岛古碑与云顶奇遇',
            },
          ],
        },
      },
      {
        id: 'choice_e06_repel_rift_hounds',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【护仪驱犬】挡在星象仪前击退循魔力袭来的裂隙猎犬',
        shortLabelZh: '护卫黄铜星象仪击退相位裂隙猎犬',
        summaryZh: '护卫黄铜星象仪击退相位裂隙猎犬',
        resolutionNarrativeZh:
          '你守在黄铜浑天仪前寸步不让斩尽裂隙猎犬，助秘仪会顺利录得完整星轨图谱，获赠丰厚学术礼金！',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { starfall_arcanists: 18, border_wardens: 10 },
          guildGp: 88,
          goldDelta: 215,
          xpDelta: 450,
        },
      },
    ],
  },

  /* ------------------------------------------------------------------------
   * CATEGORY F — 【四季风物祭典奇遇】 (6 Items — Linked with Season System)
   * ---------------------------------------------------------------------- */
  {
    id: 'enc_f01_spring_sakura_windmill_sowing',
    category: 'SEASONAL_FESTIVAL',
    titleZh: '《春季风物诗：碎石峡谷樱花风车播种祭》',
    subtitleZh: '春风吹转千枚樱色风车，军民并肩播下新岁金麦',
    summaryZh: '碎石峡谷樱色风车满挂，军民共迎春耕播种祭',
    briefZh: '碎石峡谷樱色风车满挂，军民共迎春耕播种祭',
    settlementId: 'anchor_mill_gorge',
    beaconArchetype: 'seasonal_festival_pavilion',
    defaultActiveOnBoot: false,
    worldPos: { x: 16.5, y: 6.1, z: 26.5 },
    recommendedLevel: 1,
    requiresFlyingMount: false,
    seasonRequirement: SEASONS.SPRING,
    earthlingActorsZh: ['碎石驿长老 欧文', '手持樱花风车的大地人农家孩童与灰星接待员艾莉西亚'],
    openingNarrativeZh:
      '冰雪初融的碎石峡谷挂满粉白樱色纸风车，大地人农夫与休整冒险者齐聚河畔梯田，共迎春耕播种盛典。',
    choices: [
      {
        id: 'choice_f01_cook_spring_bamboo_feast',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【春笋樱鳟】支大锅烹鲜嫩春笋虹鳟汤招待春耕乡亲',
        shortLabelZh: '支锅现烹春笋虹鳟汤招待春耕乡亲',
        summaryZh: '支锅现烹春笋虹鳟汤招待春耕乡亲',
        requirements: {
          minCookingLevel: 1,
          acceptedDishTags: ['trout', 'soup', 'tart', 'parfait', 'honey', 'handmade_meal'],
          fallbackAllowRawIngredients: ['emerald_gorge_trout', 'highland_honey'],
        },
        resolutionNarrativeZh:
          '清甜春汤伴着漫天樱瓣飘香，大地人老少与冒险者手拉手围着水车跳起丰收圆舞！村长将世代珍藏的【樱风早熟灵麦良种】赠予你的农场，整座碎石峡谷繁荣度飙升！',
        effects: {
          prosperityDelta: 20,
          factionDeltas: { wayfarer_guild: 16, emerald_circle_druids: 14, border_wardens: 10 },
          guildGp: 65,
          goldDelta: 120,
          xpDelta: 280,
          unlockedSeeds: [{ id: 'seed_spring_sakura_spirit_wheat', nameZh: '阳春特供樱风早熟灵麦种', count: 8 }],
          unlockedRecipes: ['recipe_spring_sakura_trout_clear_soup'],
        },
      },
      {
        id: 'choice_f01_lead_sowing_blessing_cha',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '表演',
        ability: 'CHA',
        dc: 12,
        labelZh: '【敲铃领唱】敲响水车铜铃领唱迎春歌谣鼓舞春耕',
        shortLabelZh: '敲水车铜铃领唱迎春歌谣振奋农事',
        summaryZh: '敲水车铜铃领唱迎春歌谣振奋农事',
        resolutionNarrativeZh:
          '清朗歌声回荡河谷，上百枚纸风车随风齐转，春耕进度一日千里，获颁祭典荣誉花环与良种！',
        failNarrativeZh:
          '虽忘了一句古老歌词引来善意欢笑，热闹气氛反而令祭典更加亲切融洽。',
        effects: {
          prosperityDelta: 15,
          factionDeltas: { wayfarer_guild: 12, emerald_circle_druids: 12 },
          guildGp: 50,
          goldDelta: 95,
          xpDelta: 230,
          unlockedSeeds: [{ id: 'seed_spring_sakura_spirit_wheat', nameZh: '阳春特供樱风早熟灵麦种', count: 4 }],
        },
        failEffects: {
          prosperityDelta: 8,
          factionDeltas: { wayfarer_guild: 6 },
          guildGp: 25,
          goldDelta: 40,
          xpDelta: 120,
        },
      },
      {
        id: 'choice_f01_chase_field_moles_martial',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【剑背护垄】巧用剑背不伤麦垄驱赶偷种胖地鼠群',
        shortLabelZh: '不伤麦垄巧驱偷吃春种的地鼠怪',
        summaryZh: '不伤麦垄巧驱偷吃春种的地鼠怪',
        resolutionNarrativeZh:
          '滑稽的胖地鼠怪抱头逃回山林，新播灵麦毫发无损，农夫们欢呼着送上春祭礼篮！',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { border_wardens: 12, wayfarer_guild: 10 },
          guildGp: 52,
          goldDelta: 105,
          xpDelta: 240,
        },
      },
    ],
  },

  {
    id: 'enc_f02_spring_emerald_sprout_fair',
    category: 'SEASONAL_FESTIVAL',
    titleZh: '《春季风物诗：翠环圣林百花新芽交换市集》',
    subtitleZh: '春分晨露未干，交换的每颗灵种皆成跨族绿荫',
    summaryZh: '翠环圣林春分新芽市集开张，可易物换珍稀灵种',
    briefZh: '翠环圣林春分新芽市集开张，可易物换珍稀灵种',
    settlementId: 'settlement_emerald_grove',
    beaconArchetype: 'seasonal_festival_pavilion',
    defaultActiveOnBoot: false,
    worldPos: { x: -260.0, y: 6.5, z: 40.0 },
    recommendedLevel: 2,
    requiresFlyingMount: false,
    seasonRequirement: SEASONS.SPRING,
    earthlingActorsZh: ['大德鲁伊 瑟兰妮·苔冠', '四方赶来的花农、药师与猫耳斥候妮克丝'],
    openingNarrativeZh:
      '春分荧光铃兰盛放，翠环德鲁伊摆开一年一度的百花新芽市集，准许旅人以佳肴、奇物或功绩换取罕见药草母株。',
    choices: [
      {
        id: 'choice_f02_barter_honey_herbal_tea',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【花茶易种】献手制蜂蜜花茶与长老交换翡翠灵芽种',
        shortLabelZh: '以手制花蜜茶点交换翡翠灵芽母种',
        summaryZh: '以手制花蜜茶点交换翡翠灵芽母种',
        requirements: {
          minCookingLevel: 1,
          acceptedDishTags: ['parfait', 'tea', 'honey', 'tart', 'herb', 'handmade_meal'],
          fallbackAllowRawIngredients: ['highland_honey', 'moonpetal_herb'],
        },
        resolutionNarrativeZh:
          '清雅蜜茶赢得树灵青睐，瑟兰妮亲自赠予你一整袋【春分翡翠甘露草母种】与自然祝福！',
        effects: {
          prosperityDelta: 17,
          factionDeltas: { emerald_circle_druids: 18, sunken_bell_abbey: 8, myconid_spore_choir: 8 },
          guildGp: 60,
          goldDelta: 110,
          xpDelta: 270,
          unlockedSeeds: [{ id: 'seed_vernal_emerald_ambrosia', nameZh: '春分翡翠甘露草良种', count: 7 }],
        },
      },
      {
        id: 'choice_f02_botany_identification_int',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '自然',
        ability: 'INT',
        dc: 13,
        labelZh: '【百草擂台】登市集盲辨三十种奇花药性擂台夺魁',
        shortLabelZh: '盲辨三十种奇花异草药性挑战夺魁',
        summaryZh: '盲辨三十种奇花异草药性挑战夺魁',
        resolutionNarrativeZh:
          '你连幽暗地域罕见的变种荧光孢草都分毫不差地道出习性，全场药师叹服，荣膺春芽市集博学桂冠！',
        failNarrativeZh:
          '最后一株双生幻叶草辨错年份，仍获优胜安慰种子袋。',
        effects: {
          prosperityDelta: 15,
          factionDeltas: { emerald_circle_druids: 16, starfall_arcanists: 8 },
          guildGp: 58,
          goldDelta: 125,
          xpDelta: 260,
          unlockedSeeds: [{ id: 'seed_vernal_emerald_ambrosia', nameZh: '春分翡翠甘露草良种', count: 5 }],
        },
        failEffects: {
          prosperityDelta: 6,
          factionDeltas: { emerald_circle_druids: 7 },
          guildGp: 24,
          goldDelta: 45,
          xpDelta: 120,
        },
      },
      {
        id: 'choice_f02_guild_herbalist_charter',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'D',
        labelZh: '【保底统购】代表公会药剂部签全年春草保底收购约',
        shortLabelZh: '签定公会春季药草保底统购契约',
        summaryZh: '签定公会春季药草保底统购契约',
        resolutionNarrativeZh:
          '保底契约令偏远山村花农再无滞销之忧，圣林周边村落一片欢腾兴旺！',
        effects: {
          prosperityDelta: 18,
          factionDeltas: { emerald_circle_druids: 16, wayfarer_guild: 14 },
          guildGp: 65,
          goldDelta: 135,
          xpDelta: 280,
        },
      },
    ],
  },

  {
    id: 'enc_f03_summer_greyhaven_lantern_angling',
    category: 'SEASONAL_FESTIVAL',
    titleZh: '《夏季风物诗：灰港河灯夜钓王大赛》',
    subtitleZh: '三千河灯映暗河如星汉，竞钓仲夏琉璃幻光鱼王',
    summaryZh: '灰港三千河灯映夜，两派罢斗同台竞钓仲夏鱼王',
    briefZh: '灰港三千河灯映夜，两派罢斗同台竞钓仲夏鱼王',
    settlementId: 'settlement_greyhaven_port',
    beaconArchetype: 'seasonal_festival_pavilion',
    defaultActiveOnBoot: false,
    worldPos: { x: -60.0, y: 3.5, z: 264.0 },
    recommendedLevel: 3,
    requiresFlyingMount: false,
    seasonRequirement: SEASONS.SUMMER,
    earthlingActorsZh: ['魔物主厨 巴尔托', '盲眼船长 科尔·黑潮', '全境垂钓好手与游侠加鲁克'],
    openingNarrativeZh:
      '仲夏夜灰港放下三千暖黄祈愿河灯，一年一度的夜钓王大赛鸣锣开竿，走私客与行商护卫皆屏息盯紧水面浮漂！',
    choices: [
      {
        id: 'choice_f03_angle_summer_lantern_kingfish',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '求生',
        ability: 'WIS',
        dc: 14,
        labelZh: '【竞钓鱼王】循河灯明暗回旋水眼抛竿钓仲夏幻光鲤',
        shortLabelZh: '循灯影回水抛竿竞钓仲夏琉璃鲤',
        summaryZh: '循灯影回水抛竿竞钓仲夏琉璃鲤',
        resolutionNarrativeZh:
          '鱼竿弯成惊心动魄的满月！经过三十息控线博弈，一尾通体流转金色星斑的巨型琉璃幻光鲤跃出河灯水面！全场掌声雷动，巴尔托与科尔船长共同为你颁发【灰港夜钓王金浮漂】与丰厚奖金！',
        failNarrativeZh:
          '鱼王在最后一刻借暗流脱钩，但你钓获的一篓肥美夜光河鳗同样赢得了二等优胜奖！',
        effects: {
          prosperityDelta: 21,
          factionDeltas: { blackwake_syndicate: 18, wayfarer_guild: 18 },
          guildGp: 80,
          goldDelta: 240,
          xpDelta: 380,
          items: [{ id: 'itm_legendary_moonlight_bobber', nameZh: '夜钓魁首之仲夏琉璃夜光浮漂', count: 1 }],
          unlockedRecipes: ['recipe_summer_lantern_glazed_carp'],
        },
        failEffects: {
          prosperityDelta: 9,
          factionDeltas: { blackwake_syndicate: 8, wayfarer_guild: 8 },
          guildGp: 35,
          goldDelta: 85,
          xpDelta: 170,
        },
      },
      {
        id: 'choice_f03_charcoal_riverfood_stall',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【河灯炭烤】将鲜鱼河鳗架炭火刷酱现烤犒劳两岸',
        shortLabelZh: '栈桥支炭炉现烤鲜鱼河鳗犒百姓',
        summaryZh: '栈桥支炭炉现烤鲜鱼河鳗犒百姓',
        requirements: {
          minCookingLevel: 2,
          acceptedDishTags: ['fish', 'trout', 'eel', 'carp', 'skewer', 'roast', 'handmade_meal'],
          fallbackAllowRawIngredients: ['emerald_gorge_trout', 'sunken_shadow_eel'],
        },
        resolutionNarrativeZh:
          '滋滋冒油的蒲烧河鲜令整座河灯夜市沸腾，评委席全票授予你“仲夏食神特别大奖”，灰港夜市营业额创下历史新高！',
        effects: {
          prosperityDelta: 22,
          factionDeltas: { blackwake_syndicate: 16, wayfarer_guild: 20 },
          guildGp: 78,
          goldDelta: 210,
          xpDelta: 360,
          unlockedRecipes: ['recipe_summer_lantern_glazed_carp'],
        },
      },
      {
        id: 'choice_f03_guard_lantern_fleet_martial',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【快船护灯】驾平底船在外围驱逐循光袭来的铁甲沼鳄',
        shortLabelZh: '驾快船巡护灯阵击退搅局铁甲沼鳄',
        summaryZh: '驾快船巡护灯阵击退搅局铁甲沼鳄',
        resolutionNarrativeZh:
          '你立于船头干净利落击退三头巨鳄，保障三千盏祈愿河灯平安漂向远方，两岸居民齐声喝彩！',
        effects: {
          prosperityDelta: 17,
          factionDeltas: { blackwake_syndicate: 16, border_wardens: 12 },
          guildGp: 72,
          goldDelta: 190,
          xpDelta: 350,
        },
      },
    ],
  },

  {
    id: 'enc_f04_autumn_copperanvil_malt_tasting',
    category: 'SEASONAL_FESTIVAL',
    titleZh: '《秋季风物诗：铜砧麦浪丰收新酒品鉴会》',
    subtitleZh: '金秋橡木巨桶砸开酒塞，好肉与豪杰方配矮人新酿',
    summaryZh: '铜砧山堡砸开金秋头道烈啤巨桶，群豪佐肉品酒',
    briefZh: '铜砧山堡砸开金秋头道烈啤巨桶，群豪佐肉品酒',
    settlementId: 'settlement_copperanvil_hold',
    beaconArchetype: 'seasonal_festival_pavilion',
    defaultActiveOnBoot: false,
    worldPos: { x: -278.0, y: 9.5, z: -182.0 },
    recommendedLevel: 4,
    requiresFlyingMount: false,
    seasonRequirement: SEASONS.AUTUMN,
    earthlingActorsZh: ['宗师锻炉领主 索尔加·铜砧', '重盾卫索尔格林与西境送麦农夫团'],
    openingNarrativeZh:
      '金黄新麦堆满铜砧山堡广场，盾矮人抬出陈酿九十天的红橡木巨桶砸塞开饮，四方商贾与豪杰举杯共庆秋收。',
    choices: [
      {
        id: 'choice_f04_serve_autumn_roast_platter',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【炙肉佐酒】端蜜汁肋排配新酿黑啤引爆品酒盛典',
        shortLabelZh: '以蜜汁炙烤魔物厚排佐新酿黑啤',
        summaryZh: '以蜜汁炙烤魔物厚排佐新酿黑啤',
        requirements: {
          minCookingLevel: 2,
          acceptedDishTags: ['rib', 'steak', 'boar', 'owlbear', 'roast', 'stew', 'handmade_meal'],
          fallbackAllowRawIngredients: ['wild_boar_rib', 'owlbear_prime_tenderloin'],
        },
        resolutionNarrativeZh:
          '焦脆肉排遇上冰爽醇厚的头道金麦新酒，索尔加领主连拍三下大腿高呼痛快，当场赐予你【铜砧皇家金麦酒母配方】与一匹披挂矮人符文甲的重装山羊坐骑！',
        effects: {
          prosperityDelta: 22,
          factionDeltas: { copperanvil_dwarves: 22, wayfarer_guild: 14 },
          guildGp: 85,
          goldDelta: 220,
          xpDelta: 410,
          unlockedRecipes: ['recipe_autumn_copperanvil_amber_ale_roast'],
          unlockedMounts: [
            {
              id: 'mount_copperanvil_runehorn_ram',
              nameZh: '铜砧符文重甲盘羊坐骑',
              canFly: false,
              speedMultiplier: 1.4,
              perkZh: '无视陡峭山地减速，负重上限大幅提升',
            },
          ],
        },
      },
      {
        id: 'choice_f04_seven_barrel_toast_con',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '运动',
        ability: 'CON',
        dc: 15,
        labelZh: '【七桶盲品】连饮七桶矿泉烈啤精准道出麦芽火候',
        shortLabelZh: '盲品七桶矮人烈啤道破产地火候',
        summaryZh: '盲品七桶矮人烈啤道破产地火候',
        resolutionNarrativeZh:
          '你不仅千杯不醉，更一口尝出第三杯掺入了霜松雪水与烟熏泥煤麦芽！矮人酿酒宗师惊为知音，奉上金秋酿酒大奖！',
        failNarrativeZh:
          '喝到第六杯时脚下一软趴上木桌，但酣畅酒品同样赢得了满堂矮人的兄弟情谊！',
        effects: {
          prosperityDelta: 18,
          factionDeltas: { copperanvil_dwarves: 20 },
          guildGp: 75,
          goldDelta: 195,
          xpDelta: 380,
          unlockedSeeds: [{ id: 'seed_autumn_amber_brewing_hops', nameZh: '铜砧金秋琥珀酒花种', count: 6 }],
        },
        failEffects: {
          prosperityDelta: 8,
          factionDeltas: { copperanvil_dwarves: 10 },
          guildGp: 32,
          goldDelta: 65,
          xpDelta: 160,
        },
      },
      {
        id: 'choice_f04_sign_autumn_grain_charter',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'C',
        labelZh: '【秋粮联运】促成灰铁车队与铜砧酒坊签秋麦直运契',
        shortLabelZh: '促成灰铁车队与矮人酒坊秋麦联运',
        summaryZh: '促成灰铁车队与矮人酒坊秋麦联运',
        resolutionNarrativeZh:
          '千车新麦直达山堡酒窖，农夫与矮人双赢欢庆，铜砧山堡一跃迈入繁荣盛景！',
        effects: {
          prosperityDelta: 20,
          factionDeltas: { copperanvil_dwarves: 18, wayfarer_guild: 18 },
          guildGp: 80,
          goldDelta: 210,
          xpDelta: 390,
        },
      },
    ],
  },

  {
    id: 'enc_f05_autumn_ravencrown_libra_fair',
    category: 'SEASONAL_FESTIVAL',
    titleZh: '《秋季风物诗：鸦冠天平万商金秋博览会》',
    subtitleZh: '鎏金天平花车矗立广场，异界奇思与千年手艺竞辉',
    summaryZh: '鸦冠金秋天平万商博览会启幕，十方百业同台竞辉',
    briefZh: '鸦冠金秋天平万商博览会启幕，十方百业同台竞辉',
    settlementId: 'anchor_high_town',
    beaconArchetype: 'seasonal_festival_pavilion',
    defaultActiveOnBoot: false,
    worldPos: { x: 192.0, y: 7.1, z: -78.0 },
    recommendedLevel: 4,
    requiresFlyingMount: false,
    seasonRequirement: SEASONS.AUTUMN,
    earthlingActorsZh: ['总账房 霍尔顿·铁秤', '总会长 雷恩哈特·断钢', '鸦冠市民与各族巡游摊主'],
    openingNarrativeZh:
      '鸦冠中心广场竖起象征公平互市的巨型鎏金天平花车，十大阵营行商、铁匠与冒险者美食摊汇成金秋盛会。',
    choices: [
      {
        id: 'choice_f05_exhibit_adventure_cuisine_and_crafts',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【圆桌展摊】展销手作星级甜点与迷宫奇物夺人气魁首',
        shortLabelZh: '开设圆桌美食奇物展摊夺人气魁首',
        summaryZh: '开设圆桌美食奇物展摊夺人气魁首',
        requirements: {
          minCookingLevel: 2,
          acceptedDishTags: ['pancake', 'tart', 'parfait', 'burger', 'steak', 'trout', 'handmade_meal'],
          fallbackAllowRawIngredients: ['highland_honey', 'dragonblood_amber'],
        },
        resolutionNarrativeZh:
          '你的展位前从清晨排到日暮，大地人贵族与平民争相抢购异界风味美食！天平祭组委会向你颁发【金秋万商天平大勋章】，鸦冠边城商业繁荣度直冲巅峰！',
        effects: {
          prosperityDelta: 24,
          factionDeltas: { wayfarer_guild: 22, starfall_arcanists: 12, copperanvil_dwarves: 12 },
          guildGp: 95,
          goldDelta: 320,
          xpDelta: 450,
          items: [{ id: 'itm_golden_libra_festival_medallion', nameZh: '万商金秋天平祭荣誉勋章', count: 1 }],
        },
      },
      {
        id: 'choice_f05_arbitrate_fair_dispute_cha',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '游说',
        ability: 'CHA',
        dc: 14,
        labelZh: '【天平联名】调解矮人铁器与附魔摊纠纷促成套装联名',
        shortLabelZh: '调解铁匠与附魔摊定价促套装联名',
        summaryZh: '调解铁匠与附魔摊定价促套装联名',
        resolutionNarrativeZh:
          '你提议推出“铜砧冷铁剑胚 + 星陨星火附魔”天平祭限定联名礼盒，两家销量瞬间翻番，全场商贾对你的商业智慧佩服得五体投地！',
        failNarrativeZh:
          '两家摊主各自保留独立定价，但在你的调停下和气收场互道祝贺。',
        effects: {
          prosperityDelta: 20,
          factionDeltas: { copperanvil_dwarves: 16, starfall_arcanists: 16, wayfarer_guild: 16 },
          guildGp: 88,
          goldDelta: 260,
          xpDelta: 420,
        },
        failEffects: {
          prosperityDelta: 8,
          factionDeltas: { wayfarer_guild: 8 },
          guildGp: 35,
          goldDelta: 80,
          xpDelta: 175,
        },
      },
      {
        id: 'choice_f05_tournament_exhibition_bout',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【压轴演武】登天平演武台展现华丽剑技引爆欢呼',
        shortLabelZh: '登祭典演武台献技引爆全城欢呼',
        summaryZh: '登祭典演武台献技引爆全城欢呼',
        resolutionNarrativeZh:
          '精彩绝伦的攻防演武赢得满城喝彩，城中少年纷纷立志登记成为正直守信的灰星冒险者！',
        effects: {
          prosperityDelta: 18,
          factionDeltas: { border_wardens: 18, wayfarer_guild: 14 },
          guildGp: 90,
          goldDelta: 250,
          xpDelta: 430,
        },
      },
    ],
  },

  {
    id: 'enc_f06_winter_solstice_aurora_vigil',
    category: 'SEASONAL_FESTIVAL',
    titleZh: '《冬季风物诗：星陨霜松冬至极光守夜盛宴》',
    subtitleZh: '漫长极夜里，绚烂极光与百人铁锅便是共同的黎明',
    summaryZh: '北峡十堆巨火映极光，军民围炉共守冬至极夜',
    briefZh: '北峡十堆巨火映极光，军民围炉共守冬至极夜',
    settlementId: 'settlement_frostpine_outpost',
    beaconArchetype: 'seasonal_festival_pavilion',
    defaultActiveOnBoot: false,
    worldPos: { x: 58.0, y: 10.1, z: -180.0 },
    recommendedLevel: 5,
    requiresFlyingMount: false,
    seasonRequirement: SEASONS.WINTER,
    earthlingActorsZh: ['独眼统领 伊格纳茨', '占星导师 艾洛温·星轨', '守夜军民与各大冒险团代表'],
    openingNarrativeZh:
      '翠绿紫金极光横跨北峡雪峰，霜松营地点起十堆守夜巨火抵御冬至深渊寒潮，全境军民围炉共赴极光守夜盛宴。',
    choices: [
      {
        id: 'choice_f06_cauldron_winter_cream_stew',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【百人巨釜】掌中央巨锅烹冬至极光奶油鲑鱼浓汤',
        shortLabelZh: '主掌巨釜烹冬至奶油鲑鱼汤暖全营',
        summaryZh: '主掌巨釜烹冬至奶油鲑鱼汤暖全营',
        requirements: {
          minCookingLevel: 2,
          acceptedDishTags: ['stew', 'soup', 'taimen', 'trout', 'fish', 'rib', 'handmade_meal'],
          fallbackAllowRawIngredients: ['frostlake_aurora_taimen', 'emerald_gorge_trout', 'wild_boar_rib'],
        },
        resolutionNarrativeZh:
          '奶白醇厚的滚烫炖菜盛入数百只木碗，极光映照着每一张挂满笑容与热汗的脸庞——不论大地人还是冒险者，在这一刻早已不分彼此！全体守夜人获得持续整季的极光守护祝福，北峡烽火台一举跃升为冰雪中的繁荣灯塔！',
        effects: {
          prosperityDelta: 25,
          factionDeltas: { border_wardens: 22, starfall_arcanists: 18, sunken_bell_abbey: 14, wayfarer_guild: 14 },
          guildGp: 110,
          goldDelta: 260,
          xpDelta: 520,
          unlockedRecipes: ['recipe_winter_solstice_aurora_chowder'],
          unlockedSeeds: [{ id: 'seed_aurora_frostflower', nameZh: '冬至极光冰晶花良种', count: 6 }],
        },
      },
      {
        id: 'choice_f06_solstice_star_omen_reading',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '宗教',
        ability: 'WIS',
        dc: 15,
        labelZh: '【极光祝祷】偕导师引极光净除晦气宣告黎明必至',
        shortLabelZh: '协同观星导师引极光折射净除晦气',
        summaryZh: '协同观星导师引极光折射净除晦气',
        resolutionNarrativeZh:
          '极光化作柔和金雨洒落营地，驱散了笼罩北境数月的不安阴霾，十方阵营士气空前高涨！',
        failNarrativeZh:
          '寒风吹散了半段祝词，但真挚誓言依然温暖了每一位守夜将士的胸膛。',
        effects: {
          prosperityDelta: 21,
          factionDeltas: { starfall_arcanists: 20, sunken_bell_abbey: 18, border_wardens: 16 },
          guildGp: 98,
          goldDelta: 230,
          xpDelta: 480,
        },
        failEffects: {
          prosperityDelta: 9,
          factionDeltas: { border_wardens: 10 },
          guildGp: 38,
          goldDelta: 80,
          xpDelta: 200,
        },
      },
      {
        id: 'choice_f06_guild_united_watch_oath',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'B',
        labelZh: '【守夜盟誓】联署北境共同防御宣言彻夜巡护雪线',
        shortLabelZh: '联署冬至共同防御宣言巡护北峡',
        summaryZh: '联署冬至共同防御宣言巡护北峡',
        resolutionNarrativeZh:
          '双剑星辰旗与苍狼战旗在极光下并肩飘扬，任何深渊魔物终夜不敢越雷池一步！',
        effects: {
          prosperityDelta: 23,
          factionDeltas: { border_wardens: 24, silver_dawn_inquisition: 12, wayfarer_guild: 14 },
          guildGp: 105,
          goldDelta: 250,
          xpDelta: 500,
        },
      },
    ],
  },

  /* ------------------------------------------------------------------------
   * S-RANK COLOSSAL WORLD BOSS CRUSADES — 四大巨型世界 Boss 远征古战场 (76m ~ 108m)
   * ---------------------------------------------------------------------- */
  {
    id: 'enc_c07_imperial_colosseum_behemoth',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《古战场讨伐：残破帝国角斗场的裂冠巨兽王》',
    subtitleZh: '八十八米双层大理石残垣之内，披甲雷霆贝希摩斯震碎沙场',
    summaryZh: '古帝国双层角斗场苏醒披甲巨兽王，需联军合击破甲',
    briefZh: '古帝国双层角斗场苏醒披甲巨兽王，需联军合击破甲',
    settlementId: 'anchor_high_town',
    beaconArchetype: 'crimson_anomaly_rift',
    arenaArchetypeId: 'shattered_imperial_colosseum',
    bossBodyScaleClass: 'colossal_titan',
    isColossalWorldBoss: true,
    isWorldRaidAnomaly: false,
    defaultActiveOnBoot: true,
    worldPos: { x: 356.0, y: 6.8, z: -208.0 },
    recommendedLevel: 8,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['鸦冠重甲讨伐团统领 瓦伦丁', '古角斗场守墓老剑斗士 塞维鲁'],
    openingNarrativeZh:
      '东境荒原矗立着直径八十八米的古帝国双层大理石角斗场遗迹；中央五十二米沙场上，身披古代青铜破城甲的裂冠雷霆贝希摩斯正咆哮踏碎石柱，唯有借助外环重型攻城弩炮与铁闸门楼方能遏制其狂暴冲锋！',
    choices: [
      {
        id: 'choice_c07_colosseum_ballista_crossfire',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【重弩锁兽】诱入五十二米沙场中心齐射破龙重弩贯甲',
        shortLabelZh: '诱入中央沙场以双侧攻城重弩破甲斩首',
        summaryZh: '诱入中央沙场以双侧攻城重弩破甲斩首',
        resolutionNarrativeZh:
          '前卫死死钉在角斗场沙地中央吸引巨兽王冲锋，两侧大理石拱廊上的巨型攻城弩炮轰然齐射！碗口粗的冷铁倒刺巨矢洞穿贝希摩斯肩甲将其钉入沙场，你腾空跃起一剑斩碎其雷霆核心，整座东境边城为之沸腾！',
        effects: {
          prosperityDelta: 26,
          restoreShops: true,
          factionDeltas: { wayfarer_guild: 22, border_wardens: 20, silver_dawn_inquisition: 14 },
          guildGp: 160,
          goldDelta: 520,
          xpDelta: 960,
          items: [{ id: 'itm_colosseum_behemoth_horn', nameZh: '古角斗场巨兽王雷霆断角', count: 2 }],
        },
      },
      {
        id: 'choice_c07_portcullis_trap_tactics',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '历史',
        ability: 'INT',
        dc: 16,
        labelZh: '【古闸断角】复原角斗场兽栏千斤铁闸卡死巨兽冲锋势',
        shortLabelZh: '计算冲锋步幅落下古角斗场千斤铁闸制敌',
        summaryZh: '计算冲锋步幅落下古角斗场千斤铁闸制敌',
        resolutionNarrativeZh:
          '你识破古帝国驯兽机关图谱，在贝希摩斯低头狂奔撞入凯旋拱门的刹那斩断配重索！双墩千斤冷铁闸门轰然砸落死死卡住巨兽双角，讨伐联军兵不血刃完成合围歼灭！',
        failNarrativeZh:
          '铁闸滑轨锈蚀慢了半拍仅撞裂巨兽半边肩甲，但仍大幅迟滞其行动，助讨伐队苦战取胜。',
        effects: {
          prosperityDelta: 24,
          restoreShops: true,
          factionDeltas: { starfall_arcanists: 18, wayfarer_guild: 20 },
          guildGp: 145,
          goldDelta: 460,
          xpDelta: 880,
        },
        failEffects: {
          prosperityDelta: 12,
          restoreShops: true,
          factionDeltas: { wayfarer_guild: 10 },
          guildGp: 65,
          goldDelta: 190,
          xpDelta: 400,
        },
      },
      {
        id: 'choice_c07_guild_grand_crusade',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'B',
        labelZh: '【圆桌大型远征】签发二十四人大型团队讨伐令分队轮战',
        shortLabelZh: '以B阶铭牌调度四支冒险分队轮番控场强攻',
        summaryZh: '以B阶铭牌调度四支冒险分队轮番控场强攻',
        resolutionNarrativeZh:
          '四支满编小队按双层拱廊高低射界严密分工，仇恨交接如钟表齿轮般精准无误，创下剑湾大型古战场零伤亡讨伐典范！',
        effects: {
          prosperityDelta: 25,
          restoreShops: true,
          factionDeltas: { wayfarer_guild: 24, border_wardens: 18 },
          guildGp: 155,
          goldDelta: 490,
          xpDelta: 920,
        },
      },
    ],
  },

  {
    id: 'enc_c08_meteor_crater_elder_dragon',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《古战场讨伐：陨星焦坑的灾厄古红龙王》',
    subtitleZh: '九十六米焦黑玄武岩巨坑熔火翻涌，镇龙铁链崩鸣欲裂',
    summaryZh: '九十六米陨星龙炎巨坑盘踞灾厄古龙，需锁链锚定屠龙',
    briefZh: '九十六米陨星龙炎巨坑盘踞灾厄古龙，需锁链锚定屠龙',
    settlementId: 'settlement_copperanvil_hold',
    beaconArchetype: 'crimson_anomaly_rift',
    arenaArchetypeId: 'scorched_dragon_impact_crater',
    bossBodyScaleClass: 'apex_calamity_dragon',
    isColossalWorldBoss: true,
    isWorldRaidAnomaly: false,
    defaultActiveOnBoot: true,
    worldPos: { x: -438.0, y: 8.4, z: -348.0 },
    recommendedLevel: 9,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['铜砧屠龙铁卫长 索尔加·碎龙锤', '星陨龙语观测官 赛琳'],
    openingNarrativeZh:
      '西北荒原被天外陨星与龙炎轰出直径逾九十六米的焦黑玄武岩巨坑，外圈嶙峋熔岩黑石壁如巨齿翘起，龟裂地面流淌暗红余烬；翼展遮天的灾厄古红龙王盘踞坑底，唯有激发环坑四座镇龙黑铁巨链桩方能锁死其腾空龙威！',
    choices: [
      {
        id: 'choice_c08_bind_dragon_chains_and_slay',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【四链锁龙】激活环坑四座镇龙黑铁巨链桩拽落古龙斩逆鳞',
        shortLabelZh: '激发四座镇龙黑铁链桩拽落古龙强斩逆鳞',
        summaryZh: '激发四座镇龙黑铁链桩拽落古龙强斩逆鳞',
        resolutionNarrativeZh:
          '四根碗口粗的黑铁锁龙巨链自玄武岩坑壁轰鸣绷紧，将振翅欲飞的灾厄古红龙王硬生生拽砸回余烬坑底！你踏着滚烫熔岩裂纹疾冲而上，全力一击贯穿龙颈逆鳞，漫天龙炎化作璀璨金红星雨消散！',
        effects: {
          prosperityDelta: 28,
          restoreShops: true,
          factionDeltas: { copperanvil_dwarves: 26, border_wardens: 22, starfall_arcanists: 16 },
          guildGp: 185,
          goldDelta: 680,
          xpDelta: 1200,
          items: [{ id: 'itm_calamity_dragon_heartscale', nameZh: '灾厄古红龙炉心逆鳞', count: 2 }],
        },
      },
      {
        id: 'choice_c08_geothermal_vent_overload',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '奥秘',
        ability: 'INT',
        dc: 17,
        labelZh: '【逆引地火】导引巨坑余烬地脉反冲古龙吐息胸腔',
        shortLabelZh: '逆转巨坑熔岩喷口相位令古龙吐息反噬',
        summaryZh: '逆转巨坑熔岩喷口相位令古龙吐息反噬',
        resolutionNarrativeZh:
          '你在古龙深吸一口气蓄力焚城龙息的刹那引爆坑底压力地火阀，逆向魔力乱流令龙炎在其喉间炸膛重创，铜砧铁卫趁势一举将其讨平！',
        failNarrativeZh:
          '地火反冲偏离半丈仅灼伤龙翼，但成功封死其高空俯冲能力，联军历经鏖战终获全胜。',
        effects: {
          prosperityDelta: 25,
          restoreShops: true,
          factionDeltas: { starfall_arcanists: 24, copperanvil_dwarves: 20 },
          guildGp: 165,
          goldDelta: 590,
          xpDelta: 1080,
        },
        failEffects: {
          prosperityDelta: 13,
          restoreShops: true,
          factionDeltas: { copperanvil_dwarves: 12 },
          guildGp: 75,
          goldDelta: 240,
          xpDelta: 480,
        },
      },
      {
        id: 'choice_c08_supply_coldiron_harpoons',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【冷铁锚链】交付高纯度冷铁锭重铸四方缚龙锚桩',
        shortLabelZh: '交付铜砧冷铁锭加固四方缚龙铁链桩',
        summaryZh: '交付铜砧冷铁锭加固四方缚龙铁链桩',
        requirements: {
          goldCost: 260,
          acceptedItemsOrTradeNotes: ['itm_refined_coldiron_ingots', 'cold_iron_ore', 'obsidian_star_ore'],
        },
        resolutionNarrativeZh:
          '经冷铁重铸的缚龙巨链坚不可摧，古龙三次挣扎尽数折戟，最终力竭伏诛，陨星巨坑更化作矮人天然地热秘银锻场！',
        effects: {
          prosperityDelta: 26,
          restoreShops: true,
          factionDeltas: { copperanvil_dwarves: 28, wayfarer_guild: 16 },
          guildGp: 170,
          goldDelta: 420,
          xpDelta: 1050,
        },
      },
    ],
  },

  {
    id: 'enc_c09_glacial_amphitheater_frost_titan',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《古战场讨伐：极寒冰川断崖祭坛的霜冠泰坦》',
    subtitleZh: '八十四米冰川巨环尖碑林立，远古霜巨人王掀起永冬暴雪',
    summaryZh: '八十四米极寒冰川巨环苏醒霜冠泰坦，需破除寒冰尖碑',
    briefZh: '八十四米极寒冰川巨环苏醒霜冠泰坦，需破除寒冰尖碑',
    settlementId: 'settlement_frostpine_outpost',
    beaconArchetype: 'celestial_monolith_starring',
    arenaArchetypeId: 'glacial_titan_amphitheater',
    bossBodyScaleClass: 'colossal_titan',
    isColossalWorldBoss: true,
    isWorldRaidAnomaly: false,
    defaultActiveOnBoot: true,
    worldPos: { x: 148.0, y: 8.9, z: -368.0 },
    recommendedLevel: 8,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['霜松巡林大统领 伊格纳茨', '北境破冰先遣队'],
    openingNarrativeZh:
      '北境雪线之上坐落着直径八十四米的极寒冰川巨环断崖祭坛，十四根高耸寒冰尖碑环列如刃；身高逾十米的远古霜冠泰坦立于五十米冰镜祭坛中央挥舞冰川战锤，唯有启动天穹护盾发生器与旋转符文碑方能抵御绝对零度寒潮！',
    choices: [
      {
        id: 'choice_c09_shatter_titan_kneecap',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【破冰断膝】借天穹护盾硬抗寒潮突袭震碎泰坦霜晶膝甲',
        shortLabelZh: '展开秘银护盾抵御暴雪并击碎泰坦霜晶膝甲',
        summaryZh: '展开秘银护盾抵御暴雪并击碎泰坦霜晶膝甲',
        resolutionNarrativeZh:
          '三足秘银天穹护盾撑开翠绿力场挡住致命冰暴，你踩着滑腻冰镜闪电切入泰坦巨足死角，重击轰碎其承重霜晶膝核！山岳般的霜冠泰坦轰然跪倒，全军齐攻一举贯碎其冰冠核心！',
        effects: {
          prosperityDelta: 26,
          restoreShops: true,
          factionDeltas: { border_wardens: 26, starfall_arcanists: 18, copperanvil_dwarves: 14 },
          guildGp: 165,
          goldDelta: 540,
          xpDelta: 980,
          items: [{ id: 'itm_frost_titan_core', nameZh: '霜冠泰坦永冬晶核', count: 2 }],
        },
      },
      {
        id: 'choice_c09_resonance_shatter_icespires',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '自然',
        ability: 'WIS',
        dc: 16,
        labelZh: '【冰碑谐振】调谐环坛旋转符文方尖碑震塌外圈汲能冰尖碑',
        shortLabelZh: '引发旋转方尖碑低频谐振震碎泰坦寒冰尖碑',
        summaryZh: '引发旋转方尖碑低频谐振震碎泰坦寒冰尖碑',
        resolutionNarrativeZh:
          '三座旋转符文方尖碑发出高频嗡鸣，环列断崖的十四根寒冰汲能尖碑应声寸寸崩裂，失去永冬魔力供给的霜冠泰坦战力骤减半数，被北境联军干净利落讨平！',
        failNarrativeZh:
          '仅半数冰尖碑崩解，但已成功削弱极寒光环，联军稳扎稳打拿下了胜利。',
        effects: {
          prosperityDelta: 24,
          restoreShops: true,
          factionDeltas: { emerald_circle_druids: 20, border_wardens: 20 },
          guildGp: 150,
          goldDelta: 480,
          xpDelta: 900,
        },
        failEffects: {
          prosperityDelta: 11,
          restoreShops: true,
          factionDeltas: { border_wardens: 12 },
          guildGp: 65,
          goldDelta: 200,
          xpDelta: 410,
        },
      },
      {
        id: 'choice_c09_blazing_feast_morale',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【烈汤破寒】现烹滚烫极光辣味浓汤令讨伐军免疫冻僵',
        shortLabelZh: '以星级滚烫浓汤驱散全军极寒冻伤强攻泰坦',
        summaryZh: '以星级滚烫浓汤驱散全军极寒冻伤强攻泰坦',
        requirements: {
          minCookingLevel: 2,
          acceptedDishTags: ['stew', 'soup', 'rib', 'roast', 'taimen', 'trout', 'handmade_meal'],
          fallbackAllowRawIngredients: ['wild_boar_rib', 'crimson_slime_spice'],
        },
        resolutionNarrativeZh:
          '辛辣滚烫的浓汤下肚，全体讨伐将士周身蒸腾热气完全无视刺骨冰霜，士气如虹一鼓作气推平极寒祭坛！',
        effects: {
          prosperityDelta: 25,
          restoreShops: true,
          factionDeltas: { border_wardens: 24, wayfarer_guild: 16 },
          guildGp: 155,
          goldDelta: 470,
          xpDelta: 920,
        },
      },
    ],
  },

  {
    id: 'enc_c10_abyssal_monolith_chained_archfiend',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《古战场讨伐：四柱擎天锁链裂渊的缚魂古神化身》',
    subtitleZh: '九十二米裂渊圣坛四柱悬链，深渊大君投影挣断封印',
    summaryZh: '九十二米四柱擎天黑铁锁链祭坛封印松动，亟待镇压古神投影',
    briefZh: '九十二米四柱擎天黑铁锁链祭坛封印松动，亟待镇压古神投影',
    settlementId: 'anchor_abyss_cathedral',
    beaconArchetype: 'crimson_anomaly_rift',
    arenaArchetypeId: 'abyssal_chain_monolith_sanctum',
    bossBodyScaleClass: 'colossal_titan',
    isColossalWorldBoss: true,
    isWorldRaidAnomaly: false,
    defaultActiveOnBoot: true,
    worldPos: { x: -138.0, y: 10.6, z: -426.0 },
    recommendedLevel: 9,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['白银黎明大审判官 海因里希', '沉钟修道院封印守夜长老'],
    openingNarrativeZh:
      '极北裂渊荒原耸立着直径九十二米的四柱擎天黑铁锁链古神祭坛，四根二十二米高的黑曜石巨柱悬垂巨链锁住中央裂渊；深渊大君的六臂魔神化身正猛扯黑铁巨链企图撕裂位面，必须同步升起古代供贽圣坛与四方锁链锚桩将其彻底轰回虚空！',
    choices: [
      {
        id: 'choice_c10_elevate_altar_and_sever_avatar',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【四柱镇魔】升起古代供贽圣火坛并斩断古神化身六臂魔核',
        shortLabelZh: '升起供贽圣坛压制深渊裂隙并正面斩碎魔神投影',
        summaryZh: '升起供贽圣坛压制深渊裂隙并正面斩碎魔神投影',
        resolutionNarrativeZh:
          '四柱擎天黑铁锁链同时亮起炽金符印锁死六臂魔躯，中央古代升降圣坛托起圣火直冲云霄！你迎着紫黑虚空风暴突入五十四米内坛核心，一剑贯碎大君投影眉心魔晶，百年裂渊祸根一朝肃清！',
        effects: {
          prosperityDelta: 28,
          restoreShops: true,
          factionDeltas: { silver_dawn_inquisition: 24, sunken_bell_abbey: 24, starfall_arcanists: 18 },
          guildGp: 190,
          goldDelta: 720,
          xpDelta: 1280,
          items: [{ id: 'itm_abyssal_monolith_seal_shard', nameZh: '擎天锁链古神封印圣印', count: 1 }],
        },
      },
      {
        id: 'choice_c10_religion_rebind_four_monoliths',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '宗教',
        ability: 'WIS',
        dc: 17,
        labelZh: '【古神真言】诵唱供贽四象封魔圣咏重铸四柱黑铁锁链',
        shortLabelZh: '以供贽封魔真言驱动四根擎天黑铁链柱合拢封印',
        summaryZh: '以供贽封魔真言驱动四根擎天黑铁链柱合拢封印',
        resolutionNarrativeZh:
          '恢弘圣咏回荡九十二米古祭坛，四根擎天巨柱上的黑铁悬链如活龙般交织成天罗地网，将深渊大君化身连同外溢魔瘴一并拖入封印深渊永世镇压！',
        failNarrativeZh:
          '真言反噬震得你气血翻涌，但成功锁死魔神四臂，联军主力顺势合击将其彻底净化。',
        effects: {
          prosperityDelta: 26,
          restoreShops: true,
          factionDeltas: { sunken_bell_abbey: 26, silver_dawn_inquisition: 20 },
          guildGp: 175,
          goldDelta: 620,
          xpDelta: 1140,
        },
        failEffects: {
          prosperityDelta: 13,
          restoreShops: true,
          factionDeltas: { sunken_bell_abbey: 12 },
          guildGp: 75,
          goldDelta: 250,
          xpDelta: 500,
        },
      },
      {
        id: 'choice_c10_guild_s_rank_coalition',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'A',
        labelZh: '【圆桌最高讨伐令】集结十方阵营精锐发动A阶灭魔圣战',
        shortLabelZh: '凭A阶最高铭牌统合圣堂与公会联军合围决战',
        summaryZh: '凭A阶最高铭牌统合圣堂与公会联军合围决战',
        resolutionNarrativeZh:
          '大地人骑士团与自由冒险者公会放下一切成见并肩结阵于四柱黑铁锁链之下，史诗般的联合讨伐载入剑湾编年史册！',
        effects: {
          prosperityDelta: 28,
          restoreShops: true,
          factionDeltas: { silver_dawn_inquisition: 22, sunken_bell_abbey: 22, wayfarer_guild: 20, border_wardens: 18 },
          guildGp: 185,
          goldDelta: 660,
          xpDelta: 1220,
        },
      },
    ],
  },

  /* ------------------------------------------------------------------------
   * V15 CONTINENTAL CAUSAL TERRAIN & 5-HOSTILE-FACTION GRIMDARK STRONGHOLDS (8 Items)
   * ---------------------------------------------------------------------- */
  {
    id: 'enc_c11_volcanic_obsidian_blood_altar',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《黑曜血祭：活火山坡麓的熔岩沟渠邪神祭坛》',
    subtitleZh: '黑灰暗幕笼罩火山荒原，裂冠祭司引赤红岩浆灌入血祭石槽',
    summaryZh: '活火山坡麓黑曜邪神祭坛正引熔岩血祭，需截流破坛',
    briefZh: '活火山坡麓黑曜邪神祭坛正引熔岩血祭，需截流破坛',
    settlementId: 'settlement_copperanvil_hold',
    beaconArchetype: 'crimson_anomaly_rift',
    arenaArchetypeId: 'volcanic_obsidian_sacrifice_altar',
    bossBodyScaleClass: 'large_elite',
    isWorldRaidAnomaly: true,
    isHostileEncounter: true,
    hostileFactionId: 'cinder_crown_cabal',
    terrainCausalDomain: 'volcanic_obsidian_wastes',
    countdownHours: 22,
    defaultActiveOnBoot: true,
    worldPos: { x: -750.0, y: 9.8, z: -620.0 },
    recommendedLevel: 7,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['裂冠黑曜血祭大司祭 玛尔库斯', '铜砧火山勘探斥候队'],
    openingNarrativeZh:
      '东北活火山荒原浓烟蔽日，焦黑坡麓上耸立着流淌滚烫熔岩沟渠的黑曜邪神血祭台；暗红余烬随热风飘散，裂冠邪教司祭正围绕四尊骷髅熔釜吟唱唤魔咒文，若不及时捣毁熔岩导流槽，火山地脉将彻底暴走！',
    choices: [
      {
        id: 'choice_c11_shatter_obsidian_sluice',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【破槽斩祭】突入黑曜刃碑阵劈碎四座骷髅熔岩导流釜',
        shortLabelZh: '顶着火山灰烬突袭斩碎四尊血祭熔釜',
        summaryZh: '顶着火山灰烬突袭斩碎四尊血祭熔釜',
        resolutionNarrativeZh:
          '你迎着扑面暗红余烬冲上黑曜石阶，重刃连环劈碎四座滚烫骷髅血祭釜！失控岩浆倒灌反噬邪教阵列，血祭大司祭在火海中溃败，东北火山地脉重归平缓！',
        effects: {
          prosperityDelta: 22,
          restoreShops: true,
          factionDeltas: { copperanvil_dwarves: 22, silver_dawn_inquisition: 16, cinder_crown_cabal: -24 },
          guildGp: 130,
          goldDelta: 410,
          xpDelta: 780,
          items: [{ id: 'itm_volcanic_obsidian_ritual_core', nameZh: '淬火黑曜血祭晶核', count: 2 }],
        },
      },
      {
        id: 'choice_c11_arcana_quench_magma_vein',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '奥秘',
        ability: 'INT',
        dc: 16,
        labelZh: '【逆封火脉】改写祭坛玄武岩泄压铭文令熔岩沟渠凝固',
        shortLabelZh: '逆转地热泄压铭文令血祭熔岩沟瞬间冷却凝固',
        summaryZh: '逆转地热泄压铭文令血祭熔岩沟瞬间冷却凝固',
        resolutionNarrativeZh:
          '你精准击穿祭坛基座三处泄压符印，刺目赤红的熔岩沟渠在寒铁蒸汽中骤然凝结为死寂黑石，邪神投影尚未成型便被彻底掐灭！',
        failNarrativeZh:
          '高温蒸汽灼伤了手背仅封住两条熔沟，但已令血祭仪式半途夭折，斥候队趁势肃清残敌。',
        effects: {
          prosperityDelta: 20,
          restoreShops: true,
          factionDeltas: { starfall_arcanists: 20, copperanvil_dwarves: 18, cinder_crown_cabal: -20 },
          guildGp: 120,
          goldDelta: 370,
          xpDelta: 720,
        },
        failEffects: {
          prosperityDelta: 10,
          factionDeltas: { copperanvil_dwarves: 10 },
          guildGp: 55,
          goldDelta: 160,
          xpDelta: 340,
        },
      },
      {
        id: 'choice_c11_guild_inquisition_purge',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'B',
        labelZh: '【联军净火】凭B阶铭牌调遣矮人重盾卫与审判庭合围',
        shortLabelZh: '调度矮人耐火重盾阵正面碾平黑曜血祭坛',
        summaryZh: '调度矮人耐火重盾阵正面碾平黑曜血祭坛',
        resolutionNarrativeZh:
          '铜砧玄铁重盾结成密不透风的防火推进墙，审判圣光与战锤齐落，将整座黑曜邪神祭坛夷为碎砾！',
        effects: {
          prosperityDelta: 23,
          restoreShops: true,
          factionDeltas: { copperanvil_dwarves: 20, silver_dawn_inquisition: 20, cinder_crown_cabal: -25 },
          guildGp: 135,
          goldDelta: 430,
          xpDelta: 800,
        },
      },
    ],
  },

  {
    id: 'enc_c12_coastal_shipwreck_corsair_ambush',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《断桅鬼火滩：南部礁湾搁浅大帆船的海盗劫掠营》',
    subtitleZh: '咸腥夜雾漫过搁浅三桅残骸，黑帆海盗围着藏宝篝火分赃',
    summaryZh: '南部海岸沙滩搁浅巨舰盘踞黑帆海盗，劫扣远洋商货',
    briefZh: '南部海岸沙滩搁浅巨舰盘踞黑帆海盗，劫扣远洋商货',
    settlementId: 'settlement_greyhaven_port',
    beaconArchetype: 'distress_caravan_campfire',
    arenaArchetypeId: 'coastal_shipwreck_corsair_cove',
    bossBodyScaleClass: 'large_elite',
    isWorldRaidAnomaly: true,
    isHostileEncounter: true,
    hostileFactionId: 'blackwake_syndicate',
    terrainCausalDomain: 'coastal_beach_reef',
    countdownHours: 20,
    defaultActiveOnBoot: true,
    worldPos: { x: 220.0, y: 2.8, z: 960.0 },
    recommendedLevel: 6,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['黑帆断桅劫掠船长 独眼巴尔克', '被困礁湾的灰港远洋水手'],
    openingNarrativeZh:
      '南部海洋礁湾黑浪拍岸，一艘龙骨外露的搁浅断桅大帆船残骸斜插在潮湿沙滩上；幽青磷火灯笼在折断的主桅间摇晃，黑帆海盗正围着浮木篝火清点劫掠来的香料宝箱！',
    choices: [
      {
        id: 'choice_c12_storm_broken_galleon_deck',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【登舰夺宝】借礁石掩护突袭断桅船壳斩落海盗旗',
        shortLabelZh: '突袭搁浅大帆船残骸甲板击溃黑帆海盗团',
        summaryZh: '突袭搁浅大帆船残骸甲板击溃黑帆海盗团',
        resolutionNarrativeZh:
          '你踩着湿滑暗礁跃上倾斜的断桅船楼，一剑劈断黑帆骷髅旗杆！海盗头目独眼巴尔克仓皇拔铳却被你震落海滩，被劫远洋香料与金币尽数物归原主！',
        effects: {
          prosperityDelta: 21,
          restoreShops: true,
          factionDeltas: { wayfarer_guild: 22, border_wardens: 14, blackwake_syndicate: -22 },
          guildGp: 120,
          goldDelta: 420,
          xpDelta: 720,
          items: [{ id: 'itm_corsair_brass_sextant', nameZh: '断桅海盗青铜六分仪', count: 1 }],
        },
      },
      {
        id: 'choice_c12_stealth_ignite_powder_kegs',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '隐匿',
        ability: 'DEX',
        dc: 15,
        labelZh: '【暗潮引药】潜行绕入底舱引爆受潮火药桶炸散匪帮',
        shortLabelZh: '借海浪声潜入断船底舱引爆火药桶制造混乱',
        summaryZh: '借海浪声潜入断船底舱引爆火药桶制造混乱',
        resolutionNarrativeZh:
          '伴随海浪轰鸣，搁浅船腹腾起一团闷雷般的火光，受惊的海盗以为海军主力夜袭四散奔逃，你兵不血刃解救全部人质并接管藏宝滩！',
        failNarrativeZh:
          '潮湿引线只炸开半截船舷，但惊慌的海盗阵脚大乱，很快被你逐一击破。',
        effects: {
          prosperityDelta: 19,
          restoreShops: true,
          factionDeltas: { wayfarer_guild: 20, blackwake_syndicate: -18 },
          guildGp: 110,
          goldDelta: 380,
          xpDelta: 680,
        },
        failEffects: {
          prosperityDelta: 9,
          factionDeltas: { wayfarer_guild: 10 },
          guildGp: 50,
          goldDelta: 150,
          xpDelta: 310,
        },
      },
      {
        id: 'choice_c12_buyout_privateer_charter',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【招安私掠】以二百金镑与烈酒买断航道护航私掠契',
        shortLabelZh: '用金镑与补给将海盗收编为南洋商船护航队',
        summaryZh: '用金镑与补给将海盗收编为南洋商船护航队',
        requirements: {
          goldCost: 200,
          acceptedDishTags: ['eel', 'fish', 'roast', 'stew'],
        },
        resolutionNarrativeZh:
          '独眼巴尔克算清抢劫与合法护航抽成的账目后拍案叫绝，当场收起黑旗换挂灰港护航三角旗，南洋暗礁航线自此畅通无阻！',
        effects: {
          prosperityDelta: 22,
          restoreShops: true,
          taxFreeContract: {
            contractId: 'contract_south_reef_corsair_escort',
            titleZh: '《南洋暗礁海湾私掠船护航免劫契约》',
            settlementId: 'settlement_greyhaven_port',
            dailyDividendGold: 48,
            perkZh: '南部海岸航线永久免遭黑帆劫掠，每日获远洋香料护航分红 48 金镑',
          },
          factionDeltas: { wayfarer_guild: 18, blackwake_syndicate: 16 },
          guildGp: 125,
          goldDelta: 290,
          xpDelta: 700,
        },
      },
    ],
  },

  {
    id: 'enc_c13_undead_marsh_crypt_procession',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《冥火吊钟夜：黑沼古墓群的亡灵哭丧铁栅门》',
    subtitleZh: '歪斜铁栅墓园枯树悬钟自鸣，幽绿冥火石亭涌出披甲尸潮',
    summaryZh: '亡灵黑沼边缘古墓群冥火暴涨，枯树丧钟唤醒尸潮',
    briefZh: '亡灵黑沼边缘古墓群冥火暴涨，枯树丧钟唤醒尸潮',
    settlementId: 'anchor_sunken_abbey',
    beaconArchetype: 'crimson_anomaly_rift',
    arenaArchetypeId: 'undead_graveyard_crypt_gate',
    bossBodyScaleClass: 'large_elite',
    isWorldRaidAnomaly: true,
    isHostileEncounter: true,
    hostileFactionId: 'undead_sunken_bell_legion',
    terrainCausalDomain: 'undead_black_marsh',
    countdownHours: 18,
    defaultActiveOnBoot: true,
    worldPos: { x: -740.0, y: 4.2, z: 460.0 },
    recommendedLevel: 6,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['沉钟守墓老修士 安东尼', '黑沼唤魂死灵执事'],
    openingNarrativeZh:
      '西南亡灵黑沼边缘腐雾弥漫，歪斜锈蚀的尖刺铁栅古墓群内，一株枯死吊钟巨树悬垂的青铜丧钟无风自鸣；两座石亭燃起惨惨幽绿冥火，无数古代墓穴石板正被亡灵骨爪顶开！',
    choices: [
      {
        id: 'choice_c13_sever_gallows_mourning_bell',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【斩钟灭焰】杀穿歪斜铁栅墓道劈落枯树唤魂铜钟',
        shortLabelZh: '突入古墓群斩落枯树吊钟并捣毁幽绿冥火石亭',
        summaryZh: '突入古墓群斩落枯树吊钟并捣毁幽绿冥火石亭',
        resolutionNarrativeZh:
          '寒芒闪过，悬挂枯枝的唤魂青铜丧钟轰然坠地裂为两半！你顺势踏碎两座冥火石亭内的招魂骨坛，漫天幽绿鬼火化作青烟消散，黑沼墓园重归安宁！',
        effects: {
          prosperityDelta: 21,
          restoreShops: true,
          factionDeltas: { sunken_bell_abbey: 24, silver_dawn_inquisition: 14, undead_sunken_bell_legion: -25 },
          guildGp: 122,
          goldDelta: 360,
          xpDelta: 740,
          items: [{ id: 'itm_crypt_soulfire_lantern', nameZh: '镇魂青铜冥火提灯', count: 1 }],
        },
      },
      {
        id: 'choice_c13_religion_consecrate_crypt_gates',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '宗教',
        ability: 'WIS',
        dc: 15,
        labelZh: '【安魂圣印】于铁栅墓门铭刻沉钟安魂律令超度亡者',
        shortLabelZh: '以沉钟修道院安魂圣咏净化古墓群冥火瘴气',
        summaryZh: '以沉钟修道院安魂圣咏净化古墓群冥火瘴气',
        resolutionNarrativeZh:
          '庄严安魂钟律压过凄厉鬼啸，幽绿冥火寸寸转为柔和银白微光，苏醒的古墓剑士向你低头致意后安然归入地宫长眠！',
        failNarrativeZh:
          '死灵执事干扰了后半段祝祷，但大半低阶骸骨已被净化，余下尸卫被守墓小队顺利肃清。',
        effects: {
          prosperityDelta: 20,
          restoreShops: true,
          factionDeltas: { sunken_bell_abbey: 26, emerald_circle_druids: 12, undead_sunken_bell_legion: -22 },
          guildGp: 118,
          goldDelta: 330,
          xpDelta: 710,
        },
        failEffects: {
          prosperityDelta: 9,
          factionDeltas: { sunken_bell_abbey: 11 },
          guildGp: 50,
          goldDelta: 140,
          xpDelta: 320,
        },
      },
    ],
  },

  {
    id: 'enc_c14_orcish_highway_chokepoint_raid',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《巨木断路关：商队车路咽喉的铁颚兽人劫掠卡》',
    subtitleZh: '合抱巨木横拦帝国车路，破损商车旁铁笼囚禁行商护卫',
    summaryZh: '铁颚兽人伐倒巨木截断东境主车路，劫掠商车囚禁行商',
    briefZh: '铁颚兽人伐倒巨木截断东境主车路，劫掠商车囚禁行商',
    settlementId: 'anchor_high_town',
    beaconArchetype: 'crimson_anomaly_rift',
    arenaArchetypeId: 'orcish_highway_toll_ambush',
    bossBodyScaleClass: 'large_elite',
    isWorldRaidAnomaly: true,
    isHostileEncounter: true,
    hostileFactionId: 'ironjaw_orc_raiders',
    terrainCausalDomain: 'caravan_highway_throat',
    countdownHours: 16,
    defaultActiveOnBoot: true,
    worldPos: { x: 780.0, y: 6.4, z: 560.0 },
    recommendedLevel: 6,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['铁颚兽人劫道督军 碎轮者格罗姆', '被关押在悬吊铁囚笼中的灰铁商队行商'],
    openingNarrativeZh:
      '东境主干商队车路咽喉处浓烟滚滚，铁颚兽人砍倒两株合抱巨木削尖成鹿砦横锁官道；倾覆破损的商队马车货箱散落满地，粗木绞架下悬吊着关押护卫的铁条囚笼，兽人督军正挥舞带血铁链向过往车队勒索买路血税！',
    choices: [
      {
        id: 'choice_c14_breach_timber_abatis_and_free_cages',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【破卡救囚】劈开拦路巨木鹿砦斩断铁笼锁链讨平督军',
        shortLabelZh: '正面轰碎兽人拦路巨木关卡并救出铁囚笼行商',
        summaryZh: '正面轰碎兽人拦路巨木关卡并救出铁囚笼行商',
        resolutionNarrativeZh:
          '你一马当先震飞削尖鹿砦巨木，旋身挥剑斩断绞架铁链救下囚笼中的行商护卫！兽人督军格罗姆咆哮冲来却被你硬生生击碎护肩重甲，整条东南商队车路重归畅通！',
        effects: {
          prosperityDelta: 22,
          restoreShops: true,
          factionDeltas: { wayfarer_guild: 24, border_wardens: 18, ironjaw_orc_raiders: -26 },
          guildGp: 128,
          goldDelta: 400,
          xpDelta: 750,
          items: [{ id: 'itm_ironjaw_warhorn_trophy', nameZh: '铁颚督军箍铁战号', count: 1 }],
        },
      },
      {
        id: 'choice_c14_flank_ballista_ambush',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '察觉',
        ability: 'WIS',
        dc: 15,
        labelZh: '【反夺重弩】绕上路侧高坡夺取兽人战利弩车反轰关卡',
        shortLabelZh: '识破坡顶暗哨夺取弩车居高临下轰塌劫道木栅',
        summaryZh: '识破坡顶暗哨夺取弩车居高临下轰塌劫道木栅',
        resolutionNarrativeZh:
          '你敏锐捕捉到坡顶兽人弩手的反光，悄然摸上高地调转攻城弩炮一矢轰塌关卡主瞭望架，铁颚劫掠帮顿时溃不成军！',
        failNarrativeZh:
          '坡顶暗哨提前吹响骨哨引发混战，但你已抢占高地优势助商队护卫里应外合突围制胜。',
        effects: {
          prosperityDelta: 20,
          restoreShops: true,
          factionDeltas: { border_wardens: 20, wayfarer_guild: 20, ironjaw_orc_raiders: -22 },
          guildGp: 115,
          goldDelta: 355,
          xpDelta: 700,
        },
        failEffects: {
          prosperityDelta: 10,
          factionDeltas: { wayfarer_guild: 12 },
          guildGp: 52,
          goldDelta: 155,
          xpDelta: 320,
        },
      },
    ],
  },

  {
    id: 'enc_c15_alpine_mammoth_blizzard_totem',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《暴雪象牙环：极北雪山垭口的霜骸猛犸古阵》',
    subtitleZh: '八根参天猛犸巨牙环拱冰石祭阵，霜骸萨满呼唤白毛风灾',
    summaryZh: '极北雪山垭口霜骸蛮族催动猛犸象牙冰石阵封锁山口',
    briefZh: '极北雪山垭口霜骸蛮族催动猛犸象牙冰石阵封锁山口',
    settlementId: 'settlement_frostpine_outpost',
    beaconArchetype: 'celestial_monolith_starring',
    arenaArchetypeId: 'alpine_blizzard_mammoth_shrine',
    bossBodyScaleClass: 'large_elite',
    isWorldRaidAnomaly: true,
    isHostileEncounter: true,
    hostileFactionId: 'frostbone_titan_cult',
    terrainCausalDomain: 'alpine_snow_pass',
    countdownHours: 20,
    defaultActiveOnBoot: true,
    worldPos: { x: 110.0, y: 12.6, z: -820.0 },
    recommendedLevel: 7,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['霜骸雪山大萨满 寒牙乌尔加', '霜松北峡雪线巡逻骑兵'],
    openingNarrativeZh:
      '极北雪山垭口狂风怒号，八根逾七米高的远古猛犸弯曲象牙图腾环绕着暴风雪冰石古阵；幽青冷火在冰刻符石间闪烁，霜骸蛮族萨满正借古阵汇聚永冬白毛风，企图冰封整条北峡关隘！',
    choices: [
      {
        id: 'choice_c15_topple_mammoth_totem_keystone',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【碎阵断牙】迎着白毛风暴突入古阵击碎主风眼冰石碑',
        shortLabelZh: '顶风突入猛犸象牙环核心震碎暴风雪阵眼冰碑',
        summaryZh: '顶风突入猛犸象牙环核心震碎暴风雪阵眼冰碑',
        resolutionNarrativeZh:
          '你在刺骨冰暴中锁定青色冷火最盛的主冰石碑全力轰击，冰晶符阵应声炸裂！漫天风雪瞬间止歇，霜骸萨满部族慑于神威退回极北冰原！',
        effects: {
          prosperityDelta: 22,
          restoreShops: true,
          factionDeltas: { border_wardens: 24, starfall_arcanists: 14, frostbone_titan_cult: -24 },
          guildGp: 132,
          goldDelta: 395,
          xpDelta: 770,
          items: [{ id: 'itm_mammoth_ivory_rune_horn', nameZh: '远古猛犸霜纹象牙角', count: 1 }],
        },
      },
      {
        id: 'choice_c15_survival_redirect_blizzard_leyline',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '求生',
        ability: 'WIS',
        dc: 16,
        labelZh: '【借风破寒】调整猛犸骨幡迎风角令寒流反卷萨满本阵',
        shortLabelZh: '转动象牙图腾导风骨幡令极寒风眼倒灌敌阵',
        summaryZh: '转动象牙图腾导风骨幡令极寒风眼倒灌敌阵',
        resolutionNarrativeZh:
          '你熟谙高山雪线风向法则，斩断三根背风牛皮绷索令风眼瞬间逆旋，霜骸战士反被自家冰霜冻僵缴械，北境垭口转危为安！',
        failNarrativeZh:
          '狂风吹偏了第二道骨幡，但暴风雪威力已减半，巡林卫骑兵顺利冲垮萨满防线。',
        effects: {
          prosperityDelta: 20,
          restoreShops: true,
          factionDeltas: { border_wardens: 22, emerald_circle_druids: 14, frostbone_titan_cult: -20 },
          guildGp: 120,
          goldDelta: 360,
          xpDelta: 720,
        },
        failEffects: {
          prosperityDelta: 10,
          factionDeltas: { border_wardens: 12 },
          guildGp: 55,
          goldDelta: 150,
          xpDelta: 330,
        },
      },
    ],
  },

  {
    id: 'enc_a07_plateau_nomad_kumis_caravanserai',
    category: 'CULINARY_DIPLOMACY',
    titleZh: '《断层高原的圆顶毡帐：拴马桩与篝火马奶酒盟宴》',
    subtitleZh: '三座白毡圆帐炊烟袅袅，与高原牧马氏族共饮热马奶酒换良驹',
    summaryZh: '断层高原草甸游牧毡帐营盘设马奶酒席，可缔结良驹互市契',
    briefZh: '断层高原草甸游牧毡帐营盘设马奶酒席，可缔结良驹互市契',
    settlementId: 'settlement_starfall_observatory',
    beaconArchetype: 'ironpot_culinary_camp',
    arenaArchetypeId: 'plateau_nomad_yurt_caravanserai',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'fault_plateau_meadow',
    defaultActiveOnBoot: false,
    worldPos: { x: 720.0, y: 10.4, z: -295.0 },
    recommendedLevel: 4,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['高原苍狼牧团汗王 铁木尔', '游牧驯马师与毡帐歌者'],
    openingNarrativeZh:
      '西北断层高原草甸辽阔无垠，三座红褐织带装点的游牧圆顶毡帐迎风伫立；雕花拴马桩旁骏马嘶鸣，铁木尔汗王正围着篝火搅动醇香发酵马奶酒，静候能烹出焦香炙肉的远方挚友共结互市之盟。',
    choices: [
      {
        id: 'choice_a07_roast_highland_lamb_and_kumis',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【毡帐炙宴】以岩盐孜然猛火炙烤厚肋排佐马奶酒待客',
        shortLabelZh: '在篝火毡帐前现烤焦香厚肋排与牧团共饮马奶酒',
        summaryZh: '在篝火毡帐前现烤焦香厚肋排与牧团共饮马奶酒',
        requirements: {
          minCookingLevel: 2,
          acceptedDishTags: ['rib', 'roast', 'steak', 'boar', 'stew', 'handmade_meal'],
          minDishStars: 2,
          fallbackAllowRawIngredients: ['wild_boar_rib', 'highland_honey'],
        },
        resolutionNarrativeZh:
          '金黄酥脆的烤肋排淋上高原蜂蜜与辛香草籽，配上一碗微酸回甘的温热马奶酒，铁木尔汗王抚掌大笑连赞三声好汉！牧团当场与你签下《高原骏马与驮驴免税互市盟契》，并赠予一匹耐力卓绝的踏雪草原快马！',
        effects: {
          prosperityDelta: 20,
          taxFreeContract: {
            contractId: 'contract_plateau_nomad_steed_fair',
            titleZh: '《断层高原游牧毡帐良驹皮毛免税互市契》',
            settlementId: 'settlement_starfall_observatory',
            dailyDividendGold: 52,
            perkZh: '高原马匹、驮驴与毛毡贸易享免税通行，每日获牧团马市分红 52 金镑',
          },
          factionDeltas: { wayfarer_guild: 18, border_wardens: 16, emerald_circle_druids: 10 },
          guildGp: 82,
          goldDelta: 210,
          xpDelta: 410,
          unlockedMounts: [{ id: 'mount_plateau_steppe_courser', nameZh: '高原踏雪疾风快马', canFly: false, speedBonusPct: 45 }],
        },
      },
      {
        id: 'choice_a07_horsemanship_wrestling_athletics',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '驯兽',
        ability: 'WIS',
        dc: 14,
        labelZh: '【拴马驯驹】于拴马桩前徒手安抚烈性头马赢得牧人敬重',
        shortLabelZh: '以娴熟控缰手法驯服高原烈马折服牧马氏族',
        summaryZh: '以娴熟控缰手法驯服高原烈马折服牧马氏族',
        resolutionNarrativeZh:
          '你轻抚烈马颈侧顺势翻身稳坐马背，围绕三座圆顶毡帐驰骋一周潇洒勒缰，全体游牧骑手齐声喝彩，欣然开放高原商道补给权！',
        failNarrativeZh:
          '烈马尥蹶子险些将你掀翻，但你死死拽住缰绳不肯松手的韧劲赢得了汗王的爽朗敬酒。',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { border_wardens: 16, wayfarer_guild: 12 },
          guildGp: 60,
          goldDelta: 145,
          xpDelta: 310,
        },
        failEffects: {
          prosperityDelta: 6,
          factionDeltas: { border_wardens: 8 },
          guildGp: 25,
          goldDelta: 50,
          xpDelta: 140,
        },
      },
    ],
  },

  {
    id: 'enc_d07_lakeside_sunken_elven_causeway',
    category: 'OVERSKILL_ENLIGHTENMENT',
    titleZh: '《半沉白石长堤：内陆大湖浅滩的古精灵水镜神庙》',
    subtitleZh: '洁白凹槽石柱半浸澄澈湖水，踏水行剑顿悟无波居合',
    summaryZh: '内陆大湖浅滩浮现半沉古精灵白石神庙长堤，蕴藏水镜秘剑',
    briefZh: '内陆大湖浅滩浮现半沉古精灵白石神庙长堤，蕴藏水镜秘剑',
    settlementId: 'anchor_faction_keep',
    beaconArchetype: 'celestial_monolith_starring',
    arenaArchetypeId: 'lakeside_sunken_temple_causeway',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'inland_lakeside_shoal',
    defaultActiveOnBoot: false,
    worldPos: { x: 480.0, y: 2.6, z: 760.0 },
    recommendedLevel: 5,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['古精灵水镜守堤残影 瑟兰迪尔', '湖畔巡礼学者'],
    openingNarrativeZh:
      '内陆大湖浅滩碧波微漾，一座半沉湖水的古精灵白石神庙长堤自芦苇浅湾蜿蜒伸向湖心；断折的月弧大理石拱门倒映天光，唯有在没过脚踝的清波上踏步出剑而不惊起半点涟漪，方能唤醒神庙秘藏的口传真意。',
    choices: [
      {
        id: 'choice_d07_rippleless_water_iaido_trial',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【踏水无痕】沿半沉白石长堤疾掠连斩水镜幻影领悟秘剑',
        shortLabelZh: '于浅滩白石柱廊间踏水试剑顿悟苍星连斩',
        summaryZh: '于浅滩白石柱廊间踏水试剑顿悟苍星连斩',
        resolutionNarrativeZh:
          '你足尖轻点没入浅水的白石柱础，三道凌厉剑光掠过湖面竟未溅起一滴水珠！古精灵残影含笑抚剑消散，失传百年的口传居合极意彻底烙入你的肌肉记忆！',
        effects: {
          prosperityDelta: 16,
          unlockOverskillId: 'overskill_iaido_azure_star_slash',
          factionDeltas: { emerald_circle_druids: 18, starfall_arcanists: 16 },
          guildGp: 95,
          goldDelta: 240,
          xpDelta: 540,
        },
      },
      {
        id: 'choice_d07_decipher_sunken_elven_stela',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '历史',
        ability: 'INT',
        dc: 15,
        labelZh: '【水下拓碑】潜入神庙莲座水盆拓印古精灵潮汐星历',
        shortLabelZh: '解读半沉白石柱头上的古精灵星象水文铭刻',
        summaryZh: '解读半沉白石柱头上的古精灵星象水文铭刻',
        resolutionNarrativeZh:
          '你拂去水下白石碑面的青苔，完整复原了第一纪元湖泊灵脉导引图，星陨议会与德鲁伊结社奉为至宝！',
        failNarrativeZh:
          '湖水折射令部分古篆难以辨认，但拓回的半卷铭文依然换来了丰厚学术酬劳。',
        effects: {
          prosperityDelta: 15,
          factionDeltas: { starfall_arcanists: 22, emerald_circle_druids: 14 },
          guildGp: 85,
          goldDelta: 260,
          xpDelta: 480,
        },
        failEffects: {
          prosperityDelta: 6,
          factionDeltas: { starfall_arcanists: 9 },
          guildGp: 35,
          goldDelta: 95,
          xpDelta: 210,
        },
      },
    ],
  },

  {
    id: 'enc_b07_abandoned_dwarven_quarry_reclaim',
    category: 'ROUND_TABLE_CONTRACT',
    titleZh: '《深坑吊车复工契：西境山丘废弃矮人采石场的买断重组》',
    subtitleZh: '阶梯采石深坑巨石散落，修复木制滑轮吊车重启花岗岩产线',
    summaryZh: '西境山丘矿脉废弃阶梯采石深坑亟待清剿魔像并买断复工',
    briefZh: '西境山丘矿脉废弃阶梯采石深坑亟待清剿魔像并买断复工',
    settlementId: 'settlement_copperanvil_hold',
    beaconArchetype: 'amber_round_table_scales',
    arenaArchetypeId: 'abandoned_dwarven_quarry_pit',
    bossBodyScaleClass: 'large_elite',
    isHostileEncounter: true,
    hostileFactionId: 'ironjaw_orc_raiders',
    terrainCausalDomain: 'mountain_ore_quarry',
    defaultActiveOnBoot: false,
    worldPos: { x: -1080.0, y: 8.6, z: -150.0 },
    recommendedLevel: 5,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['铜砧石匠行会长老 石须布洛克', '盘踞采石深坑的铁颚流寇'],
    openingNarrativeZh:
      '西境山丘矿脉腹地卧着一座层层内收的阶梯状采石深坑，两架高耸的木制滑轮吊车悬着半凿巨石停摆生锈；散落坑底的方整花岗岩巨石掩体后潜伏着流寇，若能肃清矿坑并注资修复吊车绞盘，整座西境城防石料将源源不断！',
    choices: [
      {
        id: 'choice_b07_capital_refit_derrick_cranes',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【注资复矿】投入二百四十金镑更换吊车铁链买断石场股权',
        shortLabelZh: '出资重修双滑轮吊车并签署城防石料长期分红契',
        summaryZh: '出资重修双滑轮吊车并签署城防石料长期分红契',
        requirements: {
          goldCost: 240,
          acceptedItemsOrTradeNotes: ['itm_refined_coldiron_ingots', 'cold_iron_ore'],
        },
        resolutionNarrativeZh:
          '崭新的冷铁链条挂上双臂木制滑轮吊车，伴随绞盘轰鸣，十吨重的精切花岗岩巨石稳稳吊出阶梯深坑！石须长老激动地与你签署《西境采石深坑城防石材专供分红契》，四大边塞修城订单雪片般飞来！',
        effects: {
          prosperityDelta: 23,
          restoreShops: true,
          taxFreeContract: {
            contractId: 'contract_west_quarry_ashlar_dividend',
            titleZh: '《西境矮人阶梯采石场城防石材专供分红契》',
            settlementId: 'settlement_copperanvil_hold',
            dailyDividendGold: 58,
            perkZh: '城防修缮与庄园石材扩建成本减免 20%，每日获采石场石料专供分红 58 金镑',
          },
          factionDeltas: { copperanvil_dwarves: 24, wayfarer_guild: 16, ironjaw_orc_raiders: -18 },
          guildGp: 105,
          goldDelta: 340,
          xpDelta: 560,
        },
      },
      {
        id: 'choice_b07_tactical_boulder_cover_sweep',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【借石清剿】依托坑底散落巨石掩体推进荡平占坑流寇',
        shortLabelZh: '借散落切石掩体逐层突进肃清采石坑流寇',
        summaryZh: '借散落切石掩体逐层突进肃清采石坑流寇',
        resolutionNarrativeZh:
          '小队交替借坑底方整巨石掩体抵近突击，斩落流寇头目并夺回完好的滑轮吊车图纸，矮人石匠团欢呼重返矿坑！',
        effects: {
          prosperityDelta: 18,
          factionDeltas: { copperanvil_dwarves: 20, border_wardens: 12, ironjaw_orc_raiders: -22 },
          guildGp: 88,
          goldDelta: 275,
          xpDelta: 490,
        },
      },
    ],
  },

  {
    id: 'enc_c16_coastal_cliff_beacon_corsair_siege',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《断崖烽火围城：南洋海蚀崖顶的黑帆登崖夜袭》',
    subtitleZh: '海盗抓钩云梯攀附残破海防烽火台，亟待斩断登崖索重燃狼烟',
    summaryZh: '南部海蚀崖顶残破烽火台遭黑帆海盗搭云梯围攻，急需救援点燃警报烽火',
    briefZh: '南部海蚀崖顶残破烽火台遭黑帆海盗搭云梯围攻，急需救援点燃警报烽火',
    settlementId: 'settlement_greyhaven_port',
    beaconArchetype: 'crimson_anomaly_rift',
    arenaArchetypeId: 'coastal_cliff_beacon_siege',
    bossBodyScaleClass: 'large_elite',
    isWorldRaidAnomaly: true,
    isHostileEncounter: true,
    hostileFactionId: 'blackwake_syndicate',
    terrainCausalDomain: 'coastal_cliff_headland',
    countdownHours: 18,
    defaultActiveOnBoot: true,
    worldPos: { x: -110.0, y: 12.6, z: 700.0 },
    recommendedLevel: 6,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['白鸥海防烽火戍卫长 霍克', '黑帆登崖先锋队首领 独眼巴尔'],
    openingNarrativeZh:
      '南洋怒涛拍击陡峭海蚀断崖，崖顶残破八角石砌烽火台的矮墙上已挂满黑帆海盗抛射的三爪铁抓钩与麻绳云梯！海防戍卫被压制在断塔掩体后苦苦死守，一旦烽火铁盆彻底熄灭，整片南海岸商船队将落入私掠舰团伏击圈！',
    choices: [
      {
        id: 'choice_c16_sever_grappling_ladders_relight_beacon',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【斩钩燃烽】沿崖顶胸墙横扫铁抓钩云梯并重燃海防烽火盆',
        shortLabelZh: '劈断崖缘黑帆登崖抓钩云梯并引燃烽火台警报烈焰',
        summaryZh: '劈断崖缘黑帆登崖抓钩云梯并引燃烽火台警报烈焰',
        resolutionNarrativeZh:
          '你迎着咸腥海风跃上残破胸墙，重刃连斩五具咬死石垛的黑铁抓钩令海盗登崖云梯坠入惊涛，随即劈开火油桶引燃八角烽火台顶巨盆！冲天赤金烽烟刺破海雾，白鸥港护航舰队鸣炮驰援，黑帆私掠船仓皇退入外洋！',
        effects: {
          prosperityDelta: 22,
          restoreShops: true,
          factionDeltas: { wayfarer_guild: 22, border_wardens: 18, blackwake_syndicate: -24 },
          guildGp: 128,
          goldDelta: 380,
          xpDelta: 740,
          items: [{ id: 'itm_corsair_grappling_iron_claw', nameZh: '黑帆精锻三爪登崖钩', count: 1 }],
        },
      },
      {
        id: 'choice_c16_reverse_coastal_battery_salvo',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '巧手',
        ability: 'DEX',
        dc: 15,
        labelZh: '【调炮轰礁】校准崖顶残存岸防臼炮俯射海湾接应海盗舢板',
        shortLabelZh: '修复崖顶岸防炮架俯射轰沉崖下黑帆接应突击艇',
        summaryZh: '修复崖顶岸防炮架俯射轰沉崖下黑帆接应突击艇',
        resolutionNarrativeZh:
          '你迅速垫高断崖臼炮尾楔算出海风偏角，三发炽热链弹精准砸断崖下接应舢板桅杆，攀崖海盗军心崩溃纷纷弃械投降！',
        failNarrativeZh:
          '海风吹偏首轮炮弹，但震耳炮声及时惊动了近岸巡逻船，守军趁势反扑夺回烽火台。',
        effects: {
          prosperityDelta: 19,
          restoreShops: true,
          factionDeltas: { wayfarer_guild: 20, silver_dawn_inquisition: 12, blackwake_syndicate: -20 },
          guildGp: 115,
          goldDelta: 345,
          xpDelta: 690,
        },
        failEffects: {
          prosperityDelta: 9,
          factionDeltas: { wayfarer_guild: 10 },
          guildGp: 50,
          goldDelta: 140,
          xpDelta: 300,
        },
      },
    ],
  },

  {
    id: 'enc_c17_river_ford_causeway_defense',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《古渡漫水石坝：主河浅滩桥头堡的涉水阻击战》',
    subtitleZh: '铁颚掠夺军涉过半淹鹅卵石漫水坝，两岸桥头哨堡铁链急绷',
    summaryZh: '主河浅滩古渡口半淹漫水石坝遭兽人强渡，需依托两岸桥头堡阻击',
    briefZh: '主河浅滩古渡口半淹漫水石坝遭兽人强渡，需依托两岸桥头堡阻击',
    settlementId: 'anchor_high_town',
    beaconArchetype: 'amber_round_table_scales',
    arenaArchetypeId: 'river_ford_stone_causeway',
    bossBodyScaleClass: 'large_elite',
    isWorldRaidAnomaly: true,
    isHostileEncounter: true,
    hostileFactionId: 'ironjaw_orc_raiders',
    terrainCausalDomain: 'river_ford_crossing',
    countdownHours: 20,
    defaultActiveOnBoot: true,
    worldPos: { x: 145.0, y: 5.8, z: -205.0 },
    recommendedLevel: 5,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['古渡口守闸老兵 雷恩', '铁颚涉水先锋百夫长 碎石格鲁'],
    openingNarrativeZh:
      '主河中游浅滩水花飞溅，一条半浸碧绿河水的古帝国石板漫水长坝连接东西两岸桥头石木哨堡；铁颚兽人重步兵正踩着分水尖墩间没过小腿的急流强行涉渡，若东岸桥头堡失守，腹地粮道将被腰斩！',
    choices: [
      {
        id: 'choice_c17_winch_river_chain_and_sluice_surge',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【绞链开闸】摇起两岸拦河铁链并开启分水闸冲垮涉水敌阵',
        shortLabelZh: '拉起桥头堡拦河铁索并借上游急流将兽人冲下漫水石坝',
        summaryZh: '拉起桥头堡拦河铁索并借上游急流将兽人冲下漫水石坝',
        resolutionNarrativeZh:
          '你带队死守西岸分水石墩，发力摇动桥头堡铁索绞盘令碗口粗的拦河铁链猛然绷出水面，同时打开上游蓄水木闸！湍急洪峰撞上立足未稳的铁颚先锋，小队趁势踏浪反击全歼来犯掠夺军！',
        effects: {
          prosperityDelta: 21,
          restoreShops: true,
          factionDeltas: { border_wardens: 22, wayfarer_guild: 18, ironjaw_orc_raiders: -24 },
          guildGp: 120,
          goldDelta: 350,
          xpDelta: 680,
          items: [{ id: 'itm_ford_warden_bronze_seal', nameZh: '古渡桥头堡镇水铜印', count: 1 }],
        },
      },
      {
        id: 'choice_c17_fortify_causeway_toll_charter',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【修坝立契】出资二百金镑加固分水尖墩换取渡口通行分成契',
        shortLabelZh: '注资加固古渡漫水石坝与双岸桥头堡并签商队护渡分红契',
        summaryZh: '注资加固古渡漫水石坝与双岸桥头堡并签商队护渡分红契',
        requirements: {
          goldCost: 200,
          acceptedItemsOrTradeNotes: ['itm_refined_coldiron_ingots', 'oak_timber_beam'],
        },
        resolutionNarrativeZh:
          '新砌的花岗岩分水棱墩与双层桥头哨楼牢不可破，击退流寇后灰铁行商同盟正式授予你《主河古渡漫水石坝护航分红契》，往来驮驴与马车络绎不绝！',
        effects: {
          prosperityDelta: 24,
          restoreShops: true,
          taxFreeContract: {
            contractId: 'contract_river_ford_causeway_passage',
            titleZh: '《主河古渡漫水石坝商队护渡分红契》',
            settlementId: 'anchor_high_town',
            dailyDividendGold: 50,
            perkZh: '全境涉水渡口与石桥驿站补给免费，每日获商队护渡分红 50 金镑',
          },
          factionDeltas: { wayfarer_guild: 24, copperanvil_dwarves: 14, ironjaw_orc_raiders: -20 },
          guildGp: 112,
          goldDelta: 320,
          xpDelta: 640,
        },
      },
    ],
  },

  {
    id: 'enc_c18_ruined_aqueduct_caravan_ambush',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《断拱高架引水渠：冲积平原巨柱阴影下的伏击破围》',
    subtitleZh: '十三米高古帝国双层断拱石柱投下修长阴影，流寇据守倾塌水槽',
    summaryZh: '冲积平原古帝国断拱高架引水渠巨柱群潜伏劫掠团，威胁平原粮道',
    briefZh: '冲积平原古帝国断拱高架引水渠巨柱群潜伏劫掠团，威胁平原粮道',
    settlementId: 'anchor_faction_keep',
    beaconArchetype: 'crimson_anomaly_rift',
    arenaArchetypeId: 'ruined_aqueduct_pillars_ambush',
    bossBodyScaleClass: 'large_elite',
    isWorldRaidAnomaly: true,
    isHostileEncounter: true,
    hostileFactionId: 'ironjaw_orc_raiders',
    terrainCausalDomain: 'alluvial_aqueduct_plain',
    countdownHours: 22,
    defaultActiveOnBoot: true,
    worldPos: { x: 420.0, y: 7.0, z: 120.0 },
    recommendedLevel: 6,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['晨辉平原押粮官 凯兰', '断渠伏击弓手头目 裂弓达格'],
    openingNarrativeZh:
      '辽阔冲积平原上横亘着一列拔地十三米高的第一纪元古帝国双层断拱高架引水渠，残存的半圆石拱与悬空引水石槽滴落清泉；铁颚伏击弓手占据高架拱顶与地面倾塌巨型方柱掩体，将满载新麦的押粮车队死死压制在渠影之下！',
    choices: [
      {
        id: 'choice_c18_pillar_leap_counter_ambush',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【借柱反伏】依托倾塌拱顶石掩体迂回攀上高架水槽肃清敌弓手',
        shortLabelZh: '穿插古引水渠方柱掩体攀顶夺取制高点反制伏击团',
        summaryZh: '穿插古引水渠方柱掩体攀顶夺取制高点反制伏击团',
        resolutionNarrativeZh:
          '你借地面散落的拱顶楔石掩体规避箭雨，踩着藤蔓残柱疾登十三米高的上层引水石槽，居高临下横扫伏击弓手阵地！押粮车队鸣角突围，整条冲积平原古渠走廊重归畅通！',
        effects: {
          prosperityDelta: 22,
          restoreShops: true,
          factionDeltas: { wayfarer_guild: 22, border_wardens: 20, ironjaw_orc_raiders: -24 },
          guildGp: 126,
          goldDelta: 375,
          xpDelta: 730,
          items: [{ id: 'itm_imperial_aqueduct_keystone_charm', nameZh: '古帝国高架渠镇水拱心石徽', count: 1 }],
        },
      },
      {
        id: 'choice_c18_rupture_upper_flume_cascade',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '奥秘',
        ability: 'INT',
        dc: 15,
        labelZh: '【震裂悬渠】轰开上层蓄水石槽残栓令飞瀑倾泻冲乱敌军',
        shortLabelZh: '击穿高架引水渠残存蓄水槽令人工飞瀑浇灭敌军火矢',
        summaryZh: '击穿高架引水渠残存蓄水槽令人工飞瀑浇灭敌军火矢',
        resolutionNarrativeZh:
          '你精准锁定双层石拱承重水栓一击轰碎，积蓄百年的高架清泉化作十余米宽的银白飞瀑倾泻而下，瞬间浇灭敌军火箭并冲散掩体后的伏兵！',
        failNarrativeZh:
          '水栓仅裂开半道缝隙，但飞溅水雾遮蔽了敌弓手视线，护粮骑兵趁机冲垮伏击圈。',
        effects: {
          prosperityDelta: 20,
          restoreShops: true,
          factionDeltas: { starfall_arcanists: 18, wayfarer_guild: 18, ironjaw_orc_raiders: -20 },
          guildGp: 114,
          goldDelta: 340,
          xpDelta: 675,
        },
        failEffects: {
          prosperityDelta: 10,
          factionDeltas: { wayfarer_guild: 10 },
          guildGp: 48,
          goldDelta: 135,
          xpDelta: 290,
        },
      },
    ],
  },

  {
    id: 'enc_c19_volcanic_lava_span_magma_titan',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《熔岩天梁巨神：东北活火山赤金岩浆河上的八十六米石梁决战》',
    subtitleZh: '八十六米六方玄武岩天然石梁横跨沸腾岩浆河，熔火泰坦踏梁苏醒',
    summaryZh: '东北活火山熔岩河道上直径八十六米玄武岩天梁唤醒熔火巨神首领',
    briefZh: '东北活火山熔岩河道上直径八十六米玄武岩天梁唤醒熔火巨神首领',
    settlementId: 'settlement_starfall_observatory',
    beaconArchetype: 'crimson_anomaly_rift',
    arenaArchetypeId: 'volcanic_lava_span_titan',
    bossBodyScaleClass: 'colossal_titan',
    isWorldRaidAnomaly: true,
    isColossalWorldBoss: true,
    isHostileEncounter: true,
    hostileFactionId: 'cinder_crown_cabal',
    terrainCausalDomain: 'volcanic_lava_river_span',
    countdownHours: 24,
    defaultActiveOnBoot: true,
    worldPos: { x: 806.0, y: 37.2, z: -682.0 },
    recommendedLevel: 9,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['裂冠唤火大宗主 烬颅伊格尼', '铜砧屠龙重弩远征军'],
    openingNarrativeZh:
      '东北活火山锥喷涌而出的炽热赤金岩浆河奔流咆哮，一座总跨度达八十六米的太古六方柱状节理玄武岩天然石梁横跨沸腾熔岩峡槽！裂冠邪教以四座缚神黑铁链塔汲取岩浆地火，唤醒了身高逾十八米的熔火玄武泰坦，整座东北山脉随之震颤！',
    choices: [
      {
        id: 'choice_c19_sunder_magma_titan_on_basalt_span',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【天梁讨神】于八十六米玄武岩巨梁开阔战台正面击溃熔火泰坦',
        shortLabelZh: '在横跨岩浆河的八十六米玄武岩天梁战台展开团队决战斩灭泰坦',
        summaryZh: '在横跨岩浆河的八十六米玄武岩天梁战台展开团队决战斩灭泰坦',
        resolutionNarrativeZh:
          '远征团队在直径八十六米的宏阔玄武岩石梁战台上展开扇形拉锯，接连触发四座缚龙黑铁桩锁死泰坦双臂，最终一剑贯穿其胸口沸腾的赤金熔核！庞大石躯轰然崩解化作冷却黑曜岩柱，东北活火山狂暴岩浆流彻底平息！',
        effects: {
          prosperityDelta: 28,
          restoreShops: true,
          unlockOverskillId: 'overskill_full_control_encounter',
          factionDeltas: { copperanvil_dwarves: 28, starfall_arcanists: 24, border_wardens: 22, cinder_crown_cabal: -32 },
          guildGp: 195,
          goldDelta: 680,
          xpDelta: 1280,
          items: [{ id: 'itm_basalt_span_magma_titan_core', nameZh: '天梁熔火泰坦不灭赤金核', count: 1 }],
        },
      },
      {
        id: 'choice_c19_guild_rank_sluice_diversion_siege',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'B',
        labelZh: '【B级征召】调集矮人熔岩导流闸与重弩团截断泰坦地火补给',
        shortLabelZh: '凭B级以上冒险者权限调度熔岩分流闸抽干石梁下方地脉火源',
        summaryZh: '凭B级以上冒险者权限调度熔岩分流闸抽干石梁下方地脉火源',
        resolutionNarrativeZh:
          '你出示高阶公会征召徽记，铜砧工兵团同时扳动玄武岩石梁两侧的熔岩导流铁闸将赤金岩浆导入侧谷冷却池；失去地火滋养的熔火泰坦甲壳寸寸脆裂，联军一鼓作气荡平裂冠祭坛！',
        effects: {
          prosperityDelta: 26,
          restoreShops: true,
          factionDeltas: { copperanvil_dwarves: 30, wayfarer_guild: 22, cinder_crown_cabal: -28 },
          guildGp: 175,
          goldDelta: 590,
          xpDelta: 1120,
        },
      },
    ],
  },

  {
    id: 'enc_a08_chile_bactrian_naadam_fair',
    category: 'CULINARY_DIPLOMACY',
    titleZh: '《敕勒双峰驼帮那达慕互市：风动转经筒下的炙烤驼峰与赤牙劫营》',
    subtitleZh: '紫铜风动转经筒迎风飞旋，炙烤香料驼峰肉犒赏骑手共拒赤牙五兵种劫掠',
    summaryZh: '敕勒双峰驼帮在高原毡城举办那达慕互市，急需热食宴饮并击退赤牙兽人五兵种游骑',
    briefZh: '敕勒双峰驼帮在高原毡城举办那达慕互市，急需热食宴饮并击退赤牙兽人五兵种游骑',
    settlementId: 'settlement_starfall_observatory',
    neutralFactionId: 'neutral_steppe_nomad_khanate',
    neutralEnclaveId: 'enclave_nomad_amberhill_pasture_yurt',
    featuredMechanismId: 'mech_nomad_wind_prayer_wheel',
    hostileSubdividedUnitIds: [
      'redfang_ironjaw_warlord_brute',
      'redfang_goblin_warg_lancer',
      'redfang_siege_powder_sapper',
      'redfang_blood_totem_shaman',
      'redfang_javelin_skirmisher',
    ],
    beaconArchetype: 'ironpot_culinary_camp',
    arenaArchetypeId: 'plateau_nomad_yurt_caravanserai',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'neutral_enclave_outskirts',
    defaultActiveOnBoot: true,
    worldPos: { x: -535.0, y: 28.6, z: -215.0 },
    recommendedLevel: 4,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['敕勒双峰驼帮大商头 巴图尔', '赤牙铁颚督军与狼骑五兵种劫掠队'],
    openingNarrativeZh:
      '断层高原北丘的风动紫铜转经筒柱在劲风中嗡鸣回旋，敕勒双峰驼帮正卸下百驮西域岩盐与毛毡筹备那达慕互市；然而外围草坡已浮现铁颚重甲督军巨汉、赤牙座狼突骑枪兵、攻城火药工兵、荒原骨冠战鼓萨满与猎头标枪手组成的赤牙五兵种劫掠队，驼帮骑士急需热食壮行！',
    choices: [
      {
        id: 'choice_a08_roast_hump_feast_and_camel_pact',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【炙肉犒师】端出蜜汁香料烤肉盛宴激励驼帮骑手迎敌立契',
        shortLabelZh: '烹制二星以上炙烤热食犒劳敕勒驼帮并签双峰重驼联运契',
        summaryZh: '烹制二星以上炙烤热食犒劳敕勒驼帮并签双峰重驼联运契',
        requirements: {
          minCookingLevel: 2,
          acceptedDishTags: ['roast', 'rib', 'steak', 'stew', 'meat', 'handmade_meal'],
          minDishStars: 2,
          fallbackAllowRawIngredients: ['wild_boar_rib', 'highland_honey'],
        },
        resolutionNarrativeZh:
          '滚烫酥香的炙烤肉排配草原酥油茶令敕勒骑手士气暴涨，驼帮弓骑借风动转经筒柱掩护齐射驱散赤牙座狼突骑！巴图尔大商头当场与你缔结《敕勒双峰重驼跨原免税联运契》，并拨出一头健硕双峰负重商驼随行！',
        effects: {
          prosperityDelta: 22,
          taxFreeContract: {
            contractId: 'contract_chile_bactrian_naadam_caravan',
            titleZh: '《敕勒双峰驼帮那达慕跨原免税联运契》',
            settlementId: 'settlement_starfall_observatory',
            dailyDividendGold: 56,
            perkZh: '随行驮驴与双峰商驼负重上限提升 25%，每日获高原驼帮互市分红 56 金镑',
          },
          factionDeltas: {
            neutral_steppe_nomad_khanate: 26,
            wayfarer_guild: 18,
            border_wardens: 14,
            ironjaw_orc_raiders: -20,
          },
          guildGp: 96,
          goldDelta: 245,
          xpDelta: 460,
          unlockedMounts: [{ id: 'mount_chile_bactrian_pack_camel', nameZh: '敕勒金铃双峰重装商驼', canFly: false, speedBonusPct: 32 }],
        },
      },
      {
        id: 'choice_a08_spin_prayer_wheel_wind_blessing',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '宗教',
        ability: 'WIS',
        dc: 14,
        labelZh: '【拨筒借风】顺风催动紫铜转经筒激荡高原罡风偏转敌军标枪',
        shortLabelZh: '校准游牧风动铜转经筒柱谐振风压，护佑那达慕营盘反击',
        summaryZh: '校准游牧风动铜转经筒柱谐振风压，护佑那达慕营盘反击',
        resolutionNarrativeZh:
          '你拨转四叶捕风铜杓令紫铜经筒高速飞旋，凛冽高原旋风将赤牙猎头标枪手与火药工兵的引信尽数吹灭，驼帮骑队乘势掩杀大获全胜！',
        failNarrativeZh:
          '高原乱流令经筒转速略滞，但浑厚铜音及时警醒了外围牧马哨骑合围退敌。',
        effects: {
          prosperityDelta: 17,
          factionDeltas: { neutral_steppe_nomad_khanate: 20, border_wardens: 15, ironjaw_orc_raiders: -16 },
          guildGp: 78,
          goldDelta: 185,
          xpDelta: 380,
        },
        failEffects: {
          prosperityDelta: 8,
          factionDeltas: { neutral_steppe_nomad_khanate: 10 },
          guildGp: 32,
          goldDelta: 75,
          xpDelta: 170,
        },
      },
      {
        id: 'choice_a08_cavalry_smash_redfang_five_arms',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【纵马破阵】率战马侧翼冲垮赤牙战鼓萨满与座狼枪兵编队',
        shortLabelZh: '正面凿穿赤牙兽人五兵种混编劫营锋线斩落骨冠萨满战鼓',
        summaryZh: '正面凿穿赤牙兽人五兵种混编劫营锋线斩落骨冠萨满战鼓',
        resolutionNarrativeZh:
          '你策骑重装战马直取荒原骨冠战鼓萨满，一击劈碎牛皮战鼓并斩退铁颚督军巨汉，赤牙五兵种劫掠队溃散逃离高原牧场！',
        effects: {
          prosperityDelta: 19,
          factionDeltas: { neutral_steppe_nomad_khanate: 22, border_wardens: 18, ironjaw_orc_raiders: -24 },
          guildGp: 90,
          goldDelta: 230,
          xpDelta: 440,
        },
      },
    ],
  },

  {
    id: 'enc_b08_clockwork_expedition_relic_golem',
    category: 'ROUND_TABLE_CONTRACT',
    titleZh: '《发条考古团遗迹魔像：蒸汽绞盘吊机下的太古青铜守卫协定》',
    subtitleZh: '蒸汽锅炉绞盘吊起太古碑芯，暴走守护魔像与裂冠夺宝队双重逼近',
    summaryZh: '发条考古团以蒸汽绞盘吊机发掘泰坦碑芯时唤醒守护遗迹魔像，并遭裂冠铸铁重卫觊觎',
    briefZh: '发条考古团以蒸汽绞盘吊机发掘泰坦碑芯时唤醒守护遗迹魔像，并遭裂冠铸铁重卫觊觎',
    settlementId: 'settlement_copperanvil_hold',
    neutralFactionId: 'neutral_clockwork_relic_expedition',
    neutralEnclaveId: 'enclave_clockwork_northplain_titan_trench',
    featuredMechanismId: 'mech_clockwork_steam_winch_derrick',
    hostileSubdividedUnitIds: [
      'cinder_hellforged_construct',
      'cinder_ash_arbalist',
      'cinder_magma_halberdier',
    ],
    beaconArchetype: 'amber_round_table_scales',
    arenaArchetypeId: 'abandoned_dwarven_quarry_pit',
    bossBodyScaleClass: 'large_elite',
    isHostileEncounter: true,
    hostileFactionId: 'cinder_crown_cabal',
    terrainCausalDomain: 'neutral_enclave_outskirts',
    defaultActiveOnBoot: true,
    worldPos: { x: 135.0, y: 14.8, z: -475.0 },
    recommendedLevel: 6,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['发条考古团首席技师 齿轮温斯顿', '苏醒的太古青铜守护魔像与裂冠夺宝构装队'],
    openingNarrativeZh:
      '北原泰坦发掘坑畔的发条考古蒸汽绞盘吊机喷吐白雾，刚将半块镌刻律令的青铜碑芯吊离深槽，沉睡千年的守护遗迹魔像便轰然起身；与此同时，裂冠教团派出的炼狱铸铁魔像重卫、火山灰风衣重弩手与裂冠重甲熔炉戟卫亦从岩脊扑来企图强夺碑芯！',
    choices: [
      {
        id: 'choice_b08_fund_steam_derrick_patent_charter',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【注资换阀】投入二百六十金镑加固蒸汽绞盘并买断遗迹发掘专利',
        shortLabelZh: '出资或提供冷铁锭升级蒸汽绞盘吊机锁死敌方构装体并签专利契',
        summaryZh: '出资或提供冷铁锭升级蒸汽绞盘吊机锁死敌方构装体并签专利契',
        requirements: {
          goldCost: 260,
          acceptedItemsOrTradeNotes: ['itm_refined_coldiron_ingots', 'cold_iron_ore'],
        },
        resolutionNarrativeZh:
          '高压黄铜锅炉全功率啮合主棘轮，发条考古蒸汽绞盘吊机猛然旋摆吊臂将十吨青铜碑芯精准嵌入镇压底座！守护遗迹魔像瞬间识别合法契印，调转巨锤将裂冠炼狱铸铁魔像重卫轰飞，考古团与你签署《泰坦发条遗物联合专利分红契》！',
        effects: {
          prosperityDelta: 24,
          restoreShops: true,
          taxFreeContract: {
            contractId: 'contract_clockwork_titan_relic_patent',
            titleZh: '《发条考古团泰坦齿轮专利与构装体护卫分红契》',
            settlementId: 'settlement_copperanvil_hold',
            dailyDividendGold: 62,
            perkZh: '机关修缮与工坊附魔耗材减免 20%，每日获发条考古团专利分红 62 金镑',
          },
          factionDeltas: {
            neutral_clockwork_relic_expedition: 28,
            copperanvil_dwarves: 20,
            starfall_arcanists: 16,
            cinder_crown_cabal: -22,
          },
          guildGp: 118,
          goldDelta: 365,
          xpDelta: 620,
        },
      },
      {
        id: 'choice_b08_override_relic_golem_harmonic_key',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '奥秘',
        ability: 'INT',
        dc: 15,
        labelZh: '【律令覆写】敲击碑芯青铜音叉重编守护遗迹魔像敌我识别码',
        shortLabelZh: '破译第一纪元发条律令让守护魔像反戈歼灭裂冠重弩与戟卫',
        summaryZh: '破译第一纪元发条律令让守护魔像反戈歼灭裂冠重弩与戟卫',
        resolutionNarrativeZh:
          '你以短剑轻叩青铜碑芯三道谐振刻槽，守护遗迹魔像眼眶红芒转为温润古铜色，迈步横扫将裂冠熔炉戟卫与重弩手悉数驱逐出境！',
        failNarrativeZh:
          '音叉频率偏差半阶令魔像短暂迟疑，考古团趁机拉起蒸汽吊机铁链完成碑芯转移。',
        effects: {
          prosperityDelta: 20,
          factionDeltas: { neutral_clockwork_relic_expedition: 24, starfall_arcanists: 20, cinder_crown_cabal: -18 },
          guildGp: 102,
          goldDelta: 295,
          xpDelta: 560,
          items: [{ id: 'itm_clockwork_brass_escapement_core', nameZh: '泰坦发条擒纵黄铜机芯', count: 1 }],
        },
        failEffects: {
          prosperityDelta: 9,
          factionDeltas: { neutral_clockwork_relic_expedition: 11 },
          guildGp: 42,
          goldDelta: 115,
          xpDelta: 240,
        },
      },
      {
        id: 'choice_b08_derrick_hoist_tactical_crush',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【甩链破甲】操纵蒸汽绞盘吊臂摆荡巨石砸碎裂冠铸铁魔像',
        shortLabelZh: '借蒸汽绞盘吊机悬链配重正面击毁裂冠炼狱铸铁魔像编队',
        summaryZh: '借蒸汽绞盘吊机悬链配重正面击毁裂冠炼狱铸铁魔像编队',
        resolutionNarrativeZh:
          '你果断拉下蒸汽泄压杆令吊机横臂疾旋，悬吊的泰坦石碑重重撞碎裂冠炼狱铸铁魔像胸甲，小队一拥而上肃清残敌并降伏遗迹魔像！',
        effects: {
          prosperityDelta: 19,
          factionDeltas: { neutral_clockwork_relic_expedition: 22, copperanvil_dwarves: 18, cinder_crown_cabal: -24 },
          guildGp: 98,
          goldDelta: 280,
          xpDelta: 530,
        },
      },
    ],
  },

  {
    id: 'enc_a09_mistfen_apothecary_hundred_herbs',
    category: 'CULINARY_DIPLOMACY',
    titleZh: '《草泽药师百草集：蒸汽炼金冷凝塔的辟瘴灵汤与沉钟五兵种驱散》',
    subtitleZh: '锤纹紫铜蒸馏釜凝出清瘴甘露，亟待熬制百草药膳抵御黑沼亡灵五兵种',
    summaryZh: '迷泽百草药师聚落架设蒸汽炼金冷凝塔提纯辟瘴汤剂，需击退逼近河湾的沉钟亡灵五兵种',
    briefZh: '迷泽百草药师聚落架设蒸汽炼金冷凝塔提纯辟瘴汤剂，需击退逼近河湾的沉钟亡灵五兵种',
    settlementId: 'anchor_sunken_abbey',
    neutralFactionId: 'neutral_mistfen_apothecary_coven',
    neutralEnclaveId: 'enclave_mistfen_willowbend_river_coven',
    featuredMechanismId: 'mech_apothecary_steam_alembic_tower',
    hostileSubdividedUnitIds: [
      'sunken_bell_executioner_knight',
      'sunken_spectral_lantern_wraith',
      'sunken_bone_tower_phalanx',
      'sunken_lich_bell_chanter',
      'sunken_plague_censer_ghoul',
    ],
    beaconArchetype: 'ironpot_culinary_camp',
    arenaArchetypeId: 'shrine_spring_grotto',
    bossBodyScaleClass: 'humanoid_party',
    isHostileEncounter: true,
    hostileFactionId: 'undead_sunken_bell_legion',
    terrainCausalDomain: 'neutral_enclave_outskirts',
    defaultActiveOnBoot: true,
    worldPos: { x: 435.0, y: 6.8, z: 335.0 },
    recommendedLevel: 5,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['草泽百草药师首座 青蒿长老柳茵', '黑沼渗出的沉钟断头台死骑与五兵种尸潮先遣'],
    openingNarrativeZh:
      '垂柳河曲药师寨外的草泽蒸汽炼金冷凝塔炉火微红，蛇形紫铜盘管正滴落翠青辟瘴原液；然而芦苇迷雾中已传来丧钟低吟，沉钟断头台重装死骑率领提灯引魂幽冥缚灵、万骨塔盾骸骨重步兵、丧钟死灵巫师与黑沼瘟疫铁笼尸鬼五兵种步步紧逼百草集市！',
    choices: [
      {
        id: 'choice_a09_brew_hundred_herb_antidote_broth',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【药膳融釜】将热汤佳肴兑入冷凝塔百草精露熬制辟瘴醒神煲',
        shortLabelZh: '以二星以上热汤料理调和蒸汽冷凝原液净化全集市瘟疫瘴气',
        summaryZh: '以二星以上热汤料理调和蒸汽冷凝原液净化全集市瘟疫瘴气',
        requirements: {
          minCookingLevel: 2,
          acceptedDishTags: ['soup', 'broth', 'stew', 'herb', 'tea', 'handmade_meal'],
          minDishStars: 2,
          fallbackAllowRawIngredients: ['abbey_silver_herb', 'river_eel_fillet'],
        },
        resolutionNarrativeZh:
          '醇厚鲜汤融合紫铜曲颈釜凝出的百草清露，化作温润药雾随蒸汽塔飞球阀喷涌全场！黑沼瘟疫铁笼尸鬼与幽冥缚灵触雾即溃，柳茵长老欣喜呈上《迷泽百草灵药免税采买契》与秘传清瘟丹方！',
        effects: {
          prosperityDelta: 21,
          restoreShops: true,
          taxFreeContract: {
            contractId: 'contract_mistfen_hundred_herbs_apothecary',
            titleZh: '《迷泽草泽药师百草集灵药直供分红契》',
            settlementId: 'anchor_sunken_abbey',
            dailyDividendGold: 50,
            perkZh: '治疗药剂与解毒草药采购享七五折，每日获百草集药材分红 50 金镑',
          },
          factionDeltas: {
            neutral_mistfen_apothecary_coven: 26,
            emerald_circle_druids: 18,
            sunken_bell_abbey: 16,
            undead_sunken_bell_legion: -22,
          },
          guildGp: 94,
          goldDelta: 240,
          xpDelta: 490,
          unlockedRecipes: ['recipe_mistfen_hundred_herb_elixir_soup'],
        },
      },
      {
        id: 'choice_a09_regulate_alembic_governor_mist_burst',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '自然',
        ability: 'WIS',
        dc: 14,
        labelZh: '【调压喷雾】校准塔顶离心飞球阀释放高压艾草圣露雾障',
        shortLabelZh: '精准调控草泽蒸汽炼金冷凝塔压力冲散丧钟死灵巫师冥雾',
        summaryZh: '精准调控草泽蒸汽炼金冷凝塔压力冲散丧钟死灵巫师冥雾',
        resolutionNarrativeZh:
          '你旋紧黄铜飞球调压杆令曲颈蒸馏釜压力骤升，温热纯阳艾草药雾顺风席卷三十米，丧钟死灵巫师的招魂法阵当场反噬崩解！',
        failNarrativeZh:
          '冷凝盘管泄压稍早，但浓郁药香仍成功护住了百草摊位免受尸毒侵染。',
        effects: {
          prosperityDelta: 17,
          factionDeltas: { neutral_mistfen_apothecary_coven: 22, sunken_bell_abbey: 14, undead_sunken_bell_legion: -18 },
          guildGp: 82,
          goldDelta: 195,
          xpDelta: 410,
        },
        failEffects: {
          prosperityDelta: 8,
          factionDeltas: { neutral_mistfen_apothecary_coven: 10 },
          guildGp: 35,
          goldDelta: 85,
          xpDelta: 185,
        },
      },
      {
        id: 'choice_a09_shatter_sunken_bell_five_unit_phalanx',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【破盾斩骑】正面击碎万骨塔盾重步兵阵线并斩落断头台死骑',
        shortLabelZh: '强突万骨塔盾防线优先击杀沉钟断头台重装死骑与提灯缚灵',
        summaryZh: '强突万骨塔盾防线优先击杀沉钟断头台重装死骑与提灯缚灵',
        resolutionNarrativeZh:
          '你绕过石龛掩体突入敌阵后腰，重击震碎提灯引魂幽冥缚灵的冥火灯笼并正面斩落断头台死骑，五兵种亡灵先遣队彻底化为枯骨！',
        effects: {
          prosperityDelta: 19,
          factionDeltas: { neutral_mistfen_apothecary_coven: 20, sunken_bell_abbey: 18, undead_sunken_bell_legion: -25 },
          guildGp: 92,
          goldDelta: 235,
          xpDelta: 470,
        },
      },
    ],
  },

  {
    id: 'enc_d08_astral_monastery_orrery_conjunction',
    category: 'OVERSKILL_ENLIGHTENMENT',
    titleZh: '《云顶观星苦修院：黄铜浑天转仪的岁差合相与霜骸五兵种破冰战》',
    subtitleZh: '三环黄铜浑天转仪映出百年星轨合相，霜骸巨魔五兵种趁暴雪叩关',
    summaryZh: '星穹山岳观星苦修院运转黄铜浑天转仪观测岁差合相，需抵御霜骸雪巨魔五兵种突袭',
    briefZh: '星穹山岳观星苦修院运转黄铜浑天转仪观测岁差合相，需抵御霜骸雪巨魔五兵种突袭',
    settlementId: 'settlement_frostpine_outpost',
    neutralFactionId: 'neutral_astral_monastic_order',
    neutralEnclaveId: 'enclave_monastic_cloudridge_west_eyrie',
    featuredMechanismId: 'mech_brass_astrolabe_orrery',
    hostileSubdividedUnitIds: [
      'frostbone_glacial_troll_crusher',
      'frostbone_mammoth_harpooner',
      'frostbone_blizzard_runewitch',
      'frostbone_ice_shield_marauder',
      'frostbone_wendigo_stalker',
    ],
    beaconArchetype: 'celestial_monolith_starring',
    arenaArchetypeId: 'runic_menhir_stonehenge',
    bossBodyScaleClass: 'large_elite',
    isHostileEncounter: true,
    hostileFactionId: 'frostbone_titan_cult',
    terrainCausalDomain: 'alpine_snow_pass',
    defaultActiveOnBoot: true,
    worldPos: { x: -310.0, y: 31.5, z: -710.0 },
    recommendedLevel: 7,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['星穹观星苦修院首座 璇玑禅师', '霜骸冰岩巨魔碎骨者与寒霜女巫五兵种劫掠团'],
    openingNarrativeZh:
      '北境花岗岩脊上的星穹黄铜浑天转仪缓缓旋动三道黄道铜环，即将锁死百年一遇的极星合相轨迹；风雪呼啸间，霜骸冰岩巨魔碎骨者挥舞冰槌开道，偕同猛犸骨矛猎鲸勇士、极北寒霜符文女巫、冻土圆盾维京劫掠者与雪原长爪霜魇猎手五兵种猛扑观星石阵！',
    choices: [
      {
        id: 'choice_d08_align_brass_orrery_starlight_enlightenment',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '奥秘',
        ability: 'INT',
        dc: 15,
        labelZh: '【合相悟剑】拨正黄铜浑天转仪赤道环引星辉破去寒霜女巫暴雪障',
        shortLabelZh: '校准星穹黄铜浑天转仪三环合相，借星轨折光顿悟口传秘技',
        summaryZh: '校准星穹黄铜浑天转仪三环合相，借星轨折光顿悟口传秘技',
        resolutionNarrativeZh:
          '三道古旧黄铜星环在子午线严丝合缝咬合，澄澈星辉自浑天仪太阳铜核迸射而出，瞬间融穿极北寒霜符文女巫的冰雾结界！你在交错星轨间窥破攻防先机，当场领悟星穹口传绝学！',
        failNarrativeZh:
          '冻霜卡住外层黄道齿轮半息，但苦修武僧及时合阵护住转仪底座击退巨魔。',
        effects: {
          prosperityDelta: 22,
          unlockOverskillId: 'overskill_hawkeye_astral_locus',
          factionDeltas: {
            neutral_astral_monastic_order: 28,
            starfall_arcanists: 22,
            border_wardens: 16,
            frostbone_titan_cult: -22,
          },
          guildGp: 124,
          goldDelta: 330,
          xpDelta: 690,
        },
        failEffects: {
          prosperityDelta: 9,
          factionDeltas: { neutral_astral_monastic_order: 12 },
          guildGp: 46,
          goldDelta: 120,
          xpDelta: 250,
        },
      },
      {
        id: 'choice_d08_repel_frostbone_five_arm_assault',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【巨石破槌】借十二符文石柱卡位阻截冰岩巨魔碎骨者与霜魇猎手',
        shortLabelZh: '依托石阵夹角分割霜骸五兵种锋线，击溃冰岩巨魔与猎鲸骨矛手',
        summaryZh: '依托石阵夹角分割霜骸五兵种锋线，击溃冰岩巨魔与猎鲸骨矛手',
        resolutionNarrativeZh:
          '你巧借巨石横梁死角避开猛犸骨矛齐射，反手重创突后的雪原长爪霜魇猎手与冰岩巨魔碎骨者，苦修院铜钟齐鸣震退凛冬蛮族！',
        effects: {
          prosperityDelta: 20,
          factionDeltas: { neutral_astral_monastic_order: 24, border_wardens: 20, frostbone_titan_cult: -26 },
          guildGp: 112,
          goldDelta: 310,
          xpDelta: 640,
        },
      },
      {
        id: 'choice_d08_guild_charter_alpine_beacon_relay',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'C',
        labelZh: '【C级协防】调拨霜松巡林卫重弩哨队与苦修院共建雪垭星象预警网',
        shortLabelZh: '凭C级以上公会权限促成巡林卫与星穹苦修院联防夹击霜骸军',
        summaryZh: '凭C级以上公会权限促成巡林卫与星穹苦修院联防夹击霜骸军',
        resolutionNarrativeZh:
          '你亮出高阶公会联防调令，霜松断崖巡林卫自侧岭火箭齐发压制冻土圆盾维京劫掠者，苦修院正式向冒险者公会开放高岭星历图库！',
        effects: {
          prosperityDelta: 23,
          factionDeltas: { neutral_astral_monastic_order: 26, border_wardens: 22, wayfarer_guild: 14, frostbone_titan_cult: -24 },
          guildGp: 118,
          goldDelta: 325,
          xpDelta: 650,
        },
      },
    ],
  },

  {
    id: 'enc_e07_freeport_league_blacksail_cove_convoy',
    category: 'ADVENTURER_CAMARADERIE',
    titleZh: '《灰帆自由港盟护航令：海湾绞盘灯塔与黑帆五兵种私掠团截击》',
    subtitleZh: '黑帆燧发枪船长率海妖祭司与重炮手五兵种封锁避风港航道',
    summaryZh: '自由行商与海湾港盟商船队在灰帆崖顶灯塔外遭黑帆海盗五兵种围堵，亟待解围',
    briefZh: '自由行商与海湾港盟商船队在灰帆崖顶灯塔外遭黑帆海盗五兵种围堵，亟待解围',
    settlementId: 'settlement_greyhaven_port',
    neutralFactionId: 'neutral_free_caravan_harbor_league',
    neutralEnclaveId: 'enclave_caravan_greysail_cove_port',
    featuredMechanismId: 'mech_coastal_harbor_capstan_crane',
    hostileSubdividedUnitIds: [
      'blacksail_flintlock_captain',
      'blacksail_cutlass_boarder',
      'blacksail_swivel_cannoneer',
      'blacksail_abyssal_tide_siren',
      'blacksail_harpoon_netter',
    ],
    beaconArchetype: 'distress_caravan_campfire',
    arenaArchetypeId: 'coastal_cliff_beacon_siege',
    bossBodyScaleClass: 'large_elite',
    isHostileEncounter: true,
    hostileFactionId: 'blackwake_syndicate',
    terrainCausalDomain: 'coastal_cliff_headland',
    defaultActiveOnBoot: true,
    worldPos: { x: 65.0, y: 11.4, z: 715.0 },
    recommendedLevel: 6,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['灰帆自由港盟领航总长 海歌玛琳', '黑帆三角帽燧发枪船长与暗礁海妖五兵种私掠团'],
    openingNarrativeZh:
      '南洋灰帆避风海湾的石砌栈桥大吊车旁火光告急，黑帆三角帽燧发枪船长亲率跳帮弯刀水手暴徒、扛炮散弹重炮手、暗礁海妖唤潮祭司与黑礁飞爪捕网手五兵种攀上岬角烽火台，企图借海妖迷雾劫走自由港盟的香料商船队！',
    choices: [
      {
        id: 'choice_e07_capstan_crane_sweep_blacksail_boarders',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【旋吊破网】推动海岸码头旋转绞盘吊臂横扫捕网手并直取燧发枪船长',
        shortLabelZh: '借旋转货运吊臂砸散黑礁捕网手与重炮手，正面击败黑帆五兵种',
        summaryZh: '借旋转货运吊臂砸散黑礁捕网手与重炮手，正面击败黑帆五兵种',
        resolutionNarrativeZh:
          '你发力旋动四柄海港绞盘令悬吊重货箱横扫崖沿，将黑礁飞爪捕网手与扛炮散弹重炮手连人带炮撞落礁盘，随后突进打断暗礁海妖吟唱并生擒燧发枪船长！',
        effects: {
          prosperityDelta: 23,
          restoreShops: true,
          factionDeltas: {
            neutral_free_caravan_harbor_league: 28,
            wayfarer_guild: 20,
            border_wardens: 14,
            blackwake_syndicate: -26,
          },
          guildGp: 116,
          goldDelta: 355,
          xpDelta: 650,
          items: [{ id: 'itm_greysail_brass_sextant', nameZh: '灰帆港盟古铜航海六分仪', count: 1 }],
        },
      },
      {
        id: 'choice_e07_underwrite_freeport_convoy_insurance',
        approach: CHOICE_APPROACH_TYPES.CRAFT_DELIVERY,
        labelZh: '【护航入股】注资二百二十金镑装备港盟护航快船换取海湾关税分红',
        shortLabelZh: '投入资金补齐自由港盟岸防链弹并签署南洋香料航线分红契',
        summaryZh: '投入资金补齐自由港盟岸防链弹并签署南洋香料航线分红契',
        requirements: {
          goldCost: 220,
          acceptedItemsOrTradeNotes: ['itm_refined_coldiron_ingots', 'trade_spice_bale'],
        },
        resolutionNarrativeZh:
          '补齐冷铁链弹的自由港盟护航炮艇齐射驱散海妖浓雾，黑帆私掠船狼狈撤退！海歌玛琳总长与你签署《灰帆自由港盟海陆联运免税分红契》！',
        effects: {
            prosperityDelta: 25,
            restoreShops: true,
            taxFreeContract: {
              contractId: 'contract_greysail_freeport_maritime_dividend',
              titleZh: '《灰帆自由港盟海湾香料航线护航分红契》',
              settlementId: 'settlement_greyhaven_port',
              dailyDividendGold: 58,
              perkZh: '沿海港口船票与远洋特产采购减免 20%，每日获海湾港盟航运分红 58 金镑',
            },
            factionDeltas: {
              neutral_free_caravan_harbor_league: 30,
              wayfarer_guild: 22,
              blackwake_syndicate: -22,
            },
            guildGp: 110,
            goldDelta: 335,
            xpDelta: 610,
        },
      },
      {
        id: 'choice_e07_pierce_siren_fog_signal_lamp',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '察觉',
        ability: 'WIS',
        dc: 15,
        labelZh: '【辨音破雾】识破暗礁海妖幻音方位并以铜镜灯号引商船避礁入港',
        shortLabelZh: '看穿暗礁海妖唤潮祭司声源，点亮引航灯号令商船零伤亡进港',
        summaryZh: '看穿暗礁海妖唤潮祭司声源，点亮引航灯号令商船零伤亡进港',
        resolutionNarrativeZh:
          '你屏息辨明海浪回音中的海妖真身一箭惊退唤潮祭司，随即打出三长一短黄铜引航灯号，十二艘满载商船毫发无损驶入灰帆避风港！',
        failNarrativeZh:
          '海雾折射令灯号略慢半拍，但尾随商船仍及时避开了最险恶的暗礁网阵。',
        effects: {
          prosperityDelta: 19,
          factionDeltas: { neutral_free_caravan_harbor_league: 24, wayfarer_guild: 16, blackwake_syndicate: -18 },
          guildGp: 96,
          goldDelta: 285,
          xpDelta: 550,
        },
        failEffects: {
          prosperityDelta: 9,
          factionDeltas: { neutral_free_caravan_harbor_league: 11 },
          guildGp: 40,
          goldDelta: 110,
          xpDelta: 230,
        },
      },
    ],
  },

  {
    id: 'enc_c20_cinder_five_arm_inquisition_patrol_ambush',
    category: 'WORLD_RAID_ANOMALY',
    titleZh: '《五兵种混编烬冠审判巡逻队伏击：翠环古橡圣林边的黑曜猎巫围猎》',
    subtitleZh: '黑曜铁冠审判祭司率戟卫、重弩、魔像与双刃刺客五兵种设伏圣林古道',
    summaryZh: '五兵种混编烬冠审判巡逻队在翠环德鲁伊圣林外围构筑战壕伏击圈，企图焚毁古橡灵脉',
    briefZh: '五兵种混编烬冠审判巡逻队在翠环德鲁伊圣林外围构筑战壕伏击圈，企图焚毁古橡灵脉',
    settlementId: 'settlement_emerald_grove',
    neutralFactionId: 'neutral_druidic_grove_circle',
    neutralEnclaveId: 'enclave_druid_deepwood_heart_grove',
    featuredMechanismId: 'mech_colossal_siege_ballista',
    hostileSubdividedUnitIds: [
      'cinder_obsidian_inquisitor',
      'cinder_magma_halberdier',
      'cinder_ash_arbalist',
      'cinder_hellforged_construct',
      'cinder_abyssal_cult_zealot',
    ],
    beaconArchetype: 'crimson_anomaly_rift',
    arenaArchetypeId: 'siege_trench_and_ballista',
    bossBodyScaleClass: 'large_elite',
    isWorldRaidAnomaly: true,
    isHostileEncounter: true,
    hostileFactionId: 'cinder_crown_cabal',
    terrainCausalDomain: 'neutral_enclave_outskirts',
    countdownHours: 20,
    defaultActiveOnBoot: true,
    worldPos: { x: 495.0, y: 13.5, z: -125.0 },
    recommendedLevel: 7,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: ['翠环深林大德鲁伊 橡冠艾隆', '黑曜铁冠审判祭司领衔的五兵种混编烬冠审判巡逻队'],
    openingNarrativeZh:
      '翠冠深林母树外围的焦土缓坡上，一支满编的五兵种混编烬冠审判巡逻队已掘开攻城壕沟：前排炼狱铸铁魔像重卫与裂冠重甲熔炉戟卫结成铁壁，高台火山灰风衣重弩手扣弦封路，侧翼草丛潜伏赤纹双刃狂信刺客，中央黑曜铁冠审判祭司正高举烙铁法杖准备引燃圣林根脉！',
    choices: [
      {
        id: 'choice_c20_counter_ambush_shatter_five_arm_patrol',
        approach: CHOICE_APPROACH_TYPES.MARTIAL_TACTICAL,
        labelZh: '【破伏夺弩】先揪出侧翼狂信刺客再夺重型弩炮轰穿铸铁魔像与审判祭司',
        shortLabelZh: '针对五兵种混编烬冠巡逻队弱点逐个击破，夺取阵地弩炮反杀祭司',
        summaryZh: '针对五兵种混编烬冠巡逻队弱点逐个击破，夺取阵地弩炮反杀祭司',
        resolutionNarrativeZh:
          '你识破草坡杀机率先格杀潜行的赤纹双刃狂信刺客，旋即突上东侧高台夺过攻城破龙扭力弩炮，一发冷铁重矢洞穿炼狱铸铁魔像炉芯并震飞裂冠熔炉戟卫！失去前排掩护的黑曜铁冠审判祭司与火山灰重弩手被你与翠环德鲁伊合力全歼！',
        effects: {
          prosperityDelta: 25,
          restoreShops: true,
          factionDeltas: {
            neutral_druidic_grove_circle: 30,
            emerald_circle_druids: 24,
            border_wardens: 20,
            cinder_crown_cabal: -30,
          },
          guildGp: 142,
          goldDelta: 420,
          xpDelta: 820,
          items: [{ id: 'itm_cinder_inquisitor_obsidian_seal', nameZh: '黑曜铁冠审判官断罪徽记', count: 1 }],
        },
      },
      {
        id: 'choice_c20_druidic_thorn_root_entangle_trap',
        approach: CHOICE_APPROACH_TYPES.SKILL_CHECK_D20,
        skill: '自然',
        ability: 'WIS',
        dc: 15,
        labelZh: '【古橡缠根】共鸣翠环母树地脉唤起铁棘古根锁死魔像与重甲戟卫',
        shortLabelZh: '引动翠环圣林根须缠绕烬冠重甲前排，瓦解五兵种协同火力网',
        summaryZh: '引动翠环圣林根须缠绕烬冠重甲前排，瓦解五兵种协同火力网',
        resolutionNarrativeZh:
          '你按住覆苔界石与大德鲁伊同调咏唱，数十条碗口粗的苍翠古橡根须破土暴起，将笨重的炼狱铸铁魔像与熔炉戟卫死死箍在原地，圣林猎手顺势拔除高台重弩手与审判祭司！',
        failNarrativeZh:
          '灰烬焦土削弱了表层根须，但腾起的荆棘花粉依然迷乱了火山灰重弩手的准星。',
        effects: {
          prosperityDelta: 22,
          restoreShops: true,
          factionDeltas: {
            neutral_druidic_grove_circle: 28,
            emerald_circle_druids: 22,
            cinder_crown_cabal: -26,
          },
          guildGp: 126,
          goldDelta: 370,
          xpDelta: 740,
        },
        failEffects: {
          prosperityDelta: 10,
          factionDeltas: { neutral_druidic_grove_circle: 12 },
          guildGp: 52,
          goldDelta: 145,
          xpDelta: 310,
        },
      },
      {
        id: 'choice_c20_guild_griffon_and_warden_pincer',
        approach: CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE,
        minGuildRank: 'C',
        labelZh: '【C级空地合围】召请狮鹫巡空骑与翠环树卫自高空俯冲拔除重弩阵地',
        shortLabelZh: '凭C级以上公会权限呼叫狮鹫空袭压制火山灰重弩手并合围审判官',
        summaryZh: '凭C级以上公会权限呼叫狮鹫空袭压制火山灰重弩手并合围审判官',
        resolutionNarrativeZh:
          '伴随穿云鹰唳，两骑公会狮鹫自林冠俯冲掀翻火山灰风衣重弩手高台，地面翠环树卫与战马骑队两翼合拢，将五兵种混编烬冠审判巡逻队彻底荡平！',
        effects: {
          prosperityDelta: 24,
          restoreShops: true,
          factionDeltas: {
            neutral_druidic_grove_circle: 26,
            border_wardens: 24,
            wayfarer_guild: 16,
            cinder_crown_cabal: -28,
          },
          guildGp: 134,
          goldDelta: 395,
          xpDelta: 780,
        },
      },
    ],
  },
];

/* ============================================================================
 * 4B. V18 R2-08: 32-Class High-Narrative-Density Isekai World & Labyrinth-Gate
 *     Random Event Expansion (20 Enriched Core Archetypes + 12 New Flagship Events)
 *     - Every event in the 32-class suite carries 400~700 chars of vivid light-novel prose,
 *       3~4 differentiated approaches (D20 Check / Monster Cuisine / True-Sight Appraisal / Diplomatic Privilege),
 *       and bidirectional linkage (`sagaThreadId` & `sagaEchoTrigger`) to R1-09's 12 cross-continent sagas.
 * ========================================================================== */

const V18_CLASSIC_TWENTY_ISEKAI_ENRICHMENTS = [
  {
    "id": "enc_a01_gorge_ironpot_soup",
    "slot": 1,
    "sagaShortId": "saga_01",
    "sagaThreadId": "saga_01_golden_country_chef",
    "sagaTargetNodeId": "saga_01_node_1_tavern_ballad",
    "narrative": "深秋的冷雨顺着碎石水车峡谷两侧陡峭的板岩断崖滑落，将青石古道洗得泛起一层幽暗水光。在临时支起的湿帆布棚下，大地人边防巡骑分队长康拉德正用匕首削下一块干硬如榆木屑的军需黑麦饼，面无表情地泡进兑了冷溪水的锡碗里。几名还不满二十岁的年轻枪兵蹲在冒着青烟的湿柴堆旁瑟瑟发抖，连盔甲缝隙里渗出的雨水都带着刺骨寒意。自异界灾变将冒险者与大地人的命运捆绑在这片剑湾边疆以来，边防军始终对那些死而复生、行事跳脱的异界冒险者怀着深深的戒备，甚至固执地认为食物不过是维持行军体力的无味饲料。然而当你走近营火，敏锐的嗅觉却捕捉到康拉德腰间皮囊里残留的一缕宫廷鼠尾草与岩盐碎屑——那分明是当年王都御膳房总厨雷蒙遭贬谪前改良行军口粮时留下的老配方余韵。雨水敲打着铸铁锅盖叮当作响，溪畔肥美的翠峡鳟鱼正逆流跃出水面，林缘的霜甜野葱与走路菇幼株散发着清冽土香。只要一口翻滚着奶白汤汁的真材实料铁锅热汤，或是看穿那份尘封军粮配方的真眼鉴识，便足以融化横亘在异界旅人与边疆铁骑之间的坚冰。湿冷山风吹得巡骑们肩头的灰狼毛披风猎猎作响，几匹战马也在拴马桩旁不安地喷着白气，整座峡谷哨卡都在期盼一缕能驱散秋夜阴霾的人间烟火与热汤暖意。",
    "priorSagaEcho": "你想起碎石驿酒馆里鲁特弹唱的《金勺流放曲》与矮人森西的水车屋手记，一眼认出康拉德皮囊里的鼠尾草正是雷蒙总厨早年赠予边防老兵的护胃秘方。",
    "extraChoice": {
      "id": "choice_a01_true_sight_royal_ration_appraisal",
      "approach": "SKILL_CHECK_D20",
      "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
      "trueSightAppraisal": true,
      "skill": "调查",
      "ability": "INT",
      "dc": 12,
      "labelZh": "【真眼鉴粮】看穿康拉德皮囊中雷蒙御厨早年留下的护胃香料暗记",
      "shortLabelZh": "凭真眼辨认出御厨雷蒙早年改良军粮的鼠尾草配方",
      "summaryZh": "凭真眼辨认出御厨雷蒙早年改良军粮的鼠尾草配方",
      "resolutionNarrativeZh": "你透过单镜微光指出康拉德香料袋内侧的御膳房火漆残印，准确说出雷蒙总厨当年拒下慢性毒药前的温胃汤方。老队长震惊地握住你的手，不仅放下全部戒备，还将珍藏的《边防野炊香料抄本》郑重赠予你！",
      "failNarrativeZh": "雨水模糊了皮囊上的暗印，但你对香料年份的精准判断仍令康拉德刮目相看，欣然邀你共饮暖身姜汤。",
      "effects": {
        "prosperityDelta": 15,
        "factionDeltas": {
          "border_wardens": 15,
          "wayfarer_guild": 10
        },
        "guildGp": 42,
        "goldDelta": 85,
        "xpDelta": 175,
        "items": [
          {
            "id": "slime_solvent_oil",
            "nameZh": "史莱姆万能溶脂净油",
            "count": 2
          }
        ]
      },
      "failEffects": {
        "prosperityDelta": 6,
        "factionDeltas": {
          "border_wardens": 7
        },
        "guildGp": 18,
        "goldDelta": 30,
        "xpDelta": 90
      }
    },
    "echoText": "康拉德分队长在边防军需日志中记下你复现的铁锅热汤，并将雷蒙御厨昔日改良军粮的善举传回碎石驿酒馆，与黄金乡御厨传说遥相呼应。"
  },
  {
    "id": "enc_a02_ravencrown_envoy_pancake",
    "slot": 2,
    "sagaShortId": "saga_01",
    "sagaThreadId": "saga_01_golden_country_chef",
    "sagaTargetNodeId": "saga_01_node_2_inn_spice_ledger",
    "narrative": "鸦冠边城北驿的八角石砌凉亭外，车马喧嚣被两排手持银纹长戟的王都仪仗卫隔绝在十步开外。王都内务府特使科尔温子爵披着镶金丝绒斗篷端坐主位，修长苍白的手指轻轻一推，便将市政书记官艾琳娜熬夜拟好的《边疆自由互市减税请愿书》滑到了冰冷的大理石桌沿。在他面前的雕花银盘里，两块按旧式贵族礼法冷制风干的咸牛肉派干瘪发硬，子爵连银叉都未曾碰过一下，眉宇间既有旅途颠簸三天三夜的倦怠饥乏，又带着王都高门对边地粗鄙饮食与异界冒险者集市的天然傲慢。艾琳娜攥着羽毛笔急得指节发白——一旦今日日落前拿不到内务府火漆核准，鸦冠商铺与迷宫素材摊位将面临三成重税。你却注意到子爵袖口沾着一星极淡的佛手柑红茶碎末，每当驿道旁飘来烤麦饼的暖香，他的喉结总会不自觉地微微滚动。这位看似刻板的特使正是当年吃惯了雷蒙御厨下午茶甜点、在老御厨失踪后三年未曾尝过一口舒心热食的旧识。若能现场以铸铁平底锅煎出蓬松如云朵的晨露蜂蜜松饼，或凭真眼识破银盘底部的内廷印记，这场僵局便能在茶香中迎刃而解。凉亭外的枫树正落下金红秋叶，市集方向隐约传来烘焙麦粉与山林野蜜的甜润微风，几位等候消息的老店主站在石阶下翘首以盼，整座边城的商业生机皆系于这一席下午茶的破冰转机。",
    "priorSagaEcho": "你在官道驿站读过副司膳克拉拉保管的《拒毒贬谪密账》，深知科尔温子爵当年曾暗中替雷蒙御厨求情，他最怀念的正是御膳房的柑橘蜂蜜松饼。",
    "extraChoice": {
      "id": "choice_a02_true_sight_palace_silverware_echo",
      "approach": "SKILL_CHECK_D20",
      "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
      "trueSightAppraisal": true,
      "skill": "洞察",
      "ability": "WIS",
      "dc": 14,
      "labelZh": "【真眼识器】道破银盘底部的旧御膳房编号并提及雷蒙总厨近况",
      "shortLabelZh": "凭真眼认出内廷旧御膳房银盘印记，以故人茶礼打动特使",
      "summaryZh": "凭真眼认出内廷旧御膳房银盘印记，以故人茶礼打动特使",
      "resolutionNarrativeZh": "你轻声指出银盘边缘磨损的百合花暗刻正是雷蒙御厨掌勺时代的内廷编号，并透露老御厨如今仍在潜心钻研百味食谱。科尔温子爵神色骤然柔和，长叹一声盖下减税火漆印，还托你向故人带去上品红茶！",
      "failNarrativeZh": "子爵未肯当众吐露宫廷旧事，但听出你深谙王都茶席典故后态度大为缓和，允诺重新核算边城税率。",
      "effects": {
        "prosperityDelta": 17,
        "factionDeltas": {
          "wayfarer_guild": 16,
          "starfall_arcanists": 10
        },
        "guildGp": 65,
        "goldDelta": 160,
        "xpDelta": 290,
        "items": [
          {
            "id": "unappraised_relic_tarnished_golden_spoon",
            "nameZh": "蒙尘的暗金餐勺（未鉴定遗物）",
            "count": 1
          }
        ]
      },
      "failEffects": {
        "prosperityDelta": 7,
        "factionDeltas": {
          "wayfarer_guild": 8
        },
        "guildGp": 26,
        "goldDelta": 60,
        "xpDelta": 130
      }
    },
    "echoText": "科尔温子爵签发鸦冠自由市集免税令的消息传至驿站阁楼，副司膳克拉拉得知内廷仍有清明之士记挂雷蒙师父，为昭雪之日再添一分助力。"
  },
  {
    "id": "enc_a03_copperanvil_malt_stew",
    "slot": 3,
    "sagaShortId": "saga_10",
    "sagaThreadId": "saga_10_dungeon_cleaner_unmovable_brick_cipher",
    "sagaTargetNodeId": "saga_10_node_2_copperanvil_mason_elder",
    "narrative": "铜砧矮人山城第三深井矿道的升降吊笼口弥漫着煤灰与冷铁气息，原本昼夜炉火不熄的石砌大食堂此刻竟灶膛冰冷。三十余名满脸炭黑的盾矮人石匠与矿工抱臂坐在花岗岩长条凳上罢锤抗议，领头的胡须长老巴林把沉重的砌墙铁锤往砧台上一顿：自从矿井底层与古代迷宫外缘的活体灰岩层打通，一种外壳坚硬的晶壳地穴蛛与自行愈合的不动石砖便堵死了副井，后勤官却只拿发酸的陈麦粥糊弄干重活的弟兄！没顿带油水、顶得住地底寒气的硬菜，谁也别想让铜砧石匠替冒险者修补迷宫升降梯！角落里，几名年轻的公会监理拿着图纸不知所措，而你却瞥见巴林长老脚边堆着几块刻有太古泥瓦匠榫卯暗码的方整灰岩砖——那恰与迷宫深处每逢子夜自动修复破损墙体的清道夫魔像同出一源。大灶旁尚存两桶黑琥珀烈麦酒与半扇刚猎获却无人懂得去腥软化的厚脂魔物肋排。无论是用烈麦酒慢炖出一锅骨酥肉烂的魔物浓汤唤醒矮人胃口，还是以真眼破译那块古代泥瓦匠基石暗码，都能令铜砧炉火重燃。深井风道里不时传来地脉蒸汽的低沉轰鸣，矿工们粗粝掌心满是老茧，熄灭的铸铁大灶旁还整齐码放着数十只刻有氏族徽记的厚陶海碗，只等一位既懂矮人烈酒脾性又识太古石工奥秘的行家登台掌勺。",
    "priorSagaEcho": "你此前接触过迷宫自我修复墙体与古代石匠公会的传闻，一眼认出巴林长老脚边垫脚的灰岩方砖正是《不动砖石密码》记载的榫卯母砖。",
    "extraChoice": {
      "id": "choice_a03_true_sight_mason_cipher_brick",
      "approach": "SKILL_CHECK_D20",
      "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
      "trueSightAppraisal": true,
      "skill": "历史",
      "ability": "INT",
      "dc": 14,
      "labelZh": "【真眼鉴砖】辨识矮人灶台下垫脚的太古迷宫泥瓦匠榫卯母砖",
      "shortLabelZh": "凭真眼识破太古石匠母砖暗码，指点矿工无损拆解迷宫封门石",
      "summaryZh": "凭真眼识破太古石匠母砖暗码，指点矿工无损拆解迷宫封门石",
      "resolutionNarrativeZh": "你蹲下身拂去煤灰，用真眼点出灰岩砖侧面的三道楔形音叉槽——只需轻敲共振点，副井封门石便会自行滑开而无需蛮力硬砸！巴林长老惊为天人，当即拍板复工并奉上祖传石匠秘卷与烈麦佳酿！",
      "failNarrativeZh": "煤灰遮蔽了最细微的刻痕，但你对矮人古建筑力学的见解赢得了巴林长老的尊重，矿工们同意饮酒后下井试探。",
      "effects": {
        "prosperityDelta": 18,
        "factionDeltas": {
          "copperanvil_dwarves": 20,
          "wayfarer_guild": 10
        },
        "guildGp": 68,
        "goldDelta": 175,
        "xpDelta": 330,
        "items": [
          {
            "id": "mimic_detection_tuning_fork",
            "nameZh": "探箱共鸣银音叉",
            "count": 1
          }
        ]
      },
      "failEffects": {
        "prosperityDelta": 8,
        "factionDeltas": {
          "copperanvil_dwarves": 9
        },
        "guildGp": 28,
        "goldDelta": 65,
        "xpDelta": 140
      }
    },
    "echoText": "巴林长老重新点燃深井大灶，并将副井出土的太古泥瓦匠榫卯拓片整理成册，为解开迷宫活体砖墙与清道夫魔像之谜铺平了道路。"
  },
  {
    "id": "enc_a05_sunken_abbey_herbal_broth",
    "slot": 4,
    "sagaShortId": "saga_06",
    "sagaThreadId": "saga_06_dullahan_seventh_general_oath",
    "sagaTargetNodeId": "saga_06_node_1_abbey_rainy_vigil_rumor",
    "narrative": "沉钟修道院外围的药圃石阶笼罩在微凉的乳白泽雾之中，残破的哥特式钟楼每逢风起便发出低沉呜咽。守夜派老院长奥古斯丁披着洗得发白的麻布圣袍，正守在回廊下的石臼旁为十余名感染了黑沼阴寒瘴气的流民捣碎苦艾叶。由于白银黎明审判庭近期封锁了通往修道院的官道药材补给，院中仅剩味道苦涩刺喉的粗熬草汁，几名年幼的流民孩童喝一口便呛得眼泪直流，连日守夜的年轻修士们也面色惨白、魔力枯竭。石阶角落的雨棚下立着一座空置百年的圣骑士拴马石桩，桩顶雕刻的白百合纹章虽被苔藓半掩，却被某位夜访者新近擦拭得干干净净。老院长低声叹息，说每逢蚀日红雾弥漫的雨夜，总有一骑无头黑甲骑士勒马停在百步外的断桥上默默遥望药圃灯火，却从不踏入圣域半步。你行囊中的月瓣灵草、迷宫净水史莱姆凝胶与温润鲜鱼高汤，恰能将苦涩药汁化作甘美暖胃的药膳圣餐；而若以真眼审视那座拴马桩上的马刺刮痕，更能触及百年前圣骑士团长罗兰立下的泣血誓言。潮湿的青苔攀附在历代修道院长安眠的石碑边缘，药臼里清苦的草汁映着摇曳烛火，几名年轻修士正小心地用羊毛毯裹紧怀中发抖的孤儿，期盼着一碗能抚平寒夜病痛与百年执念的温热灵汤，让久违的安宁重归这座古院。",
    "priorSagaEcho": "你曾在古冢或沉钟祭衣室见过白百合银马刺的线索，此刻一眼便认出石桩上的新鲜剑鞘擦痕正是无头骑士杜拉汉罗兰雨夜守望的铁证。",
    "extraChoice": {
      "id": "choice_a05_true_sight_lily_tether_post",
      "approach": "SKILL_CHECK_D20",
      "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
      "trueSightAppraisal": true,
      "skill": "宗教",
      "ability": "WIS",
      "dc": 13,
      "labelZh": "【真眼鉴痕】勘验白百合拴马桩上的幽冥冥火余温与圣盐结界",
      "shortLabelZh": "凭真眼证明雨夜无头黑骑实为暗中驱散尸潮的昔日圣骑士守护者",
      "summaryZh": "凭真眼证明雨夜无头黑骑实为暗中驱散尸潮的昔日圣骑士守护者",
      "resolutionNarrativeZh": "你以真眼向奥古斯丁院长揭示拴马桩四周残留的剑痕——那位无头骑士每逢雨夜都在外围替修道院斩断逼近的沉钟尸潮！老院长老泪纵横，当即为你开启修道院秘藏圣盐库并传授雨夜安魂祝词！",
      "failNarrativeZh": "泽雾冲淡了残留灵迹，但你温和虔敬的推演令守夜修士们安心不少，老院长赠予你数瓶净水圣露。",
      "effects": {
        "prosperityDelta": 16,
        "factionDeltas": {
          "sunken_bell_abbey": 20,
          "emerald_circle_druids": 10
        },
        "guildGp": 60,
        "goldDelta": 145,
        "xpDelta": 280,
        "items": [
          {
            "id": "holy_purification_salt",
            "nameZh": "修道院净魂圣盐",
            "count": 3
          }
        ]
      },
      "failEffects": {
        "prosperityDelta": 7,
        "factionDeltas": {
          "sunken_bell_abbey": 9
        },
        "guildGp": 24,
        "goldDelta": 55,
        "xpDelta": 120
      }
    },
    "echoText": "药圃回廊飘起月瓣灵草鲜汤的暖香，老院长在晚祷钟声中重新点亮了断桥方向的引路风灯，静候那位迷失百年的白百合骑士归家。"
  },
  {
    "id": "enc_a08_chile_bactrian_naadam_fair",
    "slot": 5,
    "sagaShortId": "saga_08",
    "sagaThreadId": "saga_08_almiraj_courier_camel_blizzard_rescue",
    "sagaTargetNodeId": "saga_08_node_1_caravan_golden_horn_rabbit",
    "narrative": "西北断层高原的苍穹澄澈如洗，琥珀丘牧场外围十二顶雪白羊毛毡帐围成热闹的那达慕互市圆环，高耸的风动铜转经筒在猎猎罡风中发出浑厚梵音。敕勒游牧汗国的巴图鲁汗王正率领双峰驼帮卸下成捆的绒毛、岩盐与风干奶豆腐，十几头体格雄健的荒原双峰行商驮驼安静地卧在拴马石桩旁反刍，驼颈下悬挂的低音铜铃随呼吸轻响。而在头驼厚实的驼绒鞍袋上，一只额顶螺旋金角的雪白一角兔正竖着长耳朵警惕地嗅闻北方雪线吹来的寒流——那是驼帮世代驯养的暴风雪引路灵兽雪团一族！就在互市篝火刚刚架起炙烤驼峰的铁叉之际，北侧丘陵阴影里骤然响起凄厉狼嚎：铁颚兽人麾下的赤牙五兵种劫掠支队垂涎驼帮冬储粮草，正驱赶座狼骑兵与重斧狂战士呈扇形包抄毡帐！巴图鲁汗王按住弯刀朗声大笑，向在场的自由冒险者发出豪迈邀约：无论你是敢与游牧勇士并肩冲阵击溃赤牙兽人，还是能掌勺烹出一席令草原汉子拍案叫绝的香料炙肉盟宴，抑或看懂金角一角兔预警的雪崩商道危机，敕勒汗国的金狼盟旗都将为你敞开。远处草原地平线上暮云似火，牧民少女拨动的马头琴弦音与双峰驼浑厚的鼻息交织成苍茫壮阔的边塞牧歌，毡帐前的青铜火盆已添满耐烧的干松木，只待英雄亮出武勇与厨艺共赴这场草原盛会。",
    "priorSagaEcho": "你在北方雪山口见过佩戴同款红绒铜铃的金角一角兔信使，一眼便认出头驼鞍袋上的小家伙正是暴风雪驿路救援传奇中的灵兽血脉。",
    "extraChoice": {
      "id": "choice_a08_true_sight_almiraj_blizzard_forecast",
      "approach": "GUILD_PRIVILEGE",
      "isekaiPathType": "DIPLOMATIC_ALLIANCE_PRIVILEGE",
      "minGuildRank": "D",
      "labelZh": "【铭牌驼邮】凭公会D阶铭牌与金角一角兔预警签订跨陆暴雪驼邮联防契",
      "shortLabelZh": "解读金角一角兔寒潮预警，以公会信用与敕勒驼帮缔结双峰驼驿盟约",
      "summaryZh": "解读金角一角兔寒潮预警，以公会信用与敕勒驼帮缔结双峰驼驿盟约",
      "resolutionNarrativeZh": "你指明金角一角兔耳尖微颤预示北山口三日内必有白灾雪崩，随即出示赤钢铭牌与巴图鲁汗王签下《跨陆双峰驼邮与雪线救援盟契》，驼帮提前转移主力并协同巡林卫将偷袭的赤牙兽人引入空营全歼！",
      "effects": {
        "prosperityDelta": 22,
        "taxFreeContract": {
          "contractId": "contract_chile_camel_post_relay",
          "titleZh": "《敕勒双峰驼邮与金角信使跨陆专递契》",
          "settlementId": "settlement_copperanvil_hold",
          "dailyDividendGold": 52,
          "perkZh": "高原驼帮商队负重补给折扣 20%，每日获得跨陆驼邮分红 52 金镑"
        },
        "factionDeltas": {
          "neutral_steppe_nomad_khanate": 26,
          "wayfarer_guild": 16,
          "ironjaw_orc_raiders": -20
        },
        "guildGp": 95,
        "goldDelta": 260,
        "xpDelta": 520
      }
    },
    "echoText": "巴图鲁汗王将一枚刻有金角兔纹的铜驼铃系在你的行囊上，嘱咐高原各路双峰驼队与雪山驿站今后见铃如见汗王贵客。"
  },
  {
    "id": "enc_a09_mistfen_apothecary_hundred_herbs",
    "slot": 6,
    "sagaShortId": "saga_07",
    "sagaThreadId": "saga_07_mandrake_midnight_choir_earmuffs",
    "sagaTargetNodeId": "saga_07_node_1_grotto_phantom_choir_rumor",
    "narrative": "柳湾河畔的迷泽百草炼金聚落内，三座黄铜蛇管交错的蒸汽冷凝塔正喷吐着带有薄荷与艾草辛香的白雾。首席草药女巫莫甘娜戴着厚实的蜂蜡绒布护耳，焦急地守在沸腾的百草辟瘴大釜前——昨夜黑沼深处传来诡异的子夜四声部幻音合唱，几名未戴护耳外出采药的年轻学徒被震得神志恍惚，而更糟的是，亡灵黑沼沉钟尸潮的一支五兵种混编巡夜冥军正顺着腐水芦苇荡逼近聚落木桥！惨绿的魂火灯笼在浓雾中若隐若现，重甲墓卫与执钟缚魂巫妖企图污染冷凝塔抽取的活水灵泉，一旦灵泉染上尸毒，整片东南湿地聚落熬制解毒剂的药源都将彻底断绝。大釜旁的橡木药案上摆着刚挖出的安神甘菊、史莱姆净水凝胶与半株尚未处理的沉睡曼德拉草嫩须。你既可掌勺将百草精华与魔物高汤调和成振奋全营精神的辟瘴热汤，也能凭真眼校准蒸汽冷凝塔的声波共鸣阀驱散亡灵冥雾，或是拔剑迎击五兵种尸潮，替这群与世无争的草泽药师守住最后一方净土。萤火虫在低垂的柳枝与玻璃曲颈瓶之间惊慌飞舞，水面漂浮的睡莲叶片已被沼泽阴气冻出一层薄霜，老少药师们紧握药杵守在木桥内侧，将守护百草灵泉与湿地生灵的希望悉数寄托在你的决断之上。",
    "priorSagaEcho": "你熟知曼德拉草子夜合唱的声波特性与隔音绒耳罩的妙用，立刻帮莫甘娜稳住了大釜中躁动的根须药力。",
    "extraChoice": {
      "id": "choice_a09_true_sight_mandrake_essence_filter",
      "approach": "SKILL_CHECK_D20",
      "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
      "trueSightAppraisal": true,
      "skill": "医药",
      "ability": "WIS",
      "dc": 14,
      "labelZh": "【真眼萃药】以真眼剥离曼德拉草惊啸毒腺提纯高阶辟瘴圣露",
      "shortLabelZh": "精准剔除曼德拉草音爆结节，萃取出克制亡灵冥雾的金色药雾",
      "summaryZh": "精准剔除曼德拉草音爆结节，萃取出克制亡灵冥雾的金色药雾",
      "resolutionNarrativeZh": "你在单镜灵视下三刀剔除曼德拉根须内的音爆气囊，将其纯阳草木精粹注入蒸汽冷凝塔！喷涌而出的金绿药雾令逼近木桥的沉钟亡灵铠甲滋滋冒烟溃散而逃，莫甘娜欣喜若狂地奉上秘制隔音耳罩与百草秘典！",
      "failNarrativeZh": "根须气囊轻微震颤发出细鸣，好在你及时盖紧铜盖，提炼出的药汤依然治好了耳鸣学徒。",
      "effects": {
        "prosperityDelta": 20,
        "factionDeltas": {
          "neutral_mistfen_apothecary_coven": 26,
          "emerald_circle_druids": 14,
          "undead_sunken_bell_legion": -22
        },
        "guildGp": 92,
        "goldDelta": 245,
        "xpDelta": 490,
        "items": [
          {
            "id": "mandrake_soundproof_earmuffs",
            "nameZh": "曼德拉隔音绒耳罩",
            "count": 1
          }
        ]
      },
      "failEffects": {
        "prosperityDelta": 9,
        "factionDeltas": {
          "neutral_mistfen_apothecary_coven": 12
        },
        "guildGp": 38,
        "goldDelta": 95,
        "xpDelta": 210
      }
    },
    "echoText": "草泽冷凝塔重新飘起清冽药香，莫甘娜将子夜曼德拉合唱团的坐标与隔音采摘法抄送公会，与沉埋温室的古老药学传承重新接续。"
  },
  {
    "id": "enc_b01_gorge_mill_deed_gambit",
    "slot": 7,
    "sagaShortId": "saga_04",
    "sagaThreadId": "saga_04_greysail_mimic_smuggling_case",
    "sagaTargetNodeId": "saga_04_node_1_harbor_walking_chest_rumor",
    "narrative": "碎石水车峡谷西侧古石桥头围满了手握草叉、满面怒容的大地人佃农，青铜大水车在湍急溪流中发出沉重的吱呀声。三名身穿黑帆暗河商会皮甲的催债打手正按着腰间弯刀堵在磨坊门前，居中的账房先生高举一卷盖着紫蜡火漆的羊皮地契大声宣读：因老磨坊主借贷修缮水轮逾期三日，整座青铜水车连同上游引水渠的使用权即日起归黑帆控股商行所有，每磨一袋麦粉须缴纳五成过轮费！老磨坊主气得浑身发抖，却畏惧契约卷轴上闪烁的奥术律法契印不敢硬闯——在这个异界法则与王国成文法交织的世界里，凡经正式公证纹章签署的契约皆受魔力约束，强行动武只会招致边防巡卫缉捕。然而当你驻足审视那名账房先生脚边装放契书与定金的樟木铁箍箱时，却发现木箱底缝竟在微微起伏呼吸，箱锁缝隙还散出一丝只有南部灰帆海湾寄居蟹宝箱怪才有的咸腥甲壳味！这桩看似合法的磨坊并购案背后，分明藏着黑帆走私集团利用伪造海关印鉴与驯化拟态箱转移赃款的灰色链条。推演契约漏洞、反向注资买断母商行股权、出示公会禁令或用真眼揪出那只伪装成公证箱的幼年宝箱怪，皆可兵不血刃翻盘！湍急河水拍打着磨坊青石地基溅起碎玉般的水花，满载新收金穗小麦的驴车堵在桥南进退两难，淳朴的农夫们既不愿眼睁睁看着祖传水车落入奸商之手，又急需一位通晓异界商法与真眼鉴识的智者主持公道。",
    "priorSagaEcho": "你熟悉灰帆港走私集团驯养樟木拟态箱藏匿假账的伎俩，一眼便盯住了账房先生脚边那口每隔五息便轻轻吐泡泡的公证木箱。",
    "echoText": "黑帆空壳商行在碎石峡谷的圈地阴谋宣告破产，缴获的樟木夹层账页顺藤摸瓜指向了铁棘税卡与灰帆海湾的走私宝箱怪网络。"
  },
  {
    "id": "enc_b03_ironthorn_toll_arbitration",
    "slot": 8,
    "sagaShortId": "saga_04",
    "sagaThreadId": "saga_04_greysail_mimic_smuggling_case",
    "sagaTargetNodeId": "saga_04_node_2_tollgate_breathing_camphor_box",
    "narrative": "铁棘官道咽喉处的石砌税卡前排起了长达半里的双峰驼与篷车长龙，拉起尖刺拒马的关卡吊闸死死锁住南北商路。税卡典吏长霍克披着油光水滑的貂领大氅坐在验货高台上，一面以防范铁颚兽人劫掠为由向过往灰铁行商加征双倍护路厘金，一面对几辆挂着黑帆海湾旗号、箱体异常沉重的樟木篷车挥手免检放行。行商同盟的老车夫们愤慨争辩，指出近半个月来官道上频频发生奇案——好几口锁在税卡库房里的四国税银木箱竟在半夜不翼而飞，泥地上只留下一串酷似巨型甲壳节肢动物横向奔跑的怪异爪印，典吏长却一口咬定是流窜冒险者撬锁盗银，借机扣押了商帮货车。你走近验货栈台，耳畔隐约听到待检货堆最底下的一口包铜樟木箱里传出轻微的咔哒磨牙声，而霍克典吏摊在桌面上的正副两本税册，墨迹干涸时间与火漆印纹更是破绽百出。在异世界经商有时比拔剑砍魔王更讲章法：你既能以复式记账审计当众拆穿他的阴阳双账，也能注资接管官道护路权，更能用真眼敲响探箱音叉，让那口藏着私吞税银的活体拟态箱当着满街行商的面现出原形！夕阳将关卡高耸的石砌望楼拉出长长斜影，驮运鲜果与药材的灰耳驮驴在队列中焦躁刨蹄，各地行商纷纷聚拢到栈台四周低声议论，只待有人揭穿这桩借兽人边患敛财走私的荒唐迷局。",
    "priorSagaEcho": "结合灰帆港走路木箱传闻与碎石桥头的假契案，你一眼便识破霍克典吏免检放行的樟木车队正是黑帆走私团的拟态箱运银车。",
    "extraChoice": {
      "id": "choice_b03_true_sight_camphor_mimic_expose",
      "approach": "SKILL_CHECK_D20",
      "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
      "trueSightAppraisal": true,
      "skill": "察觉",
      "ability": "WIS",
      "dc": 14,
      "labelZh": "【真眼探箱】敲击共鸣揭穿免检樟木箱实为吞银寄居蟹宝箱怪",
      "shortLabelZh": "凭真眼揪出霍克与黑帆勾结驯养的吞银拟态箱，人赃并获",
      "summaryZh": "凭真眼揪出霍克与黑帆勾结驯养的吞银拟态箱，人赃并获",
      "resolutionNarrativeZh": "你屈指轻弹樟木箱锁扣，真眼精准锁定其甲壳神经节！受惊的寄居蟹宝箱怪猛地掀盖吐出二十锭盖有四国税印的赃银，满场行商哗然！巡境督察当场罢免霍克，授予你铁棘官道永久免检通关金牌！",
      "failNarrativeZh": "木箱死死咬紧铜扣未吐赃银，但箱底露出的蟹足仍吓得霍克冷汗直流，乖乖撤回双倍厘金放行商队。",
      "effects": {
        "prosperityDelta": 19,
        "factionDeltas": {
          "wayfarer_guild": 20,
          "border_wardens": 14,
          "blackwake_syndicate": -22
        },
        "guildGp": 78,
        "goldDelta": 230,
        "xpDelta": 390,
        "items": [
          {
            "id": "monster_core_a_mimic_spatial_heart",
            "nameZh": "A阶拟态箱次元魔核",
            "count": 1
          }
        ]
      },
      "failEffects": {
        "prosperityDelta": 8,
        "factionDeltas": {
          "wayfarer_guild": 10
        },
        "guildGp": 32,
        "goldDelta": 85,
        "xpDelta": 170
      }
    },
    "echoText": "铁棘税卡呼吸樟木箱的秘闻随获救商队传遍四国驿路，为四国海关联合清查灰帆港宝箱怪孵化船坞埋下了关键铁证。"
  },
  {
    "id": "enc_b06_myconid_salt_futures",
    "slot": 9,
    "sagaShortId": "saga_07",
    "sagaThreadId": "saga_07_mandrake_midnight_choir_earmuffs",
    "sagaTargetNodeId": "saga_07_node_3_buried_greenhouse_earmuffs",
    "narrative": "幽暗天坑边缘的荧光蕈林石窟内，蓝紫色的孢子微光映照着一排排晶莹剔透的地下荧光岩盐柱。蕈人共鸣群落的长老普洛斯正通过温和的心灵孢子波向你传递焦虑：黑帆投机盐商趁秋末腌肉季买断了地面盐道，故意囤积居奇将食用岩盐价格哄抬了四倍，同时雇佣暴徒在天坑外围敲击刺耳铜锣干扰蕈人幼体的静谧休眠，逼迫群落交出地下深层盐脉的独家开采权。没有充足岩盐，周边农庄的越冬火腿与迷宫探险队的腌制口粮都将面临断供；而蕈人一族对声波震荡尤为敏感，一旦外围石缝里伴生的野生曼德拉草被铜锣惊醒引发连锁尖啸，整座孢子圣窟都会陷入精神风暴。在石窟中央的琥珀苔藓圆石案上，蕈人采食者整齐码放着上百袋纯净度极高的雪白地脉井盐，它们并不贪恋人类金币，只渴望腐殖沃土、温润草木堆肥以及能够隔绝高频噪音的炼金吸音织物。无论你是以远期期货契约直接锁死平价盐源击穿黑市泡沫，还是奉上堆肥与魔物菌汤缔结共生盟约，都能赢得这支地底智慧种族的友谊。洞窟穹顶垂落的钟乳石滴下清脆水珠，柔和的蓝紫菌光在雪白盐晶表面流转如星河，温和的蕈人幼体正怯生生地躲在长老宽大的菌伞后窥视来客，期盼地面旅人能带来平等友善的共生契约。",
    "priorSagaEcho": "你记起沉埋温室手记中关于声波与菌丝共生的记载，深知用蜂蜡吸音屏障替蕈人隔绝外围噪音声源正是最佳外交敲门砖。",
    "extraChoice": {
      "id": "choice_b06_true_sight_deep_brine_appraisal",
      "approach": "GUILD_PRIVILEGE",
      "isekaiPathType": "DIPLOMATIC_ALLIANCE_PRIVILEGE",
      "minGuildRank": "C",
      "labelZh": "【C阶盐盟】以公会精银铭牌签发《幽暗蕈窟静音保护区与平价岩盐直供契》",
      "shortLabelZh": "划定天坑外围静音禁锣保护带，换取蕈人高品质井盐长期平价直供",
      "summaryZh": "划定天坑外围静音禁锣保护带，换取蕈人高品质井盐长期平价直供",
      "resolutionNarrativeZh": "你以C阶公会铭牌立下静音界碑，严禁任何商队在天坑三百步内鸣锣喧哗，并引入草泽药师吸音苔幕。普洛斯长老感动地散播祝福孢子，与公会签下永久平价荧光岩盐直供盟约，黑市囤盐商血本无归！",
      "effects": {
        "prosperityDelta": 21,
        "taxFreeContract": {
          "contractId": "contract_myconid_rock_salt_direct",
          "titleZh": "《幽暗蕈人荧光井盐平价直供盟契》",
          "settlementId": "settlement_myconid_grotto",
          "dailyDividendGold": 48,
          "perkZh": "全大陆烹饪腌制岩盐零关税供应，每日获得盐业期货清算分红 48 金镑"
        },
        "factionDeltas": {
          "myconid_spore_choir": 24,
          "wayfarer_guild": 16,
          "blackwake_syndicate": -24
        },
        "guildGp": 88,
        "goldDelta": 215,
        "xpDelta": 430
      }
    },
    "echoText": "幽暗天坑外立起了静音护林界石，蕈人长老回赠的吸音菌丝绒垫被送往草泽药师聚落，成为改良曼德拉隔音耳罩的上佳内衬。"
  },
  {
    "id": "enc_b08_clockwork_expedition_relic_golem",
    "slot": 10,
    "sagaShortId": "saga_02",
    "sagaThreadId": "saga_02_otherworlder_hoshino_pocketwatch",
    "sagaTargetNodeId": "saga_02_node_5_sunken_spire_revelation",
    "narrative": "北境平原古泰坦发掘壕沟上方，高达十米的蒸汽绞盘吊机正发出吃力的齿轮咬合声，淡蓝色奥术蒸汽在秋风中翻涌。发条泰坦遗迹考古发掘团的首席技师海姆达尔趴在钢索护栏边满头大汗：壕沟底层刚刚吊起一尊胸口嵌着双摆擒纵机构的太古青铜守卫魔像，魔像背甲上除了第一纪元的星辰神文外，竟还用纤细的钢针补刻着一串令本地学者一头雾水的异界拉丁字母与齿轮传动比公式！更棘手的是，裂冠秘铸司的一支五兵种混编夺宝分队已趁夜摸上西侧土垒，黑曜铁冠祭司试图用狂暴邪能强行改写青铜魔像的发条核心，将其变成攻打北境驿站的杀戮兵器！受邪能脉冲刺激，半苏醒的太古青铜魔像双目在湛蓝与赤红之间剧烈闪烁，巨型青铜拳锤随时可能砸断吊机钢索。你凝视着魔像胸腔露出的擒纵叉结构——那分明与三十年前穿越至此的异界先驱星野留在怀表与路畔六芒阵里的精密钟表工艺如出一辙！无论是用真眼校准星野留下的擒纵谐振频率唤醒魔像守护指令，还是注资买断发掘专利并操控蒸汽吊机反砸裂冠追兵，皆在此时一念之间。发掘坑壁裸露着第一纪元精密咬合的黄铜导轨与星象浮雕，考古学徒们正拼命用木楔卡住滑车的制动棘轮，整座北境平原的夜风里都充斥着太古发条复苏时的金属蜂鸣与紧迫杀机。",
    "priorSagaEcho": "你曾鉴识过异界先驱星野的星轨怀表或路畔六芒方程，一眼便看懂青铜魔像胸口补刻的正是星野亲手改良的等时摆轮调速公式！",
    "extraChoice": {
      "id": "choice_b08_true_sight_hoshino_escapement_sync",
      "approach": "SKILL_CHECK_D20",
      "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
      "trueSightAppraisal": true,
      "skill": "奥秘",
      "ability": "INT",
      "dc": 15,
      "labelZh": "【真眼校表】以真眼读取星野留下的擒纵摆频密码令太古魔像倒戈护营",
      "shortLabelZh": "破译背甲上的异界钟表调速公式，令青铜魔像瞬间锁定并击退裂冠夺宝队",
      "summaryZh": "破译背甲上的异界钟表调速公式，令青铜魔像瞬间锁定并击退裂冠夺宝队",
      "resolutionNarrativeZh": "你透过真眼精准拨动魔像胸口第三枚星轮至六十赫兹谐振位，魔像双眸骤然亮起澄澈星蓝，发出一声低沉悦耳的报时钟鸣，反手一记回旋铜盾将偷袭的裂冠五兵种夺宝队扫出壕沟！海姆达尔激动地将出土的星野手稿拓本赠予你！",
      "failNarrativeZh": "蒸汽震动令拨轮偏差半格，但仍成功切断了裂冠祭司的邪能链接，考古护卫趁机稳住了阵线。",
      "effects": {
        "prosperityDelta": 23,
        "factionDeltas": {
          "neutral_clockwork_relic_expedition": 28,
          "starfall_arcanists": 18,
          "cinder_crown_cabal": -26
        },
        "guildGp": 115,
        "goldDelta": 320,
        "xpDelta": 640,
        "items": [
          {
            "id": "unappraised_relic_mad_mage_armillary",
            "nameZh": "锈蚀的星象铜环（未鉴定遗物）",
            "count": 1
          }
        ]
      },
      "failEffects": {
        "prosperityDelta": 10,
        "factionDeltas": {
          "neutral_clockwork_relic_expedition": 13
        },
        "guildGp": 46,
        "goldDelta": 125,
        "xpDelta": 260
      }
    },
    "echoText": "青铜守卫魔像胸腔内传出的清脆怀表滴答声被海姆达尔完整记录，拼上了异界先驱星野早年游历北境遗迹的珍贵拼图。"
  },
  {
    "id": "enc_c01_goblin_king_vanguard",
    "slot": 11,
    "sagaShortId": "saga_03",
    "sagaThreadId": "saga_03_living_armor_old_veteran",
    "sagaTargetNodeId": "saga_03_node_2_northgate_pension_clerk",
    "narrative": "通往北门哨站的商队咽喉峡道浓烟滚滚，三座临时扎起的尖木拒马寨墙外回荡着刺耳的破铜号角与座狼低吼。断桥地精王麾下的先锋狼骑督军正挥舞着锯齿弯刀驱赶上百只披甲地精冲击木栅，火箭在哨站粮棚屋顶烧出焦黑窟窿。几名伤痕累累的北门边防老兵死死抵住寨门横木，领头的白发军需老吏汉斯怀里紧抱着一只装满阵亡将士抚恤名册的铁皮匣，嘶哑着嗓子喊道：绝不能让地精狼骑冲过这道关卡，否则后方三个村落的孤儿寡母连过冬的抚恤麦粮都要化为灰烬！激战烟尘之中，你却惊讶地瞥见寨墙东侧缺口处立着一具断了左臂、胸甲刻有五十年前灰旗第三步兵营徽记的破旧全身板甲——里面明明空无血肉，那具古旧活体铠甲却凭着一股不肯倒下的执念，单手拄着豁口长剑一次次挡住扑向抚恤铁匣的座狼！那是半个世纪前迷宫坍塌时未能归家的老兵英魂，听见北门警钟后竟从地下废墟一路蹒跚赶回故土助战。无论是正面斩落狼骑督军首级、引燃火油沟渠破敌，还是以滚烫军粮与公会援军稳住防线，这场守卫战都将铭刻进老兵归乡的史诗。山谷两侧的烽火台已升起滚滚黑烟，年轻的弓箭手手指被弓弦勒出鲜血仍咬牙死守箭垛，而那具孤身挡在缺口处的独臂古旧板甲每一次挥剑格挡，都在替身后万家灯火续写着老兵不死的誓言。",
    "priorSagaEcho": "你认出那具独臂活体板甲内衬上熟悉的歪斜针脚与灰旗营编号——那正是王都北门老妇人织了五十年冬袜苦苦等待的丈夫马库斯！",
    "echoText": "峡道硝烟散尽后，那具独臂旧板甲向北门方向深深行了一记老式军礼才悄然退回迷宫阴影，汉斯老吏在抚恤册上含泪补上了失踪五十年老兵的荣光。"
  },
  {
    "id": "enc_c04_quicksilver_flood_breach",
    "slot": 12,
    "sagaShortId": "saga_09",
    "sagaThreadId": "saga_09_slime_aqueduct_purification_project",
    "sagaTargetNodeId": "saga_09_node_3_sunken_dyeworks_forty_tanks",
    "narrative": "西南低地半沉修道院遗址下方的古代银汞排污暗渠轰然决口，混杂着废旧炼金水银与地下紫黑染坊陈年废酸的浊流漫过青石回廊！原本栖息在洁净暗河水道中默默吞食有机杂质的数百只翡翠净水史莱姆，被剧毒酸液灼烧得体表泛起灰紫泡沫，其中十几只被迫吞入过量重金属淤泥的个体竟畸变膨胀为狂躁的银汞毒泥怪，正疯狂撞击下游通往农田灌溉渠的最后一道生铁水闸！岸边赶来抢险的市政水工工头急得直跺脚，白银审判庭的随军执事却拔出火铳嚷嚷着要把整条水道里的史莱姆不分青红皂白统统焚毁。你在异世界生态图鉴与迷宫水车屋见闻中深知：翠绿史莱姆本是王都与地下暗河最忠实的天然滤水清道夫，真正酿成这场毒潮的罪魁祸首，是四十年前沉入地底的违规染坊那四十口破裂渗漏的铅封酸液大缸！水闸铰链已在毒泥冲击下崩飞两颗铆钉，距离毒水倒灌下游良田仅剩不到二十小时。调配生石灰与草木灰中和酸毒挽救净水史莱姆族群、以真眼锁定沉没染坊排污源头，或是果断斩除畸变毒泥首领落下铁闸，刻不容缓！石渠下游成片的金黄稻浪与果园在晚风中起伏，全然不知致命酸潮已逼近最后一道铁闸，几只尚未畸变的幼年翡翠史莱姆正扒着岸边青石瑟瑟发抖，仿佛也在哀求旅人救救它们世代栖息的清渠。",
    "priorSagaEcho": "你此前调查过高城水井争议与沉没染坊的四十口酸缸档案，一眼看穿毒潮根源并非史莱姆作乱，而是破损铅缸渗出的重金属废酸！",
    "extraChoice": {
      "id": "choice_c04_true_sight_dyeworks_tank_seal",
      "approach": "GUILD_PRIVILEGE",
      "isekaiPathType": "DIPLOMATIC_ALLIANCE_PRIVILEGE",
      "minGuildRank": "C",
      "labelZh": "【C阶护水令】凭公会权限叫停无差别焚烧，率水工封堵沉没染坊酸缸并放归净水史莱姆",
      "shortLabelZh": "制止审判庭误杀益兽，封死地下染坊漏酸口并签署翡翠史莱姆护水公约",
      "summaryZh": "制止审判庭误杀益兽，封死地下染坊漏酸口并签署翡翠史莱姆护水公约",
      "resolutionNarrativeZh": "你高举精银铭牌挡在火铳队前，出示暗渠酸度检测铁证并率领矮人水工潜入涵洞封死染坊漏酸阀！恢复澄澈的翡翠史莱姆群在短短半个时辰内便将残留浮污吞食一空，水工们欢呼着联名请愿为净水史莱姆立碑保护！",
      "effects": {
        "prosperityDelta": 23,
        "restoreShops": true,
        "factionDeltas": {
          "emerald_circle_druids": 22,
          "sunken_bell_abbey": 18,
          "wayfarer_guild": 14,
          "cinder_crown_cabal": -20
        },
        "guildGp": 105,
        "goldDelta": 280,
        "xpDelta": 560,
        "items": [
          {
            "id": "monster_core_f_cracked_slime_shard",
            "nameZh": "F阶微裂史莱姆魔石",
            "count": 5
          }
        ]
      }
    },
    "echoText": "暗渠重归清澈见底，获救的翡翠净水史莱姆沿着石槽欢快弹跳重返蓄水池，成为推动王都颁布《翡翠史莱姆引水渠生态保护令》的关键实证。"
  },
  {
    "id": "enc_c06_sunken_abbey_bell_wraiths",
    "slot": 13,
    "sagaShortId": "saga_06",
    "sagaThreadId": "saga_06_dullahan_seventh_general_oath",
    "sagaTargetNodeId": "saga_06_node_3_sunken_vestry_blood_vow",
    "narrative": "子夜的沉钟河湾阴风怒号，黑沼深处半浸在芦苇泥水里的百年古墓铁栅门无风自开，凄厉的青铜丧钟声在水雾间回荡！受裂冠秘铸司偷埋在河床下的唤魂黑晶刺激，成群身披朽烂修道士麻衣与锈蚀锁子甲的沉钟缚魂怨灵破土而出，沿着鹅卵石古道排成哭丧百鬼夜行队列，朝修道院外围村落缓缓推进。所过之处野草结满惨白冥霜，连巡夜猎犬都夹紧尾巴呜咽退缩。立于冥潮最前方的亡灵统领手持一柄断裂的银百合仪仗剑，空洞眼窝中跳动着痛苦挣扎的苍蓝魂火——他并非甘愿堕落的恶灵，而是百年前为掩护修道院妇孺撤离、立下血誓死守钟楼直至最后一口铜钟沉入泥沼的副骑士长！邪恶的唤魂黑晶扭曲了他的守夜执念，将昔日护民英魂变成了不分敌我的灾厄冥军。河湾高处的残破钟亭内，一口刻有圣咏音律的镇魂古钟仍悬在橡木横梁上，只是撞钟绳索早已被阴风吹断。你既可正面挥剑斩碎唤魂黑晶解脱亡灵统领，也能爬上钟亭奏响安魂谐振音律，或以净魂圣盐与真眼唤醒他们百年前的守护血誓！芦苇丛间飘荡的苍白雾气凝结成百年前修道院陷落之夜的残影，每一声沉闷钟鸣都震得水面泛起凄清涟漪，那些被邪晶束缚的守夜亡灵在痛苦挣扎中等候着真正理解他们誓言的解脱者。",
    "priorSagaEcho": "你曾在沉钟祭衣室读过罗兰团长与副骑士长共同签署的《雨夜守钟血誓卷》，一眼便唤出了这位亡灵统领生前的真名与军号！",
    "extraChoice": {
      "id": "choice_c06_true_sight_blood_vow_purification",
      "approach": "CRAFT_DELIVERY",
      "isekaiPathType": "MONSTER_CUISINE_FEEDING",
      "labelZh": "【圣盐暖奠】撒出修道院净魂圣盐并奉上温热麦芽圣餐汤安抚百年守夜英魂",
      "shortLabelZh": "以净魂圣盐切断邪晶操控，用温热守夜汤食送别百年前的护院副骑士长",
      "summaryZh": "以净魂圣盐切断邪晶操控，用温热守夜汤食送别百年前的护院副骑士长",
      "requirements": {
        "minCookingLevel": 1,
        "acceptedDishTags": [
          "soup",
          "stew",
          "broth",
          "herb",
          "handmade_meal"
        ],
        "minDishStars": 1,
        "fallbackAllowRawIngredients": [
          "holy_purification_salt",
          "moonpetal_herb"
        ]
      },
      "resolutionNarrativeZh": "你将晶莹的修道院净魂圣盐撒成白百合圣环，在祭台前摆上一碗热气袅袅的月瓣草麦芽浓汤。蒸汽拂过亡灵统领锈蚀的面甲，苍蓝魂火化作柔和金辉——整列百鬼夜行军整齐抚胸行礼，反手震碎河床下的裂冠邪晶后化作漫天星萤安然升天！",
      "effects": {
        "prosperityDelta": 24,
        "restoreShops": true,
        "factionDeltas": {
          "sunken_bell_abbey": 28,
          "silver_dawn_inquisition": 12,
          "undead_sunken_bell_legion": -28
        },
        "guildGp": 112,
        "goldDelta": 295,
        "xpDelta": 610,
        "items": [
          {
            "id": "monster_core_s_dullahan_nether_core",
            "nameZh": "S阶无头骑士冥炎核",
            "count": 1
          }
        ]
      }
    },
    "echoText": "沉钟河湾的哭丧钟声化作清越的安魂晚钟，副骑士长解脱前留下的一枚白百合银剑穗，为唤醒魔王军第七干部杜拉汉罗兰添上了最温暖的一笔。"
  },
  {
    "id": "enc_c08_meteor_crater_elder_dragon",
    "slot": 14,
    "sagaShortId": "saga_11",
    "sagaThreadId": "saga_11_sky_island_dragon_recipe_griffon_knight",
    "sagaTargetNodeId": "saga_11_node_4_sky_island_wyvern_oven_hunt",
    "narrative": "东北活火山侧翼的陨星焦坑直径逾百米，暗红色的玄武玻璃岩壁在热浪中扭曲蒸腾，地缝间奔涌着赤金色的熔岩细流。翼展遮天蔽日的灾厄古红龙王伊格尼瓦尔盘踞在焦坑中央的陨铁尖碑之上，每一次呼吸都卷起夹杂火星的硫磺飓风！附近三座矿镇的警钟早已敲得震天响，矮人破龙弩手与皇家狮鹫斥候借着外环焦岩掩体紧张列阵，生怕古龙振翼南下焚毁麦田。然而走过无数异世界奇遇的你，却在扑面而来的灼热龙息里嗅到了一丝极其违和的奇妙香味——那并非毁灭生灵的血腥焦臭，而是陈年迷迭香、烟熏岩盐与双足飞龙厚切肋排在七成炉温下发生美拉德反应时的顶级炙烤肉香！仔细看去，古红龙王身下护着的并非抢来的公主或金币山，而是一块刚从高空浮岛坠落、刻满古代龙语火候铭文的巨型玄武炙肉石板；只是因为裂冠狂信徒在焦坑边缘偷插了三根扰乱地脉的邪能锁龙桩，烫伤了古龙的逆鳞，才惹得这位活了千年的天空老饕暴怒咆哮！拔剑缚龙正面对决、引爆地热泄压阀破除邪桩，或是呈上极品龙焰炙肉平息古龙起床气，都将谱写截然不同的屠龙或宴龙传说！滚烫气浪吹得百步外的焦枯松林沙沙作响，空气中浓郁的迷迭香烤肉脂香与古龙威压形成奇妙反差，就连严阵以待的矮人弩手都忍不住暗暗吞咽口水，揣测这位天空霸主究竟是在发怒还是在护食。",
    "priorSagaEcho": "你读过皇家狮鹫马厩老骑士与沉没膳房的龙语食谱译稿，当场听懂古红龙王咆哮的龙语根本不是灭世诅咒，而是在骂谁把它的烤肉石板弄歪了！",
    "extraChoice": {
      "id": "choice_c08_dragon_ gourmet_flambe_diplomacy",
      "approach": "CRAFT_DELIVERY",
      "isekaiPathType": "MONSTER_CUISINE_FEEDING",
      "labelZh": "【龙焰飨宴】拔除邪能毒桩并按古龙语七分火候奉上蜂蜜迷迭香炙烤巨兽排",
      "shortLabelZh": "看穿古龙护食本意，以顶级龙焰炙烤料理换取古红龙王的云端赐福与龙心火晶",
      "summaryZh": "看穿古龙护食本意，以顶级龙焰炙烤料理换取古红龙王的云端赐福与龙心火晶",
      "requirements": {
        "minCookingLevel": 2,
        "acceptedDishTags": [
          "steak",
          "rib",
          "roast",
          "dragon",
          "meat",
          "handmade_meal"
        ],
        "minDishStars": 1,
        "fallbackAllowRawIngredients": [
          "portable_camp_iron_pot_kit",
          "highland_honey"
        ]
      },
      "resolutionNarrativeZh": "你先一剑斩断裂冠邪能桩替古龙解去逆鳞刺痛，随即借陨坑余温以高原蜂蜜、迷迭香与岩盐封煎出外焦里嫩的厚切巨兽肋排！伊格尼瓦尔嗅了嗅，一口吞下后眯起竖瞳发出震天动地的满足呼噜声，竟主动震落一枚蜕下的赤金龙心火晶相赠，振翼飞返云端浮岛不再扰民！",
      "effects": {
        "prosperityDelta": 28,
        "restoreShops": true,
        "factionDeltas": {
          "copperanvil_dwarves": 26,
          "border_wardens": 24,
          "starfall_arcanists": 20,
          "cinder_crown_cabal": -30
        },
        "guildGp": 180,
        "goldDelta": 520,
        "xpDelta": 980,
        "items": [
          {
            "id": "monster_core_sss_flame_dragon_heart",
            "nameZh": "SSS阶古炎龙王心核",
            "count": 1
          },
          {
            "id": "scroll_isekai_dragon_steak_flambe_recipe",
            "nameZh": "异界秘卷：龙焰封煎古龙排食谱",
            "count": 1
          }
        ]
      }
    },
    "echoText": "陨星焦坑化险为夷的奇闻令皇家狮鹫骑士团大为振奋，老狮鹫骑士摩挲着鞍具仰望云海，离重返浮空岛完成最后一次云端盛宴之约更近一步。"
  },
  {
    "id": "enc_d01_waterfall_iaido_remnant",
    "slot": 15,
    "sagaShortId": "saga_03",
    "sagaThreadId": "saga_03_living_armor_old_veteran",
    "sagaTargetNodeId": "saga_03_node_4_one_armed_living_armor",
    "narrative": "碎石峡谷北端飞瀑如银河倒悬，冰凉水雾在午后阳光下折射出七彩霓虹，轰鸣水声掩盖了林间一切尘嚣。在瀑布半腰凸出的一方覆苔青石剑台上，一道半透明的苍青剑士残魂正闭目盘膝而坐，膝前横置着一柄早已锈蚀无锋的制式步兵铁剑。每当飞瀑激流砸落岩台溅起万千水珠，残魂手腕便会微不可察地一振——没有花哨的魔力光焰，仅仅是纯粹到极致的重心转换与呼吸吐纳，竟将坠落半空的一串水珠齐刷刷斩成两半，断面平滑如镜！这是超越了异界面板技能槽桎梏、唯有靠千锤百炼肉身记忆领悟的口传秘技拔刀术。当你踏上湿滑石阶走近剑台，残魂缓缓睁开双眼，沙哑低语中带着半个世纪的沧桑：他曾是五十年前灰旗第三步兵营的剑术教官，当年为替断后的独臂战友马库斯争取撤退时间，在此绝壁独战群魔力竭而亡，唯有一缕剑意久久不散，只盼有人能接下这一式断水拔刀，替他去迷宫深处看看那位固执的老兄弟是否还在傻傻守着空营房。无论是拔剑与残魂堂堂正正对决一招、屏息同步飞瀑吐纳节律，还是奉上醇厚烈酒并转告灰旗营老兵的消息，皆可承接这份跨越生死的剑心。飞溅的冰凉水珠沾湿了你的衣襟与剑柄，崖壁间生长的苍劲古松在瀑风中俯仰生姿，剑圣残魂那双澄澈如秋水的眼眸静静注视着你的握剑姿态，等待着将半个世纪未竟的剑心与战友牵挂交付于你。",
    "priorSagaEcho": "你曾在王都北门或半沉兵营见过独臂活体铠甲马库斯的家书与冬袜，当你说出马库斯至今仍恪守军人荣耀时，剑圣残魂欣慰地仰天长笑！",
    "extraChoice": {
      "id": "choice_d01_true_sight_greybanner_blade_inscription",
      "approach": "SKILL_CHECK_D20",
      "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
      "trueSightAppraisal": true,
      "skill": "洞察",
      "ability": "WIS",
      "dc": 13,
      "labelZh": "【真眼观剑】看穿锈剑护手上的灰旗三营铭文并以军礼承接口传剑意",
      "shortLabelZh": "辨认出五十年前灰旗营教官佩剑，以战友羁绊共鸣直接顿悟拔刀术精髓",
      "summaryZh": "辨认出五十年前灰旗营教官佩剑，以战友羁绊共鸣直接顿悟拔刀术精髓",
      "resolutionNarrativeZh": "你以真眼看清锈蚀护手下那行小字——灰旗三营教官雷恩，当即立正行旧式步兵礼，承诺必助独臂老兵马库斯魂归故里！残魂眼眶泛起清光，将毕生拔刀术心法毫无保留地烙入你的剑骨之中，含笑化作清风消散！",
      "failNarrativeZh": "飞瀑水雾迷蒙了护手细字，但你沉稳的剑姿仍获教官残魂赞许，为你点拨了发力关窍。",
      "effects": {
        "prosperityDelta": 14,
        "unlockOverskillId": "overskill_crimson_iaido_slash",
        "factionDeltas": {
          "border_wardens": 18,
          "wayfarer_guild": 10
        },
        "guildGp": 65,
        "goldDelta": 120,
        "xpDelta": 340
      },
      "failEffects": {
        "prosperityDelta": 6,
        "factionDeltas": {
          "border_wardens": 8
        },
        "guildGp": 25,
        "goldDelta": 45,
        "xpDelta": 140
      }
    },
    "echoText": "飞瀑剑台上的锈铁步兵剑被你妥善收起系上灰旗丝带，教官雷恩跨越半个世纪的嘱托将随你一同照亮独臂老兵马库斯的归乡路。"
  },
  {
    "id": "enc_d07_lakeside_sunken_elven_causeway",
    "slot": 16,
    "sagaShortId": "saga_05",
    "sagaThreadId": "saga_05_petrified_gorge_cockatrice_mirror",
    "sagaTargetNodeId": "saga_05_node_3_sunken_glassblower_atelier",
    "narrative": "内陆明镜大湖的浅滩薄雾如纱，十二根雕刻着银叶藤蔓的半沉古精灵白大理石柱沿着水镜长堤一直延伸向湖心残殿。清浅湖水刚没过石堤踝骨，水面平滑得宛如一面巨大的水银宝镜，将流云与远山倒映得分毫毕现。在长堤尽头的莲座祭坛上，不仅镌刻着古精灵剑舞者踏水无痕的步法碑文，石龛内还半掩着一只用铅封水银玻璃吹制而成的古旧曲颈折射镜匣——那是三百年前湖畔玻璃吹制名匠与精灵奥术师合造的光学秘宝雏形，专门用于偏转石化魔眼与邪恶凝视！然而石堤两侧的浅水芦苇丛里潜伏着数只受魔素潮汐吸引而来的水镜幻影蛇鹫，每当旅人踏上长堤激起哪怕一圈凌乱涟漪，水面折射出的幻象剑影便会化作凌厉气刃阻拦去路；湖岸边的巡林斥候望着石龛里的水银镜片望洋兴叹，急需此物去营救在石化峡谷遭鸡蛇兽伏击的同伴。你可以屏息踏出零涟漪的水镜剑步通过古神庙试炼，也能以博学奥秘破译精灵石碑，或凭真眼修复水银银镜、奉上晨露香茗感通湖灵！远山暮色将整座明镜大湖染成静谧的琥珀青蓝，半沉石柱上的精灵银叶浮雕在水波间轻轻摇曳，仿佛三百年前的水镜剑舞者与玻璃名匠仍在长堤尽头低语，静候兼具剑心与慧眼的后来者登临。",
    "priorSagaEcho": "你熟悉石化峡谷鸡蛇兽危机与沉没玻璃工坊的银镜工艺，一眼看出祭坛石龛里的水银曲颈镜片正是克制鸡蛇兽母兽石化凝视的绝佳原材！",
    "extraChoicesList": [
      {
        "id": "choice_d07_true_sight_mercury_mirror_appraisal",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
        "trueSightAppraisal": true,
        "skill": "调查",
        "ability": "INT",
        "dc": 14,
        "labelZh": "【真眼鉴镜】借湖面折射角以真眼无损取出古精灵水银偏光镜芯",
        "shortLabelZh": "看穿水镜幻象盲区，回收克制石化魔眼的古精灵高反射水银镜片",
        "summaryZh": "看穿水镜幻象盲区，回收克制石化魔眼的古精灵高反射水银镜片",
        "resolutionNarrativeZh": "你利用真眼算出湖面全反射临界角，沿着光路盲区稳步登坛，毫发无损地取出石龛中的古精灵水银银镜并习得踏水步法！岸边斥候喜出望外，这面银镜将成为反制石化峡谷鸡蛇兽的制胜法宝！",
        "failNarrativeZh": "衣摆微触水面惊起细澜，你迅速横剑格开幻影气刃，虽未取走主镜，仍拓下了完整的镀银反射配方。",
        "effects": {
          "prosperityDelta": 18,
          "factionDeltas": {
            "emerald_circle_druids": 20,
            "starfall_arcanists": 16,
            "border_wardens": 12
          },
          "guildGp": 82,
          "goldDelta": 210,
          "xpDelta": 440,
          "items": [
            {
              "id": "cockatrice_mirror_buckler",
              "nameZh": "银镜偏光反制圆盾",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 8,
          "factionDeltas": {
            "emerald_circle_druids": 9
          },
          "guildGp": 34,
          "goldDelta": 80,
          "xpDelta": 180
        }
      },
      {
        "id": "choice_d07_brew_dewdrop_tea_lake_offering",
        "approach": "CRAFT_DELIVERY",
        "isekaiPathType": "MONSTER_CUISINE_FEEDING",
        "labelZh": "【湖心茶奠】以清泉与蜂蜜甘露烹茶供奉水镜古坛平息幻影蛇鹫",
        "shortLabelZh": "在白石长堤现烹清冽甘露茶汤安抚湖灵守卫，获古精灵赐福",
        "summaryZh": "在白石长堤现烹清冽甘露茶汤安抚湖灵守卫，获古精灵赐福",
        "requirements": {
          "minCookingLevel": 1,
          "acceptedDishTags": [
            "tea",
            "honey",
            "soup",
            "herb",
            "sweet",
            "handmade_meal"
          ],
          "minDishStars": 1,
          "fallbackAllowRawIngredients": [
            "moonpetal_herb",
            "highland_honey"
          ]
        },
        "resolutionNarrativeZh": "清冽茶香随湖风漾开，芦苇丛中的幻影蛇鹫温顺收翼低鸣，湖心石坛缓缓升起古精灵祝圣微光，不仅赐予你口传秘技领悟，更送出一枚温润的净水宝珠！",
        "effects": {
          "prosperityDelta": 17,
          "factionDeltas": {
            "emerald_circle_druids": 22,
            "sunken_bell_abbey": 12
          },
          "guildGp": 76,
          "goldDelta": 185,
          "xpDelta": 410
        }
      }
    ],
    "echoText": "明镜湖白石长堤出土的古精灵水银镀镜术迅速传至巡林卫营地，为破解石化峡谷鸡蛇兽伏击与唤醒石像骑士注入了关键曙光。"
  },
  {
    "id": "enc_d08_astral_monastery_orrery_conjunction",
    "slot": 17,
    "sagaShortId": "saga_02",
    "sagaThreadId": "saga_02_otherworlder_hoshino_pocketwatch",
    "sagaTargetNodeId": "saga_02_node_1_observatory_rumor",
    "narrative": "云脊西峰海拔千尺的星穹观星苦修院石坪上寒风凛冽，一座直径三丈的巨型黄铜浑天转仪正在漫天星斗下缓缓停摆。苦修院长老席恩裹着灰羊毛僧袍，双手冻得通红仍紧握青铜扳手校准赤道环——今晚恰逢三十年一遇的双月岁差大合相，三十年前那位自称来自异界东京的年轻旅人星野曾在此借宿七夜，用微积分与球面三角学帮苦修院算出了这道能稳定周边魔素裂隙的星轨合相角！然而就在合相窗口开启前夕，极北雪山的霜骸猛犸蛮族五兵种袭击队踏着暴雪攀上山脊，霜骸萨满召唤冰霜风暴冻结了浑天仪的主传动轴，企图趁星轨失衡引爆山岳魔素泉眼！冰碴在黄铜齿环间咔咔作响，苦修武僧们结成棍阵死守山门台阶，却腾不出人手除冰校盘。你在浑天仪底座铜铭牌上清晰看到一行用钢针刻下的异界算式与星野手绘的笑脸符号。以奥秘与算学摇动黄铜转仪重现星野三十年前的合相奇迹、烹煮滚烫椒香魔物浓汤融冰暖手，或率队击溃霜骸五兵种强袭，皆可护住这片星空圣地！云海在千尺绝壁脚下翻涌如银色怒涛，漫天星辰仿佛伸手可摘，苦修院铜钟在暴雪间歇中发出清越颤音，星野先驱三十年前刻下的算式正静静等待另一双跨越异界星海的手将其再度点亮。",
    "priorSagaEcho": "你在观星台与公会鉴定台追索过星野怀表的轨迹，此刻一眼看懂底座那行钢针算式正是补偿高寒金属热胀冷缩的岁差修正系数！",
    "extraChoice": {
      "id": "choice_d08_hot_spiced_broth_deice_orrery",
      "approach": "CRAFT_DELIVERY",
      "isekaiPathType": "MONSTER_CUISINE_FEEDING",
      "labelZh": "【椒汤融冰】架黑铁锅熬煮火辣魔物骨汤暖透苦修僧众并以热蒸汽解冻黄铜齿环",
      "shortLabelZh": "以滚烫椒香魔物热汤救治冻僵武僧，借蒸汽化开浑天仪冰封主轴",
      "summaryZh": "以滚烫椒香魔物热汤救治冻僵武僧，借蒸汽化开浑天仪冰封主轴",
      "requirements": {
        "minCookingLevel": 1,
        "acceptedDishTags": [
          "soup",
          "stew",
          "meat",
          "spicy",
          "broth",
          "handmade_meal"
        ],
        "minDishStars": 1,
        "fallbackAllowRawIngredients": [
          "portable_camp_iron_pot_kit",
          "mana_condenser_flask"
        ]
      },
      "resolutionNarrativeZh": "你架起防风黑铁锅煮沸一大锅辛香驱寒的魔物辣肉汤，滚烫蒸汽导流至主轴瞬间融化寒冰，喝下热汤的苦修武僧浑身气血沸腾，棍风如雷将霜骸蛮族扫落雪坡！席恩长老合十致谢，赠予你星野当年留下的观星手记抄本！",
      "effects": {
        "prosperityDelta": 21,
        "factionDeltas": {
          "neutral_astral_monastic_order": 26,
          "starfall_arcanists": 18,
          "frostbone_titan_cult": -22
        },
        "guildGp": 102,
        "goldDelta": 275,
        "xpDelta": 580,
        "items": [
          {
            "id": "mana_condenser_flask",
            "nameZh": "魔力浓缩水晶瓶",
            "count": 2
          }
        ]
      }
    },
    "echoText": "黄铜浑天仪在双月合相瞬间射出澄澈星柱，星野三十年前留下的算式再次守护了云脊山脉，回响直达星陨观星台与沉没尖塔。"
  },
  {
    "id": "enc_e01_rookie_slime_ambush_rescue",
    "slot": 18,
    "sagaShortId": "saga_09",
    "sagaThreadId": "saga_09_slime_aqueduct_purification_project",
    "sagaTargetNodeId": "saga_09_node_1_high_town_well_controversy",
    "narrative": "南行商道拐角处的灌木林边传来少年少女手忙脚乱的惊呼声与木盾闷响！一支刚领到灰铁F阶铭牌才三天的年轻新手队伍——自称青苹果史莱姆讨伐队的见习剑士托比、小牧师露西与背锅少年阿肯，正被八只弹跳迅猛的果冻状酸液史莱姆与两只喷吐麻痹孢粉的走路菇逼得退到马车宿营石圈角落。托比急于表现，挥舞阔剑猛劈史莱姆，结果剑身反而被高粘性胶质死死裹住拔不出来；露西紧张得念错了初级治愈祝词，阿肯更是把行军盐袋打翻在泥水里，眼看托比的皮靴已被弱酸蚀出破洞！这幕狼狈又令人会心一笑的景象，简直像极了每一本异世界冒险谭开篇都会上演的新手洗礼。但你仔细观察那几只异常焦躁的史莱姆，却发现它们晶莹的果冻体内裹着几片刺鼻的蓝紫色工业染布碎屑——它们并非主动袭击路人的凶暴魔物，而是从上游排污渠逃难出来、急着寻找碱性草木灰排毒的受惊净水史莱姆！指点新手仇恨拉扯与弱点战术、架起铁锅分享热食并示范如何无害净化史莱姆凝胶，或一剑飒爽解围，都能成为这群后辈终身铭记的前辈风范。林间惊起的山雀扑棱棱飞过歪斜的马车篷顶，散落一地的青苹果滚到了你的靴边，三个手忙脚乱的年轻后辈虽然满脸狼狈却谁也没有丢下同伴独自逃跑，这份青涩而珍贵的冒险初心正等待前辈伸出援手。",
    "priorSagaEcho": "你熟知高城引水渠净水史莱姆与染坊废酸的渊源，一眼便看出这几只史莱姆体内包裹的紫布屑正是偷排废酸染坊的罪证！",
    "extraChoice": {
      "id": "choice_e01_true_sight_purify_slime_mentor",
      "approach": "SKILL_CHECK_D20",
      "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
      "trueSightAppraisal": true,
      "skill": "自然",
      "ability": "WIS",
      "dc": 11,
      "labelZh": "【真眼净胶】识破史莱姆体内染坊毒布屑，教新手以篝火草木灰温和排毒收服",
      "shortLabelZh": "示范异世界魔物生态学，用草木灰替史莱姆排出酸毒并收获纯净果冻凝胶",
      "summaryZh": "示范异世界魔物生态学，用草木灰替史莱姆排出酸毒并收获纯净果冻凝胶",
      "resolutionNarrativeZh": "你笑着用真眼点出史莱姆体内的紫黑布屑，抓起一把篝火草木灰撒入浅水盆。八只史莱姆乖乖跳入灰水吐出毒屑，瞬间恢复成温顺可爱的翡翠净水球，还主动蹭着露西的手背留下纯净凝胶！三名新手崇拜得双眼放光，发誓今后也要做懂生态的智慧冒险者！",
      "failNarrativeZh": "草木灰扬偏了少许，你顺手用剑鞘挑出领头史莱姆体内的毒布屑，史莱姆群平息怒意蹦跳离去，新手们感激涕零。",
      "effects": {
        "prosperityDelta": 12,
        "factionDeltas": {
          "wayfarer_guild": 14,
          "emerald_circle_druids": 10
        },
        "guildGp": 44,
        "goldDelta": 75,
        "xpDelta": 185,
        "items": [
          {
            "id": "slime_solvent_oil",
            "nameZh": "史莱姆万能溶脂净油",
            "count": 2
          }
        ]
      },
      "failEffects": {
        "prosperityDelta": 5,
        "factionDeltas": {
          "wayfarer_guild": 7
        },
        "guildGp": 18,
        "goldDelta": 30,
        "xpDelta": 85
      }
    },
    "echoText": "青苹果新手小队将排出的紫黑染布屑交到高城市政厅备查，为你追查王都引水渠净水史莱姆工程添上了来自民间冒险者的一份旁证。"
  },
  {
    "id": "enc_e03_iron_skillet_campfire_swap",
    "slot": 19,
    "sagaShortId": "saga_01",
    "sagaThreadId": "saga_01_golden_country_chef",
    "sagaTargetNodeId": "saga_01_node_4_flamecap_ingredient_hunt",
    "narrative": "西北断层高原的暮色如紫金绸缎铺展，在一处背风的石砌商旅宿营圈内，篝火正将一口保养得乌黑油亮的双耳厚底铸铁煎锅烧得滋滋作响。大陆闻名的美食冒险团铁锅与战锤团长——矮人重装战士杜尔迦正一手持战锤拍碎魔物大棒骨，一手拿木勺撇去汤锅浮沫，浓郁的黄油焦香、迷宫炎鳞走路菇松茸香与高原野百里香在晚风中飘出二里地！见到你的队伍循香而来，杜尔迦非但没有护食戒备，反而豪爽地敲了敲锅沿招呼你们围火落座：在这片被异界迷宫改写的土地上，只会挥剑砍怪却不懂解剖烹调的冒险者迟早饿死在深层！他正为即将深入迷宫下层筹备一道能抵御炎热与精神威压的秘藏魔物料理，却在最后一步锁汁火候与异界调味配比上犯了难——锅边摆着刚从深层带出的厚肉走路菇盖、宝箱怪雪蟹钳与一罐来历神秘的宫廷陈年香料粉。与这群志同道合的劲敌来一场以锅会友的百味魔物料理切磋、过招热身交换深层情报，或是凭真眼鉴出那罐宫廷香料源自黄金乡御厨雷蒙一脉，都将让今晚的高原篝火化作一段异世界美食佳话！高原夜空繁星璀璨，篝火噼啪爆开的火星映红了矮人战士豪迈的络腮胡与一口口擦得锃亮的香料铜罐，在异世界广袤荒野中能偶遇同样热爱钻研魔物食谱的同行知己，本身便是一场难得的幸事。",
    "priorSagaEcho": "你曾在二层半沉水车屋品尝过矮人森西的走路菇汤，刚闻到杜尔迦锅里的昆布吊汤底味，便知他与森西和雷蒙总厨颇有渊源！",
    "extraChoice": {
      "id": "choice_e03_true_sight_senshi_seasoning_lineage",
      "approach": "SKILL_CHECK_D20",
      "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
      "trueSightAppraisal": true,
      "skill": "自然",
      "ability": "INT",
      "dc": 13,
      "labelZh": "【真眼品香】点破香料罐出自水车屋矮人森西与雷蒙御厨的隔水慢焙法",
      "shortLabelZh": "凭真眼识出《百味魔物本草》一脉的香料焙制工艺，获赠便携铸铁炊具心得",
      "summaryZh": "凭真眼识出《百味魔物本草》一脉的香料焙制工艺，获赠便携铸铁炊具心得",
      "resolutionNarrativeZh": "你轻嗅香料罐便准确报出森西的留根采菇铁律与雷蒙御厨的隔水慢焙三法！杜尔迦拍腿狂喜——原来森西正是他远房表叔！他当场将多余的一套保养精良的迷宫便携黑铁锅具与秘藏食谱倾囊相赠！",
      "failNarrativeZh": "高原风大吹散了尾调香气，但你对铸铁锅养锅油膜的见解深得杜尔迦欢心，双方痛快分食了整锅烤菇。",
      "effects": {
        "prosperityDelta": 15,
        "factionDeltas": {
          "copperanvil_dwarves": 16,
          "wayfarer_guild": 14
        },
        "guildGp": 62,
        "goldDelta": 140,
        "xpDelta": 310,
        "items": [
          {
            "id": "portable_camp_iron_pot_kit",
            "nameZh": "迷宫便携黑铁锅炊具组",
            "count": 1
          }
        ]
      },
      "failEffects": {
        "prosperityDelta": 6,
        "factionDeltas": {
          "wayfarer_guild": 8
        },
        "guildGp": 24,
        "goldDelta": 55,
        "xpDelta": 130
      }
    },
    "echoText": "高原篝火旁的铁锅夜话随铁锅与战锤冒险团传向四方，森西与雷蒙御厨开创的魔物料理之道在地面冒险者间愈发兴盛。"
  },
  {
    "id": "enc_e05_lost_scribe_cartographer",
    "slot": 20,
    "sagaShortId": "saga_05",
    "sagaThreadId": "saga_05_petrified_gorge_cockatrice_mirror",
    "sagaTargetNodeId": "saga_05_node_2_road_escaped_squire",
    "narrative": "南部礁湾迷宫侧门连接的海蚀搁浅古船滩头，咸腥海雾正随着涨潮漫过朽坏的橡木船肋。生活系公会制图师温德尔与采药学徒莉娅正背靠半截断桅瑟瑟发抖——他们原本奉命测绘地下迷宫通往海岸暗河的捷径，并替石化峡谷伤员搜集配制解石药剂的深海珊瑚苔，不料刚钻出迷宫出口便撞上了黑帆私掠团的巡滩哨兵！五名手持弯刀与绊索网的黑帆海盗守住了退往官道的唯一沙梁，企图逼迫温德尔交出绘有迷宫隐藏安全屋与沉没玻璃工坊坐标的羊皮海图。温德尔宁死不肯松开怀里的防水铜图筒，眼镜片已在推搡中摔裂一条细缝；莉娅药篓里还揣着一尊半边翅膀被鸡蛇兽石化成灰岩的海鸥标本。对于不擅长正面搏杀的生活系学者而言，异世界的野外处处暗藏杀机，却也是他们用纸笔丈量未知大陆的浪漫战场。正面突击击溃黑帆巡滩海盗、投掷闪光烟幕弹掩护学者潜行脱出、发射公会救援信标，或是以真眼帮温德尔补全海图暗礁盲区反诱海盗陷滩，都能救下这对珍贵的制图搭档！冰凉海浪一次次拍打着布满藤壶的沉船龙骨，潮水正肉眼可见地漫过滩涂低处，温德尔死死护在胸前的铜图筒里不仅装着半月心血，更装着无数后续探险队赖以避开石化险境与暗礁迷途的生命航线。",
    "priorSagaEcho": "你一眼认出温德尔铜图筒上标注的正是沉没玻璃吹制工坊的外海潮汐口，救下他们便能拿到制作反石化银镜的关键坐标！",
    "extraChoice": {
      "id": "choice_e05_true_sight_quicksand_tide_decoy",
      "approach": "SKILL_CHECK_D20",
      "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
      "trueSightAppraisal": true,
      "skill": "求生",
      "ability": "WIS",
      "dc": 14,
      "labelZh": "【真眼辨潮】看穿海蚀滩流沙暗沟，引诱黑帆海盗自陷泥潭并保全迷宫海图",
      "shortLabelZh": "凭真眼识破涨潮湿沙下的吸人泥槽，兵不血刃困住追兵救出制图师",
      "summaryZh": "凭真眼识破涨潮湿沙下的吸人泥槽，兵不血刃困住追兵救出制图师",
      "resolutionNarrativeZh": "你借真眼看破表层硬沙下的潮汐流沙带，故意抛出空图筒诱使五名黑帆海盗争抢踏入泥槽，转瞬间潮水涌入将其齐腰困死！温德尔感激不尽，将标有沉没玻璃工坊与迷宫暗门的全套海图副本双手奉上！",
      "failNarrativeZh": "领头海盗察觉沙软及时缩脚，但你趁其迟疑已拉着温德尔与莉娅顺礁石暗道安全撤回官道。",
      "effects": {
        "prosperityDelta": 16,
        "factionDeltas": {
          "wayfarer_guild": 18,
          "neutral_free_caravan_harbor_league": 14,
          "blackwake_syndicate": -18
        },
        "guildGp": 68,
        "goldDelta": 165,
        "xpDelta": 340,
        "items": [
          {
            "id": "return_wing_feather_talisman",
            "nameZh": "迷宫归还风羽符",
            "count": 2
          }
        ]
      },
      "failEffects": {
        "prosperityDelta": 7,
        "factionDeltas": {
          "wayfarer_guild": 9
        },
        "guildGp": 28,
        "goldDelta": 65,
        "xpDelta": 145
      }
    },
    "echoText": "制图师温德尔平安归港后立刻将沉没玻璃工坊的潮汐入口补入公会星盘，为锻造反制鸡蛇兽的水银银镜盾提供了精确航标。"
  }
];

const RAW_V18_NEW_TWELVE_ISEKAI_EVENTS = [
  {
    "id": "enc_v18_01_slime_walking_shroom_gate_alarm",
    "slot": 21,
    "category": "WORLD_RAID_ANOMALY",
    "titleZh": "《城门紧急警报：走路菇与史莱姆潮暴走围城？（生态疏导与染坊废酸真相）》",
    "subtitleZh": "上百只翡翠史莱姆与走路菇涌出暗渠并非魔物攻城，而是逃避地下染坊偷排废酸",
    "summaryZh": "高城引水涵洞涌出大量史莱姆与走路菇，亟待查明地下暗河废酸污染并生态疏导",
    "briefZh": "引水涵洞涌出史莱姆与走路菇潮，宜查明染坊废酸并生态疏导",
    "settlementId": "anchor_high_town",
    "beaconArchetype": "slime_sluice_purification_basin",
    "arenaArchetypeId": "slime_aqueduct_sluice_gate",
    "bossBodyScaleClass": "humanoid_party",
    "terrainCausalDomain": "alluvial_aqueduct_plain",
    "isWorldRaidAnomaly": true,
    "isHostileEncounter": false,
    "countdownHours": 24,
    "defaultActiveOnBoot": true,
    "worldPos": {
      "x": 236.0,
      "y": 7.1,
      "z": -128.0
    },
    "recommendedLevel": 3,
    "requiresFlyingMount": false,
    "seasonRequirement": null,
    "preferredWeatherIds": [
      "monsoon_downpour_storm",
      "clear_radiant_breeze"
    ],
    "sagaShortId": "saga_09",
    "sagaThreadId": "saga_09_slime_aqueduct_purification_project",
    "sagaTargetNodeId": "saga_09_node_4_corrosive_black_sludge_purge",
    "earthlingActorsZh": [
      "高城北渠守备队长 贝尔纳",
      "年轻生态书记官 菲奥娜",
      "受惊迁徙的翡翠净水史莱姆与圆盖走路菇群"
    ],
    "openingNarrativeZh": "铛铛铛——高城外围引水石渠闸门上方骤然敲响了代表魔物围城的三重急促铜钟！十余名手持长戟的城卫兵紧张地结成圆阵，只见石砌排洪拱洞内正源源不断地涌出上百只圆滚滚的淡蓝翡翠史莱姆，它们头顶还驮着一簇簇迈动短胖菌柄、惊慌逃窜的褐盖走路菇，湿漉漉的果冻浪潮将城门外的青石广场挤得水泄不通！守备队长贝尔纳高举火油火把准备下令焚烧清剿，年轻的市政生态书记官菲奥娜却张开双臂拦在阵前急声辩白：不对劲！这群史莱姆连一只路过的家鹅都没有攻击，它们只是拼命往干净的雨水沟里钻！你驻足凝视涵洞流出的暗河水，鼻端敏锐地捕捉到一股刺鼻的紫黑茜草硫酸味——果不其然，排在队伍最末尾的几只小史莱姆外膜已被化学废酸灼得黯淡起泡，连走路菇洁白的菌褶都沾上了黑市地下染坊特有的重金属靛蓝浮渣！原来并非魔物暴走攻城，而是上游暗河被人违规倾倒了剧毒染坊废酸，迫使世代替城市净化水源的益兽史莱姆举族大迁徙。究竟是以生态学识截断酸源疏导安顿，还是烹煮麦芽昆布引诱汤将族群引入果园净水池，抑或挥剑强行清剿，全看你一念定夺！几只胆小的幼年翡翠史莱姆甚至委屈地缩在菲奥娜裙摆边轻轻颤抖，头顶的圆盖走路菇也用短菌柄乖巧地抱紧草叶，这幅既热闹又无辜的迁徙奇景令城墙上不少老兵也迟疑着放低了手中的长戟。",
    "sagaResonanceWhenPriorVisitedZh": "你此前已追查过高城水井异味或沉没染坊的四十口铅封酸缸，当场指认出暗河浮渣正是旧染坊黑市复工偷排的废酸！",
    "choices": [
      {
        "id": "choice_v18_01_ecological_diversion_and_lime_neutralize",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "SKILL_CHECK_D20",
        "skill": "自然",
        "ability": "WIS",
        "dc": 13,
        "labelZh": "【生态疏导】溯源封堵地下染坊废酸暗管，撒草木石灰中和水质引史莱姆归渠",
        "shortLabelZh": "查封偷排废酸口并开启洁净副渠，获颁王都环保勋章与纯净史莱姆凝胶",
        "summaryZh": "查封偷排废酸口并开启洁净副渠，获颁王都环保勋章与纯净史莱姆凝胶",
        "resolutionNarrativeZh": "你带领菲奥娜顺涵洞逆流三十步揪出黑市染坊的暗排铅管，一把铁锤砸落止回闸，再将两袋草木石灰撒入池中调和酸碱！短短一刻钟后暗河重归清冽，上百只翡翠史莱姆欢快地吐出亮晶晶的纯净凝胶球致谢，井然有序地退回引水渠继续替城民滤水！市政厅特颁《王都净水生态守护勋章》！",
        "failNarrativeZh": "废酸流速过快一时未能彻底中和，但你及时打开城外蓄水副渠将史莱姆群安全引离城门，避免了流血误伤。",
        "effects": {
          "prosperityDelta": 22,
          "restoreShops": true,
          "factionDeltas": {
            "emerald_circle_druids": 24,
            "wayfarer_guild": 18,
            "sunken_bell_abbey": 12
          },
          "guildGp": 95,
          "goldDelta": 240,
          "xpDelta": 480,
          "items": [
            {
              "id": "itm_royal_eco_steward_medal",
              "nameZh": "王都净水生态守护勋章",
              "count": 1
            },
            {
              "id": "slime_solvent_oil",
              "nameZh": "史莱姆万能溶脂净油",
              "count": 4
            },
            {
              "id": "emerald_slime_gel",
              "nameZh": "翡翠净水史莱姆凝胶",
              "count": 12
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 10,
          "factionDeltas": {
            "emerald_circle_druids": 10,
            "wayfarer_guild": 8
          },
          "guildGp": 40,
          "goldDelta": 95,
          "xpDelta": 200,
          "items": [
            {
              "id": "emerald_slime_gel",
              "nameZh": "翡翠净水史莱姆凝胶",
              "count": 4
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_09_slime_aqueduct_purification_project",
          "sagaShortId": "saga_09",
          "targetNodeId": "saga_09_node_5_emerald_slime_protection_edict",
          "flagId": "v18_event_01_slime_eco_diversion_medal",
          "outcomeTone": "ecological_harmony",
          "echoTextZh": "高城北门零伤亡疏导净水史莱姆的佳话直达市政议会，直接促成了《翡翠史莱姆引水渠永久保护令》的签署。"
        }
      },
      {
        "id": "choice_v18_01_monster_cuisine_kelp_broth_lure",
        "approach": "CRAFT_DELIVERY",
        "isekaiPathType": "MONSTER_CUISINE_FEEDING",
        "labelZh": "【甘露诱引】架黑铁锅熬煮麦芽昆布蔬果甜汤，温和引走史莱姆与走路菇群",
        "shortLabelZh": "利用史莱姆嗜食麦芽糖分习性，将迁徙群落平稳诱入城郊果园滤水塘",
        "summaryZh": "利用史莱姆嗜食麦芽糖分习性，将迁徙群落平稳诱入城郊果园滤水塘",
        "requirements": {
          "minCookingLevel": 1,
          "acceptedDishTags": [
            "soup",
            "sweet",
            "broth",
            "herb",
            "mushroom",
            "handmade_meal"
          ],
          "minDishStars": 1,
          "fallbackAllowRawIngredients": [
            "portable_camp_iron_pot_kit",
            "highland_honey"
          ]
        },
        "resolutionNarrativeZh": "你在城外草坡支起黑铁大锅，将麦芽糖浆、昆布碎与果皮熬成清甜温汤。原本惊慌推挤的史莱姆与走路菇闻到甜香顿时安静下来，排成一条晶莹摇晃的果冻长队乖乖跟着汤勺迁入果园净水塘，果农们惊喜地发现灌溉水质一夜变得甘甜无比！",
        "effects": {
          "prosperityDelta": 20,
          "restoreShops": true,
          "factionDeltas": {
            "emerald_circle_druids": 20,
            "wayfarer_guild": 16
          },
          "guildGp": 88,
          "goldDelta": 210,
          "xpDelta": 450,
          "items": [
            {
              "id": "emerald_slime_gel",
              "nameZh": "翡翠净水史莱姆凝胶",
              "count": 10
            },
            {
              "id": "monster_core_e_spore_shroom_stone",
              "nameZh": "E阶孢子走路菇魔石",
              "count": 2
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_09_slime_aqueduct_purification_project",
          "sagaShortId": "saga_09",
          "targetNodeId": "saga_09_node_2_aqueduct_water_tasting",
          "flagId": "v18_event_01_slime_orchard_pond_settled",
          "outcomeTone": "culinary_symbiosis",
          "echoTextZh": "城郊果园净水塘因迁入翡翠史莱姆而甘冽清甜，令原本怀疑史莱姆污染水井的市民彻底改观。"
        }
      },
      {
        "id": "choice_v18_01_true_sight_acid_barrel_indictment",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
        "trueSightAppraisal": true,
        "skill": "调查",
        "ability": "INT",
        "dc": 14,
        "labelZh": "【真眼溯毒】以真眼鉴定菌褶重金属批号，当场揪出偷排废酸的违禁染坊主",
        "shortLabelZh": "看穿靛蓝酸渣上的商会暗码，罚没黑心染坊资产充作全城水道治污基金",
        "summaryZh": "看穿靛蓝酸渣上的商会暗码，罚没黑心染坊资产充作全城水道治污基金",
        "resolutionNarrativeZh": "你戴上鉴定单镜凝视走路菇伞盖沾染的紫蓝结晶，瞬间锁定高城西街私设酸洗槽的黑帆挂靠染坊批号！贝尔纳队长立即带兵查封违法染坊，罚没三百金镑充作暗河净水专款，受惊的史莱姆群也在清泉冲刷下安然归巢！",
        "failNarrativeZh": "酸渣批号已被溪水冲淡大半，但你锁定了上游西街排污支渠方位，市政卫队得以及时关闸止损。",
        "effects": {
          "prosperityDelta": 21,
          "restoreShops": true,
          "factionDeltas": {
            "wayfarer_guild": 20,
            "silver_dawn_inquisition": 12,
            "blackwake_syndicate": -22
          },
          "guildGp": 92,
          "goldDelta": 290,
          "xpDelta": 470,
          "items": [
            {
              "id": "itm_royal_eco_steward_medal",
              "nameZh": "王都净水生态守护勋章",
              "count": 1
            },
            {
              "id": "emerald_slime_gel",
              "nameZh": "翡翠净水史莱姆凝胶",
              "count": 8
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 9,
          "factionDeltas": {
            "wayfarer_guild": 10
          },
          "guildGp": 36,
          "goldDelta": 110,
          "xpDelta": 190
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_09_slime_aqueduct_purification_project",
          "sagaShortId": "saga_09",
          "targetNodeId": "saga_09_node_3_sunken_dyeworks_forty_tanks",
          "flagId": "v18_event_01_illegal_dyeworks_fined",
          "outcomeTone": "forensic_justice",
          "echoTextZh": "查封西街私设染坊的卷宗直接揭开了地下沉没古染坊四十口残余酸缸的隐患，水道司随即展开全面清淤。"
        }
      },
      {
        "id": "choice_v18_01_martial_purge_slime_tide",
        "approach": "MARTIAL_TACTICAL",
        "isekaiPathType": "MARTIAL_TACTICAL",
        "labelZh": "【武力清剿】协同城卫军筑起火油防线，强行斩杀领头巨型酸蚀史莱姆",
        "shortLabelZh": "以雷霆剑锋迅速驱散城门魔物潮获取大量魔石，但引水渠短期失去滤水益兽",
        "summaryZh": "以雷霆剑锋迅速驱散城门魔物潮获取大量魔石，但引水渠短期失去滤水益兽",
        "resolutionNarrativeZh": "你拔剑跃入石桥前端，剑气横扫将三只受酸液刺激膨胀的领头大史莱姆连同魔核一并挑碎！余下史莱姆与走路菇受惊四散退入荒野，城门警报虽在半刻钟内解除并收获大批魔石，但菲奥娜望着浑浊发臭的暗河轻轻叹了口气。",
        "effects": {
          "prosperityDelta": 11,
          "restoreShops": true,
          "factionDeltas": {
            "silver_dawn_inquisition": 16,
            "border_wardens": 12,
            "emerald_circle_druids": -10
          },
          "guildGp": 72,
          "goldDelta": 265,
          "xpDelta": 460,
          "items": [
            {
              "id": "monster_core_f_cracked_slime_shard",
              "nameZh": "F阶微裂史莱姆魔石",
              "count": 6
            },
            {
              "id": "monster_core_e_spore_shroom_stone",
              "nameZh": "E阶孢子走路菇魔石",
              "count": 3
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_09_slime_aqueduct_purification_project",
          "sagaShortId": "saga_09",
          "targetNodeId": "saga_09_node_1_high_town_well_controversy",
          "flagId": "v18_event_01_slime_tide_purged_by_force",
          "outcomeTone": "martial_regret",
          "echoTextZh": "北门史莱姆被武力驱散后，失去天然滤水菌群的高城水井数日后愈发苦涩，反而促使市民开始反思史莱姆的真正生态价值。"
        }
      }
    ]
  },
  {
    "id": "enc_v18_02_midnight_running_tax_silver_mimics",
    "slot": 22,
    "category": "ROUND_TABLE_CONTRACT",
    "titleZh": "《半夜长脚狂奔的四国税银宝箱！（寄居蟹宝箱怪诱捕与黄油蟹腿夜宵）》",
    "subtitleZh": "三只伪装成官银木箱的寄居蟹宝箱怪正驮着四国税银锭横着往海边芦苇荡狂奔",
    "summaryZh": "官道税卡外偶遇三只驮着官银狂奔的寄居蟹宝箱怪，可咸鱼诱捕或撬壳烹调黄油蟹腿",
    "briefZh": "三只寄居蟹宝箱怪驮着官银往海边跑，可诱捕追赃并烹制黄油蟹腿",
    "settlementId": "settlement_greyhaven_port",
    "beaconArchetype": "hermit_mimic_silver_chests",
    "arenaArchetypeId": "tollgate_mimic_customs_stage",
    "bossBodyScaleClass": "humanoid_party",
    "terrainCausalDomain": "coastal_beach_reef",
    "defaultActiveOnBoot": true,
    "worldPos": {
      "x": 85.0,
      "y": 4.8,
      "z": 585.0
    },
    "recommendedLevel": 4,
    "requiresFlyingMount": false,
    "seasonRequirement": null,
    "sagaShortId": "saga_04",
    "sagaThreadId": "saga_04_greysail_mimic_smuggling_case",
    "sagaTargetNodeId": "saga_04_node_4_hermit_mimic_king_appraisal",
    "earthlingActorsZh": [
      "穿着睡袍狂追的税卡账房 老巴纳比",
      "三只驮着官银锭横行狂奔的樟木寄居蟹宝箱怪"
    ],
    "openingNarrativeZh": "子夜的海滨官道月色朦胧，远处税卡石楼突然传来杀猪般的破锣惊叫：站住！我的四国联运税银箱长腿跑啦！你拨开路畔芦苇定睛一看，饶是见惯了异世界大风大浪也险些笑出声来——只见三口贴着四国海关红漆封条的包铁樟木大宝箱，箱底竟齐刷刷伸出八条碗口粗、覆满赤红甲壳的修长节肢蟹腿，一对堪比铁剪的巨型螯钳还死死夹着散落的雪花官银锭，正以惊人的速度横着朝南部海滩礁石窟窿狂奔！年迈的税卡账房老巴纳比只来得及套上一件法兰绒睡袍，提着一盏防风马灯在后面追得气喘吁吁：天杀的走私贩子掉包了官造木箱！要是天亮前追不回这三箱白银，老夫就要被四国审计官吊在港口钟楼上吹海风啦！借着月光仔细端详，这种栖息于迷宫浅滩与海港暗礁之间的寄居蟹型宝箱怪并非邪恶魔物，只是天生喜欢钻进坚固方正的樟木箱里当寄居螺壳；它们甲壳缝隙里饱满紧实的雪白蟹腿肉非但毫无毒性，在懂行的迷宫老饕眼中更是远胜深海帝王蟹的无上美味！是用咸鱼干设伏智捕追回全部官银再顺手做一顿黄油水煮蟹腿夜宵，还是用冷铁撬棍翻箱夺核，抑或以真眼查验箱盖内的走私诱饵暗记？海风吹来潮湿的咸水气息与篝火余温，三只寄居蟹宝箱怪跑累了还不忘交替举起大螯把滑歪的银锭重新往背壳上推了推，滑稽又认真的逃跑架势简直让人在追捕之余忍不住开始盘算起蒜蓉黄油的分量。",
    "sagaResonanceWhenPriorVisitedZh": "你曾在灰帆码头与铁棘税卡追查过会呼吸的樟木箱，一眼认出箱底涂抹的正是黑帆船坞用来诱使拟态箱往海边跑的沙丁鱼信息素！",
    "choices": [
      {
        "id": "choice_v18_02_salted_fish_trap_and_butter_crab_legs",
        "approach": "CRAFT_DELIVERY",
        "isekaiPathType": "MONSTER_CUISINE_FEEDING",
        "labelZh": "【咸鱼诱捕与黄油蟹腿】炙烤咸鱼干引三箱入笼追回官银，现煮黄油蒜香宝箱蟹腿",
        "shortLabelZh": "用烤咸鱼香诱捕寄居蟹宝箱怪完璧归银，卸下蜕壳巨螯烹制鲜甜黄油蟹腿大餐",
        "summaryZh": "用烤咸鱼香诱捕寄居蟹宝箱怪完璧归银，卸下蜕壳巨螯烹制鲜甜黄油蟹腿大餐",
        "requirements": {
          "minCookingLevel": 1,
          "acceptedDishTags": [
            "fish",
            "crab",
            "seafood",
            "soup",
            "butter",
            "handmade_meal"
          ],
          "minDishStars": 1,
          "fallbackAllowRawIngredients": [
            "portable_camp_iron_pot_kit",
            "emerald_gorge_trout"
          ]
        },
        "resolutionNarrativeZh": "你在礁滩上风口架起铁网炙烤两条油汪汪的咸鱼干，三只正在狂奔的寄居蟹宝箱怪顿时刹住八条腿，流着口水乖乖钻进你布置的绳套铁笼！完璧收回三百两四国官银之余，你将领头大蟹受惊自断的一对硕大副螯投入沸水，佐以融化黄油与岩盐——剥开红壳瞬间，弹牙甘甜的雪白蟹肉香得老巴纳比连睡袍都顾不上系，当场将法定追赃赏银外加一袋海关扣押秘宝塞进你怀里！",
        "effects": {
          "prosperityDelta": 21,
          "factionDeltas": {
            "wayfarer_guild": 22,
            "neutral_free_caravan_harbor_league": 18,
            "blackwake_syndicate": -20
          },
          "guildGp": 96,
          "goldDelta": 280,
          "xpDelta": 490,
          "unlockedRecipes": [
            "recipe_senshi_butter_boiled_mimic_crablegs"
          ],
          "items": [
            {
              "id": "monster_core_a_mimic_spatial_heart",
              "nameZh": "A阶拟态箱次元魔核",
              "count": 1
            },
            {
              "id": "spatial_storage_pouch_tier1",
              "nameZh": "一阶次元收纳皮囊（+65kg）",
              "count": 1
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_04_greysail_mimic_smuggling_case",
          "sagaShortId": "saga_04",
          "targetNodeId": "saga_04_node_4_hermit_mimic_king_appraisal",
          "flagId": "v18_event_02_mimic_butter_crab_feast",
          "outcomeTone": "dungeon_gourmet_triumph",
          "echoTextZh": "黄油水煮寄居蟹宝箱怪腿的绝妙食谱随老巴纳比传遍灰帆海湾，海关卫兵从此人手一串咸鱼干，走私团的拟态箱运银术彻底失灵。"
        }
      },
      {
        "id": "choice_v18_02_crowbar_flip_shell_tactical",
        "approach": "MARTIAL_TACTICAL",
        "isekaiPathType": "MARTIAL_TACTICAL",
        "labelZh": "【铁钎撬壳】疾步追上将冷铁撬棍楔入箱底铰链，三连掀翻宝箱怪夺回税银",
        "shortLabelZh": "看准寄居蟹宝箱怪横向换步破绽，以撬棍将其四脚朝天掀翻制服",
        "summaryZh": "看准寄居蟹宝箱怪横向换步破绽，以撬棍将其四脚朝天掀翻制服",
        "resolutionNarrativeZh": "你施展轻灵步法拦在滩涂前，趁三只宝箱怪横移换足的刹那将冷铁长钎精准插入箱底缝隙猛然一挑！三口沉重樟木箱接连翻了个四脚朝天，八条红蟹腿在半空徒劳乱蹬，所有税银锭分毫不差尽数追回，还从领头巨箱壳底撬出两枚高纯度次元魔石！",
        "effects": {
          "prosperityDelta": 18,
          "factionDeltas": {
            "wayfarer_guild": 18,
            "border_wardens": 14,
            "blackwake_syndicate": -18
          },
          "guildGp": 86,
          "goldDelta": 260,
          "xpDelta": 460,
          "items": [
            {
              "id": "monster_core_a_mimic_spatial_heart",
              "nameZh": "A阶拟态箱次元魔核",
              "count": 2
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_04_greysail_mimic_smuggling_case",
          "sagaShortId": "saga_04",
          "targetNodeId": "saga_04_node_2_tollgate_breathing_camphor_box",
          "flagId": "v18_event_02_mimic_crowbar_intercepted",
          "outcomeTone": "tactical_recovery",
          "echoTextZh": "三口被活捉翻壳的樟木拟态箱被押送至四国海关署编号封存，成为审讯黑帆走私舵主的核心物证。"
        }
      },
      {
        "id": "choice_v18_02_true_sight_smuggler_pheromone_audit",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
        "trueSightAppraisal": true,
        "skill": "调查",
        "ability": "INT",
        "dc": 14,
        "labelZh": "【真眼追巢】识破箱内走私引诱磷粉轨迹，顺藤摸瓜端掉海礁私掠藏银窟",
        "shortLabelZh": "凭真眼看穿樟木箱内侧的荧光引路药膏，连夜截获黑帆接应小艇与双倍赃银",
        "summaryZh": "凭真眼看穿樟木箱内侧的荧光引路药膏，连夜截获黑帆接应小艇与双倍赃银",
        "resolutionNarrativeZh": "你开启真眼发现三只宝箱怪正循着礁石上一条肉眼难辨的磷虾荧光药线奔跑，当即故意放慢半拍尾随至海蚀暗洞，将正在等候接应官银的两名黑帆私掠头目连同洞内历年积攒的走私盲盒一网打尽！老巴纳比喜极而泣，重金酬谢你的破案神功！",
        "failNarrativeZh": "海潮冲淡了后半段荧光药线，你在浅滩前及时截下三口税银箱，保住了税卡全部公款。",
        "effects": {
          "prosperityDelta": 22,
          "factionDeltas": {
            "neutral_free_caravan_harbor_league": 24,
            "wayfarer_guild": 18,
            "blackwake_syndicate": -26
          },
          "guildGp": 102,
          "goldDelta": 340,
          "xpDelta": 510,
          "items": [
            {
              "id": "unappraised_relic_verdigris_compass_box",
              "nameZh": "铜绿斑驳的罗盘匣（未鉴定遗物）",
              "count": 1
            },
            {
              "id": "mimic_detection_tuning_fork",
              "nameZh": "探箱共鸣银音叉",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 10,
          "factionDeltas": {
            "wayfarer_guild": 10
          },
          "guildGp": 42,
          "goldDelta": 130,
          "xpDelta": 210
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_04_greysail_mimic_smuggling_case",
          "sagaShortId": "saga_04",
          "targetNodeId": "saga_04_node_3_shipwright_mimic_hatchery",
          "flagId": "v18_event_02_smuggler_hatchery_exposed",
          "outcomeTone": "investigative_breakthrough",
          "echoTextZh": "海蚀洞缴获的诱蟹磷膏配方直指灰帆废弃造船厂底舱的拟态箱秘密孵化场，令整条跨国走私暗线彻底浮出水面。"
        }
      },
      {
        "id": "choice_v18_02_guild_customs_salvage_charter",
        "approach": "GUILD_PRIVILEGE",
        "isekaiPathType": "DIPLOMATIC_ALLIANCE_PRIVILEGE",
        "minGuildRank": "D",
        "labelZh": "【D阶缉私契】出示赤钢铭牌调动港盟拦海铁网截箱，签署合法三成缉私分成契",
        "shortLabelZh": "凭公会铭牌联动灰帆港盟封锁浅滩并缔结海关常态化探箱顾问契约",
        "summaryZh": "凭公会铭牌联动灰帆港盟封锁浅滩并缔结海关常态化探箱顾问契约",
        "resolutionNarrativeZh": "你吹响公会协防哨并亮出D阶赤钢铭牌，礁湾灯塔守卫立即拉起拦海铁索网将三只宝箱怪稳稳兜住！老巴纳比依《四国海关缉私条例》与你签署常年探箱顾问契约，不仅发放丰厚赏金，今后税卡过境商队每日还将为你奉上顾问分红！",
        "effects": {
          "prosperityDelta": 20,
          "taxFreeContract": {
            "contractId": "contract_four_kingdom_mimic_customs_audit",
            "titleZh": "《四国税卡拟态箱鉴识与缉私分成特许契》",
            "settlementId": "settlement_greyhaven_port",
            "dailyDividendGold": 46,
            "perkZh": "海港与官道税卡行李免检通行，每日获得海关探箱顾问分红 46 金镑"
          },
          "factionDeltas": {
            "neutral_free_caravan_harbor_league": 20,
            "wayfarer_guild": 20,
            "blackwake_syndicate": -20
          },
          "guildGp": 94,
          "goldDelta": 245,
          "xpDelta": 470
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_04_greysail_mimic_smuggling_case",
          "sagaShortId": "saga_04",
          "targetNodeId": "saga_04_node_5_four_kingdom_customs_audit",
          "flagId": "v18_event_02_customs_audit_pact_signed",
          "outcomeTone": "institutional_reform",
          "echoTextZh": "灰星冒险者正式受聘为四国税卡探箱顾问，每座边关驿站从此配齐了银音叉与咸鱼诱捕笼。"
        }
      }
    ]
  },
  {
    "id": "enc_v18_03_labyrinth_gate_starving_rookie_hotpot_rescue",
    "slot": 23,
    "category": "CULINARY_DIPLOMACY",
    "titleZh": "《迷宫入口饥肠辘辘的新手冒险小队 —— 现场铁锅魔物料理救援！》",
    "subtitleZh": "晨雀新手小队断粮脱力濒临解散，架起黑铁锅现烹【大蝎子走路菇汤锅】结下跨城报恩羁绊",
    "summaryZh": "迷宫裂隙入口偶遇断粮崩溃的晨雀新手队，现场烹调大蝎子走路菇汤锅可开启多次重逢报恩线",
    "briefZh": "迷宫入口新手队断粮崩溃，现烹大蝎子走路菇汤锅可结下长线报恩奇缘",
    "settlementId": "anchor_mill_gorge",
    "beaconArchetype": "scorpion_hotpot_rescue_hearth",
    "arenaArchetypeId": "labyrinth_threshold_ironpot_camp",
    "bossBodyScaleClass": "humanoid_party",
    "terrainCausalDomain": "south_caravan_road",
    "defaultActiveOnBoot": true,
    "worldPos": {
      "x": 62.0,
      "y": 6.4,
      "z": 124.0
    },
    "recommendedLevel": 2,
    "requiresFlyingMount": false,
    "seasonRequirement": null,
    "sagaShortId": "saga_01",
    "sagaThreadId": "saga_01_golden_country_chef",
    "sagaTargetNodeId": "saga_01_node_3_mill_monster_chef",
    "earthlingActorsZh": [
      "晨雀新手小队盾卫 雷欧",
      "见习火法少女 米娜",
      "半身人斥候 皮普"
    ],
    "openingNarrativeZh": "迷宫地表裂隙入口的玄武岩石阶旁，三名满身灰土的年轻冒险者正跌坐在碎石堆边，气氛沮丧到了极点。盾卫少年雷欧的圆盾被砸瘪了一角，见习火法米娜饿得抱膝直咽口水，半身人斥候皮普把干粮袋底朝天抖了又抖，掉出来的却只有半撮发潮的麦麸碎屑。他们组成的晨雀小队首次挑战迷宫浅层便遭遇落石改道，整整被困两天两夜才狼狈逃出洞口；脚边虽然拖着一只刚拼死斩杀的迷宫大钳蝎和三朵肥硕的圆盖走路菇，三个年轻人却对着狰狞的紫黑蝎壳面露绝望——米娜带着哭腔说书上写魔物血肉满是瘴毒，宁可饿晕也不敢下嘴，雷欧甚至已经心灰意冷地掏出灰铁铭牌准备回公会注销解散小队。看着那只甲壳鲜亮的大钳蝎与沾着湿润腐殖土的走路菇，深谙异世界迷宫食谱的你顿时食指大动：只要切掉蝎尾毒囊、剥去苦涩外膜，大钳蝎壳下藏着的可是比深海龙虾还要紧实鲜甜的雪白虾肉！再配上手撕走路菇菌柄、干水藻昆布与野葱在黑铁锅里咕嘟炖成一锅奶白鲜香的【大蝎子走路菇汤锅】，不仅能当场救活这支濒临解散的年轻队伍，更将埋下一段日后在各大城镇与深层迷宫屡次重逢报恩的温暖羁绊！迷宫裂隙深处吹出的微凉地底风带着泥土与苔藓气息，三个年轻人的肚子此起彼伏地发出响亮抗议，只要此刻有一口热气腾腾的铁锅浓汤下肚，这份雪中送炭的温暖便足以照亮他们往后十年的冒险旅途。",
    "sagaResonanceWhenPriorVisitedZh": "你已在二层水车屋习得矮人森西与雷蒙总厨的《百味魔物本草》刀工，处理起大钳蝎毒腺与走路菇留根切片简直行云流水！",
    "choices": [
      {
        "id": "choice_v18_03_cook_giant_scorpion_walking_shroom_hotpot",
        "approach": "CRAFT_DELIVERY",
        "isekaiPathType": "MONSTER_CUISINE_FEEDING",
        "labelZh": "【黑铁锅救援】现场解剖去毒，架锅烹调热气腾腾的【大蝎子走路菇汤锅】款待新手队",
        "shortLabelZh": "现煮鲜甜赛龙虾的大蝎子走路菇汤锅挽救晨雀小队，开启跨城与深层迷宫重逢报恩链",
        "summaryZh": "现煮鲜甜赛龙虾的大蝎子走路菇汤锅挽救晨雀小队，开启跨城与深层迷宫重逢报恩链",
        "requirements": {
          "minCookingLevel": 1,
          "acceptedDishTags": [
            "soup",
            "stew",
            "hotpot",
            "mushroom",
            "scorpion",
            "handmade_meal"
          ],
          "minDishStars": 1,
          "fallbackAllowRawIngredients": [
            "portable_camp_iron_pot_kit",
            "emerald_slime_gel",
            "moonpetal_herb"
          ]
        },
        "resolutionNarrativeZh": "你利落地斩除蝎尾毒腺、敲开坚壳取出晶莹如白玉的蝎肉段，与手撕走路菇、史莱姆晒干粉条及野蒜一同下入烧热的黑铁锅！乳白高汤翻滚出媲美奶油龙虾浓汤的霸道鲜香，米娜战战兢兢抿了一小口，下一秒眼泪直接夺眶而出，三人捧着陶碗吃得连一滴汤都不剩！重拾斗志的晨雀小队向你深深鞠躬立誓：今后无论在王都街巷还是迷宫深层重逢，晨雀必倾力报答今日一锅救命之恩！",
        "effects": {
          "prosperityDelta": 19,
          "factionDeltas": {
            "wayfarer_guild": 22,
            "border_wardens": 12
          },
          "guildGp": 85,
          "goldDelta": 160,
          "xpDelta": 420,
          "unlockedRecipes": [
            "recipe_senshi_giant_scorpion_walking_shroom_hotpot"
          ],
          "unlockRookieReunionChain": "rookie_dawn_sparrow_gratitude_chain",
          "permanentBlessing": {
            "id": "blessing_dawn_sparrow_camaraderie",
            "nameZh": "晨雀小队的守望报恩羁绊",
            "effectZh": "城镇补给与迷宫安全屋偶遇晨雀小队时获赠免费热食、火把与深层捷径情报"
          },
          "items": [
            {
              "id": "return_wing_feather_talisman",
              "nameZh": "迷宫归还风羽符",
              "count": 2
            },
            {
              "id": "monster_core_e_spore_shroom_stone",
              "nameZh": "E阶孢子走路菇魔石",
              "count": 2
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_01_golden_country_chef",
          "sagaShortId": "saga_01",
          "targetNodeId": "saga_01_node_3_mill_monster_chef",
          "flagId": "v18_event_03_dawn_sparrow_hotpot_reunion_active",
          "followUpHookId": "reunion_dawn_sparrow_deep_labyrinth_aid",
          "outcomeTone": "heartwarming_bond",
          "echoTextZh": "晨雀小队将大蝎子走路菇汤锅奉为队规圣餐，不久后他们果真晋升D阶并在迷宫二层水车屋与高城酒馆多次为你送来珍贵补给与捷径情报！"
        }
      },
      {
        "id": "choice_v18_03_survival_anatomy_lesson_d20",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "SKILL_CHECK_D20",
        "skill": "求生",
        "ability": "WIS",
        "dc": 12,
        "labelZh": "【庖丁授艺】手把手传授魔物毒腺剔除法与走路菇留根采摘三铁律",
        "shortLabelZh": "授人以鱼不如授人以渔，教会晨雀小队独立鉴别与安全料理浅层魔物食材",
        "summaryZh": "授人以鱼不如授人以渔，教会晨雀小队独立鉴别与安全料理浅层魔物食材",
        "resolutionNarrativeZh": "你借皮普的小刀现场示范如何顺节肢白线无损抽离蝎毒管，并叮嘱采集走路菇务必留下一寸菌托放归潮湿岩缝以维系迷宫生态。雷欧认真记满整整三页羊皮纸，三人亲手烤熟香甜蝎钳肉充饥后满血复活，尊称你为迷宫引路导师！",
        "failNarrativeZh": "剥壳时不小心溅出少许苦胆汁，你用清水反复漂洗后仍烤出了可口肉串，帮三个年轻人度过了断粮危机。",
        "effects": {
          "prosperityDelta": 15,
          "factionDeltas": {
            "wayfarer_guild": 18,
            "emerald_circle_druids": 10
          },
          "guildGp": 72,
          "goldDelta": 135,
          "xpDelta": 360,
          "unlockRookieReunionChain": "rookie_dawn_sparrow_gratitude_chain"
        },
        "failEffects": {
          "prosperityDelta": 7,
          "factionDeltas": {
            "wayfarer_guild": 9
          },
          "guildGp": 30,
          "goldDelta": 55,
          "xpDelta": 150
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_01_golden_country_chef",
          "sagaShortId": "saga_01",
          "targetNodeId": "saga_01_node_4_flamecap_ingredient_hunt",
          "flagId": "v18_event_03_sustainable_dungeon_foraging_taught",
          "outcomeTone": "mentorship_legacy",
          "echoTextZh": "晨雀小队严格践行的留根采菇铁律在年轻冒险者间蔚然成风，深得水车屋矮人森西赞赏。"
        }
      },
      {
        "id": "choice_v18_03_true_sight_appraise_pip_muddy_spoon",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
        "trueSightAppraisal": true,
        "skill": "奥秘",
        "ability": "INT",
        "dc": 13,
        "labelZh": "【真眼助鉴】认出皮普捡到的泥垢铜勺实为黄金乡秘宝，慷慨预付高额金币并赠粮",
        "shortLabelZh": "凭真眼避免新手将稀世遗物当废铜贱卖，公道收购并资助全队换装与热食",
        "summaryZh": "凭真眼避免新手将稀世遗物当废铜贱卖，公道收购并资助全队换装与热食",
        "resolutionNarrativeZh": "你的真眼穿透皮普腰间那柄准备当两枚铜板卖掉的泥垢餐勺——勺柄赫然刻着黄金乡王室御厨的丰饶符文！你没有占后辈便宜，当场分给他们热腾腾的行军肉脯与一百五十金镑公道预付款，换下这枚【黄金乡永盈汤勺】遗物，三个年轻人感动得热泪盈眶！",
        "failNarrativeZh": "泥垢太厚未能当场看清全部铭文，你仍慷慨赠予口粮并提醒他们去公会水晶台正规鉴定，免遭黑商盘剥。",
        "effects": {
          "prosperityDelta": 16,
          "factionDeltas": {
            "wayfarer_guild": 20
          },
          "guildGp": 80,
          "goldDelta": 120,
          "xpDelta": 390,
          "unlockRookieReunionChain": "rookie_dawn_sparrow_gratitude_chain",
          "appraisedRelicItem": {
            "id": "relic_golden_kingdom_everfull_spoon",
            "nameZh": "黄金乡永盈丰饶汤勺",
            "count": 1
          },
          "items": [
            {
              "id": "relic_golden_kingdom_everfull_spoon",
              "nameZh": "黄金乡永盈丰饶汤勺",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 7,
          "factionDeltas": {
            "wayfarer_guild": 10
          },
          "guildGp": 32,
          "goldDelta": 45,
          "xpDelta": 160
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_01_golden_country_chef",
          "sagaShortId": "saga_01",
          "targetNodeId": "saga_01_node_5_golden_country_banquet",
          "flagId": "v18_event_03_golden_spoon_fair_deal",
          "outcomeTone": "honorable_appraisal",
          "echoTextZh": "你在迷宫口公道慧眼识出黄金乡餐勺的义举令晨雀小队得以换齐精良甲胄，那柄金勺也成为连接五层黄金乡御厨雷蒙的信物。"
        }
      },
      {
        "id": "choice_v18_03_guild_mentor_charter_supply_grant",
        "approach": "GUILD_PRIVILEGE",
        "isekaiPathType": "DIPLOMATIC_ALLIANCE_PRIVILEGE",
        "minGuildRank": "E",
        "labelZh": "【前辈铭牌】签发公会《新芽守望互助单》，调拨营地热汤、归还羽符与备用圆盾",
        "shortLabelZh": "凭E阶以上前辈铭牌动用公会新芽救援基金，为晨雀小队补齐整套迷宫求生物资",
        "summaryZh": "凭E阶以上前辈铭牌动用公会新芽救援基金，为晨雀小队补齐整套迷宫求生物资",
        "resolutionNarrativeZh": "你亮出刻纹金属铭牌，依公会自治传统签发新芽守望救援单，将备用橡木盾、两枚归还风羽符与热腾腾的肉汤交到雷欧手中。晨雀三人郑重在回执背面写下誓言，正式结为你在灰星公会最忠实的后辈支援小队！",
        "effects": {
          "prosperityDelta": 17,
          "factionDeltas": {
            "wayfarer_guild": 24,
            "border_wardens": 10
          },
          "guildGp": 90,
          "goldDelta": 150,
          "xpDelta": 380,
          "unlockRookieReunionChain": "rookie_dawn_sparrow_gratitude_chain"
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_12_four_companions_campfire_hotpot_memories",
          "sagaShortId": "saga_12",
          "targetNodeId": "saga_12_node_3_sunken_inn_kitchen_reunion_diary",
          "flagId": "v18_event_03_guild_mentor_fellowship",
          "outcomeTone": "adventurer_solidarity",
          "echoTextZh": "受你资助的晨雀小队后来在迷宫四层半沉旅舍厨房的《团圆火锅手记》里写下了对你的感激，将前辈守望的火种继续传递。"
        }
      }
    ]
  },
  {
    "id": "enc_v18_04_eclipse_broken_bridge_dullahan_sword_trial",
    "slot": 24,
    "category": "OVERSKILL_ENLIGHTENMENT",
    "titleZh": "《魔王蚀日之夜：无头骑士杜拉汉的断桥试剑》",
    "subtitleZh": "绯红蚀日瘴雾笼罩古断桥，偶遇魔王军第七干部杜拉汉罗兰的三剑试炼与白百合圣誓",
    "summaryZh": "蚀日绯雾或夜幕古断桥偶遇无头骑士杜拉汉，可正面接下三剑考验或以白百合银马刺唤醒记忆",
    "briefZh": "蚀日断桥偶遇魔王军第七干部杜拉汉，可接三剑试炼或出示白百合马刺唤醒记忆",
    "settlementId": "anchor_sunken_abbey",
    "beaconArchetype": "dullahan_eclipse_lily_sword_stone",
    "arenaArchetypeId": "eclipse_broken_bridge_dullahan",
    "bossBodyScaleClass": "large_elite",
    "terrainCausalDomain": "undead_black_marsh",
    "isHostileEncounter": true,
    "hostileFactionId": "undead_sunken_bell_legion",
    "defaultActiveOnBoot": false,
    "worldPos": {
      "x": -315.0,
      "y": 4.9,
      "z": 265.0
    },
    "recommendedLevel": 6,
    "requiresFlyingMount": false,
    "seasonRequirement": null,
    "preferredWeatherIds": [
      "eclipse_crimson_miasma",
      "dense_valley_spirit_fog"
    ],
    "preferredNightHours": [
      19,
      5
    ],
    "weatherSpawnWeightMultiplier": 5.2,
    "sagaShortId": "saga_06",
    "sagaThreadId": "saga_06_dullahan_seventh_general_oath",
    "sagaTargetNodeId": "saga_06_node_4_dullahan_miasma_purification",
    "earthlingActorsZh": [
      "魔王军第七干部 无头骑士杜拉汉（昔日沉钟圣骑士长 罗兰）",
      "披甲冥炎梦魇战马 霜百合"
    ],
    "openingNarrativeZh": "当诡谲的绯红蚀日瘴雾吞没夜空，横跨黑沼暗河的百年哥特石拱断桥四周万籁俱寂，连蛙鸣都被沉重的威压冻结。断桥中段的残破方尖碑下，一骑高达丈二的黑曜重甲战马静立于绯雾中心，马蹄踏着幽蓝冥火却不发出一丝声响。马背上的高大骑士空无头颅，唯有领口翻涌着苍青色魂焰，左臂挽着一面被利爪撕裂纹章的旧银盾，右手则将一柄门板宽的符文双手重剑深深拄入桥心拱顶石！低沉沙哑的金属共鸣音直接在你脑海中响起：吾乃魔王军第七席干部杜拉汉……凡夜渡此桥之持剑者，须接吾三剑而不退，否则止步！作为轻小说异世界里最具压迫感的高位魔族干部，他的剑压令整座古石桥都在微微震颤；然而你却敏锐地察觉到一丝温柔的违和——他身后断桥方向正通往毫无防备的沉钟修道院流民营，而桥头石栏下横七竖八倒着的，全是被他一剑枭首的裂冠食尸鬼与狂暴尸潮！这位失却头颅与生前姓名的魔王干部，竟在蚀日魔素最狂暴的夜晚本能地替修道院把守门户，连那匹梦魇战马脚踝上都扣着半枚磨损的白百合旧马刺！堂堂正正拔刃接下他倾尽剑道极意的三剑试炼，或是出示白百合银马刺唤醒百年前圣骑士团长罗兰的记忆，皆在今夜断桥一决！桥下暗河翻涌着如墨水波，蚀日红光映在杜拉汉满是百年战痕的黑曜胸甲上，那股既孤高冷冽又隐含悲悯的剑士气场，令这场断桥夜遇宛如跨越百年光阴的骑士叙事诗重现人间。",
    "sagaResonanceWhenPriorVisitedZh": "你已在荒冢与沉钟修道院收集过白百合银马刺与《雨夜守钟血誓》，一眼便认出眼前令人闻风丧胆的魔王第七干部正是百年前殉职的圣骑士长罗兰！",
    "choices": [
      {
        "id": "choice_v18_04_withstand_three_strikes_sword_trial",
        "approach": "MARTIAL_TACTICAL",
        "isekaiPathType": "MARTIAL_TACTICAL",
        "labelZh": "【断桥接三剑】横刃立于拱桥石心，堂堂正正接下杜拉汉倾力劈出的冥炎三绝剑",
        "shortLabelZh": "以纯粹武勇正面格挡第七干部三记重剑试炼，赢取骑士敬礼与口传剑技顿悟",
        "summaryZh": "以纯粹武勇正面格挡第七干部三记重剑试炼，赢取骑士敬礼与口传剑技顿悟",
        "resolutionNarrativeZh": "第一剑势若奔雷震碎桥面寒霜，你沉腰卸力寸步未退；第二剑诡若蚀日回旋，你旋刃贴脊擦出漫天金火；第三剑倾注百年孤寂直劈中宫，你怒喝一声以剑脊硬撼，澄澈剑鸣竟将萦绕他领口的绯红魔瘴震散三尺！杜拉汉收剑入鞘，单手抚胸向你行了一记唯有古代圣骑士才懂的崇高剑礼，掷下一枚S阶冥炎核与秘剑心得后策马隐入夜雾！",
        "effects": {
          "prosperityDelta": 24,
          "unlockOverskillId": "overskill_castle_of_stone",
          "factionDeltas": {
            "sunken_bell_abbey": 22,
            "border_wardens": 20,
            "undead_sunken_bell_legion": -24
          },
          "guildGp": 135,
          "goldDelta": 380,
          "xpDelta": 760,
          "items": [
            {
              "id": "monster_core_s_dullahan_nether_core",
              "nameZh": "S阶无头骑士冥炎核",
              "count": 1
            },
            {
              "id": "unappraised_relic_rusted_broken_holy_blade",
              "nameZh": "锈蚀断裂的圣剑残片（未鉴定遗物）",
              "count": 1
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_06_dullahan_seventh_general_oath",
          "sagaShortId": "saga_06",
          "targetNodeId": "saga_06_node_4_dullahan_miasma_purification",
          "flagId": "v18_event_04_dullahan_three_strikes_passed",
          "outcomeTone": "chivalric_recognition",
          "echoTextZh": "断桥三剑的清越交锋震散了魔王蚀日瘴气的精神侵蚀，杜拉汉终于记起自己并非魔王爪牙，而是守桥人。"
        }
      },
      {
        "id": "choice_v18_04_present_silver_lily_spur_awaken_roland",
        "approach": "CRAFT_DELIVERY",
        "isekaiPathType": "MONSTER_CUISINE_FEEDING",
        "labelZh": "【出示白百合银马刺】奉上白百合银马刺与修道院净魂圣盐，呼唤圣骑士长罗兰真名",
        "shortLabelZh": "以百年前的故物与圣盐净化蚀日魔咒，彻底唤醒圣骑士罗兰的守护记忆",
        "summaryZh": "以百年前的故物与圣盐净化蚀日魔咒，彻底唤醒圣骑士罗兰的守护记忆",
        "requirements": {
          "acceptedItemsOrTradeNotes": [
            "holy_purification_salt",
            "silver_lily_paladin_spur",
            "relic_sealed_hero_holy_sword_dawn_fragment"
          ],
          "minCookingLevel": 1,
          "acceptedDishTags": [
            "herb",
            "soup",
            "tea",
            "handmade_meal"
          ],
          "minDishStars": 1,
          "fallbackAllowRawIngredients": [
            "holy_purification_salt",
            "moonpetal_herb"
          ]
        },
        "resolutionNarrativeZh": "你收起兵刃缓步上前，将擦拭如新的白百合银马刺与一撮修道院净魂圣盐轻轻放在桥心石碑上：罗兰团长，沉钟修道院的孩子们都已经平安长大了，你的守夜任务完成了！梦魇战马发出一声温柔嘶鸣，杜拉汉领口的苍蓝冥火瞬间化作温暖圣洁的银白光辉！无头骑士颤抖着单膝跪地，将佩剑旁守护百年的破晓圣剑残片与契约徽记托付于你，立誓在终战之日必率英灵骑队为你开道！",
        "effects": {
          "prosperityDelta": 28,
          "restoreShops": true,
          "factionDeltas": {
            "sunken_bell_abbey": 32,
            "silver_dawn_inquisition": 16,
            "emerald_circle_druids": 14,
            "cinder_crown_cabal": -28
          },
          "guildGp": 150,
          "goldDelta": 410,
          "xpDelta": 820,
          "permanentBlessing": {
            "id": "blessing_roland_lily_vigil_oath",
            "nameZh": "白百合圣骑士罗兰的守夜誓约",
            "effectZh": "夜间与蚀日天象下全队暗影抗性提升，对亡灵与魔族干部豁免检定获 +2 加值"
          },
          "items": [
            {
              "id": "relic_sealed_hero_holy_sword_dawn_fragment",
              "nameZh": "封印勇者破晓圣剑残片",
              "count": 1
            },
            {
              "id": "monster_core_s_dullahan_nether_core",
              "nameZh": "S阶无头骑士冥炎核",
              "count": 1
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_06_dullahan_seventh_general_oath",
          "sagaShortId": "saga_06",
          "targetNodeId": "saga_06_node_5_sacred_sword_pedestal_rest",
          "flagId": "v18_event_04_roland_memory_fully_awakened",
          "outcomeTone": "redemptive_awakening",
          "echoTextZh": "白百合银马刺的清脆轻响唤醒了圣骑士长罗兰尘封百年的圣名，魔王军第七干部的枷锁自此崩解，沉钟圣剑台迎来了久违的晨曦。"
        }
      },
      {
        "id": "choice_v18_04_true_sight_sever_miasma_gorget_curse",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
        "trueSightAppraisal": true,
        "skill": "奥秘",
        "ability": "INT",
        "dc": 15,
        "labelZh": "【真眼破咒】看穿黑铠领口内侧的逆向傀儡咒印，一指击碎魔王军支配魔纹",
        "shortLabelZh": "凭真眼洞悉黑铠颈环的蚀日拘魂锁节点，不伤英魂本源解除暴走隐患",
        "summaryZh": "凭真眼洞悉黑铠颈环的蚀日拘魂锁节点，不伤英魂本源解除暴走隐患",
        "resolutionNarrativeZh": "在真眼灵视下，你清晰看见杜拉汉护颈甲内侧刻着一道排斥魔王支配的修道院反制圣印，只是被蚀日红雾阻塞了回路！你欺身突进剑尖轻挑黑晶锁扣，咔嚓一声脆响，纠缠他百年的绯红傀儡丝线应声寸断！恢复清明的无头骑士向你颔首致意，留下珍藏的魔王军黑铁指环遗物作为谢礼！",
        "failNarrativeZh": "杜拉汉本能挥剑封挡令你未能一击挑碎锁扣，但剑气仍削弱了傀儡魔纹，他收剑让开了过桥通道。",
        "effects": {
          "prosperityDelta": 23,
          "factionDeltas": {
            "sunken_bell_abbey": 24,
            "starfall_arcanists": 18,
            "cinder_crown_cabal": -24
          },
          "guildGp": 130,
          "goldDelta": 350,
          "xpDelta": 740,
          "appraisedRelicItem": {
            "id": "relic_demon_general_seventh_hellfire_ring",
            "nameZh": "魔王军第七干部冥炎戒",
            "count": 1
          },
          "items": [
            {
              "id": "relic_demon_general_seventh_hellfire_ring",
              "nameZh": "魔王军第七干部冥炎戒",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 10,
          "factionDeltas": {
            "sunken_bell_abbey": 12
          },
          "guildGp": 52,
          "goldDelta": 140,
          "xpDelta": 310
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_06_dullahan_seventh_general_oath",
          "sagaShortId": "saga_06",
          "targetNodeId": "saga_06_node_3_sunken_vestry_blood_vow",
          "flagId": "v18_event_04_miasma_tether_severed",
          "outcomeTone": "arcane_liberation",
          "echoTextZh": "颈环支配咒印被破除后，杜拉汉赠出的第七干部黑铁戒证实了他当年卧底斩断魔渊裂隙的悲壮誓言。"
        }
      },
      {
        "id": "choice_v18_04_chant_sunken_abbey_rainy_vigil_litany",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "SKILL_CHECK_D20",
        "skill": "宗教",
        "ability": "WIS",
        "dc": 15,
        "labelZh": "【守夜圣咏】咏唱沉钟修道院失传的《雨夜守钟安魂赞歌》平息冥火战马",
        "shortLabelZh": "以百年前的修道院晚祷圣歌共鸣无头骑士残存信仰，化干戈为盟誓",
        "summaryZh": "以百年前的修道院晚祷圣歌共鸣无头骑士残存信仰，化干戈为盟誓",
        "resolutionNarrativeZh": "你在绯红夜雾中轻声诵出沉钟修道院古老的雨夜晚祷词，狂躁刨蹄的梦魇战马顿时安静垂首，杜拉汉握剑的铁手微微颤抖，主动拔起双手重剑退至桥栏一侧，目送你们平安渡河并留下一袋纯净冥晶！",
        "failNarrativeZh": "古语尾音略有生疏，但熟悉的圣咏节拍仍令无头骑士收起了杀意，默许你的队伍从断桥通行。",
        "effects": {
          "prosperityDelta": 20,
          "factionDeltas": {
            "sunken_bell_abbey": 26,
            "emerald_circle_druids": 10
          },
          "guildGp": 118,
          "goldDelta": 310,
          "xpDelta": 690
        },
        "failEffects": {
          "prosperityDelta": 9,
          "factionDeltas": {
            "sunken_bell_abbey": 11
          },
          "guildGp": 48,
          "goldDelta": 120,
          "xpDelta": 280
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_06_dullahan_seventh_general_oath",
          "sagaShortId": "saga_06",
          "targetNodeId": "saga_06_node_1_abbey_rainy_vigil_rumor",
          "flagId": "v18_event_04_vigil_hymn_sung",
          "outcomeTone": "solemn_peace",
          "echoTextZh": "断桥夜雾中重响的《雨夜守钟赞歌》被晨起采药的修士听见，修道院上下终于确信那位雨夜黑骑正是守护他们的故人。"
        }
      }
    ]
  },
  {
    "id": "enc_v18_05_blizzard_pass_almiraj_snowball_rescue",
    "slot": 25,
    "category": "ADVENTURER_CAMARADERIE",
    "titleZh": "《暴风雪垭口的金角信使：一角兔“雪团”求救引路》",
    "subtitleZh": "金角一角兔雪团顶风咬住你的披风求援，引路掘开雪崩岩缝营救受困双峰驼商队",
    "summaryZh": "北境雪山口偶遇金角一角兔雪团求救，跟随其引路可在雪崩岩缝救出受困双峰驼商队",
    "briefZh": "跟随求救的金角一角兔雪团，在雪崩岩缝中救出受困双峰驼商队",
    "settlementId": "settlement_frostpine_outpost",
    "beaconArchetype": "almiraj_snowball_blizzard_cairn",
    "arenaArchetypeId": "alpine_blizzard_mammoth_shrine",
    "bossBodyScaleClass": "large_elite",
    "terrainCausalDomain": "alpine_snow_pass",
    "defaultActiveOnBoot": false,
    "worldPos": {
      "x": -185.0,
      "y": 34.5,
      "z": -645.0
    },
    "recommendedLevel": 5,
    "requiresFlyingMount": false,
    "seasonRequirement": null,
    "preferredWeatherIds": [
      "howling_alpine_blizzard",
      "winter_snowfall_flurry"
    ],
    "weatherSpawnWeightMultiplier": 4.6,
    "sagaShortId": "saga_08",
    "sagaThreadId": "saga_08_almiraj_courier_camel_blizzard_rescue",
    "sagaTargetNodeId": "saga_08_node_4_blizzard_yeti_shaft_rescue",
    "earthlingActorsZh": [
      "金角一角兔信使 雪团",
      "受困雪崩岩缝的敕勒驼帮领队 铁木尔",
      "三头耐寒双峰行商驮驼"
    ],
    "openingNarrativeZh": "极北云裂雪山口狂风呼啸，鹅毛大雪将天地搅成一片白茫茫的冰晶迷雾，连十步外的指路石堆都已被新雪掩去大半。就在你们顶风踏雪行至垭口背风崖下时，一团毛茸茸的雪白小影子突然从积雪堆里窜出，啪嗒一下抱住了你的皮靴！低头一看，竟是一只浑身绒毛圆滚如雪球、额头正中长着一根三寸螺旋暖金独角的异世界奇幻灵兽——一角兔！小家伙脖颈上系着一截敕勒双峰驼帮特有的红毡邮递小铜铃，冻得粉红的三瓣嘴死死咬住你的斗篷下摆往东侧冰崖拖拽，额顶金角不断闪烁出急促的琥珀微光，黑曜石般的大眼睛里满是焦急泪花。顺着一角兔雪团手指——或者说兔爪连蹦带跳指引的方向望去，百步外的狭窄岩缝刚发生过一场小型雪崩，厚重雪墙下方隐约传出双峰行商驮驼低沉悠长的铜铃共鸣声与商队领队微弱的敲击岩壁求救声！更危险的是，雪坡高处已有两头嗅到活人气息的雪山霜骸雪怪正踩着冰棱悄然逼近岩缝。跟随雪团的金角热感灵光掘开透气雪道救人救驼、架锅熬煮姜椒魔物浓汤驱散失温症，还是先拔剑驱逐雪怪并点燃公会救援烽火？一角兔雪团见你停步端详，急得直立起毛茸茸的后腿在雪地里转了个圈，额顶螺旋金角洒下一串温暖晶莹的光粒，那双通人性的黑亮眼眸里写满了唯有异世界灵兽才有的赤诚与信赖。",
    "sagaResonanceWhenPriorVisitedZh": "你早在高原驼队与冰封木屋炭笔日记里认识了这只名叫雪团的传奇金角一角兔信使，轻唤一声它的名字，小家伙立刻亲昵地跳上你的肩头指路！",
    "choices": [
      {
        "id": "choice_v18_05_follow_almiraj_horn_excavate_crevasse",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "SKILL_CHECK_D20",
        "skill": "求生",
        "ability": "WIS",
        "dc": 14,
        "labelZh": "【金角寻脉】循一角兔雪团金角热感微光支撑木梁，零塌方掘开岩缝救出双峰驼队",
        "shortLabelZh": "配合一角兔雪团精准定位空腔，用松木撑杆稳住雪拱将人驼全数平安救出",
        "summaryZh": "配合一角兔雪团精准定位空腔，用松木撑杆稳住雪拱将人驼全数平安救出",
        "resolutionNarrativeZh": "雪团跳上雪坡用金角点出雪层最薄且避开二次滑坡的通风口，你迅速砍下霜松木打入三角支撑梁，仅用一刻钟便挖通冰道！领队铁木尔与三头用体温护住商客的双峰驮驼安然脱困，雪团开心地在你掌心蹭了蹭金角，铁木尔当场将珍贵的双峰驼绒空间鞍袋与驼帮谢礼双手奉上！",
        "failNarrativeZh": "侧壁浮雪滑落少许耽搁了工夫，但在雪团金角指引下你仍成功拉出了受困众人，仅遗落了几捆普通柴草。",
        "effects": {
          "prosperityDelta": 22,
          "factionDeltas": {
            "neutral_steppe_nomad_khanate": 28,
            "border_wardens": 18,
            "wayfarer_guild": 16
          },
          "guildGp": 108,
          "goldDelta": 290,
          "xpDelta": 580,
          "items": [
            {
              "id": "spatial_storage_pouch_tier2",
              "nameZh": "二阶秘银次元收纳袋（+130kg）",
              "count": 1
            },
            {
              "id": "scroll_isekai_familiar_slime_pact",
              "nameZh": "异界秘卷：随行魔宠契约书",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 10,
          "factionDeltas": {
            "neutral_steppe_nomad_khanate": 14,
            "border_wardens": 8
          },
          "guildGp": 45,
          "goldDelta": 115,
          "xpDelta": 240
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_08_almiraj_courier_camel_blizzard_rescue",
          "sagaShortId": "saga_08",
          "targetNodeId": "saga_08_node_4_blizzard_yeti_shaft_rescue",
          "flagId": "v18_event_05_snowball_camel_caravan_rescued",
          "outcomeTone": "heroic_rescue",
          "echoTextZh": "金角一角兔雪团引路救出整支双峰驼商队的奇迹传遍北境驿站，直接推动了四国与敕勒汗国跨陆暴雪驼邮盟约的缔结。"
        }
      },
      {
        "id": "choice_v18_05_cook_ginger_pepper_monster_bone_broth",
        "approach": "CRAFT_DELIVERY",
        "isekaiPathType": "MONSTER_CUISINE_FEEDING",
        "labelZh": "【铁锅驱寒】掘通雪洞后现煮姜椒火蜥蜴魔物浓汤，抢救重度失温商客与一角兔",
        "shortLabelZh": "在岩缝避风穴架起黑铁锅熬制滚烫姜辣浓汤，并喂给功臣雪团爽脆胡萝卜",
        "summaryZh": "在岩缝避风穴架起黑铁锅熬制滚烫姜辣浓汤，并喂给功臣雪团爽脆胡萝卜",
        "requirements": {
          "minCookingLevel": 1,
          "acceptedDishTags": [
            "soup",
            "stew",
            "broth",
            "spicy",
            "meat",
            "handmade_meal"
          ],
          "minDishStars": 1,
          "fallbackAllowRawIngredients": [
            "portable_camp_iron_pot_kit",
            "highland_honey"
          ]
        },
        "resolutionNarrativeZh": "破开雪墙后，你在岩洞口架起防风黑铁锅，将干姜、红椒与高热量魔物骨髓炖成沸腾浓汤灌入冻僵商客口中，又拿甜脆胡萝卜片犒劳立下头功的小一角兔雪团！热汤下肚众人瞬间恢复血色，连双峰驮驼都精神抖擞地站起身来，雪团更送给你一撮能抵御严寒的蜕换金角绒毛！",
        "effects": {
          "prosperityDelta": 21,
          "factionDeltas": {
            "neutral_steppe_nomad_khanate": 26,
            "wayfarer_guild": 18
          },
          "guildGp": 102,
          "goldDelta": 265,
          "xpDelta": 560,
          "permanentBlessing": {
            "id": "blessing_almiraj_snowball_warmth",
            "nameZh": "金角一角兔雪团的暖冬赐福",
            "effectZh": "暴风雪与极寒地形下行军移速不受减损，寒冷伤害豁免永久 +2"
          }
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_08_almiraj_courier_camel_blizzard_rescue",
          "sagaShortId": "saga_08",
          "targetNodeId": "saga_08_node_5_transcontinental_camel_post_pact",
          "flagId": "v18_event_05_snowball_fed_and_blessed",
          "outcomeTone": "warm_camaraderie",
          "echoTextZh": "吃饱甜胡萝卜的一角兔雪团从此认准了你的气味，每逢你途经北境雪山口总会蹦跳出来替你探明安全雪道。"
        }
      },
      {
        "id": "choice_v18_05_slay_prowling_frostbone_yetis",
        "approach": "MARTIAL_TACTICAL",
        "isekaiPathType": "MARTIAL_TACTICAL",
        "labelZh": "【迎击雪怪】先发制人斩退窥伺岩缝的霜骸雪怪猎群，护送双峰驼队下山",
        "shortLabelZh": "拔剑突袭高处埋伏的雪山掠食兽，夺取冰霜魔核并肃清下山驿道",
        "summaryZh": "拔剑突袭高处埋伏的雪山掠食兽，夺取冰霜魔核并肃清下山驿道",
        "resolutionNarrativeZh": "你顺着雪团竖耳警示的方位跃上冰脊，趁两头霜骸雪怪正欲推落巨石封死岩缝之际雷霆出剑斩断其臂爪！肃清外围威胁后，你与巡山卫合力拉出铁木尔的双峰驼队，一路护送全员平安抵达霜松前哨！",
        "effects": {
          "prosperityDelta": 19,
          "factionDeltas": {
            "border_wardens": 24,
            "neutral_steppe_nomad_khanate": 20,
            "frostbone_titan_cult": -22
          },
          "guildGp": 98,
          "goldDelta": 285,
          "xpDelta": 570,
          "items": [
            {
              "id": "monster_core_d_crimson_fang_core",
              "nameZh": "D阶赤牙凶兽魔核",
              "count": 3
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_08_almiraj_courier_camel_blizzard_rescue",
          "sagaShortId": "saga_08",
          "targetNodeId": "saga_08_node_2_pass_camel_low_bell_relay",
          "flagId": "v18_event_05_pass_yetis_cleared",
          "outcomeTone": "valiant_escort",
          "echoTextZh": "云裂雪山口的雪怪隐患被彻底拔除，双峰驼低音铜铃与一角兔信使的接力邮路自此畅通无阻。"
        }
      },
      {
        "id": "choice_v18_05_true_sight_avalanche_mailbag_appraisal",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
        "trueSightAppraisal": true,
        "skill": "察觉",
        "ability": "WIS",
        "dc": 13,
        "labelZh": "【真眼寻铃】穿透三尺积雪锁定双峰驼铜铃共振腔与丢失的加急外交邮袋",
        "shortLabelZh": "凭真眼透视雪层结构救出驼队，并找回埋在冰缝里的四国冬储良种邮包",
        "summaryZh": "凭真眼透视雪层结构救出驼队，并找回埋在冰缝里的四国冬储良种邮包",
        "resolutionNarrativeZh": "你开启真眼穿透厚重雪层，不仅瞬间标出三头双峰驮驼所在的温暖气穴，还顺带从深处冰缝里钩出了铁木尔以为早已遗失的加急外交火漆邮袋！人驼货三全的奇迹令铁木尔感激涕零，重金酬谢并赠予你一枚古战场蒙尘遗物！",
        "failNarrativeZh": "暴雪反光干扰了深层视线，但你依然借助雪团的金角共鸣及时挖出了受困人员与主驮驼。",
        "effects": {
          "prosperityDelta": 20,
          "factionDeltas": {
            "neutral_steppe_nomad_khanate": 24,
            "wayfarer_guild": 20
          },
          "guildGp": 104,
          "goldDelta": 310,
          "xpDelta": 550,
          "items": [
            {
              "id": "unappraised_relic_petrified_feather_cloak",
              "nameZh": "石化的羽织残片（未鉴定遗物）",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 9,
          "factionDeltas": {
            "neutral_steppe_nomad_khanate": 12
          },
          "guildGp": 42,
          "goldDelta": 110,
          "xpDelta": 230
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_08_almiraj_courier_camel_blizzard_rescue",
          "sagaShortId": "saga_08",
          "targetNodeId": "saga_08_node_3_icebound_cabin_charcoal_diary",
          "flagId": "v18_event_05_lost_diplomatic_mailbag_recovered",
          "outcomeTone": "precision_salvage",
          "echoTextZh": "找回的加急邮袋内正夹着老邮差在冰封木屋写下的炭笔平安信，令山脚苦候音讯的家眷喜极而泣。"
        }
      }
    ]
  },
  {
    "id": "enc_v18_06_owl_peddler_dusty_blindbox_auction",
    "slot": 26,
    "category": "ROUND_TABLE_CONTRACT",
    "titleZh": "《异界行商夜枭的蒙尘盲盒拍卖会》",
    "subtitleZh": "迷宫地下游商夜枭席德支起紫篷夜摊，凭【真眼鉴定】从一堆锈铁中底价淘出穿越者遗物",
    "summaryZh": "十字古道旁偶遇异界游商夜枭席德的蒙尘盲盒夜拍会，可凭真眼从锈铁堆中淘出穿越者秘宝",
    "briefZh": "偶遇游商夜枭的蒙尘盲盒拍卖会，可凭真眼鉴定低价淘出异界穿越者遗物",
    "settlementId": "anchor_high_town",
    "beaconArchetype": "owl_peddler_blindbox_counter",
    "arenaArchetypeId": "owl_peddler_blindbox_bazaar",
    "bossBodyScaleClass": "humanoid_party",
    "terrainCausalDomain": "alluvial_aqueduct_plain",
    "defaultActiveOnBoot": true,
    "worldPos": {
      "x": 352.0,
      "y": 7.0,
      "z": -42.0
    },
    "recommendedLevel": 3,
    "requiresFlyingMount": false,
    "seasonRequirement": null,
    "sagaShortId": "saga_02",
    "sagaThreadId": "saga_02_otherworlder_hoshino_pocketwatch",
    "sagaTargetNodeId": "saga_02_node_3_guild_pocketwatch",
    "earthlingActorsZh": [
      "迷宫地下游商「夜枭」席德",
      "眼高于顶的古董掮客 贾斯帕",
      "围观竞价的各路寻宝冒险者"
    ],
    "openingNarrativeZh": "暮色四合的十字古道石坪边缘，一顶挂着幽紫琉璃风灯的奇特尖顶布篷不知何时悄然支起。戴着黄铜夜枭半脸面具、身披缀满暗袋鸦羽大衣的迷宫地下游商席德，正用一根白骨小槌轻轻敲响天鹅绒展台上的铜铃：诸位路过的慧眼客官，今夜只拍十二只刚从迷宫四层暗河淤泥里捞上来的原封盲盒——不论开出神代秘宝还是烂铁破勺，落槌概不退换！围在摊前的王都古董掮客贾斯帕立刻举牌哄抢中央那几只擦得金光闪闪、镶着廉价红玻璃的镀铜高脚杯，竞价转眼飙上了两百金镑；而在绒布最不起眼的左下角，却冷冷清清地堆着三件裹满绿锈与干涸河泥的破烂铁器：一只停摆的扁圆黄铜小匣、一枚刻痕古怪的黑铁窄戒，以及一只满是裂纹的旧八音盒，起拍价统共只要区区二十五枚金币，连贾斯帕的跟班都嫌脏不愿多看一眼！然而当你走近摊位三步之内，腰间的真眼单镜与怀中魔石竟同时泛起一阵轻微的异界波长颤鸣——那只扁圆黄铜匣盖背面被铜绿覆盖的凹痕，分明是用现代罗马字与日文假名缩写刻下的星野二字与精密秒针齿轮！不动声色地开启真眼底价捡漏淘走穿越者先驱遗物、施展话术声东击西智取全套真货，还是用迷宫热食与魔石换取夜枭的黑市贵宾签？紫篷四周悬挂的骨制风铃在夜风中发出清脆轻响，各怀心思的竞拍者们盯着鎏金假货争得面红耳赤，唯独那堆蒙尘锈铁在角落里静静散发着只有同乡旅人与真眼行家才能读懂的岁月微光。",
    "sagaResonanceWhenPriorVisitedZh": "你此前已在观星台或路畔六芒古阵追寻过异界先驱星野的足迹，一眼便认出那只蒙尘扁圆铜匣正是星野遗落在深层暗河的星轨怀表！",
    "choices": [
      {
        "id": "choice_v18_06_true_sight_snipe_isekai_pocketwatch_scrap",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
        "trueSightAppraisal": true,
        "skill": "奥秘",
        "ability": "INT",
        "dc": 13,
        "labelZh": "【真眼捡漏】不动声色开启真眼锁定假名铭文，以二十五金底价淘走星野怀表与遗物",
        "shortLabelZh": "看穿镀金假货，底价包圆角落锈铁堆，当场洗净开出异界旅人星轨怀表等真秘宝",
        "summaryZh": "看穿镀金假货，底价包圆角落锈铁堆，当场洗净开出异界旅人星轨怀表等真秘宝",
        "resolutionNarrativeZh": "你故意打了个哈欠随手抛下二十五枚金币买走角落那堆无人问津的锈铁，待夜枭席德落槌定音后，你滴上两滴史莱姆溶脂净油轻轻一擦——铜绿褪尽，露出璀璨星蓝宝石轴承的【异界旅人星轨怀表】与清脆流淌故乡摇篮曲的水晶八音盒！贾斯帕捧着掉漆的假铜杯目瞪口呆，夜枭席德则在面具下发出赞赏低笑，额外附赠你一卷真眼鉴定秘典！",
        "failNarrativeZh": "你的目光在铜匣上多停了一瞬被夜枭察觉小幅提价，但你仍以实惠价格成功拿下了那只珍贵的蒙尘怀表。",
        "effects": {
          "prosperityDelta": 17,
          "factionDeltas": {
            "wayfarer_guild": 18,
            "starfall_arcanists": 18
          },
          "guildGp": 92,
          "goldDelta": 220,
          "xpDelta": 480,
          "appraisedRelicItem": {
            "id": "relic_isekai_traveler_star_pocketwatch",
            "nameZh": "异界旅人「星野」星轨怀表",
            "count": 1
          },
          "items": [
            {
              "id": "relic_isekai_traveler_star_pocketwatch",
              "nameZh": "异界旅人「星野」星轨怀表",
              "count": 1
            },
            {
              "id": "relic_isekai_hometown_lullaby_musicbox",
              "nameZh": "异界故乡摇篮曲水晶八音盒",
              "count": 1
            },
            {
              "id": "scroll_isekai_true_sight_appraisal_tome",
              "nameZh": "异界秘卷：真眼鉴定进阶手札",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 8,
          "factionDeltas": {
            "starfall_arcanists": 10
          },
          "guildGp": 38,
          "goldDelta": 75,
          "xpDelta": 210,
          "items": [
            {
              "id": "unappraised_relic_mossy_pocketwatch",
              "nameZh": "覆苔的黄铜怀表（未鉴定遗物）",
              "count": 1
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_02_otherworlder_hoshino_pocketwatch",
          "sagaShortId": "saga_02",
          "targetNodeId": "saga_02_node_3_guild_pocketwatch",
          "flagId": "v18_event_06_hoshino_pocketwatch_sniped",
          "outcomeTone": "master_appraiser_jackpot",
          "echoTextZh": "从夜枭盲盒摊底价淘出的星野星轨怀表重新走动起来，表盖内侧夹着的微缩星图直指沉没尖塔的异界归途真相。"
        }
      },
      {
        "id": "choice_v18_06_bluff_decoy_bidding_gambit",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "SKILL_CHECK_D20",
        "skill": "欺瞒",
        "ability": "CHA",
        "dc": 14,
        "labelZh": "【声东击西】佯装狂热哄抬镀金假杯榨干掮客钱袋，再零竞争横扫三只深层真盲盒",
        "shortLabelZh": "用精湛演技诱使傲慢古董商高价接盘赝品，自己轻松收割压轴迷宫遗物匣",
        "summaryZh": "用精湛演技诱使傲慢古董商高价接盘赝品，自己轻松收割压轴迷宫遗物匣",
        "resolutionNarrativeZh": "你故作激动地对那只镀金假酒杯连喊三次高价，好胜心切的贾斯帕果然中计倾尽全部现银抢下赝品！等压轴的三只深层真盲盒登场时全场已无人能与你竞价，你以起拍底价连收三匣秘宝，看得夜枭席德抚掌轻叹后生可畏！",
        "failNarrativeZh": "贾斯帕中途犹豫收手害你差点接盘假杯，好在你及时撤牌转购了角落的两只真遗物小盒。",
        "effects": {
          "prosperityDelta": 15,
          "factionDeltas": {
            "wayfarer_guild": 16,
            "neutral_free_caravan_harbor_league": 14
          },
          "guildGp": 84,
          "goldDelta": 265,
          "xpDelta": 440,
          "items": [
            {
              "id": "unappraised_relic_mossy_pocketwatch",
              "nameZh": "覆苔的黄铜怀表（未鉴定遗物）",
              "count": 1
            },
            {
              "id": "unappraised_relic_kana_blackiron_ring",
              "nameZh": "刻有假名的黑铁指环（未鉴定遗物）",
              "count": 1
            },
            {
              "id": "appraisal_monocle_lens",
              "nameZh": "真眼鉴定师水晶单镜",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 6,
          "factionDeltas": {
            "wayfarer_guild": 8
          },
          "guildGp": 34,
          "goldDelta": 85,
          "xpDelta": 180
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_02_otherworlder_hoshino_pocketwatch",
          "sagaShortId": "saga_02",
          "targetNodeId": "saga_02_node_4_chrono_hound_appraisal",
          "flagId": "v18_event_06_blindbox_auction_outsmarted",
          "outcomeTone": "merchant_wit",
          "echoTextZh": "夜拍会上智取的蒙尘盲盒开出了刻有异界文字的旧物，引得星陨观星议会学者纷纷前来请教。"
        }
      },
      {
        "id": "choice_v18_06_share_dungeon_supper_with_night_owl",
        "approach": "CRAFT_DELIVERY",
        "isekaiPathType": "MONSTER_CUISINE_FEEDING",
        "labelZh": "【夜宵结交】收摊后请夜枭席德品尝滚烫迷宫熏肉汤，换取黑市贵宾通牒与扩容针法",
        "shortLabelZh": "以暖胃手作夜宵打动常年独行地底的神秘游商，解锁地下游商长期专属折扣",
        "summaryZh": "以暖胃手作夜宵打动常年独行地底的神秘游商，解锁地下游商长期专属折扣",
        "requirements": {
          "minCookingLevel": 1,
          "acceptedDishTags": [
            "soup",
            "stew",
            "meat",
            "tea",
            "handmade_meal"
          ],
          "minDishStars": 1,
          "fallbackAllowRawIngredients": [
            "portable_camp_iron_pot_kit",
            "monster_core_d_crimson_fang_core"
          ]
        },
        "resolutionNarrativeZh": "待喧闹散去，你端出一碗热气袅袅的香草熏肉浓汤递到紫篷下。常年在阴冷迷宫独行的席德微微一怔，掀起半边夜枭面具饮尽热汤，感慨已十年未尝过不带算计的热饭，当即赠你一枚黑市贵宾木签与次元扩容缝纫秘卷！",
        "effects": {
          "prosperityDelta": 16,
          "factionDeltas": {
            "wayfarer_guild": 16,
            "neutral_clockwork_relic_expedition": 14
          },
          "guildGp": 86,
          "goldDelta": 195,
          "xpDelta": 450,
          "items": [
            {
              "id": "scroll_isekai_black_market_vip_writ",
              "nameZh": "异界秘卷：夜枭地下游商贵宾通牒",
              "count": 1
            },
            {
              "id": "scroll_isekai_spatial_expansion_stitch",
              "nameZh": "异界秘卷：次元袋扩容缝纫术（+25kg）",
              "count": 1
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_02_otherworlder_hoshino_pocketwatch",
          "sagaShortId": "saga_02",
          "targetNodeId": "saga_02_node_3_guild_pocketwatch",
          "flagId": "v18_event_06_owl_peddler_befriended",
          "outcomeTone": "underworld_friendship",
          "echoTextZh": "夜枭席德记下了你那碗热汤的人情，特意在下次迷宫暗门休整时替你留出了星野先驱遗留的零件线索。"
        }
      },
      {
        "id": "choice_v18_06_guild_relic_preemption_privilege",
        "approach": "GUILD_PRIVILEGE",
        "isekaiPathType": "DIPLOMATIC_ALLIANCE_PRIVILEGE",
        "minGuildRank": "B",
        "labelZh": "【B阶优先拣选】出示耀金以上公会铭牌行使《迷宫出土异界文物优先征购权》",
        "shortLabelZh": "凭高阶冒险者特权在开拍前按官定底价合法征购全部高危异界遗物",
        "summaryZh": "凭高阶冒险者特权在开拍前按官定底价合法征购全部高危异界遗物",
        "resolutionNarrativeZh": "你亮出熠熠生辉的高阶公会金属铭牌，依《迷宫深层未知遗物管理公约》要求先行核验涉魔秘宝。夜枭席德爽快行礼配合，将角落三件真正的异界先驱遗物按良心底价悉数打包交予你保管！",
        "effects": {
          "prosperityDelta": 18,
          "factionDeltas": {
            "wayfarer_guild": 22,
            "starfall_arcanists": 16
          },
          "guildGp": 95,
          "goldDelta": 210,
          "xpDelta": 465,
          "items": [
            {
              "id": "relic_isekai_traveler_star_pocketwatch",
              "nameZh": "异界旅人「星野」星轨怀表",
              "count": 1
            },
            {
              "id": "spatial_storage_pouch_tier1",
              "nameZh": "一阶次元收纳皮囊（+65kg）",
              "count": 1
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_02_otherworlder_hoshino_pocketwatch",
          "sagaShortId": "saga_02",
          "targetNodeId": "saga_02_node_5_sunken_spire_revelation",
          "flagId": "v18_event_06_guild_relic_charter_invoked",
          "outcomeTone": "chartered_custody",
          "echoTextZh": "由高阶冒险者正式接管的星野遗物免于流落黑市，为星陨议会复原三十年前的穿越星轨补齐了核心证物。"
        }
      }
    ]
  },
  {
    "id": "enc_v18_07_petrified_gorge_cockatrice_mirror_ambush",
    "slot": 27,
    "category": "WORLD_RAID_ANOMALY",
    "titleZh": "《石化峡谷边缘的鸡蛇兽伏击与银镜反制》",
    "subtitleZh": "灰岩雕像林中窜出石化魔眼鸡蛇兽母兽，擎起银镜折射反制并现片鸡蛇兽刺身救治石像",
    "summaryZh": "石化峡谷外缘遭遇鸡蛇兽母兽伏击，可用银镜圆盾折射石化射线并调配解石药膳",
    "briefZh": "石化峡谷遭遇鸡蛇兽伏击，可凭银镜反制石化射线并救醒石像巡骑",
    "settlementId": "settlement_emerald_grove",
    "beaconArchetype": "cockatrice_silver_mirror_stand",
    "arenaArchetypeId": "petrified_gorge_mirror_duel",
    "bossBodyScaleClass": "large_elite",
    "terrainCausalDomain": "western_iron_ridge",
    "isHostileEncounter": true,
    "defaultActiveOnBoot": false,
    "worldPos": {
      "x": -410.0,
      "y": 8.4,
      "z": 65.0
    },
    "recommendedLevel": 5,
    "requiresFlyingMount": false,
    "seasonRequirement": null,
    "sagaShortId": "saga_05",
    "sagaThreadId": "saga_05_petrified_gorge_cockatrice_mirror",
    "sagaTargetNodeId": "saga_05_node_4_cockatrice_matriarch_mirror_duel",
    "earthlingActorsZh": [
      "半身已石化的年轻巡林侍从 尤金",
      "石化峡谷霸主 灰冠鸡蛇兽母兽"
    ],
    "openingNarrativeZh": "西境石灰岩峡谷外缘的荆棘林道寂静得令人心悸，路旁草丛间立着七八尊惟妙惟肖的青灰色石雕——有惊跃半空的林鹿、振翅欲飞的山雀，甚至还有两名保持着拔剑格挡姿势的边防巡林骑士，连铠甲扣环与惊愕神情都化作了冰冷坚硬的石灰岩！大石后突然传来急促喘息，年轻侍从尤金左腿已凝结成灰白石头，正拼命用剑鞘敲击地面提醒你们快退：别抬头看崖顶荆棘丛！话音未落，一声嘶哑刺耳的公鸡啼鸣撕裂林雾！一头体型堪比骏马、前半身披覆铁灰鸡羽、后半身拖着带倒刺双足飞龙鳞尾的凶恶魔物——灰冠鸡蛇兽母兽猛然自岩台俯冲而下！它那双惨白无瞳的魔眼骤然亮起灰紫波纹，凡被视线扫过的野草与枯枝在咔嚓轻响中瞬间硬化成脆石！这正是异世界冒险者最头疼的初见杀魔物之一，寻常刀剑一旦直视其鸡冠魔眼便会连人带盾化作石像；但懂得迷宫光学与魔物料理奥秘的老手却知道两个绝妙秘密：高反射水银银镜能将它的石化射线原封不动弹回它自己头上，而鸡蛇兽胸口鲜嫩无脂的鸡柳肉配柑橘醋生切，其温热血气与冠部魔晶恰是软化新鲜石化症的特效良药！峡谷斜阳穿过林隙在石灰岩地面投下斑驳光影，那尊半石化的年轻侍从仍咬牙用剑柄撑住身体替来客示警，风中弥漫的紧张杀机与石像群的无声守望，正考验着冒险者临危不乱的智慧与胆识。",
    "sagaResonanceWhenPriorVisitedZh": "你已从逃生侍从或沉没玻璃吹制工坊获知水银偏光银镜的折射夹角诀窍，手腕一翻便锁死了鸡蛇兽母兽的视线死角！",
    "choices": [
      {
        "id": "choice_v18_07_silver_mirror_buckler_gaze_reflection",
        "approach": "CRAFT_DELIVERY",
        "isekaiPathType": "DIPLOMATIC_ALLIANCE_PRIVILEGE",
        "labelZh": "【银镜反制】擎起高反射银镜圆盾迎光偏转四十五度，将石化凝视原路折射回母兽眉心",
        "shortLabelZh": "以水银银镜盾反弹石化魔眼令鸡蛇兽母兽自食其果，无伤夺取B阶石化魔晶",
        "summaryZh": "以水银银镜盾反弹石化魔眼令鸡蛇兽母兽自食其果，无伤夺取B阶石化魔晶",
        "requirements": {
          "acceptedItemsOrTradeNotes": [
            "cockatrice_mirror_buckler",
            "appraisal_monocle_lens",
            "holy_purification_salt"
          ],
          "minCookingLevel": 1,
          "acceptedDishTags": [
            "herb",
            "soup",
            "sashimi",
            "meat",
            "handmade_meal"
          ],
          "minDishStars": 1,
          "fallbackAllowRawIngredients": [
            "holy_purification_salt",
            "slime_solvent_oil"
          ]
        },
        "resolutionNarrativeZh": "就在灰紫石化射线扫来的电光石火间，你沉稳举起擦得雪亮的银镜反制盾牌斜迎日光！惨白光束撞上水银镜面轰然折返，正中鸡蛇兽母兽高昂的肉冠！母兽发出一声短促哀鸣，双爪与尾羽瞬间反噬僵直，你欺身一剑斩落其完整B阶石化魔晶并调制解石温膏，令尤金左腿的灰岩外壳片片剥落重获新生！",
        "effects": {
          "prosperityDelta": 23,
          "factionDeltas": {
            "border_wardens": 26,
            "emerald_circle_druids": 20,
            "wayfarer_guild": 16
          },
          "guildGp": 115,
          "goldDelta": 310,
          "xpDelta": 620,
          "items": [
            {
              "id": "monster_core_b_cockatrice_petrify_gem",
              "nameZh": "B阶鸡蛇兽石化魔晶",
              "count": 1
            },
            {
              "id": "cockatrice_mirror_buckler",
              "nameZh": "银镜偏光反制圆盾",
              "count": 1
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_05_petrified_gorge_cockatrice_mirror",
          "sagaShortId": "saga_05",
          "targetNodeId": "saga_05_node_4_cockatrice_matriarch_mirror_duel",
          "flagId": "v18_event_07_cockatrice_mirror_reflected",
          "outcomeTone": "optical_counter_mastery",
          "echoTextZh": "银镜圆盾完美反弹石化魔眼的战报传回翠环林地，大批备妥银镜与圣盐的药师随即进谷救醒了所有石像骑士。"
        }
      },
      {
        "id": "choice_v18_07_cockatrice_citrus_sashimi_and_unpetrify_soup",
        "approach": "CRAFT_DELIVERY",
        "isekaiPathType": "MONSTER_CUISINE_FEEDING",
        "labelZh": "【魔物药膳】扬粉遮眼斩获母兽，现切【炙皮柑橘醋鸡蛇兽刺身与解石暖骨汤】救治侍从",
        "shortLabelZh": "烹调迷宫名菜炙皮鸡蛇兽刺身与冠血药汤，活血化去尤金腿部石化并解锁秘传食谱",
        "summaryZh": "烹调迷宫名菜炙皮鸡蛇兽刺身与冠血药汤，活血化去尤金腿部石化并解锁秘传食谱",
        "requirements": {
          "minCookingLevel": 1,
          "acceptedDishTags": [
            "meat",
            "chicken",
            "soup",
            "stew",
            "sashimi",
            "handmade_meal"
          ],
          "minDishStars": 1,
          "fallbackAllowRawIngredients": [
            "portable_camp_iron_pot_kit",
            "holy_purification_salt"
          ]
        },
        "resolutionNarrativeZh": "你抓起一把面粉迎风撒迷魔眼，拔剑利落结果鸡蛇兽后，立刻取其尚带余温的柔嫩里脊用火枪微炙表皮、薄切摆盘佐野柑橘醋，再将鸡冠药血与圣盐熬成滚烫解石汤敷饮并用！尤金尝了一片爽滑胜过顶级雉鸡的刺身、喝下热汤后，石化小腿竟在暖流中迅速恢复知觉，看得闻讯赶来的巡林卫队啧啧称奇！",
        "effects": {
          "prosperityDelta": 22,
          "factionDeltas": {
            "emerald_circle_druids": 22,
            "border_wardens": 22
          },
          "guildGp": 110,
          "goldDelta": 285,
          "xpDelta": 600,
          "unlockedRecipes": [
            "recipe_isekai_seared_cockatrice_citrus_sashimi"
          ],
          "items": [
            {
              "id": "scroll_isekai_cockatrice_sashimi_recipe",
              "nameZh": "异界秘卷：柑橘醋炙鸡蛇兽刺身食谱",
              "count": 1
            },
            {
              "id": "monster_core_b_cockatrice_petrify_gem",
              "nameZh": "B阶鸡蛇兽石化魔晶",
              "count": 1
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_05_petrified_gorge_cockatrice_mirror",
          "sagaShortId": "saga_05",
          "targetNodeId": "saga_05_node_5_knights_unpetrified_awakening",
          "flagId": "v18_event_07_cockatrice_gourmet_cure",
          "outcomeTone": "culinary_healing",
          "echoTextZh": "鸡蛇兽温血药汤能解新鲜石化症的发现被载入翠环药典，获救的石像骑士们醒来第一句话便是讨要一碗柑橘鸡蛇汤。"
        }
      },
      {
        "id": "choice_v18_07_blindfold_wind_hearing_flash_strike",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "SKILL_CHECK_D20",
        "skill": "杂技",
        "ability": "DEX",
        "dc": 14,
        "labelZh": "【闭目听风】扯布蒙眼封绝视线，借石像群掩护听音辨位一剑削断石化鸡冠",
        "shortLabelZh": "凭敏捷与听觉在零直视状态下穿梭石像阵，精准斩除鸡蛇兽施法器官",
        "summaryZh": "凭敏捷与听觉在零直视状态下穿梭石像阵，精准斩除鸡蛇兽施法器官",
        "resolutionNarrativeZh": "你毫不犹豫扯下披风布条蒙住双眼，仅凭双耳捕捉鳞尾扫过碎石的破风声，在三尊骑士石像间折跃突进，拔刀寒光一闪精准削落鸡蛇兽头顶发光肉冠！失去石化能力的母兽狼狈败逃，尤金敬佩得五体投地！",
        "failNarrativeZh": "蒙眼突进时靴跟擦过灰光边缘麻木了一瞬，你及时翻滚跺碎表层薄石壳，挥剑惊退了母兽。",
        "effects": {
          "prosperityDelta": 19,
          "factionDeltas": {
            "border_wardens": 24,
            "wayfarer_guild": 14
          },
          "guildGp": 98,
          "goldDelta": 260,
          "xpDelta": 560,
          "items": [
            {
              "id": "monster_core_b_cockatrice_petrify_gem",
              "nameZh": "B阶鸡蛇兽石化魔晶",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 8,
          "factionDeltas": {
            "border_wardens": 11
          },
          "guildGp": 40,
          "goldDelta": 100,
          "xpDelta": 230
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_05_petrified_gorge_cockatrice_mirror",
          "sagaShortId": "saga_05",
          "targetNodeId": "saga_05_node_2_road_escaped_squire",
          "flagId": "v18_event_07_blindfold_duel_won",
          "outcomeTone": "martial_finesse",
          "echoTextZh": "尤金获救后逢人便传颂蒙眼剑客独战鸡蛇兽的英姿，激励了大批年轻巡林卫苦练听风辨位之术。"
        }
      },
      {
        "id": "choice_v18_07_true_sight_statue_mineral_salve",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
        "trueSightAppraisal": true,
        "skill": "医药",
        "ability": "WIS",
        "dc": 14,
        "labelZh": "【真眼诊石】以真眼透视石像内部活性脉搏，用溶脂净油与圣盐调配还原软膏救醒先遣骑兵",
        "shortLabelZh": "看穿石化仅停留在表皮钙化层，现场救醒两尊精锐巡林骑士并肩合围母兽",
        "summaryZh": "看穿石化仅停留在表皮钙化层，现场救醒两尊精锐巡林骑士并肩合围母兽",
        "resolutionNarrativeZh": "你在真眼微光下惊喜地发现最近两尊骑士石像心脉尚温！你迅速将史莱姆溶脂净油混入净魂圣盐涂抹其关节裂隙，两名精锐巡林骑士破石苏醒，三人三剑呈品字形合围，干净利落地将鸡蛇兽母兽当场讨伐！",
        "failNarrativeZh": "药膏剂量仅够先化开尤金半条石腿，但你们依托石像掩体稳守待援，母兽无机可乘只得退走。",
        "effects": {
          "prosperityDelta": 24,
          "factionDeltas": {
            "border_wardens": 28,
            "emerald_circle_druids": 18,
            "sunken_bell_abbey": 12
          },
          "guildGp": 118,
          "goldDelta": 295,
          "xpDelta": 610,
          "items": [
            {
              "id": "unappraised_relic_blackened_buckler_plate",
              "nameZh": "焦黑的圆盾残板（未鉴定遗物）",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 10,
          "factionDeltas": {
            "border_wardens": 12
          },
          "guildGp": 45,
          "goldDelta": 110,
          "xpDelta": 240
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_05_petrified_gorge_cockatrice_mirror",
          "sagaShortId": "saga_05",
          "targetNodeId": "saga_05_node_5_knights_unpetrified_awakening",
          "flagId": "v18_event_07_petrified_knights_revived",
          "outcomeTone": "miraculous_restoration",
          "echoTextZh": "净魂圣盐与史莱姆溶脂油配成的解石膏成功唤醒受困骑士，彻底终结了石化峡谷有去无回的恐怖传说。"
        }
      }
    ]
  },
  {
    "id": "enc_v18_08_midnight_fen_mandrake_quartet_choir",
    "slot": 28,
    "category": "ADVENTURER_CAMARADERIE",
    "titleZh": "《子夜草泽：曼德拉草四声部合唱惊魂》",
    "subtitleZh": "药草田惊醒高音至男低音四株千年曼德拉草，戴上隔音耳罩或弹奏鲁特催眠曲化解音爆",
    "summaryZh": "子夜草泽四株千年曼德拉草即将爆发四声部致命尖啸，可凭隔音耳罩或和弦催眠无伤采收",
    "briefZh": "子夜草泽触发曼德拉草四声部合唱惊魂，宜用隔音耳罩或催眠和弦化解",
    "settlementId": "settlement_myconid_grotto",
    "beaconArchetype": "mandrake_choir_earmuff_patch",
    "arenaArchetypeId": "shrine_spring_grotto",
    "bossBodyScaleClass": "humanoid_party",
    "terrainCausalDomain": "undead_black_marsh",
    "defaultActiveOnBoot": false,
    "worldPos": {
      "x": 285.0,
      "y": 5.8,
      "z": 365.0
    },
    "recommendedLevel": 4,
    "requiresFlyingMount": false,
    "seasonRequirement": null,
    "preferredNightHours": [
      20,
      4
    ],
    "sagaShortId": "saga_07",
    "sagaThreadId": "saga_07_mandrake_midnight_choir_earmuffs",
    "sagaTargetNodeId": "saga_07_node_4_elder_choir_mandrake_harvest",
    "earthlingActorsZh": [
      "捂耳跌坐在地的采药女学徒 珂赛特",
      "女高音、女中音、男高音与男低音四声部曼德拉草根精"
    ],
    "openingNarrativeZh": "子夜银月悬在迷泽草甸的水雾之上，原本静谧的泥炭野药畦间突然亮起四团幽绿色的草木灵光！年轻的采药女学徒珂赛特脸色煞白地跌坐在田埂边，双手死死捂住耳朵却连隔音手帕都忘了塞——她方才贪摘一株叶片缀满露珠的紫花药草，不慎扯动了地底相连的共生须根，竟一口气把泥床下沉睡百年的四株人形曼德拉草全数惊醒了！更要命的是，这四株胖乎乎的胡须根精大小不一：从纤细尖嗓的女高音幼株、圆润饱满的女中音母株，到胸腔鼓胀的男高音与胡须垂地的男低音老根王，恰好凑齐了一支足以震碎方圆百步生灵耳膜与神智的【地狱四声部超声合唱团】！此刻四颗顶着翠绿叶冠的小脑袋已齐刷刷钻出腐殖土半截，男低音老根王甚至像乐团指挥般举起了两根小短须，四张圆嘴同时深深吸气，毁天灭地的精神尖啸只差两秒便要轰然炸响！在这千钧一发之际，你是迅速给全队与学徒扣上蜂蜡隔音绒耳罩一把将四株极品药根拔进天鹅绒闷音袋，还是拨动琴弦弹奏共振摇篮曲哄它们睡回去，抑或现熬蜂蜜甘菊安神汤消除余波？夜雾在草泽水洼间丝丝缕缕缠绕，远处萤火虫群似乎也察觉到即将爆发的声波浩劫而纷纷贴水低飞，珂赛特绝望闭紧双眼的模样与四颗摇头晃脑准备开嗓的胖根精构成了既惊险又滑稽的子夜奇景。",
    "sagaResonanceWhenPriorVisitedZh": "你此前救助过失聪药师并探访过沉埋温室的耳罩工坊，早已把双层蜂蜡隔音绒耳罩挂在最顺手的腰扣上！",
    "choices": [
      {
        "id": "choice_v18_08_soundproof_earmuffs_flawless_quartet_harvest",
        "approach": "CRAFT_DELIVERY",
        "isekaiPathType": "DIPLOMATIC_ALLIANCE_PRIVILEGE",
        "labelZh": "【隔音耳罩无伤拔根】闪电般替学徒戴好隔音绒耳罩，双手齐出将四声部老根全数装入闷音袋",
        "shortLabelZh": "凭曼德拉隔音耳罩免疫精神尖啸，收获罕见无伤四声部曼德拉全根药材",
        "summaryZh": "凭曼德拉隔音耳罩免疫精神尖啸，收获罕见无伤四声部曼德拉全根药材",
        "requirements": {
          "acceptedItemsOrTradeNotes": [
            "mandrake_soundproof_earmuffs",
            "holy_purification_salt",
            "slime_solvent_oil"
          ],
          "minCookingLevel": 1,
          "acceptedDishTags": [
            "tea",
            "honey",
            "herb",
            "soup",
            "handmade_meal"
          ],
          "minDishStars": 1,
          "fallbackAllowRawIngredients": [
            "mandrake_soundproof_earmuffs",
            "highland_honey"
          ]
        },
        "resolutionNarrativeZh": "赶在男低音老根王挥下指挥须的前半秒，你一把将备好的曼德拉隔音绒耳罩扣在珂赛特头上，自己塞紧双层蜂蜡吸音棉，左右开弓稳准狠地将四株正在飙高音的曼德拉草连根拔起塞进厚绒布袋！袋口扎紧后只余闷闷的嗡鸣，四株药力百分百完好的百年曼德拉灵根到手，珂赛特感激地将温室秘藏良种与谢金分予你一半！",
        "effects": {
          "prosperityDelta": 21,
          "factionDeltas": {
            "neutral_mistfen_apothecary_coven": 26,
            "myconid_spore_choir": 18,
            "emerald_circle_druids": 14
          },
          "guildGp": 100,
          "goldDelta": 270,
          "xpDelta": 530,
          "unlockedSeeds": [
            {
              "id": "seed_calm_mandrake_bulb",
              "nameZh": "温顺甘菊曼德拉球茎种",
              "count": 4
            }
          ],
          "items": [
            {
              "id": "mandrake_soundproof_earmuffs",
              "nameZh": "曼德拉隔音绒耳罩",
              "count": 1
            },
            {
              "id": "mana_condenser_flask",
              "nameZh": "魔力浓缩水晶瓶",
              "count": 2
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_07_mandrake_midnight_choir_earmuffs",
          "sagaShortId": "saga_07",
          "targetNodeId": "saga_07_node_4_elder_choir_mandrake_harvest",
          "flagId": "v18_event_08_quartet_mandrakes_harvested",
          "outcomeTone": "flawless_harvest",
          "echoTextZh": "无伤采获的四声部百年曼德拉草在迷泽药师聚落引起轰动，彻底验证了沉埋温室隔音绒耳罩的传奇实用价值。"
        }
      },
      {
        "id": "choice_v18_08_lullaby_counter_chord_performance",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "SKILL_CHECK_D20",
        "skill": "表演",
        "ability": "CHA",
        "dc": 14,
        "labelZh": "【和弦催眠】敲击铜锅或拨动琴弦奏出反相低音摇篮曲，哄四株根精打哈欠重新入睡",
        "shortLabelZh": "以温柔三拍子低频共鸣打乱尖啸起拍，收获传说中零怨气的无泪曼德拉须",
        "summaryZh": "以温柔三拍子低频共鸣打乱尖啸起拍，收获传说中零怨气的无泪曼德拉须",
        "resolutionNarrativeZh": "你不慌不忙屈指轻敲铁锅边缘，哼起一段低沉舒缓的牧羊摇篮曲，恰好卡在男低音老根王的换气节拍上！四株鼓足腮帮的曼德拉草愣了愣，竟跟着你的节拍左右摇晃起来，打了个大大的哈欠重新缩回松软泥炭酣然睡去，主动褪下四缕药效最温和的无泪甘露金须！",
        "failNarrativeZh": "女高音幼株还是漏出半声尖叫震得树叶簌簌掉落，好在主和弦压住了后三声部，全员仅轻微耳鸣便安全撤开。",
        "effects": {
          "prosperityDelta": 20,
          "factionDeltas": {
            "neutral_mistfen_apothecary_coven": 22,
            "myconid_spore_choir": 22
          },
          "guildGp": 94,
          "goldDelta": 240,
          "xpDelta": 510,
          "items": [
            {
              "id": "unappraised_relic_silent_silver_bell",
              "nameZh": "无声的秘银小铃（未鉴定遗物）",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 8,
          "factionDeltas": {
            "neutral_mistfen_apothecary_coven": 10
          },
          "guildGp": 38,
          "goldDelta": 90,
          "xpDelta": 210
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_07_mandrake_midnight_choir_earmuffs",
          "sagaShortId": "saga_07",
          "targetNodeId": "saga_07_node_5_alchemical_choir_concord",
          "flagId": "v18_event_08_mandrake_lullaby_concord",
          "outcomeTone": "musical_harmony",
          "echoTextZh": "以摇篮曲哄睡曼德拉合唱团的妙法被药师谱成《草泽安神采药歌》，连邻近的幽暗蕈人群落也得以安享静夜。"
        }
      },
      {
        "id": "choice_v18_08_honey_chamomile_mandrake_calming_tea",
        "approach": "CRAFT_DELIVERY",
        "isekaiPathType": "MONSTER_CUISINE_FEEDING",
        "labelZh": "【蜜露浇灌与安神茶】将温热蜂蜜甘菊茶淋入泥床喂饱根精，再熬安神甜汤救治学徒",
        "shortLabelZh": "用温甜蜂蜜茶水让曼德拉草咕咚喝饱闭嘴，顺便烹制宁神药膳提升全队精神抗性",
        "summaryZh": "用温甜蜂蜜茶水让曼德拉草咕咚喝饱闭嘴，顺便烹制宁神药膳提升全队精神抗性",
        "requirements": {
          "minCookingLevel": 1,
          "acceptedDishTags": [
            "tea",
            "honey",
            "sweet",
            "herb",
            "soup",
            "handmade_meal"
          ],
          "minDishStars": 1,
          "fallbackAllowRawIngredients": [
            "portable_camp_iron_pot_kit",
            "highland_honey",
            "moonpetal_herb"
          ]
        },
        "resolutionNarrativeZh": "趁四张小圆嘴张大吸气的瞬间，你舀起一勺温热香甜的高地蜂蜜甘菊茶精准浇在泥畦中央！嗜甜如命的曼德拉草立刻闭嘴吧唧吧唧吸吮蜜水，幸福得头顶开出四朵金色小药花！你摘下药花与余茶煮了一锅清香宁神甜汤，喝完后全队神清气爽，精神豁免显著增强！",
        "effects": {
          "prosperityDelta": 19,
          "factionDeltas": {
            "neutral_mistfen_apothecary_coven": 24,
            "emerald_circle_druids": 16
          },
          "guildGp": 90,
          "goldDelta": 225,
          "xpDelta": 495,
          "permanentBlessing": {
            "id": "blessing_mandrake_chamomile_serenity",
            "nameZh": "甘菊曼德拉花露宁神祝福",
            "effectZh": "对音波震慑、精神魅惑与恐慌效果的豁免检定永久 +2"
          }
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_07_mandrake_midnight_choir_earmuffs",
          "sagaShortId": "saga_07",
          "targetNodeId": "saga_07_node_1_grotto_phantom_choir_rumor",
          "flagId": "v18_event_08_mandrake_honey_blossom",
          "outcomeTone": "botanical_delight",
          "echoTextZh": "喝饱蜂蜜茶开出的金色曼德拉花治好了路畔老药师多年的耳鸣旧疾，成为草泽百草集上的压轴佳话。"
        }
      },
      {
        "id": "choice_v18_08_true_sight_fifth_conductor_root",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
        "trueSightAppraisal": true,
        "skill": "自然",
        "ability": "INT",
        "dc": 14,
        "labelZh": "【真眼断脉】看穿泥下隐藏的第五株指挥母根神经丝，一铲隔断共鸣网令合唱哑火",
        "shortLabelZh": "凭真眼透视泥炭下的传导须脉，精准切断共鸣节点并挖出五百年药王母球茎",
        "summaryZh": "凭真眼透视泥炭下的传导须脉，精准切断共鸣节点并挖出五百年药王母球茎",
        "resolutionNarrativeZh": "真眼微光穿透黑泥，你赫然发现四株曼德拉草脚下竟连着同一颗沉睡的五百年琥珀母球茎！你一药铲切入共鸣节，四株子根顿时像断了风箱的管风琴般只吐出滑稽的气泡声，你从容掘出那枚价值连城的琥珀药王球茎并与珂赛特平分厚利！",
        "failNarrativeZh": "泥水遮挡令药铲偏了半寸，你果断拉着珂赛特退入芦苇水沟潜避过尖啸波峰，待其力竭后收回两株子根。",
        "effects": {
          "prosperityDelta": 19,
          "factionDeltas": {
            "neutral_mistfen_apothecary_coven": 22,
            "starfall_arcanists": 14
          },
          "guildGp": 96,
          "goldDelta": 305,
          "xpDelta": 520,
          "items": [
            {
              "id": "relic_elf_archmage_grimoire_bell",
              "nameZh": "精灵大导师静默咏唱银铃",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 8,
          "factionDeltas": {
            "neutral_mistfen_apothecary_coven": 10
          },
          "guildGp": 36,
          "goldDelta": 95,
          "xpDelta": 200
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_07_mandrake_midnight_choir_earmuffs",
          "sagaShortId": "saga_07",
          "targetNodeId": "saga_07_node_3_buried_greenhouse_earmuffs",
          "flagId": "v18_event_08_conductor_bulb_unearthed",
          "outcomeTone": "alchemical_discovery",
          "echoTextZh": "泥炭下发现的第五株指挥母根印证了古代沉埋温室《共鸣植物志》的假说，令草泽炼金术迈出全新一步。"
        }
      }
    ]
  },
  {
    "id": "enc_v18_09_orc_forager_grum_spice_truce_trade",
    "slot": 29,
    "category": "CULINARY_DIPLOMACY",
    "titleZh": "《半兽人采食猎兵格鲁姆的香料停战交易》",
    "subtitleZh": "迷宫通风林涧与脱离劫掠军的半兽人采食家不打不相识，交换岩盐胡椒与地窖发酵蓝纹奶酪",
    "summaryZh": "林涧偶遇半兽人采食猎兵格鲁姆，交换岩盐与地窖发酵奶酪可解锁地下安全屋友善情报网",
    "briefZh": "与半兽人采食猎兵交换岩盐与地窖奶酪，解锁地下安全屋友善情报网",
    "settlementId": "settlement_copperanvil_hold",
    "beaconArchetype": "orc_forager_cheese_salt_table",
    "arenaArchetypeId": "labyrinth_threshold_ironpot_camp",
    "bossBodyScaleClass": "humanoid_party",
    "terrainCausalDomain": "western_iron_ridge",
    "defaultActiveOnBoot": true,
    "worldPos": {
      "x": -345.0,
      "y": 8.1,
      "z": -85.0
    },
    "recommendedLevel": 3,
    "requiresFlyingMount": false,
    "seasonRequirement": null,
    "sagaShortId": "saga_10",
    "sagaThreadId": "saga_10_dungeon_cleaner_unmovable_brick_cipher",
    "sagaTargetNodeId": "saga_10_node_5_living_labyrinth_shortcut_network",
    "earthlingActorsZh": [
      "灰牙氏族半兽人采食猎兵 格鲁姆",
      "两只背着橡木奶酪桶的驯化洞穴獾"
    ],
    "openingNarrativeZh": "西境山麓通往迷宫侧风口的幽静橡树涧旁，草丛簌簌晃动，一道魁梧墨绿身影提着宽刃猎叉骤然转出岩角！你的剑锋与对方猎叉在半空铿然相抵，火星四溅——然而下一秒，交手双方却同时抽了抽鼻子，动作僵在了原地：半兽人壮汉背后柳条筐里飘出的醇厚洞穴发酵羊奶酪浓香，与你腰间调料袋散出的现磨黑胡椒及雪白岩盐气息在林风里撞了个满怀！咕噜一声巨响从半兽人肚皮里传出，这位左脸带着旧疤、围着干净粗麻厨围裙的半兽人采食猎兵格鲁姆尴尬地收回猎叉，瓮声瓮气地摆了摆大手：别砍别砍，俺们灰牙氏族早就跟铁颚那帮只会抢商队的蠢货断绝往来啦！俺们常年住在迷宫二三层的废弃泥瓦匠安全屋里养奶山羊、采松露菇，窖了整整二十轮极品蓝纹洞穴奶酪，偏偏地面盐商不肯卖盐给半兽人，没盐没胡椒的烤蘑菇淡出鸟来！这番直率又充满异世界烟火气的抱怨令人忍俊不禁——在许多迷宫冒险谭里，深谙地下地形与隐秘食材的友善亚人部族往往是最可靠的盟友。拿出岩盐与黑胡椒换取格鲁姆的陈年洞穴奶酪共烤蕈菇大餐，还是角力赢取敬重并签发公会通行木牌，一举打通地下安全屋情报网？两只毛色油亮的驯化洞穴獾正乖巧地蹲在格鲁姆脚边，用小爪子护住背上的橡木小奶酪桶好奇地打量着你们，林涧清泉潺潺流淌，一场剑拔弩张的遭遇战眼看就要变成香气四溢的林间野餐会。",
    "sagaResonanceWhenPriorVisitedZh": "你熟知古代石匠公会与迷宫活体砖墙捷径的暗记，一眼认出格鲁姆腰带铜扣正是古代泥瓦匠安全屋的守门人徽章！",
    "choices": [
      {
        "id": "choice_v18_09_barter_rock_salt_for_cave_cheese_grill",
        "approach": "CRAFT_DELIVERY",
        "isekaiPathType": "MONSTER_CUISINE_FEEDING",
        "labelZh": "【岩盐换奶酪】解囊赠予荧光岩盐与黑胡椒，现场共烤【拉丝蓝纹奶酪厚切走路菇排】",
        "shortLabelZh": "以岩盐香料与格鲁姆结为饭搭子，永久解锁迷宫地下安全屋友善亚人情报与补给网",
        "summaryZh": "以岩盐香料与格鲁姆结为饭搭子，永久解锁迷宫地下安全屋友善亚人情报与补给网",
        "requirements": {
          "minCookingLevel": 1,
          "acceptedDishTags": [
            "cheese",
            "mushroom",
            "steak",
            "roast",
            "soup",
            "handmade_meal"
          ],
          "minDishStars": 1,
          "fallbackAllowRawIngredients": [
            "portable_camp_iron_pot_kit",
            "emerald_slime_gel"
          ]
        },
        "resolutionNarrativeZh": "你爽快倒出两袋晶莹岩盐与现磨黑胡椒，格鲁姆乐得咧开獠牙大笑，当场切开一轮金黄绵密的地底发酵奶酪铺在厚切走路菇盖上炙烤！浓稠芝士拉出尺把长的金丝，咸鲜奶香与松茸肉感在口中完美交融！酒足饭饱后，格鲁姆在你的地图上标出全部六处灰牙地下安全屋暗门，承诺随时为你们提供热汤、敌情预警与活体砖墙捷径暗号！",
        "effects": {
          "prosperityDelta": 20,
          "factionDeltas": {
            "wayfarer_guild": 20,
            "copperanvil_dwarves": 14,
            "myconid_spore_choir": 16
          },
          "guildGp": 92,
          "goldDelta": 210,
          "xpDelta": 480,
          "unlockedRecipes": [
            "recipe_grum_cave_cheese_stuffed_walking_shroom"
          ],
          "unlockUndergroundSafeHouseIntelNetwork": true,
          "permanentBlessing": {
            "id": "blessing_ashtusk_safehouse_intel_network",
            "nameZh": "灰牙采食团地下安全屋情报网",
            "effectZh": "迷宫各层安全屋休整回复量 +20%，并提前获知本层精英魔物与隐藏砖墙捷径方位"
          },
          "items": [
            {
              "id": "scroll_isekai_safe_zone_ward_chalk",
              "nameZh": "异界秘卷：安全屋结界白垩粉笔",
              "count": 2
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_10_dungeon_cleaner_unmovable_brick_cipher",
          "sagaShortId": "saga_10",
          "targetNodeId": "saga_10_node_5_living_labyrinth_shortcut_network",
          "flagId": "v18_event_09_orc_forager_safehouse_network_open",
          "outcomeTone": "culinary_brotherhood",
          "echoTextZh": "灰牙半兽人采食团与地面冒险者的岩盐奶酪互市正式打通，他们世代守护的地下泥瓦匠安全屋暗道成为探索深层迷宫的温暖驿站。"
        }
      },
      {
        "id": "choice_v18_09_diplomatic_foraging_truce_d20",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "SKILL_CHECK_D20",
        "skill": "游说",
        "ability": "CHA",
        "dc": 13,
        "labelZh": "【边贸停战盟约】拟定林涧采食分界与定期香料易货条款，消除边防军误伤隐患",
        "shortLabelZh": "替灰牙和平采食氏族与碎石驿行商牵线，建立无血冲突的洞穴奶酪换盐通道",
        "summaryZh": "替灰牙和平采食氏族与碎石驿行商牵线，建立无血冲突的洞穴奶酪换盐通道",
        "resolutionNarrativeZh": "你条理清晰地与格鲁姆约定每月朔望在涧口大石下挂绿布旗以奶酪松露换取平价井盐，并代为通报巡林卫避免误击。格鲁姆郑重按上拇指印，将一袋自己在深层捡到的发光魔石与安全屋口令倾囊相赠！",
        "failNarrativeZh": "格鲁姆对书面条文有些犯迷糊，但认可了你的诚意，留下两块上等烟熏奶酪约好下次再换盐。",
        "effects": {
          "prosperityDelta": 18,
          "factionDeltas": {
            "wayfarer_guild": 18,
            "border_wardens": 16
          },
          "guildGp": 84,
          "goldDelta": 195,
          "xpDelta": 440,
          "unlockUndergroundSafeHouseIntelNetwork": true
        },
        "failEffects": {
          "prosperityDelta": 8,
          "factionDeltas": {
            "wayfarer_guild": 9
          },
          "guildGp": 34,
          "goldDelta": 75,
          "xpDelta": 180
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_10_dungeon_cleaner_unmovable_brick_cipher",
          "sagaShortId": "saga_10",
          "targetNodeId": "saga_10_node_3_buried_masons_guildhall_blueprint",
          "flagId": "v18_event_09_forager_truce_ratified",
          "outcomeTone": "peaceful_coexistence",
          "echoTextZh": "林涧绿旗易货点的设立让灰牙采食猎兵安心送出多份地下石匠会馆残图，大大加速了迷宫砖石机关的破译。"
        }
      },
      {
        "id": "choice_v18_09_friendly_jaeger_grappling_bout",
        "approach": "MARTIAL_TACTICAL",
        "isekaiPathType": "MARTIAL_TACTICAL",
        "labelZh": "【猎兵摔跤切磋】卸下利刃按亚人勇士规矩空手角力一场，以实力赢取格鲁姆死心塌地的敬重",
        "shortLabelZh": "点到为止的力量与技巧摔跤，把半兽人壮汉干净利落摔在松针地上结为莫逆",
        "summaryZh": "点到为止的力量与技巧摔跤，把半兽人壮汉干净利落摔在松针地上结为莫逆",
        "resolutionNarrativeZh": "你将佩剑插在树桩旁拍胸应战，借格鲁姆猛扑之势一个漂亮的贴身绊摔将其稳稳放翻在厚松针垫上，随即伸手拉他起身！格鲁姆仰天豪笑拍得你肩膀生疼，直呼你比氏族大酋长还够劲，当场奉上地下安全屋全套密道暗记与战利品魔核！",
        "effects": {
          "prosperityDelta": 17,
          "factionDeltas": {
            "border_wardens": 18,
            "copperanvil_dwarves": 16
          },
          "guildGp": 86,
          "goldDelta": 220,
          "xpDelta": 460,
          "unlockUndergroundSafeHouseIntelNetwork": true,
          "items": [
            {
              "id": "monster_core_c_living_armor_soulstone",
              "nameZh": "C阶活体铠甲魂石",
              "count": 1
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_10_dungeon_cleaner_unmovable_brick_cipher",
          "sagaShortId": "saga_10",
          "targetNodeId": "saga_10_node_4_rogue_ashlar_golem_recalibration",
          "flagId": "v18_event_09_grum_warrior_respect",
          "outcomeTone": "warrior_kinship",
          "echoTextZh": "折服于你身手的格鲁姆主动率领灰牙猎兵替冒险者标出了暴走方石魔像的巡逻盲区。"
        }
      },
      {
        "id": "choice_v18_09_guild_neutral_subhuman_forager_pass",
        "approach": "GUILD_PRIVILEGE",
        "isekaiPathType": "DIPLOMATIC_ALLIANCE_PRIVILEGE",
        "minGuildRank": "D",
        "labelZh": "【D阶友好通行牌】凭赤钢铭牌签发《非敌对亚人采食互市豁免牌》并包销洞穴蓝纹奶酪",
        "shortLabelZh": "授予灰牙氏族合法公会供货商身份，缔结每日稳定的迷宫珍馐奶酪专供分红契",
        "summaryZh": "授予灰牙氏族合法公会供货商身份，缔结每日稳定的迷宫珍馐奶酪专供分红契",
        "resolutionNarrativeZh": "你以D阶公会权限亲手刻制一枚盖有灰星徽记的友善采食通行木牌挂在格鲁姆胸前，并代表公会食堂包销灰牙氏族全部富裕的洞穴蓝纹奶酪！格鲁姆激动得眼眶发红，不仅开放全部地下安全屋情报网，每日还将为你结算奶酪专供贸易分红！",
        "effects": {
          "prosperityDelta": 22,
          "unlockUndergroundSafeHouseIntelNetwork": true,
          "taxFreeContract": {
            "contractId": "contract_ashtusk_cave_cheese_spice_barter",
            "titleZh": "《灰牙洞穴发酵奶酪与岩盐香料专供契》",
            "settlementId": "settlement_copperanvil_hold",
            "dailyDividendGold": 44,
            "perkZh": "迷宫地下安全屋情报网常驻开启，每日获得洞穴奶酪贸易分红 44 金镑"
          },
          "factionDeltas": {
            "wayfarer_guild": 24,
            "copperanvil_dwarves": 16,
            "ironjaw_orc_raiders": -16
          },
          "guildGp": 96,
          "goldDelta": 235,
          "xpDelta": 475
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_12_four_companions_campfire_hotpot_memories",
          "sagaShortId": "saga_12",
          "targetNodeId": "saga_12_node_5_four_companions_hotpot_vigil",
          "flagId": "v18_event_09_cave_cheese_guild_supplier",
          "outcomeTone": "chartered_harmony",
          "echoTextZh": "格鲁姆供应的陈年洞穴奶酪很快登上了迷宫四层旅舍火锅宴的餐桌，成为冒险者们津津乐道的蘸料绝配。"
        }
      }
    ]
  },
  {
    "id": "enc_v18_10_spring_sakura_dryad_forest_tea_party",
    "slot": 30,
    "category": "SEASONAL_FESTIVAL",
    "titleZh": "《春樱漫舞天象限定：古树花灵树精的林间茶会》",
    "subtitleZh": "在漫天飞舞的异界春樱花雨中受邀入席千年花灵树精茶桌，共品花灵蜜露获永久魅力与自然祝福",
    "summaryZh": "春樱漫舞天象下高概率偶遇古树花灵树精希尔菲拉的林间茶会，品尝花灵蜜露可得永久魅力与自然祝福",
    "briefZh": "春樱花雨下偶遇花灵树精林间茶会，品饮花灵蜜露可获永久魅力与自然祝福",
    "settlementId": "settlement_emerald_grove",
    "beaconArchetype": "sakura_dryad_nectar_teatable",
    "arenaArchetypeId": "spring_sakura_dryad_teahouse",
    "bossBodyScaleClass": "humanoid_party",
    "terrainCausalDomain": "eastern_sacred_grove",
    "defaultActiveOnBoot": false,
    "worldPos": {
      "x": 620.0,
      "y": 7.4,
      "z": 215.0
    },
    "recommendedLevel": 3,
    "requiresFlyingMount": false,
    "seasonRequirement": null,
    "preferredWeatherIds": [
      "spring_blossom_petal_gust"
    ],
    "weatherSpawnWeightMultiplier": 5.5,
    "sagaShortId": "saga_12",
    "sagaThreadId": "saga_12_four_companions_campfire_hotpot_memories",
    "sagaTargetNodeId": "saga_12_node_2_gorge_spice_and_broth_gathering",
    "earthlingActorsZh": [
      "千年樱冠花灵树精 希尔菲拉",
      "三只捧着橡果白瓷盏的春樱花瓣小妖精"
    ],
    "openingNarrativeZh": "暖风卷起漫天晶莹粉白的花瓣旋涡，异界春樱与灵花漫舞的奇景将整片古橡圣林染成了梦幻般的绯粉云海！拨开垂落的樱枝步入林间空地，只见一株树龄逾千年的巨型灵樱古树根脉自然盘结成一张温润如玉的圆木茶案，发丝由鲜活樱花与嫩绿新芽编织而成的花灵树精希尔菲拉正含笑端坐主位，三只巴掌大小的花瓣小妖精提着琥珀茶壶，往五只精巧的橡果白瓷盏里注入闪烁着淡金微光的【千年花灵蜜露】。那股茶香奇妙至极——初闻是雨后春樱与野水蜜桃的清甜，细品却能勾起旅人心底最温柔的故乡午后与同伴欢聚记忆。希尔菲拉用清泉般悦耳的嗓音轻声向你们致意：凡在春樱漫舞之风引领下踏入此席者，皆是受森海眷顾的有缘旅人；只是花灵茶席讲究以心换心——唯有懂风雅茶礼、能以人间手作甜点佐茶，或是看懂古树琥珀树瘤中那段尘封人间羁绊的客人，方能饮下这盏凝聚百年春华的花灵蜜露，承接永不褪色的林间魅影与自然祝福。粉白花雨纷纷扬扬落在你的肩头与茶盏边缘，这场可遇不可求的异世界童话茶会正静待你的回应。林间溪流载着落英缓缓淌过青苔石阶，每一片擦过指尖的灵樱花瓣都带着阳光烘暖的柔滑触感，连平日里最紧绷的旅途疲惫在这方恍若隔世的花雨茶席前都不由自主地消融殆尽。",
    "sagaResonanceWhenPriorVisitedZh": "你与四位同伴筹备鸳鸯火锅收集山林香料时的欢声笑语早已被林风捎给花灵，希尔菲拉微笑着为你的每位同伴都多斟了一盏同心蜜露！",
    "choices": [
      {
        "id": "choice_v18_10_sylvan_tea_etiquette_sip_nectar_dew",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "SKILL_CHECK_D20",
        "skill": "表演",
        "ability": "CHA",
        "dc": 13,
        "labelZh": "【古林茶礼】依精灵三揖茶仪吟诵春风祝词，双手奉盏品饮千年花灵蜜露",
        "shortLabelZh": "以优雅茶礼赢得花灵树精倾心赞赏，获得永久魅力与自然亲和双重祝福",
        "summaryZh": "以优雅茶礼赢得花灵树精倾心赞赏，获得永久魅力与自然亲和双重祝福",
        "resolutionNarrativeZh": "你拂去肩头浮尘，以指尖轻叩木案行古森海谢花礼，随口吟出一首清朗的异界咏春短诗后将温润蜜露一饮而尽！甘美灵力瞬间流遍四肢百骸，连发梢与眼眸都染上一缕令人心生亲近的春樱清辉！希尔菲拉欣然挥袖为你降下永久【花灵树精的春樱魅影与自然祝福】！",
        "failNarrativeZh": "你行礼时不小心被调皮的花瓣小妖精逗笑呛了半口茶，但率真笑声反而令希尔菲拉莞尔，依然赐予你小杯晨露花蜜。",
        "effects": {
          "prosperityDelta": 20,
          "factionDeltas": {
            "neutral_druidic_grove_circle": 26,
            "emerald_circle_druids": 24
          },
          "guildGp": 95,
          "goldDelta": 200,
          "xpDelta": 520,
          "permanentBlessing": {
            "id": "blessing_sakura_dryad_charisma_grace",
            "nameZh": "花灵树精的春樱魅力与自然祝福",
            "charismaBonus": 1,
            "natureCheckBonus": 2,
            "effectZh": "角色永久魅力（CHA）交涉检定 +1、自然与草木亲和检定永久 +2"
          },
          "items": [
            {
              "id": "relic_saintess_morning_dew_chalice",
              "nameZh": "圣女晨露白瓷茶盏",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 9,
          "factionDeltas": {
            "emerald_circle_druids": 12
          },
          "guildGp": 40,
          "goldDelta": 85,
          "xpDelta": 210
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_12_four_companions_campfire_hotpot_memories",
          "sagaShortId": "saga_12",
          "targetNodeId": "saga_12_node_5_four_companions_hotpot_vigil",
          "flagId": "v18_event_10_sakura_nectar_permanent_blessing",
          "outcomeTone": "sylvan_benediction",
          "echoTextZh": "花灵树精赐予的春樱蜜露余香萦绕全队，在日后迷宫围炉夜话时化作同伴间最柔和的饭后花茶谈资。"
        }
      },
      {
        "id": "choice_v18_10_pair_handmade_honey_pastry_with_tea",
        "approach": "CRAFT_DELIVERY",
        "isekaiPathType": "MONSTER_CUISINE_FEEDING",
        "labelZh": "【茶点佐蜜】呈上手作莓果蜜塔与史莱姆雪媚娘茶果子，与花瓣小妖精交换灵樱蜜露",
        "shortLabelZh": "用Q弹清甜的异世界手作茶果子征服花灵味蕾，获永久自然祝福与灵樱花种",
        "summaryZh": "用Q弹清甜的异世界手作茶果子征服花灵味蕾，获永久自然祝福与灵樱花种",
        "requirements": {
          "minCookingLevel": 1,
          "acceptedDishTags": [
            "tart",
            "pancake",
            "honey",
            "sweet",
            "dessert",
            "berry",
            "handmade_meal"
          ],
          "minDishStars": 1,
          "fallbackAllowRawIngredients": [
            "highland_honey",
            "emerald_slime_gel",
            "moonpetal_herb"
          ]
        },
        "resolutionNarrativeZh": "你取出纯净史莱姆果冻粉揉成晶莹雪媚娘外皮，裹入野莓与高原蜂蜜呈上茶席！三只花瓣小妖精抱起比它们脸还大的糯软茶果子吃得幸福打滚，希尔菲拉品尝后赞叹人间庖厨巧思，不仅为你斟满赐予永久魅力与自然加护的头道花灵蜜露，还回赠四枚四季常开的灵樱良种！",
        "effects": {
          "prosperityDelta": 22,
          "factionDeltas": {
            "neutral_druidic_grove_circle": 28,
            "emerald_circle_druids": 22,
            "wayfarer_guild": 14
          },
          "guildGp": 102,
          "goldDelta": 230,
          "xpDelta": 540,
          "unlockedSeeds": [
            {
              "id": "seed_spirit_sakura_honeyblossom",
              "nameZh": "千年春樱蜜露花种",
              "count": 4
            }
          ],
          "permanentBlessing": {
            "id": "blessing_sakura_dryad_charisma_grace",
            "nameZh": "花灵树精的春樱魅力与自然祝福",
            "charismaBonus": 1,
            "natureCheckBonus": 2,
            "effectZh": "角色永久魅力（CHA）交涉检定 +1、自然与草木亲和检定永久 +2"
          }
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_12_four_companions_campfire_hotpot_memories",
          "sagaShortId": "saga_12",
          "targetNodeId": "saga_12_node_1_homestead_mandarin_duck_pot",
          "flagId": "v18_event_10_sakura_mochi_tea_exchange",
          "outcomeTone": "sweet_hospitality",
          "echoTextZh": "从花灵茶会带回的千年春樱花种被种在金穗农庄院角，花开时节连格蕾塔大娘都会采花瓣入茶。"
        }
      },
      {
        "id": "choice_v18_10_true_sight_amber_veteran_keepsake",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
        "trueSightAppraisal": true,
        "skill": "洞察",
        "ability": "WIS",
        "dc": 13,
        "labelZh": "【真眼观珀】看穿古树琥珀树瘤中温柔包裹的五十年前老兵平安木雕，替花灵了却心愿",
        "shortLabelZh": "识出五十年前灰旗营老兵出征前系在樱树下的祈福木坠，获花灵倾心赐福",
        "summaryZh": "识出五十年前灰旗营老兵出征前系在樱树下的祈福木坠，获花灵倾心赐福",
        "resolutionNarrativeZh": "透过真眼微光，你看见茶案树根的一团澄澈松脂琥珀里，完好封存着半个世纪前灰旗营年轻士兵马库斯与新婚妻子在此饮茶时留下的同心木牌！你轻声向希尔菲拉讲述那位老兵化作活体铠甲仍不忘归家的故事，树精眼角滑落一滴化作珍珠的花露，为你奉上最醇厚的花灵蜜露与风行羽衣！",
        "failNarrativeZh": "漫天花影晃动未能看清琥珀内刻字，但你静心聆听树脉呼吸的虔诚依然赢得了花灵的蜜露款待。",
        "effects": {
          "prosperityDelta": 19,
          "factionDeltas": {
            "neutral_druidic_grove_circle": 24,
            "sunken_bell_abbey": 16
          },
          "guildGp": 96,
          "goldDelta": 215,
          "xpDelta": 530,
          "permanentBlessing": {
            "id": "blessing_sakura_dryad_charisma_grace",
            "nameZh": "花灵树精的春樱魅力与自然祝福",
            "charismaBonus": 1,
            "natureCheckBonus": 2,
            "effectZh": "角色永久魅力（CHA）交涉检定 +1、自然与草木亲和检定永久 +2"
          },
          "items": [
            {
              "id": "relic_sylph_windwalker_feather_mantle",
              "nameZh": "风精灵轻羽披风",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 9,
          "factionDeltas": {
            "neutral_druidic_grove_circle": 11
          },
          "guildGp": 38,
          "goldDelta": 80,
          "xpDelta": 200
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_03_living_armor_old_veteran",
          "sagaShortId": "saga_03",
          "targetNodeId": "saga_03_node_5_half_century_homecoming",
          "flagId": "v18_event_10_sakura_amber_veteran_memory",
          "outcomeTone": "poetic_remembrance",
          "echoTextZh": "千年灵樱树根琥珀里保存的年轻夫妇祈福木牌重见天日，跨越五十载春秋见证了独臂老兵马库斯永不褪色的温柔。"
        }
      },
      {
        "id": "choice_v18_10_guild_sakura_sanctuary_accord",
        "approach": "GUILD_PRIVILEGE",
        "isekaiPathType": "DIPLOMATIC_ALLIANCE_PRIVILEGE",
        "minGuildRank": "C",
        "labelZh": "【C阶护林茶契】以精银铭牌与花灵树精续签《春樱灵林禁伐与花蜜互助盟契》",
        "shortLabelZh": "代表公会承诺守护千年樱林不受盗伐，获永久花灵祝福与每日花蜜茶税分红",
        "summaryZh": "代表公会承诺守护千年樱林不受盗伐，获永久花灵祝福与每日花蜜茶税分红",
        "resolutionNarrativeZh": "你双手呈上C阶精银铭牌，代表灰星公会与翠环结社立约将千年灵樱谷列为永久禁伐圣域。希尔菲拉含笑以花枝轻点你的眉心赐下春樱魅力祝福，并允诺每季将自然凝结的多余花灵蜜露交由公会茶坊专营！",
        "effects": {
          "prosperityDelta": 23,
          "taxFreeContract": {
            "contractId": "contract_sakura_dryad_nectar_salon",
            "titleZh": "《春樱古林禁伐守护与花灵蜜露茶席专契》",
            "settlementId": "settlement_emerald_grove",
            "dailyDividendGold": 50,
            "perkZh": "永久享受春樱花灵自然亲和祝福，每日获得花灵蜜露茶坊分红 50 金镑"
          },
          "permanentBlessing": {
            "id": "blessing_sakura_dryad_charisma_grace",
            "nameZh": "花灵树精的春樱魅力与自然祝福",
            "charismaBonus": 1,
            "natureCheckBonus": 2,
            "effectZh": "角色永久魅力（CHA）交涉检定 +1、自然与草木亲和检定永久 +2"
          },
          "factionDeltas": {
            "neutral_druidic_grove_circle": 26,
            "emerald_circle_druids": 22,
            "wayfarer_guild": 16
          },
          "guildGp": 98,
          "goldDelta": 220,
          "xpDelta": 510
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_12_four_companions_campfire_hotpot_memories",
          "sagaShortId": "saga_12",
          "targetNodeId": "saga_12_node_2_gorge_spice_and_broth_gathering",
          "flagId": "v18_event_10_sakura_sanctuary_chartered",
          "outcomeTone": "eternal_spring_pact",
          "echoTextZh": "春樱古林盟契缔结后，每逢花风吹拂剑湾，过往旅人都能在林缘石亭免费饮到一盏清甜暖心的花灵春茶。"
        }
      }
    ]
  },
  {
    "id": "enc_v18_11_mana_aurora_hexagram_hoshino_resonance",
    "slot": 31,
    "category": "OVERSKILL_ENLIGHTENMENT",
    "titleZh": "《魔素极光潮天象限定：异界六芒古阵星辉共鸣》",
    "subtitleZh": "翠紫魔素极光与发光孢子潮漫过山脊，破译穿越先驱星野刻在六芒石盘上的微积分星轨方程",
    "summaryZh": "魔素极光潮天象下异界六芒古阵苏醒，破译星野留下的微积分星轨可获奥术顿悟与秘宝",
    "briefZh": "魔素极光潮下破译先驱星野的微积分六芒星轨，触发跨时空星辉共鸣",
    "settlementId": "settlement_starfall_observatory",
    "beaconArchetype": "hoshino_calculus_hexagram_slab",
    "arenaArchetypeId": "mana_aurora_hexagram_astrolabe",
    "bossBodyScaleClass": "large_elite",
    "terrainCausalDomain": "starfall_high_ridge",
    "defaultActiveOnBoot": false,
    "worldPos": {
      "x": 465.0,
      "y": 14.2,
      "z": -385.0
    },
    "recommendedLevel": 5,
    "requiresFlyingMount": false,
    "seasonRequirement": null,
    "preferredWeatherIds": [
      "isekai_mana_aurora_spore_tide"
    ],
    "weatherSpawnWeightMultiplier": 5.6,
    "sagaShortId": "saga_02",
    "sagaThreadId": "saga_02_otherworlder_hoshino_pocketwatch",
    "sagaTargetNodeId": "saga_02_node_2_roadside_hexagram",
    "earthlingActorsZh": [
      "星陨观星议会青年学者 塞拉斯",
      "三十年前异界先驱「星野」留下的星辉投影残响"
    ],
    "openingNarrativeZh": "夜幕之上升起横贯天穹的翠绿与幽紫双色魔素极光带，成千上万点无害的发光魔素孢子逆着重力自草甸缓缓飘向星空！在这场唯美如幻境的魔素极光孢子潮洗礼下，星陨高岭路畔一座沉寂多年的玄武岩六芒星古阵骤然苏醒，六根断柱同时射出湛蓝星辉光束！星陨观星议会的青年学者塞拉斯正蹲在中心石盘旁抓耳挠腮，对着古精灵符文外圈一串用钢凿新刻的奇异符号百思不得其解：太奇怪了！这些弯弯曲曲像拉长S形积分号与偏导数的异界算式绝非本大陆任何一国的魔法语，可每当极光波长扫过石盘，整座六芒阵竟全靠这串算式维持能量收敛而没有坍缩爆炸！你俯身借着极光端详石盘——心头顿时涌起一股跨越时空的强烈战栗！石盘边缘不仅刻着标准的拉格朗日天体轨道偏微分方程与傅里叶级数展开，右下角甚至还有一行洒脱的汉字与假名批注：致后来或许也会仰望这片极光的同乡，第三象限相位差记得代入双月引力常数修正！那是三十年前孤身穿越至此的异界理工科先驱星野亲手留下的时空路标！补完微积分边界解激活星辉共鸣、以真眼同调星野怀表开启暗格，还是注入魔力水晶瓶拓印全套异界魔导星图？飘舞的发光孢子在你指尖萦绕出点点星芒，三十年前异界先驱一锤一凿刻进坚硬玄武岩里的微积分符号在极光映照下熠熠生辉，仿佛跨越漫长岁月只为与今夜路过的你完成一次隔空击掌。",
    "sagaResonanceWhenPriorVisitedZh": "你怀中若携有星野星轨怀表或曾造访云顶浑天仪，怀表秒针在踏入六芒阵瞬间便以六十赫兹完美锁相，浮现出星野温和微笑的星光残影！",
    "choices": [
      {
        "id": "choice_v18_11_solve_hoshino_calculus_orbital_equation",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "SKILL_CHECK_D20",
        "skill": "奥秘",
        "ability": "INT",
        "dc": 15,
        "labelZh": "【破译微积分星轨】代入双月引力常数补完拉格朗日相位解，点亮六芒古阵完全共鸣",
        "shortLabelZh": "解开星野留给同乡的微积分谜题，引发极光星柱共鸣顿悟全力管制秘技",
        "summaryZh": "解开星野留给同乡的微积分谜题，引发极光星柱共鸣顿悟全力管制秘技",
        "resolutionNarrativeZh": "你拾起白垩石在第三象限空白处利落推演出双月摄动收敛值，将游标拨至π/6相位点！刹那间六道湛蓝光束合拢为通天极光星柱，石盘上方浮现出星野先驱留下的星辉语音残响：干得漂亮，同乡！愿你在这片美丽的异世界也能找到值得守护的伙伴！星辉灌顶之下你一举顿悟高阶战术管制奥义！",
        "failNarrativeZh": "双月潮汐小数位略差毫厘令光束闪烁消散，但塞拉斯仍根据你的推导草稿记下了珍贵的魔素收敛律。",
        "effects": {
          "prosperityDelta": 23,
          "unlockOverskillId": "overskill_full_control_encounter",
          "factionDeltas": {
            "starfall_arcanists": 28,
            "neutral_astral_monastic_order": 20,
            "wayfarer_guild": 14
          },
          "guildGp": 122,
          "goldDelta": 310,
          "xpDelta": 680,
          "items": [
            {
              "id": "mana_condenser_flask",
              "nameZh": "魔力浓缩水晶瓶",
              "count": 3
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 10,
          "factionDeltas": {
            "starfall_arcanists": 12
          },
          "guildGp": 48,
          "goldDelta": 115,
          "xpDelta": 270
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_02_otherworlder_hoshino_pocketwatch",
          "sagaShortId": "saga_02",
          "targetNodeId": "saga_02_node_2_roadside_hexagram",
          "flagId": "v18_event_11_hoshino_calculus_solved",
          "outcomeTone": "transdimensional_resonance",
          "echoTextZh": "路畔六芒古阵被成功补完的微积分星轨化作恒久守护坐标，星野跨越三十年的问候点亮了通往沉没尖塔的终极启示。"
        }
      },
      {
        "id": "choice_v18_11_true_sight_unlock_hexagram_time_capsule",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
        "trueSightAppraisal": true,
        "skill": "调查",
        "ability": "INT",
        "dc": 14,
        "labelZh": "【真眼启匣】以真眼捕捉石盘底部擒纵暗锁频率，开启星野封存三十年的时空胶囊",
        "shortLabelZh": "看穿六芒阵心隐藏的发条密码格，取出先驱留给后继穿越者的秘宝与鉴定手札",
        "summaryZh": "看穿六芒阵心隐藏的发条密码格，取出先驱留给后继穿越者的秘宝与鉴定手札",
        "resolutionNarrativeZh": "你在真眼灵视下发现方程末尾的常数恰好对应阵心暗格的四位齿轮密码，轻轻旋动石环后暗格弹开——里面完好封存着星野手绘的《迷宫魔素光学与真眼原理》及一尊精密迷宫核心星象仪！塞拉斯惊叹不已，与你共同抄录了这份无价瑰宝！",
        "failNarrativeZh": "极光脉冲掩盖了暗锁最后一格齿音，你虽未打开底层秘匣，却从表层凹槽收获了两枚高纯度魔晶。",
        "effects": {
          "prosperityDelta": 21,
          "factionDeltas": {
            "starfall_arcanists": 24,
            "neutral_clockwork_relic_expedition": 18
          },
          "guildGp": 114,
          "goldDelta": 295,
          "xpDelta": 640,
          "appraisedRelicItem": {
            "id": "relic_mad_archmage_dungeon_core_orrery",
            "nameZh": "狂乱大法师迷宫核星象仪",
            "count": 1
          },
          "items": [
            {
              "id": "relic_mad_archmage_dungeon_core_orrery",
              "nameZh": "狂乱大法师迷宫核星象仪",
              "count": 1
            },
            {
              "id": "scroll_isekai_true_sight_appraisal_tome",
              "nameZh": "异界秘卷：真眼鉴定进阶手札",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 9,
          "factionDeltas": {
            "starfall_arcanists": 11
          },
          "guildGp": 44,
          "goldDelta": 105,
          "xpDelta": 250
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_02_otherworlder_hoshino_pocketwatch",
          "sagaShortId": "saga_02",
          "targetNodeId": "saga_02_node_5_sunken_spire_revelation",
          "flagId": "v18_event_11_time_capsule_opened",
          "outcomeTone": "pioneer_inheritance",
          "echoTextZh": "六芒阵底开启的三十年时空胶囊证实星野并非迷失身亡，而是主动深入沉没尖塔稳定了整座大陆的魔素潮汐。"
        }
      },
      {
        "id": "choice_v18_11_brew_glowing_spore_aurora_tea_for_scholars",
        "approach": "CRAFT_DELIVERY",
        "isekaiPathType": "MONSTER_CUISINE_FEEDING",
        "labelZh": "【极光孢露饮】采集无害极光魔素孢子与浓缩魔力瓶调配温热星辉饮，助学者通宵拓图",
        "shortLabelZh": "以异世界炼金茶饮恢复全员法力并凝定极光星图，获永久奥术豁免祝福",
        "summaryZh": "以异世界炼金茶饮恢复全员法力并凝定极光星图，获永久奥术豁免祝福",
        "requirements": {
          "minCookingLevel": 1,
          "acceptedDishTags": [
            "tea",
            "soup",
            "sweet",
            "herb",
            "mana",
            "handmade_meal"
          ],
          "minDishStars": 1,
          "fallbackAllowRawIngredients": [
            "mana_condenser_flask",
            "moonpetal_herb",
            "highland_honey"
          ]
        },
        "resolutionNarrativeZh": "你用洁净铜壶接取飘落的发光极光露珠，兑入月瓣灵草与蜂蜜慢煨成泛着星蓝涟漪的极光暖茶。塞拉斯饮后头脑清明百倍，与你一鼓作气拓印下整幅六芒微积分星轨，浩瀚魔素余晖亦为全队烙下星辉护佑！",
        "effects": {
          "prosperityDelta": 20,
          "factionDeltas": {
            "starfall_arcanists": 24,
            "emerald_circle_druids": 14
          },
          "guildGp": 106,
          "goldDelta": 260,
          "xpDelta": 610,
          "permanentBlessing": {
            "id": "blessing_mana_aurora_astral_clarity",
            "nameZh": "魔素极光星辉澄明祝福",
            "effectZh": "奥秘与调查检定永久 +2，极光与夜间环境下法术专注豁免增强"
          }
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_02_otherworlder_hoshino_pocketwatch",
          "sagaShortId": "saga_02",
          "targetNodeId": "saga_02_node_1_observatory_rumor",
          "flagId": "v18_event_11_aurora_starchart_rubbed",
          "outcomeTone": "scholarly_triumph",
          "echoTextZh": "完整拓印的六芒微积分星图送抵星陨观星台后，老台长激动得彻夜未眠，终于解开了星野当年留下的半页残稿。"
        }
      },
      {
        "id": "choice_v18_11_guild_aurora_telemetry_station_pact",
        "approach": "GUILD_PRIVILEGE",
        "isekaiPathType": "DIPLOMATIC_ALLIANCE_PRIVILEGE",
        "minGuildRank": "B",
        "labelZh": "【B阶极光观测站】凭公会耀金以上铭牌与星陨议会共建《魔素极光常设观测桩》",
        "shortLabelZh": "设立永久极光魔力收集站，每日稳定产出魔力浓缩分红与星陨议会高额声望",
        "summaryZh": "设立永久极光魔力收集站，每日稳定产出魔力浓缩分红与星陨议会高额声望",
        "resolutionNarrativeZh": "你出示B阶公会铭牌，现场批拨经费与塞拉斯在六芒古阵外围立起四座导魔避雷铜桩，在不破坏星野手迹的前提下将溢流极光转化为精纯魔力瓶！星陨议会与你签署联合运营契约，每日为你结算丰厚魔导专利分红！",
        "effects": {
          "prosperityDelta": 24,
          "taxFreeContract": {
            "contractId": "contract_starfall_mana_aurora_telemetry",
            "titleZh": "《星陨六芒古阵魔素极光凝萃联合契》",
            "settlementId": "settlement_starfall_observatory",
            "dailyDividendGold": 58,
            "perkZh": "奥术卷轴与鉴定耗材采购减免 20%，每日获得极光魔力凝萃分红 58 金镑"
          },
          "factionDeltas": {
            "starfall_arcanists": 26,
            "wayfarer_guild": 18,
            "neutral_astral_monastic_order": 14
          },
          "guildGp": 116,
          "goldDelta": 275,
          "xpDelta": 630
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_02_otherworlder_hoshino_pocketwatch",
          "sagaShortId": "saga_02",
          "targetNodeId": "saga_02_node_2_roadside_hexagram",
          "flagId": "v18_event_11_aurora_station_established",
          "outcomeTone": "arcane_infrastructure",
          "echoTextZh": "六芒古阵极光观测站每逢魔素潮汐便亮起温暖星灯，成为剑湾夜行旅人仰望异界先驱智慧的灯塔。"
        }
      }
    ]
  },
  {
    "id": "enc_v18_12_fallen_sky_island_roast_meat_dragon_tablet",
    "slot": 32,
    "category": "OVERSKILL_ENLIGHTENMENT",
    "titleZh": "《从云端浮空岛坠落的“散发烤肉香的龙语石板”》",
    "subtitleZh": "天降冒烟玄武巨碑吓坏乡勇，走近一闻竟是焦香扑鼻的古龙王私房蜂蜜迷迭香炙肉食谱",
    "summaryZh": "高地草甸坠落一块滚烫冒烟的浮空岛龙语石板，非但不是灭世碑文，反而散发着顶级烤肉浓香",
    "briefZh": "浮空岛坠落散发诱人烤肉香的龙语石板，破译或现场炙肉可联动云端龙宴传说",
    "settlementId": "anchor_high_town",
    "beaconArchetype": "fallen_draconic_bbq_menu_stele",
    "arenaArchetypeId": "scorched_dragon_impact_crater",
    "bossBodyScaleClass": "large_elite",
    "terrainCausalDomain": "fault_plateau_meadow",
    "defaultActiveOnBoot": true,
    "worldPos": {
      "x": 585.0,
      "y": 18.5,
      "z": -295.0
    },
    "recommendedLevel": 4,
    "requiresFlyingMount": false,
    "seasonRequirement": null,
    "sagaShortId": "saga_11",
    "sagaThreadId": "saga_11_sky_island_dragon_recipe_griffon_knight",
    "sagaTargetNodeId": "saga_11_node_1_fallen_meteor_tablet_rumor",
    "earthlingActorsZh": [
      "退役皇家狮鹫老骑士 盖尔文",
      "举盾戒备的草甸民兵队长",
      "两头闻香盘旋的云端双足飞龙幼兽"
    ],
    "openingNarrativeZh": "轰隆一声闷响震落松枝晨露，一块长逾七尺、边缘镶嵌着浮空风晶的暗金玄武岩石板刚从万尺云海之上的浮空古岛坠入草甸浅坑！石板表面铭刻着百余枚赤红发亮的太古龙语楔形符文，滚滚白烟直冲半空，吓得赶来查看的当地民兵队长举着铁盾连连后退，颤声高喊这是古红龙王降下的灭世天罚诅咒碑！然而退役多年的皇家狮鹫老骑士盖尔文却拄着长枪站在坑沿使劲嗅了嗅鼻子，一脸困惑地嘀咕：奇了怪了……老夫年轻时骑狮鹫巡弋云海闻过这股味儿，怎的这天罚石板闻起来一点硫磺毒气都没有，反倒全是焦糖蜂蜜、高山迷迭香、粗粒岩盐和七分熟炙烤飞龙肋排的美拉德油脂焦香？！你忍俊不禁地踏入温热浅坑近前细看——这块玄武石板正面凿有排油导脂槽，背面嵌着恒温二百四十度的火龙晶核，分明是云端浮空岛上某位讲究生活品质的古龙族大厨失手掉下来的【龙焰铁板烧炙肉石盘兼私房食谱碑】！此时云层上方传来两声清脆稚嫩的龙吟，两头贪吃的双足飞龙幼兽正循着石板飘出的诱人烤肉香俯冲盘旋！用真眼破译古龙语炙肉秘方、趁着石板恒温余热当场煎烤厚切魔物肉排投喂共飨，还是击退抢食飞龙夺下龙晶石心？石板导油槽里残留的琥珀色香草肉汁仍在高温下微微冒泡，浓郁得化不开的炙烤异香引得民兵队列里接连响起吞咽口水的声音，这场由一块古龙铁板烧引发的乌龙危机正等待行家揭晓谜底。",
    "sagaResonanceWhenPriorVisitedZh": "你此前在皇家马厩或沉没膳房接触过老狮鹫骑士的云端龙宴往事，刚看第一行龙语便笑着念出了《七段龙息蜂蜜封煎法》的标题！",
    "choices": [
      {
        "id": "choice_v18_12_true_sight_decipher_draconic_bbq_rubric",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
        "trueSightAppraisal": true,
        "skill": "奥秘",
        "ability": "INT",
        "dc": 14,
        "labelZh": "【真眼译龙谱】当众破译石板太古龙语——竟是天空古龙王的《七火候蜂蜜炙排秘谱》",
        "shortLabelZh": "揭穿所谓灭世天罚碑实为古龙铁板烧菜谱，解锁传奇龙焰牛排秘卷与料理本草",
        "summaryZh": "揭穿所谓灭世天罚碑实为古龙铁板烧菜谱，解锁传奇龙焰牛排秘卷与料理本草",
        "resolutionNarrativeZh": "你开启真眼逐句朗读出石板上的古龙语：切三指厚飞龙背肉，先以雪山岩盐静置百息，再借二百四十度玄武石板封锁肉汁，末淋野蜂蜜与迷迭香……举盾如临大敌的民兵们听得面面相觑继而哄堂大笑！老骑士盖尔文激动得热泪盈眶——这正是他年轻时与云端龙骑士盟友共尝过的传说龙宴！你完整拓下【龙焰封煎古龙排食谱】并获赠迷宫美食宝典！",
        "failNarrativeZh": "几处生僻龙语火候词未能直译，但你证实了石板无害且自带恒温烤盘魔纹，彻底消除了村落恐慌。",
        "effects": {
          "prosperityDelta": 21,
          "factionDeltas": {
            "wayfarer_guild": 20,
            "starfall_arcanists": 18,
            "border_wardens": 16
          },
          "guildGp": 105,
          "goldDelta": 265,
          "xpDelta": 560,
          "unlockedRecipes": [
            "recipe_isekai_dragon_steak_flambe"
          ],
          "items": [
            {
              "id": "scroll_isekai_dragon_steak_flambe_recipe",
              "nameZh": "异界秘卷：龙焰封煎古龙排食谱",
              "count": 1
            },
            {
              "id": "relic_senshi_labyrinth_gourmet_codex",
              "nameZh": "矮人森西百味魔物料理手札",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 9,
          "factionDeltas": {
            "wayfarer_guild": 10
          },
          "guildGp": 42,
          "goldDelta": 100,
          "xpDelta": 220
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_11_sky_island_dragon_recipe_griffon_knight",
          "sagaShortId": "saga_11",
          "targetNodeId": "saga_11_node_3_sunken_pantry_draconic_translation",
          "flagId": "v18_event_12_draconic_bbq_tablet_translated",
          "outcomeTone": "legendary_gourmet_revelation",
          "echoTextZh": "天降龙语烤肉碑的完整译本让皇家狮鹫老骑士重燃壮志，为乘狮鹫登临浮空岛重现昔日云端龙宴补齐了最后一道秘方。"
        }
      },
      {
        "id": "choice_v18_12_sear_monster_steaks_on_warm_dragon_slate",
        "approach": "CRAFT_DELIVERY",
        "isekaiPathType": "MONSTER_CUISINE_FEEDING",
        "labelZh": "【借碑炙肉】趁龙语石板二百四十度恒温余热，现刷蜂蜜香草煎烤厚切魔物肉排犒赏众人与幼龙",
        "shortLabelZh": "把天降神碑当顶级铁板烧烤台，喂饱盘旋飞龙幼兽与老狮鹫骑士赢取永久龙胃赐福",
        "summaryZh": "把天降神碑当顶级铁板烧烤台，喂饱盘旋飞龙幼兽与老狮鹫骑士赢取永久龙胃赐福",
        "requirements": {
          "minCookingLevel": 1,
          "acceptedDishTags": [
            "steak",
            "rib",
            "roast",
            "meat",
            "honey",
            "handmade_meal"
          ],
          "minDishStars": 1,
          "fallbackAllowRawIngredients": [
            "portable_camp_iron_pot_kit",
            "highland_honey"
          ]
        },
        "resolutionNarrativeZh": "你刷净石板导油槽，将厚切魔物肉排往二百四十度恒温龙晶石面上啪地一放——美拉德焦香轰然炸裂！你抛起两块淋满蜂蜜焦汁的烤肉喂给低空盘旋的双足飞龙幼兽，小飞龙欢快接住吞下，竟丢下两枚亮晶晶的云端风晶回礼；老骑士盖尔文咬下一口热肉老泪纵横，高呼正是五十年前云端盟宴的味道！",
        "effects": {
          "prosperityDelta": 23,
          "factionDeltas": {
            "border_wardens": 22,
            "wayfarer_guild": 22,
            "copperanvil_dwarves": 14
          },
          "guildGp": 112,
          "goldDelta": 250,
          "xpDelta": 590,
          "unlockedRecipes": [
            "recipe_isekai_dragon_steak_flambe"
          ],
          "permanentBlessing": {
            "id": "blessing_sky_dragon_ironplate_vigor",
            "nameZh": "云端龙焰铁板烧强健赐福",
            "effectZh": "食用烤肉与汤锅类魔物料理时生命上限增益额外提升，火焰抗性豁免 +1"
          },
          "items": [
            {
              "id": "scroll_isekai_dragon_steak_flambe_recipe",
              "nameZh": "异界秘卷：龙焰封煎古龙排食谱",
              "count": 1
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_11_sky_island_dragon_recipe_griffon_knight",
          "sagaShortId": "saga_11",
          "targetNodeId": "saga_11_node_5_last_cloud_feast_flight",
          "flagId": "v18_event_12_cloud_feast_aroma_recreated",
          "outcomeTone": "nostalgic_feast",
          "echoTextZh": "草甸上重现的七分火候龙焰烤肉香唤醒了皇家马厩老狮鹫的斗志，一人一骑终于再度振翼冲上云霄赴约。"
        }
      },
      {
        "id": "choice_v18_12_transcribe_thermal_runes_for_griffon_stables",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "SKILL_CHECK_D20",
        "skill": "历史",
        "ability": "INT",
        "dc": 14,
        "labelZh": "【拓印恒温龙纹】测绘石板背面的浮空风晶减震阵与恒温火纹，分送狮鹫马厩与矮人炉匠",
        "shortLabelZh": "将古龙族恒温炊具魔纹转化为实用工坊技术，赢得矮人与狮鹫骑士团双重厚赏",
        "summaryZh": "将古龙族恒温炊具魔纹转化为实用工坊技术，赢得矮人与狮鹫骑士团双重厚赏",
        "resolutionNarrativeZh": "你细致拓下石板背面的风晶缓降回路与恒温导热符文，铜砧炉匠据此改良出永不糊底的行军恒温烤盘，盖尔文也将石板妥善运回皇家狮鹫马厩供奉，两大阵营联名向你奉上重金与魔核镶嵌手册！",
        "failNarrativeZh": "石板余温烫卷了半张拓纸，但核心恒温符文已被你准确默记，依然换回一笔可观的学术赏金。",
        "effects": {
          "prosperityDelta": 20,
          "factionDeltas": {
            "copperanvil_dwarves": 22,
            "border_wardens": 20,
            "starfall_arcanists": 14
          },
          "guildGp": 100,
          "goldDelta": 290,
          "xpDelta": 540,
          "items": [
            {
              "id": "scroll_isekai_weapon_core_inlay_manual",
              "nameZh": "异界秘卷：魔核兵装镶嵌图谱",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 9,
          "factionDeltas": {
            "copperanvil_dwarves": 10
          },
          "guildGp": 40,
          "goldDelta": 110,
          "xpDelta": 220
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_11_sky_island_dragon_recipe_griffon_knight",
          "sagaShortId": "saga_11",
          "targetNodeId": "saga_11_node_2_royal_stable_old_griffon",
          "flagId": "v18_event_12_tablet_delivered_to_royal_stable",
          "outcomeTone": "artisan_innovation",
          "echoTextZh": "运抵皇家马厩的恒温龙语石板让年迈狮鹫嗅到了熟悉的浮空岛气息，久违地发出了穿云长唳。"
        }
      },
      {
        "id": "choice_v18_12_repel_hungry_wyverns_claim_dragon_prism",
        "approach": "MARTIAL_TACTICAL",
        "isekaiPathType": "MARTIAL_TACTICAL",
        "labelZh": "【剑慑飞龙】跃上石板正面击退俯冲抢食的双足飞龙幼兽，撬取恒温炎龙晶核",
        "shortLabelZh": "以凌厉剑技惊退两头贪嘴飞龙，夺取石板核心高阶龙炎晶与上等飞龙里脊肉",
        "summaryZh": "以凌厉剑技惊退两头贪嘴飞龙，夺取石板核心高阶龙炎晶与上等飞龙里脊肉",
        "resolutionNarrativeZh": "面对俯冲扑向石板的两头双足飞龙幼兽，你踏碑腾空连出两记重斩震偏龙爪，剑风削下数片飞龙脆鳞而不伤其性命！两头幼兽知难而退飞回云海，民兵们欢呼雷动，你从石板底座顺利取出一枚炽热夺目的古炎龙晶核！",
        "effects": {
          "prosperityDelta": 18,
          "factionDeltas": {
            "border_wardens": 24,
            "wayfarer_guild": 16
          },
          "guildGp": 108,
          "goldDelta": 325,
          "xpDelta": 580,
          "items": [
            {
              "id": "monster_core_sss_flame_dragon_heart",
              "nameZh": "SSS阶古炎龙王心核",
              "count": 1
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_11_sky_island_dragon_recipe_griffon_knight",
          "sagaShortId": "saga_11",
          "targetNodeId": "saga_11_node_4_sky_island_wyvern_oven_hunt",
          "flagId": "v18_event_12_wyvern_juveniles_repelled",
          "outcomeTone": "sky_hunter_valor",
          "echoTextZh": "你在草甸一剑震退云端飞龙的壮举传至狮鹫骑兵营，盖尔文力荐由你担任登临浮空岛寻访古龙石窑的护航先锋。"
        }
      }
    ]
  },
  {
    "id": "enc_isekai_33",
    "slot": 33,
    "category": "CULINARY_DIPLOMACY",
    "stratumFloor": 2,
    "stratumId": "stratum_2_bioluminescent_giant_mushroom_gorge",
    "subterraneanHouseId": "underground_stream_watermill_house",
    "titleZh": "《F2 暗河水车磨坊的走路菇群堵渠事件》",
    "subtitleZh": "三十余只迁徙走路菇抱团卡停地下木轮水车，疏通收获肥美菇足、史莱姆凝胶润轴还是改装自动切片流水线",
    "summaryZh": "地下二层荧光巨蕈溪谷的暗河水车磨坊遭迁徙走路菇群堵渠停摆，可无损收获走路菇双足、以史莱姆凝胶润轴或改装水力切菇机",
    "briefZh": "协助F2暗河水车磨坊化解走路菇群堵渠危机，联动史莱姆净水工程与地下魔物料理食材链",
    "settlementId": "settlement_myconid_grotto",
    "beaconArchetype": "slime_sluice_purification_basin",
    "arenaArchetypeId": "slime_aqueduct_sluice_gate",
    "bossBodyScaleClass": "humanoid_party",
    "terrainCausalDomain": "alluvial_aqueduct_plain",
    "defaultActiveOnBoot": true,
    "worldPos": {
      "x": -245,
      "y": 4.8,
      "z": -215
    },
    "recommendedLevel": 3,
    "requiresFlyingMount": false,
    "seasonRequirement": null,
    "preferredWeatherIds": [
      "monsoon_downpour_storm",
      "isekai_mana_aurora_spore_tide"
    ],
    "sagaShortId": "saga_09",
    "sagaThreadId": "saga_09_slime_aqueduct_purification_project",
    "sagaTargetNodeId": "saga_09_node_5_emerald_slime_protection_edict",
    "earthlingActorsZh": [
      "F2暗河水车磨坊主 老麦肯",
      "水务司巡渠学徒 诺亚",
      "蹲在石渠边画解剖速写的莱奥·铁釜与森西·岩炉",
      "三十余只卡在木轮叶片槽里蹬腿的肥硕走路菇"
    ],
    "openingNarrativeZh": "顺着地下二层荧光巨蕈森林潺潺流淌的幽蓝暗河一路下行，一座依托天然石灰岩跌水筑起的【地下暗河木轮水车磨坊小屋】赫然映入眼帘。本该昼夜轰鸣、为浅层探窟营地碾磨烘烤蕈粉与黑麦的巨型橡木水轮此刻却发出令人牙酸的嘎吱闷响，死死卡在半空中动弹不得！白发苍苍的磨坊主老麦肯挽着裤腿站在石砌引水渠边急得直跺脚，水务司派来测绘地下暗河水质的巡渠学徒诺亚正用长竹竿小心翼翼地试探叶槽——原来受上层雨季渗水与孢子繁殖潮驱使，整整三十多只伞盖圆润如白玉小圆盾、长着一双白白胖胖小短腿的【肥硕走路菇】顺着暗河漂流迁徙，结果在磨坊进水闸口挤作一团，一只接一只卡进了橡木水轮的十二格叶片斗槽与铸铁主轴缝隙里！这些脾气温顺却有点呆头呆脑的菌类魔物正蹬着肉乎乎的双足扑腾水花，溅起的地下泉水把屋檐下晾晒的麦袋都打湿了半边。一旁闻讯赶来的莱奥·铁釜双眼放光地趴在石栏杆上，一边咽口水一边翻开魔物图鉴小声惊叹这批喝矿泉暗河水长大的走路菇双足纤维紧实得堪比上等散养嫩鸡腿；矮人厨师森西·岩炉则捋着浓密胡须蹲在轴座旁细听摩擦声，敏锐指出不仅叶槽堵满了菌群，水车生铁轴套也被地下酸腐淤泥锈蚀卡涩，若贸然用蛮力硬撬只怕会折断百年橡木轮辐、把整群鲜嫩好食材碾成沾满铁锈泥沙的烂泥！是开启泄压暗阀替磨坊主温柔疏通叶槽并无损收获肥美走路菇双足，还是调配纯净史莱姆高弹凝胶替水车主轴去锈润滑以呼应地表引水渠净水工程，抑或联合铜齿探窟团把水轮副轴改装成全自动水力切菇烘片机？暗河幽蓝荧光映照着水车叶片间一排排乱蹬的白胖小短腿，磨坊石灶上的黑铁汤锅已经烧开了清冽山泉，只等你拍板定下最巧妙的破局之策。",
    "sagaResonanceWhenPriorVisitedZh": "水务司学徒诺亚一眼认出你正是此前协助青衫官莱纳斯促成《翡翠净水史莱姆保护与引水渠净化令》的功臣，连忙捧出随身密封的一罐高纯度翡翠史莱姆凝胶供你随时调配！",
    "choices": [
      {
        "id": "choice_isekai_33_unclog_wheel_harvest_plump_shroom_feet",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "SKILL_CHECK_D20",
        "skill": "自然",
        "ability": "WIS",
        "dc": 13,
        "labelZh": "【顺渠疏轮】开启副渠泄压木闸减缓水流，顺着菌褶纹理无损抱出走路菇群并收获肥美菇足",
        "shortLabelZh": "保住百年橡木水轮完好运转，放归幼菇并无损收获一满筐毫无泥腥的极品走路菇双足",
        "summaryZh": "顺应暗河水压与菌类习性温和疏通水轮，零损伤恢复磨坊碾粉并获赠大筐顶级走路菇双足食材",
        "resolutionNarrativeZh": "你示意诺亚先拉起上游三寸分流木闸卸去急流冲力，随后沿着森西指点的菌伞受力方向，顺着橡木叶片榫槽将卡住的走路菇一只只稳稳托出！那些尚未成年的小走路菇一落地便迈着小短腿欢天喜地逃回荧光蕈林，而八只最为肥硕饱满、在暗河矿泉中洗得雪白粉嫩的成年走路菇则被森西利落地切下鲜嫩双足与厚实菌伞，连一丝铁锈泥沙都未沾染！水轮重获自由后轰隆隆欢快转动起来，老麦肯笑得合不拢嘴，当场装满两大袋新磨荧光蕈麦粉与极品走路菇鲜肉奉上！",
        "failNarrativeZh": "几只受惊的走路菇蹬腿溅了你一身凉水并趁乱溜走大半，但你依然稳妥救下了橡木水轮并收获了数只肥嫩菇足。",
        "effects": {
          "prosperityDelta": 19,
          "factionDeltas": {
            "myconid_spore_choir": 22,
            "wayfarer_guild": 18,
            "emerald_circle_druids": 14
          },
          "guildGp": 96,
          "goldDelta": 235,
          "xpDelta": 520,
          "unlockedRecipes": [
            "recipe_isekai_walking_mushroom_stew"
          ],
          "items": [
            {
              "id": "ingredient_f2_mineral_walking_shroom_feet",
              "nameZh": "暗河矿泉肥美走路菇双足",
              "count": 6
            },
            {
              "id": "scroll_isekai_walking_shroom_foot_broth",
              "nameZh": "地下磨坊秘谱：鲜撕走路菇双足清汤",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 9,
          "factionDeltas": {
            "myconid_spore_choir": 10,
            "wayfarer_guild": 8
          },
          "guildGp": 42,
          "goldDelta": 95,
          "xpDelta": 215
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_09_slime_aqueduct_purification_project",
          "sagaShortId": "saga_09",
          "targetNodeId": "saga_09_node_2_aqueduct_water_tasting",
          "flagId": "v18_enc_33_watermill_shrooms_unclogged_cleanly",
          "outcomeTone": "ecological_harmony",
          "echoTextZh": "F2暗河磨坊零损伤疏通走路菇迁徙潮的佳话顺着水务司巡渠网传回高城，证实地下暗河矿泉生态正处于百年来最澄澈旺盛的状态。"
        }
      },
      {
        "id": "choice_isekai_33_slime_gel_lubricate_axle_saga09",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
        "trueSightAppraisal": true,
        "skill": "调查",
        "ability": "INT",
        "dc": 14,
        "labelZh": "【真眼史莱姆润轴】看穿生铁轴套酸蚀抱死病根，涂抹翡翠净水史莱姆高弹凝胶去锈润滑",
        "shortLabelZh": "以真眼锁定水车主轴酸垢卡点，借翡翠史莱姆凝胶吞噬铁锈并形成静音耐水润滑膜",
        "summaryZh": "呼应saga_09引水渠史莱姆工程，用纯净史莱姆凝胶根治地下磨坊主轴锈蚀并提升三成转速",
        "resolutionNarrativeZh": "你开启真眼凝视水轮中心幽暗的铸铁轴承座，一眼看穿真正令水轮彻底锁死的并非柔软的走路菇，而是上游铁矿渗水在轴瓦内结出的暗红硫酸铁锈痂！你取出高纯度翡翠净水史莱姆凝胶注入轴套缝隙——晶莹微弹的苍青凝胶迅速包裹并溶解掉酸腐铁锈，还在生铁轴颈与橡木毂之间凝成一层水冲不散的零摩擦生物润滑膜！伴随着轻盈柔顺的流水声，巨型水轮转速较往昔暴增三成且悄无声息，卡在槽里的走路菇顺着柔滑水膜扑通扑通滚进接料竹篓！诺亚激动地将这一地下水利养护奇效载入水务司正式典籍！",
        "failNarrativeZh": "凝胶调配浓度略稀，多涂抹了两遍才彻底化开陈年锈痂，水车主轴终于恢复顺滑轻快的运转。",
        "effects": {
          "prosperityDelta": 22,
          "factionDeltas": {
            "wayfarer_guild": 22,
            "copperanvil_dwarves": 18,
            "myconid_spore_choir": 16
          },
          "guildGp": 108,
          "goldDelta": 270,
          "xpDelta": 560,
          "permanentBlessing": {
            "id": "blessing_emerald_slime_hydro_bearing",
            "nameZh": "翡翠凝胶静音水轮机巧祝福",
            "effectZh": "机关拆解、调查检定与涉水行军豁免永久 +1，免疫地下酸泥迟缓"
          },
          "items": [
            {
              "id": "utility_emerald_slime_bearing_grease",
              "nameZh": "翡翠史莱姆高弹润轴凝胶罐",
              "count": 2
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 10,
          "factionDeltas": {
            "wayfarer_guild": 10
          },
          "guildGp": 45,
          "goldDelta": 110,
          "xpDelta": 230
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_09_slime_aqueduct_purification_project",
          "sagaShortId": "saga_09",
          "targetNodeId": "saga_09_node_5_emerald_slime_protection_edict",
          "flagId": "v18_enc_33_slime_gel_watermill_lubricated",
          "outcomeTone": "ingenious_biomimicry",
          "echoTextZh": "翡翠净水史莱姆凝胶在F2地下磨坊展现出的惊人除锈润轴功效，令青衫官莱纳斯向四国水车磨坊全面推广这一生态养护新法。"
        }
      },
      {
        "id": "choice_isekai_33_convert_waterwheel_auto_slicer_line",
        "approach": "GUILD_PRIVILEGE",
        "isekaiPathType": "DIPLOMATIC_ALLIANCE_PRIVILEGE",
        "minGuildRank": "C",
        "labelZh": "【C阶水车自动切片机】凭公会铭牌联手铜齿工匠加装副轴导槽，改装为水力走路菇自动切片烘房",
        "shortLabelZh": "将水车副轴升级为全自动无损修剪菌伞薄片的水力流水线，每日坐享地下烘菇干粮分红",
        "summaryZh": "把堵渠危机转化为半自动水力菌片加工坊，建立地下探窟冒险者干粮稳定供应链",
        "resolutionNarrativeZh": "你亮出C阶公会铭牌召集附近驻点的铜齿探窟团机巧匠人，采纳森西关于菌伞厚薄均匀度的苛刻标准，在水轮外侧加装了一条带螺旋缓冲木滑道与等距精钢薄刃的副轴传动架！成群结队涌来的走路菇滑过导槽时，仅被轻巧削去顶层老厚外伞皮便毫发无伤地滑回下游浅滩继续生长，而切得薄如蝉翼、厚薄分毫不差的雪白菌片则顺着水力传送带直入地热余温烘箱！老麦肯与公会补给站当场同你签下《F2暗河水力烘菇干粮专供契》，每日为你结算丰厚专利分红！",
        "effects": {
          "prosperityDelta": 24,
          "taxFreeContract": {
            "contractId": "contract_f2_watermill_shroom_auto_slicer",
            "titleZh": "《F2暗河水车自动切菇烘房联合经营契》",
            "settlementId": "settlement_myconid_grotto",
            "dailyDividendGold": 54,
            "perkZh": "地下安全屋干粮与菌菇食材采购减免 20%，每日获得水力烘菇工坊分红 54 金镑"
          },
          "factionDeltas": {
            "wayfarer_guild": 24,
            "copperanvil_dwarves": 22,
            "myconid_spore_choir": 14
          },
          "guildGp": 115,
          "goldDelta": 280,
          "xpDelta": 590,
          "unlockUndergroundSafeHouseIntelNetwork": true
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_09_slime_aqueduct_purification_project",
          "sagaShortId": "saga_09",
          "targetNodeId": "saga_09_node_3_sunken_dyeworks_forty_tanks",
          "flagId": "v18_enc_33_waterwheel_auto_shroom_slicer_built",
          "outcomeTone": "industrial_culinary_marvel",
          "echoTextZh": "F2暗河磨坊首创的水车自动切片烘房让过往探窟小队随时能买到脆香耐储的脱水走路菇片，成为地下二层最受欢迎的打卡奇观。"
        }
      },
      {
        "id": "choice_isekai_33_ironpot_shroom_foot_stew_feast",
        "approach": "CRAFT_DELIVERY",
        "isekaiPathType": "MONSTER_CUISINE_FEEDING",
        "labelZh": "【鲜炖菇足锅】疏通水渠后借磨坊石灶与森西同烹黄油岩盐手撕走路菇双足浓汤犒劳众人",
        "shortLabelZh": "以黄油煎封走路菇双足再兑暗河矿泉慢煨成奶白鲜汤，恢复全员精力并获赠食谱",
        "summaryZh": "在地下磨坊石灶现场烹制媲美老母鸡汤的走路菇双足浓汤，赢得磨坊村邻与森西高度赞誉",
        "requirements": {
          "minCookingLevel": 1,
          "acceptedDishTags": [
            "mushroom",
            "stew",
            "soup",
            "hotpot",
            "butter",
            "handmade_meal"
          ],
          "minDishStars": 1,
          "fallbackAllowRawIngredients": [
            "portable_camp_iron_pot_kit",
            "butter_pat",
            "rock_salt"
          ]
        },
        "resolutionNarrativeZh": "你将刚从叶槽救出的几只成年肥硕走路菇双足顺着纵向肌理手撕成晶莹粗丝，投入森西擦得锃亮的黑铁大锅中以金黄黄油煎出浓郁坚果焦香，再舀入三瓢F2暗河富矿清泉与少许荧光岩盐文火慢煨！短短一刻钟，锅盖掀开时奶白醇厚的鲜菌浓汤香气席卷整座地下溪谷——莱奥捧着木碗喝得连连感叹比王都老母鸡汤还要鲜甜弹牙，老麦肯一碗热汤下肚腰腿寒气尽消，当即把祖传的暗河磨坊窖藏香料匣双手相赠！",
        "effects": {
          "prosperityDelta": 21,
          "factionDeltas": {
            "myconid_spore_choir": 20,
            "wayfarer_guild": 20,
            "emerald_circle_druids": 16
          },
          "guildGp": 104,
          "goldDelta": 245,
          "xpDelta": 575,
          "unlockedRecipes": [
            "recipe_isekai_walking_mushroom_stew"
          ],
          "permanentBlessing": {
            "id": "blessing_f2_millstream_shroom_broth_vitality",
            "nameZh": "暗河水车鲜菌浓汤健步赐福",
            "effectZh": "地下迷宫探索时耐力消耗降低，食用菌菇与汤羹料理额外回复生命值"
          },
          "items": [
            {
              "id": "dish_f2_butter_walking_shroom_foot_pot",
              "nameZh": "三星黄油手撕走路菇双足煲",
              "count": 2
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_09_slime_aqueduct_purification_project",
          "sagaShortId": "saga_09",
          "targetNodeId": "saga_09_node_1_high_town_well_controversy",
          "flagId": "v18_enc_33_mill_shroom_broth_shared",
          "outcomeTone": "warm_hearth_camaraderie",
          "echoTextZh": "用暗河活水炖出的奶白走路菇浓汤彻底打消了边城居民对地下水源的偏见，连挑剔的老磨坊主都成了净水工程的头号拥护者。"
        }
      }
    ]
  },
  {
    "id": "enc_isekai_34",
    "slot": 34,
    "category": "CULINARY_DIPLOMACY",
    "stratumFloor": 4,
    "stratumId": "stratum_4_dwarven_geothermal_terraces",
    "subterraneanHouseId": "orc_forager_timber_granary_hut",
    "titleZh": "《半兽人主厨格鲁姆与森西的地下铁锅品鉴赛》",
    "subtitleZh": "精金圆底大铁锅对决岩洞窖藏蓝纹羊奶酪，用已解锁魔物食材打通跨邦御膳产业链",
    "summaryZh": "在地下四层安全石庐与半兽人储粮棚屋交界处，半兽人主厨格鲁姆与矮人森西展开铁锅品鉴切磋，邀请你以魔物食材搭蓝纹奶酪参赛",
    "briefZh": "携魔物食材搭配蓝纹奶酪参与格鲁姆与森西的地下铁锅品鉴赛，联动saga_01跨邦御膳产业链",
    "settlementId": "settlement_copperanvil_hold",
    "beaconArchetype": "orc_forager_cheese_salt_table",
    "arenaArchetypeId": "labyrinth_threshold_ironpot_camp",
    "bossBodyScaleClass": "humanoid_party",
    "terrainCausalDomain": "mountain_ore_quarry",
    "defaultActiveOnBoot": true,
    "worldPos": {
      "x": -365,
      "y": 9.2,
      "z": -145
    },
    "recommendedLevel": 4,
    "requiresFlyingMount": false,
    "seasonRequirement": null,
    "sagaShortId": "saga_01",
    "sagaThreadId": "saga_01_golden_country_chef",
    "sagaTargetNodeId": "saga_01_node_3_mill_monster_chef",
    "earthlingActorsZh": [
      "友善半兽人厨师 格鲁姆",
      "矮人魔物料理师 森西·岩炉",
      "流亡御厨特派试味官 副司膳克拉拉",
      "围坐石桌举着木勺候审的玛露·星叶与铜齿探窟团众猎手"
    ],
    "openingNarrativeZh": "刚踏入地下四层矮人地热梯田与【地下半兽人木栅储粮棚屋】相连的避风石坪，一股混合着浓郁发酵乳酪咸香、焦化洋葱甜香与大蝎子高汤鲜香的热浪便扑面而来！石坪中央并排架着两口热气腾腾的厚壁黑铁大锅：左边是系着干净亚麻围裙、獠牙间挂着爽朗笑容的友善半兽人主厨格鲁姆，他正用一柄宽背骨刀撬开整轮窖藏满三年的【岩洞青霉蓝纹羊奶酪】，豪迈主张真正的地下硬菜就该靠重盐重酪与猛火岩烤镇住魔物腥气；右边则是把精金盾牌改造成导热圆底锅的矮人森西·岩炉，他正一板一眼地撇去大蝎子与海蛇高汤表面的浮沫，坚持唯有文火吊出食材本味、再辅以根茎蔬菜均衡营养才是迷宫长生之道！受流亡御厨雷蒙委托下井寻访珍稀发酵食材的副司膳克拉拉正拿着银质试味勺左右为难——格鲁姆的岩烤蓝纹酪香气霸道却略显腻口，森西的清炖魔物汤鲜美温润却少了一锤定音的油脂爆发力，两边围观的半兽人采食猎兵与矮人炉匠谁也不服谁，眼看一场友好的厨艺品鉴会就要变成嗓门比拼大赛！格鲁姆一眼瞧见背着行军炊具走来的你，大笑着拍响橡木案板邀你作为第三席特邀主厨下场破局：安全屋石案上已备齐刚出窖的半兽人蓝纹奶酪、荧光岩盐与地热炭火，只看你如何将一路解锁的魔物食材与这轮奇香乳酪融于一锅！是亲自掌勺烹制拉丝蓝纹奶酪大蝎子走路菇浓汤煲征服双厨味蕾，还是开启真眼点破地热暗风眼温差与七十五度乳化锁鲜奥秘，抑或借机牵线雷蒙御膳房、格鲁姆奶酪窖与铜砧铁锅坊缔结跨邦御膳产业链？滚沸的高汤顶起奶白蒸汽，金黄带青纹的乳酪块在锅沿蓄势待融，全场十几双眼睛正热切期盼着开锅那一刻的奇迹。",
    "sagaResonanceWhenPriorVisitedZh": "副司膳克拉拉与森西同时向你点头致意——你在流亡御厨雷蒙《黄金乡百味食单》追寻之旅中展现的过人料理见识早已传遍地下安全屋，格鲁姆更是特意为你切下了整轮蓝纹奶酪最醇厚的酪心！",
    "choices": [
      {
        "id": "choice_isekai_34_compete_monster_ingredient_blue_cheese_fondue",
        "approach": "CRAFT_DELIVERY",
        "isekaiPathType": "MONSTER_CUISINE_FEEDING",
        "labelZh": "【蓝纹酪魔物浓汤煲】以大蝎子螯白肉与走路菇高汤融化半兽人蓝纹奶酪，烤脆面包丁同烩参赛",
        "shortLabelZh": "完美融合森西清汤之鲜与格鲁姆蓝纹乳酪之醇，夺得地下铁锅品鉴魁首与双厨秘谱",
        "summaryZh": "用已解锁魔物食材搭配蓝纹奶酪烹出拉丝黄金浓汤煲，令森西与格鲁姆握手言欢并倾囊相授",
        "requirements": {
          "minCookingLevel": 1,
          "acceptedDishTags": [
            "cheese",
            "scorpion",
            "mushroom",
            "hotpot",
            "stew",
            "handmade_meal"
          ],
          "minDishStars": 1,
          "fallbackAllowRawIngredients": [
            "portable_camp_iron_pot_kit",
            "cave_blue_cheese_wheel",
            "rock_salt"
          ]
        },
        "resolutionNarrativeZh": "你先以森西慢吊的清亮大蝎子壳与走路菇高汤打底，待汤温降至恰不油水分离的微沸状态时，将格鲁姆切碎的岩洞蓝纹羊奶酪与少许白葡萄酒分三次搅入铁锅，最后撒上一把在地热石板上烘得金黄酥脆的黑麦面包丁与嫩绿苦艾碎叶！开锅瞬间，金黄绵密、拉出尺许柔滑芝士丝的浓汤裹挟着媲美龙虾肉的弹嫩蝎螯送入众人舌尖——格鲁姆尝罢拍腿狂喜，森西连连抚须赞叹乳酪钙质与菌菇纤维搭配得天衣无缝，原本挑剔的玛露更是连刮三碗锅底！双厨一致推举你为本届地下铁锅品鉴魁首！",
        "effects": {
          "prosperityDelta": 24,
          "factionDeltas": {
            "copperanvil_dwarves": 22,
            "wayfarer_guild": 22,
            "myconid_spore_choir": 14
          },
          "guildGp": 116,
          "goldDelta": 285,
          "xpDelta": 610,
          "unlockedRecipes": [
            "recipe_isekai_blue_cheese_scorpion_fondue"
          ],
          "permanentBlessing": {
            "id": "blessing_underground_ironpot_gourmet_champion",
            "nameZh": "地下双厨铁锅品鉴魁首赐福",
            "effectZh": "全队烹饪星级暴击率大幅提升，食用乳酪与火锅类料理获得额外护盾与寒冷免疫"
          },
          "items": [
            {
              "id": "relic_senshi_groom_joint_seasoning_ironpot",
              "nameZh": "森西与格鲁姆联名精金调味小铁釜",
              "count": 1
            },
            {
              "id": "dish_f4_blue_cheese_monster_fondue",
              "nameZh": "三星岩洞蓝纹酪大蝎子拉丝浓煲",
              "count": 2
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_01_golden_country_chef",
          "sagaShortId": "saga_01",
          "targetNodeId": "saga_01_node_5_golden_country_banquet",
          "flagId": "v18_enc_34_ironpot_blue_cheese_fondue_champion",
          "outcomeTone": "culinary_masterpiece",
          "echoTextZh": "你在F4铁锅品鉴赛首创的岩洞蓝纹酪大蝎子浓煲被副司膳克拉拉郑重收入《新编黄金乡御膳录》，成为连接半兽人、矮人与王都餐桌的传奇名菜。"
        }
      },
      {
        "id": "choice_isekai_34_true_sight_balance_geothermal_maillard_heat",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
        "trueSightAppraisal": true,
        "skill": "察觉",
        "ability": "WIS",
        "dc": 14,
        "labelZh": "【真眼控地热】看穿石坪地热火脉偏斜与乳酪析油临界点，微调导热风门助双厨合璧成菜",
        "shortLabelZh": "以真眼洞悉地热暗脉与七十五度乳化黄金温度，一举解决双锅焦底与油水分离难题",
        "summaryZh": "用真眼精准校准地热灶台受热回路，令格鲁姆与森西的联手锅底达到完美丝滑乳化态",
        "resolutionNarrativeZh": "你开启真眼扫过两口铁锅下方的玄武岩地热裂隙，瞬间看穿左侧火道混入了一股潮湿冷风眼导致锅壁温差高达四十度，正是蓝纹奶酪一入锅便结块析油的元凶！你用三块矮人耐火砖重新导流地热风门，并精准指点格鲁姆在汤温七十五度时离火乳化青霉奶酪、再借森西的圆底精金锅猛火封锁大蝎子肉汁。两锅合一后汤色如琥珀绸缎般丝滑透亮，森西郑重向你请教控温心法，并赠予你一套珍贵的矮人恒温测火铜签与食谱手札！",
        "failNarrativeZh": "风门垫砖调整了两次才彻底稳住地热火苗，但依然及时挽救了快要油水分离的奶酪浓汤。",
        "effects": {
          "prosperityDelta": 20,
          "factionDeltas": {
            "copperanvil_dwarves": 20,
            "starfall_arcanists": 16,
            "wayfarer_guild": 18
          },
          "guildGp": 105,
          "goldDelta": 260,
          "xpDelta": 565,
          "unlockedRecipes": [
            "recipe_isekai_blue_cheese_scorpion_fondue"
          ],
          "items": [
            {
              "id": "relic_senshi_labyrinth_gourmet_codex",
              "nameZh": "矮人森西百味魔物料理手札",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 9,
          "factionDeltas": {
            "copperanvil_dwarves": 10
          },
          "guildGp": 42,
          "goldDelta": 105,
          "xpDelta": 225
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_01_golden_country_chef",
          "sagaShortId": "saga_01",
          "targetNodeId": "saga_01_node_3_mill_monster_chef",
          "flagId": "v18_enc_34_geothermal_emulsion_mastered",
          "outcomeTone": "precision_gastronomy",
          "echoTextZh": "你在地热石灶精准把控七十五度蓝纹乳酪乳化的绝技令森西大受启发，此后地下安全屋的每一口铁锅都添置了你设计的耐火导流砖。"
        }
      },
      {
        "id": "choice_isekai_34_broker_cross_realm_royal_pantry_supply_chain",
        "approach": "GUILD_PRIVILEGE",
        "isekaiPathType": "DIPLOMATIC_ALLIANCE_PRIVILEGE",
        "minGuildRank": "C",
        "labelZh": "【C阶跨邦御膳链】串联格鲁姆洞穴奶酪窖、铜砧精金锅坊与流亡御厨雷蒙签署直供长约",
        "shortLabelZh": "打通地下半兽人发酵乳酪与地表四国名厨膳房的合法商路，每日坐享跨邦御膳分红",
        "summaryZh": "联动saga_01御膳主线，建立半兽人蓝纹奶酪、矮人炊具与王都名厨膳房的三方供应链",
        "resolutionNarrativeZh": "你出示C阶公会特许铭牌，邀副司膳克拉拉、半兽人主厨格鲁姆与铜砧铁锅匠代表同席签约：由格鲁姆部族定期供应岩洞熟成的顶级蓝纹羊奶酪与地下荧光岩盐，铜砧矮人配套打造恒温密封奶酪铁罐与双耳铸铁锅，再经灰铁行商车队直供流亡御厨雷蒙主持的地表百味膳房！昔日被视作蛮荒异族的地下半兽人采食营首次拥有了堂堂正正的美食品牌，三方推举你为跨邦御膳商路总担保人，每日奉上丰厚贸易分红！",
        "effects": {
          "prosperityDelta": 26,
          "taxFreeContract": {
            "contractId": "contract_underground_orc_cheese_royal_pantry",
            "titleZh": "《地下岩洞蓝纹酪与跨邦御膳直供合纵契》",
            "settlementId": "settlement_copperanvil_hold",
            "dailyDividendGold": 62,
            "perkZh": "四国酒馆与地下补给站高星料理采购享 75 折，每日结算跨邦御膳供应链分红 62 金镑"
          },
          "factionDeltas": {
            "wayfarer_guild": 26,
            "copperanvil_dwarves": 22,
            "border_wardens": 16
          },
          "guildGp": 120,
          "goldDelta": 310,
          "xpDelta": 620,
          "unlockUndergroundSafeHouseIntelNetwork": true
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_01_golden_country_chef",
          "sagaShortId": "saga_01",
          "targetNodeId": "saga_01_node_2_inn_spice_ledger",
          "flagId": "v18_enc_34_cross_polity_royal_pantry_chain_signed",
          "outcomeTone": "culinary_trade_renaissance",
          "echoTextZh": "印有半兽人麦穗火漆的洞穴蓝纹奶酪随行商驼队风靡王都与边城宴席，流亡御厨雷蒙感慨唯有美食能兵不血刃地消弭种族隔阂。"
        }
      },
      {
        "id": "choice_isekai_34_cleaver_fillet_armored_scorpion_live_demo",
        "approach": "MARTIAL_TACTICAL",
        "isekaiPathType": "MARTIAL_TACTICAL",
        "labelZh": "【庖丁解重甲】拔刃演示三刀无损拆解重甲大蝎子螯壳与蛇尾鸡胸肉，为双厨现供极鲜主料",
        "shortLabelZh": "以快准狠的实战解剖剑技瞬间卸开坚硬魔物甲壳而不破苦胆，赢得满堂喝彩与魔核厚礼",
        "summaryZh": "展示顶尖冒险者的魔物解剖刀工，为铁锅品鉴赛供应零腥味极品鲜肉并获赠高阶魔核",
        "resolutionNarrativeZh": "见格鲁姆手下年轻猎兵正对着两只刚猎获的铁壳巨蝎无从下刀，你踏前一步拔出随身兵刃，手腕轻抖间寒光三闪——精准无比地沿着甲壳关节白膜挑断筋腱、完整避开尾节毒腺与背甲苦胆囊，眨眼间便剥出整条晶莹剔透如白玉龙虾般的完整蝎螯鲜肉！格鲁姆与森西齐声喝彩，将这批极鲜主料分投双锅烹出绝世美味，并在散席后将剥离出的完整魔核与一匣珍藏岩洞香料赠予你！",
        "effects": {
          "prosperityDelta": 19,
          "factionDeltas": {
            "border_wardens": 22,
            "copperanvil_dwarves": 20,
            "wayfarer_guild": 16
          },
          "guildGp": 108,
          "goldDelta": 295,
          "xpDelta": 585,
          "items": [
            {
              "id": "monster_core_a_geothermal_carapace",
              "nameZh": "A阶地热重甲魔核",
              "count": 1
            },
            {
              "id": "ingredient_groom_aged_cave_blue_cheese",
              "nameZh": "格鲁姆三年窖藏岩洞蓝纹奶酪轮",
              "count": 2
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_01_golden_country_chef",
          "sagaShortId": "saga_01",
          "targetNodeId": "saga_01_node_4_flamecap_ingredient_hunt",
          "flagId": "v18_enc_34_master_butchery_scorpion_fillet",
          "outcomeTone": "martial_gastronomy",
          "echoTextZh": "你在地热石坪三刀剥出完整巨蝎玉肉的利落刀法被探窟猎手们奉为教科书，连红莲猎犬团的老猎人都跑来打听取胆诀窍。"
        }
      }
    ]
  },
  {
    "id": "enc_isekai_35",
    "slot": 35,
    "category": "SEASONAL_FESTIVAL",
    "stratumFloor": 5,
    "stratumId": "stratum_5_buried_golden_country_pastoral",
    "subterraneanHouseId": "buried_golden_village_farmhouse",
    "titleZh": "《F5 沉没黄金乡农舍的巴罗梅茨金果丰收祭》",
    "subtitleZh": "地下五层导光穹顶下的植物绵羊咩咩待剪，修剪金绒嫁接日耀金果并捎暖绒回敬老兵遗孀",
    "summaryZh": "步入地下五层黄金乡田园农舍果园，协助守园人提奥修剪植物绵羊巴罗梅茨绒毛、嫁接日耀金果并安抚误闯果园的旧王都活动铠甲",
    "briefZh": "参与F5黄金乡农舍的巴罗梅茨与日耀金果丰收祭，呼应saga_03获赠黄金果脯与巴罗梅茨披肩",
    "settlementId": "anchor_sunken_abbey",
    "beaconArchetype": "sakura_dryad_nectar_teatable",
    "arenaArchetypeId": "spring_sakura_dryad_teahouse",
    "bossBodyScaleClass": "humanoid_party",
    "terrainCausalDomain": "inland_lakeside_shoal",
    "defaultActiveOnBoot": true,
    "worldPos": {
      "x": -185,
      "y": 5.4,
      "z": 195
    },
    "recommendedLevel": 5,
    "requiresFlyingMount": false,
    "seasonRequirement": null,
    "sagaShortId": "saga_03",
    "sagaThreadId": "saga_03_living_armor_old_veteran",
    "sagaTargetNodeId": "saga_03_node_5_half_century_homecoming",
    "earthlingActorsZh": [
      "黄金乡守园人 提奥",
      "提着园艺银剪的森西·岩炉与玛露·星叶",
      "藤蔓枝头咩咩轻叫的八株成熟巴罗梅茨植物绵羊",
      "站在果园石篱外迟疑张望的独臂旧王都老兵活动铠甲"
    ],
    "openingNarrativeZh": "穿过幽深压抑的第四层玄武回廊推开古老铜门，眼前豁然开朗的景象宛如跌入失落百年的童话画卷——高达百尺的地下溶洞穹顶镶嵌着七面折射地表阳光的太古导光棱晶，和煦金辉倾洒在阡陌纵横的【F5 地下黄金乡田园农舍】石砌院落与阶梯果园之上！今日恰逢地下果园一年一度的丰收祭，果树粗壮的翠绿主茎顶端结出了八枚蜷缩如温顺小绵羊、浑身披满灿烂金白细绒的奇幻魔物果实【巴罗梅茨（植物绵羊）】。成熟的巴罗梅茨正随着微风发出软糯可爱的咩咩轻鸣，身旁同株伴生的日耀金果树却因百年导光石渠局部钙化、加上果羊绒毛过厚遮挡叶面采光而迟迟未能彻底转金成熟。黄金乡守园人提奥抱着一摞柳条果篮忙得满头大汗：巴罗梅茨既是植物又是魔物，必须在日耀正午那半个时辰内顺着藤脐脉搏轻柔剪下过厚的金羊毛、再将向阳枝的日耀金果穗精准嫁接至营养充沛的巴罗梅茨副藤上，稍有惊吓令果羊剧烈挣扎便会扯断母株藤蔓！更令人揪心的是，果园低矮的干砌石篱外正伫立着一具左肩残缺、胸甲刻有半世纪前旧王都近卫徽记的独臂活动铠甲（老兵哈罗德遗志共鸣的守门古甲），外围两具迷失方向的新生野生活动铠甲正循着果香咔哒咔哒逼近果苗！是亲手执剪替果农温柔修剪巴罗梅茨金绒并嫁接日耀金果，还是用自然熟落的巴罗梅茨果肉佐金果蜜酱烹制传说中兼具帝王蟹与小羊排风味的丰收大餐，抑或用真眼疏通导光棱晶水渠、用苦艾安魂香替独臂老兵安抚失控铠甲？温暖如春的地下果园弥漫着柑橘蜂蜜与阳光晒透羊毛的治愈清香，一团团金绒小羊正眨着黑豆般的果核眼睛望向你伸出的手。",
    "sagaResonanceWhenPriorVisitedZh": "石篱外那具独臂旧王都活动铠甲认出了曾替玛格丽特婆婆送达半世纪家书与冬袜的你，缓缓单手抚胸行了一记标准的旧王都近卫军礼，主动替你拦住了外围躁动的甲片声！",
    "choices": [
      {
        "id": "choice_isekai_35_shear_barometz_fleece_and_graft_sungold_fruit",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "SKILL_CHECK_D20",
        "skill": "自然",
        "ability": "WIS",
        "dc": 14,
        "labelZh": "【剪绒嫁接金果】顺着藤脐脉搏轻剪巴罗梅茨暖金绒毛，将日耀金果穗精准斜接至向阳母藤",
        "shortLabelZh": "圆满促成日耀金果满树流金，获赠巴罗梅茨御寒披肩、黄金果脯，并捎金绒回赠玛格丽特婆婆",
        "summaryZh": "协助守园人提奥完成植物绵羊修剪与日耀金果嫁接，呼应saga_03获赠传世巴罗梅茨披肩与黄金果脯",
        "resolutionNarrativeZh": "你先轻挠巴罗梅茨暖融融的下颌令果羊眯眼安静下来，随后执起园艺银剪贴着果皮半寸行云流水般剪下整张蓬松洁净的金白绒毛，紧接着以森西调配的蜂蜡封口泥将日耀金果接穗严丝合缝地嫁接在光照最足的副藤之上！短短片刻，充沛地脉养分涌入果穗，满树青果肉眼可见地化作流光溢彩的赤金饱满果实！守园人提奥喜极而泣，不仅当场为你披上一件刀箭难伤且冬暖夏凉的【黄金乡巴罗梅茨金绒披肩】、装满两匣甘甜醇厚的【日耀黄金果脯】，还特意打包一束最细腻的腹绒托你捎回地表给玛格丽特婆婆织护膝！",
        "failNarrativeZh": "有一株害羞的小巴罗梅茨打了个喷嚏抖落了几颗青果，但其余七株均被你顺利剪绒嫁接，果园依旧迎来了难得的丰收。",
        "effects": {
          "prosperityDelta": 24,
          "factionDeltas": {
            "sunken_bell_abbey": 22,
            "emerald_circle_druids": 22,
            "wayfarer_guild": 18
          },
          "guildGp": 115,
          "goldDelta": 280,
          "xpDelta": 610,
          "items": [
            {
              "id": "cloak_golden_country_barometz_shawl",
              "nameZh": "黄金乡巴罗梅茨金绒披肩",
              "count": 1
            },
            {
              "id": "consumable_golden_country_sungold_dried_fruit",
              "nameZh": "F5黄金乡日耀黄金果脯礼匣",
              "count": 3
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 11,
          "factionDeltas": {
            "emerald_circle_druids": 12
          },
          "guildGp": 48,
          "goldDelta": 120,
          "xpDelta": 245
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_03_living_armor_old_veteran",
          "sagaShortId": "saga_03",
          "targetNodeId": "saga_03_node_1_widow_winter_socks",
          "flagId": "v18_enc_35_barometz_shawl_and_golden_fruit_harvested",
          "outcomeTone": "pastoral_warmth",
          "echoTextZh": "从地下五层黄金乡捎回的巴罗梅茨暖金绒毛交到玛格丽特婆婆手中时，老人抚摸着熟悉如旧王都春阳的绒线露出了久违的慈祥笑颜。"
        }
      },
      {
        "id": "choice_isekai_35_simmer_barometz_crabapple_jam_and_roast_cutlet",
        "approach": "CRAFT_DELIVERY",
        "isekaiPathType": "MONSTER_CUISINE_FEEDING",
        "labelZh": "【金果蜜煎巴罗梅茨排】取自然熟落巴罗梅茨果肉佐日耀金果酱慢煎，重现传说蟹香小羊排盛宴",
        "shortLabelZh": "与森西和玛露同烹兼具帝王蟹鲜甜与乳羊排脂香的奇幻果肉排，全队获永久丰收甘露赐福",
        "summaryZh": "不伤母株选用自然蒂落的成熟巴罗梅茨果肉配日耀金果蜜酱香煎，解锁黄金乡传世食谱",
        "requirements": {
          "minCookingLevel": 1,
          "acceptedDishTags": [
            "fruit",
            "roast",
            "steak",
            "sweet",
            "honey",
            "handmade_meal"
          ],
          "minDishStars": 1,
          "fallbackAllowRawIngredients": [
            "portable_camp_iron_pot_kit",
            "highland_honey",
            "butter_pat"
          ]
        },
        "resolutionNarrativeZh": "提奥抱出两枚今晨自然瓜熟蒂落的饱满巴罗梅茨果球——切开翠绿果壳后，内里竟是纹理宛如带骨小羊排、汁水却泛着清甜果香的粉嫩果肉！你与森西在农舍石灶架起平底铁锅，以黄油与迷迭香将巴罗梅茨排煎至两面金黄微焦，再淋上现熬的日耀金果酸甜浓酱。第一口咬下时，不可思议的蒸帝王蟹腿鲜甜与炙烤嫩羊排的丰腴口感在舌尖层层绽放，连一贯矜持的玛露都捧着脸颊幸福得直晃脚尖！农舍村民举起金果酿造的甜酒与你欢庆丰收，全队沐浴在黄金乡丰饶祝福之中！",
        "effects": {
          "prosperityDelta": 23,
          "factionDeltas": {
            "emerald_circle_druids": 20,
            "wayfarer_guild": 22,
            "sunken_bell_abbey": 16
          },
          "guildGp": 112,
          "goldDelta": 265,
          "xpDelta": 620,
          "unlockedRecipes": [
            "recipe_isekai_barometz_golden_fruit_cutlet"
          ],
          "permanentBlessing": {
            "id": "blessing_golden_country_barometz_bounty",
            "nameZh": "黄金乡巴罗梅茨丰收甘露赐福",
            "effectZh": "最大生命值与疾病毒素豁免永久提升，食用果蔬及烤排类料理恢复效果 +20%"
          },
          "items": [
            {
              "id": "consumable_golden_country_sungold_dried_fruit",
              "nameZh": "F5黄金乡日耀黄金果脯礼匣",
              "count": 2
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_03_living_armor_old_veteran",
          "sagaShortId": "saga_03",
          "targetNodeId": "saga_03_node_3_sunken_barracks_letter",
          "flagId": "v18_enc_35_barometz_feast_cooked_in_farmhouse",
          "outcomeTone": "dungeon_meshi_bliss",
          "echoTextZh": "黄金乡农舍飘出的金果酱煎巴罗梅茨香气甚至引得守门独臂古铠甲静静驻足良久，仿佛重温了半世纪前旧王都秋收节的万家灯火。"
        }
      },
      {
        "id": "choice_isekai_35_true_sight_cure_leyline_root_calcification",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
        "trueSightAppraisal": true,
        "skill": "奥秘",
        "ability": "INT",
        "dc": 14,
        "labelZh": "【真眼调导光晶】勘破穹顶第七面导光棱晶偏移与根系魔晶钙化结节，校准黄金乡四季日照阵",
        "shortLabelZh": "修复地下五层人工日照折射角与根系水脉，令整片金果园产量翻倍并获赠日耀魔晶与披肩",
        "summaryZh": "运用真眼修复黄金乡农舍古老导光魔晶回路，从根源上恢复日耀金果与巴罗梅茨的共生节律",
        "resolutionNarrativeZh": "你开启真眼仰望百尺穹顶的导光棱晶阵列，精准定位到东南角第三道反射铜镜因地壳微震偏转了四度，导致果园半侧缺失紫金光谱、地底灌溉魔力在树根处淤积钙化！你顺着农舍石塔阶梯登上校准台拨正铜镜倾角，并用微酸果醋溶开主根渠口的魔晶水垢——刹那间，澄澈温暖的七彩日耀光束如瀑布般均匀笼罩整座地下农庄！提奥惊叹于你堪比昔日宫廷大奥术师的眼力，将一件珍藏的巴罗梅茨金绒披肩与凝结百年阳光的日耀魔晶双手奉上！",
        "failNarrativeZh": "高处导光镜锈蚀较紧，只拨回了大半折射角度，但也足以让果园重沐充足暖阳并顺利收成。",
        "effects": {
          "prosperityDelta": 22,
          "factionDeltas": {
            "starfall_arcanists": 24,
            "emerald_circle_druids": 18,
            "sunken_bell_abbey": 16
          },
          "guildGp": 110,
          "goldDelta": 295,
          "xpDelta": 595,
          "items": [
            {
              "id": "cloak_golden_country_barometz_shawl",
              "nameZh": "黄金乡巴罗梅茨金绒披肩",
              "count": 1
            },
            {
              "id": "relic_golden_country_sunprism_shard",
              "nameZh": "黄金乡穹顶日耀导光魔晶",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 10,
          "factionDeltas": {
            "starfall_arcanists": 12
          },
          "guildGp": 45,
          "goldDelta": 115,
          "xpDelta": 235
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_03_living_armor_old_veteran",
          "sagaShortId": "saga_03",
          "targetNodeId": "saga_03_node_5_half_century_homecoming",
          "flagId": "v18_enc_35_golden_country_sunprism_recalibrated",
          "outcomeTone": "arcane_restoration",
          "echoTextZh": "重归正轨的穹顶日耀光束照亮了通往地下五层农庄的石板古道，让驻守半个世纪的旧王都遗民终于迎来了久违的盛夏暖阳。"
        }
      },
      {
        "id": "choice_isekai_35_wormwood_pacify_stray_living_armor_scarecrows",
        "approach": "MARTIAL_TACTICAL",
        "isekaiPathType": "MARTIAL_TACTICAL",
        "labelZh": "【苦艾镇护园甲】以剑背卸力配合苦艾安魂烟制服误闯果园的野生活动铠甲，编入独臂老兵护园队",
        "shortLabelZh": "不伤一枝果苗制服两具迷途活动铠甲，助独臂老兵将其收编为黄金乡果园守卫稻草人",
        "summaryZh": "结合生态克制与精妙卸甲战术平息活动铠甲骚动，呼应saga_03壮大黄金乡农舍守备力量",
        "resolutionNarrativeZh": "眼看两具野生活动铠甲即将撞上挂满金果的低垂枝桠，你疾步切入石篱缺口，以剑脊精准卡住头甲肘部关节卸去冲势，同时燃起一束清冽的苦艾驱虫安魂草烟！青翠药烟钻入铠甲缝隙后，内壁受甜香刺激而躁动的群体软体虫瞬间温顺蛰伏；站在篱外的独臂老兵活动铠甲上前敲击胸甲发出低沉节拍，两具年轻铠甲竟乖乖列队站到了果园四角充当起驱赶食果蝠的铁甲稻草人！提奥感激不尽，赠予你大包黄金果脯与旧王都精锻护甲纹章！",
        "effects": {
          "prosperityDelta": 21,
          "factionDeltas": {
            "border_wardens": 22,
            "sunken_bell_abbey": 20,
            "emerald_circle_druids": 16
          },
          "guildGp": 110,
          "goldDelta": 275,
          "xpDelta": 600,
          "items": [
            {
              "id": "consumable_golden_country_sungold_dried_fruit",
              "nameZh": "F5黄金乡日耀黄金果脯礼匣",
              "count": 2
            },
            {
              "id": "cloak_golden_country_barometz_shawl",
              "nameZh": "黄金乡巴罗梅茨金绒披肩",
              "count": 1
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_03_living_armor_old_veteran",
          "sagaShortId": "saga_03",
          "targetNodeId": "saga_03_node_4_one_armed_living_armor",
          "flagId": "v18_enc_35_living_armor_orchard_wardens_pacified",
          "outcomeTone": "veteran_vigil_honored",
          "echoTextZh": "两具被苦艾安魂烟收服的活动铠甲在独臂老兵带领下日夜巡护黄金乡果园，成为地下五层最令人安心又忍俊不禁的铁甲果农。"
        }
      }
    ]
  },
  {
    "id": "enc_isekai_36",
    "slot": 36,
    "category": "ROUND_TABLE_CONTRACT",
    "stratumFloor": 0,
    "stratumId": "overworld_sunken_labyrinth_gate_plaza",
    "subterraneanHouseId": "adventurer_guild_relay_outpost_house",
    "titleZh": "《地表下沉迷宫石门前的蒙尘异界遗物盲盒竞拍》",
    "subtitleZh": "夜枭席德摆开五只铅封遗物盲盒引来四支竞争冒险团抢拍，真眼辨伪夺回星野十九钻怀表芯并识破走私宝箱怪",
    "summaryZh": "地表下沉迷宫石门广场偶遇游商夜枭席德与四支竞争冒险团竞拍未鉴定异界遗物盲盒，可用真眼识破赝品与拟态怪并夺得十九钻怀表零件",
    "briefZh": "在迷宫石门盲盒竞拍会上与四支冒险团博弈，用真眼识破赝品与拟态箱，呼应saga_02与saga_04",
    "settlementId": "anchor_mill_gorge",
    "beaconArchetype": "owl_peddler_blindbox_counter",
    "arenaArchetypeId": "owl_peddler_blindbox_bazaar",
    "bossBodyScaleClass": "humanoid_party",
    "terrainCausalDomain": "caravan_highway_throat",
    "defaultActiveOnBoot": true,
    "worldPos": {
      "x": 118,
      "y": 6.4,
      "z": -62
    },
    "recommendedLevel": 4,
    "requiresFlyingMount": false,
    "seasonRequirement": null,
    "preferredWeatherIds": [
      "clear_radiant_breeze",
      "isekai_mana_aurora_spore_tide",
      "autumn_amber_leaf_gale"
    ],
    "sagaShortId": "saga_02",
    "sagaThreadId": "saga_02_otherworlder_hoshino_pocketwatch",
    "sagaTargetNodeId": "saga_02_node_3_guild_pocketwatch",
    "secondarySagaThreadId": "saga_04_greysail_mimic_smuggling_case",
    "earthlingActorsZh": [
      "异界盲盒游商 夜枭席德",
      "地下城珍味考察队 奇尔·铜锁与玛露·星叶",
      "苍穹白翼团 艾琳娜·银羽与铜齿探窟团 布拉姆·铜齿",
      "红莲猎犬团 加隆·断刃（正举牌死盯鎏金大盒）"
    ],
    "openingNarrativeZh": "在地表通往地下生态迷宫的下沉巨石门阶前、紧挨着【冒险者公会补给前哨木屋】的青石广场上，披着星纹黑斗篷的神秘游商夜枭席德正摇着黄铜小铃铛，在一张铺满紫天鹅绒的长案上摆开了五只刚从深层坍塌水脉捞出的【蒙尘铅封异界遗物盲盒】！这桩买定离手、概不退换的盲盒竞拍瞬间把准备下井的四支知名竞争冒险团全吸引了过来：红莲猎犬团团长加隆·断刃双眼赤红地拍出两百金镑，势要夺下体积最大、透出华丽金光的一号鎏金雕花圣匣；苍穹白翼团的艾琳娜·银羽正对着二号银白羽毛纹木盒犹豫不决；铜齿探窟团的布拉姆·铜齿拿着听诊铜管贴在五号沉重铅盒外侧听见咔哒声却摸不准深浅；而地下城珍味考察队的奇尔·铜锁则死死拽住想凑热闹的莱奥袖子，低声警告三号樟木盒底部的铰链缝隙似乎刚刚极其轻微地呼吸了一下！夜枭席德戴着半边猫头鹰面具笑眯眯地敲响木槌宣布最后十息竞价——就在此时，你敏锐察觉案角最不起眼、连漆皮都剥落了大半的四号灰扑扑油纸扁盒内，正传出与异界先驱星野·观星司那枚残缺怀表同频的微弱时空魔素脉动！倘若放任各团盲目竞拍，加隆不仅会被镀铜铅胎的假圣杯坑得血本无归，伸手去开三号灰港走私樟木盒的倒霉蛋更会被饿极了的幼年寄居宝箱怪一口咬穿护手，而五号铅盒里处于临界过载的发条噬时残骸随时可能炸伤整片广场！是用【真眼】当众看穿赝品与灰港走私拟态箱、精准底价拍走四号盒内的真品【星野十九钻怀表擒纵轮芯】（双线联动 `saga_02` 与 `saga_04`），还是与森西架起黄油热蒸汽锅诱使三号宝箱怪自己吐宝，抑或召集四团立下公开鉴宝公约、果断拔剑斩断五号暴走发条核？木槌高高举起，四支冒险团的目光与夜枭席德意味深长的视线同时聚焦在你身上。",
    "sagaResonanceWhenPriorVisitedZh": "你怀中或记忆里关于星野怀表微积分铭文（saga_02）以及灰港呼吸樟木箱走私案（saga_04）的线索同时产生强烈共鸣——不用席德开口忽悠，四号油纸盒的十九钻齿轮嘀嗒声与三号盒底的蟹足刮擦声在你耳中清晰如昼！",
    "choices": [
      {
        "id": "choice_isekai_36_true_sight_expose_fakes_claim_19jewel_escapement",
        "approach": "SKILL_CHECK_D20",
        "isekaiPathType": "TRUE_SIGHT_APPRAISAL",
        "trueSightAppraisal": true,
        "skill": "调查",
        "ability": "INT",
        "dc": 14,
        "labelZh": "【真眼破盲盒】当众点破镀金铅胎假圣杯与三号走私幼年拟态箱，底价拍下真品十九钻怀表擒纵轮芯",
        "shortLabelZh": "双线呼应星野怀表与灰港拟态箱奇案，仅花三十金镑便精准截获传奇十九钻红宝石擒纵轮组件",
        "summaryZh": "开启真眼看穿五只盲盒全部虚实，救下四支冒险团免遭欺诈咬伤并斩获星野十九钻怀表核心真品",
        "resolutionNarrativeZh": "在木槌落下前一瞬，你开启金色六芒真眼朗声点破玄机：一号鎏金匣不过是刷了金粉的空心铅胎酒壶；三号樟木盒底部藏着灰港走私船流出的幼年寄居宝箱怪，奇尔闻言立刻用铁钩挑开锁扣证实了里面张牙舞爪的蟹螯，惊出加隆与艾琳娜一身冷汗！趁夜枭席德面具下嘴角抽搐之际，你仅掏出三十金镑便按规矩拍下了无人问津的四号蒙尘油纸盒——拆开油蜡封布，一枚镶嵌着十九颗微缩星红宝石、背面镌刻着星野亲笔拉格朗日方程缩写的【异界十九钻怀表黄金擒纵轮芯】在阳光下熠熠生辉！四支冒险团对你心服口服，席德也大笑着拱手认栽并奉上珍藏真眼秘卷！",
        "failNarrativeZh": "席德见势不妙连忙抬高了四号盒底价，你多付了些许金币，但依然稳稳拿下了真品十九钻怀表轮芯并提醒众人避开了拟态箱。",
        "effects": {
          "prosperityDelta": 22,
          "factionDeltas": {
            "starfall_arcanists": 24,
            "wayfarer_guild": 22,
            "copperanvil_dwarves": 16
          },
          "guildGp": 118,
          "goldDelta": 290,
          "xpDelta": 625,
          "items": [
            {
              "id": "relic_hoshino_19jewel_escapement_core",
              "nameZh": "星野十九钻怀表红宝石擒纵轮芯",
              "count": 1
            },
            {
              "id": "scroll_isekai_true_sight_appraisal_tome",
              "nameZh": "异界秘卷：六芒真眼万象鉴定录",
              "count": 1
            }
          ]
        },
        "failEffects": {
          "prosperityDelta": 10,
          "factionDeltas": {
            "starfall_arcanists": 12
          },
          "guildGp": 48,
          "goldDelta": 115,
          "xpDelta": 245
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_02_otherworlder_hoshino_pocketwatch",
          "sagaShortId": "saga_02",
          "targetNodeId": "saga_02_node_3_guild_pocketwatch",
          "secondarySagaThreadId": "saga_04_greysail_mimic_smuggling_case",
          "flagId": "v18_enc_36_true_sight_19jewel_escapement_won",
          "outcomeTone": "master_appraiser_triumph",
          "echoTextZh": "你在迷宫石门盲盒摊一眼识破灰港走私拟态箱并夺回星野十九钻擒纵轮芯的壮举轰动四团，停摆多年的异界先驱星辰怀表终于迎来了重获心跳的时刻。"
        }
      },
      {
        "id": "choice_isekai_36_butter_steam_lure_mimic_box_share_gourmet_loot",
        "approach": "CRAFT_DELIVERY",
        "isekaiPathType": "MONSTER_CUISINE_FEEDING",
        "labelZh": "【黄油蒸汽诱宝箱】与莱奥和森西在摊旁架锅融化蒜香黄油，熏得三号拟态盲盒自己掀盖吐出藏宝",
        "shortLabelZh": "用《迷宫饭》生态诱捕法兵不血刃收服走私拟态箱，无损获其腹中吞藏的古金币与十九钻齿轮囊",
        "summaryZh": "呼应saga_04灰港宝箱怪习性，以温润蒜香黄油蒸汽令拟态盲盒主动吐出吞藏遗物与金币",
        "requirements": {
          "minCookingLevel": 1,
          "acceptedDishTags": [
            "butter",
            "crab",
            "seafood",
            "hotpot",
            "roast",
            "handmade_meal"
          ],
          "minDishStars": 1,
          "fallbackAllowRawIngredients": [
            "portable_camp_iron_pot_kit",
            "butter_pat",
            "garlic_clove"
          ]
        },
        "resolutionNarrativeZh": "你笑着拦住准备硬砸锁扣的加隆，请森西在石门旁架起行军小铁锅，化开两大块金黄黄油爆香蒜末与迷迭香，再用蒲扇将暖融融的油润蒸汽朝三号樟木盒缝隙轻轻一扇！不过五息工夫，原本装死的樟木盒竟馋得咔嗒一声主动掀开盒盖，探出两只酷似雪蟹腿的橘红鳌足讨食，顺带将卡在喉囊里消化不掉的一枚油纸包裹的【十九钻怀表齿轮匣】与大把古代金银币哗啦啦全吐在了紫绒布上！莱奥与森西趁机为大家科普寄居宝箱怪蒸食蘸醋的绝妙滋味，四支冒险团啧啧称奇，席德只得乖乖按无主吐宝规矩将怀表零件与赏金判归于你！",
        "effects": {
          "prosperityDelta": 21,
          "factionDeltas": {
            "wayfarer_guild": 22,
            "copperanvil_dwarves": 18,
            "starfall_arcanists": 16
          },
          "guildGp": 110,
          "goldDelta": 330,
          "xpDelta": 595,
          "unlockedRecipes": [
            "recipe_isekai_steamed_mimic_crab_claws"
          ],
          "items": [
            {
              "id": "relic_hoshino_19jewel_escapement_core",
              "nameZh": "星野十九钻怀表红宝石擒纵轮芯",
              "count": 1
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_04_greysail_mimic_smuggling_case",
          "sagaShortId": "saga_04",
          "targetNodeId": "saga_04_node_2_tollgate_breathing_camphor_box",
          "secondarySagaThreadId": "saga_02_otherworlder_hoshino_pocketwatch",
          "flagId": "v18_enc_36_mimic_blindbox_lured_by_butter_steam",
          "outcomeTone": "clever_ecological_feast",
          "echoTextZh": "迷宫石门前用一锅蒜香黄油蒸汽诱使走私宝箱怪主动吐出星野怀表零件的奇闻传回灰港税关，老巡检贾尔斯当即给每位关吏配发了一小罐检疫黄油。"
        }
      },
      {
        "id": "choice_isekai_36_guild_joint_appraisal_charter_with_four_parties",
        "approach": "GUILD_PRIVILEGE",
        "isekaiPathType": "DIPLOMATIC_ALLIANCE_PRIVILEGE",
        "minGuildRank": "C",
        "labelZh": "【C阶四团鉴宝公约】召集四支竞争冒险团签署《石门遗物公开验封与联合竞买契》，规范盲盒集市",
        "shortLabelZh": "化解苍穹白翼团与红莲猎犬团恶性抬价冲突，建立迷宫入口公开遗物寄售台并按日享抽成分红",
        "summaryZh": "以公会仲裁权限联合四支冒险团规范夜枭席德的石门遗物摊，获优先挑宝权与长期寄售分红",
        "resolutionNarrativeZh": "眼看加隆与艾琳娜为争头彩剑拔弩张，你亮出C阶公会铭牌敲响石门铜钟，召集地下城珍味考察队、苍穹白翼团、铜齿探窟团与红莲猎犬团四方代表现场缔结《迷宫石门遗物先验险后竞价公约》：凡有活体拟态怪或过载魔导残骸混入盲盒必须先行标注排险，四团按专业对口平价认领所需素材！布拉姆如愿领走齿轮废料，艾琳娜购得圣银徽记，四团一致将四号盒内的【十九钻怀表擒纵轮芯】作为首席仲裁谢礼推让给你，夜枭席德亦欣然将摊位升级为公会认证的常设遗物寄售柜台，每日向你缴纳托管分红！",
        "effects": {
          "prosperityDelta": 25,
          "taxFreeContract": {
            "contractId": "contract_labyrinth_gate_relic_appraisal_bazaar",
            "titleZh": "《迷宫石门异界遗物公开鉴宝与寄售分红契》",
            "settlementId": "anchor_mill_gorge",
            "dailyDividendGold": 60,
            "perkZh": "迷宫入口补给木屋鉴定费全免，每日获得四团遗物寄售流水抽成 60 金镑"
          },
          "factionDeltas": {
            "wayfarer_guild": 26,
            "starfall_arcanists": 20,
            "silver_dawn_inquisition": 14
          },
          "guildGp": 122,
          "goldDelta": 275,
          "xpDelta": 615,
          "unlockUndergroundSafeHouseIntelNetwork": true,
          "items": [
            {
              "id": "relic_hoshino_19jewel_escapement_core",
              "nameZh": "星野十九钻怀表红宝石擒纵轮芯",
              "count": 1
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_02_otherworlder_hoshino_pocketwatch",
          "sagaShortId": "saga_02",
          "targetNodeId": "saga_02_node_3_guild_pocketwatch",
          "secondarySagaThreadId": "saga_04_greysail_mimic_smuggling_case",
          "flagId": "v18_enc_36_four_party_appraisal_charter_established",
          "outcomeTone": "guild_round_table_order",
          "echoTextZh": "四支竞争冒险团在迷宫石门前化干戈为玉帛、共守公开鉴宝公约的一幕，成为剑湾自由冒险者自治互助的新典范。"
        }
      },
      {
        "id": "choice_isekai_36_intercept_cursed_clockwork_hound_ambush_at_gate",
        "approach": "MARTIAL_TACTICAL",
        "isekaiPathType": "MARTIAL_TACTICAL",
        "labelZh": "【斩断暴走发条核】在五号铅封盲盒炸裂跃出噬时发条残骸的刹那拔剑精准挑断逆转主发条",
        "shortLabelZh": "与艾琳娜和布拉姆联手瞬秒暴走古发条魔犬残躯，夺取时空齿轮核与席德赔礼怀表轮芯",
        "summaryZh": "果断出手化解五号危险盲盒的发条魔物暴走危机，护住围观冒险者并获双份异界时计秘宝",
        "resolutionNarrativeZh": "就在五号沉重铅盒表面的封魔蜡纹咔嚓崩裂、一头浑身缠绕电弧的古代发条噬时猎犬半截残躯猛然暴起扑向人群的瞬间，你早已按剑在手！一道破邪寒光贴着展案精准刺入魔犬胸腔逆转跳动的黄铜主发条轴心，配合艾琳娜·银羽的圣盾格挡与布拉姆·铜齿甩出的铁铆锁链，一击便令狂暴发条彻底卸力散架，连桌上其余四只盒子都未震翻分毫！夜枭席德抹了一把额头冷汗，为表救场大恩不仅将四号盒内的真品【星野十九钻怀表擒纵轮芯】双手奉上，还额外赔付了一枚高纯度时空发条魔核！",
        "effects": {
          "prosperityDelta": 20,
          "factionDeltas": {
            "border_wardens": 24,
            "wayfarer_guild": 20,
            "copperanvil_dwarves": 18
          },
          "guildGp": 114,
          "goldDelta": 315,
          "xpDelta": 605,
          "items": [
            {
              "id": "relic_hoshino_19jewel_escapement_core",
              "nameZh": "星野十九钻怀表红宝石擒纵轮芯",
              "count": 1
            },
            {
              "id": "monster_core_s_chrono_clockwork_spring",
              "nameZh": "S阶噬时发条主轴魔核",
              "count": 1
            }
          ]
        },
        "sagaEchoTrigger": {
          "sagaThreadId": "saga_02_otherworlder_hoshino_pocketwatch",
          "sagaShortId": "saga_02",
          "targetNodeId": "saga_02_node_4_chrono_hound_appraisal",
          "flagId": "v18_enc_36_clockwork_hound_core_severed_at_gate",
          "outcomeTone": "heroic_reflex_rescue",
          "echoTextZh": "你在石门集市一剑挑断噬时发条残骸的身手令苍穹白翼团与铜齿探窟团刮目相看，缴获的主轴魔核更为修复星野时计提供了绝佳对照样本。"
        }
      }
    ]
  }
];

function inferIsekaiPathTypeFromChoice(ch) {
  if (ch.isekaiPathType) return ch.isekaiPathType;
  if (ch.trueSightAppraisal || ch.approach === 'TRUE_SIGHT_APPRAISAL') return 'TRUE_SIGHT_APPRAISAL';
  if (ch.approach === 'CRAFT_DELIVERY' || ch.approach === 'MONSTER_CUISINE_FEEDING') return 'MONSTER_CUISINE_FEEDING';
  if (ch.approach === 'GUILD_PRIVILEGE' || ch.approach === 'DIPLOMATIC_PACT') return 'DIPLOMATIC_ALLIANCE_PRIVILEGE';
  if (ch.approach === 'SKILL_CHECK_D20') return 'SKILL_CHECK_D20';
  return 'MARTIAL_TACTICAL';
}

(function applyV18IsekaiThirtyTwoEventSuiteEnrichment() {
  const enrichById = new Map(V18_CLASSIC_TWENTY_ISEKAI_ENRICHMENTS.map((e) => [e.id, e]));
  for (let i = 0; i < RAW_WORLD_ENCOUNTERS_LIST.length; i++) {
    const raw = RAW_WORLD_ENCOUNTERS_LIST[i];
    const spec = enrichById.get(raw.id);
    if (!spec) continue;
    raw.legacyShortOpeningZh = raw.openingNarrativeZh;
    raw.openingNarrativeZh = spec.narrative;
    raw.lightNovelNarrativeZh = spec.narrative;
    raw.isV18IsekaiArchetype = true;
    raw.isV18EnrichedClassicArchetype = true;
    raw.v18EventSlotIndex = spec.slot;
    raw.sagaShortId = spec.sagaShortId;
    raw.sagaThreadId = spec.sagaThreadId;
    raw.sagaTargetNodeId = spec.sagaTargetNodeId;
    raw.sagaResonanceWhenPriorVisitedZh = spec.priorSagaEcho;

    if (Array.isArray(spec.extraChoicesList)) {
      for (const ex of spec.extraChoicesList) {
        if (raw.choices.length < 4 && !raw.choices.some((c) => c.id === ex.id)) {
          raw.choices.push(ex);
        }
      }
    } else if (spec.extraChoice && raw.choices.length < 4 && !raw.choices.some((c) => c.id === spec.extraChoice.id)) {
      raw.choices.push(spec.extraChoice);
    }

    for (let cIdx = 0; cIdx < raw.choices.length; cIdx++) {
      const ch = raw.choices[cIdx];
      ch.isekaiPathType = inferIsekaiPathTypeFromChoice(ch);
      if (!ch.sagaEchoTrigger) {
        ch.sagaEchoTrigger = {
          sagaThreadId: spec.sagaThreadId,
          sagaShortId: spec.sagaShortId,
          targetNodeId: spec.sagaTargetNodeId,
          flagId: `v18_classic_${raw.id}_${ch.id}_echo`,
          outcomeTone: ch.isekaiPathType.toLowerCase(),
          echoTextZh: spec.echoText,
        };
      }
    }
  }

  for (const newEv of RAW_V18_NEW_TWELVE_ISEKAI_EVENTS) {
    const cloned = {
      ...newEv,
      lightNovelNarrativeZh: newEv.openingNarrativeZh,
      isV18IsekaiArchetype: true,
      isV18IsekaiEvent: true,
      v18EventSlotIndex: newEv.slot,
      choices: newEv.choices.map((ch) => ({
        ...ch,
        isekaiPathType: inferIsekaiPathTypeFromChoice(ch),
      })),
    };
    RAW_WORLD_ENCOUNTERS_LIST.push(cloned);
  }
})();

const RAW_V19_DYNAMIC_WORLD_EVENTS_18 = [
  /* ==================== A. 远洋航线与海岛探险奇遇 (6 场: Pelagic Ocean Only) ==================== */
  {
    id: 'enc_v19_01_southern_baleen_whale_spout_escort',
    v19EventSlotIndex: 1,
    category: 'OVERSKILL_ENLIGHTENMENT',
    causalGeographicRealm: 'pelagic_ocean',
    requiresSeafaringVessel: true,
    forbiddenOnDryLand: true,
    stratumFloor: 0,
    titleZh: '《南洋须鲸群喷水伴航奇观》',
    subtitleZh: '三头南洋灰蓝须鲸贴舷腾跃喷出虹彩水柱，船头观鲸可谱写潮汐鲸歌',
    summaryZh: '远洋深水航道偶遇温驯须鲸母子伴船同游，观鲸记谱可获吟游灵感与顺流航速祝福',
    briefZh: '远洋须鲸群伴航喷水，船头观鲸获吟游灵感与海图潮汐线',
    settlementId: 'settlement_greyhaven_port',
    beaconArchetype: 'bard_campfire_harp_stage',
    arenaArchetypeId: 'coastal_shipwreck_corsair_cove',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'pelagic_open_ocean',
    defaultActiveOnBoot: false,
    worldPos: { x: -560.0, y: 3.8, z: 1060.0 },
    recommendedLevel: 3,
    requiresFlyingMount: false,
    seasonRequirement: null,
    preferredWeatherIds: ['clear_radiant_breeze', 'sunshower_double_rainbow'],
    earthlingActorsZh: [
      '领航老舵手 海盐巴尔克',
      '游吟竖琴手 莉娅·潮音',
      '带藤壶斑纹的南洋须鲸母子群'
    ],
    openingNarrativeZh: '帆影驶离陆岸浅滩、切入湛蓝深水洋流时，右舷海面忽然涌起三道丈余高的银白水柱，阳光穿透水雾折出明澈虹弧。一头体长逾十丈的南洋灰蓝须鲸带着幼鲸浮出波面，温润低沉的鲸鸣顺着微体素木船龙骨轻轻震颤。老舵手巴尔克示意收缓横帆免惊幼鲸，竖琴手莉娅则抱琴跃上船首斜桅旁，邀你一同记录这段罕见的远洋伴航潮歌。',
    choices: [
      {
        id: 'choice_v19_01_bow_whale_watch_compose_ballad',
        approach: 'SKILL_CHECK_D20',
        skill: '表演',
        ability: 'CHA',
        dc: 12,
        labelZh: '【船头观鲸谱曲】立于船首顺鲸鸣节拍拨弦记谱，凝练《南洋鲸汐长歌》吟游灵感',
        shortLabelZh: '在船头伴随鲸群呼吸节拍合奏，领悟吟游激励并绘下暖流航线',
        summaryZh: '船头观鲸合奏获《南洋鲸汐长歌》全队士气祝福与远洋顺流航图',
        resolutionNarrativeZh: '你扶住船首栏木拨响琴弦，清越泛音与须鲸低沉悠长的换气共鸣交织。母鲸欢快地摆尾拍起温柔浪花，将船只顺推入一条隐秘暖流，全队心神澄明、吟游灵感泉涌。',
        failNarrativeZh: '海风略乱了琴音，但须鲸依旧温和喷水致意，为你指引了前方暖流走向。',
        effects: {
          prosperityDelta: 8,
          factionDeltas: { wayfarer_guild: 12, emerald_circle: 10 },
          guildGp: 45,
          goldDelta: 65,
          xpDelta: 260,
          permanentBlessing: {
            id: 'blessing_v19_pelagic_whale_canticle',
            nameZh: '南洋鲸汐吟游灵感',
            statSummaryZh: '海上航行士气稳固，表演与自然检定 +1'
          }
        }
      },
      {
        id: 'choice_v19_01_feed_krill_calm_calf',
        approach: 'MONSTER_CUISINE_FEEDING',
        labelZh: '【投喂鲜磷虾】撒出船舱盐渍鲜虾安抚好奇贴舷的幼鲸，拾取脱落鲸须角片',
        shortLabelZh: '投喂鲜虾与幼鲸友善互动，拾获自然脱落的韧性鲸须片',
        summaryZh: '非杀生投喂安抚幼鲸，获自然脱落的制弓制琴级灰蓝鲸须片',
        resolutionNarrativeZh: '你将一竹篓鲜甜磷虾顺舷撒入碧波，幼鲸欢跃吞食后用宽阔额顶轻蹭船板，留下一片自然换落的柔韧鲸须角板，正是制作鲁特琴护弦垫与海猎弓衬的上佳良材。',
        effects: {
          prosperityDelta: 6,
          factionDeltas: { emerald_circle: 14, wayfarer_guild: 8 },
          guildGp: 40,
          goldDelta: 55,
          xpDelta: 240,
          items: [{ id: 'mat_shed_baleen_plate', nameZh: '自然脱落的南洋鲸须片', count: 2 }]
        }
      },
      {
        id: 'choice_v19_01_chart_warm_current_gyre',
        approach: 'TRUE_SIGHT_APPRAISAL',
        trueSightAppraisal: true,
        labelZh: '【测绘鲸群洋流】借六分仪与真眼追踪鲸群迁徙水色，标定外海暗礁与渔汛带',
        shortLabelZh: '以航海六分仪记录鲸群避礁轨迹，更新南洋安全深水航道图',
        summaryZh: '测绘须鲸迁徙暖流线，获公会海图勘测津贴与深水航线坐标',
        resolutionNarrativeZh: '你架起黄铜六分仪对照鲸群绕行弧线，一眼识破两处水下暗沙脊，绘成详实的《南洋鲸道深水海图》，返港即可向航海分会兑领勘测酬金。',
        effects: {
          prosperityDelta: 10,
          factionDeltas: { wayfarer_guild: 15, starfall_arcanists: 8 },
          guildGp: 52,
          goldDelta: 95,
          xpDelta: 275
        }
      }
    ]
  },
  {
    id: 'enc_v19_02_mist_reef_shipwreck_distress_flare',
    v19EventSlotIndex: 2,
    category: 'ADVENTURER_CAMARADERIE',
    causalGeographicRealm: 'pelagic_ocean',
    requiresSeafaringVessel: true,
    forbiddenOnDryLand: true,
    stratumFloor: 0,
    titleZh: '《迷雾礁落难商船求救信号弹》',
    subtitleZh: '浓雾外礁升起赤红镁火求救弹，断舵香料单桅船急待拖带与热汤救援',
    summaryZh: '远洋迷雾礁海域发现触礁断舵的南洋香料商船，可抛缆拖救、热汤驱寒或打捞漂流货箱',
    briefZh: '迷雾礁外海商船发射求救弹，急需抛缆拖救与热汤援手',
    settlementId: 'settlement_greyhaven_port',
    beaconArchetype: 'distress_caravan_campfire',
    arenaArchetypeId: 'coastal_shipwreck_corsair_cove',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'pelagic_open_ocean',
    defaultActiveOnBoot: false,
    worldPos: { x: -360.0, y: 3.8, z: 1020.0 },
    recommendedLevel: 4,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: [
      '落难香料船长 霍华德·白帆',
      '冻得嘴唇发紫的瞭望水手 小诺亚'
    ],
    openingNarrativeZh: '外海薄雾深处骤然蹿起一枚猩红刺目的炼金信号弹，映亮两百步外一艘斜倾在暗礁边缘的香料单桅商船。船舵已被暗流拍折，五名水手正拼命舀水自救，船长霍华德挥舞铜喇叭高喊愿以舱内南洋豆蔻与海商保单酬谢援手。',
    choices: [
      {
        id: 'choice_v19_02_rig_towline_and_patch_rudder',
        approach: 'SKILL_CHECK_D20',
        skill: '运动',
        ability: 'STR',
        dc: 13,
        labelZh: '【顶浪抛缆拖救】掷出浸油麻缆稳住倾侧船身，并递过备用栎木板抢修船舵',
        shortLabelZh: '精准抛缆将受困商船拖离暗礁旋涡，获白帆商会救难保单与香料谢礼',
        summaryZh: '合力抛缆拖救落难商船并抢修舵叶，获救难酬金与南洋白豆蔻',
        resolutionNarrativeZh: '你迎着涌浪将铁爪牵引缆精准扣上对方船首缆桩，全船协力拉满三角横帆将商船稳稳拽出旋涡，又用备舱栎木板替其加固舵销。霍华德船长感激涕零，当场签下救难酬金并奉上铅封香料匣。',
        failNarrativeZh: '首根麻缆被浪头打偏，你果断改抛副缆耗时半刻钟仍成功将商船拖入安全深水。',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { wayfarer_guild: 18, greyhaven_maritime: 16 },
          guildGp: 62,
          goldDelta: 145,
          xpDelta: 310,
          items: [{ id: 'spice_southern_white_cardamom', nameZh: '南洋铅封白豆蔻匣', count: 2 }]
        }
      },
      {
        id: 'choice_v19_02_serve_hot_ginger_fish_broth',
        approach: 'CRAFT_DELIVERY',
        labelZh: '【架锅煮姜葱鲜鱼汤】在甲板避风炉煮沸驱寒姜汤送登落难船，救治失温船员',
        shortLabelZh: '端上滚烫鲜姜鱼汤驱散海雾寒气，获水手赠予的珊瑚海钓秘饵',
        summaryZh: '烹制热姜鱼汤救治失温水手，获商船谢礼与外海秘制鱼饵',
        resolutionNarrativeZh: '一锅撒满老姜丝与胡椒的热鱼汤顺吊篮递过船舷，冻僵的水手们几口热汤下肚顿时恢复气力，合力堵住了底舱渗水缝，小诺亚还将祖传的夜光乌贼拟饵赠予你致谢。',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { wayfarer_guild: 15 },
          guildGp: 55,
          goldDelta: 115,
          xpDelta: 290,
          items: [{ id: 'lure_luminous_squid_jig', nameZh: '夜光乌贼海钓拟饵', count: 2 }]
        }
      },
      {
        id: 'choice_v19_02_salvage_floating_wax_crates',
        approach: 'GUILD_PRIVILEGE',
        labelZh: '【海事公约打捞】依剑湾海事救生章程先行接应船员过船，再打捞漂散蜂蜡货箱',
        shortLabelZh: '按海事公约先救人后捞货，合法分得三成漂流香料折价银',
        summaryZh: '依海事救生公约接应全员并打捞漂流货箱，稳获合法打捞分红',
        resolutionNarrativeZh: '你按海事章程放下小舢板先把全船水手安全接上主甲板，随后用长钩捞回四只涂满蜂蜡的漂流木箱，按三成救捞定例结算得一笔体面银币。',
        effects: {
          prosperityDelta: 10,
          factionDeltas: { wayfarer_guild: 14 },
          guildGp: 50,
          goldDelta: 130,
          xpDelta: 280
        }
      }
    ]
  },
  {
    id: 'enc_v19_03_corsair_brigantine_downwind_intercept',
    v19EventSlotIndex: 3,
    category: 'ROUND_TABLE_CONTRACT',
    causalGeographicRealm: 'pelagic_ocean',
    requiresSeafaringVessel: true,
    forbiddenOnDryLand: true,
    isHostileEncounter: true,
    hostileFactionId: 'blackwake_corsairs',
    stratumFloor: 0,
    titleZh: '《海盗双桅快船顺风截击》',
    subtitleZh: '黑潮双桅私掠船借顺风压舷逼近，需抢占横风舵位反制或识破伪旗诈术',
    summaryZh: '远洋商道遭遇黑潮海盗双桅快船顺风追截，可横风抢帆斩断敌索、真眼破诈或鸣钟震慑',
    briefZh: '黑潮海盗双桅快船顺风截击，抢占横风阵位果断反击',
    settlementId: 'settlement_greyhaven_port',
    beaconArchetype: 'crimson_anomaly_rift',
    arenaArchetypeId: 'coastal_cliff_beacon_siege',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'pelagic_open_ocean',
    defaultActiveOnBoot: false,
    worldPos: { x: -150.0, y: 3.8, z: 1080.0 },
    recommendedLevel: 5,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: [
      '黑潮独眼私掠船长 疤面科尔',
      '灰港护航弩手 凯文·铁锚'
    ],
    openingNarrativeZh: '海平线北侧忽然降下伪装商旗、升起黑底碎浪骷髅帆——疤面科尔驾驶的双桅快船借着劲烈北风全速压来，企图贴舷抛钩强登！海风猎猎作响，唯有果断转向横风切断其前三角帆支索，或识破其底舱吃水虚实，方能挫败这场海上劫掠。',
    choices: [
      {
        id: 'choice_v19_03_beam_reach_sever_forestay',
        approach: 'MARTIAL_TACTICAL',
        labelZh: '【横风抢帆断索】满舵切入横风高速阵位，齐射链刃弩精准斩断海盗前桅支索',
        shortLabelZh: '以娴熟横风操帆绕至敌船上风位，斩断敌帆支索缴获海盗护航赏金',
        summaryZh: '横风抢位斩断海盗快船前帆索具，迫敌弃械投降并缴获海图与赏银',
        resolutionNarrativeZh: '你果断喝令收紧后纵帆、满舵切上横风脊线，船身破浪疾掠至海盗船斜上风处，两发链刃重弩应声削断敌船前三角帆支索！失速打横的海盗船狼狈降帆，乖乖交出劫掠赃银与私掠海图。',
        effects: {
          prosperityDelta: 16,
          factionDeltas: { border_wardens: 18, wayfarer_guild: 16 },
          guildGp: 75,
          goldDelta: 210,
          xpDelta: 380,
          items: [{ id: 'chart_corsair_reef_shortcut', nameZh: '黑潮暗礁捷径海图', count: 1 }]
        }
      },
      {
        id: 'choice_v19_03_true_sight_expose_empty_powder_bluff',
        approach: 'TRUE_SIGHT_APPRAISAL',
        trueSightAppraisal: true,
        labelZh: '【真眼看穿空膛虚张】点破敌船吃水极浅且火药受潮，亮出护航重弩逼其退避',
        shortLabelZh: '真眼识破海盗船实为空舱诈唬，一箭射落其旗球不战而退敌船',
        summaryZh: '真眼识破海盗受潮空膛虚实，立威迫退敌船并获护航商船谢银',
        resolutionNarrativeZh: '你凝眸审视敌船水线与炮窗潮痕，朗声点破疤面科尔昨夜刚遭暴雨淋湿火药的窘境，随手一箭射落其桅顶黑旗铜球。科尔脸色骤变，掉头仓皇遁入雾区，随行商船纷纷凑奉护航谢仪。',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { wayfarer_guild: 18, silver_dawn_inquisition: 12 },
          guildGp: 68,
          goldDelta: 175,
          xpDelta: 350
        }
      },
      {
        id: 'choice_v19_03_parley_royal_convoy_charter',
        approach: 'DIPLOMATIC_PACT',
        labelZh: '【鸣响王室缉私铜钟】悬起王都海事铁栅通缉旗号，迫其交出偷渡逃犯赎罪',
        shortLabelZh: '亮出王室海事缉私令震慑私掠船员，兵不血刃押回窝藏水贼',
        summaryZh: '以王都缉私旗令分化海盗水手，迫其缚送通缉水贼换取免追',
        resolutionNarrativeZh: '清越的王室缉私铜钟在海面回荡，海盗水手无人愿替船长背上铁栅大牢死罪，当场哗变绑了舱内窝藏的逃犯送上舢板乞和，你顺势收下赎船罚银扬帆远去。',
        effects: {
          prosperityDelta: 15,
          factionDeltas: { border_wardens: 16, wayfarer_guild: 14 },
          guildGp: 65,
          goldDelta: 185,
          xpDelta: 345
        }
      }
    ]
  },
  {
    id: 'enc_v19_04_ebb_tide_sunken_bronze_chest_shoal',
    v19EventSlotIndex: 4,
    category: 'ROUND_TABLE_CONTRACT',
    causalGeographicRealm: 'pelagic_ocean',
    requiresSeafaringVessel: true,
    forbiddenOnDryLand: true,
    stratumFloor: 0,
    titleZh: '《退潮浮现的古沉船青铜宝箱礁》',
    subtitleZh: '外海珊瑚浅礁随大退潮露出半截古帝国青铜船首与覆满藤壶的密匣',
    summaryZh: '远洋珊瑚暗礁退潮时浮现百年古沉船残骸与青铜宝箱，需趁涨潮前巧手开锁或排查海蟹拟态',
    briefZh: '外海退潮露出古沉船青铜宝箱礁，趁平潮窗口鉴宝开匣',
    settlementId: 'settlement_greyhaven_port',
    beaconArchetype: 'hermit_mimic_silver_chests',
    arenaArchetypeId: 'coastal_shipwreck_corsair_cove',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'pelagic_open_ocean',
    defaultActiveOnBoot: false,
    worldPos: { x: 70.0, y: 3.8, z: 1040.0 },
    recommendedLevel: 4,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: [
      '寻宝潜水匠 海獭芬恩',
      '古航史学徒 克拉拉'
    ],
    openingNarrativeZh: '朔望大退潮令外海一处环状珊瑚礁盘暂露水面，折断的古帝国橡木肋材间卡着两口长满白藤壶的青铜铆钉密匣。距离潮水回涌仅剩不到两刻钟，潜水匠芬恩正举着撬棍犯难：左匣锁孔嵌着星盘刻纹，右匣缝隙却隐约吐出咸水气泡。',
    choices: [
      {
        id: 'choice_v19_04_true_sight_avoid_reef_mimic_open_astrolabe_chest',
        approach: 'TRUE_SIGHT_APPRAISAL',
        trueSightAppraisal: true,
        labelZh: '【真眼辨伪开星盘匣】看穿右匣寄居巨螯蟹伏击，按潮汐刻度旋开左匣取古罗经',
        shortLabelZh: '避开右匣潜伏礁蟹，无损开启左侧古青铜匣获古航海黄铜星盘',
        summaryZh: '真眼避开寄居礁蟹陷阱，无损取出古航黄铜星盘与古银币',
        resolutionNarrativeZh: '你一眼识破右匣底板暗藏巨螯礁蟹，果断引众人转攻左匣，拨动藤壶下的月相铜环咔哒启锁，取出一具油封完好的古帝国航海黄铜星盘与数十枚古海银币。',
        effects: {
          prosperityDelta: 10,
          factionDeltas: { starfall_arcanists: 16, wayfarer_guild: 14 },
          guildGp: 60,
          goldDelta: 160,
          xpDelta: 315,
          items: [{ id: 'relic_imperial_brass_astrolabe', nameZh: '古帝国油封黄铜星盘', count: 1 }]
        }
      },
      {
        id: 'choice_v19_04_smoke_out_giant_reef_crab_for_roe_and_coin',
        approach: 'MONSTER_CUISINE_FEEDING',
        labelZh: '【炙烤海藻诱蟹出匣】用焦香昆布引出右匣巨螯礁蟹，既收古银币又得肥美蟹钳',
        shortLabelZh: '用烤昆布香气诱出盘踞木匣的巨螯礁蟹，收获沉船银币与鲜甜海蟹肉',
        summaryZh: '智诱巨螯礁蟹离匣，兼得沉船古银币与甲板加餐鲜蟹钳',
        resolutionNarrativeZh: '你在礁石上炙烤干昆布，浓郁海鲜焦香引得右匣内的巨螯礁蟹主动钻出觅食，芬恩趁机轻松抄走匣底古银币袋，船队还美美添了一道清蒸海蟹大餐。',
        effects: {
          prosperityDelta: 8,
          factionDeltas: { wayfarer_guild: 14 },
          guildGp: 52,
          goldDelta: 135,
          xpDelta: 295,
          items: [{ id: 'ing_pelagic_sweet_crab_claw', nameZh: '远洋鲜甜巨蟹钳', count: 3 }]
        }
      },
      {
        id: 'choice_v19_04_winch_bronze_figurehead_to_deck',
        approach: 'SKILL_CHECK_D20',
        skill: '巧手',
        ability: 'DEX',
        dc: 13,
        labelZh: '【滑轮吊装青铜船首像】赶在涨潮前用船载绞盘将整座古青铜海马首像吊入货舱',
        shortLabelZh: '架设双滑轮组赶在涨潮淹礁前吊起古青铜船首雕像，返港高价转让',
        summaryZh: '趁退潮窗口吊起古青铜海马船首像，获海事博物馆收藏赏银',
        resolutionNarrativeZh: '赶在第一道回潮白浪漫过礁盘前，你系牢三角吊索摇动船舷绞盘，将那尊绿锈斑斓却雕工精绝的古青铜海马首像稳稳吊入船舱，抵港即可兑得丰厚收藏金。',
        failNarrativeZh: '潮水涨势太急未能起吊整尊雕像，但你仍顺手撬下了镶银铭牌与一袋古币。',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { starfall_arcanists: 14, wayfarer_guild: 12 },
          guildGp: 58,
          goldDelta: 170,
          xpDelta: 305
        }
      }
    ]
  },
  {
    id: 'enc_v19_05_seagull_gyre_bluefin_tuna_run',
    v19EventSlotIndex: 5,
    category: 'CULINARY_DIPLOMACY',
    causalGeographicRealm: 'pelagic_ocean',
    requiresSeafaringVessel: true,
    forbiddenOnDryLand: true,
    stratumFloor: 0,
    titleZh: '《海鸥群盘旋指引的蓝鳍金枪鱼群渔汛》',
    subtitleZh: '上百只白海鸥贴浪俯冲鸣叫，碧波下银背蓝鳍金枪鱼群正追逐沙丁鱼潮',
    summaryZh: '远洋暖流交汇处海鸥盘旋指引罕见蓝鳍金枪鱼大渔汛，可抛竿搏钓、甲板现切或互通渔讯',
    briefZh: '白海鸥群盘旋指引远洋蓝鳍金枪鱼群，正是下钩黄金渔汛',
    settlementId: 'settlement_greyhaven_port',
    beaconArchetype: 'ironpot_culinary_camp',
    arenaArchetypeId: 'coastal_shipwreck_corsair_cove',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'pelagic_open_ocean',
    defaultActiveOnBoot: false,
    worldPos: { x: 290.0, y: 3.8, z: 1060.0 },
    recommendedLevel: 3,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: [
      '远洋老钓客 银钩马丁',
      '白鸥港渔船代表 莎拉·浪花'
    ],
    openingNarrativeZh: '晴朗南洋海面上，上百只雪白海鸥聚成旋风般的鸟阵贴浪疾掠，下方海面翻涌着成千上万尾沙丁鱼银鳞，数十道深蓝流线背鳍如离弦箭矢般穿梭猎食——正是远洋一年难遇数回的蓝鳍金枪鱼黄金渔汛！',
    choices: [
      {
        id: 'choice_v19_05_heavy_rod_angle_prize_bluefin',
        approach: 'SKILL_CHECK_D20',
        skill: '生存',
        ability: 'WIS',
        dc: 12,
        labelZh: '【重竿搏钓蓝鳍鱼王】挂上拟饵顺洋流边缘抛竿，收放渔轮搏起肥美蓝鳍金枪鱼',
        shortLabelZh: '把握鸥群俯冲时机抛竿控线，钓获上等蓝鳍金枪鱼大腹食材',
        summaryZh: '顺流抛竿搏钓远洋蓝鳍金枪鱼，获顶级生食与迎宾酒楼紧俏海产',
        resolutionNarrativeZh: '拟饵刚入旋涡便猛然沉钩，你稳踏甲板借船身余速三次卸力溜鱼，终将一尾银腹湛蓝背鳍的肥硕金枪鱼提上船板，冰镇切块可直送王都迎宾大酒楼或犒赏全队！',
        failNarrativeZh: '最大那尾鱼王挣脱了副钩，但你仍稳稳钓起了两尾壮实鲣鱼与小金枪鱼。',
        effects: {
          prosperityDelta: 10,
          factionDeltas: { wayfarer_guild: 12 },
          guildGp: 48,
          goldDelta: 110,
          xpDelta: 265,
          items: [{ id: 'ing_pelagic_bluefin_toro', nameZh: '冰鲜远洋蓝鳍金枪鱼腹', count: 3 }]
        }
      },
      {
        id: 'choice_v19_05_deckside_sashimi_citrus_feast',
        approach: 'CRAFT_DELIVERY',
        labelZh: '【甲板现切青柠鱼脍】将鲜钓金枪鱼佐海盐青柠现切分食，提振全船远航体力',
        shortLabelZh: '当场庖丁薄切青柠金枪鱼脍犒劳船员，全队获远洋精力充沛增益',
        summaryZh: '甲板现切海盐青柠鱼脍，全船士气大振并存留腌渍鱼柳',
        resolutionNarrativeZh: '你拔出柳刃快刀顺鱼肌纹理薄切装盘，滴上鲜榨海岛青柠汁与粗粒海盐。入口脂香丰腴毫无腥气，船员们欢呼大嚼，疲惫一扫而空。',
        effects: {
          prosperityDelta: 8,
          factionDeltas: { wayfarer_guild: 14 },
          guildGp: 45,
          goldDelta: 75,
          xpDelta: 255,
          permanentBlessing: {
            id: 'blessing_v19_bluefin_deck_feast',
            nameZh: '远洋鲜脍饱足感',
            statSummaryZh: '体质豁免 +1，海上耐力消耗降低'
          }
        }
      },
      {
        id: 'choice_v19_05_signal_friendly_trawlers_share_school',
        approach: 'DIPLOMATIC_PACT',
        labelZh: '【旗语招呼邻船共捕】升起双彩渔讯旗引白鸥港渔船适度围钓，分取海盐干货抽成',
        shortLabelZh: '以旗语共享鱼群方位并约定留小放幼，获渔业行会干货与银币分润',
        summaryZh: '旗语共享渔汛并立约护幼捕大，获渔船行会谢银与风干海味',
        resolutionNarrativeZh: '不远处的两艘白鸥港木帆渔船见旗赶来，众人严守只钓成鱼、放归幼鱼的老规矩满载而归，莎拉当场分给你一筐风干乌鱼子与行会引路银。',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { wayfarer_guild: 14, emerald_circle: 10 },
          guildGp: 50,
          goldDelta: 125,
          xpDelta: 260,
          items: [{ id: 'ing_cured_mullet_roe', nameZh: '海盐风干乌鱼子', count: 2 }]
        }
      }
    ]
  },
  {
    id: 'enc_v19_06_dwarven_steamship_midsea_coal_water_barter',
    v19EventSlotIndex: 6,
    category: 'ROUND_TABLE_CONTRACT',
    causalGeographicRealm: 'pelagic_ocean',
    requiresSeafaringVessel: true,
    forbiddenOnDryLand: true,
    stratumFloor: 0,
    titleZh: '《矮人蒸汽商船海上煤水补给互市》',
    subtitleZh: '明轮黄铜烟囱的铜砧蒸汽货轮抛锚降温，急求淡水鲜果置换精锻船钉与无烟煤',
    summaryZh: '远洋航线偶遇锅炉缺淡水的矮人明轮蒸汽商船，可以淡水鲜果公平互市精锻船材或检修铜阀',
    briefZh: '矮人明轮蒸汽商船海上抛锚，求购淡水鲜果互市精锻船材',
    settlementId: 'settlement_copperanvil_hold',
    beaconArchetype: 'amber_round_table_scales',
    arenaArchetypeId: 'merchant_crossroad_pavilion',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'pelagic_open_ocean',
    defaultActiveOnBoot: false,
    worldPos: { x: 520.0, y: 3.8, z: 1050.0 },
    recommendedLevel: 4,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: [
      '矮人轮机长 索林·铜阀',
      '随船账房 格伦·铁算盘'
    ],
    openingNarrativeZh: '远洋碧波上飘来一阵规整的活塞泄压白雾，一艘两侧装着明轮桨叶的铜砧矮人蒸汽铁肋商船正缓速停航。轮机长索林擦着额头煤灰隔舷大喊：逆风多航了三昼夜导致锅炉软水见底、水手牙龈上火，愿以炉舱高热无烟煤饼与镀青铜防锈船钉平价交换淡水和柑橘鲜果！',
    choices: [
      {
        id: 'choice_v19_06_barter_freshwater_citrus_for_ship_nails_coal',
        approach: 'CRAFT_DELIVERY',
        labelZh: '【并舷煤水互市】匀出两桶备舱淡水与青柠鲜果，置换矮人防锈船钉与高热无烟煤饼',
        shortLabelZh: '以淡水鲜果解蒸汽船燃眉之急，换得修船青铜铆钉与高炉无烟精煤',
        summaryZh: '海上公平互市淡水鲜果，换取高炉无烟精煤饼、镀铜船钉与补给差价',
        resolutionNarrativeZh: '两船抛下防撞草垫并舷系缆，清冽淡水注入矮人冷凝水箱，索林爽快地搬出两箱高热无烟精煤饼与防海水腐蚀的镀锡青铜船钉，并补足了差价银币。',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { copperanvil_dwarves: 18, wayfarer_guild: 12 },
          guildGp: 55,
          goldDelta: 120,
          xpDelta: 290,
          items: [
            { id: 'mat_anthracite_furnace_briquette', nameZh: '高炉无烟精煤饼', count: 4 },
            { id: 'mat_tinned_bronze_ship_rivets', nameZh: '防锈镀锡青铜船钉', count: 3 }
          ]
        }
      },
      {
        id: 'choice_v19_06_recalibrate_brass_condenser_valve',
        approach: 'SKILL_CHECK_D20',
        skill: '巧手',
        ability: 'INT',
        dc: 13,
        labelZh: '【检修冷凝回水铜阀】登船帮索林清理盐垢卡死的蒸汽冷凝管，使其省下四成淡水损耗',
        shortLabelZh: '巧手疏通蒸汽冷凝回水铜管，获矮人轮机长亲赠的精密扭力扳手与工酬',
        summaryZh: '协助检修蒸汽冷凝回水阀解决漏水病根，获矮人工具与技术谢礼',
        resolutionNarrativeZh: '你钻进微烫的铜管舱，看出回水单向阀被海盐结晶顶歪了垫圈，用白醋与刮刀一刻钟便令蒸馏冷凝水重新涓涓回流。索林大拍大腿，重金酬谢并赠你一把矮人刻度扳手！',
        failNarrativeZh: '盐垢结得极硬，你同索林轮流敲除水垢也顺利恢复了七成回水效率。',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { copperanvil_dwarves: 22, starfall_arcanists: 10 },
          guildGp: 62,
          goldDelta: 155,
          xpDelta: 320,
          items: [{ id: 'tool_dwarven_calibrated_spanner', nameZh: '矮人黄铜刻度扳手', count: 1 }]
        }
      },
      {
        id: 'choice_v19_06_sign_midsea_relay_supply_pact',
        approach: 'DIPLOMATIC_PACT',
        labelZh: '【缔结外海中继补给契】约定在珊瑚埠外礁共建淡水煤饼中继浮囤，长期共享航海便利',
        shortLabelZh: '与铜砧远洋船队签下外海淡水精煤互助协定，长期降低修船与燃煤开销',
        summaryZh: '签订远洋煤水中继互助契约，提升海港繁荣并获预付合作定金',
        resolutionNarrativeZh: '格伦账房取出火漆印泥，双方在外海甲板上签妥《南洋煤水互济简契》，日后凡遇铜砧蒸汽船队皆可平价补给修船，并先期结算了一笔护航协作津贴。',
        effects: {
          prosperityDelta: 16,
          factionDeltas: { copperanvil_dwarves: 16, wayfarer_guild: 16 },
          guildGp: 60,
          goldDelta: 140,
          xpDelta: 300
        }
      }
    ]
  },

  /* ==================== B. 稀疏地底生态奇遇 (6 场: Subterranean Underworld Only) ==================== */
  {
    id: 'enc_v19_07_lost_miner_glow_firefly_beetle_escape',
    v19EventSlotIndex: 7,
    category: 'ADVENTURER_CAMARADERIE',
    causalGeographicRealm: 'subterranean_underworld',
    requiresSubterraneanStratum: true,
    forbiddenOnOverworldSurface: true,
    stratumFloor: 1,
    stratumId: 'stratum_1_collapsed_quarry_veins',
    titleZh: '《迷途矿工跟随微光萤甲虫脱困》',
    subtitleZh: '地底一层塌方岔道中老矿工油灯耗尽，成串趋风微光萤甲虫正朝通风裂隙缓飞',
    summaryZh: '稀疏地底矿脉偶遇油尽迷途的采石老矿工，可熄灭强光顺微光萤甲虫气流引路脱困并记下青金石副脉',
    briefZh: '地底迷途矿工油尽受困，顺微光萤甲虫趋风轨迹引路脱险',
    settlementId: 'settlement_copperanvil_hold',
    beaconArchetype: 'almiraj_snowball_blizzard_cairn',
    arenaArchetypeId: 'abandoned_dwarven_quarry_pit',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'subterranean_sparse_stratum',
    defaultActiveOnBoot: false,
    worldPos: { x: -460.0, y: -21.5, z: -340.0 },
    recommendedLevel: 3,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: [
      '迷途老采石匠 巴顿·灰镐',
      '趋风迁飞的微光萤甲虫群'
    ],
    openingNarrativeZh: '幽邃安静的地底第一层旧采石巷深处，老采石匠巴顿抱膝坐在熄灭的铜油灯旁，干粮袋早已见底。岩顶潮湿钟乳石间，十几只腹部泛着柔和琥珀微光的萤甲虫正贴着一丝极细微的新鲜冷风排成虚线缓飞——若贸然举起刺眼火把只会惊散虫群，唯有顺其习性方能找回主升降竖井。',
    choices: [
      {
        id: 'choice_v19_07_dim_torch_follow_firefly_draft',
        approach: 'SKILL_CHECK_D20',
        skill: '生存',
        ability: 'WIS',
        dc: 11,
        labelZh: '【遮光循萤引路】罩住火把强光搀扶老巴顿，顺萤甲虫迎风爬升轨迹寻回通风竖井',
        shortLabelZh: '不惊扰微光萤甲虫群，循新鲜气流带老矿工脱困并获赠青金石矿脉草图',
        summaryZh: '护虫循风带迷途老矿工安全脱困，获赠青金石矿点草图与采石谢银',
        resolutionNarrativeZh: '你用斗篷遮住灯焰，牵着老巴顿跟随那串静谧浮动的光点转过三道坍塌盲巷，果然听见主风井清脆的水滴回声！脱险后的巴顿千恩万谢，将刚才误闯发现的一处高纯度青金石露头位置画给了你。',
        failNarrativeZh: '途中虽绕了一段碎石弯路，你仍凭萤虫聚集的透风裂口成功将巴顿护送回安全区。',
        effects: {
          prosperityDelta: 10,
          factionDeltas: { copperanvil_dwarves: 16, wayfarer_guild: 12 },
          guildGp: 48,
          goldDelta: 85,
          xpDelta: 250,
          items: [{ id: 'ore_raw_lapis_lazuli_chunk', nameZh: '高纯度青金石原矿块', count: 3 }]
        }
      },
      {
        id: 'choice_v19_07_share_warm_barley_porridge_nonlethal_dust',
        approach: 'CRAFT_DELIVERY',
        labelZh: '【分食热麦粥与竹笼收粉】先喂老矿工热粥回力，再用透气竹笼轻收萤虫自然抖落的荧光粉',
        shortLabelZh: '救济饥寒矿工并依非杀生古法轻抖荧光鳞粉，放归全部活虫',
        summaryZh: '温粥救人并以非杀生竹笼轻集微光鳞粉，兼得善缘与炼金照明材',
        resolutionNarrativeZh: '一碗温热咸麦粥令巴顿脸色重泛红润；你取出涂了少许蜜水的细篾竹笼悬于岩壁，萤甲虫停驻吮蜜后振翅飞走，笼底恰好留下一层洁净柔和的夜光鳞粉，虫群毫发无伤。',
        effects: {
          prosperityDelta: 8,
          factionDeltas: { emerald_circle: 14, copperanvil_dwarves: 12 },
          guildGp: 45,
          goldDelta: 70,
          xpDelta: 245,
          items: [{ id: 'mat_nonlethal_firefly_lumen_dust', nameZh: '非杀生微光萤虫鳞粉', count: 3 }]
        }
      },
      {
        id: 'choice_v19_07_set_reflective_mica_waymarkers',
        approach: 'GUILD_PRIVILEGE',
        labelZh: '【钉立云母反光路牌】沿途在岔口嵌设公会云母指路片，永绝后人迷途之患',
        shortLabelZh: '护送脱困同时在三处易迷岔道钉妥云母反光路标，领公会排险津贴',
        summaryZh: '嵌设地底云母反光路标并护送矿工回井，获公会探窟排险赏金',
        resolutionNarrativeZh: '你沿途用短锤将六枚白云母反光薄片嵌进岩缝，哪怕微弱灯火亦能照见回井箭头，铜砧矿业行会为此向你核发了一笔探窟排险奖金。',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { wayfarer_guild: 15, copperanvil_dwarves: 14 },
          guildGp: 52,
          goldDelta: 105,
          xpDelta: 255
        }
      }
    ]
  },
  {
    id: 'enc_v19_08_myconid_quadrennial_bioluminescent_spore_rain',
    v19EventSlotIndex: 8,
    category: 'SEASONAL_FESTIVAL',
    causalGeographicRealm: 'subterranean_underworld',
    requiresSubterraneanStratum: true,
    forbiddenOnOverworldSurface: true,
    stratumFloor: 2,
    stratumId: 'stratum_2_bioluminescent_fungal_hollows',
    titleZh: '《荧光蕈人四年一度发光孢子雨盛典》',
    subtitleZh: '地底二层巨伞菌林缓缓飘落漫天青蓝微光孢子，蕈人长老正以共鸣脉动迎客',
    summaryZh: '稀疏幽静的地底二层菌窟恰逢四年一度发光孢子雨，静默参礼可获幽暗夜视祝福与止血菌粉',
    briefZh: '地底荧光蕈人四年一度发光孢子雨盛典，静默参礼获夜视赐福',
    settlementId: 'settlement_myconid_grotto',
    beaconArchetype: 'mandrake_choir_earmuff_patch',
    arenaArchetypeId: 'shrine_spring_grotto',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'subterranean_sparse_stratum',
    defaultActiveOnBoot: false,
    worldPos: { x: -190.0, y: -29.0, z: -280.0 },
    recommendedLevel: 4,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: [
      '荧光蕈人长老 普洛斯·青盖',
      '地下植物学者 玛露·星叶'
    ],
    openingNarrativeZh: '地底第二层湿润的钟乳穹顶下，数十株两人高的琉璃伞菌同时舒展菌褶，亿万点幽蓝与淡金色的发光孢子如无声春雪般缓缓飘旋。荧光蕈人部落围成静谧圆环，用温和的心灵共鸣邀请收起兵刃的旅人共享这场四年一遇的生命盛典。',
    choices: [
      {
        id: 'choice_v19_08_sheathe_arms_meditate_in_spore_snow',
        approach: 'DIPLOMATIC_PACT',
        labelZh: '【收刃静默参礼】卸下明火与铁刃盘坐菌环外围，以平和心绪回应蕈人长老的脉动',
        shortLabelZh: '恪守菌林静默礼仪沐浴发光孢子雨，获地底微光夜视祝福与菌丝友谊',
        summaryZh: '静默参礼获蕈人长老赐福，提升地底幽暗感知并获赠夜光孢子囊',
        resolutionNarrativeZh: '你熄灭明火、敛息静坐，温凉如雾的蓝金孢子落在肩头化作点点微芒。长老普洛斯缓步上前轻触你的手背，一股清凉宁神之力融入双眸，令你在幽暗地底视物愈发澄澈。',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { emerald_circle: 18, wayfarer_guild: 10 },
          guildGp: 54,
          goldDelta: 80,
          xpDelta: 295,
          permanentBlessing: {
            id: 'blessing_v19_myconid_spore_darkvision',
            nameZh: '青盖孢子微光感知',
            statSummaryZh: '地底幽暗环境察觉检定 +2，毒素豁免 +1'
          }
        }
      },
      {
        id: 'choice_v19_08_gift_rotted_oak_mulch_for_hemostatic_powder',
        approach: 'CRAFT_DELIVERY',
        labelZh: '【敬献橡木腐殖培养土】送上地表背来的湿润橡木屑，换取蕈人精筛的青蓝止血孢粉',
        shortLabelZh: '以地表纯净橡木腐殖质培育新苗，换得上等创伤止血菌粉与药膳松露',
        summaryZh: '互赠橡木腐殖土助幼菌萌发，换取高纯度止血孢子粉与白松露',
        resolutionNarrativeZh: '蕈人保育者欢欣地将纯净橡木屑铺入育苗石槽，回赠你三小瓶细腻清香的青盖止血孢子粉与两枚地底白松露，无论入药还是炖汤皆是上品。',
        effects: {
          prosperityDelta: 10,
          factionDeltas: { emerald_circle: 16 },
          guildGp: 48,
          goldDelta: 95,
          xpDelta: 280,
          items: [
            { id: 'consumable_myconid_hemostatic_spore', nameZh: '青盖速效止血孢子粉', count: 3 },
            { id: 'ing_subterranean_white_truffle', nameZh: '地底幽香白松露', count: 2 }
          ]
        }
      },
      {
        id: 'choice_v19_08_shoo_away_cap_gnawing_rock_rats',
        approach: 'SKILL_CHECK_D20',
        skill: '驯兽',
        ability: 'WIS',
        dc: 12,
        labelZh: '【苦艾烟驱离偷食岩鼠】不伤生灵在岩缝点起薄荷苦艾草束，熏退觊觎幼菌的灰岩鼠群',
        shortLabelZh: '用草本清烟温和驱走偷啃菌伞的岩鼠，护住盛典育苗区并获谢礼',
        summaryZh: '草本清烟无血腥驱退岩鼠群，不惊扰孢子雨庆典并获蕈人宝石谢礼',
        resolutionNarrativeZh: '你在下风岩穴燃起一小束薄荷苦艾叶，辛凉气味令十几只灰岩鼠乖乖吱吱退回深洞，既未见血亦未扰乱漫天孢子舞，长老特命幼蕈捧来两枚地底紫水晶原石相谢。',
        failNarrativeZh: '有两只馋嘴岩鼠试图绕路，被你轻敲盾沿及时惊走，育苗区安然无恙。',
        effects: {
          prosperityDelta: 10,
          factionDeltas: { emerald_circle: 16, wayfarer_guild: 12 },
          guildGp: 50,
          goldDelta: 115,
          xpDelta: 285
        }
      }
    ]
  },
  {
    id: 'enc_v19_09_abandoned_rail_rust_beetle_migration',
    v19EventSlotIndex: 9,
    category: 'WORLD_RAID_ANOMALY',
    causalGeographicRealm: 'subterranean_underworld',
    requiresSubterraneanStratum: true,
    forbiddenOnOverworldSurface: true,
    stratumFloor: 3,
    stratumId: 'stratum_3_abandoned_iron_rail_gallery',
    titleZh: '《废弃矿轨噬铁甲虫群迁徙》',
    subtitleZh: '成列背甲泛铜绿的噬铁甲虫正顺三层旧铁轨啃食迁徙，即将逼近在用支线',
    summaryZh: '地底三层废弃矿道出现周期性迁徙的噬铁甲虫群，可扳动道岔引往废铁坑或采集助焊酸腺',
    briefZh: '地底三层噬铁甲虫群顺旧矿轨迁徙，扳动道岔即可化害为材',
    settlementId: 'settlement_copperanvil_hold',
    beaconArchetype: 'alchemist_cauldron_altar',
    arenaArchetypeId: 'abandoned_dwarven_quarry_pit',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'subterranean_sparse_stratum',
    defaultActiveOnBoot: false,
    worldPos: { x: 180.0, y: -36.5, z: -310.0 },
    recommendedLevel: 5,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: [
      '护轨矮人工头 杜林·铁楔',
      '成列迁徙的铜绿噬铁甲虫群'
    ],
    openingNarrativeZh: '地底第三层幽暗的旧矿车铁轨上传来密集清脆的咔嚓啃噬声——约莫三十余只巴掌大小、背甲泛着孔雀石铜绿光泽的噬铁甲虫正排成单列顺着锈蚀钢轨缓慢前移。工头杜林急得直搓手：前方五十步便是连接运矿主井的活道岔，若不及时引开，整段新铺钢轨都要被啃成麻花！',
    choices: [
      {
        id: 'choice_v19_09_switch_rail_points_to_slag_pit',
        approach: 'SKILL_CHECK_D20',
        skill: '巧手',
        ability: 'DEX',
        dc: 13,
        labelZh: '【撬动道岔引向废渣坑】卸断旧连接鱼尾板并扳转道岔，将虫群平稳导入堆满废铁渣的盲巷',
        shortLabelZh: '巧改矿轨走向令噬铁甲虫改道废铁渣坑，兵不血刃保住主干运矿轨',
        summaryZh: '扳转道岔将噬铁甲虫群导入废渣盲巷，获矮人护轨赏金与天然铜绿颜料',
        resolutionNarrativeZh: '你滴上机油果断扳转沉重铸铁道岔，并用两块锈铁片搭成引桥。领头母虫顺着铁腥味带队拐进废渣盲巷大快朵颐，不仅主轨毫发无损，虫群蜕落在轨枕上的铜绿甲片还是极佳的矿物颜料！',
        failNarrativeZh: '道岔锈得紧实，你与杜林合力用撬杠猛压才赶在虫头抵达前扳到位，顺顺当当引开了虫群。',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { copperanvil_dwarves: 20, wayfarer_guild: 12 },
          guildGp: 62,
          goldDelta: 150,
          xpDelta: 335,
          items: [{ id: 'pigment_malachite_beetle_patina', nameZh: '孔雀石铜绿天然蜕甲粉', count: 3 }]
        }
      },
      {
        id: 'choice_v19_09_lure_worker_beetles_for_flux_acid',
        approach: 'CRAFT_DELIVERY',
        labelZh: '【撒废铁屑收集助焊酸液】在石盘撒上锻炉生铁碎屑，用玻璃滴管收集工虫分泌的除锈助焊液',
        shortLabelZh: '投喂废生铁屑收集工虫颚部助焊净铁液，供高炉锻接复合钢之用',
        summaryZh: '以废铁屑和平采收噬铁虫除锈助焊液，获高炉锻造稀有辅料',
        resolutionNarrativeZh: '噬铁工虫遇上松散生铁屑顿时分泌出晶莹微酸的净铁酶液，你用耐酸琉璃瓶轻松接满两瓶——此物涂于高炉折叠锻钢接缝处可令夹渣尽消、焊合如一！',
        effects: {
          prosperityDelta: 10,
          factionDeltas: { copperanvil_dwarves: 16, starfall_arcanists: 12 },
          guildGp: 56,
          goldDelta: 120,
          xpDelta: 320,
          items: [{ id: 'mat_rust_beetle_forging_flux', nameZh: '噬铁虫净铁助焊酶液', count: 2 }]
        }
      },
      {
        id: 'choice_v19_09_cull_aggro_horned_soldier_beetles',
        approach: 'MARTIAL_TACTICAL',
        labelZh: '【钝锤震退狂暴兵虫】持钝器敲击钢轨发出高频震波，击退三只离队护群的铁颚兵虫',
        shortLabelZh: '以钝击震波驱散护群铁颚兵虫，护住运矿矿车并拾取坚硬鞘翅',
        summaryZh: '钝击震退离队铁颚兵虫，保住运矿支线并获甲虫金属鞘翅',
        resolutionNarrativeZh: '你避开易崩刃的硬砍，重锤猛砸空心钢轨激起清脆高频震颤，三只张牙舞爪的兵虫被震得六足发麻翻滚退入暗沟，留下一对泛着暗钢冷光的坚硬外鞘。',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { copperanvil_dwarves: 16, border_wardens: 12 },
          guildGp: 58,
          goldDelta: 140,
          xpDelta: 330,
          items: [{ id: 'mat_ironjaw_beetle_elytra', nameZh: '铁颚甲虫暗钢鞘翅', count: 2 }]
        }
      }
    ]
  },
  {
    id: 'enc_v19_10_subterranean_river_lantern_exile_raft_night_market',
    v19EventSlotIndex: 10,
    category: 'ROUND_TABLE_CONTRACT',
    causalGeographicRealm: 'subterranean_underworld',
    requiresSubterraneanStratum: true,
    forbiddenOnOverworldSurface: true,
    stratumFloor: 3,
    stratumId: 'stratum_3_silent_darkwater_channel',
    titleZh: '《暗河提灯流亡者竹筏夜市开市》',
    subtitleZh: '三层地下暗河湾聚拢七八张挂青萤纸灯的楠竹筏，无籍探窟客正低声易货',
    summaryZh: '稀疏地底暗河缓水湾偶遇提灯流亡者竹筏小夜市，可对暗语淘换探窟旧工具或以鲜蔬换盲鱼干',
    briefZh: '地底暗河提灯竹筏夜市悄然聚拢，可平价淘换探窟奇物与鲜蔬互市',
    settlementId: 'settlement_myconid_grotto',
    beaconArchetype: 'owl_peddler_blindbox_counter',
    arenaArchetypeId: 'shrine_spring_grotto',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'subterranean_sparse_stratum',
    defaultActiveOnBoot: false,
    worldPos: { x: -320.0, y: -38.0, z: 140.0 },
    recommendedLevel: 5,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: [
      '独臂摆渡老妪 篾婆阿青',
      '流亡锁匠 灰耳洛克'
    ],
    openingNarrativeZh: '幽静无波的地底第三层暗河回水湾里，七八张扎着油浸楠竹的平底筏首尾相扣，每张筏头只悬一盏豆大青萤纸灯，水影摇曳如星。常年居于地底的无籍采药人与旧朝流亡工匠在此互通有无，不收重税亦不问来历，只认规矩与实货。',
    choices: [
      {
        id: 'choice_v19_10_barter_surface_greens_for_blindfish_and_oilcloth',
        approach: 'CRAFT_DELIVERY',
        labelZh: '【地表鲜蔬易货】拿出清脆卷心菜与柑橘干，向竹筏摊主换取暗河盲鱼干与桐油避水布',
        shortLabelZh: '以地底稀缺的新鲜果蔬平价易货，换得滋补盲鱼干与防潮桐油帆布',
        summaryZh: '用地面鲜蔬与竹筏摊主友善互市，换取暗河雪白盲鱼干与避水油布',
        resolutionNarrativeZh: '地底摊主们一见翠绿新鲜的地面果蔬无不眉开眼笑，篾婆阿青麻利地包好一捆无刺肥嫩的暗河雪盲鱼干与两卷双层桐油避水布塞进你怀里，还附赠了一袋古铜钱。',
        effects: {
          prosperityDelta: 10,
          factionDeltas: { wayfarer_guild: 14 },
          guildGp: 54,
          goldDelta: 95,
          xpDelta: 310,
          items: [
            { id: 'ing_smoked_cave_blindfish', nameZh: '暗河烟熏雪盲鱼干', count: 3 },
            { id: 'mat_tung_oil_waterproof_canvas', nameZh: '双层桐油避水帆布', count: 2 }
          ]
        }
      },
      {
        id: 'choice_v19_10_true_sight_browse_locksmith_salvage_tray',
        approach: 'TRUE_SIGHT_APPRAISAL',
        trueSightAppraisal: true,
        labelZh: '【真眼淘旧货盘】在灰耳洛克的锈铜杂件竹盘里，挑出带矮人内簧的精钢探窟鹤嘴锄头',
        shortLabelZh: '于旧铁杂件盘中慧眼识珠，仅花数十铜子淘得冷锻精钢探窟短镐',
        summaryZh: '真眼在竹筏旧货摊淘得矮人冷锻短鹤嘴镐，并结识地底摆渡眼线',
        resolutionNarrativeZh: '你拨开一堆生锈门轴，一眼认出那枚裹着河泥却刃口乌亮的矮人冷锻钨钢镐头，爽快付账买下；洛克见你识货不压价，悄悄告知了下游两处暗河浅滩捷径。',
        effects: {
          prosperityDelta: 8,
          factionDeltas: { wayfarer_guild: 16, starfall_arcanists: 10 },
          guildGp: 58,
          goldDelta: 135,
          xpDelta: 325,
          items: [{ id: 'tool_coldforged_delver_pickhead', nameZh: '冷锻精钢探窟短镐', count: 1 }]
        }
      },
      {
        id: 'choice_v19_10_mend_bamboo_raft_lashings_for_ferry_pass',
        approach: 'SKILL_CHECK_D20',
        skill: '巧手',
        ability: 'DEX',
        dc: 12,
        labelZh: '【替篾婆紧固麻缆】帮独臂摆渡老妪重扎松脱的竹筏尾缆，获暗河免费摆渡木牌',
        shortLabelZh: '搭手修补老妪竹筏浸水篾索，获赠暗河夜市通行木牌与河蚌珍珠',
        summaryZh: '助人为乐加固竹筏尾缆，获暗河通行信物与天然淡水河珠',
        resolutionNarrativeZh: '你蹲在筏尾用航海双套结替阿青把磨损篾缆重新绑紧封蜡，老妪眼眶微热，从怀里摸出一枚刻着水波纹的乌木渡牌与两颗暗河老蚌白珠塞给你作谢礼。',
        failNarrativeZh: '竹篾湿滑略扎手指，你耐心缠紧两道副绳同样把竹筏修得稳稳当当。',
        effects: {
          prosperityDelta: 10,
          factionDeltas: { wayfarer_guild: 15, sunken_bell_abbey: 12 },
          guildGp: 52,
          goldDelta: 110,
          xpDelta: 305,
          items: [{ id: 'gem_darkriver_freshwater_pearl', nameZh: '暗河老蚌莹白河珠', count: 2 }]
        }
      }
    ]
  },
  {
    id: 'enc_v19_11_geothermal_spring_mithril_crystal_outcrop',
    v19EventSlotIndex: 11,
    category: 'OVERSKILL_ENLIGHTENMENT',
    causalGeographicRealm: 'subterranean_underworld',
    requiresSubterraneanStratum: true,
    forbiddenOnOverworldSurface: true,
    stratumFloor: 4,
    stratumId: 'stratum_4_geothermal_mineral_vents',
    titleZh: '《地底热泉秘银晶簇露头涌现》',
    subtitleZh: '四层间歇硫磺热泉退落半尺，乳白石英脉壁上新凝出银蓝生辉的秘银细晶簇',
    summaryZh: '稀疏地底四层热泉眼退潮露出新生秘银原晶簇，需掐准喷发间隙冷凿留根方能安全采收',
    briefZh: '地底四层热泉退水露出秘银晶簇，趁间歇期留根冷凿采矿',
    settlementId: 'settlement_copperanvil_hold',
    beaconArchetype: 'celestial_monolith_starring',
    arenaArchetypeId: 'alchemical_crystal_excavation',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'subterranean_sparse_stratum',
    defaultActiveOnBoot: false,
    worldPos: { x: 340.0, y: -44.0, z: 90.0 },
    recommendedLevel: 6,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: [
      '年轻探矿学徒 托比·银凿',
      '热泉测温矮人 格里姆'
    ],
    openingNarrativeZh: '地底第四层氤氲着微温水汽的石灰华阶地上，一处间歇热泉刚刚回落，露出水线下方一尺长、泛着清冷月华银蓝光泽的原生秘银晶簇！年轻学徒托比拎着大铁锤便要猛砸，老格里姆连忙喝止：热泉每隔百息便会二次喷涌滚水，且蛮锤重击会震碎母脉晶根！',
    choices: [
      {
        id: 'choice_v19_11_timed_cold_chisel_leave_root_seed',
        approach: 'SKILL_CHECK_D20',
        skill: '自然',
        ability: 'WIS',
        dc: 14,
        labelZh: '【听泉留根冷凿】默数泉眼气泡节律，以细钢钎贴缝取下上端成熟秘银晶并完好保留晶根',
        shortLabelZh: '掐准间歇泉百息窗口精准冷凿，既得无瑕秘银原晶又护住再生母脉',
        summaryZh: '听泉控时留根采收无瑕秘银原晶，获高阶锻材与永续采矿口碑',
        resolutionNarrativeZh: '你俯耳贴石听准水脉回吸声，趁间歇空档手起钎落，三下轻巧剔下两簇澄澈如月华的秘银枝晶，基底晶根完好留存并在蒸汽滋养下继续微光闪烁。格里姆赞叹不已！',
        failNarrativeZh: '泉水提前咕嘟翻涌，你果断收手退上高台，虽只凿下一小簇边晶但全员毫发无伤。',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { copperanvil_dwarves: 20, emerald_circle: 14 },
          guildGp: 70,
          goldDelta: 180,
          xpDelta: 375,
          items: [{ id: 'ore_pure_hydrothermal_mithril_cluster', nameZh: '热泉月华秘银原晶', count: 2 }]
        }
      },
      {
        id: 'choice_v19_11_dig_diversion_trench_protect_apprentice',
        approach: 'MARTIAL_TACTICAL',
        labelZh: '【开凿导流石渠】挥镐在泉唇侧方凿通泄水斜槽，将沸水导向低洼废坑永绝烫伤险情',
        shortLabelZh: '抢在热泉喷涌前凿通侧向泄水沟，护住探矿学徒并平分采出银矿',
        summaryZh: '开凿热泉泄水斜槽消除喷溅隐患，获矮人行会工酬与秘银碎晶',
        resolutionNarrativeZh: '你挥动十字镐三两下劈开疏松石灰华岩唇引出斜槽，紧接着热泉轰然涌出，滚水尽数顺斜槽泻入下层暗沟，晶壁稳稳裸露在外，托比安全采下晶簇与你对半分润。',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { copperanvil_dwarves: 18, wayfarer_guild: 14 },
          guildGp: 64,
          goldDelta: 155,
          xpDelta: 355,
          items: [{ id: 'ore_pure_hydrothermal_mithril_cluster', nameZh: '热泉月华秘银原晶', count: 1 }]
        }
      },
      {
        id: 'choice_v19_11_bottle_mineral_sulfur_spring_essence',
        approach: 'TRUE_SIGHT_APPRAISAL',
        trueSightAppraisal: true,
        labelZh: '【真眼汲取媒染矿泉卤】识破泉眼池底沉淀的明矾秘银矿卤，装瓶作锦缎固色极品媒染剂',
        shortLabelZh: '采集晶簇旁富含明矾与银离子的天然热泉卤水，供成衣染坊固色之用',
        summaryZh: '汲取天然银矾热泉矿卤与少量边晶，获成衣染坊紧俏媒染奇材',
        resolutionNarrativeZh: '你看出晶簇下方乳白浅池实为罕见的天然银矾矿卤，装满三只陶瓶再顺手拾取自然剥落的秘银砂，带回城中染坊足以染出永不褪色的月白锦缎。',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { starfall_arcanists: 16, copperanvil_dwarves: 12 },
          guildGp: 62,
          goldDelta: 165,
          xpDelta: 350,
          items: [{ id: 'mat_silver_alum_mordant_brine', nameZh: '地热银矾固色矿卤', count: 3 }]
        }
      }
    ]
  },
  {
    id: 'enc_v19_12_ancient_dynasty_stone_golem_boundary_patrol',
    v19EventSlotIndex: 12,
    category: 'OVERSKILL_ENLIGHTENMENT',
    causalGeographicRealm: 'subterranean_underworld',
    requiresSubterraneanStratum: true,
    forbiddenOnOverworldSurface: true,
    stratumFloor: 5,
    stratumId: 'stratum_5_sunken_dynasty_causeway',
    titleZh: '《古朝石像守卫巡界》',
    subtitleZh: '五层古石板甬道上一尊青苔玄武岩石像守卫持戟缓步巡界，不越黄铜界线便不妄开杀戒',
    summaryZh: '稀疏地底五层古朝界碑道偶遇仍按千年律令巡逻的玄武岩石像守卫，可循节拍避让、验符放行或修复裂芯',
    briefZh: '地底五层古朝石像守卫按律巡界，守界验符即可和平通行',
    settlementId: 'anchor_sunken_abbey',
    beaconArchetype: 'dullahan_eclipse_lily_sword_stone',
    arenaArchetypeId: 'shattered_imperial_colosseum',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'subterranean_sparse_stratum',
    defaultActiveOnBoot: false,
    worldPos: { x: 40.0, y: -51.5, z: 260.0 },
    recommendedLevel: 6,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: [
      '沉钟考古司铎 贝内特',
      '覆苔古朝玄武岩巡界石卫'
    ],
    openingNarrativeZh: '地底第五层空旷肃穆的古朝青石驰道上，一尊肩覆青苔、眼窝泛着温润琥珀微光的玄武岩石像正迈着严整沉稳的六拍步幅往返巡界。司铎贝内特低声提醒：此乃初代封魔纪留下的守界机关而非狂暴魔物，只要不毁损黄铜界碑、或懂得古守夜礼制，便可安然共处。',
    choices: [
      {
        id: 'choice_v19_12_salute_six_beat_watch_cipher',
        approach: 'SKILL_CHECK_D20',
        skill: '历史',
        ability: 'INT',
        dc: 13,
        labelZh: '【叩响六拍守夜礼】依初代封魔碑“六响镇魂”节律轻叩盾面，向巡界石卫致守夜同袍礼',
        shortLabelZh: '以古朝六响守夜节律叩盾致意，令石像守卫单膝驻戟让出秘道并赐古铭拓片',
        summaryZh: '叩响六拍守夜古礼获石卫认可让行，拓得古朝筑城铭文与秘宝匣',
        resolutionNarrativeZh: '你按“六、三、五、一”的古钟节拍用剑柄轻叩青石界桩，玄武岩石卫停步转身，右手长戟铿然顿地单膝行礼，主动移开身躯露出壁龛内尘封的守夜犒赏铜匣！',
        failNarrativeZh: '第三拍节奏略快，石卫驻足审视片刻见你并无敌意，仍缓缓侧身放你沿界线外侧安全通过。',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { sunken_bell_abbey: 20, starfall_arcanists: 16 },
          guildGp: 72,
          goldDelta: 195,
          xpDelta: 390,
          items: [{ id: 'relic_first_dynasty_ward_tablet', nameZh: '初代守界玄武岩铭牌', count: 1 }]
        }
      },
      {
        id: 'choice_v19_12_seal_cracked_lead_stabilizer_seam',
        approach: 'CRAFT_DELIVERY',
        labelZh: '【蜂蜡铅泥修补胸口裂纹】趁石卫驻步换向间隙，替其填补胸口渗漏微光的稳压铅芯细缝',
        shortLabelZh: '用蜂蜡松脂替千年石卫封固风化裂隙，防其日后失控并获古银犒金',
        summaryZh: '巧手修补巡界石卫胸口风化裂隙，消除暴走隐患并获考古学会重奖',
        resolutionNarrativeZh: '趁石卫在界碑端头停驻十息的空档，你上前用温热蜂蜡调和矿泥抹平其胸甲风化裂缝。琥珀眼芒随即由急促转为平和，石卫抬起巨掌将一枚坠落槽内的古金币稳稳推至你掌心。',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { sunken_bell_abbey: 18, copperanvil_dwarves: 14 },
          guildGp: 68,
          goldDelta: 180,
          xpDelta: 380
        }
      },
      {
        id: 'choice_v19_12_disable_rogue_flanking_sentry_core',
        approach: 'MARTIAL_TACTICAL',
        labelZh: '【卸除侧廊失控副卫】精准挑出侧廊那具独眼发红、偏离界线的破损副石卫背脊楔销',
        shortLabelZh: '只制服偏离界线濒临失控的破损副卫，主巡界石卫默许并嘉许排险',
        summaryZh: '精准拔除失控副石卫背脊动力楔销，保古道畅通并回收稳压铅晶',
        resolutionNarrativeZh: '你绕至侧廊那具步履踉跄的破损副卫身后，趁其挥臂僵直一瞬拔出松脱的黄铜背楔，令其轰然休眠；主道上的巡界石卫颔首致意后继续安静巡行。',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { border_wardens: 16, sunken_bell_abbey: 16 },
          guildGp: 70,
          goldDelta: 205,
          xpDelta: 385,
          items: [{ id: 'mat_ancient_golem_lead_core', nameZh: '古朝石卫稳压铅芯', count: 1 }]
        }
      }
    ]
  },

  /* ==================== C. 王都皇家拍卖、城镇百业与官道驿站事件 (6 场: Strict Settlement/Road Causality) ==================== */
  {
    id: 'enc_v19_13_royal_octagon_weekend_night_auction',
    v19EventSlotIndex: 13,
    category: 'ROUND_TABLE_CONTRACT',
    causalGeographicRealm: 'civic_settlement_or_post',
    requiredSettlementTier: 'royal_capital',
    targetMacroSettlementId: 'capital_morningstar_dawncrest',
    forbiddenSettlementTiers: ['small_village', 'medium_town'],
    forbiddenInOcean: true,
    stratumFloor: 0,
    titleZh: '《王都皇家八角拍卖行周末珍品夜拍开槌》',
    subtitleZh: '晨辉圣冠王都八角穹顶灯火通明，首席执槌官敲响纯银小槌开启周末古董珍品夜拍',
    summaryZh: '仅限王都举办的皇家八角拍卖行周末夜拍盛会，可冷眼辨伪举牌捡漏、委托寄拍或揭穿托价虚火',
    briefZh: '王都皇家八角拍卖行周末珍品夜拍开槌，举牌鉴宝理性竞拍',
    settlementId: 'anchor_high_town',
    beaconArchetype: 'golden_contract_scales',
    arenaArchetypeId: 'owl_peddler_blindbox_bazaar',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'royal_capital_civic_venue',
    defaultActiveOnBoot: false,
    worldPos: { x: 262.0, y: 12.0, z: 378.0 },
    recommendedLevel: 4,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: [
      '皇家首席执槌官 维克多·金槌',
      '古董鉴藏家 海伦娜夫人',
      '锦衣托价掮客 狐眼卢卡'
    ],
    openingNarrativeZh: '唯有在晨辉圣冠王都核心街区方能见到的八角琉璃穹顶拍卖大厅内，枝形黄铜烛台映亮天鹅绒展台。首席执槌官维克多轻敲银槌，今晚压轴三件拍品依次登台：一柄蒙尘的矮人大师试锻短剑、一匣海外大马士革玫瑰龙涎香膏，以及一只被掮客频频哄抬叫价的镀金酒爵。理性定好心理顶价或开启真眼辨识款识，方为拍场赢家。',
    choices: [
      {
        id: 'choice_v19_13_true_sight_snipe_master_proof_shortsword',
        approach: 'TRUE_SIGHT_APPRAISAL',
        trueSightAppraisal: true,
        labelZh: '【真眼验款平价举牌】避开被托价哄抬的镀金假爵，一百二十金底价拍走带矮人暗记的试锻名刃',
        shortLabelZh: '看穿掮客哄抬陷阱，底价举牌拍得护手内侧刻有大师钢印的折叠钢短剑',
        summaryZh: '真眼识破托价赝品并底价拍下矮人大师试锻短剑，净赚鉴藏差价与名望',
        resolutionNarrativeZh: '你对哄抬至虚高的镀金酒爵置若罔闻，待无人留意的蒙尘短剑登台时稳稳举起木牌以底价落槌。当众拭去剑格油泥露出铜砧初代炉主暗记后，满堂藏家惊叹艳羡，海伦娜夫人当场愿出溢价收购或由你留作佩剑！',
        effects: {
          prosperityDelta: 16,
          factionDeltas: { wayfarer_guild: 16, copperanvil_dwarves: 16, starfall_arcanists: 12 },
          guildGp: 68,
          goldDelta: 220,
          xpDelta: 360,
          items: [{ id: 'weapon_auction_master_folded_shortsword', nameZh: '大师暗记折叠钢短剑', count: 1 }]
        }
      },
      {
        id: 'choice_v19_13_consign_pelagic_and_delve_curios',
        approach: 'CRAFT_DELIVERY',
        labelZh: '【正规专场委托寄拍】将远洋与探窟所得珍品交八角行公开寄拍，扣除一成佣金稳收现银',
        shortLabelZh: '通过王都皇家拍卖行正规渠道寄售奇珍，免受黑市压价稳收丰厚落槌银',
        summaryZh: '委托皇家八角拍卖行公开寄售探险珍品，稳获合理溢价与贵宾席资格',
        resolutionNarrativeZh: '你按章签妥寄拍契据，执槌官维克多以专业讲词引得三家商会良性竞价，扣除一成行会佣金后仍为你结清了一笔干净体面的金镑，并奉上八角行常客铜牌。',
        effects: {
          prosperityDelta: 18,
          factionDeltas: { wayfarer_guild: 18 },
          guildGp: 64,
          goldDelta: 245,
          xpDelta: 345,
          items: [{ id: 'token_royal_octagon_auction_paddle', nameZh: '皇家八角拍场贵宾号牌', count: 1 }]
        }
      },
      {
        id: 'choice_v19_13_expose_shill_bidder_uphold_charter',
        approach: 'DIPLOMATIC_PACT',
        labelZh: '【举证揭穿托价掮客】向执槌官呈验狐眼卢卡串通抬价的字据，维护王都拍场公信力',
        shortLabelZh: '助首席执槌官清退违规哄抬物价的托价客，获拍卖行督察谢金',
        summaryZh: '揭穿拍场串通托价行为平抑虚火，获皇家拍卖行风纪赏银与声望',
        resolutionNarrativeZh: '维克多核实你递上的托价暗记后当场宣布镀金酒爵流拍，并将狐眼卢卡轰出八角厅、罚没其保证金分作举报嘉奖，满场实业商贾抚掌称快！',
        effects: {
          prosperityDelta: 20,
          factionDeltas: { silver_dawn_inquisition: 18, border_wardens: 14, wayfarer_guild: 14 },
          guildGp: 62,
          goldDelta: 190,
          xpDelta: 340
        }
      }
    ]
  },
  {
    id: 'enc_v19_14_brocade_couture_spring_floral_garment_show',
    v19EventSlotIndex: 14,
    category: 'SEASONAL_FESTIVAL',
    causalGeographicRealm: 'civic_settlement_or_post',
    requiredSettlementTier: 'royal_capital',
    targetMacroSettlementId: 'capital_emeraldbough_whitebirch',
    forbiddenSettlementTiers: ['small_village'],
    forbiddenInOcean: true,
    stratumFloor: 0,
    titleZh: '《锦绣成衣庄春季花朝新衣展》',
    subtitleZh: '白桦银月王都锦绣成衣庄悬起茜草红与青金蓝绸幔，诚邀旅人品鉴天然矿物草木染春衫',
    summaryZh: '王都锦绣成衣庄举办花朝节新衣品鉴展，可供应草木矿物染料、登台试穿常服或定制轻便行装',
    briefZh: '王都锦绣成衣庄花朝新衣展启幕，天然草木矿物染春衫亮相',
    settlementId: 'settlement_emerald_grove',
    beaconArchetype: 'sakura_dryad_nectar_teatable',
    arenaArchetypeId: 'spring_sakura_dryad_teahouse',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'royal_capital_civic_venue',
    defaultActiveOnBoot: false,
    worldPos: { x: 900.0, y: 14.0, z: 98.0 },
    recommendedLevel: 3,
    requiresFlyingMount: false,
    seasonRequirement: null,
    preferredWeatherIds: ['spring_cherry_blossom_breeze', 'clear_radiant_breeze'],
    earthlingActorsZh: [
      '锦绣庄首席裁缝 丝薇雅·银剪',
      '草木染师 蓼蓝阿周'
    ],
    openingNarrativeZh: '白桦银月王都繁华的织锦长街上，双层飞檐的【锦绣成衣庄】门前铺开了花朝节走秀木台，衣架上陈列着以茜草根、板蓝叶、青金石粉与大马士革玫瑰露染就的春款窄袖骑装与游侠斗篷。首席裁缝丝薇雅正愁压轴的“晴空月白披风”还缺最后一味天然固色染材，亦欢迎风采出众的冒险者登台试衣。',
    choices: [
      {
        id: 'choice_v19_14_supply_lapis_and_rose_mordant_dyes',
        approach: 'CRAFT_DELIVERY',
        labelZh: '【交付青金石粉与玫瑰露】献上实地采研的矿物草木染材，助染坊完成压轴春装固色',
        shortLabelZh: '直供天然青金石色粉与玫瑰冷露，获裁缝回赠花朝节限定青金刺绣常服',
        summaryZh: '供应天然矿物草木染材促成新衣展压轴亮相，获赠定制春衫与原料货款',
        resolutionNarrativeZh: '阿周接过色泽纯正的青金石细粉与玫瑰露媒染入缸，织物出水晾干后泛出如雨后晴空般的清透蔚蓝！丝薇雅欣喜若狂，不仅结清染材银两，更量身裁赠你一套花朝节限定刺绣行装。',
        effects: {
          prosperityDelta: 15,
          factionDeltas: { emerald_circle: 16, wayfarer_guild: 12 },
          guildGp: 52,
          goldDelta: 135,
          xpDelta: 275,
          items: [{ id: 'attire_floral_festival_lapis_tunic', nameZh: '花朝青金绣纹轻便春衫', count: 1 }]
        }
      },
      {
        id: 'choice_v19_14_model_traveler_cloak_on_runway',
        approach: 'SKILL_CHECK_D20',
        skill: '表演',
        ability: 'CHA',
        dc: 12,
        labelZh: '【披挂游侠新衣登台】换上防风亚麻斗篷走上花朝木台展示实用暗袋与利落剪裁',
        shortLabelZh: '亲自登台演绎远行游侠春装的飒爽身姿，引爆订购热潮并获出场礼金',
        summaryZh: '登台展示兼具美观与暗袋功能的游侠新衣，获成衣庄礼金与试穿披风',
        resolutionNarrativeZh: '你披上靛青拼米白翻领的修身游侠披风，在花瓣微风中利落转身亮出两侧防雨卷轴暗袋，台下商旅与青年冒险者纷纷下单订制，丝薇雅笑着将身上这件样品披风连同礼金一并赠你！',
        failNarrativeZh: '你步伐略显拘谨，反倒衬出猎装质朴耐穿的本色，照样赢得不少务实旅人捧场。',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { emerald_circle: 12, wayfarer_guild: 14 },
          guildGp: 48,
          goldDelta: 110,
          xpDelta: 260,
          items: [{ id: 'attire_indigo_wayfarer_spring_cloak', nameZh: '靛青防风游侠春披风', count: 1 }]
        }
      },
      {
        id: 'choice_v19_14_sign_leased_boutique_consignment_link',
        approach: 'DIPLOMATIC_PACT',
        labelZh: '【洽谈租铺成衣代销契】约定为你在集镇租赁的临街铺面直供当季平价成衣货源',
        shortLabelZh: '与王都锦绣成衣庄打通成衣批发供货线，为自有租赁商铺增添热销品类',
        summaryZh: '签订成衣直供代销协定，打通王都染织工坊至各地租铺的稳定货源',
        resolutionNarrativeZh: '丝薇雅正想把平价耐穿的粗亚麻工装销往外埠集镇，当即与你签下八折直供批发契据，并预付了一笔渠道开拓津贴。',
        effects: {
          prosperityDelta: 16,
          factionDeltas: { wayfarer_guild: 16, emerald_circle: 12 },
          guildGp: 54,
          goldDelta: 125,
          xpDelta: 270
        }
      }
    ]
  },
  {
    id: 'enc_v19_15_three_story_banquet_hall_master_seafood_feast',
    v19EventSlotIndex: 15,
    category: 'CULINARY_DIPLOMACY',
    causalGeographicRealm: 'civic_settlement_or_post',
    requiredSettlementTier: 'royal_capital_or_grand_port',
    targetMacroSettlementId: 'town_seagull_estuary_harbor',
    forbiddenSettlementTiers: ['small_village'],
    forbiddenInOcean: true,
    stratumFloor: 0,
    titleZh: '《三层迎宾大酒楼名厨海鲜品鉴宴》',
    subtitleZh: '临海大埠三层飞檐迎宾酒楼高悬彩灯，总厨正急征当日鲜钓海鲈、紫海胆与金枪鱼开席',
    summaryZh: '仅在王都或大型海港商埠开席的三层迎宾大酒楼海鲜品鉴宴，可直供鲜海产、同台切磋刀工或品席结交商脉',
    briefZh: '三层迎宾大酒楼名厨海鲜品鉴宴开席，急收当日鲜钓海鲈海胆',
    settlementId: 'settlement_greyhaven_port',
    beaconArchetype: 'ironpot_culinary_camp',
    arenaArchetypeId: 'merchant_crossroad_pavilion',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'royal_capital_civic_venue',
    defaultActiveOnBoot: false,
    worldPos: { x: 288.0, y: 8.5, z: 696.0 },
    recommendedLevel: 4,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: [
      '迎宾大酒楼金勺总厨 郑伯·观潮',
      '海产行商 佩里·银鳞'
    ],
    openingNarrativeZh: '白鸥海湾大港核心街口，三层雕梁画栋的【观潮迎宾大酒楼】宾客盈门、蒸笼白气直上飞檐。金勺总厨郑伯正站在后厨冰案前验货：今日八桌行会会长品鉴席急需刚离水的礁湾花海鲈与饱满紫海胆黄，若懂海鲜庖丁火候更能登堂助厨共襄盛举！',
    choices: [
      {
        id: 'choice_v19_15_deliver_reef_seabass_and_purple_urchin',
        approach: 'CRAFT_DELIVERY',
        labelZh: '【直供鲜钓海鲈与紫海胆】送上礁石湾刚起水的活海鲈与冰镇海胆，现结酒楼直采鲜价',
        shortLabelZh: '向迎宾大酒楼后厨直供一手鲜活海味，省去鱼贩抽成稳获实打实货银',
        summaryZh: '实地直供礁湾活海鲈与紫海胆，获迎宾大酒楼优厚鲜货款与名厨高汤谱',
        resolutionNarrativeZh: '郑总厨揭开你的湿海藻竹篓，见花海鲈鳃红鳞亮、紫海胆刺尖微动，连声赞叹正是头潮上品，当场按酒楼顶格鲜价现结银两，还抄赠了一页《清蒸破豉海鲈火候诀》。',
        effects: {
          prosperityDelta: 15,
          factionDeltas: { wayfarer_guild: 16 },
          guildGp: 56,
          goldDelta: 165,
          xpDelta: 300,
          unlockedRecipeId: 'recipe_v19_steamed_reef_seabass_urchin_custard'
        }
      },
      {
        id: 'choice_v19_15_co_chef_urchin_steamed_egg_and_bass',
        approach: 'SKILL_CHECK_D20',
        skill: '巧手',
        ability: 'DEX',
        dc: 13,
        labelZh: '【同案献艺海胆芙蓉蒸】借三楼明档灶台控火七分蒸出海胆滑蛋与葱油海鲈惊艳四座',
        shortLabelZh: '与金勺总厨同台掌勺精准控温，令满座行会首脑赞不绝口并获首席谢仪',
        summaryZh: '登台掌勺献艺海胆芙蓉蒸，获金勺总厨赏银与全队美食体质增益',
        resolutionNarrativeZh: '你以温海蛤汤调和蛋液滤沫，水沸改微火慢蒸八息后铺上鲜甜紫海胆黄，出锅嫩如凝脂、鲜香扑鼻！三楼八席商贾齐声叫好，郑伯欣然奉上金勺助厨红封并留你共享头席。',
        failNarrativeZh: '蒸火略旺了一丝起了少许蜂窝孔，但海胆本身的极鲜依旧征服了宾客，稳获助厨酬劳。',
        effects: {
          prosperityDelta: 16,
          factionDeltas: { wayfarer_guild: 18, copperanvil_dwarves: 10 },
          guildGp: 60,
          goldDelta: 180,
          xpDelta: 315,
          permanentBlessing: {
            id: 'blessing_v19_grand_banquet_gourmet_vigor',
            nameZh: '迎宾海味珍馐滋养',
            statSummaryZh: '生命上限 +4，长休体力恢复提升'
          }
        }
      },
      {
        id: 'choice_v19_15_broker_tavern_daily_seafood_contract',
        approach: 'DIPLOMATIC_PACT',
        labelZh: '【签妥远洋渔获长期直供契】约定每次出海归港优先向迎宾酒楼供应冰鲜大鱼',
        shortLabelZh: '建立船队与三层迎宾酒楼的固定鲜鱼消纳渠道，保障出海渔获销路',
        summaryZh: '签订船队渔获直供酒楼长约，提升海港商贸繁荣并获定金',
        resolutionNarrativeZh: '佩里与郑总厨同你在三楼临海雅座立下《头潮鲜鱼保底直收契》，日后出海钓获大鱼回港即有稳定销路，再无积压压价之忧。',
        effects: {
          prosperityDelta: 18,
          factionDeltas: { wayfarer_guild: 16 },
          guildGp: 55,
          goldDelta: 145,
          xpDelta: 295
        }
      }
    ]
  },
  {
    id: 'enc_v19_16_celestial_luthiery_street_troubadour_contest',
    v19EventSlotIndex: 16,
    category: 'ADVENTURER_CAMARADERIE',
    causalGeographicRealm: 'civic_settlement_or_post',
    requiredSettlementTier: 'royal_capital_or_walled_city',
    targetMacroSettlementId: 'capital_copperanvil_ironvein',
    forbiddenSettlementTiers: ['small_village'],
    forbiddenInOcean: true,
    stratumFloor: 0,
    titleZh: '《天籁乐器坊街头游吟诗赛》',
    subtitleZh: '重城石砌钟楼广场前天籁乐器坊摆出云杉鲁特琴与黄铜号角，游吟诗赛热闹开场',
    summaryZh: '大城天籁乐器坊门前举办街头游吟诗赛，可登台弹唱航海探窟见闻、校音修琴或供应风干云杉音板木',
    briefZh: '大城天籁乐器坊街头游吟诗赛开演，弹唱修琴共叙四方风物',
    settlementId: 'settlement_copperanvil_hold',
    beaconArchetype: 'bard_campfire_harp_stage',
    arenaArchetypeId: 'merchant_crossroad_pavilion',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'royal_capital_civic_venue',
    defaultActiveOnBoot: false,
    worldPos: { x: -608.0, y: 15.0, z: 118.0 },
    recommendedLevel: 3,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: [
      '天籁制琴宗师 奥菲欧·云杉',
      '旅途游吟诗人 费恩·风笛'
    ],
    openingNarrativeZh: '铁脉赤砧重城宽阔的钟楼街角，【天籁乐器坊】在青石廊下支起木台，陈列着新削音梁的梨木背板鲁特琴、山羊皮手鼓与黄铜猎号。制琴宗师奥菲欧宣布：无论旅人登台弹唱一段亲历的远洋或探窟新曲，还是协助校准新琴共鸣，皆有雅礼相赠！',
    choices: [
      {
        id: 'choice_v19_16_perform_seafaring_and_delve_chronicle',
        approach: 'SKILL_CHECK_D20',
        skill: '表演',
        ability: 'CHA',
        dc: 12,
        labelZh: '【抱琴弹唱四方风物曲】借一把新鲁特琴即兴弹唱南洋观鲸与暗河夜市的真切见闻',
        shortLabelZh: '以质朴生动的亲历冒险歌谣打动街坊听众，夺得头彩赏银与随身口琴',
        summaryZh: '即兴弹唱海陆探险新曲夺得街头诗赛头彩，获赏银与精制黄铜口琴',
        resolutionNarrativeZh: '你没有堆砌华丽辞藻，只用清朗琴音娓娓唱出南洋须鲸喷水虹光与暗河一点青灯的温暖细节，街坊铁匠与商旅听得入神喝彩，奥菲欧微笑着奉上诗赛头彩银袋与一枚纯铜簧片口琴！',
        failNarrativeZh: '中段忘了一句词，你机智改用轻快手鼓节拍带动全场拍手合唱，依然赢得满堂欢笑与鼓励银。',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { wayfarer_guild: 15, copperanvil_dwarves: 12 },
          guildGp: 48,
          goldDelta: 105,
          xpDelta: 260,
          items: [{ id: 'instrument_brass_reed_harmonica', nameZh: '天籁纯铜簧片旅行口琴', count: 1 }]
        }
      },
      {
        id: 'choice_v19_16_supply_seasoned_alpine_spruce_soundboard',
        approach: 'CRAFT_DELIVERY',
        labelZh: '【供应断云山隘风干云杉木】交付纹理笔直的高山老云杉木料，供琴坊削制上等音板',
        shortLabelZh: '直供高山三年风干直纹云杉音板材，获制琴宗师厚酬与修琴折扣契',
        summaryZh: '直供高山风干云杉音板良材，获天籁乐器坊原料货银与制琴手札线索',
        resolutionNarrativeZh: '奥菲欧屈指轻叩你带来的云杉木板，听见清越绵长的泛音不由双目放光，当场按上等音材结清银币，并欢迎你随时翻阅坊内制琴音梁手稿。',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { copperanvil_dwarves: 14, wayfarer_guild: 12 },
          guildGp: 50,
          goldDelta: 130,
          xpDelta: 265
        }
      },
      {
        id: 'choice_v19_16_tune_wolf_tone_lute_bracing',
        approach: 'TRUE_SIGHT_APPRAISAL',
        trueSightAppraisal: true,
        labelZh: '【听音削修狼音扇梁】听出三号新琴面板高音发闷的共鸣死点，助学徒微削音梁两分',
        shortLabelZh: '精准指出新鲁特琴腹内第三根扇形音梁过厚处，令琴音豁然清亮通透',
        summaryZh: '听音辨位助琴坊消除新琴狼音杂响，获宗师匠心谢礼与奥术音波感悟',
        resolutionNarrativeZh: '你拨动高音弦侧耳细辨，指明面板右下扇梁略厚压抑了振动；学徒用指刨轻推三刀再试，琴音顿时如泉水击石般澄澈圆润！奥菲欧抚须叹服，奉上谢银百枚。',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { starfall_arcanists: 14, copperanvil_dwarves: 14 },
          guildGp: 52,
          goldDelta: 115,
          xpDelta: 270
        }
      }
    ]
  },
  {
    id: 'enc_v19_17_imperial_highway_post_caravan_escort_muster',
    v19EventSlotIndex: 17,
    category: 'ROUND_TABLE_CONTRACT',
    causalGeographicRealm: 'civic_settlement_or_post',
    forbiddenInOcean: true,
    stratumFloor: 0,
    titleZh: '《官道车马驿站商队护卫招募》',
    subtitleZh: '四级石铺官道咽喉驿站拴满驮马，驿丞与丝茶商队正张榜招募随车护卫与修轴巧匠',
    summaryZh: '大陆主干官道车马驿站商队集结，可接榜护送重车过险段、涂抹蜂蜡轴脂检修马蹄或核对铁栅大牢逃犯画影',
    briefZh: '官道车马驿站商队集结，招募随车护卫与修车护蹄巧手',
    settlementId: 'anchor_mill_gorge',
    beaconArchetype: 'amber_round_table_scales',
    arenaArchetypeId: 'merchant_crossroad_pavilion',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'caravan_highway_throat',
    defaultActiveOnBoot: false,
    worldPos: { x: 145.0, y: 7.2, z: -48.0 },
    recommendedLevel: 3,
    requiresFlyingMount: false,
    seasonRequirement: null,
    earthlingActorsZh: [
      '官道老驿丞 郭伯·铜铃',
      '晴川丝茶押镖头领 雷蒙德'
    ],
    openingNarrativeZh: '平整宽阔的石铺主干官道咽喉处，车马驿站檐下铜铃随风叮当，四辆满载茶砖与瓷器的双马拉车正停在饮马槽旁休整。押镖头领雷蒙德在驿站木牌前挂出短途护卫榜：前方山坳偶有铁栅大牢在逃劫匪窥伺，既缺压阵剑手，也急需懂涂抹轴脂、清理马蹄碎石的行家搭把手。',
    choices: [
      {
        id: 'choice_v19_17_escort_caravan_through_gorge_bend',
        approach: 'MARTIAL_TACTICAL',
        labelZh: '【披甲随车护送过隘】押护四辆丝茶重车稳过前路三里山坳，惊退窥伺林间的剪径毛贼',
        shortLabelZh: '随车警戒护送商队平安通过山坳险段，现结干净利落的官道护镖银',
        summaryZh: '随车护送丝茶商队安全过隘，获正规护镖酬银与边防驿站声望',
        resolutionNarrativeZh: '你按剑骑行于头车侧翼，锐利目光扫过路旁灌木，两名刚探出头的剪径贼见你甲械精良不敢造次，灰溜溜缩回林深处。车队顺利驶抵交接界碑，雷蒙德爽快点付足额护镖银！',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { border_wardens: 16, wayfarer_guild: 16 },
          guildGp: 54,
          goldDelta: 135,
          xpDelta: 275
        }
      },
      {
        id: 'choice_v19_17_grease_axles_and_clean_horse_hooves',
        approach: 'CRAFT_DELIVERY',
        labelZh: '【蜂蜡涂轴与清蹄护掌】用蜂蜡羊脂替四车重轴润滑消音，并用弯钩剔净挽马蹄叉碎石',
        shortLabelZh: '以娴熟车马保养手艺消除断轴跛马隐患，获商队工酬与驿站优质燕麦料',
        summaryZh: '保养重车木轴并清理挽马蹄叉，获驿站保养酬金与坐骑耐力草料',
        resolutionNarrativeZh: '你撬起千斤木顶替干涩发烫的车轴厚涂蜂蜡羊脂，又温柔抬起头马前蹄剔出卡在蹄叉里的尖锐燧石。挽马舒坦地打着响鼻，车轮转动轻快无声，郭驿丞连赞内行并送上工钱与精筛燕麦！',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { wayfarer_guild: 14 },
          guildGp: 48,
          goldDelta: 95,
          xpDelta: 255,
          items: [{ id: 'supply_beeswax_axle_grease_pot', nameZh: '蜂蜡羊脂护轴膏罐', count: 2 }]
        }
      },
      {
        id: 'choice_v19_17_cross_check_prison_wanted_notices_at_post',
        approach: 'TRUE_SIGHT_APPRAISAL',
        trueSightAppraisal: true,
        labelZh: '【核验驿站茶棚可疑脚夫】对照王都铁栅大牢通缉衣着特征，识破混入装卸工里的销赃探子',
        shortLabelZh: '凭通缉榜外貌衣着细节认出伪装脚夫的劫匪耳目，交驿站巡骑锁拿领赏',
        summaryZh: '凭铁栅大牢通缉特征揪出混入驿站的劫匪探子，获治安花红且永绝伏击',
        resolutionNarrativeZh: '你扫过茶棚角落一名左耳缺角、反穿灰鼠皮背心的挑夫，与铁栅大牢海陆通缉榜上的路匪探子分毫不差！一声断喝配合驿站巡骑将其按倒搜出路线暗号哨，商队与驿丞合奉治安花红相谢。',
        effects: {
          prosperityDelta: 16,
          factionDeltas: { border_wardens: 18, silver_dawn_inquisition: 12 },
          guildGp: 58,
          goldDelta: 150,
          xpDelta: 285
        }
      }
    ]
  },
  {
    id: 'enc_v19_18_double_rainbow_sunshower_flower_farmers_fair',
    v19EventSlotIndex: 18,
    category: 'SEASONAL_FESTIVAL',
    causalGeographicRealm: 'civic_settlement_or_post',
    forbiddenInOcean: true,
    stratumFloor: 0,
    titleZh: '《雨后双彩虹初霁花农集市特惠》',
    subtitleZh: '太阳雨初歇天际横跨双道虹桥，集镇郊外花农推来满车带露大马士革玫瑰与薰衣草苗',
    summaryZh: '雨后双彩虹初霁时分在晴朗集镇花田外围开市的露天花农早集，可实惠选购带露玫瑰、交流轮作养土或蒸馏花露',
    briefZh: '雨后双彩虹初霁花农早集开摊，带露玫瑰与香草苗特惠直售',
    settlementId: 'settlement_goldensheaf_hamlet',
    beaconArchetype: 'seasonal_festival_pavilion',
    arenaArchetypeId: 'spring_sakura_dryad_teahouse',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'alluvial_aqueduct_plain',
    defaultActiveOnBoot: false,
    worldPos: { x: 165.0, y: 6.8, z: 168.0 },
    recommendedLevel: 2,
    requiresFlyingMount: false,
    seasonRequirement: null,
    preferredWeatherIds: ['sunshower_double_rainbow', 'clear_radiant_breeze'],
    earthlingActorsZh: [
      '玫瑰花农 克拉拉·晨露',
      '养蜂花匠 老托马斯'
    ],
    openingNarrativeZh: '一阵清爽的太阳雨刚过，湿润草甸上空架起一明一暗两道绚丽双彩虹。集镇郊外灌溉渠畔，十余辆独轮木车围成清爽芬芳的露天早集，竹篮里盛满挂着晶莹雨珠的大马士革重瓣玫瑰、紫穗薰衣草与三叶苜蓿良种，趁雨后清凉特惠直售给过往行商与染香匠人。',
    choices: [
      {
        id: 'choice_v19_18_buy_dewy_damask_roses_and_lavender_bulk',
        approach: 'CRAFT_DELIVERY',
        labelZh: '【特惠直购带露大马士革玫瑰】趁晨露未散平价购入头茬玫瑰瓣与薰衣草束，供染衣蒸馏两用',
        shortLabelZh: '以产地早集实惠价收进高品质带露玫瑰与香草，转供花店或自蒸香露皆宜',
        summaryZh: '雨后早集平价直采带露大马士革玫瑰与薰衣草，获新鲜香材与助农差价',
        resolutionNarrativeZh: '克拉拉笑着替你挑了最饱满的五捧带露重瓣玫瑰并用湿荷叶包妥锁香，产地直购省去层层盘剥，带回城中花店、染坊或自家蒸馏铜甑皆是抢手好料！',
        effects: {
          prosperityDelta: 12,
          factionDeltas: { emerald_circle: 14, wayfarer_guild: 10 },
          guildGp: 42,
          goldDelta: 75,
          xpDelta: 230,
          items: [
            { id: 'flower_dewy_damask_rose_bundle', nameZh: '带露大马士革玫瑰花束', count: 4 },
            { id: 'herb_sunshower_lavender_sheaf', nameZh: '初霁紫穗薰衣草束', count: 3 }
          ]
        }
      },
      {
        id: 'choice_v19_18_share_clover_nitrogen_rotation_advice',
        approach: 'SKILL_CHECK_D20',
        skill: '自然',
        ability: 'WIS',
        dc: 11,
        labelZh: '【传授苜蓿固氮轮作法】指点花农在玫瑰休耕畦间套种红三叶草养土固氮、招引蜜蜂授粉',
        shortLabelZh: '分享四步轮作与豆科牧草养地经验，获花农合赠优良玫瑰扦插苗与百花蜜',
        summaryZh: '指点豆科固氮轮作与蜜蜂授粉良法，获赠玫瑰扦插壮苗与纯正百花蜜',
        resolutionNarrativeZh: '花农们围拢细听你讲解豆科根瘤固氮与免烧茬保墒之法，老托马斯当即拍手称妙，盛出两罐清甜琥珀百花蜜连同四株生根玫瑰壮苗一并相赠！',
        failNarrativeZh: '你用通俗农谚比划了一番，老托马斯很快领会要领，热情送了你一罐新摇百花蜜。',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { emerald_circle: 18, wayfarer_guild: 10 },
          guildGp: 46,
          goldDelta: 85,
          xpDelta: 245,
          items: [{ id: 'ing_pure_wildflower_comb_honey', nameZh: '初霁百花原巢蜜罐', count: 2 }]
        }
      },
      {
        id: 'choice_v19_18_distill_first_drop_rose_hydrosol_on_spot',
        approach: 'MONSTER_CUISINE_FEEDING',
        labelZh: '【架铜甑现蒸头道玫瑰露】借集市小火炉慢蒸鲜采花瓣，凝出清冽宁神的头道大马士革花露',
        shortLabelZh: '趁雨后花瓣含油最高时现场铜甑慢蒸，凝成清香怡人的玫瑰纯露并分润花农',
        summaryZh: '现场慢火蒸馏头道大马士革玫瑰纯露，全队获清香宁神祝福与成品花露',
        resolutionNarrativeZh: '清泉与鲜瓣在黄铜小蒸馏甑内微沸凝露，滴落瓷瓶的玫瑰纯露清芬扑鼻。围观旅人争相认购余露，你既分给花农一笔现银，自己也留得两瓶头道纯露，闻之心旷神怡。',
        effects: {
          prosperityDelta: 14,
          factionDeltas: { emerald_circle: 14, starfall_arcanists: 10 },
          guildGp: 48,
          goldDelta: 105,
          xpDelta: 250,
          items: [{ id: 'mat_damask_rose_first_hydrosol', nameZh: '头道大马士革玫瑰纯露', count: 2 }]
        }
      }
    ]
  }
];

(function appendV19DynamicWorldEvents18() {
  for (const ev of RAW_V19_DYNAMIC_WORLD_EVENTS_18) {
    RAW_WORLD_ENCOUNTERS_LIST.push({
      ...ev,
      lightNovelNarrativeZh: ev.openingNarrativeZh,
      isV19DynamicWorldEvent: true,
      choices: ev.choices.map((ch) => ({
        ...ch,
        isekaiPathType: inferIsekaiPathTypeFromChoice(ch),
      })),
    });
  }
})();


/* ============================================================================
 * 5A. 0.045m 3D Micro-Voxel Central Encounter Focal Beacons & Rotating Rune Rings
 * ========================================================================== */

const ENCOUNTER_BEACON_GEOMETRY_CACHE = new Map();
let DEFAULT_ENCOUNTER_VOXEL_MATS = null;

function resolveEncounterVoxelMaterials(sharedMats = null) {
  if (!DEFAULT_ENCOUNTER_VOXEL_MATS) {
    DEFAULT_ENCOUNTER_VOXEL_MATS = {
      pbrMaterial: createVoxelPBRMaterial(),
      emissiveMaterial: createVoxelEmissiveMaterial(),
    };
  }
  if (!sharedMats) return DEFAULT_ENCOUNTER_VOXEL_MATS;
  if (sharedMats.isMaterial) {
    return {
      pbrMaterial: sharedMats,
      emissiveMaterial: DEFAULT_ENCOUNTER_VOXEL_MATS.emissiveMaterial,
    };
  }
  return {
    pbrMaterial:
      sharedMats.pbrMaterial ||
      sharedMats.solid ||
      sharedMats.voxelPBR ||
      DEFAULT_ENCOUNTER_VOXEL_MATS.pbrMaterial,
    emissiveMaterial:
      sharedMats.emissiveMaterial ||
      sharedMats.emissive ||
      sharedMats.voxelEmissive ||
      DEFAULT_ENCOUNTER_VOXEL_MATS.emissiveMaterial,
  };
}

/**
 * Sculpts 3-tier staggered-joint circular cobblestone altar steps (错缝圆石台阶) from y = 0..8
 * with alternating radial masonry seams, recessed mortar grooves, beveled curb coping,
 * and 4 cardinal keystone stepping noses. Ground-flush at y = 0 with zero floating voxels.
 */
function sculptStaggeredCobbleCircularSteps(vol, cx, cz, outerR, palette = {}) {
  const stoneA = palette.stoneA ?? 0x6f685d;
  const stoneB = palette.stoneB ?? 0x5f584e;
  const stoneTop = palette.stoneTop ?? 0x857d70;
  const mortar = palette.mortar ?? 0x3b362f;
  const accent = palette.accent ?? 0xd4af37;
  const accentMat = palette.accentMat ?? MAT_METAL;

  const tiers = [
    { y0: 0, y1: 2, r: outerR, sectors: 18 },
    { y0: 3, y1: 5, r: outerR - 3.2, sectors: 14 },
    { y0: 6, y1: 8, r: outerR - 6.4, sectors: 12 },
  ];

  for (let tIdx = 0; tIdx < tiers.length; tIdx++) {
    const tier = tiers[tIdx];
    const rMax = tier.r;
    const rMaxSq = rMax * rMax;
    const minX = Math.max(0, Math.floor(cx - rMax - 2));
    const maxX = Math.min(vol.sx - 1, Math.ceil(cx + rMax + 2));
    const minZ = Math.max(0, Math.floor(cz - rMax - 2));
    const maxZ = Math.min(vol.sz - 1, Math.ceil(cz + rMax + 2));
    const sectorRad = (Math.PI * 2) / tier.sectors;

    for (let y = tier.y0; y <= tier.y1; y++) {
      const chamferR = y === tier.y1 ? rMax - 0.35 : rMax;
      const chamferSq = chamferR * chamferR;
      for (let z = minZ; z <= maxZ; z++) {
        const dz = z - cz;
        for (let x = minX; x <= maxX; x++) {
          const dx = x - cx;
          const dSq = dx * dx + dz * dz;

          // Cardinal stepping-stone keystone noses protruding +1.6 voxels on bottom two tiers
          const isCardinalNose =
            tIdx < 2 &&
            ((Math.abs(dx) <= 2.5 && Math.abs(dz) <= rMax + 1.5 && Math.abs(dz) >= rMax - 1.5) ||
              (Math.abs(dz) <= 2.5 && Math.abs(dx) <= rMax + 1.5 && Math.abs(dx) >= rMax - 1.5));

          if (dSq > chamferSq && !(isCardinalNose && dSq <= rMaxSq + 36)) continue;

          const dist = Math.sqrt(dSq);
          const ringBand = Math.floor(dist / 2.6);
          const staggerOffset = ((ringBand + tIdx + y) & 1) * (sectorRad * 0.5);
          const theta = Math.atan2(dz, dx) + Math.PI + staggerOffset;
          const sectorPos = (theta / sectorRad) % 1;
          const isRadialMortar = sectorPos < 0.11 || sectorPos > 0.89;
          const isRingMortar = Math.abs(dist - ringBand * 2.6) < 0.34 && dist > 3.0;

          let col = ((ringBand + Math.floor(theta / sectorRad)) & 1) ? stoneA : stoneB;
          if (y === tier.y1 && Math.abs(dist - chamferR) <= 1.05) {
            col = stoneTop;
          }
          if ((isRadialMortar || isRingMortar) && y === tier.y1) {
            col = mortar;
          }
          vol.set(x, y, z, col, MAT_MATTE);
        }
      }
    }
  }

  // Eight inlaid rim rune studs around the upper altar deck (y = 8)
  const studR = Math.max(6, outerR - 7.8);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const sx = Math.round(cx + Math.cos(ang) * studR);
    const sz = Math.round(cz + Math.sin(ang) * studR);
    vol.set(sx, 8, sz, accent, accentMat);
  }
}

/**
 * Sculpts an independent centered 3D micro-voxel Rotating Rune Ring (`EncounterRuneRing`)
 * with dual filigree bands, cardinal rune tablets, and tilted harmonic orbital glyphs.
 */
function sculptBeaconRuneRingVolume(theme = {}) {
  const sx = 54;
  const sy = 18;
  const sz = 54;
  const cx = 27;
  const cz = 27;
  const cy = 9;
  const vol = new MicroVoxelVolume(sx, sy, sz);

  const radius = theme.radius ?? 20;
  const metalHex = theme.metalHex ?? 0xd4af37;
  const runeHex = theme.runeHex ?? 0xfbbf24;
  const secondaryHex = theme.secondaryHex ?? 0xfff3b0;
  const tiltAmp = theme.tiltAmp ?? 2.5;
  const glyphCount = theme.glyphCount ?? 8;

  // Primary micro-voxel astrolabe filigree ring + embossed glowing rune plaques
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const rx = Math.round(cx + Math.cos(rad) * radius);
    const rz = Math.round(cz + Math.sin(rad) * radius);
    const ry = Math.round(cy + Math.sin(rad * 2) * (tiltAmp * 0.35));

    const isBead = deg % 15 === 0;
    vol.set(rx, ry, rz, isBead ? runeHex : metalHex, isBead ? MAT_EMISSIVE : MAT_METAL);

    // Inner counter-tilted starlight rune trace
    if (deg % 6 === 0) {
      const ir = radius - 3.2;
      const ix = Math.round(cx + Math.cos(rad) * ir);
      const iz = Math.round(cz + Math.sin(rad) * ir);
      const iy = Math.round(cy - Math.cos(rad) * tiltAmp);
      vol.set(ix, iy, iz, deg % 24 === 0 ? secondaryHex : metalHex, deg % 24 === 0 ? MAT_EMISSIVE : MAT_METAL);
    }
  }

  // Sculpted micro-voxel floating rune tablets spaced evenly around the ring
  for (let g = 0; g < glyphCount; g++) {
    const ang = (g / glyphCount) * Math.PI * 2;
    const gx = Math.round(cx + Math.cos(ang) * radius);
    const gz = Math.round(cz + Math.sin(ang) * radius);
    const gy = cy;
    // Metallic rune frame + glowing glyph stroke core
    vol.box(gx - 1, gy - 2, gz - 1, gx + 1, gy + 2, gz + 1, metalHex, MAT_METAL);
    vol.box(gx, gy - 1, gz, gx, gy + 1, gz, secondaryHex, MAT_EMISSIVE);
    vol.set(gx, gy + 3, gz, runeHex, MAT_EMISSIVE);
    vol.set(gx, gy - 3, gz, runeHex, MAT_EMISSIVE);
  }

  return vol;
}

/**
 * Archetype 1: 'ironpot_culinary_camp' (60 x 58 x 56 @ 0.045m)
 * 炼金釜台与铁锅美食祭坛: Staggered cobblestone hearth steps, crossed firewood & HDR embers,
 * riveted cast-iron alchemy/culinary cauldron with ring handles & oak stirring ladle,
 * stoppered reagent flasks & porcelain soup bowls on an oak workbench, and wrought-iron lantern.
 */
function sculptIronpotCulinaryCampVolume() {
  const vol = new MicroVoxelVolume(60, 58, 56);
  const cx = 28;
  const cz = 28;

  sculptStaggeredCobbleCircularSteps(vol, cx, cz, 24.5, {
    stoneA: 0x706558,
    stoneB: 0x5d5347,
    stoneTop: 0x877b6c,
    mortar: 0x3b332b,
    accent: 0xf59e0b,
    accentMat: MAT_EMISSIVE,
  });

  // Carved cobblestone hearth ring (y = 9..12) + crossed split-oak logs & glowing ember bed
  vol.cylinder(cx, cz, 9, 12, 8.8, 8.2, (x, y, z) => (((x * 3 + z + y) & 1) ? 0x4b5563 : 0x64748b), MAT_MATTE);
  vol.cylinder(cx, cz, 9, 11, 6.0, 5.5, (x, _y, z) => (((x + z) & 1) ? 0xc85e28 : 0xe0a23e), MAT_EMISSIVE);
  vol.box(cx - 5, 10, cz - 1, cx + 5, 10, cz + 1, 0x4a2e18, MAT_MATTE);
  vol.box(cx - 1, 10, cz - 5, cx + 1, 10, cz + 5, 0x3d2513, MAT_MATTE);

  // Forged iron tripod with scrolled feet converging at forged shackle crown (28, 49, 28)
  const tripodFeet = [
    [16, 19],
    [40, 19],
    [28, 39],
  ];
  for (const [fx, fz] of tripodFeet) {
    vol.box(fx - 1, 9, fz - 1, fx + 1, 10, fz + 1, 0x262b33, MAT_METAL);
    for (let step = 0; step <= 39; step++) {
      const t = step / 39;
      const lx = Math.round(fx + (cx - fx) * t);
      const ly = 10 + step;
      const lz = Math.round(fz + (cz - fz) * t);
      vol.box(lx, ly, lz, lx + 1, ly, lz + 1, 0x2c313a, MAT_METAL);
    }
  }
  vol.cylinder(cx, cz, 48, 50, 2.2, 2.2, 0xd4af37, MAT_METAL);
  vol.box(cx, 29, cz, cx, 48, cz, 0x94a3b8, MAT_METAL);

  // Riveted cast-iron alchemy & culinary cauldron (y = 16..28) + brass ring handles + golden bubbling brew
  vol.cylinder(cx, cz, 16, 26, 5.8, 7.2, 0x1f242d, MAT_METAL);
  vol.cylinder(cx, cz, 21, 22, 7.4, 7.4, 0x3f4652, MAT_METAL);
  vol.cylinder(cx, cz, 26, 28, 7.6, 7.6, 0x374151, MAT_METAL);
  // Twin side forged brass ring handles
  vol.box(cx - 9, 22, cz - 1, cx - 7, 25, cz + 1, 0xd4af37, MAT_METAL);
  vol.box(cx + 7, 22, cz - 1, cx + 9, 25, cz + 1, 0xd4af37, MAT_METAL);
  // Bubbling golden-amber elixir/broth surface + diagonal carved oak stirring ladle
  vol.cylinder(cx, cz, 25, 27, 6.2, 6.2, (x, _y, z) => (((x * 2 + z) % 3 === 0) ? 0xfff3b0 : 0xf59e0b), MAT_EMISSIVE);
  for (let s = 0; s < 9; s++) {
    vol.set(cx + 2 + ((s * 0.6) | 0), 26 + s, cz - 1 - ((s * 0.4) | 0), 0x7c4e29, MAT_MATTE);
  }
  vol.set(cx - 2, 33, cz - 1, 0xf8fafc, MAT_MATTE);
  vol.set(cx + 2, 36, cz + 2, 0xe2e8f0, MAT_MATTE);

  // Carved oak alchemist/tasting bench on right (x = 40..50, z = 21..33, y = 9..19) with potion flasks & bowls
  vol.box(41, 9, 22, 42, 17, 23, 0x5c3a21, MAT_MATTE);
  vol.box(48, 9, 22, 49, 17, 23, 0x5c3a21, MAT_MATTE);
  vol.box(41, 9, 31, 42, 17, 32, 0x5c3a21, MAT_MATTE);
  vol.box(48, 9, 31, 49, 17, 32, 0x5c3a21, MAT_MATTE);
  vol.box(40, 18, 21, 50, 19, 33, 0x855834, MAT_MATTE);
  // Emerald & ruby alchemical reagent flasks + warm porcelain soup bowl
  vol.box(42, 20, 23, 43, 22, 24, 0x73967c, MAT_EMISSIVE);
  vol.set(42, 23, 23, 0xd97706, MAT_MATTE);
  vol.box(46, 20, 23, 47, 23, 24, 0xb8583c, MAT_EMISSIVE);
  vol.set(46, 24, 23, 0xd97706, MAT_MATTE);
  vol.box(43, 20, 28, 46, 21, 31, 0xf8fafc, MAT_MATTE);
  vol.box(44, 21, 29, 45, 21, 30, 0xf59e0b, MAT_EMISSIVE);

  // Reagent crate & wrought-iron scroll-neck warm camp lantern on left (x = 9..16, y = 9..41)
  vol.box(9, 9, 24, 15, 16, 30, 0x6b4423, MAT_MATTE);
  vol.box(9, 12, 24, 15, 12, 30, 0x374151, MAT_METAL);
  vol.box(12, 17, 27, 13, 41, 28, 0x262b33, MAT_METAL);
  vol.box(12, 41, 27, 18, 42, 28, 0x262b33, MAT_METAL);
  vol.box(16, 35, 26, 19, 39, 29, 0xffb84d, MAT_EMISSIVE);
  vol.box(16, 40, 26, 19, 40, 29, 0x383e4a, MAT_METAL);

  return vol;
}

/**
 * Archetype 2: 'amber_round_table_scales' (58 x 72 x 58 @ 0.045m)
 * 黄金契约天平圆桌祭坛: Staggered circular basalt-and-cobble steps with 12 Round-Table medallions,
 * fluted Gothic altar pedestal with unrolled wax-sealed contract lectern, S-curved gilded balance beam,
 * triple-chain suspended weighing pans (contract tablet vs bullion/crystal), and floating amber prism.
 */
function sculptAmberRoundTableScalesVolume() {
  const vol = new MicroVoxelVolume(58, 72, 58);
  const cx = 29;
  const cz = 29;

  sculptStaggeredCobbleCircularSteps(vol, cx, cz, 24.5, {
    stoneA: 0x4b5363,
    stoneB: 0x3a4150,
    stoneTop: 0x647084,
    mortar: 0x232833,
    accent: 0xfbbf24,
    accentMat: MAT_EMISSIVE,
  });

  // Twelve radial Round-Table seat gold medallions inlaid on upper altar terrace (y = 8)
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(ang) * 14.5);
    const rz = Math.round(cz + Math.sin(ang) * 14.5);
    vol.box(rx, 8, rz, rx + 1, 8, rz + 1, i % 3 === 0 ? 0xfbbf24 : 0xd4af37, i % 3 === 0 ? MAT_EMISSIVE : MAT_METAL);
  }

  // Molded octagonal fluted obsidian-and-brass pedestal (y = 9..45)
  vol.cylinder(cx, cz, 9, 12, 9.5, 8.5, 0xd4af37, MAT_METAL);
  vol.box(24, 12, 24, 34, 43, 34, (x, y, z) => {
    const isCorner = (x <= 25 || x >= 33) && (z <= 25 || z >= 33);
    if (isCorner) return 0xd4af37;
    const isFlute = (x === 29 || z === 29) && y >= 15 && y <= 40;
    if (isFlute) return y % 4 === 0 ? 0xf59e0b : 0x151922;
    return y % 7 === 0 ? 0x475569 : 0x222938;
  }, MAT_MATTE);
  for (let ry = 16; ry <= 40; ry += 8) {
    vol.box(23, ry, 27, 35, ry, 31, 0xf59e0b, MAT_EMISSIVE);
    vol.box(27, ry, 23, 31, ry, 35, 0xf59e0b, MAT_EMISSIVE);
  }
  // Carved corbel capital atop pedestal (y = 43..46)
  vol.cylinder(cx, cz, 43, 46, 6.8, 8.2, 0xd4af37, MAT_METAL);

  // Front stone contract lectern (z = 35..40, y = 9..24) displaying unrolled wax-sealed parchment deed
  vol.box(27, 9, 35, 31, 21, 38, 0x384152, MAT_MATTE);
  vol.box(25, 22, 34, 33, 23, 40, 0x5c3a20, MAT_MATTE);
  vol.box(26, 24, 35, 32, 24, 39, 0xf8f0dc, MAT_MATTE);
  vol.set(31, 24, 38, 0x8c4635, MAT_MATTE);
  vol.set(26, 24, 35, 0xeab308, MAT_METAL);

  // Golden Contract Balance Scale Standard, Equilibrium Ring & Curved Scrollwork Arms (y = 46..60)
  vol.box(28, 46, 28, 30, 60, 30, 0xd4af37, MAT_METAL);
  vol.cylinder(cx, cz, 55, 59, 3.2, 3.2, 0xfacc15, MAT_METAL);
  vol.set(cx, 57, cz + 2, 0xfff3b0, MAT_EMISSIVE);
  // S-curved gilded balance beam spanning x = 11..47
  for (let bx = 11; bx <= 47; bx++) {
    const dist = Math.abs(bx - cx) / 18;
    const archY = Math.round(57 + Math.sin(dist * Math.PI) * 2.2 - dist * 1.2);
    vol.box(bx, archY, 28, bx, archY + 1, 30, 0xfacc15, MAT_METAL);
  }

  // Left & Right Triple-Chain Suspended Golden Weighing Pans (x = 12 and x = 46)
  for (const [panX, isLeft] of [[12, true], [46, false]]) {
    for (const [cdx, cdz] of [[-3, 0], [3, 0], [0, 3]]) {
      for (let s = 0; s <= 11; s++) {
        const t = s / 11;
        const cxPt = Math.round(panX + cdx * (1 - t));
        const czPt = Math.round(cz + cdz * (1 - t));
        vol.set(cxPt, 45 + s, czPt, 0xe2e8f0, MAT_METAL);
      }
    }
    vol.cylinder(panX, cz, 43, 45, 5.2, 3.8, 0xd4af37, MAT_METAL);
    if (isLeft) {
      // Glowing amber contract tablet & crimson seal
      vol.box(panX - 2, 45, cz - 1, panX + 2, 48, cz + 1, 0xe6cf95, MAT_EMISSIVE);
      vol.set(panX + 1, 46, cz + 2, 0x8c4635, MAT_MATTE);
    } else {
      // Stacked gold bullion bars & starlight gem
      vol.box(panX - 2, 45, cz - 2, panX + 2, 46, cz + 1, 0xf59e0b, MAT_METAL);
      vol.sphere(panX, 48, cz, 1.8, 0xffb703, MAT_EMISSIVE);
    }
  }

  // Faceted floating double-pyramid amber contract prism at apex (y = 62..70)
  vol.cone(cx, cz, 66, 71, 3.8, 0, 0xfff3b0, MAT_EMISSIVE);
  vol.cone(cx, cz, 66, 61, 3.8, 0, 0xf59e0b, MAT_EMISSIVE);

  return vol;
}

/**
 * Archetype 3: 'crimson_anomaly_rift' (62 x 76 x 62 @ 0.045m)
 * 星界裂隙镇压方尖碑与猩红晶簇: Staggered scorched-basalt circular steps split by magma fissures,
 * 4 iron ward bollards, sundered obsidian obelisk split open by an erupting crimson-violet astral rift spire,
 * angled crystal shards, and twin forged warning braziers.
 */
function sculptCrimsonAnomalyRiftVolume() {
  const vol = new MicroVoxelVolume(62, 76, 62);
  const cx = 31;
  const cz = 31;

  sculptStaggeredCobbleCircularSteps(vol, cx, cz, 25.5, {
    stoneA: 0x2c2832,
    stoneB: 0x1f1c24,
    stoneTop: 0x3f3847,
    mortar: 0x45241e,
    accent: 0xc85a2c,
    accentMat: MAT_EMISSIVE,
  });

  // Blazing magma & astral rift veins cracking across the upper altar terrace (y = 8)
  for (let r = -17; r <= 17; r++) {
    vol.set(cx + r, 8, cz + ((r * 0.45) | 0), 0xc85a2c, MAT_EMISSIVE);
    vol.set(cx - ((r * 0.55) | 0), 8, cz + r, 0xf97316, MAT_EMISSIVE);
  }

  // Sundered Obsidian Containment Obelisk Halves flanking the erupting Astral Rift Core (y = 9..62)
  for (let y = 9; y <= 58; y++) {
    const t = (y - 9) / 49;
    const halfW = Math.max(2, Math.round(6.5 * (1 - t * 0.58)));
    const gap = 1 + Math.round(t * 2.2);
    // Left & right fractured obelisk shafts with bronze binding bands
    const col = y % 9 === 0 ? 0xb45309 : 0x25222e;
    const mat = y % 9 === 0 ? MAT_METAL : MAT_MATTE;
    vol.box(cx - gap - halfW, y, cz - halfW, cx - gap, y, cz + halfW, col, mat);
    vol.box(cx + gap, y, cz - halfW, cx + gap + halfW, y, cz + halfW, col, mat);
  }

  // Central towering faceted Crimson-Magenta Astral Rift Spire erupting through the split obelisk (y = 9..72)
  for (let y = 9; y <= 72; y++) {
    const t = (y - 9) / 63;
    const rad = Math.max(1.0, 5.4 * (1 - t * 0.84));
    const ox = cx + Math.sin(t * 2.6) * 1.2;
    const oz = cz + Math.cos(t * 2.2) * 1.0;
    const col = t > 0.7 ? 0xe6a15c : t > 0.35 ? 0xc45a32 : 0x7d3826;
    vol.cylinder(ox, oz, y, y, rad, rad, col, MAT_EMISSIVE);
  }

  // Four asymmetrical secondary HDR rift crystal shards erupting outward
  const shards = [
    { dx: -0.4, dz: -0.26, h: 38, r0: 3.8, col: 0xc45a32 },
    { dx: 0.42, dz: -0.22, h: 41, r0: 4.0, col: 0xb54e2c },
    { dx: -0.3, dz: 0.4, h: 35, r0: 3.6, col: 0xd4743b },
    { dx: 0.35, dz: 0.36, h: 39, r0: 3.7, col: 0x9e4429 },
  ];
  for (const sh of shards) {
    for (let sy = 0; sy < sh.h; sy++) {
      const st = sy / sh.h;
      const sx = cx + sh.dx * sy;
      const sz = cz + sh.dz * sy;
      const sr = Math.max(0.8, sh.r0 * (1 - st * 0.85));
      vol.cylinder(sx, sz, 9 + sy, 9 + sy, sr, sr, sh.col, MAT_EMISSIVE);
    }
  }

  // Twin forged-iron warning fire braziers guarding the front steps (y = 6..23)
  for (const bx of [15, 47]) {
    vol.box(bx - 1, 6, 45, bx + 1, 18, 47, 0x2c333f, MAT_METAL);
    vol.box(bx - 2, 19, 44, bx + 2, 20, 48, 0x1e293b, MAT_METAL);
    vol.box(bx - 1, 21, 45, bx + 1, 23, 47, 0xff6b00, MAT_EMISSIVE);
  }

  return vol;
}

/**
 * Archetype 4: 'celestial_monolith_starring' (60 x 78 x 60 @ 0.045m)
 * 星界裂隙方尖碑与供贽星环台: Staggered silver-granite circular cobblestone steps, 4 corner runic boundary posts,
 * levitating tapered Astral Rift Obelisk with pyramidion gold apex, diagonal sword-enlightenment astral rift fissure,
 * and orbiting levitating monolith shards.
 */
function sculptCelestialMonolithStarringVolume() {
  const vol = new MicroVoxelVolume(60, 78, 60);
  const cx = 30;
  const cz = 30;

  sculptStaggeredCobbleCircularSteps(vol, cx, cz, 24.5, {
    stoneA: 0x556275,
    stoneB: 0x434e5e,
    stoneTop: 0x718096,
    mortar: 0x2c333b,
    accent: 0x97b0bf,
    accentMat: MAT_EMISSIVE,
  });

  // Astral vortex energy basin inlaid into top terrace (y = 8..9) + 4 carved corner boundary steles
  vol.cylinder(cx, cz, 8, 9, 10.5, 9.5, 0x8ea8b8, MAT_EMISSIVE);
  vol.cylinder(cx, cz, 9, 9, 7.2, 7.2, 0xd8e2e8, MAT_EMISSIVE);
  for (const [px, pz] of [[16, 16], [44, 16], [16, 44], [44, 44]]) {
    vol.box(px - 1, 6, pz - 1, px + 1, 16, pz + 1, 0x64748b, MAT_MATTE);
    vol.set(px, 17, pz, 0xd4af37, MAT_METAL);
    vol.set(px, 14, pz, 0x97b0bf, MAT_EMISSIVE);
  }

  // Four levitating ancient stone fragments around the obelisk base
  vol.ellipsoid(16, 20, 22, 3.2, 2.0, 2.6, 0x64748b, MAT_MATTE);
  vol.ellipsoid(44, 23, 24, 3.0, 1.9, 2.8, 0x64748b, MAT_MATTE);
  vol.ellipsoid(20, 18, 41, 3.2, 1.8, 2.5, 0x64748b, MAT_MATTE);
  vol.ellipsoid(41, 21, 39, 2.9, 1.9, 2.5, 0x64748b, MAT_MATTE);

  // Tapered Levitating Astral Rift Obelisk (星界裂隙方尖碑, y = 14..75)
  // Base molded bronze & granite collar (y = 14..17)
  vol.box(23, 14, 24, 37, 16, 36, 0xd4af37, MAT_METAL);
  for (let y = 17; y <= 65; y++) {
    const t = (y - 17) / 48;
    const hwX = Math.max(3, Math.round(6.5 - t * 2.6));
    const hwZ = Math.max(3, Math.round(5.5 - t * 2.2));
    for (let z = cz - hwZ; z <= cz + hwZ; z++) {
      for (let x = cx - hwX; x <= cx + hwX; x++) {
        const isCornerEdge = (x === cx - hwX || x === cx + hwX) && (z === cz - hwZ || z === cz + hwZ);
        // Diagonal & vertical glowing Astral Rift Fissure carved into obelisk faces
        const onDiagonalRift = Math.abs((y - 40) - (x - cx) * 2.4) <= 1.2 && (z === cz + hwZ || z === cz - hwZ);
        const onSpineRift = x === cx && y >= 22 && y <= 60 && y % 3 !== 0 && (z === cz + hwZ || z === cz - hwZ);
        if (onDiagonalRift || onSpineRift) {
          vol.set(x, y, z, onDiagonalRift ? 0xd8e2e8 : 0x97b0bf, MAT_EMISSIVE);
        } else if (isCornerEdge) {
          vol.set(x, y, z, 0xd4af37, MAT_METAL);
        } else {
          vol.set(x, y, z, ((x + y + z) % 5 === 0) ? 0x64748b : 0x475569, MAT_MATTE);
        }
      }
    }
  }

  // Gilded Pyramidion Obelisk Capstone (y = 66..75)
  for (let py = 0; py < 9; py++) {
    const r = Math.max(0, 4 - Math.floor(py * 0.5));
    vol.box(cx - r, 66 + py, cz - r, cx + r, 66 + py, cz + r, py >= 6 ? 0xfff3b0 : 0xfacc15, py >= 6 ? MAT_EMISSIVE : MAT_METAL);
  }

  return vol;
}

/**
 * Archetype 5: 'distress_caravan_campfire' (64 x 60 x 58 @ 0.045m)
 * 游吟诗人营火竖琴台与行旅信标: Staggered circular cobblestone steps, stone-ringed crackling campfire,
 * sculpted 3D gilded Bardic Winged Harp on a walnut lutestand + open illuminated songbook lectern,
 * spoked merchant wagon wheel, brass-bound travel chest, oak log bench, and emerald guild banner.
 */
function sculptDistressCaravanCampfireVolume() {
  const vol = new MicroVoxelVolume(64, 60, 58);
  const cx = 32;
  const cz = 29;

  sculptStaggeredCobbleCircularSteps(vol, cx, cz, 25.5, {
    stoneA: 0x6d6559,
    stoneB: 0x595247,
    stoneTop: 0x847b6d,
    mortar: 0x36312a,
    accent: 0x76997b,
    accentMat: MAT_EMISSIVE,
  });

  // 1. Stone-Ringed Crackling Campfire on Front-Right Stage (x = 39, z = 33, y = 9..22) + Oak Log Bench
  vol.cylinder(39, 33, 9, 11, 6.2, 5.6, 0x64748b, MAT_MATTE);
  vol.box(36, 10, 32, 42, 11, 34, 0x4a2f1a, MAT_MATTE);
  vol.box(38, 10, 30, 40, 11, 36, 0x3d2614, MAT_MATTE);
  vol.cone(39, 33, 11, 21, 3.8, 0.5, (_x, y) => (y > 16 ? 0xfff3b0 : 0xf97316), MAT_EMISSIVE);
  for (let sy = 23; sy <= 39; sy += 4) {
    const sx = 39 + Math.round(Math.sin(sy * 0.45) * 2);
    vol.set(sx, sy, 33, sy <= 27 ? 0xfbbf24 : 0xcbd5e1, sy <= 27 ? MAT_EMISSIVE : MAT_MATTE);
  }
  // Carved split-oak log bench beside fire (x = 31..43, z = 42..44, y = 9..12)
  vol.box(32, 9, 42, 33, 10, 44, 0x432917, MAT_MATTE);
  vol.box(41, 9, 42, 42, 10, 44, 0x432917, MAT_MATTE);
  vol.box(31, 11, 42, 43, 12, 44, 0x6e4728, MAT_MATTE);

  // 2. Sculpted 3D Bardic Winged Harp on Walnut Lutestand + Illuminated Songbook Lectern (x = 17..29, z = 23..33)
  // Walnut lutestand pedestal (x = 18..25, y = 9..17, z = 24..28)
  vol.box(18, 9, 24, 25, 11, 28, 0x4a2e19, MAT_MATTE);
  vol.box(19, 12, 25, 24, 16, 27, 0x633f24, MAT_MATTE);
  vol.box(18, 16, 24, 25, 17, 28, 0xd4af37, MAT_METAL);
  // Gilded Winged Harp Pillar, Soundbox & Swan-Neck Harmonic Arch (y = 18..41, z = 26)
  vol.box(18, 18, 25, 19, 39, 27, 0xfacc15, MAT_METAL); // Vertical forepillar
  for (let hy = 18; hy <= 36; hy++) {
    const soundX = 24 + Math.round(((hy - 18) / 18) * 3);
    vol.box(soundX, hy, 25, soundX + 1, hy, 27, 0x854d27, MAT_MATTE); // Angled resonant soundbox
  }
  // Curved swan-neck top harmonic arm + winged golden finial
  for (let hx = 18; hx <= 28; hx++) {
    const ny = 38 + Math.round(Math.sin(((hx - 18) / 10) * Math.PI) * 3);
    vol.box(hx, ny, 25, hx, ny + 1, 27, 0xd4af37, MAT_METAL);
  }
  vol.box(16, 40, 26, 18, 42, 26, 0xfff3b0, MAT_EMISSIVE);
  // Five shimmering silver-and-starlight vertical harp strings
  for (let sx = 20; sx <= 24; sx++) {
    const topY = 38 + Math.round(Math.sin(((sx - 18) / 10) * Math.PI) * 2);
    const botY = 18 + Math.max(0, (sx - 22) * 3);
    vol.box(sx, botY, 26, sx, topY, 26, sx % 2 === 0 ? 0xe2e8f0 : 0xb8cbd6, sx % 2 === 0 ? MAT_METAL : MAT_EMISSIVE);
  }
  // Angled songbook lectern beside harp (x = 26..30, z = 31..34, y = 9..23)
  vol.box(28, 9, 32, 28, 20, 33, 0x5c3a21, MAT_MATTE);
  vol.box(26, 21, 31, 30, 22, 34, 0x7c4e29, MAT_MATTE);
  vol.box(27, 23, 32, 29, 23, 33, 0xfaf3e0, MAT_MATTE);

  // 3. Rear Travel Chest, Spoked Wagon Wheel & Emerald-Gold Guild Signal Banner (z = 14..21)
  vol.box(25, 9, 15, 35, 16, 20, 0x6b4423, MAT_MATTE);
  vol.box(25, 13, 15, 35, 13, 20, 0xd4af37, MAT_METAL);
  // Spoked wooden wagon wheel leaning against travel chest (x = 36, y = 14, z = 17)
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 <= 25 && d2 >= 15) {
        vol.set(37 + dx, 14 + dy, 16, 0x4a2f1a, MAT_MATTE);
      } else if (dx === 0 || dy === 0) {
        vol.set(37 + dx, 14 + dy, 16, 0x7c532f, MAT_MATTE);
      }
    }
  }
  vol.set(37, 14, 16, 0x94a3b8, MAT_METAL);

  // Emerald-Gold Guild Camaraderie Signal Banner Pole (x = 46, z = 19, y = 9..55)
  vol.box(46, 9, 19, 47, 54, 20, 0x94a3b8, MAT_METAL);
  vol.box(37, 42, 19, 45, 52, 19, (x, y) => (x === 37 || y === 52 || y === 42 ? 0xd4ad52 : 0x56735a), MAT_MATTE);
  vol.sphere(46, 56, 19, 1.8, 0x7a9e80, MAT_EMISSIVE);

  return vol;
}

/**
 * Archetype 6: 'seasonal_festival_pavilion' (60 x 72 x 60 @ 0.045m)
 * 四季风物祭典飞檐花灯祈愿台: Staggered circular cobblestone steps, cypress stage deck,
 * 4 vermilion-lacquered pillars with corbel brackets, sloped barrel-tile roof with upturned flying eaves,
 * 8 hanging warm paper lanterns, and ceremonial offering drum.
 */
function sculptSeasonalFestivalPavilionVolume() {
  const vol = new MicroVoxelVolume(60, 72, 60);
  const cx = 30;
  const cz = 30;

  sculptStaggeredCobbleCircularSteps(vol, cx, cz, 25.0, {
    stoneA: 0x6b635b,
    stoneB: 0x575049,
    stoneTop: 0x827970,
    mortar: 0x38322e,
    accent: 0xd98a4e,
    accentMat: MAT_EMISSIVE,
  });

  // Checkered cypress festival stage deck inlaid atop steps (y = 8..9)
  vol.box(13, 8, 13, 47, 9, 47, (x, _y, z) => ((((x >> 2) + (z >> 2)) & 1) ? 0x855834 : 0x6e4728), MAT_MATTE);

  // Four vermilion-lacquered corner pillars with iron bases & stepped wooden corbel brackets (y = 10..50)
  const pillars = [
    [15, 15],
    [43, 15],
    [15, 43],
    [43, 43],
  ];
  for (const [px, pz] of pillars) {
    vol.box(px, 10, pz, px + 2, 13, pz + 2, 0x1e293b, MAT_METAL);
    vol.box(px, 14, pz, px + 2, 50, pz + 2, 0x8c4a38, MAT_MATTE);
    vol.box(px - 2, 47, pz, px + 4, 49, pz + 2, 0x69382b, MAT_MATTE);
    vol.box(px, 47, pz - 2, px + 2, 49, pz + 4, 0x69382b, MAT_MATTE);
  }

  // Tiered pitched roof with upturned flying eaves (飞檐起翘) & golden ridge finial (y = 50..69)
  for (let ry = 0; ry < 14; ry++) {
    const pad = ry;
    vol.box(10 + pad, 50 + ry, 10 + pad, 50 - pad, 50 + ry, 50 - pad, (x, _y, z) => {
      const edge = x === 10 + pad || x === 50 - pad || z === 10 + pad || z === 50 - pad;
      return edge ? 0xfacc15 : (x + ry) % 3 === 0 ? 0x334155 : 0x1e293b;
    }, MAT_MATTE);
  }
  for (const [ex, ez, dx, dz] of [[10, 10, -1, -1], [50, 10, 1, -1], [10, 50, -1, 1], [50, 50, 1, 1]]) {
    vol.box(ex + dx, 51, ez + dz, ex + dx * 2, 53, ez + dz * 2, 0xfacc15, MAT_METAL);
  }
  vol.box(28, 64, 28, 32, 68, 32, 0xfacc15, MAT_METAL);
  vol.sphere(30, 69, 30, 1.8, 0xfff3b0, MAT_EMISSIVE);

  // Eight hanging glowing festival paper lanterns around flying eaves
  const lanternCoords = [
    [14, 30],
    [46, 30],
    [30, 14],
    [30, 46],
    [21, 14],
    [39, 14],
    [21, 46],
    [39, 46],
  ];
  for (const [lx, lz] of lanternCoords) {
    vol.set(lx, 49, lz, 0x1e293b, MAT_METAL);
    vol.box(lx - 1, 44, lz - 1, lx + 1, 48, lz + 1, (lx + lz) % 4 === 0 ? 0xd98a4e : 0xe3a842, MAT_EMISSIVE);
    vol.set(lx, 43, lz, 0xd4af37, MAT_METAL);
  }

  // Central ceremonial offering drum & wishing-plaque stand (y = 10..29)
  vol.cylinder(cx, cz, 10, 21, 5.8, 5.8, 0x78432d, MAT_MATTE);
  vol.cylinder(cx, cz, 21, 22, 6.0, 6.0, 0xeae0cc, MAT_MATTE);
  vol.cylinder(cx, cz, 23, 28, 2.4, 2.4, 0xd98a4e, MAT_EMISSIVE);

  return vol;
}


/**
 * Sculpts 12 bespoke 0.045m pure orthogonal MicroVoxelVolume Isekai encounter vignettes
 * on top of ground-flush staggered cobblestone altar steps (0 smooth low-poly primitives!).
 */
function sculptIsekaiVignetteBeaconVolume(kind = 'slime_sluice_purification_basin') {
  const vol = new MicroVoxelVolume(60, 66, 60);
  const cx = 30;
  const cz = 30;

  sculptStaggeredCobbleCircularSteps(vol, cx, cz, 25.0, {
    stoneA: 0x6f685c,
    stoneB: 0x5c554b,
    stoneTop: 0x867e70,
    mortar: 0x38332c,
    accent: 0xd4af37,
    accentMat: MAT_METAL,
  });

  if (kind === 'slime_sluice_purification_basin') {
    // Stone aqueduct sluice arch + lime-purified water channel + 3 translucent-blue voxel slimes & 2 walking mushrooms
    vol.box(16, 9, 18, 44, 15, 42, 0x646a73, MAT_MATTE);
    vol.box(19, 12, 21, 41, 16, 39, 0x38bdf8, MAT_EMISSIVE);
    vol.box(20, 15, 16, 40, 34, 21, 0x737982, MAT_MATTE);
    vol.box(25, 15, 16, 35, 27, 21, 0x1e293b, MAT_MATTE);
    vol.box(26, 17, 17, 34, 26, 19, 0x2c333f, MAT_METAL);
    // Plump cubic-stepped emerald water slimes
    vol.box(21, 16, 26, 27, 21, 32, 0x34d399, MAT_EMISSIVE);
    vol.box(22, 21, 27, 26, 23, 31, 0x6ee7b7, MAT_EMISSIVE);
    vol.box(33, 16, 28, 39, 21, 34, 0x38bdf8, MAT_EMISSIVE);
    // Walking mushroom atop stone curb
    vol.box(17, 16, 35, 19, 20, 37, 0xf5ebd6, MAT_MATTE);
    vol.box(15, 20, 33, 21, 23, 39, 0xb45309, MAT_MATTE);
    vol.set(17, 23, 35, 0xfef3c7, MAT_MATTE);
  } else if (kind === 'hermit_mimic_silver_chests') {
    // Three camphor-wood tax chests with red hermit-crab voxel legs & gleaming silver ingots + butter skillet
    for (const [ox, oz, h] of [[18, 22, 16], [31, 20, 18], [24, 34, 15]]) {
      // Jointed crimson crab legs
      for (const lx of [ox - 2, ox + 9]) {
        vol.box(lx, 9, oz + 1, lx + 1, 13, oz + 2, 0xb91c1c, MAT_MATTE);
        vol.box(lx, 9, oz + 5, lx + 1, 13, oz + 6, 0xdc2626, MAT_MATTE);
      }
      // Iron-bound camphor chest body & slightly open lid revealing silver ingots
      vol.box(ox, 12, oz, ox + 8, h + 5, oz + 7, 0x6b4226, MAT_MATTE);
      vol.box(ox, 15, oz, ox + 8, 15, oz + 7, 0xd4af37, MAT_METAL);
      vol.box(ox + 2, h + 4, oz + 2, ox + 6, h + 6, oz + 5, 0xe2e8f0, MAT_METAL);
      vol.set(ox + 3, h + 3, oz, 0xfacc15, MAT_EMISSIVE);
      vol.set(ox + 5, h + 3, oz, 0xfacc15, MAT_EMISSIVE);
    }
  } else if (kind === 'scorpion_hotpot_rescue_hearth') {
    // Basalt dungeon threshold stones + glowing hearth + seasoned black-iron pot bubbling with scorpion claw & mushrooms
    vol.box(18, 9, 18, 42, 13, 42, 0x4b5563, MAT_MATTE);
    vol.box(23, 12, 23, 37, 14, 37, 0xea580c, MAT_EMISSIVE);
    vol.box(21, 15, 21, 39, 25, 39, 0x1f242d, MAT_METAL);
    vol.box(23, 24, 23, 37, 26, 37, 0xfef3c7, MAT_EMISSIVE);
    // Cooked crimson lobster-red scorpion pincer & sliced walking-shroom caps protruding from creamy broth
    vol.box(26, 26, 27, 30, 32, 30, 0xdc2626, MAT_MATTE);
    vol.box(31, 26, 30, 35, 29, 34, 0x92400e, MAT_MATTE);
    vol.box(15, 9, 15, 17, 36, 17, 0x27272a, MAT_METAL);
    vol.box(43, 9, 15, 45, 36, 17, 0x27272a, MAT_METAL);
    vol.box(15, 35, 15, 45, 37, 17, 0x27272a, MAT_METAL);
  } else if (kind === 'dullahan_eclipse_lily_sword_stone') {
    // Cracked Gothic bridge keystone + planted rune greatsword + blue nether-flame & silver-lily spur
    vol.box(18, 9, 20, 42, 18, 40, 0x475569, MAT_MATTE);
    vol.box(23, 18, 25, 37, 23, 35, 0x334155, MAT_MATTE);
    // Monumental Dullahan greatsword planted vertically into keystone
    vol.box(28, 22, 29, 32, 48, 31, 0x94a3b8, MAT_METAL);
    vol.box(29, 25, 30, 31, 45, 30, 0x38bdf8, MAT_EMISSIVE);
    vol.box(22, 47, 28, 38, 49, 32, 0x1e293b, MAT_METAL);
    vol.box(29, 49, 29, 31, 57, 31, 0x475569, MAT_METAL);
    // Silver lily spur & crimson eclipse lantern
    vol.box(20, 19, 27, 23, 21, 30, 0xf8fafc, MAT_METAL);
    vol.box(37, 19, 28, 39, 23, 30, 0xe11d48, MAT_EMISSIVE);
  } else if (kind === 'almiraj_snowball_blizzard_cairn') {
    // Snow-drifted alpine stone cairn + brass caravan camel bell post + snow-white Almiraj with golden spiral horn
    vol.box(17, 9, 17, 43, 13, 43, 0xe2e8f0, MAT_MATTE);
    vol.box(20, 13, 20, 30, 34, 30, 0x64748b, MAT_MATTE);
    vol.box(21, 32, 21, 29, 36, 29, 0xf8fafc, MAT_MATTE);
    vol.box(29, 29, 24, 36, 30, 26, 0x5c3a21, MAT_MATTE);
    vol.box(34, 24, 24, 37, 28, 27, 0xf59e0b, MAT_METAL);
    // Cute voxel Almiraj "Snowball" with long upright ears & glowing golden horn
    vol.box(32, 13, 31, 39, 19, 38, 0xffffff, MAT_MATTE);
    vol.box(33, 19, 30, 38, 24, 35, 0xf8fafc, MAT_MATTE);
    vol.box(33, 24, 33, 34, 29, 34, 0xf1f5f9, MAT_MATTE);
    vol.box(37, 24, 33, 38, 29, 34, 0xf1f5f9, MAT_MATTE);
    vol.box(35, 24, 29, 36, 31, 30, 0xfbbf24, MAT_EMISSIVE);
  } else if (kind === 'owl_peddler_blindbox_counter') {
    // Violet-draped velvet auction table + sealed mystery blind-boxes + brass pocketwatch glint & violet lantern
    vol.box(16, 9, 21, 44, 20, 39, 0x4c1d95, MAT_MATTE);
    vol.box(15, 20, 20, 45, 22, 40, 0x6d28d9, MAT_MATTE);
    // Blindbox coffers & rusty corner scrap hiding golden star-pocketwatch glint
    vol.box(19, 22, 24, 25, 27, 30, 0x78350f, MAT_MATTE);
    vol.box(28, 22, 23, 34, 28, 29, 0xd4af37, MAT_METAL);
    vol.box(37, 22, 30, 42, 25, 35, 0x3f4652, MAT_METAL);
    vol.set(39, 26, 32, 0x38bdf8, MAT_EMISSIVE);
    // Tall brass lantern pole with violet owl lamp
    vol.box(17, 22, 36, 18, 44, 37, 0x92400e, MAT_METAL);
    vol.box(16, 39, 34, 20, 44, 38, 0xc084fc, MAT_EMISSIVE);
  } else if (kind === 'cockatrice_silver_mirror_stand') {
    // Angled high-reflectance silver mirror frame on carved pedestal facing a half-petrified stone statue column
    vol.box(18, 9, 24, 26, 26, 32, 0x9ca3af, MAT_MATTE);
    vol.box(19, 26, 25, 25, 33, 31, 0x6b7280, MAT_MATTE);
    // Ornate silver mirror shield tilted on bronze stand
    vol.box(33, 9, 23, 41, 16, 35, 0x78432d, MAT_MATTE);
    vol.box(35, 16, 22, 39, 37, 36, 0xd4af37, MAT_METAL);
    vol.box(34, 18, 24, 36, 35, 34, 0xe0f2fe, MAT_EMISSIVE);
  } else if (kind === 'mandrake_choir_earmuff_patch') {
    // Raised peat herb bed + 4 leafy Mandrake root-heads of ascending height + cushioned wool-and-brass earmuffs
    vol.box(16, 9, 18, 44, 15, 38, 0x422006, MAT_MATTE);
    const roots = [[20, 24, 19], [26, 28, 21], [32, 24, 23], [38, 28, 25]];
    for (const [rx, rz, topY] of roots) {
      vol.box(rx - 1, 15, rz - 1, rx + 2, topY, rz + 2, 0xd97706, MAT_MATTE);
      vol.box(rx - 2, topY, rz - 2, rx + 3, topY + 4, rz + 3, 0x4d7c0f, MAT_MATTE);
      vol.set(rx, topY - 1, rz - 1, 0xfef08a, MAT_EMISSIVE);
    }
    // Soundproof earmuffs resting on wicker harvest basket
    vol.box(24, 15, 39, 35, 21, 44, 0x92400e, MAT_MATTE);
    vol.box(26, 21, 40, 33, 25, 42, 0xfacc15, MAT_METAL);
    vol.box(25, 21, 40, 27, 24, 43, 0xf8fafc, MAT_MATTE);
    vol.box(32, 21, 40, 34, 24, 43, 0xf8fafc, MAT_MATTE);
  } else if (kind === 'orc_forager_cheese_salt_table') {
    // Heavy hewn-oak barter table + golden cave-aged blue-cheese wheels + luminous rock-salt sack & grill brazier
    vol.box(17, 9, 21, 43, 19, 39, 0x5c3a21, MAT_MATTE);
    vol.box(16, 19, 20, 44, 21, 40, 0x7c4e29, MAT_MATTE);
    // Golden cheese wheels & glowing rock-salt crystals
    vol.box(19, 21, 24, 27, 26, 32, 0xf59e0b, MAT_MATTE);
    vol.box(22, 23, 24, 24, 25, 32, 0x475569, MAT_MATTE);
    vol.box(32, 21, 24, 40, 28, 32, 0xf8fafc, MAT_EMISSIVE);
    vol.box(27, 21, 33, 33, 26, 38, 0x92400e, MAT_MATTE);
  } else if (kind === 'sakura_dryad_nectar_teatable') {
    // Ancient cherry-wood root table + overarching sakura blossom canopy bough + glowing golden nectar teacups
    vol.box(21, 9, 21, 39, 19, 39, 0x6b4423, MAT_MATTE);
    vol.box(19, 19, 19, 41, 21, 41, 0x855834, MAT_MATTE);
    // Glowing golden nectar teapot & 4 porcelain cups
    vol.box(28, 21, 28, 32, 26, 32, 0xfbbf24, MAT_EMISSIVE);
    for (const [tx, tz] of [[23, 25], [36, 25], [23, 34], [36, 34]]) {
      vol.box(tx, 21, tz, tx + 2, 23, tz + 2, 0xffffff, MAT_MATTE);
      vol.set(tx + 1, 23, tz + 1, 0xfde047, MAT_EMISSIVE);
    }
    // Arching sakura trunk & pink blossom voxel cluster
    vol.box(15, 9, 16, 19, 38, 20, 0x5c3a21, MAT_MATTE);
    vol.box(15, 36, 16, 36, 41, 28, 0xf472b6, MAT_MATTE);
    vol.box(20, 40, 19, 39, 45, 33, 0xfbcfe8, MAT_EMISSIVE);
  } else if (kind === 'hoshino_calculus_hexagram_slab') {
    // Basalt hexagram dial + 6 glowing mana-aurora crystal pylons + Hoshino's azure star-calculus monolith
    vol.box(16, 9, 16, 44, 13, 44, 0x1e293b, MAT_MATTE);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const px = Math.round(cx + Math.cos(ang) * 11);
      const pz = Math.round(cz + Math.sin(ang) * 11);
      vol.box(px - 1, 13, pz - 1, px + 1, 26, pz + 1, 0x334155, MAT_MATTE);
      vol.box(px - 1, 26, pz - 1, px + 1, 30, pz + 1, (i & 1) ? 0x38bdf8 : 0xa855f7, MAT_EMISSIVE);
    }
    vol.box(26, 13, 28, 34, 39, 32, 0x0f172a, MAT_METAL);
    vol.box(28, 17, 27, 32, 35, 33, 0x34d399, MAT_EMISSIVE);
  } else {
    // 'fallen_draconic_bbq_menu_stele': Tilted smoking sky-basalt slab with glowing draconic heat-runes & sizzling steak
    vol.box(16, 9, 18, 44, 14, 42, 0x3f3f46, MAT_MATTE);
    vol.box(19, 14, 21, 41, 23, 39, 0x18181b, MAT_METAL);
    // Glowing draconic thermal grill grooves + thick sizzling rosemary wyvern rib steak
    for (let gx = 21; gx <= 39; gx += 4) {
      vol.box(gx, 23, 23, gx + 1, 23, 37, 0xf97316, MAT_EMISSIVE);
    }
    vol.box(25, 24, 26, 35, 27, 34, 0x991b1b, MAT_MATTE);
    vol.box(27, 27, 28, 33, 28, 32, 0xfbbf24, MAT_EMISSIVE);
    vol.box(26, 28, 29, 29, 29, 30, 0x4d7c0f, MAT_MATTE);
  }

  return vol;
}

const BEACON_SCULPTORS = Object.freeze({
  ironpot_culinary_camp: {
    fn: sculptIronpotCulinaryCampVolume,
    labelZh: '炼金釜台与铁锅美食祭坛',
    ringTheme: { radius: 20, metalHex: 0xd4af37, runeHex: 0xf59e0b, secondaryHex: 0xfff3b0, tiltAmp: 2.0, glyphCount: 8, pivotY: 1.32, spinSpeed: 0.95 },
  },
  amber_round_table_scales: {
    fn: sculptAmberRoundTableScalesVolume,
    labelZh: '黄金契约天平圆桌祭坛',
    ringTheme: { radius: 20, metalHex: 0xfacc15, runeHex: 0xfbbf24, secondaryHex: 0xfffbeb, tiltAmp: 2.2, glyphCount: 12, pivotY: 1.52, spinSpeed: 1.05 },
  },
  crimson_anomaly_rift: {
    fn: sculptCrimsonAnomalyRiftVolume,
    labelZh: '星界裂隙镇压方尖碑与猩红晶簇',
    ringTheme: { radius: 21, metalHex: 0xb45309, runeHex: 0xc85a2c, secondaryHex: 0xe3a842, tiltAmp: 3.0, glyphCount: 10, pivotY: 1.65, spinSpeed: -1.35 },
  },
  celestial_monolith_starring: {
    fn: sculptCelestialMonolithStarringVolume,
    labelZh: '星界裂隙方尖碑与供贽星环台',
    ringTheme: { radius: 21, metalHex: 0xc9a34e, runeHex: 0x97b0bf, secondaryHex: 0xd8e2e8, tiltAmp: 3.5, glyphCount: 8, pivotY: 1.78, spinSpeed: 1.15 },
  },
  distress_caravan_campfire: {
    fn: sculptDistressCaravanCampfireVolume,
    labelZh: '游吟诗人营火竖琴台与行旅信标',
    ringTheme: { radius: 20, metalHex: 0xc49c42, runeHex: 0x76997b, secondaryHex: 0xe6cf95, tiltAmp: 2.0, glyphCount: 8, pivotY: 1.35, spinSpeed: 0.88 },
  },
  seasonal_festival_pavilion: {
    fn: sculptSeasonalFestivalPavilionVolume,
    labelZh: '四季风物祭典飞檐花灯祈愿台',
    ringTheme: { radius: 21, metalHex: 0xc99c42, runeHex: 0xd98a4e, secondaryHex: 0xefe0b8, tiltAmp: 2.2, glyphCount: 8, pivotY: 1.48, spinSpeed: 0.92 },
  },
  // Semantic aliases for direct archetype instantiation
  alchemist_cauldron_altar: {
    fn: sculptIronpotCulinaryCampVolume,
    labelZh: '炼金釜台与铁锅美食祭坛',
    ringTheme: { radius: 20, metalHex: 0xd4af37, runeHex: 0xf59e0b, secondaryHex: 0xfff3b0, tiltAmp: 2.0, glyphCount: 8, pivotY: 1.32, spinSpeed: 0.95 },
  },
  golden_contract_scales: {
    fn: sculptAmberRoundTableScalesVolume,
    labelZh: '黄金契约天平圆桌祭坛',
    ringTheme: { radius: 20, metalHex: 0xfacc15, runeHex: 0xfbbf24, secondaryHex: 0xfffbeb, tiltAmp: 2.2, glyphCount: 12, pivotY: 1.52, spinSpeed: 1.05 },
  },
  astral_rift_obelisk: {
    fn: sculptCelestialMonolithStarringVolume,
    labelZh: '星界裂隙方尖碑与供贽星环台',
    ringTheme: { radius: 21, metalHex: 0xc9a34e, runeHex: 0x97b0bf, secondaryHex: 0xd8e2e8, tiltAmp: 3.5, glyphCount: 8, pivotY: 1.78, spinSpeed: 1.15 },
  },
  bard_campfire_harp_stage: {
    fn: sculptDistressCaravanCampfireVolume,
    labelZh: '游吟诗人营火竖琴台与行旅信标',
    ringTheme: { radius: 20, metalHex: 0xc49c42, runeHex: 0x76997b, secondaryHex: 0xe6cf95, tiltAmp: 2.0, glyphCount: 8, pivotY: 1.35, spinSpeed: 0.88 },
  },
  // V18 R2-08: 12 Bespoke 0.045m Pure Micro-Voxel Isekai Vignette Focal Beacons (0 smooth primitives!)
  slime_sluice_purification_basin: {
    fn: () => sculptIsekaiVignetteBeaconVolume('slime_sluice_purification_basin'),
    labelZh: '引水石渠排酸闸与翡翠净水史莱姆走路菇微景台',
    ringTheme: { radius: 20, metalHex: 0x5ca4a9, runeHex: 0x38bdf8, secondaryHex: 0xa7f3d0, tiltAmp: 2.0, glyphCount: 8, pivotY: 1.38, spinSpeed: 0.96 },
  },
  hermit_mimic_silver_chests: {
    fn: () => sculptIsekaiVignetteBeaconVolume('hermit_mimic_silver_chests'),
    labelZh: '长腿狂奔的樟木寄居蟹税银宝箱与黄油铁锅微景台',
    ringTheme: { radius: 20, metalHex: 0xd97706, runeHex: 0xfacc15, secondaryHex: 0xfef08a, tiltAmp: 2.3, glyphCount: 10, pivotY: 1.42, spinSpeed: 1.12 },
  },
  scorpion_hotpot_rescue_hearth: {
    fn: () => sculptIsekaiVignetteBeaconVolume('scorpion_hotpot_rescue_hearth'),
    labelZh: '迷宫入口黑铁大锅与大蝎子走路菇浓汤救援微景台',
    ringTheme: { radius: 20, metalHex: 0xc97336, runeHex: 0xf97316, secondaryHex: 0xffedd5, tiltAmp: 2.0, glyphCount: 8, pivotY: 1.36, spinSpeed: 0.92 },
  },
  dullahan_eclipse_lily_sword_stone: {
    fn: () => sculptIsekaiVignetteBeaconVolume('dullahan_eclipse_lily_sword_stone'),
    labelZh: '蚀日断桥符文双手重剑与白百合银马刺试剑石微景台',
    ringTheme: { radius: 21, metalHex: 0x64748b, runeHex: 0x38bdf8, secondaryHex: 0xe11d48, tiltAmp: 3.1, glyphCount: 10, pivotY: 1.66, spinSpeed: -1.18 },
  },
  almiraj_snowball_blizzard_cairn: {
    fn: () => sculptIsekaiVignetteBeaconVolume('almiraj_snowball_blizzard_cairn'),
    labelZh: '暴雪指路石堆与金角一角兔雪团铜铃微景台',
    ringTheme: { radius: 20, metalHex: 0xe2e8f0, runeHex: 0xfbbf24, secondaryHex: 0xbae6fd, tiltAmp: 2.1, glyphCount: 8, pivotY: 1.40, spinSpeed: 1.04 },
  },
  owl_peddler_blindbox_counter: {
    fn: () => sculptIsekaiVignetteBeaconVolume('owl_peddler_blindbox_counter'),
    labelZh: '异界游商夜枭紫绒盲盒展案与真眼单镜微景台',
    ringTheme: { radius: 20, metalHex: 0xa855f7, runeHex: 0xfacc15, secondaryHex: 0xe9d5ff, tiltAmp: 2.4, glyphCount: 12, pivotY: 1.46, spinSpeed: 1.08 },
  },
  cockatrice_silver_mirror_stand: {
    fn: () => sculptIsekaiVignetteBeaconVolume('cockatrice_silver_mirror_stand'),
    labelZh: '石化灰岩残雕与水银偏光反制银镜架微景台',
    ringTheme: { radius: 20, metalHex: 0x94a3b8, runeHex: 0xe2e8f0, secondaryHex: 0x38bdf8, tiltAmp: 2.6, glyphCount: 8, pivotY: 1.50, spinSpeed: 1.15 },
  },
  mandrake_choir_earmuff_patch: {
    fn: () => sculptIsekaiVignetteBeaconVolume('mandrake_choir_earmuff_patch'),
    labelZh: '子夜四声部曼德拉药畦与隔音绒耳罩采药篮微景台',
    ringTheme: { radius: 20, metalHex: 0x65a30d, runeHex: 0x84cc16, secondaryHex: 0xfef08a, tiltAmp: 2.0, glyphCount: 8, pivotY: 1.34, spinSpeed: 0.90 },
  },
  orc_forager_cheese_salt_table: {
    fn: () => sculptIsekaiVignetteBeaconVolume('orc_forager_cheese_salt_table'),
    labelZh: '半兽人采食猎兵蓝纹洞穴奶酪轮与荧光岩盐易货案',
    ringTheme: { radius: 20, metalHex: 0xd97706, runeHex: 0xfbbf24, secondaryHex: 0xfde68a, tiltAmp: 1.9, glyphCount: 8, pivotY: 1.35, spinSpeed: 0.88 },
  },
  sakura_dryad_nectar_teatable: {
    fn: () => sculptIsekaiVignetteBeaconVolume('sakura_dryad_nectar_teatable'),
    labelZh: '春樱花灵古树盘根茶席与千年蜜露白瓷盏微景台',
    ringTheme: { radius: 21, metalHex: 0xf472b6, runeHex: 0xfbcfe8, secondaryHex: 0xfef08a, tiltAmp: 2.2, glyphCount: 10, pivotY: 1.48, spinSpeed: 0.86 },
  },
  hoshino_calculus_hexagram_slab: {
    fn: () => sculptIsekaiVignetteBeaconVolume('hoshino_calculus_hexagram_slab'),
    labelZh: '魔素极光六芒星石盘与先驱星野微积分铭刻微景台',
    ringTheme: { radius: 21, metalHex: 0x38bdf8, runeHex: 0xa855f7, secondaryHex: 0x6ee7b7, tiltAmp: 3.4, glyphCount: 12, pivotY: 1.72, spinSpeed: 1.24 },
  },
  fallen_draconic_bbq_menu_stele: {
    fn: () => sculptIsekaiVignetteBeaconVolume('fallen_draconic_bbq_menu_stele'),
    labelZh: '浮空岛坠落恒温冒烟龙语烤肉石板与迷迭香肉排微景台',
    ringTheme: { radius: 21, metalHex: 0xb45309, runeHex: 0xf97316, secondaryHex: 0xfef08a, tiltAmp: 2.5, glyphCount: 10, pivotY: 1.54, spinSpeed: 1.06 },
  },
});

/**
 * Builds a high-recognizability 0.045m 3D micro-voxel encounter altar beacon Group
 * with staggered-joint circular cobblestone steps and an animated rotating micro-voxel rune ring.
 * @param {object|string} encounterOrArchetype Encounter object/ID or beacon archetype key
 * @param {object|null} [sharedMats] Optional shared voxel PBR/emissive materials
 * @param {object} [options] Optional position/rotation overrides
 * @returns {THREE.Group}
 */

/**
 * Builds the 0.045m high-precision central interactive encounter altar core & rotating 3D rune ring
 * placed at local `(0, 0, 0)` inside every `WorldArenaArchetypeBase` (or standalone when `options.beaconOnly`).
 */
export function buildCentralFocalBeacon3D(archetypeKey = 'amber_round_table_scales', encounter = null, sharedMats = null) {
  const validKey = BEACON_SCULPTORS[archetypeKey] ? archetypeKey : 'amber_round_table_scales';
  const entry = BEACON_SCULPTORS[validKey];
  const mats = resolveEncounterVoxelMaterials(sharedMats);
  const cacheKey = `lh_beacon_v14_0045m_${validKey}`;
  let cached = ENCOUNTER_BEACON_GEOMETRY_CACHE.get(cacheKey);

  if (!cached) {
    const vol = entry.fn();
    const originOffset = {
      x: -0.5 * vol.sx * ENCOUNTER_VOXEL_SIZE,
      y: 0,
      z: -0.5 * vol.sz * ENCOUNTER_VOXEL_SIZE,
    };
    const templateGroup = buildVoxelMeshGroup(vol, ENCOUNTER_VOXEL_SIZE, originOffset, mats);
    let solidGeometry = null;
    let emissiveGeometry = null;
    for (const child of templateGroup.children) {
      if (child.name === 'voxel_solid') solidGeometry = child.geometry;
      if (child.name === 'voxel_emissive') emissiveGeometry = child.geometry;
    }
    if (solidGeometry) solidGeometry.computeBoundingBox();
    if (emissiveGeometry) emissiveGeometry.computeBoundingBox();

    const ringVol = sculptBeaconRuneRingVolume(entry.ringTheme);
    const ringOriginOffset = {
      x: -0.5 * ringVol.sx * ENCOUNTER_VOXEL_SIZE,
      y: -0.5 * ringVol.sy * ENCOUNTER_VOXEL_SIZE,
      z: -0.5 * ringVol.sz * ENCOUNTER_VOXEL_SIZE,
    };
    const ringTemplate = buildVoxelMeshGroup(ringVol, ENCOUNTER_VOXEL_SIZE, ringOriginOffset, mats);
    let ringSolidGeometry = null;
    let ringEmissiveGeometry = null;
    for (const child of ringTemplate.children) {
      if (child.name === 'voxel_solid') ringSolidGeometry = child.geometry;
      if (child.name === 'voxel_emissive') ringEmissiveGeometry = child.geometry;
    }

    const baseStats = templateGroup.userData.voxelStats || {};
    const ringStats = ringTemplate.userData.voxelStats || {};
    cached = {
      solidGeometry,
      emissiveGeometry,
      ringSolidGeometry,
      ringEmissiveGeometry,
      ringPivotY: entry.ringTheme.pivotY,
      ringSpinSpeed: entry.ringTheme.spinSpeed,
      voxelStats: {
        solidQuads: (baseStats.solidQuads || 0) + (ringStats.solidQuads || 0),
        emissiveQuads: (baseStats.emissiveQuads || 0) + (ringStats.emissiveQuads || 0),
        ringQuads: (ringStats.solidQuads || 0) + (ringStats.emissiveQuads || 0),
      },
      dimensionsMeters: {
        width: Number((vol.sx * ENCOUNTER_VOXEL_SIZE).toFixed(3)),
        height: Number((vol.sy * ENCOUNTER_VOXEL_SIZE).toFixed(3)),
        depth: Number((vol.sz * ENCOUNTER_VOXEL_SIZE).toFixed(3)),
      },
    };
    ENCOUNTER_BEACON_GEOMETRY_CACHE.set(cacheKey, cached);
  }

  const group = new THREE.Group();
  group.name = `EncounterFocalCore_${encounter?.id || validKey}`;

  if (cached.solidGeometry) {
    const solidMesh = new THREE.Mesh(cached.solidGeometry, mats.pbrMaterial);
    solidMesh.name = 'voxel_solid';
    solidMesh.castShadow = true;
    solidMesh.receiveShadow = true;
    group.add(solidMesh);
  }
  if (cached.emissiveGeometry) {
    const emissiveMesh = new THREE.Mesh(cached.emissiveGeometry, mats.emissiveMaterial);
    emissiveMesh.name = 'voxel_emissive';
    group.add(emissiveMesh);
  }

  const runeRingGroup = new THREE.Group();
  runeRingGroup.name = 'EncounterRuneRing';
  runeRingGroup.position.set(0, cached.ringPivotY, 0);
  if (cached.ringSolidGeometry) {
    const ringSolid = new THREE.Mesh(cached.ringSolidGeometry, mats.pbrMaterial);
    ringSolid.name = 'voxel_ring_solid';
    runeRingGroup.add(ringSolid);
  }
  if (cached.ringEmissiveGeometry) {
    const ringEmissive = new THREE.Mesh(cached.ringEmissiveGeometry, mats.emissiveMaterial);
    ringEmissive.name = 'voxel_ring_emissive';
    runeRingGroup.add(ringEmissive);
  }
  group.add(runeRingGroup);

  let animElapsed = 0;
  const spinSpeed = cached.ringSpinSpeed || 1.05;
  const basePivotY = cached.ringPivotY;
  const updateFocal = (dt = 1 / 60, elapsedOverride = null) => {
    const step = Number.isFinite(Number(dt)) ? Math.max(0, Number(dt)) : 1 / 60;
    animElapsed =
      typeof elapsedOverride === 'number' && Number.isFinite(elapsedOverride)
        ? elapsedOverride
        : animElapsed + step;
    runeRingGroup.rotation.y += step * spinSpeed;
    runeRingGroup.position.y = basePivotY + Math.sin(animElapsed * 2.1) * 0.032;
    return runeRingGroup.rotation.y;
  };

  group.userData = {
    beaconArchetype: validKey,
    beaconLabelZh: entry.labelZh,
    runeRing: runeRingGroup,
    floatingEmblem: runeRingGroup,
    voxelStats: { ...cached.voxelStats },
    dimensionsMeters: { ...cached.dimensionsMeters },
    update: updateFocal,
  };
  group.update = updateFocal;
  return group;
}


/* ============================================================================
 * 5. V14 Polymorphic World-Arena & Colossal World-Boss Battleground Hierarchy
 *    (`WorldArenaArchetypeBase` + 12 Subclasses + Adaptive Spatial Avoidance)
 * ========================================================================== */

export const WORLD_ARENA_SCALE_TIERS = Object.freeze({
  SKIRMISH_SOCIAL: 'skirmish',
  ELITE_STRONGHOLD: 'elite_stronghold',
  COLOSSAL_WORLD_BOSS: 'colossal_world_boss',
});

export const WORLD_ARENA_TIER_SPECS = Object.freeze({
  skirmish: Object.freeze({
    id: 'skirmish',
    labelZh: '小型游击与行旅奇遇场',
    minRadiusM: 10.0,
    maxRadiusM: 15.0,
    foundationSkirtDepthM: 2.45,
    outwardTransitionApronM: 9.0,
    floorVoxelSizeM: 0.30,
    minHomesteadNetClearanceM: 22.0,
    minBuildingNetClearanceM: 22.0,
    minSettlementNetClearanceM: 16.0,
    mechanismVariant: 'compact',
  }),
  elite_stronghold: Object.freeze({
    id: 'elite_stronghold',
    labelZh: '中型精英与军团据点场',
    minRadiusM: 22.0,
    maxRadiusM: 30.0,
    foundationSkirtDepthM: 2.65,
    outwardTransitionApronM: 12.4,
    floorVoxelSizeM: 0.45,
    minHomesteadNetClearanceM: 28.0,
    minBuildingNetClearanceM: 26.0,
    minSettlementNetClearanceM: 18.0,
    mechanismVariant: 'standard',
  }),
  colossal_world_boss: Object.freeze({
    id: 'colossal_world_boss',
    labelZh: '巨型世界Boss与S级灾厄古战场',
    minRadiusM: 38.0,
    maxRadiusM: 54.0,
    foundationSkirtDepthM: 3.10,
    outwardTransitionApronM: 15.6,
    floorVoxelSizeM: 0.60,
    minHomesteadNetClearanceM: 65.0,
    minBuildingNetClearanceM: 65.0,
    minSettlementNetClearanceM: 22.0,
    mechanismVariant: 'monumental',
  }),
});

export const BOSS_BODY_SCALE_CLASSES = Object.freeze({
  humanoid_party: Object.freeze({
    id: 'humanoid_party',
    labelZh: '常人体型游击编队',
    preferredTier: 'skirmish',
    radiusScale: 1.0,
    minArenaRadiusM: 10.5,
    recommendedCameraMaxDistM: 42,
  }),
  large_elite: Object.freeze({
    id: 'large_elite',
    labelZh: '大型精英战将或魔像',
    preferredTier: 'elite_stronghold',
    radiusScale: 1.0,
    minArenaRadiusM: 24.0,
    recommendedCameraMaxDistM: 68,
  }),
  huge_behemoth: Object.freeze({
    id: 'huge_behemoth',
    labelZh: '超大型重甲巨兽',
    preferredTier: 'colossal_world_boss',
    radiusScale: 1.0,
    minArenaRadiusM: 40.0,
    recommendedCameraMaxDistM: 105,
  }),
  colossal_titan: Object.freeze({
    id: 'colossal_titan',
    labelZh: '泰坦与古神化身级首领',
    preferredTier: 'colossal_world_boss',
    radiusScale: 1.0,
    minArenaRadiusM: 42.0,
    recommendedCameraMaxDistM: 126,
  }),
  apex_calamity_dragon: Object.freeze({
    id: 'apex_calamity_dragon',
    labelZh: '遮天灾厄古龙级首领',
    preferredTier: 'colossal_world_boss',
    radiusScale: 1.08,
    minArenaRadiusM: 48.0,
    recommendedCameraMaxDistM: 142,
  }),
});

/**
 * Canonical mapping assigning every encounter in `WORLD_ENCOUNTERS_CATALOG`
 * to its tailored 3D `WorldArenaArchetypeBase` subclass & Boss body-scale class
 * so all 12 arena subclasses populate the continent with rich structural variety.
 */
export const ENCOUNTER_ARENA_ASSIGNMENTS = Object.freeze({
  // Category A — Culinary Diplomacy (7 Items)
  enc_a01_gorge_ironpot_soup: {
    arenaArchetypeId: 'wayfarer_campfire_ring',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'starter_east_highway',
    causalWorldPos: { x: 88.0, y: 6.2, z: -68.0 },
  },
  enc_a02_ravencrown_envoy_pancake: {
    arenaArchetypeId: 'merchant_crossroad_pavilion',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'crowncrag_highway',
    causalWorldPos: { x: 315.0, y: 7.2, z: -135.0 },
  },
  enc_a03_copperanvil_malt_stew: {
    arenaArchetypeId: 'alchemical_crystal_excavation',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'mountain_ore_quarry',
    causalWorldPos: { x: -480.0, y: 9.5, z: -290.0 },
  },
  enc_a04_greyhaven_steamed_eel_bun: {
    arenaArchetypeId: 'merchant_crossroad_pavilion',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'greyharbor_river_dock',
    causalWorldPos: { x: -95.0, y: 3.6, z: 395.0 },
  },
  enc_a05_sunken_abbey_herbal_broth: {
    arenaArchetypeId: 'shrine_spring_grotto',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'abbey_herb_terrace',
    causalWorldPos: { x: -255.0, y: 5.6, z: 235.0 },
  },
  enc_a06_emerald_grove_berry_tart: {
    arenaArchetypeId: 'shrine_spring_grotto',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'west_oak_glade',
    causalWorldPos: { x: -302.0, y: 6.5, z: -88.0 },
  },
  enc_a07_plateau_nomad_kumis_caravanserai: {
    arenaArchetypeId: 'plateau_nomad_yurt_caravanserai',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'fault_plateau_meadow',
    causalWorldPos: { x: -785.0, y: 30.2, z: -515.0 },
  },

  // Category B — Round Table Contracts (7 Items)
  enc_b01_gorge_mill_deed_gambit: {
    arenaArchetypeId: 'merchant_crossroad_pavilion',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'starter_west_highway',
    causalWorldPos: { x: -88.0, y: 6.2, z: 62.0 },
  },
  enc_b02_coldiron_vein_buyout: {
    arenaArchetypeId: 'abandoned_dwarven_quarry_pit',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'mountain_ore_quarry',
    causalWorldPos: { x: -720.0, y: 8.2, z: -160.0 },
  },
  enc_b03_ironthorn_toll_arbitration: {
    arenaArchetypeId: 'orcish_highway_toll_ambush',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'caravan_highway_throat',
    isHostileEncounter: true,
    hostileFactionId: 'ironjaw_orc_raiders',
    grimProfileId: 'orc_highway_pillage_smoke',
    causalWorldPos: { x: 164.0, y: 6.8, z: 52.0 },
  },
  enc_b04_ravencrown_guildhall_lease: {
    arenaArchetypeId: 'merchant_crossroad_pavilion',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'crowncrag_north_gate',
    causalWorldPos: { x: 145.0, y: 7.2, z: -215.0 },
  },
  enc_b05_starfall_patent_alchemy: {
    arenaArchetypeId: 'runic_menhir_stonehenge',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'starfall_high_ridge',
    causalWorldPos: { x: 440.0, y: 11.8, z: -490.0 },
  },
  enc_b06_myconid_salt_futures: {
    arenaArchetypeId: 'alchemical_crystal_excavation',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'undead_black_marsh',
    causalWorldPos: { x: -1020.0, y: 3.4, z: 380.0 },
  },
  enc_b07_abandoned_dwarven_quarry_reclaim: {
    arenaArchetypeId: 'abandoned_dwarven_quarry_pit',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'mountain_ore_quarry',
    isHostileEncounter: true,
    hostileFactionId: 'ironjaw_orc_raiders',
    grimProfileId: 'orc_highway_pillage_smoke',
    causalWorldPos: { x: -1080.0, y: 8.6, z: -150.0 },
  },

  // Category C — World Raid Anomalies, Hostile Strongholds & Colossal World Bosses (15 Items)
  enc_c01_goblin_king_vanguard: {
    arenaArchetypeId: 'bandit_palisade_fortlet',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'caravan_highway_throat',
    isHostileEncounter: true,
    hostileFactionId: 'ironjaw_orc_raiders',
    grimProfileId: 'orc_highway_pillage_smoke',
    causalWorldPos: { x: -195.0, y: 6.1, z: -18.0 },
  },
  enc_c02_abyssal_mana_stampede: {
    arenaArchetypeId: 'abyssal_chain_monolith_sanctum',
    bossBodyScaleClass: 'huge_behemoth',
    terrainCausalDomain: 'volcanic_obsidian_wastes',
    isHostileEncounter: true,
    hostileFactionId: 'cinder_crown_cabal',
    grimProfileId: 'volcanic_ember_ash_sacrifice',
    causalWorldPos: { x: 645.0, y: 26.5, z: -985.0 },
  },
  enc_c03_frostpine_blizzard_siege: {
    arenaArchetypeId: 'siege_trench_and_ballista',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'northern_pass_front',
    isHostileEncounter: true,
    hostileFactionId: 'frostbone_titan_cult',
    grimProfileId: 'blizzard_mammoth_frost_gloom',
    causalWorldPos: { x: 95.0, y: 10.1, z: -420.0 },
  },
  enc_c04_quicksilver_flood_breach: {
    arenaArchetypeId: 'sunken_cloister_ruins',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'undead_black_marsh',
    isHostileEncounter: true,
    hostileFactionId: 'cinder_crown_cabal',
    grimProfileId: 'undead_crypt_soulfire_miasma',
    causalWorldPos: { x: -520.0, y: 4.6, z: 640.0 },
  },
  enc_c05_greyhaven_kraken_fog: {
    arenaArchetypeId: 'coastal_shipwreck_corsair_cove',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'coastal_beach_reef',
    isHostileEncounter: true,
    hostileFactionId: 'blackwake_syndicate',
    grimProfileId: 'corsair_brine_fog_wreckage',
    causalWorldPos: { x: -385.0, y: 4.5, z: 855.0 },
  },
  enc_c06_sunken_abbey_bell_wraiths: {
    arenaArchetypeId: 'undead_graveyard_crypt_gate',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'undead_black_marsh',
    isHostileEncounter: true,
    hostileFactionId: 'undead_sunken_bell_legion',
    grimProfileId: 'undead_crypt_soulfire_miasma',
    causalWorldPos: { x: -420.0, y: 4.8, z: 340.0 },
  },
  enc_c07_imperial_colosseum_behemoth: {
    arenaArchetypeId: 'shattered_imperial_colosseum',
    bossBodyScaleClass: 'colossal_titan',
    terrainCausalDomain: 'alluvial_aqueduct_plain',
    isHostileEncounter: true,
    hostileFactionId: 'ironjaw_orc_raiders',
    grimProfileId: 'orc_highway_pillage_smoke',
    causalWorldPos: { x: 540.0, y: 8.2, z: -120.0 },
  },
  enc_c08_meteor_crater_elder_dragon: {
    arenaArchetypeId: 'scorched_dragon_impact_crater',
    bossBodyScaleClass: 'apex_calamity_dragon',
    terrainCausalDomain: 'volcanic_obsidian_wastes',
    isHostileEncounter: true,
    hostileFactionId: 'cinder_crown_cabal',
    grimProfileId: 'volcanic_ember_ash_sacrifice',
    causalWorldPos: { x: 1085.0, y: 34.0, z: -540.0 },
  },
  enc_c09_glacial_amphitheater_frost_titan: {
    arenaArchetypeId: 'glacial_titan_amphitheater',
    bossBodyScaleClass: 'colossal_titan',
    terrainCausalDomain: 'alpine_snow_pass',
    isHostileEncounter: true,
    hostileFactionId: 'frostbone_titan_cult',
    grimProfileId: 'blizzard_mammoth_frost_gloom',
    causalWorldPos: { x: -740.0, y: 44.0, z: -1020.0 },
  },
  enc_c10_abyssal_monolith_chained_archfiend: {
    arenaArchetypeId: 'abyssal_chain_monolith_sanctum',
    bossBodyScaleClass: 'colossal_titan',
    terrainCausalDomain: 'alpine_snow_pass',
    isHostileEncounter: true,
    hostileFactionId: 'cinder_crown_cabal',
    grimProfileId: 'volcanic_ember_ash_sacrifice',
    causalWorldPos: { x: -380.0, y: 36.0, z: -1040.0 },
  },
  enc_c11_volcanic_obsidian_blood_altar: {
    arenaArchetypeId: 'volcanic_obsidian_sacrifice_altar',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'volcanic_obsidian_wastes',
    isHostileEncounter: true,
    hostileFactionId: 'cinder_crown_cabal',
    grimProfileId: 'volcanic_ember_ash_sacrifice',
    causalWorldPos: { x: 888.0, y: 33.2, z: -435.0 },
  },
  enc_c12_coastal_shipwreck_corsair_ambush: {
    arenaArchetypeId: 'coastal_shipwreck_corsair_cove',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'coastal_beach_reef',
    isHostileEncounter: true,
    hostileFactionId: 'blackwake_syndicate',
    grimProfileId: 'corsair_brine_fog_wreckage',
    causalWorldPos: { x: 160.0, y: 4.9, z: 610.0 },
  },
  enc_c13_undead_marsh_crypt_procession: {
    arenaArchetypeId: 'undead_graveyard_crypt_gate',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'undead_black_marsh',
    isHostileEncounter: true,
    hostileFactionId: 'undead_sunken_bell_legion',
    grimProfileId: 'undead_crypt_soulfire_miasma',
    causalWorldPos: { x: -740.0, y: 4.2, z: 460.0 },
  },
  enc_c14_orcish_highway_chokepoint_raid: {
    arenaArchetypeId: 'orcish_highway_toll_ambush',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'caravan_highway_throat',
    isHostileEncounter: true,
    hostileFactionId: 'ironjaw_orc_raiders',
    grimProfileId: 'orc_highway_pillage_smoke',
    causalWorldPos: { x: 780.0, y: 6.4, z: 560.0 },
  },
  enc_c15_alpine_mammoth_blizzard_totem: {
    arenaArchetypeId: 'alpine_blizzard_mammoth_shrine',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'alpine_snow_pass',
    isHostileEncounter: true,
    hostileFactionId: 'frostbone_titan_cult',
    grimProfileId: 'blizzard_mammoth_frost_gloom',
    causalWorldPos: { x: 345.0, y: 38.5, z: -860.0 },
  },
  enc_c16_coastal_cliff_beacon_corsair_siege: {
    arenaArchetypeId: 'coastal_cliff_beacon_siege',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'coastal_cliff_headland',
    isHostileEncounter: true,
    hostileFactionId: 'blackwake_syndicate',
    grimProfileId: 'corsair_brine_fog_wreckage',
    causalWorldPos: { x: -110.0, y: 12.6, z: 700.0 },
  },
  enc_c17_river_ford_causeway_defense: {
    arenaArchetypeId: 'river_ford_stone_causeway',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'river_ford_crossing',
    isHostileEncounter: true,
    hostileFactionId: 'ironjaw_orc_raiders',
    grimProfileId: 'orc_highway_pillage_smoke',
    causalWorldPos: { x: 145.0, y: 5.8, z: -205.0 },
  },
  enc_c18_ruined_aqueduct_caravan_ambush: {
    arenaArchetypeId: 'ruined_aqueduct_pillars_ambush',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'alluvial_aqueduct_plain',
    isHostileEncounter: true,
    hostileFactionId: 'ironjaw_orc_raiders',
    grimProfileId: 'orc_highway_pillage_smoke',
    causalWorldPos: { x: 420.0, y: 7.0, z: 120.0 },
  },
  enc_c19_volcanic_lava_span_magma_titan: {
    arenaArchetypeId: 'volcanic_lava_span_titan',
    bossBodyScaleClass: 'colossal_titan',
    terrainCausalDomain: 'volcanic_lava_river_span',
    isHostileEncounter: true,
    hostileFactionId: 'cinder_crown_cabal',
    grimProfileId: 'volcanic_ember_ash_sacrifice',
    causalWorldPos: { x: 806.0, y: 37.2, z: -682.0 },
  },

  // Category D — Overskill Enlightenment (7 Items)
  enc_d01_waterfall_iaido_remnant: {
    arenaArchetypeId: 'shrine_spring_grotto',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'gorge_north_waterfall_cliff',
    causalWorldPos: { x: -24.0, y: 11.5, z: -118.0 },
  },
  enc_d02_sky_island_hawkeye_monolith: {
    arenaArchetypeId: 'shrine_spring_grotto',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'sky_floating_island',
    causalWorldPos: { x: 700.0, y: 48.0, z: -560.0 },
  },
  enc_d03_emerald_earth_grace_chant: {
    arenaArchetypeId: 'runic_menhir_stonehenge',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'eastern_sacred_grove',
    causalWorldPos: { x: 1020.0, y: 7.0, z: 260.0 },
  },
  enc_d04_copperanvil_castle_of_stone: {
    arenaArchetypeId: 'siege_trench_and_ballista',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'western_iron_ridge',
    causalWorldPos: { x: -840.0, y: 8.8, z: 110.0 },
  },
  enc_d05_high_spire_full_control_encounter: {
    arenaArchetypeId: 'shrine_spring_grotto',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'sky_floating_island',
    causalWorldPos: { x: -280.0, y: 52.0, z: 780.0 },
  },
  enc_d06_abyssal_supply_clan_tablet: {
    arenaArchetypeId: 'volcanic_obsidian_sacrifice_altar',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'volcanic_obsidian_wastes',
    isHostileEncounter: true,
    hostileFactionId: 'cinder_crown_cabal',
    grimProfileId: 'volcanic_ember_ash_sacrifice',
    causalWorldPos: { x: 560.0, y: 22.0, z: -560.0 },
  },
  enc_d07_lakeside_sunken_elven_causeway: {
    arenaArchetypeId: 'lakeside_sunken_temple_causeway',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'inland_lakeside_shoal',
    causalWorldPos: { x: -5.0, y: 6.1, z: 335.0 },
  },

  // Category E — Adventurer Camaraderie & Hostile Marauder Trials (6 Items)
  enc_e01_rookie_slime_ambush_rescue: {
    arenaArchetypeId: 'wayfarer_campfire_ring',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'south_caravan_road',
    causalWorldPos: { x: 28.0, y: 6.4, z: 102.0 },
  },
  enc_e02_pk_marauder_round_table_trial: {
    arenaArchetypeId: 'bandit_palisade_fortlet',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'caravan_highway_throat',
    isHostileEncounter: true,
    hostileFactionId: 'blackwake_syndicate',
    grimProfileId: 'orc_highway_pillage_smoke',
    causalWorldPos: { x: 480.0, y: 6.9, z: 460.0 },
  },
  enc_e03_iron_skillet_campfire_swap: {
    arenaArchetypeId: 'plateau_nomad_yurt_caravanserai',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'fault_plateau_meadow',
    causalWorldPos: { x: -1020.0, y: 29.8, z: -430.0 },
  },
  enc_e04_crimson_meteor_dragon_intel: {
    arenaArchetypeId: 'scorched_dragon_impact_crater',
    bossBodyScaleClass: 'huge_behemoth',
    terrainCausalDomain: 'volcanic_obsidian_wastes',
    isHostileEncounter: true,
    hostileFactionId: 'cinder_crown_cabal',
    grimProfileId: 'volcanic_ember_ash_sacrifice',
    causalWorldPos: { x: 1095.0, y: 38.0, z: -1045.0 },
  },
  enc_e05_lost_scribe_cartographer: {
    arenaArchetypeId: 'coastal_shipwreck_corsair_cove',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'coastal_beach_reef',
    isHostileEncounter: true,
    hostileFactionId: 'blackwake_syndicate',
    grimProfileId: 'corsair_brine_fog_wreckage',
    causalWorldPos: { x: -1055.0, y: 4.9, z: 520.0 },
  },
  enc_e06_astrolabe_arcana_campfire_debate: {
    arenaArchetypeId: 'lakeside_sunken_temple_causeway',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'inland_lakeside_shoal',
    causalWorldPos: { x: 690.0, y: 13.2, z: 180.0 },
  },

  // Category F — Four-Season Festivals (6 Items)
  enc_f01_spring_sakura_windmill_sowing: {
    arenaArchetypeId: 'merchant_crossroad_pavilion',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'goldensheaf_meadow',
    causalWorldPos: { x: 215.0, y: 6.1, z: 285.0 },
  },
  enc_f02_spring_emerald_sprout_fair: {
    arenaArchetypeId: 'shrine_spring_grotto',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'emerald_east_glade',
    causalWorldPos: { x: 365.0, y: 6.5, z: 285.0 },
  },
  enc_f03_summer_greyhaven_lantern_angling: {
    arenaArchetypeId: 'merchant_crossroad_pavilion',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'south_river_lantern_shoal',
    causalWorldPos: { x: 115.0, y: 3.5, z: 465.0 },
  },
  enc_f04_autumn_copperanvil_malt_tasting: {
    arenaArchetypeId: 'plateau_nomad_yurt_caravanserai',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'fault_plateau_meadow',
    causalWorldPos: { x: -775.0, y: 28.5, z: -115.0 },
  },
  enc_f05_autumn_ravencrown_libra_fair: {
    arenaArchetypeId: 'merchant_crossroad_pavilion',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'east_trade_crossroad',
    causalWorldPos: { x: 495.0, y: 7.1, z: 275.0 },
  },
  enc_f06_winter_solstice_aurora_vigil: {
    arenaArchetypeId: 'alpine_blizzard_mammoth_shrine',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'alpine_snow_pass',
    causalWorldPos: { x: -495.0, y: 39.2, z: -790.0 },
  },

  // V16 W9-18: Six Neutral-Faction & 25-Hostile-Unit Dynamic World Encounters
  enc_a08_chile_bactrian_naadam_fair: {
    arenaArchetypeId: 'plateau_nomad_yurt_caravanserai',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'neutral_enclave_outskirts',
    neutralFactionId: 'neutral_steppe_nomad_khanate',
    neutralEnclaveId: 'enclave_nomad_amberhill_pasture_yurt',
    causalWorldPos: { x: -535.0, y: 28.6, z: -215.0 },
  },
  enc_b08_clockwork_expedition_relic_golem: {
    arenaArchetypeId: 'abandoned_dwarven_quarry_pit',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'neutral_enclave_outskirts',
    neutralFactionId: 'neutral_clockwork_relic_expedition',
    neutralEnclaveId: 'enclave_clockwork_northplain_titan_trench',
    isHostileEncounter: true,
    hostileFactionId: 'cinder_crown_cabal',
    grimProfileId: 'volcanic_ember_ash_sacrifice',
    causalWorldPos: { x: 135.0, y: 14.8, z: -475.0 },
  },
  enc_a09_mistfen_apothecary_hundred_herbs: {
    arenaArchetypeId: 'shrine_spring_grotto',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'neutral_enclave_outskirts',
    neutralFactionId: 'neutral_mistfen_apothecary_coven',
    neutralEnclaveId: 'enclave_mistfen_willowbend_river_coven',
    isHostileEncounter: true,
    hostileFactionId: 'undead_sunken_bell_legion',
    grimProfileId: 'undead_crypt_soulfire_miasma',
    causalWorldPos: { x: 435.0, y: 6.8, z: 335.0 },
  },
  enc_d08_astral_monastery_orrery_conjunction: {
    arenaArchetypeId: 'runic_menhir_stonehenge',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'alpine_snow_pass',
    neutralFactionId: 'neutral_astral_monastic_order',
    neutralEnclaveId: 'enclave_monastic_cloudridge_west_eyrie',
    isHostileEncounter: true,
    hostileFactionId: 'frostbone_titan_cult',
    grimProfileId: 'blizzard_mammoth_frost_gloom',
    causalWorldPos: { x: -310.0, y: 31.5, z: -710.0 },
  },
  enc_e07_freeport_league_blacksail_cove_convoy: {
    arenaArchetypeId: 'coastal_cliff_beacon_siege',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'coastal_cliff_headland',
    neutralFactionId: 'neutral_free_caravan_harbor_league',
    neutralEnclaveId: 'enclave_caravan_greysail_cove_port',
    isHostileEncounter: true,
    hostileFactionId: 'blackwake_syndicate',
    grimProfileId: 'corsair_brine_fog_wreckage',
    causalWorldPos: { x: 65.0, y: 11.4, z: 715.0 },
  },
  enc_c20_cinder_five_arm_inquisition_patrol_ambush: {
    arenaArchetypeId: 'siege_trench_and_ballista',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'neutral_enclave_outskirts',
    neutralFactionId: 'neutral_druidic_grove_circle',
    neutralEnclaveId: 'enclave_druid_deepwood_heart_grove',
    isHostileEncounter: true,
    hostileFactionId: 'cinder_crown_cabal',
    grimProfileId: 'volcanic_ember_ash_sacrifice',
    causalWorldPos: { x: 495.0, y: 13.5, z: -125.0 },
  },

  // V18 R2-08: 12 Brand-New Flagship Isekai Dynamic World & Labyrinth-Threshold Events
  enc_v18_01_slime_walking_shroom_gate_alarm: {
    arenaArchetypeId: 'slime_aqueduct_sluice_gate',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'alluvial_aqueduct_plain',
    causalWorldPos: { x: 248.0, y: 7.1, z: -158.0 },
  },
  enc_v18_02_midnight_running_tax_silver_mimics: {
    arenaArchetypeId: 'tollgate_mimic_customs_stage',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'coastal_beach_reef',
    causalWorldPos: { x: 64.0, y: 4.8, z: 590.0 },
  },
  enc_v18_03_labyrinth_gate_starving_rookie_hotpot_rescue: {
    arenaArchetypeId: 'labyrinth_threshold_ironpot_camp',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'alluvial_aqueduct_plain',
    causalWorldPos: { x: 145.0, y: 6.5, z: 248.0 },
  },
  enc_v18_04_eclipse_broken_bridge_dullahan_sword_trial: {
    arenaArchetypeId: 'eclipse_broken_bridge_dullahan',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'undead_black_marsh',
    isHostileEncounter: true,
    hostileFactionId: 'undead_sunken_bell_legion',
    grimProfileId: 'undead_crypt_soulfire_miasma',
    causalWorldPos: { x: -315.0, y: 4.9, z: 485.0 },
  },
  enc_v18_05_blizzard_pass_almiraj_snowball_rescue: {
    arenaArchetypeId: 'alpine_blizzard_mammoth_shrine',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'alpine_snow_pass',
    causalWorldPos: { x: -165.0, y: 34.5, z: -925.0 },
  },
  enc_v18_06_owl_peddler_blindbox_bazaar: {
    arenaArchetypeId: 'owl_peddler_blindbox_bazaar',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'alluvial_aqueduct_plain',
    causalWorldPos: { x: 358.0, y: 7.0, z: -38.0 },
  },
  enc_v18_06_owl_peddler_dusty_blindbox_auction: {
    arenaArchetypeId: 'owl_peddler_blindbox_bazaar',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'alluvial_aqueduct_plain',
    causalWorldPos: { x: 358.0, y: 7.0, z: -38.0 },
  },
  enc_v18_07_petrified_gorge_cockatrice_mirror_ambush: {
    arenaArchetypeId: 'petrified_gorge_mirror_duel',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'western_iron_ridge',
    isHostileEncounter: true,
    causalWorldPos: { x: -425.0, y: 8.4, z: 75.0 },
  },
  enc_v18_08_midnight_fen_mandrake_quartet_choir: {
    arenaArchetypeId: 'shrine_spring_grotto',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'undead_black_marsh',
    causalWorldPos: { x: -620.0, y: 4.8, z: 590.0 },
  },
  enc_v18_09_orc_forager_grum_spice_truce_trade: {
    arenaArchetypeId: 'labyrinth_threshold_ironpot_camp',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'western_iron_ridge',
    causalWorldPos: { x: -465.0, y: 8.1, z: -85.0 },
  },
  enc_v18_10_spring_sakura_dryad_forest_tea_party: {
    arenaArchetypeId: 'spring_sakura_dryad_teahouse',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'eastern_sacred_grove',
    causalWorldPos: { x: 645.0, y: 7.4, z: 420.0 },
  },
  enc_v18_11_mana_aurora_hexagram_hoshino_resonance: {
    arenaArchetypeId: 'mana_aurora_hexagram_astrolabe',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'fault_plateau_meadow',
    causalWorldPos: { x: -610.0, y: 27.5, z: -420.0 },
  },
  enc_v18_12_fallen_sky_island_roast_meat_dragon_tablet: {
    arenaArchetypeId: 'scorched_dragon_impact_crater',
    bossBodyScaleClass: 'large_elite',
    terrainCausalDomain: 'fault_plateau_meadow',
    causalWorldPos: { x: -890.0, y: 28.8, z: -610.0 },
  },
  enc_isekai_33: {
    arenaArchetypeId: 'slime_aqueduct_sluice_gate',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'alluvial_aqueduct_plain',
    causalWorldPos: { x: 485.0, y: 6.2, z: 185.0 },
  },
  enc_isekai_34: {
    arenaArchetypeId: 'labyrinth_threshold_ironpot_camp',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'mountain_ore_quarry',
    causalWorldPos: { x: -745.0, y: 11.4, z: 225.0 },
  },
  enc_isekai_35: {
    arenaArchetypeId: 'spring_sakura_dryad_teahouse',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'inland_lakeside_shoal',
    causalWorldPos: { x: 735.0, y: 5.8, z: -485.0 },
  },
  enc_isekai_36: {
    arenaArchetypeId: 'owl_peddler_blindbox_bazaar',
    bossBodyScaleClass: 'humanoid_party',
    terrainCausalDomain: 'caravan_highway_throat',
    causalWorldPos: { x: -145.0, y: 6.6, z: -445.0 },
  },
});

function hashArena3(x, y, z, seed = 0) {
  let h = (
    Math.imul(x | 0, 73856093) ^
    Math.imul(y | 0, 19349663) ^
    Math.imul(z | 0, 83492791) ^
    Math.imul(seed | 0, 374761393)
  ) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function sampleArenaStone(vx, vy, vz, palette, mortarHex, seed = 0) {
  const cy = vy >> 1;
  const stag = (cy & 1) * 2;
  const bx = (vx + stag) >> 1;
  const bz = (vz + stag) >> 1;
  if ((vy & 1) === 0 && ((vx + stag) & 3) === 0 && (hashArena3(bx, cy, bz, seed) & 3) === 0) {
    return mortarHex;
  }
  return palette[hashArena3(bx, cy, bz, seed) % palette.length];
}

const WORLD_ARENA_MODULE_CACHE = new Map();

function buildCachedArenaSubModuleMesh(cacheKey, voxelSize, originOffset, mats, buildVolumeFn) {
  let cached = WORLD_ARENA_MODULE_CACHE.get(cacheKey);
  if (!cached) {
    const vol = buildVolumeFn();
    const built = buildGreedyVoxelGeometry(vol, voxelSize, originOffset);
    if (built.geometry) built.geometry.computeBoundingBox();
    if (built.emissiveGeometry) built.emissiveGeometry.computeBoundingBox();
    cached = {
      solidGeometry: built.geometry,
      emissiveGeometry: built.emissiveGeometry,
      stats: built.stats || { solidQuads: 0, emissiveQuads: 0 },
    };
    WORLD_ARENA_MODULE_CACHE.set(cacheKey, cached);
  }

  const sub = new THREE.Group();
  if (cached.solidGeometry && cached.solidGeometry.attributes?.position?.count > 0) {
    const solid = new THREE.Mesh(cached.solidGeometry, mats.pbrMaterial);
    solid.name = 'arena_voxel_solid';
    solid.castShadow = true;
    solid.receiveShadow = true;
    sub.add(solid);
  }
  if (cached.emissiveGeometry && cached.emissiveGeometry.attributes?.position?.count > 0) {
    const em = new THREE.Mesh(cached.emissiveGeometry, mats.emissiveMaterial);
    em.name = 'arena_voxel_emissive';
    em.castShadow = false;
    em.receiveShadow = false;
    sub.add(em);
  }
  sub.userData.voxelStats = cached.stats;
  return sub;
}

/**
 * Polymorphic Base Class for all 12 Outdoor Encounter & World-Boss Battleground Archetypes.
 * Encapsulates:
 *  1) Sub-grade leveling foundation skirt + walkable combat floor (`y = -foundationSkirtDepthM .. 0`)
 *  2) Outer architectural / geological perimeter enclosure ring
 *  3) Mid-ring tactical cover & elevated vantage platforms (leaving inner boss pit 100% unobstructed)
 *  4) Modular multi-scale Fortress Mechanisms (`compact / standard / monumental`)
 *  5) Central 0.045m interactive encounter core & rotating 3D rune ring
 *  6) Adaptive Boss-scale footprint & spatial anti-clipping radius calculation
 */
export class WorldArenaArchetypeBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super({
      id: config.id,
      name: config.nameZh || config.name || config.id,
      nameEn: config.nameEn || config.id,
      tags: config.tags || ['world_arena'],
      icon: config.icon || 'icon_sword',
      lore: config.loreZh || config.lore || '',
    });

    this.nameZh = this.name;
    this.arenaTier = WORLD_ARENA_TIER_SPECS[config.arenaTier] ? config.arenaTier : 'skirmish';
    this.tierSpec = WORLD_ARENA_TIER_SPECS[this.arenaTier];
    this.defaultRadiusM = Number(config.defaultRadiusM ?? 12.0);
    this.innerClearRatio = Number(config.innerClearRatio ?? 0.58);
    this.defaultBeaconArchetype = config.defaultBeaconArchetype || 'amber_round_table_scales';
    this.preferredMechanismIds = Array.isArray(config.preferredMechanismIds)
      ? [...config.preferredMechanismIds]
      : ['mech_warhorn_signal_brazier'];
    this.terrainCausalDomain = config.terrainCausalDomain || 'continental_wilds';
    this.defaultHostileFactionId = config.defaultHostileFactionId || null;
    this.defaultGrimProfileId = config.defaultGrimProfileId || null;
    this.mechanismCount = Number(
      config.mechanismCount ??
        (this.arenaTier === 'colossal_world_boss' ? 4 : this.arenaTier === 'elite_stronghold' ? 3 : 1)
    );
    this.palette = {
      skirtStone: [0x58534c, 0x47433d, 0x69635b],
      floorPrimary: [0x787062, 0x6c6558, 0x847c6d],
      floorSecondary: [0x5c554a, 0x4f4940],
      rimStone: [0x857e72, 0x70695e, 0x968e80],
      mortar: 0x322e29,
      timber: [0x6e4728, 0x59381f, 0x825532],
      metal: 0x333b47,
      accentEmissive: 0xf59e0b,
      hasFloorCracksEmissive: false,
      ...(config.palette || {}),
    };
  }

  /**
   * Dynamically resolves outer radius, diameter, unobstructed inner Boss pit radius,
   * and leveling foundation skirt depth based on Boss body scale & encounter threat level.
   */
  resolveAdaptiveMetrics(options = {}) {
    if (options.requiresFlyingMount) {
      const skyR = 11.5;
      return {
        arenaTier: 'skirmish',
        outerRadiusM: skyR,
        diameterM: skyR * 2,
        innerClearRadiusM: 6.8,
        innerClearDiameterM: 13.6,
        foundationSkirtDepthM: 1.45,
        outwardTransitionApronM: 0,
        totalFootprintRadiusM: skyR,
        requiresFlyingMount: true,
        floorVoxelSizeM: 0.30,
        mechanismVariant: 'compact',
        bossBodyScaleClass: 'humanoid_party',
        recommendedCameraMaxDistM: 45,
      };
    }

    const bossClassKey =
      options.bossBodyScaleClass ||
      (this.arenaTier === 'colossal_world_boss'
        ? 'colossal_titan'
        : this.arenaTier === 'elite_stronghold'
          ? 'large_elite'
          : 'humanoid_party');
    const bossSpec = BOSS_BODY_SCALE_CLASSES[bossClassKey] || BOSS_BODY_SCALE_CLASSES.humanoid_party;

    let targetR = this.defaultRadiusM * (bossSpec.radiusScale || 1.0);
    if (typeof options.targetDiameterM === 'number' && options.targetDiameterM > 0) {
      targetR = options.targetDiameterM * 0.5;
    } else if (typeof options.targetRadiusM === 'number' && options.targetRadiusM > 0) {
      targetR = options.targetRadiusM;
    }
    targetR = Math.max(targetR, Math.min(this.tierSpec.maxRadiusM, bossSpec.minArenaRadiusM));

    const outerRadiusM = Number(
      Math.max(this.tierSpec.minRadiusM, Math.min(this.tierSpec.maxRadiusM, targetR)).toFixed(2)
    );
    const diameterM = Number((outerRadiusM * 2).toFixed(2));
    const innerClearRadiusM = Number((outerRadiusM * this.innerClearRatio).toFixed(2));
    const innerClearDiameterM = Number((innerClearRadiusM * 2).toFixed(2));

    const foundationSkirtDepthM = Math.max(2.40, Number(this.tierSpec.foundationSkirtDepthM ?? 2.45));
    const outwardTransitionApronM = Math.max(
      8.0,
      Math.min(16.0, Number(options.outwardTransitionApronM ?? this.tierSpec.outwardTransitionApronM ?? 10.0))
    );
    return {
      arenaTier: this.arenaTier,
      outerRadiusM,
      diameterM,
      innerClearRadiusM,
      innerClearDiameterM,
      foundationSkirtDepthM,
      outwardTransitionApronM,
      totalFootprintRadiusM: Number((outerRadiusM + outwardTransitionApronM).toFixed(2)),
      floorVoxelSizeM: this.tierSpec.floorVoxelSizeM,
      mechanismVariant: this.tierSpec.mechanismVariant,
      bossBodyScaleClass: bossSpec.id,
      requiresFlyingMount: false,
      recommendedCameraMaxDistM: bossSpec.recommendedCameraMaxDistM,
    };
  }

  /**
   * Builds the full circular leveling foundation skirt (`y = -skirtDepthM .. 0`)
   * plus ground-flush walkable battle floor (`y = 0`) and stepped outer perimeter podium ring.
   */
  buildLevelingFoundationAndFloor(metrics, mats, seedInt = 0) {
    const vs = metrics.floorVoxelSizeM;
    const outerR = metrics.outerRadiusM;
    const innerR = metrics.innerClearRadiusM;
    const skirtVoxels = Math.max(3, Math.ceil(metrics.foundationSkirtDepthM / vs));
    const rimRiseVoxels = this.arenaTier === 'colossal_world_boss' ? 3 : 2;
    const halfGrid = Math.ceil(outerR / vs) + 1;
    const sx = halfGrid * 2;
    const sz = halfGrid * 2;
    const sy = skirtVoxels + 1 + rimRiseVoxels;
    const groundY = skirtVoxels;

    const cacheKey = `arena_plinth_v14::${this.id}::r${outerR}::ir${innerR}`;
    const originOffset = {
      x: -halfGrid * vs,
      y: -(groundY + 0.85) * vs,
      z: -halfGrid * vs,
    };

    return buildCachedArenaSubModuleMesh(cacheKey, vs, originOffset, mats, () => {
      const vol = new MicroVoxelVolume(sx, sy, sz);
      const cx = halfGrid;
      const cz = halfGrid;
      const pal = this.palette;

      for (let z = 0; z < sz; z++) {
        const dzM = (z + 0.5 - cz) * vs;
        for (let x = 0; x < sx; x++) {
          const dxM = (x + 0.5 - cx) * vs;
          const distM = Math.hypot(dxM, dzM);
          const rimAngle = Math.atan2(dzM, dxM);
          const organicOuterR =
            outerR - 0.35 + 0.35 * Math.sin(rimAngle * 7.0 + seedInt * 0.13) * Math.cos(rimAngle * 5.0 - seedInt * 0.07);
          if (distM > organicOuterR) continue;

          // 1) Sub-grade leveling quarry/strata skirt (y = 0 .. groundY - 1)
          for (let y = 0; y < groundY; y++) {
            const col = sampleArenaStone(x, y, z, pal.skirtStone, pal.mortar, seedInt);
            vol.set(x, y, z, col, MAT_MATTE);
          }

          // 2) Walkable ground-flush battleground floor at y = groundY
          const angle = Math.atan2(dzM, dxM);
          const isInnerRingBorder = Math.abs(distM - innerR) <= vs * 1.15;
          const isConcentricBand =
            distM < innerR && Math.abs((distM % 6.5) - 3.25) < vs * 0.52 && ((x + z) & 1) === 0;

          if (pal.hasFloorCracksEmissive && distM < innerR * 0.96 && distM > 2.6) {
            const crackWave = Math.abs(Math.sin(angle * 5.0 + distM * 0.24));
            const radialCrack = crackWave < 0.085 && (hashArena3(x, 0, z, seedInt) % 3 !== 0);
            if (radialCrack) {
              vol.set(x, groundY, z, pal.accentEmissive, MAT_EMISSIVE);
            } else {
              const fCol = sampleArenaStone(x, groundY, z, pal.floorPrimary, pal.mortar, seedInt + 11);
              vol.set(x, groundY, z, fCol, MAT_MATTE);
            }
          } else if (isInnerRingBorder) {
            vol.set(x, groundY, z, pal.rimStone[0], MAT_MATTE);
          } else {
            const fPal = isConcentricBand ? pal.floorSecondary : pal.floorPrimary;
            const fCol = sampleArenaStone(x, groundY, z, fPal, pal.mortar, seedInt + 5);
            vol.set(x, groundY, z, fCol, MAT_MATTE);
          }

          // 3) Stepped outer podium curb terrace outside innerClearRadiusM (leaving 4 cardinal gate breaches)
          const inCardinalGate =
            (Math.abs(dxM) < 4.2 || Math.abs(dzM) < 4.2) && this.arenaTier !== 'colossal_world_boss'
              ? true
              : Math.abs(dxM) < 5.5 && dzM > innerR * 0.5;

          if (distM >= innerR + 1.2 && !inCardinalGate) {
            const rimT = (distM - innerR) / Math.max(1.0, outerR - innerR);
            const steps = Math.min(rimRiseVoxels, 1 + Math.floor(rimT * rimRiseVoxels));
            for (let s = 1; s <= steps; s++) {
              const rCol = sampleArenaStone(x, groundY + s, z, pal.rimStone, pal.mortar, seedInt + 23);
              vol.set(x, groundY + s, z, rCol, MAT_MATTE);
            }
          }
        }
      }
      return vol;
    });
  }

  /**
   * Resolves domain-matched gravel, wagon-rut compacted earth, or corrupted/mossy scree palette
   * for the 8m ~ 16m outward transition apron so the arena merges seamlessly into 0.25m terrain.
   */
  resolveOutwardTransitionProfile() {
    const dom = String(this.terrainCausalDomain || '');
    const id = String(this.id || '');
    const isCorruptedDark =
      Boolean(this.defaultHostileFactionId === 'cinder_crown_cabal' || this.defaultHostileFactionId === 'undead_sunken_bell_legion') ||
      dom.includes('volcanic') ||
      dom.includes('undead') ||
      id.includes('abyssal') ||
      id.includes('dragon');
    const isWagonEarth =
      dom.includes('highway') ||
      dom.includes('plateau') ||
      dom.includes('aqueduct') ||
      id.includes('campfire') ||
      id.includes('pavilion') ||
      id.includes('palisade') ||
      id.includes('trench') ||
      id.includes('yurt');

    if (isCorruptedDark) {
      return {
        styleId: 'corrupted_ash_and_mossy_scree',
        earthPalette: [0x383436, 0x2c292b, 0x453e3d, 0x37423a],
        gravelPalette: this.palette.skirtStone || [0x2e2a30, 0x221f24],
        cobblePalette: this.palette.floorPrimary || [0x3b353d, 0x2d2830],
      };
    }
    if (isWagonEarth) {
      return {
        styleId: 'wagon_rut_compacted_earth_and_gravel',
        earthPalette: [0x786a56, 0x695c4a, 0x857660, 0x5d5345],
        gravelPalette: [0x827768, 0x6e6558, 0x918575],
        cobblePalette: this.palette.floorPrimary || [0x7c6e58, 0x6f624e],
      };
    }
    return {
      styleId: 'mossy_scree_and_weathered_talus',
      earthPalette: [0x636b54, 0x575f4a, 0x706c5d, 0x525949],
      gravelPalette: this.palette.skirtStone || [0x5e635c, 0x4d524c],
      cobblePalette: this.palette.floorPrimary || [0x757c74, 0x666d66],
    };
  }

  /**
   * Builds a grounded (-2.4m sub-grade root skirt) 8m ~ 16m outward dithered transition apron
   * of scattered gravel, wagon-rut compacted earth, and mossy/corrupted scree outside outerRadiusM,
   * eliminating floating perimeter lips and razor-sharp circular grass cut-offs on uneven terrain.
   */
  buildOutwardTerrainTransitionApron(metrics, mats, seedInt = 0) {
    const apronM = Number(metrics.outwardTransitionApronM || 0);
    if (metrics.requiresFlyingMount || apronM <= 0.5) {
      const empty = new THREE.Group();
      empty.name = 'arena_outward_transition_apron';
      return empty;
    }

    const vs =
      this.arenaTier === 'colossal_world_boss'
        ? 0.85
        : this.arenaTier === 'elite_stronghold'
          ? 0.65
          : 0.45;
    const outerR = metrics.outerRadiusM;
    const maxR = outerR + apronM;
    const skirtVoxels = Math.max(4, Math.ceil(metrics.foundationSkirtDepthM / vs));
    const halfGrid = Math.ceil(maxR / vs) + 1;
    const sx = halfGrid * 2;
    const sz = halfGrid * 2;
    const sy = skirtVoxels + 2;
    const groundY = skirtVoxels;
    const profile = this.resolveOutwardTransitionProfile();
    const mortar = this.palette.mortar ?? 0x322e29;

    const cacheKey = `arena_apron_v16::${this.id}::r${outerR}::ap${apronM}`;
    const originOffset = {
      x: -halfGrid * vs,
      y: -(groundY + 0.88) * vs,
      z: -halfGrid * vs,
    };

    const apronGroup = buildCachedArenaSubModuleMesh(cacheKey, vs, originOffset, mats, () => {
      const vol = new MicroVoxelVolume(sx, sy, sz);
      const cx = halfGrid;
      const cz = halfGrid;

      for (let z = 0; z < sz; z++) {
        const dzM = (z + 0.5 - cz) * vs;
        for (let x = 0; x < sx; x++) {
          const dxM = (x + 0.5 - cx) * vs;
          const distM = Math.hypot(dxM, dzM);
          if (distM < outerR - vs * 1.6 || distM > maxR) continue;

          const angle = Math.atan2(dzM, dxM);
          const normT = Math.max(0, (distM - outerR) / apronM);
          // Multi-lobe organic outer feathering + 4 cardinal wagon/approach trail extensions
          const lobeWave =
            0.74 +
            0.15 * Math.sin(angle * 5.0 + 0.7) +
            0.11 * Math.cos(angle * 9.0 - 1.1);
          const inApproachTrail =
            Math.abs(Math.sin(angle * 2.0)) < 0.22 ||
            Math.abs(dxM) < 3.4 ||
            Math.abs(dzM) < 3.4;
          const effectiveLimit = inApproachTrail ? Math.min(1.0, lobeWave + 0.20) : lobeWave;
          if (normT > effectiveLimit) continue;

          const localT = normT / Math.max(0.15, effectiveLimit);
          // Clustered 2x2 blotch hash for natural gravel/earth clumping rather than single-pixel noise
          const patchHash = (hashArena3(x >> 1, 7, z >> 1, seedInt + 41) % 1000) / 1000;
          const fineHash = (hashArena3(x, 13, z, seedInt + 97) % 1000) / 1000;

          if (normT <= 0.24) {
            // Continuous battered inner talus collar with full -2.4m sub-grade root skirt
            const stepDrop = normT > 0.14 ? 1 : 0;
            const topVoxelY = Math.max(1, groundY - stepDrop);
            for (let y = 0; y <= topVoxelY; y++) {
              const pal =
                y === topVoxelY
                  ? (fineHash < 0.45 ? profile.cobblePalette : profile.gravelPalette)
                  : profile.gravelPalette;
              vol.set(x, y, z, sampleArenaStone(x, y, z, pal, mortar, seedInt + 19), MAT_MATTE);
            }
          } else {
            // Organic outward scatter ring (8m ~ 16m): density tapers smoothly to 0% at perimeter
            const keepProb = Math.pow(1.0 - localT, 1.32) * (inApproachTrail ? 1.18 : 0.92);
            if (patchHash > keepProb) continue;

            const topVoxelY = Math.max(1, groundY - 1);
            const rootBottomY = normT < 0.55 ? 0 : Math.max(0, Math.floor(groundY * 0.35));
            for (let y = rootBottomY; y <= topVoxelY; y++) {
              const pal =
                y === topVoxelY
                  ? (inApproachTrail || fineHash < 0.52 ? profile.earthPalette : profile.gravelPalette)
                  : profile.gravelPalette;
              vol.set(x, y, z, sampleArenaStone(x, y, z, pal, mortar, seedInt + 37), MAT_MATTE);
            }
            // Occasional half-buried weathered anchor cobble near inner-mid scatter zone
            if (normT < 0.46 && fineHash < 0.09) {
              vol.set(
                x,
                groundY,
                z,
                profile.cobblePalette[hashArena3(x, 1, z, seedInt) % profile.cobblePalette.length],
                MAT_MATTE
              );
            }
          }
        }
      }
      return vol;
    });

    apronGroup.name = 'arena_outward_transition_apron';
    apronGroup.userData.transitionApronStyle = profile.styleId;
    apronGroup.userData.outwardTransitionApronM = apronM;
    return apronGroup;
  }

  // Overridden by all 12 subclasses
  buildOuterPerimeterEnclosure(_metrics, _mats, _rng) {
    return new THREE.Group();
  }

  // Overridden or shared tactical mid-ring cover outside innerClearRadiusM
  buildTacticalCoverAndPlatforms(metrics, mats, rng) {
    const coverGroup = new THREE.Group();
    coverGroup.name = 'arena_tactical_cover';
    const vs = 0.22;
    const count =
      this.arenaTier === 'colossal_world_boss' ? 8 : this.arenaTier === 'elite_stronghold' ? 6 : 4;
    const coverRingR = metrics.innerClearRadiusM + (this.arenaTier === 'colossal_world_boss' ? 2.6 : 1.4);
    if (coverRingR >= metrics.outerRadiusM - 1.5) return coverGroup;

    const pal = this.palette;
    const coverProtoKey = `arena_cover_v14::${this.id}`;

    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.PI / count;
      // Keep cardinal approach lanes open
      if (Math.abs(Math.cos(ang)) > 0.94 || Math.abs(Math.sin(ang)) > 0.94) continue;
      const mesh = buildCachedArenaSubModuleMesh(
        `${coverProtoKey}::v${i & 1}`,
        vs,
        { x: -7 * vs, y: -3 * vs, z: -4 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(14, 13, 8);
          // Sub-grade anchor + low tactical parapet cover block / ruined pillar drum
          vol.box(1, 0, 1, 12, 5, 6, (x, y, z) => sampleArenaStone(x, y, z, pal.rimStone, pal.mortar, i), MAT_MATTE);
          vol.box(2, 6, 2, 5, 10, 5, (x, y, z) => sampleArenaStone(x, y, z, pal.rimStone, pal.mortar, i + 3), MAT_MATTE);
          vol.box(8, 6, 2, 11, 8, 5, (x, y, z) => sampleArenaStone(x, y, z, pal.skirtStone, pal.mortar, i + 7), MAT_MATTE);
          if ((i & 1) === 0) {
            vol.set(3, 11, 3, pal.accentEmissive, MAT_EMISSIVE);
          }
          return vol;
        }
      );
      mesh.position.set(Math.cos(ang) * coverRingR, 0, Math.sin(ang) * coverRingR);
      mesh.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang)) + (rng.next() - 0.5) * 0.12;
      coverGroup.add(mesh);
    }
    return coverGroup;
  }

  /**
   * Builds atmospheric 3D grimdark hostile-faction markers (smoldering ember/soulfire cressets
   * & tattered dark faction war-pennants) around hostile strongholds for oppressive visual mood.
   */
  buildGrimAtmosphereMarkers3D(metrics, mats, grimProfile) {
    if (!grimProfile) return null;
    const grimGroup = new THREE.Group();
    grimGroup.name = `arena_grim_atmosphere_${grimProfile.profileId}`;
    const vs = 0.18;
    const ringR = metrics.outerRadiusM - 1.15;
    const totemCount = this.arenaTier === 'colossal_world_boss' ? 8 : 4;

    for (let i = 0; i < totemCount; i++) {
      const ang = (i / totemCount) * Math.PI * 2 + Math.PI * 0.125;
      const marker = buildCachedArenaSubModuleMesh(
        `arena_grim_totem_v15::${grimProfile.profileId}::${i & 1}`,
        vs,
        { x: -4 * vs, y: -3 * vs, z: -4 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(9, 28, 9);
          // Sub-grade iron-spiked stone plinth
          vol.box(2, 0, 2, 6, 5, 6, grimProfile.totemStoneHex || 0x1a1516, MAT_MATTE);
          // Scorched iron pike & tattered dark faction banner cloth
          vol.box(4, 5, 4, 4, 24, 4, 0x262b33, MAT_METAL);
          for (let y = 13; y <= 22; y++) {
            const tear = (y + i) % 3 === 0 ? 6 : 7;
            vol.box(5, y, 4, tear, y, 4, grimProfile.bannerClothHex || 0x24090d, MAT_MATTE);
          }
          // Hanging iron ember/soulfire cresset basket
          vol.box(2, 19, 3, 3, 21, 5, 0x1e242b, MAT_METAL);
          vol.box(
            2,
            21,
            4,
            3,
            24,
            4,
            (i & 1) === 0 ? grimProfile.primaryFlameHex : grimProfile.secondaryColdFireHex,
            MAT_EMISSIVE
          );
          return vol;
        }
      );
      marker.position.set(Math.cos(ang) * ringR, 0, Math.sin(ang) * ringR);
      marker.rotation.y = -ang;
      grimGroup.add(marker);
    }
    grimGroup.userData.grimAtmosphereProfile = grimProfile;
    return grimGroup;
  }

    /**
   * Mounts multi-scale interactive 3D mechanisms from `DungeonFortressMechanisms.js`.
   */
  attachFortressMechanisms(metrics, sharedMats, seedStr) {
    const mechGroup = new THREE.Group();
    mechGroup.name = 'arena_fortress_mechanisms';
    const animatedMechanisms = [];

    const layout = assembleBattlefieldMechanismLayout({
      seed: `${this.id}::${seedStr}`,
      arenaTier: metrics.arenaTier,
      scaleVariant: metrics.mechanismVariant,
      preferredMechanismIds: this.preferredMechanismIds,
      count: this.mechanismCount,
      innerClearRadiusM: metrics.innerClearRadiusM + 1.8,
      outerRadiusM: metrics.outerRadiusM - 1.5,
      startAngleRad: Math.PI * 0.25,
    });

    for (const slot of layout) {
      const mGroup = buildFortressMechanism3D(slot.mechanismId, {
        scaleVariant: slot.scaleVariant,
        seedVariant: slot.slotIndex,
        position: slot.localPos,
        rotationY: slot.rotationY,
        phaseOffset: slot.slotIndex * 1.1,
        sharedMats,
      });
      mechGroup.add(mGroup);
      animatedMechanisms.push(mGroup);
    }

    return { mechGroup, layout, animatedMechanisms };
  }

  /**
   * Builds the complete multi-layer 3D world arena Group with cached voxel geometries,
   * animated central 0.045m rune beacon, and interactive fortress mechanisms.
   */
  build3DGroup(options = {}) {
    const encounter = options.encounter || null;
    const mats = resolveEncounterVoxelMaterials(options.sharedMats);
    const metrics = this.resolveAdaptiveMetrics({
      ...options,
      requiresFlyingMount: Boolean(options.requiresFlyingMount ?? encounter?.requiresFlyingMount),
      bossBodyScaleClass: options.bossBodyScaleClass || encounter?.bossBodyScaleClass,
    });
    const seedStr = String(options.seed || encounter?.id || this.id);
    const rng = new EncounterSeededRNG(`arena_v14::${this.id}::${seedStr}`);
    const seedInt = rng.int(1, 99999);

    const root = new THREE.Group();
    const encId = encounter?.id || options.encounterId || this.id;
    root.name = `WorldArena_${this.constructor.name}_${encId}`;

    // 1. Leveling Skirt Foundation (-2.4m+), Walkable Battleground Floor & 8m~16m Outward Scatter Transition Apron
    const plinthMesh = this.buildLevelingFoundationAndFloor(metrics, mats, seedInt);
    plinthMesh.name = 'arena_foundation_and_floor';
    root.add(plinthMesh);

    const transitionApronGroup = this.buildOutwardTerrainTransitionApron(metrics, mats, seedInt);
    root.add(transitionApronGroup);

    // 2. Outer Architectural / Geological Enclosure Ring
    const perimeterGroup = this.buildOuterPerimeterEnclosure(metrics, mats, rng);
    perimeterGroup.name = 'arena_outer_perimeter';
    root.add(perimeterGroup);

    // 3. Tactical Mid-Ring Cover & High-Ground Platforms
    const coverGroup = this.buildTacticalCoverAndPlatforms(metrics, mats, rng);
    root.add(coverGroup);

    // 4. Modular Fortress Mechanisms (Compact / Standard / Monumental)
    const { mechGroup, layout, animatedMechanisms } = this.attachFortressMechanisms(
      metrics,
      options.sharedMats,
      seedStr
    );
    root.add(mechGroup);

    // 5. Central 0.045m High-Precision Interactive Encounter Core & Rotating Rune Ring
    const beaconKey =
      encounter?.beaconArchetype ||
      options.beaconArchetype ||
      ENCOUNTER_CATEGORIES[encounter?.category]?.defaultBeaconArchetype ||
      this.defaultBeaconArchetype;
    const coreBeacon = buildCentralFocalBeacon3D(beaconKey, encounter, mats);
    coreBeacon.name = 'arena_central_focal_beacon';
    root.add(coreBeacon);

    const resolvedHostileFactionId =
      options.hostileFactionId || encounter?.hostileFactionId || this.defaultHostileFactionId || null;
    const resolvedGrimProfile =
      options.grimAtmosphereProfile ||
      encounter?.grimAtmosphereProfile ||
      (this.defaultGrimProfileId ? GRIM_ATMOSPHERE_PROFILES[this.defaultGrimProfileId] : null) ||
      (resolvedHostileFactionId && HOSTILE_FACTIONS_CATALOG[resolvedHostileFactionId]
        ? GRIM_ATMOSPHERE_PROFILES[HOSTILE_FACTIONS_CATALOG[resolvedHostileFactionId].defaultGrimProfileId]
        : null);
    const grimMarkers = this.buildGrimAtmosphereMarkers3D(metrics, mats, resolvedGrimProfile);
    if (grimMarkers) {
      root.add(grimMarkers);
    }

    const runeRingGroup = coreBeacon.userData.runeRing;

    // Aggregate quad statistics
    let totalSolidQuads = 0;
    let totalEmissiveQuads = 0;
    root.traverse((node) => {
      if (node.userData?.voxelStats && node !== root) {
        totalSolidQuads += node.userData.voxelStats.solidQuads || 0;
        totalEmissiveQuads += node.userData.voxelStats.emissiveQuads || 0;
      }
    });

    const rawPos = options.position || encounter?.worldPos || { x: 54.0, y: 6.2, z: 34.0 };
    const resolvedMacroWorld =
      options.macroWorld || options.macroGraph || resolveSharedEncounterMacroWorld(_calibratedForSeed || 'cinder-crown-sword-coast');
    const safePos = options.skipSpatialSanitize
      ? rawPos
      : sanitizeEncounterBeaconWorldPos(rawPos, encounter?.id || options.encounterId || '', {
          arenaTier: metrics.arenaTier,
          outerRadiusM: metrics.outerRadiusM,
          requiresFlyingMount: Boolean(options.requiresFlyingMount ?? encounter?.requiresFlyingMount),
          terrainCausalDomain: options.terrainCausalDomain || encounter?.terrainCausalDomain || this.terrainCausalDomain,
          macroWorld: resolvedMacroWorld,
        });

    root.position.set(Number(safePos.x || 0), Number(safePos.y || 0), Number(safePos.z || 0));
    if (typeof options.rotationY === 'number') {
      root.rotation.y = options.rotationY;
    }

    const updateArena = (dt = 1 / 60, elapsedOverride = null) => {
      if (typeof coreBeacon.update === 'function') {
        coreBeacon.update(dt, elapsedOverride);
      }
      for (let i = 0; i < animatedMechanisms.length; i++) {
        animatedMechanisms[i].update?.(dt);
      }
      return runeRingGroup ? runeRingGroup.rotation.y : 0;
    };

    const approxTopY =
      this.arenaTier === 'colossal_world_boss'
        ? 22.5
        : this.arenaTier === 'elite_stronghold'
          ? 12.5
          : 6.8;

    root.userData = {
      interactable: true,
      interactableType: 'log_horizon_encounter_beacon',
      systemId: 'LogHorizonEncountersAndWorldEvents',
      encounterId: encounter?.id || options.encounterId || null,
      category: encounter?.category || options.category || null,
      arenaArchetypeId: this.id,
      arenaClassName: this.constructor.name,
      arenaNameZh: this.nameZh,
      terrainCausalDomain: encounter?.terrainCausalDomain || this.terrainCausalDomain,
      isHostileEncounter: Boolean(encounter?.isHostileEncounter || resolvedHostileFactionId),
      hostileFactionId: resolvedHostileFactionId,
      hostileFactionNameZh: resolvedHostileFactionId
        ? HOSTILE_FACTIONS_CATALOG[resolvedHostileFactionId]?.nameZh ||
          CANONICAL_FACTION_RELATIONS[resolvedHostileFactionId]?.nameZh ||
          resolvedHostileFactionId
        : null,
      grimAtmosphereProfile: resolvedGrimProfile || null,
      arenaTier: metrics.arenaTier,
      bossBodyScaleClass: metrics.bossBodyScaleClass,
      outerRadiusM: metrics.outerRadiusM,
      diameterM: metrics.diameterM,
      innerClearRadiusM: metrics.innerClearRadiusM,
      innerClearDiameterM: metrics.innerClearDiameterM,
      foundationSkirtDepthM: metrics.foundationSkirtDepthM,
      outwardTransitionApronM: metrics.outwardTransitionApronM,
      totalFootprintRadiusM: metrics.totalFootprintRadiusM,
      hasOutwardTransitionApron: !metrics.requiresFlyingMount && metrics.outwardTransitionApronM >= 8.0,
      transitionApronStyle: transitionApronGroup.userData?.transitionApronStyle || null,
      neutralFactionId: encounter?.neutralFactionId || options.neutralFactionId || null,
      hostileSubdividedUnitIds: encounter?.hostileSubdividedUnitIds || null,
      recommendedCameraMaxDistM: metrics.recommendedCameraMaxDistM,
      mountedMechanisms: layout,
      beaconArchetype: beaconKey,
      beaconLabelZh: coreBeacon.userData.beaconLabelZh,
      titleZh: encounter?.titleZh || this.nameZh,
      subtitleZh: encounter?.subtitleZh || this.lore,
      summaryZh: encounter?.summaryZh || encounter?.subtitleZh || this.nameZh,
      promptZh: encounter ? `踏入${this.nameZh}触发：${encounter.titleZh}` : `勘探${this.nameZh}`,
      requiresFlyingMount: Boolean(options.requiresFlyingMount ?? encounter?.requiresFlyingMount),
      isWorldRaidAnomaly: Boolean(encounter?.isWorldRaidAnomaly),
      isColossalWorldBoss: Boolean(encounter?.isColossalWorldBoss || metrics.arenaTier === 'colossal_world_boss'),
      groundFlushCobbleSteps: true,
      hasLevelingFoundationSkirt: true,
      floatingEmblem: runeRingGroup,
      runeRing: runeRingGroup,
      update: updateArena,
      voxelSize: ENCOUNTER_VOXEL_SIZE,
      voxelStats: {
        solidQuads: totalSolidQuads,
        emissiveQuads: totalEmissiveQuads,
        ringQuads: coreBeacon.userData.voxelStats?.ringQuads || 0,
      },
      dimensionsMeters: {
        width: metrics.diameterM,
        height: approxTopY,
        depth: metrics.diameterM,
      },
      hotspots: [
        {
          id: 'encounter_stage_center',
          labelZh: encounter?.titleZh || this.nameZh,
          localOffset: { x: 0, y: 1.25, z: 0.35 },
        },
      ],
    };

    root.update = updateArena;
    return root;
  }
}

/* --------------------------------------------------------------------------
 * 12 Concrete Polymorphic 3D World Arena Subclasses
 * ------------------------------------------------------------------------ */

/**
 * 1) WayfarerCampfireRingArena — 旅人篝火马车宿营圈 (Skirmish, Radius 12m, Diameter 24m)
 */
export class WayfarerCampfireRingArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'wayfarer_campfire_ring',
      nameZh: '旅人篝火马车宿营圈',
      nameEn: 'Wayfarer Caravan Campfire Ring Arena',
      arenaTier: 'skirmish',
      defaultRadiusM: 12.0,
      innerClearRatio: 0.60,
      defaultBeaconArchetype: 'distress_caravan_campfire',
      preferredMechanismIds: ['mech_nomad_wind_prayer_wheel', 'mech_warhorn_signal_brazier'],
      mechanismCount: 2,
      loreZh: '由两辆带篷行商马车、橡木原木长凳、拒马木桩与石砌宿营地基围合的野外行旅营圈。',
      palette: {
        skirtStone: [0x5e5548, 0x4c4439, 0x6f6556],
        floorPrimary: [0x7c6e58, 0x6f624e, 0x8a7b63],
        floorSecondary: [0x635847, 0x574d3e],
        rimStone: [0x847a6b, 0x70675a],
        accentEmissive: 0xf97316,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.20;
    const wagonR = metrics.outerRadiusM - 2.4;

    // Twin covered merchant wagons parked along NW & NE camp perimeter
    for (let w = 0; w < 2; w++) {
      const ang = w === 0 ? -Math.PI * 0.72 : -Math.PI * 0.28;
      const wagon = buildCachedArenaSubModuleMesh(
        `arena_mod_caravan_wagon_v14_${w}`,
        vs,
        { x: -12 * vs, y: -3 * vs, z: -7 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(24, 24, 14);
          // Sub-grade wheel chocks + stone pad
          vol.box(2, 0, 2, 21, 3, 11, 0x5c5347, MAT_MATTE);
          // Four spoked iron-rimmed wagon wheels
          for (const [wx, wz] of [[5, 2], [18, 2], [5, 11], [18, 11]]) {
            vol.box(wx - 2, 3, wz, wx + 2, 8, wz, 0x4a2f1a, MAT_MATTE);
            vol.set(wx, 5, wz, 0x94a3b8, MAT_METAL);
          }
          // Seasoned oak wagon bed & sideboards
          vol.box(2, 7, 3, 21, 11, 10, (x, _y, z) => (((x + z) & 1) ? 0x6e4728 : 0x5c3a20), MAT_MATTE);
          // Ribbed linen canvas canopy arch
          for (let x = 3; x <= 20; x++) {
            for (let z = 3; z <= 10; z++) {
              const archH = Math.round(Math.sin(((z - 3) / 7) * Math.PI) * 7);
              const col = x % 4 === 0 ? 0xd6cbb5 : 0xeae0cc;
              vol.box(x, 12, z, x, 13 + archH, z, col, MAT_MATTE);
            }
          }
          // Warm brass tailgate lantern
          vol.set(22, 11, 6, 0xffb703, MAT_EMISSIVE);
          return vol;
        }
      );
      wagon.position.set(Math.cos(ang) * wagonR, 0, Math.sin(ang) * wagonR);
      wagon.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang)) + Math.PI * 0.5;
      g.add(wagon);
    }

    // Perimeter camp lantern posts & supply barrel stacks
    for (let i = 0; i < 5; i++) {
      const ang = Math.PI * 0.15 + (i / 4) * Math.PI * 0.7;
      const post = buildCachedArenaSubModuleMesh(
        'arena_mod_camp_lantern_post_v14',
        vs,
        { x: -3 * vs, y: -3 * vs, z: -3 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(7, 22, 7);
          vol.box(1, 0, 1, 5, 4, 5, 0x645c50, MAT_MATTE);
          vol.box(3, 4, 3, 3, 19, 3, 0x4a2f1a, MAT_MATTE);
          vol.box(3, 19, 3, 5, 19, 3, 0x334155, MAT_METAL);
          vol.box(5, 16, 2, 6, 18, 4, 0xffb84d, MAT_EMISSIVE);
          return vol;
        }
      );
      post.position.set(Math.cos(ang) * (metrics.outerRadiusM - 1.8), 0, Math.sin(ang) * (metrics.outerRadiusM - 1.8));
      post.rotation.y = -ang;
      g.add(post);
    }
    return g;
  }
}

/**
 * 2) MerchantCrossroadPavilionArena — 行商十字路石砌凉亭与货栈台 (Skirmish, Radius 13.5m, Diameter 27m)
 */
export class MerchantCrossroadPavilionArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'merchant_crossroad_pavilion',
      nameZh: '行商十字路石砌凉亭与货栈台',
      nameEn: 'Merchant Crossroad Stone Pavilion & Cargo Stage Arena',
      arenaTier: 'skirmish',
      defaultRadiusM: 13.5,
      innerClearRatio: 0.58,
      defaultBeaconArchetype: 'amber_round_table_scales',
      preferredMechanismIds: ['mech_astral_sun_mirror_dial'],
      mechanismCount: 1,
      loreZh: '铺设青石十字驿道的商路交汇广场，北立飞檐石柱凉亭，东西分列条石货栈装卸高台与指路界碑。',
      palette: {
        skirtStone: [0x5a606a, 0x484e57, 0x6b727d],
        floorPrimary: [0x828892, 0x737983, 0x9096a0],
        floorSecondary: [0x646a74, 0x575d66],
        rimStone: [0x949aa4, 0x7e848e],
        accentEmissive: 0xfbbf24,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.22;

    // North Stone-Pillared Waystation Pavilion with upturned timber roof
    const pavilion = buildCachedArenaSubModuleMesh(
      'arena_mod_crossroad_pavilion_v14',
      vs,
      { x: -13 * vs, y: -4 * vs, z: -13 * vs },
      mats,
      () => {
        const vol = new MicroVoxelVolume(26, 32, 26);
        vol.box(2, 0, 2, 23, 5, 23, 0x6e747e, MAT_MATTE);
        for (const [px, pz] of [[4, 4], [20, 4], [4, 20], [20, 20]]) {
          vol.box(px, 6, pz, px + 1, 21, pz + 1, 0x8d949e, MAT_MATTE);
        }
        for (let ry = 0; ry < 8; ry++) {
          vol.box(2 + ry, 22 + ry, 2 + ry, 23 - ry, 22 + ry, 23 - ry, ry === 0 ? 0xd4af37 : 0x283240, ry === 0 ? MAT_METAL : MAT_MATTE);
        }
        vol.box(12, 18, 12, 13, 20, 13, 0xffb703, MAT_EMISSIVE);
        return vol;
      }
    );
    pavilion.position.set(0, 0, -(metrics.outerRadiusM - 3.6));
    g.add(pavilion);

    // East & West raised stone cargo platforms with trade crates & barrels
    for (const side of [-1, 1]) {
      const dock = buildCachedArenaSubModuleMesh(
        `arena_mod_cargo_dock_v14_${side > 0 ? 'e' : 'w'}`,
        vs,
        { x: -8 * vs, y: -4 * vs, z: -11 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(16, 18, 22);
          vol.box(1, 0, 1, 14, 6, 20, 0x686e78, MAT_MATTE);
          vol.box(3, 7, 3, 9, 12, 9, 0x7c502b, MAT_MATTE);
          vol.box(3, 9, 3, 9, 9, 9, 0x334155, MAT_METAL);
          vol.cylinder(10, 15, 7, 13, 3.0, 3.0, 0x5c3a20, MAT_MATTE);
          vol.set(12, 14, 4, 0xfbbf24, MAT_EMISSIVE);
          return vol;
        }
      );
      dock.position.set(side * (metrics.outerRadiusM - 2.8), 0, 1.5);
      g.add(dock);
    }
    return g;
  }
}

/**
 * 3) ShrineSpringGrottoArena — 林间古神泉眼石龛庭 (Skirmish, Radius 11.5m, Diameter 23m)
 */
export class ShrineSpringGrottoArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'shrine_spring_grotto',
      nameZh: '林间古神泉眼石龛庭',
      nameEn: 'Sacred Forest Spring Grotto & Stone Niche Arena',
      arenaTier: 'skirmish',
      defaultRadiusM: 11.5,
      innerClearRatio: 0.60,
      defaultBeaconArchetype: 'celestial_monolith_starring',
      preferredMechanismIds: ['mech_apothecary_steam_alembic_tower', 'mech_ancient_elevating_altar'],
      mechanismCount: 1,
      loreZh: '由覆苔石灰岩断崖壁龛、涌流灵泉水池与六座古神石灯笼环抱的静谧试炼圣庭。',
      palette: {
        skirtStone: [0x4c5850, 0x3d4740, 0x5c695f],
        floorPrimary: [0x707d73, 0x626e65, 0x7f8c82],
        floorSecondary: [0x4d6b58, 0x3f5949],
        rimStone: [0x839186, 0x6d7a70],
        accentEmissive: 0x8aa8b5,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.20;

    // North Mossy Limestone Grotto Alcove & Sacred Glowing Spring Fall
    const alcove = buildCachedArenaSubModuleMesh(
      'arena_mod_spring_grotto_alcove_v14',
      vs,
      { x: -16 * vs, y: -4 * vs, z: -9 * vs },
      mats,
      () => {
        const vol = new MicroVoxelVolume(32, 28, 18);
        for (let y = 0; y < 26; y++) {
          const rad = Math.max(4, 15 - Math.floor(y * 0.35));
          vol.cylinder(16, 10, y, y, rad, rad, (x, yy, z) => ((yy > 14 && ((x + z) & 1)) ? 0x5c704c : 0x647067), MAT_MATTE);
        }
        // Carve sacred niche & luminous spring cascade
        vol.box(12, 5, 3, 20, 17, 10, 0);
        vol.box(14, 5, 8, 18, 16, 9, 0x7e9da8, MAT_EMISSIVE);
        vol.box(11, 4, 2, 21, 5, 11, 0xa8c0c9, MAT_EMISSIVE);
        return vol;
      }
    );
    alcove.position.set(0, 0, -(metrics.outerRadiusM - 2.4));
    g.add(alcove);

    // Six carved mossy stone shrine lanterns around the grotto ring
    for (let i = 0; i < 6; i++) {
      const ang = Math.PI * 0.12 + (i / 5) * Math.PI * 0.76;
      const lantern = buildCachedArenaSubModuleMesh(
        'arena_mod_moss_stone_lantern_v14',
        vs,
        { x: -4 * vs, y: -3 * vs, z: -4 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(9, 20, 9);
          vol.box(2, 0, 2, 6, 5, 6, 0x5c695f, MAT_MATTE);
          vol.box(3, 6, 3, 5, 12, 5, 0x738076, MAT_MATTE);
          vol.box(2, 13, 2, 6, 15, 6, 0xd9a84e, MAT_EMISSIVE);
          vol.box(1, 16, 1, 7, 17, 7, 0x5c704c, MAT_MATTE);
          vol.box(3, 18, 3, 5, 19, 5, 0x647067, MAT_MATTE);
          return vol;
        }
      );
      const r = metrics.outerRadiusM - 1.8;
      lantern.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r);
      g.add(lantern);
    }
    return g;
  }
}

/**
 * 4) BanditPalisadeFortletArena — 双箭塔削尖木寨围城哨垒 (Elite Stronghold, Radius 25m, Diameter 50m)
 */
export class BanditPalisadeFortletArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'bandit_palisade_fortlet',
      nameZh: '双箭塔削尖木寨围城哨垒',
      nameEn: 'Twin-Watchtower Timber Palisade Fortlet Arena',
      arenaTier: 'elite_stronghold',
      defaultRadiusM: 25.0,
      innerClearRatio: 0.60,
      defaultBeaconArchetype: 'crimson_anomaly_rift',
      preferredMechanismIds: ['mech_portcullis_gatehouse', 'mech_warhorn_signal_brazier'],
      mechanismCount: 2,
      loreZh: '直径五十米的军团木石混合哨垒，外围排布削尖松木寨墙与射击走道，正门矗立双座高耸木制箭塔。',
      palette: {
        skirtStone: [0x544b3f, 0x453d33, 0x63584a],
        floorPrimary: [0x6e604b, 0x615441, 0x7a6b55],
        floorSecondary: [0x574b3a, 0x4a4031],
        rimStone: [0x756a5a, 0x63594b],
        accentEmissive: 0xf97316,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.25;
    const wallR = metrics.outerRadiusM - 2.6;
    const segCount = 14;

    for (let i = 0; i < segCount; i++) {
      const ang = (i / segCount) * Math.PI * 2;
      // Leave South main gatehouse breach & North sally port
      if (Math.abs(ang - Math.PI * 0.5) < 0.34 || Math.abs(ang - Math.PI * 1.5) < 0.28) continue;
      const seg = buildCachedArenaSubModuleMesh(
        'arena_mod_palisade_wall_seg_v14',
        vs,
        { x: -12 * vs, y: -5 * vs, z: -5 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(24, 28, 10);
          // Stone earthwork footing
          vol.box(0, 0, 2, 23, 6, 8, 0x5c5346, MAT_MATTE);
          // Sharpened vertical pine logs + rear archer firing catwalk
          for (let lx = 0; lx < 24; lx += 2) {
            const spikeH = 22 + ((lx * 3) % 4);
            vol.box(lx, 6, 6, lx + 1, spikeH, 7, lx % 4 === 0 ? 0x5c3a20 : 0x704829, MAT_MATTE);
            vol.set(lx, spikeH + 1, 6, 0x8a5a36, MAT_MATTE);
          }
          vol.box(0, 14, 1, 23, 15, 5, 0x6b4423, MAT_MATTE);
          return vol;
        }
      );
      seg.position.set(Math.cos(ang) * wallR, 0, Math.sin(ang) * wallR);
      seg.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
      g.add(seg);
    }

    // Twin Two-Story Timber Arrow Watchtowers flanking the South Main Gate
    for (const side of [-1, 1]) {
      const gateAng = Math.PI * 0.5 + side * 0.36;
      const tower = buildCachedArenaSubModuleMesh(
        'arena_mod_palisade_arrow_tower_v14',
        vs,
        { x: -10 * vs, y: -5 * vs, z: -10 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(20, 48, 20);
          vol.box(2, 0, 2, 17, 8, 17, 0x5c5346, MAT_MATTE);
          for (const [px, pz] of [[3, 3], [15, 3], [3, 15], [15, 15]]) {
            vol.box(px, 8, pz, px + 1, 38, pz + 1, 0x5c3a20, MAT_MATTE);
          }
          // Mid & upper archer decks + timber parapets
          vol.box(2, 22, 2, 17, 23, 17, 0x724928, MAT_MATTE);
          vol.box(1, 34, 1, 18, 38, 18, (x, y, z) => ((y >= 36 && x > 2 && x < 17 && z > 2 && z < 17) ? 0 : 0x6b4423), MAT_MATTE);
          // Pitched shingle roof + iron fire basket
          for (let ry = 0; ry < 7; ry++) {
            vol.box(1 + ry, 40 + ry, 1 + ry, 18 - ry, 40 + ry, 18 - ry, 0x3b2616, MAT_MATTE);
          }
          vol.set(18, 36, 18, 0xff7b00, MAT_EMISSIVE);
          return vol;
        }
      );
      tower.position.set(Math.cos(gateAng) * wallR, 0, Math.sin(gateAng) * wallR);
      tower.rotation.y = Math.atan2(-Math.cos(gateAng), -Math.sin(gateAng));
      g.add(tower);
    }
    return g;
  }
}

/**
 * 5) SiegeTrenchAndBallistaArena — 战壕拒马与重型弩炮阵地 (Elite Stronghold, Radius 28m, Diameter 56m)
 */
export class SiegeTrenchAndBallistaArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'siege_trench_and_ballista',
      nameZh: '战壕拒马与重型弩炮阵地',
      nameEn: 'Siege Trench, Chevaux-de-Frise & Heavy Ballista Redoubt Arena',
      arenaTier: 'elite_stronghold',
      defaultRadiusM: 28.0,
      innerClearRatio: 0.59,
      defaultBeaconArchetype: 'crimson_anomaly_rift',
      preferredMechanismIds: [
        'mech_colossal_siege_ballista',
        'mech_counterweight_trebuchet',
        'mech_colossal_siege_ballista',
      ],
      mechanismCount: 3,
      loreZh: '直径五十六米的野战攻城筑垒阵地，外设石笼胸墙战壕、包铁刺栅拒马与东西双座重型弩炮高台。',
      palette: {
        skirtStone: [0x4c4d52, 0x3d3e42, 0x5c5d63],
        floorPrimary: [0x665e52, 0x595247, 0x736a5d],
        floorSecondary: [0x4b4741, 0x3f3b36],
        rimStone: [0x6e7178, 0x5a5d63],
        accentEmissive: 0xc45e35,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.25;
    const ringR = metrics.outerRadiusM - 3.0;

    // 10 Reinforced Stone-and-Timber Trench Parapet Redoubts + Iron Chevaux-de-Frise spikes
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2;
      if (Math.abs(Math.sin(ang)) > 0.95) continue;
      const bastion = buildCachedArenaSubModuleMesh(
        `arena_mod_siege_trench_parapet_v14_${i & 1}`,
        vs,
        { x: -12 * vs, y: -5 * vs, z: -8 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(24, 22, 16);
          vol.box(1, 0, 2, 22, 6, 14, 0x52555c, MAT_MATTE);
          // Crenellated stone breastwork + firing embrasures
          vol.box(1, 7, 8, 22, 14, 12, (x, y) => ((y >= 11 && x >= 9 && x <= 14) ? 0 : 0x686c75), MAT_MATTE);
          // Forward angled cold-iron chevaux-de-frise anti-cavalry spikes
          for (let sx = 3; sx <= 20; sx += 4) {
            for (let s = 0; s < 5; s++) {
              vol.set(sx, 7 + s, 12 + s, s >= 3 ? 0xcbd5e1 : 0x5c3a20, s >= 3 ? MAT_METAL : MAT_MATTE);
            }
          }
          if ((i & 1) === 0) {
            vol.box(20, 15, 9, 21, 17, 10, 0xff6b00, MAT_EMISSIVE);
          }
          return vol;
        }
      );
      bastion.position.set(Math.cos(ang) * ringR, 0, Math.sin(ang) * ringR);
      bastion.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(bastion);
    }
    return g;
  }
}

/**
 * 6) RunicMenhirStonehengeArena — 12 根高耸符文巨石阵与奥术法阵台 (Elite Stronghold, Radius 24m, Diameter 48m)
 */
export class RunicMenhirStonehengeArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'runic_menhir_stonehenge',
      nameZh: '十二符文巨石阵与奥术法阵台',
      nameEn: 'Twelve-Menhir Runic Stonehenge & Leyline Sanctum Arena',
      arenaTier: 'elite_stronghold',
      defaultRadiusM: 24.0,
      innerClearRatio: 0.62,
      defaultBeaconArchetype: 'celestial_monolith_starring',
      preferredMechanismIds: ['mech_brass_astrolabe_orrery', 'mech_rotating_runic_obelisk', 'mech_arcane_aegis_projector'],
      mechanismCount: 3,
      loreZh: '直径四十八米的太古星象巨石阵，外环矗立十二根镌刻发光地脉铭文的擎天巨石与横梁拱门。',
      palette: {
        skirtStone: [0x3d4654, 0x2f3744, 0x4c5666],
        floorPrimary: [0x586475, 0x4b5666, 0x667385],
        floorSecondary: [0x3f4a59, 0x343d4a],
        rimStone: [0x717f94, 0x5e6b7d],
        accentEmissive: 0x9ab0bf,
        hasFloorCracksEmissive: true,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.24;
    const ringR = metrics.outerRadiusM - 2.8;

    // Exactly 12 Towering Runic Standing Menhir Megaliths (paired with stone lintel caps on alternate bays)
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const hasLintelCap = (i % 2) === 0;
      const menhir = buildCachedArenaSubModuleMesh(
        `arena_mod_runic_menhir_v14_${hasLintelCap ? 'capped' : 'spire'}`,
        vs,
        { x: -8 * vs, y: -5 * vs, z: -6 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(16, 46, 12);
          vol.box(2, 0, 2, 13, 6, 9, 0x475569, MAT_MATTE);
          for (let y = 6; y <= 39; y++) {
            const t = (y - 6) / 33;
            const hw = Math.max(3, Math.round(5.0 - t * 1.5));
            vol.box(8 - hw, y, 4, 8 + hw, y, 8, (x, yy) => (((x + yy) % 5 === 0) ? 0x64748b : 0x475569), MAT_MATTE);
            if (y >= 12 && y <= 34 && y % 3 === 0) {
              vol.set(8, y, 3, 0x9ab0bf, MAT_EMISSIVE);
              vol.set(8, y, 9, 0x9ab0bf, MAT_EMISSIVE);
            }
          }
          if (hasLintelCap) {
            vol.box(0, 40, 3, 15, 44, 9, 0x64748b, MAT_MATTE);
            vol.set(8, 42, 2, 0xd8e2e8, MAT_EMISSIVE);
          }
          return vol;
        }
      );
      menhir.position.set(Math.cos(ang) * ringR, 0, Math.sin(ang) * ringR);
      menhir.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(menhir);
    }
    return g;
  }
}

/**
 * 7) SunkenCloisterRuinsArena — 残柱断拱古修道院废墟中庭 (Elite Stronghold, Radius 26m, Diameter 52m)
 */
export class SunkenCloisterRuinsArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'sunken_cloister_ruins',
      nameZh: '残柱断拱古修道院废墟中庭',
      nameEn: 'Sunken Gothic Cloister Ruins & Broken Arcade Arena',
      arenaTier: 'elite_stronghold',
      defaultRadiusM: 26.0,
      innerClearRatio: 0.61,
      defaultBeaconArchetype: 'amber_round_table_scales',
      preferredMechanismIds: ['mech_pendulum_guillotine_arch', 'mech_sluice_floodgate_wheel'],
      mechanismCount: 2,
      loreZh: '直径五十二米的哥特古修道院沉降中庭，四周环列风化尖拱回廊、折断凹槽石柱与残破钟楼山墙。',
      palette: {
        skirtStone: [0x4c5259, 0x3d4248, 0x5c626b],
        floorPrimary: [0x717882, 0x626872, 0x808792],
        floorSecondary: [0x515761, 0x454a52],
        rimStone: [0x8c939e, 0x767d87],
        accentEmissive: 0x759980,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.24;
    const ringR = metrics.outerRadiusM - 2.8;

    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      if (Math.abs(ang - Math.PI * 0.5) < 0.30) continue; // Open south nave entrance
      const ruinedVariant = i % 3;
      const arcade = buildCachedArenaSubModuleMesh(
        `arena_mod_cloister_gothic_arch_v14_${ruinedVariant}`,
        vs,
        { x: -11 * vs, y: -5 * vs, z: -5 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(22, 42, 10);
          vol.box(0, 0, 2, 21, 6, 8, 0x5a6069, MAT_MATTE);
          // Twin fluted Gothic columns
          const leftTop = ruinedVariant === 1 ? 22 : 30;
          const rightTop = ruinedVariant === 2 ? 18 : 30;
          vol.box(2, 6, 3, 5, leftTop, 7, 0x8c939e, MAT_MATTE);
          vol.box(16, 6, 3, 19, rightTop, 7, 0x8c939e, MAT_MATTE);
          // Intact or fractured pointed Gothic arch voussoirs
          if (ruinedVariant === 0) {
            for (let a = 0; a <= 6; a++) {
              vol.box(4 + a, 30 + a, 3, 6 + a, 32 + a, 7, 0x7c838e, MAT_MATTE);
              vol.box(15 - a, 30 + a, 3, 17 - a, 32 + a, 7, 0x7c838e, MAT_MATTE);
            }
            vol.set(10, 35, 5, 0x759980, MAT_EMISSIVE);
          }
          return vol;
        }
      );
      arcade.position.set(Math.cos(ang) * ringR, 0, Math.sin(ang) * ringR);
      arcade.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
      g.add(arcade);
    }
    return g;
  }
}

/**
 * 8) AlchemicalCrystalExcavationArena — 矮人魔晶矿坑起重木架作业场 (Elite Stronghold, Radius 27m, Diameter 54m)
 */
export class AlchemicalCrystalExcavationArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'alchemical_crystal_excavation',
      nameZh: '矮人魔晶矿坑起重木架作业场',
      nameEn: 'Dwarven Mana-Crystal Quarry & Derrick Excavation Arena',
      arenaTier: 'elite_stronghold',
      defaultRadiusM: 27.0,
      innerClearRatio: 0.58,
      defaultBeaconArchetype: 'ironpot_culinary_camp',
      preferredMechanismIds: [
        'mech_dwarven_ore_crane',
        'mech_pressure_flame_jet',
        'mech_dwarven_ore_crane',
      ],
      mechanismCount: 3,
      loreZh: '直径五十四米的阶梯状露天魔晶采掘坑，岩壁迸裂巨型紫青魔晶簇，环布矮人旋臂起重木架与矿车铁轨。',
      palette: {
        skirtStone: [0x4a433f, 0x3b3532, 0x59514c],
        floorPrimary: [0x635a54, 0x574f49, 0x70665f],
        floorSecondary: [0x4a4340, 0x3e3836],
        rimStone: [0x786e66, 0x665d56],
        accentEmissive: 0xc99342,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.25;
    const ringR = metrics.outerRadiusM - 3.0;

    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2;
      if (Math.abs(ang - Math.PI * 0.5) < 0.32) continue;
      const bench = buildCachedArenaSubModuleMesh(
        `arena_mod_crystal_quarry_wall_v14_${i & 1}`,
        vs,
        { x: -11 * vs, y: -5 * vs, z: -8 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(22, 34, 16);
          // Stepped quarry rock bench + heavy timber shoring frame
          vol.box(0, 0, 4, 21, 16, 15, 0x574f49, MAT_MATTE);
          vol.box(2, 16, 8, 19, 28, 15, 0x665d56, MAT_MATTE);
          vol.box(3, 6, 3, 4, 24, 4, 0x6b4423, MAT_MATTE);
          vol.box(17, 6, 3, 18, 24, 4, 0x6b4423, MAT_MATTE);
          vol.box(3, 23, 3, 18, 24, 8, 0x6b4423, MAT_MATTE);
          // Giant angled glowing amethyst/cyan raw mana-crystal spires erupting from quarry face
          const cHex = (i & 1) === 0 ? 0xc99342 : 0x7ea19e;
          for (let cy = 0; cy < 12; cy++) {
            vol.cylinder(11 + Math.round(cy * 0.25), 7 - Math.round(cy * 0.3), 14 + cy, 14 + cy, Math.max(0.9, 3.0 - cy * 0.2), Math.max(0.8, 2.8 - cy * 0.2), cHex, MAT_EMISSIVE);
          }
          return vol;
        }
      );
      bench.position.set(Math.cos(ang) * ringR, 0, Math.sin(ang) * ringR);
      bench.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(bench);
    }
    return g;
  }
}

/**
 * 9) ShatteredImperialColosseumArena — 残破帝国古罗马双层大理石角斗场遗迹
 *    (Colossal World Boss, Diameter 88.0m / Radius 44.0m, Central Open Sand Pit 52.0m / Radius 26.0m!)
 */
export class ShatteredImperialColosseumArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'shattered_imperial_colosseum',
      nameZh: '残破帝国双层大理石古角斗场遗迹',
      nameEn: 'Shattered Imperial Double-Tier Marble Colosseum Arena',
      arenaTier: 'colossal_world_boss',
      defaultRadiusM: 44.0, // Exact 88.0m Diameter!
      innerClearRatio: 26.0 / 44.0, // Exact 52.0m Central Open Sand Floor!
      defaultBeaconArchetype: 'crimson_anomaly_rift',
      preferredMechanismIds: [
        'mech_portcullis_gatehouse',
        'mech_colossal_siege_ballista',
        'mech_portcullis_gatehouse',
        'mech_colossal_siege_ballista',
      ],
      mechanismCount: 4,
      loreZh: '直径八十八米的古帝国双层大理石拱廊角斗场巨构遗迹，中央五十二米金沙决斗场开阔无阻，专供泰坦与雷霆巨兽自由腾挪冲杀。',
      palette: {
        skirtStone: [0x787166, 0x635d53, 0x8a8275],
        floorPrimary: [0xc8aa78, 0xba9c6b, 0xd4b785], // Sun-baked Roman Colosseum combat sand!
        floorSecondary: [0xb09261, 0xa38556],
        rimStone: [0xd8d0c2, 0xc4bcaed, 0xe4ddd0].map((v) => (v > 0xffffff ? 0xc4bcae : v)),
        mortar: 0x5c554b,
        accentEmissive: 0xf59e0b,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.28;
    const arcadeR = metrics.outerRadiusM - 4.8;
    const bayCount = 16;

    for (let i = 0; i < bayCount; i++) {
      // Four grand cardinal gladiator triumphal entrances at N/S/E/W
      if (i % 4 === 0) continue;
      const ang = (i / bayCount) * Math.PI * 2;
      const isShatteredUpper = (i % 3) === 1;

      const bay = buildCachedArenaSubModuleMesh(
        `arena_mod_colosseum_double_arcade_v14_${isShatteredUpper ? 'ruined' : 'intact'}`,
        vs,
        { x: -16 * vs, y: -7 * vs, z: -12 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(32, 66, 24);
          // Deep travertine leveling footing + inward stepped marble spectator bleachers (z = 2..11)
          vol.box(0, 0, 2, 31, 8, 22, 0x9c9488, MAT_MATTE);
          for (let step = 0; step < 5; step++) {
            vol.box(0, 8 + step * 3, 4 + step * 2, 31, 10 + step * 3, 22, (x, y) => (((x + y) % 4 === 0) ? 0xc7bfb0 : 0xdad2c4), MAT_MATTE);
          }
          // Tier 1 Roman Travertine Piers & Round Archade (y = 8..34, z = 15..22)
          for (const px of [1, 13, 25]) {
            vol.box(px, 8, 15, px + 5, 34, 22, 0xdad2c4, MAT_MATTE);
            vol.box(px + 2, 10, 22, px + 3, 33, 23, 0xeae3d5, MAT_MATTE); // Corinthian outer pilaster
          }
          // Tier 1 Roman arches & entablature cornice
          vol.box(0, 31, 14, 31, 35, 23, 0xc7bfb0, MAT_MATTE);
          // Tier 2 Upper Marble Arcade (y = 36..62) — intact or dramatically battle-shattered
          const maxColX = isShatteredUpper ? 18 : 30;
          for (const px of [1, 13, 25]) {
            if (px > maxColX) continue;
            const topH = isShatteredUpper && px === 13 ? 49 : 57;
            vol.box(px, 36, 16, px + 5, topH, 22, 0xdad2c4, MAT_MATTE);
          }
          if (!isShatteredUpper) {
            vol.box(0, 56, 15, 31, 61, 23, 0xe4ddd0, MAT_MATTE);
            vol.box(15, 62, 18, 16, 64, 19, 0xd4af37, MAT_METAL);
          }
          // Arena podium torch brazier
          vol.box(15, 11, 3, 16, 13, 4, 0x2c3340, MAT_METAL);
          vol.set(15, 14, 3, 0xff7b00, MAT_EMISSIVE);
          return vol;
        }
      );
      bay.position.set(Math.cos(ang) * arcadeR, 0, Math.sin(ang) * arcadeR);
      // z = 2 (bleachers) faces inward toward (0,0), z = 22 (double facade) faces outward
      bay.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
      g.add(bay);
    }
    return g;
  }
}

/**
 * 10) ScorchedDragonImpactCraterArena — 焦黑玄武岩陨星龙炎巨坑
 *     (Colossal World Boss, Diameter 96.0m ~ 108.0m / Radius 48.0m ~ 54.0m!)
 */
export class ScorchedDragonImpactCraterArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'scorched_dragon_impact_crater',
      nameZh: '焦黑玄武岩陨星龙炎巨坑',
      nameEn: 'Scorched Basalt Meteoric Dragonfire Impact Crater Arena',
      arenaTier: 'colossal_world_boss',
      defaultRadiusM: 48.0, // 96.0m Base Diameter (expands up to 108.0m for Apex Calamity Dragon!)
      innerClearRatio: 30.0 / 48.0, // 60.0m+ Open Obsidian-Ember Dragon Battle Basin!
      defaultBeaconArchetype: 'crimson_anomaly_rift',
      preferredMechanismIds: [
        'mech_dragon_binding_chain_pylon',
        'mech_pressure_flame_jet',
        'mech_dragon_binding_chain_pylon',
        'mech_dragon_binding_chain_pylon',
      ],
      mechanismCount: 4,
      loreZh: '直径达九十六至一百零八米的焦黑玄武岩陨星冲击巨坑，外圈翘起嶙峋熔岩黑石壁，坑底遍布暗红龟裂龙炎余烬纹。',
      palette: {
        skirtStone: [0x1c191e, 0x141216, 0x262229],
        floorPrimary: [0x242026, 0x1b181d, 0x2e2930],
        floorSecondary: [0x33282c, 0x261e22],
        rimStone: [0x2f2a33, 0x211d24, 0x3d3542],
        mortar: 0x3b201c,
        accentEmissive: 0xc85a2c,
        hasFloorCracksEmissive: true,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.30;
    const rimR = metrics.outerRadiusM - 5.2;
    const cragCount = 16;

    for (let i = 0; i < cragCount; i++) {
      // Leave 2 scorched dragon-slayer breach ravines at South & North
      if (i === 4 || i === 12) continue;
      const ang = (i / cragCount) * Math.PI * 2;
      const cragVariant = i % 3;

      const crag = buildCachedArenaSubModuleMesh(
        `arena_mod_dragon_crater_crag_v14_${cragVariant}`,
        vs,
        { x: -14 * vs, y: -7 * vs, z: -12 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(28, 60, 24);
          const peakH = 46 + cragVariant * 5;
          // Upturned blast-wave basalt fang jutting upward and radially outward (+Z)
          for (let y = 0; y < peakH; y++) {
            const t = y / peakH;
            const rad = Math.max(1.8, 11.5 * (1 - t * 0.80));
            const outShiftZ = 8 + Math.round(t * 11);
            const shiftX = 14 + Math.round(Math.sin(t * 2.5 + cragVariant) * 2.5);
            vol.cylinder(shiftX, outShiftZ, y, y, rad, rad, (x, yy, z) => {
              const isLavaVein = yy > 8 && yy < peakH - 6 && ((x + yy) % 9 === 0) && z < outShiftZ;
              return isLavaVein ? 0x1f1b22 : ((x + yy + z) & 1) ? 0x2b2630 : 0x1d1a21;
            }, MAT_MATTE);
            // Glowing crimson magma fissure on inward-facing blast wall
            if (y >= 8 && y <= peakH - 10 && y % 3 !== 0) {
              vol.set(shiftX, y, Math.max(1, Math.round(outShiftZ - rad + 0.6)), y % 6 === 0 ? 0xe0983c : 0xb8502e, MAT_EMISSIVE);
            }
          }
          return vol;
        }
      );
      crag.position.set(Math.cos(ang) * rimR, 0, Math.sin(ang) * rimR);
      crag.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
      g.add(crag);
    }
    return g;
  }
}

/**
 * 11) GlacialTitanAmphitheaterArena — 极寒冰川巨环断崖祭坛
 *     (Colossal World Boss, Diameter 84.0m / Radius 42.0m, Central Open Frost Floor 50.0m!)
 */
export class GlacialTitanAmphitheaterArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'glacial_titan_amphitheater',
      nameZh: '极寒冰川巨环断崖祭坛',
      nameEn: 'Glacial Cliff Amphitheater & Frost-Spire Titan Arena',
      arenaTier: 'colossal_world_boss',
      defaultRadiusM: 42.0, // Exact 84.0m Diameter!
      innerClearRatio: 25.0 / 42.0, // Exact 50.0m Central Open Frost Floor!
      defaultBeaconArchetype: 'celestial_monolith_starring',
      preferredMechanismIds: [
        'mech_rotating_runic_obelisk',
        'mech_arcane_aegis_projector',
        'mech_rotating_runic_obelisk',
        'mech_arcane_aegis_projector',
      ],
      mechanismCount: 4,
      loreZh: '直径八十四米的极北冰川断崖环状古祭坛，环列十四根高耸入云的寒冰折光尖碑，冰镜地面铭刻永冬星环。',
      palette: {
        skirtStone: [0x3b4d5e, 0x2d3c4a, 0x4b6075],
        floorPrimary: [0x9ec5db, 0x8ab5cf, 0xb3d6e8],
        floorSecondary: [0x6794b0, 0x56829e],
        rimStone: [0xc8d6de, 0xaabcc7, 0xdce6ec],
        mortar: 0x3d5161,
        accentEmissive: 0x94aebd,
        hasFloorCracksEmissive: true,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.28;
    const spireR = metrics.outerRadiusM - 4.5;
    const spireCount = 14;

    for (let i = 0; i < spireCount; i++) {
      if (i === 3 || i === 10) continue; // Access passes
      const ang = (i / spireCount) * Math.PI * 2;
      const spireVar = i & 1;

      const iceSpire = buildCachedArenaSubModuleMesh(
        `arena_mod_glacial_titan_spire_v14_${spireVar}`,
        vs,
        { x: -13 * vs, y: -7 * vs, z: -13 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(26, 72, 26);
          // Stepped frost-granite cliff shelf + towering faceted blue-ice crystal spire
          vol.box(2, 0, 4, 23, 14, 23, 0x4b6075, MAT_MATTE);
          const maxH = spireVar === 0 ? 68 : 60;
          for (let y = 10; y < maxH; y++) {
            const t = (y - 10) / (maxH - 10);
            const r = Math.max(1.2, 9.2 * (1 - t * 0.86));
            const col = t > 0.7 ? 0xdce6ec : t > 0.35 ? 0xa8bec9 : 0x7d98a8;
            vol.cylinder(13, 14 + Math.round(t * 4), y, y, r, r, col, MAT_MATTE);
            if (y % 5 === 0 && y < maxH - 6) {
              vol.set(13, y, Math.max(2, Math.round(14 + t * 4 - r)), 0xa8c2cf, MAT_EMISSIVE);
            }
          }
          return vol;
        }
      );
      iceSpire.position.set(Math.cos(ang) * spireR, 0, Math.sin(ang) * spireR);
      iceSpire.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
      g.add(iceSpire);
    }
    return g;
  }
}

/**
 * 12) AbyssalChainMonolithSanctumArena — 四柱擎天黑铁锁链裂渊古神祭坛
 *     (Colossal World Boss, Diameter 92.0m / Radius 46.0m, Central Open Sanctum 54.0m!)
 */
export class AbyssalChainMonolithSanctumArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'abyssal_chain_monolith_sanctum',
      nameZh: '四柱擎天黑铁锁链裂渊古神祭坛',
      nameEn: 'Four-Monolith Sky-Piercing Black-Iron Chain Abyssal Sanctum Arena',
      arenaTier: 'colossal_world_boss',
      defaultRadiusM: 46.0, // Exact 92.0m Diameter!
      innerClearRatio: 27.0 / 46.0, // Exact 54.0m Central Open Elder-God Platform!
      defaultBeaconArchetype: 'crimson_anomaly_rift',
      preferredMechanismIds: [
        'mech_dragon_binding_chain_pylon',
        'mech_ancient_elevating_altar',
        'mech_dragon_binding_chain_pylon',
        'mech_dragon_binding_chain_pylon',
      ],
      mechanismCount: 4,
      loreZh: '直径九十二米的太古裂渊封魔圣坛，四方矗立二十二米擎天黑曜石巨柱并悬垂黑铁锁神巨链，专为讨伐深渊领主与古神投影而筑。',
      palette: {
        skirtStone: [0x1c1a24, 0x14121a, 0x252230],
        floorPrimary: [0x2b2738, 0x221f2d, 0x353045],
        floorSecondary: [0x1e1b29, 0x171420],
        rimStone: [0x3d374f, 0x2e293d, 0x4b4461],
        mortar: 0x33202a,
        accentEmissive: 0xb85238,
        hasFloorCracksEmissive: true,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.28;
    const pillarR = metrics.outerRadiusM - 7.5;
    const wallR = metrics.outerRadiusM - 3.6;

    // 1. Four Sky-Piercing 22.5m Black-Iron & Obsidian Monolith Pillars + Heavy Catenary Chains
    for (let q = 0; q < 4; q++) {
      const ang = Math.PI * 0.25 + q * (Math.PI * 0.5);
      const monolith = buildCachedArenaSubModuleMesh(
        'arena_mod_abyssal_sky_monolith_v14',
        vs,
        { x: -14 * vs, y: -8 * vs, z: -18 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(28, 88, 36);
          // Massive stepped obsidian plinth
          vol.box(3, 0, 12, 24, 12, 33, 0x1f1c29, MAT_MATTE);
          // 22.5m Sky-piercing runic monolith shaft bound in forged black-iron collars
          for (let y = 12; y <= 82; y++) {
            const t = (y - 12) / 70;
            const hw = Math.max(4, Math.round(7.5 - t * 2.5));
            const isIronBand = y % 12 === 0 || y === 68;
            vol.box(
              14 - hw,
              y,
              22 - hw,
              14 + hw,
              y,
              22 + hw,
              isIronBand ? 0x2c3340 : 0x252131,
              isIronBand ? MAT_METAL : MAT_MATTE
            );
            if (!isIronBand && y % 4 === 0) {
              vol.set(14, y, 22 - hw - 1, 0xb85238, MAT_EMISSIVE);
            }
          }
          // Crown abyssal seal brazier
          vol.box(11, 83, 19, 17, 86, 25, 0xc46038, MAT_EMISSIVE);
          // Sweeping 3D catenary black-iron chain descending inward from upper shackle (y=68, z=15) to inner bollard (y=12, z=1)
          for (let s = 0; s <= 32; s++) {
            const ct = s / 32;
            const sag = Math.sin(ct * Math.PI) * 7.0;
            const cy = Math.round(68 + (12 - 68) * ct - sag);
            const cz = Math.round(16 + (1 - 16) * ct);
            vol.box(13, cy - 1, cz - 1, 15, cy + 1, cz + 1, (s & 1) ? 0x333b48 : 0x1a1e26, MAT_METAL);
          }
          vol.box(11, 8, 0, 17, 15, 4, 0x2c3340, MAT_METAL);
          return vol;
        }
      );
      monolith.position.set(Math.cos(ang) * pillarR, 0, Math.sin(ang) * pillarR);
      monolith.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(monolith);
    }

    // 2. Broken sundered outer ward walls between the 4 monoliths
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      if (i % 3 === 0) continue; // Cardinal & monolith clearances
      const ward = buildCachedArenaSubModuleMesh(
        'arena_mod_abyssal_ward_wall_v14',
        vs,
        { x: -10 * vs, y: -6 * vs, z: -5 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(20, 30, 10);
          vol.box(0, 0, 2, 19, 18, 8, 0x262233, MAT_MATTE);
          vol.box(4, 18, 3, 15, 26, 7, 0x322d42, MAT_MATTE);
          vol.set(10, 27, 5, 0xc88a4b, MAT_EMISSIVE);
          return vol;
        }
      );
      ward.position.set(Math.cos(ang) * wallR, 0, Math.sin(ang) * wallR);
      ward.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
      g.add(ward);
    }
    return g;
  }
}

/**
 * 13) VolcanicObsidianSacrificeAltarArena — 活火山坡麓黑曜邪神血祭台
 *     (Elite Stronghold, Radius 26.5m / Diameter 53.0m, Molten Lava Channels & Grim Ember Markers)
 */
export class VolcanicObsidianSacrificeAltarArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'volcanic_obsidian_sacrifice_altar',
      nameZh: '活火山黑曜熔岩血祭台',
      nameEn: 'Volcanic Obsidian Sacrifice Altar Arena',
      arenaTier: 'elite_stronghold',
      terrainCausalDomain: 'volcanic_obsidian_wastes',
      defaultHostileFactionId: 'cinder_crown_cabal',
      defaultGrimProfileId: 'volcanic_ember_ash_sacrifice',
      defaultRadiusM: 26.5,
      innerClearRatio: 0.58,
      defaultBeaconArchetype: 'crimson_anomaly_rift',
      preferredMechanismIds: [
        'mech_pressure_flame_jet',
        'mech_ancient_elevating_altar',
        'mech_dragon_binding_chain_pylon',
      ],
      mechanismCount: 3,
      loreZh: '筑于活火山焦黑坡麓之上的裂冠邪神血祭坛，地面开凿流淌刺目岩浆的献祭沟渠，四周环立黑曜石刃碑与骷髅血祭熔釜。',
      palette: {
        skirtStone: [0x140f11, 0x0d090a, 0x1d1416],
        floorPrimary: [0x1b1315, 0x140e10, 0x24191c],
        floorSecondary: [0x2e1314, 0x1f0d0e],
        rimStone: [0x291c1f, 0x1f1417, 0x362226],
        mortar: 0x3b201c,
        metal: 0x2b1d19,
        accentEmissive: 0xc85828,
        hasFloorCracksEmissive: true,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.22;
    const ringR = metrics.outerRadiusM - 2.6;

    // 1. Eight Curved Razor-Edged Obsidian Blade Monoliths arching menacingly over the sacrificial basin
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + Math.PI * 0.125;
      const blade = buildCachedArenaSubModuleMesh(
        `arena_mod_volcanic_obsidian_blade_v15_${i & 1}`,
        vs,
        { x: -7 * vs, y: -5 * vs, z: -7 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(14, 42, 14);
          vol.box(2, 0, 2, 11, 7, 11, 0x181113, MAT_MATTE);
          for (let y = 7; y <= 39; y++) {
            const t = (y - 7) / 32;
            const leanZ = Math.round(7 - t * t * 4.5);
            const hw = Math.max(1, Math.round(4.2 * (1 - t * 0.72)));
            vol.box(7 - hw, y, leanZ - hw, 7 + hw, y, leanZ + hw, (y & 1) ? 0x161014 : 0x23181e, MAT_MATTE);
            if (y % 4 === 0 && y < 35) {
              vol.set(7, y, Math.max(0, leanZ - hw - 1), 0xc85828, MAT_EMISSIVE);
            }
          }
          return vol;
        }
      );
      blade.position.set(Math.cos(ang) * ringR, 0, Math.sin(ang) * ringR);
      blade.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(blade);
    }

    // 2. Four Skull-Rimmed Molten Lava Blood-Crucible Cauldrons feeding glowing lava sluice trenches
    for (let q = 0; q < 4; q++) {
      const ang = q * (Math.PI * 0.5) + Math.PI * 0.25;
      const crucible = buildCachedArenaSubModuleMesh(
        'arena_mod_volcanic_lava_crucible_v15',
        vs,
        { x: -9 * vs, y: -4 * vs, z: -9 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(18, 22, 18);
          vol.box(2, 0, 2, 15, 6, 15, 0x1a1214, MAT_MATTE);
          // Molten lava sluice channel spilling inward toward -Z
          vol.box(7, 5, 0, 10, 7, 6, 0x261719, MAT_MATTE);
          vol.box(8, 7, 0, 9, 8, 6, 0xc95e28, MAT_EMISSIVE);
          // Black-iron sacrificial cauldron + boiling blood-magma pool
          vol.box(4, 6, 5, 13, 15, 14, 0x281c1a, MAT_METAL);
          vol.box(5, 15, 6, 12, 16, 13, 0xc85828, MAT_EMISSIVE);
          vol.box(7, 16, 8, 10, 17, 11, 0xe6cf95, MAT_EMISSIVE);
          // Bleached skull reliefs around cauldron rim
          for (const [sx, sz] of [[4, 9], [13, 9], [8, 14]]) {
            vol.box(sx, 11, sz, sx, 13, sz, 0xd6d3c9, MAT_MATTE);
          }
          return vol;
        }
      );
      crucible.position.set(Math.cos(ang) * (ringR - 1.8), 0, Math.sin(ang) * (ringR - 1.8));
      crucible.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(crucible);
    }
    return g;
  }
}

/**
 * 14) CoastalShipwreckCorsairCoveArena — 南部海洋沙滩搁浅断桅大帆船与海盗藏宝篝火滩
 *     (Elite Stronghold, Radius 25.5m / Diameter 51.0m)
 */
export class CoastalShipwreckCorsairCoveArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'coastal_shipwreck_corsair_cove',
      nameZh: '海岸搁浅断桅帆船海盗湾',
      nameEn: 'Coastal Shipwreck Corsair Cove Arena',
      arenaTier: 'elite_stronghold',
      terrainCausalDomain: 'coastal_beach_reef',
      defaultHostileFactionId: 'blackwake_syndicate',
      defaultGrimProfileId: 'corsair_brine_fog_wreckage',
      defaultRadiusM: 25.5,
      innerClearRatio: 0.58,
      defaultBeaconArchetype: 'distress_caravan_campfire',
      preferredMechanismIds: [
        'mech_collapsed_drawbridge_ramp',
        'mech_warhorn_signal_brazier',
        'mech_sluice_floodgate_wheel',
      ],
      mechanismCount: 3,
      loreZh: '坐落于南部海洋潮湿沙滩与暗礁海湾的私掠者据点，搁浅断桅三桅大帆船残骸斜卧礁盘，海盗围绕藏宝木箱与浮木篝火盘踞守望。',
      palette: {
        skirtStone: [0x2c383d, 0x202a2e, 0x39474d],
        floorPrimary: [0xa69374, 0x998668, 0xb5a182],
        floorSecondary: [0x786c58, 0x5c686b],
        rimStone: [0x465459, 0x364247, 0x58686e],
        mortar: 0x263236,
        timber: [0x4f331f, 0x3d2617, 0x614028],
        accentEmissive: 0x6d9991,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.24;
    const hullR = metrics.outerRadiusM - 3.4;

    // 1. Stranded Broken-Masted Galleon Hull Wreck along the Northern Reef Rim
    const shipwreck = buildCachedArenaSubModuleMesh(
      'arena_mod_coastal_galleon_wreck_v15',
      vs,
      { x: -24 * vs, y: -5 * vs, z: -10 * vs },
      mats,
      () => {
        const vol = new MicroVoxelVolume(48, 44, 20);
        // Sub-grade reef rock cradle
        vol.box(4, 0, 3, 43, 5, 16, 0x2d3a40, MAT_MATTE);
        // Curved oak keel & exposed broken hull ribs
        vol.box(3, 5, 8, 44, 8, 11, 0x3b2415, MAT_MATTE);
        for (let rx = 6; rx <= 42; rx += 3) {
          for (let h = 0; h <= 11; h++) {
            const spread = Math.min(7, Math.round(2 + h * 0.48));
            vol.box(rx, 7 + h, 9 - spread, rx + 1, 8 + h, 9 - spread + 1, 0x52341e, MAT_MATTE);
            vol.box(rx, 7 + h, 10 + spread, rx + 1, 8 + h, 10 + spread + 1, 0x452b18, MAT_MATTE);
          }
          // Rusted iron cannon muzzle protruding through gunport
          if (rx % 9 === 0) {
            vol.box(rx, 13, 0, rx + 1, 14, 4, 0x262c33, MAT_METAL);
          }
        }
        // Tilted fractured quarterdeck & snapped mainmast with tattered black corsair sail
        vol.box(28, 15, 4, 43, 17, 15, 0x5c3b23, MAT_MATTE);
        for (let y = 8; y <= 40; y++) {
          const mx = 22 + Math.round((y - 8) * 0.12);
          vol.box(mx, y, 9, mx + 1, y, 10, 0x472d1a, MAT_MATTE);
        }
        // Yardarm + ragged black corsair canvas + ghostly sea-phosphor mast lantern
        vol.box(14, 31, 8, 32, 32, 8, 0x3b2415, MAT_MATTE);
        for (let sx = 16; sx <= 30; sx++) {
          const ragLen = 5 + ((sx * 3) % 5);
          vol.box(sx, 31 - ragLen, 7, sx, 30, 7, 0x141a21, MAT_MATTE);
        }
        vol.box(32, 29, 8, 33, 31, 9, 0x6d9991, MAT_EMISSIVE);
        return vol;
      }
    );
    shipwreck.position.set(0, 0, -hullR);
    shipwreck.rotation.y = 0.14;
    g.add(shipwreck);

    // 2. Jagged Barnacle Sea-Reef Stacks, Pirate Treasure Chest Hoards & Driftwood Bonfires around the Cove
    for (let i = 0; i < 6; i++) {
      const ang = Math.PI * 0.12 + (i / 5) * Math.PI * 0.76;
      const prop = buildCachedArenaSubModuleMesh(
        `arena_mod_corsair_cove_hoard_v15_${i & 1}`,
        vs,
        { x: -8 * vs, y: -4 * vs, z: -8 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(16, 22, 16);
          vol.box(2, 0, 2, 13, 5, 13, 0x334147, MAT_MATTE);
          if ((i & 1) === 0) {
            // Jagged sea-stack crag + cold sea-ghost lantern
            vol.box(4, 5, 5, 11, 16, 11, 0x3b4b52, MAT_MATTE);
            vol.box(6, 16, 6, 9, 20, 9, 0x2c383d, MAT_MATTE);
            vol.set(7, 17, 4, 0x7ba69e, MAT_EMISSIVE);
          } else {
            // Corsair rum barrels, ironbound treasure chest & driftwood bonfire
            vol.box(3, 5, 8, 7, 10, 12, 0x5c3a21, MAT_MATTE);
            vol.box(4, 8, 8, 6, 8, 12, 0xc89b3c, MAT_METAL);
            vol.box(9, 5, 5, 12, 8, 8, 0x4a2e19, MAT_MATTE);
            vol.box(9, 8, 5, 12, 11, 8, 0xf97316, MAT_EMISSIVE);
          }
          return vol;
        }
      );
      prop.position.set(Math.cos(ang) * (metrics.outerRadiusM - 2.5), 0, Math.sin(ang) * (metrics.outerRadiusM - 2.5));
      prop.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(prop);
    }
    return g;
  }
}

/**
 * 15) UndeadGraveyardCryptGateArena — 亡灵黑沼边缘歪斜铁栅古墓群、枯死吊钟树与幽绿冥火石亭
 *     (Elite Stronghold, Radius 25.0m / Diameter 50.0m)
 */
export class UndeadGraveyardCryptGateArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'undead_graveyard_crypt_gate',
      nameZh: '亡灵黑沼铁栅古墓冥火园',
      nameEn: 'Undead Graveyard Crypt Gate & Gallows Bell-Tree Arena',
      arenaTier: 'elite_stronghold',
      terrainCausalDomain: 'undead_black_marsh',
      defaultHostileFactionId: 'undead_sunken_bell_legion',
      defaultGrimProfileId: 'undead_crypt_soulfire_miasma',
      defaultRadiusM: 25.0,
      innerClearRatio: 0.58,
      defaultBeaconArchetype: 'crimson_anomaly_rift',
      preferredMechanismIds: [
        'mech_pendulum_guillotine_arch',
        'mech_portcullis_gatehouse',
        'mech_rotating_runic_obelisk',
      ],
      mechanismCount: 3,
      loreZh: '毗邻亡灵黑沼的荒芜古墓群，歪斜黑铁尖栅与残破墓碑环列四周，枯死吊钟巨树悬垂青铜丧钟，石亭内幽绿冥火彻夜不熄。',
      palette: {
        skirtStone: [0x1c2420, 0x141a17, 0x25302b],
        floorPrimary: [0x2a332e, 0x222925, 0x333d38],
        floorSecondary: [0x1c2420, 0x2d382c],
        rimStone: [0x3b4741, 0x2e3833, 0x48574f],
        mortar: 0x121715,
        metal: 0x1e2422,
        accentEmissive: 0x6f997c,
        hasFloorCracksEmissive: true,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.22;
    const fenceR = metrics.outerRadiusM - 2.3;

    // 1. Gnarled Dead Gallows Bell-Tree (枯死吊钟树) on the North Crypt Mound
    const bellTree = buildCachedArenaSubModuleMesh(
      'arena_mod_undead_gallows_bell_tree_v15',
      vs,
      { x: -12 * vs, y: -4 * vs, z: -12 * vs },
      mats,
      () => {
        const vol = new MicroVoxelVolume(24, 42, 24);
        vol.box(4, 0, 4, 19, 5, 19, 0x222b26, MAT_MATTE);
        // Twisted dead trunk & overhanging gallows bough
        for (let y = 5; y <= 32; y++) {
          const shiftX = Math.round(Math.sin((y - 5) * 0.14) * 2.0);
          const r = Math.max(1, Math.round(3.2 - (y - 5) * 0.06));
          vol.box(12 + shiftX - r, y, 12 - r, 12 + shiftX + r, y, 12 + r, 0x29231e, MAT_MATTE);
        }
        // Horizontal gnarled gallows limb extending inward (-Z)
        vol.box(10, 30, 3, 13, 32, 13, 0x29231e, MAT_MATTE);
        vol.box(13, 26, 13, 20, 28, 15, 0x241e1a, MAT_MATTE);
        // Iron chain + tarnished bronze mourning bell + eerie green soulfire core
        vol.box(11, 24, 4, 11, 29, 4, 0x22282a, MAT_METAL);
        vol.box(9, 19, 2, 13, 23, 6, 0x52635a, MAT_METAL);
        vol.set(11, 18, 4, 0x6f997c, MAT_EMISSIVE);
        return vol;
      }
    );
    bellTree.position.set(0, 0, -fenceR);
    g.add(bellTree);

    // 2. Twin Eerie Emerald Soul-Fire Stone Pavilions (幽绿冥火石亭) East & West
    for (const sgn of [-1, 1]) {
      const pav = buildCachedArenaSubModuleMesh(
        'arena_mod_undead_soulfire_pavilion_v15',
        vs,
        { x: -9 * vs, y: -4 * vs, z: -9 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(18, 30, 18);
          vol.box(2, 0, 2, 15, 5, 15, 0x252e2a, MAT_MATTE);
          for (const [px, pz] of [[3, 3], [14, 3], [3, 14], [14, 14]]) {
            vol.box(px, 5, pz, px + 1, 20, pz + 1, 0x3b4741, MAT_MATTE);
          }
          // Stepped Gothic stone roof & finial
          for (let ry = 0; ry < 6; ry++) {
            vol.box(2 + ry, 21 + ry, 2 + ry, 15 - ry, 21 + ry, 15 - ry, 0x1f2724, MAT_MATTE);
          }
          // Necrotic emerald soul-fire brazier altar inside pavilion
          vol.box(7, 5, 7, 10, 10, 10, 0x303b36, MAT_MATTE);
          vol.box(7, 11, 7, 10, 14, 10, 0x6f997c, MAT_EMISSIVE);
          return vol;
        }
      );
      pav.position.set(sgn * fenceR, 0, 0);
      g.add(pav);
    }

    // 3. Leaning Wrought-Iron Spiked Cemetery Fence Sections & Crooked Gravestones
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + Math.PI * 0.125;
      const fence = buildCachedArenaSubModuleMesh(
        `arena_mod_crypt_iron_fence_v15_${i & 1}`,
        vs,
        { x: -10 * vs, y: -4 * vs, z: -4 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(20, 20, 8);
          vol.box(1, 0, 2, 18, 5, 5, 0x242e29, MAT_MATTE);
          // Stone crypt end-piers
          vol.box(1, 5, 2, 3, 17, 5, 0x3c4742, MAT_MATTE);
          vol.box(16, 5, 2, 18, 17, 5, 0x3c4742, MAT_MATTE);
          // Leaning wrought-iron cemetery bars & cross-rails
          for (let bx = 5; bx <= 14; bx += 2) {
            const leanZ = bx % 4 === 1 ? 3 : 4;
            vol.box(bx, 5, leanZ, bx, 16, leanZ, 0x1c2120, MAT_METAL);
          }
          vol.box(4, 13, 3, 15, 13, 4, 0x1c2120, MAT_METAL);
          // Crooked gravestone inside fence
          vol.box(8, 5, 6, 11, 11, 6, 0x4b5751, MAT_MATTE);
          return vol;
        }
      );
      fence.position.set(Math.cos(ang) * fenceR, 0, Math.sin(ang) * fenceR);
      fence.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(fence);
    }
    return g;
  }
}

/**
 * 16) OrcishHighwayTollAmbushArena — 商队车路咽喉兽人砍倒巨木劫掠关卡、破损商车与铁囚笼
 *     (Elite Stronghold, Radius 24.5m / Diameter 49.0m)
 */
export class OrcishHighwayTollAmbushArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'orcish_highway_toll_ambush',
      nameZh: '兽人巨木拦路劫掠关卡',
      nameEn: 'Orcish Highway Felled-Timber Toll Ambush Arena',
      arenaTier: 'elite_stronghold',
      terrainCausalDomain: 'caravan_highway_throat',
      defaultHostileFactionId: 'ironjaw_orc_raiders',
      defaultGrimProfileId: 'orc_highway_pillage_smoke',
      defaultRadiusM: 24.5,
      innerClearRatio: 0.58,
      defaultBeaconArchetype: 'crimson_anomaly_rift',
      preferredMechanismIds: [
        'mech_warhorn_signal_brazier',
        'mech_colossal_siege_ballista',
        'mech_collapsed_drawbridge_ramp',
      ],
      mechanismCount: 3,
      loreZh: '扼守主干商队车路咽喉的铁颚兽人劫道关卡，合抱粗的伐倒巨木与削尖鹿砦截断官道，旁侧散落倾覆破损商车与悬吊铁条囚笼。',
      palette: {
        skirtStone: [0x473a2f, 0x382d24, 0x57483b],
        floorPrimary: [0x695848, 0x5c4d3e, 0x786655],
        floorSecondary: [0x4f4339, 0x63574b],
        rimStone: [0x594c3f, 0x473c32, 0x6b5c4d],
        mortar: 0x2b221b,
        timber: [0x54351e, 0x3f2715, 0x694327],
        accentEmissive: 0xb85233,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.22;
    const roadR = metrics.outerRadiusM - 2.6;

    // 1. Twin Felled Giant Tree-Trunk Abatis Roadblocks choking the Highway Throat (North & South)
    for (const sgn of [-1, 1]) {
      const felledTree = buildCachedArenaSubModuleMesh(
        `arena_mod_orc_felled_giant_log_v15_${sgn < 0 ? 0 : 1}`,
        vs,
        { x: -18 * vs, y: -4 * vs, z: -6 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(36, 20, 12);
          vol.box(2, 0, 2, 33, 4, 9, 0x45382d, MAT_MATTE);
          // Massive horizontal felled tree trunk bark & heartwood cut ends
          vol.box(1, 4, 4, 34, 11, 8, 0x4a301b, MAT_MATTE);
          vol.box(1, 5, 5, 1, 10, 7, 0xb88b58, MAT_MATTE);
          vol.box(34, 5, 5, 34, 10, 7, 0xb88b58, MAT_MATTE);
          // Sharpened diagonal abatis spikes lashed with iron bands
          for (let sx = 5; sx <= 30; sx += 5) {
            vol.box(sx, 8, 3, sx + 1, 16, 4, 0x5e3d22, MAT_MATTE);
            vol.set(sx, 17, 2, 0xd6cbb5, MAT_MATTE);
            vol.box(sx, 4, 3, sx + 1, 11, 9, 0x282c30, MAT_METAL);
          }
          return vol;
        }
      );
      felledTree.position.set(sgn * 4.5, 0, sgn * roadR);
      felledTree.rotation.y = sgn > 0 ? 0.12 : Math.PI + 0.12;
      g.add(felledTree);
    }

    // 2. Overturned & Broken Merchant Caravan Wagon on West Road Shoulder
    const brokenWagon = buildCachedArenaSubModuleMesh(
      'arena_mod_orc_broken_caravan_wagon_v15',
      vs,
      { x: -12 * vs, y: -4 * vs, z: -8 * vs },
      mats,
      () => {
        const vol = new MicroVoxelVolume(24, 22, 16);
        vol.box(2, 0, 2, 21, 4, 13, 0x4d3f33, MAT_MATTE);
        // Tilted shattered oak wagon chassis & torn canvas ribs
        vol.box(3, 4, 4, 19, 10, 11, 0x5c3b21, MAT_MATTE);
        vol.box(5, 10, 5, 13, 16, 10, 0xc7bba4, MAT_MATTE);
        // Detached broken spoked wheel leaning on spilled cargo crates
        vol.box(16, 4, 2, 21, 9, 3, 0x3f2715, MAT_MATTE);
        vol.set(18, 12, 7, 0xf97316, MAT_EMISSIVE);
        return vol;
      }
    );
    brokenWagon.position.set(-roadR, 0, -2.0);
    brokenWagon.rotation.y = Math.PI * 0.48;
    g.add(brokenWagon);

    // 3. Iron-Barred Hanging Prisoner Cages (囚笼) & Orc Skull-Banner Gantries on East Flank
    for (let c = 0; c < 3; c++) {
      const ang = -Math.PI * 0.3 + c * (Math.PI * 0.3);
      const cageGantry = buildCachedArenaSubModuleMesh(
        'arena_mod_orc_prisoner_cage_gantry_v15',
        vs,
        { x: -8 * vs, y: -4 * vs, z: -8 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(16, 30, 16);
          vol.box(2, 0, 2, 13, 4, 13, 0x45382d, MAT_MATTE);
          // Crude timber A-frame gallows + hanging iron prisoner cage
          vol.box(3, 4, 10, 4, 26, 11, 0x4a2f1a, MAT_MATTE);
          vol.box(11, 4, 10, 12, 26, 11, 0x4a2f1a, MAT_MATTE);
          vol.box(3, 25, 4, 12, 27, 11, 0x4a2f1a, MAT_MATTE);
          // Chain & iron-barred prisoner cage
          vol.box(7, 19, 5, 8, 24, 5, 0x262b30, MAT_METAL);
          vol.box(5, 9, 3, 10, 10, 8, 0x262b30, MAT_METAL);
          vol.box(5, 18, 3, 10, 18, 8, 0x262b30, MAT_METAL);
          for (const [cx, cz] of [[5, 3], [10, 3], [5, 8], [10, 8], [7, 3], [7, 8]]) {
            vol.box(cx, 10, cz, cx, 17, cz, 0x333a42, MAT_METAL);
          }
          // Blood-red orc war-banner & torch
          vol.box(12, 16, 11, 14, 24, 11, 0x753c2e, MAT_MATTE);
          vol.set(3, 27, 4, 0xc86432, MAT_EMISSIVE);
          return vol;
        }
      );
      cageGantry.position.set(Math.cos(ang) * roadR, 0, Math.sin(ang) * roadR);
      cageGantry.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(cageGantry);
    }
    return g;
  }
}

/**
 * 17) AlpineBlizzardMammothShrineArena — 雪山垭口猛犸象牙图腾环与暴风雪冰石古阵
 *     (Elite Stronghold, Radius 26.5m / Diameter 53.0m)
 */
export class AlpineBlizzardMammothShrineArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'alpine_blizzard_mammoth_shrine',
      nameZh: '雪山垭口猛犸象牙暴雪古阵',
      nameEn: 'Alpine Blizzard Mammoth-Tusk Totem Shrine Arena',
      arenaTier: 'elite_stronghold',
      terrainCausalDomain: 'alpine_snow_pass',
      defaultHostileFactionId: 'frostbone_titan_cult',
      defaultGrimProfileId: 'blizzard_mammoth_frost_gloom',
      defaultRadiusM: 26.5,
      innerClearRatio: 0.58,
      defaultBeaconArchetype: 'celestial_monolith_starring',
      preferredMechanismIds: [
        'mech_rotating_runic_obelisk',
        'mech_warhorn_signal_brazier',
        'mech_arcane_aegis_projector',
      ],
      mechanismCount: 3,
      loreZh: '耸立于极北雪山风口垭口的远古蛮族祭阵，八根巨大的弯曲猛犸象牙图腾与冰刻符石交错环列，终年回荡凛冽白毛风啸。',
      palette: {
        skirtStone: [0x2a3b4c, 0x1e2c3b, 0x374c61],
        floorPrimary: [0xd8e4ee, 0xc4d5e3, 0xe6eff7],
        floorSecondary: [0x5c7a96, 0x48637d],
        rimStone: [0x47627a, 0x364d63, 0x62829e],
        mortar: 0x1e2b36,
        accentEmissive: 0x90adb8,
        hasFloorCracksEmissive: true,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.24;
    const ringR = metrics.outerRadiusM - 2.6;

    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + Math.PI * 0.125;
      const isTusk = (i & 1) === 0;
      const totem = buildCachedArenaSubModuleMesh(
        isTusk ? 'arena_mod_alpine_mammoth_tusk_v15' : 'arena_mod_alpine_blizzard_icestone_v15',
        vs,
        { x: -8 * vs, y: -5 * vs, z: -8 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(16, 40, 16);
          vol.box(2, 0, 4, 13, 6, 13, 0x2c3f52, MAT_MATTE);
          vol.box(3, 6, 5, 12, 7, 12, 0xe2edf5, MAT_MATTE);
          if (isTusk) {
            // Colossal Curved Mammoth-Ivory Tusk bound with bronze collars & crimson hide war-pennant!
            for (let y = 7; y <= 37; y++) {
              const t = (y - 7) / 30;
              const curveZ = Math.round(10 - Math.sin(t * 1.35) * 7.5);
              const r = Math.max(1, Math.round(3.0 * (1 - t * 0.68)));
              const isCollar = y === 13 || y === 22;
              vol.box(
                8 - r,
                y,
                Math.max(1, curveZ - r),
                8 + r,
                y,
                Math.min(14, curveZ + r),
                isCollar ? 0xb47b38 : 0xebe5d5,
                isCollar ? MAT_METAL : MAT_MATTE
              );
            }
            // Hanging crimson shamanic hide banner
            vol.box(7, 15, 5, 9, 21, 5, 0x783e30, MAT_MATTE);
          } else {
            // Blizzard Ice-Stone Runic Monolith glowing with subzero cyan frost-core
            vol.box(4, 7, 6, 11, 29, 11, 0x3b5873, MAT_MATTE);
            vol.box(5, 30, 7, 10, 34, 10, 0x6387a6, MAT_MATTE);
            for (let ry = 10; ry <= 27; ry += 3) {
              vol.box(7, ry, 5, 8, ry + 1, 5, 0x90adb8, MAT_EMISSIVE);
            }
          }
          return vol;
        }
      );
      totem.position.set(Math.cos(ang) * ringR, 0, Math.sin(ang) * ringR);
      totem.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(totem);
    }
    return g;
  }
}

/**
 * 18) PlateauNomadYurtCaravanseraiArena — 断层高原草甸游牧圆顶毡帐营盘、拴马桩与篝火马奶酒席
 *     (Skirmish / Social, Radius 14.5m / Diameter 29.0m)
 */
export class PlateauNomadYurtCaravanseraiArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'plateau_nomad_yurt_caravanserai',
      nameZh: '断层高原游牧圆顶毡帐营盘',
      nameEn: 'Plateau Nomad Yurt Caravanserai & Horse-Post Arena',
      arenaTier: 'skirmish',
      terrainCausalDomain: 'fault_plateau_meadow',
      defaultRadiusM: 14.5,
      innerClearRatio: 0.58,
      defaultBeaconArchetype: 'ironpot_culinary_camp',
      preferredMechanismIds: ['mech_warhorn_signal_brazier'],
      mechanismCount: 1,
      loreZh: '扎营于断层高原辽阔草甸上的游牧氏族行营，三座织锦圆顶白毡帐呈品字拱卫篝火马奶酒席，外围立有雕花拴马木桩与饮马水槽。',
      palette: {
        skirtStone: [0x615746, 0x4f4638, 0x736855],
        floorPrimary: [0x757d4e, 0x687043, 0x848c5a],
        floorSecondary: [0x8c7a5e, 0x78684f],
        rimStone: [0x827765, 0x6e6454],
        mortar: 0x3d362b,
        accentEmissive: 0xf59e0b,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.18;
    const yurtR = metrics.outerRadiusM - 2.9;

    // 1. Three Domed Felt Nomad Yurts (游牧圆顶毡帐) along the NW, N & NE pasture arc
    for (let i = 0; i < 3; i++) {
      const ang = -Math.PI * 0.8 + i * (Math.PI * 0.3);
      const yurt = buildCachedArenaSubModuleMesh(
        `arena_mod_plateau_nomad_yurt_v15_${i & 1}`,
        vs,
        { x: -13 * vs, y: -3 * vs, z: -13 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(26, 26, 26);
          const cx = 12.5;
          const cz = 12.5;
          // Timber floor platform + sub-grade stone pad
          for (let z = 2; z <= 23; z++) {
            for (let x = 2; x <= 23; x++) {
              const d = Math.hypot(x - cx, z - cz);
              if (d <= 10.5) {
                vol.box(x, 0, z, x, 3, z, 0x5e5446, MAT_MATTE);
                if (d <= 9.6) {
                  // Cylindrical felt wall with ochre/crimson woven girth band
                  for (let y = 4; y <= 13; y++) {
                    if (d >= 8.2) {
                      const col = y === 12 || y === 7 ? 0x8c4a38 : 0xebe4d5;
                      vol.set(x, y, z, col, MAT_MATTE);
                    }
                  }
                  // Conical domed felt roof + wooden smoke-crown ring (Toono)
                  const domeH = Math.max(0, Math.round((1 - d / 9.8) * 8.5));
                  if (domeH > 0) {
                    const isCrown = d <= 2.4;
                    vol.set(x, 13 + domeH, z, isCrown ? 0x73462d : d >= 5.5 && d <= 6.4 ? 0x9e6b36 : 0xf0e9dd, MAT_MATTE);
                  }
                }
              }
            }
          }
          // Carved crimson-lacquered wooden yurt doorway facing arena center (-Z)
          vol.box(10, 4, 2, 15, 12, 4, 0x7a4430, MAT_MATTE);
          vol.set(12, 13, 2, 0xfbbf24, MAT_EMISSIVE);
          return vol;
        }
      );
      yurt.position.set(Math.cos(ang) * yurtR, 0, Math.sin(ang) * yurtR);
      yurt.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(yurt);
    }

    // 2. Carved Timber Horse-Tethering Posts (拴马桩), Water Troughs & Kumis Jar Table along South Arc
    for (let p = 0; p < 4; p++) {
      const ang = Math.PI * 0.16 + (p / 3) * Math.PI * 0.68;
      const post = buildCachedArenaSubModuleMesh(
        `arena_mod_nomad_horse_post_v15_${p & 1}`,
        vs,
        { x: -8 * vs, y: -3 * vs, z: -5 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(16, 18, 10);
          vol.box(1, 0, 2, 14, 3, 7, 0x5c5243, MAT_MATTE);
          // Twin carved horse-hitching posts + horizontal tie-rail
          vol.box(3, 3, 4, 4, 15, 5, 0x5c3a20, MAT_MATTE);
          vol.box(11, 3, 4, 12, 15, 5, 0x5c3a20, MAT_MATTE);
          vol.box(3, 12, 4, 12, 13, 5, 0x704828, MAT_MATTE);
          if ((p & 1) === 0) {
            // Kumis (mare's milk) ceramic amphora jars on low felt-covered banquet table
            vol.box(5, 4, 6, 10, 7, 8, 0x6e4728, MAT_MATTE);
            vol.box(6, 8, 7, 7, 10, 7, 0xe2ded5, MAT_MATTE);
            vol.box(9, 8, 7, 10, 10, 7, 0xe2ded5, MAT_MATTE);
          } else {
            // Timber horse watering trough
            vol.box(5, 4, 6, 10, 6, 8, 0x4a2f1a, MAT_MATTE);
            vol.box(6, 6, 7, 9, 6, 7, 0x587882, MAT_MATTE);
          }
          return vol;
        }
      );
      post.position.set(Math.cos(ang) * (metrics.outerRadiusM - 2.0), 0, Math.sin(ang) * (metrics.outerRadiusM - 2.0));
      post.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(post);
    }
    return g;
  }
}

/**
 * 19) LakesideSunkenTempleCausewayArena — 内陆大湖浅滩半沉湖水的古精灵白石神庙长堤
 *     (Elite Stronghold, Radius 25.5m / Diameter 51.0m)
 */
export class LakesideSunkenTempleCausewayArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'lakeside_sunken_temple_causeway',
      nameZh: '湖畔半沉古精灵白石神庙长堤',
      nameEn: 'Lakeside Sunken Elven White-Stone Temple Causeway Arena',
      arenaTier: 'elite_stronghold',
      terrainCausalDomain: 'inland_lakeside_shoal',
      defaultRadiusM: 25.5,
      innerClearRatio: 0.58,
      defaultBeaconArchetype: 'celestial_monolith_starring',
      preferredMechanismIds: [
        'mech_sluice_floodgate_wheel',
        'mech_astral_sun_mirror_dial',
        'mech_ancient_elevating_altar',
      ],
      mechanismCount: 3,
      loreZh: '自内陆大湖芦苇浅滩延伸入水的第一纪元古精灵白石神庙长堤，洁白凹槽大理石柱半浸于碧蓝湖水之中，倒映星辰月弧。',
      palette: {
        skirtStone: [0x5c737d, 0x495e68, 0x738c96],
        floorPrimary: [0xe4e8ec, 0xd5dce3, 0xf0f4f8],
        floorSecondary: [0x2b7a94, 0x1f627a],
        rimStone: [0xcfd8e0, 0xb8c4cf, 0xe8eef2],
        mortar: 0x7b93a1,
        metal: 0xc49c42,
        accentEmissive: 0x92aebd,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.22;
    const colonnadeR = metrics.outerRadiusM - 2.6;

    // Half-submerged High-Elven White-Marble Moon-Arch Colonnade Bays & Shallow Water Basins
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2;
      if (i === 2 || i === 7) continue; // Causeway entry approaches
      const archBay = buildCachedArenaSubModuleMesh(
        `arena_mod_lakeside_elven_colonnade_v15_${i % 3}`,
        vs,
        { x: -10 * vs, y: -4 * vs, z: -5 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(20, 36, 10);
          // Half-submerged shallow azure water pool & white-marble causeway curb
          vol.box(1, 0, 1, 18, 4, 8, 0x627c87, MAT_MATTE);
          vol.box(2, 4, 2, 17, 4, 7, 0x4b707d, MAT_MATTE);
          // Twin fluted white-marble elven columns with gold lotus collars
          const rightTop = i % 3 === 1 ? 19 : 28; // Gracefully broken ruin variation
          vol.box(3, 4, 4, 5, 28, 6, 0xe8edf2, MAT_MATTE);
          vol.box(3, 6, 4, 5, 6, 6, 0xd4af37, MAT_METAL);
          vol.box(14, 4, 4, 16, rightTop, 6, 0xe8edf2, MAT_MATTE);
          vol.box(14, 6, 4, 16, 6, 6, 0xd4af37, MAT_METAL);
          if (rightTop >= 28) {
            // Soaring High-Elven Moon-Arch entablature
            for (let ax = 4; ax <= 15; ax++) {
              const rise = Math.round(Math.sin(((ax - 4) / 11) * Math.PI) * 5);
              vol.box(ax, 28 + rise, 4, ax, 30 + rise, 6, 0xdde5ec, MAT_MATTE);
            }
            vol.set(9, 34, 5, 0x92aebd, MAT_EMISSIVE);
          } else {
            // Fallen marble drum resting in shallow lake water
            vol.box(11, 5, 6, 15, 7, 8, 0xd5dde6, MAT_MATTE);
          }
          return vol;
        }
      );
      archBay.position.set(Math.cos(ang) * colonnadeR, 0, Math.sin(ang) * colonnadeR);
      archBay.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(archBay);
    }
    return g;
  }
}

/**
 * 20) AbandonedDwarvenQuarryPitArena — 山丘矿脉阶梯状采石深坑、木制滑轮吊车与散落巨石掩体
 *     (Elite Stronghold, Radius 26.0m / Diameter 52.0m)
 */
export class AbandonedDwarvenQuarryPitArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'abandoned_dwarven_quarry_pit',
      nameZh: '山丘废弃矮人阶梯采石深坑',
      nameEn: 'Abandoned Dwarven Stepped Quarry Pit & Derrick Crane Arena',
      arenaTier: 'elite_stronghold',
      terrainCausalDomain: 'mountain_ore_quarry',
      defaultRadiusM: 26.0,
      innerClearRatio: 0.56,
      defaultBeaconArchetype: 'amber_round_table_scales',
      preferredMechanismIds: [
        'mech_clockwork_steam_winch_derrick',
        'mech_dwarven_ore_crane',
        'mech_collapsed_drawbridge_ramp',
      ],
      mechanismCount: 3,
      loreZh: '依西境山丘矿脉层层向下开凿的阶梯状花岗岩采石深坑，坑沿高耸木制滑轮吊车与铁索绞盘，坑底散落方整切石巨岩掩体。',
      palette: {
        skirtStone: [0x4f4a43, 0x3f3b35, 0x615b52],
        floorPrimary: [0x787166, 0x6b645a, 0x877f73],
        floorSecondary: [0x59534b, 0x4a453e],
        rimStone: [0x8c8478, 0x756e64, 0x9e9588],
        mortar: 0x2e2b26,
        timber: [0x613f24, 0x4d311b, 0x754d2d],
        metal: 0x333a42,
        accentEmissive: 0xf59e0b,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.24;
    const benchR = metrics.outerRadiusM - 2.8;

    // 1. Twin Towering Timber A-Frame Pulley Derrick Cranes (木制滑轮吊车) with Suspended Granite Blocks
    for (const ang of [-Math.PI * 0.68, -Math.PI * 0.22]) {
      const crane = buildCachedArenaSubModuleMesh(
        'arena_mod_quarry_pulley_derrick_crane_v15',
        vs,
        { x: -10 * vs, y: -4 * vs, z: -12 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(20, 42, 24);
          // Stepped quarry rock terrace bench
          vol.box(2, 0, 8, 17, 7, 22, 0x665f56, MAT_MATTE);
          vol.box(3, 7, 11, 16, 12, 22, 0x787066, MAT_MATTE);
          // Timber winch drum & A-frame angled jib boom jutting over the quarry pit (-Z)
          vol.box(6, 12, 16, 13, 16, 20, 0x4a2f1a, MAT_MATTE);
          for (let s = 0; s <= 24; s++) {
            const t = s / 24;
            const by = Math.round(13 + t * 25);
            const bz = Math.round(15 - t * 12);
            const spread = Math.max(1, Math.round((1 - t) * 4));
            vol.box(10 - spread, by, bz, 10 - spread + 1, by + 1, bz + 1, 0x5e3c22, MAT_MATTE);
            vol.box(10 + spread, by, bz, 10 + spread + 1, by + 1, bz + 1, 0x5e3c22, MAT_MATTE);
          }
          // Iron pulley wheel + taut hoist chain + suspended chiseled granite block!
          vol.box(9, 36, 2, 11, 39, 4, 0x333a42, MAT_METAL);
          vol.box(10, 21, 3, 10, 35, 3, 0x262b30, MAT_METAL);
          vol.box(7, 15, 1, 13, 20, 5, 0x948c7e, MAT_MATTE);
          vol.set(10, 39, 2, 0xfbbf24, MAT_EMISSIVE);
          return vol;
        }
      );
      crane.position.set(Math.cos(ang) * benchR, 0, Math.sin(ang) * benchR);
      crane.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(crane);
    }

    // 2. Stepped Excavated Quarry Benches & Rusted Minecart Rail Segments around Remaining Rim
    for (let i = 0; i < 7; i++) {
      const ang = Math.PI * 0.05 + (i / 6) * Math.PI * 0.92;
      const bench = buildCachedArenaSubModuleMesh(
        `arena_mod_quarry_stepped_bench_v15_${i & 1}`,
        vs,
        { x: -10 * vs, y: -4 * vs, z: -6 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(20, 20, 12);
          // 3 crisp excavated quarry rock ledges
          vol.box(0, 0, 2, 19, 6, 11, 0x5e584f, MAT_MATTE);
          vol.box(1, 6, 5, 18, 11, 11, 0x70695e, MAT_MATTE);
          vol.box(2, 11, 8, 17, 16, 11, 0x857d70, MAT_MATTE);
          if ((i & 1) === 0) {
            // Rusted iron minecart rail sleepers along lower bench
            vol.box(2, 7, 3, 17, 7, 3, 0x333a42, MAT_METAL);
          }
          return vol;
        }
      );
      bench.position.set(Math.cos(ang) * benchR, 0, Math.sin(ang) * benchR);
      bench.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(bench);
    }
    return g;
  }

  buildTacticalCoverAndPlatforms(metrics, mats, rng) {
    // Scattered Chiseled Granite Quarry Boulder Cover Blocks (散落巨石掩体) outside innerClearRadiusM
    const coverGroup = new THREE.Group();
    coverGroup.name = 'arena_quarry_boulder_cover';
    const vs = 0.22;
    const coverR = metrics.innerClearRadiusM + 1.8;
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.35;
      const boulder = buildCachedArenaSubModuleMesh(
        `arena_mod_quarry_ashlar_boulder_v15_${i & 1}`,
        vs,
        { x: -7 * vs, y: -3 * vs, z: -5 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(14, 15, 10);
          vol.box(1, 0, 1, 12, 8, 8, 0x827a6e, MAT_MATTE);
          vol.box(3, 8, 2, 9, 13, 7, 0x948b7e, MAT_MATTE);
          // Iron splitting-wedge chisels driven into the stone seam
          vol.set(6, 8, 1, 0x333a42, MAT_METAL);
          vol.set(8, 8, 1, 0x333a42, MAT_METAL);
          return vol;
        }
      );
      boulder.position.set(Math.cos(ang) * coverR, 0, Math.sin(ang) * coverR);
      boulder.rotation.y = -ang + (rng.next() - 0.5) * 0.25;
      coverGroup.add(boulder);
    }
    return coverGroup;
  }
}

/**
 * 21) CoastalCliffBeaconSiegeArena — 南部海蚀崖顶遭黑帆海盗围攻的残破海岸烽火台战场
 *     (Elite Stronghold, Radius 25.0m / Diameter 50.0m)
 */
export class CoastalCliffBeaconSiegeArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'coastal_cliff_beacon_siege',
      nameZh: '海蚀崖顶残破烽火台围城战场',
      nameEn: 'Coastal Sea-Cliff Ruined Signal-Beacon Pirate Siege Arena',
      arenaTier: 'elite_stronghold',
      terrainCausalDomain: 'coastal_cliff_headland',
      defaultHostileFactionId: 'blackwake_syndicate',
      defaultGrimProfileId: 'corsair_brine_fog_wreckage',
      defaultRadiusM: 25.0,
      innerClearRatio: 0.58,
      defaultBeaconArchetype: 'crimson_anomaly_rift',
      preferredMechanismIds: [
        'mech_warhorn_signal_brazier',
        'mech_corsair_coastal_cannon_battery',
        'mech_coastal_harbor_capstan_crane',
      ],
      mechanismCount: 3,
      loreZh: '耸立于南部海蚀断崖岬角之巅的残破八角石砌海防烽火台，崖缘胸墙挂满黑帆海盗抛射的三爪登崖铁抓钩与麻绳云梯，火盆烈焰在海雾中猎猎作响。',
      palette: {
        skirtStone: [0x2c363d, 0x20282e, 0x38454d],
        floorPrimary: [0x6b767d, 0x5c676e, 0x7c888f],
        floorSecondary: [0x4c565c, 0x3e474d],
        rimStone: [0x828e96, 0x6d7980, 0x95a2ab],
        mortar: 0x273136,
        timber: [0x543822, 0x422b19, 0x69472c],
        metal: 0x2b333b,
        accentEmissive: 0xf97316,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.24;
    const rimR = metrics.outerRadiusM - 2.9;

    // 1. Ruined Octagonal Coastal Stone Signal-Beacon Watchtower on the Seaward Cliff Crest
    const beaconTower = buildCachedArenaSubModuleMesh(
      'arena_mod_coastal_cliff_beacon_tower_v15',
      vs,
      { x: -16 * vs, y: -5 * vs, z: -13 * vs },
      mats,
      () => {
        const vol = new MicroVoxelVolume(32, 52, 26);
        // Sub-grade sea-cliff granite plinth & battered octagonal tower base
        vol.box(3, 0, 3, 28, 7, 22, 0x39464f, MAT_MATTE);
        for (let y = 7; y <= 36; y++) {
          const t = (y - 7) / 29;
          const rad = Math.max(6.2, 10.2 - t * 2.2);
          // Irregular siege breach notch on upper eastern wall
          for (let z = 3; z <= 22; z++) {
            for (let x = 4; x <= 27; x++) {
              const d = Math.hypot(x - 15.5, z - 12.5);
              if (d <= rad && d >= rad - 2.3) {
                if (y > 26 && x > 20 && z < 11) continue;
                const col = ((x + y + z) & 1) ? 0x76838c : 0x626e75;
                vol.set(x, y, z, col, MAT_MATTE);
              }
            }
          }
          if (y === 20 || y === 34) {
            vol.cylinder(15.5, 12.5, y, y, rad - 1.8, rad - 1.8, 0x525d63, MAT_MATTE);
          }
        }
        // Broken crenellated merlons + massive black-iron coastal warning signal fire cauldron
        for (let m = 0; m < 6; m++) {
          const ma = (m / 6) * Math.PI * 2;
          const mx = Math.round(15.5 + Math.cos(ma) * 7.2);
          const mz = Math.round(12.5 + Math.sin(ma) * 7.2);
          vol.box(mx - 1, 37, mz - 1, mx + 1, 40, mz + 1, 0x839099, MAT_MATTE);
        }
        vol.box(12, 35, 9, 19, 41, 16, 0x262e36, MAT_METAL);
        vol.box(13, 41, 10, 18, 46, 15, 0xf97316, MAT_EMISSIVE);
        vol.box(14, 46, 11, 17, 49, 14, 0xebd298, MAT_EMISSIVE);
        return vol;
      }
    );
    beaconTower.position.set(0, 0, -rimR);
    g.add(beaconTower);

    // 2. Sea-Cliff Breastwork Parapets Besieged by Blacksail Grappling-Hook Scaling Ladders
    for (let i = 0; i < 6; i++) {
      const ang = Math.PI * 0.08 + (i / 5) * Math.PI * 0.84;
      const cliffWall = buildCachedArenaSubModuleMesh(
        `arena_mod_cliff_grappling_parapet_v15_${i & 1}`,
        vs,
        { x: -11 * vs, y: -5 * vs, z: -7 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(22, 26, 14);
          // Cliff-edge stone parapet + sub-grade cliff overhang
          vol.box(1, 0, 3, 20, 6, 12, 0x35424a, MAT_MATTE);
          vol.box(1, 6, 4, 20, 14, 8, 0x6e7b82, MAT_MATTE);
          vol.box(2, 14, 4, 7, 18, 8, 0x808d96, MAT_MATTE);
          vol.box(13, 14, 4, 18, 17, 8, 0x808d96, MAT_MATTE);
          // Pirate 3-prong black-iron boarding grappling hook biting over parapet & hemp scaling ladder
          vol.box(9, 14, 3, 12, 16, 9, 0x232a30, MAT_METAL);
          vol.set(9, 13, 2, 0x232a30, MAT_METAL);
          vol.set(12, 13, 2, 0x232a30, MAT_METAL);
          for (let ly = 0; ly <= 13; ly++) {
            vol.set(9, ly, 12, 0x6b4a2b, MAT_MATTE);
            vol.set(12, ly, 12, 0x6b4a2b, MAT_MATTE);
            if (ly % 3 === 0) {
              vol.box(9, ly, 12, 12, ly, 12, 0x855e39, MAT_MATTE);
            }
          }
          if ((i & 1) === 0) {
            // Corsair black boarding pike & eerie sea-lantern
            vol.box(19, 6, 5, 19, 24, 5, 0x262e36, MAT_METAL);
            vol.box(16, 18, 5, 18, 23, 5, 0x131920, MAT_MATTE);
            vol.set(19, 24, 5, 0x6d9991, MAT_EMISSIVE);
          }
          return vol;
        }
      );
      cliffWall.position.set(Math.cos(ang) * rimR, 0, Math.sin(ang) * rimR);
      cliffWall.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
      g.add(cliffWall);
    }
    return g;
  }

  buildTacticalCoverAndPlatforms(metrics, mats, rng) {
    const coverGroup = new THREE.Group();
    coverGroup.name = 'arena_cliff_siege_mantlets';
    const vs = 0.20;
    const coverR = metrics.innerClearRadiusM + 1.9;
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.28;
      const mantlet = buildCachedArenaSubModuleMesh(
        `arena_mod_cliff_mantlet_cover_v15_${i & 1}`,
        vs,
        { x: -7 * vs, y: -3 * vs, z: -5 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(14, 15, 10);
          vol.box(1, 0, 1, 12, 4, 8, 0x5d6970, MAT_MATTE);
          if ((i & 1) === 0) {
            // Sloped garrison timber arrow-mantlet shield & tar fire-pot
            for (let y = 4; y <= 12; y++) {
              const zOff = 2 + Math.floor((y - 4) * 0.35);
              vol.box(2, y, zOff, 11, y, zOff + 1, 0x593a22, MAT_MATTE);
            }
            vol.box(4, 8, 2, 9, 8, 3, 0x2b333b, MAT_METAL);
          } else {
            // Fallen octagonal tower masonry block & glowing pitch brazier
            vol.box(2, 4, 2, 9, 10, 7, 0x77848c, MAT_MATTE);
            vol.box(10, 4, 3, 12, 7, 6, 0x262e36, MAT_METAL);
            vol.set(11, 8, 4, 0xf97316, MAT_EMISSIVE);
          }
          return vol;
        }
      );
      mantlet.position.set(Math.cos(ang) * coverR, 0, Math.sin(ang) * coverR);
      mantlet.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang)) + (rng.next() - 0.5) * 0.16;
      coverGroup.add(mantlet);
    }
    return coverGroup;
  }
}

/**
 * 22) RiverFordStoneCausewayArena — 主河浅滩古渡口半淹水石板涉水漫水坝与两岸桥头堡阵地
 *     (Elite Stronghold, Radius 24.5m / Diameter 49.0m)
 */
export class RiverFordStoneCausewayArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'river_ford_stone_causeway',
      nameZh: '主河浅滩古渡口漫水石坝战场',
      nameEn: 'Main-River Shallow Ford Stone Causeway & Twin Bridgehead Arena',
      arenaTier: 'elite_stronghold',
      terrainCausalDomain: 'river_ford_crossing',
      defaultHostileFactionId: 'ironjaw_orc_raiders',
      defaultGrimProfileId: 'orc_highway_pillage_smoke',
      defaultRadiusM: 24.5,
      innerClearRatio: 0.58,
      defaultBeaconArchetype: 'amber_round_table_scales',
      preferredMechanismIds: [
        'mech_sluice_floodgate_wheel',
        'mech_highway_toll_barrier_gate',
        'mech_collapsed_drawbridge_ramp',
      ],
      mechanismCount: 3,
      loreZh: '横跨主河中游浅滩的古帝国半淹水青石板漫水长坝，上下游砌有三角形分水石棱墩劈开碧绿急流，东西两岸耸立石木桥头哨堡与拦河铁索绞盘。',
      palette: {
        skirtStone: [0x3d4f54, 0x2f3e42, 0x4d6269],
        floorPrimary: [0x6e7b80, 0x5e6b70, 0x808e94],
        floorSecondary: [0x247287, 0x1c5d70],
        rimStone: [0x858f8f, 0x707a7a, 0x98a3a3],
        mortar: 0x334447,
        timber: [0x5e3e24, 0x4a301b, 0x734d2e],
        metal: 0x2f3740,
        accentEmissive: 0xf59e0b,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.23;
    const bankR = metrics.outerRadiusM - 2.8;

    // 1. Twin Opposing Stone-and-Timber Bridgehead Watch-Redoubts (West & East Riverbanks)
    for (const side of [-1, 1]) {
      const bridgehead = buildCachedArenaSubModuleMesh(
        `arena_mod_river_ford_bridgehead_v15_${side < 0 ? 0 : 1}`,
        vs,
        { x: -13 * vs, y: -5 * vs, z: -14 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(26, 36, 28);
          // Battered river-cobble bastion foundation & stone watch-redoubt gateway
          vol.box(2, 0, 3, 23, 8, 24, 0x4b5c61, MAT_MATTE);
          vol.box(3, 8, 4, 22, 18, 9, 0x7c8787, MAT_MATTE);
          vol.box(3, 8, 18, 22, 18, 23, 0x7c8787, MAT_MATTE);
          // Timber upper sentry gallery bridging the causeway gate
          vol.box(4, 18, 3, 21, 24, 24, 0x5c3c22, MAT_MATTE);
          for (let z = 4; z <= 23; z += 4) {
            vol.box(3, 24, z, 22, 27, z + 1, 0x6e4829, MAT_MATTE);
          }
          // Heavy iron river-chain boom capstan & ford navigation lantern
          vol.box(11, 8, 1, 14, 14, 3, 0x2e3640, MAT_METAL);
          vol.box(12, 27, 2, 13, 31, 3, 0x2e3640, MAT_METAL);
          vol.box(11, 31, 1, 14, 34, 4, 0xfbbf24, MAT_EMISSIVE);
          return vol;
        }
      );
      bridgehead.position.set(side * bankR, 0, 0);
      bridgehead.rotation.y = side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      g.add(bridgehead);
    }

    // 2. Six Half-Submerged Triangular Cutwater Weir Piers & Shallow Riffle Spillways (Upstream & Downstream)
    for (const zSide of [-1, 1]) {
      for (let k = -1; k <= 1; k++) {
        const ang = (zSide < 0 ? -Math.PI * 0.5 : Math.PI * 0.5) + k * 0.42;
        const cutwater = buildCachedArenaSubModuleMesh(
          `arena_mod_ford_cutwater_pier_v15_${(k + 2) & 1}`,
          vs,
          { x: -9 * vs, y: -4 * vs, z: -8 * vs },
          mats,
          () => {
            const vol = new MicroVoxelVolume(18, 20, 16);
            // Shallow turquoise ford spillway apron + white foam riffle crest
            vol.box(0, 0, 1, 17, 4, 14, 0x3b4e54, MAT_MATTE);
            vol.box(1, 4, 2, 16, 5, 13, 0x217085, MAT_MATTE);
            vol.box(2, 5, 11, 15, 5, 12, 0xcad6dc, MAT_MATTE);
            // Triangular V-prow stone cutwater pier splitting the current (+Z outward)
            for (let z = 3; z <= 13; z++) {
              const halfW = Math.max(1, Math.round((14 - z) * 0.48));
              vol.box(9 - halfW, 5, z, 9 + halfW, 13, z, 0x828c8c, MAT_MATTE);
            }
            // Iron barge-mooring bollard ring & warm ford guide lantern
            vol.box(8, 13, 5, 10, 17, 7, 0x2f3740, MAT_METAL);
            vol.set(9, 18, 6, 0xd9a84e, MAT_EMISSIVE);
            return vol;
          }
        );
        cutwater.position.set(Math.cos(ang) * (bankR - 0.8), 0, Math.sin(ang) * (bankR - 0.8));
        cutwater.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
        g.add(cutwater);
      }
    }
    return g;
  }

  buildTacticalCoverAndPlatforms(metrics, mats, rng) {
    const coverGroup = new THREE.Group();
    coverGroup.name = 'arena_ford_stepping_bollards';
    const vs = 0.20;
    const coverR = metrics.innerClearRadiusM + 1.8;
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.42;
      const bollard = buildCachedArenaSubModuleMesh(
        `arena_mod_ford_bollard_cover_v15_${i & 1}`,
        vs,
        { x: -6 * vs, y: -3 * vs, z: -6 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(12, 14, 12);
          vol.box(1, 0, 1, 10, 4, 10, 0x4d6066, MAT_MATTE);
          vol.box(2, 4, 2, 9, 4, 9, 0x25748a, MAT_MATTE);
          vol.box(3, 4, 3, 8, 11, 8, 0x838f8f, MAT_MATTE);
          vol.box(2, 8, 5, 9, 9, 6, 0x2f3740, MAT_METAL);
          return vol;
        }
      );
      bollard.position.set(Math.cos(ang) * coverR, 0, Math.sin(ang) * coverR);
      bollard.rotation.y = -ang + (rng.next() - 0.5) * 0.2;
      coverGroup.add(bollard);
    }
    return coverGroup;
  }
}

/**
 * 23) RuinedAqueductPillarsAmbushArena — 冲积平原高架渠下高耸古帝国断拱引水渠巨柱掩体伏击战场
 *     (Elite Stronghold, Radius 26.5m / Diameter 53.0m)
 */
export class RuinedAqueductPillarsAmbushArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'ruined_aqueduct_pillars_ambush',
      nameZh: '冲积平原古帝国断拱高架引水渠战场',
      nameEn: 'Alluvial Plain Ruined Imperial Double-Tier Aqueduct Ambush Arena',
      arenaTier: 'elite_stronghold',
      terrainCausalDomain: 'alluvial_aqueduct_plain',
      defaultHostileFactionId: 'ironjaw_orc_raiders',
      defaultGrimProfileId: 'orc_highway_pillage_smoke',
      defaultRadiusM: 26.5,
      innerClearRatio: 0.58,
      defaultBeaconArchetype: 'crimson_anomaly_rift',
      preferredMechanismIds: [
        'mech_colossal_siege_ballista',
        'mech_counterweight_trebuchet',
        'mech_collapsed_drawbridge_ramp',
      ],
      mechanismCount: 3,
      loreZh: '横亘于开阔冲积平原上的第一纪元古帝国双层石砌高架引水渠残跨，拔地十三米的巨型方柱托举着断裂半圆石拱与渗水引水槽，地面散落倾塌拱心巨石掩体。',
      palette: {
        skirtStone: [0x5e584b, 0x4d483d, 0x70695a],
        floorPrimary: [0x8c8270, 0x7d7362, 0x9c917e],
        floorSecondary: [0x5d664c, 0x6b6354],
        rimStone: [0xb0a38c, 0x998d77, 0xc2b59d],
        mortar: 0x474136,
        timber: [0x634227, 0x4f341e, 0x785130],
        metal: 0x363c42,
        accentEmissive: 0xf97316,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.25;
    const arcadeR = metrics.outerRadiusM - 2.9;

    // Eight Soaring Double-Tier Broken-Arch Imperial Aqueduct Arcade Bays flanking the Plain Corridor
    for (let i = 0; i < 10; i++) {
      if (i === 0 || i === 5) continue; // Open plain caravan road entrances
      const ang = (i / 10) * Math.PI * 2;
      const variant = i % 3;
      const bay = buildCachedArenaSubModuleMesh(
        `arena_mod_imperial_aqueduct_bay_v15_${variant}`,
        vs,
        { x: -14 * vs, y: -5 * vs, z: -7 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(28, 54, 14);
          // Twin monumental stepped travertine square piers
          vol.box(1, 0, 2, 9, 7, 11, 0x786f5e, MAT_MATTE);
          vol.box(18, 0, 2, 26, 7, 11, 0x786f5e, MAT_MATTE);
          vol.box(2, 7, 3, 8, 30, 10, 0xa89b84, MAT_MATTE);
          const rightPierTop = variant === 2 ? 22 : 30;
          vol.box(19, 7, 3, 25, rightPierTop, 10, 0xa89b84, MAT_MATTE);
          // Pier cornice capitals & moss weathering
          vol.box(1, 29, 2, 9, 31, 11, 0xbdb098, MAT_MATTE);
          vol.box(2, 12, 3, 3, 18, 10, 0x4f663f, MAT_MATTE);

          // Lower tier semicircular Roman masonry arch (intact or cantilevered broken span!)
          const maxArchX = variant === 2 ? 15 : 19;
          for (let ax = 8; ax <= maxArchX; ax++) {
            const norm = (ax - 13.5) / 6.0;
            const archRise = Math.round(Math.sqrt(Math.max(0, 1 - norm * norm)) * 7.0);
            vol.box(ax, 23 + archRise, 4, ax, 30, 9, ((ax & 1) ? 0xb5a890 : 0x9e927c), MAT_MATTE);
          }

          // Upper tier smaller aqueduct arcade & stone water-channel flume trough
          if (variant !== 2) {
            vol.box(19, 29, 2, 26, 31, 11, 0xbdb098, MAT_MATTE);
            vol.box(3, 31, 4, 7, 45, 9, 0xad9f87, MAT_MATTE);
            vol.box(12, 31, 4, 15, 45, 9, 0xad9f87, MAT_MATTE);
            const upperEnd = variant === 1 ? 18 : 24;
            if (variant === 0) {
              vol.box(20, 31, 4, 24, 45, 9, 0xad9f87, MAT_MATTE);
            }
            vol.box(2, 45, 3, upperEnd, 50, 10, 0xb8aa92, MAT_MATTE);
            // Residual azure spring water channel inside top aqueduct flume
            vol.box(3, 48, 5, upperEnd - 1, 49, 8, 0x587882, MAT_MATTE);
            vol.set(13, 51, 6, 0xf97316, MAT_EMISSIVE);
          }
          return vol;
        }
      );
      bay.position.set(Math.cos(ang) * arcadeR, 0, Math.sin(ang) * arcadeR);
      bay.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(bay);
    }
    return g;
  }

  buildTacticalCoverAndPlatforms(metrics, mats, rng) {
    const coverGroup = new THREE.Group();
    coverGroup.name = 'arena_aqueduct_fallen_pillars';
    const vs = 0.22;
    const coverR = metrics.innerClearRadiusM + 2.0;
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.33;
      const fallenBlock = buildCachedArenaSubModuleMesh(
        `arena_mod_aqueduct_fallen_voussoir_v15_${i & 1}`,
        vs,
        { x: -8 * vs, y: -3 * vs, z: -6 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(16, 16, 12);
          // Half-buried fallen square aqueduct pillar drum & broken U-shaped stone water-trough
          vol.box(1, 0, 1, 14, 7, 10, 0x998d77, MAT_MATTE);
          if ((i & 1) === 0) {
            vol.box(2, 7, 2, 13, 12, 4, 0xb0a38c, MAT_MATTE);
            vol.box(2, 7, 8, 13, 12, 10, 0xb0a38c, MAT_MATTE);
            vol.box(4, 7, 5, 11, 8, 7, 0x4f663f, MAT_MATTE);
          } else {
            vol.box(3, 7, 3, 11, 14, 8, 0xa89b84, MAT_MATTE);
            vol.box(3, 11, 3, 5, 14, 8, 0x556e44, MAT_MATTE);
          }
          return vol;
        }
      );
      fallenBlock.position.set(Math.cos(ang) * coverR, 0, Math.sin(ang) * coverR);
      fallenBlock.rotation.y = -ang + (rng.next() - 0.5) * 0.28;
      coverGroup.add(fallenBlock);
    }
    return coverGroup;
  }
}

/**
 * 24) VolcanicLavaSpanTitanArena — 东北活火山熔岩河上跨越炽热赤金岩浆河道的直径 86m 玄武岩天然石梁巨神决战场
 *     (Colossal World Boss, Exact Diameter 86.0m / Radius 43.0m, Central Open Basalt Span Deck 50.0m!)
 */
export class VolcanicLavaSpanTitanArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'volcanic_lava_span_titan',
      nameZh: '活火山熔岩河八十六米玄武岩天梁巨神战场',
      nameEn: 'Active Volcano Molten Lava-River 86m Basalt Natural-Span Titan Arena',
      arenaTier: 'colossal_world_boss',
      terrainCausalDomain: 'volcanic_lava_river_span',
      defaultHostileFactionId: 'cinder_crown_cabal',
      defaultGrimProfileId: 'volcanic_ember_ash_sacrifice',
      defaultRadiusM: 43.0, // Exact 86.0m Diameter!
      innerClearRatio: 25.0 / 43.0, // Exact 50.0m Central Unobstructed Basalt Titan Span Deck!
      defaultBeaconArchetype: 'crimson_anomaly_rift',
      preferredMechanismIds: [
        'mech_volcanic_magma_sluice_channel',
        'mech_dragon_binding_chain_pylon',
        'mech_pressure_flame_jet',
        'mech_dragon_binding_chain_pylon',
      ],
      mechanismCount: 4,
      loreZh: '横跨东北活火山沸腾赤金岩浆河道的直径八十六米太古六方柱状节理玄武岩天然巨梁，石梁两侧翻涌刺目熔岩激流，四角耸立黑曜岩巨牙与缚神铁链桩。',
      palette: {
        skirtStone: [0x171419, 0x100d12, 0x211c24],
        floorPrimary: [0x242028, 0x1c1820, 0x2e2833],
        floorSecondary: [0x3b1914, 0x29110e],
        rimStone: [0x2f2936, 0x211d26, 0x3d3545],
        mortar: 0x3d1e18,
        metal: 0x2b2426,
        accentEmissive: 0xc95e28,
        hasFloorCracksEmissive: true,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.30;
    const gorgeR = metrics.outerRadiusM - 4.6;

    // 1. Twin Flanking Incandescent Crimson-Gold Molten Lava River Gorge Trenches & Natural Basalt Arch Ribs
    for (const side of [-1, 1]) {
      for (let k = -1; k <= 1; k++) {
        const ang = (side < 0 ? -Math.PI * 0.5 : Math.PI * 0.5) + k * 0.34;
        const lavaTrench = buildCachedArenaSubModuleMesh(
          `arena_mod_lava_span_magma_trench_v15_${(k + 2) & 1}`,
          vs,
          { x: -15 * vs, y: -8 * vs, z: -10 * vs },
          mats,
          () => {
            const vol = new MicroVoxelVolume(30, 38, 20);
            // Deep basalt magma riverbed + roaring incandescent crimson-gold molten lava torrent!
            vol.box(0, 0, 1, 29, 6, 18, 0x141016, MAT_MATTE);
            for (let z = 3; z <= 16; z++) {
              for (let x = 1; x <= 28; x++) {
                const wave = Math.sin(x * 0.45 + z * 0.6);
                const lavaHex = wave > 0.45 ? 0xe6b450 : wave > -0.15 ? 0xd47632 : 0xa84828;
                vol.box(x, 6, z, x, 8, z, lavaHex, MAT_EMISSIVE);
              }
            }
            // Overarching natural basalt stone-beam haunch ribs & stepped hexagonal basalt organ-pipe columns
            for (let x = 2; x <= 27; x += 4) {
              const colH = 15 + ((x * 7) % 16);
              vol.box(x, 8, 14, x + 2, colH, 18, ((x & 1) ? 0x26212b : 0x1c1821), MAT_MATTE);
              if (colH > 22) {
                vol.set(x + 1, colH + 1, 15, 0xc95e28, MAT_EMISSIVE);
              }
            }
            // Inner stone-beam bridge curb overhanging the molten lava river (-Z inward)
            vol.box(1, 9, 1, 28, 13, 5, 0x2c2633, MAT_MATTE);
            return vol;
          }
        );
        lavaTrench.position.set(Math.cos(ang) * gorgeR, 0, Math.sin(ang) * gorgeR);
        lavaTrench.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
        g.add(lavaTrench);
      }
    }

    // 2. Eight Towering Hexagonal-Basalt & Jagged Obsidian Span Abutment Fangs Framing the Two Bridgeheads
    const abutmentAngles = [
      -0.36, 0.36,
      Math.PI - 0.36, Math.PI + 0.36,
      -0.68, 0.68,
      Math.PI - 0.68, Math.PI + 0.68,
    ];
    for (let i = 0; i < abutmentAngles.length; i++) {
      const ang = abutmentAngles[i];
      const fang = buildCachedArenaSubModuleMesh(
        `arena_mod_lava_span_basalt_abutment_v15_${i & 1}`,
        vs,
        { x: -13 * vs, y: -8 * vs, z: -12 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(26, 62, 24);
          const peakH = (i & 1) === 0 ? 58 : 50;
          // Clustered hexagonal basalt columns + upturned magma-veined obsidian spire
          for (const [cx, cz, hScale] of [[8, 13, 0.48], [18, 14, 0.56], [13, 17, 0.72]]) {
            const topY = Math.round(peakH * hScale);
            vol.cylinder(cx, cz, 0, topY, 3.6, 3.6, 0x241f29, MAT_MATTE);
          }
          for (let y = 0; y < peakH; y++) {
            const t = y / peakH;
            const rad = Math.max(1.8, 9.6 * (1 - t * 0.78));
            const outZ = 9 + Math.round(t * 9);
            vol.cylinder(13, outZ, y, y, rad, rad, ((y & 1) ? 0x1d1822 : 0x2b2430), MAT_MATTE);
            if (y >= 9 && y <= peakH - 8 && y % 3 === 0) {
              vol.set(13, y, Math.max(1, Math.round(outZ - rad + 0.8)), y % 6 === 0 ? 0xe6b450 : 0xc85828, MAT_EMISSIVE);
            }
          }
          return vol;
        }
      );
      fang.position.set(Math.cos(ang) * (gorgeR - 0.5), 0, Math.sin(ang) * (gorgeR - 0.5));
      fang.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
      g.add(fang);
    }
    return g;
  }

  buildTacticalCoverAndPlatforms(metrics, mats, rng) {
    const coverGroup = new THREE.Group();
    coverGroup.name = 'arena_basalt_column_clusters';
    const vs = 0.25;
    // Strictly outside 50.0m central Titan clear deck (innerClearRadiusM = 25.0m)
    const coverR = metrics.innerClearRadiusM + 2.8;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + Math.PI * 0.125;
      const cluster = buildCachedArenaSubModuleMesh(
        `arena_mod_hex_basalt_cluster_v15_${i & 1}`,
        vs,
        { x: -8 * vs, y: -4 * vs, z: -7 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(16, 18, 14);
          vol.cylinder(6, 7, 0, 11, 3.2, 3.2, 0x29232e, MAT_MATTE);
          vol.cylinder(10, 6, 0, 15, 2.8, 2.8, 0x1f1b24, MAT_MATTE);
          vol.cylinder(8, 10, 0, 8, 2.6, 2.6, 0x322b38, MAT_MATTE);
          vol.set(8, 12, 6, 0xc95e28, MAT_EMISSIVE);
          if ((i & 1) === 0) {
            vol.set(10, 16, 6, 0xfacc15, MAT_EMISSIVE);
          }
          return vol;
        }
      );
      cluster.position.set(Math.cos(ang) * coverR, 0, Math.sin(ang) * coverR);
      cluster.rotation.y = -ang + (rng.next() - 0.5) * 0.15;
      coverGroup.add(cluster);
    }
    return coverGroup;
  }
}

/* --------------------------------------------------------------------------
 * Registry of all 24 WorldArenaArchetypeBase Subclasses
 * ------------------------------------------------------------------------ */

/**
 * 25) SlimeAqueductSluiceGateArena — 引水石渠排酸闸与净水史莱姆导流坪 (Skirmish, Radius 13.0m)
 */
export class SlimeAqueductSluiceGateArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'slime_aqueduct_sluice_gate',
      nameZh: '引水石渠排酸闸与净水史莱姆导流坪',
      nameEn: 'Aqueduct Sluice Gate & Slime Purification Basin Arena',
      arenaTier: 'skirmish',
      defaultRadiusM: 13.0,
      innerClearRatio: 0.60,
      defaultBeaconArchetype: 'slime_sluice_purification_basin',
      terrainCausalDomain: 'alluvial_aqueduct_plain',
      preferredMechanismIds: ['mech_alchemical_steam_vent'],
      mechanismCount: 1,
      loreZh: '配有石砌排洪拱闸、石灰中和导流槽与防悬空深石基的城郊引水渠口奇遇场地。',
      palette: {
        skirtStone: [0x585e64, 0x474d52, 0x6a7178],
        floorPrimary: [0x767d85, 0x686f76, 0x848c94],
        floorSecondary: [0x56616a, 0x4b555d],
        rimStone: [0x889098, 0x727980],
        accentEmissive: 0x38bdf8,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.22;
    const r = metrics.outerRadiusM - 1.9;
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
      const arch = buildCachedArenaSubModuleMesh(
        `arena_v18_slime_sluice_arch_${i & 1}`,
        vs,
        { x: -10 * vs, y: -4 * vs, z: -4 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(20, 24, 9);
          vol.box(0, 0, 1, 19, 4, 7, 0x4b5563, MAT_MATTE);
          vol.box(1, 4, 2, 5, 20, 6, 0x6b7280, MAT_MATTE);
          vol.box(14, 4, 2, 18, 20, 6, 0x6b7280, MAT_MATTE);
          vol.box(1, 18, 1, 18, 22, 7, 0x7c858e, MAT_MATTE);
          vol.box(6, 5, 3, 13, 16, 5, 0x1e293b, MAT_METAL);
          vol.box(7, 4, 2, 12, 6, 6, 0x34d399, MAT_EMISSIVE);
          return vol;
        }
      );
      arch.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r);
      arch.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(arch);
    }
    return g;
  }
}

/**
 * 26) TollgateMimicCustomsStageArena — 四国税卡石栏与拟态箱查验栈台 (Skirmish, Radius 13.0m)
 */
export class TollgateMimicCustomsStageArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'tollgate_mimic_customs_stage',
      nameZh: '四国税卡石栏与拟态箱查验栈台',
      nameEn: 'Four-Kingdom Customs Stage & Mimic Inspection Arena',
      arenaTier: 'skirmish',
      defaultRadiusM: 13.0,
      innerClearRatio: 0.60,
      defaultBeaconArchetype: 'hermit_mimic_silver_chests',
      terrainCausalDomain: 'coastal_beach_reef',
      preferredMechanismIds: ['mech_warhorn_signal_brazier'],
      mechanismCount: 1,
      loreZh: '设有四国海关验银木栈、拦箱铁栅桩与深层防塌石基的海岸税卡外滩坪。',
      palette: {
        skirtStone: [0x61594d, 0x50493e, 0x72695c],
        floorPrimary: [0x827766, 0x746a5a, 0x908472],
        floorSecondary: [0x655c4e, 0x574f43],
        rimStone: [0x8e8373, 0x796f61],
        accentEmissive: 0xfacc15,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.22;
    const r = metrics.outerRadiusM - 1.85;
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.32;
      if (Math.abs(Math.cos(ang)) > 0.92) continue;
      const post = buildCachedArenaSubModuleMesh(
        `arena_v18_customs_post_${i & 1}`,
        vs,
        { x: -7 * vs, y: -4 * vs, z: -4 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(14, 21, 8);
          vol.box(0, 0, 1, 13, 4, 6, 0x57534e, MAT_MATTE);
          vol.box(1, 4, 2, 12, 9, 5, 0x6b4423, MAT_MATTE);
          vol.box(2, 9, 2, 4, 19, 4, 0x4a2f1a, MAT_MATTE);
          vol.box(9, 9, 2, 11, 19, 4, 0x4a2f1a, MAT_MATTE);
          vol.box(2, 17, 2, 11, 18, 4, 0xd4af37, MAT_METAL);
          vol.box(6, 15, 2, 7, 17, 4, 0xfbbf24, MAT_EMISSIVE);
          return vol;
        }
      );
      post.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r);
      post.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(post);
    }
    return g;
  }
}

/**
 * 27) LabyrinthThresholdIronpotCampArena — 迷宫裂隙玄武石阶与黑铁锅炊援营台 (Skirmish, Radius 12.5m)
 */
export class LabyrinthThresholdIronpotCampArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'labyrinth_threshold_ironpot_camp',
      nameZh: '迷宫裂隙玄武石阶与黑铁锅炊援营台',
      nameEn: 'Labyrinth Threshold Basalt Steps & Iron-Pot Camp Arena',
      arenaTier: 'skirmish',
      defaultRadiusM: 12.5,
      innerClearRatio: 0.62,
      defaultBeaconArchetype: 'scorpion_hotpot_rescue_hearth',
      terrainCausalDomain: 'alluvial_aqueduct_plain',
      preferredMechanismIds: ['mech_warhorn_signal_brazier'],
      mechanismCount: 1,
      loreZh: '紧邻迷宫地表通风石门、配有防风挡墙与冒险者歇脚长条石凳的铁锅野炊救援营地。',
      palette: {
        skirtStone: [0x4c4f56, 0x3d4046, 0x5c6068],
        floorPrimary: [0x6c6860, 0x5f5b54, 0x7a766d],
        floorSecondary: [0x504d47, 0x44413c],
        rimStone: [0x7d7970, 0x69655d],
        accentEmissive: 0xf97316,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.20;
    const r = metrics.outerRadiusM - 1.9;
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2 + 0.45;
      const shelter = buildCachedArenaSubModuleMesh(
        `arena_v18_labyrinth_camp_wall_${i & 1}`,
        vs,
        { x: -9 * vs, y: -4 * vs, z: -4 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(18, 20, 8);
          vol.box(0, 0, 1, 17, 4, 6, 0x3f434a, MAT_MATTE);
          vol.box(1, 4, 2, 16, 12, 5, 0x57534e, MAT_MATTE);
          vol.box(2, 4, 5, 15, 7, 7, 0x6e4728, MAT_MATTE);
          vol.box(14, 12, 2, 16, 18, 4, 0x27272a, MAT_METAL);
          vol.box(14, 18, 2, 16, 19, 4, 0xf97316, MAT_EMISSIVE);
          return vol;
        }
      );
      shelter.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r);
      shelter.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(shelter);
    }
    return g;
  }
}

/**
 * 28) EclipseBrokenBridgeDullahanArena — 蚀日绯雾古断桥与白百合试剑石台 (Elite Stronghold, Radius 23.0m)
 */
export class EclipseBrokenBridgeDullahanArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'eclipse_broken_bridge_dullahan',
      nameZh: '蚀日绯雾古断桥与白百合试剑石台',
      nameEn: 'Eclipse Broken Gothic Bridge & White-Lily Duel Arena',
      arenaTier: 'elite_stronghold',
      defaultRadiusM: 23.0,
      innerClearRatio: 0.62,
      defaultBeaconArchetype: 'dullahan_eclipse_lily_sword_stone',
      terrainCausalDomain: 'undead_black_marsh',
      defaultHostileFactionId: 'undead_sunken_bell_legion',
      defaultGrimProfileId: 'undead_crypt_soulfire_miasma',
      preferredMechanismIds: ['mech_ancient_elevating_altar', 'mech_warhorn_signal_brazier'],
      mechanismCount: 2,
      loreZh: '横亘黑沼古河道遗址的哥特式残破石拱桥面与白百合圣骑士栓马碑决斗场。',
      palette: {
        skirtStone: [0x3b3f48, 0x2d3138, 0x4b505c],
        floorPrimary: [0x585e6a, 0x4c525c, 0x666d7a],
        floorSecondary: [0x3f444e, 0x343840],
        rimStone: [0x717886, 0x5d6370],
        accentEmissive: 0x38bdf8,
        hasFloorCracksEmissive: true,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.25;
    const r = metrics.outerRadiusM - 2.2;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + Math.PI * 0.125;
      if (Math.abs(Math.sin(ang)) > 0.94) continue;
      const parapet = buildCachedArenaSubModuleMesh(
        `arena_v18_eclipse_bridge_pier_${i & 1}`,
        vs,
        { x: -8 * vs, y: -4 * vs, z: -4 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(16, 26, 8);
          vol.box(0, 0, 1, 15, 5, 6, 0x334155, MAT_MATTE);
          vol.box(1, 5, 2, 14, 13, 5, 0x475569, MAT_MATTE);
          vol.box(2, 13, 2, 5, 23, 5, 0x64748b, MAT_MATTE);
          vol.box(10, 13, 2, 13, 20, 5, 0x64748b, MAT_MATTE);
          vol.box(3, 23, 3, 4, 25, 4, (i & 1) ? 0x38bdf8 : 0xe11d48, MAT_EMISSIVE);
          return vol;
        }
      );
      parapet.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r);
      parapet.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(parapet);
    }
    return g;
  }
}

/**
 * 29) OwlPeddlerBlindboxBazaarArena — 异界游商夜枭紫篷盲盒夜拍石坪 (Skirmish, Radius 12.8m)
 */
export class OwlPeddlerBlindboxBazaarArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'owl_peddler_blindbox_bazaar',
      nameZh: '异界游商夜枭紫篷盲盒夜拍石坪',
      nameEn: 'Night-Owl Peddler Blind-Box Midnight Bazaar Arena',
      arenaTier: 'skirmish',
      defaultRadiusM: 12.8,
      innerClearRatio: 0.60,
      defaultBeaconArchetype: 'owl_peddler_blindbox_counter',
      terrainCausalDomain: 'alluvial_aqueduct_plain',
      preferredMechanismIds: ['mech_nomad_wind_prayer_wheel'],
      mechanismCount: 1,
      loreZh: '支有神秘紫绒尖顶商篷、琉璃夜枭风灯柱与古董木箱陈列架的十字路外侧夜拍坪。',
      palette: {
        skirtStone: [0x544d5c, 0x433d4a, 0x655d6e],
        floorPrimary: [0x736b7c, 0x655e6e, 0x82798c],
        floorSecondary: [0x585061, 0x4a4352],
        rimStone: [0x887f94, 0x726a7d],
        accentEmissive: 0xc084fc,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.20;
    const r = metrics.outerRadiusM - 2.0;
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.55;
      const stall = buildCachedArenaSubModuleMesh(
        `arena_v18_owl_bazaar_canopy_${i & 1}`,
        vs,
        { x: -10 * vs, y: -4 * vs, z: -5 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(20, 24, 10);
          vol.box(1, 0, 1, 18, 4, 8, 0x4a4352, MAT_MATTE);
          vol.box(2, 4, 2, 3, 18, 3, 0x5c3a21, MAT_MATTE);
          vol.box(16, 4, 2, 17, 18, 3, 0x5c3a21, MAT_MATTE);
          vol.box(2, 4, 7, 17, 9, 8, 0x6b4423, MAT_MATTE);
          vol.box(1, 18, 1, 18, 21, 9, 0x581c87, MAT_MATTE);
          vol.box(4, 21, 3, 15, 23, 7, 0x7e22ce, MAT_MATTE);
          vol.box(9, 15, 2, 10, 17, 3, 0xfacc15, MAT_EMISSIVE);
          return vol;
        }
      );
      stall.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r);
      stall.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(stall);
    }
    return g;
  }
}

/**
 * 30) PetrifiedGorgeMirrorDuelArena — 石化峡谷灰岩雕像林与银镜折射坛 (Elite Stronghold, Radius 22.5m)
 */
export class PetrifiedGorgeMirrorDuelArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'petrified_gorge_mirror_duel',
      nameZh: '石化峡谷灰岩雕像林与银镜折射坛',
      nameEn: 'Petrified Gorge Statue Ring & Silver-Mirror Duel Arena',
      arenaTier: 'elite_stronghold',
      defaultRadiusM: 22.5,
      innerClearRatio: 0.60,
      defaultBeaconArchetype: 'cockatrice_silver_mirror_stand',
      terrainCausalDomain: 'western_iron_ridge',
      preferredMechanismIds: ['mech_ancient_elevating_altar'],
      mechanismCount: 2,
      loreZh: '环绕着灰白色石化残柱、石灰岩断壁与水银偏光折射铜架的峡谷试炼场。',
      palette: {
        skirtStone: [0x616569, 0x4f5357, 0x73787d],
        floorPrimary: [0x82878c, 0x73787d, 0x91979c],
        floorSecondary: [0x64686d, 0x565a5e],
        rimStone: [0x9aa0a6, 0x80868b],
        accentEmissive: 0xe0f2fe,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.24;
    const r = metrics.outerRadiusM - 2.1;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.22;
      if (Math.abs(Math.cos(ang)) > 0.94) continue;
      const statueSpire = buildCachedArenaSubModuleMesh(
        `arena_v18_petrified_pillar_${i & 1}`,
        vs,
        { x: -6 * vs, y: -4 * vs, z: -5 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(12, 24, 10);
          vol.box(1, 0, 1, 10, 5, 8, 0x52525b, MAT_MATTE);
          vol.box(2, 5, 2, 9, 17, 7, 0x9ca3af, MAT_MATTE);
          if ((i & 1) === 0) {
            vol.box(4, 17, 3, 8, 22, 6, 0xd4d4d8, MAT_METAL);
            vol.box(5, 18, 2, 7, 21, 3, 0xe0f2fe, MAT_EMISSIVE);
          } else {
            vol.box(3, 17, 3, 7, 23, 6, 0x71717a, MAT_MATTE);
          }
          return vol;
        }
      );
      statueSpire.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r);
      statueSpire.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(statueSpire);
    }
    return g;
  }
}

/**
 * 31) SpringSakuraDryadTeahouseArena — 春樱花灵古树根脉林间茶席台 (Skirmish, Radius 13.5m)
 */
export class SpringSakuraDryadTeahouseArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'spring_sakura_dryad_teahouse',
      nameZh: '春樱花灵古树根脉林间茶席台',
      nameEn: 'Spring Sakura Dryad Root-Pavilion & Nectar Tea Arena',
      arenaTier: 'skirmish',
      defaultRadiusM: 13.5,
      innerClearRatio: 0.60,
      defaultBeaconArchetype: 'sakura_dryad_nectar_teatable',
      terrainCausalDomain: 'eastern_sacred_grove',
      preferredMechanismIds: ['mech_ancient_elevating_altar'],
      mechanismCount: 1,
      loreZh: '由千年灵樱盘根矮墙、苔藓青石茶阶与盛放粉白樱枝拱门围合的林间花灵茶会圣域。',
      palette: {
        skirtStone: [0x596153, 0x484f43, 0x6a7363],
        floorPrimary: [0x7b8271, 0x6d7464, 0x8a917f],
        floorSecondary: [0x606958, 0x535b4c],
        rimStone: [0x91887d, 0x7c746a],
        accentEmissive: 0xfbcfe8,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.22;
    const r = metrics.outerRadiusM - 1.95;
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.26;
      const sakuraBough = buildCachedArenaSubModuleMesh(
        `arena_v18_sakura_bough_${i & 1}`,
        vs,
        { x: -7 * vs, y: -4 * vs, z: -5 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(14, 25, 10);
          vol.box(2, 0, 2, 11, 4, 7, 0x575f4a, MAT_MATTE);
          vol.box(5, 4, 4, 8, 17, 6, 0x5c3a21, MAT_MATTE);
          vol.box(1, 16, 1, 12, 21, 8, 0xf472b6, MAT_MATTE);
          vol.box(3, 21, 2, 10, 24, 7, 0xfbcfe8, MAT_EMISSIVE);
          return vol;
        }
      );
      sakuraBough.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r);
      sakuraBough.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      g.add(sakuraBough);
    }
    return g;
  }
}

/**
 * 32) ManaAuroraHexagramAstrolabeArena — 魔素极光六芒古阵与异界星轨石盘 (Elite Stronghold, Radius 23.0m)
 */
export class ManaAuroraHexagramAstrolabeArena extends WorldArenaArchetypeBase {
  constructor() {
    super({
      id: 'mana_aurora_hexagram_astrolabe',
      nameZh: '魔素极光六芒古阵与异界星轨石盘',
      nameEn: 'Mana-Aurora Hexagram Monoliths & Calculus Astrolabe Arena',
      arenaTier: 'elite_stronghold',
      defaultRadiusM: 23.0,
      innerClearRatio: 0.62,
      defaultBeaconArchetype: 'hoshino_calculus_hexagram_slab',
      terrainCausalDomain: 'fault_plateau_meadow',
      preferredMechanismIds: ['mech_ancient_elevating_altar'],
      mechanismCount: 2,
      loreZh: '六座刻有异界微积分星轨参数的玄武方尖柱与翠紫魔素极光导流环构成的观星古阵。',
      palette: {
        skirtStone: [0x3b4252, 0x2e3440, 0x4c566a],
        floorPrimary: [0x4c566a, 0x434c5e, 0x5e6778],
        floorSecondary: [0x363d4d, 0x2c3240],
        rimStone: [0x707b8f, 0x5c6678],
        accentEmissive: 0x34d399,
        hasFloorCracksEmissive: true,
      },
    });
  }

  buildOuterPerimeterEnclosure(metrics, mats) {
    const g = new THREE.Group();
    const vs = 0.24;
    const r = metrics.outerRadiusM - 2.1;
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const pylon = buildCachedArenaSubModuleMesh(
        `arena_v18_aurora_hex_pylon_${i & 1}`,
        vs,
        { x: -6 * vs, y: -4 * vs, z: -6 * vs },
        mats,
        () => {
          const vol = new MicroVoxelVolume(12, 28, 12);
          vol.box(1, 0, 1, 10, 5, 10, 0x2e3440, MAT_MATTE);
          vol.box(3, 5, 3, 8, 22, 8, 0x434c5e, MAT_METAL);
          vol.box(4, 9, 2, 7, 20, 9, (i & 1) ? 0x38bdf8 : 0xa855f7, MAT_EMISSIVE);
          vol.box(4, 22, 4, 7, 27, 7, 0x34d399, MAT_EMISSIVE);
          return vol;
        }
      );
      pylon.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r);
      pylon.rotation.y = -ang;
      g.add(pylon);
    }
    return g;
  }
}

export const WORLD_ARENA_CLASSES = Object.freeze([
  WayfarerCampfireRingArena,
  MerchantCrossroadPavilionArena,
  ShrineSpringGrottoArena,
  BanditPalisadeFortletArena,
  SiegeTrenchAndBallistaArena,
  RunicMenhirStonehengeArena,
  SunkenCloisterRuinsArena,
  AlchemicalCrystalExcavationArena,
  ShatteredImperialColosseumArena,
  ScorchedDragonImpactCraterArena,
  GlacialTitanAmphitheaterArena,
  AbyssalChainMonolithSanctumArena,
  VolcanicObsidianSacrificeAltarArena,
  CoastalShipwreckCorsairCoveArena,
  UndeadGraveyardCryptGateArena,
  OrcishHighwayTollAmbushArena,
  AlpineBlizzardMammothShrineArena,
  PlateauNomadYurtCaravanseraiArena,
  LakesideSunkenTempleCausewayArena,
  AbandonedDwarvenQuarryPitArena,
  CoastalCliffBeaconSiegeArena,
  RiverFordStoneCausewayArena,
  RuinedAqueductPillarsAmbushArena,
  VolcanicLavaSpanTitanArena,
  SlimeAqueductSluiceGateArena,
  TollgateMimicCustomsStageArena,
  LabyrinthThresholdIronpotCampArena,
  EclipseBrokenBridgeDullahanArena,
  OwlPeddlerBlindboxBazaarArena,
  PetrifiedGorgeMirrorDuelArena,
  SpringSakuraDryadTeahouseArena,
  ManaAuroraHexagramAstrolabeArena,
]);

const ARENA_INSTANCE_LIST = WORLD_ARENA_CLASSES.map((Cls) => new Cls());

export const WORLD_ARENA_BY_ID = new Map();
const WORLD_ARENA_MAP_OBJ = {};
for (const arenaInst of ARENA_INSTANCE_LIST) {
  WORLD_ARENA_BY_ID.set(arenaInst.id, arenaInst);
  WORLD_ARENA_BY_ID.set(arenaInst.constructor.name, arenaInst);
  WORLD_ARENA_MAP_OBJ[arenaInst.id] = arenaInst;
  GLOBAL_CONTENT_REGISTRY.registerSetPiece(arenaInst);
}

WORLD_ARENA_BY_ID.set('LakesideSunken TempleCausewayArena', WORLD_ARENA_MAP_OBJ.lakeside_sunken_temple_causeway);
WORLD_ARENA_BY_ID.set('AbandonedDwarvenQuarry PitArena', WORLD_ARENA_MAP_OBJ.abandoned_dwarven_quarry_pit);

export const WORLD_ARENA_ARCHETYPES = Object.freeze(WORLD_ARENA_MAP_OBJ);
export const WORLD_ARENA_LIST = Object.freeze([...ARENA_INSTANCE_LIST]);

/**
 * Resolves the appropriate `WorldArenaArchetypeBase` subclass for any encounter,
 * direct arena ID/class name, or procedural Boss scale tier (automatically upgrading
 * giant/colossal Bosses so they never spawn inside cramped small arenas).
 */
export function selectWorldArenaForEncounter(encounterOrKey = null, options = {}) {
  if (encounterOrKey instanceof WorldArenaArchetypeBase) {
    return encounterOrKey;
  }
  if (typeof encounterOrKey === 'string' && WORLD_ARENA_BY_ID.has(encounterOrKey)) {
    return WORLD_ARENA_BY_ID.get(encounterOrKey);
  }

  const enc =
    typeof encounterOrKey === 'string' && WORLD_ENCOUNTERS_BY_ID.has(encounterOrKey)
      ? WORLD_ENCOUNTERS_BY_ID.get(encounterOrKey)
      : encounterOrKey && typeof encounterOrKey === 'object'
        ? encounterOrKey
        : null;

  const assigned = enc?.id ? ENCOUNTER_ARENA_ASSIGNMENTS[enc.id] : null;
  const explicitArenaId =
    options.arenaArchetypeId || enc?.arenaArchetypeId || assigned?.arenaArchetypeId || null;

  const bossClass =
    options.bossBodyScaleClass ||
    enc?.bossBodyScaleClass ||
    assigned?.bossBodyScaleClass ||
    (enc?.isColossalWorldBoss || (enc?.isWorldRaidAnomaly && (enc?.recommendedLevel || 1) >= 8)
      ? 'colossal_titan'
      : enc?.isWorldRaidAnomaly || (enc?.recommendedLevel || 1) >= 5
        ? 'large_elite'
        : 'humanoid_party');

  let chosen = explicitArenaId ? WORLD_ARENA_BY_ID.get(explicitArenaId) : null;

  // Dynamic Boss-size safeguard: never place a huge/colossal boss in a small/medium arena!
  const requiredTier = BOSS_BODY_SCALE_CLASSES[bossClass]?.preferredTier || 'skirmish';
  if (
    requiredTier === 'colossal_world_boss' &&
    (!chosen || chosen.arenaTier !== 'colossal_world_boss')
  ) {
    const colossalPool = ARENA_INSTANCE_LIST.filter((a) => a.arenaTier === 'colossal_world_boss');
    const seedIdx = Math.abs(hashArena3(1, 7, 13, String(enc?.id || options.seed || 'boss').length)) % colossalPool.length;
    chosen = colossalPool[seedIdx];
  } else if (
    requiredTier === 'elite_stronghold' &&
    (!chosen || chosen.arenaTier === 'skirmish') &&
    !enc?.requiresFlyingMount
  ) {
    const elitePool = ARENA_INSTANCE_LIST.filter((a) => a.arenaTier === 'elite_stronghold');
    const seedIdx = Math.abs(hashArena3(3, 11, 19, String(enc?.id || options.seed || 'elite').length)) % elitePool.length;
    chosen = elitePool[seedIdx];
  }

  if (!chosen) {
    if (typeof encounterOrKey === 'string') {
      if (encounterOrKey === 'crimson_anomaly_rift') return WORLD_ARENA_BY_ID.get('siege_trench_and_ballista');
      if (encounterOrKey === 'celestial_monolith_starring' || encounterOrKey === 'astral_rift_obelisk') {
        return WORLD_ARENA_BY_ID.get('shrine_spring_grotto');
      }
      if (encounterOrKey === 'amber_round_table_scales' || encounterOrKey === 'golden_contract_scales' || encounterOrKey === 'seasonal_festival_pavilion') {
        return WORLD_ARENA_BY_ID.get('merchant_crossroad_pavilion');
      }
    }
    chosen = WORLD_ARENA_BY_ID.get('wayfarer_campfire_ring');
  }

  return chosen;
}

/* ============================================================================
 * 5B. Comprehensive Spatial Exclusion Zones & Multi-Pass Collision Solver
 * ========================================================================== */

export const ENCOUNTER_SPATIAL_EXCLUSION_ZONES = Object.freeze([
  // 1. Protected Homestead Farms (Strict >= 22m skirmish / >= 65m colossal net clearance!)
  { id: 'homestead_mill_gorge_riverbend', kind: 'homestead', x: -24.5, z: 14.5, structureRadius: 14.0, minDist: 36.0 },
  { id: 'homestead_goldensheaf_outskirts', kind: 'homestead', x: 108.0, z: 189.5, structureRadius: 14.0, minDist: 36.0 },

  // 2. Starter Gorge Bridgehead Core (full 58m gorge sanctuary!) & Individual Gorge Buildings / Guild Hall / Bridges
  { id: 'starter_gorge_bridgehead_core', kind: 'gorge_core', x: 0.0, z: 0.0, structureRadius: 58.0, minDist: 92.0 },
  { id: 'guild_hall_mill_gorge_branch', kind: 'building', x: 26.0, z: 25.0, structureRadius: 12.0, minDist: 36.0 },
  { id: 'gorge_stone_arch_bridge', kind: 'building', x: 0.0, z: 4.5, structureRadius: 8.0, minDist: 30.0 },
  { id: 'gorge_upper_plank_bridge', kind: 'building', x: 0.0, z: -11.5, structureRadius: 7.5, minDist: 29.5 },
  { id: 'gorge_mill_and_forge', kind: 'building', x: -15.5, z: -5.5, structureRadius: 9.0, minDist: 31.0 },
  { id: 'gorge_bronze_waterwheel', kind: 'building', x: -5.2, z: -5.5, structureRadius: 6.0, minDist: 28.0 },
  { id: 'gorge_oak_barrel_inn', kind: 'building', x: 18.5, z: -2.0, structureRadius: 9.5, minDist: 31.5 },
  { id: 'gorge_guild_pavilion', kind: 'building', x: 13.5, z: 3.2, structureRadius: 8.5, minDist: 30.5 },
  { id: 'gorge_upper_watch_ruin', kind: 'building', x: -16.5, z: -19.5, structureRadius: 7.5, minDist: 29.5 },
  { id: 'gate_mill_gorge_starter_rift', kind: 'building', x: -16.5, z: -15.5, structureRadius: 5.0, minDist: 27.0 },

  // 3. Canonical Continent Settlements, Anchors & Strongholds
  { id: 'anchor_high_town', kind: 'settlement', x: 168.0, z: -96.0, structureRadius: 38.0, minDist: 56.0 },
  { id: 'anchor_sunken_abbey', kind: 'settlement', x: -152.0, z: 128.0, structureRadius: 34.0, minDist: 52.0 },
  { id: 'anchor_goblin_watch', kind: 'settlement', x: -116.0, z: -92.0, structureRadius: 28.0, minDist: 46.0 },
  { id: 'anchor_faction_keep', kind: 'settlement', x: 152.0, z: 144.0, structureRadius: 34.0, minDist: 52.0 },
  { id: 'anchor_abyss_cathedral', kind: 'settlement', x: -24.0, z: -316.0, structureRadius: 38.0, minDist: 56.0 },
  { id: 'settlement_emerald_grove', kind: 'settlement', x: -268.0, z: 36.0, structureRadius: 28.0, minDist: 46.0 },
  { id: 'emerald_grove_east_anchor', kind: 'settlement', x: 235.0, z: 35.0, structureRadius: 28.0, minDist: 46.0 },
  { id: 'settlement_copperanvil_hold', kind: 'settlement', x: -284.0, z: -188.0, structureRadius: 30.0, minDist: 48.0 },
  { id: 'copperanvil_citadel_anchor', kind: 'settlement', x: -220.0, z: -195.0, structureRadius: 28.0, minDist: 46.0 },
  { id: 'settlement_greyhaven_port', kind: 'settlement', x: -64.0, z: 268.0, structureRadius: 28.0, minDist: 46.0 },
  { id: 'greyhaven_west_anchor', kind: 'settlement', x: -245.0, z: 45.0, structureRadius: 28.0, minDist: 46.0 },
  { id: 'settlement_starfall_observatory', kind: 'settlement', x: 276.0, z: -244.0, structureRadius: 28.0, minDist: 46.0 },
  { id: 'starfall_south_anchor', kind: 'settlement', x: 265.0, z: -210.0, structureRadius: 26.0, minDist: 44.0 },
  { id: 'settlement_myconid_grotto', kind: 'settlement', x: -188.0, z: -276.0, structureRadius: 26.0, minDist: 44.0 },
  { id: 'myconid_south_anchor', kind: 'settlement', x: -75.0, z: 235.0, structureRadius: 24.0, minDist: 42.0 },
  { id: 'settlement_frostpine_outpost', kind: 'settlement', x: 54.0, z: -184.0, structureRadius: 24.0, minDist: 42.0 },
  { id: 'goldensheaf_hamlet', kind: 'settlement', x: 95.0, z: 185.0, structureRadius: 26.0, minDist: 44.0 },
  { id: 'dungeon_ironthorn_tollgate', kind: 'settlement', x: 96.0, z: 24.0, structureRadius: 20.0, minDist: 38.0 },
  { id: 'dungeon_coldiron_delve', kind: 'settlement', x: -224.0, z: -112.0, structureRadius: 22.0, minDist: 40.0 },
  { id: 'dungeon_quicksilver_sluice', kind: 'settlement', x: -216.0, z: 184.0, structureRadius: 22.0, minDist: 40.0 },
  { id: 'stronghold_b_1', kind: 'settlement', x: 75.0, z: -135.0, structureRadius: 24.0, minDist: 42.0 },
  { id: 'stronghold_b_2', kind: 'settlement', x: -295.0, z: 165.0, structureRadius: 24.0, minDist: 42.0 },
  { id: 'stronghold_b_3', kind: 'settlement', x: 35.0, z: -205.0, structureRadius: 24.0, minDist: 42.0 },
  { id: 'stronghold_b_4', kind: 'settlement', x: -165.0, z: -255.0, structureRadius: 24.0, minDist: 42.0 },
  { id: 'stronghold_b_5', kind: 'settlement', x: 185.0, z: -285.0, structureRadius: 24.0, minDist: 42.0 },
  { id: 'stronghold_b_6', kind: 'settlement', x: 255.0, z: 195.0, structureRadius: 24.0, minDist: 42.0 },

  // 4. V15 Causal MacroWorldGraph Distant Four Royal Capitals, Coastal Harbors, Pass Fortresses & Villages
  { id: 'capital_morningstar_dawncrest', kind: 'royal_capital', x: 238.0, z: 396.0, structureRadius: 102.0, minDist: 165.0 },
  { id: 'capital_emeraldbough_whitebirch', kind: 'royal_capital', x: 922.0, z: 79.0, structureRadius: 98.0, minDist: 162.0 },
  { id: 'capital_copperanvil_ironvein', kind: 'royal_capital', x: -631.0, z: 100.0, structureRadius: 96.0, minDist: 160.0 },
  { id: 'capital_ironthorn_frostgate', kind: 'royal_capital', x: -84.0, z: -730.0, structureRadius: 94.0, minDist: 158.0 },
  { id: 'town_seagull_estuary_harbor', kind: 'settlement', x: 304.0, z: 715.0, structureRadius: 64.0, minDist: 88.0 },
  { id: 'town_coralwatch_sea_port', kind: 'settlement', x: 717.0, z: 717.0, structureRadius: 62.0, minDist: 86.0 },
  { id: 'town_cloudbreak_pass_fortress', kind: 'settlement', x: -413.0, z: -339.0, structureRadius: 64.0, minDist: 88.0 },
  { id: 'town_redcopper_foothill_mine', kind: 'settlement', x: -706.0, z: 410.0, structureRadius: 58.0, minDist: 82.0 },
  { id: 'town_goldsheaf_ford_market', kind: 'settlement', x: 414.0, z: -251.0, structureRadius: 60.0, minDist: 84.0 },
  { id: 'town_galesteppe_plateau_hub', kind: 'settlement', x: -879.0, z: -247.0, structureRadius: 58.0, minDist: 82.0 },
  { id: 'village_wheatwind_mill', kind: 'settlement', x: 425.0, z: 455.0, structureRadius: 38.0, minDist: 62.0 },
  { id: 'village_mirrorlake_fisher', kind: 'settlement', x: 79.0, z: 471.0, structureRadius: 38.0, minDist: 62.0 },
  { id: 'village_sunmeadow_orchard', kind: 'settlement', x: 570.0, z: 529.0, structureRadius: 38.0, minDist: 62.0 },
  { id: 'village_birchdew_glade', kind: 'settlement', x: 694.0, z: 300.0, structureRadius: 38.0, minDist: 62.0 },
  { id: 'village_stardew_tea_terrace', kind: 'settlement', x: 762.0, z: -145.0, structureRadius: 38.0, minDist: 62.0 },
  { id: 'village_amberbrook_dairy', kind: 'settlement', x: 330.0, z: 67.0, structureRadius: 38.0, minDist: 62.0 },
  { id: 'village_copperbrook_charcoal', kind: 'settlement', x: -491.0, z: 259.0, structureRadius: 38.0, minDist: 62.0 },
  { id: 'village_skyglass_shepherd', kind: 'settlement', x: -590.0, z: -199.0, structureRadius: 38.0, minDist: 62.0 },
  { id: 'village_pinehearth_post', kind: 'settlement', x: 190.0, z: -479.0, structureRadius: 38.0, minDist: 62.0 },
  { id: 'village_southbreeze_saltpan', kind: 'settlement', x: 497.0, z: 802.0, structureRadius: 38.0, minDist: 62.0 },
]);

export const CONTINENTAL_ENCOUNTER_HALF_EXTENT_M = 1150.0;
export const MIN_LARGE_ARENA_PAIRWISE_DIST_M = 240.0;
export const MIN_MEDIUM_SMALL_ARENA_PAIRWISE_DIST_M = 95.0;

export function computeRequiredZoneCenterDistance(zone, arenaTier = 'skirmish', arenaOuterRadiusM = 12.0) {
  const tierSpec = WORLD_ARENA_TIER_SPECS[arenaTier] || WORLD_ARENA_TIER_SPECS.skirmish;
  let netClearance = tierSpec.minSettlementNetClearanceM;
  if (zone.kind === 'royal_capital') {
    netClearance = arenaTier === 'colossal_world_boss' ? 75.0 : 38.0;
  } else if (zone.kind === 'homestead') {
    netClearance = tierSpec.minHomesteadNetClearanceM;
  } else if (zone.kind === 'gorge_core') {
    netClearance = arenaTier === 'colossal_world_boss' ? 65.0 : 22.0;
  } else if (zone.kind === 'building') {
    netClearance = tierSpec.minBuildingNetClearanceM;
  } else if (zone.kind === 'neutral_enclave') {
    netClearance = 14.0;
  }
  return (zone.structureRadius || 12.0) + arenaOuterRadiusM + netClearance;
}

export function computeRequiredArenaPairwiseDistance(tierA = 'skirmish', tierB = 'skirmish', radA = 12.0, radB = 12.0) {
  const aLarge = tierA === 'colossal_world_boss' || radA >= 35.0;
  const bLarge = tierB === 'colossal_world_boss' || radB >= 35.0;
  const bothStrongholdOrLarger =
    (tierA === 'colossal_world_boss' || tierA === 'elite_stronghold') &&
    (tierB === 'colossal_world_boss' || tierB === 'elite_stronghold');
  if (aLarge || bLarge || bothStrongholdOrLarger) {
    return Math.max(MIN_LARGE_ARENA_PAIRWISE_DIST_M, radA + radB + 24.0);
  }
  return Math.max(MIN_MEDIUM_SMALL_ARENA_PAIRWISE_DIST_M, radA + radB + 18.0);
}

/**
 * Builds a live dynamic spatial exclusion list from a `MacroWorldGraph` instance,
 * combining starter Mill Gorge sanctuary + protected homesteads + all 20 seed-specific
 * distant Royal Capitals, Harbors, Towns & Villages (`getMacroSettlementPlacements()`).
 */
export function buildDynamicExclusionZonesFromMacroWorld(macroWorld = null) {
  if (!macroWorld || typeof macroWorld.getMacroSettlementPlacements !== 'function') {
    return ENCOUNTER_SPATIAL_EXCLUSION_ZONES;
  }
  const zones = [];
  const seenIds = new Set();
  // 1. Always preserve Starter Gorge Sanctuary & Homesteads (sections 1 & 2)
  for (const z of ENCOUNTER_SPATIAL_EXCLUSION_ZONES) {
    if (z.kind === 'homestead' || z.kind === 'gorge_core' || z.kind === 'building') {
      zones.push(z);
      seenIds.add(z.id);
    }
  }
  // 2. Live V15 MacroWorldGraph distant settlements (Royal Capitals, Medium Towns, Small Villages)
  const placements = macroWorld.getMacroSettlementPlacements() || [];
  for (const s of placements) {
    if (!s || !Number.isFinite(Number(s.x)) || !Number.isFinite(Number(s.z))) continue;
    const tier = s.tier || s.settlementTier || '';
    const isCapital = tier === 'royal_capital' || String(s.id || '').startsWith('capital_');
    const structRad = Math.max(Number(s.radius || 32), Number(s.blendRadius || 0));
    zones.push({
      id: s.id || `macro_settle_${zones.length}`,
      kind: isCapital ? 'royal_capital' : 'settlement',
      x: Number(s.x),
      z: Number(s.z),
      structureRadius: structRad,
      minDist: structRad + (isCapital ? 58.0 : 28.0),
    });
    if (s.id) seenIds.add(s.id);
  }
  // 3. Non-overlapping macro anchors (if exposed by MacroWorldGraph)
  if (typeof macroWorld.getAnchors === 'function') {
    for (const a of macroWorld.getAnchors(true) || []) {
      if (!a || seenIds.has(a.id)) continue;
      if (!Number.isFinite(Number(a.x)) || !Number.isFinite(Number(a.z))) continue;
      if (Math.hypot(Number(a.x), Number(a.z)) < 18.0) continue; // starter gorge already covered
      const rad = Math.max(24.0, Number(a.flattenRadius || a.radius || 28.0));
      zones.push({
        id: a.id,
        kind: 'settlement',
        x: Number(a.x),
        z: Number(a.z),
        structureRadius: rad,
        minDist: rad + 24.0,
      });
      seenIds.add(a.id);
    }
  }
  // 4. V16 Six Neutral Faction Enclave Core Footprints (prevent arena clipping into enclave tents/monasteries while allowing outskirt fairs)
  if (typeof macroWorld.getNeutralFactionEnclaves === 'function') {
    for (const enc of macroWorld.getNeutralFactionEnclaves() || []) {
      if (!enc || seenIds.has(enc.id)) continue;
      if (!Number.isFinite(Number(enc.x)) || !Number.isFinite(Number(enc.z))) continue;
      const coreR = Math.max(16.0, Number(enc.coreRadiusM || 20.0));
      zones.push({
        id: enc.id,
        kind: 'neutral_enclave',
        x: Number(enc.x),
        z: Number(enc.z),
        structureRadius: coreR,
        minDist: coreR + 14.0,
      });
      seenIds.add(enc.id);
    }
  }
  return zones;
}

function hasOceanWithinRadius(macroWorld, wx, wz, radiusM = 64.0) {
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const s = macroWorld.sampleMacro(wx + Math.cos(a) * radiusM, wz + Math.sin(a) * radiusM);
    if (s?.isOcean) return true;
  }
  return false;
}

function queryMacroLandformAndWaterAt(macroWorld, qx, qz) {
  const sample = typeof macroWorld?.sampleMacro === 'function' ? macroWorld.sampleMacro(qx, qz) : null;
  const detail =
    typeof macroWorld?.getMacroLandformDetailAt === 'function'
      ? macroWorld.getMacroLandformDetailAt(qx, qz)
      : null;
  if (!sample && !detail) return null;
  const isOcean = Boolean(detail?.isOcean || sample?.isOcean || sample?.waterType === 'ocean');
  const isLake = Boolean(detail?.isLake || sample?.isLake || sample?.waterType === 'lake');
  const isRiver = Boolean(
    detail?.isRiver ||
      detail?.isWaterfall ||
      sample?.isRiver ||
      sample?.isWaterfall ||
      sample?.waterType === 'river' ||
      sample?.waterType === 'waterfall'
  );
  const isLava = Boolean(detail?.isLava || sample?.isLava);
  const isWater = Boolean(isOcean || isLake || isRiver || isLava || sample?.isWater);
  const height = Number(sample?.height ?? detail?.surfaceElevation ?? 6.2);
  const waterY = Number(sample?.waterY ?? detail?.waterLevel ?? 3.8);
  const macroZone = detail?.macroZone || sample?.macroZone || 'rolling_hills';
  return {
    sample,
    detail,
    isOcean,
    isLake,
    isRiver,
    isLava,
    isWater,
    height,
    waterY,
    macroZone,
  };
}

function checkArenaSiteSafetyOnMacroWorld(
  wx,
  wz,
  arenaTier,
  arenaRadiusM,
  domain,
  macroWorld,
  exclusionZones,
  peerArenas,
  encounterId = ''
) {
  const bound = CONTINENTAL_ENCOUNTER_HALF_EXTENT_M;
  if (wx < -bound || wx > bound || wz < -bound || wz > bound) return null;

  for (const zone of exclusionZones) {
    const reqDist = computeRequiredZoneCenterDistance(zone, arenaTier, arenaRadiusM);
    if (Math.hypot(wx - zone.x, wz - zone.z) < reqDist) return null;
  }

  for (const peer of peerArenas) {
    if (peer.id === encounterId) continue;
    const minPeerDist = computeRequiredArenaPairwiseDistance(
      arenaTier,
      peer.arenaTier || 'skirmish',
      arenaRadiusM,
      peer.outerRadiusM || 12.0
    );
    if (Math.hypot(wx - peer.x, wz - peer.z) < minPeerDist) return null;
  }

  if (!macroWorld || typeof macroWorld.sampleMacro !== 'function') {
    return { sample: null, groundY: 6.2 };
  }

  const seaLevel = Number(macroWorld.seaLevel ?? 3.8);
  const c0 = queryMacroLandformAndWaterAt(macroWorld, wx, wz);
  if (!c0 || !c0.sample) return null;
  const s0 = c0.sample;

  const allowLavaCenter = domain === 'volcanic_lava_river_span';
  const allowShallowFord =
    domain === 'river_ford_crossing' ||
    domain === 'south_river_lantern_shoal' ||
    domain === 'greyharbor_river_dock';
  const allowCoastalBeach = domain === 'coastal_beach_reef';
  const allowLakesideShoal = domain === 'inland_lakeside_shoal';
  const isPureTerrestrial =
    !allowLavaCenter && !allowShallowFord && !allowCoastalBeach && !allowLakesideShoal;

  // Center point strict validation: zero terrestrial or shore discs centered in any ocean or lake!
  if (c0.isOcean || c0.isLake) return null;
  if (!allowLavaCenter && c0.isLava) return null;
  if (!allowShallowFord && (c0.isRiver || c0.isWater)) return null;
  if (c0.height < seaLevel + 0.25) return null;
  if (isPureTerrestrial && c0.height < c0.waterY + 0.35) return null;

  // Forbid lakeside stone platforms on high-altitude alpine snow/plateau tarns so mountain lakes stay 100% natural
  if (
    allowLakesideShoal &&
    (c0.height >= 20.0 || c0.macroZone === 'snow_mountain' || c0.macroZone === 'high_plateau')
  ) {
    return null;
  }

  // Full-disc multi-ring + 4-corner safety probe (covers 100% of arenaRadiusM + 2.5m skirt margin, never capped at 28m!)
  const discR = Math.max(12.0, Number(arenaRadiusM) || 13.5);
  const outerR = discR + 2.5;
  const midR = discR * 0.56;
  const cornerOff = outerR * Math.SQRT1_2;

  // Explicit 4 circumscribed AABB corners (+-outerR, +-outerR), 4 disc diagonal corners, and 4 cardinal extremes
  const cornerAndCardinalOffsets = [
    [outerR, outerR],
    [-outerR, outerR],
    [-outerR, -outerR],
    [outerR, -outerR],
    [cornerOff, cornerOff],
    [-cornerOff, cornerOff],
    [-cornerOff, -cornerOff],
    [cornerOff, -cornerOff],
    [outerR, 0],
    [-outerR, 0],
    [0, outerR],
    [0, -outerR],
  ];

  for (let k = 0; k < cornerAndCardinalOffsets.length; k++) {
    const [ox, oz] = cornerAndCardinalOffsets[k];
    const cp = queryMacroLandformAndWaterAt(macroWorld, wx + ox, wz + oz);
    if (!cp) return null;
    // Zero stone disc corners in any inland lake!
    if (cp.isLake) return null;
    if (!allowLavaCenter && cp.isLava) return null;
    if (!allowCoastalBeach && cp.isOcean) return null;
    if (!allowShallowFord && cp.isRiver) return null;
    if (isPureTerrestrial && cp.isWater) return null;
  }

  // 8-point mid-ring probe: inner & middle stone floor must always sit on solid non-lake, non-ocean ground
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const mp = queryMacroLandformAndWaterAt(
      macroWorld,
      wx + Math.cos(ang) * midR,
      wz + Math.sin(ang) * midR
    );
    if (!mp) return null;
    if (mp.isLake || mp.isOcean) return null;
    if (!allowLavaCenter && mp.isLava) return null;
    if (!allowShallowFord && mp.isRiver) return null;
    if (isPureTerrestrial && mp.isWater) return null;
  }

  // 16-point full outer perimeter ring probe at outerR = arenaRadiusM + 2.5m
  let oceanPerimeterHits = 0;
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const sp = queryMacroLandformAndWaterAt(
      macroWorld,
      wx + Math.cos(ang) * outerR,
      wz + Math.sin(ang) * outerR
    );
    if (!sp) return null;
    if (sp.isLake) return null;
    if (!allowLavaCenter && sp.isLava) return null;
    if (!allowShallowFord && sp.isRiver) return null;
    if (sp.isOcean) {
      oceanPerimeterHits++;
      if (!allowCoastalBeach || sp.height < seaLevel - 0.55) return null;
    } else if (isPureTerrestrial && sp.isWater) {
      return null;
    }
  }
  if (allowCoastalBeach && oceanPerimeterHits > 3) return null;
  if (!allowCoastalBeach && oceanPerimeterHits > 0) return null;

  // Outward 8m~16m transition apron dry-land guard: never let gravel transition apron spill into any inland lake or pure-terrestrial ocean!
  const tierSpecForApron = WORLD_ARENA_TIER_SPECS[arenaTier] || WORLD_ARENA_TIER_SPECS.skirmish;
  const apronCheckR = discR + Math.max(8.0, Number(tierSpecForApron.outwardTransitionApronM || 9.0));
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const ap = queryMacroLandformAndWaterAt(
      macroWorld,
      wx + Math.cos(ang) * apronCheckR,
      wz + Math.sin(ang) * apronCheckR
    );
    if (!ap) return null;
    if (ap.isLake) return null;
    if (!allowLavaCenter && ap.isLava) return null;
    if (!allowCoastalBeach && ap.isOcean) return null;
  }

  // V18 R2-08 strict 54-road carriageway zero-overlap guard for newly added V18 Isekai arenas!
  if (String(encounterId || '').startsWith('enc_v18_')) {
    const roadClearR = discR + 4.5;
    const isPointOnAnyRoad = (px, pz) => {
      const rs = macroWorld.sampleMacro(px, pz);
      if ((rs?.roadFactor || 0) > 0.02) return true;
      if (typeof macroWorld.queryRoadAt === 'function' && macroWorld.queryRoadAt(px, pz)?.onRoad) return true;
      return false;
    };
    if (isPointOnAnyRoad(wx, wz)) return null;
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      if (
        isPointOnAnyRoad(wx + Math.cos(ang) * midR, wz + Math.sin(ang) * midR) ||
        isPointOnAnyRoad(wx + Math.cos(ang) * roadClearR, wz + Math.sin(ang) * roadClearR)
      ) {
        return null;
      }
    }
  }

  const walkableY =
    typeof macroWorld.getWalkableHeightAt === 'function'
      ? Number(macroWorld.getWalkableHeightAt(wx, wz))
      : Number(s0.walkableY ?? s0.height ?? 6.2);
  const groundY = allowLavaCenter
    ? Math.max(walkableY, Number(s0.lavaElevation || s0.height || walkableY) + 0.55)
    : Math.max(seaLevel + 0.25, walkableY);

  return { sample: s0, groundY };
}

export function sanitizeEncounterBeaconWorldPos(rawPos = {}, encounterId = '', extraOpts = {}) {
  const def = encounterId && WORLD_ENCOUNTERS_BY_ID ? WORLD_ENCOUNTERS_BY_ID.get(encounterId) : null;
  const fallback = def?.worldPos || { x: 54.0, y: 6.2, z: 34.0 };
  let x = Number.isFinite(Number(rawPos?.x)) ? Number(rawPos.x) : fallback.x;
  let y = Number.isFinite(Number(rawPos?.y)) ? Number(rawPos.y) : fallback.y;
  let z = Number.isFinite(Number(rawPos?.z)) ? Number(rawPos.z) : fallback.z;

  const macroWorld =
    extraOpts.macroWorld !== undefined
      ? extraOpts.macroWorld
      : extraOpts.macroGraph || resolveSharedEncounterMacroWorld(_calibratedForSeed || 'cinder-crown-sword-coast');

  if (extraOpts.requiresFlyingMount || def?.requiresFlyingMount) {
    if (macroWorld && typeof macroWorld.getWalkableHeightAt === 'function') {
      y = Math.max(y, Number((macroWorld.getWalkableHeightAt(x, z) + 38.0).toFixed(2)));
    }
    return { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)), z: Number(z.toFixed(2)) };
  }

  let arenaTier = extraOpts.arenaTier || def?.arenaTier || null;
  let arenaRadiusM = Number(extraOpts.outerRadiusM || def?.arenaOuterRadiusM || 0);
  if (!arenaTier || !(arenaRadiusM > 0)) {
    const arenaInst = selectWorldArenaForEncounter(def || encounterId, extraOpts);
    const m = arenaInst.resolveAdaptiveMetrics({
      ...extraOpts,
      bossBodyScaleClass: extraOpts.bossBodyScaleClass || def?.bossBodyScaleClass,
    });
    arenaTier = m.arenaTier;
    arenaRadiusM = m.outerRadiusM;
  }

  const exclusionZones =
    Array.isArray(extraOpts.exclusionZones) && extraOpts.exclusionZones.length > 0
      ? extraOpts.exclusionZones
      : macroWorld
        ? buildDynamicExclusionZonesFromMacroWorld(macroWorld)
        : ENCOUNTER_SPATIAL_EXCLUSION_ZONES;
  const peerArenas = Array.isArray(extraOpts.peerArenas) ? extraOpts.peerArenas : [];
  const domain = extraOpts.terrainCausalDomain || def?.terrainCausalDomain || 'continental_wilds';
  const seedAngle =
    ((Math.abs(hashArena3(Math.round(x), 7, Math.round(z), String(encounterId).length)) % 360) *
      Math.PI) /
    180;

  for (let pass = 0; pass < 28; pass++) {
    let adjusted = false;

    for (const zone of exclusionZones) {
      const reqDist = computeRequiredZoneCenterDistance(zone, arenaTier, arenaRadiusM);
      const dx = x - zone.x;
      const dz = z - zone.z;
      const dist = Math.hypot(dx, dz);
      if (dist < reqDist) {
        const ang = dist > 0.05 ? Math.atan2(dz, dx) : seedAngle;
        x = zone.x + Math.cos(ang) * (reqDist + 2.0);
        z = zone.z + Math.sin(ang) * (reqDist + 2.0);
        adjusted = true;
      }
    }

    for (const peer of peerArenas) {
      if (peer.id === encounterId) continue;
      const minPeerDist = computeRequiredArenaPairwiseDistance(
        arenaTier,
        peer.arenaTier || 'skirmish',
        arenaRadiusM,
        peer.outerRadiusM || 12.0
      );
      const dx = x - peer.x;
      const dz = z - peer.z;
      const dist = Math.hypot(dx, dz);
      if (dist < minPeerDist) {
        const ang = dist > 0.05 ? Math.atan2(dz, dx) : seedAngle + 0.75;
        x = peer.x + Math.cos(ang) * (minPeerDist + 2.5);
        z = peer.z + Math.sin(ang) * (minPeerDist + 2.5);
        adjusted = true;
      }
    }

    const domBounds = extraOpts.causalBounds || null;
    const minBX = domBounds ? domBounds.minX : -CONTINENTAL_ENCOUNTER_HALF_EXTENT_M;
    const maxBX = domBounds ? domBounds.maxX : CONTINENTAL_ENCOUNTER_HALF_EXTENT_M;
    const minBZ = domBounds ? domBounds.minZ : -CONTINENTAL_ENCOUNTER_HALF_EXTENT_M;
    const maxBZ = domBounds ? domBounds.maxZ : CONTINENTAL_ENCOUNTER_HALF_EXTENT_M;
    x = Math.max(minBX, Math.min(maxBX, x));
    z = Math.max(minBZ, Math.min(maxBZ, z));
    if (!adjusted) break;
  }

  // If live MacroWorldGraph is provided and current spot lands in ocean/lake/unsafe water, spiral to nearest dry causal land
  if (macroWorld && typeof macroWorld.sampleMacro === 'function') {
    const check0 = checkArenaSiteSafetyOnMacroWorld(
      x,
      z,
      arenaTier,
      arenaRadiusM,
      domain,
      macroWorld,
      exclusionZones,
      peerArenas,
      encounterId
    );
    if (check0) {
      y = check0.groundY;
    } else {
      let rescued = null;
      for (let rad = 18; rad <= 960 && !rescued; rad += 20) {
        const steps = Math.max(16, Math.round(rad / 12));
        for (let s = 0; s < steps; s++) {
          const ang = seedAngle + (s / steps) * Math.PI * 2;
          const cx = x + Math.cos(ang) * rad;
          const cz = z + Math.sin(ang) * rad;
          const ok = checkArenaSiteSafetyOnMacroWorld(
            cx,
            cz,
            arenaTier,
            arenaRadiusM,
            domain,
            macroWorld,
            exclusionZones,
            peerArenas,
            encounterId
          );
          if (ok) {
            rescued = { x: cx, y: ok.groundY, z: cz };
            break;
          }
        }
      }
      if (rescued) {
        x = rescued.x;
        y = rescued.y;
        z = rescued.z;
      } else if (typeof macroWorld.getWalkableHeightAt === 'function') {
        y = Math.max(Number(macroWorld.seaLevel ?? 3.8) + 0.35, macroWorld.getWalkableHeightAt(x, z));
      }
    }
  }

  return {
    x: Number(x.toFixed(2)),
    y: Number(y.toFixed(2)),
    z: Number(z.toFixed(2)),
  };
}

/**
 * Precomputes domain feature candidate pools on a `MacroWorldGraph` instance once per calibration
 * so all 48 encounters snap 1:1 to real Northeast volcano, lava river, Southern/SW beaches & sea-cliffs,
 * `wagon_road` caravan chokepoints, river shallow fords, alluvial plain corridors, and 4 inland mirror lakes.
 */
function buildMacroWorldCausalFeaturePools(macroWorld) {
  const seaLevel = Number(macroWorld.seaLevel ?? 3.8);
  const pools = {
    volcanicLavaSpans: [],
    volcanicWastes: [],
    coastalBeaches: [],
    coastalCliffs: [],
    wagonRoadThroats: [],
    riverFords: [],
    alluvialPlains: [],
    lakesideShoals: [],
    alpineSnowPasses: [],
    faultPlateaus: [],
    westernQuarries: [],
    undeadMarshes: [],
    neutralEnclaveOutskirts: [],
  };

  // 0. V16 Six Neutral Faction Enclave Dry Outskirt Rings (for causal neutral-faction encounters)
  if (typeof macroWorld.getNeutralFactionEnclaves === 'function') {
    for (const enc of macroWorld.getNeutralFactionEnclaves() || []) {
      if (!enc || !Number.isFinite(Number(enc.x)) || !Number.isFinite(Number(enc.z))) continue;
      const baseR = Math.max(58.0, Number(enc.coreRadiusM || 20.0) + 42.0);
      for (const ringR of [baseR, baseR + 20.0, baseR + 42.0, baseR + 64.0]) {
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2;
          const wx = Number(enc.x) + Math.cos(a) * ringR;
          const wz = Number(enc.z) + Math.sin(a) * ringR;
          const q = queryMacroLandformAndWaterAt(macroWorld, wx, wz);
          if (!q || q.isOcean || q.isLake || q.isRiver || q.isLava || q.isWater) continue;
          if (q.height < seaLevel + 0.45) continue;
          pools.neutralEnclaveOutskirts.push({
            x: wx,
            z: wz,
            enclaveId: enc.id,
            neutralFactionId: enc.factionId,
            rotationY: Math.atan2(Number(enc.x) - wx, Number(enc.z) - wz),
            priority: 94 - (ringR - baseR) * 0.25 - (q.sample?.cliffiness || 0) * 30,
          });
        }
      }
    }
  }

  // 1. Northeast Active Volcano & Molten Lava River Channels
  const vol = macroWorld._volcano || null;
  const vCx = Number(vol?.cx ?? 973);
  const vCz = Number(vol?.cz ?? -819);
  const calR = Number(vol?.calderaRadiusM ?? 64);
  const wasteR = Number(vol?.wastelandRadiusM ?? 420);
  const lavaSegs = vol?.segments || macroWorld.lavaChannelSegments || [];
  for (let i = 0; i < lavaSegs.length; i++) {
    const seg = lavaSegs[i];
    for (const t of [0.5, 0.25, 0.75]) {
      const lx = seg.ax + (seg.bx - seg.ax) * t;
      const lz = seg.az + (seg.bz - seg.az) * t;
      const dCal = Math.hypot(lx - vCx, lz - vCz);
      if (dCal >= calR + 28) {
        const rotY = Math.atan2(seg.vx || 1, seg.vz || 0) + Math.PI * 0.5;
        pools.volcanicLavaSpans.push({
          x: lx,
          z: lz,
          rotationY: rotY,
          priority: 100 - Math.abs(dCal - (calR + 135)) * 0.2,
        });
      }
    }
  }
  for (let r = calR + 62; r <= wasteR + 210; r += 38) {
    const steps = Math.max(14, Math.round((r * Math.PI * 2) / 48));
    for (let s = 0; s < steps; s++) {
      const a = (s / steps) * Math.PI * 2;
      const wx = vCx + Math.cos(a) * r;
      const wz = vCz + Math.sin(a) * r;
      if (wx < 380 || wx > 1148 || wz < -1148 || wz > -220) continue;
      const sm = macroWorld.sampleMacro(wx, wz);
      if (!sm || sm.isOcean || sm.isLake || sm.isLava) continue;
      if ((sm.cliffiness || 0) > 0.42) continue;
      pools.volcanicWastes.push({
        x: wx,
        z: wz,
        rotationY: Math.atan2(vCx - wx, vCz - wz),
        priority: (sm.macroZone === 'active_volcano' ? 60 : 30) - (sm.cliffiness || 0) * 35,
      });
    }
  }

  // 2. Real Four-Tier Road Network: Caravan `wagon_road` Chokepoints
  const roadGraph = typeof macroWorld.getRoadNetworkGraph === 'function' ? macroWorld.getRoadNetworkGraph() : null;
  const wagonEdges = roadGraph?.tiers?.wagon_road || [];
  for (const edge of wagonEdges) {
    const pts = edge?.points || [];
    if (pts.length < 2) continue;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = Array.isArray(pts[i]) ? { x: pts[i][0], z: pts[i][1] } : pts[i];
      const p1 = Array.isArray(pts[i + 1]) ? { x: pts[i + 1][0], z: pts[i + 1][1] } : pts[i + 1];
      const segLen = Math.hypot(p1.x - p0.x, p1.z - p0.z);
      if (segLen < 8) continue;
      const tx = (p1.x - p0.x) / segLen;
      const tz = (p1.z - p0.z) / segLen;
      const nx = -tz;
      const nz = tx;
      const subSteps = Math.max(1, Math.floor(segLen / 26));
      for (let k = 0; k <= subSteps; k++) {
        const edgeProgress = (i + k / Math.max(1, subSteps)) / Math.max(1, pts.length - 1);
        if (edgeProgress < 0.14 || edgeProgress > 0.86) continue;
        const rx = p0.x + (p1.x - p0.x) * (k / Math.max(1, subSteps));
        const rz = p0.z + (p1.z - p0.z) * (k / Math.max(1, subSteps));
        const rotY = Math.atan2(tx, tz);
        for (const lat of [0, 7.5, -7.5, 13.0, -13.0]) {
          pools.wagonRoadThroats.push({
            x: rx + nx * lat,
            z: rz + nz * lat,
            roadDistM: Math.abs(lat),
            rotationY: rotY,
            priority: 90 - Math.abs(lat) * 1.4 - Math.abs(edgeProgress - 0.5) * 25,
          });
        }
      }
    }
  }

  // 3. Real Mainstem & Tributary River Shallow Fords
  const riverSegs = macroWorld.riverSegments || [];
  for (let i = 0; i < riverSegs.length; i += 2) {
    const seg = riverSegs[i];
    if (!seg || seg.isPlungeWaterfall) continue;
    const mx = (seg.ax + seg.bx) * 0.5;
    const mz = (seg.az + seg.bz) * 0.5;
    const segLen = Math.max(0.1, Math.hypot(seg.vx || 1, seg.vz || 0));
    const nx = -(seg.vz || 0) / segLen;
    const nz = (seg.vx || 1) / segLen;
    const rotY = Math.atan2(nx, nz);
    const bankOff = (seg.halfWidth || 5.0) + 4.2;
    for (const side of [1, -1]) {
      const fx = mx + nx * bankOff * side;
      const fz = mz + nz * bankOff * side;
      const sm = macroWorld.sampleMacro(fx, fz);
      if (!sm || sm.isOcean || sm.isLake || sm.isLava) continue;
      if (sm.height >= seaLevel + 0.35 && sm.height <= (seg.waterY || sm.height) + 4.5) {
        pools.riverFords.push({
          x: fx,
          z: fz,
          rotationY: rotY,
          priority: (seg.hasSandbar ? 85 : 65) - Math.abs(sm.height - (seg.waterY || sm.height)) * 6,
        });
      }
    }
  }

  // 4. Lowland & Temperate Inland Mirror Lake Dry Shorelines (excluding high-altitude alpine glacial tarns >= 20m)
  for (const lake of macroWorld.lakes || []) {
    if (Number(lake.waterY ?? 0) >= 20.0) continue;
    const rx = Number(lake.rx || lake.radius || 84);
    const rz = Number(lake.rz || lake.radius || 64);
    const cosA = Number(lake.cosA ?? 1);
    const sinA = Number(lake.sinA ?? 0);
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      for (const mult of [1.34, 1.44, 1.56, 1.68]) {
        const lx = Math.cos(a) * rx * mult;
        const lz = Math.sin(a) * rz * mult;
        const wx = lake.x + lx * cosA - lz * sinA;
        const wz = lake.z + lx * sinA + lz * cosA;
        const q = queryMacroLandformAndWaterAt(macroWorld, wx, wz);
        if (!q || q.isOcean || q.isLake || q.isRiver || q.isLava || q.isWater) continue;
        const dh = q.height - Number(lake.waterY || q.height);
        if (dh >= 0.45 && dh <= 7.5) {
          pools.lakesideShoals.push({
            x: wx,
            z: wz,
            lakeId: lake.id,
            rotationY: Math.atan2(lake.x - wx, lake.z - wz),
            priority: 92 - Math.abs(dh - 1.4) * 6,
          });
          break;
        }
      }
    }
  }

  // 5. Continental Grid Scan for Southern/SW Beaches, Sea-Cliffs, Alluvial Plains, NW Plateau, N Snowpeaks, Quarries & Black Marsh
  for (let wz = -1110; wz <= 1110; wz += 32) {
    for (let wx = -1110; wx <= 1110; wx += 32) {
      const sm = macroWorld.sampleMacro(wx, wz);
      if (!sm || sm.isOcean || sm.isLake || sm.isRiver || sm.isLava) continue;
      const h = sm.height;
      const cliff = sm.cliffiness || 0;

      // Southern & Southwestern Sandy Beaches (SEA_LEVEL_Y = 3.8m)
      if (
        wz > 180 &&
        h >= seaLevel + 0.22 &&
        h <= seaLevel + 4.2 &&
        (sm.coastalSubCode === 1 || hasOceanWithinRadius(macroWorld, wx, wz, 46))
      ) {
        pools.coastalBeaches.push({
          x: wx,
          z: wz,
          rotationY: 0,
          priority: (sm.coastalSubCode === 1 ? 95 : 72) - Math.abs(h - (seaLevel + 1.1)) * 8,
        });
      }

      // Southern & Southwestern Sea-Cliff Headlands
      if (
        wz > 240 &&
        h >= seaLevel + 4.4 &&
        h <= seaLevel + 34.0 &&
        (sm.coastalSubCode === 2 || hasOceanWithinRadius(macroWorld, wx, wz, 86))
      ) {
        pools.coastalCliffs.push({
          x: wx,
          z: wz,
          rotationY: 0,
          priority: (sm.coastalSubCode === 2 ? 96 : 78) - cliff * 18,
        });
      }

      // Alluvial Plain Open Corridors
      if (sm.macroZone === 'alluvial_plain' && cliff < 0.16 && h >= seaLevel + 0.8) {
        pools.alluvialPlains.push({
          x: wx,
          z: wz,
          rotationY: 0.24,
          priority: 80 - cliff * 50,
        });
      }

      // Northwest Faulted High Plateau
      if (sm.macroZone === 'high_plateau' && wx < -320 && wz < 40 && cliff < 0.24) {
        pools.faultPlateaus.push({
          x: wx,
          z: wz,
          rotationY: 0,
          priority: 84 - cliff * 45,
        });
      }

      // Northern Alpine Snow Mountain Passes
      if ((sm.macroZone === 'snow_mountain' || (wz < -540 && (sm.snowCover || 0) > 0.25)) && wz < -500 && cliff < 0.36) {
        pools.alpineSnowPasses.push({
          x: wx,
          z: wz,
          rotationY: 0,
          priority: 82 + (sm.snowCover || 0) * 15 - cliff * 35,
        });
      }

      // Western Ore Foothills & Quarries
      if (wx < -300 && wz > -360 && wz < 520 && (sm.macroZone === 'alpine_mountain' || sm.macroZone === 'rolling_hills') && cliff < 0.34) {
        pools.westernQuarries.push({
          x: wx,
          z: wz,
          rotationY: 0,
          priority: 76 - cliff * 30,
        });
      }

      // Southwestern Undead Black Marsh Lowlands
      if (wx < -110 && wz > 160 && wz < 720 && h >= seaLevel + 0.45 && h <= seaLevel + 14.0 && cliff < 0.22) {
        pools.undeadMarshes.push({
          x: wx,
          z: wz,
          rotationY: 0,
          priority: 78 - Math.abs(wx - -320) * 0.03 - Math.abs(wz - 460) * 0.03,
        });
      }
    }
  }

  return pools;
}

function selectCausalCandidatePoolForDomain(domain, pools) {
  switch (domain) {
    case 'volcanic_lava_river_span':
      return pools.volcanicLavaSpans.length > 0 ? pools.volcanicLavaSpans : pools.volcanicWastes;
    case 'volcanic_obsidian_wastes':
      return pools.volcanicWastes;
    case 'coastal_beach_reef':
      return pools.coastalBeaches;
    case 'coastal_cliff_headland':
      return pools.coastalCliffs.length > 0 ? pools.coastalCliffs : pools.coastalBeaches;
    case 'caravan_highway_throat':
      return pools.wagonRoadThroats;
    case 'river_ford_crossing':
    case 'south_river_lantern_shoal':
    case 'greyharbor_river_dock':
      return pools.riverFords;
    case 'alluvial_aqueduct_plain':
    case 'eastern_ancient_plain':
    case 'goldensheaf_meadow':
      return pools.alluvialPlains;
    case 'inland_lakeside_shoal':
      return pools.lakesideShoals;
    case 'alpine_snow_pass':
    case 'northern_pass_front':
    case 'northern_abyss_rift':
      return pools.alpineSnowPasses;
    case 'fault_plateau_meadow':
      return pools.faultPlateaus;
    case 'mountain_ore_quarry':
    case 'western_iron_ridge':
      return pools.westernQuarries;
    case 'undead_black_marsh':
      return pools.undeadMarshes;
    case 'neutral_enclave_outskirts':
      return pools.neutralEnclaveOutskirts;
    default:
      return null;
  }
}

/**
 * Solves a single encounter's 1:1 causally aligned, zero-collision, zero-ocean-submersion
 * `(x, y, z, recommendedRotationY)` site on a live `MacroWorldGraph`.
 */
export function solveCausalArenaSiteOnMacroWorld(encounterDef, macroWorld, options = {}) {
  const targetRaw = options.targetRawPos || encounterDef.worldPos || { x: 88.0, y: 6.2, z: -68.0 };
  if (encounterDef.requiresFlyingMount) {
    const skyPos = sanitizeEncounterBeaconWorldPos(targetRaw, encounterDef.id, {
      requiresFlyingMount: true,
      macroWorld,
    });
    return { worldPos: skyPos, recommendedRotationY: 0, matchedFeaturePool: 'sky_floating_island' };
  }

  // V19 R6-08 Causal Domain 1: Pelagic Open-Ocean & Offshore Island Encounters (100% Ocean, 0% Dry Land!)
  if (encounterDef.causalGeographicRealm === 'pelagic_ocean') {
    const seaLevel =
      macroWorld && typeof macroWorld.getSeaLevel === 'function' ? Number(macroWorld.getSeaLevel()) : 3.8;
    const peerPelagic = Array.isArray(options.peerPelagicArenas) ? options.peerPelagicArenas : [];
    const isTruePelagicPoint = (px, pz) => {
      if (!macroWorld || typeof macroWorld.sampleMacro !== 'function') {
        return pz >= 820;
      }
      const c0 = macroWorld.sampleMacro(px, pz);
      if (!c0 || !c0.isOcean) return false;
      for (let rIdx = 0; rIdx < 8; rIdx++) {
        const ang = (rIdx * Math.PI) / 4;
        const probe = macroWorld.sampleMacro(px + Math.cos(ang) * 48.0, pz + Math.sin(ang) * 48.0);
        if (!probe || !probe.isOcean) return false;
      }
      for (const p of peerPelagic) {
        if (Math.hypot(px - p.x, pz - p.z) < 110.0) return false;
      }
      return true;
    };

    let chosenX = Number(targetRaw.x ?? 0);
    let chosenZ = Math.max(880.0, Number(targetRaw.z ?? 1020.0));
    if (!isTruePelagicPoint(chosenX, chosenZ)) {
      let bestDist = Infinity;
      for (let gz = 860; gz <= 1180; gz += 50) {
        for (let gx = -760; gx <= 760; gx += 60) {
          if (!isTruePelagicPoint(gx, gz)) continue;
          const d = Math.hypot(gx - targetRaw.x, gz - targetRaw.z);
          if (d < bestDist) {
            bestDist = d;
            chosenX = gx;
            chosenZ = gz;
          }
        }
      }
    }
    return {
      worldPos: {
        x: Number(chosenX.toFixed(2)),
        y: Number(seaLevel.toFixed(2)),
        z: Number(chosenZ.toFixed(2)),
      },
      recommendedRotationY: 0,
      matchedFeaturePool: 'pelagic_open_ocean',
    };
  }

  // V19 R6-08 Causal Domain 2: Sparse Subterranean Underworld Encounters (100% Underground y <= -14m, Sparse Spacing!)
  if (encounterDef.causalGeographicRealm === 'subterranean_underworld') {
    const floor = Math.max(1, Math.min(5, Number(encounterDef.stratumFloor || 1)));
    const subY = Number((-14.0 - floor * 7.5).toFixed(2));
    const peerSub = Array.isArray(options.peerSubterraneanArenas) ? options.peerSubterraneanArenas : [];
    let chosenX = Math.max(-820.0, Math.min(820.0, Number(targetRaw.x ?? 0)));
    let chosenZ = Math.max(-820.0, Math.min(820.0, Number(targetRaw.z ?? 0)));
    const isSparseSubPoint = (px, pz) => {
      for (const p of peerSub) {
        if (Math.hypot(px - p.x, pz - p.z) < 135.0) return false;
      }
      return true;
    };
    if (!isSparseSubPoint(chosenX, chosenZ)) {
      for (let rad = 140; rad <= 700; rad += 70) {
        let found = false;
        for (let a = 0; a < 12; a++) {
          const ang = (a * Math.PI) / 6;
          const nx = Math.max(-820.0, Math.min(820.0, chosenX + Math.cos(ang) * rad));
          const nz = Math.max(-820.0, Math.min(820.0, chosenZ + Math.sin(ang) * rad));
          if (isSparseSubPoint(nx, nz)) {
            chosenX = nx;
            chosenZ = nz;
            found = true;
            break;
          }
        }
        if (found) break;
      }
    }
    return {
      worldPos: {
        x: Number(chosenX.toFixed(2)),
        y: subY,
        z: Number(chosenZ.toFixed(2)),
      },
      recommendedRotationY: 0,
      matchedFeaturePool: `subterranean_stratum_f${floor}`,
    };
  }

  // V19 R6-08 Causal Domain 3: Royal Capital & Major Walled/Port City Civic Venues (NEVER Small Villages or Ocean!)
  if (encounterDef.requiredSettlementTier) {
    const seaLevel =
      macroWorld && typeof macroWorld.getSeaLevel === 'function' ? Number(macroWorld.getSeaLevel()) : 3.8;
    const placements =
      macroWorld && typeof macroWorld.getMacroSettlementPlacements === 'function'
        ? macroWorld.getMacroSettlementPlacements()
        : [];
    const reqTier = encounterDef.requiredSettlementTier;
    const eligibleSettlements = placements.filter((s) => {
      if (!s || s.tier === 'small_village') return false;
      if (reqTier === 'royal_capital') {
        return s.tier === 'royal_capital';
      }
      if (reqTier === 'royal_capital_or_grand_port') {
        return s.tier === 'royal_capital' || (s.tier === 'medium_town' && /port|harbor/i.test(String(s.id)));
      }
      if (reqTier === 'royal_capital_or_walled_city') {
        return (
          s.tier === 'royal_capital' ||
          (s.tier === 'medium_town' && /fortress|market|hub|port|harbor/i.test(String(s.id)))
        );
      }
      return s.tier === 'royal_capital';
    });

    const chosenSettlement =
      eligibleSettlements.find((s) => s.id === encounterDef.targetMacroSettlementId) ||
      eligibleSettlements[0] || {
        id: 'capital_morningstar_dawncrest',
        tier: 'royal_capital',
        x: 238.0,
        z: 396.0,
        radius: 68.0,
      };

    const peerCivic = Array.isArray(options.peerCivicArenas) ? options.peerCivicArenas : [];
    let bestPt = null;
    for (const ringR of [22.0, 32.0, 42.0, 14.0, 0.0]) {
      for (let a = 0; a < 12; a++) {
        const ang = (a * Math.PI) / 6 + (Number(encounterDef.v19EventSlotIndex || 1) * 0.52);
        const px = chosenSettlement.x + Math.cos(ang) * ringR;
        const pz = chosenSettlement.z + Math.sin(ang) * ringR;
        const sm =
          macroWorld && typeof macroWorld.sampleMacro === 'function' ? macroWorld.sampleMacro(px, pz) : null;
        if (sm && (sm.isOcean || sm.isLake)) continue;
        let tooClose = false;
        for (const p of peerCivic) {
          if (Math.hypot(px - p.x, pz - p.z) < 42.0) {
            tooClose = true;
            break;
          }
        }
        if (tooClose) continue;
        const walkY =
          macroWorld && typeof macroWorld.getWalkableHeightAt === 'function'
            ? Number(macroWorld.getWalkableHeightAt(px, pz))
            : Number(sm?.height ?? 10.0);
        bestPt = {
          x: Number(px.toFixed(2)),
          y: Number(Math.max(seaLevel + 0.45, walkY).toFixed(2)),
          z: Number(pz.toFixed(2)),
        };
        break;
      }
      if (bestPt) break;
    }
    if (!bestPt) {
      bestPt = {
        x: Number(chosenSettlement.x.toFixed(2)),
        y: Number((seaLevel + 4.5).toFixed(2)),
        z: Number(chosenSettlement.z.toFixed(2)),
      };
    }
    return {
      worldPos: bestPt,
      recommendedRotationY: 0,
      matchedFeaturePool: `civic_${chosenSettlement.tier}:${chosenSettlement.id}`,
      matchedMacroSettlementId: chosenSettlement.id,
      matchedMacroSettlementTier: chosenSettlement.tier,
    };
  }

  const arenaTier = options.arenaTier || encounterDef.arenaTier || 'skirmish';
  const arenaRadiusM = Number(options.outerRadiusM || encounterDef.arenaOuterRadiusM || 13.5);
  const domain = options.terrainCausalDomain || encounterDef.terrainCausalDomain || 'continental_wilds';
  const exclusionZones = options.exclusionZones || buildDynamicExclusionZonesFromMacroWorld(macroWorld);
  const peerArenas = options.peerArenas || [];
  const pools = options.featurePools || buildMacroWorldCausalFeaturePools(macroWorld);

  // Keep starter gorge gateway encounters close to Starter Mill Gorge while ensuring dry, collision-free ground
  const isStarterRingDomain =
    domain === 'starter_east_highway' ||
    domain === 'starter_west_highway' ||
    domain === 'south_caravan_road' ||
    domain === 'gorge_north_waterfall_cliff';

  const pool = isStarterRingDomain ? null : selectCausalCandidatePoolForDomain(domain, pools);
  if (Array.isArray(pool) && pool.length > 0) {
    const hashBias = Math.abs(hashArena3(17, 31, 47, String(encounterDef.id).length + encounterDef.id.charCodeAt(4)));
    const scoredCandidates = new Array(pool.length);
    for (let i = 0; i < pool.length; i++) {
      const cand = pool[i];
      const distToTarget = Math.hypot(cand.x - targetRaw.x, cand.z - targetRaw.z);
      const jitter = ((hashArena3(Math.round(cand.x), i, Math.round(cand.z), hashBias) % 100) / 100) * 6.5;
      const enclaveBonus =
        (encounterDef.neutralEnclaveId && cand.enclaveId === encounterDef.neutralEnclaveId ? 42 : 0) +
        (encounterDef.neutralFactionId && cand.neutralFactionId === encounterDef.neutralFactionId ? 24 : 0);
      const score = (cand.priority || 50) + enclaveBonus - distToTarget * 0.042 + jitter;
      scoredCandidates[i] = { cand, idx: i, score };
    }
    scoredCandidates.sort((a, b) => b.score - a.score || a.idx - b.idx);
    for (let sIdx = 0; sIdx < scoredCandidates.length; sIdx++) {
      const { cand } = scoredCandidates[sIdx];
      const safety = checkArenaSiteSafetyOnMacroWorld(
        cand.x,
        cand.z,
        arenaTier,
        arenaRadiusM,
        domain,
        macroWorld,
        exclusionZones,
        peerArenas,
        encounterDef.id
      );
      if (!safety) continue;
      return {
        worldPos: {
          x: Number(cand.x.toFixed(2)),
          y: Number(safety.groundY.toFixed(2)),
          z: Number(cand.z.toFixed(2)),
        },
        recommendedRotationY: Number((cand.rotationY || 0).toFixed(4)),
        matchedFeaturePool: domain,
      };
    }
  }

  const sanitized = sanitizeEncounterBeaconWorldPos(targetRaw, encounterDef.id, {
    arenaTier,
    outerRadiusM: arenaRadiusM,
    requiresFlyingMount: false,
    peerArenas,
    exclusionZones,
    terrainCausalDomain: domain,
    macroWorld,
  });
  return { worldPos: sanitized, recommendedRotationY: 0, matchedFeaturePool: 'continental_sanitized' };
}

const CALIBRATED_CATALOG_CACHE = new WeakMap();
let _calibratedForSeed = null;

function _normalizeEncounterMacroSeed(rawSeed = 'cinder-crown-sword-coast') {
  const raw = String(rawSeed || 'cinder-crown-sword-coast').split('::')[0].trim();
  if (!raw || raw === 'cinder-crown-log-horizon-v11-2026') {
    return 'cinder-crown-sword-coast';
  }
  return raw;
}

function resolveSharedEncounterMacroWorld(rawSeed = 'cinder-crown-sword-coast') {
  const seed = _normalizeEncounterMacroSeed(rawSeed);
  return typeof MacroWorldGraph.getShared === 'function'
    ? MacroWorldGraph.getShared(seed)
    : new MacroWorldGraph(seed);
}

/**
 * Dynamically calibrates all encounters in `catalogList` 1:1 against a live `MacroWorldGraph`
 * instance (Northeast active volcano & molten lava river, Southern/SW `SEA_LEVEL_Y = 3.8m` beaches & sea-cliffs,
 * `wagon_road` caravan chokepoints, shallow river fords, alluvial plain corridors, 4 inland mirror lakes,
 * and 100% exclusion of all `getMacroSettlementPlacements()` distant Royal Capitals, Towns & Villages).
 */
export function calibrateEncountersWithMacroWorld(macroWorld, rawOrEnrichedList = null) {
  const mg = macroWorld || resolveSharedEncounterMacroWorld('cinder-crown-sword-coast');
  if (!rawOrEnrichedList && CALIBRATED_CATALOG_CACHE.has(mg)) {
    return CALIBRATED_CATALOG_CACHE.get(mg);
  }

  const sourceList = rawOrEnrichedList || RAW_WORLD_ENCOUNTERS_LIST;
  const exclusionZones = buildDynamicExclusionZonesFromMacroWorld(mg);
  const featurePools = buildMacroWorldCausalFeaturePools(mg);
  const placedGroundArenas = [];
  const placedPelagicArenas = [];
  const placedSubterraneanArenas = [];
  const placedCivicArenas = [];
  const calibratedList = [];
  const byId = new Map();

  // Place terrain-specialized & colossal world boss encounters first so specialized features get prime anchor slots,
  // then assemble final catalog in canonical RAW_WORLD_ENCOUNTERS_LIST order.
  const indexed = sourceList.map((raw, idx) => {
    const assign = ENCOUNTER_ARENA_ASSIGNMENTS[raw.id] || {};
    const bossBodyScaleClass =
      raw.bossBodyScaleClass ||
      assign.bossBodyScaleClass ||
      (raw.isColossalWorldBoss ? 'colossal_titan' : raw.isWorldRaidAnomaly ? 'large_elite' : 'humanoid_party');
    const arenaInst = selectWorldArenaForEncounter(
      { ...raw, arenaArchetypeId: raw.arenaArchetypeId || assign.arenaArchetypeId, bossBodyScaleClass },
      { bossBodyScaleClass }
    );
    const metrics = arenaInst.resolveAdaptiveMetrics({
      bossBodyScaleClass,
      requiresFlyingMount: Boolean(raw.requiresFlyingMount),
    });
    const terrainCausalDomain =
      raw.terrainCausalDomain || assign.terrainCausalDomain || arenaInst.terrainCausalDomain || 'continental_wilds';
    const isStarter =
      terrainCausalDomain === 'starter_east_highway' ||
      terrainCausalDomain === 'starter_west_highway' ||
      terrainCausalDomain === 'south_caravan_road' ||
      terrainCausalDomain === 'gorge_north_waterfall_cliff';
    const baseOrderWeight = isStarter
      ? 0
      : terrainCausalDomain === 'volcanic_lava_river_span'
        ? 1
        : metrics.arenaTier === 'colossal_world_boss'
          ? 2
          : metrics.arenaTier === 'elite_stronghold'
            ? 3
            : 4;
    // Place all legacy encounters first (0..4) and V18 additions (10..14) untouched, then solve V19 causal realms (20..24)!
    const orderWeight = raw.isV19DynamicWorldEvent
      ? 20 + baseOrderWeight
      : raw.isV18IsekaiEvent
        ? 10 + baseOrderWeight
        : baseOrderWeight;
    return { raw, idx, assign, bossBodyScaleClass, arenaInst, metrics, terrainCausalDomain, orderWeight };
  });

  const placementOrder = [...indexed].sort((a, b) => a.orderWeight - b.orderWeight || a.idx - b.idx);
  const solvedByIdx = new Array(indexed.length);

  for (const entry of placementOrder) {
    const { raw, idx, assign, arenaInst, metrics, terrainCausalDomain } = entry;
    const targetRawPos = assign.causalWorldPos || raw.worldPos;

    const solved = solveCausalArenaSiteOnMacroWorld(
      {
        ...raw,
        id: raw.id,
        worldPos: targetRawPos,
        arenaTier: metrics.arenaTier,
        arenaOuterRadiusM: metrics.outerRadiusM,
        terrainCausalDomain,
        requiresFlyingMount: Boolean(raw.requiresFlyingMount),
      },
      mg,
      {
        targetRawPos,
        arenaTier: metrics.arenaTier,
        outerRadiusM: metrics.outerRadiusM,
        terrainCausalDomain,
        exclusionZones,
        peerArenas: placedGroundArenas,
        peerPelagicArenas: placedPelagicArenas,
        peerSubterraneanArenas: placedSubterraneanArenas,
        peerCivicArenas: placedCivicArenas,
        featurePools,
      }
    );

    const safeWorldPos = solved.worldPos;
    if (raw.causalGeographicRealm === 'pelagic_ocean') {
      placedPelagicArenas.push({
        id: raw.id,
        x: safeWorldPos.x,
        z: safeWorldPos.z,
        arenaTier: metrics.arenaTier,
        outerRadiusM: metrics.outerRadiusM,
      });
    } else if (raw.causalGeographicRealm === 'subterranean_underworld') {
      placedSubterraneanArenas.push({
        id: raw.id,
        x: safeWorldPos.x,
        y: safeWorldPos.y,
        z: safeWorldPos.z,
        stratumFloor: raw.stratumFloor || 1,
        arenaTier: metrics.arenaTier,
        outerRadiusM: metrics.outerRadiusM,
      });
    } else if (raw.requiredSettlementTier) {
      placedCivicArenas.push({
        id: raw.id,
        x: safeWorldPos.x,
        z: safeWorldPos.z,
        arenaTier: metrics.arenaTier,
        outerRadiusM: metrics.outerRadiusM,
      });
    } else if (!raw.requiresFlyingMount) {
      placedGroundArenas.push({
        id: raw.id,
        x: safeWorldPos.x,
        z: safeWorldPos.z,
        arenaTier: metrics.arenaTier,
        outerRadiusM: metrics.outerRadiusM,
      });
    }

    const isHostileEncounter = Boolean(
      raw.isHostileEncounter ||
        assign.isHostileEncounter ||
        raw.isWorldRaidAnomaly ||
        raw.isColossalWorldBoss ||
        raw.hostileFactionId ||
        assign.hostileFactionId
    );
    const hostileFactionId = isHostileEncounter
      ? raw.hostileFactionId ||
        assign.hostileFactionId ||
        arenaInst.defaultHostileFactionId ||
        'cinder_crown_cabal'
      : null;
    const hostileFactionNameZh = hostileFactionId
      ? HOSTILE_FACTIONS_CATALOG[hostileFactionId]?.nameZh ||
        CANONICAL_FACTION_RELATIONS[hostileFactionId]?.nameZh ||
        hostileFactionId
      : null;
    const grimProfileKey =
      raw.grimProfileId ||
      assign.grimProfileId ||
      arenaInst.defaultGrimProfileId ||
      (hostileFactionId ? HOSTILE_FACTIONS_CATALOG[hostileFactionId]?.defaultGrimProfileId : null);
    const grimAtmosphereProfile =
      isHostileEncounter && grimProfileKey ? GRIM_ATMOSPHERE_PROFILES[grimProfileKey] || null : null;

    const item = Object.freeze({
      ...raw,
      arenaArchetypeId: arenaInst.id,
      arenaClassName: arenaInst.constructor.name,
      arenaNameZh: arenaInst.nameZh,
      arenaTier: metrics.arenaTier,
      bossBodyScaleClass: metrics.bossBodyScaleClass,
      arenaOuterRadiusM: metrics.outerRadiusM,
      arenaDiameterM: metrics.diameterM,
      arenaInnerClearDiameterM: metrics.innerClearDiameterM,
      terrainCausalDomain,
      matchedCausalFeaturePool: solved.matchedFeaturePool,
      matchedMacroSettlementId: solved.matchedMacroSettlementId || null,
      matchedMacroSettlementTier: solved.matchedMacroSettlementTier || null,
      recommendedRotationY: solved.recommendedRotationY,
      isHostileEncounter,
      hostileFactionId,
      hostileFactionNameZh,
      grimAtmosphereProfile,
      worldPos: Object.freeze(safeWorldPos),
    });

    solvedByIdx[idx] = item;
  }

  for (const item of solvedByIdx) {
    byId.set(item.id, item);
    calibratedList.push(item);
  }

  const bundle = Object.freeze({
    catalog: Object.freeze(calibratedList),
    byId,
    exclusionZones,
  });
  if (!rawOrEnrichedList) {
    CALIBRATED_CATALOG_CACHE.set(mg, bundle);
  }
  return bundle;
}

/* --------------------------------------------------------------------------
 * Enrich all 48 Catalog Encounters with 24 Adaptive 3D Arenas & 1:1 Causal MacroWorldGraph Coords
 * ------------------------------------------------------------------------ */

export const WORLD_ENCOUNTERS_BY_ID = new Map();

function _buildStaticUnboundEncounterItem(raw) {
  const assign = ENCOUNTER_ARENA_ASSIGNMENTS[raw.id] || {};
  const bossBodyScaleClass =
    raw.bossBodyScaleClass ||
    assign.bossBodyScaleClass ||
    (raw.isColossalWorldBoss ? 'colossal_titan' : raw.isWorldRaidAnomaly ? 'large_elite' : 'humanoid_party');
  const arenaInst = selectWorldArenaForEncounter(
    { ...raw, arenaArchetypeId: raw.arenaArchetypeId || assign.arenaArchetypeId, bossBodyScaleClass },
    { bossBodyScaleClass }
  );
  const metrics = arenaInst.resolveAdaptiveMetrics({
    bossBodyScaleClass,
    requiresFlyingMount: Boolean(raw.requiresFlyingMount),
  });
  const terrainCausalDomain =
    raw.terrainCausalDomain || assign.terrainCausalDomain || arenaInst.terrainCausalDomain || 'continental_wilds';
  const targetRawPos = assign.causalWorldPos || raw.worldPos || { x: 88.0, y: 6.2, z: -68.0 };
  const isHostileEncounter = Boolean(
    raw.isHostileEncounter ||
      assign.isHostileEncounter ||
      raw.isWorldRaidAnomaly ||
      raw.isColossalWorldBoss ||
      raw.hostileFactionId ||
      assign.hostileFactionId
  );
  const hostileFactionId = isHostileEncounter
    ? raw.hostileFactionId ||
      assign.hostileFactionId ||
      arenaInst.defaultHostileFactionId ||
      'cinder_crown_cabal'
    : null;
  const hostileFactionNameZh = hostileFactionId
    ? HOSTILE_FACTIONS_CATALOG[hostileFactionId]?.nameZh ||
      CANONICAL_FACTION_RELATIONS[hostileFactionId]?.nameZh ||
      hostileFactionId
    : null;
  const grimProfileKey =
    raw.grimProfileId ||
    assign.grimProfileId ||
    arenaInst.defaultGrimProfileId ||
    (hostileFactionId ? HOSTILE_FACTIONS_CATALOG[hostileFactionId]?.defaultGrimProfileId : null);
  const grimAtmosphereProfile =
    isHostileEncounter && grimProfileKey ? GRIM_ATMOSPHERE_PROFILES[grimProfileKey] || null : null;

  let staticPosY = Number(targetRawPos.y ?? 6.2);
  if (raw.causalGeographicRealm === 'pelagic_ocean') {
    staticPosY = 3.8;
  } else if (raw.causalGeographicRealm === 'subterranean_underworld') {
    const floor = Math.max(1, Math.min(5, Number(raw.stratumFloor || 1)));
    staticPosY = Number((-14.0 - floor * 7.5).toFixed(2));
  }

  return {
    ...raw,
    arenaArchetypeId: arenaInst.id,
    arenaClassName: arenaInst.constructor.name,
    arenaNameZh: arenaInst.nameZh,
    arenaTier: metrics.arenaTier,
    bossBodyScaleClass: metrics.bossBodyScaleClass,
    arenaOuterRadiusM: metrics.outerRadiusM,
    arenaDiameterM: metrics.diameterM,
    arenaInnerClearDiameterM: metrics.innerClearDiameterM,
    terrainCausalDomain,
    matchedCausalFeaturePool: terrainCausalDomain,
    matchedMacroSettlementId: raw.targetMacroSettlementId || null,
    matchedMacroSettlementTier:
      raw.requiredSettlementTier === 'royal_capital' ? 'royal_capital' : null,
    recommendedRotationY: 0,
    isHostileEncounter,
    hostileFactionId,
    hostileFactionNameZh,
    grimAtmosphereProfile,
    worldPos: Object.freeze({
      x: Number(Number(targetRawPos.x ?? 0).toFixed(2)),
      y: Number(staticPosY.toFixed(2)),
      z: Number(Number(targetRawPos.z ?? 0).toFixed(2)),
    }),
  };
}

const _INITIAL_STATIC_ENCOUNTERS = RAW_WORLD_ENCOUNTERS_LIST.map(_buildStaticUnboundEncounterItem);
for (const item of _INITIAL_STATIC_ENCOUNTERS) {
  WORLD_ENCOUNTERS_BY_ID.set(item.id, item);
}

export const WORLD_ENCOUNTERS_CATALOG = Object.freeze(_INITIAL_STATIC_ENCOUNTERS);

function _syncGlobalEncounterCatalogFromBundle(bundle) {
  if (!bundle || !Array.isArray(bundle.catalog)) return WORLD_ENCOUNTERS_CATALOG;
  for (let i = 0; i < bundle.catalog.length; i++) {
    const calItem = bundle.catalog[i];
    const existing = WORLD_ENCOUNTERS_BY_ID.get(calItem.id);
    if (existing && existing !== calItem) {
      Object.assign(existing, calItem);
    } else if (!existing) {
      WORLD_ENCOUNTERS_BY_ID.set(calItem.id, { ...calItem });
    }
  }
  return WORLD_ENCOUNTERS_CATALOG;
}

export function bindEncounterMacroWorld(macroWorld) {
  if (!macroWorld || typeof macroWorld.sampleMacro !== 'function') {
    return WORLD_ENCOUNTERS_CATALOG;
  }
  const bundle = calibrateEncountersWithMacroWorld(macroWorld);
  _syncGlobalEncounterCatalogFromBundle(bundle);
  _calibratedForSeed = _normalizeEncounterMacroSeed(macroWorld.seed || 'cinder-crown-sword-coast');
  return WORLD_ENCOUNTERS_CATALOG;
}

export function ensureEncountersCalibrated(macroWorld = null, seed = 'cinder-crown-sword-coast') {
  if (macroWorld && typeof macroWorld.sampleMacro === 'function') {
    const targetSeed = _normalizeEncounterMacroSeed(macroWorld.seed || seed);
    const cached = CALIBRATED_CATALOG_CACHE.get(macroWorld);
    if (_calibratedForSeed === targetSeed && cached) {
      return cached;
    }
    const bundle = calibrateEncountersWithMacroWorld(macroWorld);
    _syncGlobalEncounterCatalogFromBundle(bundle);
    _calibratedForSeed = targetSeed;
    return bundle;
  }
  const targetSeed = _normalizeEncounterMacroSeed(seed);
  if (_calibratedForSeed === targetSeed) {
    return {
      catalog: WORLD_ENCOUNTERS_CATALOG,
      byId: WORLD_ENCOUNTERS_BY_ID,
      exclusionZones: ENCOUNTER_SPATIAL_EXCLUSION_ZONES,
    };
  }
  const sharedMg = resolveSharedEncounterMacroWorld(targetSeed);
  const bundle = calibrateEncountersWithMacroWorld(sharedMg);
  _syncGlobalEncounterCatalogFromBundle(bundle);
  _calibratedForSeed = _normalizeEncounterMacroSeed(sharedMg.seed || targetSeed);
  return bundle;
}

export function getEncountersCalibratedSeed() {
  return _calibratedForSeed;
}

/**
 * V18 R2-08: 32-Class High-Narrative-Density Open-World & Labyrinth-Gate Random Event Suite
 * (20 Enriched Classic Multi-Branch Archetypes + 12 Brand-New Flagship Isekai Events = 32 Classes).
 */
export const V18_ISEKAI_WORLD_EVENTS = Object.freeze(
  WORLD_ENCOUNTERS_CATALOG.filter((item) => Boolean(item.isV18IsekaiArchetype)).sort(
    (a, b) => Number(a.v18EventSlotIndex || 999) - Number(b.v18EventSlotIndex || 999)
  )
);

export const V18_NEW_ISEKAI_WORLD_EVENTS = Object.freeze(
  WORLD_ENCOUNTERS_CATALOG.filter((item) => Boolean(item.isV18IsekaiEvent)).sort(
    (a, b) => Number(a.v18EventSlotIndex || 999) - Number(b.v18EventSlotIndex || 999)
  )
);

export const V18_ISEKAI_WORLD_EVENTS_BY_ID = new Map(
  V18_ISEKAI_WORLD_EVENTS.map((item) => [item.id, item])
);

/**
 * V19 R6-08: 18 Causally-Grounded Maritime Pelagic, Sparse Subterranean & Civic/Royal Dynamic World Events
 * (6 Pelagic Ocean + 6 Sparse Subterranean + 6 Royal Capital / Urban Civic / Highway Post = 18 Events, Total 92).
 */
export const V19_DYNAMIC_WORLD_EVENTS_18 = Object.freeze(
  WORLD_ENCOUNTERS_CATALOG.filter((item) => Boolean(item.isV19DynamicWorldEvent)).sort(
    (a, b) => Number(a.v19EventSlotIndex || 999) - Number(b.v19EventSlotIndex || 999)
  )
);

export const V19_PELAGIC_MARITIME_EVENTS_6 = Object.freeze(
  V19_DYNAMIC_WORLD_EVENTS_18.filter((item) => item.causalGeographicRealm === 'pelagic_ocean')
);

export const V19_SUBTERRANEAN_ECOLOGY_EVENTS_6 = Object.freeze(
  V19_DYNAMIC_WORLD_EVENTS_18.filter((item) => item.causalGeographicRealm === 'subterranean_underworld')
);

export const V19_CIVIC_AND_ROYAL_EVENTS_6 = Object.freeze(
  V19_DYNAMIC_WORLD_EVENTS_18.filter((item) => item.causalGeographicRealm === 'civic_settlement_or_post')
);

export const V19_DYNAMIC_WORLD_EVENTS_BY_ID = new Map(
  V19_DYNAMIC_WORLD_EVENTS_18.map((item) => [item.id, item])
);

/**
 * Validates 100% geographic & settlement-tier causal eligibility for an encounter at runtime or spawn time:
 *  - Pelagic encounters ('pelagic_ocean') NEVER trigger on dry land or underground;
 *  - Subterranean encounters ('subterranean_underworld') NEVER trigger on surface land or open sea;
 *  - Royal Auction ('royal_capital') NEVER triggers in small villages, medium towns, wilderness, or sea;
 *  - Major urban civic showcases NEVER trigger in small villages or open sea.
 */
export function isEncounterCausallyEligibleAtContext(encounterOrId, context = {}, macroWorld = null) {
  const mg = macroWorld || resolveSharedEncounterMacroWorld(_calibratedForSeed || 'cinder-crown-sword-coast');
  if (_calibratedForSeed === null || (macroWorld && !CALIBRATED_CATALOG_CACHE.has(macroWorld))) {
    ensureEncountersCalibrated(mg);
  }
  const def =
    typeof encounterOrId === 'string'
      ? WORLD_ENCOUNTERS_BY_ID.get(encounterOrId)
      : encounterOrId && typeof encounterOrId === 'object'
        ? encounterOrId
        : null;
  if (!def) {
    return { eligible: false, reason: 'ENCOUNTER_NOT_FOUND' };
  }
  const pos = context.worldPos || context.position || def.worldPos || { x: 0, y: 0, z: 0 };
  const px = Number(context.x ?? pos.x ?? 0);
  const py = Number(context.y ?? pos.y ?? 0);
  const pz = Number(context.z ?? pos.z ?? 0);
  const sm = mg && typeof mg.sampleMacro === 'function' ? mg.sampleMacro(px, pz) : null;
  const isOceanHere =
    typeof context.isOcean === 'boolean' ? context.isOcean : Boolean(sm && sm.isOcean);
  const realm = context.realm || null;
  const settlementTier =
    context.settlementTier ||
    def.matchedMacroSettlementTier ||
    null;

  if (def.causalGeographicRealm === 'pelagic_ocean') {
    if (realm === 'overworld_land' || realm === 'subterranean_underworld' || context.isDryLand === true) {
      return { eligible: false, reason: 'PELAGIC_EVENT_FORBIDDEN_ON_DRY_LAND' };
    }
    if (!isOceanHere || py < -5.0) {
      return { eligible: false, reason: 'PELAGIC_EVENT_REQUIRES_OPEN_OCEAN' };
    }
    return { eligible: true, causalRealm: 'pelagic_ocean' };
  }

  if (def.causalGeographicRealm === 'subterranean_underworld') {
    if (realm === 'pelagic_ocean' || realm === 'overworld_surface' || context.isOverworldSurface === true) {
      return { eligible: false, reason: 'SUBTERRANEAN_EVENT_FORBIDDEN_ON_SURFACE' };
    }
    if (py > -14.0 || (Number.isFinite(context.stratumFloor) && Number(context.stratumFloor) <= 0)) {
      return { eligible: false, reason: 'SUBTERRANEAN_EVENT_REQUIRES_UNDERGROUND_STRATUM' };
    }
    return { eligible: true, causalRealm: 'subterranean_underworld' };
  }

  if (def.forbiddenInOcean && isOceanHere) {
    return { eligible: false, reason: 'TERRESTRIAL_CIVIC_EVENT_FORBIDDEN_IN_OCEAN' };
  }

  if (def.requiredSettlementTier) {
    if (settlementTier === 'small_village' || settlementTier === 'wilderness') {
      return { eligible: false, reason: 'CIVIC_EVENT_FORBIDDEN_IN_SMALL_VILLAGE_OR_WILDERNESS' };
    }
    if (def.requiredSettlementTier === 'royal_capital' && settlementTier !== 'royal_capital') {
      return { eligible: false, reason: 'ROYAL_AUCTION_REQUIRES_ROYAL_CAPITAL' };
    }
    if (
      (def.requiredSettlementTier === 'royal_capital_or_grand_port' ||
        def.requiredSettlementTier === 'royal_capital_or_walled_city') &&
      settlementTier !== 'royal_capital' &&
      settlementTier !== 'medium_town'
    ) {
      return { eligible: false, reason: 'URBAN_CIVIC_EVENT_REQUIRES_MAJOR_SETTLEMENT' };
    }
  }

  return { eligible: true, causalRealm: def.causalGeographicRealm || 'overworld_terrestrial' };
}

/**
 * Builds a complete multi-tier 3D World Arena & Encounter Theater Group
 * (Skirmish 20m~30m / Elite Stronghold 44m~60m / Colossal World Boss 76m~108m)
 * with leveling foundation skirt, perimeter architecture, tactical cover, modular
 * Fortress Mechanisms, and central 0.045m interactive altar beacon + rotating rune ring.
 */
export function buildWorldArena3D(arenaOrEncounter = 'wayfarer_campfire_ring', sharedMats = null, options = {}) {
  const encounter =
    typeof arenaOrEncounter === 'string' && WORLD_ENCOUNTERS_BY_ID.has(arenaOrEncounter)
      ? WORLD_ENCOUNTERS_BY_ID.get(arenaOrEncounter)
      : arenaOrEncounter && typeof arenaOrEncounter === 'object' && !(arenaOrEncounter instanceof WorldArenaArchetypeBase)
        ? arenaOrEncounter
        : options.encounter || null;

  const arenaInst = selectWorldArenaForEncounter(arenaOrEncounter, {
    ...options,
    bossBodyScaleClass: options.bossBodyScaleClass || encounter?.bossBodyScaleClass,
  });

  return arenaInst.build3DGroup({
    ...options,
    encounter,
    sharedMats,
  });
}

/**
 * Seed-driven procedural world arena generator supporting dynamic Boss-size overrides.
 */
export function spawnProceduralWorldArena3D(options = {}) {
  const seed = String(options.seed || 'cinder-crown-world-arena-v14');
  const rng = new EncounterSeededRNG(seed);
  const tierFilter = options.arenaTier || null;
  const pool = tierFilter
    ? WORLD_ARENA_LIST.filter((a) => a.arenaTier === tierFilter)
    : WORLD_ARENA_LIST;
  const arenaInst = pool[rng.int(0, pool.length - 1)] || WORLD_ARENA_LIST[0];
  return arenaInst.build3DGroup({
    ...options,
    seed,
  });
}

export function buildEncounterBeacon3DMesh(encounterOrArchetype = 'amber_round_table_scales', sharedMats = null, options = {}) {
  if (options && options.beaconOnly === true) {
    let encounter = null;
    let key = 'amber_round_table_scales';
    if (typeof encounterOrArchetype === 'string') {
      if (WORLD_ENCOUNTERS_BY_ID.has(encounterOrArchetype)) {
        encounter = WORLD_ENCOUNTERS_BY_ID.get(encounterOrArchetype);
        key = encounter.beaconArchetype;
      } else if (BEACON_SCULPTORS[encounterOrArchetype]) {
        key = encounterOrArchetype;
      }
    } else if (encounterOrArchetype && typeof encounterOrArchetype === 'object') {
      encounter = encounterOrArchetype;
      key = encounter.beaconArchetype || 'amber_round_table_scales';
    }
    return buildCentralFocalBeacon3D(key, encounter, sharedMats);
  }

  return buildWorldArena3D(encounterOrArchetype, sharedMats, options);
}

/* ============================================================================
 * 6. Causal Butterfly-Effect Resolver Helpers & Standalone Entrypoint
 * ========================================================================== */

function computeFactionSpilloverDeltas(primaryDeltas = {}) {
  const combined = {};
  for (const [facId, rawDelta] of Object.entries(primaryDeltas)) {
    const d = Number(rawDelta || 0);
    if (!d) continue;
    combined[facId] = (combined[facId] || 0) + d;
    const rel = CANONICAL_FACTION_RELATIONS[facId];
    if (rel && d > 0) {
      for (const allyId of rel.allies) {
        if (!(allyId in primaryDeltas)) {
          combined[allyId] = Number(((combined[allyId] || 0) + d * 0.25).toFixed(2));
        }
      }
      for (const rivalId of rel.rivals) {
        if (!(rivalId in primaryDeltas)) {
          combined[rivalId] = Number(((combined[rivalId] || 0) - d * 0.2).toFixed(2));
        }
      }
    }
  }
  return combined;
}

function evaluateCraftOrCapitalRequirement(reqs = {}, playerContext = {}) {
  const cookingLevel = Number(playerContext.cookingLevel ?? 1);
  const gold = Number(playerContext.gold ?? 500);
  const cookedDishes = Array.isArray(playerContext.cookedDishes) ? playerContext.cookedDishes : [];
  const inventory = Array.isArray(playerContext.inventory) ? playerContext.inventory : [];
  const bypassChecks = Boolean(playerContext.bypassRequirements);

  if (bypassChecks) {
    return { satisfied: true, matchedAssetZh: '领队特许信物直通核准', qualityBonusMultiplier: 1.15 };
  }

  // Capital / buyout requirement check
  if (typeof reqs.goldCost === 'number' && reqs.goldCost > 0) {
    // Check if player has accepted trade notes/items first
    if (Array.isArray(reqs.acceptedItemsOrTradeNotes)) {
      const foundItem = inventory.find((it) => {
        const id = typeof it === 'string' ? it : it?.id;
        return reqs.acceptedItemsOrTradeNotes.includes(id);
      });
      if (foundItem) {
        const label = typeof foundItem === 'string' ? foundItem : foundItem.nameZh || foundItem.id;
        return { satisfied: true, goldSpent: 0, consumedItem: label, matchedAssetZh: `抵扣战略货单或物资【${label}】`, qualityBonusMultiplier: 1.1 };
      }
    }
    if (gold >= reqs.goldCost) {
      return {
        satisfied: true,
        goldSpent: reqs.goldCost,
        matchedAssetZh: `投入商贸资金 ${reqs.goldCost} 金镑`,
        qualityBonusMultiplier: 1.0,
      };
    }
    // Still check if dish delivery was an alternative on hybrid choices
    if (!Array.isArray(reqs.acceptedDishTags)) {
      return {
        satisfied: false,
        reason: 'INSUFFICIENT_CAPITAL_OR_CARGO',
        messageZh: `商贸资金不足（需 ${reqs.goldCost} 金镑，当前 ${gold} 金镑）且未携带可抵扣货单物资。`,
      };
    }
  }

  // Culinary dish / star rating / cooking level check
  if (Array.isArray(reqs.acceptedDishTags) && reqs.acceptedDishTags.length > 0) {
    const minStars = Number(reqs.minDishStars || 1);
    const matchingDish = cookedDishes.find((dish) => {
      const dishId = String(typeof dish === 'string' ? dish : dish?.id || dish?.recipeId || '').toLowerCase();
      const dishName = String(dish?.nameZh || '').toLowerCase();
      const stars = Number(dish?.stars ?? dish?.starRating ?? 2);
      if (stars < minStars) return false;
      return reqs.acceptedDishTags.some((tag) => {
        const t = tag.toLowerCase();
        return t === 'handmade_meal' || dishId.includes(t) || dishName.includes(t);
      });
    });

    if (matchingDish) {
      const stars = Number(matchingDish.stars ?? matchingDish.starRating ?? 3);
      const dishLabel = typeof matchingDish === 'string' ? matchingDish : matchingDish.nameZh || matchingDish.id;
      const mult = stars >= 3 ? 1.25 : stars === 2 ? 1.1 : 1.0;
      return {
        satisfied: true,
        consumedDish: dishLabel,
        dishStars: stars,
        matchedAssetZh: `端出 ${stars} 星手制料理【${dishLabel}】`,
        qualityBonusMultiplier: mult,
      };
    }

    // Check raw ingredient + cooking level live field-cooking!
    const minCookLvl = Number(reqs.minCookingLevel || 1);
    if (cookingLevel >= minCookLvl) {
      if (Array.isArray(reqs.fallbackAllowRawIngredients)) {
        const rawMatch = inventory.find((it) => {
          const id = typeof it === 'string' ? it : it?.id;
          return reqs.fallbackAllowRawIngredients.includes(id);
        });
        if (rawMatch || cookingLevel >= minCookLvl + 1) {
          const rawLabel = rawMatch ? (typeof rawMatch === 'string' ? rawMatch : rawMatch.nameZh || rawMatch.id) : '随身鲜食调料箱';
          return {
            satisfied: true,
            matchedAssetZh: `凭第 ${cookingLevel} 阶厨艺与【${rawLabel}】当场掌勺烹制`,
            qualityBonusMultiplier: cookingLevel >= 3 ? 1.2 : 1.05,
          };
        }
      } else if (cookingLevel >= minCookLvl) {
        return {
          satisfied: true,
          matchedAssetZh: `凭第 ${cookingLevel} 阶厨艺当场掌勺烹制`,
          qualityBonusMultiplier: 1.05,
        };
      }
    }

    return {
      satisfied: false,
      reason: 'MISSING_CULINARY_DISH_OR_SKILL',
      messageZh: `需备妥至少 ${minStars} 星的手制佳肴，或厨艺达第 ${minCookLvl} 阶并随身携有食材。`,
    };
  }

  // Raw item delivery check
  if (Array.isArray(reqs.acceptedItemsOrTradeNotes) && reqs.acceptedItemsOrTradeNotes.length > 0) {
    const found = inventory.find((it) => {
      const id = typeof it === 'string' ? it : it?.id;
      return reqs.acceptedItemsOrTradeNotes.includes(id);
    });
    if (found) {
      const label = typeof found === 'string' ? found : found.nameZh || found.id;
      return { satisfied: true, consumedItem: label, matchedAssetZh: `交付物资【${label}】`, qualityBonusMultiplier: 1.0 };
    }
    return {
      satisfied: false,
      reason: 'MISSING_REQUIRED_SUPPLIES',
      messageZh: '背包缺少所需交付的特产或战略物资。',
    };
  }

  return { satisfied: true, matchedAssetZh: '物资齐备', qualityBonusMultiplier: 1.0 };
}

/**
 * Standalone & Director-delegating Causal Butterfly-Effect Resolver (`resolveEncounterChoice`).
 * Supports:
 *   1) `resolveEncounterChoice(directorInstance, encounterId, choiceId, playerContext)`
 *   2) `resolveEncounterChoice(encounterId, choiceId, playerContext)` (uses ephemeral director)
 */
export function evaluateIncomingSagaResonance(encounterDef, partyState = {}, director = null) {
  if (!encounterDef || !encounterDef.sagaThreadId) {
    return {
      triggered: false,
      sagaThreadId: null,
      sagaShortId: null,
      foresightRollBonus: 0,
      resonanceTextZh: null,
    };
  }
  const threadId = encounterDef.sagaThreadId;
  const shortId = encounterDef.sagaShortId || threadId.slice(0, 7);
  const flagsObj = partyState?.worldFlags || partyState?.flags || null;
  const visitedNodes = Array.isArray(partyState?.visitedSagaNodes)
    ? partyState.visitedSagaNodes
    : Array.isArray(partyState?.completedSagaNodes)
      ? partyState.completedSagaNodes
      : [];
  const sagaEngineProg = partyState?.sagaEngine?.threadProgress?.get?.(threadId) || null;
  const directorHasPrior =
    director &&
    Array.isArray(director.triggeredSagaEchoes) &&
    director.triggeredSagaEchoes.some((e) => e.sagaThreadId === threadId || e.sagaShortId === shortId);

  let hasPriorSagaContact = Boolean(
    directorHasPrior ||
      (sagaEngineProg && Array.isArray(sagaEngineProg.visitedNodeOrder) && sagaEngineProg.visitedNodeOrder.length > 0) ||
      visitedNodes.some((n) => String(n).startsWith(shortId) || String(n).includes(threadId))
  );

  if (!hasPriorSagaContact && flagsObj) {
    if (flagsObj instanceof Set) {
      for (const k of flagsObj) {
        if (String(k).includes(shortId) || String(k).includes(threadId)) {
          hasPriorSagaContact = true;
          break;
        }
      }
    } else if (typeof flagsObj === 'object') {
      hasPriorSagaContact = Object.keys(flagsObj).some(
        (k) => Boolean(flagsObj[k]) && (k.includes(shortId) || k.includes(threadId))
      );
    }
  }

  return {
    triggered: hasPriorSagaContact,
    sagaThreadId: threadId,
    sagaShortId: shortId,
    targetNodeId: encounterDef.sagaTargetNodeId || null,
    foresightRollBonus: hasPriorSagaContact ? 2 : 0,
    resonanceTextZh: hasPriorSagaContact ? encounterDef.sagaResonanceWhenPriorVisitedZh || null : null,
  };
}

export function computePartyTrueSightAppraisalBonus(partyState = {}) {
  let bonus = Number(partyState?.appraisalBonus ?? partyState?.trueSightBonus ?? 0);
  const inv = Array.isArray(partyState?.inventory) ? partyState.inventory : [];
  const hasItem = (targetId) =>
    inv.some((it) => (typeof it === 'string' ? it === targetId : it?.id === targetId && (it?.count ?? 1) > 0));
  if (hasItem('appraisal_monocle_lens') || partyState?.equippedRelicId === 'appraisal_monocle_lens') {
    bonus += 4;
  }
  if (hasItem('scroll_isekai_true_sight_appraisal_tome') || partyState?.learnedTrueSightTome) {
    bonus += 3;
  }
  if (hasItem('mimic_detection_tuning_fork')) {
    bonus += 2;
  }
  if (hasItem('relic_isekai_traveler_star_pocketwatch')) {
    bonus += 2;
  }
  return bonus;
}

export function resolveEncounterChoice(arg1, arg2, arg3, arg4 = {}) {
  if (arg1 && typeof arg1 === 'object' && typeof arg1._resolveEncounterChoiceInternal === 'function') {
    return arg1._resolveEncounterChoiceInternal(arg2, arg3, arg4);
  }
  const tempDirector = new LogHorizonEncounterDirector();
  const encId = String(arg1);
  if (!tempDirector.activeEncounters.has(encId)) {
    tempDirector.activateEncounter(encId, { forceIgnoreSeason: true });
  }
  return tempDirector._resolveEncounterChoiceInternal(encId, arg2, arg3 || {});
}

/**
 * V18 R2-08 Canonical World Event Multi-Branch Resolver (`resolveWorldEventChoice`).
 * Supports:
 *   1) `resolveWorldEventChoice(eventId, choiceId, partyState)`
 *   2) `resolveWorldEventChoice(directorInstance, eventId, choiceId, partyState)`
 * Settles rewards, ten-faction + six-neutral-faction reputation spillover, permanent blessings,
 * rookie-squad reunion chains, True-Sight relic reveals, and bidirectional `sagaEchoTrigger`!
 */
export function resolveWorldEventChoice(arg1, arg2, arg3 = {}, arg4 = {}) {
  if (arg1 && typeof arg1 === 'object' && typeof arg1.resolveWorldEventChoice === 'function') {
    return arg1.resolveWorldEventChoice(arg2, arg3, arg4);
  }
  const tempDirector = new LogHorizonEncounterDirector();
  return tempDirector.resolveWorldEventChoice(String(arg1), arg2, arg3 || {});
}

/* ============================================================================
 * 7. Core System Class: LogHorizonEncounterDirector
 * ========================================================================== */

export class LogHorizonEncounterDirector {
  constructor(options = {}) {
    this.worldSeed = options.worldSeed || 'cinder-crown-log-horizon-v11-2026';
    this.currentDay = Number(options.initialDay ?? 1);
    this.elapsedHours = Number(options.initialHours ?? 8);
    this.currentSeason = options.initialSeason || SEASONS.SPRING;

    this._rng = new EncounterSeededRNG(this.worldSeed);
    this._listeners = new Map();

    // 1. Settlement Prosperity & Shop Operation Ledger (15 key settlements)
    this.settlementStates = new Map();
    for (const [settleId, def] of Object.entries(SETTLEMENT_DEFAULTS)) {
      const tier = resolveProsperityTier(def.baseProsperity);
      this.settlementStates.set(settleId, {
        settlementId: settleId,
        nameZh: def.nameZh,
        ownerFactionId: def.ownerFactionId,
        prosperityScore: def.baseProsperity,
        tierId: tier.id,
        tierLabelZh: tier.labelZh,
        merchantPriceMod: tier.merchantPriceMod,
        shopsSuspended: false,
        taxFreeProduceActive: false,
        activeContracts: [],
      });
    }

    // 2. Ten-Faction Reputation Ledger
    this.factionStandings = {};
    for (const facId of Object.keys(CANONICAL_FACTION_RELATIONS)) {
      this.factionStandings[facId] = 10;
    }

    // 3. Player Guild GP Bonus, Diplomatic Contracts, Unlocked Overskills, Mounts, Recipes, Seeds
    this.accumulatedGuildGp = 0;
    this.learnedOverskills = new Map();
    this.diplomaticContracts = new Map();
    this.unlockedMounts = new Map();
    this.unlockedRecipes = new Set();
    this.unlockedSeeds = new Map();
    this.permanentPartyBlessings = new Map();
    this.triggeredSagaEchoes = [];
    this.rookieSquadReunionChains = new Set();
    this.undergroundSafeHouseIntelUnlocked = false;
    this.currentWeatherId = options.initialWeatherId || 'clear_radiant_breeze';

    // 4. Active Encounters on World Map, Completed Set, Live MacroWorldGraph Causal Calibration & Chronicle Log
    this.activeEncounters = new Map();
    this.resolvedEncounterIds = new Set();
    this.worldChronicleLog = [];
    this.macroWorld = null;
    this.calibratedEncountersById = null;
    this.calibratedCatalog = WORLD_ENCOUNTERS_CATALOG;
    this.dynamicExclusionZones = ENCOUNTER_SPATIAL_EXCLUSION_ZONES;

    const liveMacroWorld =
      options.macroWorld !== undefined
        ? options.macroWorld
        : options.macroGraph ||
          (options.deferCalibration === true
            ? null
            : resolveSharedEncounterMacroWorld(options.worldSeed || options.seed));
    if (liveMacroWorld) {
      this.calibrateWithMacroWorld(liveMacroWorld, { updateActiveEncounters: false });
    }

    // Default Startup Activation: starter road + continental world raid anomalies!
    if (options.autoSpawnStarterEncounters !== false) {
      this._spawnDefaultStarterEncounters();
    }
  }

  /**
   * Binds a live `MacroWorldGraph` instance and dynamically re-calibrates all 48 encounters
   * 1:1 to that seed's Northeast active volcano, molten lava river, Southern/SW beaches & sea-cliffs,
   * `wagon_road` caravan chokepoints, river shallow fords, alluvial plains, 4 mirror lakes, and
   * 20 distant Royal Capitals, Harbors, Towns & Villages (`0` collisions, `0` deep-sea submersions).
   */
  calibrateWithMacroWorld(macroWorld, options = {}) {
    if (!macroWorld || typeof macroWorld.sampleMacro !== 'function') {
      return { ok: false, reason: 'INVALID_MACRO_WORLD_GRAPH' };
    }
    this.macroWorld = macroWorld;
    const bundle = calibrateEncountersWithMacroWorld(macroWorld);
    _syncGlobalEncounterCatalogFromBundle(bundle);
    _calibratedForSeed = _normalizeEncounterMacroSeed(macroWorld.seed || this.worldSeed);
    this.calibratedCatalog = bundle.catalog;
    this.calibratedEncountersById = bundle.byId;
    this.dynamicExclusionZones = bundle.exclusionZones;

    if (options.updateActiveEncounters !== false && this.activeEncounters.size > 0) {
      for (const [encId, active] of this.activeEncounters.entries()) {
        const calDef = this.calibratedEncountersById.get(encId);
        if (calDef) {
          active.worldPos = { ...calDef.worldPos };
          active.recommendedRotationY = calDef.recommendedRotationY ?? 0;
          active.matchedCausalFeaturePool = calDef.matchedCausalFeaturePool || calDef.terrainCausalDomain;
        }
      }
    }

    return {
      ok: true,
      totalCalibrated: this.calibratedCatalog.length,
      exclusionZoneCount: this.dynamicExclusionZones.length,
    };
  }

  bindMacroWorld(macroWorld, options = {}) {
    return this.calibrateWithMacroWorld(macroWorld, options);
  }

  getCalibratedCatalog() {
    return this.calibratedCatalog || WORLD_ENCOUNTERS_CATALOG;
  }

  getEncounterDefinition(encounterId) {
    return this.calibratedEncountersById?.get(encounterId) || WORLD_ENCOUNTERS_BY_ID.get(encounterId) || null;
  }

  isEncounterCausallyEligible(encounterId, context = {}) {
    const def = this.getEncounterDefinition(encounterId);
    return isEncounterCausallyEligibleAtContext(def, context, this.macroWorld);
  }

  getCausallyEligibleEncounters(context = {}) {
    return this.getCalibratedCatalog().filter(
      (def) => isEncounterCausallyEligibleAtContext(def, context, this.macroWorld).eligible
    );
  }

  _spawnDefaultStarterEncounters() {
    const catalog = this.getCalibratedCatalog();
    for (const enc of catalog) {
      if (enc.defaultActiveOnBoot) {
        this.activateEncounter(enc.id, { silentChronicle: true });
      }
    }
    this._recordChronicle({
      type: 'BOOT_STARTER_ENCOUNTERS',
      titleZh: '【碎石峡谷外围古道：两桩风波初起】',
      summaryZh:
        '古道东侧升起边防巡骑湿冷的炊烟（《边防骑士团的铁锅觉醒》），西侧石桥前围满了争执水车地契的佃农（《水车使用权反向收购案》），静待自由冒险者上前破局。',
    });
  }

  on(eventName, handler) {
    if (!this._listeners.has(eventName)) {
      this._listeners.set(eventName, new Set());
    }
    this._listeners.get(eventName).add(handler);
    return () => {
      this._listeners.get(eventName)?.delete(handler);
    };
  }

  _emit(eventName, payload) {
    const handlers = this._listeners.get(eventName);
    if (!handlers) return;
    for (const fn of handlers) {
      fn(payload);
    }
  }

  _recordChronicle(entry) {
    const record = {
      seq: this.worldChronicleLog.length + 1,
      day: this.currentDay,
      hour: Number(this.elapsedHours.toFixed(1)),
      season: this.currentSeason,
      seasonLabelZh: SEASON_LABELS_ZH[this.currentSeason] || this.currentSeason,
      ...entry,
    };
    this.worldChronicleLog.push(record);
    return record;
  }

  /* ------------------------------------------------------------------------
   * Encounter Activation, Seasonal Festival Sync & World Raid Countdown
   * ---------------------------------------------------------------------- */

  activateEncounter(encounterId, options = {}) {
    const def = this.getEncounterDefinition(encounterId);
    if (!def) {
      return { ok: false, reason: 'ENCOUNTER_NOT_FOUND', encounterId };
    }
    if (def.seasonRequirement && def.seasonRequirement !== this.currentSeason && !options.forceIgnoreSeason) {
      return {
        ok: false,
        reason: 'SEASON_MISMATCH',
        requiredSeason: def.seasonRequirement,
        currentSeason: this.currentSeason,
        messageZh: `${def.titleZh} 仅在 ${SEASON_LABELS_ZH[def.seasonRequirement]} 期间开放。`,
      };
    }
    if (options.spawnContext || options.enforceCausalContext) {
      const check = isEncounterCausallyEligibleAtContext(
        def,
        options.spawnContext || options,
        this.macroWorld
      );
      if (!check.eligible) {
        return {
          ok: false,
          reason: check.reason || 'CAUSAL_GEOGRAPHIC_DOMAIN_MISMATCH',
          encounterId: def.id,
        };
      }
    }

    const activeState = {
      id: def.id,
      encounterId: def.id,
      category: def.category,
      categoryNameZh: ENCOUNTER_CATEGORIES[def.category]?.nameZh || def.category,
      titleZh: def.titleZh,
      subtitleZh: def.subtitleZh,
      summaryZh: def.summaryZh || def.subtitleZh,
      briefZh: def.briefZh || def.summaryZh || def.subtitleZh,
      settlementId: def.settlementId,
      settlementNameZh: SETTLEMENT_DEFAULTS[def.settlementId]?.nameZh || def.settlementId,
      beaconArchetype: def.beaconArchetype,
      arenaArchetypeId: def.arenaArchetypeId,
      arenaClassName: def.arenaClassName,
      arenaNameZh: def.arenaNameZh,
      arenaTier: def.arenaTier,
      bossBodyScaleClass: def.bossBodyScaleClass,
      arenaOuterRadiusM: def.arenaOuterRadiusM,
      arenaDiameterM: def.arenaDiameterM,
      arenaInnerClearDiameterM: def.arenaInnerClearDiameterM,
      terrainCausalDomain: def.terrainCausalDomain,
      isHostileEncounter: Boolean(def.isHostileEncounter),
      hostileFactionId: def.hostileFactionId || null,
      hostileFactionNameZh: def.hostileFactionNameZh || null,
      grimAtmosphereProfile: def.grimAtmosphereProfile || null,
      isColossalWorldBoss: Boolean(def.isColossalWorldBoss || def.arenaTier === 'colossal_world_boss'),
      recommendedRotationY: Number(def.recommendedRotationY ?? 0),
      matchedCausalFeaturePool: def.matchedCausalFeaturePool || def.terrainCausalDomain,
      worldPos: options.worldPosOverride
        ? sanitizeEncounterBeaconWorldPos(options.worldPosOverride, def.id, {
            arenaTier: def.arenaTier,
            outerRadiusM: def.arenaOuterRadiusM,
            requiresFlyingMount: Boolean(def.requiresFlyingMount),
            terrainCausalDomain: def.terrainCausalDomain,
            macroWorld: this.macroWorld,
            exclusionZones: this.dynamicExclusionZones,
          })
        : { ...def.worldPos },
      recommendedLevel: def.recommendedLevel,
      requiresFlyingMount: Boolean(def.requiresFlyingMount),
      seasonRequirement: def.seasonRequirement,
      isWorldRaidAnomaly: Boolean(def.isWorldRaidAnomaly),
      remainingHours: def.isWorldRaidAnomaly ? Number(options.countdownHours ?? def.countdownHours ?? 20) : null,
      spawnedDay: this.currentDay,
      earthlingActorsZh: [...def.earthlingActorsZh],
      openingNarrativeZh: def.openingNarrativeZh,
      lightNovelNarrativeZh: def.lightNovelNarrativeZh || def.openingNarrativeZh,
      stratumFloor: def.stratumFloor ?? null,
      stratumId: def.stratumId || null,
      subterraneanHouseId: def.subterraneanHouseId || null,
      secondarySagaThreadId: def.secondarySagaThreadId || null,
      sagaThreadId: def.sagaThreadId || null,
      sagaShortId: def.sagaShortId || null,
      sagaTargetNodeId: def.sagaTargetNodeId || null,
      sagaResonanceWhenPriorVisitedZh: def.sagaResonanceWhenPriorVisitedZh || null,
      preferredWeatherIds: Array.isArray(def.preferredWeatherIds) ? [...def.preferredWeatherIds] : null,
      causalGeographicRealm: def.causalGeographicRealm || null,
      requiredSettlementTier: def.requiredSettlementTier || null,
      matchedMacroSettlementId: def.matchedMacroSettlementId || null,
      matchedMacroSettlementTier: def.matchedMacroSettlementTier || null,
      requiresSeafaringVessel: Boolean(def.requiresSeafaringVessel),
      requiresSubterraneanStratum: Boolean(def.requiresSubterraneanStratum),
      isV18IsekaiArchetype: Boolean(def.isV18IsekaiArchetype),
      isV18IsekaiEvent: Boolean(def.isV18IsekaiEvent),
      isV19DynamicWorldEvent: Boolean(def.isV19DynamicWorldEvent),
      choices: def.choices.map((c) => ({
        id: c.id,
        approach: c.approach,
        isekaiPathType: c.isekaiPathType || inferIsekaiPathTypeFromChoice(c),
        trueSightAppraisal: Boolean(c.trueSightAppraisal),
        sagaEchoTrigger: c.sagaEchoTrigger ? { ...c.sagaEchoTrigger } : null,
        labelZh: c.labelZh,
        shortLabelZh: c.shortLabelZh || c.labelZh,
        summaryZh: c.summaryZh || c.shortLabelZh || c.labelZh,
        skill: c.skill || null,
        ability: c.ability || null,
        dc: c.dc || null,
        minGuildRank: c.minGuildRank || null,
        requirements: c.requirements ? JSON.parse(JSON.stringify(c.requirements)) : null,
      })),
    };

    this.activeEncounters.set(def.id, activeState);

    if (!options.silentChronicle) {
      this._recordChronicle({
        type: def.isWorldRaidAnomaly ? 'ANOMALY_WARNING' : 'ENCOUNTER_SPAWNED',
        encounterId: def.id,
        settlementId: def.settlementId,
        titleZh: def.titleZh,
        summaryZh: def.isWorldRaidAnomaly
          ? `【倒计时 ${activeState.remainingHours} 小时】${activeState.settlementNameZh}爆发区域异变预警：${def.titleZh}！`
          : `${activeState.settlementNameZh}周边浮现新的世界奇遇信标：${def.titleZh}。`,
      });
    }

    this._emit('encounter_activated', activeState);
    return { ok: true, encounter: activeState };
  }

  /**
   * Synchronizes current season ('SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER'), retiring expired seasonal
   * festivals and spawning all matching seasonal festival encounters across the continent!
   */
  setSeason(newSeason, options = {}) {
    if (!SEASONS[newSeason]) {
      return { ok: false, reason: 'INVALID_SEASON', season: newSeason };
    }
    this.currentSeason = newSeason;

    // Remove active seasonal festivals belonging to other seasons
    const retiredIds = [];
    for (const [encId, active] of this.activeEncounters.entries()) {
      if (active.seasonRequirement && active.seasonRequirement !== newSeason) {
        this.activeEncounters.delete(encId);
        retiredIds.push(encId);
      }
    }

    // Activate matching seasonal festivals (unless already completed and allowRepeatFestivals is false)
    const spawned = [];
    for (const def of this.getCalibratedCatalog()) {
      if (def.category === 'SEASONAL_FESTIVAL' && def.seasonRequirement === newSeason) {
        if (!this.resolvedEncounterIds.has(def.id) || options.allowRepeatFestivals !== false) {
          const res = this.activateEncounter(def.id, { silentChronicle: true });
          if (res.ok) spawned.push(res.encounter);
        }
      }
    }

    const logEntry = this._recordChronicle({
      type: 'SEASON_FESTIVAL_SHIFT',
      titleZh: `【节令流转：${SEASON_LABELS_ZH[newSeason]}】`,
      summaryZh: `剑湾大陆步入${SEASON_LABELS_ZH[newSeason]}，共激活 ${spawned.length} 场当季风物祭典奇遇：${spawned.map((s) => s.titleZh).join('、') || '无'}。`,
    });

    const payload = {
      ok: true,
      season: newSeason,
      seasonLabelZh: SEASON_LABELS_ZH[newSeason],
      retiredFestivalIds: retiredIds,
      spawnedFestivals: spawned,
      chronicleEntry: logEntry,
    };
    this._emit('season_changed', payload);
    return payload;
  }

  /**
   * Advances world clock, ticking down active Category C World Raid Anomalies.
   * If an anomaly reaches <= 0 hours unaddressed, applies prosperity penalty & temporarily suspends local shops!
   */
  advanceWorldTime(hoursDelta = 1) {
    const dh = Math.max(0, Number(hoursDelta || 0));
    this.elapsedHours += dh;
    while (this.elapsedHours >= 24) {
      this.elapsedHours -= 24;
      this.currentDay += 1;
    }

    const expiredAnomalies = [];
    for (const [encId, active] of [...this.activeEncounters.entries()]) {
      if (active.isWorldRaidAnomaly && typeof active.remainingHours === 'number') {
        active.remainingHours = Number((active.remainingHours - dh).toFixed(2));
        if (active.remainingHours <= 0) {
          this.activeEncounters.delete(encId);
          const def = WORLD_ENCOUNTERS_BY_ID.get(encId);
          const pen = def?.expirationPenalty || { prosperityDelta: -25, suspendShops: true };
          const settleDelta = this._applySettlementProsperityDelta(active.settlementId, pen.prosperityDelta, {
            suspendShops: Boolean(pen.suspendShops),
          });
          const log = this._recordChronicle({
            type: 'ANOMALY_EXPIRED_CALAMITY',
            encounterId: encId,
            settlementId: active.settlementId,
            titleZh: `【异变逾期失守】${active.titleZh}`,
            summaryZh:
              pen.chronicleFailureZh ||
              `${active.settlementNameZh}未能及时击退区域异变，繁荣度跌至 ${settleDelta.newScore}（${settleDelta.newTierLabelZh}），当地商铺暂时停业等待重建！`,
          });
          expiredAnomalies.push({
            encounterId: encId,
            settlementDelta: settleDelta,
            chronicleEntry: log,
          });
        }
      }
    }

    return {
      currentDay: this.currentDay,
      elapsedHours: this.elapsedHours,
      expiredAnomalies,
    };
  }

  /**
   * Builds 3D micro-voxel beacon meshes for all currently active encounters on the world map.
   */
  buildActiveEncounterBeacons3D(sharedMats = null) {
    const meshes = [];
    for (const active of this.activeEncounters.values()) {
      const def = this.getEncounterDefinition(active.encounterId) || active;
      const mesh = buildEncounterBeacon3DMesh(def, sharedMats, {
        position: active.worldPos,
        rotationY: active.recommendedRotationY ?? def.recommendedRotationY ?? 0,
        skipSpatialSanitize: true,
      });
      meshes.push(mesh);
    }
    this._spawnedBeaconMeshes = meshes;
    return meshes;
  }

  /**
   * Advances 60-FPS micro-voxel rune ring animations on spawned 3D encounter beacons.
   */
  update(dt = 1 / 60, beacons = null) {
    const list = Array.isArray(beacons) ? beacons : this._spawnedBeaconMeshes || [];
    for (let i = 0; i < list.length; i++) {
      const m = list[i];
      if (m && typeof m.update === 'function') {
        m.update(dt);
      } else if (m?.userData?.floatingEmblem) {
        m.userData.floatingEmblem.rotation.y += dt * 1.15;
      }
    }
    return list.length;
  }

  /* ------------------------------------------------------------------------
   * Causal Butterfly-Effect Resolution Engine
   * ---------------------------------------------------------------------- */

  _applySettlementProsperityDelta(settlementId, pointsDelta = 0, flags = {}) {
    let st = this.settlementStates.get(settlementId);
    if (!st) {
      const baseTier = resolveProsperityTier(50);
      st = {
        settlementId,
        nameZh: settlementId,
        ownerFactionId: 'wayfarer_guild',
        prosperityScore: 50,
        tierId: baseTier.id,
        tierLabelZh: baseTier.labelZh,
        merchantPriceMod: baseTier.merchantPriceMod,
        shopsSuspended: false,
        taxFreeProduceActive: false,
        activeContracts: [],
      };
      this.settlementStates.set(settlementId, st);
    }

    const oldScore = st.prosperityScore;
    const oldTierId = st.tierId;
    const oldTierLabelZh = st.tierLabelZh;

    st.prosperityScore = Math.max(0, Math.min(100, Math.round(oldScore + Number(pointsDelta || 0))));
    const nextTier = resolveProsperityTier(st.prosperityScore);
    st.tierId = nextTier.id;
    st.tierLabelZh = nextTier.labelZh;
    st.merchantPriceMod = nextTier.merchantPriceMod;

    if (flags.suspendShops === true) {
      st.shopsSuspended = true;
    } else if (flags.restoreShops === true || (pointsDelta >= 15 && st.prosperityScore >= 40)) {
      st.shopsSuspended = false;
    }

    if (flags.taxFreeContract) {
      st.taxFreeProduceActive = true;
      if (!st.activeContracts.includes(flags.taxFreeContract.contractId)) {
        st.activeContracts.push(flags.taxFreeContract.contractId);
      }
    }

    return {
      settlementId,
      settlementNameZh: st.nameZh,
      pointsDelta: st.prosperityScore - oldScore,
      oldScore,
      newScore: st.prosperityScore,
      oldTierId,
      newTierId: st.tierId,
      oldTierLabelZh,
      newTierLabelZh: st.tierLabelZh,
      shopsSuspended: st.shopsSuspended,
      taxFreeProduceActive: st.taxFreeProduceActive,
      merchantPriceMod: st.merchantPriceMod,
    };
  }

  resolveEncounterChoice(encounterId, choiceId, playerContext = {}) {
    return this._resolveEncounterChoiceInternal(encounterId, choiceId, playerContext);
  }

  _resolveEncounterChoiceInternal(encounterId, choiceId, playerContext = {}) {
    const def = WORLD_ENCOUNTERS_BY_ID.get(encounterId);
    if (!def) {
      return { ok: false, reason: 'ENCOUNTER_NOT_FOUND', encounterId };
    }

    const choice = def.choices.find((c) => c.id === choiceId);
    if (!choice) {
      return { ok: false, reason: 'CHOICE_NOT_FOUND', encounterId, choiceId };
    }

    // 1. Check High-Altitude Flying Mount Prerequisite (e.g., Starfall Sky Island / Storm Spire)
    if (def.requiresFlyingMount) {
      const hasFlight =
        Boolean(playerContext.hasFlyingMount) ||
        Boolean(playerContext.activeMount?.canFly) ||
        [...this.unlockedMounts.values()].some((m) => m.canFly);
      if (!hasFlight) {
        return {
          ok: false,
          reason: 'REQUIRES_FLYING_MOUNT',
          encounterId,
          titleZh: def.titleZh,
          messageZh: `${def.titleZh}地处凡人难以企及的高空浮岛或云顶残塔，须驾驭狮鹫、幻翼天马等【飞行坐骑】方可登临！`,
        };
      }
    }

    // 2. Bidirectional R1-09 Incoming Saga Resonance & Approach-Specific Validation / Check Roll
    const incomingSagaResonance = evaluateIncomingSagaResonance(def, playerContext, this);
    const isekaiPathType = choice.isekaiPathType || inferIsekaiPathTypeFromChoice(choice);
    const isTrueSightPath =
      Boolean(choice.trueSightAppraisal) ||
      isekaiPathType === 'TRUE_SIGHT_APPRAISAL' ||
      choice.approach === CHOICE_APPROACH_TYPES.TRUE_SIGHT_APPRAISAL;
    let checkResult = null;
    let craftEval = null;
    let appraisalReport = null;
    let isPartialFallback = false;
    let isProvisionalSuccess = false;
    let qualityMultiplier = 1.0;

    if (
      choice.approach === CHOICE_APPROACH_TYPES.GUILD_PRIVILEGE ||
      choice.approach === CHOICE_APPROACH_TYPES.DIPLOMATIC_PACT
    ) {
      const playerRank = playerContext.guildRank || playerContext.guild?.currentRank || 'F';
      const reqRank = choice.minGuildRank || 'F';
      if (compareEncounterGuildRanks(playerRank, reqRank) < 0 && !playerContext.bypassRequirements) {
        if (playerContext.allowProvisionalFallback) {
          isProvisionalSuccess = true;
          qualityMultiplier = 0.85;
        } else {
          return {
            ok: false,
            reason: 'GUILD_RANK_TOO_LOW',
            requiredRank: reqRank,
            currentRank: playerRank,
            messageZh: `此破局选项需出示灰星冒险者公会【${reqRank} 阶】或更高铭牌（当前为 ${playerRank} 阶）。`,
          };
        }
      }
    } else if (
      choice.approach === CHOICE_APPROACH_TYPES.CRAFT_DELIVERY ||
      choice.approach === CHOICE_APPROACH_TYPES.MONSTER_CUISINE_FEEDING
    ) {
      craftEval = evaluateCraftOrCapitalRequirement(choice.requirements || {}, playerContext);
      if (!craftEval.satisfied) {
        if (playerContext.allowProvisionalFallback) {
          isProvisionalSuccess = true;
          craftEval = {
            satisfied: true,
            matchedAssetZh: '调用小队随行野炊黑铁锅与应急香料包现烹解围',
            qualityBonusMultiplier: 0.9,
          };
          qualityMultiplier = 0.9;
        } else {
          return {
            ok: false,
            reason: craftEval.reason,
            messageZh: craftEval.messageZh,
          };
        }
      } else {
        qualityMultiplier = craftEval.qualityBonusMultiplier || 1.0;
      }
    } else if (
      choice.approach === CHOICE_APPROACH_TYPES.SKILL_CHECK_D20 ||
      choice.approach === CHOICE_APPROACH_TYPES.TRUE_SIGHT_APPRAISAL ||
      isTrueSightPath
    ) {
      const rawD20 =
        typeof playerContext.d20Roll === 'number'
          ? Math.max(1, Math.min(20, Math.round(playerContext.d20Roll)))
          : this._rng.d20();
      const abilityCode = choice.ability || 'INT';
      const abilityMod = Number(
        playerContext.abilityMods?.[abilityCode] ??
          playerContext.skillBonuses?.[choice.skill] ??
          playerContext.rollBonus ??
          playerContext.abilityMod ??
          3
      );
      const overskillAdvantage = this.learnedOverskills.has('overskill_full_control_encounter') ? 2 : 0;
      const trueSightBonus = isTrueSightPath ? computePartyTrueSightAppraisalBonus(playerContext) : 0;
      const sagaForesightBonus = incomingSagaResonance.foresightRollBonus || 0;
      const permanentChaBonus =
        abilityCode === 'CHA' && this.permanentPartyBlessings.has('blessing_sakura_dryad_charisma_grace') ? 1 : 0;
      const permanentNatureBonus =
        choice.skill === '自然' && this.permanentPartyBlessings.has('blessing_sakura_dryad_charisma_grace') ? 2 : 0;
      const autoCrystalPass = Boolean(isTrueSightPath && playerContext.useGuildCrystal);

      const totalRoll =
        rawD20 +
        abilityMod +
        overskillAdvantage +
        trueSightBonus +
        sagaForesightBonus +
        permanentChaBonus +
        permanentNatureBonus;
      const dc = Number(choice.dc || 12);
      const passed = autoCrystalPass || rawD20 === 20 || (rawD20 !== 1 && totalRoll >= dc);

      checkResult = {
        skill: choice.skill || '奥秘',
        ability: abilityCode,
        dc,
        rawD20,
        abilityMod,
        overskillBonus: overskillAdvantage,
        trueSightBonus,
        sagaForesightBonus,
        totalRoll,
        passed,
        isNatural20: rawD20 === 20,
      };

      if (isTrueSightPath) {
        appraisalReport = {
          usedTrueSight: true,
          usedGuildCrystal: autoCrystalPass,
          trueSightBonus,
          passed,
          revealedRelic: passed ? choice.effects?.appraisedRelicItem || null : null,
        };
      }

      if (!passed) {
        isPartialFallback = true;
      } else if (rawD20 === 20 || (isTrueSightPath && totalRoll >= dc + 5)) {
        qualityMultiplier = 1.25;
      }
    }

    // 3. Assemble Active Effect Payload
    const rawFx = isPartialFallback && choice.failEffects ? choice.failEffects : choice.effects;
    const narrativeZh =
      isPartialFallback && choice.failNarrativeZh ? choice.failNarrativeZh : choice.resolutionNarrativeZh;

    // Settlement Prosperity Update
    const prosperityPoints = Math.round((rawFx.prosperityDelta || 0) * qualityMultiplier);
    const settlementProsperityDelta = this._applySettlementProsperityDelta(def.settlementId, prosperityPoints, {
      restoreShops: Boolean(rawFx.restoreShops),
      taxFreeContract: rawFx.taxFreeContract || null,
    });

    // Ten-Faction Reputation + Diplomatic Spillover
    const spilledFactions = computeFactionSpilloverDeltas(rawFx.factionDeltas || {});
    const factionReputationDeltas = {};
    for (const [facId, delta] of Object.entries(spilledFactions)) {
      const prev = Number(this.factionStandings[facId] ?? 0);
      const next = Math.max(-100, Math.min(100, Number((prev + delta).toFixed(2))));
      this.factionStandings[facId] = next;
      factionReputationDeltas[facId] = {
        factionId: facId,
        factionNameZh: CANONICAL_FACTION_RELATIONS[facId]?.nameZh || facId,
        delta,
        newStanding: next,
      };
    }

    // Guild GP Update
    const gpAdded = Math.round((rawFx.guildGp || 0) * qualityMultiplier);
    this.accumulatedGuildGp += gpAdded;

    // Diplomatic / Economic Contract Registration
    let newContract = null;
    if (rawFx.taxFreeContract) {
      newContract = {
        ...rawFx.taxFreeContract,
        signedDay: this.currentDay,
        encounterId: def.id,
      };
      this.diplomaticContracts.set(newContract.contractId, newContract);
    }

    // Overskill Enlightenment Unlock
    let unlockedOverskill = null;
    if (rawFx.unlockOverskillId && OVERSKILLS_CATALOG[rawFx.unlockOverskillId]) {
      unlockedOverskill = {
        ...OVERSKILLS_CATALOG[rawFx.unlockOverskillId],
        learnedDay: this.currentDay,
        sourceEncounterId: def.id,
      };
      this.learnedOverskills.set(unlockedOverskill.id, unlockedOverskill);
    }

    // Unique Mounts, Seeds, Recipes & Items
    const grantedMounts = [];
    for (const m of rawFx.unlockedMounts || []) {
      const mountObj = { ...m, acquiredDay: this.currentDay };
      this.unlockedMounts.set(m.id, mountObj);
      grantedMounts.push(mountObj);
    }

    const grantedRecipes = [];
    for (const rId of rawFx.unlockedRecipes || []) {
      this.unlockedRecipes.add(rId);
      grantedRecipes.push(rId);
    }

    const grantedSeeds = [];
    for (const sd of rawFx.unlockedSeeds || []) {
      const prevCnt = this.unlockedSeeds.get(sd.id)?.count || 0;
      const entry = { id: sd.id, nameZh: sd.nameZh, count: prevCnt + sd.count };
      this.unlockedSeeds.set(sd.id, entry);
      grantedSeeds.push({ ...sd });
    }

    const grantedItems = (rawFx.items || []).map((it) => ({ ...it }));
    const goldSpent = craftEval?.goldSpent || 0;
    const goldReward = Math.round((rawFx.goldDelta || 0) * qualityMultiplier);
    const netGoldDelta = goldReward - goldSpent;
    const xpDelta = Math.round((rawFx.xpDelta || 0) * qualityMultiplier);

    // Mark encounter completed & clear active beacon
    this.activeEncounters.delete(def.id);
    this.resolvedEncounterIds.add(def.id);

    // Record World Evolution Chronicle Entry
    const chronicleSummaryParts = [
      `于${settlementProsperityDelta.settlementNameZh}通过【${choice.labelZh.split('】')[0].replace('【', '')}】破局${def.titleZh}`,
      `聚落繁荣度由 ${settlementProsperityDelta.oldScore} 变更为 ${settlementProsperityDelta.newScore}（${settlementProsperityDelta.newTierLabelZh}）`,
    ];
    if (newContract) {
      chronicleSummaryParts.push(`缔结${newContract.titleZh}（每日分红 ${newContract.dailyDividendGold} 金镑）`);
    }
    if (unlockedOverskill) {
      chronicleSummaryParts.push(`顿悟口传秘技${unlockedOverskill.nameZh}`);
    }

    const worldChronicleEntry = this._recordChronicle({
      type: 'ENCOUNTER_RESOLVED',
      encounterId: def.id,
      choiceId: choice.id,
      approach: choice.approach,
      settlementId: def.settlementId,
      titleZh: `${def.titleZh}破局纪事`,
      summaryZh: `${chronicleSummaryParts.join('；')}。`,
    });

    // V18 Permanent Blessings, Rookie Squad Reunion Chain, Underground Safe-House Network & Bidirectional Saga Echo
    let grantedBlessing = null;
    if (rawFx.permanentBlessing && !isPartialFallback) {
      grantedBlessing = {
        ...rawFx.permanentBlessing,
        grantedDay: this.currentDay,
        sourceEncounterId: def.id,
      };
      this.permanentPartyBlessings.set(grantedBlessing.id, grantedBlessing);
    }
    if (rawFx.unlockRookieReunionChain) {
      this.rookieSquadReunionChains.add(rawFx.unlockRookieReunionChain);
    }
    if (rawFx.unlockUndergroundSafeHouseIntelNetwork) {
      this.undergroundSafeHouseIntelUnlocked = true;
    }

    const rawEcho = choice.sagaEchoTrigger || (def.sagaThreadId
      ? {
          sagaThreadId: def.sagaThreadId,
          sagaShortId: def.sagaShortId || def.sagaThreadId.slice(0, 7),
          targetNodeId: def.sagaTargetNodeId || null,
          flagId: `v18_${def.id}_${choice.id}_resolved`,
          outcomeTone: isPartialFallback ? 'partial_echo' : 'resolved_echo',
          echoTextZh: `${def.titleZh}的抉择已在大陆因果网中激起新的回响。`,
        }
      : null);

    let sagaEchoTrigger = null;
    if (rawEcho) {
      const unlocksFlags = Array.from(
        new Set([
          rawEcho.flagId,
          ...(Array.isArray(rawEcho.unlocksFlags) ? rawEcho.unlocksFlags : []),
          `world_event_${def.id}_completed`,
        ].filter(Boolean))
      );
      let engineSyncResult = null;
      if (
        playerContext?.sagaEngine &&
        typeof playerContext.sagaEngine.advanceSagaNode === 'function' &&
        rawEcho.targetNodeId
      ) {
        engineSyncResult = playerContext.sagaEngine.advanceSagaNode(
          rawEcho.sagaThreadId,
          rawEcho.targetNodeId,
          { sourceEventId: def.id, choiceId: choice.id }
        );
      }
      sagaEchoTrigger = {
        triggered: true,
        eventId: def.id,
        choiceId: choice.id,
        sagaThreadId: rawEcho.sagaThreadId,
        sagaShortId: rawEcho.sagaShortId || String(rawEcho.sagaThreadId || '').slice(0, 7),
        targetNodeId: rawEcho.targetNodeId || null,
        flagId: rawEcho.flagId || `v18_${def.id}_echo`,
        unlocksFlags,
        followUpHookId: rawEcho.followUpHookId || null,
        outcomeTone: isPartialFallback ? `${rawEcho.outcomeTone || 'echo'}_partial` : rawEcho.outcomeTone || 'harmonious_echo',
        echoTextZh: rawEcho.echoTextZh,
        bidirectionalPriorResonanceMatched: Boolean(incomingSagaResonance.triggered),
        incomingResonanceTextZh: incomingSagaResonance.resonanceTextZh,
        engineSyncResult,
      };
      this.triggeredSagaEchoes.push({
        day: this.currentDay,
        ...sagaEchoTrigger,
      });
    }

    const outcomeTier = isPartialFallback
      ? 'PARTIAL_FALLBACK'
      : isProvisionalSuccess
        ? 'PROVISIONAL_SUCCESS'
        : qualityMultiplier > 1.05
          ? 'GREAT_TRIUMPH'
          : 'SUCCESS';

    const synthesizedNarrativeZh = incomingSagaResonance.resonanceTextZh
      ? `${incomingSagaResonance.resonanceTextZh}
${narrativeZh}`
      : narrativeZh;

    const changePackage = {
      ok: true,
      eventId: def.id,
      encounterId: def.id,
      encounterTitleZh: def.titleZh,
      category: def.category,
      choiceId: choice.id,
      approach: choice.approach,
      isekaiPathType,
      outcomeTier,
      openingNarrativeZh: def.openingNarrativeZh,
      narrativeZh: synthesizedNarrativeZh,
      rawResolutionNarrativeZh: narrativeZh,
      incomingSagaResonance,
      sagaThreadId: def.sagaThreadId || sagaEchoTrigger?.sagaThreadId || null,
      sagaEchoTrigger,
      skillCheck: checkResult,
      appraisalReport,
      craftDeliverySummary: craftEval ? craftEval.matchedAssetZh : null,
      settlementProsperityDelta,
      factionReputationDeltas,
      reputationDeltas: factionReputationDeltas,
      guildGpDelta: {
        gpAdded,
        accumulatedEncounterGp: this.accumulatedGuildGp,
      },
      unlockedOverskill,
      diplomaticContract: newContract,
      permanentBlessing: grantedBlessing,
      unlockedRookieReunionChain: rawFx.unlockRookieReunionChain || null,
      undergroundSafeHouseIntelUnlocked: Boolean(rawFx.unlockUndergroundSafeHouseIntelNetwork),
      rewards: {
        goldReward,
        goldSpent,
        netGoldDelta,
        xpDelta,
        guildGp: gpAdded,
        dailyDividendAdded: newContract ? newContract.dailyDividendGold : 0,
        mounts: grantedMounts,
        seeds: grantedSeeds,
        recipes: grantedRecipes,
        items: grantedItems,
        permanentBlessing: grantedBlessing,
      },
      uniqueRewards: {
        goldReward,
        goldSpent,
        netGoldDelta,
        xpDelta,
        dailyDividendAdded: newContract ? newContract.dailyDividendGold : 0,
        mounts: grantedMounts,
        seeds: grantedSeeds,
        recipes: grantedRecipes,
        items: grantedItems,
        permanentBlessing: grantedBlessing,
      },
      worldChronicleEntry,
    };

    this._emit('encounter_resolved', changePackage);
    return changePackage;
  }

  /**
   * V18 R2-08 High-Level Party-State Mutating & Saga-Syncing Event Resolver
   * (`director.resolveWorldEventChoice(eventId, choiceId, partyState)`).
   */
  resolveWorldEventChoice(eventId, choiceId, partyState = {}) {
    const safeParty = partyState && typeof partyState === 'object' ? partyState : {};
    const def = this.getEncounterDefinition(eventId);
    if (!def) {
      return { ok: false, reason: 'ENCOUNTER_NOT_FOUND', eventId };
    }
    if (!this.activeEncounters.has(def.id)) {
      this.activateEncounter(def.id, { forceIgnoreSeason: true, silentChronicle: true });
    }

    const strictMode = Boolean(safeParty.strictRequirements);
    const normalizedCtx = {
      ...safeParty,
      guildRank: safeParty.guildRank || safeParty.guild?.currentRank || (strictMode ? 'F' : 'A'),
      cookingLevel: Number(safeParty.cookingLevel ?? (strictMode ? 1 : 2)),
      gold: Number(safeParty.gold ?? 500),
      hasFlyingMount:
        safeParty.hasFlyingMount !== undefined ? Boolean(safeParty.hasFlyingMount) : !strictMode,
      allowProvisionalFallback: !strictMode,
    };

    const result = this._resolveEncounterChoiceInternal(def.id, choiceId, normalizedCtx);
    if (!result.ok) return result;

    // Synchronize rewards, flags, blessings & saga echoes back onto mutable partyState
    if (typeof safeParty.gold === 'number') {
      safeParty.gold = Math.max(0, safeParty.gold + Number(result.rewards?.netGoldDelta || 0));
    }
    if (typeof safeParty.xp === 'number') {
      safeParty.xp += Number(result.rewards?.xpDelta || 0);
    }
    if (typeof safeParty.guildGp === 'number') {
      safeParty.guildGp += Number(result.rewards?.guildGp || 0);
    }
    if (Array.isArray(safeParty.inventory) && Array.isArray(result.rewards?.items)) {
      for (const item of result.rewards.items) {
        const existing = safeParty.inventory.find((x) => typeof x === 'object' && x?.id === item.id);
        if (existing) {
          existing.count = Number(existing.count || 1) + Number(item.count || 1);
        } else {
          safeParty.inventory.push({ ...item });
        }
      }
    }
    if (result.sagaEchoTrigger) {
      if (safeParty.worldFlags instanceof Set) {
        for (const fl of result.sagaEchoTrigger.unlocksFlags || []) {
          safeParty.worldFlags.add(fl);
        }
      } else {
        if (!safeParty.worldFlags || typeof safeParty.worldFlags !== 'object') {
          safeParty.worldFlags = {};
        }
        for (const fl of result.sagaEchoTrigger.unlocksFlags || []) {
          safeParty.worldFlags[fl] = true;
        }
      }
      if (!Array.isArray(safeParty.sagaEchoHistory)) {
        safeParty.sagaEchoHistory = [];
      }
      safeParty.sagaEchoHistory.push(result.sagaEchoTrigger);
    }
    if (result.permanentBlessing) {
      if (!Array.isArray(safeParty.permanentBlessings)) {
        safeParty.permanentBlessings = [];
      }
      if (!safeParty.permanentBlessings.some((b) => b.id === result.permanentBlessing.id)) {
        safeParty.permanentBlessings.push(result.permanentBlessing);
      }
    }
    if (result.unlockedRookieReunionChain) {
      safeParty.rookieDawnSparrowReunionActive = true;
    }
    if (result.undergroundSafeHouseIntelUnlocked) {
      safeParty.undergroundSafeHouseIntelUnlocked = true;
    }

    return result;
  }

  /**
   * Synchronizes live V18 weather (`spring_blossom_petal_gust`, `isekai_mana_aurora_spore_tide`,
   * `eclipse_crimson_miasma`, `howling_alpine_blizzard`, etc.) and time-of-day into the random event
   * scheduler, automatically activating weather-resonant Isekai encounters!
   */
  syncEnvironmentAndRollIsekaiEvents(env = {}) {
    const weatherId = String(env.weatherId || this.currentWeatherId || 'clear_radiant_breeze').trim();
    const hourOfDay = Number(env.hourOfDay ?? this.elapsedHours ?? 12);
    const maxSpawn = Math.max(1, Number(env.maxSpawn ?? 3));
    this.currentWeatherId = weatherId;
    const isNight = hourOfDay >= 19 || hourOfDay <= 5;

    const candidates = [];
    for (const def of V18_ISEKAI_WORLD_EVENTS) {
      if (this.activeEncounters.has(def.id)) continue;
      if (this.resolvedEncounterIds.has(def.id) && !env.allowResolved) continue;
      let weight = def.isV18IsekaiEvent ? 1.6 : 1.0;
      if (Array.isArray(def.preferredWeatherIds) && def.preferredWeatherIds.includes(weatherId)) {
        weight *= Number(def.weatherSpawnWeightMultiplier || 4.8);
      }
      if (Array.isArray(def.preferredNightHours) && isNight) {
        weight *= 2.4;
      }
      candidates.push({ def, weight });
    }

    candidates.sort((a, b) => b.weight - a.weight || (a.def.v18EventSlotIndex || 0) - (b.def.v18EventSlotIndex || 0));
    const spawned = [];
    for (const cand of candidates.slice(0, maxSpawn)) {
      const act = this.activateEncounter(cand.def.id, { forceIgnoreSeason: true, silentChronicle: true });
      if (act.ok) spawned.push(act.encounter);
    }

    const activeMatchingEvents = [];
    for (const active of this.activeEncounters.values()) {
      if (
        (Array.isArray(active.preferredWeatherIds) && active.preferredWeatherIds.includes(weatherId)) ||
        spawned.some((sp) => sp.id === active.id)
      ) {
        activeMatchingEvents.push(active);
      }
    }

    return {
      ok: true,
      weatherId,
      hourOfDay,
      isNight,
      spawnedCount: spawned.length,
      spawnedEvents: spawned,
      activeMatchingEvents,
    };
  }

  getV18IsekaiWorldEvents() {
    return V18_ISEKAI_WORLD_EVENTS;
  }

  getTriggeredSagaEchoes() {
    return this.triggeredSagaEchoes.map((e) => ({ ...e }));
  }

  /**
   * Settles daily gold dividends from all active Round Table & Culinary Diplomatic Contracts.
   */
  collectDailyContractDividends() {
    let totalGold = 0;
    const breakdown = [];
    for (const contract of this.diplomaticContracts.values()) {
      const settle = this.settlementStates.get(contract.settlementId);
      if (settle && settle.shopsSuspended) {
        breakdown.push({
          contractId: contract.contractId,
          titleZh: contract.titleZh,
          gold: 0,
          noteZh: '聚落商铺因异变受损停业重建中，今日暂停分红',
        });
        continue;
      }
      const mult = settle && settle.tierId === 'PROSPEROUS' ? 1.2 : 1.0;
      const yieldGold = Math.round((contract.dailyDividendGold || 0) * mult);
      totalGold += yieldGold;
      breakdown.push({
        contractId: contract.contractId,
        titleZh: contract.titleZh,
        gold: yieldGold,
      });
    }
    return {
      day: this.currentDay,
      totalDividendGold: totalGold,
      contractsCount: this.diplomaticContracts.size,
      breakdown,
    };
  }

  /* ------------------------------------------------------------------------
   * 8. Required Snapshot Getters & Full Save/Load Serialization
   * ---------------------------------------------------------------------- */

  getActiveEncounters(filter = {}) {
    const list = [];
    for (const enc of this.activeEncounters.values()) {
      if (filter.category && enc.category !== filter.category) continue;
      if (filter.settlementId && enc.settlementId !== filter.settlementId) continue;
      if (filter.onlyAnomalies && !enc.isWorldRaidAnomaly) continue;
      list.push(JSON.parse(JSON.stringify(enc)));
    }
    return list;
  }

  getLearnedOverskills() {
    return [...this.learnedOverskills.values()].map((o) => JSON.parse(JSON.stringify(o)));
  }

  getWorldChronicleLog(limit = null) {
    const copy = this.worldChronicleLog.map((e) => ({ ...e }));
    if (typeof limit === 'number' && limit > 0) {
      return copy.slice(-limit);
    }
    return copy;
  }

  getSettlementProsperitySnapshot(settlementId = null) {
    if (settlementId) {
      const s = this.settlementStates.get(settlementId);
      return s ? JSON.parse(JSON.stringify(s)) : null;
    }
    const all = {};
    for (const [id, s] of this.settlementStates.entries()) {
      all[id] = JSON.parse(JSON.stringify(s));
    }
    return all;
  }

  getActiveDiplomaticContracts() {
    return [...this.diplomaticContracts.values()].map((c) => ({ ...c }));
  }

  serialize() {
    return {
      schemaVersion: 'log_horizon_encounters_v11',
      worldSeed: this.worldSeed,
      currentDay: this.currentDay,
      elapsedHours: this.elapsedHours,
      currentSeason: this.currentSeason,
      accumulatedGuildGp: this.accumulatedGuildGp,
      factionStandings: { ...this.factionStandings },
      settlementStates: [...this.settlementStates.entries()].map(([id, st]) => [
        id,
        JSON.parse(JSON.stringify(st)),
      ]),
      activeEncounters: [...this.activeEncounters.entries()].map(([id, enc]) => [
        id,
        JSON.parse(JSON.stringify(enc)),
      ]),
      resolvedEncounterIds: [...this.resolvedEncounterIds],
      learnedOverskills: [...this.learnedOverskills.entries()].map(([id, ov]) => [
        id,
        JSON.parse(JSON.stringify(ov)),
      ]),
      diplomaticContracts: [...this.diplomaticContracts.entries()].map(([id, ct]) => [
        id,
        JSON.parse(JSON.stringify(ct)),
      ]),
      unlockedMounts: [...this.unlockedMounts.entries()].map(([id, m]) => [
        id,
        JSON.parse(JSON.stringify(m)),
      ]),
      unlockedRecipes: [...this.unlockedRecipes],
      unlockedSeeds: [...this.unlockedSeeds.entries()].map(([id, s]) => [id, { ...s }]),
      permanentPartyBlessings: [...this.permanentPartyBlessings.entries()].map(([id, b]) => [id, { ...b }]),
      triggeredSagaEchoes: JSON.parse(JSON.stringify(this.triggeredSagaEchoes)),
      rookieSquadReunionChains: [...this.rookieSquadReunionChains],
      undergroundSafeHouseIntelUnlocked: Boolean(this.undergroundSafeHouseIntelUnlocked),
      currentWeatherId: this.currentWeatherId,
      worldChronicleLog: JSON.parse(JSON.stringify(this.worldChronicleLog)),
    };
  }

  deserialize(snapshot) {
    if (!snapshot || snapshot.schemaVersion !== 'log_horizon_encounters_v11') {
      return { ok: false, reason: 'INVALID_SNAPSHOT_SCHEMA' };
    }

    this.worldSeed = snapshot.worldSeed || this.worldSeed;
    this._rng = new EncounterSeededRNG(`${this.worldSeed}-restored-${snapshot.currentDay || 1}`);
    this.currentDay = Number(snapshot.currentDay ?? 1);
    this.elapsedHours = Number(snapshot.elapsedHours ?? 8);
    this.currentSeason = snapshot.currentSeason || SEASONS.SPRING;
    this.accumulatedGuildGp = Number(snapshot.accumulatedGuildGp ?? 0);
    this.factionStandings = { ...this.factionStandings, ...(snapshot.factionStandings || {}) };

    this.settlementStates.clear();
    for (const [id, st] of snapshot.settlementStates || []) {
      this.settlementStates.set(id, JSON.parse(JSON.stringify(st)));
    }

    this.activeEncounters.clear();
    for (const [id, enc] of snapshot.activeEncounters || []) {
      const cloned = JSON.parse(JSON.stringify(enc));
      const calDef = this.calibratedEncountersById?.get(id);
      cloned.worldPos = calDef
        ? { ...calDef.worldPos }
        : sanitizeEncounterBeaconWorldPos(cloned.worldPos, id, {
            macroWorld: this.macroWorld,
            exclusionZones: this.dynamicExclusionZones,
          });
      this.activeEncounters.set(id, cloned);
    }

    this.resolvedEncounterIds = new Set(snapshot.resolvedEncounterIds || []);

    this.learnedOverskills.clear();
    for (const [id, ov] of snapshot.learnedOverskills || []) {
      this.learnedOverskills.set(id, JSON.parse(JSON.stringify(ov)));
    }

    this.diplomaticContracts.clear();
    for (const [id, ct] of snapshot.diplomaticContracts || []) {
      this.diplomaticContracts.set(id, JSON.parse(JSON.stringify(ct)));
    }

    this.unlockedMounts.clear();
    for (const [id, m] of snapshot.unlockedMounts || []) {
      this.unlockedMounts.set(id, JSON.parse(JSON.stringify(m)));
    }

    this.unlockedRecipes = new Set(snapshot.unlockedRecipes || []);

    this.unlockedSeeds.clear();
    for (const [id, s] of snapshot.unlockedSeeds || []) {
      this.unlockedSeeds.set(id, { ...s });
    }

    this.permanentPartyBlessings.clear();
    for (const [id, b] of snapshot.permanentPartyBlessings || []) {
      this.permanentPartyBlessings.set(id, { ...b });
    }
    this.triggeredSagaEchoes = JSON.parse(JSON.stringify(snapshot.triggeredSagaEchoes || []));
    this.rookieSquadReunionChains = new Set(snapshot.rookieSquadReunionChains || []);
    this.undergroundSafeHouseIntelUnlocked = Boolean(snapshot.undergroundSafeHouseIntelUnlocked);
    this.currentWeatherId = snapshot.currentWeatherId || this.currentWeatherId || 'clear_radiant_breeze';

    this.worldChronicleLog = JSON.parse(JSON.stringify(snapshot.worldChronicleLog || []));

    return {
      ok: true,
      activeEncounterCount: this.activeEncounters.size,
      learnedOverskillCount: this.learnedOverskills.size,
      chronicleCount: this.worldChronicleLog.length,
    };
  }

  serializeState() {
    return this.serialize();
  }

  deserializeState(snapshot) {
    return this.deserialize(snapshot);
  }

  toJSON() {
    return this.serialize();
  }

  static fromJSON(snapshot, options = {}) {
    const director = new LogHorizonEncounterDirector({
      ...options,
      autoSpawnStarterEncounters: false,
    });
    director.deserialize(snapshot);
    return director;
  }
}

export function createLogHorizonEncounterDirector(options = {}) {
  return new LogHorizonEncounterDirector(options);
}

export default LogHorizonEncounterDirector;
