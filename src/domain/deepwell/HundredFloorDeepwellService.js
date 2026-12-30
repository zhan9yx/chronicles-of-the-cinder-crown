/**
 * @file src/domain/deepwell/HundredFloorDeepwellService.js
 * Wave 8 Track B Round B7 (W8-B7-08): Original Hundred-Floor Deepwell Labyrinth Network.
 *
 * Unifies the Grand Freeport Main Counterweight Hoist and 14 outer wilderness side shafts
 * into a single world-scoped 100-floor subterranean labyrinth (`deepwellId = deriveWorldDeepwellId(worldSeed)`):
 * - Grand Freeport collar & counterweight hoist (`c9_fpt_deepwell_collar_plaza`,
 *   `c9_fpt_counterweight_winch_tower`, `c11_veh_deepwell_vertical_hoistpod`) descends directly
 *   to Floor 1 or any unlocked 10-floor relay safe camp (`10, 20, ..., 100`).
 * - 14 outer wilderness side shafts connect directly into intermediate strata of the exact same
 *   `deepwellId`; opening `c9_dws_str_bronze_hydro_hatch` from inside unlocks a bidirectional
 *   surface shortcut and commits `custom.deepwell.shaft.unlocked` (`deepwell.shaft.unlocked`)
 *   to `RegionDeltaStore` (`omitsFullDomainBundle: true`).
 * - Floors 1..100 span 10 vertical ecological strata (`F01-10` .. `F91-100`), deterministically
 *   orchestrating real Track C C10 fungi/crystals and C11 physical traps/puzzles on every floor.
 * - Every 10th floor (`10, 20, ..., 100`) provides a Relay Safe Camp (real C11 shelters, cookpot,
 *   whetstone forge, field cot, waypoint beacon, and safe extraction with carried loot) paired
 *   with an original Floor-Guardian Megastructure Boss bound to real C8 arena mechanisms.
 * - 12 Rare Hidden Secret Floors (`pack_c9_deepwell_secret_floors_and_bosses`) trigger via
 *   mechanism resonance, side-shaft anomalies, or qualitative serendipity (`HiddenLuckService`),
 *   filtering rare boss drops strictly through `WorldLootAvailability` and settling `world_unique`
 *   single-copy minting + co-op witness Personal Travel Journal entries through `RewardGrantService`.
 */

import {
  deriveWorldDeepwellId,
  HubTopologyRegistry,
} from '../../world/HubTopology.js';
import { RegionDeltaStore } from '../../world/regions/RegionDeltaStore.js';
import {
  assertValidIdentityId,
  computeDeterministicHash128,
  createEncounterId,
  createPassportId,
  createPeerId,
  createWorldId,
  deriveMigrationId,
  isValidIdentityId,
} from '../../core/IdentityIds.js';
import {
  filterRewardsForWorld,
  generateWorldLootAvailability,
  isRewardAvailableInWorld,
} from '../../core/WorldLootAvailability.js';
import {
  assertNoChecklistLeak,
  buildPersonalTravelJournalView,
  PERSONAL_JOURNAL_MODE,
} from '../../core/DiscoveryJournalRules.js';
import {
  createDefaultRewardCatalog,
  validateRewardDefinition,
} from '../../core/RewardCatalog.js';
import {
  createInitialHiddenFortune,
  evaluateEventDevelopmentTwist,
  getPublicFortuneView,
  recordOutcomeEcho,
} from '../../core/HiddenLuckService.js';
import { RewardGrantService } from '../rewards/RewardGrantService.js';

