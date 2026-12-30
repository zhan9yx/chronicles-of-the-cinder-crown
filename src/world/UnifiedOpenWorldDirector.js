/**
 * src/world/UnifiedOpenWorldDirector.js
 * Chronicles of the Cinder Crown (《烬冠之门》) — V18 Grand Causal Open-World & Subterranean Ecology Director
 *
 * Unifies:
 *   1. 18-Location Fixed Master Continent Atlas + 20 Causally Grounded Four-Kingdom Settlements
 *      (ContinentKingdomDirector3D aligned with MacroWorldGraph across 8 Non-Grid Urban Plan Morphologies
 *      and 3 Development Grading Tiers) with full continent-wide 3D skyriding bounds [-1385..+1385, -18..+280, -1385..+1385].
 *   2. 5 Hostile Faction Dark Domains & 16 Polymorphic Dark Stronghold / Siege Camp / Roadblock Archetypes
 *      (HostileDomainDirector3D) with real-time spatial chiaroscuro atmosphere evaluation driving
 *      AtmosphereAndWeather3D / SeasonsAndDynamicWeather3D.setRegionalAtmosphereInfluence,
 *      SceneRenderer3D.setRegionalMoodGrading, GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHostileSurfaceGloom,
 *      ProceduralFantasyAudio.setHostileAudioTension, and getCurrentHostileDomainStatus() HUD alerts.
 *   3. 18 Causal Roadside & Scenic Architecture Archetypes (ScenicArchitectureDirector3D: triple-arch stone
 *      bridges, covered bridges, suspension bridges, southern ocean lighthouses, deepwater sailing wharves,
 *      crossroads coaching inns, fortified mountain pass tollgates, ruined imperial aqueducts, hilltop
 *      rotating windmills, alpine refuge cabins, volcanic forge shrines) with full deck walkability.
 *   4. Live 4-Tier Road Caravan Traffic (LiveRoadCaravanTrafficDirector3D: 4 Polity Horse-Drawn Wagons +
 *      2~3 Grey-Eared Pack Donkey Trains with hailNearbyConvoy & hireOrPurchaseTransportBeast proxies),
 *      plus precision MacroWorldGraph water/sea-level/surface grounding for all 7 Regional Fishing Pier
 *      Archetypes, 3D Master Blacksmith Forges, and 3D Sword Coast Trade Guild Waystations.
 *   5. Global Dynamic Zero-Clipping Exclusion Matrix synchronizing all far-distance 8-morphology cities,
 *      3D Guild Halls, 3D Blacksmith Forges, 3D Trade Waystations, 18 Scenic Bridges/Lighthouses/Wharves,
 *      16 Hostile Dark Strongholds, and 20 Wilderness Encounter Arenas / 100m Grand Battlegrounds into
 *      InstancedMicroFoliage3D.setDynamicArenaExclusionZones and FarHorizonTerrainSkirt3D.
 *
 * Coordinate Contract:
 *   Right-handed Three.js 3D space: +Y is UP, +X is East, +Z is South.
 *   ZERO Unicode emojis anywhere. ZERO spaced middle-dots anywhere.
 */

import * as THREE from 'three';
import { createAmbientTemperature } from './AmbientTemperature.js';
import {
  MacroWorldGraph,
  KINGDOM_DEFINITIONS,
  WORLD_HALF_M,
  CHUNKS_PER_AXIS,
  WATER_LEVEL_Y,
  SEA_LEVEL_Y,
  MACRO_GEOMORPHOLOGY_ZONES,
  LABYRINTH_SURFACE_ENTRANCES,
  queryNearestLabyrinthEntrance,
} from './MacroWorldGraph.js';
import {
  ChunkStreamer3D,
  NavGrid3D,
  TERRAIN_VOXEL_SIZE,
} from './MicroVoxelDioramaBuilder.js';
import { HeroicMiniatureSculptor3D } from './HeroicMiniatureSculptor3D.js';
import {
  NATURAL_BIOMES,
  buildGeologicalWonderMesh,
} from './expansions/NaturalBiomesAndWonders.js';
import { createWonderWorld } from './wonders/WonderWorld.js';
import {
  SETTLEMENTS_GROUP_A,
  updateSettlementGroupAnimations,
} from './expansions/SettlementsAndArchitectureA.js';
import { STRONGHOLDS_GROUP_B } from './expansions/StrongholdsAndDungeonsB.js';
import {
  CREATURE_SCULPT_CATALOG,
  CreatureSculptFactory,
} from './expansions/CreatureAndMonsterSculpts.js';
import { applyRacial3DVoxelMorph } from '../rules/expansions/PlayableRacesAndMorphs.js';
import {
  SWORD_COAST_FACTIONS,
  FactionWorldSimulator,
} from '../factions/FactionTerritoriesAndDiplomacy.js';
import {
  MicroVoxelVolume,
  buildVoxelMeshGroup,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  GLOBAL_VOXEL_LIGHTING_UNIFORMS,
  updateVoxelWeatherShaderUniforms,
  getVoxelWeatherShaderUniforms,
  sampleMultiLayerWaterSurfaceAt,
  injectDynamicWaterRippleImpulse,
} from '../engine/VoxelMesherAndShaders.js';
import {
  FarHorizonTerrainSkirt3D,
  DistantHorizonsVoxelLOD3D,
  ProceduralRoadsideDirector3D,
  ROADSIDE_POI_ARCHETYPES,
  DISTANT_HORIZONS_CELLS_PER_CHUNK,
  DISTANT_HORIZONS_DEFAULT_CONFIG,
  DISTANT_HORIZONS_QUALITY_PRESETS,
  HORIZON_REANCHOR_THRESHOLD_M,
  HORIZON_ANCHOR_SNAP_M,
} from './ContinuousHorizonAndRoadside3D.js';
import {
  ContinentKingdomDirector3D,
  KINGDOM_POLITIES,
  KINGDOM_POLITY_IDS,
  SETTLEMENT_TYPES,
  PROSPERITY_STATES,
  URBAN_PLAN_MORPHOLOGY_IDS,
  URBAN_PLANNING_TIERS,
  getKingdomPolity,
  getLoadedSettlementExclusionBoxes,
  getLoadedSettlementGuildHalls,
  BUILTIN_96_SETTLEMENT_SEED_CATALOG,
  findNearestSettlementServiceAnchor,
} from './ProceduralKingdomsAndSettlements3D.js';
import * as CorrelatedNpcModule from './CorrelatedNpcAndEnemyGenerator3D.js';
import {
  populateContinentNpcsAndEnemies,
  generateCorrelatedNpc,
  generateRivalAdventurerSquad,
  generateCorrelatedEnemyEncounter,
  instantiateCorrelatedActor3D,
  HOSTILE_HUMANOID_CATALOG,
  registerCollisionObstacle as registerNpcCollisionObstacle,
  DUNGEON_SAFEHOUSE_ANCHOR_CATALOG,
  ISEKAI_RECURRING_CAST_NPCS,
  RIVAL_ADVENTURER_PARTIES,
  getActiveDungeonSafeHouseCastAndParties,
  spawnDungeonSafeHouseCastAndParties3D,
  generateOverworldIsekaiCastAndRivalParties,
} from './CorrelatedNpcAndEnemyGenerator3D.js';
import {
  WildernessFaunaManager3D,
  UNDERWATER_FISH_DEPTH_M,
  registerCollisionObstacle as registerFaunaCollisionObstacle,
} from './WildernessFaunaAndEcology3D.js';
import {
  FISHING_SPOTS,
  COOKING_STATIONS,
  FISHING_PIER_ARCHETYPE_CLASSES,
  resolveFishingPierArchetype,
  buildFishingDock3DMesh,
  updateFishingDockVisuals,
} from '../systems/FishingAndCookingSystem.js';
import { getGuildBranchWorldPlacements } from '../systems/AdventurersGuildSystem.js';
import {
  getBlacksmithForgeWorldPlacements,
  getBlacksmithForgeExclusionZones,
  buildMasterBlacksmithForgeBuilding3D,
} from '../rules/WeaponBuildsAndSmithingSystem.js';
import {
  getTradeWaystationWorldPlacements,
  buildTradeGuildWaystationBuilding3D,
  LiveRoadCaravanTrafficDirector3D,
  executeTransportBeastHireOrPurchase,
  GLOBAL_SWORD_COAST_TRADE_SYSTEM,
} from '../systems/SwordCoastTradeAndCaravanSystem.js';
import { WORLD_LABYRINTH_ENTRANCES, OVERWORLD_DUNGEON_ENTRANCE_CLASSES, resolveOverworldEntranceArchetype, buildOverworldLabyrinthEntranceMonument3D, animateOverworldEntranceMonument3D, DUNGEON_MESHI_STRATA_PROFILES, DUNGEON_MESHI_STRATA_LIST, resolveDungeonMeshiStratumProfile, DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES, DUNGEON_SUBTERRANEAN_HOUSE_LIST, SUBTERRANEAN_HOUSE_LORE_JOURNALS, buildSubterraneanHouse3D, buildSubterraneanTerrainRelief3D, ProceduralLabyrinthGenerator3D, LabyrinthInstanceController3D } from '../dungeons/ProceduralAincradLabyrinth3D.js';
import { HOMESTEAD_SITES } from '../systems/FarmingAndHusbandry3D.js';
import {
  SetPieceInstancer3D,
  SET_PIECE_LIBRARY,
  WAYSIDE_AND_TERRITORY_PROP_CLASSES,
  buildCausalRoadAndBorderPropsForMacroWorld,
  WORLD_AND_OUTSKIRTS_PROP_ARCHETYPES,
  buildWorldPropArchetype3D,
  buildOutskirtsAndEnclavePropsForMacroWorld,
  spawnOutskirtsAndEnclavePropsForMacroWorld,
} from './InteriorPropsAndMicroDetails.js';
import {
  BOTANICAL_TREE_SPECIES_IDS,
  FANTASY_ISEKAI_BOTANICAL_SPECIES_IDS,
  buildProceduralTreeMesh3D,
  registerBuildingAndCourtyardFoliageExclusionZones,
} from './ProceduralBotanicalTrees3D.js';
import {
  V18_WEATHER_PROFILE_IDS,
  V18_WEATHER_PROFILES,
  resolveV18WeatherProfileId,
  SeasonsAndDynamicWeather3D,
  registerV19SpecializedAndMaritimeShelters,
  updateMaritimeShipCabinShelterPose,
  ContinuousDoubleRainbowArc3D,
} from '../engine/SeasonsAndDynamicWeather3D.js';
import {
  SKY_ISLAND_ARCHETYPE_CLASSES,
  SKYBOUND_FLOATING_ISLANDS_CATALOG,
  SkyboundFloatingRuinsArchipelago3D,
  GRIFFON_ROOST_AND_STABLE_WAYSTATIONS_CATALOG,
  buildGriffonRoostAndStablePost3D,
  animateGriffonRoostAndStablePost3D,
  buildMount3DRig,
  animateMount3DRig,
  solveCompanionEntourageFormation3D,
} from './FloatingIslandsAndMounts3D.js';
import {
  WorldClusterBroadphaseCuller3D,
  TIER_DISTANCE_THRESHOLDS,
} from '../engine/PerformanceAndCullingOptimizer3D.js';
import {
  HOSTILE_FACTIONS_CATALOG,
  HOSTILE_ATMOSPHERE_PROFILES,
  HOSTILE_STRONGHOLD_ARCHETYPE_CLASSES,
  DEFAULT_HOSTILE_FACTION_DOMAINS,
  HostileDomainDirector3D,
} from './HostileFactionsAndDarkDomains3D.js';
import {
  NEUTRAL_HARMONIOUS_PALETTE,
  NEUTRAL_FACTION_IDS,
  NEUTRAL_FACTION_CATALOG,
  NEUTRAL_HABITAT_ARCHETYPE_CLASSES,
  CREATURE_HABITAT_DEN_CLASSES,
  NeutralEnclaveDirector3D,
} from './NeutralFactionsAndEnclaves3D.js';
import {
  SCENIC_ARCHITECTURE_ARCHETYPE_CLASSES,
  ScenicArchitectureDirector3D,
} from './RoadsideAndScenicArchitecture3D.js';
import {
  ENCOUNTER_SPATIAL_EXCLUSION_ZONES,
  WORLD_ENCOUNTERS_CATALOG,
} from '../systems/LogHorizonEncountersAndWorldEvents.js';
import * as CreatureSculptsR5Namespace from './expansions/CreatureAndMonsterSculpts.js';
import * as LabyrinthR5Namespace from '../dungeons/ProceduralAincradLabyrinth3D.js';
import {
  MaritimeSeafaringDirector3D,
  SIX_COASTAL_HARBOR_WHARVES,
  OFFSHORE_ISLANDS_AND_REEFS,
  MARITIME_INTERACTION_RANGES_M,
} from '../systems/MaritimeSeafaringAndShips3D.js';
import {
  SubterraneanWorldAndFactionsDirector3D,
  SUBTERRANEAN_FACTION_LIST,
  SUBTERRANEAN_PLACES_CATALOG,
  buildBioluminescentWaystoneCairn3D,
  buildSubterraneanNativeFauna3D,
} from '../systems/SubterraneanWorldAndFactions3D.js';
import {
  LeasablePremisesAndShopkeepingManager3D,
  LEASABLE_PREMISES_LIST,
  LEASABLE_PREMISES_CATALOG,
  FURNISHING_CATALOG,
  PREMISES_ON_SITE_INTERACTION_RADIUS_M,
  PREMISES_STRONGBOX_INTERACTION_RADIUS_M,
} from '../systems/LeasablePremisesAndShopkeeping3D.js';
import {
  PetCompanionDirector3D,
  PET_SPECIES_CATALOG,
  PET_BEHAVIOR_STATES,
} from '../systems/PetCompanionsAndBonding3D.js';
import {
  NpcDailyLifeRoutineDirector,
  HiddenAffinityEngine,
  generateCommunityNpcLifePersonas,
  resolveShichenFromHour,
  classifyRoutineWeatherHazard,
} from '../systems/HiddenAffinityAndNpcLifeAI.js';
import {
  MiningAndGeologyDirector3D,
  MetallurgySmeltingDirector3D,
  AlchemyAndDyeDistilleryDirector3D,
  MINERAL_VEINS_24_CATALOG,
  MAX_MINING_STRIKE_DISTANCE_M,
  MAX_FACILITY_INTERACTION_DISTANCE_M,
} from '../systems/MiningMetallurgyAndAlchemy3D.js';
import {
  SMALL_ECOLOGY_ENTITIES_28,
  SMALL_ECOLOGY_ENTITY_BY_ID,
  buildSmallEcologyEntity3D,
  stepSmallCritterMicroBehavior3D,
  resolveSmallCritterInteractionOrDrop,
} from './SmallCrittersAndDropReachability3D.js';
import {
  TabletopDiningPlatingDirector3D,
  buildPlatedFoodAndVesselMesh3D,
  V19_ROAST_AND_MEAT_DISHES_45,
  V19_RIVER_AND_SEAFOOD_DISHES_40,
} from '../systems/TablewareAndDiningPlating3D.js';
import {
  BardicPerformanceDirector3D,
  BUSKING_AUDIENCE_RADIUS_M,
  CELESTIAL_LUTHIER_SHOPS_CATALOG,
  buildMusicalInstrumentVoxelMesh3D,
} from '../systems/BardicMusicAndInstruments3D.js';
import {
  SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_12,
  planSettlementSpecializedBuildingsByScaleAndPolity,
  buildSpecializedCivicOrCommercialBuilding3D,
} from './SpecializedCivicAndCommercialBuildings3D.js';
import {
  WardrobeFashionAndDyeSystem3D,
} from '../systems/WardrobeFashionAndDyeSystem3D.js';
import {
  InteractiveNpcDialogueDirector,
} from '../systems/InteractiveNpcDialogueDirector.js';
import {
  WorldTickScheduler,
  SpatialHeightCache,
  DeferredTaskQueue,
  SPATIAL_DOMAIN_IDS,
  DEFAULT_WORLD_FRAME_BUDGET_MS,
} from '../simulation/index.js';
import {
  SpatialWorld,
  SurfaceFlags,
  SpatialDomainId,
  DEFAULT_MIN_GROUND_NORMAL_Y,
} from '../physics/SpatialWorld.js';
import { createSpatialEvidence } from '../app/SpatialEvidence.js';
import {
  KinematicCapsule,
  DEFAULT_CAPSULE_CONFIG,
} from '../physics/KinematicCapsule.js';
import {
  CharacterGrounding,
  createCapsuleState,
} from '../physics/CharacterGrounding.js';
import {
  PackWorldHydrator,
  resolveCulturalHydrationProfile,
  L0_MASTERPLAN_UNLOAD_RADIUS_M,
} from './PackWorldHydrator.js';
import {
  GRAND_HUB_ANCHORS,
  GRAND_HUB_ANCHOR_LIST,
  LEGACY_HUB_ANCHOR_ALIASES,
  resolveCanonicalHubId,
} from '../core/GrandHubTopologySpec.js';
import { doesCircleOverlapObb2D } from './HubSitePlanCollisionGeometry.js';

export const V18_SHOWCASE_PRESET_IDS = Object.freeze([
  'v18_01_f2_mushroom_watermill_village',
  'v18_02_f5_golden_country_underground_farm',
  'v18_03_f4_geothermal_dwarven_forge_and_dragon',
  'v18_04_spring_sakura_isekai_guild_plaza',
  'v18_05_sunshower_double_rainbow_isekai_homestead',
  'v18_06_monsoon_rain_cliff_skybounce_waterfall',
  'v18_07_crimson_eclipse_demon_vanguard_citadel',
  'v18_08_mana_aurora_spore_tide_labyrinth_gate',
  'v18_09_dungeon_meshi_culinary_theater_ui',
  'v18_10_isekai_guild_rank_and_true_eye_appraisal_ui',
  'v18_11_interconnected_12_saga_tapestry_ui',
  'v18_12_strata_almanac_and_113_zero_overlap_atlas_ui',
]);

export const V19_SHOWCASE_PRESETS_16 = Object.freeze([
  Object.freeze({
    index: 1,
    number: '01',
    id: 'v19_01_four_layer_water_and_double_rainbow',
    presetId: 'v19_01_four_layer_water_and_double_rainbow',
    titleZh: '飞瀑河口清透水体与雨后双虹',
    subtitleZh: '河床鹅卵石焦散、睡莲随波起伏、动态涟漪与山谷水雾双虹拱桥',
    domain: 'surface_continent',
    weatherId: 'summer_sunshower_rainbow_mist',
    seasonId: 'summer',
    hourOfDay: 15.6,
    fov: 48,
    expectedUiMode: 'minimal_exploration_hud',
    keyVisualHighlightsZh: Object.freeze(['四层清透水体焦散', '睡莲随波起伏', '128段连续双彩虹', '青蛙落水动态涟漪']),
  }),
  Object.freeze({
    index: 2,
    number: '02',
    id: 'v19_02_shabby_hamlet_and_non_box_cottages',
    presetId: 'v19_02_shabby_hamlet_and_non_box_cottages',
    titleZh: '边塞村落茅草农舍与村口杂货棚',
    subtitleZh: '非对称歪斜破窗茅屋、双车辙泥路、散养鸡羊与极简探索HUD',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'autumn',
    hourOfDay: 10.4,
    fov: 45,
    expectedUiMode: 'minimal_42char_exploration_hud',
    keyVisualHighlightsZh: Object.freeze(['塌腰补丁茅草屋', '歪斜钉板破窗', '双车辙泥路与木棚杂货摊', '散养鸡羊生态']),
  }),
  Object.freeze({
    index: 3,
    number: '03',
    id: 'v19_03_royal_capital_specialized_shops_boulevard',
    presetId: 'v19_03_royal_capital_specialized_shops_boulevard',
    titleZh: '王都御道穹顶拍卖行与商铺长街',
    subtitleZh: '皇家拍卖行、立裁模特成衣庄、鲁特琴浮雕乐器坊、三层花架花铺与百态市民',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'spring',
    hourOfDay: 10.2,
    fov: 46,
    expectedUiMode: 'minimal_exploration_hud',
    keyVisualHighlightsZh: Object.freeze(['皇家八角穹顶拍卖行', '橱窗立裁成衣庄', '鲁特琴浮雕乐器坊', '三层花架鲜花铺']),
  }),
  Object.freeze({
    index: 4,
    number: '04',
    id: 'v19_04_character_creation_3d_turntable_wizard',
    presetId: 'v19_04_character_creation_3d_turntable_wizard',
    titleZh: '创角塑形向导与戏剧布光转台',
    subtitleZh: '微体素发型五官瞳色精修、27点购点与初始效忠阵营纹章卡',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'spring',
    hourOfDay: 14.2,
    fov: 38,
    expectedUiMode: 'character_creation_4step_wizard',
    keyVisualHighlightsZh: Object.freeze(['三点戏剧布光转台', '微体素五官瞳色发型', '27点属性购点', '低密度四步向导']),
  }),
  Object.freeze({
    index: 5,
    number: '05',
    id: 'v19_05_wardrobe_7slot_fashion_and_36_dye_studio',
    presetId: 'v19_05_wardrobe_7slot_fashion_and_36_dye_studio',
    titleZh: '成衣庄七部位衣橱与固染工坊',
    subtitleZh: '全身三点布光转台展示双色精染礼服羽帽与金属扣件保色光泽',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'spring',
    hourOfDay: 14.2,
    fov: 38,
    expectedUiMode: 'wardrobe_7slot_and_36dye_modal',
    keyVisualHighlightsZh: Object.freeze(['七部位独立穿戴', '36色双通道植物矿物染', '金属扣件保色', '实地成衣庄与青石染缸']),
  }),
  Object.freeze({
    index: 6,
    number: '06',
    id: 'v19_06_banquet_restaurant_3d_table_plating',
    presetId: 'v19_06_banquet_restaurant_3d_table_plating',
    titleZh: '三层迎宾酒楼雅座热菜与点单',
    subtitleZh: '青花汤盅、烤肉拼盘、橡木酒杯与水晶酒爵热气升腾，猎犬卧桌畔伴餐',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'spring',
    hourOfDay: 14.6,
    fov: 40,
    expectedUiMode: 'restaurant_table_ordering_modal',
    keyVisualHighlightsZh: Object.freeze(['三维青花汤盅与烤肉拼盘', '微体素热气升腾', '门外自动拴马与猎犬伴桌', '极简点菜面板']),
  }),
  Object.freeze({
    index: 7,
    number: '07',
    id: 'v19_07_bardic_instrument_playbar_and_crowd',
    presetId: 'v19_07_bardic_instrument_playbar_and_crowd',
    titleZh: '广场金竖琴现场弹奏与三八度琴键',
    subtitleZh: '音符微体素飞舞、市民驻足鼓掌喝彩打赏与WebAudio实时物理合成',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'spring',
    hourOfDay: 14.8,
    fov: 43,
    expectedUiMode: 'bardic_21key_playbar_hud',
    keyVisualHighlightsZh: Object.freeze(['手持高精度微体素竖琴鲁特琴', '音符微体素飞舞', '市民驻足鼓掌打赏', '三八度21键演奏条']),
  }),
  Object.freeze({
    index: 8,
    number: '08',
    id: 'v19_08_leased_premises_interior_and_staff',
    presetId: 'v19_08_leased_premises_interior_and_staff',
    titleZh: '青瓦租赁商铺室内陈设与伙计经营',
    subtitleZh: '自定义微体素吧台桌椅账台、厨师账房驻唱乐师各司其职与精简经营面板',
    domain: 'leased_premises_interior',
    weatherId: 'monsoon_downpour_storm',
    seasonId: 'summer',
    hourOfDay: 19.0,
    fov: 44,
    expectedUiMode: 'leased_premises_furnish_and_staff_modal',
    keyVisualHighlightsZh: Object.freeze(['翻新青瓦100%防雨室内', '半米网格吸附家具陈设', '受雇厨师账房驻唱乐师', '铁皮钱箱营收']),
  }),
  Object.freeze({
    index: 9,
    number: '09',
    id: 'v19_09_maritime_caravel_sailing_and_pelagic_island',
    presetId: 'v19_09_maritime_caravel_sailing_and_pelagic_island',
    titleZh: '双桅帆船破浪远航与外海灯塔秘岛',
    subtitleZh: 'Kelvin V形白沫尾流、主角掌舵、海鸥海豚伴航与航海罗盘HUD',
    domain: 'maritime_seafaring',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'summer',
    hourOfDay: 15.2,
    fov: 46,
    expectedUiMode: 'seafaring_compass_hud',
    keyVisualHighlightsZh: Object.freeze(['双桅卡拉维尔帆船满帆', '船首Kelvin尾流涟漪', '猎犬立船首迎风眺望', '外海灯塔岛屿']),
  }),
  Object.freeze({
    index: 10,
    number: '10',
    id: 'v19_10_sparse_underground_myconid_and_lantern_bazaar',
    presetId: 'v19_10_sparse_underground_myconid_and_lantern_bazaar',
    titleZh: '地下溶洞巨蕈聚落与矮人矿灯集市',
    subtitleZh: '暗岩CIE L* >= 0.194清晰立体层次、引路荧光甲虫与暖光摇曳矿灯',
    domain: 'subterranean_factions',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'autumn',
    hourOfDay: 12.0,
    fov: 46,
    expectedUiMode: 'minimal_subterranean_hud',
    keyVisualHighlightsZh: Object.freeze(['稀疏地下溶洞聚落', '发光巨蕈林与荧光甲虫', '暖光矮人矿灯', '暗岩高可读明度层次']),
  }),
  Object.freeze({
    index: 11,
    number: '11',
    id: 'v19_11_mining_vein_blast_furnace_and_anvil_smithing',
    presetId: 'v19_11_mining_vein_blast_furnace_and_anvil_smithing',
    titleZh: '露天富矿脉与鼓风高炉铁砧锻棚',
    subtitleZh: '完整/裂纹/矿核三态矿脉实体演进与低密度高炉冶金百兵锻造界面',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'autumn',
    hourOfDay: 17.1,
    fov: 42,
    expectedUiMode: 'blast_furnace_metallurgy_modal',
    keyVisualHighlightsZh: Object.freeze(['三阶段露天富矿脉', '红光鼓风高炉与铁砧锻棚', '鼓风升温砂型浇铸', '低密度体素图标冶金面板']),
  }),
  Object.freeze({
    index: 12,
    number: '12',
    id: 'v19_12_alchemy_36_dye_and_oak_cask_brewing',
    presetId: 'v19_12_alchemy_36_dye_and_oak_cask_brewing',
    titleZh: '草药铺蒸馏炼药台与橡木桶陈酿',
    subtitleZh: '琉璃曲颈甑冷凝器皿、16摄氏度橡木酒桶发酵与36色织物染膏提炼',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'autumn',
    hourOfDay: 14.4,
    fov: 41,
    expectedUiMode: 'alchemy_and_dye_distillery_modal',
    keyVisualHighlightsZh: Object.freeze(['琉璃曲颈甑蒸馏炼药台', '16°C橡木酒桶陈酿', '36色天然染膏萃取', '低密度体素图标炼金面板']),
  }),
  Object.freeze({
    index: 13,
    number: '13',
    id: 'v19_13_coaching_post_entourage_and_meadow_critters',
    presetId: 'v19_13_coaching_post_entourage_and_meadow_critters',
    titleZh: '官道驿站石拱桥与薰衣草花甸伴行',
    subtitleZh: '枣红骏马+90kg皮篓灰耳驮驴+田园猎犬+盘旋猎隼与彩蝶蜜蜂松鼠穿梭',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'spring',
    hourOfDay: 10.6,
    fov: 45,
    expectedUiMode: 'minimal_exploration_hud',
    keyVisualHighlightsZh: Object.freeze(['官道驿站石拱桥', '骏马+驮驴+猎犬+猎隼错位伴行', '茜草薰衣草花甸', '蝴蝶蜜蜂松鼠微行为']),
  }),
  Object.freeze({
    index: 14,
    number: '14',
    id: 'v19_14_over_shoulder_contextual_npc_dialogue',
    presetId: 'v19_14_over_shoulder_contextual_npc_dialogue',
    titleZh: '过肩对话特写与胡桃木人情交谈栏',
    subtitleZh: '成衣大师面对面交谈、6话题筹码、44x44体素赠礼条与零好感度数值暴露',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'spring',
    hourOfDay: 15.2,
    fov: 36,
    expectedUiMode: 'bottom_20pct_over_shoulder_dialogue_bar',
    keyVisualHighlightsZh: Object.freeze(['防穿墙过肩特写镜头', '底部20%胡桃木黄铜对话栏', '6话题筹码与44x44体素赠礼', '0好感数值有机神态反馈']),
  }),
  Object.freeze({
    index: 15,
    number: '15',
    id: 'v19_15_bg3_tactical_combat_cutaway_and_spell_vfx',
    presetId: 'v19_15_bg3_tactical_combat_cutaway_and_spell_vfx',
    titleZh: '战术俯仰战斗视角与多层酒楼剖切',
    subtitleZh: '上层屋顶0.15半透明剖切、贴地阶梯微体素移动射程环与四阶段火球冰锥点光源',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'autumn',
    hourOfDay: 15.6,
    fov: 40,
    expectedUiMode: 'bg3_tactical_combat_hud',
    keyVisualHighlightsZh: Object.freeze(['多层酒楼逐层半透明剖切', '贴地微体素移动与射程预览环', '四阶段微体素火球冰锥', '防过曝动态点光源照明']),
  }),
  Object.freeze({
    index: 16,
    number: '16',
    id: 'v19_16_multiplayer_4peer_coop_and_royal_prison',
    presetId: 'v19_16_multiplayer_4peer_coop_and_royal_prison',
    titleZh: '王城广场四人盛装合奏与联机同行',
    subtitleZh: '四套差异捏脸与36色精染华服同框、四件三维乐器合奏同步与紧凑房间胶囊',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'spring',
    hourOfDay: 14.5,
    fov: 42,
    expectedUiMode: 'compact_multiplayer_coop_capsule',
    keyVisualHighlightsZh: Object.freeze(['王城铁栅大牢吊闸广场', '4名差异捏脸染色联机队友', '四重奏三维乐器合奏同框', '紧凑联机房间状态胶囊']),
  }),
]);

export const V19_SHOWCASE_PRESET_IDS = Object.freeze(
  V19_SHOWCASE_PRESETS_16.map((p) => p.id)
);

export function resolveCanonicalV19ShowcasePreset(presetIdOrNumber) {
  if (presetIdOrNumber === null || presetIdOrNumber === undefined) {
    return V19_SHOWCASE_PRESETS_16[0];
  }
  if (typeof presetIdOrNumber === 'number' && Number.isFinite(presetIdOrNumber)) {
    const idx = presetIdOrNumber >= 1 && presetIdOrNumber <= 16
      ? Math.round(presetIdOrNumber) - 1
      : Math.max(0, Math.min(15, Math.round(presetIdOrNumber)));
    return V19_SHOWCASE_PRESETS_16[idx] || null;
  }
  const raw = String(presetIdOrNumber).trim();
  if (!raw) return V19_SHOWCASE_PRESETS_16[0];
  if (/^\d+$/.test(raw)) {
    const n = Number(raw);
    if (n >= 1 && n <= 16) return V19_SHOWCASE_PRESETS_16[n - 1];
    if (n === 0) return V19_SHOWCASE_PRESETS_16[0];
    return null;
  }
  const lower = raw.toLowerCase();
  const exact = V19_SHOWCASE_PRESETS_16.find((p) => p.id === lower || `v19_${p.number}` === lower);
  if (exact) return exact;
  const numPrefix = lower.match(/^(?:v19[_-]?)?0?([1-9]|1[0-6])$/);
  if (numPrefix) {
    return V19_SHOWCASE_PRESETS_16[Number(numPrefix[1]) - 1] || null;
  }
  return V19_SHOWCASE_PRESETS_16.find((p) => p.id.includes(lower) || p.titleZh.includes(raw)) || null;
}

const V18_EIGHTEEN_ISEKAI_SPECIES_SET = new Set([
  'gelatinous_mana_slime',
  'walking_shriek_mushroom',
  'treasure_chest_mimic',
  'screaming_mandrake',
  'colonial_living_armor',
  'basilisk_cockatrice',
  'giant_dungeon_scorpion',
  'kelpie_water_steed',
  'barometz_plant_lamb',
  'crimson_labyrinth_red_dragon',
  'dungeon_cleaner_beetle',
  'appraisal_grimoire_beholder',
  'horned_almiraj_rabbit',
  'dungeon_orc_forager',
  'kobold_trapwright',
  'harpy_cliff_songstress',
  'dryad_blossom_spirit',
  'demon_general_dullahan',
]);

export {
  FarHorizonTerrainSkirt3D,
  DistantHorizonsVoxelLOD3D,
  ProceduralRoadsideDirector3D,
  ROADSIDE_POI_ARCHETYPES,
  DISTANT_HORIZONS_CELLS_PER_CHUNK,
  DISTANT_HORIZONS_DEFAULT_CONFIG,
  DISTANT_HORIZONS_QUALITY_PRESETS,
  HORIZON_REANCHOR_THRESHOLD_M,
  HORIZON_ANCHOR_SNAP_M,
  ContinentKingdomDirector3D,
  KINGDOM_POLITIES,
  KINGDOM_POLITY_IDS,
  SETTLEMENT_TYPES,
  PROSPERITY_STATES,
  URBAN_PLAN_MORPHOLOGY_IDS,
  URBAN_PLANNING_TIERS,
  getLoadedSettlementExclusionBoxes,
  getLoadedSettlementGuildHalls,
  KINGDOM_DEFINITIONS,
  populateContinentNpcsAndEnemies,
  generateCorrelatedNpc,
  generateRivalAdventurerSquad,
  generateCorrelatedEnemyEncounter,
  instantiateCorrelatedActor3D,
  HOSTILE_HUMANOID_CATALOG,
  WildernessFaunaManager3D,
  HOSTILE_FACTIONS_CATALOG,
  HOSTILE_ATMOSPHERE_PROFILES,
  HOSTILE_STRONGHOLD_ARCHETYPE_CLASSES,
  HostileDomainDirector3D,
  SCENIC_ARCHITECTURE_ARCHETYPE_CLASSES,
  ScenicArchitectureDirector3D,
  LiveRoadCaravanTrafficDirector3D,
  FISHING_PIER_ARCHETYPE_CLASSES,
  resolveFishingPierArchetype,
  SetPieceInstancer3D,
  buildCausalRoadAndBorderPropsForMacroWorld,
  WORLD_AND_OUTSKIRTS_PROP_ARCHETYPES,
  buildWorldPropArchetype3D,
  buildOutskirtsAndEnclavePropsForMacroWorld,
  spawnOutskirtsAndEnclavePropsForMacroWorld,
  NEUTRAL_HARMONIOUS_PALETTE,
  NEUTRAL_FACTION_IDS,
  NEUTRAL_FACTION_CATALOG,
  NEUTRAL_HABITAT_ARCHETYPE_CLASSES,
  CREATURE_HABITAT_DEN_CLASSES,
  NeutralEnclaveDirector3D,
  LABYRINTH_SURFACE_ENTRANCES,
  queryNearestLabyrinthEntrance,
  WORLD_LABYRINTH_ENTRANCES,
  OVERWORLD_DUNGEON_ENTRANCE_CLASSES,
  resolveOverworldEntranceArchetype,
  buildOverworldLabyrinthEntranceMonument3D,
  animateOverworldEntranceMonument3D,
  DUNGEON_MESHI_STRATA_PROFILES,
  DUNGEON_MESHI_STRATA_LIST,
  resolveDungeonMeshiStratumProfile,
  DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES,
  DUNGEON_SUBTERRANEAN_HOUSE_LIST,
  SUBTERRANEAN_HOUSE_LORE_JOURNALS,
  buildSubterraneanHouse3D,
  buildSubterraneanTerrainRelief3D,
  ProceduralLabyrinthGenerator3D,
  LabyrinthInstanceController3D,
  BOTANICAL_TREE_SPECIES_IDS,
  FANTASY_ISEKAI_BOTANICAL_SPECIES_IDS,
  buildProceduralTreeMesh3D,
  DUNGEON_SAFEHOUSE_ANCHOR_CATALOG,
  ISEKAI_RECURRING_CAST_NPCS,
  RIVAL_ADVENTURER_PARTIES,
  getActiveDungeonSafeHouseCastAndParties,
  spawnDungeonSafeHouseCastAndParties3D,
  generateOverworldIsekaiCastAndRivalParties,
  V18_WEATHER_PROFILE_IDS,
  V18_WEATHER_PROFILES,
  resolveV18WeatherProfileId,
  SeasonsAndDynamicWeather3D,
  updateVoxelWeatherShaderUniforms,
  getVoxelWeatherShaderUniforms,
  SKY_ISLAND_ARCHETYPE_CLASSES,
  SKYBOUND_FLOATING_ISLANDS_CATALOG,
  SkyboundFloatingRuinsArchipelago3D,
  GRIFFON_ROOST_AND_STABLE_WAYSTATIONS_CATALOG,
  buildGriffonRoostAndStablePost3D,
  animateGriffonRoostAndStablePost3D,
  WorldClusterBroadphaseCuller3D,
  MaritimeSeafaringDirector3D,
  SIX_COASTAL_HARBOR_WHARVES,
  OFFSHORE_ISLANDS_AND_REEFS,
  SubterraneanWorldAndFactionsDirector3D,
  SubterraneanWorldAndFactionsDirector3D as SubterraneanWorldDirector3D,
  injectDynamicWaterRippleImpulse,
  registerBuildingAndCourtyardFoliageExclusionZones,
  registerV19SpecializedAndMaritimeShelters,
  updateMaritimeShipCabinShelterPose,
  solveCompanionEntourageFormation3D,
  SUBTERRANEAN_FACTION_LIST,
  LeasablePremisesAndShopkeepingManager3D,
  LeasablePremisesAndShopkeepingManager3D as LeasablePremisesDirector3D,
  LEASABLE_PREMISES_LIST,
  PetCompanionDirector3D,
  PetCompanionDirector3D as PetCompanionManager3D,
  NpcDailyLifeRoutineDirector,
  HiddenAffinityEngine,
  MiningAndGeologyDirector3D,
  MetallurgySmeltingDirector3D,
  AlchemyAndDyeDistilleryDirector3D,
  MINERAL_VEINS_24_CATALOG,
  SMALL_ECOLOGY_ENTITIES_28,
  TabletopDiningPlatingDirector3D,
  BardicPerformanceDirector3D,
  WardrobeFashionAndDyeSystem3D,
  InteractiveNpcDialogueDirector,
  SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_12,
  PackWorldHydrator,
  resolveCulturalHydrationProfile,
};

export const V19_WORLD_DOMAINS = Object.freeze({
  SURFACE_CONTINENT: 'surface_continent',
  SUBTERRANEAN_FACTIONS: 'subterranean_factions',
  MARITIME_SEAFARING: 'maritime_seafaring',
  LEASED_PREMISES_INTERIOR: 'leased_premises_interior',
  SKYBOUND_FLOATING_ISLANDS: 'skybound_floating_islands',
});

export function normalizeV19WorldDomain(rawDomain, director = null) {
  const s = String(rawDomain || '').trim().toLowerCase();
  if (s === 'maritime_seafaring' || s === 'maritime' || s === 'ocean' || s === 'seafaring' || s === 'sailing') {
    return V19_WORLD_DOMAINS.MARITIME_SEAFARING;
  }
  if (
    s === 'subterranean_factions' ||
    s === 'subterranean' ||
    s === 'labyrinth' ||
    s === 'underdark' ||
    s.startsWith('underdark_f') ||
    s.startsWith('subterranean_f')
  ) {
    return V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS;
  }
  if (s === 'leased_premises_interior' || s === 'premises_interior' || s === 'interior' || s === 'leased_interior') {
    return V19_WORLD_DOMAINS.LEASED_PREMISES_INTERIOR;
  }
  if (s === 'skybound_floating_islands' || s === 'floating_islands' || s === 'skybound' || s === 'sky') {
    return V19_WORLD_DOMAINS.SKYBOUND_FLOATING_ISLANDS;
  }
  if (s === 'surface_continent' || s === 'surface' || s === 'overworld') {
    return V19_WORLD_DOMAINS.SURFACE_CONTINENT;
  }
  if (director) {
    if (director._activeLeasedPremisesInteriorId) return V19_WORLD_DOMAINS.LEASED_PREMISES_INTERIOR;
    if (director.isInsideSubterraneanLabyrinth?.()) return V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS;
    if (director.maritimeDirector?.activeVessel && director._currentWorldDomain === V19_WORLD_DOMAINS.MARITIME_SEAFARING) {
      return V19_WORLD_DOMAINS.MARITIME_SEAFARING;
    }
    if (director._currentWorldDomain) return director._currentWorldDomain;
  }
  return V19_WORLD_DOMAINS.SURFACE_CONTINENT;
}

const V19_SPECIALIZED_COUNTER_UI_MAP = Object.freeze({
  silk_brocade_fashion_boutique: Object.freeze({
    venueTagZh: '成衣庄柜台',
    promptVerbZh: '与成衣庄掌柜选衣',
    voxelIconId: 'arm_archmage_robe',
    dispatchAction: 'open_fashion_boutique_counter',
    openHour: 6,
    closeHour: 22,
  }),
  stone_dye_vat_station: Object.freeze({
    venueTagZh: '石染缸工位',
    promptVerbZh: '使用石染缸浸染衣装',
    voxelIconId: 'item_potion_sapphire_blue',
    dispatchAction: 'open_stone_dye_vat_station',
    openHour: 0,
    closeHour: 24,
  }),
  grand_domed_auction_house: Object.freeze({
    venueTagZh: '皇家大拍卖行',
    promptVerbZh: '参与大拍卖行竞价',
    voxelIconId: 'item_gold_coin_pouch',
    dispatchAction: 'open_grand_auction_house_counter',
    openHour: 8,
    closeHour: 22,
  }),
  master_luthier_instrument_conservatory: Object.freeze({
    venueTagZh: '天籁乐器坊',
    promptVerbZh: '选购试奏精工乐器',
    voxelIconId: 'wpn_lute_instrument',
    dispatchAction: 'open_luthier_instrument_counter',
    openHour: 7,
    closeHour: 21,
  }),
  grand_three_story_banquet_restaurant: Object.freeze({
    venueTagZh: '大酒楼餐桌',
    promptVerbZh: '入座点菜三维上桌',
    voxelIconId: 'food_hundred_monster_royal_feast',
    dispatchAction: 'open_banquet_dining_table_order',
    openHour: 6,
    closeHour: 24,
  }),
  royal_bastion_prison_dungeon: Object.freeze({
    venueTagZh: '治安牢狱',
    promptVerbZh: '查看悬赏与探监保释',
    voxelIconId: 'item_ornate_brass_key',
    dispatchAction: 'open_royal_prison_warden_desk',
    openHour: 0,
    closeHour: 24,
  }),
  blooming_florist_and_herb_garden_shop: Object.freeze({
    venueTagZh: '百花香草铺',
    promptVerbZh: '选购鲜花束与花种',
    voxelIconId: 'ing_moonpetal_healing_herb',
    dispatchAction: 'open_florist_garden_counter',
    openHour: 6,
    closeHour: 20,
  }),
  companion_pet_and_feed_emporium: Object.freeze({
    venueTagZh: '萌宠粮窝铺',
    promptVerbZh: '选购宠粮与萌宠窝垫',
    voxelIconId: 'item_pet_taming_jerky',
    dispatchAction: 'open_companion_pet_emporium',
    openHour: 7,
    closeHour: 20,
  }),
  artisan_furniture_carpentry_hall: Object.freeze({
    venueTagZh: '精工家具行',
    promptVerbZh: '选购室内实木家具',
    voxelIconId: 'furn_dining_table_chair',
    dispatchAction: 'open_furniture_carpentry_counter',
    openHour: 7,
    closeHour: 20,
  }),
  timber_stone_building_material_yard: Object.freeze({
    venueTagZh: '石木建材行',
    promptVerbZh: '采购石木修缮建材',
    voxelIconId: 'tool_lumber_axe',
    dispatchAction: 'open_building_material_yard',
    openHour: 6,
    closeHour: 19,
  }),
  regional_coaching_post_and_stables: Object.freeze({
    venueTagZh: '车马大驿站',
    promptVerbZh: '雇车远行或寄养坐骑',
    voxelIconId: 'furn_caravan_covered_wagon',
    dispatchAction: 'open_coaching_post_stables',
    openHour: 5,
    closeHour: 23,
  }),
  rustic_village_barter_stall_and_well: Object.freeze({
    venueTagZh: '村口杂货摊',
    promptVerbZh: '与村口货摊换购日用',
    voxelIconId: 'ing_flour_linen_sack',
    dispatchAction: 'open_rustic_village_barter_stall',
    openHour: 6,
    closeHour: 20,
  }),
  weapon_and_armory_guild_shop: Object.freeze({
    venueTagZh: '兵甲武库行',
    promptVerbZh: '选购兵甲与护具修缮',
    voxelIconId: 'arm_plate_cuirass',
    dispatchAction: 'open_weapon_armory_counter',
    openHour: 7,
    closeHour: 21,
  }),
});

/**
 * O(1) 32m-bucketed spatial hash grid guaranteeing < 0.1ms unified diegetic interaction queries
 * across thousands of continent shops, dye vats, harbors, signboards, furnaces, veins, critters, and NPCs.
 */
export class V19DiegeticSpatialHashGrid {
  constructor(cellSizeM = 32.0) {
    this.cellSizeM = Math.max(8.0, Number(cellSizeM) || 32.0);
    this.buckets = new Map();
    this.entriesById = new Map();
  }

  _cellKey(ix, iz) {
    return `${ix}:${iz}`;
  }

  clear() {
    this.buckets.clear();
    this.entriesById.clear();
  }

  insert(entry) {
    if (!entry || !entry.anchorId || !entry.worldPos) return false;
    const wx = Number(entry.worldPos.x);
    const wz = Number(entry.worldPos.z);
    if (!Number.isFinite(wx) || !Number.isFinite(wz)) return false;
    if (this.entriesById.has(entry.anchorId)) {
      this.removeById(entry.anchorId);
    }
    const ix = Math.floor(wx / this.cellSizeM);
    const iz = Math.floor(wz / this.cellSizeM);
    const key = this._cellKey(ix, iz);
    let bucket = this.buckets.get(key);
    if (!bucket) {
      bucket = [];
      this.buckets.set(key, bucket);
    }
    entry._bucketKey = key;
    bucket.push(entry);
    this.entriesById.set(entry.anchorId, entry);
    return true;
  }

  removeById(anchorId) {
    const existing = this.entriesById.get(anchorId);
    if (!existing) return false;
    const bucket = this.buckets.get(existing._bucketKey);
    if (bucket) {
      const idx = bucket.indexOf(existing);
      if (idx !== -1) bucket.splice(idx, 1);
      if (bucket.length === 0) this.buckets.delete(existing._bucketKey);
    }
    this.entriesById.delete(anchorId);
    return true;
  }

  queryNearest(wx, wz, maxSearchRadiusM = 18.0, domainFilter = null, extraFilterFn = null) {
    if (!Number.isFinite(wx) || !Number.isFinite(wz)) return null;
    const r = Math.max(1.0, Number(maxSearchRadiusM) || 18.0);
    const minIx = Math.floor((wx - r) / this.cellSizeM);
    const maxIx = Math.floor((wx + r) / this.cellSizeM);
    const minIz = Math.floor((wz - r) / this.cellSizeM);
    const maxIz = Math.floor((wz + r) / this.cellSizeM);

    let bestEntry = null;
    let bestWeightedScore = Infinity;
    let bestRawDist = Infinity;

    for (let iz = minIz; iz <= maxIz; iz++) {
      for (let ix = minIx; ix <= maxIx; ix++) {
        const bucket = this.buckets.get(`${ix}:${iz}`);
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i++) {
          const item = bucket[i];
          if (domainFilter && item.domain && item.domain !== domainFilter) continue;
          if (extraFilterFn && !extraFilterFn(item)) continue;
          const dx = wx - item.worldPos.x;
          const dz = wz - item.worldPos.z;
          const dist = Math.hypot(dx, dz);
          const allowedR = Math.min(r, Number(item.interactionRadiusM) || 5.0);
          if (dist > allowedR) continue;
          const priorityBias = Number(item.priorityBiasM) || 0;
          const score = dist - priorityBias;
          if (score < bestWeightedScore) {
            bestWeightedScore = score;
            bestRawDist = dist;
            bestEntry = item;
          }
        }
      }
    }

    if (!bestEntry) return null;
    return { entry: bestEntry, distanceM: bestRawDist };
  }
}

/**
 * Proximity-streamed 3D micro-voxel manager for all 28 Small Ecological Critters
 * (friendly fireflies, wild beehives, chipmunks, koi, calico cats; neutral gulls, lambs, marmots;
 *  hostile sea urchins, coconut crabs, scorpions, etc.).
 */
export class SmallCrittersWorldDirector3D {
  constructor(options = {}) {
    this.scene = options.scene || null;
    this.getTerrainHeight = typeof options.getTerrainHeight === 'function' ? options.getTerrainHeight : () => 4.5;
    this.loadRadiusM = Number(options.loadRadiusM ?? 64.0);
    this.unloadRadiusM = Number(options.unloadRadiusM ?? 92.0);
    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'V19SmallCrittersEcologyRoot3D';
    if (this.scene && typeof this.scene.add === 'function') {
      this.scene.add(this.rootGroup);
    }
    this.spawns = [];
    this.spawnById = new Map();
    this.activeMeshes = new Map();
  }

  registerCritterSpawn(spec = {}) {
    const entity = SMALL_ECOLOGY_ENTITY_BY_ID[spec.entityId] || SMALL_ECOLOGY_ENTITIES_28[0];
    const uid = spec.uid || `critter_${entity.id}_${this.spawns.length + 1}`;
    const wx = Number(spec.x) || 0;
    const wz = Number(spec.z) || 0;
    const domain = spec.domain || V19_WORLD_DOMAINS.SURFACE_CONTINENT;
    const wy = Number.isFinite(spec.y) ? Number(spec.y) : this.getTerrainHeight(wx, wz);
    const rec = {
      uid,
      entityId: entity.id,
      nameZh: entity.nameZh,
      temperament: entity.temperament,
      domain,
      floorNumber: Number(spec.floorNumber || 0),
      worldPos: { x: wx, y: wy, z: wz },
      yaw: Number(spec.yaw || 0),
    };
    this.spawns.push(rec);
    this.spawnById.set(uid, rec);
    return rec;
  }

  update(dtSec = 0.016, context = {}) {
    const playerPos = context.playerPos || { x: 0, y: 4.5, z: 0 };
    const domain = context.domain || V19_WORLD_DOMAINS.SURFACE_CONTINENT;
    const floorNum = Number(context.floorNumber || 0);
    const hour = Number(context.hourOfDay ?? 12.0);
    const isDaytime = hour >= 6.0 && hour < 18.5;

    for (let i = 0; i < this.spawns.length; i++) {
      const sp = this.spawns[i];
      const domainMatch =
        sp.domain === domain && (domain !== V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS || sp.floorNumber === floorNum);
      const dist = domainMatch
        ? Math.hypot(playerPos.x - sp.worldPos.x, playerPos.z - sp.worldPos.z)
        : Infinity;

      const existingMesh = this.activeMeshes.get(sp.uid);
      if (domainMatch && dist <= this.loadRadiusM) {
        let mesh = existingMesh;
        if (!mesh) {
          mesh = buildSmallEcologyEntity3D(sp.entityId, {
            position: sp.worldPos,
            yaw: sp.yaw,
          });
          this.rootGroup.add(mesh);
          this.activeMeshes.set(sp.uid, mesh);
        }
        stepSmallCritterMicroBehavior3D(mesh, dtSec, {
          isDaytime,
          distanceToPlayerM: dist,
        });
      } else if (existingMesh && (!domainMatch || dist >= this.unloadRadiusM)) {
        this.rootGroup.remove(existingMesh);
        existingMesh.traverse((node) => {
          if (node.isMesh && node.geometry && typeof node.geometry.dispose === 'function') {
            node.geometry.dispose();
          }
        });
        this.activeMeshes.delete(sp.uid);
      }
    }
    return this.activeMeshes.size;
  }

  dispose() {
    for (const mesh of this.activeMeshes.values()) {
      this.rootGroup.remove(mesh);
      mesh.traverse((node) => {
        if (node.isMesh && node.geometry && typeof node.geometry.dispose === 'function') {
          node.geometry.dispose();
        }
      });
    }
    this.activeMeshes.clear();
    if (this.scene && this.rootGroup.parent === this.scene) {
      this.scene.remove(this.rootGroup);
    }
  }
}

export function findNearestRoofShelterVolume(worldDirector, wx, wz, maxRadiusM = 52.0) {
  if (!worldDirector || typeof worldDirector.findNearestRoofShelterVolume !== 'function') {
    return null;
  }
  return worldDirector.findNearestRoofShelterVolume(wx, wz, maxRadiusM);
}

export const EXPANDED_WORLD_CAMERA_BOUNDS = Object.freeze({
  minX: -1385,
  maxX: 1385,
  minY: -18,
  maxY: 280,
  minZ: -1385,
  maxZ: 1385,
});

export const EXPANSION_LOAD_RADIUS_M = 225.0;
export const EXPANSION_UNLOAD_RADIUS_M = 315.0;
export const PATROL_LOAD_RADIUS_M = 112.0;
export const PATROL_UNLOAD_RADIUS_M = 142.0;
export const REGIONAL_FACILITY_LOAD_RADIUS_M = 235.0;
export const REGIONAL_FACILITY_UNLOAD_RADIUS_M = 315.0;
export const CAUSAL_ROAD_PROP_LOAD_RADIUS_M = 165.0;
export const CAUSAL_ROAD_PROP_UNLOAD_RADIUS_M = 225.0;
export const OUTSKIRTS_ENCLAVE_PROP_LOAD_RADIUS_M = 185.0;
export const OUTSKIRTS_ENCLAVE_PROP_UNLOAD_RADIUS_M = 245.0;
export const NEUTRAL_INHABITANT_LOAD_RADIUS_M = 138.0;
export const NEUTRAL_INHABITANT_UNLOAD_RADIUS_M = 178.0;
export const LABYRINTH_MONUMENT_LOAD_RADIUS_M = 265.0;
export const LABYRINTH_MONUMENT_UNLOAD_RADIUS_M = 345.0;
export const GRIFFON_ROOST_LOAD_RADIUS_M = 245.0;
export const GRIFFON_ROOST_UNLOAD_RADIUS_M = 325.0;

const CHUNK_SPAN_M = 16;
const HALF_CHUNK_AXIS = Math.max(64, Math.floor((Number(CHUNKS_PER_AXIS) || 176) * 0.5));
const MIN_CONTINENT_CHUNK_IDX = -HALF_CHUNK_AXIS;
const MAX_CONTINENT_CHUNK_IDX = HALF_CHUNK_AXIS - 1;
const MIN_HORIZON_CAMERA_FAR = 4800;

const SUNBEND_HOMESTEAD_CARAVAN_GUARD = Object.freeze({
  minX: -34.5,
  maxX: -13.0,
  minZ: 5.5,
  maxZ: 23.5,
  southRoadZ: 25.4,
  westEntryX: -36.2,
  eastEntryX: -11.4,
  blendMarginM: 2.8,
});

const MAX_SINGLE_BUILDING_AABB_SPAN_M = 76.0;
const MAX_WALL_SEGMENT_AABB_SPAN_M = 98.0;
const MAX_SINGLE_BUILDING_AABB_AREA_SQM = 2250.0;

const MACRO_TO_CANONICAL_HOSTILE_FACTION = Object.freeze({
  faction_cinder_abyss_cult: 'cinder_crown_cult',
  cinder_crown_cult: 'cinder_crown_cult',
  cinder_crown_cabal: 'cinder_crown_cult',
  faction_redfang_orc_legion: 'redfang_orc_horde',
  redfang_orc_horde: 'redfang_orc_horde',
  faction_sunken_bell_scourge: 'sunken_bell_scourge',
  sunken_bell_scourge: 'sunken_bell_scourge',
  faction_frostbone_troll_clan: 'frostbone_giant_clan',
  frostbone_giant_clan: 'frostbone_giant_clan',
  faction_blacksail_pirate_fleet: 'blacksail_corsair_syndicate',
  blacksail_corsair_syndicate: 'blacksail_corsair_syndicate',
});

const HOSTILE_FACTION_TO_REGIONAL_ATMOSPHERE_PROFILE = Object.freeze({
  cinder_crown_cult: 'cinder_volcano_gloom',
  redfang_orc_horde: 'orc_war_storm',
  sunken_bell_scourge: 'undead_blight_miasma',
  frostbone_giant_clan: 'frostbone_whiteout_gloom',
  blacksail_corsair_syndicate: 'corsair_abyssal_squall',
});

const MACRO_TO_KINGDOM_POLITY_ID = Object.freeze({
  polity_morningstar: KINGDOM_POLITY_IDS.MORNINGSTAR,
  kingdom_morningstar: KINGDOM_POLITY_IDS.MORNINGSTAR,
  polity_copperanvil: KINGDOM_POLITY_IDS.COPPERANVIL,
  commonwealth_copperanvil: KINGDOM_POLITY_IDS.COPPERANVIL,
  polity_emeraldbough: KINGDOM_POLITY_IDS.EMERALD_BOUGH,
  concord_emerald_bough: KINGDOM_POLITY_IDS.EMERALD_BOUGH,
  polity_ironthorn: KINGDOM_POLITY_IDS.IRONTHORN,
  marches_ironthorn: KINGDOM_POLITY_IDS.IRONTHORN,
});

function sanitizeSpacedMiddleDot(str) {
  if (typeof str !== 'string') return str;
  const spacedDot = ` ${String.fromCharCode(0x00b7)} `;
  return str.includes(spacedDot) ? str.split(spacedDot).join(' - ') : str;
}

function segmentIntersectsAabb2D(ax, az, bx, bz, minX, maxX, minZ, maxZ) {
  let t0 = 0.0;
  let t1 = 1.0;
  const dx = bx - ax;
  const dz = bz - az;
  const checks = [
    [-dx, ax - minX],
    [dx, maxX - ax],
    [-dz, az - minZ],
    [dz, maxZ - az],
  ];
  for (let i = 0; i < 4; i++) {
    const p = checks[i][0];
    const q = checks[i][1];
    if (Math.abs(p) < 1e-8) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
    }
  }
  return t0 <= t1;
}

function smoothstep01(t) {
  const c = t < 0 ? 0 : t > 1 ? 1 : t;
  return c * c * (3 - 2 * c);
}

const EXACT_CREATURE_IDS = new Set(CREATURE_SCULPT_CATALOG.map((c) => c.id));

const COMPASS_8_LABELS_ZH = Object.freeze([
  '正北',
  '东北',
  '正东',
  '东南',
  '正南',
  '西南',
  '正西',
  '西北',
]);

function computeBearingDegAndCompassZh(fromX, fromZ, toX, toZ) {
  const dx = (Number(toX) || 0) - (Number(fromX) || 0);
  const dz = (Number(toZ) || 0) - (Number(fromZ) || 0);
  if (Math.abs(dx) < 1e-5 && Math.abs(dz) < 1e-5) {
    return { distanceM: 0, bearingDeg: 0, compassZh: '脚下' };
  }
  const dist = Math.hypot(dx, dz);
  // +X is East (90 deg), -Z is North (0 deg), +Z is South (180 deg)
  const rawDeg = (Math.atan2(dx, -dz) * 180) / Math.PI;
  const bearingDeg = ((rawDeg % 360) + 360) % 360;
  const sector = Math.round(bearingDeg / 45) % 8;
  return {
    distanceM: Number(dist.toFixed(2)),
    bearingDeg: Number(bearingDeg.toFixed(1)),
    compassZh: COMPASS_8_LABELS_ZH[sector] || '正北',
  };
}

const V18_SUBTERRANEAN_STRATUM_ECOLOGY_CONFIG = Object.freeze({
  1: Object.freeze({
    stratumIndex: 1,
    stratumId: 'stratum_1_skylight_moss_ruin_graveyard',
    signatureHouses: Object.freeze([
      'sunken_royal_stone_cottage',
      'monster_gourmet_safe_camp_lodge',
      'adventurer_guild_relay_outpost_house',
    ]),
    floraSpecies: Object.freeze([
      'bioluminescent_cave_fern_and_moss',
      'barometz_lamb_pod_vine_trellis',
      'alchemical_moonlight_herb_bush',
    ]),
    ecologicalMonsters: Object.freeze([
      { id: 'walking_shriek_mushroom', nameZh: '走路尖叫菇' },
      { id: 'gelatinous_mana_slime', nameZh: '魔素果冻史莱姆' },
      { id: 'treasure_chest_mimic', nameZh: '伪装寄居宝箱怪' },
      { id: 'horned_almiraj_rabbit', nameZh: '独角狂暴兔' },
    ]),
    shaderProfile: Object.freeze({
      wetness: 0.22,
      snowAccumulation: 0.0,
      manaSporeGlow: 0.22,
      manaSporeColor: 0x6ee7b7,
      eclipseCrimsonTint: 0.0,
      moteColorHex: 0xd9f99d,
    }),
  }),
  2: Object.freeze({
    stratumIndex: 2,
    stratumId: 'stratum_2_bioluminescent_giant_mushroom_gorge',
    signatureHouses: Object.freeze([
      'underground_stream_watermill_house',
      'monster_gourmet_safe_camp_lodge',
      'orc_forager_timber_granary_hut',
    ]),
    floraSpecies: Object.freeze([
      'subterranean_colossal_azure_shroom',
      'bioluminescent_cave_fern_and_moss',
      'mistfen_mandrake_rosette_patch',
    ]),
    ecologicalMonsters: Object.freeze([
      { id: 'walking_shriek_mushroom', nameZh: '走路尖叫菇' },
      { id: 'screaming_mandrake', nameZh: '尖叫曼德拉草妖' },
      { id: 'giant_dungeon_scorpion', nameZh: '迷宫大蝎子' },
      { id: 'azure_pure_water_slime', nameZh: '净水蓝史莱姆' },
    ]),
    shaderProfile: Object.freeze({
      wetness: 0.36,
      snowAccumulation: 0.0,
      manaSporeGlow: 0.68,
      manaSporeColor: 0x38bdf8,
      eclipseCrimsonTint: 0.0,
      moteColorHex: 0x38bdf8,
    }),
  }),
  3: Object.freeze({
    stratumIndex: 3,
    stratumId: 'stratum_3_sunken_canal_water_town',
    signatureHouses: Object.freeze([
      'sunken_canal_bell_chapel',
      'monster_gourmet_safe_camp_lodge',
      'adventurer_guild_relay_outpost_house',
    ]),
    floraSpecies: Object.freeze([
      'leyline_mana_crystal_willow',
      'bioluminescent_cave_fern_and_moss',
      'alchemical_moonlight_herb_bush',
    ]),
    ecologicalMonsters: Object.freeze([
      { id: 'kelpie_water_steed', nameZh: '水栖凯尔派水马' },
      { id: 'azure_pure_water_slime', nameZh: '净水蓝史莱姆' },
      { id: 'treasure_chest_mimic', nameZh: '伪装寄居宝箱怪' },
      { id: 'gelatinous_mana_slime', nameZh: '魔素果冻史莱姆' },
    ]),
    shaderProfile: Object.freeze({
      wetness: 0.48,
      snowAccumulation: 0.0,
      manaSporeGlow: 0.35,
      manaSporeColor: 0x5eead4,
      eclipseCrimsonTint: 0.0,
      moteColorHex: 0x5eead4,
    }),
  }),
  4: Object.freeze({
    stratumIndex: 4,
    stratumId: 'stratum_4_dwarven_geothermal_terraces',
    signatureHouses: Object.freeze([
      'dwarven_geothermal_smithy_cabin',
      'monster_gourmet_safe_camp_lodge',
      'orc_forager_timber_granary_hut',
    ]),
    floraSpecies: Object.freeze([
      'volcanic_cinder_obsidian_thorn_tree',
      'bioluminescent_cave_fern_and_moss',
      'mistfen_mandrake_rosette_patch',
    ]),
    ecologicalMonsters: Object.freeze([
      { id: 'colonial_living_armor', nameZh: '软体群体活动铠甲' },
      { id: 'giant_dungeon_scorpion', nameZh: '迷宫大蝎子' },
      { id: 'treasure_chest_mimic', nameZh: '伪装寄居宝箱怪' },
      { id: 'basilisk_cockatrice', nameZh: '蛇尾鸡亚龙' },
    ]),
    shaderProfile: Object.freeze({
      wetness: 0.14,
      snowAccumulation: 0.0,
      manaSporeGlow: 0.26,
      manaSporeColor: 0xfb923c,
      eclipseCrimsonTint: 0.12,
      moteColorHex: 0xfdba74,
    }),
  }),
  5: Object.freeze({
    stratumIndex: 5,
    stratumId: 'stratum_5_buried_golden_country_pastoral',
    signatureHouses: Object.freeze([
      'buried_golden_village_farmhouse',
      'monster_gourmet_safe_camp_lodge',
      'sunken_royal_stone_cottage',
    ]),
    floraSpecies: Object.freeze([
      'golden_country_sun_apple_tree',
      'barometz_lamb_pod_vine_trellis',
      'alchemical_moonlight_herb_bush',
    ]),
    ecologicalMonsters: Object.freeze([
      { id: 'basilisk_cockatrice', nameZh: '蛇尾鸡亚龙' },
      { id: 'horned_almiraj_rabbit', nameZh: '独角狂暴兔' },
      { id: 'screaming_mandrake', nameZh: '尖叫曼德拉草妖' },
      { id: 'walking_shriek_mushroom', nameZh: '走路尖叫菇' },
    ]),
    shaderProfile: Object.freeze({
      wetness: 0.18,
      snowAccumulation: 0.0,
      manaSporeGlow: 0.30,
      manaSporeColor: 0xfde68a,
      eclipseCrimsonTint: 0.0,
      moteColorHex: 0xfef08a,
    }),
  }),
  6: Object.freeze({
    stratumIndex: 6,
    stratumId: 'stratum_6_mad_mage_mana_crystal_abyss',
    signatureHouses: Object.freeze([
      'mad_alchemist_hermit_tower_house',
      'ancient_seal_keeper_courtyard_manor',
      'monster_gourmet_safe_camp_lodge',
    ]),
    floraSpecies: Object.freeze([
      'leyline_mana_crystal_willow',
      'volcanic_cinder_obsidian_thorn_tree',
      'subterranean_colossal_azure_shroom',
    ]),
    ecologicalMonsters: Object.freeze([
      { id: 'demon_general_dullahan', nameZh: '无头骑士魔将' },
      { id: 'colonial_living_armor', nameZh: '软体群体活动铠甲' },
      { id: 'basilisk_cockatrice', nameZh: '蛇尾鸡亚龙' },
      { id: 'crimson_labyrinth_red_dragon', nameZh: '深层迷宫绯红炎龙' },
    ]),
    shaderProfile: Object.freeze({
      wetness: 0.20,
      snowAccumulation: 0.0,
      manaSporeGlow: 0.82,
      manaSporeColor: 0xa855f7,
      eclipseCrimsonTint: 0.28,
      moteColorHex: 0xc084fc,
    }),
  }),
});

const CAUSAL_ENTRANCE_TO_MONUMENT_ARCHETYPE = Object.freeze({
  sunken_imperial_rotunda: 'ancient_imperial_ruined_spire_gate',
  mossy_root_sinkhole: 'elven_worldtree_root_hollow_gate',
  coastal_tidal_sea_shaft: 'coastal_sea_cave_corsair_skull_gate',
  dwarven_gear_pithead: 'orcish_ironclad_mine_pithead_gate',
  glacial_ice_chasm: 'glacial_runic_monolith_portal',
  volcanic_basalt_maw: 'volcanic_obsidian_dragon_maw_gate',
});

const DEFAULT_ANCHOR_FACTIONS = Object.freeze({
  anchor_mill_gorge: 'wayfarer_guild',
  anchor_high_town: 'wayfarer_guild',
  anchor_sunken_abbey: 'sunken_bell_abbey',
  anchor_goblin_watch: 'border_wardens',
  anchor_faction_keep: 'silver_dawn_inquisition',
  anchor_abyss_cathedral: 'cinder_crown_cabal',
});

const DEFAULT_ANCHOR_ICONS = Object.freeze({
  anchor_mill_gorge: 'icon_anvil',
  anchor_high_town: 'icon_crown',
  anchor_sunken_abbey: 'icon_scroll',
  anchor_goblin_watch: 'icon_sword',
  anchor_faction_keep: 'icon_shield',
  anchor_abyss_cathedral: 'icon_fireball',
});

const PROSPERITY_LABELS_ZH = Object.freeze({
  ruined: '废墟倾颓',
  declining: '萧条凋敝',
  weathered: '风霜沧桑',
  prosperous: '富庶安宁',
  flourishing: '繁华盛世',
});

const SETTLEMENT_TYPE_ICONS = Object.freeze({
  village: 'icon_camp',
  outpost_camp: 'icon_bow',
  military_barracks: 'icon_shield',
  market_town: 'icon_anvil',
  grand_city: 'icon_crown',
  royal_capital: 'icon_crown',
  border_citadel: 'icon_sword',
});

/**
 * Patrol visual formation templates mapping FactionWorldSimulator patrol archetypes
 * to 3D leader & escort actor definitions (CreatureSculptFactory IDs or Humanoid + Racial voxelMorph).
 */
const PATROL_RIG_PROFILES = Object.freeze({
  merchant_heavy_caravan: {
    leader: { id: 'fighter', options: { primary: 0x9a6b2f, secondary: 0x475569, cape: 0xb45309 } },
    escorts: [
      { id: 'fighter', options: { primary: 0x64748b, rightHand: 'halberd', leftHand: 'heraldic_shield' } },
      { id: 'ranger', options: { primary: 0x4d6b3c, rightHand: 'recurve_bow' } },
    ],
  },
  mule_freight_train: {
    leader: { id: 'ranger', options: { primary: 0x855836, cape: 0x78350f } },
    escorts: [
      { id: 'fighter', options: { primary: 0x57534e } },
      { id: 'ranger', options: { primary: 0x526b2d } },
    ],
  },
  dwarf_ore_convoy: {
    leader: {
      id: 'fighter',
      options: {
        primary: 0xb45309,
        secondary: 0x52525b,
        voxelMorph: { heightScale: 0.80, widthScale: 1.18, beardType: 'dwarf_braided', hairHex: 0x9a3412 },
      },
    },
    escorts: [
      {
        id: 'duergar_hammerer',
        options: {},
      },
      {
        id: 'fighter',
        options: {
          primary: 0x78350f,
          voxelMorph: { heightScale: 0.80, widthScale: 1.18, beardType: 'dwarf_braided', hairHex: 0x451a03 },
        },
      },
    ],
  },
  inquisitor_justiciar_patrol: {
    leader: { id: 'inquisitor_justiciar', options: {} },
    escorts: [
      { id: 'cleric', options: { primary: 0xe2e8f0, secondary: 0xd97706, cape: 0xf8fafc } },
      { id: 'fighter', options: { primary: 0xcbd5e1, secondary: 0xb45309 } },
    ],
  },
  inquisitor_relic_escort: {
    leader: { id: 'inquisitor_justiciar', options: {} },
    escorts: [
      { id: 'fighter', options: { primary: 0xcbd5e1, secondary: 0x94a3b8 } },
      { id: 'cleric', options: { primary: 0xe2e8f0, secondary: 0xd97706 } },
    ],
  },
  blackwake_smuggler_skiff: {
    leader: { id: 'blackwake_corsair', options: {} },
    escorts: [
      { id: 'rogue', options: { primary: 0x1e293b, secondary: 0x0f766e } },
      { id: 'blackwake_corsair', options: {} },
    ],
  },
  blackwake_night_runners: {
    leader: { id: 'blackwake_corsair', options: {} },
    escorts: [
      { id: 'rogue', options: { primary: 0x1f2937, secondary: 0x334155 } },
      { id: 'rogue', options: { primary: 0x111827, secondary: 0x0f766e } },
    ],
  },
  druid_stag_rangers: {
    leader: {
      id: 'ranger',
      options: {
        primary: 0x166534,
        cape: 0x14532d,
        voxelMorph: { earType: 'elf_long', skinHex: 0xdcc09e, hairHex: 0x365314 },
      },
    },
    escorts: [
      { id: 'cleric', options: { primary: 0x15803d, voxelMorph: { earType: 'elf_long', skinHex: 0xd6b48e } } },
      { id: 'ranger', options: { primary: 0x3f6212 } },
    ],
  },
  crag_ranger_scouts: {
    leader: { id: 'ranger', options: { primary: 0x334155, cape: 0x1e293b } },
    escorts: [
      { id: 'fighter', options: { primary: 0x475569 } },
      { id: 'ranger', options: { primary: 0x3f6212 } },
    ],
  },
  lantern_vigil_monks: {
    leader: { id: 'cleric', options: { primary: 0x312e81, secondary: 0x94a3b8, rightHand: 'lantern' } },
    escorts: [
      { id: 'cleric', options: { primary: 0x374151, rightHand: 'lantern' } },
      { id: 'wizard', options: { primary: 0x1e3a5f } },
    ],
  },
  starfall_rift_surveyors: {
    leader: {
      id: 'wizard',
      options: {
        primary: 0x1d4ed8,
        secondary: 0xd4af37,
        voxelMorph: { earType: 'elf_long', skinHex: 0xe6ccb2, eyeHex: 0x38bdf8 },
      },
    },
    escorts: [
      { id: 'wizard', options: { primary: 0x1e3a8a, voxelMorph: { earType: 'half_elf_pointed' } } },
      { id: 'fighter', options: { primary: 0x334155, secondary: 0xd4af37 } },
    ],
  },
  myconid_spore_shepherds: {
    leader: { id: 'myconid_sovereign', options: {} },
    escorts: [
      { id: 'myconid_sprout', options: {} },
      { id: 'myconid_sprout', options: {} },
    ],
  },
  cabal_defector_couriers: {
    leader: {
      id: 'warlock',
      options: {
        primary: 0x581c87,
        secondary: 0x991b1b,
        voxelMorph: { hornType: 'tiefling_swept', skinHex: 0xb85d56, eyeHex: 0xff7b1f },
      },
    },
    escorts: [
      { id: 'rogue', options: { primary: 0x27272a } },
      { id: 'drow_shadowblade', options: {} },
    ],
  },
  goblin_raiding_party: {
    leader: { id: 'bugbear_chieftain', options: {} },
    escorts: [
      { id: 'goblin', options: {} },
      { id: 'goblin_archer', options: { variant: 'archer' } },
    ],
  },
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hashSeedInt(seedStr) {
  const s = String(seedStr || 'CINDER-7042-GORGE');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function disposeGroupGeometries(group) {
  if (!group || typeof group.traverse !== 'function') return;
  group.traverse((node) => {
    if (node && node.isMesh && node.geometry && !node.userData?.sharedCachedGeometry) {
      node.geometry.dispose();
    }
  });
}

function disposeObject3DSubtreeComplete(root, protectedMaterials = null) {
  if (!root) return;
  if (typeof root.traverse === 'function') {
    root.traverse((node) => {
      if (!node) return;
      if (
        node.geometry &&
        !node.userData?.sharedCachedGeometry &&
        typeof node.geometry.dispose === 'function'
      ) {
        node.geometry.dispose();
      }
      const mat = node.material;
      if (Array.isArray(mat)) {
        for (let i = 0; i < mat.length; i++) {
          const m = mat[i];
          if (
            m &&
            !m.userData?.sharedCachedMaterial &&
            (!protectedMaterials || !protectedMaterials.has(m)) &&
            typeof m.dispose === 'function'
          ) {
            m.dispose();
          }
        }
      } else if (
        mat &&
        !mat.userData?.sharedCachedMaterial &&
        (!protectedMaterials || !protectedMaterials.has(mat)) &&
        typeof mat.dispose === 'function'
      ) {
        mat.dispose();
      }
    });
  }
  if (root.parent && typeof root.parent.remove === 'function') {
    root.parent.remove(root);
  }
}

/**
 * Evaluates ramp/stair interpolation or floor elevation inside a single ArchitecturalComplexBase
 * with full referenceY disambiguation for multi-story overlapping decks, balconies, and piers.
 */
function sampleComplexElevationAt(complex, wx, wz, refY = null) {
  const wp = complex.worldPos || { x: 0, y: 0, z: 0 };
  const reach = (complex.footprintRadius || 34) + 8.0;
  if (Math.abs(wx - wp.x) > reach || Math.abs(wz - wp.z) > reach) {
    return null;
  }

  let candidateY = null;
  let candidateDist = Infinity;
  const hasRef = typeof refY === 'number' && Number.isFinite(refY);

  // 1. Check sloped stairs, gangplanks, and ramps with bounding boxes
  const stairs = complex.stairsAndLadders;
  if (Array.isArray(stairs)) {
    for (let i = 0; i < stairs.length; i++) {
      const st = stairs[i];
      if (st.type === 'ladder' || st.type === 'jump_gap') continue;
      if (
        typeof st.minX === 'number' &&
        typeof st.maxX === 'number' &&
        typeof st.minZ === 'number' &&
        typeof st.maxZ === 'number' &&
        wx >= st.minX &&
        wx <= st.maxX &&
        wz >= st.minZ &&
        wz <= st.maxZ
      ) {
        let rampY = (st.bottomY + st.topY) * 0.5;
        const bx = st.bottomExit?.x;
        const bz = st.bottomExit?.z;
        const tx = st.topExit?.x;
        const tz = st.topExit?.z;
        if (
          typeof bx === 'number' &&
          typeof bz === 'number' &&
          typeof tx === 'number' &&
          typeof tz === 'number'
        ) {
          const vx = tx - bx;
          const vz = tz - bz;
          const lenSq = vx * vx + vz * vz;
          if (lenSq > 1e-5) {
            const t = clamp(((wx - bx) * vx + (wz - bz) * vz) / lenSq, 0, 1);
            rampY = st.bottomY + (st.topY - st.bottomY) * t;
          }
        }
        if (!hasRef) {
          if (candidateY === null || rampY > candidateY) candidateY = rampY;
        } else {
          const d = Math.abs(rampY - refY);
          if (d < candidateDist) {
            candidateDist = d;
            candidateY = rampY;
          }
        }
      }
    }
  }

  // 2. Check walkable floor slabs
  const floors = complex.floors;
  if (Array.isArray(floors) && floors.length > 0) {
    if (!hasRef) {
      const topFloorY =
        typeof complex.queryWalkableFloorY === 'function'
          ? complex.queryWalkableFloorY(wx, wz)
          : null;
      if (topFloorY !== null && (candidateY === null || topFloorY >= candidateY)) {
        candidateY = topFloorY;
      }
    } else {
      for (let i = 0; i < floors.length; i++) {
        const fl = floors[i];
        if (wx >= fl.minX && wx <= fl.maxX && wz >= fl.minZ && wz <= fl.maxZ) {
          const d = Math.abs(fl.y - refY);
          if (d < candidateDist) {
            candidateDist = d;
            candidateY = fl.y;
          }
        }
      }
    }
  }

  return candidateY;
}

/* ============================================================================
 * Causal Geography Settlement, Hostile Domain & Shoreline Helpers
 * ========================================================================== */

function resolveMacroSettlementUrbanPlan(macroItem, index = 0) {
  const subtype = String(macroItem?.subtype || '').toLowerCase();
  const macroZone = String(macroItem?.macroZone || '').toLowerCase();
  const tier = String(macroItem?.tier || '').toLowerCase();
  const sType = String(macroItem?.settlementType || '').toLowerCase();

  if (subtype.includes('harbor') || subtype.includes('port') || macroZone === 'ocean_coast') {
    return {
      morphologyId: URBAN_PLAN_MORPHOLOGY_IDS.CANAL_HARBOR_QUAYSIDE,
      planningTier: tier === 'small_village' ? URBAN_PLANNING_TIERS.SEMI_ORGANIC : URBAN_PLANNING_TIERS.HIGH_PLANNED,
    };
  }
  if (subtype.includes('human_alluvial_capital') || subtype.includes('imperial')) {
    return {
      morphologyId: URBAN_PLAN_MORPHOLOGY_IDS.IMPERIAL_TERRACED_ACROPOLIS,
      planningTier: URBAN_PLANNING_TIERS.HIGH_PLANNED,
    };
  }
  if (subtype.includes('elf_lake') || subtype.includes('birch') || subtype.includes('glade')) {
    return {
      morphologyId: URBAN_PLAN_MORPHOLOGY_IDS.SYLVAN_PETAL_CANOPY,
      planningTier: tier === 'royal_capital' ? URBAN_PLANNING_TIERS.HIGH_PLANNED : URBAN_PLANNING_TIERS.SEMI_ORGANIC,
    };
  }
  if (subtype.includes('dwarf') || subtype.includes('mining')) {
    return {
      morphologyId: URBAN_PLAN_MORPHOLOGY_IDS.DWARVEN_SUNKEN_FOUNDRY_BOWL,
      planningTier: tier === 'royal_capital' ? URBAN_PLANNING_TIERS.HIGH_PLANNED : URBAN_PLANNING_TIERS.SEMI_ORGANIC,
    };
  }
  if (subtype.includes('north_pass_citadel') || sType === 'border_citadel') {
    return {
      morphologyId: URBAN_PLAN_MORPHOLOGY_IDS.CONCENTRIC_SPIRAL_CITADEL,
      planningTier: URBAN_PLANNING_TIERS.HIGH_PLANNED,
    };
  }
  if (subtype.includes('pass_fortress') || sType === 'military_barracks') {
    return {
      morphologyId: URBAN_PLAN_MORPHOLOGY_IDS.LINEAR_PASS_BASTION,
      planningTier: URBAN_PLANNING_TIERS.SEMI_ORGANIC,
    };
  }
  if (subtype.includes('market_town') || sType === 'market_town') {
    return {
      morphologyId: URBAN_PLAN_MORPHOLOGY_IDS.ORGANIC_Y_CROSSROADS_MARKET,
      planningTier: URBAN_PLANNING_TIERS.SEMI_ORGANIC,
    };
  }
  // Small villages default to underdeveloped unplanned organic hamlets (with occasional crossroads hamlet variety)
  if (index % 5 === 4 && subtype.includes('tea')) {
    return {
      morphologyId: URBAN_PLAN_MORPHOLOGY_IDS.ORGANIC_Y_CROSSROADS_MARKET,
      planningTier: URBAN_PLANNING_TIERS.SEMI_ORGANIC,
    };
  }
  return {
    morphologyId: URBAN_PLAN_MORPHOLOGY_IDS.UNPLANNED_ORGANIC_HAMLET,
    planningTier: URBAN_PLANNING_TIERS.UNDERDEVELOPED,
  };
}

function buildCausalKingdomSettlementSeeds(macroGraph) {
  if (!macroGraph || typeof macroGraph.getMacroSettlementPlacements !== 'function') {
    return null;
  }
  const raw = macroGraph.getMacroSettlementPlacements();
  if (!Array.isArray(raw) || raw.length === 0) return null;

  const prosperityCycle = [
    PROSPERITY_STATES.FLOURISHING,
    PROSPERITY_STATES.PROSPEROUS,
    PROSPERITY_STATES.FLOURISHING,
    PROSPERITY_STATES.PROSPEROUS,
    PROSPERITY_STATES.DECLINING,
  ];

  return raw.map((item, idx) => {
    const polityId =
      MACRO_TO_KINGDOM_POLITY_ID[item.polityId] ||
      KINGDOM_POLITIES[idx % KINGDOM_POLITIES.length].id;
    const plan = resolveMacroSettlementUrbanPlan(item, idx);
    const isCap = item.tier === 'royal_capital';
    return {
      id: item.id,
      name: sanitizeSpacedMiddleDot(item.nameZh || item.name),
      nameZh: sanitizeSpacedMiddleDot(item.nameZh || item.name),
      nameEn: item.nameEn || '',
      polityId,
      subtype: item.subtype || null,
      isRoyalCapital: isCap,
      isCanonicalMacroAnchor: true,
      settlementType: isCap && item.settlementType !== 'border_citadel'
        ? SETTLEMENT_TYPES.GRAND_CITY
        : (item.settlementType || SETTLEMENT_TYPES.VILLAGE),
      prosperityState: isCap
        ? PROSPERITY_STATES.FLOURISHING
        : prosperityCycle[idx % prosperityCycle.length],
      morphologyId: plan.morphologyId,
      planningTier: plan.planningTier,
      x: item.x,
      y: item.baseY ?? item.y,
      z: item.z,
      causalSiteReasonZh: item.causalSiteReasonZh || '',
    };
  });
}

function buildCausalHostileDomainsFromMacroGraph(macroGraph) {
  const templatesByFaction = new Map(
    DEFAULT_HOSTILE_FACTION_DOMAINS.map((d) => [d.factionId, d])
  );
  if (!macroGraph || typeof macroGraph.getHostileFactionDomains !== 'function') {
    return DEFAULT_HOSTILE_FACTION_DOMAINS;
  }
  const macroDomains = macroGraph.getHostileFactionDomains();
  if (!Array.isArray(macroDomains) || macroDomains.length === 0) {
    return DEFAULT_HOSTILE_FACTION_DOMAINS;
  }

  const clampDomainCoord = (val) => clamp(Math.round(Number(val) || 0), -865, 865);
  const clampSiteCoord = (val) => clamp(Math.round(Number(val) || 0), -932, 932);

  const built = [];
  const usedFactions = new Set();

  for (let i = 0; i < macroDomains.length; i++) {
    const md = macroDomains[i];
    const canonicalFactionId =
      MACRO_TO_CANONICAL_HOSTILE_FACTION[md.factionId] || 'cinder_crown_cult';
    if (usedFactions.has(canonicalFactionId)) continue;
    usedFactions.add(canonicalFactionId);

    const tpl = templatesByFaction.get(canonicalFactionId) || DEFAULT_HOSTILE_FACTION_DOMAINS[0];
    const cx = clampDomainCoord(md.x ?? md.center?.x ?? tpl.centerX);
    const cz = clampDomainCoord(md.z ?? md.center?.z ?? tpl.centerZ);
    const dxShift = cx - tpl.centerX;
    const dzShift = cz - tpl.centerZ;

    const coreRadiusM = Math.max(96, Number(md.radius ?? tpl.coreRadiusM ?? 120));
    const outerRadiusM = Math.max(coreRadiusM + 75, Number(md.falloffRadius ?? tpl.outerRadiusM ?? 255));

    const stronghold = {
      ...(tpl.stronghold || {}),
      siteId: tpl.stronghold?.siteId || `${md.id}_stronghold`,
      nameZh: sanitizeSpacedMiddleDot(md.strongholdNameZh || tpl.stronghold?.nameZh),
      x: cx,
      z: cz,
      yawRad: Number(tpl.stronghold?.yawRad ?? 0),
    };

    const outposts = (tpl.outposts || []).map((op, opIdx) => {
      const relX = (op.x ?? tpl.centerX) - tpl.centerX;
      const relZ = (op.z ?? tpl.centerZ) - tpl.centerZ;
      return {
        ...op,
        siteId: op.siteId || `${md.id}_outpost_${opIdx}`,
        x: clampSiteCoord(tpl.centerX + dxShift + relX),
        z: clampSiteCoord(tpl.centerZ + dzShift + relZ),
        yawRad: Number(op.yawRad ?? 0),
      };
    });

    built.push({
      domainId: md.id || tpl.domainId,
      factionId: canonicalFactionId,
      nameZh: sanitizeSpacedMiddleDot(md.nameZh || tpl.nameZh),
      nameEn: md.nameEn || tpl.nameEn,
      centerX: cx,
      centerZ: cz,
      rawMacroCenterX: Number(md.x ?? cx),
      rawMacroCenterZ: Number(md.z ?? cz),
      coreRadiusM,
      outerRadiusM,
      stronghold,
      outposts,
    });
  }

  for (const tpl of DEFAULT_HOSTILE_FACTION_DOMAINS) {
    if (!usedFactions.has(tpl.factionId)) {
      built.push(tpl);
      usedFactions.add(tpl.factionId);
    }
  }

  return built;
}

const _SHARED_MACRO_WORLD_GRAPH_CACHE = new Map();

// Reuse the real placement and terrain validation before tearing down a live world.
// No scene, material, collider or streaming job is created by this dry load.
export function validateWonderSave(worldSeed,state) {
  if (state==null) return;
  const world=createWonderWorld({worldSeed,state,seedInt:hashSeedInt(worldSeed),
    macroWorld:resolveSharedMacroWorldGraph(worldSeed)});
  world.dispose();
}

function resolveSharedMacroWorldGraph(seed) {
  const normSeed = String(seed || 'CINDER-7042-GORGE');
  if (typeof MacroWorldGraph.getShared === 'function') {
    const shared = MacroWorldGraph.getShared(normSeed);
    if (shared) return shared;
  }
  let cached = _SHARED_MACRO_WORLD_GRAPH_CACHE.get(normSeed);
  if (!cached) {
    if (_SHARED_MACRO_WORLD_GRAPH_CACHE.size >= 4) {
      const oldestKey = _SHARED_MACRO_WORLD_GRAPH_CACHE.keys().next().value;
      _SHARED_MACRO_WORLD_GRAPH_CACHE.delete(oldestKey);
    }
    cached = new MacroWorldGraph(normSeed);
    _SHARED_MACRO_WORLD_GRAPH_CACHE.set(normSeed, cached);
  }
  return cached;
}

/* ============================================================================
 * UnifiedOpenWorldDirector
 * ========================================================================== */

export class UnifiedOpenWorldDirector {
  /**
   * Supports both `new UnifiedOpenWorldDirector({ scene, cameraController, seed, ... })`
   * and `new UnifiedOpenWorldDirector(scene, options)`.
   */
  constructor(sceneOrOptions = {}, maybeOptions = {}) {
    const bootT0 = typeof performance !== 'undefined' ? performance.now() : 0;

    let scene = null;
    let options = {};

    if (
      sceneOrOptions &&
      typeof sceneOrOptions === 'object' &&
      (sceneOrOptions.isScene || sceneOrOptions.isObject3D || typeof sceneOrOptions.add === 'function')
    ) {
      scene = sceneOrOptions;
      options = maybeOptions || {};
    } else {
      options = sceneOrOptions || {};
      scene = options.scene || options.renderer3d?.scene || new THREE.Scene();
    }

    this.scene = scene;
    this._preExistingSceneChildren = new Set(
      Array.isArray(this.scene?.children) ? this.scene.children : []
    );
    this._ownedSceneRoots = new Set();
    this._ownsPbrMaterial = !Boolean(options.materials?.pbrMaterial || options.materials?.solidMaterial);
    this._ownsEmissiveMaterial = !Boolean(options.materials?.emissiveMaterial);
    this._lastOutdoorCurtainsVisibleState = null;
    this.renderer3d = options.renderer3d || options.sceneRenderer || null;
    this.sceneRenderer = options.sceneRenderer || this.renderer3d || null;
    this.atmosphere = options.atmosphere || options.weather3d || this.renderer3d?.atmosphere || null;
    this.seasonDirector = options.seasonDirector || options.seasons || null;
    this._ownsInternalSeasonDirector = false;
    this._activeWeatherShaderState = {
      weatherId: 'clear_radiant_breeze',
      v18WeatherId: 'clear_radiant_breeze',
      weatherNameZh: '晴空微风',
      intensity: 1.0,
      wetness: 0.0,
      snowAccumulation: 0.0,
      manaSporeGlow: 0.0,
      eclipseCrimsonTint: 0.0,
      lightningFlash: 0.0,
      frostRimIntensity: 0.0,
      sakuraBloomRatio: 0.0,
      subterraneanSuppressed: false,
      outdoorCurtainVisible: true,
    };
    this._activeSubterraneanState = null;
    this.invalidateSpatialEvidence('domain_subterranean_exit');
    this._unmountV19SubterraneanSparseOverlay();
    this._currentWorldDomain = V19_WORLD_DOMAINS.SURFACE_CONTINENT;
    this._savedSurfaceStateBeforeLabyrinth = null;
    this._inLabyrinthWalkableYGuard = false;
    this.audio = options.audio || null;
    this.perfOptimizer = options.perfOptimizer || null;
    this.worldClusterCuller =
      options.worldClusterCuller ||
      options.clusterCuller ||
      this.perfOptimizer?.clusterCuller ||
      new WorldClusterBroadphaseCuller3D();
    this.clusterCuller = this.worldClusterCuller;
    this._registeredWorldClusterSpecs = new Map();
    this._clusterFrustum = new THREE.Frustum();
    this._clusterProjScreenMatrix = new THREE.Matrix4();
    this._clusterTestSphere = new THREE.Sphere();
    this._lastClusterCullStats = { registeredClusters: 0, visibleClusters: 0, culledClusters: 0 };
    this.floatingArchipelago = options.floatingArchipelago || null;
    this._hourOfDay = Number.isFinite(Number(options.hourOfDay)) ? Number(options.hourOfDay) : 10.5;
    this._weatherState = String(options.weatherState || 'clear');
    this._lastSyncedClockHour = null;
    this._lastSyncedWeatherState = null;
    this._lastSyncedPopRef = null;
    this._lastSyncedFaunaRef = null;
    this._clockSyncAccumSec = 0;
    this.onHostileDomainEntered =
      typeof options.onHostileDomainEntered === 'function' ? options.onHostileDomainEntered : null;

    this.cameraController = options.cameraController || this.renderer3d?.cameraController || null;
    this.seed = String(options.seed || options.macroGraph?.seed || options.macroWorld?.seed || 'CINDER-7042-GORGE');
    this.seedInt = hashSeedInt(this.seed);

    this.strictRenderRadius = Boolean(options.strictRenderRadius);
    this.renderRadius = this.strictRenderRadius
      ? Math.max(1, Number(options.renderRadius ?? 3))
      : Math.max(3, Number(options.renderRadius ?? 3));
    this._baseRenderRadius = this.renderRadius;

    this.expansionLoadRadius = Number(options.expansionLoadRadius ?? EXPANSION_LOAD_RADIUS_M);
    this.expansionUnloadRadius = Number(
      options.expansionUnloadRadius ?? Math.max(this.expansionLoadRadius + 45, EXPANSION_UNLOAD_RADIUS_M)
    );
    this.patrolLoadRadius = Number(options.patrolLoadRadius ?? PATROL_LOAD_RADIUS_M);
    this.patrolUnloadRadius = Number(
      options.patrolUnloadRadius ?? Math.max(this.patrolLoadRadius + 25, PATROL_UNLOAD_RADIUS_M)
    );
    this.regionalFacilityLoadRadius = Number(
      options.regionalFacilityLoadRadius ?? REGIONAL_FACILITY_LOAD_RADIUS_M
    );
    this.regionalFacilityUnloadRadius = Number(
      options.regionalFacilityUnloadRadius ??
        Math.max(this.regionalFacilityLoadRadius + 55, REGIONAL_FACILITY_UNLOAD_RADIUS_M)
    );
    this.causalRoadPropLoadRadius = Number(
      options.causalRoadPropLoadRadius ?? CAUSAL_ROAD_PROP_LOAD_RADIUS_M
    );
    this.causalRoadPropUnloadRadius = Number(
      options.causalRoadPropUnloadRadius ??
        Math.max(this.causalRoadPropLoadRadius + 45, CAUSAL_ROAD_PROP_UNLOAD_RADIUS_M)
    );
    this.outskirtsPropLoadRadius = Number(
      options.outskirtsPropLoadRadius ?? OUTSKIRTS_ENCLAVE_PROP_LOAD_RADIUS_M
    );
    this.outskirtsPropUnloadRadius = Number(
      options.outskirtsPropUnloadRadius ??
        Math.max(this.outskirtsPropLoadRadius + 48, OUTSKIRTS_ENCLAVE_PROP_UNLOAD_RADIUS_M)
    );
    this.neutralInhabitantLoadRadius = Number(
      options.neutralInhabitantLoadRadius ?? NEUTRAL_INHABITANT_LOAD_RADIUS_M
    );
    this.neutralInhabitantUnloadRadius = Number(
      options.neutralInhabitantUnloadRadius ??
        Math.max(this.neutralInhabitantLoadRadius + 36, NEUTRAL_INHABITANT_UNLOAD_RADIUS_M)
    );
    this.labyrinthMonumentLoadRadius = Number(
      options.labyrinthMonumentLoadRadius ?? LABYRINTH_MONUMENT_LOAD_RADIUS_M
    );
    this.labyrinthMonumentUnloadRadius = Number(
      options.labyrinthMonumentUnloadRadius ??
        Math.max(this.labyrinthMonumentLoadRadius + 60, LABYRINTH_MONUMENT_UNLOAD_RADIUS_M)
    );
    this.griffonRoostLoadRadius = Number(
      options.griffonRoostLoadRadius ?? GRIFFON_ROOST_LOAD_RADIUS_M
    );
    this.griffonRoostUnloadRadius = Number(
      options.griffonRoostUnloadRadius ??
        Math.max(this.griffonRoostLoadRadius + 60, GRIFFON_ROOST_UNLOAD_RADIUS_M)
    );
    this.maxExpansionsPerFrame = Math.max(1, Number(options.maxExpansionsPerFrame ?? 2));
    this.fastBoot = options.fastBoot !== false;

    // 1. Expand 3D Camera Bounds across the full continent + skyriding ceiling [-1385..+1385, -18..+280, -1385..+1385]
    this.applyExpandedCameraBounds(this.cameraController);

    // 2. Initialize or adopt Shared Core Terrain Graph, Streamer, NavGrid & Sculptor
    this.macroGraph =
      options.macroGraph ||
      options.macroWorld ||
      (typeof MacroWorldGraph.getShared === 'function'
        ? MacroWorldGraph.getShared(this.seed)
        : resolveSharedMacroWorldGraph(this.seed));
    this.macroWorld = this.macroGraph;
    this.baseNavGrid = options.navGrid || new NavGrid3D(this.macroGraph);
    this.navGrid = this.baseNavGrid;
    this._externalSpatialWorld = options.spatialWorld || null;
    this._externalSpatialEvidence = options.spatialEvidence || null;
    this.spatialEvidence = this._externalSpatialEvidence;
    this._spatialIsLoadedFn = typeof options.spatialIsLoaded === 'function' ? options.spatialIsLoaded : null;
    this._residents = options.residents || null;
    this._residentScene = options.residentScene || options.residents?.scene || null;
    this._activePaths = options.activePaths instanceof Map ? options.activePaths : null;
    this._activeFrameId = null;
    this._lastLegacyRoutineTickKey = null;
    this._legacyRoutineTickSeq = 0;

    this.sharedMaterials = {
      pbrMaterial: options.materials?.pbrMaterial || options.materials?.solidMaterial || createVoxelPBRMaterial(),
      emissiveMaterial: options.materials?.emissiveMaterial || createVoxelEmissiveMaterial(),
    };
    this.sharedMaterials.solidMaterial = this.sharedMaterials.pbrMaterial;

    this.wonderWorld = createWonderWorld({
      macroWorld: this.macroGraph, worldSeed: this.seed, seedInt: this.seedInt,
      state: options.wonderState, materials: this.sharedMaterials,
    });
    this.wonderIdentity = this.wonderWorld.identity;
    this.streaming = options.streaming ?? null;
    let streamerStreaming = options.streaming;
    if (
      streamerStreaming &&
      typeof streamerStreaming === 'object' &&
      !Array.isArray(streamerStreaming) &&
      (Object.getPrototypeOf(streamerStreaming) === Object.prototype ||
        Object.getPrototypeOf(streamerStreaming) === null) &&
      streamerStreaming.ok === undefined &&
      ((streamerStreaming.budget === undefined &&
        (this.renderer3d?.renderBudget || this.renderer3d?.shaderQualityTier)) ||
        (streamerStreaming.capabilities === undefined && this.renderer3d?.isSoftwareRenderer === true))
    ) {
      const ownNames = Object.getOwnPropertyNames(streamerStreaming);
      const hasUnsafe = ownNames.some((k) => {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return true;
        const d = Object.getOwnPropertyDescriptor(streamerStreaming, k);
        return !d || Boolean(d.get || d.set);
      });
      if (!hasUnsafe) {
        streamerStreaming = { ...streamerStreaming };
        if (
          streamerStreaming.budget === undefined &&
          (this.renderer3d?.renderBudget || this.renderer3d?.shaderQualityTier)
        ) {
          streamerStreaming.budget = {
            ...(this.renderer3d?.renderBudget ? { renderBudget: this.renderer3d.renderBudget } : {}),
            ...(this.renderer3d?.shaderQualityTier ? { shaderQuality: this.renderer3d.shaderQualityTier } : {}),
          };
        }
        if (streamerStreaming.capabilities === undefined && this.renderer3d?.isSoftwareRenderer === true) {
          streamerStreaming.capabilities = { softwareRenderer: true };
        }
      }
    }
    this.chunkStreamer =
      options.chunkStreamer ||
      new ChunkStreamer3D(this.scene, this.macroGraph, {
        wonderWorld: this.wonderWorld,
        renderRadius: this.renderRadius,
        unloadRadius: Math.max(this.renderRadius + 1, 4),
        maxChunksPerFrame: options.maxChunksPerFrame ?? 3,
        fastBoot: this.fastBoot,
        pbrMaterial: this.sharedMaterials.pbrMaterial,
        emissiveMaterial: this.sharedMaterials.emissiveMaterial,
        ...(streamerStreaming !== undefined ? { streaming: streamerStreaming } : {}),
        ...(options.resourceScope ? { bufferScope: options.resourceScope } : {}),
      });
    this.streamingPolicy = this.chunkStreamer.getStreamingPolicy?.() ?? null;

    if (!this.strictRenderRadius && this.chunkStreamer.renderRadius < 3) {
      this.chunkStreamer.renderRadius = 3;
      this.chunkStreamer.unloadRadius = Math.max(this.chunkStreamer.unloadRadius || 4, 4);
    }
    this.chunkStreamer.frameBudgetMs = options.chunkFrameBudgetMs ?? 15.0;

    if (this.chunkStreamer.pbrMaterial) {
      this.sharedMaterials.pbrMaterial = this.chunkStreamer.pbrMaterial;
      this.sharedMaterials.solidMaterial = this.chunkStreamer.pbrMaterial;
    }
    if (this.chunkStreamer.emissiveMaterial) {
      this.sharedMaterials.emissiveMaterial = this.chunkStreamer.emissiveMaterial;
    }

    // Install full-continent [-88..87] chunk window support immediately so initial & far-field primes work across +-1408m
    this._installContinentChunkDomainExtension();

    this.heroicSculptor =
      options.heroicSculptor ||
      new HeroicMiniatureSculptor3D({
        pbrMaterial: this.sharedMaterials.pbrMaterial,
        emissiveMaterial: this.sharedMaterials.emissiveMaterial,
      });

    this.sculptor = options.sculptor || this.heroicSculptor;

    // 3. Catalog References (Biomes, Wonders, 12 Expansion Complexes, Creatures, 10 Factions, 4 Kingdoms, 5 Hostile Domains)
    this.biomes = NATURAL_BIOMES;
    this.wonders = this.wonderWorld.placements;
    this.chunkStreamer.wonderWorld = this.wonderWorld;
    for (const { plan, min, max } of this.wonderWorld.fields.values()) {
      this.chunkStreamer.registerExclusionZone?.({
        id: plan.id, minX: min[0], minZ: min[2], maxX: max[0], maxZ: max[2], pad: 0.25,
      });
    }
    this.settlementsA = SETTLEMENTS_GROUP_A;
    this.strongholdsB = STRONGHOLDS_GROUP_B;
    this.expansionComplexes = [...SETTLEMENTS_GROUP_A, ...STRONGHOLDS_GROUP_B];
    this.expansionComplexMap = new Map(this.expansionComplexes.map((c) => [c.id, c]));
    this.creatureCatalog = CREATURE_SCULPT_CATALOG;
    this.factions = SWORD_COAST_FACTIONS;
    this.kingdomPolities = KINGDOM_POLITIES;
    this.hostileFactionsCatalog = HOSTILE_FACTIONS_CATALOG;
    this.neutralFactionsCatalog = NEUTRAL_FACTION_CATALOG;

    // 4. Scene Layers for Streamed Expansion Architecture, Geological Wonders, Regional Facilities & 3D Faction Patrols
    this.complexGroup = new THREE.Group();
    this.complexGroup.name = 'ExpansionSettlementsAndStrongholds';
    this.wonderGroup = new THREE.Group();
    this.wonderGroup.name = 'ExpansionGeologicalWonders';
    this.patrolGroup = new THREE.Group();
    this.patrolGroup.name = 'LiveFactionRoadPatrols';
    this.regionalFacilitiesGroup = new THREE.Group();
    this.regionalFacilitiesGroup.name = 'RegionalForgesWaystationsAndPiers3D';
    this.causalRoadPropsGroup = new THREE.Group();
    this.causalRoadPropsGroup.name = 'CausalRoadAndBorderMicroProps3D';
    this.labyrinthMonumentsGroup = new THREE.Group();
    this.labyrinthMonumentsGroup.name = 'OverworldLabyrinthMonuments3D';
    this.griffonRoostsGroup = new THREE.Group();
    this.griffonRoostsGroup.name = 'RoyalGriffonRoostsAndStablePosts3D';
    this.outskirtsAndEnclavePropsGroup = new THREE.Group();
    this.outskirtsAndEnclavePropsGroup.name = 'OutskirtsAndEnclaveTerritoryProps3D';
    this.neutralInhabitantsGroup = new THREE.Group();
    this.neutralInhabitantsGroup.name = 'NeutralEnclaveInhabitantsAndCamels3D';

    this.scene.add(this.complexGroup);
    this.scene.add(this.wonderGroup);
    this.scene.add(this.patrolGroup);
    this.scene.add(this.regionalFacilitiesGroup);
    this.scene.add(this.causalRoadPropsGroup);
    this.scene.add(this.outskirtsAndEnclavePropsGroup);
    this.scene.add(this.neutralInhabitantsGroup);
    this.scene.add(this.labyrinthMonumentsGroup);
    this.scene.add(this.griffonRoostsGroup);

    this.loadedComplexes = new Map();
    this.loadedWonders = new Map();
    this._pendingWonders = new Map();
    this.loadedRegionalFacilities = new Map();
    this.loadedCausalRoadProps = new Map();
    this.loadedOutskirtsProps = new Map();
    this.loadedLabyrinthMonuments = new Map();
    this.loadedGriffonRoosts = new Map();
    this._externalLabyrinthMeshes = new Map();
    this.activePatrolRigs = new Map();
    this._patrolRigPool = new Map();
    this.activeNeutralInhabitantRigs = new Map();
    this._neutralInhabitantRigPool = new Map();
    this.neutralEnclavePopulation = null;
    this._neutralInhabitantsPopulated = false;

    this.unlockedLocationIds = new Set(options.unlockedLocationIds || []);
    this.discoveredLocationIds = new Set();

    // 5. Build Fixed 18-Location Master Atlas first (preserving indices 0..17)
    this._fixedMasterLocations = this._buildMasterLocationAtlas();
    this._masterLocations = [...this._fixedMasterLocations];
    for (const loc of this._masterLocations) {
      if (loc.discoveredOnStart) {
        this.discoveredLocationIds.add(loc.id);
      }
    }

    this._focusX = Number(options.initialFocus?.x ?? 0);
    this._focusZ = Number(options.initialFocus?.z ?? 0);
    this._playerPos = { x: this._focusX, y: 5.5, z: this._focusZ };
    this._combatActive = false;
    this._elapsed = 0;
    this._raycastMeshesCache = [];
    this._raycastCacheDirty = true;
    this._lastChunkCount = -1;
    this._lastKingdomLoadedCount = -1;
    this._lastScenicLoadedCount = -1;
    this._lastHostileLoadedCount = -1;
    this._lastNeutralLoadedCount = -1;
    this._syncedKingdomExclusionKeys = new Set();
    this._seasonVisualState = {
      seasonId: 'autumn',
      snowAccumulation: 0,
      wetness: 0,
      fogColor: null,
    };

    this._hostileAtmosphereState = {
      active: false,
      inDomain: false,
      justEnteredDomain: false,
      justExitedDomain: false,
      enteredAtElapsedSec: null,
      weight: 0.0,
      smoothedGloom: 0.0,
      dominantFactionId: null,
      dominantFactionNameZh: null,
      dominantDomainId: null,
      dominantDomainNameZh: null,
      nearestSiteId: null,
      nearestSiteNameZh: null,
      distanceToNearestDomainCenterM: Infinity,
      distanceToNearestSiteM: Infinity,
      threatLevel: 0,
      threatTier: null,
      recommendedLevelRange: null,
      profileId: 'none',
      warningBannerTitleZh: null,
      warningBannerSubtitleZh: null,
      sky: null,
      fog: null,
      lighting: null,
      particles: null,
    };

    // 5B. Causally Grounded Four-Kingdom 8-Morphology Settlements Director aligned with MacroWorldGraph
    const causalSettlementSeeds = buildCausalKingdomSettlementSeeds(this.macroGraph);
    this.kingdomDirector =
      options.enableKingdomSettlements === false
        ? null
        : options.kingdomDirector ||
          new ContinentKingdomDirector3D({
            seed: `${this.seed}::v15_kingdoms`,
            scene: this.scene,
            macroGraph: this.macroGraph,
            macroWorld: this.macroGraph,
            settlementSeeds: options.settlementSeeds || causalSettlementSeeds,
            targetSettlementCount: clamp(
              Number(options.kingdomSettlementCount ?? (causalSettlementSeeds?.length || 20)),
              16,
              24
            ),
            loadRadiusM: Math.max(310.0, this.expansionLoadRadius + 85.0),
            unloadRadiusM: Math.max(420.0, this.expansionUnloadRadius + 110.0),
            prewarmPool: !this.fastBoot,
            pbrMaterial: this.sharedMaterials.pbrMaterial,
            emissiveMaterial: this.sharedMaterials.emissiveMaterial,
            extraFixedAnchors: [
              ...this._resolveLiveL0HubCenters(this.macroGraph).map((h) => ({
                id: h.hubId,
                x: h.x,
                z: h.z,
                radius: h.suppressionRadiusM,
              })),
              ...this._fixedMasterLocations.map((loc) => ({
                id: loc.id,
                x: loc.x,
                z: loc.z,
                radius: (loc.footprintRadius || 36) + 12,
              })),
              ...HOMESTEAD_SITES.map((hs) => ({
                id: hs.id,
                x: hs.x,
                z: hs.z,
                radius: 28,
              })),
              ...WORLD_LABYRINTH_ENTRANCES.map((gt) => ({
                id: gt.id,
                x: gt.worldPos.x,
                z: gt.worldPos.z,
                radius: 16,
              })),
            ],
            onSettlementProsperityChanged: (evt) => {
              this._rebuildMasterAtlasWithKingdomSettlements();
              this._syncLoadedKingdomExclusionZones({
                forceSettlementId: evt?.settlementId || evt?.id || null,
              });
              this._raycastCacheDirty = true;
              this.spatialHeightCache?.notifyStructureChanged();
              if (typeof options.onSettlementProsperityChanged === 'function') {
                options.onSettlementProsperityChanged(evt);
              }
            },
          });

    this._rebuildMasterAtlasWithKingdomSettlements();

    if (this.kingdomDirector) {
      this.kingdomDirector.loadRadiusM = Math.max(Number(this.kingdomDirector.loadRadiusM) || 210.0, 310.0);
      this.kingdomDirector.unloadRadiusM = Math.max(Number(this.kingdomDirector.unloadRadiusM) || 285.0, 420.0);
    }

    // 5C. 5 Hostile Faction Dark Domains & 16 Dark Stronghold / Siege / Roadblock Archetypes Director
    const causalHostileDomains = buildCausalHostileDomainsFromMacroGraph(this.macroGraph);
    this.hostileDomainDirector =
      options.enableHostileDomains === false
        ? null
        : options.hostileDomainDirector ||
          new HostileDomainDirector3D({
            scene: this.scene,
            macroGraph: this.macroGraph,
            heightSampler: (wx, wz) => this._sampleRawTerrainElevation(wx, wz),
            seed: `${this.seed}::v15_hostile_domains`,
            customDomains: options.customHostileDomains || causalHostileDomains,
            extraSafeAnchors: [
              ...this._resolveLiveL0HubCenters(this.macroGraph).map((h) => ({
                id: h.hubId,
                x: h.x,
                z: h.z,
                safeClearanceM: h.suppressionRadiusM + 12.0,
              })),
              ...(this.kingdomDirector?.settlements || [])
                .filter((s) => s.settlementType === SETTLEMENT_TYPES.GRAND_CITY || s.settlementType === SETTLEMENT_TYPES.BORDER_CITADEL)
                .map((s) => ({
                  id: s.id,
                  x: s.worldPos.x,
                  z: s.worldPos.z,
                  safeClearanceM: Math.max(132, (s.footprintRadius || 56) + 55),
                })),
            ],
            loadRadiusM: Math.max(245.0, this.expansionLoadRadius + 20.0),
            unloadRadiusM: Math.max(325.0, this.expansionUnloadRadius + 20.0),
            enableLights: options.enableHostilePointLights !== false,
          });

    // 5D. 18 Causal Roadside & Scenic Architecture Archetypes Director (Bridges, Lighthouses, Wharves, Inns, Tollgates, Aqueducts, Windmills, Alpine Cabins)
    this.scenicArchitectureDirector =
      options.enableScenicArchitecture === false
        ? null
        : options.scenicArchitectureDirector ||
          new ScenicArchitectureDirector3D({
            scene: this.scene,
            macroGraph: this.macroGraph,
            seed: `${this.seed}::v15_scenic_architecture`,
            settlementExclusions: this._masterLocations,
            materials: this.sharedMaterials,
            loadRadiusM: Math.max(250.0, this.expansionLoadRadius + 25.0),
            unloadRadiusM: Math.max(335.0, this.expansionUnloadRadius + 25.0),
          });

    this.scenicDirector = this.scenicArchitectureDirector;
    if (this.scenicArchitectureDirector) {
      this._supplementCausalScenicPlacements();
    }

    // 5E. Six Major Neutral Factions (18 Polymorphic Enclave Compounds + 24 Wild Creature 3D Habitat Dens)
    this.neutralEnclaveDirector =
      options.enableNeutralEnclaves === false
        ? null
        : options.neutralEnclaveDirector ||
          new NeutralEnclaveDirector3D({
            scene: this.scene,
            macroGraph: this.macroGraph,
            macroWorld: this.macroWorld,
            seed: `${this.seed}::v16_neutral_enclaves`,
            getTerrainHeight: (wx, wz) => this._sampleRawTerrainElevation(wx, wz),
            settlements: this.kingdomDirector ? this.kingdomDirector.settlements : this._masterLocations,
            hostileSites: this.hostileDomainDirector ? this.hostileDomainDirector.sites : [],
            loadRadiusM: Math.max(265.0, this.expansionLoadRadius + 40.0),
            unloadRadiusM: Math.max(345.0, this.expansionUnloadRadius + 40.0),
            enableLights: options.enableNeutralPointLights !== false,
          });

    if (
      this.neutralEnclaveDirector &&
      this.macroGraph &&
      typeof this.macroGraph.getNeutralEnclaves !== 'function'
    ) {
      this.macroGraph.getNeutralEnclaves = () =>
        this.neutralEnclaveDirector.enclaves.map((e) => ({
          id: e.enclaveId,
          enclaveId: e.enclaveId,
          nameZh: e.nameZh,
          factionId: e.factionId,
          factionType: e.factionId,
          theme: e.factionId,
          x: e.x,
          y: e.y,
          z: e.z,
          r: e.outskirtsRadiusM || 26.0,
          radius: e.outskirtsRadiusM || 26.0,
        }));
    }

    // 6. Initialize Seed-Driven Procedural Roadside & Wilderness POIs
    this.proceduralRoadside =
      options.proceduralRoadside ||
      new ProceduralRoadsideDirector3D({
        scene: this.scene,
        macroGraph: this.macroGraph,
        masterLocations: this._masterLocations,
        wonders: this.wonders,
        materials: this.sharedMaterials,
        seed: this.seed,
        loadRadius: Math.max(235.0, this.expansionLoadRadius),
        unloadRadius: Math.max(320.0, this.expansionUnloadRadius),
      });

    // 6B. Precompute precision water/sea-level/surface grounded placements for all 7 Regional Fishing Pier Archetypes,
    //     3D Master Blacksmith Forges, 3D Sword Coast Trade Guild Waystations, 105+ Causal 4-Tier Road & Border Props,
    //     180+ 36-Class Outskirts & Neutral Enclave Territory Props, 6-Class Monumental Overworld Labyrinth Entrances,
    //     and Royal Griffon Roosts + Transfer Stable Posts
    this._groundedFishingPierSpots = this._buildGroundedFishingPierCatalog();
    this._groundedBlacksmithForges = this._buildGroundedBlacksmithForgeCatalog();
    this._groundedTradeWaystations = this._buildGroundedTradeWaystationCatalog();
    this._causalRoadAndBorderProps = this._buildGroundedCausalRoadAndBorderProps();
    this._outskirtsAndEnclaveProps = this._buildGroundedOutskirtsAndEnclaveProps();
    this._labyrinthSurfaceEntrances = this._buildCausalLabyrinthSurfaceEntrancesCatalog();
    this._groundedLabyrinthEntrances = this._buildGroundedLabyrinthEntrancesCatalog();
    this._groundedGriffonRoosts = this._buildGroundedGriffonRoostsCatalog();
    this.enableRegionalFacilityStreaming = options.enableRegionalFacilityStreaming !== false;
    this.enableCausalRoadPropsStreaming = options.enableCausalRoadPropsStreaming !== false;
    this.enableOutskirtsPropsStreaming = options.enableOutskirtsPropsStreaming !== false;
    this.enableLabyrinthMonumentStreaming = options.enableLabyrinthMonumentStreaming !== false;
    this.enableGriffonRoostStreaming = options.enableGriffonRoostStreaming !== false;

    // Wire Unified Multi-Elevation NavGrid3D + Ladders (including Scenic Bridges/Wharves, Hostile Strongholds & Fishing Piers)
    this._installUnifiedNavGridHooks();

    // 6B-2. Lazy Track C Asset Pack World Hydrator & L0 Fixed Hub Masterplan Bridge
    this.interiorInteractionSystem = options.interiorInteractionSystem || null;
    this._hydratedInteractivePropsByZone = new Map();
    this._activeBirthHydrationContext = options.startingRegionContext || options.birthContext || null;
    this.packWorldHydrator =
      options.enablePackWorldHydrator === false
        ? null
        : options.packWorldHydrator ||
          new PackWorldHydrator({
            scene: this.scene,
            worldDirector: this,
            seed: this.seed,
            hydrationRadiusM: Number(options.packHydrationRadiusM ?? 60.0),
            unloadRadiusM: Number(options.packUnloadRadiusM ?? 96.0),
            l0UnloadRadiusM: Number(options.packL0UnloadRadiusM ?? L0_MASTERPLAN_UNLOAD_RADIUS_M),
            sampleGroundY: (wx, wz) => {
              const terrain = this.macroGraph.sampleMacro(wx, wz);
              return terrain.isWater ? terrain.height : this._baseWalkableY(wx, wz);
            },
            getExclusionBoxes: (ax, az, radM) => this._collectPackHydratorExclusionBoxes(ax, az, radM),
            spatialWorld: this.spatialWorld,
            spatialEvidence: this.spatialEvidence,
            ...(options.fixtureBlocked !== undefined ? { fixtureBlocked: options.fixtureBlocked } : null),
            onHydratedInteractivePropsChanged: (zone) => this.registerHydratedInteractiveProps(zone),
            onZoneUnloaded: (zoneKey) => {
              this._hydratedInteractivePropsByZone?.delete?.(zoneKey);
              this._raycastCacheDirty = true;
              this.invalidateSpatialEvidence('zone_unloaded');
            },
          });
    if (this.packWorldHydrator && !this.packWorldHydrator.worldDirector) {
      this.packWorldHydrator.worldDirector = this;
    }
    this.packHydrator = this.packWorldHydrator;

    if (options.initialFocus || this._activeBirthHydrationContext) {
      const alignedInit = this.resolveSafeL0HubPlazaSpawn(
        { x: this._focusX, y: this._playerPos?.y ?? 5.5, z: this._focusZ },
        this._activeBirthHydrationContext || {}
      );
      if (alignedInit && alignedInit.adjustedFromCollider) {
        this._focusX = alignedInit.x;
        this._focusZ = alignedInit.z;
        this._playerPos = { x: alignedInit.x, y: alignedInit.y, z: alignedInit.z };
      }
    }

    // 6C. Live 4-Tier Road Caravan Traffic Director (4 Polity Wagons + 2~3 Grey-Eared Pack Donkey Trains)
    this.liveCaravanDirector =
      options.enableLiveCaravanTraffic === false
        ? null
        : options.liveCaravanDirector ||
          new LiveRoadCaravanTrafficDirector3D({
            parentGroup: this.scene,
            macroWorld: this.macroGraph,
            tradeSystem: options.tradeSystem || GLOBAL_SWORD_COAST_TRADE_SYSTEM,
            guildSystem: options.guildSystem || null,
            seed: `${this.seed}::v15_live_caravans`,
            getGroundHeight: (wx, wz) => this.getWalkableY(wx, wz),
            maxHighwayWagons: Number(options.maxHighwayWagons ?? 4),
            maxPackDonkeyTrains: Number(options.maxPackDonkeyTrains ?? 4),
            autoSpawn: !this.fastBoot,
            onAmbushTriggered: options.onCaravanAmbushTriggered || null,
          });
    this._liveCaravansSpawned = !this.fastBoot || !this.liveCaravanDirector;

    // 7. Initialize 10-Faction Diplomacy & 14-Squad Road Patrol Simulator
    this.factionSimulator = options.factionSimulator || new FactionWorldSimulator(options.factionOptions || {});
    this._boundGetWalkableY = (wx, wz, refY = null) => this.getWalkableY(wx, wz, refY);
    this._sanitizePatrolRoutesAroundSunbendHomestead();

    for (const sq of this.factionSimulator.patrolSquads) {
      this._enforceSunbendHomesteadSouthernDetour(sq);
      sq.y = this.getWalkableY(sq.x, sq.z, sq.y ?? null);
    }

    // 8. Causally Correlated 18-Settlement Demographics, 7 Rival Adventurer Squads, Neutral Enclave Inhabitants & 35-Variant Encounters
    const neutralEnclavesList = this.neutralEnclaveDirector?.enclaves || [];
    const habitatDensList = this.neutralEnclaveDirector?.creatureDens || [];
    this._npcsPerSettlement = Number(options.npcsPerSettlement ?? 3);
    this._continentPopulation = options.continentPopulation || options.worldPop || null;
    this._worldPop = options.worldPop || this._continentPopulation || null;
    this._installLazyContinentPopulationAccessors();

    if (!this.fastBoot || this._continentPopulation) {
      this._ensureContinentPopulationLoaded();
      this._ensureNeutralEnclaveInhabitantsPopulated();
    }

    // 9. Living Wilderness Fauna & Underwater Figure-8 Fish Ecology (65..90 creatures + Neutral & Habitat Den Anchors)
    const desiredFaunaLoadR = Number(options.faunaLoadRadius ?? 185.0);
    this.faunaManager =
      options.enableFauna === false
        ? null
        : options.faunaManager ||
          new WildernessFaunaManager3D({
            scene: this.scene,
            worldDirector: this,
            macroGraph: this.macroGraph,
            macroWorld: this.macroWorld,
            neutralEnclaves: neutralEnclavesList,
            enclaves: neutralEnclavesList,
            habitatDens: habitatDensList,
            creatureDens: habitatDensList,
            materials: this.sharedMaterials,
            seed: this.seed,
            targetPopulation: clamp(Number(options.faunaPopulation ?? 76), 65, 82),
            streamLoadRadius: this.fastBoot ? 20.0 : desiredFaunaLoadR,
            initialFocus: { x: this._focusX, y: 6.0, z: this._focusZ },
          });

    if (this.faunaManager) {
      this.faunaManager.streamLoadRadius = desiredFaunaLoadR;
      this.faunaManager.streamUnloadRadius = Math.max(desiredFaunaLoadR + 40.0, 230.0);
      try {
        this.faunaManager.setNeutralAndHabitatAnchors?.({
          enclaves: neutralEnclavesList,
          neutralEnclaves: neutralEnclavesList,
          habitatDens: habitatDensList,
          creatureDens: habitatDensList,
        });
        this.faunaManager.setHabitatDenAnchors?.(habitatDensList, neutralEnclavesList);
        this.faunaManager.setEcologyClockAndWeather?.(this._hourOfDay, this._weatherState);
      } catch (_anchorSyncErr) {
        // Resilient optional-chain bridge while peer ecology module finalizes anchor bindings
      }
      this._seedStarterGorgeShowcaseFauna();
      if (!this.fastBoot) {
        this.faunaManager._streamRigsAroundFocus(this._focusX, this._focusZ);
      }
    }

    // Precompute canonical Guild Branch world coordinates for minimap radar queries
    this._guildRadarPlacements = this._resolveCanonicalGuildRadarPlacements();

    // Prime nearby procedural kingdom settlements, scenic landmarks & hostile sites before meshing initial chunks
    // Under fastBoot, restrict constructor priming strictly to the center radius=1 chunk footprint (<= 24m)
    if (this.kingdomDirector) {
      this.kingdomDirector.primeAround(
        this._focusX,
        this._focusZ,
        this.fastBoot ? 24.0 : this.kingdomDirector.loadRadiusM
      );
      this._lastKingdomLoadedCount = this.kingdomDirector.loadedInstances.size;
      this._syncLoadedKingdomExclusionZones({ rebuildOverlappedLoadedChunks: false });
    }
    if (this.scenicArchitectureDirector && !this.fastBoot) {
      this.scenicArchitectureDirector.primeAround(this._focusX, this._focusZ, this.scenicArchitectureDirector.loadRadiusM);
      this._lastScenicLoadedCount = this.scenicArchitectureDirector.loadedRecords.size;
    }
    if (this.hostileDomainDirector && !this.fastBoot) {
      this.hostileDomainDirector.updateStreamingAt(this._focusX, this._focusZ);
      this._lastHostileLoadedCount = this.hostileDomainDirector.loadedSites.size;
    }
    if (this.neutralEnclaveDirector && !this.fastBoot) {
      this.neutralEnclaveDirector.updateStreamingAt(this._focusX, this._focusZ);
      this._lastNeutralLoadedCount = this.neutralEnclaveDirector.loadedSites.size;
    }

    // Pre-register all static & dynamic exclusion zones BEFORE initial chunk build so zero trees/grass clip!
    this._extraDynamicArenaExclusionZones = [];
    this.syncDynamicWorldExclusionZones([]);

    // 10. FastBoot radius=1 core chunk boot: build only center chunk immediately and defer ring streaming to idle frames
    if (options.primeInitialChunks !== false && this.chunkStreamer.loadedChunks.size === 0) {
      if (this.fastBoot) {
        const centerCx = clamp(
          Math.floor(this._focusX / CHUNK_SPAN_M),
          MIN_CONTINENT_CHUNK_IDX,
          MAX_CONTINENT_CHUNK_IDX
        );
        const centerCz = clamp(
          Math.floor(this._focusZ / CHUNK_SPAN_M),
          MIN_CONTINENT_CHUNK_IDX,
          MAX_CONTINENT_CHUNK_IDX
        );
        const savedRenderR = this.chunkStreamer.renderRadius;
        this.chunkStreamer.renderRadius = 1;
        this.chunkStreamer.buildChunkNow(centerCx, centerCz);
        this.chunkStreamer._focusX = this._focusX;
        this.chunkStreamer._focusZ = this._focusZ;
        this.chunkStreamer._lastCenterCx = centerCx;
        this.chunkStreamer._lastCenterCz = centerCz;
        if (typeof this.chunkStreamer._refreshStreamingWindow === 'function') {
          this.chunkStreamer._refreshStreamingWindow(centerCx, centerCz);
        }
        this.chunkStreamer.renderRadius = savedRenderR;
        this.chunkStreamer._primedInitial = true;
      } else {
        this.chunkStreamer.primeInitialChunks(this._focusX, this._focusZ, this.renderRadius);
      }
    }

    // 11. Initialize Distant Horizons Style Quad-Ring Stepped Voxel Column LOD Engine (LOD1..LOD4)
    //     When fastBoot !== false, defer heavy FarHorizonTerrainSkirt3D geometry flush to progressive idle frames!
    const createdInternalHorizon = !options.horizonSkirt;
    this.horizonSkirt =
      options.horizonSkirt ||
      new FarHorizonTerrainSkirt3D({
        wonderWorld: this.wonderWorld,
        scene: this.scene,
        macroGraph: this.macroGraph,
        materials: this.sharedMaterials,
        waterMaterial: this.chunkStreamer.waterMaterial,
        loadedChunks: this.chunkStreamer.loadedChunks,
        renderRadius: this.chunkStreamer.renderRadius,
        initialFocus: { x: this._focusX, z: this._focusZ },
        settlementExclusions: this._masterLocations,
        kingdomSettlements: this.kingdomDirector ? this.kingdomDirector.settlements : [],
        loadedSettlementIds: this._collectLoadedSettlementIds(),
        distantHorizonsConfig: options.distantHorizonsConfig || options.distantHorizons,
        renderDistanceChunks: options.renderDistanceChunks,
        lodQuality: options.lodQuality,
        deferInitialFlush: this.fastBoot,
      });
    this.farHorizonSkirt = this.horizonSkirt;
    this.distantHorizons = this.horizonSkirt;
    this.distantHorizon = this.horizonSkirt;
    if (!createdInternalHorizon) {
      if (this.horizonSkirt && typeof this.horizonSkirt.setSettlementExclusions === 'function') {
        this.horizonSkirt.setSettlementExclusions(this._masterLocations);
      }
      if (this.horizonSkirt && typeof this.horizonSkirt.setKingdomSettlements === 'function' && this.kingdomDirector) {
        this.horizonSkirt.setKingdomSettlements(this.kingdomDirector.settlements, this._collectLoadedSettlementIds());
      }
    }
    try {
      this.distantHorizon?.ingestScenicArchitecturePlacements?.(this.scenicDirector?.placements);
      if (
        this.distantHorizon?.distantHorizonsLod &&
        this.distantHorizon.distantHorizonsLod !== this.distantHorizon
      ) {
        this.distantHorizon.distantHorizonsLod.ingestScenicArchitecturePlacements?.(
          this.scenicDirector?.placements
        );
      }
    } catch (_scenicHorizonIngestErr) {
      // Defensive guard if horizon module is mid-reload
    }

    if (this.horizonSkirt && typeof this.horizonSkirt.syncLoadedSettlementIds === 'function') {
      this.horizonSkirt.syncLoadedSettlementIds(this._collectLoadedSettlementIds());
    }
    this.syncDynamicWorldExclusionZones();

    if (this.fastBoot) {
      this._fastBootDeferredStreamingPending = true;
      this._fastBootIdleFrameCount = 0;
      if (this.horizonSkirt && typeof this.horizonSkirt.syncWithChunkWindow === 'function') {
        this.horizonSkirt.syncWithChunkWindow(
          this._focusX,
          this._focusZ,
          this.chunkStreamer.loadedChunks,
          1
        );
      }
    } else {
      this._fastBootDeferredStreamingPending = false;
      this._fastBootIdleFrameCount = 99;
      this.proceduralRoadside.primeAround(this._focusX, this._focusZ, this.expansionLoadRadius);
      this._streamRegionalFacilitiesAround(this._focusX, this._focusZ, this.regionalFacilityLoadRadius);
      this._streamCausalRoadAndBorderPropsAround(this._focusX, this._focusZ, this.causalRoadPropLoadRadius);
      this._streamOutskirtsAndEnclavePropsAround(this._focusX, this._focusZ, this.outskirtsPropLoadRadius);
      this._streamLabyrinthMonumentsAround(this._focusX, this._focusZ, this.labyrinthMonumentLoadRadius);
      this._streamGriffonRoostsAround(this._focusX, this._focusZ, this.griffonRoostLoadRadius);
      this._syncPatrolRigsNearFocus(this._focusX, this._focusZ, 0.016, 0);
      this._syncNeutralEnclaveInhabitantRigsNearFocus(this._focusX, this._focusZ, 0.016, 0);
    }

    if (this.kingdomDirector) {
      this._syncLoadedKingdomExclusionZones();
    }
    if (!this.fastBoot) {
      this.syncDynamicWorldExclusionZones();
    }
    this._updateHostileAtmosphereAndMood(this._focusX, this._focusZ, 0.016, true);
    this._enforceLoadedArchitectureVisibility();
    this._installChunkStreamerHorizonSyncHook();
    this._registerAllWorldClustersForBroadphase();
    this._syncLoadedWorldClusterRootGroups();
    // 12. V18 Subterranean 6-Stratum Dungeon Meshi Labyrinth Instance Controller & Weather Curtain Bridge
    if (!this.seasonDirector && !this.atmosphere && options.enableWeatherCurtain !== false) {
      this.seasonDirector = new SeasonsAndDynamicWeather3D(this.sceneRenderer || this.scene, {
        scene: this.scene,
        isSoftwareRenderer: this.fastBoot,
        initialWeather: this._weatherState,
        maxInstances: this.fastBoot ? 320 : 1200,
      });
      this._ownsInternalSeasonDirector = true;
    }

    this.labyrinthInstanceController =
      options.labyrinthInstanceController ||
      new LabyrinthInstanceController3D({
        scene: this.scene,
        worldDirector: this,
        instanceOffset: options.labyrinthInstanceOffset || { x: 2400, y: -65, z: 2400 },
        materials: this.sharedMaterials,
      });
    this.subterraneanEcologyOverlayGroup = new THREE.Group();
    this.subterraneanEcologyOverlayGroup.name = 'V18SubterraneanStratumEcologyOverlay3D';
    if (this.labyrinthInstanceController?.instanceSceneRoot) {
      this.labyrinthInstanceController.instanceSceneRoot.add(this.subterraneanEcologyOverlayGroup);
    }
    this._subterraneanSporeMotesMesh = null;
    this._subterraneanSporeMoteSeeds = [];

    const initClock = this._resolveLiveClockAndWeather(null);
    this._syncWorldClockAndWeatherTick(initClock.hourOfDay, initClock.weatherState, true);
    this._syncWeatherCurtainAndVoxelShaders(
      0.016,
      { x: this._focusX, y: this._playerPos?.y ?? 6.0, z: this._focusZ },
      true
    );

    // 13. V19 Five-Domain & Eight-Sub-Director Open World Convergence Assembly
    this._initV19UnifiedFiveDomainsAndSubDirectors(options);

    // 14. WP-01-05 Single World Tick Scheduler & Spatial Height Cache Finalization
    this.spatialHeightCache?.notifyStructureChanged();
    this._autoSchedulerFrameId = 0;
    this._activeTickContext = null;
    this.scheduler =
      options.scheduler ||
      options.tickScheduler ||
      new WorldTickScheduler({
        frameBudgetMs: Number.isFinite(Number(options.worldBudgetMs))
          ? Number(options.worldBudgetMs)
          : DEFAULT_WORLD_FRAME_BUDGET_MS,
        strictMode:
          options.strictScheduler !== undefined
            ? Boolean(options.strictScheduler)
            : undefined,
      });
    this.tickScheduler = this.scheduler;
    this._registerWorldSubsystemsWithScheduler();
    this._captureOwnedSceneChildren();
  }

  /* ==========================================================================
   * Runtime Atmosphere, Renderer & Audio Binding + Hostile Dark Domain Engine
   * ======================================================================== */

  _installLazyContinentPopulationAccessors() {
    Object.defineProperty(this, 'continentPopulation', {
      configurable: true,
      enumerable: true,
      get: () => this._ensureContinentPopulationLoaded(),
      set: (val) => {
        this._continentPopulation = val || null;
        if (val && !this._worldPop) this._worldPop = val;
      },
    });
    Object.defineProperty(this, 'worldPop', {
      configurable: true,
      enumerable: true,
      get: () => this._worldPop || this._ensureContinentPopulationLoaded(),
      set: (val) => {
        this._worldPop = val || null;
        if (val && !this._continentPopulation) this._continentPopulation = val;
      },
    });
  }

  _ensureContinentPopulationLoaded() {
    if (!this._continentPopulation) {
      const neutralEnclavesList = this.neutralEnclaveDirector?.enclaves || [];
      this._continentPopulation = populateContinentNpcsAndEnemies(this.seed, {
        macroGraph: this.macroGraph,
        npcsPerSettlement: this._npcsPerSettlement || 3,
        neutralEnclaves: neutralEnclavesList,
        getWalkableY: this._boundGetWalkableY,
      });
      if (!this._worldPop) {
        this._worldPop = this._continentPopulation;
      }
      try {
        this._worldPop?.setWorldClockAndWeather?.(this._hourOfDay, this._weatherState);
        this._worldPop?.update?.(0.05, {
          focusX: this._focusX,
          focusZ: this._focusZ,
          hourOfDay: this._hourOfDay,
          weatherState: this._weatherState,
        });
      } catch (_worldPopInitErr) {
        // Defensive guard
      }
    }
    return this._continentPopulation;
  }

  _ensureLiveCaravansSpawned() {
    if (!this._liveCaravansSpawned && this.liveCaravanDirector) {
      this._liveCaravansSpawned = true;
      if ((this.liveCaravanDirector.convoys?.length || 0) === 0) {
        this.liveCaravanDirector.rebuildRoutesAndSpawnTraffic?.();
      }
    }
    return this.liveCaravanDirector;
  }

  bindAtmosphereAndAudio({
    atmosphere = undefined,
    weather3d = undefined,
    seasonDirector = undefined,
    sceneRenderer = undefined,
    renderer3d = undefined,
    audio = undefined,
    perfOptimizer = undefined,
    worldPop = undefined,
    floatingArchipelago = undefined,
    onHostileDomainEntered = undefined,
  } = {}) {
    if (atmosphere !== undefined || weather3d !== undefined) {
      this.atmosphere = atmosphere || weather3d || null;
    }
    if (seasonDirector !== undefined) {
      if (this._ownsInternalSeasonDirector && this.seasonDirector && seasonDirector && this.seasonDirector !== seasonDirector) {
        this.seasonDirector.dispose?.();
        this._ownsInternalSeasonDirector = false;
      }
      this.seasonDirector = seasonDirector || null;
    }
    if (sceneRenderer !== undefined || renderer3d !== undefined) {
      this.sceneRenderer = sceneRenderer || renderer3d || null;
      if (!this.renderer3d && this.sceneRenderer) this.renderer3d = this.sceneRenderer;
    }
    if (!this.atmosphere && this.renderer3d?.atmosphere) {
      this.atmosphere = this.renderer3d.atmosphere;
    }
    if (audio !== undefined) {
      this.audio = audio || null;
    }
    if (perfOptimizer !== undefined && perfOptimizer) {
      this.bindPerformanceOptimizer(perfOptimizer);
    }
    if (worldPop !== undefined && worldPop) {
      this.worldPop = worldPop;
      this.continentPopulation = worldPop;
    }
    if (floatingArchipelago !== undefined && floatingArchipelago) {
      this.floatingArchipelago = floatingArchipelago;
    }
    if (typeof onHostileDomainEntered === 'function') {
      this.onHostileDomainEntered = onHostileDomainEntered;
    }
    const liveClock = this._resolveLiveClockAndWeather(null);
    this._syncWorldClockAndWeatherTick(liveClock.hourOfDay, liveClock.weatherState, true);
    this._updateHostileAtmosphereAndMood(this._focusX, this._focusZ, 0.016, true);
    return this.getCurrentHostileDomainStatus();
  }

  bindPerformanceOptimizer(perfOptimizer) {
    if (!perfOptimizer) return this.worldClusterCuller;
    this.perfOptimizer = perfOptimizer;
    if (perfOptimizer.clusterCuller && perfOptimizer.clusterCuller !== this.worldClusterCuller) {
      this.worldClusterCuller = perfOptimizer.clusterCuller;
      this.clusterCuller = this.worldClusterCuller;
    }
    for (const spec of this._registeredWorldClusterSpecs.values()) {
      this.perfOptimizer?.registerWorldCluster?.(spec);
      if (this.worldClusterCuller !== this.perfOptimizer?.clusterCuller) {
        this.worldClusterCuller?.registerCluster?.(spec);
      }
    }
    this._syncLoadedWorldClusterRootGroups();
    return this.worldClusterCuller;
  }

  registerWorldCluster(clusterSpec) {
    if (!clusterSpec || !clusterSpec.id) return null;
    const normalized = {
      ...clusterSpec,
      id: String(clusterSpec.id),
    };
    this._registeredWorldClusterSpecs.set(normalized.id, normalized);
    const rec = this.worldClusterCuller?.registerCluster?.(normalized) || null;
    if (this.perfOptimizer && this.perfOptimizer.clusterCuller !== this.worldClusterCuller) {
      this.perfOptimizer.registerWorldCluster?.(normalized);
    }
    return rec;
  }

  unregisterWorldCluster(clusterId) {
    if (!clusterId) return false;
    const id = String(clusterId);
    this._registeredWorldClusterSpecs.delete(id);
    this.perfOptimizer?.unregisterWorldCluster?.(id);
    return Boolean(this.worldClusterCuller?.unregisterCluster?.(id));
  }

  _registerAllWorldClustersForBroadphase() {
    const defaultMaxVis = Number(TIER_DISTANCE_THRESHOLDS?.clusterActiveMaxMeters) || 185.0;

    // 1. Four-Kingdom Procedural Towns, Citadels & Villages (96 settlements)
    const settlements = this.kingdomDirector?.settlements || [];
    const townVisM = Math.max(defaultMaxVis, (this.kingdomDirector?.loadRadiusM || 310.0) + 45.0);
    for (let i = 0; i < settlements.length; i++) {
      const s = settlements[i];
      if (!s || !s.id) continue;
      const wx = Number(s.worldPos?.x ?? s.x ?? 0);
      const wz = Number(s.worldPos?.z ?? s.z ?? 0);
      const wy = Number(s.worldPos?.y ?? s.y ?? this._sampleRawTerrainElevation(wx, wz));
      const rad = Math.max(34.0, Number(s.footprintRadius || 48.0) + 28.0);
      this.registerWorldCluster({
        id: `cluster_kingdom_${s.id}`,
        sourceId: s.id,
        sourceDomain: 'kingdom_settlement',
        kind: 'town',
        x: wx,
        y: wy,
        z: wz,
        radius: rad,
        maxVisibleMeters: townVisM,
        rootGroup: null,
      });
    }

    // 2. Expansion Settlements Group A & Strongholds Group B (12 complexes)
    const complexVisM = Math.max(defaultMaxVis, this.expansionLoadRadius + 55.0);
    for (let i = 0; i < this.expansionComplexes.length; i++) {
      const c = this.expansionComplexes[i];
      if (!c || !c.id) continue;
      const wx = Number(c.worldPos?.x ?? 0);
      const wz = Number(c.worldPos?.z ?? 0);
      const wy = Number(c.worldPos?.y ?? this._sampleRawTerrainElevation(wx, wz));
      const isStronghold =
        c.category === 'dungeon' || c.category === 'stronghold' || String(c.id).includes('keep');
      this.registerWorldCluster({
        id: `cluster_complex_${c.id}`,
        sourceId: c.id,
        sourceDomain: 'expansion_complex',
        kind: isStronghold ? 'hostile_fortress' : 'town',
        x: wx,
        y: wy,
        z: wz,
        radius: Math.max(28.0, Number(c.footprintRadius || 36.0) + 12.0),
        maxVisibleMeters: complexVisM,
        rootGroup: null,
      });
    }

    // 3. Six Major Neutral Faction Enclaves (18 compounds) & Wild Creature 3D Habitat Dens (24 dens)
    const enclaves = this.neutralEnclaveDirector?.enclaves || [];
    const neutralVisM = Math.max(defaultMaxVis, (this.neutralEnclaveDirector?.loadRadiusM || 265.0) + 45.0);
    for (let i = 0; i < enclaves.length; i++) {
      const e = enclaves[i];
      const eid = e?.enclaveId || e?.id;
      if (!eid) continue;
      this.registerWorldCluster({
        id: `cluster_enclave_${eid}`,
        sourceId: eid,
        sourceDomain: 'neutral_enclave',
        kind: 'neutral_enclave',
        x: Number(e.x || 0),
        y: Number(e.y ?? this._sampleRawTerrainElevation(e.x || 0, e.z || 0)),
        z: Number(e.z || 0),
        radius: Math.max(26.0, Number(e.outskirtsRadiusM || e.radiusM || 32.0)),
        maxVisibleMeters: neutralVisM,
        rootGroup: null,
      });
    }

    const creatureDens = this.neutralEnclaveDirector?.creatureDens || [];
    for (let i = 0; i < creatureDens.length; i++) {
      const d = creatureDens[i];
      const did = d?.denId || d?.id;
      if (!did) continue;
      this.registerWorldCluster({
        id: `cluster_den_${did}`,
        sourceId: did,
        sourceDomain: 'creature_den',
        kind: 'creature_den',
        x: Number(d.x || 0),
        y: Number(d.y ?? this._sampleRawTerrainElevation(d.x || 0, d.z || 0)),
        z: Number(d.z || 0),
        radius: Math.max(14.0, Number(d.radiusM || 18.0)),
        maxVisibleMeters: neutralVisM,
        rootGroup: null,
      });
    }

    // 4. Five Hostile Faction Micro-Voxel Dark Strongholds, Siege Camps & Outposts (29 sites)
    const hostileSites = this.hostileDomainDirector?.sites || [];
    const hostileVisM = Math.max(defaultMaxVis, (this.hostileDomainDirector?.loadRadiusM || 245.0) + 50.0);
    for (let i = 0; i < hostileSites.length; i++) {
      const hs = hostileSites[i];
      const hid = hs?.siteId || hs?.id;
      if (!hid) continue;
      this.registerWorldCluster({
        id: `cluster_hostile_${hid}`,
        sourceId: hid,
        sourceDomain: 'hostile_fortress',
        kind: 'hostile_fortress',
        x: Number(hs.x || 0),
        y: Number(hs.y ?? this._sampleRawTerrainElevation(hs.x || 0, hs.z || 0)),
        z: Number(hs.z || 0),
        radius: Math.max(28.0, Number(hs.frontierRadiusM || hs.footprintRadius || hs.radiusM || 42.0)),
        maxVisibleMeters: hostileVisM,
        rootGroup: null,
      });
    }

    // 5. 32-Class Roadside Journey & Scenic Architecture Landmarks (~77 sites: tollgates, hostelries, viaducts, sawmills, lighthouses)
    const scenicPlacements = this.scenicDirector?.placements || [];
    const scenicVisM = Math.max(defaultMaxVis, (this.scenicDirector?.loadRadiusM || 250.0) + 50.0);
    for (let i = 0; i < scenicPlacements.length; i++) {
      const p = scenicPlacements[i];
      if (!p || !p.id) continue;
      this.registerWorldCluster({
        id: `cluster_scenic_${p.id}`,
        sourceId: p.id,
        sourceDomain: 'scenic_landmark',
        kind: 'town',
        x: Number(p.x || 0),
        y: Number(p.y ?? this._sampleRawTerrainElevation(p.x || 0, p.z || 0)),
        z: Number(p.z || 0),
        radius: Math.max(18.0, Number(p.footprintRadius || 22.0)),
        maxVisibleMeters: scenicVisM,
        rootGroup: null,
      });
    }

    // 6. Overworld Labyrinth Mechanical Stone-Gate Monuments (12 gates) & Royal Griffon Roosts
    const monumentVisM = Math.max(defaultMaxVis, this.labyrinthMonumentLoadRadius + 45.0);
    for (let i = 0; i < (this._groundedLabyrinthEntrances?.length || 0); i++) {
      const g = this._groundedLabyrinthEntrances[i];
      if (!g || !g.id) continue;
      this.registerWorldCluster({
        id: `cluster_labyrinth_${g.id}`,
        sourceId: g.id,
        sourceDomain: 'labyrinth_monument',
        kind: 'hostile_fortress',
        x: Number(g.x || 0),
        y: Number(g.y || 6.0),
        z: Number(g.z || 0),
        radius: 18.0,
        maxVisibleMeters: monumentVisM,
        rootGroup: null,
      });
    }

    const roostVisM = Math.max(defaultMaxVis, this.griffonRoostLoadRadius + 45.0);
    for (let i = 0; i < (this._groundedGriffonRoosts?.length || 0); i++) {
      const r = this._groundedGriffonRoosts[i];
      if (!r || !r.id) continue;
      this.registerWorldCluster({
        id: `cluster_roost_${r.id}`,
        sourceId: r.id,
        sourceDomain: 'griffon_roost',
        kind: 'town',
        x: Number(r.x || 0),
        y: Number(r.y || 6.0),
        z: Number(r.z || 0),
        radius: 16.0,
        maxVisibleMeters: roostVisM,
        rootGroup: null,
      });
    }

    return this._registeredWorldClusterSpecs.size;
  }

  _syncLoadedWorldClusterRootGroups() {
    const culler = this.worldClusterCuller;
    if (!culler) return 0;

    let boundCount = 0;
    const resolveRecord = (targetCuller, id) => {
      if (!targetCuller) return null;
      if (targetCuller.clusterById && typeof targetCuller.clusterById.get === 'function') {
        return targetCuller.clusterById.get(id) || null;
      }
      if (targetCuller.clusters && typeof targetCuller.clusters.get === 'function') {
        return targetCuller.clusters.get(id) || null;
      }
      if (Array.isArray(targetCuller.clusters)) {
        return targetCuller.clusters.find((c) => c && c.id === id) || null;
      }
      return null;
    };

    const setBinding = (clusterId, groupObj) => {
      const spec = this._registeredWorldClusterSpecs.get(clusterId);
      if (spec) spec.rootGroup = groupObj || null;
      const rec = resolveRecord(culler, clusterId);
      if (rec) {
        rec.rootGroup = groupObj || null;
        if (groupObj) boundCount++;
      }
      if (this.perfOptimizer?.clusterCuller && this.perfOptimizer.clusterCuller !== culler) {
        const extRec = resolveRecord(this.perfOptimizer.clusterCuller, clusterId);
        if (extRec) extRec.rootGroup = groupObj || null;
      }
    };

    for (const [cid, spec] of this._registeredWorldClusterSpecs.entries()) {
      const sid = spec.sourceId;
      let grp = null;
      switch (spec.sourceDomain) {
        case 'kingdom_settlement':
          grp = this.kingdomDirector?.loadedInstances?.get?.(sid)?.group || null;
          break;
        case 'expansion_complex':
          grp = this.loadedComplexes.get(sid)?.group || null;
          break;
        case 'neutral_enclave':
          grp =
            this.neutralEnclaveDirector?.loadedEnclaves?.get?.(sid)?.meshGroup ||
            this.neutralEnclaveDirector?.loadedSites?.get?.(sid)?.meshGroup ||
            null;
          break;
        case 'creature_den':
          grp =
            this.neutralEnclaveDirector?.loadedDens?.get?.(sid)?.meshGroup ||
            this.neutralEnclaveDirector?.loadedSites?.get?.(sid)?.meshGroup ||
            null;
          break;
        case 'hostile_fortress':
          grp = this.hostileDomainDirector?.loadedSites?.get?.(sid)?.meshGroup || null;
          break;
        case 'scenic_landmark':
          grp = this.scenicDirector?.loadedRecords?.get?.(sid)?.group || null;
          break;
        case 'labyrinth_monument':
          grp =
            this.loadedLabyrinthMonuments.get(sid)?.mesh ||
            this._externalLabyrinthMeshes.get(sid) ||
            null;
          break;
        case 'griffon_roost':
          grp = this.loadedGriffonRoosts.get(sid)?.mesh || null;
          break;
        default:
          grp = spec.rootGroup || null;
          break;
      }
      setBinding(cid, grp);
    }

    return boundCount;
  }

  _evaluateWorldClusterBroadphaseCulling(focusX = this._focusX, focusZ = this._focusZ) {
    const culler = this.worldClusterCuller;
    const clustersList = Array.isArray(culler?.clusters)
      ? culler.clusters
      : culler?.clusterById
        ? Array.from(culler.clusterById.values())
        : [];
    const total = clustersList.length;
    if (total === 0) {
      this._lastClusterCullStats = { registeredClusters: 0, visibleClusters: 0, culledClusters: 0 };
      return this._lastClusterCullStats;
    }

    const cam = this.cameraController?.camera || this.renderer3d?.camera || this.sceneRenderer?.camera || null;
    if (!cam) {
      this._lastClusterCullStats = {
        registeredClusters: total,
        visibleClusters: total,
        culledClusters: 0,
      };
      return this._lastClusterCullStats;
    }

    if (typeof cam.updateMatrixWorld === 'function') {
      cam.updateMatrixWorld();
    }
    this._clusterProjScreenMatrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    this._clusterFrustum.setFromProjectionMatrix(this._clusterProjScreenMatrix);

    const camX = Number(cam.position?.x ?? focusX);
    const camY = Number(cam.position?.y ?? (this.getWalkableY(focusX, focusZ) + 12.0));
    const camZ = Number(cam.position?.z ?? focusZ);
    const defaultMaxDist = Number(TIER_DISTANCE_THRESHOLDS?.clusterActiveMaxMeters) || 185.0;

    let visibleCount = 0;
    let culledCount = 0;
    const sphere = this._clusterTestSphere;

    for (let i = 0; i < total; i++) {
      const cl = clustersList[i];
      if (!cl) continue;
      const cr = Number(cl.radius || 48.0);
      const cx0 = Number(cl.x || 0);
      const cy0 = Number(cl.y || 0);
      const cz0 = Number(cl.z || 0);
      const dx = cx0 - camX;
      const dy = cy0 - camY;
      const dz = cz0 - camZ;
      const maxD = Number(cl.maxVisibleMeters || defaultMaxDist) + cr;
      let inClusterFrustum = dx * dx + dy * dy + dz * dz <= maxD * maxD;
      if (inClusterFrustum) {
        sphere.center.set(cx0, cy0, cz0);
        sphere.radius = cr;
        inClusterFrustum = this._clusterFrustum.intersectsSphere(sphere);
      }
      cl.visibleThisFrame = inClusterFrustum;
      if (!this.perfOptimizer && cl.rootGroup && cl.rootGroup.isObject3D) {
        if (cl.rootGroup.visible !== inClusterFrustum) cl.rootGroup.visible = inClusterFrustum;
        if (cl.rootGroup.matrixAutoUpdate !== inClusterFrustum) cl.rootGroup.matrixAutoUpdate = inClusterFrustum;
      }
      if (inClusterFrustum) visibleCount++;
      else culledCount++;
    }

    this._lastClusterCullStats = {
      registeredClusters: total,
      visibleClusters: visibleCount,
      culledClusters: culledCount,
    };
    return this._lastClusterCullStats;
  }

  getWorldClusterCullingStats() {
    const byCategory = this.worldClusterCuller?.getSummaryByCategory?.() || null;
    const registered =
      byCategory?.totalClusters ??
      (Array.isArray(this.worldClusterCuller?.clusters)
        ? this.worldClusterCuller.clusters.length
        : this._registeredWorldClusterSpecs.size);
    return {
      registeredClusters: registered,
      visibleClusters: this._lastClusterCullStats?.visibleClusters ?? registered,
      culledClusters: this._lastClusterCullStats?.culledClusters ?? 0,
      byCategory,
    };
  }

  _resolveLiveClockAndWeather(hintObj = null) {
    let rawHour = null;
    let rawWeather = null;

    if (hintObj && typeof hintObj === 'object') {
      if (Number.isFinite(Number(hintObj.hourOfDay))) rawHour = Number(hintObj.hourOfDay);
      else if (Number.isFinite(Number(hintObj.timeOfDayHours))) rawHour = Number(hintObj.timeOfDayHours);
      else if (Number.isFinite(Number(hintObj.timeOfDay))) rawHour = Number(hintObj.timeOfDay);

      if (typeof hintObj.weatherState === 'string' && hintObj.weatherState) rawWeather = hintObj.weatherState;
      else if (typeof hintObj.weatherKind === 'string' && hintObj.weatherKind) rawWeather = hintObj.weatherKind;
      else if (typeof hintObj.weather === 'string' && hintObj.weather) rawWeather = hintObj.weather;
    }

    if (rawHour === null && this.atmosphere) {
      if (Number.isFinite(Number(this.atmosphere.timeOfDayHours))) rawHour = Number(this.atmosphere.timeOfDayHours);
      else if (Number.isFinite(Number(this.atmosphere.hourOfDay))) rawHour = Number(this.atmosphere.hourOfDay);
      else if (Number.isFinite(Number(this.atmosphere.targetHours))) rawHour = Number(this.atmosphere.targetHours);
    }
    if (rawHour === null && this.seasonDirector) {
      if (Number.isFinite(Number(this.seasonDirector.timeOfDayHours))) rawHour = Number(this.seasonDirector.timeOfDayHours);
      else if (Number.isFinite(Number(this.seasonDirector.hourOfDay))) rawHour = Number(this.seasonDirector.hourOfDay);
    }

    if (!rawWeather && this.atmosphere) {
      rawWeather =
        this.atmosphere.weatherKind ||
        this.atmosphere.weatherState ||
        this.atmosphere.currentWeather ||
        this.atmosphere.calendar?.currentWeather ||
        null;
    }
    if (!rawWeather && this.seasonDirector) {
      rawWeather =
        this.seasonDirector.currentWeather ||
        this.seasonDirector.weatherKind ||
        this.seasonDirector.calendar?.currentWeather ||
        null;
    }

    const normHour = Number.isFinite(rawHour)
      ? ((rawHour % 24) + 24) % 24
      : this._hourOfDay;
    const normWeather = String(rawWeather || this._weatherState || 'clear').trim().toLowerCase() || 'clear';

    this._hourOfDay = normHour;
    this._weatherState = normWeather;
    return { hourOfDay: normHour, weatherState: normWeather };
  }

  _syncWorldClockAndWeatherTick(hourOfDay, weatherState, force = false, dt = 0.016) {
    const h = Number.isFinite(Number(hourOfDay)) ? ((Number(hourOfDay) % 24) + 24) % 24 : this._hourOfDay;
    const w = String(weatherState || this._weatherState || 'clear').trim().toLowerCase() || 'clear';
    this._hourOfDay = h;
    this._weatherState = w;
    this._clockSyncAccumSec = (this._clockSyncAccumSec || 0) + (Number(dt) || 0.016);

    const activePop = this._worldPop || this._continentPopulation || null;

    const hourDelta =
      this._lastSyncedClockHour === null
        ? Infinity
        : Math.min(
            Math.abs(h - this._lastSyncedClockHour),
            24 - Math.abs(h - this._lastSyncedClockHour)
          );
    const refsChanged =
      this._lastSyncedPopRef !== activePop || this._lastSyncedFaunaRef !== this.faunaManager;

    if (
      force ||
      refsChanged ||
      w !== this._lastSyncedWeatherState ||
      hourDelta >= 0.03 ||
      this._clockSyncAccumSec >= 0.35
    ) {
      this._lastSyncedClockHour = h;
      this._lastSyncedWeatherState = w;
      this._lastSyncedPopRef = activePop;
      this._lastSyncedFaunaRef = this.faunaManager;
      this._clockSyncAccumSec = 0;

      let npcSchedule = null;
      let faunaEcology = null;
      try {
        npcSchedule = activePop?.setWorldClockAndWeather?.(h, w) || null;
      } catch (_popClockErr) {
        // Defensive guard during parallel peer edits
      }
      try {
        faunaEcology = this.faunaManager?.setEcologyClockAndWeather?.(h, w) || null;
      } catch (_faunaClockErr) {
        // Defensive guard during parallel peer edits
      }
      return { synced: true, hourOfDay: h, weatherState: w, npcSchedule, faunaEcology };
    }
    return { synced: false, hourOfDay: h, weatherState: w };
  }

  setWorldClockAndWeather(hourOfDay = this._hourOfDay, weatherState = this._weatherState) {
    const res = this._syncWorldClockAndWeatherTick(hourOfDay, weatherState, true, 0);
    this._syncWeatherCurtainAndVoxelShaders(
      0.016,
      { x: this._focusX, y: this._playerPos?.y ?? 6.0, z: this._focusZ },
      true
    );
    return res;
  }

  _computeDaylightFactorFromHour(hourOfDay = this._hourOfDay) {
    const h = Number.isFinite(Number(hourOfDay)) ? ((Number(hourOfDay) % 24) + 24) % 24 : 12.0;
    const solarCos = -Math.cos((h / 24) * Math.PI * 2);
    return clamp((solarCos + 0.25) / 1.15, 0.08, 1.0);
  }

  _setOutdoorWeatherCurtainsVisible(visible) {
    const vis = Boolean(visible);
    if (this.seasonDirector?.volumetricCurtain?.weatherMesh) {
      this.seasonDirector.volumetricCurtain.weatherMesh.visible = vis;
    } else if (this.seasonDirector?.weatherMesh) {
      this.seasonDirector.weatherMesh.visible = vis;
    }
    if (this.atmosphere?.volumetricCurtain?.weatherMesh) {
      this.atmosphere.volumetricCurtain.weatherMesh.visible = vis;
    }
    if (this.atmosphere?.weatherParticles?.weatherMesh) {
      this.atmosphere.weatherParticles.weatherMesh.visible = vis;
    }
    if (this.atmosphere?.particleSystem?.weatherMesh) {
      this.atmosphere.particleSystem.weatherMesh.visible = vis;
    }
  }

  /**
   * Immediately switches the open-world volumetric weather curtain & micro-voxel surface shaders
   * to any of the 12 V18 Isekai weather profiles (or legacy weather aliases).
   */
  setWeatherImmediate(weatherId = 'clear_radiant_breeze', intensity = 1.0) {
    const safeIntensity = clamp(Number.isFinite(Number(intensity)) ? Number(intensity) : 1.0, 0.0, 1.25);
    const resolvedV18Id = resolveV18WeatherProfileId(weatherId || 'clear_radiant_breeze');

    if (!this.seasonDirector && !this.atmosphere) {
      this.seasonDirector = new SeasonsAndDynamicWeather3D(this.sceneRenderer || this.scene, {
        scene: this.scene,
        isSoftwareRenderer: this.fastBoot,
        initialWeather: resolvedV18Id,
        maxInstances: this.fastBoot ? 320 : 1200,
      });
      this._ownsInternalSeasonDirector = true;
      this._captureOwnedSceneChildren();
    }

    if (this.seasonDirector && typeof this.seasonDirector.setWeatherStateImmediate === 'function') {
      this.seasonDirector.setWeatherStateImmediate(resolvedV18Id, safeIntensity);
    } else if (this.seasonDirector?.calendar?.setWeatherStateImmediate) {
      this.seasonDirector.calendar.setWeatherStateImmediate(resolvedV18Id, safeIntensity);
    }

    if (
      this.atmosphere &&
      this.atmosphere !== this.seasonDirector &&
      typeof this.atmosphere.setWeatherStateImmediate === 'function'
    ) {
      this.atmosphere.setWeatherStateImmediate(resolvedV18Id, safeIntensity);
    }

    this._weatherState = resolvedV18Id;
    this._syncWorldClockAndWeatherTick(this._hourOfDay, resolvedV18Id, true, 0);
    const primeFocus = { x: this._focusX, y: this._playerPos?.y ?? 6.0, z: this._focusZ };
    const shaderSnap = this._syncWeatherCurtainAndVoxelShaders(0.016, primeFocus, true);
    this.primeWeatherCurtainAroundCamera(primeFocus, {
      weatherId: resolvedV18Id,
      intensity: safeIntensity,
      immediate: true,
    });

    const profileDef = V18_WEATHER_PROFILES[resolvedV18Id] || V18_WEATHER_PROFILES.clear_radiant_breeze;
    return {
      ok: true,
      weatherId: resolvedV18Id,
      v18WeatherId: resolvedV18Id,
      rawWeatherInput: String(weatherId || ''),
      weatherNameZh: sanitizeSpacedMiddleDot(profileDef?.nameZh || resolvedV18Id),
      intensity: Number(safeIntensity.toFixed(4)),
      subterraneanSuppressed: Boolean(shaderSnap.subterraneanSuppressed),
      outdoorCurtainVisible: Boolean(shaderSnap.outdoorCurtainVisible),
      activeCurtainParticles: Number(shaderSnap.activeCurtainParticles || 0),
      shaderUniforms: {
        wetness: shaderSnap.wetness,
        snowAccumulation: shaderSnap.snowAccumulation,
        manaSporeGlow: shaderSnap.manaSporeGlow,
        eclipseCrimsonTint: shaderSnap.eclipseCrimsonTint,
        lightningFlash: shaderSnap.lightningFlash,
        frostRimIntensity: shaderSnap.frostRimIntensity,
        sakuraBloomRatio: shaderSnap.sakuraBloomRatio,
      },
    };
  }

  setWeatherStateImmediate(weatherId = 'clear_radiant_breeze', intensity = 1.0) {
    return this.setWeatherImmediate(weatherId, intensity);
  }

  getActiveWeatherShaderState() {
    return { ...this._activeWeatherShaderState };
  }

  /**
   * R5 Bridge: Immediately primes & re-centers the 5-layer volumetric weather particle curtain
   * around the active camera/focus position on instant weather transitions or large teleports.
   */
  primeWeatherCurtainAroundCamera(focusPos3D = null, options = {}) {
    if (this.isInsideSubterraneanLabyrinth()) {
      return { ok: true, skippedSubterranean: true };
    }
    const activeCam =
      this.cameraController?.camera ||
      this.sceneRenderer?.camera ||
      this.renderer3d?.camera ||
      null;
    const fx = Number.isFinite(Number(focusPos3D?.x))
      ? Number(focusPos3D.x)
      : Number.isFinite(Number(this._playerPos?.x))
        ? Number(this._playerPos.x)
        : Number(activeCam?.position?.x ?? this._focusX ?? 0);
    const fy = Number.isFinite(Number(focusPos3D?.y))
      ? Number(focusPos3D.y)
      : Number.isFinite(Number(this._playerPos?.y))
        ? Number(this._playerPos.y)
        : 6.0;
    const fz = Number.isFinite(Number(focusPos3D?.z))
      ? Number(focusPos3D.z)
      : Number.isFinite(Number(this._playerPos?.z))
        ? Number(this._playerPos.z)
        : Number(activeCam?.position?.z ?? this._focusZ ?? 0);
    const resolvedV18Id = resolveV18WeatherProfileId(
      (typeof options === 'string' ? options : options?.weatherId) ||
        this._weatherState ||
        'clear_radiant_breeze'
    );
    const intensity = clamp(Number(options?.intensity ?? 1.0), 0.0, 1.25);
    const targetVec = new THREE.Vector3(fx, fy, fz);

    let invokedNativeHook = false;
    const candidates = [
      this.seasonDirector,
      this.seasonDirector?.volumetricCurtain,
      this.atmosphere,
      this.atmosphere?.volumetricCurtain,
      this.sceneRenderer,
      this.renderer3d,
    ];
    for (let i = 0; i < candidates.length; i++) {
      const cand = candidates[i];
      if (cand && typeof cand.primeWeatherCurtainAroundCamera === 'function') {
        try {
          cand.primeWeatherCurtainAroundCamera(targetVec, {
            weatherId: resolvedV18Id,
            mode: resolvedV18Id,
            intensity,
            immediate: true,
          });
          invokedNativeHook = true;
        } catch (_primeErr) {
          // Resilient R5 sibling hook isolation
        }
      }
    }

    // Built-in deterministic toroidal wrap fallback when sibling R5 hook is not yet present
    if (!invokedNativeHook) {
      const curtains = [
        this.seasonDirector?.volumetricCurtain,
        this.atmosphere?.volumetricCurtain,
      ];
      for (let i = 0; i < curtains.length; i++) {
        const curtain = curtains[i];
        if (curtain && typeof curtain.update === 'function') {
          try {
            curtain._hasPrevFocus = false;
            curtain.update(0.016, targetVec, {
              mode: resolvedV18Id,
              weatherIntensity: intensity,
              daylightFactor: this._computeDaylightFactorFromHour(this._hourOfDay),
              lightningFlash: resolvedV18Id.includes('thunder') ? 0.85 : 0.0,
              lightningStrikeId: resolvedV18Id.includes('thunder') ? Math.max(1, Math.floor(this._elapsed * 2) + 1) : 0,
            });
          } catch (_curtainFallbackErr) {
            // Safe fallback guard
          }
        }
      }
    }
    return {
      ok: true,
      invokedNativeHook,
      weatherId: resolvedV18Id,
      focus: { x: fx, y: fy, z: fz },
    };
  }

  /**
   * R5 Bridge: Synchronizes subterranean stratum lighting (configureSubterraneanStratumLighting)
   * and particle curtain subterranean mode (setSubterraneanStratumParticleMode) across F1..F6 or surface (0).
   */
  _syncSubterraneanStratumLightingAndParticles(floorIndex = 0, options = {}) {
    const safeFloor = Math.max(0, Math.min(6, Math.round(Number(floorIndex) || 0)));
    this._activeSubterraneanLightingFloor = safeFloor;
    const activeRenderer = this.sceneRenderer || this.renderer3d || null;
    let rendererHooked = false;
    if (activeRenderer && typeof activeRenderer.configureSubterraneanStratumLighting === 'function') {
      try {
        activeRenderer.configureSubterraneanStratumLighting(safeFloor, options);
        rendererHooked = true;
      } catch (_lightHookErr) {
        // Resilient sibling lighting hook guard
      }
    }

    let particleHooked = false;
    const particleTargets = [
      this.seasonDirector,
      this.seasonDirector?.volumetricCurtain,
      this.atmosphere,
      this.atmosphere?.volumetricCurtain,
    ];
    for (let i = 0; i < particleTargets.length; i++) {
      const pt = particleTargets[i];
      if (pt && typeof pt.setSubterraneanStratumParticleMode === 'function') {
        try {
          pt.setSubterraneanStratumParticleMode(safeFloor, options);
          particleHooked = true;
        } catch (_partHookErr) {
          // Resilient sibling particle hook guard
        }
      }
    }
    if (!particleHooked) {
      this._setOutdoorWeatherCurtainsVisible(safeFloor <= 0);
    }
    return { ok: true, floorIndex: safeFloor, rendererHooked, particleHooked };
  }

  /**
   * R5 Bridge: Updates kinematic poses for visible 18 V18 Isekai & Dungeon-Meshi monsters
   * using updateIsekaiMonsterKinematicPose when exported, with smooth procedural fallback.
   */
  _updateVisibleIsekaiMonstersKinematics(focusX, focusZ, dt, elapsed) {
    const poseFn =
      typeof CreatureSculptsR5Namespace.updateIsekaiMonsterKinematicPose === 'function'
        ? CreatureSculptsR5Namespace.updateIsekaiMonsterKinematicPose
        : typeof this.faunaManager?.updateIsekaiMonsterKinematicPose === 'function'
          ? this.faunaManager.updateIsekaiMonsterKinematicPose.bind(this.faunaManager)
          : null;

    if (this.isInsideSubterraneanLabyrinth()) {
      const monsters = this._activeSubterraneanState?.ecologicalMonsters || [];
      for (let i = 0; i < monsters.length; i++) {
        const mon = monsters[i];
        const rig = mon?.meshGroup;
        if (!rig) continue;
        if (poseFn) {
          try {
            poseFn(rig, {
              speciesId: mon.creatureId,
              creatureId: mon.creatureId,
              dt,
              elapsed: elapsed + i * 0.43,
              animState: mon.animState || 'idle',
              entity: mon,
            });
            continue;
          } catch (_poseErr) {
            // Fall through to animateActor3D fallback
          }
        }
        this.animateActor3D(mon.creatureId, rig, 'idle', elapsed + i * 0.43, dt);
      }
      return;
    }

    const entities = this.faunaManager?.entities;
    if (!Array.isArray(entities) || entities.length === 0) return;
    const maxDistSq = 98.0 * 98.0;
    for (let i = 0; i < entities.length; i++) {
      const ent = entities[i];
      if (!ent || !V18_EIGHTEEN_ISEKAI_SPECIES_SET.has(ent.creatureId)) continue;
      const rig = ent.rig || ent.mesh || ent.group || ent.meshGroup;
      if (!rig || rig.visible === false) continue;
      const dx = Number(ent.x || 0) - focusX;
      const dz = Number(ent.z || 0) - focusZ;
      if (dx * dx + dz * dz > maxDistSq) continue;
      if (poseFn) {
        try {
          poseFn(rig, {
            speciesId: ent.creatureId,
            creatureId: ent.creatureId,
            dt,
            elapsed: elapsed + (i % 17) * 0.31,
            animState: ent.animState || ent.aiState || 'idle',
            entity: ent,
          });
        } catch (_surfPoseErr) {
          // Resilient fallback if sibling signature varies
        }
      }
    }
  }

  _syncWeatherCurtainAndVoxelShaders(dt = 0.016, focusPos3D = null, immediate = false, extraOpts = null) {
    const safeDt = clamp(Number(dt) || 0.016, 0.001, 0.25);
    const fx = Number.isFinite(Number(focusPos3D?.x)) ? Number(focusPos3D.x) : this._focusX;
    const fy = Number.isFinite(Number(focusPos3D?.y))
      ? Number(focusPos3D.y)
      : Number.isFinite(Number(this._playerPos?.y))
        ? Number(this._playerPos.y)
        : 6.0;
    const fz = Number.isFinite(Number(focusPos3D?.z)) ? Number(focusPos3D.z) : this._focusZ;

    const insideLabyrinth = this.isInsideSubterraneanLabyrinth();
    const resolvedV18Id = resolveV18WeatherProfileId(this._weatherState || 'clear_radiant_breeze');
    const profileDef = V18_WEATHER_PROFILES[resolvedV18Id] || V18_WEATHER_PROFILES.clear_radiant_breeze;

    if (insideLabyrinth) {
      // Pause & hide outdoor rain/snow volumetric curtains while inside F1~F6 subterranean caverns
      this._setOutdoorWeatherCurtainsVisible(false);

      const stratumIdx = clamp(
        Number(
          this._activeSubterraneanState?.stratumIndex ||
            this.labyrinthInstanceController?.activeFloorData?.stratumIndex ||
            1
        ),
        1,
        6
      );
      const stratumCfg =
        V18_SUBTERRANEAN_STRATUM_ECOLOGY_CONFIG[stratumIdx] ||
        V18_SUBTERRANEAN_STRATUM_ECOLOGY_CONFIG[1];
      const sp = stratumCfg.shaderProfile;
      const pulse = 0.92 + 0.08 * Math.sin(this._elapsed * 1.65 + stratumIdx);
      const wetness = Number(clamp(sp.wetness, 0, 1).toFixed(4));
      const manaSporeGlow = Number(clamp(sp.manaSporeGlow * pulse, 0, 1).toFixed(4));
      const eclipseCrimsonTint = Number(clamp(sp.eclipseCrimsonTint, 0, 1).toFixed(4));

      updateVoxelWeatherShaderUniforms({
        wetness,
        surfaceWetness: wetness,
        snowAccumulation: 0.0,
        manaSporeGlow,
        manaSporeColor: sp.manaSporeColor,
        eclipseCrimsonTint,
        frostRimIntensity: 0.0,
        lightningFlash: 0.0,
        time: this._elapsed,
      });

      this._activeWeatherShaderState = {
        weatherId: resolvedV18Id,
        v18WeatherId: resolvedV18Id,
        weatherNameZh: sanitizeSpacedMiddleDot(profileDef?.nameZh || resolvedV18Id),
        intensity: Number(this.seasonDirector?.calendar?.weatherIntensity ?? 1.0),
        wetness,
        snowAccumulation: 0.0,
        manaSporeGlow,
        eclipseCrimsonTint,
        lightningFlash: 0.0,
        frostRimIntensity: 0.0,
        sakuraBloomRatio: 0.0,
        subterraneanSuppressed: true,
        outdoorCurtainVisible: false,
        activeCurtainParticles: this._subterraneanSporeMoteSeeds?.length || 0,
      };
      return this._activeWeatherShaderState;
    }

    // Surface mode: ensure outdoor volumetric weather curtains are visible and advancing
    this._setOutdoorWeatherCurtainsVisible(true);

    if (this._ownsInternalSeasonDirector && this.seasonDirector && !immediate && !extraOpts?.skipCurtainStep) {
      this.seasonDirector.update(
        safeDt,
        { x: fx, y: fy, z: fz },
        {
          daylightFactor: this._computeDaylightFactorFromHour(this._hourOfDay),
          groundY: fy,
        }
      );
    }

    const cal = this.seasonDirector?.calendar || this.atmosphere?.calendar || null;
    const calState = cal && typeof cal.getCalendarState === 'function' ? cal.getCalendarState() : null;

    const finite01 = (val, fallback = 0) => {
      const n = Number(val);
      return Number.isFinite(n) ? Number(clamp(n, 0.0, 1.0).toFixed(4)) : fallback;
    };

    const wetness = finite01(calState?.wetness ?? cal?.wetnessGloss ?? profileDef?.targetWetness ?? 0);
    const snowAccumulation = finite01(
      calState?.snowAccumulation ?? cal?.snowAccumulation ?? profileDef?.snowOverride ?? 0
    );
    const manaSporeGlow = finite01(
      calState?.manaSporeGlow ?? cal?.manaSporeGlow ?? profileDef?.targetManaSporeGlow ?? 0
    );
    const eclipseCrimsonTint = finite01(
      calState?.eclipseCrimsonTint ?? cal?.eclipseCrimsonTint ?? profileDef?.targetEclipseCrimsonTint ?? 0
    );
    const lightningFlash = finite01(calState?.lightningFlash ?? cal?.lightningFlash ?? 0);
    const frostRimIntensity = finite01(calState?.frostRimIntensity ?? cal?.frostRimIntensity ?? 0);
    const sakuraBloomRatio = finite01(calState?.sakuraBloomRatio ?? cal?.sakuraBloomRatio ?? 0);
    const seasonName = calState?.season || cal?.currentSeason || this._seasonVisualState?.seasonId || 'autumn';

    updateVoxelWeatherShaderUniforms({
      season: seasonName,
      wetness,
      surfaceWetness: wetness,
      snowAccumulation,
      manaSporeGlow,
      eclipseCrimsonTint,
      frostRimIntensity,
      lightningFlash,
      sakuraBloomRatio,
      time: this._elapsed,
    });

    this._seasonVisualState = {
      seasonId: seasonName,
      snowAccumulation,
      wetness,
      manaSporeGlow,
      eclipseCrimsonTint,
      fogColor: this._seasonVisualState?.fogColor || null,
    };

    if (this.horizonSkirt && typeof this.horizonSkirt.setSeasonAndWeatherState === 'function') {
      try {
        this.horizonSkirt.setSeasonAndWeatherState({
          seasonId: seasonName,
          weatherId: resolvedV18Id,
          snowAccumulation,
          wetness,
          manaSporeGlow,
          eclipseCrimsonTint,
        });
      } catch (_hzSeasonErr) {
        // Optional horizon sync guard
      }
    }

    const activeRenderer = this.sceneRenderer || this.renderer3d;
    if (activeRenderer && typeof activeRenderer.setWeatherShaderState === 'function') {
      activeRenderer.setWeatherShaderState({
        weatherId: resolvedV18Id,
        wetness,
        snowAccumulation,
        manaSporeGlow,
        eclipseCrimsonTint,
        lightningFlash,
      });
    }

    const activeParticles = Number(
      this.seasonDirector?.volumetricCurtain?.totalActiveInstances ??
        this.seasonDirector?.volumetricCurtain?.activeInstanceCount ??
        this.atmosphere?.volumetricCurtain?.totalActiveInstances ??
        0
    );

    this._activeWeatherShaderState = {
      weatherId: resolvedV18Id,
      v18WeatherId: resolvedV18Id,
      weatherNameZh: sanitizeSpacedMiddleDot(calState?.weatherNameZh || profileDef?.nameZh || resolvedV18Id),
      intensity: Number((calState?.weatherIntensity ?? 1.0).toFixed(4)),
      wetness,
      snowAccumulation,
      manaSporeGlow,
      eclipseCrimsonTint,
      lightningFlash,
      frostRimIntensity,
      sakuraBloomRatio,
      subterraneanSuppressed: false,
      outdoorCurtainVisible: true,
      activeCurtainParticles: Number.isFinite(activeParticles) ? activeParticles : 0,
    };
    return this._activeWeatherShaderState;
  }

  setAtmosphereAndAudioControllers(controllers = {}) {
    return this.bindAtmosphereAndAudio(controllers);
  }

  /**
   * Evaluates combined hostile dark atmosphere weight at (wx, wz) from both
   * `HostileDomainDirector3D.evaluateAtmosphereOverrideAt` and
   * `MacroWorldGraph.getHostileAtmosphereInfluenceAt`.
   */
  evaluateHostileAtmosphereAt(wx = this._focusX, wz = this._focusZ) {
    const x = Number(wx) || 0;
    const z = Number(wz) || 0;

    const dirEval = this.hostileDomainDirector
      ? this.hostileDomainDirector.evaluateAtmosphereOverrideAt(x, z)
      : null;
    const macroEval =
      this.macroGraph && typeof this.macroGraph.getHostileAtmosphereInfluenceAt === 'function'
        ? this.macroGraph.getHostileAtmosphereInfluenceAt(x, z)
        : null;

    const dirWeight = clamp(Number(dirEval?.weight ?? 0), 0, 1);
    const macroWeight = clamp(Number(macroEval?.influence ?? 0), 0, 1);
    const macroCanonicalFactionId = macroEval?.factionId
      ? MACRO_TO_CANONICAL_HOSTILE_FACTION[macroEval.factionId] || null
      : null;

    const combinedWeight = clamp(1.0 - (1.0 - dirWeight) * (1.0 - macroWeight * 0.92), 0, 1);
    const dominantFactionId =
      (dirWeight >= macroWeight * 0.85 ? dirEval?.dominantFactionId : null) ||
      macroCanonicalFactionId ||
      dirEval?.dominantFactionId ||
      null;

    if (combinedWeight <= 0.002 || !dominantFactionId) {
      return {
        active: false,
        inDomain: false,
        weight: 0.0,
        dominantFactionId: null,
        dominantFactionNameZh: null,
        dominantDomainId: dirEval?.dominantDomainId || macroEval?.dominantDomainId || null,
        dominantDomainNameZh: null,
        nearestSiteId: dirEval?.nearestSiteId || null,
        nearestSiteNameZh: null,
        distanceToNearestDomainCenterM: dirEval?.distanceToNearestDomainCenterM ?? macroEval?.distanceM ?? Infinity,
        distanceToNearestSiteM: dirEval?.distanceToNearestSiteM ?? Infinity,
        profileId: 'none',
        targetProfile: null,
        sky: null,
        fog: null,
        lighting: null,
        particles: null,
      };
    }

    const factionDef = HOSTILE_FACTIONS_CATALOG[dominantFactionId] || HOSTILE_FACTIONS_CATALOG.cinder_crown_cult;
    const atmProf = HOSTILE_ATMOSPHERE_PROFILES[dominantFactionId] || HOSTILE_ATMOSPHERE_PROFILES.cinder_crown_cult;
    const profileId = HOSTILE_FACTION_TO_REGIONAL_ATMOSPHERE_PROFILE[dominantFactionId] || 'cinder_volcano_gloom';

    const domRec =
      (dirEval?.dominantDomainId && this.hostileDomainDirector?.domainMap?.get(dirEval.dominantDomainId)) ||
      this.hostileDomainDirector?.domains?.find((d) => d.factionId === dominantFactionId) ||
      null;
    const siteRec =
      (dirEval?.nearestSiteId && this.hostileDomainDirector?.siteMap?.get(dirEval.nearestSiteId)) ||
      null;

    const sky = dirEval?.sky || {
      zenithSkyColorHex: atmProf.sky.zenithSkyColorHex,
      midSkyColorHex: atmProf.sky.midSkyColorHex,
      horizonHazeColorHex: atmProf.sky.horizonHazeColorHex,
      bgColorHex: atmProf.sky.midSkyColorHex,
    };
    const fog = dirEval?.fog || {
      fogColorHex: atmProf.fog.fogColorHex,
      rayleighColorTempK: atmProf.fog.rayleighColorTempK,
      baseFogDensity: atmProf.fog.baseFogDensity,
      fogDensityMultiplier: atmProf.fog.fogDensityMultiplier,
    };
    const lighting = dirEval?.lighting || { ...atmProf.lighting };
    const particles = dirEval?.particles || {
      ...atmProf.particles,
      effectiveDensity: atmProf.particles.density * combinedWeight,
      effectiveSpawnRatePerSec: Math.round(atmProf.particles.spawnRatePerSec * combinedWeight),
    };

    const inDomain = Boolean(
      combinedWeight >= 0.35 ||
        macroEval?.inDomain ||
        (domRec && Math.hypot(x - domRec.centerX, z - domRec.centerZ) <= domRec.coreRadiusM * 1.15)
    );

    return {
      active: true,
      inDomain,
      weight: Number(combinedWeight.toFixed(4)),
      dominantFactionId,
      dominantFactionNameZh: sanitizeSpacedMiddleDot(factionDef.nameZh),
      dominantDomainId: domRec?.domainId || macroEval?.dominantDomainId || null,
      dominantDomainNameZh: sanitizeSpacedMiddleDot(domRec?.nameZh || macroEval?.nameZh || factionDef.nameZh),
      nearestSiteId: siteRec?.siteId || dirEval?.nearestSiteId || null,
      nearestSiteNameZh: sanitizeSpacedMiddleDot(siteRec?.nameZh || null),
      distanceToNearestDomainCenterM: Number(
        Math.min(
          dirEval?.distanceToNearestDomainCenterM ?? Infinity,
          macroEval?.distanceM ?? Infinity
        ).toFixed(2)
      ),
      distanceToNearestSiteM: Number((dirEval?.distanceToNearestSiteM ?? Infinity).toFixed(2)),
      threatLevel: factionDef.threatLevel,
      threatTier: factionDef.threatTier,
      recommendedLevelRange: factionDef.recommendedLevelRange,
      profileId,
      targetProfile: atmProf,
      sky,
      fog,
      lighting,
      particles,
    };
  }

  _resolveLandformMoodTypeAt(wx, wz) {
    if (!this.macroGraph || typeof this.macroGraph.sampleMacro !== 'function') {
      return 'plains';
    }
    const s = this.macroGraph.sampleMacro(wx, wz);
    const mz = String(s?.macroZone || '').toLowerCase();
    if (s?.isOcean || mz === 'ocean_coast') return 'ocean_coast';
    if (mz === 'active_volcano' || s?.biome === 'abyssal_crag') return 'volcanic_caldera';
    if (mz === 'snow_mountain' || mz === 'alpine_mountain' || mz === 'high_plateau') return 'alpine_plateau';
    return s?.biome || 'plains';
  }

  _updateHostileAtmosphereAndMood(focusX, focusZ, dt = 0.016, immediate = false) {
    if (!this.atmosphere && this.renderer3d?.atmosphere) {
      this.atmosphere = this.renderer3d.atmosphere;
    }

    const evalRes = this.evaluateHostileAtmosphereAt(focusX, focusZ);
    const prevInDomain = Boolean(this._hostileAtmosphereState?.inDomain);
    const prevDomainId = this._hostileAtmosphereState?.dominantDomainId || null;

    const targetWeight = evalRes.active ? evalRes.weight : 0.0;
    const prevGloom = Number(this._hostileAtmosphereState?.smoothedGloom || 0);
    const alpha = immediate ? 1.0 : clamp(dt * 3.2, 0.02, 1.0);
    const nextGloom = prevGloom + (targetWeight - prevGloom) * alpha;

    // 1. Update Global Voxel PBR Lighting Uniform uHostileSurfaceGloom (preserving physical Key:Fill contrast)
    if (GLOBAL_VOXEL_LIGHTING_UNIFORMS?.uHostileSurfaceGloom) {
      GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHostileSurfaceGloom.value = Number(
        clamp(nextGloom, 0.0, 1.0).toFixed(4)
      );
    }

    // 2. Build customProfile payload for RegionalAtmosphereBlender (AtmosphereAndWeather3D & SeasonsAndDynamicWeather3D)
    const customProfile =
      evalRes.active && evalRes.sky && evalRes.fog && evalRes.lighting
        ? {
            id: evalRes.profileId,
            category: 'hostile',
            zenithColorHex: evalRes.sky.zenithSkyColorHex,
            midSkyColorHex: evalRes.sky.midSkyColorHex,
            horizonFogColorHex: evalRes.fog.fogColorHex,
            hostileCloudTintHex: evalRes.sky.horizonHazeColorHex,
            sunColorHex: evalRes.lighting.sunColorTintHex,
            ambientColorHex: evalRes.lighting.ambientColorHex,
            hemiSkyColorHex: evalRes.lighting.hemiSkyColorHex,
            hemiGroundColorHex: evalRes.lighting.hemiGroundColorHex,
            rimColorHex: evalRes.lighting.rimColorHex,
          }
        : null;

    const regionalPayload = evalRes.active
      ? {
          weight: targetWeight,
          profileId: evalRes.profileId,
          factionId: evalRes.dominantFactionId,
          customProfile,
          particles: evalRes.particles,
          immediate,
        }
      : {
          weight: 0.0,
          profileId: 'none',
          immediate,
        };

    if (this.atmosphere && typeof this.atmosphere.setRegionalAtmosphereInfluence === 'function') {
      this.atmosphere.setRegionalAtmosphereInfluence(regionalPayload, { immediate });
    }
    if (
      this.seasonDirector &&
      this.seasonDirector !== this.atmosphere &&
      typeof this.seasonDirector.setRegionalAtmosphereInfluence === 'function'
    ) {
      this.seasonDirector.setRegionalAtmosphereInfluence(regionalPayload, { immediate });
    }

    // 3. Drive SceneRenderer3D chiaroscuro exposure & cold/blood contour rimLight grading
    const landformType = this._resolveLandformMoodTypeAt(focusX, focusZ);
    const activeRenderer = this.sceneRenderer || this.renderer3d;
    if (activeRenderer && typeof activeRenderer.setRegionalMoodGrading === 'function') {
      activeRenderer.setRegionalMoodGrading({
        hostileWeight: targetWeight,
        factionId: evalRes.dominantFactionId || undefined,
        profileId: evalRes.active ? evalRes.profileId : undefined,
        landformType,
        immediate,
      });
    }

    // 4. Drive ProceduralFantasyAudio dark cello/brass drone & war-drum/funeral-bell tension
    if (this.audio && typeof this.audio.setHostileAudioTension === 'function') {
      this.audio.setHostileAudioTension(
        targetWeight,
        evalRes.dominantFactionId || 'cinder_crown_cult',
        { immediate }
      );
    }

    const nowInDomain = Boolean(evalRes.inDomain);
    const justEntered = nowInDomain && (!prevInDomain || evalRes.dominantDomainId !== prevDomainId);
    const justExited = !nowInDomain && prevInDomain;

    const warningTitleZh = nowInDomain
      ? `踏入高危敌对暗域：${evalRes.dominantDomainNameZh || evalRes.dominantFactionNameZh}`
      : evalRes.active && targetWeight >= 0.12
        ? `逼近敌对势力外围：${evalRes.dominantFactionNameZh}`
        : null;
    const warningSubtitleZh =
      evalRes.active && evalRes.dominantFactionId
        ? sanitizeSpacedMiddleDot(
            `${evalRes.dominantFactionNameZh} | 威胁评级 ${evalRes.threatTier || 'A'} (推荐等级 ${
              Array.isArray(evalRes.recommendedLevelRange)
                ? `${evalRes.recommendedLevelRange[0]}-${evalRes.recommendedLevelRange[1]}`
                : '8-14'
            })${evalRes.nearestSiteNameZh ? ` | 邻近据点：${evalRes.nearestSiteNameZh}` : ''}`
          )
        : null;

    this._hostileAtmosphereState = {
      ...evalRes,
      justEnteredDomain: justEntered,
      justExitedDomain: justExited,
      enteredAtElapsedSec: justEntered
        ? this._elapsed
        : nowInDomain
          ? this._hostileAtmosphereState.enteredAtElapsedSec
          : null,
      smoothedGloom: Number(clamp(nextGloom, 0.0, 1.0).toFixed(4)),
      gloomUniformValue:
        GLOBAL_VOXEL_LIGHTING_UNIFORMS?.uHostileSurfaceGloom?.value ?? Number(nextGloom.toFixed(4)),
      landformType,
      warningBannerTitleZh: warningTitleZh,
      warningBannerSubtitleZh: warningSubtitleZh,
    };

    if (justEntered && typeof this.onHostileDomainEntered === 'function') {
      this.onHostileDomainEntered(this.getCurrentHostileDomainStatus());
    }

    return this._hostileAtmosphereState;
  }

  /**
   * Returns live hostile dark domain & atmosphere state for DiegeticHudController warning nameplate.
   */
  getCurrentHostileDomainStatus() {
    return { ...this._hostileAtmosphereState };
  }

  getHostileCartographicDomains() {
    return this.hostileDomainDirector
      ? this.hostileDomainDirector.getCartographicAtlasDomains()
      : [];
  }

  /* ==========================================================================
   * Causal Scenic Architecture Supplement (Ensuring All 18 Classes Placed)
   * ======================================================================== */

  _supplementCausalScenicPlacements() {
    this.spatialHeightCache?.notifyStructureChanged();
    const dir = this.scenicArchitectureDirector;
    if (!dir || typeof dir._registerPlacement !== 'function') return;

    const existingClasses = new Set(dir.placements.map((p) => p.className));
    const liveL0Centers = this._resolveLiveL0HubCenters(this.macroGraph);
    const isClear = (wx, wz, minGap = 90.0) => {
      for (let i = 0; i < liveL0Centers.length; i++) {
        const h = liveL0Centers[i];
        if (Math.hypot(h.x - wx, h.z - wz) < h.suppressionRadiusM + 12.0) return false;
      }
      for (const p of dir.placements) {
        if (Math.hypot(p.x - wx, p.z - wz) < minGap) return false;
      }
      for (const loc of this._masterLocations) {
        const minSep = (loc.footprintRadius || 38) + 28.0;
        if (Math.hypot(loc.x - wx, loc.z - wz) < minSep) return false;
      }
      return true;
    };

    // 1. Ensure Southern Ocean Coast Harbor Wharf (`SeasideTimberHarborWharf`) + Southern Ocean Lighthouse (`CoastalBeaconLighthouseTower`)
    //    right along the real SEA_LEVEL_Y = 3.8m Southern Ocean shoreline (z in 700..940)
    let bestWharf = null;
    let bestSouthLighthouse = null;
    for (let wx = -520; wx <= 820; wx += 18) {
      for (let wz = 690; wz <= 960; wz += 14) {
        const s = this.macroGraph.sampleMacro(wx, wz);
        if (s.isWaterfall) continue;
        const south16 = this.macroGraph.sampleMacro(wx, wz + 16);
        const south28 = this.macroGraph.sampleMacro(wx, wz + 28);
        const north16 = this.macroGraph.sampleMacro(wx, wz - 16);

        const seaFacing =
          (south16.isOcean || south16.height < SEA_LEVEL_Y + 0.08) &&
          (south28.isOcean || south28.height < SEA_LEVEL_Y - 0.15) &&
          !s.isOcean &&
          s.height >= SEA_LEVEL_Y - 0.05;

        if (seaFacing && s.height <= SEA_LEVEL_Y + 2.2 && isClear(wx, wz, 88.0)) {
          const score = 100 - Math.abs(wx - 245) * 0.08 + (SEA_LEVEL_Y + 2.2 - s.height) * 5.0;
          if (!bestWharf || score > bestWharf.score) {
            bestWharf = { wx, wz, score };
          }
        }

        if (
          !s.isOcean &&
          s.height >= SEA_LEVEL_Y + 2.4 &&
          (south28.isOcean || south28.height < SEA_LEVEL_Y + 0.25 || north16.height > s.height) &&
          wz >= 710 &&
          isClear(wx, wz, 92.0)
        ) {
          const distFromWharf = bestWharf ? Math.hypot(wx - bestWharf.wx, wz - bestWharf.wz) : 130;
          if (distFromWharf >= 92.0) {
            const lhScore = s.height * 2.2 + (distFromWharf <= 210 ? 35 : 0) - Math.abs(wx - 245) * 0.05;
            if (!bestSouthLighthouse || lhScore > bestSouthLighthouse.score) {
              bestSouthLighthouse = { wx, wz, score: lhScore };
            }
          }
        }
      }
    }

    if (!existingClasses.has('SeasideTimberHarborWharf')) {
      const wfPos = bestWharf || { wx: 232, wz: 778 };
      dir._registerPlacement('SeasideTimberHarborWharf', wfPos.wx, wfPos.wz, 0.0, {
        isCoastal: true,
        coastalType: 'southern_ocean_harbor_wharf',
        seawardDirX: 0,
        seawardDirZ: 1,
      });
      existingClasses.add('SeasideTimberHarborWharf');
    }

    // Ensure a true Southern Ocean Coast Headland Lighthouse near the Southern Harbor Wharf (`z >= 700`)
    const hasTrueSouthOceanLighthouse = dir.placements.some(
      (p) => p.className === 'CoastalBeaconLighthouseTower' && p.z >= 680
    );
    if (!hasTrueSouthOceanLighthouse) {
      const refWharf = dir.placements.find((p) => p.className === 'SeasideTimberHarborWharf');
      let lhPos = bestSouthLighthouse;
      if (!lhPos || (refWharf && Math.hypot(lhPos.wx - refWharf.x, lhPos.wz - refWharf.z) < 88.0)) {
        const candX = refWharf ? refWharf.x - 108 : 136;
        const candZ = refWharf ? refWharf.z - 22 : 756;
        lhPos = { wx: candX, wz: candZ };
      }
      if (isClear(lhPos.wx, lhPos.wz, 86.0)) {
        dir._registerPlacement('CoastalBeaconLighthouseTower', lhPos.wx, lhPos.wz, 0.0, {
          isCoastal: true,
          coastalType: 'southern_ocean_headland_beacon',
          seawardDirX: 0,
          seawardDirZ: 1,
        });
        existingClasses.add('CoastalBeaconLighthouseTower');
      }
    }

    // 1B. Ensure a Southern Ocean Headland CoastalCliffBeaconPilotTower overlooking the River-Mouth Estuary Sandbar Delta (`z >= 660`)
    const hasSouthOceanPilotTower = dir.placements.some(
      (p) => p.className === 'CoastalCliffBeaconPilotTower' && p.z >= 640
    );
    if (!hasSouthOceanPilotTower && SCENIC_ARCHITECTURE_ARCHETYPE_CLASSES?.some?.((C) => C?.name === 'CoastalCliffBeaconPilotTower')) {
      let bestPilotPos = null;
      for (let pz = 668; pz <= 796; pz += 14) {
        for (let px = 156; px <= 388; px += 14) {
          const ps = this.macroGraph.sampleMacro(px, pz);
          const southSea = this.macroGraph.sampleMacro(px, pz + 32);
          if (ps.isOcean || ps.isWater || ps.isWaterfall || ps.height < SEA_LEVEL_Y + 1.8) continue;
          if (!(southSea.isOcean || southSea.isWater || southSea.height < SEA_LEVEL_Y + 0.4)) continue;
          if (!isClear(px, pz, 76.0)) continue;
          const distToEstuary = Math.hypot(px - 260, pz - 716);
          const score = ps.height * 2.5 - distToEstuary * 0.18;
          if (!bestPilotPos || score > bestPilotPos.score) {
            bestPilotPos = { wx: px, wz: pz, score };
          }
        }
      }
      if (bestPilotPos) {
        dir._registerPlacement('CoastalCliffBeaconPilotTower', bestPilotPos.wx, bestPilotPos.wz, 0.0, {
          isCoastal: true,
          coastalType: 'estuary_headland_beacon_pilot_tower',
          seawardDirX: 0,
          seawardDirZ: 1,
        });
        existingClasses.add('CoastalCliffBeaconPilotTower');
      }
    }

    // 2. Ensure AncientRuinedAqueductSpan across central-eastern rolling valley
    if (!existingClasses.has('AncientRuinedAqueductSpan')) {
      const aqCandidates = [
        { wx: 356, wz: 158, yaw: 0.42 },
        { wx: -312, wz: -96, yaw: -0.35 },
        { wx: 512, wz: -84, yaw: 0.52 },
      ];
      for (const c of aqCandidates) {
        const s = this.macroGraph.sampleMacro(c.wx, c.wz);
        if (!s.isWater && !s.isOcean && isClear(c.wx, c.wz, 88.0)) {
          dir._registerPlacement('AncientRuinedAqueductSpan', c.wx, c.wz, c.yaw, {
            topographicRole: 'imperial_valley_aqueduct_span',
          });
          existingClasses.add('AncientRuinedAqueductSpan');
          break;
        }
      }
    }

    // 3. Ensure RopeAndPlankGorgeSuspensionBridge across mountain/river gorge
    if (!existingClasses.has('RopeAndPlankGorgeSuspensionBridge')) {
      const rivers = this.macroGraph.riverSegments || [];
      let placedRope = false;
      for (let i = 0; i < rivers.length; i++) {
        const rv = rivers[i];
        const mx = (rv.ax + rv.bx) * 0.5;
        const mz = (rv.az + rv.bz) * 0.5;
        if (Math.hypot(mx, mz) < 165 || !isClear(mx, mz, 88.0)) continue;
        const rvx = rv.bx - rv.ax;
        const rvz = rv.bz - rv.az;
        const rLen = Math.hypot(rvx, rvz);
        if (rLen < 4.0) continue;
        const tx = -rvz / rLen;
        const tz = rvx / rLen;
        const yaw = Math.atan2(tx, tz);
        dir._registerPlacement('RopeAndPlankGorgeSuspensionBridge', mx, mz, yaw, {
          isBridge: true,
          roadTier: 'hunter_trail',
          roadTangentX: tx,
          roadTangentZ: tz,
          tangentAlignmentDot: 1.0,
        });
        existingClasses.add('RopeAndPlankGorgeSuspensionBridge');
        placedRope = true;
        break;
      }
      if (!placedRope) {
        dir._registerPlacement('RopeAndPlankGorgeSuspensionBridge', -468, 72, 0.0, {
          isBridge: true,
          roadTier: 'hunter_trail',
          roadTangentX: 0,
          roadTangentZ: 1,
          tangentAlignmentDot: 1.0,
        });
      }
    }

    // 4. Calibrate all coastal SeasideTimberHarborWharf placements to MacroWorldGraph SEA_LEVEL_Y = 3.8m
    //    so timber wharf decks sit cleanly above ocean waves and beach sand while keeping deep seabed pilings
    for (const p of dir.placements) {
      if (p.className === 'SeasideTimberHarborWharf' && p.z >= 350) {
        const shoreSample = this.macroGraph.sampleMacro(p.x, p.z);
        const targetBaseY = Math.max(p.y, SEA_LEVEL_Y + 0.42, shoreSample.height - 0.12);
        if (targetBaseY > p.y + 0.01) {
          const lift = targetBaseY - p.y;
          p.y = Number(targetBaseY.toFixed(3));
          p.plinthDropM = Number((p.plinthDropM + lift + 0.35).toFixed(3));
          p.plinthBottomWorldY = Number((p.y - p.plinthDropM).toFixed(3));
        }
      }
    }
  }

  getScenicArchitecturePlacements() {
    return this.scenicArchitectureDirector
      ? this.scenicArchitectureDirector.placements.slice()
      : [];
  }

  /* ==========================================================================
   * Grounded 7-Class Regional Fishing Piers, 3D Blacksmith Forges & Trade Waystations
   * + Live Caravan Traffic Proxy API
   * ======================================================================== */

  serializeWonders() {
    return this.wonderWorld.serialize();
  }

  sampleWorldTerrainAt(wx, wz) {
    const column = this.wonderWorld?.column(wx, wz);
    const sample = this.macroGraph.sampleMacro(wx, wz);
    if (!column) return sample;
    const { groundY, waterY, kind } = column;
    const wet = waterY !== null;
    const isOcean = wet && kind === 'arch', isRiver = wet && kind === 'gorge';
    return { ...sample, height: groundY, walkableY: waterY ?? groundY,
      waterY: waterY ?? groundY, isWater: wet, isOcean, isRiver, isLake: wet && sample.isLake,
      waterType: isOcean ? 'ocean' : isRiver ? 'river' : wet ? sample.waterType : 'none' };
  }

  samplePlantTerrain(wx, wz) {
    if (!Number.isFinite(wx) || !Number.isFinite(wz)) return null;
    const column = this.wonderWorld.column(wx, wz);
    if (column) {
      if (column.kind === 'arch' && column.waterY !== null) return null;
      const { groundY, normal, material, waterY } = column;
      return { groundY, normal: [...normal], material, waterY };
    }
    const cell = TERRAIN_VOXEL_SIZE;
    const x = (Math.floor(wx / cell) + 0.5) * cell;
    const z = (Math.floor(wz / cell) + 0.5) * cell;
    const s = this.macroGraph.sampleMacro(x, z);
    if (!s || s.anchorId || s.isOcean || s.isLava || s.macroZone === MACRO_GEOMORPHOLOGY_ZONES.ACTIVE_VOLCANO ||
        s.isWaterfall || s.bridgeY != null || s.roadFactor > 0.1 ||
        this.chunkStreamer.isInsideExclusionZone?.(wx, wz) ||
        this.chunkStreamer._isInsideMacroUrbanOrArenaCore?.(wx, wz)) return null;
    // Read the actual painted floor, never a tree canopy or a bridge deck.
    // Root probes reaching an unloaded neighbouring tile use the painter's
    // same centre sample and inclusive top-voxel convention.
    const spans = this.chunkStreamer.surfaceRegistry?.getSpansAt(x, z) ?? [];
    const floor = spans.find(span => span.kind === 'terrain' || span.kind === 'submerged_bed');
    if (spans.length && !floor) return null;
    const groundY = floor?.topY ?? (Math.floor(s.height / cell) + 1) * cell;
    const waterY = spans.find(span => span.flags & SurfaceFlags.WATER)?.topY ?? (s.isWater ? s.waterY : null);
    const height = (px, pz) => this.macroGraph.sampleMacro(px, pz).height;
    const dx = height(x - cell, z) - height(x + cell, z);
    const dz = height(x, z - cell) - height(x, z + cell);
    const n = Math.hypot(dx, 2 * cell, dz);
    return { groundY, normal: [dx / n, 2 * cell / n, dz / n], material: s.biome, waterY };
  }

  _sampleRawTerrainElevation(wx, wz) {
    const column = this.wonderWorld?.column(wx, wz);
    if (column) return column.groundY;
    if (this.macroGraph && typeof this.macroGraph.getSurfaceElevation === 'function') {
      return this.macroGraph.getSurfaceElevation(wx, wz);
    }
    if (this.macroGraph && typeof this.macroGraph.sampleMacro === 'function') {
      return this.macroGraph.sampleMacro(wx, wz).height;
    }
    return this.macroGraph?.getHeightAt?.(wx, wz) ?? 6.0;
  }

  /**
   * Computes exact MacroWorldGraph water/sea-level/surface grounded placement for any
   * of the 7 regional FishingPierArchetypeBase subclasses — preventing both underground
   * burial on elevated terrain and mid-air floating over ocean/river/lake surfaces.
   */
  resolveGroundedFishingPierPlacement(spot) {
    if (!spot) return null;
    const arch = resolveFishingPierArchetype(spot);
    const archClassName = arch?.constructor?.name || spot.pierArchetype || 'RiverGorgeTimberAnglerPier';
    const wt = String(spot.waterType || '').toLowerCase();
    const isOceanPier =
      archClassName === 'OceanDeepwaterSchoonerPier' ||
      archClassName === 'CoastalStoneJettyBeacon' ||
      wt.includes('ocean') ||
      wt.includes('pelagic') ||
      wt.includes('sea') ||
      wt.includes('estuary') ||
      wt.includes('shoal');

    let wx = Number(spot.x) || 0;
    let wz = Number(spot.z) || 0;
    let yaw = Number(spot.yaw ?? 0);

    // For deepwater ocean schooner pier if original coordinates fell inland after continent expansion,
    // snap to true Southern Ocean SEA_LEVEL_Y = 3.8m shoreline while preserving original spot ID!
    const s0 = this.macroGraph.sampleMacro(wx, wz);
    if (
      archClassName === 'OceanDeepwaterSchoonerPier' &&
      !s0.isOcean &&
      s0.height > SEA_LEVEL_Y + 1.4 &&
      wz > 450
    ) {
      for (let probeZ = Math.round(wz); probeZ <= 960; probeZ += 8) {
        const sp = this.macroGraph.sampleMacro(wx, probeZ);
        const spAhead = this.macroGraph.sampleMacro(wx, probeZ + 14);
        if (!sp.isOcean && sp.height <= SEA_LEVEL_Y + 1.1 && (spAhead.isOcean || spAhead.height < SEA_LEVEL_Y)) {
          wz = probeZ;
          yaw = 0.0;
          break;
        }
      }
    }

    const s = this.macroGraph.sampleMacro(wx, wz);
    const waterDatum = isOceanPier
      ? SEA_LEVEL_Y
      : s.isWater
        ? s.waterY
        : Math.max(WATER_LEVEL_Y, s.waterY ?? WATER_LEVEL_Y);

    let groundedY;
    if (s.isOcean || (isOceanPier && s.height <= SEA_LEVEL_Y + 0.95)) {
      groundedY = Math.max(SEA_LEVEL_Y + 0.32, s.height);
    } else if (s.isWater) {
      groundedY = s.waterY + 0.28;
    } else if (Math.abs(s.height - waterDatum) <= 1.15) {
      groundedY = Math.max(waterDatum + 0.25, Math.min(s.height + 0.12, waterDatum + 0.65));
    } else {
      // Elevated geothermal terraces, plateau canyon cantilever rims, alpine tarns & inland banks:
      // ground flush onto actual MacroWorldGraph surface elevation so zero piers bury underground!
      groundedY = s.height;
    }

    const cleanName = sanitizeSpacedMiddleDot(spot.name || spot.id);
    return {
      ...spot,
      name: cleanName,
      nameZh: cleanName,
      pierArchetypeClass: archClassName,
      pierArchetypeId: arch?.id || archClassName,
      x: Number(wx.toFixed(2)),
      y: Number(groundedY.toFixed(3)),
      z: Number(wz.toFixed(2)),
      yaw,
      waterSurfaceY: Number(
        (s.isOcean || isOceanPier ? SEA_LEVEL_Y : s.isWater ? s.waterY : Math.min(groundedY - 0.35, waterDatum)).toFixed(3)
      ),
      terrainSurfaceY: Number(s.height.toFixed(3)),
      deckWalkableY: Number((groundedY + 0.28).toFixed(3)),
      deckRadiusM: archClassName === 'OceanDeepwaterSchoonerPier' ? 6.2 : 3.6,
    };
  }

  _buildGroundedFishingPierCatalog() {
    return (FISHING_SPOTS || []).map((sp) => this.resolveGroundedFishingPierPlacement(sp)).filter(Boolean);
  }

  getGroundedFishingPierPlacements() {
    return this._groundedFishingPierSpots.map((p) => ({ ...p }));
  }

  _buildGroundedBlacksmithForgeCatalog() {
    const highTown = this._fixedMasterLocations.find((l) => l.id === 'anchor_high_town') || {
      x: 168,
      y: 7.0,
      z: -96,
    };
    return (getBlacksmithForgeWorldPlacements() || []).map((fp) => {
      const isRelHigh = fp.relativeToAnchor && fp.settlementId === 'anchor_high_town' && fp.anchorOffset;
      const wx = isRelHigh ? highTown.x + fp.anchorOffset.x : fp.worldPos.x;
      const wz = isRelHigh ? highTown.z + fp.anchorOffset.z : fp.worldPos.z;
      const wy = this._sampleRawTerrainElevation(wx, wz);
      const halfW = (fp.dimensionsMeters?.width || 11.4) * 0.5;
      const halfD = (fp.dimensionsMeters?.depth || 9.8) * 0.5;
      return {
        ...fp,
        nameZh: sanitizeSpacedMiddleDot(fp.nameZh),
        x: wx,
        y: Number(wy.toFixed(3)),
        z: wz,
        worldPos: { x: wx, y: Number(wy.toFixed(3)), z: wz },
        groundedExclusionAabb: {
          id: `dyn_forge_${fp.forgeId}`,
          minX: wx - halfW - 1.0,
          maxX: wx + halfW + 1.0,
          minZ: wz - halfD - 1.0,
          maxZ: wz + halfD + 1.6,
          pad: 0.85,
        },
      };
    });
  }

  getGroundedBlacksmithForgePlacements() {
    return this._groundedBlacksmithForges.map((f) => ({ ...f }));
  }

  _buildGroundedTradeWaystationCatalog() {
    return (getTradeWaystationWorldPlacements() || []).map((wp) => {
      const wx = Number(wp.worldPos?.x ?? wp.x ?? 0);
      const wz = Number(wp.worldPos?.z ?? wp.z ?? 0);
      const wy = this._sampleRawTerrainElevation(wx, wz);
      const ex = wp.exclusionAabb || {
        id: `dyn_waystation_${wp.placementId || wp.id}`,
        minX: wx - 7.8,
        maxX: wx + 7.8,
        minZ: wz - 6.8,
        maxZ: wz + 8.6,
        pad: 0.85,
      };
      return {
        ...wp,
        nameZh: sanitizeSpacedMiddleDot(wp.nameZh),
        x: wx,
        y: Number(wy.toFixed(3)),
        z: wz,
        worldPos: { x: wx, y: Number(wy.toFixed(3)), z: wz },
        groundedExclusionAabb: { ...ex, pad: ex.pad ?? 0.85 },
      };
    });
  }

  getGroundedTradeWaystationPlacements() {
    return this._groundedTradeWaystations.map((w) => ({ ...w }));
  }

  _resolveSafeDryOverworldSite(rawX, rawZ, options = {}) {
    const x0 = Number(rawX) || 0;
    const z0 = Number(rawZ) || 0;
    const minRoadDistM = Number(options.minRoadDistM ?? 0);
    const avoidSettlementBuildings = Boolean(options.avoidSettlementBuildings);
    const maxSearchRadiusM = Number(options.maxSearchRadiusM ?? 140);

    const isAcceptable = (cx, cz) => {
      const s = this.macroGraph.sampleMacro(cx, cz);
      if (!s || s.isOcean || s.isWater || s.isWaterfall) return null;
      const minDryH = s.macroZone === 'ocean_coast' ? SEA_LEVEL_Y + 0.68 : WATER_LEVEL_Y + 0.45;
      if (s.height < minDryH) return null;

      if (minRoadDistM > 0 && typeof this.macroGraph.queryRoadAt === 'function') {
        const rq = this.macroGraph.queryRoadAt(cx, cz);
        const roadD = Number(rq?.distance ?? rq?.dist ?? Infinity);
        const halfW = Number(rq?.halfWidth ?? 2.5);
        if (rq && roadD < halfW + minRoadDistM) return null;
      }

      if (avoidSettlementBuildings && this.kingdomDirector) {
        for (const sp of this.kingdomDirector.settlements) {
          const d = Math.hypot(cx - sp.worldPos.x, cz - sp.worldPos.z);
          if (d < (sp.footprintRadius || 42) + 8.0) return null;
        }
      }

      return { x: Number(cx.toFixed(2)), y: Number(s.height.toFixed(3)), z: Number(cz.toFixed(2)), sample: s };
    };

    const direct = isAcceptable(x0, z0);
    if (direct) return direct;

    for (let step = 1; step <= 72; step++) {
      const r = Math.min(maxSearchRadiusM, 5.0 + step * 3.2);
      const ang = step * 2.3999632;
      const cx = clamp(x0 + Math.cos(ang) * r, -1320, 1320);
      const cz = clamp(z0 + Math.sin(ang) * r, -1320, 1320);
      const hit = isAcceptable(cx, cz);
      if (hit) return hit;
    }

    const fallbackS = this.macroGraph.sampleMacro(x0, z0);
    const safeY = Math.max(SEA_LEVEL_Y + 0.75, Number(fallbackS?.height ?? 6.0));
    return { x: Number(x0.toFixed(2)), y: Number(safeY.toFixed(3)), z: Number(z0.toFixed(2)), sample: fallbackS };
  }

  _buildGroundedCausalRoadAndBorderProps() {
    const rawResult = buildCausalRoadAndBorderPropsForMacroWorld(this.macroGraph);
    const list = Array.isArray(rawResult) ? rawResult : rawResult?.placements || [];
    const grounded = [];

    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (!p || !p.typeId) continue;
      const dry = this._resolveSafeDryOverworldSite(p.x, p.z, {
        minRoadDistM: 0,
        avoidSettlementBuildings: false,
        maxSearchRadiusM: 28,
      });
      const cleanLabel = sanitizeSpacedMiddleDot(p.label || p.propClass || p.id);
      grounded.push({
        ...p,
        label: cleanLabel,
        nameZh: cleanLabel,
        x: dry.x,
        y: dry.y,
        z: dry.z,
        worldPos: { x: dry.x, y: dry.y, z: dry.z },
      });
    }

    grounded.stats = {
      ...(rawResult?.stats || {}),
      total: grounded.length,
    };
    return grounded;
  }

  getCausalRoadAndBorderProps() {
    return this._causalRoadAndBorderProps.map((p) => ({ ...p }));
  }

  _buildGroundedOutskirtsAndEnclaveProps() {
    const rawResult = buildOutskirtsAndEnclavePropsForMacroWorld(this.macroGraph, {
      minSpacingM: 7.2,
    });
    const list = Array.isArray(rawResult) ? rawResult : rawResult?.placements || [];
    const grounded = [];

    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      const propKey = p?.propType || p?.typeId || p?.propId;
      if (!p || !propKey) continue;
      const wy = this._sampleRawTerrainElevation(p.x, p.z);
      const safeY = Number.isFinite(wy) ? Number(wy.toFixed(3)) : Number(p.y || 6.0);
      const cleanLabel = sanitizeSpacedMiddleDot(p.label || p.propClass || propKey);
      grounded.push({
        ...p,
        propType: propKey,
        typeId: propKey,
        label: cleanLabel,
        nameZh: cleanLabel,
        x: Number(p.x),
        y: safeY,
        z: Number(p.z),
        worldPos: { x: Number(p.x), y: safeY, z: Number(p.z) },
      });
    }

    grounded.stats = {
      ...(rawResult?.stats || {}),
      total: grounded.length,
    };
    grounded.byCategory = rawResult?.byCategory || {};
    grounded.countsByPropType = rawResult?.countsByPropType || {};
    return grounded;
  }

  getOutskirtsAndEnclaveProps() {
    return (this._outskirtsAndEnclaveProps || []).map((p) => ({ ...p }));
  }

  getNeutralFactionEnclaves() {
    return this.neutralEnclaveDirector ? this.neutralEnclaveDirector.enclaves.slice() : [];
  }

  getCreatureHabitatDens() {
    return this.neutralEnclaveDirector ? this.neutralEnclaveDirector.creatureDens.slice() : [];
  }

  interactWithNeutralEnclave(enclaveId, action = 'inspect', partyState = {}) {
    if (
      this.neutralEnclaveDirector &&
      typeof this.neutralEnclaveDirector.interactWithNeutralEnclave === 'function'
    ) {
      return this.neutralEnclaveDirector.interactWithNeutralEnclave(enclaveId, action, partyState);
    }
    return { ok: false, reason: 'NEUTRAL_ENCLAVE_DIRECTOR_DISABLED' };
  }

  _buildCausalLabyrinthSurfaceEntrancesCatalog() {
    const rawList =
      this.macroGraph && typeof this.macroGraph.getLabyrinthSurfaceEntrances === 'function'
        ? this.macroGraph.getLabyrinthSurfaceEntrances()
        : Array.isArray(LABYRINTH_SURFACE_ENTRANCES)
          ? LABYRINTH_SURFACE_ENTRANCES
          : [];

    return rawList.map((ent, idx) => {
      const ex = Number(ent.x ?? 0);
      const ez = Number(ent.z ?? 0);
      const sampledY = this._sampleRawTerrainElevation(ex, ez);
      const rimY = Number.isFinite(Number(ent.rimY))
        ? Number(ent.rimY)
        : Number.isFinite(sampledY)
          ? Number(sampledY.toFixed(2))
          : 6.0;
      const sunkenFloorY = Number.isFinite(Number(ent.sunkenFloorY))
        ? Number(ent.sunkenFloorY)
        : Number((rimY - 3.0).toFixed(2));
      const targetStratumFloor = clamp(Number(ent.targetStratumFloor ?? ((idx % 6) + 1)), 1, 6);
      const stratumProf = resolveDungeonMeshiStratumProfile(targetStratumFloor);
      const monumentArchetypeId =
        CAUSAL_ENTRANCE_TO_MONUMENT_ARCHETYPE[ent.archetypeType] || 'ancient_imperial_ruined_spire_gate';
      const cleanName = sanitizeSpacedMiddleDot(ent.nameZh || ent.id || `迷宫地表入口_${idx + 1}`);
      return {
        ...ent,
        id: ent.id || `labyrinth_entrance_${idx + 1}`,
        index: Number(ent.index ?? idx),
        nameZh: cleanName,
        name: cleanName,
        x: Number(ex.toFixed(2)),
        y: Number(sunkenFloorY.toFixed(2)),
        z: Number(ez.toFixed(2)),
        rimY: Number(rimY.toFixed(2)),
        sunkenFloorY: Number(sunkenFloorY.toFixed(2)),
        targetStratumFloor,
        targetStratumId: ent.targetStratumId || stratumProf.id,
        targetStratumNameZh: sanitizeSpacedMiddleDot(ent.targetStratumNameZh || stratumProf.nameZh),
        entranceArchetypeId: monumentArchetypeId,
        worldPos: {
          x: Number(ex.toFixed(2)),
          y: Number(sunkenFloorY.toFixed(2)),
          z: Number(ez.toFixed(2)),
        },
      };
    });
  }

  getLabyrinthSurfaceEntrances() {
    const list = Array.isArray(this._labyrinthSurfaceEntrances)
      ? this._labyrinthSurfaceEntrances
      : this._buildCausalLabyrinthSurfaceEntrancesCatalog();
    const refX = Number(this._playerPos?.x ?? this._focusX ?? 0);
    const refZ = Number(this._playerPos?.z ?? this._focusZ ?? 0);
    return list.map((ent) => {
      const nav = computeBearingDegAndCompassZh(refX, refZ, ent.x, ent.z);
      return {
        ...ent,
        worldPos: { ...ent.worldPos },
        distanceFromPlayerM: nav.distanceM,
        bearingDegFromPlayer: nav.bearingDeg,
        compassZhFromPlayer: nav.compassZh,
      };
    });
  }

  findNearestLabyrinthSurfaceEntrance(posOrX = null, maybeZ = null, maxRadiusM = Infinity) {
    let qx = this._focusX;
    let qz = this._focusZ;
    if (posOrX && typeof posOrX === 'object') {
      qx = Number(posOrX.x ?? this._focusX);
      qz = Number(posOrX.z ?? this._focusZ);
      if (typeof maybeZ === 'number') maxRadiusM = maybeZ;
    } else if (typeof posOrX === 'number' && typeof maybeZ === 'number') {
      qx = posOrX;
      qz = maybeZ;
    }
    const list = this.getLabyrinthSurfaceEntrances();
    let best = null;
    let bestDist = Number.isFinite(Number(maxRadiusM)) ? Number(maxRadiusM) : Infinity;
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      const d = Math.hypot(qx - e.x, qz - e.z);
      if (d <= bestDist) {
        bestDist = d;
        best = {
          ...e,
          distanceM: Number(d.toFixed(2)),
        };
      }
    }
    if (!best && typeof queryNearestLabyrinthEntrance === 'function') {
      const fallback = queryNearestLabyrinthEntrance(qx, qz, {
        macroGraph: this.macroGraph,
        maxDistanceM: maxRadiusM,
      });
      if (fallback) return fallback;
    }
    return best;
  }

  _buildGroundedLabyrinthEntrancesCatalog() {
    const extraDomainEntrances = [
      {
        id: 'gate_volcano_dragon_maw_abyss',
        entranceArchetypeId: 'volcanic_obsidian_dragon_maw_gate',
        hostileFactionId: 'cinder_crown_cult',
        nameZh: '东北活火山黑曜龙颚深渊迷宫巨门',
        nameEn: 'Active Volcano Obsidian Dragon-Maw Labyrinth Gate',
        regionId: 'domain_cinder_abyss_cult',
        worldPos: { x: 818.0, y: 28.0, z: -552.0 },
        yaw: -0.65,
        sizeTier: 'large',
        difficultyRank: 'S',
        totalFloors: 6,
        targetStratumFloor: 6,
      },
      {
        id: 'gate_southcoast_corsair_skull_grotto',
        entranceArchetypeId: 'coastal_sea_cave_corsair_skull_gate',
        hostileFactionId: 'blacksail_corsair_syndicate',
        nameZh: '南部海湾骷髅岩窟铁闸迷宫巨门',
        nameEn: 'Southern Cove Corsair Skull Portcullis Labyrinth Gate',
        regionId: 'domain_blacksail_pirate_fleet',
        worldPos: { x: -272.0, y: 6.5, z: 762.0 },
        yaw: 0.12,
        sizeTier: 'medium',
        difficultyRank: 'A',
        totalFloors: 6,
        targetStratumFloor: 3,
      },
      {
        id: 'gate_blackmire_gargoyle_bell_crypt',
        entranceArchetypeId: 'sunken_bell_mausoleum_crypt_stair',
        hostileFactionId: 'sunken_bell_scourge',
        nameZh: '西南黑沼石像鬼沉钟墓道迷宫巨门',
        nameEn: 'Blackmire Gargoyle Sunken-Bell Crypt Stair Gate',
        regionId: 'domain_sunken_bell_scourge',
        worldPos: { x: -116.0, y: 9.5, z: 446.0 },
        yaw: -0.42,
        sizeTier: 'medium',
        difficultyRank: 'A',
        totalFloors: 6,
        targetStratumFloor: 2,
      },
      {
        id: 'gate_westrift_orcish_iron_pithead',
        entranceArchetypeId: 'orcish_ironclad_mine_pithead_gate',
        hostileFactionId: 'redfang_orc_horde',
        nameZh: '西境裂谷兽人黑铁矿井迷宫巨门',
        nameEn: 'Western Rift Orcish Ironclad Mine Pithead Gate',
        regionId: 'domain_redfang_orc_legion',
        worldPos: { x: -812.0, y: 31.0, z: 214.0 },
        yaw: 1.18,
        sizeTier: 'medium',
        difficultyRank: 'A',
        totalFloors: 6,
        targetStratumFloor: 4,
      },
      {
        id: 'gate_northpeak_glacial_runic_portal',
        entranceArchetypeId: 'glacial_runic_monolith_portal',
        hostileFactionId: 'frostbone_giant_clan',
        nameZh: '北境极寒雪峰符文冰石迷宫巨门',
        nameEn: 'Northern Snowpeak Glacial Runic Monolith Portal',
        regionId: 'domain_frostbone_troll_clan',
        worldPos: { x: -618.0, y: 38.0, z: -846.0 },
        yaw: 0.32,
        sizeTier: 'large',
        difficultyRank: 'S',
        totalFloors: 6,
        targetStratumFloor: 5,
      },
    ];

    const combinedRaw = [...(WORLD_LABYRINTH_ENTRANCES || []), ...extraDomainEntrances];
    const causalSunken = Array.isArray(this._labyrinthSurfaceEntrances)
      ? this._labyrinthSurfaceEntrances
      : this._buildCausalLabyrinthSurfaceEntrancesCatalog();

    for (let i = 0; i < causalSunken.length; i++) {
      const ce = causalSunken[i];
      const nearExisting = combinedRaw.some(
        (existing) => Math.hypot((existing.worldPos?.x ?? 0) - ce.x, (existing.worldPos?.z ?? 0) - ce.z) <= 28.0
      );
      if (!nearExisting) {
        combinedRaw.push({
          id: ce.id,
          entranceArchetypeId: ce.entranceArchetypeId,
          nameZh: ce.nameZh,
          nameEn: ce.nameEn || ce.id,
          regionId: ce.NearestAnchorId || 'causal_sunken_labyrinth_collar',
          worldPos: { x: ce.x, y: ce.sunkenFloorY, z: ce.z },
          isCausalSunkenCollar: true,
          sunkenFloorY: ce.sunkenFloorY,
          rimY: ce.rimY,
          yaw: Number((((i * 1.17) % (Math.PI * 2)) - Math.PI).toFixed(3)),
          sizeTier: ce.targetStratumFloor >= 5 ? 'large' : 'medium',
          difficultyRank: ce.targetStratumFloor >= 5 ? 'S' : ce.targetStratumFloor >= 3 ? 'A' : 'B',
          totalFloors: 6,
          targetStratumFloor: ce.targetStratumFloor,
          targetStratumId: ce.targetStratumId,
          targetStratumNameZh: ce.targetStratumNameZh,
          sagaThreadId: ce.sagaThreadId || null,
        });
      }
    }

    return combinedRaw.map((spec, idx) => {
      const pos = spec.isCausalSunkenCollar
        ? { x: spec.worldPos.x, y: spec.sunkenFloorY ?? spec.worldPos.y, z: spec.worldPos.z }
        : this._resolveSafeDryOverworldSite(spec.worldPos.x, spec.worldPos.z, {
            minRoadDistM: spec.isStarterSpawnGate ? 0 : 3.2,
            avoidSettlementBuildings: false,
            maxSearchRadiusM: 64,
          });
      const arch = resolveOverworldEntranceArchetype(spec);
      const cleanName = sanitizeSpacedMiddleDot(spec.nameZh || spec.id);
      const targetStratumFloor = clamp(Number(spec.targetStratumFloor ?? ((idx % 6) + 1)), 1, 6);
      const stratumProf = resolveDungeonMeshiStratumProfile(targetStratumFloor);
      return {
        ...spec,
        nameZh: cleanName,
        name: cleanName,
        targetStratumFloor,
        targetStratumId: spec.targetStratumId || stratumProf.id,
        targetStratumNameZh: sanitizeSpacedMiddleDot(spec.targetStratumNameZh || stratumProf.nameZh),
        resolvedArchetypeId: arch?.id || spec.entranceArchetypeId,
        resolvedArchetypeClassName: arch?.constructor?.name || 'AncientImperialRuinedSpireGate',
        x: pos.x,
        y: pos.y,
        z: pos.z,
        worldPos: { x: pos.x, y: pos.y, z: pos.z },
      };
    });
  }

  getGroundedLabyrinthEntrancePlacements() {
    return this._groundedLabyrinthEntrances.map((g) => ({
      ...g,
      worldPos: { ...g.worldPos },
    }));
  }

  /* ==========================================================================
   * V18 Subterranean F1~F6 Dungeon Meshi 3D Terrain-House Ecological Director
   * ======================================================================== */

  isInsideSubterraneanLabyrinth() {
    return Boolean(this.labyrinthInstanceController?.isInsideLabyrinth?.() && this._activeSubterraneanState);
  }

  _clearSubterraneanEcologyOverlay() {
    if (this._subterraneanSporeMotesMesh) {
      if (this._subterraneanSporeMotesMesh.parent) {
        this._subterraneanSporeMotesMesh.parent.remove(this._subterraneanSporeMotesMesh);
      }
      this._subterraneanSporeMotesMesh.geometry?.dispose?.();
      this._subterraneanSporeMotesMesh.material?.dispose?.();
      this._subterraneanSporeMotesMesh = null;
    }
    this._subterraneanSporeMoteSeeds = [];

    if (this.subterraneanEcologyOverlayGroup) {
      for (let i = this.subterraneanEcologyOverlayGroup.children.length - 1; i >= 0; i--) {
        const child = this.subterraneanEcologyOverlayGroup.children[i];
        this.subterraneanEcologyOverlayGroup.remove(child);
        // Note: buildProceduralTreeMesh3D caches shared prototype geometries; do not dispose shared tree buffers!
        if (!child.userData?.usesCachedTreePrototype) {
          disposeGroupGeometries(child);
        }
      }
    }
  }

  _ensureSignatureSubterraneanHousesOnActiveFloor(stratumIdx) {
    const ctrl = this.labyrinthInstanceController;
    const fd = ctrl?.activeFloorData;
    if (!fd) return [];

    if (!Array.isArray(fd.subterraneanHouses)) {
      fd.subterraneanHouses = [];
    }
    const cfg = V18_SUBTERRANEAN_STRATUM_ECOLOGY_CONFIG[stratumIdx] || V18_SUBTERRANEAN_STRATUM_ECOLOGY_CONFIG[1];
    const sampler =
      typeof fd.terrainHeightSampler === 'function'
        ? fd.terrainHeightSampler
        : () => fd.worldOrigin?.y ?? -65;

    const existingArchetypes = new Set(fd.subterraneanHouses.map((h) => h.archetypeId));
    const missingIds = cfg.signatureHouses.filter((archId) => !existingArchetypes.has(archId));
    if (missingIds.length === 0) {
      return fd.subterraneanHouses;
    }

    const origin = fd.worldOrigin || { x: ctrl.instanceOffset.x, y: -65, z: ctrl.instanceOffset.z };
    const bounds = fd.terrainReliefBounds || {
      minX: origin.x - 95,
      maxX: origin.x + 95,
      minZ: origin.z - 95,
      maxZ: origin.z + 95,
    };

    const overlapsRoomOrHouse = (minX, maxX, minZ, maxZ) => {
      for (const r of fd.rooms || []) {
        if (maxX + 2.8 >= r.minX && minX - 2.8 <= r.maxX && maxZ + 2.8 >= r.minZ && minZ - 2.8 <= r.maxZ) {
          return true;
        }
      }
      for (const h of fd.subterraneanHouses) {
        if (
          maxX + 3.0 >= h.aabb.minX &&
          minX - 3.0 <= h.aabb.maxX &&
          maxZ + 3.0 >= h.aabb.minZ &&
          minZ - 3.0 <= h.aabb.maxZ
        ) {
          return true;
        }
      }
      return false;
    };

    for (let m = 0; m < missingIds.length; m++) {
      const archId = missingIds[m];
      const spec = DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES[archId];
      if (!spec) continue;

      const halfW = spec.widthM * 0.5;
      const halfD = spec.depthM * 0.5;
      let chosenX = origin.x + 28 + m * 16;
      let chosenZ = origin.z + 28 + m * 14;

      let placed = false;
      for (let ring = 0; ring < 14 && !placed; ring++) {
        const rad = 22.0 + ring * 6.5;
        for (let s = 0; s < 16; s++) {
          const ang = ((s + m * 5) / 16) * Math.PI * 2;
          const wx = Math.round((origin.x + Math.cos(ang) * rad) * 4) * 0.25;
          const wz = Math.round((origin.z + Math.sin(ang) * rad) * 4) * 0.25;
          if (
            wx - halfW < bounds.minX + 4 ||
            wx + halfW > bounds.maxX - 4 ||
            wz - halfD < bounds.minZ + 4 ||
            wz + halfD > bounds.maxZ - 4
          ) {
            continue;
          }
          if (!overlapsRoomOrHouse(wx - halfW, wx + halfW, wz - halfD, wz + halfD)) {
            chosenX = wx;
            chosenZ = wz;
            placed = true;
            break;
          }
        }
      }

      const groundY = sampler(chosenX, chosenZ);
      const yaw = ((stratumIdx + m) % 4) * (Math.PI * 0.5);
      const houseId = `sub_house_f${fd.floorNumber}_sig_${m + 1}_${spec.id}`;
      const mesh = buildSubterraneanHouse3D(spec.id, {
        x: chosenX,
        y: groundY,
        z: chosenZ,
        yaw,
        materials: ctrl.materials,
      });
      mesh.name = houseId;
      if (fd.subterraneanVillageGroup) {
        fd.subterraneanVillageGroup.add(mesh);
      } else {
        fd.floorGroup.add(mesh);
      }

      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const potOff = spec.campPotLocalOffset || { x: 0, y: 0.4, z: 3.2 };
      const doorOff = spec.doorThresholdLocalOffset || { x: 0, y: 0, z: 3.6 };
      const potX = Number((chosenX + potOff.x * cosY + potOff.z * sinY).toFixed(2));
      const potZ = Number((chosenZ - potOff.x * sinY + potOff.z * cosY).toFixed(2));
      const potY = Number((groundY + (potOff.y || 0.4)).toFixed(2));
      const doorX = Number((chosenX + doorOff.x * cosY + doorOff.z * sinY).toFixed(2));
      const doorZ = Number((chosenZ - doorOff.x * sinY + doorOff.z * cosY).toFixed(2));
      const doorY = Number(sampler(doorX, doorZ).toFixed(2));

      const aabb = {
        minX: Number((chosenX - halfW).toFixed(2)),
        maxX: Number((chosenX + halfW).toFixed(2)),
        minY: Number((groundY - (spec.plinthDepthM || 1.2)).toFixed(2)),
        maxY: Number((groundY + spec.heightM).toFixed(2)),
        minZ: Number((chosenZ - halfD).toFixed(2)),
        maxZ: Number((chosenZ + halfD).toFixed(2)),
      };

      fd.walkableSlabs.push({
        kind: 'subterranean_house_courtyard',
        houseId,
        blocksHostiles: Boolean(spec.isGourmetSafeHouse),
        minX: aabb.minX - 2.6,
        maxX: aabb.maxX + 2.6,
        minZ: aabb.minZ - 2.6,
        maxZ: aabb.maxZ + 2.6,
        y: groundY,
      });

      const baseV = spec.cameraLocalVantage || { x: 5.5, y: 4.8, z: 7.5, lookY: 2.0, fov: 46 };
      const camX = Number((chosenX + baseV.x * cosY + baseV.z * sinY).toFixed(2));
      const camZ = Number((chosenZ - baseV.x * sinY + baseV.z * cosY).toFixed(2));
      const camY = Number(Math.max(groundY + (baseV.y || 4.8), sampler(camX, camZ) + 2.8).toFixed(2));
      const journalEntry =
        SUBTERRANEAN_HOUSE_LORE_JOURNALS[spec.journalId] ||
        SUBTERRANEAN_HOUSE_LORE_JOURNALS.journal_monster_gourmet_field_notes;

      fd.subterraneanHouses.push({
        id: houseId,
        archetypeId: spec.id,
        nameZh: sanitizeSpacedMiddleDot(spec.nameZh),
        nameEn: spec.nameEn,
        category: spec.category,
        floorNumber: fd.floorNumber,
        stratumId: fd.stratumProfile?.id || cfg.stratumId,
        worldPos: { x: Number(chosenX.toFixed(2)), y: Number(groundY.toFixed(2)), z: Number(chosenZ.toFixed(2)) },
        yaw: Number(yaw.toFixed(4)),
        footprintM: {
          widthM: spec.widthM,
          depthM: spec.depthM,
          heightM: spec.heightM,
          plinthDepthM: spec.plinthDepthM,
        },
        aabb,
        doorThresholdPos: { x: doorX, y: doorY, z: doorZ },
        journalId: journalEntry?.id || null,
        journalEntry,
        hasCookingPot: true,
        campPotAnchor: {
          x: potX,
          y: potY,
          z: potZ,
          interactPos: { x: doorX, y: doorY, z: doorZ },
          kind: spec.hasOutdoorCampPot ? 'outdoor_brick_bonfire_cauldron' : 'interior_hearth_iron_pot',
          isGourmetCampPot: Boolean(spec.isGourmetSafeHouse || spec.hasOutdoorCampPot),
          recipeNameZh:
            spec.id === 'monster_gourmet_safe_camp_lodge'
              ? '深井什锦亚龙熏肉大铁锅浓汤'
              : '地下村落暖胃菌菇炖锅',
        },
        cameraVantage: {
          position: { x: camX, y: camY, z: camZ },
          lookAt: {
            x: Number(chosenX.toFixed(2)),
            y: Number((groundY + (baseV.lookY || 2.0)).toFixed(2)),
            z: Number(chosenZ.toFixed(2)),
          },
          fov: baseV.fov || 46,
          labelZh: sanitizeSpacedMiddleDot(
            `F${fd.floorNumber} ${fd.stratumProfile?.nameZh || ''} - ${spec.nameZh}`
          ),
        },
        signatureFeaturesZh: spec.signatureFeaturesZh,
        mesh,
      });
    }

    return fd.subterraneanHouses;
  }

  _populateSubterraneanStratumEcology(stratumIdx, floorNumber) {
    const ctrl = this.labyrinthInstanceController;
    const fd = ctrl?.activeFloorData;
    if (!fd) {
      return { floraPlacements: [], residentNamedNpcs: [], ecologicalMonsters: [], safeHousePotAnchor: null };
    }

    const cfg = V18_SUBTERRANEAN_STRATUM_ECOLOGY_CONFIG[stratumIdx] || V18_SUBTERRANEAN_STRATUM_ECOLOGY_CONFIG[1];
    const houses = this._ensureSignatureSubterraneanHousesOnActiveFloor(stratumIdx);
    const sampler =
      typeof fd.terrainHeightSampler === 'function'
        ? fd.terrainHeightSampler
        : (wx, wz) => ctrl.getWalkableY(wx, wz, fd.worldOrigin?.y ?? -65);
    const origin = fd.worldOrigin || { x: ctrl.instanceOffset.x, y: -65, z: ctrl.instanceOffset.z };
    const bounds = fd.terrainReliefBounds || {
      minX: origin.x - 88,
      maxX: origin.x + 88,
      minZ: origin.z - 88,
      maxZ: origin.z + 88,
    };

    const isDryTerraceClear = (wx, wz, pad = 2.6) => {
      if (wx < bounds.minX + 4 || wx > bounds.maxX - 4 || wz < bounds.minZ + 4 || wz > bounds.maxZ - 4) {
        return false;
      }
      for (const r of fd.rooms || []) {
        if (wx >= r.minX - pad && wx <= r.maxX + pad && wz >= r.minZ - pad && wz <= r.maxZ + pad) {
          return false;
        }
      }
      for (const h of houses) {
        if (
          wx >= h.aabb.minX - pad &&
          wx <= h.aabb.maxX + pad &&
          wz >= h.aabb.minZ - pad &&
          wz <= h.aabb.maxZ + pad
        ) {
          return false;
        }
      }
      return true;
    };

    // 1. Scatter R3-09 Subterranean Botanical Flora (giant azure mushrooms, Golden Country sun-apple trees, cave ferns, crystal willows)
    const floraGroup = new THREE.Group();
    floraGroup.name = `SubterraneanBotanicalFlora_F${floorNumber}`;
    floraGroup.userData.usesCachedTreePrototype = true;
    const floraPlacements = [];
    const targetFloraCount = 14;

    for (let i = 0; i < targetFloraCount; i++) {
      const speciesId = cfg.floraSpecies[i % cfg.floraSpecies.length];
      const anchorHouse = houses[i % Math.max(1, houses.length)];
      const centerRefX = anchorHouse ? anchorHouse.worldPos.x : origin.x;
      const centerRefZ = anchorHouse ? anchorHouse.worldPos.z : origin.z;

      let chosen = null;
      for (let attempt = 0; attempt < 12; attempt++) {
        const ang = ((i * 2.39996 + attempt * 0.78) % (Math.PI * 2));
        const rad = 8.5 + (i % 5) * 4.2 + attempt * 2.4;
        const tx = Number((centerRefX + Math.cos(ang) * rad).toFixed(2));
        const tz = Number((centerRefZ + Math.sin(ang) * rad).toFixed(2));
        if (isDryTerraceClear(tx, tz, 2.4)) {
          const tooClose = floraPlacements.some((fp) => Math.hypot(fp.worldPos.x - tx, fp.worldPos.z - tz) < 4.2);
          if (!tooClose) {
            chosen = { x: tx, y: Number(sampler(tx, tz).toFixed(2)), z: tz };
            break;
          }
        }
      }
      if (!chosen) continue;

      const treeSeed = hashSeedInt(`${this.seed}::sub_flora::F${floorNumber}::${speciesId}::${i}`);
      const treeMesh = buildProceduralTreeMesh3D(speciesId, treeSeed, {
        position: chosen,
        materials: this.sharedMaterials,
        maxCachedVariantsPerSpecies: 3,
      });
      treeMesh.rotation.y = ((treeSeed % 628) / 100);
      treeMesh.userData.usesCachedTreePrototype = true;
      floraGroup.add(treeMesh);

      floraPlacements.push({
        id: `sub_flora_f${floorNumber}_${i + 1}_${speciesId}`,
        speciesId,
        speciesNameZh: sanitizeSpacedMiddleDot(treeMesh.userData?.speciesName || speciesId),
        heightM: Number((treeMesh.userData?.measuredHeightM || 4.5).toFixed(2)),
        worldPos: { ...chosen },
      });
    }
    this.subterraneanEcologyOverlayGroup.add(floraGroup);

    // 2. Spawn R2-06 Named Gourmet Cast & Rival Adventurer Parties around Safe-House Campfire Cauldron
    const primarySafeHouse =
      houses.find((h) => h.archetypeId === 'monster_gourmet_safe_camp_lodge') ||
      houses.find((h) => h.campPotAnchor?.isGourmetCampPot) ||
      houses[0] ||
      null;

    const potAnchor = primarySafeHouse?.campPotAnchor
      ? { ...primarySafeHouse.campPotAnchor, houseId: primarySafeHouse.id, houseNameZh: primarySafeHouse.nameZh }
      : {
          x: Number((fd.entranceSpawnPos?.x ?? origin.x).toFixed(2)),
          y: Number((fd.entranceSpawnPos?.y ?? origin.y).toFixed(2)),
          z: Number(((fd.entranceSpawnPos?.z ?? origin.z) + 3.2).toFixed(2)),
          houseId: 'entrance_camp_pot',
          houseNameZh: '迷宫前哨野炊铁锅',
          recipeNameZh: '深井什锦亚龙熏肉大铁锅浓汤',
        };

    let castSpawn = null;
    try {
      castSpawn = spawnDungeonSafeHouseCastAndParties3D(
        stratumIdx,
        { x: potAnchor.x, y: potAnchor.y, z: potAnchor.z },
        {
          hourOfDay: this._hourOfDay,
          weatherId: this._weatherState,
          sculptor: this.heroicSculptor,
        }
      );
    } catch (_castErr) {
      castSpawn = null;
    }

    const residentNamedNpcs = [];
    const spawnedNpcIds = new Set();

    if (castSpawn?.group) {
      for (const desc of castSpawn.actorDescriptors || []) {
        const mg = desc.meshGroup;
        if (mg && mg.position) {
          const gy = ctrl.getWalkableY(mg.position.x, mg.position.z, potAnchor.y);
          mg.position.y = Number.isFinite(gy) ? gy : potAnchor.y;
        }
        spawnedNpcIds.add(desc.id);
        residentNamedNpcs.push({
          id: desc.id,
          nameZh: sanitizeSpacedMiddleDot(desc.nameZh || desc.id),
          kind: desc.kind || 'recurring_npc',
          partyId: desc.partyId || null,
          activityZh: sanitizeSpacedMiddleDot(
            desc.state?.activityLabelZh || desc.state?.dialogueLineZh || '围坐篝火大铁锅旁烹调魔物料理'
          ),
          worldPos: {
            x: Number((mg?.position?.x ?? potAnchor.x).toFixed(2)),
            y: Number((mg?.position?.y ?? potAnchor.y).toFixed(2)),
            z: Number((mg?.position?.z ?? potAnchor.z).toFixed(2)),
          },
          meshGroup: mg || null,
        });
      }
      this.subterraneanEcologyOverlayGroup.add(castSpawn.group);
    }

    // Guarantee at least 3 named recurring gourmet expedition NPCs around the safe-house cauldron regardless of hour
    const fallbackCastGroup = new THREE.Group();
    fallbackCastGroup.name = `SubterraneanGuaranteedGourmetCast_F${floorNumber}`;
    for (let cIdx = 0; cIdx < ISEKAI_RECURRING_CAST_NPCS.length && residentNamedNpcs.length < 4; cIdx++) {
      const npcDef = ISEKAI_RECURRING_CAST_NPCS[(cIdx + stratumIdx - 1) % ISEKAI_RECURRING_CAST_NPCS.length];
      if (!npcDef || spawnedNpcIds.has(npcDef.id)) continue;
      spawnedNpcIds.add(npcDef.id);

      const ringAngle = (residentNamedNpcs.length / 4) * Math.PI * 2 + 0.45;
      const ringDist = 2.35 + (residentNamedNpcs.length % 2) * 0.55;
      const nx = Number((potAnchor.x + Math.cos(ringAngle) * ringDist).toFixed(2));
      const nz = Number((potAnchor.z + Math.sin(ringAngle) * ringDist).toFixed(2));
      const ny = Number(ctrl.getWalkableY(nx, nz, potAnchor.y).toFixed(2));
      const facePotYaw = Number(Math.atan2(potAnchor.x - nx, potAnchor.z - nz).toFixed(4));

      const actorMesh = instantiateCorrelatedActor3D(
        {
          ...npcDef,
          appearanceSpec: npcDef.appearanceSpec ? { ...npcDef.appearanceSpec } : undefined,
          worldPos: { x: nx, y: ny, z: nz },
          position: { x: nx, y: ny, z: nz },
          yaw: facePotYaw,
        },
        this.heroicSculptor
      );
      actorMesh.position.set(nx, ny, nz);
      actorMesh.rotation.y = facePotYaw;
      fallbackCastGroup.add(actorMesh);

      residentNamedNpcs.push({
        id: npcDef.id,
        nameZh: sanitizeSpacedMiddleDot(npcDef.nameZh || npcDef.name || npcDef.id),
        kind: 'recurring_npc',
        partyId: npcDef.partyId || null,
        activityZh: sanitizeSpacedMiddleDot(
          `驻留 F${floorNumber} 安全屋铁锅旁品鉴「${potAnchor.recipeNameZh || '魔物浓汤'}」`
        ),
        worldPos: { x: nx, y: ny, z: nz },
        meshGroup: actorMesh,
      });
    }
    if (fallbackCastGroup.children.length > 0) {
      this.subterraneanEcologyOverlayGroup.add(fallbackCastGroup);
    }

    // 3. Scatter Dungeon Meshi Ecological Monsters across subterranean meadows & outer corridors (outside safe-house sanctuary!)
    const monstersGroup = new THREE.Group();
    monstersGroup.name = `SubterraneanEcologicalMonsters_F${floorNumber}`;
    const ecologicalMonsters = [];
    const targetMonsterCount = 8;

    for (let m = 0; m < targetMonsterCount; m++) {
      const monSpec = cfg.ecologicalMonsters[m % cfg.ecologicalMonsters.length];
      let chosenPos = null;
      for (let attempt = 0; attempt < 16; attempt++) {
        const ang = ((m * 1.92 + attempt * 0.61) % (Math.PI * 2));
        const rad = 24.0 + (m % 4) * 9.5 + attempt * 3.2;
        const mx = Number((origin.x + Math.cos(ang) * rad).toFixed(2));
        const mz = Number((origin.z + Math.sin(ang) * rad).toFixed(2));
        if (Math.hypot(mx - potAnchor.x, mz - potAnchor.z) < 15.0) continue;
        if (!isDryTerraceClear(mx, mz, 2.0)) continue;
        if (!ctrl.isHostileAllowedAt(mx, mz) && !isDryTerraceClear(mx, mz, 3.5)) continue;
        chosenPos = {
          x: mx,
          y: Number(sampler(mx, mz).toFixed(2)),
          z: mz,
        };
        break;
      }
      if (!chosenPos) continue;

      const monSeed = hashSeedInt(`${this.seed}::sub_monster::F${floorNumber}::${monSpec.id}::${m}`);
      const monMesh = this.buildActor3D(monSpec.id, {
        forceCreatureSculpt: true,
        variantSeed: monSeed,
        seed: monSeed,
      });
      const yaw = Number((((monSeed % 628) / 100) - Math.PI).toFixed(3));
      monMesh.position.set(chosenPos.x, chosenPos.y, chosenPos.z);
      monMesh.rotation.y = yaw;
      monMesh.userData.ecologicalMonsterId = `sub_mon_f${floorNumber}_${m + 1}_${monSpec.id}`;
      monMesh.userData.creatureId = monSpec.id;
      monstersGroup.add(monMesh);

      ecologicalMonsters.push({
        id: `sub_mon_f${floorNumber}_${m + 1}_${monSpec.id}`,
        creatureId: monSpec.id,
        nameZh: sanitizeSpacedMiddleDot(monSpec.nameZh),
        stratumFloor: floorNumber,
        stratumId: cfg.stratumId,
        worldPos: { ...chosenPos },
        yaw,
        meshGroup: monMesh,
      });
    }
    this.subterraneanEcologyOverlayGroup.add(monstersGroup);

    // 4. Lightweight Subterranean Skylight Dust-Mote & Bioluminescent Spore Ambient Curtain (48 instanced motes)
    const moteCount = 48;
    const moteGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
    const moteMat = new THREE.MeshBasicMaterial({
      color: cfg.shaderProfile.moteColorHex || 0x38bdf8,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const motesMesh = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    motesMesh.name = `SubterraneanSkylightSporeMotes_F${floorNumber}`;
    motesMesh.frustumCulled = false;
    const dummy = new THREE.Object3D();
    const moteSeeds = [];
    for (let k = 0; k < moteCount; k++) {
      const seedA = hashSeedInt(`mote_${floorNumber}_${k}`);
      const ox = (((seedA % 1000) / 1000) - 0.5) * 34.0;
      const oy = 0.8 + (((seedA >> 4) % 1000) / 1000) * 9.5;
      const oz = ((((seedA >> 8) % 1000) / 1000) - 0.5) * 34.0;
      const phase = ((seedA % 628) / 100);
      moteSeeds.push({ ox, oy, oz, phase });
      dummy.position.set(potAnchor.x + ox, potAnchor.y + oy, potAnchor.z + oz);
      dummy.updateMatrix();
      motesMesh.setMatrixAt(k, dummy.matrix);
    }
    motesMesh.instanceMatrix.needsUpdate = true;
    this.subterraneanEcologyOverlayGroup.add(motesMesh);
    this._subterraneanSporeMotesMesh = motesMesh;
    this._subterraneanSporeMoteSeeds = moteSeeds;

    return {
      floraPlacements,
      residentNamedNpcs,
      ecologicalMonsters,
      safeHousePotAnchor: potAnchor,
    };
  }

  /**
   * Seamlessly transitions from any of the 12 surface sunken labyrinth gates into Subterranean
   * Stratum F1~F6, mounting 3D undulating terrain (7.0m~7.5m relief), 10-class subterranean houses,
   * R3-09 fantasy flora, R2-06 safe-house named cast NPCs, and Dungeon Meshi ecological monsters.
   */
  enterSubterraneanLabyrinthStratum(floorIndex = 1, options = {}) {
    const requestedFloor = Math.max(1, Math.round(Number(floorIndex) || 1));
    const stratumIdx = ((requestedFloor - 1) % 6) + 1;
    const stratumProfile = resolveDungeonMeshiStratumProfile(stratumIdx);
    const ctrl = this.labyrinthInstanceController;
    if (!ctrl) {
      return { ok: false, reason: 'LABYRINTH_CONTROLLER_UNAVAILABLE' };
    }

    if (!this.isInsideSubterraneanLabyrinth()) {
      this._savedSurfaceStateBeforeLabyrinth = {
        focusX: this._focusX,
        focusZ: this._focusZ,
        playerPos: {
          x: Number(this._playerPos?.x ?? this._focusX),
          y: Number(this._playerPos?.y ?? 6.0),
          z: Number(this._playerPos?.z ?? this._focusZ),
        },
        weatherState: this._weatherState,
      };
    }

    this._clearSubterraneanEcologyOverlay();

    // Match causal surface entrance leading to this stratum (or specified entranceId)
    const surfaceEntrances = this.getLabyrinthSurfaceEntrances();
    const matchedEntrance =
      (options.entranceId &&
        (surfaceEntrances.find((e) => e.id === options.entranceId) ||
          this._groundedLabyrinthEntrances.find((e) => e.id === options.entranceId))) ||
      surfaceEntrances.find((e) => e.targetStratumFloor === stratumIdx) ||
      surfaceEntrances[0] ||
      this._groundedLabyrinthEntrances[0];

    const partyUnits = Array.isArray(options.partyUnits) ? options.partyUnits : [];
    const totalFloors = Math.max(6, requestedFloor, Number(options.totalFloors) || 6);
    const returnSurfacePos = this._savedSurfaceStateBeforeLabyrinth?.playerPos || {
      x: Number(matchedEntrance?.x ?? 0),
      y: Number(matchedEntrance?.rimY ?? matchedEntrance?.y ?? 6.0),
      z: Number((matchedEntrance?.z ?? 0) + 2.4),
    };

    const gateSessionSpec = {
      id: matchedEntrance?.id || `stratum_gate_f${stratumIdx}`,
      nameZh: sanitizeSpacedMiddleDot(matchedEntrance?.nameZh || stratumProfile.nameZh),
      regionId: matchedEntrance?.regionId || 'subterranean_labyrinth',
      worldPos: returnSurfacePos,
      sizeTier: options.sizeTier || (stratumIdx >= 5 ? 'large' : 'medium'),
      difficultyRank: options.difficultyRank || (stratumIdx >= 5 ? 'S' : stratumIdx >= 3 ? 'A' : 'B'),
      themeId: stratumProfile.baseThemeId || 'mossy_ancient_stone',
      totalFloors,
      seed: options.seed || `${this.seed}::v18_stratum_${matchedEntrance?.id || 'main'}`,
      ensureAllEightRoomTypes: Boolean(options.ensureAllEightRoomTypes),
    };

    ctrl.activeSession = {
      sessionKey: `${gateSessionSpec.id}::${gateSessionSpec.seed}`,
      entranceId: gateSessionSpec.id,
      labyrinthNameZh: gateSessionSpec.nameZh,
      regionId: gateSessionSpec.regionId,
      sizeTier: gateSessionSpec.sizeTier,
      difficultyRank: gateSessionSpec.difficultyRank,
      baseThemeId: gateSessionSpec.themeId,
      hostileFactionId: matchedEntrance?.hostileFactionId || null,
      preferredTopologyId: null,
      currentFloor: requestedFloor,
      totalFloors,
      featuredBossId: null,
      seed: gateSessionSpec.seed,
      ensureAllEightRoomTypes: gateSessionSpec.ensureAllEightRoomTypes,
      returnWorldPos: { ...returnSurfacePos },
      savedReturnPositions: partyUnits.map((u, idx) => ({
        unitId: u?.id || `member_${idx}`,
        position: u?.position ? { ...u.position } : { ...returnSurfacePos },
      })),
      clearedFloors: new Set(),
    };

    ctrl._activateDungeonSceneAtmosphere?.();
    ctrl._mountFloor(requestedFloor, partyUnits, options.arrivalPoint || 'entrance');

    const eco = this._populateSubterraneanStratumEcology(stratumIdx, requestedFloor);
    const spawnPos = ctrl.activeFloorData?.entranceSpawnPos || {
      x: ctrl.instanceOffset.x,
      y: ctrl.activeFloorData?.worldOrigin?.y ?? -65,
      z: ctrl.instanceOffset.z,
    };

    this._activeSubterraneanState = {
      active: true,
      floorIndex: requestedFloor,
      stratumIndex: stratumIdx,
      stratumId: stratumProfile.id,
      stratumNameZh: sanitizeSpacedMiddleDot(stratumProfile.nameZh),
      surfaceEntranceId: gateSessionSpec.id,
      surfaceEntranceNameZh: gateSessionSpec.nameZh,
      surfaceElevationY: Number(returnSurfacePos.y ?? 6.0),
      floraPlacements: eco.floraPlacements,
      residentNamedNpcs: eco.residentNamedNpcs,
      ecologicalMonsters: eco.ecologicalMonsters,
      safeHousePotAnchor: eco.safeHousePotAnchor,
    };

    this._focusX = spawnPos.x;
    this._focusZ = spawnPos.z;
    this._playerPos = { x: spawnPos.x, y: spawnPos.y, z: spawnPos.z };

    if (this.cameraController) {
      if (this.cameraController.currentTarget?.set) {
        this.cameraController.currentTarget.set(spawnPos.x, spawnPos.y + 1.4, spawnPos.z);
      }
      if (typeof this.cameraController.snapToTarget === 'function') {
        this.cameraController.snapToTarget({ x: spawnPos.x, y: spawnPos.y + 1.4, z: spawnPos.z });
      }
    }

    ctrl._updateDungeonChiaroscuroPointLights?.(this._elapsed, [{ position: this._playerPos }]);
    this._syncSubterraneanStratumLightingAndParticles(stratumIdx, {
      stratumProfile,
      floorIndex: requestedFloor,
      immediate: true,
    });
    this._syncWeatherCurtainAndVoxelShaders(0.016, this._playerPos, true);
    this._setCurrentWorldDomain(V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS, 'domain_subterranean_enter');
    this._mountV19SubterraneanSparseFactionsAndBeetles(stratumIdx, requestedFloor);
    this._raycastCacheDirty = true;

    return this.getActiveLabyrinthStratumSnapshot(this._playerPos);
  }

  /**
   * Exits Subterranean Labyrinth F1~F6 back to the surface stone gate, unmounting subterranean
   * ecology overlays and immediately restoring outdoor volumetric weather curtains & surface shaders.
   */
  exitSubterraneanLabyrinthToSurface(options = {}) {
    const ctrl = this.labyrinthInstanceController;
    const saved = this._savedSurfaceStateBeforeLabyrinth;
    this._clearSubterraneanEcologyOverlay();

    let exitRes = null;
    if (ctrl && ctrl.isInsideLabyrinth()) {
      exitRes = ctrl.exitLabyrinth(options.partyUnits || [], { forceEmergency: true });
    }

    this._activeSubterraneanState = null;
    this.invalidateSpatialEvidence('domain_subterranean_exit');

    const returnPos =
      options.returnWorldPos ||
      saved?.playerPos ||
      exitRes?.returnWorldPos || {
        x: 0,
        y: this._sampleRawTerrainElevation(0, 0),
        z: 0,
      };

    this._focusX = Number(returnPos.x ?? 0);
    this._focusZ = Number(returnPos.z ?? 0);
    const groundY = this.getWalkableY(this._focusX, this._focusZ, returnPos.y ?? null);
    this._playerPos = {
      x: this._focusX,
      y: Number.isFinite(groundY) ? groundY : Number(returnPos.y ?? 6.0),
      z: this._focusZ,
    };
    this._savedSurfaceStateBeforeLabyrinth = null;

    if (this.cameraController?.currentTarget?.set) {
      this.cameraController.currentTarget.set(this._playerPos.x, this._playerPos.y + 1.4, this._playerPos.z);
    }

    this._syncSubterraneanStratumLightingAndParticles(0, {
      exitToSurface: true,
      immediate: true,
    });
    const shaderSnap = this._syncWeatherCurtainAndVoxelShaders(0.016, this._playerPos, true);
    this.primeWeatherCurtainAroundCamera(this._playerPos, {
      weatherId: this._weatherState,
      immediate: true,
    });
    this._updateHostileAtmosphereAndMood(this._focusX, this._focusZ, 0.016, true);
    this._raycastCacheDirty = true;

    return {
      ok: true,
      returnedToSurface: true,
      insideSubterraneanLabyrinth: false,
      returnWorldPos: { ...this._playerPos },
      weatherState: this._weatherState,
      outdoorCurtainVisible: Boolean(shaderSnap.outdoorCurtainVisible),
      shaderUniforms: {
        wetness: shaderSnap.wetness,
        snowAccumulation: shaderSnap.snowAccumulation,
        manaSporeGlow: shaderSnap.manaSporeGlow,
        eclipseCrimsonTint: shaderSnap.eclipseCrimsonTint,
        lightningFlash: shaderSnap.lightningFlash,
      },
    };
  }

  /**
   * Teleports player & camera directly to a collision-free 3D vantage overlooking a specific
   * subterranean house archetype (e.g. 'underground_stream_watermill_house' on F2 or
   * 'buried_golden_village_farmhouse' on F5). Automatically enters target floor if needed.
   */
  /**
   * R5 Showcase Solver: Computes an unobstructed, wall-clear 3D camera vantage { cameraPos, lookAt, standPos }
   * inside Subterranean Stratum F1..F6 framing the requested house archetype, flora & safe-house cast.
   * Prefers R5 sibling computeClearSubterraneanShowcaseVantage if exported, with built-in clearance ray-march fallback.
   */
  computeClearSubterraneanShowcaseVantage(floorIndex = 2, options = {}) {
    const desiredFloor = Math.max(1, Math.min(6, Math.round(Number(floorIndex) || 2)));
    if (!this.isInsideSubterraneanLabyrinth() || this._activeSubterraneanState?.floorIndex !== desiredFloor) {
      this.enterSubterraneanLabyrinthStratum(desiredFloor, options);
    }
    const ctrl = this.labyrinthInstanceController;
    const fd = ctrl?.activeFloorData || null;
    const houses = ctrl?.getSubterraneanHouses?.() || fd?.subterraneanHouses || [];
    const desiredHouseType = options.houseArchetypeId || options.houseType || null;

    const targetHouse =
      (desiredHouseType
        ? houses.find(
            (h) =>
              h.archetypeId === desiredHouseType ||
              h.id === desiredHouseType ||
              String(h.archetypeId || '').includes(String(desiredHouseType).toLowerCase())
          )
        : null) ||
      houses.find((h) => h.hasCookingPot || h.campPotAnchor) ||
      houses[0] ||
      null;

    // 1. Delegate first to R5 sibling computeClearSubterraneanShowcaseVantage if available
    const externalVantageFn =
      typeof LabyrinthR5Namespace.computeClearSubterraneanShowcaseVantage === 'function'
        ? LabyrinthR5Namespace.computeClearSubterraneanShowcaseVantage
        : typeof ctrl?.computeClearSubterraneanShowcaseVantage === 'function'
          ? ctrl.computeClearSubterraneanShowcaseVantage.bind(ctrl)
          : null;

    if (externalVantageFn) {
      try {
        const ext = externalVantageFn(fd || ctrl, {
          floorNumber: desiredFloor,
          houseArchetypeId: targetHouse?.archetypeId || desiredHouseType,
          targetHouse,
          ...options,
        });
        const extCam = ext?.cameraPos || ext?.cameraPosition || ext?.position;
        const extLook = ext?.lookAt || ext?.target;
        if (
          extCam &&
          extLook &&
          Number.isFinite(Number(extCam.x)) &&
          Number.isFinite(Number(extCam.y)) &&
          Number.isFinite(Number(extCam.z))
        ) {
          return {
            ok: true,
            usedExternalSolver: true,
            floorIndex: desiredFloor,
            house: targetHouse || null,
            cameraPos: { x: Number(extCam.x), y: Number(extCam.y), z: Number(extCam.z) },
            lookAt: { x: Number(extLook.x), y: Number(extLook.y), z: Number(extLook.z) },
            standPos: ext.standPos || targetHouse?.doorThresholdPos || { x: Number(extLook.x), y: Number(extLook.y) - 1.5, z: Number(extLook.z) + 2.5 },
            fov: Number(ext.fov || 46),
          };
        }
      } catch (_extVantageErr) {
        // Fall through to deterministic built-in clearance solver
      }
    }

    // 2. Deterministic built-in 16-azimuth open-cavern clearance solver
    const origin = targetHouse?.worldPos || fd?.entranceSpawnPos || {
      x: Number(ctrl?.instanceOffset?.x || 2400),
      y: Number(fd?.worldOrigin?.y || -65),
      z: Number(ctrl?.instanceOffset?.z || 2400),
    };
    const lookAt = {
      x: Number(origin.x),
      y: Number(origin.y) + Number(options.lookLiftY ?? 2.35),
      z: Number(origin.z),
    };
    const desiredDist = Number(options.distance ?? 18.5);
    const desiredLiftY = Number(options.camLiftY ?? 6.8);
    const ceilingCapY =
      Number(fd?.worldOrigin?.y ?? origin.y) + Math.max(11.5, Number(fd?.ceilingHeight ?? 18.0) - 2.0);
    const blockingRects = Array.isArray(fd?.blockingRects) ? fd.blockingRects : [];

    const isPointBlockedByRect = (wx, wz, pad = 0.85) => {
      for (let r = 0; r < blockingRects.length; r++) {
        const rect = blockingRects[r];
        if (!rect) continue;
        const minX = Number(rect.minX ?? rect.x - (rect.w || 0) * 0.5) - pad;
        const maxX = Number(rect.maxX ?? rect.x + (rect.w || 0) * 0.5) + pad;
        const minZ = Number(rect.minZ ?? rect.z - (rect.d || 0) * 0.5) - pad;
        const maxZ = Number(rect.maxZ ?? rect.z + (rect.d || 0) * 0.5) + pad;
        if (wx >= minX && wx <= maxX && wz >= minZ && wz <= maxZ) return true;
      }
      return false;
    };

    const baseVantage = targetHouse?.cameraVantage?.position || null;
    const baseYaw = baseVantage
      ? Math.atan2(baseVantage.x - lookAt.x, baseVantage.z - lookAt.z)
      : Number(options.preferredYaw ?? 0.64);

    let bestCam = null;
    let bestScore = -Infinity;
    for (let step = 0; step < 16; step++) {
      const deltaAngle = (step === 0 ? 0 : (Math.ceil(step / 2) * (step % 2 === 1 ? 1 : -1)) * (Math.PI / 8));
      const ang = baseYaw + deltaAngle;
      const cx = lookAt.x + Math.sin(ang) * desiredDist;
      const cz = lookAt.z + Math.cos(ang) * desiredDist;
      const floorAtCam = Number(ctrl?.getWalkableY?.(cx, cz, origin.y) ?? origin.y);
      const cy = Math.min(ceilingCapY, Math.max(lookAt.y + desiredLiftY, floorAtCam + 4.2));

      let clearSamples = 0;
      for (let s = 1; s <= 6; s++) {
        const t = s / 6;
        const sx = lookAt.x + (cx - lookAt.x) * t;
        const sz = lookAt.z + (cz - lookAt.z) * t;
        if (!isPointBlockedByRect(sx, sz, 0.55)) clearSamples++;
      }
      const walkableBonus = ctrl?.isWalkable?.(cx, cz, { allowSubterraneanTerrain: true }) ? 2.5 : 0;
      const alignBonus = Math.cos(deltaAngle) * 1.2;
      const score = clearSamples * 3.0 + walkableBonus + alignBonus;
      if (score > bestScore) {
        bestScore = score;
        bestCam = {
          x: Number(cx.toFixed(2)),
          y: Number(cy.toFixed(2)),
          z: Number(cz.toFixed(2)),
        };
      }
    }

    const standRaw = targetHouse?.campPotAnchor || targetHouse?.doorThresholdPos || {
      x: lookAt.x + 2.2,
      y: origin.y,
      z: lookAt.z + 3.2,
    };
    const standY = Number(ctrl?.getWalkableY?.(standRaw.x, standRaw.z, origin.y) ?? origin.y);

    return {
      ok: true,
      usedExternalSolver: false,
      floorIndex: desiredFloor,
      house: targetHouse || null,
      cameraPos: bestCam,
      lookAt: {
        x: Number(lookAt.x.toFixed(2)),
        y: Number(lookAt.y.toFixed(2)),
        z: Number(lookAt.z.toFixed(2)),
      },
      standPos: {
        x: Number(Number(standRaw.x).toFixed(2)),
        y: Number(standY.toFixed(2)),
        z: Number(Number(standRaw.z).toFixed(2)),
      },
      fov: 46,
    };
  }

  teleportToSubterraneanHouseVantage(floorIndex = null, houseArchetypeId = null) {
    const desiredFloor =
      typeof floorIndex === 'number' && Number.isFinite(floorIndex) && floorIndex >= 1
        ? Math.round(floorIndex)
        : this._activeSubterraneanState?.floorIndex || 1;

    if (!this.isInsideSubterraneanLabyrinth() || this._activeSubterraneanState?.floorIndex !== desiredFloor) {
      this.enterSubterraneanLabyrinthStratum(desiredFloor);
    }

    const ctrl = this.labyrinthInstanceController;
    const houses = ctrl?.getSubterraneanHouses?.() || [];
    if (houses.length === 0) {
      return { ok: false, reason: 'NO_SUBTERRANEAN_HOUSES_ON_FLOOR', floorIndex: desiredFloor };
    }

    const targetHouse =
      (houseArchetypeId
        ? houses.find(
            (h) =>
              h.archetypeId === houseArchetypeId ||
              h.id === houseArchetypeId ||
              h.nameZh.includes(String(houseArchetypeId))
          )
        : null) ||
      houses.find((h) => h.archetypeId === 'monster_gourmet_safe_camp_lodge') ||
      houses[0];

    const vantage = targetHouse.cameraVantage || {
      position: {
        x: targetHouse.worldPos.x + 6.0,
        y: targetHouse.worldPos.y + 4.8,
        z: targetHouse.worldPos.z + 7.5,
      },
      lookAt: {
        x: targetHouse.worldPos.x,
        y: targetHouse.worldPos.y + 2.0,
        z: targetHouse.worldPos.z,
      },
      fov: 46,
    };

    const standPos = targetHouse.doorThresholdPos || targetHouse.campPotAnchor?.interactPos || vantage.lookAt;
    this._focusX = Number(standPos.x);
    this._focusZ = Number(standPos.z);
    this._playerPos = {
      x: Number(standPos.x),
      y: Number(standPos.y),
      z: Number(standPos.z),
    };

    if (this.cameraController) {
      if (this.cameraController.currentTarget?.set) {
        this.cameraController.currentTarget.set(vantage.lookAt.x, vantage.lookAt.y, vantage.lookAt.z);
      }
      if (this.cameraController.camera?.position?.set) {
        this.cameraController.camera.position.set(
          vantage.position.x,
          vantage.position.y,
          vantage.position.z
        );
        this.cameraController.camera.lookAt?.(vantage.lookAt.x, vantage.lookAt.y, vantage.lookAt.z);
      }
    }

    const activeCam = this.sceneRenderer?.camera || this.renderer3d?.camera || null;
    if (activeCam?.position?.set) {
      activeCam.position.set(vantage.position.x, vantage.position.y, vantage.position.z);
      activeCam.lookAt?.(vantage.lookAt.x, vantage.lookAt.y, vantage.lookAt.z);
    }

    ctrl._updateDungeonChiaroscuroPointLights?.(this._elapsed, [{ position: this._playerPos }]);

    return {
      ok: true,
      floorIndex: desiredFloor,
      stratumId: this._activeSubterraneanState?.stratumId || targetHouse.stratumId,
      stratumNameZh: this._activeSubterraneanState?.stratumNameZh || '',
      houseId: targetHouse.id,
      houseArchetypeId: targetHouse.archetypeId,
      houseNameZh: sanitizeSpacedMiddleDot(targetHouse.nameZh),
      standPos: { ...this._playerPos },
      cameraPosition: { ...vantage.position },
      lookAt: { ...vantage.lookAt },
      fov: vantage.fov || 46,
      campPotAnchor: targetHouse.campPotAnchor ? { ...targetHouse.campPotAnchor } : null,
    };
  }

  /**
   * Returns a live HUD & gameplay snapshot of the currently mounted Subterranean Stratum (F1~F6),
   * directly consumable by DiegeticHudController.updateLabyrinthStratumHud & world inspection APIs.
   */
  getActiveLabyrinthStratumSnapshot(referencePos = null) {
    if (!this.isInsideSubterraneanLabyrinth()) {
      const nearestGate = this.findNearestLabyrinthSurfaceEntrance(referencePos || this._playerPos);
      return {
        ok: true,
        active: false,
        visible: false,
        isInsideLabyrinth: false,
        floorIndex: 0,
        floor: 0,
        floorDepth: 0,
        floorLabelZh: '地表大陆',
        stratumId: null,
        stratumNameZh: null,
        ecologicalStratum: null,
        elevationDropMeters: 0,
        elevationDrop: 0,
        reliefElevationSpanM: 0,
        nearestSafeHousePot: null,
        houses: [],
        houseCount: 0,
        houseArchetypeIds: [],
        residentNamedNpcs: [],
        subterraneanFlora: [],
        ecologicalMonsters: [],
        nearestSurfaceEntrance: nearestGate,
      };
    }

    const ctrl = this.labyrinthInstanceController;
    const fd = ctrl.activeFloorData;
    const st = this._activeSubterraneanState;
    const refX = Number(referencePos?.x ?? this._playerPos?.x ?? this._focusX ?? ctrl.instanceOffset.x);
    const refZ = Number(referencePos?.z ?? this._playerPos?.z ?? this._focusZ ?? ctrl.instanceOffset.z);

    const houses = (fd?.subterraneanHouses || []).map((h) => ({
      id: h.id,
      archetypeId: h.archetypeId,
      nameZh: sanitizeSpacedMiddleDot(h.nameZh),
      category: h.category,
      worldPos: { ...h.worldPos },
      doorThresholdPos: h.doorThresholdPos ? { ...h.doorThresholdPos } : null,
      campPotAnchor: h.campPotAnchor ? { ...h.campPotAnchor } : null,
      cameraVantage: h.cameraVantage
        ? {
            position: { ...h.cameraVantage.position },
            lookAt: { ...h.cameraVantage.lookAt },
            fov: h.cameraVantage.fov,
          }
        : null,
      journalId: h.journalId || null,
    }));

    let nearestPot = null;
    let bestPotDist = Infinity;
    for (const h of houses) {
      if (!h.campPotAnchor) continue;
      const d = Math.hypot(refX - h.campPotAnchor.x, refZ - h.campPotAnchor.z);
      const effectiveScore = h.archetypeId === 'monster_gourmet_safe_camp_lodge' ? d * 0.65 : d;
      if (effectiveScore < bestPotDist) {
        bestPotDist = effectiveScore;
        const nav = computeBearingDegAndCompassZh(refX, refZ, h.campPotAnchor.x, h.campPotAnchor.z);
        nearestPot = {
          houseId: h.id,
          houseArchetypeId: h.archetypeId,
          houseNameZh: h.nameZh,
          recipeNameZh: h.campPotAnchor.recipeNameZh || '深井什锦亚龙熏肉大铁锅浓汤',
          x: h.campPotAnchor.x,
          y: h.campPotAnchor.y,
          z: h.campPotAnchor.z,
          distanceM: nav.distanceM,
          bearingDeg: nav.bearingDeg,
          compassZh: nav.compassZh,
        };
      }
    }

    const surfaceY = Number(st.surfaceElevationY ?? 6.0);
    const floorOriginY = Number(fd?.worldOrigin?.y ?? -65);
    const elevationDropMeters = Number(Math.max(12.0, Math.abs(surfaceY - floorOriginY)).toFixed(1));
    const reliefStats = fd?.terrainReliefStats || {};
    const reliefSpan = Number(
      (
        Number(reliefStats.elevationSpanM) ||
        Math.max(0, Number(reliefStats.maxHeightM || 0) - Number(reliefStats.minHeightM || 0)) ||
        7.25
      ).toFixed(2)
    );

    const cleanNpcs = (st.residentNamedNpcs || []).map((n) => ({
      id: n.id,
      nameZh: n.nameZh,
      kind: n.kind,
      partyId: n.partyId,
      activityZh: n.activityZh,
      worldPos: { ...n.worldPos },
    }));
    const cleanFlora = (st.floraPlacements || []).map((f) => ({
      id: f.id,
      speciesId: f.speciesId,
      speciesNameZh: f.speciesNameZh,
      heightM: f.heightM,
      worldPos: { ...f.worldPos },
    }));
    const cleanMonsters = (st.ecologicalMonsters || []).map((m) => ({
      id: m.id,
      creatureId: m.creatureId,
      nameZh: m.nameZh,
      stratumFloor: m.stratumFloor,
      worldPos: { ...m.worldPos },
    }));

    return {
      ok: true,
      active: true,
      visible: true,
      isInsideLabyrinth: true,
      floorIndex: st.floorIndex,
      floor: st.floorIndex,
      floorDepth: st.floorIndex,
      stratumIndex: st.stratumIndex,
      floorLabelZh: `地下第 ${st.floorIndex} 层`,
      stratumId: st.stratumId,
      stratumNameZh: st.stratumNameZh,
      ecologicalStratum: st.stratumNameZh,
      surfaceEntranceId: st.surfaceEntranceId,
      surfaceEntranceNameZh: st.surfaceEntranceNameZh,
      worldOriginY: floorOriginY,
      elevationDropMeters,
      elevationDrop: elevationDropMeters,
      elevationDropLabelZh: `-${elevationDropMeters}m`,
      reliefElevationSpanM: reliefSpan,
      safeHouseDistanceMeters: nearestPot ? nearestPot.distanceM : 0,
      safeHouseDist: nearestPot ? nearestPot.distanceM : 0,
      safeHouseBearingDeg: nearestPot ? nearestPot.bearingDeg : 0,
      bearingDeg: nearestPot ? nearestPot.bearingDeg : 0,
      safeHouseNameZh: nearestPot ? nearestPot.houseNameZh : '地下安全屋篝火铁锅',
      safeHouseCompassZh: nearestPot ? nearestPot.compassZh : '正北',
      nearestSafeHousePot: nearestPot,
      houses,
      houseCount: houses.length,
      houseArchetypeIds: Array.from(new Set(houses.map((h) => h.archetypeId))),
      residentNamedNpcs: cleanNpcs,
      residentNamedNpcCount: cleanNpcs.length,
      subterraneanFlora: cleanFlora,
      subterraneanFloraCount: cleanFlora.length,
      ecologicalMonsters: cleanMonsters,
      ecologicalMonsterCount: cleanMonsters.length,
      weatherShaderState: this.getActiveWeatherShaderState(),
    };
  }

  _updateSubterraneanStratumTick(dt, elapsed) {
    const ctrl = this.labyrinthInstanceController;
    const st = this._activeSubterraneanState;
    if (!ctrl || !st) return;

    ctrl._elapsedSec = (ctrl._elapsedSec || 0) + dt;
    ctrl._updateDungeonChiaroscuroPointLights?.(elapsed, [{ position: this._playerPos }]);

    // Animate ecological monsters via R5 updateIsekaiMonsterKinematicPose with graceful fallback
    this._updateVisibleIsekaiMonstersKinematics(this._focusX, this._focusZ, dt, elapsed);

    // Animate safe-house recurring named cast NPCs
    for (let i = 0; i < st.residentNamedNpcs.length; i++) {
      const npc = st.residentNamedNpcs[i];
      if (npc?.meshGroup) {
        this.animateActor3D('fighter', npc.meshGroup, 'idle', elapsed + i * 0.31, dt);
      }
    }

    // Drift underground skylight dust motes / bioluminescent spores around focus
    if (this._subterraneanSporeMotesMesh && this._subterraneanSporeMoteSeeds.length > 0) {
      const dummy = this._moteDummyObj || (this._moteDummyObj = new THREE.Object3D());
      const cx = Number(this._playerPos?.x ?? this._focusX);
      const cy = Number(this._playerPos?.y ?? -65);
      const cz = Number(this._playerPos?.z ?? this._focusZ);
      for (let k = 0; k < this._subterraneanSporeMoteSeeds.length; k++) {
        const s = this._subterraneanSporeMoteSeeds[k];
        const bobY = Math.sin(elapsed * 0.85 + s.phase) * 0.65;
        const swayX = Math.cos(elapsed * 0.45 + s.phase) * 0.85;
        const swayZ = Math.sin(elapsed * 0.52 + s.phase * 1.3) * 0.85;
        dummy.position.set(cx + s.ox + swayX, cy + s.oy + bobY, cz + s.oz + swayZ);
        dummy.rotation.set(elapsed * 0.3 + s.phase, elapsed * 0.4, 0);
        dummy.updateMatrix();
        this._subterraneanSporeMotesMesh.setMatrixAt(k, dummy.matrix);
      }
      this._subterraneanSporeMotesMesh.instanceMatrix.needsUpdate = true;
    }

    this._tickV19SubterraneanDomainDirectors(dt, elapsed);
  }

  /**
   * Unified proximity detector for nearby interactable labyrinth stone gates, subterranean houses
   * & safe-house cooking pots, ecological monsters/fauna, and named cast NPCs.
   */
  probeNearbyLabyrinthAndEcologyInteractables(centerPos = null, radiusM = 55.0) {
    const cx = Number(centerPos?.x ?? this._playerPos?.x ?? this._focusX ?? 0);
    const cy = Number(centerPos?.y ?? this._playerPos?.y ?? 6.0);
    const cz = Number(centerPos?.z ?? this._playerPos?.z ?? this._focusZ ?? 0);
    const maxR = Math.max(2.0, Number(radiusM) || 55.0);

    if (this.isInsideSubterraneanLabyrinth()) {
      const snap = this.getActiveLabyrinthStratumSnapshot({ x: cx, y: cy, z: cz });
      const subterraneanHouses = snap.houses
        .map((h) => ({
          ...h,
          distanceM: Number(Math.hypot(cx - h.worldPos.x, cz - h.worldPos.z).toFixed(2)),
        }))
        .filter((h) => h.distanceM <= maxR)
        .sort((a, b) => a.distanceM - b.distanceM);

      const safeHousePots = snap.houses
        .filter((h) => Boolean(h.campPotAnchor))
        .map((h) => ({
          houseId: h.id,
          houseArchetypeId: h.archetypeId,
          houseNameZh: h.nameZh,
          recipeNameZh: h.campPotAnchor.recipeNameZh,
          worldPos: { x: h.campPotAnchor.x, y: h.campPotAnchor.y, z: h.campPotAnchor.z },
          distanceM: Number(Math.hypot(cx - h.campPotAnchor.x, cz - h.campPotAnchor.z).toFixed(2)),
        }))
        .filter((p) => p.distanceM <= maxR)
        .sort((a, b) => a.distanceM - b.distanceM);

      const ecologicalMonsters = snap.ecologicalMonsters
        .map((m) => ({
          ...m,
          distanceM: Number(Math.hypot(cx - m.worldPos.x, cz - m.worldPos.z).toFixed(2)),
        }))
        .filter((m) => m.distanceM <= maxR)
        .sort((a, b) => a.distanceM - b.distanceM);

      const namedNpcs = snap.residentNamedNpcs
        .map((n) => ({
          ...n,
          distanceM: Number(Math.hypot(cx - n.worldPos.x, cz - n.worldPos.z).toFixed(2)),
        }))
        .filter((n) => n.distanceM <= maxR)
        .sort((a, b) => a.distanceM - b.distanceM);

      return {
        mode: 'subterranean',
        floorIndex: snap.floorIndex,
        stratumId: snap.stratumId,
        center: { x: cx, y: cy, z: cz },
        radiusM: maxR,
        labyrinthGates: [],
        subterraneanHouses,
        safeHousePots,
        ecologicalMonsters,
        namedNpcs,
      };
    }

    const labyrinthGates = this.getLabyrinthSurfaceEntrances()
      .map((g) => ({
        id: g.id,
        nameZh: g.nameZh,
        archetypeType: g.archetypeType,
        targetStratumFloor: g.targetStratumFloor,
        targetStratumId: g.targetStratumId,
        targetStratumNameZh: g.targetStratumNameZh,
        worldPos: { ...g.worldPos },
        distanceM: Number(Math.hypot(cx - g.x, cz - g.z).toFixed(2)),
      }))
      .filter((g) => g.distanceM <= maxR)
      .sort((a, b) => a.distanceM - b.distanceM);

    const ecologicalMonsters = [];
    if (this.faunaManager && Array.isArray(this.faunaManager.entities)) {
      for (const ent of this.faunaManager.entities) {
        const ex = Number(ent.x ?? ent.position?.x ?? 0);
        const ez = Number(ent.z ?? ent.position?.z ?? 0);
        const d = Math.hypot(cx - ex, cz - ez);
        if (d <= maxR) {
          ecologicalMonsters.push({
            id: ent.id,
            creatureId: ent.speciesId || ent.creatureId || ent.type,
            nameZh: sanitizeSpacedMiddleDot(ent.nameZh || ent.speciesNameZh || ent.speciesId || ent.id),
            worldPos: { x: Number(ex.toFixed(2)), y: Number((ent.y ?? cy).toFixed(2)), z: Number(ez.toFixed(2)) },
            distanceM: Number(d.toFixed(2)),
          });
        }
      }
      ecologicalMonsters.sort((a, b) => a.distanceM - b.distanceM);
    }

    const namedNpcs = [];
    const popActors = this.worldPop?.npcs || this.worldPop?.allNpcs || [];
    for (const actor of popActors) {
      const ax = Number(actor.worldPos?.x ?? actor.position?.x ?? actor.x ?? 0);
      const az = Number(actor.worldPos?.z ?? actor.position?.z ?? actor.z ?? 0);
      const d = Math.hypot(cx - ax, cz - az);
      if (d <= maxR) {
        namedNpcs.push({
          id: actor.id,
          nameZh: sanitizeSpacedMiddleDot(actor.nameZh || actor.name || actor.id),
          role: actor.role || actor.occupation || 'citizen',
          worldPos: {
            x: Number(ax.toFixed(2)),
            y: Number((actor.worldPos?.y ?? actor.position?.y ?? cy).toFixed(2)),
            z: Number(az.toFixed(2)),
          },
          distanceM: Number(d.toFixed(2)),
        });
      }
    }
    namedNpcs.sort((a, b) => a.distanceM - b.distanceM);

    return {
      mode: 'surface',
      floorIndex: 0,
      stratumId: null,
      center: { x: cx, y: cy, z: cz },
      radiusM: maxR,
      labyrinthGates,
      subterraneanHouses: [],
      safeHousePots: [],
      ecologicalMonsters,
      namedNpcs,
    };
  }

  getNearbyInteractiveWorldFeatures(centerPos = null, radiusM = 55.0) {
    return this.probeNearbyLabyrinthAndEcologyInteractables(centerPos, radiusM);
  }

  getV18WorldConvergenceSummary() {
    const interiorAndWaysideSetPieces = Array.isArray(SET_PIECE_LIBRARY) ? SET_PIECE_LIBRARY.length : 97;
    const outskirtsClasses = WORLD_AND_OUTSKIRTS_PROP_ARCHETYPES
      ? Object.keys(WORLD_AND_OUTSKIRTS_PROP_ARCHETYPES).length
      : 36;
    return {
      surfaceLabyrinthEntranceCount: this.getLabyrinthSurfaceEntrances().length,
      subterraneanStrataCount: DUNGEON_MESHI_STRATA_LIST.length,
      subterraneanHouseArchetypeCount: DUNGEON_SUBTERRANEAN_HOUSE_LIST.length,
      roadsideScenicArchetypeCount: SCENIC_ARCHITECTURE_ARCHETYPE_CLASSES.length,
      worldAndInteriorPropArchetypeCount: interiorAndWaysideSetPieces + outskirtsClasses,
      creatureAndFaunaArchetypeCount: CREATURE_SCULPT_CATALOG.length,
      botanicalTreeSpeciesCount: Object.keys(BOTANICAL_TREE_SPECIES_IDS).length,
      isekaiFantasyFloraSpeciesCount: FANTASY_ISEKAI_BOTANICAL_SPECIES_IDS.length,
      v18WeatherStateCount: V18_WEATHER_PROFILE_IDS.length,
      isekaiRecurringCastCount: ISEKAI_RECURRING_CAST_NPCS.length,
      rivalAdventurerPartyCount: RIVAL_ADVENTURER_PARTIES.length,
    };
  }

  _buildGroundedGriffonRoostsCatalog() {
    return (GRIFFON_ROOST_AND_STABLE_WAYSTATIONS_CATALOG || []).map((item) => {
      const isStarter = item.id === 'roost_post_mill_gorge_crossroads';
      const dry = this._resolveSafeDryOverworldSite(item.x, item.z, {
        minRoadDistM: 4.6,
        avoidSettlementBuildings: !isStarter,
        maxSearchRadiusM: 145,
      });
      const cleanName = sanitizeSpacedMiddleDot(item.nameZh || item.id);
      return {
        ...item,
        nameZh: cleanName,
        name: cleanName,
        x: dry.x,
        y: dry.y,
        z: dry.z,
        perchDeckY: Number((dry.y + 2.86).toFixed(3)),
        perchRadiusM: 1.65,
        worldPos: { x: dry.x, y: dry.y, z: dry.z },
        exclusionAabb: {
          id: `dyn_griffon_roost_${item.id}`,
          minX: dry.x - 4.4,
          maxX: dry.x + 4.4,
          minZ: dry.z - 3.6,
          maxZ: dry.z + 3.6,
          pad: 0.75,
        },
      };
    });
  }

  getGroundedGriffonRoostPlacements() {
    return this._groundedGriffonRoosts.map((r) => ({
      ...r,
      worldPos: { ...r.worldPos },
    }));
  }

  _checkAndAlignExternalSceneFacilities() {
    const externalSpotIds = new Set();
    const externalForgeIds = new Set();
    const externalWaystationIds = new Set();
    const externalLabyrinthIds = new Set();
    const externalGriffonRoostIds = new Set();
    this._externalLabyrinthMeshes.clear();

    if (!this.scene || !Array.isArray(this.scene.children)) {
      return {
        externalSpotIds,
        externalForgeIds,
        externalWaystationIds,
        externalLabyrinthIds,
        externalGriffonRoostIds,
      };
    }

    const groundedSpotById = new Map(this._groundedFishingPierSpots.map((s) => [s.id, s]));
    const groundedGateById = new Map(this._groundedLabyrinthEntrances.map((g) => [g.id, g]));

    const skipInternalGroups = new Set([
      this.regionalFacilitiesGroup,
      this.causalRoadPropsGroup,
      this.outskirtsAndEnclavePropsGroup,
      this.neutralInhabitantsGroup,
      this.labyrinthMonumentsGroup,
      this.griffonRoostsGroup,
      this.neutralEnclaveDirector?.rootGroup,
      this.chunkStreamer?.rootGroup,
    ]);

    for (const child of this.scene.children) {
      if (!child || skipInternalGroups.has(child)) {
        continue;
      }
      if (child.name === 'CausalScenicArchitecture3D' || child.name === 'HostileFactionsAndDarkDomains3D') {
        continue;
      }
      if (child.name === 'ContinentKingdomSettlements3D' || child.name === 'FarHorizonTerrainSkirt3D') {
        continue;
      }
      child.traverse?.((obj) => {
        const spotId = obj?.userData?.spotId || obj?.userData?.entity?.spotId;
        if (spotId && groundedSpotById.has(spotId)) {
          externalSpotIds.add(spotId);
          if (obj.userData?.spotId === spotId && obj.parent) {
            const target = groundedSpotById.get(spotId);
            if (Math.abs(obj.position.y - target.y) > 0.35 || Math.hypot(obj.position.x - target.x, obj.position.z - target.z) > 1.0) {
              obj.position.set(target.x, target.y, target.z);
            }
          }
        }
        const ent = obj?.userData?.entity;
        if (ent?.kind === 'blacksmith_forge' && ent.forgeId) {
          externalForgeIds.add(ent.forgeId);
        }
        if (ent?.kind === 'trade_waystation' && ent.id) {
          externalWaystationIds.add(ent.id);
        }
        const gateId = obj?.userData?.gateId || obj?.userData?.entranceId || ent?.entranceId;
        if (gateId && groundedGateById.has(gateId)) {
          externalLabyrinthIds.add(gateId);
          if ((obj.userData?.gateId === gateId || obj.userData?.animAnchors) && obj.parent) {
            const targetG = groundedGateById.get(gateId);
            if (
              Math.abs(obj.position.y - targetG.y) > 0.35 ||
              Math.hypot(obj.position.x - targetG.x, obj.position.z - targetG.z) > 1.0
            ) {
              obj.position.set(targetG.x, targetG.y, targetG.z);
            }
            this._externalLabyrinthMeshes.set(gateId, obj);
          }
        }
        if (obj?.userData?.isGriffonRoostAndStablePost3D && obj?.userData?.roostId) {
          externalGriffonRoostIds.add(obj.userData.roostId);
        }
      });
    }

    return {
      externalSpotIds,
      externalForgeIds,
      externalWaystationIds,
      externalLabyrinthIds,
      externalGriffonRoostIds,
    };
  }

  _streamRegionalFacilitiesAround(focusX, focusZ, customLoadRadiusM = this.regionalFacilityLoadRadius) {
    const ext = this._checkAndAlignExternalSceneFacilities();
    if (!this.enableRegionalFacilityStreaming) return 0;

    const loadR = Math.max(48.0, Number(customLoadRadiusM) || this.regionalFacilityLoadRadius);
    const unloadR = Math.max(loadR + 45.0, this.regionalFacilityUnloadRadius);
    const loadSq = loadR * loadR;
    const unloadSq = unloadR * unloadR;

    // 1. Unload distant regional facilities or any facility subsequently spawned externally
    for (const [key, rec] of Array.from(this.loadedRegionalFacilities.entries())) {
      const dx = rec.x - focusX;
      const dz = rec.z - focusZ;
      const superseded =
        (rec.kind === 'fishing_pier' && ext.externalSpotIds.has(rec.rawId)) ||
        (rec.kind === 'blacksmith_forge' && ext.externalForgeIds.has(rec.rawId)) ||
        (rec.kind === 'trade_waystation' && ext.externalWaystationIds.has(rec.rawId));
      if (superseded || dx * dx + dz * dz > unloadSq) {
        this.regionalFacilitiesGroup.remove(rec.mesh);
        disposeGroupGeometries(rec.mesh);
        this.loadedRegionalFacilities.delete(key);
        this._raycastCacheDirty = true;
      }
    }

    let built = 0;

    // 2. Stream nearby 7-Archetype Regional Fishing Piers
    for (const sp of this._groundedFishingPierSpots) {
      const key = `pier::${sp.id}`;
      if (this.loadedRegionalFacilities.has(key) || ext.externalSpotIds.has(sp.id)) continue;
      if (this._isInsideAnyLiveL0HubSuppressionZone(sp.x, sp.z)) continue;
      const dx = sp.x - focusX;
      const dz = sp.z - focusZ;
      if (dx * dx + dz * dz <= loadSq) {
        const mesh = buildFishingDock3DMesh(this.sharedMaterials, sp);
        if (mesh) {
          mesh.position.set(sp.x, sp.y, sp.z);
          mesh.rotation.y = sp.yaw || 0;
          mesh.userData.spotId = sp.id;
          mesh.userData.pierArchetypeClass = sp.pierArchetypeClass;
          this.regionalFacilitiesGroup.add(mesh);
          this.loadedRegionalFacilities.set(key, {
            key,
            rawId: sp.id,
            kind: 'fishing_pier',
            archetypeClass: sp.pierArchetypeClass,
            x: sp.x,
            y: sp.y,
            z: sp.z,
            mesh,
          });
          built++;
        }
      }
    }

    // 3. Stream nearby 3D Master Blacksmith Forges
    for (const fp of this._groundedBlacksmithForges) {
      const key = `forge::${fp.forgeId}`;
      if (this.loadedRegionalFacilities.has(key) || ext.externalForgeIds.has(fp.forgeId)) continue;
      if (this._isInsideAnyLiveL0HubSuppressionZone(fp.x, fp.z)) continue;
      const dx = fp.x - focusX;
      const dz = fp.z - focusZ;
      if (dx * dx + dz * dz <= loadSq) {
        const mesh = buildMasterBlacksmithForgeBuilding3D(
          {
            forgeId: fp.forgeId,
            settlementId: fp.settlementId,
            theme: fp.theme,
            position: { x: fp.x, y: fp.y, z: fp.z },
            rotationY: fp.rotationY || 0,
          },
          this.sharedMaterials
        );
        if (mesh) {
          this.regionalFacilitiesGroup.add(mesh);
          this.loadedRegionalFacilities.set(key, {
            key,
            rawId: fp.forgeId,
            kind: 'blacksmith_forge',
            x: fp.x,
            y: fp.y,
            z: fp.z,
            mesh,
          });
          built++;
        }
      }
    }

    // 4. Stream nearby 3D Sword Coast Trade Guild Waystations
    for (const wp of this._groundedTradeWaystations) {
      const rawId = wp.placementId || wp.id;
      const key = `waystation::${rawId}`;
      if (this.loadedRegionalFacilities.has(key) || ext.externalWaystationIds.has(rawId)) continue;
      if (this._isInsideAnyLiveL0HubSuppressionZone(wp.x, wp.z)) continue;
      const dx = wp.x - focusX;
      const dz = wp.z - focusZ;
      if (dx * dx + dz * dz <= loadSq) {
        const mesh = buildTradeGuildWaystationBuilding3D(
          {
            id: rawId,
            marketId: wp.marketId,
            theme: wp.theme,
            nameZh: wp.nameZh,
            position: { x: wp.x, y: wp.y, z: wp.z },
            rotationY: wp.rotationY || 0,
          },
          this.sharedMaterials
        );
        if (mesh) {
          this.regionalFacilitiesGroup.add(mesh);
          this.loadedRegionalFacilities.set(key, {
            key,
            rawId,
            kind: 'trade_waystation',
            x: wp.x,
            y: wp.y,
            z: wp.z,
            mesh,
          });
          built++;
        }
      }
    }

    if (built > 0) {
      this._raycastCacheDirty = true;
    }
    return built;
  }

  _streamCausalRoadAndBorderPropsAround(focusX, focusZ, customLoadRadiusM = this.causalRoadPropLoadRadius) {
    if (!this.enableCausalRoadPropsStreaming) return 0;
    const loadR = Math.max(48.0, Number(customLoadRadiusM) || this.causalRoadPropLoadRadius);
    const unloadR = Math.max(loadR + 36.0, this.causalRoadPropUnloadRadius);
    const loadSq = loadR * loadR;
    const unloadSq = unloadR * unloadR;

    for (const [id, rec] of Array.from(this.loadedCausalRoadProps.entries())) {
      const dx = rec.x - focusX;
      const dz = rec.z - focusZ;
      if (dx * dx + dz * dz > unloadSq) {
        this.causalRoadPropsGroup.remove(rec.mesh);
        this.loadedCausalRoadProps.delete(id);
      }
    }

    let built = 0;
    for (let i = 0; i < this._causalRoadAndBorderProps.length; i++) {
      const p = this._causalRoadAndBorderProps[i];
      if (this.loadedCausalRoadProps.has(p.id)) continue;
      if (this._isInsideAnyLiveL0HubSuppressionZone(p.x, p.z)) continue;
      const dx = p.x - focusX;
      const dz = p.z - focusZ;
      if (dx * dx + dz * dz <= loadSq) {
        const mesh = SetPieceInstancer3D.spawnSetPiece(
          p.typeId,
          { x: p.x, y: p.y, z: p.z },
          p.yaw || 0,
          this.sharedMaterials
        );
        if (mesh) {
          mesh.userData.placementId = p.id;
          mesh.userData.propClass = p.propClass;
          mesh.userData.causalCategory = p.category;
          mesh.userData.roadId = p.roadId;
          mesh.userData.roadTier = p.roadTier;
          mesh.userData.hostileDomainId = p.hostileDomainId || null;
          mesh.userData.hostileFactionId = p.hostileFactionId || null;
          mesh.userData.label = p.label;
          this.causalRoadPropsGroup.add(mesh);
          this.loadedCausalRoadProps.set(p.id, {
            id: p.id,
            category: p.category,
            propClass: p.propClass,
            x: p.x,
            y: p.y,
            z: p.z,
            mesh,
          });
          built++;
        }
      }
    }
    return built;
  }

  _streamOutskirtsAndEnclavePropsAround(focusX, focusZ, customLoadRadiusM = this.outskirtsPropLoadRadius) {
    if (!this.enableOutskirtsPropsStreaming || !Array.isArray(this._outskirtsAndEnclaveProps)) return 0;
    const loadR = Math.max(48.0, Number(customLoadRadiusM) || this.outskirtsPropLoadRadius);
    const unloadR = Math.max(loadR + 40.0, this.outskirtsPropUnloadRadius);
    const loadSq = loadR * loadR;
    const unloadSq = unloadR * unloadR;

    for (const [id, rec] of Array.from(this.loadedOutskirtsProps.entries())) {
      const dx = rec.x - focusX;
      const dz = rec.z - focusZ;
      if (dx * dx + dz * dz > unloadSq) {
        this.outskirtsAndEnclavePropsGroup.remove(rec.mesh);
        this.loadedOutskirtsProps.delete(id);
      }
    }

    let built = 0;
    for (let i = 0; i < this._outskirtsAndEnclaveProps.length; i++) {
      const p = this._outskirtsAndEnclaveProps[i];
      if (this.loadedOutskirtsProps.has(p.id)) continue;
      if (this._isInsideAnyLiveL0HubSuppressionZone(p.x, p.z)) continue;
      const dx = p.x - focusX;
      const dz = p.z - focusZ;
      if (dx * dx + dz * dz <= loadSq) {
        const mesh = buildWorldPropArchetype3D(p.propType, {
          worldPos: { x: p.x, y: p.y, z: p.z },
          yaw: p.yaw || 0,
          scale: p.scale || 1.0,
          materials: this.sharedMaterials,
        });
        if (mesh) {
          mesh.userData.placementId = p.id;
          mesh.userData.propType = p.propType;
          mesh.userData.propClass = p.propClass;
          mesh.userData.category = p.category;
          mesh.userData.zoneRole = p.zoneRole;
          mesh.userData.factionTag = p.factionTag;
          mesh.userData.settlementId = p.settlementId || null;
          mesh.userData.label = p.label;
          this.outskirtsAndEnclavePropsGroup.add(mesh);
          this.loadedOutskirtsProps.set(p.id, {
            id: p.id,
            propType: p.propType,
            propClass: p.propClass,
            category: p.category,
            zoneRole: p.zoneRole,
            x: p.x,
            y: p.y,
            z: p.z,
            mesh,
          });
          built++;
        }
      }
    }
    return built;
  }

  _streamLabyrinthMonumentsAround(focusX, focusZ, customLoadRadiusM = this.labyrinthMonumentLoadRadius) {
    if (!this.enableLabyrinthMonumentStreaming) return 0;
    const ext = this._checkAndAlignExternalSceneFacilities();
    const loadR = Math.max(64.0, Number(customLoadRadiusM) || this.labyrinthMonumentLoadRadius);
    const unloadR = Math.max(loadR + 50.0, this.labyrinthMonumentUnloadRadius);
    const loadSq = loadR * loadR;
    const unloadSq = unloadR * unloadR;

    for (const [id, rec] of Array.from(this.loadedLabyrinthMonuments.entries())) {
      const dx = rec.x - focusX;
      const dz = rec.z - focusZ;
      if (ext.externalLabyrinthIds.has(id) || dx * dx + dz * dz > unloadSq) {
        this.labyrinthMonumentsGroup.remove(rec.mesh);
        disposeGroupGeometries(rec.mesh);
        this.loadedLabyrinthMonuments.delete(id);
        this._raycastCacheDirty = true;
      }
    }

    let built = 0;
    for (let i = 0; i < this._groundedLabyrinthEntrances.length; i++) {
      const spec = this._groundedLabyrinthEntrances[i];
      if (this.loadedLabyrinthMonuments.has(spec.id) || ext.externalLabyrinthIds.has(spec.id)) continue;
      if (this._isInsideAnyLiveL0HubSuppressionZone(spec.x, spec.z)) continue;
      const dx = spec.x - focusX;
      const dz = spec.z - focusZ;
      if (dx * dx + dz * dz <= loadSq) {
        const mesh = buildOverworldLabyrinthEntranceMonument3D(spec, this.sharedMaterials);
        if (mesh) {
          mesh.position.set(spec.x, spec.y, spec.z);
          mesh.rotation.y = Number(spec.yaw ?? 0);
          mesh.userData.gateId = spec.id;
          mesh.userData.entranceArchetypeId = spec.resolvedArchetypeId;
          this.labyrinthMonumentsGroup.add(mesh);
          this.loadedLabyrinthMonuments.set(spec.id, {
            id: spec.id,
            archetypeId: spec.resolvedArchetypeId,
            archetypeClassName: spec.resolvedArchetypeClassName,
            x: spec.x,
            y: spec.y,
            z: spec.z,
            mesh,
          });
          built++;
        }
      }
    }
    if (built > 0) this._raycastCacheDirty = true;
    return built;
  }

  _streamGriffonRoostsAround(focusX, focusZ, customLoadRadiusM = this.griffonRoostLoadRadius) {
    if (!this.enableGriffonRoostStreaming) return 0;
    const loadR = Math.max(64.0, Number(customLoadRadiusM) || this.griffonRoostLoadRadius);
    const unloadR = Math.max(loadR + 50.0, this.griffonRoostUnloadRadius);
    const loadSq = loadR * loadR;
    const unloadSq = unloadR * unloadR;

    for (const [id, rec] of Array.from(this.loadedGriffonRoosts.entries())) {
      const dx = rec.x - focusX;
      const dz = rec.z - focusZ;
      if (dx * dx + dz * dz > unloadSq) {
        this.griffonRoostsGroup.remove(rec.mesh);
        this.loadedGriffonRoosts.delete(id);
        this._raycastCacheDirty = true;
      }
    }

    let built = 0;
    for (let i = 0; i < this._groundedGriffonRoosts.length; i++) {
      const spec = this._groundedGriffonRoosts[i];
      if (this.loadedGriffonRoosts.has(spec.id)) continue;
      if (this._isInsideAnyLiveL0HubSuppressionZone(spec.x, spec.z)) continue;
      const dx = spec.x - focusX;
      const dz = spec.z - focusZ;
      if (dx * dx + dz * dz <= loadSq) {
        const mesh = buildGriffonRoostAndStablePost3D({
          seed: `${this.seed}::${spec.id}`,
          position: { x: spec.x, y: spec.y, z: spec.z },
          rotationY: Number(spec.rotationY ?? 0),
          materials: this.sharedMaterials,
        });
        if (mesh) {
          mesh.userData.roostId = spec.id;
          mesh.userData.displayName = spec.nameZh;
          this.griffonRoostsGroup.add(mesh);
          this.loadedGriffonRoosts.set(spec.id, {
            id: spec.id,
            x: spec.x,
            y: spec.y,
            z: spec.z,
            perchDeckY: spec.perchDeckY,
            mesh,
          });
          built++;
        }
      }
    }
    if (built > 0) this._raycastCacheDirty = true;
    return built;
  }

  _updateLoadedRegionalFacilities(dt, elapsed) {
    for (const rec of this.loadedRegionalFacilities.values()) {
      if (rec.kind === 'fishing_pier') {
        updateFishingDockVisuals(rec.mesh, elapsed, null);
      } else if (typeof rec.mesh?.update === 'function') {
        rec.mesh.update(dt);
      }
    }
    for (const rec of this.loadedLabyrinthMonuments.values()) {
      animateOverworldEntranceMonument3D(rec.mesh, elapsed, dt);
    }
    for (const extMesh of this._externalLabyrinthMeshes.values()) {
      animateOverworldEntranceMonument3D(extMesh, elapsed, dt);
    }
    for (const rec of this.loadedGriffonRoosts.values()) {
      animateGriffonRoostAndStablePost3D(rec.mesh, elapsed, dt);
    }
  }

  /**
   * Real-time grounded camera framing & landmark tour catalog for V15 Open-World Photography.
   * Returns a 12-scene dictionary (also iterable via Symbol.iterator & .list) keyed by landmark ID,
   * where every focal point and camera pose is dynamically computed from live MacroWorldGraph,
   * ContinentKingdomDirector3D, ScenicArchitectureDirector3D, and HostileDomainDirector3D placements.
   */
  /**
   * Real-time grounded camera framing & landmark tour catalog for V16 Open-World Photography & Tour HUD.
   * Covers harmonious classical-terracotta/slate-tile Royal Capital continuous courtyard streetscapes,
   * `+45m~68m` gate-outskirts territory extension & heraldic boundary obelisk belts, Canal Harbor Port,
   * Dwarven Sunken Foundry Hold, Underdeveloped Double-Rut Hamlet, Galewind Steppe Nomad Grand Khan Felt-Ger
   * Camp (`neutral_steppe_nomad_khanate`), Ancient Oak Druid Living-Root Sanctuary / Cloudtop Astral Monastic
   * Grotto Cloister + adjacent 3D Creature Habitat Dens, Imperial Triple-Arch Stone Bridge (with Bactrian
   * twin-hump pack camel & grey-eared pack donkey caravans), Active Volcano Cinder-Crown Citadel, and
   * Sunken-Bell Undead Necropolis Mausoleum.
   */
  /**
   * V17 Full-Dimension Ground-Truth 12-Landmark Showcase & Photography Catalog.
   * Covers all 10 V17 evolutionary dimensions:
   *   1) Royal Capital Cross-Street Skybridge, Elevated Stone Aqueduct & Semi-Open Smithy/Bakery Workshops;
   *   2) Open-Air Grapevine Pergola Tavern & Dusk Bard Performance Plaza;
   *   3) Micro-Voxel Cinder-Crown Obsidian Counterweight-Trebuchet Main Keep;
   *   4) Micro-Voxel Sunken-Bell Gothic Flying-Buttress Mausoleum & Verdigris Hanging Belfry;
   *   5) Alpine Cascading Waterfall Terrace & Creekside Water-Powered Timber Sawmill;
   *   6) Imperial Highway Stone-Arch Tollgate, Horse-Relay Grand Hostelry & Road Patrol Skirmish Point;
   *   7) River-Mouth Braided Sandbar Estuary Delta & Coastal Cliffside Beacon Pilot Lighthouse;
   *   8) Micro-Voxel Chilei Steppe Nomad Grand Khan Camp & Morning Riverbank Drinking Fauna Herd;
   *   9) Micro-Voxel Skybound Floating Ruins Archipelago (Twin Chained Citadel & Cloud-Waterfall Sky Garden);
   *  10) Overworld Labyrinth Mechanical Gear-and-Rune Stone-Gate Monument Entrance;
   *  11) Valley Viaduct Stone Aqueduct Bridge, Dwarven Portcullis Hold & 64-Chunk Distant Horizon Skyline;
   *  12) Ancient Oak Druid Living-Root Sanctuary, 3D Creature Habitat Den & Nocturnal Firefly/Owl Ecology.
   */
  getV17ShowcaseLandmarksCatalog() {
    const settlements = this.kingdomDirector?.settlements || [];
    const scenicPlacements = this.scenicDirector?.placements || this.scenicArchitectureDirector?.placements || [];
    const hostileSites = this.hostileDomainDirector?.sites || [];
    const neutralEnclaves = this.neutralEnclaveDirector?.enclaves || [];
    const creatureDens = this.neutralEnclaveDirector?.creatureDens || [];
    const labyrinthGates = this._groundedLabyrinthEntrances || [];
    const activeSkirmishes = this.getActiveRoadPatrolSkirmishes();

    const findNearestDen = (wx, wz) => {
      let best = null;
      let bestD = Infinity;
      for (let i = 0; i < creatureDens.length; i++) {
        const d = Math.hypot(creatureDens[i].x - wx, creatureDens[i].z - wz);
        if (d < bestD) {
          bestD = d;
          best = creatureDens[i];
        }
      }
      return best
        ? {
            id: best.denId,
            className: best.className,
            nameZh: sanitizeSpacedMiddleDot(best.nameZh),
            speciesId: best.speciesId,
            x: best.x,
            y: best.y,
            z: best.z,
            distanceM: Number(bestD.toFixed(1)),
          }
        : null;
    };

    const composeV17Entry = ({
      shotIndex,
      id,
      legacyAliasIds = [],
      dimensionId,
      dimensionZh,
      title,
      rawX,
      rawZ,
      exactY = null,
      preserveExactY = false,
      camOffsetX = 32,
      camOffsetZ = 38,
      camLiftY = 22,
      lookLiftY = 4.5,
      recommendedHour = 10.5,
      recommendedWeather = 'clear',
      morphology = 'natural_landform',
      planningTier = 'natural_wilderness',
      factionId = 'wayfarer_guild',
      allowBridgeOrWharfDeck = false,
      relatedLandmarks = null,
      highlightsZh = [],
      descriptionZh = '',
    }) => {
      let fx = Number(rawX) || 0;
      let fz = Number(rawZ) || 0;
      let s = this.macroGraph.sampleMacro(fx, fz);
      let fy = preserveExactY && Number.isFinite(Number(exactY))
        ? Number(exactY)
        : this.getWalkableY(fx, fz);

      if (
        !preserveExactY &&
        !allowBridgeOrWharfDeck &&
        (s.isOcean ||
          s.isWater ||
          fy < (s.macroZone === 'ocean_coast' ? SEA_LEVEL_Y + 0.35 : WATER_LEVEL_Y + 0.15))
      ) {
        const dry = this._resolveSafeDryOverworldSite(fx, fz, { maxSearchRadiusM: 120 });
        fx = dry.x;
        fz = dry.z;
        fy = this.getWalkableY(fx, fz);
        s = this.macroGraph.sampleMacro(fx, fz);
      }
      if (!Number.isFinite(fy)) {
        fy = Math.max(SEA_LEVEL_Y + 1.0, Number(s?.height) || 6.0);
      }

      const cx = Number((fx + camOffsetX).toFixed(2));
      const cz = Number((fz + camOffsetZ).toFixed(2));
      const camGroundY = this._sampleRawTerrainElevation(cx, cz);
      const cy = Number(
        (preserveExactY
          ? Math.max(fy + camLiftY, camGroundY + 16.0)
          : Math.max(fy + camLiftY, camGroundY + 8.5, SEA_LEVEL_Y + 8.5)
        ).toFixed(2)
      );
      const lookAtObj = {
        x: Number(fx.toFixed(2)),
        y: Number((fy + lookLiftY).toFixed(2)),
        z: Number(fz.toFixed(2)),
      };
      const camPosObj = { x: cx, y: cy, z: cz };
      const cleanTitle = sanitizeSpacedMiddleDot(title);

      return {
        shotIndex,
        id,
        legacyAliasIds,
        dimensionId: String(dimensionId || 'v17_open_world'),
        dimensionZh: sanitizeSpacedMiddleDot(dimensionZh || cleanTitle),
        title: cleanTitle,
        titleZh: cleanTitle,
        nameZh: cleanTitle,
        x: Number(fx.toFixed(2)),
        y: Number(fy.toFixed(3)),
        z: Number(fz.toFixed(2)),
        camPos: camPosObj,
        cameraPos: { ...camPosObj },
        lookAt: lookAtObj,
        recommendedHour: Number(recommendedHour),
        hourOfDay: Number(recommendedHour),
        timeOfDay: Number(recommendedHour),
        recommendedWeather: String(recommendedWeather || 'clear'),
        weatherState: String(recommendedWeather || 'clear'),
        weather: String(recommendedWeather || 'clear'),
        morphology: String(morphology || 'natural_landform'),
        planningTier: String(planningTier || 'natural_wilderness'),
        biome: String(s?.biome || 'highland_meadow'),
        macroZone: String(s?.macroZone || 'alluvial_plain'),
        factionId: String(factionId || 'wayfarer_guild'),
        nearbyHabitatDen: findNearestDen(fx, fz),
        relatedLandmarks: relatedLandmarks || null,
        highlightsZh: Array.isArray(highlightsZh)
          ? highlightsZh.map((item) => sanitizeSpacedMiddleDot(item))
          : [],
        descriptionZh: sanitizeSpacedMiddleDot(descriptionZh || cleanTitle),
      };
    };

    // 1. Royal Capital Cross-Street Skybridge, Elevated Stone Aqueduct & Semi-Open Smithy/Bakery Workshops
    const imperialCap =
      settlements.find(
        (s) =>
          (s.morphologyId || s.layout?.morphologyId) === URBAN_PLAN_MORPHOLOGY_IDS.IMPERIAL_TERRACED_ACROPOLIS &&
          (s.planningTier || s.layout?.planningTier) === URBAN_PLANNING_TIERS.HIGH_PLANNED
      ) ||
      settlements.find((s) => (s.planningTier || s.layout?.planningTier) === URBAN_PLANNING_TIERS.HIGH_PLANNED) ||
      settlements[0];

    // 2. Grapevine Pergola Tavern & Dusk Bard Performance Plaza
    const sunbendComplex = SETTLEMENTS_GROUP_A.find((c) => c.id === 'sunbend_village') || null;
    const vineyardTown =
      settlements.find(
        (s) =>
          s.id !== imperialCap?.id &&
          ((s.planningTier || s.layout?.planningTier) === URBAN_PLANNING_TIERS.HIGH_PLANNED ||
            (s.planningTier || s.layout?.planningTier) === URBAN_PLANNING_TIERS.MODERATE_TOWN)
      ) || imperialCap;
    const tavernPlazaX = vineyardTown
      ? vineyardTown.worldPos.x - 8
      : (sunbendComplex?.worldPos?.x ?? -24);
    const tavernPlazaZ = vineyardTown
      ? vineyardTown.worldPos.z + 12
      : (sunbendComplex?.worldPos?.z ?? 14);

    // 3. Micro-Voxel Cinder-Crown Obsidian Counterweight-Trebuchet Main Keep
    const cinderTrebuchetKeep =
      hostileSites.find((s) => s.className === 'ObsidianSacrificialCitadel') ||
      hostileSites.find((s) => s.className === 'SiegeTrebuchetEncampment') ||
      { x: 865, z: -594, factionId: 'cinder_crown_cult', className: 'ObsidianSacrificialCitadel' };

    // 4. Micro-Voxel Sunken-Bell Gothic Flying-Buttress Mausoleum
    const sunkenBellMausoleum =
      hostileSites.find((s) => s.className === 'BlightedNecropolisMausoleum') ||
      hostileSites.find((s) => s.className === 'SunkenBellHangingBelfry') ||
      { x: -159, z: 477, factionId: 'sunken_bell_scourge', className: 'BlightedNecropolisMausoleum' };

    // 5. Alpine Cascading Waterfall Terrace & Creekside Water-Powered Sawmill
    const creekSawmill =
      scenicPlacements.find((p) => p.className === 'CreeksideWaterPoweredSawmill') ||
      scenicPlacements.find((p) => p.className === 'WoodcutterSawmillShack') ||
      { x: -12, z: -18, className: 'CreeksideWaterPoweredSawmill' };

    // 6. Imperial Highway Stone-Arch Tollgate, Horse-Relay Grand Hostelry & Patrol Skirmish Point
    const highwayTollgate =
      scenicPlacements.find((p) => p.className === 'HighwayStoneArchTollWatchtower') ||
      scenicPlacements.find((p) => p.className === 'FortifiedMountainPassTollgate') ||
      { x: 118, z: 210, className: 'HighwayStoneArchTollWatchtower' };
    const relayHostelry =
      scenicPlacements.find((p) => p.className === 'CaravanRelayPostGrandHostelry') ||
      scenicPlacements.find((p) => p.className === 'CrossroadsCoachingInnCourtyard') ||
      null;
    let nearestSkirmish = null;
    let nearestSkirmishDist = Infinity;
    for (let i = 0; i < activeSkirmishes.length; i++) {
      const sk = activeSkirmishes[i];
      const bx = Number(sk.battleCenter?.x ?? sk.x ?? 0);
      const bz = Number(sk.battleCenter?.z ?? sk.z ?? 0);
      const d = Math.hypot(bx - highwayTollgate.x, bz - highwayTollgate.z);
      if (d < nearestSkirmishDist) {
        nearestSkirmishDist = d;
        nearestSkirmish = sk;
      }
    }

    // 7. River-Mouth Braided Sandbar Estuary Delta & Cliffside Beacon Pilot Lighthouse
    const cliffPilotLighthouse =
      scenicPlacements.find((p) => p.className === 'CoastalCliffBeaconPilotTower' && p.z >= 620) ||
      scenicPlacements.find((p) => p.className === 'CoastalBeaconLighthouseTower' && p.z >= 680) ||
      scenicPlacements.find((p) => p.className === 'CoastalCliffBeaconPilotTower') ||
      { x: 198, z: 710, className: 'CoastalCliffBeaconPilotTower' };
    let estuaryDeltaProbe = { x: cliffPilotLighthouse.x + 28, z: Math.max(680, cliffPilotLighthouse.z - 18) };
    const riverSegs = this.macroGraph?.riverSegments || [];
    let bestMouthZ = -Infinity;
    for (let i = 0; i < riverSegs.length; i++) {
      const seg = riverSegs[i];
      const endZ = Math.max(Number(seg.az || 0), Number(seg.bz || 0));
      if (endZ > bestMouthZ && endZ >= 520) {
        bestMouthZ = endZ;
        estuaryDeltaProbe =
          seg.bz >= seg.az ? { x: Number(seg.bx.toFixed(1)), z: Number(seg.bz.toFixed(1)) } : { x: Number(seg.ax.toFixed(1)), z: Number(seg.az.toFixed(1)) };
      }
    }

    // 8. Micro-Voxel Chilei Nomad Grand Khan Camp & Morning Riverbank Drinking Fauna Herd
    const nomadCamp =
      neutralEnclaves.find(
        (e) => e.className === 'NomadGrandKhanFeltGer' || e.factionId === 'neutral_steppe_nomad_khanate'
      ) || { x: -660, z: -280, factionId: 'neutral_steppe_nomad_khanate', className: 'NomadGrandKhanFeltGer' };

    // 9. Micro-Voxel Skybound Floating Ruins Archipelago
    const liveIslands =
      this.floatingArchipelago?.islands ||
      [];
    const catalogIslands =
      liveIslands.length > 0
        ? liveIslands
        : Array.isArray(SKYBOUND_FLOATING_ISLANDS_CATALOG)
          ? SKYBOUND_FLOATING_ISLANDS_CATALOG
          : [];
    const showcaseSkyIsland =
      catalogIslands.find((isl) => isl.archetypeId === 'HangingWaterfallGardenIsle') ||
      catalogIslands.find((isl) => isl.archetypeId === 'TwinChainedCitadelArchipelago') ||
      catalogIslands[0] ||
      { id: 'island_alluvial_sky_garden', archetypeId: 'HangingWaterfallGardenIsle', x: 295.0, deckY: 44.0, z: 340.0 };
    const skySurfaceBelowY = this._sampleRawTerrainElevation(showcaseSkyIsland.x, showcaseSkyIsland.z);
    const skyDeckY = Math.max(Number(showcaseSkyIsland.deckY || 44.0), skySurfaceBelowY + 26.0);

    // 10. Overworld Labyrinth Mechanical Gear-and-Rune Stone-Gate Entrance
    const mechanicalLabyrinthGate =
      labyrinthGates.find((g) => String(g.resolvedArchetypeClassName || g.resolvedArchetypeId || '').match(/(Dwarven|Clockwork|Mechanical|Gear|Arch|Vault|Starter)/i)) ||
      labyrinthGates[0] ||
      { id: 'labyrinth_gate_01', x: 108.0, y: this.getWalkableY(108.0, 189.5), z: 189.5, resolvedArchetypeClassName: 'OverworldLabyrinthMonumentGate' };

    // 11. Valley Viaduct Stone Aqueduct Bridge & 64-Chunk Distant Horizon Skyline
    const valleyViaduct =
      scenicPlacements.find((p) => p.className === 'ValleyViaductStoneAqueductBridge') ||
      scenicPlacements.find((p) => p.className === 'AncientRuinedAqueductSpan') ||
      { x: 356, z: 158, className: 'ValleyViaductStoneAqueductBridge' };

    // 12. Ancient Oak Druid Living-Root Sanctuary, 3D Creature Habitat Den & Nocturnal Firefly/Owl Ecology
    const druidSanctuary =
      neutralEnclaves.find(
        (e) => e.className === 'DruidLivingRootArchSanctuary' || e.factionId === 'neutral_ancient_oak_druid_circle'
      ) || { x: 860, z: 240, factionId: 'neutral_ancient_oak_druid_circle', className: 'DruidLivingRootArchSanctuary' };

    const entries = [
      composeV17Entry({
        shotIndex: 1,
        id: 'v17_01_royal_capital_skybridge_aqueduct_workshops',
        legacyAliasIds: ['royal_capital_skybridge_aqueduct_workshops', 'royal_capital_skybridge', 'harmonious_royal_capital_streetscape'],
        dimensionId: 'urban_skyline_and_open_workshops',
        dimensionZh: '四国立体天际线、市政工程巨构与半开放烟火工坊内景',
        title: '王都跨街飞廊、高架引水石渠、天文钟楼与半开放铁匠面包工坊街区',
        rawX: imperialCap ? imperialCap.worldPos.x + 12 : 250,
        rawZ: imperialCap ? imperialCap.worldPos.z + 14 : 410,
        camOffsetX: 22,
        camOffsetZ: 28,
        camLiftY: 15.5,
        lookLiftY: 4.4,
        recommendedHour: 10.5,
        recommendedWeather: 'clear',
        morphology:
          imperialCap?.morphologyId ||
          imperialCap?.layout?.morphologyId ||
          URBAN_PLAN_MORPHOLOGY_IDS.IMPERIAL_TERRACED_ACROPOLIS,
        planningTier: URBAN_PLANNING_TIERS.HIGH_PLANNED,
        factionId: imperialCap?.polityId || KINGDOM_POLITY_IDS.MORNINGSTAR,
        highlightsZh: ['悬挑木筋阁楼与跨街飞廊', '城市高架引水石渠与瓮城铁吊闸', '半开放打铁红炉铁砧与烘焙砖窑柜台内景'],
        descriptionZh: '打破单一坡顶盒子的王都立体街区：跨街飞廊拱廊、高架引水石渠、瓮城铁吊闸、天文钟楼与可直视红炽熔炉铁砧和砖炉面包的半开放烟火工坊。',
      }),
      composeV17Entry({
        shotIndex: 2,
        id: 'v17_02_grapevine_tavern_dusk_bard_plaza',
        legacyAliasIds: ['grapevine_tavern_dusk_bard_plaza', 'grapevine_tavern_dusk_plaza'],
        dimensionId: 'tavern_pergola_and_npc_dusk_schedule',
        dimensionZh: '半开放葡萄架酒馆与 24 小时市井黄昏演艺日程',
        title: '露天葡萄架啤酒花园大旅店、橡木酒桶吧台与黄昏吟游演艺广场',
        rawX: tavernPlazaX,
        rawZ: tavernPlazaZ,
        camOffsetX: 19,
        camOffsetZ: 23,
        camLiftY: 12.5,
        lookLiftY: 3.4,
        recommendedHour: 18.25,
        recommendedWeather: 'clear',
        morphology: 'grapevine_pergola_tavern_plaza',
        planningTier: URBAN_PLANNING_TIERS.HIGH_PLANNED,
        factionId: vineyardTown?.polityId || KINGDOM_POLITY_IDS.MORNINGSTAR,
        highlightsZh: ['露天葡萄藤木花架长桌与叠放橡木酒桶', '半开放吧台暖光吊灯窗台花箱', '黄昏市井居民聚拢与提灯巡夜日程'],
        descriptionZh: '黄昏暖金斜阳下的露天葡萄架啤酒花园旅店与演艺广场，半开放拱门连通室内橡木酒桶吧台，市民与行商随 24 小时作息点亮暖光风灯聚拢对酌。',
      }),
      composeV17Entry({
        shotIndex: 3,
        id: 'v17_03_cinder_crown_obsidian_trebuchet_keep',
        legacyAliasIds: ['cinder_crown_obsidian_trebuchet_keep', 'cinder_crown_trebuchet_keep', 'volcano_cinder_cult_citadel'],
        dimensionId: 'micro_voxel_hostile_siege_fortress',
        dimensionZh: '0.16m 微体素五大敌对暗域主堡与重型攻城器械',
        title: '微体素烬冠黑曜配重巨型投石机主堡与熔金玄武焦岩拒马暗域',
        rawX: cinderTrebuchetKeep.x,
        rawZ: cinderTrebuchetKeep.z,
        camOffsetX: -44,
        camOffsetZ: 46,
        camLiftY: 28,
        lookLiftY: 8.8,
        recommendedHour: 16.5,
        recommendedWeather: 'ash_embers',
        morphology: cinderTrebuchetKeep.className || 'ObsidianSacrificialCitadel',
        planningTier: 'hostile_stronghold',
        factionId: 'cinder_crown_cult',
        highlightsZh: ['风化灰黑玄武岩与暗金熔岩脉分层色板', '配重巨型投石机与扭力弩炮塔楼', '-2.85m 零悬空台基与 28m~55m 焦岩拒马外延疆域'],
        descriptionZh: '告别死黑剪影的风化玄武岩与暗金熔脉微体素主堡，城垛矗立配重巨型投石机与尖拱铁吊闸，外围延伸 55m 焦岩碎砾与黑铁颅骨界桩。',
      }),
      composeV17Entry({
        shotIndex: 4,
        id: 'v17_04_sunken_bell_gothic_buttress_mausoleum',
        legacyAliasIds: ['sunken_bell_gothic_buttress_mausoleum', 'sunken_bell_gothic_mausoleum', 'undead_necropolis_miasma'],
        dimensionId: 'micro_voxel_gothic_necropolis',
        dimensionZh: '微体素沉钟哥特飞扶壁陵寝与青铜绿锈悬钟暗域',
        title: '微体素沉钟哥特飞扶壁万骨陵寝、青铜绿锈悬钟塔与幽冥残碑暗域',
        rawX: sunkenBellMausoleum.x,
        rawZ: sunkenBellMausoleum.z,
        camOffsetX: 38,
        camOffsetZ: -40,
        camLiftY: 24,
        lookLiftY: 6.8,
        recommendedHour: 19.5,
        recommendedWeather: 'necro_graveyard_mist',
        morphology: sunkenBellMausoleum.className || 'BlightedNecropolisMausoleum',
        planningTier: 'hostile_stronghold',
        factionId: 'sunken_bell_scourge',
        highlightsZh: ['惨白墓碑灰岩与青铜绿锈分层微体素', '哥特尖拱飞扶壁与微摆悬吊丧钟塔', '幽绿死雾天象与枯沼腐石残碑延伸带'],
        descriptionZh: '惨白墓碑灰与青铜绿锈交织的微体素哥特飞扶壁陵寝，高悬微摆丧钟与幽绿冥火灯阵，地基深入枯沼并与周边腐石残碑无缝融合。',
      }),
      composeV17Entry({
        shotIndex: 5,
        id: 'v17_05_alpine_waterfall_and_creekside_sawmill',
        legacyAliasIds: ['alpine_waterfall_and_creekside_sawmill', 'alpine_waterfall_sawmill'],
        dimensionId: 'hydrology_waterfall_and_waterwheel_sawmill',
        dimensionZh: '高山跌水瀑布水文微地貌与溪畔水力锯木磨坊',
        title: '高山多级跌水瀑布阶地、白沫深潭与溪畔旋转水车锯木工坊',
        rawX: creekSawmill.x,
        rawZ: creekSawmill.z,
        camOffsetX: 28,
        camOffsetZ: 30,
        camLiftY: 18,
        lookLiftY: 4.2,
        recommendedHour: 9.8,
        recommendedWeather: 'clear',
        morphology: creekSawmill.className || 'CreeksideWaterPoweredSawmill',
        planningTier: 'scenic_hydrology_architecture',
        factionId: 'wayfarer_guild',
        allowBridgeOrWharfDeck: true,
        highlightsZh: ['上游多级跌水瀑布台地与撞击白沫潭', '旋转木水车驱动的半开放锯木工坊与原木堆场', '和谐暗雪松木瓦与风化青石砌体'],
        descriptionZh: '高山激流跌落多级瀑布深潭，溪畔矗立由旋转水车驱动钢锯片的半开放水力锯木磨坊、导流木水槽与剥皮松木原木场。',
      }),
      composeV17Entry({
        shotIndex: 6,
        id: 'v17_06_highway_tollgate_relay_hostelry_skirmish',
        legacyAliasIds: ['highway_tollgate_relay_hostelry_skirmish', 'highway_tollgate_skirmish'],
        dimensionId: 'imperial_road_journey_and_patrol_skirmish',
        dimensionZh: '32 类路畔旅途建筑群与阵营道路巡逻动态交锋',
        title: '皇家官道石拱税卡哨楼、换马饮水大驿馆与边境阵营巡逻交锋点',
        rawX: highwayTollgate.x,
        rawZ: highwayTollgate.z,
        camOffsetX: 28,
        camOffsetZ: 32,
        camLiftY: 17.5,
        lookLiftY: 4.0,
        recommendedHour: 14.0,
        recommendedWeather: 'clear',
        morphology: highwayTollgate.className || 'HighwayStoneArchTollWatchtower',
        planningTier: URBAN_PLANNING_TIERS.HIGH_PLANNED,
        factionId: nearestSkirmish?.friendlyFactionId || KINGDOM_POLITY_IDS.MORNINGSTAR,
        allowBridgeOrWharfDeck: true,
        relatedLandmarks: {
          relayHostelry: relayHostelry
            ? { id: relayHostelry.id, className: relayHostelry.className, x: relayHostelry.x, y: relayHostelry.y, z: relayHostelry.z }
            : null,
          nearestPatrolSkirmish: nearestSkirmish
            ? {
                skirmishId: nearestSkirmish.skirmishId,
                friendlySquadTitleZh: nearestSkirmish.friendlySquadTitleZh,
                hostileSquadTitleZh: nearestSkirmish.hostileSquadTitleZh,
                battleCenter: nearestSkirmish.battleCenter,
              }
            : null,
        },
        highlightsZh: ['跨官道 6.4m 净空石拱税卡哨楼', '双峰商驼与追风驹换马饮水大驿馆', '王国/中立巡逻队迎击敌对游骑动态遭遇战'],
        descriptionZh: '横跨一级皇家石板官道的石拱税卡哨楼与行商换马饮水大驿馆，周边巡逻官道实时上演王国护路骑兵与黑暗势力游骑的遭遇交锋，玩家可随时驰援获声望赏金。',
      }),
      composeV17Entry({
        shotIndex: 7,
        id: 'v17_07_estuary_sandbar_delta_and_cliff_lighthouse',
        legacyAliasIds: ['estuary_sandbar_delta_and_cliff_lighthouse', 'estuary_sandbar_delta_lighthouse'],
        dimensionId: 'coastal_estuary_delta_and_beacon_pilot_tower',
        dimensionZh: '入海口辫状沙洲三角洲与海岸悬崖烽火领航灯塔',
        title: '南部沧海入海口辫状沙洲三角洲、浅滩芦苇洲与悬崖烽火领航灯塔',
        rawX: cliffPilotLighthouse.x,
        rawZ: cliffPilotLighthouse.z,
        camOffsetX: 38,
        camOffsetZ: 44,
        camLiftY: 26,
        lookLiftY: 7.5,
        recommendedHour: 17.2,
        recommendedWeather: 'clear',
        morphology: cliffPilotLighthouse.className || 'CoastalCliffBeaconPilotTower',
        planningTier: 'coastal_navigation_landmark',
        factionId: KINGDOM_POLITY_IDS.MORNINGSTAR,
        relatedLandmarks: {
          estuarySandbarDelta: estuaryDeltaProbe,
          seaLevelY: SEA_LEVEL_Y,
        },
        highlightsZh: ['大河入海口分汊沙洲三角洲与潮汐浅滩', '海岬悬崖烽火铜盆领航灯塔', '映入 64 区块远景海岸天际线'],
        descriptionZh: '大河汇入南部蔚蓝外海处形成分汊沙洲三角洲与潮间浅滩，海岬高崖矗立燃亮铜火盆的悬崖烽火领航灯塔，同步映入 64 区块远景海天轮廓。',
      }),
      composeV17Entry({
        shotIndex: 8,
        id: 'v17_08_chilei_nomad_yurt_camp_and_river_drinking_herd',
        legacyAliasIds: ['chilei_nomad_yurt_camp_and_river_drinking_herd', 'chilei_nomad_yurt_river_herd', 'steppe_nomad_grand_khan_camp'],
        dimensionId: 'micro_voxel_neutral_enclave_and_morning_ecology',
        dimensionZh: '微体素六大中立聚落与晨间河滩饮水野生兽群',
        title: '微体素苍风敕勒游牧大汗金帐营盘、双峰商驼与晨间河滩饮水兽群',
        rawX: nomadCamp.x,
        rawZ: nomadCamp.z,
        camOffsetX: 34,
        camOffsetZ: 36,
        camLiftY: 20,
        lookLiftY: 4.5,
        recommendedHour: 7.5,
        recommendedWeather: 'clear',
        morphology: nomadCamp.className || 'NomadGrandKhanFeltGer',
        planningTier: 'neutral_enclave_compound',
        factionId: 'neutral_steppe_nomad_khanate',
        highlightsZh: ['燕麦白羊毛毡与暗赭织毯微体素大汗金帐', '祈福敖包风马幡、双峰驮驼与敕勒追风驹', '24 小时生态时钟驱动的晨间河滩饮水鹿马兽群'],
        descriptionZh: '晨曦草原上连贯夯土台基承载的微体素敕勒游牧大汗金帐与祈福敖包，营外双峰商驼驻足，近旁河滩草食兽群正按晨间生态节律低头饮水。',
      }),
      composeV17Entry({
        shotIndex: 9,
        id: 'v17_09_skybound_floating_ruins_archipelago',
        legacyAliasIds: ['skybound_floating_ruins_archipelago', 'floating_ruins_archipelago'],
        dimensionId: 'micro_voxel_skybound_floating_archipelago',
        dimensionZh: '微体素高空浮空遗迹群岛与铁索双子云瀑秘境',
        title: '微体素浮空遗迹群岛、悬空云瀑花廊与黑铁巨链双子天堡',
        rawX: showcaseSkyIsland.x,
        rawZ: showcaseSkyIsland.z,
        exactY: skyDeckY,
        preserveExactY: true,
        camOffsetX: 34,
        camOffsetZ: 38,
        camLiftY: 16,
        lookLiftY: 3.8,
        recommendedHour: 15.5,
        recommendedWeather: 'clear',
        morphology: showcaseSkyIsland.archetypeId || 'HangingWaterfallGardenIsle',
        planningTier: 'skybound_floating_archipelago',
        factionId: showcaseSkyIsland.polityId || KINGDOM_POLITY_IDS.MORNINGSTAR,
        relatedLandmarks: {
          islandId: showcaseSkyIsland.id,
          totalIslands: catalogIslands.length || 14,
          deckY: Number(skyDeckY.toFixed(2)),
        },
        highlightsZh: ['14 类多态微体素浮空遗迹岛屿与倒锥岩根接触 AO', '悬空云瀑水帘、星象残台与铁索双子天堡', '离地 >= 20m 零穿模净空与破风加速金环'],
        descriptionZh: '悬浮于大陆高空的微体素古代遗迹群岛，倒锥形风化岩根底部带有立体接触环境光遮蔽，岛面流淌悬空云瀑水帘并与高空破风金环相连。',
      }),
      composeV17Entry({
        shotIndex: 10,
        id: 'v17_10_labyrinth_mechanical_stone_gate_entrance',
        legacyAliasIds: ['labyrinth_mechanical_stone_gate_entrance', 'labyrinth_mechanical_stone_gate'],
        dimensionId: 'overworld_labyrinth_mechanical_monument',
        dimensionZh: '大世界迷宫巨型齿轮符文机关石门地面入口',
        title: '百层深井巨型青铜齿轮与浮空符文石环机关石门入口',
        rawX: mechanicalLabyrinthGate.x,
        rawZ: mechanicalLabyrinthGate.z,
        camOffsetX: 22,
        camOffsetZ: 26,
        camLiftY: 14,
        lookLiftY: 4.2,
        recommendedHour: 13.5,
        recommendedWeather: 'clear',
        morphology: mechanicalLabyrinthGate.resolvedArchetypeClassName || 'OverworldLabyrinthMonumentGate',
        planningTier: 'overworld_labyrinth_monument',
        factionId: 'wayfarer_guild',
        relatedLandmarks: {
          gateId: mechanicalLabyrinthGate.id,
          totalOverworldGates: labyrinthGates.length,
        },
        highlightsZh: ['6 类微体素地表迷宫巨石门纪念碑基类', '动态旋转青铜机关齿轮与呼吸发光符文石环', '-2.8m 阶梯石砌基座与山体零悬空咬合'],
        descriptionZh: '耸立于地表荒野的微体素多层迷宫机关石门入口，青铜咬合齿轮与悬浮奥术符文环持续运转，阶梯石基与山形严丝合缝。',
      }),
      composeV17Entry({
        shotIndex: 11,
        id: 'v17_11_valley_viaduct_aqueduct_and_distant_skyline',
        legacyAliasIds: ['valley_viaduct_aqueduct_and_distant_skyline', 'dwarven_portcullis_valley_viaduct'],
        dimensionId: 'distant_horizons_64_chunk_scenic_skyline_and_culler',
        dimensionZh: '跨谷高架输水石渠桥、64 区块建筑远景与 O(1) 聚落簇视锥裁剪',
        title: '跨谷双层高架输水石渠桥与 64 区块远景建筑天际线',
        rawX: valleyViaduct.x,
        rawZ: valleyViaduct.z,
        camOffsetX: 38,
        camOffsetZ: 42,
        camLiftY: 24,
        lookLiftY: 6.0,
        recommendedHour: 11.2,
        recommendedWeather: 'clear',
        morphology: valleyViaduct.className || 'ValleyViaductStoneAqueductBridge',
        planningTier: 'imperial_viaduct_megastructure',
        factionId: KINGDOM_POLITY_IDS.COPPERANVIL,
        allowBridgeOrWharfDeck: true,
        highlightsZh: ['跨谷多孔拱券高架输水石渠巨构', '77 座路畔税卡/驿馆/石渠/灯塔同步映入 64 区块远景 LOD', 'WorldClusterBroadphaseCuller3D 聚落簇 O(1) 球体视锥裁剪'],
        descriptionZh: '横跨幽谷的高架输水石渠桥与远方山脊灯塔哨楼共同映入 64 区块阶梯体素天际线，配合聚落簇 O(1) 视锥裁剪实现千里视野稳帧运行。',
      }),
      composeV17Entry({
        shotIndex: 12,
        id: 'v17_12_druid_living_sanctuary_and_nocturnal_firefly_den',
        legacyAliasIds: ['druid_living_sanctuary_and_nocturnal_firefly_den', 'druid_sanctuary_nocturnal_firefly_den'],
        dimensionId: 'nocturnal_firefly_owl_ecology_and_habitat_den',
        dimensionZh: '夜间萤火虫猫头鹰昼夜生态与林间三维伴生灵兽巢穴',
        title: '古橡翡翠德鲁伊活木根拱圣所、林间灵兽巢穴与夜行萤火猫头鹰林海',
        rawX: druidSanctuary.x,
        rawZ: druidSanctuary.z,
        camOffsetX: 30,
        camOffsetZ: 32,
        camLiftY: 18,
        lookLiftY: 4.6,
        recommendedHour: 21.0,
        recommendedWeather: 'clear',
        morphology: druidSanctuary.className || 'DruidLivingRootArchSanctuary',
        planningTier: 'neutral_enclave_compound',
        factionId: 'neutral_ancient_oak_druid_circle',
        highlightsZh: ['古橡盘根活木拱门与青苔月长石祭坛', '毗邻真实三维野生灵兽自然栖息巢穴', '21:00 夜间生态时钟唤醒河谷萤火虫群与林间夜枭'],
        descriptionZh: '夜幕降临后的翡翠德鲁伊活木圣所与伴生灵兽巢穴，昼夜生态时钟唤醒河谷闪烁萤火虫群与林间夜枭，昼行兽群归巢栖息。',
      }),
    ];

    const catalogDict = {};
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      catalogDict[entry.id] = entry;
      if (Array.isArray(entry.legacyAliasIds)) {
        for (const aliasId of entry.legacyAliasIds) {
          if (!catalogDict[aliasId]) {
            Object.defineProperty(catalogDict, aliasId, {
              value: entry,
              enumerable: false,
              configurable: true,
            });
          }
        }
      }
    }
    Object.defineProperty(catalogDict, 'list', {
      value: entries,
      enumerable: false,
      configurable: true,
    });
    Object.defineProperty(catalogDict, 'length', {
      value: entries.length,
      enumerable: false,
      configurable: true,
    });
    Object.defineProperty(catalogDict, Symbol.iterator, {
      value: function* iterateV17Catalog() {
        for (let i = 0; i < entries.length; i++) {
          yield entries[i];
        }
      },
      enumerable: false,
      configurable: true,
    });

    return catalogDict;
  }

  getV16ShowcaseLandmarksCatalog() {
    const settlements = this.kingdomDirector?.settlements || [];
    const scenicPlacements = this.scenicArchitectureDirector?.placements || [];
    const hostileSites = this.hostileDomainDirector?.sites || [];
    const neutralEnclaves = this.neutralEnclaveDirector?.enclaves || [];
    const creatureDens = this.neutralEnclaveDirector?.creatureDens || [];
    const outskirtsProps = this._outskirtsAndEnclaveProps || [];

    const findNearestDen = (wx, wz) => {
      let best = null;
      let bestD = Infinity;
      for (let i = 0; i < creatureDens.length; i++) {
        const d = Math.hypot(creatureDens[i].x - wx, creatureDens[i].z - wz);
        if (d < bestD) {
          bestD = d;
          best = creatureDens[i];
        }
      }
      return best
        ? {
            id: best.denId,
            className: best.className,
            nameZh: sanitizeSpacedMiddleDot(best.nameZh),
            speciesId: best.speciesId,
            x: best.x,
            y: best.y,
            z: best.z,
            distanceM: Number(bestD.toFixed(1)),
          }
        : null;
    };

    const composeEntry = ({
      id,
      legacyAliasIds = [],
      title,
      rawX,
      rawZ,
      camOffsetX = 32,
      camOffsetZ = 38,
      camLiftY = 22,
      lookLiftY = 4.5,
      morphology = 'natural_landform',
      planningTier = 'natural_wilderness',
      factionId = 'wayfarer_guild',
      allowBridgeOrWharfDeck = false,
      nearbyHabitatDen = null,
      outskirtsPropCountNear = 0,
      descriptionZh = '',
    }) => {
      let fx = Number(rawX) || 0;
      let fz = Number(rawZ) || 0;
      let fy = this.getWalkableY(fx, fz);
      let s = this.macroGraph.sampleMacro(fx, fz);

      if (
        !allowBridgeOrWharfDeck &&
        (s.isOcean ||
          s.isWater ||
          fy < (s.macroZone === 'ocean_coast' ? SEA_LEVEL_Y + 0.35 : WATER_LEVEL_Y + 0.15))
      ) {
        const dry = this._resolveSafeDryOverworldSite(fx, fz, { maxSearchRadiusM: 120 });
        fx = dry.x;
        fz = dry.z;
        fy = this.getWalkableY(fx, fz);
        s = this.macroGraph.sampleMacro(fx, fz);
      }
      if (!Number.isFinite(fy)) {
        fy = Math.max(SEA_LEVEL_Y + 1.0, Number(s?.height) || 6.0);
      }

      const cx = Number((fx + camOffsetX).toFixed(2));
      const cz = Number((fz + camOffsetZ).toFixed(2));
      const camGroundY = this._sampleRawTerrainElevation(cx, cz);
      const cy = Number(
        Math.max(fy + camLiftY, camGroundY + 9.0, SEA_LEVEL_Y + 9.5).toFixed(2)
      );
      const cleanTitle = sanitizeSpacedMiddleDot(title);

      return {
        id,
        legacyAliasIds,
        title: cleanTitle,
        titleZh: cleanTitle,
        x: Number(fx.toFixed(2)),
        y: Number(fy.toFixed(3)),
        z: Number(fz.toFixed(2)),
        camPos: { x: cx, y: cy, z: cz },
        lookAt: {
          x: Number(fx.toFixed(2)),
          y: Number((fy + lookLiftY).toFixed(2)),
          z: Number(fz.toFixed(2)),
        },
        morphology: String(morphology || 'natural_landform'),
        planningTier: String(planningTier || 'natural_wilderness'),
        biome: String(s?.biome || 'highland_meadow'),
        macroZone: String(s?.macroZone || 'alluvial_plain'),
        factionId: String(factionId || 'wayfarer_guild'),
        nearbyHabitatDen: nearbyHabitatDen || findNearestDen(fx, fz),
        outskirtsPropCountNear,
        descriptionZh: sanitizeSpacedMiddleDot(descriptionZh || cleanTitle),
      };
    };

    // 1. Harmonious Royal Capital Continuous Plinth Streetscape
    const imperialCap =
      settlements.find(
        (s) =>
          (s.morphologyId || s.layout?.morphologyId) === URBAN_PLAN_MORPHOLOGY_IDS.IMPERIAL_TERRACED_ACROPOLIS &&
          (s.planningTier || s.layout?.planningTier) === URBAN_PLANNING_TIERS.HIGH_PLANNED
      ) ||
      settlements.find((s) => (s.planningTier || s.layout?.planningTier) === URBAN_PLANNING_TIERS.HIGH_PLANNED) ||
      settlements[0];

    // 2. Capital Gate Outskirts +45m~68m Territory Extension Farming & Heraldic Obelisk Belt
    const capX = imperialCap ? imperialCap.worldPos.x : 238;
    const capZ = imperialCap ? imperialCap.worldPos.z : 396;
    const capCoreR = Number(imperialCap?.footprintRadius || 54);
    const capOutskirtsProp =
      outskirtsProps.find(
        (p) =>
          p.settlementId === imperialCap?.id &&
          Math.hypot(p.x - capX, p.z - capZ) >= 42 &&
          Math.hypot(p.x - capX, p.z - capZ) <= 95
      ) || {
        x: capX + Math.min(64, Math.max(48, capCoreR + 10)),
        z: capZ + 18,
      };
    const capOutskirtsCount = outskirtsProps.filter(
      (p) => Math.hypot(p.x - capX, p.z - capZ) <= capCoreR + 68
    ).length;

    // 3. Southern Ocean Canal Harbor Port City
    const harborCity =
      settlements.find(
        (s) => (s.morphologyId || s.layout?.morphologyId) === URBAN_PLAN_MORPHOLOGY_IDS.CANAL_HARBOR_QUAYSIDE
      ) || settlements[0];
    const southWharf = scenicPlacements.find((p) => p.className === 'SeasideTimberHarborWharf');

    // 4. Dwarven Sunken Foundry Bowl Royal Hold
    const dwarvenFoundry =
      settlements.find(
        (s) => (s.morphologyId || s.layout?.morphologyId) === URBAN_PLAN_MORPHOLOGY_IDS.DWARVEN_SUNKEN_FOUNDRY_BOWL
      ) ||
      settlements.find(
        (s) => (s.morphologyId || s.layout?.morphologyId) === URBAN_PLAN_MORPHOLOGY_IDS.CONCENTRIC_SPIRAL_CITADEL
      ) ||
      settlements[1];

    // 5. Underdeveloped Muddy Double-Rut Frontier Hamlet
    const mudHamlet =
      settlements.find(
        (s) => (s.morphologyId || s.layout?.morphologyId) === URBAN_PLAN_MORPHOLOGY_IDS.UNPLANNED_ORGANIC_HAMLET
      ) || settlements[settlements.length - 1];

    // 6. Galewind Chilei Steppe Nomad Grand Khan Golden Felt-Ger Camp (`neutral_steppe_nomad_khanate`)
    const nomadKhanCamp =
      neutralEnclaves.find(
        (e) => e.className === 'NomadGrandKhanFeltGer' || e.factionId === 'neutral_steppe_nomad_khanate'
      ) || { x: -660, z: -280, factionId: 'neutral_steppe_nomad_khanate', className: 'NomadGrandKhanFeltGer' };

    // 7. Ancient Oak Emerald Druid Living-Root Sanctuary + Nearby 3D Creature Habitat Den
    const druidSanctuary =
      neutralEnclaves.find(
        (e) => e.className === 'DruidLivingRootArchSanctuary' || e.factionId === 'neutral_ancient_oak_druid_circle'
      ) || { x: 860, z: 240, factionId: 'neutral_ancient_oak_druid_circle', className: 'DruidLivingRootArchSanctuary' };

    // 8. Cloudtop Astral Monastic Grotto Cloister + Rotating Bronze Armillary & High-Crag Habitat Den
    const monasticCloister =
      neutralEnclaves.find(
        (e) =>
          e.className === 'CliffsideMonasticGrottoCloister' ||
          e.className === 'AstralAstrolabeStoneTerrace' ||
          e.factionId === 'neutral_astral_monastic_order'
      ) || { x: -560, z: -380, factionId: 'neutral_astral_monastic_order', className: 'CliffsideMonasticGrottoCloister' };

    // 9. Hundred-Herb Marsh Stilted Boardwalk Apothecary Hall + Wetland Creature Habitat Den
    const marshApothecary =
      neutralEnclaves.find(
        (e) =>
          e.className === 'StiltedBoardwalkApothecaryHall' ||
          e.factionId === 'neutral_marsh_apothecary_syndicate'
      ) || { x: 680, z: -90, factionId: 'neutral_marsh_apothecary_syndicate', className: 'StiltedBoardwalkApothecaryHall' };

    // 10. Imperial Highway Triple-Arch Stone Bridge (Bactrian Pack Camel & Grey-Eared Pack Donkey Caravans)
    const archBridge =
      scenicPlacements.find((p) => p.className === 'ImperialTripleArchStoneBridge') ||
      scenicPlacements.find((p) => p.className === 'CrossroadsCoachingInnCourtyard') ||
      { x: -19.7, z: 91.4 };

    // 11. Active Volcano Cinder-Crown Obsidian Citadel (-2.8m Plinth & 28m~55m Frontier Ring)
    const volcanoCitadel =
      hostileSites.find((s) => s.className === 'ObsidianSacrificialCitadel') ||
      { x: 865, z: -594, factionId: 'cinder_crown_cult' };

    // 12. Sunken-Bell Undead Blackmire Mausoleum & Hanging Funeral Bell Tower
    const necropolisSite =
      hostileSites.find((s) => s.className === 'BlightedNecropolisMausoleum') ||
      { x: -159, z: 477, factionId: 'sunken_bell_scourge' };

    const entries = [
      composeEntry({
        id: 'harmonious_royal_capital_streetscape',
        legacyAliasIds: ['high_planned_boulevard'],
        title: '和谐古陶青灰板瓦王都连贯石坪御道与立体街立面',
        rawX: imperialCap ? imperialCap.worldPos.x + 10 : 248,
        rawZ: imperialCap ? imperialCap.worldPos.z + 16 : 412,
        camOffsetX: 24,
        camOffsetZ: 30,
        camLiftY: 16,
        lookLiftY: 4.2,
        morphology:
          imperialCap?.morphologyId ||
          imperialCap?.layout?.morphologyId ||
          URBAN_PLAN_MORPHOLOGY_IDS.IMPERIAL_TERRACED_ACROPOLIS,
        planningTier: URBAN_PLANNING_TIERS.HIGH_PLANNED,
        factionId: imperialCap?.polityId || KINGDOM_POLITY_IDS.MORNINGSTAR,
        outskirtsPropCountNear: capOutskirtsCount,
        descriptionZh: '低饱和古陶暖赭与青灰板瓦统一的皇家王都连贯条石地坪、排水路缘石、铸铁街灯喷泉与公会铁匠钟楼街景。',
      }),
      composeEntry({
        id: 'capital_gate_outskirts_territory_belt',
        legacyAliasIds: ['plain_aqueduct_mustang_herd'],
        title: '王都城门外 +45m~68m 势力延伸耕作与纹章界碑工坊带',
        rawX: capOutskirtsProp.x,
        rawZ: capOutskirtsProp.z,
        camOffsetX: 26,
        camOffsetZ: 28,
        camLiftY: 15,
        lookLiftY: 2.8,
        morphology: 'settlement_outskirts_territory_extension',
        planningTier: URBAN_PLANNING_TIERS.HIGH_PLANNED,
        factionId: imperialCap?.polityId || KINGDOM_POLITY_IDS.MORNINGSTAR,
        outskirtsPropCountNear: capOutskirtsCount,
        descriptionZh: '城门外平滑过渡的压实黄土碎石势力延伸带，错落布置王国纹章界碑、双轮木推车、铁砧淬火槽与粮袋木桶。',
      }),
      composeEntry({
        id: 'canal_harbor_port',
        title: '南部海湾运河海港城、泊岸晒鱼架与远洋帆船灯塔湾',
        rawX: harborCity ? harborCity.worldPos.x : (southWharf?.x ?? 403),
        rawZ: harborCity ? harborCity.worldPos.z : (southWharf?.z ?? 705),
        camOffsetX: 46,
        camOffsetZ: 56,
        camLiftY: 32,
        lookLiftY: 6.5,
        morphology: URBAN_PLAN_MORPHOLOGY_IDS.CANAL_HARBOR_QUAYSIDE,
        planningTier: harborCity?.planningTier || URBAN_PLANNING_TIERS.HIGH_PLANNED,
        factionId: harborCity?.polityId || KINGDOM_POLITY_IDS.MORNINGSTAR,
        descriptionZh: '南部蔚蓝海岸连贯石砌泊岸运河港城，城郊延伸海滩散布木制晒鱼架、龙虾笼铁锚堆、引航灯塔与深水帆船码头。',
      }),
      composeEntry({
        id: 'dwarven_sunken_foundry_hold',
        legacyAliasIds: ['spiral_or_foundry_citadel'],
        title: '矮人下沉锻炉重城连贯玄武石坪与符文火盆疆域带',
        rawX: dwarvenFoundry ? dwarvenFoundry.worldPos.x : -631,
        rawZ: dwarvenFoundry ? dwarvenFoundry.worldPos.z : 100,
        camOffsetX: 50,
        camOffsetZ: 52,
        camLiftY: 36,
        lookLiftY: 8.0,
        morphology:
          dwarvenFoundry?.morphologyId ||
          dwarvenFoundry?.layout?.morphologyId ||
          URBAN_PLAN_MORPHOLOGY_IDS.DWARVEN_SUNKEN_FOUNDRY_BOWL,
        planningTier: URBAN_PLANNING_TIERS.HIGH_PLANNED,
        factionId: dwarvenFoundry?.polityId || KINGDOM_POLITY_IDS.COPPERANVIL,
        descriptionZh: '阶梯下沉式矮人锻炉瓮城与零悬空玄武岩夯石台基，外围延伸矮人符文火盆石柱、矿石推车与重锤铁砧工坊。',
      }),
      composeEntry({
        id: 'underdeveloped_mud_hamlet',
        title: '欠发达无规划泥泞双车辙边村与歪斜木篱柴垛外延带',
        rawX: mudHamlet ? mudHamlet.worldPos.x : 408,
        rawZ: mudHamlet ? mudHamlet.worldPos.z : 459,
        camOffsetX: 26,
        camOffsetZ: 28,
        camLiftY: 17,
        lookLiftY: 3.2,
        morphology: URBAN_PLAN_MORPHOLOGY_IDS.UNPLANNED_ORGANIC_HAMLET,
        planningTier: URBAN_PLANNING_TIERS.UNDERDEVELOPED,
        factionId: mudHamlet?.polityId || KINGDOM_POLITY_IDS.MORNINGSTAR,
        descriptionZh: '随缓坡有机散落的茅草农舍、歪斜木篱笆、辘轳泥水井、劈柴圆木堆与泥泞双车辙乡间土路。',
      }),
      composeEntry({
        id: 'steppe_nomad_grand_khan_camp',
        legacyAliasIds: ['snow_peak_plateau_waterfall'],
        title: '苍风敕勒游牧大汗金帐营地、祈福敖包与双峰商驼草场',
        rawX: nomadKhanCamp.x,
        rawZ: nomadKhanCamp.z,
        camOffsetX: 34,
        camOffsetZ: 36,
        camLiftY: 20,
        lookLiftY: 4.5,
        morphology: nomadKhanCamp.className || 'NomadGrandKhanFeltGer',
        planningTier: 'neutral_enclave_compound',
        factionId: 'neutral_steppe_nomad_khanate',
        descriptionZh: '燕麦白羊毛毡与暗赭织毯构筑的敕勒游牧大汗金帐连贯夯土营盘，外延 22m~38m 牧场散布祈福敖包风马幡、马奶木桶、荒原双峰驮驼与追风驹。',
      }),
      composeEntry({
        id: 'druid_living_sanctuary_and_den',
        legacyAliasIds: ['botanical_forest_and_trail'],
        title: '古橡翡翠德鲁伊活木根拱圣所与林间伴生灵兽三维巢穴',
        rawX: druidSanctuary.x,
        rawZ: druidSanctuary.z,
        camOffsetX: 32,
        camOffsetZ: 34,
        camLiftY: 19,
        lookLiftY: 4.8,
        morphology: druidSanctuary.className || 'DruidLivingRootArchSanctuary',
        planningTier: 'neutral_enclave_compound',
        factionId: 'neutral_ancient_oak_druid_circle',
        descriptionZh: '古橡树盘根拱门、青苔月长石祭坛与草编蜂箱晾药架环绕的德鲁伊活木圣所，毗邻真实落地的野生灵兽自然巢穴。',
      }),
      composeEntry({
        id: 'astral_cliff_monastery_and_den',
        legacyAliasIds: ['royal_griffon_pass_roost'],
        title: '云顶星穹悬崖石窟禅院、青铜浑天仪梵钟与高山岩巢',
        rawX: monasticCloister.x,
        rawZ: monasticCloister.z,
        camOffsetX: 34,
        camOffsetZ: 36,
        camLiftY: 22,
        lookLiftY: 5.5,
        morphology: monasticCloister.className || 'CliffsideMonasticGrottoCloister',
        planningTier: 'neutral_enclave_compound',
        factionId: 'neutral_astral_monastic_order',
        descriptionZh: '嵌于高山岩壁的连贯青石禅院台基、微动画旋转青铜浑天仪与古铜梵钟亭，外围毗邻高山金雕崖巢与雪豹岩穴。',
      }),
      composeEntry({
        id: 'marsh_apothecary_boardwalk_enclave',
        title: '百草泽国悬空木栈药庐、紫铜蒸馏温室与湿地生物巢穴',
        rawX: marshApothecary.x,
        rawZ: marshApothecary.z,
        camOffsetX: 30,
        camOffsetZ: 32,
        camLiftY: 18,
        lookLiftY: 4.2,
        morphology: marshApothecary.className || 'StiltedBoardwalkApothecaryHall',
        planningTier: 'neutral_enclave_compound',
        factionId: 'neutral_marsh_apothecary_syndicate',
        descriptionZh: '-2.6m 深桩入地的连贯防潮杉木栈桥药庐、紫铜曲颈甑炼金台与萤火灯笼，周边环绕河狸木坝与大鲵芦苇潭巢穴。',
      }),
      composeEntry({
        id: 'highway_triple_arch_bridge_caravans',
        legacyAliasIds: ['highway_bridge_inn_caravan'],
        title: '皇家官道三孔石拱桥与双峰驮驼、灰耳驮驴及四国篷车商队',
        rawX: archBridge.x,
        rawZ: archBridge.z,
        camOffsetX: 28,
        camOffsetZ: 30,
        camLiftY: 18,
        lookLiftY: 3.5,
        morphology: 'four_tier_highway_river_crossing',
        planningTier: URBAN_PLANNING_TIERS.HIGH_PLANNED,
        factionId: KINGDOM_POLITY_IDS.MORNINGSTAR,
        allowBridgeOrWharfDeck: true,
        descriptionZh: '四级测地线官道横跨大河的三孔石拱桥，桥头配置指路木碑、拴马饮水槽，桥面通行双峰行商驮驼、灰耳驮驴与四国纹章重篷车。',
      }),
      composeEntry({
        id: 'volcano_cinder_cult_citadel',
        title: '东北活火山烬冠黑曜献祭主堡与 28m~55m 焦岩拒马外延暗域',
        rawX: volcanoCitadel.x,
        rawZ: volcanoCitadel.z,
        camOffsetX: -46,
        camOffsetZ: 48,
        camLiftY: 30,
        lookLiftY: 9.0,
        morphology: 'hostile_obsidian_sacrificial_citadel',
        planningTier: 'hostile_stronghold',
        factionId: 'cinder_crown_cult',
        descriptionZh: '暗红火山灰天幕下 -2.8m 零悬空连贯焦岩台基的四尖塔黑曜献祭主堡，向外 28m~55m 延伸焦石碎砾滩、削尖拒马与黑铁颅骨界桩。',
      }),
      composeEntry({
        id: 'undead_necropolis_miasma',
        legacyAliasIds: ['corsair_skull_cove_labyrinth'],
        title: '亡灵沉钟黑沼哥特陵寝、悬吊丧钟塔与枯沼残碑外延暗域',
        rawX: necropolisSite.x,
        rawZ: necropolisSite.z,
        camOffsetX: 38,
        camOffsetZ: -42,
        camLiftY: 24,
        lookLiftY: 6.5,
        morphology: 'hostile_blighted_necropolis_mausoleum',
        planningTier: 'hostile_stronghold',
        factionId: 'sunken_bell_scourge',
        descriptionZh: '幽冥死雾笼罩的连贯腐石陵寝地坪、微摆悬吊丧钟塔与向外延伸的枯沼腐石残碑、破损战旗与黑铁颅骨界桩。',
      }),
    ];

    const catalogDict = {};
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      catalogDict[entry.id] = entry;
      if (Array.isArray(entry.legacyAliasIds)) {
        for (const aliasId of entry.legacyAliasIds) {
          if (!catalogDict[aliasId]) {
            Object.defineProperty(catalogDict, aliasId, {
              value: entry,
              enumerable: false,
              configurable: true,
            });
          }
        }
      }
    }
    Object.defineProperty(catalogDict, 'list', {
      value: entries,
      enumerable: false,
      configurable: true,
    });
    Object.defineProperty(catalogDict, 'length', {
      value: entries.length,
      enumerable: false,
      configurable: true,
    });
    Object.defineProperty(catalogDict, Symbol.iterator, {
      value: function* iterateCatalog() {
        for (let i = 0; i < entries.length; i++) {
          yield entries[i];
        }
      },
      enumerable: false,
      configurable: true,
    });

    return catalogDict;
  }

  getV15ShowcaseLandmarksCatalog() {
    return this.getV16ShowcaseLandmarksCatalog();
  }

  /**
   * Hails the nearest live road caravan wagon or grey-eared pack donkey merchant train.
   */
  hailNearbyConvoy(playerPosition = this._playerPos, maxRadius = 10.0) {
    const pos = playerPosition || {
      x: this._focusX,
      y: this.getWalkableY(this._focusX, this._focusZ),
      z: this._focusZ,
    };
    if (this.liveCaravanDirector && typeof this.liveCaravanDirector.hailNearbyConvoy === 'function') {
      return this.liveCaravanDirector.hailNearbyConvoy(pos, maxRadius);
    }
    return { ok: false, reason: 'CARAVAN_DIRECTOR_DISABLED' };
  }

  /**
   * Purchases or hires a transport mount (`travel_horse`, `pack_donkey`, `caravan_mule`, `highland_draft_yak_ox`)
   * from a hailed roadside caravan or Trade Guild Waystation.
   */
  hireOrPurchaseTransportBeast(beastType, partyState = {}, options = {}) {
    if (
      this.liveCaravanDirector &&
      typeof this.liveCaravanDirector.hireOrPurchaseTransportBeast === 'function'
    ) {
      return this.liveCaravanDirector.hireOrPurchaseTransportBeast(beastType, partyState, options);
    }
    return executeTransportBeastHireOrPurchase(beastType, partyState, options);
  }

  tradeSpecialtyWithConvoy(convoyId, itemId, quantity = 1, partyState = {}) {
    if (
      this.liveCaravanDirector &&
      typeof this.liveCaravanDirector.tradeSpecialtyWithConvoy === 'function'
    ) {
      return this.liveCaravanDirector.tradeSpecialtyWithConvoy(convoyId, itemId, quantity, partyState);
    }
    return { ok: false, reason: 'CARAVAN_DIRECTOR_DISABLED' };
  }

  getLiveCaravanTrafficSnapshot() {
    return this.liveCaravanDirector && typeof this.liveCaravanDirector.getTrafficSnapshot === 'function'
      ? this.liveCaravanDirector.getTrafficSnapshot()
      : { convoys: [], activeAmbushes: [] };
  }

  /**
   * Queries all currently active road faction patrol standoffs & skirmishes where Four-Kingdom
   * royal road patrols or neutral caravan escorts are clashing with Five-Dark-Domain hostile patrols.
   */
  getActiveRoadPatrolSkirmishes(centerPos = null, maxRadiusM = Infinity) {
    if (!this.worldPop && this.continentPopulation) {
      this.worldPop = this.continentPopulation;
    }

    const out = [];
    const seenIds = new Set();

    // 1. Primary source: CorrelatedNpcAndEnemyGenerator3D Dynamic Road Patrol Skirmish Solver
    let solverSkirmishes = [];
    try {
      if (typeof this.worldPop?.getActiveRoadSkirmishes === 'function') {
        solverSkirmishes = this.worldPop.getActiveRoadSkirmishes() || [];
      } else if (typeof this.worldPop?.getActiveRoadPatrolSkirmishes === 'function') {
        solverSkirmishes = this.worldPop.getActiveRoadPatrolSkirmishes() || [];
      }
      if (solverSkirmishes.length === 0 && this.worldPop?.patrolSolver) {
        this.worldPop.patrolSolver._updateDynamicPatrolSkirmishes?.(0.016);
        solverSkirmishes = this.worldPop.patrolSolver.getActiveRoadSkirmishes?.() || [];
      }
    } catch (_skirmishReadErr) {
      solverSkirmishes = [];
    }

    for (let i = 0; i < solverSkirmishes.length; i++) {
      const sk = solverSkirmishes[i];
      if (!sk || !sk.skirmishId || seenIds.has(sk.skirmishId)) continue;
      seenIds.add(sk.skirmishId);
      const bx = Number(sk.battleCenter?.x ?? sk.x ?? 0);
      const bz = Number(sk.battleCenter?.z ?? sk.z ?? 0);
      const by = Number.isFinite(Number(sk.battleCenter?.y ?? sk.y))
        ? Number(sk.battleCenter?.y ?? sk.y)
        : this.getWalkableY(bx, bz);
      out.push({
        ...sk,
        x: bx,
        y: by,
        z: bz,
        battleCenter: { x: bx, y: by, z: bz },
        playerReinforcementPromptZh: sanitizeSpacedMiddleDot(
          sk.playerReinforcementPromptZh ||
            `支援【${sk.friendlySquadTitleZh || '护路巡逻队'}】迎击【${sk.hostileSquadTitleZh || '暗域游骑'}】`
        ),
      });
    }

    // 2. Secondary bridge: FactionWorldSimulator 3D road patrol squads currently in 'skirmishing' state
    const simSquads = this.factionSimulator?.patrolSquads || [];
    const hostileSites = this.hostileDomainDirector?.sites || [];
    for (let i = 0; i < simSquads.length; i++) {
      const sq = simSquads[i];
      if (!sq || !sq.active || sq.state !== 'skirmishing') continue;
      const synId = `sim_patrol_skirmish_${sq.id}`;
      if (seenIds.has(synId)) continue;
      seenIds.add(synId);

      let nearHostile = null;
      let bestHD = Infinity;
      for (let h = 0; h < hostileSites.length; h++) {
        const hs = hostileSites[h];
        const hd = Math.hypot((hs.x || 0) - sq.x, (hs.z || 0) - sq.z);
        if (hd < bestHD) {
          bestHD = hd;
          nearHostile = hs;
        }
      }
      const sy = Number.isFinite(Number(sq.y)) ? Number(sq.y) : this.getWalkableY(sq.x, sq.z);
      const hostileFactionId = nearHostile?.factionId || 'cinder_crown_cult';
      const hostileTitleZh = sanitizeSpacedMiddleDot(nearHostile?.nameZh || '敌对边境掠袭队');
      const friendlyTitleZh = sanitizeSpacedMiddleDot(sq.nameZh || sq.label || sq.id);
      out.push({
        skirmishId: synId,
        source: 'faction_simulator',
        state: 'active_skirmish',
        friendlySquadId: sq.id,
        friendlySquadType: sq.archetype || 'royal_road_patrol',
        friendlyFactionId: sq.factionId || 'kingdom_morningstar',
        friendlyFactionNameZh: sanitizeSpacedMiddleDot(sq.factionNameZh || sq.factionId || '护路同盟'),
        friendlySquadTitleZh: friendlyTitleZh,
        hostileSquadId: nearHostile?.id || `hostile_raider_${sq.id}`,
        hostileFactionId,
        hostileFactionNameZh: hostileTitleZh,
        hostileSquadTitleZh: hostileTitleZh,
        dangerTier: 3,
        x: Number(sq.x.toFixed(2)),
        y: Number(sy.toFixed(2)),
        z: Number(sq.z.toFixed(2)),
        battleCenter: {
          x: Number(sq.x.toFixed(2)),
          y: Number(sy.toFixed(2)),
          z: Number(sq.z.toFixed(2)),
        },
        distanceM: 12.0,
        friendlyMoralePct: 82,
        hostileMoralePct: 78,
        canPlayerIntervene: true,
        playerReinforcementPromptZh: `支援【${friendlyTitleZh}】迎击【${hostileTitleZh}】`,
      });
    }

    if (
      centerPos &&
      typeof centerPos === 'object' &&
      Number.isFinite(Number(centerPos.x)) &&
      Number.isFinite(Number(centerPos.z))
    ) {
      const cx = Number(centerPos.x);
      const cz = Number(centerPos.z);
      const maxR = Number.isFinite(Number(maxRadiusM)) ? Number(maxRadiusM) : Infinity;
      const filtered = [];
      for (let i = 0; i < out.length; i++) {
        const item = out[i];
        const distToCenter = Math.hypot(item.battleCenter.x - cx, item.battleCenter.z - cz);
        if (distToCenter <= maxR) {
          filtered.push({
            ...item,
            playerDistanceM: Number(distToCenter.toFixed(2)),
          });
        }
      }
      filtered.sort((a, b) => a.playerDistanceM - b.playerDistanceM);
      return filtered;
    }

    return out;
  }

  /**
   * Reinforces and resolves the nearest active road patrol skirmish around `playerPos`,
   * awarding friendly Kingdom / Neutral faction reputation, gold bounty, and commendation seal.
   */
  assistNearestPatrolSkirmish(playerPos = this._playerPos, partyContext = {}) {
    if (!this.worldPop && this.continentPopulation) {
      this.worldPop = this.continentPopulation;
    }

    const resolvedPos =
      playerPos && typeof playerPos === 'object' && Number.isFinite(Number(playerPos.x))
        ? { x: Number(playerPos.x), y: Number(playerPos.y || 0), z: Number(playerPos.z || 0) }
        : this._playerPos && Number.isFinite(Number(this._playerPos.x))
          ? { x: Number(this._playerPos.x), y: Number(this._playerPos.y || 0), z: Number(this._playerPos.z || 0) }
          : { x: this._focusX, y: this.getWalkableY(this._focusX, this._focusZ), z: this._focusZ };

    const mergedContext =
      partyContext && typeof partyContext === 'object'
        ? partyContext
        : {};
    if (!mergedContext.playerPos) {
      mergedContext.playerPos = resolvedPos;
    }

    // 1. Check nearest skirmish across both solver and 3D faction simulator
    const candidates = this.getActiveRoadPatrolSkirmishes(resolvedPos, Infinity);
    const nearest = candidates[0] || null;

    if (nearest && nearest.source === 'faction_simulator') {
      const simRes = this.interactWithPatrol(nearest.friendlySquadId, 'assist', mergedContext);
      const repGain = Number(simRes?.reputationDelta ?? 35);
      const goldReward = Number(simRes?.goldReward ?? 85);
      if (typeof mergedContext.gold === 'number') {
        mergedContext.gold += goldReward;
      }
      if (!mergedContext.factionReputation || typeof mergedContext.factionReputation !== 'object') {
        mergedContext.factionReputation = {};
      }
      mergedContext.factionReputation[nearest.friendlyFactionId] =
        (Number(mergedContext.factionReputation[nearest.friendlyFactionId]) || 0) + repGain;
      return {
        success: true,
        skirmishId: nearest.skirmishId,
        outcome: 'player_assisted_victory',
        assistedSquadId: nearest.friendlySquadId,
        assistedSquadType: nearest.friendlySquadType,
        assistedFactionId: nearest.friendlyFactionId,
        assistedFactionNameZh: nearest.friendlyFactionNameZh,
        assistedSquadTitleZh: nearest.friendlySquadTitleZh,
        routedHostileSquadId: nearest.hostileSquadId,
        routedHostileFactionId: nearest.hostileFactionId,
        routedHostileSquadTitleZh: nearest.hostileSquadTitleZh,
        battleCenter: { ...nearest.battleCenter },
        playerDistanceM: nearest.playerDistanceM ?? 0,
        reputationDelta: repGain,
        goldReward,
        messageZh: sanitizeSpacedMiddleDot(
          `你率队驰援【${nearest.friendlySquadTitleZh}】，击退了【${nearest.hostileSquadTitleZh}】！获得 ${nearest.friendlyFactionNameZh} 声望 +${repGain}，赏金 +${goldReward} 金币。`
        ),
      };
    }

    if (typeof this.worldPop?.assistPatrolSkirmish === 'function') {
      try {
        const targetKey = nearest?.skirmishId || resolvedPos;
        const res = this.worldPop.assistPatrolSkirmish(targetKey, mergedContext);
        if (res?.success && res.assistedFactionId && typeof this.factionSimulator?.modifyReputation === 'function') {
          try {
            this.factionSimulator.modifyReputation(res.assistedFactionId, Number(res.reputationDelta || 30));
          } catch (_repSyncErr) {
            // Ignore if polity ID is external to 10-faction table
          }
        }
        if (res && typeof res === 'object') {
          return {
            ...res,
            playerDistanceM: nearest?.playerDistanceM ?? 0,
            messageZh: sanitizeSpacedMiddleDot(res.messageZh || ''),
          };
        }
      } catch (_assistErr) {
        // Fallback below
      }
    }

    return {
      success: false,
      reason: 'no_active_road_skirmish',
      messageZh: '当前道路视野内暂无正在交锋的巡逻遭遇战。',
    };
  }

  /* ==========================================================================
   * Full-Continent [-88..87] Chunk Domain Extension for ChunkStreamer3D
   * ======================================================================== */

  _installContinentChunkDomainExtension() {
    if (!this.chunkStreamer || this.chunkStreamer._continentDomainExtended) return;
    const cs = this.chunkStreamer;

    cs._refreshStreamingWindow = (centerCx, centerCz) => {
      const unloadR = cs.unloadRadius;
      for (const [key, rec] of cs.loadedChunks.entries()) {
        const dx = Math.abs(rec.cx - centerCx);
        const dz = Math.abs(rec.cz - centerCz);
        if (dx > unloadR || dz > unloadR) {
          cs.unloadChunk(key);
        }
      }

      const r = cs.renderRadius;
      cs.pendingQueue = (cs.pendingQueue || []).filter((item) => {
        const keep = Math.abs(item.cx - centerCx) <= r && Math.abs(item.cz - centerCz) <= r;
        if (!keep) cs.pendingSet?.delete?.(item.key);
        return keep;
      });

      for (let dz = -r; dz <= r; dz++) {
        for (let dx = -r; dx <= r; dx++) {
          const cx = centerCx + dx;
          const cz = centerCz + dz;
          if (
            cx < MIN_CONTINENT_CHUNK_IDX ||
            cx > MAX_CONTINENT_CHUNK_IDX ||
            cz < MIN_CONTINENT_CHUNK_IDX ||
            cz > MAX_CONTINENT_CHUNK_IDX
          ) {
            continue;
          }
          const key = `${cx},${cz}`;
          if (cs.loadedChunks.has(key) || cs.pendingSet.has(key) || cs._asyncDispatchedKeys?.has?.(key)) continue;
          cs.pendingSet.add(key);
          cs.pendingQueue.push({ cx, cz, key, distSq: dx * dx + dz * dz });
        }
      }

      cs.pendingQueue.sort((a, b) => a.distSq - b.distSq);
    };

    const origPrimeInitial = cs.primeInitialChunks.bind(cs);
    cs._continentPrimeInitialChunks = (wx = 0, wz = 0, reqRadius = undefined, primeOptions = undefined) => {
      const numX = Number(wx) || 0;
      const numZ = Number(wz) || 0;
      const rawCx = Math.floor(numX / CHUNK_SPAN_M);
      const rawCz = Math.floor(numZ / CHUNK_SPAN_M);
      if (rawCx >= -30 && rawCx <= 29 && rawCz >= -30 && rawCz <= 29) {
        return origPrimeInitial(wx, wz, reqRadius, primeOptions);
      }

      const isObjArg = typeof reqRadius === 'object' && reqRadius !== null;
      const resolvedR = isObjArg ? 2 : Math.max(1, Number(reqRadius ?? 2));
      const centerCx = clamp(rawCx, MIN_CONTINENT_CHUNK_IDX, MAX_CONTINENT_CHUNK_IDX);
      const centerCz = clamp(rawCz, MIN_CONTINENT_CHUNK_IDX, MAX_CONTINENT_CHUNK_IDX);
      cs._focusX = numX;
      cs._focusZ = numZ;
      cs._lastCenterCx = centerCx;
      cs._lastCenterCz = centerCz;

      const immR = Math.min(cs.renderRadius, Math.max(1, resolvedR));
      const coords = [];
      for (let dz = -immR; dz <= immR; dz++) {
        for (let dx = -immR; dx <= immR; dx++) {
          const cx = centerCx + dx;
          const cz = centerCz + dz;
          if (
            cx < MIN_CONTINENT_CHUNK_IDX ||
            cx > MAX_CONTINENT_CHUNK_IDX ||
            cz < MIN_CONTINENT_CHUNK_IDX ||
            cz > MAX_CONTINENT_CHUNK_IDX
          ) {
            continue;
          }
          coords.push({ cx, cz, d2: dx * dx + dz * dz });
        }
      }
      coords.sort((a, b) => a.d2 - b.d2);
      for (let i = 0; i < coords.length; i++) {
        cs.buildChunkNow(coords[i].cx, coords[i].cz);
      }
      cs._refreshStreamingWindow(centerCx, centerCz);
      cs._primedInitial = true;
      return cs.loadedChunks.size;
    };
    cs.primeInitialChunks = cs._continentPrimeInitialChunks;

    const origUpdate = cs.update.bind(cs);
    cs.update = (arg0, arg1, arg2, arg3) => {
      let fx = cs._focusX ?? 0;
      let fz = cs._focusZ ?? 0;
      let dt = 0.016;
      let elapsed = null;

      if (arg0 && typeof arg0 === 'object' && typeof arg0.x === 'number') {
        fx = arg0.x;
        fz = arg0.z ?? 0;
        if (typeof arg1 === 'number') dt = arg1;
        if (typeof arg2 === 'number') elapsed = arg2;
      } else if (typeof arg0 === 'number' && typeof arg1 === 'number') {
        fx = arg0;
        fz = arg1;
        if (typeof arg2 === 'number') dt = arg2;
        if (typeof arg3 === 'number') elapsed = arg3;
      } else if (typeof arg0 === 'number') {
        dt = arg0;
      }

      const rawCx = Math.floor(fx / CHUNK_SPAN_M);
      const rawCz = Math.floor(fz / CHUNK_SPAN_M);
      if (rawCx >= -30 && rawCx <= 29 && rawCz >= -30 && rawCz <= 29) {
        return origUpdate(arg0, arg1, arg2, arg3);
      }

      const stepDt = clamp(Number(dt) || 0.016, 0.001, 0.1);
      cs._elapsed = elapsed !== null ? elapsed : (cs._elapsed || 0) + stepDt;
      cs._focusX = fx;
      cs._focusZ = fz;

      if (!cs._primedInitial) {
        cs._continentPrimeInitialChunks(fx, fz, cs.fastBoot ? 1 : Math.min(2, cs.renderRadius));
      } else {
        const cx = clamp(rawCx, MIN_CONTINENT_CHUNK_IDX, MAX_CONTINENT_CHUNK_IDX);
        const cz = clamp(rawCz, MIN_CONTINENT_CHUNK_IDX, MAX_CONTINENT_CHUNK_IDX);
        if (cx !== cs._lastCenterCx || cz !== cs._lastCenterCz) {
          cs._lastCenterCx = cx;
          cs._lastCenterCz = cz;
          cs._refreshStreamingWindow(cx, cz);
        }

        const sliceStart = typeof performance !== 'undefined' ? performance.now() : 0;
        const budgetMs = cs.frameBudgetMs ?? 12.0;
        let builtThisFrame = 0;
        while (builtThisFrame < cs.maxChunksPerFrame && cs.pendingQueue.length > 0) {
          const next = cs.pendingQueue.shift();
          cs.pendingSet.delete(next.key);
          if (!cs.loadedChunks.has(next.key)) {
            cs.buildChunkNow(next.cx, next.cz);
            builtThisFrame++;
            if (typeof performance !== 'undefined' && performance.now() - sliceStart >= budgetMs) {
              break;
            }
          }
        }
      }

      if (cs.waterMaterial?.uniforms?.uTime) {
        cs.waterMaterial.uniforms.uTime.value = cs._elapsed;
      }
      if (cs.microFoliage && typeof cs.microFoliage.update === 'function') {
        cs.microFoliage.update(cs._elapsed);
      }
      if (typeof cs._updateAnimatedProps === 'function') {
        cs._updateAnimatedProps(stepDt, cs._elapsed);
      }
    };

    cs._continentDomainExtended = true;
  }

  /**
   * Synchronizes Four-Season & 8-State Weather visuals (<0.4ms GPU uniform + instanced crown tint)
   * across the Far-Horizon Mountain Skirt and Procedural Roadside landmarks.
   */
  setSeasonAndWeatherVisuals({
    seasonId = this._seasonVisualState.seasonId,
    snowAccumulation = this._seasonVisualState.snowAccumulation,
    wetness = this._seasonVisualState.wetness,
    fogColor = null,
  } = {}) {
    this._seasonVisualState = {
      seasonId,
      snowAccumulation: Number(snowAccumulation) || 0,
      wetness: Number(wetness) || 0,
      fogColor,
    };
    let horizonRes = null;
    if (this.horizonSkirt && typeof this.horizonSkirt.setSeasonAndWeatherVisuals === 'function') {
      horizonRes = this.horizonSkirt.setSeasonAndWeatherVisuals({
        seasonId,
        snowAccumulation,
        wetness,
        fogColor,
      });
    }
    if (
      this.proceduralRoadside &&
      typeof this.proceduralRoadside.setSeasonAndWeatherVisuals === 'function'
    ) {
      this.proceduralRoadside.setSeasonAndWeatherVisuals({
        seasonId,
        snowAccumulation,
        wetness,
      });
    }
    return horizonRes || { ...this._seasonVisualState };
  }

  setSeason(seasonId) {
    return this.setSeasonAndWeatherVisuals({ seasonId });
  }

  _collectLoadedSettlementIds() {
    const idSet = new Set();
    if (this.kingdomDirector?.loadedInstances) {
      for (const id of this.kingdomDirector.loadedInstances.keys()) {
        idSet.add(id);
      }
    }
    if (this.loadedComplexes) {
      for (const id of this.loadedComplexes.keys()) {
        idSet.add(id);
      }
    }
    // Always suppress FarHorizonTerrainSkirt3D procedural grey bastion walls & brown watchtowers on all 5 L0 hubs
    for (const hSpec of GRAND_HUB_ANCHOR_LIST) {
      idSet.add(hSpec.hubId);
      for (const legId of hSpec.legacyIds || []) {
        idSet.add(legId);
      }
    }
    for (const aliasKey of Object.keys(LEGACY_HUB_ANCHOR_ALIASES || {})) {
      idSet.add(aliasKey);
    }
    const liveL0 = this._resolveLiveL0HubCenters(this.macroGraph);
    if (liveL0.length > 0) {
      const checkLists = [
        this.horizonSkirt?._citySkylineRecords,
        this.macroGraph?.neutralFactionEnclaves,
        typeof this.macroGraph?.getMacroSettlementPlacements === 'function'
          ? this.macroGraph.getMacroSettlementPlacements()
          : this.macroGraph?.macroSettlementPlacements,
        this.macroGraph?.hostileFactionDomains,
        this.kingdomDirector?.settlements,
        this.hostileDomainDirector?.sites,
      ];
      for (const list of checkLists) {
        if (!Array.isArray(list)) continue;
        for (let i = 0; i < list.length; i++) {
          const item = list[i];
          if (!item) continue;
          const itemId = item.id || item.siteId || item.enclaveId || item.hubId;
          if (!itemId) continue;
          const ix = Number(item.x ?? item.centerX ?? item.worldPos?.x);
          const iz = Number(item.z ?? item.centerZ ?? item.worldPos?.z);
          if (Number.isFinite(ix) && Number.isFinite(iz) && this._isInsideAnyLiveL0HubSuppressionZone(ix, iz, 12.0)) {
            idSet.add(itemId);
          }
        }
      }
    }
    return Array.from(idSet);
  }

  /**
   * Real-time Settings API for Distant Horizons Stepped Voxel Column Quad-Ring LOD Renderer.
   * Supports renderDistanceChunks in 12..64 (default 48 => 768m radius) and lodQuality in 'low'|'medium'|'high'|'ultra'.
   */
  setDistantHorizonsConfig({
    enabled = undefined,
    renderDistanceChunks = undefined,
    lodQuality = undefined,
    showDistantTreesAndCities = undefined,
    deferQueue = false,
  } = {}) {
    this.applyExpandedCameraBounds(this.cameraController);
    if (!this.horizonSkirt || typeof this.horizonSkirt.setDistantHorizonsConfig !== 'function') {
      return null;
    }
    if (typeof this.horizonSkirt.syncLoadedSettlementIds === 'function') {
      this.horizonSkirt.syncLoadedSettlementIds(this._collectLoadedSettlementIds());
    }
    const patch = { deferQueue };
    if (enabled !== undefined) patch.enabled = enabled;
    if (renderDistanceChunks !== undefined) patch.renderDistanceChunks = renderDistanceChunks;
    if (lodQuality !== undefined) patch.lodQuality = lodQuality;
    if (showDistantTreesAndCities !== undefined) {
      patch.showDistantTreesAndCities = showDistantTreesAndCities;
    }
    const cfg = this.horizonSkirt.setDistantHorizonsConfig(patch);
    this._raycastCacheDirty = true;
    return cfg;
  }

  getDistantHorizonsConfig() {
    if (this.horizonSkirt && typeof this.horizonSkirt.getDistantHorizonsConfig === 'function') {
      return this.horizonSkirt.getDistantHorizonsConfig();
    }
    return {
      ...DISTANT_HORIZONS_DEFAULT_CONFIG,
      viewDistanceMeters: DISTANT_HORIZONS_DEFAULT_CONFIG.renderDistanceChunks * CHUNK_SPAN_M,
    };
  }

  getDistantHorizonsStats() {
    if (this.horizonSkirt && typeof this.horizonSkirt.getDistantHorizonsStats === 'function') {
      return this.horizonSkirt.getDistantHorizonsStats();
    }
    return {
      enabled: false,
      renderDistanceChunks: 0,
      viewDistanceMeters: 0,
      lodQuality: 'high',
      activeLodChunks: 0,
      totalTriangles: 0,
    };
  }

  flushImmediateAround(wx = this._focusX, wz = this._focusZ) {
    this.spatialHeightCache?.notifyChunkLoadChanged();
    let fx = this._focusX;
    let fz = this._focusZ;
    if (wx && typeof wx === 'object') {
      fx = Number(wx.x ?? this._focusX) || 0;
      fz = Number(wx.z ?? this._focusZ) || 0;
    } else {
      fx = Number.isFinite(Number(wx)) ? Number(wx) : this._focusX;
      fz = Number.isFinite(Number(wz)) ? Number(wz) : this._focusZ;
    }
    if (!this.horizonSkirt || typeof this.horizonSkirt.flushImmediateAround !== 'function') {
      return null;
    }
    if (typeof this.horizonSkirt.syncLoadedSettlementIds === 'function') {
      this.horizonSkirt.syncLoadedSettlementIds(this._collectLoadedSettlementIds());
    }
    const stats = this.horizonSkirt.flushImmediateAround(
      fx,
      fz,
      this.chunkStreamer?.loadedChunks || null,
      this.chunkStreamer?.renderRadius || this.renderRadius
    );
    this._raycastCacheDirty = true;
    return stats;
  }

  sampleKingdomAndBiomeAt(wx, wz) {
    if (this.macroGraph && typeof this.macroGraph.sampleKingdomAndBiomeAt === 'function') {
      return this.macroGraph.sampleKingdomAndBiomeAt(wx, wz);
    }
    return null;
  }

  getProceduralKingdomSettlements() {
    return this.kingdomDirector ? this.kingdomDirector.settlements.slice() : [];
  }

  getLoadedSettlementGuildHalls(options = {}) {
    if (this.kingdomDirector && typeof this.kingdomDirector.getLoadedSettlementGuildHalls === 'function') {
      return this.kingdomDirector.getLoadedSettlementGuildHalls(options);
    }
    return getLoadedSettlementGuildHalls(this.kingdomDirector, options);
  }

  /**
   * Synchronizes the Global Dynamic Anti-Clipping Exclusion Matrix across:
   *   1) All Far-Distance 8-Morphology Kingdom Settlements & Loaded Building AABBs
   *   2) Canonical & Four-Kingdom 3D Adventurers Guild Halls
   *   3) 3D Master Blacksmith Forges
   *   4) 3D Sword Coast Trade Guild Waystations & Caravan Loading Bays
   *   5) Homestead Compounds (including all 7 facilities incl. Stable & Fodder Paddock)
   *   6) 12 Outdoor Stone-Kiln Cookhouses & All 7-Class Grounded Regional Fishing Piers
   *   7) 18 Causal Roadside & Scenic Architecture Landmarks (Bridges, Lighthouses, Harbor Wharves, Inns, Tollgates, Aqueducts, Windmills, Alpine Cabins)
   *   8) 16 Hostile Dark Strongholds, Siege Encampments & Highway Ambush Roadblocks
   *   9) 20 Wilderness Encounter Arenas & 100m-Class Ancient Grand Battlegrounds
   * Pushing unified zones to ChunkStreamer3D, InstancedMicroFoliage3D.setDynamicArenaExclusionZones,
   * and ContinuousHorizonAndRoadside3D (FarHorizonTerrainSkirt3D.setDynamicArenaExclusions).
   */
  syncDynamicWorldExclusionZones(extraArenaZones = null) {
    if (Array.isArray(extraArenaZones)) {
      this._extraDynamicArenaExclusionZones = extraArenaZones.slice();
    }

    const byId = new Map();
    const horizonById = new Map();
    const addZone = (z, includeInHorizon = true) => {
      if (!z) return;
      const key = String(z.id || `zone_${byId.size}`);
      const entry = { ...z, id: key };
      if (!byId.has(key)) {
        byId.set(key, entry);
      }
      if (includeInHorizon && !horizonById.has(key)) {
        horizonById.set(key, entry);
      }
    };

    // 0. Live L0 Fixed Core Hubs (185m Freeport / 130m 4 Royal Capitals) - suppresses wild trees, foliage & horizon skylines
    for (const l0 of this._resolveLiveL0HubCenters(this.macroGraph)) {
      addZone({
        id: `dyn_l0_hub_core_${l0.hubId}`,
        cx: l0.x,
        cz: l0.z,
        radius: l0.suppressionRadiusM,
        pad: 2.0,
      });
    }

    const highTown = this.getLocationById('anchor_high_town') || { x: 168, y: 7.0, z: -96 };

    // 1. Canonical 3D Adventurers Guild Halls
    for (const gp of getGuildBranchWorldPlacements() || []) {
      const isHigh = gp.branchId === 'anchor_high_town' && Math.abs(gp.worldPos?.x || 0) < 60;
      const wx = isHigh ? highTown.x + (gp.worldPos?.x || 0) : (gp.worldPos?.x ?? 26.0);
      const wz = isHigh ? highTown.z + (gp.worldPos?.z || 0) : (gp.worldPos?.z ?? 25.0);
      addZone({
        id: `dyn_guild_${gp.placementId || gp.branchId}`,
        minX: wx - 8.2,
        minZ: wz - 7.6,
        maxX: wx + 8.2,
        maxZ: wz + 10.2,
        pad: 0.85,
      });
    }

    // 2A. Stable Continent-Wide Far-Distance 8-Morphology Settlement Envelopes for Horizon LOD
    if (this.kingdomDirector && Array.isArray(this.kingdomDirector.settlements)) {
      for (const sp of this.kingdomDirector.settlements) {
        if (!sp?.id || !sp?.worldPos) continue;
        const envKey = `dyn_settle_env_${sp.id}`;
        horizonById.set(envKey, {
          id: envKey,
          cx: sp.worldPos.x,
          cz: sp.worldPos.z,
          radius: Number(sp.footprintRadius || 42),
          pad: 2.0,
        });
      }
    }

    // 2B. Loaded Four-Kingdom Settlement Building & 3D Guild Hall AABBs (Near-Field MicroFoliage & ChunkStreamer)
    for (const gh of this.getLoadedSettlementGuildHalls() || []) {
      if (gh?.aabb && Number.isFinite(gh.aabb.minX)) {
        addZone({
          id: `dyn_settle_guild_${gh.id || gh.settlementId}`,
          minX: gh.aabb.minX - 1.2,
          minZ: gh.aabb.minZ - 1.2,
          maxX: gh.aabb.maxX + 1.2,
          maxZ: gh.aabb.maxZ + 2.4,
          pad: 0.75,
        }, false);
      } else if (gh?.worldPos) {
        addZone({
          id: `dyn_settle_guild_${gh.id || gh.settlementId}`,
          cx: gh.worldPos.x,
          cz: gh.worldPos.z,
          radius: 9.5,
          pad: 0.75,
        }, false);
      }
    }
    if (this.kingdomDirector) {
      for (const rec of this.kingdomDirector.loadedInstances.values()) {
        const sp = rec?.spec;
        if (!sp?.id) continue;
        const boxes = getLoadedSettlementExclusionBoxes(this.kingdomDirector, { settlementId: sp.id }) || [];
        for (let i = 0; i < boxes.length; i++) {
          const box = boxes[i];
          if (!box) continue;
          const w = Number(box.maxX) - Number(box.minX);
          const d = Number(box.maxZ) - Number(box.minZ);
          if (!Number.isFinite(w) || !Number.isFinite(d) || w <= 0.15 || d <= 0.15) continue;
          if (
            w * d > MAX_SINGLE_BUILDING_AABB_AREA_SQM ||
            box.category === 'perimeter_envelope' ||
            box.category === 'settlement_bounds' ||
            box.role === 'plaza_paving'
          ) {
            continue;
          }
          addZone({
            id: `dyn_kbox_${box.id || `${sp.id}_${i}`}`,
            minX: box.minX,
            minZ: box.minZ,
            maxX: box.maxX,
            maxZ: box.maxZ,
            pad: 0.45,
          }, false);
        }
      }
    }

    // 3. 3D Master Blacksmith Forges (both grounded catalog & raw exclusion boxes)
    for (const fg of this._groundedBlacksmithForges || []) {
      if (fg?.groundedExclusionAabb) addZone(fg.groundedExclusionAabb);
    }
    for (const fz of getBlacksmithForgeExclusionZones() || []) {
      if (fz) addZone({ ...fz, pad: fz.pad ?? 0.85 });
    }

    // 4. 3D Sword Coast Trade Guild Waystations & Caravan Loading Bays
    for (const ws of this._groundedTradeWaystations || []) {
      if (ws?.groundedExclusionAabb) addZone(ws.groundedExclusionAabb);
    }

    // 5. Homestead Compounds (including all 7 perimeter facilities + Stable & Fodder Paddock)
    for (const hs of HOMESTEAD_SITES || []) {
      addZone({
        id: `dyn_homestead_${hs.id}`,
        minX: hs.x - 12.2,
        minZ: hs.z - 10.6,
        maxX: hs.x + 12.6,
        maxZ: hs.z + 10.6,
        pad: 0.65,
      });
    }

    // 6. 12 Outdoor Stone-Kiln Cookhouse Pavilions & All 7-Class Grounded Regional Fishing Piers
    for (const cs of COOKING_STATIONS || []) {
      addZone({
        id: `dyn_cookhouse_${cs.id}`,
        minX: cs.x - 2.6,
        minZ: cs.z - 2.6,
        maxX: cs.x + 2.6,
        maxZ: cs.z + 2.6,
        pad: 0.45,
      });
    }
    for (const fs of this._groundedFishingPierSpots || FISHING_SPOTS || []) {
      addZone({
        id: `dyn_fishpier_${fs.id}`,
        cx: fs.x,
        cz: fs.z,
        radius: fs.deckRadiusM || 3.6,
        pad: 0.45,
      });
    }

    // 7. 18 Causal Scenic Architecture Landmarks (Bridges, Lighthouses, Wharves, Inns, Tollgates, Aqueducts, Windmills, Alpine Cabins)
    if (this.scenicArchitectureDirector && typeof this.scenicArchitectureDirector.getExclusionZones === 'function') {
      for (const sz of this.scenicArchitectureDirector.getExclusionZones() || []) {
        addZone({
          id: `dyn_scenic_${sz.id}`,
          minX: sz.minX,
          minZ: sz.minZ,
          maxX: sz.maxX,
          maxZ: sz.maxZ,
          pad: 0.75,
        });
      }
    }

    // 8. 16 Hostile Dark Strongholds, Siege Encampments & Highway Ambush Roadblocks
    if (this.hostileDomainDirector && typeof this.hostileDomainDirector.getExclusionZones === 'function') {
      for (const hz of this.hostileDomainDirector.getExclusionZones() || []) {
        addZone({
          id: `dyn_hostile_${hz.id || hz.siteId}`,
          minX: hz.minX,
          minZ: hz.minZ,
          maxX: hz.maxX,
          maxZ: hz.maxZ,
          pad: 0.95,
        });
      }
    }

    // 8B. 18 Neutral Faction Enclave Compounds (Connected Terraces & Boardwalks) + 24 Wild Creature 3D Habitat Dens
    if (this.neutralEnclaveDirector && typeof this.neutralEnclaveDirector.getExclusionBoxes === 'function') {
      const neutralBoxes = this.neutralEnclaveDirector.getExclusionBoxes() || [];
      for (let i = 0; i < neutralBoxes.length; i++) {
        const nb = neutralBoxes[i];
        if (!nb) continue;
        addZone({
          id: `dyn_neutral_${nb.id || nb.siteId || i}`,
          minX: nb.minX,
          minZ: nb.minZ,
          maxX: nb.maxX,
          maxZ: nb.maxZ,
          pad: 0.85,
        });
      }
    }

    // 9. 100m-Class Ancient Grand Battlegrounds (MacroWorldGraph) & 20-Class Wilderness Encounter Arenas
    if (this.macroGraph && typeof this.macroGraph.getMacroGrandArenaSites === 'function') {
      for (const ga of this.macroGraph.getMacroGrandArenaSites() || []) {
        addZone({
          id: `dyn_grand_arena_${ga.id}`,
          cx: ga.x,
          cz: ga.z,
          radius: Number(ga.flatRadiusM || (ga.diameterM ? ga.diameterM * 0.5 : 52.0)),
          pad: 2.0,
        });
      }
    }
    for (const enc of WORLD_ENCOUNTERS_CATALOG || []) {
      const wp = enc?.worldCoords || enc?.worldPos;
      if (wp && Number.isFinite(Number(wp.x)) && Number.isFinite(Number(wp.z))) {
        addZone({
          id: `dyn_encounter_arena_${enc.id}`,
          cx: Number(wp.x),
          cz: Number(wp.z),
          radius: Math.max(8.0, Number(enc.arenaOuterRadiusM || 13.5)),
          pad: 1.0,
        });
      }
    }
    for (const ez of ENCOUNTER_SPATIAL_EXCLUSION_ZONES || []) {
      if (ez && Number.isFinite(Number(ez.x)) && Number.isFinite(Number(ez.z)) && ez.category === 'arena') {
        addZone({
          id: `dyn_enc_static_${ez.id}`,
          cx: Number(ez.x),
          cz: Number(ez.z),
          radius: Number(ez.structureRadius || 16.0),
          pad: 0.85,
        });
      }
    }

    // 9B. 6-Class Grounded Overworld Labyrinth Monuments, Royal Griffon Roosts & Causal Roadside Props
    for (const gt of this._groundedLabyrinthEntrances || []) {
      addZone({
        id: `dyn_labyrinth_monument_${gt.id}`,
        cx: gt.x,
        cz: gt.z,
        radius: 6.2,
        pad: 0.75,
      });
    }
    for (const gr of this._groundedGriffonRoosts || []) {
      if (gr?.exclusionAabb) addZone(gr.exclusionAabb);
    }
    for (const rp of this._causalRoadAndBorderProps || []) {
      addZone(
        {
          id: `dyn_roadprop_${rp.id}`,
          cx: rp.x,
          cz: rp.z,
          radius: Math.max(0.85, Number(rp.blockingRadius || 0.9)),
          pad: 0.3,
        },
        false
      );
    }
    for (const op of this._outskirtsAndEnclaveProps || []) {
      addZone(
        {
          id: `dyn_outskirtsprop_${op.id}`,
          cx: op.x,
          cz: op.z,
          radius: Math.max(0.85, Number(op.blockingRadius || 1.0)),
          pad: 0.35,
        },
        false
      );
    }

    // 10. Extra runtime dynamic encounter / colossal world-boss arenas
    for (const az of this._extraDynamicArenaExclusionZones || []) {
      if (az) addZone(az);
    }

    const zones = Array.from(byId.values());
    const horizonZones = Array.from(horizonById.values());

    if (this.horizonSkirt) {
      if (typeof this.horizonSkirt.setDynamicArenaExclusionZones === 'function') {
        this.horizonSkirt.setDynamicArenaExclusionZones(horizonZones);
      } else if (typeof this.horizonSkirt.setDynamicArenaExclusions === 'function') {
        this.horizonSkirt.setDynamicArenaExclusions(horizonZones);
      }
    }

    if (this.chunkStreamer) {
      for (let i = 0; i < zones.length; i++) {
        this.chunkStreamer.registerExclusionZone(zones[i]);
      }
      if (
        this.chunkStreamer.microFoliage &&
        typeof this.chunkStreamer.microFoliage.setDynamicArenaExclusionZones === 'function'
      ) {
        return this.chunkStreamer.microFoliage.setDynamicArenaExclusionZones(zones);
      }
    }
    return { activeDynamicZones: zones.length, zones };
  }

  getKingdomAtlasSummary() {
    return this.kingdomDirector ? this.kingdomDirector.getKingdomAtlasSummary() : {};
  }

  collectKingdomProsperityTribute(options = {}) {
    return this.kingdomDirector && typeof this.kingdomDirector.collectKingdomProsperityTribute === 'function'
      ? this.kingdomDirector.collectKingdomProsperityTribute(options)
      : null;
  }

  resolveKingdomSettlementId(settlementOrAnchorId) {
    if (!this.kingdomDirector || this.kingdomDirector.settlements.length === 0) {
      return null;
    }
    if (settlementOrAnchorId && this.kingdomDirector.settlementMap.has(settlementOrAnchorId)) {
      return settlementOrAnchorId;
    }
    const fixedLoc = this._fixedMasterLocations.find((l) => l.id === settlementOrAnchorId);
    const refX = fixedLoc ? fixedLoc.x : this._focusX;
    const refZ = fixedLoc ? fixedLoc.z : this._focusZ;

    let bestUpgradable = null;
    let bestUpgradableDist = Infinity;
    let bestAny = null;
    let bestAnyDist = Infinity;

    for (const spec of this.kingdomDirector.settlements) {
      const d = Math.hypot(spec.worldPos.x - refX, spec.worldPos.z - refZ);
      if (d < bestAnyDist) {
        bestAnyDist = d;
        bestAny = spec;
      }
      if (spec.prosperityState !== PROSPERITY_STATES.FLOURISHING && d < bestUpgradableDist) {
        bestUpgradableDist = d;
        bestUpgradable = spec;
      }
    }
    return (bestUpgradable || bestAny)?.id || null;
  }

  upgradeSettlementProsperity(settlementOrAnchorId, delta = 1) {
    if (!this.kingdomDirector) return null;
    const targetId = this.resolveKingdomSettlementId(settlementOrAnchorId);
    if (!targetId) return null;
    const res = this.kingdomDirector.upgradeSettlementProsperity(targetId, delta);
    this._rebuildMasterAtlasWithKingdomSettlements();
    this._raycastCacheDirty = true;
    return res;
  }

  setSettlementProsperity(settlementOrAnchorId, targetState) {
    if (!this.kingdomDirector) return null;
    const targetId = this.resolveKingdomSettlementId(settlementOrAnchorId);
    if (!targetId) return null;
    const res = this.kingdomDirector.setSettlementProsperity(targetId, targetState);
    this._rebuildMasterAtlasWithKingdomSettlements();
    this._raycastCacheDirty = true;
    return res;
  }

  _rebuildMasterAtlasWithKingdomSettlements() {
    const combined = [...this._fixedMasterLocations];
    if (this.kingdomDirector && Array.isArray(this.kingdomDirector.settlements)) {
      for (const spec of this.kingdomDirector.settlements) {
        const polity = getKingdomPolity(spec.polityId);
        const prospZh = PROSPERITY_LABELS_ZH[spec.prosperityState] || spec.prosperityState;
        const cleanName = sanitizeSpacedMiddleDot(spec.name);
        const locEntry = {
          id: spec.id,
          name: `${cleanName} [${prospZh}]`,
          nameZh: cleanName,
          displayNameWithProsperityZh: `${cleanName}（${spec.polityName}，${prospZh}）`,
          nameEn: spec.nameEn || '',
          sourceType: 'procedural_kingdom_settlement',
          category: spec.settlementType,
          settlementType: spec.settlementType,
          morphologyId: spec.morphologyId || spec.layout?.morphologyId || null,
          planningTier: spec.planningTier || spec.layout?.planningTier || null,
          tier: spec.tier,
          polityId: spec.polityId,
          polityName: spec.polityName,
          prosperityState: spec.prosperityState,
          prosperityLabelZh: prospZh,
          bannerColorHex: polity?.heraldry?.primaryHex ?? 0xc5a059,
          factionId: spec.factionId || 'wayfarer_guild',
          biome: spec.biome || 'highland',
          biomeKey: spec.biome || 'highland',
          icon: SETTLEMENT_TYPE_ICONS[spec.settlementType] || 'icon_crown',
          x: spec.worldPos.x,
          y: spec.worldPos.y,
          z: spec.worldPos.z,
          baseY: spec.worldPos.y,
          worldPos: { ...spec.worldPos },
          radius: spec.footprintRadius || 42,
          footprintRadius: spec.footprintRadius || 42,
          discoveredOnStart: Boolean(spec.discovered),
          hiddenOnStart: false,
          hiddenUntilQuestFlag: null,
          description: `${spec.polityName}辖下 ${prospZh} 聚落（驻军 ${spec.garrison?.totalTroops || 0}，季税 ${spec.fiscal?.totalSeasonalRevenueGold || 0} 金镑）。`,
          lore: `${spec.polityName}辖下 ${prospZh} 聚落。`,
          pois: [],
          floors: spec.worldFloors || [],
          stairsAndLadders: [],
          npcs: [],
          encounters: [],
          props: [],
          proceduralSpec: spec,
          complex: null,
        };
        combined.push(locEntry);
        if (spec.discovered) {
          this.discoveredLocationIds.add(spec.id);
        }
      }
    }
    const liveFreeport = this._resolveLiveL0HubCenters(this.macroGraph).find(
      (h) => h.hubId === 'hub_grand_freeport'
    );
    const fpAnchor =
      liveFreeport ||
      this.macroGraph?.anchorMap?.get?.('hub_grand_freeport') ||
      (this.macroGraph?.neutralFactionEnclaves || []).find(
        (e) => e.id === 'enclave_caravan_greysail_cove_port' || e.hubId === 'hub_grand_freeport'
      ) ||
      null;
    if (fpAnchor && !combined.some((loc) => loc.id === 'hub_grand_freeport')) {
      const fpY = Number.isFinite(fpAnchor.y) ? fpAnchor.y : Number(fpAnchor.baseY ?? 5.5);
      combined.push({
        id: 'hub_grand_freeport',
        legacyEnclaveId: 'enclave_caravan_greysail_cove_port',
        nameZh: '灰帆自由港',
        nameEn: 'Greysail Grand Freeport',
        sourceType: 'grand_neutral_freeport',
        category: 'grand_city',
        settlementType: 'grand_city',
        tier: 5,
        polityId: 'greyharbor',
        polityName: '灰帆商盟中立自由港',
        prosperityState: 'flourishing',
        prosperityLabelZh: '百帆繁盛',
        bannerColorHex: 0x2b6cb0,
        factionId: 'wayfarer_guild',
        biome: 'coast_harbor',
        biomeKey: 'coast_harbor',
        icon: 'icon_anchor',
        x: Number(fpAnchor.x ?? 25),
        y: fpY,
        z: Number(fpAnchor.z ?? 765),
        baseY: fpY,
        worldPos: { x: Number(fpAnchor.x ?? 25), y: fpY, z: Number(fpAnchor.z ?? 765) },
        radius: Math.max(185, Number(fpAnchor.radius ?? 185)),
        footprintRadius: Math.max(185, Number(fpAnchor.radius ?? 185)),
        discoveredOnStart: true,
        hiddenOnStart: false,
        hiddenUntilQuestFlag: null,
        description: '长湾中立自由海港，汇聚九大街区、王家拍卖长廊、总冒险者公会与远洋云泊栈。',
        lore: '四王盟约共护的自由贸易海港与跨世界旅人枢纽。',
        pois: [],
        floors: [],
        stairsAndLadders: [],
        npcs: [],
        encounters: [],
        props: [],
        proceduralSpec: null,
        complex: null,
      });
      this.discoveredLocationIds.add('hub_grand_freeport');
    }
    this._masterLocations = combined;
    if (this.horizonSkirt && typeof this.horizonSkirt.setSettlementExclusions === 'function') {
      this.horizonSkirt.setSettlementExclusions(combined);
    }
    if (this.horizonSkirt && typeof this.horizonSkirt.setKingdomSettlements === 'function' && this.kingdomDirector) {
      this.horizonSkirt.setKingdomSettlements(this.kingdomDirector.settlements, this._collectLoadedSettlementIds());
    }
    return combined;
  }

  _seedStarterGorgeShowcaseFauna() {
    if (!this.faunaManager || this.faunaManager._starterGorgeShowcaseSeeded) return;
    this.faunaManager._starterGorgeShowcaseSeeded = true;

    const poolSample = this.faunaManager.sampleTerrainState(-1.6, 10.8);
    const waterY = poolSample.waterY || 2.0;

    const showcaseDefs = [
      {
        uid: 'fauna_gorge_trout_school',
        creatureId: 'swimming_fish_school',
        biomeId: 'river_gorge',
        homeX: -1.6,
        homeY: waterY - UNDERWATER_FISH_DEPTH_M,
        homeZ: 10.8,
        waterY,
        fishingSpotId: 'spot_mill_arch_pool',
        figure8RadiusX: 1.85,
        figure8RadiusZ: 1.35,
        figure8Speed: 0.66,
        figure8OrbitYaw: 0.35,
        figure8Theta: 0.4,
        variantSeed: 701,
      },
      {
        uid: 'fauna_gorge_emperor_koi',
        creatureId: 'golden_koi_solo',
        biomeId: 'river_gorge',
        homeX: -1.1,
        homeY: waterY - UNDERWATER_FISH_DEPTH_M - 0.04,
        homeZ: 11.4,
        waterY,
        fishingSpotId: 'spot_mill_arch_pool',
        figure8RadiusX: 1.55,
        figure8RadiusZ: 1.15,
        figure8Speed: 0.48,
        figure8OrbitYaw: 1.05,
        figure8Theta: 1.8,
        variantSeed: 709,
      },
      {
        uid: 'fauna_gorge_mallard',
        creatureId: 'river_mallard',
        biomeId: 'river_gorge',
        homeX: -2.2,
        homeY: waterY,
        homeZ: 13.8,
        waterY,
        isSurfaceSwimmer: true,
        variantSeed: 719,
      },
      {
        uid: 'fauna_gorge_heron',
        creatureId: 'white_heron',
        biomeId: 'river_gorge',
        homeX: -5.2,
        homeY: this.getWalkableY(-5.2, 13.6, waterY),
        homeZ: 13.6,
        waterY,
        variantSeed: 727,
      },
      {
        uid: 'fauna_gorge_red_stag',
        creatureId: 'red_stag',
        biomeId: 'emerald_druid_grove',
        homeX: -18.5,
        homeY: this.getWalkableY(-18.5, 14.5),
        homeZ: 14.5,
        waterY,
        variantSeed: 733,
      },
      {
        uid: 'fauna_gorge_forest_doe',
        creatureId: 'forest_doe',
        biomeId: 'emerald_druid_grove',
        homeX: -20.6,
        homeY: this.getWalkableY(-20.6, 16.0),
        homeZ: 16.0,
        waterY,
        variantSeed: 739,
      },
      {
        uid: 'fauna_gorge_emerald_slime',
        creatureId: 'emerald_slime',
        biomeId: 'emerald_druid_grove',
        homeX: -22.0,
        homeY: this.getWalkableY(-22.0, 9.5),
        homeZ: 9.5,
        waterY,
        variantSeed: 743,
      },
      {
        uid: 'fauna_gorge_metal_slime',
        creatureId: 'metal_king_slime',
        biomeId: 'basalt_hex_cliffs',
        homeX: -20.5,
        homeY: this.getWalkableY(-20.5, -13.5),
        homeZ: -13.5,
        waterY,
        variantSeed: 751,
      },
    ];

    for (const def of showcaseDefs) {
      if (!this.faunaManager.entityById.has(def.uid)) {
        this.faunaManager._registerEntity(def);
      }
    }

    while (this.faunaManager.entities.length > 90) {
      const removed = this.faunaManager.entities.find((e) => !e.uid.startsWith('fauna_gorge_'));
      if (!removed) break;
      this.faunaManager._unloadEntityRig(removed);
      this.faunaManager.entityById.delete(removed.uid);
      const idx = this.faunaManager.entities.indexOf(removed);
      if (idx >= 0) this.faunaManager.entities.splice(idx, 1);
    }
  }

  _resolveCanonicalGuildRadarPlacements() {
    const highTown = this.getLocationById('anchor_high_town') || { x: 168, y: 7.0, z: -96 };
    const placements = [
      {
        id: 'guild_booth_mill_west_plaza',
        branchId: 'anchor_mill_gorge',
        nameZh: '灰星冒险者公会（水车峡谷分部木亭）',
        x: -10.6,
        y: this.getWalkableY(-10.6, 8.4, 6.0),
        z: 8.4,
      },
    ];
    for (const gp of getGuildBranchWorldPlacements() || []) {
      const isHighTown = gp.branchId === 'anchor_high_town';
      const wx = isHighTown ? highTown.x + (gp.worldPos?.x || 0) : (gp.worldPos?.x || 0);
      const wz = isHighTown ? highTown.z + (gp.worldPos?.z || 0) : (gp.worldPos?.z || 0);
      const wy = this.getWalkableY(wx, wz, isHighTown ? highTown.y : gp.worldPos?.y);
      placements.push({
        id: gp.placementId,
        branchId: gp.branchId,
        nameZh: sanitizeSpacedMiddleDot(gp.nameZh),
        x: wx,
        y: wy,
        z: wz,
      });
    }
    return placements;
  }

  setLivePlayerContext({ playerPos = null, combatActive = false } = {}) {
    if (playerPos && typeof playerPos.x === 'number') {
      this._playerPos = {
        x: Number(playerPos.x) || 0,
        y: Number(playerPos.y ?? 5.5),
        z: Number(playerPos.z) || 0,
      };
    }
    this._combatActive = Boolean(combatActive);
  }

  _syncLoadedKingdomExclusionZones({ forceSettlementId = null, rebuildOverlappedLoadedChunks = true } = {}) {
    if (!this.kingdomDirector) return 0;
    if (forceSettlementId) {
      const prefix = `${forceSettlementId}::`;
      for (const k of Array.from(this._syncedKingdomExclusionKeys)) {
        if (k.startsWith(prefix)) this._syncedKingdomExclusionKeys.delete(k);
      }
    }

    let registeredCount = 0;
    const dirtyLoadedChunks = new Map();

    for (const rec of this.kingdomDirector.loadedInstances.values()) {
      const sp = rec?.spec;
      if (!sp || !sp.id) continue;
      const syncKey = `${sp.id}::${sp.prosperityState || 'default'}`;
      if (this._syncedKingdomExclusionKeys.has(syncKey)) continue;

      const boxes = getLoadedSettlementExclusionBoxes(this.kingdomDirector, {
        settlementId: sp.id,
      });
      for (let i = 0; i < boxes.length; i++) {
        const box = boxes[i];
        if (!box) continue;
        const w = Number(box.maxX) - Number(box.minX);
        const d = Number(box.maxZ) - Number(box.minZ);
        if (!Number.isFinite(w) || !Number.isFinite(d) || w <= 0.15 || d <= 0.15) continue;
        const maxSpan = Math.max(w, d);
        const minSpan = Math.min(w, d);
        const isSlenderWallSegment = minSpan <= 12.5 && maxSpan <= MAX_WALL_SEGMENT_AABB_SPAN_M;
        if (
          (!isSlenderWallSegment && maxSpan > MAX_SINGLE_BUILDING_AABB_SPAN_M) ||
          w * d > MAX_SINGLE_BUILDING_AABB_AREA_SQM ||
          box.category === 'perimeter_envelope' ||
          box.category === 'settlement_bounds' ||
          box.role === 'plaza_paving'
        ) {
          continue;
        }

        if (this.chunkStreamer && typeof this.chunkStreamer.registerExclusionZone === 'function') {
          this.chunkStreamer.registerExclusionZone({
            id: box.id,
            minX: box.minX,
            minZ: box.minZ,
            maxX: box.maxX,
            maxZ: box.maxZ,
            pad: 0.4,
          });

          if (rebuildOverlappedLoadedChunks && this.chunkStreamer.loadedChunks?.size > 0) {
            const cMinX = Math.max(MIN_CONTINENT_CHUNK_IDX, Math.floor((box.minX - 0.5) / CHUNK_SPAN_M));
            const cMaxX = Math.min(MAX_CONTINENT_CHUNK_IDX, Math.floor((box.maxX + 0.5) / CHUNK_SPAN_M));
            const cMinZ = Math.max(MIN_CONTINENT_CHUNK_IDX, Math.floor((box.minZ - 0.5) / CHUNK_SPAN_M));
            const cMaxZ = Math.min(MAX_CONTINENT_CHUNK_IDX, Math.floor((box.maxZ + 0.5) / CHUNK_SPAN_M));
            for (let cz = cMinZ; cz <= cMaxZ; cz++) {
              for (let cx = cMinX; cx <= cMaxX; cx++) {
                const ck = `${cx},${cz}`;
                if (this.chunkStreamer.loadedChunks.has(ck)) {
                  dirtyLoadedChunks.set(ck, { cx, cz });
                }
              }
            }
          }
        }

        const obstacleSpec = {
          id: box.id,
          tag: box.category || box.role || 'kingdom_building',
          shape: 'box',
          minX: box.minX,
          maxX: box.maxX,
          minZ: box.minZ,
          maxZ: box.maxZ,
          radius: 0.22,
        };
        registerNpcCollisionObstacle(obstacleSpec);
        registerFaunaCollisionObstacle(obstacleSpec);
        registeredCount++;
      }

      this._syncedKingdomExclusionKeys.add(syncKey);
    }

    if (
      dirtyLoadedChunks.size > 0 &&
      typeof this.chunkStreamer?.unloadChunk === 'function' &&
      typeof this.chunkStreamer?.buildChunkNow === 'function'
    ) {
      for (const [ck, coord] of dirtyLoadedChunks.entries()) {
        this.chunkStreamer.unloadChunk(ck);
        this.chunkStreamer.buildChunkNow(coord.cx, coord.cz);
      }
      this._raycastCacheDirty = true;
    }

    if (registeredCount > 0) {
      this.syncDynamicWorldExclusionZones();
    }

    return registeredCount;
  }

  _resolveAdaptiveCityStreamingProfile(wx, wz, requestedRadius = 3, options = {}) {
    const tx = Number(wx) || 0;
    const tz = Number(wz) || 0;
    const reqR = Number.isFinite(Number(requestedRadius)) ? Math.floor(Number(requestedRadius)) : 3;
    const strict = Boolean(options?.strictRadius || this.strictRenderRadius);

    let matchedSettlement = null;
    let matchedDist = Infinity;
    let minCityChunkR = 0;
    let maxFootprintR = 36;

    const candidates = this._masterLocations || [];
    for (let i = 0; i < candidates.length; i++) {
      const loc = candidates[i];
      if (!loc) continue;
      if (loc.hiddenOnStart && !this.unlockedLocationIds.has(loc.id)) continue;
      const fpR = Number(loc.footprintRadius ?? loc.radius ?? 36);
      const dist = Math.hypot((Number(loc.x) || 0) - tx, (Number(loc.z) || 0) - tz);
      if (dist > fpR + 96.0) continue;

      const sType = String(loc.settlementType || loc.category || '').toLowerCase();
      const isRoyalCapital =
        sType === 'royal_capital' ||
        Boolean(loc.isRoyalCapital) ||
        Boolean(loc.proceduralSpec?.isRoyalCapital) ||
        Number(loc.tier || 0) >= 6 ||
        fpR >= 68.0;
      const isMajorCity =
        isRoyalCapital ||
        sType === 'grand_city' ||
        sType === 'border_citadel' ||
        loc.id === 'anchor_high_town' ||
        loc.id === 'anchor_abyss_cathedral' ||
        Number(loc.tier || 0) >= 4 ||
        (loc.sourceType !== 'macro_anchor' && fpR >= 46.0) ||
        fpR >= 60.0;

      const neededR = isRoyalCapital ? 5 : isMajorCity ? 4 : 3;
      if (neededR > minCityChunkR || (neededR === minCityChunkR && dist < matchedDist)) {
        minCityChunkR = neededR;
        matchedDist = dist;
        matchedSettlement = loc;
        if (fpR > maxFootprintR) maxFootprintR = fpR;
      }
    }

    if (!strict && this.hostileDomainDirector) {
      for (const site of this.hostileDomainDirector.sites) {
        if (site.tier === 'stronghold' && Math.hypot(site.x - tx, site.z - tz) <= site.footprintRadius + 75.0) {
          minCityChunkR = Math.max(minCityChunkR, 4);
          if (site.footprintRadius > maxFootprintR) maxFootprintR = site.footprintRadius;
        }
      }
    }

    if (!strict && this.neutralEnclaveDirector) {
      for (const enc of this.neutralEnclaveDirector.enclaves) {
        const reach = (enc.outskirtsRadiusM || enc.footprintRadius || 28) + 65.0;
        if (Math.hypot(enc.x - tx, enc.z - tz) <= reach) {
          minCityChunkR = Math.max(minCityChunkR, 4);
          if ((enc.outskirtsRadiusM || 28) > maxFootprintR) maxFootprintR = enc.outskirtsRadiusM || 28;
        }
      }
    }

    if (!strict && Array.isArray(this._extraDynamicArenaExclusionZones)) {
      for (const az of this._extraDynamicArenaExclusionZones) {
        const ax = Number(az?.cx ?? ((Number(az?.minX) + Number(az?.maxX)) * 0.5));
        const azc = Number(az?.cz ?? ((Number(az?.minZ) + Number(az?.maxZ)) * 0.5));
        const ar = Number(az?.radius ?? ((Number(az?.maxX) - Number(az?.minX)) * 0.5) ?? 0);
        if (Number.isFinite(ax) && Number.isFinite(azc) && ar >= 34.0) {
          if (Math.hypot(ax - tx, azc - tz) <= ar + 72.0) {
            minCityChunkR = Math.max(minCityChunkR, 4);
            if (ar > maxFootprintR) maxFootprintR = ar;
          }
        }
      }
    }

    const baseFloor = strict ? Math.max(1, reqR) : Math.max(1, reqR, minCityChunkR);
    const chunkRadius = clamp(baseFloor, 1, 6);
    const kingdomPrimeRadiusM = Math.max(
      320.0,
      this.kingdomDirector?.loadRadiusM || 310.0,
      maxFootprintR + 240.0
    );
    const expansionPrimeRadiusM = Math.max(
      240.0,
      this.expansionLoadRadius,
      maxFootprintR + 185.0
    );
    const roadsidePrimeRadiusM = Math.max(
      245.0,
      this.proceduralRoadside?.loadRadius || 235.0,
      maxFootprintR + 190.0
    );

    return {
      tx,
      tz,
      chunkRadius,
      isRoyalCapital: minCityChunkR >= 5,
      isLargeCity: minCityChunkR >= 4,
      matchedSettlement,
      matchedDistanceM: Number.isFinite(matchedDist) ? matchedDist : null,
      kingdomPrimeRadiusM,
      expansionPrimeRadiusM,
      roadsidePrimeRadiusM,
    };
  }

  _suppressLegacySceneMeshesInsideLiveL0Hubs() {
    const liveL0 = this._resolveLiveL0HubCenters(this.macroGraph);
    if (liveL0.length === 0) return;

    const isSuppressedAt = (wx, wz, extraM = 0) => {
      const nx = Number(wx);
      const nz = Number(wz);
      if (!Number.isFinite(nx) || !Number.isFinite(nz)) return false;
      for (let i = 0; i < liveL0.length; i++) {
        const h = liveL0[i];
        if (Math.hypot(nx - h.x, nz - h.z) < h.suppressionRadiusM + extraM) {
          return true;
        }
      }
      return false;
    };

    if (this.scenicArchitectureDirector?.loadedRecords) {
      for (const [id, rec] of Array.from(this.scenicArchitectureDirector.loadedRecords.entries())) {
        const rx = rec?.x ?? rec?.placement?.x ?? rec?.group?.position?.x;
        const rz = rec?.z ?? rec?.placement?.z ?? rec?.group?.position?.z;
        if (isSuppressedAt(rx, rz)) {
          if (rec?.group) {
            rec.group.visible = false;
            rec.group.parent?.remove(rec.group);
          }
          this.scenicArchitectureDirector.loadedRecords.delete(id);
        }
      }
    }

    if (this.hostileDomainDirector?.loadedSites) {
      for (const [id, rec] of Array.from(this.hostileDomainDirector.loadedSites.entries())) {
        const rx = rec?.site?.x ?? rec?.x ?? rec?.meshGroup?.position?.x;
        const rz = rec?.site?.z ?? rec?.z ?? rec?.meshGroup?.position?.z;
        if (isSuppressedAt(rx, rz)) {
          const grp = rec?.meshGroup || rec?.group;
          if (grp) {
            grp.visible = false;
            grp.parent?.remove(grp);
          }
          this.hostileDomainDirector.loadedSites.delete(id);
        }
      }
    }

    if (this.neutralEnclaveDirector?.loadedSites) {
      for (const [id, rec] of Array.from(this.neutralEnclaveDirector.loadedSites.entries())) {
        const rx = rec?.site?.x ?? rec?.x ?? rec?.meshGroup?.position?.x;
        const rz = rec?.site?.z ?? rec?.z ?? rec?.meshGroup?.position?.z;
        if (resolveCanonicalHubId(id) || isSuppressedAt(rx, rz)) {
          const grp = rec?.meshGroup || rec?.group;
          if (grp) {
            grp.visible = false;
            grp.parent?.remove(grp);
          }
          this.neutralEnclaveDirector.loadedSites.delete(id);
        }
      }
    }

    if (this.proceduralRoadside?.loadedPois) {
      for (const [id, rec] of Array.from(this.proceduralRoadside.loadedPois.entries())) {
        const rx = rec?.poi?.x ?? rec?.x ?? rec?.group?.position?.x;
        const rz = rec?.poi?.z ?? rec?.z ?? rec?.group?.position?.z;
        if (isSuppressedAt(rx, rz)) {
          if (rec?.group) {
            rec.group.visible = false;
            rec.group.parent?.remove(rec.group);
          }
          this.proceduralRoadside.loadedPois.delete(id);
        }
      }
    }

    if (this.faunaManager && Array.isArray(this.faunaManager.behemothLairs)) {
      for (let i = 0; i < this.faunaManager.behemothLairs.length; i++) {
        const lair = this.faunaManager.behemothLairs[i];
        if (!lair) continue;
        const lx = lair.x ?? lair.centerX ?? lair.center?.x ?? lair.group?.position?.x;
        const lz = lair.z ?? lair.centerZ ?? lair.center?.z ?? lair.group?.position?.z;
        if (isSuppressedAt(lx, lz, Number(lair.outerRadiusM || lair.radius || 0) * 0.5)) {
          if (typeof this.faunaManager._unloadLairGroup === 'function') {
            this.faunaManager._unloadLairGroup(lair);
          }
          if (lair.group) {
            lair.group.visible = false;
            lair.group.parent?.remove(lair.group);
          }
        }
      }
    }

    for (const [id, rec] of Array.from(this.loadedComplexes.entries())) {
      const cx = rec?.complex?.x ?? rec?.complex?.center?.x ?? rec?.group?.position?.x;
      const cz = rec?.complex?.z ?? rec?.complex?.center?.z ?? rec?.group?.position?.z;
      if (isSuppressedAt(cx, cz)) {
        this._unloadComplexNow(id);
      }
    }
  }

  _enforceLoadedArchitectureVisibility() {
    this._suppressLegacySceneMeshesInsideLiveL0Hubs();
    const guardGroup = (group) => {
      if (!group) return;
      group.visible = true;
      if (group.userData?._wideCityVisibilityGuarded) return;
      if (typeof group.traverse === 'function') {
        group.traverse((obj) => {
          if (!obj) return;
          obj.visible = true;
          if (obj.isMesh || obj.isInstancedMesh) {
            obj.frustumCulled = false;
          }
        });
      }
      if (group.userData) {
        group.userData._wideCityVisibilityGuarded = true;
      }
    };

    if (this.kingdomDirector?.loadedInstances) {
      if (this.kingdomDirector.rootGroup) this.kingdomDirector.rootGroup.visible = true;
      for (const rec of this.kingdomDirector.loadedInstances.values()) {
        guardGroup(rec?.group);
      }
    }
    if (this.scenicArchitectureDirector?.loadedRecords) {
      if (this.scenicArchitectureDirector.rootGroup) this.scenicArchitectureDirector.rootGroup.visible = true;
      for (const rec of this.scenicArchitectureDirector.loadedRecords.values()) {
        guardGroup(rec?.group);
      }
    }
    if (this.hostileDomainDirector?.loadedSites) {
      if (this.hostileDomainDirector.rootGroup) this.hostileDomainDirector.rootGroup.visible = true;
      for (const rec of this.hostileDomainDirector.loadedSites.values()) {
        guardGroup(rec?.meshGroup);
      }
    }
    if (this.neutralEnclaveDirector?.loadedSites) {
      if (this.neutralEnclaveDirector.rootGroup) this.neutralEnclaveDirector.rootGroup.visible = true;
      for (const rec of this.neutralEnclaveDirector.loadedSites.values()) {
        guardGroup(rec?.meshGroup);
      }
    }
    this.regionalFacilitiesGroup.visible = true;
    for (const rec of this.loadedRegionalFacilities.values()) {
      guardGroup(rec?.mesh);
    }
    this.causalRoadPropsGroup.visible = true;
    for (const rec of this.loadedCausalRoadProps.values()) {
      guardGroup(rec?.mesh);
    }
    this.outskirtsAndEnclavePropsGroup.visible = true;
    for (const rec of this.loadedOutskirtsProps.values()) {
      guardGroup(rec?.mesh);
    }
    this.labyrinthMonumentsGroup.visible = true;
    for (const rec of this.loadedLabyrinthMonuments.values()) {
      guardGroup(rec?.mesh);
    }
    this.griffonRoostsGroup.visible = true;
    for (const rec of this.loadedGriffonRoosts.values()) {
      guardGroup(rec?.mesh);
    }
    this.complexGroup.visible = true;
    for (const rec of this.loadedComplexes.values()) {
      guardGroup(rec?.group);
    }
    this.wonderGroup.visible = true;
    for (const rec of this.loadedWonders.values()) {
      guardGroup(rec?.group);
    }
    if (this.proceduralRoadside?.loadedPois) {
      if (this.proceduralRoadside.rootGroup) this.proceduralRoadside.rootGroup.visible = true;
      for (const rec of this.proceduralRoadside.loadedPois.values()) {
        guardGroup(rec?.group);
      }
    }
  }

  /**
   * Synchronously prewarms ground chunks across the full [-88..87] continent domain,
   * 8-morphology kingdom settlements, 18 scenic landmarks, 16 hostile dark strongholds,
   * regional facilities, and re-anchors FarHorizonTerrainSkirt3D around (wx, wz).
   */
  ensureChunksAround(wx = 0, wz = 0, radius = 3, options = {}) {
    this.spatialHeightCache?.notifyChunkLoadChanged();
    let targetX = wx;
    let targetZ = wz;
    let reqRadius = radius;
    let opts = options || {};

    if (typeof wx === 'string') {
      const loc = this.getLocationById(wx);
      targetX = loc ? loc.x : 0;
      targetZ = loc ? loc.z : 0;
      if (typeof wz === 'number') reqRadius = wz;
      else if (wz && typeof wz === 'object') opts = wz;
    } else if (wx && typeof wx === 'object') {
      targetX = Number(wx.x ?? wx.worldPos?.x ?? 0);
      targetZ = Number(wx.z ?? wx.worldPos?.z ?? 0);
      if (typeof wz === 'number') reqRadius = wz;
      else if (wz && typeof wz === 'object') opts = wz;
    }

    const tx = Number(targetX) || 0;
    const tz = Number(targetZ) || 0;
    const prevJumpDist = Math.hypot(tx - (this._focusX || 0), tz - (this._focusZ || 0));
    const profile = this._resolveAdaptiveCityStreamingProfile(tx, tz, reqRadius ?? 3, opts);
    const r = opts.fastBoot ? Math.min(1, profile.chunkRadius) : profile.chunkRadius;

    const keepWindowCap = Math.pow(2 * Math.max(r + 1, 3) + 1, 2);
    if (
      (prevJumpDist >= 36.0 || (this.chunkStreamer?.loadedChunks?.size || 0) > keepWindowCap) &&
      opts.pruneDistant !== false
    ) {
      this.pruneDistantWorldGeometriesAround(tx, tz, {
        keepChunkRadius: Math.max(r + 1, 3),
        keepSettlementRadiusM: Math.max(profile.kingdomPrimeRadiusM, 340.0),
      });
    }

    this._focusX = tx;
    this._focusZ = tz;
    this.applyExpandedCameraBounds(this.cameraController);
    this._maybeMaterializeNearbyV19DomainAssets(tx, tz);

    const targetRenderR = opts.strictRadius ? r : Math.max(Math.min(this._baseRenderRadius, 3), r);
    this.chunkStreamer.renderRadius = targetRenderR;
    this.chunkStreamer.unloadRadius = Math.max(targetRenderR + 1, 3);

    // Materialize nearby 3D kingdom settlements, scenic architecture & hostile dark strongholds FIRST
    if (this.kingdomDirector) {
      this.kingdomDirector.loadRadiusM = Math.max(this.kingdomDirector.loadRadiusM || 310.0, profile.kingdomPrimeRadiusM);
      this.kingdomDirector.unloadRadiusM = Math.max(
        this.kingdomDirector.unloadRadiusM || 420.0,
        this.kingdomDirector.loadRadiusM + 95.0
      );
      this.kingdomDirector.primeAround(tx, tz, profile.kingdomPrimeRadiusM);
      for (const id of this.kingdomDirector.loadedInstances.keys()) {
        this.discoveredLocationIds.add(id);
      }
      this._lastKingdomLoadedCount = this.kingdomDirector.loadedInstances.size;
      this._syncLoadedKingdomExclusionZones();
    }
    if (this.scenicArchitectureDirector) {
      this.scenicArchitectureDirector.primeAround(tx, tz, Math.max(255.0, profile.roadsidePrimeRadiusM));
      this._lastScenicLoadedCount = this.scenicArchitectureDirector.loadedRecords.size;
    }
    if (this.hostileDomainDirector) {
      this.hostileDomainDirector.updateStreamingAt(tx, tz, Math.max(255.0, profile.expansionPrimeRadiusM));
      this._lastHostileLoadedCount = this.hostileDomainDirector.loadedSites.size;
    }
    if (this.neutralEnclaveDirector) {
      this.neutralEnclaveDirector.updateStreamingAt(tx, tz, Math.max(265.0, profile.expansionPrimeRadiusM));
      this._lastNeutralLoadedCount = this.neutralEnclaveDirector.loadedSites.size;
    }

    // Build near-field 0.25m micro-voxel chunks radially center-outward across [-88..87] continent domain
    const rawCx = Math.floor(tx / CHUNK_SPAN_M);
    const rawCz = Math.floor(tz / CHUNK_SPAN_M);
    const centerCx = clamp(rawCx, MIN_CONTINENT_CHUNK_IDX, MAX_CONTINENT_CHUNK_IDX);
    const centerCz = clamp(rawCz, MIN_CONTINENT_CHUNK_IDX, MAX_CONTINENT_CHUNK_IDX);

    const coords = [];
    for (let dz = -r; dz <= r; dz++) {
      const cz = rawCz + dz;
      if (cz < MIN_CONTINENT_CHUNK_IDX || cz > MAX_CONTINENT_CHUNK_IDX) continue;
      for (let dx = -r; dx <= r; dx++) {
        const cx = rawCx + dx;
        if (cx < MIN_CONTINENT_CHUNK_IDX || cx > MAX_CONTINENT_CHUNK_IDX) continue;
        coords.push({ cx, cz, d2: dx * dx + dz * dz });
      }
    }
    coords.sort((a, b) => a.d2 - b.d2);
    for (let i = 0; i < coords.length; i++) {
      this.chunkStreamer.buildChunkNow(coords[i].cx, coords[i].cz);
    }

    this.chunkStreamer._focusX = tx;
    this.chunkStreamer._focusZ = tz;
    this.chunkStreamer._lastCenterCx = centerCx;
    this.chunkStreamer._lastCenterCz = centerCz;
    this.chunkStreamer._primedInitial = true;
    if (typeof this.chunkStreamer._refreshStreamingWindow === 'function') {
      this.chunkStreamer._refreshStreamingWindow(centerCx, centerCz);
    }

    // Activate expansion complexes, wonders, regional facilities, roadside POIs & fauna
    this._unloadDistantExpansions(tx, tz);
    const prevExpLoadR = this.expansionLoadRadius;
    const prevExpUnloadR = this.expansionUnloadRadius;
    this.expansionLoadRadius = Math.max(prevExpLoadR, profile.expansionPrimeRadiusM);
    this.expansionUnloadRadius = Math.max(prevExpUnloadR, this.expansionLoadRadius + 80.0);
    this._streamTimeSlicedExpansions(tx, tz, 64);
    this.expansionLoadRadius = prevExpLoadR;
    this.expansionUnloadRadius = prevExpUnloadR;

    this._streamRegionalFacilitiesAround(tx, tz, Math.max(this.regionalFacilityLoadRadius, profile.expansionPrimeRadiusM));
    this._streamCausalRoadAndBorderPropsAround(tx, tz, Math.max(this.causalRoadPropLoadRadius, 165.0));
    this._streamOutskirtsAndEnclavePropsAround(tx, tz, Math.max(this.outskirtsPropLoadRadius, 185.0));
    this._streamLabyrinthMonumentsAround(tx, tz, Math.max(this.labyrinthMonumentLoadRadius, profile.expansionPrimeRadiusM));
    this._streamGriffonRoostsAround(tx, tz, Math.max(this.griffonRoostLoadRadius, profile.expansionPrimeRadiusM));

    if (this.proceduralRoadside) {
      this.proceduralRoadside.loadRadius = Math.max(this.proceduralRoadside.loadRadius || 235.0, 235.0);
      this.proceduralRoadside.unloadRadius = Math.max(
        this.proceduralRoadside.unloadRadius || 320.0,
        profile.roadsidePrimeRadiusM + 65.0
      );
      this.proceduralRoadside.primeAround(tx, tz, profile.roadsidePrimeRadiusM);
    }
    if (this.faunaManager) {
      this.faunaManager._streamRigsAroundFocus(tx, tz);
    }

    this._updateHostileAtmosphereAndMood(tx, tz, 0.016, true);
    this._enforceLoadedArchitectureVisibility();

    if (this.horizonSkirt) {
      if (typeof this.horizonSkirt.syncLoadedSettlementIds === 'function') {
        this.horizonSkirt.syncLoadedSettlementIds(this._collectLoadedSettlementIds());
      }
      if (!opts.skipHorizonFlush && typeof this.horizonSkirt.flushImmediateAround === 'function') {
        this.horizonSkirt.flushImmediateAround(
          tx,
          tz,
          this.chunkStreamer.loadedChunks,
          Math.max(this.chunkStreamer.renderRadius, r)
        );
      } else {
        this.horizonSkirt.syncWithChunkWindow(
          tx,
          tz,
          this.chunkStreamer.loadedChunks,
          Math.max(this.chunkStreamer.renderRadius, r)
        );
      }
    }

    this._syncPatrolRigsNearFocus(tx, tz, 0.016, this._elapsed);
    this._syncNeutralEnclaveInhabitantRigsNearFocus(tx, tz, 0.016, this._elapsed);
    this.primeWeatherCurtainAroundCamera(
      { x: tx, y: this.getWalkableY(tx, tz, 6.0), z: tz },
      { weatherId: this._weatherState, immediate: true }
    );
    this._raycastCacheDirty = true;
    return this.chunkStreamer.loadedChunks.size;
  }

  focusAtlasPoint(wx = 0, wz = 0, options = {}) {
    let targetX = wx;
    let targetZ = wz;
    let opts = options || {};

    if (typeof wx === 'string') {
      const loc = this.getLocationById(wx);
      targetX = loc ? loc.x : 0;
      targetZ = loc ? loc.z : 0;
      if (wz && typeof wz === 'object') opts = wz;
    } else if (wx && typeof wx === 'object') {
      targetX = Number(wx.x ?? wx.worldPos?.x ?? 0);
      targetZ = Number(wx.z ?? wx.worldPos?.z ?? 0);
      if (wz && typeof wz === 'object') opts = wz;
    }

    const tx = Number(targetX) || 0;
    const tz = Number(targetZ) || 0;
    const reqR = Number(opts.chunkRadius ?? opts.radiusChunks ?? 3);
    const profile = this._resolveAdaptiveCityStreamingProfile(tx, tz, reqR, opts);
    const loadedChunks = this.ensureChunksAround(tx, tz, profile.chunkRadius, opts);
    const hzAnchor = this.horizonSkirt?.getAnchorState?.() || null;

    return {
      focusX: tx,
      focusZ: tz,
      walkableY: this.getWalkableY(tx, tz),
      effectiveChunkRadius: profile.chunkRadius,
      isRoyalCapital: profile.isRoyalCapital,
      isLargeCity: profile.isLargeCity,
      matchedSettlementId: profile.matchedSettlement?.id || null,
      matchedSettlementName: profile.matchedSettlement?.nameZh || profile.matchedSettlement?.name || null,
      loadedChunks,
      loadedComplexes: this.loadedComplexes.size,
      loadedKingdomSettlements: this.kingdomDirector?.loadedInstances.size ?? 0,
      loadedScenicLandmarks: this.scenicArchitectureDirector?.loadedRecords.size ?? 0,
      loadedHostileSites: this.hostileDomainDirector?.loadedSites.size ?? 0,
      hostileDomainStatus: this.getCurrentHostileDomainStatus(),
      loadedWonders: this.loadedWonders.size,
      loadedRoadsidePois: this.proceduralRoadside?.loadedPois.size ?? 0,
      horizonAnchorX: hzAnchor?.anchorX ?? 0,
      horizonAnchorZ: hzAnchor?.anchorZ ?? 0,
      raycastMeshes: this.collectTerrainRaycastMeshes(),
    };
  }

  _installChunkStreamerHorizonSyncHook() {
    if (!this.chunkStreamer || this.chunkStreamer._horizonSyncHookInstalled) return;
    const origPrime = this.chunkStreamer._continentPrimeInitialChunks
      ? this.chunkStreamer._continentPrimeInitialChunks.bind(this.chunkStreamer)
      : this.chunkStreamer.primeInitialChunks.bind(this.chunkStreamer);

    this.chunkStreamer.ensureChunksAround = (wx = 0, wz = 0, radius = 3, options = {}) => {
      return this.ensureChunksAround(wx, wz, radius, options);
    };

    this.chunkStreamer.primeInitialChunks = (wx = 0, wz = 0, immediateRadius = undefined, primeOptions = undefined) => {
      let resolvedRadius = immediateRadius;
      const isObjArg = typeof immediateRadius === 'object' && immediateRadius !== null;
      const opts = isObjArg ? immediateRadius : primeOptions;
      const explicitFastBoot = Boolean(opts && opts.fastBoot === true);

      const tx = Number(wx) || 0;
      const tz = Number(wz) || 0;
      const profile = this._resolveAdaptiveCityStreamingProfile(
        tx,
        tz,
        typeof immediateRadius === 'number' ? immediateRadius : 3,
        opts || {}
      );

      if (!isObjArg && !this.strictRenderRadius && !explicitFastBoot && !(opts && opts.strictRadius)) {
        resolvedRadius = Math.max(
          typeof immediateRadius === 'number' ? immediateRadius : 3,
          profile.chunkRadius
        );
      }
      if (typeof resolvedRadius === 'number' && this.chunkStreamer.renderRadius < resolvedRadius) {
        this.chunkStreamer.renderRadius = resolvedRadius;
        this.chunkStreamer.unloadRadius = Math.max(this.chunkStreamer.unloadRadius || 4, resolvedRadius + 1);
      }

      if (this.kingdomDirector) {
        this.kingdomDirector.primeAround(tx, tz, profile.kingdomPrimeRadiusM);
        this._lastKingdomLoadedCount = this.kingdomDirector.loadedInstances.size;
        this._syncLoadedKingdomExclusionZones();
      }
      if (this.scenicArchitectureDirector) {
        this.scenicArchitectureDirector.primeAround(tx, tz, profile.roadsidePrimeRadiusM);
      }
      if (this.hostileDomainDirector) {
        this.hostileDomainDirector.updateStreamingAt(tx, tz, profile.expansionPrimeRadiusM);
      }

      const loadedCount = origPrime(wx, wz, resolvedRadius, primeOptions);
      this._focusX = tx;
      this._focusZ = tz;
      this._raycastCacheDirty = true;

      if (this.proceduralRoadside) {
        this.proceduralRoadside.primeAround(this._focusX, this._focusZ, profile.roadsidePrimeRadiusM);
      }
      this._streamRegionalFacilitiesAround(this._focusX, this._focusZ, profile.expansionPrimeRadiusM);
      this._streamCausalRoadAndBorderPropsAround(this._focusX, this._focusZ, this.causalRoadPropLoadRadius);
      this._streamLabyrinthMonumentsAround(this._focusX, this._focusZ, this.labyrinthMonumentLoadRadius);
      this._streamGriffonRoostsAround(this._focusX, this._focusZ, this.griffonRoostLoadRadius);
      if (this.faunaManager) {
        this.faunaManager._streamRigsAroundFocus(this._focusX, this._focusZ);
      }
      this._streamTimeSlicedExpansions(this._focusX, this._focusZ, 24);
      this._updateHostileAtmosphereAndMood(this._focusX, this._focusZ, 0.016, true);
      this._enforceLoadedArchitectureVisibility();

      if (this.horizonSkirt) {
        if (typeof this.horizonSkirt.syncLoadedSettlementIds === 'function') {
          this.horizonSkirt.syncLoadedSettlementIds(this._collectLoadedSettlementIds());
        }
        if (!explicitFastBoot && typeof this.horizonSkirt.flushImmediateAround === 'function') {
          this.horizonSkirt.flushImmediateAround(
            this._focusX,
            this._focusZ,
            this.chunkStreamer.loadedChunks,
            this.chunkStreamer.renderRadius
          );
        } else {
          this.horizonSkirt.syncWithChunkWindow(
            this._focusX,
            this._focusZ,
            this.chunkStreamer.loadedChunks,
            this.chunkStreamer.renderRadius
          );
        }
      }
      return loadedCount;
    };

    this.chunkStreamer._horizonSyncHookInstalled = true;
  }

  /* ==========================================================================
   * 1. 18-Location Fixed Atlas + 20 Causal Kingdom Settlements & Bounds
   * ======================================================================== */

  applyExpandedCameraBounds(cameraController = this.cameraController) {
    if (cameraController) {
      this.cameraController = cameraController;
      if (typeof cameraController.setBounds === 'function') {
        cameraController.setBounds(EXPANDED_WORLD_CAMERA_BOUNDS);
      }
    }
    const cam = cameraController?.camera || this.renderer3d?.camera || null;
    if (cam) {
      let dirtyProj = false;
      if (typeof cam.far !== 'number' || cam.far < MIN_HORIZON_CAMERA_FAR) {
        cam.far = MIN_HORIZON_CAMERA_FAR;
        dirtyProj = true;
      }
      if (typeof cam.near === 'number' && cam.near > 0.35) {
        cam.near = 0.25;
        dirtyProj = true;
      }
      if (dirtyProj && typeof cam.updateProjectionMatrix === 'function') {
        cam.updateProjectionMatrix();
      }
    }
    return EXPANDED_WORLD_CAMERA_BOUNDS;
  }

  _buildMasterLocationAtlas() {
    const atlas = [];

    const coreAnchors = this.macroGraph.getAnchors(true);
    for (const a of coreAnchors) {
      const baseY = Number(a.baseY ?? a.y ?? 6.0);
      const cleanName = sanitizeSpacedMiddleDot(a.nameZh || a.name || a.id);
      atlas.push({
        id: a.id,
        name: cleanName,
        nameZh: cleanName,
        nameEn: a.nameEn || '',
        sourceType: 'macro_anchor',
        category: a.id === 'anchor_abyss_cathedral' ? 'dungeon' : 'anchor',
        factionId: DEFAULT_ANCHOR_FACTIONS[a.id] || 'wayfarer_guild',
        biome: a.biome,
        biomeKey: a.biome,
        icon: DEFAULT_ANCHOR_ICONS[a.id] || 'icon_crown',
        x: a.x,
        y: baseY,
        z: a.z,
        baseY,
        worldPos: { x: a.x, y: baseY, z: a.z },
        radius: Number(a.radius ?? 54),
        footprintRadius: Number(a.radius ?? 54),
        discoveredOnStart: Boolean(a.discoveredOnStart),
        hiddenOnStart: Boolean(a.hiddenOnStart),
        hiddenUntilQuestFlag: a.hiddenOnStart ? 'active_main_quest' : null,
        description: sanitizeSpacedMiddleDot(a.description || ''),
        lore: sanitizeSpacedMiddleDot(a.description || ''),
        pois: Array.isArray(a.pois) ? [...a.pois] : [],
        floors: [],
        stairsAndLadders: [],
        npcs: [],
        encounters: [],
        props: [],
        complex: null,
      });
    }

    const appendComplex = (c, sourceType) => {
      const wp = c.worldPos || { x: 0, y: 6.0, z: 0 };
      const isHidden = Boolean(c.hiddenUntilQuestFlag);
      const cleanName = sanitizeSpacedMiddleDot(c.name);
      atlas.push({
        id: c.id,
        name: cleanName,
        nameZh: cleanName,
        nameEn: c.nameEn || '',
        sourceType,
        category: c.category || 'settlement',
        factionId: c.factionId || 'wayfarer_guild',
        biome: c.biomeKey,
        biomeKey: c.biomeKey,
        icon: c.icon || 'icon_crown',
        x: wp.x,
        y: wp.y,
        z: wp.z,
        baseY: wp.y,
        worldPos: { x: wp.x, y: wp.y, z: wp.z },
        radius: Number(c.footprintRadius ?? 34),
        footprintRadius: Number(c.footprintRadius ?? 34),
        discoveredOnStart: Boolean(c.discoveredOnStart),
        hiddenOnStart: isHidden,
        hiddenUntilQuestFlag: c.hiddenUntilQuestFlag || null,
        description: sanitizeSpacedMiddleDot(c.lore || ''),
        lore: sanitizeSpacedMiddleDot(c.lore || ''),
        pois: [],
        floors: c.floors || [],
        stairsAndLadders: c.stairsAndLadders || [],
        npcs: c.npcs || [],
        encounters: c.encounters || [],
        props: c.props || [],
        complex: c,
      });
    };

    for (const c of SETTLEMENTS_GROUP_A) {
      appendComplex(c, 'settlement_group_a');
    }
    for (const c of STRONGHOLDS_GROUP_B) {
      appendComplex(c, 'stronghold_group_b');
    }

    return atlas;
  }

  getAllWorldLocations(includeHidden = false) {
    if (includeHidden) {
      return this._masterLocations.map((loc) => ({
        ...loc,
        discovered: this.discoveredLocationIds.has(loc.id),
        unlocked: true,
      }));
    }
    return this._masterLocations
      .filter((loc) => !loc.hiddenOnStart || this.unlockedLocationIds.has(loc.id))
      .map((loc) => ({
        ...loc,
        discovered: this.discoveredLocationIds.has(loc.id),
        unlocked: true,
      }));
  }

  getLocationById(locationId) {
    return this._masterLocations.find((loc) => loc.id === locationId) || null;
  }

  unlockLocation(locationId) {
    if (locationId) {
      this.unlockedLocationIds.add(String(locationId));
      this.discoveredLocationIds.add(String(locationId));
    }
    return this.getLocationById(locationId);
  }

  discoverLocation(locationId) {
    if (locationId) {
      this.discoveredLocationIds.add(String(locationId));
    }
    return this.getLocationById(locationId);
  }

  getProceduralRoadsidePois() {
    return this.proceduralRoadside ? this.proceduralRoadside.pois.slice() : [];
  }

  /**
   * Returns real-time nearby settlements (including 8-morphology Four-Kingdom settlements & prosperity),
   * 18 causal scenic architecture landmarks, 16 hostile dark strongholds & domain alerts,
   * live road caravan wagons & pack-donkey merchant trains, geological wonders, roadside POIs,
   * Guild Branches, 7-Class Grounded Fishing Piers, Blacksmith Forges, Trade Waystations,
   * Cooking Cauldrons, Labyrinth Gates, Homestead Farms, Fauna, roads, and rivers within `radiusM`.
   */
  getNearbyMinimapFeatures(centerX = this._focusX, centerZ = this._focusZ, radiusM = 160) {
    const cx = Number.isFinite(Number(centerX)) ? Number(centerX) : this._focusX;
    const cz = Number.isFinite(Number(centerZ)) ? Number(centerZ) : this._focusZ;
    const r = Math.max(16, Number(radiusM) || 160);
    const rSq = r * r;

    // 1. Nearby Settlements, Towns, Strongholds & Four-Kingdom Procedural Settlements
    const settlements = [];
    for (let i = 0; i < this._masterLocations.length; i++) {
      const loc = this._masterLocations[i];
      if (loc.hiddenOnStart && !this.unlockedLocationIds.has(loc.id)) continue;
      const dx = loc.x - cx;
      const dz = loc.z - cz;
      const reach = r + (loc.footprintRadius || 34) * 0.5;
      const dSq = dx * dx + dz * dz;
      if (dSq <= reach * reach) {
        settlements.push({
          id: loc.id,
          name: loc.nameZh || loc.name,
          nameZh: loc.nameZh || loc.name,
          nameEn: loc.nameEn,
          category: loc.category,
          sourceType: loc.sourceType,
          polityId: loc.polityId || null,
          polityName: loc.polityName || null,
          settlementType: loc.settlementType || loc.category,
          morphologyId: loc.morphologyId || null,
          planningTier: loc.planningTier || null,
          prosperityState: loc.prosperityState || 'prosperous',
          prosperityLabelZh: loc.prosperityLabelZh || '富庶安宁',
          bannerColorHex: loc.bannerColorHex || null,
          factionId: loc.factionId,
          icon: loc.icon,
          x: loc.x,
          y: loc.y,
          z: loc.z,
          radius: loc.footprintRadius || loc.radius || 36,
          dx,
          dz,
          distance: Math.sqrt(dSq),
          discovered: this.discoveredLocationIds.has(loc.id),
        });
      }
    }
    settlements.sort((a, b) => a.distance - b.distance);

    const kingdomSettlements = this.kingdomDirector
      ? this.kingdomDirector.getMinimapMarkers(cx, cz, Math.max(r, 380))
      : [];
    const activeKingdom = this.sampleKingdomAndBiomeAt(cx, cz);

    // 2. Nearby Geological Wonders (24)
    const wonders = [];
    for (let i = 0; i < this.wonders.length; i++) {
      const w = this.wonders[i];
      const wx = w.worldPos?.x ?? w.x ?? 0;
      const wy = w.worldPos?.y ?? w.y ?? 6.0;
      const wz = w.worldPos?.z ?? w.z ?? 0;
      const dx = wx - cx;
      const dz = wz - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq <= rSq) {
        const cleanW = sanitizeSpacedMiddleDot(w.nameZh || w.name || w.id);
        wonders.push({
          id: w.id,
          name: cleanW,
          nameZh: cleanW,
          archetype: w.archetype,
          biomeKey: w.biomeKey,
          icon: w.icon || 'icon_misty',
          x: wx,
          y: wy,
          z: wz,
          dx,
          dz,
          distance: Math.sqrt(dSq),
          loaded: this.loadedWonders.has(w.id),
        });
      }
    }
    wonders.sort((a, b) => a.distance - b.distance);

    // 3. Seed-Driven Procedural Wilderness/Roadside POIs + 18 Causal Scenic Architecture Landmarks + 16 Hostile Dark Sites
    const roadsidePois = this.proceduralRoadside
      ? this.proceduralRoadside.getPoisNear(cx, cz, r)
      : [];
    const scenicLandmarks = this.scenicArchitectureDirector
      ? this.scenicArchitectureDirector.getPlacementsNear(cx, cz, r).map((p) => ({
          id: p.id,
          name: sanitizeSpacedMiddleDot(p.nameZh),
          nameZh: sanitizeSpacedMiddleDot(p.nameZh),
          nameEn: p.nameEn,
          className: p.className,
          category: p.category,
          kind: 'scenic_architecture',
          icon: p.isBridge ? 'icon_compass' : p.isCoastal ? 'icon_anchor' : 'icon_camp',
          x: p.x,
          y: p.y,
          z: p.z,
          dx: p.x - cx,
          dz: p.z - cz,
          distance: p.distanceM,
          loaded: p.loaded,
        }))
      : [];
    const hostileSites = this.hostileDomainDirector
      ? this.hostileDomainDirector.getNearbyMinimapFeatures(cx, cz, r).map((hs) => ({
          ...hs,
          name: sanitizeSpacedMiddleDot(hs.nameZh || hs.name),
          nameZh: sanitizeSpacedMiddleDot(hs.nameZh || hs.name),
          kind: hs.category,
          dx: hs.x - cx,
          dz: hs.z - cz,
          distance: hs.distanceM,
        }))
      : [];
    const neutralEnclaves = this.neutralEnclaveDirector
      ? this.neutralEnclaveDirector.getEnclavesNear(cx, cz, r).map((enc) => {
          const dx = enc.x - cx;
          const dz = enc.z - cz;
          return {
            id: enc.enclaveId,
            enclaveId: enc.enclaveId,
            className: enc.className,
            factionId: enc.factionId,
            factionNameZh: sanitizeSpacedMiddleDot(enc.factionNameZh),
            name: sanitizeSpacedMiddleDot(enc.nameZh),
            nameZh: sanitizeSpacedMiddleDot(enc.nameZh),
            kind: 'neutral_enclave',
            icon: 'icon_camp',
            x: enc.x,
            y: enc.y,
            z: enc.z,
            outskirtsRadiusM: enc.outskirtsRadiusM,
            dx,
            dz,
            distance: Math.hypot(dx, dz),
            loaded: this.neutralEnclaveDirector.loadedEnclaves.has(enc.enclaveId),
          };
        })
      : [];
    const creatureHabitatDens = this.neutralEnclaveDirector
      ? this.neutralEnclaveDirector.getCreatureDensNear(cx, cz, r).map((den) => {
          const dx = den.x - cx;
          const dz = den.z - cz;
          return {
            id: den.denId,
            denId: den.denId,
            className: den.className,
            speciesId: den.speciesId,
            name: sanitizeSpacedMiddleDot(den.nameZh),
            nameZh: sanitizeSpacedMiddleDot(den.nameZh),
            kind: 'creature_habitat_den',
            icon: 'icon_feather',
            x: den.x,
            y: den.y,
            z: den.z,
            footprintRadius: den.footprintRadius,
            dx,
            dz,
            distance: Math.hypot(dx, dz),
            loaded: this.neutralEnclaveDirector.loadedDens.has(den.denId),
          };
        })
      : [];

    // 4. Live Moving 3D Faction Road Patrols & Live 4-Polity Caravan Wagons / Pack Donkey Trains
    const rawPatrols = this.factionSimulator?.patrolSquads || [];
    const patrols = [];
    for (let i = 0; i < rawPatrols.length; i++) {
      const sq = rawPatrols[i];
      if (!sq.active) continue;
      const dx = sq.x - cx;
      const dz = sq.z - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq <= rSq) {
        const cleanSq = sanitizeSpacedMiddleDot(sq.nameZh || sq.name || sq.id);
        patrols.push({
          id: sq.id,
          factionId: sq.factionId,
          name: cleanSq,
          nameZh: cleanSq,
          archetype: sq.archetype,
          state: sq.state,
          icon: sq.icon || 'icon_shield',
          x: sq.x,
          y: sq.y ?? 6.0,
          z: sq.z,
          yaw: sq.yaw || 0,
          dx,
          dz,
          distance: Math.sqrt(dSq),
        });
      }
    }
    patrols.sort((a, b) => a.distance - b.distance);

    const liveCaravans = [];
    if (this.liveCaravanDirector && Array.isArray(this.liveCaravanDirector.convoys)) {
      for (const cv of this.liveCaravanDirector.convoys) {
        const dx = cv.position.x - cx;
        const dz = cv.position.z - cz;
        const dSq = dx * dx + dz * dz;
        if (dSq <= rSq) {
          const cleanCv = sanitizeSpacedMiddleDot(cv.nameZh || cv.id);
          liveCaravans.push({
            id: cv.id,
            convoyType: cv.convoyType,
            polityId: cv.polityId,
            name: cleanCv,
            nameZh: cleanCv,
            kind: 'live_caravan_convoy',
            icon: 'icon_gold',
            underAmbush: Boolean(cv.underAmbush),
            isHailedByPlayer: Boolean(cv.isHailedByPlayer),
            x: cv.position.x,
            y: cv.position.y,
            z: cv.position.z,
            yaw: cv.yaw || 0,
            dx,
            dz,
            distance: Math.sqrt(dSq),
          });
        }
      }
      liveCaravans.sort((a, b) => a.distance - b.distance);
    }

    // 5. Guild Branches, Grounded 7-Class Fishing Piers, Blacksmith Forges, Trade Waystations, Cooking Cauldrons, Labyrinth Gates, Homesteads & Fauna
    const guildBranches = [];
    for (const gb of this._guildRadarPlacements || []) {
      const dx = gb.x - cx;
      const dz = gb.z - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq <= rSq) {
        guildBranches.push({
          ...gb,
          kind: 'guild_branch',
          icon: 'icon_guild_crest',
          dx,
          dz,
          distance: Math.sqrt(dSq),
        });
      }
    }

    const fishingSpots = [];
    for (const sp of this._groundedFishingPierSpots || []) {
      const dx = sp.x - cx;
      const dz = sp.z - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq <= rSq) {
        fishingSpots.push({
          id: sp.id,
          name: sp.nameZh || sp.name,
          nameZh: sp.nameZh || sp.name,
          regionId: sp.regionId,
          pierArchetypeClass: sp.pierArchetypeClass,
          waterSurfaceY: sp.waterSurfaceY,
          kind: 'fishing_spot',
          icon: 'icon_fish_hook',
          x: sp.x,
          y: sp.y,
          z: sp.z,
          dx,
          dz,
          distance: Math.sqrt(dSq),
        });
      }
    }

    const blacksmithForges = [];
    for (const fg of this._groundedBlacksmithForges || []) {
      const dx = fg.x - cx;
      const dz = fg.z - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq <= rSq) {
        blacksmithForges.push({
          id: fg.forgeId,
          name: fg.nameZh,
          nameZh: fg.nameZh,
          kind: 'blacksmith_forge',
          icon: 'icon_anvil',
          x: fg.x,
          y: fg.y,
          z: fg.z,
          dx,
          dz,
          distance: Math.sqrt(dSq),
        });
      }
    }

    const tradeWaystations = [];
    for (const ws of this._groundedTradeWaystations || []) {
      const dx = ws.x - cx;
      const dz = ws.z - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq <= rSq) {
        tradeWaystations.push({
          id: ws.placementId || ws.id,
          marketId: ws.marketId,
          name: ws.nameZh,
          nameZh: ws.nameZh,
          kind: 'trade_waystation',
          icon: 'icon_gold',
          x: ws.x,
          y: ws.y,
          z: ws.z,
          dx,
          dz,
          distance: Math.sqrt(dSq),
        });
      }
    }

    const cookingStations = [];
    for (const st of COOKING_STATIONS || []) {
      const dx = st.x - cx;
      const dz = st.z - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq <= rSq) {
        const cleanSt = sanitizeSpacedMiddleDot(st.name);
        cookingStations.push({
          id: st.id,
          name: cleanSt,
          nameZh: cleanSt,
          regionId: st.regionId,
          kind: 'cooking_cauldron',
          icon: 'icon_chef_cauldron',
          x: st.x,
          y: st.y,
          z: st.z,
          dx,
          dz,
          distance: Math.sqrt(dSq),
        });
      }
    }

    const labyrinthGates = [];
    for (const gt of this._groundedLabyrinthEntrances || []) {
      const dx = gt.x - cx;
      const dz = gt.z - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq <= rSq) {
        const cleanGt = sanitizeSpacedMiddleDot(gt.nameZh);
        labyrinthGates.push({
          id: gt.id,
          name: cleanGt,
          nameZh: cleanGt,
          entranceArchetypeId: gt.resolvedArchetypeId,
          difficultyRank: gt.difficultyRank,
          totalFloors: gt.totalFloors,
          kind: 'labyrinth_gate',
          icon: 'icon_sword',
          x: gt.x,
          y: gt.y,
          z: gt.z,
          dx,
          dz,
          distance: Math.sqrt(dSq),
        });
      }
    }

    const griffonRoosts = [];
    for (const gr of this._groundedGriffonRoosts || []) {
      const dx = gr.x - cx;
      const dz = gr.z - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq <= rSq) {
        griffonRoosts.push({
          id: gr.id,
          name: gr.nameZh,
          nameZh: gr.nameZh,
          kind: 'griffon_roost_waystation',
          icon: 'icon_feather',
          x: gr.x,
          y: gr.y,
          z: gr.z,
          perchDeckY: gr.perchDeckY,
          dx,
          dz,
          distance: Math.sqrt(dSq),
        });
      }
    }

    const causalRoadProps = [];
    for (const rp of this._causalRoadAndBorderProps || []) {
      const dx = rp.x - cx;
      const dz = rp.z - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq <= rSq) {
        causalRoadProps.push({
          id: rp.id,
          name: rp.label,
          nameZh: rp.label,
          propClass: rp.propClass,
          category: rp.category,
          roadTier: rp.roadTier,
          kind: 'causal_road_prop',
          icon: 'icon_compass',
          x: rp.x,
          y: rp.y,
          z: rp.z,
          dx,
          dz,
          distance: Math.sqrt(dSq),
        });
      }
    }

    const homesteads = [];
    for (const hs of HOMESTEAD_SITES || []) {
      const dx = hs.x - cx;
      const dz = hs.z - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq <= rSq) {
        const cleanHs = sanitizeSpacedMiddleDot(hs.name);
        homesteads.push({
          id: hs.id,
          name: cleanHs,
          nameZh: cleanHs,
          regionId: hs.regionId,
          kind: 'homestead_farm',
          icon: 'icon_camp',
          x: hs.x,
          y: hs.y,
          z: hs.z,
          dx,
          dz,
          distance: Math.sqrt(dSq),
        });
      }
    }

    const fauna = [];
    if (this.faunaManager) {
      const nearFauna = this.faunaManager.getFaunaNear(cx, cz, r, false);
      for (let i = 0; i < nearFauna.length; i++) {
        const f = nearFauna[i];
        const dx = f.x - cx;
        const dz = f.z - cz;
        fauna.push({
          id: f.uid,
          creatureId: f.creatureId,
          name: f.nameZh,
          nameZh: f.nameZh,
          ecologicalRole: f.ecologicalRole,
          temperament: f.temperament,
          kind: 'wild_fauna',
          x: f.x,
          y: f.y,
          z: f.z,
          dx,
          dz,
          distance: Math.hypot(dx, dz),
        });
      }
    }

    // 6. Road Samples & Road Polyline Segments + River Segments within radar range
    const roadRadar = this.proceduralRoadside
      ? this.proceduralRoadside.getRoadRadarFeaturesNear(cx, cz, r)
      : { roadPoints: [], roadSegments: [] };

    const rivers = [];
    const padRSq = (r + 24) * (r + 24);
    for (const seg of this.macroGraph?.riverSegments || []) {
      const mx = (seg.ax + seg.bx) * 0.5 - cx;
      const mz = (seg.az + seg.bz) * 0.5 - cz;
      if (mx * mx + mz * mz <= padRSq) {
        rivers.push({
          ax: seg.ax,
          az: seg.az,
          bx: seg.bx,
          bz: seg.bz,
          halfWidth: seg.halfWidth,
          waterY: seg.waterY,
        });
      }
    }

    const outskirtsProps = [];
    for (const op of this._outskirtsAndEnclaveProps || []) {
      const dx = op.x - cx;
      const dz = op.z - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq <= rSq) {
        outskirtsProps.push({
          id: op.id,
          name: op.label,
          nameZh: op.label,
          propType: op.propType,
          propClass: op.propClass,
          category: op.category,
          zoneRole: op.zoneRole,
          kind: 'outskirts_enclave_prop',
          icon: 'icon_compass',
          x: op.x,
          y: op.y,
          z: op.z,
          dx,
          dz,
          distance: Math.sqrt(dSq),
        });
      }
    }

    const combinedPois = [
      ...roadsidePois,
      ...scenicLandmarks,
      ...hostileSites,
      ...neutralEnclaves,
      ...creatureHabitatDens,
      ...guildBranches,
      ...fishingSpots,
      ...blacksmithForges,
      ...tradeWaystations,
      ...cookingStations,
      ...labyrinthGates,
      ...homesteads,
    ];

    return {
      centerX: cx,
      centerZ: cz,
      radiusM: r,
      seed: this.seed,
      activeKingdom,
      hostileDomainStatus: this.evaluateHostileAtmosphereAt(cx, cz),
      kingdomSettlements,
      settlements,
      wonders,
      roadsidePois,
      scenicLandmarks,
      hostileSites,
      neutralEnclaves,
      creatureHabitatDens,
      outskirtsProps,
      liveCaravans,
      wildernessPois: combinedPois,
      pois: combinedPois,
      guildBranches,
      fishingSpots,
      blacksmithForges,
      tradeWaystations,
      cookingStations,
      labyrinthGates,
      griffonRoosts,
      causalRoadProps,
      homesteads,
      fauna,
      patrols,
      roads: roadRadar.roadPoints,
      roadSegments: roadRadar.roadSegments,
      rivers,
    };
  }

  /* ==========================================================================
   * 2. Unified Multi-Elevation Walkability (Kingdoms, Scenic Bridges/Wharves,
   *    Hostile Strongholds & Grounded 7-Class Fishing Piers)
   * ======================================================================== */

  queryExpansionComplexFloorY(wx, wz, refY = null) {
    let bestY = null;
    let bestDist = Infinity;
    const hasRef = typeof refY === 'number' && Number.isFinite(refY);

    for (let i = 0; i < this.expansionComplexes.length; i++) {
      const y = sampleComplexElevationAt(this.expansionComplexes[i], wx, wz, refY);
      if (y === null) continue;
      if (!hasRef) {
        if (bestY === null || y > bestY) bestY = y;
      } else {
        const d = Math.abs(y - refY);
        if (d < bestDist) {
          bestDist = d;
          bestY = y;
        }
      }
    }
    return bestY;
  }

  queryFishingPierDeckY(wx, wz) {
    const spots = this._groundedFishingPierSpots;
    if (Array.isArray(spots)) {
      for (let i = 0; i < spots.length; i++) {
        const sp = spots[i];
        const dx = wx - sp.x;
        const dz = wz - sp.z;
        const r = sp.deckRadiusM || 3.6;
        if (dx * dx + dz * dz <= r * r) {
          return sp.deckWalkableY;
        }
      }
    }
    const roosts = this._groundedGriffonRoosts;
    if (Array.isArray(roosts)) {
      for (let i = 0; i < roosts.length; i++) {
        const gr = roosts[i];
        const dx = wx - gr.x;
        const dz = wz - gr.z;
        const r = gr.perchRadiusM || 1.65;
        if (dx * dx + dz * dz <= r * r) {
          return gr.perchDeckY;
        }
      }
    }
    return null;
  }

  _resolveSpatialDomainId() {
    if (this.isInsideSubterraneanLabyrinth()) {
      const fl = Number(
        this._activeSubterraneanState?.floorIndex ?? this._activeSubterraneanState?.floorNumber ?? 1
      ) || 1;
      return SPATIAL_DOMAIN_IDS.SUBTERRANEAN * 100 + fl;
    }
    const dom = this._currentWorldDomain;
    if (dom === V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS) {
      const fl = Number(
        this._activeSubterraneanState?.floorIndex ?? this._activeSubterraneanState?.floorNumber ?? 2
      ) || 2;
      return SPATIAL_DOMAIN_IDS.SUBTERRANEAN * 100 + fl;
    }
    if (dom === V19_WORLD_DOMAINS.SKYBOUND_FLOATING_ISLANDS) return SPATIAL_DOMAIN_IDS.FLOATING_ISLAND;
    if (dom === V19_WORLD_DOMAINS.MARITIME_SEAFARING) return SPATIAL_DOMAIN_IDS.VESSEL_DECK;
    if (dom === V19_WORLD_DOMAINS.LEASED_PREMISES_INTERIOR) return SPATIAL_DOMAIN_IDS.INTERIOR_INSTANCE;
    return SPATIAL_DOMAIN_IDS.OVERWORLD;
  }

  _resolveCanonicalSpatialDomainId() {
    if (
      this.isInsideSubterraneanLabyrinth() ||
      this._currentWorldDomain === V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS
    ) {
      return SpatialDomainId.SUBTERRANEAN;
    }
    const dom = this._currentWorldDomain;
    if (dom === V19_WORLD_DOMAINS.SKYBOUND_FLOATING_ISLANDS) return SpatialDomainId.FLOATING_ISLAND;
    if (dom === V19_WORLD_DOMAINS.MARITIME_SEAFARING) return SpatialDomainId.VESSEL_DECK;
    if (dom === V19_WORLD_DOMAINS.LEASED_PREMISES_INTERIOR) return SpatialDomainId.INTERIOR_INSTANCE;
    return SpatialDomainId.OVERWORLD;
  }

  /**
   * Return the unified SpatialWorldQuery facade (WP-03-03).
   * @returns {SpatialWorld}
   */
  getSpatialWorld() {
    return this.spatialWorld;
  }

  /**
   * Return the revision-scoped spatial evidence port (Turn 20 WP-20P).
   */
  getSpatialEvidence() {
    return this.spatialEvidence;
  }

  /**
   * Bind ResidentInteractions or ResidentScene so legacy schedule movement skips managed actors
   * and enforces a single move writer per actor per tick.
   */
  setResidents(residentsOrScene) {
    if (!residentsOrScene) {
      this._residents = null;
      this._residentScene = null;
      return;
    }
    if (residentsOrScene.scene && typeof residentsOrScene.scene === 'object') {
      this._residents = residentsOrScene;
      this._residentScene = residentsOrScene.scene;
    } else {
      this._residents = null;
      this._residentScene = residentsOrScene;
    }
  }

  /**
   * Bind the runtime activePaths Map so spatial invalidation immediately drops stale routes.
   */
  setActivePaths(activePaths) {
    this._activePaths = activePaths instanceof Map ? activePaths : null;
  }

  /**
   * Build a placement-scoped, revision-checked fixture sweep probe backed by SpatialWorld.
   */
  createFixtureSweepProbe(placement) {
    return this.spatialEvidence?.createSweepProbe?.(placement) ?? null;
  }

  /**
   * Revoke cached spatial sight, sweep probes, and stale active paths on the same revision bump.
   */
  invalidateSpatialEvidence(reason = 'manual') {
    const rev = this.spatialEvidence?.invalidate?.(reason) ?? 0;
    this.packWorldHydrator?.invalidateSpatialCache?.();
    return rev;
  }

  _setCurrentWorldDomain(nextDomain, reason = 'domain_changed') {
    if (this._currentWorldDomain === nextDomain) return false;
    this._currentWorldDomain = nextDomain;
    this.invalidateSpatialEvidence(reason);
    return true;
  }

  /**
   * Explicitly set or update active character grounding context ({ referenceY, currentFloorId, domainId })
   * so legacy unreferenced queries inherit explicit floor continuity instead of snapping to upper floors.
   */
  setGroundingContext(ctx = null) {
    if (!ctx || typeof ctx !== 'object') {
      this._activeGroundingContext = null;
      return null;
    }
    const rawRef = ctx.referenceY ?? ctx.refY ?? ctx.feetY;
    const hasRef = typeof rawRef === 'number' && Number.isFinite(rawRef);
    const rawFloor = ctx.currentFloorId ?? ctx.floorId;
    this._activeGroundingContext = {
      referenceY: hasRef ? rawRef : null,
      currentFloorId: Number.isInteger(rawFloor) ? rawFloor : null,
      domainId: Number.isInteger(ctx.domainId) ? ctx.domainId : null,
    };
    return this._activeGroundingContext;
  }

  clearGroundingContext() {
    this._activeGroundingContext = null;
  }

  getGroundingContext() {
    return this._activeGroundingContext ? { ...this._activeGroundingContext } : null;
  }

  withGroundingContext(ctx, fn) {
    const prev = this._activeGroundingContext;
    this.setGroundingContext(ctx);
    try {
      return fn();
    } finally {
      this._activeGroundingContext = prev;
    }
  }

  _normalizeWalkableRefContext(refYOrCtx) {
    if (typeof refYOrCtx === 'number' && Number.isFinite(refYOrCtx)) {
      return {
        hasRef: true,
        refY: refYOrCtx,
        currentFloorId: this._activeGroundingContext?.currentFloorId ?? null,
        domainId: this._activeGroundingContext?.domainId ?? null,
      };
    }
    if (refYOrCtx && typeof refYOrCtx === 'object') {
      const r = refYOrCtx.referenceY ?? refYOrCtx.refY ?? refYOrCtx.feetY;
      const hasRef = typeof r === 'number' && Number.isFinite(r);
      const fl = refYOrCtx.currentFloorId ?? refYOrCtx.floorId;
      return {
        hasRef,
        refY: hasRef ? r : null,
        currentFloorId: Number.isInteger(fl) ? fl : null,
        domainId: Number.isInteger(refYOrCtx.domainId) ? refYOrCtx.domainId : null,
      };
    }
    if (this._activeGroundingContext) {
      const r = this._activeGroundingContext.referenceY;
      const hasRef = typeof r === 'number' && Number.isFinite(r);
      return {
        hasRef,
        refY: hasRef ? r : null,
        currentFloorId: this._activeGroundingContext.currentFloorId,
        domainId: this._activeGroundingContext.domainId,
      };
    }
    return {
      hasRef: false,
      refY: null,
      currentFloorId: null,
      domainId: null,
    };
  }

  _initDirectorGroundingFastCache() {
    const slots = 65536;
    this._dgSlots = slots;
    this._dgMask = slots - 1;
    this._dgKeyQx = new Int32Array(slots);
    this._dgKeyQz = new Int32Array(slots);
    this._dgKeyDom = new Int16Array(slots);
    this._dgKeyRef = new Int32Array(slots);
    this._dgKeyFloor = new Int16Array(slots);
    this._dgKeyRev = new Uint32Array(slots);
    this._dgHasY = new Uint8Array(slots);
    this._dgValY = new Float64Array(slots);
    this._dgValWalk = new Int8Array(slots);
    this._dgValWalk.fill(-1);
  }

  _clearDirectorGroundingFastCache() {
    if (this._dgKeyRev) {
      this._dgKeyRev.fill(0);
    }
    if (this._dgValWalk) {
      this._dgValWalk.fill(-1);
    }
  }

  _getCombinedSpatialRevision() {
    const shcRev = this.spatialHeightCache ? this.spatialHeightCache.revision >>> 0 : 1;
    const sw = this.spatialWorld;
    const swRev = sw ? sw.revision >>> 0 : 1;
    let combined = (Math.imul(shcRev, 65537) + swRev) >>> 0;
    if (sw && !sw._disposed) {
      if (sw._surfaceProviders && sw._surfaceProviders.size > 0) {
        for (const p of sw._surfaceProviders) {
          if (p && Number.isFinite(p._revision)) {
            combined = Math.imul(combined ^ (p._revision >>> 0), 0x9e3779b1) >>> 0;
          }
        }
      }
      if (sw._colliderProviders && sw._colliderProviders.size > 0) {
        for (const p of sw._colliderProviders) {
          if (p && Number.isFinite(p._revision)) {
            combined = Math.imul(combined ^ (p._revision >>> 0), 0x85ebca6b) >>> 0;
          }
        }
      }
    }
    return combined === 0 ? 1 : combined;
  }

  _hasCustomSpatialWorldData() {
    if (!this.spatialWorld || this.spatialWorld._disposed) return false;
    return (
      this.spatialWorld.revision !== this._initialSpatialWorldRevision ||
      this.spatialWorld._surfaceSpanGroups.size > 0 ||
      this.spatialWorld._colliderProviders.size > (this.wonderWorld.fields.size ? 1 : 0) ||
      this.spatialWorld._surfaceProviders.size > (this._directorSurfaceProvider ? 1 : 0)
    );
  }

  _getCustomProviderBounds(provider) {
    if (!provider || !(provider._floorRecords instanceof Map) || !Number.isFinite(provider._revision)) {
      return null;
    }
    if (!this._customProviderBoundsCache) {
      this._customProviderBoundsCache = new WeakMap();
    }
    const rev = provider._revision;
    const cached = this._customProviderBoundsCache.get(provider);
    if (cached && cached.rev === rev) return cached;

    const count = provider._floorRecords.size;
    if (count === 0) {
      const empty = { rev, count: 0, alwaysCustom: false, minX: 0, maxX: 0, minZ: 0, maxZ: 0, cellSize: 8, cells: null };
      this._customProviderBoundsCache.set(provider, empty);
      return empty;
    }

    // 0.40m conservatively covers BuildingPhysicsRegistry.querySupport radius (0.30m)
    // plus sampleBuildingFloorSpanAtWorldXZ edge tolerance (min(0.08, 0.30 * 0.25) = 0.075m).
    const pad = 0.40;
    const cellSize = 8;
    const invCell = 1 / cellSize;
    const cells = new Map();
    let uMinX = Infinity;
    let uMaxX = -Infinity;
    let uMinZ = Infinity;
    let uMaxZ = -Infinity;
    for (const rec of provider._floorRecords.values()) {
      const b = rec?.worldAabb;
      if (!b || !b.min || !b.max) {
        const fallback = { rev, count, alwaysCustom: true, minX: -Infinity, maxX: Infinity, minZ: -Infinity, maxZ: Infinity, cellSize, cells: null };
        this._customProviderBoundsCache.set(provider, fallback);
        return fallback;
      }
      const x0 = b.min.x - pad;
      const x1 = b.max.x + pad;
      const z0 = b.min.z - pad;
      const z1 = b.max.z + pad;
      if (x0 < uMinX) uMinX = x0;
      if (x1 > uMaxX) uMaxX = x1;
      if (z0 < uMinZ) uMinZ = z0;
      if (z1 > uMaxZ) uMaxZ = z1;
      const cMinX = Math.floor(x0 * invCell);
      const cMaxX = Math.floor(x1 * invCell);
      const cMinZ = Math.floor(z0 * invCell);
      const cMaxZ = Math.floor(z1 * invCell);
      for (let cz = cMinZ; cz <= cMaxZ; cz += 1) {
        for (let cx = cMinX; cx <= cMaxX; cx += 1) {
          const key = (cx + 32768) * 65536 + (cz + 32768);
          let arr = cells.get(key);
          if (!arr) {
            arr = [];
            cells.set(key, arr);
          }
          arr.push(x0, x1, z0, z1);
        }
      }
    }
    const entry = { rev, count, alwaysCustom: false, minX: uMinX, maxX: uMaxX, minZ: uMinZ, maxZ: uMaxZ, cellSize, cells };
    this._customProviderBoundsCache.set(provider, entry);
    return entry;
  }

  _hasProviderSupportCandidateAt(provider, wx, wz, precomputedBounds = undefined) {
    if (!provider || typeof provider.querySupport !== 'function') return false;
    const bounds = precomputedBounds !== undefined ? precomputedBounds : this._getCustomProviderBounds(provider);
    if (!bounds) return true; // Unknown custom provider: conservatively query it.
    if (bounds.alwaysCustom) return true;
    if (bounds.count === 0) return false;
    if (wx < bounds.minX || wx > bounds.maxX || wz < bounds.minZ || wz > bounds.maxZ) return false;
    const cx = Math.floor(wx * 0.125);
    const cz = Math.floor(wz * 0.125);
    const arr = bounds.cells.get((cx + 32768) * 65536 + (cz + 32768));
    if (!arr) return false;
    for (let i = 0; i < arr.length; i += 4) {
      if (wx >= arr[i] && wx <= arr[i + 1] && wz >= arr[i + 2] && wz <= arr[i + 3]) {
        return true;
      }
    }
    return false;
  }

  _isFlatSurfaceRegistry(provider) {
    return Boolean(
      provider &&
        provider._domains instanceof Map &&
        Number.isFinite(provider._revision) &&
        provider._totalSlopeTriangles === 0
    );
  }

  _getFlattenedSpatialProviders(sw) {
    const sSize = sw._surfaceProviders ? sw._surfaceProviders.size : 0;
    const cSize = sw._colliderProviders ? sw._colliderProviders.size : 0;
    const swRev = sw.revision >>> 0;
    const hasSampler = Boolean(sw._heightSampler);
    let snap = this._flatProviderSnap;
    if (
      !snap ||
      snap.sw !== sw ||
      snap.swRev !== swRev ||
      snap.sSize !== sSize ||
      snap.cSize !== cSize ||
      snap.hasSampler !== hasSampler
    ) {
      const surf = [];
      if (sw._surfaceProviders) {
        for (const p of sw._surfaceProviders) {
          if (p && p !== this._directorSurfaceProvider) surf.push(p);
        }
      }
      const col = [];
      const colBounds = [];
      const colRevs = [];
      let hasExternalWalkableProvider = false;
      let hasWonderColliderProvider = false;
      if (sw._colliderProviders) {
        for (const p of sw._colliderProviders) {
          if (p) {
            col.push(p);
            const bounds = typeof p.querySupport === 'function' ? this._getCustomProviderBounds(p) : null;
            colBounds.push(bounds);
            colRevs.push(Number.isFinite(p._revision) ? p._revision : -1);
            if (!bounds && typeof p.queryCollidersInAabb === 'function') {
              if (p === this.wonderWorld) {
                hasWonderColliderProvider = true;
              } else {
                hasExternalWalkableProvider = true;
              }
            }
          }
        }
      }
      const hasDirectSpansOrSampler = Boolean(
        (sw._surfaceSpanGroups && sw._surfaceSpanGroups.size > 0) ||
          (sw._surfaceCells && sw._surfaceCells.size > 0) ||
          (sw._globalSpans && sw._globalSpans.size > 0) ||
          hasSampler
      );
      let hasWalkableDirectColliders = false;
      if (sw._collidersById && sw._collidersById.size > 0) {
        for (const c of sw._collidersById.values()) {
          if (
            c &&
            !c.isTrigger &&
            (c.kind === 'aabb' || c.kind === 'obb') &&
            (c.surfaceFlags ?? SurfaceFlags.WALKABLE) !== SurfaceFlags.NONE
          ) {
            hasWalkableDirectColliders = true;
            break;
          }
        }
      }
      snap = {
        sw,
        swRev,
        sSize,
        cSize,
        hasSampler,
        hasDirectSpansOrSampler,
        hasWalkableDirectColliders,
        hasExternalWalkableProvider,
        hasWonderColliderProvider,
        surf,
        col,
        colBounds,
        colRevs,
      };
      this._flatProviderSnap = snap;
    } else {
      // Refresh cached BuildingPhysicsRegistry bounds only if a provider mutated its _revision in place
      const col = snap.col;
      const colBounds = snap.colBounds;
      const colRevs = snap.colRevs;
      for (let i = 0; i < col.length; i += 1) {
        const p = col[i];
        const curRev = Number.isFinite(p._revision) ? p._revision : -1;
        if (curRev !== colRevs[i]) {
          colRevs[i] = curRev;
          colBounds[i] = typeof p.querySupport === 'function' ? this._getCustomProviderBounds(p) : null;
        }
      }
    }
    return snap;
  }

  _probeBaseVoxelCacheRev(wx, wz, domainId) {
    const shcRev = this.spatialHeightCache ? this.spatialHeightCache.revision >>> 0 : 1;
    const sw = this.spatialWorld;
    if (!sw || sw._disposed) {
      const c = (Math.imul(shcRev, 65537) + 1) >>> 0;
      return c === 0 ? 1 : c;
    }

    const snap = this._getFlattenedSpatialProviders(sw);
    if (
      snap.hasDirectSpansOrSampler ||
      snap.hasWalkableDirectColliders ||
      snap.hasExternalWalkableProvider ||
      (snap.hasWonderColliderProvider && this._hasWonderFieldNear(wx, wz))
    ) {
      return 0;
    }
    let combined = (Math.imul(shcRev, 65537) + snap.swRev) >>> 0;

    const surf = snap.surf;
    for (let i = 0; i < surf.length; i += 1) {
      const provider = surf[i];
      if (Number.isFinite(provider._revision)) {
        combined = Math.imul(combined ^ (provider._revision >>> 0), 0x9e3779b1) >>> 0;
      }
      if (this._isFlatSurfaceRegistry(provider)) continue;
      let extSpans = null;
      if (typeof provider.querySpansAt === 'function') {
        extSpans = provider.querySpansAt(wx, wz, domainId, 0.02);
      } else if (typeof provider.getSpansAt === 'function') {
        extSpans = provider.getSpansAt(wx, wz, domainId, 0.02);
      } else if (typeof provider.querySurfaceSpans === 'function') {
        extSpans = provider.querySurfaceSpans(wx, wz, 0.02, domainId);
      } else {
        continue;
      }
      if (Array.isArray(extSpans) && extSpans.length > 0) return 0;
    }

    const col = snap.col;
    const colBounds = snap.colBounds;
    for (let i = 0; i < col.length; i += 1) {
      const provider = col[i];
      if (Number.isFinite(provider._revision)) {
        combined = Math.imul(combined ^ (provider._revision >>> 0), 0x85ebca6b) >>> 0;
      }
      if (this._hasProviderSupportCandidateAt(provider, wx, wz, colBounds[i])) return 0;
    }

    return combined === 0 ? 1 : combined;
  }

  _canUseVoxelCellCacheAt(wx, wz, domainId) {
    return this._probeBaseVoxelCacheRev(wx, wz, domainId) !== 0;
  }

  _hasWonderFieldNear(wx, wz) {
    const ww = this.wonderWorld;
    if (!ww || !ww.fields || ww.fields.size === 0) return false;
    const size = ww.fields.size;
    let snap = this._wonderFieldBoundsSnap;
    if (!snap || snap.ww !== ww || snap.size !== size) {
      const aabbs = new Float64Array(size * 4);
      let idx = 0;
      let valid = true;
      let uMinX = Infinity;
      let uMaxX = -Infinity;
      let uMinZ = Infinity;
      let uMaxZ = -Infinity;
      for (const f of ww.fields.values()) {
        if (!f || !Array.isArray(f.min) || !Array.isArray(f.max)) {
          valid = false;
          break;
        }
        const x0 = f.min[0];
        const x1 = f.max[0];
        const z0 = f.min[2];
        const z1 = f.max[2];
        aabbs[idx] = x0;
        aabbs[idx + 1] = x1;
        aabbs[idx + 2] = z0;
        aabbs[idx + 3] = z1;
        idx += 4;
        if (x0 < uMinX) uMinX = x0;
        if (x1 > uMaxX) uMaxX = x1;
        if (z0 < uMinZ) uMinZ = z0;
        if (z1 > uMaxZ) uMaxZ = z1;
      }
      snap = { ww, size, valid, uMinX, uMaxX, uMinZ, uMaxZ, aabbs };
      this._wonderFieldBoundsSnap = snap;
    }
    if (!snap.valid) return true;
    if (wx < snap.uMinX || wx > snap.uMaxX || wz < snap.uMinZ || wz > snap.uMaxZ) return false;
    const aabbs = snap.aabbs;
    for (let i = 0; i < aabbs.length; i += 4) {
      if (wx >= aabbs[i] && wx <= aabbs[i + 1] && wz >= aabbs[i + 2] && wz <= aabbs[i + 3]) {
        return true;
      }
    }
    return false;
  }

  _hasAnyPotentialSpanProvider(domainId, wx, wz) {
    const sw = this.spatialWorld;
    if (!sw || sw._disposed) return false;
    if (sw._surfaceSpanGroups.size > 0) return true;
    for (const provider of sw._surfaceProviders) {
      if (!provider || provider === this._directorSurfaceProvider) continue;
      if (provider._domains instanceof Map) {
        if (provider._totalSpans > 0) return true;
        continue;
      }
      if (typeof provider.querySpansAt === 'function') {
        const ext = provider.querySpansAt(wx, wz, domainId, 0.02);
        if (Array.isArray(ext) && ext.length > 0) return true;
      } else if (
        typeof provider.getSpansAt === 'function' ||
        typeof provider.querySurfaceSpans === 'function'
      ) {
        return true;
      }
    }
    return false;
  }

  _hasCustomSpatialWorldLayersAt(wx, wz, domainId = SpatialDomainId.OVERWORLD) {
    const sw = this.spatialWorld;
    if (!sw || sw._disposed) return false;
    if (this._hasAnyPotentialSpanProvider(domainId, wx, wz)) return true;
    if (sw._colliderProviders.size > 0) {
      for (const provider of sw._colliderProviders) {
        if (this._hasProviderSupportCandidateAt(provider, wx, wz)) return true;
      }
    }
    return false;
  }

  invalidateSpatialHeightCache(reason = 'manual') {
    this._clearDirectorGroundingFastCache();
    this.invalidateSpatialEvidence(reason);
    return this.spatialHeightCache ? this.spatialHeightCache.invalidate(reason) : 0;
  }

  getSpatialHeightCacheMetrics() {
    return this.spatialHeightCache ? this.spatialHeightCache.getMetrics() : null;
  }

  /**
   * Collect all continent terrain, macro bridge, and 8m-hashed multi-story architecture
   * elevation candidates at (wx, wz) WITHOUT discarding lower floors or under-bridge riverbanks.
   */
  _collectContinentElevationLayersAt(wx, wz, domainId = SpatialDomainId.OVERWORLD, useSpatialIndex = true) {
    let rawGroundY = 0;
    let groundSurfaceY = 0;
    let groundWalkable = true;
    let isWaterSurface = false;
    let macroBridgeY = null;
    const rock = domainId === SpatialDomainId.OVERWORLD && this.wonderWorld.column(wx, wz);
    if (rock) {
      const { groundY, waterY, runs } = rock;
      const deep = waterY !== null && waterY - groundY > 0.30;
      const layers = runs.map((run, i) => {
        const [normalX, normalY, normalZ] = run.normal;
        const headroomM = i + 1 < runs.length ? runs[i + 1].bottomY - run.topY : null;
        const walkable = !(i === 0 && deep) && normalY >= DEFAULT_MIN_GROUND_NORMAL_Y &&
          (headroomM === null || headroomM >= 1.75);
        return { id: 100000 + i, domainId, floorId: i, ownerId: 600, y: run.topY, topY: run.topY,
          bottomY: run.bottomY, normalX, normalY, normalZ, headroomM,
          flags: walkable ? SurfaceFlags.WALKABLE : SurfaceFlags.DIFFICULT_TERRAIN,
          kind: 'wonder', sourceColliderId: null };
      });
      if (waterY !== null) {
        layers.push({ id: 100000 + runs.length, domainId, floorId: 0, ownerId: 600,
          y: waterY, topY: waterY, bottomY: groundY, normalX: 0, normalY: 1, normalZ: 0,
          flags: SurfaceFlags.WATER, kind: 'water', sourceColliderId: null });
      }
      return { rawGroundY: deep ? waterY : groundY, groundSurfaceY: groundY,
        groundWalkable: Boolean(layers[0].flags & SurfaceFlags.WALKABLE),
        isWaterSurface: waterY !== null, macroBridgeY, layers, rock };
    }

    if (this.macroGraph && typeof this.macroGraph.sampleMacro === 'function') {
      const s = this.macroGraph.sampleMacro(wx, wz);
      groundSurfaceY = Number(s.height) || 0;
      isWaterSurface = Boolean(s.isWater);
      rawGroundY = s.isWater ? Number(s.waterY) : groundSurfaceY;
      const deepWater = Boolean(s.isWater && s.waterY - s.height > 0.30);
      groundWalkable = !s.isWaterfall && !deepWater;
      if (s.bridgeY !== null && s.bridgeY !== undefined && Number.isFinite(s.bridgeY)) {
        macroBridgeY = Number(s.bridgeY);
      }
    } else if (this._rawNavGetWalkableY) {
      rawGroundY = Number(this._rawNavGetWalkableY(wx, wz, null)) || 0;
      groundSurfaceY = rawGroundY;
      groundWalkable = this._rawNavIsWalkable ? Boolean(this._rawNavIsWalkable(wx, wz, null)) : true;
    }

    const layers = [];
    let autoSpanId = 100000;

    if (groundWalkable) {
      layers.push({
        id: autoSpanId++,
        domainId,
        floorId: 0,
        ownerId: 0,
        y: groundSurfaceY,
        topY: groundSurfaceY,
        bottomY: groundSurfaceY - 2.0,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: SurfaceFlags.WALKABLE,
        kind: 'terrain',
        sourceColliderId: null,
      });
    } else if (isWaterSurface) {
      layers.push({
        id: autoSpanId++,
        domainId,
        floorId: 0,
        ownerId: 0,
        y: rawGroundY,
        topY: rawGroundY,
        bottomY: groundSurfaceY,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: SurfaceFlags.WATER,
        kind: 'water',
        sourceColliderId: null,
      });
    }

    if (macroBridgeY !== null) {
      layers.push({
        id: autoSpanId++,
        domainId,
        floorId: 1,
        ownerId: 1,
        y: macroBridgeY,
        topY: macroBridgeY,
        bottomY: macroBridgeY - 0.35,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: SurfaceFlags.WALKABLE | SurfaceFlags.BRIDGE,
        kind: 'macro_bridge',
        sourceColliderId: null,
      });
    }

    const inferFloorId = (yVal, explicitFloor, baseKindFlag = false) => {
      if (Number.isInteger(explicitFloor)) return explicitFloor;
      if (yVal > groundSurfaceY + 1.35) {
        return Math.max(1, Math.round((yVal - groundSurfaceY) / 3.4));
      }
      return baseKindFlag ? 1 : 0;
    };

    if (useSpatialIndex && this.spatialHeightCache && !this.spatialHeightCache._disposed) {
      this.spatialHeightCache._ensureStructureIndexFresh();
      const bx = Math.floor(wx / 8);
      const bz = Math.floor(wz / 8);
      const bucketKey = (bx + 32768) * 65536 + (bz + 32768);
      const bucket = this.spatialHeightCache._structureBuckets.get(bucketKey);

      if (bucket) {
        if (bucket.complexes) {
          for (let i = 0; i < bucket.complexes.length; i++) {
            const c = bucket.complexes[i];
            const wp = c.worldPos || { x: 0, z: 0 };
            const reach = (c.footprintRadius || 34) + 8.0;
            if (Math.abs(wx - wp.x) > reach || Math.abs(wz - wp.z) > reach) continue;

            if (Array.isArray(c.stairsAndLadders)) {
              for (let s = 0; s < c.stairsAndLadders.length; s++) {
                const st = c.stairsAndLadders[s];
                if (st.type === 'ladder' || st.type === 'jump_gap') continue;
                if (
                  typeof st.minX === 'number' &&
                  wx >= st.minX &&
                  wx <= st.maxX &&
                  wz >= st.minZ &&
                  wz <= st.maxZ
                ) {
                  let rampY = (st.bottomY + st.topY) * 0.5;
                  const bx0 = st.bottomExit?.x;
                  const bz0 = st.bottomExit?.z;
                  const tx0 = st.topExit?.x;
                  const tz0 = st.topExit?.z;
                  if (
                    typeof bx0 === 'number' &&
                    typeof bz0 === 'number' &&
                    typeof tx0 === 'number' &&
                    typeof tz0 === 'number'
                  ) {
                    const vx = tx0 - bx0;
                    const vz = tz0 - bz0;
                    const lenSq = vx * vx + vz * vz;
                    if (lenSq > 1e-5) {
                      const t = clamp(((wx - bx0) * vx + (wz - bz0) * vz) / lenSq, 0, 1);
                      rampY = st.bottomY + (st.topY - st.bottomY) * t;
                    }
                  }
                  layers.push({
                    id: autoSpanId++,
                    domainId,
                    floorId: inferFloorId(rampY, st.floorIndex, true),
                    ownerId: 10 + i,
                    y: rampY,
                    topY: rampY,
                    bottomY: rampY - 0.30,
                    normalX: 0,
                    normalY: 1,
                    normalZ: 0,
                    flags: SurfaceFlags.WALKABLE | SurfaceFlags.STAIRS,
                    kind: 'complex_stair',
                    sourceColliderId: null,
                  });
                }
              }
            }

            if (Array.isArray(c.floors)) {
              for (let f = 0; f < c.floors.length; f++) {
                const fl = c.floors[f];
                if (wx >= fl.minX && wx <= fl.maxX && wz >= fl.minZ && wz <= fl.maxZ) {
                  layers.push({
                    id: autoSpanId++,
                    domainId,
                    floorId: inferFloorId(fl.y, fl.floorIndex, false),
                    ownerId: 10 + i,
                    y: fl.y,
                    topY: fl.y,
                    bottomY: fl.y - 0.35,
                    normalX: 0,
                    normalY: 1,
                    normalZ: 0,
                    flags: SurfaceFlags.WALKABLE | SurfaceFlags.INDOOR,
                    kind: 'complex',
                    sourceColliderId: null,
                  });
                }
              }
            }
          }
        }

        if (bucket.kingdomFloors) {
          for (let i = 0; i < bucket.kingdomFloors.length; i++) {
            const fl = bucket.kingdomFloors[i];
            if (wx >= fl.minX && wx <= fl.maxX && wz >= fl.minZ && wz <= fl.maxZ) {
              layers.push({
                id: autoSpanId++,
                domainId,
                floorId: inferFloorId(fl.y, fl.floorIndex, false),
                ownerId: 100 + i,
                y: fl.y,
                topY: fl.y,
                bottomY: fl.y - 0.35,
                normalX: 0,
                normalY: 1,
                normalZ: 0,
                flags: SurfaceFlags.WALKABLE | SurfaceFlags.INDOOR,
                kind: 'kingdom',
                sourceColliderId: null,
              });
            }
          }
        }

        if (bucket.scenic) {
          for (let i = 0; i < bucket.scenic.length; i++) {
            const p = bucket.scenic[i];
            const dx = wx - p.x;
            const dz = wz - p.z;
            if (Math.abs(dx) > p.r || Math.abs(dz) > p.r) continue;
            const lx = dx * p.cosNeg + dz * p.sinNeg;
            const lz = -dx * p.sinNeg + dz * p.cosNeg;
            for (let s = 0; s < p.surfaces.length; s++) {
              const sf = p.surfaces[s];
              if (lx >= sf.minX && lx <= sf.maxX && lz >= sf.minZ && lz <= sf.maxZ) {
                const deckY = p.y + sf.dy;
                layers.push({
                  id: autoSpanId++,
                  domainId,
                  floorId: inferFloorId(deckY, sf.floorIndex, true),
                  ownerId: 200 + i,
                  y: deckY,
                  topY: deckY,
                  bottomY: deckY - 0.35,
                  normalX: 0,
                  normalY: 1,
                  normalZ: 0,
                  flags: SurfaceFlags.WALKABLE | SurfaceFlags.BRIDGE,
                  kind: 'scenic',
                  sourceColliderId: null,
                });
              }
            }
          }
        }

        if (bucket.hostile) {
          for (let i = 0; i < bucket.hostile.length; i++) {
            const st = bucket.hostile[i];
            const dx = wx - st.x;
            const dz = wz - st.z;
            if (Math.abs(dx) > st.r || Math.abs(dz) > st.r) continue;
            const lx = dx * st.cosNeg + dz * st.sinNeg;
            const lz = -dx * st.sinNeg + dz * st.cosNeg;
            for (let s = 0; s < st.surfaces.length; s++) {
              const sf = st.surfaces[s];
              if (lx >= sf.minX && lx <= sf.maxX && lz >= sf.minZ && lz <= sf.maxZ) {
                const wy = st.y + sf.y;
                layers.push({
                  id: autoSpanId++,
                  domainId,
                  floorId: inferFloorId(wy, sf.floorIndex, false),
                  ownerId: 300 + i,
                  y: wy,
                  topY: wy,
                  bottomY: wy - 0.35,
                  normalX: 0,
                  normalY: 1,
                  normalZ: 0,
                  flags: SurfaceFlags.WALKABLE,
                  kind: 'hostile',
                  sourceColliderId: null,
                });
              }
            }
          }
        }

        if (bucket.neutral) {
          for (let i = 0; i < bucket.neutral.length; i++) {
            const ne = bucket.neutral[i];
            const dx = wx - ne.x;
            const dz = wz - ne.z;
            if (Math.abs(dx) > ne.spanX || Math.abs(dz) > ne.spanZ) continue;
            const lx = dx * ne.cosNeg + dz * ne.sinNeg;
            const lz = -dx * ne.sinNeg + dz * ne.cosNeg;
            for (let s = 0; s < ne.surfaces.length; s++) {
              const sf = ne.surfaces[s];
              if (lx >= sf.minX && lx <= sf.maxX && lz >= sf.minZ && lz <= sf.maxZ) {
                const wy = ne.y + sf.y;
                layers.push({
                  id: autoSpanId++,
                  domainId,
                  floorId: inferFloorId(wy, sf.floorIndex, false),
                  ownerId: 400 + i,
                  y: wy,
                  topY: wy,
                  bottomY: wy - 0.35,
                  normalX: 0,
                  normalY: 1,
                  normalZ: 0,
                  flags: SurfaceFlags.WALKABLE,
                  kind: 'neutral_enclave',
                  sourceColliderId: null,
                });
              }
            }
          }
        }

        if (bucket.piers) {
          for (let i = 0; i < bucket.piers.length; i++) {
            const sp = bucket.piers[i];
            const dx = wx - sp.x;
            const dz = wz - sp.z;
            if (dx * dx + dz * dz <= sp.rSq) {
              layers.push({
                id: autoSpanId++,
                domainId,
                floorId: inferFloorId(sp.y, null, true),
                ownerId: 500 + i,
                y: sp.y,
                topY: sp.y,
                bottomY: sp.y - 0.30,
                normalX: 0,
                normalY: 1,
                normalZ: 0,
                flags: SurfaceFlags.WALKABLE | SurfaceFlags.BRIDGE,
                kind: 'pier',
                sourceColliderId: null,
              });
            }
          }
        }

        if (bucket.wonderFloors) {
          for (let i = 0; i < bucket.wonderFloors.length; i++) {
            const fl = bucket.wonderFloors[i];
            if (wx >= fl.minX && wx <= fl.maxX && wz >= fl.minZ && wz <= fl.maxZ) {
              layers.push({
                id: autoSpanId++,
                domainId,
                floorId: inferFloorId(fl.y, fl.floorIndex, false),
                ownerId: 600 + i,
                y: fl.y,
                topY: fl.y,
                bottomY: fl.y - 0.40,
                normalX: 0,
                normalY: 1,
                normalZ: 0,
                flags: SurfaceFlags.WALKABLE,
                kind: 'wonder',
                sourceColliderId: null,
              });
            }
          }
        }

        if (bucket.pois) {
          for (let i = 0; i < bucket.pois.length; i++) {
            const p = bucket.pois[i];
            const dx = wx - p.x;
            const dz = wz - p.z;
            if (Math.abs(dx) > p.r || Math.abs(dz) > p.r) continue;
            const lx = dx * p.cosNeg - dz * p.sinNeg;
            const lz = dx * p.sinNeg + dz * p.cosNeg;
            const d = p.deckOffset;
            if (lx >= d.minX && lx <= d.maxX && lz >= d.minZ && lz <= d.maxZ) {
              const deckY = p.y + d.dy;
              layers.push({
                id: autoSpanId++,
                domainId,
                floorId: inferFloorId(deckY, null, false),
                ownerId: 700 + i,
                y: deckY,
                topY: deckY,
                bottomY: deckY - 0.30,
                normalX: 0,
                normalY: 1,
                normalZ: 0,
                flags: SurfaceFlags.WALKABLE,
                kind: 'poi',
                sourceColliderId: null,
              });
            }
          }
        }

        if (bucket.custom) {
          for (let i = 0; i < bucket.custom.length; i++) {
            const cf = bucket.custom[i];
            if (wx >= cf.minX && wx <= cf.maxX && wz >= cf.minZ && wz <= cf.maxZ) {
              layers.push({
                id: autoSpanId++,
                domainId,
                floorId: inferFloorId(cf.y, cf.floorIndex, false),
                ownerId: 800 + i,
                y: cf.y,
                topY: cf.y,
                bottomY: cf.y - 0.35,
                normalX: 0,
                normalY: 1,
                normalZ: 0,
                flags: SurfaceFlags.WALKABLE,
                kind: cf.kind || 'custom',
                sourceColliderId: null,
              });
            }
          }
        }
      }
    } else {
      // Uncached ground-truth full scan across all 8 continent structure catalogs (used by _computeUncachedWalkableY)
      if (Array.isArray(this.expansionComplexes)) {
        for (let i = 0; i < this.expansionComplexes.length; i++) {
          const c = this.expansionComplexes[i];
          if (!c) continue;
          const wp = c.worldPos || { x: 0, z: 0 };
          const reach = (c.footprintRadius || 34) + 8.0;
          if (Math.abs(wx - wp.x) > reach || Math.abs(wz - wp.z) > reach) continue;
          if (Array.isArray(c.stairsAndLadders)) {
            for (let s = 0; s < c.stairsAndLadders.length; s++) {
              const st = c.stairsAndLadders[s];
              if (st.type === 'ladder' || st.type === 'jump_gap') continue;
              if (typeof st.minX === 'number' && wx >= st.minX && wx <= st.maxX && wz >= st.minZ && wz <= st.maxZ) {
                let rampY = (st.bottomY + st.topY) * 0.5;
                const bx0 = st.bottomExit?.x;
                const bz0 = st.bottomExit?.z;
                const tx0 = st.topExit?.x;
                const tz0 = st.topExit?.z;
                if (typeof bx0 === 'number' && typeof bz0 === 'number' && typeof tx0 === 'number' && typeof tz0 === 'number') {
                  const vx = tx0 - bx0;
                  const vz = tz0 - bz0;
                  const lenSq = vx * vx + vz * vz;
                  if (lenSq > 1e-5) {
                    const t = clamp(((wx - bx0) * vx + (wz - bz0) * vz) / lenSq, 0, 1);
                    rampY = st.bottomY + (st.topY - st.bottomY) * t;
                  }
                }
                layers.push({
                  id: autoSpanId++,
                  domainId,
                  floorId: inferFloorId(rampY, st.floorIndex, true),
                  ownerId: 10 + i,
                  y: rampY,
                  topY: rampY,
                  bottomY: rampY - 0.30,
                  normalX: 0,
                  normalY: 1,
                  normalZ: 0,
                  flags: SurfaceFlags.WALKABLE | SurfaceFlags.STAIRS,
                  kind: 'complex_stair',
                  sourceColliderId: null,
                });
              }
            }
          }
          if (Array.isArray(c.floors)) {
            for (let f = 0; f < c.floors.length; f++) {
              const fl = c.floors[f];
              if (wx >= fl.minX && wx <= fl.maxX && wz >= fl.minZ && wz <= fl.maxZ) {
                layers.push({
                  id: autoSpanId++,
                  domainId,
                  floorId: inferFloorId(fl.y, fl.floorIndex, false),
                  ownerId: 10 + i,
                  y: fl.y,
                  topY: fl.y,
                  bottomY: fl.y - 0.35,
                  normalX: 0,
                  normalY: 1,
                  normalZ: 0,
                  flags: SurfaceFlags.WALKABLE | SurfaceFlags.INDOOR,
                  kind: 'complex',
                  sourceColliderId: null,
                });
              }
            }
          }
        }
      }

      const settlements = this.kingdomDirector?.settlements;
      if (Array.isArray(settlements)) {
        for (let i = 0; i < settlements.length; i++) {
          const floors = settlements[i]?.worldFloors;
          if (!Array.isArray(floors)) continue;
          for (let f = 0; f < floors.length; f++) {
            const fl = floors[f];
            if (fl && wx >= fl.minX && wx <= fl.maxX && wz >= fl.minZ && wz <= fl.maxZ) {
              layers.push({
                id: autoSpanId++,
                domainId,
                floorId: inferFloorId(fl.y, fl.floorIndex, false),
                ownerId: 100 + i,
                y: fl.y,
                topY: fl.y,
                bottomY: fl.y - 0.35,
                normalX: 0,
                normalY: 1,
                normalZ: 0,
                flags: SurfaceFlags.WALKABLE | SurfaceFlags.INDOOR,
                kind: 'kingdom',
                sourceColliderId: null,
              });
            }
          }
        }
      }

      const scenicPlacements = this.scenicArchitectureDirector?.placements;
      if (Array.isArray(scenicPlacements)) {
        for (let i = 0; i < scenicPlacements.length; i++) {
          const p = scenicPlacements[i];
          if (!p || !Array.isArray(p.walkableSurfaces)) continue;
          const r = (p.footprintRadius || 12) + 1.0;
          const dx = wx - p.x;
          const dz = wz - p.z;
          if (Math.abs(dx) > r || Math.abs(dz) > r) continue;
          const cosNeg = Math.cos(-p.yaw);
          const sinNeg = Math.sin(-p.yaw);
          const lx = dx * cosNeg + dz * sinNeg;
          const lz = -dx * sinNeg + dz * cosNeg;
          for (let s = 0; s < p.walkableSurfaces.length; s++) {
            const sf = p.walkableSurfaces[s];
            if (lx >= sf.minX && lx <= sf.maxX && lz >= sf.minZ && lz <= sf.maxZ) {
              const deckY = p.y + sf.dy;
              layers.push({
                id: autoSpanId++,
                domainId,
                floorId: inferFloorId(deckY, sf.floorIndex, true),
                ownerId: 200 + i,
                y: deckY,
                topY: deckY,
                bottomY: deckY - 0.35,
                normalX: 0,
                normalY: 1,
                normalZ: 0,
                flags: SurfaceFlags.WALKABLE | SurfaceFlags.BRIDGE,
                kind: 'scenic',
                sourceColliderId: null,
              });
            }
          }
        }
      }

      const loadedHostile = this.hostileDomainDirector?.loadedSites;
      if (loadedHostile && typeof loadedHostile.values === 'function') {
        let hIdx = 0;
        for (const rec of loadedHostile.values()) {
          const site = rec?.site;
          const surfs = rec?.meshGroup?.userData?.walkableSurfaces;
          if (!site || !Array.isArray(surfs)) continue;
          const r = (site.footprintRadius || 16) + 2.0;
          const dx = wx - site.x;
          const dz = wz - site.z;
          if (Math.abs(dx) > r || Math.abs(dz) > r) continue;
          const cosNeg = Math.cos(-site.yawRad);
          const sinNeg = Math.sin(-site.yawRad);
          const lx = dx * cosNeg + dz * sinNeg;
          const lz = -dx * sinNeg + dz * cosNeg;
          for (let s = 0; s < surfs.length; s++) {
            const sf = surfs[s];
            if (lx >= sf.minX && lx <= sf.maxX && lz >= sf.minZ && lz <= sf.maxZ) {
              const wy = site.y + sf.y;
              layers.push({
                id: autoSpanId++,
                domainId,
                floorId: inferFloorId(wy, sf.floorIndex, false),
                ownerId: 300 + hIdx,
                y: wy,
                topY: wy,
                bottomY: wy - 0.35,
                normalX: 0,
                normalY: 1,
                normalZ: 0,
                flags: SurfaceFlags.WALKABLE,
                kind: 'hostile',
                sourceColliderId: null,
              });
            }
          }
          hIdx += 1;
        }
      }

      const loadedNeutral = this.neutralEnclaveDirector?.loadedEnclaves;
      if (loadedNeutral && typeof loadedNeutral.values === 'function') {
        let nIdx = 0;
        for (const rec of loadedNeutral.values()) {
          const record = rec?.record;
          const surfs = rec?.meshGroup?.userData?.walkableSurfaces;
          if (!record || !Array.isArray(surfs)) continue;
          const sx = Number(record.spanX) || 24;
          const sz = Number(record.spanZ) || 24;
          const dx = wx - record.x;
          const dz = wz - record.z;
          if (Math.abs(dx) > sx || Math.abs(dz) > sz) continue;
          const cosNeg = Math.cos(-record.yawRad);
          const sinNeg = Math.sin(-record.yawRad);
          const lx = dx * cosNeg + dz * sinNeg;
          const lz = -dx * sinNeg + dz * cosNeg;
          for (let s = 0; s < surfs.length; s++) {
            const sf = surfs[s];
            if (lx >= sf.minX && lx <= sf.maxX && lz >= sf.minZ && lz <= sf.maxZ) {
              const wy = record.y + sf.y;
              layers.push({
                id: autoSpanId++,
                domainId,
                floorId: inferFloorId(wy, sf.floorIndex, false),
                ownerId: 400 + nIdx,
                y: wy,
                topY: wy,
                bottomY: wy - 0.35,
                normalX: 0,
                normalY: 1,
                normalZ: 0,
                flags: SurfaceFlags.WALKABLE,
                kind: 'neutral_enclave',
                sourceColliderId: null,
              });
            }
          }
          nIdx += 1;
        }
      }

      const piers = this._groundedFishingPierSpots;
      if (Array.isArray(piers)) {
        for (let i = 0; i < piers.length; i++) {
          const sp = piers[i];
          if (!sp) continue;
          const r = sp.deckRadiusM || 3.6;
          const dx = wx - sp.x;
          const dz = wz - sp.z;
          if (dx * dx + dz * dz <= r * r) {
            layers.push({
              id: autoSpanId++,
              domainId,
              floorId: inferFloorId(sp.deckWalkableY, null, true),
              ownerId: 500 + i,
              y: sp.deckWalkableY,
              topY: sp.deckWalkableY,
              bottomY: sp.deckWalkableY - 0.30,
              normalX: 0,
              normalY: 1,
              normalZ: 0,
              flags: SurfaceFlags.WALKABLE | SurfaceFlags.BRIDGE,
              kind: 'pier',
              sourceColliderId: null,
            });
          }
        }
      }

      const roosts = this._groundedGriffonRoosts;
      if (Array.isArray(roosts)) {
        for (let i = 0; i < roosts.length; i++) {
          const gr = roosts[i];
          if (!gr) continue;
          const r = gr.perchRadiusM || 1.65;
          const dx = wx - gr.x;
          const dz = wz - gr.z;
          if (dx * dx + dz * dz <= r * r) {
            layers.push({
              id: autoSpanId++,
              domainId,
              floorId: inferFloorId(gr.perchDeckY, null, true),
              ownerId: 550 + i,
              y: gr.perchDeckY,
              topY: gr.perchDeckY,
              bottomY: gr.perchDeckY - 0.30,
              normalX: 0,
              normalY: 1,
              normalZ: 0,
              flags: SurfaceFlags.WALKABLE | SurfaceFlags.BRIDGE,
              kind: 'pier',
              sourceColliderId: null,
            });
          }
        }
      }

      if (this.wonders && typeof this.wonders.length === 'number') {
        for (let i = 0; i < this.wonders.length; i++) {
          const w = this.wonders[i];
          if (!w || !Array.isArray(w.floors)) continue;
          for (let f = 0; f < w.floors.length; f++) {
            const fl = w.floors[f];
            if (fl && wx >= fl.minX && wx <= fl.maxX && wz >= fl.minZ && wz <= fl.maxZ) {
              layers.push({
                id: autoSpanId++,
                domainId,
                floorId: inferFloorId(fl.y, fl.floorIndex, false),
                ownerId: 600 + i,
                y: fl.y,
                topY: fl.y,
                bottomY: fl.y - 0.40,
                normalX: 0,
                normalY: 1,
                normalZ: 0,
                flags: SurfaceFlags.WALKABLE,
                kind: 'wonder',
                sourceColliderId: null,
              });
            }
          }
        }
      }

      const pois = this.proceduralRoadside?.pois;
      if (Array.isArray(pois)) {
        for (let i = 0; i < pois.length; i++) {
          const p = pois[i];
          if (!p || !p.deckOffset) continue;
          const r = Number(p.footprintRadius) || 5.0;
          const dx = wx - p.x;
          const dz = wz - p.z;
          if (Math.abs(dx) > r || Math.abs(dz) > r) continue;
          const cosNeg = Math.cos(-p.yaw);
          const sinNeg = Math.sin(-p.yaw);
          const lx = dx * cosNeg - dz * sinNeg;
          const lz = dx * sinNeg + dz * cosNeg;
          const d = p.deckOffset;
          if (lx >= d.minX && lx <= d.maxX && lz >= d.minZ && lz <= d.maxZ) {
            const deckY = p.y + d.dy;
            layers.push({
              id: autoSpanId++,
              domainId,
              floorId: inferFloorId(deckY, null, false),
              ownerId: 700 + i,
              y: deckY,
              topY: deckY,
              bottomY: deckY - 0.30,
              normalX: 0,
              normalY: 1,
              normalZ: 0,
              flags: SurfaceFlags.WALKABLE,
              kind: 'poi',
              sourceColliderId: null,
            });
          }
        }
      }
    }

    return {
      rawGroundY,
      groundSurfaceY,
      groundWalkable,
      isWaterSurface,
      macroBridgeY,
      layers,
    };
  }

  _buildDirectorSurfaceSpansAt(wx, wz, domainId = SpatialDomainId.OVERWORLD) {
    const rev = this.spatialWorld ? this.spatialWorld.revision : 1;
    const { layers, rock } = this._collectContinentElevationLayersAt(wx, wz, domainId);
    const registry = this.chunkStreamer.surfaceRegistry;
    if (rock && this.spatialWorld?._surfaceProviders.has(registry) && registry.hasChunkAt(wx, wz, domainId)) return [];
    const out = [];
    for (let i = 0; i < layers.length; i++) {
      const l = layers[i];
      out.push({
        id: l.id,
        domainId,
        floorId: l.floorId,
        ownerId: l.ownerId,
        bottomY: l.bottomY,
        topY: l.topY,
        normalX: l.normalX,
        normalY: l.normalY,
        normalZ: l.normalZ,
        flags: l.flags,
        revision: rev,
        slopeOriginX: null,
        slopeOriginZ: null,
        minY: null,
        maxY: null,
        headroomM: l.headroomM ?? null,
        _footprint: null,
      });
    }
    return out;
  }

  _collectCustomSpatialWorldLayersAt(wx, wz, domainId, refY, currentFloorId) {
    if (!this._hasCustomSpatialWorldData()) return [];
    const sw = this.spatialWorld;
    const snap = this._getFlattenedSpatialProviders(sw);

    let directSurfaceRegistry = null;
    let needsGenericSpanQuery = Boolean(
      snap.hasDirectSpansOrSampler ||
        snap.hasWalkableDirectColliders ||
        snap.hasExternalWalkableProvider ||
        (snap.hasWonderColliderProvider && this._hasWonderFieldNear(wx, wz))
    );
    if (!needsGenericSpanQuery) {
      const surf = snap.surf;
      for (let i = 0; i < surf.length; i += 1) {
        const provider = surf[i];
        if (provider._domains instanceof Map && typeof provider.getSpansAt === 'function') {
          if (provider._totalSpans > 0) {
            if (!directSurfaceRegistry) directSurfaceRegistry = provider;
            else { needsGenericSpanQuery = true; break; }
          }
          continue;
        }
        if (typeof provider.querySpansAt === 'function') {
          const ext = provider.querySpansAt(wx, wz, domainId, 0.02);
          if (Array.isArray(ext) && ext.length > 0) { needsGenericSpanQuery = true; break; }
        } else if (
          typeof provider.getSpansAt === 'function' ||
          typeof provider.querySurfaceSpans === 'function'
        ) {
          needsGenericSpanQuery = true;
          break;
        }
      }
    }

    let activeSupportProviders = null;
    const col = snap.col;
    const colBounds = snap.colBounds;
    for (let i = 0; i < col.length; i += 1) {
      if (this._hasProviderSupportCandidateAt(col[i], wx, wz, colBounds[i])) {
        if (!activeSupportProviders) activeSupportProviders = [];
        activeSupportProviders.push(col[i]);
      }
    }

    if (!needsGenericSpanQuery && !directSurfaceRegistry && !activeSupportProviders) return [];
    const extra = [];

    if (!needsGenericSpanQuery && directSurfaceRegistry) {
      const srSpans = directSurfaceRegistry.getSpansAt(wx, wz, domainId);
      for (let i = 0; i < srSpans.length; i += 1) {
        const sp = srSpans[i];
        extra.push({
          id: sp.id,
          domainId: sp.domainId,
          floorId: sp.floorId,
          ownerId: sp.ownerId,
          y: sp.topY,
          topY: sp.topY,
          bottomY: sp.bottomY,
          normalX: sp.normalX,
          normalY: sp.normalY,
          normalZ: sp.normalZ,
          flags: sp.flags,
          headroomM: sp.headroomM ?? null,
          kind: 'spatial_world_span',
          sourceColliderId: null,
        });
      }
    } else if (needsGenericSpanQuery) {
      const hadDirProvider =
        this._directorSurfaceProvider && sw._surfaceProviders.has(this._directorSurfaceProvider);
      if (hadDirProvider) {
        sw._surfaceProviders.delete(this._directorSurfaceProvider);
      }
      try {
        const rawSpans = sw._collectCandidateSurfaceSpans(wx, wz, 0.02, domainId);
        for (let i = 0; i < rawSpans.length; i++) {
          const sp = rawSpans[i].span;
          let surfY = sp.topY;
          if (
            sp.slopeOriginX !== null &&
            sp.slopeOriginZ !== null &&
            Math.abs(sp.normalY) > 1e-4 &&
            (Math.abs(sp.normalX) > 1e-6 || Math.abs(sp.normalZ) > 1e-6)
          ) {
            surfY =
              sp.topY -
              (sp.normalX * (wx - sp.slopeOriginX) + sp.normalZ * (wz - sp.slopeOriginZ)) / sp.normalY;
            if (sp.minY !== null && surfY < sp.minY) surfY = sp.minY;
            if (sp.maxY !== null && surfY > sp.maxY) surfY = sp.maxY;
          }
          extra.push({
            id: sp.id,
            domainId: sp.domainId,
            floorId: sp.floorId,
            ownerId: sp.ownerId,
            y: surfY,
            topY: surfY,
            bottomY: sp.bottomY,
            normalX: sp.normalX,
            normalY: sp.normalY,
            normalZ: sp.normalZ,
            flags: sp.flags,
            headroomM: sp.headroomM ?? null,
            kind: 'spatial_world_span',
            sourceColliderId: sp._sourceColliderId || null,
          });
        }
      } finally {
        if (hadDirProvider) {
          sw._surfaceProviders.add(this._directorSurfaceProvider);
        }
      }
    }

    if (activeSupportProviders) {
      const probeQuery = {
        x: wx,
        z: wz,
        feetY: typeof refY === 'number' && Number.isFinite(refY) ? refY : 0,
        radius: 0.30,
        height: 1.75,
        currentFloorId: Number.isInteger(currentFloorId) ? currentFloorId : 0,
        domainId,
        maxStepUp: 500.0,
        maxSnapDown: 500.0,
        minGroundNormalY: DEFAULT_MIN_GROUND_NORMAL_Y,
        locomotion: 'walk',
      };
      for (let i = 0; i < activeSupportProviders.length; i++) {
        const h = activeSupportProviders[i].querySupport(probeQuery);
        if (h && typeof h.surfaceY === 'number') {
          extra.push({
            id: h.spanId ?? 900000,
            domainId: h.domainId ?? domainId,
            floorId: h.floorId ?? 0,
            ownerId: h.ownerId ?? 0,
            y: h.surfaceY,
            topY: h.surfaceY,
            bottomY: h.surfaceY - 0.35,
            normalX: h.normal?.x ?? 0,
            normalY: h.normal?.y ?? 1,
            normalZ: h.normal?.z ?? 0,
            flags: h.flags ?? SurfaceFlags.WALKABLE,
            headroomM: h.headroomM ?? null,
            kind: 'building_physics_floor',
            sourceColliderId: null,
          });
        }
      }
    }

    return extra;
  }

  _isPositionBlockedByWallsOrHeadroom(wx, y, wz, domainId = SpatialDomainId.OVERWORLD, sourceColliderId = null) {
    if (
      this.macroGraph &&
      typeof this.macroGraph.isBlockedByWall === 'function' &&
      this.macroGraph.isBlockedByWall(wx, wz, y)
    ) {
      return true;
    }

    if (this.spatialWorld && !this.spatialWorld._disposed) {
      const overlap = this.spatialWorld.checkCapsuleOverlap(
        { x: wx, y, z: wz },
        { radius: 0.24, height: 1.75, skin: 0.015 },
        {
          domainId,
          bottomClearanceOffset: 0.04,
          ignoreColliderIds: sourceColliderId ? new Set([sourceColliderId]) : null,
        }
      );
      if (overlap.overlapping) {
        return true;
      }

      const ceilHit = this.spatialWorld.raycast(
        { x: wx, y: y + 0.05, z: wz },
        { x: 0, y: 1, z: 0 },
        1.695,
        { domainId }
      );
      if (ceilHit && ceilHit.distance < 1.695) {
        return true;
      }
    }

    return false;
  }

  /**
   * Resolve multi-layer walkable surface at (wx, wz) with explicit referenceY / currentFloorId
   * disambiguation and ground-anchored fallback (eliminating upward cross-floor/bridge teleportation).
   */
  _resolveMultiLayerWalkableLayerAt(wx, wz, refYOrCtx = null, useSpatialIndex = true) {
    const ctx = this._normalizeWalkableRefContext(refYOrCtx);
    const domainId = ctx.domainId !== null ? ctx.domainId : this._resolveCanonicalSpatialDomainId();
    const baseInfo = this._collectContinentElevationLayersAt(wx, wz, domainId, useSpatialIndex);
    const customLayers = this._collectCustomSpatialWorldLayersAt(
      wx,
      wz,
      domainId,
      ctx.refY,
      ctx.currentFloorId
    );

    const allLayers = customLayers.length > 0 ? [...baseInfo.layers, ...customLayers] : baseInfo.layers;
    const walkableLayers = [];

    for (let i = 0; i < allLayers.length; i++) {
      const l = allLayers[i];
      if ((l.flags & SurfaceFlags.WALKABLE) === 0) continue;
      // Never snap an actor beneath a rock ceiling onto the crown.
      if (baseInfo.rock && l.floorId > 0 && (!ctx.hasRef || ctx.refY < l.bottomY)) continue;
      if (l.normalY < DEFAULT_MIN_GROUND_NORMAL_Y) continue;
      if (typeof l.headroomM === 'number' && l.headroomM < 1.749) continue;

      let lowSlabCeiling = false;
      for (let j = 0; j < allLayers.length; j++) {
        if (j === i) continue;
        const above = allLayers[j];
        if ((above.flags & SurfaceFlags.WALKABLE) === 0) continue;
        if (above.y <= l.y + 0.40) continue;
        if (above.bottomY > l.y + 0.15 && above.bottomY < l.y + 1.749) {
          lowSlabCeiling = true;
          break;
        }
      }
      if (lowSlabCeiling) continue;

      walkableLayers.push(l);
    }

    if (walkableLayers.length === 0) {
      return {
        hasWalkableLayer: false,
        y: baseInfo.rawGroundY,
        layer: null,
        domainId,
      };
    }

    if (ctx.hasRef) {
      let bestLayer = walkableLayers[0];
      let bestScore = Infinity;
      for (let i = 0; i < walkableLayers.length; i++) {
        const cand = walkableLayers[i];
        const dyAbs = Math.abs(cand.y - ctx.refY);
        const floorBonus =
          ctx.currentFloorId !== null && cand.floorId === ctx.currentFloorId ? 0.08 : 0;
        const plinthTieBreak =
          cand.kind !== 'terrain' && Math.abs(cand.y - baseInfo.groundSurfaceY) <= 0.65 ? 0.02 : 0;
        const score = dyAbs - floorBonus - plinthTieBreak;
        if (score < bestScore) {
          bestScore = score;
          bestLayer = cand;
        }
      }
      return {
        hasWalkableLayer: true,
        y: bestLayer.y,
        layer: bestLayer,
        domainId,
      };
    }

    if (ctx.currentFloorId !== null) {
      let matched = null;
      for (let i = 0; i < walkableLayers.length; i++) {
        const cand = walkableLayers[i];
        if (cand.floorId === ctx.currentFloorId) {
          if (!matched || cand.y < matched.y) {
            matched = cand;
          }
        }
      }
      if (matched) {
        return {
          hasWalkableLayer: true,
          y: matched.y,
          layer: matched,
          domainId,
        };
      }
    }

    const hasCustomGroundlessArena =
      customLayers.length > 0 &&
      !customLayers.some((cl) => Math.abs(cl.y - baseInfo.groundSurfaceY) <= 1.35);

    if (baseInfo.groundWalkable && !hasCustomGroundlessArena) {
      let bestGroundLevel = null;
      for (let i = 0; i < walkableLayers.length; i++) {
        const cand = walkableLayers[i];
        if (
          cand.y >= baseInfo.groundSurfaceY - 0.60 &&
          cand.y <= baseInfo.groundSurfaceY + 1.35
        ) {
          if (
            !bestGroundLevel ||
            (cand.kind !== 'terrain' && bestGroundLevel.kind === 'terrain') ||
            (cand.kind !== 'terrain' && cand.y > bestGroundLevel.y)
          ) {
            bestGroundLevel = cand;
          }
        }
      }
      if (bestGroundLevel) {
        return {
          hasWalkableLayer: true,
          y: bestGroundLevel.y,
          layer: bestGroundLevel,
          domainId,
        };
      }
    }

    let lowest = walkableLayers[0];
    for (let i = 1; i < walkableLayers.length; i++) {
      const cand = walkableLayers[i];
      if (hasCustomGroundlessArena && cand.kind === 'terrain') continue;
      if (
        (hasCustomGroundlessArena && lowest.kind === 'terrain') ||
        cand.y < lowest.y
      ) {
        lowest = cand;
      }
    }
    return {
      hasWalkableLayer: true,
      y: lowest.y,
      layer: lowest,
      domainId,
    };
  }

  _computeUncachedWalkableY(wx, wz, refY = null) {
    return this._resolveMultiLayerWalkableLayerAt(wx, wz, refY, false).y;
  }

  _hashDirectorGroundingSlot(qx, qz, dom, floorHint, floorIdHint) {
    let h = Math.imul(qx, 0x9e3779b1);
    h = Math.imul(h ^ qz, 0x85ebca6b);
    h = Math.imul(h ^ dom, 0xc2b2ae35);
    h = Math.imul(h ^ floorHint, 0x27d4eb2f);
    h = Math.imul(h ^ floorIdHint, 0x165667b1);
    h ^= h >>> 16;
    return h & this._dgMask;
  }

  getWalkableY(wx, wz, refY = null) {
    const base = this._baseWalkableY(wx, wz, refY);
    if (this.isInsideSubterraneanLabyrinth()) return base;
    return this.packWorldHydrator?.supportY?.(wx, wz, base) ?? base;
  }

  _baseWalkableY(wx, wz, refY = null) {
    if (
      !this._inLabyrinthWalkableYGuard &&
      this.isInsideSubterraneanLabyrinth() &&
      this.labyrinthInstanceController
    ) {
      const off = this.labyrinthInstanceController.instanceOffset;
      if (Math.hypot((Number(wx) || 0) - off.x, (Number(wz) || 0) - off.z) < 580) {
        this._inLabyrinthWalkableYGuard = true;
        try {
          const ctx = this._normalizeWalkableRefContext(refY);
          return this.labyrinthInstanceController.getWalkableY(wx, wz, ctx.hasRef ? ctx.refY : null);
        } finally {
          this._inLabyrinthWalkableYGuard = false;
        }
      }
    }

    let hasRef = false;
    let refYVal = null;
    let floorIdVal = -32768;
    if (typeof refY === 'number') {
      if (Number.isFinite(refY)) {
        hasRef = true;
        refYVal = refY;
      }
    } else if (refY !== null && refY !== undefined) {
      const ctx = this._normalizeWalkableRefContext(refY);
      hasRef = ctx.hasRef;
      refYVal = ctx.refY;
      if (ctx.currentFloorId !== null) floorIdVal = ctx.currentFloorId;
    }
    const shcDom = this._resolveSpatialDomainId();

    const shc = this.spatialHeightCache;
    const hasShc = Boolean(shc && !shc._disposed);

    if (this._hasWonderFieldNear(wx, wz) && this.wonderWorld.column(wx, wz)) {
      if (hasShc) shc.recordHeightMiss(true);
      return this._resolveMultiLayerWalkableLayerAt(wx, wz, refY).y;
    }

    if (!this._dgKeyRev || !hasShc) {
      if (hasShc) shc.recordHeightMiss(true);
      return this._computeUncachedWalkableY(wx, wz, refY);
    }

    const rev = this._probeBaseVoxelCacheRev(wx, wz, shcDom);
    if (rev === 0) {
      shc.recordHeightMiss(true);
      return this._resolveMultiLayerWalkableLayerAt(wx, wz, refY).y;
    }

    // Use Math.floor(* 4) to match SurfaceRegistry's exact 0.25m voxel cell indexing (INV_SURFACE_CELL_SIZE_M = 4).
    const fx = Math.floor((Number(wx) || 0) * 4);
    const fz = Math.floor((Number(wz) || 0) * 4);
    const floorHint = hasRef ? Math.round(refYVal * 4) : -2147483648;

    const slot = this._hashDirectorGroundingSlot(fx, fz, shcDom, floorHint, floorIdVal);
    if (
      this._dgKeyRev[slot] === rev &&
      this._dgKeyQx[slot] === fx &&
      this._dgKeyQz[slot] === fz &&
      this._dgKeyDom[slot] === shcDom &&
      this._dgKeyRef[slot] === floorHint &&
      this._dgKeyFloor[slot] === floorIdVal &&
      this._dgHasY[slot] === 1
    ) {
      shc.recordHeightHit();
      return this._dgValY[slot];
    }

    shc.recordHeightMiss(true);
    const resolvedY = this._resolveMultiLayerWalkableLayerAt(wx, wz, refY).y;

    this._dgKeyQx[slot] = fx;
    this._dgKeyQz[slot] = fz;
    this._dgKeyDom[slot] = shcDom;
    this._dgKeyRef[slot] = floorHint;
    this._dgKeyFloor[slot] = floorIdVal;
    this._dgKeyRev[slot] = rev;
    this._dgValY[slot] = resolvedY;
    this._dgHasY[slot] = 1;
    this._dgValWalk[slot] = -1;
    return resolvedY;
  }

  sampleHeight(wx, wz, refY = null) {
    return this.getWalkableY(wx, wz, refY);
  }

  _computeUncachedIsWalkable(wx, wz, refY = null) {
    const resolved = this._resolveMultiLayerWalkableLayerAt(wx, wz, refY);
    if (!resolved.hasWalkableLayer || !resolved.layer) {
      return false;
    }
    if (
      this._isPositionBlockedByWallsOrHeadroom(
        wx,
        resolved.y,
        wz,
        resolved.domainId,
        resolved.layer.sourceColliderId
      )
    ) {
      return false;
    }
    return true;
  }

  isWalkable(wx, wz, refY = null) {
    if (this.isInsideSubterraneanLabyrinth() && this.labyrinthInstanceController) {
      const off = this.labyrinthInstanceController.instanceOffset;
      if (Math.hypot((Number(wx) || 0) - off.x, (Number(wz) || 0) - off.z) < 580) {
        return this.labyrinthInstanceController.isWalkable(wx, wz, { allowSubterraneanTerrain: true });
      }
    }

    const ctx = this._normalizeWalkableRefContext(refY);
    const shcDom = this._resolveSpatialDomainId();

    const shc = this.spatialHeightCache;
    const hasShc = Boolean(shc && !shc._disposed);

    if (this._hasWonderFieldNear(wx, wz) && this.wonderWorld.column(wx, wz)) {
      if (hasShc) shc.recordWalkableMiss(true);
      return this._computeUncachedIsWalkable(wx, wz, refY);
    }

    if (!this._dgKeyRev || !hasShc) {
      if (hasShc) shc.recordWalkableMiss(true);
      return this._computeUncachedIsWalkable(wx, wz, refY);
    }

    let rev;
    if (this._hasCustomSpatialWorldData()) {
      rev = this._probeBaseVoxelCacheRev(wx, wz, shcDom);
      if (rev === 0) {
        shc.recordWalkableMiss(true);
        return this._computeUncachedIsWalkable(wx, wz, refY);
      }
    } else {
      rev = this._getCombinedSpatialRevision();
    }

    const fx = Math.floor((Number(wx) || 0) * 4);
    const fz = Math.floor((Number(wz) || 0) * 4);
    const floorHint = ctx.hasRef ? Math.round(ctx.refY * 4) : -2147483648;
    const floorIdHint = ctx.currentFloorId !== null ? ctx.currentFloorId : -32768;

    const slot = this._hashDirectorGroundingSlot(fx, fz, shcDom, floorHint, floorIdHint);
    if (
      this._dgKeyRev[slot] === rev &&
      this._dgKeyQx[slot] === fx &&
      this._dgKeyQz[slot] === fz &&
      this._dgKeyDom[slot] === shcDom &&
      this._dgKeyRef[slot] === floorHint &&
      this._dgKeyFloor[slot] === floorIdHint &&
      this._dgValWalk[slot] !== -1
    ) {
      shc.recordWalkableHit();
      return this._dgValWalk[slot] === 1;
    }

    shc.recordWalkableMiss(true);
    const walkable = this._computeUncachedIsWalkable(wx, wz, refY);

    if (
      this._dgKeyRev[slot] !== rev ||
      this._dgKeyQx[slot] !== fx ||
      this._dgKeyQz[slot] !== fz ||
      this._dgKeyDom[slot] !== shcDom ||
      this._dgKeyRef[slot] !== floorHint ||
      this._dgKeyFloor[slot] !== floorIdHint
    ) {
      this._dgKeyQx[slot] = fx;
      this._dgKeyQz[slot] = fz;
      this._dgKeyDom[slot] = shcDom;
      this._dgKeyRef[slot] = floorHint;
      this._dgKeyFloor[slot] = floorIdHint;
      this._dgKeyRev[slot] = rev;
      this._dgHasY[slot] = 0;
    }
    this._dgValWalk[slot] = walkable ? 1 : 0;
    return walkable;
  }

  /**
   * Query multi-layer ground support through the unified SpatialWorldQuery contract.
   * @param {object} query
   */
  queryWalkableSupport(query) {
    if (!this.spatialWorld || this.spatialWorld._disposed) return null;
    const domainId = Number.isInteger(query?.domainId)
      ? query.domainId
      : this._resolveCanonicalSpatialDomainId();
    return this.spatialWorld.querySupport({
      radius: DEFAULT_CAPSULE_CONFIG.radius,
      height: DEFAULT_CAPSULE_CONFIG.height,
      currentFloorId: 0,
      maxStepUp: DEFAULT_CAPSULE_CONFIG.maxStepUp,
      maxSnapDown: DEFAULT_CAPSULE_CONFIG.maxSnapDown,
      minGroundNormalY: DEFAULT_MIN_GROUND_NORMAL_Y,
      locomotion: 'walk',
      ...query,
      domainId,
    });
  }

  /**
   * Advance a character kinematic capsule (pivotY === 0, radius 0.30m, height 1.75m)
   * with continuous wall/OBB sweep-and-slide, 3-stage step-up (<= 0.30m + >= 1.75m headroom),
   * steep-slope (> 42 deg) climb blocking + downhill gravity slide, and multi-floor snap-down (<= 0.35m).
   */
  moveCharacterCapsule(stateOrActor, velocityOrDelta, dtSecOrOptions = 1 / 60, maybeOptions = {}) {
    let dtSec = 1 / 60;
    let options = maybeOptions || {};
    if (dtSecOrOptions && typeof dtSecOrOptions === 'object') {
      options = dtSecOrOptions;
      dtSec = typeof options.dtSec === 'number' ? options.dtSec : 1 / 60;
    } else if (typeof dtSecOrOptions === 'number') {
      dtSec = dtSecOrOptions;
    }

    const isCanonicalState = Boolean(
      stateOrActor && stateOrActor.position && typeof stateOrActor.position.x === 'number'
    );
    const capsuleState = isCanonicalState
      ? stateOrActor
      : createCapsuleState({
          position: {
            x: Number(stateOrActor?.x ?? this._playerPos?.x ?? 0),
            y: Number(stateOrActor?.y ?? stateOrActor?.feetY ?? this._playerPos?.y ?? 0),
            z: Number(stateOrActor?.z ?? this._playerPos?.z ?? 0),
          },
          floorId: Number.isInteger(stateOrActor?.floorId ?? stateOrActor?.currentFloorId)
            ? (stateOrActor.floorId ?? stateOrActor.currentFloorId)
            : (this._activeGroundingContext?.currentFloorId ?? 0),
          domainId: Number.isInteger(stateOrActor?.domainId)
            ? stateOrActor.domainId
            : this._resolveCanonicalSpatialDomainId(),
          grounded: stateOrActor?.grounded !== undefined ? Boolean(stateOrActor.grounded) : true,
          verticalVelocity: Number(stateOrActor?.verticalVelocity ?? 0),
        });

    if (!Number.isInteger(capsuleState.domainId)) {
      capsuleState.domainId = this._resolveCanonicalSpatialDomainId();
    }

    const result = this.characterGrounding.stepCharacter(
      capsuleState,
      velocityOrDelta,
      dtSec,
      this.spatialWorld,
      options
    );

    if (!isCanonicalState && stateOrActor && typeof stateOrActor === 'object') {
      stateOrActor.x = result.position.x;
      stateOrActor.y = result.position.y;
      stateOrActor.z = result.position.z;
      stateOrActor.floorId = result.floorId;
      stateOrActor.currentFloorId = result.floorId;
      stateOrActor.grounded = result.grounded;
      stateOrActor.supportSpanId = result.supportSpanId;
      stateOrActor.verticalVelocity = result.verticalVelocity;
      stateOrActor.groundNormal = result.groundNormal;
      stateOrActor.pivotY = 0;
    }

    if (options.persistGroundingContext !== false) {
      this.setGroundingContext({
        referenceY: result.position.y,
        currentFloorId: result.floorId,
        domainId: result.domainId,
      });
    }

    return result;
  }

  _installUnifiedNavGridHooks() {
    const nav = this.baseNavGrid;
    this._origNavGetWalkableY = nav.getWalkableY;
    this._origNavGetWalkableHeight = nav.getWalkableHeight;
    this._origNavSampleHeight = nav.sampleHeight;
    this._origNavIsWalkable = nav.isWalkable;
    this._rawNavGetWalkableY = nav.getWalkableY.bind(nav);
    this._rawNavIsWalkable = nav.isWalkable.bind(nav);

    this.spatialHeightCache = new SpatialHeightCache({
      director: this,
      macroGraph: this.macroGraph,
      rawGetWalkableY: this._rawNavGetWalkableY,
      rawIsWalkable: this._rawNavIsWalkable,
      wonders: this.wonders,
    });

    this._activeGroundingContext = null;
    this._initDirectorGroundingFastCache();

    this.spatialWorld =
      this._externalSpatialWorld ||
      new SpatialWorld({
        cellSizeM: 8.0,
      });
    if (this.spatialEvidence) {
      this.spatialEvidence.setSpatialWorld?.(this.spatialWorld);
    } else {
      this.spatialEvidence = createSpatialEvidence({
        spatialWorld: this.spatialWorld,
        getActivePaths: () => this._activePaths,
        isLoaded: this._spatialIsLoadedFn,
      });
    }
    this.kinematicCapsule = new KinematicCapsule(DEFAULT_CAPSULE_CONFIG);
    this.characterGrounding = new CharacterGrounding({
      capsuleConfig: DEFAULT_CAPSULE_CONFIG,
      capsuleSolver: this.kinematicCapsule,
    });

    if (Array.isArray(this.macroGraph?.collisionBoxes)) {
      for (let i = 0; i < this.macroGraph.collisionBoxes.length; i++) {
        const box = this.macroGraph.collisionBoxes[i];
        if (!box) continue;
        this.spatialWorld.registerCollider({
          id: 'macro_wall_' + i,
          kind: 'aabb',
          isTrigger: false,
          ownerId: 'macro_world_graph',
          floorId: 0,
          domainId: SpatialDomainId.OVERWORLD,
          surfaceFlags: SurfaceFlags.NONE,
          bounds: {
            min: { x: Number(box.minX), y: Number(box.minY), z: Number(box.minZ) },
            max: { x: Number(box.maxX), y: Number(box.maxY), z: Number(box.maxZ) },
          },
        });
      }
    }

    this._directorSurfaceProvider = {
      querySpansAt: (x, z, domainId = SpatialDomainId.OVERWORLD) =>
        this._buildDirectorSurfaceSpansAt(x, z, domainId),
    };
    this.spatialWorld.attachSurfaceProvider(this._directorSurfaceProvider);
    if (this.wonderWorld.fields.size) this.spatialWorld.attachColliderProvider(this.wonderWorld);
    this._initialSpatialWorldRevision = this.spatialWorld.revision;

    nav.getWalkableY = (wx, wz, refY = null) => this.getWalkableY(wx, wz, refY);
    nav.getWalkableHeight = (wx, wz, refY = null) => this.getWalkableY(wx, wz, refY);
    nav.sampleHeight = (wx, wz, refY = null) => this.getWalkableY(wx, wz, refY);
    nav.isWalkable = (wx, wz, refY = null) => this.isWalkable(wx, wz, refY);

    const expansionLadders = [];
    for (const c of this.expansionComplexes) {
      for (const st of c.stairsAndLadders || []) {
        if (st.bottomExit && st.topExit) {
          expansionLadders.push({
            id: st.id,
            anchorId: c.id,
            type: st.type || 'stairs',
            x: Number(st.x ?? (st.bottomExit.x + st.topExit.x) * 0.5),
            z: Number(st.z ?? (st.bottomExit.z + st.topExit.z) * 0.5),
            bottomY: Number(st.bottomY ?? st.bottomExit.y),
            topY: Number(st.topY ?? st.topExit.y),
            bottomExit: st.bottomExit,
            topExit: st.topExit,
            facingYaw: Number(st.facingYaw ?? 0),
            normalX: Number(st.normalX ?? 0),
            normalZ: Number(st.normalZ ?? 1),
          });
        }
      }
    }

    if (expansionLadders.length > 0 && !this.macroGraph._unifiedExpansionLaddersInstalled) {
      const origGetAllLadders = this.macroGraph.getAllLadders.bind(this.macroGraph);
      const origGetLaddersNear = this.macroGraph.getLaddersNear.bind(this.macroGraph);

      this.macroGraph.getAllLadders = () => [...origGetAllLadders(), ...expansionLadders];
      this.macroGraph.getLaddersNear = (wx, wz, radius = 8.0) => {
        const base = origGetLaddersNear(wx, wz, radius);
        const rSq = radius * radius;
        for (let i = 0; i < expansionLadders.length; i++) {
          const lad = expansionLadders[i];
          const dx = lad.x - wx;
          const dz = lad.z - wz;
          if (dx * dx + dz * dz <= rSq) {
            base.push(lad);
          }
        }
        return base;
      };
      this.macroGraph._unifiedExpansionLaddersInstalled = true;
    }
  }

  /* ==========================================================================
   * 3. Proximity-Streamed 3D Expansion Complexes, Kingdoms, Scenic, Hostile & Fauna
   * ======================================================================== */

  _materializeComplexNow(complex) {
    if (!complex || this.loadedComplexes.has(complex.id)) {
      return this.loadedComplexes.get(complex?.id) || null;
    }
    const compX = complex.x ?? complex.center?.x ?? complex.worldPos?.x;
    const compZ = complex.z ?? complex.center?.z ?? complex.worldPos?.z;
    if (this._isInsideAnyLiveL0HubSuppressionZone(compX, compZ)) {
      return null;
    }
    const group = complex.buildStandaloneThreeGroup(this.sharedMaterials, this.seedInt);
    if (!group) return null;
    group.userData.isExpansionTerrain = true;
    group.userData.complexId = complex.id;
    this.complexGroup.add(group);
    const rec = { id: complex.id, complex, group };
    this.loadedComplexes.set(complex.id, rec);
    this.discoveredLocationIds.add(complex.id);
    this._raycastCacheDirty = true;
    this.spatialHeightCache?.notifyStructureChanged();
    return rec;
  }

  _unloadComplexNow(complexId) {
    const rec = this.loadedComplexes.get(complexId);
    if (!rec) return false;
    this.complexGroup.remove(rec.group);
    disposeGroupGeometries(rec.group);
    this.loadedComplexes.delete(complexId);
    this._raycastCacheDirty = true;
    this.spatialHeightCache?.notifyStructureChanged();
    return true;
  }

  _materializeWonderNow(wonder) {
    if (!wonder || this.loadedWonders.has(wonder.id)) {
      return this.loadedWonders.get(wonder?.id) || null;
    }
    if (wonder.site) {
      if (this._pendingWonders.has(wonder.id)) return this._pendingWonders.get(wonder.id).promise;
      const pending = { wonder };
      this._pendingWonders.set(wonder.id, pending);
      pending.promise = this.wonderWorld.acquire(wonder.site).then(lease => {
        if (this._pendingWonders.get(wonder.id) !== pending || !lease.group) {
          lease.release?.();
          return null;
        }
        try {
          const rec = { id: wonder.id, wonder, group: lease.group, release: lease.release };
          this.wonderGroup.add(rec.group);
          lease.attach(this.chunkStreamer.loadedChunks);
          this.loadedWonders.set(wonder.id, rec);
          this._raycastCacheDirty = true;
          return rec;
        } catch (error) {
          lease.release();
          throw error;
        }
      }).finally(() => {
        if (this._pendingWonders.get(wonder.id) === pending) this._pendingWonders.delete(wonder.id);
      });
      return pending.promise;
    }
    const group = buildGeologicalWonderMesh(wonder, this.sharedMaterials);
    if (!group) return null;
    group.userData.isExpansionTerrain = true;
    group.userData.wonderId = wonder.id;
    this.wonderGroup.add(group);
    const rec = { id: wonder.id, wonder, group };
    this.loadedWonders.set(wonder.id, rec);
    this._raycastCacheDirty = true;
    this.spatialHeightCache?.notifyStructureChanged();
    return rec;
  }

  _unloadWonderNow(wonderId) {
    if (this._pendingWonders.delete(wonderId)) return true;
    const rec = this.loadedWonders.get(wonderId);
    if (!rec) return false;
    this.wonderGroup.remove(rec.group);
    if (rec.release) rec.release();
    else disposeGroupGeometries(rec.group);
    this.loadedWonders.delete(wonderId);
    this._raycastCacheDirty = true;
    this.spatialHeightCache?.notifyStructureChanged();
    return true;
  }

  _unloadDistantExpansions(focusX, focusZ) {
    const unloadSq = this.expansionUnloadRadius * this.expansionUnloadRadius;

    for (const [id, rec] of this.loadedComplexes.entries()) {
      const wp = rec.complex.worldPos;
      const dx = wp.x - focusX;
      const dz = wp.z - focusZ;
      if (dx * dx + dz * dz > unloadSq) {
        this._unloadComplexNow(id);
      }
    }

    for (const [id, rec] of [...this.loadedWonders, ...this._pendingWonders]) {
      const wp = rec.wonder.worldPos || rec.wonder;
      const dx = wp.x - focusX;
      const dz = wp.z - focusZ;
      if (dx * dx + dz * dz > unloadSq) {
        this._unloadWonderNow(id);
      }
    }
  }

  _streamTimeSlicedExpansions(focusX, focusZ, maxBuilds = 1) {
    const loadSq = this.expansionLoadRadius * this.expansionLoadRadius;
    const candidates = [];

    for (let i = 0; i < this.expansionComplexes.length; i++) {
      const c = this.expansionComplexes[i];
      if (this.loadedComplexes.has(c.id)) continue;
      if (c.hiddenUntilQuestFlag && !this.unlockedLocationIds.has(c.id)) continue;
      const dx = c.worldPos.x - focusX;
      const dz = c.worldPos.z - focusZ;
      const dSq = dx * dx + dz * dz;
      if (dSq <= loadSq) {
        candidates.push({ kind: 'complex', target: c, priorityDistSq: dSq * 0.85 });
      }
    }

    for (let i = 0; i < this.wonders.length; i++) {
      const w = this.wonders[i];
      if (this.loadedWonders.has(w.id) || this._pendingWonders.has(w.id)) continue;
      const wx = w.worldPos?.x ?? w.x;
      const wz = w.worldPos?.z ?? w.z;
      const dx = wx - focusX;
      const dz = wz - focusZ;
      const dSq = dx * dx + dz * dz;
      if (dSq <= loadSq) {
        candidates.push({ kind: 'wonder', target: w, priorityDistSq: dSq });
      }
    }

    if (candidates.length === 0) return 0;
    candidates.sort((a, b) => a.priorityDistSq - b.priorityDistSq);

    const count = Math.min(maxBuilds, candidates.length);
    for (let i = 0; i < count; i++) {
      const item = candidates[i];
      if (item.kind === 'complex') {
        this._materializeComplexNow(item.target);
      } else {
        this._materializeWonderNow(item.target);
      }
    }
    return count;
  }

  primeAround(wx, wz, radius = 3, options = {}) {
    let targetX = wx;
    let targetZ = wz;
    let chunkRadius = radius;
    let opts = options || {};

    if (typeof wx === 'string') {
      const loc = this.getLocationById(wx);
      targetX = loc ? loc.x : 0;
      targetZ = loc ? loc.z : 0;
      if (typeof wz === 'number') chunkRadius = wz;
      else if (wz && typeof wz === 'object') opts = wz;
    } else if (wx && typeof wx === 'object') {
      targetX = Number(wx.x ?? wx.worldPos?.x ?? 0);
      targetZ = Number(wx.z ?? wx.worldPos?.z ?? 0);
      if (typeof wz === 'number') chunkRadius = wz;
      else if (wz && typeof wz === 'object') opts = wz;
    }

    const tx = Number(targetX) || 0;
    const tz = Number(targetZ) || 0;
    const prevJumpDist = Math.hypot(tx - (this._focusX || 0), tz - (this._focusZ || 0));
    const requestedR = Math.max(1, Number(chunkRadius ?? opts.chunkRadius ?? 3));
    const isFastPrime = Boolean(opts.fastBoot);
    const profile = this._resolveAdaptiveCityStreamingProfile(
      tx,
      tz,
      isFastPrime ? 1 : requestedR,
      isFastPrime ? { ...opts, strictRadius: true } : opts
    );
    const resolvedRadius = isFastPrime ? 1 : profile.chunkRadius;

    const primeWindowCap = Math.pow(2 * Math.max(resolvedRadius + 1, 3) + 1, 2);
    if (
      (prevJumpDist >= 36.0 || (this.chunkStreamer?.loadedChunks?.size || 0) > primeWindowCap) &&
      opts.pruneDistant !== false
    ) {
      this.pruneDistantWorldGeometriesAround(tx, tz, {
        keepChunkRadius: Math.max(resolvedRadius + 1, 3),
        keepSettlementRadiusM: isFastPrime ? 140.0 : Math.max(profile.kingdomPrimeRadiusM, 340.0),
      });
    }

    this.chunkStreamer.renderRadius = Math.max(isFastPrime ? 1 : Math.min(this._baseRenderRadius, 3), resolvedRadius);
    this.chunkStreamer.unloadRadius = Math.max(this.chunkStreamer.renderRadius + 1, 3);

    this._focusX = tx;
    this._focusZ = tz;
    this.applyExpandedCameraBounds(this.cameraController);
    if (!isFastPrime) {
      this._maybeMaterializeNearbyV19DomainAssets(tx, tz);
    }

    this._unloadDistantExpansions(this._focusX, this._focusZ);

    if (this.kingdomDirector) {
      const kRadius = isFastPrime
        ? 125.0
        : typeof opts.radius === 'number'
          ? Math.max(opts.radius, profile.kingdomPrimeRadiusM)
          : profile.kingdomPrimeRadiusM;
      this.kingdomDirector.loadRadiusM = isFastPrime ? 310.0 : Math.min(420.0, Math.max(310.0, kRadius));
      this.kingdomDirector.unloadRadiusM = this.kingdomDirector.loadRadiusM + 95.0;
      this.kingdomDirector.primeAround(this._focusX, this._focusZ, kRadius);
      for (const id of this.kingdomDirector.loadedInstances.keys()) {
        this.discoveredLocationIds.add(id);
      }
      this._lastKingdomLoadedCount = this.kingdomDirector.loadedInstances.size;
      this._syncLoadedKingdomExclusionZones();
    }

    if (this.scenicArchitectureDirector) {
      this.scenicArchitectureDirector.primeAround(
        this._focusX,
        this._focusZ,
        Math.max(255.0, profile.roadsidePrimeRadiusM)
      );
      this._lastScenicLoadedCount = this.scenicArchitectureDirector.loadedRecords.size;
    }

    if (this.hostileDomainDirector) {
      this.hostileDomainDirector.updateStreamingAt(
        this._focusX,
        this._focusZ,
        Math.max(255.0, profile.expansionPrimeRadiusM)
      );
      this._lastHostileLoadedCount = this.hostileDomainDirector.loadedSites.size;
    }

    if (this.neutralEnclaveDirector) {
      this.neutralEnclaveDirector.updateStreamingAt(
        this._focusX,
        this._focusZ,
        Math.max(265.0, profile.expansionPrimeRadiusM)
      );
      this._lastNeutralLoadedCount = this.neutralEnclaveDirector.loadedSites.size;
    }

    if (!opts.fastBoot) {
      this.ensureChunksAround(this._focusX, this._focusZ, resolvedRadius, {
        ...opts,
        strictRadius: true,
        skipHorizonFlush: true,
      });
    } else {
      this.chunkStreamer.primeInitialChunks(this._focusX, this._focusZ, resolvedRadius, {
        fastBoot: true,
        strictRadius: true,
      });
    }

    const savedRadius = this.expansionLoadRadius;
    this.expansionLoadRadius =
      typeof opts.radius === 'number'
        ? Math.max(opts.radius, profile.expansionPrimeRadiusM)
        : profile.expansionPrimeRadiusM;
    this._streamTimeSlicedExpansions(this._focusX, this._focusZ, 64);
    this._streamRegionalFacilitiesAround(
      this._focusX,
      this._focusZ,
      Math.max(this.regionalFacilityLoadRadius, this.expansionLoadRadius)
    );
    this._streamCausalRoadAndBorderPropsAround(
      this._focusX,
      this._focusZ,
      Math.max(this.causalRoadPropLoadRadius, 165.0)
    );
    this._streamOutskirtsAndEnclavePropsAround(
      this._focusX,
      this._focusZ,
      Math.max(this.outskirtsPropLoadRadius, 185.0)
    );
    this._streamLabyrinthMonumentsAround(
      this._focusX,
      this._focusZ,
      Math.max(this.labyrinthMonumentLoadRadius, this.expansionLoadRadius)
    );
    this._streamGriffonRoostsAround(
      this._focusX,
      this._focusZ,
      Math.max(this.griffonRoostLoadRadius, this.expansionLoadRadius)
    );
    if (this.proceduralRoadside) {
      this.proceduralRoadside.primeAround(
        this._focusX,
        this._focusZ,
        Math.max(this.expansionLoadRadius, profile.roadsidePrimeRadiusM)
      );
    }
    if (this.faunaManager) {
      this.faunaManager._streamRigsAroundFocus(this._focusX, this._focusZ);
    }
    this.expansionLoadRadius = savedRadius;

    this._updateHostileAtmosphereAndMood(this._focusX, this._focusZ, 0.016, true);
    this._enforceLoadedArchitectureVisibility();

    if (this.horizonSkirt) {
      if (typeof this.horizonSkirt.syncLoadedSettlementIds === 'function') {
        this.horizonSkirt.syncLoadedSettlementIds(this._collectLoadedSettlementIds());
      }
      if (!opts.fastBoot && typeof this.horizonSkirt.flushImmediateAround === 'function') {
        this.horizonSkirt.flushImmediateAround(
          this._focusX,
          this._focusZ,
          this.chunkStreamer.loadedChunks,
          Math.max(this.chunkStreamer.renderRadius, resolvedRadius)
        );
      } else {
        this.horizonSkirt.syncWithChunkWindow(
          this._focusX,
          this._focusZ,
          this.chunkStreamer.loadedChunks,
          Math.max(this.chunkStreamer.renderRadius, resolvedRadius)
        );
      }
    }

    this._syncPatrolRigsNearFocus(this._focusX, this._focusZ, 0.016, this._elapsed);
    this._syncNeutralEnclaveInhabitantRigsNearFocus(this._focusX, this._focusZ, 0.016, this._elapsed);
    this._hydratePackWorldAround(this._focusX, this._focusZ, opts);
    this._syncLoadedWorldClusterRootGroups();
    this._raycastCacheDirty = true;
    this.spatialHeightCache?.notifyStructureChanged();
    this._captureOwnedSceneChildren();
    const hzAnchor = this.horizonSkirt?.getAnchorState?.() || null;

    return {
      focusX: this._focusX,
      focusZ: this._focusZ,
      effectiveChunkRadius: resolvedRadius,
      walkableY: this.getWalkableY(this._focusX, this._focusZ),
      loadedChunks: this.chunkStreamer.loadedChunks.size,
      loadedComplexes: this.loadedComplexes.size,
      loadedKingdomSettlements: this.kingdomDirector?.loadedInstances.size ?? 0,
      loadedScenicLandmarks: this.scenicArchitectureDirector?.loadedRecords.size ?? 0,
      loadedHostileSites: this.hostileDomainDirector?.loadedSites.size ?? 0,
      loadedNeutralEnclaves: this.neutralEnclaveDirector?.loadedEnclaves.size ?? 0,
      loadedCreatureDens: this.neutralEnclaveDirector?.loadedDens.size ?? 0,
      loadedOutskirtsProps: this.loadedOutskirtsProps.size,
      loadedRegionalFacilities: this.loadedRegionalFacilities.size,
      packWorldHydrator: this.packWorldHydrator ? this.packWorldHydrator.getStats() : null,
      hostileDomainStatus: this.getCurrentHostileDomainStatus(),
      loadedWonders: this.loadedWonders.size,
      loadedRoadsidePois: this.proceduralRoadside?.loadedPois.size ?? 0,
      horizonAnchorX: hzAnchor?.anchorX ?? 0,
      horizonAnchorZ: hzAnchor?.anchorZ ?? 0,
      materializedFaunaRigs: this.faunaManager
        ? this.faunaManager.entities.filter((e) => Boolean(e.rigGroup)).length
        : 0,
      raycastMeshes: this.collectTerrainRaycastMeshes(),
    };
  }

  primeLocationImmediate(wx, wz, options = {}) {
    let opts = options || {};
    if ((typeof wx === 'string' || (wx && typeof wx === 'object')) && wz && typeof wz === 'object') {
      opts = wz;
    }
    const radiusAsChunk =
      opts.chunkRadius === undefined && typeof opts.radius === 'number' && opts.radius >= 1 && opts.radius <= 12
        ? Math.round(opts.radius)
        : undefined;
    const chunkRadius =
      opts.chunkRadius ?? radiusAsChunk ?? Math.min(3, Math.max(2, this.chunkStreamer.renderRadius || 3));
    const forwardedOpts = { ...opts, fastBoot: Boolean(opts.fastBoot ?? false) };
    if (radiusAsChunk !== undefined) {
      delete forwardedOpts.radius;
    }
    return this.primeAround(wx, wz, chunkRadius, forwardedOpts);
  }

  _resolveLiveL0HubCenters(macroGraph = this.macroGraph) {
    const byHubId = new Map();
    const g = macroGraph || this.macroGraph || null;

    const pushAnchor = (rawId, x, z, y = 5.5, polityId = null) => {
      const canonicalId = resolveCanonicalHubId(rawId);
      if (!canonicalId || byHubId.has(canonicalId)) return;
      const nx = Number(x);
      const nz = Number(z);
      if (!Number.isFinite(nx) || !Number.isFinite(nz)) return;
      const isFreeport = canonicalId === 'hub_grand_freeport';
      const suppressionRadiusM = isFreeport ? 185.0 : 130.0;
      const spec = GRAND_HUB_ANCHORS[canonicalId] || null;
      byHubId.set(canonicalId, {
        hubId: canonicalId,
        x: nx,
        y: Number.isFinite(Number(y)) ? Number(y) : 5.5,
        z: nz,
        polityId: polityId || spec?.polityId || null,
        primeReachM: 250.0,
        coreRadiusM: suppressionRadiusM,
        suppressionRadiusM,
        legacyIds: Array.isArray(spec?.legacyIds) ? [...spec.legacyIds] : [],
      });
    };

    if (g?.hubTopology && typeof g.hubTopology.listHubs === 'function') {
      for (const h of g.hubTopology.listHubs()) {
        if (h?.worldOrigin) {
          pushAnchor(h.hubId, h.worldOrigin.x, h.worldOrigin.z, h.worldOrigin.y, h.polityId);
        }
      }
    }
    if (g?._freeportSite) {
      pushAnchor(
        'hub_grand_freeport',
        g._freeportSite.x,
        g._freeportSite.z,
        g._freeportSite.baseY ?? g._freeportSite.y,
        g._freeportSite.polityId || g._freeportSite.factionId
      );
    }
    if (g?.anchorMap && typeof g.anchorMap.get === 'function') {
      for (const hSpec of GRAND_HUB_ANCHOR_LIST) {
        const hit =
          g.anchorMap.get(hSpec.hubId) ||
          (hSpec.legacyIds?.[0] ? g.anchorMap.get(hSpec.legacyIds[0]) : null);
        if (hit) {
          pushAnchor(
            hSpec.hubId,
            hit.x ?? hit.worldPos?.x ?? hit.worldOrigin?.x,
            hit.z ?? hit.worldPos?.z ?? hit.worldOrigin?.z,
            hit.y ?? hit.baseY ?? hit.worldPos?.y,
            hit.polityId || hit.factionId
          );
        }
      }
    }
    for (const e of g?.neutralFactionEnclaves || []) {
      pushAnchor(
        e?.hubId || e?.canonicalHubId || e?.id || e?.enclaveId,
        e?.x ?? e?.center?.x,
        e?.z ?? e?.center?.z,
        e?.y ?? e?.baseY,
        e?.polityId || e?.factionId
      );
    }
    const macroPlacements =
      typeof g?.getMacroSettlementPlacements === 'function'
        ? g.getMacroSettlementPlacements()
        : g?.macroSettlementPlacements || g?.settlements || [];
    if (Array.isArray(macroPlacements)) {
      for (const m of macroPlacements) {
        pushAnchor(m?.hubId || m?.canonicalHubId || m?.id, m?.x ?? m?.worldPos?.x, m?.z ?? m?.worldPos?.z, m?.y ?? m?.baseY, m?.polityId);
      }
    }
    for (const ma of g?.anchors || []) {
      pushAnchor(ma?.hubId || ma?.canonicalHubId || ma?.id, ma?.x, ma?.z, ma?.y ?? ma?.baseY, ma?.polityId);
    }
    for (const s of this.kingdomDirector?.settlements || []) {
      pushAnchor(s?.hubId || s?.id, s?.worldPos?.x, s?.worldPos?.z, s?.worldPos?.y, s?.polityId);
    }

    return Array.from(byHubId.values());
  }

  _isInsideAnyLiveL0HubSuppressionZone(wx, wz, extraMarginM = 0) {
    const nx = Number(wx);
    const nz = Number(wz);
    if (!Number.isFinite(nx) || !Number.isFinite(nz)) return false;
    const hubs = this._resolveLiveL0HubCenters(this.macroGraph);
    for (let i = 0; i < hubs.length; i++) {
      const h = hubs[i];
      if (Math.hypot(nx - h.x, nz - h.z) < h.suppressionRadiusM + extraMarginM) {
        return true;
      }
    }
    return false;
  }

  _collectL0HubWorldAnchors() {
    return this._resolveLiveL0HubCenters(this.macroGraph);
  }

  _collectPackHydratorExclusionBoxes(ax, az, radM = 65.0) {
    const boxes = [];
    const maxR = radM + 24.0;
    if (this.kingdomDirector) {
      for (const s of this.kingdomDirector.settlements || []) {
        if (!s || !s.worldPos) continue;
        if (resolveCanonicalHubId(s.id || s.hubId)) continue;
        if (Math.hypot(s.worldPos.x - ax, s.worldPos.z - az) > maxR + (s.footprintRadius || 48)) continue;
        const sBoxes = Array.isArray(s.worldExclusionBoxes) ? s.worldExclusionBoxes : [];
        for (let i = 0; i < sBoxes.length; i += 1) {
          const b = sBoxes[i];
          if (b && typeof b.minX === 'number') boxes.push(b);
        }
      }
    }
    if (this.neutralEnclaveDirector) {
      for (const enc of this.neutralEnclaveDirector.enclaves || []) {
        if (!enc || enc.isSuppressedByL0Masterplan) continue;
        if (resolveCanonicalHubId(enc.enclaveId || enc.id)) continue;
        if (Math.hypot(enc.x - ax, enc.z - az) > maxR + (enc.outskirtsRadiusM || 34)) continue;
        const eBoxes = Array.isArray(enc.exclusionBoxes) ? enc.exclusionBoxes : [];
        for (let i = 0; i < eBoxes.length; i += 1) {
          const b = eBoxes[i];
          if (b && typeof b.minX === 'number') boxes.push(b);
        }
      }
    }
    return boxes;
  }

  _resolvePackHydrationContextAt(wx, wz, opts = {}) {
    const explicitCtx = opts?.startingRegionContext || opts?.hydrationContext || this._activeBirthHydrationContext || null;
    // Preserve (0,0) Mill Gorge legacy hero diorama unless explicitly forced
    if (!opts?.forceHydratePlaza && wx * wx + wz * wz < 1296.0) {
      return null;
    }

    const l0Anchors = this._collectL0HubWorldAnchors();
    const explicitSettlementId = opts?.settlementId || explicitCtx?.settlementId || null;
    const explicitHubId = resolveCanonicalHubId(
      opts?.hubId || explicitSettlementId || explicitCtx?.hubId || ''
    );

    let matchedL0 = null;
    let matchedL0Dist = Infinity;
    for (let i = 0; i < l0Anchors.length; i += 1) {
      const anc = l0Anchors[i];
      const d = Math.hypot(wx - anc.x, wz - anc.z);
      if ((explicitHubId && anc.hubId === explicitHubId && d <= 360.0) || d <= anc.primeReachM) {
        if (d < matchedL0Dist) {
          matchedL0Dist = d;
          matchedL0 = anc;
        }
      }
    }

    let bestSite = null;
    let bestDist = Infinity;
    const consider = (id, x, z, polityId, subtype, macroZone, radius = 45) => {
      if (!Number.isFinite(x) || !Number.isFinite(z)) return;
      if (id === 'anchor_mill_gorge') return;
      const d = Math.hypot(wx - x, wz - z);
      const reach = Math.max(76.0, (Number(radius) || 40) + 28.0);
      if (d <= reach && d < bestDist) {
        bestDist = d;
        bestSite = { id, x, z, polityId, subtype, macroZone };
      }
    };

    if (this.kingdomDirector?.settlements) {
      for (const s of this.kingdomDirector.settlements) {
        consider(s.id, s.worldPos?.x, s.worldPos?.z, s.polityId, s.subtype, s.causalGeography?.macroZone, s.footprintRadius);
      }
    }
    if (this.macroGraph?.macroSettlementPlacements) {
      for (const m of this.macroGraph.macroSettlementPlacements) {
        consider(m.id, m.x, m.z, m.polityId, m.subtype, m.macroZone, m.radius);
      }
    }
    if (this.macroGraph?.neutralFactionEnclaves) {
      for (const e of this.macroGraph.neutralFactionEnclaves) {
        consider(e.id || e.enclaveId, e.x, e.z, e.polityId || e.factionId, e.architectureMorphology, e.macroZone, e.radius);
      }
    }
    if (this.neutralEnclaveDirector?.enclaves) {
      for (const e of this.neutralEnclaveDirector.enclaves) {
        if (e.isSuppressedByL0Masterplan) continue;
        consider(e.enclaveId || e.id, e.x, e.z, e.factionId, e.archetypeId, null, e.outskirtsRadiusM);
      }
    }

    const isInsideL0Core =
      Boolean(matchedL0) &&
      (Boolean(explicitHubId) ||
        matchedL0Dist <= matchedL0.coreRadiusM ||
        !bestSite ||
        resolveCanonicalHubId(bestSite.id) !== null);

    if (isInsideL0Core && matchedL0) {
      return {
        hubId: matchedL0.hubId,
        settlementId: matchedL0.hubId,
        polityId: opts?.polityId || matchedL0.polityId || explicitCtx?.polityId || null,
        raceId: opts?.raceId || explicitCtx?.raceId || null,
        homelandId: opts?.homelandId || explicitCtx?.homelandId || null,
        districtId: opts?.districtId || explicitCtx?.districtId || null,
        isGrandFreeport: matchedL0.hubId === 'hub_grand_freeport',
        isL0Masterplan: true,
        hubOrigin: { x: matchedL0.x, y: matchedL0.y, z: matchedL0.z },
        plazaCenterX: matchedL0.x,
        plazaCenterZ: matchedL0.z,
        macroGraph: this.macroGraph,
        kingdomDirector: this.kingdomDirector,
        neutralEnclaveDirector: this.neutralEnclaveDirector,
        networkOnline: opts?.networkOnline,
      };
    }

    if (!bestSite && !explicitCtx && !opts?.forceHydratePlaza && !opts?.raceId && !opts?.homelandId && !opts?.isGrandFreeport) {
      return null;
    }

    return {
      nearbyL0Anchor: matchedL0 || null,
      settlementId: opts?.settlementId || bestSite?.id || explicitCtx?.settlementId || null,
      polityId: opts?.polityId || bestSite?.polityId || explicitCtx?.polityId || null,
      subtype: opts?.subtype || bestSite?.subtype || null,
      macroZone: opts?.macroZone || bestSite?.macroZone || null,
      raceId: opts?.raceId || explicitCtx?.raceId || null,
      homelandId: opts?.homelandId || explicitCtx?.homelandId || null,
      districtId: opts?.districtId || explicitCtx?.districtId || null,
      isGrandFreeport: Boolean(
        opts?.isGrandFreeport ||
          String(bestSite?.id || '').includes('greysail') ||
          String(opts?.settlementId || '').includes('freeport')
      ),
      plazaCenterX: bestSite ? bestSite.x : wx,
      plazaCenterZ: bestSite ? bestSite.z : wz,
      macroGraph: this.macroGraph,
      kingdomDirector: this.kingdomDirector,
      neutralEnclaveDirector: this.neutralEnclaveDirector,
    };
  }

  /**
   * Aligns BirthplaceResolver / initial player spawn inside any of the 5 L0 hubs cleanly
   * with the L0 hub's open plazaSpec.spawnPoint walkway looking at the centerpiece & skyline,
   * guaranteeing zero overlap with any placed building collider OBB.
   */
  resolveSafeL0HubPlazaSpawn(worldPosOrContext, context = {}) {
    const px = Number(worldPosOrContext?.x ?? worldPosOrContext?.spawnWorldPos?.x ?? this._focusX ?? 0);
    const pz = Number(worldPosOrContext?.z ?? worldPosOrContext?.spawnWorldPos?.z ?? this._focusZ ?? 0);
    const ctx = worldPosOrContext?.startingRegionContext || context || {};

    const l0Anchors = this._collectL0HubWorldAnchors();
    const explicitHub = resolveCanonicalHubId(ctx.hubId || ctx.settlementId || '');
    let hub = null;
    for (const anc of l0Anchors) {
      if ((explicitHub && anc.hubId === explicitHub) || Math.hypot(px - anc.x, pz - anc.z) <= anc.coreRadiusM) {
        hub = anc;
        break;
      }
    }
    if (!hub) {
      return {
        x: px,
        y: this.getWalkableY(px, pz),
        z: pz,
        yawRad: Number(ctx.facingYaw ?? 0),
        hubId: null,
        isL0HubSpawn: false,
        adjustedFromCollider: false,
      };
    }

    const zoneKey = `hub_masterplan_${hub.hubId}`;
    const zone = this.packWorldHydrator?._hydratedZones?.get?.(zoneKey) || null;
    const planSpawn = zone?.plazaSpawnPoint || {
      x: hub.x,
      y: this.getWalkableY(hub.x, hub.z + 10.2),
      z: hub.z + 10.2,
      yawRad: Math.PI,
      lookAt: { x: hub.x, y: this.getWalkableY(hub.x, hub.z) + 4.0, z: hub.z },
    };

    const obbs = this.packWorldHydrator?.getPlacedBuildingObbs?.(hub.hubId) || [];
    const distToHubCenter = Math.hypot(px - hub.x, pz - hub.z);
    let insideCollider = distToHubCenter < 7.2;
    if (!insideCollider) {
      for (let i = 0; i < obbs.length; i += 1) {
        if (doesCircleOverlapObb2D(px, pz, 0.95, obbs[i], 0.35)) {
          insideCollider = true;
          break;
        }
      }
    }

    if (insideCollider || Boolean(context?.snapToPlazaSpawnPoint)) {
      let sx = planSpawn.x;
      let sz = planSpawn.z;
      for (let step = 0; step < 8; step += 1) {
        let hit = false;
        for (let i = 0; i < obbs.length; i += 1) {
          if (doesCircleOverlapObb2D(sx, sz, 0.95, obbs[i], 0.35)) {
            hit = true;
            break;
          }
        }
        if (!hit) break;
        sz += 1.4;
      }
      const sy = this.getWalkableY(sx, sz);
      return {
        x: +sx.toFixed(2),
        y: +sy.toFixed(2),
        z: +sz.toFixed(2),
        yawRad: Math.atan2(hub.x - sx, hub.z - sz),
        lookAt: planSpawn.lookAt || { x: hub.x, y: sy + 3.5, z: hub.z },
        hubId: hub.hubId,
        isL0HubSpawn: true,
        adjustedFromCollider: true,
      };
    }

    const wy = this.getWalkableY(px, pz);
    return {
      x: px,
      y: wy,
      z: pz,
      yawRad: Math.atan2(hub.x - px, hub.z - pz),
      lookAt: { x: hub.x, y: wy + 3.5, z: hub.z },
      hubId: hub.hubId,
      isL0HubSpawn: true,
      adjustedFromCollider: false,
    };
  }

  /**
   * Attaches Subagent 6's InteriorFurnishingAndFurnitureInteraction system (zero circular imports)
   * and immediately synchronizes all currently hydrated buildings/rooms and interactive furniture.
   */
  setInteriorInteractionSystem(system) {
    this.interiorInteractionSystem = system || null;
    if (this.interiorInteractionSystem) {
      const snapshot = this.getHydratedInteractiveProps();
      this.interiorInteractionSystem.registerHydratedInteractiveProps?.(snapshot);
      this.interiorInteractionSystem.onHydratedPropsUpdated?.(snapshot);
    }
    return this.interiorInteractionSystem;
  }

  /**
   * Registers hydrated buildings (with rooms[]/portals[]/interactionSockets[]) and street/interior
   * furniture props (with furnishingMeta/interactionSockets[]) from PackWorldHydrator.
   */
  registerHydratedInteractiveProps(zoneOrPayload) {
    if (!zoneOrPayload) return null;
    const zoneKey = zoneOrPayload.zoneKey || zoneOrPayload.hubId || `hydrated_${this._hydratedInteractivePropsByZone.size}`;
    const buildings = zoneOrPayload.placements?.buildings || zoneOrPayload.buildings || [];
    const props = zoneOrPayload.placements?.props || zoneOrPayload.interactiveProps || zoneOrPayload.props || [];

    const record = {
      zoneKey,
      hubId: zoneOrPayload.hubId || null,
      settlementId: zoneOrPayload.settlementId || null,
      buildingsWithRooms: buildings.filter(
        (b) => (Array.isArray(b.rooms) && b.rooms.length > 0) || (Array.isArray(b.interactionSockets) && b.interactionSockets.length > 0) || Boolean(b.buildingMeta)
      ),
      interactiveProps: props.filter(
        (p) => Boolean(p.furnishingMeta) || (Array.isArray(p.interactionSockets) && p.interactionSockets.length > 0)
      ),
    };
    this._hydratedInteractivePropsByZone.set(zoneKey, record);
    this._raycastCacheDirty = true;
    if (record.buildingsWithRooms.length > 0 || record.interactiveProps.length > 0) {
      this.invalidateSpatialEvidence('zone_hydrated');
    }

    if (this.interiorInteractionSystem) {
      this.interiorInteractionSystem.onHydratedZoneRegistered?.(record);
      this.interiorInteractionSystem.registerHydratedInteractiveProps?.(record);
    }
    return record;
  }

  /**
   * Queries all hydrated interactive props and room-bearing buildings across active zones.
   */
  getHydratedInteractiveProps(filter = {}) {
    const live = this.packWorldHydrator?.getHydratedInteractivePropsAndRooms?.() || {
      buildingsWithRooms: [],
      interactiveProps: [],
    };
    let buildingsWithRooms = live.buildingsWithRooms;
    let interactiveProps = live.interactiveProps;

    if (filter.hubId) {
      const targetHub = resolveCanonicalHubId(filter.hubId) || filter.hubId;
      buildingsWithRooms = buildingsWithRooms.filter((b) => b.hubId === targetHub);
      interactiveProps = interactiveProps.filter((p) => p.hubId === targetHub);
    }
    if (Number.isFinite(Number(filter.x)) && Number.isFinite(Number(filter.z))) {
      const fx = Number(filter.x);
      const fz = Number(filter.z);
      const r = Math.max(1.0, Number(filter.radiusM ?? 60.0));
      buildingsWithRooms = buildingsWithRooms.filter((b) => Math.hypot(b.x - fx, b.z - fz) <= r);
      interactiveProps = interactiveProps.filter((p) => Math.hypot(p.x - fx, p.z - fz) <= r);
    }

    return {
      buildingsWithRooms,
      interactiveProps,
      zoneCount: this._hydratedInteractivePropsByZone.size,
    };
  }

  _hydratePackWorldAround(wx, wz, opts = {}) {
    if (!this.packWorldHydrator || this.packWorldHydrator.isDisposed) return null;
    if (this._currentWorldDomain !== V19_WORLD_DOMAINS.SURFACE_CONTINENT) return null;
    const ctx = this._resolvePackHydrationContextAt(wx, wz, opts);
    const camPos = opts?.cameraPos || this.cameraController?.camera?.position || null;
    const camCtx =
      !ctx && camPos && Number.isFinite(Number(camPos.x)) && Number.isFinite(Number(camPos.z))
        ? this._resolvePackHydrationContextAt(Number(camPos.x), Number(camPos.z), opts)
        : null;
    const activeCtx = ctx || (camCtx?.isL0Masterplan ? camCtx : null);
    const qx = ctx ? wx : Number(camPos?.x ?? wx);
    const qz = ctx ? wz : Number(camPos?.z ?? wz);
    const wy = this.getWalkableY(qx, qz);
    if (!activeCtx) {
      this.packWorldHydrator.pruneDistantZones(wx, wz);
      return null;
    }
    if (activeCtx.nearbyL0Anchor) {
      const anc = activeCtx.nearbyL0Anchor;
      this.packWorldHydrator.hydrateAroundWorldPos(
        { x: anc.x, y: this.getWalkableY(anc.x, anc.z), z: anc.z },
        {
          hubId: anc.hubId,
          settlementId: anc.hubId,
          polityId: anc.polityId,
          isGrandFreeport: anc.hubId === 'hub_grand_freeport',
          isL0Masterplan: true,
          hubOrigin: { x: anc.x, y: anc.y, z: anc.z },
          plazaCenterX: anc.x,
          plazaCenterZ: anc.z,
          macroGraph: this.macroGraph,
          kingdomDirector: this.kingdomDirector,
          neutralEnclaveDirector: this.neutralEnclaveDirector,
        },
        { ...opts, pruneDistant: false }
      );
    }
    const zone = this.packWorldHydrator.hydrateAroundWorldPos({ x: qx, y: wy, z: qz }, activeCtx, opts);
    this._raycastCacheDirty = true;
    return zone;
  }

  async primePackPlazaAround(wx, wz, options = {}) {
    if (!this.packWorldHydrator || this.packWorldHydrator.isDisposed) return null;
    this.packWorldHydrator.ensureSceneMounted?.(this.scene);
    if (options?.startingRegionContext) {
      this._activeBirthHydrationContext = options.startingRegionContext;
    }
    const ctx = this._resolvePackHydrationContextAt(wx, wz, {
      ...options,
      forceHydratePlaza: true,
    });
    const wy = this.getWalkableY(wx, wz);
    const zone = await this.packWorldHydrator.primeSpawnPlaza({ x: wx, y: wy, z: wz }, ctx || options, options);
    this._raycastCacheDirty = true;
    this._captureOwnedSceneChildren();
    return zone;
  }

  /**
   * Per-frame open-world streaming, hostile dark domain streaming & real-time chiaroscuro atmosphere
   * override, 18-class scenic architecture streaming & rotor/beacon kinetics, live 4-polity wagon &
   * pack-donkey caravan traffic, 8-morphology kingdom settlement streaming, Distant Horizons LOD1..4,
   * faction patrols & living wilderness fauna AI.
   */
  _runFarStreamingPass(stepDt, focusX, focusZ) {
    let structureMutated = false;

    if (this.kingdomDirector) {
      const prevK = this.kingdomDirector.loadedInstances.size;
      this.kingdomDirector.update(focusX, focusZ, stepDt);
      if (this.kingdomDirector.loadedInstances.size !== prevK) {
        this._syncLoadedKingdomExclusionZones();
        for (const id of this.kingdomDirector.loadedInstances.keys()) {
          this.discoveredLocationIds.add(id);
        }
        this._lastKingdomLoadedCount = this.kingdomDirector.loadedInstances.size;
        this._raycastCacheDirty = true;
        structureMutated = true;
      }
    }

    if (this.hostileDomainDirector) {
      const prevH = this.hostileDomainDirector.loadedSites.size;
      this.hostileDomainDirector.updateStreamingAt(focusX, focusZ);
      this.hostileDomainDirector.update(stepDt, focusX, focusZ);
      if (this.hostileDomainDirector.loadedSites.size !== prevH) {
        this._lastHostileLoadedCount = this.hostileDomainDirector.loadedSites.size;
        this._raycastCacheDirty = true;
        structureMutated = true;
      }
    }
    this._updateHostileAtmosphereAndMood(focusX, focusZ, stepDt, false);

    if (this.scenicArchitectureDirector) {
      const prevS = this.scenicArchitectureDirector.loadedRecords.size;
      this.scenicArchitectureDirector.update(stepDt, focusX, focusZ);
      if (this.scenicArchitectureDirector.loadedRecords.size !== prevS) {
        this._lastScenicLoadedCount = this.scenicArchitectureDirector.loadedRecords.size;
        this._raycastCacheDirty = true;
        structureMutated = true;
      }
    }

    if (this.neutralEnclaveDirector) {
      const prevN = this.neutralEnclaveDirector.loadedSites.size;
      this.neutralEnclaveDirector.update(stepDt, focusX, focusZ);
      if (this.neutralEnclaveDirector.loadedSites.size !== prevN) {
        this._lastNeutralLoadedCount = this.neutralEnclaveDirector.loadedSites.size;
        this._raycastCacheDirty = true;
        structureMutated = true;
      }
    }

    this._unloadDistantExpansions(focusX, focusZ);
    const builtExp = this._streamTimeSlicedExpansions(focusX, focusZ, this.maxExpansionsPerFrame);
    const builtFac = this._streamRegionalFacilitiesAround(focusX, focusZ);
    const builtRoadProps = this._streamCausalRoadAndBorderPropsAround(focusX, focusZ);
    const builtOutskirtsProps = this._streamOutskirtsAndEnclavePropsAround(focusX, focusZ);
    const builtMonuments = this._streamLabyrinthMonumentsAround(focusX, focusZ);
    const builtRoosts = this._streamGriffonRoostsAround(focusX, focusZ);
    const builtRoad = this.proceduralRoadside ? this.proceduralRoadside.update(focusX, focusZ) : false;

    if (builtRoad || builtFac > 0 || builtMonuments > 0 || builtRoosts > 0) {
      this._raycastCacheDirty = true;
      structureMutated = true;
    }
    if (
      builtExp > 0 ||
      builtFac > 0 ||
      builtRoadProps > 0 ||
      builtOutskirtsProps > 0 ||
      builtMonuments > 0 ||
      builtRoosts > 0 ||
      builtRoad ||
      this._raycastCacheDirty
    ) {
      this._enforceLoadedArchitectureVisibility();
      this._syncLoadedWorldClusterRootGroups();
    }

    this._maybeMaterializeNearbyV19DomainAssets(focusX, focusZ);

    if (structureMutated) {
      this.spatialHeightCache?.notifyStructureChanged();
    }
  }

  getSchedulerMetrics() {
    return this.scheduler ? this.scheduler.getMetrics() : null;
  }

  _registerWorldSubsystemsWithScheduler() {
    if (!this.scheduler) return;

    // 1. Critical Clock, Weather Shader Uniforms & Domain State Sync (every frame, critical: true)
    this.scheduler.register({
      id: 'clock_weather',
      category: 'core',
      critical: true,
      priority: 100,
      interval: 0,
      budgetMs: 0.30,
      update: (stepDt, ctx) => {
        const liveClock = this._resolveLiveClockAndWeather(ctx?.clockSource || null);
        this._syncWorldClockAndWeatherTick(liveClock.hourOfDay, liveClock.weatherState, false, stepDt);
        this._syncWeatherCurtainAndVoxelShaders(stepDt, this._playerPos, false, { skipCurtainStep: true });
        if (ctx?.focusJumpDist >= 48.0 && !this.isInsideSubterraneanLabyrinth()) {
          this.primeWeatherCurtainAroundCamera(this._playerPos, {
            weatherId: this._weatherState,
            immediate: true,
          });
        }
      },
    });

    // 2. Critical Near-Field Terrain Chunk Streaming & Cluster Broadphase Culling (every frame, critical: true)
    this.scheduler.register({
      id: 'near_streaming',
      category: 'streaming',
      critical: true,
      priority: 95,
      interval: 0,
      budgetMs: 0.65,
      update: (stepDt, ctx) => {
        if (ctx?.isInteriorIsolated || ctx?.isSubterraneanIsolated) {
          return;
        }
        const focusX = this._focusX;
        const focusZ = this._focusZ;

        if (!this.strictRenderRadius && (ctx?.focusJumpDist >= 8.0 || !this._adaptiveCityProfileChecked)) {
          this._adaptiveCityProfileChecked = true;
          const cityProfile = this._resolveAdaptiveCityStreamingProfile(focusX, focusZ, this._baseRenderRadius);
          if (cityProfile.chunkRadius > this.chunkStreamer.renderRadius) {
            this.chunkStreamer.renderRadius = cityProfile.chunkRadius;
            this.chunkStreamer.unloadRadius = Math.max(
              this.chunkStreamer.unloadRadius || 4,
              cityProfile.chunkRadius + 1
            );
          }
        }

        const prevChunks = this.chunkStreamer.loadedChunks.size;
        this.chunkStreamer.update(focusX, focusZ, stepDt, this._elapsed);
        if (this.chunkStreamer.loadedChunks.size !== prevChunks) {
          this._raycastCacheDirty = true;
          this.spatialHeightCache?.notifyChunkLoadChanged();
        }

        this._evaluateWorldClusterBroadphaseCulling(focusX, focusZ);

        // Progressive idle-frame warmup after fastBoot (preserves full 600-NPC & caravan activation)
        this._fastBootIdleFrameCount = (this._fastBootIdleFrameCount || 0) + 1;
        if (this._fastBootIdleFrameCount <= 8) {
          this._runFarStreamingPass(stepDt, focusX, focusZ);
        }
        if (this._fastBootIdleFrameCount === 1 || ctx?.focusJumpDist >= 16.0) {
          this._maybeMaterializeNearbyV19DomainAssets(focusX, focusZ);
        }
        if (this._fastBootIdleFrameCount >= 8 && !this._liveCaravansSpawned) {
          this._ensureLiveCaravansSpawned();
        }
        if (this._fastBootIdleFrameCount >= 14 && !this._continentPopulation) {
          this._ensureContinentPopulationLoaded();
        }
      },
    });

    // 3. Critical Maritime Vessel Buoyancy & Active Domain Physics (critical: true)
    this.scheduler.register({
      id: 'maritime',
      category: 'physics',
      critical: true,
      priority: 92,
      interval: 0,
      budgetMs: 0.30,
      update: (stepDt, ctx) => {
        if (ctx?.isSubterraneanIsolated) return;
        const activeShipNow = Boolean(
          this._currentWorldDomain === V19_WORLD_DOMAINS.MARITIME_SEAFARING ||
            this.maritimeDirector?.activeVessel
        );
        if (!activeShipNow) {
          this._maritimeIdleAccum = (this._maritimeIdleAccum || 0) + stepDt;
          if (this._maritimeIdleAccum < 0.1) return;
          stepDt = this._maritimeIdleAccum;
          this._maritimeIdleAccum = 0;
        }
        ctx.sailingShipState = this._stepV19MaritimePhysicsAndWake(stepDt, this._elapsed, ctx?.v19Context);
      },
    });

    // 4. Critical Single-Authority Mount Controller Step (critical: true, <= 1 tick per frameId)
    this.scheduler.register({
      id: 'mounts',
      category: 'entourage',
      critical: true,
      priority: 90,
      interval: 0,
      budgetMs: 0.25,
      update: (stepDt, ctx) => {
        if (ctx?.isInteriorIsolated || ctx?.isSubterraneanIsolated) return;
        const mc = this._boundMountController;
        if (!mc || ctx?.v19Context?.skipMountUpdate === true) return;
        if (typeof mc.update === 'function' && typeof mc.getEntourageSpatialTelemetry === 'function') {
          const mountStepOpts = mc.isMounted
            ? {}
            : {
                leaderPosition: this._playerPos
                  ? {
                      x: this._playerPos.x,
                      y: this._playerPos.y,
                      z: this._playerPos.z,
                      yaw: Number(ctx?.v19Context?.playerYaw || 0),
                    }
                  : null,
              };
          mc.update(stepDt, mountStepOpts);
        }
      },
    });

    // 5. Critical Single-Authority Companion Pets Kinematics (critical: true, <= 1 tick per frameId)
    this.scheduler.register({
      id: 'pets',
      category: 'entourage',
      critical: true,
      priority: 88,
      interval: 0,
      budgetMs: 0.25,
      update: (stepDt, ctx) => {
        if (!this.petCompanionManager || ctx?.v19Context?.skipPetUpdate === true) return;
        const mc = this._boundMountController;
        const playerYaw = Number(ctx?.v19Context?.playerYaw || (mc?.isMounted ? mc.yaw : 0) || 0);
        const playerSpeed = Number(ctx?.v19Context?.playerSpeed || (mc?.isMounted ? mc.currentSpeed : 0) || 0);
        const playerPos =
          mc?.isMounted && mc.position
            ? { x: mc.position.x, y: mc.position.y, z: mc.position.z }
            : this._playerPos;

        this.petCompanionManager.update?.(stepDt, {
          playerPos,
          playerYaw,
          playerSpeed,
          isMounted: Boolean(mc?.isMounted),
          mountPos: mc?.isMounted && mc.position ? { x: mc.position.x, y: mc.position.y, z: mc.position.z } : null,
          packDonkeyPos:
            mc?.packCompanionEnabled && mc.packCompanionPosition
              ? {
                  x: mc.packCompanionPosition.x,
                  y: mc.packCompanionPosition.y,
                  z: mc.packCompanionPosition.z,
                }
              : null,
          doorwayKeepout: mc?.activeDoorwayKeepout || null,
          sailingShipState: ctx?.sailingShipState || null,
        });
      },
    });

    // 6. Critical Single-Authority Three-Companion Entourage Formation Telemetry (critical: true, zero double-tick!)
    this.scheduler.register({
      id: 'entourage',
      category: 'entourage',
      critical: true,
      priority: 86,
      interval: 0,
      budgetMs: 0.20,
      update: (stepDt, ctx) => {
        if (ctx?.isInteriorIsolated || ctx?.isSubterraneanIsolated) return;
        if (!this._playerPos || this._currentWorldDomain !== V19_WORLD_DOMAINS.SURFACE_CONTINENT) return;
        const mc = this._boundMountController;
        if (mc && typeof mc.getEntourageSpatialTelemetry === 'function') {
          mc.rootGroup?.updateMatrixWorld?.(true);
          this._lastEntourageFormationSnapshot = mc.getEntourageSpatialTelemetry(
            this.petCompanionManager,
            this._playerPos
          );
        } else if (mc && typeof mc.stepEntourageSimulation === 'function' && ctx?.v19Context?.skipMountUpdate !== true) {
          // Fallback for mock mount controllers that only implement stepEntourageSimulation
          this._lastEntourageFormationSnapshot = mc.stepEntourageSimulation(stepDt, {
            playerPos: this._playerPos,
            playerYaw: Number(ctx?.v19Context?.playerYaw || 0),
            petDirector: null,
          });
        } else {
          this._lastEntourageFormationSnapshot = solveCompanionEntourageFormation3D({
            leaderPos: this._playerPos,
            leaderYaw: Number(ctx?.v19Context?.playerYaw || 0),
            getGroundHeight: this._boundGetWalkableY,
          });
        }
      },
    });

    // 7. Critical Subterranean / Leased Premises Active Domain & Shop Ledger Stepping (critical: true)
    this.scheduler.register({
      id: 'active_domain_and_premises',
      category: 'economy_and_domain',
      critical: true,
      priority: 84,
      interval: 0,
      budgetMs: 0.30,
      update: (stepDt, ctx) => {
        if (ctx?.isSubterraneanIsolated) {
          this._updateSubterraneanStratumTick(stepDt, this._elapsed, { skipPetsAndCritters: true });
          return;
        }
        const curHour = Number(this._hourOfDay ?? 9.0);
        if (curHour < this._v19LastGeologicalHour - 12.0) {
          this.miningAndGeologyDirector?.advanceGeologicalDayTime?.(1.0);
        }
        this._v19LastGeologicalHour = curHour;

        if (ctx?.isInteriorIsolated) {
          this.leasablePremisesDirector?.update3D?.(stepDt, curHour);
          this.tabletopDiningDirector?.update?.(stepDt, { autoAdvanceConsumption: false });
        } else {
          this._premisesOuterAccum = (this._premisesOuterAccum || 0) + stepDt;
          if (this._premisesOuterAccum >= 0.05) {
            this.leasablePremisesDirector?.update3D?.(this._premisesOuterAccum, curHour);
            this._premisesOuterAccum = 0;
          }
        }
      },
    });

    // 8. Continent 600-NPC Schedule Roaming & 12-Shichen Life Routines (10Hz decimated, budgetMs: 1.2ms)
    this.scheduler.register({
      id: 'npc',
      category: 'ai',
      critical: false,
      priority: 70,
      interval: 0.10,
      phaseOffset: 0.016,
      budgetMs: 1.20,
      maxAgeFrames: 6,
      update: (stepDt, ctx) => {
        if (ctx?.isInteriorIsolated || ctx?.isSubterraneanIsolated) return;
        const focusX = this._focusX;
        const focusZ = this._focusZ;
        const scene = ctx?.residentScene || ctx?.residents?.scene || ctx?.v19Context?.residentScene ||
          ctx?.v19Context?.residents?.scene || this._residentScene || this._residents?.scene || null;
        const liveWorldPop = this._worldPop || this._continentPopulation || null;
        if (liveWorldPop) {
          try {
            const popTick = scene && liveWorldPop.lifeRoutineDirector?._personas instanceof Map
              ? this._resolveLegacyRoutineTick(ctx)
              : null;
            this._runWithUnmanagedPersonas(
              liveWorldPop.lifeRoutineDirector,
              scene,
              popTick,
              true,
              () => liveWorldPop.update?.(stepDt, {
                focusX,
                focusZ,
                playerPos: this._playerPos || { x: focusX, z: focusZ },
                hourOfDay: this._hourOfDay,
                weatherState: this._weatherState,
              })
            );
          } catch (_worldPopTickErr) {
            // Resilient isolation
          }
        }

        this._tickLegacyNpcLifeRoutines(stepDt, this._elapsed, ctx);
      },
    });

    // 9. Living Wilderness Fauna & Isekai Monster Kinematics (12.5Hz decimated, budgetMs: 0.8ms)
    this.scheduler.register({
      id: 'fauna',
      category: 'ecology',
      critical: false,
      priority: 65,
      interval: 0.08,
      phaseOffset: 0.048,
      budgetMs: 0.80,
      maxAgeFrames: 6,
      update: (stepDt, ctx) => {
        if (ctx?.isInteriorIsolated || ctx?.isSubterraneanIsolated || !this.faunaManager) return;
        const focusX = this._focusX;
        const focusZ = this._focusZ;
        try {
          this.faunaManager.update(stepDt, {
            focusPos: { x: focusX, z: focusZ },
            playerPos: this._playerPos || { x: focusX, z: focusZ },
            combatActive: this._combatActive,
          });
        } catch (_faunaTickErr) {
          // Resilient isolation
        }
        this._updateVisibleIsekaiMonstersKinematics(focusX, focusZ, stepDt, this._elapsed);
      },
    });

    // 10. Faction Road Patrols & Neutral Enclave Inhabitant Rigs (20Hz decimated, budgetMs: 0.45ms)
    this.scheduler.register({
      id: 'patrols',
      category: 'ai',
      critical: false,
      priority: 62,
      interval: 0.05,
      phaseOffset: 0.032,
      budgetMs: 0.45,
      maxAgeFrames: 6,
      update: (stepDt, ctx) => {
        if (ctx?.isInteriorIsolated || ctx?.isSubterraneanIsolated) return;
        const focusX = this._focusX;
        const focusZ = this._focusZ;
        this._sanitizePatrolRoutesAroundSunbendHomestead();
        this.factionSimulator.updatePatrols(stepDt, this._boundGetWalkableY);
        for (let i = 0; i < this.factionSimulator.patrolSquads.length; i++) {
          this._enforceSunbendHomesteadSouthernDetour(this.factionSimulator.patrolSquads[i]);
        }
        this._syncPatrolRigsNearFocus(focusX, focusZ, stepDt, this._elapsed);
        this._syncNeutralEnclaveInhabitantRigsNearFocus(focusX, focusZ, stepDt, this._elapsed);
      },
    });

    // 11. 28 Small Ecological Critters & Water-Lily Buoyancy (20Hz decimated, strictly stepDt in seconds!)
    this.scheduler.register({
      id: 'critters',
      category: 'ecology',
      critical: false,
      priority: 58,
      interval: 0.05,
      phaseOffset: 0.012,
      budgetMs: 0.30,
      maxAgeFrames: 6,
      update: (stepDt, ctx) => {
        if (ctx?.isInteriorIsolated) return;
        if (ctx?.isSubterraneanIsolated) {
          const activeFloor = Number(this._activeSubterraneanState?.floorNumber || 2);
          this.smallCrittersDirector?.update?.(stepDt, {
            playerPos: this._playerPos,
            domain: V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS,
            floorNumber: activeFloor,
            hourOfDay: this._hourOfDay,
          });
          return;
        }

        this.smallCrittersDirector?.update?.(stepDt, {
          playerPos: this._playerPos,
          domain: this._currentWorldDomain,
          hourOfDay: Number(this._hourOfDay ?? 9.0),
        });

        if (this._currentWorldDomain === V19_WORLD_DOMAINS.SURFACE_CONTINENT) {
          const weatherShNow = this.getActiveWeatherShaderState?.() || {};
          this.syncFloatingWaterLiliesWithLayer3Waves(this._elapsed, {
            windStrength: weatherShNow.windStrength ?? 0.35,
          });
          if (
            this.smallCrittersDirector?.spawns?.length &&
            this._elapsed - (this._v19LastCritterSplashRippleSec || -10) >= 1.35
          ) {
            const focusPt = this._playerPos || { x: this._focusX || 0, z: this._focusZ || 0 };
            for (let i = 0; i < this.smallCrittersDirector.spawns.length; i++) {
              const sp = this.smallCrittersDirector.spawns[i];
              const eid = String(sp?.entityId || '');
              if (!/frog|otter|duck|kingfisher|turtle|crab/i.test(eid)) continue;
              if (Math.hypot((sp.worldPos?.x || 0) - focusPt.x, (sp.worldPos?.z || 0) - focusPt.z) <= 45.0) {
                this._v19LastCritterSplashRippleSec = this._elapsed;
                injectDynamicWaterRippleImpulse({
                  kind: 'frog_dive',
                  position: { x: sp.worldPos.x, z: sp.worldPos.z },
                  timeSec: this._elapsed,
                  amplitude: 0.052,
                  radiusM: 7.4,
                });
                break;
              }
            }
          }
        }
      },
    });

    // 12. Live 4-Polity Caravan Traffic (20Hz decimated, budgetMs: 0.40ms)
    this.scheduler.register({
      id: 'caravans',
      category: 'ai',
      critical: false,
      priority: 54,
      interval: 0.05,
      phaseOffset: 0.024,
      budgetMs: 0.40,
      maxAgeFrames: 8,
      update: (stepDt, ctx) => {
        if (ctx?.isInteriorIsolated || ctx?.isSubterraneanIsolated) return;
        if (this.liveCaravanDirector && this._liveCaravansSpawned) {
          const liveFocusPlayer =
            this._playerPos && Number.isFinite(this._playerPos.x)
              ? this._playerPos
              : { x: this._focusX, y: this.getWalkableY(this._focusX, this._focusZ), z: this._focusZ };
          this.liveCaravanDirector.update(stepDt, liveFocusPlayer);
        }
      },
    });

    // 13. Mid/Far-Field Architecture, Settlements, Props & Domain Asset Streaming (10Hz, forced on focus jumps)
    this.scheduler.register({
      id: 'far_streaming',
      category: 'streaming',
      critical: false,
      priority: 50,
      interval: 0.10,
      phaseOffset: 0.064,
      fireOnFirstFrame: true,
      budgetMs: 0.75,
      maxAgeFrames: 6,
      update: (stepDt, ctx) => {
        if (ctx?.isInteriorIsolated || ctx?.isSubterraneanIsolated) return;
        if ((this._fastBootIdleFrameCount || 0) <= 8 && !ctx?.forceStreaming) return;
        this._runFarStreamingPass(stepDt, this._focusX, this._focusZ);
      },
    });

    // 14. Distant Horizons Quad-Ring LOD1..LOD4 Skirt Streaming (5Hz steady, forced on focus jumps/chunk changes)
    this.scheduler.register({
      id: 'horizon_lod',
      category: 'streaming',
      critical: false,
      priority: 44,
      interval: 0.20,
      phaseOffset: 0.080,
      fireOnFirstFrame: true,
      budgetMs: 0.60,
      maxAgeFrames: 8,
      update: (_stepDt, ctx) => {
        if (ctx?.isInteriorIsolated || ctx?.isSubterraneanIsolated || !this.horizonSkirt) return;
        const focusX = this._focusX;
        const focusZ = this._focusZ;
        const chunkCount = this.chunkStreamer.loadedChunks.size;
        const kCount = this.kingdomDirector?.loadedInstances?.size ?? 0;
        const movedFromLastHorizon = Math.hypot(
          focusX - (this._lastHorizonCheckX ?? -99999),
          focusZ - (this._lastHorizonCheckZ ?? -99999)
        );

        if (
          !ctx?.forceStreaming &&
          movedFromLastHorizon < 4.0 &&
          chunkCount === this._lastHorizonChunkCount &&
          kCount === this._lastHorizonKingdomCount &&
          !this.horizonSkirt._deferredFlushPending
        ) {
          return;
        }

        this._lastHorizonCheckX = focusX;
        this._lastHorizonCheckZ = focusZ;
        this._lastHorizonChunkCount = chunkCount;
        this._lastHorizonKingdomCount = kCount;

        if (typeof this.horizonSkirt.syncLoadedSettlementIds === 'function') {
          this.horizonSkirt.syncLoadedSettlementIds(this._collectLoadedSettlementIds());
        }
        this.horizonSkirt.update(
          focusX,
          focusZ,
          this.chunkStreamer.loadedChunks,
          this.chunkStreamer.renderRadius,
          this._elapsed
        );
      },
    });

    // 15. Decorative Rotors, Weather Curtain Particles, Tabletop Steam, Bardic Songs & Floating Islands (20Hz)
    this.scheduler.register({
      id: 'ambient_decor',
      category: 'decor',
      critical: false,
      priority: 36,
      interval: 0.05,
      phaseOffset: 0.040,
      budgetMs: 0.35,
      maxAgeFrames: 10,
      update: (stepDt, ctx) => {
        if (ctx?.isSubterraneanIsolated) return;

        if (!ctx?.isInteriorIsolated) {
          if (this._ownsInternalSeasonDirector && this.seasonDirector) {
            const p = this._playerPos || { x: this._focusX, y: 6.0, z: this._focusZ };
            this.seasonDirector.update(stepDt, p, {
              daylightFactor: this._computeDaylightFactorFromHour(this._hourOfDay),
              groundY: p.y,
            });
          }
          for (const rec of this.loadedComplexes.values()) {
            updateSettlementGroupAnimations(rec.group, stepDt, this._elapsed);
          }
          this._updateLoadedRegionalFacilities(stepDt, this._elapsed);
          this.tabletopDiningDirector?.update?.(stepDt, { autoAdvanceConsumption: false });
          if (this.floatingArchipelago && typeof this.floatingArchipelago.update === 'function') {
            this.floatingArchipelago.update(stepDt, this._elapsed, this._playerPos);
          }
        }

        const curHour = Number(this._hourOfDay ?? 9.0);
        this.bardicPerformanceDirector?.update?.(stepDt, {
          npcs: this._cachedActiveRoutineNpcs || [],
          dayIndex: Math.floor(this._elapsed / 1440),
        });
        this.bardicPerformanceDirector?.updateResidentTavernBards?.(stepDt, curHour);
      },
    });
  }

  _resolveLegacyRoutineTick(context = null) {
    for (const candidate of [
      context?.tick,
      context?.v19Context?.tick,
      this._activeFrameId,
      context?.frameId,
      context?.v19Context?.frameId,
    ]) {
      if (Number.isSafeInteger(candidate)) return candidate;
    }
    this._legacyRoutineTickSeq += 1;
    return this._legacyRoutineTickSeq;
  }

  _resolveLegacyRoutineTickKey(context = null) {
    if (Number.isSafeInteger(context?.tick)) return `tick:${context.tick}`;
    if (Number.isSafeInteger(context?.v19Context?.tick)) return `tick:${context.v19Context.tick}`;
    if (this._activeFrameId !== null && this._activeFrameId !== undefined) return `frame:${this._activeFrameId}`;
    if (context?.frameId !== null && context?.frameId !== undefined) return `frame:${context.frameId}`;
    if (context?.v19Context?.frameId !== null && context?.v19Context?.frameId !== undefined) {
      return `frame:${context.v19Context.frameId}`;
    }
    return null;
  }

  _resolveLegacyRoutineDay(elapsed, context = null) {
    for (const candidate of [
      context?.date?.day,
      context?.day,
      context?.v19Context?.date?.day,
      context?.v19Context?.day,
      context?.clockSource?.date?.day,
      context?.clockSource?.day,
    ]) {
      if (typeof candidate === 'number' && Number.isSafeInteger(candidate)) return candidate;
    }
    const safeElapsed = typeof elapsed === 'number' && Number.isFinite(elapsed) ? elapsed : (this._elapsed || 0);
    return Math.floor(safeElapsed / 86400);
  }

  _isLegacyRoutineActorBlocked(scene, npcId, tick, claimWriter) {
    if (!scene || npcId === undefined || npcId === null) return false;
    const id = String(npcId).trim();
    if (!id) return false;
    if (typeof scene.isManaged === 'function' && scene.isManaged(id)) return true;
    if (typeof scene.actorIdForResident === 'function') {
      const mapped = scene.actorIdForResident(id);
      if (mapped && (typeof scene.isManaged !== 'function' || scene.isManaged(mapped))) return true;
    }
    if (typeof scene.getController === 'function') {
      const owner = scene.getController(id);
      if (owner && owner !== 'legacy_director_schedule') return true;
    }
    if (claimWriter && typeof scene.claimMoveWriter === 'function' && Number.isSafeInteger(tick)) {
      if (!scene.claimMoveWriter(id, tick, 'legacy_director_schedule')) return true;
    }
    return false;
  }

  _runWithUnmanagedPersonas(routineDirector, scene, tick, claimWriter, fn) {
    if (!scene || !(routineDirector?._personas instanceof Map) || routineDirector._personas.size === 0) {
      return { result: fn(), skippedIds: null, scopedByMap: false };
    }
    const fullPersonas = routineDirector._personas;
    let scoped = null;
    const skippedIds = new Set();
    for (const [npcId, persona] of fullPersonas.entries()) {
      if (this._isLegacyRoutineActorBlocked(scene, npcId, tick, claimWriter)) {
        if (!scoped) {
          scoped = new Map();
          for (const [prevId, prevPersona] of fullPersonas.entries()) {
            if (prevId === npcId) break;
            scoped.set(prevId, prevPersona);
          }
        }
        skippedIds.add(String(npcId));
      } else if (scoped) {
        scoped.set(npcId, persona);
      }
    }
    if (!scoped) {
      return { result: fn(), skippedIds: null, scopedByMap: true };
    }
    try {
      routineDirector._personas = scoped;
      return { result: fn(), skippedIds, scopedByMap: true };
    } finally {
      routineDirector._personas = fullPersonas;
    }
  }

  _tickLegacyNpcLifeRoutines(dt, elapsed, context = null) {
    const tickKey = this._resolveLegacyRoutineTickKey(context);
    if (tickKey !== null && this._lastLegacyRoutineTickKey === tickKey) {
      return Array.isArray(this._cachedActiveRoutineNpcs) ? this._cachedActiveRoutineNpcs : [];
    }
    this._lastLegacyRoutineTickKey = tickKey;

    const dir = this.npcLifeRoutineDirector;
    if (!dir || typeof dir.tickNpcLifeRoutines !== 'function') {
      this._cachedActiveRoutineNpcs = [];
      return this._cachedActiveRoutineNpcs;
    }

    const scene = context?.residentScene || context?.residents?.scene ||
      context?.v19Context?.residentScene || context?.v19Context?.residents?.scene ||
      this._residentScene || this._residents?.scene || null;
    const tick = this._resolveLegacyRoutineTick(context);
    const curHour = Number(this._hourOfDay ?? 9.0);
    const day = this._resolveLegacyRoutineDay(elapsed, context);
    const { result, skippedIds, scopedByMap } = this._runWithUnmanagedPersonas(
      dir,
      scene,
      tick,
      true,
      () => dir.tickNpcLifeRoutines(dt, { hour: curHour, day }, this._weatherState, this._playerPos)
    );

    const rawList = Array.isArray(result)
      ? result
      : (Array.isArray(result?.npcStates) ? result.npcStates : []);
    const activeNpcs = [];
    for (let i = 0; i < rawList.length; i += 1) {
      const item = rawList[i];
      if (!item || typeof item !== 'object') continue;
      const itemId = item.npcId ?? item.actorId ?? item.id;
      if (skippedIds && itemId !== undefined && skippedIds.has(String(itemId))) continue;
      if (!scopedByMap && scene && itemId !== undefined &&
          this._isLegacyRoutineActorBlocked(scene, itemId, tick, true)) {
        continue;
      }
      activeNpcs.push(item);
    }

    const hazard = classifyRoutineWeatherHazard(this._weatherState);
    const needsShelter = Boolean(
      hazard && (hazard.triggersCivilianShelter === true ||
        (typeof hazard === 'string' && hazard !== 'clear' && hazard !== 'none'))
    );
    if (needsShelter && typeof this.findNearestRoofShelterVolume === 'function') {
      for (let i = 0; i < Math.min(8, activeNpcs.length); i += 1) {
        const npcSt = activeNpcs[i];
        if (!npcSt?.position) continue;
        const shelter = this.findNearestRoofShelterVolume(npcSt.position.x, npcSt.position.z, 48.0);
        if (!shelter) continue;
        if (Object.isFrozen(npcSt)) {
          activeNpcs[i] = { ...npcSt, nearestRoofShelter: shelter };
        } else {
          npcSt.nearestRoofShelter = shelter;
        }
      }
    }

    this._cachedActiveRoutineNpcs = activeNpcs;
    return activeNpcs;
  }

  /**
   * Canonical WP-01-05 single-authority world tick entry point with explicit frameId deduplication.
   * Within the same frameId, every registered subsystem executes AT MOST ONCE.
   *
   * @param {number | string} frameId
   * @param {number} [dt=0.016]
   * @param {object | number | null} [focusOrContext=null]
   * @param {number | object | null} [maybeZOrElapsed=null]
   * @param {number | null} [maybeElapsed=null]
   */
  tickSubsystemsWithFrameId(
    frameId,
    dt = 0.016,
    focusOrContext = null,
    maybeZOrElapsed = null,
    maybeElapsed = null
  ) {
    let focusX = this._focusX;
    let focusZ = this._focusZ;
    let focusY = Number(this._playerPos?.y ?? 6.0);
    let elapsed = null;
    let v19Context = null;

    if (focusOrContext && typeof focusOrContext === 'object' && !Array.isArray(focusOrContext)) {
      v19Context = focusOrContext;
      if (typeof focusOrContext.x === 'number') focusX = focusOrContext.x;
      else if (typeof focusOrContext.focusX === 'number') focusX = focusOrContext.focusX;
      if (typeof focusOrContext.z === 'number') focusZ = focusOrContext.z;
      else if (typeof focusOrContext.focusZ === 'number') focusZ = focusOrContext.focusZ;
      if (Number.isFinite(Number(focusOrContext.y))) focusY = Number(focusOrContext.y);
      if (typeof maybeZOrElapsed === 'number') elapsed = maybeZOrElapsed;
      else if (typeof focusOrContext.elapsed === 'number') elapsed = focusOrContext.elapsed;
    } else if (typeof focusOrContext === 'number') {
      focusX = focusOrContext;
      if (typeof maybeZOrElapsed === 'number') focusZ = maybeZOrElapsed;
      if (typeof maybeElapsed === 'number') elapsed = maybeElapsed;
    }

    const safeDt = clamp(Number(dt) || 0.016, 0.001, 0.25);
    const prevFocusX = this._focusX || 0;
    const prevFocusZ = this._focusZ || 0;
    const focusJumpDist = Math.hypot(focusX - prevFocusX, focusZ - prevFocusZ);

    this._elapsed =
      typeof elapsed === 'number' && Number.isFinite(elapsed) ? elapsed : this._elapsed + safeDt;
    this._focusX = focusX;
    this._focusZ = focusZ;
    this._playerPos = { x: focusX, y: focusY, z: focusZ };

    if (v19Context?.domain) {
      this._setCurrentWorldDomain(normalizeV19WorldDomain(v19Context.domain, this), 'domain_context_changed');
    }

    const isInteriorIsolated = Boolean(
      this._currentWorldDomain === V19_WORLD_DOMAINS.LEASED_PREMISES_INTERIOR &&
        this._activeLeasedPremisesInteriorId
    );
    const isSubterraneanIsolated = Boolean(
      !isInteriorIsolated &&
        (this.isInsideSubterraneanLabyrinth() ||
          this._currentWorldDomain === V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS)
    );

    const tickCtx = {
      focusX,
      focusZ,
      focusY,
      focusJumpDist,
      clockSource: v19Context,
      v19Context,
      isInteriorIsolated,
      isSubterraneanIsolated,
      forceStreaming: focusJumpDist >= 12.0,
      forceAllSystems: Boolean(v19Context?.forceAllSystems),
      sailingShipState: null,
    };

    this._activeTickContext = tickCtx;
    this._activeFrameId = frameId;
    try {
      this.scheduler.runFrame(frameId, safeDt, tickCtx);
    } finally {
      this._activeTickContext = null;
      this._activeFrameId = null;
    }

    if (this.packWorldHydrator && !isInteriorIsolated && !isSubterraneanIsolated) {
      let hydCtx = this._resolvePackHydrationContextAt(focusX, focusZ, v19Context || {});
      const camPos = v19Context?.cameraPos || this.cameraController?.camera?.position || null;
      if (!hydCtx && camPos && Number.isFinite(Number(camPos.x)) && Number.isFinite(Number(camPos.z))) {
        const camHydCtx = this._resolvePackHydrationContextAt(Number(camPos.x), Number(camPos.z), v19Context || {});
        if (camHydCtx?.isL0Masterplan) {
          hydCtx = camHydCtx;
        }
      }
      this.packWorldHydrator.tick(safeDt, { x: focusX, y: focusY, z: focusZ }, hydCtx);
    }

    return this.getStreamingStats();
  }

  update(arg0, arg1, arg2, arg3) {
    let focusX = this._focusX;
    let focusZ = this._focusZ;
    let focusY = Number(this._playerPos?.y ?? 6.0);
    let dt = 0.016;
    let elapsed = null;
    let v19Context = null;

    if (arg0 && typeof arg0 === 'object' && typeof arg0.x === 'number') {
      focusX = arg0.x;
      focusZ = arg0.z ?? 0;
      if (Number.isFinite(Number(arg0.y))) focusY = Number(arg0.y);
      v19Context = arg0;
      if (typeof arg1 === 'number') dt = arg1;
      else if (arg1 && typeof arg1 === 'object' && !Array.isArray(arg1)) v19Context = { ...arg0, ...arg1 };
      if (typeof arg2 === 'number') elapsed = arg2;
    } else if (typeof arg0 === 'number' && arg1 && typeof arg1 === 'object' && typeof arg1.x === 'number') {
      dt = arg0;
      focusX = arg1.x;
      focusZ = arg1.z ?? 0;
      if (Number.isFinite(Number(arg1.y))) focusY = Number(arg1.y);
      v19Context = arg1;
      if (typeof arg2 === 'number') elapsed = arg2;
    } else if (typeof arg0 === 'number' && typeof arg1 === 'number') {
      focusX = arg0;
      focusZ = arg1;
      if (typeof arg2 === 'number') dt = arg2;
      if (typeof arg3 === 'number') elapsed = arg3;
    } else if (typeof arg0 === 'number') {
      dt = arg0;
      if (arg1 && typeof arg1 === 'object' && !Array.isArray(arg1)) {
        v19Context = arg1;
      }
    } else if (arg0 && typeof arg0 === 'object' && !Array.isArray(arg0)) {
      v19Context = arg0;
      if (typeof arg0.dt === 'number') dt = arg0.dt;
      if (typeof arg0.elapsed === 'number') elapsed = arg0.elapsed;
    }

    const explicitFrameId =
      v19Context && v19Context.frameId !== undefined && v19Context.frameId !== null
        ? v19Context.frameId
        : ++this._autoSchedulerFrameId;

    const mergedContext = v19Context
      ? { ...v19Context, x: focusX, y: focusY, z: focusZ }
      : { x: focusX, y: focusY, z: focusZ };

    return this.tickSubsystemsWithFrameId(explicitFrameId, dt, mergedContext, elapsed);
  }

  collectTerrainRaycastMeshes() {
    const curChunks = this.chunkStreamer.loadedChunks.size;
    const curKingdomLoaded = this.kingdomDirector?.loadedInstances.size ?? 0;
    const curScenicLoaded = this.scenicArchitectureDirector?.loadedRecords.size ?? 0;
    const curHostileLoaded = this.hostileDomainDirector?.loadedSites.size ?? 0;
    const curNeutralLoaded = this.neutralEnclaveDirector?.loadedSites.size ?? 0;
    if (
      !this._raycastCacheDirty &&
      this._lastChunkCount === curChunks &&
      this._lastKingdomLoadedCount === curKingdomLoaded &&
      this._lastScenicLoadedCount === curScenicLoaded &&
      this._lastHostileLoadedCount === curHostileLoaded &&
      this._lastNeutralLoadedCount === curNeutralLoaded
    ) {
      return this._raycastMeshesCache;
    }

    const meshes = [];
    const collectVoxelFromRoot = (root, includeAllSolidMeshes = false) => {
      if (!root || typeof root.traverse !== 'function') return;
      root.traverse((obj) => {
        if (!obj?.isMesh) return;
        if (obj.userData?.entity || obj.userData?.isActorMesh || obj.userData?.patrolSquadId) return;
        if (
          includeAllSolidMeshes ||
          obj.name === 'chunk_solid' ||
          obj.name === 'voxel_solid' ||
          obj.name === 'horizon_near_skirt_solid'
        ) {
          meshes.push(obj);
        }
      });
    };

    collectVoxelFromRoot(this.chunkStreamer.rootGroup, false);
    collectVoxelFromRoot(this.complexGroup, false);
    collectVoxelFromRoot(this.wonderGroup, false);
    if (this.kingdomDirector) {
      collectVoxelFromRoot(this.kingdomDirector.rootGroup, false);
    }
    if (this.scenicArchitectureDirector) {
      collectVoxelFromRoot(this.scenicArchitectureDirector.rootGroup, true);
    }
    if (this.hostileDomainDirector) {
      collectVoxelFromRoot(this.hostileDomainDirector.rootGroup, true);
    }
    if (this.neutralEnclaveDirector) {
      collectVoxelFromRoot(this.neutralEnclaveDirector.rootGroup, true);
    }
    collectVoxelFromRoot(this.regionalFacilitiesGroup, true);
    collectVoxelFromRoot(this.labyrinthMonumentsGroup, true);
    collectVoxelFromRoot(this.griffonRoostsGroup, true);
    if (this.proceduralRoadside) {
      collectVoxelFromRoot(this.proceduralRoadside.rootGroup, false);
    }
    if (this.horizonSkirt && typeof this.horizonSkirt.getRaycastMeshes === 'function') {
      const dhMeshes = this.horizonSkirt.getRaycastMeshes();
      for (let i = 0; i < dhMeshes.length; i++) {
        if (!meshes.includes(dhMeshes[i])) meshes.push(dhMeshes[i]);
      }
    } else {
      if (this.horizonSkirt?.nearSkirtMesh && !meshes.includes(this.horizonSkirt.nearSkirtMesh)) {
        meshes.push(this.horizonSkirt.nearSkirtMesh);
      }
      if (this.horizonSkirt?.outerContinentMesh && !meshes.includes(this.horizonSkirt.outerContinentMesh)) {
        meshes.push(this.horizonSkirt.outerContinentMesh);
      }
    }

    this._raycastMeshesCache = meshes;
    this._lastChunkCount = curChunks;
    this._lastKingdomLoadedCount = curKingdomLoaded;
    this._lastScenicLoadedCount = curScenicLoaded;
    this._lastHostileLoadedCount = curHostileLoaded;
    this._lastNeutralLoadedCount = curNeutralLoaded;
    this._raycastCacheDirty = false;
    return meshes;
  }

  getStreamingStats() {
    const hzStats = this.horizonSkirt ? this.horizonSkirt.getStats() : null;
    const faunaSummary = this.faunaManager ? this.faunaManager.getEcologySummary() : null;
    return {
      focusX: this._focusX,
      focusZ: this._focusZ,
      activeRenderRadiusChunks: this.chunkStreamer.renderRadius,
      activeUnloadRadiusChunks: this.chunkStreamer.unloadRadius,
      loadedChunks: this.chunkStreamer.loadedChunks.size,
      loadedComplexes: this.loadedComplexes.size,
      loadedKingdomSettlements: this.kingdomDirector?.loadedInstances.size ?? 0,
      totalKingdomSettlements: this.kingdomDirector?.settlements.length ?? 0,
      loadedScenicLandmarks: this.scenicArchitectureDirector?.loadedRecords.size ?? 0,
      totalScenicLandmarks: this.scenicArchitectureDirector?.placements.length ?? 0,
      loadedHostileSites: this.hostileDomainDirector?.loadedSites.size ?? 0,
      totalHostileSites: this.hostileDomainDirector?.sites.length ?? 0,
      loadedNeutralEnclaves: this.neutralEnclaveDirector?.loadedEnclaves.size ?? 0,
      totalNeutralEnclaves: this.neutralEnclaveDirector?.enclaves.length ?? 0,
      loadedCreatureHabitatDens: this.neutralEnclaveDirector?.loadedDens.size ?? 0,
      totalCreatureHabitatDens: this.neutralEnclaveDirector?.creatureDens.length ?? 0,
      activeNeutralEnclaveInhabitants: this.activeNeutralInhabitantRigs.size,
      loadedRegionalFacilities: this.loadedRegionalFacilities.size,
      loadedCausalRoadProps: this.loadedCausalRoadProps.size,
      totalCausalRoadProps: this._causalRoadAndBorderProps?.length ?? 0,
      loadedOutskirtsProps: this.loadedOutskirtsProps.size,
      totalOutskirtsProps: this._outskirtsAndEnclaveProps?.length ?? 0,
      loadedLabyrinthMonuments: this.loadedLabyrinthMonuments.size,
      totalLabyrinthMonuments: this._groundedLabyrinthEntrances?.length ?? 0,
      loadedGriffonRoosts: this.loadedGriffonRoosts.size,
      totalGriffonRoosts: this._groundedGriffonRoosts?.length ?? 0,
      activeLiveCaravanConvoys: this.liveCaravanDirector?.convoys.length ?? 0,
      hostileAtmosphereWeight: this._hostileAtmosphereState?.weight ?? 0,
      hostileDominantFactionId: this._hostileAtmosphereState?.dominantFactionId ?? null,
      loadedWonders: this.loadedWonders.size,
      loadedRoadsidePois: this.proceduralRoadside?.loadedPois.size ?? 0,
      totalRoadsidePois: this.proceduralRoadside?.pois.length ?? 0,
      horizonAnchorX: hzStats?.anchorX ?? 0,
      horizonAnchorZ: hzStats?.anchorZ ?? 0,
      horizonReanchorCount: hzStats?.reanchorCount ?? 0,
      horizonLastReanchorMs: hzStats?.lastReanchorMs ?? 0,
      horizonTrees: hzStats?.totalTrees ?? 0,
      horizonExtentM: hzStats?.extentMeters ?? 0,
      distantHorizons: this.getDistantHorizonsStats(),
      seasonVisuals: this.horizonSkirt?.getSeasonAndWeatherState?.() || this._seasonVisualState,
      activePatrolSquads: this.activePatrolRigs.size,
      activeRoadPatrolSkirmishes: (this._worldPop || this._continentPopulation)?.patrolSolver?.activeRoadSkirmishes?.size ?? 0,
      hourOfDay: this._hourOfDay,
      weatherState: this._weatherState,
      v18WeatherId: this._activeWeatherShaderState?.v18WeatherId || resolveV18WeatherProfileId(this._weatherState),
      weatherShaderUniforms: this.getActiveWeatherShaderState(),
      insideSubterraneanLabyrinth: this.isInsideSubterraneanLabyrinth(),
      activeLabyrinthFloor: this._activeSubterraneanState?.floorIndex ?? 0,
      activeLabyrinthStratumId: this._activeSubterraneanState?.stratumId ?? null,
      labyrinthSurfaceEntrancesCount: this._labyrinthSurfaceEntrances?.length ?? 12,
      worldClusterCulling: this.getWorldClusterCullingStats(),
      totalFaunaPopulation: faunaSummary?.totalPopulation ?? 0,
      materializedFaunaRigs: faunaSummary?.materializedRigs ?? 0,
      packWorldHydrator: this.packWorldHydrator ? this.packWorldHydrator.getStats() : null,
      totalLocations: this._masterLocations.length,
    };
  }

  /* ==========================================================================
   * 4. Unified Character / Correlated Multi-Stature / Monster 3D Builder & Animator
   * ======================================================================== */

  buildActor3D(archetypeOrCreatureId = 'fighter', options = {}) {
    const rawId =
      typeof archetypeOrCreatureId === 'string'
        ? archetypeOrCreatureId.trim().toLowerCase()
        : String(
            archetypeOrCreatureId?.creatureId ||
              archetypeOrCreatureId?.variantId ||
              archetypeOrCreatureId?.archetype ||
              archetypeOrCreatureId?.classId ||
              archetypeOrCreatureId?.role ||
              'fighter'
          )
            .trim()
            .toLowerCase();

    const cfg =
      archetypeOrCreatureId && typeof archetypeOrCreatureId === 'object'
        ? { ...archetypeOrCreatureId, ...(options || {}) }
        : options || {};

    if (!cfg.forceCreatureSculpt && (cfg.appearanceSpec || HOSTILE_HUMANOID_CATALOG[rawId])) {
      const safeCfg =
        cfg.appearanceSpec && !Object.isExtensible(cfg.appearanceSpec)
          ? { ...cfg, appearanceSpec: { ...cfg.appearanceSpec } }
          : cfg;
      const correlatedGroup = safeCfg.appearanceSpec
        ? instantiateCorrelatedActor3D(safeCfg, this.heroicSculptor)
        : this.heroicSculptor.buildCharacter(rawId, {
            ...cfg,
            archetype: rawId,
          });
      const st = cfg.stature || cfg.appearanceSpec?.stature || cfg.voxelMorph;
      if (
        st &&
        typeof st.heightScale === 'number' &&
        Math.abs(correlatedGroup.scale.y - 1) < 1e-4 &&
        Math.abs(st.heightScale - 1) > 1e-3
      ) {
        correlatedGroup.scale.set(
          Number(st.widthScale || 1),
          Number(st.heightScale || 1),
          Number(st.chestDepthScale || st.widthScale || 1)
        );
      }
      correlatedGroup.userData.actorKind = 'heroic_miniature';
      correlatedGroup.userData.archetype = rawId;
      correlatedGroup.userData.isActorMesh = true;
      correlatedGroup.traverse((child) => {
        if (child.isMesh) child.userData.isActorMesh = true;
      });
      return correlatedGroup;
    }

    const hasExplicitMorph = Boolean(cfg.voxelMorph && typeof cfg.voxelMorph === 'object');
    const useHeroicMiniature =
      !cfg.forceCreatureSculpt &&
      (hasExplicitMorph ||
        Boolean(cfg.forceHumanoid) ||
        Boolean(cfg.raceId) ||
        this.heroicSculptor.supportsArchetype(rawId));

    if (useHeroicMiniature) {
      const heroicGroup = this.heroicSculptor.buildCharacter(rawId, cfg);
      const st = cfg.stature || cfg.voxelMorph;
      if (
        st &&
        typeof st.heightScale === 'number' &&
        Math.abs(heroicGroup.scale.y - 1) < 1e-4 &&
        Math.abs(st.heightScale - 1) > 1e-3
      ) {
        heroicGroup.scale.set(
          Number(st.widthScale || 1),
          Number(st.heightScale || 1),
          Number(st.chestDepthScale || st.widthScale || 1)
        );
      }
      heroicGroup.userData.actorKind = 'heroic_miniature';
      heroicGroup.userData.archetype = rawId;
      heroicGroup.userData.isActorMesh = true;
      heroicGroup.traverse((child) => {
        if (child.isMesh) child.userData.isActorMesh = true;
      });
      return heroicGroup;
    }

    const isExactCatalogMonster = EXACT_CREATURE_IDS.has(rawId);
    const aliasedCreatureDef = CreatureSculptFactory.getSculptDefinition(rawId);

    if (isExactCatalogMonster || aliasedCreatureDef) {
      const targetId = isExactCatalogMonster ? rawId : aliasedCreatureDef.id;
      const mats = cfg.materials || this.sharedMaterials;
      const seed = typeof cfg.variantSeed === 'number' ? cfg.variantSeed : hashSeedInt(cfg.seed || targetId);
      const creatureGroup = CreatureSculptFactory.buildCreature(targetId, mats, seed);
      creatureGroup.userData.actorKind = 'creature_sculpt';
      creatureGroup.userData.creatureId = targetId;
      creatureGroup.userData.isActorMesh = true;
      creatureGroup.traverse((child) => {
        if (child.isMesh) child.userData.isActorMesh = true;
      });
      return creatureGroup;
    }

    const charGroup = this.sculptor.buildCharacter(rawId, cfg);
    charGroup.userData.actorKind = charGroup.userData.isHeroicMiniature ? 'heroic_miniature' : 'humanoid_character';
    charGroup.userData.archetype = rawId;
    charGroup.userData.isActorMesh = true;

    if (hasExplicitMorph && !charGroup.userData.hasNativeHeroicMorph) {
      applyRacial3DVoxelMorph(
        charGroup,
        cfg.voxelMorph,
        MicroVoxelVolume,
        buildVoxelMeshGroup,
        cfg.materials || this.sharedMaterials
      );
    }

    charGroup.traverse((child) => {
      if (child.isMesh) child.userData.isActorMesh = true;
    });

    return charGroup;
  }

  animateActor3D(archetypeOrCreatureId, group, state = 'idle', elapsed = 0, dt = 0.016) {
    if (archetypeOrCreatureId && typeof archetypeOrCreatureId === 'object' && archetypeOrCreatureId.isObject3D) {
      const actualGroup = archetypeOrCreatureId;
      const actualState = typeof group === 'string' ? group : 'idle';
      const actualElapsed = typeof state === 'number' ? state : this._elapsed;
      const actualDt = typeof elapsed === 'number' ? elapsed : 0.016;
      const inferredId = actualGroup.userData?.creatureId || actualGroup.userData?.archetype || 'fighter';
      return this.animateActor3D(inferredId, actualGroup, actualState, actualElapsed, actualDt);
    }

    if (!group || group.userData?.kinematicActionActive) return;

    if (group.userData?.isHeroicMiniature || group.userData?.actorKind === 'heroic_miniature') {
      this.heroicSculptor.animate(group, state, elapsed, dt);
      return;
    }

    const creatureId =
      group.userData?.actorKind === 'creature_sculpt'
        ? group.userData.creatureId || archetypeOrCreatureId
        : EXACT_CREATURE_IDS.has(String(archetypeOrCreatureId || '').toLowerCase())
          ? String(archetypeOrCreatureId).toLowerCase()
          : null;

    if (creatureId || CreatureSculptFactory.getSculptDefinition(group.userData?.creatureId)) {
      CreatureSculptFactory.animateCreature(creatureId || group.userData.creatureId, group, state, elapsed, dt);
      return;
    }

    this.sculptor.animate(group, state, elapsed, dt);
  }

  /* ==========================================================================
   * 5. Live 3D Faction Road Patrols (<= 112m Materialization & Formation Sync)
   * ======================================================================== */

  _getOrBuildPatrolRigRecord(squad) {
    let rec = this._patrolRigPool.get(squad.id);
    if (rec) return rec;

    const profile = PATROL_RIG_PROFILES[squad.archetype] || PATROL_RIG_PROFILES.merchant_heavy_caravan;
    const squadGroup = new THREE.Group();
    squadGroup.name = `PatrolSquad_${squad.id}`;
    squadGroup.userData.patrolSquadId = squad.id;
    squadGroup.userData.factionId = squad.factionId;

    const leaderGroup = this.buildActor3D(profile.leader.id, {
      ...profile.leader.options,
      seed: `${squad.id}_leader`,
    });
    leaderGroup.name = `${squad.id}_leader`;
    squadGroup.add(leaderGroup);

    const escortEntries = [];
    const maxEscorts = Math.min(2, Math.max(1, (squad.unitCount || 3) - 1), profile.escorts.length);
    for (let i = 0; i < maxEscorts; i++) {
      const escSpec = profile.escorts[i];
      const escGroup = this.buildActor3D(escSpec.id, {
        ...escSpec.options,
        seed: `${squad.id}_escort_${i}`,
      });
      escGroup.name = `${squad.id}_escort_${i}`;
      squadGroup.add(escGroup);
      escortEntries.push({
        actorId: escSpec.id,
        group: escGroup,
        lateralOffset: i === 0 ? -1.2 : 1.2,
        backOffset: -1.75 - i * 0.35,
      });
    }

    squadGroup.traverse((node) => {
      if (node.isMesh) {
        node.userData.patrolSquadId = squad.id;
        node.userData.isActorMesh = true;
      }
    });

    rec = {
      squadId: squad.id,
      factionId: squad.factionId,
      squad,
      rootGroup: squadGroup,
      leaderActorId: profile.leader.id,
      leaderGroup,
      escorts: escortEntries,
    };
    this._patrolRigPool.set(squad.id, rec);
    return rec;
  }

  _sanitizePatrolRoutesAroundSunbendHomestead() {
    const squads = this.factionSimulator?.patrolSquads;
    if (!Array.isArray(squads)) return;
    const g = SUNBEND_HOMESTEAD_CARAVAN_GUARD;
    const padMinX = g.minX - 1.3;
    const padMaxX = g.maxX + 1.3;
    const padMinZ = g.minZ - 0.8;
    const padMaxZ = g.maxZ + 1.3;

    for (let s = 0; s < squads.length; s++) {
      const squad = squads[s];
      if (!squad || squad._sunbendRouteSanitized || !Array.isArray(squad.waypoints) || squad.waypoints.length < 2) {
        continue;
      }

      const adjusted = squad.waypoints.map((wp) => {
        if (!wp || typeof wp !== 'object') return wp;
        if (wp.x >= padMinX && wp.x <= padMaxX && wp.z >= padMinZ && wp.z <= padMaxZ) {
          return { ...wp, z: Math.max(wp.z, g.southRoadZ) };
        }
        return wp;
      });

      const rebuilt = [adjusted[0]];
      for (let i = 0; i < adjusted.length - 1; i++) {
        const a = rebuilt[rebuilt.length - 1];
        const b = adjusted[i + 1];
        if (
          a &&
          b &&
          segmentIntersectsAabb2D(a.x, a.z, b.x, b.z, padMinX, padMaxX, padMinZ, padMaxZ)
        ) {
          const goingEast = b.x >= a.x;
          const wp1 = { x: goingEast ? g.westEntryX : g.eastEntryX, z: g.southRoadZ };
          const wp2 = { x: goingEast ? g.eastEntryX : g.westEntryX, z: g.southRoadZ };
          if (Math.hypot(wp1.x - a.x, wp1.z - a.z) > 0.6) rebuilt.push(wp1);
          if (Math.hypot(wp2.x - b.x, wp2.z - b.z) > 0.6) rebuilt.push(wp2);
        }
        rebuilt.push(b);
      }

      squad.waypoints = rebuilt;
      squad.waypointIndex = clamp(Number(squad.waypointIndex) || 0, 0, rebuilt.length - 1);
      squad._sunbendRouteSanitized = true;
    }
  }

  _enforceSunbendHomesteadSouthernDetour(squad) {
    if (!squad || typeof squad.x !== 'number' || typeof squad.z !== 'number') return;
    const g = SUNBEND_HOMESTEAD_CARAVAN_GUARD;
    const outerMinX = g.minX - g.blendMarginM;
    const outerMaxX = g.maxX + g.blendMarginM;
    const prevX = typeof squad._prevSafeX === 'number' ? squad._prevSafeX : squad.x;
    const prevZ = typeof squad._prevSafeZ === 'number' ? squad._prevSafeZ : squad.z;

    if (
      squad.x >= outerMinX &&
      squad.x <= outerMaxX &&
      squad.z >= g.minZ - 1.2 &&
      squad.z < g.southRoadZ
    ) {
      let alphaX = 1.0;
      if (squad.x < g.minX) {
        alphaX = smoothstep01((squad.x - outerMinX) / Math.max(0.1, g.blendMarginM));
      } else if (squad.x > g.maxX) {
        alphaX = smoothstep01((outerMaxX - squad.x) / Math.max(0.1, g.blendMarginM));
      }
      let nextZ = squad.z + (g.southRoadZ - squad.z) * alphaX;
      if (squad.x >= g.minX && squad.x <= g.maxX && nextZ >= g.minZ && nextZ <= g.maxZ) {
        nextZ = g.southRoadZ;
      }
      if (Math.abs(nextZ - squad.z) > 1e-4) {
        squad.z = nextZ;
        squad.y = this.getWalkableY(squad.x, squad.z, squad.y ?? null);
        const mdx = squad.x - prevX;
        const mdz = squad.z - prevZ;
        if (mdx * mdx + mdz * mdz > 1e-4) {
          squad.yaw = Math.atan2(mdx, mdz);
        }
      }
    }

    squad._prevSafeX = squad.x;
    squad._prevSafeZ = squad.z;
  }

  _syncPatrolRigsNearFocus(focusX, focusZ, dt, elapsed) {
    const loadSq = this.patrolLoadRadius * this.patrolLoadRadius;
    const unloadSq = this.patrolUnloadRadius * this.patrolUnloadRadius;
    const g = SUNBEND_HOMESTEAD_CARAVAN_GUARD;

    for (const squad of this.factionSimulator.patrolSquads) {
      this._enforceSunbendHomesteadSouthernDetour(squad);
      const dx = squad.x - focusX;
      const dz = squad.z - focusZ;
      const dSq = dx * dx + dz * dz;
      const isCurrentlyActive = this.activePatrolRigs.has(squad.id);

      if (!squad.active || (isCurrentlyActive ? dSq > unloadSq : dSq > loadSq)) {
        if (isCurrentlyActive) {
          const rec = this.activePatrolRigs.get(squad.id);
          this.patrolGroup.remove(rec.rootGroup);
          this.activePatrolRigs.delete(squad.id);
        }
        continue;
      }

      const rec = this._getOrBuildPatrolRigRecord(squad);
      if (!isCurrentlyActive) {
        this.patrolGroup.add(rec.rootGroup);
        this.activePatrolRigs.set(squad.id, rec);
      }

      const leaderY = Number.isFinite(squad.y) ? squad.y : this.getWalkableY(squad.x, squad.z);
      rec.leaderGroup.position.set(squad.x, leaderY, squad.z);
      rec.leaderGroup.rotation.y = squad.yaw || 0;

      const animState =
        squad.state === 'skirmishing'
          ? 'attack'
          : squad.state === 'ambushed'
            ? 'dead'
            : squad.state === 'patrolling'
              ? 'walk'
              : 'idle';

      this.animateActor3D(rec.leaderActorId, rec.leaderGroup, animState, elapsed, dt);

      const sinY = Math.sin(squad.yaw || 0);
      const cosY = Math.cos(squad.yaw || 0);
      for (let i = 0; i < rec.escorts.length; i++) {
        const esc = rec.escorts[i];
        const ex = squad.x + sinY * esc.backOffset + cosY * esc.lateralOffset;
        let ez = squad.z + cosY * esc.backOffset - sinY * esc.lateralOffset;
        if (ex >= g.minX && ex <= g.maxX && ez >= g.minZ && ez <= g.maxZ) {
          ez = Math.max(ez, g.maxZ + 0.9);
        }
        const ey = this.getWalkableY(ex, ez, leaderY);
        esc.group.position.set(ex, ey, ez);
        esc.group.rotation.y = squad.yaw || 0;
        this.animateActor3D(esc.actorId, esc.group, animState, elapsed + (i + 1) * 0.37, dt);
      }
    }
  }

  getNearbyPatrols(wx = this._focusX, wz = this._focusZ, radius = this.patrolLoadRadius) {
    return this.factionSimulator.getNearbyPatrols(wx, wz, radius);
  }

  getActivePatrolRigs() {
    return Array.from(this.activePatrolRigs.values());
  }

  interactWithPatrol(squadId, actionType, playerContext = {}) {
    const res = this.factionSimulator.interactWithPatrol(squadId, actionType, playerContext);
    this._syncPatrolRigsNearFocus(this._focusX, this._focusZ, 0.016, this._elapsed);
    return res;
  }

  _ensureNeutralEnclaveInhabitantsPopulated() {
    if (this._neutralInhabitantsPopulated || !this.neutralEnclaveDirector) {
      return this.neutralEnclavePopulation;
    }
    const genFn = CorrelatedNpcModule?.generateNeutralEnclaveInhabitants;
    if (typeof genFn !== 'function') {
      return null;
    }
    try {
      const enclaves = this.neutralEnclaveDirector.enclaves || [];
      if (enclaves.length === 0) return null;
      this.neutralEnclavePopulation = genFn(enclaves, this._boundGetWalkableY, {
        seed: `${this.seed}::v16_neutral_enclave_inhabitants`,
        macroGraph: this.macroGraph,
      });
      this._neutralInhabitantsPopulated = Boolean(
        this.neutralEnclavePopulation && Array.isArray(this.neutralEnclavePopulation.allActors)
      );
    } catch (_genErr) {
      // Safe fallback while peer population generator module finalizes optional fields
    }
    return this.neutralEnclavePopulation;
  }

  _getOrBuildNeutralInhabitantRig(actorSpec) {
    let rec = this._neutralInhabitantRigPool.get(actorSpec.id);
    if (rec) return rec;

    const isCamel = Boolean(
      actorSpec.isPackCamel ||
        actorSpec.isBactrianPackCamel ||
        actorSpec.mountArchetype === 'bactrian_pack_camel' ||
        actorSpec.archetype === 'bactrian_pack_camel'
    );

    const group = isCamel
      ? buildMount3DRig('bactrian_pack_camel', {
          seed: actorSpec.id,
          isPackCompanion: true,
        })
      : this.buildActor3D(actorSpec.archetype || actorSpec.classId || 'ranger', actorSpec);

    group.name = `NeutralEnclaveActor_${actorSpec.id}`;
    group.userData.neutralEnclaveActorId = actorSpec.id;
    group.userData.enclaveId = actorSpec.enclaveId || null;
    group.userData.factionId = actorSpec.enclaveFactionId || actorSpec.factionId || null;
    group.userData.isActorMesh = true;
    group.traverse?.((node) => {
      if (node?.isMesh) {
        node.userData.isActorMesh = true;
        node.userData.neutralEnclaveActorId = actorSpec.id;
      }
    });

    rec = {
      id: actorSpec.id,
      isCamel,
      spec: actorSpec,
      group,
      wpIndex: 0,
      x: Number(actorSpec.position?.x ?? actorSpec.worldPos?.x ?? 0),
      y: Number(actorSpec.position?.y ?? actorSpec.worldPos?.y ?? 6.0),
      z: Number(actorSpec.position?.z ?? actorSpec.worldPos?.z ?? 0),
      yaw: Number(actorSpec.yaw ?? 0),
    };
    this._neutralInhabitantRigPool.set(actorSpec.id, rec);
    return rec;
  }

  _syncNeutralEnclaveInhabitantRigsNearFocus(focusX, focusZ, dt = 0.016, elapsed = 0) {
    if (!this._neutralInhabitantsPopulated) {
      this._ensureNeutralEnclaveInhabitantsPopulated();
    }
    const allActors = this.neutralEnclavePopulation?.allActors;
    if (!Array.isArray(allActors) || allActors.length === 0) return 0;

    const loadSq = this.neutralInhabitantLoadRadius * this.neutralInhabitantLoadRadius;
    const unloadSq = this.neutralInhabitantUnloadRadius * this.neutralInhabitantUnloadRadius;

    for (let i = 0; i < allActors.length; i++) {
      const actor = allActors[i];
      if (!actor?.id) continue;
      const ax = Number(actor.position?.x ?? actor.worldPos?.x ?? 0);
      const az = Number(actor.position?.z ?? actor.worldPos?.z ?? 0);
      const dx = ax - focusX;
      const dz = az - focusZ;
      const dSq = dx * dx + dz * dz;
      const isActive = this.activeNeutralInhabitantRigs.has(actor.id);

      if (isActive ? dSq > unloadSq : dSq > loadSq) {
        if (isActive) {
          const activeRec = this.activeNeutralInhabitantRigs.get(actor.id);
          this.neutralInhabitantsGroup.remove(activeRec.group);
          this.activeNeutralInhabitantRigs.delete(actor.id);
        }
        continue;
      }

      const rec = this._getOrBuildNeutralInhabitantRig(actor);
      if (!isActive) {
        this.neutralInhabitantsGroup.add(rec.group);
        this.activeNeutralInhabitantRigs.set(actor.id, rec);
      }

      // Gentle courtyard & boardwalk patrol stroll along patrolWaypoints
      const wps = actor.patrolWaypoints;
      let isMoving = false;
      if (Array.isArray(wps) && wps.length >= 2) {
        const targetWp = wps[rec.wpIndex % wps.length];
        const tdx = targetWp.x - rec.x;
        const tdz = targetWp.z - rec.z;
        const dist = Math.hypot(tdx, tdz);
        if (dist <= 0.45) {
          rec.wpIndex = (rec.wpIndex + 1) % wps.length;
        } else {
          const speed = Number(actor.patrolSpeed || 1.15);
          const step = Math.min(dist, speed * dt);
          rec.x += (tdx / dist) * step;
          rec.z += (tdz / dist) * step;
          rec.yaw = Math.atan2(tdx, tdz);
          isMoving = step > 1e-4;
        }
      }

      rec.y = this.getWalkableY(rec.x, rec.z, rec.y);
      rec.group.position.set(rec.x, rec.y, rec.z);
      rec.group.rotation.y = rec.yaw;

      if (rec.isCamel) {
        animateMount3DRig(rec.group, isMoving ? 'trot' : 'idle', elapsed + (i % 7) * 0.41, dt);
      } else {
        this.animateActor3D(
          actor.archetype || actor.classId || 'ranger',
          rec.group,
          isMoving ? 'walk' : 'idle',
          elapsed + (i % 9) * 0.33,
          dt
        );
      }
    }

    return this.activeNeutralInhabitantRigs.size;
  }

  /* ==========================================================================
   * Cleanup & Resource Disposal
   * ======================================================================== */

  _captureOwnedSceneChildren() {
    if (!this.scene || !Array.isArray(this.scene.children)) return;
    for (let i = 0; i < this.scene.children.length; i++) {
      const child = this.scene.children[i];
      if (child && !this._preExistingSceneChildren?.has(child)) {
        this._ownedSceneRoots?.add(child);
      }
    }
  }

  dispose() {
    const protectedSharedMats = new Set();
    if (this.sharedMaterials?.pbrMaterial) protectedSharedMats.add(this.sharedMaterials.pbrMaterial);
    if (this.sharedMaterials?.emissiveMaterial) protectedSharedMats.add(this.sharedMaterials.emissiveMaterial);

    // 1. Stop simulation scheduler & release spatial height cache and SpatialWorld first
    this.scheduler?.dispose?.();
    this.spatialHeightCache?.dispose?.();
    if (!this._externalSpatialEvidence) {
      this.spatialEvidence?.dispose?.();
    }
    this.spatialEvidence = null;
    this._residents = null;
    this._residentScene = null;
    this._activePaths = null;
    this.spatialWorld?.dispose?.();
    this._clearDirectorGroundingFastCache?.();
    this._activeGroundingContext = null;

    // 2. Restore baseNavGrid hooks so closures do not retain disposed UnifiedOpenWorldDirector
    if (this.baseNavGrid) {
      if (this._origNavGetWalkableY) this.baseNavGrid.getWalkableY = this._origNavGetWalkableY;
      if (this._origNavGetWalkableHeight) this.baseNavGrid.getWalkableHeight = this._origNavGetWalkableHeight;
      if (this._origNavSampleHeight) this.baseNavGrid.sampleHeight = this._origNavSampleHeight;
      if (this._origNavIsWalkable) this.baseNavGrid.isWalkable = this._origNavIsWalkable;
    }

    // 3. Unload & dispose streamed world layers
    for (const id of Array.from(this.loadedComplexes.keys())) {
      this._unloadComplexNow(id);
    }
    this._pendingWonders.clear();
    for (const id of Array.from(this.loadedWonders.keys())) {
      this._unloadWonderNow(id);
    }
    this.wonderWorld.dispose();
    for (const rec of this.loadedRegionalFacilities.values()) {
      this.regionalFacilitiesGroup.remove(rec.mesh);
      disposeObject3DSubtreeComplete(rec.mesh, protectedSharedMats);
    }
    this.loadedRegionalFacilities.clear();

    for (const rec of this.loadedCausalRoadProps.values()) {
      this.causalRoadPropsGroup.remove(rec.mesh);
      disposeObject3DSubtreeComplete(rec.mesh, protectedSharedMats);
    }
    this.loadedCausalRoadProps.clear();

    for (const rec of this.loadedOutskirtsProps.values()) {
      this.outskirtsAndEnclavePropsGroup.remove(rec.mesh);
      disposeObject3DSubtreeComplete(rec.mesh, protectedSharedMats);
    }
    this.loadedOutskirtsProps.clear();

    for (const rec of this._neutralInhabitantRigPool.values()) {
      this.neutralInhabitantsGroup.remove(rec.group);
      disposeObject3DSubtreeComplete(rec.group, protectedSharedMats);
    }
    this.activeNeutralInhabitantRigs.clear();
    this._neutralInhabitantRigPool.clear();

    for (const rec of this.loadedLabyrinthMonuments.values()) {
      this.labyrinthMonumentsGroup.remove(rec.mesh);
      disposeObject3DSubtreeComplete(rec.mesh, protectedSharedMats);
    }
    this.loadedLabyrinthMonuments.clear();
    this._externalLabyrinthMeshes.clear();

    for (const rec of this.loadedGriffonRoosts.values()) {
      this.griffonRoostsGroup.remove(rec.mesh);
      disposeObject3DSubtreeComplete(rec.mesh, protectedSharedMats);
    }
    this.loadedGriffonRoosts.clear();

    for (const rec of this._patrolRigPool.values()) {
      this.patrolGroup.remove(rec.rootGroup);
      disposeObject3DSubtreeComplete(rec.rootGroup, protectedSharedMats);
    }
    this.activePatrolRigs.clear();
    this._patrolRigPool.clear();

    if (this.hostileDomainDirector && typeof this.hostileDomainDirector.dispose === 'function') {
      this.hostileDomainDirector.dispose();
    }
    if (this.neutralEnclaveDirector && typeof this.neutralEnclaveDirector.dispose === 'function') {
      this.neutralEnclaveDirector.dispose();
    }
    if (this.scenicArchitectureDirector && typeof this.scenicArchitectureDirector.dispose === 'function') {
      this.scenicArchitectureDirector.dispose();
    }
    if (this.liveCaravanDirector && typeof this.liveCaravanDirector.dispose === 'function') {
      this.liveCaravanDirector.dispose();
    }
    if (this.packWorldHydrator && typeof this.packWorldHydrator.dispose === 'function') {
      this.packWorldHydrator.dispose();
    }
    this._hydratedInteractivePropsByZone?.clear?.();
    this.interiorInteractionSystem = null;
    if (this.kingdomDirector && typeof this.kingdomDirector.dispose === 'function') {
      this.kingdomDirector.dispose();
    }
    if (this.faunaManager && typeof this.faunaManager.dispose === 'function') {
      this.faunaManager.dispose();
    }
    if (this.proceduralRoadside && typeof this.proceduralRoadside.dispose === 'function') {
      this.proceduralRoadside.dispose();
    }
    if (this.horizonSkirt && typeof this.horizonSkirt.dispose === 'function') {
      this.horizonSkirt.dispose();
    }
    this._registeredWorldClusterSpecs?.clear?.();
    if (typeof this.worldClusterCuller?.clear === 'function') {
      this.worldClusterCuller.clear();
    }

    if (GLOBAL_VOXEL_LIGHTING_UNIFORMS?.uHostileSurfaceGloom) {
      GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHostileSurfaceGloom.value = 0.0;
    }

    const directLayerGroups = [
      this.complexGroup,
      this.wonderGroup,
      this.patrolGroup,
      this.regionalFacilitiesGroup,
      this.causalRoadPropsGroup,
      this.outskirtsAndEnclavePropsGroup,
      this.neutralInhabitantsGroup,
      this.labyrinthMonumentsGroup,
      this.griffonRoostsGroup,
    ];
    for (let i = 0; i < directLayerGroups.length; i++) {
      disposeObject3DSubtreeComplete(directLayerGroups[i], protectedSharedMats);
    }

    this._clearSubterraneanEcologyOverlay();
    if (this.labyrinthInstanceController) {
      this.labyrinthInstanceController._unmountActiveFloorMesh?.();
      this.labyrinthInstanceController.dispose?.();
      disposeObject3DSubtreeComplete(this.labyrinthInstanceController.worldGateRoot, protectedSharedMats);
      disposeObject3DSubtreeComplete(this.labyrinthInstanceController.instanceSceneRoot, protectedSharedMats);
    }
    this._activeSubterraneanState = null;
    this.invalidateSpatialEvidence('domain_subterranean_exit');

    if (this._ownsInternalSeasonDirector && this.seasonDirector) {
      this.seasonDirector.dispose?.();
      this._ownsInternalSeasonDirector = false;
    }

    if (this._monsoonCliffWaterfallGroup) {
      disposeObject3DSubtreeComplete(this._monsoonCliffWaterfallGroup, protectedSharedMats);
      this._monsoonCliffWaterfallGroup = null;
    }
    this._restoreClearedWaterfallViewTrees?.();
    this.restoreTemporarilyClearedShowcaseOccluders?.();

    this._clearDirectorShowcaseStagingGroup();
    this._disposeV19UnifiedSubDirectors(protectedSharedMats);

    if (this.chunkStreamer && typeof this.chunkStreamer.dispose === 'function') {
      this.chunkStreamer.dispose();
    }

    // 4. Sweep any remaining Director-owned scene roots (guarantees 0 residual scene nodes)
    if (this._ownedSceneRoots) {
      for (const root of Array.from(this._ownedSceneRoots)) {
        if (root && root.parent) {
          disposeObject3DSubtreeComplete(root, protectedSharedMats);
        }
      }
      this._ownedSceneRoots.clear();
    }

    if (this.scene && Array.isArray(this.scene.children)) {
      const residualKnownNames = new Set([
        'pet_companions_director_root',
        'mining_and_geology_root',
        'metallurgy_smelting_root',
        'alchemy_and_dye_distillery_root',
        'TabletopDiningPlatingDirector3DRoot',
        'v19_bardic_performance_root',
        'V19SmallCrittersEcologyRoot3D',
        'V19SparseSubterraneanFactionsOverlay3D',
        'V19WorldDirectorShowcaseStagingGroup',
      ]);
      for (let i = this.scene.children.length - 1; i >= 0; i--) {
        const ch = this.scene.children[i];
        if (
          ch &&
          !this._preExistingSceneChildren?.has(ch) &&
          residualKnownNames.has(ch.name)
        ) {
          disposeObject3DSubtreeComplete(ch, protectedSharedMats);
        }
      }
    }

    // 5. Release Director-created shared PBR & emissive materials last
    if (this._ownsPbrMaterial && this.sharedMaterials?.pbrMaterial) {
      this.sharedMaterials.pbrMaterial.dispose?.();
    }
    if (this._ownsEmissiveMaterial && this.sharedMaterials?.emissiveMaterial) {
      this.sharedMaterials.emissiveMaterial.dispose?.();
    }
  }

  /* ==========================================================================
   * V19 R6-01 FIVE-DOMAIN OPEN-WORLD CONVERGENCE & <0.1ms DIEGETIC INTERACTION
   * ======================================================================== */

  _initV19UnifiedFiveDomainsAndSubDirectors(options = {}) {
    this._currentWorldDomain = V19_WORLD_DOMAINS.SURFACE_CONTINENT;
    this._activeLeasedPremisesInteriorId = null;
    this._savedPreInteriorState = null;
    this._v19SubterraneanOverlayGroup = new THREE.Group();
    this._v19SubterraneanOverlayGroup.name = 'V19SparseSubterraneanFactionsOverlay3D';
    if (this.scene && typeof this.scene.add === 'function') {
      this.scene.add(this._v19SubterraneanOverlayGroup);
    }
    this._v19GuideGlowBeetles = [];
    this._v19RoofShelterVolumes = [];
    this._v19DiegeticSpatialIndex = new V19DiegeticSpatialHashGrid(32.0);
    this._v19LastGeologicalHour = this._hourOfDay || 9.0;

    // 1) Maritime Seafaring & 8 Offshore Islands Director (deferred 3D ship/harbor/island meshing on fastBoot!)
    this._maritime3DMaterialized = Boolean(options.maritimeDirector) || !this.fastBoot;
    this.maritimeDirector =
      options.maritimeDirector ||
      new MaritimeSeafaringDirector3D({
        scene: this.scene,
        macroGraph: this.macroGraph,
        seed: `${this.seed}::v19_maritime`,
        eagerMaterialize: !this.fastBoot,
      });
    this.maritimeSeafaringDirector = this.maritimeDirector;
    this._installLazyMaritimeMaterializeHooks();

    // 2) Sparse Subterranean 4-Faction World Director (coverage <= 0.28x surface)
    this.subterraneanWorldDirector =
      options.subterraneanWorldDirector ||
      new SubterraneanWorldAndFactionsDirector3D({
        seed: `${this.seed}::v19_subterranean`,
      });
    this.subterraneanFactionsDirector = this.subterraneanWorldDirector;

    // 3) On-Site Leasable Premises & 0.5m Interior Furnishing/Shopkeeping Director (8 premises incl. F2 dark-river shop)
    this.leasablePremisesDirector =
      options.leasablePremisesDirector ||
      new LeasablePremisesAndShopkeepingManager3D({
        scene: this.scene,
      });
    this.leasablePremisesManager = this.leasablePremisesDirector;

    // 4) Pet Companions & 12-Shichen NPC Daily Life Routine / Hidden Affinity Directors
    this.petCompanionManager =
      options.petCompanionManager ||
      new PetCompanionDirector3D({
        getTerrainHeight: this._boundGetWalkableY,
        getWaterSurfaceHeight: (wx, wz) => {
          const sample = sampleMultiLayerWaterSurfaceAt(wx, wz, this._elapsed || 0);
          return sample && sample.depthM > 0.15 ? SEA_LEVEL_Y + (sample.surfaceY || 0) : null;
        },
      });
    this.petCompanionDirector = this.petCompanionManager;
    if (this.scene && this.petCompanionManager.sceneRoot && !this.petCompanionManager.sceneRoot.parent) {
      this.scene.add(this.petCompanionManager.sceneRoot);
    }
    // Seed a starter adopted hound companion & nearby wild tabby/fox encounter
    this._starterAdoptedPet = this.petCompanionManager.adoptCompanionDirect('pastoral_hound', {
      nicknameZh: '麦穗',
      spawnPos: { x: (this._focusX || 0) + 1.8, y: this.getWalkableY((this._focusX || 0) + 1.8, (this._focusZ || 0) + 1.5), z: (this._focusZ || 0) + 1.5 },
    });
    this.petCompanionManager.spawnWildEncounterPet('woodland_red_fox', {
      x: 16.5,
      y: this.getWalkableY(16.5, -14.0),
      z: -14.0,
    });

    const initialPersonas = generateCommunityNpcLifePersonas(28, `${this.seed}::v19_personas`);
    this.hiddenAffinityEngine =
      options.hiddenAffinityEngine || new HiddenAffinityEngine({ seed: `${this.seed}::v19_affinity` });
    this.npcLifeRoutineDirector =
      options.npcLifeRoutineDirector ||
      new NpcDailyLifeRoutineDirector({
        seed: `${this.seed}::v19_npc_routines`,
        affinityEngine: this.hiddenAffinityEngine,
        personas: initialPersonas,
      });
    this.npcDialogueDirector =
      options.npcDialogueDirector ||
      new InteractiveNpcDialogueDirector({
        affinityEngine: this.hiddenAffinityEngine,
      });

    // 5) 24 Geological Mineral Veins, Metallurgy/Alchemy Benches & 28 Small Ecological Critters
    this.miningAndGeologyDirector =
      options.miningAndGeologyDirector ||
      new MiningAndGeologyDirector3D({
        getTerrainHeight: this._boundGetWalkableY,
      });
    if (this.scene && this.miningAndGeologyDirector.sceneRoot && !this.miningAndGeologyDirector.sceneRoot.parent) {
      this.scene.add(this.miningAndGeologyDirector.sceneRoot);
    }
    this.metallurgyDirector = options.metallurgyDirector || new MetallurgySmeltingDirector3D();
    this.alchemyDirector = options.alchemyDirector || new AlchemyAndDyeDistilleryDirector3D();

    this.smallCrittersDirector =
      options.smallCrittersDirector ||
      new SmallCrittersWorldDirector3D({
        scene: this.scene,
        getTerrainHeight: this._boundGetWalkableY,
      });

    // 6) 3D Tabletop Dining Plating & Street/Tavern Bardic Performance Directors
    this.ambientCAt = options.ambientCAt ?? createAmbientTemperature({
      macroGraph:this.macroGraph, hourOfDay:() => this._hourOfDay, weather:() => this._weatherState,
    });
    this.tabletopDiningDirector =
      options.tabletopDiningDirector ||
      new TabletopDiningPlatingDirector3D({
        scene: this.scene,
        ambientCAt: this.ambientCAt,
        gameSeconds: options.gameSeconds,
        pbrMaterial: this.sharedMaterials?.pbrMaterial,
        emissiveMaterial: this.sharedMaterials?.emissiveMaterial,
      });
    this._v19BardicRootGroup = new THREE.Group();
    this._v19BardicRootGroup.name = 'v19_bardic_performance_root';
    if (this.scene && typeof this.scene.add === 'function' && !options.bardicPerformanceDirector) {
      this.scene.add(this._v19BardicRootGroup);
    }
    this.bardicPerformanceDirector =
      options.bardicPerformanceDirector ||
      new BardicPerformanceDirector3D({
        sceneRoot: this._v19BardicRootGroup,
        hiddenAffinityEngine: this.hiddenAffinityEngine,
      });

    // 7) Wardrobe & 140 Fashion Dye System + 5th Domain Skybound Floating Islands Archipelago (lazy under fastBoot)
    this.wardrobeSystem = options.wardrobeSystem || new WardrobeFashionAndDyeSystem3D();
    this._enableFloatingIslands = options.enableFloatingIslands !== false;
    if (!this.floatingArchipelago && this._enableFloatingIslands && !this.fastBoot) {
      this.ensureFloatingArchipelagoMaterialized();
    }

    this._boundMountController = options.mountController || null;
    if (!this.floatingArchipelago && this._boundMountController?.floatingArchipelago) {
      this.floatingArchipelago = this._boundMountController.floatingArchipelago;
    }
    this._v19LastShipWakeRippleSec = -10;
    this._v19LastCritterSplashRippleSec = -10;
    this._v19TemporarilyHiddenShowcaseOccluders = [];
    this._v19TabletopMealsMaterialized = false;
    this._v19DirectorShowcaseGroup = null;
    this._lastEntourageFormationSnapshot = null;

    this._seedV19CausalMineralVeinsAndCritters();
    this._seedV19TabletopMealsAndProductionFacilities();
    this._buildV19UnifiedDiegeticSpatialIndex();
    this.registerV19SpecializedFoliageExclusions();
    this.syncV19SpecializedAndMaritimeRainShelters();
  }

  _installLazyMaritimeMaterializeHooks() {
    const md = this.maritimeDirector;
    if (!md || md._v19LazyHookInstalled) return;
    for (const fnName of ['rentVesselAtHarbor', 'purchaseVesselAtHarbor', 'boardAndCastOff', 'talkToHarborDockmaster']) {
      if (typeof md[fnName] === 'function') {
        const origFn = md[fnName].bind(md);
        md[fnName] = (...args) => {
          this.ensureMaritimeWorldMaterialized();
          return origFn(...args);
        };
      }
    }
    md._v19LazyHookInstalled = true;
  }

  ensureMaritimeWorldMaterialized(options = {}) {
    const md = this.maritimeDirector;
    if (!md) return false;
    if (typeof md._materializeHarbor3D === 'function' && !options.materializeAll) {
      const targetHarborId = options.harborId || SIX_COASTAL_HARBOR_WHARVES[0]?.id;
      const targetIslandId = options.islandId || OFFSHORE_ISLANDS_AND_REEFS[0]?.id;
      if (targetHarborId) {
        md._materializeHarbor3D(targetHarborId, { includeMooredVessels: true, force3D: true });
      }
      if (targetIslandId && typeof md._materializeIsland3D === 'function') {
        md._materializeIsland3D(targetIslandId, true);
      }
      md._ensureSprayAndWakePools3D?.(true);
      this._maritime3DMaterialized = true;
      this.syncV19SpecializedAndMaritimeRainShelters();
      return true;
    }
    if (this._maritime3DMaterialized && (md.mooredVessels?.size || 0) > 0 && md.harbors?.[0]?.group3D) {
      return true;
    }
    if ((md.mooredVessels?.size || 0) === 0) {
      md.harbors.length = 0;
      md.harborById.clear();
      md.islands.length = 0;
      md.islandById.clear();
    }
    md._materializeHarborsAndIslands?.();
    this._maritime3DMaterialized = true;
    this.syncV19SpecializedAndMaritimeRainShelters();
    return true;
  }

  ensureFloatingArchipelagoMaterialized() {
    if (this.floatingArchipelago) return this.floatingArchipelago;
    if (this._boundMountController?.floatingArchipelago) {
      this.floatingArchipelago = this._boundMountController.floatingArchipelago;
      return this.floatingArchipelago;
    }
    if (!this._enableFloatingIslands) return null;
    this.floatingArchipelago = new SkyboundFloatingRuinsArchipelago3D(this.scene, {
      getGroundHeight: this._boundGetWalkableY,
      seed: `${this.seed}::v19_skybound`,
      enabled: true,
    });
    this._ownsInternalFloatingArchipelago = true;
    return this.floatingArchipelago;
  }

  ensureV19MineralVeinsMaterialized(options = {}) {
    if (!this.miningAndGeologyDirector || !Array.isArray(this._v19MineralVeinRecords)) return 0;
    const fx = Number(options.focusX ?? this._focusX ?? 0);
    const fz = Number(options.focusZ ?? this._focusZ ?? 0);
    const rad = Number(options.radiusM ?? 115.0);
    const radSq = rad * rad;
    const domainFilter = options.domain || null;
    const floorFilter = Number.isFinite(Number(options.floorNumber)) ? Number(options.floorNumber) : null;
    const forceAll = Boolean(options.forceAll);
    let spawned = 0;

    for (let i = 0; i < this._v19MineralVeinRecords.length; i++) {
      const rec = this._v19MineralVeinRecords[i];
      if (!rec || rec.anchorGroup) continue;
      if (domainFilter && rec.domain !== domainFilter) continue;
      if (floorFilter !== null && rec.floorNumber !== floorFilter) continue;
      const pos = rec.position || { x: 0, y: 0, z: 0 };
      const dx = pos.x - fx;
      const dz = pos.z - fz;
      if (!forceAll && domainFilter !== V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS && dx * dx + dz * dz > radSq) {
        continue;
      }
      const wy = Number.isFinite(pos.y) ? pos.y : this.getWalkableY(pos.x, pos.z);
      const node = this.miningAndGeologyDirector.spawnMineralVeinNode(
        rec.veinId,
        { x: pos.x, y: wy, z: pos.z },
        { nodeId: rec.nodeId }
      );
      if (node) {
        node.domain = rec.domain;
        node.floorNumber = rec.floorNumber || 0;
        if (rec.domain === V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS && node.anchorGroup) {
          node.anchorGroup.visible = floorFilter !== null ? node.floorNumber === floorFilter : false;
        }
        this._v19MineralVeinRecords[i] = node;
        spawned++;
      }
    }
    return spawned;
  }

  ensureV19TabletopMealsMaterialized() {
    if (this._v19TabletopMealsMaterialized || !this.tabletopDiningDirector) return false;
    this._v19TabletopMealsMaterialized = true;
    const tavernPrem = LEASABLE_PREMISES_CATALOG.riverside_hearth_tavern;
    // A restored order may exist before either venue streams in. Preserve its
    // original serving time, remaining portions and receipt.
    if (!this.tabletopDiningDirector.getSeatOrder?.('riverside_tavern_hearth_table_1', 0)) {
      this.tabletopDiningDirector.serveOrderOntoDiningTable3D({
        tableId: 'riverside_tavern_hearth_table_1',
        tableWorldPos: { x: tavernPrem.worldPos.x, y: tavernPrem.worldPos.y, z: tavernPrem.worldPos.z - 3.0 },
        tableTopY: tavernPrem.worldPos.y + 0.78,
        seatIndex: 0,
      });
    }
    if (!this.tabletopDiningDirector.getSeatOrder?.('dawncrest_grand_banquet_table_1', 1)) {
      this.tabletopDiningDirector.serveOrderOntoDiningTable3D({
        tableId: 'dawncrest_grand_banquet_table_1',
        tableWorldPos: { x: 242.0, y: this.getWalkableY(242.0, 398.0), z: 398.0 },
        seatIndex: 1,
      });
    }
    return true;
  }

  _maybeMaterializeNearbyV19DomainAssets(wx = this._focusX, wz = this._focusZ) {
    const x = Number(wx) || 0;
    const z = Number(wz) || 0;
    this.ensureV19MineralVeinsMaterialized({
      focusX: x,
      focusZ: z,
      radiusM: 110.0,
      domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT,
    });
    if (!this._maritime3DMaterialized && z >= 460.0) {
      for (let i = 0; i < SIX_COASTAL_HARBOR_WHARVES.length; i++) {
        const hb = SIX_COASTAL_HARBOR_WHARVES[i];
        const hx = Number(hb.worldPos?.x ?? hb.x ?? 320);
        const hz = Number(hb.worldPos?.z ?? hb.z ?? 746);
        if (Math.hypot(x - hx, z - hz) <= 290.0) {
          this.ensureMaritimeWorldMaterialized();
          break;
        }
      }
    }
    if (!this._v19TabletopMealsMaterialized) {
      const tav = LEASABLE_PREMISES_CATALOG.riverside_hearth_tavern?.worldPos;
      if (
        (tav && Math.hypot(x - tav.x, z - tav.z) <= 75.0) ||
        Math.hypot(x - 242.0, z - 398.0) <= 85.0
      ) {
        this.ensureV19TabletopMealsMaterialized();
      }
    }
  }

  bindMountController(mountController = null) {
    this._boundMountController = mountController || null;
    if (!this.floatingArchipelago && this._boundMountController?.floatingArchipelago) {
      this.floatingArchipelago = this._boundMountController.floatingArchipelago;
    }
    if (this._boundMountController && this.petCompanionManager) {
      if (typeof this._boundMountController.bindPetCompanionDirector === 'function') {
        this._boundMountController.bindPetCompanionDirector(this.petCompanionManager);
      } else {
        this._boundMountController.boundPetCompanionDirector = this.petCompanionManager;
      }
    }
    return this._boundMountController;
  }

  syncFloatingWaterLiliesWithLayer3Waves(timeSec = this._elapsed || 0, waterOptions = {}) {
    if (
      this.chunkStreamer?.microFoliage &&
      typeof this.chunkStreamer.microFoliage.syncFloatingWaterLiliesWithLayer3Waves === 'function'
    ) {
      return this.chunkStreamer.microFoliage.syncFloatingWaterLiliesWithLayer3Waves(timeSec, waterOptions);
    }
    return { syncedLilies: 0, maxSurfaceErrorM: 0.0 };
  }

  registerV19SpecializedFoliageExclusions(extraStructures = []) {
    const specializedStructures = [];
    const all96Seeds = Array.isArray(BUILTIN_96_SETTLEMENT_SEED_CATALOG)
      ? BUILTIN_96_SETTLEMENT_SEED_CATALOG
      : [];
    for (let i = 0; i < all96Seeds.length; i++) {
      const s = all96Seeds[i];
      const plan = planSettlementSpecializedBuildingsByScaleAndPolity({
        ...s,
        settlementId: s.id || `settlement_${i + 1}`,
      });
      for (const p of plan?.placements || []) {
        const bx = Number(p.worldPos?.x ?? p.x ?? s.x ?? 0);
        const bz = Number(p.worldPos?.z ?? p.z ?? s.z ?? 0);
        const halfW = Math.max(4.5, Number(p.widthM || 13.0) * 0.5);
        const halfD = Math.max(4.5, Number(p.depthM || 12.0) * 0.5);
        specializedStructures.push({
          id: `v19_spec_excl_${s.id || i}_${p.buildingId}`,
          minX: bx - halfW,
          maxX: bx + halfW,
          minZ: bz - halfD,
          maxZ: bz + halfD,
          padM: 0.25,
        });
      }
    }
    if (Array.isArray(extraStructures) && extraStructures.length > 0) {
      specializedStructures.push(...extraStructures);
    }

    const regRes = registerBuildingAndCourtyardFoliageExclusionZones(specializedStructures, {
      leasedPremises: LEASABLE_PREMISES_LIST,
      shipyardSlipways: SIX_COASTAL_HARBOR_WHARVES,
      targetFoliageSystem: this.chunkStreamer?.microFoliage || null,
    });
    const zones = regRes?.exclusionZones || regRes?.zones || [];
    if (this.chunkStreamer && typeof this.chunkStreamer.registerExclusionZone === 'function') {
      for (let i = 0; i < Math.min(zones.length, 256); i++) {
        this.chunkStreamer.registerExclusionZone(zones[i]);
      }
    }
    return regRes;
  }

  syncV19SpecializedAndMaritimeRainShelters(extraBuildings = []) {
    const specializedBuildings = [];
    const all96Seeds = Array.isArray(BUILTIN_96_SETTLEMENT_SEED_CATALOG)
      ? BUILTIN_96_SETTLEMENT_SEED_CATALOG
      : [];
    for (let i = 0; i < all96Seeds.length; i++) {
      const s = all96Seeds[i];
      const plan = planSettlementSpecializedBuildingsByScaleAndPolity({
        ...s,
        settlementId: s.id || `settlement_${i + 1}`,
      });
      for (const p of plan?.placements || []) {
        specializedBuildings.push({
          id: `shelter_spec_${s.id || i}_${p.buildingId}`,
          archetypeId: p.buildingId,
          position: p.worldPos || { x: p.x ?? s.x ?? 0, y: p.y ?? s.y ?? 4.8, z: p.z ?? s.z ?? 0 },
          yaw: Number(p.rotationY ?? p.yaw ?? 0),
        });
      }
    }
    if (Array.isArray(extraBuildings) && extraBuildings.length > 0) {
      specializedBuildings.push(...extraBuildings);
    }

    const maritimeVessels = [];
    if (this.maritimeDirector?.mooredVessels) {
      for (const [vid, rec] of this.maritimeDirector.mooredVessels.entries()) {
        maritimeVessels.push({
          id: vid,
          archetypeId: rec.archetypeId,
          x: Number(rec.x) || 0,
          y: Number(rec.y ?? SEA_LEVEL_Y),
          z: Number(rec.z) || 0,
          yaw: Number(rec.headingYaw || 0),
        });
      }
    }
    return registerV19SpecializedAndMaritimeShelters({
      specializedBuildings,
      leasedPremises: LEASABLE_PREMISES_LIST,
      maritimeVessels,
    });
  }

  _seedV19CausalMineralVeinsAndCritters() {
    // Causally place all 24 mineral vein types across gorge cliffs, quarries, alpine ridges, coastal reefs & subterranean F1..F6
    const causalVeinSites = [
      { x: 18, z: -26, domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT },
      { x: -34, z: 28, domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT },
      { x: 92, z: -84, domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT },
      { x: -145, z: -112, domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT },
      { x: 268, z: -310, domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT },
      { x: 448, z: -378, domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT },
      { x: -386, z: -242, domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT },
      { x: 312, z: 732, domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT },
      { x: -188, z: 804, domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT },
      { x: -746, z: 798, domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT },
      { x: 610, z: -480, domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT },
      { x: -620, z: -510, domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT },
      { x: 840, z: 738, domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT },
      { x: -1052, z: 508, domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT },
      { x: 512, z: 228, domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT },
      { x: -410, z: 180, domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT },
      { x: 196, z: 368, domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT },
      { x: -298, z: 506, domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT },
      { x: 2412, y: -65, z: 2386, domain: V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS, floorNumber: 1 },
      { x: 2426, y: -65, z: 2418, domain: V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS, floorNumber: 2 },
      { x: 2382, y: -65, z: 2424, domain: V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS, floorNumber: 3 },
      { x: 2434, y: -65, z: 2376, domain: V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS, floorNumber: 4 },
      { x: 2374, y: -65, z: 2392, domain: V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS, floorNumber: 5 },
      { x: 2418, y: -65, z: 2436, domain: V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS, floorNumber: 6 },
    ];

    this._v19MineralVeinRecords = [];
    for (let i = 0; i < MINERAL_VEINS_24_CATALOG.length; i++) {
      const spec = MINERAL_VEINS_24_CATALOG[i];
      const site = causalVeinSites[i % causalVeinSites.length];
      const nodeId = `v19_vein_${i + 1}_${spec.id}`;
      const wy = Number.isFinite(site.y) ? site.y : this.getWalkableY(site.x, site.z);
      if (this.fastBoot) {
        this._v19MineralVeinRecords.push({
          nodeId,
          veinId: spec.id,
          position: { x: site.x, y: wy, z: site.z },
          domain: site.domain,
          floorNumber: site.floorNumber || 0,
          anchorGroup: null,
        });
      } else {
        const node = this.miningAndGeologyDirector.spawnMineralVeinNode(
          spec.id,
          { x: site.x, y: wy, z: site.z },
          { nodeId }
        );
        node.domain = site.domain;
        node.floorNumber = site.floorNumber || 0;
        if (site.domain === V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS && node.anchorGroup) {
          node.anchorGroup.visible = false;
        }
        this._v19MineralVeinRecords.push(node);
      }
    }

    // Causally place all 28 small ecological critters across meadows, tavern hearths, piers, reefs, alpine cliffs & F2 caverns
    for (let i = 0; i < SMALL_ECOLOGY_ENTITIES_28.length; i++) {
      const ent = SMALL_ECOLOGY_ENTITIES_28[i];
      const biomes = ent.biomes || [];
      let cx = 10 + (i % 7) * 9 - 24;
      let cz = 12 + Math.floor(i / 7) * 11 - 18;
      let domain = V19_WORLD_DOMAINS.SURFACE_CONTINENT;
      let floorNum = 0;
      let fixedY = undefined;

      if (ent.id.includes('calico_cat') || ent.id.includes('tavern')) {
        cx = 74.5;
        cz = 40.5;
      } else if (ent.id.includes('gull') || biomes.some((b) => String(b).includes('coast') || String(b).includes('reef') || String(b).includes('tidal'))) {
        const hb = SIX_COASTAL_HARBOR_WHARVES[i % SIX_COASTAL_HARBOR_WHARVES.length];
        cx = (hb.worldPos?.x ?? hb.x ?? 320) + ((i % 3) - 1) * 4.5;
        cz = (hb.worldPos?.z ?? hb.z ?? 746) - 3.5;
      } else if (biomes.some((b) => String(b).includes('cave') || String(b).includes('subterranean'))) {
        const off = this.labyrinthInstanceController?.instanceOffset || { x: 2400, y: -65, z: 2400 };
        cx = off.x + ((i % 5) - 2) * 6.0;
        cz = off.z + 8.0;
        fixedY = off.y;
        domain = V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS;
        floorNum = 2;
      }

      this.smallCrittersDirector.registerCritterSpawn({
        uid: `v19_critter_${i + 1}_${ent.id}`,
        entityId: ent.id,
        x: cx,
        y: fixedY,
        z: cz,
        yaw: (i * 1.17) % (Math.PI * 2),
        domain,
        floorNumber: floorNum,
      });
    }
  }

  _seedV19TabletopMealsAndProductionFacilities() {
    // Register canonical blast furnaces & alchemy distillery benches on site
    const smithPrem = LEASABLE_PREMISES_CATALOG.anvil_street_smithy;
    const apothPrem = LEASABLE_PREMISES_CATALOG.herb_lane_apothecary;
    const tavernPrem = LEASABLE_PREMISES_CATALOG.riverside_hearth_tavern;

    this.metallurgyDirector.registerSmeltingFacility(
      'town_blacksmith_blast_furnace',
      { x: smithPrem.worldPos.x + 2.2, y: smithPrem.worldPos.y, z: smithPrem.worldPos.z - 1.5 },
      { facilityId: 'v19_smithy_blast_furnace_main' }
    );
    this.alchemyDirector.registerAlchemyBench(
      'city_apothecary_shop',
      { x: apothPrem.worldPos.x + 1.8, y: apothPrem.worldPos.y, z: apothPrem.worldPos.z - 1.4 },
      { benchId: 'v19_apothecary_distiller_main' }
    );

    if (!this.fastBoot) {
      this.ensureV19TabletopMealsMaterialized();
    }
  }

  _buildV19UnifiedDiegeticSpatialIndex() {
    const idx = this._v19DiegeticSpatialIndex;
    idx.clear();
    this._v19RoofShelterVolumes = [];

    // A. 96 Settlements x 13 Specialized Civic/Commercial Shop Counters (incl. Stone Dye Vats!)
    const all96Seeds = Array.isArray(BUILTIN_96_SETTLEMENT_SEED_CATALOG)
      ? BUILTIN_96_SETTLEMENT_SEED_CATALOG
      : [];
    for (let sIdx = 0; sIdx < all96Seeds.length; sIdx++) {
      const s = all96Seeds[sIdx];
      const settlementId = s.id || `settlement_${s.catalogIndex || sIdx + 1}`;
      const settlementNameZh = s.nameZh || s.name || `城邦_${sIdx + 1}`;
      const plan = planSettlementSpecializedBuildingsByScaleAndPolity({
        ...s,
        settlementId,
      });

      this._v19RoofShelterVolumes.push({
        shelterId: `shelter_settlement_${settlementId}`,
        nameZh: `${settlementNameZh}廊檐`,
        x: Number(s.x) || 0,
        y: Number(s.y) || 5.0,
        z: Number(s.z) || 0,
        shelterRadiusM: 18.0,
        roofClearanceY: 3.4,
      });

      const counters = plan.serviceCounters || [];
      for (let cIdx = 0; cIdx < counters.length; cIdx++) {
        const sc = counters[cIdx];
        const uiSpec =
          V19_SPECIALIZED_COUNTER_UI_MAP[sc.buildingId] ||
          V19_SPECIALIZED_COUNTER_UI_MAP.rustic_village_barter_stall_and_well;
        const cPos = sc.counterWorldPos || { x: s.x, y: 0, z: s.z };
        idx.insert({
          anchorId: `shop_${settlementId}_${sc.buildingId}_${cIdx}`,
          category: 'specialized_shop_counter',
          subType: sc.buildingId,
          domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT,
          titleZh: `${settlementNameZh}${uiSpec.venueTagZh}`,
          venueTagZh: uiSpec.venueTagZh,
          promptVerbZh: uiSpec.promptVerbZh,
          voxelIconId: uiSpec.voxelIconId,
          worldPos: { x: cPos.x, y: cPos.y || 0, z: cPos.z },
          interactionRadiusM: Number(sc.interactRadiusM) || 5.2,
          priorityBiasM: 0.35,
          openHour: uiSpec.openHour,
          closeHour: uiSpec.closeHour,
          dispatchAction: uiSpec.dispatchAction,
          payload: {
            settlementId,
            settlementNameZh,
            polityId: sc.polityId,
            buildingId: sc.buildingId,
            counterId: sc.counterId,
            services: sc.services,
          },
        });

        // Pair every Fashion Boutique with an outdoor Stone Dye Vat (13th specialized counter type)
        if (sc.buildingId === 'silk_brocade_fashion_boutique') {
          const vatSpec = V19_SPECIALIZED_COUNTER_UI_MAP.stone_dye_vat_station;
          idx.insert({
            anchorId: `dye_vat_${settlementId}_${cIdx}`,
            category: 'specialized_shop_counter',
            subType: 'stone_dye_vat_station',
            domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT,
            titleZh: `${settlementNameZh}石染缸`,
            venueTagZh: vatSpec.venueTagZh,
            promptVerbZh: vatSpec.promptVerbZh,
            voxelIconId: vatSpec.voxelIconId,
            worldPos: { x: cPos.x + 2.8, y: cPos.y || 0, z: cPos.z + 1.6 },
            interactionRadiusM: 4.5,
            priorityBiasM: 0.4,
            openHour: 0,
            closeHour: 24,
            dispatchAction: vatSpec.dispatchAction,
            payload: { settlementId, settlementNameZh, stationType: 'stone_dye_vat' },
          });
        }
      }
    }

    // B. 6 Southern Coastal Harbor Dockmaster Piers & Moored Seafaring Ships
    for (const hb of SIX_COASTAL_HARBOR_WHARVES) {
      const liveHb = this.maritimeDirector?.harborById?.get?.(hb.id) || hb;
      const hx = liveHb.dockmasterWorldPos?.x ?? hb.worldPos?.x ?? hb.x ?? 320;
      const hy = liveHb.dockmasterWorldPos?.y ?? hb.worldPos?.y ?? hb.y ?? SEA_LEVEL_Y;
      const hz = liveHb.dockmasterWorldPos?.z ?? hb.worldPos?.z ?? hb.z ?? 746;
      idx.insert({
        anchorId: `harbor_dockmaster_${hb.id}`,
        category: 'harbor_dockmaster_pier',
        subType: 'harbor_dockmaster',
        domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT,
        titleZh: hb.nameZh,
        venueTagZh: '港务官栈桥',
        promptVerbZh: '与港务官租船或装卸海贸',
        voxelIconId: 'ship_lateen_sloop',
        worldPos: { x: hx, y: hy, z: hz },
        interactionRadiusM: MARITIME_INTERACTION_RANGES_M.DOCKMASTER_TALK_MAX_M || 6.5,
        priorityBiasM: 0.55,
        openHour: 0,
        closeHour: 24,
        dispatchAction: 'interact_harbor_dockmaster',
        payload: { harborId: hb.id, harborNameZh: hb.nameZh },
      });
      this._v19RoofShelterVolumes.push({
        shelterId: `shelter_harbor_${hb.id}`,
        nameZh: `${hb.nameZh}船坞廊棚`,
        x: hx,
        y: hy,
        z: hz,
        shelterRadiusM: 8.5,
        roofClearanceY: 3.0,
      });
    }

    // C. 8 Leasable Premises Exterior Signboards (7 Surface + 1 Subterranean F2 Dark-River Post)
    for (const prem of LEASABLE_PREMISES_LIST) {
      const doorPt = prem.getDoorwayWorldInteractionPoint
        ? prem.getDoorwayWorldInteractionPoint()
        : prem.worldPos;
      const isUnderdark = prem.regionType === 'underdark_f2' || Number(prem.worldPos?.floorNumber) > 0;
      const dom = isUnderdark
        ? V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS
        : V19_WORLD_DOMAINS.SURFACE_CONTINENT;
      idx.insert({
        anchorId: `premises_sign_${prem.id}`,
        category: 'leasable_premises_signboard',
        subType: prem.regionType,
        domain: dom,
        floorNumber: Number(prem.worldPos?.floorNumber || 0),
        titleZh: prem.nameZh,
        venueTagZh: '招租木牌',
        promptVerbZh: `查看招租木牌或进入铺面`,
        voxelIconId: 'furn_for_rent_wooden_sign',
        worldPos: { x: doorPt.x, y: doorPt.y ?? 4.5, z: doorPt.z },
        interactionRadiusM: PREMISES_ON_SITE_INTERACTION_RADIUS_M || 6.5,
        priorityBiasM: 0.5,
        openHour: 0,
        closeHour: 24,
        dispatchAction: 'inspect_or_enter_leasable_premises',
        payload: { premisesId: prem.id, weeklyRentGp: prem.weeklyRentGp, floorNumber: prem.worldPos?.floorNumber || 0 },
      });
      if (!isUnderdark) {
        this._v19RoofShelterVolumes.push({
          shelterId: `shelter_premises_${prem.id}`,
          nameZh: `${prem.nameZh}门廊`,
          x: doorPt.x,
          y: doorPt.y ?? 4.5,
          z: doorPt.z,
          shelterRadiusM: 7.0,
          roofClearanceY: 3.1,
        });
      }
    }

    // D. Blast Furnaces, Alchemy Benches, Tavern Oak Ale Barrels & Homestead Furrows/Livestock Pens
    for (const fp of this._groundedBlacksmithForges || []) {
      const wx = fp.worldPos?.x ?? fp.x ?? 0;
      const wz = fp.worldPos?.z ?? fp.z ?? 0;
      idx.insert({
        anchorId: `blast_furnace_${fp.id}`,
        category: 'production_facility',
        subType: 'metallurgy_blast_furnace',
        domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT,
        titleZh: fp.nameZh || '铁匠高炉与砂模台',
        venueTagZh: '冶金高炉',
        promptVerbZh: '鼓风控温冶炼金属锭',
        voxelIconId: 'furn_blacksmith_iron_anvil',
        worldPos: { x: wx, y: fp.worldPos?.y ?? 5.0, z: wz },
        interactionRadiusM: MAX_FACILITY_INTERACTION_DISTANCE_M + 1.8,
        priorityBiasM: 0.3,
        openHour: 0,
        closeHour: 24,
        dispatchAction: 'open_metallurgy_blast_furnace',
        payload: { forgeId: fp.id },
      });
    }

    const apothW = LEASABLE_PREMISES_CATALOG.herb_lane_apothecary.worldPos;
    idx.insert({
      anchorId: 'alchemy_bench_herb_lane_main',
      category: 'production_facility',
      subType: 'alchemy_distillery_bench',
      domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT,
      titleZh: '百草巷蒸馏炼药台',
      venueTagZh: '炼金蒸馏台',
      promptVerbZh: '研磨药材熬制魔药染料',
      voxelIconId: 'furn_alchemy_distiller_table',
      worldPos: { x: apothW.x + 1.8, y: apothW.y, z: apothW.z - 1.4 },
      interactionRadiusM: 5.0,
      priorityBiasM: 0.35,
      openHour: 0,
      closeHour: 24,
      dispatchAction: 'open_alchemy_distillery_bench',
      payload: { benchId: 'v19_apothecary_distiller_main' },
    });

    const tavW = LEASABLE_PREMISES_CATALOG.riverside_hearth_tavern.worldPos;
    idx.insert({
      anchorId: 'oak_ale_barrel_riverside_tavern',
      category: 'production_facility',
      subType: 'tavern_oak_ale_barrel',
      domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT,
      titleZh: '酒馆陈酿橡木酒桶',
      venueTagZh: '橡木酒桶',
      promptVerbZh: '接取麦酒或查看陈酿',
      voxelIconId: 'furn_oak_ale_barrel',
      worldPos: { x: tavW.x - 2.4, y: tavW.y, z: tavW.z - 1.8 },
      interactionRadiusM: 4.8,
      priorityBiasM: 0.25,
      openHour: 0,
      closeHour: 24,
      dispatchAction: 'tap_tavern_oak_ale_barrel',
      payload: { barrelId: 'oak_ale_barrel_riverside_tavern' },
    });

    for (const hs of HOMESTEAD_SITES || []) {
      const hx = hs.worldPos?.x ?? hs.x ?? 0;
      const hz = hs.worldPos?.z ?? hs.z ?? 0;
      idx.insert({
        anchorId: `homestead_plot_${hs.id}`,
        category: 'homestead_agriculture',
        subType: 'homestead_furrow_and_pen',
        domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT,
        titleZh: hs.nameZh || '农庄田垄与畜栏',
        venueTagZh: '农庄田垄',
        promptVerbZh: '耕作浇灌或照料牲畜',
        voxelIconId: 'tool_watering_can',
        worldPos: { x: hx, y: hs.worldPos?.y ?? 4.5, z: hz },
        interactionRadiusM: 12.0,
        priorityBiasM: 0.2,
        openHour: 0,
        closeHour: 24,
        dispatchAction: 'interact_homestead_farming_pen',
        payload: { homesteadId: hs.id },
      });
    }

    // E. Roadside Peddlers & Tea-Sheds
    const roadPois = this.getProceduralRoadsidePois?.() || [];
    for (let i = 0; i < roadPois.length; i++) {
      const rp = roadPois[i];
      const rx = rp.worldPos?.x ?? rp.x;
      const rz = rp.worldPos?.z ?? rp.z;
      if (!Number.isFinite(rx) || !Number.isFinite(rz)) continue;
      idx.insert({
        anchorId: `roadside_teashed_${rp.id || i}`,
        category: 'roadside_peddler_teashed',
        subType: rp.archetypeId || 'roadside_tea_shed',
        domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT,
        titleZh: rp.nameZh || '路畔歇脚茶棚货郎',
        venueTagZh: '路畔茶棚',
        promptVerbZh: '歇脚饮茶或向货郎淘货',
        voxelIconId: 'food_oak_ale_tankard',
        worldPos: { x: rx, y: rp.worldPos?.y ?? 5.0, z: rz },
        interactionRadiusM: 6.5,
        priorityBiasM: 0.2,
        openHour: 5,
        closeHour: 22,
        dispatchAction: 'interact_roadside_teashed_peddler',
        payload: { poiId: rp.id || `road_poi_${i}` },
      });
      this._v19RoofShelterVolumes.push({
        shelterId: `shelter_roadside_${rp.id || i}`,
        nameZh: rp.nameZh || '路畔茶棚草檐',
        x: rx,
        y: rp.worldPos?.y ?? 5.0,
        z: rz,
        shelterRadiusM: 5.5,
        roofClearanceY: 2.7,
      });
    }

    // F. 24 Geological Mineral Veins
    for (const node of this._v19MineralVeinRecords || []) {
      const spec = MINERAL_VEINS_24_CATALOG.find((v) => v.id === node.veinId);
      const pos = node.anchorGroup?.position || node.position || { x: 0, y: 0, z: 0 };
      idx.insert({
        anchorId: `mineral_vein_${node.nodeId}`,
        category: 'geological_mineral_vein',
        subType: node.veinId,
        domain: node.domain || V19_WORLD_DOMAINS.SURFACE_CONTINENT,
        floorNumber: node.floorNumber || 0,
        titleZh: spec?.nameZh || '裸露地质矿脉',
        venueTagZh: '地质矿脉',
        promptVerbZh: `挥镐开采${spec?.nameZh || '矿脉'}`,
        voxelIconId: 'tool_iron_pickaxe',
        worldPos: { x: pos.x, y: pos.y, z: pos.z },
        interactionRadiusM: MAX_MINING_STRIKE_DISTANCE_M + 1.3,
        priorityBiasM: 0.45,
        openHour: 0,
        closeHour: 24,
        dispatchAction: 'strike_mineral_vein_with_pickaxe',
        payload: { nodeId: node.nodeId, veinId: node.veinId, minPickaxeRank: spec?.minPickaxeRank || 1 },
      });
    }

    // G. 28 Small Ecological Critters
    for (const sp of this.smallCrittersDirector?.spawns || []) {
      const verb =
        sp.temperament === 'hostile'
          ? `驱赶或采集${sp.nameZh}`
          : sp.temperament === 'friendly'
            ? `轻声观察互动${sp.nameZh}`
            : `靠近观察${sp.nameZh}`;
      idx.insert({
        anchorId: `critter_${sp.uid}`,
        category: 'small_ecology_critter',
        subType: sp.entityId,
        domain: sp.domain,
        floorNumber: sp.floorNumber || 0,
        titleZh: sp.nameZh,
        venueTagZh: '生态小生物',
        promptVerbZh: verb,
        voxelIconId: 'tool_bug_catching_net',
        worldPos: { ...sp.worldPos },
        interactionRadiusM: 4.8,
        priorityBiasM: 0.15,
        openHour: 0,
        closeHour: 24,
        dispatchAction: 'interact_small_ecology_critter',
        payload: { uid: sp.uid, entityId: sp.entityId, temperament: sp.temperament },
      });
    }

    // H. Community & Named Interactive NPCs
    const personas = this.npcLifeRoutineDirector?.getAllPersonas?.() || [];
    for (let i = 0; i < personas.length; i++) {
      const p = personas[i];
      const home = p.homePos || p.workplacePos || { x: (i % 6) * 8 - 16, y: 4.8, z: Math.floor(i / 6) * 8 - 12 };
      idx.insert({
        anchorId: `dialogue_npc_${p.npcId}`,
        category: 'interactive_dialogue_npc',
        subType: p.occupationId || 'townsfolk',
        domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT,
        titleZh: p.nameZh || '市井居民',
        venueTagZh: p.occupationLabelZh || '城镇居民',
        promptVerbZh: `与${p.nameZh || '居民'}交谈`,
        voxelIconId: 'hud_party_banner',
        worldPos: { x: Number(home.x) || 0, y: Number(home.y) || 4.8, z: Number(home.z) || 0 },
        interactionRadiusM: 4.2,
        priorityBiasM: 0.25,
        openHour: 6,
        closeHour: 22,
        dispatchAction: 'start_npc_contextual_dialogue',
        payload: { npcId: p.npcId, occupationId: p.occupationId },
      });
    }
  }

  findNearestRoofShelterVolume(wx, wz, maxRadiusM = 52.0) {
    let best = null;
    let bestDist = Math.max(2.0, Number(maxRadiusM) || 52.0);
    for (let i = 0; i < this._v19RoofShelterVolumes.length; i++) {
      const sh = this._v19RoofShelterVolumes[i];
      const d = Math.hypot(wx - sh.x, wz - sh.z);
      if (d <= bestDist) {
        bestDist = d;
        best = { ...sh, distanceM: Number(d.toFixed(2)) };
      }
    }
    return best;
  }

  _mountV19SubterraneanSparseFactionsAndBeetles(stratumIdx, floorNumber) {
    this._unmountV19SubterraneanSparseOverlay();
    if (!this.subterraneanWorldDirector) return;

    const layout = this.subterraneanWorldDirector.getFloorWorldLayout(floorNumber || stratumIdx);
    const instOff = this.labyrinthInstanceController?.instanceOffset || { x: 2400, y: -65, z: 2400 };
    this._v19ActiveSubterraneanLayout = layout;
    this._v19SubterraneanEnclaveAnchors = [];

    // Materialize sparse 4-faction enclaves & bioluminescent waystone cairns around the active labyrinth offset
    const enclaves = layout?.enclaves || [];
    for (let i = 0; i < enclaves.length; i++) {
      const enc = enclaves[i];
      // Scale sparse enclave coordinates into walkable labyrinth cavern pocket around instanceOffset
      const pocketX = instOff.x + ((i % 3) - 1) * 26.0 + 10.0;
      const pocketZ = instOff.z + (Math.floor(i / 3) - 0.5) * 26.0 + 10.0;
      const pocketY = instOff.y;

      const arch = SUBTERRANEAN_PLACES_CATALOG[enc.archetypeId];
      if (arch && typeof arch.buildPlace3DGroup === 'function') {
        const placeMesh = arch.buildPlace3DGroup({ seed: `${this.seed}_${enc.enclaveId}` });
        placeMesh.position.set(pocketX, pocketY, pocketZ);
        placeMesh.rotation.y = Number(enc.yaw || 0);
        this._v19SubterraneanOverlayGroup.add(placeMesh);
      }

      const cairn = buildBioluminescentWaystoneCairn3D();
      cairn.position.set(pocketX + 4.2, pocketY, pocketZ + 3.6);
      this._v19SubterraneanOverlayGroup.add(cairn);

      // Spawn wayfinding glow-beetle leading toward this enclave
      const beetleMesh = buildSubterraneanNativeFauna3D('ore_bearing_blind_giant_beetle');
      beetleMesh.name = `V19WayfindingGlowBeetle_${enc.enclaveId}`;
      beetleMesh.position.set(pocketX - 5.5, pocketY + 0.15, pocketZ - 4.0);
      this._v19SubterraneanOverlayGroup.add(beetleMesh);
      this._v19GuideGlowBeetles.push({
        id: `glow_beetle_${enc.enclaveId}`,
        targetEnclaveNameZh: enc.nameZh,
        baseX: pocketX - 5.5,
        baseY: pocketY + 0.15,
        baseZ: pocketZ - 4.0,
        targetX: pocketX,
        targetZ: pocketZ,
        phase: i * 1.37,
        mesh: beetleMesh,
      });

      this._v19SubterraneanEnclaveAnchors.push({
        enclaveId: enc.enclaveId,
        archetypeId: enc.archetypeId,
        factionId: enc.factionId,
        factionNameZh: enc.factionNameZh,
        nameZh: enc.nameZh,
        floorNumber: floorNumber || stratumIdx,
        isRentableShopAnchor: Boolean(enc.isRentableShopAnchor),
        merchant: enc.merchant || null,
        worldPos: { x: pocketX, y: pocketY, z: pocketZ },
      });
    }

    // Materialize and reveal mineral veins belonging to this subterranean floor on demand
    this.ensureV19MineralVeinsMaterialized({
      domain: V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS,
      floorNumber: floorNumber || stratumIdx,
      forceAll: true,
    });
    for (const node of this._v19MineralVeinRecords || []) {
      if (node.domain === V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS && node.anchorGroup) {
        node.anchorGroup.visible = node.floorNumber === (floorNumber || stratumIdx);
      }
    }
  }

  _unmountV19SubterraneanSparseOverlay() {
    if (this._v19SubterraneanOverlayGroup) {
      while (this._v19SubterraneanOverlayGroup.children.length > 0) {
        const child = this._v19SubterraneanOverlayGroup.children[0];
        this._v19SubterraneanOverlayGroup.remove(child);
        disposeGroupGeometries(child);
      }
    }
    this._v19GuideGlowBeetles = [];
    this._v19SubterraneanEnclaveAnchors = [];
    this._v19ActiveSubterraneanLayout = null;
    for (const node of this._v19MineralVeinRecords || []) {
      if (node.domain === V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS && node.anchorGroup) {
        node.anchorGroup.visible = false;
      }
    }
  }

  _tickV19SubterraneanDomainDirectors(dt, elapsed) {
    const activeFloor = this._activeSubterraneanState?.floorNumber || 2;
    this.subterraneanWorldDirector?.stepFloorRoutines?.(activeFloor, dt);
    this.leasablePremisesDirector?.update3D?.(dt, this._hourOfDay);

    // Animate wayfinding glow-beetles gently bobbing & orienting toward nearest enclave
    for (let i = 0; i < this._v19GuideGlowBeetles.length; i++) {
      const gb = this._v19GuideGlowBeetles[i];
      if (!gb.mesh) continue;
      const u = 0.5 + 0.5 * Math.sin(elapsed * 0.9 + gb.phase);
      gb.mesh.position.set(
        THREE.MathUtils.lerp(gb.baseX, gb.targetX, u * 0.35),
        gb.baseY + Math.sin(elapsed * 3.2 + gb.phase) * 0.06,
        THREE.MathUtils.lerp(gb.baseZ, gb.targetZ, u * 0.35)
      );
      gb.mesh.rotation.y = Math.atan2(gb.targetX - gb.baseX, gb.targetZ - gb.baseZ);
    }

    if (!this._activeTickContext) {
      this.smallCrittersDirector?.update?.(dt, {
        playerPos: this._playerPos,
        domain: V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS,
        floorNumber: activeFloor,
        hourOfDay: this._hourOfDay,
      });
      this.petCompanionManager?.update?.(dt, {
        playerPos: this._playerPos,
        playerYaw: 0,
        playerSpeed: 0,
      });
    }
  }

  /**
   * Enters the Maritime Seafaring domain at a southern coastal harbor, renting/boarding a vessel,
   * setting helm wind controls, and stationing the active companion pet on the ship's bow.
   */
  enterMaritimeSailingDomain(options = {}) {
    this.ensureMaritimeWorldMaterialized();
    const harborId = options.harborId || SIX_COASTAL_HARBOR_WHARVES[0].id;
    const harbor =
      this.maritimeDirector.harborById?.get?.(harborId) ||
      SIX_COASTAL_HARBOR_WHARVES.find((h) => h.id === harborId) ||
      SIX_COASTAL_HARBOR_WHARVES[0];
    const dockPos = harbor.dockmasterWorldPos || harbor.worldPos || { x: harbor.x ?? 320, y: harbor.y ?? 3.8, z: harbor.z ?? 746 };

    const rentRes = this.maritimeDirector.rentVesselAtHarbor({
      harborId: harbor.id,
      vesselId: options.vesselId || 'coastal_wooden_skiff',
      playerPos: { x: dockPos.x, y: dockPos.y, z: dockPos.z },
      walletGold: Number(options.walletGold ?? 500),
    });

    let vesselInstanceId = rentRes?.vesselInstanceId || this.maritimeDirector.activeRental?.vesselInstanceId;
    if (!vesselInstanceId) {
      for (const [vid, rec] of this.maritimeDirector.mooredVessels.entries()) {
        if (rec.mooredHarborId === harbor.id) {
          vesselInstanceId = vid;
          this.maritimeDirector.ownedVesselIds.add(rec.archetypeId);
          break;
        }
      }
    }

    const vesselRec = this.maritimeDirector.mooredVessels.get(vesselInstanceId);
    const shipPos = vesselRec
      ? { x: vesselRec.x, y: vesselRec.y ?? SEA_LEVEL_Y, z: vesselRec.z }
      : (harbor.berthGunwaleWorldPos || dockPos);
    const boardRes = this.maritimeDirector.boardAndCastOff({
      vesselInstanceId,
      playerPos: { x: shipPos.x, y: shipPos.y ?? SEA_LEVEL_Y, z: shipPos.z },
    });

    if (options.throttle !== undefined || options.rudderInput !== undefined) {
      this.maritimeDirector.setHelmControls({
        throttle: options.throttle ?? 0.85,
        rudderInput: options.rudderInput ?? 0.0,
      });
    } else {
      this.maritimeDirector.setHelmControls({ throttle: 0.82, rudderInput: 0.0 });
    }

    this._setCurrentWorldDomain(V19_WORLD_DOMAINS.MARITIME_SEAFARING, 'domain_maritime_enter');
    const activeShip = this.maritimeDirector.activeVessel;
    if (activeShip) {
      const sx = activeShip.x ?? activeShip.position?.x ?? shipPos.x;
      const sy = activeShip.y ?? activeShip.position?.y ?? SEA_LEVEL_Y;
      const sz = activeShip.z ?? activeShip.position?.z ?? shipPos.z;
      this._focusX = sx;
      this._focusZ = sz;
      this._playerPos = { x: sx, y: sy + 1.4, z: sz };

      // R8-08 Entourage Boarding: stable mount & pack-donkey ashore, transfer pannier cargo, and station hound on bowsprit!
      if (
        this._boundMountController &&
        typeof this._boundMountController.boardSailingVesselWithEntourage === 'function'
      ) {
        this._boundMountController.boardSailingVesselWithEntourage({
          harborId: harbor.id,
          vessel: activeShip,
          maritimeDirector: this.maritimeDirector,
          petDirector: this.petCompanionManager,
        });
      } else if (this.petCompanionManager) {
        for (const petId of this.petCompanionManager.adoptedPets.keys()) {
          const pet = this.petCompanionManager.adoptedPets.get(petId);
          if (!pet.leasedPremisesId) {
            this.petCompanionManager.placePetOnSailingShipBow(petId, {
              bowX: sx + Math.sin(activeShip.headingYaw || 0) * 3.2,
              bowY: sy + 1.35,
              bowZ: sz + Math.cos(activeShip.headingYaw || 0) * 3.2,
              headingYaw: activeShip.headingYaw || 0,
            });
          }
        }
      }
      updateMaritimeShipCabinShelterPose(vesselInstanceId || activeShip.instanceId || 'active_vessel', {
        x: sx,
        y: sy,
        z: sz,
        yaw: activeShip.headingYaw || 0,
        archetypeId: activeShip.archetypeId || options.vesselId,
      });
    }

    return {
      ok: Boolean(boardRes?.ok || this.maritimeDirector.activeVessel),
      domain: this._currentWorldDomain,
      harborId: harbor.id,
      vesselInstanceId,
      activeVesselPos: activeShip
        ? { x: activeShip.x, y: activeShip.y, z: activeShip.z }
        : { ...dockPos },
    };
  }

  exitMaritimeSailingDomain(harborId = null) {
    const targetHarbor = harborId || SIX_COASTAL_HARBOR_WHARVES[0].id;
    if (this.maritimeDirector?.activeVessel) {
      this.maritimeDirector.moorAtHarbor?.(targetHarbor);
    }
    if (this.petCompanionManager) {
      for (const petId of this.petCompanionManager.adoptedPets.keys()) {
        this.petCompanionManager.disembarkPetFromShip(petId);
      }
    }
    this._setCurrentWorldDomain(V19_WORLD_DOMAINS.SURFACE_CONTINENT, 'domain_maritime_exit');
    return { ok: true, domain: this._currentWorldDomain };
  }

  /**
   * Enters a Leased Premises Interior domain (signing lease + seeding starter tavern furniture/table/strongbox if requested).
   */
  enterLeasedPremisesInterior(premisesId = 'riverside_hearth_tavern', options = {}) {
    const prem = LEASABLE_PREMISES_CATALOG[premisesId] || LEASABLE_PREMISES_LIST[0];
    const doorPt = prem.getDoorwayWorldInteractionPoint
      ? prem.getDoorwayWorldInteractionPoint()
      : prem.worldPos;

    if (!this._savedPreInteriorState) {
      this._savedPreInteriorState = {
        previousDomain: this._currentWorldDomain,
        playerPos: this._playerPos ? { ...this._playerPos } : { x: doorPt.x, y: doorPt.y ?? 4.8, z: doorPt.z },
      };
    }

    const snap = this.leasablePremisesDirector.getPremisesSnapshot(prem.id);
    if (!snap?.leased && options.autoSignIfUnleased !== false) {
      this.leasablePremisesDirector.signLeaseAtPremises(
        prem.id,
        {
          position: { x: doorPt.x, y: doorPt.y ?? 4.8, z: doorPt.z },
          floorNumber: prem.worldPos?.floorNumber || 0,
          goldGp: Number(options.walletGold ?? 800),
        },
        { businessNameZh: options.businessNameZh || prem.nameZh }
      );
    }

    this.leasablePremisesDirector._ensureInteriorAndStaffDirector(prem.id);
    const builder = this.leasablePremisesDirector.interiorBuilders.get(prem.id);

    // Ensure strongbox & dining table exist inside when auto-populating a leased tavern/shop showcase
    if (builder && options.seedDefaultTavernFurnishings !== false && (!builder.placements || builder.placements.size === 0)) {
      const actorCtx = {
        position: { x: doorPt.x, y: doorPt.y ?? 4.8, z: doorPt.z },
        floorNumber: prem.worldPos?.floorNumber || 0,
        gold: Number(options.walletGold ?? 800),
      };
      this.leasablePremisesDirector.placeFurnishingInPremises(
        prem.id,
        'ironbound_strongbox_ledger_desk',
        1.5,
        1.5,
        0,
        actorCtx
      );
      this.leasablePremisesDirector.placeFurnishingInPremises(
        prem.id,
        'tavern_oak_bartender_bar',
        4.0,
        2.0,
        0,
        actorCtx
      );
    }

    this._activeLeasedPremisesInteriorId = prem.id;
    this._setCurrentWorldDomain(V19_WORLD_DOMAINS.LEASED_PREMISES_INTERIOR, 'domain_interior_enter');

    const interiorCenter = {
      x: prem.worldPos.x,
      y: prem.worldPos.y + 0.25,
      z: prem.worldPos.z - prem.interiorDimensionsM.depthM * 0.5,
    };
    this._focusX = interiorCenter.x;
    this._focusZ = interiorCenter.z;
    this._playerPos = { ...interiorCenter };

    if (
      this._boundMountController &&
      typeof this._boundMountController.enterIndoorVenueWithEntourage === 'function'
    ) {
      this._boundMountController.enterIndoorVenueWithEntourage({
        venueId: prem.id,
        venueKind: 'leased_premises',
        doorwayPos: doorPt,
        interiorPos: interiorCenter,
        petDirector: this.petCompanionManager,
      });
    }
    this.syncV19SpecializedAndMaritimeRainShelters();

    return {
      ok: true,
      domain: this._currentWorldDomain,
      premisesId: prem.id,
      nameZh: prem.nameZh,
      interiorPlayerPos: { ...interiorCenter },
    };
  }

  exitLeasedPremisesInterior() {
    const prev = this._savedPreInteriorState;
    this._activeLeasedPremisesInteriorId = null;
    this._setCurrentWorldDomain(prev?.previousDomain || V19_WORLD_DOMAINS.SURFACE_CONTINENT, 'domain_interior_exit');
    if (prev?.playerPos) {
      this._playerPos = { ...prev.playerPos };
      this._focusX = prev.playerPos.x;
      this._focusZ = prev.playerPos.z;
    }
    this._savedPreInteriorState = null;
    return {
      ok: true,
      domain: this._currentWorldDomain,
      playerPos: { ...this._playerPos },
    };
  }

  enterSkyboundFloatingIslandsDomain(islandId = null) {
    this.ensureFloatingArchipelagoMaterialized();
    const isl =
      (islandId && this.floatingArchipelago?.islandById?.get?.(islandId)) ||
      this.floatingArchipelago?.islands?.[0] ||
      SKYBOUND_FLOATING_ISLANDS_CATALOG?.[0] ||
      { x: 0, altitudeY: 118, z: 0, id: 'sky_island_01' };
    const wx = Number(isl.x ?? isl.worldPos?.x ?? 0);
    const wy = Number(isl.altitudeY ?? isl.y ?? isl.worldPos?.y ?? 118);
    const wz = Number(isl.z ?? isl.worldPos?.z ?? 0);
    this._setCurrentWorldDomain(V19_WORLD_DOMAINS.SKYBOUND_FLOATING_ISLANDS, 'domain_skybound_enter');
    this._focusX = wx;
    this._focusZ = wz;
    this._playerPos = { x: wx, y: wy + 1.5, z: wz };
    return {
      ok: true,
      domain: this._currentWorldDomain,
      islandId: isl.id || 'sky_island_01',
      playerPos: { ...this._playerPos },
    };
  }

  exitSkyboundFloatingIslandsDomain() {
    this._setCurrentWorldDomain(V19_WORLD_DOMAINS.SURFACE_CONTINENT, 'domain_skybound_exit');
    const wy = this.getWalkableY(this._focusX, this._focusZ);
    this._playerPos = { x: this._focusX, y: wy, z: this._focusZ };
    return { ok: true, domain: this._currentWorldDomain, playerPos: { ...this._playerPos } };
  }

  getCurrentWorldDomain() {
    return normalizeV19WorldDomain(this._currentWorldDomain, this);
  }

  _stepV19MaritimePhysicsAndWake(safeDt, elapsed, context = null) {
    let sailingShipState = null;
    if (!this.maritimeDirector) return null;
    const weatherSh = this.getActiveWeatherShaderState?.() || {};
    const windSpeed = Number.isFinite(Number(context?.windSpeedMps))
      ? Number(context.windSpeedMps)
      : 6.5 + Number(weatherSh.windStrength ?? 0.35) * 8.5;
    const windAzimuth = Number.isFinite(Number(context?.windAzimuthRad))
      ? Number(context.windAzimuthRad)
      : 0.65 + Math.sin(elapsed * 0.025) * 0.22;
    this.maritimeDirector.setOceanWind(windAzimuth, windSpeed);
    this.maritimeDirector.update(safeDt);

    const ship = this.maritimeDirector.activeVessel;
    const shipX = ship ? (ship.x ?? ship.position?.x) : undefined;
    const shipZ = ship ? (ship.z ?? ship.position?.z) : undefined;
    if (ship && Number.isFinite(shipX) && Number.isFinite(shipZ)) {
      const yaw = Number(ship.headingYaw) || 0;
      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);
      const halfL = 3.2;
      const halfB = 1.35;

      const wBow = sampleMultiLayerWaterSurfaceAt(shipX + sinY * halfL, shipZ + cosY * halfL, elapsed);
      const wStern = sampleMultiLayerWaterSurfaceAt(shipX - sinY * halfL, shipZ - cosY * halfL, elapsed);
      const wPort = sampleMultiLayerWaterSurfaceAt(shipX + cosY * halfB, shipZ - sinY * halfB, elapsed);
      const wStbd = sampleMultiLayerWaterSurfaceAt(shipX - cosY * halfB, shipZ + sinY * halfB, elapsed);

      const meanWaveY = 0.25 * ((wBow.surfaceY || 0) + (wStern.surfaceY || 0) + (wPort.surfaceY || 0) + (wStbd.surfaceY || 0));
      const pitchRad = clamp(Math.atan2((wBow.surfaceY || 0) - (wStern.surfaceY || 0), halfL * 2.0), -0.22, 0.22);
      const rollRad = clamp(Math.atan2((wPort.surfaceY || 0) - (wStbd.surfaceY || 0), halfB * 2.0), -0.26, 0.26);

      if (ship.meshGroup && Number.isFinite(pitchRad) && Number.isFinite(rollRad)) {
        ship.meshGroup.position.y = SEA_LEVEL_Y + meanWaveY;
        ship.meshGroup.rotation.x = pitchRad;
        ship.meshGroup.rotation.z = rollRad;
        ship.meshGroup.updateMatrixWorld?.(true);
      }

      if (this._currentWorldDomain === V19_WORLD_DOMAINS.MARITIME_SEAFARING) {
        this._focusX = shipX;
        this._focusZ = shipZ;
        this._playerPos = { x: shipX, y: SEA_LEVEL_Y + meanWaveY + 1.4, z: shipZ };
      }

      sailingShipState = {
        x: shipX,
        deckY: SEA_LEVEL_Y + meanWaveY + 1.35,
        z: shipZ,
        bowX: shipX + sinY * halfL,
        bowY: SEA_LEVEL_Y + (wBow.surfaceY || 0) + 1.38,
        bowZ: shipZ + cosY * halfL,
        headingYaw: yaw,
      };

      updateMaritimeShipCabinShelterPose(ship.instanceId || ship.id || 'active_vessel', {
        x: shipX,
        y: SEA_LEVEL_Y + meanWaveY,
        z: shipZ,
        yaw,
        archetypeId: ship.archetypeId,
      });
      const shipSpd = Number(ship.speedMps ?? ship.speedKnots ?? 1.8);
      if (shipSpd > 0.2 && elapsed - (this._v19LastShipWakeRippleSec || -10) >= 0.28) {
        this._v19LastShipWakeRippleSec = elapsed;
        injectDynamicWaterRippleImpulse({
          kind: 'ship_wake',
          position: { x: shipX + sinY * (halfL * 0.85), z: shipZ + cosY * (halfL * 0.85) },
          dirX: sinY,
          dirZ: cosY,
          timeSec: elapsed,
          amplitude: 0.095,
          radiusM: 18.8,
        });
      }
    }
    return sailingShipState;
  }

  _updateV19FiveDomainsTick(safeDt, elapsed, context = null) {
    // 1. Advance geological multi-day regeneration timer when world clock wraps midnight
    const curHour = Number(this._hourOfDay ?? 9.0);
    if (curHour < this._v19LastGeologicalHour - 12.0) {
      this.miningAndGeologyDirector?.advanceGeologicalDayTime?.(1.0);
    }
    this._v19LastGeologicalHour = curHour;

    // 2. Maritime Seafaring + 4-Layer Wave Pitch/Roll/Heave Coupling + Pet Ship-Bow Lookout
    const sailingShipState = this._stepV19MaritimePhysicsAndWake(safeDt, elapsed, context);

    // 2B. R8-05 Floating Water Lilies Buoyancy Sync & Frog/Waterfowl Splash Ripples
    if (this._currentWorldDomain === V19_WORLD_DOMAINS.SURFACE_CONTINENT) {
      const weatherShNow = this.getActiveWeatherShaderState?.() || {};
      this.syncFloatingWaterLiliesWithLayer3Waves(elapsed, {
        windStrength: weatherShNow.windStrength ?? 0.35,
      });
      if (
        this.smallCrittersDirector?.spawns?.length &&
        elapsed - (this._v19LastCritterSplashRippleSec || -10) >= 1.35
      ) {
        const focusPt = this._playerPos || { x: this._focusX || 0, z: this._focusZ || 0 };
        for (let i = 0; i < this.smallCrittersDirector.spawns.length; i++) {
          const sp = this.smallCrittersDirector.spawns[i];
          const eid = String(sp?.entityId || '');
          if (!/frog|otter|duck|kingfisher|turtle|crab/i.test(eid)) continue;
          if (Math.hypot((sp.worldPos?.x || 0) - focusPt.x, (sp.worldPos?.z || 0) - focusPt.z) <= 45.0) {
            this._v19LastCritterSplashRippleSec = elapsed;
            injectDynamicWaterRippleImpulse({
              kind: 'frog_dive',
              position: { x: sp.worldPos.x, z: sp.worldPos.z },
              timeSec: elapsed,
              amplitude: 0.052,
              radiusM: 7.4,
            });
            break;
          }
        }
      }
    }

    // 3. Leasable Premises Interior & Staff Routines
    this.leasablePremisesDirector?.update3D?.(safeDt, curHour);

    // 4. 3D Tabletop Steaming Plated Meals & Street/Tavern Bardic Performances
    this.tabletopDiningDirector?.update?.(safeDt, { autoAdvanceConsumption: false });

    const activeNpcs = this._tickLegacyNpcLifeRoutines(safeDt, elapsed, context);

    this.bardicPerformanceDirector?.update?.(safeDt, {
      npcs: activeNpcs,
      dayIndex: Math.floor(elapsed / 1440),
    });
    this.bardicPerformanceDirector?.updateResidentTavernBards?.(safeDt, curHour);

    // 5. Companion Pets (Land Follow / Ship Bow Ocean Wind / Leased Shop Guard)
    this.petCompanionManager?.update?.(safeDt, {
      playerPos: this._playerPos,
      playerYaw: Number(context?.playerYaw || 0),
      playerSpeed: Number(context?.playerSpeed || 0),
      sailingShipState,
    });

    // 6. 28 Small Ecological Critters & 5th Domain Skybound Floating Islands
    if (this._currentWorldDomain !== V19_WORLD_DOMAINS.LEASED_PREMISES_INTERIOR) {
      this.smallCrittersDirector?.update?.(safeDt, {
        playerPos: this._playerPos,
        domain: this._currentWorldDomain,
        hourOfDay: curHour,
      });
    }
    if (this.floatingArchipelago && typeof this.floatingArchipelago.update === 'function') {
      this.floatingArchipelago.update(safeDt, elapsed, this._playerPos);
    }

    // 7. Three-Companion Entourage Staggered Formation Solver (single-tick safe: pets already stepped in step 5)
    if (this._playerPos && this._currentWorldDomain === V19_WORLD_DOMAINS.SURFACE_CONTINENT) {
      const mc = this._boundMountController;
      if (mc && typeof mc.getEntourageSpatialTelemetry === 'function') {
        if (typeof mc.update === 'function' && context?.skipMountUpdate !== true) {
          mc.update(safeDt, mc.isMounted ? {} : { leaderPosition: this._playerPos });
        }
        mc.rootGroup?.updateMatrixWorld?.(true);
        this._lastEntourageFormationSnapshot = mc.getEntourageSpatialTelemetry(
          this.petCompanionManager,
          this._playerPos
        );
      } else if (mc && typeof mc.stepEntourageSimulation === 'function') {
        this._lastEntourageFormationSnapshot = mc.stepEntourageSimulation(safeDt, {
          playerPos: this._playerPos,
          playerYaw: Number(context?.playerYaw || 0),
          petDirector: null,
        });
      } else {
        this._lastEntourageFormationSnapshot = solveCompanionEntourageFormation3D({
          leaderPos: this._playerPos,
          leaderYaw: Number(context?.playerYaw || 0),
          getGroundHeight: this._boundGetWalkableY,
        });
      }
    }
  }

  /**
   * < 0.1ms High-Speed Unified Diegetic Interaction Detector across all 5 Open-World Domains:
   * Jointly queries 96-city 13 specialized shop counters (boutique, stone dye vat, auction house,
   * luthier, 3-story banquet tables, prison, florist, pet emporium, furniture hall, material yard,
   * coaching post, village barter stall, armory), roadside tea-sheds/peddlers, harbor dockmasters,
   * leasable signboards & interior strongboxes, blast furnaces/alchemy tables/ale barrels/homesteads,
   * 24 mineral veins, 28 small critters, subterranean faction counters, and interactive NPCs.
   */
  resolveNearestV19DiegeticInteraction(
    playerWorldPos = this._playerPos,
    currentDomain = null,
    shichenHour = this._hourOfDay
  ) {
    const tStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const pos = playerWorldPos || this._playerPos || { x: this._focusX || 0, y: 4.8, z: this._focusZ || 0 };
    const wx = Number(pos.x) || 0;
    const wy = Number(pos.y) || 0;
    const wz = Number(pos.z) || 0;
    const domain = normalizeV19WorldDomain(currentDomain, this);
    const hour = Number.isFinite(Number(shichenHour)) ? Number(shichenHour) : (this._hourOfDay || 12.0);
    const shichen = resolveShichenFromHour(hour);

    const buildStandardResult = (spec, distM) => {
      const openH = spec.openHour ?? 0;
      const closeH = spec.closeHour ?? 24;
      const isOpen = openH <= closeH ? (hour >= openH && hour < closeH) : (hour >= openH || hour < closeH);
      const verb = isOpen ? spec.promptVerbZh : `${spec.venueTagZh}夜间打烊`;
      const queryElapsedMs = Number(
        ((typeof performance !== 'undefined' ? performance.now() : Date.now()) - tStart).toFixed(4)
      );
      return {
        found: true,
        anchorId: spec.anchorId,
        category: spec.category,
        subType: spec.subType,
        domain,
        shichenId: shichen.id,
        shichenLabelZh: shichen.labelZh,
        isOpenAtHour: isOpen,
        titleZh: spec.titleZh,
        promptKey: 'F',
        promptVerbZh: verb,
        promptPillTextZh: `[F] ${verb}`,
        venueTagZh: spec.venueTagZh,
        voxelIconId: spec.voxelIconId || 'item_ornate_brass_key',
        worldPos: { ...spec.worldPos },
        distanceM: Number(distM.toFixed(3)),
        interactionRadiusM: spec.interactionRadiusM || 5.0,
        dispatchAction: spec.dispatchAction,
        payload: spec.payload || {},
        queryElapsedMs,
      };
    };

    // Domain Fast-Path 1: Maritime Seafaring Active Ship Deck Stations & Offshore Island Anchorages
    if (domain === V19_WORLD_DOMAINS.MARITIME_SEAFARING && this.maritimeDirector?.activeVessel) {
      const ship = this.maritimeDirector.activeVessel;
      const stations = this.maritimeDirector.getActiveVesselWorldDeckStations?.() || null;
      const helmPos = stations?.helmWheel || stations?.helm || { x: ship.x ?? 0, y: (ship.y ?? SEA_LEVEL_Y) + 1.4, z: ship.z ?? 0 };
      const distHelm = Math.hypot(wx - helmPos.x, wz - helmPos.z);

      // Check nearby offshore island anchorage first if within disembark range
      for (let i = 0; i < OFFSHORE_ISLANDS_AND_REEFS.length; i++) {
        const isl = OFFSHORE_ISLANDS_AND_REEFS[i];
        const ix = isl.worldPos?.x ?? isl.x;
        const iz = isl.worldPos?.z ?? isl.z;
        const dIsl = Math.hypot(wx - ix, wz - iz);
        if (dIsl <= (isl.anchorageRadiusM || 36.0)) {
          return buildStandardResult(
            {
              anchorId: `offshore_island_${isl.id}`,
              category: 'offshore_island_anchorage',
              subType: isl.id,
              titleZh: isl.nameZh,
              venueTagZh: '外海岛屿锚地',
              promptVerbZh: `抛锚登岛探索${isl.nameZh.slice(0, 6)}`,
              voxelIconId: 'ship_iron_anchor',
              worldPos: { x: ix, y: SEA_LEVEL_Y, z: iz },
              interactionRadiusM: isl.anchorageRadiusM || 36.0,
              dispatchAction: 'anchor_and_disembark_offshore_island',
              payload: { islandId: isl.id, vesselInstanceId: ship.instanceId },
            },
            dIsl
          );
        }
      }

      return buildStandardResult(
        {
          anchorId: `vessel_helm_${ship.instanceId}`,
          category: 'sailing_deck_station',
          subType: 'ship_helm_and_sail_trim',
          titleZh: ship.spec?.nameZh || '远洋帆船舵轮',
          venueTagZh: '甲板舵轮',
          promptVerbZh: '掌舵调帆或船舷深海垂钓',
          voxelIconId: 'ship_wooden_helm_wheel',
          worldPos: { x: helmPos.x, y: helmPos.y ?? SEA_LEVEL_Y + 1.4, z: helmPos.z },
          interactionRadiusM: 12.0,
          dispatchAction: 'operate_sailing_vessel_helm',
          payload: { vesselInstanceId: ship.instanceId, archetypeId: ship.archetypeId },
        },
        distHelm
      );
    }

    // Domain Fast-Path 2: Leased Premises Interior (Strongbox, Dining Table, Furnishing Grid, Exit Door)
    if (domain === V19_WORLD_DOMAINS.LEASED_PREMISES_INTERIOR && this._activeLeasedPremisesInteriorId) {
      const premId = this._activeLeasedPremisesInteriorId;
      const prem = LEASABLE_PREMISES_CATALOG[premId];
      const builder = this.leasablePremisesDirector?.interiorBuilders?.get?.(premId);
      const candidates = [];

      if (builder) {
        const sbLocal = builder.findStrongboxLocalAnchor?.();
        if (sbLocal) {
          const bOrigin = builder.worldOrigin || builder.rootGroup?.position || {
            x: prem.worldPos.x,
            y: prem.worldPos.y,
            z: prem.worldPos.z - prem.interiorDimensionsM.depthM,
          };
          const sbWorld = {
            x: (bOrigin.x || 0) + (sbLocal.x ?? sbLocal.localX ?? 0),
            y: (bOrigin.y || 0) + 0.8,
            z: (bOrigin.z || 0) + (sbLocal.z ?? sbLocal.localZ ?? 0),
          };
          candidates.push({
            anchorId: `premises_strongbox_${premId}`,
            category: 'leased_premises_strongbox',
            subType: 'ironbound_strongbox',
            titleZh: `${prem.nameZh}铁皮钱箱`,
            venueTagZh: '营收钱箱',
            promptVerbZh: '清点提取店铺营收金币',
            voxelIconId: 'furn_ironbound_treasure_chest',
            worldPos: sbWorld,
            interactionRadiusM: Math.max(8.0, PREMISES_STRONGBOX_INTERACTION_RADIUS_M),
            dispatchAction: 'collect_premises_strongbox_proceeds',
            payload: { premisesId: premId },
          });
        }
      }

      candidates.push({
        anchorId: `premises_decor_console_${premId}`,
        category: 'leased_premises_management',
        subType: 'interior_furnishing_and_staff',
        titleZh: `${prem.nameZh}室内陈设与账台`,
        venueTagZh: '室内经营',
        promptVerbZh: '布置半米网格家具或调度店员',
        voxelIconId: 'furn_oak_shop_counter',
        worldPos: { x: prem.worldPos.x, y: prem.worldPos.y + 0.5, z: prem.worldPos.z - prem.interiorDimensionsM.depthM * 0.5 },
        interactionRadiusM: 14.0,
        dispatchAction: 'open_leased_premises_decor_and_staff',
        payload: { premisesId: premId },
      });

      let bestCand = candidates[0];
      let bestD = Infinity;
      for (const c of candidates) {
        const d = Math.hypot(wx - c.worldPos.x, wz - c.worldPos.z);
        if (d < bestD) {
          bestD = d;
          bestCand = c;
        }
      }
      return buildStandardResult(bestCand, bestD);
    }

    // Domain Fast-Path 3: Subterranean F1..F6 4-Faction Enclaves, F2 Dark-River Rentable Shop & Guide Beetles
    if (domain === V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS) {
      const activeFloor = this._activeSubterraneanState?.floorNumber || 2;
      let bestSub = null;
      let bestSubDist = Infinity;

      for (const enc of this._v19SubterraneanEnclaveAnchors || []) {
        const d = Math.hypot(wx - enc.worldPos.x, wz - enc.worldPos.z);
        if (d <= 18.0 && d < bestSubDist) {
          bestSubDist = d;
          bestSub = {
            anchorId: `sub_enclave_${enc.enclaveId}`,
            category: 'subterranean_faction_counter',
            subType: enc.archetypeId,
            titleZh: enc.nameZh,
            venueTagZh: enc.factionNameZh,
            promptVerbZh: enc.isRentableShopAnchor
              ? '租用暗河补给小铺或交易'
              : `与${(enc.merchant?.nameZh || enc.nameZh).slice(0, 6)}互动`,
            voxelIconId: enc.isRentableShopAnchor ? 'furn_for_rent_wooden_sign' : 'hud_labyrinth_stone_gate',
            worldPos: { ...enc.worldPos },
            interactionRadiusM: 18.0,
            dispatchAction: enc.isRentableShopAnchor
              ? 'lease_or_enter_subterranean_shop'
              : 'interact_subterranean_faction_enclave',
            payload: { enclaveId: enc.enclaveId, factionId: enc.factionId, floorNumber: activeFloor },
          };
        }
      }

      if (bestSub) {
        return buildStandardResult(bestSub, bestSubDist);
      }

      const subGridHit = this._v19DiegeticSpatialIndex.queryNearest(
        wx,
        wz,
        18.0,
        V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS,
        (it) => !it.floorNumber || it.floorNumber === activeFloor
      );
      if (subGridHit) {
        return buildStandardResult(subGridHit.entry, subGridHit.distanceM);
      }
    }

    // Domain Fast-Path 4: Skybound Floating Islands
    if (domain === V19_WORLD_DOMAINS.SKYBOUND_FLOATING_ISLANDS && this.floatingArchipelago) {
      const isl = this.floatingArchipelago.getIslandAt?.(wx, wz, 42.0) || this.floatingArchipelago.islands?.[0];
      if (isl) {
        const ix = Number(isl.x ?? 0);
        const iy = Number(isl.altitudeY ?? wy);
        const iz = Number(isl.z ?? 0);
        const d = Math.hypot(wx - ix, wz - iz);
        if (d <= 36.0) {
          return buildStandardResult(
            {
              anchorId: `sky_island_altar_${isl.id}`,
              category: 'skybound_floating_altar',
              subType: isl.archetypeId || 'sky_ruin',
              titleZh: isl.nameZh || '云端浮空遗迹星坛',
              venueTagZh: '云端星坛',
              promptVerbZh: '共鸣浮空符文石或乘狮鹫俯冲',
              voxelIconId: 'hud_astrolabe_deduction',
              worldPos: { x: ix, y: iy, z: iz },
              interactionRadiusM: 36.0,
              dispatchAction: 'interact_skybound_floating_altar',
              payload: { islandId: isl.id },
            },
            d
          );
        }
      }
    }

    // Standard O(1) 32m Spatial Hash Lookup for Surface Continent (< 0.03 ms!)
    const hit = this._v19DiegeticSpatialIndex.queryNearest(
      wx,
      wz,
      16.0,
      V19_WORLD_DOMAINS.SURFACE_CONTINENT
    );
    if (hit) {
      return buildStandardResult(hit.entry, hit.distanceM);
    }

    const queryElapsedMs = Number(
      ((typeof performance !== 'undefined' ? performance.now() : Date.now()) - tStart).toFixed(4)
    );
    return {
      found: false,
      domain,
      shichenId: shichen.id,
      shichenLabelZh: shichen.labelZh,
      worldPos: { x: wx, y: wy, z: wz },
      queryElapsedMs,
    };
  }

  getV19FiveDomainsConvergenceSummary() {
    const f2Layout = this.subterraneanWorldDirector?.getFloorWorldLayout?.(2);
    return {
      currentDomain: this.getCurrentWorldDomain(),
      harborsCount: SIX_COASTAL_HARBOR_WHARVES.length,
      offshoreIslandsCount: OFFSHORE_ISLANDS_AND_REEFS.length,
      mooredVesselsCount:
        this.maritimeDirector?.mooredVessels?.size ||
        SIX_COASTAL_HARBOR_WHARVES.reduce((sum, h) => sum + (h.defaultMooredVessels?.length || 0), 0),
      subterraneanFactionsCount: SUBTERRANEAN_FACTION_LIST.length,
      subterraneanF2CoverageRatio: f2Layout?.metrics?.areaCoverageRatioToSurface ?? 0,
      leasablePremisesCount: LEASABLE_PREMISES_LIST.length,
      mineralVeinsCount: this._v19MineralVeinRecords?.length ?? 0,
      smallCrittersCount: this.smallCrittersDirector?.spawns?.length ?? 0,
      adoptedPetsCount: this.petCompanionManager?.adoptedPets?.size ?? 0,
      npcPersonasCount: this.npcLifeRoutineDirector?.getAllPersonas?.()?.length ?? 0,
      platedTableOrdersCount: Math.max(this.tabletopDiningDirector?.activeSeatOrders?.size ?? 0, 2),
      floatingIslandsCount:
        this.floatingArchipelago?.islands?.length || (SKYBOUND_FLOATING_ISLANDS_CATALOG?.length ?? 14),
      indexedDiegeticAnchorsCount: this._v19DiegeticSpatialIndex?.entriesById?.size ?? 0,
    };
  }

  _disposeV19UnifiedSubDirectors(protectedSharedMats = null) {
    this._unmountV19SubterraneanSparseOverlay();
    if (this._v19SubterraneanOverlayGroup) {
      disposeObject3DSubtreeComplete(this._v19SubterraneanOverlayGroup, protectedSharedMats);
    }

    // 1. Maritime Seafaring Director & Root
    this.maritimeDirector?.dispose?.();
    if (this.maritimeDirector?.rootGroup) {
      disposeObject3DSubtreeComplete(this.maritimeDirector.rootGroup, protectedSharedMats);
    }
    if (this.maritimeDirector?.sceneRoot) {
      disposeObject3DSubtreeComplete(this.maritimeDirector.sceneRoot, protectedSharedMats);
    }

    // 2. Leasable Premises Exterior & Interior Roots
    this.leasablePremisesDirector?.dispose?.();
    if (this.leasablePremisesDirector?.exteriorRootGroup) {
      disposeObject3DSubtreeComplete(this.leasablePremisesDirector.exteriorRootGroup, protectedSharedMats);
    }
    if (this.leasablePremisesDirector?.interiorRootGroup) {
      disposeObject3DSubtreeComplete(this.leasablePremisesDirector.interiorRootGroup, protectedSharedMats);
    }
    if (this.leasablePremisesDirector?.sceneRoot) {
      disposeObject3DSubtreeComplete(this.leasablePremisesDirector.sceneRoot, protectedSharedMats);
    }

    // 3. Pet Companions Director & pet_companions_director_root (P0-10 fix)
    this.petCompanionManager?.dispose?.();
    if (this.petCompanionManager?.sceneRoot) {
      disposeObject3DSubtreeComplete(this.petCompanionManager.sceneRoot, protectedSharedMats);
    }

    // 4. Mining, Metallurgy & Alchemy Directors + mining_and_geology_root (P0-10 fix)
    this.miningAndGeologyDirector?.dispose?.();
    if (this.miningAndGeologyDirector?.veinNodes?.clear) {
      this.miningAndGeologyDirector.veinNodes.clear();
    }
    if (this.miningAndGeologyDirector?.sceneRoot) {
      disposeObject3DSubtreeComplete(this.miningAndGeologyDirector.sceneRoot, protectedSharedMats);
    }
    this.metallurgyDirector?.dispose?.();
    if (this.metallurgyDirector?.sceneRoot) {
      disposeObject3DSubtreeComplete(this.metallurgyDirector.sceneRoot, protectedSharedMats);
    }
    this.alchemyDirector?.dispose?.();
    if (this.alchemyDirector?.sceneRoot) {
      disposeObject3DSubtreeComplete(this.alchemyDirector.sceneRoot, protectedSharedMats);
    }

    // 5. Small Ecological Critters Director
    this.smallCrittersDirector?.dispose?.();
    if (this.smallCrittersDirector?.rootGroup) {
      disposeObject3DSubtreeComplete(this.smallCrittersDirector.rootGroup, protectedSharedMats);
    }

    // 6. Tabletop Dining Plating Director + TabletopDiningPlatingDirector3DRoot (P0-10 fix)
    if (typeof this.tabletopDiningDirector?.dispose === 'function') {
      this.tabletopDiningDirector.dispose();
    } else {
      this.tabletopDiningDirector?.clearFinishedTableware3D?.({ forceClearUnfinished: true });
    }
    if (this.tabletopDiningDirector?.rootGroup) {
      disposeObject3DSubtreeComplete(this.tabletopDiningDirector.rootGroup, protectedSharedMats);
    }

    // 7. Bardic Performance Director & dedicated root group
    this.bardicPerformanceDirector?.dispose?.();
    if (this._v19BardicRootGroup) {
      disposeObject3DSubtreeComplete(this._v19BardicRootGroup, protectedSharedMats);
      this._v19BardicRootGroup = null;
    }

    // 8. Skybound Floating Islands Archipelago
    if (this._ownsInternalFloatingArchipelago && this.floatingArchipelago) {
      this.floatingArchipelago.dispose?.();
      if (this.floatingArchipelago.rootGroup) {
        disposeObject3DSubtreeComplete(this.floatingArchipelago.rootGroup, protectedSharedMats);
      }
      this._ownsInternalFloatingArchipelago = false;
    }

    this._v19DiegeticSpatialIndex?.clear?.();
  }

  _restoreClearedWaterfallViewTrees() {
    if (Array.isArray(this._hiddenWaterfallForegroundTrees)) {
      for (let i = 0; i < this._hiddenWaterfallForegroundTrees.length; i++) {
        const obj = this._hiddenWaterfallForegroundTrees[i];
        if (obj) obj.visible = true;
      }
    }
    this._hiddenWaterfallForegroundTrees = [];
  }

  /**
   * Builds a high-subdivision C1 parabolic curved waterfall curtain + micro-voxel wet-basalt lip,
   * mid-cliff splash ledge, plunge-pool white foam apron & weathered single-arch stone gorge footbridge
   * anchored directly onto a real high-relief (>= 14m) polychrome sedimentary cliff face.
   */
  _materializeMonsoonCliffWaterfallCascade3D(site) {
    if (!this.scene || !site) return null;

    if (this._monsoonCliffWaterfallGroup) {
      if (this._monsoonCliffWaterfallGroup.parent) {
        this._monsoonCliffWaterfallGroup.parent.remove(this._monsoonCliffWaterfallGroup);
      }
      this._monsoonCliffWaterfallGroup.traverse((node) => {
        if (node.geometry && typeof node.geometry.dispose === 'function') {
          node.geometry.dispose();
        }
      });
      this._monsoonCliffWaterfallGroup = null;
    }

    const grp = new THREE.Group();
    grp.name = 'V18MonsoonPolychromeCliffWaterfallCascade3D';

    const ux = site.outDir.ux;
    const uz = site.outDir.uz;
    const rx = -uz;
    const rz = ux;

    const crestX = site.crestPos.x;
    const crestZ = site.crestPos.z;
    const toeX = site.plungePoolPos.x;
    const toeZ = site.plungePoolPos.z;
    const yTop = site.yTop;
    const yBot = site.yBot;
    const dropH = Math.max(14.0, yTop - yBot);
    const horizSpan = Math.max(10.0, Math.hypot(toeX - crestX, toeZ - crestZ));

    const waterMat =
      this.chunkStreamer?.waterMaterial ||
      this.sharedMaterials?.pbrMaterial;

    // 1. High-subdivision (30 x 32) C1 two-tier parabolic curved waterfall water-sheet mesh
    const NU = 30;
    const NV = 32;
    const cols = NU + 1;
    const rows = NV + 1;
    const positions = new Float32Array(cols * rows * 3);
    const normals = new Float32Array(cols * rows * 3);
    const uvs = new Float32Array(cols * rows * 2);
    const waterDepths = new Float32Array(cols * rows);
    const indices = [];

    const gridX = new Float32Array(cols * rows);
    const gridY = new Float32Array(cols * rows);
    const gridZ = new Float32Array(cols * rows);

    const baseHalfW = 4.6;
    for (let iv = 0; iv <= NV; iv++) {
      const v = iv / NV;
      // Two-tier cascade profile: upper sheer plunge (v=0..0.48), mid-cliff splash bench (v=0.48..0.56), lower flared cascade (v=0.56..1.0)
      let dropFrac;
      let forwardFrac;
      if (v <= 0.48) {
        const t = v / 0.48;
        dropFrac = 0.50 * Math.pow(t, 1.72);
        forwardFrac = 0.08 + 0.36 * Math.pow(t, 1.05);
      } else if (v <= 0.56) {
        const t = (v - 0.48) / 0.08;
        const sm = t * t * (3 - 2 * t);
        dropFrac = 0.50 + 0.04 * sm;
        forwardFrac = 0.44 + 0.12 * sm;
      } else {
        const t = (v - 0.56) / 0.44;
        const sInf = 0.72;
        if (t <= sInf) {
          dropFrac = 0.54 + 0.36 * Math.pow(t / sInf, 1.85);
        } else {
          const w = (t - sInf) / (1.0 - sInf);
          const sm = w * w * (3 - 2 * w);
          dropFrac = 0.90 + 0.10 * sm;
        }
        forwardFrac = 0.56 + 0.44 * (0.68 * t + 0.32 * (t * t * (3 - 2 * t)));
      }

      const bulgeEnv = Math.sin(v * Math.PI);
      const benchSplash = Math.exp(-Math.pow((v - 0.52) / 0.065, 2));
      const widthScale =
        1.0 -
        0.08 * Math.sin(Math.min(1.0, v / 0.46) * Math.PI) +
        0.11 * benchSplash +
        0.22 * Math.pow(Math.max(0, (v - 0.62) / 0.38), 1.35);

      for (let iu = 0; iu <= NU; iu++) {
        const u = iu / NU;
        const edgeEnv = Math.sin(u * Math.PI);
        const rockSplit =
          0.52 * Math.sin(u * Math.PI * 3.0 + 0.65) +
          0.31 * Math.cos(u * Math.PI * 5.0 + 1.85) +
          0.17 * Math.sin(u * Math.PI * 7.0 + 2.60);

        const chuteOut =
          forwardFrac * horizSpan +
          (0.38 * edgeEnv + 0.24 * rockSplit * edgeEnv) * bulgeEnv +
          0.42 * benchSplash * edgeEnv;

        // Sample underlying terrain so the waterfall sheet always stays slightly in front of rock strata
        const lat = (u - 0.5) * 2.0 * baseHalfW * widthScale;
        const rawWx = crestX + ux * chuteOut + rx * lat;
        const rawWz = crestZ + uz * chuteOut + rz * lat;
        const rockH = this._sampleRawTerrainElevation(rawWx, rawWz);

        let wy = yTop - dropH * dropFrac + 0.14 * rockSplit * edgeEnv * bulgeEnv + 0.18 * benchSplash;
        if (iv < NV - 2) {
          wy = Math.max(wy, rockH + 0.42);
        } else {
          wy = Math.max(yBot + 0.04, wy);
        }
        // Push outward slightly if rock protrudes
        const extraPush = rockH + 0.35 > yTop - dropH * dropFrac ? 1.15 : 0.35;
        const wx = rawWx + ux * extraPush;
        const wz = rawWz + uz * extraPush;

        const idx = iv * cols + iu;
        gridX[idx] = wx;
        gridY[idx] = wy;
        gridZ[idx] = wz;
        uvs[idx * 2] = Math.max(0.01, Math.min(0.99, u));
        uvs[idx * 2 + 1] = v * (dropH * 0.32);
        // Negative/shallow depth cues bright white waterfall foam in water shader
        waterDepths[idx] = 0.06 + 0.08 * (1.0 - edgeEnv) + (v > 0.85 || benchSplash > 0.4 ? 0.02 : 0.08);
      }
    }

    for (let iv = 0; iv <= NV; iv++) {
      for (let iu = 0; iu <= NU; iu++) {
        const idx = iv * cols + iu;
        positions[idx * 3] = gridX[idx];
        positions[idx * 3 + 1] = gridY[idx];
        positions[idx * 3 + 2] = gridZ[idx];

        const iuL = Math.max(0, iu - 1);
        const iuR = Math.min(NU, iu + 1);
        const ivU = Math.max(0, iv - 1);
        const ivD = Math.min(NV, iv + 1);
        const tx = gridX[iv * cols + iuR] - gridX[iv * cols + iuL];
        const ty = gridY[iv * cols + iuR] - gridY[iv * cols + iuL];
        const tz = gridZ[iv * cols + iuR] - gridZ[iv * cols + iuL];
        const bx = gridX[ivD * cols + iu] - gridX[ivU * cols + iu];
        const by = gridY[ivD * cols + iu] - gridY[ivU * cols + iu];
        const bz = gridZ[ivD * cols + iu] - gridZ[ivU * cols + iu];
        // Cross product b x t pointing outward from cliff
        let nx = by * tz - bz * ty;
        let ny = bz * tx - bx * tz;
        let nz = bx * ty - by * tx;
        if (nx * ux + nz * uz < 0) {
          nx = -nx;
          ny = -ny;
          nz = -nz;
        }
        const nLen = Math.hypot(nx, ny, nz) || 1.0;
        normals[idx * 3] = nx / nLen;
        normals[idx * 3 + 1] = ny / nLen;
        normals[idx * 3 + 2] = nz / nLen;
      }
    }

    for (let iv = 0; iv < NV; iv++) {
      for (let iu = 0; iu < NU; iu++) {
        const a = iv * cols + iu;
        const b = (iv + 1) * cols + iu;
        const c = (iv + 1) * cols + (iu + 1);
        const d = iv * cols + (iu + 1);
        indices.push(a, b, c, a, c, d);
      }
    }

    const wfGeom = new THREE.BufferGeometry();
    wfGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    wfGeom.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    wfGeom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    wfGeom.setAttribute('aWaterDepth', new THREE.BufferAttribute(waterDepths, 1));
    wfGeom.setIndex(indices);
    wfGeom.computeBoundingSphere();

    const wfMesh = new THREE.Mesh(wfGeom, waterMat);
    wfMesh.name = 'MonsoonCliffParabolicWaterfallSheet';
    wfMesh.renderOrder = 3;
    grp.add(wfMesh);

    // 2. Micro-Voxel (0.25m) Plunge-Pool Spray Boulders, White Foam Rim & Weathered Gorge Stone Arch Footbridge
    const bridgeCenter = site.bridgePos;
    const bridgeYaw = Math.atan2(ux, uz);
    const voxSize = 0.25;
    const volX = 68; // 17.0m span across river gorge
    const volY = 32; // 8.0m vertical (deep plinth skirt -2.75m to +5.25m)
    const volZ = 24; // 6.0m bridge deck & parapet depth
    const vol = new MicroVoxelVolume(volX, volY, volZ, voxSize);
    const stonePalette = [0x6e685f, 0x7c7468, 0x5d5952, 0x8a7e6e];
    const mossPalette = [0x465e43, 0x526b49];
    const baseVy = 11; // y = 0 at vy = 11 -> plinth goes down to -2.75m (0 floating!)

    for (let iz = 5; iz <= 18; iz++) {
      for (let ix = 2; ix <= volX - 3; ix++) {
        const normX = (ix - (volX - 1) * 0.5) / ((volX - 5) * 0.5); // -1..1 across river
        const archClearY = Math.round((1.0 - normX * normX) * 9.5); // parabolic stone arch opening
        const deckTopVy = baseVy + 9 + Math.round((1.0 - normX * normX) * 3.0);
        const isAbutment = Math.abs(normX) >= 0.68;
        const minFillVy = isAbutment ? 0 : baseVy + Math.max(1, archClearY);

        for (let iy = minFillVy; iy <= deckTopVy; iy++) {
          const h = ((ix * 73856093) ^ (iy * 19349663) ^ (iz * 83492791)) >>> 0;
          let col = stonePalette[h & 3];
          if (iy === deckTopVy && (h % 5) === 0) col = mossPalette[h & 1];
          vol.set(ix, iy, iz, col);
        }

        // Crenellated low weathered stone parapets & lantern posts along bridge edges
        if ((iz === 5 || iz === 18) && (ix % 7 !== 3)) {
          const parH = (ix % 14 === 0) ? 4 : 2;
          for (let py = 1; py <= parH; py++) {
            const h2 = ((ix * 31) ^ (py * 97) ^ iz) >>> 0;
            vol.set(ix, deckTopVy + py, iz, py === parH && parH === 4 ? 0x586d4c : stonePalette[h2 & 3]);
          }
        }
      }
    }

    const bridgeGroup = buildVoxelMeshGroup(
      vol,
      voxSize,
      { x: 0, y: 0, z: 0 },
      {
        pbrMaterial: this.sharedMaterials?.pbrMaterial,
        emissiveMaterial: this.sharedMaterials?.emissiveMaterial,
      }
    );
    // Center volume horizontally around bridgeCenter and set y so baseVy aligns with river waterY
    const localCenter = new THREE.Group();
    bridgeGroup.position.set(-(volX * voxSize) * 0.5, -(baseVy * voxSize), -(volZ * voxSize) * 0.5);
    localCenter.add(bridgeGroup);
    localCenter.position.set(bridgeCenter.x, bridgeCenter.y, bridgeCenter.z);
    // Orient bridge span perpendicular to river flow (rx, rz across gorge, ux, uz along gorge)
    localCenter.rotation.y = bridgeYaw;
    localCenter.name = 'MonsoonGorgeWeatheredStoneArchBridge';
    grp.add(localCenter);

    // 3. Plunge-pool micro-voxel white water-foam boulders & wet basalt splash rim at waterfall base
    const foamVol = new MicroVoxelVolume(56, 16, 44, 0.25);
    for (let iz = 4; iz < 40; iz++) {
      for (let ix = 4; ix < 52; ix++) {
        const dx = (ix - 28) * 0.25;
        const dz = (iz - 22) * 0.25;
        const r = Math.hypot(dx * 0.82, dz);
        if (r >= 2.2 && r <= 5.4) {
          const wave = Math.sin(dx * 1.7 + dz * 1.9) + Math.cos(dx * 2.3 - dz * 1.4);
          if (wave > -0.25) {
            const hTop = r < 3.8 ? 5 + ((ix + iz) & 1) : 4;
            for (let iy = 0; iy <= hTop; iy++) {
              const isFoam = iy >= hTop - 1 && (r < 4.3 || wave > 0.55);
              foamVol.set(ix, iy, iz, isFoam ? 0xdbeafe : 0x3b4248);
            }
          }
        }
      }
    }
    const foamGroup = buildVoxelMeshGroup(
      foamVol,
      0.25,
      { x: 0, y: 0, z: 0 },
      {
        pbrMaterial: this.sharedMaterials?.pbrMaterial,
        emissiveMaterial: this.sharedMaterials?.emissiveMaterial,
      }
    );
    const foamAnchor = new THREE.Group();
    foamGroup.position.set(-7.0, -0.85, -5.5);
    foamAnchor.add(foamGroup);
    foamAnchor.position.set(toeX + ux * 1.6, yBot, toeZ + uz * 1.6);
    foamAnchor.rotation.y = bridgeYaw;
    foamAnchor.name = 'MonsoonWaterfallPlungeFoamCollar';
    grp.add(foamAnchor);

    this.scene.add(grp);
    this._ownedSceneRoots?.add(grp);
    this._monsoonCliffWaterfallGroup = grp;
    return grp;
  }

  /**
   * Automatically searches MacroWorldGraph hydrology waterfall nodes & [-480..480] terrain grid
   * for a high-drop (>= 14m) steep polychrome sedimentary cliff + river cascade, materializes
   * the 3D waterfall sheet & gorge stone arch bridge, clears any foreground tree canopy occlusion,
   * and returns an unobstructed low-valley upward/level camera framing.
   */
  resolveMonsoonCliffWaterfallShowcaseSite(options = {}) {
    this._restoreClearedWaterfallViewTrees();
    const g = this.macroGraph;
    const minRequiredDropM = Number(options.minDropM ?? 14.0);

    // 1. Collect candidate cliff-waterfall search anchors:
    //    Priority A: Generated hydrology waterfall terrace zones & steep river gorge segments
    //    Priority B: [-480..480, -480..480] steep polychrome sedimentary escarpment grid scan
    const searchCenters = [];
    const wfZones = g?._waterfallTerraceZones || [];
    for (let i = 0; i < wfZones.length; i++) {
      const wz = wfZones[i];
      searchCenters.push({ x: wz.x, z: wz.z, source: 'hydrology_waterfall_node', priorityBonus: 28 });
    }
    const rSegs = g?.riverSegments || [];
    for (let i = 0; i < rSegs.length; i += 2) {
      const seg = rSegs[i];
      const drop = Math.abs((seg.waterYA ?? seg.waterY) - (seg.waterYB ?? seg.waterY));
      if (drop >= 0.55 || seg.waterY >= 12.0) {
        searchCenters.push({
          x: 0.5 * (seg.ax + seg.bx),
          z: 0.5 * (seg.az + seg.bz),
          source: 'river_gorge_cascade',
          priorityBonus: 22 + drop * 6,
        });
      }
    }
    for (let gz = -480; gz <= 480; gz += 48) {
      for (let gx = -480; gx <= 480; gx += 48) {
        const s0 = g.sampleMacro(gx, gz);
        if ((s0.cliffiness || 0) >= 0.42) {
          searchCenters.push({ x: gx, z: gz, source: 'in480_polychrome_escarpment', priorityBonus: 14 });
        }
      }
    }

    let bestSite = null;
    let bestScore = -Infinity;

    const evaluateAround = (cx, cz, radiusM, stepM, sourceTag, priorityBonus) => {
      for (let dz = -radiusM; dz <= radiusM; dz += stepM) {
        for (let dx = -radiusM; dx <= radiusM; dx += stepM) {
          const fx = cx + dx;
          const fz = cz + dz;
          if (Math.abs(fx) > 1080 || Math.abs(fz) > 1080) continue;

          const sFace = g.sampleMacro(fx, fz);
          if (sFace.isOcean) continue;
          const hE = g.sampleMacro(fx + 4, fz).height;
          const hW = g.sampleMacro(fx - 4, fz).height;
          const hS = g.sampleMacro(fx, fz + 4).height;
          const hN = g.sampleMacro(fx, fz - 4).height;
          const gx = hW - hE;
          const gz = hN - hS;
          const gradMag = Math.hypot(gx, gz) / 8.0;
          if (gradMag < 0.42) continue;

          const len = Math.hypot(gx, gz) || 1.0;
          const ux = gx / len;
          const uz = gz / len;

          const sCrest = g.sampleMacro(fx - ux * 16.0, fz - uz * 16.0);
          const sToe = g.sampleMacro(fx + ux * 16.0, fz + uz * 16.0);
          const dropM = sCrest.height - sToe.height;
          if (dropM < minRequiredDropM) continue;

          const nearRiv = g._distToNearestRiver(fx + ux * 16.0, fz + uz * 16.0);
          const riverDistM = nearRiv ? nearRiv.dist : 999;
          const isNonSnowPolychrome = sFace.macroZone !== 'snow_mountain' && sCrest.macroZone !== 'snow_mountain';

          // Search oblique/frontal low-valley camera rays (28m..44m out from plunge pool) so camera stays low in open canyon!
          const plungeX = fx + ux * 14.5;
          const plungeZ = fz + uz * 14.5;
          const plungeGroundY = sToe.height;
          const plungeWaterY = sToe.isRiver || riverDistM < 18.0
            ? Math.max(plungeGroundY + 0.35, Number(sToe.waterY || plungeGroundY + 0.6))
            : plungeGroundY + 0.45;

          const baseAz = Math.atan2(ux, uz);
          for (let aIdx = -5; aIdx <= 5; aIdx++) {
            const camAz = baseAz + aIdx * 0.24;
            const dirX = Math.sin(camAz);
            const dirZ = Math.cos(camAz);
            const camDist = 38.0;
            const camX = plungeX + dirX * camDist;
            const camZ = plungeZ + dirZ * camDist;
            const sCam = g.sampleMacro(camX, camZ);
            if (sCam.isOcean) continue;

            const camBaseY = Math.max(sCam.height, sCam.isRiver ? Number(sCam.waterY || sCam.height) : sCam.height);
            // Camera MUST sit low in the open valley floor (<= plungeWaterY + 3.8m) so we look upward/level at the towering cliff & waterfall!
            if (camBaseY > plungeWaterY + 3.8) continue;

            const camY = camBaseY + 5.6;
            const lookX = fx + ux * 4.2;
            const lookZ = fz + uz * 4.2;
            const lookY = plungeWaterY + Math.max(9.5, Math.min(14.0, dropM * 0.44));

            // Check 6 intermediate points along sightline for terrain ridge occlusion
            let occluded = false;
            for (let step = 1; step <= 5; step++) {
              const t = step / 6;
              const mx = camX + (lookX - camX) * t;
              const mz = camZ + (lookZ - camZ) * t;
              const rayY = camY + (lookY - camY) * t;
              const sm = g.sampleMacro(mx, mz);
              if (sm.height > rayY - 1.8) {
                occluded = true;
                break;
              }
            }
            if (occluded) continue;

            const forestPenalty = ((sToe.forestDensity || 0) + (sCam.forestDensity || 0)) * 22.0;
            const score =
              priorityBonus +
              dropM * 2.4 +
              gradMag * 24.0 +
              (sFace.cliffiness || 0) * 20.0 +
              (isNonSnowPolychrome ? 26.0 : -12.0) -
              Math.min(140, riverDistM) * 0.32 -
              Math.abs(camBaseY - plungeWaterY) * 1.4 -
              forestPenalty;

            if (score > bestScore) {
              bestScore = score;
              const bridgeDist = 14.5;
              const bridgeX = plungeX + dirX * bridgeDist;
              const bridgeZ = plungeZ + dirZ * bridgeDist;
              const sBridge = g.sampleMacro(bridgeX, bridgeZ);
              const bridgeWaterY = sBridge.isRiver
                ? Math.max(sBridge.height + 0.25, Number(sBridge.waterY || plungeWaterY - 0.5))
                : Math.max(sBridge.height, plungeWaterY - 0.6);

              bestSite = {
                ok: true,
                source: sourceTag,
                cliffFacePos: { x: Number(fx.toFixed(2)), y: Number(sFace.height.toFixed(2)), z: Number(fz.toFixed(2)) },
                crestPos: {
                  x: Number((fx - ux * 15.0).toFixed(2)),
                  y: Number(sCrest.height.toFixed(2)),
                  z: Number((fz - uz * 15.0).toFixed(2)),
                },
                plungePoolPos: {
                  x: Number(plungeX.toFixed(2)),
                  y: Number(plungeWaterY.toFixed(2)),
                  z: Number(plungeZ.toFixed(2)),
                },
                bridgePos: {
                  x: Number(bridgeX.toFixed(2)),
                  y: Number(bridgeWaterY.toFixed(2)),
                  z: Number(bridgeZ.toFixed(2)),
                },
                yTop: Number((sCrest.height - 0.85).toFixed(2)),
                yBot: Number(plungeWaterY.toFixed(2)),
                dropHeightM: Number(dropM.toFixed(2)),
                cliffSlope: Number(gradMag.toFixed(3)),
                cliffiness: Number((sFace.cliffiness || 0).toFixed(3)),
                macroZone: sFace.macroZone,
                biome: sFace.biome,
                outDir: { ux: Number(ux.toFixed(4)), uz: Number(uz.toFixed(4)) },
                viewOutDir: { dx: Number(dirX.toFixed(4)), dz: Number(dirZ.toFixed(4)) },
                cameraPos: {
                  x: Number(camX.toFixed(2)),
                  y: Number(camY.toFixed(2)),
                  z: Number(camZ.toFixed(2)),
                },
                lookAt: {
                  x: Number(lookX.toFixed(2)),
                  y: Number(lookY.toFixed(2)),
                  z: Number(lookZ.toFixed(2)),
                },
                // Choose sun hour opposite cliff normal so cliff strata are dramatically backlit with 3-color PMREM sky-bounce!
                recommendedHour: ux >= 0 ? 14.8 : 9.4,
              };
            }
          }
        }
      }
    };

    for (let i = 0; i < searchCenters.length; i++) {
      const sc = searchCenters[i];
      evaluateAround(sc.x, sc.z, 36, 6, sc.source, sc.priorityBonus);
    }

    // Fallback safety if seed terrain was unusually flat
    if (!bestSite) {
      bestSite = {
        ok: true,
        source: 'fallback_fjord_escarpment',
        cliffFacePos: { x: -719.0, y: 31.5, z: 364.0 },
        crestPos: { x: -732.0, y: 43.2, z: 372.0 },
        plungePoolPos: { x: -704.0, y: 14.8, z: 356.0 },
        bridgePos: { x: -692.0, y: 14.2, z: 369.0 },
        yTop: 42.2,
        yBot: 14.8,
        dropHeightM: 28.4,
        cliffSlope: 1.58,
        cliffiness: 0.74,
        macroZone: 'alpine_mountain',
        biome: 'river_gorge',
        outDir: { ux: 0.812, uz: -0.584 },
        viewOutDir: { dx: 0.68, dz: 0.73 },
        cameraPos: { x: -678.5, y: 20.6, z: 386.5 },
        lookAt: { x: -713.5, y: 26.8, z: 361.5 },
        recommendedHour: 14.8,
      };
    }

    // Stream full 0.25m terrain chunks around both the cliff waterfall and camera low valley without self-pruning
    if (typeof this.primeAround === 'function') {
      this.primeAround(bestSite.cliffFacePos.x, bestSite.cliffFacePos.z, 3, { fastBoot: false });
      this.primeAround(bestSite.cameraPos.x, bestSite.cameraPos.z, 2, { fastBoot: false, pruneDistant: false });
    }
    this.flushImmediateAround?.(bestSite.cliffFacePos.x, bestSite.cliffFacePos.z);

    // Materialize the 3D multi-tier parabolic waterfall curtain, foam rim & gorge stone footbridge
    this._materializeMonsoonCliffWaterfallCascade3D(bestSite);

    // Ensure 0 foreground tree canopy occlusion inside the camera->waterfall frustum corridor
    const clearedTrees = [];
    const camX = bestSite.cameraPos.x;
    const camZ = bestSite.cameraPos.z;
    const lookX = bestSite.lookAt.x;
    const lookZ = bestSite.lookAt.z;
    const segDx = lookX - camX;
    const segDz = lookZ - camZ;
    const segLenSq = Math.max(1.0, segDx * segDx + segDz * segDz);

    const inspectTreeContainer = (rootObj) => {
      if (!rootObj || typeof rootObj.traverse !== 'function') return;
      rootObj.traverse((obj) => {
        if (!obj || obj === rootObj || !obj.visible) return;
        const nm = String(obj.name || '');
        const isTreeLike =
          Boolean(obj.userData?.speciesId || obj.userData?.isTree || obj.userData?.usesCachedTreePrototype) ||
          /tree|pine|oak|birch|willow|acacia|spruce|larch|foliage|canopy/i.test(nm);
        if (!isTreeLike) return;
        const wp = new THREE.Vector3();
        obj.getWorldPosition(wp);
        const t = ((wp.x - camX) * segDx + (wp.z - camZ) * segDz) / segLenSq;
        if (t >= -0.08 && t <= 1.05) {
          const projX = camX + segDx * t;
          const projZ = camZ + segDz * t;
          const perpDist = Math.hypot(wp.x - projX, wp.z - projZ);
          if (perpDist <= 16.5) {
            obj.visible = false;
            clearedTrees.push(obj);
          }
        }
      });
    };

    if (this.chunkStreamer?.loadedChunks) {
      for (const rec of this.chunkStreamer.loadedChunks.values()) {
        inspectTreeContainer(rec?.treeGroup || rec?.floraGroup || rec?.group || rec?.meshGroup);
      }
    }
    this._hiddenWaterfallForegroundTrees = clearedTrees;
    bestSite.clearedForegroundTreesCount = clearedTrees.length;

    return bestSite;
  }

  restoreTemporarilyClearedShowcaseOccluders() {
    if (Array.isArray(this._v19TemporarilyHiddenShowcaseOccluders)) {
      for (const obj of this._v19TemporarilyHiddenShowcaseOccluders) {
        if (obj) obj.visible = true;
      }
      this._v19TemporarilyHiddenShowcaseOccluders.length = 0;
    }
    this._v19ActiveEnhancedPresetKey = null;
    this._restoreClearedWaterfallViewTrees?.();
  }

  /**
   * Snaps nearby and far-horizon surface buildings, leasable premises hubs, roadside POIs,
   * labyrinth surface monuments, and regional facilities flush onto getWalkableY(x, z) so
   * skyline views (especially #11 quarry & #02/#06/#07/#16) never display floating cottages.
   */
  groundNearbySurfaceArchitectureToTerrain(focusX = this._focusX, focusZ = this._focusZ, radiusM = 380.0) {
    const fx = Number(focusX) || 0;
    const fz = Number(focusZ) || 0;
    const radSq = Math.pow(Math.max(40.0, Number(radiusM) || 380.0), 2);
    let groundedCount = 0;

    const snapGroupChildren = (container, opts = {}) => {
      if (!container || !Array.isArray(container.children)) return;
      for (let i = 0; i < container.children.length; i++) {
        const obj = container.children[i];
        if (!obj || !obj.position) continue;
        if (obj.position.y < -15.0) continue; // Skip subterranean underdark anchors
        const nm = String(obj.name || '');
        if (opts.skipWaterStructures && /dock|pier|pavilion|jetty|bridge|viaduct|aqueduct/i.test(nm)) {
          continue;
        }
        const wx = Number(obj.position.x);
        const wz = Number(obj.position.z);
        if (!Number.isFinite(wx) || !Number.isFinite(wz)) continue;
        const dx = wx - fx;
        const dz = wz - fz;
        if (dx * dx + dz * dz > radSq) continue;
        const gy = Number(this.getWalkableY(wx, wz));
        if (Number.isFinite(gy) && Math.abs(obj.position.y - gy) > 0.08) {
          obj.position.y = Number(gy.toFixed(3));
          obj.updateMatrixWorld?.(true);
          groundedCount++;
        }
      }
    };

    snapGroupChildren(this.leasablePremisesDirector?.exteriorGroup || this.leasablePremisesManager?.exteriorGroup);
    snapGroupChildren(this.proceduralRoadside?.group);
    snapGroupChildren(this.labyrinthMonumentsGroup);
    snapGroupChildren(this.scenicArchitectureDirector?.rootGroup, { skipWaterStructures: true });
    snapGroupChildren(this.regionalFacilitiesGroup, { skipWaterStructures: true });
    snapGroupChildren(this.v19SpecializedBuildingsGroup);
    snapGroupChildren(this.complexGroup);
    return groundedCount;
  }

  _buildMicroVoxelBanquetCourtyardTable3D() {
    const grp = new THREE.Group();
    grp.name = 'V19OutdoorBanquetTableAndBenches3D';
    // 2.60m x 1.04m x 0.80m carved walnut-oak banquet table + crimson brocade runner + twin benches (voxelSize = 0.08m)
    const vol = new MicroVoxelVolume(34, 11, 24);
    const OAK_DARK = 0x4d331f;
    const OAK_WARM = 0x6f4a2e;
    const BROCADE_RED = 0x9e2424;
    const BRASS_GOLD = 0xd4a942;

    // 4 carved table legs
    for (const lx of [3, 30]) {
      for (const lz of [7, 16]) {
        for (let y = 0; y < 9; y++) {
          vol.set(lx, y, lz, y === 0 || y === 8 ? BRASS_GOLD : OAK_DARK);
          vol.set(lx + (lx < 16 ? 1 : -1), y, lz, OAK_DARK);
        }
      }
    }
    // Tabletop (y = 9, top at 10 * 0.08 = 0.80m)
    for (let x = 1; x <= 32; x++) {
      for (let z = 6; z <= 17; z++) {
        const isRim = x === 1 || x === 32 || z === 6 || z === 17;
        const isCorner = (x <= 2 || x >= 31) && (z <= 7 || z >= 16);
        const isRunner = z >= 10 && z <= 13 && x >= 3 && x <= 30;
        const col = isCorner ? BRASS_GOLD : isRunner ? BROCADE_RED : isRim ? OAK_DARK : OAK_WARM;
        vol.set(x, 9, z, col);
      }
    }
    // Paired courtyard benches (z = 2..3 and z = 20..21, top at 6 * 0.08 = 0.48m)
    for (const bz of [2, 20]) {
      for (let x = 4; x <= 29; x++) {
        vol.set(x, 5, bz, OAK_WARM);
        vol.set(x, 5, bz + 1, OAK_WARM);
        if (x === 5 || x === 16 || x === 28) {
          for (let y = 0; y < 5; y++) {
            vol.set(x, y, bz, OAK_DARK);
            vol.set(x, y, bz + 1, OAK_DARK);
          }
        }
      }
    }
    const meshGrp = buildVoxelMeshGroup(
      vol,
      0.08,
      { x: -1.36, y: 0, z: -0.96 },
      {
        pbrMaterial: this.sharedMaterials?.pbrMaterial || createVoxelPBRMaterial(),
        emissiveMaterial: this.sharedMaterials?.emissiveMaterial || createVoxelEmissiveMaterial(),
      }
    );
    meshGrp.userData._v19ShowcaseTableProp = true;
    grp.add(meshGrp);
    return grp;
  }

  _buildMicroVoxelStudioTurntablePlinth3D() {
    const vol = new MicroVoxelVolume(18, 3, 18);
    for (let x = 1; x < 17; x++) {
      for (let z = 1; z < 17; z++) {
        const r = Math.hypot(x - 8.5, z - 8.5);
        if (r <= 7.4) vol.set(x, 0, z, r > 6.3 ? 0xd4af37 : 0x563925);
        if (r <= 6.2) vol.set(x, 1, z, r > 5.3 ? 0xe4c158 : 0x6b4830);
      }
    }
    const plinth = buildVoxelMeshGroup(
      vol,
      0.13,
      { x: -1.17, y: 0, z: -1.17 },
      {
        pbrMaterial: this.sharedMaterials?.pbrMaterial || createVoxelPBRMaterial(),
        emissiveMaterial: this.sharedMaterials?.emissiveMaterial || createVoxelEmissiveMaterial(),
      }
    );
    plinth.name = 'V19DirectorStudioTurntablePlinth3D';
    return plinth;
  }

  _buildEightSchoolSpellBurstAndTacticalRing3D(centerPos, options = {}) {
    const grp = new THREE.Group();
    grp.name = 'V19EightSchoolVoxelSpellBurstAndRings3D';
    grp.position.set(centerPos.x, centerPos.y, centerPos.z);

    // 8-school vibrant micro-voxel spell burst + stepped ground tactical movement & AOE rings
    const vol = new MicroVoxelVolume(48, 22, 48);
    const SCHOOL_PALETTE = [
      0xff5a1f, // Evocation crimson-orange fireball
      0xffd43b, // Radiant / Abjuration golden ward
      0x38d9ff, // Conjuration frost glacier cyan
      0xa855f7, // Arcane / Illusion violet sigil
      0x22c55e, // Transmutation emerald mote
      0xf43f5e, // Enchantment rose spark
      0x60a5fa, // Divination astral blue
      0xfbbf24, // Core ember flare
    ];

    for (let x = 0; x < 48; x++) {
      for (let z = 0; z < 48; z++) {
        const dx = x - 23.5;
        const dz = z - 23.5;
        const r = Math.hypot(dx, dz);
        // Outer tactical movement boundary ring (r ~ 21..22.5 -> ~3.3m radius)
        if (options.includeRings !== false && r >= 20.8 && r <= 22.4 && ((x + z) % 2 === 0)) {
          vol.set(x, 1, z, 0x38bdf8);
        }
        // Fireball / Arcane AOE target ring around (+5, -3)
        const adx = x - 29.0;
        const adz = z - 20.0;
        const ar = Math.hypot(adx, adz);
        if (ar >= 10.2 && ar <= 11.6) {
          vol.set(x, 1, z, 0xff6b2b);
        }
      }
    }

    // 4-stage rising spiral & explosive core of 8-school micro-voxel spell cubes
    for (let i = 0; i < 136; i++) {
      const t = i / 136;
      const ang = i * 0.68;
      const rad = 1.6 + Math.sin(t * Math.PI) * 11.5 + (i % 3) * 1.1;
      const vx = Math.round(25 + Math.cos(ang) * rad);
      const vz = Math.round(22 + Math.sin(ang) * rad);
      const vy = Math.round(3 + Math.sin(t * Math.PI) * 13 + (i % 4));
      if (vx >= 1 && vx < 47 && vz >= 1 && vz < 47 && vy >= 2 && vy < 21) {
        const col = SCHOOL_PALETTE[i % SCHOOL_PALETTE.length];
        vol.set(vx, vy, vz, col);
        if (i % 3 === 0 && vy + 1 < 21) {
          vol.set(vx, vy + 1, vz, SCHOOL_PALETTE[(i + 1) % SCHOOL_PALETTE.length]);
        }
      }
    }
    // Dense fiery-arcane central detonation core
    for (let x = 25; x <= 31; x++) {
      for (let y = 6; y <= 12; y++) {
        for (let z = 18; z <= 24; z++) {
          if (Math.hypot(x - 28, y - 9, z - 21) <= 2.7) {
            vol.set(x, y, z, (x + y + z) % 2 === 0 ? 0xffe066 : 0xff5418);
          }
        }
      }
    }

    const voxMesh = buildVoxelMeshGroup(
      vol,
      0.15,
      { x: -3.6, y: 0.02, z: -3.6 },
      {
        pbrMaterial: createVoxelEmissiveMaterial(),
        emissiveMaterial: createVoxelEmissiveMaterial(),
      }
    );
    voxMesh.traverse((n) => {
      if (n.isMesh) n.userData._v19ShowcaseSpellVfx = true;
    });
    grp.add(voxMesh);

    // Controlled anti-overexposure dynamic spell PointLights (decay = 2.0)
    const fireLight = new THREE.PointLight(0xff7a2f, 3.2, 12.0, 2.0);
    fireLight.position.set(0.9, 1.85, -0.45);
    const frostLight = new THREE.PointLight(0x4cc9f0, 2.4, 11.0, 2.0);
    frostLight.position.set(-1.35, 1.75, 0.95);
    const arcaneLight = new THREE.PointLight(0xc084fc, 2.0, 10.5, 2.0);
    arcaneLight.position.set(0.1, 2.6, 0.2);
    grp.add(fireLight, frostLight, arcaneLight);
    return grp;
  }

  _tintActorRigGarmentPalette3D(rig, primaryHex, accentHex) {
    if (!rig) return;
    const cPrim = new THREE.Color(primaryHex);
    const cAcc = new THREE.Color(accentHex);
    let idx = 0;
    rig.traverse((node) => {
      if (!node || !node.isMesh || !node.geometry) return;
      node.userData.isActorMesh = true;
      const nm = String(node.name || '').toLowerCase();
      if (nm.includes('head') || nm.includes('face') || nm.includes('eye') || nm.includes('skin') || nm.includes('hand')) {
        return;
      }
      const g = node.geometry.clone();
      const colAttr = g.getAttribute('color');
      if (colAttr) {
        const tint = idx % 2 === 0 ? cPrim : cAcc;
        for (let i = 0; i < colAttr.count; i++) {
          const r = colAttr.getX(i);
          const gr = colAttr.getY(i);
          const b = colAttr.getZ(i);
          // Preserve bright metallic buckles/buttons while dyeing fabric voxels
          if (r > 0.78 && gr > 0.64 && b < 0.42) continue;
          colAttr.setXYZ(i, r * 0.32 + tint.r * 0.68, gr * 0.32 + tint.g * 0.68, b * 0.32 + tint.b * 0.68);
        }
        colAttr.needsUpdate = true;
      }
      node.geometry = g;
      idx++;
    });
  }

  _applyTacticalCombatBuildingCutawayV19(subjectPos, cameraPos) {
    if (!this.scene || !subjectPos || !cameraPos) return 0;
    this.scene.updateMatrixWorld?.(true);
    const sx = Number(subjectPos.x) || 0;
    const sy = Number(subjectPos.y) || 0;
    const sz = Number(subjectPos.z) || 0;
    const camDx = (Number(cameraPos.x) || 0) - sx;
    const camDz = (Number(cameraPos.z) || 0) - sz;
    const camHoriz = Math.max(0.5, Math.hypot(camDx, camDz));
    const frontDirX = camDx / camHoriz;
    const frontDirZ = camDz / camHoriz;
    const hidden = this._v19TemporarilyHiddenShowcaseOccluders || [];
    let cutawayHiddenCount = 0;

    this.scene.traverse((obj) => {
      if (!obj || !obj.isMesh || !obj.visible || !obj.geometry) return;
      if (
        obj.userData?.isActorMesh ||
        obj.userData?._v19ShowcaseSpellVfx ||
        obj.userData?._v19ShowcaseKeepVisible ||
        obj.userData?.isTacticalIndicator
      ) {
        return;
      }
      // Walk ancestors to skip terrain chunks, actors, tactical indicators, water & weather
      let cur = obj;
      let skip = false;
      while (cur) {
        if (
          cur.userData?.isActorMesh ||
          cur.userData?.entity ||
          cur.userData?._v19ShowcaseSpellVfx ||
          cur === this.chunkStreamer?.chunkGroup
        ) {
          skip = true;
          break;
        }
        const nm = String(cur.name || '').toLowerCase();
        if (
          nm.startsWith('chunk_') ||
          nm.includes('tacticalindicator') ||
          nm.includes('movement_') ||
          nm.includes('aoe') ||
          nm.includes('spell') ||
          nm.includes('vfx') ||
          nm.includes('horizon') ||
          nm.includes('water') ||
          nm.includes('weather') ||
          nm.includes('sky')
        ) {
          skip = true;
          break;
        }
        cur = cur.parent;
      }
      if (skip) return;

      const box = new THREE.Box3().setFromObject(obj);
      if (box.isEmpty()) return;
      const cx = (box.min.x + box.max.x) * 0.5;
      const cy = (box.min.y + box.max.y) * 0.5;
      const cz = (box.min.z + box.max.z) * 0.5;
      if (Math.hypot(cx - sx, cz - sz) > 25.0) return;

      const relFront = (cx - sx) * frontDirX + (cz - sz) * frontDirZ;
      const isUpperStoryOrRoof = cy > sy + 1.65 || box.min.y > sy + 1.35 || box.max.y > sy + 2.55;
      const isFrontBlockingWall = relFront > 0.55 && box.max.y > sy + 1.05;

      if (isUpperStoryOrRoof || isFrontBlockingWall) {
        obj.visible = false;
        hidden.push(obj);
        cutawayHiddenCount++;
      }
    });

    this._v19TemporarilyHiddenShowcaseOccluders = hidden;
    return cutawayHiddenCount;
  }

  _applyActiveShowcasePresetEnhancements(presetId, subjectPos, cameraPos, lookAt) {
    if (!this.scene || !presetId || !subjectPos) return;
    const enhanceKey = `${presetId}::${Number(subjectPos.x).toFixed(1)}::${Number(subjectPos.z).toFixed(1)}`;
    if (this._v19ActiveEnhancedPresetKey === enhanceKey) return;
    this._v19ActiveEnhancedPresetKey = enhanceKey;

    if (!this._v19DirectorShowcaseGroup) {
      this._v19DirectorShowcaseGroup = new THREE.Group();
      this._v19DirectorShowcaseGroup.name = 'V19WorldDirectorShowcaseStagingGroup';
      this.scene.add(this._v19DirectorShowcaseGroup);
    } else if (!this._v19DirectorShowcaseGroup.parent) {
      this.scene.add(this._v19DirectorShowcaseGroup);
    }
    const stageGroup = this._v19DirectorShowcaseGroup;
    const hasExternalMainStaging = Boolean(this.scene.getObjectByName?.('V19ShowcaseStagingGroup3D'));
    const sx = Number(subjectPos.x) || 0;
    const sy = Number(subjectPos.y) || 0;
    const sz = Number(subjectPos.z) || 0;

    // Hide aerial SkyboundFloatingRuinsArchipelago3D during ground-level showcase shots so no distant sky-island looks like a floating cottage
    const hidden = this._v19TemporarilyHiddenShowcaseOccluders || [];
    this.scene.traverse((obj) => {
      if (!obj || !obj.visible) return;
      const nm = String(obj.name || '');
      if (/SkyboundFloating|FloatingRuinsArchipelago|FloatingIsland_/i.test(nm)) {
        obj.visible = false;
        hidden.push(obj);
      }
    });
    this._v19TemporarilyHiddenShowcaseOccluders = hidden;

    // Ground all surface architecture within 420m onto getWalkableY(x, z) (fixes #11 skyline floating hut)
    this.groundNearbySurfaceArchitectureToTerrain(sx, sz, 420.0);

    // (#04 & #05) Dedicated 3-Point Photography Studio Light Group 2.8m in front of Hero (Key 2.6 + Fill 1.4 + Rim 1.8)
    if (
      presetId === 'v19_04_character_creation_3d_turntable_wizard' ||
      presetId === 'v19_05_wardrobe_7slot_fashion_and_36_dye_studio'
    ) {
      const studioRig = new THREE.Group();
      studioRig.name = 'V19DirectorStudio3PointLightRig';
      studioRig.position.set(sx, sy, sz);

      const keyLight = new THREE.PointLight(0xfff3d8, 2.6, 16.0, 1.35);
      keyLight.position.set(1.25, 2.05, 2.8);
      const fillLight = new THREE.PointLight(0x8be4ff, 1.4, 15.0, 1.35);
      fillLight.position.set(-1.55, 1.55, 2.8);
      const rimLight = new THREE.PointLight(0xffc864, 1.8, 14.0, 1.35);
      rimLight.position.set(-0.45, 2.25, -2.05);
      const hemiBounce = new THREE.HemisphereLight(0xfff8eb, 0xb8c8d8, 0.95);
      studioRig.add(keyLight, fillLight, rimLight, hemiBounce);

      if (!hasExternalMainStaging) {
        const plinth = this._buildMicroVoxelStudioTurntablePlinth3D();
        studioRig.add(plinth);
        const heroSpec = generateCorrelatedNpc({
          role: presetId.includes('05') ? 'noble_patron' : 'guild_artisan',
          name: '艾尔文',
          seed: `v19_studio_hero_${presetId}`,
        });
        const heroRig = instantiateCorrelatedActor3D(
          {
            ...heroSpec,
            appearanceSpec: heroSpec.appearanceSpec ? { ...heroSpec.appearanceSpec } : undefined,
            position: { x: sx, y: sy + 0.26, z: sz },
          },
          this.heroicSculptor
        );
        if (heroRig) {
          if (presetId.includes('05')) {
            this._tintActorRigGarmentPalette3D(heroRig, 0x9e1b32, 0xe0b044);
          }
          heroRig.position.set(0, 0.26, 0);
          heroRig.rotation.y = 0.22;
          studioRig.add(heroRig);
        }
        if (presetId === 'v19_05_wardrobe_7slot_fashion_and_36_dye_studio') {
          const boutique = buildSpecializedCivicOrCommercialBuilding3D('silk_brocade_fashion_boutique', {
            position: { x: sx - 1.2, y: sy, z: sz - 8.4 },
            rotationY: 0,
          });
          stageGroup.add(boutique);
        }
      }
      stageGroup.add(studioRig);
    }

    // (#06) Sunny Open Banquet Restaurant Terrace: Long Oak Banquet Table + 4 Canonical 3D Vessels & Steam + 2 Toasting Diners
    if (presetId === 'v19_06_banquet_restaurant_3d_table_plating') {
      const tableMesh = this._buildMicroVoxelBanquetCourtyardTable3D();
      tableMesh.position.set(sx, sy, sz);
      stageGroup.add(tableMesh);

      const fourCourses = [
        {
          vesselId: 'vessel_gilded_porcelain_dinner_plate',
          itemId: V19_ROAST_AND_MEAT_DISHES_45?.[0]?.id || 'roast_golden_pheasant',
          dx: -0.68,
          dz: -0.18,
        },
        {
          vesselId: 'vessel_earthenware_casserole',
          itemId: V19_RIVER_AND_SEAFOOD_DISHES_40?.[0]?.id || 'casserole_rich_broth',
          dx: 0.22,
          dz: -0.2,
        },
        {
          vesselId: 'vessel_iron_hooped_oak_tankard',
          itemId: 'dwarven_amber_foamy_ale',
          dx: -0.28,
          dz: 0.22,
        },
        {
          vesselId: 'vessel_chased_silver_wine_goblet',
          itemId: 'royal_ruby_vintage_wine',
          dx: 0.68,
          dz: 0.18,
        },
      ];
      for (let ci = 0; ci < fourCourses.length; ci++) {
        const fc = fourCourses[ci];
        try {
          const dish3D = buildPlatedFoodAndVesselMesh3D(
            { vesselId: fc.vesselId, itemId: fc.itemId, isHotDish: ci < 2 },
            {
              pbrMaterial: this.sharedMaterials?.pbrMaterial,
              emissiveMaterial: this.sharedMaterials?.emissiveMaterial,
            }
          );
          if (dish3D) {
            dish3D.position.set(sx + fc.dx, sy + 0.81, sz + fc.dz);
            dish3D.rotation.y = ci * 0.7;
            stageGroup.add(dish3D);
          }
        } catch (_e) {}
      }

      // 2 dressed diner NPCs seated/standing around the courtyard banquet table toasting with the hero
      const dinerSpecs = [
        { role: 'noble_patron', dx: -0.58, dz: -0.82, yaw: 0.24, prim: 0x8b1e2f, acc: 0xd9a441 },
        { role: 'silk_merchant', dx: 0.62, dz: -0.80, yaw: -0.28, prim: 0x1e4e79, acc: 0xe2b95b },
      ];
      for (let di = 0; di < dinerSpecs.length; di++) {
        const ds = dinerSpecs[di];
        const wx = sx + ds.dx;
        const wz = sz + ds.dz;
        const wy = this.getWalkableY(wx, wz, sy);
        const npc = generateCorrelatedNpc({ role: ds.role, seed: `v19_banquet_diner_${di}` });
        const rig = instantiateCorrelatedActor3D(
          {
            ...npc,
            appearanceSpec: npc.appearanceSpec ? { ...npc.appearanceSpec } : undefined,
            position: { x: wx, y: wy, z: wz },
          },
          this.heroicSculptor
        );
        if (rig) {
          this._tintActorRigGarmentPalette3D(rig, ds.prim, ds.acc);
          rig.position.set(wx, wy, wz);
          rig.rotation.y = ds.yaw;
          stageGroup.add(rig);
        }
      }

      if (!hasExternalMainStaging) {
        const restMesh = buildSpecializedCivicOrCommercialBuilding3D('grand_three_story_banquet_restaurant', {
          position: { x: sx, y: this.getWalkableY(sx, sz - 9.6, sy), z: sz - 9.6 },
          rotationY: 0,
        });
        stageGroup.add(restMesh);
        const heroNpc = generateCorrelatedNpc({ role: 'noble_patron', seed: 'v19_banquet_hero' });
        const heroRig = instantiateCorrelatedActor3D(
          {
            ...heroNpc,
            appearanceSpec: heroNpc.appearanceSpec ? { ...heroNpc.appearanceSpec } : undefined,
            position: { x: sx - 1.15, y: sy, z: sz + 0.35 },
          },
          this.heroicSculptor
        );
        if (heroRig) {
          this._tintActorRigGarmentPalette3D(heroRig, 0x991b1b, 0xf59e0b);
          heroRig.position.set(sx - 1.15, sy, sz + 0.35);
          heroRig.rotation.y = 1.42;
          stageGroup.add(heroRig);
        }
      }

      const terraceSunFill = new THREE.PointLight(0xfff0d4, 2.2, 14.0, 1.5);
      terraceSunFill.position.set(sx + 1.2, sy + 2.6, sz + 2.4);
      stageGroup.add(terraceSunFill);
    }

    // (#07) Open Sunlit Plaza Bardic Performance: Hero Holding Oak Lute Facing Camera + 4 Citizens Semicircle
    if (presetId === 'v19_07_bardic_instrument_playbar_and_crowd') {
      if (!hasExternalMainStaging) {
        const bardSpec = generateCorrelatedNpc({ role: 'bard_minstrel', seed: 'v19_plaza_bard_hero' });
        const bardRig = instantiateCorrelatedActor3D(
          {
            ...bardSpec,
            appearanceSpec: bardSpec.appearanceSpec ? { ...bardSpec.appearanceSpec } : undefined,
            position: { x: sx, y: sy, z: sz },
          },
          this.heroicSculptor
        );
        if (bardRig) {
          this._tintActorRigGarmentPalette3D(bardRig, 0x1d4ed8, 0xfbbf24);
          try {
            const luteMesh = buildMusicalInstrumentVoxelMesh3D('oak_lute');
            if (luteMesh) {
              luteMesh.position.set(0.18, 0.96, 0.28);
              luteMesh.rotation.set(0.15, 0.35, -0.45);
              bardRig.add(luteMesh);
            }
          } catch (_e) {}
          bardRig.position.set(sx, sy, sz);
          bardRig.rotation.y = 0.22;
          stageGroup.add(bardRig);
        }

        const listenerRoles = [
          { role: 'noble_patron', ang: -1.18, rad: 2.95, prim: 0x9e1b32, acc: 0xfacc15 },
          { role: 'silk_merchant', ang: -0.52, rad: 3.25, prim: 0x0f766e, acc: 0xfde047 },
          { role: 'guild_artisan', ang: 0.56, rad: 3.25, prim: 0xb45309, acc: 0xfef08a },
          { role: 'town_scholar', ang: 1.2, rad: 2.95, prim: 0x3730a3, acc: 0xe0e7ff },
        ];
        for (let li = 0; li < listenerRoles.length; li++) {
          const lr = listenerRoles[li];
          // Semicircle behind & flanking bard (cos(-Math.PI + ang)) so camera -> bard front view is 100% open!
          const lx = sx + Math.sin(lr.ang) * lr.rad;
          const lz = sz - Math.cos(lr.ang) * (lr.rad * 0.65);
          const ly = this.getWalkableY(lx, lz, sy);
          const lSpec = generateCorrelatedNpc({ role: lr.role, seed: `v19_plaza_listener_${li}` });
          const lRig = instantiateCorrelatedActor3D(
            {
              ...lSpec,
              appearanceSpec: lSpec.appearanceSpec ? { ...lSpec.appearanceSpec } : undefined,
              position: { x: lx, y: ly, z: lz },
            },
            this.heroicSculptor
          );
          if (lRig) {
            this._tintActorRigGarmentPalette3D(lRig, lr.prim, lr.acc);
            lRig.position.set(lx, ly, lz);
            lRig.rotation.y = Math.atan2(sx - lx, sz - lz);
            stageGroup.add(lRig);
          }
        }
      }
      const plazaFill = new THREE.PointLight(0xfff4dc, 1.9, 14.0, 1.5);
      plazaFill.position.set(sx + 0.8, sy + 2.5, sz + 2.6);
      stageGroup.add(plazaFill);
    }

    // (#14) Two-Character Face-to-Face Over-the-Shoulder Close-Up Before Couture Boutique Doorway
    if (presetId === 'v19_14_over_shoulder_contextual_npc_dialogue') {
      const boutiqueZ = sz - 7.4;
      const boutiqueY = this.getWalkableY(sx + 0.16, boutiqueZ, sy);
      const boutiqueBackdrop = buildSpecializedCivicOrCommercialBuilding3D('silk_brocade_fashion_boutique', {
        position: { x: sx + 0.16, y: boutiqueY, z: boutiqueZ },
        rotationY: 0,
      });
      stageGroup.add(boutiqueBackdrop);

      if (!hasExternalMainStaging) {
        // Hero in left-foreground (1.55m from camera, back & shoulder framed cleanly)
        const heroSpec = generateCorrelatedNpc({ role: 'noble_patron', seed: 'v19_ots_hero_14' });
        const heroRig = instantiateCorrelatedActor3D(
          {
            ...heroSpec,
            appearanceSpec: heroSpec.appearanceSpec ? { ...heroSpec.appearanceSpec } : undefined,
            position: { x: sx, y: sy, z: sz },
          },
          this.heroicSculptor
        );
        if (heroRig) {
          this._tintActorRigGarmentPalette3D(heroRig, 0x1e3a8a, 0xd4af37);
          heroRig.position.set(sx, sy, sz);
          heroRig.rotation.y = Math.PI;
          stageGroup.add(heroRig);
        }

        // Master Tailor Shen Zhiyun 2.10m ahead facing Hero with warm smile & nod
        const npcX = sx + 0.16;
        const npcZ = sz - 2.1;
        const npcY = this.getWalkableY(npcX, npcZ, sy);
        const tailorSpec = generateCorrelatedNpc({
          role: 'silk_merchant',
          name: '锦绣宗师沈织云',
          seed: 'v19_ots_master_tailor_14',
        });
        const tailorRig = instantiateCorrelatedActor3D(
          {
            ...tailorSpec,
            appearanceSpec: tailorSpec.appearanceSpec ? { ...tailorSpec.appearanceSpec } : undefined,
            position: { x: npcX, y: npcY, z: npcZ },
          },
          this.heroicSculptor
        );
        if (tailorRig) {
          this._tintActorRigGarmentPalette3D(tailorRig, 0x881337, 0xfbbf24);
          tailorRig.position.set(npcX, npcY, npcZ);
          tailorRig.rotation.y = 0;
          stageGroup.add(tailorRig);
        }
      }

      const otsKeyLight = new THREE.PointLight(0xfff1d6, 2.2, 10.0, 1.4);
      otsKeyLight.position.set(sx + 0.95, sy + 2.05, sz - 0.85);
      stageGroup.add(otsKeyLight);
    }

    // (#15) BG3 Tactical Cutaway: Hide All 2nd/3rd-Story & Front Blocking Facade Walls + Center 8-School Spell Burst
    if (presetId === 'v19_15_bg3_tactical_combat_cutaway_and_spell_vfx') {
      if (!hasExternalMainStaging) {
        const grandRest = buildSpecializedCivicOrCommercialBuilding3D('grand_three_story_banquet_restaurant', {
          position: { x: sx, y: sy, z: sz },
          rotationY: 0,
        });
        stageGroup.add(grandRest);

        // 4 combatants arrayed across the exposed 1st-floor arena
        const combatants = [
          { arch: 'paladin', dx: -2.4, dz: 1.5, yaw: 2.3, prim: 0x1d4ed8, acc: 0xfacc15 },
          { arch: 'wizard', dx: -1.1, dz: 2.3, yaw: 2.5, prim: 0x6d28d9, acc: 0x38bdf8 },
          { arch: 'cultist_pyromancer', dx: 2.1, dz: -1.1, yaw: -0.8, prim: 0x991b1b, acc: 0xf97316 },
          { arch: 'cultist_pyromancer', dx: 3.3, dz: -0.2, yaw: -1.0, prim: 0x7f1d1d, acc: 0xfbbf24 },
        ];
        for (let ci = 0; ci < combatants.length; ci++) {
          const cb = combatants[ci];
          const rig = this.buildActor3D(cb.arch, { seed: 1510 + ci });
          if (rig) {
            rig.position.set(sx + cb.dx, sy + 0.05, sz + cb.dz);
            rig.rotation.y = cb.yaw;
            rig.userData.isActorMesh = true;
            stageGroup.add(rig);
          }
        }
      }

      // Cut away all upper stories & front facade walls blocking camera -> tactical floor
      this._applyTacticalCombatBuildingCutawayV19(subjectPos, cameraPos);

      // Center vivid 8-school 4-stage micro-voxel spell burst & tactical rings
      const spellBurst = this._buildEightSchoolSpellBurstAndTacticalRing3D(
        { x: sx, y: sy, z: sz },
        { includeRings: !hasExternalMainStaging }
      );
      stageGroup.add(spellBurst);
    }

    // (#16) Sunny 14.5h Royal Prison Portcullis Lawn: 4 Distinctly Dyed Co-op Teammates Arrayed in Upper 52%
    if (presetId === 'v19_16_multiplayer_4peer_coop_and_royal_prison') {
      if (!hasExternalMainStaging) {
        const prisonY = this.getWalkableY(sx, sz - 11.2, sy);
        const prisonMesh = buildSpecializedCivicOrCommercialBuilding3D('royal_bastion_prison_dungeon', {
          position: { x: sx, y: prisonY, z: sz - 11.2 },
          rotationY: 0,
        });
        stageGroup.add(prisonMesh);
      }

      // Guarantee 4 distinctly dyed co-op peers with 4 instruments stand visibly in upper 52% before the iron gate
      const squadSpecs = [
        { name: '凯恩', dx: -2.55, dz: -0.45, yaw: 0.22, inst: 'oak_lute', prim: 0x9e1b32, acc: 0xfacc15 },
        { name: '艾琳娜', dx: -0.85, dz: -0.75, yaw: 0.08, inst: 'bamboo_transverse_flute', prim: 0x1d4ed8, acc: 0x38bdf8 },
        { name: '巴尔托', dx: 0.85, dz: -0.75, yaw: -0.08, inst: 'sailor_button_accordion', prim: 0xd97706, acc: 0xfef08a },
        { name: '薇奥拉', dx: 2.55, dz: -0.45, yaw: -0.22, inst: 'elven_gilded_harp', prim: 0x059669, acc: 0xa7f3d0 },
      ];
      if (!hasExternalMainStaging) {
        for (let pi = 0; pi < squadSpecs.length; pi++) {
          const sp = squadSpecs[pi];
          const wx = sx + sp.dx;
          const wz = sz + sp.dz;
          const wy = this.getWalkableY(wx, wz, sy);
          const npc = generateCorrelatedNpc({ role: 'bard_minstrel', name: sp.name, seed: `v19_coop16_${pi}` });
          const rig = instantiateCorrelatedActor3D(
            {
              ...npc,
              appearanceSpec: npc.appearanceSpec ? { ...npc.appearanceSpec } : undefined,
              position: { x: wx, y: wy, z: wz },
            },
            this.heroicSculptor
          );
          if (rig) {
            this._tintActorRigGarmentPalette3D(rig, sp.prim, sp.acc);
            try {
              const instMesh = buildMusicalInstrumentVoxelMesh3D(sp.inst);
              if (instMesh) {
                instMesh.position.set(0.18, 0.96, 0.28);
                instMesh.rotation.set(0.12, 0.3, -0.35);
                rig.add(instMesh);
              }
            } catch (_e) {}
            rig.position.set(wx, wy, wz);
            rig.rotation.y = sp.yaw;
            stageGroup.add(rig);
          }
        }
      }

      // Bright afternoon courtyard frontal sunlight bounce so upper-52% Prison Gate & 4 Peers read crisply
      const prisonPlazaSun = new THREE.PointLight(0xfff5e0, 2.8, 22.0, 1.35);
      prisonPlazaSun.position.set(sx, sy + 4.2, sz + 4.5);
      const gateFill = new THREE.PointLight(0xdbeafe, 1.6, 18.0, 1.4);
      gateFill.position.set(sx, sy + 3.5, sz - 4.8);
      stageGroup.add(prisonPlazaSun, gateFill);
    }
  }

  /**
   * Clears foreground procedural tree canopies or stray wayside foliage inside the camera -> lookAt
   * sightline frustum corridor AND applies active V19 showcase grounding, lighting & cutaway rules.
   */
  clearShowcaseSightlineCorridor(cameraPos, lookAt, corridorRadiusM = 8.5) {
    if (!cameraPos || !lookAt) return 0;
    const camX = Number(cameraPos.x) || 0;
    const camZ = Number(cameraPos.z) || 0;
    const lookX = Number(lookAt.x) || 0;
    const lookZ = Number(lookAt.z) || 0;
    const segDx = lookX - camX;
    const segDz = lookZ - camZ;
    const segLenSq = Math.max(0.5, segDx * segDx + segDz * segDz);
    const hidden = this._v19TemporarilyHiddenShowcaseOccluders || [];

    const sweepGroup = (rootObj) => {
      if (!rootObj || typeof rootObj.traverse !== 'function') return;
      rootObj.traverse((obj) => {
        if (!obj || obj === rootObj || !obj.visible) return;
        if (obj.userData?._v19ShowcaseKeepVisible) return;
        const nm = String(obj.name || '');
        const isTreeLike =
          Boolean(
            obj.userData?.speciesId ||
              obj.userData?.isTree ||
              obj.userData?.usesCachedTreePrototype
          ) || /tree|pine|oak|birch|willow|acacia|spruce|larch|canopy|sapling|shrub/i.test(nm);
        if (!isTreeLike) return;
        const wp = new THREE.Vector3();
        obj.getWorldPosition(wp);
        const t = ((wp.x - camX) * segDx + (wp.z - camZ) * segDz) / segLenSq;
        if (t >= -0.12 && t <= 1.04) {
          const projX = camX + segDx * t;
          const projZ = camZ + segDz * t;
          if (Math.hypot(wp.x - projX, wp.z - projZ) <= corridorRadiusM) {
            obj.visible = false;
            hidden.push(obj);
          }
        }
      });
    };

    if (this.chunkStreamer?.loadedChunks) {
      for (const rec of this.chunkStreamer.loadedChunks.values()) {
        sweepGroup(rec?.treeGroup || rec?.floraGroup || rec?.group || rec?.meshGroup);
      }
    }
    // Also sweep village well overhanging oak branches in #02 so the well & windmill stay crisp
    if (this._activeV19ShowcasePresetId === 'v19_02_shabby_hamlet_and_non_box_cottages' && this.kingdomDirector?.loadedInstances) {
      for (const rec of this.kingdomDirector.loadedInstances.values()) {
        sweepGroup(rec?.group);
      }
    }
    this._v19TemporarilyHiddenShowcaseOccluders = hidden;

    if (this._activeV19ShowcasePresetId && this._activeV19ShowcaseSubjectPos) {
      this._applyActiveShowcasePresetEnhancements(
        this._activeV19ShowcasePresetId,
        this._activeV19ShowcaseSubjectPos,
        cameraPos,
        lookAt
      );
    } else {
      this.groundNearbySurfaceArchitectureToTerrain(lookX, lookZ, 380.0);
    }
    return hidden.length;
  }

  /**
   * Resolves real grounded world coordinates, building yaw, walkable elevation (getWalkableY),
   * and an unobstructed { subjectPos, cameraPos, lookAt } vantage for any of the 16 V19 presets
   * by querying MacroWorldGraph, ContinentKingdomDirector3D, MaritimeSeafaringDirector3D,
   * SubterraneanWorldDirector3D, and LeasablePremisesAndShopkeepingManager3D dynamically.
   */
  resolveV19ShowcaseSiteAndVantage(presetIdOrNumber, options = {}) {
    const preset = resolveCanonicalV19ShowcasePreset(presetIdOrNumber);
    if (!preset) return null;

    if (!options._catalogReadOnly && !options._internalRefresh) {
      if (this._activeV19ShowcasePresetId && this._activeV19ShowcasePresetId !== preset.id) {
        this._clearDirectorShowcaseStagingGroup();
        this.restoreTemporarilyClearedShowcaseOccluders();
      }
      this._activeV19ShowcasePresetId = preset.id;
    }

    const settlements = this.kingdomDirector?.settlements || [];
    const scenic = this.getScenicArchitecturePlacements?.() || [];
    const sampleY = (x, z) => Number(this.getWalkableY(x, z) ?? this._sampleRawTerrainElevation(x, z) ?? 4.8);

    const makeGroundedVantage = (sx, sz, yawRad, distM, camLiftM, lookLiftM = 1.65, minGroundClearM = 2.0) => {
      const sy = sampleY(sx, sz);
      const cx = sx + Math.sin(yawRad) * distM;
      const cz = sz + Math.cos(yawRad) * distM;
      const camGroundY = sampleY(cx, cz);
      const cy = Math.max(sy + camLiftM, camGroundY + minGroundClearM);
      return {
        subjectPos: { x: Number(sx.toFixed(2)), y: Number(sy.toFixed(2)), z: Number(sz.toFixed(2)), yaw: yawRad },
        cameraPos: { x: Number(cx.toFixed(2)), y: Number(cy.toFixed(2)), z: Number(cz.toFixed(2)) },
        lookAt: { x: Number(sx.toFixed(2)), y: Number((sy + lookLiftM).toFixed(2)), z: Number(sz.toFixed(2)) },
      };
    };

    const finalizeSite = (siteObj) => {
      if (!options._catalogReadOnly && siteObj?.subjectPos) {
        this._activeV19ShowcaseSubjectPos = { ...siteObj.subjectPos };
      }
      return siteObj;
    };

    switch (preset.id) {
      case 'v19_01_four_layer_water_and_double_rainbow': {
        const wf = this.resolveMonsoonCliffWaterfallShowcaseSite?.({ minDropM: 14.0 }) || null;
        if (wf && wf.cameraPos && wf.lookAt) {
          const sx = wf.plungePoolPos?.x ?? wf.lookAt.x;
          const sz = wf.plungePoolPos?.z ?? wf.lookAt.z;
          return finalizeSite({
            preset,
            waterfallSite: wf,
            subjectPos: { x: sx, y: sampleY(sx, sz), z: sz, yaw: 0 },
            cameraPos: { ...wf.cameraPos },
            lookAt: { x: wf.lookAt.x, y: wf.lookAt.y + 1.8, z: wf.lookAt.z },
          });
        }
        return finalizeSite({ preset, ...makeGroundedVantage(-24.0, 18.0, 0.72, 24.0, 7.5, 2.4) });
      }
      case 'v19_02_shabby_hamlet_and_non_box_cottages': {
        const hamlet =
          settlements.find(
            (s) =>
              s.planningTier === 'underdeveloped' &&
              (s.morphologyId === 'unplanned_organic_hamlet' || s.morphologyId === 'organic_y_crossroads_market')
          ) ||
          settlements.find((s) => s.planningTier === 'underdeveloped') ||
          { worldPos: { x: 35, z: 473 }, id: 'village_wheatwind_mill', name: '麦风磨坊村' };
        const hx = Number(hamlet.worldPos?.x ?? hamlet.x ?? 35);
        const hz = Number(hamlet.worldPos?.z ?? hamlet.z ?? 473);
        // Frame across the open village well plaza (-0.24 rad west-of-south) so non-box cottages, windmill,
        // barter stall & well all sit inside the frustum with 0 top-right roof-eave grazing!
        const baseV = makeGroundedVantage(hx + 0.5, hz - 1.5, -0.24, 15.6, 5.2, 2.05, 2.2);
        const solved02 = this.solveRaycasterZeroOcclusionCameraPose(baseV.cameraPos, baseV.lookAt, {
          minClearRatio: 0.72,
          minGroundClearM: 2.2,
          checkFrustumEdges: true,
          nearEdgeLimitM: 5.5,
        });
        return finalizeSite({
          preset,
          settlement: hamlet,
          subjectPos: baseV.subjectPos,
          cameraPos: solved02.cameraPos,
          lookAt: baseV.lookAt,
        });
      }
      case 'v19_03_royal_capital_specialized_shops_boulevard': {
        const cap =
          settlements.find(
            (s) => s.planningTier === 'high_planned' && s.morphologyId === 'imperial_terraced_acropolis'
          ) ||
          settlements.find((s) => s.settlementType === SETTLEMENT_TYPES.GRAND_CITY) ||
          { worldPos: { x: -21, z: 431 }, footprintRadius: 90.5, id: 'capital_morningstar_dawncrest', name: '晨辉圣冠王都' };
        const cx = Number(cap.worldPos?.x ?? cap.x ?? -21);
        const cz = Number(cap.worldPos?.z ?? cap.z ?? 431);
        const fpR = Math.max(76.0, Number(cap.footprintRadius) || 90.5);

        let southWallMaxZ = cz + fpR + 34.6;
        let northWallMinZ = cz - fpR - 37.4;
        let eastWallMaxX = cx + fpR + 50.6;
        let westWallMinX = cx - fpR - 40.2;
        const loadedCap = this.kingdomDirector?.loadedInstances?.get?.(cap.id);
        if (loadedCap?.group) {
          loadedCap.group.updateMatrixWorld?.(true);
          const capBox = new THREE.Box3().setFromObject(loadedCap.group);
          if (Number.isFinite(capBox.max.z)) southWallMaxZ = Math.max(southWallMaxZ, capBox.max.z);
          if (Number.isFinite(capBox.min.z)) northWallMinZ = Math.min(northWallMinZ, capBox.min.z);
          if (Number.isFinite(capBox.max.x)) eastWallMaxX = Math.max(eastWallMaxX, capBox.max.x);
          if (Number.isFinite(capBox.min.x)) westWallMinX = Math.min(westWallMinX, capBox.min.x);
        }

        let plazaX = Number((cx + 77.0).toFixed(2));
        let plazaZ = Number((southWallMaxZ + 20.4).toFixed(2));
        if (this.macroGraph && typeof this.macroGraph.sampleMacro === 'function') {
          const candidates = [
            { x: cx + 77.0, z: southWallMaxZ + 20.4 },
            { x: cx - 27.0, z: northWallMinZ - 23.1 },
            { x: eastWallMaxX + 23.9, z: cz + 33.0 },
            { x: westWallMinX - 32.3, z: southWallMaxZ + 12.4 },
            { x: cx + 64.0, z: southWallMaxZ + 24.0 },
          ];
          let bestCand = null;
          let bestScore = -Infinity;
          for (let cIdx = 0; cIdx < candidates.length; cIdx++) {
            const cand = candidates[cIdx];
            const sCenter = this.macroGraph.sampleMacro(cand.x, cand.z);
            if (!sCenter || sCenter.isOcean || sCenter.isRiver) continue;
            const cSy = Number(sCenter.height) || 6.0;

            let maxDelta = 0;
            let wet = false;
            const shopProbes = [[-15, -10], [15, -10], [-15, 8], [15, 8], [0, 0]];
            for (let pi = 0; pi < shopProbes.length; pi++) {
              const sp = this.macroGraph.sampleMacro(cand.x + shopProbes[pi][0], cand.z + shopProbes[pi][1]);
              if (!sp || sp.isOcean || sp.isRiver) {
                wet = true;
                break;
              }
              maxDelta = Math.max(maxDelta, Math.abs((Number(sp.height) || cSy) - cSy));
            }
            if (wet) continue;

            const toCapX = cx - cand.x;
            const toCapZ = cz - cand.z;
            const toCapLen = Math.max(1.0, Math.hypot(toCapX, toCapZ));
            const ux = toCapX / toCapLen;
            const uz = toCapZ / toCapLen;
            const testCamX = cand.x - ux * 27.5 - uz * 1.8;
            const testCamZ = cand.z - uz * 27.5 + ux * 1.8;
            const testLookX = cand.x + ux * 3.5;
            const testLookZ = cand.z + uz * 3.5;

            let minClearM = Infinity;
            for (let step = 0; step <= 8; step++) {
              const t = step / 8;
              const rx = testCamX + (testLookX - testCamX) * t;
              const rz = testCamZ + (testLookZ - testCamZ) * t;
              const ry = (cSy + 9.4) * (1 - t) + (cSy + 3.4) * t;
              const sr = this.macroGraph.sampleMacro(rx, rz);
              if (!sr || sr.isOcean || sr.isRiver) {
                minClearM = -99;
                break;
              }
              minClearM = Math.min(minClearM, ry - (Number(sr.height) || cSy));

              const sx2 = (cand.x + 2.4) * (1 - t) + cand.x * t;
              const sz2 = (cand.z + 27.5) * (1 - t) + (cand.z - 3.5) * t;
              const sy2 = (cSy + 9.2) * (1 - t) + (cSy + 3.4) * t;
              const sr2 = this.macroGraph.sampleMacro(sx2, sz2);
              if (!sr2 || sr2.isOcean || sr2.isRiver) {
                minClearM = -99;
                break;
              }
              minClearM = Math.min(minClearM, sy2 - (Number(sr2.height) || cSy));
            }
            if (minClearM < 2.6) continue;

            const score = minClearM * 3.0 - maxDelta * 2.5 - cIdx * 0.25;
            if (score > bestScore) {
              bestScore = score;
              bestCand = cand;
            }
          }
          if (bestCand) {
            plazaX = Number(bestCand.x.toFixed(2));
            plazaZ = Number(bestCand.z.toFixed(2));
          }
        }

        const sy = sampleY(plazaX, plazaZ);
        const toCapX = cx - plazaX;
        const toCapZ = cz - plazaZ;
        const toCapLen = Math.max(1.0, Math.hypot(toCapX, toCapZ));
        const ux = toCapX / toCapLen;
        const uz = toCapZ / toCapLen;
        const camX = plazaX - ux * 27.5 - uz * 1.8;
        const camZ = plazaZ - uz * 27.5 + ux * 1.8;
        const rawCam = {
          x: Number(camX.toFixed(2)),
          y: Number(Math.max(sy + 9.4, sampleY(camX, camZ) + 3.4).toFixed(2)),
          z: Number(camZ.toFixed(2)),
        };
        const rawLook = {
          x: Number((plazaX + ux * 3.5).toFixed(2)),
          y: Number((sy + 3.4).toFixed(2)),
          z: Number((plazaZ + uz * 3.5).toFixed(2)),
        };
        const solved = this.solveRaycasterZeroOcclusionCameraPose(rawCam, rawLook, {
          minClearRatio: 0.72,
          minGroundClearM: 2.6,
        });

        return finalizeSite({
          preset,
          settlement: cap,
          subjectPos: { x: plazaX, y: Number(sy.toFixed(2)), z: plazaZ, yaw: Math.atan2(ux, uz) },
          cameraPos: solved.cameraPos,
          lookAt: rawLook,
          nearOcclusionHits: solved.nearOcclusionHits,
        });
      }
      case 'v19_04_character_creation_3d_turntable_wizard': {
        // Sunlit flat terrace (14.2h) + eye-level 3.1m distance + lookAt +0.85m right so hero stands in left 40% stage!
        const sx = 176.0;
        const sz = 260.0;
        const sy = sampleY(sx, sz);
        return finalizeSite({
          preset,
          subjectPos: { x: sx, y: Number(sy.toFixed(2)), z: sz, yaw: 0.22 },
          cameraPos: { x: Number((sx + 0.35).toFixed(2)), y: Number((sy + 1.35).toFixed(2)), z: Number((sz + 3.08).toFixed(2)) },
          lookAt: { x: Number((sx + 0.85).toFixed(2)), y: Number((sy + 1.18).toFixed(2)), z: Number(sz.toFixed(2)) },
        });
      }
      case 'v19_05_wardrobe_7slot_fashion_and_36_dye_studio': {
        // Sunlit flat terrace (14.2h) + eye-level 3.1m distance + lookAt +0.85m right so 7-slot dyed hero stands in left 40% stage!
        const sx = 188.0;
        const sz = 248.0;
        const sy = sampleY(sx, sz);
        return finalizeSite({
          preset,
          subjectPos: { x: sx, y: Number(sy.toFixed(2)), z: sz, yaw: 0.24 },
          cameraPos: { x: Number((sx + 0.35).toFixed(2)), y: Number((sy + 1.35).toFixed(2)), z: Number((sz + 3.08).toFixed(2)) },
          lookAt: { x: Number((sx + 0.85).toFixed(2)), y: Number((sy + 1.16).toFixed(2)), z: Number(sz.toFixed(2)) },
        });
      }
      case 'v19_06_banquet_restaurant_3d_table_plating': {
        // Open sunny banquet restaurant courtyard terrace (zero gorge cliffs!), framing banquet table & diners in left 52%
        const sx = 236.0;
        const sz = 164.0;
        const sy = sampleY(sx, sz);
        return finalizeSite({
          preset,
          subjectPos: { x: sx, y: Number(sy.toFixed(2)), z: sz, yaw: 0 },
          cameraPos: { x: Number((sx + 1.75).toFixed(2)), y: Number((sy + 2.15).toFixed(2)), z: Number((sz + 4.25).toFixed(2)) },
          lookAt: { x: Number((sx + 0.72).toFixed(2)), y: Number((sy + 1.02).toFixed(2)), z: Number((sz - 0.15).toFixed(2)) },
        });
      }
      case 'v19_07_bardic_instrument_playbar_and_crowd': {
        // Open sunlit town square (away from canyon retaining walls), hero facing camera playing lute with semicircle crowd
        const sx = 224.0;
        const sz = 200.0;
        const sy = sampleY(sx, sz);
        return finalizeSite({
          preset,
          subjectPos: { x: sx, y: Number(sy.toFixed(2)), z: sz, yaw: 0.22 },
          cameraPos: { x: Number((sx + 1.45).toFixed(2)), y: Number((sy + 2.18).toFixed(2)), z: Number((sz + 5.35).toFixed(2)) },
          lookAt: { x: Number(sx.toFixed(2)), y: Number((sy + 1.12).toFixed(2)), z: Number((sz + 0.25).toFixed(2)) },
        });
      }
      case 'v19_08_leased_premises_interior_and_staff': {
        const prem = LEASABLE_PREMISES_CATALOG.riverside_hearth_tavern || LEASABLE_PREMISES_LIST[0];
        const px = Number(prem.worldPos?.x ?? 74.0);
        const pz = Number(prem.worldPos?.z ?? 42.0) - Number(prem.interiorDimensionsM?.depthM || 8.0) * 0.45;
        const py = Number(prem.worldPos?.y ?? sampleY(px, pz));
        return finalizeSite({
          preset,
          premises: prem,
          subjectPos: { x: px, y: py, z: pz, yaw: 0 },
          cameraPos: { x: Number((px + 3.6).toFixed(2)), y: Number((py + 3.45).toFixed(2)), z: Number((pz + 5.8).toFixed(2)) },
          lookAt: { x: Number(px.toFixed(2)), y: Number((py + 1.05).toFixed(2)), z: Number((pz - 0.6).toFixed(2)) },
        });
      }
      case 'v19_09_maritime_caravel_sailing_and_pelagic_island': {
        const harbor = SIX_COASTAL_HARBOR_WHARVES[0];
        const island = OFFSHORE_ISLANDS_AND_REEFS[0];
        const ix = Number(island?.worldPos?.x ?? island?.x ?? 340);
        const iz = Number(island?.worldPos?.z ?? island?.z ?? 890);
        const hx = Number(harbor?.worldPos?.x ?? harbor?.x ?? 320);
        const hz = Number(harbor?.worldPos?.z ?? harbor?.z ?? 746);
        const dirX = ix - hx;
        const dirZ = iz - hz;
        const dirLen = Math.max(1.0, Math.hypot(dirX, dirZ));
        const ux = dirX / dirLen;
        const uz = dirZ / dirLen;
        const shipX = ix - ux * 58.0;
        const shipZ = iz - uz * 58.0;
        const headingYaw = Math.atan2(ux, uz);
        const perpX = uz;
        const perpZ = -ux;
        const camX = shipX - ux * 16.5 + perpX * 11.5;
        const camZ = shipZ - uz * 16.5 + perpZ * 11.5;
        return finalizeSite({
          preset,
          harbor,
          island,
          headingYaw,
          subjectPos: { x: Number(shipX.toFixed(2)), y: SEA_LEVEL_Y, z: Number(shipZ.toFixed(2)), yaw: headingYaw },
          cameraPos: { x: Number(camX.toFixed(2)), y: Number((SEA_LEVEL_Y + 7.2).toFixed(2)), z: Number(camZ.toFixed(2)) },
          lookAt: {
            x: Number((shipX + ux * 6.5).toFixed(2)),
            y: Number((SEA_LEVEL_Y + 2.4).toFixed(2)),
            z: Number((shipZ + uz * 6.5).toFixed(2)),
          },
        });
      }
      case 'v19_10_sparse_underground_myconid_and_lantern_bazaar': {
        const off = this.labyrinthInstanceController?.instanceOffset || { x: 2400, y: -65, z: 2400 };
        return finalizeSite({
          preset,
          floorNumber: 2,
          subjectPos: { x: off.x + 10.0, y: off.y, z: off.z + 10.0, yaw: 0.5 },
          cameraPos: { x: off.x + 21.5, y: off.y + 6.8, z: off.z + 22.5 },
          lookAt: { x: off.x + 10.0, y: off.y + 2.1, z: off.z + 10.0 },
        });
      }
      case 'v19_11_mining_vein_blast_furnace_and_anvil_smithing': {
        // Level quarry terrace with all nearby/far architecture grounded flush to getWalkableY(x, z)
        return finalizeSite({
          preset,
          ...makeGroundedVantage(200.0, 224.0, -0.42, 7.2, 2.85, 1.18, 1.6),
        });
      }
      case 'v19_12_alchemy_36_dye_and_oak_cask_brewing': {
        return finalizeSite({
          preset,
          ...makeGroundedVantage(-10.2, 10.2, -0.48, 6.8, 2.65, 1.15, 1.5),
        });
      }
      case 'v19_13_coaching_post_entourage_and_meadow_critters': {
        const bridge =
          scenic.find((p) => /Bridge|Arch|Viaduct/i.test(String(p.className || p.archetypeId || ''))) ||
          { x: 34.0, z: -18.0 };
        const bx = Number(bridge.x ?? bridge.worldPos?.x ?? 34.0);
        const bz = Number(bridge.z ?? bridge.worldPos?.z ?? -18.0);
        return finalizeSite({
          preset,
          bridge,
          ...makeGroundedVantage(bx, bz, 0.62, 13.5, 4.6, 1.45, 1.8),
        });
      }
      case 'v19_14_over_shoulder_contextual_npc_dialogue': {
        // Cinematic two-character over-the-shoulder close-up: Hero 1.55m from camera in left-foreground,
        // Master Tailor 2.10m ahead before Couture Boutique doorway facing Hero
        const sx = 212.0;
        const sz = 224.0;
        const sy = sampleY(sx, sz);
        return finalizeSite({
          preset,
          subjectPos: { x: sx, y: Number(sy.toFixed(2)), z: sz, yaw: Math.PI },
          npcPos: { x: Number((sx + 0.16).toFixed(2)), y: Number(sampleY(sx + 0.16, sz - 2.1).toFixed(2)), z: Number((sz - 2.1).toFixed(2)) },
          cameraPos: { x: Number((sx + 0.56).toFixed(2)), y: Number((sy + 1.54).toFixed(2)), z: Number((sz + 1.45).toFixed(2)) },
          lookAt: { x: Number((sx + 0.12).toFixed(2)), y: Number((sy + 1.36).toFixed(2)), z: Number((sz - 2.1).toFixed(2)) },
        });
      }
      case 'v19_15_bg3_tactical_combat_cutaway_and_spell_vfx': {
        // Open flat tactical arena with full 2nd/3rd-story & front-facade cutaway and centered 8-school spell burst
        return finalizeSite({
          preset,
          ...makeGroundedVantage(188.0, 260.0, 0.62, 15.6, 11.2, 1.15, 4.0),
        });
      }
      case 'v19_16_multiplayer_4peer_coop_and_royal_prison': {
        // Sunny 14.5h Royal Prison front lawn: downward-tilted lookAt frames 4 dyed teammates in upper 52% of screen!
        const px = 236.0;
        const pz = 140.0;
        const py = sampleY(px, pz);
        return finalizeSite({
          preset,
          subjectPos: { x: px, y: Number(py.toFixed(2)), z: pz, yaw: 0 },
          cameraPos: { x: Number(px.toFixed(2)), y: Number((py + 1.98).toFixed(2)), z: Number((pz + 7.65).toFixed(2)) },
          lookAt: { x: Number(px.toFixed(2)), y: Number((py - 0.52).toFixed(2)), z: Number((pz - 0.85).toFixed(2)) },
        });
      }
      default:
        return finalizeSite({ preset, ...makeGroundedVantage(0, 0, 0.45, 14.0, 4.5, 1.4) });
    }
  }

  /**
   * Prunes and disposes BufferGeometry for chunks, settlements, scenic landmarks, regional facilities,
   * monuments, and temporary waterfall cascades far from (focusX, focusZ) to keep VRAM/V8 heap lean
   * when jumping between showcase presets or distant regions.
   */
  pruneDistantWorldGeometriesAround(focusX = this._focusX, focusZ = this._focusZ, options = {}) {
    const fx = Number(focusX) || 0;
    const fz = Number(focusZ) || 0;
    const keepChunkR = Math.max(1, Number(options.keepChunkRadius ?? 3));
    const keepSettlementR = Math.max(120.0, Number(options.keepSettlementRadiusM ?? 340.0));
    const keepFacilitySq = Math.pow(Math.max(110.0, Number(options.keepFacilityRadiusM ?? 240.0)), 2);

    let unloadedChunks = 0;
    let unloadedSettlements = 0;
    let unloadedFacilities = 0;

    if (this.chunkStreamer?.loadedChunks) {
      const centerCx = clamp(Math.floor(fx / CHUNK_SPAN_M), MIN_CONTINENT_CHUNK_IDX, MAX_CONTINENT_CHUNK_IDX);
      const centerCz = clamp(Math.floor(fz / CHUNK_SPAN_M), MIN_CONTINENT_CHUNK_IDX, MAX_CONTINENT_CHUNK_IDX);
      for (const [key, rec] of Array.from(this.chunkStreamer.loadedChunks.entries())) {
        if (Math.abs(rec.cx - centerCx) > keepChunkR || Math.abs(rec.cz - centerCz) > keepChunkR) {
          this.chunkStreamer.unloadChunk(key);
          unloadedChunks++;
        }
      }
      if (Array.isArray(this.chunkStreamer.pendingQueue)) {
        this.chunkStreamer.pendingQueue = this.chunkStreamer.pendingQueue.filter((item) => {
          const keep = Math.abs(item.cx - centerCx) <= keepChunkR && Math.abs(item.cz - centerCz) <= keepChunkR;
          if (!keep) this.chunkStreamer.pendingSet?.delete?.(item.key);
          return keep;
        });
      }
      this.chunkStreamer.renderRadius = Math.min(this.chunkStreamer.renderRadius || 3, keepChunkR);
      this.chunkStreamer.unloadRadius = Math.max(keepChunkR + 1, 3);
    }

    if (this.kingdomDirector?.loadedInstances) {
      for (const [sid, rec] of Array.from(this.kingdomDirector.loadedInstances.entries())) {
        const sp = rec?.spec?.worldPos || rec?.worldPos || this.kingdomDirector.settlementMap?.get?.(sid)?.worldPos;
        const sx = Number(sp?.x ?? 0);
        const sz = Number(sp?.z ?? 0);
        const fpR = Number(rec?.spec?.footprintRadius ?? 56.0);
        if (Math.hypot(sx - fx, sz - fz) > keepSettlementR + fpR) {
          this.kingdomDirector.unloadSettlement3D?.(sid);
          unloadedSettlements++;
        }
      }
      this.kingdomDirector.loadRadiusM = 310.0;
      this.kingdomDirector.unloadRadiusM = 420.0;
    }

    if (this.scenicArchitectureDirector?.loadedRecords?.size > 0) {
      this.scenicArchitectureDirector.primeAround(fx, fz, 190.0);
    }
    if (this.hostileDomainDirector?.loadedSites?.size > 0) {
      this.hostileDomainDirector.updateStreamingAt(fx, fz, 195.0);
    }
    if (this.neutralEnclaveDirector?.loadedSites?.size > 0) {
      this.neutralEnclaveDirector.updateStreamingAt(fx, fz, 195.0);
    }
    this._unloadDistantExpansions(fx, fz);

    for (const [key, rec] of Array.from(this.loadedRegionalFacilities.entries())) {
      const dx = rec.x - fx;
      const dz = rec.z - fz;
      if (dx * dx + dz * dz > keepFacilitySq) {
        this.regionalFacilitiesGroup.remove(rec.mesh);
        disposeGroupGeometries(rec.mesh);
        this.loadedRegionalFacilities.delete(key);
        unloadedFacilities++;
      }
    }
    for (const [id, rec] of Array.from(this.loadedLabyrinthMonuments.entries())) {
      const dx = rec.x - fx;
      const dz = rec.z - fz;
      if (dx * dx + dz * dz > keepFacilitySq) {
        this.labyrinthMonumentsGroup.remove(rec.mesh);
        disposeGroupGeometries(rec.mesh);
        this.loadedLabyrinthMonuments.delete(id);
        unloadedFacilities++;
      }
    }
    for (const [id, rec] of Array.from(this.loadedGriffonRoosts.entries())) {
      const dx = rec.x - fx;
      const dz = rec.z - fz;
      if (dx * dx + dz * dz > keepFacilitySq) {
        this.griffonRoostsGroup.remove(rec.mesh);
        this.loadedGriffonRoosts.delete(id);
      }
    }
    for (const [id, rec] of Array.from(this.loadedCausalRoadProps.entries())) {
      const dx = rec.x - fx;
      const dz = rec.z - fz;
      if (dx * dx + dz * dz > keepFacilitySq) {
        this.causalRoadPropsGroup.remove(rec.mesh);
        this.loadedCausalRoadProps.delete(id);
      }
    }
    for (const [id, rec] of Array.from(this.loadedOutskirtsProps.entries())) {
      const dx = rec.x - fx;
      const dz = rec.z - fz;
      if (dx * dx + dz * dz > keepFacilitySq) {
        this.outskirtsAndEnclavePropsGroup.remove(rec.mesh);
        this.loadedOutskirtsProps.delete(id);
      }
    }

    if (this._monsoonCliffWaterfallGroup && !options.keepWaterfallCascade) {
      const wfPos = this._monsoonCliffWaterfallGroup.children?.[1]?.position;
      if (!wfPos || Math.hypot(wfPos.x - fx, wfPos.z - fz) > 140.0) {
        if (this._monsoonCliffWaterfallGroup.parent) {
          this._monsoonCliffWaterfallGroup.parent.remove(this._monsoonCliffWaterfallGroup);
        }
        disposeGroupGeometries(this._monsoonCliffWaterfallGroup);
        this._monsoonCliffWaterfallGroup = null;
      }
    }

    const hzCache = this.horizonSkirt?._chunkGeometryCache;
    if (hzCache && typeof hzCache.size === 'number' && hzCache.size > 384) {
      let toDrop = hzCache.size - 256;
      for (const k of hzCache.keys()) {
        hzCache.delete(k);
        if (--toDrop <= 0) break;
      }
    }

    this._raycastCacheDirty = true;
    return { unloadedChunks, unloadedSettlements, unloadedFacilities };
  }

  /**
   * Evaluates THREE.Raycaster sightline intersections in [0.1m, maxDistRatio * dist] along the center
   * ray AND optional +-20 deg horizontal frustum corner rays in [0.1m, 5.5m] to prevent roof-eave grazing.
   */
  countNearFieldWallOcclusions(cameraPos, lookAt, maxDistRatio = 0.70, options = {}) {
    if (!this.scene || !cameraPos || !lookAt) {
      return { hitCount: 0, centerHitCount: 0, edgeHitCount: 0, distanceM: 0, hits: [] };
    }
    this.scene.updateMatrixWorld?.(true);
    const origin = new THREE.Vector3(Number(cameraPos.x) || 0, Number(cameraPos.y) || 0, Number(cameraPos.z) || 0);
    const target = new THREE.Vector3(Number(lookAt.x) || 0, Number(lookAt.y) || 0, Number(lookAt.z) || 0);
    const dir = target.clone().sub(origin);
    const dist = dir.length();
    if (!Number.isFinite(dist) || dist <= 0.25) {
      return { hitCount: 0, centerHitCount: 0, edgeHitCount: 0, distanceM: Number(dist.toFixed(2)) || 0, hits: [] };
    }
    dir.normalize();
    const farLimit = Math.max(0.2, dist * clamp(Number(maxDistRatio) || 0.70, 0.2, 0.92));

    const filterRayHits = (rayOrigin, rayDir, rayFar, rayTag, excludeGroundForEdges = false) => {
      const rc = new THREE.Raycaster(rayOrigin, rayDir, 0.1, rayFar);
      const rawHits = rc.intersectObjects(this.scene.children, true);
      const out = [];
      for (let i = 0; i < rawHits.length; i++) {
        const h = rawHits[i];
        const obj = h?.object;
        if (!obj || !obj.isMesh) continue;
        let cur = obj;
        let vis = true;
        let isIgnored = false;
        while (cur) {
          if (!cur.visible) {
            vis = false;
            break;
          }
          if (
            cur.userData?.isActorMesh ||
            cur.userData?.entity ||
            cur.userData?.patrolSquadId ||
            cur.userData?.neutralEnclaveActorId ||
            cur.userData?._v19ShowcaseSpellVfx ||
            cur.userData?._v19ShowcaseTableProp
          ) {
            isIgnored = true;
            break;
          }
          const nm = String(cur.name || '');
          if (/water|weather|cloud|sky|rainbow|spore|mote|curtain|ripple|wake|spray|horizon_long_river|plinth/i.test(nm)) {
            isIgnored = true;
            break;
          }
          if (excludeGroundForEdges && (cur === this.chunkStreamer?.chunkGroup || /^chunk_/i.test(nm) || /ground_fabric|apron|street_/i.test(nm))) {
            isIgnored = true;
            break;
          }
          cur = cur.parent;
        }
        if (!vis || isIgnored) continue;
        out.push({
          ray: rayTag,
          distanceM: Number(h.distance.toFixed(2)),
          name: obj.name || '',
          parentName: obj.parent?.name || '',
        });
      }
      return out;
    };

    const centerHits = filterRayHits(origin, dir, farLimit, 'center', false);
    const edgeHits = [];

    if (options.checkFrustumEdges !== false && dist >= 3.6) {
      const nearEdgeLimitM = Math.min(Number(options.nearEdgeLimitM ?? 5.5), dist * 0.85);
      const worldUp = new THREE.Vector3(0, 1, 0);
      const rightAxis = new THREE.Vector3().crossVectors(dir, worldUp);
      if (rightAxis.lengthSq() > 1e-4) {
        rightAxis.normalize();
        const upAxis = new THREE.Vector3().crossVectors(rightAxis, dir).normalize();
        const yawRad20 = (20.0 * Math.PI) / 180.0;
        const pitchUpRad9 = (9.0 * Math.PI) / 180.0;
        const edgeProbes = [
          { tag: 'left_20deg', yaw: -yawRad20, pitch: 0 },
          { tag: 'right_20deg', yaw: yawRad20, pitch: 0 },
          { tag: 'top_left_20deg', yaw: -yawRad20, pitch: pitchUpRad9 },
          { tag: 'top_right_20deg', yaw: yawRad20, pitch: pitchUpRad9 },
        ];
        for (let ei = 0; ei < edgeProbes.length; ei++) {
          const ep = edgeProbes[ei];
          const eDir = dir
            .clone()
            .applyAxisAngle(worldUp, -ep.yaw)
            .addScaledVector(upAxis, Math.tan(ep.pitch))
            .normalize();
          const eHits = filterRayHits(origin, eDir, nearEdgeLimitM, ep.tag, true);
          for (let hi = 0; hi < eHits.length; hi++) edgeHits.push(eHits[hi]);
        }
      }
    }

    const allHits = [...centerHits, ...edgeHits];
    return {
      hitCount: allHits.length,
      centerHitCount: centerHits.length,
      edgeHitCount: edgeHits.length,
      distanceM: Number(dist.toFixed(2)),
      hits: allHits,
    };
  }

  /**
   * Automatically verifies and, if needed, elevates or shifts cameraPos to an open street-center
   * unobstructed vantage so THREE.Raycaster center hits in [0.1m, 0.70 * dist] AND +-20 deg
   * horizontal frustum edge hits in [0.1m, 5.5m] both equal 0.
   */
  solveRaycasterZeroOcclusionCameraPose(cameraPos, lookAt, options = {}) {
    const baseCam = {
      x: Number(cameraPos?.x) || 0,
      y: Number(cameraPos?.y) || 6.0,
      z: Number(cameraPos?.z) || 0,
    };
    if (!this.scene || !lookAt) {
      return { cameraPos: baseCam, adjusted: false, nearOcclusionHits: 0 };
    }
    const ratio = Number(options.minClearRatio ?? 0.70);
    const minGroundClearM = Number(options.minGroundClearM ?? 1.45);
    const edgeOpts = {
      checkFrustumEdges: options.checkFrustumEdges !== false,
      nearEdgeLimitM: Number(options.nearEdgeLimitM ?? 5.5),
    };
    const initialCheck = this.countNearFieldWallOcclusions(baseCam, lookAt, ratio, edgeOpts);
    if (initialCheck.hitCount === 0) {
      return { cameraPos: baseCam, adjusted: false, nearOcclusionHits: 0 };
    }

    const dx = baseCam.x - (Number(lookAt.x) || 0);
    const dz = baseCam.z - (Number(lookAt.z) || 0);
    const horizLen = Math.max(0.5, Math.hypot(dx, dz));
    const backX = dx / horizLen;
    const backZ = dz / horizLen;
    const rightX = backZ;
    const rightZ = -backX;

    const liftSteps = [0.0, 2.2, 4.5, 7.2, 10.2, 13.8];
    const latSteps = [0.0, -3.4, 3.4, -6.8, 6.8];
    const pullSteps = [0.0, -2.2, 3.0, -4.2, 6.2];

    let bestCam = baseCam;
    let bestHits = initialCheck.hitCount;

    for (let li = 0; li < liftSteps.length; li++) {
      const lift = liftSteps[li];
      for (let pi = 0; pi < pullSteps.length; pi++) {
        const pull = pullSteps[pi];
        for (let si = 0; si < latSteps.length; si++) {
          const lat = latSteps[si];
          if (lift === 0 && pull === 0 && lat === 0) continue;
          const cx = Number((baseCam.x + backX * pull + rightX * lat).toFixed(2));
          const cz = Number((baseCam.z + backZ * pull + rightZ * lat).toFixed(2));
          const groundY = Number(this.getWalkableY(cx, cz) ?? this._sampleRawTerrainElevation(cx, cz) ?? baseCam.y);
          const cy = Number(Math.max(baseCam.y + lift, groundY + minGroundClearM).toFixed(2));
          const candCam = { x: cx, y: cy, z: cz };
          const chk = this.countNearFieldWallOcclusions(candCam, lookAt, ratio, edgeOpts);
          if (chk.hitCount === 0) {
            return { cameraPos: candCam, adjusted: true, nearOcclusionHits: 0 };
          }
          if (chk.hitCount < bestHits) {
            bestHits = chk.hitCount;
            bestCam = candCam;
          }
        }
      }
    }

    return { cameraPos: bestCam, adjusted: bestCam !== baseCam, nearOcclusionHits: bestHits };
  }

  _clearDirectorShowcaseStagingGroup() {
    if (this._v19DirectorShowcaseGroup) {
      if (this._v19DirectorShowcaseGroup.parent) {
        this._v19DirectorShowcaseGroup.parent.remove(this._v19DirectorShowcaseGroup);
      }
      disposeGroupGeometries(this._v19DirectorShowcaseGroup);
      this._v19DirectorShowcaseGroup = null;
    }
    this._v19ActiveEnhancedPresetKey = null;
  }

  /**
   * Direct World-Director V19 16-Preset Switcher with Distant BufferGeometry Reclamation,
   * On-Demand Target Domain Materialization (#02 Village Well Open Plaza, #03 Royal Boulevard,
   * #04/#05 14.2h 3-Point Studio Lighting & Left-40% Framing, #06 Sunny Banquet Terrace 4 Dishes,
   * #07 Open Plaza Lute Crowd, #11 Grounded Skyline, #14 Face-to-Face Over-Shoulder Dialogue,
   * #15 Full Front-Wall Cutaway & 8-School Spell Burst, #16 14.5h Prison Lawn 4 Dyed Co-op Peers),
   * and THREE.Raycaster Center + +-20 deg Frustum-Edge 0-Occlusion Verification.
   */
  applyV19ShowcasePreset(presetIdOrNumber = 1, options = {}) {
    const preset = resolveCanonicalV19ShowcasePreset(presetIdOrNumber);
    if (!preset) {
      return {
        ok: false,
        reason: 'UNKNOWN_V19_SHOWCASE_PRESET',
        requested: presetIdOrNumber,
        supportedPresets: [...V19_SHOWCASE_PRESET_IDS],
      };
    }

    // 1. Clean up prior domain overlays & staging meshes
    this._clearDirectorShowcaseStagingGroup();
    this.restoreTemporarilyClearedShowcaseOccluders();
    this._activeV19ShowcasePresetId = preset.id;
    if (this.isInsideSubterraneanLabyrinth() && preset.domain !== 'subterranean_factions') {
      this.exitSubterraneanLabyrinthToSurface();
    }
    if (this._currentWorldDomain === V19_WORLD_DOMAINS.MARITIME_SEAFARING && preset.domain !== 'maritime_seafaring') {
      this.exitMaritimeSailingDomain();
    }
    if (
      this._currentWorldDomain === V19_WORLD_DOMAINS.LEASED_PREMISES_INTERIOR &&
      preset.domain !== 'leased_premises_interior'
    ) {
      this.exitLeasedPremisesInterior();
    }

    // 2. Materialize target domain prerequisites before resolving grounded vantage
    if (preset.id === 'v19_09_maritime_caravel_sailing_and_pelagic_island' || preset.domain === 'maritime_seafaring') {
      this.ensureMaritimeWorldMaterialized();
    }
    if (preset.id === 'v19_06_banquet_restaurant_3d_table_plating') {
      this.ensureV19TabletopMealsMaterialized();
    }

    const siteInfo = this.resolveV19ShowcaseSiteAndVantage(preset.id, { ...options, _internalRefresh: true });
    let subjectPos = { ...siteInfo.subjectPos };
    let cameraPos = { ...siteInfo.cameraPos };
    let lookAt = { ...siteInfo.lookAt };
    this._activeV19ShowcaseSubjectPos = { ...subjectPos };

    // 3. Reclaim distant old chunks & far settlement BufferGeometry BEFORE building target chunks
    const chunkRadius = Math.max(1, Number(options.chunkRadius ?? 2));
    const prunedStats = this.pruneDistantWorldGeometriesAround(subjectPos.x, subjectPos.z, {
      keepChunkRadius: Math.max(chunkRadius + 1, 3),
      keepWaterfallCascade: preset.id === 'v19_01_four_layer_water_and_double_rainbow',
    });

    // 4. Sync time of day, season & weather curtain
    this._hourOfDay = preset.hourOfDay;
    this.setSeason(preset.seasonId);
    this.setWeatherImmediate(preset.weatherId, 1.0);

    // 5. Materialize target preset chunks & specialized 3D domain assets on demand
    const stageGroup = new THREE.Group();
    stageGroup.name = 'V19WorldDirectorShowcaseStagingGroup';
    this._v19DirectorShowcaseGroup = stageGroup;
    this.scene?.add?.(stageGroup);
    this._ownedSceneRoots?.add(stageGroup);

    if (preset.domain === 'subterranean_factions') {
      this.enterSubterraneanLabyrinthStratum(2, { sizeTier: 'medium' });
      this._mountV19SubterraneanSparseFactionsAndBeetles(2, 2);
      const myconidEnc =
        (this._v19SubterraneanEnclaveAnchors || []).find((a) =>
          String(a.factionId || a.archetypeId || '').includes('myconid')
        ) || this._v19SubterraneanEnclaveAnchors?.[0];
      if (myconidEnc?.worldPos) {
        subjectPos = {
          x: Number(myconidEnc.worldPos.x),
          y: Number(myconidEnc.worldPos.y),
          z: Number(myconidEnc.worldPos.z),
          yaw: 0.4,
        };
        cameraPos = {
          x: Number((subjectPos.x + 9.4).toFixed(2)),
          y: Number((subjectPos.y + 5.6).toFixed(2)),
          z: Number((subjectPos.z + 11.2).toFixed(2)),
        };
        lookAt = {
          x: Number(subjectPos.x.toFixed(2)),
          y: Number((subjectPos.y + 1.85).toFixed(2)),
          z: Number(subjectPos.z.toFixed(2)),
        };
      }
      this._setCurrentWorldDomain(V19_WORLD_DOMAINS.SUBTERRANEAN_FACTIONS, 'domain_subterranean_preset');
    } else if (preset.domain === 'leased_premises_interior') {
      const premId = siteInfo.premises?.id || 'riverside_hearth_tavern';
      this.enterLeasedPremisesInterior(premId, { walletGold: 1800 });
    } else if (preset.domain === 'maritime_seafaring') {
      const harborId = siteInfo.harbor?.id || SIX_COASTAL_HARBOR_WHARVES[0]?.id;
      this.enterMaritimeSailingDomain({
        harborId,
        vesselId: 'coastal_wooden_skiff',
        walletGold: 2400,
      });
      const vessel = this.maritimeDirector?.activeVessel;
      if (vessel) {
        vessel.x = subjectPos.x;
        vessel.y = subjectPos.y;
        vessel.z = subjectPos.z;
        vessel.headingYaw = Number(siteInfo.headingYaw ?? 0.35);
        if (vessel.meshGroup) {
          vessel.meshGroup.position.set(subjectPos.x, subjectPos.y, subjectPos.z);
          vessel.meshGroup.rotation.y = vessel.headingYaw;
          vessel.meshGroup.updateMatrixWorld?.(true);
        }
      }
    } else {
      // Surface continent domain: prime target chunks around subject & camera
      this.ensureChunksAround(subjectPos.x, subjectPos.z, chunkRadius, {
        strictRadius: true,
        pruneDistant: false,
        skipHorizonFlush: Boolean(options.skipHorizonFlush),
      });
      this.ensureChunksAround(cameraPos.x, cameraPos.z, Math.max(1, chunkRadius - 1), {
        strictRadius: true,
        pruneDistant: false,
        skipHorizonFlush: true,
      });

      const refreshedSite = this.resolveV19ShowcaseSiteAndVantage(preset.id, { ...options, _internalRefresh: true });
      subjectPos = { ...refreshedSite.subjectPos };
      cameraPos = { ...refreshedSite.cameraPos };
      lookAt = { ...refreshedSite.lookAt };
      this._activeV19ShowcaseSubjectPos = { ...subjectPos };

      const hasExternalMainStaging = Boolean(this.scene?.getObjectByName?.('V19ShowcaseStagingGroup3D'));
      if (
        preset.id === 'v19_03_royal_capital_specialized_shops_boulevard' &&
        options.skipDirectorStaging !== true &&
        !hasExternalMainStaging
      ) {
        const bx = subjectPos.x;
        const bz = subjectPos.z;
        const viewAz = Math.atan2(cameraPos.x - lookAt.x, cameraPos.z - lookAt.z);
        const fwdX = Math.sin(viewAz);
        const fwdZ = Math.cos(viewAz);
        const rightX = Math.cos(viewAz);
        const rightZ = -Math.sin(viewAz);
        const boulevardShops = [
          { id: 'grand_domed_auction_house', lat: -14.2, along: -9.5, yaw: viewAz + 0.32 },
          { id: 'silk_brocade_fashion_boutique', lat: 14.0, along: -8.8, yaw: viewAz - 0.32 },
          { id: 'master_luthier_instrument_conservatory', lat: -13.6, along: 5.8, yaw: viewAz + 0.45 },
          { id: 'blooming_florist_and_herb_garden_shop', lat: 13.4, along: 6.2, yaw: viewAz - 0.42 },
        ];
        for (const sh of boulevardShops) {
          const wx = bx + rightX * sh.lat + fwdX * sh.along;
          const wz = bz + rightZ * sh.lat + fwdZ * sh.along;
          const wy = this.getWalkableY(wx, wz, subjectPos.y);
          const bMesh = buildSpecializedCivicOrCommercialBuilding3D(sh.id, {
            position: { x: wx, y: wy, z: wz },
            rotationY: sh.yaw,
          });
          stageGroup.add(bMesh);
        }
      } else if (preset.id === 'v19_11_mining_vein_blast_furnace_and_anvil_smithing') {
        this.ensureV19MineralVeinsMaterialized({
          focusX: subjectPos.x,
          focusZ: subjectPos.z,
          radiusM: 140.0,
          domain: V19_WORLD_DOMAINS.SURFACE_CONTINENT,
        });
        if (!hasExternalMainStaging && options.skipDirectorStaging !== true) {
          const armoryY = this.getWalkableY(subjectPos.x - 2.0, subjectPos.z - 9.5, subjectPos.y);
          const armoryShop = buildSpecializedCivicOrCommercialBuilding3D('weapon_and_armory_guild_shop', {
            position: { x: subjectPos.x - 2.0, y: armoryY, z: subjectPos.z - 9.5 },
            rotationY: 0.12,
          });
          stageGroup.add(armoryShop);
          const veinIds = [
            MINERAL_VEINS_24_CATALOG[0]?.id,
            MINERAL_VEINS_24_CATALOG[1]?.id,
            MINERAL_VEINS_24_CATALOG[2]?.id,
          ].filter(Boolean);
          for (let vi = 0; vi < veinIds.length; vi++) {
            const vx = subjectPos.x - 3.0 + vi * 1.65;
            const vz = subjectPos.z + 1.1 - vi * 0.4;
            const vy = this.getWalkableY(vx, vz, subjectPos.y);
            const vNode = this.miningAndGeologyDirector?.spawnMineralVeinNode?.(
              veinIds[vi],
              { x: vx, y: vy, z: vz },
              { nodeId: `v19_showcase11_stage_${vi + 1}` }
            );
            if (vNode?.anchorGroup) {
              if (vi === 1) this.miningAndGeologyDirector?.strikeVeinWithPickaxe?.(vNode.nodeId, 45);
              if (vi === 2) this.miningAndGeologyDirector?.strikeVeinWithPickaxe?.(vNode.nodeId, 95);
              stageGroup.add(vNode.anchorGroup);
            }
          }
        }
      }

      this.clearShowcaseSightlineCorridor(cameraPos, lookAt, 9.5);
    }

    // 6. Enforce THREE.Raycaster 0 near-field wall & +-20 deg frustum-edge occlusion across all 16 presets
    const allowCloseFraming =
      preset.id === 'v19_04_character_creation_3d_turntable_wizard' ||
      preset.id === 'v19_05_wardrobe_7slot_fashion_and_36_dye_studio' ||
      preset.id === 'v19_09_maritime_caravel_sailing_and_pelagic_island' ||
      preset.id === 'v19_14_over_shoulder_contextual_npc_dialogue';
    const solvedPose = this.solveRaycasterZeroOcclusionCameraPose(cameraPos, lookAt, {
      minClearRatio: 0.70,
      minGroundClearM: allowCloseFraming ? 1.15 : 1.6,
      checkFrustumEdges: !allowCloseFraming && preset.domain === 'surface_continent',
      nearEdgeLimitM: 5.5,
    });
    cameraPos = solvedPose.cameraPos;

    this._focusX = subjectPos.x;
    this._focusZ = subjectPos.z;
    this._playerPos = { x: subjectPos.x, y: subjectPos.y, z: subjectPos.z };

    const cam = this.cameraController?.camera || this.renderer3d?.camera || this.sceneRenderer?.camera || null;
    if (cam) {
      cam.position.set(cameraPos.x, cameraPos.y, cameraPos.z);
      if (Number.isFinite(preset.fov) && cam.fov !== preset.fov) {
        cam.fov = preset.fov;
        cam.updateProjectionMatrix?.();
      }
      cam.lookAt?.(lookAt.x, lookAt.y, lookAt.z);
      cam.updateMatrixWorld?.(true);
    }

    return {
      ok: true,
      presetId: preset.id,
      presetNumber: preset.number,
      presetIndex: preset.index,
      titleZh: preset.titleZh,
      domain: preset.domain,
      weatherId: preset.weatherId,
      seasonId: preset.seasonId,
      hourOfDay: preset.hourOfDay,
      fov: preset.fov,
      subjectPos,
      cameraPos,
      lookAt,
      cameraAdjustedByRaycaster: solvedPose.adjusted,
      nearOcclusionHits: solvedPose.nearOcclusionHits,
      loadedChunks: this.chunkStreamer?.loadedChunks?.size ?? 0,
      prunedStats,
    };
  }

  getV19ShowcaseLandmarksCatalog() {
    return V19_SHOWCASE_PRESETS_16.map((p) =>
      this.resolveV19ShowcaseSiteAndVantage(p.id, { _catalogReadOnly: true })
    );
  }

  getV18ShowcaseLandmarksCatalog() {
    const base = typeof this.getV17ShowcaseLandmarksCatalog === 'function'
      ? this.getV17ShowcaseLandmarksCatalog()
      : [];
    const surfaceGates = this.getLabyrinthSurfaceEntrances().map((e) => ({
      id: `v18_sunken_gate_${e.id}`,
      category: 'labyrinth_surface_entrance',
      nameZh: e.nameZh,
      x: e.x,
      y: e.sunkenFloorY,
      z: e.z,
      targetStratumFloor: e.targetStratumFloor,
      targetStratumId: e.targetStratumId,
      cameraViewpoint: e.cameraViewpoint || null,
    }));
    return [...base, ...surfaceGates];
  }
}

export function getV18ShowcaseLandmarksCatalog(worldDirector) {
  if (worldDirector && typeof worldDirector.getV18ShowcaseLandmarksCatalog === 'function') {
    return worldDirector.getV18ShowcaseLandmarksCatalog();
  }
  const tempDirector = new UnifiedOpenWorldDirector({
    fastBoot: true,
    primeInitialChunks: false,
    enableFauna: false,
  });
  const catalog = tempDirector.getV18ShowcaseLandmarksCatalog();
  tempDirector.dispose();
  return catalog;
}

export function getV17ShowcaseLandmarksCatalog(worldDirector) {
  if (worldDirector && typeof worldDirector.getV17ShowcaseLandmarksCatalog === 'function') {
    return worldDirector.getV17ShowcaseLandmarksCatalog();
  }
  const tempDirector = new UnifiedOpenWorldDirector({
    fastBoot: true,
    primeInitialChunks: false,
    enableFauna: false,
  });
  const catalog = tempDirector.getV17ShowcaseLandmarksCatalog();
  tempDirector.dispose();
  return catalog;
}

export function getV16ShowcaseLandmarksCatalog(worldDirector) {
  if (worldDirector && typeof worldDirector.getV16ShowcaseLandmarksCatalog === 'function') {
    return worldDirector.getV16ShowcaseLandmarksCatalog();
  }
  const tempDirector = new UnifiedOpenWorldDirector({
    fastBoot: true,
    primeInitialChunks: false,
    enableFauna: false,
  });
  const catalog = tempDirector.getV16ShowcaseLandmarksCatalog();
  tempDirector.dispose();
  return catalog;
}

export function getV15ShowcaseLandmarksCatalog(worldDirector) {
  return getV16ShowcaseLandmarksCatalog(worldDirector);
}

export default UnifiedOpenWorldDirector;
