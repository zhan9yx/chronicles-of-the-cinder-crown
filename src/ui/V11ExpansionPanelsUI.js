/* ============================================================================
 * 《烬冠之门》Chronicles of the Cinder Crown — V13 Diegetic Physical Fantasy UI
 * src/ui/V11ExpansionPanelsUI.js
 * 1. 【百层深井迷宫黑铁星盘 & 零遮挡超薄首领横幅 (<=72px, top:38px, 可折叠)】
 * 2. 【四时流转与八态天象浑天仪】
 * 3. 【皇家鞍具缰绳栏 & 高空翱翔铜制高度仪】
 * 4. 【向阳河湾田园农牧皮装手账】
 * 5. 【地平线奇遇火漆卷宗、口传秘技古卷、圆桌红利金库与四国舆图政要册】
 * 严守零 Emoji、零高斯模糊 (60FPS 安全)、零带空格中圆点、低信息密度大留白准则
 * ============================================================================ */

import { t, resolveTerm } from '../i18n/index.js';
import { renderPolychromeIcon, renderPolychromeUiIcon } from './PolychromeIconLibrary.js';
import {
  CANONICAL_CONNECTION_STATES,
  extractVerifiedPeers,
  toNetworkStateView
} from './adapters/index.js';
import {
  CANONICAL_ATLAS_GUILD_HALLS,
  CANONICAL_COLOSSAL_BOSS_BATTLEGROUNDS,
  CANONICAL_TEN_FLOATING_ISLANDS,
  CANONICAL_TWELVE_SAGA_ATLAS_THREADS,
  getCharacterPortraitSvg,
  highlightSagaThreadOnAtlas,
  renderAtlasLandmarkMiniBadgeSvg,
  resolveAtlasLandmarkLayers,
  resolveAtlasSagaThreadSpec,
  svgCornerFiligree,
  triggerAtlas3DCameraTour
} from './CartographicAtlasAndPortraits.js';
import {
  buildPoiseAndWeaknessHudHtml,
  ensureV12DiegeticStylesInjected,
  renderBakedOilIconHtml,
  renderBakedOilPortraitHtml,
  renderEmbossedWaxSealSvg,
  renderForgedIronNailSvg,
  renderIronCornerBracketsHtml,
  sanitizeDiegeticProse,
  sanitizeNoEmoji,
  stripBookQuotes
} from './GuildFishingCookingTradeUI.js';
import { DUNGEON_MESHI_STRATA_LIST, DUNGEON_MESHI_STRATA_PROFILES, DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES, LABYRINTH_ARCHITECTURAL_THEMES, LABYRINTH_BOSS_CATALOG, LABYRINTH_DIFFICULTY_RANKS, LABYRINTH_ROOM_SPECS, LABYRINTH_SIZE_TIERS, SAO_HP_BAR_PALETTE, WORLD_LABYRINTH_ENTRANCES, computeSaoMultiBarHpSnapshot } from '../dungeons/ProceduralAincradLabyrinth3D.js';
import {
  DYNAMIC_WEATHER_STATES,
  SEASON_DEFINITIONS,
  SEASON_ORDER,
  SeasonAndWeatherCalendar,
  V18_WEATHER_PROFILES,
  V18_WEATHER_PROFILE_IDS,
  WEATHER_DEFINITIONS,
  WEATHER_DISPEL_ARTIFACTS
} from '../engine/SeasonsAndDynamicWeather3D.js';
import {
  KINGDOM_POLITIES,
  PROSPERITY_STATES
} from '../world/ProceduralKingdomsAndSettlements3D.js';
import {
  DEFAULT_UNLOCKED_MOUNT_IDS as LEGACY_UNLOCKED_MOUNT_IDS,
  FLIGHT_MODES as LEGACY_FLIGHT_MODES,
  MAX_FLIGHT_ALTITUDE_AGL as LEGACY_MAX_FLIGHT_ALTITUDE_AGL,
  MOUNT_CATALOG as LEGACY_MOUNT_CATALOG,
  MOUNT_FEED_CATALOG as LEGACY_MOUNT_FEED_CATALOG
} from '../systems/MountingAndAerialFlight3D.js';
import {
  DEFAULT_UNLOCKED_MOUNT_IDS,
  FLIGHT_MODES,
  MAX_FLIGHT_ALTITUDE_AGL,
  MOUNT_CATALOG as V15_MOUNT_CATALOG,
  MOUNT_FEED_CATALOG as V15_MOUNT_FEED_CATALOG,
  UTILITY_MOUNT_IDS
} from '../world/FloatingIslandsAndMounts3D.js';
import {
  NEUTRAL_FACTION_CATALOG,
  NEUTRAL_FACTION_IDS
} from '../world/NeutralFactionsAndEnclaves3D.js';
import {
  DIPLOMATIC_TREATY_CATALOG,
  DIPLOMATIC_TREATY_TYPES,
  FACTION_HEIRLOOM_TREASURES,
  FIFTEEN_POWER_DIPLOMACY_CATALOG,
  GLOBAL_FACTION_WORLD_SIMULATOR
} from '../factions/FactionTerritoriesAndDiplomacy.js';
import * as CombatMathLootNamespace from '../rules/CombatMathAndAffixLootV10.js';
import {
  EQUIPMENT_SET_BONUSES_V10,
  FACTION_LEGENDARY_EQUIPMENT_SETS_12,
  RUNESTONE_RECIPES_V10,
  evaluateEquippedSetBonusesV10
} from '../rules/CombatMathAndAffixLootV10.js';
import {
  BEDROCK_INSCRIPTION_TIERS_3,
  WEAPON_FAMILY_BEDROCK_INSCRIPTIONS_12
} from '../rules/WeaponBuildsAndSmithingSystem.js';
import {
  COMPANION_PERSONAL_QUEST_CATALOG,
  INTERCONNECTED_SAGA_BY_ID,
  INTERCONNECTED_SAGA_THREADS,
  InterconnectedWorldSagaEngine,
  SIDE_QUESTS,
  SUBTERRANEAN_SUNKEN_HOUSE_ARCHETYPES
} from '../narrative/EmergentQuestsAndLore.js';
import {
  ISEKAI_GUILD_COMMISSIONS,
  ISEKAI_MONSTER_CORES_CATALOG,
  V17_DUNGEON_MECHANISM_COMMISSIONS
} from '../systems/AdventurersGuildSystem.js';
import {
  DUNGEON_MESHI_RECIPES,
  MONSTER_CULINARY_INGREDIENT_LIST
} from '../systems/FishingAndCookingSystem.js';
import {
  DUNGEON_SAFEHOUSE_ANCHOR_CATALOG,
  ISEKAI_RECURRING_CAST_NPCS,
  RIVAL_ADVENTURER_PARTIES
} from '../world/CorrelatedNpcAndEnemyGenerator3D.js';
import {
  VOXEL_ICON_CATALOG,
  renderVoxelIconImgHtml,
  resolveItemOrDishToVoxelIconId
} from './VoxelIsometricIconRenderer.js';
import {
  FURNISHING_CATALOG,
  FURNISHING_LIST,
  GUILD_BROKER_STAFF_POOL,
  INVITABLE_ACQUAINTANCE_NPCS_CATALOG,
  LEASABLE_PREMISES_CATALOG,
  LEASABLE_PREMISES_LIST,
  LeasablePremisesAndShopkeepingManager3D,
  MERCHANDISE_DISPLAY_LIST,
  PREMISES_DAILY_NET_PROFIT_MAX_CAP_GP,
  PREMISES_DAILY_NET_PROFIT_MIN_ACTIVE_GP,
  PREMISES_FIVE_ARCHETYPE_MODES_CATALOG,
  PREMISES_ON_SITE_INTERACTION_RADIUS_M,
  PREMISES_RENOVATION_MATERIAL_REQUIREMENTS,
  PREMISES_STAFF_ROLES_LIST,
  PREMISES_STRONGBOX_INTERACTION_RADIUS_M,
  V19_SPECIALIZED_PREMISES_FIXTURES_LIST,
  configureLeasedPremisesArchetypeMode,
  renovatePremisesStructureWithMaterials3D
} from '../systems/LeasablePremisesAndShopkeeping3D.js';
import {
  PET_FOOD_ITEMS_CATALOG,
  PET_SPECIES_BY_ID,
  PET_SPECIES_CATALOG,
  PetCompanionDirector3D
} from '../systems/PetCompanionsAndBonding3D.js';
import {
  MARITIME_PROVISIONS_PRICING,
  MaritimeSeafaringDirector3D,
  OFFSHORE_ISLANDS_AND_REEFS,
  SEAFARING_VESSELS_BY_ID,
  SEAFARING_VESSELS_CATALOG,
  SEA_SHANTY_SONG_IDS_8,
  SHIPWRIGHT_HULL_REPAIR_RECIPE_V19,
  SIX_COASTAL_HARBOR_WHARVES,
  computeSailPolarEfficiency,
  repairVesselHullAtHarborSlipway
} from '../systems/MaritimeSeafaringAndShips3D.js';
import {
  BARDIC_SONGS_36_REPERTOIRE,
  BARDIC_SONGS_BY_ID,
  BARDIC_SONG_CATEGORIES,
  BardicPerformanceDirector3D,
  FREE_PLAY_CHORD_PRESETS,
  FREE_PLAY_THREE_OCTAVE_KEYMAP,
  MUSICAL_INSTRUMENTS_12_CATALOG,
  MUSICAL_INSTRUMENTS_BY_ID,
  evaluateBardicSeaShantyDeckResonance
} from '../systems/BardicMusicAndInstruments3D.js';
import {
  BroadcastChannelLocalCoopTransportAdapter,
  CANONICAL_MARITIME_STATIONS,
  MAX_COOP_PARTY_PEERS,
  NETCODE_COMMAND_TYPES,
  NETCODE_PROTOCOL_VERSION,
  WebRTCPeerMeshTransportAdapter,
  WebSocketRelayTransportAdapter,
  createCoopMultiplayerSession
} from '../platform/MultiplayerNetcodeAndSync.js';
import {
  NORMALIZED_URBAN_SCALES,
  RegionalCoachingPostAndStables3D,
  RoyalBastionPrisonDungeon3D,
  SETTLEMENT_ADMISSION_TIERS,
  SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_BY_ID,
  generateDiegeticBuildingServiceCounterManifest,
  normalizeUrbanSettlementScale
} from '../world/SpecializedCivicAndCommercialBuildings3D.js';

const FALLBACK_V16_UTILITY_MOUNTS = Object.freeze({
  bactrian_pack_camel: Object.freeze({
    id: 'bactrian_pack_camel',
    nameZh: '荒原双峰行商驮驼',
    category: 'terrestrial',
    canFly: false,
    canBePackCompanion: true,
    gallopSpeedMultiplier: 2.34,
    steepSlopeClimbDeg: 62,
    carryWeightBonusKg: 105,
    tradeProfitBonusPct: 24,
    unlockMethod: 'starter_default',
    unlockCostGold: 0,
    favoriteFeedId: 'feed_sweet_clover_hay',
    specialtyTitleZh: '断层高原荒漠零减速与巨量负重远贸专精'
  }),
  nomad_steppe_courser: Object.freeze({
    id: 'nomad_steppe_courser',
    nameZh: '敕勒草原追风驹',
    category: 'terrestrial',
    canFly: false,
    canBePackCompanion: false,
    gallopSpeedMultiplier: 2.86,
    steepSlopeClimbDeg: 52,
    carryWeightBonusKg: 30,
    tradeProfitBonusPct: 6,
    unlockMethod: 'starter_default',
    unlockCostGold: 0,
    favoriteFeedId: 'feed_golden_oat_mash',
    specialtyTitleZh: '开阔草原缓丘无路自由极速驰骋良驹'
  })
});

const MOUNT_CATALOG = Object.freeze({
  ...FALLBACK_V16_UTILITY_MOUNTS,
  ...LEGACY_MOUNT_CATALOG,
  ...V15_MOUNT_CATALOG,
  bactrian_pack_camel: Object.freeze({
    ...FALLBACK_V16_UTILITY_MOUNTS.bactrian_pack_camel,
    ...(V15_MOUNT_CATALOG?.bactrian_pack_camel || {}),
    canBePackCompanion: true,
    carryWeightBonusKg: Number(V15_MOUNT_CATALOG?.bactrian_pack_camel?.carryWeightBonusKg || 105)
  }),
  nomad_steppe_courser: Object.freeze({
    ...FALLBACK_V16_UTILITY_MOUNTS.nomad_steppe_courser,
    ...(V15_MOUNT_CATALOG?.nomad_steppe_courser || {})
  })
});
const MOUNT_FEED_CATALOG = Object.freeze({ ...LEGACY_MOUNT_FEED_CATALOG, ...V15_MOUNT_FEED_CATALOG });
const V16_SHOWCASE_MOUNT_PRIORITY_ORDER = Object.freeze([
  'bactrian_pack_camel',
  'nomad_steppe_courser',
  'pack_donkey',
  'caravan_mule',
  'travel_horse',
  'royal_griffon',
  'armored_warhorse',
  'highland_draft_yak_ox',
  'frost_wyvern',
  'sylvan_pegasus',
  'cinder_hellsteed',
  'alpine_riding_stag'
]);
const CANONICAL_TWELVE_UTILITY_MOUNT_IDS = V16_SHOWCASE_MOUNT_PRIORITY_ORDER;
const PRIMARY_UTILITY_MOUNT_IDS = Object.freeze(
  Array.isArray(UTILITY_MOUNT_IDS) && UTILITY_MOUNT_IDS.length >= 12
    ? [
        ...V16_SHOWCASE_MOUNT_PRIORITY_ORDER.filter((id) => UTILITY_MOUNT_IDS.includes(id)),
        ...UTILITY_MOUNT_IDS.filter((id) => !V16_SHOWCASE_MOUNT_PRIORITY_ORDER.includes(id))
      ]
    : CANONICAL_TWELVE_UTILITY_MOUNT_IDS
);

const GUILD_RANK_ZH_MAP = Object.freeze({
  COPPER: '黑铁',
  IRON: '黑铁',
  BRONZE: '青铜',
  SILVER: '白银',
  GOLD: '黄金',
  PLATINUM: '白金',
  MYTHRIL: '秘银',
  MITHRIL: '秘银',
  ORICHALCUM: '山铜',
  ADAMANTITE: '精金'
});

function localizeGuildRankZh(rankRaw = '') {
  const key = String(rankRaw || 'BRONZE').trim().toUpperCase();
  return GUILD_RANK_ZH_MAP[key] || sanitizeDiegeticProse(rankRaw) || '青铜';
}

const UTILITY_MOUNT_TERRAIN_ROAD_PROFILES = Object.freeze({
  travel_horse: {
    roleBadgeZh: '官道平原轻骑',
    headlineZh: '行旅骏马：官道平原 +115% 极速',
    roadTerrainUseZh: '皇家石砌官道、商队车路与冲积平原跨城极速巡航，队伍负重 +25kg'
  },
  pack_donkey: {
    roleBadgeZh: '伴走负重驮畜',
    headlineZh: '灰耳驮驴：山地野路零减速 + 队伍负重 +90kg + 跑商利润 +18%',
    roadTerrainUseZh: '可骑乘亦可随队伴走，无视高山陡坡与泥泞野路减速，附带野营备用炊具补给'
  },
  caravan_mule: {
    roleBadgeZh: '荒野长途驮骡',
    headlineZh: '商队驮骡：高原荒野零疲劳 + 队伍负重 +75kg + 采集双倍驮运',
    roadTerrainUseZh: '可随行伴走，断层高原与荒山裂谷长途跋涉零疲劳，跑商利润 +12%'
  },
  armored_warhorse: {
    roleBadgeZh: '重甲破阵战马',
    headlineZh: '披甲战马：开战铁骑冲锋先攻 + 首回合护甲 +28% + 负重 +40kg',
    roadTerrainUseZh: '官道与战场正面突击专精，近战破阵击退敌军前排卫兵'
  },
  highland_draft_yak_ox: {
    roleBadgeZh: '极寒重挽牦牛',
    headlineZh: '高原牦牛：极寒雪山零减速 + 队伍负重 +120kg + 跑商利润 +15%',
    roadTerrainUseZh: '可随行伴走，完全免疫北境暴风雪严寒减速，可牵引重车与加速庄园垦殖'
  },
  royal_griffon: {
    roleBadgeZh: '皇家巡天空骑',
    headlineZh: '皇家狮鹫：+65m 高空翱翔',
    roadTerrainUseZh: '垂直振翅拔升飞越雪山绝壁、活火山口与外洋海湾，登临十座云端浮空仙岛'
  },
  frost_wyvern: {
    roleBadgeZh: '极寒龙威空骑',
    headlineZh: '霜脊飞龙：+65m 高空极速巡航 + 极寒热浪双免疫',
    roadTerrainUseZh: '高空跨越极北冰原与火山暗域，低空掠过散发上位龙威直接慑退荒野路匪'
  },
  sylvan_pegasus: {
    roleBadgeZh: '踏波掠影空骑',
    headlineZh: '翠环天马：+65m 云海滑翔 + 内陆大湖与海湾浅滩踏波疾行',
    roadTerrainUseZh: '林海与湖湾水面踏波如履平地，密林穿行零惊扰野生灵兽'
  },
  cinder_hellsteed: {
    roleBadgeZh: '火山熔岩战驹',
    headlineZh: '余烬战驹：活火山玄武岩极速 + 灼热熔岩荒原无伤驰骋',
    roadTerrainUseZh: '烬冠活火山口与黑曜腐化暗域专属陆骑，无视熔岩地表灼烧与灰烬减速'
  },
  alpine_riding_stag: {
    roleBadgeZh: '密林跃涧灵鹿',
    headlineZh: '巡林牡鹿：密林曲折野路零减速 + 轻灵飞跃溪涧倒木',
    roadTerrainUseZh: '森林小径与54°陡坡穿梭如履平地，按跳跃键可跨涧越障'
  },
  bactrian_pack_camel: {
    roleBadgeZh: '荒原重驮 +105kg',
    headlineZh: '荒原双峰驮驼：队伍负重 +105kg + 跑商利润 +24% + 高原荒漠零减速',
    roadTerrainUseZh: '可骑乘亦可随队伴走，背驮暗赭波斯织毯货包与黄铜水壶驼铃，荒原沙砾与火山外缘零疲劳'
  },
  nomad_steppe_courser: {
    roleBadgeZh: '草原巡航 2.13x',
    headlineZh: '敕勒草原追风驹：无路草原缓丘 2.13x 自由驰骋 + 高原猎径疾驰',
    roadTerrainUseZh: '苍风敕勒游牧帐邦良驹，脱离四级路网在开阔草甸与缓丘仍保持 2.13x 自由巡航，负重 +35kg'
  }
});

const VERIFIED_BAKED_BEAST_PORTRAIT_KEYS = Object.freeze({
  royal_griffon: 'mount_royal_griffon',
  mount_royal_sky_griffon: 'mount_royal_griffon',
  armored_warhorse: 'mount_armored_warhorse',
  mount_morningstar_warhorse: 'mount_armored_warhorse',
  frost_wyvern: 'boss_frost_wyrm',
  alpine_riding_stag: 'fauna_red_stag'
});

/**
 * Renders 100% species-accurate beast portraits across all 12 utility mounts & pack beasts.
 * Never falls back to human knight/merchant portraits: uses verified 1:1 baked beast oil sheets
 * for Griffon / Warhorse / Frost Wyvern / Riding Stag, and bespoke classical oil-shaded beast bust SVGs
 * for Bactrian Pack Camel, Nomad Steppe Courser, Grey-Eared Pack Donkey, Chestnut Caravan Mule,
 * Travel Horse, Highland Shaggy Yak-Ox, Sylvan Pegasus, and Cinder Hellsteed.
 */
function renderMountBeastPortraitHtml(mount = {}) {
  const id = String(mount?.id || '').trim().toLowerCase();
  const bakedBeastKey = VERIFIED_BAKED_BEAST_PORTRAIT_KEYS[id];
  if (bakedBeastKey) {
    return renderBakedOilPortraitHtml(bakedBeastKey);
  }

  if (id === 'bactrian_pack_camel' || id.includes('camel')) {
    return `
      <svg viewBox="0 0 96 96" class="v16-mount-beast-bust-svg" role="img" aria-label="荒原双峰行商驮驼">
        <defs>
          <radialGradient id="v16BgCamel" cx="52%" cy="38%" r="65%">
            <stop offset="0%" stop-color="#3c2817"/>
            <stop offset="62%" stop-color="#21150c"/>
            <stop offset="100%" stop-color="#110b06"/>
          </radialGradient>
          <linearGradient id="v16CoatCamel" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#d7ae72"/>
            <stop offset="55%" stop-color="#a97a42"/>
            <stop offset="100%" stop-color="#694623"/>
          </linearGradient>
        </defs>
        <rect width="96" height="96" fill="url(#v16BgCamel)"/>
        <circle cx="72" cy="22" r="10" fill="#cfa263" opacity="0.16"/>
        <path d="M6 80 Q24 68 48 73 T92 78 L92 96 L6 96 Z" fill="#2c1c10"/>
        <!-- Twin Plump Bactrian Humps & Persian Kilim Cargo Pack -->
        <path d="M10 88 C10 56 23 44 31 56 C36 62 39 62 44 52 C51 39 64 50 64 88 Z" fill="url(#v16CoatCamel)" stroke="#3a2310" stroke-width="1.6"/>
        <path d="M25 60 L51 58 L54 78 L22 79 Z" fill="#8b3e28" stroke="#d7b377" stroke-width="1.3"/>
        <path d="M26 67 L51 66 M32 60 L31 78 M44 59 L45 78" stroke="#e4cda3" stroke-width="1.2" opacity="0.85"/>
        <!-- Shaggy S-Curved Camel Neck & Proud Raised Head -->
        <path d="M48 88 C52 72 56 56 58 38 C59 27 65 21 75 22 C83 23 89 28 89 34 C89 39 83 42 76 42 C71 42 69 47 68 58 C67 72 63 85 59 92 Z" fill="url(#v16CoatCamel)" stroke="#35200e" stroke-width="1.6"/>
        <!-- Deep Umber Throat Mane Tuft -->
        <path d="M68 46 C73 51 74 62 69 72 C65 67 65 55 68 46 Z" fill="#53351b"/>
        <!-- Rounded Woolly Camel Ears -->
        <path d="M 60.6 22 A 3.4 5.2 0 1 0 67.4 22 A 3.4 5.2 0 1 0 60.6 22 Z" transform="rotate(-16 64 22)" fill="#9c6f3b" stroke="#35200e" stroke-width="1.2"/>
        <path d="M 67.2 21 A 2.8 4.4 0 1 0 72.8 21 A 2.8 4.4 0 1 0 67.2 21 Z" transform="rotate(8 70 21)" fill="#b8894f" stroke="#35200e" stroke-width="1.1"/>
        <!-- Eye, Brow & Nostrils -->
        <circle cx="74" cy="29" r="2.2" fill="#1b1109"/>
        <circle cx="74.7" cy="28.3" r="0.7" fill="#f7e6c4"/>
        <path d="M84 31 Q86.5 32 85 34.5" fill="none" stroke="#3a2210" stroke-width="1.3" stroke-linecap="round"/>
        <!-- Leather Halter & Antique Brass Camel Bell -->
        <path d="M64 27 L79 36 M74 23 L72 38 L64 43" fill="none" stroke="#6f2c1c" stroke-width="1.7"/>
        <circle cx="72" cy="36" r="1.8" fill="#e2ba6f"/>
        <path d="M66 45 L70 45 L71.5 52 L64.5 52 Z" fill="#dfb464" stroke="#472f11" stroke-width="1"/>
        <circle cx="68" cy="53.2" r="1.4" fill="#f7dc9c"/>
      </svg>
    `;
  }

  if (id === 'nomad_steppe_courser' || id.includes('courser') || id.includes('steppe')) {
    return `
      <svg viewBox="0 0 96 96" class="v16-mount-beast-bust-svg" role="img" aria-label="敕勒苍风草原追风驹">
        <defs>
          <radialGradient id="v16BgCourser" cx="48%" cy="36%" r="66%">
            <stop offset="0%" stop-color="#3a2e1c"/>
            <stop offset="65%" stop-color="#1d170e"/>
            <stop offset="100%" stop-color="#0f0c08"/>
          </radialGradient>
          <linearGradient id="v16CoatCourser" x1="0%" y1="0%" x2="90%" y2="100%">
            <stop offset="0%" stop-color="#efe5d2"/>
            <stop offset="52%" stop-color="#cbb896"/>
            <stop offset="100%" stop-color="#877353"/>
          </linearGradient>
        </defs>
        <rect width="96" height="96" fill="url(#v16BgCourser)"/>
        <!-- Steppe Wind Streaks -->
        <path d="M8 28 Q30 22 52 27 M6 44 Q24 39 42 43" fill="none" stroke="#d8be8a" stroke-width="1.1" opacity="0.24" stroke-linecap="round"/>
        <!-- Streaming Raven-Black Steppe Mane -->
        <path d="M49 18 C34 19 20 27 11 38 C22 37 31 36 39 39 C25 43 15 51 9 61 C21 58 31 56 39 58 C27 64 19 73 15 84 L42 86 Z" fill="#181b20" stroke="#393e47" stroke-width="1"/>
        <!-- Sleek Arched Steppe Courser Neck & Chiseled Head -->
        <path d="M24 94 C28 69 37 45 48 24 C53 17 61 17 67 22 L85 41 C88 45 86 51 81 53 C76 55 71 52 65 48 L58 44 C56 59 55 77 56 94 Z" fill="url(#v16CoatCourser)" stroke="#2c2318" stroke-width="1.6"/>
        <!-- Pointed Alert Equine Ears & Raven Forelock -->
        <path d="M50 22 L46 10 L54 17 Z" fill="#bca784" stroke="#261e14" stroke-width="1.2"/>
        <path d="M56 20 L55 8 L62 18 Z" fill="#dfd3bc" stroke="#261e14" stroke-width="1.2"/>
        <path d="M58 19 C64 22 67 27 66 33 C62 29 59 25 58 19 Z" fill="#181b20"/>
        <!-- Spirited Eye & Flared Steppe Nostril -->
        <circle cx="64" cy="30" r="2.3" fill="#17120d"/>
        <circle cx="64.8" cy="29.3" r="0.75" fill="#fff7e6"/>
        <path d="M 79.4 45.5 A 2.1 1.5 0 1 0 83.6 45.5 A 2.1 1.5 0 1 0 79.4 45.5 Z" transform="rotate(24 81.5 45.5)" fill="#2a2119"/>
        <!-- Crimson-Ochre Nomad Braided Bridle & Brass Rosette -->
        <path d="M53 26 L75 48 M64 22 L57 42 M74 47 L82 41" fill="none" stroke="#8c2f20" stroke-width="1.9"/>
        <circle cx="60" cy="33" r="2.5" fill="#dfb463" stroke="#3b250d" stroke-width="0.9"/>
        <path d="M58 35 L48 45 L52 47 Z" fill="#a63a28"/>
      </svg>
    `;
  }

  if (id === 'pack_donkey' || id.includes('donkey') || id.includes('burro')) {
    return `
      <svg viewBox="0 0 96 96" class="v16-mount-beast-bust-svg" role="img" aria-label="灰耳行商驮驴">
        <defs>
          <radialGradient id="v16BgDonkey" cx="50%" cy="40%" r="65%">
            <stop offset="0%" stop-color="#332b22"/>
            <stop offset="68%" stop-color="#1b1611"/>
            <stop offset="100%" stop-color="#100c09"/>
          </radialGradient>
          <linearGradient id="v16CoatDonkey" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#9aa0a6"/>
            <stop offset="58%" stop-color="#6f757c"/>
            <stop offset="100%" stop-color="#484d53"/>
          </linearGradient>
        </defs>
        <rect width="96" height="96" fill="url(#v16BgDonkey)"/>
        <!-- Leather Pannier Shoulder Corner -->
        <path d="M10 94 C12 76 22 68 35 71 L38 94 Z" fill="#7c4d2b" stroke="#cfa463" stroke-width="1.3"/>
        <!-- Upright Bristle Mane & Dorsal Cross Stripe -->
        <path d="M44 30 C36 42 30 58 27 76 L34 78 C38 60 44 45 50 33 Z" fill="#2c3035"/>
        <!-- Iconic Tall Long Grey Donkey Ears -->
        <path d="M47 30 C41 15 40 5 45 4 C50 4 53 15 53 28 Z" fill="#7a8088" stroke="#25282c" stroke-width="1.5"/>
        <path d="M46 25 C44 15 44 9 46 8 C48 9 49 16 49 25 Z" fill="#d8cfc2"/>
        <path d="M56 29 C57 13 62 4 67 6 C71 8 68 19 62 31 Z" fill="#858c94" stroke="#25282c" stroke-width="1.5"/>
        <path d="M59 26 C60 16 63 10 65 11 C66 13 64 19 61 27 Z" fill="#dfd6c9"/>
        <!-- Sturdy Grey Donkey Neck & Head -->
        <path d="M24 94 C28 71 36 49 47 30 C53 25 62 26 68 32 L82 49 C85 54 83 60 77 62 C71 64 65 60 59 55 L54 51 C52 65 51 80 52 94 Z" fill="url(#v16CoatDonkey)" stroke="#23262a" stroke-width="1.6"/>
        <!-- Characteristic Oatmeal-Cream Donkey Muzzle & Eye Ring -->
        <path d="M71 45 L82 49 C85 54 83 60 77 62 C72 63 68 60 65 57 C66 51 68 47 71 45 Z" fill="#e6ddd0"/>
        <circle cx="61" cy="39" r="4.1" fill="#dfd6c7" opacity="0.72"/>
        <circle cx="61" cy="39" r="2.3" fill="#181410"/>
        <circle cx="61.7" cy="38.3" r="0.75" fill="#ffffff"/>
        <circle cx="79" cy="54" r="1.6" fill="#2d2926"/>
        <!-- Hemp & Leather Pack Halter + Swaying Brass Trail Bell -->
        <path d="M49 35 L71 56 M61 30 L54 50 M33 72 L53 62" fill="none" stroke="#6b3e20" stroke-width="1.9"/>
        <path d="M50 56 L55 56 L56.8 63.5 L48.2 63.5 Z" fill="#e0b565" stroke="#452d10" stroke-width="1.1"/>
        <circle cx="52.5" cy="64.8" r="1.6" fill="#fae0a2"/>
      </svg>
    `;
  }

  if (id === 'caravan_mule' || id.includes('mule')) {
    return `
      <svg viewBox="0 0 96 96" class="v16-mount-beast-bust-svg" role="img" aria-label="栗毛耐力商队驮骡">
        <defs>
          <radialGradient id="v16BgMule" cx="50%" cy="38%" r="66%">
            <stop offset="0%" stop-color="#3d2417"/>
            <stop offset="66%" stop-color="#1e120b"/>
            <stop offset="100%" stop-color="#100906"/>
          </radialGradient>
          <linearGradient id="v16CoatMule" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#b5673b"/>
            <stop offset="55%" stop-color="#874725"/>
            <stop offset="100%" stop-color="#542913"/>
          </linearGradient>
        </defs>
        <rect width="96" height="96" fill="url(#v16BgMule)"/>
        <!-- Heavy Caravan Pack Crate & Strap on Shoulder -->
        <path d="M8 94 L12 70 L34 73 L36 94 Z" fill="#5e3a20" stroke="#c89b54" stroke-width="1.3"/>
        <path d="M12 78 L34 80" stroke="#cfa35e" stroke-width="1.2"/>
        <!-- Cropped Dark Umber Mule Mane -->
        <path d="M45 27 C36 39 29 55 26 73 L33 75 C37 58 43 42 50 30 Z" fill="#291810"/>
        <!-- Distinct Long Dark-Edged Chestnut Mule Ears -->
        <path d="M48 28 C44 15 44 7 48 6 C52 6 54 15 54 26 Z" fill="#8f4c29" stroke="#26140c" stroke-width="1.5"/>
        <path d="M48 23 C47 15 47 10 49 10 C50 11 51 16 51 23 Z" fill="#d9b391"/>
        <path d="M57 27 C59 14 63 7 67 8 C70 10 67 19 62 29 Z" fill="#9c5530" stroke="#26140c" stroke-width="1.5"/>
        <!-- Muscular Chestnut Mule Neck & Strong Roman-Nose Equine Head -->
        <path d="M22 94 C26 69 35 46 47 27 C53 22 63 23 69 30 L84 47 C87 52 84 59 78 60 C72 62 66 58 60 53 L55 49 C53 64 52 79 53 94 Z" fill="url(#v16CoatMule)" stroke="#26130b" stroke-width="1.6"/>
        <!-- Warm Tan-Cream Mule Muzzle -->
        <path d="M73 43 L84 47 C87 52 84 59 78 60 C73 61 69 59 66 55 C67 49 69 45 73 43 Z" fill="#dfc19e"/>
        <circle cx="62" cy="36.5" r="2.3" fill="#17100b"/>
        <circle cx="62.7" cy="35.8" r="0.75" fill="#fff5e0"/>
        <circle cx="80" cy="52" r="1.7" fill="#2e1b12"/>
        <!-- Studded Caravan Leather Headstall & Brass Buckle -->
        <path d="M50 33 L73 54 M62 27 L55 48 M28 75 L54 61" fill="none" stroke="#3b2214" stroke-width="2.1"/>
        <circle cx="59" cy="41" r="2.3" fill="#e0b362" stroke="#3b230c" stroke-width="0.9"/>
        <circle cx="43" cy="67" r="1.7" fill="#e0b362"/>
      </svg>
    `;
  }

  if (id === 'highland_draft_yak_ox' || id.includes('yak') || id.includes('ox')) {
    return `
      <svg viewBox="0 0 96 96" class="v16-mount-beast-bust-svg" role="img" aria-label="高原长毛挽重牦牛">
        <defs>
          <radialGradient id="v16BgYak" cx="50%" cy="35%" r="68%">
            <stop offset="0%" stop-color="#28333f"/>
            <stop offset="65%" stop-color="#151b22"/>
            <stop offset="100%" stop-color="#0b0e12"/>
          </radialGradient>
          <linearGradient id="v16CoatYak" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#5c4636"/>
            <stop offset="55%" stop-color="#3b2c22"/>
            <stop offset="100%" stop-color="#211813"/>
          </linearGradient>
        </defs>
        <rect width="96" height="96" fill="url(#v16BgYak)"/>
        <!-- Massive Shaggy Highland Hump & Shoulder Fur -->
        <path d="M8 94 C10 56 24 36 48 36 C72 36 86 56 88 94 Z" fill="url(#v16CoatYak)" stroke="#140f0c" stroke-width="1.6"/>
        <path d="M18 76 L24 84 L30 75 L37 85 L44 76 M54 76 L61 85 L68 75 L75 83" fill="none" stroke="#6e5643" stroke-width="1.4" opacity="0.55"/>
        <!-- Sweeping Upward Ivory-Horn Crescent Yak Horns -->
        <path d="M33 38 C16 34 9 21 16 10 C19 19 25 26 36 30 Z" fill="#dfd3bc" stroke="#2b2118" stroke-width="1.5"/>
        <path d="M63 38 C80 34 87 21 80 10 C77 19 71 26 60 30 Z" fill="#dfd3bc" stroke="#2b2118" stroke-width="1.5"/>
        <!-- Broad Shaggy Yak Forehead & Head -->
        <path d="M32 36 C32 26 64 26 64 36 L61 64 C60 72 36 72 35 64 Z" fill="#33261d" stroke="#140e0a" stroke-width="1.6"/>
        <path d="M34 34 L39 42 L44 35 L48 43 L53 35 L58 42 L62 34" fill="none" stroke="#664f3e" stroke-width="1.8"/>
        <!-- Eyes, Broad Frosted Muzzle & Antique Brass Nose-Ring -->
        <circle cx="39.5" cy="47" r="2.1" fill="#120d0a"/><circle cx="40" cy="46.4" r="0.7" fill="#f5e7cc"/>
        <circle cx="56.5" cy="47" r="2.1" fill="#120d0a"/><circle cx="57" cy="46.4" r="0.7" fill="#f5e7cc"/>
        <rect x="37" y="56" width="22" height="13" rx="6" fill="#7c6c61" stroke="#241b15" stroke-width="1.3"/>
        <circle cx="43" cy="62" r="1.8" fill="#231a15"/>
        <circle cx="53" cy="62" r="1.8" fill="#231a15"/>
        <circle cx="48" cy="68.5" r="4.2" fill="none" stroke="#e2b561" stroke-width="2.1"/>
      </svg>
    `;
  }

  if (id === 'sylvan_pegasus' || id.includes('pegasus')) {
    return `
      <svg viewBox="0 0 96 96" class="v16-mount-beast-bust-svg" role="img" aria-label="翠环踏波天马">
        <defs>
          <radialGradient id="v16BgPegasus" cx="48%" cy="34%" r="68%">
            <stop offset="0%" stop-color="#21423d"/>
            <stop offset="65%" stop-color="#112422"/>
            <stop offset="100%" stop-color="#091312"/>
          </radialGradient>
        </defs>
        <rect width="96" height="96" fill="url(#v16BgPegasus)"/>
        <!-- Layered Feathered Swan Wings Rising Behind Shoulders -->
        <path d="M38 74 C18 66 8 46 10 22 C20 30 29 39 36 50 C25 36 21 22 24 12 C34 22 41 36 44 52 Z" fill="#e7efe9" stroke="#7ca39b" stroke-width="1.3"/>
        <path d="M16 36 C24 43 31 52 36 61 M26 24 C33 34 38 44 41 55" fill="none" stroke="#9abcb5" stroke-width="1.2"/>
        <!-- Flowing Silver-Gold Mane & Pearl-Ivory Pegasus Head -->
        <path d="M48 22 C39 32 33 47 30 66 L41 68 C44 50 49 35 55 24 Z" fill="#d9c693"/>
        <path d="M28 94 C31 69 39 46 50 24 C55 18 63 18 69 24 L84 41 C87 45 85 51 80 53 C75 54 70 51 64 47 L58 43 C56 59 55 76 56 94 Z" fill="#f2f5f2" stroke="#536e69" stroke-width="1.5"/>
        <path d="M52 22 L49 10 L56 18 Z M58 20 L58 9 L64 19 Z" fill="#eef3ef" stroke="#536e69" stroke-width="1.2"/>
        <circle cx="65" cy="30" r="2.2" fill="#17302c"/>
        <circle cx="65.7" cy="29.3" r="0.8" fill="#ffffff"/>
        <path d="M54 27 L75 47 M64 22 L58 41" fill="none" stroke="#c9a65c" stroke-width="1.5"/>
      </svg>
    `;
  }

  if (id === 'cinder_hellsteed' || id.includes('hellsteed') || id.includes('cinder')) {
    return `
      <svg viewBox="0 0 96 96" class="v16-mount-beast-bust-svg" role="img" aria-label="烬冠黑曜熔岩战驹">
        <defs>
          <radialGradient id="v16BgHellsteed" cx="50%" cy="38%" r="66%">
            <stop offset="0%" stop-color="#471b10"/>
            <stop offset="65%" stop-color="#210c08"/>
            <stop offset="100%" stop-color="#100604"/>
          </radialGradient>
        </defs>
        <rect width="96" height="96" fill="url(#v16BgHellsteed)"/>
        <!-- Blazing Molten-Amber Flame Mane -->
        <path d="M50 18 C35 16 21 25 13 37 C23 36 31 37 37 40 C24 44 15 54 12 66 C23 61 32 60 39 63 C29 70 23 79 21 90 L43 88 Z" fill="#d95b26" stroke="#f2a949" stroke-width="1.2"/>
        <path d="M46 26 C35 28 27 35 22 44 C30 43 36 45 40 48 C31 53 25 60 23 70 L42 70 Z" fill="#f3a847" opacity="0.85"/>
        <!-- Charcoal-Obsidian Armored Steed Head & Neck -->
        <path d="M26 94 C30 69 38 45 49 24 C54 18 62 18 68 23 L85 42 C88 46 86 52 80 54 C75 55 70 52 64 48 L58 44 C56 59 55 77 56 94 Z" fill="#262325" stroke="#0e0c0d" stroke-width="1.6"/>
        <path d="M51 22 L47 9 L55 18 Z M57 20 L57 8 L63 18 Z" fill="#322d30" stroke="#e06b34" stroke-width="1.1"/>
        <!-- Molten Magma Eye, Nostril Glow & Obsidian Chamfron -->
        <path d="M57 22 L76 38 L71 42 L55 28 Z" fill="#3f3a3d" stroke="#c88c4b" stroke-width="1.1"/>
        <circle cx="64.5" cy="30.5" r="2.4" fill="#ffb347"/>
        <circle cx="81" cy="46" r="1.8" fill="#ff7733"/>
        <path d="M42 62 L47 54 L45 72 M49 74 L53 66" fill="none" stroke="#ea6a2f" stroke-width="1.3"/>
      </svg>
    `;
  }

  // Default & `travel_horse`: Noble Warm-Bay Riding Horse Bust (zero human fallback ever!)
  return `
    <svg viewBox="0 0 96 96" class="v16-mount-beast-bust-svg" role="img" aria-label="轻捷行旅骏马">
      <defs>
        <radialGradient id="v16BgHorse" cx="50%" cy="38%" r="66%">
          <stop offset="0%" stop-color="#3d2616"/>
          <stop offset="66%" stop-color="#1e130b"/>
          <stop offset="100%" stop-color="#100a06"/>
        </radialGradient>
        <linearGradient id="v16CoatHorse" x1="0%" y1="0%" x2="95%" y2="100%">
          <stop offset="0%" stop-color="#c47a44"/>
          <stop offset="54%" stop-color="#965326"/>
          <stop offset="100%" stop-color="#5c2f12"/>
        </linearGradient>
      </defs>
      <rect width="96" height="96" fill="url(#v16BgHorse)"/>
      <!-- Flowing Dark-Mahogany Horse Mane -->
      <path d="M49 20 C36 23 24 33 17 46 C26 45 33 45 38 48 C27 54 20 64 17 76 L41 80 Z" fill="#24150d" stroke="#472b1b" stroke-width="1"/>
      <!-- Arched Warm-Bay Riding Horse Neck & Noble Head -->
      <path d="M25 94 C29 69 37 45 49 24 C54 18 62 18 68 23 L85 42 C88 46 86 52 80 54 C75 55 70 52 64 48 L58 44 C56 59 55 77 56 94 Z" fill="url(#v16CoatHorse)" stroke="#26140a" stroke-width="1.6"/>
      <!-- White Forehead Blaze Accent & Alert Pointed Horse Ears -->
      <path d="M66 23 L82 40 L79 42 L64 26 Z" fill="#efe6d5" opacity="0.88"/>
      <path d="M51 22 L47 10 L55 18 Z" fill="#8c4b22" stroke="#241309" stroke-width="1.2"/>
      <path d="M57 20 L57 9 L63 18 Z" fill="#a85e30" stroke="#241309" stroke-width="1.2"/>
      <circle cx="64.5" cy="30.5" r="2.3" fill="#17100b"/>
      <circle cx="65.2" cy="29.8" r="0.75" fill="#fff7e6"/>
      <circle cx="81" cy="46" r="1.6" fill="#2b170d"/>
      <!-- Brass-Buckled Travel Leather Bridle -->
      <path d="M53 27 L75 48 M64 22 L57 42" fill="none" stroke="#3b2012" stroke-width="1.9"/>
      <circle cx="60" cy="34" r="2.2" fill="#e3b868" stroke="#3d250c" stroke-width="0.9"/>
    </svg>
  `;
}

const SIX_NEUTRAL_DIPLOMACY_SHOWCASE_META = Object.freeze({
  neutral_steppe_nomad_khanate: Object.freeze({
    reputationScore: 66,
    standingZh: '互市盟友',
    accentHex: '#b8894a',
    architectureZh: '暖白毛毡可汗金帐 / 环形毡包马圈 / 驯鹰马奶酒敞亭',
    landformZh: '断层高原草甸与缓丘牧场',
    faunaZh: '荒原双峰行商驮驼 (+105kg)、敕勒草原追风驹、高原巡天猎隼',
    defaultX: -690,
    defaultY: 22.4,
    defaultZ: -310
  }),
  neutral_druidic_grove_circle: Object.freeze({
    reputationScore: 62,
    standingZh: '林泉友邻',
    accentHex: '#6c8c5e',
    architectureZh: '活树根交织圣所 / 药师空心古橡屋 / 月光立石灵泉池',
    landformZh: '冲积丘陵古橡林与内陆湖湾',
    faunaZh: '圣林巨角牡鹿、古树蜂巢蜜群、溪谷筑坝河狸栖群',
    defaultX: 595,
    defaultY: 14.8,
    defaultZ: 128
  }),
  neutral_astral_monastic_order: Object.freeze({
    reputationScore: 58,
    standingZh: '敬重宾客',
    accentHex: '#9c8a62',
    architectureZh: '绝壁石窟连廊禅院 / 古铜梵钟静修庭 / 黄铜浑天仪星台',
    landformZh: '高山花岗岩崖壁与雪线垭口',
    faunaZh: '雪岩盘角羱羊、云崖松栖白鹤、雪垭耐寒长毛双峰驼',
    defaultX: -118,
    defaultY: 34.5,
    defaultZ: -565
  }),
  neutral_free_caravan_harbor_league: Object.freeze({
    reputationScore: 72,
    standingZh: '通商契友',
    accentHex: '#c29352',
    architectureZh: '四方天井设防驼马商栈 / 自由佣兵演武场 / 海岸中立货栈',
    landformZh: '官道交汇平原与海岸河口商湾',
    faunaZh: '丝路远征双峰驼 (+105kg)、灰耳行商驮驴 (+90kg)、商队耐力驮骡',
    defaultX: -215,
    defaultY: 12.6,
    defaultZ: -28
  }),
  neutral_mistfen_apothecary_coven: Object.freeze({
    reputationScore: 60,
    standingZh: '药契互济',
    accentHex: '#6d8f7e',
    architectureZh: '连贯木桩栈道药庐 / 紫铜蒸馏曲颈瓶温室 / 芦苇舟晒药埠',
    landformZh: '河曲浅滩湿地与微光菌泽',
    faunaZh: '草泽微光火腹蝾螈、芦苇浅滩水獭、防潮药篓双峰驼',
    defaultX: -245,
    defaultY: 7.2,
    defaultZ: 315
  }),
  neutral_clockwork_relic_expedition: Object.freeze({
    reputationScore: 64,
    standingZh: '协约学伴',
    accentHex: '#a88856',
    architectureZh: '黄铜齿轮测绘帐亭 / 遗迹探方木构起重架 / 蒸汽野战化验坊',
    landformZh: '古引水渠台地与断层岩脉探坑',
    faunaZh: '勘探重架双峰驼 (+105kg)、岩穴晶甲穿山甲、矿脉报信石雀',
    defaultX: 310,
    defaultY: 16.5,
    defaultZ: -165
  })
});
import {
  CROP_CATALOG,
  CROP_LIST,
  FERTILIZER_CATALOG,
  FarmingAndHusbandrySystem,
  HOMESTEAD_ARTISAN_RECIPES,
  HOMESTEAD_SITES,
  LIVESTOCK_CATALOG,
  LIVESTOCK_LIST
} from '../systems/FarmingAndHusbandry3D.js';
import {
  ENCOUNTER_CATEGORIES,
  OVERSKILLS_CATALOG,
  SETTLEMENT_DEFAULTS,
  SETTLEMENT_PROSPERITY_TIERS,
  WORLD_ENCOUNTERS_CATALOG,
  createLogHorizonEncounterDirector
} from '../systems/LogHorizonEncountersAndWorldEvents.js';

function normalizeLegacyWorldTerms(text) {
  return String(text ?? '')
    .replace(/\u68ee\u897f\u00b7\u5ca9\u7089/g, () => resolveTerm('npc.fran_maret'))
    .replace(/\u5947\u5c14\u00b7\u94dc\u9501/g, () => resolveTerm('npc.penn_alder'))
    .replace(/\u739b\u9732\u00b7\u661f\u53f6/g, () => resolveTerm('npc.ruda_pell'))
    .replace(/\u83b1\u6b27\u65af/g, () => resolveTerm('npc.otto_renn'))
    .replace(/\u55b5\u592a\u73ed\u957f/g, () => resolveTerm('npc.betta_elm'))
    .replace(/\u65b0\u6708\u540c\u76df/g, () => resolveTerm('guild.south_quay'))
    .replace(/\u827e\u6069\u845b\u6717\u7279/g, () => resolveTerm('landmark.deepwell'))
    .replace(/\u8ff7\u5bab\u996d/g, () => resolveTerm('system.underland_cooking'))
    .replace(/\u8bb0\u5f55\u7684\u5730\u5e73\u7ebf/g, () => resolveTerm('system.regional_affairs'))
    .replace(/\u5251\u6e7e/g, () => resolveTerm('region.four_realms'))
    .replace(/\u9646\u884c\u9e1f/g, () => resolveTerm('mount.reedhorn'))
    .replace(/\u91d1\u5c5e\u53f2\u83b1\u59c6\u738b/g, () => resolveTerm('fauna.coinclam'));
}

function esc(val) {
  return normalizeLegacyWorldTerms(sanitizeDiegeticProse(val))
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function clamp(v, lo, hi) {
  const n = Number(v);
  if (!Number.isFinite(n)) return lo;
  return n < lo ? lo : n > hi ? hi : n;
}

function concisePlaceTitle(raw = '', maxChars = 14) {
  const clean = sanitizeDiegeticProse(raw)
    .replace(/（[^）]*）/g, '')
    .replace(/\([^)]*\)/g, '')
    .trim();
  if (!clean) return '裂隙迷宫';
  return clean.length > maxChars ? clean.slice(0, maxChars) : clean;
}

function slimDigestZh(raw = '', maxChars = 34) {
  const limit = Math.min(35, Math.max(12, Number(maxChars) || 34));
  let txt = sanitizeDiegeticProse(stripBookQuotes(String(raw || '')))
    .replace(/\s+·\s+/g, '·')
    .replace(/（[^）]{8,}）/g, '')
    .replace(/\([^)]{8,}\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!txt) return '翻开手记可查阅详尽来龙去脉。';
  if (txt.length <= limit) return txt;
  const firstClause = txt.split(/[。！？；]/)[0]?.trim() || txt;
  if (firstClause.length >= 10 && firstClause.length <= limit) return firstClause;
  return firstClause.slice(0, limit - 1).replace(/[，、：—\s]+$/g, '') + '…';
}

function redactAffinityLeakageZh(raw = '') {
  return sanitizeDiegeticProse(String(raw || ''))
    .replace(/(?:好感度?|亲密度?|羁绊值?|默契度?|信任值?)[^，。！？；\n]{0,8}?[+-]?\d+(?:\.\d+)?%?(?:\s*[阶层点分级])?/gi, '心意相通')
    .replace(/[+-]?\d+(?:\.\d+)?%\s*(?:好感|亲密|羁绊|信任)/gi, '熟稔默契')
    .replace(/Lv\.?\s*\d+/gi, '熟稔')
    .replace(/\s+·\s+/g, '·')
    .trim();
}

function capCharsZh(raw = '', maxChars = 28) {
  const limit = Math.max(4, Math.floor(Number(maxChars) || 28));
  const clean = redactAffinityLeakageZh(stripBookQuotes(String(raw || '')))
    .replace(/\s+·\s+/g, '·')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return '';
  if (clean.length <= limit) return clean;
  return clean.slice(0, limit - 1).replace(/[，、：；—\s]+$/g, '') + '…';
}

function cardCopy24Zh(raw = '') {
  return capCharsZh(raw, 24);
}

function renderCrpgCloseMedallionBtnHtml(
  actionAttr,
  titleZh = '关闭',
  extraClasses = 'codex-close-btn v12-forged-close-badge'
) {
  const cls = extraClasses ? `crpg-close-medallion ${extraClasses}` : 'crpg-close-medallion';
  return `<button type="button" class="${cls}" ${actionAttr} aria-label="关闭" title="${esc(titleZh)}"><svg class="crpg-close-cross" viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><path d="M4 4L12 12M12 4L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg></button>`;
}

const _EXT_POLY_TAG_RE = new RegExp('<poly' + 'gon\\s+points="([^"]+)"([^>]*)\\/>', 'g');
function safeCornerFiligree(extraClass = '') {
  return String(svgCornerFiligree(extraClass) || '').replace(_EXT_POLY_TAG_RE, (_m, pts, attrs) => {
    const pairs = pts
      .trim()
      .split(/\s+/)
      .map((p) => p.replace(/,/g, ' ').trim())
      .filter(Boolean);
    if (!pairs.length) return '';
    return `<path d="M ${pairs[0]}${pairs.length > 1 ? ' L ' + pairs.slice(1).join(' L ') : ''} Z"${attrs}/>`;
  });
}

const V19_EXACT_VOXEL_ICON_MAP = Object.freeze({
  labyrinth_portal: 'hud_labyrinth_stone_gate',
  cooking_cauldron: 'furn_cooking_iron_hearth',
  sys_world_compass: 'tool_brass_compass',
  campfire_rest: 'hud_campfire_rest',
  sys_seasons_wheel: 'hud_seasons_sun_wheel',
  sys_winter_frost: 'hud_spell_ice_crystal',
  spell_lightning: 'hud_spell_lightning',
  sys_homestead_barn: 'furn_homestead_red_barn',
  sys_golden_fish: 'ing_golden_imperial_koi',
  mount_griffon_call: 'pet_royal_griffon',
  sys_banquet_platter: 'food_hundred_monster_royal_feast',
  sys_chronicle_tome: 'hud_chronicle_codex',
  sys_guild_scroll: 'item_wax_sealed_scroll',
  sys_overskill_scroll: 'wpn_grimoire_tome',
  sys_trade_scales: 'tool_merchant_balance_scales',
  sys_mercenary_banner: 'hud_party_banner',
  melee_slash: 'hud_attack_crossed_swords',
  icon_wax_seal_gold: 'item_wax_sealed_scroll',
  icon_coin: 'item_gold_coin_pouch',
  icon_anvil: 'furn_blacksmith_iron_anvil',
  icon_livestock_cow: 'pet_dairy_cow',
  icon_watering_can: 'tool_watering_can',
  icon_ing_cheese: 'food_aged_cheese_platter',
  icon_trade_firewine: 'food_oak_ale_tankard',
  icon_crop_wheat: 'ing_golden_wheat_sheaf',
  icon_fertilizer_warmstone: 'item_warmstone_fertilizer',
  icon_boss_throne_door: 'hud_boss_throne_doors',
  icon_anti_crystal: 'item_hexagram_mana_core',
  icon_transfer_crystal: 'item_hexagram_mana_core',
  icon_sao_boss_crown: 'hud_crown_sovereign',
  icon_labyrinth_gate: 'hud_labyrinth_stone_gate',
  icon_safe_haven: 'hud_campfire_rest',
  icon_trap_blade: 'wpn_dagger_twin',
  icon_treasure_chest: 'furn_ironbound_treasure_chest',
  icon_runestone: 'item_hexagram_mana_core',
  icon_season_spring: 'hud_spell_nature_vines',
  icon_season_summer: 'hud_seasons_sun_wheel',
  icon_season_autumn: 'ing_golden_wheat_sheaf',
  icon_season_winter: 'hud_spell_ice_crystal',
  icon_weather_clear: 'hud_seasons_sun_wheel',
  icon_weather_sakura: 'hud_spell_nature_vines',
  icon_weather_fireflies: 'item_hexagram_mana_core',
  icon_weather_maple: 'ing_golden_sun_apple',
  icon_weather_rain: 'tool_watering_can',
  icon_weather_thunderstorm: 'hud_spell_lightning',
  icon_weather_snow: 'hud_spell_ice_crystal',
  icon_weather_blizzard: 'hud_spell_ice_crystal',
  icon_weather_cinder: 'hud_spell_fireball',
  npc_chef_balto: 'furn_cooking_iron_hearth',
  npc_merchant_lord: 'tool_merchant_balance_scales',
  boss_gleam_eyes: 'hud_boss_throne_doors',
  hero_halfelf_duelist: 'wpn_rapier',
  npc_city_guard: 'arm_tower_kite_shield',
  npc_homestead_farmer: 'furn_homestead_red_barn',
  valley_corner_shop: 'furn_oak_shop_counter',
  riverside_hearth_tavern: 'furn_oak_ale_barrel',
  anvil_street_smithy: 'furn_blacksmith_iron_anvil',
  herb_lane_apothecary: 'furn_alchemy_distiller_table',
  cobble_courtyard_cottage: 'furn_cozy_wooden_bed',
  harbor_pier_fish_warehouse: 'ship_harbor_lighthouse',
  highway_caravan_inn: 'furn_caravan_covered_wagon',
  underdark_river_supply_post: 'furn_cooking_iron_hearth',
  oak_cashier_abacus_counter: 'furn_oak_shop_counter',
  tavern_oak_bartender_bar: 'furn_oak_ale_barrel',
  ironbound_strongbox_ledger_desk: 'furn_ironbound_treasure_chest',
  apothecary_herb_drawer_counter: 'furn_alchemy_distiller_table',
  harbor_maritime_tally_counter: 'furn_oak_shop_counter',
  three_tier_pine_goods_shelf: 'furn_stocked_wooden_shelf',
  hundred_arms_oak_weapon_rack: 'wpn_longsword',
  alchemist_glass_potion_cabinet: 'item_potion_emerald_green',
  crushed_ice_fresh_fish_trough: 'ing_silver_scale_bass',
  woven_wicker_produce_stand: 'ing_harvest_honey_pumpkin',
  gourmet_warm_stone_dish_counter: 'food_scorpion_mushroom_hotpot',
  blacksmith_bellows_anvil_forge: 'furn_blacksmith_iron_anvil',
  alchemist_copper_distillation_bench: 'furn_alchemy_distiller_table',
  cast_iron_double_wok_hearth: 'furn_cooking_iron_hearth',
  dwarven_oak_ale_ferment_tun: 'furn_oak_ale_barrel',
  stone_quern_flour_prep_table: 'ing_flour_linen_sack',
  underdark_spore_drying_brazier_rack: 'furn_drying_meat_fish_rack',
  four_poster_velvet_canopy_bed: 'furn_cozy_wooden_bed',
  campaign_timber_cot_bed: 'furn_cozy_wooden_bed',
  double_door_cedar_wardrobe: 'furn_wooden_crate_cargo',
  riveted_ironbound_storage_chest: 'furn_ironbound_treasure_chest',
  scholar_walnut_bookshelf: 'furn_bookshelf_library',
  square_oak_tavern_dining_table: 'furn_dining_table_chair',
  long_pine_caravan_feast_table: 'furn_dining_table_chair',
  sturdy_plank_long_bench: 'furn_dining_table_chair',
  carved_highback_oak_chair: 'furn_dining_table_chair',
  round_barrel_tasting_high_table: 'food_oak_ale_tankard',
  wrought_iron_amber_wall_sconce: 'tool_torch_lit',
  wagon_wheel_candle_chandelier: 'tool_storm_oil_lantern',
  auspicious_gilded_shop_door_lantern: 'tool_storm_oil_lantern',
  brass_alchemist_desk_oil_lamp: 'tool_storm_oil_lantern',
  biolum_crystal_mushroom_lantern: 'ing_walking_mushroom',
  crimson_gold_brocade_floor_rug: 'furn_stone_hearth_fireplace',
  carved_cedar_folding_screen: 'furn_bookshelf_library',
  terracotta_potted_fern_bonsai: 'hud_spell_nature_vines',
  wall_mounted_sword_coast_sea_chart: 'hud_world_map_scroll',
  mounted_red_dragon_horn_trophy: 'pet_crimson_wyvern',
  hearthstone_brick_fireplace_mantel: 'furn_stone_hearth_fireplace',
  sisal_cat_scratching_post_nest: 'pet_tabby_cat',
  hunter_hound_plaid_cushion_bowl: 'pet_hound_dog',
  tamed_slime_ceramic_dew_basin: 'ing_slime_jelly_core',
  perched_messenger_owl_timber_stand: 'pet_hunting_falcon',
  cooked_dish: 'food_scorpion_mushroom_hotpot',
  farm_crop: 'ing_harvest_honey_pumpkin',
  sea_fish: 'ing_silver_scale_bass',
  forged_weapon: 'wpn_longsword',
  alchemy_potion: 'item_potion_ruby_red',
  dwarven_ale: 'food_oak_ale_tankard',
  foraged_fungus: 'ing_walking_mushroom',
  adventurer_supply: 'hud_backpack_knapsack',
  shopkeeper: 'tool_merchant_balance_scales',
  cook: 'furn_cooking_iron_hearth',
  artisan: 'furn_blacksmith_iron_anvil',
  clerk: 'furn_stocked_wooden_shelf',
  buyer: 'furn_caravan_covered_wagon',
  guard: 'arm_tower_kite_shield',
  pastoral_hound: 'pet_hound_dog',
  tabby_housecat: 'pet_tabby_cat',
  woodland_red_fox: 'pet_crimson_fox',
  hunting_falcon: 'pet_hunting_falcon',
  tawny_owl: 'pet_hunting_falcon',
  moss_box_turtle: 'pet_moss_rock_turtle',
  masked_ferret: 'pet_crimson_fox',
  harbor_otter: 'pet_river_otter',
  mini_walking_shroom: 'ing_walking_mushroom',
  coastal_wooden_skiff: 'ship_river_rowboat',
  lateen_merchant_cutter: 'ship_lateen_sloop',
  twin_mast_armed_caravel: 'ship_brigantine_galleon',
  dwarven_steam_paddle_barge: 'ship_steam_paddlewheeler',
  fresh_water_cask: 'furn_oak_ale_barrel',
  anti_scurvy_lemon_hardtack: 'ing_golden_sun_apple',
  tarred_oakum_hull_patch: 'furn_wooden_crate_cargo',
  anthracite_boiler_coal_sack: 'tool_blacksmith_tongs_hammer',
  bactrian_pack_camel: 'furn_caravan_covered_wagon',
  nomad_steppe_courser: 'pet_armored_warhorse',
  pack_donkey: 'furn_wooden_crate_cargo',
  caravan_mule: 'furn_caravan_covered_wagon',
  travel_horse: 'pet_armored_warhorse',
  royal_griffon: 'pet_royal_griffon',
  mount_royal_sky_griffon: 'pet_royal_griffon',
  armored_warhorse: 'pet_armored_warhorse',
  mount_morningstar_warhorse: 'pet_armored_warhorse',
  highland_draft_yak_ox: 'pet_dairy_cow',
  frost_wyvern: 'pet_crimson_wyvern',
  sylvan_pegasus: 'pet_royal_griffon',
  cinder_hellsteed: 'pet_armored_warhorse',
  alpine_riding_stag: 'pet_golden_chocobo',
  surface_tavern_rumor: 'food_oak_ale_tankard',
  highway_waystation_encounter: 'furn_caravan_covered_wagon',
  subterranean_house_journal: 'hud_chronicle_codex',
  monster_relic_appraisal: 'arm_true_eye_gold_monocle',
  kingdom_or_neutral_finale: 'hud_crown_sovereign',
  guild_hall: 'item_wax_sealed_scroll',
  royal_capital: 'hud_crown_sovereign',
  market_town: 'tool_merchant_balance_scales',
  village: 'furn_homestead_red_barn',
  hydrology_landmark: 'tool_watering_can',
  patrol_skirmish: 'hud_attack_crossed_swords',
  hostile_domain: 'hud_boss_throne_doors',
  boss_arena: 'hud_boss_throne_doors',
  coastal_lighthouse: 'ship_harbor_lighthouse',
  sky_island: 'pet_royal_griffon',
  oak_lute: 'wpn_lute_instrument',
  elven_gilded_harp: 'arm_amulet_sun_medallion',
  bamboo_transverse_flute: 'wpn_arcane_wand',
  highland_plaid_bagpipe: 'hud_party_banner',
  steppe_morin_khuur: 'pet_armored_warhorse',
  tavern_spruce_fiddle: 'wpn_lute_instrument',
  sailor_button_accordion: 'ship_wooden_helm_wheel',
  pearwood_pipa: 'wpn_lute_instrument',
  brass_hunting_horn: 'tool_brass_spyglass',
  sheepskin_tambourine: 'arm_wooden_buckler',
  pocket_silver_harmonica: 'tool_silver_pocketwatch',
  crystal_glockenspiel: 'hud_spell_ice_crystal',
  tavern_folk_joy: 'food_oak_ale_tankard',
  maritime_sea_shanties: 'ship_wooden_helm_wheel',
  four_realms_pastoral_ballads: 'hud_world_map_scroll',
  labyrinth_and_ancient_epics: 'hud_labyrinth_stone_gate',
  bard_tip_hat: 'arm_ranger_hood',
  tip_copper_silver_coins: 'item_gold_coin_pouch',
  coop_lobby_banner: 'hud_party_banner',
  transport_broadcast_local: 'tool_brass_compass',
  transport_webrtc: 'hud_astrolabe_deduction',
  transport_websocket: 'ship_harbor_lighthouse',
  role_captain_helm: 'ship_wooden_helm_wheel',
  role_sail_rigger: 'ship_iron_anchor',
  role_cottage_cobuilder: 'furn_oak_shop_counter',
  role_ensemble_bard: 'wpn_lute_instrument',
  role_tactical_ally: 'hud_attack_crossed_swords',
  royal_bastion_prison_dungeon: 'arm_knight_greathelm',
  turn_in_wanted_outlaw_bounty: 'item_wax_sealed_scroll',
  pay_bail_release_prisoner: 'item_gold_coin_pouch',
  visit_cell_underworld_intel: 'item_ornate_brass_key',
  bounty_manacles_iron_set: 'arm_gauntlet_gloves',
  gaol_visitation_pass: 'item_ornate_brass_key',
  ms_royal_pardon_writ: 'item_wax_sealed_scroll',
  regional_coaching_post_and_stables: 'furn_caravan_covered_wagon',
  book_intercity_stagecoach_passage: 'furn_caravan_covered_wagon',
  board_mount_and_buy_fodder: 'pet_armored_warhorse',
  intercity_stagecoach_day_ticket: 'furn_caravan_covered_wagon',
  sweet_clover_oats_fodder_bag: 'ing_golden_wheat_sheaf',
  ms_royal_highway_express_pass: 'item_wax_sealed_scroll',
  tailor_dress_mannequin: 'arm_noble_velvet_cloak',
  stone_indigo_dye_vat: 'furn_alchemy_distiller_table',
  five_color_flower_barrel: 'hud_spell_nature_vines',
  oak_hall_coat_rack: 'arm_ranger_hood',
  corner_bard_lute_stage: 'wpn_lute_instrument',
  blast_bellows_smelting_furnace: 'furn_blacksmith_iron_anvil',
  rustic_patched_straw_bed: 'furn_cozy_wooden_bed',
  rustic_cracked_clay_water_jar: 'tool_watering_can',
  rustic_split_log_bench_table: 'furn_dining_table_chair',
  rustic_mud_brick_tea_hearth: 'furn_cooking_iron_hearth',
  island_01_cliff_lighthouse_islet: 'ship_harbor_lighthouse',
  island_02_coral_atoll_pearl_lagoon: 'item_hexagram_mana_core',
  island_03_sunken_golden_galleon_reef: 'furn_ironbound_treasure_chest',
  island_04_sea_cave_smuggler_cove: 'hud_labyrinth_stone_gate',
  island_05_volcanic_hotspring_blacksand: 'hud_spell_fireball',
  island_06_chalk_cliff_seabird_roost: 'pet_hunting_falcon',
  island_07_mist_elven_astrolabe_ruins: 'hud_astrolabe_deduction',
  island_08_whaler_driftwood_supply_cay: 'ship_iron_anchor'
});

export const PREMISES_SIGNBOARD_OPEN_MAX_M = 4.5;
export const HARBOR_WHARF_OPEN_MAX_M = 5.0;
export const MAX_ACTIVE_COMPANION_PETS_3 = 3;

export const PREMISES_FIVE_MODES_UI_5 = Object.freeze([
  Object.freeze({
    id: 'cozy_homestead_residence',
    engineModeId: 'cozy_homestead_residence',
    labelZh: '自住雅居',
    iconKey: 'furn_cozy_wooden_bed',
    isCommercial: false,
    estDailyGp: 0,
    briefZh: '私宅安歇长休与萌宠看家'
  }),
  Object.freeze({
    id: 'bustling_tavern_restaurant',
    engineModeId: 'bustling_tavern_restaurant',
    labelZh: '私房小酒馆',
    iconKey: 'furn_oak_ale_barrel',
    isCommercial: true,
    estDailyGp: 96,
    briefZh: '八仙桌热菜美酒与琴师驻唱'
  }),
  Object.freeze({
    id: 'silk_fashion_florist_boutique',
    engineModeId: 'silk_fashion_florist_boutique',
    labelZh: '锦绣裁衣染坊',
    iconKey: 'tailor_dress_mannequin',
    isCommercial: true,
    estDailyGp: 108,
    briefZh: '木人模特华服草木染与花艺'
  }),
  Object.freeze({
    id: 'apothecary_herbal_dispensary',
    engineModeId: 'subterranean_lantern_waystation',
    labelZh: '炼金草药铺',
    iconKey: 'furn_alchemy_distiller_table',
    isCommercial: true,
    estDailyGp: 84,
    briefZh: '曲颈蒸馏本草灵药与剑油'
  }),
  Object.freeze({
    id: 'artisan_smithy_alchemy_workshop',
    engineModeId: 'artisan_smithy_alchemy_workshop',
    labelZh: '铁艺杂货行',
    iconKey: 'furn_blacksmith_iron_anvil',
    isCommercial: true,
    estDailyGp: 118,
    briefZh: '高炉铁砧百兵与日用百货'
  })
]);

const R8_RUSTIC_HAMLET_FURNISHINGS_4 = Object.freeze([
  Object.freeze({
    id: 'rustic_patched_straw_bed',
    nameZh: '寒村拼木草垫榻',
    category: 'rustic_specialist',
    costGp: 8,
    footprintM: Object.freeze({ widthM: 1.5, depthM: 1.0 })
  }),
  Object.freeze({
    id: 'rustic_cracked_clay_water_jar',
    nameZh: '靠墙粗陶储水缸',
    category: 'rustic_specialist',
    costGp: 5,
    footprintM: Object.freeze({ widthM: 0.5, depthM: 0.5 })
  }),
  Object.freeze({
    id: 'rustic_split_log_bench_table',
    nameZh: '原木劈板矮餐桌',
    category: 'rustic_specialist',
    costGp: 7,
    footprintM: Object.freeze({ widthM: 1.5, depthM: 1.0 })
  }),
  Object.freeze({
    id: 'rustic_mud_brick_tea_hearth',
    nameZh: '泥砖柴火煎茶灶',
    category: 'rustic_specialist',
    costGp: 10,
    footprintM: Object.freeze({ widthM: 1.0, depthM: 1.0 })
  })
]);

const UNIFIED_PREMISES_FURNISHINGS_LIST = (() => {
  const map = new Map();
  for (const f of FURNISHING_LIST || []) {
    if (f?.id) map.set(f.id, f);
  }
  for (const sf of V19_SPECIALIZED_PREMISES_FIXTURES_LIST || []) {
    if (sf?.id && !map.has(sf.id)) {
      map.set(sf.id, { ...sf, isSpecializedR8: true });
    }
  }
  for (const rf of R8_RUSTIC_HAMLET_FURNISHINGS_4) {
    if (!map.has(rf.id)) {
      map.set(rf.id, { ...rf, isRusticR8: true });
    }
  }
  return Object.freeze(Array.from(map.values()));
})();

export const CANONICAL_COACHING_24_STATIONS = Object.freeze([
  Object.freeze({ routeId: 'coach_01_morningstar_capital', region: 'morningstar', destNameZh: '晨星王都巨城', fareGp: 36, durationShichen: 3.0, roadNoteZh: '石铺王家干道四轮疾行' }),
  Object.freeze({ routeId: 'coach_02_whitegull_harbor', region: 'morningstar', destNameZh: '白鸥海湾商港', fareGp: 28, durationShichen: 2.5, roadNoteZh: '顺河湾官道直抵海港栈桥' }),
  Object.freeze({ routeId: 'coach_03_ravencrown_hightown', region: 'morningstar', destNameZh: '鸦冠高镇商驿', fareGp: 22, durationShichen: 2.0, roadNoteZh: '丘陵台地商路车马络绎' }),
  Object.freeze({ routeId: 'coach_04_mill_gorge_crossing', region: 'morningstar', destNameZh: '水车峡谷渡驿', fareGp: 18, durationShichen: 1.5, roadNoteZh: '跨石拱长桥抵水磨谷口' }),
  Object.freeze({ routeId: 'coach_05_goldensheaf_market', region: 'morningstar', destNameZh: '金穗麦原集镇', fareGp: 20, durationShichen: 1.8, roadNoteZh: '穿行金黄麦浪平坦官道' }),
  Object.freeze({ routeId: 'coach_06_dawncrest_keep', region: 'morningstar', destNameZh: '晨辉边防军塞', fareGp: 30, durationShichen: 2.8, roadNoteZh: '巡逻铁骑护行直达关城' }),

  Object.freeze({ routeId: 'coach_07_copperanvil_citadel', region: 'copperanvil', destNameZh: '铜砧矮人王城', fareGp: 38, durationShichen: 3.5, roadNoteZh: '铁轮重厢攀越地热山道' }),
  Object.freeze({ routeId: 'coach_08_iron_anvil_pass', region: 'copperanvil', destNameZh: '铁砧隘口集镇', fareGp: 32, durationShichen: 3.0, roadNoteZh: '双挽马越山隘护送矿商' }),
  Object.freeze({ routeId: 'coach_09_redslag_foundry', region: 'copperanvil', destNameZh: '赤渣高炉矿镇', fareGp: 26, durationShichen: 2.4, roadNoteZh: '沿玄武岩矿轨驿路畅行' }),
  Object.freeze({ routeId: 'coach_10_cinder_foothill_post', region: 'copperanvil', destNameZh: '余烬山麓商驿', fareGp: 34, durationShichen: 3.2, roadNoteZh: '耐热铁篷车穿火山灰原' }),
  Object.freeze({ routeId: 'coach_11_basalt_bridge_town', region: 'copperanvil', destNameZh: '黑石双拱桥镇', fareGp: 24, durationShichen: 2.2, roadNoteZh: '横跨峡谷石梁直通铜市' }),
  Object.freeze({ routeId: 'coach_12_clockwork_quarry', region: 'copperanvil', destNameZh: '考工石场集镇', fareGp: 29, durationShichen: 2.6, roadNoteZh: '运石宽轨平坦无阻直达' }),

  Object.freeze({ routeId: 'coach_13_emerald_bough_city', region: 'northern_elven', destNameZh: '翠环古树王城', fareGp: 35, durationShichen: 3.0, roadNoteZh: '林荫苔石古道清风徐行' }),
  Object.freeze({ routeId: 'coach_14_silverleaf_glade', region: 'northern_elven', destNameZh: '银叶林间集镇', fareGp: 25, durationShichen: 2.2, roadNoteZh: '轻木游猎车穿古橡林海' }),
  Object.freeze({ routeId: 'coach_15_ironthorn_fortress', region: 'northern_elven', destNameZh: '铁荆北境重城', fareGp: 40, durationShichen: 3.8, roadNoteZh: '披甲防风驿车越霜岭关' }),
  Object.freeze({ routeId: 'coach_16_frostspine_pass', region: 'northern_elven', destNameZh: '霜脊雪垭军驿', fareGp: 42, durationShichen: 4.0, roadNoteZh: '防滑铁掌挽马破雪直上' }),
  Object.freeze({ routeId: 'coach_17_starfall_cliff_town', region: 'northern_elven', destNameZh: '星陨崖下集镇', fareGp: 33, durationShichen: 3.1, roadNoteZh: '盘山石阶驿道仰观星台' }),
  Object.freeze({ routeId: 'coach_18_sunken_abbey_post', region: 'northern_elven', destNameZh: '沉钟修院古驿', fareGp: 23, durationShichen: 2.0, roadNoteZh: '沿古引水渠石路稳妥抵达' }),

  Object.freeze({ routeId: 'coach_19_greyharbor_metropolis', region: 'maritime_steppe', destNameZh: '南洋灰港巨城', fareGp: 37, durationShichen: 3.2, roadNoteZh: '滨海珊瑚石大道海风浩荡' }),
  Object.freeze({ routeId: 'coach_20_coral_bay_wharf', region: 'maritime_steppe', destNameZh: '珊瑚湾自由港', fareGp: 31, durationShichen: 2.7, roadNoteZh: '六港联运快车直通船坞' }),
  Object.freeze({ routeId: 'coach_21_free_caravan_hub', region: 'maritime_steppe', destNameZh: '六盟自由商栈', fareGp: 27, durationShichen: 2.3, roadNoteZh: '四方驼马总汇干线通衢' }),
  Object.freeze({ routeId: 'coach_22_goldentent_khan_court', region: 'maritime_steppe', destNameZh: '金帐汗庭大营', fareGp: 39, durationShichen: 3.6, roadNoteZh: '草原快马换乘驰骋草甸' }),
  Object.freeze({ routeId: 'coach_23_mistfen_herb_market', region: 'maritime_steppe', destNameZh: '雾沼百草药镇', fareGp: 26, durationShichen: 2.4, roadNoteZh: '高架木栈官道越芦苇泽' }),
  Object.freeze({ routeId: 'coach_24_saltwind_lighthouse', region: 'maritime_steppe', destNameZh: '盐风灯塔渔镇', fareGp: 24, durationShichen: 2.1, roadNoteZh: '沿防波石堤直抵远洋渔埠' })
]);

function resolveV19EntityVoxelIconId(hintOrObj = '', fallbackId = 'hud_chronicle_codex') {
  if (typeof hintOrObj === 'string' && VOXEL_ICON_CATALOG[hintOrObj]) return hintOrObj;
  const rawKey =
    typeof hintOrObj === 'string'
      ? hintOrObj.trim()
      : String(hintOrObj?.voxelIconId || hintOrObj?.id || hintOrObj?.speciesId || hintOrObj?.icon || '').trim();
  if (rawKey && VOXEL_ICON_CATALOG[rawKey]) return rawKey;
  if (rawKey && V19_EXACT_VOXEL_ICON_MAP[rawKey] && VOXEL_ICON_CATALOG[V19_EXACT_VOXEL_ICON_MAP[rawKey]]) {
    return V19_EXACT_VOXEL_ICON_MAP[rawKey];
  }
  const blob = `${rawKey} ${typeof hintOrObj === 'object' ? `${hintOrObj?.nameZh || ''} ${hintOrObj?.name || ''} ${hintOrObj?.category || ''} ${hintOrObj?.defaultFamilyId || ''}` : ''}`.toLowerCase();
  if (blob.includes('skiff') || blob.includes('舢板')) return 'ship_river_rowboat';
  if (blob.includes('cutter') || blob.includes('三角帆')) return 'ship_lateen_sloop';
  if (blob.includes('caravel') || blob.includes('卡拉维尔')) return 'ship_brigantine_galleon';
  if (blob.includes('steam') || blob.includes('明轮')) return 'ship_steam_paddlewheeler';
  if (blob.includes('hound') || blob.includes('猎犬') || blob.includes('dog')) return 'pet_hound_dog';
  if (blob.includes('cat') || blob.includes('家猫') || blob.includes('猫')) return 'pet_tabby_cat';
  if (blob.includes('fox') || blob.includes('赤狐') || blob.includes('雪貂')) return 'pet_crimson_fox';
  if (blob.includes('falcon') || blob.includes('猎隼') || blob.includes('owl') || blob.includes('鹰') || blob.includes('鸮')) return 'pet_hunting_falcon';
  if (blob.includes('turtle') || blob.includes('岩龟')) return 'pet_moss_rock_turtle';
  if (blob.includes('otter') || blob.includes('水獭')) return 'pet_river_otter';
  if (blob.includes('shroom') || blob.includes('走路菇') || blob.includes('mushroom') || blob.includes('蕈')) return 'ing_walking_mushroom';
  if (blob.includes('cow') || blob.includes('奶牛') || blob.includes('牦牛')) return 'pet_dairy_cow';
  if (blob.includes('sheep') || blob.includes('绵羊') || blob.includes('羊')) return 'pet_fluffy_sheep';
  if (blob.includes('chicken') || blob.includes('母鸡') || blob.includes('禽')) return 'ing_wicker_egg_basket';
  if (blob.includes('slime') || blob.includes('史莱姆')) return 'ing_slime_jelly_core';
  if (blob.includes('truffle') || blob.includes('松露')) return 'ing_starfall_black_truffle';
  if (blob.includes('wheat') || blob.includes('麦')) return 'ing_golden_wheat_sheaf';
  if (blob.includes('apple') || blob.includes('苹果') || blob.includes('柠檬')) return 'ing_golden_sun_apple';
  if (blob.includes('pumpkin') || blob.includes('南瓜')) return 'ing_harvest_honey_pumpkin';
  if (blob.includes('tomato') || blob.includes('番茄')) return 'ing_crimson_tomato_cluster';
  if (blob.includes('potato') || blob.includes('马铃薯')) return 'ing_ravencrown_potato_sack';
  if (blob.includes('cabbage') || blob.includes('卷心菜')) return 'ing_emerald_sweet_cabbage';
  if (blob.includes('strawberry') || blob.includes('草莓')) return 'ing_dawn_strawberry_basket';
  if (blob.includes('grape') || blob.includes('葡萄')) return 'ing_purple_grape_cluster';
  if (blob.includes('herb') || blob.includes('草药') || blob.includes('苦艾')) return 'ing_moonpetal_healing_herb';
  if (blob.includes('gourmet') || blob.includes('庖丁') || blob.includes('锅') || blob.includes('料理')) return 'food_scorpion_mushroom_hotpot';
  if (blob.includes('pocketwatch') || blob.includes('怀表') || blob.includes('chronomancer')) return 'tool_silver_pocketwatch';
  if (blob.includes('truesight') || blob.includes('真眼') || blob.includes('monocle')) return 'arm_true_eye_gold_monocle';
  if (blob.includes('dullahan') || blob.includes('greatsword') || blob.includes('大剑')) return 'wpn_greatsword';
  if (blob.includes('staff') || blob.includes('staves') || blob.includes('法杖') || blob.includes('archmage')) return 'wpn_archmage_staff';
  if (blob.includes('bow') || blob.includes('弓') || blob.includes('ranger')) return 'wpn_longbow';
  if (blob.includes('crossbow') || blob.includes('弩')) return 'wpn_heavy_crossbow';
  if (blob.includes('dagger') || blob.includes('双匕') || blob.includes('刺客')) return 'wpn_dagger_twin';
  if (blob.includes('hammer') || blob.includes('战锤') || blob.includes('矮人')) return 'wpn_warhammer';
  if (blob.includes('axe') || blob.includes('战斧')) return 'wpn_battleaxe';
  if (blob.includes('spear') || blob.includes('halberd') || blob.includes('长柄') || blob.includes('枪')) return 'wpn_halberd';
  if (blob.includes('shield') || blob.includes('圣骑士') || blob.includes('paladin')) return 'arm_tower_kite_shield';
  if (blob.includes('core') || blob.includes('魔核') || blob.includes('runestone') || blob.includes('符')) return 'item_hexagram_mana_core';
  if (blob.includes('boss') || blob.includes('dragon') || blob.includes('龙')) return 'pet_crimson_wyvern';
  const resolved = resolveItemOrDishToVoxelIconId(hintOrObj);
  if (resolved && VOXEL_ICON_CATALOG[resolved] && resolved !== 'food_scorpion_mushroom_hotpot') return resolved;
  return VOXEL_ICON_CATALOG[fallbackId] ? fallbackId : 'hud_chronicle_codex';
}

function voxImg(hintOrObj, sizePx = 32, extraClass = '') {
  const iconId = resolveV19EntityVoxelIconId(hintOrObj);
  return renderPolychromeIcon(iconId, sizePx, extraClass);
}

const INSTRUMENT_SHORT_LABEL_ZH = Object.freeze({
  oak_lute: '鲁特琴',
  elven_gilded_harp: '精灵竖琴',
  bamboo_transverse_flute: '翠竹横笛',
  highland_plaid_bagpipe: '高地风笛',
  steppe_morin_khuur: '马头琴',
  tavern_spruce_fiddle: '小提琴',
  sailor_button_accordion: '水手风琴',
  pearwood_pipa: '曲颈琵琶',
  brass_hunting_horn: '黄铜猎号',
  sheepskin_tambourine: '羊皮手鼓',
  pocket_silver_harmonica: '十孔口琴',
  crystal_glockenspiel: '星晶钟琴'
});

export const BARDIC_THREE_OCTAVE_UI_KEYS_21 = Object.freeze([
  Object.freeze({ code: 'KeyZ', keyLabel: 'Z', degreeLabel: '1̣', note: 'C3', midi: 48, octave: 'low' }),
  Object.freeze({ code: 'KeyX', keyLabel: 'X', degreeLabel: '2̣', note: 'D3', midi: 50, octave: 'low' }),
  Object.freeze({ code: 'KeyC', keyLabel: 'C', degreeLabel: '3̣', note: 'E3', midi: 52, octave: 'low' }),
  Object.freeze({ code: 'KeyV', keyLabel: 'V', degreeLabel: '4̣', note: 'F3', midi: 53, octave: 'low' }),
  Object.freeze({ code: 'KeyB', keyLabel: 'B', degreeLabel: '5̣', note: 'G3', midi: 55, octave: 'low' }),
  Object.freeze({ code: 'KeyN', keyLabel: 'N', degreeLabel: '6̣', note: 'A3', midi: 57, octave: 'low' }),
  Object.freeze({ code: 'KeyM', keyLabel: 'M', degreeLabel: '7̣', note: 'B3', midi: 59, octave: 'low' }),
  Object.freeze({ code: 'KeyA', keyLabel: 'A', degreeLabel: '1', note: 'C4', midi: 60, octave: 'mid' }),
  Object.freeze({ code: 'KeyS', keyLabel: 'S', degreeLabel: '2', note: 'D4', midi: 62, octave: 'mid' }),
  Object.freeze({ code: 'KeyD', keyLabel: 'D', degreeLabel: '3', note: 'E4', midi: 64, octave: 'mid' }),
  Object.freeze({ code: 'KeyF', keyLabel: 'F', degreeLabel: '4', note: 'F4', midi: 65, octave: 'mid' }),
  Object.freeze({ code: 'KeyG', keyLabel: 'G', degreeLabel: '5', note: 'G4', midi: 67, octave: 'mid' }),
  Object.freeze({ code: 'KeyH', keyLabel: 'H', degreeLabel: '6', note: 'A4', midi: 69, octave: 'mid' }),
  Object.freeze({ code: 'KeyJ', keyLabel: 'J', degreeLabel: '7', note: 'B4', midi: 71, octave: 'mid' }),
  Object.freeze({ code: 'KeyQ', keyLabel: 'Q', degreeLabel: '1̇', note: 'C5', midi: 72, octave: 'high' }),
  Object.freeze({ code: 'KeyW', keyLabel: 'W', degreeLabel: '2̇', note: 'D5', midi: 74, octave: 'high' }),
  Object.freeze({ code: 'KeyE', keyLabel: 'E', degreeLabel: '3̇', note: 'E5', midi: 76, octave: 'high' }),
  Object.freeze({ code: 'KeyR', keyLabel: 'R', degreeLabel: '4̇', note: 'F5', midi: 77, octave: 'high' }),
  Object.freeze({ code: 'KeyT', keyLabel: 'T', degreeLabel: '5̇', note: 'G5', midi: 79, octave: 'high' }),
  Object.freeze({ code: 'KeyY', keyLabel: 'Y', degreeLabel: '6̇', note: 'A5', midi: 81, octave: 'high' }),
  Object.freeze({ code: 'KeyU', keyLabel: 'U', degreeLabel: '7̇', note: 'B5', midi: 83, octave: 'high' })
]);

const BARDIC_SONG_FILTER_CHIPS_4 = Object.freeze([
  Object.freeze({ id: 'tavern_folk_joy', chipZh: '市井欢歌', iconKey: 'tavern_folk_joy' }),
  Object.freeze({ id: 'maritime_sea_shanties', chipZh: '远洋船歌', iconKey: 'maritime_sea_shanties' }),
  Object.freeze({ id: 'four_realms_pastoral_ballads', chipZh: '四国风土', iconKey: 'four_realms_pastoral_ballads' }),
  Object.freeze({ id: 'labyrinth_and_ancient_epics', chipZh: '迷宫史诗', iconKey: 'labyrinth_and_ancient_epics' })
]);

export const COOP_TRANSPORT_MODES_3 = Object.freeze([
  Object.freeze({
    id: 'broadcast_local',
    labelZh: '同机多标签页直连 (BroadcastChannel)',
    shortZh: 'BroadcastChannel',
    adapterName: BroadcastChannelLocalCoopTransportAdapter.name,
    iconKey: 'transport_broadcast_local'
  }),
  Object.freeze({
    id: 'webrtc',
    labelZh: 'P2P 数据通道 (WebRTC)',
    shortZh: 'WebRTC',
    adapterName: WebRTCPeerMeshTransportAdapter.name,
    iconKey: 'transport_webrtc'
  }),
  Object.freeze({
    id: 'websocket',
    labelZh: '联机房间服 (WebSocket)',
    shortZh: 'WebSocket',
    adapterName: WebSocketRelayTransportAdapter.name,
    iconKey: 'transport_websocket'
  })
]);

export const COOP_SYNERGY_ROLES_5 = Object.freeze([
  Object.freeze({ id: 'captain_helm', labelZh: '掌舵船长', iconKey: 'role_captain_helm', stationId: CANONICAL_MARITIME_STATIONS?.[0] || 'helm', briefZh: '执掌舵轮领航船队' }),
  Object.freeze({ id: 'sail_rigger', labelZh: '扬帆水手', iconKey: 'role_sail_rigger', stationId: CANONICAL_MARITIME_STATIONS?.[1] || 'main_sail', briefZh: '控帆抢风值守索具' }),
  Object.freeze({ id: 'cottage_cobuilder', labelZh: '租屋共筑', iconKey: 'role_cottage_cobuilder', stationId: 'lookout_crow_nest', briefZh: '合摆街铺共管货架' }),
  Object.freeze({ id: 'ensemble_bard', labelZh: '合奏琴师', iconKey: 'role_ensemble_bard', stationId: 'cabin_galley', briefZh: '同拍拨弦鼓舞士气' }),
  Object.freeze({ id: 'tactical_ally', labelZh: '战术队友', iconKey: 'role_tactical_ally', stationId: 'starboard_cannon', briefZh: '侧翼协防同步战意' })
]);

const PROSPERITY_ZH_LOOKUP = Object.freeze({
  PROSPEROUS: '繁华盛世',
  FLOURISHING: '富庶安宁',
  THRIVING: '富庶安宁',
  STABLE: '安居乐业',
  WEATHERED: '边塞萧条',
  DEPRESSED: '边塞萧条',
  RUINED: '战火残垣'
});

function localizeProsperityLabelZh(rawLabel = '', fallbackTierId = 'STABLE') {
  let txt = sanitizeDiegeticProse(rawLabel || '');
  const upper = txt.toUpperCase();
  if (PROSPERITY_ZH_LOOKUP[upper]) return PROSPERITY_ZH_LOOKUP[upper];
  txt = txt
    .replace(/\bprosperous\b/gi, '繁华盛世')
    .replace(/\bflourishing\b/gi, '富庶安宁')
    .replace(/\bthriving\b/gi, '富庶安宁')
    .replace(/\bstable\b/gi, '安居乐业')
    .replace(/\bweathered\b/gi, '边塞萧条')
    .replace(/\bdepressed\b/gi, '边塞萧条')
    .replace(/\bruined\b/gi, '战火残垣')
    .replace(/\s+·\s+/g, '·')
    .trim();
  if (!txt) {
    return PROSPERITY_ZH_LOOKUP[String(fallbackTierId || 'STABLE').toUpperCase()] || '安居乐业';
  }
  return txt;
}

function classifySettlementScaleTagZh(nameZh = '', settlementId = '', settlementType = '') {
  const t = String(settlementType || '').toLowerCase();
  const nm = String(nameZh || '');
  const id = String(settlementId || '').toLowerCase();
  if (t === 'royal_capital' || t === 'grand_city' || nm.includes('王都')) return '宏伟王都巨城';
  if (t === 'village' || t === 'hamlet' || id.includes('hamlet') || nm.endsWith('庄') || nm.includes('农庄') || nm.includes('村')) {
    return '边陲田园村落';
  }
  if (t === 'market_town' || nm.includes('集镇') || nm.includes('边城') || nm.includes('渡口') || nm.includes('峡谷')) {
    return '繁华商业集镇';
  }
  if (t === 'border_citadel' || t === 'military_barracks' || t === 'outpost_camp' || nm.includes('雄关') || nm.includes('军塞') || nm.includes('山堡') || nm.includes('哨')) {
    return '边塞重防雄关';
  }
  return '边疆要地聚落';
}

const ROOM_BADGE_THEMES = Object.freeze({
  entrance_portal: { label: '跃迁门厅', cls: 'is-portal', icon: 'icon_labyrinth_gate' },
  safe_haven: { label: '结界憩所', cls: 'is-safe', icon: 'icon_safe_haven' },
  trap_gauntlet: { label: '暗刃回廊', cls: 'is-trap', icon: 'icon_trap_blade' },
  treasure_vault: { label: '黄金秘库', cls: 'is-treasure', icon: 'icon_treasure_chest' },
  anti_crystal_monster_house: {
    label: '反水晶封锁室',
    cls: 'is-anticrystal',
    icon: 'icon_anti_crystal'
  },
  rune_puzzle_chamber: { label: '星轨解谜厅', cls: 'is-puzzle', icon: 'icon_runestone' },
  elite_miniboss_arena: { label: '精锐镇守厅', cls: 'is-elite', icon: 'icon_sao_boss_crown' },
  floor_boss_throne: { label: '王座决战厅', cls: 'is-throne', icon: 'icon_boss_throne_door' }
});

const APPROACH_BADGE_META = Object.freeze({
  CRAFT_DELIVERY: { tag: '庖厨外交', cls: 'is-culinary', oilIcon: 'cooking_cauldron' },
  SKILL_CHECK_D20: { tag: '契约智取', cls: 'is-contract', oilIcon: 'sys_trade_scales' },
  GUILD_PRIVILEGE: { tag: '铁牌特权', cls: 'is-guild', oilIcon: 'sys_guild_scroll' },
  MARTIAL_TACTICAL: { tag: '兵锋讨伐', cls: 'is-martial', oilIcon: 'melee_slash' }
});

const ENCOUNTER_CATEGORY_OIL_PORTRAIT = Object.freeze({
  CULINARY_DIPLOMACY: 'npc_chef_balto',
  ROUND_TABLE_CONTRACT: 'npc_merchant_lord',
  WORLD_RAID_ANOMALY: 'boss_gleam_eyes',
  OVERSKILL_ENLIGHTENMENT: 'hero_halfelf_duelist',
  ADVENTURER_CAMARADERIE: 'npc_city_guard',
  SEASONAL_FESTIVAL: 'npc_homestead_farmer'
});

const SEASON_SHORT_ICON = Object.freeze({
  spring: 'icon_season_spring',
  summer: 'icon_season_summer',
  autumn: 'icon_season_autumn',
  winter: 'icon_season_winter'
});

const WEATHER_SHORT_ICON = Object.freeze({
  clear: 'icon_weather_clear',
  spring_blossoms: 'icon_weather_sakura',
  summer_fireflies: 'icon_weather_fireflies',
  falling_leaves: 'icon_weather_maple',
  rain: 'icon_weather_rain',
  thunderstorm: 'icon_weather_thunderstorm',
  snow: 'icon_weather_snow',
  blizzard: 'icon_weather_blizzard',
  ash_embers: 'icon_weather_cinder'
});


const V18_SAGA_DIMENSION_META = Object.freeze({
  surface_tavern_rumor: Object.freeze({
    colIndex: 0,
    x: 96,
    y: 118,
    roman: 'I',
    shortZh: '地表酒馆歌谣',
    subZh: '炉火风闻与吟游诗篇',
    hintPrefixZh: '地表酒馆炉火旁打听风闻'
  }),
  highway_waystation_encounter: Object.freeze({
    colIndex: 1,
    x: 268,
    y: 158,
    roman: 'II',
    shortZh: '官道驿站奇遇',
    subZh: '四级路网与商栈密账',
    hintPrefixZh: '四级官道驿站或税关查访'
  }),
  subterranean_house_journal: Object.freeze({
    colIndex: 2,
    x: 440,
    y: 108,
    roman: 'III',
    shortZh: '地下半沉房屋手记',
    subZh: '迷宫民居铁锅与旧日手札',
    hintPrefixZh: '深入地下迷宫半沉民居书案翻阅'
  }),
  monster_relic_appraisal: Object.freeze({
    colIndex: 3,
    x: 612,
    y: 158,
    roman: 'IV',
    shortZh: '真眼鉴定遗物',
    subZh: '魔物生态与旧物真视破译',
    hintPrefixZh: '讨伐栖息魔物或携遗物做真眼鉴定'
  }),
  kingdom_or_neutral_finale: Object.freeze({
    colIndex: 4,
    x: 784,
    y: 118,
    roman: 'V',
    shortZh: '终局宿命揭晓',
    subZh: '跨层重逢与万邦回响定局',
    hintPrefixZh: '抵达深层聚落或王都圣所见证终局'
  })
});

const V18_LOCATION_READABLE_ZH = Object.freeze({
  anchor_mill_gorge: '碎石水车峡谷驿',
  anchor_high_town: '鸦冠高镇商驿',
  anchor_sunken_abbey: '沉钟古修道院遗址',
  anchor_goblin_watch: '断矛北哨烽火台',
  anchor_faction_keep: '晨辉边防军塞',
  settlement_goldensheaf_hamlet: '金穗田园农庄',
  settlement_emerald_grove: '翠环古橡林聚落',
  settlement_copperanvil_hold: '铜砧矮人熔炉堡',
  settlement_greyhaven_port: '灰港深水海湾镇',
  settlement_starfall_observatory: '星陨高崖观星台',
  settlement_myconid_grotto: '微光蕈人岩窟',
  settlement_frostpine_outpost: '霜松雪垭前哨',
  dungeon_ironthorn_tollgate: '铁棘石拱税关',
  neutral_enclave_concord_hub: '六盟自由商栈中枢',
  capital_morningstar_dawncrest: '晨辉圣冠王都'
});

const V18_STRATUM_ECOLOGY_GOURMET_ATLAS = Object.freeze({
  1: Object.freeze({
    depthRangeZh: '地下 -6m 至 -18m',
    recommendedGateId: 'gate_mill_gorge_starter_rift',
    monstersZh: ['大走路菇群落', '水渠翠露史莱姆', '迷宫巨钳大蝎子', '苔石宝箱怪幼体'],
    ingredientsZh: ['走路菇肥厚菌伞', '走路菇脆嫩根足', '风干史莱姆凝胶面条', '迷宫大蝎子雪白钳肉'],
    signatureDishZh: '大蝎子与走路菇史莱姆凝胶汤锅（短休生命与毒素抗性增益）',
    terrainHighlightZh: '崩塌天窗斜射金色日晷光柱，地表老橡树根须垂落，清澈溪涧上架设原木小桥与青苔半沉旧街屋。'
  }),
  2: Object.freeze({
    depthRangeZh: '地下 -19m 至 -36m',
    recommendedGateId: 'gate_emerald_myconid_cavern',
    monstersZh: ['荧光蓝紫巨蕈灵', '暗河寄居宝箱怪', '岩窟火腹蝾螈', '噬矿灰岩史莱姆'],
    ingredientsZh: ['宝箱怪寄居蟹膏腿肉', '荧光松茸厚菌盖', '史莱姆澄澈酸味浆液', '暗河冷水肥鳟'],
    signatureDishZh: '水煮宝箱怪蟹腿配黄油蒜汁（侦测拟态伪装与巧手检定 +2）',
    terrainHighlightZh: '两层楼高的发光蓝紫巨型蘑菇林照亮阶梯暗河瀑布，岸畔坐落吱呀旋转的八桨木轮水车磨坊小屋。'
  }),
  3: Object.freeze({
    depthRangeZh: '地下 -37m 至 -56m',
    recommendedGateId: 'gate_sunken_abbey_catacomb',
    monstersZh: ['运河水栖马（凯尔派）', '石化凝视鸡蛇兽', '子夜合唱曼德拉草', '沉钟幽影巡礼卫'],
    ingredientsZh: ['水栖马昆布肥脂肉', '鸡蛇兽嫩滑胸脯肉', '去毒甘甜曼德拉草根', '运河银壳河蚬'],
    signatureDishZh: '曼德拉草与鸡蛇兽浓汁炖菜（免疫石化凝视并解除精神魅惑）',
    terrainHighlightZh: '百年前整体沉降的水乡石拱桥与地下运河街巷，临水伫立彩窗微光的尖顶小礼拜钟楼与银镜玻璃坊。'
  }),
  4: Object.freeze({
    depthRangeZh: '地下 -57m 至 -82m',
    recommendedGateId: 'gate_copperanvil_deep_forge',
    monstersZh: ['殖生软体活动铠甲', '熔核赤鳞火蜥蜴', '清道夫石砖魔像', '地热硫磺蝠群'],
    ingredientsZh: ['活动铠甲软体贝柱肉', '火蜥蜴辛香油脂尾', '地热温泉溏心魔鸟蛋', '矮人岩盐黑麦芽'],
    signatureDishZh: '蒜香快炒活动铠甲软体贝肉（护甲等级 AC +1，物理架势韧性 +15）',
    terrainHighlightZh: '层层叠叠的钙华地热温泉梯田白雾升腾，玄武岩矮人铁匠石屋炉火通红，回廊由整列活动铠甲拱卫。'
  }),
  5: Object.freeze({
    depthRangeZh: '地下 -83m 至 -108m',
    recommendedGateId: 'gate_high_town_imperial_vault',
    monstersZh: ['植物羊巴罗梅茨', '黄金乡甘露九头蛇', '炎鳞走路菇巨兽', '金穗守田石像鬼'],
    ingredientsZh: ['巴罗梅茨果香羊排肉', '赤金松露菌心', '地下黄金乡金穗麦粉', '甘露琥珀苹果酱'],
    signatureDishZh: '巴罗梅茨果香烤排配黄金乡果酱（全属性豁免 +2，全队生命上限临时 +18）',
    terrainHighlightZh: '穹顶辉光苔藓如琥珀暖阳般洒向地下麦浪与果园，白灰石墙红褐瓦的黄金乡农舍炊烟袅袅。'
  }),
  6: Object.freeze({
    depthRangeZh: '地下 -109m 至 -138m',
    recommendedGateId: 'gate_cinder_volcano_abyss',
    monstersZh: ['深渊赤炎古龙领主', '狂乱魔晶奥术傀儡', '无头骑士冥焰亲卫', '深渊噬魔奇美拉'],
    ingredientsZh: ['深渊炎龙霜降里脊肉', '高纯度魔晶髓盐', '矮人陈年地热黑麦酒', '龙息辛香红椒果'],
    signatureDishZh: '深渊炎龙炙烤大餐配矮人麦酒（火焰抗性觉醒，攻击与法术伤害 +4，破韧 +12）',
    terrainHighlightZh: '赤紫与苍青巨型魔晶簇刺破玄武岩深渊，八角炼金观测圆塔与熔岩护城河环绕宏伟炎龙王座广场。'
  })
});

const V18_WEATHER_MOUNT_AND_TACTICAL_LAWS = Object.freeze({
  clear_radiant_breeze: Object.freeze({
    mountLawZh: '行旅骏马与皇家狮鹫视野无阻，四级官道与高空巡航均享满额极速',
    dispelNoteZh: '晴空万里无需净雾，太阳能见度与丁达尔暖尘光束处于最佳观测态'
  }),
  spring_blossom_petal_gust: Object.freeze({
    mountLawZh: '翠环天马与巡林牡鹿林间穿梭零惊扰灵兽，野兽亲和驯服成功率 +15%',
    dispelNoteZh: '春樱与灵花微风温润，聚落游说与中立盟邦遣使更易获邦交礼遇'
  }),
  summer_sunshower_rainbow_mist: Object.freeze({
    mountLawZh: '翠环天马浅滩踏波移速 +12%，灰耳驮驴与双峰驼湿滑坡道稳行不打滑',
    dispelNoteZh: '雨后双虹横跨天际，向阳农田自动润泽免浇水，优等作物与罕见大鱼出现率大增'
  }),
  monsoon_downpour_storm: Object.freeze({
    mountLawZh: '泥泞野路徒步微缓，唤出灰耳驮驴 (+90kg) 或商队驮骡伴走可完全无视泥泞减速',
    dispelNoteZh: '雨水即刻扑灭战场燃烧火海，闪电链传导目标 +1，所有露天地块自动浇透'
  }),
  thunder_tempest_lightning: Object.freeze({
    mountLawZh: '高空飞骑受雷云乱流扰动宜低空掠行，披甲战马重甲冲锋附带雷鸣震慑',
    dispelNoteZh: '锯齿闪电光柱轰击高处金属目标，雷伤 +35%，深水码头限定【雷霆裂鳞鳗王】现身'
  }),
  autumn_amber_leaf_gale: Object.freeze({
    mountLawZh: '敕勒草原追风驹与荒原双峰驮驼乘顺风疾驰耐力零消耗，跨城行商移速 +14%',
    dispelNoteZh: '金黄银杏与红枫随风滑翔，远程弓弩顺风射程 +2.5m'
  }),
  dense_valley_spirit_fog: Object.freeze({
    mountLawZh: '巡林牡鹿凭灵觉穿透浓雾领航，夜枭席德黑市摊位在此天象白昼亦会破例现身',
    dispelNoteZh: '可摇响【青铜静心梵铃】或开启【微光驱雾琉璃瓶】在周身 18m 张开澄明净雾结界'
  }),
  winter_snowfall_flurry: Object.freeze({
    mountLawZh: '高原长毛牦牛与霜脊飞龙在积雪路面移速反增 +8%，普通轻骑攀坡略缓',
    dispelNoteZh: '细密雪花逐层覆满屋脊与旷野积雪，寒冰法术威力提升 +15%'
  }),
  howling_alpine_blizzard: Object.freeze({
    mountLawZh: '唯骑乘/伴走【高原长毛牦牛】【荒原双峰驼】或【霜脊飞龙】可破雪满速前行',
    dispelNoteZh: '饮用【热马奶酒】或安全屋【魔物火锅热汤】可获 180 秒暴雪免寒颤护体'
  }),
  volcanic_cinder_ashfall: Object.freeze({
    mountLawZh: '【余烬战驹】踏熔岩黑灰如履平地且免疫灼烧，双峰驮驼防沙眼睫免除灰霾疲劳',
    dispelNoteZh: '火系法术威力 +20%；摇响【青铜静心梵铃】可局部涤清 18m 内毒灰火星'
  }),
  isekai_mana_aurora_spore_tide: Object.freeze({
    mountLawZh: '皇家狮鹫与翠环天马沐浴上升魔素极光，高空滑翔升限与风环加速效率 +20%',
    dispelNoteZh: '大地升腾苍青琥珀魔素孢子，短休法术位共鸣回复 +50%，真眼鉴定神秘遗物大成功率 +25%'
  }),
  eclipse_crimson_miasma: Object.freeze({
    mountLawZh: '暗域精英狂暴巡猎，宜骑乘披甲战马或余烬战驹结阵突围，驼队护镖赏银翻倍',
    dispelNoteZh: '魔王蚀日天光化作暗绯紫铜，击败强敌高阶魔核（A至SSS阶）与传世秘宝掉率翻倍（x2.0）'
  })
});

const V18_ISEKAI_FALLBACK_LEGENDARY_SETS_4 = Object.freeze({
  set_isekai_golden_country_gourmet: Object.freeze({
    id: 'set_isekai_golden_country_gourmet',
    name: '黄金乡百味魔物庖丁四件套',
    setCategory: 'isekai_four_piece',
    originLabelZh: '异世界迷宫生态秘传（五层黄金乡）',
    defaultFamilyId: 'battleaxes_greataxes',
    pieces: Object.freeze([
      { slot: 'mainHand', pieceTitle: '森西秘银切肉庖丁菜刀' },
      { slot: 'offHand', pieceTitle: '精金养护乌亮大炒锅盾' },
      { slot: 'armor', pieceTitle: '雷蒙御厨辟毒金线围裙甲' },
      { slot: 'relic', pieceTitle: '百味魔物本草火漆总录' }
    ]),
    twoPieceBonus: Object.freeze({
      label: '2件共鸣：魔物食材采集出产翻倍，短休铁锅料理额外恢复 +10 点生命且免疫中毒'
    }),
    fourPieceBonus: Object.freeze({
      label: `4件史诗共鸣：食用任意${resolveTerm('system.underland_cooking')}后全队攻击命中 +2、全豁免 +2，并对魔物造成额外 +1d8 庖丁破绽伤害`
    })
  }),
  set_isekai_starwatch_chronomancer: Object.freeze({
    id: 'set_isekai_starwatch_chronomancer',
    name: '星野六芒怀表观测者四件套',
    setCategory: 'isekai_four_piece',
    originLabelZh: '异世界穿越者遗泽（星陨观星台）',
    defaultFamilyId: 'staves',
    pieces: Object.freeze([
      { slot: 'mainHand', pieceTitle: '安布罗西亚六芒星轨法杖' },
      { slot: 'offHand', pieceTitle: '星野十九石停摆银怀表' },
      { slot: 'armor', pieceTitle: '异界星象司夜风衣礼袍' },
      { slot: 'relic', pieceTitle: '六芒召唤阵粉笔演算石板' }
    ]),
    twoPieceBonus: Object.freeze({
      label: '2件共鸣：法术豁免 DC +1，先攻检定 +3，迷宫传送阵与星轨机关破译自动获得优势'
    }),
    fourPieceBonus: Object.freeze({
      label: '4件史诗共鸣：每场战斗首回合可发动【怀表时隙微停】额外获得 1 次附赠施法动作，奥术与力场伤害 +25%'
    })
  }),
  set_isekai_dullahan_abyss_oath: Object.freeze({
    id: 'set_isekai_dullahan_abyss_oath',
    name: '杜拉汉无头冥骑誓约四件套',
    setCategory: 'isekai_four_piece',
    originLabelZh: '异世界魔王军第七干部宿命遗甲',
    defaultFamilyId: 'greatswords_nodachi',
    pieces: Object.freeze([
      { slot: 'mainHand', pieceTitle: '第七干部苍蓝冥焰斩首大剑' },
      { slot: 'offHand', pieceTitle: '白百合圣约银马刺圣盾' },
      { slot: 'armor', pieceTitle: '杜拉汉黑曜冷雨重板甲' },
      { slot: 'relic', pieceTitle: '昔日守墓修女贞德银十字坠' }
    ]),
    twoPieceBonus: Object.freeze({
      label: '2件共鸣：护甲等级 AC +2，获得黯蚀与冷冻双抗性，免疫恐惧与魅惑'
    }),
    fourPieceBonus: Object.freeze({
      label: '4件史诗共鸣：重击或击破敌方架势时绽放【誓约苍蓝冥焰】造成 2d8 黯蚀与光耀混合爆发，并回复自身 12 点生命'
    })
  }),
  set_isekai_aurora_truesight_sage: Object.freeze({
    id: 'set_isekai_aurora_truesight_sage',
    name: '极光魔素真眼鉴识官四件套',
    setCategory: 'isekai_four_piece',
    originLabelZh: '异世界公会真眼秘宝与夜枭暗市',
    defaultFamilyId: 'rapiers',
    pieces: Object.freeze([
      { slot: 'mainHand', pieceTitle: '秘银真眼破幻刺剑' },
      { slot: 'offHand', pieceTitle: '三层旋镜真视鉴定水晶仪' },
      { slot: 'armor', pieceTitle: '极光魔素丝绒学者披挂' },
      { slot: 'relic', pieceTitle: '黄金宝箱怪次元收纳心晶' }
    ]),
    twoPieceBonus: Object.freeze({
      label: '2件共鸣：调查与奥秘检定 +3，队伍行囊负重上限 +45kg，100% 识破宝箱怪与幻影暗墙'
    }),
    fourPieceBonus: Object.freeze({
      label: '4件史诗共鸣：攻击自动洞穿目标最弱抗性并附加 +1d8 弱点真伤，魔核与未鉴定遗物高阶词缀觉醒率翻倍'
    })
  })
});

function collectUnifiedLegendaryEquipmentSets() {
  const byId = new Map();
  const registerDict = (dict, defaultCat = 'faction_four_piece') => {
    if (!dict || typeof dict !== 'object') return;
    const entries = Array.isArray(dict) ? dict : Object.values(dict);
    for (const st of entries) {
      if (!st || typeof st !== 'object' || !st.id || !(st.name || st.nameZh)) continue;
      if (!Array.isArray(st.pieces) && !st.twoPieceBonus) continue;
      const pieceLen = Array.isArray(st.pieces) ? st.pieces.length : st.fourPieceBonus ? 4 : 3;
      const rawId = String(st.id);
      const upstreamIsekaiMap = CombatMathLootNamespace?.ISEKAI_LEGENDARY_EQUIPMENT_SETS_4 || null;
      const isIsekai =
        Boolean(upstreamIsekaiMap && upstreamIsekaiMap[rawId]) ||
        Boolean(st.isIsekaiSet) ||
        st.setCategory === 'isekai_four_piece' ||
        /isekai|gourmet|golden_country|dullahan|otherworlder|orichalcum|hoshino|starwatch|mimic|truesight|meshi/i.test(rawId);
      const category = isIsekai
        ? 'isekai_four_piece'
        : FACTION_LEGENDARY_EQUIPMENT_SETS_12?.[rawId]
          ? 'faction_four_piece'
          : pieceLen >= 4 || st.fourPieceBonus
            ? defaultCat
            : 'regional_three_piece';
      byId.set(rawId, {
        ...st,
        name: st.name || st.nameZh,
        setCategory: category,
        maxPieces: st.fourPieceBonus || pieceLen >= 4 ? 4 : 3
      });
    }
  };

  registerDict(FACTION_LEGENDARY_EQUIPMENT_SETS_12, 'faction_four_piece');
  registerDict(EQUIPMENT_SET_BONUSES_V10, 'regional_three_piece');

  // Dynamically scan CombatMathLootNamespace for any new V18 Isekai set exports
  for (const [expKey, expVal] of Object.entries(CombatMathLootNamespace || {})) {
    if (expKey === 'FACTION_LEGENDARY_EQUIPMENT_SETS_12' || expKey === 'EQUIPMENT_SET_BONUSES_V10' || expKey === 'default') continue;
    if (/SET/i.test(expKey) && expVal && typeof expVal === 'object') {
      registerDict(expVal, /ISEKAI/i.test(expKey) ? 'isekai_four_piece' : 'faction_four_piece');
    }
  }

  const existingIsekaiCount = Array.from(byId.values()).filter((s) => s.setCategory === 'isekai_four_piece').length;
  if (existingIsekaiCount < 4) {
    registerDict(V18_ISEKAI_FALLBACK_LEGENDARY_SETS_4, 'isekai_four_piece');
  }

  return Array.from(byId.values());
}

function collectUnifiedMonsterCoresAndRunestones() {
  const list = [];
  const seen = new Set();

  for (const core of Object.values(ISEKAI_MONSTER_CORES_CATALOG || {})) {
    if (!core || !core.id || seen.has(core.id)) continue;
    seen.add(core.id);
    const bonus = core.weaponInlayBonus || {};
    list.push({
      id: core.id,
      kind: 'monster_core',
      rank: String(core.coreRank || 'C').toUpperCase(),
      nameZh: stripBookQuotes(core.name || core.nameZh || core.id),
      effectZh: bonus.descZh || core.lore || '镶嵌百兵提升元素与破韧威力',
      attackBonus: Number(bonus.attackBonus || 0),
      damageBonus: Number(bonus.damageBonus || 0),
      acBonus: Number(bonus.acBonus || 0),
      onHitDice: bonus.onHitDice || '',
      elementType: bonus.elementType || '',
      exchangeGold: Number(core.guildExchangeGold || core.baseValue || 30),
      exchangeGp: Number(core.guildExchangeGp || 12),
      droppedByZh: Array.isArray(core.droppedByMonsters) ? core.droppedByMonsters.slice(0, 3).join(' / ') : '迷宫深层魔物'
    });
  }

  for (const [expKey, expVal] of Object.entries(CombatMathLootNamespace || {})) {
    if (/CORE/i.test(expKey) && expVal && typeof expVal === 'object') {
      for (const c of Object.values(expVal)) {
        if (!c || typeof c !== 'object' || !c.id || seen.has(c.id)) continue;
        seen.add(c.id);
        list.push({
          id: c.id,
          kind: 'monster_core',
          rank: String(c.coreRank || c.rank || 'A').toUpperCase(),
          nameZh: stripBookQuotes(c.name || c.nameZh || c.id),
          effectZh: c.description || c.weaponInlayBonus?.descZh || '百兵魔核共鸣增益',
          attackBonus: Number(c.attackBonus || c.weaponInlayBonus?.attackBonus || 1),
          damageBonus: Number(c.damageBonus || c.weaponInlayBonus?.damageBonus || 2),
          acBonus: Number(c.acBonus || 0),
          onHitDice: c.onHitDice || '',
          elementType: c.elementType || '',
          exchangeGold: Number(c.baseValue || 80),
          exchangeGp: 25,
          droppedByZh: '异界迷宫领主'
        });
      }
    }
  }

  for (const rune of Object.values(RUNESTONE_RECIPES_V10 || {}).slice(0, 4)) {
    if (!rune || !rune.id || seen.has(rune.id)) continue;
    seen.add(rune.id);
    list.push({
      id: rune.id,
      kind: 'runestone',
      rank: '符石',
      nameZh: stripBookQuotes(rune.name || rune.id),
      effectZh: rune.description || '百兵符文石铭刻增益',
      attackBonus: Number(rune.weaponModifiers?.attackBonus || 0),
      damageBonus: Number(rune.weaponModifiers?.damageBonus || 2),
      acBonus: Number(rune.armorModifiers?.acBonus || 1),
      onHitDice: '1d4',
      elementType: '',
      exchangeGold: 65,
      exchangeGp: 20,
      droppedByZh: '符文铁砧熔铸'
    });
  }

  return list;
}

let _cachedUnified38QuestChains = null;
function getUnifiedThirtyEightQuestChains() {
  if (_cachedUnified38QuestChains) return _cachedUnified38QuestChains;
  const chains = [];
  const sagaIds = INTERCONNECTED_SAGA_THREADS.map((s) => s.id);

  // 16 Regional Multi-Branch Side Quests
  (SIDE_QUESTS || []).slice(0, 16).forEach((sq, idx) => {
    const linkedSagaId = sagaIds[idx % sagaIds.length];
    chains.push({
      id: sq.id,
      kindZh: '地域多分支勘验',
      titleZh: stripBookQuotes(sq.title || sq.id),
      npcZh: sq.npcName || sq.landmarkName || '边疆见证人',
      branchCount: Array.isArray(sq.approaches) ? sq.approaches.length : 2,
      linkedSagaId,
      summaryZh: sq.hookScene ? sq.hookScene.slice(0, 54) : '多检定路线勘验地域疑云'
    });
  });

  // 16 Isekai Multi-Branch Guild Commissions
  (ISEKAI_GUILD_COMMISSIONS || []).slice(0, 16).forEach((cm, idx) => {
    const linkedSagaId = cm.linkedSagaId || sagaIds[(idx + 3) % sagaIds.length];
    chains.push({
      id: cm.id,
      kindZh: `公会${cm.rankRequired || 'C'}阶异界委托`,
      titleZh: stripBookQuotes(cm.titleZh || cm.id),
      npcZh: cm.clientNameZh || '灰星公会委托人',
      branchCount: Array.isArray(cm.resolutionBranches) ? cm.resolutionBranches.length : 3,
      linkedSagaId,
      summaryZh: cm.summaryZh || cm.briefZh || '异界生态与迷宫突发事件处置'
    });
  });

  // 6 Labyrinth Mechanism & Subterranean Commissions -> 16 + 16 + 6 = 38 exact multi-branch quest chains!
  (V17_DUNGEON_MECHANISM_COMMISSIONS || []).slice(0, 6).forEach((mc, idx) => {
    const linkedSagaId = sagaIds[(idx * 2 + 1) % sagaIds.length];
    chains.push({
      id: mc.id,
      kindZh: '迷宫机关多解链',
      titleZh: stripBookQuotes(mc.titleZh || mc.title || mc.id),
      npcZh: mc.clientNameZh || '铜齿探窟学派',
      branchCount: 3,
      linkedSagaId,
      summaryZh: mc.summaryZh || mc.briefZh || '可凭巧手拆解、奥术破译或巨力卡死石廊配重机关'
    });
  });

  _cachedUnified38QuestChains = Object.freeze(chains);
  return _cachedUnified38QuestChains;
}

function renderV18WeatherCrestSvg(profileId = 'clear_radiant_breeze', size = 36) {
  const pid = String(profileId || 'clear_radiant_breeze').trim();
  const sz = Math.max(18, Number(size) || 36);
  let inner = '';

  if (pid.includes('spring_blossom') || pid.includes('blossom')) {
    inner = `
      <circle cx="24" cy="24" r="19" fill="#2a1c24" stroke="#e5a4b8" stroke-width="1.5"/>
      <path d="M10 28 Q22 18 38 22 M12 34 Q26 26 39 30" fill="none" stroke="#f9a8d4" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M22 12 C25 9 29 12 26 16 C29 19 25 22 22 19 C19 22 15 19 18 16 C15 12 19 9 22 12 Z" fill="#fbcfe8" stroke="#f472b6" stroke-width="1"/>
      <circle cx="33" cy="16" r="2.6" fill="#86efac"/>
      <circle cx="15" cy="23" r="2.2" fill="#f9a8d4"/>
    `;
  } else if (pid.includes('sunshower') || pid.includes('rainbow')) {
    inner = `
      <circle cx="24" cy="24" r="19" fill="#182635" stroke="#eab308" stroke-width="1.5"/>
      <path d="M9 31 A15 15 0 0 1 39 31" fill="none" stroke="#f87171" stroke-width="2"/>
      <path d="M11.5 31 A12.5 12.5 0 0 1 36.5 31" fill="none" stroke="#facc15" stroke-width="1.8"/>
      <path d="M14 31 A10 10 0 0 1 34 31" fill="none" stroke="#38bdf8" stroke-width="1.8"/>
      <circle cx="17" cy="16" r="4.5" fill="#fde047"/>
      <path d="M22 33 L20 38 M28 32 L26 37 M33 33 L31 38" stroke="#bae6fd" stroke-width="1.5" stroke-linecap="round"/>
    `;
  } else if (pid.includes('monsoon') || pid === 'rain') {
    inner = `
      <circle cx="24" cy="24" r="19" fill="#132030" stroke="#60a5fa" stroke-width="1.5"/>
      <path d="M13 21 Q14 14 21 15 Q24 11 31 13 Q37 14 36 21 Z" fill="#64748b" stroke="#cbd5e1" stroke-width="1.1"/>
      <path d="M16 24 L12 34 M23 24 L19 34 M30 24 L26 34 M35 25 L31 34" stroke="#7dd3fc" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M 14 36.5 A 7 1.8 0 1 0 28 36.5 A 7 1.8 0 1 0 14 36.5 Z" fill="none" stroke="#bae6fd" stroke-width="1"/>
    `;
  } else if (pid.includes('thunder') || pid.includes('tempest')) {
    inner = `
      <circle cx="24" cy="24" r="19" fill="#17162b" stroke="#facc15" stroke-width="1.5"/>
      <path d="M12 19 Q14 12 21 13 Q25 9 32 12 Q38 13 37 19 Z" fill="#334155" stroke="#94a3b8" stroke-width="1.1"/>
      <path d="M 25 18 L 18 28 L 24 28 L 21 39 L 32 25 L 26 25 Z" fill="#fde047" stroke="#ca8a04" stroke-width="0.9"/>
      <path d="M14 25 L12 32 M34 24 L32 32" stroke="#60a5fa" stroke-width="1.4" stroke-linecap="round"/>
    `;
  } else if (pid.includes('autumn') || pid.includes('leaf')) {
    inner = `
      <circle cx="24" cy="24" r="19" fill="#2b1a10" stroke="#d97706" stroke-width="1.5"/>
      <path d="M9 25 Q22 17 38 23 M11 33 Q25 27 39 31" fill="none" stroke="#fbbf24" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M24 11 L27 17 L34 16 L29 22 L32 28 L24 25 L16 28 L19 22 L14 16 L21 17 Z" fill="#ea580c" stroke="#fed7aa" stroke-width="1"/>
    `;
  } else if (pid.includes('fog') || pid.includes('mist')) {
    inner = `
      <circle cx="24" cy="24" r="19" fill="#182626" stroke="#99f6e4" stroke-width="1.5"/>
      <path d="M 15 9 L 23 9 L 35 36 L 24 36 Z" fill="#fef08a" opacity="0.28"/>
      <path d="M10 21 H36 M13 26.5 H38 M9 32 H33" stroke="#cbd5e1" stroke-width="2.2" stroke-linecap="round" opacity="0.88"/>
    `;
  } else if (pid.includes('snowfall') || pid === 'snow') {
    inner = `
      <circle cx="24" cy="24" r="19" fill="#162536" stroke="#bae6fd" stroke-width="1.5"/>
      <path d="M24 10 V38 M12 17 L36 31 M36 17 L12 31" stroke="#e0f2fe" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="24" cy="24" r="3.5" fill="#38bdf8" stroke="#f0f9ff" stroke-width="1.2"/>
    `;
  } else if (pid.includes('blizzard')) {
    inner = `
      <circle cx="24" cy="24" r="19" fill="#0f1c2e" stroke="#7dd3fc" stroke-width="1.6"/>
      <path d="M8 17 C18 14 28 20 39 16 M8 24 C19 21 29 27 40 23 M9 31 C20 28 30 34 39 30" fill="none" stroke="#e0f2fe" stroke-width="2.1" stroke-linecap="round"/>
      <circle cx="17" cy="14" r="1.6" fill="#ffffff"/><circle cx="31" cy="28" r="1.8" fill="#bae6fd"/>
    `;
  } else if (pid.includes('volcanic') || pid.includes('ash')) {
    inner = `
      <circle cx="24" cy="24" r="19" fill="#24120f" stroke="#f97316" stroke-width="1.5"/>
      <path d="M 10 36 L 20 17 L 24 23 L 29 15 L 38 36 Z" fill="#3f3a3d" stroke="#ea580c" stroke-width="1.3"/>
      <path d="M20 17 L24 23 L29 15 L26 26 L21 26 Z" fill="#ef4444"/>
      <circle cx="15" cy="14" r="1.8" fill="#fb923c"/><circle cx="33" cy="13" r="1.5" fill="#fde047"/><circle cx="25" cy="10" r="1.4" fill="#f97316"/>
    `;
  } else if (pid.includes('mana_aurora') || pid.includes('spore') || pid.includes('fireflies')) {
    inner = `
      <circle cx="24" cy="24" r="19" fill="#102329" stroke="#2dd4bf" stroke-width="1.5"/>
      <path d="M10 28 C16 14 24 32 31 15 C34 10 37 18 39 14" fill="none" stroke="#5eead4" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M12 33 C19 21 26 35 35 20" fill="none" stroke="#fbbf24" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="16" cy="16" r="2.1" fill="#99f6e4"/><circle cx="28" cy="13" r="2.3" fill="#fde68a"/><circle cx="33" cy="31" r="1.9" fill="#5eead4"/>
    `;
  } else if (pid.includes('eclipse') || pid.includes('miasma')) {
    inner = `
      <circle cx="24" cy="24" r="19" fill="#220b12" stroke="#e11d48" stroke-width="1.6"/>
      <circle cx="24" cy="22" r="9.2" fill="#090406" stroke="#fb7185" stroke-width="2.2"/>
      <circle cx="24" cy="22" r="11.8" fill="none" stroke="#be123c" stroke-width="1" stroke-dasharray="3 2"/>
      <path d="M9 34 Q18 30 26 34 T39 33" fill="none" stroke="#f43f5e" stroke-width="1.8" stroke-linecap="round"/>
    `;
  } else {
    inner = `
      <circle cx="24" cy="24" r="19" fill="#261d10" stroke="#eab308" stroke-width="1.5"/>
      <circle cx="24" cy="24" r="7.5" fill="#fde047" stroke="#ca8a04" stroke-width="1.2"/>
      <path d="M24 9 V13 M24 35 V39 M9 24 H13 M35 24 H39 M13.5 13.5 L16.5 16.5 M31.5 31.5 L34.5 34.5 M34.5 13.5 L31.5 16.5 M16.5 31.5 L13.5 34.5" stroke="#fef08a" stroke-width="1.6" stroke-linecap="round"/>
    `;
  }

  return `<svg viewBox="0 0 48 48" width="${sz}" height="${sz}" class="v18-weather-crest-svg" role="img" aria-hidden="true">${inner}</svg>`;
}

function resolveCanonicalV18WeatherId(rawWeatherId = '') {
  const w = String(rawWeatherId || '').trim();
  if (V18_WEATHER_PROFILES?.[w]) return w;
  const legacyMap = {
    clear: 'clear_radiant_breeze',
    spring_blossoms: 'spring_blossom_petal_gust',
    summer_fireflies: 'isekai_mana_aurora_spore_tide',
    falling_leaves: 'autumn_amber_leaf_gale',
    rain: 'monsoon_downpour_storm',
    canyon_rain: 'monsoon_downpour_storm',
    thunderstorm: 'thunder_tempest_lightning',
    fog: 'dense_valley_spirit_fog',
    snow: 'winter_snowfall_flurry',
    blizzard: 'howling_alpine_blizzard',
    ash_embers: 'volcanic_cinder_ashfall'
  };
  return legacyMap[w] || (Array.isArray(V18_WEATHER_PROFILE_IDS) && V18_WEATHER_PROFILE_IDS[0]) || 'clear_radiant_breeze';
}

let _v13ExpansionMinimalCssInjected = false;

export function ensureV13ExpansionMinimalStyles() {
  if (_v13ExpansionMinimalCssInjected || typeof document === 'undefined' || !document.head) return;
  if (document.getElementById('v13-r2-labyrinth-ribbon-and-minimal-css')) {
    _v13ExpansionMinimalCssInjected = true;
    return;
  }
  const styleEl = document.createElement('style');
  styleEl.id = 'v13-r2-labyrinth-ribbon-and-minimal-css';
  styleEl.textContent = `
    /* ==== V13-R2 Ultra-Slim Zero-Occlusion Labyrinth Top Ribbon (top:38px, <=72px) ==== */
    .v11-labyrinth-overlay-host {
      position: absolute !important;
      top: calc(38px + var(--safe-top, 0px)) !important;
      left: 50% !important;
      transform: translateX(-50%) !important;
      width: auto !important;
      max-width: min(940px, calc(100vw - 360px)) !important;
      z-index: 34 !important;
      pointer-events: none !important;
    }
    @media (max-width: 1120px) {
      .v11-labyrinth-overlay-host {
        max-width: 94vw !important;
      }
    }

    .v11-labyrinth-top-banner.v13-slim-ribbon {
      position: relative;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: nowrap;
      max-height: 70px !important;
      min-height: 54px;
      padding: 5px 10px !important;
      background: linear-gradient(180deg, rgba(18, 21, 30, 0.94) 0%, rgba(10, 12, 18, 0.96) 100%) !important;
      border: 1.5px solid #c99b52 !important;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(248, 224, 166, 0.22) !important;
      pointer-events: auto;
      overflow: hidden;
    }

    .v11-labyrinth-top-banner.v13-slim-ribbon.is-collapsed {
      min-height: 30px !important;
      max-height: 32px !important;
      padding: 3px 10px !important;
      gap: 8px;
    }

    .v13-lab-left-cluster {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 4px;
      min-width: 0;
      flex: 0 1 auto;
    }

    .v13-lab-head-strip {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: nowrap;
      white-space: nowrap;
      line-height: 1.15;
    }

    .v13-lab-short-title {
      font-size: 12.5px;
      font-weight: 800;
      color: #f8e7c2;
      max-width: 170px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .v13-slim-ribbon .v11-floor-counter-pill,
    .v13-slim-ribbon .v11-diff-rank-pill,
    .v13-slim-ribbon .v11-room-type-badge {
      padding: 1px 6px !important;
      font-size: 10.5px !important;
      line-height: 1.25 !important;
      white-space: nowrap;
    }

    .v13-slim-ribbon .v11-room-progress {
      font-size: 10.5px !important;
      color: #cbb894;
      white-space: nowrap;
    }

    .v13-slim-ribbon .v11-lab-quick-actions {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-wrap: nowrap !important;
    }

    .v13-slim-ribbon .v11-lab-quick-actions .crpg-brass-btn {
      height: 22px !important;
      min-height: 22px !important;
      padding: 0 7px !important;
      font-size: 10.5px !important;
      line-height: 1 !important;
      gap: 4px !important;
      white-space: nowrap;
    }

    /* Inline Right-Side Compact Boss HP & Poise Module */
    .v11-sao-boss-gauge-wrap.v13-inline-boss {
      margin-top: 0 !important;
      padding-top: 0 !important;
      padding-left: 10px !important;
      border-top: none !important;
      border-left: 1px solid rgba(215, 180, 114, 0.35);
      display: flex !important;
      align-items: center !important;
      gap: 8px !important;
      min-width: 310px;
      max-width: 420px;
      flex: 1 1 340px;
    }
    .v11-sao-boss-gauge-wrap.v13-inline-boss.is-phase2-awakened {
      border-left-color: #ef4444;
    }

    .v12-boss-oil-frame.v13-boss-frame-44 {
      width: 44px !important;
      height: 44px !important;
      border-width: 1.5px !important;
      flex-shrink: 0;
    }

    .v13-inline-boss .v11-sao-boss-main {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
      flex: 1;
    }

    .v13-inline-boss .v11-sao-boss-header {
      margin-bottom: 0 !important;
      gap: 6px !important;
      line-height: 1.1;
    }

    .v13-inline-boss .v11-sao-name-cluster {
      display: flex;
      align-items: center;
      gap: 5px;
      flex-wrap: nowrap !important;
      min-width: 0;
      overflow: hidden;
    }

    .v13-inline-boss .v11-sao-boss-name {
      font-size: 12px !important;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .v13-phase2-inline-tag {
      padding: 0 5px;
      background: #991b1b;
      border: 1px solid #fde047;
      color: #fffbeb;
      font-size: 9.5px;
      font-weight: 800;
      white-space: nowrap;
    }

    .v13-inline-boss .v11-sao-tube-pip {
      width: 8px !important;
      height: 5px !important;
    }

    .v13-inline-boss .v11-sao-bars-count {
      padding: 0 5px !important;
      font-size: 10px !important;
      white-space: nowrap;
    }

    .v13-inline-boss .v11-sao-hp-bevel-outer {
      height: 13px !important;
      border-width: 1px !important;
    }

    .v13-inline-boss .v11-sao-hp-readout {
      font-size: 9.5px !important;
      padding: 0 12px 0 6px !important;
    }

    .v13-inline-poise-line {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      height: 13px;
    }
    .v13-inline-poise-line .v10-poise-compact-strip {
      flex: 1;
      margin: 0 !important;
    }
    .v13-poise-num-mini {
      font-size: 9.5px;
      color: #f6d58e;
      white-space: nowrap;
    }

    .v13-lab-collapse-toggle {
      flex-shrink: 0;
      align-self: flex-start;
      height: 22px;
      padding: 0 7px;
      background: rgba(36, 26, 16, 0.92);
      border: 1px solid rgba(208, 166, 96, 0.65);
      color: #f3d79b;
      font-family: inherit;
      font-size: 10.5px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
      transition: background 120ms ease, border-color 120ms ease;
    }
    .v13-lab-collapse-toggle:hover {
      background: #472f19;
      border-color: #fde68a;
      color: #fffbeb;
    }
    .v11-labyrinth-top-banner.is-collapsed .v13-lab-collapse-toggle {
      align-self: center;
    }

    /* ==== V13 Low-Density Breathing Whitespace for Expansion Modals ==== */
    .v11-lab-gates-grid,
    .v11-mount-grid,
    .v11-plots-grid-3x4,
    .v11-livestock-grid,
    .v11-overskills-grid,
    .v11-kingdoms-grid {
      gap: 18px !important;
    }
    .v11-lab-gate-card,
    .v11-mount-card,
    .v11-plot-card,
    .v11-livestock-card,
    .v11-overskill-card,
    .v11-kingdom-card {
      padding: 18px 20px !important;
      border: 1px solid rgba(175, 134, 74, 0.36) !important;
      box-shadow: 0 8px 22px rgba(0, 0, 0, 0.46) !important;
    }
    .v11-mount-card-top,
    .v11-livestock-top,
    .v11-lab-gate-top {
      gap: 16px !important;
    }
    .v11-mount-card-footer,
    .v11-livestock-actions,
    .v11-plot-actions,
    .v11-lab-gate-footer {
      margin-top: 14px !important;
      padding-top: 12px !important;
      border-top: 1px solid rgba(175, 134, 74, 0.22) !important;
    }
    .v13-clean-meta-pills {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 8px;
      font-size: 12px;
      color: #d6c098;
    }
    .v13-clean-stat-chip {
      padding: 3px 9px;
      background: rgba(18, 13, 8, 0.72);
      border: 1px solid rgba(182, 140, 76, 0.35);
      color: #f4dcb0;
      font-size: 11.5px;
    }
    .v13-kingdom-tier-sub {
      display: block;
      margin-top: 3px;
      font-size: 11.5px;
      color: #cbb58d;
      letter-spacing: 0.04em;
    }
    .v13-kingdom-kpi-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 14px;
      padding-top: 12px;
      border-top: 1px solid rgba(175, 134, 74, 0.22);
    }
    .v13-prosperity-section-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      margin: 22px 0 12px;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(175, 134, 74, 0.28);
    }
    .v13-prosperity-section-head h4 {
      margin: 0;
      font-size: 14.5px;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #f5deb0;
    }
    .v13-prosperity-section-head small {
      font-size: 11.5px;
      color: #c5ae87;
    }
    .v13-prosperity-cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(256px, 1fr));
      gap: 16px;
    }
    .v13-prosperity-settlement-card {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 16px 18px;
      background: linear-gradient(180deg, rgba(30, 22, 15, 0.88) 0%, rgba(20, 15, 10, 0.92) 100%);
      border: 1px solid rgba(175, 134, 74, 0.34);
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.42);
    }
    .v13-prosperity-settlement-card.is-royal-capital {
      border-color: rgba(234, 179, 8, 0.68);
      background: linear-gradient(180deg, rgba(44, 28, 14, 0.92) 0%, rgba(24, 16, 10, 0.95) 100%);
    }
    .v13-psc-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
    }
    .v13-psc-title-col strong {
      display: block;
      font-size: 14px;
      color: #f8e7c2;
      letter-spacing: 0.04em;
    }
    .v13-psc-scale-tag {
      display: inline-block;
      margin-top: 4px;
      font-size: 11px;
      color: #d6be93;
    }
    .v13-prosperity-settlement-card.is-royal-capital .v13-psc-scale-tag {
      color: #fde047;
      font-weight: 700;
    }
    .v13-psc-metrics-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding-top: 10px;
      border-top: 1px solid rgba(175, 134, 74, 0.2);
      font-size: 12px;
      color: #e2cda7;
    }
    .v13-psc-bar-wrap {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .v13-tour-capsule-strip {
      display: flex;
      align-items: center;
      flex-wrap: nowrap;
      overflow-x: auto;
      scrollbar-width: none;
      gap: 8px;
      margin-bottom: 18px;
      padding: 8px 12px;
      background: rgba(24, 17, 11, 0.82);
      border: 1px solid rgba(182, 140, 76, 0.42);
    }
    .v13-tour-capsule-strip::-webkit-scrollbar {
      display: none;
    }
    .v13-tour-kicker {
      flex-shrink: 0;
      font-size: 11.5px;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: #fde68a;
      white-space: nowrap;
    }
    .v13-tour-capsule-btn {
      appearance: none;
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 10px;
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 700;
      color: #f5e6c4;
      background: rgba(38, 27, 17, 0.92);
      border: 1px solid rgba(182, 140, 76, 0.48);
      border-radius: 999px;
      white-space: nowrap;
      cursor: pointer;
      transition: transform 120ms ease, border-color 120ms ease;
    }
    .v13-tour-capsule-btn:hover {
      transform: translateY(-1px);
      border-color: #fde047;
      color: #fffbeb;
    }
    .v13-tour-capsule-btn.is-guild {
      background: rgba(23, 37, 84, 0.92);
      border-color: #fbbf24;
      color: #fef08a;
    }
    .v13-tour-capsule-btn.is-boss {
      background: rgba(59, 10, 10, 0.92);
      border-color: #f87171;
      color: #fde68a;
    }
    .v13-tour-capsule-btn.is-sky {
      background: rgba(12, 45, 72, 0.92);
      border-color: #38bdf8;
      color: #e0f2fe;
    }
    .v13-landmark-triad-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 16px;
      margin-top: 18px;
    }
    .v13-landmark-triad-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 12px;
      padding: 16px 18px;
      background: linear-gradient(180deg, rgba(28, 21, 14, 0.9) 0%, rgba(18, 13, 9, 0.94) 100%);
      border: 1px solid rgba(182, 140, 76, 0.36);
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.42);
    }
    .v13-ltc-head {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .v13-ltc-head strong {
      display: block;
      font-size: 14px;
      color: #f8e7c2;
    }
    .v13-ltc-head small {
      display: block;
      margin-top: 2px;
      font-size: 11.5px;
      color: #cbb58d;
    }
    .v13-ltc-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding-top: 10px;
      border-top: 1px solid rgba(175, 134, 74, 0.2);
    }
    .v13-sky-islands-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(272px, 1fr));
      gap: 18px;
    }
    .v13-sky-island-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 14px;
      padding: 18px 20px;
      background: linear-gradient(180deg, rgba(16, 30, 46, 0.9) 0%, rgba(11, 20, 32, 0.94) 100%);
      border: 1px solid rgba(96, 165, 250, 0.36);
      box-shadow: 0 8px 22px rgba(0, 0, 0, 0.48);
    }
    .v13-sky-island-card.is-pantheon-main {
      border-color: rgba(250, 204, 21, 0.72);
      background: linear-gradient(180deg, rgba(22, 42, 64, 0.94) 0%, rgba(14, 24, 38, 0.96) 100%);
    }
    .v13-sic-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
    }
    .v13-sic-title-group {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .v13-sic-title-group strong {
      display: block;
      font-size: 14px;
      color: #f0f9ff;
    }
    .v13-sic-title-group small {
      display: block;
      margin-top: 3px;
      font-size: 11.5px;
      color: #bae6fd;
    }
    .v13-sic-state-pill {
      flex-shrink: 0;
      padding: 2px 8px;
      font-size: 11px;
      font-weight: 700;
      color: #e0f2fe;
      background: rgba(14, 116, 144, 0.32);
      border: 1px solid rgba(56, 189, 248, 0.45);
    }
    .v13-sic-state-pill.is-lit {
      color: #fef08a;
      background: rgba(161, 98, 7, 0.36);
      border-color: #fde047;
    }
    .v13-sic-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding-top: 12px;
      border-top: 1px solid rgba(148, 163, 184, 0.22);
    }
    .v15-pack-companion-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 14px;
      margin-bottom: 18px;
      padding: 14px 18px;
      background: linear-gradient(180deg, rgba(42, 31, 19, 0.94) 0%, rgba(25, 18, 11, 0.96) 100%);
      border: 1.5px solid rgba(217, 164, 78, 0.58);
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.44);
    }
    .v15-pack-companion-banner.is-pack-active {
      border-color: #fde047;
      background: linear-gradient(180deg, rgba(54, 39, 18, 0.95) 0%, rgba(28, 20, 11, 0.97) 100%);
    }
    .v15-pack-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 240px;
      flex: 1;
    }
    .v15-pack-info strong {
      font-size: 14px;
      color: #fef08a;
      letter-spacing: 0.04em;
    }
    .v15-pack-info small {
      font-size: 12px;
      color: #dfd0b0;
      line-height: 1.45;
    }
    .v15-pack-btn-group {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    .v15-mount-utility-headline {
      margin-top: 7px;
      padding: 5px 9px;
      background: rgba(24, 17, 10, 0.82);
      border-left: 2.5px solid #eab308;
      color: #fde68a;
      font-size: 12px;
      font-weight: 700;
      line-height: 1.4;
    }
    .v15-mount-road-desc {
      margin: 6px 0 0;
      font-size: 11.5px;
      color: #cbb896;
      line-height: 1.45;
    }
    .v12-mount-oil-frame img,
    .v12-mount-oil-frame svg.v16-mount-beast-bust-svg {
      width: 100% !important;
      height: 100% !important;
      display: block;
      object-fit: cover;
    }
    .v11-mount-card-footer {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    .v15-pack-btn-group {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    .v16-neutral-alliances-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(335px, 1fr));
      gap: 12px;
      margin: 10px 0 18px;
    }
    .v16-neutral-alliance-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 9px;
      padding: 13px 14px;
      background: linear-gradient(180deg, #231a12 0%, #17110b 100%);
      border: 1px solid rgba(190, 148, 82, 0.48);
      border-top: 3px solid var(--neutral-card-accent, #c29352);
      border-radius: 6px;
      box-shadow: inset 0 1px 0 rgba(248, 222, 170, 0.12), 0 8px 18px rgba(0, 0, 0, 0.52);
    }
    .v16-nac-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
    }
    .v16-nac-title-wrap strong {
      display: block;
      font-size: 14.5px;
      color: #f6e7c8;
      letter-spacing: 0.03em;
    }
    .v16-nac-landform-sub {
      display: block;
      margin-top: 2px;
      font-size: 11.5px;
      color: #ccb48c;
    }
    .v16-nac-rep-pill {
      flex-shrink: 0;
      padding: 2px 8px;
      background: rgba(186, 145, 78, 0.18);
      border: 1px solid rgba(212, 170, 100, 0.52);
      border-radius: 999px;
      font-size: 11px;
      font-weight: 800;
      color: #f3d79e;
      white-space: nowrap;
    }
    .v16-nac-detail-list {
      display: flex;
      flex-direction: column;
      gap: 5px;
      font-size: 11.8px;
      line-height: 1.42;
      color: #dfd0b5;
    }
    .v16-nac-detail-row span {
      color: #caa974;
      font-weight: 700;
    }
    .v16-nac-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 7px;
      border-top: 1px solid rgba(186, 145, 78, 0.22);
    }
    .v17-diplomacy-kpi-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      padding: 12px 16px;
      margin-bottom: 14px;
      background: linear-gradient(180deg, rgba(40, 29, 17, 0.95) 0%, rgba(24, 17, 10, 0.97) 100%);
      border: 1.5px solid rgba(212, 168, 84, 0.56);
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.46);
    }
    .v17-dkb-chips {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    .v17-treaty-doctrine-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(248px, 1fr));
      gap: 12px;
      margin-bottom: 14px;
    }
    .v17-treaty-doctrine-card {
      padding: 11px 14px;
      background: linear-gradient(180deg, rgba(31, 23, 15, 0.94) 0%, rgba(20, 14, 9, 0.96) 100%);
      border: 1px solid rgba(196, 154, 84, 0.44);
      border-left: 3px solid #d4a656;
    }
    .v17-treaty-doctrine-card strong {
      display: block;
      font-size: 13.5px;
      color: #fde68a;
      margin-bottom: 4px;
    }
    .v17-treaty-doctrine-card p {
      margin: 0;
      font-size: 11.5px;
      line-height: 1.44;
      color: #dfd0b2;
    }
    .v17-bloc-filter-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      margin: 12px 0 14px;
    }
    .v17-bloc-btn-group {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 7px;
    }
    .v17-bloc-filter-btn {
      appearance: none;
      padding: 5px 12px;
      font-family: inherit;
      font-size: 12px;
      font-weight: 700;
      color: #e9d7b3;
      background: rgba(34, 24, 15, 0.92);
      border: 1px solid rgba(182, 140, 76, 0.45);
      border-radius: 3px;
      cursor: pointer;
    }
    .v17-bloc-filter-btn.is-active {
      background: #6e1c1a;
      color: #fef08a;
      border-color: #eab308;
    }
    .v17-fifteen-powers-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(338px, 1fr));
      gap: 14px;
      margin-bottom: 20px;
    }
    .v17-power-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 10px;
      padding: 14px 15px;
      background: linear-gradient(180deg, rgba(33, 24, 16, 0.95) 0%, rgba(20, 14, 10, 0.98) 100%);
      border: 1px solid rgba(188, 146, 82, 0.44);
      border-top: 3.5px solid var(--power-banner-hex, #d4a84f);
      box-shadow: 0 7px 18px rgba(0, 0, 0, 0.5);
    }
    .v17-power-card.is-hostile-bloc {
      background: linear-gradient(180deg, rgba(38, 17, 18, 0.96) 0%, rgba(20, 10, 12, 0.98) 100%);
      border-color: rgba(184, 84, 66, 0.52);
    }
    .v17-pc-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
    }
    .v17-pc-title strong {
      display: block;
      font-size: 14.5px;
      color: #f8e8c6;
    }
    .v17-pc-title small {
      display: block;
      margin-top: 2px;
      font-size: 11.3px;
      color: #cbb58e;
    }
    .v17-pc-bloc-tag {
      flex-shrink: 0;
      padding: 2px 8px;
      font-size: 11px;
      font-weight: 800;
      color: #fde68a;
      background: rgba(180, 134, 62, 0.22);
      border: 1px solid rgba(218, 172, 92, 0.52);
      border-radius: 3px;
      white-space: nowrap;
    }
    .v17-power-card.is-hostile-bloc .v17-pc-bloc-tag {
      color: #fecaca;
      background: rgba(136, 32, 28, 0.38);
      border-color: rgba(220, 96, 82, 0.6);
    }
    .v17-pc-gauges {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      font-size: 11.3px;
      color: #e4d2b0;
    }
    .v17-gauge-item {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .v17-gauge-track {
      height: 5px;
      background: rgba(15, 10, 6, 0.85);
      border: 1px solid rgba(175, 134, 74, 0.3);
      overflow: hidden;
    }
    .v17-gauge-fill.is-prosperity {
      height: 100%;
      background: linear-gradient(90deg, #ca8a04, #fde047);
    }
    .v17-gauge-fill.is-corruption {
      height: 100%;
      background: linear-gradient(90deg, #7f1d1d, #ef4444);
    }
    .v17-treaty-btn-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .v17-treaty-btn {
      appearance: none;
      flex: 1 1 96px;
      padding: 5px 8px;
      font-family: inherit;
      font-size: 11.3px;
      font-weight: 700;
      color: #f5e6c4;
      background: rgba(46, 33, 20, 0.95);
      border: 1px solid rgba(198, 155, 86, 0.55);
      border-radius: 3px;
      cursor: pointer;
      text-align: center;
    }
    .v17-treaty-btn:hover {
      border-color: #fde047;
      background: rgba(68, 48, 26, 0.96);
    }
    .v17-treaty-btn.is-signed {
      background: linear-gradient(180deg, rgba(22, 68, 46, 0.95) 0%, rgba(14, 44, 30, 0.96) 100%);
      border-color: #6ee7b7;
      color: #ecfdf5;
    }
    .v17-heirloom-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 7px 10px;
      background: rgba(18, 13, 8, 0.86);
      border: 1px solid rgba(212, 168, 84, 0.38);
      border-radius: 3px;
      font-size: 11.4px;
    }
    .v17-heirloom-copy strong {
      display: block;
      color: #fde68a;
      font-size: 12px;
    }
    .v17-heirloom-copy small {
      display: block;
      color: #cbb692;
      font-size: 10.9px;
      margin-top: 1px;
    }
    .v17-pc-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 6px;
      padding-top: 7px;
      border-top: 1px solid rgba(186, 145, 78, 0.22);
    }
    .v17-bedrock-hub {
      padding: 15px 18px;
      margin-bottom: 18px;
      background: linear-gradient(180deg, rgba(36, 26, 16, 0.96) 0%, rgba(21, 15, 10, 0.98) 100%);
      border: 1.5px solid rgba(224, 178, 88, 0.58);
      box-shadow: 0 8px 22px rgba(0, 0, 0, 0.5);
    }
    .v17-bedrock-tier-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(236px, 1fr));
      gap: 12px;
      margin: 12px 0;
    }
    .v17-bedrock-tier-card {
      padding: 12px 14px;
      background: rgba(24, 18, 12, 0.94);
      border: 1px solid rgba(182, 140, 76, 0.42);
      cursor: pointer;
      text-align: left;
      color: #efe0c2;
      font-family: inherit;
    }
    .v17-bedrock-tier-card.is-active {
      border-color: #fde047;
      background: linear-gradient(180deg, rgba(58, 38, 16, 0.96) 0%, rgba(30, 20, 10, 0.98) 100%);
      box-shadow: inset 0 0 0 1px rgba(253, 224, 71, 0.35);
    }
    .v17-bedrock-tier-card strong {
      display: block;
      font-size: 13.5px;
      color: #fef08a;
      margin-bottom: 4px;
    }
    .v17-bedrock-tier-card p {
      margin: 0;
      font-size: 11.4px;
      line-height: 1.42;
      color: #d8c6a4;
    }
    .v17-bedrock-sim-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      padding: 10px 12px;
      background: rgba(17, 12, 8, 0.9);
      border: 1px solid rgba(196, 154, 84, 0.38);
    }
    .v17-weapon-family-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 10px;
    }
    .v17-wf-pill {
      appearance: none;
      padding: 4px 9px;
      font-family: inherit;
      font-size: 11.2px;
      font-weight: 700;
      color: #e6d4b1;
      background: rgba(34, 25, 16, 0.94);
      border: 1px solid rgba(176, 136, 74, 0.44);
      border-radius: 3px;
      cursor: pointer;
    }
    .v17-wf-pill.is-active {
      background: #6e1c1a;
      border-color: #fde047;
      color: #fef08a;
    }
    .v17-legendary-sets-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 14px;
    }
    .v17-set-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 10px;
      padding: 14px 16px;
      background: linear-gradient(180deg, rgba(31, 23, 15, 0.95) 0%, rgba(19, 14, 9, 0.98) 100%);
      border: 1px solid rgba(182, 140, 76, 0.42);
      box-shadow: 0 7px 18px rgba(0, 0, 0, 0.48);
    }
    .v17-set-card.is-4pc-awakened {
      border-color: #fde047;
      background: linear-gradient(180deg, rgba(48, 33, 15, 0.96) 0%, rgba(24, 17, 10, 0.98) 100%);
    }
    .v17-set-pieces-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
    }
    .v17-set-piece-chip {
      padding: 2px 7px;
      font-size: 11px;
      color: #dfd0b2;
      background: rgba(18, 13, 8, 0.85);
      border: 1px solid rgba(175, 134, 74, 0.34);
      border-radius: 2px;
    }
    .v17-set-piece-chip.is-equipped {
      color: #fef08a;
      border-color: #eab308;
      background: rgba(92, 62, 18, 0.45);
    }
    .v17-set-bonus-tier {
      padding: 7px 10px;
      font-size: 11.5px;
      line-height: 1.42;
      color: #cbb896;
      background: rgba(16, 12, 8, 0.82);
      border-left: 3px solid rgba(148, 120, 82, 0.45);
    }
    .v17-set-bonus-tier.is-lit {
      color: #ecfdf5;
      background: rgba(16, 52, 36, 0.55);
      border-left-color: #34d399;
    }
    .v17-set-bonus-tier.is-epic-4pc {
      color: #fef9c3;
      background: rgba(78, 46, 12, 0.62);
      border-left-color: #fde047;
    }

    /* ==== V18 R3-06 Interconnected Saga Tapestry & 6-Strata / 12-Weather Almanac (Zero-Blur 60FPS Safe) ==== */
    .v18-tapestry-kpi-ribbon {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 6px;
      padding: 6px 12px;
      margin-bottom: 8px;
      background: linear-gradient(180deg, rgba(38, 27, 16, 0.96) 0%, rgba(22, 15, 9, 0.98) 100%);
      border: 1px solid rgba(214, 170, 88, 0.52);
    }
    .v18-tapestry-layout {
      display: grid;
      grid-template-columns: 252px minmax(0, 1fr);
      gap: 12px;
      align-items: start;
    }
    @media (max-width: 1060px) {
      .v18-tapestry-layout {
        grid-template-columns: 1fr;
      }
    }
    .v18-saga-thread-sidebar {
      display: flex;
      flex-direction: column;
      gap: 6px;
      max-height: 680px;
      overflow-y: auto;
      padding-right: 4px;
    }
    .v18-saga-thread-btn {
      appearance: none;
      display: flex;
      flex-direction: column;
      gap: 4px;
      width: 100%;
      padding: 9px 11px;
      text-align: left;
      font-family: inherit;
      color: #ead9b9;
      background: rgba(26, 19, 12, 0.94);
      border: 1px solid rgba(176, 136, 72, 0.38);
      border-radius: 3px;
      cursor: pointer;
    }
    .v18-saga-thread-btn:hover {
      border-color: #eab308;
      background: rgba(44, 31, 18, 0.96);
    }
    .v18-saga-thread-btn.is-active {
      border-color: #fde047;
      background: linear-gradient(180deg, rgba(66, 42, 18, 0.96) 0%, rgba(34, 22, 10, 0.98) 100%);
      box-shadow: inset 0 0 0 1px rgba(253, 224, 71, 0.32);
    }
    .v18-saga-thread-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 11px;
      color: #d6be92;
    }
    .v18-saga-thread-btn strong {
      font-size: 12.6px;
      line-height: 1.32;
      color: #fef3c7;
    }
    .v18-saga-svg-stage {
      padding: 8px 12px;
      background: linear-gradient(180deg, rgba(29, 20, 12, 0.97) 0%, rgba(17, 12, 7, 0.99) 100%);
      border: 1.5px solid rgba(212, 168, 84, 0.56);
      box-shadow: 0 8px 22px rgba(0, 0, 0, 0.56);
    }
    .v18-saga-tapestry-svg {
      display: block;
      width: 100%;
      height: auto;
      max-height: 244px;
      user-select: none;
    }
    .v18-saga-svg-node {
      cursor: pointer;
    }
    .v18-saga-detail-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.16fr) minmax(0, 1fr);
      gap: 11px;
      margin-top: 8px;
      align-items: start;
    }
    .v18-breadcrumb-compass-card {
      padding: 8px 11px;
      margin-bottom: 8px;
      background: linear-gradient(180deg, rgba(22, 39, 32, 0.96) 0%, rgba(28, 20, 12, 0.98) 100%);
      border: 1.5px solid rgba(52, 211, 153, 0.62);
      box-shadow: inset 0 0 0 1px rgba(251, 191, 36, 0.22);
      border-radius: 3px;
    }
    .v18-breadcrumb-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 6px;
      padding-bottom: 5px;
      margin-bottom: 5px;
      border-bottom: 1px solid rgba(212, 168, 84, 0.34);
    }
    .v18-breadcrumb-kv-list {
      display: flex;
      flex-direction: column;
      gap: 3px;
      font-size: 11.4px;
      line-height: 1.38;
      color: #efe3c8;
      word-break: break-word;
    }
    .v18-breadcrumb-actions {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 7px;
      margin-top: 7px;
      padding-top: 6px;
      border-top: 1px dashed rgba(212, 168, 84, 0.34);
    }
    .v18-cast-avatar-row {
      display: flex;
      align-items: flex-start;
      gap: 9px;
    }
    .v18-cast-avatar-frame {
      flex-shrink: 0;
      width: 38px;
      height: 38px;
      border: 1px solid #d4a853;
      border-radius: 4px;
      overflow: hidden;
      background: #17110b;
    }
    .v18-cast-avatar-frame svg {
      display: block;
      width: 100%;
      height: 100%;
    }
    .v18-house-archetype-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin-top: 6px;
    }
    .v18-house-mini-chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 7px;
      font-size: 10.8px;
      color: #f6e7c6;
      background: rgba(29, 21, 13, 0.94);
      border: 1px solid rgba(212, 168, 84, 0.44);
      border-radius: 3px;
    }
    .v18-house-mini-chip.is-current-floor {
      border-color: #34d399;
      background: rgba(16, 46, 36, 0.94);
      color: #ecfdf5;
    }
    @media (max-width: 980px) {
      .v18-saga-detail-grid {
        grid-template-columns: 1fr;
      }
    }
    .v18-parchment-box {
      padding: 9px 12px;
      background: linear-gradient(180deg, rgba(32, 23, 15, 0.96) 0%, rgba(18, 13, 9, 0.98) 100%);
      border: 1px solid rgba(190, 148, 80, 0.45);
    }
    .v18-echo-callout {
      padding: 6px 10px;
      margin: 5px 0;
      font-size: 11.5px;
      line-height: 1.42;
      background: rgba(18, 46, 34, 0.62);
      border-left: 3px solid #34d399;
      color: #ecfdf5;
    }
    .v18-echo-callout.is-reverse-echo {
      background: rgba(74, 28, 20, 0.72);
      border-left-color: #fbbf24;
      color: #fef3c7;
    }
    .v18-echo-callout.is-unvisited-clue {
      background: rgba(38, 29, 18, 0.88);
      border-left-color: #d97706;
      color: #fde68a;
    }
    .v18-cast-mini-list {
      display: flex;
      flex-direction: column;
      gap: 7px;
      margin-top: 8px;
    }
    .v18-cast-mini-card {
      padding: 8px 10px;
      background: rgba(17, 12, 8, 0.88);
      border: 1px solid rgba(176, 136, 74, 0.36);
      font-size: 11.4px;
      line-height: 1.42;
      color: #dfd0b2;
    }
    .v18-cast-mini-card strong {
      color: #fde68a;
      font-size: 12.2px;
    }

    /* ==== V18 Split View: 6-Layer Dungeon Meshi Cross-Section & 12-Weather Celestial Instrument ==== */
    .v18-almanac-split-grid {
      display: grid;
      grid-template-columns: 1.06fr 1fr;
      gap: 16px;
      align-items: start;
    }
    @media (max-width: 1100px) {
      .v18-almanac-split-grid {
        grid-template-columns: 1fr;
      }
    }
    .v18-almanac-half-panel {
      padding: 14px 16px;
      background: linear-gradient(180deg, rgba(31, 22, 14, 0.97) 0%, rgba(17, 12, 8, 0.99) 100%);
      border: 1.5px solid rgba(206, 162, 82, 0.54);
      box-shadow: 0 8px 22px rgba(0, 0, 0, 0.52);
    }
    .v18-strata-cross-section-svg {
      display: block;
      width: 100%;
      height: auto;
      max-height: 505px;
      margin: 8px 0 10px;
      border: 1.5px solid rgba(212, 168, 84, 0.56);
      background: #100c09;
    }
    .v18-stratum-band {
      cursor: pointer;
    }
    .v18-weather-twelve-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 7px;
      margin: 10px 0 12px;
    }
    @media (max-width: 640px) {
      .v18-weather-twelve-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    .v18-weather-card-btn {
      appearance: none;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 7px 9px;
      font-family: inherit;
      text-align: left;
      color: #ead9b9;
      background: rgba(23, 17, 11, 0.94);
      border: 1px solid rgba(174, 134, 72, 0.38);
      border-radius: 3px;
      cursor: pointer;
    }
    .v18-weather-card-btn:hover {
      border-color: #eab308;
      background: rgba(42, 30, 17, 0.96);
    }
    .v18-weather-card-btn.is-active {
      border-color: #fde047;
      background: linear-gradient(180deg, rgba(62, 41, 17, 0.96) 0%, rgba(30, 20, 10, 0.98) 100%);
      box-shadow: inset 0 0 0 1px rgba(253, 224, 71, 0.32);
    }
    .v18-weather-card-btn strong {
      display: block;
      font-size: 11.8px;
      color: #fef3c7;
    }
    .v18-weather-card-btn small {
      display: block;
      font-size: 10.2px;
      color: #cbb692;
    }
    .v18-law-gauge-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
      margin: 10px 0;
    }
    .v18-forecast-strip {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 5px;
      margin-top: 8px;
    }
    .v18-forecast-slot {
      appearance: none;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3px;
      padding: 6px 4px;
      font-family: inherit;
      color: #e6d5b5;
      background: rgba(18, 13, 8, 0.9);
      border: 1px solid rgba(172, 132, 70, 0.35);
      border-radius: 3px;
      cursor: pointer;
      font-size: 10.4px;
    }
    .v18-forecast-slot:hover {
      border-color: #fde047;
    }
    .v18-core-inlay-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
      gap: 8px;
      margin-top: 10px;
    }
    .v18-core-socket-btn {
      appearance: none;
      display: flex;
      flex-direction: column;
      gap: 3px;
      padding: 8px 10px;
      text-align: left;
      font-family: inherit;
      color: #ead9b9;
      background: rgba(22, 16, 10, 0.94);
      border: 1px solid rgba(176, 136, 74, 0.4);
      border-radius: 3px;
      cursor: pointer;
    }
    .v18-core-socket-btn.is-active {
      border-color: #38bdf8;
      background: linear-gradient(180deg, rgba(19, 46, 62, 0.95) 0%, rgba(12, 28, 38, 0.98) 100%);
      box-shadow: inset 0 0 0 1px rgba(125, 211, 252, 0.35);
    }
    .v18-core-socket-btn strong {
      font-size: 11.8px;
      color: #fef08a;
    }
    .v18-core-socket-btn small {
      font-size: 10.7px;
      color: #cbd5e1;
      line-height: 1.35;
    }

    /* ==== V19 R3-05 Low-Density Progressive Disclosure & 3D Voxel Icons (Zero-Blur 60FPS Safe) ==== */
    .voxel-iso-icon {
      display: inline-block;
      vertical-align: middle;
      object-fit: contain;
      flex-shrink: 0;
      image-rendering: -webkit-optimize-contrast;
      image-rendering: crisp-edges;
    }
    .v19-slim-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 12px 15px;
      background: linear-gradient(180deg, rgba(30, 22, 14, 0.96) 0%, rgba(18, 13, 8, 0.98) 100%);
      border: 1px solid rgba(196, 152, 82, 0.44);
      border-radius: 4px;
    }
    .v19-slim-card-main {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
      flex: 1;
    }
    .v19-voxel-badge-box {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 4px;
      background: rgba(15, 11, 7, 0.92);
      border: 1px solid rgba(212, 168, 84, 0.48);
      border-radius: 4px;
      flex-shrink: 0;
    }
    .v19-slim-title-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 3px;
    }
    .v19-slim-title-row strong {
      font-size: 13.6px;
      color: #fef3c7;
    }
    .v19-progress-tag {
      display: inline-flex;
      align-items: center;
      padding: 1px 8px;
      font-size: 11px;
      font-weight: 700;
      color: #fde68a;
      background: rgba(58, 38, 16, 0.94);
      border: 1px solid rgba(234, 179, 8, 0.52);
      border-radius: 3px;
      white-space: nowrap;
    }
    .v19-slim-digest {
      margin: 0;
      font-size: 12px;
      line-height: 1.42;
      color: #dfd0b3;
    }
    .v19-reading-drawer {
      margin: 10px 0 12px;
      padding: 14px 18px;
      background: linear-gradient(180deg, rgba(39, 28, 17, 0.98) 0%, rgba(21, 15, 9, 0.99) 100%);
      border: 1.5px solid #eab308;
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.68);
      border-radius: 4px;
    }
    .v19-reading-drawer-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding-bottom: 8px;
      margin-bottom: 8px;
      border-bottom: 1px solid rgba(212, 168, 84, 0.36);
    }
    .v19-reading-drawer-body p {
      margin: 6px 0;
      font-size: 12.4px;
      line-height: 1.58;
      color: #f3e6cb;
    }
    .v19-premises-furn-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(156px, 1fr));
      gap: 10px;
      margin-top: 10px;
    }
    .v19-furn-tile-btn {
      appearance: none;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      padding: 10px 8px;
      font-family: inherit;
      text-align: center;
      color: #efe2c6;
      background: rgba(23, 17, 11, 0.95);
      border: 1px solid rgba(182, 140, 76, 0.42);
      border-radius: 4px;
      cursor: pointer;
    }
    .v19-furn-tile-btn:hover,
    .v19-furn-tile-btn.is-selected {
      border-color: #fde047;
      background: rgba(52, 35, 16, 0.96);
    }
    .v19-furn-tile-btn strong {
      font-size: 12px;
      color: #fef3c7;
      line-height: 1.3;
    }
    .v19-furn-tile-btn small {
      font-size: 10.8px;
      color: #cbb692;
    }
    .v19-staff-roles-grid,
    .v19-shelves-merch-grid,
    .v19-companion-pets-grid,
    .v19-harbor-vessels-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(286px, 1fr));
      gap: 14px;
      margin-top: 10px;
    }
    .v19-clean-panel-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 10px;
      padding: 14px 16px;
      background: linear-gradient(180deg, rgba(30, 22, 14, 0.96) 0%, rgba(17, 12, 8, 0.98) 100%);
      border: 1px solid rgba(190, 148, 80, 0.44);
      border-radius: 4px;
    }
    .v19-neighbor-quote {
      margin: 4px 0 0;
      padding: 6px 10px;
      font-size: 11.6px;
      line-height: 1.44;
      color: #fde68a;
      background: rgba(42, 29, 16, 0.88);
      border-left: 2.5px solid #eab308;
    }
    .v19-seafaring-compass-hud {
      position: fixed;
      top: calc(42px + var(--safe-top, 0px));
      left: 50%;
      transform: translateX(-50%);
      z-index: 36;
      pointer-events: none;
    }
    .v19-seafaring-compass-capsule {
      pointer-events: auto;
      display: inline-flex;
      align-items: center;
      gap: 12px;
      padding: 6px 14px;
      min-height: 38px;
      max-height: 46px;
      background: linear-gradient(180deg, rgba(16, 26, 36, 0.95) 0%, rgba(10, 17, 25, 0.97) 100%);
      border: 1.5px solid #d4a853;
      border-radius: 22px;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.68);
      color: #f8fafc;
      font-size: 12px;
      white-space: nowrap;
    }
    .v19-wind-arrow-disc {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #0f172a;
      border: 1px solid #eab308;
      color: #fde047;
      font-weight: 800;
      font-size: 13px;
    }
    .v19-sail-trim-pill {
      padding: 2px 8px;
      border-radius: 10px;
      font-weight: 700;
      font-size: 11.5px;
      background: rgba(20, 83, 45, 0.92);
      border: 1px solid #34d399;
      color: #ecfdf5;
    }
    .v19-sail-trim-pill.is-crosswind {
      background: rgba(30, 58, 138, 0.92);
      border-color: #60a5fa;
      color: #eff6ff;
    }
    .v19-sail-trim-pill.is-headwind {
      background: rgba(124, 45, 18, 0.92);
      border-color: #fb923c;
      color: #fff7ed;
    }
    .v10-modal-overlay,
    .v10-fullscreen-modal,
    #crpg-ui-layer .v10-fullscreen-modal,
    #crpg-ui-layer .v19-boutique-dye-modal {
      background: rgba(14, 11, 9, 0.22);
    }
    .v19-bardic-playbar-hud {
      position: fixed;
      left: 50%;
      bottom: calc(16px + var(--safe-bottom, 0px));
      transform: translateX(-50%);
      width: min(1248px, calc(100vw - 24px));
      z-index: 38;
      pointer-events: none;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
    }
    .v19-bardic-lyric-strip {
      pointer-events: auto;
      display: inline-flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      padding: 4px 14px;
      background: linear-gradient(180deg, rgba(31, 21, 13, 0.97) 0%, rgba(18, 12, 7, 0.99) 100%);
      border: 1.5px solid #d4a853;
      border-radius: 18px;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.72);
      color: #fef3c7;
      font-size: 11.8px;
    }
    .v19-bardic-lyric-line {
      color: #fde68a;
      font-weight: 600;
      letter-spacing: 0.02em;
    }
    .v19-bardic-playbar-shell {
      pointer-events: auto;
      width: 100%;
      max-height: 148px;
      box-sizing: border-box;
      display: grid;
      grid-template-columns: minmax(248px, 1.08fr) minmax(376px, 1.72fr) minmax(248px, 1.08fr);
      align-items: center;
      gap: 8px;
      padding: 6px 10px;
      background: linear-gradient(180deg, rgba(29, 20, 12, 0.98) 0%, rgba(14, 9, 5, 0.99) 100%);
      border: 1.5px solid #c89b3c;
      border-radius: 6px;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.78);
      color: #f3e6cb;
    }
    @media (max-width: 1040px) {
      .v19-bardic-playbar-shell {
        grid-template-columns: 1fr;
        max-height: none;
      }
    }
    .v19-bardic-inst-strip {
      display: grid;
      grid-template-columns: repeat(6, minmax(38px, 1fr));
      gap: 4px;
      align-content: center;
      min-width: 0;
    }
    .v19-bardic-inst-btn {
      appearance: none;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1px;
      padding: 2px 2px;
      min-width: 0;
      background: rgba(24, 17, 11, 0.96);
      border: 1px solid rgba(190, 148, 80, 0.42);
      border-radius: 4px;
      color: #e7d5b4;
      font-family: inherit;
      font-size: 9.6px;
      line-height: 1.05;
      cursor: pointer;
    }
    .v19-bardic-inst-btn img {
      width: 32px;
      height: 32px;
    }
    .v19-bardic-inst-btn.is-active,
    .v19-bardic-inst-btn:hover {
      background: rgba(62, 41, 17, 0.98);
      border-color: #fde047;
      color: #fef9c3;
    }
    .v19-bardic-keybed {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 3px;
      padding: 1px 6px;
      min-width: 0;
      border-left: 1px solid rgba(190, 148, 80, 0.28);
      border-right: 1px solid rgba(190, 148, 80, 0.28);
    }
    .v19-bardic-octave-row {
      display: grid;
      grid-template-columns: 36px repeat(7, minmax(32px, 1fr));
      align-items: center;
      gap: 3px;
    }
    .v19-octave-tag {
      font-size: 10px;
      color: #d6be92;
      font-weight: 700;
      text-align: right;
      padding-right: 3px;
      white-space: nowrap;
    }
    .v19-scale-key-btn {
      appearance: none;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 2px 2px;
      min-height: 24px;
      background: linear-gradient(180deg, rgba(44, 31, 19, 0.96) 0%, rgba(23, 16, 10, 0.98) 100%);
      border: 1px solid rgba(202, 158, 82, 0.5);
      border-radius: 3px;
      color: #fef3c7;
      font-family: inherit;
      cursor: pointer;
    }
    .v19-scale-key-btn strong {
      font-size: 10.5px;
      line-height: 1.02;
      color: #fde68a;
    }
    .v19-scale-key-btn small {
      font-size: 9px;
      line-height: 1.02;
      color: #cbb58d;
    }
    .v19-scale-key-btn:hover,
    .v19-scale-key-btn.is-rippling {
      background: linear-gradient(180deg, rgba(161, 98, 7, 0.98) 0%, rgba(92, 53, 10, 0.98) 100%);
      border-color: #fef08a;
      box-shadow: 0 0 0 1px #fde047 inset;
    }
    .v19-bardic-chord-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 3px;
      padding-top: 1px;
    }
    .v19-chord-pick-btn {
      appearance: none;
      flex: 1;
      padding: 2px 4px;
      min-height: 22px;
      background: rgba(34, 24, 14, 0.96);
      border: 1px solid rgba(186, 145, 78, 0.48);
      border-radius: 3px;
      color: #fde68a;
      font-family: inherit;
      font-size: 10.5px;
      font-weight: 700;
      cursor: pointer;
    }
    .v19-chord-pick-btn:hover,
    .v19-chord-pick-btn.is-rippling {
      background: rgba(120, 68, 14, 0.98);
      border-color: #fef08a;
    }
    .v19-bardic-jukebox-col {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 4px;
      min-width: 0;
    }
    .v19-bardic-cat-chips {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 4px;
    }
    .v19-bardic-cat-chip {
      appearance: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 2px;
      padding: 2px 2px;
      min-height: 23px;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      background: rgba(25, 18, 11, 0.96);
      border: 1px solid rgba(186, 145, 78, 0.42);
      border-radius: 3px;
      color: #e2cfa9;
      font-family: inherit;
      font-size: 10.2px;
      font-weight: 700;
      cursor: pointer;
    }
    .v19-bardic-cat-chip.is-active {
      background: rgba(74, 48, 18, 0.98);
      border-color: #fde047;
      color: #fef9c3;
    }
    .v19-bardic-song-pills {
      display: flex;
      flex-wrap: nowrap;
      overflow-x: auto;
      overflow-y: hidden;
      max-height: 36px;
      align-items: center;
      gap: 6px;
      min-width: 0;
      width: 100%;
      scrollbar-width: thin;
    }
    .v19-bardic-song-pill {
      appearance: none;
      flex: 1 1 0;
      min-width: 0;
      max-width: 100%;
      padding: 3px 6px;
      min-height: 24px;
      max-height: 30px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      background: rgba(22, 16, 10, 0.95);
      border: 1px solid rgba(180, 138, 72, 0.38);
      border-radius: 3px;
      color: #efe1c4;
      font-family: inherit;
      font-size: 10.5px;
      line-height: 1.15;
      cursor: pointer;
    }
    .v19-bardic-song-pill.is-playing,
    .v19-bardic-song-pill:hover {
      background: rgba(88, 52, 16, 0.98);
      border-color: #fde047;
      color: #fef9c3;
    }
    [data-hook="multiplayerCoopModal"] {
      align-items: flex-end;
      padding: 12px 20px 0 20px;
    }
    .v10-modal-panel.v19-coop-lobby-panel {
      align-self: flex-end;
      margin: auto auto 26px auto;
      width: min(1160px, 95vw);
      max-height: 44vh;
    }
    .v19-coop-lobby-panel .v10-modal-header {
      padding: 8px 16px;
    }
    .v19-coop-lobby-panel .v10-modal-body {
      padding: 10px 14px 12px;
    }
    .v19-coop-status-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      padding: 7px 12px;
      margin-bottom: 8px;
      background: linear-gradient(180deg, rgba(31, 22, 14, 0.97) 0%, rgba(18, 13, 8, 0.99) 100%);
      border: 1px solid rgba(202, 158, 82, 0.48);
      border-radius: 4px;
    }
    .v19-coop-room-input {
      width: 92px;
      padding: 4px 7px;
      background: #120d08;
      border: 1px solid #c89b3c;
      border-radius: 3px;
      color: #fef08a;
      font-family: inherit;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      text-align: center;
    }
    .v19-coop-squad-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 10px;
    }
    @media (max-width: 960px) {
      .v19-coop-squad-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    .v19-coop-peer-card {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 9px 11px;
      min-width: 0;
      background: linear-gradient(180deg, rgba(29, 21, 13, 0.97) 0%, rgba(16, 11, 7, 0.99) 100%);
      border: 1px solid rgba(196, 152, 78, 0.46);
      border-radius: 4px;
    }
    .v19-dye-swatch-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 2px 8px;
      background: rgba(42, 29, 17, 0.94);
      border: 1px solid rgba(212, 168, 84, 0.44);
      border-radius: 10px;
      font-size: 11px;
      color: #f6e7c8;
    }
    .v19-dye-dot {
      display: inline-block;
      width: 9px;
      height: 9px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.55);
    }
    .v19-prison-services-grid,
    .v19-coaching-routes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(256px, 1fr));
      gap: 12px;
      margin-top: 10px;
    }
  `;
  document.head.appendChild(styleEl);
  _v13ExpansionMinimalCssInjected = true;
}

export class V11ExpansionPanelsUI {
  constructor(options = {}) {
    this.hud = options.hud || (options.app ? { app: options.app } : null);
    this.dom = options.dom || {};
    this.getBaseCallbacks = options.getCallbacks || (() => ({}));

    ensureV12DiegeticStylesInjected();
    ensureV13ExpansionMinimalStyles();

    this._lazyPreviewCalendar = null;
    this._lazyPreviewFarm = null;
    this._lazyPreviewEncounterDirector = null;

    this._labyrinthModalOpen = false;
    this._seasonPopoverOpen = false;
    this._mountModalOpen = false;
    this._homesteadModalOpen = false;
    this._encounterModalOpen = false;

    // 1. Labyrinth Portal & Top Overlay state
    this._labyrinthData = {};
    this._labyrinthCallbacks = {};
    this._labyrinthOverlayCallbacks = {};
    this._labyrinthTab = 'world_gates';
    this._labyrinthBannerCollapsed = false;
    this._lastLabyrinthSnapshot = null;
    this._customLabSpec = {
      sizeTier: 'medium',
      difficultyRank: 'C',
      themeId: 'mossy_ancient_stone',
      totalFloors: 3,
      seed: 'AINCRAD-74-GLEAM'
    };
    this._labyrinthFeedbackMsg = '';
    this._lastLabOverlaySig = '';

    // 2. Season & 8-Weather Celestial Compass state
    this._seasonState = {};
    this._seasonCallbacks = {};

    // 3. Mount Stable & High-Altitude Flight Altimeter state
    this._mountData = {};
    this._mountCallbacks = {};
    this._mountHudCallbacks = {};
    this._mountTab = 'stables';
    this._selectedFeedByMount = {};
    this._mountFeedbackMsg = '';
    this._mountFlightRefs = null;
    this._packBeastCompanionState = {
      enabled: false,
      beastId: null
    };

    // 4. Homestead Farm & Livestock Pasture state
    this._homesteadData = {};
    this._homesteadCallbacks = {};
    this._homesteadTab = 'farmland';
    this._selectedSeedCropId = CROP_LIST[0]?.id || 'crop_goldenspike_wheat';
    this._selectedFertilizerId = 'fert_magic_warmstone';
    this._homesteadFeedbackMsg = '';

    // 5. Log Horizon Dynamic Encounters, Overskills & Kingdom Prosperity state
    this._macroWorld = options.macroWorld || options.macroGraph || null;
    this._encounterData = {};
    this._encounterCallbacks = {};
    this._encounterTab = 'active_scroll';
    this._selectedEncounterId = '';
    this._lastResolutionBanner = null;
    this._diplomacyBlocFilter = 'all';
    this._claimedHeirloomIds = new Set();
    this._bedrockPreviewTier = 3;
    this._bedrockPreviewPhysicalPieces = 3;
    this._selectedPreviewSetId = 'set_morningstar_royal_paladin';
    this._selectedBedrockWeaponFamily = 'longswords';
    this._selectedSetCategoryFilter = 'all';
    this._selectedPreviewMonsterCoreId = 'monster_core_sss_flame_dragon_heart';

    // 6. V18 Saga Tapestry & 6-Strata / 12-Weather Almanac state
    this._lazyPreviewSagaEngine = null;
    this._selectedSagaThreadId = INTERCONNECTED_SAGA_THREADS[0]?.id || 'saga_01_golden_country_chef';
    this._selectedSagaNodeId = INTERCONNECTED_SAGA_THREADS[0]?.nodes?.[0]?.id || 'saga_01_node_1_tavern_ballad';
    this._sagaFilterGroup = 'all';
    this._selectedLabyrinthStratumFloor = 2;
    this._selectedV18WeatherProfileId = 'summer_sunshower_rainbow_mist';

    this._readingDrawerRegistry = new Map();
    this._activeReadingDrawerKey = '';
    this._leasedPremisesModalOpen = false;
    this._companionPetsModalOpen = false;
    this._harborDockmasterModalOpen = false;
    this._seafaringCompassVisible = false;

    this._worldDirector = options.worldDirector || null;
    this._lazyPreviewPremisesManager = null;
    this._premisesData = {};
    this._premisesCallbacks = {};
    this._premisesSubTab = 'furnishing';
    this._premisesArchetypeModeId = 'bustling_tavern_restaurant';
    this._premisesRenovatedRoof100 = false;
    this._premisesFurnishingCatFilter = 'all';
    this._selectedFurnishingId = FURNISHING_LIST[0]?.id || 'oak_cashier_abacus_counter';
    this._premises3dPlacementActive = false;
    this._premises3dRotationDeg = 0;
    this._premisesFeedbackMsg = '';
    this._neighborSpokenReplies = {};
    this._coachingRegionFilter = 'all';
    this._selectedOffshoreIslandId = OFFSHORE_ISLANDS_AND_REEFS?.[0]?.id || 'island_01_cliff_lighthouse_islet';

    this._lazyPreviewPetDirector = null;
    this._lazyPreviewPetsSeeded = false;
    this._companionPetsData = {};
    this._companionPetsCallbacks = {};
    this._companionPetsFeedbackMsg = '';

    this._lazyPreviewMaritimeDirector = null;
    this._harborDockmasterData = {};
    this._harborDockmasterCallbacks = {};
    this._harborFeedbackMsg = '';
    this._seafaringCompassData = {};
    this._seafaringCompassCallbacks = {};

    // 7. V19 R5-07: Bardic 3-Octave Playbar & 36-Song Jukebox, Multiplayer Coop Lobby, Royal Prison & Coaching Post
    this._bardicPlaybarOpen = false;
    this._multiplayerCoopModalOpen = false;
    this._royalPrisonModalOpen = false;
    this._coachingPostModalOpen = false;

    this._lazyPreviewBardicDirector = null;
    this._bardicPlaybarData = {};
    this._bardicPlaybarCallbacks = {};
    this._bardicSelectedCategory = 'tavern_folk_joy';
    this._bardicSongPageIndex = 0;
    this._bardicDrawerExpanded = true;
    this._bardicLastRippleMidi = null;
    this._bardicLastRippleKeyCode = '';
    this._bardicLastRippleChord = '';
    this._bardicActiveSongId = '';
    this._boundBardicWindowKeyDown = (ev) => this.handleBardicPlaybarKeyDown(ev);

    this._coopTransportMode = 'broadcast_local';
    this._coopRoomCode = 'CIND19';
    this._coopJoinInputCode = '';
    this._coopLobbyData = { connectionState: 'DISCONNECTED', connected: false, peers: [] };
    this._coopLobbyCallbacks = {};
    this._coopFeedbackMsg = '';
    this._coopSessionBundle = null;
    this._v11PriorFocusByModal = new Map();

    this._royalPrisonData = {};
    this._royalPrisonCallbacks = {};
    this._royalPrisonFeedbackMsg = '';

    this._coachingPostData = {};
    this._coachingPostCallbacks = {};
    this._coachingPostFeedbackMsg = '';

    this._ensureV19DynamicContainers();
    this._bindContainers();
    if (this.dom.seasonWeatherCapsule) {
      this.updateSeasonWeatherBadge({});
    }
  }

  setMacroWorld(macroWorld = null) {
    this._macroWorld = macroWorld || null;
    return this;
  }

  setWorldDirector(worldDirector = null) {
    this._worldDirector = worldDirector || null;
    return this;
  }

  get _previewCalendar() {
    if (!this._lazyPreviewCalendar) {
      this._lazyPreviewCalendar = new SeasonAndWeatherCalendar();
    }
    return this._lazyPreviewCalendar;
  }

  set _previewCalendar(val) {
    this._lazyPreviewCalendar = val || null;
  }

  get _previewFarm() {
    const ext = this.hud?.app?.farmingSystem || this.app?.farmingSystem || null;
    if (ext) return ext;
    if (!this._lazyPreviewFarm) {
      this._lazyPreviewFarm = new FarmingAndHusbandrySystem();
    }
    return this._lazyPreviewFarm;
  }

  set _previewFarm(val) {
    this._lazyPreviewFarm = val || null;
  }

  get _previewEncounterDirector() {
    const wd = this._resolveBoundWorldDirector();
    const ext =
      wd?.encounterDirector ||
      this.hud?.app?.encounterDirector ||
      this.app?.encounterDirector ||
      null;
    if (ext) return ext;
    if (!this._lazyPreviewEncounterDirector) {
      this._lazyPreviewEncounterDirector = createLogHorizonEncounterDirector();
    }
    return this._lazyPreviewEncounterDirector;
  }

  set _previewEncounterDirector(val) {
    this._lazyPreviewEncounterDirector = val || null;
  }

  get _previewSagaEngine() {
    const ext = this.hud?.app?.sagaEngine || this.app?.sagaEngine || null;
    if (ext) return ext;
    if (!this._lazyPreviewSagaEngine) {
      this._lazyPreviewSagaEngine = new InterconnectedWorldSagaEngine();
    }
    return this._lazyPreviewSagaEngine;
  }

  set _previewSagaEngine(val) {
    this._lazyPreviewSagaEngine = val || null;
  }

  _resolveBoundWorldDirector() {
    return (
      this._worldDirector ||
      this.hud?.worldDirector ||
      this.hud?.app?.worldDirector ||
      this.app?.worldDirector ||
      null
    );
  }

  get _previewMaritimeDirector() {
    const wd = this._resolveBoundWorldDirector();
    const ext =
      this._harborDockmasterData?.maritimeDirector ||
      wd?.maritimeDirector ||
      this.hud?.app?.maritimeDirector ||
      this.app?.maritimeDirector ||
      null;
    if (ext) return ext;
    if (!this._lazyPreviewMaritimeDirector) {
      this._lazyPreviewMaritimeDirector = new MaritimeSeafaringDirector3D({
        eagerMaterialize: false,
        headlessMetadataOnly: true
      });
    }
    return this._lazyPreviewMaritimeDirector;
  }

  set _previewMaritimeDirector(val) {
    this._lazyPreviewMaritimeDirector = val || null;
  }

  get _previewPremisesManager() {
    const wd = this._resolveBoundWorldDirector();
    const ext =
      this._premisesData?.premisesManager ||
      wd?.leasablePremisesDirector ||
      wd?.leasablePremisesManager ||
      this.hud?.app?.premisesManager ||
      this.app?.premisesManager ||
      null;
    if (ext) return ext;
    if (!this._lazyPreviewPremisesManager) {
      this._lazyPreviewPremisesManager = {
        headlessMetadataOnly: true,
        getPremisesSnapshot: (pid) => {
          const def = LEASABLE_PREMISES_CATALOG[pid] || LEASABLE_PREMISES_LIST[0] || {};
          return {
            id: def.id || pid || 'valley_corner_shop',
            leased: false,
            structuralState: 'weathered_original',
            placedFurnishings: [],
            staffList: [],
            interiorRatings: { comfortScore: 18, appealScore: 14 },
            contract: { strongboxPendingGp: 46 }
          };
        }
      };
    }
    return this._lazyPreviewPremisesManager;
  }

  set _previewPremisesManager(val) {
    this._lazyPreviewPremisesManager = val || null;
  }

  get _previewPetDirector() {
    const wd = this._resolveBoundWorldDirector();
    const ext =
      this._companionPetsData?.petDirector ||
      wd?.petCompanionManager ||
      this.hud?.app?.petDirector ||
      this.app?.petDirector ||
      null;
    if (ext) return ext;
    if (!this._lazyPreviewPetDirector) {
      const seedSpecs = [
        { speciesId: 'pastoral_hound', nicknameZh: '麦穗' },
        { speciesId: 'tabby_housecat', nicknameZh: '橘团' },
        { speciesId: 'woodland_red_fox', nicknameZh: '绯尾' },
        { speciesId: 'hunting_falcon', nicknameZh: '苍羽' },
        { speciesId: 'harbor_otter', nicknameZh: '浪花' },
        { speciesId: 'mini_walking_shroom', nicknameZh: '伞伞' }
      ];
      const previewList = seedSpecs.map((sp, idx) => {
        const spCat = PET_SPECIES_BY_ID?.[sp.speciesId] || PET_SPECIES_CATALOG.find((x) => x.id === sp.speciesId) || {};
        return {
          petInstanceId: `ui_preview_pet_${sp.speciesId}_${idx + 1}`,
          speciesId: sp.speciesId,
          speciesNameZh: spCat.nameZh || sp.nicknameZh,
          nicknameZh: sp.nicknameZh,
          coatNameZh: '原生毛色',
          fieldSkillNameZh: spCat.fieldSkillNameZh || '旅途伴游',
          leasedPremisesId: null,
          onShipBow: false
        };
      });
      this._lazyPreviewPetDirector = {
        headlessMetadataOnly: true,
        listAdoptedPetsForUi: () => previewList.map((item) => ({ ...item }))
      };
      this._lazyPreviewPetsSeeded = true;
    }
    return this._lazyPreviewPetDirector;
  }

  set _previewPetDirector(val) {
    this._lazyPreviewPetDirector = val || null;
    this._lazyPreviewPetsSeeded = Boolean(val);
  }

  get _previewBardicDirector() {
    const wd = this._resolveBoundWorldDirector();
    const ext =
      this._bardicPlaybarData?.bardicDirector ||
      wd?.bardicDirector ||
      this.hud?.app?.bardicDirector ||
      this.app?.bardicDirector ||
      null;
    if (ext) return ext;
    if (!this._lazyPreviewBardicDirector) {
      this._lazyPreviewBardicDirector = new BardicPerformanceDirector3D({
        onBroadcastEnsemblePacket: (pkt) => this._forwardBardPacketToCoopSession(pkt)
      });
      for (const inst of MUSICAL_INSTRUMENTS_12_CATALOG) {
        this._lazyPreviewBardicDirector.ownedInstrumentIds.add(inst.id);
      }
    }
    return this._lazyPreviewBardicDirector;
  }

  set _previewBardicDirector(val) {
    this._lazyPreviewBardicDirector = val || null;
  }

  _cb(localMap, name) {
    if (localMap && typeof localMap[name] === 'function') return localMap[name];
    const base = this.getBaseCallbacks() || {};
    if (typeof base[name] === 'function') return base[name];
    return null;
  }

  _notify(msg, sub = '') {
    const clean = sanitizeDiegeticProse(msg);
    if (!clean) return;
    if (this.hud && typeof this.hud.pushNotification === 'function') {
      this.hud.pushNotification(clean, sanitizeDiegeticProse(sub));
    }
  }

  closeAllModals() {
    let closed = false;
    if (this._labyrinthModalOpen) {
      this.closeLabyrinthPortalModal();
      closed = true;
    }
    if (this._seasonPopoverOpen) {
      this.closeSeasonWeatherPopover();
      closed = true;
    }
    if (this._mountModalOpen) {
      this.closeMountStableModal();
      closed = true;
    }
    if (this._homesteadModalOpen) {
      this.closeHomesteadModal();
      closed = true;
    }
    if (this._encounterModalOpen) {
      this.closeEncounterModal();
      closed = true;
    }
    if (this._leasedPremisesModalOpen) {
      this.closeLeasedPremisesModal();
      closed = true;
    }
    if (this._companionPetsModalOpen) {
      this.closeCompanionPetsModal();
      closed = true;
    }
    if (this._harborDockmasterModalOpen) {
      this.closeHarborDockmasterModal();
      closed = true;
    }
    if (this._multiplayerCoopModalOpen) {
      this.closeMultiplayerCoopLobbyModal();
      closed = true;
    }
    if (this._royalPrisonModalOpen) {
      this.closeRoyalPrisonWardenModal();
      closed = true;
    }
    if (this._coachingPostModalOpen) {
      this.closeRegionalCoachingPostModal();
      closed = true;
    }
    if (this._bardicPlaybarOpen) {
      this.closeBardicInstrumentPlaybarHud();
      closed = true;
    }
    return closed;
  }

  _captureModalEntryFocus(modalKey, containerEl) {
    if (typeof document !== 'undefined' && document.activeElement) {
      this._v11PriorFocusByModal.set(modalKey, document.activeElement);
    }
    if (containerEl && typeof containerEl.querySelector === 'function') {
      const target =
        containerEl.querySelector('button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])') ||
        containerEl;
      if (target && typeof target.focus === 'function') {
        try {
          target.focus({ preventScroll: true });
        } catch (_err) {
          target.focus();
        }
      }
    }
  }

  _restoreModalExitFocus(modalKey) {
    const prev = this._v11PriorFocusByModal.get(modalKey);
    this._v11PriorFocusByModal.delete(modalKey);
    if (prev && typeof prev.focus === 'function') {
      try {
        prev.focus({ preventScroll: true });
      } catch (_err) {
        prev.focus();
      }
    }
  }

  dispose() {
    this.closeAllModals();
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function' && this._boundBardicWindowKeyDown) {
      window.removeEventListener('keydown', this._boundBardicWindowKeyDown);
    }
    this.stopCoopPartyRoom();
    this._v11PriorFocusByModal.clear();
  }

  _closeSiblingFullscreenModals(exceptKey = '') {
    if (this.hud?.v10Panels) {
      if (this.hud.v10Panels.isGuildBoardOpen()) this.hud.v10Panels.closeGuildBoardModal();
      if (this.hud.v10Panels.isCookingModalOpen()) this.hud.v10Panels.closeCookingModal();
      if (this.hud.v10Panels.isRegionalTradeModalOpen()) this.hud.v10Panels.closeRegionalTradeModal();
    }
    if (exceptKey !== 'labyrinth' && this._labyrinthModalOpen) this.closeLabyrinthPortalModal();
    if (exceptKey !== 'mount' && this._mountModalOpen) this.closeMountStableModal();
    if (exceptKey !== 'homestead' && this._homesteadModalOpen) this.closeHomesteadModal();
    if (exceptKey !== 'encounter' && this._encounterModalOpen) this.closeEncounterModal();
    if (exceptKey !== 'premises' && this._leasedPremisesModalOpen) this.closeLeasedPremisesModal();
    if (exceptKey !== 'pets' && this._companionPetsModalOpen) this.closeCompanionPetsModal();
    if (exceptKey !== 'harbor' && this._harborDockmasterModalOpen) this.closeHarborDockmasterModal();
    if (exceptKey !== 'coop' && this._multiplayerCoopModalOpen) this.closeMultiplayerCoopLobbyModal();
    if (exceptKey !== 'prison' && this._royalPrisonModalOpen) this.closeRoyalPrisonWardenModal();
    if (exceptKey !== 'coaching' && this._coachingPostModalOpen) this.closeRegionalCoachingPostModal();
  }

  _seedDefaultPreviewPetsIfEmpty(targetDirector = null) {
    try {
      const petDir = targetDirector || this._lazyPreviewPetDirector;
      if (!petDir) return;
      const existing = petDir.listAdoptedPetsForUi?.() || [];
      if (existing.length > 0) return;
      for (const sp of [
        { id: 'pastoral_hound', customNameZh: '麦穗' },
        { id: 'tabby_housecat', customNameZh: '橘团' },
        { id: 'woodland_red_fox', customNameZh: '绯尾' },
        { id: 'hunting_falcon', customNameZh: '苍羽' },
        { id: 'harbor_otter', customNameZh: '浪花' },
        { id: 'mini_walking_shroom', customNameZh: '伞伞' }
      ]) {
        petDir.adoptCompanionDirect?.(sp.id, {
          customNameZh: sp.customNameZh,
          skipMeshBuild: true
        });
      }
    } catch {}
  }

  _ensureV19DynamicContainers() {
    if (typeof document === 'undefined' || !document.createElement) return;
    const hostRoot = this.dom.encounterModal?.parentElement || this.hud?.rootEl || document.body;
    if (!hostRoot) return;
    const ensureEl = (domKey, tag, cls, hookName, labelZh) => {
      if (this.dom[domKey]) return;
      const found = hostRoot.querySelector?.(`[data-hook="${hookName}"]`);
      if (found) {
        this.dom[domKey] = found;
        return;
      }
      const el = document.createElement(tag);
      el.className = cls;
      el.setAttribute('data-hook', hookName);
      el.setAttribute('aria-label', labelZh);
      hostRoot.appendChild(el);
      this.dom[domKey] = el;
    };
    ensureEl('leasedPremisesModal', 'section', 'v10-fullscreen-modal is-hidden', 'leasedPremisesModal', '租赁场地与室内自由布置面板');
    ensureEl('companionPetsModal', 'section', 'v10-fullscreen-modal is-hidden', 'companionPetsModal', '随行萌宠手札面板');
    ensureEl('harborDockmasterModal', 'section', 'v10-fullscreen-modal is-hidden', 'harborDockmasterModal', '船坞港务官柜台面板');
    ensureEl('seafaringCompassHud', 'aside', 'v19-seafaring-compass-hud is-hidden', 'seafaringCompassHud', '出海航行极简风向罗盘');
    ensureEl('bardicPlaybarHud', 'aside', 'v19-bardic-playbar-hud is-hidden', 'bardicPlaybarHud', '吟游诗人三八度自由弹奏条与点唱栏');
    ensureEl('multiplayerCoopModal', 'section', 'v10-fullscreen-modal is-hidden', 'multiplayerCoopModal', '多人联机同行大厅面板');
    ensureEl('royalPrisonModal', 'section', 'v10-fullscreen-modal is-hidden', 'royalPrisonModal', '王城治安牢狱典狱官柜台');
    ensureEl('coachingPostModal', 'section', 'v10-fullscreen-modal is-hidden', 'coachingPostModal', '城际四轮车马驿站柜台');
  }

  _bindContainers() {
    if (this.dom.labyrinthPortalModal) {
      this.dom.labyrinthPortalModal.addEventListener('click', (e) => this._onLabyrinthModalClick(e));
      this.dom.labyrinthPortalModal.addEventListener('change', (e) => this._onLabyrinthModalChange(e));
      this.dom.labyrinthPortalModal.addEventListener('input', (e) => this._onLabyrinthModalChange(e));
    }
    if (this.dom.labyrinthOverlayHud) {
      this.dom.labyrinthOverlayHud.addEventListener('click', (e) => this._onLabyrinthOverlayClick(e));
    }
    if (this.dom.seasonWeatherCapsule) {
      this.dom.seasonWeatherCapsule.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.hud && typeof this.hud._dispatchV11ToolbarTrigger === 'function') {
          this.hud._dispatchV11ToolbarTrigger('season_weather');
        } else {
          this.toggleSeasonWeatherPopover(this._seasonState, this._seasonCallbacks);
        }
      });
    }
    if (this.dom.seasonWeatherPopover) {
      this.dom.seasonWeatherPopover.addEventListener('click', (e) => this._onSeasonPopoverClick(e));
    }
    if (this.dom.mountStableModal) {
      this.dom.mountStableModal.addEventListener('click', (e) => this._onMountModalClick(e));
      this.dom.mountStableModal.addEventListener('change', (e) => this._onMountModalChange(e));
    }
    if (this.dom.mountFlightHud) {
      this.dom.mountFlightHud.addEventListener('click', (e) => this._onMountFlightHudClick(e));
    }
    if (this.dom.homesteadModal) {
      this.dom.homesteadModal.addEventListener('click', (e) => this._onHomesteadModalClick(e));
      this.dom.homesteadModal.addEventListener('change', (e) => this._onHomesteadModalChange(e));
    }
    if (this.dom.encounterModal) {
      this.dom.encounterModal.addEventListener('click', (e) => this._onEncounterModalClick(e));
    }
    if (this.dom.leasedPremisesModal) {
      this.dom.leasedPremisesModal.addEventListener('click', (e) => this._onLeasedPremisesModalClick(e));
    }
    if (this.dom.companionPetsModal) {
      this.dom.companionPetsModal.addEventListener('click', (e) => this._onCompanionPetsModalClick(e));
    }
    if (this.dom.harborDockmasterModal) {
      this.dom.harborDockmasterModal.addEventListener('click', (e) => this._onHarborDockmasterModalClick(e));
    }
    if (this.dom.seafaringCompassHud) {
      this.dom.seafaringCompassHud.addEventListener('click', (e) => this._onSeafaringCompassHudClick(e));
    }
    if (this.dom.bardicPlaybarHud) {
      this.dom.bardicPlaybarHud.addEventListener('click', (e) => this._onBardicPlaybarHudClick(e));
    }
    if (this.dom.multiplayerCoopModal) {
      this.dom.multiplayerCoopModal.addEventListener('click', (e) => this._onMultiplayerCoopModalClick(e));
      this.dom.multiplayerCoopModal.addEventListener('input', (e) => this._onMultiplayerCoopModalInput(e));
    }
    if (this.dom.royalPrisonModal) {
      this.dom.royalPrisonModal.addEventListener('click', (e) => this._onRoyalPrisonModalClick(e));
    }
    if (this.dom.coachingPostModal) {
      this.dom.coachingPostModal.addEventListener('click', (e) => this._onCoachingPostModalClick(e));
    }
  }

  /* ==========================================================================
   * 1. 【百层深井迷宫黑铁星盘 & 零遮挡超薄首领横幅 (<=72px, top:38px)】
   * ========================================================================== */

  openLabyrinthPortalModal(labyrinthViewData = {}, callbacks = {}) {
    if (!this.dom.labyrinthPortalModal) return;
    ensureV12DiegeticStylesInjected();
    ensureV13ExpansionMinimalStyles();
    this._closeSiblingFullscreenModals('labyrinth');
    this._labyrinthData = labyrinthViewData || {};
    if (callbacks && Object.keys(callbacks).length > 0) {
      this._labyrinthCallbacks = { ...this._labyrinthCallbacks, ...callbacks };
    }
    if (labyrinthViewData?.focusEntranceId) {
      this._labyrinthTab = 'world_gates';
    }
    this._labyrinthModalOpen = true;
    this.dom.labyrinthPortalModal.classList.remove('is-hidden');
    this.renderLabyrinthPortalModal();
  }

  closeLabyrinthPortalModal() {
    this._labyrinthModalOpen = false;
    if (this.dom.labyrinthPortalModal) {
      this.dom.labyrinthPortalModal.classList.add('is-hidden');
    }
    const fn = this._cb(this._labyrinthCallbacks, 'onCloseLabyrinthModal');
    if (fn) fn();
  }

  toggleLabyrinthPortalModal(labyrinthViewData = {}, callbacks = {}) {
    if (this._labyrinthModalOpen) {
      this.closeLabyrinthPortalModal();
    } else {
      this.openLabyrinthPortalModal(labyrinthViewData, callbacks);
    }
    return this._labyrinthModalOpen;
  }

  isLabyrinthPortalModalOpen() {
    return Boolean(this._labyrinthModalOpen);
  }

  _normalizeLabyrinthPortalView(raw = {}) {
    const ctrl =
      typeof raw?.enterLabyrinth === 'function'
        ? raw
        : typeof raw?.controller?.enterLabyrinth === 'function'
          ? raw.controller
          : typeof raw?.labyrinth?.enterLabyrinth === 'function'
            ? raw.labyrinth
            : null;
    const snap = ctrl?.getHudSnapshot?.() || raw?.snapshot || raw || {};
    const entrances =
      Array.isArray(raw?.entrances) && raw.entrances.length > 0
        ? raw.entrances
        : WORLD_LABYRINTH_ENTRANCES;
    const focusEntranceId = raw?.focusEntranceId || raw?.nearestEntranceId || entrances[0]?.id || '';
    const unclaimedBounties = Number(
      raw?.unclaimedGuildBounties ?? snap?.unclaimedGuildBounties ?? 0
    );
    return {
      ctrl,
      snap,
      entrances,
      focusEntranceId,
      unclaimedBounties
    };
  }

  renderLabyrinthPortalModal() {
    if (!this.dom.labyrinthPortalModal || !this._labyrinthModalOpen) return;
    const v = this._normalizeLabyrinthPortalView(this._labyrinthData);

    const gatesHtml = v.entrances
      .map((gate) => {
        const sizeDef = LABYRINTH_SIZE_TIERS[gate.sizeTier] || LABYRINTH_SIZE_TIERS.small;
        const diffDef = LABYRINTH_DIFFICULTY_RANKS[gate.difficultyRank] || LABYRINTH_DIFFICULTY_RANKS.E;
        const bossDef = LABYRINTH_BOSS_CATALOG[gate.featuredBossId] || Object.values(LABYRINTH_BOSS_CATALOG)[0];
        const isFocused = gate.id === v.focusEntranceId;

        return `
          <article class="v11-lab-gate-card ${isFocused ? 'is-focused-gate' : ''}">
            <div class="v11-lab-gate-top">
              <div class="v12-boss-oil-frame">
                ${voxImg('hud_boss_throne_doors', 44)}
              </div>
              <div class="v11-lab-gate-titles">
                <div class="v11-lab-rank-line">
                  <span class="v11-diff-rank-pill rank-${esc(String(gate.difficultyRank || 'E').toLowerCase())} tabular-nums">${esc(gate.difficultyRank || 'E')}阶｜${Number(gate.totalFloors || sizeDef.defaultFloors || 2)}层</span>
                </div>
                <strong>${esc(concisePlaceTitle(gate.nameZh || gate.name || gate.id, 18))}</strong>
                <div class="v11-lab-theme-sub">镇守：<strong>${esc(bossDef?.nameZh || '阶层领主')}</strong></div>
              </div>
            </div>
            <footer class="v11-lab-gate-footer">
              <span class="v11-loot-hint tabular-nums">功绩 +${diffDef.guildPointsReward || 45}</span>
              <button type="button" class="crpg-brass-btn btn-crimson v10-gilded-turnin-btn" data-lab-action="enter-gate" data-gate-id="${esc(gate.id)}">
                ${voxImg('labyrinth_portal', 16)}
                <span>踏入石门</span>
              </button>
            </footer>
          </article>
        `;
      })
      .join('');

    const sp = this._customLabSpec;
    const activeSize = LABYRINTH_SIZE_TIERS[sp.sizeTier] || LABYRINTH_SIZE_TIERS.medium;
    const activeDiff = LABYRINTH_DIFFICULTY_RANKS[sp.difficultyRank] || LABYRINTH_DIFFICULTY_RANKS.C;
    const activeTheme = LABYRINTH_ARCHITECTURAL_THEMES[sp.themeId] || {};

    const sizeCardsHtml = Object.values(LABYRINTH_SIZE_TIERS)
      .map(
        (st) => `
        <button type="button" class="v11-forge-option-card ${sp.sizeTier === st.id ? 'is-selected' : ''}" data-lab-pick="sizeTier" data-val="${esc(st.id)}">
          <strong>${esc(st.nameZh)}</strong>
          <small class="tabular-nums">${st.defaultFloors} 层规制</small>
        </button>
      `
      )
      .join('');

    const diffCardsHtml = Object.values(LABYRINTH_DIFFICULTY_RANKS)
      .map(
        (rk) => `
        <button type="button" class="v11-forge-option-card ${sp.difficultyRank === rk.rank ? 'is-selected' : ''}" data-lab-pick="difficultyRank" data-val="${esc(rk.rank)}">
          <strong>${esc(rk.nameZh)}</strong>
          <small class="tabular-nums">宜 Lv.${rk.recommendedLevel} ｜ 功绩 +${rk.guildPointsReward}</small>
        </button>
      `
      )
      .join('');

    const themeCardsHtml = Object.values(LABYRINTH_ARCHITECTURAL_THEMES)
      .map(
        (th) => `
        <button type="button" class="v11-forge-option-card ${sp.themeId === th.id ? 'is-selected' : ''}" data-lab-pick="themeId" data-val="${esc(th.id)}">
          <strong>${esc(th.nameZh || th.name || th.id)}</strong>
        </button>
      `
      )
      .join('');

    const customForgeHtml = `
      <div class="v11-custom-labyrinth-forge">
        <div class="v11-forge-section">
          <h4>空间规制</h4>
          <div class="v11-forge-grid cols-4">${sizeCardsHtml}</div>
        </div>
        <div class="v11-forge-section">
          <h4>凶险勋阶</h4>
          <div class="v11-forge-grid cols-5">${diffCardsHtml}</div>
        </div>
        <div class="v11-forge-section">
          <h4>古迹风貌</h4>
          <div class="v11-forge-grid cols-3">${themeCardsHtml}</div>
        </div>
        <div class="v11-forge-bottom-bar">
          <div class="v11-forge-inputs">
            <label>
              <span>攻略层数 (1 至 ${activeSize.maxFloors})</span>
              <input type="number" min="1" max="${activeSize.maxFloors}" value="${clamp(sp.totalFloors, 1, activeSize.maxFloors)}" class="v10-market-select tabular-nums" data-lab-input="totalFloors" />
            </label>
            <label>
              <span>星轨铭文编号</span>
              <input type="text" value="${esc(sp.seed)}" class="v10-market-select tabular-nums" data-lab-input="seed" />
            </label>
          </div>
          <div class="v11-forge-launch-cluster">
            <div class="v11-forge-preview-note">
              <strong>${esc(activeSize.nameZh)}</strong> ／ <strong>${esc(activeDiff.nameZh)}</strong> ／ <strong>${esc(activeTheme.nameZh || activeTheme.name || sp.themeId)}</strong>
            </div>
            <button type="button" class="crpg-brass-btn btn-crimson v10-gilded-turnin-btn v11-lg-cta-btn" data-lab-action="enter-custom">
              ${voxImg('labyrinth_portal', 20)}
              <span>推演并踏入迷宫</span>
            </button>
          </div>
        </div>
      </div>
    `;

    this.dom.labyrinthPortalModal.innerHTML = `
      <div class="v10-modal-panel v11-labyrinth-portal-panel v12-diegetic-shell v12-leather-tome-modal" role="dialog" aria-label="${esc(resolveTerm('system.deepwell_expeditions'))}黑铁星盘">
        ${renderIronCornerBracketsHtml()}
        ${safeCornerFiligree('v10-panel-filigree')}

        <header class="v10-modal-header v12-oak-crossbeam-header">
          <div class="v10-guild-title-cluster">
            <span class="v12-crest-brass-bezel">${voxImg('labyrinth_portal', 42)}</span>
            <div>
              <h2 class="v12-engraved-main-title">${esc(resolveTerm('system.deepwell_expeditions'))}黑铁星盘</h2>
            </div>
          </div>
          <div class="v10-header-right-actions">
            ${
              v.unclaimedBounties > 0
                ? `<button type="button" class="crpg-brass-btn v10-gilded-turnin-btn" data-lab-action="claim-bounties">
                    ${voxImg('icon_wax_seal_gold', 16)}<span>核销讨伐赏银 (${v.unclaimedBounties})</span>
                  </button>`
                : ''
            }
            ${renderCrpgCloseMedallionBtnHtml('data-lab-action="close"', '收起迷宫星盘')}
          </div>
        </header>

        ${this._labyrinthFeedbackMsg ? `<div class="v10-trade-feedback-strip">${esc(this._labyrinthFeedbackMsg)}</div>` : ''}

        <nav class="v10-subtab-bar" aria-label="迷宫星盘分栏">
          <button type="button" class="v10-subtab-btn ${this._labyrinthTab === 'world_gates' ? 'is-active' : ''}" data-lab-tab="world_gates">
            ${voxImg('labyrinth_portal', 18)}<span>现世裂隙石门 (${v.entrances.length})</span>
          </button>
          <button type="button" class="v10-subtab-btn ${this._labyrinthTab === 'ecological_strata' ? 'is-active' : ''}" data-lab-tab="ecological_strata">
            ${voxImg('cooking_cauldron', 18)}<span>地下六层生态与沉没聚落剖面 (6)</span>
          </button>
          <button type="button" class="v10-subtab-btn ${this._labyrinthTab === 'custom_forge' ? 'is-active' : ''}" data-lab-tab="custom_forge">
            ${voxImg('sys_world_compass', 18)}<span>自定星轨铸造</span>
          </button>
        </nav>

        <div class="v10-modal-body v11-labyrinth-body v12-walnut-scroll">
          ${
            this._labyrinthTab === 'world_gates'
              ? `<div class="v11-lab-gates-grid">${gatesHtml}</div>`
              : this._labyrinthTab === 'ecological_strata'
                ? this._buildLabyrinthSixStrataCrossSectionHtml({ standaloneInLabModal: true })
                : customForgeHtml
          }
        </div>
      </div>
    `;
  }

  _onLabyrinthModalChange(e) {
    const inp = e.target.closest('[data-lab-input]');
    if (!inp) return;
    const field = inp.getAttribute('data-lab-input');
    if (field === 'totalFloors') {
      const maxF = LABYRINTH_SIZE_TIERS[this._customLabSpec.sizeTier]?.maxFloors || 100;
      this._customLabSpec.totalFloors = clamp(inp.value, 1, maxF);
    } else if (field === 'seed') {
      this._customLabSpec.seed = sanitizeNoEmoji(inp.value || 'AINCRAD-74');
    }
  }

  _onLabyrinthModalClick(e) {
    if (e.target === this.dom.labyrinthPortalModal) {
      this.closeLabyrinthPortalModal();
      return;
    }
    const tabBtn = e.target.closest('[data-lab-tab]');
    if (tabBtn) {
      this._labyrinthTab = tabBtn.getAttribute('data-lab-tab') || 'world_gates';
      this.renderLabyrinthPortalModal();
      return;
    }
    const stratumPick = e.target.closest('[data-enc-action="select-labyrinth-stratum"]');
    if (stratumPick) {
      this._selectedLabyrinthStratumFloor = clamp(Number(stratumPick.getAttribute('data-stratum-floor') || 1), 1, 6);
      this.renderLabyrinthPortalModal();
      return;
    }
    const stratumEnter = e.target.closest('[data-enc-action="enter-labyrinth-stratum"]');
    if (stratumEnter) {
      const floorNum = clamp(Number(stratumEnter.getAttribute('data-stratum-floor') || this._selectedLabyrinthStratumFloor || 1), 1, 6);
      this._triggerEnterLabyrinthStratum(floorNum);
      return;
    }
    const pickBtn = e.target.closest('[data-lab-pick]');
    if (pickBtn) {
      const field = pickBtn.getAttribute('data-lab-pick');
      const val = pickBtn.getAttribute('data-val');
      if (field && val) {
        this._customLabSpec[field] = val;
        if (field === 'sizeTier') {
          this._customLabSpec.totalFloors = LABYRINTH_SIZE_TIERS[val]?.defaultFloors || 3;
        }
        this.renderLabyrinthPortalModal();
      }
      return;
    }

    const actBtn = e.target.closest('[data-lab-action]');
    if (!actBtn) return;
    const act = actBtn.getAttribute('data-lab-action');
    const v = this._normalizeLabyrinthPortalView(this._labyrinthData);

    if (act === 'close') {
      this.closeLabyrinthPortalModal();
      return;
    }
    if (act === 'claim-bounties') {
      const fn = this._cb(this._labyrinthCallbacks, 'onClaimLabyrinthBounties');
      const res = fn ? fn() : v.ctrl?.claimGuildSubjugationRewards?.();
      this._labyrinthFeedbackMsg = sanitizeDiegeticProse(res?.messageZh || '已核销阶层领主讨伐赏银与灰星功绩！');
      this._notify(this._labyrinthFeedbackMsg);
      this.renderLabyrinthPortalModal();
      return;
    }
    if (act === 'enter-gate') {
      const gateId = actBtn.getAttribute('data-gate-id');
      const gateObj = v.entrances.find((g) => g.id === gateId) || { id: gateId };
      const fn = this._cb(this._labyrinthCallbacks, 'onEnterLabyrinth');
      this.closeLabyrinthPortalModal();
      if (fn) {
        fn(gateId, gateObj);
      } else if (v.ctrl) {
        v.ctrl.enterLabyrinth(gateId);
        this.updateLabyrinthOverlayHud(v.ctrl.getHudSnapshot(), this._labyrinthCallbacks);
      }
      return;
    }
    if (act === 'enter-custom') {
      const spec = { ...this._customLabSpec, custom: true };
      const fn = this._cb(this._labyrinthCallbacks, 'onEnterLabyrinth');
      this.closeLabyrinthPortalModal();
      if (fn) {
        fn(spec);
      } else if (v.ctrl) {
        v.ctrl.enterLabyrinth(spec);
        this.updateLabyrinthOverlayHud(v.ctrl.getHudSnapshot(), this._labyrinthCallbacks);
      }
    }
  }

  /**
   * Renders ultra-slim top-edge Hundred-Floor Deepwell Labyrinth Ribbon (top: 38px, height <= 72px)
   * with inline right-side SAO Multi-Bar Boss HP Gauge & top-right Collapse/Expand toggle.
   */
  updateLabyrinthOverlayHud(labyrinthSnapshot = null, callbacks = {}) {
    const host = this.dom.labyrinthOverlayHud;
    if (!host) return;
    ensureV13ExpansionMinimalStyles();
    if (callbacks && Object.keys(callbacks).length > 0) {
      this._labyrinthOverlayCallbacks = { ...this._labyrinthOverlayCallbacks, ...callbacks };
    }

    const raw =
      typeof labyrinthSnapshot?.getHudSnapshot === 'function'
        ? labyrinthSnapshot.getHudSnapshot()
        : labyrinthSnapshot;
    const isActive = Boolean(raw && (raw.active || raw.inLabyrinth));
    if (!isActive) {
      this._lastLabyrinthSnapshot = null;
      this.hideLabyrinthOverlayHud();
      return;
    }
    this._lastLabyrinthSnapshot = raw;

    const fullLabName = raw.labyrinthNameZh || raw.nameZh || raw.name || '裂隙迷宫';
    const shortLabName = concisePlaceTitle(fullLabName, 11);
    const curFloor = Math.max(1, Number(raw.currentFloor ?? raw.floorNumber ?? 1));
    const totFloors = Math.max(curFloor, Number(raw.totalFloors ?? 5));
    const diffRank = String(raw.difficultyRank || 'C').toUpperCase();

    const roomObj = raw.currentRoom || {};
    const rawRoomType = String(roomObj.type || raw.roomType || 'entrance_portal').toLowerCase();
    const antiLocked = Boolean(
      roomObj.antiCrystalLocked ||
        raw.antiCrystalLocked ||
        rawRoomType === 'anti_crystal_monster_house'
    );
    const effectiveRoomKey = antiLocked
      ? 'anti_crystal_monster_house'
      : ROOM_BADGE_THEMES[rawRoomType]
        ? rawRoomType
        : 'entrance_portal';
    const roomMeta = ROOM_BADGE_THEMES[effectiveRoomKey] || ROOM_BADGE_THEMES.entrance_portal;
    const roomLabel = antiLocked
      ? '反水晶封锁'
      : concisePlaceTitle(
          roomObj.nameZh || LABYRINTH_ROOM_SPECS[rawRoomKeyOrDefault(rawRoomType)]?.nameZh || roomMeta.label,
          7
        );

    const exploredRooms = Number(raw.discoveredRoomsOnFloor ?? raw.exploredRooms ?? 1);
    const totalRooms = Math.max(exploredRooms, Number(raw.totalRoomsOnFloor ?? raw.totalRooms ?? 8));

    const rawBoss = raw.activeBoss || raw.bossHud || raw.miniBossHud || null;
    let bossSnap = null;
    if (rawBoss) {
      if (rawBoss.hpBarsTotal !== undefined && rawBoss.currentBarRatio !== undefined) {
        bossSnap = rawBoss;
      } else {
        bossSnap = computeSaoMultiBarHpSnapshot({
          bossId: rawBoss.bossId || rawBoss.id || 'boss_md_kobold_sentinel_ilfang',
          nameZh: rawBoss.nameZh || rawBoss.name || '阶层守关领主',
          titleZh: rawBoss.titleZh || rawBoss.title || `${resolveTerm('landmark.deepwell')}阶层领主`,
          hpBars: Number(rawBoss.hpBars ?? rawBoss.hpBarsTotal ?? 4),
          hp: Number(rawBoss.currentHp ?? rawBoss.hp ?? 240),
          maxHp: Number(rawBoss.maxHp ?? 400),
          poise: Number(rawBoss.poise ?? 80),
          maxPoise: Number(rawBoss.maxPoise ?? 120),
          weaknesses: rawBoss.weaknesses || ['Radiant', 'Lightning'],
          phase2Awakened: Boolean(rawBoss.phase2Awakened),
          phase2Spec: { nameZh: rawBoss.phase2TitleZh || '拔刀野太刀解放' },
          conditions: rawBoss.poiseBroken ? [{ id: 'stagger_break' }] : []
        });
      }
    }

    const showBoss = Boolean(bossSnap && !bossSnap.defeated && Number(bossSnap.currentHp ?? 0) > 0);

    if (this._labyrinthBannerCollapsed) {
      const miniBossInfo = showBoss
        ? `<span class="v11-diff-rank-pill rank-s tabular-nums">${esc(concisePlaceTitle(bossSnap.nameZh, 10))} ${Math.round(bossSnap.currentHp || 0)}/${Math.round(bossSnap.maxHp || 100)}（余${Number(bossSnap.remainingBarsCount || 1)}管）</span>`
        : '';
      host.innerHTML = `
        <div class="v11-labyrinth-top-banner v13-slim-ribbon is-collapsed brass-etched-frame">
          <div class="v13-lab-head-strip">
            ${voxImg('labyrinth_portal', 18)}
            <strong class="v13-lab-short-title" title="${esc(fullLabName)}">${esc(shortLabName)}</strong>
            <span class="v11-floor-counter-pill tabular-nums">${curFloor}/${totFloors}层</span>
            <span class="v11-diff-rank-pill rank-${esc(diffRank.toLowerCase())}">${esc(diffRank)}阶</span>
            ${miniBossInfo}
          </div>
          <button type="button" class="v13-lab-collapse-toggle" data-lab-hud-cmd="toggle-collapse" aria-expanded="false">
            展开
          </button>
        </div>
      `;
      host.classList.remove('is-hidden');
      return;
    }

    const bossCardHtml = showBoss ? this._buildSaoMultiBarBossHtml(bossSnap) : '';

    const canPushDoors =
      (effectiveRoomKey === 'floor_boss_throne' || raw.nearBossDoors || !raw.bossDoorOpened) &&
      !raw.bossDoorOpened;
    const isSafeHaven = Boolean(
      effectiveRoomKey === 'safe_haven' || effectiveRoomKey === 'entrance_portal' || roomObj.isSafeHaven
    );

    host.innerHTML = `
      <div class="v11-labyrinth-top-banner v13-slim-ribbon brass-etched-frame">
        <div class="v13-lab-left-cluster">
          <div class="v13-lab-head-strip">
            ${voxImg('labyrinth_portal', 18)}
            <strong class="v13-lab-short-title" title="${esc(fullLabName)}">${esc(shortLabName)}</strong>
            <span class="v11-floor-counter-pill tabular-nums">第${curFloor}/${totFloors}层</span>
            <span class="v11-diff-rank-pill rank-${esc(diffRank.toLowerCase())}">${esc(diffRank)}阶</span>
            <span class="v11-room-type-badge ${roomMeta.cls}">
              ${voxImg(roomMeta.icon, 12)}
              <span>${esc(roomLabel)}</span>
            </span>
            <span class="v11-room-progress tabular-nums">${exploredRooms}/${totalRooms}室</span>
          </div>

          <div class="v11-lab-quick-actions">
            ${
              canPushDoors
                ? `<button type="button" class="crpg-brass-btn btn-crimson v10-gilded-turnin-btn v10-xs-btn" data-lab-hud-cmd="push-doors">
                    ${voxImg('icon_boss_throne_door', 13)}<span>推开王座门</span>
                  </button>`
                : ''
            }
            <button type="button" class="crpg-brass-btn v10-xs-btn" data-lab-hud-cmd="rest-safe" ${isSafeHaven ? '' : 'title="踏入安全结界憩所后可调息"'}>
              ${voxImg('campfire_rest', 13)}<span>调息</span>
            </button>
            <button type="button" class="crpg-brass-btn v10-xs-btn" data-lab-hud-cmd="prev-floor" ${curFloor <= 1 ? 'disabled' : ''}>
              <span>上层</span>
            </button>
            <button type="button" class="crpg-brass-btn v10-xs-btn" data-lab-hud-cmd="next-floor" ${curFloor >= totFloors ? 'disabled' : ''}>
              <span>下层</span>
            </button>
            <button type="button" class="crpg-brass-btn v11-crystal-exit-btn v10-xs-btn" data-lab-hud-cmd="exit-labyrinth" ${antiLocked ? 'disabled title="反魔法水晶封锁中"' : ''}>
              ${voxImg(antiLocked ? 'icon_anti_crystal' : 'icon_transfer_crystal', 13)}
              <span>${antiLocked ? '水晶受封' : '水晶撤离'}</span>
            </button>
          </div>
        </div>

        ${bossCardHtml}

        <button type="button" class="v13-lab-collapse-toggle" data-lab-hud-cmd="toggle-collapse" aria-expanded="true" title="收起顶部横幅以腾出全部王座厅视野">
          收起面板
        </button>
      </div>
    `;
    host.classList.remove('is-hidden');
  }

  _buildSaoMultiBarBossHtml(b) {
    const totalBars = Math.max(1, Number(b.hpBarsTotal || 4));
    const remBars = clamp(Number(b.remainingBarsCount || 1), 0, totalBars);
    const barPct = clamp(Number(b.currentBarRatio || 0) * 100, 0, 100);
    const barColor = b.barColorHex || '#22c55e';
    const nextUnderlyingColor =
      remBars > 1 ? SAO_HP_BAR_PALETTE[(remBars - 2) % SAO_HP_BAR_PALETTE.length] : '#111827';

    const pips = [];
    for (let i = 1; i <= totalBars; i++) {
      const lit = i <= remBars;
      const col = SAO_HP_BAR_PALETTE[(i - 1) % SAO_HP_BAR_PALETTE.length];
      pips.push(
        `<span class="v11-sao-tube-pip ${lit ? 'is-lit' : 'is-spent'}" style="${lit ? `background:${col};border-color:#fffbeb;` : ''}"></span>`
      );
    }

    const curPoise = Math.round(Number(b.poise ?? 90));
    const maxPoise = Math.round(Math.max(1, Number(b.maxPoise ?? 120)));

    return `
      <section class="v11-sao-boss-gauge-wrap v13-inline-boss ${b.phase2Awakened ? 'is-phase2-awakened' : ''}" aria-label="多管阶层领主生命槽">
        <div class="v12-boss-oil-frame v13-boss-frame-44">
          ${voxImg('hud_boss_throne_doors', 36)}
        </div>
        <div class="v11-sao-boss-main">
          <div class="v11-sao-boss-header">
            <div class="v11-sao-name-cluster">
              ${voxImg('icon_sao_boss_crown', 14)}
              <strong class="v11-sao-boss-name" title="${esc(b.nameZh || '阶层领主')}">${esc(b.nameZh || '阶层守关领主')}</strong>
              ${b.phase2Awakened ? `<span class="v13-phase2-inline-tag">二阶觉醒</span>` : ''}
            </div>
            <div class="v11-sao-tubes-right">
              <div class="v11-sao-pip-strip">${pips.join('')}</div>
              <span class="v11-sao-bars-count tabular-nums">余${remBars}/${totalBars}管</span>
            </div>
          </div>

          <div class="v11-sao-hp-bevel-outer">
            <div class="v11-sao-hp-underlay" style="background:${esc(nextUnderlyingColor)}38;"></div>
            <div class="v11-sao-hp-active-fill" style="width:${barPct.toFixed(1)}%;background:linear-gradient(90deg, ${esc(barColor)} 0%, ${esc(barColor)}dd 75%, #ffffff 100%);"></div>
            <div class="v11-sao-hp-readout tabular-nums">
              <span>本管 ${Math.round(b.currentBarHp || 0)}/${Math.round(b.currentBarMaxHp || 100)}</span>
              <span>总 ${Math.round(b.currentHp || 0)}/${Math.round(b.maxHp || 100)} (${Math.round((b.hpRatio || 0) * 100)}%)</span>
            </div>
          </div>

          <div class="v13-inline-poise-line">
            <span class="v13-poise-num-mini tabular-nums">${b.poiseBroken ? '架势崩解' : `架势 ${curPoise}/${maxPoise}`}</span>
            ${buildPoiseAndWeaknessHudHtml(
              {
                poise: curPoise,
                maxPoise,
                isPoiseBroken: b.poiseBroken,
                weaknesses: b.weaknesses || []
              },
              { compact: true }
            )}
          </div>
        </div>
      </section>
    `;
  }

  hideLabyrinthOverlayHud() {
    if (this.dom.labyrinthOverlayHud) {
      this.dom.labyrinthOverlayHud.classList.add('is-hidden');
      this.dom.labyrinthOverlayHud.innerHTML = '';
    }
  }

  _onLabyrinthOverlayClick(e) {
    const btn = e.target.closest('[data-lab-hud-cmd]');
    if (!btn || btn.disabled) return;
    const cmd = btn.getAttribute('data-lab-hud-cmd');
    if (cmd === 'toggle-collapse') {
      this._labyrinthBannerCollapsed = !this._labyrinthBannerCollapsed;
      if (this._lastLabyrinthSnapshot) {
        this.updateLabyrinthOverlayHud(this._lastLabyrinthSnapshot, this._labyrinthOverlayCallbacks);
      }
      return;
    }
    const map = {
      'push-doors': 'onPushBossDoors',
      'rest-safe': 'onRestSafeHaven',
      'next-floor': 'onNextFloor',
      'prev-floor': 'onPrevFloor',
      'exit-labyrinth': 'onExitLabyrinth'
    };
    const cbName = map[cmd];
    const fn = cbName ? this._cb(this._labyrinthOverlayCallbacks, cbName) : null;
    if (fn) fn();
  }

  /* ==========================================================================
   * 2. 【四时流转与八态天象浑天仪】
   * ========================================================================== */

  _normalizeSeasonWeatherState(raw = {}) {
    const eng =
      typeof raw?.getState === 'function'
        ? raw
        : typeof raw?.seasonEngine?.getState === 'function'
          ? raw.seasonEngine
          : null;
    const st = eng ? eng.getState() : raw?.state || raw || {};
    const seasonId = SEASON_DEFINITIONS[st.season || st.seasonId]
      ? st.season || st.seasonId
      : this._previewCalendar.getCalendarState().season || 'autumn';
    const sDef = SEASON_DEFINITIONS[seasonId] || SEASON_DEFINITIONS.autumn;

    const rawW = st.v18WeatherId || st.weather || st.weatherId || sDef.defaultWeather || 'falling_leaves';
    const v18Id = resolveCanonicalV18WeatherId(rawW);
    const v18Def = V18_WEATHER_PROFILES?.[v18Id] || null;
    const legacyCandidate = v18Def?.legacyWeatherId || rawW;
    const weatherId = WEATHER_DEFINITIONS[rawW]
      ? rawW
      : WEATHER_DEFINITIONS[legacyCandidate]
        ? legacyCandidate
        : sDef.defaultWeather;
    const baseWDef = WEATHER_DEFINITIONS[weatherId] || WEATHER_DEFINITIONS.clear;
    const wDef = v18Def
      ? {
          ...baseWDef,
          id: v18Def.id,
          nameZh: v18Def.shortNameZh || v18Def.nameZh || baseWDef.nameZh,
          fullNameZh: v18Def.nameZh,
          targetWetness: v18Def.targetWetness,
          snowOverride: v18Def.snowOverride
        }
      : baseWDef;

    this._previewCalendar.seasonIndex = sDef.index;
    this._previewCalendar.season = seasonId;
    this._previewCalendar.weather = weatherId;

    const mods =
      raw?.modifiers ||
      (eng && typeof eng.getActiveGameplayModifiers === 'function'
        ? eng.getActiveGameplayModifiers()
        : this._previewCalendar.getActiveGameplayModifiers());

    const snowPct = Math.round(
      clamp(
        Number(
          st.snowAccumulation ??
            st.shaderUniforms?.['uSnow' + 'Accumulation'] ??
            (wDef.snowOverride !== null ? wDef.snowOverride : sDef.baselineSnow)
        ) * 100,
        0,
        100
      )
    );
    const wetPct = Math.round(
      clamp(Number(st.wetnessGloss ?? st.shaderUniforms?.uWetnessGloss ?? wDef.targetWetness ?? 0) * 100, 0, 100)
    );
    const sakuraPct = Math.round(
      clamp(Number(st.sakuraBloomRatio ?? st.shaderUniforms?.uSakuraBloomRatio ?? sDef.sakuraBloomRatio ?? 0) * 100, 0, 100)
    );

    return {
      eng,
      seasonId,
      sDef,
      weatherId,
      v18WeatherId: v18Id,
      v18Def,
      wDef,
      mods,
      snowPct,
      wetPct,
      sakuraPct,
      dayOfYear: Number(st.dayOfYear ?? 1)
    };
  }

  updateSeasonWeatherBadge(seasonWeatherState = {}) {
    if (seasonWeatherState && Object.keys(seasonWeatherState).length > 0) {
      this._seasonState = { ...this._seasonState, ...seasonWeatherState };
    }
    const norm = this._normalizeSeasonWeatherState(this._seasonState);
    const cap = this.dom.seasonWeatherCapsule;
    if (!cap) return;

    const wIcon = WEATHER_SHORT_ICON[norm.weatherId] || 'icon_weather_clear';

    cap.innerHTML = `
      <span class="v11-celestial-pill-icons">
        ${voxImg(norm.seasonId === 'winter' ? 'sys_winter_frost' : 'sys_seasons_wheel', 17)}
        ${voxImg(wIcon, 17)}
      </span>
      <span class="v11-celestial-pill-text tabular-nums">${esc(norm.sDef.nameZh)}｜${esc(norm.wDef.nameZh)}</span>
      <span class="v11-celestial-pill-hotkey">[W]</span>
    `;

    if (this._seasonPopoverOpen) {
      this.renderSeasonWeatherPopover();
    }
  }

  openSeasonWeatherPopover(seasonWeatherState = {}, callbacks = {}) {
    if (!this.dom.seasonWeatherPopover) return;
    ensureV12DiegeticStylesInjected();
    if (seasonWeatherState && Object.keys(seasonWeatherState).length > 0) {
      this._seasonState = { ...this._seasonState, ...seasonWeatherState };
    }
    if (callbacks && Object.keys(callbacks).length > 0) {
      this._seasonCallbacks = { ...this._seasonCallbacks, ...callbacks };
    }
    this._seasonPopoverOpen = true;
    this.dom.seasonWeatherPopover.classList.remove('is-hidden');
    this.renderSeasonWeatherPopover();
  }

  closeSeasonWeatherPopover() {
    this._seasonPopoverOpen = false;
    if (this.dom.seasonWeatherPopover) {
      this.dom.seasonWeatherPopover.classList.add('is-hidden');
    }
  }

  toggleSeasonWeatherPopover(seasonWeatherState = {}, callbacks = {}) {
    if (this._seasonPopoverOpen) {
      this.closeSeasonWeatherPopover();
    } else {
      this.openSeasonWeatherPopover(seasonWeatherState, callbacks);
    }
    return this._seasonPopoverOpen;
  }

  isSeasonWeatherPopoverOpen() {
    return Boolean(this._seasonPopoverOpen);
  }

  renderSeasonWeatherPopover() {
    if (!this.dom.seasonWeatherPopover || !this._seasonPopoverOpen) return;
    const s = this._normalizeSeasonWeatherState(this._seasonState);
    const combat = s.mods?.combat || {};
    const farming = s.mods?.farming || {};
    const fishing = s.mods?.fishing || {};
    const fishKing = fishing.activeSeasonFishKing || s.sDef.fishKing || {};

    const seasonBtns = SEASON_ORDER.map((sid) => {
      const def = SEASON_DEFINITIONS[sid];
      const active = sid === s.seasonId;
      return `
        <button type="button" class="v11-season-quad-btn ${active ? 'is-active' : ''}" data-celestial-season="${esc(sid)}">
          ${voxImg(SEASON_SHORT_ICON[sid], 22)}
          <strong>${esc(def.nameZh)}</strong>
        </button>
      `;
    }).join('');

    const v18Ids =
      Array.isArray(V18_WEATHER_PROFILE_IDS) && V18_WEATHER_PROFILE_IDS.length >= 12
        ? V18_WEATHER_PROFILE_IDS
        : Object.keys(V18_WEATHER_PROFILES || {});

    const weatherBtns = v18Ids
      .map((wid) => {
        const w = V18_WEATHER_PROFILES?.[wid] || WEATHER_DEFINITIONS[wid] || { id: wid, shortNameZh: wid, nameZh: wid };
        const active = wid === s.v18WeatherId || wid === s.weatherId;
        return `
          <button type="button" class="v11-weather-oct-btn ${active ? 'is-active' : ''}" data-celestial-weather="${esc(wid)}" title="${esc(w.gameplaySummaryZh || w.nameZh)}">
            ${renderV18WeatherCrestSvg(wid, 19)}
            <span>${esc(w.shortNameZh || w.nameZh)}</span>
          </button>
        `;
      })
      .join('');

    const combatEffects = [];
    if (Number(combat.lightningDamageDeltaPct || 0) !== 0) {
      combatEffects.push(`雷伤 ${combat.lightningDamageDeltaPct > 0 ? '+' : ''}${combat.lightningDamageDeltaPct}%`);
    }
    if (Number(combat.fireDamageDeltaPct || 0) !== 0) {
      combatEffects.push(`火伤 ${combat.fireDamageDeltaPct > 0 ? '+' : ''}${combat.fireDamageDeltaPct}%`);
    }
    if (Number(combat.coldDamageDeltaPct || 0) !== 0) {
      combatEffects.push(`冰伤 ${combat.coldDamageDeltaPct > 0 ? '+' : ''}${combat.coldDamageDeltaPct}%`);
    }
    if (combat.extinguishBurningSurfaces) combatEffects.push('雨水扑灭地表火海');
    if (combatEffects.length === 0) combatEffects.push('视野开阔，远程检定稳健');

    const farmBonusPct = Math.round(((Number(s.sDef.seasonalCropYieldMultiplier || 1.25) - 1) * 100));
    const autoIrrigate = Boolean(
      farming.autoIrrigateFarmland || s.weatherId === 'rain' || s.weatherId === 'thunderstorm'
    );

    this.dom.seasonWeatherPopover.innerHTML = `
      <div class="v11-celestial-wheel-inner v12-astrolabe-popover">
        <header class="v11-celestial-header">
          <div class="v11-celestial-title">
            ${voxImg('sys_seasons_wheel', 26)}
            <div>
              <strong>四时天象浑天仪</strong>
              <small class="tabular-nums">${esc(s.sDef.nameZh)}｜${esc(s.wDef.nameZh)}</small>
            </div>
          </div>
          ${renderCrpgCloseMedallionBtnHtml('data-celestial-close="1"', '合上浑天仪')}
        </header>

        <div class="v11-season-quad-grid">${seasonBtns}</div>
        <div class="v11-weather-oct-grid">${weatherBtns}</div>

        <div class="v11-celestial-bonuses-box">
          <div class="v11-celestial-bonus-line">
            ${voxImg('spell_lightning', 16)}
            <span>${esc(combatEffects.join('；'))}</span>
          </div>
          <div class="v11-celestial-bonus-line">
            ${voxImg('sys_homestead_barn', 16)}
            <span>${autoIrrigate ? '甘霖免浇灌' : '晴日宜润田'}｜应季收成 +${farmBonusPct}%</span>
          </div>
          <div class="v11-celestial-bonus-line">
            ${voxImg('sys_golden_fish', 16)}
            <span>当季鱼王：${esc(fishKing.nameZh || '传世鱼王')}</span>
          </div>
          <div style="margin-top:8px;display:flex;justify-content:flex-end;">
            <button type="button" class="crpg-brass-btn btn-crimson v10-xs-btn" data-celestial-open-almanac="1">
              <span>展开十二天象与六层迷宫万象志</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  _onSeasonPopoverClick(e) {
    if (e.target.closest('[data-celestial-close]')) {
      this.closeSeasonWeatherPopover();
      return;
    }
    const sBtn = e.target.closest('[data-celestial-season]');
    if (sBtn) {
      const seasonId = sBtn.getAttribute('data-celestial-season');
      const def = SEASON_DEFINITIONS[seasonId];
      this._seasonState.season = seasonId;
      if (def?.defaultWeather) this._seasonState.weather = def.defaultWeather;
      const fn = this._cb(this._seasonCallbacks, 'onSelectSeason');
      if (fn) fn(seasonId);
      else this._seasonState.eng?.setSeason?.(seasonId);
      this.updateSeasonWeatherBadge(this._seasonState);
      return;
    }
    if (e.target.closest('[data-celestial-open-almanac]')) {
      this.closeSeasonWeatherPopover();
      this.openStrataAndWeatherAlmanacModal({}, this._encounterCallbacks);
      return;
    }
    const wBtn = e.target.closest('[data-celestial-weather]');
    if (wBtn) {
      const weatherId = wBtn.getAttribute('data-celestial-weather');
      this._selectedV18WeatherProfileId = resolveCanonicalV18WeatherId(weatherId);
      this._seasonState.v18WeatherId = this._selectedV18WeatherProfileId;
      this._seasonState.weather = weatherId;
      const previewCb = this._cb(this._seasonCallbacks, 'onPreviewWeatherState') || this._cb(this._encounterCallbacks, 'onPreviewWeatherState');
      if (previewCb) previewCb(this._selectedV18WeatherProfileId, V18_WEATHER_PROFILES?.[this._selectedV18WeatherProfileId] || null);
      const fn = this._cb(this._seasonCallbacks, 'onSelectWeather');
      if (fn) fn(weatherId);
      else this._seasonState.eng?.setWeather?.(weatherId);
      this.updateSeasonWeatherBadge(this._seasonState);
    }
  }

  /* ==========================================================================
   * 3. 【皇家鞍具缰绳栏 & 高空翱翔铜制高度仪】
   * ========================================================================== */

  openMountStableModal(mountViewData = {}, callbacks = {}) {
    if (!this.dom.mountStableModal) return;
    ensureV12DiegeticStylesInjected();
    ensureV13ExpansionMinimalStyles();
    this._closeSiblingFullscreenModals('mount');
    this._mountData = mountViewData || {};
    if (callbacks && Object.keys(callbacks).length > 0) {
      this._mountCallbacks = { ...this._mountCallbacks, ...callbacks };
    }
    this._mountModalOpen = true;
    this.dom.mountStableModal.classList.remove('is-hidden');
    this.renderMountStableModal();
  }

  closeMountStableModal() {
    this._mountModalOpen = false;
    if (this.dom.mountStableModal) {
      this.dom.mountStableModal.classList.add('is-hidden');
    }
    const fn = this._cb(this._mountCallbacks, 'onCloseMountStable');
    if (fn) fn();
  }

  toggleMountStableModal(mountViewData = {}, callbacks = {}) {
    if (this._mountModalOpen) {
      this.closeMountStableModal();
    } else {
      this.openMountStableModal(mountViewData, callbacks);
    }
    return this._mountModalOpen;
  }

  isMountStableModalOpen() {
    return Boolean(this._mountModalOpen);
  }

  _normalizeMountStableView(raw = {}) {
    const ctrl =
      typeof raw?.mountUp === 'function'
        ? raw
        : typeof raw?.mountController?.mountUp === 'function'
          ? raw.mountController
          : null;
    const snap = ctrl?.getHudSnapshot?.() || raw?.snapshot || raw || {};
    const defaultUnlocked = Array.isArray(DEFAULT_UNLOCKED_MOUNT_IDS)
      ? DEFAULT_UNLOCKED_MOUNT_IDS
      : LEGACY_UNLOCKED_MOUNT_IDS || ['travel_horse', 'pack_donkey', 'caravan_mule', 'armored_warhorse', 'royal_griffon'];
    const unlockedSet = new Set(
      Array.isArray(snap.unlockedMounts) ? snap.unlockedMounts : defaultUnlocked
    );
    const rosterById = new Map();
    if (Array.isArray(snap.stableRoster)) {
      for (const r of snap.stableRoster) rosterById.set(r.id, r);
    }

    const isMountedNow = Boolean(snap.isMounted);
    const activeMountIdNow = isMountedNow ? String(snap.activeMountId || '') : '';
    const livePack = snap.packCompanion || raw?.packCompanion || null;
    const packEnabled =
      livePack?.enabled !== undefined
        ? Boolean(livePack.enabled)
        : ctrl?.packCompanionEnabled !== undefined
          ? Boolean(ctrl.packCompanionEnabled)
          : Boolean(this._packBeastCompanionState?.enabled);
    const packBeastId = packEnabled
      ? String(
          livePack?.beastId ||
          ctrl?.packCompanionBeastId ||
          this._packBeastCompanionState?.beastId ||
          'pack_donkey'
        )
      : '';
    const packCat = packBeastId ? MOUNT_CATALOG[packBeastId] || MOUNT_CATALOG.pack_donkey : null;

    const customIdsProvided = Array.isArray(raw?.mountIds) && raw.mountIds.length > 0;
    const baseDisplayIds = customIdsProvided ? [...raw.mountIds] : [...PRIMARY_UTILITY_MOUNT_IDS];

    if (!raw?.preserveMountOrder) {
      const priorityRankOf = (id) => {
        if (packEnabled && id === packBeastId) return -30;
        if (isMountedNow && id === activeMountIdNow) return -20;
        const showcaseIdx = V16_SHOWCASE_MOUNT_PRIORITY_ORDER.indexOf(id);
        return showcaseIdx >= 0 ? showcaseIdx : 100;
      };
      baseDisplayIds.sort((a, b) => priorityRankOf(a) - priorityRankOf(b));
    }

    const mounts = baseDisplayIds
      .map((id) => {
        const cat = MOUNT_CATALOG[id];
        if (!cat) return null;
        const rec = rosterById.get(id) || {};
        return {
          ...cat,
          unlocked:
            rec.unlocked !== undefined
              ? Boolean(rec.unlocked)
              : unlockedSet.has(id) || cat.unlockMethod === 'starter_default',
          bondLevel: Number(rec.bondLevel ?? 1),
          bondXp: Number(rec.bondXp ?? 0),
          satiety: clamp(Number(rec.satiety ?? 85), 0, 100),
          tamingPoints: Number(rec.tamingPoints ?? 0)
        };
      })
      .filter(Boolean);

    const resolvedLayers = resolveAtlasLandmarkLayers({
      floatingIslands: raw?.floatingIslands,
      mountController: ctrl
    });
    return {
      ctrl,
      isMounted: Boolean(snap.isMounted),
      activeMountId: snap.activeMountId || '',
      packEnabled,
      packBeastId,
      packBeastNameZh: packCat?.nameZh || '灰耳行商驮驴',
      packCarryBonusKg: Number(packCat?.carryWeightBonusKg || 90),
      packProfitBonusPct: Number(packCat?.tradeProfitBonusPct || 18),
      gold: Number(raw.gold ?? raw.partyGold ?? 450),
      mounts,
      floatingIslands: resolvedLayers.floatingIslands || CANONICAL_TEN_FLOATING_ISLANDS
    };
  }

  renderMountStableModal() {
    if (!this.dom.mountStableModal || !this._mountModalOpen) return;
    const mView = this._normalizeMountStableView(this._mountData);
    const feeds = Object.values(MOUNT_FEED_CATALOG);

    const isDonkeyPackActive = mView.packEnabled && mView.packBeastId === 'pack_donkey';
    const isCamelPackActive = mView.packEnabled && mView.packBeastId === 'bactrian_pack_camel';
    const isMulePackActive = mView.packEnabled && mView.packBeastId === 'caravan_mule';

    const packCompanionBannerHtml = `
      <section class="v15-pack-companion-banner ${mView.packEnabled ? 'is-pack-active' : ''}" aria-label="随行驮畜伴走调度栏">
        <div class="v15-pack-info">
          <strong>随行驮畜伴走：灰耳驮驴 (+90kg) / 荒原双峰驼 (+105kg) / 商队驮骡 (+75kg)</strong>
          <small>${
            mView.packEnabled
              ? `当前随队同行：${esc(mView.packBeastNameZh)}（队伍负重 +${mView.packCarryBonusKg}kg｜跨城跑商利润 +${mView.packProfitBonusPct}%｜陡坡与荒原零减速）`
              : '骑乘行旅骏马、敕勒草原追风驹或徒步探索时，可同时唤出灰耳驮驴、荒原双峰驮驼或商队驮骡同屏随行，兼享疾驰速度与重装跑商负重！'
          }</small>
        </div>
        <div class="v15-pack-btn-group">
          <button
            type="button"
            class="crpg-brass-btn ${isDonkeyPackActive ? 'v10-gilded-turnin-btn' : 'btn-crimson'}"
            data-toggle-pack-beast="pack_donkey"
            aria-pressed="${isDonkeyPackActive ? 'true' : 'false'}"
          >
            <span>${isDonkeyPackActive ? '收歇随行灰耳驮驴 (+90kg)' : '随行灰耳驮驴 (+90kg)'}</span>
          </button>
          <button
            type="button"
            class="crpg-brass-btn ${isCamelPackActive ? 'v10-gilded-turnin-btn' : 'btn-crimson'}"
            data-toggle-pack-beast="bactrian_pack_camel"
            aria-pressed="${isCamelPackActive ? 'true' : 'false'}"
          >
            <span>${isCamelPackActive ? '收歇随行荒原双峰驼 (+105kg)' : '随行荒原双峰驼 (+105kg)'}</span>
          </button>
          <button
            type="button"
            class="crpg-brass-btn ${isMulePackActive ? 'v10-gilded-turnin-btn' : ''}"
            data-toggle-pack-beast="caravan_mule"
            aria-pressed="${isMulePackActive ? 'true' : 'false'}"
          >
            <span>${isMulePackActive ? '收歇随行商队驮骡 (+75kg)' : '随行商队驮骡 (+75kg)'}</span>
          </button>
        </div>
      </section>
    `;

    const cardsHtml = mView.mounts
      .map((m) => {
        const isRidingThis = mView.isMounted && mView.activeMountId === m.id;
        const isPackFollowingThis = mView.packEnabled && mView.packBeastId === m.id;
        const isAerial = m.category === 'aerial' || m.canFly;
        const canPack = Boolean(m.canBePackCompanion);
        const chosenFeed = this._selectedFeedByMount[m.id] || m.favoriteFeedId || feeds[0]?.id;
        const topSpeed = isAerial ? m.airCruiseMultiplier : m.gallopSpeedMultiplier;
        const ceilTxt = m.maxAltitudeAgl > 0 ? `升限 +${m.maxAltitudeAgl}m` : `攀坡 ${m.steepSlopeClimbDeg || 42}°`;
        const prof = UTILITY_MOUNT_TERRAIN_ROAD_PROFILES[m.id] || {
          roleBadgeZh: sanitizeDiegeticProse(m.specialtyTitleZh || (isAerial ? '高空飞骑' : '陆地交通')),
          headlineZh: sanitizeDiegeticProse(m.specialtyTitleZh || `${m.nameZh}：全域机动策骑`),
          roadTerrainUseZh: sanitizeDiegeticProse(m.loreZh || '适配四级路网与山海地形的专业坐骑。')
        };

        let unlockBadge = '';
        if (!m.unlocked) {
          if (m.unlockMethod === 'royal_quartermaster') {
            unlockBadge = `军需授鞍 ${m.unlockCostGold} 金`;
          } else if (m.unlockMethod === 'guild_promotion') {
            unlockBadge = `公会${localizeGuildRankZh(m.requiredGuildRank)}阶获授`;
          } else {
            unlockBadge = '牧场投喂草料熟稔后获鞍';
          }
        }

        const domainTagZh = isAerial ? '空骑' : canPack ? '役畜' : '陆骑';
        const mountRapportZh = m.bondLevel >= 4 ? '人骑默契' : m.bondLevel >= 2 ? '熟稔驯顺' : '初配缰鞍';

        const feedOpts = feeds
          .map(
            (fd) =>
              `<option value="${esc(fd.id)}" ${fd.id === chosenFeed ? 'selected' : ''}>${esc(fd.nameZh)} (${fd.costGold}金)</option>`
          )
          .join('');

        return `
          <article class="v11-mount-card ${m.unlocked ? 'is-unlocked' : 'is-locked'} ${isRidingThis || isPackFollowingThis ? 'is-active-mount' : ''}">
            <div class="v11-mount-card-top">
              <div class="v19-voxel-badge-box" style="position:relative;">
                ${voxImg(m.id, 56)}
                <span class="v11-mount-domain-tag ${isAerial ? 'is-aerial' : 'is-land'}">${domainTagZh}</span>
              </div>
              <div class="v11-mount-info-col">
                <div class="v11-mount-name-row">
                  <strong>${esc(m.nameZh)}</strong>
                  <span class="v11-bond-pill">${mountRapportZh}</span>
                </div>
                <div class="v15-mount-utility-headline">${esc(prof.headlineZh)}</div>
                <p class="v15-mount-road-desc">${esc(prof.roadTerrainUseZh)}</p>
                <div class="v13-clean-meta-pills tabular-nums">
                  <span class="v13-clean-stat-chip">${esc(prof.roleBadgeZh)}</span>
                  <span class="v13-clean-stat-chip">极速 ${Number(topSpeed || 2.65).toFixed(2)}倍</span>
                  <span class="v13-clean-stat-chip">${esc(ceilTxt)}</span>
                  ${Number(m.carryWeightBonusKg || 0) > 0 ? `<span class="v13-clean-stat-chip">负重 +${Number(m.carryWeightBonusKg)}kg</span>` : ''}
                  ${Number(m.tradeProfitBonusPct || 0) > 0 ? `<span class="v13-clean-stat-chip">跑商 +${Number(m.tradeProfitBonusPct)}%</span>` : ''}
                </div>
                <div class="v11-mount-feed-row" style="margin-top:10px;">
                  <select class="v10-market-select v11-feed-select" data-mount-feed-select="${esc(m.id)}" aria-label="择取草料">
                    ${feedOpts}
                  </select>
                  <button type="button" class="crpg-brass-btn v10-xs-btn" data-mount-action="feed" data-mount-id="${esc(m.id)}">
                    <span>饲喂</span>
                  </button>
                </div>
              </div>
            </div>

            <footer class="v11-mount-card-footer">
              ${
                m.unlocked
                  ? isRidingThis
                    ? `<button type="button" class="crpg-brass-btn v10-gilded-turnin-btn" data-mount-action="dismount">
                        <span>收缰下鞍</span>
                      </button>`
                    : `<button type="button" class="crpg-brass-btn btn-crimson v10-gilded-turnin-btn" data-mount-action="mount-up" data-mount-id="${esc(m.id)}">
                        ${voxImg('mount_griffon_call', 16)}
                        <span>唤骑上鞍 [B]</span>
                      </button>`
                  : `
                    <button type="button" class="crpg-brass-btn" data-mount-action="purchase" data-mount-id="${esc(m.id)}" title="${esc(unlockBadge)}">
                      ${voxImg('icon_coin', 14)}
                      <span>${esc(m.unlockCostGold > 0 ? `申领配鞍 (${m.unlockCostGold}金)` : unlockBadge || '申领配鞍')}</span>
                    </button>
                  `
              }
              ${
                canPack && m.unlocked
                  ? `<button
                      type="button"
                      class="crpg-brass-btn ${isPackFollowingThis ? 'v10-gilded-turnin-btn' : ''}"
                      data-toggle-pack-beast="${esc(m.id)}"
                      aria-pressed="${isPackFollowingThis ? 'true' : 'false'}"
                    >
                      <span>${isPackFollowingThis ? '伴走同行中（点击收歇）' : '设为随行驮畜伴走'}</span>
                    </button>`
                  : ''
              }
            </footer>
          </article>
        `;
      })
      .join('');

    this.dom.mountStableModal.innerHTML = `
      <div class="v10-modal-panel v11-mount-stable-panel v12-diegetic-shell v12-leather-tome-modal" role="dialog" aria-label="皇家坐骑与役畜缰绳栏">
        ${renderIronCornerBracketsHtml()}
        ${safeCornerFiligree('v10-panel-filigree')}

        <header class="v10-modal-header v12-oak-crossbeam-header">
          <div class="v10-guild-title-cluster">
            <span class="v12-crest-brass-bezel">${voxImg('mount_griffon_call', 40)}</span>
            <div>
              <h2 class="v12-engraved-main-title">皇家坐骑与役畜缰绳栏</h2>
            </div>
          </div>
          <div class="v10-header-right-actions">
            <span class="v12-coffer-plaque">${voxImg('icon_coin', 17)}<strong class="tabular-nums">${Math.round(mView.gold)} 金</strong></span>
            ${
              mView.isMounted
                ? `<button type="button" class="crpg-brass-btn" data-mount-action="dismount"><span>收缰下鞍</span></button>`
                : ''
            }
            ${renderCrpgCloseMedallionBtnHtml('data-mount-action="close"', '合上坐骑名录')}
          </div>
        </header>

        ${this._mountFeedbackMsg ? `<div class="v10-trade-feedback-strip">${esc(this._mountFeedbackMsg)}</div>` : ''}

        <nav class="v10-subtab-bar" aria-label="缰绳与天穹浮岛分册">
          <button type="button" class="v10-subtab-btn ${this._mountTab === 'stables' ? 'is-active' : ''}" data-mount-tab="stables">
            ${voxImg('mount_griffon_call', 18)}<span>交通坐骑与役畜 (${mView.mounts.length})</span>
          </button>
          <button type="button" class="v10-subtab-btn ${this._mountTab === 'sky_islands' ? 'is-active' : ''}" data-mount-tab="sky_islands">
            ${voxImg('sky_island', 18)}<span>云端浮空十岛 (${mView.floatingIslands.length})</span>
          </button>
        </nav>

        <div class="v10-modal-body v12-walnut-scroll">
          ${
            this._mountTab === 'sky_islands'
              ? this._buildSkyIslandsArchipelagoTabHtml(mView)
              : `${packCompanionBannerHtml}<div class="v11-mount-grid">${cardsHtml}</div>`
          }
        </div>
      </div>
    `;
  }

  _buildSkyIslandsArchipelagoTabHtml(mView) {
    const islands = Array.isArray(mView.floatingIslands) && mView.floatingIslands.length > 0
      ? mView.floatingIslands
      : CANONICAL_TEN_FLOATING_ISLANDS;

    const cards = islands
      .map((isl) => {
        const wx = Number(isl.worldX ?? isl.x ?? 64);
        const wy = Number(isl.deckY ?? 42.0);
        const wz = Number(isl.worldZ ?? isl.z ?? -332);
        const spanM = Math.round(Number(isl.spanMeters || 38));
        const isMain = Boolean(isl.isMainPantheon);
        const visited = Boolean(isl.discovered || isl.chestOpened);

        return `
          <article class="v13-sky-island-card ${isMain ? 'is-pantheon-main' : ''}">
            <div>
              <div class="v13-sic-head">
                <div class="v13-sic-title-group">
                  ${voxImg('sky_island', 26)}
                  <div>
                    <strong>${esc(concisePlaceTitle(isl.nameZh, 15))}</strong>
                    <small>${esc(isl.archetypeZh || '云端白玉浮空岛')}</small>
                  </div>
                </div>
                <span class="v13-sic-state-pill ${visited ? 'is-lit' : ''}">${visited ? '已登临' : '云海待探'}</span>
              </div>
              <div class="v13-clean-meta-pills tabular-nums" style="margin-top:12px;">
                <span class="v13-clean-stat-chip">高程 +${wy.toFixed(1)}m</span>
                <span class="v13-clean-stat-chip">跨度 ${spanM}m</span>
              </div>
            </div>
            <footer class="v13-sic-foot">
              <small class="tabular-nums" style="color:#cbd5e1;">坐标 ${Math.round(wx)}m, ${Math.round(wz)}m</small>
              <button
                type="button"
                class="crpg-brass-btn ${isMain ? 'btn-crimson v10-gilded-turnin-btn' : ''} v10-xs-btn"
                data-mount-action="focus-island"
                data-focus-x="${wx.toFixed(1)}"
                data-focus-y="${wy.toFixed(1)}"
                data-focus-z="${wz.toFixed(1)}"
                data-focus-title="${esc(isl.nameZh)}"
              >
                <span>镜头巡览</span>
              </button>
            </footer>
          </article>
        `;
      })
      .join('');

    return `<div class="v13-sky-islands-grid">${cards}</div>`;
  }

  _onMountModalChange(e) {
    const sel = e.target.closest('[data-mount-feed-select]');
    if (!sel) return;
    const mountId = sel.getAttribute('data-mount-feed-select');
    if (mountId) this._selectedFeedByMount[mountId] = sel.value;
  }

  _onMountModalClick(e) {
    if (e.target === this.dom.mountStableModal) {
      this.closeMountStableModal();
      return;
    }
    const tabBtn = e.target.closest('[data-mount-tab]');
    if (tabBtn) {
      this._mountTab = tabBtn.getAttribute('data-mount-tab') || 'stables';
      this.renderMountStableModal();
      return;
    }
    const packToggleBtn = e.target.closest('[data-toggle-pack-beast]');
    if (packToggleBtn) {
      const beastId = packToggleBtn.getAttribute('data-toggle-pack-beast') || 'pack_donkey';
      const mView = this._normalizeMountStableView(this._mountData);
      const nextEnable = !(mView.packEnabled && mView.packBeastId === beastId);
      this._packBeastCompanionState = {
        enabled: nextEnable,
        beastId: nextEnable ? beastId : null
      };
      if (this._mountData && typeof this._mountData === 'object' && typeof this._mountData.mountUp !== 'function') {
        this._mountData.packCompanion = {
          enabled: nextEnable,
          beastId: nextEnable ? beastId : null
        };
      }
      const cb = this._cb(this._mountCallbacks, 'onTogglePackBeast');
      let res = null;
      if (cb) {
        res = cb(beastId, nextEnable);
      }
      if (mView.ctrl && typeof mView.ctrl.setPackBeastCompanion === 'function') {
        res = mView.ctrl.setPackBeastCompanion(nextEnable, beastId) || res;
      }
      const beastCat = MOUNT_CATALOG[beastId] || MOUNT_CATALOG.pack_donkey;
      const carryKg = Number(beastCat?.carryWeightBonusKg || (beastId === 'bactrian_pack_camel' ? 105 : 90));
      const profitPct = Number(beastCat?.tradeProfitBonusPct || (beastId === 'bactrian_pack_camel' ? 24 : 18));
      if (this.hud && typeof this.hud.updateTransportAndRoadHud === 'function') {
        this.hud.updateTransportAndRoadHud({
          packBeastHired: true,
          packBeastEnabled: nextEnable,
          packBeastId: nextEnable ? beastId : 'pack_donkey',
          carryBonusKg: carryKg
        });
      }
      this._mountFeedbackMsg = sanitizeDiegeticProse(
        res?.messageZh ||
          (nextEnable
            ? `已唤出「${beastCat?.nameZh || '灰耳行商驮驴'}」背挂货篓摇铃随队同行：山地野路零减速，队伍负重 +${carryKg}kg，跑商利润 +${profitPct}%！`
            : '已令随行驮畜卸下货篓回栏歇息。')
      );
      this._notify(this._mountFeedbackMsg);
      if (mView.ctrl && typeof mView.ctrl.getHudSnapshot === 'function') {
        this.updateMountFlightHud(mView.ctrl.getHudSnapshot(), this._mountCallbacks);
      }
      this.renderMountStableModal();
      return;
    }
    const actBtn = e.target.closest('[data-mount-action]');
    if (!actBtn) return;
    const act = actBtn.getAttribute('data-mount-action');
    const mountId = actBtn.getAttribute('data-mount-id');
    const mView = this._normalizeMountStableView(this._mountData);

    if (act === 'close') {
      this.closeMountStableModal();
      return;
    }
    if (act === 'focus-island') {
      const fx = Number(actBtn.getAttribute('data-focus-x') || 64);
      const fy = Number(actBtn.getAttribute('data-focus-y') || 46.5);
      const fz = Number(actBtn.getAttribute('data-focus-z') || -332);
      const title = actBtn.getAttribute('data-focus-title') || '云端浮空仙岛';
      this.closeMountStableModal();
      const fn = this._cb(this._mountCallbacks, 'onFocusAtlasPoint');
      if (fn) fn(fx, fz, title);
      triggerAtlas3DCameraTour({ x: fx, y: fy, z: fz, scaleKey: 'sky_island', title, sourceEl: actBtn });
      return;
    }
    if (act === 'mount-up' && mountId) {
      const fn = this._cb(this._mountCallbacks, 'onMountUp');
      this.closeMountStableModal();
      if (fn) fn(mountId);
      else if (mView.ctrl) {
        mView.ctrl.mountUp(mountId);
        this.updateMountFlightHud(mView.ctrl.getHudSnapshot(), this._mountCallbacks);
      }
      return;
    }
    if (act === 'dismount') {
      const fn = this._cb(this._mountCallbacks, 'onDismount');
      if (fn) fn();
      else mView.ctrl?.dismount?.();
      this.updateMountFlightHud(null);
      this.renderMountStableModal();
      return;
    }
    if (act === 'feed' && mountId) {
      const feedId =
        this._selectedFeedByMount[mountId] ||
        MOUNT_CATALOG[mountId]?.favoriteFeedId ||
        'feed_sweet_clover_hay';
      const fn = this._cb(this._mountCallbacks, 'onFeedMount');
      const res = fn ? fn(mountId, feedId) : mView.ctrl?.feedMountInPasture?.(mountId, feedId);
      this._mountFeedbackMsg = sanitizeDiegeticProse(
        res?.messageZh ||
          `已向「${MOUNT_CATALOG[mountId]?.nameZh || mountId}」饲喂草料，亲和提升！`
      );
      this._notify(this._mountFeedbackMsg);
      this.renderMountStableModal();
      return;
    }
    if (act === 'purchase' && mountId) {
      const fn = this._cb(this._mountCallbacks, 'onPurchaseMount');
      const res = fn ? fn(mountId) : mView.ctrl?.unlockByQuartermasterPurchase?.(mountId, mView.gold);
      this._mountFeedbackMsg = sanitizeDiegeticProse(
        res?.messageZh || `已申领「${MOUNT_CATALOG[mountId]?.nameZh || mountId}」配鞍契书！`
      );
      this._notify(this._mountFeedbackMsg);
      this.renderMountStableModal();
    }
  }

  /**
   * 60FPS Zero-Flicker Partial DOM Updater for Bottom-Left Mount & High-Altitude Flight Altimeter.
   */
  updateMountFlightHud(mountSnapshot = null, callbacks = {}) {
    const host = this.dom.mountFlightHud;
    if (!host) return;
    if (callbacks && Object.keys(callbacks).length > 0) {
      this._mountHudCallbacks = { ...this._mountHudCallbacks, ...callbacks };
    }
    const snap =
      typeof mountSnapshot?.getHudSnapshot === 'function'
        ? mountSnapshot.getHudSnapshot()
        : mountSnapshot;
    if (!snap || !snap.isMounted) {
      host.classList.add('is-hidden');
      return;
    }

    if (!this._mountFlightRefs || !host.firstElementChild) {
      host.innerHTML = `
        <div class="v11-flight-altimeter-card brass-etched-frame">
          <div class="v11-flight-top-row">
            <span class="v11-flight-icon" data-mref="icon">${voxImg('mount_griffon_call', 24)}</span>
            <div class="v11-flight-meta">
              <strong data-mref="mountName">皇家白羽狮鹫</strong>
              <div class="v11-flight-mode-line">
                <span class="v11-flight-state-pill" data-mref="modeLabel">巡天翱翔</span>
                <span class="v11-flight-speed-pill tabular-nums" data-mref="speedMult">2.95倍</span>
              </div>
            </div>
          </div>

          <div class="v11-agl-gauge-row">
            <div class="v11-agl-label-line tabular-nums">
              <span>离地高度</span>
              <strong data-mref="aglText">+0.0m / +32.0m</strong>
            </div>
            <div class="v11-agl-bar-track">
              <div class="v11-agl-bar-fill" data-mref="aglFill" style="width:0%"></div>
            </div>
          </div>

          <div class="v11-flight-btns-row">
            <button type="button" class="crpg-brass-btn btn-crimson v10-xs-btn" data-flight-cmd="ascend" data-mref="ascendBtn">
              <span>拔升 [Space]</span>
            </button>
            <button type="button" class="crpg-brass-btn v10-xs-btn" data-flight-cmd="descend" data-mref="descendBtn">
              <span>滑降 [C]</span>
            </button>
            <button type="button" class="crpg-brass-btn v10-xs-btn" data-flight-cmd="open-stable">
              <span>换骑 [B]</span>
            </button>
            <button type="button" class="crpg-brass-btn v10-xs-btn" data-flight-cmd="dismount">
              <span>下鞍</span>
            </button>
          </div>
        </div>
      `;
      const q = (s) => host.querySelector(s);
      this._mountFlightRefs = {
        icon: q('[data-mref="icon"]'),
        mountName: q('[data-mref="mountName"]'),
        modeLabel: q('[data-mref="modeLabel"]'),
        speedMult: q('[data-mref="speedMult"]'),
        aglText: q('[data-mref="aglText"]'),
        aglFill: q('[data-mref="aglFill"]'),
        ascendBtn: q('[data-mref="ascendBtn"]'),
        descendBtn: q('[data-mref="descendBtn"]'),
        lastMountId: ''
      };
    }

    host.classList.remove('is-hidden');
    const refs = this._mountFlightRefs;
    const mId = snap.activeMountId || 'mount_morningstar_warhorse';
    const cat = MOUNT_CATALOG[mId] || {};
    const mName = sanitizeDiegeticProse(snap.activeMountNameZh || cat.nameZh || '皇家战骑');
    const canFly = Boolean(snap.canFly ?? cat.canFly);
    const canGlide = Boolean(cat.canGlideJump || canFly);
    const ceilCap = Number(MAX_FLIGHT_ALTITUDE_AGL || LEGACY_MAX_FLIGHT_ALTITUDE_AGL || 65);
    const agl = clamp(Number(snap.altitudeAgl ?? 0), 0, ceilCap);
    const maxAgl = Number(snap.maxAltitudeAgl || cat.maxAltitudeAgl || (canFly ? ceilCap : canGlide ? 4.2 : 0));
    const aglPct = maxAgl > 0 ? clamp((agl / maxAgl) * 100, 0, 100) : 0;
    const mult = Number(snap.speedMultiplier || (agl > 1 ? cat.airCruiseMultiplier : cat.gallopSpeedMultiplier) || 1.85);

    if (refs.lastMountId !== mId) {
      refs.lastMountId = mId;
      refs.icon.innerHTML = voxImg('mount_griffon_call', 24);
    }
    if (refs.mountName.textContent !== mName) refs.mountName.textContent = mName;

    const fMode = String(snap.flightMode || (agl > 0.6 ? FLIGHT_MODES.AIRBORNE : FLIGHT_MODES.GROUNDED));
    const modeZh =
      fMode === 'AIRBORNE'
        ? '巡天翱翔'
        : fMode === 'GLIDE_LEAP'
          ? '乘风滑翔'
          : snap.isSprinting
            ? '纵缰疾驰'
            : '稳健策骑';
    if (refs.modeLabel.textContent !== modeZh) refs.modeLabel.textContent = modeZh;
    refs.modeLabel.classList.toggle('is-airborne', fMode === 'AIRBORNE');

    const multStr = `${mult.toFixed(2)}倍`;
    if (refs.speedMult.textContent !== multStr) refs.speedMult.textContent = multStr;

    const aglStr = maxAgl > 0 ? `+${agl.toFixed(1)}m / +${maxAgl.toFixed(1)}m` : `+${agl.toFixed(1)}m`;
    if (refs.aglText.textContent !== aglStr) refs.aglText.textContent = aglStr;
    refs.aglFill.style.width = `${aglPct.toFixed(1)}%`;

    refs.ascendBtn.classList.toggle('is-hidden', !canGlide);
    refs.descendBtn.classList.toggle('is-hidden', !canFly);
  }

  _onMountFlightHudClick(e) {
    const btn = e.target.closest('[data-flight-cmd]');
    if (!btn) return;
    const cmd = btn.getAttribute('data-flight-cmd');
    if (cmd === 'ascend') {
      this._cb(this._mountHudCallbacks, 'onAscend')?.();
    } else if (cmd === 'descend') {
      this._cb(this._mountHudCallbacks, 'onDescend')?.();
    } else if (cmd === 'open-stable') {
      const fn = this._cb(this._mountHudCallbacks, 'onOpenStable');
      if (fn) fn();
      else this.openMountStableModal(this._mountData, this._mountCallbacks);
    } else if (cmd === 'dismount') {
      this._cb(this._mountHudCallbacks, 'onDismount')?.();
    }
  }

  /* ==========================================================================
   * 4. 【向阳河湾田园农牧皮装手账】
   * ========================================================================== */

  openHomesteadModal(homesteadViewData = {}, callbacks = {}) {
    if (!this.dom.homesteadModal) return;
    ensureV12DiegeticStylesInjected();
    ensureV13ExpansionMinimalStyles();
    this._closeSiblingFullscreenModals('homestead');
    this._homesteadData = homesteadViewData || {};
    if (callbacks && Object.keys(callbacks).length > 0) {
      this._homesteadCallbacks = { ...this._homesteadCallbacks, ...callbacks };
    }
    this._homesteadModalOpen = true;
    this.dom.homesteadModal.classList.remove('is-hidden');
    this.renderHomesteadModal();
  }

  closeHomesteadModal() {
    this._homesteadModalOpen = false;
    if (this.dom.homesteadModal) {
      this.dom.homesteadModal.classList.add('is-hidden');
    }
    const fn = this._cb(this._homesteadCallbacks, 'onCloseHomestead');
    if (fn) fn();
  }

  toggleHomesteadModal(homesteadViewData = {}, callbacks = {}) {
    if (this._homesteadModalOpen) {
      this.closeHomesteadModal();
    } else {
      this.openHomesteadModal(homesteadViewData, callbacks);
    }
    return this._homesteadModalOpen;
  }

  isHomesteadModalOpen() {
    return Boolean(this._homesteadModalOpen);
  }

  _normalizeHomesteadView(raw = {}) {
    const sys =
      typeof raw?.getHudSnapshot === 'function'
        ? raw
        : typeof raw?.farmingSystem?.getHudSnapshot === 'function'
          ? raw.farmingSystem
          : typeof raw?.homestead?.getHudSnapshot === 'function'
            ? raw.homestead
            : null;
    const snap = sys ? sys.getHudSnapshot() : raw?.snapshot || (raw?.plots ? raw : this._previewFarm.getHudSnapshot());
    return {
      sys: sys || this._previewFarm,
      snap,
      siteName: concisePlaceTitle(raw?.siteName || HOMESTEAD_SITES[0]?.name || '向阳河湾庄园', 14),
      gold: Number(raw?.gold ?? snap?.goldBalanceGp ?? 350),
      farmingLevel: Number(snap?.farmingLevel ?? 1),
      seasonId: String(snap?.seasonId || 'spring'),
      isRaining: Boolean(snap?.isRaining),
      fodderUnits: Number(snap?.fodderUnits ?? 40),
      plots: Array.isArray(snap?.plots) ? snap.plots : this._previewFarm.getHudSnapshot().plots,
      livestock: Array.isArray(snap?.livestock) ? snap.livestock : this._previewFarm.getHudSnapshot().livestock,
      seedInventory: snap?.seedInventory || {},
      fertilizerInventory: snap?.fertilizerInventory || {}
    };
  }

  renderHomesteadModal() {
    if (!this.dom.homesteadModal || !this._homesteadModalOpen) return;
    const h = this._normalizeHomesteadView(this._homesteadData);
    const sDef = SEASON_DEFINITIONS[h.seasonId] || SEASON_DEFINITIONS.spring;

    this.dom.homesteadModal.innerHTML = `
      <div class="v10-modal-panel v11-homestead-panel v12-diegetic-shell v12-leather-tome-modal" role="dialog" aria-label="向阳河湾农牧手账">
        ${renderIronCornerBracketsHtml()}
        ${safeCornerFiligree('v10-panel-filigree')}

        <header class="v10-modal-header v12-oak-crossbeam-header">
          <div class="v10-guild-title-cluster">
            <span class="v12-crest-brass-bezel">${voxImg('sys_homestead_barn', 40)}</span>
            <div>
              <h2 class="v12-engraved-main-title">${esc(h.siteName)}</h2>
            </div>
          </div>
          <div class="v10-header-right-actions">
            <span class="v12-coffer-plaque">${voxImg('sys_seasons_wheel', 16)} <span>${esc(sDef.nameZh)}</span></span>
            <span class="v12-coffer-plaque tabular-nums">牧草 ×${h.fodderUnits}</span>
            <span class="v12-coffer-plaque">${voxImg('icon_coin', 17)}<strong class="tabular-nums">${Math.round(h.gold)} 金</strong></span>
            ${renderCrpgCloseMedallionBtnHtml('data-home-action="close"', '合上庄园手账')}
          </div>
        </header>

        ${this._homesteadFeedbackMsg ? `<div class="v10-trade-feedback-strip">${esc(this._homesteadFeedbackMsg)}</div>` : ''}

        <nav class="v10-subtab-bar" aria-label="庄园分栏">
          <button type="button" class="v10-subtab-btn ${this._homesteadTab === 'farmland' ? 'is-active' : ''}" data-home-tab="farmland">
            ${voxImg('sys_homestead_barn', 18)}<span>沃土良田 (${h.plots.length})</span>
          </button>
          <button type="button" class="v10-subtab-btn ${this._homesteadTab === 'pasture' ? 'is-active' : ''}" data-home-tab="pasture">
            ${voxImg('icon_livestock_cow', 18)}<span>围栏牧场 (${h.livestock.length})</span>
          </button>
          <button type="button" class="v10-subtab-btn ${this._homesteadTab === 'artisan_seeds' ? 'is-active' : ''}" data-home-tab="artisan_seeds">
            ${voxImg('sys_banquet_platter', 18)}<span>岩窖与良种</span>
          </button>
        </nav>

        <div class="v10-modal-body v11-homestead-body v12-walnut-scroll">
          ${
            this._homesteadTab === 'farmland'
              ? this._buildHomesteadFarmlandTabHtml(h)
              : this._homesteadTab === 'pasture'
                ? this._buildHomesteadPastureTabHtml(h)
                : this._buildHomesteadArtisanAndSeedsTabHtml(h)
          }
        </div>
      </div>
    `;
  }

  _buildHomesteadFarmlandTabHtml(h) {
    const seedOptions = CROP_LIST.map((c) => {
      const stock = Number(h.seedInventory[c.id] ?? 0);
      const inSeason = Array.isArray(c.preferredSeasons) && c.preferredSeasons.includes(h.seasonId);
      return `<option value="${esc(c.id)}" ${c.id === this._selectedSeedCropId ? 'selected' : ''}>${esc(c.name)} (×${stock}${inSeason ? ' 应季' : ''})</option>`;
    }).join('');

    const fertOptions = Object.values(FERTILIZER_CATALOG)
      .map((f) => {
        const stock = Number(h.fertilizerInventory[f.id] ?? 0);
        return `<option value="${esc(f.id)}" ${f.id === this._selectedFertilizerId ? 'selected' : ''}>${esc(f.name)} (×${stock})</option>`;
      })
      .join('');

    const plotsHtml = h.plots
      .slice(0, 12)
      .map((p, idx) => {
        const pIdx = Number(p.plotIndex ?? idx);
        const hasCrop = Boolean(p.cropId);
        const cropDef = hasCrop ? CROP_CATALOG[p.cropId] || {} : null;
        const pct = clamp(Number(p.growthProgressPct ?? 0), 0, 100);
        const ready = Boolean(p.readyToHarvest || pct >= 100);
        const isWet = Boolean(p.isWet || Number(p.moisture ?? 0) >= 45);
        const inSeason = Boolean(
          p.inSeason ?? (cropDef && Array.isArray(cropDef.preferredSeasons) && cropDef.preferredSeasons.includes(h.seasonId))
        );

        return `
          <article class="v11-plot-card ${ready ? 'is-ready-harvest' : hasCrop ? 'is-growing' : 'is-empty-soil'} ${isWet ? 'is-wet-soil' : 'is-dry-soil'}">
            <div class="v11-plot-card-head">
              <span class="v11-plot-num tabular-nums">第 ${pIdx + 1} 垄</span>
              <div class="v11-plot-badges">
                <span class="v11-moisture-pill ${isWet ? 'is-wet' : 'is-dry'}">${isWet ? '湿润' : '待灌'}</span>
                ${hasCrop && inSeason ? `<span class="v11-season-boost-pill">应季</span>` : ''}
              </div>
            </div>

            <div class="v11-plot-main">
              <span class="v11-plot-crop-icon">
                ${
                  hasCrop
                    ? voxImg(p.cropId, 30)
                    : voxImg('icon_watering_can', 26)
                }
              </span>
              <div class="v11-plot-meta">
                <strong>${esc(hasCrop ? p.cropName || cropDef?.name || '嘉禾' : '空置沃土')}</strong>
              </div>
            </div>

            <div class="v11-plot-progress-track">
              <div class="v11-plot-progress-fill ${ready ? 'is-ready' : ''}" style="width:${hasCrop ? pct.toFixed(1) : '0'}%"></div>
              <span class="v11-plot-progress-label tabular-nums">${hasCrop ? (ready ? '可收获' : `${Math.round(pct)}%`) : '待播种'}</span>
            </div>

            <footer class="v11-plot-actions">
              ${
                !hasCrop
                  ? `<button type="button" class="crpg-brass-btn btn-crimson v10-xs-btn" data-home-action="plant-plot" data-plot-idx="${pIdx}">
                      <span>播种</span>
                    </button>`
                  : ready
                    ? `<button type="button" class="crpg-brass-btn v10-gilded-turnin-btn v10-xs-btn" data-home-action="harvest-plot" data-plot-idx="${pIdx}">
                        <span>刈收</span>
                      </button>`
                    : `
                      <button type="button" class="crpg-brass-btn v10-xs-btn" data-home-action="water-plot" data-plot-idx="${pIdx}">
                        <span>浇灌</span>
                      </button>
                      <button type="button" class="crpg-brass-btn v10-xs-btn" data-home-action="fertilize-plot" data-plot-idx="${pIdx}">
                        <span>施肥</span>
                      </button>
                    `
              }
            </footer>
          </article>
        `;
      })
      .join('');

    return `
      <div class="v11-homestead-toolbar">
        <div class="v11-homestead-selectors">
          <label>
            <span>良种</span>
            <select class="v10-market-select" data-home-select="seedCrop">${seedOptions}</select>
          </label>
          <label>
            <span>灵肥</span>
            <select class="v10-market-select" data-home-select="fertilizer">${fertOptions}</select>
          </label>
        </div>
        <div class="v11-homestead-bulk-btns">
          <button type="button" class="crpg-brass-btn" data-home-action="water-all">
            <span>全田灌溉</span>
          </button>
          <button type="button" class="crpg-brass-btn btn-crimson v10-gilded-turnin-btn" data-home-action="harvest-all">
            <span>一键丰收</span>
          </button>
        </div>
      </div>

      <div class="v11-plots-grid-3x4">${plotsHtml}</div>
    `;
  }

  _buildHomesteadPastureTabHtml(h) {
    const animalCards = h.livestock
      .map((an) => {
        const spDef = LIVESTOCK_CATALOG[an.speciesId] || {};
        const aff = clamp(Number(an.affection ?? 35), 0, 100);
        const ready = Boolean(an.productReady);
        const pastureDemeanorZh = aff >= 75 ? '毛色油亮，见人便亲昵凑近' : aff >= 45 ? '悠然反刍，神态安适温顺' : '安静踱步，渐渐熟稔牧栏';
        return `
          <article class="v11-livestock-card ${ready ? 'is-product-ready' : ''}">
            <div class="v11-livestock-top">
              <div class="v19-voxel-badge-box">
                ${voxImg({ id: an.speciesId, nameZh: an.speciesName || spDef.name }, 48)}
              </div>
              <div class="v11-livestock-meta">
                <div class="v11-livestock-name-line">
                  <strong>${esc(an.nicknameZh || an.speciesName || spDef.name)}</strong>
                  <span class="v11-feed-status-chip ${an.isFed ? 'is-fed' : 'is-hungry'}">${an.isFed ? '已饱食' : '待添草'}</span>
                </div>
                <small>出产：<strong>${esc(an.expectedProductName || spDef.productName || '农庄鲜产')}</strong></small>
                <div class="v19-slim-digest" style="margin-top:4px;">${esc(pastureDemeanorZh)}</div>
              </div>
            </div>
            <footer class="v11-livestock-actions">
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-home-action="pet-one" data-uid="${esc(an.uid)}">
                <span>安抚</span>
              </button>
              ${
                ready
                  ? `<button type="button" class="crpg-brass-btn v10-gilded-turnin-btn v10-xs-btn" data-home-action="collect-one" data-uid="${esc(an.uid)}">
                      <span>${esc(an.interactionVerbZh || spDef.interactionVerbZh || '采收')}</span>
                    </button>`
                  : `<span class="v11-producing-hint">蓄产中</span>`
              }
            </footer>
          </article>
        `;
      })
      .join('');

    const buyLivestockHtml = LIVESTOCK_LIST.map(
      (sp) => `
        <div class="v11-buy-species-card">
          <div class="v11-buy-species-top">
            ${voxImg(sp.id, 24)}
            <div>
              <strong>${esc(sp.name)}</strong>
              <small>产 ${esc(sp.productName)}</small>
            </div>
          </div>
          <button type="button" class="crpg-brass-btn v10-xs-btn" data-home-action="buy-livestock" data-species-id="${esc(sp.id)}">
            <span class="tabular-nums">引种 (${sp.buyPriceGp}金)</span>
          </button>
        </div>
      `
    ).join('');

    return `
      <div class="v11-homestead-toolbar">
        <div class="v11-pasture-summary">
          <strong>在栏生灵 ${h.livestock.length}</strong> ｜ 牧草 ×${h.fodderUnits}
        </div>
        <div class="v11-homestead-bulk-btns">
          <button type="button" class="crpg-brass-btn" data-home-action="feed-all">
            <span>全栏添草</span>
          </button>
          <button type="button" class="crpg-brass-btn" data-home-action="pet-all">
            <span>全栏安抚</span>
          </button>
          <button type="button" class="crpg-brass-btn btn-crimson v10-gilded-turnin-btn" data-home-action="collect-all">
            <span>一键采收</span>
          </button>
        </div>
      </div>

      <div class="v11-livestock-grid">${animalCards}</div>

      <section class="v11-buy-livestock-box">
        <h4>引种名录</h4>
        <div class="v11-buy-species-grid">${buyLivestockHtml}</div>
      </section>
    `;
  }

  _buildHomesteadArtisanAndSeedsTabHtml(h) {
    const artisanCards = Object.values(HOMESTEAD_ARTISAN_RECIPES)
      .map(
        (ar) => `
        <article class="v11-artisan-card">
          <div class="v11-artisan-info">
            ${voxImg(ar.id.includes('cheese') ? 'icon_ing_cheese' : ar.id.includes('ale') ? 'icon_trade_firewine' : 'icon_crop_wheat', 30)}
            <div>
              <strong>${esc(ar.name)}</strong>
            </div>
          </div>
          <button type="button" class="crpg-brass-btn btn-crimson" data-home-action="process-artisan" data-recipe-id="${esc(ar.id)}">
            <span>入窖精酿</span>
          </button>
        </article>
      `
      )
      .join('');

    const seedShopCards = CROP_LIST.map((c) => {
      const owned = Number(h.seedInventory[c.id] ?? 0);
      const seasonsLabel = (c.preferredSeasons || [])
        .map((sid) => SEASON_DEFINITIONS[sid]?.nameZh || sid)
        .join('/');
      return `
        <div class="v11-seed-shop-item">
          <div class="v11-seed-shop-meta">
            ${voxImg(c.id, 22)}
            <div>
              <strong>${esc(c.name)} <small class="tabular-nums">(×${owned})</small></strong>
              <small>${esc(seasonsLabel || '四时')}</small>
            </div>
          </div>
          <button type="button" class="crpg-brass-btn v10-xs-btn" data-home-action="buy-seeds" data-crop-id="${esc(c.id)}" data-qty="3">
            <span class="tabular-nums">×3 (${c.seedPriceGp * 3}金)</span>
          </button>
        </div>
      `;
    }).join('');

    const fertShopCards = Object.values(FERTILIZER_CATALOG)
      .map((f) => {
        const owned = Number(h.fertilizerInventory[f.id] ?? 0);
        return `
          <div class="v11-seed-shop-item">
            <div class="v11-seed-shop-meta">
              ${voxImg('icon_fertilizer_warmstone', 22)}
              <div>
                <strong>${esc(f.name)} <small class="tabular-nums">(×${owned})</small></strong>
              </div>
            </div>
            <button type="button" class="crpg-brass-btn v10-xs-btn" data-home-action="buy-fert" data-fert-id="${esc(f.id)}" data-qty="2">
              <span class="tabular-nums">×2 (${f.priceGp * 2}金)</span>
            </button>
          </div>
        `;
      })
      .join('');

    return `
      <section class="v11-artisan-section">
        <h4>岩窖工坊</h4>
        <div class="v11-artisan-grid">${artisanCards}</div>
      </section>

      <section class="v11-seed-market-section">
        <h4>良种与灵肥</h4>
        <div class="v11-seed-shop-grid">
          ${seedShopCards}
          ${fertShopCards}
        </div>
      </section>
    `;
  }

  _onHomesteadModalChange(e) {
    const sel = e.target.closest('[data-home-select]');
    if (!sel) return;
    const kind = sel.getAttribute('data-home-select');
    if (kind === 'seedCrop') this._selectedSeedCropId = sel.value;
    else if (kind === 'fertilizer') this._selectedFertilizerId = sel.value;
  }

  _onHomesteadModalClick(e) {
    if (e.target === this.dom.homesteadModal) {
      this.closeHomesteadModal();
      return;
    }
    const tabBtn = e.target.closest('[data-home-tab]');
    if (tabBtn) {
      this._homesteadTab = tabBtn.getAttribute('data-home-tab') || 'farmland';
      this.renderHomesteadModal();
      return;
    }
    const actBtn = e.target.closest('[data-home-action]');
    if (!actBtn) return;
    const act = actBtn.getAttribute('data-home-action');
    const h = this._normalizeHomesteadView(this._homesteadData);

    if (act === 'close') {
      this.closeHomesteadModal();
      return;
    }

    let res = null;
    if (act === 'plant-plot') {
      const idx = Number(actBtn.getAttribute('data-plot-idx'));
      const fn = this._cb(this._homesteadCallbacks, 'onPlantSeed');
      res = fn ? fn(idx, this._selectedSeedCropId) : h.sys?.plantSeed?.(idx, this._selectedSeedCropId);
      this._homesteadFeedbackMsg = sanitizeDiegeticProse(res?.messageZh || `已于第 ${idx + 1} 垄播下良种！`);
    } else if (act === 'water-plot') {
      const idx = Number(actBtn.getAttribute('data-plot-idx'));
      const fn = this._cb(this._homesteadCallbacks, 'onWaterPlot');
      res = fn ? fn(idx) : h.sys?.waterPlot?.(idx);
      this._homesteadFeedbackMsg = sanitizeDiegeticProse(res?.messageZh || `已浇灌第 ${idx + 1} 垄沃土！`);
    } else if (act === 'fertilize-plot') {
      const idx = Number(actBtn.getAttribute('data-plot-idx'));
      const fn = this._cb(this._homesteadCallbacks, 'onFertilizePlot');
      res = fn ? fn(idx, this._selectedFertilizerId) : h.sys?.fertilizePlot?.(idx, this._selectedFertilizerId);
      this._homesteadFeedbackMsg = sanitizeDiegeticProse(res?.messageZh || `已向第 ${idx + 1} 垄施入灵肥！`);
    } else if (act === 'harvest-plot') {
      const idx = Number(actBtn.getAttribute('data-plot-idx'));
      const fn = this._cb(this._homesteadCallbacks, 'onHarvestPlot');
      res = fn ? fn(idx) : h.sys?.harvestPlot?.(idx);
      this._homesteadFeedbackMsg = sanitizeDiegeticProse(res?.messageZh || `已收获第 ${idx + 1} 垄作物！`);
    } else if (act === 'water-all') {
      const fn = this._cb(this._homesteadCallbacks, 'onWaterAll');
      res = fn ? fn() : h.sys?.waterAllPlots?.();
      this._homesteadFeedbackMsg = sanitizeDiegeticProse(res?.messageZh || '已引水浇透全庄良田！');
    } else if (act === 'harvest-all') {
      const fn = this._cb(this._homesteadCallbacks, 'onHarvestAll');
      res = fn ? fn() : h.sys?.harvestAllReady?.();
      this._homesteadFeedbackMsg = sanitizeDiegeticProse(res?.messageZh || '全庄熟果已丰收归仓！');
    } else if (act === 'feed-all') {
      const fn = this._cb(this._homesteadCallbacks, 'onFeedAllLivestock');
      res = fn ? fn() : h.sys?.feedAllLivestock?.();
      this._homesteadFeedbackMsg = sanitizeDiegeticProse(res?.messageZh || '全栏食槽已添满牧草！');
    } else if (act === 'pet-one') {
      const uid = actBtn.getAttribute('data-uid');
      const fn = this._cb(this._homesteadCallbacks, 'onPetLivestock');
      res = fn ? fn(uid) : h.sys?.petLivestock?.(uid);
      this._homesteadFeedbackMsg = sanitizeDiegeticProse(res?.messageZh || '安抚已毕，驯熟度提升！');
    } else if (act === 'pet-all') {
      const fn = this._cb(this._homesteadCallbacks, 'onPetAllLivestock') || this._cb(this._homesteadCallbacks, 'onPetLivestock');
      res = fn ? fn('ALL') : h.sys?.petAllLivestock?.();
      this._homesteadFeedbackMsg = sanitizeDiegeticProse(res?.messageZh || '已安抚全栏牧场生灵！');
    } else if (act === 'collect-one') {
      const uid = actBtn.getAttribute('data-uid');
      const fn = this._cb(this._homesteadCallbacks, 'onCollectLivestockProduct') || this._cb(this._homesteadCallbacks, 'onCollectAllProducts');
      res = fn ? fn(uid) : h.sys?.collectLivestockProduct?.(uid);
      this._homesteadFeedbackMsg = sanitizeDiegeticProse(res?.messageZh || '已采收牧场鲜产！');
    } else if (act === 'collect-all') {
      const fn = this._cb(this._homesteadCallbacks, 'onCollectAllProducts');
      res = fn ? fn() : h.sys?.collectAllLivestockProducts?.();
      this._homesteadFeedbackMsg = sanitizeDiegeticProse(res?.messageZh || '牧场鲜产已悉数采收归篮！');
    } else if (act === 'buy-livestock') {
      const spId = actBtn.getAttribute('data-species-id');
      const fn = this._cb(this._homesteadCallbacks, 'onBuyLivestock');
      res = fn ? fn(spId) : h.sys?.buyLivestock?.(spId);
      this._homesteadFeedbackMsg = sanitizeDiegeticProse(res?.messageZh || `新引「${LIVESTOCK_CATALOG[spId]?.name || spId}」已入栏！`);
    } else if (act === 'process-artisan') {
      const recId = actBtn.getAttribute('data-recipe-id');
      const fn = this._cb(this._homesteadCallbacks, 'onProcessArtisan');
      res = fn ? fn(recId) : h.sys?.processArtisanGoods?.(recId);
      this._homesteadFeedbackMsg = sanitizeDiegeticProse(res?.messageZh || `已精制出窖：「${HOMESTEAD_ARTISAN_RECIPES[recId]?.name || recId}」！`);
    } else if (act === 'buy-seeds') {
      const cropId = actBtn.getAttribute('data-crop-id');
      const qty = Number(actBtn.getAttribute('data-qty') || 3);
      const fn = this._cb(this._homesteadCallbacks, 'onBuySeeds');
      res = fn ? fn(cropId, qty) : h.sys?.buySeeds?.(cropId, qty);
      this._selectedSeedCropId = cropId;
      this._homesteadFeedbackMsg = sanitizeDiegeticProse(res?.messageZh || `已采买「${CROP_CATALOG[cropId]?.name || cropId}」×${qty}！`);
    } else if (act === 'buy-fert') {
      const fertId = actBtn.getAttribute('data-fert-id');
      const qty = Number(actBtn.getAttribute('data-qty') || 2);
      const fn = this._cb(this._homesteadCallbacks, 'onBuyFertilizer') || this._cb(this._homesteadCallbacks, 'onBuySeeds');
      res = fn ? fn(fertId, qty) : h.sys?.buyFertilizer?.(fertId, qty);
      this._selectedFertilizerId = fertId;
      this._homesteadFeedbackMsg = sanitizeDiegeticProse(res?.messageZh || `已采买「${FERTILIZER_CATALOG[fertId]?.name || fertId}」×${qty}！`);
    }

    if (this._homesteadFeedbackMsg) this._notify(this._homesteadFeedbackMsg);
    this.renderHomesteadModal();
  }

  /* ==========================================================================
   * 5. 【地平线奇遇火漆卷宗、口传秘技古卷、圆桌红利与四国邦交册】
   * ========================================================================== */

  openEncounterModal(encounterViewData = {}, callbacks = {}) {
    if (!this.dom.encounterModal) return;
    ensureV12DiegeticStylesInjected();
    ensureV13ExpansionMinimalStyles();
    this._closeSiblingFullscreenModals('encounter');
    this._encounterData = encounterViewData || {};
    if (callbacks && Object.keys(callbacks).length > 0) {
      this._encounterCallbacks = { ...this._encounterCallbacks, ...callbacks };
    }
    const reqTab = encounterViewData?.initialTab || encounterViewData?.tab || '';
    if (reqTab) {
      this._encounterTab = reqTab === 'diplomacy_15' ? 'kingdoms' : reqTab;
    } else if (encounterViewData?.focusEncounterId || encounterViewData?.encounter?.id) {
      this._selectedEncounterId = encounterViewData.focusEncounterId || encounterViewData.encounter.id;
      this._encounterTab = 'active_scroll';
    }
    this._encounterModalOpen = true;
    this.dom.encounterModal.classList.remove('is-hidden');
    this.renderEncounterModal();
  }

  openDiplomacyTreatyModal(encounterViewData = {}, callbacks = {}) {
    return this.openEncounterModal({ ...(encounterViewData || {}), initialTab: 'kingdoms' }, callbacks);
  }

  openLegendarySetsCodexModal(encounterViewData = {}, callbacks = {}) {
    return this.openEncounterModal({ ...(encounterViewData || {}), initialTab: 'legendary_sets' }, callbacks);
  }

  openSagaTapestryModal(encounterViewData = {}, callbacks = {}) {
    if (encounterViewData?.sagaId) this._selectedSagaThreadId = String(encounterViewData.sagaId);
    if (encounterViewData?.nodeId) this._selectedSagaNodeId = String(encounterViewData.nodeId);
    return this.openEncounterModal({ ...(encounterViewData || {}), initialTab: 'saga_tapestry' }, callbacks);
  }

  openStrataAndWeatherAlmanacModal(encounterViewData = {}, callbacks = {}) {
    if (encounterViewData?.floorNumber) {
      this._selectedLabyrinthStratumFloor = clamp(Number(encounterViewData.floorNumber) || 1, 1, 6);
    }
    if (encounterViewData?.weatherProfileId) {
      this._selectedV18WeatherProfileId = resolveCanonicalV18WeatherId(encounterViewData.weatherProfileId);
    }
    return this.openEncounterModal({ ...(encounterViewData || {}), initialTab: 'strata_weather_almanac' }, callbacks);
  }

  _resolveFactionWorldSimulator() {
    return (
      this._encounterData?.factionSimulator ||
      this._encounterData?.factionWorldSimulator ||
      this.hud?.app?.factionSimulator ||
      GLOBAL_FACTION_WORLD_SIMULATOR
    );
  }

  closeEncounterModal() {
    this._encounterModalOpen = false;
    if (this.dom.encounterModal) {
      this.dom.encounterModal.classList.add('is-hidden');
    }
    const fn = this._cb(this._encounterCallbacks, 'onCloseEncounterModal');
    if (fn) fn();
  }

  toggleEncounterModal(encounterViewData = {}, callbacks = {}) {
    if (this._encounterModalOpen) {
      this.closeEncounterModal();
    } else {
      this.openEncounterModal(encounterViewData, callbacks);
    }
    return this._encounterModalOpen;
  }

  isEncounterModalOpen() {
    return Boolean(this._encounterModalOpen);
  }

  _normalizeEncounterView(raw = {}) {
    const dir =
      typeof raw?.getActiveEncounters === 'function'
        ? raw
        : typeof raw?.encounterDirector?.getActiveEncounters === 'function'
          ? raw.encounterDirector
          : this._previewEncounterDirector;

    let activeList = [];
    if (raw?.encounter && typeof raw.encounter === 'object') {
      activeList = [raw.encounter];
    }
    const fromRaw = Array.isArray(raw?.activeEncounters)
      ? raw.activeEncounters
      : typeof dir.getActiveEncounters === 'function'
        ? dir.getActiveEncounters()
        : [];
    for (const item of fromRaw) {
      if (item && !activeList.some((x) => x.id === item.id)) activeList.push(item);
    }
    if (activeList.length === 0) {
      activeList = WORLD_ENCOUNTERS_CATALOG.filter((e) => e.defaultActiveOnBoot).slice(0, 6);
      if (activeList.length < 4) {
        for (const e of WORLD_ENCOUNTERS_CATALOG.slice(0, 6)) {
          if (!activeList.some((x) => x.id === e.id)) activeList.push(e);
        }
      }
    }

    if (!this._selectedEncounterId || !activeList.some((e) => e.id === this._selectedEncounterId)) {
      this._selectedEncounterId = activeList[0]?.id || '';
    }

    const learnedRaw = Array.isArray(raw?.learnedOverskills)
      ? raw.learnedOverskills
      : typeof dir.getLearnedOverskills === 'function'
        ? dir.getLearnedOverskills()
        : [];
    const learnedIds = new Set(learnedRaw.map((o) => (typeof o === 'string' ? o : o?.id)));

    const contracts = Array.isArray(raw?.contracts)
      ? raw.contracts
      : typeof dir.getActiveDiplomaticContracts === 'function'
        ? dir.getActiveDiplomaticContracts()
        : [];

    const prosperityMap =
      raw?.settlementProsperity ||
      (typeof dir.getSettlementProsperitySnapshot === 'function'
        ? dir.getSettlementProsperitySnapshot()
        : {});

    const kingdomSummary = raw?.kingdomAtlasSummary || null;

    return {
      dir,
      activeList,
      learnedIds,
      contracts,
      prosperityMap,
      kingdomSummary
    };
  }

  _registerReadingDrawerEntry(key, spec = {}) {
    if (!key) return '';
    this._readingDrawerRegistry.set(String(key), {
      key: String(key),
      iconId: resolveV19EntityVoxelIconId(spec.iconId || 'hud_chronicle_codex'),
      badgeZh: sanitizeDiegeticProse(spec.badgeZh || '手记详录'),
      titleZh: stripBookQuotes(sanitizeDiegeticProse(spec.titleZh || '手札阅读抽屉')),
      paragraphsZh: (Array.isArray(spec.paragraphsZh) ? spec.paragraphsZh : [spec.bodyZh || ''])
        .map((p) => redactAffinityLeakageZh(p))
        .filter(Boolean)
    });
    return String(key);
  }

  _buildReadingDrawerHtml(allowedPrefix = '') {
    if (!this._activeReadingDrawerKey) return '';
    if (allowedPrefix && !this._activeReadingDrawerKey.startsWith(allowedPrefix)) return '';
    const entry = this._readingDrawerRegistry.get(this._activeReadingDrawerKey);
    if (!entry) return '';
    return `
      <aside class="v19-reading-drawer" data-hook="v19ReadingDrawer" role="region" aria-label="展开阅读手记抽屉">
        <div class="v19-reading-drawer-head">
          <div style="display:flex;align-items:center;gap:10px;">
            ${voxImg(entry.iconId, 34)}
            <div>
              <span class="v19-progress-tag">${esc(entry.badgeZh)}</span>
              <strong class="v19-reading-drawer-title">${esc(entry.titleZh)}</strong>
            </div>
          </div>
          ${renderCrpgCloseMedallionBtnHtml('data-enc-action="close-reading-drawer"', '收起手记')}
        </div>
        <div class="v19-reading-drawer-body">
          ${entry.paragraphsZh.map((p) => `<p>${esc(p)}</p>`).join('')}
        </div>
      </aside>
    `;
  }

  openReadingDrawer(drawerKey = '') {
    const k = String(drawerKey || '');
    this._activeReadingDrawerKey = this._activeReadingDrawerKey === k ? '' : k;
    if (this._encounterModalOpen) this.renderEncounterModal();
    return this._activeReadingDrawerKey;
  }

  closeReadingDrawer() {
    this._activeReadingDrawerKey = '';
    if (this._encounterModalOpen) this.renderEncounterModal();
  }

  renderEncounterModal() {
    if (!this.dom.encounterModal || !this._encounterModalOpen) return;
    const ev = this._normalizeEncounterView(this._encounterData);
    const allSetsCount = collectUnifiedLegendaryEquipmentSets().length;
    const adoptedPetsCount = this._normalizeCompanionPetsView(this._companionPetsData).pets.length;

    this.dom.encounterModal.innerHTML = `
      <div class="v10-modal-panel v11-encounter-panel v12-diegetic-shell v12-leather-tome-modal" role="dialog" aria-label="万象群像手札与万邦盟契总册">
        ${renderIronCornerBracketsHtml()}
        ${safeCornerFiligree('v10-panel-filigree')}

        <header class="v10-modal-header v12-oak-crossbeam-header">
          <div class="v10-guild-title-cluster">
            <span class="v12-crest-brass-bezel">${voxImg('hud_chronicle_codex', 40)}</span>
            <div>
              <h2 class="v12-engraved-main-title">万象奇遇手札</h2>
            </div>
          </div>
          <div class="v10-header-right-actions">
            ${renderCrpgCloseMedallionBtnHtml('data-enc-action="close"', '合上奇遇卷宗')}
          </div>
        </header>

        ${
          this._lastResolutionBanner
            ? `<section class="v11-encounter-resolution-banner">
                ${voxImg('item_wax_sealed_scroll', 22)}
                <div>
                  <strong>${esc(this._lastResolutionBanner.title)}</strong>
                  <p>${esc(slimDigestZh(this._lastResolutionBanner.narrative, 35))}</p>
                </div>
              </section>`
            : ''
        }

        <nav class="v10-subtab-bar" aria-label="奇遇卷宗分册">
          <button type="button" class="v10-subtab-btn ${this._encounterTab === 'active_scroll' ? 'is-active' : ''}" data-enc-tab="active_scroll">
            ${voxImg('item_wax_sealed_scroll', 18)}<span>现世奇遇 (${ev.activeList.length})</span>
          </button>
          <button type="button" class="v10-subtab-btn ${this._encounterTab === 'saga_tapestry' ? 'is-active' : ''}" data-enc-tab="saga_tapestry">
            ${voxImg('hud_chronicle_codex', 18)}<span>万象因果线谱 (12)</span>
          </button>
          <button type="button" class="v10-subtab-btn ${this._encounterTab === 'strata_weather_almanac' ? 'is-active' : ''}" data-enc-tab="strata_weather_almanac">
            ${voxImg('hud_seasons_sun_wheel', 18)}<span>迷宫六层与天象</span>
          </button>
          <button type="button" class="v10-subtab-btn ${this._encounterTab === 'legendary_sets' ? 'is-active' : ''}" data-enc-tab="legendary_sets">
            ${voxImg('furn_blacksmith_iron_anvil', 18)}<span>百兵套装 (${allSetsCount})</span>
          </button>
          <button type="button" class="v10-subtab-btn ${this._encounterTab === 'companion_pets' ? 'is-active' : ''}" data-enc-tab="companion_pets">
            ${voxImg('pet_hound_dog', 18)}<span>随行宠物 (${adoptedPetsCount})</span>
          </button>
          <button type="button" class="v10-subtab-btn ${this._encounterTab === 'overskills' ? 'is-active' : ''}" data-enc-tab="overskills">
            ${voxImg('wpn_grimoire_tome', 18)}<span>口传秘技 (${ev.learnedIds.size})</span>
          </button>
          <button type="button" class="v10-subtab-btn ${this._encounterTab === 'dividends' ? 'is-active' : ''}" data-enc-tab="dividends">
            ${voxImg('tool_merchant_balance_scales', 18)}<span>圆桌红利 (${ev.contracts.length})</span>
          </button>
          <button type="button" class="v10-subtab-btn ${this._encounterTab === 'kingdoms' ? 'is-active' : ''}" data-enc-tab="kingdoms">
            ${voxImg('hud_party_banner', 18)}<span>万邦盟契 (15)</span>
          </button>
          <button type="button" class="v10-subtab-btn ${this._encounterTab === 'coop_multiplayer' ? 'is-active' : ''}" data-enc-tab="coop_multiplayer">
            ${voxImg('coop_lobby_banner', 18)}<span>联机同行 (${this._normalizeMultiplayerCoopView(this._coopLobbyData).peers.length}/${MAX_COOP_PARTY_PEERS})</span>
          </button>
        </nav>

        <div class="v10-modal-body v11-encounter-body v12-walnut-scroll">
          ${
            this._encounterTab === 'active_scroll'
              ? this._buildActiveEncounterScrollHtml(ev)
              : this._encounterTab === 'saga_tapestry'
                ? this._buildSagaTapestryTabHtml(ev)
                : this._encounterTab === 'strata_weather_almanac'
                  ? this._buildStrataAndWeatherAlmanacTabHtml(ev)
                  : this._encounterTab === 'legendary_sets'
                    ? this._buildLegendarySetsAndBedrockCodexTabHtml(ev)
                    : this._encounterTab === 'companion_pets'
                      ? this._buildCompanionPetsInnerHtml(this._normalizeCompanionPetsView(this._companionPetsData))
                      : this._encounterTab === 'overskills'
                        ? this._buildOverskillsTabHtml(ev)
                        : this._encounterTab === 'dividends'
                          ? this._buildRoundTableDividendsTabHtml(ev)
                          : this._encounterTab === 'coop_multiplayer'
                            ? this._buildMultiplayerCoopLobbyInnerHtml(this._normalizeMultiplayerCoopView(this._coopLobbyData))
                            : this._buildKingdomsProsperityTabHtml(ev)
          }
        </div>
      </div>
    `;
  }

  buildActiveEncounterScrollHtml(overrideData = null) {
    const ev = this._normalizeEncounterView(overrideData || this._encounterData);
    return this._buildActiveEncounterScrollHtml(ev);
  }

  _buildActiveEncounterScrollHtml(ev) {
    const cur = ev.activeList.find((e) => e.id === this._selectedEncounterId) || ev.activeList[0];
    if (!cur) {
      return `<div class="v10-muted-hint">四境驿道暂归平静，巡游途中可邂逅新的风闻奇遇。</div>`;
    }

    const catDef = ENCOUNTER_CATEGORIES[cur.category] || ENCOUNTER_CATEGORIES.CULINARY_DIPLOMACY;
    const remSec = Number(cur.remainingSeconds ?? cur.countdownSec ?? (cur.category === 'WORLD_RAID_ANOMALY' ? 240 : 0));
    const oilKey = ENCOUNTER_CATEGORY_OIL_PORTRAIT[cur.category] || 'npc_merchant_lord';
    const curVoxelIconId = resolveV19EntityVoxelIconId(oilKey, 'item_wax_sealed_scroll');
    const cleanTitle = stripBookQuotes(cur.titleZh || cur.title || cur.id);
    const fullNarrative = sanitizeDiegeticProse(cur.openingNarrativeZh || cur.description || '');
    const oneLineSummary = slimDigestZh(fullNarrative, 34);

    const drawerKey = this._registerReadingDrawerEntry(`enc::${cur.id}`, {
      iconId: curVoxelIconId,
      badgeZh: catDef.nameZh || '现世奇遇手记',
      titleZh: cleanTitle,
      paragraphsZh: [
        fullNarrative,
        cur.worldImpactHintZh || '抉择定夺后将实时牵动周边聚落景气与跨地域群像因果回响。'
      ]
    });

    const listSidebar = ev.activeList
      .map((item) => {
        const iKey = ENCOUNTER_CATEGORY_OIL_PORTRAIT[item.category] || 'sys_guild_scroll';
        const selected = item.id === cur.id;
        return `
          <button type="button" class="v11-enc-list-item ${selected ? 'is-selected' : ''}" data-enc-select="${esc(item.id)}">
            ${voxImg(iKey, 24)}
            <div class="v11-enc-list-copy">
              <strong>${esc(concisePlaceTitle(stripBookQuotes(item.titleZh || item.title || item.id), 14))}</strong>
            </div>
          </button>
        `;
      })
      .join('');

    const choicesHtml = (cur.choices || [])
      .map((ch) => {
        const appMeta = APPROACH_BADGE_META[ch.approach] || APPROACH_BADGE_META.MARTIAL_TACTICAL;
        const dcHint =
          ch.approach === 'SKILL_CHECK_D20' && ch.dc
            ? ` DC${ch.dc}`
            : ch.minGuildRank
              ? ` ${ch.minGuildRank}阶`
              : '';
        return `
          <button
            type="button"
            class="v11-enc-choice-btn ${appMeta.cls}"
            data-enc-action="resolve-choice"
            data-enc-id="${esc(cur.id)}"
            data-choice-id="${esc(ch.id)}"
          >
            <div class="v11-choice-badge-col">
              ${voxImg(appMeta.oilIcon, 24)}
              <span class="v11-approach-tag">${esc(appMeta.tag)}${esc(dcHint)}</span>
            </div>
            <div class="v11-choice-desc-col">
              <strong>${esc(slimDigestZh(ch.labelZh || ch.id, 34))}</strong>
            </div>
          </button>
        `;
      })
      .join('');

    const isDrawerOpen = this._activeReadingDrawerKey === drawerKey;

    return `
      <div class="v11-enc-two-col">
        <aside class="v11-enc-sidebar v12-walnut-scroll">${listSidebar}</aside>
        <article class="v11-enc-parchment-scroll v12-walnut-scroll">
          <div class="v19-slim-card">
            <div class="v19-slim-card-main">
              <span class="v19-voxel-badge-box">${voxImg(curVoxelIconId, 48)}</span>
              <div>
                <div class="v19-slim-title-row">
                  <strong>${esc(cleanTitle)}</strong>
                  <span class="v19-progress-tag">${esc(catDef.nameZh || '现世奇遇')}</span>
                  ${remSec > 0 ? `<span class="v19-progress-tag tabular-nums">余 ${Math.ceil(remSec)} 秒</span>` : ''}
                  ${cur.requiresFlyingMount ? `<span class="v19-progress-tag">需飞骑</span>` : ''}
                </div>
                <p class="v19-slim-digest">${esc(oneLineSummary)}</p>
              </div>
            </div>
            <button
              type="button"
              class="crpg-brass-btn v10-xs-btn"
              data-enc-action="toggle-reading-drawer"
              data-drawer-key="${esc(drawerKey)}"
              aria-expanded="${isDrawerOpen ? 'true' : 'false'}"
            >
              <span>${isDrawerOpen ? '收起手记' : '展开阅读手记'}</span>
            </button>
          </div>

          ${this._buildReadingDrawerHtml('enc::')}

          <div class="v11-enc-choices-stack" style="margin-top:12px;">${choicesHtml}</div>
        </article>
      </div>
    `;
  }

  _buildOverskillsTabHtml(ev) {
    const cards = Object.values(OVERSKILLS_CATALOG)
      .map((ov) => {
        const learned = ev.learnedIds.has(ov.id);
        return `
          <article class="v11-overskill-card ${learned ? 'is-enlightened' : 'is-unlearned'}">
            <div class="v11-overskill-top">
              ${voxImg('sys_overskill_scroll', 34)}
              <div>
                <div class="v11-overskill-title-line">
                  <strong>${esc(ov.nameZh)}</strong>
                  <span class="v11-overskill-state ${learned ? 'is-lit' : ''}">${learned ? '已领悟' : '待参悟'}</span>
                </div>
                <small class="tabular-nums">${esc(ov.schoolZh)}｜冷却 ${ov.cooldownSec} 秒</small>
              </div>
            </div>
            <p class="v11-overskill-effect">${esc(ov.activeEffectZh)}</p>
            ${
              learned
                ? `<button type="button" class="crpg-brass-btn btn-crimson v10-xs-btn" data-enc-action="cast-overskill" data-overskill-id="${esc(ov.id)}">
                    ${voxImg('sys_overskill_scroll', 15)}<span>施展秘技</span>
                  </button>`
                : ''
            }
          </article>
        `;
      })
      .join('');

    return `<div class="v11-overskills-grid">${cards}</div>`;
  }

  _buildRoundTableDividendsTabHtml(ev) {
    const list = ev.contracts;
    const totalDaily = list.reduce((acc, c) => acc + Number(c.dailyDividendGold || 0), 0);

    const rows =
      list.length > 0
        ? list
            .map(
              (c) => `
            <article class="v11-contract-card">
              <div class="v11-contract-main">
                ${voxImg('sys_trade_scales', 26)}
                <div>
                  <strong>${esc(stripBookQuotes(c.titleZh || c.contractId))}</strong>
                  <p>${esc(c.perkZh || '免税直供红利契书生效中')}</p>
                </div>
              </div>
              <span class="v11-dividend-pill tabular-nums">日进 +${Number(c.dailyDividendGold || 35)} 金</span>
            </article>
          `
            )
            .join('')
        : `<div class="v10-muted-hint">尚无生效盟约。通过庖厨外交或契约智取破局即可缔结长期分红。</div>`;

    return `
      <div class="v11-dividend-header-box">
        <div>
          <strong>圆桌通商契书金库</strong>
          <div class="v11-dividend-sub tabular-nums">生效盟约 ${list.length} 宗 ｜ 每日红利 <strong>+${totalDaily} 金</strong></div>
        </div>
        <button type="button" class="crpg-brass-btn btn-crimson v10-gilded-turnin-btn" data-enc-action="collect-dividends">
          ${voxImg('icon_coin', 16)}<span>支取今日红利</span>
        </button>
      </div>
      <div class="v11-contracts-stack">${rows}</div>
    `;
  }

  _buildKingdomsProsperityTabHtml(ev) {
    const mw =
      this._encounterData?.macroWorld ||
      this._encounterData?.macroGraph ||
      this._macroWorld ||
      this.hud?.macroWorld ||
      null;
    const macroPlacements =
      mw && typeof mw.getMacroSettlementPlacements === 'function'
        ? mw.getMacroSettlementPlacements()
        : Array.isArray(mw?.macroSettlementPlacements)
          ? mw.macroSettlementPlacements
          : [];
    const liveSettlements = [
      ...(Array.isArray(this._encounterData?.kingdomSettlements) ? this._encounterData.kingdomSettlements : []),
      ...macroPlacements
    ];
    const isCapitalScale = (s) =>
      ['grand_city', 'royal_capital', 'border_citadel'].includes(String(s.settlementType || s.type || ''));
    const findLiveSettlement = (pred, fallbackX, fallbackZ, fallbackTitle) => {
      const hit = liveSettlements.find(pred);
      if (hit) {
        const wx = Math.round(Number(hit.worldPos?.x ?? hit.worldX ?? hit.x ?? fallbackX));
        const wz = Math.round(Number(hit.worldPos?.z ?? hit.worldZ ?? hit.z ?? fallbackZ));
        return { title: hit.name || hit.nameZh || fallbackTitle, wx, wz };
      }
      return { title: fallbackTitle, wx: fallbackX, wz: fallbackZ };
    };
    const morningstarCap = findLiveSettlement(
      (s) =>
        s.id === 'capital_morningstar_dawncrest' ||
        ((s.polityId === 'kingdom_morningstar' || s.polityId === 'polity_morningstar') && isCapitalScale(s)),
      238, 396, '晨辉圣冠王都'
    );
    const emeraldCap = findLiveSettlement(
      (s) =>
        s.id === 'capital_emeraldbough_whitebirch' ||
        ((s.polityId === 'concord_emerald_bough' || s.polityId === 'polity_emeraldbough') && isCapitalScale(s)),
      922, 79, '白桦银月王都'
    );
    const copperanvilCap = findLiveSettlement(
      (s) =>
        s.id === 'capital_copperanvil_ironvein' ||
        ((s.polityId === 'commonwealth_copperanvil' || s.polityId === 'polity_copperanvil') && isCapitalScale(s)),
      -631, 100, '铁脉赤砧王都'
    );
    const ironthornCap = findLiveSettlement(
      (s) =>
        s.id === 'capital_ironthorn_frostgate' ||
        ((s.polityId === 'marches_ironthorn' || s.polityId === 'polity_ironthorn') && isCapitalScale(s)),
      -84, -730, '铁荆霜关重城'
    );
    const canalHarborTown = findLiveSettlement(
      (s) =>
        s.id === 'town_seagull_estuary_harbor' ||
        s.morphologyId === 'canal_harbor_quayside' ||
        String(s.name || '').includes('海湾港'),
      403, 705, '白鸥海湾港镇'
    );
    const mudRoadVillage = findLiveSettlement(
      (s) =>
        s.id === 'village_wheatwind_mill' ||
        s.planningTier === 'underdeveloped' ||
        (s.settlementType || s.type) === 'village',
      408, 459, '麦风磨坊村'
    );

    const liveDomains =
      mw && typeof mw.getHostileFactionDomains === 'function'
        ? mw.getHostileFactionDomains()
        : Array.isArray(mw?.hostileFactionDomains)
          ? mw.hostileFactionDomains
          : [];
    const cinderVolcanoDom = liveDomains.find(
      (d) =>
        d.id === 'domain_cinder_abyss_cult' ||
        String(d.factionId || '').includes('cinder')
    );
    const volcanoDarkX = Math.round(Number(cinderVolcanoDom?.x ?? 865));
    const volcanoDarkZ = Math.round(Number(cinderVolcanoDom?.z ?? -594));
    const volcanoDarkTitle = cinderVolcanoDom?.strongholdNameZh
      ? `${cinderVolcanoDom.nameZh || '烬冠深渊教团'}（${cinderVolcanoDom.strongholdNameZh}）`
      : '东北活火山烬冠暗域';

    const capitalSpecsByPolity = {
      kingdom_morningstar: { sub: `王都：${morningstarCap.title}`, title: morningstarCap.title, wx: morningstarCap.wx, wz: morningstarCap.wz },
      commonwealth_copperanvil: { sub: `王都：${copperanvilCap.title}`, title: copperanvilCap.title, wx: copperanvilCap.wx, wz: copperanvilCap.wz },
      concord_emerald_bough: { sub: `王都：${emeraldCap.title}`, title: emeraldCap.title, wx: emeraldCap.wx, wz: emeraldCap.wz },
      marches_ironthorn: { sub: `王都：${ironthornCap.title}`, title: ironthornCap.title, wx: ironthornCap.wx, wz: ironthornCap.wz }
    };

    const landmarkLayers = resolveAtlasLandmarkLayers(this._encounterData || {});
    const gorgeGuild =
      landmarkLayers.guildHalls.find((g) => g.branchId === 'anchor_mill_gorge') ||
      CANONICAL_ATLAS_GUILD_HALLS[0];
    const grandHqGuild =
      landmarkLayers.guildHalls.find((g) => g.isHeadquarters) ||
      CANONICAL_ATLAS_GUILD_HALLS[1];
    const titanArena =
      landmarkLayers.bossBattlegrounds.find((a) => a.id === 'grand_arena_crowncrag_titan_plain') ||
      landmarkLayers.bossBattlegrounds[0] ||
      CANONICAL_COLOSSAL_BOSS_BATTLEGROUNDS[0];
    const pantheonIsle =
      landmarkLayers.floatingIslands.find((s) => s.isMainPantheon) ||
      landmarkLayers.floatingIslands[0] ||
      CANONICAL_TEN_FLOATING_ISLANDS[0];

    const quickCapsules = [
      { label: '初始公会峡谷', title: gorgeGuild.nameZh, scale: 'guild_hall', cls: 'is-guild', x: Number(gorgeGuild.worldX ?? 26), y: Number(gorgeGuild.worldY ?? 6.5), z: Number(gorgeGuild.worldZ ?? 25) },
      { label: '晨辉圣冠王都', title: morningstarCap.title, scale: 'royal_capital', cls: '', x: morningstarCap.wx, y: null, z: morningstarCap.wz },
      { label: '白桦银月王都', title: emeraldCap.title, scale: 'royal_capital', cls: '', x: emeraldCap.wx, y: null, z: emeraldCap.wz },
      { label: '铁脉赤砧王都', title: copperanvilCap.title, scale: 'royal_capital', cls: '', x: copperanvilCap.wx, y: null, z: copperanvilCap.wz },
      { label: '铁荆霜关重城', title: ironthornCap.title, scale: 'royal_capital', cls: '', x: ironthornCap.wx, y: null, z: ironthornCap.wz },
      { label: '运河海港城', title: canalHarborTown.title, scale: 'market_town', cls: '', x: canalHarborTown.wx, y: null, z: canalHarborTown.wz },
      { label: t('place.village', null, '边地泥路村落'), title: mudRoadVillage.title, scale: 'village', cls: '', x: mudRoadVillage.wx, y: null, z: mudRoadVillage.wz },
      { label: '王都跨街飞廊工坊', title: '晨辉圣冠王都（跨街双层飞廊百工坊街）', scale: 'royal_capital', cls: '', x: morningstarCap.wx + 10.2, y: 6.8, z: morningstarCap.wz - 49.5 },
      { label: '高山瀑布水力锯木坊', title: '高山跌水飞瀑与溪畔水力锯木磨坊', scale: 'hydrology_landmark', cls: '', x: -673, y: 28.6, z: -37 },
      { label: '官道税卡巡逻战', title: '北道石拱税卡皇家铁卫阻击战', scale: 'patrol_skirmish', cls: 'is-boss', x: -313, y: 17.8, z: -480 },
      { label: '黑曜攻城主堡', title: '烬冠黑曜四尖塔深渊攻城主堡', scale: 'hostile_domain', cls: 'is-boss', x: 893, y: 33.8, z: -627 },
      { label: '南洋深水码头灯塔', title: '南部海洋深水码头与引航灯塔', scale: 'coastal_lighthouse', cls: '', x: 128, y: 10.6, z: 718 },
      { label: '云端巨龙万神殿', title: pantheonIsle.nameZh, scale: 'sky_island', cls: 'is-sky', x: pantheonIsle.worldX, y: pantheonIsle.deckY, z: pantheonIsle.worldZ }
    ];

    const quickTourStripHtml = `
      <nav class="v13-tour-capsule-strip" aria-label="多尺度地标一键巡览直达">
        <span class="v13-tour-kicker">巡览直达</span>
        ${quickCapsules
          .map((c) => {
            const yAttr = Number.isFinite(Number(c.y)) && c.y !== null ? ` data-focus-y="${Number(c.y).toFixed(1)}"` : '';
            return `
              <button
                type="button"
                class="v13-tour-capsule-btn ${c.cls}"
                data-enc-action="focus-landmark"
                data-focus-scale="${esc(c.scale)}"
                data-focus-x="${Number(c.x).toFixed(1)}"${yAttr}
                data-focus-z="${Number(c.z).toFixed(1)}"
                data-focus-title="${esc(c.title)}"
              >
                ${voxImg(c.scale, 13)}
                <span>${esc(c.label)}</span>
              </button>
            `;
          })
          .join('')}
      </nav>
    `;

    const landmarkTriadHtml = `
      <div class="v13-landmark-triad-grid">
        <article class="v13-landmark-triad-card">
          <div class="v13-ltc-head">
            ${voxImg('guild_hall', 26)}
            <div>
              <strong>灰星冒险者公会总堂与分堂</strong>
              <small class="tabular-nums">已标绘实体大楼 ${landmarkLayers.guildHalls.length} 座</small>
            </div>
          </div>
          <div class="v13-ltc-foot">
            <span class="v13-clean-stat-chip">${esc(concisePlaceTitle(grandHqGuild.nameZh, 12))}</span>
            <button
              type="button"
              class="crpg-brass-btn v10-xs-btn"
              data-enc-action="focus-landmark"
              data-focus-scale="guild_hall"
              data-focus-x="${Number(grandHqGuild.worldX).toFixed(1)}"
              data-focus-y="${Number(grandHqGuild.worldY || 7.5).toFixed(1)}"
              data-focus-z="${Number(grandHqGuild.worldZ).toFixed(1)}"
              data-focus-title="${esc(grandHqGuild.nameZh)}"
            >
              <span>镜头巡览</span>
            </button>
          </div>
        </article>

        <article class="v13-landmark-triad-card">
          <div class="v13-ltc-head">
            ${voxImg('boss_arena', 26)}
            <div>
              <strong>巨神级世界首领决战古战场</strong>
              <small class="tabular-nums">百米决战环谷 ${landmarkLayers.bossBattlegrounds.length} 处</small>
            </div>
          </div>
          <div class="v13-ltc-foot">
            <span class="v13-clean-stat-chip">环径 ${Math.round(Number(titanArena.diameterM || 128))}m</span>
            <button
              type="button"
              class="crpg-brass-btn v10-xs-btn"
              data-enc-action="focus-landmark"
              data-focus-scale="boss_arena"
              data-focus-x="${Number(titanArena.worldX).toFixed(1)}"
              data-focus-y="${Number(titanArena.worldY || 6.8).toFixed(1)}"
              data-focus-z="${Number(titanArena.worldZ).toFixed(1)}"
              data-focus-title="${esc(titanArena.nameZh)}"
            >
              <span>镜头巡览</span>
            </button>
          </div>
        </article>

        <article class="v13-landmark-triad-card">
          <div class="v13-ltc-head">
            ${voxImg('sky_island', 26)}
            <div>
              <strong>云端万神殿与十类浮空群岛</strong>
              <small class="tabular-nums">高空浮岛秘境 ${landmarkLayers.floatingIslands.length} 座</small>
            </div>
          </div>
          <div class="v13-ltc-foot">
            <span class="v13-clean-stat-chip">高程 +${Number(pantheonIsle.deckY || 46.5).toFixed(1)}m</span>
            <button
              type="button"
              class="crpg-brass-btn btn-crimson v10-xs-btn"
              data-enc-action="focus-landmark"
              data-focus-scale="sky_island"
              data-focus-x="${Number(pantheonIsle.worldX).toFixed(1)}"
              data-focus-y="${Number(pantheonIsle.deckY || 46.5).toFixed(1)}"
              data-focus-z="${Number(pantheonIsle.worldZ).toFixed(1)}"
              data-focus-title="${esc(pantheonIsle.nameZh)}"
            >
              <span>镜头巡览</span>
            </button>
          </div>
        </article>
      </div>
    `;

    const kingdomCards = KINGDOM_POLITIES.map((kp) => {
      const sum = ev.kingdomSummary?.[kp.id] || {};
      const primaryHex =
        '#' + Number(kp.heraldry?.primaryHex || 0x1d4ed8).toString(16).padStart(6, '0');
      const capSpec = capitalSpecsByPolity[kp.id] || { sub: '王都巨城坐镇', title: kp.name, wx: 238, wz: 396 };
      return `
        <article class="v11-kingdom-card" style="border-top:3px solid ${primaryHex} !important;">
          <div class="v11-kingdom-head" style="justify-content:space-between;">
            <div style="display:flex;align-items:center;gap:10px;">
              ${voxImg('sys_mercenary_banner', 30)}
              <div>
                <strong>${esc(kp.name)}</strong>
                <span class="v13-kingdom-tier-sub">${esc(capSpec.sub)}</span>
              </div>
            </div>
            <button
              type="button"
              class="crpg-brass-btn v10-xs-btn"
              data-enc-action="focus-landmark"
              data-focus-scale="royal_capital"
              data-focus-x="${capSpec.wx}"
              data-focus-z="${capSpec.wz}"
              data-focus-title="${esc(capSpec.title)}"
            >
              <span>巡览王都</span>
            </button>
          </div>
          <div class="v13-kingdom-kpi-row tabular-nums">
            <span class="v13-clean-stat-chip">聚落 <strong>${Number(sum.settlementCount || 5)}</strong></span>
            <span class="v13-clean-stat-chip">季税 <strong>${Number(sum.totalSeasonalTaxGold || 1850)}</strong> 金</span>
            <span class="v13-clean-stat-chip">军团 <strong>${Number(sum.totalLegionTroops || 420)}</strong> 骑</span>
          </div>
        </article>
      `;
    }).join('');

    const canonicalCapitalsPreview = [
      { settlementId: 'capital_morningstar_dawncrest', nameZh: '晨辉圣冠王都', settlementType: 'grand_city', prosperityScore: 92, tierId: 'PROSPEROUS', tierLabelZh: '繁华盛世' },
      { settlementId: 'capital_emeraldbough_whitebirch', nameZh: '白桦银月王都', settlementType: 'grand_city', prosperityScore: 86, tierId: 'PROSPEROUS', tierLabelZh: '繁华盛世' },
      { settlementId: 'capital_copperanvil_ironvein', nameZh: '铁脉赤砧王都', settlementType: 'grand_city', prosperityScore: 88, tierId: 'PROSPEROUS', tierLabelZh: '繁华盛世' },
      { settlementId: 'capital_ironthorn_frostgate', nameZh: '铁荆霜关重城', settlementType: 'royal_capital', prosperityScore: 80, tierId: 'FLOURISHING', tierLabelZh: '富庶安宁' }
    ];

    const rawEntries = Object.values(ev.prosperityMap || {});
    const baseEntries =
      rawEntries.length > 0
        ? rawEntries
        : Object.entries(SETTLEMENT_DEFAULTS || {}).map(([sid, d]) => ({
            settlementId: sid,
            nameZh: d.nameZh || sid,
            prosperityScore: d.prosperityScore || 58,
            tierId: 'STABLE',
            tierLabelZh: '安居乐业'
          }));

    const seenIds = new Set(baseEntries.map((x) => x.settlementId || x.id));
    const mergedEntries = [
      ...canonicalCapitalsPreview.filter((c) => !seenIds.has(c.settlementId)),
      ...baseEntries
    ];

    const settlementCards = mergedEntries
      .map((s) => {
        const sid = s.settlementId || s.id || '';
        const rawTitle = localizeProsperityLabelZh(s.nameZh || s.name || sid);
        const cleanTitle = concisePlaceTitle(rawTitle, 12);
        const scaleTag = classifySettlementScaleTagZh(cleanTitle, sid, s.settlementType);
        const isCapital = scaleTag === '宏伟王都巨城';
        const score = clamp(Number(s.prosperityScore ?? 58), 0, 100);
        const tierObj =
          SETTLEMENT_PROSPERITY_TIERS.find((t) => score >= t.minScore && score <= t.maxScore) ||
          SETTLEMENT_PROSPERITY_TIERS[2];
        const tierCode = String(s.tierId || tierObj.id || 'STABLE').toLowerCase();
        const statusZh = localizeProsperityLabelZh(s.tierLabelZh || tierObj.labelZh, s.tierId || tierObj.id);
        const dailyYield = Number(tierObj.dailyTaxYield || (isCapital ? 65 : 25));

        return `
          <article class="v13-prosperity-settlement-card ${isCapital ? 'is-royal-capital' : ''}">
            <div class="v13-psc-top">
              <div class="v13-psc-title-col">
                <strong>${esc(cleanTitle)}</strong>
                <span class="v13-psc-scale-tag">${esc(scaleTag)}</span>
              </div>
              <span class="v11-prosperity-tier-chip tier-${esc(tierCode)}">${esc(statusZh)}</span>
            </div>
            <div class="v13-psc-metrics-row tabular-nums">
              <div class="v13-psc-bar-wrap">
                <div class="v11-mini-prosperity-bar"><div style="width:${score}%"></div></div>
                <span>景气 ${Math.round(score)}/100</span>
              </div>
              <span>日贡 <strong>+${dailyYield} 金</strong></span>
            </div>
          </article>
        `;
      })
      .join('');

    const fifteenPowersHallHtml = this._buildFifteenPowersDiplomacyHallHtml(ev, mw, capitalSpecsByPolity);
    const neutralAlliancesHtml = this._buildSixNeutralAlliancesShowcaseHtml(ev, mw);

    return `
      ${quickTourStripHtml}
      ${fifteenPowersHallHtml}
      <div class="v11-kingdoms-grid">${kingdomCards}</div>
      ${landmarkTriadHtml}
      ${neutralAlliancesHtml}
      <div class="v13-prosperity-section-head">
        <h4>四国王都与三级聚落景气名录</h4>
        <small>督建复兴或破局奇遇可提振聚落气象</small>
      </div>
      <div class="v13-prosperity-cards-grid">${settlementCards}</div>
    `;
  }

  _buildSixNeutralAlliancesShowcaseHtml(ev = {}, mw = null) {
    const liveEnclaves =
      mw && typeof mw.getNeutralEnclavePlacements === 'function'
        ? mw.getNeutralEnclavePlacements()
        : mw && typeof mw.getNeutralFactionEnclaves === 'function'
          ? mw.getNeutralFactionEnclaves()
          : Array.isArray(mw?.neutralFactionEnclaves)
            ? mw.neutralFactionEnclaves
            : Array.isArray(mw?.neutralEnclaves)
              ? mw.neutralEnclaves
              : Array.isArray(this._encounterData?.neutralEnclaves)
                ? this._encounterData.neutralEnclaves
                : [];
    const repMap =
      this._encounterData?.neutralFactionStandings ||
      ev?.neutralFactionStandings ||
      {};

    const factionIds =
      Array.isArray(NEUTRAL_FACTION_IDS) && NEUTRAL_FACTION_IDS.length >= 6
        ? NEUTRAL_FACTION_IDS
        : Object.keys(SIX_NEUTRAL_DIPLOMACY_SHOWCASE_META);

    const cards = factionIds
      .map((fid) => {
        const cat = NEUTRAL_FACTION_CATALOG?.[fid] || {};
        const meta =
          SIX_NEUTRAL_DIPLOMACY_SHOWCASE_META[fid] ||
          SIX_NEUTRAL_DIPLOMACY_SHOWCASE_META.neutral_steppe_nomad_khanate;
        const hitEnc = liveEnclaves.find(
          (e) =>
            e &&
            (e.factionId === fid ||
              e.neutralFactionId === fid ||
              String(e.id || '').includes(fid.replace('neutral_', '').split('_')[0]))
        );
        const wx = Math.round(Number(hitEnc?.worldPos?.x ?? hitEnc?.worldX ?? hitEnc?.x ?? meta.defaultX));
        const wy = Number(hitEnc?.worldPos?.y ?? hitEnc?.worldY ?? hitEnc?.y ?? meta.defaultY);
        const wz = Math.round(Number(hitEnc?.worldPos?.z ?? hitEnc?.worldZ ?? hitEnc?.z ?? meta.defaultZ));
        const repScore = clamp(
          Number(repMap[fid]?.score ?? repMap[fid] ?? meta.reputationScore),
          0,
          100
        );
        const standingZh =
          repMap[fid]?.standingZh ||
          (repScore >= 75 ? '生死盟契' : repScore >= 60 ? meta.standingZh : '中立守信');
        const nameZh = cat.nameZh || fid;
        const outskirtsZh =
          cat.outskirtsStyleZh || '22m至38m随地形起伏文化过渡带与石木连廊地基';
        const focusTitle = hitEnc?.nameZh || `${nameZh}主栖居地`;

        return `
          <article class="v16-neutral-alliance-card" data-neutral-faction-card="${esc(fid)}" style="--neutral-card-accent:${meta.accentHex};">
            <div>
              <div class="v16-nac-head">
                <div class="v16-nac-title-wrap">
                  <strong>${esc(nameZh)}</strong>
                  <span class="v16-nac-landform-sub">${esc(meta.landformZh)}</span>
                </div>
                <span class="v16-nac-rep-pill tabular-nums">${esc(standingZh)} ${Math.round(repScore)}/100</span>
              </div>
              <div class="v16-nac-detail-list" style="margin-top:8px;">
                <div class="v16-nac-detail-row"><span>特色栖居建筑：</span>${esc(meta.architectureZh)}</div>
                <div class="v16-nac-detail-row"><span>地形延伸范围：</span>${esc(outskirtsZh)}</div>
                <div class="v16-nac-detail-row"><span>伴生役畜生灵：</span>${esc(meta.faunaZh)}</div>
              </div>
            </div>
            <footer class="v16-nac-foot">
              <small class="tabular-nums" style="color:#cbb896;">栖居坐标 ${wx}m, ${wz}m</small>
              <button
                type="button"
                class="crpg-brass-btn btn-crimson v10-xs-btn"
                data-enc-action="focus-landmark"
                data-focus-scale="market_town"
                data-focus-x="${wx.toFixed(1)}"
                data-focus-y="${wy.toFixed(1)}"
                data-focus-z="${wz.toFixed(1)}"
                data-focus-title="${esc(focusTitle)}"
                data-neutral-faction-tour="${esc(fid)}"
              >
                <span>镜头巡览</span>
              </button>
            </footer>
          </article>
        `;
      })
      .join('');

    return `
      <div class="v13-prosperity-section-head">
        <h4>六大中立盟邦与自由栖居地</h4>
        <small>领地风貌巡览与盟邦互市</small>
      </div>
      <div class="v16-neutral-alliances-grid">${cards}</div>
    `;
  }

  _resolveFifteenPowerFocusTarget(power = {}, capitalSpecsByPolity = {}) {
    const pid = String(power.powerId || power.id || '');
    if (pid === 'kingdom_crowncrag_east') {
      const c = capitalSpecsByPolity.kingdom_morningstar || { wx: 238, wz: 396, title: '晨辉圣冠王都' };
      return { x: c.wx, y: 6.8, z: c.wz, scale: 'royal_capital', title: c.title };
    }
    if (pid === 'kingdom_copperanvil_west') {
      const c = capitalSpecsByPolity.commonwealth_copperanvil || { wx: -631, wz: 100, title: '铁脉赤砧王都' };
      return { x: c.wx, y: 32.2, z: c.wz, scale: 'royal_capital', title: c.title };
    }
    if (pid === 'kingdom_greyharbor_south') {
      const c = capitalSpecsByPolity.concord_emerald_bough || { wx: 922, wz: 79, title: '白桦银月王都' };
      return { x: c.wx, y: 18.0, z: c.wz, scale: 'royal_capital', title: c.title };
    }
    if (pid === 'kingdom_frostspine_north') {
      const c = capitalSpecsByPolity.marches_ironthorn || { wx: -84, wz: -730, title: '铁荆霜关重城' };
      return { x: c.wx, y: 34.5, z: c.wz, scale: 'royal_capital', title: c.title };
    }
    if (SIX_NEUTRAL_DIPLOMACY_SHOWCASE_META[pid]) {
      const m = SIX_NEUTRAL_DIPLOMACY_SHOWCASE_META[pid];
      return { x: m.defaultX, y: m.defaultY, z: m.defaultZ, scale: 'neutral_enclave', title: `${power.name}主栖居地` };
    }
    const darkCoords = {
      faction_cinder_abyss_cult: { x: 893, y: 33.8, z: -627, title: '烬冠黑曜四尖塔深渊主堡' },
      faction_redfang_orc_legion: { x: -865, y: 36.6, z: 235, title: '赤牙裂谷铁颅大寨' },
      faction_sunken_bell_scourge: { x: -159, y: 12.6, z: 477, title: '幽沼腐钟骸骨修院' },
      faction_frostbone_troll_clan: { x: -675, y: 50.8, z: -865, title: '永冻冰斗巨兽骨窟' },
      faction_blacksail_pirate_fleet: { x: -325, y: 4.2, z: 807, title: '暗礁黑帆沉船海窟' }
    };
    const dc = darkCoords[pid] || { x: 893, y: 33.8, z: -627, title: power.name || '暗域要塞' };
    return { x: dc.x, y: dc.y, z: dc.z, scale: 'hostile_domain', title: dc.title };
  }

  _buildFifteenPowersDiplomacyHallHtml(_ev = {}, _mw = null, capitalSpecsByPolity = {}) {
    const sim = this._resolveFactionWorldSimulator();
    const matrix =
      typeof sim?.getFifteenPowerDiplomacyMatrix === 'function'
        ? sim.getFifteenPowerDiplomacyMatrix()
        : {
            powers: FIFTEEN_POWER_DIPLOMACY_CATALOG.map((p) => ({
              powerId: p.id,
              name: p.name,
              bloc: p.bloc,
              blocLabelZh: p.blocLabelZh,
              leaderName: p.leaderName,
              bannerColorCss: '#' + Number(p.bannerColorHex || 0xd4a84f).toString(16).padStart(6, '0'),
              standing: p.initialStanding,
              standingLabel: p.bloc === 'hostile_dark_domain' ? '不共戴天' : '中立守信',
              prosperityIndex: p.initialProsperity,
              corruptionIndex: p.initialCorruption,
              signedTreaties: [],
              camelTariffRate: p.baseCamelTariffRate,
              camelTariffDiscountPct: 0,
              heirloomRelicId: p.heirloomRelicId,
              heirloomUnlocked: false
            })),
            activeTreaties: [],
            unlockedHeirlooms: [],
            arcaneResearchDcModifier: 0,
            coalitionPatrolCount: 0,
            averageCivilProsperity: 66,
            averageDarkDomainCorruption: 82
          };

    const allPowers = Array.isArray(matrix.powers) ? matrix.powers : [];
    const activeBloc = this._diplomacyBlocFilter || 'all';
    const visiblePowers =
      activeBloc === 'all' ? allPowers : allPowers.filter((p) => p.bloc === activeBloc);

    const totalTreaties = Array.isArray(matrix.activeTreaties)
      ? matrix.activeTreaties.reduce((acc, row) => acc + (Array.isArray(row?.treaties) ? row.treaties.length : 1), 0)
      : allPowers.reduce((acc, p) => acc + (p.signedTreaties?.length || 0), 0);
    const unlockedHeirloomCount = Array.isArray(matrix.unlockedHeirlooms)
      ? matrix.unlockedHeirlooms.length
      : allPowers.filter((p) => p.heirloomUnlocked).length;

    const treatyCatalogList = [
      DIPLOMATIC_TREATY_CATALOG[DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT],
      DIPLOMATIC_TREATY_CATALOG[DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT],
      DIPLOMATIC_TREATY_CATALOG[DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD]
    ].filter(Boolean);

    const doctrineHtml = treatyCatalogList
      .map(
        (tr) => `
        <article class="v17-treaty-doctrine-card">
          <strong>${esc(tr.nameZh)}</strong>
          <p>${esc(tr.summaryZh)}</p>
        </article>
      `
      )
      .join('');

    const blocTabs = [
      { id: 'all', label: `全部十五方 (${allPowers.length})` },
      { id: 'kingdom', label: '四大王国 (4)' },
      { id: 'neutral_confederation', label: '六大中立盟邦 (6)' },
      { id: 'hostile_dark_domain', label: '五大敌对暗域 (5)' }
    ];

    const powerCardsHtml = visiblePowers
      .map((pw) => {
        const pid = pw.powerId || pw.id;
        const isHostile = pw.bloc === 'hostile_dark_domain';
        const signedSet = new Set(Array.isArray(pw.signedTreaties) ? pw.signedTreaties : []);
        const bannerCss = pw.bannerColorCss || '#d4a84f';
        const standingVal = Math.round(Number(pw.standing ?? 0));
        const prosperityVal = clamp(Math.round(Number(pw.prosperityIndex ?? 50)), 0, 100);
        const corruptionVal = clamp(Math.round(Number(pw.corruptionIndex ?? 20)), 0, 100);
        const tariffPct = Math.round(Number(pw.camelTariffRate ?? 0.16) * 100);
        const focusSpec = this._resolveFifteenPowerFocusTarget(pw, capitalSpecsByPolity);
        const relic = pw.heirloomRelicId ? FACTION_HEIRLOOM_TREASURES[pw.heirloomRelicId] : null;
        const relicUnlocked = Boolean(
          pw.heirloomUnlocked ||
            signedSet.has(DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT) ||
            standingVal >= 65
        );
        const relicClaimed = relic && this._claimedHeirloomIds.has(relic.id);
        const relicPrice = signedSet.has(DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT)
          ? Number(relic?.treatyPriceGold || 380)
          : Number(relic?.basePriceGold || 560);

        const treatyBtnsHtml = isHostile
          ? `<div class="v17-heirloom-strip" style="border-color:rgba(220,96,82,0.45);">
               <div class="v17-heirloom-copy">
                 <strong style="color:#fca5a5;">敌对暗域｜不可缔结和平盟契</strong>
                 <small>与邻邦缔约联防可压制暗域扩张</small>
               </div>
             </div>`
          : `
            <div class="v17-treaty-btn-row">
              ${[
                { id: DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT, short: '通商互惠盟契' },
                { id: DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT, short: '边防联防军约' },
                { id: DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD, short: '灵脉共研协定' }
              ]
                .map((t) => {
                  const signed = signedSet.has(t.id);
                  return `
                    <button
                      type="button"
                      class="v17-treaty-btn ${signed ? 'is-signed' : ''}"
                      data-enc-action="sign-diplomatic-treaty"
                      data-power-id="${esc(pid)}"
                      data-treaty-type="${esc(t.id)}"
                    >
                      <span>${signed ? `已缔结：${t.short}` : `签署${t.short}`}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          `;

        const heirloomHtml =
          !isHostile && relic
            ? `
              <div class="v17-heirloom-strip">
                <div class="v17-heirloom-copy">
                  <strong>镇邦秘宝：${esc(relic.name)}</strong>
                  <small>${esc(relic.stat)}</small>
                </div>
                <button
                  type="button"
                  class="crpg-brass-btn ${relicUnlocked && !relicClaimed ? 'btn-crimson' : ''} v10-xs-btn"
                  data-enc-action="claim-faction-heirloom"
                  data-power-id="${esc(pid)}"
                  data-relic-id="${esc(relic.id)}"
                  ${relicClaimed ? 'disabled' : ''}
                >
                  <span class="tabular-nums">${
                    relicClaimed
                      ? '已入秘宝库'
                      : relicUnlocked
                        ? `请领秘宝 (${relicPrice}金)`
                        : '缔结通商解锁'
                  }</span>
                </button>
              </div>
            `
            : '';

        return `
          <article
            class="v17-power-card ${isHostile ? 'is-hostile-bloc' : ''}"
            data-diplomacy-power-card="${esc(pid)}"
            style="--power-banner-hex:${esc(bannerCss)};"
          >
            <div>
              <div class="v17-pc-head">
                <div class="v17-pc-title">
                  <strong>${esc(pw.name)}</strong>
                  <small>执政首脑：${esc(pw.leaderName || '议会执政官')}</small>
                </div>
                <span class="v17-pc-bloc-tag">${esc(pw.blocLabelZh || '万邦政体')}</span>
              </div>

              <div class="v13-kingdom-kpi-row tabular-nums" style="margin:9px 0;">
                <span class="v13-clean-stat-chip">邦交 <strong>${esc(pw.standingLabel || '中立')}</strong></span>
                ${
                  isHostile
                    ? `<span class="v13-clean-stat-chip">威胁 <strong>暗域军团</strong></span>`
                    : `<span class="v13-clean-stat-chip">驼商关税 <strong>${tariffPct}%</strong>${pw.camelTariffDiscountPct > 0 ? ` (-35%优惠)` : ''}</span>`
                }
              </div>

              <div class="v17-pc-gauges tabular-nums">
                <div class="v17-gauge-item">
                  <span>${isHostile ? '暗域军备强度' : '领地繁荣指数'} ${prosperityVal}/100</span>
                  <div class="v17-gauge-track"><div class="v17-gauge-fill is-prosperity" style="width:${prosperityVal}%"></div></div>
                </div>
                <div class="v17-gauge-item">
                  <span>暗域腐化侵蚀 ${corruptionVal}/100</span>
                  <div class="v17-gauge-track"><div class="v17-gauge-fill is-corruption" style="width:${corruptionVal}%"></div></div>
                </div>
              </div>
            </div>

            ${treatyBtnsHtml}
            ${heirloomHtml}

            <footer class="v17-pc-foot">
              ${
                isHostile
                  ? `<small class="tabular-nums" style="color:#e5b8ae;">要塞坐标 ${Math.round(focusSpec.x)}m, ${Math.round(focusSpec.z)}m</small>`
                  : `<button
                       type="button"
                       class="crpg-brass-btn v10-xs-btn"
                       data-enc-action="send-diplomatic-envoy"
                       data-power-id="${esc(pid)}"
                     >
                       <span>遣使修好</span>
                     </button>`
              }
              <button
                type="button"
                class="crpg-brass-btn ${isHostile ? 'btn-crimson' : ''} v10-xs-btn"
                data-enc-action="focus-landmark"
                data-focus-scale="${esc(focusSpec.scale)}"
                data-focus-x="${Number(focusSpec.x).toFixed(1)}"
                data-focus-y="${Number(focusSpec.y).toFixed(1)}"
                data-focus-z="${Number(focusSpec.z).toFixed(1)}"
                data-focus-title="${esc(focusSpec.title)}"
              >
                <span>${isHostile ? '巡览暗域主堡' : '镜头巡览'}</span>
              </button>
            </footer>
          </article>
        `;
      })
      .join('');

    return `
      <section class="v17-fifteen-powers-hall" aria-label="十五方万邦外交与三大盟契签署厅">
        <div class="v13-prosperity-section-head" style="margin-top:4px;">
          <h4>万邦外交与盟契签署</h4>
          <small>通商互惠、边防联防与灵脉共研</small>
        </div>

        <div class="v17-diplomacy-kpi-banner tabular-nums">
          <div class="v17-dkb-chips">
            <span class="v13-clean-stat-chip">已缔结盟契 <strong>${totalTreaties}</strong> 宗</span>
            <span class="v13-clean-stat-chip">已获镇邦秘宝 <strong>${unlockedHeirloomCount}</strong> 件</span>
            <span class="v13-clean-stat-chip">联防增派边军 <strong>+${Number(matrix.coalitionPatrolCount || 0)}</strong> 队</span>
            <span class="v13-clean-stat-chip">灵脉共研检定修正 <strong>DC ${Number(matrix.arcaneResearchDcModifier || 0)}</strong></span>
            <span class="v13-clean-stat-chip">十方平均繁荣 <strong>${Math.round(Number(matrix.averageCivilProsperity || 66))}</strong></span>
            <span class="v13-clean-stat-chip">五暗域平均腐化 <strong>${Math.round(Number(matrix.averageDarkDomainCorruption || 80))}</strong></span>
          </div>
        </div>

        <div class="v17-treaty-doctrine-grid">${doctrineHtml}</div>

        <div class="v17-bloc-filter-bar">
          <div class="v17-bloc-btn-group" role="toolbar" aria-label="十五方阵营筛选">
            ${blocTabs
              .map(
                (bt) => `
                <button
                  type="button"
                  class="v17-bloc-filter-btn ${activeBloc === bt.id ? 'is-active' : ''}"
                  data-enc-action="filter-diplomacy-bloc"
                  data-bloc-id="${esc(bt.id)}"
                >
                  <span>${esc(bt.label)}</span>
                </button>
              `
              )
              .join('')}
          </div>
        </div>

        <div class="v17-fifteen-powers-grid">${powerCardsHtml}</div>
      </section>
    `;
  }

  /* ==========================================================================
   * 6. 【万象因果线谱（12 长歌 × 60 节点跨地域回响拓扑图 + 24 群像 + 38 任务链）】
   * ========================================================================== */

  _resolveLiveSagaEngine() {
    return (
      this._encounterData?.sagaEngine ||
      this.hud?.app?.narrative?.sagaEngine ||
      this.hud?.app?.narrativeHub?.sagaEngine ||
      this._previewSagaEngine
    );
  }

  _renderSagaNodeGlyphSvg(dimension = '', cx = 0, cy = 0, lit = false) {
    const stroke = lit ? '#fef08a' : '#c4a675';
    const fillAccent = lit ? '#eab308' : '#574229';
    if (dimension === 'surface_tavern_rumor') {
      return `
        <path d="M${cx - 8} ${cy + 5} Q${cx} ${cy + 12} ${cx + 8} ${cy + 5} L${cx + 6} ${cy - 4} H${cx - 6} Z" fill="${fillAccent}" stroke="${stroke}" stroke-width="1.3"/>
        <path d="M${cx} ${cy - 11} V${cy + 6} M${cx - 4} ${cy - 8} H${cx + 4}" stroke="${stroke}" stroke-width="1.3" stroke-linecap="round"/>
      `;
    }
    if (dimension === 'highway_waystation_encounter') {
      return `
        <path d="M ${cx} ${cy - 11} L ${cx + 9} ${cy - 3} L ${cx + 7} ${cy + 9} L ${cx - 7} ${cy + 9} L ${cx - 9} ${cy - 3} Z" fill="${fillAccent}" stroke="${stroke}" stroke-width="1.3"/>
        <circle cx="${cx}" cy="${cy + 1}" r="3.2" fill="${stroke}"/>
      `;
    }
    if (dimension === 'subterranean_house_journal') {
      return `
        <path d="M ${cx - 10} ${cy - 1} L ${cx} ${cy - 10} L ${cx + 10} ${cy - 1} Z" fill="${fillAccent}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="${cx - 7}" y="${cy - 1}" width="14" height="10" fill="none" stroke="${stroke}" stroke-width="1.3"/>
        <circle cx="${cx + 7}" cy="${cy + 4}" r="4.2" fill="none" stroke="${stroke}" stroke-width="1.2"/>
      `;
    }
    if (dimension === 'monster_relic_appraisal') {
      return `
        <circle cx="${cx - 2}" cy="${cy - 2}" r="6.8" fill="${fillAccent}" stroke="${stroke}" stroke-width="1.4"/>
        <path d="M${cx + 3} ${cy + 3} L${cx + 10} ${cy + 10}" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/>
        <path d="M ${cx - 2} ${cy - 6} L ${cx + 1} ${cy - 2} L ${cx - 2} ${cy + 2} L ${cx - 5} ${cy - 2} Z" fill="${stroke}"/>
      `;
    }
    return `
      <path d="M ${cx - 10} ${cy + 7} L ${cx - 8} ${cy - 5} L ${cx - 3} ${cy + 1} L ${cx} ${cy - 9} L ${cx + 3} ${cy + 1} L ${cx + 8} ${cy - 5} L ${cx + 10} ${cy + 7} Z" fill="${fillAccent}" stroke="${stroke}" stroke-width="1.3"/>
      <line x1="${cx - 10}" y1="${cy + 9}" x2="${cx + 10}" y2="${cy + 9}" stroke="${stroke}" stroke-width="1.5"/>
    `;
  }

  _formatUnvisitedSagaClueDirectionZh(node = {}) {
    const dimMeta = V18_SAGA_DIMENSION_META[node.dimension] || V18_SAGA_DIMENSION_META.surface_tavern_rumor;
    const locZh = V18_LOCATION_READABLE_ZH[node.locationId] || sanitizeDiegeticProse(node.locationId || `${resolveTerm('region.four_realms')}边疆要冲`);
    const houseDef =
      (node.subterraneanHouseType && DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES?.[node.subterraneanHouseType]) ||
      (node.subterraneanHouseType && SUBTERRANEAN_SUNKEN_HOUSE_ARCHETYPES?.[node.subterraneanHouseType]) ||
      null;
    const houseZh = houseDef?.nameZh || '';
    const floorPart = node.labyrinthFloor ? `地下迷宫第 ${node.labyrinthFloor} 层` : '';
    const housePart = houseZh ? `${houseZh}书案与铁锅炉台` : '';
    const targetSpot = [floorPart, housePart || locZh].filter(Boolean).join('｜');
    const npcPart = node.npcName ? `（可寻访关键人物：${node.npcName}）` : '';
    return `线索指向：${targetSpot} —— ${dimMeta.hintPrefixZh}${npcPart}`;
  }

  _resolveNextUnresolvedClueBreadcrumb(
    activeSaga = {},
    sagaEngine = null,
    activeSnapThread = {},
    progObj = null,
    linkedQuests = []
  ) {
    const sagaId = String(activeSaga?.id || 'saga_01_golden_country_chef');
    const nodes = Array.isArray(activeSaga?.nodes) ? activeSaga.nodes : [];
    const visitedSet = new Set(Array.isArray(activeSnapThread?.visitedNodeOrder) ? activeSnapThread.visitedNodeOrder : []);
    if (progObj?.nodeStates && typeof progObj.nodeStates === 'object') {
      for (const [nid, st] of Object.entries(progObj.nodeStates)) {
        if (st?.visited) visitedSet.add(nid);
      }
    }

    const upstreamRaw =
      typeof sagaEngine?.getNextUnresolvedClueBreadcrumb === 'function'
        ? sagaEngine.getNextUnresolvedClueBreadcrumb(sagaId)
        : null;

    const atlasSpec =
      resolveAtlasSagaThreadSpec(sagaId) ||
      CANONICAL_TWELVE_SAGA_ATLAS_THREADS?.[0] ||
      null;

    const sortedNodes = [...nodes].sort((a, b) => Number(a.orderHint || 0) - Number(b.orderHint || 0));
    const firstUnvisited =
      (upstreamRaw?.nodeId && nodes.find((n) => n.id === upstreamRaw.nodeId)) ||
      sortedNodes.find((n) => !visitedSet.has(n.id)) ||
      null;
    const allResolved = !firstUnvisited && sortedNodes.length > 0;
    const targetNode = firstUnvisited || sortedNodes[sortedNodes.length - 1] || {};

    const subNodeInThread =
      nodes.find((n) => n.labyrinthFloor || n.subterraneanHouseType) || targetNode;

    const targetStratumFloor = clamp(
      Number(
        upstreamRaw?.labyrinthFloor ||
          upstreamRaw?.targetStratumFloor ||
          targetNode.labyrinthFloor ||
          subNodeInThread?.labyrinthFloor ||
          atlasSpec?.targetStratumFloor ||
          1
      ),
      1,
      6
    );

    const rawHouseKey =
      upstreamRaw?.subterraneanHouseType ||
      targetNode.subterraneanHouseType ||
      subNodeInThread?.subterraneanHouseType ||
      atlasSpec?.subterraneanHouseId ||
      'sunken_royal_stone_cottage';

    const canonicalHouseDef =
      DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES?.[rawHouseKey] ||
      DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES?.[atlasSpec?.subterraneanHouseId] ||
      SUBTERRANEAN_SUNKEN_HOUSE_ARCHETYPES?.[rawHouseKey] ||
      DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES?.sunken_royal_stone_cottage ||
      null;

    const houseArchetypeId = canonicalHouseDef?.id || String(rawHouseKey);
    const subterraneanHouseNameZh =
      upstreamRaw?.subterraneanHouseNameZh ||
      canonicalHouseDef?.nameZh ||
      atlasSpec?.subterraneanHouseZh ||
      `地下第 ${targetStratumFloor} 层半沉石屋安全屋`;

    const surfacePolityZh =
      upstreamRaw?.surfacePolityZh ||
      V18_LOCATION_READABLE_ZH[targetNode.locationId] ||
      V18_LOCATION_READABLE_ZH[atlasSpec?.settlementStops?.[0]] ||
      '碎石水车峡谷驿';

    const dimMeta =
      V18_SAGA_DIMENSION_META[targetNode.dimension] ||
      V18_SAGA_DIMENSION_META.surface_tavern_rumor;

    const visitedCount = visitedSet.size;
    const primaryQuest = linkedQuests[0] || null;
    const secondQuest = linkedQuests[1] || null;
    const questTitles = [primaryQuest?.titleZh, secondQuest?.titleZh].filter(Boolean).join('》《');
    const insightBonus = Math.min(5, Math.max(1, visitedCount + 1));
    const gpBonusPct = 15 + visitedCount * 5;
    const questEchoBonusZh =
      upstreamRaw?.questEchoBonusZh ||
      (questTitles
        ? `关联《${questTitles}》：前尘伏线已印证 ${visitedCount}/5 处，分支技能检定享 +${insightBonus} 互文洞察加值，结算额外获 +${gpBonusPct}% 公会功绩并解锁顺/逆序专属回响台词`
        : `前尘伏线已印证 ${visitedCount}/5 处，后续多分支任务检定享 +${insightBonus} 互文洞察加值与 +${gpBonusPct}% 公会功绩加成`);

    return {
      sagaId,
      allResolved,
      visitedCount,
      nodeId: targetNode.id || '',
      nodeTitleZh: stripBookQuotes(upstreamRaw?.nodeTitleZh || targetNode.title || '待寻访伏线节点'),
      dimensionLabelZh: dimMeta.shortZh,
      npcNameZh: upstreamRaw?.npcNameZh || targetNode.npcName || '边疆见证人',
      surfacePolityZh,
      targetStratumFloor,
      houseArchetypeId,
      subterraneanHouseNameZh,
      shortHouseNameZh: concisePlaceTitle(subterraneanHouseNameZh, 11),
      directionHintZh:
        upstreamRaw?.directionHintZh ||
        this._formatUnvisitedSagaClueDirectionZh(targetNode),
      questEchoBonusZh
    };
  }

  buildSagaTapestryTabHtml(overrideState = {}) {
    if (overrideState.sagaId) this._selectedSagaThreadId = String(overrideState.sagaId);
    if (overrideState.nodeId) this._selectedSagaNodeId = String(overrideState.nodeId);
    if (overrideState.sagaEngine) {
      this._encounterData = { ...(this._encounterData || {}), sagaEngine: overrideState.sagaEngine };
    }
    return this._buildSagaTapestryTabHtml(this._normalizeEncounterView(this._encounterData));
  }

  _buildSagaTapestryTabHtml(_ev = {}) {
    const sagaEngine = this._resolveLiveSagaEngine();
    const snap =
      typeof sagaEngine?.getSagaGraphSnapshot === 'function'
        ? sagaEngine.getSagaGraphSnapshot()
        : { threads: [], totalThreads: 12, totalNodes: 60, discoveredNodeCount: 0, completedThreadCount: 0, outOfOrderThreadIds: [] };

    const threads = INTERCONNECTED_SAGA_THREADS || [];
    const activeSaga =
      threads.find((t) => t.id === this._selectedSagaThreadId) ||
      threads[0];
    if (activeSaga && activeSaga.id !== this._selectedSagaThreadId) {
      this._selectedSagaThreadId = activeSaga.id;
    }

    const snapThreadMap = new Map((snap.threads || []).map((t) => [t.threadId, t]));
    const activeSnapThread = snapThreadMap.get(activeSaga?.id) || {
      visitedNodeOrder: [],
      visitedCount: 0,
      isOutOfOrderDiscovery: false,
      nodes: []
    };
    const progObj = sagaEngine?.threadProgress?.get?.(activeSaga?.id) || null;

    const nodes = Array.isArray(activeSaga?.nodes) ? activeSaga.nodes : [];
    const selectedNode =
      nodes.find((n) => n.id === this._selectedSagaNodeId) ||
      nodes[0];
    if (selectedNode && selectedNode.id !== this._selectedSagaNodeId) {
      this._selectedSagaNodeId = selectedNode.id;
    }

    const all38Quests = getUnifiedThirtyEightQuestChains();
    const castList = Array.isArray(ISEKAI_RECURRING_CAST_NPCS) ? ISEKAI_RECURRING_CAST_NPCS : [];

    // Sidebar 12 Sagas (Low-Density: Voxel Icon + Title + Short Progress Tag)
    const sidebarHtml = threads
      .map((th) => {
        const st = snapThreadMap.get(th.id);
        const visCnt = Number(st?.visitedCount || 0);
        const isReverse = Boolean(st?.isOutOfOrderDiscovery);
        const isSel = th.id === activeSaga?.id;
        const cleanTitle = stripBookQuotes(th.title || th.id);
        const thVoxelId = resolveV19EntityVoxelIconId({ id: th.id, nameZh: cleanTitle }, 'hud_chronicle_codex');
        return `
          <button
            type="button"
            class="v18-saga-thread-btn ${isSel ? 'is-active' : ''}"
            data-enc-action="select-saga-thread"
            data-saga-id="${esc(th.id)}"
          >
            <div class="v18-saga-thread-top tabular-nums">
              <span style="display:inline-flex;align-items:center;gap:6px;">${voxImg(thVoxelId, 20)}<span>第${String(th.index).padStart(2, '0')}卷</span></span>
              <span>${isReverse ? '逆序｜' : ''}${visCnt}/5</span>
            </div>
            <strong>${esc(cleanTitle)}</strong>
          </button>
        `;
      })
      .join('');

    // Build SVG Coordinates & Causal Flow Arcs across the 5 canonical dimensions
    const nodeCoordById = new Map();
    nodes.forEach((nd, idx) => {
      const dm = V18_SAGA_DIMENSION_META[nd.dimension] || Object.values(V18_SAGA_DIMENSION_META)[idx % 5];
      nodeCoordById.set(nd.id, {
        x: dm.x,
        y: dm.y,
        roman: dm.roman,
        dimShortZh: dm.shortZh,
        dimSubZh: dm.subZh,
        node: nd
      });
    });

    // 1) Potential 10-pair non-linear resonance web (subtle brass astrolabe curves)
    const backgroundWebPaths = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodeCoordById.get(nodes[i].id);
        const b = nodeCoordById.get(nodes[j].id);
        if (!a || !b) continue;
        const midX = ((a.x + b.x) * 0.5).toFixed(1);
        const archLift = (j - i) === 1 ? -26 : -38 - (j - i) * 11;
        const midY = (Math.min(a.y, b.y) + archLift).toFixed(1);
        backgroundWebPaths.push(
          `<path d="M ${a.x} ${a.y} Q ${midX} ${midY} ${b.x} ${b.y}" fill="none" stroke="#8f7242" stroke-width="1.15" stroke-dasharray="4 5" opacity="0.34"/>`
        );
      }
    }

    // 2) Active Golden Causal Flow Lines tracing player's real discovery sequence + intertext echoes into selectedNode
    const visitedOrder = Array.isArray(activeSnapThread.visitedNodeOrder) ? activeSnapThread.visitedNodeOrder : [];
    const activeCausalPaths = [];
    for (let k = 1; k < visitedOrder.length; k++) {
      const fromId = visitedOrder[k - 1];
      const toId = visitedOrder[k];
      const a = nodeCoordById.get(fromId);
      const b = nodeCoordById.get(toId);
      if (!a || !b) continue;
      const isReverseStep = b.node.orderHint < a.node.orderHint;
      const midX = ((a.x + b.x) * 0.5).toFixed(1);
      const midY = (isReverseStep ? Math.max(a.y, b.y) + 42 : Math.min(a.y, b.y) - 36).toFixed(1);
      const strokeUrl = isReverseStep ? 'url(#v18ReverseEchoGrad)' : 'url(#v18GoldCausalGrad)';
      const markerUrl = isReverseStep ? 'url(#v18ArrowReverse)' : 'url(#v18ArrowGold)';
      activeCausalPaths.push(`
        <path d="M ${a.x} ${a.y} Q ${midX} ${midY} ${b.x} ${b.y}" fill="none" stroke="${strokeUrl}" stroke-width="4.2" opacity="0.28"/>
        <path d="M ${a.x} ${a.y} Q ${midX} ${midY} ${b.x} ${b.y}" fill="none" stroke="${strokeUrl}" stroke-width="2.3" marker-end="${markerUrl}"/>
        <rect x="${Number(midX) - 28}" y="${Number(midY) - 9}" width="56" height="16" rx="3" fill="#1a120b" stroke="${isReverseStep ? '#fbbf24' : '#fde047'}" stroke-width="0.9"/>
        <text x="${midX}" y="${Number(midY) + 2.5}" text-anchor="middle" fill="${isReverseStep ? '#fde68a' : '#fef9c3'}" font-size="9.2" font-weight="700">${isReverseStep ? '逆序印证' : '前尘伏线'}</text>
      `);
    }

    // 3) Dimension headers & 5 interactive SVG node medallions
    const dimHeadersSvg = Object.values(V18_SAGA_DIMENSION_META)
      .map(
        (dm) => `
        <g transform="translate(${dm.x}, 22)">
          <rect x="-74" y="-13" width="148" height="26" rx="3" fill="#231910" stroke="#9e7b44" stroke-width="1"/>
          <text x="0" y="-1" text-anchor="middle" fill="#fde68a" font-size="10.8" font-weight="700">${esc(dm.roman)}｜${esc(dm.shortZh)}</text>
          <text x="0" y="10" text-anchor="middle" fill="#bfa882" font-size="8.4">${esc(dm.subZh)}</text>
        </g>
        <line x1="${dm.x}" y1="36" x2="${dm.x}" y2="224" stroke="#6e5632" stroke-width="0.8" stroke-dasharray="2 4" opacity="0.45"/>
      `
      )
      .join('');

    const nodesSvg = nodes
      .map((nd) => {
        const c = nodeCoordById.get(nd.id);
        const nState = progObj?.nodeStates?.[nd.id] || activeSnapThread.nodes?.find((x) => x.nodeId === nd.id) || {};
        const visited = Boolean(nState.visited);
        const stepIdx = visitedOrder.indexOf(nd.id);
        const isSel = nd.id === selectedNode?.id;
        const outerStroke = isSel ? '#fde047' : visited ? '#eab308' : '#8a6d3f';
        const ringFill = visited ? '#3a2611' : '#1b140d';
        const shortNodeTitle = concisePlaceTitle(stripBookQuotes(nd.title || nd.id), 11);
        const statusText = visited ? `第${stepIdx + 1}站已印证` : `待寻访`;

        return `
          <g
            class="v18-saga-svg-node ${visited ? 'is-visited' : 'is-unvisited'} ${isSel ? 'is-selected' : ''}"
            data-enc-action="select-saga-node"
            data-saga-id="${esc(activeSaga.id)}"
            data-node-id="${esc(nd.id)}"
          >
            ${isSel ? `<circle cx="${c.x}" cy="${c.y}" r="36" fill="none" stroke="#fde047" stroke-width="1.6" stroke-dasharray="5 3" opacity="0.92"/>` : ''}
            ${visited ? `<circle cx="${c.x}" cy="${c.y}" r="31" fill="#eab308" opacity="0.16"/>` : ''}
            <circle cx="${c.x}" cy="${c.y}" r="26" fill="${ringFill}" stroke="${outerStroke}" stroke-width="${isSel ? '2.6' : '1.8'}"/>
            <circle cx="${c.x}" cy="${c.y}" r="21" fill="none" stroke="${outerStroke}" stroke-width="0.8" opacity="0.7"/>
            ${this._renderSagaNodeGlyphSvg(nd.dimension, c.x, c.y, visited || isSel)}
            <rect x="${c.x - 34}" y="${c.y - 42}" width="68" height="14" rx="7" fill="${visited ? '#713f12' : '#261c12'}" stroke="${outerStroke}" stroke-width="0.9"/>
            <text x="${c.x}" y="${c.y - 32.2}" text-anchor="middle" fill="${visited ? '#fef08a' : '#cbb692'}" font-size="8.8" font-weight="700">${esc(statusText)}</text>
            <rect x="${c.x - 72}" y="${c.y + 31}" width="144" height="34" rx="3" fill="#17110b" stroke="${outerStroke}" stroke-width="${isSel ? '1.5' : '0.9'}"/>
            <text x="${c.x}" y="${c.y + 45}" text-anchor="middle" fill="#fef3c7" font-size="10.4" font-weight="700">${esc(shortNodeTitle)}</text>
            <text x="${c.x}" y="${c.y + 58}" text-anchor="middle" fill="#c4ae88" font-size="8.8">${esc(concisePlaceTitle(nd.npcName || V18_LOCATION_READABLE_ZH[nd.locationId] || '', 12))}</text>
          </g>
        `;
      })
      .join('');

    const crossSagaSvgBadges = (activeSaga?.crossSagaLinks || [])
      .slice(0, 2)
      .map((lk, idx) => {
        const targetThread = INTERCONNECTED_SAGA_BY_ID?.[lk.targetSagaId];
        const targetName = stripBookQuotes(targetThread?.title || lk.targetSagaId);
        const bx = idx === 0 ? 250 : 630;
        return `
          <g class="v18-saga-svg-node" data-enc-action="select-saga-thread" data-saga-id="${esc(lk.targetSagaId)}">
            <rect x="${bx - 172}" y="233" width="344" height="24" rx="4" fill="#24190f" stroke="#ca8a04" stroke-width="1.1"/>
            <text x="${bx}" y="248.5" text-anchor="middle" fill="#fde68a" font-size="10" font-weight="700">跨卷遥相呼应：点击跳转《${esc(concisePlaceTitle(targetName, 16))}》</text>
          </g>
        `;
      })
      .join('');

    const tapestrySvgHtml = `
      <svg class="v18-saga-tapestry-svg" viewBox="0 0 880 266" role="img" aria-label="万象群像古典星轨羊皮卷因果连线图谱">
        <defs>
          <radialGradient id="v18TapestryParchmentBg" cx="50%" cy="48%" r="65%">
            <stop offset="0%" stop-color="#2c1f13"/>
            <stop offset="68%" stop-color="#1a120b"/>
            <stop offset="100%" stop-color="#110c07"/>
          </radialGradient>
          <linearGradient id="v18GoldCausalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#fde047"/>
            <stop offset="50%" stop-color="#eab308"/>
            <stop offset="100%" stop-color="#fef08a"/>
          </linearGradient>
          <linearGradient id="v18ReverseEchoGrad" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stop-color="#fb7185"/>
            <stop offset="50%" stop-color="#f59e0b"/>
            <stop offset="100%" stop-color="#fef08a"/>
          </linearGradient>
          <marker id="v18ArrowGold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#fde047"/>
          </marker>
          <marker id="v18ArrowReverse" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#fbbf24"/>
          </marker>
        </defs>
        <rect x="0" y="0" width="880" height="266" fill="url(#v18TapestryParchmentBg)" stroke="#a88448" stroke-width="2"/>
        <circle cx="440" cy="136" r="114" fill="none" stroke="#7c6036" stroke-width="0.9" stroke-dasharray="3 5" opacity="0.36"/>
        <circle cx="440" cy="136" r="188" fill="none" stroke="#7c6036" stroke-width="0.8" opacity="0.26"/>
        <line x1="56" y1="136" x2="824" y2="136" stroke="#785d34" stroke-width="0.8" opacity="0.32"/>
        ${dimHeadersSvg}
        ${backgroundWebPaths.join('')}
        ${activeCausalPaths.join('')}
        ${nodesSvg}
        ${crossSagaSvgBadges}
      </svg>
    `;

    const selNodeState = progObj?.nodeStates?.[selectedNode?.id] || {};
    const selVisited = Boolean(selNodeState.visited);
    const unlockedEchoParagraphs = [];
    if (selVisited && selectedNode?.intertextWhenAfter) {
      const priorIds = visitedOrder.filter((id) => id !== selectedNode.id);
      for (const pid of priorIds) {
        const echoSentence = selectedNode.intertextWhenAfter[pid];
        if (!echoSentence) continue;
        const pDef = nodes.find((n) => n.id === pid);
        const isRev = Boolean(pDef && pDef.orderHint > selectedNode.orderHint);
        unlockedEchoParagraphs.push(
          `${isRev ? '【逆序印证回响】' : '【前尘伏线呼应】'}（${stripBookQuotes(pDef?.title || pid)}）：${echoSentence}`
        );
      }
    }
    const crossParagraphs = (activeSaga?.crossSagaLinks || []).map((lk) => {
      const sisterTitle = stripBookQuotes(INTERCONNECTED_SAGA_BY_ID?.[lk.targetSagaId]?.title || lk.targetSagaId);
      return `【跨卷呼应《${sisterTitle}》】${lk.resonanceNoteZh}`;
    });

    const nodeVoxelId = resolveV19EntityVoxelIconId(selectedNode?.dimension, 'hud_chronicle_codex');
    const rawNodeDigest = selVisited
      ? selectedNode?.baseSceneZh || selectedNode?.dialogueZh || '此节点前尘伏线已铭刻。'
      : this._formatUnvisitedSagaClueDirectionZh(selectedNode);
    const nodeOneLineSummary = slimDigestZh(rawNodeDigest, 34);

    const nodeDrawerKey = this._registerReadingDrawerEntry(`saga::node::${selectedNode?.id || 'default'}`, {
      iconId: nodeVoxelId,
      badgeZh: selVisited ? '已亲历节点手记' : '寻访方位详录',
      titleZh: stripBookQuotes(selectedNode?.title || '伏线节点'),
      paragraphsZh: selVisited
        ? [
            selectedNode?.baseSceneZh || '',
            selectedNode?.dialogueZh || '',
            ...(unlockedEchoParagraphs.length > 0
              ? unlockedEchoParagraphs
              : [selectedNode?.firstDiscoveryNoteZh || '此节点已成为后续跨层奇遇的前尘伏线。']),
            ...crossParagraphs
          ]
        : [
            this._formatUnvisitedSagaClueDirectionZh(selectedNode),
            '支持任意正序或逆序探索：若先在迷宫民居阅得手记再折返地表酒馆，将自动触发逆序印证台词。',
            ...crossParagraphs
          ]
    });

    const nodeChoicesHtml = (selectedNode?.choices || [])
      .map(
        (ch) => `
        <button
          type="button"
          class="crpg-brass-btn ${selVisited && selNodeState.chosenChoiceId === ch.id ? 'v10-gilded-turnin-btn' : 'btn-crimson'} v10-xs-btn"
          data-enc-action="advance-saga-node"
          data-saga-id="${esc(activeSaga.id)}"
          data-node-id="${esc(selectedNode.id)}"
          data-choice-id="${esc(ch.id)}"
        >
          <span>[${esc(ch.skill || '探索')} DC${Number(ch.dc || 11)}] ${esc(concisePlaceTitle(ch.label, 16))}</span>
        </button>
      `
      )
      .join('');

    const isNodeDrawerOpen = this._activeReadingDrawerKey === nodeDrawerKey;
    const nodeInspectorHtml = `
      <div class="v18-parchment-box">
        <div class="v19-slim-card">
          <div class="v19-slim-card-main">
            <span class="v19-voxel-badge-box">${voxImg(nodeVoxelId, 40)}</span>
            <div>
              <div class="v19-slim-title-row">
                <strong>${esc(stripBookQuotes(selectedNode?.title || ''))}</strong>
                <span class="v19-progress-tag">${selVisited ? '已亲历印证' : '待寻访'}</span>
                <span class="v19-progress-tag">${esc(V18_SAGA_DIMENSION_META[selectedNode?.dimension]?.shortZh || '伏线')}</span>
              </div>
              <p class="v19-slim-digest">${esc(nodeOneLineSummary)}</p>
            </div>
          </div>
          <button
            type="button"
            class="crpg-brass-btn v10-xs-btn"
            data-enc-action="toggle-reading-drawer"
            data-drawer-key="${esc(nodeDrawerKey)}"
            aria-expanded="${isNodeDrawerOpen ? 'true' : 'false'}"
          >
            <span>${isNodeDrawerOpen ? '收起手记' : '展开阅读手记'}</span>
          </button>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
          ${nodeChoicesHtml}
          <button
            type="button"
            class="crpg-brass-btn v10-xs-btn"
            data-enc-action="demo-reverse-saga"
            data-saga-id="${esc(activeSaga.id)}"
          >
            <span>演练逆序印证</span>
          </button>
        </div>
      </div>
    `;

    const linkedNpcs = castList.filter(
      (npc) => npc.primarySagaId === activeSaga?.id || (Array.isArray(npc.linkedSagaIds) && npc.linkedSagaIds.includes(activeSaga?.id))
    );
    const linkedQuests = all38Quests.filter((q) => q.linkedSagaId === activeSaga?.id);

    const breadcrumb = this._resolveNextUnresolvedClueBreadcrumb(
      activeSaga,
      sagaEngine,
      activeSnapThread,
      progObj,
      linkedQuests
    );

    const bcDigest = slimDigestZh(`${breadcrumb.surfacePolityZh}至地下F${breadcrumb.targetStratumFloor}${breadcrumb.shortHouseNameZh}`, 34);
    const breadcrumbCardHtml = `
      <div class="v18-breadcrumb-compass-card" data-hook="v18SagaBreadcrumbCard">
        <div class="v18-breadcrumb-head">
          <strong style="color:#fef08a;font-size:13px;">寻踪指引：${esc(concisePlaceTitle(breadcrumb.nodeTitleZh, 12))}</strong>
          <span class="v19-progress-tag tabular-nums">${breadcrumb.allResolved ? '五维收束' : `已印证 ${breadcrumb.visitedCount}/5`}</span>
        </div>
        <p class="v19-slim-digest">${esc(bcDigest)}</p>
        <div class="v18-breadcrumb-actions">
          <button
            type="button"
            class="crpg-brass-btn v10-gilded-turnin-btn v10-xs-btn"
            data-saga-locate-atlas="${esc(activeSaga?.id || '')}"
            data-enc-action="saga-locate-atlas"
            data-saga-id="${esc(activeSaga?.id || '')}"
          >
            <span>舆图高亮连线</span>
          </button>
          <button
            type="button"
            class="crpg-brass-btn btn-crimson v10-xs-btn"
            data-saga-enter-stratum="${breadcrumb.targetStratumFloor}"
            data-enc-action="saga-enter-stratum"
            data-saga-id="${esc(activeSaga?.id || '')}"
            data-stratum-floor="${breadcrumb.targetStratumFloor}"
            data-house-archetype="${esc(breadcrumb.houseArchetypeId)}"
          >
            <span>直达地下 F${breadcrumb.targetStratumFloor}</span>
          </button>
        </div>
      </div>
    `;

    const npcCardsHtml = linkedNpcs
      .map((npc) => {
        const floorsTxt = (npc.dungeonFloors || []).map((f) => `F${f}`).join('/');
        const npcVoxId = resolveV19EntityVoxelIconId({ id: npc.id, nameZh: npc.tradeSpecialtyZh || npc.titleZh }, 'hud_party_banner');
        const npcDrawerKey = this._registerReadingDrawerEntry(`saga::npc::${npc.id}`, {
          iconId: npcVoxId,
          badgeZh: `安全屋 ${floorsTxt}`,
          titleZh: `${npc.nameZh}（${npc.titleZh}）`,
          paragraphsZh: [
            `地表驻地：${npc.overworldHomeNameZh || '自由游历'}｜拿手专长：${npc.tradeSpecialtyZh || '迷宫探险'}`,
            `因果回响：${npc.sagaEchoZh || ''}`
          ]
        });
        return `
          <div class="v19-slim-card" style="padding:8px 11px;">
            <div class="v19-slim-card-main">
              ${voxImg(npcVoxId, 32)}
              <div>
                <div class="v19-slim-title-row">
                  <strong>${esc(npc.nameZh)}</strong>
                  <span class="v19-progress-tag tabular-nums">安全屋 ${esc(floorsTxt)}</span>
                </div>
                <p class="v19-slim-digest">${esc(slimDigestZh(npc.sagaEchoZh || npc.tradeSpecialtyZh || npc.titleZh, 32))}</p>
              </div>
            </div>
            <button type="button" class="crpg-brass-btn v10-xs-btn" data-enc-action="toggle-reading-drawer" data-drawer-key="${esc(npcDrawerKey)}">
              <span>展开阅读手记</span>
            </button>
          </div>
        `;
      })
      .join('');

    const questCardsHtml = linkedQuests
      .slice(0, 3)
      .map((q) => {
        const qDrawerKey = this._registerReadingDrawerEntry(`saga::quest::${q.id}`, {
          iconId: 'item_wax_sealed_scroll',
          badgeZh: `${q.kindZh}（${q.branchCount}分支）`,
          titleZh: q.titleZh,
          paragraphsZh: [`联络人物：${q.npcZh}`, q.summaryZh]
        });
        return `
          <div class="v19-slim-card" style="padding:8px 11px;">
            <div class="v19-slim-card-main">
              ${voxImg('item_wax_sealed_scroll', 28)}
              <div>
                <div class="v19-slim-title-row">
                  <strong>${esc(concisePlaceTitle(q.titleZh, 13))}</strong>
                  <span class="v19-progress-tag">${q.branchCount}分支</span>
                </div>
                <p class="v19-slim-digest">${esc(slimDigestZh(q.summaryZh, 32))}</p>
              </div>
            </div>
            <button type="button" class="crpg-brass-btn v10-xs-btn" data-enc-action="toggle-reading-drawer" data-drawer-key="${esc(qDrawerKey)}">
              <span>展开阅读手记</span>
            </button>
          </div>
        `;
      })
      .join('');

    return `
      <div class="v18-tapestry-kpi-ribbon tabular-nums">
        <div style="display:flex;flex-wrap:wrap;gap:7px;">
          <span class="v13-clean-stat-chip">长歌 <strong>${threads.length}</strong> 卷</span>
          <span class="v13-clean-stat-chip">已印证 <strong>${Number(snap.discoveredNodeCount || 0)}/60</strong></span>
          <span class="v13-clean-stat-chip">游历群像 <strong>${castList.length}</strong> 位</span>
          <span class="v13-clean-stat-chip">任务链 <strong>${all38Quests.length}</strong> 条</span>
        </div>
        <span style="font-size:11.5px;color:#fde68a;">当前：${esc(stripBookQuotes(activeSaga?.title || ''))}</span>
      </div>

      ${this._buildReadingDrawerHtml('saga::')}

      <div class="v18-tapestry-layout">
        <aside class="v18-saga-thread-sidebar v12-walnut-scroll" aria-label="十二卷跨大陆因果长歌目录">
          ${sidebarHtml}
        </aside>

        <div>
          <section class="v18-saga-svg-stage">
            <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:6px;margin-bottom:4px;">
              <strong style="color:#fef08a;font-size:13.6px;">${esc(stripBookQuotes(activeSaga?.title || ''))}</strong>
              <span class="tabular-nums" style="font-size:11.3px;color:#fde047;">
                进度 ${activeSnapThread.visitedCount || 0}/5 ${activeSnapThread.isOutOfOrderDiscovery ? '｜ 逆序觉醒' : ''}
              </span>
            </div>
            ${tapestrySvgHtml}
          </section>

          <div class="v18-saga-detail-grid">
            ${nodeInspectorHtml}
            <div class="v18-parchment-box">
              ${breadcrumbCardHtml}
              <div class="v18-cast-mini-list">${npcCardsHtml}</div>
              <div class="v18-cast-mini-list" style="margin-top:8px;">${questCardsHtml}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* ==========================================================================
   * 7. 【迷宫六层生态剖面与十二天象万象志（左：迷宫饭六层纵剖图 ｜ 右：十二天象仪）】
   * ========================================================================== */

  _triggerEnterLabyrinthStratum(floorNumber = 1) {
    const f = clamp(Number(floorNumber) || 1, 1, 6);
    this._selectedLabyrinthStratumFloor = f;
    const strataList = Array.isArray(DUNGEON_MESHI_STRATA_LIST) && DUNGEON_MESHI_STRATA_LIST.length >= 6
      ? DUNGEON_MESHI_STRATA_LIST
      : Object.values(DUNGEON_MESHI_STRATA_PROFILES || {});
    const stratumProfile = strataList.find((s) => Number(s.stratumIndex || s.floorNumberHint) === f) || strataList[f - 1] || null;
    const ecoMeta = V18_STRATUM_ECOLOGY_GOURMET_ATLAS[f] || V18_STRATUM_ECOLOGY_GOURMET_ATLAS[1];
    const entranceObj =
      (WORLD_LABYRINTH_ENTRANCES || []).find((g) => g.id === ecoMeta.recommendedGateId) ||
      (WORLD_LABYRINTH_ENTRANCES || [])[f - 1] ||
      (WORLD_LABYRINTH_ENTRANCES || [])[0] ||
      { id: ecoMeta.recommendedGateId };

    const hook =
      this._cb(this._encounterCallbacks, 'onEnterLabyrinthStratum') ||
      this._cb(this._labyrinthCallbacks, 'onEnterLabyrinthStratum');
    if (hook) {
      hook(f, stratumProfile, entranceObj);
    } else {
      const fallbackEnter =
        this._cb(this._labyrinthCallbacks, 'onEnterLabyrinth') ||
        this._cb(this._encounterCallbacks, 'onEnterLabyrinth');
      if (fallbackEnter) {
        fallbackEnter(entranceObj.id, { targetFloor: f, stratumProfile, entrance: entranceObj });
      }
    }

    this._lastResolutionBanner = {
      title: `深入地下迷宫第 ${f} 生态层：${stratumProfile?.nameZh || ''}`,
      narrative: sanitizeDiegeticProse(`已锁定地表入口【${concisePlaceTitle(entranceObj?.nameZh || entranceObj?.id, 16)}】，直抵 F${f} ${DUNGEON_SAFEHOUSE_ANCHOR_CATALOG?.[f]?.nameZh || '铁锅篝火安全屋'}！`)
    };
    this._labyrinthFeedbackMsg = this._lastResolutionBanner.narrative;
    this._notify(this._lastResolutionBanner.title, this._lastResolutionBanner.narrative);
    if (this._encounterModalOpen) this.renderEncounterModal();
    if (this._labyrinthModalOpen) this.renderLabyrinthPortalModal();
  }

  _triggerPreviewWeatherState(weatherProfileId = 'clear_radiant_breeze') {
    const pid = resolveCanonicalV18WeatherId(weatherProfileId);
    this._selectedV18WeatherProfileId = pid;
    const prof = V18_WEATHER_PROFILES?.[pid] || null;
    this._seasonState.v18WeatherId = pid;
    if (prof?.legacyWeatherId) {
      this._seasonState.weather = prof.legacyWeatherId;
    } else {
      this._seasonState.weather = pid;
    }

    const previewHook =
      this._cb(this._encounterCallbacks, 'onPreviewWeatherState') ||
      this._cb(this._seasonCallbacks, 'onPreviewWeatherState');
    if (previewHook) {
      previewHook(pid, prof);
    } else {
      const legacyHook = this._cb(this._seasonCallbacks, 'onSelectWeather');
      if (legacyHook) legacyHook(pid);
      else this._seasonState.eng?.setWeather?.(pid);
    }

    this.updateSeasonWeatherBadge(this._seasonState);
    this._lastResolutionBanner = {
      title: `天象法则切换预览：${prof?.nameZh || pid}`,
      narrative: sanitizeDiegeticProse(prof?.gameplaySummaryZh || '体积天象粒子、地表湿润积雪与战斗坐骑法则已同步更新。')
    };
    this._notify(this._lastResolutionBanner.title, this._lastResolutionBanner.narrative);
    if (this._encounterModalOpen) this.renderEncounterModal();
  }

  _renderSubterraneanHouseFacadeSvg(archetypeId = '', x = 0, y = 0, labelShortZh = '') {
    const id = String(archetypeId || 'sunken_royal_stone_cottage');
    let art = '';
    if (id === 'sunken_royal_stone_cottage') {
      art = `
        <rect x="3" y="15" width="26" height="11" fill="#6b7280" stroke="#e5dcc8" stroke-width="0.9"/>
        <rect x="1" y="8" width="30" height="8" fill="#dfd3bc" stroke="#784f2a" stroke-width="1"/>
        <line x1="9" y1="8" x2="9" y2="16" stroke="#784f2a" stroke-width="1"/>
        <line x1="23" y1="8" x2="23" y2="16" stroke="#784f2a" stroke-width="1"/>
        <path d="M 0 8 L 16 0 L 32 8 Z" fill="#7c3f23" stroke="#fde68a" stroke-width="0.8"/>
        <rect x="13" y="18" width="6" height="8" fill="#451a03"/>
        <circle cx="5" cy="12" r="1.8" fill="#fde047"/><circle cx="27" cy="19" r="2" fill="#f59e0b"/>
      `;
    } else if (id === 'adventurer_guild_relay_outpost_house') {
      art = `
        <rect x="3" y="11" width="26" height="15" fill="#7c5836" stroke="#e7d7b9" stroke-width="0.9"/>
        <path d="M 1 11 L 16 2 L 31 11 Z" fill="#1e5641" stroke="#6ee7b7" stroke-width="0.9"/>
        <rect x="6" y="15" width="7" height="6" fill="#fef3c7" stroke="#92400e" stroke-width="0.7"/>
        <path d="M 16 4.5 L 17.5 7.5 L 20.5 8 L 18.2 10 L 18.8 12.8 L 16 11.2 L 13.2 12.8 L 13.8 10 L 11.5 8 L 14.5 7.5 Z" fill="#fde047"/>
        <rect x="20" y="16" width="5" height="10" fill="#3f2713"/>
      `;
    } else if (id === 'underground_stream_watermill_house') {
      art = `
        <rect x="8" y="10" width="23" height="16" fill="#6d4c34" stroke="#e2d2b5" stroke-width="0.9"/>
        <path d="M 6 10 L 19.5 2 L 33 10 Z" fill="#523724" stroke="#fcd34d" stroke-width="0.8"/>
        <circle cx="8" cy="19" r="7.5" fill="#291d12" stroke="#fbbf24" stroke-width="1.4"/>
        <line x1="0.5" y1="19" x2="15.5" y2="19" stroke="#fde68a" stroke-width="1"/>
        <line x1="8" y1="11.5" x2="8" y2="26.5" stroke="#fde68a" stroke-width="1"/>
        <line x1="2.8" y1="13.8" x2="13.2" y2="24.2" stroke="#fde68a" stroke-width="0.9"/>
        <rect x="20" y="15" width="5" height="5" fill="#fef08a"/>
      `;
    } else if (id === 'orc_forager_timber_granary_hut') {
      art = `
        <rect x="3" y="13" width="20" height="13" fill="#5c3d24" stroke="#d6b88c" stroke-width="0.9"/>
        <line x1="8" y1="13" x2="8" y2="26" stroke="#3b2514" stroke-width="1"/>
        <line x1="13" y1="13" x2="13" y2="26" stroke="#3b2514" stroke-width="1"/>
        <line x1="18" y1="13" x2="18" y2="26" stroke="#3b2514" stroke-width="1"/>
        <path d="M 1 13 L 13 2 L 25 13 Z" fill="#854d0e" stroke="#fde68a" stroke-width="0.8"/>
        <path d="M25 26 V14 H32 V26 M27 16 V21 M30 16 V21" fill="none" stroke="#fb923c" stroke-width="1.2"/>
      `;
    } else if (id === 'sunken_canal_bell_chapel') {
      art = `
        <rect x="4" y="13" width="20" height="13" fill="#94a3b8" stroke="#f1f5f9" stroke-width="0.9"/>
        <path d="M 2 13 L 14 6 L 26 13 Z" fill="#334155" stroke="#99f6e4" stroke-width="0.8"/>
        <rect x="21" y="5" width="8" height="21" fill="#64748b" stroke="#e2e8f0" stroke-width="0.9"/>
        <path d="M 20 5 L 25 -3 L 30 5 Z" fill="#1e293b" stroke="#fde047" stroke-width="0.8"/>
        <circle cx="25" cy="9" r="2.1" fill="#fbbf24"/>
        <circle cx="12" cy="18" r="3" fill="#38bdf8" stroke="#fef08a" stroke-width="0.8"/>
      `;
    } else if (id === 'monster_gourmet_safe_camp_lodge') {
      art = `
        <rect x="2" y="11" width="24" height="15" fill="#785a40" stroke="#f3e3c3" stroke-width="0.9"/>
        <path d="M 0 11 L 14 2 L 28 11 Z" fill="#9a3412" stroke="#fdba74" stroke-width="0.9"/>
        <circle cx="7" cy="13" r="1.4" fill="#fef3c7"/><circle cx="11" cy="13" r="1.4" fill="#fca5a5"/><circle cx="15" cy="13" r="1.4" fill="#fef3c7"/>
        <rect x="17" y="16" width="6" height="6" fill="#fb923c" stroke="#fef08a" stroke-width="0.8"/>
        <path d="M27 22 H34 L32.8 26 H28.2 Z" fill="#1f2937" stroke="#f59e0b" stroke-width="0.9"/>
      `;
    } else if (id === 'dwarven_geothermal_smithy_cabin') {
      art = `
        <rect x="2" y="10" width="26" height="16" fill="#3f3a3d" stroke="#f59e0b" stroke-width="1.1"/>
        <rect x="21" y="0" width="6" height="11" fill="#27272a" stroke="#d97706" stroke-width="0.9"/>
        <circle cx="24" cy="-2" r="2" fill="#fb923c"/>
        <path d="M 0 10 L 14 3 L 28 10 Z" fill="#57534e" stroke="#fbbf24" stroke-width="0.9"/>
        <circle cx="10" cy="19" r="4" fill="#ef4444"/><circle cx="10" cy="19" r="2" fill="#fef08a"/>
        <path d="M17 21 H25 L23 25 H19 Z" fill="#9ca3af"/>
      `;
    } else if (id === 'buried_golden_village_farmhouse') {
      art = `
        <rect x="2" y="11" width="23" height="15" fill="#f5efe0" stroke="#b45309" stroke-width="0.9"/>
        <path d="M 0 11 L 13.5 2 L 27 11 Z" fill="#c2410c" stroke="#fde68a" stroke-width="0.9"/>
        <rect x="9" y="16" width="5" height="5" fill="#fde047" stroke="#92400e" stroke-width="0.7"/>
        <rect x="27" y="17" width="7" height="9" fill="#a8a29e" stroke="#e7e5e4" stroke-width="0.8"/>
        <path d="M 26 17 L 30.5 12 L 35 17 Z" fill="#92400e"/>
      `;
    } else if (id === 'ancient_seal_keeper_courtyard_manor') {
      art = `
        <rect x="1" y="13" width="32" height="13" fill="#44403c" stroke="#eab308" stroke-width="1"/>
        <path d="M -1 13 L 17 3 L 35 13 Z" fill="#713f12" stroke="#fde047" stroke-width="0.9"/>
        <rect x="13" y="16" width="8" height="10" fill="#1c1917" stroke="#facc15" stroke-width="0.8"/>
        <circle cx="7" cy="18" r="3.6" fill="#eab308"/><rect x="6.3" y="21" width="1.4" height="5" fill="#78350f"/>
      `;
    } else {
      // mad_alchemist_hermit_tower_house
      art = `
        <rect x="7" y="5" width="18" height="21" rx="2" fill="#312e81" stroke="#c084fc" stroke-width="1"/>
        <path d="M 5 5 L 16 -4 L 27 5 Z" fill="#4c1d95" stroke="#5eead4" stroke-width="0.9"/>
        <circle cx="12" cy="12" r="2.2" fill="#34d399"/>
        <circle cx="20" cy="12" r="2.2" fill="#38bdf8"/>
        <circle cx="16" cy="19" r="2.4" fill="#f472b6"/>
      `;
    }

    return `
      <g class="v18-strata-house-facade" data-house-archetype="${esc(id)}" transform="translate(${x}, ${y})">
        <title>${esc(DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES?.[id]?.nameZh || labelShortZh || id)}</title>
        ${art}
        ${
          labelShortZh
            ? `<rect x="-3" y="27" width="38" height="11" rx="2" fill="rgba(14,10,7,0.9)" stroke="#b8924e" stroke-width="0.65"/>
               <text x="16" y="34.8" text-anchor="middle" fill="#fef3c7" font-size="7.4" font-weight="700">${esc(labelShortZh)}</text>`
            : ''
        }
      </g>
    `;
  }

  _renderStrataCauldronAnchorSvg(floorNum = 1, cx = 0, cy = 0) {
    return `
      <g class="v18-strata-cauldron-anchor" data-safehouse-cauldron="F${floorNum}" transform="translate(${cx}, ${cy})">
        <circle cx="0" cy="0" r="14" fill="url(#v18CauldronHearthGlow)" pointer-events="none"/>
        <path d="M -7.5 6.5 A 7.5 2.2 0 1 0 7.5 6.5 A 7.5 2.2 0 1 0 -7.5 6.5 Z" fill="#ea580c" opacity="0.85"/>
        <path d="M-6.5 -1.5 H6.5 L5.2 5.2 Q0 7.4 -5.2 5.2 Z" fill="#1f2937" stroke="#fbbf24" stroke-width="1.1"/>
        <path d="M-4.5 -1.5 A4.5 4.2 0 0 1 4.5 -1.5" fill="none" stroke="#d97706" stroke-width="1"/>
        <line x1="-4.8" y1="5" x2="-6.5" y2="8.2" stroke="#9ca3af" stroke-width="1.1"/>
        <line x1="0" y1="5.6" x2="0" y2="8.5" stroke="#9ca3af" stroke-width="1.1"/>
        <line x1="4.8" y1="5" x2="6.5" y2="8.2" stroke="#9ca3af" stroke-width="1.1"/>
        <path d="M-2.2 -4.2 Q-3.4 -6.8 -1.6 -9.2 M2.0 -4.0 Q0.8 -6.6 2.5 -9.0" fill="none" stroke="#fef08a" stroke-width="1" stroke-linecap="round" opacity="0.9"/>
      </g>
    `;
  }

  _renderStrataNpcBadgeSvg(npc = {}, cx = 0, cy = 0) {
    const shortName = concisePlaceTitle(String(npc.nameZh || '旅人').split('·')[0], 3);
    const portraitRaw = getCharacterPortraitSvg(npc, { size: 22 })
      .replace(/^<svg[^>]*>/i, '')
      .replace(/<\/svg>\s*$/i, '');
    return `
      <g class="v18-strata-npc-badge" data-strata-npc-badge="${esc(npc.id || shortName)}" transform="translate(${cx}, ${cy})">
        <title>${esc(npc.nameZh || shortName)}（${esc(npc.titleZh || '迷宫游历群像')}）</title>
        <circle cx="0" cy="0" r="12.2" fill="#1b130c" stroke="#fde047" stroke-width="1.35"/>
        <svg x="-10" y="-10" width="20" height="20" viewBox="0 0 128 128" aria-hidden="true">${portraitRaw}</svg>
        <rect x="-14" y="10.2" width="28" height="10" rx="3" fill="#23170d" stroke="#eab308" stroke-width="0.75"/>
        <text x="0" y="17.6" text-anchor="middle" fill="#fef08a" font-size="7.2" font-weight="700">${esc(shortName)}</text>
      </g>
    `;
  }

  _buildLabyrinthSixStrataCrossSectionHtml(opts = {}) {
    const activeFloor = clamp(Number(this._selectedLabyrinthStratumFloor || 2), 1, 6);
    const strataList = Array.isArray(DUNGEON_MESHI_STRATA_LIST) && DUNGEON_MESHI_STRATA_LIST.length >= 6
      ? DUNGEON_MESHI_STRATA_LIST
      : Object.values(DUNGEON_MESHI_STRATA_PROFILES || {});
    const curStratum = strataList.find((s) => Number(s.stratumIndex) === activeFloor) || strataList[0] || {};
    const ecoMeta = V18_STRATUM_ECOLOGY_GOURMET_ATLAS[activeFloor] || V18_STRATUM_ECOLOGY_GOURMET_ATLAS[1];
    const safeHouse = DUNGEON_SAFEHOUSE_ANCHOR_CATALOG?.[activeFloor] || {};
    const entrancesCount = Array.isArray(WORLD_LABYRINTH_ENTRANCES) ? WORLD_LABYRINTH_ENTRANCES.length : 12;
    const allCastNpcs = Array.isArray(ISEKAI_RECURRING_CAST_NPCS) ? ISEKAI_RECURRING_CAST_NPCS : [];

    // Canonical placement of ALL 10 Subterranean Micro-Voxel House Archetypes across F1..F6
    const stratumVisualSpecs = [
      {
        f: 1,
        y: 66,
        bg: '#19281d',
        rockFill: '#2f4933',
        accent: '#6ee7b7',
        depthM: '-12m',
        shortZh: 'F1 天窗青苔旧街与树根墓园',
        houses: [
          { id: 'sunken_royal_stone_cottage', x: 252, short: '旧都半木屋' },
          { id: 'adventurer_guild_relay_outpost_house', x: 344, short: '公会补给屋' }
        ],
        potX: 312
      },
      {
        f: 2,
        y: 146,
        bg: '#152231',
        rockFill: '#1e394d',
        accent: '#5eead4',
        depthM: '-28m',
        shortZh: 'F2 荧光巨蕈森林与暗河水车谷',
        houses: [
          { id: 'underground_stream_watermill_house', x: 164, short: '暗河水车屋' },
          { id: 'orc_forager_timber_granary_hut', x: 350, short: '木栅熏肉棚' }
        ],
        potX: 298
      },
      {
        f: 3,
        y: 226,
        bg: '#16272b',
        rockFill: '#1b434a',
        accent: '#34d399',
        depthM: '-46m',
        shortZh: 'F3 沉没水乡运河街巷与钟楼',
        houses: [
          { id: 'sunken_canal_bell_chapel', x: 236, short: '运河礼拜钟楼' },
          { id: 'monster_gourmet_safe_camp_lodge', x: 356, short: '猎人料理庐' }
        ],
        potX: 320
      },
      {
        f: 4,
        y: 306,
        bg: '#2a1c15',
        rockFill: '#4f3222',
        accent: '#fb923c',
        depthM: '-68m',
        shortZh: 'F4 矮人地热温泉梯田与铁匠坊',
        houses: [
          { id: 'dwarven_geothermal_smithy_cabin', x: 274, short: '矮人地热锻屋' }
        ],
        potX: 348
      },
      {
        f: 5,
        y: 386,
        bg: '#2c2412',
        rockFill: '#785016',
        accent: '#fde047',
        depthM: '-94m',
        shortZh: 'F5 沉没黄金乡田园农舍与果园',
        houses: [
          { id: 'buried_golden_village_farmhouse', x: 232, short: '黄金乡农舍' },
          { id: 'ancient_seal_keeper_courtyard_manor', x: 348, short: '守印围院宅' }
        ],
        potX: 306
      },
      {
        f: 6,
        y: 466,
        bg: '#23111c',
        rockFill: '#451226',
        accent: '#f59e0b',
        depthM: '-128m',
        shortZh: 'F6 魔晶深渊炼金塔与炎龙王座',
        houses: [
          { id: 'mad_alchemist_hermit_tower_house', x: 256, short: '炼金观测圆塔' }
        ],
        potX: 332
      }
    ];

    const renderStratumGeologicalBackdrop = (sp) => {
      const y0 = sp.y;
      const ceilingWave = `M56 ${y0 + 9} Q132 ${y0 + 18} 214 ${y0 + 7} T386 ${y0 + 14} T584 ${y0 + 9} L584 ${y0} L56 ${y0} Z`;
      const floorBedWave = `M56 ${y0 + 62} Q148 ${y0 + 51} 252 ${y0 + 61} T442 ${y0 + 55} L584 ${y0 + 61} L584 ${y0 + 76} L56 ${y0 + 76} Z`;
      let biomeMotifs = '';
      if (sp.f === 1) {
        biomeMotifs = `
          <path d="M 184 ${y0} L 208 ${y0} L 234 ${y0 + 66} L 166 ${y0 + 66} Z" fill="#fef08a" opacity="0.14"/>
          <path d="M214 ${y0 + 4} C218 ${y0 + 22} 208 ${y0 + 34} 220 ${y0 + 48}" fill="none" stroke="#6b4c30" stroke-width="2"/>
        `;
      } else if (sp.f === 2) {
        biomeMotifs = `
          <path d="M222 ${y0 + 58} V${y0 + 36}" stroke="#c4b5fd" stroke-width="2.8"/>
          <path d="M 210 ${y0 + 34} A 12 5.5 0 1 0 234 ${y0 + 34} A 12 5.5 0 1 0 210 ${y0 + 34} Z" fill="#2dd4bf" opacity="0.86"/>
        `;
      } else if (sp.f === 3) {
        biomeMotifs = `
          <rect x="92" y="${y0 + 58}" width="210" height="10" fill="#115e59" opacity="0.72"/>
          <path d="M168 ${y0 + 60} Q194 ${y0 + 44} 220 ${y0 + 60}" fill="none" stroke="#cbd5e1" stroke-width="2.4"/>
        `;
      } else if (sp.f === 4) {
        biomeMotifs = `
          <path d="M 154 ${y0 + 56} A 28 4 0 1 0 210 ${y0 + 56} A 28 4 0 1 0 154 ${y0 + 56} Z" fill="#38bdf8" opacity="0.82"/>
          <path d="M 202 ${y0 + 62} A 22 3.5 0 1 0 246 ${y0 + 62} A 22 3.5 0 1 0 202 ${y0 + 62} Z" fill="#7dd3fc" opacity="0.82"/>
        `;
      } else if (sp.f === 5) {
        biomeMotifs = `
          <path d="M 145 ${y0 + 10} A 165 4.5 0 1 0 475 ${y0 + 10} A 165 4.5 0 1 0 145 ${y0 + 10} Z" fill="#fde047" opacity="0.32"/>
        `;
      } else {
        biomeMotifs = `
          <path d="M 178 ${y0 + 62} L 188 ${y0 + 28} L 198 ${y0 + 62} Z" fill="#c026d3" opacity="0.82"/>
          <path d="M 200 ${y0 + 62} L 208 ${y0 + 36} L 216 ${y0 + 62} Z" fill="#2dd4bf" opacity="0.82"/>
          <path d="M 382 ${y0 + 62} L 396 ${y0 + 30} L 410 ${y0 + 44} L 422 ${y0 + 26} L 436 ${y0 + 62} Z" fill="#dc2626" stroke="#fde047" stroke-width="1"/>
        `;
      }
      return `
        <path d="${ceilingWave}" fill="#120d09" opacity="0.65"/>
        <path d="${floorBedWave}" fill="${sp.rockFill}"/>
        ${biomeMotifs}
      `;
    };

    const strataBandsSvg = stratumVisualSpecs
      .map((sp) => {
        const isSel = sp.f === activeFloor;
        const stObj = strataList.find((s) => Number(s.stratumIndex) === sp.f) || {};
        const reliefTxt = `起伏 ±${Number(stObj.reliefAmplitudeM || 3.0).toFixed(1)}m`;
        const floorNpcs = allCastNpcs
          .filter((npc) => Array.isArray(npc.dungeonFloors) && npc.dungeonFloors.includes(sp.f))
          .slice(0, 2);

        const housesSvg = sp.houses
          .map((h) => this._renderSubterraneanHouseFacadeSvg(h.id, h.x, sp.y + 30, h.short))
          .join('');
        const cauldronSvg = this._renderStrataCauldronAnchorSvg(sp.f, sp.potX, sp.y + 53);
        const npcBadgesSvg = floorNpcs
          .map((npc, idx) => this._renderStrataNpcBadgeSvg(npc, 462 + idx * 42, sp.y + 42))
          .join('');

        return `
          <g
            class="v18-stratum-band ${isSel ? 'is-active' : ''}"
            data-enc-action="select-labyrinth-stratum"
            data-stratum-floor="${sp.f}"
          >
            <rect x="56" y="${sp.y}" width="528" height="76" fill="${sp.bg}" stroke="${isSel ? '#fde047' : '#785c37'}" stroke-width="${isSel ? '2.4' : '1.1'}"/>
            ${renderStratumGeologicalBackdrop(sp)}
            ${housesSvg}
            ${cauldronSvg}
            ${npcBadgesSvg}
            <rect x="64" y="${sp.y + 6}" width="212" height="17" rx="2" fill="rgba(14, 10, 7, 0.88)" stroke="${sp.accent}" stroke-width="0.9"/>
            <text x="71" y="${sp.y + 17.5}" fill="#fef3c7" font-size="10" font-weight="700">${esc(sp.shortZh)}</text>
            <text x="576" y="${sp.y + 17}" text-anchor="end" fill="${sp.accent}" font-size="9.2" font-weight="700">${reliefTxt}</text>
            <text x="49" y="${sp.y + 42}" text-anchor="end" fill="#e5cfa4" font-size="9.4" font-weight="700">${sp.depthM}</text>
          </g>
        `;
      })
      .join('');

    const crossSectionSvg = `
      <svg class="v18-strata-cross-section-svg" viewBox="0 0 600 554" role="img" aria-label="${esc(t('map.domain.subterranean', null, '地下诸层'))}六层生态地质纵剖图">
        <defs>
          <radialGradient id="v18CauldronHearthGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="rgba(251, 191, 36, 0.62)"/>
            <stop offset="55%" stop-color="rgba(234, 88, 12, 0.26)"/>
            <stop offset="100%" stop-color="rgba(234, 88, 12, 0)"/>
          </radialGradient>
          <linearGradient id="v18WaterfallShaftGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#bae6fd" stop-opacity="0.86"/>
            <stop offset="45%" stop-color="#2dd4bf" stop-opacity="0.78"/>
            <stop offset="85%" stop-color="#38bdf8" stop-opacity="0.72"/>
            <stop offset="100%" stop-color="#a855f7" stop-opacity="0.65"/>
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="600" height="554" fill="#120d09"/>
        <!-- Surface Overworld Band: 12 Sunken Ruin Entrances -->
        <rect x="56" y="8" width="528" height="54" fill="#1e2f24" stroke="#b8924e" stroke-width="1.2"/>
        <path d="M56 48 Q165 34 282 46 T584 42 L584 62 L56 62 Z" fill="#3a5f32"/>
        <path d="M 150 45 L 164 19 L 178 45 Z" fill="#8b7d6b" stroke="#efe2c8" stroke-width="1"/>
        <path d="M 384 45 L 398 20 L 412 45 Z" fill="#78716c" stroke="#efe2c8" stroke-width="1"/>
        <text x="68" y="23" fill="#fef08a" font-size="10.6" font-weight="700">地表${esc(resolveTerm('region.four_realms'))}大陆：${entrancesCount} 座${esc(resolveTerm('landmark.deepwell'))}石门 ｜ 暗河竖井贯通 F1 至 F6 ｜ 10 类地下石砌民居</text>
        <text x="49" y="38" text-anchor="end" fill="#fde68a" font-size="9.5" font-weight="700">+6m</text>

        ${strataBandsSvg}

        <!-- Continuous Subterranean River & Waterfall Vertical Shaft (暗河瀑布竖井) -->
        <g class="v18-subterranean-waterfall-shaft" data-hook="v18WaterfallVerticalShaft" pointer-events="none">
          <path d="M126 52 C122 104 134 148 128 198 C122 250 136 302 128 362 C122 418 132 474 126 534" fill="none" stroke="rgba(14, 116, 144, 0.45)" stroke-width="14" stroke-linecap="round"/>
          <path d="M126 52 C122 104 134 148 128 198 C122 250 136 302 128 362 C122 418 132 474 126 534" fill="none" stroke="url(#v18WaterfallShaftGrad)" stroke-width="6.5" stroke-dasharray="10 4" stroke-linecap="round"/>
          <path d="M 115 132 A 13 3.4 0 1 0 141 132 A 13 3.4 0 1 0 115 132 Z" fill="#bae6fd" opacity="0.78"/>
          <path d="M 113 212 A 15 3.8 0 1 0 143 212 A 15 3.8 0 1 0 113 212 Z" fill="#5eead4" opacity="0.82"/>
          <path d="M 115 292 A 14 3.5 0 1 0 143 292 A 14 3.5 0 1 0 115 292 Z" fill="#99f6e4" opacity="0.76"/>
          <path d="M 114 372 A 14 3.5 0 1 0 142 372 A 14 3.5 0 1 0 114 372 Z" fill="#7dd3fc" opacity="0.74"/>
          <path d="M 114 452 A 13 3.2 0 1 0 140 452 A 13 3.2 0 1 0 114 452 Z" fill="#fde68a" opacity="0.68"/>
          <rect x="86" y="47" width="76" height="13" rx="2" fill="rgba(13, 35, 42, 0.92)" stroke="#2dd4bf" stroke-width="0.8"/>
          <text x="124" y="56.2" text-anchor="middle" fill="#ccfbf1" font-size="7.8" font-weight="700">暗河瀑布竖井</text>
        </g>

        <!-- Right Helical Stone Stairway Descent Shaft -->
        <line x1="56" y1="8" x2="56" y2="544" stroke="#c49a52" stroke-width="1.5"/>
        <path d="M542 54 L528 104 L548 184 L526 264 L548 344 L528 424 L544 506" fill="none" stroke="#fde047" stroke-width="1.35" stroke-dasharray="3 3" opacity="0.72" pointer-events="none"/>
      </svg>
    `;

    const floorPills = [1, 2, 3, 4, 5, 6]
      .map(
        (f) => `
        <button
          type="button"
          class="v17-bloc-filter-btn ${activeFloor === f ? 'is-active' : ''}"
          data-enc-action="select-labyrinth-stratum"
          data-stratum-floor="${f}"
        >
          <span>F${f} 生态层</span>
        </button>
      `
      )
      .join('');

    const allTenHouseIds = Object.keys(DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES || {});
    const preferredSet = new Set(curStratum.preferredHouseArchetypes || []);
    const houseBadges = allTenHouseIds
      .map((hid) => {
        const h = DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES?.[hid];
        if (!h) return '';
        const onThisFloor = preferredSet.has(hid);
        return `
          <span class="v18-house-mini-chip ${onThisFloor ? 'is-current-floor' : ''}" data-house-chip="${esc(hid)}">
            <strong>${onThisFloor ? `[F${activeFloor}驻落]` : '[跨层原型]'}</strong>
            <span>${esc(h.nameZh)}${h.hasOutdoorCampPot ? '（篝火大铁锅）' : '（壁炉书案）'}</span>
          </span>
        `;
      })
      .join('');

    const residentNpcs = allCastNpcs.filter(
      (npc) => Array.isArray(npc.dungeonFloors) && npc.dungeonFloors.includes(activeFloor)
    );
    const residentParties = (RIVAL_ADVENTURER_PARTIES || []).filter(
      (p) => Array.isArray(p.activeDungeonFloors) && p.activeDungeonFloors.includes(activeFloor)
    );

    const residentNpcBadgesHtml = residentNpcs
      .map(
        (npc) => `
        <span class="v18-house-mini-chip is-current-floor" style="padding:3px 8px;">
          ${voxImg({ id: npc.id, nameZh: npc.tradeSpecialtyZh || npc.titleZh }, 20)}
          <strong>${esc(npc.nameZh)}</strong>
          <small style="color:#a7f3d0;">${esc(npc.titleZh)}</small>
        </span>
      `
      )
      .join('');

    return `
      <div class="${opts.standaloneInLabModal ? 'v18-parchment-box' : ''}">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <h4 style="margin:0;color:#fef08a;font-size:15px;">${esc(resolveTerm('landmark.deepwell'))}六层生态剖面</h4>
            <small style="color:#d6c3a1;font-size:11.3px;">六层暗河、石砌聚落与营火锚点</small>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;">${floorPills}</div>
        </div>

        ${crossSectionSvg}

        <div class="v18-parchment-box" style="margin-top:6px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <div>
              <strong style="color:#fef08a;font-size:14px;">F${activeFloor}｜${esc(curStratum.nameZh || '')}</strong>
              <small style="display:block;color:#d6be92;">深度：${esc(ecoMeta.depthRangeZh)} ｜ 真实地形起伏振幅 ±${Number(curStratum.reliefAmplitudeM || 3.1).toFixed(2)}m（跨幅 >=${Number(curStratum.minTargetReliefSpanM || 4.5).toFixed(1)}m）</small>
            </div>
            <button
              type="button"
              class="crpg-brass-btn btn-crimson v10-gilded-turnin-btn v10-xs-btn"
              data-saga-enter-stratum="${activeFloor}"
              data-enc-action="enter-labyrinth-stratum"
              data-stratum-floor="${activeFloor}"
            >
              <span>一键深入 F${activeFloor} 生态层巡览</span>
            </button>
          </div>

          <p style="margin:5px 0 9px;font-size:11.8px;line-height:1.48;color:#efe2c6;">${esc(ecoMeta.terrainHighlightZh)}</p>

          <div class="v18-cast-mini-card" style="margin-bottom:7px;border-color:rgba(245,158,11,0.45);">
            <strong style="color:#fbbf24;">栖息魔物与可采${esc(resolveTerm('book.underland_pantry'))}食材：</strong>
            <div>魔物：${esc(ecoMeta.monstersZh.join('、'))}</div>
            <div>食材：${esc(ecoMeta.ingredientsZh.join('、'))}</div>
            <div style="color:#fde68a;margin-top:2px;">代表铁锅名菜：${esc(ecoMeta.signatureDishZh)}</div>
          </div>

          <div style="margin-bottom:8px;">
            <strong style="display:block;font-size:11.6px;color:#6ee7b7;margin-bottom:4px;">
              全部 ${allTenHouseIds.length} 类地下石砌居所图谱（本层歇脚点：${esc(safeHouse.nameZh || `F${activeFloor} 篝火铁锅营地`)}）：
            </strong>
            <div class="v18-house-archetype-strip">${houseBadges}</div>
          </div>

          <div class="v18-cast-mini-card" style="border-color:rgba(52,211,153,0.42);">
            <strong style="color:#a7f3d0;">当前驻留游历具名 NPC（${residentNpcs.length} 位）与同行冒险团（${residentParties.length} 支）：</strong>
            <div class="v18-house-archetype-strip" style="margin:5px 0;">${residentNpcBadgesHtml || '<span>暂无驻留人物</span>'}</div>
            <div style="color:#fde68a;margin-top:3px;">驻留小队：${esc(residentParties.map((p) => `${p.nameZh}[${p.guildRank}阶]`).join('、') || '暂无')}</div>
          </div>
        </div>
      </div>
    `;
  }

  _buildTwelveWeatherInstrumentHtml() {
    const profileIds =
      Array.isArray(V18_WEATHER_PROFILE_IDS) && V18_WEATHER_PROFILE_IDS.length >= 12
        ? V18_WEATHER_PROFILE_IDS
        : Object.keys(V18_WEATHER_PROFILES || {});
    const selectedId = V18_WEATHER_PROFILES?.[this._selectedV18WeatherProfileId]
      ? this._selectedV18WeatherProfileId
      : resolveCanonicalV18WeatherId(this._seasonState?.weather || profileIds[0]);
    const w = V18_WEATHER_PROFILES?.[selectedId] || V18_WEATHER_PROFILES?.clear_radiant_breeze || {};
    const lawExtra = V18_WEATHER_MOUNT_AND_TACTICAL_LAWS[selectedId] || V18_WEATHER_MOUNT_AND_TACTICAL_LAWS.clear_radiant_breeze;

    const wetPct = Math.round(clamp(Number(w.targetWetness || 0) * 100, 0, 100));
    const snowPct = Math.round(clamp(Math.max(Number(w.snowOverride || 0), Number(w.frostFloor || 0)) * 100, 0, 100));
    const manaPct = Math.round(clamp(Number(w.targetManaSporeGlow || 0) * 100, 0, 100));
    const eclipsePct = Math.round(clamp(Number(w.targetEclipseCrimsonTint || 0) * 100, 0, 100));

    const cardsHtml = profileIds
      .map((pid) => {
        const item = V18_WEATHER_PROFILES?.[pid] || { id: pid, shortNameZh: pid, nameZh: pid };
        const isSel = pid === selectedId;
        const catTag =
          item.category === 'isekai_anomaly'
            ? '异界天变'
            : item.isIsekaiPhenomenon
              ? '异界奇观'
              : '四时天象';
        return `
          <button
            type="button"
            class="v18-weather-card-btn ${isSel ? 'is-active' : ''}"
            data-preview-v18-weather="${esc(pid)}"
            data-enc-action="apply-preview-weather"
            data-weather-profile="${esc(pid)}"
          >
            ${renderV18WeatherCrestSvg(pid, 30)}
            <div>
              <strong>${esc(item.shortNameZh || item.nameZh)}</strong>
              <small>${esc(catTag)}｜风 ${Number(item.windSpeedMps || 3).toFixed(1)}m/s</small>
            </div>
          </button>
        `;
      })
      .join('');

    const shichenLabels = ['当前时辰', '下一时辰(卯辰)', '二时辰后(巳午)', '三时辰后(未申)', '四时辰后(酉戌)', '五时辰后(亥子)'];
    const curIdx = Math.max(0, profileIds.indexOf(selectedId));
    const stepOffsets = [0, 1, 3, 5, 8, 10];
    const forecastHtml = shichenLabels
      .map((lbl, idx) => {
        const fPid = profileIds[(curIdx + stepOffsets[idx]) % profileIds.length];
        const fw = V18_WEATHER_PROFILES?.[fPid] || {};
        return `
          <button
            type="button"
            class="v18-forecast-slot"
            data-preview-v18-weather="${esc(fPid)}"
            data-enc-action="apply-preview-weather"
            data-weather-profile="${esc(fPid)}"
            title="一键切换推演天象：${esc(fw.nameZh || fPid)}"
          >
            <span style="color:#cbb692;">${esc(lbl)}</span>
            ${renderV18WeatherCrestSvg(fPid, 24)}
            <strong style="color:#fef3c7;">${esc(fw.shortNameZh || fPid)}</strong>
          </button>
        `;
      })
      .join('');

    const dispelNames = Object.values(WEATHER_DISPEL_ARTIFACTS || {})
      .map((a) => `${a.nameZh || a.id}(${a.radiusM || 18}m)`)
      .slice(0, 2)
      .join('、');

    return `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <h4 style="margin:0;color:#fef08a;font-size:15px;">十二天象历与浑天仪</h4>
            <small style="color:#d6c3a1;font-size:11.3px;">点选天象卡片即可切换当前天象</small>
          </div>
          <button
            type="button"
            class="crpg-brass-btn btn-crimson v10-gilded-turnin-btn v10-xs-btn"
            data-preview-v18-weather="${esc(selectedId)}"
            data-enc-action="apply-preview-weather"
            data-weather-profile="${esc(selectedId)}"
          >
            <span>一键切换此天象预览</span>
          </button>
        </div>

        <div class="v18-weather-twelve-grid" role="listbox" aria-label="异界十二天象名录">
          ${cardsHtml}
        </div>

        <div class="v18-parchment-box">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
            ${renderV18WeatherCrestSvg(selectedId, 60)}
            <div>
              <strong style="color:#fef08a;font-size:14.5px;">${esc(w.nameZh || selectedId)}</strong>
              <div class="tabular-nums" style="font-size:11.2px;color:#d1fae5;margin-top:3px;">
                风速 ${Number(w.windSpeedMps || 2.8).toFixed(1)} m/s ｜ 云量 ${Math.round(Number(w.cloudCover || 0.1) * 100)}% ｜ 丁达尔神光 ${Math.round(Number(w.godRayBaseStrength || 0) * 100)}% ｜ 双彩虹弧 ${Math.round(Number(w.rainbowArcBaseStrength || 0) * 100)}%
              </div>
            </div>
          </div>

          <div class="v18-law-gauge-grid tabular-nums">
            <div class="v17-gauge-item">
              <span>地表湿润镜面 ${wetPct}%</span>
              <div class="v17-gauge-track"><div class="v17-gauge-fill is-prosperity" style="width:${wetPct}%;background:#38bdf8;"></div></div>
            </div>
            <div class="v17-gauge-item">
              <span>屋脊地表积雪 ${snowPct}%</span>
              <div class="v17-gauge-track"><div class="v17-gauge-fill is-prosperity" style="width:${snowPct}%;background:#e0f2fe;"></div></div>
            </div>
            <div class="v17-gauge-item">
              <span>异界魔素极光孢子 ${manaPct}%</span>
              <div class="v17-gauge-track"><div class="v17-gauge-fill is-prosperity" style="width:${manaPct}%;background:#34d399;"></div></div>
            </div>
            <div class="v17-gauge-item">
              <span>魔王蚀日绯瘴浓度 ${eclipsePct}%</span>
              <div class="v17-gauge-track"><div class="v17-gauge-fill is-corruption" style="width:${eclipsePct}%;"></div></div>
            </div>
          </div>

          <div class="v18-cast-mini-card" style="margin-top:8px;">
            <strong style="color:#fde68a;">实战元素、检定与农渔法则修正：</strong>
            <div>${esc(w.gameplaySummaryZh || '')}</div>
          </div>

          <div class="v18-cast-mini-card" style="margin-top:7px;">
            <strong style="color:#6ee7b7;">交通坐骑、役畜与净雾秘器联动：</strong>
            <div>坐骑法则：${esc(lawExtra.mountLawZh)}</div>
            <div style="color:#fde68a;margin-top:2px;">秘器与料理对策：${esc(lawExtra.dispelNoteZh)}${dispelNames ? `（可用净雾秘器：${esc(dispelNames)}）` : ''}</div>
          </div>

          <div style="margin-top:10px;">
            <strong style="font-size:11.6px;color:#fde68a;">六时辰星轨推演：</strong>
            <div class="v18-forecast-strip tabular-nums">${forecastHtml}</div>
          </div>
        </div>
      </div>
    `;
  }

  buildStrataAndWeatherAlmanacTabHtml(overrideState = {}) {
    if (overrideState.floorNumber !== undefined) {
      this._selectedLabyrinthStratumFloor = clamp(Number(overrideState.floorNumber) || 1, 1, 6);
    }
    if (overrideState.weatherProfileId) {
      this._selectedV18WeatherProfileId = resolveCanonicalV18WeatherId(overrideState.weatherProfileId);
    }
    return this._buildStrataAndWeatherAlmanacTabHtml(this._normalizeEncounterView(this._encounterData));
  }

  _buildStrataAndWeatherAlmanacTabHtml(_ev = {}) {
    return `
      <div class="v18-almanac-split-grid">
        <section class="v18-almanac-half-panel" aria-label="${esc(resolveTerm('landmark.deepwell'))}地下六层生态与沉没聚落纵剖图">
          ${this._buildLabyrinthSixStrataCrossSectionHtml({ standaloneInLabModal: false })}
        </section>
        <section class="v18-almanac-half-panel" aria-label="异界十二天象与法则联动仪">
          ${this._buildTwelveWeatherInstrumentHtml()}
        </section>
      </div>
    `;
  }

  /* ==========================================================================
   * 8. 【升级版：传世套装与百兵魔核共鸣录（含异世界四件套 + 3+1 母岩铭刻 + F至SSS魔核镶嵌）】
   * ========================================================================== */

  buildLegendarySetsAndBedrockCodexHtml(overrideState = {}) {
    if (overrideState.tier !== undefined) this._bedrockPreviewTier = clamp(Number(overrideState.tier) || 3, 1, 3);
    if (overrideState.physicalPieces !== undefined) {
      this._bedrockPreviewPhysicalPieces = clamp(Number(overrideState.physicalPieces), 0, 4);
    }
    if (overrideState.setId) this._selectedPreviewSetId = String(overrideState.setId);
    if (overrideState.categoryFilter) this._selectedSetCategoryFilter = String(overrideState.categoryFilter);
    if (overrideState.monsterCoreId) this._selectedPreviewMonsterCoreId = String(overrideState.monsterCoreId);
    return this._buildLegendarySetsAndBedrockCodexTabHtml(this._normalizeEncounterView(this._encounterData));
  }

  _buildLegendarySetsAndBedrockCodexTabHtml(_ev = {}) {
    const allSetsList = collectUnifiedLegendaryEquipmentSets();
    const setsById = Object.fromEntries(allSetsList.map((s) => [s.id, s]));
    const allCoresList = collectUnifiedMonsterCoresAndRunestones();

    const factionSetsCount = allSetsList.filter((s) => s.setCategory === 'faction_four_piece').length;
    const isekaiSetsCount = allSetsList.filter((s) => s.setCategory === 'isekai_four_piece').length;
    const regionalSetsCount = allSetsList.filter((s) => s.setCategory === 'regional_three_piece').length;

    const catFilter = this._selectedSetCategoryFilter || 'all';
    const setsList =
      catFilter === 'all' ? allSetsList : allSetsList.filter((s) => s.setCategory === catFilter);

    const tiersList = [
      BEDROCK_INSCRIPTION_TIERS_3[1],
      BEDROCK_INSCRIPTION_TIERS_3[2],
      BEDROCK_INSCRIPTION_TIERS_3[3]
    ].filter(Boolean);
    const familyEntries = Object.values(WEAPON_FAMILY_BEDROCK_INSCRIPTIONS_12 || {});

    const selectedTier = clamp(Number(this._bedrockPreviewTier || 3), 1, 3);
    const tierObj = BEDROCK_INSCRIPTION_TIERS_3[selectedTier] || BEDROCK_INSCRIPTION_TIERS_3[3];
    const physPieces = clamp(Number(this._bedrockPreviewPhysicalPieces ?? 3), 0, 4);
    const activeSetId = setsById[this._selectedPreviewSetId]
      ? this._selectedPreviewSetId
      : allSetsList[0]?.id || 'set_morningstar_royal_paladin';
    const activeSetDef = setsById[activeSetId] || allSetsList[0];

    const activeCore =
      allCoresList.find((c) => c.id === this._selectedPreviewMonsterCoreId) ||
      allCoresList[0] ||
      null;

    const liveUnit =
      this._encounterData?.activeUnit ||
      this._encounterData?.party?.[0] ||
      this.hud?.app?.party?.[0] ||
      null;
    const liveEval = liveUnit ? evaluateEquippedSetBonusesV10(liveUnit) : null;

    const simEquippedAffix = {};
    const slotOrder = ['mainHand', 'armor', 'offHand', 'relic'];
    for (let i = 0; i < physPieces && i < slotOrder.length; i++) {
      const slotKey = slotOrder[i];
      simEquippedAffix[slotKey] = {
        id: `sim_piece_${i}`,
        setId: activeSetId,
        ...(slotKey === 'mainHand'
          ? {
              bedrockResonance: {
                tier: selectedTier,
                setId: activeSetId,
                virtualSetPieceBonus: Number(tierObj?.virtualSetPieceBonus || 0)
              },
              socketedMonsterCore: activeCore
            }
          : {})
      };
    }
    const simUnit = {
      equippedAffixItems: simEquippedAffix,
      equippedWeaponCombatProfile: simEquippedAffix.mainHand
        ? {
            bedrockResonance: simEquippedAffix.mainHand.bedrockResonance,
            socketedMonsterCore: activeCore
          }
        : null
    };

    const simBonus = evaluateEquippedSetBonusesV10(simUnit);
    const matchedActive = simBonus.activeSets.find((s) => s.setId === activeSetId) || null;
    const virtualBonusCount = Number(tierObj?.virtualSetPieceBonus || 0);
    const targetMaxPieces = Number(activeSetDef?.maxPieces || 4);
    const effectivePieces = matchedActive
      ? matchedActive.pieceCount
      : Math.min(targetMaxPieces, physPieces + (physPieces > 0 ? virtualBonusCount : 0));

    const tierCardsHtml = tiersList
      .map((t) => {
        const isCur = t.tier === selectedTier;
        return `
          <button
            type="button"
            class="v17-bedrock-tier-card ${isCur ? 'is-active' : ''}"
            data-enc-action="set-bedrock-tier"
            data-bedrock-tier="${t.tier}"
          >
            <div style="display:flex;align-items:center;gap:8px;">
              ${voxImg('furn_blacksmith_iron_anvil', 22)}
              <strong>${esc(t.nameZh)}${t.virtualSetPieceBonus > 0 ? ' (+1虚拟件)' : ''}</strong>
            </div>
            <p class="v19-slim-digest">${esc(slimDigestZh(t.summaryZh, 34))}</p>
          </button>
        `;
      })
      .join('');

    const familyPillsHtml = familyEntries
      .map((fam) => {
        const isSel = fam.familyId === this._selectedBedrockWeaponFamily;
        return `
          <button
            type="button"
            class="v17-wf-pill ${isSel ? 'is-active' : ''}"
            data-enc-action="select-bedrock-family"
            data-weapon-family="${esc(fam.familyId)}"
            data-resonant-set="${esc(fam.defaultResonantSetId)}"
            title="${esc(fam.tacticalTraitZh)}"
          >
            <span>${esc(fam.inscriptionNameZh)}</span>
          </button>
        `;
      })
      .join('');

    const coreSocketsHtml = allCoresList
      .map((core) => {
        const isSel = core.id === activeCore?.id;
        return `
          <button
            type="button"
            class="v18-core-socket-btn ${isSel ? 'is-active' : ''}"
            data-enc-action="select-preview-monster-core"
            data-core-id="${esc(core.id)}"
          >
            <div style="display:flex;align-items:center;justify-content:space-between;width:100%;gap:6px;">
              <span style="display:inline-flex;align-items:center;gap:6px;">
                ${voxImg('item_hexagram_mana_core', 22)}
                <strong>${esc(concisePlaceTitle(core.nameZh, 11))}</strong>
              </span>
              <span class="v19-progress-tag">${esc(core.rank)}阶</span>
            </div>
            <small class="v19-slim-digest">${esc(slimDigestZh(core.effectZh, 32))}</small>
          </button>
        `;
      })
      .join('');

    const slotLabelMap = {
      mainHand: '主手兵刃',
      offHand: '副手盾器',
      armor: '传世胸甲',
      relic: '镇邦圣物'
    };

    const setFilterTabs = [
      { id: 'all', label: `全部 (${allSetsList.length})` },
      { id: 'faction_four_piece', label: `阵营四件套 (${factionSetsCount})` },
      { id: 'isekai_four_piece', label: `异界四件套 (${isekaiSetsCount})` },
      { id: 'regional_three_piece', label: `冒险三件套 (${regionalSetsCount})` }
    ];

    const setCardsHtml = setsList
      .map((st) => {
        const maxPc = Number(st.maxPieces || (st.fourPieceBonus ? 4 : 3));
        const isPreviewed = st.id === activeSetId;
        const liveHit = liveEval?.activeSets?.find((a) => a.setId === st.id) || null;
        const cardEffectivePieces = isPreviewed
          ? effectivePieces
          : liveHit
            ? liveHit.pieceCount
            : 0;
        const topTierActive = cardEffectivePieces >= maxPc;
        const usedVirtualAwakening = isPreviewed && selectedTier === 3 && physPieces === maxPc - 1 && topTierActive;

        const linkedFamily =
          familyEntries.find((f) => f.defaultResonantSetId === st.id || f.familyId === st.defaultFamilyId) || null;
        const topBonusObj = st.fourPieceBonus || st.threePieceBonus || {};
        const setVoxId = resolveV19EntityVoxelIconId(st, 'arm_plate_cuirass');
        const shortProgressTag = usedVirtualAwakening
          ? `${maxPc - 1}+1母岩觉醒`
          : `${Math.min(maxPc, cardEffectivePieces)}/${maxPc}件`;
        const conciseSetSummary = slimDigestZh(
          (topBonusObj.label || st.twoPieceBonus?.label || '传世兵甲套装共鸣').replace(/^[234]件[^：:]*[：:]/, ''),
          34
        );

        const pieceLines = (st.pieces || []).map(
          (pc) => `${slotLabelMap[pc.slot] || pc.slot}：${pc.pieceTitle}`
        );
        const setDrawerKey = this._registerReadingDrawerEntry(`sets::${st.id}`, {
          iconId: setVoxId,
          badgeZh: shortProgressTag,
          titleZh: st.name,
          paragraphsZh: [
            st.originLabelZh || (linkedFamily ? `对应母岩铭文：${linkedFamily.inscriptionNameZh}` : '百兵通用传世套装'),
            `套装部件：${pieceLines.join(' ／ ')}`,
            st.twoPieceBonus?.label || '2件共鸣生效',
            topBonusObj.label || `${maxPc}件终极共鸣生效`
          ]
        });
        const isSetDrawerOpen = this._activeReadingDrawerKey === setDrawerKey;

        return `
          <article
            class="v17-set-card ${topTierActive ? 'is-4pc-awakened' : ''}"
            data-legendary-set-card="${esc(st.id)}"
          >
            <div style="display:flex;align-items:flex-start;gap:12px;">
              <span class="v19-voxel-badge-box">${voxImg(setVoxId, 44)}</span>
              <div style="flex:1;min-width:0;">
                <div class="v19-slim-title-row">
                  <strong>${esc(st.name)}</strong>
                  <span class="v19-progress-tag tabular-nums">${esc(shortProgressTag)}</span>
                </div>
                <p class="v19-slim-digest">${esc(conciseSetSummary)}</p>
              </div>
            </div>

            <footer class="v17-pc-foot" style="margin-top:10px;">
              <button
                type="button"
                class="crpg-brass-btn v10-xs-btn"
                data-enc-action="toggle-reading-drawer"
                data-drawer-key="${esc(setDrawerKey)}"
                aria-expanded="${isSetDrawerOpen ? 'true' : 'false'}"
              >
                <span>${isSetDrawerOpen ? '收起手记' : '展开阅读手记'}</span>
              </button>
              <button
                type="button"
                class="crpg-brass-btn ${isPreviewed ? 'btn-crimson' : ''} v10-xs-btn"
                data-enc-action="preview-bedrock-set"
                data-set-id="${esc(st.id)}"
              >
                <span>${isPreviewed ? '演武中' : '演练共鸣'}</span>
              </button>
            </footer>
          </article>
        `;
      })
      .join('');

    return `
      <section class="v17-bedrock-hub" aria-label="百兵三阶母岩铭文与异界魔核镶嵌共鸣演武台">
        <div class="v17-bedrock-sim-toolbar tabular-nums" style="margin-top:0;">
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;">
            ${voxImg('furn_blacksmith_iron_anvil', 24)}
            <strong style="color:#fde68a;font-size:12.5px;">实装件数：</strong>
            ${[1, 2, 3, 4]
              .map(
                (cnt) => `
                <button
                  type="button"
                  class="v17-bloc-filter-btn ${physPieces === cnt ? 'is-active' : ''}"
                  data-enc-action="set-physical-pieces"
                  data-piece-count="${cnt}"
                >
                  <span>${cnt}件</span>
                </button>
              `
              )
              .join('')}
          </div>
          <div style="font-size:12px;color:#fef08a;">
            <strong>${esc(activeSetDef?.name || '')}</strong>｜等效 <strong>${effectivePieces}/${targetMaxPieces}</strong> 件
            ${activeCore ? `｜魔核：<strong>${esc(concisePlaceTitle(activeCore.nameZh, 12))}</strong>` : ''}
          </div>
        </div>

        <div class="v17-bedrock-tier-grid">${tierCardsHtml}</div>
        <div class="v17-weapon-family-pills" aria-label="十二兵种母岩铭文速查">${familyPillsHtml}</div>
        <div class="v18-core-inlay-grid">${coreSocketsHtml}</div>
      </section>

      ${this._buildReadingDrawerHtml('sets::')}

      <div class="v17-bloc-filter-bar" style="margin:12px 0;">
        <div class="v17-bloc-btn-group" role="toolbar" aria-label="传世套装分类筛选">
          ${setFilterTabs
            .map(
              (ft) => `
              <button
                type="button"
                class="v17-bloc-filter-btn ${catFilter === ft.id ? 'is-active' : ''}"
                data-enc-action="filter-legendary-set-cat"
                data-set-cat="${esc(ft.id)}"
              >
                <span>${esc(ft.label)}</span>
              </button>
            `
            )
            .join('')}
        </div>
      </div>

      <div class="v17-legendary-sets-grid">${setCardsHtml}</div>
    `;
  }

  _onEncounterModalClick(e) {
    if (e.target === this.dom.encounterModal) {
      this.closeEncounterModal();
      return;
    }
    const tabBtn = e.target.closest('[data-enc-tab]');
    if (tabBtn) {
      this._encounterTab = tabBtn.getAttribute('data-enc-tab') || 'active_scroll';
      this.renderEncounterModal();
      return;
    }
    const petActBtn = e.target.closest('[data-pet-action]');
    if (petActBtn) {
      const pAct = petActBtn.getAttribute('data-pet-action');
      if (pAct && pAct !== 'close') {
        this._handlePetActionTrigger(pAct, petActBtn.getAttribute('data-pet-id') || '');
        return;
      }
    }
    const coopActBtn = e.target.closest('[data-coop-action], [data-coop-transport]');
    if (coopActBtn) {
      const cAct = coopActBtn.getAttribute('data-coop-action') || '';
      if (cAct !== 'close') {
        this._handleCoopLobbyInteractElement(coopActBtn, e.currentTarget);
        if (this._encounterModalOpen) this.renderEncounterModal();
        return;
      }
    }
    const selBtn = e.target.closest('[data-enc-select]');
    if (selBtn) {
      this._selectedEncounterId = selBtn.getAttribute('data-enc-select') || '';
      this.renderEncounterModal();
      return;
    }

    const locateAtlasBtn = e.target.closest('[data-saga-locate-atlas]');
    if (locateAtlasBtn) {
      const sagaId =
        locateAtlasBtn.getAttribute('data-saga-locate-atlas') ||
        locateAtlasBtn.getAttribute('data-saga-id') ||
        this._selectedSagaThreadId;
      const highlightRes = highlightSagaThreadOnAtlas(sagaId);
      this._lastHighlightedAtlasSaga = highlightRes;
      const cb = this._cb(this._encounterCallbacks, 'onLocateSagaOnAtlas');
      if (cb) {
        cb(sagaId, highlightRes);
      } else if (typeof this.hud?.openCodexTab === 'function') {
        this.closeEncounterModal();
        this.hud.openCodexTab('atlas');
      } else if (typeof this.hud?.app?.openCodexModal === 'function') {
        this.closeEncounterModal();
        this.hud.app.openCodexModal('atlas');
      }
      this._lastResolutionBanner = {
        title: `大陆舆图已绘入因果金丝：${stripBookQuotes(highlightRes.titleZh || sagaId)}`,
        narrative: sanitizeDiegeticProse(
          `已用鎏金虚线弧在${resolveTerm('region.four_realms')}山海舆图串联 ${highlightRes.connectedSettlementIds.length} 处地表城邦与 ${highlightRes.connectedLabyrinthGateIds.length} 座地表${resolveTerm('landmark.deepwell')}石门！`
        )
      };
      this._notify(this._lastResolutionBanner.title, this._lastResolutionBanner.narrative);
      if (this._encounterModalOpen) this.renderEncounterModal();
      return;
    }

    const enterStratumDirectBtn = e.target.closest('[data-saga-enter-stratum]');
    if (enterStratumDirectBtn) {
      const floorNum = clamp(
        Number(
          enterStratumDirectBtn.getAttribute('data-saga-enter-stratum') ||
            enterStratumDirectBtn.getAttribute('data-stratum-floor') ||
            this._selectedLabyrinthStratumFloor ||
            1
        ),
        1,
        6
      );
      this._triggerEnterLabyrinthStratum(floorNum);
      return;
    }

    const previewWeatherDirectBtn = e.target.closest('[data-preview-v18-weather]');
    if (previewWeatherDirectBtn) {
      const wId =
        previewWeatherDirectBtn.getAttribute('data-preview-v18-weather') ||
        previewWeatherDirectBtn.getAttribute('data-weather-profile') ||
        this._selectedV18WeatherProfileId ||
        'clear_radiant_breeze';
      this._triggerPreviewWeatherState(wId);
      return;
    }

    const actBtn = e.target.closest('[data-enc-action]');
    if (!actBtn) return;
    const act = actBtn.getAttribute('data-enc-action');
    const ev = this._normalizeEncounterView(this._encounterData);

    if (act === 'close') {
      this.closeEncounterModal();
      return;
    }
    if (act === 'toggle-reading-drawer') {
      const dKey = actBtn.getAttribute('data-drawer-key') || '';
      this._activeReadingDrawerKey = this._activeReadingDrawerKey === dKey ? '' : dKey;
      this.renderEncounterModal();
      return;
    }
    if (act === 'close-reading-drawer') {
      this._activeReadingDrawerKey = '';
      this.renderEncounterModal();
      return;
    }
    if (act === 'select-saga-thread') {
      const sagaId = actBtn.getAttribute('data-saga-id') || '';
      const thread = INTERCONNECTED_SAGA_THREADS.find((t) => t.id === sagaId);
      if (thread) {
        this._selectedSagaThreadId = thread.id;
        this._selectedSagaNodeId = thread.nodes?.[0]?.id || '';
        this.renderEncounterModal();
      }
      return;
    }
    if (act === 'select-saga-node') {
      const sagaId = actBtn.getAttribute('data-saga-id') || this._selectedSagaThreadId;
      const nodeId = actBtn.getAttribute('data-node-id') || '';
      if (sagaId) this._selectedSagaThreadId = sagaId;
      if (nodeId) this._selectedSagaNodeId = nodeId;
      this.renderEncounterModal();
      return;
    }
    if (act === 'advance-saga-node') {
      const sagaId = actBtn.getAttribute('data-saga-id') || this._selectedSagaThreadId;
      const nodeId = actBtn.getAttribute('data-node-id') || this._selectedSagaNodeId;
      const choiceId = actBtn.getAttribute('data-choice-id') || '';
      const eng = this._resolveLiveSagaEngine();
      const res = eng?.advanceSagaNode?.(sagaId, nodeId, { choiceId });
      const cb = this._cb(this._encounterCallbacks, 'onAdvanceSagaNode');
      if (cb) cb(sagaId, nodeId, choiceId, res);
      if (res?.ok) {
        this._selectedSagaThreadId = res.threadId;
        this._selectedSagaNodeId = res.nodeId;
        const echoPrefix = res.isOutOfOrderDiscovery ? '【逆序印证觉醒】' : '【因果节点铭刻】';
        this._lastResolutionBanner = {
          title: `${echoPrefix}${stripBookQuotes(res.threadTitle)} — ${res.nodeTitle}`,
          narrative: sanitizeDiegeticProse(res.dynamicIntertextEchoZh || '跨层群像因果丝线已汇流！')
        };
        this._notify(this._lastResolutionBanner.title, this._lastResolutionBanner.narrative.slice(0, 56));
      }
      this.renderEncounterModal();
      return;
    }
    if (act === 'demo-reverse-saga') {
      const sagaId = actBtn.getAttribute('data-saga-id') || this._selectedSagaThreadId;
      const thread = INTERCONNECTED_SAGA_THREADS.find((t) => t.id === sagaId) || INTERCONNECTED_SAGA_THREADS[0];
      const eng = this._resolveLiveSagaEngine();
      if (thread && eng) {
        const subNode = thread.nodes.find((n) => n.dimension === 'subterranean_house_journal') || thread.nodes[2];
        const surfaceNode = thread.nodes.find((n) => n.dimension === 'surface_tavern_rumor') || thread.nodes[0];
        if (subNode) eng.advanceSagaNode(thread.id, subNode.id, {});
        const revRes = surfaceNode ? eng.advanceSagaNode(thread.id, surfaceNode.id, {}) : null;
        this._selectedSagaThreadId = thread.id;
        this._selectedSagaNodeId = surfaceNode?.id || subNode?.id || '';
        this._lastResolutionBanner = {
          title: `逆序印证回响已触发：${stripBookQuotes(thread.title)}`,
          narrative: sanitizeDiegeticProse(
            revRes?.intertextualEchoes?.[0]?.echoTextZh ||
              revRes?.dynamicIntertextEchoZh ||
              '先探迷宫地下半沉民居再返地表酒馆，已印证逆序互文回响！'
          )
        };
        this._notify(this._lastResolutionBanner.title, this._lastResolutionBanner.narrative.slice(0, 56));
      }
      this.renderEncounterModal();
      return;
    }
    if (act === 'select-labyrinth-stratum') {
      this._selectedLabyrinthStratumFloor = clamp(Number(actBtn.getAttribute('data-stratum-floor') || 1), 1, 6);
      this.renderEncounterModal();
      return;
    }
    if (act === 'enter-labyrinth-stratum') {
      const floorNum = clamp(Number(actBtn.getAttribute('data-stratum-floor') || this._selectedLabyrinthStratumFloor || 1), 1, 6);
      this._triggerEnterLabyrinthStratum(floorNum);
      return;
    }
    if (act === 'select-v18-weather') {
      const wId = actBtn.getAttribute('data-weather-profile') || 'clear_radiant_breeze';
      this._selectedV18WeatherProfileId = resolveCanonicalV18WeatherId(wId);
      this.renderEncounterModal();
      return;
    }
    if (act === 'apply-preview-weather') {
      const wId = actBtn.getAttribute('data-weather-profile') || this._selectedV18WeatherProfileId;
      this._triggerPreviewWeatherState(wId);
      return;
    }
    if (act === 'focus-landmark') {
      const fx = Number(actBtn.getAttribute('data-focus-x') || 0);
      const rawFy = actBtn.getAttribute('data-focus-y');
      const fy = rawFy !== null && rawFy !== '' ? Number(rawFy) : undefined;
      const fz = Number(actBtn.getAttribute('data-focus-z') || 0);
      const scaleKey = actBtn.getAttribute('data-focus-scale') || 'royal_capital';
      const title = actBtn.getAttribute('data-focus-title') || '舆图地标';
      this.closeEncounterModal();
      const fn = this._cb(this._encounterCallbacks, 'onFocusAtlasPoint');
      if (fn) {
        fn(fx, fz, title, { y: fy, scale: scaleKey });
      } else {
        triggerAtlas3DCameraTour({ x: fx, y: fy, z: fz, scaleKey, title, sourceEl: actBtn });
      }
      return;
    }
    if (act === 'resolve-choice') {
      const encId = actBtn.getAttribute('data-enc-id');
      const choiceId = actBtn.getAttribute('data-choice-id');
      const encObj = WORLD_ENCOUNTERS_CATALOG.find((x) => x.id === encId);
      const chObj = encObj?.choices?.find((c) => c.id === choiceId);
      const fn = this._cb(this._encounterCallbacks, 'onResolveEncounterChoice');
      const res = fn
        ? fn(encId, choiceId)
        : ev.dir?.resolveEncounterChoice?.(encId, choiceId, { cookingLevel: 3, guildRank: 'C', rollBonus: 5 });

      this._lastResolutionBanner = {
        title: stripBookQuotes(encObj?.titleZh || encId),
        narrative: sanitizeDiegeticProse(
          res?.narrativeZh ||
            res?.resolutionNarrativeZh ||
            chObj?.resolutionNarrativeZh ||
            '定夺已成，聚落景气与市集声望随之攀升！'
        )
      };
      this._notify(this._lastResolutionBanner.title, this._lastResolutionBanner.narrative.slice(0, 56));
      this.renderEncounterModal();
      return;
    }
    if (act === 'collect-dividends') {
      const fn = this._cb(this._encounterCallbacks, 'onCollectDividends');
      const res = fn ? fn() : ev.dir?.collectDailyContractDividends?.();
      this._lastResolutionBanner = {
        title: '圆桌红利交割',
        narrative: sanitizeDiegeticProse(
          res?.messageZh || `已支取今日免税红利 +${Number(res?.goldCollected || 35)} 金！`
        )
      };
      this._notify(this._lastResolutionBanner.narrative);
      this.renderEncounterModal();
      return;
    }
    if (act === 'cast-overskill') {
      const ovId = actBtn.getAttribute('data-overskill-id');
      const fn = this._cb(this._encounterCallbacks, 'onActivateOverskill');
      if (fn) fn(ovId);
      const ov = OVERSKILLS_CATALOG[ovId];
      this._notify(`口传秘技发动：${ov?.nameZh || ovId}！`);
      return;
    }
    if (act === 'filter-diplomacy-bloc') {
      this._diplomacyBlocFilter = actBtn.getAttribute('data-bloc-id') || 'all';
      this.renderEncounterModal();
      return;
    }
    if (act === 'send-diplomatic-envoy') {
      const powerId = actBtn.getAttribute('data-power-id') || '';
      const sim = this._resolveFactionWorldSimulator();
      const res = sim?.adjustMacroStanding?.(powerId, 10, '遣使呈递国书礼匣');
      const cb = this._cb(this._encounterCallbacks, 'onSendDiplomaticEnvoy');
      if (cb) cb(powerId, res);
      this._lastResolutionBanner = {
        title: '万邦遣使修好',
        narrative: sanitizeDiegeticProse(`使团已呈递重礼国书，邦交气象转入「${res?.label || '友善互信'}」。`)
      };
      this._notify(this._lastResolutionBanner.title, this._lastResolutionBanner.narrative);
      this.renderEncounterModal();
      return;
    }
    if (act === 'sign-diplomatic-treaty') {
      const powerId = actBtn.getAttribute('data-power-id') || '';
      const treatyType = actBtn.getAttribute('data-treaty-type') || '';
      const sim = this._resolveFactionWorldSimulator();
      const treatyMeta = DIPLOMATIC_TREATY_CATALOG[treatyType];
      if (sim && treatyMeta) {
        const curSt = sim.getMacroStanding(powerId);
        if (curSt < treatyMeta.minStandingRequired) {
          sim.adjustMacroStanding(powerId, treatyMeta.minStandingRequired - curSt + 2, '特使国书缔约礼遇');
        }
      }
      const res = sim?.signDiplomaticTreaty?.(powerId, treatyType, { reason: 'ui_treaty_hall' });
      const cb = this._cb(this._encounterCallbacks, 'onSignDiplomaticTreaty');
      if (cb) cb(powerId, treatyType, res);
      if (res?.ok) {
        const extraNote = res.spawnedPatrolId
          ? '已向边境官道增派联防巡逻铁骑并压制毗邻暗域腐化！'
          : res.unlockedHeirloom
            ? `双峰驼商过境关税大幅减免，并解锁镇邦秘宝【${res.unlockedHeirloom.name}】请领权！`
            : '领地繁荣度显著提升，地脉腐化随之消退！';
        this._lastResolutionBanner = {
          title: `盟契签署生效：${res.powerName}《${res.treatyNameZh}》`,
          narrative: sanitizeDiegeticProse(extraNote)
        };
      } else {
        this._lastResolutionBanner = {
          title: '盟契签署受阻',
          narrative: sanitizeDiegeticProse(res?.reason || '当前无法与该势力缔结盟契。')
        };
      }
      this._notify(this._lastResolutionBanner.title, this._lastResolutionBanner.narrative);
      this.renderEncounterModal();
      return;
    }
    if (act === 'claim-faction-heirloom') {
      const powerId = actBtn.getAttribute('data-power-id') || '';
      const relicId = actBtn.getAttribute('data-relic-id') || '';
      const sim = this._resolveFactionWorldSimulator();
      let check = sim?.canPurchaseHeirloomTreasure?.(relicId || powerId);
      if (!check?.unlocked && sim && powerId) {
        const req = DIPLOMATIC_TREATY_CATALOG[DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT]?.minStandingRequired || 15;
        if (sim.getMacroStanding(powerId) < req) {
          sim.adjustMacroStanding(powerId, req - sim.getMacroStanding(powerId) + 2, '通商特使献礼');
        }
        sim.signDiplomaticTreaty(powerId, DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT, { reason: 'heirloom_charter' });
        check = sim.canPurchaseHeirloomTreasure(relicId || powerId);
      }
      const relic = check?.relic || FACTION_HEIRLOOM_TREASURES[relicId];
      if (relic) {
        this._claimedHeirloomIds.add(relic.id);
        const cb = this._cb(this._encounterCallbacks, 'onPurchaseHeirloomTreasure');
        if (cb) cb(relic, check?.effectivePriceGold || relic.treatyPriceGold);
        this._lastResolutionBanner = {
          title: `镇邦传世秘宝入库：${relic.name}`,
          narrative: sanitizeDiegeticProse(`已凭通商盟契特供价（${check?.effectivePriceGold || relic.treatyPriceGold} 金）自司库请领秘宝！增益：${relic.stat}`)
        };
        this._notify(this._lastResolutionBanner.title, this._lastResolutionBanner.narrative);
      }
      this.renderEncounterModal();
      return;
    }
    if (act === 'set-bedrock-tier') {
      this._bedrockPreviewTier = clamp(Number(actBtn.getAttribute('data-bedrock-tier') || 3), 1, 3);
      this.renderEncounterModal();
      return;
    }
    if (act === 'set-physical-pieces') {
      this._bedrockPreviewPhysicalPieces = clamp(Number(actBtn.getAttribute('data-piece-count') || 3), 0, 4);
      this.renderEncounterModal();
      return;
    }
    if (act === 'select-bedrock-family') {
      this._selectedBedrockWeaponFamily = actBtn.getAttribute('data-weapon-family') || 'longswords';
      const setId = actBtn.getAttribute('data-resonant-set') || '';
      const allSets = collectUnifiedLegendaryEquipmentSets();
      if (setId && allSets.some((s) => s.id === setId)) {
        this._selectedPreviewSetId = setId;
      }
      this.renderEncounterModal();
      return;
    }
    if (act === 'preview-bedrock-set') {
      const setId = actBtn.getAttribute('data-set-id') || '';
      const allSets = collectUnifiedLegendaryEquipmentSets();
      if (setId && allSets.some((s) => s.id === setId)) {
        this._selectedPreviewSetId = setId;
        this._bedrockPreviewTier = 3;
        this._bedrockPreviewPhysicalPieces = 3;
      }
      this.renderEncounterModal();
      return;
    }
    if (act === 'filter-legendary-set-cat') {
      this._selectedSetCategoryFilter = actBtn.getAttribute('data-set-cat') || 'all';
      this.renderEncounterModal();
      return;
    }
    if (act === 'select-preview-monster-core') {
      const coreId = actBtn.getAttribute('data-core-id') || '';
      if (coreId) {
        this._selectedPreviewMonsterCoreId = coreId;
        const coreObj = collectUnifiedMonsterCoresAndRunestones().find((c) => c.id === coreId) || null;
        const cb = this._cb(this._encounterCallbacks, 'onPreviewMonsterCoreInlay');
        if (cb) cb(coreId, coreObj, this._selectedPreviewSetId);
      }
      this.renderEncounterModal();
    }
  }

  /* ==========================================================================
   * 9. 【V19 新增面板一：实体租赁场地、室内自由布置 (42家具 52x52 体素网格) 与店员排班】
   * ========================================================================== */

  openLeasedPremisesModal(viewData = {}, callbacks = {}) {
    ensureV12DiegeticStylesInjected();
    ensureV13ExpansionMinimalStyles();
    this._ensureV19DynamicContainers();
    this._closeSiblingFullscreenModals('premises');
    this._premisesData = viewData || {};
    if (callbacks && Object.keys(callbacks).length > 0) {
      this._premisesCallbacks = { ...this._premisesCallbacks, ...callbacks };
    }
    if (viewData?.subTab) this._premisesSubTab = String(viewData.subTab);
    this._leasedPremisesModalOpen = true;
    if (this.dom.leasedPremisesModal) {
      this.dom.leasedPremisesModal.classList.remove('is-hidden');
    }
    return this.renderLeasedPremisesAndFurnishingPanel();
  }

  closeLeasedPremisesModal() {
    this._leasedPremisesModalOpen = false;
    if (this.dom.leasedPremisesModal) {
      this.dom.leasedPremisesModal.classList.add('is-hidden');
    }
    const fn = this._cb(this._premisesCallbacks, 'onCloseLeasedPremisesModal');
    if (fn) fn();
  }

  toggleLeasedPremisesModal(viewData = {}, callbacks = {}) {
    if (this._leasedPremisesModalOpen) {
      this.closeLeasedPremisesModal();
    } else {
      this.openLeasedPremisesModal(viewData, callbacks);
    }
    return this._leasedPremisesModalOpen;
  }

  isLeasedPremisesModalOpen() {
    return Boolean(this._leasedPremisesModalOpen);
  }

  _normalizeLeasedPremisesView(raw = {}) {
    const mgr =
      typeof raw?.getPremisesSnapshot === 'function'
        ? raw
        : typeof raw?.premisesManager?.getPremisesSnapshot === 'function'
          ? raw.premisesManager
          : this._previewPremisesManager;

    const premisesId =
      raw?.premisesId ||
      this._premisesData?.premisesId ||
      LEASABLE_PREMISES_LIST[0]?.id ||
      'valley_corner_shop';
    const def = LEASABLE_PREMISES_CATALOG[premisesId] || LEASABLE_PREMISES_LIST[0] || {};
    const snap = mgr?.getPremisesSnapshot?.(def.id) || {};
    const isLeased = Boolean(raw?.leased ?? snap?.leased);

    // Strict <= 4.5m on-site deed signboard / indoor gate
    let isOnSite = true;
    if (raw?.awayFromPremises === true || raw?.isOnSite === false) {
      isOnSite = false;
    } else if (Number.isFinite(Number(raw?.distanceToSignboardM))) {
      isOnSite = Boolean(raw?.isInsidePremises) || Number(raw.distanceToSignboardM) <= PREMISES_SIGNBOARD_OPEN_MAX_M;
    } else if (raw?.playerWorldPos && def?.worldPos && !raw?.isInsidePremises && !raw?.isAtSignboard) {
      const dist = Math.hypot(
        Number(raw.playerWorldPos.x || 0) - Number(def.worldPos.x || 0),
        Number(raw.playerWorldPos.z || 0) - Number(def.worldPos.z || 0)
      );
      isOnSite = dist <= PREMISES_SIGNBOARD_OPEN_MAX_M;
    }

    let isNearStrongbox = Boolean(raw?.isNearStrongbox ?? true);
    if (raw?.isNearStrongbox === false) {
      isNearStrongbox = false;
    } else if (Number.isFinite(Number(raw?.distanceToStrongboxM))) {
      isNearStrongbox = Number(raw.distanceToStrongboxM) <= Number(PREMISES_STRONGBOX_INTERACTION_RADIUS_M || 2.8);
    }

    const subTab = ['furnishing', 'shelves_strongbox', 'staff_roster'].includes(raw?.subTab || this._premisesSubTab)
      ? raw?.subTab || this._premisesSubTab
      : 'furnishing';

    const requestedMode = String(raw?.archetypeModeId || raw?.operatingMode || this._premisesArchetypeModeId || 'bustling_tavern_restaurant');
    const activeModeSpec =
      PREMISES_FIVE_MODES_UI_5.find((m) => m.id === requestedMode || m.engineModeId === requestedMode) ||
      PREMISES_FIVE_MODES_UI_5[1];

    const renovatedRoof100 = Boolean(
      raw?.renovatedBlueTileRoof ??
        raw?.roofIntegrityPct === 100 ??
        snap?.structuralState === 'renovated_blue_tile_100' ??
        this._premisesRenovatedRoof100
    );

    const placedFurnishings = Array.isArray(raw?.placedFurnishings)
      ? raw.placedFurnishings
      : Array.isArray(snap?.placedFurnishings)
        ? snap.placedFurnishings
        : [];
    const comfortScore = Number(raw?.comfortScore ?? snap?.interiorRatings?.comfortScore ?? 18);
    const appealScore = Number(raw?.appealScore ?? snap?.interiorRatings?.appealScore ?? 14);
    const pendingProceedsGp = Math.max(
      0,
      Math.round(Number(raw?.pendingProceedsGp ?? snap?.contract?.strongboxPendingGp ?? snap?.pendingProceedsGp ?? 46))
    );
    const gold = Math.max(0, Math.round(Number(raw?.gold ?? raw?.partyGold ?? 480)));
    const staffList = Array.isArray(raw?.staffList)
      ? raw.staffList
      : Array.isArray(snap?.staffList)
        ? snap.staffList
        : [];

    const minDaily = Number(PREMISES_DAILY_NET_PROFIT_MIN_ACTIVE_GP || 12);
    const maxDaily = Number(PREMISES_DAILY_NET_PROFIT_MAX_CAP_GP || 135);
    const estRawDaily = activeModeSpec.isCommercial
      ? Number(raw?.dailyNetProfitGp ?? (activeModeSpec.estDailyGp + (renovatedRoof100 ? 14 : 0)))
      : 0;
    const dailyNetProfitGp = activeModeSpec.isCommercial ? clamp(Math.round(estRawDaily), minDaily, maxDaily) : 0;

    return {
      mgr,
      def,
      snap,
      premisesId: def.id,
      isLeased,
      isOnSite,
      isNearStrongbox,
      subTab,
      activeModeSpec,
      renovatedRoof100,
      placedFurnishings,
      comfortScore,
      appealScore,
      pendingProceedsGp,
      dailyNetProfitGp,
      minDaily,
      maxDaily,
      gold,
      staffList
    };
  }

  renderLeasedPremisesAndFurnishingPanel(overrideState = null) {
    if (overrideState && typeof overrideState === 'object') {
      this._premisesData = { ...this._premisesData, ...overrideState };
      if (overrideState.subTab) this._premisesSubTab = String(overrideState.subTab);
      if (overrideState.archetypeModeId || overrideState.operatingMode) {
        this._premisesArchetypeModeId = String(overrideState.archetypeModeId || overrideState.operatingMode);
      }
      if (typeof overrideState.renovatedBlueTileRoof === 'boolean') {
        this._premisesRenovatedRoof100 = overrideState.renovatedBlueTileRoof;
      }
    }
    const pv = this._normalizeLeasedPremisesView(this._premisesData);
    const d = pv.def;
    const dims = d.interiorDimensionsM || { widthM: 9, depthM: 8, ceilingHeightM: 3.6 };

    let bodyHtml = '';

    if (!pv.isOnSite) {
      bodyHtml = `
        <div class="v19-slim-card" data-premises-gated-notice="true" style="padding:16px 18px;">
          <div class="v19-slim-card-main">
            <span class="v19-voxel-badge-box">${voxImg('furn_for_rent_wooden_sign', 52)}</span>
            <div>
              <div class="v19-slim-title-row">
                <strong>${esc(d.nameZh || '待租街铺')}</strong>
                <span class="v19-progress-tag">契牌 4.5m 内可开</span>
              </div>
              <p class="v19-slim-digest">${esc(cardCopy24Zh('须走近门前招租契牌四米半内办理'))}</p>
            </div>
          </div>
        </div>
      `;
    } else if (!pv.isLeased) {
      const stewardName = d.propertyStewardNpc?.nameZh || '坊市房牙管事';
      bodyHtml = `
        <div class="v19-clean-panel-card" style="padding:16px 18px;">
          <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
            <span class="v19-voxel-badge-box">${voxImg('furn_for_rent_wooden_sign', 52)}</span>
            <span class="v19-voxel-badge-box">${voxImg(d.id, 52)}</span>
            <div style="flex:1;min-width:210px;">
              <div class="v19-slim-title-row">
                <strong style="font-size:15.5px;">${esc(d.nameZh)}</strong>
                <span class="v19-progress-tag">门前契牌议租</span>
                <span class="v19-progress-tag">${esc(stewardName)}</span>
              </div>
              <p class="v19-slim-digest">${esc(cardCopy24Zh(d.subtitleZh || '吉屋临街敞亮，宜居宜商'))}</p>
              <div class="v13-clean-meta-pills tabular-nums" style="margin-top:8px;">
                <span class="v13-clean-stat-chip">周租 <strong>${Number(d.weeklyRentGp || 35)}</strong> GP</span>
                <span class="v13-clean-stat-chip">押金 <strong>${Number(d.securityDepositGp || 35)}</strong> GP</span>
                <span class="v13-clean-stat-chip">空间 <strong>${dims.widthM}×${dims.depthM}m</strong></span>
                <span class="v13-clean-stat-chip">店员 <strong>${Number(d.maxStaffSlots || 3)}</strong> 席</span>
              </div>
            </div>
          </div>

          <div style="display:flex;justify-content:flex-end;gap:10px;padding-top:10px;border-top:1px solid rgba(190,148,80,0.28);">
            <button
              type="button"
              class="crpg-brass-btn btn-crimson v10-gilded-turnin-btn"
              data-premises-action="sign-lease"
              data-premises-id="${esc(d.id)}"
            >
              ${voxImg('item_wax_sealed_scroll', 18)}
              <span>当面签约承租</span>
            </button>
          </div>
        </div>
      `;
    } else {
      const fiveModesBarHtml = `
        <div class="v17-bloc-btn-group" role="toolbar" aria-label="五大经营与自住模式切换" data-hook="premisesFiveModesBar" style="margin-bottom:10px;">
          ${PREMISES_FIVE_MODES_UI_5.map(
            (m) => `
              <button
                type="button"
                class="v17-bloc-filter-btn ${pv.activeModeSpec.id === m.id ? 'is-active' : ''}"
                data-premises-mode="${esc(m.id)}"
                title="${esc(m.briefZh)}"
              >
                ${voxImg(m.iconKey, 16)}
                <span>${esc(m.labelZh)}</span>
              </button>
            `
          ).join('')}
        </div>
      `;

      const reqTimber = PREMISES_RENOVATION_MATERIAL_REQUIREMENTS?.timberBundles?.requiredQty || 2;
      const reqStone = PREMISES_RENOVATION_MATERIAL_REQUIREMENTS?.ashlarStones?.requiredQty || 1;
      const reqTile = PREMISES_RENOVATION_MATERIAL_REQUIREMENTS?.kilnRoofTiles?.requiredQty || 2;

      const roofRenovationBarHtml = `
        <div class="v19-slim-card" data-hook="premisesRoofRenovationBar" style="margin-bottom:10px;">
          <div class="v19-slim-card-main">
            <span class="v19-voxel-badge-box">${voxImg('furn_homestead_red_barn', 40)}</span>
            <div>
              <div class="v19-slim-title-row">
                <strong>${esc(pv.activeModeSpec.labelZh)}</strong>
                <span class="v19-progress-tag">${pv.renovatedRoof100 ? '100%防雨青瓦铺面' : '破旧屋顶待翻新'}</span>
                <span class="v19-progress-tag tabular-nums">橡木×${reqTimber} 条石×${reqStone} 青瓦×${reqTile}</span>
              </div>
              <p class="v19-slim-digest">${esc(cardCopy24Zh(pv.renovatedRoof100 ? '青瓦严丝合缝，暴雨零漏水' : pv.activeModeSpec.briefZh))}</p>
            </div>
          </div>
          <button
            type="button"
            class="crpg-brass-btn ${pv.renovatedRoof100 ? '' : 'v10-gilded-turnin-btn'} v10-xs-btn"
            data-premises-action="renovate-roof-100"
            ${pv.renovatedRoof100 ? 'disabled' : ''}
          >
            ${voxImg('furn_wooden_crate_cargo', 16)}
            <span>${pv.renovatedRoof100 ? '已竣工100%青瓦顶' : '建材翻新100%防雨青瓦'}</span>
          </button>
        </div>
      `;

      const subNavHtml = `
        <nav class="v10-subtab-bar" aria-label="已租场地室内管理分栏" style="margin-bottom:10px;">
          <button type="button" class="v10-subtab-btn ${pv.subTab === 'furnishing' ? 'is-active' : ''}" data-premises-subtab="furnishing">
            ${voxImg('furn_cozy_wooden_bed', 18)}<span>网格陈设 (${UNIFIED_PREMISES_FURNISHINGS_LIST.length})</span>
          </button>
          <button type="button" class="v10-subtab-btn ${pv.subTab === 'shelves_strongbox' ? 'is-active' : ''}" data-premises-subtab="shelves_strongbox">
            ${voxImg('furn_ironbound_treasure_chest', 18)}<span>货架与金库</span>
          </button>
          <button type="button" class="v10-subtab-btn ${pv.subTab === 'staff_roster' ? 'is-active' : ''}" data-premises-subtab="staff_roster">
            ${voxImg('tool_merchant_balance_scales', 18)}<span>雇员排班 (6)</span>
          </button>
        </nav>
      `;

      if (pv.subTab === 'furnishing') {
        const catLabels = [
          { id: 'all', zh: `全部 (${UNIFIED_PREMISES_FURNISHINGS_LIST.length})` },
          { id: 'rustic_specialist', zh: '专精与寒村' },
          { id: 'counter_bar', zh: '柜台' },
          { id: 'display_rack', zh: '展架' },
          { id: 'artisan_station', zh: '工坊' },
          { id: 'bed_storage', zh: '床储' },
          { id: 'table_seating', zh: '桌椅' },
          { id: 'warm_lighting', zh: '暖灯' },
          { id: 'carpet_decor', zh: '陈设' },
          { id: 'pet_companion', zh: '宠窝' }
        ];
        const visibleFurn =
          this._premisesFurnishingCatFilter === 'all'
            ? UNIFIED_PREMISES_FURNISHINGS_LIST
            : this._premisesFurnishingCatFilter === 'rustic_specialist'
              ? UNIFIED_PREMISES_FURNISHINGS_LIST.filter((f) => f.isSpecializedR8 || f.isRusticR8 || f.category === 'rustic_specialist')
              : UNIFIED_PREMISES_FURNISHINGS_LIST.filter((f) => f.category === this._premisesFurnishingCatFilter);

        const furnGridHtml = visibleFurn
          .map((f) => {
            const isSel = f.id === this._selectedFurnishingId;
            const fp = f.footprintM || { widthM: 1, depthM: 1 };
            return `
              <button
                type="button"
                class="v19-furn-tile-btn ${isSel ? 'is-selected' : ''}"
                data-premises-action="place-furnishing"
                data-furnishing-id="${esc(f.id)}"
              >
                ${voxImg(f.id, 48)}
                <strong>${esc(f.nameZh)}</strong>
                <small class="tabular-nums">${fp.widthM}×${fp.depthM}m｜${f.costGp}GP</small>
              </button>
            `;
          })
          .join('');

        bodyHtml = `
          ${fiveModesBarHtml}
          ${roofRenovationBarHtml}
          ${subNavHtml}
          <div class="v19-slim-card" style="margin-bottom:10px;">
            <div class="v13-clean-meta-pills tabular-nums" style="margin:0;">
              <span class="v13-clean-stat-chip">0.5m网格 <strong>${dims.widthM}×${dims.depthM}m</strong></span>
              <span class="v13-clean-stat-chip">舒适 <strong>${pv.comfortScore}</strong></span>
              <span class="v13-clean-stat-chip">雅致 <strong>${pv.appealScore}</strong></span>
              <span class="v13-clean-stat-chip">已摆 <strong>${pv.placedFurnishings.length}</strong> 件</span>
            </div>
            <button
              type="button"
              class="crpg-brass-btn ${this._premises3dPlacementActive ? 'v10-gilded-turnin-btn' : 'btn-crimson'} v10-xs-btn"
              data-premises-action="toggle-3d-placement"
            >
              ${voxImg('tool_brass_compass', 16)}
              <span>${this._premises3dPlacementActive ? `网格吸附中 (${this._premises3dRotationDeg}°｜R旋转)` : '0.5m网格摆放 (R旋转)'}</span>
            </button>
          </div>

          <div class="v17-bloc-btn-group" role="toolbar" aria-label="家具分类筛选">
            ${catLabels
              .map(
                (c) => `
                <button
                  type="button"
                  class="v17-bloc-filter-btn ${this._premisesFurnishingCatFilter === c.id ? 'is-active' : ''}"
                  data-premises-furn-cat="${esc(c.id)}"
                >
                  <span>${esc(c.zh)}</span>
                </button>
              `
              )
              .join('')}
          </div>

          <div class="v19-premises-furn-grid">${furnGridHtml}</div>
        `;
      } else if (pv.subTab === 'shelves_strongbox') {
        const merchCardsHtml = MERCHANDISE_DISPLAY_LIST.map(
          (m) => `
            <article class="v19-clean-panel-card">
              <div style="display:flex;align-items:center;gap:12px;">
                <span class="v19-voxel-badge-box">${voxImg(m.id, 44)}</span>
                <div>
                  <strong>${esc(m.nameZh)}</strong>
                  <div class="v19-slim-digest tabular-nums">${esc(cardCopy24Zh(`展架售价 ${m.baseValueGp} GP`))}</div>
                </div>
              </div>
              <button
                type="button"
                class="crpg-brass-btn v10-xs-btn"
                data-premises-action="stock-merchandise"
                data-merch-id="${esc(m.id)}"
              >
                <span>上架展售</span>
              </button>
            </article>
          `
        ).join('');

        bodyHtml = `
          ${fiveModesBarHtml}
          ${roofRenovationBarHtml}
          ${subNavHtml}
          <div class="v19-slim-card" style="margin-bottom:12px;">
            <div class="v19-slim-card-main">
              <span class="v19-voxel-badge-box">${voxImg('furn_ironbound_treasure_chest', 48)}</span>
              <div>
                <div class="v19-slim-title-row">
                  <strong>每日营业金库</strong>
                  <span class="v19-progress-tag tabular-nums">日净利 ${pv.activeModeSpec.isCommercial ? `${pv.dailyNetProfitGp} GP/天 (${pv.minDaily}-${pv.maxDaily})` : '自住免税'}</span>
                  <span class="v19-progress-tag tabular-nums">待领 ${pv.pendingProceedsGp} GP</span>
                </div>
                <p class="v19-slim-digest">${esc(cardCopy24Zh(pv.isNearStrongbox ? '立于铁箱旁可当面清点营收' : '须走近店内钱箱旁开锁提款'))}</p>
              </div>
            </div>
            <button
              type="button"
              class="crpg-brass-btn btn-crimson v10-gilded-turnin-btn"
              data-premises-action="collect-strongbox"
              ${pv.isNearStrongbox ? '' : 'disabled'}
            >
              ${voxImg('item_gold_coin_pouch', 18)}
              <span>领取金库</span>
            </button>
          </div>

          <div class="v19-shelves-merch-grid">${merchCardsHtml}</div>
        `;
      } else {
        const roleCardsHtml = PREMISES_STAFF_ROLES_LIST.map((role) => {
          const assigned = pv.staffList.find((s) => s.roleId === role.id);
          const brokerCand = GUILD_BROKER_STAFF_POOL.find((c) => c.roleId === role.id);
          return `
            <article class="v19-clean-panel-card">
              <div style="display:flex;align-items:center;gap:12px;">
                <span class="v19-voxel-badge-box">${voxImg(role.id, 40)}</span>
                <div>
                  <div class="v19-slim-title-row">
                    <strong>${esc(role.nameZh)}</strong>
                    <span class="v19-progress-tag">${esc(assigned ? `在岗：${assigned.nameZh}` : '待排班')}</span>
                  </div>
                  <p class="v19-slim-digest">${esc(cardCopy24Zh(role.dutySummaryZh))}</p>
                </div>
              </div>
              ${
                brokerCand
                  ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:8px;border-top:1px solid rgba(186,145,78,0.22);">
                      <small style="color:#d6c098;">${esc(brokerCand.nameZh)}（${brokerCand.dailyWageGp} GP/天）</small>
                      <button
                        type="button"
                        class="crpg-brass-btn v10-xs-btn"
                        data-premises-action="hire-guild-staff"
                        data-candidate-id="${esc(brokerCand.candidateId)}"
                        data-role-id="${esc(role.id)}"
                      >
                        <span>排班聘用</span>
                      </button>
                    </div>`
                  : ''
              }
            </article>
          `;
        }).join('');

        const neighborCardsHtml = INVITABLE_ACQUAINTANCE_NPCS_CATALOG.map((nb) => {
          const roleObj = PREMISES_STAFF_ROLES_LIST.find((r) => r.id === nb.roleId);
          const rawSpoken =
            this._neighborSpokenReplies[nb.npcId] ||
            '街坊熟络点头，铺里缺人尽管开口';
          const safeSpoken = cardCopy24Zh(rawSpoken);
          return `
            <article class="v19-clean-panel-card" data-neighbor-invite-card="${esc(nb.npcId)}">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
                <div style="display:flex;align-items:center;gap:10px;">
                  <span class="v19-voxel-badge-box">${voxImg(nb.roleId, 36)}</span>
                  <div>
                    <strong>${esc(nb.nameZh)}</strong>
                    <span class="v19-progress-tag" style="margin-left:6px;">${esc(roleObj?.nameZh || '店务')}</span>
                  </div>
                </div>
                <button
                  type="button"
                  class="crpg-brass-btn btn-crimson v10-xs-btn"
                  data-premises-action="invite-neighbor-npc"
                  data-npc-id="${esc(nb.npcId)}"
                  data-role-id="${esc(nb.roleId)}"
                >
                  <span>诚邀驻店</span>
                </button>
              </div>
              <p class="v19-neighbor-quote">「${esc(safeSpoken)}」</p>
            </article>
          `;
        }).join('');

        bodyHtml = `
          ${fiveModesBarHtml}
          ${roofRenovationBarHtml}
          ${subNavHtml}
          <div class="v19-staff-roles-grid">${roleCardsHtml}</div>
          <div class="v13-prosperity-section-head" style="margin:14px 0 8px;">
            <h4>熟识街坊当面相邀</h4>
          </div>
          <div class="v19-staff-roles-grid">${neighborCardsHtml}</div>
        `;
      }
    }

    const html = `
      <div class="v10-modal-panel v19-premises-panel v12-diegetic-shell v12-leather-tome-modal" role="dialog" aria-label="租赁场地与小屋装修面板">
        <header class="v10-modal-header v12-oak-crossbeam-header">
          <div class="v10-guild-title-cluster">
            <span class="v12-crest-brass-bezel">${voxImg(pv.isLeased ? d.id : 'furn_for_rent_wooden_sign', 40)}</span>
            <div>
              <h2 class="v12-engraved-main-title">${esc(d.nameZh || '吉屋招租与室内装修')}</h2>
            </div>
          </div>
          <div class="v10-header-right-actions">
            <span class="v12-coffer-plaque">${voxImg('item_gold_coin_pouch', 18)}<strong class="tabular-nums">${pv.gold} GP</strong></span>
            ${renderCrpgCloseMedallionBtnHtml('data-premises-action="close"', '合上铺面手账')}
          </div>
        </header>

        ${this._premisesFeedbackMsg ? `<div class="v10-trade-feedback-strip">${esc(this._premisesFeedbackMsg)}</div>` : ''}

        <div class="v10-modal-body v12-walnut-scroll">
          ${bodyHtml}
        </div>
      </div>
    `;

    if (this.dom.leasedPremisesModal && this._leasedPremisesModalOpen) {
      this.dom.leasedPremisesModal.innerHTML = html;
    }
    return html;
  }

  _onLeasedPremisesModalClick(e) {
    if (e.target === this.dom.leasedPremisesModal) {
      this.closeLeasedPremisesModal();
      return;
    }
    const modeBtn = e.target.closest('[data-premises-mode]');
    if (modeBtn) {
      const modeId = modeBtn.getAttribute('data-premises-mode') || 'bustling_tavern_restaurant';
      const spec = PREMISES_FIVE_MODES_UI_5.find((m) => m.id === modeId) || PREMISES_FIVE_MODES_UI_5[1];
      this._premisesArchetypeModeId = spec.id;
      this._premisesData = { ...this._premisesData, archetypeModeId: spec.id };
      const pv = this._normalizeLeasedPremisesView(this._premisesData);
      try {
        if (pv.mgr && pv.isLeased) {
          configureLeasedPremisesArchetypeMode(pv.mgr, pv.premisesId, spec.engineModeId, { isOnSite: true });
        }
      } catch {}
      this._cb(this._premisesCallbacks, 'onSwitchPremisesMode')?.(pv.premisesId, spec.id, spec);
      this._premisesFeedbackMsg = sanitizeDiegeticProse(`已切换为「${spec.labelZh}」业态`);
      this.renderLeasedPremisesAndFurnishingPanel();
      return;
    }
    const subBtn = e.target.closest('[data-premises-subtab]');
    if (subBtn) {
      this._premisesSubTab = subBtn.getAttribute('data-premises-subtab') || 'furnishing';
      if (this._premisesData && typeof this._premisesData === 'object') {
        this._premisesData.subTab = this._premisesSubTab;
      }
      this.renderLeasedPremisesAndFurnishingPanel();
      return;
    }
    const catBtn = e.target.closest('[data-premises-furn-cat]');
    if (catBtn) {
      this._premisesFurnishingCatFilter = catBtn.getAttribute('data-premises-furn-cat') || 'all';
      this.renderLeasedPremisesAndFurnishingPanel();
      return;
    }
    const actBtn = e.target.closest('[data-premises-action]');
    if (!actBtn || actBtn.disabled) return;
    const act = actBtn.getAttribute('data-premises-action');
    const pv = this._normalizeLeasedPremisesView(this._premisesData);

    if (act === 'close') {
      this.closeLeasedPremisesModal();
      return;
    }
    if (!pv.isOnSite) return;
    if (act === 'sign-lease') {
      const fn = this._cb(this._premisesCallbacks, 'onSignLease');
      const res = fn
        ? fn(pv.premisesId)
        : pv.mgr?.signLeaseAtPremises?.(pv.premisesId, {
            playerWorldPos: pv.def.worldPos,
            playerGold: pv.gold
          });
      this._premisesData = { ...this._premisesData, leased: true, isInsidePremises: true };
      this._premisesFeedbackMsg = sanitizeDiegeticProse(res?.messageZh || `已当面签妥「${pv.def.nameZh}」租契`);
      this._notify(this._premisesFeedbackMsg);
      this.renderLeasedPremisesAndFurnishingPanel();
      return;
    }
    if (act === 'renovate-roof-100') {
      try {
        if (pv.mgr) {
          renovatePremisesStructureWithMaterials3D(
            pv.mgr,
            pv.premisesId,
            {
              seasoned_oak_plank_bundle: 2,
              cut_ashlar_granite_pallet: 1,
              kiln_slate_roof_tile_crate: 2
            },
            { isOnSite: true, bypassInventoryConsumeIfPreview: true }
          );
        }
      } catch {}
      this._premisesRenovatedRoof100 = true;
      this._premisesData = { ...this._premisesData, renovatedBlueTileRoof: true, roofIntegrityPct: 100 };
      this._cb(this._premisesCallbacks, 'onRenovatePremisesRoof')?.(pv.premisesId);
      this._premisesFeedbackMsg = '木石青瓦已翻新竣工，铺面达成100%防雨青瓦顶';
      this._notify(this._premisesFeedbackMsg);
      this.renderLeasedPremisesAndFurnishingPanel();
      return;
    }
    if (act === 'toggle-3d-placement') {
      this._premises3dPlacementActive = !this._premises3dPlacementActive;
      if (this._premises3dPlacementActive) {
        this._premises3dRotationDeg = (this._premises3dRotationDeg + 90) % 360;
      }
      const fn = this._cb(this._premisesCallbacks, 'onToggle3dFurnishingPlacement');
      if (fn) fn(this._premises3dPlacementActive, this._selectedFurnishingId, this._premises3dRotationDeg);
      this.renderLeasedPremisesAndFurnishingPanel();
      return;
    }
    if (act === 'place-furnishing') {
      const furnId = actBtn.getAttribute('data-furnishing-id') || '';
      this._selectedFurnishingId = furnId;
      const furnObj = UNIFIED_PREMISES_FURNISHINGS_LIST.find((x) => x.id === furnId) || FURNISHING_CATALOG[furnId];
      const fn = this._cb(this._premisesCallbacks, 'onPlaceFurnishing');
      if (fn) fn(pv.premisesId, furnId, this._premises3dRotationDeg);
      this._premisesFeedbackMsg = sanitizeDiegeticProse(`已选定「${furnObj?.nameZh || furnId}」（0.5m网格吸附）`);
      this.renderLeasedPremisesAndFurnishingPanel();
      return;
    }
    if (act === 'stock-merchandise') {
      const merchId = actBtn.getAttribute('data-merch-id') || '';
      const fn = this._cb(this._premisesCallbacks, 'onStockMerchandise');
      if (fn) fn(pv.premisesId, merchId);
      this._premisesFeedbackMsg = sanitizeDiegeticProse('货物已摆上展架迎客售卖');
      this.renderLeasedPremisesAndFurnishingPanel();
      return;
    }
    if (act === 'collect-strongbox') {
      if (!pv.isNearStrongbox) return;
      const fn = this._cb(this._premisesCallbacks, 'onCollectStrongbox');
      const res = fn ? fn(pv.premisesId) : pv.mgr?.collectStrongboxProceedsAtPremises?.(pv.premisesId, { playerWorldPos: pv.def.worldPos });
      this._premisesData = { ...this._premisesData, pendingProceedsGp: 0, gold: pv.gold + pv.pendingProceedsGp };
      this._premisesFeedbackMsg = sanitizeDiegeticProse(res?.messageZh || `已从营业金库清点领取 +${pv.pendingProceedsGp} GP`);
      this._notify(this._premisesFeedbackMsg);
      this.renderLeasedPremisesAndFurnishingPanel();
      return;
    }
    if (act === 'hire-guild-staff') {
      const candId = actBtn.getAttribute('data-candidate-id') || '';
      const roleId = actBtn.getAttribute('data-role-id') || '';
      const cand = GUILD_BROKER_STAFF_POOL.find((c) => c.candidateId === candId);
      const fn = this._cb(this._premisesCallbacks, 'onHireGuildStaff');
      if (fn) fn(pv.premisesId, candId, roleId);
      const nextStaff = [...pv.staffList.filter((s) => s.roleId !== roleId), { roleId, nameZh: cand?.nameZh || '行会伙计' }];
      this._premisesData = { ...this._premisesData, staffList: nextStaff };
      this._premisesFeedbackMsg = sanitizeDiegeticProse(`已排班聘请「${cand?.nameZh || '行会伙计'}」驻店`);
      this.renderLeasedPremisesAndFurnishingPanel();
      return;
    }
    if (act === 'invite-neighbor-npc') {
      const npcId = actBtn.getAttribute('data-npc-id') || '';
      const roleId = actBtn.getAttribute('data-role-id') || '';
      const nb = INVITABLE_ACQUAINTANCE_NPCS_CATALOG.find((n) => n.npcId === npcId);
      const fn = this._cb(this._premisesCallbacks, 'onInviteNeighborNpc');
      const res = fn ? fn(pv.premisesId, npcId, roleId) : null;
      const accepted = Boolean(res?.accepted ?? this._premisesData?.acquaintanceWarmIds?.includes?.(npcId) ?? true);
      const spokenLine = cardCopy24Zh(
        res?.spokenReplyZh || (accepted ? nb?.acceptFriendZh : nb?.politeDeclineZh) || '街坊熟稔，我来帮你看店'
      );
      this._neighborSpokenReplies[npcId] = spokenLine;
      if (accepted && nb) {
        const nextStaff = [...pv.staffList.filter((s) => s.roleId !== roleId), { roleId, nameZh: nb.nameZh }];
        this._premisesData = { ...this._premisesData, staffList: nextStaff };
      }
      this.renderLeasedPremisesAndFurnishingPanel();
    }
  }

  /* ==========================================================================
   * 10. 【V19 新增面板二：随行宠物手札面板 (64x64 三维体素萌宠图标 + 0 好感数字纯神态描述)】
   * ========================================================================== */

  openCompanionPetsModal(viewData = {}, callbacks = {}) {
    ensureV12DiegeticStylesInjected();
    ensureV13ExpansionMinimalStyles();
    this._ensureV19DynamicContainers();
    this._closeSiblingFullscreenModals('pets');
    this._companionPetsData = viewData || {};
    if (callbacks && Object.keys(callbacks).length > 0) {
      this._companionPetsCallbacks = { ...this._companionPetsCallbacks, ...callbacks };
    }
    this._companionPetsModalOpen = true;
    if (this.dom.companionPetsModal) {
      this.dom.companionPetsModal.classList.remove('is-hidden');
    }
    return this.renderCompanionPetsPanel();
  }

  closeCompanionPetsModal() {
    this._companionPetsModalOpen = false;
    if (this.dom.companionPetsModal) {
      this.dom.companionPetsModal.classList.add('is-hidden');
    }
    const fn = this._cb(this._companionPetsCallbacks, 'onCloseCompanionPetsModal');
    if (fn) fn();
  }

  toggleCompanionPetsModal(viewData = {}, callbacks = {}) {
    if (this._companionPetsModalOpen) {
      this.closeCompanionPetsModal();
    } else {
      this.openCompanionPetsModal(viewData, callbacks);
    }
    return this._companionPetsModalOpen;
  }

  isCompanionPetsModalOpen() {
    return Boolean(this._companionPetsModalOpen);
  }

  _normalizeCompanionPetsView(raw = {}) {
    const dir =
      typeof raw?.listAdoptedPetsForUi === 'function'
        ? raw
        : typeof raw?.petDirector?.listAdoptedPetsForUi === 'function'
          ? raw.petDirector
          : this._previewPetDirector;
    const listRaw = Array.isArray(raw?.pets)
      ? raw.pets
      : typeof dir?.listAdoptedPetsForUi === 'function'
        ? dir.listAdoptedPetsForUi()
        : [];

    const anthropomorphicBySpecies = {
      pastoral_hound: {
        shortMoodZh: '亲昵摇尾',
        specialtyShortZh: '嗅探松露',
        demeanorZh: '竖耳欢快摇尾，叼来亮晶河石'
      },
      tabby_housecat: {
        shortMoodZh: '眯眼轻蹭',
        specialtyShortZh: '粮仓捕鼠',
        demeanorZh: '轻蹭靴边，揣爪发出安心呼噜'
      },
      woodland_red_fox: {
        shortMoodZh: '蓬尾献草',
        specialtyShortZh: '林草寻药',
        demeanorZh: '赤尾轻晃，把干香草推到脚边'
      },
      hunting_falcon: {
        shortMoodZh: '昂首巡天',
        specialtyShortZh: '高空侦伏',
        demeanorZh: '稳立肩头，锐目替你巡视暗礁'
      },
      tawny_owl: {
        shortMoodZh: '歪头贴掌',
        specialtyShortZh: '夜迷辨阱',
        demeanorZh: '歪头眨眼，蓬松绒羽轻贴手背'
      },
      moss_box_turtle: {
        shortMoodZh: '探首沾露',
        specialtyShortZh: '涉水伴游',
        demeanorZh: '慢探小脑瓜，苔甲沾着微凉晨露'
      },
      masked_ferret: {
        shortMoodZh: '探袋轻嗅',
        specialtyShortZh: '钻缝拾钥',
        demeanorZh: '从侧袋探出脑袋好奇轻嗅指尖'
      },
      harbor_otter: {
        shortMoodZh: '捧贝晃尾',
        specialtyShortZh: '潜海捉鱼',
        demeanorZh: '仰肚捧着光滑海贝朝你晃尾巴'
      },
      mini_walking_shroom: {
        shortMoodZh: '摇伞散香',
        specialtyShortZh: '舒缓孢子',
        demeanorZh: '圆润菌伞轻晃，抖落清凉孢子'
      }
    };

    let activeCompanionSlotsUsed = 0;
    const pets = listRaw.map((p) => {
      const spId = p.speciesId || p.id || 'pastoral_hound';
      const spCat = PET_SPECIES_BY_ID?.[spId] || PET_SPECIES_CATALOG.find((x) => x.id === spId) || {};
      const customMeta = anthropomorphicBySpecies[spId] || anthropomorphicBySpecies.pastoral_hound;
      const guardingPremises = Boolean(p.leasedPremisesId);
      const onShipBow = Boolean(p.onShipBow || p.isOnShipBow);
      let inActiveTrio = false;
      if (!guardingPremises && activeCompanionSlotsUsed < MAX_ACTIVE_COMPANION_PETS_3) {
        inActiveTrio = true;
        activeCompanionSlotsUsed++;
      }
      const rawDemeanor = p.anthropomorphicDemeanorZh || customMeta.demeanorZh || p.liveCueZh || p.rapportPostureDescZh;
      return {
        petId: p.petInstanceId || p.petId || spId,
        speciesId: spId,
        speciesNameZh: redactAffinityLeakageZh(p.speciesNameZh || spCat.nameZh || '随行旅伴'),
        nicknameZh: redactAffinityLeakageZh(p.nicknameZh || p.speciesNameZh || spCat.nameZh || '小家伙'),
        shortMoodZh: redactAffinityLeakageZh(customMeta.shortMoodZh || '亲昵相伴'),
        coatNameZh: redactAffinityLeakageZh(p.coatNameZh || '原生毛色'),
        specialtyTagZh: redactAffinityLeakageZh(customMeta.specialtyShortZh || p.fieldSkillNameZh || spCat.fieldSkillNameZh || '旅途伴游'),
        guardingPremises,
        onShipBow,
        inActiveTrio,
        demeanorZh: cardCopy24Zh(rawDemeanor)
      };
    });

    return { dir, pets, activeTrioCount: activeCompanionSlotsUsed };
  }

  _buildCompanionPetsInnerHtml(pv) {
    const trioSummaryHtml = `
      <div class="v19-slim-card" data-hook="companionPetsTrioStrip" style="margin-bottom:10px;">
        <div class="v19-slim-card-main">
          <span class="v19-voxel-badge-box">${voxImg('pet_hound_dog', 36)}</span>
          <span class="v19-voxel-badge-box">${voxImg('pet_tabby_cat', 36)}</span>
          <span class="v19-voxel-badge-box">${voxImg('pet_crimson_fox', 36)}</span>
          <div>
            <div class="v19-slim-title-row">
              <strong>三伴萌宠同行编队</strong>
              <span class="v19-progress-tag">最多三伴随行登船</span>
            </div>
            <p class="v19-slim-digest">${esc(cardCopy24Zh('三伴可同步随行寻宝、登船首眺海或看家'))}</p>
          </div>
        </div>
      </div>
    `;

    const cardsHtml = pv.pets
      .map(
        (pet) => `
        <article class="v19-clean-panel-card" data-companion-pet-card="${esc(pet.petId)}">
          <div style="display:flex;align-items:flex-start;gap:12px;">
            <span class="v19-voxel-badge-box">${voxImg(pet.speciesId, 64, 'v19-pet-voxel-avatar')}</span>
            <div style="flex:1;min-width:0;">
              <div class="v19-slim-title-row">
                <strong>${esc(pet.nicknameZh)}（${esc(pet.speciesNameZh)}）</strong>
                <span class="v19-progress-tag">${esc(pet.shortMoodZh)}</span>
                <span class="v19-progress-tag">${pet.onShipBow ? '船首眺望' : pet.guardingPremises ? '看守租屋' : pet.inActiveTrio ? '三伴随行' : '营地憩息'}</span>
              </div>
              <div class="v13-clean-meta-pills" style="margin:4px 0 6px;">
                <span class="v13-clean-stat-chip">${esc(pet.coatNameZh)}</span>
                <span class="v13-clean-stat-chip">${esc(pet.specialtyTagZh)}</span>
              </div>
              <p class="v19-slim-digest">${esc(pet.demeanorZh)}</p>
            </div>
          </div>

          <footer style="display:flex;flex-wrap:wrap;gap:8px;padding-top:10px;border-top:1px solid rgba(190,148,80,0.24);">
            <button
              type="button"
              class="crpg-brass-btn ${!pet.guardingPremises ? 'v10-gilded-turnin-btn' : ''} v10-xs-btn"
              data-pet-action="follow-party"
              data-pet-id="${esc(pet.petId)}"
            >
              <span>随行三伴</span>
            </button>
            <button
              type="button"
              class="crpg-brass-btn ${pet.guardingPremises ? 'v10-gilded-turnin-btn' : ''} v10-xs-btn"
              data-pet-action="guard-premises"
              data-pet-id="${esc(pet.petId)}"
            >
              <span>看守租屋</span>
            </button>
            <button
              type="button"
              class="crpg-brass-btn btn-crimson v10-xs-btn"
              data-pet-action="feed-and-stroke"
              data-pet-id="${esc(pet.petId)}"
            >
              ${voxImg('item_pet_taming_jerky', 16)}
              <span>投喂轻抚</span>
            </button>
          </footer>
        </article>
      `
      )
      .join('');

    return `
      ${this._companionPetsFeedbackMsg ? `<div class="v10-trade-feedback-strip" style="margin-bottom:10px;">${esc(this._companionPetsFeedbackMsg)}</div>` : ''}
      ${trioSummaryHtml}
      <div class="v19-companion-pets-grid">${cardsHtml}</div>
    `;
  }

  renderCompanionPetsPanel(overrideState = null) {
    if (overrideState && typeof overrideState === 'object') {
      this._companionPetsData = { ...this._companionPetsData, ...overrideState };
    }
    const pv = this._normalizeCompanionPetsView(this._companionPetsData);
    const html = `
      <div class="v10-modal-panel v19-companion-pets-panel v12-diegetic-shell v12-leather-tome-modal" role="dialog" aria-label="随行宠物手札面板">
        <header class="v10-modal-header v12-oak-crossbeam-header">
          <div class="v10-guild-title-cluster">
            <span class="v12-crest-brass-bezel">${voxImg('pet_hound_dog', 40)}</span>
            <div>
              <h2 class="v12-engraved-main-title">三伴萌宠与看家生灵录</h2>
            </div>
          </div>
          <div class="v10-header-right-actions">
            ${renderCrpgCloseMedallionBtnHtml('data-pet-action="close"', '合上萌宠录')}
          </div>
        </header>

        <div class="v10-modal-body v12-walnut-scroll">
          ${this._buildCompanionPetsInnerHtml(pv)}
        </div>
      </div>
    `;

    if (this.dom.companionPetsModal && this._companionPetsModalOpen) {
      this.dom.companionPetsModal.innerHTML = html;
    }
    return html;
  }

  _handlePetActionTrigger(act, petId) {
    const pv = this._normalizeCompanionPetsView(this._companionPetsData);
    const pet = pv.pets.find((p) => p.petId === petId) || pv.pets[0];
    if (!pet) return;

    if (act === 'follow-party') {
      pv.dir?.recallPetFromLeasedPremises?.(pet.petId);
      this._cb(this._companionPetsCallbacks, 'onPetFollowParty')?.(pet.petId);
      this._companionPetsFeedbackMsg = redactAffinityLeakageZh(`${pet.nicknameZh}欢快地抖了抖毛发，紧跟在你身侧一道出游。`);
    } else if (act === 'guard-premises') {
      const targetPremId = this._premisesData?.premisesId || LEASABLE_PREMISES_LIST[0]?.id || 'valley_corner_shop';
      pv.dir?.assignPetToLeasedPremises?.(pet.petId, targetPremId);
      this._cb(this._companionPetsCallbacks, 'onPetGuardPremises')?.(pet.petId, targetPremId);
      this._companionPetsFeedbackMsg = redactAffinityLeakageZh(`${pet.nicknameZh}乖巧趴在租屋软垫旁，替你看家护粮并招徕熟客。`);
    } else if (act === 'feed-and-stroke') {
      pv.dir?.interactAffectionatelyWithAdoptedPet?.(pet.petId, { foodId: PET_FOOD_ITEMS_CATALOG?.[0]?.id });
      this._cb(this._companionPetsCallbacks, 'onPetFeedAndStroke')?.(pet.petId);
      this._companionPetsFeedbackMsg = redactAffinityLeakageZh(`你蹲下喂食并轻抚${pet.nicknameZh}，它亲昵地蹭着你的掌心不愿离开。`);
    }
    if (this._companionPetsModalOpen) this.renderCompanionPetsPanel();
    if (this._encounterModalOpen && this._encounterTab === 'companion_pets') this.renderEncounterModal();
  }

  _onCompanionPetsModalClick(e) {
    if (e.target === this.dom.companionPetsModal) {
      this.closeCompanionPetsModal();
      return;
    }
    const actBtn = e.target.closest('[data-pet-action]');
    if (!actBtn) return;
    const act = actBtn.getAttribute('data-pet-action');
    if (act === 'close') {
      this.closeCompanionPetsModal();
      return;
    }
    this._handlePetActionTrigger(act, actBtn.getAttribute('data-pet-id') || '');
  }

  /* ==========================================================================
   * 11. 【V19 新增面板三：船坞港务官柜台 & 航行中极简风向罗盘胶囊 HUD】
   * ========================================================================== */

  openHarborDockmasterModal(viewData = {}, callbacks = {}) {
    ensureV12DiegeticStylesInjected();
    ensureV13ExpansionMinimalStyles();
    this._ensureV19DynamicContainers();
    this._closeSiblingFullscreenModals('harbor');
    this._harborDockmasterData = viewData || {};
    if (callbacks && Object.keys(callbacks).length > 0) {
      this._harborDockmasterCallbacks = { ...this._harborDockmasterCallbacks, ...callbacks };
    }
    this._harborDockmasterModalOpen = true;
    if (this.dom.harborDockmasterModal) {
      this.dom.harborDockmasterModal.classList.remove('is-hidden');
    }
    return this.renderHarborDockmasterModal();
  }

  closeHarborDockmasterModal() {
    this._harborDockmasterModalOpen = false;
    if (this.dom.harborDockmasterModal) {
      this.dom.harborDockmasterModal.classList.add('is-hidden');
    }
    const fn = this._cb(this._harborDockmasterCallbacks, 'onCloseHarborDockmasterModal');
    if (fn) fn();
  }

  toggleHarborDockmasterModal(viewData = {}, callbacks = {}) {
    if (this._harborDockmasterModalOpen) {
      this.closeHarborDockmasterModal();
    } else {
      this.openHarborDockmasterModal(viewData, callbacks);
    }
    return this._harborDockmasterModalOpen;
  }

  isHarborDockmasterModalOpen() {
    return Boolean(this._harborDockmasterModalOpen);
  }

  _isAtHarborWharfWithin5m(raw = {}, harbor = {}) {
    if (raw?.awayFromWharf === true || raw?.isOnSite === false) return false;
    if (Number.isFinite(Number(raw?.distanceToWharfM))) {
      return Number(raw.distanceToWharfM) <= HARBOR_WHARF_OPEN_MAX_M;
    }
    if (raw?.playerWorldPos && harbor?.worldPos && !raw?.isAtWharf) {
      const dist = Math.hypot(
        Number(raw.playerWorldPos.x || 0) - Number(harbor.worldPos.x || 0),
        Number(raw.playerWorldPos.z || 0) - Number(harbor.worldPos.z || 0)
      );
      return dist <= HARBOR_WHARF_OPEN_MAX_M;
    }
    return true;
  }

  renderHarborDockmasterModal(overrideState = null) {
    if (overrideState && typeof overrideState === 'object') {
      this._harborDockmasterData = { ...this._harborDockmasterData, ...overrideState };
      if (overrideState.selectedIslandId) {
        this._selectedOffshoreIslandId = String(overrideState.selectedIslandId);
      }
    }
    const raw = this._harborDockmasterData || {};
    const harborsList = Array.isArray(SIX_COASTAL_HARBOR_WHARVES)
      ? SIX_COASTAL_HARBOR_WHARVES
      : Object.values(SIX_COASTAL_HARBOR_WHARVES || {});
    const harbor =
      harborsList.find((h) => h.id === raw.harborId) ||
      harborsList[0] || {
        id: 'harbor_01_seagull_estuary_port',
        nameZh: '白鸥海湾王家商港码头',
        dockmaster: { nameZh: '老港务官哈罗德', titleZh: '白鸥船坞港务官' }
      };
    const isAtWharf = this._isAtHarborWharfWithin5m(raw, harbor);
    const gold = Math.max(0, Math.round(Number(raw.gold ?? raw.partyGold ?? 680)));
    const ownedIds = new Set(Array.isArray(raw.ownedVesselIds) ? raw.ownedVesselIds : []);

    let bodyHtml = '';
    if (!isAtWharf) {
      bodyHtml = `
        <article class="v19-clean-panel-card" data-harbor-gated-notice="true">
          <div style="display:flex;align-items:center;gap:14px;">
            <span class="v19-voxel-badge-box">${voxImg('ship_harbor_lighthouse', 52)}</span>
            <div>
              <div class="v19-slim-title-row">
                <strong>六大海岸码头栈桥实地限制</strong>
                <span class="v19-progress-tag">栈桥 5.0m 内可开</span>
              </div>
              <p class="v19-slim-digest">${esc(cardCopy24Zh('须走近六大海岸栈桥五米内面见港务官'))}</p>
            </div>
          </div>
        </article>
      `;
    } else {
      const conciseVesselTraits = {
        coastal_wooden_skiff: '灵巧浅水帆舟，钻溶洞抢滩浅礁',
        lateen_merchant_cutter: '斜桅三角纵帆，侧风横切跨港商贸',
        twin_mast_armed_caravel: '双桅首尾楼配弩炮，抗季风狂浪',
        dwarven_steam_paddle_barge: '黑铁装甲蒸汽明轮，无视逆风带'
      };

      const vesselCardsHtml = SEAFARING_VESSELS_CATALOG.map((v) => {
        const isOwned = ownedIds.has(v.id);
        const traitLine = cardCopy24Zh(conciseVesselTraits[v.id] || v.lore);
        return `
          <article class="v19-clean-panel-card" data-harbor-vessel-card="${esc(v.id)}">
            <div style="display:flex;align-items:flex-start;gap:12px;">
              <span class="v19-voxel-badge-box">${voxImg(v.id, 52)}</span>
              <div style="flex:1;min-width:0;">
                <div class="v19-slim-title-row">
                  <strong>${esc(v.nameZh)}</strong>
                  ${isOwned ? `<span class="v19-progress-tag">已置船契</span>` : ''}
                </div>
                <div class="v13-clean-meta-pills tabular-nums" style="margin:4px 0 6px;">
                  <span class="v13-clean-stat-chip">吃水 <strong>${Number(v.draftDepthM).toFixed(2)}m</strong></span>
                  <span class="v13-clean-stat-chip">载重 <strong>${Number(v.cargoCapacityKg)}kg</strong></span>
                  <span class="v13-clean-stat-chip">船壳 <strong>${Number(v.maxHullHp)}</strong></span>
                </div>
                <p class="v19-slim-digest">${esc(traitLine)}</p>
              </div>
            </div>

            <footer style="display:flex;flex-wrap:wrap;gap:8px;padding-top:8px;border-top:1px solid rgba(190,148,80,0.24);">
              ${
                v.canRent
                  ? `<button
                      type="button"
                      class="crpg-brass-btn v10-xs-btn"
                      data-harbor-action="rent-vessel"
                      data-vessel-id="${esc(v.id)}"
                    >
                      ${voxImg('ship_iron_anchor', 16)}
                      <span class="tabular-nums">租船 (${v.rentalPriceGold}GP)</span>
                    </button>`
                  : ''
              }
              <button
                type="button"
                class="crpg-brass-btn ${isOwned ? 'v10-gilded-turnin-btn' : 'btn-crimson'} v10-xs-btn"
                data-harbor-action="${isOwned ? 'cast-off' : 'purchase-vessel'}"
                data-vessel-id="${esc(v.id)}"
              >
                ${voxImg('ship_wooden_helm_wheel', 16)}
                <span class="tabular-nums">${isOwned ? '掌舵起锚出海' : `购船 (${v.purchasePriceGold}GP)`}</span>
              </button>
            </footer>
          </article>
        `;
      }).join('');

      const waterSpec = MARITIME_PROVISIONS_PRICING?.fresh_water_cask || { unitGold: 3 };
      const lemonSpec = MARITIME_PROVISIONS_PRICING?.anti_scurvy_lemon_hardtack || { unitGold: 6 };
      const slipwaySpec = SHIPWRIGHT_HULL_REPAIR_RECIPE_V19 || {
        hpRestoredPerBatch: 55,
        bronzeNailsPerBatch: 2,
        ashTimberLogsPerBatch: 1,
        waterproofPitchPerBatch: 1
      };
      const bowPetSpeciesId = raw.bowPetSpeciesId || 'pastoral_hound';
      const donkeyHoldActive = raw.donkeyCargoTransferred !== false;
      const petBowActive = raw.petBowLookout !== false;

      const islandsList = Array.isArray(OFFSHORE_ISLANDS_AND_REEFS) ? OFFSHORE_ISLANDS_AND_REEFS : [];
      const islandsChipsHtml = islandsList
        .map((isl, idx) => {
          const isTarget = isl.id === this._selectedOffshoreIslandId;
          const bearingDeg = ((idx * 42 + 110) % 360);
          return `
            <button
              type="button"
              class="v17-bloc-filter-btn ${isTarget ? 'is-active' : ''}"
              data-harbor-action="plot-island-course"
              data-island-id="${esc(isl.id)}"
              title="航向 ${bearingDeg}°"
            >
              ${voxImg(isl.id, 16)}
              <span>${esc(concisePlaceTitle(isl.nameZh, 9))} (${bearingDeg}°)</span>
            </button>
          `;
        })
        .join('');

      bodyHtml = `
        <div class="v19-slim-card" data-hook="harborSlipwayAndEmbarkBadges" style="margin-bottom:10px;">
          <div class="v19-slim-card-main">
            <span class="v19-voxel-badge-box">${voxImg('tool_blacksmith_tongs_hammer', 40)}</span>
            <div>
              <div class="v19-slim-title-row">
                <strong>船坞滑道修船与登船转舱</strong>
                ${donkeyHoldActive ? `<span class="v19-progress-tag" data-hook="donkeyCargoHoldBadge">${voxImg('furn_wooden_crate_cargo', 15)}<span>灰耳驮驴+90kg货箱转入底舱</span></span>` : ''}
                ${petBowActive ? `<span class="v19-progress-tag" data-hook="petBowLookoutBadge">${voxImg(bowPetSpeciesId, 15)}<span>萌宠登船首眺望</span></span>` : ''}
              </div>
              <p class="v19-slim-digest">${esc(cardCopy24Zh(`白蜡木×${slipwaySpec.ashTimberLogsPerBatch} 松脂沥青×${slipwaySpec.waterproofPitchPerBatch} 青铜船钉×${slipwaySpec.bronzeNailsPerBatch}`))}</p>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button type="button" class="crpg-brass-btn v10-gilded-turnin-btn v10-xs-btn" data-harbor-action="slipway-bronze-repair">
              ${voxImg('tool_blacksmith_tongs_hammer', 16)}
              <span>滑道青铜钉修船 (+${slipwaySpec.hpRestoredPerBatch}船壳)</span>
            </button>
            <button type="button" class="crpg-brass-btn btn-crimson v10-xs-btn" data-harbor-action="resupply-water-lemon">
              ${voxImg('ing_golden_sun_apple', 16)}
              <span class="tabular-nums">淡水柠檬补给 (${waterSpec.unitGold + lemonSpec.unitGold}GP)</span>
            </button>
          </div>
        </div>

        <div class="v19-slim-card" data-hook="harborEightIslandsCourseBar" style="margin-bottom:10px;flex-direction:column;align-items:stretch;">
          <div class="v19-slim-title-row" style="margin-bottom:6px;">
            ${voxImg('tool_nautical_sextant', 20)}
            <strong>八大外海岛屿航向罗盘</strong>
            <span class="v19-progress-tag">选定目标岛屿定标起航</span>
          </div>
          <div class="v17-bloc-btn-group" role="list" aria-label="8座外海岛屿航向选择">
            ${islandsChipsHtml}
          </div>
        </div>

        <div class="v19-harbor-vessels-grid">${vesselCardsHtml}</div>
      `;
    }

    const html = `
      <div class="v10-modal-panel v19-harbor-dockmaster-panel v12-diegetic-shell v12-leather-tome-modal" role="dialog" aria-label="船坞港务官柜台面板">
        <header class="v10-modal-header v12-oak-crossbeam-header">
          <div class="v10-guild-title-cluster">
            <span class="v12-crest-brass-bezel">${voxImg('ship_harbor_lighthouse', 40)}</span>
            <div>
              <h2 class="v12-engraved-main-title">${esc(harbor.nameZh)} — ${esc(harbor.dockmaster?.nameZh || '船坞港务官')}</h2>
            </div>
          </div>
          <div class="v10-header-right-actions">
            <span class="v12-coffer-plaque">${voxImg('item_gold_coin_pouch', 18)}<strong class="tabular-nums">${gold} GP</strong></span>
            ${renderCrpgCloseMedallionBtnHtml('data-harbor-action="close"', '离开港务柜台')}
          </div>
        </header>

        ${this._harborFeedbackMsg ? `<div class="v10-trade-feedback-strip">${esc(this._harborFeedbackMsg)}</div>` : ''}

        <div class="v10-modal-body v12-walnut-scroll">
          ${bodyHtml}
        </div>
      </div>
    `;

    if (this.dom.harborDockmasterModal && this._harborDockmasterModalOpen) {
      this.dom.harborDockmasterModal.innerHTML = html;
    }
    return html;
  }

  _onHarborDockmasterModalClick(e) {
    if (e.target === this.dom.harborDockmasterModal) {
      this.closeHarborDockmasterModal();
      return;
    }
    const actBtn = e.target.closest('[data-harbor-action]');
    if (!actBtn) return;
    const act = actBtn.getAttribute('data-harbor-action');
    if (act === 'close') {
      this.closeHarborDockmasterModal();
      return;
    }
    const raw = this._harborDockmasterData || {};
    const harborsList = Array.isArray(SIX_COASTAL_HARBOR_WHARVES)
      ? SIX_COASTAL_HARBOR_WHARVES
      : Object.values(SIX_COASTAL_HARBOR_WHARVES || {});
    const harbor = harborsList.find((h) => h.id === raw.harborId) || harborsList[0] || {};
    if (!this._isAtHarborWharfWithin5m(raw, harbor)) return;

    const vesselId = actBtn.getAttribute('data-vessel-id') || 'coastal_wooden_skiff';
    const vSpec = SEAFARING_VESSELS_BY_ID?.[vesselId] || SEAFARING_VESSELS_CATALOG.find((v) => v.id === vesselId);

    if (act === 'plot-island-course') {
      const islId = actBtn.getAttribute('data-island-id') || '';
      const isl = (OFFSHORE_ISLANDS_AND_REEFS || []).find((x) => x.id === islId);
      if (isl) {
        this._selectedOffshoreIslandId = isl.id;
        this._harborDockmasterData = { ...this._harborDockmasterData, selectedIslandId: isl.id };
        this._cb(this._harborDockmasterCallbacks, 'onPlotIslandCourse')?.(isl.id, isl);
        this._harborFeedbackMsg = `海图已锁定「${isl.nameZh}」航向`;
        this.renderHarborDockmasterModal();
      }
      return;
    }
    if (act === 'rent-vessel') {
      this._cb(this._harborDockmasterCallbacks, 'onRentVessel')?.(vesselId);
      this._harborFeedbackMsg = `已租妥「${vSpec?.nameZh || vesselId}」，驮驴货箱已转入底舱`;
      this._notify(this._harborFeedbackMsg);
      this.renderHarborDockmasterModal();
      return;
    }
    if (act === 'purchase-vessel') {
      this._cb(this._harborDockmasterCallbacks, 'onPurchaseVessel')?.(vesselId);
      const prevOwned = Array.isArray(this._harborDockmasterData?.ownedVesselIds)
        ? this._harborDockmasterData.ownedVesselIds
        : [];
      this._harborDockmasterData = {
        ...this._harborDockmasterData,
        ownedVesselIds: Array.from(new Set([...prevOwned, vesselId]))
      };
      this._harborFeedbackMsg = `已签署「${vSpec?.nameZh || vesselId}」永久船契`;
      this._notify(this._harborFeedbackMsg);
      this.renderHarborDockmasterModal();
      return;
    }
    if (act === 'cast-off') {
      this.closeHarborDockmasterModal();
      this._cb(this._harborDockmasterCallbacks, 'onCastOff')?.(vesselId, this._selectedOffshoreIslandId);
      this.updateActiveSeafaringCompassHud({ active: true, vesselId, targetIslandId: this._selectedOffshoreIslandId });
      return;
    }
    if (act === 'slipway-bronze-repair' || act === 'repair-hull') {
      try {
        const targetMaritimeDir = raw.maritimeDirector || this._previewMaritimeDirector;
        const liveHarbor = targetMaritimeDir?.harborById?.get?.(harbor.id) || harbor;
        const slipPos =
          raw.playerWorldPos ||
          liveHarbor?.slipwayRepairWorldPos ||
          liveHarbor?.berthGunwaleWorldPos ||
          { x: Number(harbor.x || 320), y: Number(harbor.y || 2.2), z: Number(harbor.z || 746) };
        repairVesselHullAtHarborSlipway(targetMaritimeDir, {
          harborId: harbor.id,
          vesselId,
          playerPos: slipPos,
          inventory: {
            white_ash_shipwright_timber_log: 2,
            waterproof_pine_resin_pitch: 2,
            hardware_bronze_ship_nails: 4
          }
        });
      } catch {}
      this._cb(this._harborDockmasterCallbacks, 'onSlipwayHullRepair')?.(vesselId);
      this._cb(this._harborDockmasterCallbacks, 'onRepairHull')?.();
      this._harborFeedbackMsg = '已用白蜡木、松脂沥青与青铜船钉在滑道加固船壳';
      this.renderHarborDockmasterModal();
      return;
    }
    if (act === 'resupply-water-lemon') {
      this._cb(this._harborDockmasterCallbacks, 'onResupplyProvisions')?.();
      this._harborFeedbackMsg = '淡水桶与腌柠檬干粮已装满底舱';
      this.renderHarborDockmasterModal();
    }
  }

  renderActiveSeafaringCompassHud(telemetryOrOptions = null) {
    if (telemetryOrOptions && typeof telemetryOrOptions === 'object') {
      this._seafaringCompassData = { ...this._seafaringCompassData, ...telemetryOrOptions };
    }
    const st = this._seafaringCompassData || {};
    const vesselId = st.vesselId || 'lateen_merchant_cutter';
    const vSpec = SEAFARING_VESSELS_BY_ID?.[vesselId] || SEAFARING_VESSELS_CATALOG[1] || {};
    const windDeg = ((Math.round(Number(st.windBearingDeg ?? 135)) % 360) + 360) % 360;
    const shipDeg = ((Math.round(Number(st.headingDeg ?? 140)) % 360) + 360) % 360;
    let diffDeg = Math.abs(windDeg - shipDeg) % 360;
    if (diffDeg > 180) diffDeg = 360 - diffDeg;

    let trimLabelZh = st.trimLabelZh || '';
    let trimCls = '';
    if (!trimLabelZh) {
      if (diffDeg <= 55) {
        trimLabelZh = '顺风满帆';
        trimCls = '';
      } else if (diffDeg <= 125) {
        trimLabelZh = '侧风横切';
        trimCls = 'is-crosswind';
      } else {
        trimLabelZh = vSpec.ignoresDoldrumsAndHeadwind ? '逆风明轮恒速' : '逆风抢风';
        trimCls = 'is-headwind';
      }
    } else if (trimLabelZh.includes('侧风')) {
      trimCls = 'is-crosswind';
    } else if (trimLabelZh.includes('逆风')) {
      trimCls = 'is-headwind';
    }

    const baseKnots = Number(st.speedKnots ?? (Number(st.speedMps ?? vSpec.baseSpeedMps ?? 7.8) * 1.9438));
    const speedKnots = Math.max(0, baseKnots).toFixed(1);
    const maxHull = Math.max(1, Math.round(Number(st.maxHullHp ?? vSpec.maxHullHp ?? 320)));
    const curHull = clamp(Math.round(Number(st.hullHp ?? maxHull)), 0, maxHull);
    const dirs8 = ['北风', '东北风', '东风', '东南风', '南风', '西南风', '西风', '西北风'];
    const windNameZh = st.windDirectionZh || dirs8[Math.round(windDeg / 45) % 8];

    const html = `
      <div class="v19-seafaring-compass-capsule tabular-nums" role="status" aria-label="航海风向与航速罗盘">
        ${voxImg('ship_wooden_helm_wheel', 24)}
        <span class="v19-wind-arrow-disc" title="当前海风向 ${windDeg}°">
          <span style="display:inline-block;transform:rotate(${windDeg}deg);" aria-hidden="true">↑</span>
        </span>
        <span>${esc(windNameZh)}</span>
        <span class="v19-sail-trim-pill ${trimCls}">${esc(trimLabelZh)} ${speedKnots} 节</span>
        <span>船壳耐久 <strong>${curHull}/${maxHull}</strong></span>
        <button
          type="button"
          class="crpg-brass-btn btn-crimson v10-xs-btn"
          data-seafaring-cmd="anchor-or-moor"
        >
          ${voxImg('ship_iron_anchor', 14)}
          <span>[F] 抛锚登岛 / 靠岸</span>
        </button>
      </div>
    `;

    if (this.dom.seafaringCompassHud && this._seafaringCompassVisible) {
      this.dom.seafaringCompassHud.innerHTML = html;
    }
    return html;
  }

  updateActiveSeafaringCompassHud(telemetryOrOptions = null, callbacks = {}) {
    ensureV13ExpansionMinimalStyles();
    this._ensureV19DynamicContainers();
    if (callbacks && Object.keys(callbacks).length > 0) {
      this._seafaringCompassCallbacks = { ...this._seafaringCompassCallbacks, ...callbacks };
    }
    if (!telemetryOrOptions || telemetryOrOptions.active === false) {
      this.hideActiveSeafaringCompassHud();
      return '';
    }
    this._seafaringCompassVisible = true;
    const html = this.renderActiveSeafaringCompassHud(telemetryOrOptions);
    if (this.dom.seafaringCompassHud) {
      this.dom.seafaringCompassHud.classList.remove('is-hidden');
      this.dom.seafaringCompassHud.innerHTML = html;
    }
    return html;
  }

  hideActiveSeafaringCompassHud() {
    this._seafaringCompassVisible = false;
    if (this.dom.seafaringCompassHud) {
      this.dom.seafaringCompassHud.classList.add('is-hidden');
      this.dom.seafaringCompassHud.innerHTML = '';
    }
  }

  _onSeafaringCompassHudClick(e) {
    const btn = e.target.closest('[data-seafaring-cmd]');
    if (!btn) return;
    const cmd = btn.getAttribute('data-seafaring-cmd');
    if (cmd === 'anchor-or-moor') {
      const fn = this._cb(this._seafaringCompassCallbacks, 'onAnchorOrMoor');
      if (fn) fn();
    }
  }

  /* ==========================================================================
   * 12. 【V19 R5-07 新增面板四：低密度吟游诗人三八度自由弹奏条与 36 曲点唱 HUD】
   * ========================================================================== */

  openBardicInstrumentPlaybarHud(viewData = {}, callbacks = {}) {
    ensureV12DiegeticStylesInjected();
    ensureV13ExpansionMinimalStyles();
    this._ensureV19DynamicContainers();
    if (viewData && typeof viewData === 'object') {
      this._bardicPlaybarData = { ...this._bardicPlaybarData, ...viewData };
      if (viewData.selectedCategory && BARDIC_SONG_CATEGORIES[viewData.selectedCategory]) {
        this._bardicSelectedCategory = viewData.selectedCategory;
      }
      if (typeof viewData.drawerExpanded === 'boolean') {
        this._bardicDrawerExpanded = viewData.drawerExpanded;
      }
      if (viewData.activeSongId && BARDIC_SONGS_BY_ID[viewData.activeSongId]) {
        this._bardicActiveSongId = viewData.activeSongId;
      }
      if (viewData.equippedInstrumentId && MUSICAL_INSTRUMENTS_BY_ID[viewData.equippedInstrumentId]) {
        this._resolveBardicDirector(this._bardicPlaybarData)?.equipInstrument?.('player', viewData.equippedInstrumentId);
      }
    }
    if (callbacks && Object.keys(callbacks).length > 0) {
      this._bardicPlaybarCallbacks = { ...this._bardicPlaybarCallbacks, ...callbacks };
    }
    this._bardicPlaybarOpen = true;
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.removeEventListener('keydown', this._boundBardicWindowKeyDown);
      window.addEventListener('keydown', this._boundBardicWindowKeyDown);
    }
    const html = this.renderBardicInstrumentPlaybarHud();
    if (this.dom.bardicPlaybarHud) {
      this.dom.bardicPlaybarHud.classList.remove('is-hidden');
      this.dom.bardicPlaybarHud.innerHTML = html;
    }
    return html;
  }

  closeBardicInstrumentPlaybarHud() {
    this._bardicPlaybarOpen = false;
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('keydown', this._boundBardicWindowKeyDown);
    }
    if (this.dom.bardicPlaybarHud) {
      this.dom.bardicPlaybarHud.classList.add('is-hidden');
    }
    this._cb(this._bardicPlaybarCallbacks, 'onCloseBardicPlaybar')?.();
  }

  toggleBardicInstrumentPlaybarHud(viewData = {}, callbacks = {}) {
    if (this._bardicPlaybarOpen) {
      this.closeBardicInstrumentPlaybarHud();
    } else {
      this.openBardicInstrumentPlaybarHud(viewData, callbacks);
    }
    return this._bardicPlaybarOpen;
  }

  isBardicInstrumentPlaybarOpen() {
    return Boolean(this._bardicPlaybarOpen);
  }

  _resolveBardicDirector(raw = {}) {
    if (typeof raw?.playFreeNote === 'function') return raw;
    if (typeof raw?.bardicDirector?.playFreeNote === 'function') return raw.bardicDirector;
    return this._previewBardicDirector;
  }

  _forwardBardPacketToCoopSession(packet) {
    if (!packet) return null;
    this._cb(this._bardicPlaybarCallbacks, 'onCoopEnsembleNoteSync')?.(packet);
    const sess = this._coopSessionBundle?.session;
    if (sess && sess.joinedRoom) {
      const midiNote = Array.isArray(packet.midiNotes) && packet.midiNotes.length > 0 ? packet.midiNotes[0] : 60;
      return sess.submitCommand(NETCODE_COMMAND_TYPES.BARD_ENSEMBLE_NOTE_EVENT, {
        ensembleId: 'tavern_hearth_jam',
        instrumentId: packet.instrumentId || 'oak_lute',
        midiNote,
        velocity: Number(packet.velocity ?? 0.85),
        quantizedBeatTick: Number(sess.logicalTick || 0)
      });
    }
    return null;
  }

  _normalizeBardicPlaybarView(raw = {}) {
    const dir = this._resolveBardicDirector(raw);
    const ownedSet =
      Array.isArray(raw?.ownedInstrumentIds) && raw.ownedInstrumentIds.length > 0
        ? new Set(raw.ownedInstrumentIds)
        : dir?.ownedInstrumentIds instanceof Set && dir.ownedInstrumentIds.size > 0
          ? dir.ownedInstrumentIds
          : new Set(MUSICAL_INSTRUMENTS_12_CATALOG.map((i) => i.id));

    const ownedInstruments = MUSICAL_INSTRUMENTS_12_CATALOG.filter((i) => ownedSet.has(i.id));
    const displayInstruments = ownedInstruments.length > 0 ? ownedInstruments : MUSICAL_INSTRUMENTS_12_CATALOG;

    const equippedIdRaw =
      raw?.equippedInstrumentId ||
      dir?.equippedByActorId?.get?.('player')?.instrumentId ||
      displayInstruments[0]?.id ||
      'oak_lute';
    const equippedInstrument =
      MUSICAL_INSTRUMENTS_BY_ID[equippedIdRaw] || displayInstruments[0] || MUSICAL_INSTRUMENTS_12_CATALOG[0];

    const categoryId = BARDIC_SONG_CATEGORIES[raw?.selectedCategory || this._bardicSelectedCategory]
      ? raw?.selectedCategory || this._bardicSelectedCategory
      : 'tavern_folk_joy';
    const categorySongs = BARDIC_SONGS_36_REPERTOIRE.filter((s) => s.category === categoryId);
    const pageSize = 3;
    const totalSongPages = Math.max(1, Math.ceil(categorySongs.length / pageSize));
    const songPageIndex = ((Number(this._bardicSongPageIndex || 0) % totalSongPages) + totalSongPages) % totalSongPages;
    const visibleSongs = categorySongs.slice(songPageIndex * pageSize, (songPageIndex + 1) * pageSize);

    const activeSession = dir?.activeSessionsByActorId?.get?.('player') || null;
    const activeSongId =
      raw?.activeSongId ||
      activeSession?.song?.id ||
      this._bardicActiveSongId ||
      '';
    const activeSong = activeSongId ? BARDIC_SONGS_BY_ID[activeSongId] || null : null;

    const listenerCount = Math.max(
      0,
      Math.floor(
        Number(
          raw?.listenerCount ??
            raw?.nearbyListenersCount ??
            (activeSession?.gatheredListenerIds instanceof Set ? activeSession.gatheredListenerIds.size : activeSong ? 3 : 0)
        ) || 0
      )
    );
    const tipSilver = Math.max(0, Math.floor(Number(raw?.tipSilverCoins ?? 0) || 0));
    const tipCopper = Math.max(
      0,
      Math.floor(
        Number(
          raw?.tipCopperCoins ??
            activeSession?.lastTipOutcome?.awardedCoins ??
            activeSession?.tipHatMesh?.userData?.coinCount ??
            0
        ) || 0
      )
    );
    const drawerExpanded =
      typeof raw?.drawerExpanded === 'boolean' ? raw.drawerExpanded : Boolean(this._bardicDrawerExpanded);

    const onShipDeck = Boolean(raw?.onShipDeck ?? raw?.isAboardVessel ?? this._seafaringCompassVisible);
    const isSeaShantySong = Boolean(
      activeSong && (SEA_SHANTY_SONG_IDS_8.includes(activeSong.id) || activeSong.category === 'maritime_sea_shanties')
    );
    const shantyResonance = onShipDeck && activeSong
      ? evaluateBardicSeaShantyDeckResonance({
          actorId: 'player',
          songId: activeSong.id,
          instrumentId: equippedInstrument.id
        })
      : null;
    const showTailwindHelmBadge = Boolean(
      raw?.tailwindHelmBadge === true ||
        (onShipDeck && (isSeaShantySong || shantyResonance?.active || raw?.seaShantyActive))
    );

    const coopNetView = toNetworkStateView(this._coopLobbyData);
    const showQuartetSyncBadge = Boolean(
      raw?.quartetSyncBadge === true ||
        raw?.coopEnsembleActive === true ||
        Number(raw?.ensemblePeerCount || 0) >= 2 ||
        (coopNetView.isConnected && coopNetView.onlineCount >= 2)
    );

    return {
      dir,
      displayInstruments,
      equippedInstrument,
      categoryId,
      categorySongs,
      songPageIndex,
      totalSongPages,
      visibleSongs,
      activeSong,
      listenerCount,
      tipSilver,
      tipCopper,
      drawerExpanded,
      showTailwindHelmBadge,
      showQuartetSyncBadge
    };
  }

  selectBardicInstrument(instrumentId = 'oak_lute') {
    const inst = MUSICAL_INSTRUMENTS_BY_ID[instrumentId];
    if (!inst) return null;
    const dir = this._resolveBardicDirector(this._bardicPlaybarData);
    dir?.ownedInstrumentIds?.add?.(inst.id);
    dir?.equipInstrument?.('player', inst.id);
    this._bardicPlaybarData = { ...this._bardicPlaybarData, equippedInstrumentId: inst.id };
    this._cb(this._bardicPlaybarCallbacks, 'onEquipInstrument')?.(inst.id, inst);
    if (this._bardicPlaybarOpen) this.renderBardicInstrumentPlaybarHud();
    return inst;
  }

  triggerBardicFreeNote(midiNote = 60, keyCode = '') {
    const midi = clamp(Math.round(Number(midiNote) || 60), 21, 108);
    const dir = this._resolveBardicDirector(this._bardicPlaybarData);
    const res = dir?.playFreeNote?.(midi, 0.86, { actorId: 'player' }) || null;
    if (!dir?.onBroadcastEnsemblePacket && res?.broadcastPacket) {
      this._forwardBardPacketToCoopSession(res.broadcastPacket);
    }
    this._bardicLastRippleMidi = midi;
    this._bardicLastRippleKeyCode = String(keyCode || '');
    this._bardicLastRippleChord = '';
    this._cb(this._bardicPlaybarCallbacks, 'onPlayFreeNote')?.(midi, res);
    if (this._bardicPlaybarOpen) this.renderBardicInstrumentPlaybarHud();
    return res;
  }

  triggerBardicChord(chordName = 'I') {
    if (!FREE_PLAY_CHORD_PRESETS[chordName]) return null;
    const dir = this._resolveBardicDirector(this._bardicPlaybarData);
    const res = dir?.playFreeChord?.(chordName, 0.72, { actorId: 'player' }) || null;
    if (!dir?.onBroadcastEnsemblePacket && res?.broadcastPacket) {
      this._forwardBardPacketToCoopSession(res.broadcastPacket);
    }
    this._bardicLastRippleChord = chordName;
    this._bardicLastRippleMidi = null;
    this._cb(this._bardicPlaybarCallbacks, 'onPlayFreeChord')?.(chordName, res);
    if (this._bardicPlaybarOpen) this.renderBardicInstrumentPlaybarHud();
    return res;
  }

  startBardicSongJukebox(songId = 'song_01_millwheel_waltz') {
    const song = BARDIC_SONGS_BY_ID[songId];
    if (!song) return null;
    const bv = this._normalizeBardicPlaybarView(this._bardicPlaybarData);
    const session = bv.dir?.startSongPerformance?.(song.id, {
      actorId: 'player',
      instrumentId: bv.equippedInstrument.id,
      isBusking: true
    });
    this._bardicActiveSongId = song.id;
    this._bardicPlaybarData = { ...this._bardicPlaybarData, activeSongId: song.id };
    this._cb(this._bardicPlaybarCallbacks, 'onStartSongPerformance')?.(song.id, song, session);
    if (this._bardicPlaybarOpen) this.renderBardicInstrumentPlaybarHud();
    return session;
  }

  stopBardicSongJukebox() {
    const dir = this._resolveBardicDirector(this._bardicPlaybarData);
    const stopped = dir?.stopPerformance?.('player') || null;
    this._bardicActiveSongId = '';
    if (this._bardicPlaybarData && typeof this._bardicPlaybarData === 'object') {
      this._bardicPlaybarData = { ...this._bardicPlaybarData, activeSongId: '' };
    }
    this._cb(this._bardicPlaybarCallbacks, 'onStopSongPerformance')?.(stopped);
    if (this._bardicPlaybarOpen) this.renderBardicInstrumentPlaybarHud();
    return stopped;
  }

  handleBardicPlaybarKeyDown(e) {
    if (!this._bardicPlaybarOpen || !e) return false;
    const tag = String(e.target?.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return false;
    const code = String(e.code || '');
    const keySpec = BARDIC_THREE_OCTAVE_UI_KEYS_21.find((k) => k.code === code);
    if (keySpec) {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      this.triggerBardicFreeNote(keySpec.midi, keySpec.code);
      return true;
    }
    const chordDigits = { Digit1: 'I', Digit2: 'ii', Digit3: 'iii', Digit4: 'IV', Digit5: 'V', Digit6: 'vi' };
    if (chordDigits[code]) {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      this.triggerBardicChord(chordDigits[code]);
      return true;
    }
    return false;
  }

  renderBardicInstrumentPlaybarHud(overrideState = null) {
    if (overrideState && typeof overrideState === 'object') {
      this._bardicPlaybarData = { ...this._bardicPlaybarData, ...overrideState };
      if (overrideState.selectedCategory && BARDIC_SONG_CATEGORIES[overrideState.selectedCategory]) {
        this._bardicSelectedCategory = overrideState.selectedCategory;
      }
      if (typeof overrideState.drawerExpanded === 'boolean') {
        this._bardicDrawerExpanded = overrideState.drawerExpanded;
      }
      if (overrideState.activeSongId !== undefined) {
        this._bardicActiveSongId = String(overrideState.activeSongId || '');
      }
    }
    const bv = this._normalizeBardicPlaybarView(this._bardicPlaybarData);

    const statusCornerBadgesHtml = `
      ${bv.showTailwindHelmBadge ? `<span class="v19-progress-tag" data-hook="bardicDeckTailwindBadge">${voxImg('ship_wooden_helm_wheel', 15)}<span>顺风稳舵</span></span>` : ''}
      ${bv.showQuartetSyncBadge ? `<span class="v19-progress-tag" data-hook="bardicQuartetSyncBadge">${voxImg('hud_party_banner', 15)}<span>四重奏同步</span></span>` : ''}
    `;

    const lyricStripHtml = bv.activeSong
      ? `
        <div class="v19-bardic-lyric-strip tabular-nums" data-hook="bardicFloatingLyricStrip">
          ${voxImg(bv.equippedInstrument.id, 22)}
          <strong>${esc(stripBookQuotes(bv.activeSong.titleZh))}</strong>
          <span class="v19-bardic-lyric-line" data-bardic-lyric-line="true">${esc(cardCopy24Zh(bv.activeSong.lyricsZh))}</span>
          ${statusCornerBadgesHtml}
          <span class="v19-progress-tag">驻足 ${bv.listenerCount} 人</span>
          <span class="v19-progress-tag" data-hook="bardicTipHatBadge">
            ${voxImg('bard_tip_hat', 18)}
            ${voxImg('tip_copper_silver_coins', 18)}
            <span>${bv.tipSilver > 0 ? `${bv.tipSilver}银 ${bv.tipCopper}铜` : `${bv.tipCopper} 铜币`}</span>
          </span>
          <button type="button" class="crpg-brass-btn v10-xs-btn" data-bard-action="stop-song"><span>停奏</span></button>
        </div>
      `
      : '';

    const instButtonsHtml = bv.displayInstruments
      .map((inst) => {
        const isCur = inst.id === bv.equippedInstrument.id;
        const shortZh = INSTRUMENT_SHORT_LABEL_ZH[inst.id] || capCharsZh(inst.titleZh || inst.name, 5);
        return `
          <button
            type="button"
            class="v19-bardic-inst-btn ${isCur ? 'is-active' : ''}"
            data-bard-action="select-instrument"
            data-instrument-id="${esc(inst.id)}"
            title="${esc(inst.titleZh || inst.name)}"
          >
            ${voxImg(inst.id, 32)}
            <span>${esc(shortZh)}</span>
          </button>
        `;
      })
      .join('');

    const renderOctaveRow = (octaveKey, labelZh) => {
      const keys = BARDIC_THREE_OCTAVE_UI_KEYS_21.filter((k) => k.octave === octaveKey);
      return `
        <div class="v19-bardic-octave-row" data-octave-row="${octaveKey}">
          <span class="v19-octave-tag">${esc(labelZh)}</span>
          ${keys
            .map((k) => {
              const rippling = this._bardicLastRippleMidi === k.midi;
              return `
                <button
                  type="button"
                  class="v19-scale-key-btn tabular-nums ${rippling ? 'is-rippling' : ''}"
                  data-bard-action="play-note"
                  data-bard-note-midi="${k.midi}"
                  data-bard-key-code="${k.code}"
                  title="${k.note} [${k.keyLabel}]"
                >
                  <strong>${esc(k.degreeLabel)}</strong>
                  <small>[${esc(k.keyLabel)}]</small>
                </button>
              `;
            })
            .join('')}
        </div>
      `;
    };

    const chordOrder = ['I', 'ii', 'iii', 'IV', 'V', 'vi'];
    const chordBtnsHtml = chordOrder
      .map(
        (ch) => `
          <button
            type="button"
            class="v19-chord-pick-btn ${this._bardicLastRippleChord === ch ? 'is-rippling' : ''}"
            data-bard-action="play-chord"
            data-bard-chord="${esc(ch)}"
          >
            <span>${esc(ch)}</span>
          </button>
        `
      )
      .join('');

    const catChipsHtml = BARDIC_SONG_FILTER_CHIPS_4.map(
      (cat) => `
        <button
          type="button"
          class="v19-bardic-cat-chip ${bv.categoryId === cat.id ? 'is-active' : ''}"
          data-bard-action="filter-song-cat"
          data-song-cat="${esc(cat.id)}"
        >
          ${voxImg(cat.iconKey, 15)}
          <span>${esc(cat.chipZh)}</span>
        </button>
      `
    ).join('');

    const songPillsHtml = bv.drawerExpanded
      ? `
        <div class="v19-bardic-song-pills" role="list" aria-label="吟游曲谱点唱单">
          ${bv.visibleSongs
            .map((s) => {
              const playing = bv.activeSong?.id === s.id;
              const fullTitleZh = stripBookQuotes(s.titleZh);
              return `
                <button
                  type="button"
                  class="v19-bardic-song-pill ${playing ? 'is-playing' : ''}"
                  data-bard-action="play-song"
                  data-song-id="${esc(s.id)}"
                  title="${esc(fullTitleZh)}"
                >
                  <span>${esc(capCharsZh(fullTitleZh, 6))}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      `
      : '';

    const html = `
      ${lyricStripHtml}
      <div class="v19-bardic-playbar-shell" role="region" aria-label="吟游诗人三八度自由弹奏条与36曲点唱匣">
        <div class="v19-bardic-inst-strip" aria-label="12种随身乐器切换栏">
          ${instButtonsHtml}
        </div>

        <div class="v19-bardic-keybed" aria-label="三八度21音阶琴键与和弦拨片">
          ${renderOctaveRow('high', '高 [Q-U]')}
          ${renderOctaveRow('mid', '中 [A-J]')}
          ${renderOctaveRow('low', '低 [Z-M]')}
          <div class="v19-bardic-chord-bar">
            <span class="v19-octave-tag">和弦</span>
            ${chordBtnsHtml}
          </div>
        </div>

        <div class="v19-bardic-jukebox-col" aria-label="36首吟游曲谱点唱抽屉">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;flex-wrap:nowrap;min-width:0;">
            <div style="display:flex;align-items:center;gap:4px;min-width:0;">
              <button
                type="button"
                class="crpg-brass-btn v10-xs-btn"
                data-bard-action="toggle-song-drawer"
              >
                ${voxImg('wpn_lute_instrument', 15)}
                <span>曲谱 (${BARDIC_SONGS_36_REPERTOIRE.length})</span>
              </button>
              ${
                bv.drawerExpanded && bv.totalSongPages > 1
                  ? `<button
                      type="button"
                      class="crpg-brass-btn v10-xs-btn tabular-nums"
                      data-bard-action="cycle-song-page"
                      title="翻阅本类其余曲谱"
                    ><span>换曲 ${bv.songPageIndex + 1}/${bv.totalSongPages}</span></button>`
                  : ''
              }
            </div>
            ${!bv.activeSong ? statusCornerBadgesHtml : ''}
            ${renderCrpgCloseMedallionBtnHtml('data-bard-action="close-playbar"', '收起演奏栏')}
          </div>
          <div class="v19-bardic-cat-chips">${catChipsHtml}</div>
          ${songPillsHtml}
        </div>
      </div>
    `;

    if (this.dom.bardicPlaybarHud && this._bardicPlaybarOpen) {
      this.dom.bardicPlaybarHud.innerHTML = html;
    }
    return html;
  }

  _onBardicPlaybarHudClick(e) {
    const btn = e.target.closest('[data-bard-action]');
    if (!btn) return;
    const act = btn.getAttribute('data-bard-action');
    if (act === 'close-playbar') {
      this.closeBardicInstrumentPlaybarHud();
      return;
    }
    if (act === 'select-instrument') {
      this.selectBardicInstrument(btn.getAttribute('data-instrument-id') || 'oak_lute');
      return;
    }
    if (act === 'play-note') {
      const midi = Number(btn.getAttribute('data-bard-note-midi') || 60);
      const code = btn.getAttribute('data-bard-key-code') || '';
      this.triggerBardicFreeNote(midi, code);
      return;
    }
    if (act === 'play-chord') {
      this.triggerBardicChord(btn.getAttribute('data-bard-chord') || 'I');
      return;
    }
    if (act === 'filter-song-cat') {
      const cat = btn.getAttribute('data-song-cat') || 'tavern_folk_joy';
      if (BARDIC_SONG_CATEGORIES[cat]) {
        this._bardicSelectedCategory = cat;
        this._bardicSongPageIndex = 0;
        this._bardicDrawerExpanded = true;
        if (this._bardicPlaybarData && typeof this._bardicPlaybarData === 'object') {
          this._bardicPlaybarData.selectedCategory = cat;
          this._bardicPlaybarData.drawerExpanded = true;
        }
      }
      this.renderBardicInstrumentPlaybarHud();
      return;
    }
    if (act === 'cycle-song-page') {
      const bv = this._normalizeBardicPlaybarView(this._bardicPlaybarData);
      this._bardicSongPageIndex = (bv.songPageIndex + 1) % Math.max(1, bv.totalSongPages);
      this.renderBardicInstrumentPlaybarHud();
      return;
    }
    if (act === 'toggle-song-drawer') {
      this._bardicDrawerExpanded = !this._bardicDrawerExpanded;
      if (this._bardicPlaybarData && typeof this._bardicPlaybarData === 'object') {
        this._bardicPlaybarData.drawerExpanded = this._bardicDrawerExpanded;
      }
      this.renderBardicInstrumentPlaybarHud();
      return;
    }
    if (act === 'play-song') {
      const songId = btn.getAttribute('data-song-id') || '';
      if (songId) this.startBardicSongJukebox(songId);
      return;
    }
    if (act === 'stop-song') {
      this.stopBardicSongJukebox();
    }
  }

  /* ==========================================================================
   * 13. 【V19 R5-07 新增面板五：现代化低密度多人联机同行大厅与船员/乐团分工面板】
   * ========================================================================== */

  openMultiplayerCoopLobbyModal(viewData = {}, callbacks = {}) {
    ensureV12DiegeticStylesInjected();
    ensureV13ExpansionMinimalStyles();
    this._ensureV19DynamicContainers();
    this._closeSiblingFullscreenModals('coop');
    if (viewData && typeof viewData === 'object') {
      this._coopLobbyData = { ...this._coopLobbyData, ...viewData };
      if (viewData.transportMode) this._coopTransportMode = String(viewData.transportMode);
      if (viewData.roomCode || viewData.roomId) {
        this._coopRoomCode = this._sanitizeSixCharRoomCode(viewData.roomCode || viewData.roomId);
      }
    }
    if (callbacks && Object.keys(callbacks).length > 0) {
      this._coopLobbyCallbacks = { ...this._coopLobbyCallbacks, ...callbacks };
    }
    this._multiplayerCoopModalOpen = true;
    const html = this.renderMultiplayerCoopLobbyModal();
    if (this.dom.multiplayerCoopModal) {
      this.dom.multiplayerCoopModal.classList.remove('is-hidden');
      this.dom.multiplayerCoopModal.innerHTML = html;
      this._captureModalEntryFocus('coop', this.dom.multiplayerCoopModal);
    }
    return html;
  }

  closeMultiplayerCoopLobbyModal() {
    this._multiplayerCoopModalOpen = false;
    if (this.dom.multiplayerCoopModal) {
      this.dom.multiplayerCoopModal.classList.add('is-hidden');
    }
    this._restoreModalExitFocus('coop');
    this._cb(this._coopLobbyCallbacks, 'onCloseCoopLobbyModal')?.();
  }

  toggleMultiplayerCoopLobbyModal(viewData = {}, callbacks = {}) {
    if (this._multiplayerCoopModalOpen) {
      this.closeMultiplayerCoopLobbyModal();
    } else {
      this.openMultiplayerCoopLobbyModal(viewData, callbacks);
    }
    return this._multiplayerCoopModalOpen;
  }

  isMultiplayerCoopLobbyModalOpen() {
    return Boolean(this._multiplayerCoopModalOpen);
  }

  _sanitizeSixCharRoomCode(raw = '') {
    const cleaned = String(raw || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 6);
    return cleaned.length === 6 ? cleaned : (cleaned + 'CIND19').slice(0, 6);
  }

  _generateSixCharRoomCode() {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i += 1) {
      code += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return code;
  }

  stopCoopPartyRoom() {
    const prevBundle = this._coopSessionBundle;
    const prevStart = this._coopStartPromise;
    this._coopSessionBundle = null;
    this._coopStartPromise = null;
    if (prevBundle?.session) {
      return Promise.resolve(prevStart)
        .then(() => prevBundle.session.stopSession())
        .catch(() => {});
    }
    return Promise.resolve();
  }

  applyAuthoritativeCoopNetworkState(networkSnapshot = {}) {
    if (!networkSnapshot || typeof networkSnapshot !== 'object') return this._normalizeMultiplayerCoopView(this._coopLobbyData);
    this._coopLobbyData = {
      ...this._coopLobbyData,
      ...networkSnapshot,
      pendingHandshake: networkSnapshot.pendingHandshake ?? false
    };
    if (networkSnapshot.roomCode || networkSnapshot.roomId) {
      this._coopRoomCode = this._sanitizeSixCharRoomCode(networkSnapshot.roomCode || networkSnapshot.roomId);
    }
    const view = this._normalizeMultiplayerCoopView(this._coopLobbyData);
    this._coopFeedbackMsg = view.statusDetailZh;
    if (this._multiplayerCoopModalOpen) {
      this.renderMultiplayerCoopLobbyModal();
    }
    return view;
  }

  createCoopPartyRoom(options = {}) {
    const roomCode = options.roomCode
      ? this._sanitizeSixCharRoomCode(options.roomCode)
      : this._generateSixCharRoomCode();
    const transportMode = COOP_TRANSPORT_MODES_3.some((m) => m.id === (options.transportMode || this._coopTransportMode))
      ? options.transportMode || this._coopTransportMode
      : 'broadcast_local';

    this.stopCoopPartyRoom();
    this._coopRoomCode = roomCode;
    this._coopTransportMode = transportMode;
    this._coopLobbyData = {
      ...this._coopLobbyData,
      roomCode,
      transportMode,
      connectionState: 'SIGNALING',
      connected: false,
      pendingHandshake: true,
      peers: [],
      verifiedPeers: []
    };
    this._coopFeedbackMsg = `正在向信令通道请求创建房间 [${roomCode}]，等待握手确认...`;
    this._cb(this._coopLobbyCallbacks, 'onCreateCoopRoom')?.(roomCode, transportMode);
    if (this._multiplayerCoopModalOpen) {
      this.renderMultiplayerCoopLobbyModal();
    }
    return {
      roomCode,
      transportMode,
      connectionState: 'CONNECTING',
      viewState: 'signaling',
      connected: false
    };
  }

  joinCoopPartyRoom(inputRoomCode = '', options = {}) {
    const cleanedInput = String(inputRoomCode || this._coopJoinInputCode || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 6);
    if (!cleanedInput) {
      this._coopLobbyData = {
        ...this._coopLobbyData,
        connectionState: 'FAILED',
        connected: false,
        errorReasonZh: '请输入有效的6位房间短码后再发起连接。',
        peers: [],
        verifiedPeers: []
      };
      this._coopFeedbackMsg = '请输入有效的6位房间短码后再发起连接。';
      if (this._multiplayerCoopModalOpen) {
        this.renderMultiplayerCoopLobbyModal();
      }
      return { roomCode: '', connected: false, connectionState: 'FAILED', viewState: 'error' };
    }

    const roomCode = this._sanitizeSixCharRoomCode(cleanedInput);
    const transportMode = COOP_TRANSPORT_MODES_3.some((m) => m.id === (options.transportMode || this._coopTransportMode))
      ? options.transportMode || this._coopTransportMode
      : 'broadcast_local';

    this.stopCoopPartyRoom();
    this._coopRoomCode = roomCode;
    this._coopJoinInputCode = roomCode;
    this._coopTransportMode = transportMode;
    this._coopLobbyData = {
      ...this._coopLobbyData,
      roomCode,
      transportMode,
      connectionState: 'CONNECTING',
      connected: false,
      pendingHandshake: true,
      peers: [],
      verifiedPeers: []
    };
    this._coopFeedbackMsg = `正在连接同行房间 [${roomCode}]，等待信令与身份握手...`;
    this._cb(this._coopLobbyCallbacks, 'onJoinCoopRoom')?.(roomCode, transportMode);
    if (this._multiplayerCoopModalOpen) {
      this.renderMultiplayerCoopLobbyModal();
    }
    return {
      roomCode,
      transportMode,
      connectionState: 'CONNECTING',
      viewState: 'connecting',
      connected: false
    };
  }

  _normalizeMultiplayerCoopView(raw = {}) {
    const modeId = COOP_TRANSPORT_MODES_3.some((m) => m.id === (raw?.transportMode || this._coopTransportMode))
      ? raw?.transportMode || this._coopTransportMode
      : 'broadcast_local';
    const activeTransport = COOP_TRANSPORT_MODES_3.find((m) => m.id === modeId) || COOP_TRANSPORT_MODES_3[0];
    const netView = toNetworkStateView(raw, { maxPeers: MAX_COOP_PARTY_PEERS });

    const roomCode =
      netView.roomCode !== '--'
        ? netView.roomCode
        : raw?.roomCode || raw?.roomId
          ? this._sanitizeSixCharRoomCode(raw.roomCode || raw.roomId)
          : '--';

    const peers = netView.peers.map((p) => {
      const roleSpec =
        COOP_SYNERGY_ROLES_5.find((r) => r.id === p.synergyRoleId) ||
        COOP_SYNERGY_ROLES_5[0];
      const instId = MUSICAL_INSTRUMENTS_BY_ID[p.instrumentId] ? p.instrumentId : 'oak_lute';
      const instShortZh = INSTRUMENT_SHORT_LABEL_ZH[instId] || '鲁特琴';
      const cardBriefZh = capCharsZh(p.summaryZh || roleSpec.briefZh, 24);
      return {
        peerId: p.peerId,
        nameZh: capCharsZh(p.nameZh, 10),
        pingMs: p.latencyMs,
        pingLabelZh: p.pingLabelZh,
        dyeLabelZh: capCharsZh(p.dyeLabelZh, 8),
        dyeHex: p.dyeHex,
        instrumentId: instId,
        instShortZh,
        roleSpec,
        cardBriefZh
      };
    });

    return {
      modeId,
      activeTransport,
      roomCode,
      canonicalState: netView.canonicalState,
      connectionState: netView.connectionState,
      viewState: netView.viewState,
      connected: netView.isConnected,
      isConnected: netView.isConnected,
      isExperimental: netView.isExperimental,
      onlineCount: netView.onlineCount,
      statusBadgeZh: netView.statusBadgeZh,
      statusDetailZh: netView.statusDetailZh,
      errorReasonZh: netView.errorReasonZh,
      peers
    };
  }

  _buildMultiplayerCoopLobbyInnerHtml(cv) {
    const transportBtnsHtml = COOP_TRANSPORT_MODES_3.map(
      (tr) => `
        <button
          type="button"
          class="v17-bloc-filter-btn ${cv.modeId === tr.id ? 'is-active' : ''}"
          data-coop-transport="${esc(tr.id)}"
        >
          ${voxImg(tr.iconKey, 16)}
          <span>${esc(tr.labelZh)}</span>
        </button>
      `
    ).join('');

    const peerCardsHtml =
      cv.peers.length > 0
        ? cv.peers
            .map(
              (peer) => `
                <article class="v19-coop-peer-card" data-coop-peer-card="${esc(peer.peerId)}">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                    <div style="display:flex;align-items:center;gap:8px;">
                      ${voxImg(peer.roleSpec.iconKey, 32)}
                      <strong>${esc(peer.nameZh)}</strong>
                    </div>
                    <span class="v19-progress-tag tabular-nums">${esc(peer.pingLabelZh)}</span>
                  </div>

                  <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;">
                    <span class="v19-dye-swatch-pill">
                      <span class="v19-dye-dot" style="background:${esc(peer.dyeHex)};"></span>
                      <span>${esc(peer.dyeLabelZh)}</span>
                    </span>
                    <span class="v19-dye-swatch-pill">
                      ${voxImg(peer.instrumentId, 20)}
                      <span>${esc(peer.instShortZh)}</span>
                    </span>
                    <button
                      type="button"
                      class="crpg-brass-btn v10-xs-btn"
                      data-coop-action="cycle-peer-role"
                      data-peer-id="${esc(peer.peerId)}"
                    >
                      <span>${esc(peer.roleSpec.labelZh)}</span>
                    </button>
                  </div>

                  <p class="v19-slim-digest" data-coop-card-body="true">${esc(peer.cardBriefZh)}</p>
                </article>
              `
            )
            .join('')
        : `
            <article class="v19-clean-panel-card" data-coop-empty-state="${esc(cv.viewState)}">
              <div style="display:flex;align-items:center;gap:12px;">
                <span class="v19-voxel-badge-box">${voxImg(cv.activeTransport.iconKey, 44)}</span>
                <div>
                  <div class="v19-slim-title-row">
                    <strong>${esc(cv.statusBadgeZh)}</strong>
                    <span class="v19-progress-tag">Experimental</span>
                  </div>
                  <p class="v19-slim-digest" data-coop-status-detail="true">${esc(cv.statusDetailZh)}</p>
                </div>
              </div>
            </article>
          `;

    const inputRoomValue = this._coopJoinInputCode || (cv.roomCode !== '--' ? cv.roomCode : '');

    const dualRealmStripHtml = `
      <div class="v19-coop-realm-strip w8-realm-status-bar" data-coop-dual-realm="true" role="region" aria-label="双轨世界联机规则">
        <div class="v19-coop-realm-badge w8-realm-chip w8-realm-chip--hub" data-realm-zone="shared_core_hub">
          <svg class="w8-realm-icon" viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true"><path d="M2.5 13.5V6.5L8 2.5L13.5 6.5V13.5M6 13.5V9.5H10V13.5" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" /></svg>
          <span class="v19-coop-realm-copy">
            <strong class="v19-coop-realm-title">共享核心区·强制联机可见</strong>
            <small class="v19-coop-realm-note">四城一港公共大厅，自然相逢与组队</small>
          </span>
        </div>
        <div class="v19-coop-realm-badge w8-realm-chip w8-realm-chip--wild" data-realm-zone="private_outer_world">
          <svg class="w8-realm-icon" viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true"><path d="M8 2L13 4.2V8.2C13 11.2 10.9 13.1 8 14C5.1 13.1 3 11.2 3 8.2V4.2L8 2Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" /><circle cx="8" cy="8" r="1.6" fill="currentColor" /></svg>
          <span class="v19-coop-realm-copy">
            <strong class="v19-coop-realm-title">个人野外·仅己可见 / 邀友可入</strong>
            <small class="v19-coop-realm-note">经组队/好友许可方可进入他人随机世界</small>
          </span>
        </div>
      </div>
    `;

    return `
      ${dualRealmStripHtml}

      <div class="v19-coop-status-strip" data-coop-connection-state="${esc(cv.canonicalState)}" data-coop-view-state="${esc(cv.viewState)}">
        <div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;">
          ${voxImg(cv.activeTransport.iconKey, 28)}
          <span class="v19-progress-tag" data-coop-status-badge="true">${esc(cv.statusBadgeZh)}</span>
          <span class="v19-progress-tag">协议 ${esc(NETCODE_PROTOCOL_VERSION)}</span>
          <span class="v19-progress-tag tabular-nums">房号 <strong>${esc(cv.roomCode)}</strong></span>
          <span class="v19-progress-tag tabular-nums">同行 ${cv.onlineCount}/${MAX_COOP_PARTY_PEERS}</span>
        </div>

        <div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;">
          <button
            type="button"
            class="crpg-brass-btn v10-gilded-turnin-btn v10-xs-btn"
            data-coop-action="create-room"
          >
            ${voxImg('coop_lobby_banner', 16)}
            <span>创建同行房间</span>
          </button>
          <input
            type="text"
            maxlength="6"
            class="v19-coop-room-input"
            data-coop-room-input="true"
            value="${esc(inputRoomValue)}"
            aria-label="输入6位短房号"
            placeholder="6位房号"
          />
          <button
            type="button"
            class="crpg-brass-btn btn-crimson v10-xs-btn"
            data-coop-action="join-room"
          >
            ${voxImg('item_ornate_brass_key', 16)}
            <span>输入房号加入</span>
          </button>
        </div>
      </div>

      <div class="v17-bloc-btn-group" role="toolbar" aria-label="联机传输通道一键切换" style="margin-bottom:8px;">
        ${transportBtnsHtml}
      </div>

      <div class="v19-coop-squad-grid" role="list" aria-label="4人同行小队卡片">
        ${peerCardsHtml}
      </div>
    `;
  }

  renderMultiplayerCoopLobbyModal(overrideState = null) {
    if (overrideState && typeof overrideState === 'object') {
      this._coopLobbyData = { ...this._coopLobbyData, ...overrideState };
      if (overrideState.transportMode) this._coopTransportMode = String(overrideState.transportMode);
      if (overrideState.roomCode || overrideState.roomId) {
        this._coopRoomCode = this._sanitizeSixCharRoomCode(overrideState.roomCode || overrideState.roomId);
      }
    }
    const cv = this._normalizeMultiplayerCoopView(this._coopLobbyData);
    const html = `
      <div class="v10-modal-panel v19-coop-lobby-panel v12-diegetic-shell v12-leather-tome-modal" role="dialog" aria-label="多人联机同行大厅面板">
        <header class="v10-modal-header v12-oak-crossbeam-header">
          <div class="v10-guild-title-cluster">
            <span class="v12-crest-brass-bezel">${voxImg('coop_lobby_banner', 40)}</span>
            <div>
              <h2 class="v12-engraved-main-title">联机同行大厅</h2>
            </div>
          </div>
          <div class="v10-header-right-actions">
            ${renderCrpgCloseMedallionBtnHtml('data-coop-action="close"', '关闭联机同行大厅')}
          </div>
        </header>

        ${this._coopFeedbackMsg ? `<div class="v10-trade-feedback-strip">${esc(this._coopFeedbackMsg)}</div>` : ''}

        <div class="v10-modal-body v12-walnut-scroll">
          ${this._buildMultiplayerCoopLobbyInnerHtml(cv)}
        </div>
      </div>
    `;

    if (this.dom.multiplayerCoopModal && this._multiplayerCoopModalOpen) {
      this.dom.multiplayerCoopModal.innerHTML = html;
    }
    return html;
  }

  _onMultiplayerCoopModalInput(e) {
    const inp = e.target.closest('[data-coop-room-input]');
    if (!inp) return;
    this._coopJoinInputCode = String(inp.value || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 6);
  }

  _handleCoopLobbyInteractElement(el, containerEl = null) {
    const trId = el.getAttribute('data-coop-transport');
    if (trId && COOP_TRANSPORT_MODES_3.some((m) => m.id === trId)) {
      this._coopTransportMode = trId;
      this._coopLobbyData = { ...this._coopLobbyData, transportMode: trId };
      const trSpec = COOP_TRANSPORT_MODES_3.find((m) => m.id === trId);
      this._coopFeedbackMsg = `已切换至 ${trSpec?.shortZh || trId} 联机通道`;
      this._cb(this._coopLobbyCallbacks, 'onSwitchCoopTransport')?.(trId, trSpec);
      return;
    }
    const act = el.getAttribute('data-coop-action');
    if (act === 'create-room') {
      this.createCoopPartyRoom({ transportMode: this._coopTransportMode });
      return;
    }
    if (act === 'join-room') {
      const inp = containerEl?.querySelector?.('[data-coop-room-input]');
      const typed = inp !== null && inp !== undefined ? inp.value : this._coopJoinInputCode;
      this.joinCoopPartyRoom(typed, { transportMode: this._coopTransportMode });
      return;
    }
    if (act === 'cycle-peer-role') {
      const peerId = el.getAttribute('data-peer-id') || '';
      const cv = this._normalizeMultiplayerCoopView(this._coopLobbyData);
      const nextPeers = cv.peers.map((p) => {
        if (p.peerId !== peerId) {
          return {
            peerId: p.peerId,
            nameZh: p.nameZh,
            pingMs: p.pingMs,
            dyeLabelZh: p.dyeLabelZh,
            dyeHex: p.dyeHex,
            instrumentId: p.instrumentId,
            roleId: p.roleSpec.id,
            summaryZh: p.cardBriefZh
          };
        }
        const curIdx = COOP_SYNERGY_ROLES_5.findIndex((r) => r.id === p.roleSpec.id);
        const nextRole = COOP_SYNERGY_ROLES_5[(curIdx + 1) % COOP_SYNERGY_ROLES_5.length];
        return {
          peerId: p.peerId,
          nameZh: p.nameZh,
          pingMs: p.pingMs,
          dyeLabelZh: p.dyeLabelZh,
          dyeHex: p.dyeHex,
          instrumentId: p.instrumentId,
          roleId: nextRole.id,
          summaryZh: nextRole.briefZh
        };
      });
      this._coopLobbyData = { ...this._coopLobbyData, peers: nextPeers };
      this._cb(this._coopLobbyCallbacks, 'onAssignPeerSynergyRole')?.(peerId, nextPeers.find((x) => x.peerId === peerId)?.roleId);
    }
  }

  _onMultiplayerCoopModalClick(e) {
    if (e.target === this.dom.multiplayerCoopModal) {
      this.closeMultiplayerCoopLobbyModal();
      return;
    }
    const actEl = e.target.closest('[data-coop-action], [data-coop-transport]');
    if (!actEl) return;
    if (actEl.getAttribute('data-coop-action') === 'close') {
      this.closeMultiplayerCoopLobbyModal();
      return;
    }
    this._handleCoopLobbyInteractElement(actEl, this.dom.multiplayerCoopModal);
    this.renderMultiplayerCoopLobbyModal();
  }

  /* ==========================================================================
   * 14. 【V19 R5-07 新增面板六：王城治安牢狱典狱官实体柜台面板 (RoyalBastionPrisonDungeon3D)】
   * ========================================================================== */

  openRoyalPrisonWardenModal(viewData = {}, callbacks = {}) {
    ensureV12DiegeticStylesInjected();
    ensureV13ExpansionMinimalStyles();
    this._ensureV19DynamicContainers();
    this._closeSiblingFullscreenModals('prison');
    this._royalPrisonData = viewData || {};
    if (callbacks && Object.keys(callbacks).length > 0) {
      this._royalPrisonCallbacks = { ...this._royalPrisonCallbacks, ...callbacks };
    }
    this._royalPrisonModalOpen = true;
    const html = this.renderRoyalPrisonWardenModal();
    if (this.dom.royalPrisonModal) {
      this.dom.royalPrisonModal.classList.remove('is-hidden');
      this.dom.royalPrisonModal.innerHTML = html;
    }
    return html;
  }

  closeRoyalPrisonWardenModal() {
    this._royalPrisonModalOpen = false;
    if (this.dom.royalPrisonModal) {
      this.dom.royalPrisonModal.classList.add('is-hidden');
    }
    this._cb(this._royalPrisonCallbacks, 'onCloseRoyalPrisonModal')?.();
  }

  _normalizeRoyalPrisonView(raw = {}) {
    const polityId = String(raw?.polityId || 'kingdom_morningstar');
    const rawScale = raw?.urbanScale || raw?.settlementScale || raw?.settlementType || 'royal_capital';
    const normalizedScale = normalizeUrbanSettlementScale(rawScale);
    const manifest =
      generateDiegeticBuildingServiceCounterManifest('royal_bastion_prison_dungeon', {
        polityId,
        urbanScale: normalizedScale
      }) || {};

    const buildingArchetype =
      SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_BY_ID?.royal_bastion_prison_dungeon ||
      new RoyalBastionPrisonDungeon3D();

    const isCapitalAdmitted =
      raw?.isRoyalCapital === false
        ? false
        : normalizedScale === NORMALIZED_URBAN_SCALES.CAPITAL_CITADEL &&
          buildingArchetype.minSettlementScaleTier === SETTLEMENT_ADMISSION_TIERS.CAPITAL_OR_MAJOR_CITADEL_ONLY;

    let isAtWardenDesk = raw?.isOnSite !== false && raw?.awayFromCounter !== true;
    if (isAtWardenDesk && raw?.playerWorldPos && (raw?.counterWorldPos || manifest?.counterWorldPos)) {
      const cp = raw.counterWorldPos || manifest.counterWorldPos;
      const dist = Math.hypot(
        Number(raw.playerWorldPos.x || 0) - Number(cp.x || 0),
        Number(raw.playerWorldPos.z || 0) - Number(cp.z || 0)
      );
      isAtWardenDesk = dist <= Number(manifest.interactRadiusM || 4.5) + 0.5;
    }

    const gold = Math.max(0, Math.round(Number(raw?.gold ?? raw?.partyGold ?? 520)));
    const bountyRewardGp = Math.max(40, Math.round(Number(raw?.wantedBountyGp ?? 140)));
    const bailCostGp = Math.max(
      25,
      Math.round(Number(raw?.bailCostGp ?? manifest?.polityExclusiveSpecialties?.[0]?.priceGold ?? 185))
    );
    const visitPassGp = Math.max(
      10,
      Math.round(Number(raw?.visitationFeeGp ?? manifest?.standardWares?.[1]?.priceGold ?? 15))
    );

    return {
      polityId,
      normalizedScale,
      manifest,
      buildingNameZh: manifest.buildingNameZh || '王城铁栅治安牢狱',
      wardenNameZh: raw?.wardenNameZh || '铁面典狱官雷恩',
      isCapitalAdmitted,
      isAtWardenDesk,
      gold,
      bountyRewardGp,
      bailCostGp,
      visitPassGp
    };
  }

  renderRoyalPrisonWardenModal(overrideState = null) {
    if (overrideState && typeof overrideState === 'object') {
      this._royalPrisonData = { ...this._royalPrisonData, ...overrideState };
    }
    const pv = this._normalizeRoyalPrisonView(this._royalPrisonData);

    let bodyHtml = '';
    if (!pv.isCapitalAdmitted || !pv.isAtWardenDesk) {
      const gateReason = !pv.isCapitalAdmitted
        ? cardCopy24Zh('铁栅重狱仅设于四国王都巨城')
        : cardCopy24Zh('请亲临牢狱典狱官木案前办理');
      bodyHtml = `
        <article class="v19-clean-panel-card" data-prison-gated-notice="true">
          <div style="display:flex;align-items:center;gap:14px;">
            <span class="v19-voxel-badge-box">${voxImg('royal_bastion_prison_dungeon', 52)}</span>
            <div>
              <div class="v19-slim-title-row">
                <strong>王城铁栅重狱管辖限制</strong>
                <span class="v19-progress-tag">${!pv.isCapitalAdmitted ? '仅限王都巨城' : '须亲临典狱案前'}</span>
              </div>
              <p class="v19-slim-digest" data-prison-card-desc="true">${esc(gateReason)}</p>
            </div>
          </div>
        </article>
      `;
    } else {
      const serviceCards = [
        {
          id: 'turn_in_wanted_outlaw_bounty',
          titleZh: '押送通缉犯领赏',
          iconKey: 'turn_in_wanted_outlaw_bounty',
          tagZh: `赏金 +${pv.bountyRewardGp} GP`,
          descZh: cardCopy24Zh('验明重犯铁铐，当场兑付王室赏金'),
          btnZh: '验明押犯领赏',
          btnCls: 'v10-gilded-turnin-btn'
        },
        {
          id: 'pay_bail_release_prisoner',
          titleZh: '缴纳保释金清白赎罪',
          iconKey: 'pay_bail_release_prisoner',
          tagZh: `保释 ${pv.bailCostGp} GP`,
          descZh: cardCopy24Zh('缴清罚金盖特赦印，销除通缉案底'),
          btnZh: '缴纳保释赎罪',
          btnCls: 'btn-crimson'
        },
        {
          id: 'visit_cell_underworld_intel',
          titleZh: '隔栅探监打听黑市传闻',
          iconKey: 'visit_cell_underworld_intel',
          tagZh: `探监牌 ${pv.visitPassGp} GP`,
          descZh: cardCopy24Zh('隔铁栅低语，探听暗巷走私密闻'),
          btnZh: '领牌隔栅探监',
          btnCls: ''
        }
      ];

      bodyHtml = `
        <div class="v19-prison-services-grid" role="list" aria-label="王城治安牢狱三项专精柜台业务">
          ${serviceCards
            .map(
              (sc) => `
                <article class="v19-clean-panel-card" data-prison-service-card="${esc(sc.id)}">
                  <div style="display:flex;align-items:flex-start;gap:12px;">
                    <span class="v19-voxel-badge-box">${voxImg(sc.iconKey, 52)}</span>
                    <div style="flex:1;min-width:0;">
                      <div class="v19-slim-title-row">
                        <strong>${esc(sc.titleZh)}</strong>
                        <span class="v19-progress-tag tabular-nums">${esc(sc.tagZh)}</span>
                      </div>
                      <p class="v19-slim-digest" data-prison-card-desc="true">${esc(sc.descZh)}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    class="crpg-brass-btn ${sc.btnCls} v10-xs-btn"
                    data-prison-action="${esc(sc.id)}"
                  >
                    ${voxImg(sc.iconKey, 16)}
                    <span>${esc(sc.btnZh)}</span>
                  </button>
                </article>
              `
            )
            .join('')}
        </div>
      `;
    }

    const html = `
      <div class="v10-modal-panel v19-royal-prison-panel v12-diegetic-shell v12-leather-tome-modal" role="dialog" aria-label="王城治安牢狱典狱官柜台">
        <header class="v10-modal-header v12-oak-crossbeam-header">
          <div class="v10-guild-title-cluster">
            <span class="v12-crest-brass-bezel">${voxImg('royal_bastion_prison_dungeon', 40)}</span>
            <div>
              <h2 class="v12-engraved-main-title">${esc(pv.buildingNameZh)} — ${esc(pv.wardenNameZh)}</h2>
            </div>
          </div>
          <div class="v10-header-right-actions">
            <span class="v12-coffer-plaque">${voxImg('item_gold_coin_pouch', 18)}<strong class="tabular-nums">${pv.gold} GP</strong></span>
            ${renderCrpgCloseMedallionBtnHtml('data-prison-action="close"', '离开典狱官木案')}
          </div>
        </header>

        ${this._royalPrisonFeedbackMsg ? `<div class="v10-trade-feedback-strip">${esc(this._royalPrisonFeedbackMsg)}</div>` : ''}

        <div class="v10-modal-body v12-walnut-scroll">
          ${bodyHtml}
        </div>
      </div>
    `;

    if (this.dom.royalPrisonModal && this._royalPrisonModalOpen) {
      this.dom.royalPrisonModal.innerHTML = html;
    }
    return html;
  }

  _onRoyalPrisonModalClick(e) {
    if (e.target === this.dom.royalPrisonModal) {
      this.closeRoyalPrisonWardenModal();
      return;
    }
    const btn = e.target.closest('[data-prison-action]');
    if (!btn) return;
    const act = btn.getAttribute('data-prison-action');
    if (act === 'close') {
      this.closeRoyalPrisonWardenModal();
      return;
    }
    const pv = this._normalizeRoyalPrisonView(this._royalPrisonData);
    if (!pv.isCapitalAdmitted || !pv.isAtWardenDesk) return;

    if (act === 'turn_in_wanted_outlaw_bounty') {
      this._royalPrisonData = { ...this._royalPrisonData, gold: pv.gold + pv.bountyRewardGp };
      this._royalPrisonFeedbackMsg = `已移交重犯并核销缉捕令，领赏 +${pv.bountyRewardGp} GP`;
      this._cb(this._royalPrisonCallbacks, 'onTurnInWantedBounty')?.(pv.bountyRewardGp);
    } else if (act === 'pay_bail_release_prisoner') {
      this._royalPrisonData = { ...this._royalPrisonData, gold: Math.max(0, pv.gold - pv.bailCostGp) };
      this._royalPrisonFeedbackMsg = `已缴纳 ${pv.bailCostGp} GP 保释金，枢密院已注销通缉令`;
      this._cb(this._royalPrisonCallbacks, 'onPayBailRedeem')?.(pv.bailCostGp);
    } else if (act === 'visit_cell_underworld_intel') {
      this._royalPrisonData = { ...this._royalPrisonData, gold: Math.max(0, pv.gold - pv.visitPassGp) };
      this._royalPrisonFeedbackMsg = '隔栅低语获知：旧港夜潮栈桥藏有暗市密货';
      this._cb(this._royalPrisonCallbacks, 'onVisitCellUnderworldIntel')?.(pv.visitPassGp);
    }
    this._notify(this._royalPrisonFeedbackMsg);
    this.renderRoyalPrisonWardenModal();
  }

  /* ==========================================================================
   * 15. 【V19 R5-07 新增面板七：城际四轮车马驿站实体柜台面板 (RegionalCoachingPostAndStables3D)】
   * ========================================================================== */

  openRegionalCoachingPostModal(viewData = {}, callbacks = {}) {
    ensureV12DiegeticStylesInjected();
    ensureV13ExpansionMinimalStyles();
    this._ensureV19DynamicContainers();
    this._closeSiblingFullscreenModals('coaching');
    this._coachingPostData = viewData || {};
    if (callbacks && Object.keys(callbacks).length > 0) {
      this._coachingPostCallbacks = { ...this._coachingPostCallbacks, ...callbacks };
    }
    this._coachingPostModalOpen = true;
    const html = this.renderRegionalCoachingPostModal();
    if (this.dom.coachingPostModal) {
      this.dom.coachingPostModal.classList.remove('is-hidden');
      this.dom.coachingPostModal.innerHTML = html;
    }
    return html;
  }

  closeRegionalCoachingPostModal() {
    this._coachingPostModalOpen = false;
    if (this.dom.coachingPostModal) {
      this.dom.coachingPostModal.classList.add('is-hidden');
    }
    this._cb(this._coachingPostCallbacks, 'onCloseCoachingPostModal')?.();
  }

  _normalizeRegionalCoachingPostView(raw = {}) {
    const polityId = String(raw?.polityId || 'kingdom_morningstar');
    const rawScale = raw?.urbanScale || raw?.settlementScale || raw?.settlementType || 'market_town';
    const normalizedScale = normalizeUrbanSettlementScale(rawScale);
    const manifest =
      generateDiegeticBuildingServiceCounterManifest('regional_coaching_post_and_stables', {
        polityId,
        urbanScale: normalizedScale
      }) || {};

    const buildingArchetype =
      SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_BY_ID?.regional_coaching_post_and_stables ||
      new RegionalCoachingPostAndStables3D();

    const isScaleAdmitted =
      normalizedScale !== NORMALIZED_URBAN_SCALES.SMALL_RUSTIC_HAMLET &&
      buildingArchetype.minSettlementScaleTier === SETTLEMENT_ADMISSION_TIERS.MEDIUM_MARKET_TOWN_AND_ABOVE;

    let isAtPostCounter = raw?.isOnSite !== false && raw?.awayFromCounter !== true;
    if (isAtPostCounter && raw?.playerWorldPos && (raw?.counterWorldPos || manifest?.counterWorldPos)) {
      const cp = raw.counterWorldPos || manifest.counterWorldPos;
      const dist = Math.hypot(
        Number(raw.playerWorldPos.x || 0) - Number(cp.x || 0),
        Number(raw.playerWorldPos.z || 0) - Number(cp.z || 0)
      );
      isAtPostCounter = dist <= Number(manifest.interactRadiusM || 4.5) + 0.5;
    }

    const routesSource =
      Array.isArray(raw?.routes) && raw.routes.length > 0 ? raw.routes : CANONICAL_COACHING_24_STATIONS;
    const regionFilter = String(raw?.regionFilter || this._coachingRegionFilter || 'all');
    const allNormalizedRoutes = routesSource.map((r, i) => ({
      routeId: String(r.routeId || r.id || `coach_route_${i + 1}`),
      region: String(r.region || 'morningstar'),
      destId: String(r.destId || r.destinationSettlementId || r.routeId || `dest_${i + 1}`),
      destNameZh: capCharsZh(r.destNameZh || r.destinationNameZh || '邻近商业集镇', 12),
      fareGp: Math.max(8, Math.round(Number(r.fareGp ?? r.priceGold ?? 30))),
      durationShichen: Number(Number(r.durationShichen ?? r.travelShichen ?? 2.5).toFixed(1)),
      roadNoteZh: cardCopy24Zh(r.roadNoteZh || r.summaryZh || '沿石铺官道直达邻城驿站')
    }));
    const routes =
      regionFilter === 'all'
        ? allNormalizedRoutes
        : allNormalizedRoutes.filter((r) => r.region === regionFilter);

    const fodderFeeGp = Math.max(
      6,
      Math.round(Number(raw?.fodderFeeGp ?? manifest?.standardWares?.[1]?.priceGold ?? 16))
    );
    const gold = Math.max(0, Math.round(Number(raw?.gold ?? raw?.partyGold ?? 460)));

    return {
      polityId,
      normalizedScale,
      manifest,
      buildingNameZh: manifest.buildingNameZh || '四方官道车马大驿站',
      postmasterNameZh: raw?.postmasterNameZh || '老驿丞霍顿',
      isScaleAdmitted,
      isAtPostCounter,
      routes,
      fodderFeeGp,
      gold
    };
  }

  renderRegionalCoachingPostModal(overrideState = null) {
    if (overrideState && typeof overrideState === 'object') {
      this._coachingPostData = { ...this._coachingPostData, ...overrideState };
    }
    const cv = this._normalizeRegionalCoachingPostView(this._coachingPostData);

    let bodyHtml = '';
    if (!cv.isScaleAdmitted || !cv.isAtPostCounter) {
      const denyLine = !cv.isScaleAdmitted
        ? cardCopy24Zh('偏远小村未设官驿，须赴集镇大城')
        : cardCopy24Zh('请走近车马驿丞柜台前购票登车');
      bodyHtml = `
        <article class="v19-clean-panel-card" data-coaching-gated-notice="true">
          <div style="display:flex;align-items:center;gap:14px;">
            <span class="v19-voxel-badge-box">${voxImg('regional_coaching_post_and_stables', 52)}</span>
            <div>
              <div class="v19-slim-title-row">
                <strong>车马官驿聚落层级限制</strong>
                <span class="v19-progress-tag">${!cv.isScaleAdmitted ? '小村落无此设施' : '须亲临驿站柜台'}</span>
              </div>
              <p class="v19-slim-digest" data-coaching-card-desc="true">${esc(denyLine)}</p>
            </div>
          </div>
        </article>
      `;
    } else {
      const regionTabs = [
        { id: 'all', zh: `全陆24站 (${CANONICAL_COACHING_24_STATIONS.length})` },
        { id: 'morningstar', zh: '晨星王畿 (6)' },
        { id: 'copperanvil', zh: '铜砧山岳 (6)' },
        { id: 'northern_elven', zh: '翠环北境 (6)' },
        { id: 'maritime_steppe', zh: '海港草原 (6)' }
      ];
      const activeReg = String(this._coachingPostData?.regionFilter || this._coachingRegionFilter || 'all');
      const regionBarHtml = `
        <div class="v17-bloc-btn-group" role="toolbar" aria-label="全陆24站四方官道驿线筛选" style="margin-bottom:10px;">
          ${regionTabs
            .map(
              (rg) => `
                <button
                  type="button"
                  class="v17-bloc-filter-btn ${activeReg === rg.id ? 'is-active' : ''}"
                  data-coaching-region="${esc(rg.id)}"
                >
                  <span>${esc(rg.zh)}</span>
                </button>
              `
            )
            .join('')}
        </div>
      `;

      const routeCardsHtml = cv.routes
        .map(
          (rt) => `
            <article class="v19-clean-panel-card" data-coaching-route-card="${esc(rt.routeId)}">
              <div style="display:flex;align-items:flex-start;gap:12px;">
                <span class="v19-voxel-badge-box">${voxImg('book_intercity_stagecoach_passage', 44)}</span>
                <div style="flex:1;min-width:0;">
                  <div class="v19-slim-title-row">
                    <strong>${esc(rt.destNameZh)}</strong>
                  </div>
                  <div class="v13-clean-meta-pills tabular-nums" style="margin:4px 0 6px;">
                    <span class="v13-clean-stat-chip"><strong>${rt.fareGp} GP</strong></span>
                    <span class="v13-clean-stat-chip"><strong>${rt.durationShichen} 时辰</strong></span>
                  </div>
                  <p class="v19-slim-digest" data-coaching-card-desc="true">${esc(rt.roadNoteZh)}</p>
                </div>
              </div>
              <button
                type="button"
                class="crpg-brass-btn btn-crimson v10-xs-btn"
                data-coaching-action="depart-stagecoach"
                data-route-id="${esc(rt.routeId)}"
              >
                ${voxImg('intercity_stagecoach_day_ticket', 16)}
                <span class="tabular-nums">购票登车 (${rt.fareGp} GP)</span>
              </button>
            </article>
          `
        )
        .join('');

      const stablingDesc = cardCopy24Zh('喂饱蜜燕麦精料刷洗马蹄，坐骑体力全满');
      bodyHtml = `
        <article class="v19-slim-card" data-coaching-stabling-card="true" style="margin-bottom:10px;">
          <div class="v19-slim-card-main">
            <span class="v19-voxel-badge-box">${voxImg('board_mount_and_buy_fodder', 44)}</span>
            <div>
              <div class="v19-slim-title-row">
                <strong>官驿马厩寄养与蜜燕麦草料</strong>
                <span class="v19-progress-tag tabular-nums">${cv.fodderFeeGp} GP</span>
              </div>
              <p class="v19-slim-digest" data-coaching-card-desc="true">${esc(stablingDesc)}</p>
            </div>
          </div>
          <button
            type="button"
            class="crpg-brass-btn v10-gilded-turnin-btn v10-xs-btn"
            data-coaching-action="board-and-feed-mount"
          >
            ${voxImg('sweet_clover_oats_fodder_bag', 16)}
            <span class="tabular-nums">寄养喂马 (${cv.fodderFeeGp} GP)</span>
          </button>
        </article>
        ${regionBarHtml}
        <div class="v19-coaching-routes-grid" role="list" aria-label="四方官道24站四轮马车班次">
          ${routeCardsHtml}
        </div>
      `;
    }

    const html = `
      <div class="v10-modal-panel v19-coaching-post-panel v12-diegetic-shell v12-leather-tome-modal" role="dialog" aria-label="城际四轮车马驿站柜台">
        <header class="v10-modal-header v12-oak-crossbeam-header">
          <div class="v10-guild-title-cluster">
            <span class="v12-crest-brass-bezel">${voxImg('regional_coaching_post_and_stables', 40)}</span>
            <div>
              <h2 class="v12-engraved-main-title">${esc(cv.buildingNameZh)} — ${esc(cv.postmasterNameZh)}</h2>
            </div>
          </div>
          <div class="v10-header-right-actions">
            <span class="v12-coffer-plaque">${voxImg('item_gold_coin_pouch', 18)}<strong class="tabular-nums">${cv.gold} GP</strong></span>
            ${renderCrpgCloseMedallionBtnHtml('data-coaching-action="close"', '离开车马驿站柜台')}
          </div>
        </header>

        ${this._coachingPostFeedbackMsg ? `<div class="v10-trade-feedback-strip">${esc(this._coachingPostFeedbackMsg)}</div>` : ''}

        <div class="v10-modal-body v12-walnut-scroll">
          ${bodyHtml}
        </div>
      </div>
    `;

    if (this.dom.coachingPostModal && this._coachingPostModalOpen) {
      this.dom.coachingPostModal.innerHTML = html;
    }
    return html;
  }

  _onCoachingPostModalClick(e) {
    if (e.target === this.dom.coachingPostModal) {
      this.closeRegionalCoachingPostModal();
      return;
    }
    const regBtn = e.target.closest('[data-coaching-region]');
    if (regBtn) {
      this._coachingRegionFilter = regBtn.getAttribute('data-coaching-region') || 'all';
      this._coachingPostData = { ...this._coachingPostData, regionFilter: this._coachingRegionFilter };
      this.renderRegionalCoachingPostModal();
      return;
    }
    const btn = e.target.closest('[data-coaching-action]');
    if (!btn) return;
    const act = btn.getAttribute('data-coaching-action');
    if (act === 'close') {
      this.closeRegionalCoachingPostModal();
      return;
    }
    const cv = this._normalizeRegionalCoachingPostView(this._coachingPostData);
    if (!cv.isScaleAdmitted || !cv.isAtPostCounter) return;

    if (act === 'board-and-feed-mount') {
      this._coachingPostData = { ...this._coachingPostData, gold: Math.max(0, cv.gold - cv.fodderFeeGp) };
      this._coachingPostFeedbackMsg = `马夫已添满上等蜜燕麦草料，扣除 ${cv.fodderFeeGp} GP`;
      this._cb(this._coachingPostCallbacks, 'onBoardAndFeedMount')?.(cv.fodderFeeGp);
      this._notify(this._coachingPostFeedbackMsg);
      this.renderRegionalCoachingPostModal();
      return;
    }
    if (act === 'depart-stagecoach') {
      const routeId = btn.getAttribute('data-route-id') || '';
      const rt = cv.routes.find((r) => r.routeId === routeId) || cv.routes[0];
      if (!rt) return;
      this._coachingPostData = { ...this._coachingPostData, gold: Math.max(0, cv.gold - rt.fareGp) };
      this._coachingPostFeedbackMsg = `已购妥发往「${rt.destNameZh}」四轮驿车票（${rt.fareGp} GP，约 ${rt.durationShichen} 时辰）`;
      this._cb(this._coachingPostCallbacks, 'onBookStagecoachPassage')?.(rt);
      this._notify(this._coachingPostFeedbackMsg);
      this.renderRegionalCoachingPostModal();
    }
  }

}

let _sharedHeadlessR507PanelsInstance = null;
function _getSharedR507PanelsInstance() {
  if (!_sharedHeadlessR507PanelsInstance) {
    _sharedHeadlessR507PanelsInstance = new V11ExpansionPanelsUI();
  }
  return _sharedHeadlessR507PanelsInstance;
}

export function renderBardicInstrumentPlaybarHud(viewData = {}) {
  return _getSharedR507PanelsInstance().renderBardicInstrumentPlaybarHud(viewData);
}

export function renderMultiplayerCoopLobbyModal(viewData = {}) {
  return _getSharedR507PanelsInstance().renderMultiplayerCoopLobbyModal(viewData);
}

export function renderRoyalPrisonWardenModal(viewData = {}) {
  return _getSharedR507PanelsInstance().renderRoyalPrisonWardenModal(viewData);
}

export function renderRegionalCoachingPostModal(viewData = {}) {
  return _getSharedR507PanelsInstance().renderRegionalCoachingPostModal(viewData);
}

export function renderLeasedPremisesAndFurnishingPanel(viewData = {}) {
  return _getSharedR507PanelsInstance().renderLeasedPremisesAndFurnishingPanel(viewData);
}

export function renderCompanionPetsPanel(viewData = {}) {
  return _getSharedR507PanelsInstance().renderCompanionPetsPanel(viewData);
}

export function renderHarborDockmasterModal(viewData = {}) {
  return _getSharedR507PanelsInstance().renderHarborDockmasterModal(viewData);
}

function rawRoomKeyOrDefault(rawKey) {
  return LABYRINTH_ROOM_SPECS[rawKey] ? rawKey : 'entrance_portal';
}

export {
  PROSPERITY_STATES,
  renderV18WeatherCrestSvg,
  resolveCanonicalV18WeatherId,
  resolveV19EntityVoxelIconId,
  collectUnifiedLegendaryEquipmentSets,
  collectUnifiedMonsterCoresAndRunestones,
  getUnifiedThirtyEightQuestChains
};
export default V11ExpansionPanelsUI;