export const DEEPWELL_SCHEMA_VERSION = 1;
export const DEEPWELL_DOMAIN_ID = 2;
export const DEEPWELL_TOTAL_FLOORS = 100;
export const DEEPWELL_RELAY_CAMP_FLOORS = Object.freeze([10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);

export const FREEPORT_MAIN_HOIST_SPEC = Object.freeze({
  hubId: 'hub_grand_freeport',
  districtId: 'freeport_deepwell_monument_plaza',
  entryRole: 'primary_grand_elevator',
  collarPlazaAssetId: 'c9_fpt_deepwell_collar_plaza',
  collarPlazaPackId: 'pack_c9_grand_freeport_landmarks',
  winchTowerAssetId: 'c9_fpt_counterweight_winch_tower',
  winchTowerPackId: 'pack_c9_grand_freeport_landmarks',
  supplyVaultAssetId: 'c9_fpt_expedition_supply_vault',
  supplyVaultPackId: 'pack_c9_grand_freeport_landmarks',
  hoistPodAssetId: 'c11_veh_deepwell_vertical_hoistpod',
  hoistPodPackId: 'pack_c11_carriages_ships_and_airships',
  defaultUnlockedStops: Object.freeze([1]),
  relayCampStops: DEEPWELL_RELAY_CAMP_FLOORS,
  nameZh: '灰帆主井升降台',
  nameEn: 'Grand Freeport Main Counterweight Hoist',
});

export const DEEPWELL_SIDE_SHAFT_HATCH_ASSET_ID = 'c9_dws_str_bronze_hydro_hatch';

export const DEEPWELL_CAMP_SHARED_UTILITY_ASSETS = Object.freeze([
  'c11_trp_expedition_two_wheel_cart',
  'c11_trp_portable_whetstone_forge',
  'c11_trp_campfire_trivet_march_pot',
  'c11_trp_wounded_rest_field_cot',
  'c11_trp_interfloor_beacon_save_pillar',
]);

/**
 * 14 deterministic outer wilderness side shafts (>= 12) distributed across the continent,
 * all converging into intermediate strata of the single shared world `deepwellId`.
 */
export const DEFAULT_OUTER_SIDE_SHAFT_BLUEPRINTS = Object.freeze([
  Object.freeze({
    shaftId: 'labyrinth_01_old_capital_sunken_necropolis',
    nameZh: '旧都下沉古井',
    nameEn: 'Old Capital Outskirts Sunken Well',
    connectFloor: 4,
    stratumCode: 'F01-10',
    macroZone: 'alluvial_plain',
    surfacePosition: Object.freeze({ x: 195, y: 12.5, z: 255 }),
    hatchAssetId: DEEPWELL_SIDE_SHAFT_HATCH_ASSET_ID,
    shaftStructureAssetId: 'c9_dws_str_precursor_wayfinder_stele',
  }),
  Object.freeze({
    shaftId: 'labyrinth_02_emerald_giant_root_cavern',
    nameZh: '翠环巨根天坑',
    nameEn: 'Emerald Bough Root Sinkhole',
    connectFloor: 8,
    stratumCode: 'F01-10',
    macroZone: 'rolling_hills',
    surfacePosition: Object.freeze({ x: 835, y: 18.0, z: 275 }),
    hatchAssetId: DEEPWELL_SIDE_SHAFT_HATCH_ASSET_ID,
    shaftStructureAssetId: 'c9_dws_str_biolume_moss_stair',
  }),
  Object.freeze({
    shaftId: 'labyrinth_03_sunken_bell_black_marsh_aqueduct',
    nameZh: '黑沼排洪闸井',
    nameEn: 'Black-Marsh Sunken Aqueduct Sluice',
    connectFloor: 14,
    stratumCode: 'F11-20',
    macroZone: 'rolling_hills',
    surfacePosition: Object.freeze({ x: -280, y: 9.5, z: 360 }),
    hatchAssetId: DEEPWELL_SIDE_SHAFT_HATCH_ASSET_ID,
    shaftStructureAssetId: 'c9_dws_str_darkriver_siphon_sluice',
  }),
  Object.freeze({
    shaftId: 'labyrinth_04_greysail_sea_cave_smuggler_shaft',
    nameZh: '灰帆海蚀天窗',
    nameEn: 'Greysail Sea-Cave Skylight Shaft',
    connectFloor: 18,
    stratumCode: 'F11-20',
    macroZone: 'ocean_coast',
    surfacePosition: Object.freeze({ x: -185, y: 6.2, z: 690 }),
    hatchAssetId: DEEPWELL_SIDE_SHAFT_HATCH_ASSET_ID,
    shaftStructureAssetId: 'c9_dws_str_broken_chain_zipline_well',
  }),
  Object.freeze({
    shaftId: 'labyrinth_05_mistfen_geothermal_glass_sinkhole',
    nameZh: '雾泽地热塌坑',
    nameEn: 'Mistfen Geothermal Sinkhole',
    connectFloor: 24,
    stratumCode: 'F21-30',
    macroZone: 'alluvial_plain',
    surfacePosition: Object.freeze({ x: 375, y: 11.0, z: 215 }),
    hatchAssetId: DEEPWELL_SIDE_SHAFT_HATCH_ASSET_ID,
    shaftStructureAssetId: 'c9_dws_str_fissure_glimmer_door',
  }),
  Object.freeze({
    shaftId: 'labyrinth_06_frostspine_avalanche_ice_crevasse',
    nameZh: '霜脊蓝冰断井',
    nameEn: 'Frostspine Glacial Fault Shaft',
    connectFloor: 28,
    stratumCode: 'F21-30',
    macroZone: 'snow_mountain',
    surfacePosition: Object.freeze({ x: 65, y: 38.5, z: -940 }),
    hatchAssetId: DEEPWELL_SIDE_SHAFT_HATCH_ASSET_ID,
    shaftStructureAssetId: 'c9_dws_str_deep_vent_ladder_shaft',
  }),
  Object.freeze({
    shaftId: 'labyrinth_07_dwarven_geothermal_fissure',
    nameZh: '铜砧地热裂井',
    nameEn: 'Copperanvil Geothermal Fault Well',
    connectFloor: 35,
    stratumCode: 'F31-40',
    macroZone: 'alpine_mountain',
    surfacePosition: Object.freeze({ x: -770, y: 27.0, z: 155 }),
    hatchAssetId: DEEPWELL_SIDE_SHAFT_HATCH_ASSET_ID,
    shaftStructureAssetId: 'c9_dws_str_minecart_switch_turnout',
  }),
  Object.freeze({
    shaftId: 'labyrinth_08_ironthorn_border_sunken_redoubt',
    nameZh: '铁荆沉陷瓮井',
    nameEn: 'Ironthorn Sunken Redoubt Shaft',
    connectFloor: 43,
    stratumCode: 'F41-50',
    macroZone: 'alpine_mountain',
    surfacePosition: Object.freeze({ x: 75, y: 24.5, z: -630 }),
    hatchAssetId: DEEPWELL_SIDE_SHAFT_HATCH_ASSET_ID,
    shaftStructureAssetId: 'c9_dws_str_counterweight_secret_lift',
  }),
  Object.freeze({
    shaftId: 'labyrinth_09_faulted_plateau_golden_ancient_well',
    nameZh: '断层八角金井',
    nameEn: 'Faulted Plateau Octagonal Well',
    connectFloor: 52,
    stratumCode: 'F51-60',
    macroZone: 'high_plateau',
    surfacePosition: Object.freeze({ x: -495, y: 26.0, z: -280 }),
    hatchAssetId: DEEPWELL_SIDE_SHAFT_HATCH_ASSET_ID,
    shaftStructureAssetId: 'c9_dws_str_runic_pivot_stonewall',
  }),
  Object.freeze({
    shaftId: 'labyrinth_10_ravencrown_sealed_bronze_catacomb',
    nameZh: '鸦冠封门竖井',
    nameEn: 'Ravencrown Sealed Bronze Shaft',
    connectFloor: 58,
    stratumCode: 'F51-60',
    macroZone: 'rolling_hills',
    surfacePosition: Object.freeze({ x: 55, y: 17.5, z: -175 }),
    hatchAssetId: DEEPWELL_SIDE_SHAFT_HATCH_ASSET_ID,
    shaftStructureAssetId: 'c9_dws_str_echo_resonance_seal_pillar',
  }),
  Object.freeze({
    shaftId: 'labyrinth_11_starfall_mesa_astrolabe_chasm',
    nameZh: '陨星台地天坑',
    nameEn: 'Starfall Mesa Astrolabe Chasm',
    connectFloor: 66,
    stratumCode: 'F61-70',
    macroZone: 'high_plateau',
    surfacePosition: Object.freeze({ x: 595, y: 25.0, z: -220 }),
    hatchAssetId: DEEPWELL_SIDE_SHAFT_HATCH_ASSET_ID,
    shaftStructureAssetId: 'c9_dws_str_star_refraction_plinth',
  }),
  Object.freeze({
    shaftId: 'labyrinth_12_cindercrown_volcanic_mana_abyss',
    nameZh: '烬冠玄武裂渊',
    nameEn: 'Cindercrown Basalt Vent Shaft',
    connectFloor: 76,
    stratumCode: 'F71-80',
    macroZone: 'active_volcano',
    surfacePosition: Object.freeze({ x: 870, y: 34.0, z: -455 }),
    hatchAssetId: DEEPWELL_SIDE_SHAFT_HATCH_ASSET_ID,
    shaftStructureAssetId: 'c9_dws_str_inverted_spire_span',
  }),
  Object.freeze({
    shaftId: 'labyrinth_13_saltflat_karst_swallowhole',
    nameZh: '白盐溶洞落水井',
    nameEn: 'Saltflat Karst Swallowhole Shaft',
    connectFloor: 84,
    stratumCode: 'F81-90',
    macroZone: 'inland_lake',
    surfacePosition: Object.freeze({ x: -610, y: 15.0, z: 510 }),
    hatchAssetId: DEEPWELL_SIDE_SHAFT_HATCH_ASSET_ID,
    shaftStructureAssetId: 'c9_dws_str_stalactite_curtain_arch',
  }),
  Object.freeze({
    shaftId: 'labyrinth_14_rimepeak_glacier_fumarole_well',
    nameZh: '寒峰冰汽深竖井',
    nameEn: 'Rimepeak Glacier Fumarole Shaft',
    connectFloor: 93,
    stratumCode: 'F91-100',
    macroZone: 'snow_mountain',
    surfacePosition: Object.freeze({ x: -340, y: 41.0, z: -1020 }),
    hatchAssetId: DEEPWELL_SIDE_SHAFT_HATCH_ASSET_ID,
    shaftStructureAssetId: 'c9_dws_str_deep_vent_ladder_shaft',
  }),
]);

/**
 * 10 Vertical Ecological Strata (`F01-10` through `F91-100`) covering Floors 1..100.
 * Every referenced asset ID resolves 1-to-1 in Track C packs (C7, C8, C10, C11).
 */
export const DEEPWELL_TEN_STRATA_CATALOG = Object.freeze([
  Object.freeze({
    stratumIndex: 1,
    stratumCode: 'F01-10',
    minFloor: 1,
    maxFloor: 10,
    relayFloor: 10,
    nameZh: '苔井浅廊层',
    nameEn: 'Mossy Wellhead Galleries',
    stratumWonderAssets: Object.freeze([
      'c7_dw_weathered_wellhead_steps',
      'c7_dw_bronze_bell_echo_gallery',
    ]),
    c10EcologyAssets: Object.freeze([
      'c10_udk_fungi_lantern_glow_cluster',
      'c10_udk_fungi_azure_moss_carpet',
      'c10_udk_karst_calcite_drapery',
      'c10_udk_ruin_glowstone_waystele',
    ]),
    c11TrapAssets: Object.freeze([
      'c11_trp_counterweight_drop_plate',
      'c11_trp_alcove_spike_wall',
    ]),
    c11PuzzleAssets: Object.freeze([
      'c11_trp_pivoting_statue_facing_base',
      'c11_trp_hidden_latch_bookcase_door',
    ]),
    relayCamp: Object.freeze({
      campId: 'deepwell_camp_f010',
      floorNumber: 10,
      nameZh: '十层苔石营',
      nameEn: 'Tenth-Floor Moss-Stone Refuge',
      primaryShelterAssetId: 'c11_trp_moss_stone_refuge_hut',
      auxiliaryCampBuildingId: 'c7_dw_camp_outpost_pavilion',
      utilityAssetIds: DEEPWELL_CAMP_SHARED_UTILITY_ASSETS,
    }),
    guardianBoss: Object.freeze({
      bossId: 'boss_dw_f010_bellhall_basalt_colossus',
      floorNumber: 10,
      nameZh: '钟廊震岩巨像',
      nameEn: 'Bell-Gallery Quakestone Colossus',
      arenaMechanismIds: Object.freeze([
        'c8_dwb_mech_quake_rockfall_pillar',
        'c8_dwb_mech_pendulum_battering_ram',
      ]),
      counterplaySummaryZh: '引诱巨像冲撞裂震落石柱并拉动钟摆撞击锤破除岩甲。',
    }),
  }),
  Object.freeze({
    stratumIndex: 2,
    stratumCode: 'F11-20',
    minFloor: 11,
    maxFloor: 20,
    relayFloor: 20,
    nameZh: '盐晶暗河层',
    nameEn: 'Salt-Crystal Darkriver Steps',
    stratumWonderAssets: Object.freeze([
      'c7_dw_white_salt_crystal_slope',
      'c7_dw_dark_river_ferry_crossing',
    ]),
    c10EcologyAssets: Object.freeze([
      'c10_udk_fungi_darkriver_glow_algae',
      'c10_udk_karst_travertine_terrace_pool',
      'c10_udk_ruin_bluestone_ferry_steps',
      'c10_udk_ruin_dugout_mooring_post',
    ]),
    c11TrapAssets: Object.freeze([
      'c11_trp_dart_bore_bluestone_pillar',
      'c11_trp_flip_abyss_trapbridge',
    ]),
    c11PuzzleAssets: Object.freeze([
      'c11_trp_dual_level_sluice_lock',
      'c11_trp_weight_balance_scale_bench',
    ]),
    relayCamp: Object.freeze({
      campId: 'deepwell_camp_f020',
      floorNumber: 20,
      nameZh: '廿层暗河营',
      nameEn: 'Twentieth-Floor Darkriver Camp',
      primaryShelterAssetId: 'c11_trp_moss_stone_refuge_hut',
      auxiliaryCampBuildingId: 'c7_dw_camp_dark_river_boatyard',
      utilityAssetIds: DEEPWELL_CAMP_SHARED_UTILITY_ASSETS,
    }),
    guardianBoss: Object.freeze({
      bossId: 'boss_dw_f020_sluicegate_carapace_leviathan',
      floorNumber: 20,
      nameZh: '冥河闸桥巨鳌',
      nameEn: 'Sluicegate Carapace Leviathan',
      arenaMechanismIds: Object.freeze([
        'c8_dwb_mech_hydro_floodgate_arch',
        'c8_dwb_mech_cable_drawbridge_pier',
      ]),
      counterplaySummaryZh: '开启水压泄洪门冲散潜伏水幕，借悬索断桥台实施高处斩击。',
    }),
  }),
  Object.freeze({
    stratumIndex: 3,
    stratumCode: 'F21-30',
    minFloor: 21,
    maxFloor: 30,
    relayFloor: 30,
    nameZh: '盘根光孢层',
    nameEn: 'Root-Trestle Biolume Sporewood',
    stratumWonderAssets: Object.freeze([
      'c7_dw_giant_root_trestle_span',
    ]),
    c10EcologyAssets: Object.freeze([
      'c10_udk_fungi_cyan_canopy_shroom',
      'c10_udk_fungi_twin_violet_cap_tree',
      'c10_udk_fungi_hanging_spore_vine',
      'c10_udk_fungi_mist_puffball_mound',
    ]),
    c11TrapAssets: Object.freeze([
      'c11_trp_dart_bore_bluestone_pillar',
      'c11_trp_alcove_spike_wall',
    ]),
    c11PuzzleAssets: Object.freeze([
      'c11_trp_harmonic_brass_chime_array',
      'c11_trp_triband_concentric_dial',
    ]),
    relayCamp: Object.freeze({
      campId: 'deepwell_camp_f030',
      floorNumber: 30,
      nameZh: '卅层菌伞营',
      nameEn: 'Thirtieth-Floor Spore-Canopy Lodge',
      primaryShelterAssetId: 'c11_trp_biolume_spore_safe_lodge',
      auxiliaryCampBuildingId: 'c7_dw_camp_glowmoss_apothecary',
      utilityAssetIds: DEEPWELL_CAMP_SHARED_UTILITY_ASSETS,
    }),
    guardianBoss: Object.freeze({
      bossId: 'boss_dw_f030_miasma_mycelium_sovereign',
      floorNumber: 30,
      nameZh: '腐瘴母菌树皇',
      nameEn: 'Miasma Mycelium Tree-Sovereign',
      arenaMechanismIds: Object.freeze([
        'c8_dwb_mech_miasma_exhaust_sluice',
        'c8_dwb_mech_updraft_wind_shaft',
      ]),
      counterplaySummaryZh: '扳动毒沼排风闸抽空浓孢雾障，乘风洞上升井跃击菌冠核心。',
    }),
  }),
  Object.freeze({
    stratumIndex: 4,
    stratumCode: 'F31-40',
    minFloor: 31,
    maxFloor: 40,
    relayFloor: 40,
    nameZh: '萤穹古道层',
    nameEn: 'Fluorite Star-Vault Causeway',
    stratumWonderAssets: Object.freeze([
      'c7_dw_fluorite_star_vault_cavern',
      'c7_dw_rusted_armor_war_causeway',
    ]),
    c10EcologyAssets: Object.freeze([
      'c10_udk_cryst_fluorite_hex_prism',
      'c10_udk_cryst_moonwhite_radial_spray',
      'c10_udk_ruin_natural_chasm_arch',
    ]),
    c11TrapAssets: Object.freeze([
      'c11_trp_pendulum_greataxe_rig',
      'c11_trp_chain_winch_drop_gate',
    ]),
    c11PuzzleAssets: Object.freeze([
      'c11_trp_octagonal_mirror_pillar',
      'c11_trp_shadow_cast_sundial_slab',
    ]),
    relayCamp: Object.freeze({
      campId: 'deepwell_camp_f040',
      floorNumber: 40,
      nameZh: '四十层晶洞营',
      nameEn: 'Fortieth-Floor Geode-Ward Cabin',
      primaryShelterAssetId: 'c11_trp_geode_ward_timber_cabin',
      auxiliaryCampBuildingId: 'c7_dw_camp_cliff_lee_shelter',
      utilityAssetIds: DEEPWELL_CAMP_SHARED_UTILITY_ASSETS,
    }),
    guardianBoss: Object.freeze({
      bossId: 'boss_dw_f040_prism_bastion_construct',
      floorNumber: 40,
      nameZh: '棱镜折光铁卫',
      nameEn: 'Refraction-Prism Bastion Construct',
      arenaMechanismIds: Object.freeze([
        'c8_dwb_mech_refraction_prism_pylon',
        'c8_dwb_mech_bonespike_corral_palisade',
      ]),
      counterplaySummaryZh: '旋转折光棱镜塔聚焦熔穿镜盾，利用骨刺围栏圈截停重装冲锋。',
    }),
  }),
  Object.freeze({
    stratumIndex: 5,
    stratumCode: 'F41-50',
    minFloor: 41,
    maxFloor: 50,
    relayFloor: 50,
    nameZh: '沸泉磁谷层',
    nameEn: 'Boiling-Spring Lodestone Rift',
    stratumWonderAssets: Object.freeze([
      'c7_dw_boiling_spring_steam_bridge',
      'c7_dw_maglev_shattered_crag_vale',
    ]),
    c10EcologyAssets: Object.freeze([
      'c10_udk_cryst_magnetite_dark_spire',
      'c10_udk_fungi_coral_jade_tuft',
      'c10_udk_ruin_duergar_riveted_marker',
    ]),
    c11TrapAssets: Object.freeze([
      'c11_trp_arc_sense_copper_floor',
      'c11_trp_boulder_chute_ramp',
    ]),
    c11PuzzleAssets: Object.freeze([
      'c11_trp_gear_mesh_unlock_portal',
      'c11_trp_weight_balance_scale_bench',
    ]),
    relayCamp: Object.freeze({
      campId: 'deepwell_camp_f050',
      floorNumber: 50,
      nameZh: '五十层磁枢营',
      nameEn: 'Fiftieth-Floor Magnetite Hearth',
      primaryShelterAssetId: 'c11_trp_geode_ward_timber_cabin',
      auxiliaryCampBuildingId: 'c7_dw_camp_adit_supply_hearth',
      utilityAssetIds: DEEPWELL_CAMP_SHARED_UTILITY_ASSETS,
    }),
    guardianBoss: Object.freeze({
      bossId: 'boss_dw_f050_lodestone_vortex_automaton',
      floorNumber: 50,
      nameZh: '磁极悬浮铁龙',
      nameEn: 'Lodestone Polarity Automaton',
      arenaMechanismIds: Object.freeze([
        'c8_dwb_mech_polarity_flip_stele',
        'c8_dwb_mech_gravity_anchor_halo',
      ]),
      counterplaySummaryZh: '敲击磁极反转碑剥离磁浮护甲，激活重力锚定环迫使其坠地硬直。',
    }),
  }),
  Object.freeze({
    stratumIndex: 6,
    stratumCode: 'F51-60',
    minFloor: 51,
    maxFloor: 60,
    relayFloor: 60,
    nameZh: '琥珀石林层',
    nameEn: 'Fossil-Amber Petrified Grove',
    stratumWonderAssets: Object.freeze([
      'c7_dw_amber_resin_petrified_grove',
    ]),
    c10EcologyAssets: Object.freeze([
      'c10_udk_cryst_amber_resin_outcrop',
      'c10_udk_fungi_spiral_goldvein_shroom',
      'c10_udk_fungi_mycelium_root_rock',
      'c10_udk_karst_echo_lotus_basin',
    ]),
    c11TrapAssets: Object.freeze([
      'c11_trp_quicksand_vortex_hopper',
      'c11_trp_boulder_chute_ramp',
    ]),
    c11PuzzleAssets: Object.freeze([
      'c11_trp_four_hue_crystal_pedestal',
      'c11_trp_harmonic_brass_chime_array',
    ]),
    relayCamp: Object.freeze({
      campId: 'deepwell_camp_f060',
      floorNumber: 60,
      nameZh: '六十层琥珀营',
      nameEn: 'Sixtieth-Floor Amber-Grove Refuge',
      primaryShelterAssetId: 'c11_trp_biolume_spore_safe_lodge',
      auxiliaryCampBuildingId: 'c7_dw_camp_glowmoss_apothecary',
      utilityAssetIds: DEEPWELL_CAMP_SHARED_UTILITY_ASSETS,
    }),
    guardianBoss: Object.freeze({
      bossId: 'boss_dw_f060_amber_resonance_behemoth',
      floorNumber: 60,
      nameZh: '鸣钟琥珀甲皇',
      nameEn: 'Amber Resonance Carapace Behemoth',
      arenaMechanismIds: Object.freeze([
        'c8_dwb_mech_resonance_amp_cluster',
        'c8_dwb_mech_echo_shock_belfry',
      ]),
      counterplaySummaryZh: '点亮共鸣增幅簇并与回音震波钟同频敲击，震碎硬化琥珀重壳。',
    }),
  }),
  Object.freeze({
    stratumIndex: 7,
    stratumCode: 'F61-70',
    minFloor: 61,
    maxFloor: 70,
    relayFloor: 70,
    nameZh: '沉船滴水层',
    nameEn: 'Sunken-Hull Dripstone Hall',
    stratumWonderAssets: Object.freeze([
      'c7_dw_sunken_hull_blackwater_cove',
      'c7_dw_stalactite_dripstone_hall',
    ]),
    c10EcologyAssets: Object.freeze([
      'c10_udk_karst_stalagmite_pillar',
      'c10_udk_fungi_speckled_jelly_cap',
      'c10_udk_ruin_eddy_cobble_shoal',
      'c10_udk_ruin_mirror_still_pool',
    ]),
    c11TrapAssets: Object.freeze([
      'c11_trp_flip_abyss_trapbridge',
      'c11_trp_chain_winch_drop_gate',
    ]),
    c11PuzzleAssets: Object.freeze([
      'c11_trp_dual_level_sluice_lock',
      'c11_trp_shadow_cast_sundial_slab',
    ]),
    relayCamp: Object.freeze({
      campId: 'deepwell_camp_f070',
      floorNumber: 70,
      nameZh: '七十层黑水营',
      nameEn: 'Seventieth-Floor Blackwater Wharf',
      primaryShelterAssetId: 'c11_trp_moss_stone_refuge_hut',
      auxiliaryCampBuildingId: 'c7_dw_camp_dark_river_boatyard',
      utilityAssetIds: DEEPWELL_CAMP_SHARED_UTILITY_ASSETS,
    }),
    guardianBoss: Object.freeze({
      bossId: 'boss_dw_f070_blackwater_shutter_serpent',
      floorNumber: 70,
      nameZh: '渊镜玄水冥蛇',
      nameEn: 'Blackwater Mirror-Gaze Serpent',
      arenaMechanismIds: Object.freeze([
        'c8_dwb_mech_umbral_shutter_screen',
        'c8_dwb_mech_tethered_step_slabs',
      ]),
      counterplaySummaryZh: '升起暗影遮光屏阻断石化凝视，踩踏浮空踏脚石接近高台弱点。',
    }),
  }),
  Object.freeze({
    stratumIndex: 8,
    stratumCode: 'F71-80',
    minFloor: 71,
    maxFloor: 80,
    relayFloor: 80,
    nameZh: '玄柱菌网层',
    nameEn: 'Basalt Hex-Columns & Mycelium Nets',
    stratumWonderAssets: Object.freeze([
      'c7_dw_basalt_hex_column_terrace',
      'c7_dw_mycelium_hammock_canopy',
    ]),
    c10EcologyAssets: Object.freeze([
      'c10_udk_cryst_amethyst_slant_cluster',
      'c10_udk_fungi_fan_woodear_reef',
      'c10_udk_ruin_cliff_plank_catwalk',
      'c10_udk_ruin_drow_wrought_waylamp',
    ]),
    c11TrapAssets: Object.freeze([
      'c11_trp_arc_sense_copper_floor',
      'c11_trp_pendulum_greataxe_rig',
    ]),
    c11PuzzleAssets: Object.freeze([
      'c11_trp_astral_alignment_blade_altar',
      'c11_trp_octagonal_mirror_pillar',
    ]),
    relayCamp: Object.freeze({
      campId: 'deepwell_camp_f080',
      floorNumber: 80,
      nameZh: '八十层玄柱营',
      nameEn: 'Eightieth-Floor Basalt Hoist Camp',
      primaryShelterAssetId: 'c11_trp_geode_ward_timber_cabin',
      auxiliaryCampBuildingId: 'c7_dw_camp_winch_cage_station',
      utilityAssetIds: DEEPWELL_CAMP_SHARED_UTILITY_ASSETS,
    }),
    guardianBoss: Object.freeze({
      bossId: 'boss_dw_f080_voltaic_cogwork_warden',
      floorNumber: 80,
      nameZh: '雷枢齿轮天兽',
      nameEn: 'Voltaic Cogwork Spire-Warden',
      arenaMechanismIds: Object.freeze([
        'c8_dwb_mech_arc_conductor_pylon',
        'c8_dwb_mech_cog_lift_platform',
      ]),
      counterplaySummaryZh: '借齿轮升降板切换高低台面，将超载电弧导入雷弧导电极反噬核心。',
    }),
  }),
  Object.freeze({
    stratumIndex: 9,
    stratumCode: 'F81-90',
    minFloor: 81,
    maxFloor: 90,
    relayFloor: 90,
    nameZh: '熔金水闸层',
    nameEn: 'Clockwork Sluice & Molten Shafts',
    stratumWonderAssets: Object.freeze([
      'c7_dw_clockwork_sluice_floodgate',
      'c7_dw_molten_gold_shaft_platform',
    ]),
    c10EcologyAssets: Object.freeze([
      'c10_udk_cryst_amethyst_slant_cluster',
      'c10_udk_cryst_magnetite_dark_spire',
      'c10_udk_ruin_duergar_riveted_marker',
    ]),
    c11TrapAssets: Object.freeze([
      'c11_trp_flame_jet_beast_plinth',
      'c11_trp_quicksand_vortex_hopper',
    ]),
    c11PuzzleAssets: Object.freeze([
      'c11_trp_gear_mesh_unlock_portal',
      'c11_trp_four_hue_crystal_pedestal',
    ]),
    relayCamp: Object.freeze({
      campId: 'deepwell_camp_f090',
      floorNumber: 90,
      nameZh: '九十层熔盾营',
      nameEn: 'Ninetieth-Floor Basalt Shield Camp',
      primaryShelterAssetId: 'c11_trp_magma_shield_basalt_shelter',
      auxiliaryCampBuildingId: 'c7_dw_camp_adit_supply_hearth',
      utilityAssetIds: DEEPWELL_CAMP_SHARED_UTILITY_ASSETS,
    }),
    guardianBoss: Object.freeze({
      bossId: 'boss_dw_f090_crucible_spillway_drake',
      floorNumber: 90,
      nameZh: '赤金熔渠巨蜥',
      nameEn: 'Crucible Spillway Magma-Drake',
      arenaMechanismIds: Object.freeze([
        'c8_dwb_mech_magma_spillway_trough',
        'c8_dwb_mech_frost_jet_valve',
      ]),
      counterplaySummaryZh: '改道熔流导火槽切断热能补给，旋开寒霜喷气阀急冷脆化赤金鳞甲。',
    }),
  }),
  Object.freeze({
    stratumIndex: 10,
    stratumCode: 'F91-100',
    minFloor: 91,
    maxFloor: 100,
    relayFloor: 100,
    nameZh: '霜晶百层渊',
    nameEn: 'Rime-Crystal Centennial Threshold',
    stratumWonderAssets: Object.freeze([
      'c7_dw_rime_ice_crystal_corridor',
      'c7_dw_deepwell_hundredth_threshold',
    ]),
    c10EcologyAssets: Object.freeze([
      'c10_udk_cryst_gypsum_blossom_wall',
      'c10_udk_cryst_moonwhite_radial_spray',
      'c10_udk_ruin_vent_cold_fount',
      'c10_udk_ruin_mirror_still_pool',
    ]),
    c11TrapAssets: Object.freeze([
      'c11_trp_frost_mist_fissure_grate',
      'c11_trp_flame_jet_beast_plinth',
    ]),
    c11PuzzleAssets: Object.freeze([
      'c11_trp_astral_alignment_blade_altar',
      'c11_trp_triband_concentric_dial',
    ]),
    relayCamp: Object.freeze({
      campId: 'deepwell_camp_f100',
      floorNumber: 100,
      nameZh: '百层霜炉终营',
      nameEn: 'Hundredth-Floor Felt-Stove Sanctuary',
      primaryShelterAssetId: 'c11_trp_icecavern_stove_felt_tent',
      auxiliaryCampBuildingId: 'c11_trp_magma_shield_basalt_shelter',
      utilityAssetIds: DEEPWELL_CAMP_SHARED_UTILITY_ASSETS,
    }),
    guardianBoss: Object.freeze({
      bossId: 'boss_dw_f100_centennial_cinder_archon',
      floorNumber: 100,
      nameZh: '百层烬冠古王',
      nameEn: 'Centennial Cinder-Crown Archon',
      arenaMechanismIds: Object.freeze([
        'c8_dwb_mech_centennial_throne_dais',
        'c8_dwb_mech_star_ward_plinth',
      ]),
      counterplaySummaryZh: '踏上百层王座台破除旧纪余烬威压，点亮八角星纹封魔阵锁死终局裂变。',
    }),
  }),
]);

/**
 * 12 Bounded-Budget World-Unique Secret-Floor Rare Reward Definitions (`T3`/`T4`),
 * 1-to-1 bound to the 12 `c9_dws_rel_*` breakable relics in `pack_c9_deepwell_secret_floors_and_bosses`.
 * Every definition strictly obeys `REWARD_POWER_BUDGET_CAPS` (`validateRewardDefinition`).
 */
export const DEEPWELL_SECRET_REWARD_DEFINITIONS = Object.freeze([
  Object.freeze({
    rewardId: 'rew_rel_t3_prism_refraction_buckler',
    definitionVersion: 1,
    category: 'armor_relic',
    subtype: 'shield',
    rarityTier: 3,
    defaultItemQuality: 'exquisite',
    provenanceClass: 'world_unique',
    familyId: 'fam_deepwell_secret_prism_beetle',
    uniqueScope: 'world',
    binding: 'tradable',
    line: 'adventure',
    provenanceEligible: true,
    assetRefs: Object.freeze(['c9_dws_rel_prism_refraction_shell']),
    balanceProfileId: 'bp_v20_t3_relic_shield',
    nameKey: 'reward.deepwell.prism_refraction_buckler.name',
    descriptionKey: 'reward.deepwell.prism_refraction_buckler.desc',
    nameZh: '多棱折光圆盾',
    nameEn: 'Multi-Prism Refraction Buckler',
    descriptionZh: '以秘层镜晶甲虫背壳锻合的轻巧折光盾，可偏折窄束射线。',
    descriptionEn: 'A faceted carapace buckler forged from a secret-stratum prism beetle.',
    powerBudget: Object.freeze({
      enhancementPlus: 2,
      acBonus: 2,
      coreMechanicAffixCount: 1,
      supportAffixCount: 1,
    }),
  }),
  Object.freeze({
    rewardId: 'rew_rel_t3_echo_earbone_resonator',
    definitionVersion: 1,
    category: 'armor_relic',
    subtype: 'talisman',
    rarityTier: 3,
    defaultItemQuality: 'exquisite',
    provenanceClass: 'world_unique',
    familyId: 'fam_deepwell_secret_echo_bat',
    uniqueScope: 'world',
    binding: 'tradable',
    line: 'hybrid',
    provenanceEligible: true,
    assetRefs: Object.freeze(['c9_dws_rel_giantbat_echo_earbone']),
    balanceProfileId: 'bp_v20_t3_relic_talisman',
    nameKey: 'reward.deepwell.echo_earbone_resonator.name',
    descriptionKey: 'reward.deepwell.echo_earbone_resonator.desc',
    nameZh: '回声耳骨听风坠',
    nameEn: 'Echo-Earbone Acoustic Pendant',
    descriptionZh: '嵌有盲渊巨蝠回声耳骨的听风佩饰，在暗窟中可辨识空腔气流。',
    descriptionEn: 'An acoustic pendant crafted from blind chasm-bat resonance cartilage.',
    powerBudget: Object.freeze({
      enhancementPlus: 2,
      acBonus: 1,
      coreMechanicAffixCount: 1,
      supportAffixCount: 1,
    }),
  }),
  Object.freeze({
    rewardId: 'rew_wpn_t4_amethyst_magma_lance',
    definitionVersion: 1,
    category: 'weapon',
    subtype: 'lance',
    rarityTier: 4,
    defaultItemQuality: 'legendary',
    provenanceClass: 'world_unique',
    familyId: 'fam_deepwell_secret_amethyst_lizard',
    uniqueScope: 'world',
    binding: 'tradable',
    line: 'adventure',
    provenanceEligible: true,
    assetRefs: Object.freeze(['c9_dws_rel_amethyst_magma_spine']),
    balanceProfileId: 'bp_v20_t4_weapon_lance',
    nameKey: 'reward.deepwell.amethyst_magma_lance.name',
    descriptionKey: 'reward.deepwell.amethyst_magma_lance.desc',
    nameZh: '紫晶熔脉骑枪',
    nameEn: 'Amethyst Magma-Spine Lance',
    descriptionZh: '由熔脉紫晶蜥王背棘打磨的长枪，蓄力突刺时导引地热余温。',
    descriptionEn: 'A heavy lance honed from the dorsal ridge-spine of an amethyst magma drake.',
    powerBudget: Object.freeze({
      enhancementPlus: 3,
      attackBonus: 3,
      damageBonus: 4,
      poiseBreakTotal: 48,
      coreMechanicAffixCount: 1,
      supportAffixCount: 2,
    }),
  }),
  Object.freeze({
    rewardId: 'rew_rel_t3_spore_lumen_pauldron',
    definitionVersion: 1,
    category: 'armor_relic',
    subtype: 'pauldron',
    rarityTier: 3,
    defaultItemQuality: 'exquisite',
    provenanceClass: 'world_unique',
    familyId: 'fam_deepwell_secret_spore_crab',
    uniqueScope: 'world',
    binding: 'tradable',
    line: 'adventure',
    provenanceEligible: true,
    assetRefs: Object.freeze(['c9_dws_rel_spore_crab_lumen_claw']),
    balanceProfileId: 'bp_v20_t3_relic_pauldron',
    nameKey: 'reward.deepwell.spore_lumen_pauldron.name',
    descriptionKey: 'reward.deepwell.spore_lumen_pauldron.desc',
    nameZh: '光鳌孢伞肩甲',
    nameEn: 'Lumen-Pincer Spore Pauldron',
    descriptionZh: '保留微光菌壳韧性的单侧护肩，在潮湿孢林中提供柔和近距照明。',
    descriptionEn: 'A resilient pauldron shaped from a bioluminescent spore-crab pincer.',
    powerBudget: Object.freeze({
      enhancementPlus: 2,
      acBonus: 2,
      coreMechanicAffixCount: 1,
      supportAffixCount: 1,
    }),
  }),
  Object.freeze({
    rewardId: 'rew_rel_t3_frostmarrow_quill_cuirass',
    definitionVersion: 1,
    category: 'armor_relic',
    subtype: 'cuirass',
    rarityTier: 3,
    defaultItemQuality: 'exquisite',
    provenanceClass: 'world_unique',
    familyId: 'fam_deepwell_secret_ice_pangolin',
    uniqueScope: 'world',
    binding: 'tradable',
    line: 'adventure',
    provenanceEligible: true,
    assetRefs: Object.freeze(['c9_dws_rel_frostmarrow_quill_scale']),
    balanceProfileId: 'bp_v20_t3_relic_cuirass',
    nameKey: 'reward.deepwell.frostmarrow_quill_cuirass.name',
    descriptionKey: 'reward.deepwell.frostmarrow_quill_cuirass.desc',
    nameZh: '寒髓冰鳞胸甲',
    nameEn: 'Frostmarrow Quill-Scale Cuirass',
    descriptionZh: '以寒髓穿山兽厚鳞编缀的护胸，耐受地热蒸汽与冰风交替冲击。',
    descriptionEn: 'Layered scale armor rivetted from frost-marrow pangolinbeast plates.',
    powerBudget: Object.freeze({
      enhancementPlus: 2,
      acBonus: 3,
      coreMechanicAffixCount: 1,
      supportAffixCount: 1,
    }),
  }),
  Object.freeze({
    rewardId: 'rew_rel_t4_darkriver_angler_lantern',
    definitionVersion: 1,
    category: 'armor_relic',
    subtype: 'lantern',
    rarityTier: 4,
    defaultItemQuality: 'legendary',
    provenanceClass: 'world_unique',
    familyId: 'fam_deepwell_secret_lure_wyrm',
    uniqueScope: 'world',
    binding: 'tradable',
    line: 'hybrid',
    provenanceEligible: true,
    assetRefs: Object.freeze(['c9_dws_rel_lure_wyrm_angler_core']),
    balanceProfileId: 'bp_v20_t4_relic_lantern',
    nameKey: 'reward.deepwell.darkriver_angler_lantern.name',
    descriptionKey: 'reward.deepwell.darkriver_angler_lantern.desc',
    nameZh: '潜蛟灯饵提灯',
    nameEn: 'Darkriver Angler-Core Lantern',
    descriptionZh: '封存潜蛟灯饵晶核的黄铜航灯，可映出暗河浅滩与潜流漩涡。',
    descriptionEn: 'A brass expedition lantern housing an underground-river wyrm biolume core.',
    powerBudget: Object.freeze({
      enhancementPlus: 3,
      spellDcBonus: 2,
      acBonus: 1,
      coreMechanicAffixCount: 1,
      supportAffixCount: 2,
    }),
  }),
  Object.freeze({
    rewardId: 'rew_wpn_t3_lodestone_core_maul',
    definitionVersion: 1,
    category: 'weapon',
    subtype: 'warhammer',
    rarityTier: 3,
    defaultItemQuality: 'exquisite',
    provenanceClass: 'world_unique',
    familyId: 'fam_deepwell_secret_ironeater_golem',
    uniqueScope: 'world',
    binding: 'tradable',
    line: 'adventure',
    provenanceEligible: true,
    assetRefs: Object.freeze(['c9_dws_rel_ironeater_lodestone_core']),
    balanceProfileId: 'bp_v20_t3_weapon_maul',
    nameKey: 'reward.deepwell.lodestone_core_maul.name',
    descriptionKey: 'reward.deepwell.lodestone_core_maul.desc',
    nameZh: '吃铁磁芯重锤',
    nameEn: 'Lodestone-Core Heavy Maul',
    descriptionZh: '嵌有吃铁石魔极化磁芯的战锤，重击铁甲时产生短暂磁滞牵引。',
    descriptionEn: 'A polarized warhammer cored with an iron-devouring golem lodestone heart.',
    powerBudget: Object.freeze({
      enhancementPlus: 2,
      attackBonus: 2,
      damageBonus: 4,
      poiseBreakTotal: 52,
      coreMechanicAffixCount: 1,
      supportAffixCount: 1,
    }),
  }),
  Object.freeze({
    rewardId: 'rew_rel_t3_umbral_silk_mantle',
    definitionVersion: 1,
    category: 'armor_relic',
    subtype: 'cloak',
    rarityTier: 3,
    defaultItemQuality: 'exquisite',
    provenanceClass: 'world_unique',
    familyId: 'fam_deepwell_secret_umbral_spider',
    uniqueScope: 'world',
    binding: 'tradable',
    line: 'hybrid',
    provenanceEligible: true,
    assetRefs: Object.freeze(['c9_dws_rel_umbral_spider_silksac']),
    balanceProfileId: 'bp_v20_t3_relic_cloak',
    nameKey: 'reward.deepwell.umbral_silk_mantle.name',
    descriptionKey: 'reward.deepwell.umbral_silk_mantle.desc',
    nameZh: '幽影韧丝短氅',
    nameEn: 'Umbral Tenacious-Silk Mantle',
    descriptionZh: '由幽影镰蛛韧丝织就的轻便短氅，攀爬滑索与潮湿岩壁时防滑耐磨。',
    descriptionEn: 'A light delver mantle woven from tenacious umbral scythe-spider silk.',
    powerBudget: Object.freeze({
      enhancementPlus: 2,
      acBonus: 2,
      coreMechanicAffixCount: 1,
      supportAffixCount: 1,
    }),
  }),
  Object.freeze({
    rewardId: 'rew_wpn_t4_magstorm_voltbone_bow',
    definitionVersion: 1,
    category: 'weapon',
    subtype: 'longbow',
    rarityTier: 4,
    defaultItemQuality: 'legendary',
    provenanceClass: 'world_unique',
    familyId: 'fam_deepwell_secret_magstorm_ray',
    uniqueScope: 'world',
    binding: 'tradable',
    line: 'adventure',
    provenanceEligible: true,
    assetRefs: Object.freeze(['c9_dws_rel_magstorm_ray_voltbone']),
    balanceProfileId: 'bp_v20_t4_weapon_bow',
    nameKey: 'reward.deepwell.magstorm_voltbone_bow.name',
    descriptionKey: 'reward.deepwell.magstorm_voltbone_bow.desc',
    nameZh: '磁暴电骨长弓',
    nameEn: 'Magstorm Voltbone Longbow',
    descriptionZh: '以磁暴浮鳐翼骨压制的反曲猎弓，满弦离箭时附带细密静电鸣响。',
    descriptionEn: 'A recurve longbow laminated from voltaic gliding-ray wing cartilage.',
    powerBudget: Object.freeze({
      enhancementPlus: 3,
      attackBonus: 3,
      damageBonus: 4,
      critChanceBonusPct: 10,
      coreMechanicAffixCount: 1,
      supportAffixCount: 2,
    }),
  }),
  Object.freeze({
    rewardId: 'rew_rel_t4_stalactite_bastion_aegis',
    definitionVersion: 1,
    category: 'armor_relic',
    subtype: 'tower_shield',
    rarityTier: 4,
    defaultItemQuality: 'legendary',
    provenanceClass: 'world_unique',
    familyId: 'fam_deepwell_secret_stalactite_tortoise',
    uniqueScope: 'world',
    binding: 'tradable',
    line: 'adventure',
    provenanceEligible: true,
    assetRefs: Object.freeze(['c9_dws_rel_stalactite_tortoise_shell']),
    balanceProfileId: 'bp_v20_t4_relic_shield',
    nameKey: 'reward.deepwell.stalactite_bastion_aegis.name',
    descriptionKey: 'reward.deepwell.stalactite_bastion_aegis.desc',
    nameZh: '钟乳古甲重盾',
    nameEn: 'Calcified Stalactite Bastion Shield',
    descriptionZh: '整块钟乳巨龟古甲包铜制成的大盾，可稳固抵御落石与巨兽冲撞。',
    descriptionEn: 'A bronze-rimmed bastion shield hewn from an ancient cavern tortoise scute.',
    powerBudget: Object.freeze({
      enhancementPlus: 3,
      acBonus: 4,
      poiseBreakTotal: 36,
      coreMechanicAffixCount: 1,
      supportAffixCount: 2,
    }),
  }),
  Object.freeze({
    rewardId: 'rew_wpn_t4_cinder_flamefang_twinblade',
    definitionVersion: 1,
    category: 'weapon',
    subtype: 'twinblade',
    rarityTier: 4,
    defaultItemQuality: 'legendary',
    provenanceClass: 'world_unique',
    familyId: 'fam_deepwell_secret_cinder_hound',
    uniqueScope: 'world',
    binding: 'tradable',
    line: 'adventure',
    provenanceEligible: true,
    assetRefs: Object.freeze(['c9_dws_rel_cinder_hound_flamefang']),
    balanceProfileId: 'bp_v20_t4_weapon_twinblade',
    nameKey: 'reward.deepwell.cinder_flamefang_twinblade.name',
    descriptionKey: 'reward.deepwell.cinder_flamefang_twinblade.desc',
    nameZh: '灰烬炎牙双刃',
    nameEn: 'Cinder Flamefang Twin-Daggers',
    descriptionZh: '成对锻入灰烬猎犬炎牙的短双刃，近身交错斩击时留有灼热刃痕。',
    descriptionEn: 'Paired short blades set with searing ember-hound canine fangs.',
    powerBudget: Object.freeze({
      enhancementPlus: 3,
      attackBonus: 3,
      damageBonus: 4,
      critChanceBonusPct: 12,
      coreMechanicAffixCount: 1,
      supportAffixCount: 2,
    }),
  }),
  Object.freeze({
    rewardId: 'rew_wpn_t4_starhusk_refraction_glaive',
    definitionVersion: 1,
    category: 'weapon',
    subtype: 'glaive',
    rarityTier: 4,
    defaultItemQuality: 'legendary',
    provenanceClass: 'world_unique',
    familyId: 'fam_deepwell_secret_starhusk_mantis',
    uniqueScope: 'world',
    binding: 'tradable',
    line: 'adventure',
    provenanceEligible: true,
    assetRefs: Object.freeze(['c9_dws_rel_starhusk_mantis_blade']),
    balanceProfileId: 'bp_v20_t4_weapon_glaive',
    nameKey: 'reward.deepwell.starhusk_refraction_glaive.name',
    descriptionKey: 'reward.deepwell.starhusk_refraction_glaive.desc',
    nameZh: '星骸折刃长刀',
    nameEn: 'Starhusk Fore-Scythe Glaive',
    descriptionZh: '以星骸螳螂半透明前镰镶接的长柄弯刀，挥砍轨迹在幽暗中难以捉摸。',
    descriptionEn: 'A finesse pole-glaive mounted with a translucent star-husk mantis scythe.',
    powerBudget: Object.freeze({
      enhancementPlus: 3,
      attackBonus: 3,
      damageBonus: 5,
      critChanceBonusPct: 12,
      coreMechanicAffixCount: 1,
      supportAffixCount: 2,
    }),
  }),
]);

/**
 * 12 Rare Hidden Secret Floors covering all 52/52 entries of
 * `pack_c9_deepwell_secret_floors_and_bosses` (`14 str` + `14 enc` + `12 mon` + `12 rel`).
 */
export const DEEPWELL_SECRET_FLOOR_CATALOG = Object.freeze([
  Object.freeze({
    secretFloorId: 'secret_dw_01_prism_fissure_sanctum',
    virtualFloorId: 101,
    anchorFloor: 7,
    stratumCode: 'F01-10',
    triggerKind: 'mechanism_resonance',
    nameZh: '裂隙折光秘窟',
    nameEn: 'Fissure Prism Hidden Grotto',
    portalStructureAssetIds: Object.freeze([
      'c9_dws_str_fissure_glimmer_door',
      'c9_dws_str_precursor_wayfinder_stele',
    ]),
    enclaveBuildingAssetIds: Object.freeze([
      'c9_dws_enc_lost_miner_stonehut',
    ]),
    secretBossAssetId: 'c9_dws_mon_mirror_prism_beetle',
    secretBossNameZh: '镜晶多棱甲虫',
    breakableRelicAssetId: 'c9_dws_rel_prism_refraction_shell',
    primaryUniqueRewardId: 'rew_rel_t3_prism_refraction_buckler',
    fallbackRewardIds: Object.freeze([
      'rew_rel_t2_ridge_crab_carapace_buckler',
      'rew_wpn_t0_militia_billhook',
    ]),
  }),
  Object.freeze({
    secretFloorId: 'secret_dw_02_echo_belfry_hollow',
    virtualFloorId: 102,
    anchorFloor: 15,
    stratumCode: 'F11-20',
    triggerKind: 'side_shaft_anomaly',
    nameZh: '回声风琴暗穴',
    nameEn: 'Echo-Organ Subterranean Hollow',
    portalStructureAssetIds: Object.freeze([
      'c9_dws_str_echo_resonance_seal_pillar',
    ]),
    enclaveBuildingAssetIds: Object.freeze([
      'c9_dws_enc_abyss_echo_organ_chapel',
    ]),
    secretBossAssetId: 'c9_dws_mon_blind_echo_giantbat',
    secretBossNameZh: '盲渊回声巨蝠',
    breakableRelicAssetId: 'c9_dws_rel_giantbat_echo_earbone',
    primaryUniqueRewardId: 'rew_rel_t3_echo_earbone_resonator',
    fallbackRewardIds: Object.freeze([
      'rew_rel_t1_ferryman_oilskin_boots',
      'rew_skl_t1_river_channel_masonry',
    ]),
  }),
  Object.freeze({
    secretFloorId: 'secret_dw_03_spore_bazaar_pocket',
    virtualFloorId: 103,
    anchorFloor: 26,
    stratumCode: 'F21-30',
    triggerKind: 'qualitative_serendipity',
    nameZh: '菌林荧光暗市',
    nameEn: 'Spore-Grove Biolume Pocket',
    portalStructureAssetIds: Object.freeze([
      'c9_dws_str_biolume_moss_stair',
    ]),
    enclaveBuildingAssetIds: Object.freeze([
      'c9_dws_enc_myconid_grove_bazaar',
      'c9_dws_enc_subterranean_moss_conservatory',
    ]),
    secretBossAssetId: 'c9_dws_mon_biolume_spore_crab',
    secretBossNameZh: '荧光孢伞巨蟹',
    breakableRelicAssetId: 'c9_dws_rel_spore_crab_lumen_claw',
    primaryUniqueRewardId: 'rew_rel_t3_spore_lumen_pauldron',
    fallbackRewardIds: Object.freeze([
      'rew_lif_t2_drought_heirloom_seedling',
      'rew_app_t2_whitebirch_dyed_shawl',
    ]),
  }),
  Object.freeze({
    secretFloorId: 'secret_dw_04_darkriver_siphon_wharf',
    virtualFloorId: 104,
    anchorFloor: 34,
    stratumCode: 'F31-40',
    triggerKind: 'side_shaft_anomaly',
    nameZh: '潜流木舟秘埠',
    nameEn: 'Siphon-Current Hidden Wharf',
    portalStructureAssetIds: Object.freeze([
      'c9_dws_str_darkriver_siphon_sluice',
    ]),
    enclaveBuildingAssetIds: Object.freeze([
      'c9_dws_enc_darkriver_skiff_wharfhouse',
      'c9_dws_enc_glowspring_rest_pavilion',
    ]),
    secretBossAssetId: 'c9_dws_mon_darkriver_lure_wyrm',
    secretBossNameZh: '暗河灯饵潜蛟',
    breakableRelicAssetId: 'c9_dws_rel_lure_wyrm_angler_core',
    primaryUniqueRewardId: 'rew_rel_t4_darkriver_angler_lantern',
    fallbackRewardIds: Object.freeze([
      'rew_wpn_t2_marsh_reed_glaive',
      'rew_afx_t2_shallow_stride',
    ]),
  }),
  Object.freeze({
    secretFloorId: 'secret_dw_05_lodestone_turnout_forge',
    virtualFloorId: 105,
    anchorFloor: 46,
    stratumCode: 'F41-50',
    triggerKind: 'mechanism_resonance',
    nameZh: '滑轨残炉秘坊',
    nameEn: 'Switch-Track Remnant Forge',
    portalStructureAssetIds: Object.freeze([
      'c9_dws_str_minecart_switch_turnout',
    ]),
    enclaveBuildingAssetIds: Object.freeze([
      'c9_dws_enc_blind_smith_forgehut',
    ]),
    secretBossAssetId: 'c9_dws_mon_verdigris_ironeater_golem',
    secretBossNameZh: '铜锈吃铁石魔',
    breakableRelicAssetId: 'c9_dws_rel_ironeater_lodestone_core',
    primaryUniqueRewardId: 'rew_wpn_t3_lodestone_core_maul',
    fallbackRewardIds: Object.freeze([
      'rew_skl_t2_dry_cure_caravan_provisions',
      'rew_ttl_t2_mill_accord_mediator',
    ]),
  }),
  Object.freeze({
    secretFloorId: 'secret_dw_06_zipline_cantilever_den',
    virtualFloorId: 106,
    anchorFloor: 54,
    stratumCode: 'F51-60',
    triggerKind: 'qualitative_serendipity',
    nameZh: '断链悬栈蛛巢',
    nameEn: 'Broken-Chain Cantilever Lair',
    portalStructureAssetIds: Object.freeze([
      'c9_dws_str_broken_chain_zipline_well',
    ]),
    enclaveBuildingAssetIds: Object.freeze([
      'c9_dws_enc_cliffwall_cantilever_lodge',
    ]),
    secretBossAssetId: 'c9_dws_mon_umbral_scythe_spider',
    secretBossNameZh: '幽影织网镰蛛',
    breakableRelicAssetId: 'c9_dws_rel_umbral_spider_silksac',
    primaryUniqueRewardId: 'rew_rel_t3_umbral_silk_mantle',
    fallbackRewardIds: Object.freeze([
      'rew_afx_t3_companion_ward_echo',
      'rew_app_t2_whitebirch_dyed_shawl',
    ]),
  }),
  Object.freeze({
    secretFloorId: 'secret_dw_07_karst_curtain_cellar',
    virtualFloorId: 107,
    anchorFloor: 63,
    stratumCode: 'F61-70',
    triggerKind: 'mechanism_resonance',
    nameZh: '石帘密封古窖',
    nameEn: 'Stalactite-Curtain Hermetic Cellar',
    portalStructureAssetIds: Object.freeze([
      'c9_dws_str_stalactite_curtain_arch',
    ]),
    enclaveBuildingAssetIds: Object.freeze([
      'c9_dws_enc_alchemist_hermetic_cellar',
    ]),
    secretBossAssetId: 'c9_dws_mon_ancient_stalactite_tortoise',
    secretBossNameZh: '古岩钟乳巨龟',
    breakableRelicAssetId: 'c9_dws_rel_stalactite_tortoise_shell',
    primaryUniqueRewardId: 'rew_rel_t4_stalactite_bastion_aegis',
    fallbackRewardIds: Object.freeze([
      'rew_rel_t2_ridge_crab_carapace_buckler',
      'rew_skl_t3_orchard_dual_grafting',
    ]),
  }),
  Object.freeze({
    secretFloorId: 'secret_dw_08_inverted_spire_aerie',
    virtualFloorId: 108,
    anchorFloor: 74,
    stratumCode: 'F71-80',
    triggerKind: 'side_shaft_anomaly',
    nameZh: '倒悬断桥雷窟',
    nameEn: 'Inverted-Spire Magstorm Vault',
    portalStructureAssetIds: Object.freeze([
      'c9_dws_str_inverted_spire_span',
    ]),
    enclaveBuildingAssetIds: Object.freeze([
      'c9_dws_enc_warden_refuge_sanctum',
    ]),
    secretBossAssetId: 'c9_dws_mon_thunder_magstorm_ray',
    secretBossNameZh: '雷鸣磁暴浮鳐',
    breakableRelicAssetId: 'c9_dws_rel_magstorm_ray_voltbone',
    primaryUniqueRewardId: 'rew_wpn_t4_magstorm_voltbone_bow',
    fallbackRewardIds: Object.freeze([
      'rew_wpn_t3_saltflat_glassray_spear',
      'rew_afx_t4_saltwind_surface_shift',
    ]),
  }),
  Object.freeze({
    secretFloorId: 'secret_dw_09_geode_amethyst_kiln',
    virtualFloorId: 109,
    anchorFloor: 85,
    stratumCode: 'F81-90',
    triggerKind: 'mechanism_resonance',
    nameZh: '晶洞蒸汽藏书窟',
    nameEn: 'Amethyst-Geode Steam Scriptorium',
    portalStructureAssetIds: Object.freeze([
      'c9_dws_str_runic_pivot_stonewall',
    ]),
    enclaveBuildingAssetIds: Object.freeze([
      'c9_dws_enc_geode_scriptorium_vault',
      'c9_dws_enc_thermal_steam_dryingshed',
    ]),
    secretBossAssetId: 'c9_dws_mon_magma_amethyst_lizard',
    secretBossNameZh: '熔脉紫晶蜥王',
    breakableRelicAssetId: 'c9_dws_rel_amethyst_magma_spine',
    primaryUniqueRewardId: 'rew_wpn_t4_amethyst_magma_lance',
    fallbackRewardIds: Object.freeze([
      'rew_rel_t3_ember_surface_signet',
      'rew_ttl_t3_hundred_feast_chef',
    ]),
  }),
  Object.freeze({
    secretFloorId: 'secret_dw_10_cinder_vent_memorial',
    virtualFloorId: 110,
    anchorFloor: 89,
    stratumCode: 'F81-90',
    triggerKind: 'qualitative_serendipity',
    nameZh: '深风古营火窟',
    nameEn: 'Deep-Vent Expedition Memorial',
    portalStructureAssetIds: Object.freeze([
      'c9_dws_str_deep_vent_ladder_shaft',
      'c9_dws_str_bronze_hydro_hatch',
    ]),
    enclaveBuildingAssetIds: Object.freeze([
      'c9_dws_enc_expedition_memorial_camp',
    ]),
    secretBossAssetId: 'c9_dws_mon_cinder_twinhead_hound',
    secretBossNameZh: '灰烬双头猎犬',
    breakableRelicAssetId: 'c9_dws_rel_cinder_hound_flamefang',
    primaryUniqueRewardId: 'rew_wpn_t4_cinder_flamefang_twinblade',
    fallbackRewardIds: Object.freeze([
      'rew_wpn_t4_cinder_bell_halberd',
      'rew_lif_t0_stone_hearth_sourdough',
    ]),
  }),
  Object.freeze({
    secretFloorId: 'secret_dw_11_frostmarrow_lift_cell',
    virtualFloorId: 111,
    anchorFloor: 94,
    stratumCode: 'F91-100',
    triggerKind: 'side_shaft_anomaly',
    nameZh: '配重寒髓冰窖',
    nameEn: 'Counterweight Frostmarrow Vault',
    portalStructureAssetIds: Object.freeze([
      'c9_dws_str_counterweight_secret_lift',
    ]),
    enclaveBuildingAssetIds: Object.freeze([
      'c9_dws_enc_lost_miner_stonehut',
    ]),
    secretBossAssetId: 'c9_dws_mon_frostmarrow_ice_pangolin',
    secretBossNameZh: '寒髓冰穿山兽',
    breakableRelicAssetId: 'c9_dws_rel_frostmarrow_quill_scale',
    primaryUniqueRewardId: 'rew_rel_t3_frostmarrow_quill_cuirass',
    fallbackRewardIds: Object.freeze([
      'rew_skl_t4_frostgate_breaker_stance',
      'rew_rel_t1_ferryman_oilskin_boots',
    ]),
  }),
  Object.freeze({
    secretFloorId: 'secret_dw_12_starhusk_bronze_treasury',
    virtualFloorId: 112,
    anchorFloor: 98,
    stratumCode: 'F91-100',
    triggerKind: 'qualitative_serendipity',
    nameZh: '星盘青铜宝窟',
    nameEn: 'Star-Refraction Bronze Treasury',
    portalStructureAssetIds: Object.freeze([
      'c9_dws_str_star_refraction_plinth',
    ]),
    enclaveBuildingAssetIds: Object.freeze([
      'c9_dws_enc_sanctum_bronze_vaulthouse',
    ]),
    secretBossAssetId: 'c9_dws_mon_starhusk_refraction_mantis',
    secretBossNameZh: '星骸折光螳螂',
    breakableRelicAssetId: 'c9_dws_rel_starhusk_mantis_blade',
    primaryUniqueRewardId: 'rew_wpn_t4_starhusk_refraction_glaive',
    fallbackRewardIds: Object.freeze([
      'rew_rel_t4_deepwell_lantern_compass',
      'rew_app_t4_double_lined_travel_cloak',
    ]),
  }),
]);

// All 32 C10 assets and 22 C11 trap/puzzle assets for deterministic 100% coverage across Floors 1..100
const ALL_C10_ECOLOGY_IDS = Object.freeze([
  'c10_udk_fungi_cyan_canopy_shroom',
  'c10_udk_fungi_twin_violet_cap_tree',
  'c10_udk_fungi_hanging_spore_vine',
  'c10_udk_fungi_lantern_glow_cluster',
  'c10_udk_fungi_coral_jade_tuft',
  'c10_udk_fungi_mist_puffball_mound',
  'c10_udk_fungi_azure_moss_carpet',
  'c10_udk_fungi_spiral_goldvein_shroom',
  'c10_udk_fungi_mycelium_root_rock',
  'c10_udk_fungi_fan_woodear_reef',
  'c10_udk_fungi_speckled_jelly_cap',
  'c10_udk_fungi_darkriver_glow_algae',
  'c10_udk_karst_calcite_drapery',
  'c10_udk_karst_stalagmite_pillar',
  'c10_udk_cryst_amethyst_slant_cluster',
  'c10_udk_cryst_fluorite_hex_prism',
  'c10_udk_cryst_gypsum_blossom_wall',
  'c10_udk_karst_travertine_terrace_pool',
  'c10_udk_cryst_magnetite_dark_spire',
  'c10_udk_cryst_moonwhite_radial_spray',
  'c10_udk_cryst_amber_resin_outcrop',
  'c10_udk_karst_echo_lotus_basin',
  'c10_udk_ruin_bluestone_ferry_steps',
  'c10_udk_ruin_dugout_mooring_post',
  'c10_udk_ruin_drow_wrought_waylamp',
  'c10_udk_ruin_duergar_riveted_marker',
  'c10_udk_ruin_natural_chasm_arch',
  'c10_udk_ruin_eddy_cobble_shoal',
  'c10_udk_ruin_vent_cold_fount',
  'c10_udk_ruin_glowstone_waystele',
  'c10_udk_ruin_cliff_plank_catwalk',
  'c10_udk_ruin_mirror_still_pool',
]);

const ALL_C11_TRAP_IDS = Object.freeze([
  'c11_trp_counterweight_drop_plate',
  'c11_trp_alcove_spike_wall',
  'c11_trp_pendulum_greataxe_rig',
  'c11_trp_flame_jet_beast_plinth',
  'c11_trp_dart_bore_bluestone_pillar',
  'c11_trp_flip_abyss_trapbridge',
  'c11_trp_boulder_chute_ramp',
  'c11_trp_arc_sense_copper_floor',
  'c11_trp_frost_mist_fissure_grate',
  'c11_trp_quicksand_vortex_hopper',
  'c11_trp_chain_winch_drop_gate',
]);

const ALL_C11_PUZZLE_IDS = Object.freeze([
  'c11_trp_octagonal_mirror_pillar',
  'c11_trp_triband_concentric_dial',
  'c11_trp_dual_level_sluice_lock',
  'c11_trp_astral_alignment_blade_altar',
  'c11_trp_four_hue_crystal_pedestal',
  'c11_trp_harmonic_brass_chime_array',
  'c11_trp_weight_balance_scale_bench',
  'c11_trp_shadow_cast_sundial_slab',
  'c11_trp_gear_mesh_unlock_portal',
  'c11_trp_pivoting_statue_facing_base',
  'c11_trp_hidden_latch_bookcase_door',
]);

function padFloor3(floorNumber) {
  return String(Math.max(0, Math.floor(Number(floorNumber) || 0))).padStart(3, '0');
}

function deepClonePlain(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(deepClonePlain);
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (v !== undefined) out[k] = deepClonePlain(v);
  }
  return out;
}

