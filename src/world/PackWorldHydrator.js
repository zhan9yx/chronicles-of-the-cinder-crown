import { builtFacilities } from './hearth/BuiltFacilities.js';
import { SceneAssets } from '../core/asset_runtime/stream/SceneAssets.js';
import { threeVisualGeometry, cloneVisualNode } from '../core/geometry/ThreeVisualGeometry.js';
import { indexPackEntries } from '../core/asset_runtime/AssetRoutes.js';
import { PackAssetRuntime } from '../core/asset_runtime/PackAssetRuntime.js';
import { adaptFoundation, ribbonPath } from './terrain/index.js';
import { captureShellRooms } from './interior/InteriorShellSpec.js';
import { buildBuildingVisual, builtInteriorMeta, hasArchitecture } from './architecture/BuildingVisual.js';
import { createZoneBlending } from '../app/WorldBlendingRuntimeAdapter.js';
import { SpatialDomainId } from '../physics/SurfaceTypes.js';
import { createSpatialEvidence, parsePlacementTransform } from '../app/SpatialEvidence.js';
/**
 * src/world/PackWorldHydrator.js
 * Wave 8 Track B Round B7 (W8-B7-01B + W8-B7-02A):
 * True 3D OBB/AABB Zero-Overlap Asset Pack World Hydrator & L0 Fixed Hub Masterplan Materializer
 *
 * Bridges Track C's lazy-loaded procedural micro-voxel asset packs (src/content/packs/**)
 * into live Three.js world scenes across:
 *   - All 5 L0 Fixed Core Hubs ("四城一港": hub_grand_freeport + 4 Royal Capitals) exclusively
 *     via handcrafted masterplan site plans (curbed cultural stone avenues, multi-ring inlaid
 *     compass central plazas, exact Track C C9/C10/C11 buildings & centerpieces, warm statue
 *     accent lighting, 1.9m x 1.9m x 0.28m curbed stone tree planters, street furniture,
 *     townsfolk NPCs, and shared-hub online visitor silhouettes) with zero golden-angle ring
 *     scattering.
 *   - L1/L2 outer settlements & neutral enclaves with true 3D localBounds -> rotated 2D OBB
 *     SAT collision (>= 3.0m building-to-building eave clearance, 0 road corridor overlap,
 *     0 tree-trunk-in-wall, non-repeating adjacent assetIds).
 *
 * Architectural Guarantees:
 *   1. ZERO static circular imports (never imports world director modules; uses HubSitePlanCollisionGeometry).
 *   2. ZERO hardcoded fake building radii: every placed asset footprint comes from
 *      extractRealEntryLocalBounds(entry, builtObject3D) and createRotatedObb2D(...).
 *   3. Strict ResourceScope lifecycle: 100% of geometries, materials, lights, and scene groups
 *      release cleanly on unloadZone() and dispose().
 *   4. ZERO Unicode emojis and ZERO middle-dot characters anywhere.
 */

import * as THREE from 'three';
import { createPackRegistry } from '../content/packs/PackRegistry.js';
import { isRetiredAssetId, resolveCanonicalAssetRef } from '../content/packs/AssetIdAliases.js';
import { createRuntimePackLoader } from '../core/asset_runtime/RuntimePackLoader.js';
import { readDescriptor } from '../core/asset_runtime/PackSources.js';
import {
  GRAND_HUB_ANCHORS,
  resolveHubAnchorByLegacyId,
  resolveCanonicalHubId,
} from '../core/GrandHubTopologySpec.js';
import { replacementSystem } from '../core/asset_runtime/WorldAssetPolicy.js';
import { ResourceScope } from '../core/ResourceScope.js';
import {
  extractRealEntryLocalBounds,
  createRotatedObb2D,
  createObbFromAabb2D,
  obbEdgeDistance2D,
  doesObbOverlapObb2D,
  doesObbOverlapSegmentCorridor2D,
  segmentToObbDistance2D,
  doesCircleOverlapObb2D,
  circleToObbSignedDistance2D,
} from './HubSitePlanCollisionGeometry.js';

export const DEFAULT_HYDRATION_RADIUS_M = 60.0;
export const DEFAULT_UNLOAD_RADIUS_M = 92.0;
export const L0_MASTERPLAN_UNLOAD_RADIUS_M = 360.0;
export const IMMEDIATE_PLAZA_FRAMING_RADIUS_M = 20.0;
export const MIN_BUILDING_OBB_CLEARANCE_M = 3.0;
const MAX_SPATIAL_TEMPLATE_CACHE = 256;
const MAX_FAILED_TEMPLATE_CACHE = 512;
const DECLARATION_FAILURE_CODES = new Set([
  'missing_entrances',
  'missing_contact',
  'missing_targets',
  'missing_floor_schedule',
  'missing_rooms',
  'story_count',
  'floor_height',
  'missing_grid',
]);
const HYDRATOR_ACCESSOR = Symbol('hydrator_accessor');

function readHydratorOwnData(obj, key) {
  if (!obj || typeof obj !== 'object') return undefined;
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return undefined;
  if (!Object.prototype.hasOwnProperty.call(desc, 'value')) return HYDRATOR_ACCESSOR;
  return desc.enumerable ? desc.value : undefined;
}

import * as FixedHubSitePlansStaticMod from './FixedHubSitePlans.js';

let _fixedHubSitePlansModule = FixedHubSitePlansStaticMod;

async function ensureFixedHubSitePlansModule() {
  return _fixedHubSitePlansModule;
}

const CORE_WORLD_HYDRATION_PACKS = Object.freeze([
  'pack_c6_homeland_spawns_villages',
  'pack_c7_homeland_micro_villages_b',
  'pack_c6_guild_and_frontier_halls',
  'pack_c7_territory_town_building_kits',
  'pack_c1_buildings_civic_landmarks',
  'pack_c1_buildings_rural_massing',
  'pack_c1_flora_instanced_botany',
  'pack_c7_seasonal_crops_orchards_fish',
  'pack_c1_furnishings_interior_fixtures',
  'pack_c6_isekai_slow_life_homestead',
  'pack_c6_wow_mounts_caravans_companions',
  'pack_c2_races_classes_builds',
  'pack_c8_living_town_streets_and_squares',
  'pack_c10_temperate_and_birch_forests',
  'pack_c10_alpine_snow_and_highland_flora',
  'pack_c10_urban_streets_lanterns_and_clutter',
]);

const COMPACT_PLAZA_ARCHITECTURES = Object.freeze([
  Object.freeze({ packId: 'pack_c8_living_town_streets_and_squares', assetId: 'c8_str_nightwatch_booth' }),
  Object.freeze({ packId: 'pack_c8_living_town_streets_and_squares', assetId: 'c8_str_gate_bulletin_kiosk' }),
  Object.freeze({ packId: 'pack_c8_living_town_streets_and_squares', assetId: 'c8_str_eave_dovecote_stand' }),
  Object.freeze({ packId: 'pack_c8_living_town_streets_and_squares', assetId: 'c8_str_guild_crest_pillar' }),
]);

const L0_MASTERPLAN_HYDRATION_PACKS = Object.freeze([
  ...CORE_WORLD_HYDRATION_PACKS,
  'pack_c8_interior_shops_and_guild_rooms',
  'pack_c9_grand_freeport_landmarks',
  'pack_c9_grand_capital_core_plazas',
  'pack_c9_hub_social_exhibits_and_life',
  'pack_c9_signature_relics_and_garments',
  'pack_c10_roads_bridges_and_waystations',
  'pack_c11_carriages_ships_and_airships',
]);

const L0_CULTURAL_PAVING_PALETTES = Object.freeze({
  hub_grand_freeport: Object.freeze({
    primaryHex: 0xd8ccb4,
    secondaryHex: 0xc4b393,
    curbHex: 0xe6decb,
    accentHex: 0xc59b48,
    compassRayHex: 0x3b6e8c,
    soilHex: 0x3d2b1f,
  }),
  capital_morningstar_dawncrest: Object.freeze({
    primaryHex: 0xe3d6bf,
    secondaryHex: 0xcbb899,
    curbHex: 0xefe5d2,
    accentHex: 0xd4a24c,
    compassRayHex: 0x8d4037,
    soilHex: 0x3e2c20,
  }),
  capital_emeraldbough_whitebirch: Object.freeze({
    primaryHex: 0xd7dfd3,
    secondaryHex: 0xb7c9b4,
    curbHex: 0xe6ede3,
    accentHex: 0x5c9474,
    compassRayHex: 0x9bb8a8,
    soilHex: 0x36291e,
  }),
  capital_copperanvil_ironvein: Object.freeze({
    primaryHex: 0x94897d,
    secondaryHex: 0x7b7167,
    curbHex: 0xb0a190,
    accentHex: 0xc97e3d,
    compassRayHex: 0xdfa85c,
    soilHex: 0x3a2a1f,
  }),
  capital_ironthorn_frostgate: Object.freeze({
    primaryHex: 0x899199,
    secondaryHex: 0x707882,
    curbHex: 0xa3acb4,
    accentHex: 0xc47e3b,
    compassRayHex: 0xb7c4d0,
    soilHex: 0x382a20,
  }),
});

