import { gradingWeight, phaseOf } from './terrain/SettlementGradingSolver.js';
import { resolveWorldFixedHubSitePlan } from './FixedHubSitePlans.js';
/**
 * MacroWorldGraph.js
 * Deterministic 2816m x 2816m (+-1408m, 176 x 176 chunks of 16m x 16m) Causal Continent Tectonics,
 * 9-Zone Macro Geomorphology & Continuous Downhill Watershed Hydrology Engine,
 * Distant Poisson-Repulsion Settlement & 5-Domain Hostile Dark Faction Planner,
 * 4-Tier Weighted-A* & Contour-Switchback Geodesic Road Network,
 * and Zero-GC Spatial-Hash Query Engine.
 *
 * Coordinate Contract (Three.js Right-Handed):
 *   Y = Vertical UP (-12.0m abyssal seabed, 3.8m ocean sea level, +4.5m..+76.0m plains/plateaus/volcano/snowpeaks)
 *   X = East-West (-1408m .. +1408m)
 *   Z = North-South (-1408m .. +1408m, -Z North Snow Cordillera, +Z South Ocean Coast)
 *   Starter Compatibility Buffer preserved at (0,0) Stone-Mill Waterfall Gorge,
 *   (26,25) Starter Adventurers Guild Hall, and (-24.5,14.5) Sunny Riverbend Homestead.
 *   Zero Unicode emojis and zero spaced middle-dots anywhere.
 */

import {
  HUB_TOPOLOGY_LAYERS,
  CANONICAL_L0_HUB_IDS,
  GRAND_HUB_TOPOLOGY_VERSION,
  LEGACY_HUB_ANCHOR_ALIASES,
  OFFICIAL_STANDARD_WORLD_PRESETS,
  resolveCanonicalHubId,
  resolveHubAnchorByLegacyId,
  getOfficialWorldPreset,
  listOfficialWorldPresets,
  getHubAnchor,
  listHubAnchors,
  deriveWorldDeepwellId,
  HubTopologyRegistry,
} from './HubTopology.js';

export {
  HUB_TOPOLOGY_LAYERS,
  CANONICAL_L0_HUB_IDS,
  GRAND_HUB_TOPOLOGY_VERSION,
  LEGACY_HUB_ANCHOR_ALIASES,
  OFFICIAL_STANDARD_WORLD_PRESETS,
  resolveCanonicalHubId,
  resolveHubAnchorByLegacyId,
  getOfficialWorldPreset,
  listOfficialWorldPresets,
  deriveWorldDeepwellId,
};

export const WORLD_HALF_M = 1408;
export const WORLD_SIZE_M = WORLD_HALF_M * 2; // 2816m (+-1408m full continent domain)
export const CHUNK_SIZE_M = 16;
export const CHUNKS_PER_AXIS = 176;           // -88 .. +87 ([-1408m .. +1408m])
export const VOXEL_SIZE_M = 0.25;             // 4x4x4 micro-voxels per 1m^3
export const WATER_LEVEL_Y = 2.0;             // Starter (0,0) Mill Gorge plunge-pool reference datum
export const SEA_LEVEL_Y = 3.8;               // Southern & Southwestern Ocean sea level datum
export const PERMANENT_SNOWLINE_Y = 32.0;     // Permanent alpine snowline elevation

const CHUNK_HALF_AXIS = CHUNKS_PER_AXIS >> 1; // 88
const CHUNK_MIN_COORD = -CHUNK_HALF_AXIS;     // -88
const CHUNK_MAX_COORD = CHUNK_HALF_AXIS - 1;  // +87

const EMPTY_CHUNK_CELL = Object.freeze({
  featureMask: 0,
  anchors: Object.freeze([]),
  wildSites: Object.freeze([]),
  lakes: Object.freeze([]),
  roads: Object.freeze([]),
  rivers: Object.freeze([]),
  lavaChannels: Object.freeze([]),
  structures: Object.freeze([]),
  ladders: Object.freeze([]),
  levelingPads: Object.freeze([]),
  territories: Object.freeze([]),
  labyrinthEntrances: Object.freeze([]),
});

export const MACRO_GEOMORPHOLOGY_ZONES = Object.freeze({
  SNOW_MOUNTAIN: 'snow_mountain',
  ACTIVE_VOLCANO: 'active_volcano',
  HIGH_PLATEAU: 'high_plateau',
  ALLUVIAL_PLAIN: 'alluvial_plain',
  ROLLING_HILLS: 'rolling_hills',
  ALPINE_MOUNTAIN: 'alpine_mountain',
  OCEAN_COAST: 'ocean_coast',
  INLAND_LAKE: 'inland_lake',
  RIVER_NETWORK: 'river_network',
});

export const MACRO_BIOMES = MACRO_GEOMORPHOLOGY_ZONES;

/**
 * V17 Hydrological & Micro-Geomorphological Sub-Landform Classification
 * Used by near-field biome shaders, ecology & Distant Horizons 64-chunk LOD coloring.
 */
export const HYDROLOGY_MICRO_LANDFORMS = Object.freeze({
  INLAND_UPLAND: 'inland_upland',
  UPSTREAM_WATERFALL_TERRACE: 'upstream_waterfall_terrace',
  MEANDER_COBBLE_SHOAL: 'meander_cobble_shoal',
  ALLUVIAL_FLOODPLAIN_TERRACE: 'alluvial_floodplain_terrace',
  ESTUARY_SANDBAR_DELTA: 'estuary_sandbar_delta',
  COASTAL_SEA_STACK_REEF_BAY: 'coastal_sea_stack_reef_bay',
  ALPINE_GLACIAL_CIRQUE_COL: 'alpine_glacial_cirque_col',
});

export const HYDRO_MICRO_CODES = Object.freeze({
  NONE: 0,
  UPSTREAM_WATERFALL_TERRACE: 1,
  MEANDER_COBBLE_SHOAL: 2,
  ALLUVIAL_FLOODPLAIN_TERRACE: 3,
  ESTUARY_SANDBAR_DELTA: 4,
  COASTAL_SEA_STACK_REEF_BAY: 5,
  ALPINE_GLACIAL_CIRQUE_COL: 6,
});

export const ROAD_TIERS = Object.freeze({
  IMPERIAL_HIGHWAY: 'imperial_highway',
  WAGON_ROAD: 'wagon_road',
  COUNTRY_LANE: 'country_lane',
  WILD_FOOTPATH: 'wild_footpath',
});

const ROAD_TIER_PRIORITY = Object.freeze({
  [ROAD_TIERS.IMPERIAL_HIGHWAY]: 4,
  [ROAD_TIERS.WAGON_ROAD]: 3,
  [ROAD_TIERS.COUNTRY_LANE]: 2,
  [ROAD_TIERS.WILD_FOOTPATH]: 1,
});

export const HOSTILE_FACTIONS = Object.freeze({
  CINDER_ABYSS_CULT: 'faction_cinder_abyss_cult',
  REDFANG_ORC_LEGION: 'faction_redfang_orc_legion',
  SUNKEN_BELL_SCOURGE: 'faction_sunken_bell_scourge',
  FROSTBONE_TROLL_CLAN: 'faction_frostbone_troll_clan',
  BLACKSAIL_PIRATE_FLEET: 'faction_blacksail_pirate_fleet',
});

export const NEUTRAL_FACTIONS = Object.freeze({
  STEPPE_NOMAD_KHANATE: 'neutral_steppe_nomad_khanate',
  DRUIDIC_GROVE_CIRCLE: 'neutral_druidic_grove_circle',
  ASTRAL_MONASTIC_ORDER: 'neutral_astral_monastic_order',
  FREE_CARAVAN_HARBOR_LEAGUE: 'neutral_free_caravan_harbor_league',
  MISTFEN_APOTHECARY_COVEN: 'neutral_mistfen_apothecary_coven',
  CLOCKWORK_RELIC_EXPEDITION: 'neutral_clockwork_relic_expedition',
});

export const TERRITORY_LAYER_ZONES = Object.freeze({
  CORE_URBAN: 'core_urban',
  WALL_TRANSITION_SKIRT: 'wall_transition_skirt',
  OUTSKIRTS_APRON: 'outskirts_apron',
  WILDERNESS: 'wilderness',
});

function _parseHexRgbTuple(hex) {
  const clean = String(hex || '#808080').replace('#', '');
  const n = parseInt(clean, 16);
  return Object.freeze([(n >> 16) & 255, (n >> 8) & 255, n & 255]);
}

function _buildTerritorySurfaceProfile(def) {
  return Object.freeze({
    ...def,
    roadStoneTonesHex: Object.freeze(def.roadStoneTonesHex.slice()),
    _apronPrimaryRgb: _parseHexRgbTuple(def.apronPrimaryHex),
    _apronSecondaryRgb: _parseHexRgbTuple(def.apronSecondaryHex),
    _apronAccentRgb: _parseHexRgbTuple(def.apronAccentHex),
    _parentRockRgb: _parseHexRgbTuple(def.parentRockHex),
    _roadStoneRgbs: Object.freeze(def.roadStoneTonesHex.map(_parseHexRgbTuple)),
  });
}

export const TERRITORY_SURFACE_PROFILES = Object.freeze({
  cultivated_loam_and_limestone_apron: _buildTerritorySurfaceProfile({
    id: 'cultivated_loam_and_limestone_apron',
    nameZh: '耕作熟土与浅暖石灰岩外延裙边',
    apronMaterialTag: 'cultivated_loam_limestone',
    lithologyId: 'plains_warm_limestone',
    parentRockHex: '#c6b798',
    apronPrimaryHex: '#8d7b56',
    apronSecondaryHex: '#b7a786',
    apronAccentHex: '#6e7e49',
    roadCurbHex: '#cfc2a6',
    roadStoneTonesHex: ['#bba98a', '#9e8f75', '#d1c3a5', '#857760'],
    grassSuppressionMax: 0.88,
    treeSuppressionMax: 0.92,
  }),
  coastal_coral_sandstone_and_shell_marl: _buildTerritorySurfaceProfile({
    id: 'coastal_coral_sandstone_and_shell_marl',
    nameZh: '珊瑚砂岩与贝壳灰泥海港裙边',
    apronMaterialTag: 'coastal_coral_shell_marl',
    lithologyId: 'coastal_coral_sandstone',
    parentRockHex: '#d2c3a2',
    apronPrimaryHex: '#bfaf8d',
    apronSecondaryHex: '#9d9481',
    apronAccentHex: '#768778',
    roadCurbHex: '#ddd0b4',
    roadStoneTonesHex: ['#cbbba0', '#ada089', '#dfd2b8', '#868178'],
    grassSuppressionMax: 0.90,
    treeSuppressionMax: 0.88,
  }),
  dwarven_slag_and_basalt_berm: _buildTerritorySurfaceProfile({
    id: 'dwarven_slag_and_basalt_berm',
    nameZh: '矮人赤铁矿渣与柱状玄武岩护坡',
    apronMaterialTag: 'dwarven_slag_basalt',
    lithologyId: 'mountain_deep_granite_hematite',
    parentRockHex: '#69625f',
    apronPrimaryHex: '#5a5350',
    apronSecondaryHex: '#796052',
    apronAccentHex: '#44403f',
    roadCurbHex: '#867e78',
    roadStoneTonesHex: ['#67615f', '#7f6254', '#504c4b', '#8d837c'],
    grassSuppressionMax: 0.96,
    treeSuppressionMax: 0.96,
  }),
  sylvan_moss_and_moonstone_carpet: _buildTerritorySurfaceProfile({
    id: 'sylvan_moss_and_moonstone_carpet',
    nameZh: '森海翡翠苔毯与银白月长石林道',
    apronMaterialTag: 'sylvan_moss_moonstone',
    lithologyId: 'sylvan_mossy_bluestone',
    parentRockHex: '#86968d',
    apronPrimaryHex: '#547351',
    apronSecondaryHex: '#99aba0',
    apronAccentHex: '#7b8d55',
    roadCurbHex: '#c8d3cb',
    roadStoneTonesHex: ['#aebbb3', '#7c9082', '#cfd9d1', '#5d7460'],
    grassSuppressionMax: 0.68,
    treeSuppressionMax: 0.54,
  }),
  alpine_slate_and_frost_scree_apron: _buildTerritorySurfaceProfile({
    id: 'alpine_slate_and_frost_scree_apron',
    nameZh: '北境霜蓝板岩与冻土碎石护坡',
    apronMaterialTag: 'alpine_slate_frost_scree',
    lithologyId: 'alpine_frost_slate',
    parentRockHex: '#75808c',
    apronPrimaryHex: '#6b747e',
    apronSecondaryHex: '#8b959f',
    apronAccentHex: '#a7b2bc',
    roadCurbHex: '#9ba6b0',
    roadStoneTonesHex: ['#76818d', '#5b6571', '#95a0ab', '#696e73'],
    grassSuppressionMax: 0.92,
    treeSuppressionMax: 0.90,
  }),
  nomad_trampled_ochre_steppe: _buildTerritorySurfaceProfile({
    id: 'nomad_trampled_ochre_steppe',
    nameZh: '游牧马蹄踏实赭黄草甸与砾石牧圈',
    apronMaterialTag: 'nomad_trampled_ochre',
    lithologyId: 'plateau_ochre_sandstone',
    parentRockHex: '#ac8e63',
    apronPrimaryHex: '#9b7e53',
    apronSecondaryHex: '#b49a68',
    apronAccentHex: '#7a784b',
    roadCurbHex: '#c2a77b',
    roadStoneTonesHex: ['#a5875e', '#8b6f4b', '#bea174', '#736149'],
    grassSuppressionMax: 0.84,
    treeSuppressionMax: 0.94,
  }),
  monastic_raked_granite_and_lichen_scree: _buildTerritorySurfaceProfile({
    id: 'monastic_raked_granite_and_lichen_scree',
    nameZh: '苦修院耙纹白花岗砂砾与高山地衣石坪',
    apronMaterialTag: 'monastic_raked_granite',
    lithologyId: 'high_ridge_quartz_granite',
    parentRockHex: '#9aa1a8',
    apronPrimaryHex: '#8e959c',
    apronSecondaryHex: '#aeb5bb',
    apronAccentHex: '#8b8e67',
    roadCurbHex: '#c4cbd0',
    roadStoneTonesHex: ['#9fa6ad', '#7e868f', '#bdc4ca', '#8a896d'],
    grassSuppressionMax: 0.93,
    treeSuppressionMax: 0.92,
  }),
  caravan_packed_gravel_and_limestone_apron: _buildTerritorySurfaceProfile({
    id: 'caravan_packed_gravel_and_limestone_apron',
    nameZh: '行商驿盟碾压砂砾货坪与界碑灰岩裙边',
    apronMaterialTag: 'caravan_packed_gravel',
    lithologyId: 'crossroads_travertine_limestone',
    parentRockHex: '#b8a789',
    apronPrimaryHex: '#9d8b6d',
    apronSecondaryHex: '#bba98c',
    apronAccentHex: '#7b735b',
    roadCurbHex: '#cec0a5',
    roadStoneTonesHex: ['#b3a184', '#938269', '#cbb99c', '#786b59'],
    grassSuppressionMax: 0.90,
    treeSuppressionMax: 0.93,
  }),
  fen_peat_and_plank_gravel: _buildTerritorySurfaceProfile({
    id: 'fen_peat_and_plank_gravel',
    nameZh: '草泽泥炭黑土与木栈碎石药圃堤坪',
    apronMaterialTag: 'fen_peat_plank_gravel',
    lithologyId: 'marsh_bog_iron_bluestone',
    parentRockHex: '#5c665d',
    apronPrimaryHex: '#4d5848',
    apronSecondaryHex: '#6a624f',
    apronAccentHex: '#597356',
    roadCurbHex: '#7c8374',
    roadStoneTonesHex: ['#687066', '#50584e', '#7f8576', '#6b5d4a'],
    grassSuppressionMax: 0.78,
    treeSuppressionMax: 0.74,
  }),
  excavated_sandstone_trench: _buildTerritorySurfaceProfile({
    id: 'excavated_sandstone_trench',
    nameZh: '考古发掘琥珀砂岩探方与黄铜矿砾台坪',
    apronMaterialTag: 'excavated_sandstone_trench',
    lithologyId: 'ancient_ruin_amber_sandstone',
    parentRockHex: '#b6966b',
    apronPrimaryHex: '#a4855c',
    apronSecondaryHex: '#847766',
    apronAccentHex: '#c4a67a',
    roadCurbHex: '#cfb38a',
    roadStoneTonesHex: ['#b8986d', '#8e785c', '#ceb187', '#6e7378'],
    grassSuppressionMax: 0.94,
    treeSuppressionMax: 0.95,
  }),
  hostile_scorched_ash_and_obsidian_crust: _buildTerritorySurfaceProfile({
    id: 'hostile_scorched_ash_and_obsidian_crust',
    nameZh: '烬渊焦黑火山灰壳与黑曜熔渣腐化裙边',
    apronMaterialTag: 'hostile_scorched_obsidian',
    lithologyId: 'volcanic_obsidian_basalt',
    parentRockHex: '#342c2b',
    apronPrimaryHex: '#382e2c',
    apronSecondaryHex: '#4f352d',
    apronAccentHex: '#713826',
    roadCurbHex: '#573b32',
    roadStoneTonesHex: ['#3b3130', '#53362e', '#262122', '#6c3b2b'],
    grassSuppressionMax: 0.99,
    treeSuppressionMax: 0.98,
  }),
  hostile_iron_slag_and_bone_trampled_mud: _buildTerritorySurfaceProfile({
    id: 'hostile_iron_slag_and_bone_trampled_mud',
    nameZh: '赤牙兽人铁渣泥泞与焦木夯土战壕带',
    apronMaterialTag: 'hostile_orc_iron_mud',
    lithologyId: 'rift_hematite_shale',
    parentRockHex: '#59423a',
    apronPrimaryHex: '#543d34',
    apronSecondaryHex: '#6b4c3f',
    apronAccentHex: '#3f3531',
    roadCurbHex: '#6f5246',
    roadStoneTonesHex: ['#5c433a', '#44332d', '#735346', '#3b3533'],
    grassSuppressionMax: 0.96,
    treeSuppressionMax: 0.95,
  }),
  hostile_blighted_mire_and_grave_silt: _buildTerritorySurfaceProfile({
    id: 'hostile_blighted_mire_and_grave_silt',
    nameZh: '沉钟亡灵枯萎腐泥与古墓青砖残坪',
    apronMaterialTag: 'hostile_blighted_grave_silt',
    lithologyId: 'sunken_crypt_flagstone',
    parentRockHex: '#4b5352',
    apronPrimaryHex: '#434c4a',
    apronSecondaryHex: '#56605d',
    apronAccentHex: '#3c473f',
    roadCurbHex: '#66706d',
    roadStoneTonesHex: ['#505958', '#3c4443', '#646e6b', '#45404a'],
    grassSuppressionMax: 0.95,
    treeSuppressionMax: 0.86,
  }),
  hostile_permafrost_shale_and_blood_ice: _buildTerritorySurfaceProfile({
    id: 'hostile_permafrost_shale_and_blood_ice',
    nameZh: '霜骨巨魔永冻碎页岩与冰碛兽骨荒坪',
    apronMaterialTag: 'hostile_permafrost_shale',
    lithologyId: 'glacial_frost_shale',
    parentRockHex: '#5a6570',
    apronPrimaryHex: '#55606b',
    apronSecondaryHex: '#6e7b87',
    apronAccentHex: '#84929e',
    roadCurbHex: '#7b8894',
    roadStoneTonesHex: ['#5d6873', '#465059', '#75828f', '#594b4d'],
    grassSuppressionMax: 0.96,
    treeSuppressionMax: 0.94,
  }),
  hostile_tarred_driftwood_and_barnacle_rock: _buildTerritorySurfaceProfile({
    id: 'hostile_tarred_driftwood_and_barnacle_rock',
    nameZh: '黑帆海盗沥青礁岩与藤壶碎贝栈坪',
    apronMaterialTag: 'hostile_tarred_barnacle_rock',
    lithologyId: 'sea_stack_black_shale',
    parentRockHex: '#484d52',
    apronPrimaryHex: '#464b4f',
    apronSecondaryHex: '#5d574b',
    apronAccentHex: '#3a444a',
    roadCurbHex: '#676c70',
    roadStoneTonesHex: ['#4c5257', '#393e42', '#63686b', '#5e5344'],
    grassSuppressionMax: 0.94,
    treeSuppressionMax: 0.92,
  }),
});

export const NEUTRAL_FACTION_MACRO_CATALOG = Object.freeze({
  [NEUTRAL_FACTIONS.STEPPE_NOMAD_KHANATE]: Object.freeze({
    factionId: NEUTRAL_FACTIONS.STEPPE_NOMAD_KHANATE,
    nameZh: '苍风敕勒游牧帐邦',
    nameEn: 'Galesteppe Nomad Khanate',
    titleEn: 'Galesteppe Nomad Khanate',
    ethosZh: '逐水草而居的高原穹庐骑射部族，驯养高原骏马与长毛牦牛，向往来旅人出售坐骑与风干肉粮。',
    preferredMacroZones: Object.freeze([MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU, MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS]),
    architectureMorphology: 'felt_yurt_ring_and_horse_corral',
    branchRoadTier: ROAD_TIERS.COUNTRY_LANE,
    surfaceProfileId: 'nomad_trampled_ochre_steppe',
    coreRadiusM: 28.0,
    apronWidthM: 42.0,
    enclaveTargetCount: 3,
    signatureCreatures: Object.freeze(['steppe_swift_horse', 'horned_plateau_yak', 'golden_steppe_falcon']),
    residentNpcArchetypes: Object.freeze(['nomad_horse_master', 'felt_tent_elder', 'steppe_bowyer_trader']),
  }),
  [NEUTRAL_FACTIONS.DRUIDIC_GROVE_CIRCLE]: Object.freeze({
    factionId: NEUTRAL_FACTIONS.DRUIDIC_GROVE_CIRCLE,
    nameZh: '古橡翡翠德鲁伊环盟',
    nameEn: 'Ancient Oak Druidic Grove Circle',
    titleEn: 'Ancient Oak Druidic Grove Circle',
    ethosZh: '隐居于东境与中境原始森海及大湖静谧林岸的自然守望者，与翡翠巨鹿和古树灵共生。',
    preferredMacroZones: Object.freeze([MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS, MACRO_GEOMORPHOLOGY_ZONES.INLAND_LAKE]),
    architectureMorphology: 'standing_moonstone_ring_and_living_bough_hall',
    branchRoadTier: ROAD_TIERS.WILD_FOOTPATH,
    surfaceProfileId: 'sylvan_moss_and_moonstone_carpet',
    coreRadiusM: 27.0,
    apronWidthM: 42.0,
    enclaveTargetCount: 3,
    signatureCreatures: Object.freeze(['emerald_antler_stag', 'mossback_grove_warden', 'silver_mirror_heron']),
    residentNpcArchetypes: Object.freeze(['archdruid_seedkeeper', 'herbal_moonwell_healer', 'sylvan_beast_whisperer']),
  }),
  [NEUTRAL_FACTIONS.ASTRAL_MONASTIC_ORDER]: Object.freeze({
    factionId: NEUTRAL_FACTIONS.ASTRAL_MONASTIC_ORDER,
    nameZh: '云顶星穹苦修隐修院',
    nameEn: 'Cloudcrest Astral Monastic Order',
    titleEn: 'Cloudcrest Astral Monastic Order',
    ethosZh: '筑院于花岗岩高脊台地与北境雪山清修垭口的观星苦修士，守护星象铜仪与古卷秘典。',
    preferredMacroZones: Object.freeze([MACRO_GEOMORPHOLOGY_ZONES.ALPINE_MOUNTAIN, MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN]),
    architectureMorphology: 'cliffside_cloister_and_astrolabe_terrace',
    branchRoadTier: ROAD_TIERS.WILD_FOOTPATH,
    surfaceProfileId: 'monastic_raked_granite_and_lichen_scree',
    coreRadiusM: 26.0,
    apronWidthM: 42.0,
    enclaveTargetCount: 3,
    signatureCreatures: Object.freeze(['snowpeak_horned_ibex', 'cloudcrest_roc_fledgling', 'astral_bell_gargoyle']),
    residentNpcArchetypes: Object.freeze(['astrolabe_abbot', 'scroll_scribe_ascetic', 'mountain_bell_warden']),
  }),
  [NEUTRAL_FACTIONS.FREE_CARAVAN_HARBOR_LEAGUE]: Object.freeze({
    factionId: NEUTRAL_FACTIONS.FREE_CARAVAN_HARBOR_LEAGUE,
    nameZh: '灰帆自由行商驿盟',
    nameEn: 'Greysail Free Caravan & Harbor League',
    titleEn: 'Greysail Free Caravan & Harbor League',
    ethosZh: '扼守南北官道十字荒原与南部中立避风海湾的自由商会驿站，经营驮驴车队与免税泊位。',
    preferredMacroZones: Object.freeze([MACRO_GEOMORPHOLOGY_ZONES.ALLUVIAL_PLAIN, MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST, MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS]),
    architectureMorphology: 'timber_caravanserai_courtyard_and_free_quay',
    branchRoadTier: ROAD_TIERS.COUNTRY_LANE,
    surfaceProfileId: 'caravan_packed_gravel_and_limestone_apron',
    coreRadiusM: 29.0,
    apronWidthM: 42.0,
    enclaveTargetCount: 3,
    signatureCreatures: Object.freeze(['heavy_pack_mule', 'harbor_white_albatross', 'caravan_guard_mastiff']),
    residentNpcArchetypes: Object.freeze(['caravan_quartermaster', 'free_harbor_broker', 'cartographer_factor']),
  }),
  [NEUTRAL_FACTIONS.MISTFEN_APOTHECARY_COVEN]: Object.freeze({
    factionId: NEUTRAL_FACTIONS.MISTFEN_APOTHECARY_COVEN,
    nameZh: '迷雾草泽炼金药师泽寨',
    nameEn: 'Mistfen Apothecary & Herbalist Coven',
    titleEn: 'Mistfen Apothecary & Herbalist Coven',
    ethosZh: '栖居于内陆湿地湖湾浅滩外缘与芦苇河曲平滩的采药炼金聚落，擅长熬制解毒灵药与萤火提灯。',
    preferredMacroZones: Object.freeze([MACRO_GEOMORPHOLOGY_ZONES.ALLUVIAL_PLAIN, MACRO_GEOMORPHOLOGY_ZONES.INLAND_LAKE, MACRO_GEOMORPHOLOGY_ZONES.RIVER_NETWORK]),
    architectureMorphology: 'stilted_apothecary_huts_and_herb_drying_boardwalks',
    branchRoadTier: ROAD_TIERS.WILD_FOOTPATH,
    surfaceProfileId: 'fen_peat_and_plank_gravel',
    coreRadiusM: 26.0,
    apronWidthM: 42.0,
    enclaveTargetCount: 3,
    signatureCreatures: Object.freeze(['glowspore_fen_toad', 'longleg_reed_strider', 'lantern_firefly_shoal']),
    residentNpcArchetypes: Object.freeze(['mistfen_master_alchemist', 'reedboat_herb_gatherer', 'potion_peddler']),
  }),
  [NEUTRAL_FACTIONS.CLOCKWORK_RELIC_EXPEDITION]: Object.freeze({
    factionId: NEUTRAL_FACTIONS.CLOCKWORK_RELIC_EXPEDITION,
    nameZh: '青纹银发条勘探团',
    nameEn: 'Veinsilver Clockwork Relic Expedition',
    titleEn: 'Veinsilver Clockwork Relic Expedition',
    ethosZh: '驻扎于冲积平原古遗迹带与断层高原峡谷岩阶的学者与发条匠师勘探营，发掘太古泰坦碑铭。',
    preferredMacroZones: Object.freeze([MACRO_GEOMORPHOLOGY_ZONES.ALLUVIAL_PLAIN, MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU]),
    architectureMorphology: 'excavation_derrick_trench_and_brass_dome_camp',
    branchRoadTier: ROAD_TIERS.COUNTRY_LANE,
    surfaceProfileId: 'excavated_sandstone_trench',
    coreRadiusM: 28.0,
    apronWidthM: 42.0,
    enclaveTargetCount: 3,
    signatureCreatures: Object.freeze(['brass_surveyor_automaton', 'plated_excavation_armadillo', 'rune_prism_beetle']),
    residentNpcArchetypes: Object.freeze(['chief_relic_antiquarian', 'clockwork_artificer', 'trench_survey_engineer']),
  }),
});

export const BIOMES = Object.freeze({
  RIVER_GORGE: 'river_gorge',
  AUTUMN_OAK_WOOD: 'autumn_oak_wood',
  ALPINE_PINE_RIDGE: 'alpine_pine_ridge',
  HIGHLAND_MEADOW: 'highland_meadow',
  WALLED_TOWN: 'walled_town',
  SUNKEN_MARSH_RUINS: 'sunken_marsh_ruins',
  BROKEN_BADLANDS: 'broken_badlands',
  SILVER_CITADEL: 'silver_citadel',
  ABYSSAL_CRAG: 'abyssal_crag',
});

export const KINGDOMS = Object.freeze({
  FROSTSPINE_NORTH: 'kingdom_frostspine_north',
  CROWNCRAG_EAST: 'kingdom_crowncrag_east',
  GREYHARBOR_SOUTH: 'kingdom_greyharbor_south',
  COPPERANVIL_WEST: 'kingdom_copperanvil_west',
});

export const CLIMATE_BANDS = Object.freeze({
  COASTAL_TEMPERATE: 'coastal_temperate',
  LOWLAND_ALLUVIAL: 'lowland_alluvial',
  MONTANE_TERRACE: 'montane_terrace',
  SUBALPINE_RIDGE: 'subalpine_ridge',
  ALPINE_SNOWLINE: 'alpine_snowline',
});

export const LANDFORMS = Object.freeze({
  MILL_WATERFALL_GORGE: 'mill_waterfall_gorge',
  TERRACED_PLATEAU: 'terraced_plateau',
  ALPINE_SNOWLINE_PEAK: 'alpine_snowline_peak',
  FERTILE_FARMLAND_PLAIN: 'fertile_farmland_plain',
  TRIBUTARY_SANDBAR_SHOAL: 'tributary_sandbar_shoal',
  KARST_CAVERN_HOLLOW: 'karst_cavern_hollow',
  COASTAL_BLUFF_CLIFF: 'coastal_bluff_cliff',
  ERODED_RIVER_VALLEY: 'eroded_river_valley',
  ROLLING_HIGHLAND: 'rolling_highland',
  STEPPED_LIMESTONE_TERRACES: 'stepped_limestone_terraces',
  BASALT_MESA_PLATEAU: 'basalt_mesa_plateau',
  CALDERA_VOLCANIC_BASIN: 'caldera_volcanic_basin',
  BRAIDED_RIVER_DELTA: 'braided_river_delta',
  ALPINE_GLACIAL_CIRQUE: 'alpine_glacial_cirque',
  ANCIENT_TITAN_PLAIN: 'ancient_titan_plain',
  SUNKEN_KARST_GORGE: 'sunken_karst_gorge',
  ROLLING_GOLDEN_DOWNS: 'rolling_golden_downs',
  WINDCARVED_BADLAND_BUTTES: 'windcarved_badland_buttes',
  COASTAL_HEADLAND_FJORD_SHELF: 'coastal_headland_fjord_shelf',
});

const LANDFORM_CODE_TO_ID = [
  LANDFORMS.ROLLING_HIGHLAND,             // 0
  LANDFORMS.TERRACED_PLATEAU,             // 1
  LANDFORMS.ALPINE_SNOWLINE_PEAK,         // 2
  LANDFORMS.FERTILE_FARMLAND_PLAIN,       // 3
  LANDFORMS.KARST_CAVERN_HOLLOW,          // 4
  LANDFORMS.COASTAL_BLUFF_CLIFF,          // 5
  LANDFORMS.ERODED_RIVER_VALLEY,          // 6
  LANDFORMS.TRIBUTARY_SANDBAR_SHOAL,      // 7
  LANDFORMS.MILL_WATERFALL_GORGE,         // 8
  LANDFORMS.STEPPED_LIMESTONE_TERRACES,   // 9
  LANDFORMS.BASALT_MESA_PLATEAU,          // 10
  LANDFORMS.CALDERA_VOLCANIC_BASIN,       // 11
  LANDFORMS.BRAIDED_RIVER_DELTA,          // 12
  LANDFORMS.ALPINE_GLACIAL_CIRQUE,        // 13
  LANDFORMS.ANCIENT_TITAN_PLAIN,          // 14
  LANDFORMS.SUNKEN_KARST_GORGE,           // 15
  LANDFORMS.ROLLING_GOLDEN_DOWNS,         // 16
  LANDFORMS.WINDCARVED_BADLAND_BUTTES,    // 17
  LANDFORMS.COASTAL_HEADLAND_FJORD_SHELF, // 18
];

const MACRO_ZONE_CODE_TO_ID = [
  MACRO_GEOMORPHOLOGY_ZONES.ALLUVIAL_PLAIN,  // 0
  MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS,   // 1
  MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU,    // 2
  MACRO_GEOMORPHOLOGY_ZONES.ALPINE_MOUNTAIN, // 3
  MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN,   // 4
  MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO,  // 5
  MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST,     // 6
  MACRO_GEOMORPHOLOGY_ZONES.INLAND_LAKE,     // 7
  MACRO_GEOMORPHOLOGY_ZONES.RIVER_NETWORK,   // 8
];

export const KINGDOM_DEFINITIONS = Object.freeze({
  [KINGDOMS.FROSTSPINE_NORTH]: Object.freeze({
    id: KINGDOMS.FROSTSPINE_NORTH,
    nameZh: '霜脊北境王领',
    nameEn: 'Frostspine Northern Realm',
    basePoleX: -65,
    basePoleZ: -715,
    baseFertilityBias: -0.14,
    prevailingWindAngle: 1.92,
    baseWindSpeedMps: 8.6,
    roadDensityWeight: 0.66,
  }),
  [KINGDOMS.CROWNCRAG_EAST]: Object.freeze({
    id: KINGDOMS.CROWNCRAG_EAST,
    nameZh: '鸦冠晨曦王领',
    nameEn: 'Crowncrag Dawn Kingdom',
    basePoleX: 890,
    basePoleZ: 45,
    baseFertilityBias: 0.22,
    prevailingWindAngle: -0.42,
    baseWindSpeedMps: 5.8,
    roadDensityWeight: 0.92,
  }),
  [KINGDOMS.GREYHARBOR_SOUTH]: Object.freeze({
    id: KINGDOMS.GREYHARBOR_SOUTH,
    nameZh: '灰港海湾自由邦',
    nameEn: 'Greyharbor Maritime Commonwealth',
    basePoleX: 235,
    basePoleZ: 430,
    baseFertilityBias: 0.24,
    prevailingWindAngle: -1.35,
    baseWindSpeedMps: 7.2,
    roadDensityWeight: 0.88,
  }),
  [KINGDOMS.COPPERANVIL_WEST]: Object.freeze({
    id: KINGDOMS.COPPERANVIL_WEST,
    nameZh: '铜砧赤岩山国',
    nameEn: 'Copper-Anvil Mountain Kingdom',
    basePoleX: -690,
    basePoleZ: 95,
    baseFertilityBias: -0.04,
    prevailingWindAngle: 0.58,
    baseWindSpeedMps: 7.8,
    roadDensityWeight: 0.78,
  }),
});

const KINGDOM_LIST = Object.freeze([
  KINGDOM_DEFINITIONS[KINGDOMS.FROSTSPINE_NORTH],
  KINGDOM_DEFINITIONS[KINGDOMS.CROWNCRAG_EAST],
  KINGDOM_DEFINITIONS[KINGDOMS.GREYHARBOR_SOUTH],
  KINGDOM_DEFINITIONS[KINGDOMS.COPPERANVIL_WEST],
]);

// Canonical Sunny Riverbend Homestead plateau specification
const HOMESTEAD_RIVERBEND_CX = -24.5;
const HOMESTEAD_RIVERBEND_CZ = 14.5;
const HOMESTEAD_RIVERBEND_HALF_X = 8.5;
const HOMESTEAD_RIVERBEND_HALF_Z = 7.5;
const HOMESTEAD_RIVERBEND_CORNER_R = 2.0;
const HOMESTEAD_RIVERBEND_BLEND_M = 3.5;
const HOMESTEAD_RIVERBEND_TARGET_Y = 4.50;

// Canonical Starter Guild Hall terrace specification at (26, 25)
const STARTER_GUILD_HALL_CX = 26.0;
const STARTER_GUILD_HALL_CZ = 25.0;
const STARTER_GUILD_HALL_HALF_X = 8.2;
const STARTER_GUILD_HALL_HALF_Z = 9.8;
const STARTER_GUILD_HALL_CORNER_R = 1.8;
const STARTER_GUILD_HALL_BLEND_M = 2.8;
const STARTER_GUILD_HALL_TARGET_Y = 6.50;

// Canonical 12 World Labyrinth Rift Stone Gates
const CANONICAL_LABYRINTH_GATE_SITES = Object.freeze([
  { id: 'gate_mill_gorge_starter_rift', x: -16.5, z: -15.5, fixedY: 9.50, flatR: 2.35, blendM: 1.15 },
  { id: 'gate_goblin_outpost_warren', x: -108.0, z: -84.0, fixedY: null, flatR: 3.50, blendM: 2.40 },
  { id: 'gate_emerald_grove_root_sanctum', x: 242.0, z: 44.0, fixedY: null, flatR: 3.50, blendM: 2.40 },
  { id: 'gate_myconid_spore_catacomb', x: -66.0, z: 236.0, fixedY: null, flatR: 3.50, blendM: 2.40 },
  { id: 'gate_sunken_abbey_bell_vault', x: -158.0, z: 118.0, fixedY: null, flatR: 3.50, blendM: 2.40 },
  { id: 'gate_high_town_undercity', x: 186.0, z: -92.0, fixedY: null, flatR: 3.50, blendM: 2.20 },
  { id: 'gate_blackwake_abyssal_siphon', x: -278.0, z: 146.0, fixedY: null, flatR: 3.50, blendM: 2.40 },
  { id: 'gate_copperanvil_deep_furnace', x: -218.0, z: -194.0, fixedY: null, flatR: 3.50, blendM: 2.40 },
  { id: 'gate_silverwatch_trial_keep', x: 164.0, z: 152.0, fixedY: null, flatR: 3.50, blendM: 2.20 },
  { id: 'gate_frostridge_mirror_glacier', x: 176.0, z: -286.0, fixedY: null, flatR: 3.50, blendM: 2.40 },
  { id: 'gate_starfall_floating_aincrad', x: 264.0, z: -196.0, fixedY: null, flatR: 3.50, blendM: 2.40 },
  { id: 'gate_abyss_cinder_aincrad_citadel', x: -18.0, z: -306.0, fixedY: null, flatR: 3.50, blendM: 2.20 },
]);

// V18 Subterranean Ecosystem Stratum Metadata (Floors 1..6)
const SUBTERRANEAN_STRATUM_CATALOG = Object.freeze({
  1: Object.freeze({
    floor: 1,
    stratumId: 'stratum_01_sunlit_sunken_catacombs',
    nameZh: '采光墓廊菇坡',
    nominalDepthM: -22,
    skylightMode: 'sunbeam_dust_motes',
  }),
  2: Object.freeze({
    floor: 2,
    stratumId: 'stratum_02_underground_aqueduct_watermill',
    nameZh: '暗河潮汐船窖',
    nominalDepthM: -44,
    skylightMode: 'sunbeam_water_caustics',
  }),
  3: Object.freeze({
    floor: 3,
    stratumId: 'stratum_03_geothermal_conservatory_and_ice_vent',
    nameZh: '地热冰窟花房',
    nominalDepthM: -66,
    skylightMode: 'geothermal_steam_glow',
  }),
  4: Object.freeze({
    floor: 4,
    stratumId: 'stratum_04_dwarven_masonry_and_sunken_garrison',
    nameZh: '石廊沉陷营房',
    nominalDepthM: -88,
    skylightMode: 'amber_forge_shaft',
  }),
  5: Object.freeze({
    floor: 5,
    stratumId: 'stratum_05_sunken_golden_country_and_sealed_chapel',
    nameZh: '沉没青铜古庄',
    nominalDepthM: -110,
    skylightMode: 'golden_bioluminescent_well',
  }),
  6: Object.freeze({
    floor: 6,
    stratumId: 'stratum_06_primordial_mana_summoning_core',
    nameZh: '魔晶地幔尖塔',
    nominalDepthM: -136,
    skylightMode: 'arcane_mana_upglow',
  }),
});

// V18 12 Causally Sited Surface-to-Labyrinth Sunken Ruin Entrances & Skylight Shaft Blueprints
const LABYRINTH_SURFACE_ENTRANCE_BLUEPRINTS = Object.freeze([
  Object.freeze({
    id: 'labyrinth_01_old_capital_sunken_necropolis',
    index: 1,
    nameZh: '旧王都郊外下沉墓园',
    nameEn: 'Old Royal Capital Outskirts Sunken Necropolis',
    archetypeType: 'sunken_necropolis_stairwell',
    stoneTheme: 'royal_limestone_moss',
    octagonal: true,
    targetStratumFloor: 1,
    sagaThreadId: 'saga_12_four_companions_campfire_hotpot_memories',
    targetX: 195,
    targetZ: 255,
    searchRx: 120,
    searchRz: 120,
    prefZones: Object.freeze(['alluvial_plain']),
    rimRadiusM: 13.5,
    sunkenPlazaRadiusM: 8.75,
    skylightShaftRadiusM: 3.25,
    blendM: 11.5,
    sunkenDepthM: 1.50,
    shaftLipDepthM: 1.00,
    causalLoreZh: '晨辉王都西北郊冲积石灰岩台地塌陷形成的八角下沉古墓庭院，采光天井直通第一生态层行走菇草坡与前辈冒险团篝火旧址。',
    cameraCaptionZh: '旧王都郊外八角下沉石阶墓园与采光天井遗迹全景',
  }),
  Object.freeze({
    id: 'labyrinth_02_emerald_giant_root_cavern',
    index: 2,
    nameZh: '翠环巨树根窟',
    nameEn: 'Emerald Bough Colossal Tree-Root Cavern',
    archetypeType: 'colossal_tree_root_sinkhole',
    stoneTheme: 'sylvan_travertine_root',
    octagonal: false,
    targetStratumFloor: 1,
    sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
    targetX: 835,
    targetZ: 275,
    searchRx: 140,
    searchRz: 140,
    prefZones: Object.freeze(['rolling_hills', 'alluvial_plain']),
    rimRadiusM: 14.0,
    sunkenPlazaRadiusM: 9.0,
    skylightShaftRadiusM: 3.5,
    blendM: 12.0,
    sunkenDepthM: 2.00,
    shaftLipDepthM: 1.25,
    causalLoreZh: '翠环丘陵古母树盘根包裹的石灰华溶洞天坑，林间天光顺着粗壮树根照入迷宫浅层廊道并连通石化峡谷银镜坊支脉。',
    cameraCaptionZh: '翠环林间巨树盘根溶洞天坑与青苔石灰华阶梯入口',
  }),
  Object.freeze({
    id: 'labyrinth_03_sunken_bell_black_marsh_aqueduct',
    index: 3,
    nameZh: '沉钟黑沼古渠',
    nameEn: 'Sunken-Bell Black-Marsh Ancient Aqueduct',
    archetypeType: 'submerged_marsh_aqueduct_sluice',
    stoneTheme: 'black_marsh_wet_slate',
    octagonal: true,
    targetStratumFloor: 2,
    sagaThreadId: 'saga_09_slime_aqueduct_purification_project',
    targetX: -280,
    targetZ: 360,
    searchRx: 140,
    searchRz: 140,
    prefZones: Object.freeze(['rolling_hills', 'alluvial_plain']),
    rimRadiusM: 13.5,
    sunkenPlazaRadiusM: 8.5,
    skylightShaftRadiusM: 3.25,
    blendM: 11.5,
    sunkenDepthM: 1.75,
    shaftLipDepthM: 1.25,
    causalLoreZh: '沉钟黑沼外缘的古代排洪石渠沉降闸口，净水史莱姆群沿着青灰板岩暗渠在第二生态层暗河与地表湿地之间循环滤水。',
    cameraCaptionZh: '沉钟黑沼青灰板岩下沉净水古渠闸井与阶梯渠口',
  }),
  Object.freeze({
    id: 'labyrinth_04_greysail_sea_cave_smuggler_shaft',
    index: 4,
    nameZh: '灰帆海蚀暗河天井',
    nameEn: 'Greysail Sea-Eroded Smuggler Skylight Shaft',
    archetypeType: 'coastal_sea_cave_skylight',
    stoneTheme: 'coastal_barnacle_sandstone',
    octagonal: false,
    targetStratumFloor: 2,
    sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
    targetX: -185,
    targetZ: 690,
    searchRx: 220,
    searchRz: 180,
    minHAboveSea: 1.1,
    prefZones: Object.freeze(['ocean_coast', 'rolling_hills', 'alluvial_plain']),
    rimRadiusM: 13.5,
    sunkenPlazaRadiusM: 8.5,
    skylightShaftRadiusM: 3.25,
    blendM: 11.5,
    sunkenDepthM: 2.00,
    shaftLipDepthM: 1.25,
    causalLoreZh: '南洋海岬风化砂岩坍塌形成的海蚀天窗竖井，底部暗河直通第二生态层潮汐淹水船匠地窖与寄居宝箱怪养殖暗湾。',
    cameraCaptionZh: '南海岸风化砂岩海蚀塌陷天井与走私暗河石阶栈口',
  }),
  Object.freeze({
    id: 'labyrinth_05_mistfen_geothermal_glass_sinkhole',
    index: 5,
    nameZh: '迷雾泥沼地热花房塌陷坑',
    nameEn: 'Mistfen Geothermal Conservatory Sinkhole',
    archetypeType: 'geothermal_glass_conservatory_pit',
    stoneTheme: 'mistfen_warm_brick_slate',
    octagonal: true,
    targetStratumFloor: 3,
    sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
    targetX: 375,
    targetZ: 215,
    searchRx: 140,
    searchRz: 140,
    prefZones: Object.freeze(['alluvial_plain', 'rolling_hills']),
    rimRadiusM: 13.0,
    sunkenPlazaRadiusM: 8.25,
    skylightShaftRadiusM: 3.0,
    blendM: 11.0,
    sunkenDepthM: 1.50,
    shaftLipDepthM: 1.00,
    causalLoreZh: '温润低地与芦苇药泽交界处的地热蒸汽塌陷花坛井，暖湿气流滋养着下方第三生态层拱顶铸铁玻璃花房与曼德拉草苗床。',
    cameraCaptionZh: '迷雾低地恒温蒸汽塌陷石砌花坛井与采光穹顶基座',
  }),
  Object.freeze({
    id: 'labyrinth_06_frostspine_avalanche_ice_crevasse',
    index: 6,
    nameZh: '霜脊冰川雪崩竖井',
    nameEn: 'Frostspine Glacial Avalanche Ice Crevasse',
    archetypeType: 'glacial_avalanche_ice_shaft',
    stoneTheme: 'frostspine_granite_blue_ice',
    octagonal: false,
    targetStratumFloor: 3,
    sagaThreadId: 'saga_08_almiraj_courier_camel_blizzard_rescue',
    targetX: 65,
    targetZ: -940,
    searchRx: 220,
    searchRz: 200,
    maxCliff: 0.74,
    maxRel: 13.0,
    prefZones: Object.freeze(['snow_mountain', 'alpine_mountain']),
    rimRadiusM: 14.0,
    sunkenPlazaRadiusM: 8.75,
    skylightShaftRadiusM: 3.5,
    blendM: 12.0,
    sunkenDepthM: 2.00,
    shaftLipDepthM: 1.25,
    causalLoreZh: '霜脊永久雪线之上的万年蓝冰与板岩断层竖井，一角兔信使常借此避风竖井往返地表雪山商道与第三生态层冰封猎人木屋。',
    cameraCaptionZh: '霜脊雪线蓝冰花岗岩塌陷竖井与积雪残垣入口',
  }),
  Object.freeze({
    id: 'labyrinth_07_dwarven_geothermal_fissure',
    index: 7,
    nameZh: '矮人地热裂谷',
    nameEn: 'Dwarven Geothermal Fault Fissure',
    archetypeType: 'dwarven_geothermal_fault_fissure',
    stoneTheme: 'dwarven_iron_basalt',
    octagonal: true,
    targetStratumFloor: 4,
    sagaThreadId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    targetX: -770,
    targetZ: 155,
    searchRx: 190,
    searchRz: 190,
    maxCliff: 0.72,
    maxRel: 12.0,
    prefZones: Object.freeze(['alpine_mountain', 'rolling_hills']),
    rimRadiusM: 14.5,
    sunkenPlazaRadiusM: 9.25,
    skylightShaftRadiusM: 3.5,
    blendM: 12.0,
    sunkenDepthM: 2.00,
    shaftLipDepthM: 1.25,
    causalLoreZh: '西境铜砧赤岩高山的地热断层石匠井台，玄武岩燕尾榫护墙直达第四生态层矮人自愈回廊与初代石匠行会遗址。',
    cameraCaptionZh: '铜砧高山矮人包铁玄武岩地热裂谷井台与阶梯甬道',
  }),
  Object.freeze({
    id: 'labyrinth_08_ironthorn_border_sunken_redoubt',
    index: 8,
    nameZh: '铁荆北关沉陷卫戍堡井',
    nameEn: 'Ironthorn Northern Pass Sunken Redoubt Well',
    archetypeType: 'sunken_frontier_garrison_well',
    stoneTheme: 'ironthorn_fortress_ashlar',
    octagonal: true,
    targetStratumFloor: 4,
    sagaThreadId: 'saga_03_living_armor_old_veteran',
    targetX: 75,
    targetZ: -630,
    searchRx: 150,
    searchRz: 150,
    prefZones: Object.freeze(['alpine_mountain', 'rolling_hills']),
    rimRadiusM: 14.0,
    sunkenPlazaRadiusM: 9.0,
    skylightShaftRadiusM: 3.25,
    blendM: 11.5,
    sunkenDepthM: 2.00,
    shaftLipDepthM: 1.25,
    causalLoreZh: '铁荆霜关东侧高山隘口四十年前地陷遗留的方形瓮城天井，石阶之下即为第四生态层半塌卫戍营房与独臂活动铠甲巡逻廊。',
    cameraCaptionZh: '铁荆北关沉陷卫戍瓮城石阶广场与深井垛口',
  }),
  Object.freeze({
    id: 'labyrinth_09_faulted_plateau_golden_ancient_well',
    index: 9,
    nameZh: '断层高原黄金古井',
    nameEn: 'Faulted Plateau Golden Country Ancient Well',
    archetypeType: 'octagonal_golden_country_ancient_well',
    stoneTheme: 'golden_sun_dolomite',
    octagonal: true,
    targetStratumFloor: 5,
    sagaThreadId: 'saga_01_golden_country_chef',
    targetX: -495,
    targetZ: -280,
    searchRx: 150,
    searchRz: 150,
    prefZones: Object.freeze(['high_plateau']),
    rimRadiusM: 15.0,
    sunkenPlazaRadiusM: 9.75,
    skylightShaftRadiusM: 3.75,
    blendM: 12.5,
    sunkenDepthM: 2.00,
    shaftLipDepthM: 1.25,
    causalLoreZh: '西北苍风断层高原腹地的三百年前古王国主采光金石八角井，井底辉光竖井贯通第五生态层沉没黄金乡地热麦田与御厨田庄。',
    cameraCaptionZh: '苍风断层高原八角金纹白云岩下沉古井与采光圣坛',
  }),
  Object.freeze({
    id: 'labyrinth_10_ravencrown_sealed_bronze_catacomb',
    index: 10,
    nameZh: '鸦冠断崖青铜封门深井',
    nameEn: 'Ravencrown Crag Sealed Bronze-Gate Catacomb',
    archetypeType: 'sealed_bronze_gate_catacomb',
    stoneTheme: 'sealed_bronze_slate',
    octagonal: true,
    targetStratumFloor: 5,
    sagaThreadId: 'saga_06_dullahan_seventh_general_oath',
    targetX: 55,
    targetZ: -175,
    searchRx: 130,
    searchRz: 130,
    prefZones: Object.freeze(['rolling_hills']),
    rimRadiusM: 13.5,
    sunkenPlazaRadiusM: 8.75,
    skylightShaftRadiusM: 3.25,
    blendM: 11.5,
    sunkenDepthM: 1.75,
    shaftLipDepthM: 1.25,
    causalLoreZh: '鸦冠边城西北断崖丘陵间的百年前深渊封门旧址，熔断的青铜残垣环抱竖井，直通第五生态层沉没白百合礼拜堂与杜拉汉誓约厅。',
    cameraCaptionZh: '鸦冠断崖熔断青铜封门下沉广场与礼拜堂深井口',
  }),
  Object.freeze({
    id: 'labyrinth_11_starfall_mesa_astrolabe_chasm',
    index: 11,
    nameZh: '陨星台地观星坠落天坑',
    nameEn: 'Starfall Mesa Fallen Astrolabe Chasm',
    archetypeType: 'fallen_astrolabe_crater_shaft',
    stoneTheme: 'starfall_astral_marble',
    octagonal: false,
    targetStratumFloor: 6,
    sagaThreadId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
    targetX: 595,
    targetZ: -220,
    searchRx: 150,
    searchRz: 150,
    prefZones: Object.freeze(['rolling_hills', 'high_plateau']),
    rimRadiusM: 14.5,
    sunkenPlazaRadiusM: 9.25,
    skylightShaftRadiusM: 3.5,
    blendM: 12.0,
    sunkenDepthM: 2.00,
    shaftLipDepthM: 1.25,
    causalLoreZh: '东北晴川与星露高地之间由远古浮空星盘残骸坠落砸穿的环形石阶天坑，连通深层星象官龙语膳房与第六生态层上缘裂隙。',
    cameraCaptionZh: '东北陨星高地环形坠落星盘石阶天坑与深渊井口',
  }),
  Object.freeze({
    id: 'labyrinth_12_cindercrown_volcanic_mana_abyss',
    index: 12,
    nameZh: '烬冠火山魔晶深渊',
    nameEn: 'Cindercrown Volcanic Mana-Crystal Abyss',
    archetypeType: 'volcanic_mana_crystal_abyss',
    stoneTheme: 'cindercrown_mana_obsidian',
    octagonal: false,
    targetStratumFloor: 6,
    sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
    targetX: 870,
    targetZ: -455,
    searchRx: 200,
    searchRz: 190,
    maxCliff: 0.72,
    maxRel: 12.5,
    prefZones: Object.freeze(['active_volcano']),
    rimRadiusM: 15.0,
    sunkenPlazaRadiusM: 9.75,
    skylightShaftRadiusM: 3.75,
    blendM: 12.5,
    sunkenDepthM: 2.00,
    shaftLipDepthM: 1.25,
    causalLoreZh: '东北烬冠活火山外环玄武岩台地上涌动青紫魔晶辉光的坍缩深渊井，直抵第六生态层魔网核心与异界学者星野观星尖塔书斋。',
    cameraCaptionZh: '烬冠火山外环玄武岩魔晶深渊下沉祭坛与辉光竖井',
  }),
]);

/* ============================================================================
 * Math Helpers
 * ========================================================================== */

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

function roadbedWeight(seg, t, ratio, shoulder, weight) {
  if (seg.isBridgeSpan) return 0;
  const bank = lerp(seg.bankA ?? 6, seg.bankB ?? 6, t);
  return weight * smootherstep(0, 6, bank) * (1 - smoothstep(.78, shoulder, ratio));
}

function smootherstep(edge0, edge1, x) {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function cosineFalloff(distOverEdge, blendSpan) {
  if (distOverEdge <= 0) return 1.0;
  if (distOverEdge >= blendSpan || blendSpan <= 1e-5) return 0.0;
  return 0.5 * (1.0 + Math.cos((distOverEdge / blendSpan) * Math.PI));
}

function roundedBoxOuterDist(px, pz, cx, cz, halfX, halfZ, cornerR) {
  const r = Math.min(cornerR, halfX, halfZ);
  const dx = Math.abs(px - cx) - (halfX - r);
  const dz = Math.abs(pz - cz) - (halfZ - r);
  const ox = dx > 0 ? dx : 0;
  const oz = dz > 0 ? dz : 0;
  return Math.sqrt(ox * ox + oz * oz) - r;
}

function evalLabyrinthCollarMetric(wx, wz, cx, cz, octagonal, phaseRad, sunkenR, rimR, blendM) {
  const dx = wx - cx;
  const dz = wz - cz;
  const euclid = Math.hypot(dx, dz);
  if (euclid <= 1e-6) return 0.0;
  if (octagonal) {
    const ax = Math.abs(dx);
    const az = Math.abs(dz);
    const oct = Math.max(ax, az, (ax + az) * 0.70710678);
    const innerMetric = oct * 0.80 + euclid * 0.20;
    const outerFade = smoothstep(rimR, rimR + blendM * 0.75, euclid);
    return lerp(innerMetric, euclid, outerFade);
  }
  const ang = Math.atan2(dz, dx);
  const warp = 1.0 + 0.052 * Math.sin(ang * 3.0 + phaseRad) + 0.032 * Math.cos(ang * 5.0 - phaseRad * 0.7);
  const fade = smoothstep(sunkenR, rimR + blendM * 0.65, euclid);
  return euclid / lerp(warp, 1.0, fade);
}

function distSqToRiverSeg(px, pz, seg) {
  const wx = px - seg.ax;
  const wz = pz - seg.az;
  let t = (wx * seg.vx + wz * seg.vz) * seg.invLenSq;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const dx = wx - seg.vx * t;
  const dz = wz - seg.vz * t;
  return dx * dx + dz * dz;
}

function projectToSegT(px, pz, seg) {
  const wx = px - seg.ax;
  const wz = pz - seg.az;
  let t = (wx * seg.vx + wz * seg.vz) * seg.invLenSq;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  return t;
}

function distSqToRoadSeg(px, pz, seg) {
  const wx = px - seg.ax;
  const wz = pz - seg.az;
  let t = (wx * seg.vx + wz * seg.vz) * seg.invLenSq;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const dx = wx - seg.vx * t;
  const dz = wz - seg.vz * t;
  return dx * dx + dz * dz;
}

function distToSegmentOnly(px, pz, ax, az, bx, bz) {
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
  const dx = px - (ax + vx * t);
  const dz = pz - (az + vz * t);
  return Math.sqrt(dx * dx + dz * dz);
}

function boxSignedDist2D(px, pz, minX, minZ, maxX, maxZ) {
  const cx = (minX + maxX) * 0.5;
  const cz = (minZ + maxZ) * 0.5;
  const hx = (maxX - minX) * 0.5;
  const hz = (maxZ - minZ) * 0.5;
  const dx = Math.abs(px - cx) - hx;
  const dz = Math.abs(pz - cz) - hz;
  const outX = dx > 0 ? dx : 0;
  const outZ = dz > 0 ? dz : 0;
  const outside = Math.sqrt(outX * outX + outZ * outZ);
  const inside = Math.min(Math.max(dx, dz), 0);
  return outside + inside;
}

const HEX_BYTE_LUT = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, '0'));

function rgbIntsToHex(r, g, b) {
  const ri = r < 0 ? 0 : r > 255 ? 255 : (r + 0.5) | 0;
  const gi = g < 0 ? 0 : g > 255 ? 255 : (g + 0.5) | 0;
  const bi = b < 0 ? 0 : b > 255 ? 255 : (b + 0.5) | 0;
  return '#' + HEX_BYTE_LUT[ri] + HEX_BYTE_LUT[gi] + HEX_BYTE_LUT[bi];
}

/* ============================================================================
 * 1. SeededRNG — Deterministic String-Seeded sfc32 PRNG
 * ========================================================================== */

export class SeededRNG {
  constructor(seedString = 'cinder-crown-v7') {
    this.seedString = String(seedString ?? 'cinder-crown-v7');
    const h = SeededRNG.hashString128(this.seedString);
    this._a = h[0];
    this._b = h[1];
    this._c = h[2];
    this._d = h[3];
    for (let i = 0; i < 12; i++) this.next();
  }

  static hashString128(str) {
    let h1 = 1779033703;
    let h2 = 3144134277;
    let h3 = 1013904242;
    let h4 = 2773480762;
    for (let i = 0; i < str.length; i++) {
      const k = str.charCodeAt(i);
      h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
      h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
      h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
      h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
    }
    h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
    h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
    h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
    h4 = h2 ^ (h4 >>> 19);
    h4 = Math.imul(h4, 2716044179);
    return [(h1 ^ h2 ^ h3 ^ h4) >>> 0, (h2 ^ h1) >>> 0, (h3 ^ h1) >>> 0, (h4 ^ h1) >>> 0];
  }

  static hashCoords(seedInt, x, z, salt = 0) {
    let h = (seedInt ^ Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(salt | 0, 1442695041)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  next() {
    this._a >>>= 0;
    this._b >>>= 0;
    this._c >>>= 0;
    this._d >>>= 0;
    let t = (this._a + this._b) | 0;
    this._a = this._b ^ (this._b >>> 9);
    this._b = (this._c + (this._c << 3)) | 0;
    this._c = (this._c << 21) | (this._c >>> 11);
    this._d = (this._d + 1) | 0;
    t = (t + this._d) | 0;
    this._c = (this._c + t) | 0;
    return (t >>> 0) / 4294967296;
  }

  float() {
    return this.next();
  }

  range(min, max) {
    return min + (max - min) * this.next();
  }

  int(min, max) {
    const lo = Math.ceil(min);
    const hi = Math.floor(max);
    return lo + Math.floor(this.next() * (hi - lo + 1));
  }

  chance(probability = 0.5) {
    return this.next() < probability;
  }

  pick(arr) {
    if (!arr || arr.length === 0) return undefined;
    return arr[Math.floor(this.next() * arr.length)];
  }

  shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  fork(subKey) {
    return new SeededRNG(`${this.seedString}::${subKey}`);
  }
}

/* ============================================================================
 * 2. SimplexNoise2D — Deterministic 2D & 3D Simplex + Multi-Octave Domain Warp
 * ========================================================================== */

const GRAD3_X = new Int8Array([1, -1, 1, -1, 1, -1, 1, -1, 0, 0, 0, 0]);
const GRAD3_Y = new Int8Array([1, 1, -1, -1, 0, 0, 0, 0, 1, -1, 1, -1]);
const GRAD3_Z = new Int8Array([0, 0, 0, 0, 1, 1, -1, -1, 1, 1, -1, -1]);

const F2 = 0.5 * (Math.sqrt(3.0) - 1.0);
const G2 = (3.0 - Math.sqrt(3.0)) / 6.0;
const F3 = 1.0 / 3.0;
const G3 = 1.0 / 6.0;

export class SimplexNoise2D {
  constructor(seedOrRng = 'cinder-crown-v7') {
    const rng = seedOrRng instanceof SeededRNG ? seedOrRng : new SeededRNG(String(seedOrRng));
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) p[i] = i;
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(rng.next() * (i + 1));
      const tmp = p[i];
      p[i] = p[j];
      p[j] = tmp;
    }
    this.perm = new Uint8Array(512);
    this.permMod12 = new Uint8Array(512);
    for (let i = 0; i < 512; i++) {
      this.perm[i] = p[i & 255];
      this.permMod12[i] = this.perm[i] % 12;
    }
  }

  noise2D(xin, yin) {
    const perm = this.perm;
    const permMod12 = this.permMod12;

    const s = (xin + yin) * F2;
    const i = Math.floor(xin + s);
    const j = Math.floor(yin + s);
    const t = (i + j) * G2;
    const x0 = xin - (i - t);
    const y0 = yin - (j - t);

    let i1 = 0;
    let j1 = 1;
    if (x0 > y0) {
      i1 = 1;
      j1 = 0;
    }

    const x1 = x0 - i1 + G2;
    const y1 = y0 - j1 + G2;
    const x2 = x0 - 1.0 + 2.0 * G2;
    const y2 = y0 - 1.0 + 2.0 * G2;

    const ii = i & 255;
    const jj = j & 255;

    let n0 = 0;
    let t0 = 0.5 - x0 * x0 - y0 * y0;
    if (t0 >= 0) {
      const gi0 = permMod12[ii + perm[jj]];
      t0 *= t0;
      n0 = t0 * t0 * (GRAD3_X[gi0] * x0 + GRAD3_Y[gi0] * y0);
    }

    let n1 = 0;
    let t1 = 0.5 - x1 * x1 - y1 * y1;
    if (t1 >= 0) {
      const gi1 = permMod12[ii + i1 + perm[jj + j1]];
      t1 *= t1;
      n1 = t1 * t1 * (GRAD3_X[gi1] * x1 + GRAD3_Y[gi1] * y1);
    }

    let n2 = 0;
    let t2 = 0.5 - x2 * x2 - y2 * y2;
    if (t2 >= 0) {
      const gi2 = permMod12[ii + 1 + perm[jj + 1]];
      t2 *= t2;
      n2 = t2 * t2 * (GRAD3_X[gi2] * x2 + GRAD3_Y[gi2] * y2);
    }

    return 70.0 * (n0 + n1 + n2);
  }

  noise3D(xin, yin, zin) {
    const perm = this.perm;
    const permMod12 = this.permMod12;

    const s = (xin + yin + zin) * F3;
    const i = Math.floor(xin + s);
    const j = Math.floor(yin + s);
    const k = Math.floor(zin + s);
    const t = (i + j + k) * G3;
    const x0 = xin - (i - t);
    const y0 = yin - (j - t);
    const z0 = zin - (k - t);

    let i1, j1, k1, i2, j2, k2;
    if (x0 >= y0) {
      if (y0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 1; k2 = 0; }
      else if (x0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 0; k2 = 1; }
      else { i1 = 0; j1 = 0; k1 = 1; i2 = 1; j2 = 0; k2 = 1; }
    } else {
      if (y0 < z0) { i1 = 0; j1 = 0; k1 = 1; i2 = 0; j2 = 1; k2 = 1; }
      else if (x0 < z0) { i1 = 0; j1 = 1; k1 = 0; i2 = 0; j2 = 1; k2 = 1; }
      else { i1 = 0; j1 = 1; k1 = 0; i2 = 1; j2 = 1; k2 = 0; }
    }

    const x1 = x0 - i1 + G3;
    const y1 = y0 - j1 + G3;
    const z1 = z0 - k1 + G3;
    const x2 = x0 - i2 + 2.0 * G3;
    const y2 = y0 - j2 + 2.0 * G3;
    const z2 = z0 - k2 + 2.0 * G3;
    const x3 = x0 - 1.0 + 3.0 * G3;
    const y3 = y0 - 1.0 + 3.0 * G3;
    const z3 = z0 - 1.0 + 3.0 * G3;

    const ii = i & 255;
    const jj = j & 255;
    const kk = k & 255;

    let n0 = 0;
    let tt0 = 0.6 - x0 * x0 - y0 * y0 - z0 * z0;
    if (tt0 >= 0) {
      const gi = permMod12[ii + perm[jj + perm[kk]]];
      tt0 *= tt0;
      n0 = tt0 * tt0 * (GRAD3_X[gi] * x0 + GRAD3_Y[gi] * y0 + GRAD3_Z[gi] * z0);
    }

    let n1 = 0;
    let tt1 = 0.6 - x1 * x1 - y1 * y1 - z1 * z1;
    if (tt1 >= 0) {
      const gi = permMod12[ii + i1 + perm[jj + j1 + perm[kk + k1]]];
      tt1 *= tt1;
      n1 = tt1 * tt1 * (GRAD3_X[gi] * x1 + GRAD3_Y[gi] * y1 + GRAD3_Z[gi] * z1);
    }

    let n2 = 0;
    let tt2 = 0.6 - x2 * x2 - y2 * y2 - z2 * z2;
    if (tt2 >= 0) {
      const gi = permMod12[ii + i2 + perm[jj + j2 + perm[kk + k2]]];
      tt2 *= tt2;
      n2 = tt2 * tt2 * (GRAD3_X[gi] * x2 + GRAD3_Y[gi] * y2 + GRAD3_Z[gi] * z2);
    }

    let n3 = 0;
    let tt3 = 0.6 - x3 * x3 - y3 * y3 - z3 * z3;
    if (tt3 >= 0) {
      const gi = permMod12[ii + 1 + perm[jj + 1 + perm[kk + 1]]];
      tt3 *= tt3;
      n3 = tt3 * tt3 * (GRAD3_X[gi] * x3 + GRAD3_Y[gi] * y3 + GRAD3_Z[gi] * z3);
    }

    return 32.0 * (n0 + n1 + n2 + n3);
  }

  fbm2D(x, z, octaves = 4, lacunarity = 2.0, gain = 0.5) {
    let sum = 0;
    let amp = 1.0;
    let freq = 1.0;
    let norm = 0;
    for (let o = 0; o < octaves; o++) {
      sum += amp * this.noise2D(x * freq, z * freq);
      norm += amp;
      amp *= gain;
      freq *= lacunarity;
    }
    return norm > 0 ? sum / norm : 0;
  }

  fbm3D(x, y, z, octaves = 3, lacunarity = 2.0, gain = 0.5) {
    let sum = 0;
    let amp = 1.0;
    let freq = 1.0;
    let norm = 0;
    for (let o = 0; o < octaves; o++) {
      sum += amp * this.noise3D(x * freq, y * freq, z * freq);
      norm += amp;
      amp *= gain;
      freq *= lacunarity;
    }
    return norm > 0 ? sum / norm : 0;
  }

  ridged2D(x, z, octaves = 4, lacunarity = 2.1, gain = 0.52) {
    let sum = 0;
    let amp = 0.5;
    let freq = 1.0;
    let weight = 1.0;
    let norm = 0;
    for (let o = 0; o < octaves; o++) {
      let sig = 1.0 - Math.abs(this.noise2D(x * freq, z * freq));
      sig *= sig;
      sig *= weight;
      weight = clamp(sig * 2.0, 0, 1);
      sum += sig * amp;
      norm += amp;
      amp *= gain;
      freq *= lacunarity;
    }
    return norm > 0 ? sum / norm : 0;
  }

  warpedFbm2D(x, z, warpAmp = 10.0, freq = 0.012, octaves = 3) {
    const wx = x + this.noise2D(x * freq * 0.7 + 19.3, z * freq * 0.7 - 7.1) * warpAmp;
    const wz = z + this.noise2D(x * freq * 0.7 - 41.7, z * freq * 0.7 + 23.9) * warpAmp;
    return this.fbm2D(wx * freq, wz * freq, octaves);
  }

  domainWarpedRidged2D(x, z, warpAmp = 28.0, freq = 0.0085, octaves = 3) {
    const qx = this.noise2D(x * freq * 0.55 + 13.7, z * freq * 0.55 - 29.1);
    const qz = this.noise2D(x * freq * 0.55 - 37.4, z * freq * 0.55 + 17.8);
    const wx = x + qx * warpAmp;
    const wz = z + qz * warpAmp;
    return this.ridged2D(wx * freq, wz * freq, octaves, 2.08, 0.5);
  }
}

/* ============================================================================
 * 2B. LandformArchetypeBase & 10 Macro Continent Landform Field Archetypes
 * ========================================================================== */

const VORONOI_CELL_M = 216.0;
const VORONOI_INV_CELL_M = 1.0 / VORONOI_CELL_M;
const VORONOI_MIN_M = -1728.0;
const VORONOI_DIM = 17; // Covers [-1728m .. +1944m] seamlessly across +-1408m
const VORONOI_TOTAL = VORONOI_DIM * VORONOI_DIM;

const PROTECTED_MACRO_QUEST_SITES = Object.freeze([
  { x: 0, z: 0, r: 96 },
  { x: 168, z: -96, r: 96 },
  { x: -152, z: 128, r: 88 },
  { x: -116, z: -92, r: 80 },
  { x: 152, z: 144, r: 88 },
  { x: -24, z: -316, r: 98 },
  { x: -245, z: 45, r: 62 },
  { x: -220, z: -195, r: 62 },
  { x: 95, z: 185, r: 58 },
  { x: 265, z: -210, r: 62 },
  { x: 235, z: 35, r: 62 },
  { x: -75, z: 235, r: 58 },
  { x: 75, z: -135, r: 56 },
  { x: -295, z: 165, r: 56 },
  { x: 35, z: -205, r: 56 },
  { x: -165, z: -255, r: 56 },
  { x: 185, z: -285, r: 56 },
  { x: 255, z: 195, r: 56 },
]);

const SCRATCH_VOR_EVAL = {
  archIdx: 0,
  secondIdx: 0,
  edgeBlend: 1.0,
  seedX: 0.0,
  seedZ: 0.0,
  phase: 0.0,
  dist1: 0.0,
};

const SCRATCH_ARCH_MOD = {
  height: 6.0,
  cliffiness: 0.2,
  landformCode: 0,
};

export class LandformArchetypeBase {
  constructor(config = {}) {
    this.id = String(config.id || 'rolling_golden_downs');
    this.className = this.constructor.name;
    this.landformCode = Number(config.landformCode ?? 0);
    this.legacyLandformCode = Number(config.legacyLandformCode ?? 0);
    this.nameZh = String(config.nameZh || '宏观地貌场域');
    this.nameEn = String(config.nameEn || 'Macro Landform Field');
    this.arenaStyle = String(config.arenaStyle || 'open_amphitheater');
    this.supportsGrandArena = config.supportsGrandArena !== false;
    this.preferredBiomes = Array.isArray(config.preferredBiomes) ? Object.freeze([...config.preferredBiomes]) : Object.freeze([]);
    this.typicalDiameterRangeM = Object.freeze(config.typicalDiameterRangeM || [84, 126]);
    this.descriptionZh = String(config.descriptionZh || '');
  }

  modulateTerrain(wx, wz, baseHeight, baseCliffiness, graph, weight, cellPhase, out) {
    out.height = baseHeight;
    out.cliffiness = baseCliffiness;
    out.landformCode = this.legacyLandformCode;
    return out;
  }

  shapeGrandArenaHeight(dx, dz, dist, site, naturalH, naturalCliff, out) {
    const flatR = site.flatRadiusM;
    const rimR = site.rimRadiusM;
    const blendEndR = site.blendRadiusM;
    if (dist >= blendEndR) {
      out.height = naturalH;
      out.cliffiness = naturalCliff;
      return false;
    }

    if (dist <= flatR) {
      const microRipple = Math.sin(dx * 0.05 + site.phase) * Math.cos(dz * 0.05 - site.phase) * 0.05;
      out.height = site.baseY + microRipple;
      out.cliffiness = 0.04;
      return true;
    }

    if (dist <= rimR) {
      const rimT = (dist - flatR) / Math.max(1.0, rimR - flatR);
      const archCrown = Math.sin(rimT * Math.PI);
      const ang = Math.atan2(dz, dx);
      const gateOpen = 1.0 - smoothstep(0.68, 0.98, Math.cos(ang - site.approachYaw));
      const targetRimH = site.baseY + site.rimHeightDeltaM * archCrown * gateOpen;
      const blendNat = smoothstep(0.35, 1.0, rimT) * 0.35;
      out.height = lerp(targetRimH, naturalH, blendNat);
      out.cliffiness = clamp(Math.abs(site.rimHeightDeltaM) * 0.22 * gateOpen + naturalCliff * 0.25, 0.08, 0.86);
      return true;
    }

    const outerW = cosineFalloff(dist - rimR, blendEndR - rimR);
    out.height = lerp(naturalH, site.baseY, outerW * 0.72);
    out.cliffiness = lerp(naturalCliff, 0.14, outerW * 0.65);
    return true;
  }
}

export class SteppedLimestoneTerraces extends LandformArchetypeBase {
  constructor() {
    super({
      id: LANDFORMS.STEPPED_LIMESTONE_TERRACES,
      landformCode: 9,
      legacyLandformCode: 1,
      nameZh: '喀斯特钙华阶梯台地',
      nameEn: 'Stepped Karst Travertine Terraces',
      arenaStyle: 'travertine_stepped_dais',
      preferredBiomes: [BIOMES.HIGHLAND_MEADOW, BIOMES.SUNKEN_MARSH_RUINS],
      typicalDiameterRangeM: [84, 108],
      descriptionZh: '层叠如白玉莲瓣的钙华阶梯台地，每级宽阔平缓并镶嵌浅水钙华堤棱。',
    });
  }

  modulateTerrain(wx, wz, baseHeight, baseCliffiness, graph, weight, cellPhase, out) {
    const stepM = 1.35;
    const phase = (baseHeight + 0.18 * Math.sin(wx * 0.02 + cellPhase)) / stepM;
    const fl = Math.floor(phase);
    const fr = phase - fl;
    const stepped = (fl + smoothstep(0.12, 0.44, fr)) * stepM;
    out.height = lerp(baseHeight, stepped, weight * 0.48);
    const onRiser = fr > 0.12 && fr < 0.46 ? 0.68 : 0.12;
    out.cliffiness = lerp(baseCliffiness, onRiser, weight * 0.42);
    out.landformCode = 1;
    return out;
  }
}

export class BasaltMesaPlateau extends LandformArchetypeBase {
  constructor() {
    super({
      id: LANDFORMS.BASALT_MESA_PLATEAU,
      landformCode: 10,
      legacyLandformCode: 1,
      nameZh: '平顶玄武岩孤山台地',
      nameEn: 'Flat-Topped Basalt Mesa Plateau',
      arenaStyle: 'elevated_basalt_mesa',
      preferredBiomes: [BIOMES.BROKEN_BADLANDS, BIOMES.ALPINE_PINE_RIDGE],
      typicalDiameterRangeM: [88, 118],
      descriptionZh: '柱状节理玄武岩托举的高耸平顶孤山，顶部视野辽阔平坦，四周阶梯护坡环卫。',
    });
  }

  modulateTerrain(wx, wz, baseHeight, baseCliffiness, graph, weight, cellPhase, out) {
    const mesaSig = graph.detailNoise.noise2D(wx * 0.012 + cellPhase * 7.0, wz * 0.012 - cellPhase * 5.0);
    const capT = smoothstep(0.18, 0.50, mesaSig);
    const mesaTopY = Math.round((baseHeight + 1.85) * 2) * 0.5;
    out.height = lerp(baseHeight, lerp(baseHeight - 0.35, mesaTopY, capT), weight * 0.45);
    const scarp = capT > 0.08 && capT < 0.90 ? 0.80 : 0.14;
    out.cliffiness = lerp(baseCliffiness, scarp, weight * 0.46);
    out.landformCode = 1;
    return out;
  }

  shapeGrandArenaHeight(dx, dz, dist, site, naturalH, naturalCliff, out) {
    const flatR = site.flatRadiusM;
    const blendEndR = site.blendRadiusM;
    if (dist >= blendEndR) {
      out.height = naturalH;
      out.cliffiness = naturalCliff;
      return false;
    }
    const plateauY = site.baseY + 1.5;
    if (dist <= flatR) {
      out.height = plateauY;
      out.cliffiness = 0.05;
      return true;
    }
    const ang = Math.atan2(dz, dx);
    const rampMask = smoothstep(0.65, 0.98, Math.cos(ang - site.approachYaw));
    const span = Math.max(1.0, blendEndR - flatR);
    const u = clamp((dist - flatR) / span, 0, 1);
    const steppedDown = lerp(plateauY, naturalH, smoothstep(0.0, 1.0, rampMask > 0.2 ? u : Math.pow(u, 0.68)));
    out.height = steppedDown;
    out.cliffiness = rampMask > 0.4 ? 0.18 : lerp(0.76, naturalCliff, u);
    return true;
  }
}

export class CalderaVolcanicBasin extends LandformArchetypeBase {
  constructor() {
    super({
      id: LANDFORMS.CALDERA_VOLCANIC_BASIN,
      landformCode: 11,
      legacyLandformCode: 2,
      nameZh: '巨型破火山口环谷',
      nameEn: 'Colossal Volcanic Caldera Basin',
      arenaStyle: 'volcanic_caldera_colosseum',
      preferredBiomes: [BIOMES.ABYSSAL_CRAG, BIOMES.BROKEN_BADLANDS],
      typicalDiameterRangeM: [96, 128],
      descriptionZh: '远古火山塌陷形成的恢弘黑曜环形山口，外环锯齿山脊高耸，中央盆地开阔平坦。',
    });
  }

  modulateTerrain(wx, wz, baseHeight, baseCliffiness, graph, weight, cellPhase, out) {
    const ringWave = graph.noise.ridged2D(wx * 0.008 + cellPhase, wz * 0.008 - cellPhase, 2);
    const basinDip = smoothstep(0.42, 0.12, ringWave) * 1.15;
    const rimBoost = smoothstep(0.58, 0.88, ringWave) * 1.85;
    out.height = baseHeight + (rimBoost - basinDip) * weight * 0.52;
    out.cliffiness = clamp(lerp(baseCliffiness, 0.22 + rimBoost * 0.36, weight * 0.42), 0, 1);
    out.landformCode = out.height > 26.0 ? 2 : 1;
    return out;
  }
}

export class BraidedRiverDelta extends LandformArchetypeBase {
  constructor() {
    super({
      id: LANDFORMS.BRAIDED_RIVER_DELTA,
      landformCode: 12,
      legacyLandformCode: 7,
      nameZh: '辫状水系沙洲浅滩',
      nameEn: 'Braided River Sandbar Delta',
      arenaStyle: 'alluvial_shoal_expanse',
      preferredBiomes: [BIOMES.RIVER_GORGE, BIOMES.SUNKEN_MARSH_RUINS, BIOMES.HIGHLAND_MEADOW],
      typicalDiameterRangeM: [82, 112],
      descriptionZh: '宽缓冲积扇上交织分流的浅滩与鹅卵石沙洲，地势低平开阔、视野通透。',
    });
  }

  modulateTerrain(wx, wz, baseHeight, baseCliffiness, graph, weight, cellPhase, out) {
    const braid = Math.abs(graph.erosionNoise.noise2D(wx * 0.022 + cellPhase * 3.1, wz * 0.016 - cellPhase * 2.7));
    const shoalDelta = (smoothstep(0.14, 0.55, braid) - 0.45) * 0.65;
    out.height = baseHeight + shoalDelta * weight * 0.45;
    out.cliffiness = baseCliffiness * (1.0 - weight * 0.65);
    out.landformCode = 7;
    return out;
  }
}

export class AlpineGlacialCirque extends LandformArchetypeBase {
  constructor() {
    super({
      id: LANDFORMS.ALPINE_GLACIAL_CIRQUE,
      landformCode: 13,
      legacyLandformCode: 2,
      nameZh: '冰斗环形山谷',
      nameEn: 'Alpine Glacial Cirque Amphitheater',
      arenaStyle: 'glacial_cirque_amphitheater',
      preferredBiomes: [BIOMES.ALPINE_PINE_RIDGE, BIOMES.ABYSSAL_CRAG],
      typicalDiameterRangeM: [92, 126],
      descriptionZh: '高寒冰川刨蚀出的三面雪壁围合U型剧场谷地，谷底宽阔平整如天然古神角斗场。',
    });
  }

  modulateTerrain(wx, wz, baseHeight, baseCliffiness, graph, weight, cellPhase, out) {
    const uVal = graph.noise.noise2D(wx * 0.009 - cellPhase, wz * 0.009 + cellPhase);
    const uProfile = uVal < 0 ? -Math.pow(-uVal, 1.5) * 1.45 : Math.pow(uVal, 1.4) * 2.35;
    out.height = baseHeight + uProfile * weight * 0.55;
    out.cliffiness = clamp(lerp(baseCliffiness, uVal > 0.35 ? 0.78 : 0.16, weight * 0.45), 0, 1);
    out.landformCode = out.height > PERMANENT_SNOWLINE_Y ? 2 : 6;
    return out;
  }
}

export class AncientTitanPlain extends LandformArchetypeBase {
  constructor() {
    super({
      id: LANDFORMS.ANCIENT_TITAN_PLAIN,
      landformCode: 14,
      legacyLandformCode: 3,
      nameZh: '巨神古战场开阔平原',
      nameEn: 'Ancient Titan Battlefield Expanse',
      arenaStyle: 'colossal_titan_steppe',
      preferredBiomes: [BIOMES.HIGHLAND_MEADOW, BIOMES.AUTUMN_OAK_WOOD],
      typicalDiameterRangeM: [104, 130],
      descriptionZh: '一望无际的太古巨神决战旷野，起伏极度平缓，专为百米级巨龙与泰坦军团会战而生。',
    });
  }

  modulateTerrain(wx, wz, baseHeight, baseCliffiness, graph, weight, cellPhase, out) {
    const gentleSwell = graph.noise.noise2D(wx * 0.0065 + cellPhase, wz * 0.0065 - cellPhase) * 0.28;
    out.height = baseHeight + gentleSwell * weight * 0.55;
    out.cliffiness = baseCliffiness * (1.0 - weight * 0.80);
    out.landformCode = 3;
    return out;
  }
}

export class SunkenKarstGorge extends LandformArchetypeBase {
  constructor() {
    super({
      id: LANDFORMS.SUNKEN_KARST_GORGE,
      landformCode: 15,
      legacyLandformCode: 4,
      nameZh: '深切峡湾',
      nameEn: 'Sunken Karst Canyon Gorge',
      arenaStyle: 'sunken_karst_sanctuary',
      preferredBiomes: [BIOMES.RIVER_GORGE, BIOMES.SUNKEN_MARSH_RUINS],
      typicalDiameterRangeM: [80, 102],
      descriptionZh: '流水与溶蚀双重切割出的幽深岩壁峡湾，两侧石灰岩绝壁对峙，谷底藏有平坦暗河石滩。',
    });
  }

  modulateTerrain(wx, wz, baseHeight, baseCliffiness, graph, weight, cellPhase, out) {
    const trench = Math.abs(graph.erosionNoise.noise2D(wx * 0.011 + cellPhase * 2.2, wz * 0.011 - cellPhase * 1.9));
    const cut = (1.0 - smoothstep(0.06, 0.30, trench)) * 1.85;
    out.height = baseHeight - cut * weight * 0.48;
    const wall = trench > 0.06 && trench < 0.30 ? 0.82 : baseCliffiness;
    out.cliffiness = lerp(baseCliffiness, wall, weight * 0.48);
    out.landformCode = cut > 0.55 ? 4 : 6;
    return out;
  }
}

export class RollingGoldenDowns extends LandformArchetypeBase {
  constructor() {
    super({
      id: LANDFORMS.ROLLING_GOLDEN_DOWNS,
      landformCode: 16,
      legacyLandformCode: 0,
      nameZh: '起伏金秋丘陵',
      nameEn: 'Rolling Golden Autumn Downs',
      arenaStyle: 'pastoral_crown_downs',
      preferredBiomes: [BIOMES.AUTUMN_OAK_WOOD, BIOMES.HIGHLAND_MEADOW],
      typicalDiameterRangeM: [88, 118],
      descriptionZh: '连绵柔美的金秋草甸缓丘与橡木疏林谷地，适宜大型王都城邦铺展与骑兵驰骋。',
    });
  }

  modulateTerrain(wx, wz, baseHeight, baseCliffiness, graph, weight, cellPhase, out) {
    const roll = graph.noise.noise2D(wx * 0.010 + cellPhase, wz * 0.010 + cellPhase * 0.5) * 0.72;
    out.height = baseHeight + roll * weight * 0.45;
    out.cliffiness = clamp(lerp(baseCliffiness, 0.16, weight * 0.55), 0, 1);
    out.landformCode = 0;
    return out;
  }
}

export class WindcarvedBadlandButtes extends LandformArchetypeBase {
  constructor() {
    super({
      id: LANDFORMS.WINDCARVED_BADLAND_BUTTES,
      landformCode: 17,
      legacyLandformCode: 1,
      nameZh: '风蚀赤岩方山群',
      nameEn: 'Wind-Carved Redrock Badland Buttes',
      arenaStyle: 'redrock_butte_colosseum',
      preferredBiomes: [BIOMES.BROKEN_BADLANDS],
      typicalDiameterRangeM: [86, 114],
      descriptionZh: '罡风雕琢的赤褐砂岩方山与宽阔砾石旱谷相间，形成天然石柱环伺的荒原决战盆地。',
    });
  }

  modulateTerrain(wx, wz, baseHeight, baseCliffiness, graph, weight, cellPhase, out) {
    const cellN = graph.detailNoise.noise2D(wx * 0.016 - cellPhase * 4.0, wz * 0.016 + cellPhase * 3.0);
    const butte = smoothstep(0.42, 0.72, cellN) * 2.15;
    const washFlat = smoothstep(0.15, -0.35, cellN) * 0.65;
    out.height = baseHeight + (butte - washFlat) * weight * 0.48;
    out.cliffiness = clamp(lerp(baseCliffiness, butte > 0.25 && butte < 1.85 ? 0.80 : 0.15, weight * 0.45), 0, 1);
    out.landformCode = 1;
    return out;
  }
}

export class CoastalHeadlandFjordShelf extends LandformArchetypeBase {
  constructor() {
    super({
      id: LANDFORMS.COASTAL_HEADLAND_FJORD_SHELF,
      landformCode: 18,
      legacyLandformCode: 5,
      nameZh: '海岬悬崖潮汐台地',
      nameEn: 'Coastal Headland Bluff & Fjord Shelf',
      arenaStyle: 'sea_cliff_promontory_arena',
      preferredBiomes: [BIOMES.HIGHLAND_MEADOW, BIOMES.SUNKEN_MARSH_RUINS],
      typicalDiameterRangeM: [82, 108],
      descriptionZh: '俯瞰南境海湾与河口峡湾的壮阔海岬平顶断崖台地，海风上升气流强劲。',
    });
  }

  modulateTerrain(wx, wz, baseHeight, baseCliffiness, graph, weight, cellPhase, out) {
    const shelfBench = Math.round(baseHeight / 1.6) * 1.6;
    out.height = lerp(baseHeight, shelfBench, weight * 0.36);
    out.cliffiness = clamp(lerp(baseCliffiness, Math.abs(baseHeight - shelfBench) > 0.45 ? 0.76 : 0.14, weight * 0.38), 0, 1);
    out.landformCode = wz > 600 ? 5 : 1;
    return out;
  }
}

export const LANDFORM_ARCHETYPE_CLASSES = Object.freeze([
  SteppedLimestoneTerraces,
  BasaltMesaPlateau,
  CalderaVolcanicBasin,
  BraidedRiverDelta,
  AlpineGlacialCirque,
  AncientTitanPlain,
  SunkenKarstGorge,
  RollingGoldenDowns,
  WindcarvedBadlandButtes,
  CoastalHeadlandFjordShelf,
]);

export const LANDFORM_ARCHETYPE_INSTANCES = Object.freeze(
  LANDFORM_ARCHETYPE_CLASSES.map((Cls) => new Cls())
);

export const LANDFORM_ARCHETYPE_REGISTRY = new Map();
for (let i = 0; i < LANDFORM_ARCHETYPE_INSTANCES.length; i++) {
  const inst = LANDFORM_ARCHETYPE_INSTANCES[i];
  LANDFORM_ARCHETYPE_REGISTRY.set(inst.id, inst);
  LANDFORM_ARCHETYPE_REGISTRY.set(inst.className, inst);
}

export function getLandformArchetypeById(idOrClassName) {
  return LANDFORM_ARCHETYPE_REGISTRY.get(String(idOrClassName)) || LANDFORM_ARCHETYPE_INSTANCES[7];
}

/* ============================================================================
 * 2C. Fast 16-Direction Weighted A* Geodesic Pathfinding Scratch Buffers
 * ========================================================================== */

const ASTAR_MIN_M = -1360;
const ASTAR_STEP_M = 20;
const ASTAR_INV_STEP = 1.0 / ASTAR_STEP_M;
const ASTAR_DIM = 137; // -1360 + 136 * 20 = +1360m
const ASTAR_TOTAL = ASTAR_DIM * ASTAR_DIM;

// 16-direction neighborhood eliminates 45-degree grid staircasing
const ASTAR_DIRS = Object.freeze([
  { dx: 1, dz: 0, dist: 1.0 },
  { dx: -1, dz: 0, dist: 1.0 },
  { dx: 0, dz: 1, dist: 1.0 },
  { dx: 0, dz: -1, dist: 1.0 },
  { dx: 1, dz: 1, dist: Math.SQRT2 },
  { dx: -1, dz: 1, dist: Math.SQRT2 },
  { dx: 1, dz: -1, dist: Math.SQRT2 },
  { dx: -1, dz: -1, dist: Math.SQRT2 },
  { dx: 2, dz: 1, dist: 2.23606798 },
  { dx: -2, dz: 1, dist: 2.23606798 },
  { dx: 2, dz: -1, dist: 2.23606798 },
  { dx: -2, dz: -1, dist: 2.23606798 },
  { dx: 1, dz: 2, dist: 2.23606798 },
  { dx: -1, dz: 2, dist: 2.23606798 },
  { dx: 1, dz: -2, dist: 2.23606798 },
  { dx: -1, dz: -2, dist: 2.23606798 },
]);

let _sharedAstarBuffers = null;
function _getSharedAstarBuffers() {
  if (!_sharedAstarBuffers) {
    _sharedAstarBuffers = {
      g: new Float32Array(ASTAR_TOTAL),
      parent: new Int32Array(ASTAR_TOTAL),
      gen: new Uint32Array(ASTAR_TOTAL),
      closedGen: new Uint32Array(ASTAR_TOTAL),
      heapIdx: new Int32Array(ASTAR_TOTAL * 2),
      heapF: new Float32Array(ASTAR_TOTAL * 2),
    };
  }
  return _sharedAstarBuffers;
}
let _sharedAstarGenCounter = 1;

/* ============================================================================
 * 3. MacroWorldGraph — +-1408m Causal Continent Tectonics & Hydrology Planner
 * ========================================================================== */

const SCRATCH_MILL_EVAL = {
  height: 6.0,
  hasBridge: false,
  bridgeYNum: 0.0,
  bridgeTypeStr: '',
  waterY: WATER_LEVEL_Y,
  isWater: false,
  isWaterfall: false,
  riverFactor: 0.0,
  roadBoost: 0.0,
  cliffBoost: 0.0,
  zoneTagStr: '',
  suppressTrees: false,
};

const SCRATCH_NAT_EVAL = {
  height: 6.0,
  cliffiness: 0.0,
  landformCode: 0,
  macroZoneCode: 0,
  escarpmentFactor: 0.0,
  coastalSubCode: 0, // 0: inland, 1: coastal_beach, 2: sea_cliff, 3: coastal_shoal_reef, 4: deep_ocean
  isOcean: false,
  isLava: false,
  lavaElevation: 0.0,
};

const SCRATCH_PAD_EVAL = {
  applied: false,
  height: 6.0,
  cliffiness: 0.0,
  roadFactor: 0.0,
  clearRoadStyle: false,
  isWater: false,
  isWaterfall: false,
  suppressTrees: false,
  zoneTag: null,
  isFertileHomestead: false,
};

const LAT_DIM = 19;
const SCRATCH_LAT_H = new Float32Array(LAT_DIM * LAT_DIM);
const SCRATCH_LAT_C = new Float32Array(LAT_DIM * LAT_DIM);
const SCRATCH_LAT_M = new Float32Array(LAT_DIM * LAT_DIM);
const SCRATCH_LAT_B = new Float32Array(LAT_DIM * LAT_DIM);
const SCRATCH_LAT_OCEAN = new Uint8Array(LAT_DIM * LAT_DIM);

// Zero-GC Flat TypedArray 2-Way Set-Associative Spatial Hash Cache (<= 24,000 cold sample slots)
const MACRO_CACHE_SET_BITS = 13; // 8,192 sets x 2 ways = 16,384 slots (strictly <= 24,000 cap)
const MACRO_CACHE_SETS = 1 << MACRO_CACHE_SET_BITS;
const MACRO_CACHE_SET_MASK = MACRO_CACHE_SETS - 1;
const MACRO_CACHE_ENTRIES = MACRO_CACHE_SETS * 2;
export const MAX_MACRO_SAMPLE_CACHE_ENTRIES = MACRO_CACHE_ENTRIES;
const MAX_MACRO_SAMPLE_OBJECTS_CAP = 24000;
const MAX_SHARED_MACRO_WORLD_GRAPHS = 2;
const _SHARED_MACRO_WORLD_POOL = new Map();

const COARSE_STEP_M = 12;
const COARSE_INV_STEP = 1.0 / COARSE_STEP_M;
const COARSE_MIN_M = -1428; // Exact 12m lattice alignment covering [-1428m .. +1428m]
const COARSE_BOUND_M = 1416;
const COARSE_DIM = 239;     // -1428 + 238 * 12 = +1428m
const COARSE_TOTAL = COARSE_DIM * COARSE_DIM;

const GRID_CAP = 66 * 66;
let _sharedGridOut = null;
function _getSharedGridOut() {
  if (!_sharedGridOut) {
    _sharedGridOut = {
      isTypedGrid: true,
      heights: new Float32Array(GRID_CAP),
      waterYs: new Float32Array(GRID_CAP),
      roadFactors: new Float32Array(GRID_CAP),
      riverFactors: new Float32Array(GRID_CAP),
      cliffiness: new Float32Array(GRID_CAP),
      moistures: new Float32Array(GRID_CAP),
      flags: new Uint8Array(GRID_CAP),     // bit 0: isWater, bit 1: isWaterfall, bit 2: hasBridge
      biomeIds: new Uint8Array(GRID_CAP),  // 0: default, 1: ABYSSAL_CRAG, 2: AUTUMN_OAK_WOOD
      maxGroundM: WATER_LEVEL_Y,
    };
  }
  return _sharedGridOut;
}

export class MacroWorldGraph {
  constructor(seedString = 'cinder-crown-sword-coast') {
    const resolvedMeta = MacroWorldGraph._resolveSeedAndPresetMeta(seedString);
    this.seed = resolvedMeta.seed;
    this.worldMode = resolvedMeta.worldMode;
    this.presetId = resolvedMeta.presetId;
    this.officialPreset = resolvedMeta.officialPreset;
    this.deepwellId = deriveWorldDeepwellId(this.seed);
    this.hubTopology = null;
    this.fixedCoreHubs = [];
    this.fixedCoreHubMap = new Map();
    this._freeportSite = null;
    this.worldSize = WORLD_SIZE_M;
    this.halfSize = WORLD_HALF_M;
    this.chunkSize = CHUNK_SIZE_M;
    this.voxelSize = VOXEL_SIZE_M;
    this.waterLevel = WATER_LEVEL_Y;
    this.seaLevel = SEA_LEVEL_Y;
    this.snowlineElevation = PERMANENT_SNOWLINE_Y;

    this.rng = new SeededRNG(this.seed);
    this.seedHashInt = SeededRNG.hashString128(this.seed)[0];
    this.noise = new SimplexNoise2D(this.rng.fork('terrain'));
    this.moistureNoise = new SimplexNoise2D(this.rng.fork('moisture'));
    this.detailNoise = new SimplexNoise2D(this.rng.fork('detail'));
    this.biomeBeltNoise = new SimplexNoise2D(this.rng.fork('biome_belts'));
    this.erosionNoise = new SimplexNoise2D(this.rng.fork('hydraulic_erosion'));
    this.tectonicWarpNoise = new SimplexNoise2D(this.rng.fork('continent_plate_warp_v15'));

    this._tectonics = this._buildSeedTectonics();
    this._volcano = this._buildVolcanoAndLavaChannels();
    this._kingdomPoles = this._buildSeedKingdomPoles();

    this.anchors = [];
    this.anchorMap = new Map();
    this.macroSettlementPlacements = [];
    this.royalCapitals = [];
    this.mediumTowns = [];
    this.smallVillages = [];
    this.hostileFactionDomains = [];
    this.neutralFactionEnclaves = [];
    this.territoryNodes = [];
    this.territoryNodeMap = new Map();
    this.wildTrailPois = [];
    this.wildSites = [];
    this.labyrinthSurfaceEntrances = [];
    this.labyrinthSurfaceEntranceMap = new Map();
    this.levelingPads = [];
    this._levelingPadsEnabled = false;

    this._mainRiverNorthX = 140;
    this._mainRiverSouthX = 220;
    this.lakes = [];
    this.roads = [];
    this.roadSegments = [];
    this.roadNodes = [];
    this.roadNodeMap = new Map();
    this.outerRoadBridges = [];
    this.riverSegments = [];
    this.lavaChannelSegments = [];
    this.ladders = [];
    this.structures = [];
    this._collisionHashCellSizeM = 8.0;
    this._collisionHashBuckets = null;
    this._collisionHashOversized = [];
    this._collisionHashDirty = true;
    this._collisionHashSource = null;
    this._collisionHashIndexedCount = -1;
    this._collisionHashBuildCount = 0;
    this._collisionQueryStamp = 1;
    this.collisionBoxes = this._wrapCollisionBoxesArray([]);

    this._StringTablesInit();

    this._chunkIndex = new Array(CHUNKS_PER_AXIS * CHUNKS_PER_AXIS);
    this._resetChunkSpatialIndex();

    this._grandArenaSites = [];
    this._grandArenasEnabled = false;
    this._buildMacroLandformField();
    this._initMacroCaches();

    // 1. Core compatibility diorama anchors ((0,0) Mill Gorge, (26,25) Guild, (-24.5,14.5) Homestead & 5 Quest Sites)
    this._buildAnchorsAndStructures();
    // 2. Continuous watershed lakes & strictly downhill river network (headwaters -> plains -> 3.8m ocean)
    this._buildRiverNetwork();
    // 3. Causal distant settlement Poisson solver (4 Royal Capitals >= 720m, Medium Towns >= 260m, Villages, 5 Hostile Domains)
    this._buildCausalSettlementsAndHostileDomains();
    // 4. Colossal Boss Battlefields clear of settlements, rivers, lakes & ocean
    this._buildMacroGrandArenaSites();
    // 4b. 6 Neutral Factions x 3 Causal Geographic Enclaves (18 non-overlapping dry-land habitats)
    this._buildNeutralFactionEnclaves();
    // 5. Weighted-A* + Contour-Switchback 4-Tier Geodesic Road Network (+ 18 neutral enclave branch trails)
    this._buildRoadNetwork();
    // 6. Wilderness camps, 4-layer organic FBM Territory Influence Skirt field, chunk spatial indexing & precision leveling terraces
    this._buildWildSites();
    this._buildTerritoryInfluenceField();
    this._indexSpatialFeatures();
    this._buildLabyrinthSurfaceEntrances();
    this._finalizeL0HubNetworkBindings();
    this._buildLandmarkLevelingPads();
    this._buildHydrologyAndMicroLandformIndex();

    this.clearMacroCache(true, true);
    this._warmJitHotPaths();
    this.clearMacroCache(false, true);
  }

  static _resolveSeedAndPresetMeta(seedInput = 'CINDER-7042-GORGE') {
    let raw = 'cinder-crown-sword-coast';
    let explicitPreset = null;
    if (seedInput && typeof seedInput === 'object') {
      if (typeof seedInput.presetId === 'string') {
        explicitPreset = getOfficialWorldPreset(seedInput.presetId);
      }
      const extracted = seedInput.worldSeed ?? seedInput.seed ?? seedInput.seedString;
      if (explicitPreset) {
        return {
          seed: explicitPreset.worldSeed,
          worldMode: 'official_standard',
          presetId: explicitPreset.presetId,
          officialPreset: explicitPreset,
        };
      }
      if (extracted !== undefined && extracted !== null && String(extracted).trim().length > 0) {
        raw = String(extracted).trim();
      }
    } else if (seedInput !== undefined && seedInput !== null && String(seedInput).trim().length > 0) {
      raw = String(seedInput).trim();
    }
    const byId = getOfficialWorldPreset(raw);
    if (byId) {
      return {
        seed: byId.worldSeed,
        worldMode: 'official_standard',
        presetId: byId.presetId,
        officialPreset: byId,
      };
    }
    for (const preset of listOfficialWorldPresets()) {
      if (preset.worldSeed === raw) {
        return {
          seed: preset.worldSeed,
          worldMode: 'official_standard',
          presetId: preset.presetId,
          officialPreset: preset,
        };
      }
    }
    return {
      seed: raw,
      worldMode: 'free_random',
      presetId: null,
      officialPreset: null,
    };
  }

  static fromOfficialPreset(presetId = 'standard_01') {
    const preset = getOfficialWorldPreset(presetId);
    if (!preset) {
      throw new Error(`Unknown official world preset: ${String(presetId)}`);
    }
    return MacroWorldGraph.getShared(preset.worldSeed);
  }

  static normalizeSharedSeed(seed = 'CINDER-7042-GORGE') {
    if (seed === undefined || seed === null || seed === '') {
      return 'CINDER-7042-GORGE';
    }
    if (seed && typeof seed === 'object') {
      if (typeof seed.presetId === 'string') {
        const preset = getOfficialWorldPreset(seed.presetId);
        if (preset) return preset.worldSeed;
      }
      const extracted = seed.seed ?? seed.worldSeed ?? seed.seedString;
      if (extracted !== undefined && extracted !== null && String(extracted).length > 0) {
        const s = String(extracted);
        const byPreset = getOfficialWorldPreset(s);
        return byPreset ? byPreset.worldSeed : s;
      }
      return 'CINDER-7042-GORGE';
    }
    const s = String(seed);
    const byPreset = getOfficialWorldPreset(s);
    return byPreset ? byPreset.worldSeed : s;
  }

  static getShared(seed = 'CINDER-7042-GORGE') {
    if (seed instanceof MacroWorldGraph) {
      const instKey = String(seed.seed || 'CINDER-7042-GORGE');
      if (_SHARED_MACRO_WORLD_POOL.has(instKey)) {
        _SHARED_MACRO_WORLD_POOL.delete(instKey);
      } else {
        while (_SHARED_MACRO_WORLD_POOL.size >= MAX_SHARED_MACRO_WORLD_GRAPHS) {
          const oldestKey = _SHARED_MACRO_WORLD_POOL.keys().next().value;
          const evicted = _SHARED_MACRO_WORLD_POOL.get(oldestKey);
          _SHARED_MACRO_WORLD_POOL.delete(oldestKey);
          if (evicted && evicted !== seed) {
            evicted.clearMacroCache(true, true);
          }
        }
      }
      _SHARED_MACRO_WORLD_POOL.set(instKey, seed);
      return seed;
    }

    const key = MacroWorldGraph.normalizeSharedSeed(seed);
    if (_SHARED_MACRO_WORLD_POOL.has(key)) {
      const hit = _SHARED_MACRO_WORLD_POOL.get(key);
      _SHARED_MACRO_WORLD_POOL.delete(key);
      _SHARED_MACRO_WORLD_POOL.set(key, hit);
      return hit;
    }

    while (_SHARED_MACRO_WORLD_POOL.size >= MAX_SHARED_MACRO_WORLD_GRAPHS) {
      const oldestKey = _SHARED_MACRO_WORLD_POOL.keys().next().value;
      const evicted = _SHARED_MACRO_WORLD_POOL.get(oldestKey);
      _SHARED_MACRO_WORLD_POOL.delete(oldestKey);
      if (evicted) {
        evicted.clearMacroCache(true, true);
      }
    }

    const created = new MacroWorldGraph(key);
    _SHARED_MACRO_WORLD_POOL.set(key, created);
    return created;
  }

  static peekSharedPoolStats() {
    return {
      capacity: MAX_SHARED_MACRO_WORLD_GRAPHS,
      size: _SHARED_MACRO_WORLD_POOL.size,
      activeSeeds: Array.from(_SHARED_MACRO_WORLD_POOL.keys()),
    };
  }

  static clearSharedPool() {
    for (const inst of _SHARED_MACRO_WORLD_POOL.values()) {
      if (inst && typeof inst.clearMacroCache === 'function') {
        inst.clearMacroCache(true, true);
      }
    }
    _SHARED_MACRO_WORLD_POOL.clear();
  }

  _resetChunkSpatialIndex() {
    for (let i = 0; i < this._chunkIndex.length; i++) {
      this._chunkIndex[i] = {
        featureMask: 0,
        anchors: [],
        wildSites: [],
        lakes: [],
        roads: [],
        rivers: [],
        lavaChannels: [],
        structures: [],
        ladders: [],
        levelingPads: [],
        territories: [],
        labyrinthEntrances: [],
      };
    }
  }

  _StringTablesInit() {
    this._anchorCodeToId = [null];
    this._anchorIdToCode = new Map();
    this._zoneCodeToTag = [null];
    this._zoneTagToCode = new Map();
  }

  _internAnchorId(id) {
    if (!id) return 0;
    const hit = this._anchorIdToCode.get(id);
    if (hit !== undefined) return hit;
    const code = this._anchorCodeToId.length;
    this._anchorCodeToId.push(id);
    this._anchorIdToCode.set(id, code);
    return code;
  }

  _internZoneTag(tag) {
    if (!tag) return 0;
    const hit = this._zoneTagToCode.get(tag);
    if (hit !== undefined) return hit;
    const code = this._zoneCodeToTag.length;
    this._zoneCodeToTag.push(tag);
    this._zoneTagToCode.set(tag, code);
    return code;
  }

  _initMacroCaches() {
    this._cKeyX = new Int32Array(MACRO_CACHE_ENTRIES);
    this._cKeyZ = new Int32Array(MACRO_CACHE_ENTRIES);
    this._cKeyX.fill(0x7fffffff);
    this._cKeyZ.fill(0x7fffffff);
    this._cWayClock = new Uint8Array(MACRO_CACHE_SETS);
    this._cObjs = new Array(MACRO_CACHE_ENTRIES).fill(null);
    this._cObjsAllocated = 0;

    this._cacheHits = 0;
    this._cacheMisses = 0;

    this._coarseReady = new Uint8Array(COARSE_TOTAL);
    this._coarseH = new Float32Array(COARSE_TOTAL);
    this._coarseC = new Float32Array(COARSE_TOTAL);
    this._coarseM = new Float32Array(COARSE_TOTAL);
    this._coarseB = new Float32Array(COARSE_TOTAL);
    this._coarseT = new Float32Array(COARSE_TOTAL);
    this._coarseLF = new Uint8Array(COARSE_TOTAL);
    this._coarseMZ = new Uint8Array(COARSE_TOTAL);
    this._coarseCS = new Uint8Array(COARSE_TOTAL);
  }

  clearMacroCache(resetCoarseField = false, releaseSampleObjects = false) {
    this._cKeyX.fill(0x7fffffff);
    this._cKeyZ.fill(0x7fffffff);
    this._cWayClock.fill(0);
    if (resetCoarseField) {
      this._coarseReady.fill(0);
    }
    if (resetCoarseField || releaseSampleObjects) {
      this._cObjs.fill(null);
      this._cObjsAllocated = 0;
    }
    this._cacheHits = 0;
    this._cacheMisses = 0;
  }

  disposeMacroCaches() {
    this.clearMacroCache(true, true);
  }

  getMacroCacheStats() {
    const total = this._cacheHits + this._cacheMisses;
    return {
      capacity: MACRO_CACHE_ENTRIES,
      maxSampleObjectsCap: MAX_MACRO_SAMPLE_OBJECTS_CAP,
      allocatedSampleObjects: this._cObjsAllocated,
      sets: MACRO_CACHE_SETS,
      ways: 2,
      coarseFieldVertices: COARSE_TOTAL,
      hits: this._cacheHits,
      misses: this._cacheMisses,
      hitRate: total > 0 ? this._cacheHits / total : 0,
    };
  }

  /* ==========================================================================
   * 3A. Continent Plate Tectonics, Active Volcano & Coastline Architecture
   * ======================================================================== */

  _buildSeedTectonics() {
    const tr = this.rng.fork('tectonic_plates_v15');
    const ridgeAngle = tr.range(-0.32, 0.32);
    const faultAngle = ridgeAngle + tr.range(1.05, 1.85);
    const coastPhaseA = tr.range(0, Math.PI * 2);
    const coastPhaseB = tr.range(0, Math.PI * 2);

    return {
      ridgeCos: Math.cos(ridgeAngle),
      ridgeSin: Math.sin(ridgeAngle),
      faultCos: Math.cos(faultAngle),
      faultSin: Math.sin(faultAngle),
      offX: tr.range(-240, 240),
      offZ: tr.range(-240, 240),
      ridgeFreq: tr.range(0.0042, 0.0058),
      terraceStepM: tr.range(1.45, 1.95),
      biomeShiftX: tr.range(-220, 220),
      biomeShiftZ: tr.range(-220, 220),
      warpAmpMacroM: tr.range(72.0, 108.0),
      warpAmpMedM: tr.range(24.0, 38.0),
      moistureBias: tr.range(-0.08, 0.10),

      // North Snow-Mountain Cordillera & Pass Chokepoint
      snowSpineBaseZ: -690.0 + tr.range(-35, 35),
      northPassX: -65.0 + tr.range(-42, 42),
      northPassZ: -715.0 + tr.range(-32, 32),

      // West-Northwest Stepped Fault High Plateau
      plateauCenterX: -720.0 + tr.range(-45, 45),
      plateauCenterZ: -335.0 + tr.range(-40, 40),
      plateauRx: 390.0 + tr.range(-25, 30),
      plateauRz: 285.0 + tr.range(-20, 25),

      // West-Southwest Granite Alpine Mountain Massif
      alpineCenterX: -980.0 + tr.range(-45, 45),
      alpineCenterZ: 175.0 + tr.range(-45, 45),
      alpineRx: 375.0 + tr.range(-25, 25),
      alpineRz: 395.0 + tr.range(-25, 25),
      westPassX: -415.0 + tr.range(-28, 28),
      westPassZ: -350.0 + tr.range(-28, 28),

      // Central-East & South-Central Fertile Alluvial Plain
      plainCenterX: 255.0 + tr.range(-35, 35),
      plainCenterZ: 365.0 + tr.range(-35, 35),
      plainRx: 545.0 + tr.range(-25, 30),
      plainRz: 415.0 + tr.range(-20, 25),

      // East Sylvan Rolling Hills & Sacred Mirror Lake Basin
      sylvanCenterX: 885.0 + tr.range(-38, 38),
      sylvanCenterZ: 115.0 + tr.range(-38, 38),

      // South & Southwest Ocean Coastline Bays & Headlands
      southCoastBaseZ: 790.0 + tr.range(-28, 28),
      swCoastBaseX: -1080.0 + tr.range(-32, 32),
      estuaryBayX: 225.0 + tr.range(-32, 32),
      eastCoralBayX: 745.0 + tr.range(-32, 32),
      coastPhaseA,
      coastPhaseB,
      snowlineBaseY: PERMANENT_SNOWLINE_Y,
    };
  }

  _buildVolcanoAndLavaChannels() {
    const vr = this.rng.fork('active_volcano_caldera_v15');
    const cx = Math.round(975 + vr.range(-48, 48));
    const cz = Math.round(-775 + vr.range(-48, 48));
    const calderaRadiusM = 64.0 + vr.range(-4.0, 5.0);
    const coneRadiusM = 225.0 + vr.range(-14.0, 16.0);
    const wastelandRadiusM = 435.0 + vr.range(-20.0, 22.0);
    const rimPeakY = 69.5 + vr.range(-1.5, 2.2);
    const calderaFloorY = 52.8;
    const lavaLakeY = 58.6;

    // Two strictly downhill winding lava river channels breaching SW & SSE caldera rim
    const buildLavaChain = (angStart, angDrift, lenM, endLavaY) => {
      const pts = [];
      const steps = 14;
      let prevLavaY = lavaLakeY;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const r = lerp(calderaRadiusM * 0.82, lenM, t);
        const meander = Math.sin(t * Math.PI * 2.6 + vr.range(-0.3, 0.3)) * (14.0 * t);
        const ang = angStart + angDrift * t;
        const px = cx + Math.cos(ang) * r - Math.sin(ang) * meander;
        const pz = cz + Math.sin(ang) * r + Math.cos(ang) * meander;
        // Strict monotonic downhill lava surface profile matching cone -> basalt plateau
        const coneProfile = t < 0.48
          ? lerp(lavaLakeY, 37.5, Math.pow(t / 0.48, 0.86))
          : lerp(37.5, endLavaY, (t - 0.48) / 0.52);
        const curLavaY = i === 0 ? lavaLakeY : Math.min(prevLavaY - 0.25, coneProfile);
        prevLavaY = curLavaY;
        pts.push({
          x: px,
          z: pz,
          halfWidth: lerp(6.2, 3.8, t * 0.7),
          lavaY: curLavaY,
        });
      }
      return pts;
    };

    const swChannelPts = buildLavaChain(Math.PI * 0.76, 0.18, wastelandRadiusM * 0.86, 28.2);
    const sseChannelPts = buildLavaChain(Math.PI * 0.44, -0.15, wastelandRadiusM * 0.82, 27.4);

    const segments = [];
    for (const chain of [swChannelPts, sseChannelPts]) {
      for (let i = 0; i < chain.length - 1; i++) {
        const a = chain[i];
        const b = chain[i + 1];
        const vx = b.x - a.x;
        const vz = b.z - a.z;
        const hw = (a.halfWidth + b.halfWidth) * 0.5;
        const reach = hw + 10.0;
        segments.push({
          ax: a.x,
          az: a.z,
          bx: b.x,
          bz: b.z,
          vx,
          vz,
          invLenSq: (vx * vx + vz * vz) > 1e-8 ? 1.0 / (vx * vx + vz * vz) : 0.0,
          halfWidth: hw,
          lavaYA: a.lavaY,
          lavaYB: b.lavaY,
          minX: Math.min(a.x, b.x) - reach,
          maxX: Math.max(a.x, b.x) + reach,
          minZ: Math.min(a.z, b.z) - reach,
          maxZ: Math.max(a.z, b.z) + reach,
        });
      }
    }

    return {
      cx,
      cz,
      calderaRadiusM,
      coneRadiusM,
      wastelandRadiusM,
      rimPeakY,
      calderaFloorY,
      lavaLakeY,
      breachAngleSW: Math.PI * 0.76,
      breachAngleSSE: Math.PI * 0.44,
      segments,
    };
  }

  _buildSeedKingdomPoles() {
    const kr = this.rng.fork('four_kingdoms_watershed_v15');
    return KINGDOM_LIST.map((def) => ({
      def,
      id: def.id,
      poleX: def.basePoleX + kr.range(-48, 48),
      poleZ: def.basePoleZ + kr.range(-48, 48),
      fertilityShift: def.baseFertilityBias + kr.range(-0.10, 0.12),
      windAngle: def.prevailingWindAngle + kr.range(-0.28, 0.28),
      windSpeedBase: def.baseWindSpeedMps * kr.range(0.88, 1.15),
    }));
  }

  /**
   * Evaluates the continuous signed coastline distance `dCoast` (negative = inland, 0 = 3.8m shoreline, positive = ocean)
   * and headland cliffiness mask (`0` = golden sandy bay beach, `1` = sheer sea-erosion cliff).
   */
  _evalCoastlineGeometry(wx, wz) {
    const tc = this._tectonics;
    const coastWarp = this.tectonicWarpNoise.fbm2D(wx * 0.0014 + 7.3, wz * 0.0014 - 11.9, 2) * 78.0;

    // Two sheltered bays indenting northward (Estuary Bay & Coral Bay), rocky headlands jutting southward
    const dEstuary = (wx - tc.estuaryBayX) / 185.0;
    const estuaryIndent = Math.exp(-dEstuary * dEstuary) * 115.0;
    const dCoral = (wx - tc.eastCoralBayX) / 165.0;
    const coralIndent = Math.exp(-dCoral * dCoral) * 92.0;

    const headlandWave =
      Math.sin(wx * 0.0036 + tc.coastPhaseA) * 54.0 +
      Math.cos(wx * 0.0074 - tc.coastPhaseB) * 26.0;

    const southCoastZ = tc.southCoastBaseZ + headlandWave + coastWarp - estuaryIndent - coralIndent;
    const dSouth = wz - southCoastZ;

    // Southwest maritime wrap (curves northward along far southwest margin x < -980, z > +320)
    let dSouthwest = -9999.0;
    if (wx < -680.0 && wz > 180.0) {
      const swCurveX = tc.swCoastBaseX + (wz - 520.0) * 0.34 + coastWarp * 0.75 + Math.sin(wz * 0.005 + tc.coastPhaseB) * 44.0;
      dSouthwest = swCurveX - wx;
    }

    // Smooth maximum (union of southern & southwestern ocean basins)
    let dCoast = dSouth;
    if (dSouthwest > -240.0) {
      const k = 75.0;
      const h = clamp(0.5 + 0.5 * (dSouthwest - dSouth) / k, 0.0, 1.0);
      dCoast = lerp(dSouth, dSouthwest, h) + k * h * (1.0 - h);
    }

    // Sheltered bays produce golden beaches (`cliffMask -> 0`), jutting rocky headlands & SW spurs produce sheer sea cliffs (`cliffMask -> 1`)
    const bayShelter = clamp(Math.exp(-dEstuary * dEstuary * 1.15) + Math.exp(-dCoral * dCoral * 1.15), 0.0, 1.0);
    const rawHeadland = 0.5 + 0.5 * Math.sin(wx * 0.0041 + tc.coastPhaseA * 0.7) + (wx < -420.0 ? 0.42 : 0.0);
    const cliffMask = clamp(smoothstep(0.46, 0.78, rawHeadland) * (1.0 - bayShelter * 0.92), 0.0, 1.0);

    return { dCoast, cliffMask, bayShelter };
  }

  /**
   * Core causal 9-zone continental elevation & geomorphology field evaluator across [-1408m .. +1408m].
   * Guarantees smooth or physically fault-scarped transitions with zero noisy patchwork,
   * while 100% protecting the (0,0) Starter Mill Gorge & 5 inner diorama quest anchors.
   */
  _evalSeedNaturalTerrain(wx, wz, out) {
    const tc = this._tectonics;
    const volc = this._volcano;

    // 1. Domain-warped tectonic plate coordinates
    const macroWarpX = this.tectonicWarpNoise.noise2D(wx * 0.0011 + 13.7, wz * 0.0011 - 21.4) * tc.warpAmpMacroM;
    const macroWarpZ = this.tectonicWarpNoise.noise2D(wx * 0.0011 - 39.2, wz * 0.0011 + 17.8) * tc.warpAmpMacroM;
    const medWarpX = this.noise.noise2D(wx * 0.0034 + 5.1, wz * 0.0034 - 8.7) * tc.warpAmpMedM;
    const medWarpZ = this.noise.noise2D(wx * 0.0034 - 14.6, wz * 0.0034 + 9.3) * tc.warpAmpMedM;

    const ux = wx + macroWarpX;
    const uz = wz + macroWarpZ;
    const rx = (ux + tc.offX) * tc.ridgeCos - (uz + tc.offZ) * tc.ridgeSin + medWarpX;
    const rz = (ux + tc.offX) * tc.ridgeSin + (uz + tc.offZ) * tc.ridgeCos + medWarpZ;

    // 2. Starter Central Valley Buffer (r < 260m around (0,0) and inner diorama quest sites)
    const distOrigin = Math.hypot(wx, wz);
    const continentScaleT = smootherstep(115.0, 340.0, distOrigin);

    // Base multi-scale signals
    const lowSwell = this.noise.fbm2D(ux * 0.0018, uz * 0.0018, 2);
    const hillFbm = this.noise.fbm2D(rx * 0.0048 + 4.2, rz * 0.0048 - 3.7, 3);
    const ridgeMain = this.noise.ridged2D(rx * tc.ridgeFreq + 3.1, rz * (tc.ridgeFreq * 0.82) - 5.7, 3);
    const ridgeFine = this.detailNoise.ridged2D(wx * 0.011 - 7.4, wz * 0.011 + 6.2, 2);
    const micro = this.detailNoise.noise2D(wx * 0.032, wz * 0.032);

    // 3. Regional Tectonic Province Weights (smoothly normalized, geographically causal)
    // (a) Active Volcano Province (NE subduction belt)
    const vdx = wx - volc.cx;
    const vdz = wz - volc.cz;
    const rawDistVolc = Math.hypot(vdx, vdz);
    const vAng = Math.atan2(vdz, vdx);
    const vRib = this.noise.noise2D(Math.cos(vAng) * 2.4 + wx * 0.004, Math.sin(vAng) * 2.4 + wz * 0.004) * 22.0;
    const rVolc = Math.max(0.0, rawDistVolc + vRib * smoothstep(32.0, 140.0, rawDistVolc));
    const wVolcano = (1.0 - smootherstep(volc.wastelandRadiusM * 0.72, volc.wastelandRadiusM * 1.12, rVolc)) * continentScaleT;

    // (b) North & Northwest Snow-Mountain Cordillera (uz < -680m + NW arc, notched by Northern Mountain Pass)
    const northSpineT = smootherstep(tc.snowSpineBaseZ + 130.0, tc.snowSpineBaseZ - 190.0, uz);
    const nwArcT = smootherstep(-620.0, -980.0, ux) * smootherstep(-180.0, -560.0, uz);
    const dNorthPass = Math.hypot((wx - tc.northPassX) * 0.85, (wz - tc.northPassZ) * 1.15);
    const northPassNotch = 1.0 - 0.48 * (1.0 - smoothstep(48.0, 165.0, dNorthPass));
    const wSnow = clamp(Math.max(northSpineT, nwArcT * 0.92) * (1.0 - wVolcano * 0.88), 0.0, 1.0) * continentScaleT;

    // (c) West-Northwest Fault High Plateau (with crisp stepped fault escarpments at boundary!)
    const pdx = (ux - tc.plateauCenterX) / tc.plateauRx;
    const pdz = (uz - tc.plateauCenterZ) / tc.plateauRz;
    const pEllip = Math.sqrt(pdx * pdx + pdz * pdz) + lowSwell * 0.14;
    // Escarpment profile: sharp fault-scarp rise across pEllip in [0.88 .. 1.08]
    const rawPlateau = 1.0 - smoothstep(0.84, 1.12, pEllip);
    const scarpStair = rawPlateau > 0.04 && rawPlateau < 0.96
      ? (Math.floor(rawPlateau * 3.0) + smoothstep(0.18, 0.72, (rawPlateau * 3.0) % 1.0)) / 3.0
      : rawPlateau;
    const wPlateau = clamp(lerp(rawPlateau, scarpStair, 0.72) * (1.0 - wSnow * 0.78) * (1.0 - wVolcano), 0.0, 1.0) * continentScaleT;
    const plateauEscarpment = (rawPlateau > 0.08 && rawPlateau < 0.92) ? (1.0 - Math.abs(rawPlateau - 0.5) * 2.0) * continentScaleT : 0.0;

    // (d) West & Southwest Granite Alpine Mountain Massif (notched by Western Pass)
    const adx = (ux - tc.alpineCenterX) / tc.alpineRx;
    const adz = (uz - tc.alpineCenterZ) / tc.alpineRz;
    const aEllip = Math.sqrt(adx * adx + adz * adz) + hillFbm * 0.14;
    const dWestPass = Math.hypot(wx - tc.westPassX, wz - tc.westPassZ);
    const westPassNotch = 1.0 - 0.58 * (1.0 - smoothstep(38.0, 130.0, dWestPass));
    const wAlpine = clamp(
      (1.0 - smootherstep(0.72, 1.14, aEllip)) * (1.0 - wSnow * 0.72) * (1.0 - wPlateau * 0.52),
      0.0,
      1.0
    ) * continentScaleT;

    // (e) Central-East & South-Central Fertile Alluvial Plain
    const alx = (ux - tc.plainCenterX) / tc.plainRx;
    const alz = (uz - tc.plainCenterZ) / tc.plainRz;
    const alEllip = Math.sqrt(alx * alx + alz * alz) + lowSwell * 0.12;
    const wPlain = clamp(
      (1.0 - smootherstep(0.66, 1.16, alEllip)) *
      (1.0 - wSnow) * (1.0 - wVolcano) * (1.0 - wPlateau) * (1.0 - wAlpine),
      0.0,
      1.0
    );

    // (f) Rolling Hills & Sylvan Forest Uplands (fills East Sylvan belt + natural piedmont transition)
    const wHills = clamp(1.0 - (wSnow + wVolcano + wPlateau + wAlpine + wPlain), 0.0, 1.0);

    // 4. Province Physical Elevation Models
    // (1) Alluvial Plain: Y = +4.5m ~ +8.5m, ultra-low high-frequency noise!
    const southPlainSlope = clamp((680.0 - wz) / 760.0, 0.0, 1.0);
    const hPlain = 4.75 + southPlainSlope * 2.35 + (lowSwell * 0.5 + 0.5) * 1.15 + micro * 0.06;

    // (2) Rolling Hills: Y = +9.5m ~ +21.0m, gentle pastoral & forest swells
    const sylvanLift = wx > 450.0 ? smoothstep(450.0, 920.0, wx) * 2.8 : 0.0;
    const hHills = 10.6 + sylvanLift + (hillFbm * 0.5 + 0.5) * 6.4 + ridgeMain * 2.8 + micro * 0.22;

    // (3) High Plateau: Y = +20.0m ~ +34.0m, open gentle tableland on top + stepped strata
    const plateauRawTop = 22.8 + (lowSwell * 0.5 + 0.5) * 6.2 + hillFbm * 2.6 + ridgeMain * 2.2;
    const pStep = 2.2;
    const pPhase = plateauRawTop / pStep;
    const pFl = Math.floor(pPhase);
    const hPlateau = clamp(lerp(plateauRawTop, (pFl + smoothstep(0.22, 0.68, pPhase - pFl)) * pStep, 0.52) + micro * 0.14, 20.2, 33.8);

    // (4) Alpine Granite Mountain: Y = +24.0m ~ +54.0m, folded granite ridges & mineral passes
    const hAlpineRaw = 25.5 + ridgeMain * 20.5 + (hillFbm * 0.5 + 0.5) * 6.2 + ridgeFine * 3.2;
    const hAlpine = clamp(lerp(21.5, hAlpineRaw, westPassNotch) + micro * 0.35, 21.0, 53.8);

    // (5) Snow Mountain Cordillera: Y = +36.0m ~ +76.0m, razor aretes, horns & U-shaped glacial cirques
    const cirqueSignal = this.erosionNoise.noise2D(rx * 0.0072 - 11.4, rz * 0.0072 + 16.8);
    const cirqueCarve = cirqueSignal < -0.25 ? smoothstep(-0.25, -0.72, cirqueSignal) * 7.5 : 0.0;
    const hornPeak = Math.pow( ridgeMain, 1.35 ) * 29.5 + ridgeFine * 7.2 + (lowSwell * 0.5 + 0.5) * 5.8;
    const hSnowRaw = 37.5 + hornPeak - cirqueCarve;
    const hSnow = clamp(lerp(28.5, hSnowRaw, northPassNotch) + micro * 0.40, 27.5, 75.8);

    // (6) Active Stratovolcano & Columnar Basalt Wasteland: Y = +26.0m ~ +72.0m + Caldera Magma Lake
    let hVolcano = 27.0;
    let isLava = false;
    let lavaElevation = 0.0;
    if (wVolcano > 0.001) {
      // Stepped hexagonal basalt benches across wasteland
      const basaltRaw = 26.8 + (1.0 - clamp(rVolc / volc.wastelandRadiusM, 0, 1)) * 9.5 + hillFbm * 2.4;
      const bStep = 1.6;
      const bPh = basaltRaw / bStep;
      const hBasalt = (Math.floor(bPh) + smoothstep(0.15, 0.55, bPh - Math.floor(bPh))) * bStep;

      if (rVolc >= volc.coneRadiusM) {
        hVolcano = clamp(hBasalt, 26.2, 38.5);
      } else if (rVolc >= volc.calderaRadiusM) {
        // Concave stratovolcano edifice rising up to +69..+72m caldera rim
        const coneU = 1.0 - (rVolc - volc.calderaRadiusM) / (volc.coneRadiusM - volc.calderaRadiusM);
        const rimJagged = this.detailNoise.ridged2D(wx * 0.022, wz * 0.022, 2) * 2.6 * coneU;
        const breachSW = Math.exp(-Math.pow(Math.atan2(Math.sin(vAng - volc.breachAngleSW), Math.cos(vAng - volc.breachAngleSW)) / 0.24, 2));
        const breachSSE = Math.exp(-Math.pow(Math.atan2(Math.sin(vAng - volc.breachAngleSSE), Math.cos(vAng - volc.breachAngleSSE)) / 0.22, 2));
        const breachDip = (breachSW * 10.2 + breachSSE * 8.5) * smoothstep(0.55, 1.0, coneU);
        hVolcano = lerp(hBasalt, volc.rimPeakY + rimJagged - breachDip, Math.pow(coneU, 1.28));
      } else {
        // Inside summit caldera: plunge down to crater basin filled with glowing magma lake!
        const craterU = 1.0 - (rVolc / volc.calderaRadiusM);
        const rimJagged = this.detailNoise.ridged2D(wx * 0.022, wz * 0.022, 2) * 2.2 * (1.0 - craterU);
        hVolcano = lerp(volc.rimPeakY + rimJagged, volc.calderaFloorY, smootherstep(0.0, 0.52, craterU));
        if (hVolcano < volc.lavaLakeY + 0.35) {
          isLava = hVolcano < volc.lavaLakeY;
          lavaElevation = volc.lavaLakeY;
        }
      }

      // Carve downhill winding lava river channels along volcano flanks
      if (rVolc >= volc.calderaRadiusM * 0.72 && rVolc <= volc.wastelandRadiusM) {
        for (let i = 0; i < volc.segments.length; i++) {
          const lseg = volc.segments[i];
          if (wx < lseg.minX || wx > lseg.maxX || wz < lseg.minZ || wz > lseg.maxZ) continue;
          const dSq = distSqToRiverSeg(wx, wz, lseg);
          const maxR = lseg.halfWidth + 7.5;
          if (dSq < maxR * maxR) {
            const d = Math.sqrt(dSq);
            const tSeg = projectToSegT(wx, wz, lseg);
            const targetLavaY = lerp(lseg.lavaYA, lseg.lavaYB, tSeg);
            const levee = Math.exp(-Math.pow((d - lseg.halfWidth - 1.6) / 1.8, 2)) * 1.15;
            const channelT = 1.0 - smoothstep(lseg.halfWidth * 0.55, lseg.halfWidth + 2.8, d);
            hVolcano = lerp(hVolcano + levee, targetLavaY - 1.15, channelT);
            if (d <= lseg.halfWidth + 0.35 && hVolcano < targetLavaY) {
              isLava = true;
              lavaElevation = Math.max(lavaElevation, targetLavaY);
            }
          }
        }
      }
      hVolcano = clamp(hVolcano, 26.0, 72.0);
    }

    // 5. Weighted Continental Terrestrial Blend
    const wSum = wSnow + wVolcano + wPlateau + wAlpine + wPlain + wHills + 1e-6;
    let terrestrialH = (
      wSnow * hSnow +
      wVolcano * hVolcano +
      wPlateau * hPlateau +
      wAlpine * hAlpine +
      wPlain * hPlain +
      wHills * hHills
    ) / wSum;

    let cliffiness = clamp(
      (wSnow * (0.46 + ridgeMain * 0.48) +
       wVolcano * (rVolc < volc.coneRadiusM ? 0.64 : 0.28) +
       wPlateau * 0.16 +
       plateauEscarpment * 0.86 +
       wAlpine * (0.38 + ridgeMain * 0.46) +
       wHills * (0.14 + Math.abs(hillFbm) * 0.16) +
       wPlain * 0.03) / wSum,
      0.02,
      0.96
    );
    if (plateauEscarpment > 0.22) {
      cliffiness = Math.max(cliffiness, 0.82);
    }

    // Starter Central Valley Collar (smoothly anchors inner quest zone around Y = 5.5m ~ 11.5m)
    if (continentScaleT < 0.999) {
      const innerStarterH = 5.65 + hillFbm * 2.15 + ridgeMain * 1.85 + clamp((-wz + 80) / 420, -0.3, 1.0) * 2.4;
      terrestrialH = lerp(innerStarterH, terrestrialH, continentScaleT);
      cliffiness = lerp(0.18 + ridgeMain * 0.25, cliffiness, continentScaleT);
    }

    // 6. Ocean Coastline, Golden Beaches, Sheer Sea Cliffs, Nearshore Reefs & -12m Deep Ocean
    const coast = this._evalCoastlineGeometry(wx, wz);
    const dCoast = coast.dCoast;
    let height = terrestrialH;
    let isOcean = false;
    let coastalSubCode = 0; // 0: inland, 1: coastal_beach, 2: sea_cliff, 3: coastal_shoal_reef, 4: deep_ocean
    let escarpmentFactor = plateauEscarpment;

    if (dCoast > -58.0 && continentScaleT > 0.25) {
      const cliffM = coast.cliffMask;
      // Beach inland transition: gently grades down to SEA_LEVEL_Y = 3.8m at dCoast = 0
      const beachProfileH = dCoast <= 0.0
        ? SEA_LEVEL_Y + (-dCoast / 58.0) * (1.85 + coast.bayShelter * 0.65) + micro * 0.05
        : SEA_LEVEL_Y - smoothstep(0.0, 65.0, dCoast) * 2.35 - smoothstep(55.0, 340.0, dCoast) * 13.45;

      // Sea-cliff headland profile: stays elevated (+15m..+25m) until dCoast = -15m, then plunges sharply to surf bench
      const headlandTopH = Math.max(terrestrialH, 15.2 + ridgeMain * 7.8);
      let seaCliffProfileH;
      if (dCoast < -16.0) {
        const approachT = smoothstep(-58.0, -16.0, dCoast);
        seaCliffProfileH = lerp(terrestrialH, headlandTopH, approachT);
      } else if (dCoast <= 5.0) {
        const dropT = smoothstep(-16.0, 5.0, dCoast);
        seaCliffProfileH = lerp(headlandTopH, SEA_LEVEL_Y - 1.65, dropT);
      } else {
        seaCliffProfileH = SEA_LEVEL_Y - 1.65 - smoothstep(5.0, 310.0, dCoast) * 14.15;
      }

      const rawCoastalH = lerp(beachProfileH, seaCliffProfileH, cliffM);
      const coastBlend = smoothstep(-58.0, -24.0, dCoast);
      height = lerp(terrestrialH, rawCoastalH, coastBlend);

      // Nearshore shallow reef & skerry outcrops (dCoast in [+18m .. +165m])
      if (dCoast > 14.0 && dCoast < 175.0) {
        const reefWindow = Math.sin(clamp((dCoast - 14.0) / 161.0, 0, 1) * Math.PI);
        const reefSig = this.detailNoise.ridged2D(wx * 0.019 + 11.2, wz * 0.019 - 8.4, 2);
        if (reefSig > 0.66) {
          const reefLift = smoothstep(0.66, 0.92, reefSig) * reefWindow * 6.4;
          height = Math.min(SEA_LEVEL_Y + 0.45, height + reefLift);
          if (height > SEA_LEVEL_Y - 2.2) {
            coastalSubCode = 3; // coastal_shoal_reef
          }
        }
      }

      // Deep ocean floor subtle abyssal ridges, clamped cleanly to [-12.0m .. +76.0m]
      if (dCoast > 60.0) {
        height += lowSwell * 0.65;
      }
      height = Math.max(-12.0, height);

      if (cliffM > 0.45 && dCoast > -20.0 && dCoast < 10.0) {
        cliffiness = Math.max(cliffiness, 0.92);
        escarpmentFactor = Math.max(escarpmentFactor, 0.92);
        coastalSubCode = 2; // sea_cliff
      } else if (dCoast >= -38.0 && dCoast <= 26.0) {
        if (cliffM <= 0.45) {
          cliffiness *= 0.25;
          coastalSubCode = 1; // coastal_beach
        } else {
          coastalSubCode = 2;
        }
      } else if (dCoast > 26.0 && coastalSubCode !== 3) {
        coastalSubCode = dCoast > 110.0 ? 4 : 3;
      }

      if (dCoast > 0.0 && height < SEA_LEVEL_Y - 0.04) {
        isOcean = true;
      }
    }

    // 7. Subtle Voronoi Sub-Landform Modulation (only on mid-elevation non-plain, non-ocean, non-volcano-cone zones)
    let activeVoronoiCode = -1;
    const distOriginSq = wx * wx + wz * wz;
    if (distOriginSq > 14400.0 && !isOcean && coastalSubCode === 0 && wPlain < 0.55 && rVolc > volc.coneRadiusM) {
      const vorW = this._computeVoronoiProtectionWeight(wx, wz, distOriginSq, wPlain);
      if (vorW > 0.02) {
        const ve = this._evalVoronoiLandformCell(wx, wz);
        const arch = LANDFORM_ARCHETYPE_INSTANCES[ve.archIdx];
        const effW = vorW * (0.35 + 0.45 * ve.edgeBlend) * (1.0 - wPlain * 0.85);
        arch.modulateTerrain(wx, wz, height, cliffiness, this, effW, ve.phase, SCRATCH_ARCH_MOD);
        height = SCRATCH_ARCH_MOD.height;
        cliffiness = SCRATCH_ARCH_MOD.cliffiness;
        if (effW > 0.28) activeVoronoiCode = SCRATCH_ARCH_MOD.landformCode;
      }
    }

    if (this._grandArenasEnabled && distOrigin > 260.0 && !isOcean && !isLava) {
      if (this._applyGrandArenasToNatural(wx, wz, height, cliffiness, SCRATCH_ARCH_MOD)) {
        height = SCRATCH_ARCH_MOD.height;
        cliffiness = SCRATCH_ARCH_MOD.cliffiness;
        activeVoronoiCode = SCRATCH_ARCH_MOD.landformCode;
      }
    }

    height = clamp(height, -12.0, 76.0);

    // 8. Macro Geomorphology Zone Code (0..6 terrestrial/ocean; 7=lake and 8=river upgraded during hydrology pass)
    let macroZoneCode = 0; // ALLUVIAL_PLAIN
    if (isOcean || (coastalSubCode > 0 && dCoast > -40.0)) {
      macroZoneCode = 6; // OCEAN_COAST
    } else if (isLava || wVolcano >= 0.40) {
      macroZoneCode = 5; // ACTIVE_VOLCANO
    } else if (wSnow >= 0.44 || (height >= 36.0 && wVolcano < 0.25 && wAlpine < 0.55)) {
      macroZoneCode = 4; // SNOW_MOUNTAIN
    } else if (wAlpine >= 0.44 || (dNorthPass < 155.0 && height >= 24.0) || (height >= 24.0 && wPlateau < 0.46 && wSnow < 0.44)) {
      macroZoneCode = 3; // ALPINE_MOUNTAIN
    } else if (wPlateau >= 0.44 || (height >= 20.0 && height <= 34.5 && plateauEscarpment > 0.15)) {
      macroZoneCode = 2; // HIGH_PLATEAU
    } else if (height >= 9.3 || wHills >= wPlain) {
      macroZoneCode = 1; // ROLLING_HILLS
    } else {
      macroZoneCode = 0; // ALLUVIAL_PLAIN
    }

    let landformCode = 0;
    if (coastalSubCode === 2) landformCode = 5;
    else if (coastalSubCode === 1 || coastalSubCode === 3) landformCode = 7;
    else if (macroZoneCode === 5) landformCode = 11;
    else if (macroZoneCode === 4 || height >= PERMANENT_SNOWLINE_Y) landformCode = 2;
    else if (macroZoneCode === 2) landformCode = 1;
    else if (macroZoneCode === 0) landformCode = 3;
    else if (activeVoronoiCode >= 0) landformCode = activeVoronoiCode;

    out.height = height;
    out.cliffiness = clamp(cliffiness, 0, 1);
    out.landformCode = landformCode;
    out.macroZoneCode = macroZoneCode;
    out.escarpmentFactor = clamp(escarpmentFactor, 0, 1);
    out.coastalSubCode = coastalSubCode;
    out.isOcean = isOcean;
    out.isLava = isLava;
    out.lavaElevation = lavaElevation;
    return out;
  }

  _evalNaturalMoisture(wx, wz) {
    const tc = this._tectonics;
    const baseM = clamp(
      0.52 + tc.moistureBias * 0.35 + 0.42 * this.moistureNoise.fbm2D(wx * 0.0045 - 11.2, wz * 0.0045 + 31.4, 3),
      0.04,
      0.98
    );
    const vDist = Math.hypot(wx - this._volcano.cx, wz - this._volcano.cz);
    const volcDry = 1.0 - (1.0 - smoothstep(140.0, 440.0, vDist)) * 0.78;
    const coast = this._evalCoastlineGeometry(wx, wz);
    const maritimeHumid = smoothstep(-280.0, 60.0, coast.dCoast) * 0.24;
    const eastSylvanHumid = wx > 380.0 ? smoothstep(380.0, 860.0, wx) * 0.16 : 0.0;
    return clamp((baseM + maritimeHumid + eastSylvanHumid) * volcDry, 0.03, 0.98);
  }

  _evalNaturalBeltShift(wx, wz) {
    const tc = this._tectonics;
    return this.biomeBeltNoise.noise2D(
      (wx + tc.biomeShiftX) * 0.0038,
      (wz + tc.biomeShiftZ) * 0.0038
    );
  }

  _ensureCoarseVertex(ix, iz) {
    const idx = iz * COARSE_DIM + ix;
    if (this._coarseReady[idx] >= 1) return idx;
    const wx = COARSE_MIN_M + ix * COARSE_STEP_M;
    const wz = COARSE_MIN_M + iz * COARSE_STEP_M;

    this._evalSeedNaturalTerrain(wx, wz, SCRATCH_NAT_EVAL);
    this._coarseH[idx] = SCRATCH_NAT_EVAL.height;
    this._coarseC[idx] = SCRATCH_NAT_EVAL.cliffiness;
    this._coarseLF[idx] = SCRATCH_NAT_EVAL.landformCode;
    this._coarseMZ[idx] = SCRATCH_NAT_EVAL.macroZoneCode;
    this._coarseCS[idx] = SCRATCH_NAT_EVAL.coastalSubCode;
    this._coarseM[idx] = this._evalNaturalMoisture(wx, wz);
    this._coarseB[idx] = this._evalNaturalBeltShift(wx, wz);
    this._coarseReady[idx] = 1;
    return idx;
  }

  _ensureCoarseTreeVertex(ix, iz) {
    const idx = this._ensureCoarseVertex(ix, iz);
    if (this._coarseReady[idx] >= 2) return idx;
    const wx = COARSE_MIN_M + ix * COARSE_STEP_M;
    const wz = COARSE_MIN_M + iz * COARSE_STEP_M;
    const forestPatch = 0.5 + 0.5 * this.moistureNoise.noise2D(wx * 0.022 + 7.7, wz * 0.022 - 4.3);
    const gladeSignal = this.biomeBeltNoise.noise2D(wx * 0.031 - 14.2, wz * 0.031 + 19.8);
    const gladeOpen = gladeSignal > 0.56 ? (1.0 - smoothstep(0.56, 0.76, gladeSignal)) : 1.0;
    this._coarseT[idx] = forestPatch * gladeOpen;
    this._coarseReady[idx] = 2;
    return idx;
  }

  _warmJitHotPaths() {
    this.sampleMacro(0, 4.5);
    this.sampleMacro(26.0, 25.0);
    this.sampleMacro(-24.5, 14.5);
    this.sampleMacro(245, 425);
    this.sampleMacro(-685, 95);
    this.sampleMacro(925, 35);
    this.sampleMacro(-65, -715);
    this.queryRoadAt(0, 4.5);
    this.getHostileAtmosphereInfluenceAt(this._volcano.cx, this._volcano.cz);
  }

  _primeTypeFeedback() {
    this._warmJitHotPaths();
    this.sampleChunkGrid(0, 0);
  }

  /* ==========================================================================
   * 3B. Starter Compatibility Anchors & Voxel Architecture Footprints
   * ======================================================================== */

  _buildAnchorsAndStructures() {
    const jitterRng = this.rng.fork('anchor_jitter');
    const jx = (amp) => Math.round(jitterRng.range(-amp, amp));

    const millGorge = {
      id: 'anchor_mill_gorge',
      nameZh: '碎石水车峡谷驿',
      nameEn: 'Stone-Mill Waterfall Gorge',
      x: 0,
      z: 0,
      baseY: 6.0,
      radius: 56,
      blendRadius: 74,
      biome: BIOMES.RIVER_GORGE,
      discoveredOnStart: true,
      questMarkedOnStart: true,
      hiddenOnStart: false,
      description: '双层飞瀑穿流而过的碎石峡谷驿站，西崖铁匠水车转动不息，东岸橡木桶旅店与灰星冒险者公会灯火温暖。',
      caravanSpawn: { x: -13.5, y: 6.0, z: 9.5, yaw: 2.35 },
      pois: [
        { id: 'poi_blacksmith_forge', nameZh: '铁砧炉坊与水车磨坊', x: -15.5, y: 6.0, z: -5.5 },
        { id: 'poi_oak_barrel_inn', nameZh: '橡木桶旅店', x: 18.5, y: 6.5, z: -2.0 },
        { id: 'poi_adventurers_guild_hall', nameZh: '灰星冒险者公会总馆', x: 26.0, y: 6.5, z: 25.0 },
        { id: 'poi_sunny_riverbend_homestead', nameZh: '向阳河湾农庄', x: -24.5, y: 4.5, z: 14.5 },
        { id: 'poi_stone_arch_bridge', nameZh: '中层石拱桥', x: 0.0, y: 5.5, z: 4.5 },
        { id: 'poi_upper_plank_bridge', nameZh: '高崖木索吊桥', x: 0.0, y: 8.5, z: -11.5 },
        { id: 'poi_upper_watch_ruin', nameZh: '断垣瞭望台', x: -16.5, y: 9.5, z: -19.5 },
      ],
    };

    const highTown = {
      id: 'anchor_high_town',
      nameZh: '鸦冠设防边城',
      nameEn: 'Crowncrag Walled Town',
      x: 168 + jx(8),
      z: -96 + jx(8),
      baseY: 7.0,
      radius: 62,
      blendRadius: 86,
      biome: BIOMES.WALLED_TOWN,
      discoveredOnStart: false,
      questMarkedOnStart: true,
      hiddenOnStart: false,
      description: '高耸石墙环卫的边陲重镇，拥有可登临巡行的十米雉堞城墙、哥特礼拜堂、药剂行会与中心涌泉广场。',
      pois: [],
    };
    highTown.pois.push(
      { id: 'poi_market_bounty_board', nameZh: '市集悬赏告示牌', x: highTown.x - 4, y: 7.25, z: highTown.z + 4 },
      { id: 'poi_gothic_chapel', nameZh: '晨曦哥特礼拜堂', x: highTown.x + 16, y: 8.0, z: highTown.z - 14 },
      { id: 'poi_crow_apothecary', nameZh: '鸦羽药剂铺', x: highTown.x - 18, y: 7.0, z: highTown.z - 8 },
      { id: 'poi_walkable_battlements', nameZh: '南门十米雉堞城墙', x: highTown.x, y: 10.0, z: highTown.z + 32 },
    );

    const sunkenAbbey = {
      id: 'anchor_sunken_abbey',
      nameZh: '沉钟修道院遗迹',
      nameEn: 'Sunken Bell Abbey',
      x: -152 + jx(8),
      z: 128 + jx(8),
      baseY: 5.5,
      radius: 56,
      blendRadius: 78,
      biome: BIOMES.SUNKEN_MARSH_RUINS,
      discoveredOnStart: false,
      questMarkedOnStart: true,
      hiddenOnStart: false,
      description: '半淹于碧绿暗河溶潭中的古老哥特修道院残垣，苔石尖拱下隐藏着幽蓝地宫阶梯、倾颓铜钟塔与学者考察营地。',
      pois: [],
    };
    sunkenAbbey.pois.push(
      { id: 'poi_abbey_crypt', nameZh: '沉钟地宫入口', x: sunkenAbbey.x, y: 3.0, z: sunkenAbbey.z - 12 },
      { id: 'poi_standing_stones', nameZh: '古环符文立石', x: sunkenAbbey.x - 20, y: 4.0, z: sunkenAbbey.z + 10 },
      { id: 'poi_scholar_camp', nameZh: '学者考察营地', x: sunkenAbbey.x + 18, y: 5.5, z: sunkenAbbey.z + 14 },
    );

    const goblinWatch = {
      id: 'anchor_goblin_watch',
      nameZh: '断桥地精哨卡',
      nameEn: 'Broken-Span Goblin Outpost',
      x: -116 + jx(8),
      z: -92 + jx(8),
      baseY: 6.0,
      radius: 48,
      blendRadius: 68,
      biome: BIOMES.BROKEN_BADLANDS,
      discoveredOnStart: false,
      questMarkedOnStart: true,
      hiddenOnStart: false,
      description: '盘踞在古石栈桥断口上的地精劫掠哨卡，原木尖桩寨墙环绕，摇晃木板横跨深涧，双层狙击箭塔俯瞰峡道。',
      pois: [
        { id: 'poi_goblin_span', nameZh: '断桥木跳板', x: 0, y: 6.0, z: 0 },
        { id: 'poi_goblin_sniper_tower', nameZh: '地精高架哨塔', x: 0, y: 9.5, z: 0 },
      ],
    };
    goblinWatch.pois[0].x = goblinWatch.x;
    goblinWatch.pois[0].z = goblinWatch.z;
    goblinWatch.pois[1].x = goblinWatch.x - 12;
    goblinWatch.pois[1].z = goblinWatch.z - 10;

    const factionKeep = {
      id: 'anchor_faction_keep',
      nameZh: '白银守望军塞',
      nameEn: 'Silverwatch Keep',
      x: 152 + jx(8),
      z: 144 + jx(8),
      baseY: 8.0,
      radius: 54,
      blendRadius: 76,
      biome: BIOMES.SILVER_CITADEL,
      discoveredOnStart: false,
      questMarkedOnStart: true,
      hiddenOnStart: false,
      description: '白银守望骑士团驻守的白岗岩高地军塞，双塔瓮城锻铁落闸高悬，银蓝纹章旌旗猎猎，校场与军械库戒备森严。',
      pois: [],
    };
    factionKeep.pois.push(
      { id: 'poi_silverwatch_hall', nameZh: '白银指挥主堡', x: factionKeep.x, y: 8.5, z: factionKeep.z - 12 },
      { id: 'poi_silverwatch_parapet', nameZh: '军塞望楼高台', x: factionKeep.x + 18, y: 11.5, z: factionKeep.z + 18 },
    );

    const abyssCathedral = {
      id: 'anchor_abyss_cathedral',
      nameZh: '裂冠深渊圣堂',
      nameEn: 'Cinder-Crown Abyssal Sanctum',
      x: -24 + jx(10),
      z: -316 + jx(10),
      baseY: 11.5,
      radius: 62,
      blendRadius: 88,
      biome: BIOMES.ABYSSAL_CRAG,
      discoveredOnStart: false,
      questMarkedOnStart: false,
      hiddenOnStart: true,
      description: '隐匿于北方焦岩深渊之上的黑曜玄武岩裂冠圣堂，发光水银导流渠汇聚于四根黑铁锁链缠绕的祭坛巨柱之下。',
      pois: [],
    };
    abyssCathedral.pois.push(
      { id: 'poi_abyss_altar', nameZh: '裂冠黑曜祭坛', x: abyssCathedral.x, y: 12.5, z: abyssCathedral.z - 14 },
      { id: 'poi_abyss_nave', nameZh: '深渊肋拱圣殿', x: abyssCathedral.x, y: 11.5, z: abyssCathedral.z + 8 },
    );

    this.anchors = [millGorge, highTown, sunkenAbbey, goblinWatch, factionKeep, abyssCathedral];
    for (const a of this.anchors) {
      this.anchorMap.set(a.id, a);
      this._internAnchorId(a.id);
      this._internZoneTag(a.id);
    }

    for (const zt of [
      'blacksmith_terrace', 'inn_courtyard', 'upper_watch_ruins', 'upper_bridge_steps_west',
      'carved_stone_stairs_north', 'upper_bridge_steps_east', 'upper_cliff_overlook',
      'stone_bridge_approach_west', 'carved_stone_stairs_east', 'west_river_ledge', 'east_river_ledge',
      'stone_bridge', 'upper_wood_bridge', 'town_fountain_plaza', 'town_artisan_terrace',
      'gothic_chapel_dais', 'town_south_gate_stairs', 'town_battlements', 'sunken_cloister_pool',
      'abbey_crypt_steps', 'ranger_campsite', 'watchtower_ruin', 'wayside_shrine',
      'ruined_watchstone', 'bandit_campfire', 'homestead_meadow_terrace', 'labyrinth_gate_dais',
      'guild_pavilion_plaza', 'settlement_foundation_terrace', 'hostile_domain_bastion',
    ]) {
      this._internZoneTag(zt);
    }

    this._registerMillGorgeArchitecture(millGorge);
    this._registerHighTownArchitecture(highTown);
    this._registerSunkenAbbeyArchitecture(sunkenAbbey);
    this._registerGoblinWatchArchitecture(goblinWatch);
    this._registerFactionKeepArchitecture(factionKeep);
    this._registerAbyssCathedralArchitecture(abyssCathedral);
  }

  _addLadder(ladder) {
    this.ladders.push(ladder);
    this.structures.push({
      id: ladder.id,
      type: 'wooden_ladder',
      anchorId: ladder.anchorId,
      minX: ladder.x - 1.0,
      maxX: ladder.x + 1.0,
      minZ: ladder.z - 1.0,
      maxZ: ladder.z + 1.0,
      baseY: ladder.bottomY,
      topY: ladder.topY,
      ladder,
    });
  }

  _registerMillGorgeArchitecture(a) {
    this.structures.push(
      {
        id: 'mill_stone_arch_bridge',
        type: 'stone_arch_bridge',
        anchorId: a.id,
        minX: -11.5, maxX: 11.5,
        minZ: 2.0, maxZ: 7.0,
        deckY: 5.5,
        baseY: 1.5,
        topY: 7.5,
      },
      {
        id: 'mill_upper_plank_bridge',
        type: 'wood_suspension_bridge',
        anchorId: a.id,
        minX: -11.5, maxX: 11.5,
        minZ: -12.75, maxZ: -10.25,
        deckY: 8.5,
        baseY: 5.5,
        topY: 11.2,
      },
      {
        id: 'mill_blacksmith_smithy',
        type: 'blacksmith_smithy',
        anchorId: a.id,
        minX: -22.0, maxX: -5.0,
        minZ: -16.5, maxZ: -1.0,
        baseY: 6.0,
        topY: 16.5,
        waterwheelCenter: { x: -6.3, y: 5.25, z: -6.2, radius: 2.45 },
        chimneyTop: { x: -17.12, y: 12.85, z: -8.0 },
        hearthLight: { x: -17.0, y: 7.3, z: -7.2, color: 0xff5a1f, intensity: 2.6, distance: 15 },
      },
      {
        id: 'mill_oak_barrel_inn',
        type: 'half_timbered_inn',
        anchorId: a.id,
        minX: 7.5, maxX: 28.0,
        minZ: -10.0, maxZ: 15.0,
        baseY: 6.5,
        topY: 16.0,
        lanternLight: { x: 15.2, y: 8.8, z: -2.0, color: 0xffb347, intensity: 1.9, distance: 14 },
        courtyardLanternLight: { x: 11.2, y: 8.6, z: 4.2, color: 0xffa733, intensity: 1.45, distance: 12 },
      },
      {
        id: 'mill_adventurers_guild_hall',
        type: 'adventurers_guild_hall',
        anchorId: a.id,
        cx: STARTER_GUILD_HALL_CX,
        cz: STARTER_GUILD_HALL_CZ,
        minX: 18.0, maxX: 33.4,
        minZ: 18.8, maxZ: 34.8,
        baseY: 6.5,
        topY: 17.5,
      },
      {
        id: 'mill_upper_watch_ruin',
        type: 'watchtower_ruin',
        anchorId: a.id,
        cx: -17.5,
        cz: -19.5,
        minX: -22.5, maxX: -12.5,
        minZ: -24.5, maxZ: -15.0,
        baseY: 9.5,
        topY: 16.2,
      },
      {
        id: 'mill_caravan_wagon',
        type: 'caravan_camp',
        anchorId: a.id,
        x: -18.5,
        z: 30.5,
        cx: -18.5,
        cz: 30.5,
        minX: -23.0, maxX: -14.0,
        minZ: 26.5, maxZ: 34.5,
        baseY: 6.0,
        topY: 9.0,
      },
    );

    this.collisionBoxes.push(
      { minX: -21.5, maxX: -11.5, minZ: -10.5, maxZ: -8.5, minY: 6.0, maxY: 12.0 },
      { minX: -21.5, maxX: -19.75, minZ: -10.5, maxZ: -2.0, minY: 6.0, maxY: 10.5 },
      { minX: -18.5, maxX: -15.75, minZ: -8.5, maxZ: -6.25, minY: 6.0, maxY: 12.5 },
      { minX: 16.5, maxX: 27.5, minZ: -9.5, maxZ: -8.25, minY: 6.5, maxY: 14.0 },
      { minX: 16.5, maxX: 27.5, minZ: 4.25, maxZ: 5.5, minY: 6.5, maxY: 14.0 },
      { minX: 26.25, maxX: 27.5, minZ: -9.5, maxZ: 5.5, minY: 6.5, maxY: 14.0 },
      { minX: 16.5, maxX: 17.6, minZ: -9.5, maxZ: -3.25, minY: 6.5, maxY: 9.5 },
      { minX: 16.5, maxX: 17.6, minZ: -0.25, maxZ: 5.5, minY: 6.5, maxY: 9.5 },
    );

    this._addLadder({
      id: 'ladder_west_river_to_bridge',
      anchorId: a.id,
      x: -7.25,
      z: 7.35,
      bottomY: 2.5,
      topY: 5.5,
      bottomExit: { x: -7.25, y: 2.5, z: 8.25 },
      topExit: { x: -7.75, y: 5.5, z: 6.5 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    });

    this._addLadder({
      id: 'ladder_east_river_to_courtyard',
      anchorId: a.id,
      x: 7.25,
      z: 7.35,
      bottomY: 2.5,
      topY: 5.5,
      bottomExit: { x: 7.25, y: 2.5, z: 8.25 },
      topExit: { x: 8.0, y: 5.5, z: 6.5 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    });

    this._addLadder({
      id: 'ladder_west_forge_to_watch',
      anchorId: a.id,
      x: -14.5,
      z: -12.5,
      bottomY: 6.0,
      topY: 9.5,
      bottomExit: { x: -14.5, y: 6.0, z: -11.5 },
      topExit: { x: -14.5, y: 9.5, z: -13.5 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    });

    this._addLadder({
      id: 'ladder_east_inn_to_overlook',
      anchorId: a.id,
      x: 14.5,
      z: -12.5,
      bottomY: 6.5,
      topY: 9.5,
      bottomExit: { x: 14.5, y: 6.5, z: -11.5 },
      topExit: { x: 14.5, y: 9.5, z: -13.5 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    });
  }

  _registerHighTownArchitecture(a) {
    this.structures.push(
      {
        id: 'town_walls_and_gate',
        type: 'walled_town_fortifications',
        anchorId: a.id,
        cx: a.x, cz: a.z,
        minX: a.x - 39, maxX: a.x + 39,
        minZ: a.z - 39, maxZ: a.z + 41,
        baseY: 7.0,
        battlementY: 10.0,
        topY: 20.5,
      },
      {
        id: 'town_gothic_chapel',
        type: 'gothic_chapel',
        anchorId: a.id,
        cx: a.x + 16, cz: a.z - 14,
        minX: a.x + 5, maxX: a.x + 28,
        minZ: a.z - 26, maxZ: a.z - 2,
        baseY: 8.0,
        topY: 27.0,
      },
      {
        id: 'town_apothecary_and_market',
        type: 'town_market_plaza',
        anchorId: a.id,
        cx: a.x - 10, cz: a.z + 2,
        townCx: a.x, townCz: a.z,
        minX: a.x - 29, maxX: a.x + 12,
        minZ: a.z - 28, maxZ: a.z + 26,
        baseY: 7.0,
        topY: 17.5,
      },
    );

    this._addLadder({
      id: 'ladder_town_south_battlement',
      anchorId: a.id,
      x: a.x - 10.0,
      z: a.z + 29.75,
      bottomY: 7.0,
      topY: 10.0,
      bottomExit: { x: a.x - 10.0, y: 7.0, z: a.z + 28.8 },
      topExit: { x: a.x - 10.0, y: 10.0, z: a.z + 31.0 },
      facingYaw: 0,
      normalX: 0,
      normalZ: -1,
    });
    this._addLadder({
      id: 'ladder_town_west_battlement',
      anchorId: a.id,
      x: a.x - 29.75,
      z: a.z + 8.0,
      bottomY: 7.0,
      topY: 10.0,
      bottomExit: { x: a.x - 28.8, y: 7.0, z: a.z + 8.0 },
      topExit: { x: a.x - 31.0, y: 10.0, z: a.z + 8.0 },
      facingYaw: -Math.PI * 0.5,
      normalX: 1,
      normalZ: 0,
    });
  }

  _registerSunkenAbbeyArchitecture(a) {
    this.structures.push({
      id: 'sunken_abbey_complex',
      type: 'sunken_abbey_ruins',
      anchorId: a.id,
      cx: a.x, cz: a.z,
      minX: a.x - 32, maxX: a.x + 32,
      minZ: a.z - 30, maxZ: a.z + 30,
      baseY: 1.5,
      topY: 19.0,
    });
    this._addLadder({
      id: 'ladder_abbey_belltower',
      anchorId: a.id,
      x: a.x + 11.5,
      z: a.z - 14.5,
      bottomY: 5.5,
      topY: 9.0,
      bottomExit: { x: a.x + 11.5, y: 5.5, z: a.z - 13.6 },
      topExit: { x: a.x + 11.5, y: 9.0, z: a.z - 15.5 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    });
  }

  _registerGoblinWatchArchitecture(a) {
    this.structures.push({
      id: 'goblin_broken_span_outpost',
      type: 'goblin_outpost',
      anchorId: a.id,
      cx: a.x, cz: a.z,
      minX: a.x - 28, maxX: a.x + 28,
      minZ: a.z - 26, maxZ: a.z + 26,
      baseY: 2.0,
      topY: 16.5,
    });
    this._addLadder({
      id: 'ladder_goblin_watchtower',
      anchorId: a.id,
      x: a.x - 12.0,
      z: a.z - 7.5,
      bottomY: 6.0,
      topY: 9.5,
      bottomExit: { x: a.x - 12.0, y: 6.0, z: a.z - 6.6 },
      topExit: { x: a.x - 12.0, y: 9.5, z: a.z - 8.5 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    });
  }

  _registerFactionKeepArchitecture(a) {
    this.structures.push({
      id: 'silverwatch_keep_fortress',
      type: 'silverwatch_keep',
      anchorId: a.id,
      cx: a.x, cz: a.z,
      minX: a.x - 32, maxX: a.x + 32,
      minZ: a.z - 32, maxZ: a.z + 34,
      baseY: 8.0,
      topY: 23.0,
    });
    this._addLadder({
      id: 'ladder_silverwatch_parapet',
      anchorId: a.id,
      x: a.x + 15.5,
      z: a.z + 18.0,
      bottomY: 8.0,
      topY: 11.5,
      bottomExit: { x: a.x + 14.5, y: 8.0, z: a.z + 18.0 },
      topExit: { x: a.x + 16.5, y: 11.5, z: a.z + 18.0 },
      facingYaw: Math.PI * 0.5,
      normalX: -1,
      normalZ: 0,
    });
  }

  _registerAbyssCathedralArchitecture(a) {
    this.structures.push({
      id: 'cinder_crown_abyss_sanctum',
      type: 'abyss_cathedral',
      anchorId: a.id,
      cx: a.x, cz: a.z,
      minX: a.x - 36, maxX: a.x + 36,
      minZ: a.z - 38, maxZ: a.z + 36,
      baseY: 11.5,
      topY: 26.5,
    });
    this._addLadder({
      id: 'ladder_abyss_sanctum_ledge',
      anchorId: a.id,
      x: a.x - 16.0,
      z: a.z + 16.5,
      bottomY: 8.5,
      topY: 11.5,
      bottomExit: { x: a.x - 16.0, y: 8.5, z: a.z + 17.5 },
      topExit: { x: a.x - 16.0, y: 11.5, z: a.z + 15.5 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    });
  }

  /* ==========================================================================
   * 3C. Watershed Inland Lakes & Strictly Downhill River Network
   * ======================================================================== */

  _appendRiverChain(riverId, waypoints, stepsPerSpan = 10, allowSandbars = false) {
    // Enforce strict monotonic downhill water elevation on control points before spline subdivision
    const monoPts = waypoints.map((p) => ({ ...p }));
    for (let i = 1; i < monoPts.length; i++) {
      if (monoPts[i].waterY > monoPts[i - 1].waterY) {
        monoPts[i].waterY = monoPts[i - 1].waterY;
      }
    }

    const subdivided = this._subdivideCatmullRom(monoPts, stepsPerSpan);
    // Clamp subdivided spline waterY so Catmull-Rom overshoot NEVER produces uphill backflow!
    for (let i = 1; i < subdivided.length; i++) {
      if (subdivided[i].waterY > subdivided[i - 1].waterY) {
        subdivided[i].waterY = subdivided[i - 1].waterY;
      }
    }

    for (let i = 0; i < subdivided.length - 1; i++) {
      const p0 = subdivided[i];
      const p1 = subdivided[i + 1];
      const hw = (p0.halfWidth + p1.halfWidth) * 0.5;
      const vx = p1.x - p0.x;
      const vz = p1.z - p0.z;
      const segLen = Math.hypot(vx, vz);
      const reach = hw * 3.8 + 18.0;
      const mx = (p0.x + p1.x) * 0.5;
      const mz = (p0.z + p1.z) * 0.5;
      const waterYA = p0.waterY;
      const waterYB = Math.min(p0.waterY, p1.waterY);
      const dropRate = segLen > 1e-4 ? (waterYA - waterYB) / segLen : 0.0;
      const isPlungeWaterfall = dropRate > 0.22;
      const hasSandbar = allowSandbars && !isPlungeWaterfall && hw >= 5.2 && (mx * mx + mz * mz) > 6400.0;

      this.riverSegments.push({
        riverId,
        seqIndex: i,
        ax: p0.x,
        az: p0.z,
        bx: p1.x,
        bz: p1.z,
        vx,
        vz,
        invLenSq: (vx * vx + vz * vz) > 1e-8 ? 1.0 / (vx * vx + vz * vz) : 0.0,
        minX: Math.min(p0.x, p1.x) - reach,
        maxX: Math.max(p0.x, p1.x) + reach,
        minZ: Math.min(p0.z, p1.z) - reach,
        maxZ: Math.max(p0.z, p1.z) + reach,
        halfWidth: hw,
        waterYA,
        waterYB,
        waterY: (waterYA + waterYB) * 0.5,
        isPlungeWaterfall,
        hasSandbar,
      });
    }
  }

  _registerWatershedLake(spec, rng) {
    const ang = spec.angle !== undefined ? spec.angle : rng.range(0, Math.PI);
    const lk = {
      id: spec.id,
      nameZh: spec.nameZh,
      nameEn: spec.nameEn,
      lakeType: spec.lakeType || 'mirror_plain_lake',
      x: spec.x,
      z: spec.z,
      rx: spec.rx,
      rz: spec.rz,
      invRx: 1.0 / spec.rx,
      invRz: 1.0 / spec.rz,
      maxR: Math.max(spec.rx, spec.rz) * 1.48 + 16.0,
      waterY: spec.waterY,
      waterLevel: spec.waterY,
      bedDepthM: spec.bedDepthM || 2.8,
      shoalIsland: Boolean(spec.shoalIsland),
      angle: ang,
      cosA: Math.cos(ang),
      sinA: Math.sin(ang),
      covePhase: rng.range(0, Math.PI * 2),
    };
    this.lakes.push(lk);
    return lk;
  }

  _buildRiverNetwork() {
    const rivRng = this.rng.fork('continent_watershed_rivers_v15');
    const tc = this._tectonics;
    const abbey = this.anchorMap.get('anchor_sunken_abbey');
    const goblin = this.anchorMap.get('anchor_goblin_watch');

    // 1. Four Major Continental Watershed Inland Lakes (Alpine Tarn, High-Plateau Fault Lake, Sylvan Mirror Lake, Alluvial Heartland Lake)
    const frostTarn = this._registerWatershedLake({
      id: 'lake_frostspine_glacial_tarn',
      nameZh: '霜脊雪山冰斗天池',
      nameEn: 'Frostspine Glacial Tarn',
      lakeType: 'alpine_glacial_lake',
      x: Math.round(145 + rivRng.range(-28, 28)),
      z: Math.round(-935 + rivRng.range(-25, 25)),
      rx: 76,
      rz: 56,
      waterY: 39.5,
      bedDepthM: 4.6,
      shoalIsland: false,
    }, rivRng);

    const plateauLake = this._registerWatershedLake({
      id: 'lake_plateau_skyglass',
      nameZh: '苍穹高原断层明镜湖',
      nameEn: 'Skyglass Plateau Fault Lake',
      lakeType: 'plateau_fault_lake',
      x: Math.round(tc.plateauCenterX + 45 + rivRng.range(-22, 22)),
      z: Math.round(tc.plateauCenterZ - 25 + rivRng.range(-22, 22)),
      rx: 84,
      rz: 62,
      waterY: 22.8,
      bedDepthM: 3.8,
      shoalIsland: true,
    }, rivRng);

    const sylvanLake = this._registerWatershedLake({
      id: 'lake_sylvan_whitebirch_mirror',
      nameZh: '白桦森海圣镜大湖',
      nameEn: 'Whitebirch Sacred Mirror Lake',
      lakeType: 'sylvan_sacred_lake',
      x: Math.round(tc.sylvanCenterX - 95 + rivRng.range(-18, 18)),
      z: Math.round(tc.sylvanCenterZ + 35 + rivRng.range(-18, 18)),
      rx: 108,
      rz: 82,
      waterY: 12.6,
      bedDepthM: 4.2,
      shoalIsland: true,
    }, rivRng);

    const heartlandLake = this._registerWatershedLake({
      id: 'lake_alluvial_dawn_mirror',
      nameZh: '晨辉平原明镜大湖',
      nameEn: 'Dawnplain Alluvial Mirror Lake',
      lakeType: 'alluvial_mirror_lake',
      x: Math.round(85 + rivRng.range(-18, 18)),
      z: Math.round(335 + rivRng.range(-18, 18)),
      rx: 86,
      rz: 64,
      waterY: 5.4,
      bedDepthM: 2.9,
      shoalIsland: true,
    }, rivRng);

    // 2. Grand Continental Main-Stem Dawn River:
    //    Originates at Frostspine Glacial Tarn (39.5m) -> Northern Gorge -> Central-East Valley ->
    //    Dawncrest Alluvial Plain Confluence (5.2m) -> Seagull Ocean Bay Estuary (SEA_LEVEL_Y = 3.8m)
    const estuaryX = tc.estuaryBayX;
    const mainDawnRiver = [
      { x: frostTarn.x, z: frostTarn.z + 42, halfWidth: 5.2, waterY: 39.5 },
      { x: frostTarn.x + 55 + rivRng.range(-18, 18), z: -760, halfWidth: 5.6, waterY: 32.0 },
      { x: 265 + rivRng.range(-24, 24), z: -560, halfWidth: 6.2, waterY: 22.5 },
      { x: 335 + rivRng.range(-22, 22), z: -340, halfWidth: 6.8, waterY: 13.8 },
      { x: 365 + rivRng.range(-20, 20), z: -120, halfWidth: 7.8, waterY: 9.6 },
      { x: 355 + rivRng.range(-18, 18), z: 110, halfWidth: 9.2, waterY: 7.2 },
      { x: 320 + rivRng.range(-16, 16), z: 295, halfWidth: 10.8, waterY: 5.8 },
      { x: 285 + rivRng.range(-14, 14), z: 455, halfWidth: 12.6, waterY: 4.8 },
      { x: lerp(285, estuaryX, 0.55), z: 615, halfWidth: 15.2, waterY: 4.2 },
      { x: estuaryX, z: tc.southCoastBaseZ - 55, halfWidth: 19.5, waterY: SEA_LEVEL_Y },
      { x: estuaryX - 12, z: tc.southCoastBaseZ + 85, halfWidth: 25.0, waterY: SEA_LEVEL_Y },
    ];
    this._mainRiverNorthX = frostTarn.x;
    this._mainRiverSouthX = estuaryX;
    this._appendRiverChain('river_grand_dawn_mainstem', mainDawnRiver, 12, true);

    // 3. Eastern Sylvan Sacred Lake Tributary:
    //    Flows from Whitebirch Sacred Mirror Lake (12.6m) -> Rolling Hills -> Alluvial Plain Confluence (5.5m)
    const sylvanTributary = [
      { x: sylvanLake.x - 75, z: sylvanLake.z + 32, halfWidth: 5.8, waterY: 12.6 },
      { x: 615 + rivRng.range(-18, 18), z: 235 + rivRng.range(-16, 16), halfWidth: 6.6, waterY: 9.8 },
      { x: 475 + rivRng.range(-16, 16), z: 315 + rivRng.range(-16, 16), halfWidth: 7.6, waterY: 7.1 },
      { x: 365 + rivRng.range(-14, 14), z: 375 + rivRng.range(-12, 12), halfWidth: 8.8, waterY: 5.5 },
      { x: 300, z: 415, halfWidth: 10.2, waterY: 5.0 },
    ];
    this._appendRiverChain('river_sylvan_mirror_tributary', sylvanTributary, 10, true);

    // 4. Western High-Plateau Escarpment Waterfall River:
    //    Flows from Skyglass Plateau Lake (22.8m) -> Plunges over Eastern Plateau Escarpment ->
    //    Dawnplain Mirror Lake (5.4m) -> Main Stem Confluence (4.5m)
    const plateauEscarpmentRiver = [
      { x: plateauLake.x + 58, z: plateauLake.z + 24, halfWidth: 4.8, waterY: 22.8 },
      { x: -495 + rivRng.range(-14, 14), z: -235 + rivRng.range(-14, 14), halfWidth: 5.0, waterY: 21.6 },
      { x: -385, z: -165, halfWidth: 4.6, waterY: 20.4 },
      { x: -340, z: -130, halfWidth: 5.4, waterY: 12.2 }, // Escarpment plunge waterfall!
      { x: -235 + rivRng.range(-16, 16), z: 15, halfWidth: 6.0, waterY: 9.4 },
      { x: -75 + rivRng.range(-16, 16), z: 215, halfWidth: 6.8, waterY: 6.8 },
      { x: heartlandLake.x - 42, z: heartlandLake.z - 18, halfWidth: 8.2, waterY: 5.4 },
      { x: heartlandLake.x + 52, z: heartlandLake.z + 26, halfWidth: 8.4, waterY: 5.3 },
      { x: 215, z: 495, halfWidth: 9.4, waterY: 4.5 },
      { x: lerp(285, estuaryX, 0.45), z: 585, halfWidth: 11.2, waterY: 4.25 },
    ];
    this._appendRiverChain('river_plateau_escarpment_cascade', plateauEscarpmentRiver, 11, true);

    // 5. Southwest Alpine Granite Gorge River -> Southwest Ocean Fjord Mouth (3.8m)
    const swAlpineRiver = [
      { x: tc.alpineCenterX + 120, z: tc.alpineCenterZ - 90, halfWidth: 4.0, waterY: 29.5 },
      { x: -760 + rivRng.range(-18, 18), z: 265, halfWidth: 4.8, waterY: 19.2 },
      { x: -640 + rivRng.range(-18, 18), z: 465, halfWidth: 6.2, waterY: 10.8 },
      { x: -535 + rivRng.range(-18, 18), z: 645, halfWidth: 8.0, waterY: 5.8 },
      { x: -485, z: tc.southCoastBaseZ + 35, halfWidth: 12.5, waterY: SEA_LEVEL_Y },
    ];
    this._appendRiverChain('river_southwest_granite_fjord', swAlpineRiver, 10, true);

    // 6. Starter (0,0) Mill Gorge Waterfall Stream -> Sunken Abbey Karst Sinkhole Siphon
    //    100% preserves (0,0) 9.2m -> 5.6m -> 2.0m dual waterfall & Sunken Abbey 1.92m cloister basin with zero uphill flow!
    const starterKarstStream = [
      { x: 18 + rivRng.range(-12, 12), z: -265, halfWidth: 4.4, waterY: 10.6 },
      { x: 6 + rivRng.range(-8, 8), z: -145, halfWidth: 4.1, waterY: 9.6 },
      { x: 0, z: -42, halfWidth: 3.9, waterY: 9.2 },
      { x: 0, z: 0, halfWidth: 3.8, waterY: 2.0 },
      { x: 2.5, z: 42, halfWidth: 4.3, waterY: 2.0 },
      { x: -42, z: 86, halfWidth: 5.6, waterY: 1.98 },
      { x: abbey.x - 6, z: abbey.z + 4, halfWidth: 8.4, waterY: 1.95 },
    ];
    this._appendRiverChain('river_starter_mill_karst_gorge', starterKarstStream, 10, false);

    const goblinRavineCreek = [
      { x: goblin.x - 58, z: goblin.z - 42, halfWidth: 3.1, waterY: 6.8 },
      { x: goblin.x, z: goblin.z, halfWidth: 2.8, waterY: 2.0 },
      { x: goblin.x - 28, z: goblin.z + 58, halfWidth: 4.2, waterY: 1.98 },
      { x: abbey.x - 10, z: abbey.z + 2, halfWidth: 6.8, waterY: 1.95 },
    ];
    this._appendRiverChain('river_goblin_ravine_tributary', goblinRavineCreek, 8, false);
  }

  /* ==========================================================================
   * 3D. Causal Settlement Distant Poisson-Repulsion Solver & 5 Hostile Domains
   * ======================================================================== */

  _distToNearestRiver(wx, wz) {
    let minSq = Infinity;
    let bestSeg = null;
    for (let i = 0; i < this.riverSegments.length; i++) {
      const seg = this.riverSegments[i];
      const dSq = distSqToRiverSeg(wx, wz, seg);
      if (dSq < minSq) {
        minSq = dSq;
        bestSeg = seg;
      }
    }
    return { dist: Math.sqrt(minSq), seg: bestSeg };
  }

  _distToNearestLakeShore(wx, wz) {
    let minShoreDist = Infinity;
    let insideAnyLake = false;
    let bestLake = null;
    for (let i = 0; i < this.lakes.length; i++) {
      const lk = this.lakes[i];
      const dx = wx - lk.x;
      const dz = wz - lk.z;
      const ex = (dx * lk.cosA + dz * lk.sinA) * lk.invRx;
      const ez = (-dx * lk.sinA + dz * lk.cosA) * lk.invRz;
      const normD = Math.hypot(ex, ez);
      if (normD < 1.08) insideAnyLake = true;
      const approxR = (lk.rx + lk.rz) * 0.5;
      const shoreD = Math.abs(normD - 1.05) * approxR;
      if (shoreD < minShoreDist) {
        minShoreDist = shoreD;
        bestLake = lk;
      }
    }
    return { shoreDist: minShoreDist, insideAnyLake, lake: bestLake };
  }

  _solveOptimalCausalSite(centerX, centerZ, searchRx, searchRz, rng, minConstraints, scoreFn) {
    let bestPt = null;
    let bestScore = -Infinity;
    const samples = 84;

    for (let s = 0; s < samples; s++) {
      const u = s === 0 ? 0 : rng.range(-1, 1);
      const v = s === 0 ? 0 : rng.range(-1, 1);
      const cx = Math.round(clamp(centerX + u * searchRx, -1290, 1290));
      const cz = Math.round(clamp(centerZ + v * searchRz, -1290, 1290));

      // Check hard distance constraints
      let rejected = false;
      for (let c = 0; c < minConstraints.length; c++) {
        const rule = minConstraints[c];
        const d = Math.hypot(cx - rule.x, cz - rule.z);
        if (d < rule.minDist) {
          rejected = true;
          break;
        }
        if (rule.maxDist && d > rule.maxDist) {
          rejected = true;
          break;
        }
      }
      if (rejected) continue;

      this._evalSeedNaturalTerrain(cx, cz, SCRATCH_NAT_EVAL);
      const lkInfo = this._distToNearestLakeShore(cx, cz);
      const rvInfo = this._distToNearestRiver(cx, cz);

      if (!scoreFn.allowWater) {
        if (SCRATCH_NAT_EVAL.isOcean || SCRATCH_NAT_EVAL.isLava || lkInfo.insideAnyLake) continue;
        if (rvInfo.seg && rvInfo.dist < rvInfo.seg.halfWidth + 10.0) continue;
      }

      const sc = scoreFn(cx, cz, SCRATCH_NAT_EVAL, rvInfo, lkInfo);
      if (sc > bestScore) {
        bestScore = sc;
        bestPt = {
          x: cx,
          z: cz,
          height: SCRATCH_NAT_EVAL.height,
          macroZone: MACRO_ZONE_CODE_TO_ID[SCRATCH_NAT_EVAL.macroZoneCode] || MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS,
          coastalSubCode: SCRATCH_NAT_EVAL.coastalSubCode,
        };
      }
    }

    if (!bestPt) {
      this._evalSeedNaturalTerrain(centerX, centerZ, SCRATCH_NAT_EVAL);
      bestPt = {
        x: Math.round(centerX),
        z: Math.round(centerZ),
        height: Math.max(SEA_LEVEL_Y + 1.2, SCRATCH_NAT_EVAL.height),
        macroZone: MACRO_ZONE_CODE_TO_ID[SCRATCH_NAT_EVAL.macroZoneCode] || MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS,
        coastalSubCode: SCRATCH_NAT_EVAL.coastalSubCode,
      };
    }
    return bestPt;
  }

  _buildCausalSettlementsAndHostileDomains() {
    const sr = this.rng.fork('causal_distant_settlement_solver_v15');
    const tc = this._tectonics;
    const volc = this._volcano;

    this.royalCapitals = [];
    this.mediumTowns = [];
    this.smallVillages = [];
    this.hostileFactionDomains = [];
    this.wildTrailPois = [];

    // -------------------------------------------------------------------------
    // A. 4 Royal Capitals — Strict Pairwise Distance >= 750m (within >= 720m..1050m iron law)
    // -------------------------------------------------------------------------
    const capitalSpecs = [
      {
        id: 'capital_morningstar_dawncrest',
        nameZh: '晨辉圣冠王都',
        nameEn: 'Dawncrest Royal Capital',
        polityId: 'polity_morningstar',
        kingdomId: KINGDOMS.GREYHARBOR_SOUTH,
        settlementType: 'grand_city',
        subtype: 'human_alluvial_capital',
        targetX: 250,
        targetZ: 425,
        rx: 62,
        rz: 58,
        radius: 68,
        blendRadius: 102,
        preferredZone: MACRO_GEOMORPHOLOGY_ZONES.ALLUVIAL_PLAIN,
        causalSiteReasonZh: '坐落于广袤肥沃的晨辉冲积大平原与两大主干河流交汇处，沃野千里、漕运通达。',
        scorer: (cx, cz, nat, rv) => {
          const isPlain = nat.macroZoneCode === 0 ? 45.0 : -20.0;
          const flatBonus = (1.0 - nat.cliffiness) * 24.0;
          const riverConfluenceBonus = rv.dist >= 24.0 && rv.dist <= 95.0 ? 32.0 - Math.abs(rv.dist - 48.0) * 0.4 : -15.0;
          const elevBonus = nat.height >= 4.6 && nat.height <= 8.5 ? 20.0 : -12.0;
          return isPlain + flatBonus + riverConfluenceBonus + elevBonus;
        },
      },
      {
        id: 'capital_emeraldbough_whitebirch',
        nameZh: '白桦银月王都',
        nameEn: 'Whitebirch Sylvan Capital',
        polityId: 'polity_emeraldbough',
        kingdomId: KINGDOMS.CROWNCRAG_EAST,
        settlementType: 'grand_city',
        subtype: 'elf_lake_forest_capital',
        targetX: 935,
        targetZ: 35,
        rx: 60,
        rz: 62,
        radius: 66,
        blendRadius: 98,
        preferredZone: MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS,
        causalSiteReasonZh: '依傍白桦森海圣镜大湖与东境起伏丘陵林海，湖光山色环抱的精灵圣都。',
        scorer: (cx, cz, nat, rv, lk) => {
          const isHills = nat.macroZoneCode === 1 ? 38.0 : 0.0;
          const lakeBonus = lk.shoreDist >= 22.0 && lk.shoreDist <= 135.0 ? 38.0 - Math.abs(lk.shoreDist - 58.0) * 0.35 : -10.0;
          const elevBonus = nat.height >= 9.8 && nat.height <= 20.8 ? 18.0 : -8.0;
          return isHills + lakeBonus + elevBonus + (1.0 - nat.cliffiness) * 16.0;
        },
      },
      {
        id: 'capital_copperanvil_ironvein',
        nameZh: '铁脉赤砧王都',
        nameEn: 'Ironvein Dwarven Royal Hold',
        polityId: 'polity_copperanvil',
        kingdomId: KINGDOMS.COPPERANVIL_WEST,
        settlementType: 'grand_city',
        subtype: 'dwarf_alpine_capital',
        targetX: -685,
        targetZ: 95,
        rx: 58,
        rz: 62,
        radius: 66,
        blendRadius: 96,
        preferredZone: MACRO_GEOMORPHOLOGY_ZONES.ALPINE_MOUNTAIN,
        causalSiteReasonZh: '倚靠西境险峻花岗岩高山主脉与断层高原玄武岩矿脉交界处，扼守深层秘银矿道。',
        scorer: (cx, cz, nat) => {
          const isMountainOrPlateau = (nat.macroZoneCode === 3 || nat.macroZoneCode === 2) ? 42.0 : -15.0;
          const elevBonus = nat.height >= 20.5 && nat.height <= 36.0 ? 25.0 : -10.0;
          const scarpOreBonus = nat.escarpmentFactor * 18.0;
          return isMountainOrPlateau + elevBonus + scarpOreBonus - Math.max(0, nat.cliffiness - 0.55) * 20.0;
        },
      },
      {
        id: 'capital_ironthorn_frostgate',
        nameZh: '铁荆霜关重城',
        nameEn: 'Ironthorn Northgate Citadel',
        polityId: 'polity_ironthorn',
        kingdomId: KINGDOMS.FROSTSPINE_NORTH,
        settlementType: 'border_citadel',
        subtype: 'north_pass_citadel',
        targetX: tc.northPassX,
        targetZ: tc.northPassZ,
        rx: 52,
        rz: 48,
        radius: 64,
        blendRadius: 94,
        preferredZone: MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN,
        causalSiteReasonZh: '雄踞北境终年积雪高山山脉的唯一天然鞍部山口，锁钥极北冰原与中原腹地。',
        scorer: (cx, cz, nat) => {
          const dPass = Math.hypot(cx - tc.northPassX, cz - tc.northPassZ);
          const passBonus = 44.0 - dPass * 0.45;
          const saddleElevBonus = nat.height >= 22.0 && nat.height <= 36.5 ? 24.0 : -12.0;
          return passBonus + saddleElevBonus + (1.0 - nat.cliffiness) * 15.0;
        },
      },
    ];

    for (let i = 0; i < capitalSpecs.length; i++) {
      const sp = capitalSpecs[i];
      const constraints = [
        { x: 0, z: 0, minDist: 440.0 },
      ];
      for (let j = 0; j < this.royalCapitals.length; j++) {
        constraints.push({
          x: this.royalCapitals[j].x,
          z: this.royalCapitals[j].z,
          minDist: 752.0, // Strict >= 720m iron law with safety margin!
        });
      }
      const pt = this._solveOptimalCausalSite(sp.targetX, sp.targetZ, sp.rx, sp.rz, sr, constraints, sp.scorer);
      const baseY = Math.max(SEA_LEVEL_Y + 1.2, Math.round(pt.height * 4) * 0.25);
      const capObj = {
        id: sp.id,
        nameZh: sp.nameZh,
        nameEn: sp.nameEn,
        tier: 'royal_capital',
        scaleTier: 'grand_city',
        settlementType: sp.settlementType,
        subtype: sp.subtype,
        polityId: sp.polityId,
        kingdomId: sp.kingdomId,
        macroZone: pt.macroZone || sp.preferredZone,
        x: pt.x,
        y: baseY,
        z: pt.z,
        baseY,
        radius: Math.max(sp.radius, 76),
        blendRadius: Math.max(sp.blendRadius, 106),
        hubId: sp.id,
        topologyLayer: HUB_TOPOLOGY_LAYERS.L0_FIXED_CORE,
        isFixedCoreHub: true,
        causalSiteReasonZh: sp.causalSiteReasonZh,
      };
      this.royalCapitals.push(capObj);
    }

    // A2. Reserve L0 Grand Neutral Freeport (`hub_grand_freeport`, 220m x 180m, 3 terraces, 9 districts)
    //     & initialize `this.hubTopology` BEFORE placing any L1 towns/villages or L2 outer procedural nodes!
    this._reserveL0FixedCoreHubs();

    // -------------------------------------------------------------------------
    // B. 6 Medium Commercial / Maritime Harbor / Pass Fortress / Mining Towns
    //    Strict Distance >= 280m from all Royal Capitals & each other (>= 260m..380m+)
    // -------------------------------------------------------------------------
    const townSpecs = [
      {
        id: 'town_seagull_estuary_harbor',
        nameZh: '白鸥海湾港镇',
        nameEn: 'Seagull Bay Harbor Town',
        polityId: 'polity_morningstar',
        kingdomId: KINGDOMS.GREYHARBOR_SOUTH,
        settlementType: 'market_town',
        subtype: 'harbor_town',
        targetX: tc.estuaryBayX + 26,
        targetZ: tc.southCoastBaseZ - 85,
        rx: 55,
        rz: 42,
        radius: 42,
        blendRadius: 64,
        causalSiteReasonZh: '坐落于南部海洋白鸥海湾与晨辉大河入海口金色沙滩岸线，水陆船队在此换载入洋。',
        scorer: (cx, cz, nat, rv) => {
          const coast = this._evalCoastlineGeometry(cx, cz);
          const shoreProximity = 42.0 - Math.abs(coast.dCoast + 24.0) * 0.95;
          const beachBonus = coast.cliffMask < 0.45 ? 26.0 : -18.0;
          const estuaryBonus = rv.dist >= 18.0 && rv.dist <= 95.0 ? 24.0 : 0.0;
          return shoreProximity + beachBonus + estuaryBonus;
        },
      },
      {
        id: 'town_coralwatch_sea_port',
        nameZh: '珊瑚望海商埠',
        nameEn: 'Coralwatch Maritime Port',
        polityId: 'polity_emeraldbough',
        kingdomId: KINGDOMS.CROWNCRAG_EAST,
        settlementType: 'market_town',
        subtype: 'harbor_town',
        targetX: tc.eastCoralBayX,
        targetZ: tc.southCoastBaseZ - 75,
        rx: 58,
        rz: 42,
        radius: 40,
        blendRadius: 62,
        causalSiteReasonZh: '依托东南海洋珊瑚浅湾避风港金色海岸而建的香料与白桦木远洋商埠。',
        scorer: (cx, cz) => {
          const coast = this._evalCoastlineGeometry(cx, cz);
          return 44.0 - Math.abs(coast.dCoast + 26.0) * 0.9 + (coast.cliffMask < 0.5 ? 24.0 : -15.0);
        },
      },
      {
        id: 'town_cloudbreak_pass_fortress',
        nameZh: '断云山隘要塞',
        nameEn: 'Cloudbreak Saddle Fortress',
        polityId: 'polity_ironthorn',
        kingdomId: KINGDOMS.FROSTSPINE_NORTH,
        settlementType: 'military_barracks',
        subtype: 'pass_fortress',
        targetX: tc.westPassX,
        targetZ: tc.westPassZ,
        rx: 48,
        rz: 48,
        radius: 42,
        blendRadius: 64,
        causalSiteReasonZh: '扼守西境断层高原与北境高山之间的两山鞍部险隘山口，一夫当关。',
        scorer: (cx, cz, nat) => {
          const dSaddle = Math.hypot(cx - tc.westPassX, cz - tc.westPassZ);
          return 42.0 - dSaddle * 0.5 + (1.0 - nat.cliffiness) * 18.0;
        },
      },
      {
        id: 'town_redcopper_foothill_mine',
        nameZh: '赤铜山麓矿镇',
        nameEn: 'Redcopper Foothill Mining Town',
        polityId: 'polity_copperanvil',
        kingdomId: KINGDOMS.COPPERANVIL_WEST,
        settlementType: 'market_town',
        subtype: 'mining_town',
        targetX: -660,
        targetZ: 445,
        rx: 52,
        rz: 52,
        radius: 38,
        blendRadius: 58,
        causalSiteReasonZh: '选址于西南花岗岩高山山麓冲积扇与富铜矿脉露头带，水力锻锤林立。',
        scorer: (cx, cz, nat, rv) => {
          const zoneBonus = (nat.macroZoneCode === 3 || nat.macroZoneCode === 1) ? 30.0 : 0.0;
          const foothillElev = nat.height >= 13.0 && nat.height <= 30.0 ? 24.0 : -8.0;
          const streamPower = rv.dist < 130.0 ? 15.0 : 0.0;
          return zoneBonus + foothillElev + streamPower;
        },
      },
      {
        id: 'town_goldsheaf_ford_market',
        nameZh: '晴川河津集镇',
        nameEn: 'Sunbrook Ford Market Town',
        polityId: 'polity_morningstar',
        kingdomId: KINGDOMS.CROWNCRAG_EAST,
        settlementType: 'market_town',
        subtype: 'market_town',
        targetX: 465,
        targetZ: -255,
        rx: 56,
        rz: 54,
        radius: 40,
        blendRadius: 60,
        causalSiteReasonZh: '位于中北山谷与东部冲积平原过渡带的浅滩渡口商贸十字集镇。',
        scorer: (cx, cz, nat, rv) => {
          const riverFord = rv.dist >= 20.0 && rv.dist <= 115.0 ? 28.0 : 0.0;
          return riverFord + (1.0 - nat.cliffiness) * 26.0 + (nat.height < 18.5 ? 16.0 : -6.0);
        },
      },
      {
        id: 'town_galesteppe_plateau_hub',
        nameZh: '苍风高原商驿镇',
        nameEn: 'Galesteppe Plateau Caravanserai',
        polityId: 'polity_copperanvil',
        kingdomId: KINGDOMS.COPPERANVIL_WEST,
        settlementType: 'market_town',
        subtype: 'market_town',
        targetX: -925,
        targetZ: -295,
        rx: 54,
        rz: 54,
        radius: 38,
        blendRadius: 58,
        causalSiteReasonZh: '坐落于西北部苍茫断层高原台地草甸之上，汇聚高原牦牛毛皮与盐晶商队。',
        scorer: (cx, cz, nat) => {
          const onPlateau = nat.macroZoneCode === 2 ? 38.0 : -12.0;
          return onPlateau + (1.0 - nat.cliffiness) * 22.0;
        },
      },
    ];

    for (let i = 0; i < townSpecs.length; i++) {
      const sp = townSpecs[i];
      const constraints = [{ x: 0, z: 0, minDist: 265.0 }];
      for (const cap of this.royalCapitals) {
        constraints.push({ x: cap.x, z: cap.z, minDist: 285.0 });
      }
      if (this._freeportSite) {
        constraints.push({ x: this._freeportSite.x, z: this._freeportSite.z, minDist: 255.0 });
      }
      for (const prev of this.mediumTowns) {
        constraints.push({ x: prev.x, z: prev.z, minDist: 285.0 });
      }
      for (let aIdx = 1; aIdx < this.anchors.length; aIdx++) {
        constraints.push({ x: this.anchors[aIdx].x, z: this.anchors[aIdx].z, minDist: 165.0 });
      }
      const pt = this._nudgeSiteOutsideL0Hubs(
        this._solveOptimalCausalSite(sp.targetX, sp.targetZ, sp.rx, sp.rz, sr, constraints, sp.scorer),
        sp.targetX,
        sp.targetZ,
        sp.radius + 6,
        false
      );
      const baseY = Math.max(SEA_LEVEL_Y + 0.9, Math.round(pt.height * 4) * 0.25);
      this.mediumTowns.push({
        id: sp.id,
        nameZh: sp.nameZh,
        nameEn: sp.nameEn,
        tier: 'medium_town',
        scaleTier: 'market_town',
        settlementType: sp.settlementType,
        subtype: sp.subtype,
        polityId: sp.polityId,
        kingdomId: sp.kingdomId,
        macroZone: sp.subtype === 'harbor_town' ? MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST : pt.macroZone,
        x: pt.x,
        y: baseY,
        z: pt.z,
        baseY,
        radius: sp.radius,
        blendRadius: sp.blendRadius,
        topologyLayer: HUB_TOPOLOGY_LAYERS.L1_CONSTRAINED_URBAN,
        causalSiteReasonZh: sp.causalSiteReasonZh,
      });
    }

    // -------------------------------------------------------------------------
    // C. 5 Hostile Faction Dark Domains — Strategic Buffer >= 300m from Capitals, Radius 95m..165m
    // -------------------------------------------------------------------------
    const hostileSpecs = [
      {
        id: 'domain_cinder_abyss_cult',
        factionId: HOSTILE_FACTIONS.CINDER_ABYSS_CULT,
        nameZh: '烬冠深渊教团',
        nameEn: 'Cinder-Crown Abyssal Order',
        strongholdNameZh: '焦曜裂冠熔岩祭坛',
        targetMacroZone: MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO,
        targetX: volc.cx - 85,
        targetZ: volc.cz + 195,
        rx: 55,
        rz: 55,
        radius: 158,
        atmosphereStyle: 'volcanic_ash_crimson_gloom',
        fogColorHex: 0x3b120d,
        skyTintHex: 0x52150d,
        ambientDarkening: 0.58,
        causalReasonZh: '盘踞于东北活火山锥玄武岩熔岩荒原，借地脉赤红熔岩流举行深渊冠冕血祭。',
        scorer: (cx, cz, nat) => (nat.macroZoneCode === 5 ? 50.0 : -20.0) + (nat.isLava ? -40.0 : 18.0),
      },
      {
        id: 'domain_redfang_orc_legion',
        factionId: HOSTILE_FACTIONS.REDFANG_ORC_LEGION,
        nameZh: '赤牙兽人地精军团',
        nameEn: 'Redfang Orc & Goblin Warhost',
        strongholdNameZh: '赤牙裂谷铁颅大寨',
        targetMacroZone: MACRO_GEOMORPHOLOGY_ZONES.ALPINE_MOUNTAIN,
        targetX: -1085,
        targetZ: 240,
        rx: 58,
        rz: 58,
        radius: 136,
        atmosphereStyle: 'smoky_iron_war_canyon',
        fogColorHex: 0x2c221b,
        skyTintHex: 0x3d2a1d,
        ambientDarkening: 0.46,
        causalReasonZh: '据守西境险峻花岗岩山林深切裂谷，砍伐山松铸造攻城锤与狼骑铁甲。',
        scorer: (cx, cz, nat) => (nat.macroZoneCode === 3 ? 45.0 : 0.0) + nat.cliffiness * 15.0,
      },
      {
        id: 'domain_sunken_bell_scourge',
        factionId: HOSTILE_FACTIONS.SUNKEN_BELL_SCOURGE,
        nameZh: '沉钟亡灵天灾',
        nameEn: 'Sunken-Bell Undead Scourge',
        strongholdNameZh: '幽沼腐钟骸骨修院',
        targetMacroZone: MACRO_GEOMORPHOLOGY_ZONES.ALLUVIAL_PLAIN,
        targetX: -205,
        targetZ: 525,
        rx: 55,
        rz: 52,
        radius: 124,
        atmosphereStyle: 'necrotic_marsh_miasma',
        fogColorHex: 0x162925,
        skyTintHex: 0x1b332e,
        ambientDarkening: 0.54,
        causalReasonZh: '滋生于西南低洼死水幽暗沼泽残垣，惨绿尸雾笼罩枯苇与沉没墓园。',
        scorer: (cx, cz, nat) => (nat.height >= 4.2 && nat.height <= 11.5 ? 36.0 : -10.0) + (1.0 - nat.cliffiness) * 18.0,
      },
      {
        id: 'domain_frostbone_troll_clan',
        factionId: HOSTILE_FACTIONS.FROSTBONE_TROLL_CLAN,
        nameZh: '霜骸巨魔氏族',
        nameEn: 'Frostbone Ice-Troll Clan',
        strongholdNameZh: '永冻冰斗巨兽骨窟',
        targetMacroZone: MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN,
        targetX: -675,
        targetZ: -965,
        rx: 60,
        rz: 58,
        radius: 146,
        atmosphereStyle: 'blizzard_frost_shadow',
        fogColorHex: 0x1c2b3b,
        skyTintHex: 0x203449,
        ambientDarkening: 0.48,
        causalReasonZh: '盘踞于西北极寒终年积雪高山冰斗雪原，借暴风雪掩护南下袭扰高原商路。',
        scorer: (cx, cz, nat) => (nat.macroZoneCode === 4 && nat.height >= PERMANENT_SNOWLINE_Y ? 50.0 : -20.0),
      },
      {
        id: 'domain_blacksail_pirate_fleet',
        factionId: HOSTILE_FACTIONS.BLACKSAIL_PIRATE_FLEET,
        nameZh: '黑帆海盗团',
        nameEn: 'Blacksail Pirate Syndicate',
        strongholdNameZh: '暗礁黑帆沉船海窟',
        targetMacroZone: MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST,
        targetX: -325,
        targetZ: tc.southCoastBaseZ + 28,
        rx: 58,
        rz: 44,
        radius: 112,
        atmosphereStyle: 'stormy_sea_cliff_abyss',
        fogColorHex: 0x17222e,
        skyTintHex: 0x1c2a38,
        ambientDarkening: 0.45,
        causalReasonZh: '隐匿于南部偏远海蚀断崖与暗礁海湾，劫掠往来白鸥港与珊瑚埠的远洋商船。',
        scorer: Object.assign(
          (cx, cz) => {
            const coast = this._evalCoastlineGeometry(cx, cz);
            return 45.0 - Math.abs(coast.dCoast + 12.0) * 0.9 + coast.cliffMask * 25.0;
          },
          { allowWater: true }
        ),
      },
    ];

    for (let i = 0; i < hostileSpecs.length; i++) {
      const hs = hostileSpecs[i];
      const constraints = [{ x: 0, z: 0, minDist: 340.0 }];
      for (const cap of this.royalCapitals) {
        constraints.push({ x: cap.x, z: cap.z, minDist: 330.0 }); // Strict >= 280m strategic buffer!
      }
      if (this._freeportSite) {
        constraints.push({ x: this._freeportSite.x, z: this._freeportSite.z, minDist: hs.radius + 172.0 });
      }
      for (const twn of this.mediumTowns) {
        constraints.push({ x: twn.x, z: twn.z, minDist: 235.0 });
      }
      for (const prev of this.hostileFactionDomains) {
        constraints.push({ x: prev.x, z: prev.z, minDist: 440.0 });
      }
      let pt = this._solveOptimalCausalSite(hs.targetX, hs.targetZ, hs.rx, hs.rz, sr, constraints, hs.scorer);
      if (this.isExcludedByHubProtectedZones(pt.x, pt.z, hs.radius + 4)) {
        pt = this._nudgeSiteOutsideL0Hubs(pt, hs.targetX, hs.targetZ, hs.radius + 4, Boolean(hs.scorer?.allowWater));
      }
      const baseY = Math.max(SEA_LEVEL_Y + 0.6, Math.round(pt.height * 4) * 0.25);

      let minCapDist = Infinity;
      for (const cap of this.royalCapitals) {
        const d = Math.hypot(pt.x - cap.x, pt.z - cap.z);
        if (d < minCapDist) minCapDist = d;
      }

      this.hostileFactionDomains.push({
        id: hs.id,
        factionId: hs.factionId,
        nameZh: hs.nameZh,
        nameEn: hs.nameEn,
        strongholdNameZh: hs.strongholdNameZh,
        macroZone: hs.targetMacroZone,
        x: pt.x,
        y: baseY,
        z: pt.z,
        center: { x: pt.x, y: baseY, z: pt.z },
        radius: hs.radius,
        falloffRadius: Math.round(hs.radius * 1.38),
        corruptionPeak: 1.0,
        atmosphereStyle: hs.atmosphereStyle,
        fogColorHex: hs.fogColorHex,
        skyTintHex: hs.skyTintHex,
        ambientDarkening: hs.ambientDarkening,
        minDistToRoyalCapitalM: +minCapDist.toFixed(2),
        causalReasonZh: hs.causalReasonZh,
      });
    }

    // -------------------------------------------------------------------------
    // D. 10 Small Pastoral Villages & Farmsteads — >= 165m from Capitals/Towns, scattered in plains & lakeshores
    // -------------------------------------------------------------------------
    const villageBlueprints = [
      { id: 'village_wheatwind_mill', nameZh: '麦风磨坊村', nameEn: 'Wheatwind Mill Hamlet', polityId: 'polity_morningstar', kingdomId: KINGDOMS.GREYHARBOR_SOUTH, subtype: 'river_village', tx: 425, tz: 455 },
      { id: 'village_mirrorlake_fisher', nameZh: '镜湖渔歌庄', nameEn: 'Mirrorlake Angler Village', polityId: 'polity_morningstar', kingdomId: KINGDOMS.GREYHARBOR_SOUTH, subtype: 'lakeside_village', tx: 45, tz: 420 },
      { id: 'village_sunmeadow_orchard', nameZh: '晴野果园庄', nameEn: 'Sunmeadow Orchard Village', polityId: 'polity_morningstar', kingdomId: KINGDOMS.GREYHARBOR_SOUTH, subtype: 'pastoral_farmstead', tx: 515, tz: 585 },
      { id: 'village_birchdew_glade', nameZh: '桦露林间村', nameEn: 'Birchdew Sylvan Hamlet', polityId: 'polity_emeraldbough', kingdomId: KINGDOMS.CROWNCRAG_EAST, subtype: 'lakeside_village', tx: 715, tz: 245 },
      { id: 'village_stardew_tea_terrace', nameZh: '星露茶坡村', nameEn: 'Stardew Hillside Village', polityId: 'polity_emeraldbough', kingdomId: KINGDOMS.CROWNCRAG_EAST, subtype: 'pastoral_farmstead', tx: 755, tz: -165 },
      { id: 'village_amberbrook_dairy', nameZh: '琥珀溪牧庄', nameEn: 'Amberbrook Dairy Village', polityId: 'polity_morningstar', kingdomId: KINGDOMS.CROWNCRAG_EAST, subtype: 'river_village', tx: 375, tz: 75 },
      { id: 'village_copperbrook_charcoal', nameZh: '铜溪炭窑村', nameEn: 'Copperbrook Kiln Village', polityId: 'polity_copperanvil', kingdomId: KINGDOMS.COPPERANVIL_WEST, subtype: 'river_village', tx: -465, tz: 195 },
      { id: 'village_skyglass_shepherd', nameZh: '天镜牧羊庄', nameEn: 'Skyglass Shepherd Hamlet', polityId: 'polity_copperanvil', kingdomId: KINGDOMS.COPPERANVIL_WEST, subtype: 'lakeside_village', tx: -585, tz: -240 },
      { id: 'village_pinehearth_post', nameZh: '松炉山谷村', nameEn: 'Pinehearth Valley Village', polityId: 'polity_ironthorn', kingdomId: KINGDOMS.FROSTSPINE_NORTH, subtype: 'river_village', tx: 195, tz: -465 },
      { id: 'village_southbreeze_saltpan', nameZh: '南风晒盐村', nameEn: 'Southbreeze Coastal Hamlet', polityId: 'polity_morningstar', kingdomId: KINGDOMS.GREYHARBOR_SOUTH, subtype: 'pastoral_farmstead', tx: 485, tz: 745 },
    ];

    for (let i = 0; i < villageBlueprints.length; i++) {
      const vb = villageBlueprints[i];
      const constraints = [{ x: 0, z: 0, minDist: 175.0 }];
      for (const cap of this.royalCapitals) {
        constraints.push({ x: cap.x, z: cap.z, minDist: 175.0 }); // Strict >= 150m..220m+ clearance!
      }
      if (this._freeportSite) {
        constraints.push({ x: this._freeportSite.x, z: this._freeportSite.z, minDist: 192.0 });
      }
      for (const twn of this.mediumTowns) {
        constraints.push({ x: twn.x, z: twn.z, minDist: 170.0 });
      }
      for (const prev of this.smallVillages) {
        constraints.push({ x: prev.x, z: prev.z, minDist: 155.0 });
      }
      for (const dom of this.hostileFactionDomains) {
        constraints.push({ x: dom.x, z: dom.z, minDist: dom.radius + 95.0 });
      }

      const pt = this._solveOptimalCausalSite(
        vb.tx,
        vb.tz,
        64,
        64,
        sr,
        constraints,
        (cx, cz, nat, rv, lk) => {
          const gentle = (1.0 - nat.cliffiness) * 28.0;
          const waterNear = (rv.dist < 110.0 ? 18.0 : 0.0) + (lk.shoreDist < 95.0 ? 22.0 : 0.0);
          const habitable = nat.height >= 4.4 && nat.height <= 26.5 ? 20.0 : -15.0;
          return gentle + waterNear + habitable;
        }
      );
      if (this.isExcludedByHubProtectedZones(pt.x, pt.z, 28)) {
        const nudged = this._nudgeSiteOutsideL0Hubs(pt, vb.tx, vb.tz, 28, false);
        pt.x = nudged.x;
        pt.z = nudged.z;
        pt.height = nudged.height;
        pt.macroZone = nudged.macroZone;
      }
      const baseY = Math.max(SEA_LEVEL_Y + 0.8, Math.round(pt.height * 4) * 0.25);
      this.smallVillages.push({
        id: vb.id,
        nameZh: vb.nameZh,
        nameEn: vb.nameEn,
        tier: 'small_village',
        scaleTier: 'village',
        settlementType: 'village',
        subtype: vb.subtype,
        polityId: vb.polityId,
        kingdomId: vb.kingdomId,
        macroZone: pt.macroZone,
        x: pt.x,
        y: baseY,
        z: pt.z,
        baseY,
        radius: 24,
        blendRadius: 38,
        topologyLayer: HUB_TOPOLOGY_LAYERS.L1_CONSTRAINED_URBAN,
        causalSiteReasonZh: '散落于平缓肥沃的河谷冲积平原与明镜湖畔，汲水灌溉便利、远离敌对腐化领地。',
      });
    }

    // -------------------------------------------------------------------------
    // E. Scenic Wild Footpath Destinations (Sea-Cliff Lighthouses, Hidden Shrines, Lakeside Fishing Piers)
    // -------------------------------------------------------------------------
    const wildPoiSpecs = [
      { id: 'poi_seacliff_lighthouse_west', kind: 'seacliff_lighthouse', nameZh: '西岬断崖引航灯塔', tx: -545, tz: tc.southCoastBaseZ + 25 },
      { id: 'poi_seacliff_lighthouse_east', kind: 'seacliff_lighthouse', nameZh: '东岬望洋古灯塔', tx: 1020, tz: tc.southCoastBaseZ + 18 },
      { id: 'poi_hidden_shrine_snowpeak', kind: 'hidden_shrine', nameZh: '霜脊雪峰隐秘神龛', tx: 315, tz: -910 },
      { id: 'poi_hidden_shrine_plateau', kind: 'hidden_shrine', nameZh: '断层高原古风神龛', tx: -690, tz: -515 },
      { id: 'poi_lakeside_pier_sylvan', kind: 'lakeside_fishing_pier', nameZh: '白桦圣湖垂钓木台', tx: tc.sylvanCenterX - 180, tz: tc.sylvanCenterZ + 55 },
      { id: 'poi_lakeside_pier_dawnplain', kind: 'lakeside_fishing_pier', nameZh: '晨辉明镜湖畔钓台', tx: 155, tz: 365 },
    ];
    for (const wp of wildPoiSpecs) {
      this._evalSeedNaturalTerrain(wp.tx, wp.tz, SCRATCH_NAT_EVAL);
      const y = Math.max(SEA_LEVEL_Y + 0.8, Math.round(SCRATCH_NAT_EVAL.height * 4) * 0.25);
      this.wildTrailPois.push({
        id: wp.id,
        kind: wp.kind,
        nameZh: wp.nameZh,
        x: Math.round(wp.tx),
        y,
        z: Math.round(wp.tz),
        baseY: y,
      });
    }

    // Combine into master causal settlement placement list & register in anchorMap for O(1) ID lookup
    const allSettlements = [
      ...this.royalCapitals,
      ...this.mediumTowns,
      ...this.smallVillages,
    ];
    this.macroSettlementPlacements = allSettlements;

    for (const s of allSettlements) {
      if (!this.anchorMap.has(s.id)) {
        this.anchorMap.set(s.id, s);
        this._internAnchorId(s.id);
        this._internZoneTag(s.id);
      }
    }
    for (const dom of this.hostileFactionDomains) {
      if (!this.anchorMap.has(dom.id)) {
        this.anchorMap.set(dom.id, dom);
        this._internAnchorId(dom.id);
        this._internZoneTag(dom.id);
      }
    }
  }

  /* ==========================================================================
   * 3D-2. Six Neutral Factions x 18 Causal Geographic Enclaves & Territory Skirt
   * ======================================================================== */

  _isNeutralEnclaveFootprintDryAndClear(cx, cz, maxCliffiness, minConstraints, perimeterCheckR = 18.0) {
    if (cx < -1275 || cx > 1275 || cz < -1275 || cz > 1275) return false;
    if (this.isExcludedByHubProtectedZones(cx, cz, perimeterCheckR + 14.0)) return false;

    for (let i = 0; i < minConstraints.length; i++) {
      const rule = minConstraints[i];
      const d = Math.hypot(cx - rule.x, cz - rule.z);
      if (d < rule.minDist) return false;
      if (rule.maxDist && d > rule.maxDist) return false;
    }

    this._evalSeedNaturalTerrain(cx, cz, SCRATCH_NAT_EVAL);
    if (
      SCRATCH_NAT_EVAL.isOcean ||
      SCRATCH_NAT_EVAL.isLava ||
      SCRATCH_NAT_EVAL.height < SEA_LEVEL_Y + 0.95 ||
      SCRATCH_NAT_EVAL.cliffiness > maxCliffiness
    ) {
      return false;
    }

    const lkCenter = this._distToNearestLakeShore(cx, cz);
    if (lkCenter.insideAnyLake || lkCenter.shoreDist < 10.0) return false;

    const rvCenter = this._distToNearestRiver(cx, cz);
    if (rvCenter.seg && rvCenter.dist < rvCenter.seg.halfWidth + 12.0) return false;

    // Verify 8 perimeter points around enclave foundation radius so edges never dip into ocean, lakes, rivers, or lava
    for (let k = 0; k < 8; k++) {
      const ang = (k * Math.PI) * 0.25;
      const px = cx + Math.cos(ang) * perimeterCheckR;
      const pz = cz + Math.sin(ang) * perimeterCheckR;
      this._evalSeedNaturalTerrain(px, pz, SCRATCH_NAT_EVAL);
      if (SCRATCH_NAT_EVAL.isOcean || SCRATCH_NAT_EVAL.isLava || SCRATCH_NAT_EVAL.height < SEA_LEVEL_Y + 0.55) {
        return false;
      }
      const lkP = this._distToNearestLakeShore(px, pz);
      if (lkP.insideAnyLake) return false;
      const rvP = this._distToNearestRiver(px, pz);
      if (rvP.seg && rvP.dist < rvP.seg.halfWidth + 5.0) return false;
    }

    return true;
  }

  _solveNeutralEnclaveCausalSite(targetX, targetZ, searchRx, searchRz, maxCliffiness, rng, hardConstraints, softAvoidSites, scoreFn) {
    let bestPt = null;
    let bestScore = -Infinity;

    const tryCandidate = (cx, cz, cliffCap, perimR) => {
      if (!this._isNeutralEnclaveFootprintDryAndClear(cx, cz, cliffCap, hardConstraints, perimR)) return;
      this._evalSeedNaturalTerrain(cx, cz, SCRATCH_NAT_EVAL);
      SCRATCH_NAT_EVAL.moisture = clamp(0.5 + 0.5 * this.moistureNoise.fbm2D(cx * 0.0045 - 11.2, cz * 0.0045 + 31.4, 2), 0.0, 1.0);
      const lkInfo = this._distToNearestLakeShore(cx, cz);
      const rvInfo = this._distToNearestRiver(cx, cz);
      let sc = scoreFn(cx, cz, SCRATCH_NAT_EVAL, rvInfo, lkInfo);
      for (let i = 0; i < softAvoidSites.length; i++) {
        const s = softAvoidSites[i];
        const d = Math.hypot(cx - s.x, cz - s.z);
        if (d < s.prefDist) {
          sc -= (s.prefDist - d) * 4.5;
        }
      }
      if (sc > bestScore) {
        bestScore = sc;
        bestPt = {
          x: cx,
          z: cz,
          height: SCRATCH_NAT_EVAL.height,
          cliffiness: SCRATCH_NAT_EVAL.cliffiness,
          moisture: SCRATCH_NAT_EVAL.moisture,
          landform: LANDFORM_CODE_TO_ID[SCRATCH_NAT_EVAL.landformCode] || LANDFORMS.ROLLING_HIGHLAND,
          macroZone: MACRO_ZONE_CODE_TO_ID[SCRATCH_NAT_EVAL.macroZoneCode] || MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS,
          coastalSubCode: SCRATCH_NAT_EVAL.coastalSubCode,
        };
      }
    };

    const effCliff1 = Math.max(maxCliffiness, 0.68);

    // Pass 1: 220 seeded box samples within causal target window
    for (let s = 0; s < 220; s++) {
      const u = s === 0 ? 0 : rng.range(-1, 1);
      const v = s === 0 ? 0 : rng.range(-1, 1);
      const cx = Math.round(clamp(targetX + u * searchRx, -1265, 1265));
      const cz = Math.round(clamp(targetZ + v * searchRz, -1265, 1265));
      tryCandidate(cx, cz, effCliff1, 18.0);
    }

    // Pass 2: Expanding golden-angle spiral fallback (100% of hard capital/hostile/neutral/starter/dry-land rules strictly enforced)
    if (!bestPt) {
      const goldenAng = 2.399963229728653;
      for (let s = 1; s <= 520; s++) {
        const rad = 32.0 + s * 2.1;
        const ang = s * goldenAng;
        const cx = Math.round(clamp(targetX + Math.cos(ang) * rad, -1265, 1265));
        const cz = Math.round(clamp(targetZ + Math.sin(ang) * rad, -1265, 1265));
        tryCandidate(cx, cz, 0.90, 15.0);
      }
    }

    // Pass 3: Full-continent 48m grid sweep (still 100% enforcing >=220m capitals, >=190m hostile, >=145m neutral, starter & dry-land!)
    if (!bestPt) {
      for (let gz = -1220; gz <= 1120; gz += 48) {
        for (let gx = -1220; gx <= 1220; gx += 48) {
          tryCandidate(gx, gz, 0.96, 14.0);
        }
      }
    }

    return bestPt;
  }

  _buildNeutralFactionEnclaves() {
    const nr = this.rng.fork('neutral_faction_enclaves_v16');
    const tc = this._tectonics;
    const volc = this._volcano;
    this.neutralFactionEnclaves = [];

    const buildConstraints = () => {
      const hard = [
        // Starter gorge (0,0), Guild (26,25), and Sunny Riverbend Homestead (-24.5,14.5)
        { x: 0, z: 0, minDist: 195 },
        { x: HOMESTEAD_RIVERBEND_CX, z: HOMESTEAD_RIVERBEND_CZ, minDist: 195 },
        { x: STARTER_GUILD_HALL_CX, z: STARTER_GUILD_HALL_CZ, minDist: 190 },
        // Active volcano inner magma caldera exclusion
        { x: volc.cx, z: volc.cz, minDist: Math.max(95, volc.calderaRadiusM + 36) },
      ];
      // Mandatory >= 220m clearance from all 4 Royal Capitals (enforced at 228m) & L0 Freeport
      for (let i = 0; i < this.royalCapitals.length; i++) {
        const cap = this.royalCapitals[i];
        hard.push({ x: cap.x, z: cap.z, minDist: 228 });
      }
      if (this._freeportSite) {
        hard.push({ x: this._freeportSite.x, z: this._freeportSite.z, minDist: 218 });
      }
      // Mandatory >= 190m clearance from all 5 Hostile Strongholds (enforced at 198m)
      for (let i = 0; i < this.hostileFactionDomains.length; i++) {
        const dom = this.hostileFactionDomains[i];
        hard.push({ x: dom.x, z: dom.z, minDist: 198 });
      }
      // Mandatory >= 145m pairwise clearance among all 18 Neutral Enclaves (enforced at 152m)
      for (let i = 0; i < this.neutralFactionEnclaves.length; i++) {
        const enc = this.neutralFactionEnclaves[i];
        hard.push({ x: enc.x, z: enc.z, minDist: 152 });
      }
      // Non-overlap footprint clearance with Medium Towns, Small Villages, Quest Anchors & Grand Arenas
      const soft = [];
      for (let i = 0; i < this.mediumTowns.length; i++) {
        const t = this.mediumTowns[i];
        hard.push({ x: t.x, z: t.z, minDist: 82 });
        soft.push({ x: t.x, z: t.z, prefDist: 130 });
      }
      for (let i = 0; i < this.smallVillages.length; i++) {
        const v = this.smallVillages[i];
        hard.push({ x: v.x, z: v.z, minDist: 66 });
        soft.push({ x: v.x, z: v.z, prefDist: 105 });
      }
      for (let i = 0; i < this.anchors.length; i++) {
        const a = this.anchors[i];
        hard.push({ x: a.x, z: a.z, minDist: a.blendRadius + 28 });
        soft.push({ x: a.x, z: a.z, prefDist: a.blendRadius + 55 });
      }
      for (let i = 0; i < this._grandArenaSites.length; i++) {
        const ga = this._grandArenaSites[i];
        hard.push({ x: ga.x, z: ga.z, minDist: (ga.flatRadiusM || 52) + 30 });
        soft.push({ x: ga.x, z: ga.z, prefDist: (ga.rimRadiusM || 65) + 48 });
      }
      return { hard, soft };
    };

    const enclaveBlueprints = [
      // 1. neutral_steppe_nomad_khanate (3 sites: Fault Plateau open steppe meadows & NW gentle pastoral rolling hills)
      {
        id: 'enclave_nomad_skyglass_north_ordu',
        factionId: NEUTRAL_FACTIONS.STEPPE_NOMAD_KHANATE,
        nameZh: '天镜北原敕勒金帐营',
        nameEn: 'Skyglass Steppe Golden Yurt Ordu',
        tx: tc.plateauCenterX - 190,
        tz: tc.plateauCenterZ - 195,
        rx: 185,
        rz: 165,
        maxCliff: 0.36,
        causalSiteReasonZh: '选址于西北部断层高原开阔背风草甸，水草丰美、视野辽阔，便于骏马与牦牛群放牧回旋。',
        scoreFn: (_x, _z, ev, rv, lk) =>
          (ev.macroZoneCode === 2 ? 125 : ev.macroZoneCode === 1 ? 82 : 10) -
          ev.cliffiness * 135 +
          clamp(ev.height, 18, 33) * 1.4 -
          Math.min(260, Math.min(rv.dist, lk.shoreDist)) * 0.08,
      },
      {
        id: 'enclave_nomad_windsteppe_west_corral',
        factionId: NEUTRAL_FACTIONS.STEPPE_NOMAD_KHANATE,
        nameZh: '苍风西台牧马毡城',
        nameEn: 'Windsteppe West Plateau Horse Corral',
        tx: -1120,
        tz: -120,
        rx: 155,
        rz: 165,
        maxCliff: 0.38,
        causalSiteReasonZh: '扼守西境断层台地开阔平缓牧道，远离兽人裂谷瘴气，形成天然高原骑射马场。',
        scoreFn: (_x, _z, ev) =>
          (ev.macroZoneCode === 2 ? 120 : ev.macroZoneCode === 1 ? 80 : 12) -
          ev.cliffiness * 140 +
          clamp(ev.height, 16, 34) * 1.2,
      },
      {
        id: 'enclave_nomad_amberhill_pasture_yurt',
        factionId: NEUTRAL_FACTIONS.STEPPE_NOMAD_KHANATE,
        nameZh: '琥珀北丘游牧冬营',
        nameEn: 'Amberhill Gentle Pasture Winter Camp',
        tx: -355,
        tz: -235,
        rx: 155,
        rz: 150,
        maxCliff: 0.35,
        causalSiteReasonZh: '坐落于西北部平缓丘陵向阳缓坡牧场，冬季避开北境暴风雪，连接东西高原商路。',
        scoreFn: (_x, _z, ev, rv) =>
          (ev.macroZoneCode === 1 || ev.macroZoneCode === 2 ? 115 : 30) -
          ev.cliffiness * 145 -
          Math.abs(rv.dist - 65) * 0.22,
      },

      // 2. neutral_druidic_grove_circle (3 sites: E/Central primeval deep forest heartlands & quiet inland lake wooded shores)
      {
        id: 'enclave_druid_mirrorlake_east_sanctum',
        factionId: NEUTRAL_FACTIONS.DRUIDIC_GROVE_CIRCLE,
        nameZh: '银月湖湾古橡圣环',
        nameEn: 'Mirrorlake Wooded Shore Druid Sanctum',
        tx: tc.sylvanCenterX + 85,
        tz: tc.sylvanCenterZ + 215,
        rx: 165,
        rz: 155,
        maxCliff: 0.36,
        causalSiteReasonZh: '依偎东境内陆圣湖静谧林岸台地，晨雾与丰沛水汽滋养千年古橡与月长石祭环。',
        scoreFn: (_x, _z, ev, _rv, lk) =>
          (lk.shoreDist >= 15 && lk.shoreDist <= 95 ? 145 : 35) +
          ev.moisture * 95 -
          ev.cliffiness * 125 +
          (ev.macroZoneCode === 1 || ev.macroZoneCode === 7 ? 55 : 0),
      },
      {
        id: 'enclave_druid_deepwood_heart_grove',
        factionId: NEUTRAL_FACTIONS.DRUIDIC_GROVE_CIRCLE,
        nameZh: '翠冠深林母树祭坛',
        nameEn: 'Deepwood Heartland Mother-Tree Grove',
        tx: 575,
        tz: -45,
        rx: 145,
        rz: 145,
        maxCliff: 0.36,
        causalSiteReasonZh: '深藏于中东境原始阔叶森海腹地，古树华盖遮蔽尘嚣，灵泉溪流环绕林间草甸。',
        scoreFn: (_x, _z, ev, rv) =>
          (ev.macroZoneCode === 1 ? 115 : 40) +
          ev.moisture * 115 -
          ev.cliffiness * 120 -
          Math.abs(rv.dist - 55) * 0.25,
      },
      {
        id: 'enclave_druid_emerald_brook_circle',
        factionId: NEUTRAL_FACTIONS.DRUIDIC_GROVE_CIRCLE,
        nameZh: '翡叶溪谷林语环寨',
        nameEn: 'Emerald Brook Primeval Sylvan Circle',
        tx: 1125,
        tz: 175,
        rx: 150,
        rz: 155,
        maxCliff: 0.38,
        causalSiteReasonZh: '择址于东境远山林海与清溪交汇缓坡，保存着未受王国采伐扰动的太古林分生态。',
        scoreFn: (_x, _z, ev) =>
          (ev.macroZoneCode === 1 ? 120 : 35) +
          ev.moisture * 110 -
          ev.cliffiness * 125,
      },

      // 3. neutral_astral_monastic_order (3 sites: Lofty granite mountain ridge terraces & northern snow-mountain serene cols)
      {
        id: 'enclave_monastic_frostspine_east_cloister',
        factionId: NEUTRAL_FACTIONS.ASTRAL_MONASTIC_ORDER,
        nameZh: '霜脊观星雪垭隐修院',
        nameEn: 'Frostspine Snow-Col Astral Cloister',
        tx: 325,
        tz: -775,
        rx: 175,
        rz: 155,
        maxCliff: 0.50,
        causalSiteReasonZh: '筑于北境雪山清修鞍部垭口高台，夜空澄澈无云，适宜架设巨型黄铜浑天星仪。',
        scoreFn: (_x, _z, ev) =>
          (ev.macroZoneCode === 4 || ev.height >= 26.0 ? 140 : 25) +
          clamp(ev.height, 22, 54) * 1.8 -
          Math.abs(ev.cliffiness - 0.24) * 120,
      },
      {
        id: 'enclave_monastic_cloudridge_west_eyrie',
        factionId: NEUTRAL_FACTIONS.ASTRAL_MONASTIC_ORDER,
        nameZh: '云顶花岗岩脊苦修寺',
        nameEn: 'Cloudridge Granite Terrace Hermitage',
        tx: -295,
        tz: -615,
        rx: 165,
        rz: 155,
        maxCliff: 0.50,
        causalSiteReasonZh: '屹立于西北高耸花岗岩山脊平顶台地，俯瞰群山云海，以石阶山径通联山麓。',
        scoreFn: (_x, _z, ev) =>
          (ev.macroZoneCode === 3 || ev.macroZoneCode === 4 ? 135 : 30) +
          clamp(ev.height, 20, 52) * 1.7 -
          Math.abs(ev.cliffiness - 0.22) * 120,
      },
      {
        id: 'enclave_monastic_ironcrag_south_hermitage',
        factionId: NEUTRAL_FACTIONS.ASTRAL_MONASTIC_ORDER,
        nameZh: '赤岩高岭悬钟禅院',
        nameEn: 'Highcrag Bell-Ridge Monastic Sanctuary',
        tx: -845,
        tz: 285,
        rx: 160,
        rz: 155,
        maxCliff: 0.48,
        causalSiteReasonZh: '选址于西境高山花岗岩断崖上方静谧岩坪，悬钟回响山谷，隔绝世俗纷争。',
        scoreFn: (_x, _z, ev) =>
          (ev.macroZoneCode === 3 || ev.macroZoneCode === 2 ? 125 : 25) +
          clamp(ev.height, 18, 48) * 1.6 -
          Math.abs(ev.cliffiness - 0.22) * 115,
      },

      // 4. neutral_free_caravan_harbor_league (3 sites: N-S highway/wagon crossroads & southern neutral sheltered bay waterfront)
      {
        id: 'enclave_caravan_greysail_cove_port',
        factionId: NEUTRAL_FACTIONS.FREE_CARAVAN_HARBOR_LEAGUE,
        nameZh: '灰帆避风海湾自由港',
        nameEn: 'Greysail Sheltered Cove Free Harbor',
        tx: 45,
        tz: tc.southCoastBaseZ - 55,
        rx: 175,
        rz: 135,
        maxCliff: 0.36,
        causalSiteReasonZh: '紧邻南部中立避风海湾水际干爽砂岩岸阶，水深浪静且高于风暴潮线，商船与驼队在此自由换装。',
        scoreFn: (_x, z, ev) => {
          const coastProximity = 160 - Math.abs(z - (tc.southCoastBaseZ - 35)) * 0.85;
          const safeElev = ev.height >= SEA_LEVEL_Y + 1.0 && ev.height <= SEA_LEVEL_Y + 8.5 ? 115 : -40;
          return coastProximity + safeElev - ev.cliffiness * 140 + (ev.macroZoneCode === 6 || ev.macroZoneCode === 0 ? 55 : 0);
        },
      },
      {
        id: 'enclave_caravan_midland_crossroads_inn',
        factionId: NEUTRAL_FACTIONS.FREE_CARAVAN_HARBOR_LEAGUE,
        nameZh: '南北通衢荒原大驿站',
        nameEn: 'Midland Highway Crossroads Caravanserai',
        tx: 355,
        tz: -35,
        rx: 135,
        rz: 135,
        maxCliff: 0.32,
        causalSiteReasonZh: '地处南北皇家官道与东境商队车路交汇的平缓荒原十字口，为长途驮队提供补给与货栈。',
        scoreFn: (_x, _z, ev) =>
          (ev.macroZoneCode === 0 || ev.macroZoneCode === 1 ? 125 : 40) -
          ev.cliffiness * 165 -
          Math.abs(ev.height - 11.5) * 2.2,
      },
      {
        id: 'enclave_caravan_westmarch_waystation',
        factionId: NEUTRAL_FACTIONS.FREE_CARAVAN_HARBOR_LEAGUE,
        nameZh: '西境商道驼铃驿堡',
        nameEn: 'Westmarch Wagon-Trail Waystation',
        tx: -310,
        tz: 245,
        rx: 150,
        rz: 145,
        maxCliff: 0.34,
        causalSiteReasonZh: '扼守西境铜砧山国通往南方平原海港的车路中继台地，专营矿锭与海盐转运。',
        scoreFn: (_x, _z, ev) =>
          (ev.macroZoneCode === 0 || ev.macroZoneCode === 1 ? 120 : 45) -
          ev.cliffiness * 155,
      },

      // 5. neutral_mistfen_apothecary_coven (3 sites: Inland wetland lake-bay shoal margins & reed river-meander flats)
      {
        id: 'enclave_mistfen_dawnlake_west_reedcamp',
        factionId: NEUTRAL_FACTIONS.MISTFEN_APOTHECARY_COVEN,
        nameZh: '明镜西湾芦苇药师寨',
        nameEn: 'Dawnlake Reed-Bay Apothecary Hamlet',
        tx: 15,
        tz: 250,
        rx: 140,
        rz: 125,
        maxCliff: 0.30,
        causalSiteReasonZh: '坐落于明镜大湖西北湿地湖湾外缘干爽泥炭台地，盛产沼泽荧光孢子与百草药材。',
        scoreFn: (_x, _z, ev, rv, lk) => {
          const waterEdgeDist = Math.min(lk.shoreDist, rv.dist);
          return (waterEdgeDist >= 14 && waterEdgeDist <= 85 ? 140 : 30) +
            ev.moisture * 95 -
            ev.cliffiness * 150 +
            (ev.macroZoneCode === 0 || ev.macroZoneCode === 7 || ev.macroZoneCode === 8 ? 50 : 0);
        },
      },
      {
        id: 'enclave_mistfen_willowbend_river_coven',
        factionId: NEUTRAL_FACTIONS.MISTFEN_APOTHECARY_COVEN,
        nameZh: '垂柳河曲百草炼金坊',
        nameEn: 'Willowbend River-Meander Herbalist Coven',
        tx: 615,
        tz: 485,
        rx: 150,
        rz: 145,
        maxCliff: 0.32,
        causalSiteReasonZh: '依附下游冲积平原芦苇河曲平滩高岸，汲取洁净河水蒸馏药剂且免受洪泛淹没。',
        scoreFn: (_x, _z, ev, rv, lk) => {
          const waterEdgeDist = Math.min(lk.shoreDist, rv.dist);
          return (waterEdgeDist >= 16 && waterEdgeDist <= 95 ? 135 : 35) +
            ev.moisture * 90 -
            ev.cliffiness * 150 +
            (ev.macroZoneCode === 0 || ev.macroZoneCode === 8 ? 55 : 0);
        },
      },
      {
        id: 'enclave_mistfen_skyglass_south_bog',
        factionId: NEUTRAL_FACTIONS.MISTFEN_APOTHECARY_COVEN,
        nameZh: '天镜南泽萤火草庐',
        nameEn: 'Skyglass Fen-Margin Alchemist Settlement',
        tx: tc.plateauCenterX + 145,
        tz: tc.plateauCenterZ - 95,
        rx: 155,
        rz: 145,
        maxCliff: 0.34,
        causalSiteReasonZh: '选址于天镜高原湖泊外缘冷泉草泽阶地，出产珍稀高山寒潭药草与炼金冷萃结晶。',
        scoreFn: (_x, _z, ev, rv, lk) => {
          const waterEdgeDist = Math.min(lk.shoreDist, rv.dist);
          return (waterEdgeDist >= 15 && waterEdgeDist <= 105 ? 135 : 35) +
            ev.moisture * 85 -
            ev.cliffiness * 145;
        },
      },

      // 6. neutral_clockwork_relic_expedition (3 sites: Alluvial plain ancient ruin belts & fault-plateau canyon rock benches)
      {
        id: 'enclave_clockwork_sunplain_obelisk_dig',
        factionId: NEUTRAL_FACTIONS.CLOCKWORK_RELIC_EXPEDITION,
        nameZh: '晨曦古原方尖碑勘探营',
        nameEn: 'Sunplain Obelisk Clockwork Excavation Camp',
        tx: 475,
        tz: 235,
        rx: 145,
        rz: 140,
        maxCliff: 0.34,
        causalSiteReasonZh: '驻扎于冲积平原太古遗迹带露头台地，便于架设发条起重桁架与探方测绘轨道。',
        scoreFn: (_x, _z, ev) =>
          (ev.macroZoneCode === 0 || ev.macroZoneCode === 1 ? 130 : 35) -
          ev.cliffiness * 155,
      },
      {
        id: 'enclave_clockwork_escarpment_canyon_rig',
        factionId: NEUTRAL_FACTIONS.CLOCKWORK_RELIC_EXPEDITION,
        nameZh: '断层岩阶发条测绘站',
        nameEn: 'Fault-Escarpment Canyon Clockwork Rig',
        tx: -745,
        tz: -175,
        rx: 155,
        rz: 150,
        maxCliff: 0.42,
        causalSiteReasonZh: '依托断层高原峡谷裸露岩阶剖面建立地质与古机关勘探营，直接观测深层太古石构。',
        scoreFn: (_x, _z, ev) =>
          (ev.macroZoneCode === 2 || ev.macroZoneCode === 3 ? 130 : 35) +
          clamp(ev.height, 16, 36) * 1.1 -
          Math.abs(ev.cliffiness - 0.18) * 115,
      },
      {
        id: 'enclave_clockwork_northplain_titan_trench',
        factionId: NEUTRAL_FACTIONS.CLOCKWORK_RELIC_EXPEDITION,
        nameZh: '北原泰坦遗迹发掘场',
        nameEn: 'Northplain Titan Ruin Trench Outpost',
        tx: 75,
        tz: -405,
        rx: 155,
        rz: 145,
        maxCliff: 0.36,
        causalSiteReasonZh: '位于北境山麓与中部冲积古道过渡台地，出土大量古代发条齿轮与星纹砂岩构件。',
        scoreFn: (_x, _z, ev) =>
          (ev.macroZoneCode === 0 || ev.macroZoneCode === 1 || ev.macroZoneCode === 2 ? 120 : 35) -
          ev.cliffiness * 140,
      },
    ];

    for (let i = 0; i < enclaveBlueprints.length; i++) {
      const bp = enclaveBlueprints[i];
      const cat = NEUTRAL_FACTION_MACRO_CATALOG[bp.factionId];
      const isGrandFreeport = bp.id === 'enclave_caravan_greysail_cove_port';
      const { hard, soft } = buildConstraints();
      const pt = isGrandFreeport && this._freeportSite
        ? this._freeportSite
        : this._solveNeutralEnclaveCausalSite(
            bp.tx,
            bp.tz,
            bp.rx,
            bp.rz,
            bp.maxCliff,
            nr,
            hard,
            soft,
            bp.scoreFn
          );

      const baseY = isGrandFreeport && this._freeportSite
        ? this._freeportSite.baseY
        : Math.max(SEA_LEVEL_Y + 0.95, Math.round(pt.height * 4) * 0.25);
      const coreRadiusM = isGrandFreeport ? 110.0 : cat.coreRadiusM;
      const apronWidthM = isGrandFreeport ? 54.0 : cat.apronWidthM;
      const flatRadiusM = isGrandFreeport ? 96.0 : Math.round((coreRadiusM * 0.72) * 2) * 0.5;
      const isCoastalSite = pt.macroZone === MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST || pt.z > tc.southCoastBaseZ - 95;
      const surfaceProfileId =
        bp.factionId === NEUTRAL_FACTIONS.FREE_CARAVAN_HARBOR_LEAGUE && isCoastalSite
          ? 'coastal_coral_sandstone_and_shell_marl'
          : cat.surfaceProfileId;

      const enclave = {
        id: bp.id,
        enclaveId: bp.id,
        hubId: isGrandFreeport ? 'hub_grand_freeport' : null,
        canonicalHubId: isGrandFreeport ? 'hub_grand_freeport' : null,
        topologyLayer: isGrandFreeport ? HUB_TOPOLOGY_LAYERS.L0_FIXED_CORE : HUB_TOPOLOGY_LAYERS.L2_PROCEDURAL_OUTER,
        isFixedCoreHub: isGrandFreeport,
        protectedCoreFootprintM: isGrandFreeport ? { width: 220, depth: 180 } : null,
        tier: isGrandFreeport ? 'grand_freeport' : 'neutral_enclave',
        polityKind: 'neutral',
        polityId: bp.factionId,
        factionId: bp.factionId,
        factionNameZh: cat.nameZh,
        factionNameEn: cat.titleEn,
        nameZh: bp.nameZh,
        nameEn: bp.nameEn,
        x: pt.x,
        y: baseY,
        z: pt.z,
        baseY,
        center: { x: pt.x, y: baseY, z: pt.z },
        radius: coreRadiusM,
        coreRadiusM,
        flatRadiusM,
        blendRadius: coreRadiusM + 20.0,
        apronWidthM,
        outerTerritoryRadiusM: coreRadiusM + apronWidthM,
        macroZone: pt.macroZone,
        landform: pt.landform,
        surfaceProfileId,
        architectureMorphology: cat.architectureMorphology,
        branchRoadTier: cat.branchRoadTier,
        branchRoadId: null,
        connectedHubId: null,
        signatureCreatures: cat.signatureCreatures.slice(),
        residentNpcArchetypes: cat.residentNpcArchetypes.slice(),
        causalSiteReasonZh: bp.causalSiteReasonZh,
      };

      this.neutralFactionEnclaves.push(enclave);
      if (!this.anchorMap.has(enclave.id)) {
        this.anchorMap.set(enclave.id, enclave);
        this._internAnchorId(enclave.id);
        this._internZoneTag(enclave.id);
      }
      if (isGrandFreeport) {
        this.anchorMap.set('hub_grand_freeport', enclave);
        this._internAnchorId('hub_grand_freeport');
        this._internZoneTag('hub_grand_freeport');
      }
    }
  }

  _selectSettlementSurfaceProfileId(st) {
    const mz = st.macroZone;
    const pid = st.polityId || st.kingdomId || '';
    if (mz === MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST || st.coastalSubCode > 0 || /harbor|port|saltpan|seagull|coral/i.test(st.id)) {
      return 'coastal_coral_sandstone_and_shell_marl';
    }
    if (pid.includes('copperanvil') || /ironvein|redcopper|mine|foundry/i.test(st.id)) {
      return 'dwarven_slag_and_basalt_berm';
    }
    if (pid.includes('emeraldbough') || /whitebirch|birchdew|sylvan/i.test(st.id)) {
      return 'sylvan_moss_and_moonstone_carpet';
    }
    if (pid.includes('ironthorn') || mz === MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN || mz === MACRO_GEOMORPHOLOGY_ZONES.ALPINE_MOUNTAIN || /frostgate|cloudbreak|pinehearth/i.test(st.id)) {
      return 'alpine_slate_and_frost_scree_apron';
    }
    if (mz === MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU || /galesteppe|skyglass/i.test(st.id)) {
      return 'nomad_trampled_ochre_steppe';
    }
    return 'cultivated_loam_and_limestone_apron';
  }

  _selectHostileSurfaceProfileId(dom) {
    switch (dom.factionId) {
      case HOSTILE_FACTIONS.CINDER_ABYSS_CULT:
        return 'hostile_scorched_ash_and_obsidian_crust';
      case HOSTILE_FACTIONS.REDFANG_ORC_LEGION:
        return 'hostile_iron_slag_and_bone_trampled_mud';
      case HOSTILE_FACTIONS.SUNKEN_BELL_SCOURGE:
        return 'hostile_blighted_mire_and_grave_silt';
      case HOSTILE_FACTIONS.FROSTBONE_TROLL_CLAN:
        return 'hostile_permafrost_shale_and_blood_ice';
      case HOSTILE_FACTIONS.BLACKSAIL_PIRATE_FLEET:
        return 'hostile_tarred_driftwood_and_barnacle_rock';
      default:
        return 'hostile_scorched_ash_and_obsidian_crust';
    }
  }

  _buildTerritoryInfluenceField() {
    this.territoryNodes = [];
    this.territoryNodeMap = new Map();

    const registerTerritory = (spec) => {
      const profile =
        TERRITORY_SURFACE_PROFILES[spec.surfaceProfileId] ||
        TERRITORY_SURFACE_PROFILES.cultivated_loam_and_limestone_apron;
      const outerRadiusM = spec.coreRadiusM + spec.apronWidthM;
      const maxReachM = outerRadiusM + spec.warpAmpM + 2.0;
      const node = {
        id: `territory_${spec.ownerId}`,
        ownerId: spec.ownerId,
        nameZh: spec.nameZh,
        polityKind: spec.polityKind,
        tier: spec.tier,
        factionId: spec.factionId || null,
        kingdomId: spec.kingdomId || null,
        x: spec.x,
        z: spec.z,
        baseY: spec.baseY,
        coreRadiusM: spec.coreRadiusM,
        apronWidthM: spec.apronWidthM,
        outerRadiusM,
        warpAmpM: spec.warpAmpM,
        maxReachM,
        priorityWeight: spec.priorityWeight,
        surfaceProfileId: profile.id,
        profile,
        lithologyId: profile.lithologyId,
        parentRockHex: profile.parentRockHex,
        minX: spec.x - maxReachM,
        maxX: spec.x + maxReachM,
        minZ: spec.z - maxReachM,
        maxZ: spec.z + maxReachM,
      };
      this.territoryNodes.push(node);
      this.territoryNodeMap.set(spec.ownerId, node);
    };

    // 1. 20 Core Kingdom Settlements (4 Royal Capitals apron=68m, 6 Medium Towns apron=42m, 10 Small Villages apron=26m)
    for (let i = 0; i < this.macroSettlementPlacements.length; i++) {
      const st = this.macroSettlementPlacements[i];
      const isCap = st.tier === 'royal_capital';
      const isTown = st.tier === 'medium_town';
      const coreRadiusM = st.radius || (isCap ? 66.0 : isTown ? 42.0 : 24.0);
      const apronWidthM = isCap ? 68.0 : isTown ? 42.0 : 26.0;
      const warpAmpM = isCap ? 14.0 : isTown ? 9.5 : 6.0;
      const priorityWeight = isCap ? 1.35 : isTown ? 1.15 : 0.95;
      registerTerritory({
        ownerId: st.id,
        nameZh: st.nameZh,
        polityKind: 'kingdom',
        tier: st.tier,
        factionId: st.polityId || null,
        kingdomId: st.kingdomId || null,
        x: st.x,
        z: st.z,
        baseY: st.baseY,
        coreRadiusM,
        apronWidthM,
        warpAmpM,
        priorityWeight,
        surfaceProfileId: this._selectSettlementSurfaceProfileId(st),
      });
    }

    // 2. Walled Civilized Quest Citadels (Ravencrown High Town & Silverwatch Faction Keep)
    for (let i = 0; i < this.anchors.length; i++) {
      const a = this.anchors[i];
      if (a.id !== 'anchor_high_town' && a.id !== 'anchor_faction_keep') continue;
      registerTerritory({
        ownerId: a.id,
        nameZh: a.nameZh,
        polityKind: 'kingdom',
        tier: 'medium_town',
        factionId: KINGDOMS.CROWNCRAG_EAST,
        kingdomId: KINGDOMS.CROWNCRAG_EAST,
        x: a.x,
        z: a.z,
        baseY: a.baseY,
        coreRadiusM: a.radius,
        apronWidthM: 42.0,
        warpAmpM: 9.0,
        priorityWeight: 1.12,
        surfaceProfileId: a.id === 'anchor_high_town'
          ? 'cultivated_loam_and_limestone_apron'
          : 'alpine_slate_and_frost_scree_apron',
      });
    }

    // 3. 18 Neutral Faction Enclaves (6 Neutral Factions x 3 Enclaves, apron=42m)
    for (let i = 0; i < this.neutralFactionEnclaves.length; i++) {
      const enc = this.neutralFactionEnclaves[i];
      registerTerritory({
        ownerId: enc.id,
        nameZh: enc.nameZh,
        polityKind: 'neutral',
        tier: 'neutral_enclave',
        factionId: enc.factionId,
        kingdomId: null,
        x: enc.x,
        z: enc.z,
        baseY: enc.baseY,
        coreRadiusM: enc.coreRadiusM,
        apronWidthM: enc.apronWidthM,
        warpAmpM: 9.5,
        priorityWeight: 1.10,
        surfaceProfileId: enc.surfaceProfileId,
      });
    }

    // 4. 5 Hostile Faction Dark Strongholds (apron=42m inner citadel ground skirt inside broader dark atmosphere domain)
    for (let i = 0; i < this.hostileFactionDomains.length; i++) {
      const dom = this.hostileFactionDomains[i];
      registerTerritory({
        ownerId: dom.id,
        nameZh: dom.strongholdNameZh || dom.nameZh,
        polityKind: 'hostile',
        tier: 'hostile_stronghold',
        factionId: dom.factionId,
        kingdomId: null,
        x: dom.x,
        z: dom.z,
        baseY: dom.baseY || dom.y,
        coreRadiusM: 36.0,
        apronWidthM: 42.0,
        warpAmpM: 11.0,
        priorityWeight: 1.08,
        surfaceProfileId: this._selectHostileSurfaceProfileId(dom),
      });
    }
  }

  /* ==========================================================================
   * 3E. 4-Tier Weighted-A* & Contour-Switchback Geodesic Road Network Engine
   * ======================================================================== */

  _buildAStarTerrainGrid() {
    const elev = new Float32Array(ASTAR_TOTAL);
    const flags = new Uint8Array(ASTAR_TOTAL); // bit 0: ocean, bit 1: lava, bit 2: lake, bit 3: river, bit 4: plain, bit 5: starterExcl
    const roadMask = new Uint8Array(ASTAR_TOTAL);

    for (let gz = 0; gz < ASTAR_DIM; gz++) {
      const wz = ASTAR_MIN_M + gz * ASTAR_STEP_M;
      const row = gz * ASTAR_DIM;
      for (let gx = 0; gx < ASTAR_DIM; gx++) {
        const wx = ASTAR_MIN_M + gx * ASTAR_STEP_M;
        const idx = row + gx;

        this._evalSeedNaturalTerrain(wx, wz, SCRATCH_NAT_EVAL);
        let h = SCRATCH_NAT_EVAL.height;
        let f = 0;
        if (SCRATCH_NAT_EVAL.isOcean || (SCRATCH_NAT_EVAL.coastalSubCode >= 3 && h < SEA_LEVEL_Y + 0.1)) f |= 1;
        if (SCRATCH_NAT_EVAL.isLava) f |= 2;
        if (SCRATCH_NAT_EVAL.macroZoneCode === 0) f |= 16;

        // Check lake interior
        for (let l = 0; l < this.lakes.length; l++) {
          const lk = this.lakes[l];
          const dx = wx - lk.x;
          const dz = wz - lk.z;
          if (Math.abs(dx) > lk.maxR || Math.abs(dz) > lk.maxR) continue;
          const ex = (dx * lk.cosA + dz * lk.sinA) * lk.invRx;
          const ez = (-dx * lk.sinA + dz * lk.cosA) * lk.invRz;
          if (ex * ex + ez * ez < 1.12) {
            f |= 4;
            break;
          }
        }

        // Check river crossing
        for (let r = 0; r < this.riverSegments.length; r++) {
          const rs = this.riverSegments[r];
          if (wx < rs.minX || wx > rs.maxX || wz < rs.minZ || wz > rs.maxZ) continue;
          const thresh = rs.halfWidth + 4.5;
          if (distSqToRiverSeg(wx, wz, rs) <= thresh * thresh) {
            f |= 8;
            break;
          }
        }

        // Protect Sunny Riverbend Homestead (-24.5, 14.5) & Starter Gorge Chasm (|x|<10, |z|<28)
        if (
          (wx >= -37.0 && wx <= -13.0 && wz >= 4.0 && wz <= 25.0) ||
          (Math.abs(wx) < 11.0 && Math.abs(wz) < 26.0)
        ) {
          f |= 32;
        }

        elev[idx] = h;
        flags[idx] = f;
      }
    }

    return { elev, flags, roadMask };
  }

  _solveWeightedGeodesicAStar(ax, az, bx, bz, tier, grid, roadRng) {
    const startGx = clamp(Math.round((ax - ASTAR_MIN_M) * ASTAR_INV_STEP), 1, ASTAR_DIM - 2);
    const startGz = clamp(Math.round((az - ASTAR_MIN_M) * ASTAR_INV_STEP), 1, ASTAR_DIM - 2);
    const goalGx = clamp(Math.round((bx - ASTAR_MIN_M) * ASTAR_INV_STEP), 1, ASTAR_DIM - 2);
    const goalGz = clamp(Math.round((bz - ASTAR_MIN_M) * ASTAR_INV_STEP), 1, ASTAR_DIM - 2);

    const startIdx = startGz * ASTAR_DIM + startGx;
    const goalIdx = goalGz * ASTAR_DIM + goalGx;
    if (startIdx === goalIdx) {
      return [{ x: ax, z: az }, { x: bx, z: bz }];
    }

    // Search corridor bounding box with generous detour margin for mountain passes & bays
    const spanDist = Math.hypot(bx - ax, bz - az);
    const marginCells = Math.ceil(clamp(spanDist * 0.48 + 180.0, 220.0, 560.0) * ASTAR_INV_STEP);
    const minGx = Math.max(1, Math.min(startGx, goalGx) - marginCells);
    const maxGx = Math.min(ASTAR_DIM - 2, Math.max(startGx, goalGx) + marginCells);
    const minGz = Math.max(1, Math.min(startGz, goalGz) - marginCells);
    const maxGz = Math.min(ASTAR_DIM - 2, Math.max(startGz, goalGz) + marginCells);

    // Tier-specific slope & bridge cost profile
    let slopeLinear = 22.0;
    let slopeQuadStart = 0.10;
    let slopeQuadWeight = 760.0;
    let bridgePenalty = 105.0;
    let plainDiscount = 0.84;
    let reuseDiscount = 0.42;
    let meanderAmp = 0.06;

    if (tier === ROAD_TIERS.WAGON_ROAD) {
      slopeLinear = 16.5;
      slopeQuadStart = 0.14;
      slopeQuadWeight = 510.0;
      bridgePenalty = 145.0;
      plainDiscount = 0.90;
      reuseDiscount = 0.46;
      meanderAmp = 0.12;
    } else if (tier === ROAD_TIERS.COUNTRY_LANE) {
      slopeLinear = 13.0;
      slopeQuadStart = 0.17;
      slopeQuadWeight = 360.0;
      bridgePenalty = 215.0;
      plainDiscount = 0.94;
      reuseDiscount = 0.52;
      meanderAmp = 0.22;
    } else if (tier === ROAD_TIERS.WILD_FOOTPATH) {
      slopeLinear = 10.5;
      slopeQuadStart = 0.20;
      slopeQuadWeight = 460.0; // Forces contour traversal rather than straight cliff climbing!
      bridgePenalty = 265.0;
      plainDiscount = 1.0;
      reuseDiscount = 0.58;
      meanderAmp = 0.30;
    }

    const gen = (++_sharedAstarGenCounter) >>> 0;
    const astarBufs = _getSharedAstarBuffers();
    const gArr = astarBufs.g;
    const pArr = astarBufs.parent;
    const vGen = astarBufs.gen;
    const cGen = astarBufs.closedGen;
    const heapIdx = astarBufs.heapIdx;
    const heapF = astarBufs.heapF;
    const elev = grid.elev;
    const flags = grid.flags;
    const roadMask = grid.roadMask;

    let heapSize = 0;
    const heapPush = (nodeIdx, fCost) => {
      let i = heapSize++;
      heapIdx[i] = nodeIdx;
      heapF[i] = fCost;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (heapF[p] <= fCost) break;
        heapIdx[i] = heapIdx[p];
        heapF[i] = heapF[p];
        heapIdx[p] = nodeIdx;
        heapF[p] = fCost;
        i = p;
      }
    };
    const heapPop = () => {
      const top = heapIdx[0];
      heapSize--;
      if (heapSize > 0) {
        const lastIdx = heapIdx[heapSize];
        const lastF = heapF[heapSize];
        let i = 0;
        heapIdx[0] = lastIdx;
        heapF[0] = lastF;
        while (true) {
          const l = (i << 1) + 1;
          const r = l + 1;
          let smallest = i;
          if (l < heapSize && heapF[l] < heapF[smallest]) smallest = l;
          if (r < heapSize && heapF[r] < heapF[smallest]) smallest = r;
          if (smallest === i) break;
          heapIdx[i] = heapIdx[smallest];
          heapF[i] = heapF[smallest];
          heapIdx[smallest] = lastIdx;
          heapF[smallest] = lastF;
          i = smallest;
        }
      }
      return top;
    };

    vGen[startIdx] = gen;
    gArr[startIdx] = 0.0;
    pArr[startIdx] = -1;
    heapPush(startIdx, Math.hypot(goalGx - startGx, goalGz - startGz) * ASTAR_STEP_M * 0.85);

    const meanderPhase = roadRng.range(0, 100.0);
    let reached = false;
    let bestFallbackIdx = startIdx;
    let bestFallbackDist = Infinity;
    let expansions = 0;
    const maxExpansions = 9500;

    while (heapSize > 0 && expansions < maxExpansions) {
      const curr = heapPop();
      if (cGen[curr] === gen) continue;
      cGen[curr] = gen;
      expansions++;

      if (curr === goalIdx) {
        reached = true;
        break;
      }

      const cgx = curr % ASTAR_DIM;
      const cgz = (curr / ASTAR_DIM) | 0;
      const remD = Math.hypot(goalGx - cgx, goalGz - cgz);
      if (remD < bestFallbackDist) {
        bestFallbackDist = remD;
        bestFallbackIdx = curr;
      }

      const currH = elev[curr];
      const currG = gArr[curr];

      for (let d = 0; d < 16; d++) {
        const dir = ASTAR_DIRS[d];
        const ngx = cgx + dir.dx;
        const ngz = cgz + dir.dz;
        if (ngx < minGx || ngx > maxGx || ngz < minGz || ngz > maxGz) continue;

        const nIdx = ngz * ASTAR_DIM + ngx;
        if (cGen[nIdx] === gen) continue;

        const nf = flags[nIdx];
        if ((nf & 32) !== 0 && nIdx !== goalIdx) continue; // Homestead / Gorge Chasm exclusion

        const stepLenM = dir.dist * ASTAR_STEP_M;
        const nextH = elev[nIdx];
        const grade = Math.abs(nextH - currH) / stepLenM;

        let mult = 1.0 + grade * slopeLinear;
        if (grade > slopeQuadStart) {
          const over = grade - slopeQuadStart;
          mult += over * over * slopeQuadWeight;
        }

        if ((nf & 16) !== 0) mult *= plainDiscount;
        if (meanderAmp > 0.01) {
          const nwx = ASTAR_MIN_M + ngx * ASTAR_STEP_M;
          const nwz = ASTAR_MIN_M + ngz * ASTAR_STEP_M;
          const wave = this.biomeBeltNoise.noise2D(nwx * 0.009 + meanderPhase, nwz * 0.009 - meanderPhase);
          mult *= (1.0 + wave * meanderAmp);
        }

        let extraPenalty = 0.0;
        if ((nf & 1) !== 0) extraPenalty += 28000.0; // Ocean avoidance
        if ((nf & 2) !== 0) extraPenalty += 32000.0; // Lava avoidance
        if ((nf & 4) !== 0) extraPenalty += 4800.0;  // Lake interior avoidance
        if ((nf & 8) !== 0 && roadMask[nIdx] === 0) {
          extraPenalty += bridgePenalty;             // Bridge construction cost across river
        }

        if (roadMask[nIdx] > 0) {
          mult *= reuseDiscount;                     // Organic road-merging T/Y junction discount!
        }

        const tentativeG = currG + stepLenM * Math.max(0.36, mult) + extraPenalty;
        if (vGen[nIdx] !== gen || tentativeG < gArr[nIdx]) {
          vGen[nIdx] = gen;
          gArr[nIdx] = tentativeG;
          pArr[nIdx] = curr;
          const hCost = Math.hypot(goalGx - ngx, goalGz - ngz) * ASTAR_STEP_M * 0.82;
          heapPush(nIdx, tentativeG + hCost);
        }
      }
    }

    // Reconstruct path & mark used road cells for downstream dendritic merging
    const rawCells = [];
    let trace = reached ? goalIdx : bestFallbackIdx;
    let safety = 0;
    while (trace >= 0 && safety++ < 2000) {
      rawCells.push(trace);
      roadMask[trace] = 1;
      trace = pArr[trace];
    }
    rawCells.reverse();

    // Decimate collinear / dense waypoints to ~36m..52m organic spline control points
    const controlPts = [{ x: ax, z: az }];
    const stride = tier === ROAD_TIERS.WILD_FOOTPATH ? 1 : 2;
    for (let i = stride; i < rawCells.length - 1; i += stride) {
      const cIdx = rawCells[i];
      const gx = cIdx % ASTAR_DIM;
      const gz = (cIdx / ASTAR_DIM) | 0;
      const wx = ASTAR_MIN_M + gx * ASTAR_STEP_M;
      const wz = ASTAR_MIN_M + gz * ASTAR_STEP_M;
      const prev = controlPts[controlPts.length - 1];
      if (Math.hypot(wx - prev.x, wz - prev.z) >= 22.0 && Math.hypot(wx - bx, wz - bz) >= 20.0) {
        controlPts.push({ x: wx, z: wz });
      }
    }
    controlPts.push({ x: bx, z: bz });

    // Inject natural Contour-Switchback Zigzag Hairpins on steep mountain climbs for wild_footpath & country_lane!
    if (tier === ROAD_TIERS.WILD_FOOTPATH || tier === ROAD_TIERS.COUNTRY_LANE) {
      return this._injectContourSwitchbacks(controlPts, tier, roadRng);
    }
    return this._relaxControlPolyline(controlPts, 1);
  }

  _relaxControlPolyline(pts, passes = 1) {
    if (pts.length <= 2) return pts;
    let cur = pts;
    for (let p = 0; p < passes; p++) {
      const next = [cur[0]];
      for (let i = 1; i < cur.length - 1; i++) {
        const mx = cur[i - 1].x * 0.22 + cur[i].x * 0.56 + cur[i + 1].x * 0.22;
        const mz = cur[i - 1].z * 0.22 + cur[i].z * 0.56 + cur[i + 1].z * 0.22;
        // Never relax into Sunny Riverbend Homestead box
        if (mx >= -37.0 && mx <= -13.0 && mz >= 4.0 && mz <= 25.0) {
          next.push(cur[i]);
        } else {
          next.push({ x: mx, z: mz });
        }
      }
      next.push(cur[cur.length - 1]);
      cur = next;
    }
    return cur;
  }

  /**
   * Automatically inserts authentic mountain contour switchback bends (`之字形盘山弯道`)
   * wherever longitudinal slope exceeds threshold, deflecting laterally along the local elevation contour!
   */
  _injectContourSwitchbacks(pts, tier, roadRng) {
    const out = [pts[0]];
    let switchbackSign = roadRng.chance(0.5) ? 1.0 : -1.0;
    let switchbackCount = 0;
    const gradeThresh = tier === ROAD_TIERS.WILD_FOOTPATH ? 0.135 : 0.165;

    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const segLen = Math.hypot(dx, dz);
      if (segLen < 12.0) {
        out.push(b);
        continue;
      }

      this._evalSeedNaturalTerrain(a.x, a.z, SCRATCH_NAT_EVAL);
      const hA = SCRATCH_NAT_EVAL.height;
      this._evalSeedNaturalTerrain(b.x, b.z, SCRATCH_NAT_EVAL);
      const hB = SCRATCH_NAT_EVAL.height;
      const grade = Math.abs(hB - hA) / segLen;

      if (grade > gradeThresh) {
        // Compute local terrain contour direction (orthogonal to gradient)
        const mx = (a.x + b.x) * 0.5;
        const mz = (a.z + b.z) * 0.5;
        this._evalSeedNaturalTerrain(mx + 4.0, mz, SCRATCH_NAT_EVAL);
        const hx1 = SCRATCH_NAT_EVAL.height;
        this._evalSeedNaturalTerrain(mx - 4.0, mz, SCRATCH_NAT_EVAL);
        const hx0 = SCRATCH_NAT_EVAL.height;
        this._evalSeedNaturalTerrain(mx, mz + 4.0, SCRATCH_NAT_EVAL);
        const hz1 = SCRATCH_NAT_EVAL.height;
        this._evalSeedNaturalTerrain(mx, mz - 4.0, SCRATCH_NAT_EVAL);
        const hz0 = SCRATCH_NAT_EVAL.height;

        let cxDir = -(hz1 - hz0);
        let czDir = (hx1 - hx0);
        const cNorm = Math.hypot(cxDir, czDir);
        if (cNorm > 1e-3) {
          cxDir /= cNorm;
          czDir /= cNorm;
        } else {
          cxDir = -dz / segLen;
          czDir = dx / segLen;
        }

        const amp = clamp(segLen * 0.34, 8.5, 19.5) * (tier === ROAD_TIERS.WILD_FOOTPATH ? 1.0 : 0.72);
        const p1 = {
          x: lerp(a.x, b.x, 0.33) + cxDir * amp * switchbackSign,
          z: lerp(a.z, b.z, 0.33) + czDir * amp * switchbackSign,
        };
        const p2 = {
          x: lerp(a.x, b.x, 0.67) - cxDir * amp * switchbackSign * 0.92,
          z: lerp(a.z, b.z, 0.67) - czDir * amp * switchbackSign * 0.92,
        };
        switchbackSign = -switchbackSign;
        switchbackCount += 2;
        out.push(p1, p2, b);
      } else if (tier === ROAD_TIERS.WILD_FOOTPATH && segLen > 24.0) {
        // Subtle organic contour-following meander on mild forest slopes
        const nx = -dz / segLen;
        const nz = dx / segLen;
        const sway = this.detailNoise.noise2D(a.x * 0.025, a.z * 0.025) * 5.2;
        out.push({
          x: (a.x + b.x) * 0.5 + nx * sway,
          z: (a.z + b.z) * 0.5 + nz * sway,
        });
        out.push(b);
      } else {
        out.push(b);
      }
    }

    out._switchbackCount = switchbackCount;
    return out;
  }

  _registerRoadNode(id, nameZh, category, x, z) {
    if (this.roadNodeMap.has(id)) return this.roadNodeMap.get(id);
    const node = { id, nameZh, category, x, z, connectedRoadIds: [] };
    this.roadNodes.push(node);
    this.roadNodeMap.set(id, node);
    return node;
  }

  _buildRoadNetwork() {
    const roadRng = this.rng.fork('four_tier_geodesic_roads_v15');
    const grid = this._buildAStarTerrainGrid();

    this.roads = [];
    this.roadSegments = [];
    this.outerRoadBridges = [];
    this.roadNodes = [];
    this.roadNodeMap = new Map();

    // Register starter & quest hubs
    const millWestHub = this._registerRoadNode('hub_mill_gorge_west', '水车峡谷西桥头', 'starter_hub', -14.5, 4.5);
    const millEastHub = this._registerRoadNode('hub_mill_gorge_east', '水车峡谷东驿站', 'starter_hub', 24.0, 9.5);
    const millSouthHub = this._registerRoadNode('hub_mill_gorge_south', '水车峡谷南官道口', 'starter_hub', -13.8, 37.5);
    // Mark bridge connection between millWestHub & millEastHub via Mill Stone Arch Bridge so graph is 100% connected
    for (const a of this.anchors) {
      if (a.id !== 'anchor_mill_gorge') {
        this._registerRoadNode(a.id, a.nameZh, 'quest_anchor', a.x, a.z + (a.radius * 0.58));
      }
    }
    for (const s of this.macroSettlementPlacements) {
      this._registerRoadNode(s.id, s.nameZh, s.tier, s.x, s.z);
    }
    for (const dom of this.hostileFactionDomains) {
      this._registerRoadNode(dom.id, dom.strongholdNameZh, 'hostile_outpost', dom.x, dom.z);
    }
    for (const wp of this.wildTrailPois) {
      this._registerRoadNode(wp.id, wp.nameZh, wp.kind, wp.x, wp.z);
    }
    for (const gs of CANONICAL_LABYRINTH_GATE_SITES) {
      this._registerRoadNode(gs.id, gs.id, 'labyrinth_gate', gs.x, gs.z);
    }

    const addGeodesicRoad = (id, tier, fullWidth, fromNode, toNode, fixedPoints = null) => {
      const surfaceType =
        tier === ROAD_TIERS.IMPERIAL_HIGHWAY ? 'royal_stone_paving' :
        tier === ROAD_TIERS.WAGON_ROAD ? 'wagon_gravel_dual_rut' :
        tier === ROAD_TIERS.COUNTRY_LANE ? 'rammed_earth_lane' : 'wild_dirt_footpath';
      const style =
        tier === ROAD_TIERS.IMPERIAL_HIGHWAY ? 'cobble' :
        tier === ROAD_TIERS.WAGON_ROAD ? 'ancient_flagstone' : 'rural_dirt';

      const pts = fixedPoints || this._solveWeightedGeodesicAStar(
        fromNode.x,
        fromNode.z,
        toNode.x,
        toNode.z,
        tier,
        grid,
        roadRng
      );

      const roadObj = {
        id,
        tier,
        roadTier: tier,
        fromNodeId: fromNode.id,
        toNodeId: toNode.id,
        fullWidth,
        width: fullWidth * 0.5, // Legacy compatibility: `road.width` was halfWidth in v7..v14
        halfWidth: fullWidth * 0.5,
        surfaceType,
        style,
        hasDualWheelRuts: tier === ROAD_TIERS.WAGON_ROAD,
        rutSpacingM: tier === ROAD_TIERS.WAGON_ROAD ? 1.44 : 0.0,
        rutDepthM: tier === ROAD_TIERS.WAGON_ROAD ? 0.065 : 0.0,
        switchbackCount: pts._switchbackCount || 0,
        points: pts,
        lengthM: 0,
        maxGrade: 0,
        bridgeCount: 0,
      };
      fromNode.connectedRoadIds.push(id);
      toNode.connectedRoadIds.push(id);
      this.roads.push(roadObj);
      this._indexRoadDef(roadObj, tier === ROAD_TIERS.WILD_FOOTPATH ? 7 : 9);
      return roadObj;
    };

    // Starter bridge virtual connector edge (ensures East & West banks of (0,0) Mill Gorge are graph-connected)
    addGeodesicRoad(
      'road_mill_stone_bridge_link',
      ROAD_TIERS.IMPERIAL_HIGHWAY,
      6.0,
      millWestHub,
      millEastHub,
      [{ x: -14.5, z: 4.5 }, { x: 0.0, z: 4.5 }, { x: 14.5, z: 4.5 }, { x: 24.0, z: 9.5 }]
    );
    addGeodesicRoad(
      'road_mill_west_plaza_link',
      ROAD_TIERS.IMPERIAL_HIGHWAY,
      5.8,
      millWestHub,
      millSouthHub,
      [{ x: -14.5, z: 4.5 }, { x: -12.4, z: 12.0 }, { x: -13.5, z: 28.0 }, { x: -13.8, z: 37.5 }]
    );

    const capDawn = this.roadNodeMap.get('capital_morningstar_dawncrest');
    const capElf = this.roadNodeMap.get('capital_emeraldbough_whitebirch');
    const capDwarf = this.roadNodeMap.get('capital_copperanvil_ironvein');
    const capNorth = this.roadNodeMap.get('capital_ironthorn_frostgate');
    const fortPass = this.roadNodeMap.get('town_cloudbreak_pass_fortress');
    const highTownNode = this.roadNodeMap.get('anchor_high_town');
    const keepNode = this.roadNodeMap.get('anchor_faction_keep');

    // -------------------------------------------------------------------------
    // Tier 1: `imperial_highway` (皇家石砌官道 / 大马路, Full Width 5.6m ~ 6.8m)
    // Connects all 4 Royal Capitals, Core Pass Fortress, & Starter Imperial Trunk
    // -------------------------------------------------------------------------
    addGeodesicRoad('highway_mill_to_crowncrag', ROAD_TIERS.IMPERIAL_HIGHWAY, 6.2, millEastHub, highTownNode);
    addGeodesicRoad('highway_crowncrag_to_silverwatch', ROAD_TIERS.IMPERIAL_HIGHWAY, 6.0, highTownNode, keepNode);
    addGeodesicRoad('highway_silverwatch_to_dawncrest', ROAD_TIERS.IMPERIAL_HIGHWAY, 6.6, keepNode, capDawn);
    addGeodesicRoad('highway_mill_south_to_dawncrest', ROAD_TIERS.IMPERIAL_HIGHWAY, 6.4, millSouthHub, capDawn);
    addGeodesicRoad('highway_dawncrest_to_whitebirch', ROAD_TIERS.IMPERIAL_HIGHWAY, 6.6, capDawn, capElf);
    addGeodesicRoad('highway_crowncrag_to_northgate', ROAD_TIERS.IMPERIAL_HIGHWAY, 6.2, highTownNode, capNorth);
    addGeodesicRoad('highway_northgate_to_cloudbreak_pass', ROAD_TIERS.IMPERIAL_HIGHWAY, 5.8, capNorth, fortPass);
    addGeodesicRoad('highway_cloudbreak_to_ironvein', ROAD_TIERS.IMPERIAL_HIGHWAY, 6.4, fortPass, capDwarf);
    addGeodesicRoad('highway_mill_west_to_ironvein', ROAD_TIERS.IMPERIAL_HIGHWAY, 5.8, millWestHub, capDwarf);

    // -------------------------------------------------------------------------
    // Tier 2: `wagon_road` (商队碎石车路, Full Width 3.6m ~ 4.4m, Dual Wheel Ruts)
    // Connects Market Towns, Maritime Harbors, Mining Towns & Plateau Caravanserais
    // -------------------------------------------------------------------------
    const tHarbor = this.roadNodeMap.get('town_seagull_estuary_harbor');
    const tCoral = this.roadNodeMap.get('town_coralwatch_sea_port');
    const tMine = this.roadNodeMap.get('town_redcopper_foothill_mine');
    const tFord = this.roadNodeMap.get('town_goldsheaf_ford_market');
    const tPlateau = this.roadNodeMap.get('town_galesteppe_plateau_hub');
    const abbeyNode = this.roadNodeMap.get('anchor_sunken_abbey');

    addGeodesicRoad('wagon_dawncrest_to_seagull_harbor', ROAD_TIERS.WAGON_ROAD, 4.3, capDawn, tHarbor);
    addGeodesicRoad('wagon_seagull_to_coralwatch_port', ROAD_TIERS.WAGON_ROAD, 3.9, tHarbor, tCoral);
    addGeodesicRoad('wagon_whitebirch_to_coralwatch', ROAD_TIERS.WAGON_ROAD, 4.1, capElf, tCoral);
    addGeodesicRoad('wagon_ironvein_to_redcopper_mine', ROAD_TIERS.WAGON_ROAD, 4.0, capDwarf, tMine);
    addGeodesicRoad('wagon_ironvein_to_plateau_hub', ROAD_TIERS.WAGON_ROAD, 3.8, capDwarf, tPlateau);
    addGeodesicRoad('wagon_plateau_hub_to_cloudbreak', ROAD_TIERS.WAGON_ROAD, 3.7, tPlateau, fortPass);
    addGeodesicRoad('wagon_crowncrag_to_ford_market', ROAD_TIERS.WAGON_ROAD, 4.2, highTownNode, tFord);
    addGeodesicRoad('wagon_ford_market_to_whitebirch', ROAD_TIERS.WAGON_ROAD, 4.0, tFord, capElf);
    addGeodesicRoad('wagon_mill_to_sunken_abbey', ROAD_TIERS.WAGON_ROAD, 3.8, millSouthHub, abbeyNode);

    // -------------------------------------------------------------------------
    // Tier 3: `country_lane` (乡间夯土马路, Full Width 2.2m ~ 2.8m)
    // Connects all 10 Pastoral Villages & Farmsteads to nearest Towns / Capitals
    // -------------------------------------------------------------------------
    const majorHubNodes = [capDawn, capElf, capDwarf, capNorth, tHarbor, tCoral, fortPass, tMine, tFord, tPlateau, highTownNode, keepNode];
    for (let i = 0; i < this.smallVillages.length; i++) {
      const v = this.smallVillages[i];
      const vNode = this.roadNodeMap.get(v.id);
      let nearestHub = majorHubNodes[0];
      let bestDist = Infinity;
      for (const h of majorHubNodes) {
        const d = Math.hypot(v.x - h.x, v.z - h.z);
        if (d < bestDist) {
          bestDist = d;
          nearestHub = h;
        }
      }
      const laneW = +(2.25 + roadRng.range(0.0, 0.50)).toFixed(2);
      addGeodesicRoad(`lane_${v.id}_to_${nearestHub.id}`, ROAD_TIERS.COUNTRY_LANE, laneW, vNode, nearestHub);
    }

    // -------------------------------------------------------------------------
    // Tier 4: `wild_footpath` (山林猎径与之字形爬坡野路, Full Width 1.1m ~ 1.6m)
    // Contour-winding trails with automatic zigzag switchbacks to Shrines, Lighthouses,
    // Fishing Piers, Labyrinth Stone Gates, & Hostile Faction Outposts!
    // -------------------------------------------------------------------------
    const allCivilizedNodes = [
      millWestHub, millEastHub, millSouthHub,
      ...majorHubNodes,
      abbeyNode,
      ...this.smallVillages.map((v) => this.roadNodeMap.get(v.id)),
    ];

    const findClosestNetworkNode = (tx, tz) => {
      let best = allCivilizedNodes[0];
      let minD = Infinity;
      for (let i = 0; i < allCivilizedNodes.length; i++) {
        const nd = allCivilizedNodes[i];
        const d = Math.hypot(tx - nd.x, tz - nd.z);
        if (d > 8.0 && d < minD) {
          minD = d;
          best = nd;
        }
      }
      return best;
    };

    // Connect Wild POIs (Lighthouses, Hidden Shrines, Lakeside Fishing Piers)
    for (let i = 0; i < this.wildTrailPois.length; i++) {
      const wp = this.wildTrailPois[i];
      const wpNode = this.roadNodeMap.get(wp.id);
      const anchorHub = findClosestNetworkNode(wp.x, wp.z);
      const pathW = +(1.15 + roadRng.range(0.0, 0.40)).toFixed(2);
      addGeodesicRoad(`footpath_${wp.id}`, ROAD_TIERS.WILD_FOOTPATH, pathW, anchorHub, wpNode);
    }

    // Connect Hostile Faction Frontier Outposts & Inner Quest Dungeon Sites
    const goblinNode = this.roadNodeMap.get('anchor_goblin_watch');
    const abyssNode = this.roadNodeMap.get('anchor_abyss_cathedral');
    addGeodesicRoad('footpath_mill_to_goblin_outpost', ROAD_TIERS.WILD_FOOTPATH, 1.55, millWestHub, goblinNode);
    addGeodesicRoad('footpath_goblin_to_abyss_sanctum', ROAD_TIERS.WILD_FOOTPATH, 1.45, goblinNode, abyssNode);

    for (let i = 0; i < this.hostileFactionDomains.length; i++) {
      const dom = this.hostileFactionDomains[i];
      const domNode = this.roadNodeMap.get(dom.id);
      const anchorHub = findClosestNetworkNode(dom.x, dom.z);
      const pathW = +(1.20 + roadRng.range(0.0, 0.35)).toFixed(2);
      addGeodesicRoad(`footpath_frontier_${dom.id}`, ROAD_TIERS.WILD_FOOTPATH, pathW, anchorHub, domNode);
    }

    // Connect World Labyrinth Rift Stone Gates (excluding starter gorge gate already on upper watch terrace)
    for (let i = 1; i < CANONICAL_LABYRINTH_GATE_SITES.length; i++) {
      const gs = CANONICAL_LABYRINTH_GATE_SITES[i];
      const gsNode = this.roadNodeMap.get(gs.id);
      const anchorHub = findClosestNetworkNode(gs.x, gs.z);
      const pathW = +(1.12 + roadRng.range(0.0, 0.36)).toFixed(2);
      addGeodesicRoad(`footpath_gate_${gs.id}`, ROAD_TIERS.WILD_FOOTPATH, pathW, anchorHub, gsNode);
    }

    // Connect all 18 Neutral Faction Enclaves via dedicated RNG fork (preserving 100% of prior 54 geodesic roads!)
    const neutralRoadRng = this.rng.fork('neutral_enclave_branch_roads_v16');
    const enclaveConnectableNodes = allCivilizedNodes.slice();
    for (let i = 0; i < this.neutralFactionEnclaves.length; i++) {
      const enc = this.neutralFactionEnclaves[i];
      const encNode = this._registerRoadNode(enc.id, enc.nameZh, 'neutral_enclave', enc.x, enc.z);
      let nearestHub = enclaveConnectableNodes[0];
      let bestDist = Infinity;
      for (let j = 0; j < enclaveConnectableNodes.length; j++) {
        const candidate = enclaveConnectableNodes[j];
        if (!candidate || candidate.id === encNode.id) continue;
        const d = Math.hypot(enc.x - candidate.x, enc.z - candidate.z);
        if (d > 12.0 && d < bestDist) {
          bestDist = d;
          nearestHub = candidate;
        }
      }
      const branchTier = enc.branchRoadTier === ROAD_TIERS.COUNTRY_LANE
        ? ROAD_TIERS.COUNTRY_LANE
        : ROAD_TIERS.WILD_FOOTPATH;
      const branchW = branchTier === ROAD_TIERS.COUNTRY_LANE
        ? +(2.30 + neutralRoadRng.range(0.0, 0.45)).toFixed(2)
        : +(1.22 + neutralRoadRng.range(0.0, 0.34)).toFixed(2);
      const branchId = branchTier === ROAD_TIERS.COUNTRY_LANE
        ? `lane_neutral_${enc.id}`
        : `footpath_neutral_${enc.id}`;

      const pts = this._solveWeightedGeodesicAStar(
        nearestHub.x,
        nearestHub.z,
        encNode.x,
        encNode.z,
        branchTier,
        grid,
        neutralRoadRng
      );
      addGeodesicRoad(branchId, branchTier, branchW, nearestHub, encNode, pts);
      enc.branchRoadId = branchId;
      enc.connectedHubId = nearestHub.id;
      enclaveConnectableNodes.push(encNode);
    }

    // Connect L0 Grand Freeport canonical node + all 5 L0 hubs' roadPorts into the 4-tier road network
    const fpHub = this.hubTopology ? this.hubTopology.getHub('hub_grand_freeport') : null;
    if (fpHub) {
      const fpMainNode = this._registerRoadNode(
        'hub_grand_freeport',
        fpHub.nameZh,
        'grand_freeport',
        fpHub.worldOrigin.x,
        fpHub.worldOrigin.z
      );
      for (const hub of this.hubTopology.listHubs()) {
        for (const rp of hub.worldRoadPorts) {
          this._registerRoadNode(rp.portId, rp.labelZh, 'hub_road_port', rp.worldPosition.x, rp.worldPosition.z);
        }
      }
      const fpNorthPort = this.roadNodeMap.get('fp_road_north_imperial') || fpMainNode;
      const fpWestPort = this.roadNodeMap.get('fp_road_west_caravan') || fpMainNode;
      const fpEastPort = this.roadNodeMap.get('fp_road_east_coastal') || fpMainNode;
      if (capDawn) {
        addGeodesicRoad('highway_freeport_north_to_dawncrest', ROAD_TIERS.IMPERIAL_HIGHWAY, 6.4, fpNorthPort, capDawn);
      }
      if (tMine) {
        addGeodesicRoad('wagon_freeport_west_to_redcopper', ROAD_TIERS.WAGON_ROAD, 4.2, fpWestPort, tMine);
      }
      if (tHarbor) {
        addGeodesicRoad('wagon_freeport_east_to_seagull_harbor', ROAD_TIERS.WAGON_ROAD, 4.2, fpEastPort, tHarbor);
      }
    }
  }

  _probeRiverCrossingAt(wx, wz) {
    if (wx * wx + wz * wz <= 1600.0) return null;
    let bestSeg = null;
    let bestDistSq = Infinity;
    for (let i = 0; i < this.riverSegments.length; i++) {
      const rseg = this.riverSegments[i];
      if (wx < rseg.minX || wx > rseg.maxX || wz < rseg.minZ || wz > rseg.maxZ) continue;
      const dSq = distSqToRiverSeg(wx, wz, rseg);
      const thresh = rseg.halfWidth + 2.0;
      if (dSq <= thresh * thresh && dSq < bestDistSq) {
        bestDistSq = dSq;
        bestSeg = rseg;
      }
    }
    return bestSeg;
  }

  _indexRoadDef(road, stepsPerSpan = 9) {
    const firstSegment = this.roadSegments.length;
    const pts = this._subdivideCatmullRom(road.points, stepsPerSpan);
    const n = pts.length;
    const rawElevs = new Float32Array(n);
    const crossRivers = new Array(n);

    for (let i = 0; i < n; i++) {
      const p = pts[i];
      this._evalSeedNaturalTerrain(p.x, p.z, SCRATCH_NAT_EVAL);
      let h = SCRATCH_NAT_EVAL.height;
      for (let aIdx = 0; aIdx < this.anchors.length; aIdx++) {
        const a = this.anchors[aIdx];
        const d = Math.hypot(p.x - a.x, p.z - a.z);
        if (d < a.blendRadius) {
          const w = 1.0 - smoothstep(a.radius * 0.72, a.blendRadius, d);
          h = lerp(h, a.baseY, w);
        }
      }
      for (let sIdx = 0; sIdx < this.macroSettlementPlacements.length; sIdx++) {
        const st = this.macroSettlementPlacements[sIdx];
        const flatR = st.tier === 'royal_capital' ? 54.0 : st.tier === 'medium_town' ? 32.0 : 18.0;
        const blendSpan = st.tier === 'royal_capital' ? 52.0 : st.tier === 'medium_town' ? 34.0 : 22.0;
        const d = Math.hypot(p.x - st.x, p.z - st.z);
        if (d < flatR + blendSpan) {
          const w = d <= flatR ? 1.0 : cosineFalloff(d - flatR, blendSpan);
          h = lerp(h, st.baseY, w);
        }
      }
      for (let eIdx = 0; eIdx < this.neutralFactionEnclaves.length; eIdx++) {
        const enc = this.neutralFactionEnclaves[eIdx];
        const flatR = enc.flatRadiusM || 19.5;
        const blendSpan = 24.0;
        const d = Math.hypot(p.x - enc.x, p.z - enc.z);
        if (d < flatR + blendSpan) {
          const w = d <= flatR ? 1.0 : cosineFalloff(d - flatR, blendSpan);
          h = lerp(h, enc.baseY, w);
        }
      }
      const rCross = this._probeRiverCrossingAt(p.x, p.z);
      crossRivers[i] = rCross;
      const bridgeClearance = road.roadTier === ROAD_TIERS.IMPERIAL_HIGHWAY ? 2.15 : 1.65;
      if (rCross) {
        h = Math.max(h, rCross.waterY + bridgeClearance);
      } else if (SCRATCH_NAT_EVAL.isOcean) {
        h = Math.max(h, SEA_LEVEL_Y + 0.85);
      }
      rawElevs[i] = h;
    }

    // Longitudinal elevation smoothing (heavier grade smoothing on Imperial Highways & Wagon Roads)
    const kernelRadius =
      road.roadTier === ROAD_TIERS.IMPERIAL_HIGHWAY ? 4 :
      road.roadTier === ROAD_TIERS.WAGON_ROAD ? 3 : 2;
    const maxGradeSlope =
      road.roadTier === ROAD_TIERS.IMPERIAL_HIGHWAY ? 0.14 :
      road.roadTier === ROAD_TIERS.WAGON_ROAD ? 0.19 :
      road.roadTier === ROAD_TIERS.COUNTRY_LANE ? 0.24 : 0.34;

    const smoothElevs = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let sum = 0;
      let wSum = 0;
      for (let k = -kernelRadius; k <= kernelRadius; k++) {
        const idx = clamp(i + k, 0, n - 1);
        const w = (kernelRadius + 1) - Math.abs(k);
        sum += rawElevs[idx] * w;
        wSum += w;
      }
      smoothElevs[i] = sum / wSum;
    }
    for (let i = 1; i < n; i++) {
      const segLen = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
      const maxDelta = Math.max(0.25, segLen * maxGradeSlope);
      smoothElevs[i] = clamp(smoothElevs[i], smoothElevs[i - 1] - maxDelta, smoothElevs[i - 1] + maxDelta);
    }
    for (let i = n - 2; i >= 0; i--) {
      const segLen = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].z - pts[i].z);
      const maxDelta = Math.max(0.25, segLen * maxGradeSlope);
      smoothElevs[i] = clamp(smoothElevs[i], smoothElevs[i + 1] - maxDelta, smoothElevs[i + 1] + maxDelta);
    }

    const shoulderMult = road.roadTier === ROAD_TIERS.IMPERIAL_HIGHWAY ? 2.15 : 1.95;
    let totalLen = 0.0;
    let peakGrade = 0.0;
    let bridgeCount = 0;
    let lastBridgePos = null;

    for (let i = 0; i < n - 1; i++) {
      const vx = pts[i + 1].x - pts[i].x;
      const vz = pts[i + 1].z - pts[i].z;
      const segLen = Math.hypot(vx, vz);
      if (segLen < 1e-4) continue;

      totalLen += segLen;
      const segGrade = Math.abs(smoothElevs[i + 1] - smoothElevs[i]) / segLen;
      if (segGrade > peakGrade) peakGrade = segGrade;

      const hw = road.halfWidth;
      const reach = hw * shoulderMult + 1.5;
      const midX = (pts[i].x + pts[i + 1].x) * 0.5;
      const midZ = (pts[i].z + pts[i + 1].z) * 0.5;
      const midCross = crossRivers[i] || crossRivers[i + 1] || this._probeRiverCrossingAt(midX, midZ);
      const isBridgeSpan = Boolean(midCross && (midX * midX + midZ * midZ) > 1764.0);
      const bridgeClear = road.roadTier === ROAD_TIERS.IMPERIAL_HIGHWAY ? 2.15 : 1.65;
      const bridgeDeckY = isBridgeSpan
        ? Math.round(Math.max(midCross.waterY + bridgeClear, (smoothElevs[i] + smoothElevs[i + 1]) * 0.5) * 4) * 0.25
        : 0.0;

      const bridgeType =
        road.roadTier === ROAD_TIERS.IMPERIAL_HIGHWAY ? 'stone_arch' :
        road.roadTier === ROAD_TIERS.WAGON_ROAD ? 'ancient_stone_bridge' : 'wood_suspension';

      const segObj = {
        roadId: road.id,
        style: road.style,
        surfaceType: isBridgeSpan ? 'ancient_stone_arch_bridge' : road.surfaceType,
        tier: road.roadTier,
        roadTier: road.roadTier,
        tierPriority: ROAD_TIER_PRIORITY[road.roadTier] || 1,
        fullWidth: road.fullWidth,
        halfWidth: hw,
        invHalfWidthSq: 1.0 / (hw * hw),
        hasDualWheelRuts: road.hasDualWheelRuts && !isBridgeSpan,
        ax: pts[i].x,
        az: pts[i].z,
        bx: pts[i + 1].x,
        bz: pts[i + 1].z,
        vx,
        vz,
        segLen,
        tx: vx / segLen,
        tz: vz / segLen,
        invLenSq: 1.0 / (segLen * segLen),
        elevA: smoothElevs[i],
        elevB: smoothElevs[i + 1],
        isBridgeSpan,
        bridgeType: isBridgeSpan ? bridgeType : null,
        bridgeDeckY,
        minX: Math.min(pts[i].x, pts[i + 1].x) - reach,
        maxX: Math.max(pts[i].x, pts[i + 1].x) + reach,
        minZ: Math.min(pts[i].z, pts[i + 1].z) - reach,
        maxZ: Math.max(pts[i].z, pts[i + 1].z) + reach,
      };
      this.roadSegments.push(segObj);

      if (isBridgeSpan) {
        if (!lastBridgePos || Math.hypot(midX - lastBridgePos.x, midZ - lastBridgePos.z) > 18.0) {
          bridgeCount++;
          lastBridgePos = { x: midX, z: midZ };
          this.outerRoadBridges.push({
            id: `bridge_${road.id}_${bridgeCount}`,
            roadId: road.id,
            roadTier: road.roadTier,
            bridgeType,
            x: midX,
            z: midZ,
            deckY: bridgeDeckY,
            waterY: midCross.waterY,
            width: road.fullWidth,
            tangent: { x: segObj.tx, z: segObj.tz },
          });
        }
      }
    }

    // Fade roadbed earthworks along the last six metres before a span. Keep the
    // riverbed under the entire bridge, including beyond its drivable width.
    let run = 6;
    for (let i = firstSegment; i < this.roadSegments.length; i++) {
      const seg = this.roadSegments[i];
      if (seg.isBridgeSpan) run = 0;
      seg.bankA = run;
      run = seg.isBridgeSpan ? 0 : Math.min(6, run + seg.segLen);
      seg.bankB = run;
    }
    run = 6;
    for (let i = this.roadSegments.length - 1; i >= firstSegment; i--) {
      const seg = this.roadSegments[i];
      if (seg.isBridgeSpan) run = 0;
      seg.bankB = Math.min(run, seg.bankB);
      run = seg.isBridgeSpan ? 0 : Math.min(6, run + seg.segLen);
      seg.bankA = Math.min(run, seg.bankA);
    }
    road.lengthM = +totalLen.toFixed(2);
    road.maxGrade = +peakGrade.toFixed(4);
    road.bridgeCount = bridgeCount;
    road.polyline = pts;
  }

  _subdivideCatmullRom(points, stepsPerSpan = 8) {
    if (points.length < 2) return points.slice();
    const out = [];
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[Math.max(0, i - 1)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(points.length - 1, i + 2)];
      for (let s = 0; s < stepsPerSpan; s++) {
        const t = s / stepsPerSpan;
        const t2 = t * t;
        const t3 = t2 * t;
        const x = 0.5 * (
          (2 * p1.x) +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3
        );
        const z = 0.5 * (
          (2 * p1.z) +
          (-p0.z + p2.z) * t +
          (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 +
          (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3
        );
        out.push({
          x: +x,
          z: +z,
          halfWidth: p1.halfWidth !== undefined ? +lerp(p1.halfWidth, p2.halfWidth ?? p1.halfWidth, t) : 0.0,
          waterY: p1.waterY !== undefined ? +lerp(p1.waterY, p2.waterY ?? p1.waterY, t) : 0.0,
        });
      }
    }
    const lastPt = points[points.length - 1];
    out.push({
      x: +lastPt.x,
      z: +lastPt.z,
      halfWidth: lastPt.halfWidth !== undefined ? +lastPt.halfWidth : 0.0,
      waterY: lastPt.waterY !== undefined ? +lastPt.waterY : 0.0,
    });
    return out;
  }

  /* ==========================================================================
   * 3F. Wilderness Sites, Spatial Chunk Hashing & Precision Leveling Pads
   * ======================================================================== */

  _buildWildSites() {
    const campRng = this.rng.fork('wild_sites_v15');
    const siteKinds = [
      'ranger_campsite',
      'watchtower_ruin',
      'wayside_shrine',
      'ruined_watchstone',
      'bandit_campfire',
      'watchtower_ruin',
    ];
    let attempts = 0;
    while (this.wildSites.length < 44 && attempts < 480) {
      attempts++;
      const wx = Math.round(campRng.range(-1180, 1180));
      const wz = Math.round(campRng.range(-1120, 920));

      if (this.isExcludedByHubProtectedZones(wx, wz, 22.0)) continue;
      this._evalSeedNaturalTerrain(wx, wz, SCRATCH_NAT_EVAL);
      if (SCRATCH_NAT_EVAL.isOcean || SCRATCH_NAT_EVAL.isLava || SCRATCH_NAT_EVAL.cliffiness > 0.55) continue;

      let tooClose = Math.hypot(wx, wz) < 110.0;
      for (let i = 0; i < this.anchors.length && !tooClose; i++) {
        const a = this.anchors[i];
        if (Math.hypot(wx - a.x, wz - a.z) < a.blendRadius + 28) tooClose = true;
      }
      for (let i = 0; i < this.macroSettlementPlacements.length && !tooClose; i++) {
        const s = this.macroSettlementPlacements[i];
        if (Math.hypot(wx - s.x, wz - s.z) < s.blendRadius + 30) tooClose = true;
      }
      for (let i = 0; i < this.neutralFactionEnclaves.length && !tooClose; i++) {
        const enc = this.neutralFactionEnclaves[i];
        if (Math.hypot(wx - enc.x, wz - enc.z) < enc.blendRadius + 24) tooClose = true;
      }
      for (let i = 0; i < this.lakes.length && !tooClose; i++) {
        const lk = this.lakes[i];
        if (Math.hypot(wx - lk.x, wz - lk.z) < lk.maxR + 14) tooClose = true;
      }
      for (let i = 0; i < this.wildSites.length && !tooClose; i++) {
        const s = this.wildSites[i];
        if (Math.hypot(wx - s.x, wz - s.z) < 95) tooClose = true;
      }
      if (tooClose) continue;

      const baseElev = Math.max(SEA_LEVEL_Y + 0.8, Math.round(SCRATCH_NAT_EVAL.height * 2) * 0.5);
      const kind = siteKinds[this.wildSites.length % siteKinds.length];
      const isBeaconTower = kind === 'watchtower_ruin';
      const site = {
        id: `wild_${this.wildSites.length + 1}_${kind}`,
        kind,
        x: wx,
        z: wz,
        baseY: baseElev,
        radius: isBeaconTower ? 11.5 : 10.5,
        blendRadius: isBeaconTower ? 18.5 : 17.0,
      };
      this.wildSites.push(site);
      this.structures.push({
        id: site.id,
        type: isBeaconTower ? 'watchtower_ruin' : 'wild_campsite',
        kind,
        cx: wx,
        cz: wz,
        minX: wx - 8,
        maxX: wx + 8,
        minZ: wz - 8,
        maxZ: wz + 8,
        baseY: baseElev,
        topY: baseElev + (isBeaconTower ? 7.5 : 6.0),
      });
    }
  }

  _chunkArrayIdx(cx, cz) {
    const ix = cx + CHUNK_HALF_AXIS;
    const iz = cz + CHUNK_HALF_AXIS;
    if (ix < 0 || ix >= CHUNKS_PER_AXIS || iz < 0 || iz >= CHUNKS_PER_AXIS) return -1;
    return iz * CHUNKS_PER_AXIS + ix;
  }

  _forEachOverlappingChunk(minX, minZ, maxX, maxZ, fn) {
    const cMinX = Math.max(CHUNK_MIN_COORD, Math.floor(minX / CHUNK_SIZE_M));
    const cMaxX = Math.min(CHUNK_MAX_COORD, Math.floor(maxX / CHUNK_SIZE_M));
    const cMinZ = Math.max(CHUNK_MIN_COORD, Math.floor(minZ / CHUNK_SIZE_M));
    const cMaxZ = Math.min(CHUNK_MAX_COORD, Math.floor(maxZ / CHUNK_SIZE_M));
    for (let cz = cMinZ; cz <= cMaxZ; cz++) {
      for (let cx = cMinX; cx <= cMaxX; cx++) {
        const idx = this._chunkArrayIdx(cx, cz);
        if (idx >= 0) fn(this._chunkIndex[idx], cx, cz);
      }
    }
  }

  _indexSpatialFeatures() {
    for (const a of this.anchors) {
      const r = a.blendRadius + 4;
      this._forEachOverlappingChunk(a.x - r, a.z - r, a.x + r, a.z + r, (cell) => {
        cell.anchors.push(a);
        cell.featureMask |= 1;
      });
    }
    for (const w of this.wildSites) {
      const r = w.blendRadius + 2;
      this._forEachOverlappingChunk(w.x - r, w.z - r, w.x + r, w.z + r, (cell) => {
        cell.wildSites.push(w);
        cell.featureMask |= 2;
      });
    }
    for (const lk of this.lakes) {
      const r = lk.maxR + 6;
      this._forEachOverlappingChunk(lk.x - r, lk.z - r, lk.x + r, lk.z + r, (cell) => {
        cell.lakes.push(lk);
        cell.featureMask |= 4;
      });
    }
    for (const seg of this.roadSegments) {
      this._forEachOverlappingChunk(seg.minX, seg.minZ, seg.maxX, seg.maxZ, (cell) => {
        cell.roads.push(seg);
        cell.featureMask |= 8;
      });
    }
    for (const seg of this.riverSegments) {
      this._forEachOverlappingChunk(seg.minX, seg.minZ, seg.maxX, seg.maxZ, (cell) => {
        cell.rivers.push(seg);
        cell.featureMask |= 16;
      });
    }
    for (const st of this.structures) {
      this._forEachOverlappingChunk(st.minX - 2, st.minZ - 2, st.maxX + 2, st.maxZ + 2, (cell) => cell.structures.push(st));
    }
    for (const lad of this.ladders) {
      this._forEachOverlappingChunk(lad.x - 3, lad.z - 3, lad.x + 3, lad.z + 3, (cell) => cell.ladders.push(lad));
    }
    for (let i = 0; i < this.territoryNodes.length; i++) {
      const tn = this.territoryNodes[i];
      this._forEachOverlappingChunk(tn.minX, tn.minZ, tn.maxX, tn.maxZ, (cell) => {
        cell.territories.push(tn);
        cell.featureMask |= 64;
      });
    }
  }

  _buildLabyrinthSurfaceEntrances() {
    this._levelingPadsEnabled = false;
    this.clearMacroCache();

    const obstacles = [];
    for (let i = 0; i < this.macroSettlementPlacements.length; i++) {
      const s = this.macroSettlementPlacements[i];
      const minClearM = s.tier === 'royal_capital' ? 145.0 : s.tier === 'medium_town' ? 96.0 : 68.0;
      obstacles.push({ x: s.x, z: s.z, minClearM });
    }
    for (let i = 0; i < this.neutralFactionEnclaves.length; i++) {
      const n = this.neutralFactionEnclaves[i];
      const minClearM = n.id === 'enclave_caravan_greysail_cove_port' ? 185.0 : 74.0;
      obstacles.push({ x: n.x, z: n.z, minClearM });
    }
    for (let i = 0; i < this.hostileFactionDomains.length; i++) {
      const d = this.hostileFactionDomains[i];
      obstacles.push({ x: d.x, z: d.z, minClearM: 155.0 });
    }
    for (let i = 0; i < this.anchors.length; i++) {
      const a = this.anchors[i];
      obstacles.push({ x: a.x, z: a.z, minClearM: (a.blendRadius || 75.0) + 26.0 });
    }
    for (let i = 0; i < this._grandArenaSites.length; i++) {
      const ar = this._grandArenaSites[i];
      obstacles.push({ x: ar.x, z: ar.z, minClearM: (ar.rimRadiusM || 75.0) + 26.0 });
    }
    for (let i = 0; i < this.wildSites.length; i++) {
      const w = this.wildSites[i];
      obstacles.push({ x: w.x, z: w.z, minClearM: 38.0 });
    }
    for (let i = 0; i < CANONICAL_LABYRINTH_GATE_SITES.length; i++) {
      const gs = CANONICAL_LABYRINTH_GATE_SITES[i];
      obstacles.push({ x: gs.x, z: gs.z, minClearM: 42.0 });
    }
    obstacles.push(
      { x: HOMESTEAD_RIVERBEND_CX, z: HOMESTEAD_RIVERBEND_CZ, minClearM: 48.0 },
      { x: STARTER_GUILD_HALL_CX, z: STARTER_GUILD_HALL_CZ, minClearM: 48.0 },
      { x: 108.0, z: 189.5, minClearM: 46.0 }
    );

    const evalRoadClearance = (wx, wz) => {
      let minAny = Infinity;
      let minMajor = Infinity;
      let nearestPtX = wx;
      let nearestPtZ = wz + 1.0;
      for (let i = 0; i < this.roadSegments.length; i++) {
        const seg = this.roadSegments[i];
        if (Math.abs(wx - seg.ax) > 420 && Math.abs(wz - seg.az) > 420) continue;
        const dx = seg.bx - seg.ax;
        const dz = seg.bz - seg.az;
        const lenSq = dx * dx + dz * dz || 1e-6;
        const t = clamp(((wx - seg.ax) * dx + (wz - seg.az) * dz) / lenSq, 0.0, 1.0);
        const px = seg.ax + dx * t;
        const pz = seg.az + dz * t;
        const d = Math.hypot(wx - px, wz - pz);
        if (d < minAny) {
          minAny = d;
          nearestPtX = px;
          nearestPtZ = pz;
        }
        if (
          (seg.roadTier === ROAD_TIERS.IMPERIAL_HIGHWAY || seg.roadTier === ROAD_TIERS.WAGON_ROAD) &&
          d < minMajor
        ) {
          minMajor = d;
        }
      }
      return { minAny, minMajor, nearestPtX, nearestPtZ };
    };

    const resolved = [];
    const map = new Map();

    for (let bi = 0; bi < LABYRINTH_SURFACE_ENTRANCE_BLUEPRINTS.length; bi++) {
      const bp = LABYRINTH_SURFACE_ENTRANCE_BLUEPRINTS[bi];
      const stratumMeta = SUBTERRANEAN_STRATUM_CATALOG[bp.targetStratumFloor] || SUBTERRANEAN_STRATUM_CATALOG[1];
      const minH = SEA_LEVEL_Y + (bp.minHAboveSea ?? 2.2);
      const maxC = bp.maxCliff ?? 0.62;
      const maxR = bp.maxRel ?? 9.5;

      let best = null;
      let bestScore = -Infinity;

      for (let pass = 0; pass < 2 && best === null; pass++) {
        const roadAnyFloor = pass === 0 ? 32.0 : 24.0;
        const roadMajFloor = pass === 0 ? 38.0 : 30.0;
        const rx = pass === 0 ? bp.searchRx : bp.searchRx + 80;
        const rz = pass === 0 ? bp.searchRz : bp.searchRz + 80;

        for (let dz = -rz; dz <= rz; dz += 10) {
          for (let dx = -rx; dx <= rx; dx += 10) {
            const x = Math.round(bp.targetX + dx);
            const z = Math.round(bp.targetZ + dz);
            if (Math.abs(x) > 1280 || Math.abs(z) > 1280) continue;
            if (this.isExcludedByHubProtectedZones(x, z, bp.rimRadiusM + bp.blendM + 10.0)) continue;

            const sm = this.sampleMacro(x, z);
            if (sm.isWater || sm.isOcean || sm.isLake || sm.isRiver || sm.isLava) continue;
            if (sm.height < minH || sm.cliffiness > maxC) continue;

            if (this._distToNearestRiver(x, z) < 22.0) continue;
            if (this._distToNearestLakeShore(x, z) < 20.0) continue;

            let wetPerim = false;
            let maxRelief = 0.0;
            for (let a = 0; a < 8; a++) {
              const ang = (a / 8) * Math.PI * 2.0;
              const ps = this.sampleMacro(x + Math.cos(ang) * 20.0, z + Math.sin(ang) * 20.0);
              if (ps.isWater || ps.isOcean || ps.isLake || ps.isRiver || ps.isLava || ps.height < SEA_LEVEL_Y + 0.85) {
                wetPerim = true;
                break;
              }
              const rel = Math.abs(ps.height - sm.height);
              if (rel > maxRelief) maxRelief = rel;
            }
            if (wetPerim || maxRelief > maxR) continue;

            let blocked = false;
            let minObsExcess = Infinity;
            for (let oi = 0; oi < obstacles.length; oi++) {
              const ob = obstacles[oi];
              const d = Math.hypot(x - ob.x, z - ob.z);
              if (d < ob.minClearM) {
                blocked = true;
                break;
              }
              const ex = d - ob.minClearM;
              if (ex < minObsExcess) minObsExcess = ex;
            }
            if (blocked) continue;

            for (let pi = 0; pi < resolved.length; pi++) {
              if (Math.hypot(x - resolved[pi].x, z - resolved[pi].z) < 175.0) {
                blocked = true;
                break;
              }
            }
            if (blocked) continue;

            const rd = evalRoadClearance(x, z);
            if (rd.minMajor < roadMajFloor || rd.minAny < roadAnyFloor) continue;

            const zoneBonus =
              bp.prefZones[0] === sm.macroZone ? 95.0 :
              bp.prefZones.includes(sm.macroZone) ? 48.0 : 0.0;
            const distTarget = Math.hypot(dx, dz);
            const roadAccessScore = rd.minAny <= 160.0 ? (160.0 - rd.minAny) * 0.12 : 0.0;
            const score = zoneBonus - distTarget * 0.36 + Math.min(48.0, minObsExcess) * 0.45 + roadAccessScore - maxRelief * 1.45;

            if (score > bestScore) {
              bestScore = score;
              best = {
                x,
                z,
                rawHeight: sm.height,
                macroZone: sm.macroZone,
                biome: sm.biome,
                rd,
                minObsExcess,
              };
            }
          }
        }
      }

      if (!best) {
        let fbx = bp.targetX;
        let fbz = bp.targetZ;
        for (let step = 1; step <= 72 && this.isExcludedByHubProtectedZones(fbx, fbz, bp.rimRadiusM + bp.blendM + 10.0); step++) {
          const ang = step * 2.399963;
          fbx = Math.round(clamp(bp.targetX + Math.cos(ang) * (45 + step * 8), -1260, 1260));
          fbz = Math.round(clamp(bp.targetZ + Math.sin(ang) * (45 + step * 8), -1260, 1260));
        }
        const fbSm = this.sampleMacro(fbx, fbz);
        best = {
          x: fbx,
          z: fbz,
          rawHeight: fbSm.height,
          macroZone: fbSm.macroZone,
          biome: fbSm.biome,
          rd: evalRoadClearance(bp.targetX, bp.targetZ),
          minObsExcess: 20.0,
        };
      }

      const minDryRimY = Math.ceil((SEA_LEVEL_Y + bp.sunkenDepthM + bp.shaftLipDepthM + 0.50) * 4.0) * 0.25;
      const rimY = +Math.max(minDryRimY, Math.round(best.rawHeight * 4.0) * 0.25).toFixed(2);
      const sunkenFloorY = +(rimY - bp.sunkenDepthM).toFixed(2);
      const shaftMouthY = +(sunkenFloorY - bp.shaftLipDepthM).toFixed(2);
      const approachAzimuthRad = +Math.atan2(best.rd.nearestPtZ - best.z, best.rd.nearestPtX - best.x).toFixed(4);
      const phaseRad = +(((bi * 2.399963) % (Math.PI * 2.0))).toFixed(4);
      const blendRadiusM = +(bp.rimRadiusM + bp.blendM).toFixed(2);

      // Camera positioned slightly off the approach axis looking down across the sunken amphitheater into the skylight shaft
      const camAng = approachAzimuthRad + 0.46;
      const camHorizDist = bp.rimRadiusM + 8.5;
      const camEyeOffset = Object.freeze({
        x: +(Math.cos(camAng) * camHorizDist).toFixed(2),
        y: 11.25,
        z: +(Math.sin(camAng) * camHorizDist).toFixed(2),
      });
      const camLookOffset = Object.freeze({
        x: 0.0,
        y: +(sunkenFloorY - 0.35 - rimY).toFixed(2),
        z: 0.0,
      });
      const cameraViewpoint = Object.freeze({
        eye: Object.freeze({
          x: +(best.x + camEyeOffset.x).toFixed(2),
          y: +(rimY + camEyeOffset.y).toFixed(2),
          z: +(best.z + camEyeOffset.z).toFixed(2),
        }),
        lookAt: Object.freeze({
          x: best.x,
          y: +(sunkenFloorY - 0.35).toFixed(2),
          z: best.z,
        }),
        eyeOffset: camEyeOffset,
        lookAtOffset: camLookOffset,
        fov: 46,
        sunElevationDeg: 28,
        captionZh: bp.cameraCaptionZh,
      });

      const kb = this.sampleKingdomAndBiomeAt(best.x, best.z);
      const record = Object.freeze({
        id: bp.id,
        index: bp.index,
        nameZh: bp.nameZh,
        nameEn: bp.nameEn,
        archetypeType: bp.archetypeType,
        stoneTheme: bp.stoneTheme,
        octagonal: bp.octagonal,
        x: best.x,
        y: rimY,
        z: best.z,
        rimY,
        sunkenFloorY,
        shaftMouthY,
        sunkenDepthM: bp.sunkenDepthM,
        shaftLipDepthM: bp.shaftLipDepthM,
        center: Object.freeze({ x: best.x, y: rimY, z: best.z }),
        rimRadiusM: bp.rimRadiusM,
        sunkenPlazaRadiusM: bp.sunkenPlazaRadiusM,
        skylightShaftRadiusM: bp.skylightShaftRadiusM,
        blendM: bp.blendM,
        blendRadiusM,
        approachAzimuthRad,
        phaseRad,
        hasSkylightShaft: true,
        skylightShaftSpec: Object.freeze({
          radiusM: bp.skylightShaftRadiusM,
          parapetHeightM: 0.50,
          lightColumnMode: stratumMeta.skylightMode,
          nominalDepthBelowSurfaceM: stratumMeta.nominalDepthM,
        }),
        deepwellId: this.deepwellId,
        deepwellEntryRole: 'outer_side_shaft',
        isSideShaftShortcut: true,
        primaryDeepwellHubId: 'hub_grand_freeport',
        targetStratumFloor: bp.targetStratumFloor,
        targetStratumId: stratumMeta.stratumId,
        targetStratumNameZh: stratumMeta.nameZh,
        sagaThreadId: bp.sagaThreadId,
        macroZone: best.macroZone,
        biome: best.biome,
        kingdomId: kb.kingdom ? kb.kingdom.id : null,
        nearestRoadDistanceM: +best.rd.minAny.toFixed(2),
        nearestHighwayDistanceM: +best.rd.minMajor.toFixed(2),
        minObstacleClearanceMarginM: +best.minObsExcess.toFixed(2),
        causalLoreZh: bp.causalLoreZh,
        cameraViewpoint,
        recommendedCameraPose: cameraViewpoint,
      });

      resolved.push(record);
      map.set(record.id, record);

      const boundR = blendRadiusM + 1.5;
      this._forEachOverlappingChunk(best.x - boundR, best.z - boundR, best.x + boundR, best.z + boundR, (cell) => {
        cell.labyrinthEntrances.push(record);
        cell.featureMask |= 128;
      });
    }

    this.labyrinthSurfaceEntrances = Object.freeze(resolved);
    this.labyrinthSurfaceEntranceMap = map;
  }

  _buildLandmarkLevelingPads() {
    this._levelingPadsEnabled = false;
    this.clearMacroCache();

    const pads = [];

    // 1. Primary Sunny Riverbend Homestead Meadow Plateau (-24.5, 14.5) @ exact Y = 4.50m
    pads.push({
      id: 'homestead_mill_gorge_riverbend',
      kind: 'homestead_box',
      x: HOMESTEAD_RIVERBEND_CX,
      z: HOMESTEAD_RIVERBEND_CZ,
      halfX: HOMESTEAD_RIVERBEND_HALF_X,
      halfZ: HOMESTEAD_RIVERBEND_HALF_Z,
      cornerR: HOMESTEAD_RIVERBEND_CORNER_R,
      flatR: 0,
      blendM: HOMESTEAD_RIVERBEND_BLEND_M,
      targetY: HOMESTEAD_RIVERBEND_TARGET_Y,
      clearRoad: true,
      suppressTrees: true,
      protectMillBridge: true,
      zoneTag: 'homestead_meadow_terrace',
      minX: HOMESTEAD_RIVERBEND_CX - HOMESTEAD_RIVERBEND_HALF_X - HOMESTEAD_RIVERBEND_BLEND_M - 0.5,
      maxX: HOMESTEAD_RIVERBEND_CX + HOMESTEAD_RIVERBEND_HALF_X + HOMESTEAD_RIVERBEND_BLEND_M + 0.5,
      minZ: HOMESTEAD_RIVERBEND_CZ - HOMESTEAD_RIVERBEND_HALF_Z - HOMESTEAD_RIVERBEND_BLEND_M - 0.5,
      maxZ: HOMESTEAD_RIVERBEND_CZ + HOMESTEAD_RIVERBEND_HALF_Z + HOMESTEAD_RIVERBEND_BLEND_M + 0.5,
    });

    // 1b. Starter Mill Gorge East-South Adventurers Guild Hall Terrace (26.0, 25.0) @ exact Y = 6.50m
    pads.push({
      id: 'guild_hall_mill_gorge_east_terrace',
      kind: 'homestead_box',
      x: STARTER_GUILD_HALL_CX,
      z: STARTER_GUILD_HALL_CZ + 1.5,
      halfX: STARTER_GUILD_HALL_HALF_X,
      halfZ: STARTER_GUILD_HALL_HALF_Z,
      cornerR: STARTER_GUILD_HALL_CORNER_R,
      flatR: 0,
      blendM: STARTER_GUILD_HALL_BLEND_M,
      targetY: STARTER_GUILD_HALL_TARGET_Y,
      clearRoad: false,
      suppressTrees: true,
      protectMillBridge: true,
      zoneTag: 'guild_pavilion_plaza',
      minX: STARTER_GUILD_HALL_CX - STARTER_GUILD_HALL_HALF_X - STARTER_GUILD_HALL_BLEND_M - 0.5,
      maxX: STARTER_GUILD_HALL_CX + STARTER_GUILD_HALL_HALF_X + STARTER_GUILD_HALL_BLEND_M + 0.5,
      minZ: STARTER_GUILD_HALL_CZ + 1.5 - STARTER_GUILD_HALL_HALF_Z - STARTER_GUILD_HALL_BLEND_M - 0.5,
      maxZ: STARTER_GUILD_HALL_CZ + 1.5 + STARTER_GUILD_HALL_HALF_Z + STARTER_GUILD_HALL_BLEND_M + 0.5,
    });

    // 2. Secondary Goldensheaf Outskirts Homestead Meadow Plateau
    const secHomeSample = this.sampleMacro(108.0, 189.5);
    const secHomeY = Math.max(SEA_LEVEL_Y + 0.75, Math.round(secHomeSample.height * 4) * 0.25);
    pads.push({
      id: 'homestead_goldensheaf_outskirts',
      kind: 'homestead_box',
      x: 108.0,
      z: 189.5,
      halfX: 8.5,
      halfZ: 7.5,
      cornerR: 2.0,
      flatR: 0,
      blendM: 3.5,
      targetY: secHomeY,
      clearRoad: true,
      suppressTrees: true,
      protectMillBridge: false,
      zoneTag: 'homestead_meadow_terrace',
      minX: 108.0 - 12.5,
      maxX: 108.0 + 12.5,
      minZ: 189.5 - 11.5,
      maxZ: 189.5 + 11.5,
    });

    // 3. 12 World Labyrinth Rift Stone Gates
    for (let i = 0; i < CANONICAL_LABYRINTH_GATE_SITES.length; i++) {
      const gs = CANONICAL_LABYRINTH_GATE_SITES[i];
      let targetY = gs.fixedY;
      if (targetY === null) {
        const s0 = this.sampleMacro(gs.x, gs.z);
        targetY = Math.max(WATER_LEVEL_Y + 0.75, Math.round(s0.height * 4) * 0.25);
      }
      const reach = gs.flatR + gs.blendM + 0.5;
      pads.push({
        id: gs.id,
        kind: 'radial_pad',
        x: gs.x,
        z: gs.z,
        halfX: 0,
        halfZ: 0,
        cornerR: 0,
        flatR: gs.flatR,
        blendM: gs.blendM,
        targetY,
        clearRoad: false,
        suppressTrees: true,
        protectMillBridge: gs.id === 'gate_mill_gorge_starter_rift',
        zoneTag: 'labyrinth_gate_dais',
        minX: gs.x - reach,
        maxX: gs.x + reach,
        minZ: gs.z - reach,
        maxZ: gs.z + reach,
      });
    }

    // 3b. Caravan Wagon Camp Pad
    pads.push({
      id: 'caravan_camp_south_roadside',
      kind: 'radial_pad',
      x: -18.5,
      z: 30.5,
      halfX: 0,
      halfZ: 0,
      cornerR: 0,
      flatR: 3.6,
      blendM: 2.0,
      targetY: 6.0,
      clearRoad: true,
      suppressTrees: true,
      protectMillBridge: false,
      zoneTag: 'ranger_campsite',
      minX: -24.6,
      maxX: -12.4,
      minZ: 24.4,
      maxZ: 36.6,
    });

    // 4. Greystar Adventurers Guild Branch Pavilions
    const highTown = this.anchorMap.get('anchor_high_town') || { x: 168, z: -96 };
    const guildSites = [
      { id: 'guild_booth_mill_gorge_inn_plaza', x: 13.5, z: 2.5, fixedY: 6.50, flatR: 2.8, blendM: 1.4 },
      { id: 'guild_booth_mill_west_plaza', x: -10.6, z: 8.4, fixedY: 6.00, flatR: 2.0, blendM: 1.1 },
      { id: 'guild_booth_ravencrown_central_square', x: highTown.x - 7.5, z: highTown.z + 4.5, fixedY: null, flatR: 3.5, blendM: 1.8 },
      { id: 'guild_grand_counter_ravencrown_hall', x: highTown.x - 10.0, z: highTown.z - 2.0, fixedY: null, flatR: 3.5, blendM: 1.8 },
      { id: 'guild_greyhaven_liaison', x: -244.0, z: 50.0, fixedY: null, flatR: 3.5, blendM: 2.2 },
      { id: 'guild_silverwatch_post', x: 150.0, z: 132.0, fixedY: null, flatR: 3.5, blendM: 2.0 },
    ];

    for (let i = 0; i < guildSites.length; i++) {
      const gp = guildSites[i];
      let targetY = gp.fixedY;
      if (targetY === null) {
        const s0 = this.sampleMacro(gp.x, gp.z);
        targetY = Math.max(WATER_LEVEL_Y + 0.75, Math.round(s0.height * 4) * 0.25);
      }
      const reach = gp.flatR + gp.blendM + 0.5;
      pads.push({
        id: gp.id,
        kind: 'radial_pad',
        x: gp.x,
        z: gp.z,
        halfX: 0,
        halfZ: 0,
        cornerR: 0,
        flatR: gp.flatR,
        blendM: gp.blendM,
        targetY,
        clearRoad: false,
        suppressTrees: true,
        protectMillBridge: gp.x * gp.x + gp.z * gp.z < 900.0,
        zoneTag: 'guild_pavilion_plaza',
        minX: gp.x - reach,
        maxX: gp.x + reach,
        minZ: gp.z - reach,
        maxZ: gp.z + reach,
      });
    }

    // 5. Broad Seamless Foundation & Outskirts-Grade Terraces for the 4 Royal Capitals, 6 Medium Towns & 10 Small Villages
    for (let i = 0; i < this.macroSettlementPlacements.length; i++) {
      const st = this.macroSettlementPlacements[i];
      const flatR = st.tier === 'royal_capital' ? 54.0 : st.tier === 'medium_town' ? 32.0 : 18.0;
      const blendM = st.tier === 'royal_capital' ? 52.0 : st.tier === 'medium_town' ? 34.0 : 22.0;
      const reach = flatR + blendM + 0.5;
      pads.push({
        id: `foundation_${st.id}`,
        kind: 'radial_pad',
        x: st.x,
        z: st.z,
        halfX: 0,
        halfZ: 0,
        cornerR: 0,
        flatR,
        blendM,
        targetY: st.baseY,
        clearRoad: false,
        suppressTrees: true,
        protectMillBridge: false,
        respectOuterWater: true,
        zoneTag: 'settlement_foundation_terrace',
        minX: st.x - reach,
        maxX: st.x + reach,
        minZ: st.z - reach,
        maxZ: st.z + reach,
      });
    }

    // 6. Seamless Foundation Terraces for all 18 Neutral Faction Enclaves (zero floating tents/sanctums/rigs)
    for (let i = 0; i < this.neutralFactionEnclaves.length; i++) {
      const enc = this.neutralFactionEnclaves[i];
      const flatR = enc.flatRadiusM || 19.5;
      const blendM = 24.0;
      const reach = flatR + blendM + 0.5;
      pads.push({
        id: `foundation_${enc.id}`,
        kind: 'radial_pad',
        x: enc.x,
        z: enc.z,
        halfX: 0,
        halfZ: 0,
        cornerR: 0,
        flatR,
        blendM,
        targetY: enc.baseY,
        clearRoad: false,
        suppressTrees: enc.factionId !== NEUTRAL_FACTIONS.DRUIDIC_GROVE_CIRCLE,
        protectMillBridge: false,
        respectOuterWater: true,
        zoneTag: 'neutral_enclave_terrace',
        minX: enc.x - reach,
        maxX: enc.x + reach,
        minZ: enc.z - reach,
        maxZ: enc.z + reach,
      });
    }

    // 7. Foundation Terraces for the 5 Hostile Stronghold Citadels
    for (let i = 0; i < this.hostileFactionDomains.length; i++) {
      const dom = this.hostileFactionDomains[i];
      const flatR = 25.0;
      const blendM = 26.0;
      const targetY = dom.baseY || dom.y;
      const reach = flatR + blendM + 0.5;
      pads.push({
        id: `foundation_${dom.id}`,
        kind: 'radial_pad',
        x: dom.x,
        z: dom.z,
        halfX: 0,
        halfZ: 0,
        cornerR: 0,
        flatR,
        blendM,
        targetY,
        clearRoad: false,
        suppressTrees: true,
        protectMillBridge: false,
        respectOuterWater: true,
        zoneTag: 'hostile_stronghold_terrace',
        minX: dom.x - reach,
        maxX: dom.x + reach,
        minZ: dom.z - reach,
        maxZ: dom.z + reach,
      });
    }

    // 8. V18 12 Surface-to-Labyrinth Sunken Ruin Entrances & Skylight Shaft Collars
    for (let i = 0; i < this.labyrinthSurfaceEntrances.length; i++) {
      const ent = this.labyrinthSurfaceEntrances[i];
      const reach = ent.rimRadiusM + ent.blendM + 1.5;
      pads.push({
        id: `labyrinth_collar_${ent.id}`,
        entranceId: ent.id,
        kind: 'labyrinth_sunken_collar',
        x: ent.x,
        z: ent.z,
        halfX: 0,
        halfZ: 0,
        cornerR: 0,
        flatR: ent.rimRadiusM,
        rimRadiusM: ent.rimRadiusM,
        sunkenPlazaRadiusM: ent.sunkenPlazaRadiusM,
        skylightShaftRadiusM: ent.skylightShaftRadiusM,
        blendM: ent.blendM,
        targetY: ent.rimY,
        rimY: ent.rimY,
        sunkenFloorY: ent.sunkenFloorY,
        shaftMouthY: ent.shaftMouthY,
        octagonal: ent.octagonal,
        approachAzimuthRad: ent.approachAzimuthRad,
        phaseRad: ent.phaseRad,
        clearRoad: false,
        suppressTrees: true,
        protectMillBridge: false,
        respectOuterWater: true,
        zoneTag: 'labyrinth_surface_entrance',
        minX: ent.x - reach,
        maxX: ent.x + reach,
        minZ: ent.z - reach,
        maxZ: ent.z + reach,
      });
    }

    for (const pad of pads) {
      if (!['settlement_foundation_terrace','neutral_enclave_terrace'].includes(pad.zoneTag)) continue;
      const id = pad.id.slice('foundation_'.length);
      const plan = resolveWorldFixedHubSitePlan(id === 'enclave_caravan_greysail_cove_port' ? 'hub_grand_freeport' : id, pad);
      pad.phase = phaseOf(this.seed + '/' + id);
      pad.roads = plan?.avenues || [];
    }
    this.levelingPads = pads;
    for (let i = 0; i < pads.length; i++) {
      const p = pads[i];
      this._forEachOverlappingChunk(p.minX, p.minZ, p.maxX, p.maxZ, (cell) => {
        cell.levelingPads.push(p);
        cell.featureMask |= 32;
      });
    }

    this._levelingPadsEnabled = true;
  }

  _evalLevelingPadsAt(wx, wz, pads, height, cliffiness, roadFactor, isWater, isWaterfall, waterY) {
    const out = SCRATCH_PAD_EVAL;
    out.applied = false;
    out.height = height;
    out.cliffiness = cliffiness;
    out.roadFactor = roadFactor;
    out.clearRoadStyle = false;
    out.isWater = isWater;
    out.isWaterfall = isWaterfall;
    out.suppressTrees = false;
    out.zoneTag = null;
    out.isFertileHomestead = false;

    if (!this._levelingPadsEnabled || !pads || pads.length === 0) return out;

    for (let i = 0; i < pads.length; i++) {
      const p = pads[i];
      if (wx < p.minX || wx > p.maxX || wz < p.minZ || wz > p.maxZ) continue;

      let distOver = 0;
      let collarTargetY = p.targetY;
      if (p.kind === 'labyrinth_sunken_collar') {
        const dMetric = evalLabyrinthCollarMetric(
          wx,
          wz,
          p.x,
          p.z,
          p.octagonal,
          p.phaseRad,
          p.sunkenPlazaRadiusM,
          p.rimRadiusM,
          p.blendM
        );
        distOver = dMetric - p.rimRadiusM;
        if (distOver >= p.blendM) continue;
        if (distOver <= 0.0) {
          const dx = wx - p.x;
          const dz = wz - p.z;
          const ang = Math.atan2(dz, dx);
          const angDiff = Math.abs(Math.atan2(Math.sin(ang - p.approachAzimuthRad), Math.cos(ang - p.approachAzimuthRad)));
          const stairW = 1.0 - smoothstep(0.30, 0.42, angDiff);
          if (dMetric > p.sunkenPlazaRadiusM) {
            const uRim = clamp((dMetric - p.sunkenPlazaRadiusM) / Math.max(0.5, p.rimRadiusM - p.sunkenPlazaRadiusM), 0.0, 1.0);
            const tierCount = 4.0;
            const tierScaled = uRim * tierCount;
            const tierBase = Math.min(tierCount - 1.0, Math.floor(tierScaled));
            const tierFrac = tierScaled - tierBase;
            const tierSmooth = (tierBase + smoothstep(0.76, 0.98, tierFrac)) / tierCount;
            const amphitheaterY = lerp(p.sunkenFloorY, p.rimY, tierSmooth);
            const stairTreadY = Math.round(lerp(p.sunkenFloorY, p.rimY, uRim) * 4.0) * 0.25;
            collarTargetY = lerp(amphitheaterY, stairTreadY, stairW);
          } else if (dMetric > p.skylightShaftRadiusM + 0.50) {
            collarTargetY = p.sunkenFloorY;
          } else if (dMetric > p.skylightShaftRadiusM - 0.25) {
            collarTargetY = stairW > 0.45 ? p.sunkenFloorY : p.sunkenFloorY + 0.25;
          } else {
            const uShaft = clamp(dMetric / Math.max(0.5, p.skylightShaftRadiusM - 0.25), 0.0, 1.0);
            collarTargetY = Math.round(lerp(p.shaftMouthY, p.sunkenFloorY - 0.25, uShaft) * 4.0) * 0.25;
          }
        } else {
          collarTargetY = p.rimY;
        }
      } else if (p.kind === 'homestead_box') {
        distOver = roundedBoxOuterDist(wx, wz, p.x, p.z, p.halfX, p.halfZ, p.cornerR);
      } else {
        distOver = Math.hypot(wx - p.x, wz - p.z) - p.flatR;
      }
      if (distOver >= p.blendM) continue;

      let w = p.phase !== undefined ? gradingWeight(p, wx, wz)
        : distOver <= 0 ? 1.0 : cosineFalloff(distOver, p.blendM);

      if (p.protectMillBridge) {
        if (wz >= 1.8 && wz <= 7.1 && wx >= -13.6 && wx <= 13.6) {
          w = 0;
        } else if (wx >= -9.0 && wx <= 9.0 && wz >= -13.0) {
          w = 0;
        } else if (p.id === 'gate_mill_gorge_starter_rift' && wz > -12.3) {
          w = 0;
        }
      }
      // A binary river flag can flip mid-apron. Grade through the bank using the same
      // continuous weight on both sides and classify the water again after grading.
      if (p.phase === undefined && p.respectOuterWater && out.isWater && distOver > 2.5) {
        w *= smoothstep(waterY - 1.15, waterY + 0.25, out.height);
      }
      if (w <= 0.0001) continue;

      out.applied = true;
      out.height = w >= 0.9999 ? collarTargetY : lerp(out.height, collarTargetY, w);
      out.cliffiness *= (1.0 - w * 0.96);

      if (p.clearRoad) {
        if (w >= 0.92) {
          out.roadFactor = 0.0;
          out.clearRoadStyle = true;
        } else {
          out.roadFactor *= (1.0 - smoothstep(0.18, 0.88, w));
          if (out.roadFactor < 0.05) out.clearRoadStyle = true;
        }
        if (w > 0.5) out.isFertileHomestead = true;
      }

      if (p.suppressTrees && w > 0.32) {
        out.suppressTrees = true;
      }
      if (w > 0.55 && p.zoneTag) {
        out.zoneTag = p.zoneTag;
      }
      if ((p.phase !== undefined || w > 0.35) && out.height >= waterY + 0.14) {
        out.isWater = false;
        out.isWaterfall = false;
      }
    }

    return out;
  }

  _sampleNaturalBase(wx, wz) {
    const ev = this._evalSeedNaturalTerrain(wx, wz, SCRATCH_NAT_EVAL);
    return {
      height: ev.height,
      cliffiness: ev.cliffiness,
      landform: LANDFORM_CODE_TO_ID[ev.landformCode] || LANDFORMS.ROLLING_HIGHLAND,
      macroZone: MACRO_ZONE_CODE_TO_ID[ev.macroZoneCode] || MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS,
      isOcean: ev.isOcean,
      isLava: ev.isLava,
      lavaElevation: ev.lavaElevation,
    };
  }

  _classifyNaturalBiome(wx, wz, height, moisture, riverFactor, precomputedBelt = null, macroZoneCode = -1) {
    if (riverFactor > 0.35 && height > SEA_LEVEL_Y - 1.5) return BIOMES.RIVER_GORGE;
    if (macroZoneCode === 5) return BIOMES.ABYSSAL_CRAG;
    if (macroZoneCode === 4 || height >= PERMANENT_SNOWLINE_Y) return BIOMES.ALPINE_PINE_RIDGE;
    if (macroZoneCode === 3) return moisture > 0.34 ? BIOMES.ALPINE_PINE_RIDGE : BIOMES.BROKEN_BADLANDS;
    if (macroZoneCode === 2) return moisture > 0.42 ? BIOMES.HIGHLAND_MEADOW : BIOMES.BROKEN_BADLANDS;
    if (macroZoneCode === 6 && height < SEA_LEVEL_Y + 0.8) return BIOMES.SUNKEN_MARSH_RUINS;

    const beltShift = precomputedBelt !== null
      ? precomputedBelt
      : this._evalNaturalBeltShift(wx, wz);

    if (wz < -215 + beltShift * 45 && height > 18.0) return BIOMES.ABYSSAL_CRAG;
    if (height < WATER_LEVEL_Y + 0.65 && Math.hypot(wx, wz) < 350.0) {
      return BIOMES.SUNKEN_MARSH_RUINS;
    }
    if ((moisture + beltShift * 0.24) > 0.46) return BIOMES.AUTUMN_OAK_WOOD;
    return BIOMES.HIGHLAND_MEADOW;
  }

  /* ==========================================================================
   * 3G. Starter (0,0) Mill Gorge & 5 Secondary Diorama Quest Anchor Evaluators
   * ======================================================================== */

  _evalMillGorge(wx, wz, naturalH) {
    const riverCx = Math.sin(wz * 0.055) * 1.25;
    const dxRiver = wx - riverCx;
    const absRiver = Math.abs(dxRiver);

    let waterY = 2.0;
    let riverBedY = 0.45;
    let isWaterfall = false;

    if (wz < -22.5) {
      waterY = 9.2;
      riverBedY = 7.9;
    } else if (wz < -20.5) {
      const t = smoothstep(-22.5, -20.5, wz);
      waterY = lerp(9.2, 5.6, t);
      riverBedY = lerp(7.9, 4.1, t);
      isWaterfall = absRiver < 3.6;
    } else if (wz < -12.75) {
      waterY = 5.6;
      riverBedY = 4.0;
    } else if (wz < -10.25) {
      const t = smoothstep(-12.75, -10.25, wz);
      waterY = lerp(5.6, 2.0, t);
      riverBedY = lerp(4.0, 0.45, t);
      isWaterfall = absRiver < 3.8;
    } else {
      waterY = 2.0;
      riverBedY = 0.35 + 0.3 * Math.sin(wz * 0.17) * Math.cos(wx * 0.3);
    }

    const channelHalfW = wz < -12.5 ? 3.3 : 3.7;
    const inChannel = absRiver < channelHalfW;

    let terraceY = wx < riverCx ? 6.0 : 6.5;
    let zoneTag = wx < riverCx ? 'blacksmith_terrace' : 'inn_courtyard';
    let roadBoost = 0;

    if (wx < riverCx) {
      if (wx > -9.5 && wx < -3.5) {
        if (wz < -14.2) {
          const flumeCliffT = smoothstep(-14.2, -15.3, wz);
          terraceY = lerp(6.0, 9.5, flumeCliffT);
          zoneTag = 'upper_watch_ruins';
        }
      } else if (
        wx >= -13.5 &&
        wx <= -9.5 &&
        wz >= -15.25 &&
        wz <= -10.25 &&
        !(wx < -11.4 && wz > -10.6)
      ) {
        const uW = clamp((-11.25 - wx) / 2.0, 0, 1);
        const vW = clamp((-12.75 - wz) / 2.0, 0, 1);
        terraceY = Math.round(lerp(8.5, 9.5, Math.max(uW, vW)) * 4) * 0.25;
        zoneTag = 'upper_bridge_steps_west';
        roadBoost = 0.9;
      } else if (wz < -12.2) {
        const northT = smoothstep(-12.2, -13.3, wz);
        terraceY = lerp(6.0, 9.5, northT);
        zoneTag = 'upper_watch_ruins';
      }
    } else {
      if (wx >= 20.25 && wx <= 23.5 && wz >= -13.25 && wz <= -9.5) {
        const st = clamp((-9.5 - wz) / 3.5, 0, 1);
        terraceY = Math.round(lerp(6.5, 9.5, st) * 4) * 0.25;
        zoneTag = 'carved_stone_stairs_north';
        roadBoost = 1.0;
      } else if (wx >= 9.5 && wx <= 13.5 && wz >= -15.25 && wz <= -10.25) {
        const uE = clamp((wx - 11.25) / 2.0, 0, 1);
        const vE = clamp((-12.75 - wz) / 2.0, 0, 1);
        terraceY = Math.round(lerp(8.5, 9.5, Math.max(uE, vE)) * 4) * 0.25;
        zoneTag = 'upper_bridge_steps_east';
        roadBoost = 0.9;
      } else if (wz < -12.2) {
        const northT = smoothstep(-12.2, -13.3, wz);
        terraceY = lerp(6.5, 9.5, northT);
        zoneTag = 'upper_cliff_overlook';
      }
    }

    if (wz >= 2.0 && wz <= 7.0) {
      if (wx >= -13.5 && wx <= -6.0) {
        const st = smoothstep(-13.2, -10.8, wx);
        terraceY = Math.round(lerp(6.0, 5.5, st) * 4) * 0.25;
        zoneTag = 'stone_bridge_approach_west';
        roadBoost = 1.0;
      } else if (wx >= 6.0 && wx <= 13.5) {
        const st = smoothstep(10.0, 13.0, wx);
        terraceY = Math.round(lerp(5.5, 6.5, st) * 4) * 0.25;
        zoneTag = 'carved_stone_stairs_east';
        roadBoost = 1.0;
      }
    }

    let onRiverLedge = false;
    if (wz >= 7.35 && wz <= 19.5) {
      if (dxRiver >= -8.6 && dxRiver <= -3.5) {
        terraceY = 2.5;
        onRiverLedge = true;
        zoneTag = 'west_river_ledge';
      } else if (dxRiver >= 3.5 && dxRiver <= 8.6) {
        terraceY = 2.5;
        onRiverLedge = true;
        zoneTag = 'east_river_ledge';
      }
    }

    let gorgeH = terraceY;
    let gorgeCliff = 0;
    if (inChannel) {
      const bankT = smoothstep(channelHalfW - 0.9, channelHalfW, absRiver);
      gorgeH = lerp(riverBedY, onRiverLedge ? 2.5 : terraceY, bankT * bankT);
      gorgeCliff = bankT > 0.1 ? 0.9 : 0.1;
    } else if (!onRiverLedge && absRiver < channelHalfW + 1.4) {
      const cliffT = smoothstep(channelHalfW, channelHalfW + 1.1, absRiver);
      gorgeH = lerp(Math.min(waterY + 0.5, terraceY), terraceY, cliffT);
      gorgeCliff = 0.95;
    }

    if (wx >= -14.8 && wx <= -9.6 && wz >= -2.5 && wz <= 11.5) roadBoost = Math.max(roadBoost, 0.92);
    if (wx >= -22.0 && wx <= -10.0 && wz >= -2.5 && wz <= 2.8) roadBoost = Math.max(roadBoost, 0.92);
    if (wx >= 8.5 && wx <= 17.5 && wz >= -8.0 && wz <= 12.0) roadBoost = Math.max(roadBoost, 0.95);
    if (wx >= 18.0 && wx <= 33.4 && wz >= 9.8 && wz <= 34.8) roadBoost = Math.max(roadBoost, 0.95);

    let bridgeY = null;
    let bridgeType = null;
    if (wz >= 2.25 && wz <= 6.75 && wx >= -10.5 && wx <= 10.5) {
      bridgeY = 5.5;
      bridgeType = 'stone_arch';
      zoneTag = 'stone_bridge';
      roadBoost = 1.0;
    } else if (wz >= -12.65 && wz <= -10.35 && wx >= -10.5 && wx <= 10.5) {
      bridgeY = 8.5;
      bridgeType = 'wood_suspension';
      zoneTag = 'upper_wood_bridge';
      roadBoost = Math.max(roadBoost, 0.9);
    }

    const distOrigin = Math.hypot(wx, wz);
    const outerBlend = 1.0 - smoothstep(35.0, 58.0, distOrigin);
    const finalGroundH = outerBlend >= 1.0 ? gorgeH : lerp(naturalH, gorgeH, outerBlend);
    const isWater = finalGroundH < waterY - 0.08 && absRiver < channelHalfW + 0.6;

    const out = SCRATCH_MILL_EVAL;
    out.height = finalGroundH;
    out.hasBridge = bridgeY !== null;
    out.bridgeYNum = bridgeY !== null ? bridgeY : 0.0;
    out.bridgeTypeStr = bridgeType !== null ? bridgeType : '';
    out.waterY = isWater || isWaterfall ? waterY : WATER_LEVEL_Y;
    out.isWater = isWater;
    out.isWaterfall = isWaterfall && outerBlend > 0.35;
    out.riverFactor = clamp(1.0 - (absRiver / (channelHalfW + 3.5)), 0, 1) * outerBlend;
    out.roadBoost = roadBoost * outerBlend;
    out.cliffBoost = gorgeCliff * outerBlend;
    out.zoneTagStr = outerBlend > 0.45 && zoneTag ? zoneTag : '';
    out.suppressTrees = distOrigin < 34.0;
    return out;
  }

  _evalSecondaryAnchor(anchor, wx, wz) {
    const lx = wx - anchor.x;
    const lz = wz - anchor.z;
    let h = anchor.baseY;
    let bridgeY = null;
    let bridgeType = null;
    let roadBoost = 0;
    let zoneTag = anchor.id;

    if (anchor.id === 'anchor_high_town') {
      h = 7.0;
      const absX = Math.abs(lx);
      const absZ = Math.abs(lz);

      const dPlaza = Math.hypot(lx + 2.0, lz - 4.0);
      if (dPlaza <= 10.6) {
        h = dPlaza <= 6.8 ? 7.25 : 7.0;
        const ang = Math.atan2(lz - 4.0, lx + 2.0);
        const inDiagPlanter = dPlaza > 7.2 && dPlaza < 10.2 && Math.abs(Math.sin(ang * 2.0)) > 0.78;
        roadBoost = inDiagPlanter ? 0.05 : 0.96;
        zoneTag = 'town_fountain_plaza';
      }

      const onMainGateAve = absX <= 3.4 && lz >= -26.0 && lz <= 34.5;
      const onEastWestCross = Math.abs(lz - 4.0) <= 2.75 && lx >= -28.0 && lx <= 26.0;
      const onApothecaryLane = lx >= -16.8 && lx <= -11.5 && lz >= -15.5 && lz <= 15.5;
      const onInnerWallRingWalk =
        (absX >= 26.8 && absX <= 29.8 && absZ <= 29.8) ||
        (absZ >= 26.8 && absZ <= 29.8 && absX <= 29.8);
      if (onMainGateAve || onEastWestCross || onApothecaryLane || onInnerWallRingWalk) {
        roadBoost = Math.max(roadBoost, 0.92);
      }

      if (lx >= -26.5 && lx <= 3.5 && lz >= -28.0 && lz <= -14.5) {
        const stN = smoothstep(-14.5, -16.5, lz);
        h = Math.round(lerp(7.0, 7.5, stN) * 4) * 0.25;
        if (Math.abs(lx + 8.5) <= 2.2) roadBoost = Math.max(roadBoost, 0.92);
        zoneTag = 'town_artisan_terrace';
      }

      if (lx >= 5.0 && lx <= 28.5 && lz >= -26.5 && lz <= -2.0) {
        const stepT = smoothstep(5.0, 8.2, lx);
        h = Math.round(lerp(7.0, 8.0, stepT) * 4) * 0.25;
        if (Math.abs(lz + 14.0) <= 2.8 || (lx >= 8.0 && lx <= 10.5 && Math.abs(lz + 14.0) <= 5.0)) {
          roadBoost = 0.96;
        } else if (lx > 9.5 && lz > -5.2) {
          roadBoost = 0.08;
        }
        zoneTag = 'gothic_chapel_dais';
      }

      if (lz > 34.0 && lz <= 44.5 && absX <= 6.2) {
        const gateStairT = clamp((43.5 - lz) / 9.0, 0, 1);
        h = Math.round(lerp(5.5, 7.0, gateStairT) * 4) * 0.25;
        roadBoost = 1.0;
        zoneTag = 'town_south_gate_stairs';
      } else if ((absX > 34.2 && absX < 40.5 && absZ < 39.5) || (absZ > 34.2 && absZ < 40.5 && absX < 39.5)) {
        const dWall = Math.max(absX, absZ) - 34.2;
        const ditchT = Math.sin(clamp(dWall / 6.3, 0, 1) * Math.PI);
        h = lerp(7.0, 5.75, ditchT * 0.85);
      }

      const onWallRing =
        ((absX >= 30.0 && absX <= 34.0 && absZ <= 34.0) ||
         (absZ >= 30.0 && absZ <= 34.0 && absX <= 34.0));
      const inSouthGate = lz > 28.0 && lz <= 34.5 && absX < 4.0;
      if (onWallRing && !inSouthGate) {
        h = 10.0;
        zoneTag = 'town_battlements';
        roadBoost = 0.94;
      } else if (inSouthGate) {
        h = 7.0;
        bridgeY = 10.0;
        bridgeType = 'stone_arch';
        roadBoost = 1.0;
      } else if (lz >= 18.0 && lz <= 28.5 && lx >= 12.0 && lx <= 16.0) {
        const st = clamp((lz - 18.0) / 10.0, 0, 1);
        h = Math.round(lerp(7.0, 10.0, st) * 4) * 0.25;
        roadBoost = 1.0;
      }
    } else if (anchor.id === 'anchor_sunken_abbey') {
      h = 5.5;
      const cloisterDist = Math.hypot(lx + 1.0, lz + 1.0);
      if (cloisterDist < 17.5) {
        const basinH = lerp(1.32, 5.5, smoothstep(10.5, 17.5, cloisterDist));
        const onAxialCauseway = (Math.abs(lx) <= 1.8 && lz >= -15.5 && lz <= 12.5) || (Math.abs(lz + 2.0) <= 1.8 && Math.abs(lx) <= 11.5);
        const dSkelIsle = Math.hypot(lx + 4.0, lz + 4.0);
        if (dSkelIsle < 3.4) {
          h = 2.75;
          roadBoost = 0.82;
        } else if (onAxialCauseway && cloisterDist < 13.0) {
          h = Math.max(basinH, 2.35);
          roadBoost = 0.85;
        } else {
          h = basinH;
          roadBoost = h > 2.15 ? 0.55 : 0.0;
        }
        zoneTag = 'sunken_cloister_pool';
      }
      if (Math.abs(lx) <= 3.8 && lz >= -16.5 && lz <= -9.5) {
        h = 3.0;
        roadBoost = 0.9;
        zoneTag = 'abbey_crypt_steps';
      }
      const stoneDist = Math.hypot(lx + 20, lz - 10);
      if (stoneDist < 10.5) {
        h = lerp(4.0, h, smoothstep(6.5, 10.5, stoneDist));
        if (stoneDist > 3.6 && stoneDist < 6.0) roadBoost = 0.65;
      }
      if (lx >= 9 && lx <= 19.5 && lz >= -23.5 && lz <= -14.5) {
        h = 9.0;
        roadBoost = 0.72;
      }
    } else if (anchor.id === 'anchor_goblin_watch') {
      h = 6.0;
      const chasmHalfW = 4.4 + Math.sin(lx * 0.16) * 0.5;
      if (Math.abs(lz) < chasmHalfW + 1.6) {
        h = lerp(1.35, 6.0, smoothstep(chasmHalfW - 1.1, chasmHalfW + 1.4, Math.abs(lz)));
      }
      if (Math.abs(lx) <= 3.6 && Math.abs(lz) <= 4.6) {
        bridgeY = 6.0;
        bridgeType = 'goblin_plank';
        roadBoost = 0.85;
      } else if (Math.abs(lx) <= 3.8 && Math.abs(lz) > 4.6 && Math.abs(lz) <= 16.0) {
        roadBoost = 0.82;
      }
      if (lx >= -16.5 && lx <= -8.5 && lz >= -15.5 && lz <= -7.6) {
        h = 9.5;
      } else if (lx >= 4.5 && lx <= 19.5 && lz <= -7.5 && lz >= -20.5) {
        h = lerp(6.0, 6.75, smoothstep(-7.5, -10.0, lz));
      }
    } else if (anchor.id === 'anchor_faction_keep') {
      h = 8.0;
      const onCentralRoad = Math.abs(lx) <= 3.8 && lz >= -8.0 && lz <= 25.0;
      const onCrossDrill = Math.abs(lz - 6.0) <= 4.5 && lx >= -18.0 && lx <= 15.0;
      const onPerimeterWalk = (Math.abs(Math.abs(lx) - 21.0) <= 2.4 && Math.abs(lz) <= 22.0) || (Math.abs(lz - 20.5) <= 2.2 && Math.abs(lx) <= 22.0);
      if (onCentralRoad || onCrossDrill || onPerimeterWalk) {
        roadBoost = 0.94;
      } else if (Math.abs(lx) < 19 && lz > -5 && lz < 18) {
        roadBoost = 0.22;
      }
      if (Math.abs(lx) <= 13.5 && lz >= -23.0 && lz <= -5.5) {
        const stK = smoothstep(-5.5, -7.2, lz);
        h = Math.round(lerp(8.0, 8.5, stK) * 4) * 0.25;
        roadBoost = 0.95;
      }
      if (lx >= 15.5 && lx <= 25.5 && lz >= 12.0 && lz <= 25.5) {
        h = 11.5;
        roadBoost = 0.92;
      }
      if (Math.abs(lx) <= 5.2 && lz >= 24.0 && lz <= 34.0) {
        const st = clamp((34.0 - lz) / 10.0, 0, 1);
        h = Math.round(lerp(6.0, 8.0, st) * 4) * 0.25;
        roadBoost = 1.0;
      }
    } else if (anchor.id === 'anchor_abyss_cathedral') {
      const dCenter = Math.hypot(lx, lz);
      h = 11.5;
      if (dCenter > 24 && dCenter < 35 && !(Math.abs(lx) < 5.8 && lz > 19)) {
        const moatT = Math.sin(clamp((dCenter - 24) / 11, 0, 1) * Math.PI);
        h = lerp(11.5, 1.5, moatT);
      }
      if (Math.abs(lx) <= 5.8 && lz >= 19.5 && lz <= 35.5) {
        const st = clamp((35.5 - lz) / 16.0, 0, 1);
        h = Math.round(lerp(8.5, 11.5, st) * 4) * 0.25;
        roadBoost = 1.0;
      }
      if (Math.abs(lx) <= 11.5 && lz >= -6.0 && lz <= 19.5) {
        roadBoost = 0.88;
      }
      const dAltar = Math.hypot(lx, lz + 14.0);
      if (dAltar < 11.2) {
        const stA = smoothstep(11.2, 9.2, dAltar);
        h = Math.round(lerp(11.5, 12.5, stA) * 4) * 0.25;
        roadBoost = 0.96;
      }
    }

    return { height: h, bridgeY, bridgeType, roadBoost, zoneTag };
  }

  _evalRiverBedAndSandbar(wx, wz, minRiverDist, bestHalfW, bestWaterY, hasSandbar, gorgeInfluence, baseHeight) {
    // Broad valley floor depression + crisp inner riverbed channel
    const valleyHalfW = bestHalfW * 3.4 + 10.0;
    const valleyT = (1.0 - smoothstep(bestHalfW + 1.5, valleyHalfW, minRiverDist)) * gorgeInfluence;
    const bankTargetY = bestWaterY + 1.05;
    let workingH = baseHeight > bankTargetY ? lerp(baseHeight, bankTargetY, valleyT * 0.78) : baseHeight;

    const carveT = 1.0 - smoothstep(bestHalfW - 1.2, bestHalfW + 5.5, minRiverDist);
    let targetBedY = bestWaterY - clamp(1.25 + bestHalfW * 0.08, 1.35, 2.85);
    let isSandbar = false;

    if (hasSandbar && minRiverDist < bestHalfW * 0.54 && gorgeInfluence > 0.85) {
      const barNoise = this.erosionNoise.noise2D(wx * 0.046 + 7.1, wz * 0.046 - 11.9);
      if (barNoise > 0.34) {
        const barCrestT = smoothstep(0.34, 0.68, barNoise) * (1.0 - smoothstep(bestHalfW * 0.16, bestHalfW * 0.52, minRiverDist));
        targetBedY = lerp(targetBedY, bestWaterY + 0.34, barCrestT);
        if (targetBedY >= bestWaterY + 0.06) isSandbar = true;
      }
    }

    const carvedH = lerp(workingH, targetBedY, carveT * gorgeInfluence);
    return { height: carvedH, isSandbar };
  }

  /* ==========================================================================
   * 3H. High-Speed Spatial Hash Macro Sampler & Surface Grid Evaluators
   * ======================================================================== */

  sampleAt(wx, wz) {
    return this.sampleMacro(wx, wz);
  }

  sampleMacro(wx, wz) {
    const distFromMillSq = wx * wx + wz * wz;
    const isFine = distFromMillSq <= 2025.0 ? 1 : 0;
    const rawQx = Math.round(wx * (isFine ? 256 : 16)) | 0;
    const qz = Math.round(wz * (isFine ? 256 : 16)) | 0;
    const qx = (rawQx << 1) | isFine;
    let hMix = (Math.imul(rawQx, 73856093) ^ Math.imul(qz, 19349663) ^ (isFine * 83492791)) >>> 0;
    hMix ^= hMix >>> 13;
    const setIdx = hMix & MACRO_CACHE_SET_MASK;
    const way0 = setIdx << 1;
    if (this._cKeyX[way0] === qx && this._cKeyZ[way0] === qz) {
      this._cacheHits++;
      return this._cObjs[way0];
    }
    const way1 = way0 + 1;
    if (this._cKeyX[way1] === qx && this._cKeyZ[way1] === qz) {
      this._cacheHits++;
      return this._cObjs[way1];
    }
    this._cacheMisses++;
    return this._sampleMacroColdMiss(wx, wz, distFromMillSq, qx, qz, setIdx, way0, way1);
  }

  _sampleMacroColdMiss(wx, wz, distFromMillSq, qx, qz, setIdx, way0, way1) {
    const cx = Math.floor(wx / CHUNK_SIZE_M);
    const cz = Math.floor(wz / CHUNK_SIZE_M);
    const cellIdx = this._chunkArrayIdx(cx, cz);
    const cell = cellIdx >= 0 ? this._chunkIndex[cellIdx] : EMPTY_CHUNK_CELL;

    let height = 6.0;
    let cliffiness = 0.0;
    let moisture = 0.5;
    let beltShift = 0.0;
    let treeCanopyMod = -1.0;
    let landformCode = 0;
    let macroZoneCode = 0;
    let coastalSubCode = 0;
    let isOcean = false;
    let isLava = false;
    let lavaElevation = 0.0;

    // Evaluate active volcano directly inside volcano province so caldera magma lake & lava channels stay sharp
    const vdx = wx - this._volcano.cx;
    const vdz = wz - this._volcano.cz;
    const inVolcanoDetail = (vdx * vdx + vdz * vdz) < (this._volcano.wastelandRadiusM + 40.0) * (this._volcano.wastelandRadiusM + 40.0);

    if (distFromMillSq <= 1225.0) {
      moisture = 0.5 + 0.5 * this.moistureNoise.fbm2D(wx * 0.008 - 11.2, wz * 0.008 + 31.4, 2);
    } else if (!inVolcanoDetail && wx >= -COARSE_BOUND_M && wx <= COARSE_BOUND_M && wz >= -COARSE_BOUND_M && wz <= COARSE_BOUND_M) {
      const fx = (wx - COARSE_MIN_M) * COARSE_INV_STEP;
      const fz = (wz - COARSE_MIN_M) * COARSE_INV_STEP;
      const ix = clamp(fx | 0, 0, COARSE_DIM - 2);
      const iz = clamp(fz | 0, 0, COARSE_DIM - 2);
      const tx = fx - ix;
      const tz = fz - iz;

      const i00 = this._ensureCoarseTreeVertex(ix, iz);
      const i10 = tx > 0 ? this._ensureCoarseTreeVertex(ix + 1, iz) : i00;
      const i01 = tz > 0 ? this._ensureCoarseTreeVertex(ix, iz + 1) : i00;
      const i11 = (tx > 0 && tz > 0) ? this._ensureCoarseTreeVertex(ix + 1, iz + 1) : (tx > 0 ? i10 : i01);

      const hTop = this._coarseH[i00] + (this._coarseH[i10] - this._coarseH[i00]) * tx;
      const hBot = this._coarseH[i01] + (this._coarseH[i11] - this._coarseH[i01]) * tx;
      height = hTop + (hBot - hTop) * tz;

      const cTop = this._coarseC[i00] + (this._coarseC[i10] - this._coarseC[i00]) * tx;
      const cBot = this._coarseC[i01] + (this._coarseC[i11] - this._coarseC[i01]) * tx;
      cliffiness = cTop + (cBot - cTop) * tz;

      const mTop = this._coarseM[i00] + (this._coarseM[i10] - this._coarseM[i00]) * tx;
      const mBot = this._coarseM[i01] + (this._coarseM[i11] - this._coarseM[i01]) * tx;
      moisture = mTop + (mBot - mTop) * tz;

      const bTop = this._coarseB[i00] + (this._coarseB[i10] - this._coarseB[i00]) * tx;
      const bBot = this._coarseB[i01] + (this._coarseB[i11] - this._coarseB[i01]) * tx;
      beltShift = bTop + (bBot - bTop) * tz;

      const tTop = this._coarseT[i00] + (this._coarseT[i10] - this._coarseT[i00]) * tx;
      const tBot = this._coarseT[i01] + (this._coarseT[i11] - this._coarseT[i01]) * tx;
      treeCanopyMod = tTop + (tBot - tTop) * tz;

      const nearCorner = tx < 0.5 ? (tz < 0.5 ? i00 : i01) : (tz < 0.5 ? i10 : i11);
      landformCode = this._coarseLF[nearCorner];
      macroZoneCode = this._coarseMZ[nearCorner];
      coastalSubCode = this._coarseCS[nearCorner];
      if (macroZoneCode === 6 && height < SEA_LEVEL_Y - 0.04) {
        isOcean = true;
      }
    } else {
      this._evalSeedNaturalTerrain(wx, wz, SCRATCH_NAT_EVAL);
      height = SCRATCH_NAT_EVAL.height;
      cliffiness = SCRATCH_NAT_EVAL.cliffiness;
      landformCode = SCRATCH_NAT_EVAL.landformCode;
      macroZoneCode = SCRATCH_NAT_EVAL.macroZoneCode;
      coastalSubCode = SCRATCH_NAT_EVAL.coastalSubCode;
      isOcean = SCRATCH_NAT_EVAL.isOcean;
      isLava = SCRATCH_NAT_EVAL.isLava;
      lavaElevation = SCRATCH_NAT_EVAL.lavaElevation;
      moisture = this._evalNaturalMoisture(wx, wz);
      beltShift = this._evalNaturalBeltShift(wx, wz);
    }

    let waterY = isOcean ? SEA_LEVEL_Y : WATER_LEVEL_Y;
    let isWater = isOcean;
    let isLake = false;
    let isRiver = false;
    let isWaterfall = false;
    let riverFactor = 0;
    let roadFactor = 0;
    let roadStyle = null;
    let roadTier = null;
    let bridgeY = null;
    let bridgeType = null;
    let anchorId = null;
    let anchorBlend = 0;
    let zoneTag = null;
    let biome = null;
    let suppressTrees = false;
    let isSandbarShoal = false;

    const fMask = cell ? cell.featureMask : 0;

    if (fMask !== 0) {
      // 1. Watershed Inland Lakes
      if ((fMask & 4) !== 0 && distFromMillSq > 1600.0 && !isOcean) {
        for (let i = 0; i < cell.lakes.length; i++) {
          const lk = cell.lakes[i];
          const dx = wx - lk.x;
          const dz = wz - lk.z;
          const ex = (dx * lk.cosA + dz * lk.sinA) * lk.invRx;
          const ez = (-dx * lk.sinA + dz * lk.cosA) * lk.invRz;
          const eDistSq = ex * ex + ez * ez;
          if (eDistSq < 2.25) {
            const ang = Math.atan2(ez, ex);
            const coveWarp = 1.0 + 0.065 * Math.sin(ang * 3.0 + lk.covePhase) + 0.035 * Math.cos(ang * 5.0 - lk.covePhase);
            const eDist = Math.sqrt(eDistSq) / coveWarp;
            if (eDist < 1.44) {
              const basinT = 1.0 - smoothstep(0.66, 1.42, eDist);
              let targetBedY = lk.waterY - (lk.bedDepthM || 2.8);
              if (lk.shoalIsland && eDist < 0.28) {
                targetBedY = lerp(lk.waterY + 0.42, targetBedY, smoothstep(0.10, 0.28, eDist));
                isSandbarShoal = true;
              }
              height = lerp(height, targetBedY, basinT);
              cliffiness *= (1.0 - basinT * 0.72);
              if (basinT * 0.9 > riverFactor) riverFactor = basinT * 0.9;
              if (eDist < 1.05 && height < lk.waterY - 0.05) {
                waterY = lk.waterY;
                isWater = true;
                isLake = true;
                macroZoneCode = 7; // INLAND_LAKE
              } else if (eDist < 1.12) {
                macroZoneCode = 7;
              }
            }
          }
        }
      }

      // 2. Continuous Downhill River Network
      if ((fMask & 16) !== 0 && distFromMillSq > 1296.0 && !isOcean && !isLake) {
        let minRiverDistSq = Infinity;
        let bestSeg = null;
        for (let i = 0; i < cell.rivers.length; i++) {
          const seg = cell.rivers[i];
          if (wx < seg.minX || wx > seg.maxX || wz < seg.minZ || wz > seg.maxZ) continue;
          const dSq = distSqToRiverSeg(wx, wz, seg);
          if (dSq < minRiverDistSq) {
            minRiverDistSq = dSq;
            bestSeg = seg;
          }
        }
        if (bestSeg !== null) {
          const bestHalfW = bestSeg.halfWidth;
          const maxReach = bestHalfW * 3.5 + 14.0;
          if (minRiverDistSq < maxReach * maxReach) {
            const minRiverDist = Math.sqrt(minRiverDistSq);
            const tProj = projectToSegT(wx, wz, bestSeg);
            const localRiverWaterY = lerp(bestSeg.waterYA, bestSeg.waterYB, tProj);
            const distFromMill = Math.sqrt(distFromMillSq);
            const gorgeInfluence = smoothstep(36.0, 54.0, distFromMill);
            const rf = (1.0 - smoothstep(bestHalfW * 0.5, bestHalfW + 12.5, minRiverDist)) * gorgeInfluence;
            if (rf > riverFactor) riverFactor = rf;

            const bedEv = this._evalRiverBedAndSandbar(
              wx,
              wz,
              minRiverDist,
              bestHalfW,
              localRiverWaterY,
              bestSeg.hasSandbar,
              gorgeInfluence,
              height
            );
            height = bedEv.height;
            if (bedEv.isSandbar) isSandbarShoal = true;

            if (minRiverDist >= bestHalfW - 0.5 && minRiverDist <= bestHalfW + 4.5 && macroZoneCode >= 2) {
              cliffiness = Math.max(cliffiness, 0.68 * gorgeInfluence);
            }
            if (height < localRiverWaterY - 0.06 && minRiverDist < bestHalfW + 1.2) {
              waterY = localRiverWaterY;
              isWater = true;
              isRiver = true;
              if (bestSeg.isPlungeWaterfall) isWaterfall = true;
              macroZoneCode = 8; // RIVER_NETWORK
            } else if (minRiverDist < bestHalfW + 2.2) {
              macroZoneCode = 8;
            }
          }
        }
      }

      // 3. 4-Tier Geodesic Road Network & Stone-Arch River Bridges
      if ((fMask & 8) !== 0) {
        let bestSeg = null;
        let bestScore = Infinity;
        let bestRatio = Infinity;
        for (let i = 0; i < cell.roads.length; i++) {
          const seg = cell.roads[i];
          if (wx < seg.minX || wx > seg.maxX || wz < seg.minZ || wz > seg.maxZ) continue;
          const ratioSq = distSqToRoadSeg(wx, wz, seg) * seg.invHalfWidthSq;
          if (ratioSq >= 4.84) continue;
          const ratio = Math.sqrt(ratioSq);
          // Higher-tier roads take precedence at junctions when inside roadbed
          const score = ratio <= 1.05 ? (ratio - seg.tierPriority * 0.35) : ratio;
          if (score < bestScore) {
            bestScore = score;
            bestRatio = ratio;
            bestSeg = seg;
          }
        }

        if (bestSeg !== null) {
          const segT = projectToSegT(wx, wz, bestSeg);
          let gradeTargetY = lerp(bestSeg.elevA, bestSeg.elevB, segT);
          const outerGradeW = smoothstep(32.0, 48.0, Math.sqrt(distFromMillSq));

          // Dual wheel-rut micro-profile on wagon_road
          if (bestSeg.hasDualWheelRuts && bestRatio < 1.05 && outerGradeW > 0.5) {
            const px = bestSeg.ax + bestSeg.vx * segT;
            const pz = bestSeg.az + bestSeg.vz * segT;
            const signedLat = (wx - px) * (-bestSeg.tz) + (wz - pz) * bestSeg.tx;
            const rutL = Math.exp(-Math.pow((signedLat + 0.72) / 0.25, 2));
            const rutR = Math.exp(-Math.pow((signedLat - 0.72) / 0.25, 2));
            gradeTargetY -= Math.max(rutL, rutR) * 0.045;
          }

          if (bestRatio < 1.55) {
            const rf = 1.0 - smoothstep(0.72, 1.48, bestRatio);
            const tierWeight =
              bestSeg.roadTier === ROAD_TIERS.IMPERIAL_HIGHWAY ? 1.0 :
              bestSeg.roadTier === ROAD_TIERS.WAGON_ROAD ? 0.78 :
              bestSeg.roadTier === ROAD_TIERS.COUNTRY_LANE ? 0.58 : 0.42;
            roadFactor = rf * tierWeight;
            roadStyle = bestSeg.style;
            roadTier = bestSeg.roadTier;
          }

          if (bestSeg.isBridgeSpan && bestRatio <= 1.12 && outerGradeW > 0.5) {
            bridgeY = bestSeg.bridgeDeckY;
            bridgeType = bestSeg.bridgeType || 'ancient_stone_bridge';
            roadFactor = Math.max(roadFactor, 0.94);
            roadStyle = 'ancient_stone_bridge';
            roadTier = bestSeg.roadTier;
          } else if (outerGradeW > 0.02) {
            const shoulderSpan = bestSeg.roadTier === ROAD_TIERS.WILD_FOOTPATH ? 1.55 : 2.10;
            const shoulderFlatten = roadbedWeight(bestSeg, segT, bestRatio, shoulderSpan, outerGradeW);
            const flattenStrength = bestSeg.roadTier === ROAD_TIERS.WILD_FOOTPATH ? 0.62 : 0.88;
            height = lerp(height, gradeTargetY, shoulderFlatten * flattenStrength);
            cliffiness *= (1.0 - shoulderFlatten * 0.78);
            if (isWater && !isOcean && bestRatio < 1.18 && height >= waterY + 0.12) {
              isWater = false;
              isRiver = false;
              isLake = false;
            }
          }
        }
      }

      // 4. Wilderness Campsites
      if ((fMask & 2) !== 0) {
        for (let i = 0; i < cell.wildSites.length; i++) {
          const site = cell.wildSites[i];
          const dx = wx - site.x;
          const dz = wz - site.z;
          const dSq = dx * dx + dz * dz;
          if (dSq < site.blendRadius * site.blendRadius) {
            const d = Math.sqrt(dSq);
            const wb = 1.0 - smoothstep(site.radius * 0.7, site.blendRadius, d);
            height = lerp(height, site.baseY, wb);
            if (d < 4.5) roadFactor = Math.max(roadFactor, 0.58 * wb);
            if (d < site.radius) {
              suppressTrees = true;
              zoneTag = site.kind;
            }
          }
        }
      }

      // 5. Core Diorama Quest Anchors ((0,0) Mill Gorge + 5 Secondary Quest Sites)
      if ((fMask & 1) !== 0) {
        for (let i = 0; i < cell.anchors.length; i++) {
          const a = cell.anchors[i];
          const dx = wx - a.x;
          const dz = wz - a.z;
          const dSq = dx * dx + dz * dz;
          if (dSq > a.blendRadius * a.blendRadius) continue;
          const d = Math.sqrt(dSq);

          if (a.id === 'anchor_mill_gorge') {
            const mg = this._evalMillGorge(wx, wz, height);
            const w = 1.0 - smoothstep(a.radius * 0.65, a.blendRadius, d);
            height = mg.height;
            cliffiness = Math.max(cliffiness * (1 - w), mg.cliffBoost);
            if (mg.hasBridge) {
              bridgeY = mg.bridgeYNum;
              bridgeType = mg.bridgeTypeStr;
            }
            if (mg.isWater || mg.isWaterfall) {
              waterY = mg.waterY;
              isWater = mg.isWater;
              isRiver = mg.isWater;
              isWaterfall = mg.isWaterfall;
              macroZoneCode = 8;
            } else if (w > 0.5 && height >= WATER_LEVEL_Y + 0.1) {
              isWater = false;
              isOcean = false;
            }
            riverFactor = Math.max(riverFactor, mg.riverFactor);
            roadFactor = Math.max(roadFactor, mg.roadBoost);
            if (w > anchorBlend) {
              anchorBlend = w;
              anchorId = a.id;
              biome = a.biome;
              zoneTag = mg.zoneTagStr || zoneTag;
            }
            if (mg.suppressTrees) suppressTrees = true;
          } else {
            const w = 1.0 - smoothstep(a.radius * 0.72, a.blendRadius, d);
            const ev = this._evalSecondaryAnchor(a, wx, wz);
            height = lerp(height, ev.height, w);
            if (ev.bridgeY !== null && w > 0.5) {
              bridgeY = ev.bridgeY;
              bridgeType = ev.bridgeType;
            }
            roadFactor = lerp(roadFactor, ev.roadBoost, w);
            if (w > anchorBlend) {
              anchorBlend = w;
              anchorId = a.id;
              biome = a.biome;
              zoneTag = ev.zoneTag;
            }
            if (d < a.radius * 0.85) suppressTrees = true;
            if ((a.id === 'anchor_sunken_abbey' || a.id === 'anchor_goblin_watch') && height < WATER_LEVEL_Y - 0.05) {
              isWater = true;
              waterY = WATER_LEVEL_Y;
            } else if (w > 0.65 && height >= WATER_LEVEL_Y + 0.15) {
              isWater = false;
            }
          }
        }
      }

      // 6. Precision Leveling Pads (Homestead (-24.5,14.5), Guild (26,25), Gates, Royal Capitals & Towns)
      if ((fMask & 32) !== 0 && this._levelingPadsEnabled) {
        const pe = this._evalLevelingPadsAt(
          wx,
          wz,
          cell.levelingPads,
          height,
          cliffiness,
          roadFactor,
          isWater,
          isWaterfall,
          waterY
        );
        if (pe.applied) {
          height = pe.height;
          cliffiness = pe.cliffiness;
          roadFactor = pe.roadFactor;
          if (pe.clearRoadStyle) {
            roadStyle = null;
            roadTier = null;
          }
          isWater = pe.isWater;
          if (!isWater) {
            isOcean = false;
            isLake = false;
            isRiver = false;
          }
          isWaterfall = pe.isWaterfall;
          if (pe.suppressTrees) suppressTrees = true;
          if (pe.zoneTag) zoneTag = pe.zoneTag;
          if (pe.isFertileHomestead) landformCode = 3;
        }
      }
    }

    if (isOcean && height < SEA_LEVEL_Y - 0.04) {
      isWater = true;
      waterY = SEA_LEVEL_Y;
      macroZoneCode = 6;
    }

    if (!biome) {
      biome = this._classifyNaturalBiome(wx, wz, height, moisture, riverFactor, distFromMillSq > 1024.0 ? beltShift : null, macroZoneCode);
    }

    if (!suppressTrees && this._grandArenasEnabled && distFromMillSq > 62500.0) {
      const hitArena = this._findContainingGrandArenaFloor(wx, wz);
      if (hitArena !== null) {
        suppressTrees = true;
        if (!zoneTag) zoneTag = hitArena.id;
      }
    }

    const snowCover = (macroZoneCode === 5 || isLava || isWater)
      ? 0.0
      : smoothstep(PERMANENT_SNOWLINE_Y - 2.5, PERMANENT_SNOWLINE_Y + 1.5, height);

    let treeDensity = 0;
    if (!isWater && !isLava && !isWaterfall && !suppressTrees && bridgeY === null && roadFactor < 0.25 && cliffiness < 0.72 && snowCover < 0.85) {
      let canopyMod = treeCanopyMod;
      if (canopyMod < 0) {
        const forestPatch = 0.5 + 0.5 * this.moistureNoise.noise2D(wx * 0.022 + 7.7, wz * 0.022 - 4.3);
        const gladeSignal = this.biomeBeltNoise.noise2D(wx * 0.031 - 14.2, wz * 0.031 + 19.8);
        const gladeOpen = gladeSignal > 0.56 ? (1.0 - smoothstep(0.56, 0.76, gladeSignal)) : 1.0;
        canopyMod = forestPatch * gladeOpen;
      }
      const baseDensity =
        macroZoneCode === 5 ? 0.02 :
        macroZoneCode === 0 ? 0.22 :
        biome === BIOMES.AUTUMN_OAK_WOOD ? 0.82 :
        biome === BIOMES.ALPINE_PINE_RIDGE ? 0.68 :
        biome === BIOMES.RIVER_GORGE ? 0.48 : 0.38;
      treeDensity = clamp(baseDensity * canopyMod * (1.0 - roadFactor * 3.0) * (1.0 - snowCover * 0.85), 0, 1);
    }

    const walkableY = bridgeY !== null ? bridgeY : (isLava ? lavaElevation : (isWater ? waterY : height));
    const finalLfCode =
      zoneTag === 'homestead_meadow_terrace'
        ? 3
        : anchorId === 'anchor_mill_gorge' && anchorBlend > 0.5
          ? 8
          : isSandbarShoal
            ? 7
            : landformCode;
    const landform = LANDFORM_CODE_TO_ID[finalLfCode] || LANDFORMS.ROLLING_HIGHLAND;
    const macroZone = MACRO_ZONE_CODE_TO_ID[macroZoneCode] || MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS;
    const waterType = isLava ? 'lava' : isWaterfall ? 'waterfall' : isOcean ? 'ocean' : isLake ? 'lake' : isRiver ? 'river' : isWater ? 'marsh' : 'none';

    let targetWay = way0;
    if (this._cKeyX[way0] !== 0x7fffffff) {
      if (this._cKeyX[way1] === 0x7fffffff) {
        targetWay = way1;
      } else {
        const clk = this._cWayClock[setIdx];
        targetWay = way0 + clk;
        this._cWayClock[setIdx] = clk ^ 1;
      }
    }
    this._cKeyX[targetWay] = qx;
    this._cKeyZ[targetWay] = qz;

    let sample = this._cObjs[targetWay];
    if (sample === null) {
      sample = {
        wx,
        wz,
        height,
        walkableY,
        bridgeY,
        bridgeType,
        waterY,
        isWater,
        isOcean,
        isLake,
        isRiver,
        isWaterfall,
        isLava,
        lavaElevation: isLava ? lavaElevation : null,
        waterType,
        riverFactor,
        roadFactor,
        roadStyle,
        roadTier,
        biome,
        macroZone,
        coastalSubCode,
        snowCover,
        landform,
        cliffiness,
        moisture,
        treeDensity,
        anchorId,
        anchorBlend,
        zoneTag,
      };
      if (this._cObjsAllocated >= MAX_MACRO_SAMPLE_OBJECTS_CAP) {
        this.clearMacroCache(false, true);
        this._cKeyX[targetWay] = qx;
        this._cKeyZ[targetWay] = qz;
      }
      this._cObjs[targetWay] = sample;
      this._cObjsAllocated++;
      return sample;
    }
    sample.wx = wx;
    sample.wz = wz;
    sample.height = height;
    sample.walkableY = walkableY;
    sample.bridgeY = bridgeY;
    sample.bridgeType = bridgeType;
    sample.waterY = waterY;
    sample.isWater = isWater;
    sample.isOcean = isOcean;
    sample.isLake = isLake;
    sample.isRiver = isRiver;
    sample.isWaterfall = isWaterfall;
    sample.isLava = isLava;
    sample.lavaElevation = isLava ? lavaElevation : null;
    sample.waterType = waterType;
    sample.riverFactor = riverFactor;
    sample.roadFactor = roadFactor;
    sample.roadStyle = roadStyle;
    sample.roadTier = roadTier;
    sample.biome = biome;
    sample.macroZone = macroZone;
    sample.coastalSubCode = coastalSubCode;
    sample.snowCover = snowCover;
    sample.landform = landform;
    sample.cliffiness = cliffiness;
    sample.moisture = moisture;
    sample.treeDensity = treeDensity;
    sample.anchorId = anchorId;
    sample.anchorBlend = anchorBlend;
    sample.zoneTag = zoneTag;

    return sample;
  }

  sampleMacroSurfaceInto(rawWx, rawWz, out, heightOnly = false) {
    const wx = +rawWx + 0.0;
    const wz = +rawWz + 0.0;
    const distFromMillSq = wx * wx + wz * wz;
    const cx = Math.floor(wx / CHUNK_SIZE_M);
    const cz = Math.floor(wz / CHUNK_SIZE_M);
    const cellIdx = this._chunkArrayIdx(cx, cz);
    const cell = cellIdx >= 0 ? this._chunkIndex[cellIdx] : EMPTY_CHUNK_CELL;

    let height = 6.0;
    let cliffiness = 0.0;
    let moisture = 0.5;
    let beltShift = 0.0;
    let macroZoneCode = 0;
    let isOcean = false;

    const vdx = wx - this._volcano.cx;
    const vdz = wz - this._volcano.cz;
    const inVolcanoDetail = (vdx * vdx + vdz * vdz) < (this._volcano.wastelandRadiusM + 40.0) * (this._volcano.wastelandRadiusM + 40.0);

    if (distFromMillSq <= 1024.0) {
      if (!heightOnly) {
        moisture = 0.5 + 0.5 * this.moistureNoise.fbm2D(wx * 0.008 - 11.2, wz * 0.008 + 31.4, 2);
      }
    } else if (!inVolcanoDetail && wx >= -COARSE_BOUND_M && wx <= COARSE_BOUND_M && wz >= -COARSE_BOUND_M && wz <= COARSE_BOUND_M) {
      const fx = (wx - COARSE_MIN_M) * COARSE_INV_STEP;
      const fz = (wz - COARSE_MIN_M) * COARSE_INV_STEP;
      const ix = clamp(fx | 0, 0, COARSE_DIM - 2);
      const iz = clamp(fz | 0, 0, COARSE_DIM - 2);
      const tx = fx - ix;
      const tz = fz - iz;

      const i00 = this._ensureCoarseVertex(ix, iz);
      const i10 = tx > 0 ? this._ensureCoarseVertex(ix + 1, iz) : i00;
      const i01 = tz > 0 ? this._ensureCoarseVertex(ix, iz + 1) : i00;
      const i11 = (tx > 0 && tz > 0) ? this._ensureCoarseVertex(ix + 1, iz + 1) : (tx > 0 ? i10 : i01);

      height = lerp(
        this._coarseH[i00] + (this._coarseH[i10] - this._coarseH[i00]) * tx,
        this._coarseH[i01] + (this._coarseH[i11] - this._coarseH[i01]) * tx,
        tz
      );
      cliffiness = lerp(
        this._coarseC[i00] + (this._coarseC[i10] - this._coarseC[i00]) * tx,
        this._coarseC[i01] + (this._coarseC[i11] - this._coarseC[i01]) * tx,
        tz
      );
      const nearCorner = tx < 0.5 ? (tz < 0.5 ? i00 : i01) : (tz < 0.5 ? i10 : i11);
      macroZoneCode = this._coarseMZ[nearCorner];
      if (macroZoneCode === 6 && height < SEA_LEVEL_Y - 0.04) isOcean = true;
      if (!heightOnly) {
        moisture = lerp(
          this._coarseM[i00] + (this._coarseM[i10] - this._coarseM[i00]) * tx,
          this._coarseM[i01] + (this._coarseM[i11] - this._coarseM[i01]) * tx,
          tz
        );
        beltShift = lerp(
          this._coarseB[i00] + (this._coarseB[i10] - this._coarseB[i00]) * tx,
          this._coarseB[i01] + (this._coarseB[i11] - this._coarseB[i01]) * tx,
          tz
        );
      }
    } else {
      this._evalSeedNaturalTerrain(wx, wz, SCRATCH_NAT_EVAL);
      height = SCRATCH_NAT_EVAL.height;
      cliffiness = SCRATCH_NAT_EVAL.cliffiness;
      macroZoneCode = SCRATCH_NAT_EVAL.macroZoneCode;
      isOcean = SCRATCH_NAT_EVAL.isOcean;
      if (!heightOnly) {
        moisture = this._evalNaturalMoisture(wx, wz);
        beltShift = this._evalNaturalBeltShift(wx, wz);
      }
    }

    out.height = height;
    out.waterY = isOcean ? SEA_LEVEL_Y : WATER_LEVEL_Y;
    out.isWater = isOcean;
    out.roadFactor = 0.0;
    out.riverFactor = 0.0;
    out.cliffiness = cliffiness;
    out.moisture = moisture;
    out.biome = '';

    if (cell.featureMask !== 0) {
      this._applyMacroFeaturesSurfaceInto(wx, wz, distFromMillSq, cell, isOcean, out);
    }

    if (!heightOnly && !out.biome) {
      out.biome = this._classifyNaturalBiome(
        wx,
        wz,
        out.height,
        out.moisture,
        out.riverFactor,
        distFromMillSq > 1024.0 ? beltShift : null,
        macroZoneCode
      );
    }
    return out;
  }

  _applySurfaceLakes(wx, wz, lakes, out) {
    for (let i = 0; i < lakes.length; i++) {
      const lk = lakes[i];
      const dx = wx - lk.x;
      const dz = wz - lk.z;
      const ex = (dx * lk.cosA + dz * lk.sinA) * lk.invRx;
      const ez = (-dx * lk.sinA + dz * lk.cosA) * lk.invRz;
      const eDistSq = ex * ex + ez * ez;
      if (eDistSq < 2.25) {
        const ang = Math.atan2(ez, ex);
        const coveWarp = 1.0 + 0.065 * Math.sin(ang * 3.0 + lk.covePhase) + 0.035 * Math.cos(ang * 5.0 - lk.covePhase);
        const eDist = Math.sqrt(eDistSq) / coveWarp;
        if (eDist < 1.44) {
          const basinT = 1.0 - smoothstep(0.66, 1.42, eDist);
          let targetBedY = lk.waterY - (lk.bedDepthM || 2.8);
          if (lk.shoalIsland && eDist < 0.28) {
            targetBedY = lerp(lk.waterY + 0.42, targetBedY, smoothstep(0.10, 0.28, eDist));
          }
          out.height = lerp(out.height, targetBedY, basinT);
          if (basinT * 0.9 > out.riverFactor) out.riverFactor = basinT * 0.9;
          if (eDist < 1.05 && out.height < lk.waterY - 0.05) {
            out.waterY = lk.waterY;
            out.isWater = true;
          }
        }
      }
    }
  }

  _applySurfaceRivers(wx, wz, distFromMillSq, rivers, out) {
    let minRiverDistSq = Infinity;
    let bestSeg = null;
    for (let i = 0; i < rivers.length; i++) {
      const seg = rivers[i];
      if (wx < seg.minX || wx > seg.maxX || wz < seg.minZ || wz > seg.maxZ) continue;
      const dSq = distSqToRiverSeg(wx, wz, seg);
      if (dSq < minRiverDistSq) {
        minRiverDistSq = dSq;
        bestSeg = seg;
      }
    }
    if (bestSeg === null) return;
    const bestHalfW = bestSeg.halfWidth;
    const maxReach = bestHalfW * 3.5 + 14.0;
    if (minRiverDistSq >= maxReach * maxReach) return;

    const minRiverDist = Math.sqrt(minRiverDistSq);
    const tProj = projectToSegT(wx, wz, bestSeg);
    const localWaterY = lerp(bestSeg.waterYA, bestSeg.waterYB, tProj);
    const gorgeInfluence = smoothstep(36.0, 54.0, Math.sqrt(distFromMillSq));
    const rf = (1.0 - smoothstep(bestHalfW * 0.5, bestHalfW + 12.5, minRiverDist)) * gorgeInfluence;
    if (rf > out.riverFactor) out.riverFactor = rf;

    const bedEv = this._evalRiverBedAndSandbar(wx, wz, minRiverDist, bestHalfW, localWaterY, bestSeg.hasSandbar, gorgeInfluence, out.height);
    out.height = bedEv.height;
    if (out.height < localWaterY - 0.06 && minRiverDist < bestHalfW + 1.2) {
      out.waterY = localWaterY;
      out.isWater = true;
    }
  }

  _applySurfaceRoads(wx, wz, distFromMillSq, roads, isOcean, out) {
    let bestSeg = null;
    let bestScore = Infinity;
    let bestRatio = Infinity;
    for (let i = 0; i < roads.length; i++) {
      const seg = roads[i];
      if (wx < seg.minX || wx > seg.maxX || wz < seg.minZ || wz > seg.maxZ) continue;
      const ratioSq = distSqToRoadSeg(wx, wz, seg) * seg.invHalfWidthSq;
      if (ratioSq >= 4.84) continue;
      const ratio = Math.sqrt(ratioSq);
      const score = ratio <= 1.05 ? (ratio - seg.tierPriority * 0.35) : ratio;
      if (score < bestScore) {
        bestScore = score;
        bestRatio = ratio;
        bestSeg = seg;
      }
    }
    if (bestSeg === null) return;

    const segT = projectToSegT(wx, wz, bestSeg);
    const gradeTargetY = lerp(bestSeg.elevA, bestSeg.elevB, segT);
    const outerGradeW = smoothstep(32.0, 48.0, Math.sqrt(distFromMillSq));
    if (bestRatio < 1.55) {
      const rf = 1.0 - smoothstep(0.72, 1.48, bestRatio);
      const tierWeight =
        bestSeg.roadTier === ROAD_TIERS.IMPERIAL_HIGHWAY ? 1.0 :
        bestSeg.roadTier === ROAD_TIERS.WAGON_ROAD ? 0.78 :
        bestSeg.roadTier === ROAD_TIERS.COUNTRY_LANE ? 0.58 : 0.42;
      out.roadFactor = rf * tierWeight;
    }
    if (bestSeg.isBridgeSpan && bestRatio <= 1.12 && outerGradeW > 0.5) {
      out.roadFactor = Math.max(out.roadFactor, 0.94);
    } else if (outerGradeW > 0.02) {
      const shoulderSpan = bestSeg.roadTier === ROAD_TIERS.WILD_FOOTPATH ? 1.55 : 2.10;
      const shoulderFlatten = roadbedWeight(bestSeg, segT, bestRatio, shoulderSpan, outerGradeW);
      const flattenStrength = bestSeg.roadTier === ROAD_TIERS.WILD_FOOTPATH ? 0.62 : 0.88;
      out.height = lerp(out.height, gradeTargetY, shoulderFlatten * flattenStrength);
      out.cliffiness *= (1.0 - shoulderFlatten * 0.78);
      if (out.isWater && !isOcean && bestRatio < 1.18 && out.height >= out.waterY + 0.12) out.isWater = false;
    }
  }

  _applySurfaceAnchors(wx, wz, anchors, out) {
    let anchorBlend = 0.0;
    let isAbyss = false;
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i];
      const dx = wx - a.x;
      const dz = wz - a.z;
      const dSq = dx * dx + dz * dz;
      if (dSq > a.blendRadius * a.blendRadius) continue;
      const d = Math.sqrt(dSq);
      if (a.id === 'anchor_mill_gorge') {
        const mg = this._evalMillGorge(wx, wz, out.height);
        const w = 1.0 - smoothstep(a.radius * 0.65, a.blendRadius, d);
        out.height = mg.height;
        out.cliffiness = Math.max(out.cliffiness * (1 - w), mg.cliffBoost);
        if (mg.isWater || mg.isWaterfall) {
          out.waterY = mg.waterY;
          out.isWater = mg.isWater;
        } else if (w > 0.5 && out.height >= WATER_LEVEL_Y + 0.1) {
          out.isWater = false;
        }
        out.riverFactor = Math.max(out.riverFactor, mg.riverFactor);
        out.roadFactor = Math.max(out.roadFactor, mg.roadBoost);
        if (w > anchorBlend) {
          anchorBlend = w;
          out.biome = a.biome;
        }
      } else {
        const w = 1.0 - smoothstep(a.radius * 0.72, a.blendRadius, d);
        const ev = this._evalSecondaryAnchor(a, wx, wz);
        out.height = lerp(out.height, ev.height, w);
        out.roadFactor = lerp(out.roadFactor, ev.roadBoost, w);
        if (w > anchorBlend) {
          anchorBlend = w;
          out.biome = a.biome;
          isAbyss = a.id === 'anchor_abyss_cathedral';
        }
        if ((a.id === 'anchor_sunken_abbey' || a.id === 'anchor_goblin_watch') && out.height < WATER_LEVEL_Y - 0.05) {
          out.isWater = true;
          out.waterY = WATER_LEVEL_Y;
        } else if (w > 0.65 && out.height >= WATER_LEVEL_Y + 0.15) {
          out.isWater = false;
        }
      }
    }
    return isAbyss;
  }

  _applyMacroFeaturesSurfaceInto(wx, wz, distFromMillSq, cell, isOcean, out) {
    const fMask = cell.featureMask;
    if ((fMask & 4) !== 0 && distFromMillSq > 1600.0 && !isOcean) {
      this._applySurfaceLakes(wx, wz, cell.lakes, out);
    }
    if ((fMask & 16) !== 0 && distFromMillSq > 1296.0 && !isOcean && !out.isWater) {
      this._applySurfaceRivers(wx, wz, distFromMillSq, cell.rivers, out);
    }
    if ((fMask & 8) !== 0) {
      this._applySurfaceRoads(wx, wz, distFromMillSq, cell.roads, isOcean, out);
    }
    if ((fMask & 2) !== 0) {
      for (let i = 0; i < cell.wildSites.length; i++) {
        const site = cell.wildSites[i];
        const dx = wx - site.x;
        const dz = wz - site.z;
        const dSq = dx * dx + dz * dz;
        if (dSq < site.blendRadius * site.blendRadius) {
          const d = Math.sqrt(dSq);
          const wb = 1.0 - smoothstep(site.radius * 0.7, site.blendRadius, d);
          out.height = lerp(out.height, site.baseY, wb);
          if (d < 4.5) out.roadFactor = Math.max(out.roadFactor, 0.58 * wb);
        }
      }
    }
    if ((fMask & 1) !== 0) {
      this._applySurfaceAnchors(wx, wz, cell.anchors, out);
    }
    if ((fMask & 32) !== 0 && this._levelingPadsEnabled) {
      const pe = this._evalLevelingPadsAt(wx, wz, cell.levelingPads, out.height, out.cliffiness, out.roadFactor, out.isWater, false, out.waterY);
      if (pe.applied) {
        out.height = pe.height;
        out.cliffiness = pe.cliffiness;
        out.roadFactor = pe.roadFactor;
        out.isWater = pe.isWater;
      }
    }
  }

  /* ==========================================================================
   * 3I. Public Continent Geomorphology, Settlement, Hostile & Road Queries
   * ======================================================================== */

  /**
   * Returns the physical ground/seabed surface elevation Y (in meters, -12m .. +76m) at (x, z).
   */
  getSurfaceElevation(x, z) {
    return this.sampleMacro(+x || 0, +z || 0).height;
  }

  queryGroundHeight(x, z) {
    return this.sampleMacro(+x || 0, +z || 0).walkableY;
  }

  getHeightAt(wx, wz) {
    return this.sampleMacro(wx, wz).height;
  }

  getWalkableHeightAt(wx, wz) {
    return this.sampleMacro(wx, wz).walkableY;
  }

  /**
   * Returns one of the 9 canonical Macro Geomorphology Zone IDs at (x, z):
   * 'snow_mountain' | 'active_volcano' | 'high_plateau' | 'alluvial_plain' |
   * 'rolling_hills' | 'alpine_mountain' | 'ocean_coast' | 'inland_lake' | 'river_network'
   */
  getMacroBiomeAt(x, z) {
    return this.sampleMacro(+x || 0, +z || 0).macroZone;
  }

  /**
   * Returns full causal geomorphological, hydrological, lithological & atmospheric detail at (x, z).
   */
  getMacroLandformDetailAt(x, z) {
    const wx = +x || 0;
    const wz = +z || 0;
    const s = this.sampleMacro(wx, wz);

    // Central-difference geometric slope |grad H| over 1.5m step
    const eps = 1.5;
    const hx1 = this.sampleMacro(wx + eps, wz).height;
    const hx0 = this.sampleMacro(wx - eps, wz).height;
    const hz1 = this.sampleMacro(wx, wz + eps).height;
    const hz0 = this.sampleMacro(wx, wz - eps).height;
    const dHx = (hx1 - hx0) / (2.0 * eps);
    const dHz = (hz1 - hz0) / (2.0 * eps);
    const slope = Math.hypot(dHx, dHz);

    const coastalSubMap = ['inland', 'coastal_beach', 'sea_cliff', 'coastal_shoal_reef', 'deep_ocean'];
    const coastalSubType = coastalSubMap[s.coastalSubCode || 0] || 'inland';

    let lithology = 'pastoral_marl';
    let subLandform = 'rolling_oak_hills';
    switch (s.macroZone) {
      case MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN:
        lithology = slope > 0.65 ? 'glaciated_gneiss_arete' : 'alpine_talus_scree';
        subLandform = s.height >= PERMANENT_SNOWLINE_Y ? 'permanent_snowpeak_arete' : 'alpine_scree_slope';
        break;
      case MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO:
        lithology = s.isLava ? 'molten_magma_basalt' : 'columnar_basalt_and_obsidian';
        subLandform = s.isLava
          ? (Math.hypot(wx - this._volcano.cx, wz - this._volcano.cz) <= this._volcano.calderaRadiusM ? 'caldera_lava_lake' : 'lava_river_channel')
          : 'scorched_columnar_basalt_cone';
        break;
      case MACRO_GEOMORPHOLOGY_ZONES.HIGH_PLATEAU:
        lithology = s.cliffiness > 0.65 ? 'fault_scarp_dolomite' : 'highland_steppe_loess';
        subLandform = s.cliffiness > 0.65 ? 'stepped_plateau_escarpment' : 'high_plateau_meadow';
        break;
      case MACRO_GEOMORPHOLOGY_ZONES.ALLUVIAL_PLAIN:
        lithology = 'fertile_alluvial_loam';
        subLandform = 'golden_wheat_alluvial_plain';
        break;
      case MACRO_GEOMORPHOLOGY_ZONES.ROLLING_HILLS:
        lithology = 'limestone_marl_loam';
        subLandform = 'rolling_pastoral_oak_hills';
        break;
      case MACRO_GEOMORPHOLOGY_ZONES.ALPINE_MOUNTAIN:
        lithology = 'ore_veined_granite';
        subLandform = slope < 0.25 ? 'mountain_saddle_pass' : 'granite_ore_massif';
        break;
      case MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST:
        lithology = coastalSubType === 'sea_cliff' ? 'wave_cut_marine_cliff' : coastalSubType === 'coastal_beach' ? 'golden_quartz_beach_sand' : 'pelagic_seabed_basalt';
        subLandform = coastalSubType === 'inland' ? 'coastal_beach' : coastalSubType;
        break;
      case MACRO_GEOMORPHOLOGY_ZONES.INLAND_LAKE:
        lithology = 'lacustrine_silt_and_pebble';
        subLandform = s.waterY >= 20.0 ? 'alpine_glacial_lake' : 'mirror_inland_lake';
        break;
      case MACRO_GEOMORPHOLOGY_ZONES.RIVER_NETWORK:
        lithology = 'fluvial_cobble_and_gravel';
        subLandform = s.isWaterfall ? 'escarpment_plunge_waterfall' : 'incised_river_channel';
        break;
      default:
        break;
    }

    const temperature = s.macroZone === MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO
      ? clamp(0.84 + (s.isLava ? 0.16 : 0.0), 0.75, 1.0)
      : clamp(0.68 + (wz / 1400.0) * 0.22 - Math.max(0, s.height - 5.0) * 0.015, 0.02, 0.96);

    const hostile = this.getHostileAtmosphereInfluenceAt(wx, wz);

    return {
      x: wx,
      z: wz,
      macroZone: s.macroZone,
      macroBiome: s.macroZone,
      legacyBiome: s.biome,
      subLandform,
      landform: s.landform,
      elevation: s.height,
      height: s.height,
      walkableY: s.walkableY,
      slope: +slope.toFixed(4),
      slopeAngleRad: +Math.atan(slope).toFixed(4),
      cliffiness: s.cliffiness,
      moisture: s.moisture,
      temperature: +temperature.toFixed(4),
      snowCover: s.snowCover,
      isPermanentSnow: s.height >= PERMANENT_SNOWLINE_Y && s.macroZone !== MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO,
      snowlineElevation: PERMANENT_SNOWLINE_Y,
      lithology,
      waterType: s.waterType,
      isWater: s.isWater,
      isOcean: s.isOcean,
      isLake: s.isLake,
      isRiver: s.isRiver,
      isWaterfall: s.isWaterfall,
      isLava: s.isLava,
      waterLevel: s.isWater ? s.waterY : null,
      seaLevel: SEA_LEVEL_Y,
      lavaElevation: s.lavaElevation,
      waterDepth: s.isWater ? Math.max(0, +(s.waterY - s.height).toFixed(3)) : 0,
      lavaDepth: s.isLava && s.lavaElevation !== null ? Math.max(0, +(s.lavaElevation - s.height).toFixed(3)) : 0,
      coastalSubType,
      riverFactor: s.riverFactor,
      roadFactor: s.roadFactor,
      hostileInfluence: hostile.influence,
      hostileFactionId: hostile.factionId,
      hydrologyMicroLandform: this.queryHydrologyAndMicroLandformAt(wx, wz).microLandform,
      hydrologyDetail: this.queryHydrologyAndMicroLandformAt(wx, wz),
    };
  }

  /**
   * Precomputes O(1) spatial landmarks for V17 Hydrology & Micro-Geomorphology:
   * - Upstream alpine cascade & plunge waterfall terraces
   * - Midstream meander cobble shoals & silty alluvial floodplains
   * - River-mouth braided estuary sandbar deltas
   * - Wave-cut coastal sea-stack reef bays
   * - Alpine snowline glacial cirques & windswept cols
   * Zero mutation to any terrain elevation, road, neutral enclave, or settlement!
   */
  _buildHydrologyAndMicroLandformIndex() {
    const tc = this._tectonics;
    const waterfallZones = [
      // Starter (0, 0) Mill Gorge dual plunge waterfall terrace
      { id: 'wf_mill_gorge_headwall', x: 0.0, z: -18.0, radiusM: 36.0, dropM: 7.2, waterY: 5.6 },
    ];

    for (let i = 0; i < this.riverSegments.length; i++) {
      const seg = this.riverSegments[i];
      const segLen = Math.max(0.5, Math.hypot(seg.vx, seg.vz));
      const dropM = Math.max(0, (seg.waterYA ?? seg.waterY) - (seg.waterYB ?? seg.waterY));
      const grad = dropM / segLen;
      if (seg.isPlungeWaterfall || grad >= 0.11 || (seg.waterY >= 14.5 && grad >= 0.055)) {
        const mx = 0.5 * (seg.ax + seg.bx);
        const mz = 0.5 * (seg.az + seg.bz);
        let merged = false;
        for (let j = 0; j < waterfallZones.length; j++) {
          const wz0 = waterfallZones[j];
          if (Math.hypot(mx - wz0.x, mz - wz0.z) < 42.0) {
            wz0.dropM = Math.max(wz0.dropM, dropM);
            wz0.radiusM = Math.max(wz0.radiusM, seg.halfWidth * 3.6 + 18.0);
            merged = true;
            break;
          }
        }
        if (!merged) {
          waterfallZones.push({
            id: `wf_${seg.riverId}_${seg.seqIndex}`,
            x: Number(mx.toFixed(2)),
            z: Number(mz.toFixed(2)),
            radiusM: Number((seg.halfWidth * 3.6 + 20.0).toFixed(2)),
            dropM: Number(Math.max(1.2, dropM).toFixed(2)),
            waterY: Number(seg.waterY.toFixed(2)),
          });
        }
      }
    }
    this._waterfallTerraceZones = waterfallZones;

    // 2. River-mouth braided estuary sandbar deltas (Main Dawn River mouth + SW Fjord mouth)
    const estuaryCoastZ = tc.southCoastBaseZ - 35.0;
    const swMouthZ = tc.southCoastBaseZ + 20.0;
    this._estuaryDeltaZones = [
      {
        id: 'delta_seagull_dawn_estuary',
        nameZh: '晨辉大河入海沙洲三角洲',
        x: Number(tc.estuaryBayX.toFixed(2)),
        z: Number(estuaryCoastZ.toFixed(2)),
        rxM: 145.0,
        rzM: 125.0,
        flowAzimuthRad: 0.08,
      },
      {
        id: 'delta_southwest_fjord_mouth',
        nameZh: '西南峡湾砾沙河口三角洲',
        x: -488.0,
        z: Number(swMouthZ.toFixed(2)),
        rxM: 96.0,
        rzM: 88.0,
        flowAzimuthRad: 0.34,
      },
    ];

    // 3. Coastal sea-stack reef bays along wave-cut rocky headlands
    const seaStackBays = [];
    for (let sx = -1180; sx <= 1180; sx += 110) {
      const probeZ = tc.southCoastBaseZ + 10.0;
      const cg = this._evalCoastlineGeometry(sx, probeZ);
      const trueShoreZ = probeZ - cg.dCoast;
      if (trueShoreZ < -1320 || trueShoreZ > 1320) continue;
      const cgAtShore = this._evalCoastlineGeometry(sx, trueShoreZ);
      if (cgAtShore.cliffMask >= 0.44) {
        seaStackBays.push({
          id: `seastack_headland_${seaStackBays.length + 1}`,
          x: Number(sx.toFixed(1)),
          z: Number((trueShoreZ + 12.0).toFixed(1)),
          radiusM: 84.0,
          cliffMask: Number(cgAtShore.cliffMask.toFixed(3)),
        });
      }
    }
    this._coastalSeaStackBays = seaStackBays;

    // 4. Alpine snowline glacial cirques & mountain saddle cols
    const cirqueZones = [];
    const frostTarn = this.lakes.find((l) => l.id === 'lake_frostspine_glacial_tarn') || this.lakes[0];
    if (frostTarn) {
      cirqueZones.push({
        id: 'cirque_frostspine_tarn_headwall',
        x: frostTarn.x,
        z: frostTarn.z - 24.0,
        radiusM: Math.max(frostTarn.rx, frostTarn.rz) * 1.65 + 32.0,
        kind: 'glacial_cirque_basin',
      });
    }
    for (let i = 0; i < this.roads.length; i++) {
      const rd = this.roads[i];
      const pts = rd.points || rd.controlPoints || [];
      for (let k = 1; k < pts.length - 1; k += 3) {
        const pt = pts[k];
        if (!pt || pt.z > -320) continue;
        const sm = this.sampleMacro(pt.x, pt.z);
        if (!sm.isWater && !sm.isLava && sm.height >= PERMANENT_SNOWLINE_Y - 3.5 && sm.cliffiness < 0.46) {
          let nearExisting = false;
          for (let c = 0; c < cirqueZones.length; c++) {
            if (Math.hypot(pt.x - cirqueZones[c].x, pt.z - cirqueZones[c].z) < 135.0) {
              nearExisting = true;
              break;
            }
          }
          if (!nearExisting) {
            cirqueZones.push({
              id: `cirque_alpine_col_${cirqueZones.length + 1}`,
              x: Number(pt.x.toFixed(1)),
              z: Number(pt.z.toFixed(1)),
              radiusM: 78.0,
              kind: 'snowline_glacial_col',
            });
          }
        }
      }
    }
    this._glacialCirqueColZones = cirqueZones;
  }

  /**
   * Fast O(1) Hydrological & Micro-Landform Metadata Query at (x, z).
   * Identifies:
   *   1) upstream_waterfall_terrace (上游高山跌水瀑布阶地)
   *   2) meander_cobble_shoal (中游曲流鹅卵石浅滩与点沙坝)
   *   3) alluvial_floodplain_terrace (中下游曲流河漫滩湿草阶地)
   *   4) estuary_sandbar_delta (入海口辫状沙洲三角洲)
   *   5) coastal_sea_stack_reef_bay (海岸海蚀石柱礁湾)
   *   6) alpine_glacial_cirque_col (高山雪线冰斗与冰蚀垭口)
   * Safe for high-frequency terrain & Distant Horizons LOD coloring (supports zero-alloc `out`).
   */
  queryHydrologyAndMicroLandformAt(x, z, out = null) {
    const wx = +x || 0.0;
    const wz = +z || 0.0;
    const s = this.sampleMacro(wx, wz);
    const target = out || {};

    let microCode = HYDRO_MICRO_CODES.NONE;
    let microLandform = HYDROLOGY_MICRO_LANDFORMS.INLAND_UPLAND;
    let dominantWeight = 0.0;
    let watershedStage = 'upland';
    let riverGradient = 0.0;
    let waterfallSprayWeight = 0.0;
    let cobbleShoalWeight = 0.0;
    let floodplainWeight = 0.0;
    let estuaryDeltaWeight = 0.0;
    let seaStackReefWeight = 0.0;
    let glacialCirqueWeight = 0.0;
    let surfaceTintHex = 0x6a834c;
    let cliffTintHex = 0x6d6a63;
    let substrateRole = 'terrestrial_soil';
    let recommendedFloraTag = 'temperate_mixed';

    // Skip lava channels cleanly
    if (s.isLava) {
      target.x = wx;
      target.z = wz;
      target.microCode = 0;
      target.microLandform = HYDROLOGY_MICRO_LANDFORMS.INLAND_UPLAND;
      target.weight = 0.0;
      target.watershedStage = 'volcanic';
      target.riverGradient = 0.0;
      target.waterfallSprayWeight = 0.0;
      target.cobbleShoalWeight = 0.0;
      target.floodplainWeight = 0.0;
      target.estuaryDeltaWeight = 0.0;
      target.seaStackReefWeight = 0.0;
      target.glacialCirqueWeight = 0.0;
      target.surfaceTintHex = 0x2c2625;
      target.cliffTintHex = 0x241f1e;
      target.substrateRole = 'volcanic_basalt';
      target.recommendedFloraTag = 'charred_deadwood';
      target.height = s.height;
      target.waterY = s.waterY;
      target.isWater = false;
      return target;
    }

    // 1. Upstream Waterfall Plunge Terraces
    const wfZones = this._waterfallTerraceZones || [];
    for (let i = 0; i < wfZones.length; i++) {
      const wf = wfZones[i];
      const dx = wx - wf.x;
      const dz = wz - wf.z;
      const r = wf.radiusM;
      if (dx * dx + dz * dz <= r * r) {
        const d = Math.hypot(dx, dz);
        const w = clamp(1.0 - smoothstep(r * 0.28, r, d), 0.0, 1.0);
        if (w > waterfallSprayWeight) waterfallSprayWeight = w;
      }
    }
    if (s.isWaterfall) {
      waterfallSprayWeight = Math.max(waterfallSprayWeight, 0.96);
    }

    // 2. O(1) Chunk-Indexed River Channel, Meander Cobble Shoal & Alluvial Floodplain Query
    const cx = Math.floor(wx / CHUNK_SIZE_M);
    const cz = Math.floor(wz / CHUNK_SIZE_M);
    const cIdx = this._chunkArrayIdx(cx, cz);
    if (cIdx >= 0) {
      const cell = this._chunkIndex[cIdx];
      if (cell && (cell.featureMask & 16) !== 0) {
        const rivs = cell.rivers;
        let minDist = Infinity;
        let nearSeg = null;
        for (let i = 0; i < rivs.length; i++) {
          const seg = rivs[i];
          if (wx < seg.minX || wx > seg.maxX || wz < seg.minZ || wz > seg.maxZ) continue;
          const dSq = distSqToRiverSeg(wx, wz, seg);
          if (dSq < minDist) {
            minDist = dSq;
            nearSeg = seg;
          }
        }
        if (nearSeg) {
          const distM = Math.sqrt(minDist);
          const hw = nearSeg.halfWidth || 5.5;
          const segLen = Math.max(0.5, Math.hypot(nearSeg.vx, nearSeg.vz));
          riverGradient = Math.max(0.0, ((nearSeg.waterYA ?? nearSeg.waterY) - (nearSeg.waterYB ?? nearSeg.waterY)) / segLen);
          const wY = nearSeg.waterY;
          watershedStage = wY >= 16.5 ? 'headwater_gorge' : wY >= 6.4 ? 'midstream_meander' : 'lower_floodplain';

          if (nearSeg.isPlungeWaterfall || riverGradient >= 0.12) {
            const wfW = clamp(1.0 - smoothstep(hw * 0.8, hw * 3.4, distM), 0.0, 1.0);
            if (wfW > waterfallSprayWeight) waterfallSprayWeight = wfW;
          }

          // Exposed / shallow meander cobble & pebble point-bar shoals
          const relBankY = s.height - wY;
          if (distM <= hw * 1.75 + 4.5 && relBankY >= -0.45 && relBankY <= 0.82 && wY >= SEA_LEVEL_Y + 0.35) {
            const barMod = 0.5 + 0.5 * Math.sin(wx * 0.042 - wz * 0.036 + nearSeg.seqIndex * 0.35);
            const bandW = 1.0 - smoothstep(hw * 0.45, hw * 1.75 + 4.5, distM);
            const elevW = 1.0 - smoothstep(0.28, 0.85, Math.abs(relBankY - 0.18));
            cobbleShoalWeight = clamp(bandW * elevW * (0.65 + 0.35 * barMod), 0.0, 1.0);
          }

          // Broad fertile silty alluvial floodplain terrace (mid-to-lower reaches)
          const fpReach = hw * 3.5 + 14.0;
          if (distM > hw * 0.85 && distM <= fpReach && relBankY > 0.20 && relBankY <= 2.45 && s.cliffiness < 0.36 && wY <= 16.5) {
            floodplainWeight = clamp(
              (1.0 - smoothstep(hw * 1.15, fpReach, distM)) * (1.0 - smoothstep(1.35, 2.45, relBankY)),
              0.0,
              1.0
            );
          }
        }
      }
    }

    // 3. Estuary Braided Sandbar Deltas (where rivers meet the 3.8m Southern/SW Ocean)
    const deltas = this._estuaryDeltaZones || [];
    for (let i = 0; i < deltas.length; i++) {
      const dl = deltas[i];
      const ndx = (wx - dl.x) / dl.rxM;
      const ndz = (wz - dl.z) / dl.rzM;
      const normSq = ndx * ndx + ndz * ndz;
      if (normSq <= 1.15) {
        const radW = 1.0 - smoothstep(0.25, 1.05, Math.sqrt(normSq));
        const elevSpan = Math.abs(s.height - (SEA_LEVEL_Y + 0.25));
        if (elevSpan <= 2.65) {
          const braid = 0.5 + 0.5 * Math.sin((wx * Math.cos(dl.flowAzimuthRad) - wz * Math.sin(dl.flowAzimuthRad)) * 0.075 + wz * 0.025);
          const ew = clamp(radW * (1.0 - smoothstep(1.15, 2.65, elevSpan)) * (0.68 + 0.32 * braid), 0.0, 1.0);
          if (ew > estuaryDeltaWeight) {
            estuaryDeltaWeight = ew;
            watershedStage = 'estuary_delta';
          }
        }
      }
    }

    // 4. Wave-Cut Coastal Sea-Stack Reef Bays
    if (s.macroZone === MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST || s.isOcean || wz > 520 || wx < -820) {
      const cg = this._evalCoastlineGeometry(wx, wz);
      if (Math.abs(cg.dCoast) <= 68.0 && cg.cliffMask >= 0.38) {
        const bandW = 1.0 - smoothstep(16.0, 68.0, Math.abs(cg.dCoast));
        const cliffW = smoothstep(0.36, 0.78, cg.cliffMask);
        const stackWave = 0.5 + 0.5 * this.detailNoise.noise2D(wx * 0.045 + 19.3, wz * 0.045 - 8.1);
        seaStackReefWeight = clamp(bandW * cliffW * (0.62 + 0.38 * stackWave), 0.0, 1.0);
      }
    }

    // 5. Alpine Snowline Glacial Cirques & Mountain Cols
    if (s.height >= PERMANENT_SNOWLINE_Y - 5.5 || s.macroZone === MACRO_GEOMORPHOLOGY_ZONES.SNOW_MOUNTAIN) {
      const cirques = this._glacialCirqueColZones || [];
      let cirqueNearW = 0.0;
      for (let i = 0; i < cirques.length; i++) {
        const cq = cirques[i];
        const dx = wx - cq.x;
        const dz = wz - cq.z;
        if (dx * dx + dz * dz <= cq.radiusM * cq.radiusM) {
          const w = 1.0 - smoothstep(cq.radiusM * 0.32, cq.radiusM, Math.hypot(dx, dz));
          if (w > cirqueNearW) cirqueNearW = w;
        }
      }
      const altW = smoothstep(PERMANENT_SNOWLINE_Y - 5.0, PERMANENT_SNOWLINE_Y + 3.5, s.height);
      const bowlW = s.cliffiness < 0.58 ? 1.0 : 0.55;
      glacialCirqueWeight = clamp(Math.max(cirqueNearW, altW * 0.82) * bowlW, 0.0, 1.0);
    }

    // Priority Winner Selection & Discrete Quantized Palette Assignment
    if (estuaryDeltaWeight >= 0.24 && estuaryDeltaWeight >= seaStackReefWeight) {
      microCode = HYDRO_MICRO_CODES.ESTUARY_SANDBAR_DELTA;
      microLandform = HYDROLOGY_MICRO_LANDFORMS.ESTUARY_SANDBAR_DELTA;
      dominantWeight = estuaryDeltaWeight;
      surfaceTintHex = s.height <= SEA_LEVEL_Y + 0.38 ? 0xb49e72 : 0x768652;
      cliffTintHex = 0x8e7d5c;
      substrateRole = 'deltaic_tidal_sandbar';
      recommendedFloraTag = 'estuary_reed_sedge';
    } else if (seaStackReefWeight >= 0.26) {
      microCode = HYDRO_MICRO_CODES.COASTAL_SEA_STACK_REEF_BAY;
      microLandform = HYDROLOGY_MICRO_LANDFORMS.COASTAL_SEA_STACK_REEF_BAY;
      dominantWeight = seaStackReefWeight;
      surfaceTintHex = s.height <= SEA_LEVEL_Y + 0.75 ? 0x455257 : 0x5d6768;
      cliffTintHex = 0x3b4449;
      substrateRole = 'wave_cut_sea_stack_basalt';
      recommendedFloraTag = 'coastal_salt_scrub';
    } else if (waterfallSprayWeight >= 0.25) {
      microCode = HYDRO_MICRO_CODES.UPSTREAM_WATERFALL_TERRACE;
      microLandform = HYDROLOGY_MICRO_LANDFORMS.UPSTREAM_WATERFALL_TERRACE;
      dominantWeight = waterfallSprayWeight;
      watershedStage = 'headwater_waterfall';
      surfaceTintHex = 0x79888a;
      cliffTintHex = 0x5c6a6e;
      substrateRole = 'wet_travertine_cascade_ledge';
      recommendedFloraTag = 'mist_fern_moss';
    } else if (glacialCirqueWeight >= 0.30) {
      microCode = HYDRO_MICRO_CODES.ALPINE_GLACIAL_CIRQUE_COL;
      microLandform = HYDROLOGY_MICRO_LANDFORMS.ALPINE_GLACIAL_CIRQUE_COL;
      dominantWeight = glacialCirqueWeight;
      watershedStage = 'glacial_headwall';
      surfaceTintHex = s.cliffiness > 0.48 ? 0x677585 : 0xc4daea;
      cliffTintHex = 0x566473;
      substrateRole = 'glacial_firn_and_moraine';
      recommendedFloraTag = 'krummholz_alpine_cushion';
    } else if (cobbleShoalWeight >= 0.22) {
      microCode = HYDRO_MICRO_CODES.MEANDER_COBBLE_SHOAL;
      microLandform = HYDROLOGY_MICRO_LANDFORMS.MEANDER_COBBLE_SHOAL;
      dominantWeight = cobbleShoalWeight;
      surfaceTintHex = 0x999182;
      cliffTintHex = 0x787166;
      substrateRole = 'fluvial_cobble_point_bar';
      recommendedFloraTag = 'riparian_willow_gravel';
    } else if (floodplainWeight >= 0.22) {
      microCode = HYDRO_MICRO_CODES.ALLUVIAL_FLOODPLAIN_TERRACE;
      microLandform = HYDROLOGY_MICRO_LANDFORMS.ALLUVIAL_FLOODPLAIN_TERRACE;
      dominantWeight = floodplainWeight;
      surfaceTintHex = 0x5f8249;
      cliffTintHex = 0x6f6858;
      substrateRole = 'silty_floodplain_bench';
      recommendedFloraTag = 'riparian_alder_meadow';
    }

    target.x = wx;
    target.z = wz;
    target.microCode = microCode;
    target.microLandform = microLandform;
    target.weight = +dominantWeight.toFixed(4);
    target.watershedStage = watershedStage;
    target.riverGradient = +riverGradient.toFixed(4);
    target.waterfallSprayWeight = +waterfallSprayWeight.toFixed(4);
    target.cobbleShoalWeight = +cobbleShoalWeight.toFixed(4);
    target.floodplainWeight = +floodplainWeight.toFixed(4);
    target.estuaryDeltaWeight = +estuaryDeltaWeight.toFixed(4);
    target.seaStackReefWeight = +seaStackReefWeight.toFixed(4);
    target.glacialCirqueWeight = +glacialCirqueWeight.toFixed(4);
    target.surfaceTintHex = surfaceTintHex;
    target.cliffTintHex = cliffTintHex;
    target.substrateRole = substrateRole;
    target.recommendedFloraTag = recommendedFloraTag;
    target.height = s.height;
    target.waterY = s.waterY;
    target.isWater = s.isWater;
    return target;
  }

  getHydrologyFeatureSummary() {
    return {
      waterfallTerraceCount: (this._waterfallTerraceZones || []).length,
      estuaryDeltaCount: (this._estuaryDeltaZones || []).length,
      coastalSeaStackBayCount: (this._coastalSeaStackBays || []).length,
      glacialCirqueColCount: (this._glacialCirqueColZones || []).length,
      riverSegmentCount: this.riverSegments.length,
      lakeCount: this.lakes.length,
    };
  }

  /**
   * Returns all causally placed distant settlements (4 Royal Capitals >= 720m apart,
   * 6 Medium Harbor/Fortress/Mining/Market Towns >= 260m apart, 10 Small Pastoral Villages >= 150m from cities),
   * as an Array enriched with categorized sub-arrays.
   */
  getMacroSettlementPlacements() {
    const arr = this.macroSettlementPlacements.map((s) => ({ ...s }));
    return Object.assign(arr, {
      royalCapitals: this.royalCapitals.map((s) => ({ ...s })),
      capitals: this.royalCapitals.map((s) => ({ ...s })),
      mediumTowns: this.mediumTowns.map((s) => ({ ...s })),
      towns: this.mediumTowns.map((s) => ({ ...s })),
      smallVillages: this.smallVillages.map((s) => ({ ...s })),
      villages: this.smallVillages.map((s) => ({ ...s })),
      neutralEnclaves: this.getNeutralFactionEnclaves(),
      hostileDomains: this.getHostileFactionDomains(),
      battlefields: this.getMacroGrandArenaSites(),
    });
  }

  getMacroAnchorGraph() {
    return {
      starterAnchors: this.getAnchors(true),
      royalCapitals: this.royalCapitals.map((s) => ({ ...s })),
      mediumTowns: this.mediumTowns.map((s) => ({ ...s })),
      smallVillages: this.smallVillages.map((s) => ({ ...s })),
      neutralEnclaves: this.getNeutralFactionEnclaves(),
      hostileDomains: this.getHostileFactionDomains(),
      grandBattlefields: this.getMacroGrandArenaSites(),
      wildTrailPois: this.wildTrailPois.map((p) => ({ ...p })),
    };
  }

  /**
   * Returns the 6 Neutral Factions macro catalog definitions.
   */
  getNeutralFactionCatalog() {
    return NEUTRAL_FACTION_MACRO_CATALOG;
  }

  /**
   * Returns all 18 causally placed Neutral Faction Enclaves (6 Neutral Factions x 3 dry-land habitats)
   * with their connected 4-tier road branch metadata and territory surface profiles.
   */
  getNeutralFactionEnclaves() {
    return this.neutralFactionEnclaves.map((enc) => ({
      ...enc,
      center: { ...enc.center },
      signatureCreatures: enc.signatureCreatures.slice(),
      residentNpcArchetypes: enc.residentNpcArchetypes.slice(),
    }));
  }

  /**
   * Returns all macro Territory Influence Skirt descriptors (Kingdoms, Neutral Enclaves & Hostile Strongholds).
   */
  getTerritoryNodes() {
    return this.territoryNodes.map((tn) => ({
      id: tn.id,
      ownerId: tn.ownerId,
      nameZh: tn.nameZh,
      polityKind: tn.polityKind,
      tier: tn.tier,
      factionId: tn.factionId,
      kingdomId: tn.kingdomId,
      x: tn.x,
      z: tn.z,
      baseY: tn.baseY,
      coreRadiusM: tn.coreRadiusM,
      apronWidthM: tn.apronWidthM,
      outerRadiusM: tn.outerRadiusM,
      surfaceProfileId: tn.surfaceProfileId,
      lithologyId: tn.lithologyId,
      parentRockHex: tn.parentRockHex,
    }));
  }

  /**
   * Returns the 5 Hostile Faction Dark Domains (Volcano Cult, Mountain-Rift Orcs, Marsh Undead, Snow Trolls, Sea-Cliff Pirates).
   */
  getHostileFactionDomains() {
    return this.hostileFactionDomains.map((d) => ({
      ...d,
      center: { ...d.center },
    }));
  }

  /**
   * Samples dark hostile faction corruption & gloom atmosphere intensity at (x, z).
   */
  getHostileAtmosphereInfluenceAt(x, z) {
    const wx = +x || 0;
    const wz = +z || 0;
    let totalInfluence = 0.0;
    let peakInfluence = 0.0;
    let dominant = null;
    let dominantDist = Infinity;
    const activeDomains = [];

    for (let i = 0; i < this.hostileFactionDomains.length; i++) {
      const dom = this.hostileFactionDomains[i];
      const dx = wx - dom.x;
      const dz = wz - dom.z;
      const rawD = Math.hypot(dx, dz);
      if (rawD >= dom.falloffRadius + 24.0) continue;

      const ang = Math.atan2(dz, dx);
      const warp = this.biomeBeltNoise.noise2D(Math.cos(ang) * 1.8 + dom.x * 0.01, Math.sin(ang) * 1.8 + dom.z * 0.01) * 16.0;
      const effD = Math.max(0.0, rawD + warp * smoothstep(18.0, dom.radius, rawD));
      if (effD >= dom.falloffRadius) continue;

      const coreT = effD <= dom.radius * 0.45
        ? 1.0
        : 1.0 - smootherstep(dom.radius * 0.45, dom.falloffRadius, effD);
      const inf = clamp(coreT * dom.corruptionPeak, 0.0, 1.0);
      if (inf <= 0.001) continue;

      totalInfluence = 1.0 - (1.0 - totalInfluence) * (1.0 - inf);
      activeDomains.push({
        domainId: dom.id,
        factionId: dom.factionId,
        nameZh: dom.nameZh,
        influence: +inf.toFixed(4),
        distanceM: +rawD.toFixed(2),
      });
      if (inf > peakInfluence) {
        peakInfluence = inf;
        dominant = dom;
        dominantDist = rawD;
      }
    }

    const influence = +clamp(totalInfluence, 0.0, 1.0).toFixed(4);
    return {
      x: wx,
      z: wz,
      influence,
      intensity: influence,
      corruptionStrength: influence,
      inDomain: Boolean(dominant && dominantDist <= dominant.radius),
      dominantDomainId: dominant ? dominant.id : null,
      factionId: dominant ? dominant.factionId : null,
      nameZh: dominant ? dominant.nameZh : null,
      atmosphereStyle: dominant ? dominant.atmosphereStyle : 'clear_peaceful',
      fogColorHex: dominant ? dominant.fogColorHex : null,
      skyTintHex: dominant ? dominant.skyTintHex : null,
      ambientDarkening: dominant ? +(dominant.ambientDarkening * influence).toFixed(4) : 0.0,
      distanceM: dominant ? +dominantDist.toFixed(2) : null,
      radiusM: dominant ? dominant.radius : null,
      activeDomains,
      valueOf() {
        return influence;
      },
    };
  }

  /**
   * Exports the full 4-tier connected Geodesic Road Network graph (nodes, edges, bridges, tier breakdowns & connectivity stats).
   */
  getRoadNetworkGraph() {
    const tiers = {
      [ROAD_TIERS.IMPERIAL_HIGHWAY]: [],
      [ROAD_TIERS.WAGON_ROAD]: [],
      [ROAD_TIERS.COUNTRY_LANE]: [],
      [ROAD_TIERS.WILD_FOOTPATH]: [],
    };
    const totalLengthByTierM = {
      [ROAD_TIERS.IMPERIAL_HIGHWAY]: 0,
      [ROAD_TIERS.WAGON_ROAD]: 0,
      [ROAD_TIERS.COUNTRY_LANE]: 0,
      [ROAD_TIERS.WILD_FOOTPATH]: 0,
    };

    const edges = this.roads.map((r) => {
      const edge = {
        id: r.id,
        tier: r.roadTier,
        roadTier: r.roadTier,
        fromNodeId: r.fromNodeId,
        toNodeId: r.toNodeId,
        width: r.fullWidth,
        halfWidth: r.halfWidth,
        surfaceType: r.surfaceType,
        style: r.style,
        hasDualWheelRuts: r.hasDualWheelRuts,
        rutSpacingM: r.rutSpacingM,
        rutDepthM: r.rutDepthM,
        switchbackCount: r.switchbackCount,
        bridgeCount: r.bridgeCount,
        lengthM: r.lengthM,
        maxGrade: r.maxGrade,
        points: r.points.map((p) => ({ x: p.x, z: p.z })),
      };
      if (tiers[r.roadTier]) {
        tiers[r.roadTier].push(edge);
        totalLengthByTierM[r.roadTier] = +(totalLengthByTierM[r.roadTier] + r.lengthM).toFixed(2);
      }
      return edge;
    });

    // Compute connected components over active nodes via BFS
    const adj = new Map();
    for (const nd of this.roadNodes) {
      if (nd.connectedRoadIds.length > 0) adj.set(nd.id, []);
    }
    for (const r of this.roads) {
      if (adj.has(r.fromNodeId) && adj.has(r.toNodeId)) {
        adj.get(r.fromNodeId).push(r.toNodeId);
        adj.get(r.toNodeId).push(r.fromNodeId);
      }
    }
    const visited = new Set();
    let components = 0;
    for (const nodeId of adj.keys()) {
      if (visited.has(nodeId)) continue;
      components++;
      const queue = [nodeId];
      visited.add(nodeId);
      while (queue.length > 0) {
        const cur = queue.pop();
        const nbrs = adj.get(cur) || [];
        for (let i = 0; i < nbrs.length; i++) {
          if (!visited.has(nbrs[i])) {
            visited.add(nbrs[i]);
            queue.push(nbrs[i]);
          }
        }
      }
    }

    return {
      nodes: this.roadNodes.filter((n) => n.connectedRoadIds.length > 0).map((n) => ({
        id: n.id,
        nameZh: n.nameZh,
        category: n.category,
        x: n.x,
        z: n.z,
        degree: n.connectedRoadIds.length,
      })),
      edges,
      bridges: this.outerRoadBridges.map((b) => ({ ...b, tangent: { ...b.tangent } })),
      tiers,
      stats: {
        nodeCount: adj.size,
        edgeCount: edges.length,
        segmentCount: this.roadSegments.length,
        bridgeCount: this.outerRoadBridges.length,
        connectedComponentCount: components,
        totalLengthByTierM,
      },
    };
  }

  /**
   * O(1) spatial-hash microsecond query for the 4-Tier Geodesic Road Network at (x, z).
   * Returns `{ onRoad, roadTier, width, surfaceType, targetElevation, tangent, wearLevel, ... }`.
   */
  queryRoadAt(x, z) {
    const wx = +x || 0;
    const wz = +z || 0;

    // Exclude interior of Sunny Riverbend Homestead meadow (-24.5, 14.5)
    if (
      roundedBoxOuterDist(
        wx,
        wz,
        HOMESTEAD_RIVERBEND_CX,
        HOMESTEAD_RIVERBEND_CZ,
        HOMESTEAD_RIVERBEND_HALF_X,
        HOMESTEAD_RIVERBEND_HALF_Z,
        HOMESTEAD_RIVERBEND_CORNER_R
      ) <= 0.0
    ) {
      return {
        onRoad: false,
        roadTier: null,
        width: 0,
        surfaceType: null,
        targetElevation: HOMESTEAD_RIVERBEND_TARGET_Y,
        tangent: { x: 0, z: 1 },
        wearLevel: 0,
        wheelRutFactor: 0,
        isBridge: false,
        roadId: null,
      };
    }

    // Check Starter (0,0) Stone Arch Bridge & Upper Wood Suspension Bridge directly
    if (wz >= 2.25 && wz <= 6.75 && wx >= -10.5 && wx <= 10.5) {
      return {
        onRoad: true,
        roadTier: ROAD_TIERS.IMPERIAL_HIGHWAY,
        width: 4.5,
        surfaceType: 'ancient_stone_arch_bridge',
        targetElevation: 5.5,
        tangent: { x: 1, z: 0 },
        wearLevel: 0.92,
        wheelRutFactor: 0,
        isBridge: true,
        roadId: 'mill_stone_arch_bridge',
      };
    }

    const cx = Math.floor(wx / CHUNK_SIZE_M);
    const cz = Math.floor(wz / CHUNK_SIZE_M);
    const cellIdx = this._chunkArrayIdx(cx, cz);
    const cell = cellIdx >= 0 ? this._chunkIndex[cellIdx] : EMPTY_CHUNK_CELL;
    const roads = cell.roads;

    if (!roads || roads.length === 0) {
      return {
        onRoad: false,
        roadTier: null,
        width: 0,
        surfaceType: null,
        targetElevation: this.getSurfaceElevation(wx, wz),
        tangent: { x: 0, z: 1 },
        wearLevel: 0,
        wheelRutFactor: 0,
        isBridge: false,
        roadId: null,
      };
    }

    let bestSeg = null;
    let bestScore = Infinity;
    let bestDist = Infinity;
    let bestT = 0.0;

    for (let i = 0; i < roads.length; i++) {
      const seg = roads[i];
      if (wx < seg.minX || wx > seg.maxX || wz < seg.minZ || wz > seg.maxZ) continue;
      const t = projectToSegT(wx, wz, seg);
      const dx = wx - (seg.ax + seg.vx * t);
      const dz = wz - (seg.az + seg.vz * t);
      const d = Math.sqrt(dx * dx + dz * dz);
      const ratio = d / seg.halfWidth;
      if (ratio > 1.85) continue;

      const score = ratio <= 1.0 ? (ratio - seg.tierPriority * 0.4) : ratio;
      if (score < bestScore) {
        bestScore = score;
        bestDist = d;
        bestT = t;
        bestSeg = seg;
      }
    }

    if (bestSeg === null) {
      return {
        onRoad: false,
        roadTier: null,
        width: 0,
        surfaceType: null,
        targetElevation: this.getSurfaceElevation(wx, wz),
        tangent: { x: 0, z: 1 },
        wearLevel: 0,
        wheelRutFactor: 0,
        isBridge: false,
        roadId: null,
      };
    }

    const hw = bestSeg.halfWidth;
    const onRoad = bestDist <= hw;
    const normLat = clamp(bestDist / hw, 0.0, 2.0);
    const px = bestSeg.ax + bestSeg.vx * bestT;
    const pz = bestSeg.az + bestSeg.vz * bestT;
    const signedLat = (wx - px) * (-bestSeg.tz) + (wz - pz) * bestSeg.tx;

    let targetElevation = bestSeg.isBridgeSpan
      ? bestSeg.bridgeDeckY
      : lerp(bestSeg.elevA, bestSeg.elevB, bestT);

    let wheelRutFactor = 0.0;
    let wearLevel = 0.0;

    if (bestSeg.roadTier === ROAD_TIERS.IMPERIAL_HIGHWAY) {
      wearLevel = onRoad ? clamp(0.94 - 0.24 * normLat * normLat, 0.25, 0.98) : clamp(1.35 - normLat, 0, 0.35);
    } else if (bestSeg.roadTier === ROAD_TIERS.WAGON_ROAD) {
      const rutL = Math.exp(-Math.pow((signedLat + 0.72) / 0.26, 2));
      const rutR = Math.exp(-Math.pow((signedLat - 0.72) / 0.26, 2));
      wheelRutFactor = +clamp(Math.max(rutL, rutR), 0, 1).toFixed(4);
      targetElevation -= wheelRutFactor * 0.045;
      wearLevel = onRoad
        ? clamp(0.48 + 0.48 * wheelRutFactor - 0.20 * normLat * normLat, 0.20, 0.98)
        : clamp(1.30 - normLat, 0, 0.28);
    } else if (bestSeg.roadTier === ROAD_TIERS.COUNTRY_LANE) {
      const microW = this.detailNoise.noise2D(wx * 0.14, wz * 0.14) * 0.06;
      wearLevel = onRoad ? clamp(0.76 * (1.0 - 0.55 * normLat * normLat) + microW, 0.15, 0.90) : 0.0;
    } else {
      const microW = this.detailNoise.noise2D(wx * 0.22, wz * 0.22) * 0.12;
      wearLevel = onRoad ? clamp(0.60 * (1.0 - 0.72 * normLat * normLat) + microW, 0.10, 0.84) : 0.0;
    }

    return {
      onRoad,
      nearShoulder: bestDist <= hw * 1.65,
      roadTier: onRoad ? bestSeg.roadTier : null,
      nearestRoadTier: bestSeg.roadTier,
      width: onRoad ? bestSeg.fullWidth : 0,
      fullWidth: bestSeg.fullWidth,
      surfaceType: onRoad ? bestSeg.surfaceType : null,
      targetElevation: +targetElevation.toFixed(4),
      tangent: { x: +bestSeg.tx.toFixed(5), z: +bestSeg.tz.toFixed(5) },
      wearLevel: +wearLevel.toFixed(4),
      wheelRutFactor,
      distanceToCenterM: +bestDist.toFixed(4),
      lateralOffsetM: +signedLat.toFixed(4),
      isBridge: bestSeg.isBridgeSpan && onRoad,
      roadId: onRoad ? bestSeg.roadId : null,
    };
  }

  /**
   * O(1) spatial-hash microsecond query (< 0.05ms) for the 4-layer organic FBM-warped
   * Territory Influence Skirt field covering all Kingdom Settlements, 18 Neutral Enclaves & 5 Hostile Strongholds.
   */
  queryTerritoryInfluenceAt(x, z) {
    const wx = +x || 0;
    const wz = +z || 0;

    const cx = Math.floor(wx / CHUNK_SIZE_M);
    const cz = Math.floor(wz / CHUNK_SIZE_M);
    const cellIdx = this._chunkArrayIdx(cx, cz);
    const cell = cellIdx >= 0 ? this._chunkIndex[cellIdx] : EMPTY_CHUNK_CELL;

    if ((cell.featureMask & 64) === 0) {
      return {
        x: wx,
        z: wz,
        inTerritory: false,
        inCoreUrban: false,
        inOutskirtsApron: false,
        layerZone: TERRITORY_LAYER_ZONES.WILDERNESS,
        territoryId: null,
        ownerId: null,
        polityKind: null,
        settlementTier: null,
        factionId: null,
        kingdomId: null,
        nameZh: null,
        centerX: null,
        centerZ: null,
        baseY: null,
        terrainGradeAnchorY: null,
        gradeCouplingWeight: 0.0,
        distanceM: null,
        warpedDistanceM: null,
        coreRadiusM: 0.0,
        apronWidthM: 0.0,
        outerRadiusM: 0.0,
        coreWeight: 0.0,
        wallSkirtWeight: 0.0,
        outskirtsWeight: 0.0,
        apronWeight: 0.0,
        totalInfluence: 0.0,
        influence: 0.0,
        surfaceProfileId: null,
        apronMaterialTag: null,
        lithologyId: null,
        parentRockHex: null,
        grassSuppression: 0.0,
        treeSuppression: 0.0,
      };
    }

    // Protect Starter (0,0) Mill Gorge and (-24.5, 14.5) Sunny Riverbend Homestead
    let starterGuard = 1.0;
    const distMillSq = wx * wx + wz * wz;
    if (distMillSq < 3025.0) {
      starterGuard = smoothstep(38.0, 55.0, Math.sqrt(distMillSq));
    }
    const homeDist = roundedBoxOuterDist(
      wx,
      wz,
      HOMESTEAD_RIVERBEND_CX,
      HOMESTEAD_RIVERBEND_CZ,
      HOMESTEAD_RIVERBEND_HALF_X,
      HOMESTEAD_RIVERBEND_HALF_Z,
      HOMESTEAD_RIVERBEND_CORNER_R
    );
    if (homeDist < 8.0) {
      starterGuard = Math.min(starterGuard, smoothstep(0.0, 8.0, Math.max(0.0, homeDist)));
    }

    const candidates = cell.territories;
    let dom = null;
    let bestWeightedInf = 0.0;
    let bestCoreW = 0.0;
    let bestWallW = 0.0;
    let bestApronW = 0.0;
    let bestTotalInf = 0.0;
    let bestRawD = 0.0;
    let bestEffD = 0.0;

    if (starterGuard > 0.001) {
      // Sample organic multi-frequency 2D FBM once per query point (C1 continuous, zero atan2 seam)
      let fbmSampled = false;
      let fbmUnit = 0.0;
      let patchMask = 1.0;

      for (let i = 0; i < candidates.length; i++) {
        const tn = candidates[i];
        if (wx < tn.minX || wx > tn.maxX || wz < tn.minZ || wz > tn.maxZ) continue;
        const dx = wx - tn.x;
        const dz = wz - tn.z;
        const rawD = Math.sqrt(dx * dx + dz * dz);
        if (rawD >= tn.maxReachM) continue;

        if (!fbmSampled) {
          const nLow = this.biomeBeltNoise.noise2D(wx * 0.0175 + 19.3, wz * 0.0175 - 13.7);
          const nMid = this.erosionNoise.noise2D(wx * 0.046 - 41.2, wz * 0.046 + 27.9);
          fbmUnit = nLow * 0.68 + nMid * 0.32;
          patchMask = clamp(0.84 + 0.24 * nMid, 0.58, 1.08);
          fbmSampled = true;
        }

        const warpFade = smoothstep(tn.coreRadiusM * 0.30, tn.coreRadiusM * 0.96, rawD);
        const effD = Math.max(0.0, rawD + fbmUnit * tn.warpAmpM * warpFade);
        if (effD >= tn.outerRadiusM) continue;

        const rInner = tn.coreRadiusM;
        const rWallInner = rInner * 0.84;
        const rWallOuter = rInner + 6.5;

        let coreW = 0.0;
        let wallW = 0.0;
        let apronW = 0.0;

        if (effD <= rWallInner) {
          coreW = 1.0;
        } else if (effD <= rWallOuter) {
          coreW = 1.0 - smootherstep(rWallInner, rWallOuter, effD);
          wallW = Math.sin(clamp((effD - rWallInner) / (rWallOuter - rWallInner), 0.0, 1.0) * Math.PI);
          apronW = (1.0 - coreW) * 0.96;
        } else {
          const apronT = smootherstep(rInner, tn.outerRadiusM, effD);
          apronW = clamp((1.0 - apronT) * patchMask, 0.0, 1.0);
        }

        const totalInf = clamp((coreW + apronW * (1.0 - coreW)) * starterGuard, 0.0, 1.0);
        if (totalInf <= 0.001) continue;

        const weightedScore = totalInf * tn.priorityWeight;
        if (weightedScore > bestWeightedInf) {
          bestWeightedInf = weightedScore;
          dom = tn;
          bestCoreW = coreW * starterGuard;
          bestWallW = wallW * starterGuard;
          bestApronW = apronW * starterGuard;
          bestTotalInf = totalInf;
          bestRawD = rawD;
          bestEffD = effD;
        }
      }
    }

    if (dom === null) {
      return {
        x: wx,
        z: wz,
        inTerritory: false,
        inCoreUrban: false,
        inOutskirtsApron: false,
        layerZone: TERRITORY_LAYER_ZONES.WILDERNESS,
        territoryId: null,
        ownerId: null,
        polityKind: null,
        settlementTier: null,
        factionId: null,
        kingdomId: null,
        nameZh: null,
        centerX: null,
        centerZ: null,
        baseY: null,
        terrainGradeAnchorY: null,
        gradeCouplingWeight: 0.0,
        distanceM: null,
        warpedDistanceM: null,
        coreRadiusM: 0.0,
        apronWidthM: 0.0,
        outerRadiusM: 0.0,
        coreWeight: 0.0,
        wallSkirtWeight: 0.0,
        outskirtsWeight: 0.0,
        apronWeight: 0.0,
        totalInfluence: 0.0,
        influence: 0.0,
        surfaceProfileId: null,
        apronMaterialTag: null,
        lithologyId: null,
        parentRockHex: null,
        grassSuppression: 0.0,
        treeSuppression: 0.0,
      };
    }

    let layerZone = TERRITORY_LAYER_ZONES.OUTSKIRTS_APRON;
    if (bestCoreW >= 0.86) {
      layerZone = TERRITORY_LAYER_ZONES.CORE_URBAN;
    } else if (bestCoreW > 0.04 || bestWallW > 0.15) {
      layerZone = TERRITORY_LAYER_ZONES.WALL_TRANSITION_SKIRT;
    }

    const gradeCouplingWeight = +clamp(bestCoreW + bestApronW * 0.62, 0.0, 1.0).toFixed(4);
    const localSurfY = bestCoreW >= 0.995 ? dom.baseY : this.getSurfaceElevation(wx, wz);
    const terrainGradeAnchorY = +lerp(localSurfY, dom.baseY, gradeCouplingWeight).toFixed(4);
    const prof = dom.profile;
    const grassSuppression = +(bestTotalInf * prof.grassSuppressionMax).toFixed(4);
    const treeSuppression = +(bestTotalInf * prof.treeSuppressionMax).toFixed(4);
    const coreWeight = +bestCoreW.toFixed(4);
    const outskirtsWeight = +bestApronW.toFixed(4);
    const totalInfluence = +bestTotalInf.toFixed(4);

    return {
      x: wx,
      z: wz,
      inTerritory: true,
      inCoreUrban: coreWeight >= 0.5,
      inOutskirtsApron: outskirtsWeight > 0.01 && coreWeight < 0.86,
      layerZone,
      territoryId: dom.id,
      ownerId: dom.ownerId,
      polityKind: dom.polityKind,
      settlementTier: dom.tier,
      factionId: dom.factionId,
      kingdomId: dom.kingdomId,
      nameZh: dom.nameZh,
      centerX: dom.x,
      centerZ: dom.z,
      baseY: dom.baseY,
      terrainGradeAnchorY,
      gradeCouplingWeight,
      distanceM: +bestRawD.toFixed(3),
      warpedDistanceM: +bestEffD.toFixed(3),
      coreRadiusM: dom.coreRadiusM,
      apronWidthM: dom.apronWidthM,
      outerRadiusM: dom.outerRadiusM,
      coreWeight,
      wallSkirtWeight: +bestWallW.toFixed(4),
      outskirtsWeight,
      apronWeight: outskirtsWeight,
      totalInfluence,
      influence: totalInfluence,
      surfaceProfileId: dom.surfaceProfileId,
      apronMaterialTag: prof.apronMaterialTag,
      lithologyId: dom.lithologyId,
      parentRockHex: dom.parentRockHex,
      grassSuppression,
      treeSuppression,
    };
  }

  /**
   * High-speed Territory Ground-Skirt & Multi-Tone Parent-Rock Road Variegation Sampler (< 0.05ms).
   * Eliminates single-color town streets and abrupt grass cutoffs outside town walls across
   * near-field 0.25m voxels, settlement skirts, and 64-chunk distant horizon LODs.
   */
  getTerritoryGroundBlendAt(x, z) {
    const wx = +x || 0;
    const wz = +z || 0;
    const inf = this.queryTerritoryInfluenceAt(wx, wz);

    if (!inf.inTerritory) {
      return {
        x: wx,
        z: wz,
        hasTerritoryBlend: false,
        inTerritory: false,
        layerZone: TERRITORY_LAYER_ZONES.WILDERNESS,
        territoryId: null,
        ownerId: null,
        polityKind: null,
        factionId: null,
        surfaceProfileId: null,
        apronMaterialTag: null,
        lithologyId: null,
        parentRockHex: null,
        coreWeight: 0.0,
        outskirtsWeight: 0.0,
        blendWeight: 0.0,
        terrainGradeAnchorY: null,
        gradeCouplingWeight: 0.0,
        apronPrimaryHex: null,
        apronSecondaryHex: null,
        apronAccentHex: null,
        groundTintHex: null,
        groundTintRgb: null,
        roadStoneTonesHex: null,
        sampledRoadStoneHex: null,
        roadCurbHex: null,
        roadColorVariegation: 0.0,
        grassSuppression: 0.0,
        treeSuppression: 0.0,
      };
    }

    const tn = this.territoryNodeMap.get(inf.ownerId);
    const prof = tn ? tn.profile : TERRITORY_SURFACE_PROFILES.cultivated_loam_and_limestone_apron;

    // Multi-scale FBM + block-level stone variegation so town roads & aprons never appear flat monochrome
    const macroPatch = 0.5 + 0.5 * this.detailNoise.noise2D(wx * 0.085 + 13.4, wz * 0.085 - 21.8);
    const cobbleCellX = Math.floor(wx * 1.6);
    const cobbleCellZ = Math.floor(wz * 1.6);
    const cobbleHash = (((Math.imul(cobbleCellX, 374761393) ^ Math.imul(cobbleCellZ, 668265263)) >>> 0) & 1023) / 1023.0;
    const variegation = +clamp(macroPatch * 0.62 + cobbleHash * 0.38, 0.0, 1.0).toFixed(4);

    const toneIdxA = Math.min(3, (variegation * 3.99) | 0);
    const toneIdxB = (toneIdxA + 1) & 3;
    const toneFrac = (variegation * 3.99) - toneIdxA;
    const rgbRoadA = prof._roadStoneRgbs[toneIdxA];
    const rgbRoadB = prof._roadStoneRgbs[toneIdxB];
    const roadR = lerp(rgbRoadA[0], rgbRoadB[0], toneFrac * 0.55);
    const roadG = lerp(rgbRoadA[1], rgbRoadB[1], toneFrac * 0.55);
    const roadB = lerp(rgbRoadA[2], rgbRoadB[2], toneFrac * 0.55);
    const sampledRoadStoneHex = rgbIntsToHex(roadR, roadG, roadB);

    // Apron & urban ground color mixes primary loam/slag/moss, secondary parent-rock gravel, and accent patches
    const secMix = clamp(macroPatch * 0.78 + inf.coreWeight * 0.22, 0.0, 1.0);
    const accMix = clamp((1.0 - inf.coreWeight) * smoothstep(0.56, 0.90, cobbleHash) * 0.45, 0.0, 0.45);

    const pRgb = prof._apronPrimaryRgb;
    const sRgb = prof._apronSecondaryRgb;
    const aRgb = prof._apronAccentRgb;

    let gR = lerp(pRgb[0], sRgb[0], secMix);
    let gG = lerp(pRgb[1], sRgb[1], secMix);
    let gB = lerp(pRgb[2], sRgb[2], secMix);
    gR = lerp(gR, aRgb[0], accMix);
    gG = lerp(gG, aRgb[1], accMix);
    gB = lerp(gB, aRgb[2], accMix);

    const groundTintHex = rgbIntsToHex(gR, gG, gB);

    return {
      x: wx,
      z: wz,
      hasTerritoryBlend: true,
      inTerritory: true,
      layerZone: inf.layerZone,
      territoryId: inf.territoryId,
      ownerId: inf.ownerId,
      polityKind: inf.polityKind,
      settlementTier: inf.settlementTier,
      factionId: inf.factionId,
      surfaceProfileId: prof.id,
      apronMaterialTag: prof.apronMaterialTag,
      lithologyId: prof.lithologyId,
      parentRockHex: prof.parentRockHex,
      coreWeight: inf.coreWeight,
      outskirtsWeight: inf.outskirtsWeight,
      blendWeight: inf.totalInfluence,
      terrainGradeAnchorY: inf.terrainGradeAnchorY,
      gradeCouplingWeight: inf.gradeCouplingWeight,
      apronPrimaryHex: prof.apronPrimaryHex,
      apronSecondaryHex: prof.apronSecondaryHex,
      apronAccentHex: prof.apronAccentHex,
      groundTintHex,
      groundTintRgb: {
        r: (gR + 0.5) | 0,
        g: (gG + 0.5) | 0,
        b: (gB + 0.5) | 0,
      },
      roadStoneTonesHex: prof.roadStoneTonesHex,
      sampledRoadStoneHex,
      roadCurbHex: prof.roadCurbHex,
      roadColorVariegation: variegation,
      grassSuppression: inf.grassSuppression,
      treeSuppression: inf.treeSuppression,
    };
  }

  /* ==========================================================================
   * 3J. Kingdom Territory Mapper & Fast 66x66 Voxel Chunk Lattice Sampler
   * ======================================================================== */

  sampleKingdomAndBiomeAt(wx, wz) {
    const s = this.sampleMacro(wx, wz);

    const borderWarpX = this.biomeBeltNoise.noise2D(wx * 0.0024 + 21.4, wz * 0.0024 - 13.8) * 95.0;
    const borderWarpZ = this.biomeBeltNoise.noise2D(wx * 0.0024 - 34.1, wz * 0.0024 + 27.6) * 95.0;
    const qx = wx + borderWarpX;
    const qz = wz + borderWarpZ;

    let bestPole = this._kingdomPoles[0];
    let bestDist = Infinity;
    let secondDist = Infinity;

    for (let i = 0; i < this._kingdomPoles.length; i++) {
      const p = this._kingdomPoles[i];
      const d = Math.hypot(qx - p.poleX, qz - p.poleZ);
      if (d < bestDist) {
        secondDist = bestDist;
        bestDist = d;
        bestPole = p;
      } else if (d < secondDist) {
        secondDist = d;
      }
    }

    const kingdomBorderBlend = clamp((secondDist - bestDist) / 165.0, 0.0, 1.0);
    const kDef = bestPole.def;

    const elev = s.height;
    const localSnowlineY = PERMANENT_SNOWLINE_Y;
    const snowlineProximity = clamp((elev - (localSnowlineY - 6.0)) / 7.5, 0.0, 1.0);
    const temperature = s.macroZone === MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO
      ? 0.88
      : clamp(0.68 + (wz / 1400) * 0.22 - Math.max(0, elev - 5.0) * 0.015, 0.02, 0.98);

    let climateBand = CLIMATE_BANDS.MONTANE_TERRACE;
    if (elev >= localSnowlineY && s.macroZone !== MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO) {
      climateBand = CLIMATE_BANDS.ALPINE_SNOWLINE;
    } else if (elev >= 21.0 || s.biome === BIOMES.ALPINE_PINE_RIDGE || s.biome === BIOMES.ABYSSAL_CRAG) {
      climateBand = CLIMATE_BANDS.SUBALPINE_RIDGE;
    } else if (s.macroZone === MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST || (wz > 620 && elev < 9.5)) {
      climateBand = CLIMATE_BANDS.COASTAL_TEMPERATE;
    } else if (elev < 10.5) {
      climateBand = CLIMATE_BANDS.LOWLAND_ALLUVIAL;
    }

    const moistureOptimum = 1.0 - Math.abs(s.moisture - 0.62) * 1.35;
    const riverSiltBonus = !s.isWater ? smoothstep(0.08, 0.62, s.riverFactor) * 0.24 : -0.45;
    const plainBonus =
      s.zoneTag === 'homestead_meadow_terrace'
        ? 0.42
        : s.macroZone === MACRO_GEOMORPHOLOGY_ZONES.ALLUVIAL_PLAIN
          ? 0.32
          : 0.0;
    const slopePenalty = s.cliffiness * 0.48;
    const coldRockPenalty =
      (climateBand === CLIMATE_BANDS.ALPINE_SNOWLINE ? 0.46 : 0.0) +
      (s.biome === BIOMES.ABYSSAL_CRAG ? 0.55 : s.biome === BIOMES.BROKEN_BADLANDS ? 0.28 : 0.0);
    const roadPavePenalty = s.roadFactor * 0.65;

    const rawFertility =
      0.46 +
      bestPole.fertilityShift +
      moistureOptimum * 0.26 +
      riverSiltBonus +
      plainBonus -
      slopePenalty -
      coldRockPenalty -
      roadPavePenalty;
    const soilFertility = (s.isWater || s.isLava) ? 0.0 : clamp(rawFertility, 0.0, 1.0);
    const arable = Boolean(!s.isWater && !s.isLava && soilFertility >= 0.46 && s.roadFactor < 0.32 && s.cliffiness < 0.38);

    const windNoise = this.biomeBeltNoise.noise2D(wx * 0.0065 - 8.2, wz * 0.0065 + 14.7);
    const windAngle = bestPole.windAngle + windNoise * 0.42;
    const windDirX = Math.cos(windAngle);
    const windDirZ = Math.sin(windAngle);
    const altitudeFactor = clamp((elev - 3.8) / 36.0, 0.0, 1.65);
    const ridgeLiftUpdraft = clamp(
      s.cliffiness * (0.85 + altitudeFactor * 1.65) +
      (s.landform === LANDFORMS.COASTAL_BLUFF_CLIFF ? 1.45 : 0.0) +
      (s.landform === LANDFORMS.ALPINE_SNOWLINE_PEAK ? 1.35 : 0.0) +
      (s.isWaterfall ? 1.15 : 0.0),
      0.15,
      4.8
    );
    const windSpeedMps = clamp(
      bestPole.windSpeedBase * (0.78 + altitudeFactor * 0.64 + (s.riverFactor > 0.4 ? 0.16 : 0.0)),
      2.2,
      24.0
    );
    const windThermalCeilingM = clamp(32.0 + Math.max(0, elev) * 2.2 + ridgeLiftUpdraft * 12.5, 32.0, 185.0);
    const flightBoostFactor = clamp(1.0 + (windSpeedMps - 5.0) * 0.032 + ridgeLiftUpdraft * 0.11, 1.0, 1.90);

    let minAnchorDist = Infinity;
    for (let i = 0; i < this.macroSettlementPlacements.length; i++) {
      const a = this.macroSettlementPlacements[i];
      const d = Math.hypot(wx - a.x, wz - a.z);
      if (d < minAnchorDist) minAnchorDist = d;
    }
    for (let i = 0; i < this.anchors.length; i++) {
      const a = this.anchors[i];
      const d = Math.hypot(wx - a.x, wz - a.z);
      if (d < minAnchorDist) minAnchorDist = d;
    }
    const anchorReach = 1.0 - smoothstep(45.0, 380.0, minAnchorDist);
    const hasStoneBridge = Boolean(s.bridgeY !== null && (s.bridgeType === 'stone_arch' || s.bridgeType === 'ancient_stone_bridge'));
    const roadConnectivity = clamp(
      s.roadFactor * 0.68 + anchorReach * 0.24 * kDef.roadDensityWeight + (hasStoneBridge ? 0.22 : 0.0),
      0.0,
      1.0
    );

    return {
      wx,
      wz,
      kingdomId: kDef.id,
      kingdomNameZh: kDef.nameZh,
      kingdomNameEn: kDef.nameEn,
      kingdomBorderBlend,
      biome: s.biome,
      macroZone: s.macroZone,
      landform: s.landform,
      elevationM: elev,
      height: elev,
      climateBand,
      altitudeClimateZone: climateBand,
      snowlineY: localSnowlineY,
      snowlineProximity,
      temperature,
      moisture: s.moisture,
      soilFertility,
      arable,
      windSpeedMps,
      windUpdraftMps: ridgeLiftUpdraft,
      windThermalCeilingM,
      windDirX,
      windDirZ,
      flightBoostFactor,
      windField: {
        speedMps: windSpeedMps,
        updraftMps: ridgeLiftUpdraft,
        thermalCeilingM: windThermalCeilingM,
        dirX: windDirX,
        dirZ: windDirZ,
        boostFactor: flightBoostFactor,
      },
      roadConnectivity,
      roadFactor: s.roadFactor,
      roadTier: s.roadTier,
      nearestRoadStyle: hasStoneBridge ? 'stone_arch_bridge' : (s.roadStyle || (s.roadFactor > 0.2 ? 'cobble' : 'none')),
      hasStoneBridge,
    };
  }

  _fillMacroLattice19(latX0, latZ0) {
    for (let lz = 0; lz < LAT_DIM; lz++) {
      const wz = latZ0 + lz;
      const row = lz * LAT_DIM;
      const wzSq = wz * wz;
      for (let lx = 0; lx < LAT_DIM; lx++) {
        const wx = latX0 + lx;
        const idx = row + lx;
        SCRATCH_LAT_M[idx] = this._evalNaturalMoisture(wx, wz);
        SCRATCH_LAT_B[idx] = this._evalNaturalBeltShift(wx, wz);
        if (wx * wx + wzSq > 1000.0) {
          this._evalSeedNaturalTerrain(wx, wz, SCRATCH_NAT_EVAL);
          SCRATCH_LAT_H[idx] = SCRATCH_NAT_EVAL.height;
          SCRATCH_LAT_C[idx] = SCRATCH_NAT_EVAL.cliffiness;
          SCRATCH_LAT_OCEAN[idx] = SCRATCH_NAT_EVAL.isOcean ? 1 : 0;
        } else {
          SCRATCH_LAT_H[idx] = 6.0;
          SCRATCH_LAT_C[idx] = 0.0;
          SCRATCH_LAT_OCEAN[idx] = 0;
        }
      }
    }
  }

  sampleChunkGrid(cx, cz) {
    const baseWx = cx * CHUNK_SIZE_M;
    const baseWz = cz * CHUNK_SIZE_M;
    const latX0 = baseWx - 1;
    const latZ0 = baseWz - 1;

    this._fillMacroLattice19(latX0, latZ0);

    const cellIdx = this._chunkArrayIdx(cx, cz);
    const chunkCell = cellIdx >= 0 ? this._chunkIndex[cellIdx] : EMPTY_CHUNK_CELL;
    const minChunkX = baseWx - 0.25;
    const maxChunkX = baseWx + 16.25;
    const minChunkZ = baseWz - 0.25;
    const maxChunkZ = baseWz + 16.25;

    const cRivers = [];
    for (let i = 0; i < chunkCell.rivers.length; i++) {
      const s = chunkCell.rivers[i];
      if (s.maxX >= minChunkX && s.minX <= maxChunkX && s.maxZ >= minChunkZ && s.minZ <= maxChunkZ) {
        cRivers.push(s);
      }
    }
    const cRoads = [];
    for (let i = 0; i < chunkCell.roads.length; i++) {
      const s = chunkCell.roads[i];
      if (s.maxX >= minChunkX && s.minX <= maxChunkX && s.maxZ >= minChunkZ && s.minZ <= maxChunkZ) {
        cRoads.push(s);
      }
    }
    const cLakes = chunkCell.lakes;
    const cWilds = chunkCell.wildSites;
    const cAnchors = chunkCell.anchors;
    const cPads = chunkCell.levelingPads;

    const sharedGridOut = _getSharedGridOut();
    const outH = sharedGridOut.heights;
    const outW = sharedGridOut.waterYs;
    const outRd = sharedGridOut.roadFactors;
    const outRv = sharedGridOut.riverFactors;
    const outCl = sharedGridOut.cliffiness;
    const outMo = sharedGridOut.moistures;
    const outFl = sharedGridOut.flags;
    const outBi = sharedGridOut.biomeIds;

    const rowRoads = [];
    const rowRivers = [];
    let maxGroundM = WATER_LEVEL_Y;

    const nLakes = cLakes.length;
    const nWilds = cWilds.length;
    const nAnchors = cAnchors.length;
    const nPads = this._levelingPadsEnabled ? cPads.length : 0;

    for (let gz = 0; gz < 66; gz++) {
      const wz = baseWz + (gz - 1) * VOXEL_SIZE_M + 0.125;
      const fz = wz - latZ0;
      const iz = fz | 0;
      const tz = fz - iz;
      const r0 = iz * LAT_DIM;
      const r1 = (iz + 1) * LAT_DIM;
      const rowOut = gz * 66;

      rowRoads.length = 0;
      for (let i = 0; i < cRoads.length; i++) {
        const s = cRoads[i];
        if (wz >= s.minZ && wz <= s.maxZ) rowRoads.push(s);
      }
      rowRivers.length = 0;
      for (let i = 0; i < cRivers.length; i++) {
        const s = cRivers[i];
        if (wz >= s.minZ && wz <= s.maxZ) rowRivers.push(s);
      }

      const nRowRoads = rowRoads.length;
      const nRowRivers = rowRivers.length;
      const wzSq = wz * wz;

      for (let gx = 0; gx < 66; gx++) {
        const wx = baseWx + (gx - 1) * VOXEL_SIZE_M + 0.125;
        const fx = wx - latX0;
        const ix = fx | 0;
        const tx = fx - ix;

        const i00 = r0 + ix;
        const i10 = i00 + 1;
        const i01 = r1 + ix;
        const i11 = i01 + 1;

        const mTop = SCRATCH_LAT_M[i00] + (SCRATCH_LAT_M[i10] - SCRATCH_LAT_M[i00]) * tx;
        const mBot = SCRATCH_LAT_M[i01] + (SCRATCH_LAT_M[i11] - SCRATCH_LAT_M[i01]) * tx;
        const moisture = mTop + (mBot - mTop) * tz;

        const bTop = SCRATCH_LAT_B[i00] + (SCRATCH_LAT_B[i10] - SCRATCH_LAT_B[i00]) * tx;
        const bBot = SCRATCH_LAT_B[i01] + (SCRATCH_LAT_B[i11] - SCRATCH_LAT_B[i01]) * tx;
        const beltShift = bTop + (bBot - bTop) * tz;

        const hTop = SCRATCH_LAT_H[i00] + (SCRATCH_LAT_H[i10] - SCRATCH_LAT_H[i00]) * tx;
        const hBot = SCRATCH_LAT_H[i01] + (SCRATCH_LAT_H[i11] - SCRATCH_LAT_H[i01]) * tx;
        let height = hTop + (hBot - hTop) * tz;

        const cTop = SCRATCH_LAT_C[i00] + (SCRATCH_LAT_C[i10] - SCRATCH_LAT_C[i00]) * tx;
        const cBot = SCRATCH_LAT_C[i01] + (SCRATCH_LAT_C[i11] - SCRATCH_LAT_C[i01]) * tx;
        let cliffiness = cTop + (cBot - cTop) * tz;

        const isOcean = SCRATCH_LAT_OCEAN[i00] === 1 && height < SEA_LEVEL_Y - 0.04;

        let waterY = isOcean ? SEA_LEVEL_Y : WATER_LEVEL_Y;
        let isWater = isOcean;
        let isWaterfall = false;
        let riverFactor = 0;
        let roadFactor = 0;
        let hasBridge = false;
        let biome = null;

        const distFromMillSq = wx * wx + wzSq;

        if (nLakes > 0 && distFromMillSq > 1600.0 && !isOcean) {
          for (let i = 0; i < nLakes; i++) {
            const lk = cLakes[i];
            const dx = wx - lk.x;
            const dz = wz - lk.z;
            const ex = (dx * lk.cosA + dz * lk.sinA) * lk.invRx;
            const ez = (-dx * lk.sinA + dz * lk.cosA) * lk.invRz;
            const eDistSq = ex * ex + ez * ez;
            if (eDistSq < 2.25) {
              const ang = Math.atan2(ez, ex);
              const coveWarp = 1.0 + 0.065 * Math.sin(ang * 3.0 + lk.covePhase) + 0.035 * Math.cos(ang * 5.0 - lk.covePhase);
              const eDist = Math.sqrt(eDistSq) / coveWarp;
              if (eDist < 1.44) {
                const basinT = 1.0 - smoothstep(0.66, 1.42, eDist);
                let targetBedY = lk.waterY - (lk.bedDepthM || 2.8);
                if (lk.shoalIsland && eDist < 0.28) {
                  targetBedY = lerp(lk.waterY + 0.42, targetBedY, smoothstep(0.10, 0.28, eDist));
                }
                height = lerp(height, targetBedY, basinT);
                if (basinT * 0.9 > riverFactor) riverFactor = basinT * 0.9;
                if (eDist < 1.05 && height < lk.waterY - 0.05) {
                  waterY = lk.waterY;
                  isWater = true;
                }
              }
            }
          }
        }

        if (nRowRivers > 0 && distFromMillSq > 1296.0 && !isOcean && !isWater) {
          let minRiverDistSq = Infinity;
          let bestSeg = null;
          for (let i = 0; i < nRowRivers; i++) {
            const seg = rowRivers[i];
            if (wx < seg.minX || wx > seg.maxX) continue;
            const dSq = distSqToRiverSeg(wx, wz, seg);
            if (dSq < minRiverDistSq) {
              minRiverDistSq = dSq;
              bestSeg = seg;
            }
          }
          if (bestSeg !== null) {
            const bestHalfW = bestSeg.halfWidth;
            const maxRivReach = bestHalfW * 3.5 + 14.0;
            if (minRiverDistSq < maxRivReach * maxRivReach) {
              const minRiverDist = Math.sqrt(minRiverDistSq);
              const tProj = projectToSegT(wx, wz, bestSeg);
              const localWaterY = lerp(bestSeg.waterYA, bestSeg.waterYB, tProj);
              const gorgeInfluence = smoothstep(36.0, 54.0, Math.sqrt(distFromMillSq));
              const rf = (1.0 - smoothstep(bestHalfW * 0.5, bestHalfW + 12.5, minRiverDist)) * gorgeInfluence;
              if (rf > riverFactor) riverFactor = rf;

              const bedEv = this._evalRiverBedAndSandbar(
                wx,
                wz,
                minRiverDist,
                bestHalfW,
                localWaterY,
                bestSeg.hasSandbar,
                gorgeInfluence,
                height
              );
              height = bedEv.height;
              if (height < localWaterY - 0.06 && minRiverDist < bestHalfW + 1.2) {
                waterY = localWaterY;
                isWater = true;
                if (bestSeg.isPlungeWaterfall) isWaterfall = true;
              }
            }
          }
        }

        if (nRowRoads > 0) {
          let bestSeg = null;
          let bestScore = Infinity;
          let bestRatio = Infinity;
          for (let i = 0; i < nRowRoads; i++) {
            const seg = rowRoads[i];
            if (wx < seg.minX || wx > seg.maxX) continue;
            const ratioSq = distSqToRoadSeg(wx, wz, seg) * seg.invHalfWidthSq;
            if (ratioSq >= 4.84) continue;
            const ratio = Math.sqrt(ratioSq);
            const score = ratio <= 1.05 ? (ratio - seg.tierPriority * 0.35) : ratio;
            if (score < bestScore) {
              bestScore = score;
              bestRatio = ratio;
              bestSeg = seg;
            }
          }
          if (bestSeg !== null) {
            const segT = projectToSegT(wx, wz, bestSeg);
            const gradeTargetY = lerp(bestSeg.elevA, bestSeg.elevB, segT);
            const outerGradeW = smoothstep(32.0, 48.0, Math.sqrt(distFromMillSq));

            if (bestRatio < 1.55) {
              const rf = 1.0 - smoothstep(0.72, 1.48, bestRatio);
              const tierWeight =
                bestSeg.roadTier === ROAD_TIERS.IMPERIAL_HIGHWAY ? 1.0 :
                bestSeg.roadTier === ROAD_TIERS.WAGON_ROAD ? 0.78 :
                bestSeg.roadTier === ROAD_TIERS.COUNTRY_LANE ? 0.58 : 0.42;
              roadFactor = rf * tierWeight;
            }
            if (bestSeg.isBridgeSpan && bestRatio <= 1.12 && outerGradeW > 0.5) {
              hasBridge = true;
              roadFactor = Math.max(roadFactor, 0.94);
            } else if (outerGradeW > 0.02) {
              const shoulderSpan = bestSeg.roadTier === ROAD_TIERS.WILD_FOOTPATH ? 1.55 : 2.10;
              const shoulderFlatten = roadbedWeight(bestSeg, segT, bestRatio, shoulderSpan, outerGradeW);
              const flattenStrength = bestSeg.roadTier === ROAD_TIERS.WILD_FOOTPATH ? 0.62 : 0.88;
              height = lerp(height, gradeTargetY, shoulderFlatten * flattenStrength);
              cliffiness *= (1.0 - shoulderFlatten * 0.78);
              if (isWater && !isOcean && bestRatio < 1.18 && height >= waterY + 0.12) isWater = false;
            }
          }
        }

        for (let i = 0; i < nWilds; i++) {
          const site = cWilds[i];
          const d = Math.hypot(wx - site.x, wz - site.z);
          if (d < site.blendRadius) {
            const wb = 1.0 - smoothstep(site.radius * 0.7, site.blendRadius, d);
            height = lerp(height, site.baseY, wb);
            if (d < 4.5 && 0.58 * wb > roadFactor) roadFactor = 0.58 * wb;
          }
        }

        let anchorBlend = 0;
        for (let i = 0; i < nAnchors; i++) {
          const a = cAnchors[i];
          const dx = wx - a.x;
          const dz = wz - a.z;
          const dSq = dx * dx + dz * dz;
          if (dSq > a.blendRadius * a.blendRadius) continue;
          const d = Math.sqrt(dSq);

          if (a.id === 'anchor_mill_gorge') {
            const mg = this._evalMillGorge(wx, wz, height);
            const w = 1.0 - smoothstep(a.radius * 0.65, a.blendRadius, d);
            height = mg.height;
            cliffiness = Math.max(cliffiness * (1 - w), mg.cliffBoost);
            if (mg.hasBridge) hasBridge = true;
            if (mg.isWater || mg.isWaterfall) {
              waterY = mg.waterY;
              isWater = mg.isWater;
              isWaterfall = mg.isWaterfall;
            } else if (w > 0.5 && height >= WATER_LEVEL_Y + 0.1) {
              isWater = false;
            }
            if (mg.riverFactor > riverFactor) riverFactor = mg.riverFactor;
            if (mg.roadBoost > roadFactor) roadFactor = mg.roadBoost;
            if (w > anchorBlend) {
              anchorBlend = w;
              biome = a.biome;
            }
          } else {
            const w = 1.0 - smoothstep(a.radius * 0.72, a.blendRadius, d);
            const ev = this._evalSecondaryAnchor(a, wx, wz);
            height = lerp(height, ev.height, w);
            if (ev.bridgeY !== null && w > 0.5) hasBridge = true;
            roadFactor = lerp(roadFactor, ev.roadBoost, w);
            if (w > anchorBlend) {
              anchorBlend = w;
              biome = a.biome;
            }
            if ((a.id === 'anchor_sunken_abbey' || a.id === 'anchor_goblin_watch') && height < WATER_LEVEL_Y - 0.05) {
              isWater = true;
              waterY = WATER_LEVEL_Y;
            } else if (w > 0.65 && height >= WATER_LEVEL_Y + 0.15) {
              isWater = false;
            }
          }
        }

        if (nPads > 0) {
          const pe = this._evalLevelingPadsAt(
            wx,
            wz,
            cPads,
            height,
            cliffiness,
            roadFactor,
            isWater,
            isWaterfall,
            waterY
          );
          if (pe.applied) {
            height = pe.height;
            cliffiness = pe.cliffiness;
            roadFactor = pe.roadFactor;
            isWater = pe.isWater;
            isWaterfall = pe.isWaterfall;
          }
        }

        if (!biome) {
          biome = this._classifyNaturalBiome(wx, wz, height, moisture, riverFactor, beltShift);
        }

        const k = rowOut + gx;
        outH[k] = height;
        outW[k] = waterY;
        outRd[k] = roadFactor;
        outRv[k] = riverFactor;
        outCl[k] = cliffiness;
        outMo[k] = moisture;
        outFl[k] = (isWater ? 1 : 0) | (isWaterfall ? 2 : 0) | (hasBridge ? 4 : 0);
        outBi[k] = biome === BIOMES.ABYSSAL_CRAG ? 1 : biome === BIOMES.AUTUMN_OAK_WOOD ? 2 : 0;

        if (height > maxGroundM) maxGroundM = height;
      }
    }

    sharedGridOut.maxGroundM = maxGroundM;
    return sharedGridOut;
  }

  getAnchors(includeHidden = true) {
    return includeHidden ? this.anchors.slice() : this.anchors.filter((a) => !a.hiddenOnStart);
  }

  getAnchorById(id) {
    if (this.anchorMap.has(id)) return this.anchorMap.get(id);
    const canonicalHubId = resolveCanonicalHubId(id);
    if (canonicalHubId && this.anchorMap.has(canonicalHubId)) {
      return this.anchorMap.get(canonicalHubId);
    }
    return null;
  }

  getChunkFeatures(cx, cz) {
    const idx = this._chunkArrayIdx(cx, cz);
    if (idx < 0) {
      return { anchors: [], wildSites: [], lakes: [], roads: [], rivers: [], structures: [], ladders: [], levelingPads: [] };
    }
    return this._chunkIndex[idx];
  }

  getStructuresInChunk(cx, cz) {
    return this.getChunkFeatures(cx, cz).structures;
  }

  getAllLadders() {
    return this.ladders.slice();
  }

  getLaddersNear(wx, wz, radius = 8.0) {
    const rSq = radius * radius;
    return this.ladders.filter((l) => {
      const dx = l.x - wx;
      const dz = l.z - wz;
      return dx * dx + dz * dz <= rSq;
    });
  }

  _wrapCollisionBoxesArray(arr) {
    const target = Array.isArray(arr) ? arr : [];
    const self = this;
    return new Proxy(target, {
      set(obj, prop, value, receiver) {
        self._collisionHashDirty = true;
        return Reflect.set(obj, prop, value, receiver);
      },
      deleteProperty(obj, prop) {
        self._collisionHashDirty = true;
        return Reflect.deleteProperty(obj, prop);
      },
    });
  }

  _collisionBucketKey(gx, gz) {
    if (gx >= -32768 && gx <= 32767 && gz >= -32768 && gz <= 32767) {
      return (((gx + 32768) << 16) | ((gz + 32768) & 0xffff)) >>> 0;
    }
    return `${gx},${gz}`;
  }

  invalidateCollisionSpatialHash() {
    this._collisionHashDirty = true;
    this._collisionHashBuckets = null;
  }

  _ensureCollisionSpatialHash() {
    const boxes = Array.isArray(this.collisionBoxes) ? this.collisionBoxes : [];
    if (
      !this._collisionHashDirty &&
      this._collisionHashBuckets !== null &&
      this._collisionHashSource === this.collisionBoxes &&
      this._collisionHashIndexedCount === boxes.length
    ) {
      return this._collisionHashBuckets;
    }

    const buckets = new Map();
    const oversized = [];
    const invCell = 0.125; // 1 / 8.0m exact IEEE-754 power-of-two reciprocal

    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      if (!b) continue;
      const minX = Number(b.minX);
      const maxX = Number(b.maxX);
      const minZ = Number(b.minZ);
      const maxZ = Number(b.maxZ);
      if (
        !Number.isFinite(minX) ||
        !Number.isFinite(maxX) ||
        !Number.isFinite(minZ) ||
        !Number.isFinite(maxZ) ||
        minX > maxX ||
        minZ > maxZ
      ) {
        continue;
      }
      const gx0 = Math.floor(minX * invCell);
      const gx1 = Math.floor(maxX * invCell);
      const gz0 = Math.floor(minZ * invCell);
      const gz1 = Math.floor(maxZ * invCell);
      const spanCells = (gx1 - gx0 + 1) * (gz1 - gz0 + 1);
      if (spanCells > 4096) {
        oversized.push(b);
        continue;
      }
      for (let gz = gz0; gz <= gz1; gz++) {
        for (let gx = gx0; gx <= gx1; gx++) {
          const key = this._collisionBucketKey(gx, gz);
          let list = buckets.get(key);
          if (list === undefined) {
            list = [b];
            buckets.set(key, list);
          } else {
            list.push(b);
          }
        }
      }
    }

    if (this._collisionHashSource !== this.collisionBoxes && Array.isArray(this.collisionBoxes)) {
      this.collisionBoxes = this._wrapCollisionBoxesArray(this.collisionBoxes);
    }
    this._collisionHashBuckets = buckets;
    this._collisionHashOversized = oversized;
    this._collisionHashSource = this.collisionBoxes;
    this._collisionHashIndexedCount = boxes.length;
    this._collisionHashDirty = false;
    this._collisionHashBuildCount += 1;
    return buckets;
  }

  getCollisionSpatialHashStats() {
    const buckets = this._ensureCollisionSpatialHash();
    let maxBucketSize = 0;
    let totalEntries = 0;
    for (const list of buckets.values()) {
      totalEntries += list.length;
      if (list.length > maxBucketSize) maxBucketSize = list.length;
    }
    return {
      cellSizeM: this._collisionHashCellSizeM,
      boxCount: this._collisionHashIndexedCount,
      bucketCount: buckets.size,
      totalBucketRefs: totalEntries,
      maxBucketSize,
      oversizedCount: this._collisionHashOversized.length,
      buildCount: this._collisionHashBuildCount,
    };
  }

  queryCollisionBoxesNear(wx, wz, radiusM = 0, out = []) {
    out.length = 0;
    if (!Number.isFinite(wx) || !Number.isFinite(wz)) return out;
    const r = Math.max(0, Number(radiusM) || 0);
    const buckets = this._ensureCollisionSpatialHash();
    const invCell = 0.125;
    const gx0 = Math.floor((wx - r) * invCell);
    const gx1 = Math.floor((wx + r) * invCell);
    const gz0 = Math.floor((wz - r) * invCell);
    const gz1 = Math.floor((wz + r) * invCell);

    if (gx0 === gx1 && gz0 === gz1 && this._collisionHashOversized.length === 0) {
      const single = buckets.get(this._collisionBucketKey(gx0, gz0));
      if (single !== undefined) {
        for (let i = 0; i < single.length; i++) out.push(single[i]);
      }
      return out;
    }

    const seen = new Set();
    for (let gz = gz0; gz <= gz1; gz++) {
      for (let gx = gx0; gx <= gx1; gx++) {
        const list = buckets.get(this._collisionBucketKey(gx, gz));
        if (list === undefined) continue;
        for (let i = 0; i < list.length; i++) {
          const b = list[i];
          if (!seen.has(b)) {
            seen.add(b);
            out.push(b);
          }
        }
      }
    }
    for (let i = 0; i < this._collisionHashOversized.length; i++) {
      const b = this._collisionHashOversized[i];
      if (!seen.has(b)) {
        seen.add(b);
        out.push(b);
      }
    }
    return out;
  }

  _isBlockedByChapelShell(wx, wz, y = null) {
    const town = this.anchorMap.get('anchor_high_town');
    if (town) {
      const lx = wx - town.x;
      const lz = wz - town.z;
      const dChapel = boxSignedDist2D(wx, wz, town.x + 9.5, town.z - 23.0, town.x + 22.5, town.z - 6.0);
      const inChapelNave = lx >= 10.9 && lx <= 21.1 && lz >= -21.6 && lz <= -7.4;
      const inChapelDoor = lx >= 9.0 && lx <= 11.2 && lz >= -15.5 && lz <= -12.5;
      if (dChapel < 0 && !inChapelNave && !inChapelDoor) {
        if (y === null || y < 12.5) return true;
      }
    }
    return false;
  }

  isBlockedByWallLinearScan(wx, wz, y = null) {
    if (!Number.isFinite(wx) || !Number.isFinite(wz)) return false;
    for (let i = 0; i < this.collisionBoxes.length; i++) {
      const b = this.collisionBoxes[i];
      if (wx >= b.minX && wx <= b.maxX && wz >= b.minZ && wz <= b.maxZ) {
        if (y === null || (y >= b.minY - 0.3 && y <= b.maxY)) {
          return true;
        }
      }
    }
    return this._isBlockedByChapelShell(wx, wz, y);
  }

  isBlockedByWall(wx, wz, y = null) {
    if (!Number.isFinite(wx) || !Number.isFinite(wz)) return false;
    const buckets = this._ensureCollisionSpatialHash();
    const gx = Math.floor(wx * 0.125);
    const gz = Math.floor(wz * 0.125);
    const bucket = buckets.get(this._collisionBucketKey(gx, gz));
    if (bucket !== undefined) {
      for (let i = 0; i < bucket.length; i++) {
        const b = bucket[i];
        if (wx >= b.minX && wx <= b.maxX && wz >= b.minZ && wz <= b.maxZ) {
          if (y === null || (y >= b.minY - 0.3 && y <= b.maxY)) {
            return true;
          }
        }
      }
    }
    const oversized = this._collisionHashOversized;
    for (let i = 0; i < oversized.length; i++) {
      const b = oversized[i];
      if (wx >= b.minX && wx <= b.maxX && wz >= b.minZ && wz <= b.maxZ) {
        if (y === null || (y >= b.minY - 0.3 && y <= b.maxY)) {
          return true;
        }
      }
    }
    return this._isBlockedByChapelShell(wx, wz, y);
  }

  getSpawnPoints() {
    const mill = this.anchorMap.get('anchor_mill_gorge');
    const town = this.anchorMap.get('anchor_high_town');
    const abbey = this.anchorMap.get('anchor_sunken_abbey');
    const goblin = this.anchorMap.get('anchor_goblin_watch');
    const keep = this.anchorMap.get('anchor_faction_keep');
    const abyss = this.anchorMap.get('anchor_abyss_cathedral');

    return {
      partyArrival: [
        { role: 'fighter', nameZh: '凯伦·铁卫', x: -13.6, y: this.getWalkableHeightAt(-13.6, 8.8), z: 8.8, yaw: 2.35 },
        { role: 'wizard', nameZh: '伊莉丝·星语', x: -14.8, y: this.getWalkableHeightAt(-14.8, 9.8), z: 9.8, yaw: 2.35 },
        { role: 'ranger', nameZh: '洛林·风羽', x: -12.8, y: this.getWalkableHeightAt(-12.8, 10.4), z: 10.4, yaw: 2.25 },
        { role: 'cleric', nameZh: '布伦·晨锤', x: -14.4, y: this.getWalkableHeightAt(-14.4, 8.0), z: 8.0, yaw: 2.40 },
      ],
      npcs: [
        { id: 'npc_mill_blacksmith', role: 'blacksmith', nameZh: '铁匠杜尔甘', anchorId: mill.id, x: -14.5, y: 6.0, z: -4.2, yaw: 0.4 },
        { id: 'npc_mill_innkeeper', role: 'innkeeper', nameZh: '旅店老板玛格丽特', anchorId: mill.id, x: 15.2, y: 6.5, z: -1.8, yaw: -1.57 },
        { id: 'npc_bridge_warden', role: 'guard', nameZh: '巡桥卫兵哈罗德', anchorId: mill.id, x: -8.5, y: 5.5, z: 4.5, yaw: 1.57 },
        { id: 'npc_town_apothecary', role: 'apothecary', nameZh: '药剂师薇拉', anchorId: town.id, x: town.x - 15, y: 7.0, z: town.z - 6, yaw: 0.8 },
        { id: 'npc_town_chaplain', role: 'cleric', nameZh: '晨曦牧首奥尔登', anchorId: town.id, x: town.x + 12, y: 8.0, z: town.z - 14, yaw: -1.57 },
        { id: 'npc_abbey_scholar', role: 'scholar', nameZh: '古语学者塞巴斯蒂安', anchorId: abbey.id, x: abbey.x + 16, y: 5.5, z: abbey.z + 12, yaw: -2.2 },
        { id: 'npc_keep_commander', role: 'guard', nameZh: '白银统领瓦伦斯', anchorId: keep.id, x: keep.x, y: 8.5, z: keep.z - 8, yaw: 0 },
      ],
      encounters: [
        { id: 'enc_mill_ruin_goblin_1', role: 'goblin', variant: 'archer', anchorId: mill.id, x: -17.5, y: 9.5, z: -19.0, yaw: 0.3 },
        { id: 'enc_mill_ruin_goblin_2', role: 'goblin', variant: 'raider', anchorId: mill.id, x: -15.0, y: 9.5, z: -17.5, yaw: 0.6 },
        { id: 'enc_goblin_span_1', role: 'goblin', variant: 'raider', anchorId: goblin.id, x: goblin.x + 6, y: 6.0, z: goblin.z + 6, yaw: 0.7 },
        { id: 'enc_goblin_span_2', role: 'goblin', variant: 'archer', anchorId: goblin.id, x: goblin.x - 12, y: 9.5, z: goblin.z - 11, yaw: 0.5 },
        { id: 'enc_goblin_span_3', role: 'goblin', variant: 'raider', anchorId: goblin.id, x: goblin.x - 6, y: 6.0, z: goblin.z + 7, yaw: 0.2 },
        { id: 'enc_abbey_skel_1', role: 'skeleton', anchorId: abbey.id, x: abbey.x - 4, y: 2.75, z: abbey.z - 4, yaw: 0.9 },
        { id: 'enc_abbey_spore_1', role: 'spore', anchorId: abbey.id, x: abbey.x - 18, y: 4.0, z: abbey.z + 8, yaw: 1.2 },
        { id: 'enc_abyss_construct_1', role: 'construct', anchorId: abyss.id, x: abyss.x - 8, y: 11.5, z: abyss.z + 4, yaw: 0 },
        { id: 'enc_abyss_construct_2', role: 'construct', anchorId: abyss.id, x: abyss.x + 8, y: 11.5, z: abyss.z + 4, yaw: 0 },
        { id: 'boss_calamity_sovereign', role: 'calamity_sovereign', anchorId: abyss.id, x: abyss.x, y: 12.5, z: abyss.z - 14, yaw: 0 },
      ],
    };
  }

  /* ==========================================================================
   * 3K. 10-Archetype Voronoi Field & 80m~130m Colossal Boss Arenas
   * ======================================================================== */

  _buildMacroLandformField() {
    const vr = this.rng.fork('macro_landform_voronoi_v15');
    this._vorSeedX = new Float32Array(VORONOI_TOTAL);
    this._vorSeedZ = new Float32Array(VORONOI_TOTAL);
    this._vorArchIdx = new Uint8Array(VORONOI_TOTAL);
    this._vorPhase = new Float32Array(VORONOI_TOTAL);

    for (let gz = 0; gz < VORONOI_DIM; gz++) {
      for (let gx = 0; gx < VORONOI_DIM; gx++) {
        const idx = gz * VORONOI_DIM + gx;
        const cx = VORONOI_MIN_M + (gx + 0.18 + vr.next() * 0.64) * VORONOI_CELL_M;
        const cz = VORONOI_MIN_M + (gz + 0.18 + vr.next() * 0.64) * VORONOI_CELL_M;
        this._vorSeedX[idx] = cx;
        this._vorSeedZ[idx] = cz;
        this._vorPhase[idx] = vr.range(0, Math.PI * 2);

        let pool;
        if (cz < -480) {
          pool = [4, 2, 1, 5];
        } else if (cz > 520) {
          pool = [9, 3, 0, 6];
        } else if (cx < -380) {
          pool = [1, 8, 2, 6];
        } else if (cx > 380) {
          pool = [7, 5, 0, 3];
        } else {
          pool = [7, 0, 5, 6, 3, 1, 8, 4, 2, 9];
        }
        const pickIdx = (idx + Math.floor(vr.next() * pool.length)) % pool.length;
        this._vorArchIdx[idx] = pool[pickIdx];
      }
    }

    const ringIndices = [35, 42, 48, 88, 96, 138, 147, 192, 201, 212];
    for (let a = 0; a < 10; a++) {
      this._vorArchIdx[ringIndices[a] % VORONOI_TOTAL] = a;
    }
  }

  _computeVoronoiProtectionWeight(wx, wz, distOriginSq, wPlain) {
    const originRamp = smoothstep(115.0, 195.0, Math.sqrt(distOriginSq));
    if (originRamp <= 0.001) return 0.0;

    let minQuestClear = 1.0;
    for (let i = 1; i < 6; i++) {
      const qs = PROTECTED_MACRO_QUEST_SITES[i];
      const dx = wx - qs.x;
      const dz = wz - qs.z;
      const dSq = dx * dx + dz * dz;
      const outerR = qs.r + 36.0;
      if (dSq < outerR * outerR) {
        const w = smoothstep(qs.r * 0.85, outerR, Math.sqrt(dSq));
        if (w < minQuestClear) minQuestClear = w;
        if (minQuestClear <= 0.001) return 0.0;
      }
    }

    return originRamp * minQuestClear * (1.0 - wPlain * 0.85);
  }

  _evalVoronoiLandformCell(wx, wz) {
    const warpX = this.biomeBeltNoise.noise2D(wx * 0.0030 + 13.5, wz * 0.0030 - 9.2) * 38.0;
    const warpZ = this.biomeBeltNoise.noise2D(wx * 0.0030 - 27.1, wz * 0.0030 + 18.4) * 38.0;
    const qx = wx + warpX;
    const qz = wz + warpZ;

    const gxCenter = clamp(Math.floor((qx - VORONOI_MIN_M) * VORONOI_INV_CELL_M), 1, VORONOI_DIM - 2);
    const gzCenter = clamp(Math.floor((qz - VORONOI_MIN_M) * VORONOI_INV_CELL_M), 1, VORONOI_DIM - 2);

    let bestD1Sq = Infinity;
    let bestD2Sq = Infinity;
    let bestCell = 0;
    let secondCell = 0;

    for (let dz = -1; dz <= 1; dz++) {
      const row = (gzCenter + dz) * VORONOI_DIM;
      for (let dx = -1; dx <= 1; dx++) {
        const idx = row + (gxCenter + dx);
        const sx = qx - this._vorSeedX[idx];
        const sz = qz - this._vorSeedZ[idx];
        const dSq = sx * sx + sz * sz;
        if (dSq < bestD1Sq) {
          bestD2Sq = bestD1Sq;
          secondCell = bestCell;
          bestD1Sq = dSq;
          bestCell = idx;
        } else if (dSq < bestD2Sq) {
          bestD2Sq = dSq;
          secondCell = idx;
        }
      }
    }

    const d1 = Math.sqrt(bestD1Sq);
    const d2 = Math.sqrt(bestD2Sq);
    SCRATCH_VOR_EVAL.archIdx = this._vorArchIdx[bestCell];
    SCRATCH_VOR_EVAL.secondIdx = this._vorArchIdx[secondCell];
    SCRATCH_VOR_EVAL.edgeBlend = smoothstep(0.0, 48.0, d2 - d1);
    SCRATCH_VOR_EVAL.seedX = this._vorSeedX[bestCell];
    SCRATCH_VOR_EVAL.seedZ = this._vorSeedZ[bestCell];
    SCRATCH_VOR_EVAL.phase = this._vorPhase[bestCell];
    SCRATCH_VOR_EVAL.dist1 = d1;
    return SCRATCH_VOR_EVAL;
  }

  _isGrandArenaCandidateClear(wx, wz, rimRadiusM) {
    if (Math.hypot(wx, wz) < 310.0) return false;
    if (Math.abs(wx) > 1240.0 || Math.abs(wz) > 1220.0) return false;

    for (let i = 0; i < PROTECTED_MACRO_QUEST_SITES.length; i++) {
      const qs = PROTECTED_MACRO_QUEST_SITES[i];
      if (Math.hypot(wx - qs.x, wz - qs.z) < qs.r + rimRadiusM + 26.0) return false;
    }
    for (let i = 0; i < this.macroSettlementPlacements.length; i++) {
      const st = this.macroSettlementPlacements[i];
      if (Math.hypot(wx - st.x, wz - st.z) < st.blendRadius + rimRadiusM + 36.0) return false;
    }
    for (let i = 0; i < this.lakes.length; i++) {
      const lk = this.lakes[i];
      if (Math.hypot(wx - lk.x, wz - lk.z) < lk.maxR + rimRadiusM + 18.0) return false;
    }
    for (let i = 0; i < this.riverSegments.length; i++) {
      const seg = this.riverSegments[i];
      const pad = seg.halfWidth + rimRadiusM + 12.0;
      if (wx < seg.minX - pad || wx > seg.maxX + pad || wz < seg.minZ - pad || wz > seg.maxZ + pad) continue;
      if (distSqToRiverSeg(wx, wz, seg) < pad * pad) return false;
    }
    for (let i = 0; i < this._grandArenaSites.length; i++) {
      const prev = this._grandArenaSites[i];
      if (Math.hypot(wx - prev.x, wz - prev.z) < prev.blendRadiusM + rimRadiusM + 140.0) return false;
    }
    this._evalSeedNaturalTerrain(wx, wz, SCRATCH_NAT_EVAL);
    if (SCRATCH_NAT_EVAL.isOcean || SCRATCH_NAT_EVAL.isLava || SCRATCH_NAT_EVAL.height < SEA_LEVEL_Y + 0.85) {
      return false;
    }
    return true;
  }

  _buildMacroGrandArenaSites() {
    this._grandArenasEnabled = false;
    this._grandArenaSites = [];
    const ar = this.rng.fork('macro_grand_arenas_v15');

    const blueprints = [
      {
        id: 'grand_arena_frostspine_glacial_cirque',
        nameZh: '霜脊北境巨神冰斗环形决战谷',
        nameEn: 'Frostspine Titan Glacial Cirque Grand Arena',
        archetypeId: LANDFORMS.ALPINE_GLACIAL_CIRQUE,
        kingdomId: KINGDOMS.FROSTSPINE_NORTH,
        targetX: -360,
        targetZ: -920,
        diameterM: 116,
        rimHeightDeltaM: 3.4,
      },
      {
        id: 'grand_arena_cinder_caldera_colosseum',
        nameZh: '烬冠东渊熔岩台地黑曜巨环谷',
        nameEn: 'Cinder-Abyss Volcanic Basalt Colosseum',
        archetypeId: LANDFORMS.CALDERA_VOLCANIC_BASIN,
        kingdomId: KINGDOMS.FROSTSPINE_NORTH,
        targetX: 680,
        targetZ: -640,
        diameterM: 124,
        rimHeightDeltaM: 3.8,
      },
      {
        id: 'grand_arena_crowncrag_titan_plain',
        nameZh: '晨曦东境太古巨神开阔决战平原',
        nameEn: 'Crowncrag Ancient Titan Battlefield Expanse',
        archetypeId: LANDFORMS.ANCIENT_TITAN_PLAIN,
        kingdomId: KINGDOMS.CROWNCRAG_EAST,
        targetX: 615,
        targetZ: 120,
        diameterM: 128,
        rimHeightDeltaM: 0.9,
      },
      {
        id: 'grand_arena_emerald_travertine_sanctum',
        nameZh: '翠环东境喀斯特钙华天阶巨台',
        nameEn: 'Emerald Karst Travertine Grand Sanctuary Dais',
        archetypeId: LANDFORMS.STEPPED_LIMESTONE_TERRACES,
        kingdomId: KINGDOMS.CROWNCRAG_EAST,
        targetX: 1080,
        targetZ: 340,
        diameterM: 96,
        rimHeightDeltaM: 1.8,
      },
      {
        id: 'grand_arena_copperanvil_basalt_mesa',
        nameZh: '铜砧西岭断层高原孤山王座台',
        nameEn: 'Copper-Anvil High-Plateau Mesa Throne',
        archetypeId: LANDFORMS.BASALT_MESA_PLATEAU,
        kingdomId: KINGDOMS.COPPERANVIL_WEST,
        targetX: -840,
        targetZ: -520,
        diameterM: 110,
        rimHeightDeltaM: 2.6,
      },
      {
        id: 'grand_arena_redrock_butte_amphitheater',
        nameZh: '西境高山风蚀花岗方山斗技谷',
        nameEn: 'Wind-Carved Granite Butte Grand Amphitheater',
        archetypeId: LANDFORMS.WINDCARVED_BADLAND_BUTTES,
        kingdomId: KINGDOMS.COPPERANVIL_WEST,
        targetX: -940,
        targetZ: 510,
        diameterM: 98,
        rimHeightDeltaM: 2.9,
      },
      {
        id: 'grand_arena_goldensheaf_downs_bowl',
        nameZh: '金穗南境冲积旷野古战场舞台',
        nameEn: 'Goldensheaf Alluvial Expanse Grand Bowl',
        archetypeId: LANDFORMS.ROLLING_GOLDEN_DOWNS,
        kingdomId: KINGDOMS.GREYHARBOR_SOUTH,
        targetX: 50,
        targetZ: 580,
        diameterM: 106,
        rimHeightDeltaM: 1.4,
      },
      {
        id: 'grand_arena_greyharbor_headland_promontory',
        nameZh: '南岬望海海蚀断崖巨型誓约台',
        nameEn: 'South-Cape Sea-Cliff Headland Grand Arena',
        archetypeId: LANDFORMS.COASTAL_HEADLAND_FJORD_SHELF,
        kingdomId: KINGDOMS.GREYHARBOR_SOUTH,
        targetX: 530,
        targetZ: 740,
        diameterM: 88,
        rimHeightDeltaM: 2.1,
      },
    ];

    for (let i = 0; i < blueprints.length; i++) {
      const bp = blueprints[i];
      const arch = getLandformArchetypeById(bp.archetypeId);
      const diameterM = clamp(Math.round(bp.diameterM + ar.range(-4, 4)), 82, 130);
      const flatRadiusM = diameterM * 0.5;
      const rimRadiusM = flatRadiusM + 18.0;
      const blendRadiusM = rimRadiusM + 22.0;

      let chosenX = bp.targetX;
      let chosenZ = bp.targetZ;
      let arenaFound = false;
      for (let attempt = 0; attempt < 140; attempt++) {
        const spread = 60.0 + attempt * 3.2;
        const cx = Math.round(bp.targetX + ar.range(-spread, spread));
        const cz = Math.round(bp.targetZ + ar.range(-spread, spread));
        if (!this.isExcludedByHubProtectedZones(cx, cz, rimRadiusM + 14.0) && this._isGrandArenaCandidateClear(cx, cz, rimRadiusM)) {
          chosenX = cx;
          chosenZ = cz;
          arenaFound = true;
          break;
        }
      }
      if (!arenaFound && this.isExcludedByHubProtectedZones(chosenX, chosenZ, rimRadiusM + 14.0)) {
        for (let step = 1; step <= 120; step++) {
          const ang = step * 2.399963;
          const cx = Math.round(clamp(bp.targetX + Math.cos(ang) * (85 + step * 8), -1260, 1260));
          const cz = Math.round(clamp(bp.targetZ + Math.sin(ang) * (85 + step * 8), -1260, 1260));
          if (!this.isExcludedByHubProtectedZones(cx, cz, rimRadiusM + 14.0)) {
            chosenX = cx;
            chosenZ = cz;
            break;
          }
        }
      }

      const natCenter = this._sampleNaturalBase(chosenX, chosenZ);
      const baseY = Math.max(SEA_LEVEL_Y + 1.5, Math.round(natCenter.height * 4) * 0.25);
      const approachYaw = Math.atan2(-chosenZ, -chosenX);
      const phase = ar.range(0, Math.PI * 2);

      const site = {
        id: bp.id,
        nameZh: bp.nameZh,
        nameEn: bp.nameEn,
        archetypeId: arch.id,
        archetypeClassName: arch.className,
        archetypeNameZh: arch.nameZh,
        arenaStyle: arch.arenaStyle,
        kingdomId: bp.kingdomId,
        x: chosenX,
        z: chosenZ,
        baseY,
        diameterM,
        flatRadiusM,
        rimRadiusM,
        blendRadiusM,
        rimHeightDeltaM: bp.rimHeightDeltaM,
        approachYaw,
        phase,
        suitableForColossalBoss: diameterM >= 80,
        suitableForGrandCity: diameterM >= 96,
        minX: chosenX - blendRadiusM - 1.0,
        maxX: chosenX + blendRadiusM + 1.0,
        minZ: chosenZ - blendRadiusM - 1.0,
        maxZ: chosenZ + blendRadiusM + 1.0,
        _archetype: arch,
      };
      this._internZoneTag(site.id);
      this._grandArenaSites.push(site);
    }

    this._grandArenasEnabled = true;
    this._coarseReady.fill(0);
  }

  _applyGrandArenasToNatural(wx, wz, height, cliffiness, out) {
    const sites = this._grandArenaSites;
    for (let i = 0; i < sites.length; i++) {
      const s = sites[i];
      if (wx < s.minX || wx > s.maxX || wz < s.minZ || wz > s.maxZ) continue;
      const dx = wx - s.x;
      const dz = wz - s.z;
      const dist = Math.hypot(dx, dz);
      if (dist >= s.blendRadiusM) continue;
      if (s._archetype.shapeGrandArenaHeight(dx, dz, dist, s, height, cliffiness, out)) {
        out.landformCode = s._archetype.legacyLandformCode;
        return true;
      }
    }
    return false;
  }

  _findContainingGrandArenaFloor(wx, wz) {
    const sites = this._grandArenaSites;
    for (let i = 0; i < sites.length; i++) {
      const s = sites[i];
      if (wx < s.minX || wx > s.maxX || wz < s.minZ || wz > s.maxZ) continue;
      const dx = wx - s.x;
      const dz = wz - s.z;
      if (dx * dx + dz * dz <= s.flatRadiusM * s.flatRadiusM) {
        return s;
      }
    }
    return null;
  }

  getMacroGrandArenaSites() {
    return this._grandArenaSites.map((s) => {
      const centerSample = this.sampleMacro(s.x, s.z);
      return {
        id: s.id,
        nameZh: s.nameZh,
        nameEn: s.nameEn,
        archetypeId: s.archetypeId,
        archetypeClassName: s.archetypeClassName,
        archetypeNameZh: s.archetypeNameZh,
        arenaStyle: s.arenaStyle,
        kingdomId: s.kingdomId,
        x: s.x,
        z: s.z,
        baseY: centerSample.walkableY,
        diameterM: s.diameterM,
        flatRadiusM: s.flatRadiusM,
        rimRadiusM: s.rimRadiusM,
        blendRadiusM: s.blendRadiusM,
        rimHeightDeltaM: s.rimHeightDeltaM,
        approachYaw: s.approachYaw,
        biome: centerSample.biome,
        macroZone: centerSample.macroZone,
        suitableForColossalBoss: s.suitableForColossalBoss,
        suitableForGrandCity: s.suitableForGrandCity,
      };
    });
  }

  sampleLandformArchetypeAt(wx, wz) {
    const ve = this._evalVoronoiLandformCell(wx, wz);
    const hitArena = this._grandArenasEnabled ? this._findContainingGrandArenaFloor(wx, wz) : null;
    const arch = hitArena ? hitArena._archetype : LANDFORM_ARCHETYPE_INSTANCES[ve.archIdx];
    const secondArch = LANDFORM_ARCHETYPE_INSTANCES[ve.secondIdx];
    const s = this.sampleMacro(wx, wz);
    return {
      wx,
      wz,
      archetypeId: arch.id,
      className: arch.className,
      nameZh: arch.nameZh,
      nameEn: arch.nameEn,
      neighborArchetypeId: secondArch.id,
      cellInteriorBlend: ve.edgeBlend,
      cellSeedX: ve.seedX,
      cellSeedZ: ve.seedZ,
      arenaStyle: arch.arenaStyle,
      supportsGrandArena: arch.supportsGrandArena,
      elevationM: s.height,
      walkableY: s.walkableY,
      cliffiness: s.cliffiness,
      biome: s.biome,
      macroZone: s.macroZone,
      landform: s.landform,
    };
  }

  findOrSampleGrandArenaTerrain(x, z, requiredRadius = 42.0) {
    const qx = Number(x) || 0;
    const qz = Number(z) || 0;
    const reqR = clamp(Number(requiredRadius) || 42.0, 8.0, 90.0);

    const centerS = this.sampleMacro(qx, qz);
    const archInfo = this.sampleLandformArchetypeAt(qx, qz);

    let minY = centerS.height;
    let maxY = centerS.height;
    let cliffSum = centerS.cliffiness;
    let waterHits = (centerS.isWater || centerS.isLava) ? 1 : 0;
    let totalProbes = 1;

    for (let ring = 1; ring <= 2; ring++) {
      const rr = reqR * (ring * 0.5);
      const count = ring === 1 ? 8 : 12;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2;
        const ps = this.sampleMacro(qx + Math.cos(ang) * rr, qz + Math.sin(ang) * rr);
        if (ps.height < minY) minY = ps.height;
        if (ps.height > maxY) maxY = ps.height;
        cliffSum += ps.cliffiness;
        if (ps.isWater || ps.isLava) waterHits++;
        totalProbes++;
      }
    }

    const reliefM = maxY - minY;
    const meanCliffiness = cliffSum / totalProbes;
    const waterFraction = waterHits / totalProbes;
    const maxAllowedRelief = reqR >= 45 ? 2.4 : 1.85;
    const isSuitableInPlace = waterHits === 0 && reliefM <= maxAllowedRelief && meanCliffiness <= 0.36;

    let bestQualifying = null;
    let bestQualDist = Infinity;
    let largestFallback = null;
    let largestFallbackScore = -Infinity;

    for (let i = 0; i < this._grandArenaSites.length; i++) {
      const s = this._grandArenaSites[i];
      const d = Math.hypot(qx - s.x, qz - s.z);
      if (s.flatRadiusM >= reqR) {
        if (d < bestQualDist) {
          bestQualDist = d;
          bestQualifying = s;
        }
      }
      const score = s.flatRadiusM * 4.0 - d * 0.05;
      if (score > largestFallbackScore) {
        largestFallbackScore = score;
        largestFallback = s;
      }
    }

    const matched = bestQualifying || largestFallback;
    const distToMatchedM = matched ? Math.hypot(qx - matched.x, qz - matched.z) : Infinity;
    const isInsideGrandArena = Boolean(matched && distToMatchedM <= matched.flatRadiusM);
    const matchedCenterY = matched ? this.sampleMacro(matched.x, matched.z).walkableY : centerS.walkableY;

    const useInPlace = isInsideGrandArena || (isSuitableInPlace && distToMatchedM > reqR * 1.5);
    const recommendedStage = useInPlace && !isInsideGrandArena
      ? {
          source: 'local_natural_plain',
          siteId: null,
          nameZh: `${archInfo.nameZh}自适应开阔台地`,
          x: qx,
          y: Math.round(((centerS.height + maxY) * 0.5) * 4) * 0.25,
          z: qz,
          flatRadiusM: reqR,
          diameterM: reqR * 2.0,
          reliefM,
          archetypeId: archInfo.archetypeId,
          archetypeNameZh: archInfo.nameZh,
          arenaStyle: archInfo.arenaStyle,
          biome: centerS.biome,
        }
      : {
          source: 'grand_arena_site',
          siteId: matched ? matched.id : null,
          nameZh: matched ? matched.nameZh : archInfo.nameZh,
          x: matched ? matched.x : qx,
          y: matchedCenterY,
          z: matched ? matched.z : qz,
          flatRadiusM: matched ? matched.flatRadiusM : reqR,
          diameterM: matched ? matched.diameterM : reqR * 2.0,
          reliefM: isInsideGrandArena ? Math.min(reliefM, 0.45) : 0.25,
          archetypeId: matched ? matched.archetypeId : archInfo.archetypeId,
          archetypeNameZh: matched ? matched.archetypeNameZh : archInfo.nameZh,
          arenaStyle: matched ? matched.arenaStyle : archInfo.arenaStyle,
          biome: matched ? this.sampleMacro(matched.x, matched.z).biome : centerS.biome,
        };

    return {
      x: qx,
      z: qz,
      requiredRadius: reqR,
      requiredDiameterM: reqR * 2.0,
      isInsideGrandArena,
      distanceToArenaM: distToMatchedM,
      matchedArenaSite: matched
        ? {
            id: matched.id,
            nameZh: matched.nameZh,
            nameEn: matched.nameEn,
            archetypeId: matched.archetypeId,
            archetypeNameZh: matched.archetypeNameZh,
            arenaStyle: matched.arenaStyle,
            kingdomId: matched.kingdomId,
            x: matched.x,
            z: matched.z,
            baseY: matchedCenterY,
            diameterM: matched.diameterM,
            flatRadiusM: matched.flatRadiusM,
            rimRadiusM: matched.rimRadiusM,
          }
        : null,
      recommendedStage,
      localTerrainSample: {
        x: qx,
        z: qz,
        centerY: centerS.height,
        walkableY: centerS.walkableY,
        minY,
        maxY,
        reliefM,
        meanCliffiness,
        waterFraction,
        isSuitableInPlace,
        dominantArchetypeId: archInfo.archetypeId,
        dominantArchetypeNameZh: archInfo.nameZh,
        biome: centerS.biome,
      },
    };
  }

  getWorldSummary() {
    return {
      seed: this.seed,
      worldMode: this.worldMode,
      presetId: this.presetId,
      deepwellId: this.deepwellId,
      fixedCoreHubCount: this.fixedCoreHubs.length,
      worldSizeMeters: this.worldSize,
      worldHalfMeters: this.halfSize,
      chunkSizeMeters: this.chunkSize,
      chunksPerAxis: CHUNKS_PER_AXIS,
      voxelSizeMeters: this.voxelSize,
      waterLevelY: this.waterLevel,
      seaLevelY: this.seaLevel,
      snowlineElevationY: PERMANENT_SNOWLINE_Y,
      macroGeomorphologyZones: Object.values(MACRO_GEOMORPHOLOGY_ZONES),
      anchors: this.anchors.map((a) => ({
        id: a.id,
        nameZh: a.nameZh,
        nameEn: a.nameEn,
        x: a.x,
        z: a.z,
        baseY: a.baseY,
        biome: a.biome,
        discoveredOnStart: a.discoveredOnStart,
        questMarkedOnStart: a.questMarkedOnStart,
        hiddenOnStart: a.hiddenOnStart,
      })),
      royalCapitals: this.royalCapitals.map((c) => ({ id: c.id, nameZh: c.nameZh, x: c.x, y: c.y, z: c.z, macroZone: c.macroZone })),
      mediumTownCount: this.mediumTowns.length,
      smallVillageCount: this.smallVillages.length,
      neutralFactionCount: Object.keys(NEUTRAL_FACTION_MACRO_CATALOG).length,
      neutralEnclaveCount: this.neutralFactionEnclaves.length,
      territoryDomainCount: this.territoryNodes.length,
      hostileDomainCount: this.hostileFactionDomains.length,
      kingdoms: KINGDOM_LIST.map((k) => ({ id: k.id, nameZh: k.nameZh, nameEn: k.nameEn })),
      landformArchetypeCount: LANDFORM_ARCHETYPE_CLASSES.length,
      grandArenaCount: this._grandArenaSites.length,
      ladderCount: this.ladders.length,
      wildSiteCount: this.wildSites.length,
      lakeCount: this.lakes.length,
      roadCount: this.roads.length,
      outerBridgeCount: this.outerRoadBridges.length,
      levelingPadCount: this.levelingPads.length,
      labyrinthSurfaceEntranceCount: this.labyrinthSurfaceEntrances.length,
      labyrinthSurfaceEntrances: this.labyrinthSurfaceEntrances.map((e) => ({
        id: e.id,
        nameZh: e.nameZh,
        x: e.x,
        y: e.y,
        z: e.z,
        targetStratumFloor: e.targetStratumFloor,
        sagaThreadId: e.sagaThreadId,
        macroZone: e.macroZone,
      })),
      hydrologySummary: this.getHydrologyFeatureSummary(),
    };
  }

  getLabyrinthSurfaceEntrances() {
    return this.labyrinthSurfaceEntrances;
  }

  getLabyrinthSurfaceEntranceById(id) {
    return this.labyrinthSurfaceEntranceMap.get(String(id || '')) || null;
  }

  queryNearestLabyrinthEntrance(x, z, options = null) {
    if (x && typeof x === 'object') {
      return queryNearestLabyrinthEntrance(x.x, x.z, { ...(z && typeof z === 'object' ? z : {}), graph: this });
    }
    return queryNearestLabyrinthEntrance(x, z, { ...(options && typeof options === 'object' ? options : {}), graph: this });
  }

  /* ==========================================================================
   * Wave 8 L0 Fixed Core Hub Topology ("四城一港") & Unified Deepwell Network
   * ======================================================================== */

  _reserveL0FixedCoreHubs() {
    const fpRng = this.rng.fork('l0_grand_freeport_hub_v20');
    const tc = this._tectonics;
    const volc = this._volcano;

    const fpHard = [
      { x: 0, z: 0, minDist: 280 },
      { x: HOMESTEAD_RIVERBEND_CX, z: HOMESTEAD_RIVERBEND_CZ, minDist: 270 },
      { x: STARTER_GUILD_HALL_CX, z: STARTER_GUILD_HALL_CZ, minDist: 265 },
      { x: volc.cx, z: volc.cz, minDist: Math.max(180, volc.calderaRadiusM + 140) },
    ];
    for (let i = 0; i < this.royalCapitals.length; i++) {
      const cap = this.royalCapitals[i];
      fpHard.push({ x: cap.x, z: cap.z, minDist: 295 });
    }
    for (let i = 1; i < this.anchors.length; i++) {
      const a = this.anchors[i];
      fpHard.push({ x: a.x, z: a.z, minDist: (a.blendRadius || 60) + 135 });
    }

    const pt = this._solveNeutralEnclaveCausalSite(
      45,
      tc.southCoastBaseZ - 95,
      185,
      125,
      0.38,
      fpRng,
      fpHard,
      [],
      (_x, z, ev) => {
        const coastProximity = 165 - Math.abs(z - (tc.southCoastBaseZ - 85)) * 0.85;
        const safeElev = ev.height >= SEA_LEVEL_Y + 1.0 && ev.height <= SEA_LEVEL_Y + 10.5 ? 120 : -35;
        return coastProximity + safeElev - ev.cliffiness * 135 + (ev.macroZoneCode === 6 || ev.macroZoneCode === 0 ? 55 : 0);
      }
    ) || {
      x: 45,
      z: Math.round(clamp(tc.southCoastBaseZ - 95, 520, 980)),
      height: SEA_LEVEL_Y + 2.5,
      cliffiness: 0.12,
      moisture: 0.55,
      landform: LANDFORMS.COASTAL_BLUFF_CLIFF,
      macroZone: MACRO_GEOMORPHOLOGY_ZONES.OCEAN_COAST,
      coastalSubCode: 1,
    };

    const fpBaseY = Math.max(SEA_LEVEL_Y + 1.0, Math.round(pt.height * 4) * 0.25);
    this._freeportSite = {
      ...pt,
      baseY: fpBaseY,
      y: fpBaseY,
    };

    const placements = [
      {
        hubId: 'hub_grand_freeport',
        worldOrigin: { x: pt.x, y: fpBaseY, z: pt.z },
        worldYawRad: 0,
      },
      ...this.royalCapitals.map((cap) => ({
        hubId: cap.id,
        worldOrigin: { x: cap.x, y: cap.baseY, z: cap.z },
        worldYawRad: 0,
      })),
    ];

    this.hubTopology = new HubTopologyRegistry({
      seed: this.seed,
      presetId: this.presetId,
      worldMode: this.worldMode,
      deepwellId: this.deepwellId,
      placements,
    });
    this.fixedCoreHubs = this.hubTopology.listHubs();
    this.fixedCoreHubMap = new Map();
    for (const h of this.fixedCoreHubs) {
      this.fixedCoreHubMap.set(h.hubId, h);
      for (const leg of h.legacyIds) {
        this.fixedCoreHubMap.set(leg, h);
      }
    }
  }

  _finalizeL0HubNetworkBindings() {
    if (!this.hubTopology) return;
    this.hubTopology.bindSideDeepwellEntrances(this.labyrinthSurfaceEntrances);

    const seaLaneMap = {
      hub_grand_freeport: ['pelagic_lane_08', 'pelagic_lane_17', 'pelagic_lane_18'],
      capital_morningstar_dawncrest: ['pelagic_lane_01', 'pelagic_lane_17'],
      capital_emeraldbough_whitebirch: ['pelagic_lane_05'],
    };

    for (const hub of this.hubTopology.listHubs()) {
      const roadSet = new Set();
      const capNode = this.roadNodeMap.get(hub.hubId);
      if (capNode) {
        for (const rid of capNode.connectedRoadIds) roadSet.add(rid);
      }
      for (const leg of hub.legacyIds) {
        const legNode = this.roadNodeMap.get(leg);
        if (legNode) {
          for (const rid of legNode.connectedRoadIds) roadSet.add(rid);
        }
      }
      for (const rp of hub.worldRoadPorts) {
        const pNode = this.roadNodeMap.get(rp.portId);
        if (pNode && pNode.connectedRoadIds.length > 0) {
          rp.connectedRoadId = pNode.connectedRoadIds[0];
          for (const rid of pNode.connectedRoadIds) roadSet.add(rid);
        } else if (roadSet.size > 0) {
          rp.connectedRoadId = Array.from(roadSet)[0];
        }
      }
      hub.placement.connectedRoadIds = Array.from(roadSet);

      const lanes = seaLaneMap[hub.hubId] || [];
      hub.placement.connectedSeaLaneIds = lanes.slice();
      for (let i = 0; i < hub.worldHarborPorts.length; i++) {
        hub.worldHarborPorts[i].connectedSeaLaneIds = lanes.slice();
      }
      hub.placement.verifiedClearOfProceduralOverlap = true;
    }
  }

  getHubTopology() {
    return this.hubTopology;
  }

  getFixedCoreHubs() {
    return this.hubTopology ? this.hubTopology.listHubs() : [];
  }

  getFixedHubById(idOrAlias) {
    return this.hubTopology ? this.hubTopology.getHub(idOrAlias) : null;
  }

  _nudgeSiteOutsideL0Hubs(pt, targetX, targetZ, clearanceRadiusM, allowWater = false) {
    if (!this.isExcludedByHubProtectedZones(pt.x, pt.z, clearanceRadiusM)) {
      return pt;
    }
    const goldenAng = 2.399963229728653;
    for (let step = 1; step <= 260; step++) {
      const dist = 36.0 + step * 5.5;
      const ang = step * goldenAng;
      const cx = Math.round(clamp(targetX + Math.cos(ang) * dist, -1255, 1255));
      const cz = Math.round(clamp(targetZ + Math.sin(ang) * dist, -1255, 1255));
      if (Math.hypot(cx, cz) < 185.0) continue;
      if (this.isExcludedByHubProtectedZones(cx, cz, clearanceRadiusM)) continue;
      let tooCloseToCapital = false;
      for (let i = 0; i < this.royalCapitals.length; i++) {
        const cap = this.royalCapitals[i];
        if (Math.hypot(cx - cap.x, cz - cap.z) < Math.max(180.0, clearanceRadiusM + 145.0)) {
          tooCloseToCapital = true;
          break;
        }
      }
      if (tooCloseToCapital) continue;
      this._evalSeedNaturalTerrain(cx, cz, SCRATCH_NAT_EVAL);
      if (!allowWater && (SCRATCH_NAT_EVAL.isOcean || SCRATCH_NAT_EVAL.isLava || SCRATCH_NAT_EVAL.height < SEA_LEVEL_Y + 0.75)) {
        continue;
      }
      if (SCRATCH_NAT_EVAL.isLava) continue;
      return {
        ...pt,
        x: cx,
        z: cz,
        height: SCRATCH_NAT_EVAL.height,
        macroZone: MACRO_ZONE_CODE_TO_ID[SCRATCH_NAT_EVAL.macroZoneCode] || pt.macroZone,
      };
    }
    return pt;
  }

  isExcludedByHubProtectedZones(wx, wz, candidateRadiusM = 0, options = {}) {
    if (!this.hubTopology) return false;
    return this.hubTopology.isExcludedByProtectedZones(wx, wz, candidateRadiusM, options);
  }

  classifyTopologyLayerAt(wx, wz) {
    if (!this.hubTopology) return HUB_TOPOLOGY_LAYERS.L2_PROCEDURAL_OUTER;
    return this.hubTopology.classifyTopologyLayerAt(wx, wz, this.macroSettlementPlacements);
  }

  getDeepwellId() {
    return this.deepwellId;
  }

  getDeepwellNetwork() {
    return this.hubTopology ? this.hubTopology.getDeepwellTopology() : null;
  }
}

export function getSharedMacroWorldGraph(seed = 'CINDER-7042-GORGE') {
  return MacroWorldGraph.getShared(seed);
}

function _createLazyArrayProxy(builder) {
  const backing = [];
  let hydrated = false;
  const ensure = () => {
    if (!hydrated) {
      hydrated = true;
      const built = builder();
      backing.length = 0;
      if (Array.isArray(built)) {
        for (let i = 0; i < built.length; i++) backing.push(built[i]);
      }
    }
    return backing;
  };
  return new Proxy(backing, {
    get(target, prop) {
      ensure();
      const val = Reflect.get(target, prop, target);
      return typeof val === 'function' ? val.bind(target) : val;
    },
    has(target, prop) {
      ensure();
      return Reflect.has(target, prop);
    },
    ownKeys(target) {
      ensure();
      return Reflect.ownKeys(target);
    },
    getOwnPropertyDescriptor(target, prop) {
      ensure();
      return Reflect.getOwnPropertyDescriptor(target, prop);
    },
  });
}

function _createLazyObjectProxy(builder) {
  const backing = {};
  let hydrated = false;
  const ensure = () => {
    if (!hydrated) {
      hydrated = true;
      const built = builder();
      if (built && typeof built === 'object') {
        Object.assign(backing, built);
      }
    }
    return backing;
  };
  return new Proxy(backing, {
    get(target, prop) {
      ensure();
      const val = Reflect.get(target, prop, target);
      return typeof val === 'function' ? val.bind(target) : val;
    },
    has(target, prop) {
      ensure();
      return Reflect.has(target, prop);
    },
    ownKeys(target) {
      ensure();
      return Reflect.ownKeys(target);
    },
    getOwnPropertyDescriptor(target, prop) {
      ensure();
      return Reflect.getOwnPropertyDescriptor(target, prop);
    },
  });
}

// On-demand lazy canonical V18 Surface-to-Labyrinth Entrances & V8 TurboFan JIT warm-up (0 cold-import instantiations!)
let _canonicalJitPrimed = false;
let _cachedCanonicalEntrances = null;
function _getCanonicalLabyrinthGraph() {
  const g = MacroWorldGraph.getShared('cinder-crown-sword-coast');
  if (!_canonicalJitPrimed) {
    _canonicalJitPrimed = true;
    const tmp = { height: 0.0, waterY: 2.0, isWater: false, roadFactor: 0.0, riverFactor: 0.0, cliffiness: 0.15, moisture: 0.5, biome: 'autumn_oak_wood' };
    g.sampleMacroSurfaceInto(0.25, 4.5, tmp, false);
    g.sampleMacroSurfaceInto(26.0, 25.0, tmp, false);
    g.sampleMacroSurfaceInto(-24.5, 14.5, tmp, false);
    g.sampleMacroSurfaceInto(250.0, 425.0, tmp, false);
    g.sampleMacroSurfaceInto(220.0, 960.0, tmp, false);
    g.queryRoadAt(0.0, 4.5);
    g.getMacroBiomeAt(0.0, 0.0);
    g.getHostileAtmosphereInfluenceAt(920, -600);
    g.queryTerritoryInfluenceAt(245, 444);
    g.queryTerritoryInfluenceAt(0, 0);
    g.getTerritoryGroundBlendAt(260, 465);
    g.queryHydrologyAndMicroLandformAt(-340, -130);
    g.queryHydrologyAndMicroLandformAt(220, 740);
    g.clearMacroCache(false, true);
  }
  return g;
}

export const LABYRINTH_SURFACE_ENTRANCES = _createLazyArrayProxy(() => {
  if (!_cachedCanonicalEntrances) {
    _cachedCanonicalEntrances = _getCanonicalLabyrinthGraph().getLabyrinthSurfaceEntrances();
  }
  return _cachedCanonicalEntrances;
});

/**
 * Queries the nearest surface-to-labyrinth sunken ruin entrance & skylight shaft anchor to world (x, z).
 * Supports optional MacroWorldGraph instance or filter options ({ graph, targetStratumFloor, sagaThreadId, maxDistanceM }).
 */
export function queryNearestLabyrinthEntrance(x, z, graphOrOptions = null) {
  let qx = 0.0;
  let qz = 0.0;
  let opts = graphOrOptions;
  if (x && typeof x === 'object') {
    qx = +x.x || 0.0;
    qz = +x.z || 0.0;
    opts = z || graphOrOptions;
  } else {
    qx = +x || 0.0;
    qz = +z || 0.0;
  }

  let list = null;
  let filterFloor = null;
  let filterSaga = null;
  let maxDist = Infinity;

  if (opts) {
    if (Array.isArray(opts.labyrinthSurfaceEntrances)) {
      list = opts.labyrinthSurfaceEntrances;
    } else if (opts.graph && Array.isArray(opts.graph.labyrinthSurfaceEntrances)) {
      list = opts.graph.labyrinthSurfaceEntrances;
    } else if (opts.macroGraph && Array.isArray(opts.macroGraph.labyrinthSurfaceEntrances)) {
      list = opts.macroGraph.labyrinthSurfaceEntrances;
    }
    if (Number.isFinite(opts.targetStratumFloor)) filterFloor = Math.round(opts.targetStratumFloor);
    if (typeof opts.sagaThreadId === 'string' && opts.sagaThreadId.length > 0) filterSaga = opts.sagaThreadId;
    if (Number.isFinite(opts.maxDistanceM) && opts.maxDistanceM > 0) maxDist = opts.maxDistanceM;
  }
  if (!list) list = LABYRINTH_SURFACE_ENTRANCES;

  let best = null;
  let bestDist = Infinity;
  let bestMetricDist = Infinity;

  for (let i = 0; i < list.length; i++) {
    const ent = list[i];
    if (filterFloor !== null && ent.targetStratumFloor !== filterFloor) continue;
    if (filterSaga !== null && ent.sagaThreadId !== filterSaga) continue;
    const d = Math.hypot(qx - ent.x, qz - ent.z);
    if (d < bestDist) {
      bestDist = d;
      best = ent;
    }
  }

  if (!best || bestDist > maxDist) {
    return {
      found: false,
      entrance: null,
      site: null,
      id: null,
      nameZh: null,
      x: 0,
      y: 0,
      z: 0,
      rimY: 0,
      sunkenFloorY: 0,
      shaftMouthY: 0,
      distanceM: Infinity,
      metricDistanceM: Infinity,
      dx: 0,
      dz: 0,
      insideOuterBlend: false,
      insideCollarRim: false,
      insideSunkenPlaza: false,
      insideSkylightShaft: false,
      targetStratumFloor: null,
      targetStratumId: null,
      sagaThreadId: null,
      cameraViewpoint: null,
    };
  }

  bestMetricDist = evalLabyrinthCollarMetric(
    qx,
    qz,
    best.x,
    best.z,
    best.octagonal,
    best.phaseRad,
    best.sunkenPlazaRadiusM,
    best.rimRadiusM,
    best.blendM
  );

  return {
    found: true,
    entrance: best,
    site: best,
    id: best.id,
    nameZh: best.nameZh,
    x: best.x,
    y: best.y,
    z: best.z,
    rimY: best.rimY,
    sunkenFloorY: best.sunkenFloorY,
    shaftMouthY: best.shaftMouthY,
    distanceM: +bestDist.toFixed(3),
    metricDistanceM: +bestMetricDist.toFixed(3),
    dx: +(qx - best.x).toFixed(3),
    dz: +(qz - best.z).toFixed(3),
    insideOuterBlend: bestMetricDist <= best.blendRadiusM,
    insideCollarRim: bestMetricDist <= best.rimRadiusM,
    insideSunkenPlaza: bestMetricDist <= best.sunkenPlazaRadiusM,
    insideSkylightShaft: bestMetricDist <= best.skylightShaftRadiusM,
    targetStratumFloor: best.targetStratumFloor,
    targetStratumId: best.targetStratumId,
    sagaThreadId: best.sagaThreadId,
    cameraViewpoint: best.cameraViewpoint,
  };
}

/* ============================================================================
 * V19 R6-09: FIVE-DOMAIN CAUSAL TRANSPORT & GEOLOGICAL RESOURCE TOPOLOGY
 *   1. COACHING_POST_STAGECOACH_NETWORK (24 RegionalCoachingPostAndStables3D nodes:
 *      Royal Capitals + Medium Market Towns + Harbor Towns + Trunk Highway Relays;
 *      STRICTLY 0 small/remote villages connected to 4-wheel stagecoaches!)
 *   2. PELAGIC_SEA_LANE_EDGES (6 Coastal Harbors <-> 8 Offshore Pelagic Islands
 *      prevailing wind & ocean-current maritime graph)
 *   3. MINERAL_BELT_ZONES (24 geological mineral enrichment belts matching all 24 ores)
 *   4. SUBTERRANEAN_ENCLAVE_PORTALS (12 surface <-> sparse subterranean 4-faction portals)
 * ========================================================================== */

function _cardinalBearingZh(dx, dz) {
  // +X East, +Z South
  const deg = ((Math.atan2(dz, dx) * 180) / Math.PI + 360) % 360;
  if (deg >= 337.5 || deg < 22.5) return '正东';
  if (deg < 67.5) return '东南';
  if (deg < 112.5) return '正南';
  if (deg < 157.5) return '西南';
  if (deg < 202.5) return '正西';
  if (deg < 247.5) return '西北';
  if (deg < 292.5) return '正北';
  return '东北';
}

const _RURAL_STAGECOACH_RULE_ZH =
  '偏远小村仅通乡间泥土小路与古井杂货摊，不通大型四轮驿马车；旅人需骑马、牵毛驴或步行至最近中型集镇或官道大驿换乘班车。';

let _lazyStagecoachTopology = null;
function _ensureStagecoachTopology() {
  if (_lazyStagecoachTopology) return _lazyStagecoachTopology;
  const g = _getCanonicalLabyrinthGraph();
  const canonicalSettlements = g.macroSettlementPlacements || [];
  const settlementById = new Map(canonicalSettlements.map((s) => [s.id, s]));
  const _settlementCoord = (id, fbX, fbZ, fbY = 8.0) => {
    const s = settlementById.get(id);
    if (s) {
      return {
        x: Number(Number(s.x).toFixed(1)),
        y: Number(Number(s.y ?? g.getSurfaceElevation?.(s.x, s.z) ?? fbY).toFixed(1)),
        z: Number(Number(s.z).toFixed(1)),
      };
    }
    const sy = g.getSurfaceElevation ? g.getSurfaceElevation(fbX, fbZ) : fbY;
    return { x: fbX, y: Number(Number(sy ?? fbY).toFixed(1)), z: fbZ };
  };

  const stations = Object.freeze([
  // A. 4 Royal Capitals (Grand Central Coaching Terminals)
  Object.freeze({
    id: 'coach_cap_01_morningstar_dawncrest',
    settlementId: 'capital_morningstar_dawncrest',
    nameZh: '晨辉王都皇家车马总驿',
    shortName: '晨辉总驿',
    settlementTier: 'royal_capital',
    polityId: 'kingdom_morningstar',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    ..._settlementCoord('capital_morningstar_dawncrest', 238, 396, 8.5),
  }),
  Object.freeze({
    id: 'coach_cap_02_emeraldbough_whitebirch',
    settlementId: 'capital_emeraldbough_whitebirch',
    nameZh: '白桦银月王都林冠车马总驿',
    shortName: '白桦总驿',
    settlementTier: 'royal_capital',
    polityId: 'concord_emerald_bough',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    ..._settlementCoord('capital_emeraldbough_whitebirch', 922, 79, 14.0),
  }),
  Object.freeze({
    id: 'coach_cap_03_copperanvil_ironvein',
    settlementId: 'capital_copperanvil_ironvein',
    nameZh: '铁脉赤砧王都重轮车马总驿',
    shortName: '赤砧总驿',
    settlementTier: 'royal_capital',
    polityId: 'commonwealth_copperanvil',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    ..._settlementCoord('capital_copperanvil_ironvein', -631, 100, 18.0),
  }),
  Object.freeze({
    id: 'coach_cap_04_ironthorn_frostgate',
    settlementId: 'capital_ironthorn_frostgate',
    nameZh: '铁荆霜关重城御寒车马总驿',
    shortName: '霜关总驿',
    settlementTier: 'royal_capital',
    polityId: 'marches_ironthorn',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    ..._settlementCoord('capital_ironthorn_frostgate', -84, -730, 22.0),
  }),

  // B. 6 Medium Commercial Market Towns
  Object.freeze({
    id: 'coach_town_05_seagull_estuary',
    settlementId: 'town_seagull_estuary_harbor',
    nameZh: '白鸥海湾港镇客货车马驿',
    shortName: '白鸥镇驿',
    settlementTier: 'medium_town',
    polityId: 'kingdom_morningstar',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    ..._settlementCoord('town_seagull_estuary_harbor', 304, 715, 4.2),
  }),
  Object.freeze({
    id: 'coach_town_06_coralwatch_port',
    settlementId: 'town_coralwatch_sea_port',
    nameZh: '珊瑚望海商埠车马大驿站',
    shortName: '珊瑚埠驿',
    settlementTier: 'medium_town',
    polityId: 'concord_emerald_bough',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    ..._settlementCoord('town_coralwatch_sea_port', 717, 717, 4.5),
  }),
  Object.freeze({
    id: 'coach_town_07_cloudbreak_pass',
    settlementId: 'town_cloudbreak_pass_fortress',
    nameZh: '断云山隘要塞军商车马驿',
    shortName: '断云隘驿',
    settlementTier: 'medium_town',
    polityId: 'marches_ironthorn',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    ..._settlementCoord('town_cloudbreak_pass_fortress', -413, -339, 24.0),
  }),
  Object.freeze({
    id: 'coach_town_08_redcopper_mine',
    settlementId: 'town_redcopper_foothill_mine',
    nameZh: '赤铜山麓矿镇骡马转运驿',
    shortName: '赤铜镇驿',
    settlementTier: 'medium_town',
    polityId: 'commonwealth_copperanvil',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    ..._settlementCoord('town_redcopper_foothill_mine', -706, 410, 15.0),
  }),
  Object.freeze({
    id: 'coach_town_09_goldsheaf_ford',
    settlementId: 'town_goldsheaf_ford_market',
    nameZh: '晴川河津集镇通衢车马驿',
    shortName: '晴川津驿',
    settlementTier: 'medium_town',
    polityId: 'concord_emerald_bough',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    ..._settlementCoord('town_goldsheaf_ford_market', 414, -251, 11.0),
  }),
  Object.freeze({
    id: 'coach_town_10_galesteppe_hub',
    settlementId: 'town_galesteppe_plateau_hub',
    nameZh: '苍风高原商驿镇四轮大驿',
    shortName: '苍风商驿',
    settlementTier: 'medium_town',
    polityId: 'commonwealth_copperanvil',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    ..._settlementCoord('town_galesteppe_plateau_hub', -879, -247, 26.0),
  }),

  // C. 6 Coastal Harbor Port Commercial Stagecoach Termini
  Object.freeze({
    id: 'coach_port_11_seagull_royal_wharf',
    settlementId: 'harbor_01_seagull_estuary_port',
    nameZh: '白鸥王家商港海陆联运驿',
    shortName: '白鸥港驿',
    settlementTier: 'medium_town',
    polityId: 'kingdom_morningstar',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    x: 320,
    y: 3.2,
    z: 746,
  }),
  Object.freeze({
    id: 'coach_port_12_coralwatch_wharf',
    settlementId: 'harbor_02_coralwatch_emerald_wharf',
    nameZh: '珊瑚木栈港海陆车马驿',
    shortName: '珊瑚港驿',
    settlementTier: 'medium_town',
    polityId: 'concord_emerald_bough',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    x: 880,
    y: 3.2,
    z: 754,
  }),
  Object.freeze({
    id: 'coach_port_13_bellchannel_anchorage',
    settlementId: 'harbor_03_bellchannel_free_anchorage',
    nameZh: '圣钟自由港商团换马驿',
    shortName: '圣钟港驿',
    settlementTier: 'medium_town',
    polityId: 'kingdom_morningstar',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    x: -180,
    y: 3.4,
    z: 822,
  }),
  Object.freeze({
    id: 'coach_port_14_warmbay_foundry_pier',
    settlementId: 'harbor_04_warmbay_copperanvil_foundry_pier',
    nameZh: '暖湾铁栈煤港重车联运驿',
    shortName: '暖湾港驿',
    settlementTier: 'medium_town',
    polityId: 'commonwealth_copperanvil',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    x: -760,
    y: 3.6,
    z: 814,
  }),
  Object.freeze({
    id: 'coach_port_15_sunset_cove_jetty',
    settlementId: 'harbor_05_sunset_cove_west_jetty',
    nameZh: '落日西湾长栈官道车马驿',
    shortName: '落日湾驿',
    settlementTier: 'medium_town',
    polityId: 'marches_ironthorn',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    x: -1068,
    y: 3.5,
    z: 520,
  }),
  Object.freeze({
    id: 'coach_port_16_mistcape_wharf',
    settlementId: 'harbor_06_mistcape_northwest_wharf',
    nameZh: '雾角古码头西海邮传驿',
    shortName: '雾角港驿',
    settlementTier: 'medium_town',
    polityId: 'marches_ironthorn',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    x: -1194,
    y: 3.8,
    z: 240,
  }),

  // D. 8 Imperial Trunk-Highway Grand Relay Coaching Posts (0 villages!)
  Object.freeze({
    id: 'coach_relay_17_crossroads_south',
    settlementId: 'waystation_crossroads_coaching_inn_south',
    nameZh: '十字官道驿马车马大客栈',
    shortName: '十字大驿馆',
    settlementTier: 'highway_coaching_relay',
    polityId: 'kingdom_morningstar',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    x: 162,
    y: 6.8,
    z: 228,
  }),
  Object.freeze({
    id: 'coach_relay_18_north_grand_hostelry',
    settlementId: 'waystation_north_relay_grand_hostelry',
    nameZh: '北道行商换马饮水三楹大驿馆',
    shortName: '北道换马驿',
    settlementTier: 'highway_coaching_relay',
    polityId: 'marches_ironthorn',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    x: 80,
    y: 13.8,
    z: -230,
  }),
  Object.freeze({
    id: 'coach_relay_19_west_ridge_hostelry',
    settlementId: 'waystation_west_ridge_camel_hostelry',
    nameZh: '西岭盘山古道驼马大驿馆',
    shortName: '西岭驼马驿',
    settlementTier: 'highway_coaching_relay',
    polityId: 'commonwealth_copperanvil',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    x: -577,
    y: 27.7,
    z: -131,
  }),
  Object.freeze({
    id: 'coach_relay_20_east_forest_inn',
    settlementId: 'waystation_east_forest_coaching_inn',
    nameZh: '东森古橡商道四合车马大驿馆',
    shortName: '东森车马驿',
    settlementTier: 'highway_coaching_relay',
    polityId: 'concord_emerald_bough',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    x: 710,
    y: 14.3,
    z: 98,
  }),
  Object.freeze({
    id: 'coach_relay_21_millgorge_bridgehead',
    settlementId: 'relay_millgorge_central_turnpike',
    nameZh: '磨坊峡谷中轴石桥官道驿',
    shortName: '峡谷石桥驿',
    settlementTier: 'highway_coaching_relay',
    polityId: 'kingdom_morningstar',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    x: 34,
    y: 6.5,
    z: 36,
  }),
  Object.freeze({
    id: 'coach_relay_22_frostspine_south_gate',
    settlementId: 'relay_frostspine_south_pass',
    nameZh: '霜脊南麓风雪换轮大驿站',
    shortName: '霜脊南麓驿',
    settlementTier: 'highway_coaching_relay',
    polityId: 'marches_ironthorn',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    x: -62,
    y: 18.4,
    z: -492,
  }),
  Object.freeze({
    id: 'coach_relay_23_copper_gorge_turnpike',
    settlementId: 'relay_copper_gorge_turnpike',
    nameZh: '赤铜峡口条石官道换马驿',
    shortName: '赤铜峡口驿',
    settlementTier: 'highway_coaching_relay',
    polityId: 'commonwealth_copperanvil',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    x: -286,
    y: 14.2,
    z: 196,
  }),
  Object.freeze({
    id: 'coach_relay_24_emerald_south_post',
    settlementId: 'relay_emerald_south_turnpike',
    nameZh: '翠环南道樟木车马大驿站',
    shortName: '翠环南道驿',
    settlementTier: 'highway_coaching_relay',
    polityId: 'concord_emerald_bough',
    buildingArchetype: 'RegionalCoachingPostAndStables3D',
    allowsFourWheelStagecoach: true,
    x: 618,
    y: 9.6,
    z: 432,
  }),
]);

  const stationByKey = new Map();
  for (const st of stations) {
    stationByKey.set(st.id, st);
    if (st.settlementId) stationByKey.set(st.settlementId, st);
  }

  const _RAW_STAGECOACH_HIGHWAY_PAIRS = [
  ['coach_cap_01_morningstar_dawncrest', 'coach_relay_17_crossroads_south', 1.0],
  ['coach_relay_17_crossroads_south', 'coach_relay_21_millgorge_bridgehead', 1.0],
  ['coach_relay_21_millgorge_bridgehead', 'coach_relay_18_north_grand_hostelry', 1.08],
  ['coach_relay_18_north_grand_hostelry', 'coach_relay_22_frostspine_south_gate', 1.16],
  ['coach_relay_22_frostspine_south_gate', 'coach_cap_04_ironthorn_frostgate', 1.18],
  ['coach_relay_18_north_grand_hostelry', 'coach_town_09_goldsheaf_ford', 1.06],
  ['coach_town_09_goldsheaf_ford', 'coach_relay_20_east_forest_inn', 1.05],
  ['coach_relay_17_crossroads_south', 'coach_relay_20_east_forest_inn', 1.04],
  ['coach_relay_20_east_forest_inn', 'coach_cap_02_emeraldbough_whitebirch', 1.0],
  ['coach_cap_02_emeraldbough_whitebirch', 'coach_relay_24_emerald_south_post', 1.04],
  ['coach_cap_01_morningstar_dawncrest', 'coach_relay_24_emerald_south_post', 1.04],
  ['coach_relay_24_emerald_south_post', 'coach_town_06_coralwatch_port', 1.05],
  ['coach_town_06_coralwatch_port', 'coach_port_12_coralwatch_wharf', 1.0],
  ['coach_cap_01_morningstar_dawncrest', 'coach_town_05_seagull_estuary', 1.0],
  ['coach_town_05_seagull_estuary', 'coach_port_11_seagull_royal_wharf', 1.0],
  ['coach_town_05_seagull_estuary', 'coach_port_13_bellchannel_anchorage', 1.06],
  ['coach_town_05_seagull_estuary', 'coach_town_06_coralwatch_port', 1.05],
  ['coach_relay_21_millgorge_bridgehead', 'coach_relay_23_copper_gorge_turnpike', 1.08],
  ['coach_relay_23_copper_gorge_turnpike', 'coach_cap_03_copperanvil_ironvein', 1.10],
  ['coach_cap_03_copperanvil_ironvein', 'coach_relay_19_west_ridge_hostelry', 1.12],
  ['coach_relay_19_west_ridge_hostelry', 'coach_town_07_cloudbreak_pass', 1.18],
  ['coach_town_07_cloudbreak_pass', 'coach_relay_22_frostspine_south_gate', 1.18],
  ['coach_relay_19_west_ridge_hostelry', 'coach_town_10_galesteppe_hub', 1.12],
  ['coach_town_10_galesteppe_hub', 'coach_port_16_mistcape_wharf', 1.14],
  ['coach_port_16_mistcape_wharf', 'coach_port_15_sunset_cove_jetty', 1.10],
  ['coach_cap_03_copperanvil_ironvein', 'coach_town_08_redcopper_mine', 1.08],
  ['coach_town_08_redcopper_mine', 'coach_port_15_sunset_cove_jetty', 1.10],
  ['coach_town_08_redcopper_mine', 'coach_port_14_warmbay_foundry_pier', 1.06],
  ['coach_port_14_warmbay_foundry_pier', 'coach_port_13_bellchannel_anchorage', 1.08],
];

  const edges = Object.freeze(
    _RAW_STAGECOACH_HIGHWAY_PAIRS.map(([fromId, toId, terrainFactor], idx) => {
      const a = stationByKey.get(fromId);
      const b = stationByKey.get(toId);
      const euclidM = Math.hypot(b.x - a.x, b.z - a.z);
      // Paved imperial turnpike curvature factor 1.14x
      const distanceM = Math.round(euclidM * 1.14);
      // Four-wheel stagecoach cruise speed ~420m per quarter-shichen (~30 min), scaled by mountain terrainFactor
      const durationShichen = Number(Math.max(0.25, (distanceM / 680) * terrainFactor).toFixed(2));
      const durationMinutes = Math.max(15, Math.round(durationShichen * 120));
      const fareGold = Math.max(3, Math.round((2.5 + (distanceM / 185) * terrainFactor)));
      return Object.freeze({
        id: `stagecoach_edge_${String(idx + 1).padStart(2, '0')}`,
        fromId: a.id,
        toId: b.id,
        fromSettlementId: a.settlementId,
        toSettlementId: b.settlementId,
        distanceM,
        terrainFactor,
        durationShichen,
        durationMinutes,
        fareGold,
        roadStandard: 'imperial_paved_stagecoach_highway',
      });
    })
  );

  const adjacency = new Map();
  for (const st of stations) adjacency.set(st.id, []);
  for (const ed of edges) {
    adjacency.get(ed.fromId).push({ neighborId: ed.toId, edge: ed });
    adjacency.get(ed.toId).push({ neighborId: ed.fromId, edge: ed });
  }

  const network = Object.freeze({
    totalStations: stations.length,
    stations,
    edges,
    connectedVillageCount: 0,
    ruralInfrastructureRuleZh: _RURAL_STAGECOACH_RULE_ZH,
  });

  g.clearMacroCache(false, true);
  _lazyStagecoachTopology = {
    settlementById,
    stations,
    stationByKey,
    edges,
    adjacency,
    network,
  };
  return _lazyStagecoachTopology;
}

export const COACHING_POST_STAGECOACH_STATIONS_24 = _createLazyArrayProxy(
  () => _ensureStagecoachTopology().stations
);
export const COACHING_POST_STAGECOACH_EDGES = _createLazyArrayProxy(
  () => _ensureStagecoachTopology().edges
);
export const COACHING_POST_STAGECOACH_NETWORK = _createLazyObjectProxy(
  () => _ensureStagecoachTopology().network
);

export function checkSettlementStagecoachEligibility(settlementIdOrNode) {
  const rawId =
    typeof settlementIdOrNode === 'string'
      ? settlementIdOrNode
      : String(settlementIdOrNode?.id || settlementIdOrNode?._id || '');
  if (rawId.startsWith('village_')) {
    return {
      eligible: false,
      station: null,
      reasonZh: _RURAL_STAGECOACH_RULE_ZH,
    };
  }
  const topo = _ensureStagecoachTopology();
  const tier =
    typeof settlementIdOrNode === 'object' && settlementIdOrNode
      ? String(settlementIdOrNode.tier || settlementIdOrNode.scaleTier || settlementIdOrNode._scale?.scaleKey || '')
      : String(topo.settlementById.get(rawId)?.tier || '');
  if (
    tier === 'small_village' ||
    tier === 'village' ||
    tier === 'hamlet'
  ) {
    return {
      eligible: false,
      station: null,
      reasonZh: _RURAL_STAGECOACH_RULE_ZH,
    };
  }
  const st = topo.stationByKey.get(rawId) || null;
  if (!st) {
    return {
      eligible: false,
      station: null,
      reasonZh: '该地点未设四轮官道车马驿站，需前往邻近王都、商业集镇或官道大驿乘车。',
    };
  }
  return {
    eligible: true,
    station: st,
    reasonZh: '已接入四国官道四轮驿马车班车网。',
  };
}

const _STAGECOACH_HUB_ALIASES = Object.freeze({
  hub_grand_freeport: 'harbor_03_bellchannel_free_anchorage',
  enclave_caravan_greysail_cove_port: 'harbor_03_bellchannel_free_anchorage',
});

export function computeStagecoachRouteQuote(fromStationOrSettlementId, toStationOrSettlementId) {
  if (typeof fromStationOrSettlementId === 'string' && _STAGECOACH_HUB_ALIASES[fromStationOrSettlementId]) {
    fromStationOrSettlementId = _STAGECOACH_HUB_ALIASES[fromStationOrSettlementId];
  }
  if (typeof toStationOrSettlementId === 'string' && _STAGECOACH_HUB_ALIASES[toStationOrSettlementId]) {
    toStationOrSettlementId = _STAGECOACH_HUB_ALIASES[toStationOrSettlementId];
  }
  const fromCheck = checkSettlementStagecoachEligibility(fromStationOrSettlementId);
  const toCheck = checkSettlementStagecoachEligibility(toStationOrSettlementId);
  if (!fromCheck.eligible || !toCheck.eligible) {
    return {
      reachable: false,
      blockedByRuralRoadLimit: true,
      reasonZh: !fromCheck.eligible ? fromCheck.reasonZh : toCheck.reasonZh,
      totalDistanceM: 0,
      totalDurationShichen: 0,
      totalDurationMinutes: 0,
      totalFareGold: 0,
      pathStationIds: [],
      pathNamesZh: [],
    };
  }
  const startId = fromCheck.station.id;
  const goalId = toCheck.station.id;
  if (startId === goalId) {
    return {
      reachable: true,
      fromId: startId,
      toId: goalId,
      totalDistanceM: 0,
      totalDurationShichen: 0,
      totalDurationMinutes: 0,
      totalFareGold: 0,
      pathStationIds: [startId],
      pathNamesZh: [fromCheck.station.nameZh],
      segments: [],
    };
  }

  const topo = _ensureStagecoachTopology();
  const distMap = new Map();
  const prevMap = new Map();
  const visited = new Set();
  for (const st of topo.stations) distMap.set(st.id, Infinity);
  distMap.set(startId, 0);

  while (visited.size < topo.stations.length) {
    let u = null;
    let bestD = Infinity;
    for (const [k, d] of distMap.entries()) {
      if (!visited.has(k) && d < bestD) {
        bestD = d;
        u = k;
      }
    }
    if (!u || u === goalId) break;
    visited.add(u);
    for (const { neighborId, edge } of topo.adjacency.get(u) || []) {
      if (visited.has(neighborId)) continue;
      const cand = bestD + edge.distanceM;
      if (cand < distMap.get(neighborId)) {
        distMap.set(neighborId, cand);
        prevMap.set(neighborId, { prevId: u, edge });
      }
    }
  }

  if (!Number.isFinite(distMap.get(goalId))) {
    return { reachable: false, reasonZh: '驿路中断无法直通', pathStationIds: [] };
  }

  const pathStationIds = [];
  const segments = [];
  let cur = goalId;
  while (cur) {
    pathStationIds.unshift(cur);
    const step = prevMap.get(cur);
    if (!step) break;
    segments.unshift(step.edge);
    cur = step.prevId;
  }

  const totalDistanceM = segments.reduce((s, e) => s + e.distanceM, 0);
  const totalDurationShichen = Number(segments.reduce((s, e) => s + e.durationShichen, 0).toFixed(2));
  const totalDurationMinutes = segments.reduce((s, e) => s + e.durationMinutes, 0);
  // Multi-leg through-ticket slight discount (0.9x on multi-hop) kept grounded & reasonable
  const rawFare = segments.reduce((s, e) => s + e.fareGold, 0);
  const totalFareGold = Math.max(4, Math.round(segments.length > 1 ? rawFare * 0.88 : rawFare));

  return {
    reachable: true,
    fromId: startId,
    toId: goalId,
    totalDistanceM,
    totalDurationShichen,
    totalDurationMinutes,
    totalFareGold,
    segmentCount: segments.length,
    pathStationIds,
    pathNamesZh: pathStationIds.map((id) => topo.stationByKey.get(id)?.nameZh || id),
    segments,
  };
}

/* ----------------------------------------------------------------------------
 * 2. Coastal 6 Harbors <-> Offshore 8 Pelagic Islands Wind & Current Sea Lanes
 * -------------------------------------------------------------------------- */

export const PELAGIC_MARINE_NODES_14 = Object.freeze([
  // 6 Coastal Harbor Ports
  Object.freeze({ id: 'harbor_01_seagull_estuary_port', kind: 'coastal_harbor', nameZh: '白鸥海湾王家商港码头', shortName: '白鸥王家港', polityId: 'kingdom_morningstar', x: 320, y: 2.2, z: 746 }),
  Object.freeze({ id: 'harbor_02_coralwatch_emerald_wharf', kind: 'coastal_harbor', nameZh: '珊瑚望海翠环木栈港', shortName: '珊瑚木栈港', polityId: 'concord_emerald_bough', x: 880, y: 2.2, z: 754 }),
  Object.freeze({ id: 'harbor_03_bellchannel_free_anchorage', kind: 'coastal_harbor', nameZh: '圣钟海峡自由锚地栈桥', shortName: '圣钟自由港', polityId: 'kingdom_morningstar', x: -180, y: 2.2, z: 822 }),
  Object.freeze({ id: 'harbor_04_warmbay_copperanvil_foundry_pier', kind: 'coastal_harbor', nameZh: '暖湾矮人铁栈煤港', shortName: '暖湾铁栈港', polityId: 'commonwealth_copperanvil', x: -760, y: 2.4, z: 814 }),
  Object.freeze({ id: 'harbor_05_sunset_cove_west_jetty', kind: 'coastal_harbor', nameZh: '落日西湾礁石长栈', shortName: '落日礁长栈', polityId: 'marches_ironthorn', x: -1068, y: 2.2, z: 520 }),
  Object.freeze({ id: 'harbor_06_mistcape_northwest_wharf', kind: 'coastal_harbor', nameZh: '雾角西海捕鲸古码头', shortName: '雾角捕鲸港', polityId: 'marches_ironthorn', x: -1194, y: 2.3, z: 240 }),
  // 8 Offshore Pelagic Islands
  Object.freeze({ id: 'island_01_cliff_lighthouse_islet', kind: 'offshore_island', nameZh: '断崖古灯塔孤岛', shortName: '断崖灯塔岛', motif: 'lighthouse', x: -240, y: 8.5, z: 1120 }),
  Object.freeze({ id: 'island_02_coral_atoll_pearl_lagoon', kind: 'offshore_island', nameZh: '珊瑚环礁珍珠浅湾', shortName: '珊瑚珍珠礁', motif: 'coral_atoll', x: 640, y: 1.6, z: 1140 }),
  Object.freeze({ id: 'island_03_sunken_golden_galleon_reef', kind: 'offshore_island', nameZh: '沉没黄金商船暗礁区', shortName: '黄金沉船礁', motif: 'shipwreck_reef', x: 180, y: 1.2, z: 1290 }),
  Object.freeze({ id: 'island_04_sea_cave_smuggler_cove', kind: 'offshore_island', nameZh: '海蚀溶洞走私者藏船湾', shortName: '溶洞藏船湾', motif: 'sea_cave', x: -820, y: 2.0, z: 1160 }),
  Object.freeze({ id: 'island_05_volcanic_hotspring_blacksand', kind: 'offshore_island', nameZh: '火山温泉黑沙岛', shortName: '黑沙温泉岛', motif: 'volcanic_isle', x: -1360, y: 5.5, z: 960 }),
  Object.freeze({ id: 'island_06_chalk_cliff_seabird_roost', kind: 'offshore_island', nameZh: '远洋海鸟栖息白垩崖岛', shortName: '白垩海鸟崖', motif: 'chalk_cliff', x: 1080, y: 9.0, z: 1110 }),
  Object.freeze({ id: 'island_07_mist_elven_astrolabe_ruins', kind: 'offshore_island', nameZh: '迷雾古精灵航海星盘遗迹岛', shortName: '古星盘遗岛', motif: 'astrolabe_ruin', x: -1480, y: 4.5, z: 620 }),
  Object.freeze({ id: 'island_08_whaler_driftwood_supply_cay', kind: 'offshore_island', nameZh: '远洋捕鲸人与老渔夫浮木补给栈岛', shortName: '浮木补给岛', motif: 'supply_cay', x: -1460, y: 2.0, z: 310 }),
]);

const _MARINE_NODE_BY_ID = new Map(PELAGIC_MARINE_NODES_14.map((n) => [n.id, n]));
const _MARINE_SETTLEMENT_ALIASES = new Map([
  ['hub_grand_freeport', 'harbor_03_bellchannel_free_anchorage'],
  ['enclave_caravan_greysail_cove_port', 'harbor_03_bellchannel_free_anchorage'],
  ['fp_harbor_main_deepwater', 'harbor_03_bellchannel_free_anchorage'],
  ['fp_harbor_guest_ferry', 'harbor_03_bellchannel_free_anchorage'],
  ['fp_harbor_estate_charter', 'harbor_01_seagull_estuary_port'],
  ['capital_morningstar_dawncrest', 'harbor_01_seagull_estuary_port'],
  ['dc_harbor_river_barge', 'harbor_01_seagull_estuary_port'],
  ['town_seagull_estuary_harbor', 'harbor_01_seagull_estuary_port'],
  ['town_coralwatch_sea_port', 'harbor_02_coralwatch_emerald_wharf'],
  ['village_southbreeze_saltpan', 'harbor_01_seagull_estuary_port'],
]);

function _resolveMarineNodeId(rawId) {
  const key = typeof rawId === 'string' ? rawId.trim() : String(rawId?.id || '');
  if (!key) return null;
  if (_MARINE_NODE_BY_ID.has(key)) return key;
  if (_MARINE_SETTLEMENT_ALIASES.has(key)) return _MARINE_SETTLEMENT_ALIASES.get(key);
  for (const n of PELAGIC_MARINE_NODES_14) {
    if (n.id.startsWith(`${key}_`) || n.shortName === key || n.nameZh === key) return n.id;
  }
  return null;
}

const _RAW_PELAGIC_LANE_SPECS = [
  // Harbor <-> Offshore Island Pelagic Routes
  ['harbor_01_seagull_estuary_port', 'island_01_cliff_lighthouse_islet', '南洋信风暖流', 1.8, 'lateen_cutter'],
  ['harbor_01_seagull_estuary_port', 'island_02_coral_atoll_pearl_lagoon', '白鸥东南顺流', 1.6, 'lateen_cutter'],
  ['island_01_cliff_lighthouse_islet', 'island_03_sunken_golden_galleon_reef', '外洋暗礁急流', 2.4, 'armed_caravel'],
  ['island_02_coral_atoll_pearl_lagoon', 'island_03_sunken_golden_galleon_reef', '珍珠南旋洋流', 2.0, 'armed_caravel'],
  ['harbor_02_coralwatch_emerald_wharf', 'island_02_coral_atoll_pearl_lagoon', '翠环泻湖海风带', 1.5, 'lateen_cutter'],
  ['harbor_02_coralwatch_emerald_wharf', 'island_06_chalk_cliff_seabird_roost', '东洋白垩季风流', 1.9, 'armed_caravel'],
  ['island_02_coral_atoll_pearl_lagoon', 'island_06_chalk_cliff_seabird_roost', '东洋信风横流', 1.7, 'lateen_cutter'],
  ['harbor_03_bellchannel_free_anchorage', 'island_01_cliff_lighthouse_islet', '圣钟海峡涌流', 1.7, 'coastal_skiff'],
  ['harbor_03_bellchannel_free_anchorage', 'island_04_sea_cave_smuggler_cove', '海峡西折暗流', 2.1, 'lateen_cutter'],
  ['harbor_04_warmbay_copperanvil_foundry_pier', 'island_04_sea_cave_smuggler_cove', '暖湾蒸汽航道', 1.6, 'steam_paddle_barge'],
  ['island_04_sea_cave_smuggler_cove', 'island_05_volcanic_hotspring_blacksand', '黑沙地热暖流', 2.2, 'armed_caravel'],
  ['harbor_05_sunset_cove_west_jetty', 'island_05_volcanic_hotspring_blacksand', '落日西风洋流', 2.0, 'armed_caravel'],
  ['harbor_05_sunset_cove_west_jetty', 'island_07_mist_elven_astrolabe_ruins', '西海迷雾寒流', 2.3, 'armed_caravel'],
  ['harbor_06_mistcape_northwest_wharf', 'island_08_whaler_driftwood_supply_cay', '雾角捕鲸顺流', 1.5, 'coastal_skiff'],
  ['island_08_whaler_driftwood_supply_cay', 'island_07_mist_elven_astrolabe_ruins', '西洋星盘回流', 1.9, 'lateen_cutter'],
  // Coastal Cabotage Links connecting all 6 harbors seamlessly along the coastline
  ['harbor_02_coralwatch_emerald_wharf', 'harbor_01_seagull_estuary_port', '南岸近海沿岸流', 1.4, 'coastal_skiff'],
  ['harbor_01_seagull_estuary_port', 'harbor_03_bellchannel_free_anchorage', '圣钟近岸潮汐流', 1.4, 'coastal_skiff'],
  ['harbor_03_bellchannel_free_anchorage', 'harbor_04_warmbay_copperanvil_foundry_pier', '暖湾沿岸航道', 1.5, 'steam_paddle_barge'],
  ['harbor_04_warmbay_copperanvil_foundry_pier', 'harbor_05_sunset_cove_west_jetty', '西南海岬沿岸流', 1.7, 'lateen_cutter'],
  ['harbor_05_sunset_cove_west_jetty', 'harbor_06_mistcape_northwest_wharf', '西北雾岸顺岸流', 1.6, 'lateen_cutter'],
];

export const PELAGIC_SEA_LANE_EDGES = Object.freeze(
  _RAW_PELAGIC_LANE_SPECS.map(([fromId, toId, currentNameZh, currentKnots, recommendedVesselTier], idx) => {
    const a = _MARINE_NODE_BY_ID.get(fromId);
    const b = _MARINE_NODE_BY_ID.get(toId);
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const distanceM = Math.round(Math.hypot(dx, dz));
    const headingRad = Number(Math.atan2(dx, dz).toFixed(4));
    const estimatedVoyageShichen = Number(Math.max(0.3, distanceM / (440 + currentKnots * 75)).toFixed(2));
    return Object.freeze({
      id: `pelagic_lane_${String(idx + 1).padStart(2, '0')}`,
      fromId,
      toId,
      fromNameZh: a.nameZh,
      toNameZh: b.nameZh,
      distanceM,
      prevailingWindHeadingRad: headingRad,
      currentNameZh,
      oceanCurrentKnots: currentKnots,
      recommendedVesselTier,
      estimatedVoyageShichen,
    });
  })
);

const _MARINE_ADJ = new Map();
for (const n of PELAGIC_MARINE_NODES_14) _MARINE_ADJ.set(n.id, []);
for (const e of PELAGIC_SEA_LANE_EDGES) {
  _MARINE_ADJ.get(e.fromId).push({ neighborId: e.toId, edge: e, reverse: false });
  _MARINE_ADJ.get(e.toId).push({ neighborId: e.fromId, edge: e, reverse: true });
}

export function computePelagicSeaLaneRoute(rawFromMarineId, rawToMarineId) {
  const fromMarineId = _resolveMarineNodeId(rawFromMarineId);
  const toMarineId = _resolveMarineNodeId(rawToMarineId);
  if (!fromMarineId || !toMarineId || !_MARINE_NODE_BY_ID.has(fromMarineId) || !_MARINE_NODE_BY_ID.has(toMarineId)) {
    return { reachable: false, pathNodeIds: [], totalDistanceM: 0, totalVoyageShichen: 0 };
  }
  if (fromMarineId === toMarineId) {
    return { reachable: true, pathNodeIds: [fromMarineId], totalDistanceM: 0, totalVoyageShichen: 0, edges: [] };
  }
  const dist = new Map();
  const prev = new Map();
  const seen = new Set();
  for (const n of PELAGIC_MARINE_NODES_14) dist.set(n.id, Infinity);
  dist.set(fromMarineId, 0);

  while (seen.size < PELAGIC_MARINE_NODES_14.length) {
    let u = null;
    let best = Infinity;
    for (const [k, d] of dist.entries()) {
      if (!seen.has(k) && d < best) {
        best = d;
        u = k;
      }
    }
    if (!u || u === toMarineId) break;
    seen.add(u);
    for (const step of _MARINE_ADJ.get(u) || []) {
      if (seen.has(step.neighborId)) continue;
      const cand = best + step.edge.distanceM;
      if (cand < dist.get(step.neighborId)) {
        dist.set(step.neighborId, cand);
        prev.set(step.neighborId, { prevId: u, edge: step.edge });
      }
    }
  }

  if (!Number.isFinite(dist.get(toMarineId))) {
    return { reachable: false, pathNodeIds: [], totalDistanceM: 0, totalVoyageShichen: 0 };
  }
  const pathNodeIds = [];
  const edges = [];
  let cur = toMarineId;
  while (cur) {
    pathNodeIds.unshift(cur);
    const p = prev.get(cur);
    if (!p) break;
    edges.unshift(p.edge);
    cur = p.prevId;
  }
  return {
    reachable: true,
    fromId: fromMarineId,
    toId: toMarineId,
    pathNodeIds,
    pathNamesZh: pathNodeIds.map((id) => _MARINE_NODE_BY_ID.get(id)?.nameZh || id),
    totalDistanceM: edges.reduce((s, e) => s + e.distanceM, 0),
    totalVoyageShichen: Number(edges.reduce((s, e) => s + e.estimatedVoyageShichen, 0).toFixed(2)),
    edges,
  };
}

/* ----------------------------------------------------------------------------
 * 3. 24 Geological Mineral Enrichment Belts (MINERAL_BELT_ZONES)
 *    & 12 Surface <-> Sparse Subterranean Four-Faction Portals
 * -------------------------------------------------------------------------- */

export const MINERAL_BELT_ZONES = Object.freeze([
  Object.freeze({ id: 'belt_01_cuprite_copper', veinId: 'vein_cuprite_copper', nameZh: '赤铜山麓富铜矿带', shortName: '赤铜富矿带', oreNameZh: '赤铜原矿', category: 'metallic_ore', minPickaxeRank: 1, polityId: 'commonwealth_copperanvil', x: -678, y: 16.5, z: 368, beltRadiusM: 68, voxelIconId: 'tool_iron_pickaxe', rumorHintZh: '赤铜山麓露天岩壁遍布赤铜矿脉，铁镐即可开凿。' }),
  Object.freeze({ id: 'belt_02_cassiterite_tin', veinId: 'vein_cassiterite_tin', nameZh: '白鸥东岬花岗锡石带', shortName: '东岬锡矿带', oreNameZh: '锡石原矿', category: 'metallic_ore', minPickaxeRank: 1, polityId: 'kingdom_morningstar', x: 468, y: 9.2, z: 668, beltRadiusM: 62, voxelIconId: 'tool_iron_pickaxe', rumorHintZh: '白鸥湾东岸花岗海崖裸露锡石矿脉，合炼青铜必取此矿。' }),
  Object.freeze({ id: 'belt_03_hematite_iron', veinId: 'vein_hematite_iron', nameZh: '铁脉赤砧褐铁矿脊', shortName: '铁脉褐铁带', oreNameZh: '褐铁赤铁原矿', category: 'metallic_ore', minPickaxeRank: 1, polityId: 'commonwealth_copperanvil', x: -556, y: 19.4, z: 62, beltRadiusM: 74, voxelIconId: 'furn_blacksmith_iron_anvil', rumorHintZh: '赤砧王都东侧山脊富含高品位赤铁矿层。' }),
  Object.freeze({ id: 'belt_04_galena_sphalerite', veinId: 'vein_galena_sphalerite', nameZh: '断云山隘方铅闪锌带', shortName: '断云铅锌带', oreNameZh: '方铅闪锌矿', category: 'metallic_ore', minPickaxeRank: 2, polityId: 'marches_ironthorn', x: -348, y: 23.0, z: -292, beltRadiusM: 60, voxelIconId: 'tool_iron_pickaxe', rumorHintZh: '断云山隘灰岩裂隙伴生方铅与闪锌矿脉。' }),
  Object.freeze({ id: 'belt_05_native_silver', veinId: 'vein_native_silver', nameZh: '白桦北岭自然白银脉带', shortName: '北岭白银带', oreNameZh: '自然白银脉', category: 'metallic_ore', minPickaxeRank: 2, polityId: 'concord_emerald_bough', x: 862, y: 18.2, z: -168, beltRadiusM: 58, voxelIconId: 'tool_merchant_balance_scales', rumorHintZh: '白桦北岭石英岩缝间夹生自然银丝矿脉。' }),
  Object.freeze({ id: 'belt_06_auriferous_gold', veinId: 'vein_auriferous_quartz_gold', nameZh: '晴川上游砂金石英脉带', shortName: '晴川砂金带', oreNameZh: '砂金狗头金石英脉', category: 'metallic_ore', minPickaxeRank: 2, polityId: 'concord_emerald_bough', x: 352, y: 12.6, z: -312, beltRadiusM: 56, voxelIconId: 'tool_merchant_balance_scales', rumorHintZh: '晴川河津上游冲积砾石滩与白石英脉藏有狗头砂金。' }),
  Object.freeze({ id: 'belt_07_deepwell_mithril', veinId: 'vein_deepwell_mithril', nameZh: '霜脊冰斗深井秘银晶带', shortName: '霜脊秘银带', oreNameZh: '深井秘银晶脉', category: 'precious_alloy_ore', minPickaxeRank: 3, polityId: 'marches_ironthorn', x: -168, y: 29.5, z: -842, beltRadiusM: 54, voxelIconId: 'tool_iron_pickaxe', rumorHintZh: '铁荆霜关以北寒冰岩床深处闪烁银蓝秘银晶簇。' }),
  Object.freeze({ id: 'belt_08_mantle_orichalcum', veinId: 'vein_mantle_orichalcum', nameZh: '烬冠外环地幔山铜矿带', shortName: '外环山铜带', oreNameZh: '地幔山铜原石', category: 'precious_alloy_ore', minPickaxeRank: 3, polityId: 'marches_ironthorn', x: 742, y: 28.0, z: -518, beltRadiusM: 56, voxelIconId: 'furn_blacksmith_iron_anvil', rumorHintZh: '东北火山玄武裂谷边缘偶有赤金色地幔山铜涌出。' }),
  Object.freeze({ id: 'belt_09_anthracite_coal', veinId: 'vein_anthracite_coal', nameZh: '暖湾北坡无烟精煤矿层', shortName: '暖湾精煤带', oreNameZh: '无烟煤矿层', category: 'fuel_flux', minPickaxeRank: 1, polityId: 'commonwealth_copperanvil', x: -742, y: 11.4, z: 642, beltRadiusM: 70, voxelIconId: 'furn_blacksmith_iron_anvil', rumorHintZh: '暖湾矮人铁栈港北坡产出耐烧少烟的高炉精煤。' }),
  Object.freeze({ id: 'belt_10_limestone_flux', veinId: 'vein_limestone_flux', nameZh: '晨辉西郊台地石灰熔剂带', shortName: '西郊石灰带', oreNameZh: '石灰石岩脉', category: 'fuel_flux', minPickaxeRank: 1, polityId: 'kingdom_morningstar', x: 118, y: 8.8, z: 312, beltRadiusM: 66, voxelIconId: 'tool_whetstone_block', rumorHintZh: '晨辉西郊阶梯白岩盛产冶铁造渣用高纯石灰石。' }),
  Object.freeze({ id: 'belt_11_quartz_silica', veinId: 'vein_quartz_silica_sand', nameZh: '镜湖东滩高纯石英硅砂带', shortName: '镜湖硅砂带', oreNameZh: '石英硅砂脉', category: 'industrial_mineral', minPickaxeRank: 1, polityId: 'kingdom_morningstar', x: 146, y: 5.4, z: 512, beltRadiusM: 58, voxelIconId: 'furn_alchemy_distiller_table', rumorHintZh: '镜湖东岸洁白石英砂是烧制炼药玻璃瓶的绝佳原料。' }),
  Object.freeze({ id: 'belt_12_brimstone_sulfur', veinId: 'vein_native_brimstone_sulfur', nameZh: '火山黑沙硫磺喷气晶带', shortName: '火山硫晶带', oreNameZh: '天然硫磺晶', category: 'alchemy_mineral', minPickaxeRank: 2, polityId: 'marches_ironthorn', x: 648, y: 24.5, z: -612, beltRadiusM: 60, voxelIconId: 'furn_alchemy_distiller_table', rumorHintZh: '火山盆地外缘热泉气孔凝结金黄天然硫磺晶。' }),
  Object.freeze({ id: 'belt_13_cavern_saltpeter', veinId: 'vein_cavern_saltpeter_frost', nameZh: '沉钟喀斯特洞穴硝石带', shortName: '喀斯特硝带', oreNameZh: '洞穴硝石霜', category: 'alchemy_mineral', minPickaxeRank: 1, polityId: 'kingdom_morningstar', x: -242, y: 12.2, z: 386, beltRadiusM: 56, voxelIconId: 'tool_alchemy_mortar_pestle', rumorHintZh: '阴凉石灰岩溶洞壁面结满白霜状天然硝石。' }),
  Object.freeze({ id: 'belt_14_halite_rock_salt', veinId: 'vein_halite_rock_salt', nameZh: '南风海滨古盐丘岩盐带', shortName: '南风岩盐带', oreNameZh: '岩盐晶块', category: 'culinary_industrial', minPickaxeRank: 1, polityId: 'kingdom_morningstar', x: 548, y: 3.8, z: 772, beltRadiusM: 60, voxelIconId: 'tool_merchant_balance_scales', rumorHintZh: '南风盐田内侧干涸古泻湖隆起透明岩盐矿床。' }),
  Object.freeze({ id: 'belt_15_obsidian_seam', veinId: 'vein_obsidian_glass_seam', nameZh: '灰烬玄武台地黑曜岩脉', shortName: '玄武黑曜带', oreNameZh: '黑曜石岩脉', category: 'gem_pigment', minPickaxeRank: 2, polityId: 'marches_ironthorn', x: 528, y: 22.8, z: -548, beltRadiusM: 58, voxelIconId: 'tool_iron_pickaxe', rumorHintZh: '骤冷熔岩流断面裸露锋利如镜的黑曜石矿层。' }),
  Object.freeze({ id: 'belt_16_borax_evaporite', veinId: 'vein_borax_evaporite', nameZh: '苍风干盐湖天然硼砂带', shortName: '苍风硼砂带', oreNameZh: '天然硼砂晶脉', category: 'fuel_flux', minPickaxeRank: 1, polityId: 'commonwealth_copperanvil', x: -948, y: 24.8, z: -124, beltRadiusM: 62, voxelIconId: 'furn_alchemy_distiller_table', rumorHintZh: '西境高原干涸碱湖盛产金银焊接助熔硼砂。' }),
  Object.freeze({ id: 'belt_17_malachite_green', veinId: 'vein_malachite_green', nameZh: '翠环溪谷孔雀石翠染矿带', shortName: '翠谷孔雀石', oreNameZh: '孔雀石颜料矿', category: 'gem_pigment', minPickaxeRank: 1, polityId: 'concord_emerald_bough', x: 752, y: 14.6, z: 248, beltRadiusM: 56, voxelIconId: 'tool_alchemy_mortar_pestle', rumorHintZh: '铜矿氧化带产出浓绿条带孔雀石，可研上等绿染颜料。' }),
  Object.freeze({ id: 'belt_18_lapis_lazuli', veinId: 'vein_lapis_lazuli_blue', nameZh: '星陨北崖青金石群青矿带', shortName: '北崖青金石', oreNameZh: '青金石颜料矿', category: 'gem_pigment', minPickaxeRank: 2, polityId: 'marches_ironthorn', x: 224, y: 25.0, z: -684, beltRadiusM: 54, voxelIconId: 'tool_alchemy_mortar_pestle', rumorHintZh: '北境大理岩接触带嵌有洒金深蓝青金石。' }),
  Object.freeze({ id: 'belt_19_cinnabar_vermilion', veinId: 'vein_cinnabar_vermilion', nameZh: '赤岩风蚀柱辰砂朱红矿带', shortName: '赤岩朱砂带', oreNameZh: '朱砂辰砂矿', category: 'gem_pigment', minPickaxeRank: 2, polityId: 'commonwealth_copperanvil', x: -846, y: 19.6, z: 214, beltRadiusM: 56, voxelIconId: 'tool_alchemy_mortar_pestle', rumorHintZh: '西境红岩丹霞裂隙产出鲜红辰砂，炼丹制印皆宜。' }),
  Object.freeze({ id: 'belt_20_ochre_nodule', veinId: 'vein_ochre_nodule', nameZh: '麦风黄土坡赭石颜料带', shortName: '黄土赭石带', oreNameZh: '赭石颜料团块', category: 'gem_pigment', minPickaxeRank: 1, polityId: 'kingdom_morningstar', x: 468, y: 8.4, z: 368, beltRadiusM: 60, voxelIconId: 'tool_alchemy_mortar_pestle', rumorHintZh: '浅层红黄粘土层随处可掘温润赭石染粉团块。' }),
  Object.freeze({ id: 'belt_21_amethyst_geode', veinId: 'vein_amethyst_geode', nameZh: '银月晶洞紫水晶簇富集带', shortName: '银月紫晶带', oreNameZh: '紫水晶簇', category: 'crystal_gem', minPickaxeRank: 2, polityId: 'concord_emerald_bough', x: 964, y: 17.4, z: 212, beltRadiusM: 54, voxelIconId: 'tool_brass_compass', rumorHintZh: '东境玄武气孔晶洞内生长清透紫水晶簇。' }),
  Object.freeze({ id: 'belt_22_fluorite_glow', veinId: 'vein_fluorite_noctilucent', nameZh: '天镜幽谷夜光萤石晶带', shortName: '幽谷萤石带', oreNameZh: '萤石夜光晶', category: 'crystal_gem', minPickaxeRank: 2, polityId: 'commonwealth_copperanvil', x: -512, y: 21.0, z: -268, beltRadiusM: 56, voxelIconId: 'tool_storm_oil_lantern', rumorHintZh: '入夜后发出青绿柔光的萤石矿脉，可制地下冷光灯芯。' }),
  Object.freeze({ id: 'belt_23_imperial_topaz', veinId: 'vein_imperial_topaz', nameZh: '金穗花岗伟晶黄玉矿带', shortName: '金穗黄玉带', oreNameZh: '黄玉晶脉', category: 'crystal_gem', minPickaxeRank: 3, polityId: 'concord_emerald_bough', x: 568, y: 15.2, z: -128, beltRadiusM: 52, voxelIconId: 'tool_brass_compass', rumorHintZh: '花岗伟晶岩晶腔内孕育琥珀金黄宝石级黄玉。' }),
  Object.freeze({ id: 'belt_24_chalk_calcite', veinId: 'vein_chalk_calcite', nameZh: '珊瑚海崖白垩方解石层带', shortName: '海崖白垩带', oreNameZh: '白垩石层', category: 'industrial_mineral', minPickaxeRank: 1, polityId: 'concord_emerald_bough', x: 842, y: 6.8, z: 628, beltRadiusM: 64, voxelIconId: 'tool_whetstone_block', rumorHintZh: '东南海岸洁白白垩岩崖盛产粉笔灰浆与制陶方解石。' }),
]);

const _SUBTERRANEAN_FACTION_ASSIGNMENTS_12 = [
  { factionId: 'sunken_dynasty_wardens', factionNameZh: '沉没古朝守墓遗民与星轨观测团', enclaveId: 'sub_enclave_star_orrery_sanctum', transitKind: 'stepped_stone_stairwell' },
  { factionId: 'myconid_spore_grove_commune', factionNameZh: '荧光孢子蕈人静谧公社', enclaveId: 'sub_enclave_spore_resonance_altar', transitKind: 'tree_root_skylight_ramp' },
  { factionId: 'lantern_drifter_outcast_bazaar', factionNameZh: '提灯流放者与拾荒猎人暗河集市', enclaveId: 'sub_enclave_dark_river_wharf_bazaar', transitKind: 'underground_river_sluice' },
  { factionId: 'deepwell_dwarven_miners_guild', factionNameZh: '灰须深井矮人矿业行会', enclaveId: 'sub_enclave_geothermal_rail_hub', transitKind: 'mine_winch_elevator' },
  { factionId: 'myconid_spore_grove_commune', factionNameZh: '荧光孢子蕈人静谧公社', enclaveId: 'sub_enclave_violet_mushroom_commune', transitKind: 'karst_sinkhole_trail' },
  { factionId: 'lantern_drifter_outcast_bazaar', factionNameZh: '提灯流放者与拾荒猎人暗河集市', enclaveId: 'sub_enclave_drifter_hot_soup_camp', transitKind: 'coastal_sea_siphon_tunnel' },
  { factionId: 'deepwell_dwarven_miners_guild', factionNameZh: '灰须深井矮人矿业行会', enclaveId: 'sub_enclave_black_iron_repair_forge', transitKind: 'steam_rail_incline' },
  { factionId: 'sunken_dynasty_wardens', factionNameZh: '沉没古朝守墓遗民与星轨观测团', enclaveId: 'sub_enclave_sunken_archive_cloister', transitKind: 'spiral_watchtower_well' },
  { factionId: 'deepwell_dwarven_miners_guild', factionNameZh: '灰须深井矮人矿业行会', enclaveId: 'sub_enclave_geothermal_rail_hub', transitKind: 'golden_well_hoist' },
  { factionId: 'sunken_dynasty_wardens', factionNameZh: '沉没古朝守墓遗民与星轨观测团', enclaveId: 'sub_enclave_star_orrery_sanctum', transitKind: 'glacier_mirror_fissure' },
  { factionId: 'myconid_spore_grove_commune', factionNameZh: '荧光孢子蕈人静谧公社', enclaveId: 'sub_enclave_spore_resonance_altar', transitKind: 'leyline_crystal_rift' },
  { factionId: 'lantern_drifter_outcast_bazaar', factionNameZh: '提灯流放者与拾荒猎人暗河集市', enclaveId: 'sub_enclave_dark_river_wharf_bazaar', transitKind: 'caldera_cinder_vent' },
];

let _cachedSubterraneanPortals = null;
export const SUBTERRANEAN_ENCLAVE_PORTALS = _createLazyArrayProxy(() => {
  if (!_cachedSubterraneanPortals) {
    _cachedSubterraneanPortals = LABYRINTH_SURFACE_ENTRANCES.map((ent, idx) => {
      const fac = _SUBTERRANEAN_FACTION_ASSIGNMENTS_12[idx % _SUBTERRANEAN_FACTION_ASSIGNMENTS_12.length];
      const floor = Number(ent.targetStratumFloor || ((idx % 6) + 1));
      return Object.freeze({
        id: `sub_portal_${String(idx + 1).padStart(2, '0')}_${ent.id}`,
        surfaceEntranceId: ent.id,
        nameZh: ent.nameZh,
        x: ent.x,
        y: ent.y,
        z: ent.z,
        targetStratumFloor: floor,
        targetStratumId: ent.targetStratumId,
        subterraneanY: -floor * 16,
        subterraneanFactionId: fac.factionId,
        subterraneanFactionNameZh: fac.factionNameZh,
        connectedSubterraneanEnclaveId: fac.enclaveId,
        transitKind: fac.transitKind,
        sparseDensityRatioVsSurface: 0.23,
      });
    });
  }
  return _cachedSubterraneanPortals;
});

export function queryNearestCoachingPost(x, z) {
  const qx = Number(x) || 0;
  const qz = Number(z) || 0;
  let best = null;
  let bestD = Infinity;
  for (const st of COACHING_POST_STAGECOACH_STATIONS_24) {
    const d = Math.hypot(st.x - qx, st.z - qz);
    if (d < bestD) {
      bestD = d;
      best = st;
    }
  }
  return best
    ? {
        found: true,
        station: best,
        distanceM: Math.round(bestD),
        bearingZh: _cardinalBearingZh(best.x - qx, best.z - qz),
      }
    : { found: false, station: null, distanceM: Infinity, bearingZh: '' };
}

export function queryNearestHarborOrSeaLane(x, z, options = {}) {
  const qx = Number(x) || 0;
  const qz = Number(z) || 0;
  const harborsOnly = options.harborsOnly !== false;
  let best = null;
  let bestD = Infinity;
  for (const n of PELAGIC_MARINE_NODES_14) {
    if (harborsOnly && n.kind !== 'coastal_harbor') continue;
    const d = Math.hypot(n.x - qx, n.z - qz);
    if (d < bestD) {
      bestD = d;
      best = n;
    }
  }
  const outboundLanes = best
    ? PELAGIC_SEA_LANE_EDGES.filter((e) => e.fromId === best.id || e.toId === best.id)
    : [];
  return best
    ? {
        found: true,
        node: best,
        distanceM: Math.round(bestD),
        bearingZh: _cardinalBearingZh(best.x - qx, best.z - qz),
        outboundLanes,
      }
    : { found: false, node: null, distanceM: Infinity, bearingZh: '', outboundLanes: [] };
}

export function queryNearestMineralBeltZone(x, z, options = {}) {
  const qx = Number(x) || 0;
  const qz = Number(z) || 0;
  const filterVein = options.veinId ? String(options.veinId) : null;
  const filterCat = options.category ? String(options.category) : null;
  const maxRank = Number.isFinite(options.maxPickaxeRank) ? Number(options.maxPickaxeRank) : Infinity;

  let best = null;
  let bestD = Infinity;
  for (const bz of MINERAL_BELT_ZONES) {
    if (filterVein && bz.veinId !== filterVein) continue;
    if (filterCat && bz.category !== filterCat) continue;
    if (bz.minPickaxeRank > maxRank) continue;
    const d = Math.hypot(bz.x - qx, bz.z - qz);
    if (d < bestD) {
      bestD = d;
      best = bz;
    }
  }
  return best
    ? {
        found: true,
        mineralBelt: best,
        distanceM: Math.round(bestD),
        insideBelt: bestD <= best.beltRadiusM,
        bearingZh: _cardinalBearingZh(best.x - qx, best.z - qz),
      }
    : { found: false, mineralBelt: null, distanceM: Infinity, insideBelt: false, bearingZh: '' };
}

export function queryNearestSubterraneanPortal(x, z, options = {}) {
  const qx = Number(x) || 0;
  const qz = Number(z) || 0;
  const factionFilter = options.subterraneanFactionId ? String(options.subterraneanFactionId) : null;
  let best = null;
  let bestD = Infinity;
  for (const pt of SUBTERRANEAN_ENCLAVE_PORTALS) {
    if (factionFilter && pt.subterraneanFactionId !== factionFilter) continue;
    const d = Math.hypot(pt.x - qx, pt.z - qz);
    if (d < bestD) {
      bestD = d;
      best = pt;
    }
  }
  return best
    ? {
        found: true,
        portal: best,
        distanceM: Math.round(bestD),
        bearingZh: _cardinalBearingZh(best.x - qx, best.z - qz),
      }
    : { found: false, portal: null, distanceM: Infinity, bearingZh: '' };
}

/**
 * Unified 5-Domain NPC [打听风闻] & Atlas Compass Waypoint Query Helper.
 */
export function queryFiveDomainCompassRumorGuidance(x, z, topic = 'all', options = {}) {
  const coach = queryNearestCoachingPost(x, z);
  const harbor = queryNearestHarborOrSeaLane(x, z, options);
  const mineral = queryNearestMineralBeltZone(x, z, options);
  const subPortal = queryNearestSubterraneanPortal(x, z, options);

  let rumorZh = '';
  let primary = null;
  let compassBearingZh = '';
  let distanceM = 0;

  if ((topic === 'mineral' || topic === 'mineral_belt') && mineral.found) {
    primary = mineral.mineralBelt;
    compassBearingZh = mineral.bearingZh;
    distanceM = mineral.distanceM;
    rumorZh = `往${mineral.bearingZh}行约${mineral.distanceM}米便是${mineral.mineralBelt.nameZh}，${mineral.mineralBelt.rumorHintZh}`;
  } else if ((topic === 'harbor' || topic === 'maritime') && harbor.found) {
    primary = harbor.node;
    compassBearingZh = harbor.bearingZh;
    distanceM = harbor.distanceM;
    rumorZh = `往${harbor.bearingZh}走${harbor.distanceM}米可抵${harbor.node.nameZh}，由此可乘风扬帆前往外海八岛。`;
  } else if ((topic === 'subterranean' || topic === 'underdark') && subPortal.found) {
    primary = subPortal.portal;
    compassBearingZh = subPortal.bearingZh;
    distanceM = subPortal.distanceM;
    rumorZh = `往${subPortal.bearingZh}约${subPortal.distanceM}米处的${subPortal.portal.nameZh}连通地下第${subPortal.portal.targetStratumFloor}层${subPortal.portal.subterraneanFactionNameZh}。`;
  } else if (coach.found) {
    primary = coach.station;
    compassBearingZh = coach.bearingZh;
    distanceM = coach.distanceM;
    rumorZh = `最近官道车马驿在${coach.bearingZh}${coach.distanceM}米处的${coach.station.nameZh}，可搭乘四轮驿马车通往各王都与集镇。`;
  }

  return {
    primary,
    compassBearingZh,
    distanceM,
    nearestCoachingPost: coach,
    nearestCoastalHarbor: harbor,
    nearestMineralBelt: mineral,
    nearestSubterraneanPortal: subPortal,
    rumorZh,
  };
}

// Attach V19 5-domain topology accessors directly onto MacroWorldGraph.prototype
MacroWorldGraph.prototype.getCoachingPostStagecoachNetwork = function getCoachingPostStagecoachNetwork() {
  return COACHING_POST_STAGECOACH_NETWORK;
};
MacroWorldGraph.prototype.computeStagecoachRouteQuote = function computeStagecoachRouteQuoteMethod(fromId, toId) {
  return computeStagecoachRouteQuote(fromId, toId);
};
MacroWorldGraph.prototype.getPelagicSeaLaneEdges = function getPelagicSeaLaneEdges() {
  return PELAGIC_SEA_LANE_EDGES;
};
MacroWorldGraph.prototype.computePelagicSeaLaneRoute = function computePelagicSeaLaneRouteMethod(fromId, toId) {
  return computePelagicSeaLaneRoute(fromId, toId);
};
MacroWorldGraph.prototype.getMineralBeltZones = function getMineralBeltZones() {
  return MINERAL_BELT_ZONES;
};
MacroWorldGraph.prototype.queryNearestMineralBeltZone = function queryNearestMineralBeltZoneMethod(x, z, opts) {
  return queryNearestMineralBeltZone(x, z, opts);
};
MacroWorldGraph.prototype.getSubterraneanEnclavePortals = function getSubterraneanEnclavePortals() {
  return SUBTERRANEAN_ENCLAVE_PORTALS;
};
MacroWorldGraph.prototype.queryNearestSubterraneanPortal = function queryNearestSubterraneanPortalMethod(x, z, opts) {
  return queryNearestSubterraneanPortal(x, z, opts);
};
MacroWorldGraph.prototype.queryFiveDomainCompassRumorGuidance = function queryFiveDomainCompassRumorGuidanceMethod(x, z, topic, opts) {
  return queryFiveDomainCompassRumorGuidance(x, z, topic, opts);
};

export default MacroWorldGraph;