function deriveDeterministicIndex(seedKey, modulo) {
  if (modulo <= 0) return 0;
  const hex = computeDeterministicHash128(seedKey);
  const n = Number.parseInt(hex.slice(0, 8), 16) >>> 0;
  return n % modulo;
}

/**
 * Resolves the vertical ecological stratum descriptor (`F01-10` .. `F91-100`) for any floor `1..100`.
 *
 * @param {number} floorNumber
 */
export function getDeepwellStratumForFloor(floorNumber) {
  const floor = Math.floor(Number(floorNumber));
  if (!Number.isInteger(floor) || floor < 1 || floor > DEEPWELL_TOTAL_FLOORS) {
    throw new RangeError(`Deepwell floorNumber must be an integer in 1..100, received ${String(floorNumber)}`);
  }
  const idx = Math.floor((floor - 1) / 10);
  return DEEPWELL_TEN_STRATA_CATALOG[idx];
}

/**
 * Creates a `RewardCatalog` preloaded with both `DEFAULT_REWARD_DEFINITIONS` and
 * the 12 `DEEPWELL_SECRET_REWARD_DEFINITIONS`.
 */
export function createDeepwellRewardCatalog(extraDefinitions = []) {
  const extras = Array.isArray(extraDefinitions) ? extraDefinitions : [];
  for (const def of DEEPWELL_SECRET_REWARD_DEFINITIONS) {
    const check = validateRewardDefinition(def);
    if (!check.valid) {
      throw new Error(
        `Invalid Deepwell secret reward "${def.rewardId}": ${check.errors.map((e) => e.message).join('; ')}`
      );
    }
  }
  return createDefaultRewardCatalog([...DEEPWELL_SECRET_REWARD_DEFINITIONS, ...extras]);
}