const CULTURAL_HYDRATION_PROFILES = Object.freeze({
  elven_sylvan: Object.freeze({
    profileId: 'elven_sylvan',
    polityKey: 'emerald_bough',
    lanternGlowHex: 0x9ef0d0,
    woodHex: 0x6f553b,
    stoneHex: 0xd4d8cc,
    canopyClothHexA: 0x3b7a57,
    canopyClothHexB: 0xd9d2b6,
    flowerPalette: Object.freeze([0x9bf6ff, 0xe9d5ff, 0xfef08a, 0x86efac]),
    grassPalette: Object.freeze([0x3d7a47, 0x4d8f53, 0x5ea35e]),
    buildings: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_elf_bough_cottage' },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_elf_root_teapost' },
      { packId: 'pack_c1_buildings_rural_massing', assetId: 'c1_rural_emeraldbough_apiary_curved_lodge' },
      { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c1_civic_emeraldbough_conservatory_herbarium' },
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_catfolk_canopy_walkway_house' },
      { packId: 'pack_c6_guild_and_frontier_halls', assetId: 'c6_guild_herb_kiln_drying_house' },
    ]),
    stallsAndMarkers: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_elf_vine_herb_stall', category: 'stall' },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_elf_moss_waystone', category: 'monument' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_twinarm_iron_lamppost', category: 'lamppost' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_claypot_geranium_box', category: 'flower_box' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_stoneslab_alley_bench', category: 'bench' },
      { packId: 'pack_c1_furnishings_interior_fixtures', assetId: 'c1_furn_carved_guild_standing_signboard', category: 'signboard' },
      { packId: 'pack_c6_isekai_slow_life_homestead', assetId: 'c6_home_wisteria_grape_trellis', category: 'prop' },
      { packId: 'pack_c6_isekai_slow_life_homestead', assetId: 'c6_home_patio_tea_table', category: 'prop' },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_antlered_stag_mount', category: 'mount' },
    ]),
    treesAndFlora: Object.freeze([
      { packId: 'pack_c10_temperate_and_birch_forests', assetId: 'c10_bir_buttress_giant_whitebirch', scale: 1.05 },
      { packId: 'pack_c10_temperate_and_birch_forests', assetId: 'c10_bir_twin_trunk_silverbirch', scale: 1.08 },
      { packId: 'pack_c10_temperate_and_birch_forests', assetId: 'c10_bir_waterside_weeping_willow', scale: 1.05 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_spring_blossom_cherry_tree', scale: 1.22 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c5_flr_golden_ginkgo_fan_canopy', scale: 1.24 },
      { packId: 'pack_c7_seasonal_crops_orchards_fish', assetId: 'c7_life_glen_nectar_tree', scale: 1.25 },
      { packId: 'pack_c7_seasonal_crops_orchards_fish', assetId: 'c7_life_tender_green_tea_bush', scale: 1.15 },
    ]),
    npcs: Object.freeze([
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_wood_elf', roleZh: '林间巡林客' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_astral_high_elf', roleZh: '翠环草药师' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_diplomat_half_elf', roleZh: '茶亭行商' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_wood_elf', roleZh: '古树守卫' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_dawn_aasimar', roleZh: '星灯旅人' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_diplomat_half_elf', roleZh: '林歌乐师' },
    ]),
  }),

  dwarven_forge: Object.freeze({
    profileId: 'dwarven_forge',
    polityKey: 'copperanvil',
    lanternGlowHex: 0xffa94d,
    woodHex: 0x543b26,
    stoneHex: 0x747982,
    canopyClothHexA: 0x8c5832,
    canopyClothHexB: 0xc2b299,
    flowerPalette: Object.freeze([0xfbbf24, 0xf87171, 0xe2e8f0, 0xd97706]),
    grassPalette: Object.freeze([0x4d6b3c, 0x5c7844, 0x6b7f4e]),
    buildings: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_dwarf_greystone_house' },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_dwarf_copperfurnace_smithy' },
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_gnome_cogwheel_horology' },
      { packId: 'pack_c1_buildings_rural_massing', assetId: 'c1_rural_copperanvil_kiln_t_stonehouse' },
      { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c1_civic_copperanvil_blast_mint_armory' },
      { packId: 'pack_c6_guild_and_frontier_halls', assetId: 'c6_guild_blacksmith_forge_yard' },
    ]),
    stallsAndMarkers: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_dwarf_ore_market_stall', category: 'stall' },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_dwarf_anvil_marker', category: 'monument' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_twinarm_iron_lamppost', category: 'lamppost' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_stone_step_planter_pair', category: 'flower_box' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_stoneslab_alley_bench', category: 'bench' },
      { packId: 'pack_c1_furnishings_interior_fixtures', assetId: 'c1_furn_carved_guild_standing_signboard', category: 'signboard' },
      { packId: 'pack_c6_isekai_slow_life_homestead', assetId: 'c6_home_brewing_oak_cask', category: 'prop' },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_ironclad_supply_cart', category: 'wagon' },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_ironhorn_battle_ram', category: 'mount' },
    ]),
    treesAndFlora: Object.freeze([
      { packId: 'pack_c10_alpine_snow_and_highland_flora', assetId: 'c10_alp_cliff_welcome_pine', scale: 1.08 },
      { packId: 'pack_c10_alpine_snow_and_highland_flora', assetId: 'c10_alp_rime_silver_spruce', scale: 1.08 },
      { packId: 'pack_c10_alpine_snow_and_highland_flora', assetId: 'c10_alp_heavy_snow_tower_fir', scale: 1.05 },
      { packId: 'pack_c10_alpine_snow_and_highland_flora', assetId: 'c10_alp_hoarfrost_jade_white_pine', scale: 1.06 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_frostspine_edelweiss_tuft', scale: 1.15 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c5_flr_alpine_edelweiss_moss_outcrop', scale: 1.18 },
    ]),
    npcs: Object.freeze([
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_copperanvil_shield_dwarf', roleZh: '铜砧铁卫' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_deepforge_gold_dwarf', roleZh: '深炉矿商' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_clockwork_rock_gnome', roleZh: '发条匠师' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_copperanvil_shield_dwarf', roleZh: '铸铁炉工' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_deepforge_gold_dwarf', roleZh: '火酒掌柜' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_clockwork_rock_gnome', roleZh: '矿脉勘测员' },
    ]),
  }),

  coastal_clifferry: Object.freeze({
    profileId: 'coastal_clifferry',
    polityKey: 'greyharbor',
    lanternGlowHex: 0xffc966,
    woodHex: 0x6e4e34,
    stoneHex: 0xc2b59d,
    canopyClothHexA: 0x2b6cb0,
    canopyClothHexB: 0xf3ead8,
    flowerPalette: Object.freeze([0xfef08a, 0x93c5fd, 0xfca5a5, 0xfde68a]),
    grassPalette: Object.freeze([0x4c7c48, 0x5c8d52, 0x6f9959]),
    buildings: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_harbor_shipwood_cot' },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_harbor_hawser_waystation' },
      { packId: 'pack_c1_buildings_rural_massing', assetId: 'c1_rural_greyharbor_saltpan_fisher_cot' },
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_catfolk_rattan_fish_terrace' },
      { packId: 'pack_c6_guild_and_frontier_halls', assetId: 'c6_guild_river_wharf_depot' },
      { packId: 'pack_c7_territory_town_building_kits', assetId: 'c7_town_tavern_t2' },
    ]),
    stallsAndMarkers: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_harbor_canvas_seafood_stall', category: 'stall' },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_harbor_bronze_anchor_stele', category: 'monument' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_twinarm_iron_lamppost', category: 'lamppost' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_claypot_geranium_box', category: 'flower_box' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_stoneslab_alley_bench', category: 'bench' },
      { packId: 'pack_c1_furnishings_interior_fixtures', assetId: 'c1_furn_carved_guild_standing_signboard', category: 'signboard' },
      { packId: 'pack_c6_isekai_slow_life_homestead', assetId: 'c6_home_net_drying_rack', category: 'prop' },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_merchant_four_wheel_wagon', category: 'wagon' },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_dapple_saddle_horse', category: 'mount' },
    ]),
    treesAndFlora: Object.freeze([
      { packId: 'pack_c10_temperate_and_birch_forests', assetId: 'c10_bir_tiered_canopy_ancient_oak', scale: 1.04 },
      { packId: 'pack_c10_temperate_and_birch_forests', assetId: 'c10_bir_waterside_weeping_willow', scale: 1.05 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_spring_blossom_cherry_tree', scale: 1.20 },
      { packId: 'pack_c7_seasonal_crops_orchards_fish', assetId: 'c7_life_honey_peach_tree', scale: 1.24 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_dawn_briar_rose_bush', scale: 1.15 },
      { packId: 'pack_c7_seasonal_crops_orchards_fish', assetId: 'c7_life_sunflower_plot', scale: 1.15 },
    ]),
    npcs: Object.freeze([
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_astral_bladekin', roleZh: '崖渡司索匠' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_morningstar_human', roleZh: '海湾鱼商' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_astral_bladekin', roleZh: '悬渡巡岸卫' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_diplomat_half_elf', roleZh: '远洋领航员' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_rivervale_lightfoot_halfling', roleZh: '盐田摊主' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_steppe_nomad_human', roleZh: '码头搬运工' },
    ]),
  }),

  morningstar_pastoral: Object.freeze({
    profileId: 'morningstar_pastoral',
    polityKey: 'morningstar',
    lanternGlowHex: 0xffbf5e,
    woodHex: 0x63452c,
    stoneHex: 0xb2a898,
    canopyClothHexA: 0x8b3e36,
    canopyClothHexB: 0xe6dcc8,
    flowerPalette: Object.freeze([0xfde047, 0xf87171, 0xc084fc, 0xfef3c7]),
    grassPalette: Object.freeze([0x487a42, 0x588c4c, 0x6b9c56]),
    buildings: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_human_birch_farmhouse' },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_human_postroad_stable' },
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_halfling_turf_archdoor_cot' },
      { packId: 'pack_c1_buildings_rural_massing', assetId: 'c1_rural_crossroad_jettied_waystation_inn' },
      { packId: 'pack_c7_territory_town_building_kits', assetId: 'c7_town_civic_well_pavilion' },
      { packId: 'pack_c6_guild_and_frontier_halls', assetId: 'c6_guild_bounty_board_hall' },
    ]),
    stallsAndMarkers: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_human_wheat_market_pavilion', category: 'stall' },
      { packId: 'pack_c8_living_town_streets_and_squares', assetId: 'c8_str_fountain_plaza', category: 'monument' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_twinarm_iron_lamppost', category: 'lamppost' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_claypot_geranium_box', category: 'flower_box' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_stoneslab_alley_bench', category: 'bench' },
      { packId: 'pack_c1_furnishings_interior_fixtures', assetId: 'c1_furn_carved_guild_standing_signboard', category: 'signboard' },
      { packId: 'pack_c6_isekai_slow_life_homestead', assetId: 'c6_home_herb_wood_planter', category: 'prop' },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_merchant_four_wheel_wagon', category: 'wagon' },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_dapple_saddle_horse', category: 'mount' },
    ]),
    treesAndFlora: Object.freeze([
      { packId: 'pack_c10_temperate_and_birch_forests', assetId: 'c10_bir_tiered_canopy_ancient_oak', scale: 1.05 },
      { packId: 'pack_c10_temperate_and_birch_forests', assetId: 'c10_bir_golden_autumn_sugar_maple', scale: 1.06 },
      { packId: 'pack_c10_temperate_and_birch_forests', assetId: 'c10_bir_mossy_old_beech_tree', scale: 1.04 },
      { packId: 'pack_c7_seasonal_crops_orchards_fish', assetId: 'c7_life_crisp_red_apple_tree', scale: 1.24 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_dawn_briar_rose_bush', scale: 1.15 },
      { packId: 'pack_c7_seasonal_crops_orchards_fish', assetId: 'c7_life_sunflower_plot', scale: 1.15 },
    ]),
    npcs: Object.freeze([
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_morningstar_human', roleZh: '晨星巡街卫' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_rivervale_lightfoot_halfling', roleZh: '麦香果酱商' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_dawn_aasimar', roleZh: '圣堂司铎' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_morningstar_human', roleZh: '驿路车夫' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_diplomat_half_elf', roleZh: '行会书吏' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_rivervale_lightfoot_halfling', roleZh: '农庄园丁' },
    ]),
  }),

  ironthorn_frontier: Object.freeze({
    profileId: 'ironthorn_frontier',
    polityKey: 'ironthorn',
    lanternGlowHex: 0xff8c42,
    woodHex: 0x4a3525,
    stoneHex: 0x6d7582,
    canopyClothHexA: 0x6e3239,
    canopyClothHexB: 0xb8ad9e,
    flowerPalette: Object.freeze([0xe2e8f0, 0xfbbf24, 0xf87171, 0x93c5fd]),
    grassPalette: Object.freeze([0x476844, 0x54754d, 0x648256]),
    buildings: Object.freeze([
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_giantkin_cedar_longhall' },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_dragon_basalt_dwelling' },
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_tiefling_cinder_spice_tavern' },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_orc_hide_yurt_lodge' },
      { packId: 'pack_c1_buildings_rural_massing', assetId: 'c1_rural_ironthorn_larch_snowroof_cabin' },
      { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c1_civic_ironthorn_bastion_magistrate_ward' },
    ]),
    stallsAndMarkers: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_orc_pelt_bazaar_stall', category: 'stall' },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_dragon_scale_pillar', category: 'monument' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_twinarm_iron_lamppost', category: 'lamppost' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_stone_step_planter_pair', category: 'flower_box' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_stoneslab_alley_bench', category: 'bench' },
      { packId: 'pack_c1_furnishings_interior_fixtures', assetId: 'c1_furn_carved_guild_standing_signboard', category: 'signboard' },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_ironclad_supply_cart', category: 'wagon' },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_highland_pack_yak', category: 'mount' },
    ]),
    treesAndFlora: Object.freeze([
      { packId: 'pack_c10_alpine_snow_and_highland_flora', assetId: 'c10_alp_heavy_snow_tower_fir', scale: 1.06 },
      { packId: 'pack_c10_alpine_snow_and_highland_flora', assetId: 'c10_alp_rime_silver_spruce', scale: 1.08 },
      { packId: 'pack_c10_alpine_snow_and_highland_flora', assetId: 'c10_alp_snowcap_ironthorn_cypress', scale: 1.05 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_winter_snowladen_larch', scale: 1.22 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_frostspine_edelweiss_tuft', scale: 1.15 },
      { packId: 'pack_c7_seasonal_crops_orchards_fish', assetId: 'c7_life_hardy_winter_cabbage', scale: 1.16 },
    ]),
    npcs: Object.freeze([
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_ancient_dragonborn', roleZh: '霜关龙裔卫' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_cinder_tiefling', roleZh: '烬香药剂商' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_ironthorn_half_orc', roleZh: '边塞皮毛商' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_frostspine_goliath', roleZh: '山脊巡逻兵' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_steppe_nomad_human', roleZh: '高原驮队客' },
    ]),
  }),

  underlands_enclave: Object.freeze({
    profileId: 'underlands_enclave',
    polityKey: 'clockwork_underlands',
    lanternGlowHex: 0x7dd3fc,
    woodHex: 0x57483a,
    stoneHex: 0x8f826c,
    canopyClothHexA: 0x4c3d75,
    canopyClothHexB: 0xc4b59b,
    flowerPalette: Object.freeze([0x67e8f9, 0xc084fc, 0xfde047, 0x86efac]),
    grassPalette: Object.freeze([0x3e6b58, 0x4d7c64, 0x5f8d6e]),
    buildings: Object.freeze([
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_drow_fungal_stonehouse' },
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_duergar_blackstone_kiln' },
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_gnome_clockdrive_test_shed' },
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_drow_glowcap_waypavilion' },
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_duergar_quench_hammer_forge' },
    ]),
    stallsAndMarkers: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_demon_crystal_sundry_stall', category: 'stall' },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_dwarf_anvil_marker', category: 'monument' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_twinarm_iron_lamppost', category: 'lamppost' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_stone_step_planter_pair', category: 'flower_box' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_stoneslab_alley_bench', category: 'bench' },
      { packId: 'pack_c1_furnishings_interior_fixtures', assetId: 'c1_furn_carved_guild_standing_signboard', category: 'signboard' },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_ironclad_supply_cart', category: 'wagon' },
    ]),
    treesAndFlora: Object.freeze([
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_azure_spore_parasol_fungus', scale: 1.32 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_mithril_quartz_crystal_spire', scale: 1.24 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_amber_chanterelle_cluster', scale: 1.24 },
      { packId: 'pack_c10_alpine_snow_and_highland_flora', assetId: 'c10_alp_windbent_slant_larch', scale: 1.05 },
      { packId: 'pack_c7_seasonal_crops_orchards_fish', assetId: 'c7_life_crevice_glow_mushroom', scale: 1.28 },
    ]),
    npcs: Object.freeze([
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_underdark_drow', roleZh: '幽境织丝匠' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_clockwork_rock_gnome', roleZh: '遗迹机巧师' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_deepforge_gold_dwarf', roleZh: '灰岩矿冶师' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_sporelight_myconid_kin', roleZh: '荧光蕈行商' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_underdark_drow', roleZh: '裂谷哨卫' },
    ]),
  }),

  grand_freeport: Object.freeze({
    profileId: 'grand_freeport',
    polityKey: 'freeport',
    lanternGlowHex: 0xffcf6e,
    woodHex: 0x6b4c33,
    stoneHex: 0xc9bca4,
    canopyClothHexA: 0x1e6091,
    canopyClothHexB: 0xf5ebd6,
    flowerPalette: Object.freeze([0xfde047, 0x93c5fd, 0xf9a8d4, 0x86efac]),
    grassPalette: Object.freeze([0x4a7d4a, 0x5b8f55, 0x6da15f]),
    buildings: Object.freeze([
      { packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_octagonal_auction_hall' },
      { packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_grand_adventurers_guild' },
      { packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_seafront_grand_tavern' },
      { packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_silk_dye_tailor_house' },
      { packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_provenance_vault_hall' },
      { packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_harbor_beacon_lighthouse' },
    ]),
    stallsAndMarkers: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_harbor_canvas_seafood_stall', category: 'stall' },
      { packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_realms_compass_fountain', category: 'monument' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_twinarm_iron_lamppost', category: 'lamppost' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_claypot_geranium_box', category: 'flower_box' },
      { packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_stoneslab_alley_bench', category: 'bench' },
      { packId: 'pack_c1_furnishings_interior_fixtures', assetId: 'c1_furn_carved_guild_standing_signboard', category: 'signboard' },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_merchant_four_wheel_wagon', category: 'wagon' },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_twin_hump_pack_camel', category: 'mount' },
    ]),
    treesAndFlora: Object.freeze([
      { packId: 'pack_c10_temperate_and_birch_forests', assetId: 'c10_bir_tiered_canopy_ancient_oak', scale: 1.05 },
      { packId: 'pack_c10_temperate_and_birch_forests', assetId: 'c10_bir_golden_autumn_sugar_maple', scale: 1.05 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_spring_blossom_cherry_tree', scale: 1.24 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c5_flr_golden_ginkgo_fan_canopy', scale: 1.24 },
      { packId: 'pack_c7_seasonal_crops_orchards_fish', assetId: 'c7_life_honey_peach_tree', scale: 1.22 },
    ]),
    npcs: Object.freeze([
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_morningstar_human', roleZh: '自由港执政卫' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_diplomat_half_elf', roleZh: '拱廊拍卖官' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_copperanvil_shield_dwarf', roleZh: '御工锻造师' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_astral_high_elf', roleZh: '铭刻鉴宝师' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_rivervale_lightfoot_halfling', roleZh: '海港酒馆侍者' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_astral_bladekin', roleZh: '云泊领航官' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_steppe_nomad_human', roleZh: '远洋香料商' },
    ]),
  }),
});

function hashString32(str) {
  let h = 2166136261 >>> 0;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function hashCoords32(a, b, salt = 0) {
  let h = (Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663) ^ Math.imul(salt | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function parseColorHex(value, fallbackHex = 0xd8ccb4) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value >>> 0;
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    const cleaned = value.trim().replace(/^#/, '').replace(/^0x/i, '');
    if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
      return parseInt(cleaned, 16);
    }
  }
  return fallbackHex;
}

function shiftHexLuminanceSubtle(hex, deltaRatio = 0.015) {
  const r0 = (hex >> 16) & 0xff;
  const g0 = (hex >> 8) & 0xff;
  const b0 = hex & 0xff;
  const mul = Math.max(0.972, Math.min(1.028, 1.0 + deltaRatio));
  const r = Math.max(0, Math.min(255, Math.round(r0 * mul)));
  const g = Math.max(0, Math.min(255, Math.round(g0 * mul)));
  const b = Math.max(0, Math.min(255, Math.round(b0 * mul)));
  return (r << 16) | (g << 8) | b;
}

function distancePointToSegment2D(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq <= 1e-6) return Math.hypot(px - ax, pz - az);
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / lenSq));
  return Math.hypot(px - (ax + vx * t), pz - (az + vz * t));
}

function buildBufferGeometryFromRawArrays(raw) {
  return threeVisualGeometry(raw);
}

function pointInPolygon2D(px, pz, vertices) {
  if (!Array.isArray(vertices) || vertices.length < 3) return false;
  let inside = false;
  for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
    const xi = Number(vertices[i].x);
    const zi = Number(vertices[i].z);
    const xj = Number(vertices[j].x);
    const zj = Number(vertices[j].z);
    const intersect = (zi > pz) !== (zj > pz) && px < ((xj - xi) * (pz - zi)) / (zj - zi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Fallback deterministic L0 Masterplan builder used ONLY before FixedHubSitePlans.js finishes loading
 * or in standalone synchronous unit tests; when FixedHubSitePlans.js is loaded,
 * resolveWorldFixedHubSitePlan(canonicalHubId, origin) is used exclusively.
 */
function buildFallbackWorldL0SitePlan(canonicalHubId, origin) {
  const ox = Number(origin?.x ?? 0);
  const oy = Number(origin?.y ?? 5.5);
  const oz = Number(origin?.z ?? 0);
  const palette = L0_CULTURAL_PAVING_PALETTES[canonicalHubId] || L0_CULTURAL_PAVING_PALETTES.capital_morningstar_dawncrest;
  const profile = resolveCulturalHydrationProfile({ hubId: canonicalHubId, settlementId: canonicalHubId });
  const toWorld = (lx, lz, extra = {}) => ({
    ...extra,
    x: +(ox + lx).toFixed(2),
    y: oy,
    z: +(oz + lz).toFixed(2),
  });

  if (canonicalHubId === 'hub_grand_freeport') {
    const buildings = [
      toWorld(-74, 58, { id: 'fp_lighthouse', packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_harbor_beacon_lighthouse', districtId: 'freeport_lighthouse_sky_pier', yaw: 0 }),
      toWorld(-48, 58, { id: 'fp_airship_bridge', packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_airship_mooring_bridge', districtId: 'freeport_lighthouse_sky_pier', yaw: 0 }),
      toWorld(-28, -14, { id: 'fp_auction_hall', packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_octagonal_auction_hall', districtId: 'freeport_royal_auction_promenade', yaw: 0 }),
      toWorld(28, -14, { id: 'fp_market_arcade', packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_skylit_market_arcade', districtId: 'freeport_royal_auction_promenade', yaw: 0 }),
      toWorld(30, 14, { id: 'fp_realms_exchange', packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_four_realms_exchange', districtId: 'freeport_royal_auction_promenade', yaw: Math.PI }),
      toWorld(-66, -60, { id: 'fp_grand_guild', packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_grand_adventurers_guild', districtId: 'freeport_grand_adventurers_guild', yaw: 0 }),
      toWorld(-36, -60, { id: 'fp_bounty_atrium', packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_bounty_recruit_atrium', districtId: 'freeport_grand_adventurers_guild', yaw: 0 }),
      toWorld(36, -60, { id: 'fp_deepwell_collar', packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_deepwell_collar_plaza', districtId: 'freeport_deepwell_monument_plaza', yaw: 0 }),
      toWorld(68, -60, { id: 'fp_winch_tower', packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_counterweight_winch_tower', districtId: 'freeport_deepwell_monument_plaza', yaw: 0 }),
      toWorld(60, 56, { id: 'fp_estate_portal', packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_estate_portal_pavilion', districtId: 'freeport_estate_embarkation_quay', yaw: Math.PI }),
      toWorld(86, 56, { id: 'fp_blueprint_wharf', packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_blueprint_model_wharf', districtId: 'freeport_estate_embarkation_quay', yaw: -Math.PI / 2 }),
      toWorld(-82, -14, { id: 'fp_master_smithy', packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_waterwheel_master_smithy', districtId: 'freeport_artisan_masterwork_row', yaw: Math.PI / 2 }),
      toWorld(-82, 14, { id: 'fp_tailor_house', packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_silk_dye_tailor_house', districtId: 'freeport_artisan_masterwork_row', yaw: Math.PI / 2 }),
      toWorld(-18, 56, { id: 'fp_grand_tavern', packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_seafront_grand_tavern', districtId: 'freeport_hearth_tavern_amphitheater', yaw: Math.PI }),
      toWorld(18, 56, { id: 'fp_bard_theater', packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_tiered_bard_theater', districtId: 'freeport_hearth_tavern_amphitheater', yaw: Math.PI }),
      toWorld(82, -4, { id: 'fp_provenance_hall', packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_provenance_vault_hall', districtId: 'freeport_hall_of_provenance', yaw: -Math.PI / 2 }),
      toWorld(-28, 28, { id: 'fp_cypress_belvedere', packId: 'pack_c9_grand_freeport_landmarks', assetId: 'c9_fpt_cypress_sea_belvedere', districtId: 'freeport_harbor_garden_walk', yaw: 0 }),
    ];
    return {
      hubId: canonicalHubId,
      origin: { x: ox, y: oy, z: oz },
      pavingPalette: palette,
      plazaSpec: {
        center: { x: ox, y: oy, z: oz },
        radiusM: 15.0,
        spawnPoint: { x: ox, y: oy, z: oz + 10.5, yawRad: Math.PI, lookAt: { x: ox, y: oy + 4, z: oz } },
      },
      centerpiece: toWorld(0, 0, {
        id: 'fp_centerpiece_compass_fountain',
        packId: 'pack_c9_grand_freeport_landmarks',
        assetId: 'c9_fpt_realms_compass_fountain',
        districtId: 'freeport_harbor_garden_walk',
        yaw: 0,
      }),
      avenues: [
        { id: 'fp_ave_ns', from: { x: ox, z: oz - 84 }, to: { x: ox, z: oz + 84 }, widthM: 10.0 },
        { id: 'fp_ave_ew', from: { x: ox - 102, z: oz }, to: { x: ox + 102, z: oz }, widthM: 9.0 },
        { id: 'fp_ave_quay', from: { x: ox - 92, z: oz + 38 }, to: { x: ox + 92, z: oz + 38 }, widthM: 8.0 },
      ],
      buildings,
      accentLights: [
        toWorld(0, 5, { id: 'fp_light_c0', colorHex: 0xffcf78, intensity: 1.5, distanceM: 28 }),
        toWorld(-5, -4, { id: 'fp_light_c1', colorHex: 0xffb85c, intensity: 1.3, distanceM: 24 }),
        toWorld(5, -4, { id: 'fp_light_c2', colorHex: 0xffb85c, intensity: 1.3, distanceM: 24 }),
      ],
      streetTrees: Array.from({ length: 14 }, (_, idx) => {
        const ang = (idx / 14) * Math.PI * 2 + 0.22;
        const r = idx < 8 ? 16.5 : 42.0;
        const tSpec = profile.treesAndFlora[idx % profile.treesAndFlora.length];
        return toWorld(Math.cos(ang) * r, Math.sin(ang) * r, {
          id: `fp_tree_${idx}`,
          packId: tSpec.packId,
          assetId: tSpec.assetId,
          scale: tSpec.scale || 1.0,
          yaw: idx * 0.85,
          hasStonePlanter: true,
        });
      }),
      streetFurniture: [
        ...Array.from({ length: 8 }, (_, idx) => {
          const ang = (idx / 8) * Math.PI * 2 + 0.39;
          return toWorld(Math.cos(ang) * 13.8, Math.sin(ang) * 13.8, {
            id: `fp_lamp_${idx}`,
            kind: 'lamppost',
            packId: 'pack_c10_urban_streets_lanterns_and_clutter',
            assetId: 'c10_urb_twinarm_iron_lamppost',
            yaw: ang + Math.PI,
          });
        }),
        toWorld(-11, 8, { id: 'fp_stall_0', kind: 'market_stall', packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_harbor_canvas_seafood_stall', yaw: 0.4 }),
        toWorld(11, 8, { id: 'fp_stall_1', kind: 'market_stall', packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_slanted_veggie_stall', yaw: -0.4 }),
        toWorld(-10, -8, { id: 'fp_bench_0', kind: 'bench', packId: 'pack_c9_hub_social_exhibits_and_life', assetId: 'c9_exh_wrought_seaview_bench', yaw: 0 }),
        toWorld(10, -8, { id: 'fp_flower_0', kind: 'flower_box', packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_claypot_geranium_box', yaw: 0 }),
        toWorld(70, -10, { id: 'fp_exhibit_0', kind: 'social_exhibit', packId: 'pack_c9_hub_social_exhibits_and_life', assetId: 'c9_exh_provenance_weapon_vitrine', yaw: Math.PI / 2 }),
        toWorld(-28, 84, { id: 'fp_ship_0', kind: 'harbor_vessel', packId: 'pack_c11_carriages_ships_and_airships', assetId: 'c11_veh_greysail_brigantine_clipper', yaw: 0 }),
      ],
      npcs: profile.npcs.slice(0, 7).map((n, idx) => {
        const ang = (idx / 7) * Math.PI * 2 + 0.15;
        return toWorld(Math.cos(ang) * 10.5, Math.sin(ang) * 10.5, {
          id: `fp_npc_${idx}`,
          packId: n.packId,
          assetId: n.assetId,
          roleZh: n.roleZh,
          yaw: ang + Math.PI,
        });
      }),
      onlinePresencePreviewSlots: [
        toWorld(-4.5, 11.5, { id: 'fp_online_0', packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_astral_high_elf', garmentPackId: 'pack_c9_signature_relics_and_garments', garmentAssetId: 'c9_sig_cape_goldthread_star', roleZh: '来访旅人' }),
        toWorld(4.8, 11.2, { id: 'fp_online_1', packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_copperanvil_shield_dwarf', garmentPackId: 'pack_c9_signature_relics_and_garments', garmentAssetId: 'c9_sig_cloak_copperanvil_scales', roleZh: '远征同伴' }),
        toWorld(7.5, 14.2, { id: 'fp_online_2', packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_morningstar_human', garmentPackId: 'pack_c9_signature_relics_and_garments', garmentAssetId: 'c9_sig_cape_captain_scarlet_broadcloth', mountPackId: 'pack_c6_wow_mounts_caravans_companions', mountAssetId: 'c6_mnt_dapple_saddle_horse', roleZh: '巡游骑士' }),
      ],
    };
  }

  const capitalLandmarkSets = {
    capital_morningstar_dawncrest: {
      centerpiece: { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_dc_sundial_obelisk_fountain' },
      buildings: [
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_dc_sun_crown_chancery', lx: 34, lz: -36, yaw: Math.PI },
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_dc_knights_concord_keep', lx: -34, lz: -36, yaw: 0 },
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_dc_vaulted_grain_arcade', lx: 38, lz: 18, yaw: -Math.PI / 2 },
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_dc_belfry_tapestry_atelier', lx: -38, lz: 18, yaw: Math.PI / 2 },
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_dc_twin_arch_rivergate', lx: 24, lz: 52, yaw: Math.PI },
      ],
    },
    capital_emeraldbough_whitebirch: {
      centerpiece: { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_wb_spring_lyric_stage' },
      buildings: [
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_wb_rootwoven_council_spire', lx: 0, lz: -42, yaw: 0 },
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_wb_lattice_flora_conservatory', lx: -38, lz: -8, yaw: Math.PI / 2 },
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_wb_canopy_lantern_bridge', lx: 38, lz: -8, yaw: -Math.PI / 2 },
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_wb_silvermirror_moon_pavilion', lx: 26, lz: 44, yaw: Math.PI },
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_wb_living_bough_gatehouse', lx: -38, lz: -42, yaw: 0 },
      ],
    },
    capital_copperanvil_ironvein: {
      centerpiece: { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_iv_redanvil_prime_forge' },
      buildings: [
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_iv_veinsilver_assay_vault', lx: 0, lz: -44, yaw: 0 },
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_iv_brass_gear_clocktower', lx: -40, lz: -6, yaw: Math.PI / 2 },
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_iv_stone_vault_alehall', lx: 40, lz: -6, yaw: -Math.PI / 2 },
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_iv_waterwheel_furnace_arch', lx: 38, lz: -42, yaw: -Math.PI / 2 },
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_iv_granite_twin_causeway', lx: 24, lz: 48, yaw: Math.PI },
      ],
    },
    capital_ironthorn_frostgate: {
      centerpiece: { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_fg_beast_hunt_monument' },
      buildings: [
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_fg_three_tier_beacon_keep', lx: 0, lz: -44, yaw: 0 },
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_fg_heavy_timber_hunters_hall', lx: -38, lz: 14, yaw: Math.PI / 2 },
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_fg_heated_stone_stables', lx: 38, lz: 14, yaw: -Math.PI / 2 },
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_fg_thickwall_supply_armory', lx: 40, lz: -40, yaw: -Math.PI / 2 },
        { packId: 'pack_c9_grand_capital_core_plazas', assetId: 'c9_cap_fg_basalt_muster_platform', lx: -38, lz: -40, yaw: Math.PI / 2 },
      ],
    },
  };

  const cSet = capitalLandmarkSets[canonicalHubId] || capitalLandmarkSets.capital_morningstar_dawncrest;
  return {
    hubId: canonicalHubId,
    origin: { x: ox, y: oy, z: oz },
    pavingPalette: palette,
    plazaSpec: {
      center: { x: ox, y: oy, z: oz },
      radiusM: 14.0,
      spawnPoint: { x: ox, y: oy, z: oz + 9.5, yawRad: Math.PI, lookAt: { x: ox, y: oy + 4, z: oz } },
    },
    centerpiece: toWorld(0, 0, {
      id: `${canonicalHubId}_centerpiece`,
      packId: cSet.centerpiece.packId,
      assetId: cSet.centerpiece.assetId,
      yaw: 0,
    }),
    avenues: [
      { id: `${canonicalHubId}_ave_ns`, from: { x: ox, z: oz - 68 }, to: { x: ox, z: oz + 68 }, widthM: 9.0 },
      { id: `${canonicalHubId}_ave_ew`, from: { x: ox - 68, z: oz }, to: { x: ox + 68, z: oz }, widthM: 8.5 },
    ],
    buildings: cSet.buildings.map((b, idx) =>
      toWorld(b.lx, b.lz, {
        id: `${canonicalHubId}_bld_${idx}`,
        packId: b.packId,
        assetId: b.assetId,
        yaw: b.yaw,
      })
    ),
    accentLights: [
      toWorld(0, 4.8, { id: `${canonicalHubId}_light_0`, colorHex: 0xffba66, intensity: 1.55, distanceM: 26 }),
      toWorld(-4.6, -4.0, { id: `${canonicalHubId}_light_1`, colorHex: 0xffa94d, intensity: 1.35, distanceM: 24 }),
      toWorld(4.6, -4.0, { id: `${canonicalHubId}_light_2`, colorHex: 0xffa94d, intensity: 1.35, distanceM: 24 }),
    ],
    streetTrees: Array.from({ length: 12 }, (_, idx) => {
      const ang = (idx / 12) * Math.PI * 2 + 0.26;
      const r = idx < 6 ? 15.6 : 29.0;
      const tSpec = profile.treesAndFlora[idx % profile.treesAndFlora.length];
      return toWorld(Math.cos(ang) * r, Math.sin(ang) * r, {
        id: `${canonicalHubId}_tree_${idx}`,
        packId: tSpec.packId,
        assetId: tSpec.assetId,
        scale: tSpec.scale || 1.0,
        yaw: idx * 0.9,
        hasStonePlanter: true,
      });
    }),
    streetFurniture: [
      ...Array.from({ length: 6 }, (_, idx) => {
        const ang = (idx / 6) * Math.PI * 2 + 0.52;
        return toWorld(Math.cos(ang) * 12.8, Math.sin(ang) * 12.8, {
          id: `${canonicalHubId}_lamp_${idx}`,
          kind: 'lamppost',
          packId: 'pack_c10_urban_streets_lanterns_and_clutter',
          assetId: 'c10_urb_twinarm_iron_lamppost',
          yaw: ang + Math.PI,
        });
      }),
      toWorld(-10.5, 9.5, { id: `${canonicalHubId}_stall_0`, kind: 'market_stall', packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_slanted_veggie_stall', yaw: 0.4 }),
      toWorld(10.5, 9.5, { id: `${canonicalHubId}_stall_1`, kind: 'market_stall', packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_bamboo_redfruit_stand', yaw: -0.4 }),
      toWorld(-11.0, -9.5, { id: `${canonicalHubId}_bench_0`, kind: 'bench', packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_stoneslab_alley_bench', yaw: 0 }),
      toWorld(11.0, -9.5, { id: `${canonicalHubId}_flower_0`, kind: 'flower_box', packId: 'pack_c10_urban_streets_lanterns_and_clutter', assetId: 'c10_urb_claypot_geranium_box', yaw: 0 }),
    ],
    npcs: profile.npcs.slice(0, 6).map((n, idx) => {
      const ang = (idx / 6) * Math.PI * 2 + 0.18;
      return toWorld(Math.cos(ang) * 10.2, Math.sin(ang) * 10.2, {
        id: `${canonicalHubId}_npc_${idx}`,
        packId: n.packId,
        assetId: n.assetId,
        roleZh: n.roleZh,
        yaw: ang + Math.PI,
      });
    }),
    onlinePresencePreviewSlots: [
      toWorld(-4.2, 10.8, { id: `${canonicalHubId}_online_0`, packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_dawn_aasimar', garmentPackId: 'pack_c9_signature_relics_and_garments', garmentAssetId: 'c9_sig_cape_goldthread_star', roleZh: '联机访客' }),
      toWorld(4.4, 10.8, { id: `${canonicalHubId}_online_1`, packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_wood_elf', garmentPackId: 'pack_c9_signature_relics_and_garments', garmentAssetId: 'c9_sig_cloak_silvermoon_feather', roleZh: '同行游侠' }),
      toWorld(6.8, 13.4, { id: `${canonicalHubId}_online_2`, packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_morningstar_human', garmentPackId: 'pack_c9_signature_relics_and_garments', garmentAssetId: 'c9_sig_cape_captain_scarlet_broadcloth', roleZh: '巡礼骑士' }),
    ],
  };
}

/**
 * Resolves the cultural hydration profile for a given settlement, race, homeland, or hub context.
 */
export function resolveCulturalHydrationProfile(context = {}) {
  const canonicalHub = resolveCanonicalHubId(context.hubId || context.settlementId || context.id || '');
  const hubCandidate =
    resolveHubAnchorByLegacyId(context.hubId || context.settlementId || context.id || '') ||
    (context.isGrandFreeport ? GRAND_HUB_ANCHORS.hub_grand_freeport : null);
  if (
    hubCandidate?.hubId === 'hub_grand_freeport' ||
    canonicalHub === 'hub_grand_freeport' ||
    String(context.settlementId || '').includes('greysail') ||
    String(context.homelandId || '').includes('freeport')
  ) {
    return CULTURAL_HYDRATION_PROFILES.grand_freeport;
  }
  if (canonicalHub === 'capital_emeraldbough_whitebirch') {
    return CULTURAL_HYDRATION_PROFILES.elven_sylvan;
  }
  if (canonicalHub === 'capital_copperanvil_ironvein') {
    return CULTURAL_HYDRATION_PROFILES.dwarven_forge;
  }
  if (canonicalHub === 'capital_ironthorn_frostgate') {
    return CULTURAL_HYDRATION_PROFILES.ironthorn_frontier;
  }
  if (canonicalHub === 'capital_morningstar_dawncrest') {
    return CULTURAL_HYDRATION_PROFILES.morningstar_pastoral;
  }

  const race = String(context.raceId || '').toLowerCase();
  const homeland = String(context.homelandId || '').toLowerCase();
  const polity = String(context.polityId || '').toLowerCase();
  const settlementId = String(context.settlementId || context.id || '').toLowerCase();
  const subtype = String(context.subtype || context.macroZone || '').toLowerCase();

  if (
    race === 'drow' ||
    race === 'duergar' ||
    race === 'deep_gnome' ||
    homeland.includes('under') ||
    settlementId.includes('clockwork') ||
    settlementId.includes('myconid')
  ) {
    return CULTURAL_HYDRATION_PROFILES.underlands_enclave;
  }

  if (
    race === 'githyanki' ||
    race === 'tabaxi' ||
    homeland.includes('clifferry') ||
    homeland.includes('coast') ||
    homeland.includes('harbor') ||
    subtype.includes('harbor') ||
    subtype.includes('ocean_coast') ||
    settlementId.includes('coralwatch') ||
    settlementId.includes('seagull') ||
    settlementId.includes('saltpan')
  ) {
    return CULTURAL_HYDRATION_PROFILES.coastal_clifferry;
  }

  if (
    race === 'elf' ||
    race === 'half_elf' ||
    race === 'firbolg' ||
    polity.includes('emerald') ||
    homeland.includes('emerald') ||
    homeland.includes('birch') ||
    settlementId.includes('birch') ||
    settlementId.includes('emeraldbough') ||
    settlementId.includes('tea_terrace')
  ) {
    return CULTURAL_HYDRATION_PROFILES.elven_sylvan;
  }

  if (
    race === 'dwarf' ||
    race === 'gnome' ||
    polity.includes('copperanvil') ||
    homeland.includes('copperanvil') ||
    settlementId.includes('copper') ||
    settlementId.includes('ironvein') ||
    settlementId.includes('mine')
  ) {
    return CULTURAL_HYDRATION_PROFILES.dwarven_forge;
  }

  if (
    race === 'dragonborn' ||
    race === 'tiefling' ||
    race === 'half_orc' ||
    race === 'goliath' ||
    polity.includes('ironthorn') ||
    homeland.includes('ironthorn') ||
    homeland.includes('frost') ||
    homeland.includes('steppe') ||
    settlementId.includes('ironthorn') ||
    settlementId.includes('frostgate') ||
    settlementId.includes('cloudbreak') ||
    settlementId.includes('galesteppe')
  ) {
    return CULTURAL_HYDRATION_PROFILES.ironthorn_frontier;
  }

  return CULTURAL_HYDRATION_PROFILES.morningstar_pastoral;
}

export class PackWorldHydrator {
  /**
   * @param {object} [options]
   * @param {THREE.Object3D} [options.scene]
   * @param {object} [options.worldDirector]
   * @param {ResourceScope} [options.parentScope]
   * @param {object} [options.packRegistry]
   * @param {object} [options.packLoader]
   * @param {function(number, number): number} [options.sampleGroundY]
   * @param {function(): Array<object>} [options.getExclusionBoxes]
   * @param {function(object): (boolean|null|undefined)} [options.fixtureBlocked]
   * @param {function(object): void} [options.onHydratedInteractivePropsChanged]
   * @param {number} [options.hydrationRadiusM=60]
   * @param {number} [options.unloadRadiusM=92]
   * @param {string} [options.seed='CINDER-2026-HORIZON']
   */
  constructor(options = {}) {
    this.scene = options.scene || null;
    this.worldDirector = options.worldDirector || null;
    this.seed = String(options.seed || 'CINDER-2026-HORIZON');
    this.generatorVersion = options.generatorVersion ?? this.worldDirector?.generatorVersion ?? 1;
    this.hydrationRadiusM = Math.max(24, Number(options.hydrationRadiusM ?? DEFAULT_HYDRATION_RADIUS_M));
    this.unloadRadiusM = Math.max(
      this.hydrationRadiusM + 16,
      Number(options.unloadRadiusM ?? DEFAULT_UNLOAD_RADIUS_M)
    );
    this.l0UnloadRadiusM = Math.max(
      L0_MASTERPLAN_UNLOAD_RADIUS_M,
      Number(options.l0UnloadRadiusM ?? L0_MASTERPLAN_UNLOAD_RADIUS_M)
    );
    this._sampleGroundYFn = typeof options.sampleGroundY === 'function' ? options.sampleGroundY : null;
    this._getExclusionBoxesFn =
      typeof options.getExclusionBoxes === 'function' ? options.getExclusionBoxes : null;
    this._fixtureBlockedFn = options.fixtureBlocked;
    this._spatialWorld = options.spatialWorld || null;
    this._spatialIsLoadedFn = typeof options.spatialIsLoaded === 'function' ? options.spatialIsLoaded : null;
    this._spatialEvidence = null;
    this._ownsSpatialEvidence = false;
    this._spatialUnsub = null;
    this._spatialTemplateKeys = new Set();
    this._lastSpatialRevision = null;
    this._onHydratedInteractivePropsChanged =
      typeof options.onHydratedInteractivePropsChanged === 'function'
        ? options.onHydratedInteractivePropsChanged
        : null;
    this._onZoneUnloaded = typeof options.onZoneUnloaded === 'function' ? options.onZoneUnloaded : null;
    if (options.fixedHubSitePlansModule) {
      _fixedHubSitePlansModule = options.fixedHubSitePlansModule;
    }

    this._zoneSeq = 0;
    this._rootScope = options.parentScope
      ? options.parentScope.createChildScope('PackWorldHydrator')
      : new ResourceScope('PackWorldHydrator');
    this._prototypeScope = this._rootScope.createChildScope('PackWorldHydratorPrototypes');

    this.registry = options.packRegistry || createPackRegistry();
    this._ownsPackLoader = !options.packLoader;
    this._packFailures = new Map();
    this.loader = options.packLoader || createRuntimePackLoader({ registry: this.registry });

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'PackWorldHydratorRoot3D';
    if (this.scene && typeof this.scene.add === 'function') {
      this.scene.add(this.rootGroup);
      this._rootScope.track(this.rootGroup, { kind: 'mesh', category: 'scene_root' });
    }

    this.assetRuntime = new PackAssetRuntime(options.desktopProfile,this.worldDirector,
      (x,z)=>this._sampleGroundY(x,z,NaN));
    this._materials = new Map();
    this._packEntryMapCache = new Map();
    this._packLoadPromises = new Map();
    this._prototypeTemplateCache = new Map();
    this._failedTemplateCache = new Map();
    this._failedPackKeys = new Map();
    this._spatialFailedTemplateKeys = new Set();
    this._lastBuildFailure = null;
    this.sceneAssets=new SceneAssets(this._rootScope,async ({packId,assetId,lod},scope,signal)=>{
      const entries=await this._ensurePackLoaded(packId);
      if (this._disposed || signal.aborted || !entries?.has(assetId)) return null;
      return this._instantiatePackAssetSync(packId,assetId,{lod},scope);
    },root=>this._cloneTemplateGroup(root),group=>this.assetRuntime.bindFeatures(group));
    this._proceduralGeometryCache = new Map();
    this._hydratedZones = new Map();
    this._elapsedSec = 0;
    this._disposed = false;
    if (options.spatialEvidence) {
      this._bindSpatialEvidence(options.spatialEvidence, false);
    } else if (this.worldDirector?.spatialEvidence) {
      this._bindSpatialEvidence(this.worldDirector.spatialEvidence, false);
    } else if (this._spatialWorld) {
      this._bindSpatialEvidence(
        createSpatialEvidence({ spatialWorld: this._spatialWorld, isLoaded: this._spatialIsLoadedFn }),
        true
      );
    }
  }

  get isDisposed() {
    return this._disposed;
  }

  _getOrCreateMaterial(matKey = 'matte_vertex', overrides = {}) {
    if (this._disposed) return null;
    const polyFactor = overrides.polygonOffsetFactor ?? -1;
    const polyUnits = overrides.polygonOffsetUnits ?? -2;
    const renderSide = overrides.side ?? THREE.DoubleSide;
    const cacheKey = `${matKey}:${overrides.color ?? 'vc'}:${overrides.emissiveHex || 0}:${overrides.emissiveIntensity ?? ''}:${overrides.roughness ?? 0.86}:${overrides.metalness ?? 0.06}:${polyFactor}:${renderSide}`;
    if (this._materials.has(cacheKey)) {
      return this._materials.get(cacheKey);
    }
    const isEmissive = Boolean(overrides.emissiveHex) || String(matKey).includes('emissive') || String(matKey).includes('glow');
    const isMetal = String(matKey).includes('metal') || String(matKey).includes('brass') || String(matKey).includes('iron');
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: overrides.vertexColors !== false,
      color: overrides.color !== undefined ? overrides.color : 0xffffff,
      roughness: overrides.roughness ?? (isMetal ? 0.46 : 0.86),
      metalness: overrides.metalness ?? (isMetal ? 0.48 : 0.06),
      emissive: new THREE.Color(overrides.emissiveHex || (isEmissive ? 0xffb347 : 0x000000)),
      emissiveIntensity: overrides.emissiveIntensity ?? (isEmissive ? 0.85 : 0.0),
      side: renderSide,
      polygonOffset: true,
      polygonOffsetFactor: polyFactor,
      polygonOffsetUnits: polyUnits,
    });
    mat.name = `pack_hydrator_mat_${matKey}`;
    this._prototypeScope.track(mat);
    this._materials.set(cacheKey, mat);
    return mat;
  }

  _sampleGroundY(wx, wz, fallbackY = 5.5) {
    if (this._sampleGroundYFn) {
      const y = this._sampleGroundYFn(wx, wz);
      if (typeof y === 'number' && Number.isFinite(y)) {
        return y;
      }
    }
    if (this.worldDirector && typeof this.worldDirector.getWalkableY === 'function') {
      const y = this.worldDirector.getWalkableY(wx, wz);
      if (typeof y === 'number' && Number.isFinite(y)) {
        return y;
      }
    }
    return fallbackY;
  }

  async _ensurePackLoaded(packId) {
    if (this._disposed || !packId) return null;
    if (this._packEntryMapCache.has(packId)) {
      return this._packEntryMapCache.get(packId);
    }
    if (this._packLoadPromises.has(packId)) {
      return this._packLoadPromises.get(packId);
    }
    const p = this.loader
      .loadPack(packId)
      .then((mod) => {
        if (this._disposed) return null;
        const byId = indexPackEntries(packId,mod.entries);
        this._packFailures.delete(packId);
        this._clearFailedTemplatesForPack(packId);
        this._packEntryMapCache.set(packId, byId);
        this._packLoadPromises.delete(packId);
        return byId;
      })
      .catch(error => {
        if (!this._disposed) this._packFailures.set(packId,error?.code ?? 'PACK_LOAD_FAILED');
        this._packLoadPromises.delete(packId);
        return null;
      });
    this._packLoadPromises.set(packId, p);
    return p;
  }

  async preloadPacks(packIds = CORE_WORLD_HYDRATION_PACKS) {
    if (this._disposed) return [];
    const unique = Array.from(new Set(packIds.filter(Boolean)));
    return Promise.all(unique.map((id) => this._ensurePackLoaded(id)));
  }

  // Only request the registered family collections. Reading a descriptor does
  // not instantiate every variant, or select an arbitrary entry from a pack.
  async loadFamilyEntries() {
    if (this._disposed) return [];
    const records=this.registry.listByDomain('fauna')
      .filter(p=>p.enabled && p.modulePath?.startsWith('./fauna/creature_families_'));
    // These are sculpt factories. Some entries have no createInstance and
    // cannot go through bulk pack.load. Build only the selected look later.
    const packs=await Promise.all(records.map(p=>readDescriptor(p)));
    return this._disposed?[]:packs.flatMap(pack=>pack.entries.filter(
      e=>e.creatureFamily && !replacementSystem(pack.packId,e)));
  }

  _lookupPackEntrySync(packId, assetId) {
    const ref = resolveCanonicalAssetRef(packId, assetId);
    if (!ref.packId) return null;
    const entryMap = this._packEntryMapCache.get(ref.packId);
    if (!entryMap) return null;
    if (replacementSystem(ref.packId,{id:ref.assetId})) return null;
    const exact = entryMap.get(ref.assetId);
    if (exact) return replacementSystem(ref.packId,exact) ? null : exact;
    if (isRetiredAssetId(assetId)) return null;
    for (const entry of entryMap.values()) if (!replacementSystem(ref.packId,entry)) return entry;
    return null;
  }

  _bindSpatialEvidence(evidence, owned) {
    if (this._spatialEvidence === evidence) return;
    if (this._spatialUnsub) {
      this._spatialUnsub();
      this._spatialUnsub = null;
    }
    if (this._ownsSpatialEvidence && this._spatialEvidence) {
      this._spatialEvidence.dispose?.();
    }
    this._spatialEvidence = evidence || null;
    this._ownsSpatialEvidence = Boolean(owned && evidence);
    this.invalidateSpatialCache();
    if (this._spatialEvidence && typeof this._spatialEvidence.subscribe === 'function') {
      this._spatialUnsub = this._spatialEvidence.subscribe((info) => {
        this._pruneStaleSpatialCache(info?.revision ?? null);
      });
    }
  }

  _getSpatialEvidence() {
    if (this._disposed) return null;
    const dirEvidence = this.worldDirector?.spatialEvidence || null;
    if (dirEvidence && this._spatialEvidence !== dirEvidence && !this._spatialWorld) {
      this._bindSpatialEvidence(dirEvidence, false);
    } else if (!this._spatialEvidence) {
      const sw = this._spatialWorld || this.worldDirector?.spatialWorld || null;
      if (sw && !sw._disposed) {
        this._bindSpatialEvidence(
          createSpatialEvidence({ spatialWorld: sw, isLoaded: this._spatialIsLoadedFn }),
          true
        );
      }
    }
    return this._spatialEvidence;
  }

  _pruneStaleSpatialCache(currentRevision) {
    if (currentRevision !== null && this._lastSpatialRevision === currentRevision) return;
    for (const key of this._spatialTemplateKeys) {
      this._prototypeTemplateCache.delete(key);
    }
    this._spatialTemplateKeys.clear();
    for (const key of this._spatialFailedTemplateKeys) {
      this._deleteFailedTemplateKey(key);
    }
    this._spatialFailedTemplateKeys.clear();
    this._lastSpatialRevision = currentRevision;
  }

  invalidateSpatialCache() {
    this._pruneStaleSpatialCache(null);
  }

  _deleteFailedTemplateKey(mapKey) {
    const existing = this._failedTemplateCache.get(mapKey);
    if (!existing) return;
    this._failedTemplateCache.delete(mapKey);
    this._spatialFailedTemplateKeys.delete(mapKey);
    const packId = existing.packId;
    if (packId) {
      const bucket = this._failedPackKeys.get(packId);
      if (bucket) {
        bucket.delete(mapKey);
        if (bucket.size === 0) this._failedPackKeys.delete(packId);
      }
    }
  }

  _clearFailedTemplatesForPack(packId) {
    const bucket = this._failedPackKeys.get(packId);
    if (!bucket) return;
    for (const key of bucket) {
      this._failedTemplateCache.delete(key);
      this._spatialFailedTemplateKeys.delete(key);
    }
    this._failedPackKeys.delete(packId);
  }

  _storeFailedTemplate(packId, mapKey, failEntry, isSpatial) {
    if (this._failedTemplateCache.has(mapKey)) {
      this._deleteFailedTemplateKey(mapKey);
    }
    while (this._failedTemplateCache.size >= MAX_FAILED_TEMPLATE_CACHE) {
      const oldest = this._failedTemplateCache.keys().next().value;
      if (oldest === undefined) break;
      this._deleteFailedTemplateKey(oldest);
    }
    this._failedTemplateCache.set(mapKey, failEntry);
    if (packId) {
      let bucket = this._failedPackKeys.get(packId);
      if (!bucket) {
        bucket = new Set();
        this._failedPackKeys.set(packId, bucket);
      }
      bucket.add(mapKey);
    }
    if (isSpatial) {
      this._spatialFailedTemplateKeys.add(mapKey);
    }
  }

  _trackSpatialTemplateKey(mapKey) {
    if (this._spatialTemplateKeys.has(mapKey)) {
      this._spatialTemplateKeys.delete(mapKey);
    }
    this._spatialTemplateKeys.add(mapKey);
    while (this._spatialTemplateKeys.size > MAX_SPATIAL_TEMPLATE_CACHE) {
      const oldest = this._spatialTemplateKeys.values().next().value;
      this._spatialTemplateKeys.delete(oldest);
      this._prototypeTemplateCache.delete(oldest);
    }
  }

  _tryEntryLocalBounds(entry) {
    if (!entry) return null;
    try {
      return extractRealEntryLocalBounds(entry, null);
    } catch {
      return null;
    }
  }

  _entryHasFixtureDeclaration(entry) {
    if (!entry || typeof entry !== 'object') return false;
    const fm = readHydratorOwnData(entry, 'furnishingMeta');
    if (fm && fm !== HYDRATOR_ACCESSOR && typeof fm === 'object') {
      const arts = readHydratorOwnData(fm, 'articulations');
      if (arts === HYDRATOR_ACCESSOR || (Array.isArray(arts) && arts.length > 0) ||
          (arts !== undefined && arts !== null && !Array.isArray(arts))) {
        return true;
      }
      const artMeta = readHydratorOwnData(fm, 'articulationMetadata');
      if (artMeta === HYDRATOR_ACCESSOR || (artMeta !== undefined && artMeta !== null)) return true;
    }
    for (const field of ['kineticParts', 'atomicSpec', 'articulationMetadata', 'atomicMetadata', 'kineticMetadata']) {
      const val = readHydratorOwnData(entry, field);
      if (val === HYDRATOR_ACCESSOR) return true;
      if (field === 'kineticParts') {
        if ((Array.isArray(val) && val.length > 0) || (val !== undefined && val !== null && !Array.isArray(val))) {
          return true;
        }
      } else if (val !== undefined && val !== null) {
        return true;
      }
    }
    const kit = readHydratorOwnData(entry, 'roomKit');
    const variants = kit && kit !== HYDRATOR_ACCESSOR ? readHydratorOwnData(kit, 'variants') : undefined;
    if (Array.isArray(variants)) {
      for (let i = 0; i < variants.length; i += 1) {
        const v = variants[i];
        if (!v || typeof v !== 'object') continue;
        if (readHydratorOwnData(v, 'portId') !== undefined || readHydratorOwnData(v, 'node') !== undefined) {
          return true;
        }
      }
    }
    return false;
  }

  _isCachedTemplateSpatiallyValid(cached, expected) {
    if (!expected) return true;
    if (!cached || typeof cached !== 'object') return false;
    const okFlag = readHydratorOwnData(cached, 'ok');
    let ev;
    if (okFlag === false) {
      ev = readHydratorOwnData(cached, 'spatialEvidence');
    } else {
      const userData = readHydratorOwnData(cached, 'userData');
      if (!userData || userData === HYDRATOR_ACCESSOR || typeof userData !== 'object') return false;
      ev = readHydratorOwnData(userData, 'spatialEvidence');
    }
    if (!ev || ev === HYDRATOR_ACCESSOR || typeof ev !== 'object') return false;
    return (
      readHydratorOwnData(ev, 'revision') === expected.revision &&
      readHydratorOwnData(ev, 'transformKey') === expected.transformKey &&
      readHydratorOwnData(ev, 'domainId') === expected.domainId &&
      readHydratorOwnData(ev, 'floorId') === expected.floorId &&
      readHydratorOwnData(ev, 'ignoreKey') === expected.ignoreKey
    );
  }

  _previewGroundedFloorY(obb, kind, door, fallbackY) {
    const bridge = /bridge|pier|quay/.test(String(kind || ''));
    const result = adaptFoundation(
      { x: obb.worldCx, z: obb.worldCz, hx: obb.hx, hz: obb.hz, yaw: obb.yawRad },
      (x, z) => this._sampleGroundY(x, z, fallbackY),
      { waterY: 3.8, door, bridge }
    );
    return result.floorY;
  }

  /** Borrow cached buffers for a zone-independent scripted scene. Never substitute another entry. */
  cloneLoadedAsset(packId, assetId) {
    const ref = resolveCanonicalAssetRef(packId, assetId);
    return this._packEntryMapCache.get(ref.packId)?.has(ref.assetId)
      ? this._instantiatePackAssetSync(ref.packId, ref.assetId) : null;
  }

  _instantiatePackAssetSync(packId, assetId, buildCtx = {}, streamScope) {
    if (this._disposed || !packId) return null;
    this._lastBuildFailure = null;
    const entry = this._lookupPackEntrySync(packId, assetId);
    if (!entry || typeof entry.buildVisual !== 'function') return null;

    const ctx = buildCtx && typeof buildCtx === 'object' ? buildCtx : {};
    const placement = parsePlacementTransform(ctx);
    if (placement.present && !placement.valid) return null;

    const resolvedId = entry.assetId || entry.id || assetId;
    const polityKey = String(ctx.polityId || 'morningstar');
    const variantSlot = Math.abs(Number(ctx.seed || 1)) % 3;
    const monumentFlag = ctx.isMonumentCenterpiece ? 'monument' : ctx.streamShell ? 'shell' : 'std';
    const interiorMode = entry.shellOnly ? 'procedural' : entry.interiorMode || entry.shellSpec?.mode;
    // The legacy city builder intentionally passes one of three actual seeds.
    const seed=101+variantSlot*37;
    const prosperityState=ctx.prosperityState||'flourishing';
    const lod=ctx.lod??0;
    const scale=ctx.scale !== undefined ? ctx.scale : (placement.present && placement.uniformScale !== null ? placement.uniformScale : 1);

    const hasExplicitNullProbe = ctx.fixtureBlocked === null || ctx.blocked === null;
    const isCellBlocked = typeof ctx.blocked === 'function' && ctx.blocked.length >= 2;
    const explicitProbe = ctx.fixtureBlocked !== undefined
      ? ctx.fixtureBlocked
      : (ctx.blocked !== undefined && !isCellBlocked ? ctx.blocked : undefined);
    const hasFixtures = this._entryHasFixtureDeclaration(entry);
    const needsSweep = hasArchitecture(entry) || ctx.strictFixtures === true || hasFixtures;
    const spatial = this._getSpatialEvidence();

    let sweepEntry = null;
    let fixtureBlocked;
    if (!hasExplicitNullProbe && explicitProbe === undefined && this._fixtureBlockedFn === undefined &&
        needsSweep && placement.present && placement.valid && spatial !== null) {
      sweepEntry = spatial.createSweepProbe(placement);
      fixtureBlocked = sweepEntry ? sweepEntry.probe : undefined;
    } else {
      fixtureBlocked = ctx.fixtureBlocked !== undefined
        ? ctx.fixtureBlocked
        : (ctx.blocked !== undefined && !isCellBlocked ? undefined : this._fixtureBlockedFn);
    }

    const usesSpatialScope = Boolean(
      sweepEntry ||
      (placement.present && placement.valid && (needsSweep || fixtureBlocked !== undefined || (!isCellBlocked && ctx.blocked !== undefined))) ||
      (spatial !== null && (needsSweep || (fixtureBlocked !== undefined && fixtureBlocked !== null) ||
        (ctx.blocked !== undefined && !isCellBlocked && ctx.blocked !== null)))
    );
    let expectedSpatialEvidence = null;
    if (usesSpatialScope) {
      const liveRev = sweepEntry ? sweepEntry.revision : (spatial ? spatial.getRevision() : null);
      if (liveRev !== null) this._pruneStaleSpatialCache(liveRev);
      expectedSpatialEvidence = {
        revision: liveRev,
        transformKey: placement.present ? placement.key : null,
        domainId: placement.present ? placement.domainId : null,
        floorId: placement.present ? placement.floorId : null,
        ignoreKey: sweepEntry ? sweepEntry.ignoreKey : (placement.present ? placement.ignoreKey : null),
      };
    }
    const spatialScopeKey = expectedSpatialEvidence
      ? [
          expectedSpatialEvidence.revision,
          expectedSpatialEvidence.transformKey,
          expectedSpatialEvidence.domainId,
          expectedSpatialEvidence.floorId,
          expectedSpatialEvidence.ignoreKey,
        ]
      : null;

    const cacheKey=variantKey=>spatialScopeKey
      ? JSON.stringify([packId,resolvedId,polityKey,seed,prosperityState,lod,interiorMode,
          monumentFlag,Boolean(ctx.streamShell),variantKey,hasArchitecture(entry)?scale:null,spatialScopeKey])
      : JSON.stringify([packId,resolvedId,polityKey,seed,prosperityState,lod,interiorMode,
          monumentFlag,Boolean(ctx.streamShell),variantKey,hasArchitecture(entry)?scale:null]);
    let build;
    try {
      const request={
        worldSeed:this.seed,generatorVersion:this.generatorVersion,regionId:ctx.regionId ?? packId,
        placementId:ctx.placementId ?? resolvedId,overrides:ctx.layoutOverrides,scale,
        lookup:key=>{
          if (streamScope) return undefined;
          const mapKey=cacheKey(key);
          const hit=this._prototypeTemplateCache.get(mapKey);
          if (hit) {
            if (!this._isCachedTemplateSpatiallyValid(hit, expectedSpatialEvidence)) {
              this._prototypeTemplateCache.delete(mapKey);
              this._spatialTemplateKeys.delete(mapKey);
              return undefined;
            }
            return hit;
          }
          const negHit=this._failedTemplateCache.get(mapKey);
          if (!negHit) return undefined;
          if (!this._isCachedTemplateSpatiallyValid(negHit, expectedSpatialEvidence)) {
            this._deleteFailedTemplateKey(mapKey);
            return undefined;
          }
          return negHit;
        },
      };
      if (fixtureBlocked !== undefined) request.fixtureBlocked=fixtureBlocked;
      for (const field of ['blocked','accessBlocked','boundsFor','worldId','hostId','strictFixtures','resolveRoot','reviewBasis']) {
        if (ctx[field] !== undefined) request[field]=ctx[field];
      }
      if (expectedSpatialEvidence) {
        const basisPayload = {
          revision: expectedSpatialEvidence.revision,
          transformKey: expectedSpatialEvidence.transformKey,
          domainId: expectedSpatialEvidence.domainId,
          floorId: expectedSpatialEvidence.floorId,
          ignoreKey: expectedSpatialEvidence.ignoreKey,
        };
        request.reviewBasis = ctx.reviewBasis === undefined
          ? { spatial: basisPayload }
          : { caller: ctx.reviewBasis, spatial: basisPayload };
      }
      build=buildBuildingVisual(entry,{
        motionFit:entry.motionFit, motionProfile:entry.motionProfile, availableActions:entry.availableActions,
        interiorMode, shellOnly: interiorMode === 'procedural',
        seed,lod,lodLevel:lod,polityId:polityKey,prosperityState,
      },request);
    } catch (_err) {
      this._lastBuildFailure = { packId, assetId: resolvedId, report: null, transient: true };
      return null;
    }
    const {handle:visual,grid,layout,report,cached,cacheKey:buildKey,fixtures,fixtureGaps}=build;
    if (expectedSpatialEvidence && spatial && expectedSpatialEvidence.revision !== null &&
        spatial.getRevision() !== expectedSpatialEvidence.revision) {
      if (visual && visual !== cached) visual.dispose?.();
      this._lastBuildFailure = { packId, assetId: resolvedId, report: null, transient: true };
      return null;
    }
    if (!build.ok) {
      if (visual && visual !== cached) visual.dispose?.();
      this._lastBuildFailure = { packId, assetId: resolvedId, report, transient: false };
      if (!streamScope && !cached && buildKey !== undefined) {
        const failKey = cacheKey(buildKey ?? layout?.variantKey);
        const failEntry = {
          ok: false,
          packId,
          cacheKey: buildKey,
          variantKey: layout?.variantKey ?? null,
          report,
          fixtures,
          fixtureGaps,
          spatialEvidence: expectedSpatialEvidence ? { ...expectedSpatialEvidence } : null,
        };
        this._storeFailedTemplate(packId, failKey, failEntry, Boolean(expectedSpatialEvidence));
      }
      return null;
    }
    if (cached) {
      if (!this._isCachedTemplateSpatiallyValid(cached, expectedSpatialEvidence)) return null;
      return this._cloneTemplateGroup(cached);
    }
    let template;
    try {
      const scope=streamScope??this._prototypeScope;
      template=this._convertVisualHandleToTemplateGroup(visual,resolvedId,Boolean(ctx.isMonumentCenterpiece),scope);
      if (!template) return null;
      this.assetRuntime.prepare(template,visual,ctx.streamShell?grid:null,
        scope,buildBufferGeometryFromRawArrays,entry,lod);
      if (layout) template.userData.interiorMeta=builtInteriorMeta(visual,layout,report);
      else if (report) template.userData.interiorMeta={...visual.interiorMeta,architecture:report};
      else if (visual?.interiorMeta) template.userData.interiorMeta=captureShellRooms(visual.interiorMeta,grid);
      if (fixtures !== undefined || fixtureGaps !== undefined) {
        template.userData.interiorMeta={
          ...template.userData.interiorMeta,
          ...(fixtures !== undefined ? {fixtures} : {}),
          ...(fixtureGaps !== undefined ? {fixtureGaps} : {}),
        };
      }
      if (buildKey !== undefined) {
        template.userData.cacheKey=buildKey;
        if (template.userData.interiorMeta) {
          template.userData.interiorMeta={...template.userData.interiorMeta,cacheKey:buildKey};
        }
      }
      if (expectedSpatialEvidence) {
        template.userData.spatialEvidence = Object.freeze({ ...expectedSpatialEvidence });
      }
      if (visual?.buildingMeta) template.userData.buildingMeta=visual.buildingMeta;
      const spec=visual?.shellSpec ?? visual?.interiorMeta?.shellSpec ??
        (report && visual?.interiorMeta?.shellRooms ? {...entry.shellSpec,rooms:visual.interiorMeta.shellRooms} : entry.shellSpec);
      template.userData.shellSpec=layout ? {...spec,rooms:layout.rooms} : spec;
      const facilities=builtFacilities(entry,visual,grid);
      if (facilities) template.userData.facilities=facilities;
      template.userData.packEntry = entry;
      template.userData.realLocalBounds = extractRealEntryLocalBounds(entry, template);
    } finally {
      visual?.dispose?.();
    }
    if (streamScope) return template;
    const storedKey = cacheKey(buildKey ?? layout?.variantKey);
    this._prototypeTemplateCache.set(storedKey, template);
    if (expectedSpatialEvidence) this._trackSpatialTemplateKey(storedKey);
    return this._cloneTemplateGroup(template);
  }

  _convertVisualHandleToTemplateGroup(visual, labelId, isMonumentCenterpiece = false, geometryScope=this._prototypeScope) {
    if (!visual) return null;
    const group = new THREE.Group();
    group.name = `pack_asset_${labelId}`;
    let totalVertices = 0;

    const matOverridesFor = (rawMat = {}) => {
      const rawRough = typeof rawMat.roughness === 'number' ? rawMat.roughness : 0.85;
      const rawMetal = typeof rawMat.metalness === 'number' ? rawMat.metalness : 0.08;
      if (isMonumentCenterpiece) {
        const hasOwnGlow = typeof rawMat.emissive === 'number' && rawMat.emissive > 0;
        return {
          roughness: Math.min(0.60, rawRough),
          metalness: Math.min(0.46, Math.max(0.18, rawMetal)),
          emissiveHex: hasOwnGlow ? rawMat.emissive : 0x2a1a0a,
          emissiveIntensity: hasOwnGlow ? (rawMat.emissiveIntensity ?? 0.9) : 0.34,
        };
      }
      return {
        roughness: rawRough,
        metalness: rawMetal,
        emissiveHex: typeof rawMat.emissive === 'number' ? rawMat.emissive : 0,
        emissiveIntensity: typeof rawMat.emissiveIntensity === 'number' ? rawMat.emissiveIntensity : 0,
      };
    };

    // Layout 1: Real THREE.Object3D instance
    const source=visual instanceof THREE.Object3D?visual:visual?.object3D;
    if (source instanceof THREE.Object3D) {
      const realObj=cloneVisualNode(source,geometryScope);
      realObj.traverse((node) => {
        if (node.isMesh && node.geometry) {
          const pos = node.geometry.getAttribute('position');
          if (pos) totalVertices += pos.count;
          if (isMonumentCenterpiece && node.material) {
            node.material = this._getOrCreateMaterial(`monument_real_${labelId}`, {
              vertexColors: Boolean(node.geometry.getAttribute('color')),
              ...matOverridesFor(node.material),
            });
          } else if (node.material) {
            node.material.side = THREE.DoubleSide;
          }
        }
      });
      group.add(realObj);
      group.userData.vertexCount = totalVertices;
      return totalVertices > 0 ? group : null;
    }

    // V3 articulated assets put buffers at joint-local pivots, without mock mesh children.
    if (visual?.object3D?.isBone) {
      const appendJoint = (joint, parent) => {
        const pivot = new THREE.Group();
        pivot.name = joint.name;
        pivot.position.copy(joint.position);
        pivot.rotation.set(joint.rotation.x, joint.rotation.y, joint.rotation.z);
        parent.add(pivot);
        for (const raw of joint.buffers || []) {
          const geometry = buildBufferGeometryFromRawArrays(raw);
          if (!geometry) continue;
          geometryScope.track(geometry);
          const mesh = this.assetRuntime.surfaceMesh(geometry, raw.materialKey, () =>
            this._getOrCreateMaterial(raw.materialKey || 'rig', {
              vertexColors: !!geometry.getAttribute('color'),
            }));
          totalVertices += geometry.getAttribute('position').count;
          pivot.add(mesh);
        }
        for (const child of joint.children || []) appendJoint(child, pivot);
      };
      appendJoint(visual.object3D, group);
      group.userData.vertexCount = totalVertices;
      return totalVertices > 0 ? group : null;
    }

    const rawPosRef = (src) => {
      const pos = src?.positions ?? src?.attributes?.position ?? src?.geometryData?.positions;
      return pos?.array ?? pos ?? null;
    };
    const applyMockTransform = (target, node) => {
      if (!node || typeof node !== 'object') return;
      if (node.position) {
        if (Array.isArray(node.position)) {
          target.position.set(Number(node.position[0]) || 0, Number(node.position[1]) || 0, Number(node.position[2]) || 0);
        } else if (typeof node.position === 'object') {
          target.position.set(Number(node.position.x || 0), Number(node.position.y || 0), Number(node.position.z || 0));
        }
      }
      if (node.rotation) {
        if (Array.isArray(node.rotation)) {
          target.rotation.set(Number(node.rotation[0]) || 0, Number(node.rotation[1]) || 0, Number(node.rotation[2]) || 0);
        } else if (typeof node.rotation === 'object') {
          target.rotation.set(Number(node.rotation.x || 0), Number(node.rotation.y || 0), Number(node.rotation.z || 0));
        }
      } else if (node.quaternion) {
        if (Array.isArray(node.quaternion)) {
          const qw = Number(node.quaternion[3]);
          target.quaternion.set(
            Number(node.quaternion[0]) || 0,
            Number(node.quaternion[1]) || 0,
            Number(node.quaternion[2]) || 0,
            Number.isFinite(qw) ? qw : 1
          );
        } else if (typeof node.quaternion === 'object') {
          const qw = Number(node.quaternion.w);
          target.quaternion.set(
            Number(node.quaternion.x || 0),
            Number(node.quaternion.y || 0),
            Number(node.quaternion.z || 0),
            Number.isFinite(qw) ? qw : 1
          );
        }
      }
      if (node.scale) {
        if (Array.isArray(node.scale)) {
          const sx = Number(node.scale[0]);
          const sy = Number(node.scale[1]);
          const sz = Number(node.scale[2]);
          target.scale.set(Number.isFinite(sx) ? sx : 1, Number.isFinite(sy) ? sy : 1, Number.isFinite(sz) ? sz : 1);
        } else if (typeof node.scale === 'object') {
          const sx = Number(node.scale.x ?? 1);
          const sy = Number(node.scale.y ?? 1);
          const sz = Number(node.scale.z ?? 1);
          target.scale.set(Number.isFinite(sx) ? sx : 1, Number.isFinite(sy) ? sy : 1, Number.isFinite(sz) ? sz : 1);
        }
      }
    };

    const appendSubBuffer = (raw, targetParent, fallbackName) => {
      const geom = buildBufferGeometryFromRawArrays({
        positions: raw.positions,
        normals: raw.normals,
        colors: raw.colors,
        uvs: raw.uvs,
        indices: raw.indices,
      });
      if (!geom) return false;
      geometryScope.track(geom);
      const hasColors = Boolean(geom.getAttribute('color'));
      const matKey = isMonumentCenterpiece
        ? `monument_${raw.materialKey || 'submesh'}`
        : raw.materialKey || 'submesh_matte';
      const mesh = this.assetRuntime.surfaceMesh(geom, raw.materialKey, () => this._getOrCreateMaterial(matKey, {
        vertexColors: hasColors,
        ...(isMonumentCenterpiece
          ? {
              roughness: 0.56,
              metalness: 0.42,
              emissiveHex: String(raw.materialKey || '').includes('glow') ? 0xffb347 : 0x2a1a0a,
              emissiveIntensity: String(raw.materialKey || '').includes('glow') ? 0.95 : 0.32,
            }
          : {}),
      }));
      mesh.name = raw.name || fallbackName;
      targetParent.add(mesh);
      totalVertices += geom.getAttribute('position').count;
      return true;
    };

    // Layout 2: subMeshes/buffers array (plus mixed object3D.children kinetic nodes below)
    const subMeshes = visual?.mesh?.subMeshes || visual?.object3D?.mesh?.subMeshes ||
      visual?.object3D?.buffers;
    const seenRootPos = new Set();
    if (Array.isArray(subMeshes) && subMeshes.length > 0) {
      for (let i = 0; i < subMeshes.length; i += 1) {
        const sm = subMeshes[i];
        if (!sm) continue;
        const posRef = rawPosRef(sm);
        if (posRef) seenRootPos.add(posRef);
        appendSubBuffer(sm, group, `${labelId}_sub_${i}`);
      }
    }

    // Layout 3: object3D.children mock-mesh and mixed kinetic-group hierarchy
    const appendMockChildren = (childrenArr, targetParent, parentSeenPos = null) => {
      if (!Array.isArray(childrenArr)) return;
      for (let i = 0; i < childrenArr.length; i += 1) {
        const ch = childrenArr[i];
        if (!ch) continue;
        const chHasBuffers = Array.isArray(ch.buffers) && ch.buffers.length > 0;
        const chHasChildren = Array.isArray(ch.children) && ch.children.length > 0;
        const attrs = ch?.geometry?.attributes;
        const chPosRef = rawPosRef(ch.geometry) ?? rawPosRef(ch.geometryData);
        const isMirrorLeaf = Boolean(parentSeenPos && chPosRef && parentSeenPos.has(chPosRef));
        // Skip mirror leaf meshes whose geometry shares a positions TypedArray already emitted by parent buffers.
        if (isMirrorLeaf && !chHasBuffers && !chHasChildren) continue;

        const isContainer =
          chHasBuffers ||
          chHasChildren ||
          Boolean(ch.isBone) ||
          Boolean(ch.isGroup) ||
          ch.type === 'Group';
        let nodeParent = targetParent;
        if (isContainer) {
          const subGroup = new THREE.Group();
          subGroup.name = ch.name || `${labelId}_group_${i}`;
          applyMockTransform(subGroup, ch);
          if (ch.userData && typeof ch.userData === 'object') {
            subGroup.userData = { ...ch.userData };
          }
          targetParent.add(subGroup);
          nodeParent = subGroup;
        }

        const childSeenPos = new Set();
        if (chHasBuffers) {
          for (let b = 0; b < ch.buffers.length; b += 1) {
            const raw = ch.buffers[b];
            if (!raw) continue;
            const bufPosRef = rawPosRef(raw);
            if (bufPosRef) childSeenPos.add(bufPosRef);
            appendSubBuffer(raw, nodeParent, `${ch.name || labelId}_sub_${b}`);
          }
        }

        if (!isMirrorLeaf && !chHasBuffers && attrs && attrs.position) {
          const geom = buildBufferGeometryFromRawArrays({
            positions: attrs.position,
            normals: attrs.normal,
            colors: attrs.color,
            uvs: attrs.uv,
            indices: ch.geometry.index,
          });
          if (geom) {
            geometryScope.track(geom);
            const hasColors = Boolean(geom.getAttribute('color'));
            const chMat = ch.material || {};
            const mOver = matOverridesFor(chMat);
            const mat = this._getOrCreateMaterial(
              isMonumentCenterpiece
                ? `monument_child_${chMat.key || chMat.name || 'matte'}`
                : chMat.key || chMat.name || 'child_matte',
              {
                vertexColors: hasColors,
                color: !hasColors && typeof chMat.color === 'number' ? chMat.color : 0xffffff,
                ...mOver,
              }
            );
            const mesh = new THREE.Mesh(geom, mat);
            mesh.name = ch.name || `${labelId}_part_${i}`;
            if (!isContainer) applyMockTransform(mesh, ch);
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            nodeParent.add(mesh);
            totalVertices += geom.getAttribute('position').count;
          }
        }

        if (chHasChildren) {
          appendMockChildren(ch.children, nodeParent, childSeenPos.size > 0 ? childSeenPos : null);
        }
        if (
          isContainer &&
          !nodeParent.children.length &&
          !ch.isBone &&
          !ch.isGroup &&
          ch.type !== 'Group'
        ) {
          targetParent.remove(nodeParent);
        }
      }
    };

    const mockChildren = visual?.object3D?.children;
    if (Array.isArray(mockChildren) && mockChildren.length > 0) {
      appendMockChildren(mockChildren, group, seenRootPos.size > 0 ? seenRootPos : null);
    }
    if (totalVertices > 0) {
      this._groundNormalizeTemplateGroup(group);
      group.userData.vertexCount = totalVertices;
      return group;
    }

    // Layout 4: object3D.lod0 (instanced botany / C10 temperate birch forests)
    const lod0 = visual?.object3D?.lod0;
    if (lod0?.attributes?.position) {
      const geom = buildBufferGeometryFromRawArrays({
        positions: lod0.attributes.position,
        normals: lod0.attributes.normal,
        colors: lod0.attributes.color,
        uvs: lod0.attributes.uv,
        indices: lod0.indices || lod0.index,
      });
      if (geom) {
        geometryScope.track(geom);
        const mat = this._getOrCreateMaterial('flora_lod0', {
          vertexColors: Boolean(geom.getAttribute('color')),
          roughness: 0.88,
        });
        const mesh = new THREE.Mesh(geom, mat);
        mesh.name = `${labelId}_lod0`;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        this._groundNormalizeTemplateGroup(group);
        group.userData.vertexCount = geom.getAttribute('position').count;
        return group;
      }
    }

    // Layout 5: object3D.geometryData or lodLevels[0].geometryData (crops, mounts, races, C10 urban clutter)
    const gd = visual?.object3D?.geometryData || visual?.object3D?.lodLevels?.[0]?.geometryData || visual?.geometryData;
    if (gd?.positions) {
      const geom = buildBufferGeometryFromRawArrays({
        positions: gd.positions,
        normals: gd.normals,
        colors: gd.colors,
        uvs: gd.uvs,
        indices: gd.indices,
      });
      if (geom) {
        geometryScope.track(geom);
        const mat = this._getOrCreateMaterial(
          isMonumentCenterpiece ? 'monument_geom_data' : 'geom_data_matte',
          {
            vertexColors: Boolean(geom.getAttribute('color')),
            ...(isMonumentCenterpiece
              ? { roughness: 0.58, metalness: 0.42, emissiveHex: 0x2a1a0a, emissiveIntensity: 0.32 }
              : { roughness: 0.84 }),
          }
        );
        const mesh = new THREE.Mesh(geom, mat);
        mesh.name = `${labelId}_geom`;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        this._groundNormalizeTemplateGroup(group);
        group.userData.vertexCount = geom.getAttribute('position').count;
        return group;
      }
    }

    return null;
  }

  _groundNormalizeTemplateGroup(group) {
    const box = new THREE.Box3().setFromObject(group);
    if (!box.isEmpty() && Number.isFinite(box.min.y)) {
      if (box.min.y > 0.04 || box.min.y < -3.2) {
        for (const child of group.children) {
          child.position.y -= box.min.y;
        }
      }
      const normBox = new THREE.Box3().setFromObject(group);
      group.userData.localBounds = {
        minX: normBox.min.x,
        maxX: normBox.max.x,
        minY: normBox.min.y,
        maxY: normBox.max.y,
        minZ: normBox.min.z,
        maxZ: normBox.max.z,
      };
    }
  }

  _cloneTemplateGroup(template) {
    const clone = new THREE.Group();
    clone.name = template.name;
    clone.userData = { ...template.userData };
    for (const srcChild of template.children) {
      if (srcChild.isMesh) {
        const m = new THREE.Mesh(srcChild.geometry, srcChild.material);
        m.name = srcChild.name;
        m.position.copy(srcChild.position);
        m.rotation.copy(srcChild.rotation);
        m.scale.copy(srcChild.scale);
        m.renderOrder = srcChild.renderOrder;
        m.castShadow = srcChild.castShadow;
        m.receiveShadow = srcChild.receiveShadow;
        m.userData = {
          ...srcChild.userData,
          sharedCachedGeometry: true,
          sharedCachedMaterial: true,
        };
        clone.add(m);
      } else if (srcChild.isObject3D) {
        clone.add(srcChild.clone(true));
      }
    }
    return clone;
  }

  /* ==========================================================================
   * Procedural Micro-Voxel Curbed Avenues, Inlaid Plazas, Stone Planters & Fallbacks
   * ========================================================================== */

  _getOrBuildScopedBoxGeometry(key, w, h, d, hexColor) {
    const rw = +Number(w).toFixed(3);
    const rh = +Number(h).toFixed(3);
    const rd = +Number(d).toFixed(3);
    const fullKey = `${key}_${rw}_${rh}_${rd}_${hexColor}`;
    if (this._proceduralGeometryCache.has(fullKey)) {
      return this._proceduralGeometryCache.get(fullKey);
    }
    const geom = new THREE.BoxGeometry(rw, rh, rd);
    const count = geom.getAttribute('position').count;
    const col = new THREE.Color(hexColor);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this._prototypeScope.track(geom);
    this._proceduralGeometryCache.set(fullKey, geom);
    return geom;
  }

  _buildMultiRingInlaidCompassPlaza(plazaX, plazaZ, radiusM, pavingPalette, fallbackY) {
    const rOuter = Math.max(12.0, Math.min(20.0, Number(radiusM) || 14.5));
    const py = this._sampleGroundY(plazaX, plazaZ, fallbackY);
    const g = new THREE.Group();
    g.name = 'hydrator_l0_multi_ring_compass_plaza';
    g.position.set(plazaX, py, plazaZ);

    const matBase = this._getOrCreateMaterial('l0_plaza_base', {
      roughness: 0.76,
      metalness: 0.06,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -6,
    });
    const matInlay = this._getOrCreateMaterial('l0_plaza_inlay', {
      roughness: 0.64,
      metalness: 0.16,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -8,
    });

    const ringDefs = [
      { rIn: rOuter * 0.68, rOut: rOuter, y: 0.042, hex: pavingPalette.primaryHex, segs: 16 },
      { rIn: rOuter * 0.38, rOut: rOuter * 0.68, y: 0.052, hex: pavingPalette.secondaryHex, segs: 16 },
      { rIn: 1.8, rOut: rOuter * 0.38, y: 0.062, hex: pavingPalette.primaryHex, segs: 12 },
    ];

    for (let rIdx = 0; rIdx < ringDefs.length; rIdx += 1) {
      const rd = ringDefs[rIdx];
      const midR = (rd.rIn + rd.rOut) * 0.5;
      const radialDepth = rd.rOut - rd.rIn + 0.18;
      for (let i = 0; i < rd.segs; i += 1) {
        const ang = (i / rd.segs) * Math.PI * 2;
        const chordW = 2 * rd.rOut * Math.tan(Math.PI / rd.segs) + 0.12;
        const slabHex = (i + rIdx) % 2 === 0 ? rd.hex : (rIdx === 1 ? pavingPalette.primaryHex : pavingPalette.secondaryHex);
        const slab = new THREE.Mesh(
          this._getOrBuildScopedBoxGeometry(`plaza_ring_${rIdx}`, chordW, 0.08, radialDepth, slabHex),
          matBase
        );
        slab.position.set(Math.sin(ang) * midR, rd.y, Math.cos(ang) * midR);
        slab.rotation.y = ang;
        slab.receiveShadow = true;
        g.add(slab);
      }
    }

    // Raised 0.14m outer dressed stone curb ring with 4 avenue entry openings
    const curbSegs = 24;
    const curbChordW = 2 * (rOuter + 0.24) * Math.tan(Math.PI / curbSegs);
    for (let i = 0; i < curbSegs; i += 1) {
      if (i % 6 === 0) continue; // Cardinal avenue gateway openings
      const ang = (i / curbSegs) * Math.PI * 2;
      const curb = new THREE.Mesh(
        this._getOrBuildScopedBoxGeometry('plaza_outer_curb', curbChordW, 0.18, 0.40, pavingPalette.curbHex),
        matInlay
      );
      curb.position.set(Math.sin(ang) * (rOuter + 0.12), 0.10, Math.cos(ang) * (rOuter + 0.12));
      curb.rotation.y = ang;
      curb.castShadow = true;
      curb.receiveShadow = true;
      g.add(curb);
    }

    // 8 inlaid radial compass rays
    for (let k = 0; k < 8; k += 1) {
      const ang = (k / 8) * Math.PI * 2;
      const isCardinal = (k & 1) === 0;
      const rayLen = isCardinal ? rOuter * 0.88 : rOuter * 0.64;
      const rayW = isCardinal ? 0.46 : 0.28;
      const rayHex = isCardinal ? pavingPalette.accentHex : pavingPalette.compassRayHex;
      const ray = new THREE.Mesh(
        this._getOrBuildScopedBoxGeometry(`plaza_ray_${isCardinal ? 'c' : 'd'}`, rayW, 0.09, rayLen, rayHex),
        matInlay
      );
      ray.position.set(Math.sin(ang) * (rayLen * 0.5 + 1.2), 0.072, Math.cos(ang) * (rayLen * 0.5 + 1.2));
      ray.rotation.y = ang;
      ray.receiveShadow = true;
      g.add(ray);
    }

    g.userData.vertexCount = g.children.length * 24;
    return g;
  }

  _buildCurbedStoneTreePlanter(profile, pavingPalette, seedInt = 0) {
    const g = new THREE.Group();
    g.name = 'hydrator_curbed_stone_tree_planter';
    const matStone = this._getOrCreateMaterial('planter_stone_curb', { roughness: 0.74, metalness: 0.06 });
    const matSoil = this._getOrCreateMaterial('planter_rich_soil', { roughness: 0.94, metalness: 0.02 });
    const curbHex = pavingPalette?.curbHex ?? profile.stoneHex;
    const soilHex = pavingPalette?.soilHex ?? 0x3b2a1e;

    const addBox = (key, w, h, d, hex, x, y, z, mat = matStone, cast = true) => {
      const m = new THREE.Mesh(this._getOrBuildScopedBoxGeometry(key, w, h, d, hex), mat);
      m.position.set(x, y, z);
      m.castShadow = cast;
      m.receiveShadow = true;
      g.add(m);
    };

    // 1.90m x 1.90m x 0.28m raised 4-wall dressed stone rim
    addBox('planter_curb_n', 1.90, 0.28, 0.18, curbHex, 0, 0.14, -0.86);
    addBox('planter_curb_s', 1.90, 0.28, 0.18, curbHex, 0, 0.14, 0.86);
    addBox('planter_curb_w', 0.18, 0.28, 1.54, curbHex, -0.86, 0.14, 0);
    addBox('planter_curb_e', 0.18, 0.28, 1.54, curbHex, 0.86, 0.14, 0);
    // Corner capstones
    for (const cx of [-0.86, 0.86]) {
      for (const cz of [-0.86, 0.86]) {
        addBox('planter_cap', 0.22, 0.31, 0.22, pavingPalette?.primaryHex ?? curbHex, cx, 0.155, cz);
      }
    }
    // Dark rich soil bed (1.54m x 0.20m x 1.54m)
    addBox('planter_soil', 1.54, 0.20, 1.54, soilHex, 0, 0.10, 0, matSoil, false);

    // 4 colorful low flower tufts around trunk base
    const corners = [
      [-0.48, -0.46],
      [0.48, -0.44],
      [-0.44, 0.48],
      [0.46, 0.46],
    ];
    for (let i = 0; i < corners.length; i += 1) {
      const grassHex = profile.grassPalette[(seedInt + i) % profile.grassPalette.length];
      const bloomHex = profile.flowerPalette[(seedInt + i) % profile.flowerPalette.length];
      const fx = corners[i][0];
      const fz = corners[i][1];
      addBox('planter_leaf_a', 0.18, 0.16, 0.18, grassHex, fx, 0.26, fz, matSoil, false);
      addBox('planter_bloom_a', 0.13, 0.12, 0.13, bloomHex, fx + 0.03, 0.36, fz - 0.02, matSoil, false);
    }

    g.userData.vertexCount = g.children.length * 24;
    return g;
  }

  _attachWarmLanternGlowIfMissing(lampObj, glowHex = 0xffc86b) {
    if (!lampObj) return;
    let hasGlow = false;
    lampObj.traverse((node) => {
      if (node.isMesh && node.material && node.material.emissiveIntensity > 0.4) {
        hasGlow = true;
      }
    });
    if (hasGlow) return;
    const box = new THREE.Box3().setFromObject(lampObj);
    const topY = !box.isEmpty() && Number.isFinite(box.max.y) ? Math.max(1.8, box.max.y - 0.32) : 2.45;
    const matGlow = this._getOrCreateMaterial('lamppost_warm_beacon', {
      emissiveHex: glowHex,
      emissiveIntensity: 1.25,
      roughness: 0.22,
    });
    const bulb = new THREE.Mesh(
      this._getOrBuildScopedBoxGeometry('lamp_beacon_bulb', 0.24, 0.28, 0.24, glowHex),
      matGlow
    );
    bulb.position.set(0, topY, 0);
    bulb.name = 'hydrator_warm_lantern_glow';
    lampObj.add(bulb);
  }

  _buildMicroVoxelStreetLantern(profile) {
    const g = new THREE.Group();
    g.name = 'hydrator_street_lantern';
    const matSolid = this._getOrCreateMaterial('lantern_solid');
    const matGlow = this._getOrCreateMaterial('lantern_glow', {
      emissiveHex: profile.lanternGlowHex,
      emissiveIntensity: 1.15,
      roughness: 0.25,
    });

    const addPart = (key, w, h, d, hex, x, y, z, mat = matSolid) => {
      const mesh = new THREE.Mesh(this._getOrBuildScopedBoxGeometry(key, w, h, d, hex), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = mat === matSolid;
      mesh.receiveShadow = true;
      mesh.userData = { sharedCachedGeometry: true, sharedCachedMaterial: true };
      g.add(mesh);
    };

    addPart('plinth', 0.62, 0.42, 0.62, profile.stoneHex, 0, 0.21, 0);
    addPart('post', 0.20, 2.75, 0.20, profile.woodHex, 0, 1.78, 0);
    addPart('arm', 0.82, 0.14, 0.16, profile.woodHex, 0.30, 3.05, 0);
    addPart('brace', 0.14, 0.36, 0.14, profile.woodHex, 0.16, 2.84, 0);
    addPart('cap', 0.40, 0.14, 0.40, 0x3b3530, 0.60, 2.86, 0);
    addPart('lamp', 0.28, 0.34, 0.28, profile.lanternGlowHex, 0.60, 2.62, 0, matGlow);
    addPart('base', 0.34, 0.08, 0.34, 0x3b3530, 0.60, 2.41, 0);
    g.userData.vertexCount = 7 * 24;
    return g;
  }

  _buildMicroVoxelMarketStall(profile, seedInt = 1) {
    const g = new THREE.Group();
    g.name = 'hydrator_market_stall';
    const mat = this._getOrCreateMaterial('stall_solid');
    const addPart = (key, w, h, d, hex, x, y, z) => {
      const mesh = new THREE.Mesh(this._getOrBuildScopedBoxGeometry(key, w, h, d, hex), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { sharedCachedGeometry: true, sharedCachedMaterial: true };
      g.add(mesh);
    };

    addPart('counter', 2.40, 0.88, 0.92, profile.woodHex, 0, 0.44, 0);
    addPart('postFL', 0.14, 2.18, 0.14, profile.woodHex, -1.10, 1.09, 0.38);
    addPart('postFR', 0.14, 2.18, 0.14, profile.woodHex, 1.10, 1.09, 0.38);
    addPart('postBL', 0.14, 2.38, 0.14, profile.woodHex, -1.10, 1.19, -0.38);
    addPart('postBR', 0.14, 2.38, 0.14, profile.woodHex, 1.10, 1.19, -0.38);
    for (let s = 0; s < 4; s += 1) {
      const stripeHex = (s & 1) === 0 ? profile.canopyClothHexA : profile.canopyClothHexB;
      addPart(`awning_${s}`, 0.64, 0.14, 1.46, stripeHex, -0.96 + s * 0.64, 2.26, 0.04);
    }
    addPart('crateA', 0.48, 0.44, 0.48, 0x8c643b, -0.65, 1.10, 0.02);
    addPart('crateB', 0.42, 0.36, 0.42, 0xb8894e, 0.0, 1.06, 0.05);
    addPart('wareC', 0.44, 0.32, 0.38, profile.flowerPalette[seedInt % profile.flowerPalette.length], 0.62, 1.04, 0.02);
    addPart('barrelSide', 0.52, 0.68, 0.52, 0x734f2f, 1.52, 0.34, 0.18);
    g.userData.vertexCount = 13 * 24;
    return g;
  }

  _buildMicroVoxelPlazaWellOrFountain(profile) {
    const g = new THREE.Group();
    g.name = 'hydrator_plaza_well';
    const mat = this._getOrCreateMaterial('well_solid');
    const addPart = (key, w, h, d, hex, x, y, z) => {
      const mesh = new THREE.Mesh(this._getOrBuildScopedBoxGeometry(key, w, h, d, hex), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { sharedCachedGeometry: true, sharedCachedMaterial: true };
      g.add(mesh);
    };
    addPart('stepBase', 2.60, 0.22, 2.60, profile.stoneHex, 0, 0.11, 0);
    addPart('curbN', 1.84, 0.72, 0.28, profile.stoneHex, 0, 0.58, -0.78);
    addPart('curbS', 1.84, 0.72, 0.28, profile.stoneHex, 0, 0.58, 0.78);
    addPart('curbW', 0.28, 0.72, 1.28, profile.stoneHex, -0.78, 0.58, 0);
    addPart('curbE', 0.28, 0.72, 1.28, profile.stoneHex, 0.78, 0.58, 0);
    addPart('water', 1.28, 0.46, 1.28, 0x2d8fb8, 0, 0.45, 0);
    addPart('pillarW', 0.18, 1.65, 0.18, profile.woodHex, -0.76, 1.75, 0);
    addPart('pillarE', 0.18, 1.65, 0.18, profile.woodHex, 0.76, 1.75, 0);
    addPart('roof', 2.16, 0.34, 1.48, profile.canopyClothHexA, 0, 2.68, 0);
    g.userData.vertexCount = 9 * 24;
    return g;
  }

  _buildMicroVoxelFenceAndBarrelCluster(profile) {
    const g = new THREE.Group();
    g.name = 'hydrator_fence_barrels';
    const mat = this._getOrCreateMaterial('fence_solid');
    const addPart = (key, w, h, d, hex, x, y, z) => {
      const mesh = new THREE.Mesh(this._getOrBuildScopedBoxGeometry(key, w, h, d, hex), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { sharedCachedGeometry: true, sharedCachedMaterial: true };
      g.add(mesh);
    };
    addPart('p0', 0.16, 0.96, 0.16, profile.woodHex, -1.1, 0.48, 0);
    addPart('p1', 0.16, 0.96, 0.16, profile.woodHex, 0.0, 0.48, 0);
    addPart('p2', 0.16, 0.96, 0.16, profile.woodHex, 1.1, 0.48, 0);
    addPart('r0', 2.36, 0.10, 0.08, profile.woodHex, 0, 0.74, 0);
    addPart('r1', 2.36, 0.10, 0.08, profile.woodHex, 0, 0.38, 0);
    addPart('barrel', 0.50, 0.66, 0.50, 0x7a5432, -0.58, 0.33, 0.42);
    addPart('crate', 0.48, 0.48, 0.48, 0x946b42, 0.05, 0.24, 0.44);
    g.userData.vertexCount = 7 * 24;
    return g;
  }

  _buildMicroVoxelGroundFloraCluster(profile, variantSeed = 0) {
    const g = new THREE.Group();
    g.name = 'hydrator_ground_flora_tuft';
    const mat = this._getOrCreateMaterial('ground_tuft_solid');
    const grassHexA = profile.grassPalette[variantSeed % profile.grassPalette.length];
    const grassHexB = profile.grassPalette[(variantSeed + 1) % profile.grassPalette.length];
    const flowerHex = profile.flowerPalette[variantSeed % profile.flowerPalette.length];

    const addPart = (key, w, h, d, hex, x, y, z, rotY = 0) => {
      const mesh = new THREE.Mesh(this._getOrBuildScopedBoxGeometry(key, w, h, d, hex), mat);
      mesh.position.set(x, y, z);
      mesh.rotation.y = rotY;
      mesh.castShadow = false;
      mesh.receiveShadow = true;
      mesh.userData = { sharedCachedGeometry: true, sharedCachedMaterial: true };
      g.add(mesh);
    };

    addPart('blade0', 0.08, 0.30, 0.08, grassHexA, -0.18, 0.15, -0.10, 0.2);
    addPart('blade1', 0.08, 0.38, 0.08, grassHexB, 0.04, 0.19, 0.06, 0.5);
    addPart('blade2', 0.08, 0.26, 0.08, grassHexA, 0.22, 0.13, -0.14, -0.3);
    addPart('blade3', 0.08, 0.34, 0.08, grassHexB, -0.08, 0.17, 0.22, 0.7);
    addPart('blade4', 0.08, 0.24, 0.08, grassHexA, 0.26, 0.12, 0.18, 0.1);
    addPart('bloom0', 0.12, 0.12, 0.12, flowerHex, 0.04, 0.40, 0.06, 0.3);
    if ((variantSeed & 1) === 0) {
      addPart('bloom1', 0.11, 0.11, 0.11, flowerHex, -0.08, 0.36, 0.22, 0.6);
    }
    if ((variantSeed % 3) === 0) {
      addPart('pebble', 0.26, 0.14, 0.22, profile.stoneHex, -0.26, 0.07, 0.16, 0.4);
    }
    g.userData.vertexCount = g.children.length * 24;
    return g;
  }

  _buildMicroVoxelTreeFallback(profile, variantSeed = 0) {
    const g = new THREE.Group();
    g.name = 'hydrator_layered_tree';
    const mat = this._getOrCreateMaterial('tree_fallback_solid');
    const leafA = profile.grassPalette[0];
    const leafB = profile.grassPalette[1];
    const leafC = profile.grassPalette[2];
    const blossom = profile.flowerPalette[variantSeed % profile.flowerPalette.length];

    const addPart = (key, w, h, d, hex, x, y, z) => {
      const mesh = new THREE.Mesh(this._getOrBuildScopedBoxGeometry(key, w, h, d, hex), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { sharedCachedGeometry: true, sharedCachedMaterial: true };
      g.add(mesh);
    };

    addPart('trunkBase', 0.62, 0.90, 0.62, profile.woodHex, 0, 0.45, 0);
    addPart('trunkMid', 0.46, 2.20, 0.46, profile.woodHex, 0.06, 1.95, -0.04);
    addPart('canopyLow', 3.10, 1.05, 2.95, leafA, 0, 3.15, 0);
    addPart('canopyMid', 2.65, 1.10, 2.55, leafB, 0.18, 4.05, -0.12);
    addPart('canopyTop', 1.85, 0.92, 1.80, leafC, -0.10, 4.88, 0.08);
    if ((variantSeed & 1) === 0) {
      addPart('crownAccent', 0.75, 0.42, 0.75, blossom, 0.45, 4.45, 0.42);
    }
    g.userData.vertexCount = g.children.length * 24;
    return g;
  }

  _buildMicroVoxelTownspersonFallback(profile, variantSeed = 0) {
    const g = new THREE.Group();
    g.name = 'hydrator_townsperson_fallback';
    const mat = this._getOrCreateMaterial('npc_fallback_solid');
    const tunicHex = (variantSeed & 1) === 0 ? profile.canopyClothHexA : profile.woodHex;
    const cloakHex = profile.canopyClothHexB;
    const skinHex = 0xe8c39e;

    const addPart = (key, w, h, d, hex, x, y, z) => {
      const mesh = new THREE.Mesh(this._getOrBuildScopedBoxGeometry(key, w, h, d, hex), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { sharedCachedGeometry: true, sharedCachedMaterial: true };
      g.add(mesh);
    };

    addPart('legs', 0.34, 0.68, 0.22, 0x3b3530, 0, 0.34, 0);
    addPart('torso', 0.44, 0.62, 0.26, tunicHex, 0, 0.98, 0);
    addPart('cloak', 0.48, 0.74, 0.10, cloakHex, 0, 0.90, -0.16);
    addPart('head', 0.30, 0.32, 0.30, skinHex, 0, 1.46, 0);
    addPart('hair', 0.32, 0.14, 0.32, 0x4a3525, 0, 1.63, -0.02);
    g.userData.vertexCount = 5 * 24;
    return g;
  }

  _buildMicroVoxelCottageFallback(profile, variantSeed = 0) {
    const g = new THREE.Group();
    g.name = 'hydrator_cultural_house_fallback';
    const mat = this._getOrCreateMaterial('house_fallback_solid');
    const matGlow = this._getOrCreateMaterial('house_window_glow', {
      emissiveHex: profile.lanternGlowHex,
      emissiveIntensity: 0.9,
    });
    const addPart = (key, w, h, d, hex, x, y, z, m = mat) => {
      const mesh = new THREE.Mesh(this._getOrBuildScopedBoxGeometry(key, w, h, d, hex), m);
      mesh.position.set(x, y, z);
      mesh.castShadow = m === mat;
      mesh.receiveShadow = true;
      mesh.userData = { sharedCachedGeometry: true, sharedCachedMaterial: true };
      g.add(mesh);
    };

    const roofHex = (variantSeed & 1) === 0 ? profile.canopyClothHexA : profile.woodHex;
    addPart('plinth', 6.8, 1.2, 5.8, profile.stoneHex, 0, 0.6, 0);
    addPart('walls', 6.2, 3.2, 5.2, profile.canopyClothHexB, 0, 2.8, 0);
    addPart('beamL', 0.26, 3.25, 0.26, profile.woodHex, -3.02, 2.8, 2.52);
    addPart('beamR', 0.26, 3.25, 0.26, profile.woodHex, 3.02, 2.8, 2.52);
    addPart('roofLow', 7.2, 0.85, 6.2, roofHex, 0, 4.75, 0);
    addPart('roofMid', 5.4, 0.85, 5.8, roofHex, 0, 5.55, 0);
    addPart('roofRidge', 3.2, 0.72, 5.6, roofHex, 0, 6.28, 0);
    addPart('door', 1.05, 2.05, 0.18, profile.woodHex, 0, 2.22, 2.62);
    addPart('winL', 0.76, 0.82, 0.16, profile.lanternGlowHex, -1.75, 2.85, 2.62, matGlow);
    addPart('winR', 0.76, 0.82, 0.16, profile.lanternGlowHex, 1.75, 2.85, 2.62, matGlow);
    g.userData.vertexCount = 10 * 24;
    return g;
  }

  /* ==========================================================================
   * L0 Hub Detection, Full Exclusion Box Collector & Masterplan Normalization
   * ========================================================================== */

  _resolveL0HubMatch(worldPos, context = {}) {
    const px = Number(worldPos?.x ?? 0);
    const pz = Number(worldPos?.z ?? 0);
    const py = Number(worldPos?.y ?? 5.5);

    const macroGraph = context.macroGraph || this.worldDirector?.macroGraph || null;
    let canonicalHubId =
      resolveCanonicalHubId(context.hubId || context.settlementId || context.id || '') ||
      (context.isGrandFreeport || String(context.settlementId || '').includes('greysail')
        ? 'hub_grand_freeport'
        : null);

    let matchedOrigin = null;

    if (context.hubOrigin && Number.isFinite(Number(context.hubOrigin.x)) && Number.isFinite(Number(context.hubOrigin.z))) {
      matchedOrigin = {
        x: Number(context.hubOrigin.x),
        y: Number(context.hubOrigin.y ?? py),
        z: Number(context.hubOrigin.z),
      };
    } else if (
      canonicalHubId === 'hub_grand_freeport' &&
      context.freeportOrigin &&
      Number.isFinite(Number(context.freeportOrigin.x)) &&
      Number.isFinite(Number(context.freeportOrigin.z))
    ) {
      matchedOrigin = {
        x: Number(context.freeportOrigin.x),
        y: Number(context.freeportOrigin.y ?? py),
        z: Number(context.freeportOrigin.z),
      };
    }

    // Check macroGraph for exact L0 hub anchor coordinates or proximity (< 142m Freeport / < 104m Capitals)
    if (macroGraph) {
      const l0Candidates = [];
      for (const e of macroGraph.neutralFactionEnclaves || []) {
        const hid = resolveCanonicalHubId(e?.hubId || e?.canonicalHubId || e?.id || e?.enclaveId);
        if (hid) {
          l0Candidates.push({
            hubId: hid,
            x: Number(e.x ?? e.center?.x),
            y: Number(e.y ?? e.baseY ?? py),
            z: Number(e.z ?? e.center?.z),
            reachM: hid === 'hub_grand_freeport' ? 142.0 : 104.0,
          });
        }
      }
      for (const s of macroGraph.macroSettlementPlacements || []) {
        const hid = resolveCanonicalHubId(s?.hubId || s?.canonicalHubId || s?.id);
        if (hid) {
          l0Candidates.push({
            hubId: hid,
            x: Number(s.worldPos?.x ?? s.x),
            y: Number(s.worldPos?.y ?? s.y ?? py),
            z: Number(s.worldPos?.z ?? s.z),
            reachM: hid === 'hub_grand_freeport' ? 142.0 : 104.0,
          });
        }
      }

      if (canonicalHubId && !matchedOrigin) {
        const exact = l0Candidates.find((c) => c.hubId === canonicalHubId);
        if (exact && Number.isFinite(exact.x) && Number.isFinite(exact.z)) {
          matchedOrigin = { x: exact.x, y: exact.y, z: exact.z };
        }
      }

      if (!canonicalHubId) {
        let best = null;
        let bestDist = Infinity;
        for (const c of l0Candidates) {
          if (!Number.isFinite(c.x) || !Number.isFinite(c.z)) continue;
          const d = Math.hypot(px - c.x, pz - c.z);
          if (d < c.reachM && d < bestDist) {
            bestDist = d;
            best = c;
          }
        }
        if (best) {
          canonicalHubId = best.hubId;
          matchedOrigin = { x: best.x, y: best.y, z: best.z };
        }
      }
    }

    if (!canonicalHubId) {
      return null;
    }

    if (!matchedOrigin) {
      const ox = Number(context.plazaCenterX ?? context.settlementCenterX ?? px);
      const oz = Number(context.plazaCenterZ ?? context.settlementCenterZ ?? pz);
      matchedOrigin = { x: ox, y: this._sampleGroundY(ox, oz, py), z: oz };
    } else {
      matchedOrigin.y = this._sampleGroundY(matchedOrigin.x, matchedOrigin.z, matchedOrigin.y);
    }

    return {
      canonicalHubId,
      hubOrigin: matchedOrigin,
    };
  }

  _resolveDistrictIdForHub(canonicalHubId, hubOrigin, px, pz, explicitDistrictId = null) {
    if (explicitDistrictId) return explicitDistrictId;
    const anchor = GRAND_HUB_ANCHORS[canonicalHubId];
    if (!anchor || !Array.isArray(anchor.districts)) return null;
    const lx = px - hubOrigin.x;
    const lz = pz - hubOrigin.z;
    for (const d of anchor.districts) {
      const b = d.bounds || d.localBounds;
      if (b && lx >= b.minX && lx <= b.maxX && lz >= b.minZ && lz <= b.maxZ) {
        return d.districtId;
      }
    }
    for (const d of anchor.districts) {
      const b = d.bounds || d.localBounds;
      if (b && lx >= b.minX - 18 && lx <= b.maxX + 18 && lz >= b.minZ - 18 && lz <= b.maxZ + 18) {
        return d.districtId;
      }
    }
    return anchor.districts[0]?.districtId || null;
  }

  _resolveZoneDescriptor(worldPos, context = {}) {
    const px = Number(worldPos?.x ?? 0);
    const pz = Number(worldPos?.z ?? 0);

    const l0Match = this._resolveL0HubMatch(worldPos, context);
    if (l0Match) {
      const { canonicalHubId, hubOrigin } = l0Match;
      const profile = resolveCulturalHydrationProfile({
        ...context,
        hubId: canonicalHubId,
        settlementId: canonicalHubId,
        isGrandFreeport: canonicalHubId === 'hub_grand_freeport',
      });
      const districtId = this._resolveDistrictIdForHub(
        canonicalHubId,
        hubOrigin,
        px,
        pz,
        context.districtId || null
      );
      return {
        zoneKey: `hub_masterplan_${canonicalHubId}`,
        isL0Masterplan: true,
        canonicalHubId,
        hubOrigin,
        profile,
        districtId,
        isGrandFreeport: canonicalHubId === 'hub_grand_freeport',
        anchorX: hubOrigin.x,
        anchorZ: hubOrigin.z,
        playerX: px,
        playerZ: pz,
      };
    }

    const centerX = Number(context.plazaCenterX ?? context.settlementCenterX ?? px);
    const centerZ = Number(context.plazaCenterZ ?? context.settlementCenterZ ?? pz);
    const profile = resolveCulturalHydrationProfile(context);
    const anchorKey = context.settlementId
      ? `settlement:${context.settlementId}`
      : `cell:${Math.round(centerX / 64)}_${Math.round(centerZ / 64)}:${profile.profileId}`;

    return {
      zoneKey: anchorKey,
      isL0Masterplan: false,
      canonicalHubId: null,
      hubOrigin: null,
      profile,
      districtId: context.districtId || null,
      isGrandFreeport: false,
      anchorX: centerX,
      anchorZ: centerZ,
      playerX: px,
      playerZ: pz,
    };
  }

  /**
   * Full Exclusion Box Collector merging OBBs, AABBs, protected polygons, and road corridors from:
   *   1. kingdomDirector non-L0 settlement buildings & plazas
   *   2. neutralEnclaveDirector non-L0 enclave structures
   *   3. HubTopology / GRAND_HUB_ANCHORS protectedZones
   *   4. Trunk road / avenue corridors (context.roadSegments / macroGraph.roadSegments / macroGraph.roads)
   *   5. Already-placed PackWorldHydrator building OBBs across active zones
   */
  _collectPackHydratorExclusionBoxes(cx, cz, radiusM = this.hydrationRadiusM, context = {}) {
    const obbs = [];
    const boxes = [];
    const roadSegments = [];
    const protectedPolygons = [];
    const reachM = Math.max(30, Number(radiusM) || 60) + 28.0;
    const excludeZoneKey = context.excludeZoneKey || null;

    const seenBoxKeys = new Set();
    const pushBoxOrObb = (raw, defaultId, kind = 'external_structure') => {
      if (!raw) return;
      if (raw.worldCx !== undefined && raw.hx !== undefined && raw.ux !== undefined) {
        const key = `obb:${raw.worldCx.toFixed(2)}:${raw.worldCz.toFixed(2)}:${raw.hx.toFixed(2)}:${raw.hz.toFixed(2)}`;
        if (seenBoxKeys.has(key)) return;
        if (Math.hypot(raw.worldCx - cx, raw.worldCz - cz) <= reachM + raw.boundingRadius) {
          seenBoxKeys.add(key);
          obbs.push(raw);
          boxes.push(raw.aabb || raw);
        }
        return;
      }
      if (
        typeof raw.minX === 'number' &&
        typeof raw.maxX === 'number' &&
        typeof raw.minZ === 'number' &&
        typeof raw.maxZ === 'number'
      ) {
        const bcx = (raw.minX + raw.maxX) * 0.5;
        const bcz = (raw.minZ + raw.maxZ) * 0.5;
        const br = Math.hypot(raw.maxX - raw.minX, raw.maxZ - raw.minZ) * 0.5;
        const key = `aabb:${raw.minX.toFixed(2)}:${raw.maxX.toFixed(2)}:${raw.minZ.toFixed(2)}:${raw.maxZ.toFixed(2)}`;
        if (!seenBoxKeys.has(key) && Math.hypot(bcx - cx, bcz - cz) <= reachM + br) {
          const obb = createObbFromAabb2D(raw, raw.id || defaultId, kind);
          if (obb) {
            seenBoxKeys.add(key);
            obbs.push(obb);
            boxes.push(obb.aabb);
          }
        }
      } else if (typeof raw.x === 'number' && typeof raw.z === 'number') {
        const r = Math.max(0.5, Number(raw.r ?? raw.radius ?? 3.5));
        if (Math.hypot(raw.x - cx, raw.z - cz) <= reachM + r) {
          const aabb = { minX: raw.x - r, maxX: raw.x + r, minZ: raw.z - r, maxZ: raw.z + r };
          const obb = createObbFromAabb2D(aabb, raw.id || defaultId, kind);
          if (obb) {
            obbs.push(obb);
            boxes.push(aabb);
          }
        }
      }
    };

    // 1. Custom callback exclusion boxes (if supplied)
    if (this._getExclusionBoxesFn) {
      const ext = this._getExclusionBoxesFn(cx, cz, radiusM) || [];
      for (let i = 0; i < ext.length; i += 1) {
        pushBoxOrObb(ext[i], `cb_excl_${i}`, 'callback_exclusion');
      }
    }

    // 2. kingdomDirector non-L0 settlement buildings & plazas
    const kd = context.kingdomDirector || this.worldDirector?.kingdomDirector || null;
    if (kd && Array.isArray(kd.settlements)) {
      for (const s of kd.settlements) {
        if (!s || !s.worldPos) continue;
        if (resolveCanonicalHubId(s.id || s.hubId)) continue; // L0 hubs belong to FixedHubSitePlans
        if (Math.hypot(s.worldPos.x - cx, s.worldPos.z - cz) > reachM + (s.footprintRadius || 54)) continue;
        const sBoxes = Array.isArray(s.worldExclusionBoxes) ? s.worldExclusionBoxes : [];
        for (let i = 0; i < sBoxes.length; i += 1) {
          pushBoxOrObb(sBoxes[i], `kd_${s.id}_${i}`, 'kingdom_building');
        }
      }
    }

    // 3. neutralEnclaveDirector non-L0 enclave structures
    const ned = context.neutralEnclaveDirector || this.worldDirector?.neutralEnclaveDirector || null;
    if (ned && Array.isArray(ned.enclaves)) {
      for (const enc of ned.enclaves) {
        if (!enc || enc.isSuppressedByL0Masterplan) continue;
        if (resolveCanonicalHubId(enc.enclaveId || enc.id)) continue;
        if (Math.hypot(enc.x - cx, enc.z - cz) > reachM + (enc.outskirtsRadiusM || 36)) continue;
        const eBoxes = Array.isArray(enc.exclusionBoxes) ? enc.exclusionBoxes : [];
        for (let i = 0; i < eBoxes.length; i += 1) {
          pushBoxOrObb(eBoxes[i], `ned_${enc.enclaveId}_${i}`, 'neutral_enclave_building');
        }
      }
    }

    // 4. HubTopology / GRAND_HUB_ANCHORS protectedZones & road corridors from macroGraph
    const macroGraph = context.macroGraph || this.worldDirector?.macroGraph || null;
    if (macroGraph) {
      const hubOrigins = [];
      for (const e of macroGraph.neutralFactionEnclaves || []) {
        const hid = resolveCanonicalHubId(e?.hubId || e?.id || e?.enclaveId);
        if (hid) hubOrigins.push({ hubId: hid, x: Number(e.x), z: Number(e.z) });
      }
      for (const s of macroGraph.macroSettlementPlacements || []) {
        const hid = resolveCanonicalHubId(s?.id || s?.hubId);
        if (hid) hubOrigins.push({ hubId: hid, x: Number(s.x), z: Number(s.z) });
      }
      for (const ho of hubOrigins) {
        if (context.activeL0HubId === ho.hubId) continue;
        const anchor = GRAND_HUB_ANCHORS[ho.hubId];
        if (!anchor || Math.hypot(ho.x - cx, ho.z - cz) > reachM + 160) continue;
        const margin = Number(anchor.proceduralBuildingExclusionMarginM) || 14;
        for (const pz of anchor.protectedZones || []) {
          const poly = (pz.polygon || []).map((pt) => ({ x: ho.x + pt.x, z: ho.z + pt.z }));
          if (poly.length >= 3) {
            protectedPolygons.push({ hubId: ho.hubId, zoneId: pz.zoneId, margin, vertices: poly });
          }
        }
      }
    }

    const rawRoadSegs =
      context.roadSegments ||
      macroGraph?.roadSegments ||
      null;
    if (Array.isArray(rawRoadSegs)) {
      for (let i = 0; i < rawRoadSegs.length; i += 1) {
        const seg = rawRoadSegs[i];
        const ax = Number(seg.ax ?? seg.from?.x);
        const az = Number(seg.az ?? seg.from?.z);
        const bx = Number(seg.bx ?? seg.to?.x);
        const bz = Number(seg.bz ?? seg.to?.z);
        if (!Number.isFinite(ax) || !Number.isFinite(az) || !Number.isFinite(bx) || !Number.isFinite(bz)) continue;
        const mx = (ax + bx) * 0.5;
        const mz = (az + bz) * 0.5;
        if (Math.hypot(mx - cx, mz - cz) > reachM + 36.0) continue;
        const hw = Math.max(2.0, Number(seg.halfWidth ?? (seg.widthM ? seg.widthM * 0.5 : (seg.fullWidth ? seg.fullWidth * 0.5 : 3.6))));
        roadSegments.push({ ax, az, bx, bz, halfWidth: hw, isBridgeSpan: Boolean(seg.isBridgeSpan), id: seg.id || `road_${i}` });
      }
    } else if (Array.isArray(macroGraph?.roads)) {
      for (const rd of macroGraph.roads) {
        const pts = rd?.polyline || rd?.points || [];
        const hw = Math.max(2.0, Number(rd?.halfWidth ?? (rd?.fullWidth ? rd.fullWidth * 0.5 : 3.6)));
        for (let i = 0; i + 1 < pts.length; i += 1) {
          const ax = Number(pts[i].x);
          const az = Number(pts[i].z);
          const bx = Number(pts[i + 1].x);
          const bz = Number(pts[i + 1].z);
          if (Math.hypot((ax + bx) * 0.5 - cx, (az + bz) * 0.5 - cz) <= reachM + 36.0) {
            roadSegments.push({ ax, az, bx, bz, halfWidth: hw, id: `${rd.id || 'rd'}_${i}` });
          }
        }
      }
    }

    // 5. Already-placed PackWorldHydrator building OBBs
    for (const [zKey, zone] of this._hydratedZones.entries()) {
      if (excludeZoneKey && zKey === excludeZoneKey) continue;
      for (const b of zone.placements.buildings || []) {
        if (b.obb) {
          pushBoxOrObb(b.obb, b.id || b.assetId, 'hydrator_building');
        }
      }
    }

    return Object.assign(boxes, {
      obbs,
      boxes,
      roadSegments,
      protectedPolygons,
    });
  }

  _resolveFixedHubSitePlanSync(canonicalHubId, hubOrigin) {
    if (_fixedHubSitePlansModule && typeof _fixedHubSitePlansModule.resolveWorldFixedHubSitePlan === 'function') {
      try {
        const isSupported =
          typeof _fixedHubSitePlansModule.isFixedHubWithHandcraftedPlan === 'function'
            ? _fixedHubSitePlansModule.isFixedHubWithHandcraftedPlan(canonicalHubId)
            : true;
        if (isSupported) {
          const resolved = _fixedHubSitePlansModule.resolveWorldFixedHubSitePlan(canonicalHubId, hubOrigin);
          if (resolved && typeof resolved === 'object') {
            return { plan: resolved, fromFixedHubModule: true };
          }
        }
      } catch (_err) {
        // Fallback cleanly if concurrent module throws on unexpected args
      }
    }
    return {
      plan: buildFallbackWorldL0SitePlan(canonicalHubId, hubOrigin),
      fromFixedHubModule: false,
    };
  }

  _extractPackIdsFromSitePlan(plan) {
    const ids = new Set(L0_MASTERPLAN_HYDRATION_PACKS);
    const visit = (item) => {
      if (!item || typeof item !== 'object') return;
      if (typeof item.packId === 'string') ids.add(item.packId);
      if (typeof item.racePackId === 'string') ids.add(item.racePackId);
      if (typeof item.garmentPackId === 'string') ids.add(item.garmentPackId);
      if (typeof item.mountPackId === 'string') ids.add(item.mountPackId);
    };
    visit(plan?.centerpiece);
    for (const arr of [
      plan?.buildings,
      plan?.streetTrees,
      plan?.trees,
      plan?.streetFurniture,
      plan?.furniture,
      plan?.props,
      plan?.npcs,
      plan?.onlinePresencePreviewSlots,
      plan?.onlineVisitorSlots,
    ]) {
      if (Array.isArray(arr)) {
        for (const it of arr) visit(it);
      }
    }
    return Array.from(ids);
  }

  _extractPackIdsFromProfile(profile) {
    if (!profile || typeof profile !== 'object') return CORE_WORLD_HYDRATION_PACKS;
    const ids = new Set();
    for (const arr of [
      profile.buildings,
      profile.stallsAndMarkers,
      profile.treesAndFlora,
      profile.npcs,
      COMPACT_PLAZA_ARCHITECTURES,
    ]) {
      if (!Array.isArray(arr)) continue;
      for (const item of arr) {
        if (typeof item?.packId === 'string' && item.packId) {
          ids.add(item.packId);
        }
      }
    }
    return ids.size > 0 ? Array.from(ids) : CORE_WORLD_HYDRATION_PACKS;
  }

  /* ==========================================================================
   * Public Hydration Lifecycle: ensureSceneMounted, primeSpawnPlaza, hydrateAroundWorldPos
   * ========================================================================== */

  ensureSceneMounted(targetScene = this.scene) {
    if (this._disposed || !targetScene || typeof targetScene.add !== 'function') return false;
    this.scene = targetScene;
    if (this.rootGroup.parent !== targetScene) {
      targetScene.add(this.rootGroup);
    }
    return true;
  }

  hydrateAroundWorldPos(worldPos, context = {}, options = {}) {
    if (this._disposed || !worldPos) return null;
    this.ensureSceneMounted(this.scene);
    const px = Number(worldPos.x ?? 0);
    const pz = Number(worldPos.z ?? 0);
    const py = Number(worldPos.y ?? 5.5);

    if (options.pruneDistant !== false) {
      this.pruneDistantZones(px, pz);
    }

    const desc = this._resolveZoneDescriptor(worldPos, context);
    let requiredPacks = CORE_WORLD_HYDRATION_PACKS;
    let resolvedL0PlanInfo = null;

    if (desc.isL0Masterplan) {
      resolvedL0PlanInfo = this._resolveFixedHubSitePlanSync(desc.canonicalHubId, desc.hubOrigin);
      requiredPacks = this._extractPackIdsFromSitePlan(resolvedL0PlanInfo.plan);
    } else {
      requiredPacks = this._extractPackIdsFromProfile(desc.profile);
    }

    const allRequiredPacksReady = requiredPacks.every((id) => this._packEntryMapCache.has(id));
    const existing = this._hydratedZones.get(desc.zoneKey);

    if (existing) {
      const needsFixedPlanUpgrade =
        desc.isL0Masterplan &&
        !existing.fromFixedHubModule &&
        Boolean(resolvedL0PlanInfo?.fromFixedHubModule);

      if (!needsFixedPlanUpgrade && (existing.packBacked || !allRequiredPacksReady)) {
        existing.lastTouchedSec = this._elapsedSec;
        if (desc.districtId) {
          existing.districtId = desc.districtId;
          if (context.districtId) {
            existing.districtViewsTouched.add(context.districtId);
          }
        }
        if ((!existing.packBacked || (desc.isL0Masterplan && !_fixedHubSitePlansModule)) && !existing.upgradeScheduled) {
          this._scheduleAsyncPackUpgrade(desc, { x: px, y: py, z: pz }, context, options);
        }
        return existing;
      }

      this.unloadZone(desc.zoneKey);
    }

    const builtZone = desc.isL0Masterplan
      ? this._buildL0MasterplanZone(
          desc,
          resolvedL0PlanInfo,
          { x: px, y: py, z: pz },
          context,
          options,
          allRequiredPacksReady
        )
      : this._buildOuterProceduralZone(
          desc,
          { x: px, y: py, z: pz },
          context,
          allRequiredPacksReady
        );

    if (desc.isL0Masterplan && context.districtId) {
      builtZone.districtViewsTouched.add(context.districtId);
    }

    this._hydratedZones.set(desc.zoneKey, builtZone);
    this._notifyInteractivePropsRegistry(builtZone,worldPos);

    if (!allRequiredPacksReady || (desc.isL0Masterplan && !builtZone.fromFixedHubModule)) {
      this._scheduleAsyncPackUpgrade(desc, { x: px, y: py, z: pz }, context, options);
    }

    return builtZone;
  }

  async primeSpawnPlaza(worldPos, context = {}, options = {}) {
    if (this._disposed || !worldPos) return null;
    await ensureFixedHubSitePlansModule();
    if (this._disposed) return null;

    const desc = this._resolveZoneDescriptor(worldPos, context);
    if (desc.isL0Masterplan) {
      const planInfo = this._resolveFixedHubSitePlanSync(desc.canonicalHubId, desc.hubOrigin);
      const packIds = this._extractPackIdsFromSitePlan(planInfo.plan);
      await this.preloadPacks(packIds);
    } else {
      await this.preloadPacks(this._extractPackIdsFromProfile(desc.profile));
    }
    if (this._disposed) return null;
    return this.hydrateAroundWorldPos(worldPos, context, options);
  }

  _scheduleAsyncPackUpgrade(desc, worldPos, context, options = {}) {
    const zone = this._hydratedZones.get(desc.zoneKey);
    if (!zone || zone.upgradeScheduled) return;
    zone.upgradeScheduled = true;

    ensureFixedHubSitePlansModule()
      .then((mod) => {
        if (this._disposed) return null;
        if (desc.isL0Masterplan) {
          const planInfo = this._resolveFixedHubSitePlanSync(desc.canonicalHubId, desc.hubOrigin);
          return this.preloadPacks(this._extractPackIdsFromSitePlan(planInfo.plan)).then(() => mod);
        }
        return this.preloadPacks(this._extractPackIdsFromProfile(desc.profile)).then(() => mod);
      })
      .then(() => {
        if (this._disposed) return;
        const current = this._hydratedZones.get(desc.zoneKey);
        if (current!==zone) return;
        const planInfo = desc.isL0Masterplan
          ? this._resolveFixedHubSitePlanSync(desc.canonicalHubId, desc.hubOrigin)
          : null;
        const alreadyComplete =
          current.packBacked && (!desc.isL0Masterplan || current.fromFixedHubModule || !planInfo?.fromFixedHubModule);
        if (alreadyComplete) {
          current.upgradeScheduled = false;
          return;
        }
        const preservedTouches = new Set(current.districtViewsTouched || []);
        const preservedDistrictId = current.districtId;
        this.unloadZone(desc.zoneKey);
        const upgraded = desc.isL0Masterplan
          ? this._buildL0MasterplanZone(desc, planInfo, worldPos, context, options, true)
          : this._buildOuterProceduralZone(desc, worldPos, context, true);
        for (const d of preservedTouches) upgraded.districtViewsTouched.add(d);
        if (preservedDistrictId) upgraded.districtId = preservedDistrictId;
        this._hydratedZones.set(desc.zoneKey, upgraded);
        this._notifyInteractivePropsRegistry(upgraded,worldPos);
      }).catch(error=>{
        if (this._hydratedZones.get(desc.zoneKey)===zone) zone.upgradeScheduled=false;
        if (!this._disposed) this._packFailures.set(desc.zoneKey,error?.message??'UPGRADE_FAILED');
      });
  }

  _notifyInteractivePropsRegistry(zone,focus) {
    this.assetRuntime.mount(zone);
    if (focus) this.assetRuntime.update(focus,this._elapsedSec,this.worldDirector?._hourOfDay??12);
    if (this._onHydratedInteractivePropsChanged) {
      try {
        this._onHydratedInteractivePropsChanged(zone);
      } catch (_e) {
        // Non-fatal listener hook
      }
    }
    if (this.worldDirector && typeof this.worldDirector.registerHydratedInteractiveProps === 'function') {
      try {
        this.worldDirector.registerHydratedInteractiveProps(zone);
      } catch (_e) {
        // Non-fatal director hook
      }
    }
  }

  /* ==========================================================================
   * L0 Fixed Core Hubs ("四城一港") Exclusive Handcrafted Masterplan Materializer
   * ========================================================================== */

  _normalizePlanWorldCoords(item, hubOrigin) {
    if (!item || typeof item !== 'object') return { x: hubOrigin.x, z: hubOrigin.z, yaw: 0, scale: 1 };
    let wx;
    let wz;
    if (item.worldPosition && Number.isFinite(Number(item.worldPosition.x))) {
      wx = Number(item.worldPosition.x);
      wz = Number(item.worldPosition.z);
    } else if (Number.isFinite(Number(item.worldX)) && Number.isFinite(Number(item.worldZ))) {
      wx = Number(item.worldX);
      wz = Number(item.worldZ);
    } else if (Number.isFinite(Number(item.x)) && Number.isFinite(Number(item.z))) {
      wx = Number(item.x);
      wz = Number(item.z);
    } else if (item.position && Number.isFinite(Number(item.position.x)) && Number.isFinite(Number(item.position.z))) {
      wx = Number(item.position.x);
      wz = Number(item.position.z);
    } else if (item.localPosition && Number.isFinite(Number(item.localPosition.x))) {
      wx = hubOrigin.x + Number(item.localPosition.x);
      wz = hubOrigin.z + Number(item.localPosition.z);
    } else {
      wx = hubOrigin.x;
      wz = hubOrigin.z;
    }
    const yaw = Number(
      item.worldYaw ?? item.worldYawRad ?? item.yaw ?? item.yawRad ?? item.facingYaw ?? item.facingYawRad ?? item.rotationY ?? 0
    ) || 0;
    const scale = Math.max(0.1, Number(item.scale ?? 1.0) || 1.0);
    return { x: wx, z: wz, yaw, scale };
  }

  _extractPavingPaletteForHub(canonicalHubId, plan) {
    const base = L0_CULTURAL_PAVING_PALETTES[canonicalHubId] || L0_CULTURAL_PAVING_PALETTES.capital_morningstar_dawncrest;
    const raw = plan?.pavingPalette || plan?.plazaSpec?.pavingPalette || {};
    return {
      primaryHex: parseColorHex(raw.avenuePrimaryHex ?? raw.plazaRingHexA ?? raw.primaryHex ?? raw.primaryStoneHex ?? raw.slabHex ?? raw.baseHex, base.primaryHex),
      secondaryHex: parseColorHex(raw.avenueSecondaryHex ?? raw.secondaryHex ?? raw.inlayHex ?? raw.trimHex, base.secondaryHex),
      curbHex: parseColorHex(raw.curbHex ?? raw.planterStoneHex ?? raw.borderHex ?? raw.rimHex, base.curbHex),
      accentHex: parseColorHex(raw.plazaCompassHex ?? raw.accentHex ?? raw.compassHex ?? raw.inlayAccentHex, base.accentHex),
      compassRayHex: parseColorHex(raw.plazaRingHexB ?? raw.compassRayHex ?? raw.rayHex, base.compassRayHex),
      planterStoneHex: parseColorHex(raw.planterStoneHex ?? raw.curbHex, base.curbHex),
      soilHex: parseColorHex(raw.planterSoilHex ?? raw.soilHex, base.soilHex),
    };
  }

  _extractAvenueSegmentsWorld(plan, hubOrigin) {
    const out = [];
    const rawAvenues = Array.isArray(plan?.avenues) ? plan.avenues : [];
    for (let i = 0; i < rawAvenues.length; i += 1) {
      const av = rawAvenues[i];
      if (!av) continue;
      const widthM = Math.max(3.6, Number(av.widthM ?? av.width ?? 8.5));
      const pts = av.worldPoints || av.points || av.waypoints || av.polyline;
      if (Array.isArray(pts) && pts.length >= 2) {
        const anchors = pts.map(p => this._normalizePlanWorldCoords(p, hubOrigin));
        const path = ribbonPath(anchors, points => new THREE.CatmullRomCurve3(
          points.map(p => new THREE.Vector3(p.x, 0, p.z)), false, 'centripetal'
        ));
        // Both neighbouring strips must use the same normal at a shared section.
        const normals = path.map((p, k) => {
          const a = path[k - 1] || p, b = path[k + 1] || p;
          const len = Math.hypot(b.x - a.x, b.z - a.z) || 1;
          return { x: (b.z - a.z) / len, z: (a.x - b.x) / len };
        });
        for (let k = 0; k + 1 < path.length; k += 1) {
          const p0 = path[k], p1 = path[k + 1];
          if (p0.x === p1.x && p0.z === p1.z) continue;
          out.push({ id: `${av.id || av.avenueId || `ave_${i}`}_${k}`, ax: p0.x, az: p0.z, bx: p1.x, bz: p1.z,
            widthM, startNormal: normals[k], endNormal: normals[k + 1] });
        }
        continue;
      }
      const f = av.worldFrom || av.from || av.start || (Number.isFinite(Number(av.ax)) ? { x: av.ax, z: av.az } : null);
      const t = av.worldTo || av.to || av.end || (Number.isFinite(Number(av.bx)) ? { x: av.bx, z: av.bz } : null);
      if (f && t) {
        const p0 = this._normalizePlanWorldCoords(f, hubOrigin);
        const p1 = this._normalizePlanWorldCoords(t, hubOrigin);
        out.push({ id: av.id || av.avenueId || `ave_${i}`, ax: p0.x, az: p0.z, bx: p1.x, bz: p1.z, widthM });
      }
    }
    return out;
  }

  _buildL0MasterplanZone(desc, planInfo, worldPos, context = {}, options = {}, useLoadedPacks = true) {
    this._zoneSeq += 1;
    const canonicalHubId = desc.canonicalHubId;
    const hubOrigin = desc.hubOrigin;
    const plan = planInfo?.plan || buildFallbackWorldL0SitePlan(canonicalHubId, hubOrigin);
    const profile = desc.profile;
    const baseSeed = hashString32(`${this.seed}:l0:${canonicalHubId}`);
    const fallbackY = Number(hubOrigin.y ?? worldPos.y ?? 5.5);

    const zoneScope = this._rootScope.createChildScope(`zone:${desc.zoneKey}:${this._zoneSeq}`);
    const zoneGroup = new THREE.Group();
    zoneGroup.name = `HydratedL0Masterplan_${canonicalHubId}`;
    this.rootGroup.add(zoneGroup);
    zoneScope.track(zoneGroup, { kind: 'mesh', category: 'l0_masterplan_group' });

    const pavingPalette = this._extractPavingPaletteForHub(canonicalHubId, plan);
    const avenueSegments = this._extractAvenueSegmentsWorld(plan, hubOrigin);

    const plazaRaw = plan.plazaSpec || plan.centralPlaza || plan.plaza || {};
    const plazaCenter = this._normalizePlanWorldCoords(
      plazaRaw.worldCenter || plazaRaw.center || { x: plazaRaw.x ?? hubOrigin.x, z: plazaRaw.z ?? hubOrigin.z },
      hubOrigin
    );
    const rawPlazaR = Number(
      plazaRaw.radiusM ?? plazaRaw.outerRadiusM ?? plazaRaw.radius ?? (plazaRaw.diameterM ? plazaRaw.diameterM * 0.5 : 14.5)
    );
    const plazaRadiusM = rawPlazaR > 23.5 ? rawPlazaR * 0.5 : Math.max(12.0, rawPlazaR || 14.5);

    const placements = {
      buildings: [],
      trees: [],
      props: [],
      lanterns: [],
      stalls: [],
      npcs: [],
      onlineVisitors: [],
      ambientCrowdNpcs: [],
      streetFurniture: [],
      avenues: [],
      accentLights: [],
      groundTufts: [],
    };
    const animatedActors = [];
    const placedBuildingObbs = [];
    const placedPropCircles = [];
    let totalVertices = 0;

    const blending = createZoneBlending({ seed:baseSeed, sample:(x,z) => this._sampleGroundY(x,z,fallbackY) });

    // 1. Render Multi-Ring Inlaid Compass Central Plaza
    const plazaGroup = this._buildMultiRingInlaidCompassPlaza(
      plazaCenter.x,
      plazaCenter.z,
      plazaRadiusM,
      pavingPalette,
      fallbackY
    );
    zoneGroup.add(plazaGroup);
    totalVertices += Number(plazaGroup.userData.vertexCount || 0);

    // 2. Render Curbed Cultural Stone Avenues
    const avenueCorridors = [];
    for (let i = 0; i < avenueSegments.length; i += 1) {
      const av = avenueSegments[i];
      const hw = Math.max(2.0, av.widthM * 0.5);
      avenueCorridors.push({ id: av.id, ax: av.ax, az: av.az, bx: av.bx, bz: av.bz, halfWidth: hw });
      placements.avenues.push({ ...av, halfWidth: hw });
    }

    // Helper to resolve minimal outward nudge ONLY if a building OBB violates >= 3.0m clearance or overlaps an avenue
    const solveCleanL0BuildingPose = (rawX, rawZ, yaw, scale, localBounds, isCenterpiece, idLabel) => {
      let wx = rawX;
      let wz = rawZ;
      let obb = createRotatedObb2D({
        cx: wx,
        cz: wz,
        localBounds,
        yawRad: yaw,
        scale,
        id: idLabel,
        kind: isCenterpiece ? 'centerpiece_monument' : 'building',
      });
      if (isCenterpiece) return { wx, wz, obb };

      for (let iter = 0; iter < 18; iter += 1) {
        let moved = false;
        for (let b = 0; b < placedBuildingObbs.length; b += 1) {
          const other = placedBuildingObbs[b];
          const gap = obbEdgeDistance2D(obb, other);
          if (gap < MIN_BUILDING_OBB_CLEARANCE_M + 0.06) {
            let pushX = obb.worldCx - other.worldCx;
            let pushZ = obb.worldCz - other.worldCz;
            const len = Math.hypot(pushX, pushZ);
            if (len < 1e-4) {
              pushX = 1;
              pushZ = 0;
            } else {
              pushX /= len;
              pushZ /= len;
            }
            const step = (MIN_BUILDING_OBB_CLEARANCE_M + 0.12 - gap) * 1.02;
            wx += pushX * step;
            wz += pushZ * step;
            moved = true;
            obb = createRotatedObb2D({
              cx: wx,
              cz: wz,
              localBounds,
              yawRad: yaw,
              scale,
              id: idLabel,
              kind: 'building',
            });
          }
        }
        for (let r = 0; r < avenueCorridors.length; r += 1) {
          const av = avenueCorridors[r];
          if (doesObbOverlapSegmentCorridor2D(obb, av.ax, av.az, av.bx, av.bz, av.halfWidth)) {
            const dist = segmentToObbDistance2D(obb, av.ax, av.az, av.bx, av.bz);
            const vx = av.bx - av.ax;
            const vz = av.bz - av.az;
            const vLenSq = Math.max(1e-6, vx * vx + vz * vz);
            const t = Math.max(0, Math.min(1, ((obb.worldCx - av.ax) * vx + (obb.worldCz - av.az) * vz) / vLenSq));
            let nx = obb.worldCx - (av.ax + vx * t);
            let nz = obb.worldCz - (av.az + vz * t);
            const nLen = Math.hypot(nx, nz);
            if (nLen < 1e-4) {
              nx = -vz / Math.sqrt(vLenSq);
              nz = vx / Math.sqrt(vLenSq);
            } else {
              nx /= nLen;
              nz /= nLen;
            }
            const step = Math.max(0.45, av.halfWidth + 0.28 - dist);
            wx += nx * step;
            wz += nz * step;
            moved = true;
            obb = createRotatedObb2D({
              cx: wx,
              cz: wz,
              localBounds,
              yawRad: yaw,
              scale,
              id: idLabel,
              kind: 'building',
            });
          }
        }
        if (!moved) break;
      }
      return { wx, wz, obb };
    };

    // 3. Place Centerpiece Monument + All Handcrafted Masterplan Buildings
    const buildingQueue = [];
    const seenBuildingKeys = new Set();
    if (plan.centerpiece) {
      buildingQueue.push({ item: plan.centerpiece, isCenterpiece: true });
      const cpCoords = this._normalizePlanWorldCoords(plan.centerpiece, hubOrigin);
      seenBuildingKeys.add(
        `${plan.centerpiece.id || ''}::${plan.centerpiece.assetId || ''}::${Math.round(cpCoords.x)}::${Math.round(cpCoords.z)}`
      );
    }
    for (const b of plan.buildings || []) {
      if (!b) continue;
      const bCoords = this._normalizePlanWorldCoords(b, hubOrigin);
      const dedupKey = `${b.id || ''}::${b.assetId || ''}::${Math.round(bCoords.x)}::${Math.round(bCoords.z)}`;
      if (seenBuildingKeys.has(dedupKey)) continue;
      seenBuildingKeys.add(dedupKey);
      buildingQueue.push({ item: b, isCenterpiece: Boolean(b.isCenterpiece) });
    }

    let centerpieceWorldPos = { x: plazaCenter.x, y: fallbackY, z: plazaCenter.z };

    for (let bIdx = 0; bIdx < buildingQueue.length; bIdx += 1) {
      const { item, isCenterpiece } = buildingQueue[bIdx];
      const packId = item.packId || 'pack_c9_grand_capital_core_plazas';
      const assetId = item.assetId || item.entryId || item.id;
      const coords = this._normalizePlanWorldCoords(item, hubOrigin);
      const placementId = item.placementId || item.id || `${assetId}_${bIdx}`;

      const entry = this._lookupPackEntrySync(packId, assetId);
      const needsSpatialPose = Boolean(
        useLoadedPacks && entry && this._getSpatialEvidence() &&
        (hasArchitecture(entry) || this._entryHasFixtureDeclaration(entry))
      );
      let prePlacement = null;
      if (needsSpatialPose) {
        const preBounds = this._tryEntryLocalBounds(entry);
        if (preBounds) {
          const preSolved = solveCleanL0BuildingPose(
            coords.x,
            coords.z,
            coords.yaw,
            coords.scale,
            preBounds,
            isCenterpiece,
            item.id || `${assetId}_${bIdx}`
          );
          const preY = this._previewGroundedFloorY(preSolved.obb, assetId, !isCenterpiece, fallbackY);
          prePlacement = {
            x: preSolved.wx,
            y: preY,
            z: preSolved.wz,
            yaw: coords.yaw,
            scale: coords.scale,
            domainId: SpatialDomainId.OVERWORLD,
            floorId: Number.isSafeInteger(item.floorId) ? item.floorId : 0,
            placementId,
            ownerId: placementId,
            hostId: placementId,
          };
        } else {
          const preY = this._sampleGroundY(coords.x, coords.z, fallbackY);
          prePlacement = {
            x: coords.x,
            y: preY,
            z: coords.z,
            yaw: coords.yaw,
            scale: coords.scale,
            domainId: SpatialDomainId.OVERWORLD,
            floorId: Number.isSafeInteger(item.floorId) ? item.floorId : 0,
            placementId,
            ownerId: placementId,
            hostId: placementId,
          };
        }
      }
      const l0BuildBase = {
        streamShell: true,
        placementId,
        regionId: desc.zoneKey,
        scale: coords.scale,
        layoutOverrides: item.layoutOverrides,
        seed: baseSeed + bIdx * 17,
        polityId: profile.polityKey,
        isMonumentCenterpiece: isCenterpiece,
      };
      let packObj = useLoadedPacks
        ? this._instantiatePackAssetSync(packId, assetId, prePlacement ? { ...l0BuildBase, placement: prePlacement } : l0BuildBase)
        : null;
      if (entry && (hasArchitecture(entry) || this._entryHasFixtureDeclaration(entry)) && !packObj) continue;
      let bldObj = packObj || this._buildMicroVoxelCottageFallback(profile, bIdx);
      const localBounds = extractRealEntryLocalBounds(entry, bldObj);

      const solved = solveCleanL0BuildingPose(
        coords.x,
        coords.z,
        coords.yaw,
        coords.scale,
        localBounds,
        isCenterpiece,
        item.id || `${assetId}_${bIdx}`
      );
      if (prePlacement && packObj) {
        const previewFinalY = this._previewGroundedFloorY(solved.obb, assetId, !isCenterpiece, fallbackY);
        const poseMoved =
          Math.abs(solved.wx - prePlacement.x) > 1e-3 ||
          Math.abs(solved.wz - prePlacement.z) > 1e-3 ||
          Math.abs(previewFinalY - prePlacement.y) > 1e-3;
        if (poseMoved) {
          const fixtures = packObj.userData?.interiorMeta?.fixtures;
          const fixtureGaps = packObj.userData?.interiorMeta?.fixtureGaps;
          const hasWorldSweepDep =
            Boolean(packObj.userData?.spatialEvidence) ||
            this._entryHasFixtureDeclaration(entry) ||
            (Array.isArray(fixtures?.articulations) && fixtures.articulations.length > 0) ||
            (Array.isArray(fixtures?.actuators) && fixtures.actuators.length > 0) ||
            (Array.isArray(fixtureGaps) && fixtureGaps.length > 0);
          if (hasWorldSweepDep) {
            const reverified = this._instantiatePackAssetSync(packId, assetId, {
              ...l0BuildBase,
              placement: {
                ...prePlacement,
                x: solved.wx,
                y: previewFinalY,
                z: solved.wz,
              },
            });
            if (!reverified) continue;
            packObj = reverified;
            bldObj = reverified;
          }
        }
      }
      const wy = blending.ground(solved.obb, assetId, !isCenterpiece);
      const obb = createRotatedObb2D({
        cx: solved.wx,
        cz: solved.wz,
        localBounds,
        yawRad: coords.yaw,
        scale: coords.scale,
        id: item.id || `${assetId}_${bIdx}`,
        kind: isCenterpiece ? 'centerpiece_monument' : 'building',
        baseY: wy,
      });

      bldObj.position.set(solved.wx, wy, solved.wz);
      bldObj.rotation.y = coords.yaw;
      if (coords.scale !== 1) {
        bldObj.scale.multiplyScalar(coords.scale);
      }

      const buildingMeta = bldObj.userData.buildingMeta || entry?.buildingMeta || item.buildingMeta || null;
      const rooms = bldObj.userData.interiorMeta?.layout?.rooms ?? buildingMeta?.rooms ?? entry?.rooms ?? item.rooms ?? [];
      const portals = buildingMeta?.portals || entry?.portals || [];
      const interactionSockets = entry?.interactionSockets || item.interactionSockets || [];
      const furnishingMeta = entry?.furnishingMeta || item.furnishingMeta || null;
      const interiorRoomType = item.interiorRoomType || buildingMeta?.buildingRole || null;
      const interiorRoomPresetId = item.interiorRoomPresetId || null;

      bldObj.userData = {
        ...bldObj.userData,
        placementId,
        hydratorZoneKey: desc.zoneKey,
        hydratorCategory: isCenterpiece ? 'centerpiece_monument' : 'l0_masterplan_building',
        hubId: canonicalHubId,
        districtId: item.districtId || desc.districtId || null,
        role: item.role || null,
        interiorRoomType,
        interiorRoomPresetId,
        assetId: packObj ? (entry?.assetId || entry?.id || assetId) : 'micro_voxel_cultural_house',
        packId: packObj ? packId : 'procedural_micro_voxel',
        obb,
        localBounds,
        buildingMeta,
        rooms,
        portals,
        interactionSockets,
        furnishingMeta,
      };

      zoneGroup.add(bldObj);
      totalVertices += Number(bldObj.userData?.vertexCount || 240);
      placedBuildingObbs.push(obb);

      if (isCenterpiece) {
        centerpieceWorldPos = { x: solved.wx, y: wy, z: solved.wz };
      }

      placements.buildings.push({
        id: placementId,
        interiorMeta:bldObj.userData.interiorMeta,
        shellSpec:bldObj.userData.shellSpec,
        placementId,
        role: item.role || null,
        interiorRoomType,
        interiorRoomPresetId,
        x: Number(solved.wx.toFixed(2)),
        y: Number(wy.toFixed(2)),
        z: Number(solved.wz.toFixed(2)),
        yaw: Number(coords.yaw.toFixed(4)),
        scale: coords.scale,
        radius: Number(obb.boundingRadius.toFixed(2)),
        obb,
        localBounds,
        category: isCenterpiece ? 'centerpiece_monument' : 'cultural_building',
        isCenterpiece,
        hubId: canonicalHubId,
        districtId: item.districtId || null,
        assetId: packObj ? (entry?.assetId || entry?.id || assetId) : 'micro_voxel_cultural_house',
        packId: packObj ? packId : 'procedural_micro_voxel',
        buildingMeta,
        rooms,
        portals,
        interactionSockets,
        furnishingMeta,
        packBacked: Boolean(packObj),
      });
    }

    // 4. Warm Monument & Statue Accent Lighting (accentLights[])
    const rawLights = Array.isArray(plan.accentLights) && plan.accentLights.length > 0
      ? plan.accentLights
      : [
          { x: centerpieceWorldPos.x, z: centerpieceWorldPos.z + 4.8, heightOffsetY: 3.4, colorHex: 0xffba66, intensity: 1.55, distanceM: 26 },
          { x: centerpieceWorldPos.x - 4.5, z: centerpieceWorldPos.z - 3.8, heightOffsetY: 3.2, colorHex: 0xffa94d, intensity: 1.35, distanceM: 24 },
          { x: centerpieceWorldPos.x + 4.5, z: centerpieceWorldPos.z - 3.8, heightOffsetY: 3.2, colorHex: 0xffa94d, intensity: 1.35, distanceM: 24 },
        ];
    for (let lIdx = 0; lIdx < rawLights.length; lIdx += 1) {
      const lSpec = rawLights[lIdx];
      const lCoords = this._normalizePlanWorldCoords(lSpec, hubOrigin);
      const groundY = this._sampleGroundY(lCoords.x, lCoords.z, centerpieceWorldPos.y);
      const ly = Number.isFinite(Number(lSpec.y)) && Number(lSpec.y) > groundY + 0.5
        ? Number(lSpec.y)
        : groundY + Number(lSpec.heightOffsetY ?? lSpec.offsetY ?? 3.2);
      const colorHex = parseColorHex(lSpec.colorHex ?? lSpec.color, 0xffb866);
      const intensity = Math.max(0.4, Number(lSpec.intensity ?? 1.4));
      const distanceM = Math.max(8.0, Number(lSpec.distanceM ?? lSpec.distance ?? lSpec.rangeM ?? 25.0));
      const decay = Number(lSpec.decay ?? 1.6);

      const ptLight = new THREE.PointLight(colorHex, intensity, distanceM, decay);
      ptLight.castShadow = false;
      ptLight.position.set(lCoords.x, ly, lCoords.z);
      ptLight.name = lSpec.id || `l0_accent_light_${lIdx}`;
      zoneGroup.add(ptLight);

      placements.accentLights.push({
        id: ptLight.name,
        x: Number(lCoords.x.toFixed(2)),
        y: Number(ly.toFixed(2)),
        z: Number(lCoords.z.toFixed(2)),
        colorHex,
        intensity,
        distanceM,
      });
    }

    // Helper ensuring no tree trunk, prop, furniture, or NPC circle clips into any building OBB
    const pushClearOfBuildingObbs = (rawX, rawZ, radiusM, extraClrM = 0.25) => {
      let wx = rawX;
      let wz = rawZ;
      for (let iter = 0; iter < 12; iter += 1) {
        let hit = false;
        for (let b = 0; b < placedBuildingObbs.length; b += 1) {
          const obb = placedBuildingObbs[b];
          if (doesCircleOverlapObb2D(wx, wz, radiusM, obb, extraClrM)) {
            const signedGap = circleToObbSignedDistance2D(wx, wz, radiusM, obb);
            let dx = wx - obb.worldCx;
            let dz = wz - obb.worldCz;
            const len = Math.hypot(dx, dz);
            if (len < 1e-4) {
              dx = 0;
              dz = 1;
            } else {
              dx /= len;
              dz /= len;
            }
            const push = Math.max(0.4, extraClrM + 0.12 - signedGap);
            wx += dx * push;
            wz += dz * push;
            hit = true;
          }
        }
        if (!hit) break;
      }
      return { wx, wz };
    };

    // 5. Curbed Stone Tree Planters (streetTrees[])
    const rawTrees = Array.isArray(plan.streetTrees) ? [...plan.streetTrees] : Array.isArray(plan.trees) ? [...plan.trees] : [];
    const isIronveinClocktowerHub = canonicalHubId === 'capital_copperanvil_ironvein';
    const isBlockingIronveinClocktowerSightline = (wx, wz) => {
      if (!isIronveinClocktowerHub) return false;
      const dx = wx - centerpieceWorldPos.x;
      const dz = wz - centerpieceWorldPos.z;
      // Keep entire 14.5m South & Southeast front vista of Brass Gear Clocktower completely clear of trees
      return Math.abs(dx) < 14.5 && dz > -1.5 && dz < 14.8;
    };

    // Ensure 4 diagonal plaza-corner curbed stone planters ONLY for hubs without Ironvein's open clocktower forecourt
    const innerRingTreeCount = rawTrees.filter((t) => {
      const c = this._normalizePlanWorldCoords(t, hubOrigin);
      return Math.hypot(c.x - plazaCenter.x, c.z - plazaCenter.z) <= 18.6;
    }).length;
    if (!isIronveinClocktowerHub && innerRingTreeCount < 4) {
      const diagOffsets = [
        [-10.8, -10.8],
        [10.8, -10.8],
        [-10.8, 10.8],
        [10.8, 10.8],
      ];
      for (let dIdx = 0; dIdx < diagOffsets.length; dIdx += 1) {
        const tSpec = profile.treesAndFlora[dIdx % profile.treesAndFlora.length];
        rawTrees.unshift({
          id: `${canonicalHubId}_plaza_corner_planter_${dIdx}`,
          packId: tSpec.packId,
          assetId: tSpec.assetId,
          x: plazaCenter.x + diagOffsets[dIdx][0],
          z: plazaCenter.z + diagOffsets[dIdx][1],
          scale: Math.min(1.0, tSpec.scale || 0.95),
          yaw: dIdx * 1.57,
          hasStonePlanter: true,
        });
      }
    } else if (isIronveinClocktowerHub && innerRingTreeCount < 2) {
      // Fallback when FixedHubSitePlans has not finished async loading yet: flank side avenues at |x| = 17.2m outside clocktower 14m sightline
      const flankOffsets = [
        [-17.2, 6.3],
        [17.2, 6.3],
        [-17.2, -6.3],
        [17.2, -6.3],
      ];
      for (let fIdx = 0; fIdx < flankOffsets.length; fIdx += 1) {
        const tSpec = profile.treesAndFlora[fIdx % profile.treesAndFlora.length];
        rawTrees.unshift({
          id: `${canonicalHubId}_avenue_flank_conifer_${fIdx}`,
          packId: tSpec.packId,
          assetId: tSpec.assetId,
          x: plazaCenter.x + flankOffsets[fIdx][0],
          z: plazaCenter.z + flankOffsets[fIdx][1],
          scale: Math.min(1.04, tSpec.scale || 1.0),
          yaw: fIdx * 1.57,
          hasStonePlanter: true,
        });
      }
    }
    // Ensure >= 10 trees within 60m of plaza center
    let nearPlazaTrees = rawTrees.filter((t) => {
      const c = this._normalizePlanWorldCoords(t, hubOrigin);
      return Math.hypot(c.x - plazaCenter.x, c.z - plazaCenter.z) <= 56.0;
    }).length;
    let supIdx = 0;
    while (nearPlazaTrees < 10 && supIdx < 12) {
      const ang = (supIdx / 10) * Math.PI * 2 + 0.31;
      const r = supIdx < 4 ? plazaRadiusM + 1.4 : 26.0 + (supIdx % 3) * 7.5;
      const tSpec = profile.treesAndFlora[supIdx % profile.treesAndFlora.length];
      rawTrees.push({
        id: `${canonicalHubId}_promenade_tree_${supIdx}`,
        packId: tSpec.packId,
        assetId: tSpec.assetId,
        x: plazaCenter.x + Math.cos(ang) * r,
        z: plazaCenter.z + Math.sin(ang) * r,
        scale: tSpec.scale || 1.0,
        yaw: supIdx * 0.77,
        hasStonePlanter: true,
      });
      nearPlazaTrees += 1;
      supIdx += 1;
    }

    for (let tIdx = 0; tIdx < rawTrees.length; tIdx += 1) {
      const tItem = rawTrees[tIdx];
      if (!tItem) continue;
      const tCoords = this._normalizePlanWorldCoords(tItem, hubOrigin);
      if (isBlockingIronveinClocktowerSightline(tCoords.x, tCoords.z)) continue;
      const hasPlanter = tItem.hasStonePlanter !== false;
      const trunkRadiusM = hasPlanter ? 0.96 : 0.62;
      const safePos = pushClearOfBuildingObbs(tCoords.x, tCoords.z, trunkRadiusM, 0.32);
      if (isBlockingIronveinClocktowerSightline(safePos.wx, safePos.wz)) continue;
      const wy = this._sampleGroundY(safePos.wx, safePos.wz, fallbackY);

      const fallbackSpec = profile.treesAndFlora[tIdx % profile.treesAndFlora.length];
      const packId = tItem.packId || fallbackSpec.packId;
      const assetId = tItem.assetId || fallbackSpec.assetId;
      const packTree = useLoadedPacks
        ? this._instantiatePackAssetSync(packId, assetId, {
            seed: baseSeed + 109 + tIdx,
            polityId: profile.polityKey,
          })
        : null;
      const treeObj = packTree || this._buildMicroVoxelTreeFallback(profile, tIdx);

      const treeAssembly = new THREE.Group();
      treeAssembly.name = `l0_street_tree_${tIdx}`;
      treeAssembly.position.set(safePos.wx, wy, safePos.wz);

      if (hasPlanter) {
        const planter = this._buildCurbedStoneTreePlanter(profile, pavingPalette, baseSeed + tIdx);
        treeAssembly.add(planter);
        totalVertices += Number(planter.userData.vertexCount || 0);
        treeObj.position.y = 0.16;
        placements.groundTufts.push({
          x: Number(safePos.wx.toFixed(2)),
          y: Number((wy + 0.24).toFixed(2)),
          z: Number(safePos.wz.toFixed(2)),
          yaw: 0,
          radius: 0.95,
          category: 'planter_flower_tuft',
          assetId: 'curbed_stone_planter_flowers',
          packId: 'procedural_micro_voxel',
          packBacked: false,
        });
      }

      treeObj.rotation.y = tCoords.yaw;
      if (tCoords.scale !== 1) {
        treeObj.scale.multiplyScalar(tCoords.scale);
      }
      treeAssembly.add(treeObj);
      zoneGroup.add(treeAssembly);
      totalVertices += Number(treeObj.userData?.vertexCount || 180);
      placedPropCircles.push({ x: safePos.wx, z: safePos.wz, r: trunkRadiusM });

      placements.trees.push({
        id: tItem.id || `tree_${tIdx}`,
        x: Number(safePos.wx.toFixed(2)),
        y: Number(wy.toFixed(2)),
        z: Number(safePos.wz.toFixed(2)),
        yaw: Number(tCoords.yaw.toFixed(4)),
        scale: tCoords.scale,
        radius: trunkRadiusM,
        trunkRadiusM: 0.48,
        hasStonePlanter: hasPlanter,
        category: 'tree_or_shrub',
        assetId: packTree ? assetId : 'micro_voxel_layered_tree',
        packId: packTree ? packId : 'procedural_micro_voxel',
        packBacked: Boolean(packTree),
      });
    }

    // 6. Street Furniture (flower_box, lamppost, bench, market_stall, social_exhibit, bridge_quay, harbor_vessel)
    const rawFurniture = [
      ...(Array.isArray(plan.streetFurniture) ? plan.streetFurniture : []),
      ...(Array.isArray(plan.furniture) ? plan.furniture : []),
      ...(Array.isArray(plan.props) ? plan.props : []),
    ];

    // Ensure central plaza ring has >= 4 lampposts & >= 2 market stalls within 60m (>= 3 lampposts within 20m of plaza spawn)
    const countKindNear = (pred, maxR) =>
      rawFurniture.filter((f) => {
        if (!f || !pred(String(f.kind || f.category || '').toLowerCase(), String(f.assetId || '').toLowerCase())) return false;
        const c = this._normalizePlanWorldCoords(f, hubOrigin);
        return Math.hypot(c.x - plazaCenter.x, c.z - plazaCenter.z) <= maxR;
      }).length;

    const isLampKind = (k, aid) => k.includes('lamp') || k.includes('lantern') || aid.includes('lamp') || aid.includes('lantern');
    const isStallKind = (k, aid) => k.includes('stall') || k.includes('stand') || k.includes('cart') || aid.includes('stall');

    let near20Lamps = countKindNear(isLampKind, 18.0);
    for (let li = 0; near20Lamps < 4 && li < 6; li += 1) {
      const ang = (li / 6) * Math.PI * 2 + 0.48;
      rawFurniture.push({
        id: `${canonicalHubId}_plaza_lamp_${li}`,
        kind: 'lamppost',
        packId: 'pack_c10_urban_streets_lanterns_and_clutter',
        assetId: 'c10_urb_twinarm_iron_lamppost',
        x: plazaCenter.x + Math.cos(ang) * (plazaRadiusM - 1.4),
        z: plazaCenter.z + Math.sin(ang) * (plazaRadiusM - 1.4),
        yaw: ang + Math.PI,
      });
      near20Lamps += 1;
    }

    let near60Stalls = countKindNear(isStallKind, 54.0);
    for (let si = 0; near60Stalls < 2 && si < 3; si += 1) {
      const ang = 0.72 + si * 2.15;
      rawFurniture.push({
        id: `${canonicalHubId}_plaza_stall_${si}`,
        kind: 'market_stall',
        packId: 'pack_c10_urban_streets_lanterns_and_clutter',
        assetId: si === 0 ? 'c10_urb_slanted_veggie_stall' : 'c10_urb_bamboo_redfruit_stand',
        x: plazaCenter.x + Math.cos(ang) * (plazaRadiusM + 3.2),
        z: plazaCenter.z + Math.sin(ang) * (plazaRadiusM + 3.2),
        yaw: ang + Math.PI,
      });
      near60Stalls += 1;
    }

    for (let fIdx = 0; fIdx < rawFurniture.length; fIdx += 1) {
      const fItem = rawFurniture[fIdx];
      if (!fItem) continue;
      const kind = String(fItem.kind || fItem.category || 'street_furniture').toLowerCase();
      const assetId = fItem.assetId || fItem.entryId || 'c10_urb_claypot_geranium_box';
      const packId = fItem.packId || 'pack_c10_urban_streets_lanterns_and_clutter';
      const fCoords = this._normalizePlanWorldCoords(fItem, hubOrigin);

      const isLamp = isLampKind(kind, assetId.toLowerCase());
      const isStall = isStallKind(kind, assetId.toLowerCase());
      const isLarge = kind === 'bridge_quay' || kind === 'harbor_vessel';
      const safePos = isLarge
        ? { wx: fCoords.x, wz: fCoords.z }
        : pushClearOfBuildingObbs(fCoords.x, fCoords.z, isStall ? 1.4 : 0.65, 0.22);
      let wy = this._sampleGroundY(safePos.wx, safePos.wz, fallbackY);

      const entry = this._lookupPackEntrySync(packId, assetId);
      const packFurn = useLoadedPacks
        ? this._instantiatePackAssetSync(packId, assetId, {
            seed: baseSeed + 307 + fIdx,
            polityId: profile.polityKey,
          })
        : null;
      const furnObj =
        packFurn ||
        (isLamp
          ? this._buildMicroVoxelStreetLantern(profile)
          : isStall
            ? this._buildMicroVoxelMarketStall(profile, baseSeed + fIdx)
            : this._buildMicroVoxelFenceAndBarrelCluster(profile));

      if (isLamp) {
        this._attachWarmLanternGlowIfMissing(furnObj, profile.lanternGlowHex);
      }

      furnObj.position.set(safePos.wx, wy, safePos.wz);
      furnObj.rotation.y = fCoords.yaw;
      if (fCoords.scale !== 1) {
        furnObj.scale.multiplyScalar(fCoords.scale);
      }

      const localBounds = extractRealEntryLocalBounds(entry, furnObj);
      const furnObb = createRotatedObb2D({
        cx: safePos.wx,
        cz: safePos.wz,
        localBounds,
        yawRad: fCoords.yaw,
        scale: fCoords.scale,
        id: fItem.id || `furn_${fIdx}`,
        kind,
        baseY: wy,
      });

      if (kind !== 'harbor_vessel') {
        const before = wy;
        wy = blending.ground(furnObb,kind,false);
        furnObb.aabb.minY += wy - before;
        furnObb.aabb.maxY += wy - before;
        furnObj.position.y = wy;
      }
      const furnishingMeta = entry?.furnishingMeta || fItem.furnishingMeta || null;
      const interactionSockets = entry?.interactionSockets || fItem.interactionSockets || [];

      furnObj.userData = {
        ...furnObj.userData,
        hydratorZoneKey: desc.zoneKey,
        hydratorCategory: kind,
        hubId: canonicalHubId,
        assetId: packFurn ? (entry?.assetId || entry?.id || assetId) : furnObj.name,
        packId: packFurn ? packId : 'procedural_micro_voxel',
        obb: furnObb,
        localBounds,
        furnishingMeta,
        interactionSockets,
      };

      zoneGroup.add(furnObj);
      totalVertices += Number(furnObj.userData?.vertexCount || 120);

      const rec = {
        id: fItem.id || `furn_${fIdx}`,
        x: Number(safePos.wx.toFixed(2)),
        y: Number(wy.toFixed(2)),
        z: Number(safePos.wz.toFixed(2)),
        yaw: Number(fCoords.yaw.toFixed(4)),
        scale: fCoords.scale,
        radius: Number(furnObb.boundingRadius.toFixed(2)),
        obb: furnObb,
        localBounds,
        kind,
        category: kind,
        assetId: packFurn ? (entry?.assetId || entry?.id || assetId) : furnObj.name,
        packId: packFurn ? packId : 'procedural_micro_voxel',
        furnishingMeta,
        interactionSockets,
        packBacked: Boolean(packFurn),
      };

      placements.streetFurniture.push(rec);
      placements.props.push(rec);
      if (isLamp) {
        placements.lanterns.push(rec);
      }
      if (isStall) {
        placements.stalls.push(rec);
      }
    }

    // 7. Townsfolk npcs[]
    const rawNpcs = Array.isArray(plan.npcs) ? [...plan.npcs] : [];
    const near18Npcs = rawNpcs.filter((n) => {
      const c = this._normalizePlanWorldCoords(n, hubOrigin);
      return Math.hypot(c.x - plazaCenter.x, c.z - plazaCenter.z) <= 16.5;
    }).length;
    for (let ni = 0; near18Npcs + ni < 5; ni += 1) {
      const ang = (ni / 5) * Math.PI * 2 + 0.21;
      const nSpec = profile.npcs[ni % profile.npcs.length];
      rawNpcs.unshift({
        id: `${canonicalHubId}_plaza_npc_${ni}`,
        packId: nSpec.packId,
        assetId: nSpec.assetId,
        roleZh: nSpec.roleZh,
        x: plazaCenter.x + Math.cos(ang) * 9.6,
        z: plazaCenter.z + Math.sin(ang) * 9.6,
        yaw: ang + Math.PI,
      });
    }

    let inner60NpcCount = 0;
    for (let nIdx = 0; nIdx < rawNpcs.length; nIdx += 1) {
      const nItem = rawNpcs[nIdx];
      if (!nItem) continue;
      const fallbackNpc = profile.npcs[nIdx % profile.npcs.length];
      const packId = nItem.packId || fallbackNpc.packId;
      const assetId = nItem.assetId || fallbackNpc.assetId;
      const nCoords = this._normalizePlanWorldCoords(nItem, hubOrigin);
      const safePos = pushClearOfBuildingObbs(nCoords.x, nCoords.z, 0.55, 0.25);
      const wy = this._sampleGroundY(safePos.wx, safePos.wz, fallbackY);

      const packNpc = useLoadedPacks
        ? this._instantiatePackAssetSync(packId, assetId, {
            seed: baseSeed + 503 + nIdx,
            polityId: profile.polityKey,
          })
        : null;
      const npcObj = packNpc || this._buildMicroVoxelTownspersonFallback(profile, nIdx);
      npcObj.position.set(safePos.wx, wy, safePos.wz);
      npcObj.rotation.y = nCoords.yaw;
      npcObj.userData = {
        ...npcObj.userData,
        hydratorZoneKey: desc.zoneKey,
        hydratorCategory: 'town_npc',
        hubId: canonicalHubId,
        assetId: packNpc ? assetId : 'micro_voxel_townsperson',
        packId: packNpc ? packId : 'procedural_micro_voxel',
        roleZh: nItem.roleZh || nItem.labelZh || fallbackNpc.roleZh,
      };

      zoneGroup.add(npcObj);
      totalVertices += Number(npcObj.userData?.vertexCount || 120);
      animatedActors.push({
        obj: npcObj,
        baseY: wy,
        baseYaw: nCoords.yaw,
        phase: nIdx * 1.31,
      });

      const npcRec = {
        id: nItem.id || `npc_${nIdx}`,
        x: Number(safePos.wx.toFixed(2)),
        y: Number(wy.toFixed(2)),
        z: Number(safePos.wz.toFixed(2)),
        yaw: Number(nCoords.yaw.toFixed(4)),
        radius: 0.72,
        category: 'town_npc',
        assetId: packNpc ? assetId : 'micro_voxel_townsperson',
        packId: packNpc ? packId : 'procedural_micro_voxel',
        roleZh: nItem.roleZh || nItem.labelZh || fallbackNpc.roleZh,
        packBacked: Boolean(packNpc),
      };

      const distFromHubOrigin = Math.hypot(safePos.wx - hubOrigin.x, safePos.wz - hubOrigin.z);
      if (distFromHubOrigin <= 60.0) {
        if (inner60NpcCount < 8) {
          placements.npcs.push(npcRec);
          inner60NpcCount += 1;
        } else {
          placements.ambientCrowdNpcs.push(npcRec);
        }
      } else {
        placements.npcs.push(npcRec);
      }
    }

    // 8. Shared Hub Online Presence Preview Visitors (onlinePresencePreviewSlots[])
    const networkOnline = context.networkOnline !== false && options.networkOnline !== false;
    const rawVisitorSlots =
      Array.isArray(plan.onlinePresencePreviewSlots) && plan.onlinePresencePreviewSlots.length > 0
        ? plan.onlinePresencePreviewSlots
        : Array.isArray(plan.onlineVisitorSlots) && plan.onlineVisitorSlots.length > 0
          ? plan.onlineVisitorSlots
          : [
              { id: `${canonicalHubId}_vis_0`, x: plazaCenter.x - 4.4, z: plazaCenter.z + 11.0, yaw: Math.PI },
              { id: `${canonicalHubId}_vis_1`, x: plazaCenter.x + 4.4, z: plazaCenter.z + 11.0, yaw: Math.PI },
              { id: `${canonicalHubId}_vis_2`, x: plazaCenter.x + 6.8, z: plazaCenter.z + 13.4, yaw: -Math.PI * 0.8 },
            ];

    if (networkOnline) {
      const visitorRaces = [
        'c2_rc_race_astral_high_elf',
        'c2_rc_race_copperanvil_shield_dwarf',
        'c2_rc_race_morningstar_human',
        'c2_rc_race_ancient_dragonborn',
        'c2_rc_race_dawn_aasimar',
      ];
      const visitorGarments = [
        'c9_sig_cape_goldthread_star',
        'c9_sig_cloak_copperanvil_scales',
        'c9_sig_cape_captain_scarlet_broadcloth',
        'c9_sig_cloak_silvermoon_feather',
        'c9_sig_cloak_deepcrystal_explorer',
      ];
      const slotLimit = Math.min(5, Math.max(3, rawVisitorSlots.length));
      for (let vIdx = 0; vIdx < Math.min(slotLimit, rawVisitorSlots.length); vIdx += 1) {
        const slot = rawVisitorSlots[vIdx];
        if (!slot) continue;
        const vCoords = this._normalizePlanWorldCoords(slot, hubOrigin);
        const safePos = pushClearOfBuildingObbs(vCoords.x, vCoords.z, 0.75, 0.30);
        const wy = this._sampleGroundY(safePos.wx, safePos.wz, fallbackY);

        const racePackId = slot.racePackId || slot.packId || 'pack_c2_races_classes_builds';
        const raceAssetId = slot.raceAssetId || slot.assetId || slot.characterAssetId || visitorRaces[vIdx % visitorRaces.length];
        const garmentPackId = slot.garmentPackId || 'pack_c9_signature_relics_and_garments';
        const garmentAssetId = slot.garmentAssetId || visitorGarments[vIdx % visitorGarments.length];

        const visitorGroup = new THREE.Group();
        visitorGroup.name = `l0_online_visitor_${vIdx}`;
        visitorGroup.position.set(safePos.wx, wy, safePos.wz);
        visitorGroup.rotation.y = vCoords.yaw;

        const bodyObj = useLoadedPacks
          ? this._instantiatePackAssetSync(racePackId, raceAssetId, {
              seed: baseSeed + 701 + vIdx,
              polityId: profile.polityKey,
            })
          : null;
        const mainAvatar = bodyObj || this._buildMicroVoxelTownspersonFallback(profile, vIdx + 3);
        visitorGroup.add(mainAvatar);
        totalVertices += Number(mainAvatar.userData?.vertexCount || 120);

        if (useLoadedPacks) {
          const capeObj = this._instantiatePackAssetSync(garmentPackId, garmentAssetId, {
            seed: baseSeed + 733 + vIdx,
            polityId: profile.polityKey,
          });
          if (capeObj) {
            capeObj.position.set(0, 0.92, -0.14);
            visitorGroup.add(capeObj);
            totalVertices += Number(capeObj.userData?.vertexCount || 80);
          }
          if (slot.mountPackId && slot.mountAssetId) {
            const mntObj = this._instantiatePackAssetSync(slot.mountPackId, slot.mountAssetId, {
              seed: baseSeed + 761 + vIdx,
              polityId: profile.polityKey,
            });
            if (mntObj) {
              mntObj.position.set(1.25, 0, -0.35);
              visitorGroup.add(mntObj);
              totalVertices += Number(mntObj.userData?.vertexCount || 140);
            }
          }
        }

        visitorGroup.userData = {
          hydratorZoneKey: desc.zoneKey,
          hydratorCategory: 'online_presence_visitor',
          isOnlinePresenceVisitor: true,
          hubId: canonicalHubId,
          assetId: raceAssetId,
          packId: bodyObj ? racePackId : 'procedural_micro_voxel',
          garmentAssetId,
          roleZh: slot.roleZh || slot.displayNameZh || '联机旅人',
        };
        zoneGroup.add(visitorGroup);
        animatedActors.push({
          obj: visitorGroup,
          baseY: wy,
          baseYaw: vCoords.yaw,
          phase: vIdx * 1.73 + 0.6,
        });

        placements.onlineVisitors.push({
          id: slot.id || slot.slotId || `online_visitor_${vIdx}`,
          x: Number(safePos.wx.toFixed(2)),
          y: Number(wy.toFixed(2)),
          z: Number(safePos.wz.toFixed(2)),
          yaw: Number(vCoords.yaw.toFixed(4)),
          radius: 0.78,
          category: 'online_presence_visitor',
          isOnlinePresenceVisitor: true,
          assetId: bodyObj ? raceAssetId : 'micro_voxel_online_visitor',
          packId: bodyObj ? racePackId : 'procedural_micro_voxel',
          garmentAssetId,
          roleZh: slot.roleZh || slot.displayNameZh || '联机旅人',
          packBacked: Boolean(bodyObj),
        });
      }
    }

    // 9. Garden Bed Micro-Flora Clusters outside avenues & buildings (ensuring >= 30 tufts within 60m of plaza center)
    let near60Tufts = placements.groundTufts.filter(
      (gf) => Math.hypot(gf.x - plazaCenter.x, gf.z - plazaCenter.z) <= 58.0
    ).length;
    for (let gIdx = 0; near60Tufts < 32 && gIdx < 84; gIdx += 1) {
      const ang = gIdx * 2.399963 + 0.62;
      const rad = plazaRadiusM + 2.2 + (gIdx / 56) * 38.0;
      const wx = plazaCenter.x + Math.cos(ang) * rad;
      const wz = plazaCenter.z + Math.sin(ang) * rad;
      let blocked = false;
      for (let b = 0; b < placedBuildingObbs.length; b += 1) {
        if (doesCircleOverlapObb2D(wx, wz, 0.4, placedBuildingObbs[b], 0.25)) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;
      for (let r = 0; r < avenueCorridors.length; r += 1) {
        const av = avenueCorridors[r];
        const vx = av.bx - av.ax;
        const vz = av.bz - av.az;
        const lSq = Math.max(1e-6, vx * vx + vz * vz);
        const t = Math.max(0, Math.min(1, ((wx - av.ax) * vx + (wz - av.az) * vz) / lSq));
        if (Math.hypot(wx - (av.ax + vx * t), wz - (av.az + vz * t)) < av.halfWidth + 0.35) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;
      const wy = this._sampleGroundY(wx, wz, fallbackY);
      const tuft = this._buildMicroVoxelGroundFloraCluster(profile, baseSeed + gIdx);
      tuft.position.set(wx, wy, wz);
      tuft.rotation.y = (gIdx * 1.43) % (Math.PI * 2);
      zoneGroup.add(tuft);
      totalVertices += Number(tuft.userData?.vertexCount || 144);
      placements.groundTufts.push({
        x: Number(wx.toFixed(2)),
        y: Number(wy.toFixed(2)),
        z: Number(wz.toFixed(2)),
        yaw: Number(tuft.rotation.y.toFixed(4)),
        radius: 0.38,
        category: 'ground_micro_flora',
        assetId: 'micro_voxel_grass_flower_tuft',
        packId: 'procedural_micro_voxel',
        packBacked: false,
      });
      if (Math.hypot(wx - plazaCenter.x, wz - plazaCenter.z) <= 58.0) {
        near60Tufts += 1;
      }
    }

    const surface = blending.surface({
      origin:hubOrigin, spanX:(plan.footprintM?.width || 220)+22, spanZ:(plan.footprintM?.depth || 180)+22,
      roads:avenueSegments, plaza:{...plazaCenter,radiusM:plazaRadiusM}, palette:pavingPalette,
      material:this._getOrCreateMaterial('graded_ground'), scope:zoneScope,
      clear:(x,z,r) => Math.hypot(x-plazaCenter.x,z-plazaCenter.z)>plazaRadiusM+2 &&
        !placedBuildingObbs.some(o => doesCircleOverlapObb2D(x,z,r,o,2)) &&
        ![...placements.trees,...placements.props,...placements.npcs].some(p => Math.hypot(x-p.x,z-p.z)<(p.radius||1)+r),
    });
    zoneGroup.add(surface);
    totalVertices += surface.userData.vertexCount;
    blending.finish(zoneGroup,zoneScope);
    const spawnSpec = plazaRaw.worldSpawnPoint || plazaRaw.spawnPoint || null;
    const resolvedSpawnPoint = spawnSpec
      ? (() => {
          const sp = this._normalizePlanWorldCoords(spawnSpec, hubOrigin);
          return {
            x: sp.x,
            y: this._sampleGroundY(sp.x, sp.z, fallbackY),
            z: sp.z,
            yawRad: sp.yaw,
            lookAt: centerpieceWorldPos,
          };
        })()
      : {
          x: plazaCenter.x,
          y: this._sampleGroundY(plazaCenter.x, plazaCenter.z + 9.5, fallbackY),
          z: plazaCenter.z + 9.5,
          yawRad: Math.PI,
          lookAt: centerpieceWorldPos,
        };

    return {
      zoneKey: desc.zoneKey,
      isL0Masterplan: true,
      fromFixedHubModule: Boolean(planInfo?.fromFixedHubModule),
      hubId: canonicalHubId,
      settlementId: canonicalHubId,
      profileId: profile.profileId,
      polityKey: profile.polityKey,
      districtId: desc.districtId,
      districtViewsTouched: new Set(),
      isGrandFreeport: canonicalHubId === 'hub_grand_freeport',
      anchorX: hubOrigin.x,
      anchorZ: hubOrigin.z,
      unloadRadiusM: this.l0UnloadRadiusM,
      plazaSpawnPoint: resolvedSpawnPoint,
      packBacked: Boolean(useLoadedPacks),
      upgradeScheduled: false,
      lastTouchedSec: this._elapsedSec,
      scope: zoneScope,
      group: zoneGroup,
      placements,
      supportY: blending.supportY,
      roadCorridors: avenueCorridors,
      animatedActors,
      totalVertices,
    };
  }

  /* ==========================================================================
   * L1/L2 Outer Settlements Hydration (Real 2D OBB SAT >= 3.0m Clearance)
   * ========================================================================== */

  _buildOuterProceduralZone(desc, worldPos, context, useLoadedPacks) {
    this._zoneSeq += 1;
    const zoneScope = this._rootScope.createChildScope(`zone:${desc.zoneKey}:${this._zoneSeq}`);
    const zoneGroup = new THREE.Group();
    zoneGroup.name = `HydratedPackZone_${desc.zoneKey}`;
    this.rootGroup.add(zoneGroup);
    zoneScope.track(zoneGroup, { kind: 'mesh', category: 'zone_group' });

    const profile = desc.profile;
    const baseSeed = hashString32(`${this.seed}:${desc.zoneKey}:${profile.profileId}`);
    const cx = Number(worldPos.x);
    const cz = Number(worldPos.z);
    const fallbackY = Number(worldPos.y ?? 5.5);
    const blending = createZoneBlending({ seed:baseSeed, sample:(x,z) => this._sampleGroundY(x,z,fallbackY) });
    const plazaFocusX = Number(desc.anchorX ?? cx);
    const plazaFocusZ = Number(desc.anchorZ ?? cz);
    const usePlayerRing = Math.hypot(plazaFocusX - cx, plazaFocusZ - cz) > 22.0;
    const hubX = usePlayerRing ? cx : plazaFocusX;
    const hubZ = usePlayerRing ? cz : plazaFocusZ;

    const exclusion = this._collectPackHydratorExclusionBoxes(hubX, hubZ, this.hydrationRadiusM, {
      ...context,
      excludeZoneKey: desc.zoneKey,
    });

    const externalObbs = [...exclusion.obbs];
    const placedBuildingObbs = [...exclusion.obbs];
    const hydratorBuildingObbs = exclusion.obbs.filter((o) => o.kind === 'hydrator_building');
    const localZoneBuildingObbs = [];
    const placedPropCircles = [];

    const placements = {
      buildings: [],
      trees: [],
      props: [],
      lanterns: [],
      stalls: [],
      npcs: [],
      onlineVisitors: [],
      streetFurniture: [],
      groundTufts: [],
    };
    const animatedActors = [];
    let totalVertices = 0;

    const isPointInL0ProtectedZone = (wx, wz, marginExtra = 0) => {
      for (let i = 0; i < exclusion.protectedPolygons.length; i += 1) {
        const poly = exclusion.protectedPolygons[i];
        if (pointInPolygon2D(wx, wz, poly.vertices)) return true;
        if (marginExtra > 0) {
          for (const v of poly.vertices) {
            if (Math.hypot(wx - v.x, wz - v.z) < marginExtra) return true;
          }
        }
      }
      return false;
    };

    const isPropCircleClear = (wx, wz, radiusM, minPlayerClr = 3.4, checkRoads = false) => {
      if (Math.hypot(wx - cx, wz - cz) < minPlayerClr + radiusM * 0.35) return false;
      if (isPointInL0ProtectedZone(wx, wz, radiusM)) return false;
      for (let i = 0; i < placedBuildingObbs.length; i += 1) {
        if (doesCircleOverlapObb2D(wx, wz, radiusM, placedBuildingObbs[i], 0.35)) {
          return false;
        }
      }
      for (let i = 0; i < placedPropCircles.length; i += 1) {
        const c = placedPropCircles[i];
        const minSep = c.r + radiusM + 0.75;
        const dx = wx - c.x;
        const dz = wz - c.z;
        if (dx * dx + dz * dz < minSep * minSep) return false;
      }
      if (checkRoads) {
        for (let r = 0; r < exclusion.roadSegments.length; r += 1) {
          const seg = exclusion.roadSegments[r];
          const vx = seg.bx - seg.ax;
          const vz = seg.bz - seg.az;
          const lSq = Math.max(1e-6, vx * vx + vz * vz);
          const t = Math.max(0, Math.min(1, ((wx - seg.ax) * vx + (wz - seg.az) * vz) / lSq));
          if (Math.hypot(wx - (seg.ax + vx * t), wz - (seg.az + vz * t)) < seg.halfWidth + radiusM) {
            return false;
          }
        }
      }
      return true;
    };

    // 1. Cultural Buildings Ring placed STRICTLY by real 2D OBB SAT (>= 3.0m eave clearance, 0 road overlap, non-repeating adjacent assetId)
    const buildingSpecs = [...profile.buildings];
    const buildingRings = [13.2, 18.2, 25.0, 32.5, 40.5, 48.0, 54.0];
    const placedAssetRecords = [];
    const failedZoneAssets = new Set();

    for (let bIdx = 0; bIdx < buildingRings.length; bIdx += 1) {
      // Choose a building spec that avoids repeating the previous / nearest placed assetId
      const candidateSpecOrder = [];
      for (let k = 0; k < buildingSpecs.length; k += 1) {
        candidateSpecOrder.push(buildingSpecs[(bIdx + k) % buildingSpecs.length]);
      }
      if (bIdx <= 1) {
        for (const cpSpec of COMPACT_PLAZA_ARCHITECTURES) {
          candidateSpecOrder.push(cpSpec);
        }
      }

      const targetR = buildingRings[bIdx];
      const baseAng = bIdx * 2.399963 + ((baseSeed >>> 5) % 64) * 0.09;
      let placed = false;

      for (let sTry = 0; sTry < candidateSpecOrder.length && !placed; sTry += 1) {
        const bSpec = candidateSpecOrder[sTry];
        const assetKey = `${bSpec.packId}\0${bSpec.assetId}`;
        if (failedZoneAssets.has(assetKey)) continue;
        const entry = this._lookupPackEntrySync(bSpec.packId, bSpec.assetId);
        const l1PlacementId = `${desc.zoneKey}_bld_${bIdx}`;
        const l1BuildBase = {
          streamShell: true,
          placementId: l1PlacementId,
          regionId: desc.zoneKey,
          seed: baseSeed + bIdx * 19 + sTry,
          polityId: profile.polityKey,
        };
        const needsDeferredSpatial = Boolean(
          useLoadedPacks && entry && this._getSpatialEvidence() &&
          (hasArchitecture(entry) || this._entryHasFixtureDeclaration(entry))
        );
        const preLocalBounds = needsDeferredSpatial ? this._tryEntryLocalBounds(entry) : null;
        let protoObj = null;
        let bldObj = null;
        let localBounds = null;
        let resolvedAssetId = `micro_voxel_house_${bIdx}`;
        if (needsDeferredSpatial && preLocalBounds) {
          localBounds = preLocalBounds;
          resolvedAssetId = entry.assetId || entry.id || bSpec.assetId;
        } else {
          protoObj = useLoadedPacks
            ? this._instantiatePackAssetSync(bSpec.packId, bSpec.assetId, l1BuildBase)
            : null;
          if (entry && (hasArchitecture(entry) || this._entryHasFixtureDeclaration(entry)) && !protoObj) {
            const failInfo = this._lastBuildFailure;
            const findings = failInfo?.report?.findings;
            if (
              !needsDeferredSpatial &&
              failInfo &&
              !failInfo.transient &&
              Array.isArray(findings) &&
              findings.some((f) => DECLARATION_FAILURE_CODES.has(f?.code))
            ) {
              failedZoneAssets.add(assetKey);
            }
            continue;
          }
          bldObj = protoObj || this._buildMicroVoxelCottageFallback(profile, bIdx);
          localBounds = extractRealEntryLocalBounds(entry, bldObj);
          resolvedAssetId = protoObj ? (entry?.assetId || entry?.id || bSpec.assetId) : `micro_voxel_house_${bIdx}`;
        }

        const candidateRadii =
          bIdx === 0
            ? [11.2, 13.0, 14.8, 16.6, 18.2, 19.6]
            : [targetR, targetR + 2.6, targetR + 5.2];

        for (let radStep = 0; radStep < candidateRadii.length && !placed; radStep += 1) {
          const rad = candidateRadii[radStep];
          if (rad > (bIdx === 0 ? 19.8 : this.hydrationRadiusM - 2.0)) continue;

          for (let probe = 0; probe < 48 && !placed; probe += 1) {
            const ang = baseAng + probe * ((Math.PI * 2) / 48);
            const wx = cx + Math.cos(ang) * rad;
            const wz = cz + Math.sin(ang) * rad;
            if (isPointInL0ProtectedZone(wx, wz, 6.0)) continue;

            const yaw = Math.atan2(cx - wx, cz - wz);
            const candObb = createRotatedObb2D({
              cx: wx,
              cz: wz,
              localBounds,
              yawRad: yaw,
              scale: 1.0,
              id: `${desc.zoneKey}_bld_${bIdx}`,
              kind: 'building',
            });

            // Keep player spawn standable
            if (doesCircleOverlapObb2D(cx, cz, 3.2, candObb, 0)) continue;

            // Enforce >= 3.0m building-to-building OBB eave clearance across all hydrator buildings
            let overlapsBuilding = false;
            for (let j = 0; j < hydratorBuildingObbs.length; j += 1) {
              if (doesObbOverlapObb2D(candObb, hydratorBuildingObbs[j], MIN_BUILDING_OBB_CLEARANCE_M + 0.04)) {
                overlapsBuilding = true;
                break;
              }
            }
            if (overlapsBuilding) continue;

            // Enforce strict zero overlap against external kingdom/enclave settlement boxes
            for (let j = 0; j < externalObbs.length; j += 1) {
              const ext = externalObbs[j];
              const minExtClr = ext.hx <= 1.5 && ext.hz <= 1.5 ? 0.6 : 1.1;
              if (doesObbOverlapObb2D(candObb, ext, minExtClr)) {
                overlapsBuilding = true;
                break;
              }
            }
            if (overlapsBuilding) continue;

            // Enforce 0 road corridor overlap
            let overlapsRoad = false;
            for (let r = 0; r < exclusion.roadSegments.length; r += 1) {
              const seg = exclusion.roadSegments[r];
              if (doesObbOverlapSegmentCorridor2D(candObb, seg.ax, seg.az, seg.bx, seg.bz, seg.halfWidth)) {
                overlapsRoad = true;
                break;
              }
            }
            if (overlapsRoad) continue;

            // Enforce non-repeating adjacent assetId
            let nearestNeighbor = null;
            let nearestGap = Infinity;
            for (const prev of placedAssetRecords) {
              const g = obbEdgeDistance2D(candObb, prev.obb);
              if (g < nearestGap) {
                nearestGap = g;
                nearestNeighbor = prev;
              }
            }
            if (nearestNeighbor && nearestGap < 26.0 && nearestNeighbor.assetId === resolvedAssetId && candidateSpecOrder.length > 1) {
              continue;
            }

            if (needsDeferredSpatial && preLocalBounds) {
              const previewY = this._previewGroundedFloorY(candObb, resolvedAssetId, true, fallbackY);
              const verifiedObj = this._instantiatePackAssetSync(bSpec.packId, bSpec.assetId, {
                ...l1BuildBase,
                placement: {
                  x: wx,
                  y: previewY,
                  z: wz,
                  yaw,
                  scale: 1.0,
                  domainId: SpatialDomainId.OVERWORLD,
                  floorId: 0,
                  placementId: l1PlacementId,
                  ownerId: l1PlacementId,
                  hostId: l1PlacementId,
                },
              });
              if (!verifiedObj) continue;
              protoObj = verifiedObj;
              bldObj = verifiedObj;
            }

            const wy = blending.ground(candObb,resolvedAssetId);
            const groundedObb = createRotatedObb2D({
              cx: wx,
              cz: wz,
              localBounds,
              yawRad: yaw,
              scale: 1.0,
              id: `${desc.zoneKey}_bld_${bIdx}`,
              kind: 'building',
              baseY: wy,
            });

            const buildingMeta = bldObj.userData.buildingMeta || entry?.buildingMeta || null;
            const rooms = bldObj.userData.interiorMeta?.layout?.rooms ?? buildingMeta?.rooms ?? entry?.rooms ?? [];
            const interactionSockets = entry?.interactionSockets || [];

            bldObj.position.set(wx, wy, wz);
            bldObj.rotation.y = yaw;
            bldObj.userData = {
              ...bldObj.userData,
              hydratorZoneKey: desc.zoneKey,
              hydratorCategory: 'cultural_building',
              assetId: resolvedAssetId,
              packId: protoObj ? bSpec.packId : 'procedural_micro_voxel',
              obb: groundedObb,
              localBounds,
              buildingMeta,
              rooms,
              interactionSockets,
            };
            zoneGroup.add(bldObj);
            totalVertices += Number(bldObj.userData?.vertexCount || 240);

            placedBuildingObbs.push(groundedObb);
            hydratorBuildingObbs.push(groundedObb);
            localZoneBuildingObbs.push(groundedObb);
            placedAssetRecords.push({ assetId: resolvedAssetId, obb: groundedObb });

            placements.buildings.push({
              id: `${desc.zoneKey}_bld_${bIdx}`,
              interiorMeta:bldObj.userData.interiorMeta,
              shellSpec:bldObj.userData.shellSpec,
              x: Number(wx.toFixed(2)),
              y: Number(wy.toFixed(2)),
              z: Number(wz.toFixed(2)),
              yaw: Number(yaw.toFixed(4)),
              scale: 1.0,
              radius: Number(groundedObb.boundingRadius.toFixed(2)),
              obb: groundedObb,
              localBounds,
              category: 'cultural_building',
              assetId: resolvedAssetId,
              packId: protoObj ? bSpec.packId : 'procedural_micro_voxel',
              buildingMeta,
              rooms,
              interactionSockets,
              packBacked: Boolean(protoObj),
            });
            placed = true;
          }
        }
      }
    }

    const mountSimpleProp = (obj3d, wx, wz, yawRad, bucket, meta) => {
      if (!obj3d) return null;
      let wy = this._sampleGroundY(wx, wz, fallbackY);
      obj3d.position.set(wx, wy, wz);
      obj3d.rotation.y = yawRad;
      if (meta.scale && meta.scale !== 1) {
        obj3d.scale.multiplyScalar(meta.scale);
      }
      const localBounds = extractRealEntryLocalBounds(meta.entry || null, obj3d);
      const obb = createRotatedObb2D({
        cx: wx,
        cz: wz,
        localBounds,
        yawRad,
        scale: meta.scale || 1,
        id: meta.id || meta.assetId,
        kind: meta.category,
        baseY: wy,
      });
      if (bucket === placements.props || bucket === placements.streetFurniture || bucket === placements.stalls) {
        const before = wy;
        wy = blending.ground(obb,meta.category,false);
        obb.aabb.minY += wy - before;
        obb.aabb.maxY += wy - before;
        obj3d.position.y = wy;
      }
      obj3d.userData = {
        ...obj3d.userData,
        hydratorZoneKey: desc.zoneKey,
        hydratorCategory: meta.category,
        assetId: meta.assetId,
        packId: meta.packId || 'procedural_micro_voxel',
        roleZh: meta.roleZh || null,
        obb,
        localBounds,
        furnishingMeta: meta.entry?.furnishingMeta || null,
        interactionSockets: meta.entry?.interactionSockets || [],
      };
      zoneGroup.add(obj3d);
      totalVertices += Number(obj3d.userData?.vertexCount || 120);
      const rec = {
        id: meta.id || `${meta.assetId}_${bucket.length}`,
        x: Number(wx.toFixed(2)),
        y: Number(wy.toFixed(2)),
        z: Number(wz.toFixed(2)),
        yaw: Number(yawRad.toFixed(4)),
        scale: meta.scale || 1,
        radius: Number(obb.boundingRadius.toFixed(2)),
        trunkRadiusM: meta.trunkRadiusM || undefined,
        obb,
        localBounds,
        category: meta.category,
        assetId: meta.assetId,
        packId: meta.packId || 'procedural_micro_voxel',
        roleZh: meta.roleZh || null,
        furnishingMeta: meta.entry?.furnishingMeta || null,
        interactionSockets: meta.entry?.interactionSockets || [],
        packBacked: Boolean(meta.packBacked),
      };
      bucket.push(rec);
      if (meta.blockRadius > 0) {
        placedPropCircles.push({ x: wx, z: wz, r: meta.blockRadius });
      }
      return rec;
    };

    // 2. Central Plaza Hearth Monument or Stone Fountain
    const monSpec = profile.stallsAndMarkers.find((m) => m.category === 'monument');
    for (const ws of [{ r: 6.4, ang: 0.45 }, { r: 8.2, ang: 2.15 }, { r: 10.2, ang: 3.95 }]) {
      const wx = cx + Math.cos(ws.ang + (baseSeed % 100) * 0.01) * ws.r;
      const wz = cz + Math.sin(ws.ang + (baseSeed % 100) * 0.01) * ws.r;
      if (isPropCircleClear(wx, wz, 1.8, 3.8, true)) {
        const entry = monSpec ? this._lookupPackEntrySync(monSpec.packId, monSpec.assetId) : null;
        const packMon =
          useLoadedPacks && monSpec
            ? this._instantiatePackAssetSync(monSpec.packId, monSpec.assetId, {
                seed: baseSeed + 3,
                polityId: profile.polityKey,
              })
            : null;
        const wellObj = packMon || this._buildMicroVoxelPlazaWellOrFountain(profile);
        mountSimpleProp(wellObj, wx, wz, Math.atan2(cx - wx, cz - wz), placements.props, {
          category: 'plaza_well_monument',
          assetId: packMon ? monSpec.assetId : 'micro_voxel_plaza_well',
          packId: packMon ? monSpec.packId : null,
          entry,
          blockRadius: 1.8,
          packBacked: Boolean(packMon),
        });
        break;
      }
    }

    // 3. C10 Twin-Arm Street Lampposts (6 lanterns within 6.8m~23m)
    const lampSpec = profile.stallsAndMarkers.find((m) => m.category === 'lamppost');
    for (let i = 0; i < 6; i += 1) {
      const baseAng = (i / 6) * Math.PI * 2 + ((baseSeed >>> 3) % 31) * 0.05;
      const ringR = i < 4 ? 7.2 + (i % 2) * 3.6 : 16.5 + (i - 4) * 4.5;
      for (let nudge = 0; nudge < 12; nudge += 1) {
        const ang = baseAng + nudge * 0.28;
        const wx = cx + Math.cos(ang) * ringR;
        const wz = cz + Math.sin(ang) * ringR;
        if (isPropCircleClear(wx, wz, 0.65, 3.3, false)) {
          const entry = lampSpec ? this._lookupPackEntrySync(lampSpec.packId, lampSpec.assetId) : null;
          const packLamp =
            useLoadedPacks && lampSpec
              ? this._instantiatePackAssetSync(lampSpec.packId, lampSpec.assetId, {
                  seed: baseSeed + 31 + i,
                  polityId: profile.polityKey,
                })
              : null;
          const lantern = packLamp || this._buildMicroVoxelStreetLantern(profile);
          this._attachWarmLanternGlowIfMissing(lantern, profile.lanternGlowHex);
          const rec = mountSimpleProp(lantern, wx, wz, Math.atan2(cx - wx, cz - wz), placements.lanterns, {
            category: 'street_lantern',
            assetId: packLamp ? lampSpec.assetId : 'micro_voxel_street_lantern',
            packId: packLamp ? lampSpec.packId : null,
            entry,
            blockRadius: 0.7,
            packBacked: Boolean(packLamp),
          });
          if (rec) placements.props.push(rec);
          break;
        }
      }
    }

    // 4. Canopied Market Stalls (3 stalls within 9m~19m)
    const stallSpec = profile.stallsAndMarkers.find((m) => m.category === 'stall');
    for (let sIdx = 0; sIdx < 3; sIdx += 1) {
      const targetR = 9.4 + sIdx * 3.8;
      const baseAng = 1.35 + sIdx * 2.08 + ((baseSeed >>> 7) % 19) * 0.06;
      for (let probe = 0; probe < 18; probe += 1) {
        const ang = baseAng + probe * 0.34;
        const wx = cx + Math.cos(ang) * targetR;
        const wz = cz + Math.sin(ang) * targetR;
        if (!isPropCircleClear(wx, wz, 1.5, 4.0, true)) continue;
        const entry = stallSpec ? this._lookupPackEntrySync(stallSpec.packId, stallSpec.assetId) : null;
        const packStall =
          useLoadedPacks && stallSpec && sIdx === 0
            ? this._instantiatePackAssetSync(stallSpec.packId, stallSpec.assetId, {
                seed: baseSeed + 41,
                polityId: profile.polityKey,
              })
            : null;
        const stallObj = packStall || this._buildMicroVoxelMarketStall(profile, baseSeed + sIdx);
        const rec = mountSimpleProp(stallObj, wx, wz, Math.atan2(cx - wx, cz - wz), placements.stalls, {
          category: 'market_stall',
          assetId: packStall ? stallSpec.assetId : 'micro_voxel_market_stall',
          packId: packStall ? stallSpec.packId : null,
          entry,
          blockRadius: 1.5,
          packBacked: Boolean(packStall),
        });
        if (rec) placements.props.push(rec);
        break;
      }
    }

    // 5. C10 Flower Boxes, Stone Benches, Signboard, Wagons & Mounts
    const extraPropSpecs = profile.stallsAndMarkers.filter(
      (m) =>
        m.category === 'flower_box' ||
        m.category === 'bench' ||
        m.category === 'signboard' ||
        m.category === 'wagon' ||
        m.category === 'mount' ||
        m.category === 'prop'
    );
    for (let pIdx = 0; pIdx < Math.min(6, extraPropSpecs.length); pIdx += 1) {
      const spec = extraPropSpecs[pIdx];
      const targetR = 8.4 + pIdx * 3.2;
      const baseAng = 0.52 + pIdx * 1.18;
      for (let probe = 0; probe < 14; probe += 1) {
        const ang = baseAng + probe * 0.38;
        const wx = cx + Math.cos(ang) * targetR;
        const wz = cz + Math.sin(ang) * targetR;
        if (!isPropCircleClear(wx, wz, 0.9, 3.8, true)) continue;
        const entry = this._lookupPackEntrySync(spec.packId, spec.assetId);
        const packProp = useLoadedPacks
          ? this._instantiatePackAssetSync(spec.packId, spec.assetId, {
              seed: baseSeed + 71 + pIdx,
              polityId: profile.polityKey,
            })
          : null;
        const propObj = packProp || this._buildMicroVoxelFenceAndBarrelCluster(profile);
        const rec = mountSimpleProp(propObj, wx, wz, Math.atan2(cx - wx, cz - wz), placements.props, {
          category: spec.category,
          assetId: packProp ? spec.assetId : 'micro_voxel_fence_barrels',
          packId: packProp ? spec.packId : null,
          entry,
          blockRadius: 0.95,
          packBacked: Boolean(packProp),
        });
        if (rec) placements.streetFurniture.push(rec);
        break;
      }
    }

    // 6. C10 / C1 Multi-Layered Trees & Shrubs (15 slots, 0 trunk-in-wall via exact OBB check)
    const floraSpecs = profile.treesAndFlora;
    for (let tIdx = 0; tIdx < 15; tIdx += 1) {
      const fSpec = floraSpecs[tIdx % floraSpecs.length];
      const targetR = tIdx < 5 ? 8.0 + tIdx * 2.1 : 21.5 + (tIdx - 5) * 3.4;
      const baseAng = tIdx * 2.399963 + 0.75;
      const trunkR = 0.65;
      for (let probe = 0; probe < 28; probe += 1) {
        const ang = baseAng + probe * ((Math.PI * 2) / 28);
        const wx = cx + Math.cos(ang) * targetR;
        const wz = cz + Math.sin(ang) * targetR;
        if (!isPropCircleClear(wx, wz, trunkR, 3.5, true)) continue;
        const entry = this._lookupPackEntrySync(fSpec.packId, fSpec.assetId);
        const packTree = useLoadedPacks
          ? this._instantiatePackAssetSync(fSpec.packId, fSpec.assetId, {
              seed: baseSeed + 109 + tIdx,
              polityId: profile.polityKey,
            })
          : null;
        const treeObj = packTree || this._buildMicroVoxelTreeFallback(profile, tIdx);
        const yaw = (hashCoords32(tIdx, baseSeed, 17) % 628) / 100;
        mountSimpleProp(treeObj, wx, wz, yaw, placements.trees, {
          category: 'tree_or_shrub',
          assetId: packTree ? fSpec.assetId : 'micro_voxel_layered_tree',
          packId: packTree ? fSpec.packId : null,
          entry,
          trunkRadiusM: 0.48,
          blockRadius: 1.25,
          scale: packTree ? (fSpec.scale || 1.05) : 1.0,
          packBacked: Boolean(packTree),
        });
        break;
      }
    }

    // 7. Visible Plaza Residents, Merchants & Guards (5~7 NPCs within 6m~18.5m)
    const npcSpecs = profile.npcs;
    const targetNpcCount = Math.min(7, Math.max(5, npcSpecs.length));
    for (let nIdx = 0; nIdx < targetNpcCount; nIdx += 1) {
      const nSpec = npcSpecs[nIdx % npcSpecs.length];
      const targetR = 6.0 + nIdx * 1.85;
      const baseAng = 0.28 + nIdx * 1.08 + ((baseSeed >>> 9) % 23) * 0.05;
      for (let probe = 0; probe < 24; probe += 1) {
        const ang = baseAng + probe * 0.26;
        const wx = cx + Math.cos(ang) * targetR;
        const wz = cz + Math.sin(ang) * targetR;
        if (!isPropCircleClear(wx, wz, 0.55, 2.8, false)) continue;
        const entry = this._lookupPackEntrySync(nSpec.packId, nSpec.assetId);
        const packNpc = useLoadedPacks
          ? this._instantiatePackAssetSync(nSpec.packId, nSpec.assetId, {
              seed: baseSeed + 211 + nIdx,
              polityId: profile.polityKey,
            })
          : null;
        const npcObj = packNpc || this._buildMicroVoxelTownspersonFallback(profile, nIdx);
        const baseYaw = Math.atan2(cx - wx, cz - wz);
        const mounted = mountSimpleProp(npcObj, wx, wz, baseYaw, placements.npcs, {
          category: 'town_npc',
          assetId: packNpc ? nSpec.assetId : 'micro_voxel_townsperson',
          packId: packNpc ? nSpec.packId : null,
          entry,
          roleZh: nSpec.roleZh,
          blockRadius: 0.72,
          packBacked: Boolean(packNpc),
        });
        if (mounted) {
          animatedActors.push({
            obj: npcObj,
            baseY: npcObj.position.y,
            baseYaw,
            phase: nIdx * 1.37,
          });
        }
        break;
      }
    }

    // 8. 3D Micro-Voxel Grass Blade Tufts, Wildflowers & Curb Pebbles (42 clusters)
    for (let gIdx = 0; gIdx < 48; gIdx += 1) {
      const t = gIdx / 47;
      const rad = 4.6 + t * 49.0;
      const ang = gIdx * 2.399963 + 1.19;
      const wx = cx + Math.cos(ang) * rad;
      const wz = cz + Math.sin(ang) * rad;
      if (Math.hypot(wx - cx, wz - cz) < 2.2) continue;
      if (isPointInL0ProtectedZone(wx, wz, 0.5)) continue;
      let hitBld = false;
      for (let b = 0; b < placedBuildingObbs.length; b += 1) {
        if (doesCircleOverlapObb2D(wx, wz, 0.36, placedBuildingObbs[b], 0.15)) {
          hitBld = true;
          break;
        }
      }
      if (hitBld) continue;
      const wy = this._sampleGroundY(wx, wz, fallbackY);
      const tuft = this._buildMicroVoxelGroundFloraCluster(profile, baseSeed + gIdx);
      tuft.position.set(wx, wy, wz);
      tuft.rotation.y = (gIdx * 1.7) % (Math.PI * 2);
      zoneGroup.add(tuft);
      totalVertices += Number(tuft.userData?.vertexCount || 144);
      placements.groundTufts.push({
        x: Number(wx.toFixed(2)),
        y: Number(wy.toFixed(2)),
        z: Number(wz.toFixed(2)),
        yaw: Number(tuft.rotation.y.toFixed(4)),
        radius: 0.38,
        category: 'ground_micro_flora',
        assetId: 'micro_voxel_grass_flower_tuft',
        packId: 'procedural_micro_voxel',
        packBacked: false,
      });
    }

    if (context.settlementId && !isPointInL0ProtectedZone(plazaFocusX,plazaFocusZ,5.5)) {
      const surface = blending.outerSurface({
        origin:{x:plazaFocusX,z:plazaFocusZ},segments:exclusion.roadSegments,
        palette:{primaryHex:profile.stoneHex,curbHex:profile.woodHex ?? 0x78604b},
        material:this._getOrCreateMaterial('graded_ground'),scope:zoneScope,
        clear:(x,z,r)=>isPropCircleClear(x,z,r,1),
      });
      zoneGroup.add(surface);
      totalVertices+=surface.userData.vertexCount;
    }
    blending.finish(zoneGroup,zoneScope);
    return {
      zoneKey: desc.zoneKey,
      isL0Masterplan: false,
      fromFixedHubModule: false,
      hubId: null,
      settlementId: context.settlementId || null,
      profileId: profile.profileId,
      polityKey: profile.polityKey,
      districtId: desc.districtId,
      districtViewsTouched: new Set(),
      isGrandFreeport: false,
      anchorX: cx,
      anchorZ: cz,
      unloadRadiusM: this.unloadRadiusM,
      packBacked: Boolean(useLoadedPacks),
      upgradeScheduled: false,
      lastTouchedSec: this._elapsedSec,
      scope: zoneScope,
      group: zoneGroup,
      placements,
      supportY: blending.supportY,
      roadCorridors: exclusion.roadSegments,
      animatedActors,
      totalVertices,
    };
  }

  /* ==========================================================================
   * OBB Inspection & Automated Clearance Verification API
   * ========================================================================== */

  /** Overlay the active zone without changing the underlying world height cache. */
  supportY(x, z, base) {
    let y = base;
    for (const zone of this._hydratedZones.values()) {
      if (zone.supportY) y = Math.max(y, zone.supportY(x, z, base));
    }
    return y;
  }

  /**
   * Returns all placed building 2D OBB records across active hydrated zones,
   * optionally filtered to a specific hubId / settlementId / zoneKey.
   */
  getPlacedBuildingObbs(hubOrSettlementId = null) {
    const canonicalTarget = hubOrSettlementId ? resolveCanonicalHubId(hubOrSettlementId) : null;
    const out = [];
    for (const zone of this._hydratedZones.values()) {
      if (hubOrSettlementId) {
        const matches =
          zone.zoneKey === hubOrSettlementId ||
          zone.hubId === hubOrSettlementId ||
          zone.settlementId === hubOrSettlementId ||
          (canonicalTarget && (zone.hubId === canonicalTarget || zone.zoneKey === `hub_masterplan_${canonicalTarget}`));
        if (!matches) continue;
      }
      for (const b of zone.placements.buildings || []) {
        if (!b.obb) continue;
        out.push({
          ...b.obb,
          assetId: b.assetId,
          packId: b.packId,
          zoneKey: zone.zoneKey,
          hubId: zone.hubId || null,
          settlementId: zone.settlementId || null,
          districtId: b.districtId || zone.districtId || null,
          isCenterpiece: Boolean(b.isCenterpiece),
          x: b.x,
          y: b.y,
          z: b.z,
        });
      }
    }
    return out;
  }

  /**
   * Audits all currently hydrated zones (or a single hub/settlement) for:
   *   - buildingOverlapCount (obbEdgeDistance2D < 0)
   *   - minBuildingClearanceM (minimum eave-to-eave OBB clearance in meters)
   *   - roadOverlapCount (buildings overlapping road/avenue corridors)
   *   - treeInWallCount (tree trunks overlapping building OBBs)
   *   - adjacentDuplicateCount (nearest-neighbor buildings < 26m apart sharing identical assetId)
   */
  auditHydratedSceneClearances(hubOrSettlementId = null) {
    const canonicalTarget = hubOrSettlementId ? resolveCanonicalHubId(hubOrSettlementId) : null;
    let buildingCount = 0;
    let buildingOverlapCount = 0;
    let subThresholdClearanceCount = 0;
    let minBuildingClearanceM = Infinity;
    let roadOverlapCount = 0;
    let treeInWallCount = 0;
    let adjacentDuplicateCount = 0;
    const violations = [];

    for (const zone of this._hydratedZones.values()) {
      if (hubOrSettlementId) {
        const matches =
          zone.zoneKey === hubOrSettlementId ||
          zone.hubId === hubOrSettlementId ||
          zone.settlementId === hubOrSettlementId ||
          (canonicalTarget && (zone.hubId === canonicalTarget || zone.zoneKey === `hub_masterplan_${canonicalTarget}`));
        if (!matches) continue;
      }

      const blds = (zone.placements.buildings || []).filter((b) => Boolean(b.obb));
      buildingCount += blds.length;

      for (let i = 0; i < blds.length; i += 1) {
        let nearestIdx = -1;
        let nearestDist = Infinity;

        for (let j = i + 1; j < blds.length; j += 1) {
          const gap = obbEdgeDistance2D(blds[i].obb, blds[j].obb);
          if (gap < minBuildingClearanceM) {
            minBuildingClearanceM = gap;
          }
          if (gap < 0) {
            buildingOverlapCount += 1;
            violations.push({
              type: 'building_overlap',
              zoneKey: zone.zoneKey,
              a: blds[i].id || blds[i].assetId,
              b: blds[j].id || blds[j].assetId,
              gapM: +gap.toFixed(3),
            });
          } else if (gap < MIN_BUILDING_OBB_CLEARANCE_M) {
            subThresholdClearanceCount += 1;
          }
        }

        for (let j = 0; j < blds.length; j += 1) {
          if (i === j) continue;
          const d = obbEdgeDistance2D(blds[i].obb, blds[j].obb);
          if (d < nearestDist) {
            nearestDist = d;
            nearestIdx = j;
          }
        }
        if (
          nearestIdx > i &&
          nearestDist < 26.0 &&
          blds[i].assetId &&
          blds[i].assetId === blds[nearestIdx].assetId
        ) {
          adjacentDuplicateCount += 1;
          violations.push({
            type: 'adjacent_duplicate_asset',
            zoneKey: zone.zoneKey,
            assetId: blds[i].assetId,
            gapM: +nearestDist.toFixed(3),
          });
        }

        const corridors = zone.roadCorridors || [];
        for (let r = 0; r < corridors.length; r += 1) {
          const seg = corridors[r];
          if (!blds[i].isCenterpiece && doesObbOverlapSegmentCorridor2D(blds[i].obb, seg.ax, seg.az, seg.bx, seg.bz, seg.halfWidth)) {
            roadOverlapCount += 1;
            violations.push({
              type: 'road_corridor_overlap',
              zoneKey: zone.zoneKey,
              building: blds[i].id || blds[i].assetId,
              roadId: seg.id,
            });
            break;
          }
        }
      }

      const trees = zone.placements.trees || [];
      for (let t = 0; t < trees.length; t += 1) {
        const tr = trees[t];
        const trunkR = Number(tr.trunkRadiusM ?? 0.48);
        for (let b = 0; b < blds.length; b += 1) {
          if (doesCircleOverlapObb2D(tr.x, tr.z, trunkR, blds[b].obb, 0)) {
            treeInWallCount += 1;
            violations.push({
              type: 'tree_trunk_in_building_wall',
              zoneKey: zone.zoneKey,
              tree: tr.id || tr.assetId,
              building: blds[b].id || blds[b].assetId,
            });
            break;
          }
        }
      }
    }

    return {
      buildingCount,
      buildingOverlapCount,
      subThresholdClearanceCount,
      minBuildingClearanceM: Number.isFinite(minBuildingClearanceM)
        ? +minBuildingClearanceM.toFixed(3)
        : Infinity,
      roadOverlapCount,
      treeInWallCount,
      adjacentDuplicateCount,
      violations,
    };
  }

  /**
   * Collects all hydrated buildings & interactive furniture props exposing rooms[], portals[],
   * interactionSockets[], or furnishingMeta across active zones.
   */
  getHydratedInteractivePropsAndRooms() {
    const buildingsWithRooms = [];
    const interactiveProps = [];
    for (const zone of this._hydratedZones.values()) {
      for (const b of zone.placements.buildings || []) {
        if (b.shellSpec || b.interiorMeta || (Array.isArray(b.rooms) && b.rooms.length > 0) || (Array.isArray(b.interactionSockets) && b.interactionSockets.length > 0) || b.buildingMeta) {
          buildingsWithRooms.push({ ...b, zoneKey: zone.zoneKey, hubId: zone.hubId });
        }
      }
      for (const p of zone.placements.props || []) {
        if (p.furnishingMeta || (Array.isArray(p.interactionSockets) && p.interactionSockets.length > 0)) {
          interactiveProps.push({ ...p, zoneKey: zone.zoneKey, hubId: zone.hubId });
        }
      }
    }
    return {
      buildingsWithRooms,
      interactiveProps,
    };
  }

  /* ==========================================================================
   * Per-Frame Tick, Spatial Queries, Unloading & Cleanup
   * ========================================================================== */

  tick(dt = 0.016, worldPos = null, context = null) {
    if (this._disposed) return;
    const safeDt = Math.max(0.001, Math.min(0.25, Number(dt) || 0.016));
    this._elapsedSec += safeDt;

    if (worldPos && typeof worldPos.x === 'number' && typeof worldPos.z === 'number') {
      this.pruneDistantZones(worldPos.x, worldPos.z);
      if (context) {
        this.hydrateAroundWorldPos(worldPos, context, { pruneDistant: false });
      }
    }

    if (worldPos) this.assetRuntime.update(worldPos,this._elapsedSec,
      context?.hourOfDay ?? this.worldDirector?._hourOfDay ?? 12);
    for (const zone of this._hydratedZones.values()) {
      const actors = zone.animatedActors;
      for (let i = 0; i < actors.length; i += 1) {
        const a = actors[i];
        if (!a.obj) continue;
        a.obj.rotation.y = a.baseYaw + Math.sin(this._elapsedSec * 0.9 + a.phase) * 0.16;
      }
    }
  }

  queryHydratedEntitiesNear(wx, wz, radiusM = this.hydrationRadiusM) {
    const rSq = radiusM * radiusM;
    const result = {
      buildings: [],
      trees: [],
      props: [],
      lanterns: [],
      stalls: [],
      npcs: [],
      onlineVisitors: [],
      streetFurniture: [],
      groundTufts: [],
      totalCount: 0,
    };
    for (const zone of this._hydratedZones.values()) {
      for (const key of [
        'buildings',
        'trees',
        'props',
        'lanterns',
        'stalls',
        'npcs',
        'onlineVisitors',
        'streetFurniture',
        'groundTufts',
      ]) {
        const arr = zone.placements[key] || [];
        for (let i = 0; i < arr.length; i += 1) {
          const item = arr[i];
          const dx = item.x - wx;
          const dz = item.z - wz;
          if (dx * dx + dz * dz <= rSq) {
            result[key].push(item);
          }
        }
      }
    }
    result.totalCount =
      result.buildings.length +
      result.trees.length +
      result.props.length +
      result.npcs.length +
      result.onlineVisitors.length +
      result.groundTufts.length;
    return result;
  }

  unloadZone(zoneKey) {
    const zone = this._hydratedZones.get(zoneKey);
    if (!zone) return false;
    this._hydratedZones.delete(zoneKey);
    zone.animatedActors.length = 0;
    zone.scope.dispose();
    const hadInteractive = (zone.placements?.buildings?.length || 0) > 0 || (zone.placements?.props?.length || 0) > 0;
    if (this._onZoneUnloaded) {
      this._onZoneUnloaded(zoneKey, zone);
    } else if (hadInteractive && this._spatialEvidence) {
      this._spatialEvidence.invalidate('zone_unloaded');
    }
    return true;
  }

  pruneDistantZones(wx, wz, customUnloadRadiusM = undefined) {
    const hasCustomRadius = customUnloadRadiusM !== undefined && Number.isFinite(Number(customUnloadRadiusM));
    let unloaded = 0;
    for (const [zoneKey, zone] of Array.from(this._hydratedZones.entries())) {
      const effRadius = hasCustomRadius
        ? Number(customUnloadRadiusM)
        : Math.max(this.unloadRadiusM, Number(zone.unloadRadiusM || this.unloadRadiusM));
      const dx = zone.anchorX - wx;
      const dz = zone.anchorZ - wz;
      if (dx * dx + dz * dz > effRadius * effRadius) {
        const weight = zone.districtViewsTouched && zone.districtViewsTouched.size > 1
          ? zone.districtViewsTouched.size
          : 1;
        this.unloadZone(zoneKey);
        unloaded += weight;
      }
    }
    return unloaded;
  }

  getStats() {
    let buildings = 0;
    let trees = 0;
    let props = 0;
    let npcs = 0;
    let onlineVisitors = 0;
    let groundTufts = 0;
    let packBackedZones = 0;
    let l0MasterplanZones = 0;
    let totalVertices = 0;
    for (const z of this._hydratedZones.values()) {
      buildings += z.placements.buildings.length;
      trees += z.placements.trees.length;
      props += z.placements.props.length;
      npcs += z.placements.npcs.length;
      onlineVisitors += (z.placements.onlineVisitors || []).length;
      groundTufts += z.placements.groundTufts.length;
      totalVertices += z.totalVertices;
      if (z.packBacked) packBackedZones += 1;
      if (z.isL0Masterplan) l0MasterplanZones += 1;
    }
    return {
      activeZones: this._hydratedZones.size,
      l0MasterplanZones,
      packBackedZones,
      loadedPackCount: this._packEntryMapCache.size,
      packFailures: Object.fromEntries(this._packFailures),
      renderedBuildings: { ...this.assetRuntime.budget.frame },
      cachedPrototypeCount: this._prototypeTemplateCache.size,
      buildings,
      trees,
      props,
      npcs,
      onlineVisitors,
      groundTufts,
      totalVertices,
      scopeStats: this._rootScope.getStats(),
    };
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    for (const key of Array.from(this._hydratedZones.keys())) {
      this.unloadZone(key);
    }
    this._hydratedZones.clear();
    if (this._spatialUnsub) {
      this._spatialUnsub();
      this._spatialUnsub = null;
    }
    if (this._ownsSpatialEvidence && this._spatialEvidence) {
      this._spatialEvidence.dispose?.();
    }
    this._spatialEvidence = null;
    this._ownsSpatialEvidence = false;
    this._spatialWorld = null;
    this._spatialTemplateKeys.clear();
    this._spatialFailedTemplateKeys.clear();
    this._lastSpatialRevision = null;
    this._lastBuildFailure = null;
    this.sceneAssets.dispose();
    this.assetRuntime.dispose();
    this._prototypeTemplateCache.clear();
    this._failedTemplateCache.clear();
    this._failedPackKeys.clear();
    this._proceduralGeometryCache.clear();
    this._materials.clear();
    this._packEntryMapCache.clear();
    this._packLoadPromises.clear();
    this._packFailures.clear();
    if (this._ownsPackLoader) this.loader.dispose();
    this._rootScope.dispose();
  }
}

export function createPackWorldHydrator(options = {}) {
  return new PackWorldHydrator(options);
}