/**
 * Authoritative World-Scoped Hundred-Floor Deepwell Labyrinth Network Coordinator.
 */
export class HundredFloorDeepwellService {
  /**
   * @param {object} [options]
   * @param {string} [options.worldSeed='CINDER-7042-GORGE']
   * @param {string} [options.worldId]
   * @param {string} [options.worldName='晨星四国大陆']
   * @param {'personal' | 'friends' | 'verified'} [options.worldMode='personal']
   * @param {HubTopologyRegistry} [options.hubTopology]
   * @param {RegionDeltaStore} [options.regionDeltaStore]
   * @param {object} [options.rewardCatalog]
   * @param {RewardGrantService} [options.rewardGrantService]
   * @param {object} [options.worldLootAvailability]
   * @param {ReadonlyArray<object>} [options.sideShafts]
   * @param {() => number} [options.nowMs]
   * @param {() => string} [options.clockUtcFn]
   */
  constructor(options = {}) {
    this.worldSeed =
      typeof options.worldSeed === 'string' && options.worldSeed.trim().length > 0
        ? options.worldSeed.trim()
        : 'CINDER-7042-GORGE';

    this.worldId = isValidIdentityId(options.worldId, 'world')
      ? options.worldId
      : deriveMigrationId('world', 'deepwell_world_v1', this.worldSeed);

    this.worldName =
      typeof options.worldName === 'string' && options.worldName.trim().length > 0
        ? options.worldName.trim()
        : '晨星四国大陆';

    this.worldMode =
      options.worldMode === 'friends' || options.worldMode === 'verified'
        ? options.worldMode
        : 'personal';

    this._nowMs = typeof options.nowMs === 'function' ? options.nowMs : () => Date.now();
    this._clockUtcFn =
      typeof options.clockUtcFn === 'function'
        ? options.clockUtcFn
        : () => new Date(this._nowMs()).toISOString();

    // Single authoritative world-scoped Deepwell identifier shared by Grand Freeport & all 12+ side shafts
    this.deepwellId = deriveWorldDeepwellId(this.worldSeed);

    this.hubTopology =
      options.hubTopology instanceof HubTopologyRegistry
        ? options.hubTopology
        : new HubTopologyRegistry({ seed: this.worldSeed, deepwellId: this.deepwellId });

    if (this.hubTopology.deepwellId !== this.deepwellId) {
      throw new Error(
        `HubTopology deepwellId "${this.hubTopology.deepwellId}" disagrees with world deepwellId "${this.deepwellId}"`
      );
    }

    this.regionDeltaStore =
      options.regionDeltaStore instanceof RegionDeltaStore
        ? options.regionDeltaStore
        : new RegionDeltaStore({
            worldId: this.worldId,
            nowMs: this._nowMs,
          });

    this.rewardCatalog = options.rewardCatalog || createDeepwellRewardCatalog();

    this.worldLootAvailability =
      options.worldLootAvailability ||
      generateWorldLootAvailability({
        worldSeed: this.worldSeed,
        worldId: this.worldId,
        worldMode: this.worldMode,
        masterCatalog: this.rewardCatalog,
      });

    this.rewardGrantService =
      options.rewardGrantService instanceof RewardGrantService
        ? options.rewardGrantService
        : new RewardGrantService({
            rewardCatalog: this.rewardCatalog,
            defaultWorldId: this.worldId,
            defaultWorldName: this.worldName,
            defaultWorldSeed: this.worldSeed,
            defaultTrustDomain: this.worldMode === 'friends' ? 'friends' : 'personal',
          });

    this._gameSeconds = 0;

    /** @type {Map<number, object>} */
    this._floors = new Map();
    /** @type {Map<string, object>} */
    this._sideShafts = new Map();
    /** @type {Set<number>} */
    this._unlockedRelayFloors = new Set();
    /** @type {Set<number>} */
    this._defeatedGuardianFloors = new Set();
    /** @type {Map<string, object>} */
    this._secretFloors = new Map();
    /** @type {Set<string>} */
    this._revealedSecretFloorIds = new Set();
    /** @type {Set<string>} */
    this._defeatedSecretFloorIds = new Set();
    /** @type {Map<string, object>} */
    this._expeditionByPassport = new Map();
    /** @type {Map<string, Array<object>>} */
    this._journalEntriesByPassport = new Map();
    /** @type {Map<string, object>} */
    this._fortuneByPassport = new Map();

    this._initializeFloorsAndStrata();
    this._initializeSideShafts(options.sideShafts || options.macroWorldGraph?.labyrinthSurfaceEntrances);
    this._initializeSecretFloors();
  }

  /* ==========================================================================
   * Initialization: 100 Floors, 14 Outer Side Shafts, 12 Secret Floors
   * ======================================================================== */

  _buildFloorRegionKey(floorNumber) {
    return {
      worldId: this.worldId,
      domainId: DEEPWELL_DOMAIN_ID,
      floorId: floorNumber,
      regionId: `${this.deepwellId}:floor_${padFloor3(floorNumber)}`,
    };
  }

  _buildSurfaceCollarRegionKey() {
    return {
      worldId: this.worldId,
      domainId: DEEPWELL_DOMAIN_ID,
      floorId: 0,
      regionId: `${this.deepwellId}:surface_collar_network`,
    };
  }

  _buildSecretFloorRegionKey(secretSpec) {
    return {
      worldId: this.worldId,
      domainId: DEEPWELL_DOMAIN_ID,
      floorId: secretSpec.virtualFloorId,
      regionId: `${this.deepwellId}:${secretSpec.secretFloorId}`,
    };
  }

  _initializeFloorsAndStrata() {
    this.regionDeltaStore.ensureRegion(this._buildSurfaceCollarRegionKey());

    for (let floor = 1; floor <= DEEPWELL_TOTAL_FLOORS; floor += 1) {
      const stratum = getDeepwellStratumForFloor(floor);
      const isRelayFloor = floor % 10 === 0;
      const seedPrefix = `cinder:deepwell:v1:${this.worldSeed}:f${padFloor3(floor)}`;

      // Guarantee 100% deterministic coverage across all 32 C10 assets & 22 C11 trap/puzzle assets
      const globalC10 = ALL_C10_ECOLOGY_IDS[(floor - 1) % ALL_C10_ECOLOGY_IDS.length];
      const stratumC10 =
        stratum.c10EcologyAssets[
          deriveDeterministicIndex(`${seedPrefix}:c10`, stratum.c10EcologyAssets.length)
        ];
      const c10Assets = Array.from(new Set([stratumC10, globalC10]));

      const globalTrap = ALL_C11_TRAP_IDS[(floor - 1) % ALL_C11_TRAP_IDS.length];
      const stratumTrap =
        stratum.c11TrapAssets[
          deriveDeterministicIndex(`${seedPrefix}:trap`, stratum.c11TrapAssets.length)
        ];
      const trapAssets = Array.from(new Set([stratumTrap, globalTrap]));

      const globalPuzzle = ALL_C11_PUZZLE_IDS[(floor - 1) % ALL_C11_PUZZLE_IDS.length];
      const stratumPuzzle =
        stratum.c11PuzzleAssets[
          deriveDeterministicIndex(`${seedPrefix}:puzzle`, stratum.c11PuzzleAssets.length)
        ];
      const puzzleAssets = Array.from(new Set([stratumPuzzle, globalPuzzle]));

      const wonderAssetId =
        stratum.stratumWonderAssets[(floor - stratum.minFloor) % stratum.stratumWonderAssets.length];

      const regionKey = this._buildFloorRegionKey(floor);
      this.regionDeltaStore.ensureRegion(regionKey);

      this._floors.set(floor, {
        deepwellId: this.deepwellId,
        floorNumber: floor,
        stratumIndex: stratum.stratumIndex,
        stratumCode: stratum.stratumCode,
        stratumNameZh: stratum.nameZh,
        stratumNameEn: stratum.nameEn,
        regionKey,
        wonderAssetId,
        ecologyAssetIds: Object.freeze(c10Assets),
        trapAssetIds: Object.freeze(trapAssets),
        puzzleAssetIds: Object.freeze(puzzleAssets),
        isRelayCampFloor: isRelayFloor,
        relayCamp: isRelayFloor ? stratum.relayCamp : null,
        guardianBoss: isRelayFloor ? stratum.guardianBoss : null,
        connectedSideShaftIds: [],
        anchoredSecretFloorIds: [],
        solvedMechanismIds: new Set(),
        activatedArenaMechanismIds: new Set(),
      });
    }
  }

  _initializeSideShafts(customSideShafts) {
    const sourceList =
      Array.isArray(customSideShafts) && customSideShafts.length >= 12
        ? customSideShafts
        : DEFAULT_OUTER_SIDE_SHAFT_BLUEPRINTS;

    const boundForHubTopology = [];

    for (let i = 0; i < sourceList.length; i += 1) {
      const raw = sourceList[i];
      const shaftId = String(raw.shaftId || raw.id || `deepwell_side_shaft_${i + 1}`).trim();
      const blueprintMatch = DEFAULT_OUTER_SIDE_SHAFT_BLUEPRINTS.find((b) => b.shaftId === shaftId);
      const rawFloor = Number(
        raw.connectFloor ??
          raw.targetFloor ??
          blueprintMatch?.connectFloor ??
          (Number.isFinite(Number(raw.targetStratumFloor))
            ? Math.min(96, Math.max(4, Number(raw.targetStratumFloor) * 14 - 6))
            : 4)
      );
      const connectFloor = Math.min(
        DEEPWELL_TOTAL_FLOORS,
        Math.max(1, Math.floor(Number.isFinite(rawFloor) ? rawFloor : 4))
      );
      const stratum = getDeepwellStratumForFloor(connectFloor);
      const pos = raw.surfacePosition || {
        x: Number(raw.x) || 0,
        y: Number(raw.y ?? raw.rimY) || 12,
        z: Number(raw.z) || 0,
      };

      const record = {
        shaftId,
        deepwellId: this.deepwellId,
        entryRole: 'outer_side_shaft',
        isPrimaryMainEntrance: false,
        isSideShaftShortcut: true,
        nameZh: raw.nameZh || `荒野古竖井`,
        nameEn: raw.nameEn || 'Wilderness Deepwell Side Shaft',
        connectFloor,
        stratumCode: stratum.stratumCode,
        macroZone: raw.macroZone || 'rolling_hills',
        surfacePosition: Object.freeze({
          x: Number(pos.x) || 0,
          y: Number(pos.y) || 0,
          z: Number(pos.z) || 0,
        }),
        hatchAssetId: raw.hatchAssetId || DEEPWELL_SIDE_SHAFT_HATCH_ASSET_ID,
        shaftStructureAssetId: raw.shaftStructureAssetId || 'c9_dws_str_precursor_wayfinder_stele',
        unlockedBidirectional: false,
        unlockedByPassportId: null,
        unlockedAtRevision: null,
      };

      this._sideShafts.set(shaftId, record);
      const floorRec = this._floors.get(connectFloor);
      if (floorRec && !floorRec.connectedSideShaftIds.includes(shaftId)) {
        floorRec.connectedSideShaftIds.push(shaftId);
      }

      boundForHubTopology.push({
        id: shaftId,
        nameZh: record.nameZh,
        targetStratumFloor: connectFloor,
        x: record.surfacePosition.x,
        y: record.surfacePosition.y,
        z: record.surfacePosition.z,
      });
    }

    this.hubTopology.bindSideDeepwellEntrances(boundForHubTopology);
  }

  _initializeSecretFloors() {
    for (const spec of DEEPWELL_SECRET_FLOOR_CATALOG) {
      const regionKey = this._buildSecretFloorRegionKey(spec);
      this.regionDeltaStore.ensureRegion(regionKey);

      const availablePrimaryUnique = isRewardAvailableInWorld(
        this.worldLootAvailability,
        spec.primaryUniqueRewardId
      );
      const availableFallbacks = filterRewardsForWorld(
        this.worldLootAvailability,
        spec.fallbackRewardIds
      );

      this._secretFloors.set(spec.secretFloorId, {
        ...spec,
        deepwellId: this.deepwellId,
        regionKey,
        availablePrimaryUnique,
        availableFallbackRewardIds: Object.freeze(availableFallbacks),
      });

      const anchor = this._floors.get(spec.anchorFloor);
      if (anchor && !anchor.anchoredSecretFloorIds.includes(spec.secretFloorId)) {
        anchor.anchoredSecretFloorIds.push(spec.secretFloorId);
      }
    }
  }

  /* ==========================================================================
   * Topology & Asset Inspection Queries
   * ======================================================================== */

  /**
   * Returns the unified world-scoped Deepwell network snapshot (Freeport main hoist + 14 side shafts).
   */
  getNetworkOverview() {
    const unlockedHoistStops = [
      1,
      ...DEEPWELL_RELAY_CAMP_FLOORS.filter((f) => this._unlockedRelayFloors.has(f)),
    ];

    const sideShafts = Array.from(this._sideShafts.values()).map((s) => ({
      shaftId: s.shaftId,
      deepwellId: s.deepwellId,
      entryRole: s.entryRole,
      isPrimaryMainEntrance: s.isPrimaryMainEntrance,
      isSideShaftShortcut: s.isSideShaftShortcut,
      nameZh: s.nameZh,
      nameEn: s.nameEn,
      connectFloor: s.connectFloor,
      stratumCode: s.stratumCode,
      macroZone: s.macroZone,
      surfacePosition: s.surfacePosition,
      hatchAssetId: s.hatchAssetId,
      shaftStructureAssetId: s.shaftStructureAssetId,
      unlockedBidirectional: s.unlockedBidirectional,
      unlockedByPassportId: s.unlockedByPassportId,
    }));

    return Object.freeze({
      schemaVersion: DEEPWELL_SCHEMA_VERSION,
      worldId: this.worldId,
      deepwellId: this.deepwellId,
      totalFloors: DEEPWELL_TOTAL_FLOORS,
      strataCount: DEEPWELL_TEN_STRATA_CATALOG.length,
      mainEntrance: Object.freeze({
        ...FREEPORT_MAIN_HOIST_SPEC,
        deepwellId: this.deepwellId,
        unlockedHoistStops: Object.freeze(unlockedHoistStops),
      }),
      sideShaftCount: sideShafts.length,
      sideShafts: Object.freeze(sideShafts),
      unlockedRelayCampFloors: Object.freeze(
        Array.from(this._unlockedRelayFloors).sort((a, b) => a - b)
      ),
      defeatedGuardianFloors: Object.freeze(
        Array.from(this._defeatedGuardianFloors).sort((a, b) => a - b)
      ),
      revealedSecretFloorIds: Object.freeze(Array.from(this._revealedSecretFloorIds)),
    });
  }

  /**
   * Returns an immutable descriptor for a specific Deepwell floor (`1..100`).
   */
  getFloorDescriptor(floorNumber) {
    const floor = Math.floor(Number(floorNumber));
    const rec = this._floors.get(floor);
    if (!rec) {
      throw new RangeError(`Unknown Deepwell floorNumber ${String(floorNumber)} (expected 1..100)`);
    }
    return Object.freeze({
      deepwellId: rec.deepwellId,
      floorNumber: rec.floorNumber,
      stratumIndex: rec.stratumIndex,
      stratumCode: rec.stratumCode,
      stratumNameZh: rec.stratumNameZh,
      stratumNameEn: rec.stratumNameEn,
      regionKey: { ...rec.regionKey },
      wonderAssetId: rec.wonderAssetId,
      ecologyAssetIds: rec.ecologyAssetIds,
      trapAssetIds: rec.trapAssetIds,
      puzzleAssetIds: rec.puzzleAssetIds,
      isRelayCampFloor: rec.isRelayCampFloor,
      relayCamp: rec.relayCamp
        ? Object.freeze({
            ...rec.relayCamp,
            isUnlocked: this._unlockedRelayFloors.has(floor),
          })
        : null,
      guardianBoss: rec.guardianBoss
        ? Object.freeze({
            ...rec.guardianBoss,
            isDefeated: this._defeatedGuardianFloors.has(floor),
            activatedArenaMechanismIds: Object.freeze(
              Array.from(rec.activatedArenaMechanismIds)
            ),
          })
        : null,
      connectedSideShaftIds: Object.freeze([...rec.connectedSideShaftIds]),
      anchoredSecretFloorIds: Object.freeze([...rec.anchoredSecretFloorIds]),
      solvedMechanismIds: Object.freeze(Array.from(rec.solvedMechanismIds)),
    });
  }

  listAllFloorDescriptors() {
    const list = [];
    for (let f = 1; f <= DEEPWELL_TOTAL_FLOORS; f += 1) {
      list.push(this.getFloorDescriptor(f));
    }
    return Object.freeze(list);
  }

  listSecretFloorDescriptors() {
    return Object.freeze(
      Array.from(this._secretFloors.values()).map((s) =>
        Object.freeze({
          secretFloorId: s.secretFloorId,
          deepwellId: s.deepwellId,
          virtualFloorId: s.virtualFloorId,
          anchorFloor: s.anchorFloor,
          stratumCode: s.stratumCode,
          triggerKind: s.triggerKind,
          nameZh: s.nameZh,
          nameEn: s.nameEn,
          regionKey: { ...s.regionKey },
          portalStructureAssetIds: s.portalStructureAssetIds,
          enclaveBuildingAssetIds: s.enclaveBuildingAssetIds,
          secretBossAssetId: s.secretBossAssetId,
          secretBossNameZh: s.secretBossNameZh,
          breakableRelicAssetId: s.breakableRelicAssetId,
          primaryUniqueRewardId: s.primaryUniqueRewardId,
          availableInCurrentWorld: s.availablePrimaryUnique,
          availableFallbackRewardIds: s.availableFallbackRewardIds,
          isRevealed: this._revealedSecretFloorIds.has(s.secretFloorId),
          isBossDefeated: this._defeatedSecretFloorIds.has(s.secretFloorId),
        })
      )
    );
  }

  /**
   * Collects every distinct Track C asset ID referenced across Grand Freeport main hoist,
   * all 14 outer side shafts, all 100 floors, 10 relay camps, 10 guardian bosses, and 12 secret floors.
   */
  collectAllReferencedAssetIds() {
    const ids = new Set([
      FREEPORT_MAIN_HOIST_SPEC.collarPlazaAssetId,
      FREEPORT_MAIN_HOIST_SPEC.winchTowerAssetId,
      FREEPORT_MAIN_HOIST_SPEC.supplyVaultAssetId,
      FREEPORT_MAIN_HOIST_SPEC.hoistPodAssetId,
    ]);

    for (const shaft of this._sideShafts.values()) {
      ids.add(shaft.hatchAssetId);
      ids.add(shaft.shaftStructureAssetId);
    }

    for (const floor of this._floors.values()) {
      ids.add(floor.wonderAssetId);
      for (const id of floor.ecologyAssetIds) ids.add(id);
      for (const id of floor.trapAssetIds) ids.add(id);
      for (const id of floor.puzzleAssetIds) ids.add(id);
      if (floor.relayCamp) {
        ids.add(floor.relayCamp.primaryShelterAssetId);
        ids.add(floor.relayCamp.auxiliaryCampBuildingId);
        for (const id of floor.relayCamp.utilityAssetIds) ids.add(id);
      }
      if (floor.guardianBoss) {
        for (const id of floor.guardianBoss.arenaMechanismIds) ids.add(id);
      }
    }

    for (const sec of this._secretFloors.values()) {
      for (const id of sec.portalStructureAssetIds) ids.add(id);
      for (const id of sec.enclaveBuildingAssetIds) ids.add(id);
      ids.add(sec.secretBossAssetId);
      ids.add(sec.breakableRelicAssetId);
    }

    return Object.freeze(Array.from(ids).sort());
  }

  /* ==========================================================================
   * Grand Freeport Main Hoist & 14 Outer Wilderness Side-Shaft Transitions
   * ======================================================================== */

  _ensureExpeditionState(passportId) {
    assertValidIdentityId(passportId, 'passport', 'passportId');
    let state = this._expeditionByPassport.get(passportId);
    if (!state) {
      state = {
        passportId,
        deepwellId: this.deepwellId,
        inDeepwell: false,
        currentFloor: 0,
        activeSecretFloorId: null,
        maxReachedFloor: 0,
        entryChannel: null,
        carriedLoot: [],
        extractedBundles: [],
      };
      this._expeditionByPassport.set(passportId, state);
    }
    return state;
  }

  getExpeditionState(passportId) {
    const state = this._ensureExpeditionState(passportId);
    return Object.freeze(deepClonePlain(state));
  }

  _nextGameSeconds(stepSec = 15) {
    this._gameSeconds += Math.max(1, Number(stepSec) || 15);
    return this._gameSeconds;
  }

  _derivePublicDelverTag(passportId) {
    const hash = computeDeterministicHash128(
      `cinder:deepwell_delver_tag:v1|w=${this.worldId}|p=${passportId}`
    );
    return `dlv_${hash.slice(0, 12)}`;
  }

  /**
   * Descends into the Deepwell via Grand Freeport's primary counterweight hoist
   * (`c9_fpt_deepwell_collar_plaza` + `c9_fpt_counterweight_winch_tower` + `c11_veh_deepwell_vertical_hoistpod`).
   * Direct stops: Floor 1 (always) or any unlocked 10-floor Relay Safe Camp (`10, 20, ..., 100`).
   */
  descendViaFreeportMainHoist(params = {}) {
    const passportId = assertValidIdentityId(params.passportId, 'passport', 'passportId');
    const targetFloor = Math.floor(Number(params.targetFloor ?? 1));

    if (!Number.isInteger(targetFloor) || targetFloor < 1 || targetFloor > DEEPWELL_TOTAL_FLOORS) {
      return Object.freeze({
        ok: false,
        code: 'INVALID_TARGET_FLOOR',
        message: '目标层数超出百层深井范围。',
      });
    }

    const isRelayStop = targetFloor % 10 === 0;
    if (targetFloor !== 1 && !isRelayStop) {
      return Object.freeze({
        ok: false,
        code: 'INVALID_HOIST_STOP',
        message: '灰帆主升降吊舱仅停靠第一层或每十层中继安全营地。',
      });
    }

    if (isRelayStop && !this._unlockedRelayFloors.has(targetFloor)) {
      return Object.freeze({
        ok: false,
        code: 'RELAY_CAMP_LOCKED',
        message: '该十层中继信标尚未激活，需先抵达对应层点亮层间信标存柱。',
      });
    }

    const state = this._ensureExpeditionState(passportId);
    state.inDeepwell = true;
    state.currentFloor = targetFloor;
    state.activeSecretFloorId = null;
    state.maxReachedFloor = Math.max(state.maxReachedFloor, targetFloor);
    state.entryChannel = 'freeport_main_hoist';

    const floorRec = this._floors.get(targetFloor);
    const patch = this.regionDeltaStore.appendOperation(floorRec.regionKey, {
      kind: 'custom.deepwell.floor.reached',
      entityId: `hoist_arrival:${this._derivePublicDelverTag(passportId)}:f${padFloor3(targetFloor)}`,
      gameSeconds: this._nextGameSeconds(20),
      payload: {
        eventType: 'deepwell.hoist.descended',
        deepwellId: this.deepwellId,
        hubId: FREEPORT_MAIN_HOIST_SPEC.hubId,
        hoistPodAssetId: FREEPORT_MAIN_HOIST_SPEC.hoistPodAssetId,
        collarPlazaAssetId: FREEPORT_MAIN_HOIST_SPEC.collarPlazaAssetId,
        winchTowerAssetId: FREEPORT_MAIN_HOIST_SPEC.winchTowerAssetId,
        targetFloor,
      },
    });

    return Object.freeze({
      ok: true,
      deepwellId: this.deepwellId,
      entryChannel: 'freeport_main_hoist',
      currentFloor: targetFloor,
      stratumCode: floorRec.stratumCode,
      hoistAssetsUsed: Object.freeze([
        FREEPORT_MAIN_HOIST_SPEC.collarPlazaAssetId,
        FREEPORT_MAIN_HOIST_SPEC.winchTowerAssetId,
        FREEPORT_MAIN_HOIST_SPEC.hoistPodAssetId,
      ]),
      deltaPatch: patch,
    });
  }

  /**
   * Advances between Deepwell floors (`currentFloor -> targetFloor`), staged carry-loot accrual,
   * and automatic Relay Safe Camp beacon unlock upon reaching a 10th floor (after clearing prior
   * guardian gates when progressing sequentially, or direct arrival).
   */
  advanceToFloor(params = {}) {
    const passportId = assertValidIdentityId(params.passportId, 'passport', 'passportId');
    const targetFloor = Math.floor(Number(params.targetFloor));
    if (!Number.isInteger(targetFloor) || targetFloor < 1 || targetFloor > DEEPWELL_TOTAL_FLOORS) {
      return Object.freeze({
        ok: false,
        code: 'INVALID_TARGET_FLOOR',
        message: '目标层数必须在第一层至第一百层之间。',
      });
    }

    const state = this._ensureExpeditionState(passportId);
    if (!state.inDeepwell) {
      return Object.freeze({
        ok: false,
        code: 'NOT_IN_DEEPWELL',
        message: '队伍当前不在深井内，请先经主港升降台或已开启的野外侧竖井进入。',
      });
    }

    // Crossing past a 10-floor guardian threshold (e.g., 10 -> 11) requires that floor's guardian boss defeated
    if (targetFloor > state.currentFloor) {
      for (const gateFloor of DEEPWELL_RELAY_CAMP_FLOORS) {
        if (
          gateFloor >= state.currentFloor &&
          gateFloor < targetFloor &&
          !this._defeatedGuardianFloors.has(gateFloor)
        ) {
          return Object.freeze({
            ok: false,
            code: 'GUARDIAN_BOSS_BLOCKING_DESCENT',
            blockingFloor: gateFloor,
            message: `需先击败第${gateFloor}层守层巨构首领，方可继续向更深岩层下行。`,
          });
        }
      }
    }

    state.currentFloor = targetFloor;
    state.activeSecretFloorId = null;
    state.maxReachedFloor = Math.max(state.maxReachedFloor, targetFloor);

    if (Array.isArray(params.foundLootItems)) {
      for (const item of params.foundLootItems) {
        if (item && typeof item === 'object') {
          state.carriedLoot.push(deepClonePlain(item));
        }
      }
    }

    const floorRec = this._floors.get(targetFloor);
    const ops = [
      {
        kind: 'custom.deepwell.floor.reached',
        entityId: `delver_progress:${this._derivePublicDelverTag(passportId)}:f${padFloor3(targetFloor)}`,
        gameSeconds: this._nextGameSeconds(30),
        payload: {
          eventType: 'deepwell.floor.reached',
          deepwellId: this.deepwellId,
          floorNumber: targetFloor,
          stratumCode: floorRec.stratumCode,
        },
      },
    ];

    let relayCampUnlockedNow = false;
    if (floorRec.isRelayCampFloor && !this._unlockedRelayFloors.has(targetFloor)) {
      this._unlockedRelayFloors.add(targetFloor);
      relayCampUnlockedNow = true;
      ops.push({
        kind: 'custom.deepwell.relay_camp.unlocked',
        entityId: floorRec.relayCamp.campId,
        gameSeconds: this._nextGameSeconds(5),
        payload: {
          eventType: 'deepwell.relay_camp.unlocked',
          deepwellId: this.deepwellId,
          floorNumber: targetFloor,
          campId: floorRec.relayCamp.campId,
          beaconAssetId: 'c11_trp_interfloor_beacon_save_pillar',
          primaryShelterAssetId: floorRec.relayCamp.primaryShelterAssetId,
        },
      });
    }

    const patch = this.regionDeltaStore.appendOperations(floorRec.regionKey, ops);

    return Object.freeze({
      ok: true,
      deepwellId: this.deepwellId,
      currentFloor: targetFloor,
      stratumCode: floorRec.stratumCode,
      relayCampUnlockedNow,
      isRelayCampFloor: floorRec.isRelayCampFloor,
      deltaPatch: patch,
    });
  }

  /**
   * Opens the bronze hydraulic counterbalance hatch (`c9_dws_str_bronze_hydro_hatch`) of an outer
   * wilderness side shaft FROM INSIDE the connected Deepwell floor, permanently unlocking a
   * bidirectional surface shortcut and writing `custom.deepwell.shaft.unlocked` (`deepwell.shaft.unlocked`)
   * into `RegionDeltaStore`.
   */
  unlockSideShaftFromInside(params = {}) {
    const passportId = assertValidIdentityId(params.passportId, 'passport', 'passportId');
    const shaftId = String(params.shaftId || '').trim();
    const shaft = this._sideShafts.get(shaftId);
    if (!shaft) {
      return Object.freeze({
        ok: false,
        code: 'UNKNOWN_SIDE_SHAFT',
        message: '未找到对应的野外深井侧竖井。',
      });
    }

    const state = this._ensureExpeditionState(passportId);
    const actorFloor =
      params.actorFloor !== undefined ? Math.floor(Number(params.actorFloor)) : state.currentFloor;

    if (!state.inDeepwell && params.actorFloor === undefined) {
      return Object.freeze({
        ok: false,
        code: 'MUST_UNLOCK_FROM_INSIDE',
        message: '青铜水压暗闸仅可从深井内部对应层开启。',
      });
    }

    if (actorFloor !== shaft.connectFloor) {
      return Object.freeze({
        ok: false,
        code: 'FLOOR_MISMATCH_FOR_SHAFT_HATCH',
        expectedFloor: shaft.connectFloor,
        actualFloor: actorFloor,
        message: `该侧竖井青铜水压暗闸位于第${shaft.connectFloor}层，当前所在层无法触及门闩。`,
      });
    }

    const alreadyUnlocked = shaft.unlockedBidirectional;
    shaft.unlockedBidirectional = true;
    if (!shaft.unlockedByPassportId) {
      shaft.unlockedByPassportId = passportId;
    }

    const surfaceKey = this._buildSurfaceCollarRegionKey();
    const floorRec = this._floors.get(shaft.connectFloor);
    const gameSec = this._nextGameSeconds(12);

    const surfacePatch = this.regionDeltaStore.appendOperation(surfaceKey, {
      kind: 'custom.deepwell.shaft.unlocked',
      entityId: shaft.shaftId,
      gameSeconds: gameSec,
      payload: {
        eventType: 'deepwell.shaft.unlocked',
        deepwellId: this.deepwellId,
        shaftId: shaft.shaftId,
        connectFloor: shaft.connectFloor,
        stratumCode: shaft.stratumCode,
        hatchAssetId: shaft.hatchAssetId,
        bidirectional: true,
        surfacePosition: shaft.surfacePosition,
      },
    });

    const floorPatch = this.regionDeltaStore.appendOperation(floorRec.regionKey, {
      kind: 'custom.deepwell.shaft.unlocked',
      entityId: shaft.shaftId,
      gameSeconds: gameSec,
      payload: {
        eventType: 'deepwell.shaft.unlocked',
        deepwellId: this.deepwellId,
        shaftId: shaft.shaftId,
        connectFloor: shaft.connectFloor,
        hatchAssetId: shaft.hatchAssetId,
        bidirectional: true,
      },
    });

    shaft.unlockedAtRevision = surfacePatch.toRevision;

    this._appendPersonalJournalEntry(passportId, {
      entryId: `deepwell_shaft_${shaft.shaftId}`,
      category: 'landmark',
      titleZh: `${shaft.nameZh}暗闸贯通`,
      noteZh: `自深井第${shaft.connectFloor}层旋开青铜水压暗闸，打通直返地表荒野的双向竖井捷径。`,
      originLabelZh: `深井第${shaft.connectFloor}层`,
      firstWitnessedAt: this._clockUtcFn(),
    });

    return Object.freeze({
      ok: true,
      alreadyUnlocked,
      deepwellId: this.deepwellId,
      shaftId: shaft.shaftId,
      connectFloor: shaft.connectFloor,
      hatchAssetId: shaft.hatchAssetId,
      bidirectional: true,
      surfacePosition: shaft.surfacePosition,
      surfaceDeltaPatch: surfacePatch,
      floorDeltaPatch: floorPatch,
    });
  }

  /**
   * Enters the shared world Deepwell from an outer wilderness side shaft once its
   * `c9_dws_str_bronze_hydro_hatch` shortcut has been unlocked.
   */
  enterViaSideShaft(params = {}) {
    const passportId = assertValidIdentityId(params.passportId, 'passport', 'passportId');
    const shaftId = String(params.shaftId || '').trim();
    const shaft = this._sideShafts.get(shaftId);
    if (!shaft) {
      return Object.freeze({
        ok: false,
        code: 'UNKNOWN_SIDE_SHAFT',
        message: '未找到指定的野外侧竖井入口。',
      });
    }

    if (!shaft.unlockedBidirectional) {
      return Object.freeze({
        ok: false,
        code: 'SIDE_SHAFT_HATCH_SEALED',
        shaftId: shaft.shaftId,
        connectFloor: shaft.connectFloor,
        hatchAssetId: shaft.hatchAssetId,
        message: '井底青铜水压暗闸仍处于反锁状态，需先从深井内部开启方可双向通行。',
      });
    }

    const state = this._ensureExpeditionState(passportId);
    state.inDeepwell = true;
    state.currentFloor = shaft.connectFloor;
    state.activeSecretFloorId = null;
    state.maxReachedFloor = Math.max(state.maxReachedFloor, shaft.connectFloor);
    state.entryChannel = `side_shaft:${shaft.shaftId}`;

    const floorRec = this._floors.get(shaft.connectFloor);
    const patch = this.regionDeltaStore.appendOperation(floorRec.regionKey, {
      kind: 'custom.deepwell.floor.reached',
      entityId: `shaft_descent:${shaft.shaftId}:${this._derivePublicDelverTag(passportId)}`,
      gameSeconds: this._nextGameSeconds(18),
      payload: {
        eventType: 'deepwell.side_shaft.descended',
        deepwellId: this.deepwellId,
        shaftId: shaft.shaftId,
        targetFloor: shaft.connectFloor,
        hatchAssetId: shaft.hatchAssetId,
      },
    });

    return Object.freeze({
      ok: true,
      deepwellId: this.deepwellId,
      shaftId: shaft.shaftId,
      currentFloor: shaft.connectFloor,
      stratumCode: floorRec.stratumCode,
      deltaPatch: patch,
    });
  }

  /**
   * Ascends from inside a connected Deepwell floor directly back to the outer wilderness surface
   * via an unlocked side shaft (`c9_dws_str_bronze_hydro_hatch`), safely carrying out any held loot.
   */
  ascendViaSideShaft(params = {}) {
    const passportId = assertValidIdentityId(params.passportId, 'passport', 'passportId');
    const shaftId = String(params.shaftId || '').trim();
    const shaft = this._sideShafts.get(shaftId);
    if (!shaft) {
      return Object.freeze({
        ok: false,
        code: 'UNKNOWN_SIDE_SHAFT',
        message: '未找到指定的野外侧竖井出口。',
      });
    }
    if (!shaft.unlockedBidirectional) {
      return Object.freeze({
        ok: false,
        code: 'SIDE_SHAFT_HATCH_SEALED',
        message: '该侧竖井青铜水压暗闸尚未开启。',
      });
    }

    const state = this._ensureExpeditionState(passportId);
    if (!state.inDeepwell || state.currentFloor !== shaft.connectFloor) {
      return Object.freeze({
        ok: false,
        code: 'NOT_AT_SHAFT_CONNECT_FLOOR',
        expectedFloor: shaft.connectFloor,
        actualFloor: state.currentFloor,
        message: `需处于第${shaft.connectFloor}层竖井接驳口方可沿该捷径升井返回地表。`,
      });
    }

    const extractedItems = deepClonePlain(state.carriedLoot);
    state.carriedLoot = [];
    state.inDeepwell = false;
    state.currentFloor = 0;
    state.activeSecretFloorId = null;
    state.extractedBundles.push({
      via: `side_shaft:${shaft.shaftId}`,
      fromFloor: shaft.connectFloor,
      items: extractedItems,
    });

    const surfacePatch = this.regionDeltaStore.appendOperation(this._buildSurfaceCollarRegionKey(), {
      kind: 'custom.deepwell.camp.extracted',
      entityId: `shaft_ascent:${shaft.shaftId}:${this._derivePublicDelverTag(passportId)}`,
      gameSeconds: this._nextGameSeconds(18),
      payload: {
        eventType: 'deepwell.side_shaft.ascended',
        deepwellId: this.deepwellId,
        shaftId: shaft.shaftId,
        fromFloor: shaft.connectFloor,
        extractedItemCount: extractedItems.length,
        surfacePosition: shaft.surfacePosition,
      },
    });

    return Object.freeze({
      ok: true,
      deepwellId: this.deepwellId,
      shaftId: shaft.shaftId,
      fromFloor: shaft.connectFloor,
      arrivalSurfacePosition: shaft.surfacePosition,
      extractedItems: Object.freeze(extractedItems),
      deltaPatch: surfacePatch,
    });
  }

  /* ==========================================================================
   * Floor Physical Mechanisms, Every-10-Floor Relay Safe Camps & Guardian Bosses
   * ======================================================================== */

  /**
   * Interacts with and resolves a C11 physical puzzle or disarms a C11 physical trap on `floorNumber`.
   */
  resolveFloorMechanism(params = {}) {
    const passportId = assertValidIdentityId(params.passportId, 'passport', 'passportId');
    const floorNumber = Math.floor(Number(params.floorNumber));
    const floorRec = this._floors.get(floorNumber);
    if (!floorRec) {
      return Object.freeze({
        ok: false,
        code: 'INVALID_FLOOR',
        message: '无效的深井层数。',
      });
    }

    const mechanismAssetId = String(
      params.mechanismAssetId || floorRec.puzzleAssetIds[0] || floorRec.trapAssetIds[0]
    ).trim();

    const validOnFloor =
      floorRec.puzzleAssetIds.includes(mechanismAssetId) ||
      floorRec.trapAssetIds.includes(mechanismAssetId);

    if (!validOnFloor) {
      return Object.freeze({
        ok: false,
        code: 'MECHANISM_NOT_PRESENT_ON_FLOOR',
        floorNumber,
        mechanismAssetId,
        message: '当前楼层未布置该物理机关或解谜装置。',
      });
    }

    floorRec.solvedMechanismIds.add(mechanismAssetId);

    const patch = this.regionDeltaStore.appendOperation(floorRec.regionKey, {
      kind: 'custom.deepwell.mechanism.resolved',
      entityId: `mech:${padFloor3(floorNumber)}:${mechanismAssetId}`,
      gameSeconds: this._nextGameSeconds(14),
      payload: {
        eventType: 'deepwell.mechanism.resolved',
        deepwellId: this.deepwellId,
        floorNumber,
        mechanismAssetId,
      },
    });

    return Object.freeze({
      ok: true,
      deepwellId: this.deepwellId,
      floorNumber,
      mechanismAssetId,
      solvedMechanismIds: Object.freeze(Array.from(floorRec.solvedMechanismIds)),
      deltaPatch: patch,
    });
  }

  /**
   * Rests at an every-10-floor Relay Safe Camp (`10, 20, ..., 100`) using real C11 shelter,
   * cookpot (`c11_trp_campfire_trivet_march_pot`), whetstone forge (`c11_trp_portable_whetstone_forge`),
   * field cot (`c11_trp_wounded_rest_field_cot`), and optionally extracts safely back to
   * Grand Freeport (`extractToSurface: true`) banking all carried loot & progress!
   */
  restOrExtractAtRelayCamp(params = {}) {
    const passportId = assertValidIdentityId(params.passportId, 'passport', 'passportId');
    const state = this._ensureExpeditionState(passportId);
    const floorNumber =
      params.floorNumber !== undefined ? Math.floor(Number(params.floorNumber)) : state.currentFloor;

    const floorRec = this._floors.get(floorNumber);
    if (!floorRec || !floorRec.isRelayCampFloor || !floorRec.relayCamp) {
      return Object.freeze({
        ok: false,
        code: 'NOT_A_RELAY_CAMP_FLOOR',
        floorNumber,
        message: '仅每十层中继安全营地提供篝火休整与安全撤离吊舱。',
      });
    }

    if (state.inDeepwell && state.currentFloor !== floorNumber) {
      return Object.freeze({
        ok: false,
        code: 'DELVER_NOT_ON_CAMP_FLOOR',
        expectedFloor: floorNumber,
        actualFloor: state.currentFloor,
        message: '队伍需抵达该十层中继安全营地方可休整或撤离。',
      });
    }

    this._unlockedRelayFloors.add(floorNumber);
    const extractToSurface = params.extractToSurface !== false;
    const extractedItems = extractToSurface ? deepClonePlain(state.carriedLoot) : [];

    const ops = [
      {
        kind: 'custom.deepwell.relay_camp.unlocked',
        entityId: floorRec.relayCamp.campId,
        gameSeconds: this._nextGameSeconds(25),
        payload: {
          eventType: 'deepwell.relay_camp.rested',
          deepwellId: this.deepwellId,
          floorNumber,
          campId: floorRec.relayCamp.campId,
          primaryShelterAssetId: floorRec.relayCamp.primaryShelterAssetId,
          cookpotAssetId: 'c11_trp_campfire_trivet_march_pot',
          whetstoneForgeAssetId: 'c11_trp_portable_whetstone_forge',
          beaconAssetId: 'c11_trp_interfloor_beacon_save_pillar',
        },
      },
    ];

    if (extractToSurface) {
      state.carriedLoot = [];
      state.inDeepwell = false;
      state.currentFloor = 0;
      state.activeSecretFloorId = null;
      state.extractedBundles.push({
        via: `freeport_relay_hoist:f${padFloor3(floorNumber)}`,
        fromFloor: floorNumber,
        items: extractedItems,
      });

      ops.push({
        kind: 'custom.deepwell.camp.extracted',
        entityId: `extract:${floorRec.relayCamp.campId}:${this._derivePublicDelverTag(passportId)}`,
        gameSeconds: this._nextGameSeconds(15),
        payload: {
          eventType: 'deepwell.relay_camp.extracted',
          deepwellId: this.deepwellId,
          fromFloor: floorNumber,
          destinationHubId: FREEPORT_MAIN_HOIST_SPEC.hubId,
          hoistPodAssetId: FREEPORT_MAIN_HOIST_SPEC.hoistPodAssetId,
          extractedItemCount: extractedItems.length,
        },
      });
    }

    const patch = this.regionDeltaStore.appendOperations(floorRec.regionKey, ops);

    return Object.freeze({
      ok: true,
      deepwellId: this.deepwellId,
      floorNumber,
      campId: floorRec.relayCamp.campId,
      campNameZh: floorRec.relayCamp.nameZh,
      primaryShelterAssetId: floorRec.relayCamp.primaryShelterAssetId,
      utilityAssetIds: floorRec.relayCamp.utilityAssetIds,
      restedAndRepaired: true,
      extractedToFreeport: extractToSurface,
      extractedItems: Object.freeze(extractedItems),
      deltaPatch: patch,
    });
  }

  /**
   * Activates C8 arena interactive counterplay mechanisms (`c8_dwb_mech_*`) and defeats
   * an every-10-floor Guardian Megastructure Boss (`10, 20, ..., 100`).
   */
  resolveFloorGuardianBossEncounter(params = {}) {
    const passportId = assertValidIdentityId(params.passportId, 'passport', 'passportId');
    const floorNumber = Math.floor(Number(params.floorNumber));
    const floorRec = this._floors.get(floorNumber);

    if (!floorRec || !floorRec.guardianBoss) {
      return Object.freeze({
        ok: false,
        code: 'NO_GUARDIAN_BOSS_ON_FLOOR',
        floorNumber,
        message: '该楼层并非十层守层巨构首领驻守层。',
      });
    }

    const boss = floorRec.guardianBoss;
    const requestedMechs = Array.isArray(params.activatedMechanismIds)
      ? params.activatedMechanismIds
      : [...boss.arenaMechanismIds];

    for (const mId of requestedMechs) {
      if (!boss.arenaMechanismIds.includes(mId)) {
        return Object.freeze({
          ok: false,
          code: 'UNKNOWN_ARENA_MECHANISM_FOR_BOSS',
          floorNumber,
          mechanismId: mId,
          message: '所选场地交互机关不属于当前守层首领擂台。',
        });
      }
    }

    if (requestedMechs.length === 0) {
      return Object.freeze({
        ok: false,
        code: 'ARENA_MECHANISM_COUNTERPLAY_REQUIRED',
        floorNumber,
        requiredMechanisms: boss.arenaMechanismIds,
        message: '守层巨构首领护甲未破，需至少触发一处擂台物理反制机关。',
      });
    }

    for (const mId of requestedMechs) {
      floorRec.activatedArenaMechanismIds.add(mId);
    }

    this._defeatedGuardianFloors.add(floorNumber);
    this._unlockedRelayFloors.add(floorNumber);

    const participantPassportIds =
      Array.isArray(params.participantPassportIds) && params.participantPassportIds.length > 0
        ? Array.from(new Set(params.participantPassportIds))
        : [passportId];
    for (const pid of participantPassportIds) {
      assertValidIdentityId(pid, 'passport', 'participantPassportId');
    }

    const ops = requestedMechs.map((mId) => ({
      kind: 'custom.deepwell.arena_mechanism.activated',
      entityId: `${boss.bossId}:${mId}`,
      gameSeconds: this._nextGameSeconds(8),
      payload: {
        eventType: 'deepwell.arena_mechanism.activated',
        deepwellId: this.deepwellId,
        floorNumber,
        bossId: boss.bossId,
        mechanismAssetId: mId,
      },
    }));

    ops.push({
      kind: 'boss.defeated',
      entityId: boss.bossId,
      gameSeconds: this._nextGameSeconds(25),
      payload: {
        eventType: 'deepwell.guardian_boss.defeated',
        deepwellId: this.deepwellId,
        floorNumber,
        bossId: boss.bossId,
        bossNameZh: boss.nameZh,
        activatedArenaMechanismIds: [...requestedMechs],
        participantCount: participantPassportIds.length,
      },
    });

    const patch = this.regionDeltaStore.appendOperations(floorRec.regionKey, ops);

    for (const pid of participantPassportIds) {
      this._appendPersonalJournalEntry(pid, {
        entryId: `deepwell_guardian_${boss.bossId}`,
        category: 'encounter',
        titleZh: `讨伐${boss.nameZh}`,
        noteZh: `于深井第${floorNumber}层借擂台机关破甲，协力击退守层巨构${boss.nameZh}。`,
        originLabelZh: `深井第${floorNumber}层`,
        firstWitnessedAt: this._clockUtcFn(),
      });
    }

    return Object.freeze({
      ok: true,
      deepwellId: this.deepwellId,
      floorNumber,
      bossId: boss.bossId,
      bossNameZh: boss.nameZh,
      activatedArenaMechanismIds: Object.freeze([...requestedMechs]),
      relayCampUnlocked: true,
      nextStratumUnlocked: floorNumber < DEEPWELL_TOTAL_FLOORS,
      deltaPatch: patch,
    });
  }

  /* ==========================================================================
   * Rare Hidden Secret Floors (C9), WorldLootAvailability & World-Unique Grants
   * ======================================================================== */

  _getOrInitFortune(passportId, customFortune) {
    if (customFortune && typeof customFortune === 'object') {
      this._fortuneByPassport.set(passportId, customFortune);
      return customFortune;
    }
    let f = this._fortuneByPassport.get(passportId);
    if (!f) {
      f = createInitialHiddenFortune(`${this.worldSeed}:${passportId}`);
      this._fortuneByPassport.set(passportId, f);
    }
    return f;
  }

  /**
   * Evaluates and reveals a rare hidden C9 Secret Floor anchored at `floorNumber` via:
   * 1. `mechanism_resonance` (floor C11 puzzle solved)
   * 2. `side_shaft_anomaly` (connected or nearby side shaft unlocked/resonating)
   * 3. `qualitative_serendipity` (`HiddenLuckService` qualitative omen & twist, ZERO raw % exposed)
   */
  triggerSecretFloorDiscovery(params = {}) {
    const passportId = assertValidIdentityId(params.passportId, 'passport', 'passportId');
    const secretSpec = params.secretFloorId
      ? this._secretFloors.get(String(params.secretFloorId).trim())
      : Array.from(this._secretFloors.values()).find(
          (s) => s.anchorFloor === Math.floor(Number(params.floorNumber))
        );

    if (!secretSpec) {
      return Object.freeze({
        ok: false,
        code: 'NO_SECRET_FLOOR_AT_ANCHOR',
        message: '当前岩层未探测到隐秘夹层共鸣反应。',
      });
    }

    const anchorFloorRec = this._floors.get(secretSpec.anchorFloor);
    const fortune = this._getOrInitFortune(passportId, params.hiddenFortune);
    const publicOmenView = getPublicFortuneView(fortune, { sourceTone: 'traveler_hint' });
    const twistEvaluation = evaluateEventDevelopmentTwist({
      fortune,
      eventId: secretSpec.secretFloorId,
      worldSeed: this.worldSeed,
      dayIndex: Number(params.gameDay ?? 1),
    });

    const hasSolvedFloorMechanism =
      anchorFloorRec.solvedMechanismIds.size > 0 || params.mechanismResonanceReady === true;
    const hasSideShaftAnomaly =
      params.sideShaftAnomalyDetected === true ||
      Array.from(this._sideShafts.values()).some(
        (s) =>
          s.unlockedBidirectional &&
          Math.abs(s.connectFloor - secretSpec.anchorFloor) <= 10
      );
    const hasSerendipityResonance =
      params.serendipityCueObserved === true ||
      twistEvaluation.twistKind !== 'none' ||
      publicOmenView.omenBand !== 'quiet_stars';

    let triggeredBy = null;
    if (secretSpec.triggerKind === 'mechanism_resonance' && hasSolvedFloorMechanism) {
      triggeredBy = 'mechanism_resonance';
    } else if (secretSpec.triggerKind === 'side_shaft_anomaly' && hasSideShaftAnomaly) {
      triggeredBy = 'side_shaft_anomaly';
    } else if (secretSpec.triggerKind === 'qualitative_serendipity' && hasSerendipityResonance) {
      triggeredBy = 'qualitative_serendipity';
    } else if (hasSolvedFloorMechanism && (hasSideShaftAnomaly || hasSerendipityResonance)) {
      triggeredBy = secretSpec.triggerKind;
    }

    if (!triggeredBy) {
      return Object.freeze({
        ok: false,
        code: 'SECRET_FLOOR_CONDITIONS_UNMET',
        secretFloorId: secretSpec.secretFloorId,
        requiredTriggerKind: secretSpec.triggerKind,
        qualitativeOmen: Object.freeze({
          omenBand: publicOmenView.omenBand,
          labelZh: publicOmenView.labelZh,
          readingZh: publicOmenView.readingZh,
        }),
        message: '岩壁后的回声尚沉寂，需解开本层机关或待竖井风向异动再行探查。',
      });
    }

    this._revealedSecretFloorIds.add(secretSpec.secretFloorId);
    const state = this._ensureExpeditionState(passportId);
    state.inDeepwell = true;
    state.currentFloor = secretSpec.anchorFloor;
    state.activeSecretFloorId = secretSpec.secretFloorId;

    const updatedFortune = recordOutcomeEcho(fortune, 'rare_find');
    this._fortuneByPassport.set(passportId, updatedFortune);

    const patch = this.regionDeltaStore.appendOperations(secretSpec.regionKey, [
      {
        kind: 'encounter.revealed',
        entityId: secretSpec.secretFloorId,
        gameSeconds: this._nextGameSeconds(16),
        payload: {
          eventType: 'deepwell.secret_floor.revealed',
          deepwellId: this.deepwellId,
          secretFloorId: secretSpec.secretFloorId,
          anchorFloor: secretSpec.anchorFloor,
          triggeredBy,
          portalStructureAssetIds: [...secretSpec.portalStructureAssetIds],
          enclaveBuildingAssetIds: [...secretSpec.enclaveBuildingAssetIds],
          secretBossAssetId: secretSpec.secretBossAssetId,
        },
      },
    ]);

    this._appendPersonalJournalEntry(passportId, {
      entryId: `deepwell_secret_reveal_${secretSpec.secretFloorId}`,
      category: 'landmark',
      titleZh: `踏入${secretSpec.nameZh}`,
      noteZh: `在深井第${secretSpec.anchorFloor}层循异响叩开暗门，偶遇隐秘夹层${secretSpec.nameZh}。`,
      originLabelZh: `深井第${secretSpec.anchorFloor}层`,
      firstWitnessedAt: this._clockUtcFn(),
    });

    return Object.freeze({
      ok: true,
      deepwellId: this.deepwellId,
      secretFloorId: secretSpec.secretFloorId,
      nameZh: secretSpec.nameZh,
      anchorFloor: secretSpec.anchorFloor,
      triggeredBy,
      portalStructureAssetIds: secretSpec.portalStructureAssetIds,
      enclaveBuildingAssetIds: secretSpec.enclaveBuildingAssetIds,
      secretBossAssetId: secretSpec.secretBossAssetId,
      breakableRelicAssetId: secretSpec.breakableRelicAssetId,
      qualitativeOmen: Object.freeze({
        omenBand: publicOmenView.omenBand,
        labelZh: publicOmenView.labelZh,
        readingZh: publicOmenView.readingZh,
      }),
      deltaPatch: patch,
    });
  }

  /**
   * Settles defeating a rare hidden C9 Secret-Floor mutated boss (`c9_dws_mon_*`):
   * - Filters all candidate boss rewards strictly through `this.worldLootAvailability`
   *   (`isRewardAvailableInWorld` / `filterRewardsForWorld`) so rewards excluded from this
   *   world's partial rarity subset can NEVER drop.
   * - Settles `world_unique` rare relics/weapons through `RewardGrantService.grantMultiplayerOpportunity`
   *   with strict single-copy minting (`mintedUniqueEntityCount <= 1`) across all co-op party members
   *   and replays, while recording experienced witness entries in every party member's Personal Travel
   *   Journal (`《行旅手札》`) verified by `assertNoChecklistLeak`.
   */
  settleSecretFloorBossDefeat(params = {}) {
    const secretFloorId = String(params.secretFloorId || '').trim();
    const secretSpec = this._secretFloors.get(secretFloorId);
    if (!secretSpec) {
      return Object.freeze({
        ok: false,
        code: 'UNKNOWN_SECRET_FLOOR',
        message: '未知的深井隐藏秘层编号。',
      });
    }

    if (!this._revealedSecretFloorIds.has(secretFloorId)) {
      return Object.freeze({
        ok: false,
        code: 'SECRET_FLOOR_NOT_REVEALED',
        secretFloorId,
        message: '该隐藏秘层尚未开启，无法结算秘层首领战利品。',
      });
    }

    const rawParticipants =
      Array.isArray(params.participantPassportIds) && params.participantPassportIds.length > 0
        ? params.participantPassportIds
        : params.winnerPassportId
          ? [params.winnerPassportId]
          : params.passportId
            ? [params.passportId]
            : [];

    const participantPassportIds = Array.from(new Set(rawParticipants));
    if (participantPassportIds.length === 0) {
      return Object.freeze({
        ok: false,
        code: 'MISSING_PARTICIPANT_PASSPORTS',
        message: '秘层首领结算至少需要一名有效角色通行证。',
      });
    }
    for (const pid of participantPassportIds) {
      assertValidIdentityId(pid, 'passport', 'participantPassportId');
    }

    const designatedWinnerPassportId =
      params.designatedWinnerPassportId &&
      participantPassportIds.includes(params.designatedWinnerPassportId)
        ? params.designatedWinnerPassportId
        : participantPassportIds[0];

    this._defeatedSecretFloorIds.add(secretFloorId);

    const opportunityId = createEncounterId({
      deterministicSeed: `deepwell_secret_boss:${this.worldId}:${this.deepwellId}:${secretFloorId}`,
    });

    // 1. Strict WorldLootAvailability subset gate!
    const primaryRewardId = secretSpec.primaryUniqueRewardId;
    const isPrimaryInWorldPool = isRewardAvailableInWorld(
      this.worldLootAvailability,
      primaryRewardId
    );
    const availableFallbacks = filterRewardsForWorld(
      this.worldLootAvailability,
      secretSpec.fallbackRewardIds
    );

    let uniqueGrantOutcome = null;
    let fallbackGrantOutcome = null;
    let grantedRewardId = null;
    let mintedUniqueEntityCount = 0;

    if (isPrimaryInWorldPool) {
      uniqueGrantOutcome = this.rewardGrantService.grantMultiplayerOpportunity({
        worldId: this.worldId,
        worldName: this.worldName,
        worldSeed: this.worldSeed,
        opportunityId,
        stageId: 'secret_boss_clear',
        rewardSlotId: primaryRewardId,
        rewardDefinitionId: primaryRewardId,
        grantScope: 'world_unique',
        participantPassportIds,
        designatedWinnerPassportId,
        passportsById: params.passportsById,
        displayNamesById: params.displayNamesById,
        witnessCommemorativeRewardId: isRewardAvailableInWorld(
          this.worldLootAvailability,
          'rew_ttl_t4_deepwell_pathfinder'
        )
          ? 'rew_ttl_t4_deepwell_pathfinder'
          : null,
        sourceQuestName: `${secretSpec.nameZh}讨伐`,
        sourceLocationName: `深井${secretSpec.nameZh}`,
      });

      if (uniqueGrantOutcome.ok) {
        grantedRewardId = primaryRewardId;
        mintedUniqueEntityCount = Number(uniqueGrantOutcome.mintedUniqueEntityCount) || 0;
      }
    }

    // If primary unique reward is NOT in this world's WorldLootAvailability subset,
    // settle only an available non-unique fallback reward (if present in this world's pool).
    if (!isPrimaryInWorldPool && availableFallbacks.length > 0) {
      const fallbackId = availableFallbacks[0];
      const fallbackDef = this.rewardCatalog.get(fallbackId);
      const isFallbackWorldUnique = fallbackDef?.uniqueScope === 'world';

      fallbackGrantOutcome = this.rewardGrantService.grantMultiplayerOpportunity({
        worldId: this.worldId,
        worldName: this.worldName,
        worldSeed: this.worldSeed,
        opportunityId,
        stageId: 'secret_boss_fallback',
        rewardSlotId: fallbackId,
        rewardDefinitionId: fallbackId,
        grantScope: isFallbackWorldUnique ? 'world_unique' : 'per_player',
        participantPassportIds,
        designatedWinnerPassportId,
        passportsById: params.passportsById,
        displayNamesById: params.displayNamesById,
        sourceQuestName: `${secretSpec.nameZh}讨伐`,
        sourceLocationName: `深井${secretSpec.nameZh}`,
      });

      if (fallbackGrantOutcome.ok) {
        grantedRewardId = fallbackId;
        mintedUniqueEntityCount = isFallbackWorldUnique
          ? Number(fallbackGrantOutcome.mintedUniqueEntityCount) || 0
          : 0;
      }
    }

    // Record RegionDelta operations (boss.defeated + unique.reward.claimed when minted)
    const ops = [
      {
        kind: 'boss.defeated',
        entityId: secretSpec.secretBossAssetId,
        gameSeconds: this._nextGameSeconds(30),
        payload: {
          eventType: 'deepwell.secret_boss.defeated',
          deepwellId: this.deepwellId,
          secretFloorId: secretSpec.secretFloorId,
          anchorFloor: secretSpec.anchorFloor,
          secretBossAssetId: secretSpec.secretBossAssetId,
          breakableRelicAssetId: secretSpec.breakableRelicAssetId,
          participantCount: participantPassportIds.length,
          primaryUniqueAvailableInWorld: isPrimaryInWorldPool,
          grantedRewardId,
          mintedUniqueEntityCount,
        },
      },
    ];

    if (mintedUniqueEntityCount === 1 && grantedRewardId) {
      ops.push({
        kind: 'unique.reward.claimed',
        entityId: grantedRewardId,
        gameSeconds: this._nextGameSeconds(2),
        payload: {
          eventType: 'deepwell.world_unique.claimed',
          deepwellId: this.deepwellId,
          secretFloorId: secretSpec.secretFloorId,
          rewardDefinitionId: grantedRewardId,
          witnessCount: participantPassportIds.length,
        },
      });
    }

    const patch = this.regionDeltaStore.appendOperations(secretSpec.regionKey, ops);

    // Record Personal Travel Journal (`《行旅手札》`) experienced witness entries for all co-op participants
    const grantedDef = grantedRewardId ? this.rewardCatalog.get(grantedRewardId) : null;
    for (const pid of participantPassportIds) {
      const isWinner = pid === designatedWinnerPassportId && mintedUniqueEntityCount === 1;
      const noteText =
        grantedDef && isPrimaryInWorldPool
          ? isWinner
            ? `与同伴深入${secretSpec.nameZh}击败${secretSpec.secretBossNameZh}，获得孤品${grantedDef.nameZh}。`
            : `与同伴深入${secretSpec.nameZh}击败${secretSpec.secretBossNameZh}，亲历孤品${grantedDef.nameZh}现世。`
          : `与同伴深入${secretSpec.nameZh}击败${secretSpec.secretBossNameZh}，采获秘层折损甲材样本。`;

      this._appendPersonalJournalEntry(pid, {
        entryId: `deepwell_secret_boss_${secretSpec.secretFloorId}`,
        category: 'relic',
        titleZh: `${secretSpec.secretBossNameZh}讨伐记`,
        noteZh: noteText,
        originLabelZh: `深井${secretSpec.nameZh}`,
        firstWitnessedAt: this._clockUtcFn(),
      });
    }

    return Object.freeze({
      ok: true,
      deepwellId: this.deepwellId,
      secretFloorId: secretSpec.secretFloorId,
      secretBossAssetId: secretSpec.secretBossAssetId,
      breakableRelicAssetId: secretSpec.breakableRelicAssetId,
      primaryUniqueRewardId: primaryRewardId,
      primaryUniqueAvailableInWorld: isPrimaryInWorldPool,
      grantedRewardId,
      winnerPassportId: mintedUniqueEntityCount === 1 ? designatedWinnerPassportId : null,
      mintedUniqueEntityCount,
      participantPassportIds: Object.freeze(participantPassportIds),
      uniqueGrantOutcome,
      fallbackGrantOutcome,
      deltaPatch: patch,
    });
  }

  /* ==========================================================================
   * Personal Travel Journal (`《行旅手札》`) & Incremental RegionDelta Sync
   * ======================================================================== */

  _appendPersonalJournalEntry(passportId, rawEntry) {
    let list = this._journalEntriesByPassport.get(passportId);
    if (!list) {
      list = [];
      this._journalEntriesByPassport.set(passportId, list);
    }
    list.push({
      ...rawEntry,
      experienced: true,
      worldId: this.worldId,
      worldLabelZh: this.worldName,
      witnessPassportId: passportId,
    });
  }

  /**
   * Projects a character's Deepwell Personal Travel Journal (`《行旅手札》`) view using
   * `buildPersonalTravelJournalView` and verifies zero checklist / completion-rate leaks
   * via `assertNoChecklistLeak`.
   */
  getPersonalTravelJournalForPassport(passportId, options = {}) {
    assertValidIdentityId(passportId, 'passport', 'passportId');
    const rawList = this._journalEntriesByPassport.get(passportId) || [];
    const view = buildPersonalTravelJournalView(rawList, {
      ...options,
      passportId,
      worldId: options.worldId ?? null,
      worldNameById: { [this.worldId]: this.worldName, ...(options.worldNameById || {}) },
    });
    const leakAudit = assertNoChecklistLeak(view);
    if (!leakAudit.ok) {
      throw new Error(
        `Deepwell Personal Travel Journal checklist leak detected: ${leakAudit.violations.join('; ')}`
      );
    }
    return Object.freeze({
      mode: PERSONAL_JOURNAL_MODE,
      ...view,
    });
  }

  /**
   * Subscribes a peer to active Deepwell floor / collar regions for incremental delta sync.
   */
  subscribePeerToDeepwellFloor(params = {}) {
    const peerId = assertValidIdentityId(params.peerId, 'peer', 'peerId');
    const passportId = params.passportId
      ? assertValidIdentityId(params.passportId, 'passport', 'passportId')
      : undefined;

    const specs = [{ regionKey: this._buildSurfaceCollarRegionKey(), priority: 'party_watch' }];

    if (params.floorNumber !== undefined && params.floorNumber !== null) {
      const floor = Math.floor(Number(params.floorNumber));
      const floorRec = this._floors.get(floor);
      if (floorRec) {
        specs.unshift({ regionKey: floorRec.regionKey, priority: 'active' });
        for (const secId of floorRec.anchoredSecretFloorIds) {
          const sec = this._secretFloors.get(secId);
          if (sec) {
            specs.push({ regionKey: sec.regionKey, priority: 'adjacent' });
          }
        }
      }
    }

    if (params.secretFloorId) {
      const sec = this._secretFloors.get(String(params.secretFloorId).trim());
      if (sec) {
        specs.unshift({ regionKey: sec.regionKey, priority: 'active' });
      }
    }

    return this.regionDeltaStore.setPeerSubscriptions(peerId, specs, { passportId });
  }

  /**
   * Emits an incremental `DeltaSyncFrame` (`omitsFullDomainBundle: true`) for `peerId`.
   */
  buildPeerDeltaSyncFrame(peerId, options = {}) {
    return this.regionDeltaStore.buildDeltaSyncFrameForPeer(peerId, options);
  }
}

export function createHundredFloorDeepwellService(options = {}) {
  return new HundredFloorDeepwellService(options);
}

export default HundredFloorDeepwellService;

// Re-export convenience ID builders used by callers/tests when creating deepwell sessions
export { createWorldId, createPassportId, createPeerId };
