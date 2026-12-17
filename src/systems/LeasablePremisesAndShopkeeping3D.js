/**
 * src/systems/LeasablePremisesAndShopkeeping3D.js
 * Chronicles of the Cinder Crown (烬冠之门) - V19 R1-07 Flagship Module
 *
 * Leasable Commercial & Residential Premises, 0.5m Grid 3D Micro-Voxel Interior Free-Furnishing,
 * On-Site Doorway Signboard & Property Steward Lease Contracts, 3D Shelf/Rack Merchandise Sculpt Display,
 * Dual-Track Guild Hiring & Hidden-Affinity NPC Invitation, Live 3D Staff Shift & Walk-In Customer AI,
 * Physical Ironbound Strongbox Revenue Collection, and Deterministic Save/Load Serialization.
 *
 * Strict Engineering & Style Invariants:
 * - 0 Unicode Emoji characters anywhere in code, strings, or comments.
 * - 0 spaced middle-dots (' \u00b7 ') anywhere in code, strings, or comments.
 * - 0 smooth or primitive Three.js geometries (no Sphere/Cylinder/Cone/Capsule/Torus/BoxGeometry);
 *   100% of exterior signboards, interior shells, 42 furnishings, 3D merchandise items, strongboxes,
 *   and staff/customer figures use stepped MicroVoxelVolume -> BufferGeometry.
 */

import * as THREE from 'three';
import { t, resolveTerm } from '../i18n/index.js';
import {
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
  MicroVoxelVolume,
  buildGreedyVoxelGeometry,
  buildVoxelMeshGroup,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
} from '../engine/VoxelMesherAndShaders.js';
import {
  PolymorphicEntityBase,
  LeasablePremisesArchetypeBase as UpstreamLeasablePremisesBase,
  PlaceableInteriorFurnishingBase,
  HiredNpcStaffContractBase,
  INTERIOR_FURNISHING_SLOT_TYPES,
  INTERIOR_FURNISHING_SLOT_TYPE_LIST,
  HIRED_NPC_STAFF_ROLES,
} from '../registry/PolymorphicBaseClasses.js';
import {
  BuildingCollisionLayer,
  STANDARD_CHARACTER_CAPSULE,
  MIN_SINGLE_PORTAL_CLEAR_WIDTH_M,
} from '../physics/BuildingPhysics.js';
import { createInteractionSocket } from '../physics/InteractionSocket.js';
import { validatePlotLocalDocument } from '../contracts/validators.js';
import { createPlotId, createWorldId, isValidIdentityId } from '../core/IdentityIds.js';
import { createResidentProfessions } from '../domain/professions/ResidentProfessions.js';

const _STAFF_DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
function isExactStaffIdentityId(value) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= 256 &&
    value.trim() === value &&
    !_STAFF_DANGEROUS_KEYS.has(value)
  );
}

/* ============================================================================
 * 0. Constants, Palettes & Deterministic Math Helpers
 * ========================================================================== */

export const PREMISES_GRID_CELL_M = 0.5;
export const PREMISES_FURNISHING_VOXEL_SIZE_M = 0.05;
export const PREMISES_SHELL_VOXEL_SIZE_M = 0.125;
export const PREMISES_MERCH_VOXEL_SIZE_M = 0.035;
export const PREMISES_ON_SITE_INTERACTION_RADIUS_M = 6.5;
export const PREMISES_STRONGBOX_INTERACTION_RADIUS_M = 4.5;
export const PREMISES_PORTAL_CLEARANCE_RADIUS_M = MIN_SINGLE_PORTAL_CLEAR_WIDTH_M;
export const PREMISES_ACTOR_CAPSULE_RADIUS_M = STANDARD_CHARACTER_CAPSULE.radius;
export const PREMISES_ACTOR_CAPSULE_HEIGHT_M = STANDARD_CHARACTER_CAPSULE.height;
export const PREMISES_MIN_WEEKLY_RENT_GP = 20;
export const PREMISES_MAX_WEEKLY_RENT_GP = 140;
export const STAFF_MIN_DAILY_WAGE_GP = 4;
export const STAFF_MAX_DAILY_WAGE_GP = 16;
export const PREMISES_DAILY_REVENUE_SOFT_CAP_GP = 165;
export const PREMISES_DAILY_NET_PROFIT_MIN_ACTIVE_GP = 12;
export const PREMISES_DAILY_NET_PROFIT_MAX_CAP_GP = 135;

export const PREMISES_STRUCTURAL_STATES = Object.freeze({
  RAMSHACKLE_SHANTY: 'ramshackle_shanty',
  WEATHERPROOF_TILED_SHOPFRONT: 'weatherproof_tiled_shopfront',
});

export const PREMISES_RENOVATION_MATERIAL_REQUIREMENTS = Object.freeze({
  timberBundles: Object.freeze({
    requiredQty: 2,
    nameZh: '风干橡木原木板材捆',
    acceptedItemIds: Object.freeze([
      'seasoned_oak_plank_bundle',
      'oak_timber',
      'raw_timber_logs',
      'comm_waterwheel_oak_timber',
      'timber',
    ]),
  }),
  ashlarStones: Object.freeze({
    requiredQty: 1,
    nameZh: '切角花岗条石托盘',
    acceptedItemIds: Object.freeze([
      'cut_ashlar_granite_pallet',
      'ms_dressed_limestone_ashlar_pack',
      'cut_ashlar_stone',
      'ashlar_stone',
      'stone',
    ]),
  }),
  kilnRoofTiles: Object.freeze({
    requiredQty: 2,
    nameZh: '窑烧青灰陶瓦箱',
    acceptedItemIds: Object.freeze([
      'kiln_slate_roof_tile_crate',
      'blue_grey_clay_tiles',
      'kiln_roof_tiles',
      'roof_tiles',
      'tile',
    ]),
  }),
});

export const PREMISES_FIVE_ARCHETYPE_MODES_CATALOG = Object.freeze({
  cozy_homestead_residence: Object.freeze({
    id: 'cozy_homestead_residence',
    nameZh: '温馨自住雅舍',
    isCommercial: false,
    signatureFixtureIds: Object.freeze([
      'four_poster_velvet_canopy_bed',
      'campaign_timber_cot_bed',
      'hearthstone_brick_fireplace_mantel',
      'sisal_cat_scratching_post_nest',
      'hunter_hound_plaid_cushion_bowl',
      'scholar_walnut_bookshelf',
      'double_door_cedar_wardrobe',
      'oak_hall_coat_rack',
    ]),
    recommendedStaffRoles: Object.freeze(['guard']),
    trafficMultiplier: 0.0,
    summaryZh: '安设橡木软床、松柴壁炉、萌宠暖窝、藏书架与衣帽架，享高品质长休增益、随行萌宠看家与私家藏品陈列。',
  }),
  bustling_tavern_restaurant: Object.freeze({
    id: 'bustling_tavern_restaurant',
    nameZh: '自营烟火餐馆酒肆',
    isCommercial: true,
    signatureFixtureIds: Object.freeze([
      'square_oak_tavern_dining_table',
      'long_pine_caravan_feast_table',
      'carved_highback_oak_chair',
      'tavern_oak_bartender_bar',
      'dwarven_oak_ale_ferment_tun',
      'cast_iron_double_wok_hearth',
      'corner_bard_lute_stage',
    ]),
    recommendedStaffRoles: Object.freeze(['cook', 'clerk', 'bard', 'shopkeeper']),
    trafficMultiplier: 1.24,
    summaryZh: '摆设方桌木椅、酒保吧台与橡木酒桶，聘大厨颠勺、跑堂端上24类精制器皿热菜美酒、驻唱琴师抚鲁特琴聚拢口碑。',
  }),
  artisan_smithy_alchemy_workshop: Object.freeze({
    id: 'artisan_smithy_alchemy_workshop',
    nameZh: '百工铁匠与炼药工坊',
    isCommercial: true,
    signatureFixtureIds: Object.freeze([
      'blacksmith_bellows_anvil_forge',
      'blast_bellows_smelting_furnace',
      'alchemist_copper_distillation_bench',
      'hundred_arms_oak_weapon_rack',
      'alchemist_glass_potion_cabinet',
    ]),
    recommendedStaffRoles: Object.freeze(['artisan', 'shopkeeper', 'buyer']),
    trafficMultiplier: 1.16,
    summaryZh: '安设鼓风高炉、铁砧与曲颈甑蒸馏台，由铁匠与药师帮工代为看火碎矿并展售自铸兵刃与灵药剑油。',
  }),
  silk_fashion_florist_boutique: Object.freeze({
    id: 'silk_fashion_florist_boutique',
    nameZh: '锦衣染艺与鲜花雅铺',
    isCommercial: true,
    signatureFixtureIds: Object.freeze([
      'tailor_dress_mannequin',
      'stone_indigo_dye_vat',
      'five_color_flower_barrel',
      'crimson_gold_brocade_floor_rug',
      'carved_cedar_folding_screen',
    ]),
    recommendedStaffRoles: Object.freeze(['tailor_florist', 'shopkeeper', 'clerk']),
    trafficMultiplier: 1.2,
    summaryZh: '陈设量裁木制衣架台、青石染缸与五彩鲜花木桶，展售亲手裁制染色的七部位华服与庄园鲜花花束。',
  }),
  subterranean_lantern_waystation: Object.freeze({
    id: 'subterranean_lantern_waystation',
    nameZh: '地下暗河提灯商栈',
    isCommercial: true,
    signatureFixtureIds: Object.freeze([
      'biolum_crystal_mushroom_lantern',
      'underdark_spore_drying_brazier_rack',
      'gourmet_warm_stone_dish_counter',
      'riveted_ironbound_storage_chest',
    ]),
    recommendedStaffRoles: Object.freeze(['cook', 'artisan', 'guard']),
    trafficMultiplier: 1.18,
    summaryZh: '依托地下暗河石拱栈位，为矿工与迷宫探险队供应矿镐提灯、净制荧光孢子与滚烫暗河盲虾热汤。',
  }),
});

export const TABLEWARE_24_SERVING_VESSELS_POOL = Object.freeze([
  { vesselId: 'vessel_blue_white_soup_bowl', dishNameZh: '青花大碗手工红烧牛肉面', vesselColor: 0xebeef2, foodColor: 0xc96d24 },
  { vesselId: 'vessel_walnut_charcuterie_board', dishNameZh: '胡桃木盘脆皮蜜汁烤乳猪', vesselColor: 0x5b3e26, foodColor: 0xb85d28 },
  { vesselId: 'vessel_cast_iron_sizzle_skillet', dishNameZh: '黑铸铁木垫炙烤黑椒T骨牛排', vesselColor: 0x2f3338, foodColor: 0x8c4423 },
  { vesselId: 'vessel_copper_charcoal_hotpot', dishNameZh: '紫铜炭火红油涮羊肉小火锅', vesselColor: 0xb5653b, foodColor: 0xd93848 },
  { vesselId: 'vessel_bamboo_double_steamer', dishNameZh: '双层青竹蒸屉鲜虾蟹黄小笼包', vesselColor: 0x8cb359, foodColor: 0xf6f4ec },
  { vesselId: 'vessel_earthenware_casserole', dishNameZh: '粗陶双耳砂锅红酒慢炖牛腩', vesselColor: 0x6e3720, foodColor: 0x9c4a27 },
  { vesselId: 'vessel_gilded_porcelain_dinner_plate', dishNameZh: '白瓷描金盘果木烟熏脆皮烤鸭', vesselColor: 0xf0ece1, foodColor: 0xa8322d },
  { vesselId: 'vessel_hinoki_sashimi_boat', dishNameZh: '桧木冰镇海胆甜虾刺身船', vesselColor: 0xc9a375, foodColor: 0xf59e1d },
  { vesselId: 'vessel_three_tier_silver_dessert_stand', dishNameZh: '三层纯银架皇家下午茶甜点塔', vesselColor: 0xb7c2cc, foodColor: 0xe5989b },
  { vesselId: 'vessel_lotus_leaf_bamboo_basket', dishNameZh: '鲜荷叶竹编篮腊味糯米鸡', vesselColor: 0xb38b5d, foodColor: 0x3b7346 },
  { vesselId: 'vessel_granite_bibimbap_stone_bowl', dishNameZh: '花岗岩石锅太阳蛋牛肉拌饭', vesselColor: 0x4d5157, foodColor: 0xf59e1d },
  { vesselId: 'vessel_bronze_footed_compote', dishNameZh: '青铜高足果盘黄金乡蜜苹果', vesselColor: 0xc99c42, foodColor: 0xd93848 },
  { vesselId: 'vessel_wicker_bread_basket', dishNameZh: '柳条面包篮蒜香黄油法棍', vesselColor: 0xb38b5d, foodColor: 0xc98a3e },
  { vesselId: 'vessel_oak_salad_bowl_with_spoon', dishNameZh: '橡木沙拉大钵烟熏鸭胸鲜蔬', vesselColor: 0x946b45, foodColor: 0x58945c },
  { vesselId: 'vessel_iron_hooped_oak_tankard', dishNameZh: '铁箍橡木杯铜砧黑麦世涛啤', vesselColor: 0x765233, foodColor: 0xdfd7c5 },
  { vesselId: 'vessel_chased_silver_wine_goblet', dishNameZh: '錾花纯银高脚杯晨辉赤霞珠干红', vesselColor: 0xb7c2cc, foodColor: 0x7d2930 },
  { vesselId: 'vessel_crystal_champagne_flute', dishNameZh: '水晶高脚杯桃红起泡葡萄酿', vesselColor: 0x7ec8d9, foodColor: 0xf0c24b },
  { vesselId: 'vessel_red_clay_sealed_wine_jar_and_bowl', dishNameZh: '红泥拍封酒坛十年花雕黄酒', vesselColor: 0x874b3a, foodColor: 0xd93848 },
  { vesselId: 'vessel_swan_neck_glass_decanter', dishNameZh: '曲颈玻璃醒酒壶桑葚紫晶果酒', vesselColor: 0x7ec8d9, foodColor: 0x6c3d8e },
  { vesselId: 'vessel_dwarven_twin_ear_pewter_cup', dishNameZh: '矮人双耳锡杯泥煤烟熏麦芽烈酒', vesselColor: 0x878c94, foodColor: 0xc98a3e },
  { vesselId: 'vessel_steppe_oxhorn_kumis_horn', dishNameZh: '塞北银箍牛角杯草原发酵马奶酒', vesselColor: 0xdfd7c5, foodColor: 0xf6f4ec },
  { vesselId: 'vessel_celadon_sake_flask_and_cups', dishNameZh: '青瓷酒壶小盅春樱吟酿清酒', vesselColor: 0x9ec5b2, foodColor: 0xcbeaf2 },
  { vesselId: 'vessel_zisha_teapot_and_twin_cups', dishNameZh: '紫砂茶壶双盏云峰明前春茶', vesselColor: 0x6e3b2c, foodColor: 0x58945c },
  { vesselId: 'vessel_sailor_brass_hip_flask', dishNameZh: '水手黄铜扁壶南洋香料黑朗姆', vesselColor: 0xc99c42, foodColor: 0x5b3e26 },
]);

export const ALLOWED_FURNISHING_ROTATIONS_DEG = Object.freeze([0, 90, 180, 270]);

export const PREMISES_PALETTE = Object.freeze({
  oakDark: 0x5b3e26,
  oakMid: 0x765233,
  oakLight: 0x946b45,
  pineWarm: 0xb38b5d,
  pineLight: 0xc9a375,
  cedarRed: 0x6e3b2c,
  walnutDeep: 0x452d1c,
  stoneDark: 0x4d5157,
  stoneMid: 0x696e75,
  stoneLight: 0x878c94,
  cobbleMoss: 0x586652,
  brickTerracotta: 0x874b3a,
  brickHearth: 0x733a2d,
  plasterCream: 0xd6cab4,
  plasterWarm: 0xc4b49a,
  ironDark: 0x2f3338,
  ironSteel: 0x59616b,
  silverBlade: 0xb7c2cc,
  brassGold: 0xc99c42,
  copperWarm: 0xb5653b,
  velvetCrimson: 0x7d2930,
  velvetNavy: 0x273a54,
  clothLinen: 0xdfd7c5,
  woolGreen: 0x3f6148,
  glassCyan: 0x7ec8d9,
  icePale: 0xcbeaf2,
  leafEmerald: 0x3b7346,
  leafLight: 0x58945c,
  emberGlow: 0xff6e24,
  lanternAmber: 0xffbe4f,
  biolumCyan: 0x3cf0c8,
  potionRuby: 0xd93848,
  potionEmerald: 0x34c77b,
  goldCoin: 0xf0c24b,
  fishSilver: 0x8fa7b8,
  roastMeat: 0x9c4a27,
  breadCrust: 0xc98a3e,
  slimeAqua: 0x4fd6e8,
});

function clampNum(v, lo, hi) {
  const n = Number(v);
  if (!Number.isFinite(n)) return lo;
  return n < lo ? lo : n > hi ? hi : n;
}

export function normalizeFurnishingRotationDeg(rawDeg) {
  const n = Number(rawDeg) || 0;
  const snappedQuarter = (((Math.round(n / 90) % 4) + 4) % 4) * 90;
  return snappedQuarter;
}

export function snapToHalfMeterGrid(coordM) {
  const n = Number(coordM);
  if (!Number.isFinite(n)) return 0;
  return Math.round(n / PREMISES_GRID_CELL_M) * PREMISES_GRID_CELL_M;
}

function hashString32(input) {
  const s = String(input ?? 'cinder-v19-premises');
  let h = 0x811c9dc5 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function seededFloat01(seedStr, salt = 0) {
  let h = (hashString32(seedStr) ^ Math.imul(Number(salt) | 0, 0x9e3779b9)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 0xffffffff;
}

function assertCleanTextInvariant(text) {
  const s = String(text ?? '');
  return s.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, '').replace(/ \u00b7 /g, ' | ');
}

function disposeVoxelGroupGeometries(rootObj) {
  if (!rootObj || typeof rootObj.traverse !== 'function') return;
  rootObj.traverse((node) => {
    if (node.isMesh && node.geometry) {
      node.geometry.dispose?.();
    }
  });
}

/* ============================================================================
 * 1. Polymorphic Base Classes (Verified Upstream Named Imports - Zero Missing Exports)
 * ========================================================================== */

function resolveFunctionalSlotTypeForFurnishing(config = {}) {
  if (
    typeof config.functionalSlotType === 'string' &&
    INTERIOR_FURNISHING_SLOT_TYPE_LIST.includes(config.functionalSlotType)
  ) {
    return config.functionalSlotType;
  }
  const cat = String(config.category || '');
  const shape = String(config.shapeStyle || '');
  const id = String(config.id || '');
  if (cat === 'counter_bar') return INTERIOR_FURNISHING_SLOT_TYPES.COUNTER;
  if (cat === 'display_rack') return INTERIOR_FURNISHING_SLOT_TYPES.DISPLAY_SHELF;
  if (cat === 'artisan_station') {
    if (shape === 'double_wok_hearth' || id.includes('hearth')) {
      return INTERIOR_FURNISHING_SLOT_TYPES.COOKING_HEARTH;
    }
    return INTERIOR_FURNISHING_SLOT_TYPES.WORKBENCH_ANVIL;
  }
  if (cat === 'bed_storage') {
    if (shape === 'canopy_bed' || shape === 'single_bed' || id.includes('bed')) {
      return INTERIOR_FURNISHING_SLOT_TYPES.BED_REST;
    }
    return INTERIOR_FURNISHING_SLOT_TYPES.STORAGE_CHEST;
  }
  if (cat === 'table_seating') return INTERIOR_FURNISHING_SLOT_TYPES.DINING_TABLE;
  if (cat === 'warm_lighting') return INTERIOR_FURNISHING_SLOT_TYPES.LIGHTING;
  if (cat === 'pet_companion') return INTERIOR_FURNISHING_SLOT_TYPES.PET_BED;
  if (shape === 'fireplace') return INTERIOR_FURNISHING_SLOT_TYPES.COOKING_HEARTH;
  return INTERIOR_FURNISHING_SLOT_TYPES.DECOR;
}

const VALID_UPSTREAM_STAFF_ROLE_VALUES = Object.freeze(Object.values(HIRED_NPC_STAFF_ROLES));

export class LeasablePremisesArchetypeBase extends UpstreamLeasablePremisesBase {
  constructor(config = {}) {
    super(config);
    this.id = String(config.id || '');
    this.nameZh = assertCleanTextInvariant(config.nameZh || this.id);
    this.subtitleZh = assertCleanTextInvariant(config.subtitleZh || '');
    this.regionType = String(config.regionType || 'town');
    this.settlementOrZoneId = String(config.settlementOrZoneId || 'mill_gorge_post');
    this.usageCategory = String(config.usageCategory || 'commercial_and_living');
    this.recommendedBusinessModes = Object.freeze([...(config.recommendedBusinessModes || ['general_goods'])]);
    this.weeklyRentGp = clampNum(
      Math.round(Number(config.weeklyRentGp) || 35),
      PREMISES_MIN_WEEKLY_RENT_GP,
      PREMISES_MAX_WEEKLY_RENT_GP
    );
    this.securityDepositGp = clampNum(
      Math.round(Number(config.securityDepositGp ?? this.weeklyRentGp)),
      PREMISES_MIN_WEEKLY_RENT_GP,
      PREMISES_MAX_WEEKLY_RENT_GP * 2
    );
    this.worldPos = Object.freeze({
      x: Number(config.worldPos?.x ?? 0),
      y: Number(config.worldPos?.y ?? 5),
      z: Number(config.worldPos?.z ?? 0),
      floorNumber: Number(config.worldPos?.floorNumber ?? 0),
    });
    this.interiorDimensionsM = Object.freeze({
      widthM: snapToHalfMeterGrid(config.interiorDimensionsM?.widthM ?? 10.0),
      depthM: snapToHalfMeterGrid(config.interiorDimensionsM?.depthM ?? 8.0),
      ceilingHeightM: Number(config.interiorDimensionsM?.ceilingHeightM ?? 3.8),
    });
    this.doorLocalPos = Object.freeze({
      x: snapToHalfMeterGrid(config.doorLocalPos?.x ?? this.interiorDimensionsM.widthM * 0.5),
      z: snapToHalfMeterGrid(config.doorLocalPos?.z ?? this.interiorDimensionsM.depthM),
    });
    this.signboardExteriorOffset = Object.freeze({
      x: Number(config.signboardExteriorOffset?.x ?? 1.65),
      y: Number(config.signboardExteriorOffset?.y ?? 0.0),
      z: Number(config.signboardExteriorOffset?.z ?? 1.15),
    });
    this.propertyStewardNpc = Object.freeze({
      stewardId: String(config.propertyStewardNpc?.stewardId || `steward_${this.id}`),
      nameZh: assertCleanTextInvariant(config.propertyStewardNpc?.nameZh || '坊市房产管事'),
      titleZh: assertCleanTextInvariant(config.propertyStewardNpc?.titleZh || '坊市房契牙人'),
      offsetX: Number(config.propertyStewardNpc?.offsetX ?? -1.85),
      offsetZ: Number(config.propertyStewardNpc?.offsetZ ?? 1.35),
    });
    this.maxStaffSlots = clampNum(Math.round(Number(config.maxStaffSlots) || 4), 1, 6);
    this.baseDailyFootTraffic = clampNum(Math.round(Number(config.baseDailyFootTraffic) || 14), 0, 36);
    this.wallStyle = String(config.wallStyle || 'timber_plaster');
    this.loreZh = assertCleanTextInvariant(config.loreZh || '');
  }

  getDoorwayWorldInteractionPoint() {
    return {
      x: Number((this.worldPos.x + this.signboardExteriorOffset.x * 0.5).toFixed(3)),
      y: this.worldPos.y,
      z: Number((this.worldPos.z + this.signboardExteriorOffset.z).toFixed(3)),
      floorNumber: this.worldPos.floorNumber,
    };
  }

  evaluateOnSiteProximity(actorContext = {}, maxRadiusM = PREMISES_ON_SITE_INTERACTION_RADIUS_M) {
    const pos = actorContext?.position || actorContext?.actorPos || actorContext;
    if (!pos || !Number.isFinite(Number(pos.x)) || !Number.isFinite(Number(pos.z))) {
      return {
        onSite: false,
        reason: 'MISSING_ACTOR_WORLD_POSITION',
        distanceM: Infinity,
        requiredMaxDistanceM: maxRadiusM,
      };
    }
    const actorFloor = Number(actorContext?.floorNumber ?? pos?.floorNumber ?? 0);
    if (actorFloor !== this.worldPos.floorNumber) {
      return {
        onSite: false,
        reason: 'FLOOR_STRATUM_MISMATCH',
        actorFloor,
        premisesFloor: this.worldPos.floorNumber,
        distanceM: Infinity,
        requiredMaxDistanceM: maxRadiusM,
      };
    }
    const doorPt = this.getDoorwayWorldInteractionPoint();
    const distXZ = Math.hypot(Number(pos.x) - doorPt.x, Number(pos.z) - doorPt.z);
    return {
      onSite: distXZ <= maxRadiusM,
      reason: distXZ <= maxRadiusM ? 'OK_ON_SITE' : 'TOO_FAR_FROM_PREMISES_DOORWAY',
      distanceM: Number(distXZ.toFixed(3)),
      requiredMaxDistanceM: maxRadiusM,
      doorwayPoint: doorPt,
    };
  }
}

export class InteriorFurnishingArchetypeBase extends PlaceableInteriorFurnishingBase {
  constructor(config = {}) {
    const resolvedSlotType = resolveFunctionalSlotTypeForFurnishing(config);
    const widthM = Math.max(0.5, snapToHalfMeterGrid(config.footprintM?.widthM ?? 1.0));
    const depthM = Math.max(0.5, snapToHalfMeterGrid(config.footprintM?.depthM ?? 1.0));
    const heightM = Math.max(0.1, Number(config.footprintM?.heightM ?? 1.0));
    const costGp = clampNum(Math.round(Number(config.costGp) || 18), 4, 240);
    super({
      ...config,
      functionalSlotType: resolvedSlotType,
      footprintW: Math.max(1, Math.round(widthM / PREMISES_GRID_CELL_M)),
      footprintD: Math.max(1, Math.round(depthM / PREMISES_GRID_CELL_M)),
      heightM,
      purchaseCostGp: costGp,
    });
    this.id = String(config.id || '');
    this.nameZh = assertCleanTextInvariant(config.nameZh || this.id);
    this.category = String(config.category || 'carpet_decor');
    this.categoryNameZh = assertCleanTextInvariant(config.categoryNameZh || '室内陈设');
    this.footprintM = Object.freeze({
      widthM: Math.max(0.5, snapToHalfMeterGrid(config.footprintM?.widthM ?? 1.0)),
      depthM: Math.max(0.5, snapToHalfMeterGrid(config.footprintM?.depthM ?? 1.0)),
      heightM: Math.max(0.1, Number(config.footprintM?.heightM ?? 1.0)),
    });
    this.costGp = clampNum(Math.round(Number(config.costGp) || 18), 4, 240);
    this.resaleRefundRatio = 0.75;
    this.appealBonus = Number(config.appealBonus ?? 2);
    this.comfortBonus = Number(config.comfortBonus ?? 1);
    this.storageCapacitySlots = Math.max(0, Math.round(Number(config.storageCapacitySlots) || 0));
    this.customerSeats = Math.max(0, Math.round(Number(config.customerSeats) || 0));
    this.workstationRole = config.workstationRole ? String(config.workstationRole) : null;
    this.isStrongboxReceptacle = Boolean(config.isStrongboxReceptacle);
    this.displaySlots = Object.freeze([...(config.displaySlots || [])]);
    this.acceptedMerchCategories = Object.freeze([...(config.acceptedMerchCategories || [])]);
    this.shapeStyle = String(config.shapeStyle || 'cabinet');
    this.primaryColor = Number(config.primaryColor ?? PREMISES_PALETTE.oakMid);
    this.secondaryColor = Number(config.secondaryColor ?? PREMISES_PALETTE.ironSteel);
    this.accentColor = Number(config.accentColor ?? PREMISES_PALETTE.brassGold);
    this.emissiveColor = config.emissiveColor ? Number(config.emissiveColor) : 0;
    this.descZh = assertCleanTextInvariant(config.descZh || '');
  }

  isWalkableFloorDecor() {
    return this.shapeStyle === 'brocade_rug' || this.footprintM.heightM <= 0.15;
  }

  getRotatedFootprintM(rotationDeg = 0) {
    const rot = normalizeFurnishingRotationDeg(rotationDeg);
    const swapped = rot === 90 || rot === 270;
    return {
      widthM: swapped ? this.footprintM.depthM : this.footprintM.widthM,
      depthM: swapped ? this.footprintM.widthM : this.footprintM.depthM,
      heightM: this.footprintM.heightM,
      rotationDeg: rot,
    };
  }
}

export class MerchandiseDisplayItemArchetypeBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);
    this.id = String(config.id || '');
    this.nameZh = assertCleanTextInvariant(config.nameZh || this.id);
    this.merchCategory = String(config.merchCategory || 'adventurer_supply');
    this.baseValueGp = clampNum(Number(config.baseValueGp) || 8, 1, 180);
    this.maxFairPriceMultiplier = 2.2;
    this.sculptStyle = String(config.sculptStyle || 'crate_jar');
    this.primaryColor = Number(config.primaryColor ?? PREMISES_PALETTE.breadCrust);
    this.secondaryColor = Number(config.secondaryColor ?? PREMISES_PALETTE.clothLinen);
  }
}

export class PremisesStaffRoleArchetypeBase extends HiredNpcStaffContractBase {
  constructor(config = {}) {
    const rawRoleId = String(config.id || config.staffRole || HIRED_NPC_STAFF_ROLES.CLERK);
    const upstreamRole = VALID_UPSTREAM_STAFF_ROLE_VALUES.includes(rawRoleId)
      ? rawRoleId
      : HIRED_NPC_STAFF_ROLES.CLERK;
    super({
      ...config,
      staffRole: upstreamRole,
      baseDailyWageGp: clampNum(Number(config.dailyWageMinGp) || 6, STAFF_MIN_DAILY_WAGE_GP, STAFF_MAX_DAILY_WAGE_GP),
    });
    this.id = String(config.id || '');
    this.nameZh = assertCleanTextInvariant(config.nameZh || this.id);
    this.dailyWageMinGp = clampNum(Number(config.dailyWageMinGp) || 5, STAFF_MIN_DAILY_WAGE_GP, STAFF_MAX_DAILY_WAGE_GP);
    this.dailyWageMaxGp = clampNum(Number(config.dailyWageMaxGp) || 12, this.dailyWageMinGp, STAFF_MAX_DAILY_WAGE_GP);
    this.preferredStationCategories = Object.freeze([...(config.preferredStationCategories || ['counter_bar'])]);
    this.workPoseId = String(config.workPoseId || 'abacus_tally');
    this.shiftStartHour = Number(config.shiftStartHour ?? 7.0);
    this.shiftEndHour = Number(config.shiftEndHour ?? 21.5);
    this.dutySummaryZh = assertCleanTextInvariant(config.dutySummaryZh || '');
  }
}

/* ============================================================================
 * 2. Eight Leasable Commercial & Residential Premises (`LEASABLE_PREMISES_CATALOG`)
 * ========================================================================== */

const RAW_LEASABLE_PREMISES_SPECS = [
  {
    id: 'valley_corner_shop',
    nameZh: '碎石驿街角百货小铺',
    subtitleZh: '官道入镇十字街口木石铺面，宜摆货架售卖杂货与农庄鲜产',
    regionType: 'town',
    settlementOrZoneId: 'mill_gorge_post',
    usageCategory: 'retail_general',
    recommendedBusinessModes: ['general_goods', 'farm_produce', 'adventurer_supply'],
    weeklyRentGp: 35,
    securityDepositGp: 35,
    worldPos: { x: 24.0, y: 5.2, z: -18.0, floorNumber: 0 },
    interiorDimensionsM: { widthM: 9.0, depthM: 8.0, ceilingHeightM: 3.6 },
    doorLocalPos: { x: 4.5, z: 8.0 },
    signboardExteriorOffset: { x: 1.5, y: 0.0, z: 1.1 },
    propertyStewardNpc: {
      stewardId: 'steward_zhou_mill_gorge',
      nameZh: '周掌簿',
      titleZh: '碎石驿坊市房牙管事',
      offsetX: -1.8,
      offsetZ: 1.25,
    },
    maxStaffSlots: 3,
    baseDailyFootTraffic: 16,
    wallStyle: 'timber_plaster',
    loreZh: '紧邻碎石水车峡谷驿丁字街口，往来行商与樵夫皆在此添置干粮盐巴与农产果蔬。',
  },
  {
    id: 'riverside_hearth_tavern',
    nameZh: '临河木廊小酒馆',
    subtitleZh: '凭栏听涛的河畔双开间木廊食肆，宜摆方桌酒桶售卖魔物料理与矮人麦酒',
    regionType: 'town',
    settlementOrZoneId: 'riverbend_market_town',
    usageCategory: 'tavern_gastronomy',
    recommendedBusinessModes: ['tavern_alehouse', 'monster_gastronomy', 'cooked_dish'],
    weeklyRentGp: 85,
    securityDepositGp: 85,
    worldPos: { x: 76.0, y: 4.8, z: 42.0, floorNumber: 0 },
    interiorDimensionsM: { widthM: 12.0, depthM: 10.0, ceilingHeightM: 4.0 },
    doorLocalPos: { x: 6.0, z: 10.0 },
    signboardExteriorOffset: { x: 1.9, y: 0.0, z: 1.2 },
    propertyStewardNpc: {
      stewardId: 'steward_lin_riverbend',
      nameZh: '林管事',
      titleZh: '河埠商会置业司事',
      offsetX: -2.1,
      offsetZ: 1.35,
    },
    maxStaffSlots: 5,
    baseDailyFootTraffic: 24,
    wallStyle: 'warm_oak_tavern',
    loreZh: '挑空杉木河廊直面清澈溪湾，黄昏时船夫与冒险小队最爱循着铁锅肉香推门入座。',
  },
  {
    id: 'anvil_street_smithy',
    nameZh: '铁匠街炉火工坊',
    subtitleZh: '青石耐火拱顶打铁铺，宜设双风箱铁砧与百兵挂架售卖精锻兵甲',
    regionType: 'town',
    settlementOrZoneId: 'morningstar_royal_capital',
    usageCategory: 'artisan_smithy',
    recommendedBusinessModes: ['weapon_armor_forge', 'forged_weapon', 'ore_refining'],
    weeklyRentGp: 95,
    securityDepositGp: 95,
    worldPos: { x: 224.0, y: 7.4, z: 382.0, floorNumber: 0 },
    interiorDimensionsM: { widthM: 11.0, depthM: 9.0, ceilingHeightM: 4.2 },
    doorLocalPos: { x: 5.5, z: 9.0 },
    signboardExteriorOffset: { x: 1.8, y: 0.0, z: 1.15 },
    propertyStewardNpc: {
      stewardId: 'steward_shi_anvil_street',
      nameZh: '石猛',
      titleZh: '王都百工坊铁契官',
      offsetX: -2.0,
      offsetZ: 1.3,
    },
    maxStaffSlots: 4,
    baseDailyFootTraffic: 18,
    wallStyle: 'ashlar_basalt_forge',
    loreZh: '自带排烟石囱与引水淬火渠，炉火彻夜通明亦无走水之虞，是城卫军与佣兵置办兵刃的首选街坊。',
  },
  {
    id: 'herb_lane_apothecary',
    nameZh: '百草巷炼金药庐',
    subtitleZh: '幽静药香石院铺面，宜设紫铜蒸馏台与琉璃药柜售卖灵药解毒剂',
    regionType: 'town',
    settlementOrZoneId: 'morningstar_royal_capital',
    usageCategory: 'alchemy_apothecary',
    recommendedBusinessModes: ['alchemy_potion', 'detox_herbalism', 'magic_core_reagents'],
    weeklyRentGp: 70,
    securityDepositGp: 70,
    worldPos: { x: 248.0, y: 7.2, z: 412.0, floorNumber: 0 },
    interiorDimensionsM: { widthM: 9.5, depthM: 8.5, ceilingHeightM: 3.8 },
    doorLocalPos: { x: 4.5, z: 8.5 },
    signboardExteriorOffset: { x: 1.6, y: 0.0, z: 1.1 },
    propertyStewardNpc: {
      stewardId: 'steward_su_herb_lane',
      nameZh: '苏主事',
      titleZh: '杏林药行契约掌事',
      offsetX: -1.75,
      offsetZ: 1.25,
    },
    maxStaffSlots: 3,
    baseDailyFootTraffic: 17,
    wallStyle: 'celadon_stone_herbal',
    loreZh: '院墙爬满清心忍冬藤，地窖阴凉恒温，极利存放迷宫曼德拉草与高纯度治愈灵药。',
  },
  {
    id: 'cobble_courtyard_cottage',
    nameZh: '青石小院温馨民居',
    subtitleZh: '闹中取静的私家青石小院，纯享安居休整、摆床铺书架猫狗窝与冒险藏品',
    regionType: 'town',
    settlementOrZoneId: 'mill_gorge_post',
    usageCategory: 'residential_sanctuary',
    recommendedBusinessModes: ['private_residence'],
    weeklyRentGp: 20,
    securityDepositGp: 20,
    worldPos: { x: -18.0, y: 4.6, z: 26.0, floorNumber: 0 },
    interiorDimensionsM: { widthM: 10.0, depthM: 8.5, ceilingHeightM: 3.6 },
    doorLocalPos: { x: 5.0, z: 8.5 },
    signboardExteriorOffset: { x: 1.5, y: 0.0, z: 1.05 },
    propertyStewardNpc: {
      stewardId: 'steward_chen_cobble_lane',
      nameZh: '陈伯',
      titleZh: '青石巷管业里正',
      offsetX: -1.7,
      offsetZ: 1.2,
    },
    maxStaffSlots: 2,
    baseDailyFootTraffic: 0,
    wallStyle: 'warm_cottage_brick',
    loreZh: '青砖矮墙围拢一方静谧天井，不设嘈杂柜台，专供旅途归来的小队安睡读书、喂猫逗犬与陈列迷宫奇珍。',
  },
  {
    id: 'harbor_pier_fish_warehouse',
    nameZh: '南洋海港船坞栈房',
    subtitleZh: '枕海石砌高桩栈房，宜摆碎冰鲜鱼槽与航海补给货架经营海产批发',
    regionType: 'harbor',
    settlementOrZoneId: 'azure_canal_harbor',
    usageCategory: 'maritime_wholesale',
    recommendedBusinessModes: ['sea_fish', 'maritime_provisions', 'wholesale_trade'],
    weeklyRentGp: 110,
    securityDepositGp: 110,
    worldPos: { x: -312.0, y: 2.6, z: 518.0, floorNumber: 0 },
    interiorDimensionsM: { widthM: 13.0, depthM: 10.0, ceilingHeightM: 4.2 },
    doorLocalPos: { x: 6.5, z: 10.0 },
    signboardExteriorOffset: { x: 2.1, y: 0.0, z: 1.3 },
    propertyStewardNpc: {
      stewardId: 'steward_zheng_harbor',
      nameZh: '郑牙郎',
      titleZh: '南洋海港市舶栈房管事',
      offsetX: -2.2,
      offsetZ: 1.4,
    },
    maxStaffSlots: 5,
    baseDailyFootTraffic: 26,
    wallStyle: 'coral_limestone_pier',
    loreZh: '栈门外便是双桅海船停泊木栈桥，晨捕金枪与深海龙虾卸船即可入冰槽保鲜发往四国。',
  },
  {
    id: 'highway_caravan_inn',
    nameZh: '官道车马客栈',
    subtitleZh: '四国皇家官道三岔口阔绰客栈，兼具大堂宴席、行商热汤补给与车马歇脚',
    regionType: 'highway',
    settlementOrZoneId: 'imperial_stone_arch_crossroad',
    usageCategory: 'caravan_inn_and_tavern',
    recommendedBusinessModes: ['caravan_hospitality', 'cooked_dish', 'adventurer_supply'],
    weeklyRentGp: 140,
    securityDepositGp: 140,
    worldPos: { x: 142.0, y: 8.5, z: -164.0, floorNumber: 0 },
    interiorDimensionsM: { widthM: 14.0, depthM: 11.0, ceilingHeightM: 4.2 },
    doorLocalPos: { x: 7.0, z: 11.0 },
    signboardExteriorOffset: { x: 2.2, y: 0.0, z: 1.35 },
    propertyStewardNpc: {
      stewardId: 'steward_lu_highway',
      nameZh: '卢驿丞',
      titleZh: '皇家官道驿产司契官',
      offsetX: -2.3,
      offsetZ: 1.45,
    },
    maxStaffSlots: 6,
    baseDailyFootTraffic: 29,
    wallStyle: 'ashlar_timber_inn',
    loreZh: '扼守南北双峰驼商队必经之三孔石拱桥头，凡风雪雨夜必有满载丝绸矿石的行商入店打尖。',
  },
  {
    id: 'underdark_river_supply_post',
    nameZh: '地下二层暗河拾荒补给小铺',
    subtitleZh: '荧光巨蕈水车村落石拱铺面，专售驱瘴苦艾、火把铁锅与迷宫拾荒魔物干货',
    regionType: 'underdark_f2',
    settlementOrZoneId: 'labyrinth_f2_watermill_hamlet',
    usageCategory: 'subterranean_outpost',
    recommendedBusinessModes: ['dungeon_scavenge_supply', 'foraged_fungus', 'cooked_dish'],
    weeklyRentGp: 48,
    securityDepositGp: 48,
    worldPos: { x: 1840.0, y: -92.0, z: 1820.0, floorNumber: 2 },
    interiorDimensionsM: { widthM: 8.5, depthM: 7.5, ceilingHeightM: 3.6 },
    doorLocalPos: { x: 4.0, z: 7.5 },
    signboardExteriorOffset: { x: 1.45, y: 0.0, z: 1.05 },
    propertyStewardNpc: {
      stewardId: 'steward_balk_underdark_f2',
      nameZh: '巴尔克',
      titleZh: '暗河水车聚落老拾荒契人',
      offsetX: -1.65,
      offsetZ: 1.2,
    },
    maxStaffSlots: 3,
    baseDailyFootTraffic: 13,
    wallStyle: 'mossy_cavern_masonry',
    loreZh: '依托地下二层荧光菌林与暗河水车改建的避风石铺，深入迷宫的探险小队常来此歇脚换购解毒汤药。',
  },
];

export const LEASABLE_PREMISES_LIST = Object.freeze(
  RAW_LEASABLE_PREMISES_SPECS.map((spec) => Object.freeze(new LeasablePremisesArchetypeBase(spec)))
);

export const LEASABLE_PREMISES_CATALOG = Object.freeze(
  Object.fromEntries(LEASABLE_PREMISES_LIST.map((item) => [item.id, item]))
);

export const LEASABLE_PREMISES_IDS = Object.freeze(LEASABLE_PREMISES_LIST.map((item) => item.id));

/* ============================================================================
 * 3. Forty-Two Micro-Voxel Interior Furnishings Across 8 Categories (`FURNISHING_CATALOG`)
 * ========================================================================== */

export const FURNISHING_CATEGORY_IDS = Object.freeze([
  'counter_bar',
  'display_rack',
  'artisan_station',
  'bed_storage',
  'table_seating',
  'warm_lighting',
  'carpet_decor',
  'pet_companion',
]);

const RAW_FURNISHING_SPECS = [
  // Category 1: Counters, Bars & Strongbox Ledger Desks (5)
  {
    id: 'oak_cashier_abacus_counter',
    nameZh: '橡木算盘收银柜台',
    category: 'counter_bar',
    categoryNameZh: '收银吧台',
    footprintM: { widthM: 2.0, depthM: 1.0, heightM: 1.1 },
    costGp: 32,
    appealBonus: 4,
    comfortBonus: 1,
    workstationRole: 'shopkeeper',
    isStrongboxReceptacle: true,
    shapeStyle: 'cashier_counter',
    primaryColor: PREMISES_PALETTE.oakMid,
    secondaryColor: PREMISES_PALETTE.oakDark,
    accentColor: PREMISES_PALETTE.brassGold,
    descZh: '厚实红橡木包铜角收银台，台面嵌十三档黄铜算盘，内侧暗格设铁皮账房钱箱。',
  },
  {
    id: 'tavern_oak_bartender_bar',
    nameZh: '临河酒保橡木长吧台',
    category: 'counter_bar',
    categoryNameZh: '收银吧台',
    footprintM: { widthM: 2.5, depthM: 1.0, heightM: 1.15 },
    costGp: 44,
    appealBonus: 6,
    comfortBonus: 3,
    workstationRole: 'shopkeeper',
    isStrongboxReceptacle: true,
    shapeStyle: 'tavern_bar',
    primaryColor: PREMISES_PALETTE.oakDark,
    secondaryColor: PREMISES_PALETTE.pineWarm,
    accentColor: PREMISES_PALETTE.copperWarm,
    descZh: '带黄铜麦酒龙头与木酒杯沥水槽的酒馆主吧台，可同时接待散客买醉与堂食结账。',
  },
  {
    id: 'ironbound_strongbox_ledger_desk',
    nameZh: '铁箍账房钱箱核账桌',
    category: 'counter_bar',
    categoryNameZh: '收银吧台',
    footprintM: { widthM: 1.5, depthM: 1.0, heightM: 1.05 },
    costGp: 38,
    appealBonus: 3,
    comfortBonus: 1,
    workstationRole: 'shopkeeper',
    isStrongboxReceptacle: true,
    shapeStyle: 'strongbox_desk',
    primaryColor: PREMISES_PALETTE.walnutDeep,
    secondaryColor: PREMISES_PALETTE.ironDark,
    accentColor: PREMISES_PALETTE.goldCoin,
    descZh: '铆接双道精钢锁扣的铁箍账房钱箱核账专桌，所有成交货款皆稳妥归入箱内待东家亲启。',
  },
  {
    id: 'apothecary_herb_drawer_counter',
    nameZh: '百子柜抓药称量台',
    category: 'counter_bar',
    categoryNameZh: '收银吧台',
    footprintM: { widthM: 2.0, depthM: 1.0, heightM: 1.15 },
    costGp: 40,
    appealBonus: 5,
    comfortBonus: 2,
    workstationRole: 'shopkeeper',
    isStrongboxReceptacle: true,
    shapeStyle: 'cashier_counter',
    primaryColor: PREMISES_PALETTE.cedarRed,
    secondaryColor: PREMISES_PALETTE.pineWarm,
    accentColor: PREMISES_PALETTE.brassGold,
    descZh: '正面排布三十六格樟木药斗与精铜戥秤，药香清冽防虫防潮。',
  },
  {
    id: 'harbor_maritime_tally_counter',
    nameZh: '船坞货运签押高柜',
    category: 'counter_bar',
    categoryNameZh: '收银吧台',
    footprintM: { widthM: 2.0, depthM: 1.0, heightM: 1.15 },
    costGp: 36,
    appealBonus: 4,
    comfortBonus: 1,
    workstationRole: 'shopkeeper',
    isStrongboxReceptacle: true,
    shapeStyle: 'cashier_counter',
    primaryColor: PREMISES_PALETTE.oakLight,
    secondaryColor: PREMISES_PALETTE.ironSteel,
    accentColor: PREMISES_PALETTE.brassGold,
    descZh: '海港栈房批发货单签押高柜，侧挂铜钟与防水油布账夹。',
  },

  // Category 2: Display Racks, Shelves, Weapon Racks & Fresh Fish Ice Troughs (6)
  {
    id: 'three_tier_pine_goods_shelf',
    nameZh: '三层松木百货货架',
    category: 'display_rack',
    categoryNameZh: '货架展柜',
    footprintM: { widthM: 2.0, depthM: 0.5, heightM: 1.85 },
    costGp: 24,
    appealBonus: 5,
    comfortBonus: 1,
    workstationRole: 'clerk',
    displaySlots: [
      { slotIndex: 0, x: -0.55, y: 0.52, z: 0.0 },
      { slotIndex: 1, x: 0.0, y: 0.52, z: 0.0 },
      { slotIndex: 2, x: 0.55, y: 0.52, z: 0.0 },
      { slotIndex: 3, x: -0.55, y: 1.08, z: 0.0 },
      { slotIndex: 4, x: 0.0, y: 1.08, z: 0.0 },
      { slotIndex: 5, x: 0.55, y: 1.08, z: 0.0 },
    ],
    acceptedMerchCategories: ['farm_crop', 'adventurer_supply', 'cooked_dish', 'foraged_fungus', 'dwarven_ale'],
    shapeStyle: 'three_tier_shelf',
    primaryColor: PREMISES_PALETTE.pineWarm,
    secondaryColor: PREMISES_PALETTE.oakMid,
    accentColor: PREMISES_PALETTE.clothLinen,
    descZh: '承重结实的三层阶梯松木展示架，可将待售货品整齐陈列并配挂木质价签。',
  },
  {
    id: 'hundred_arms_oak_weapon_rack',
    nameZh: '百兵橡木立式挂架',
    category: 'display_rack',
    categoryNameZh: '货架展柜',
    footprintM: { widthM: 2.0, depthM: 0.5, heightM: 1.75 },
    costGp: 34,
    appealBonus: 6,
    comfortBonus: 1,
    workstationRole: 'artisan',
    displaySlots: [
      { slotIndex: 0, x: -0.6, y: 0.85, z: 0.04 },
      { slotIndex: 1, x: -0.2, y: 0.85, z: 0.04 },
      { slotIndex: 2, x: 0.2, y: 0.85, z: 0.04 },
      { slotIndex: 3, x: 0.6, y: 0.85, z: 0.04 },
    ],
    acceptedMerchCategories: ['forged_weapon', 'adventurer_supply'],
    shapeStyle: 'weapon_rack',
    primaryColor: PREMISES_PALETTE.oakDark,
    secondaryColor: PREMISES_PALETTE.ironSteel,
    accentColor: PREMISES_PALETTE.silverBlade,
    descZh: '包裹绒皮护刃槽的重型橡木兵甲架，可竖立陈列玩家亲手锻打的长剑、战斧与铁锅盾。',
  },
  {
    id: 'alchemist_glass_potion_cabinet',
    nameZh: '药剂琉璃多格陈列柜',
    category: 'display_rack',
    categoryNameZh: '货架展柜',
    footprintM: { widthM: 1.5, depthM: 0.5, heightM: 1.8 },
    costGp: 38,
    appealBonus: 6,
    comfortBonus: 2,
    workstationRole: 'artisan',
    displaySlots: [
      { slotIndex: 0, x: -0.42, y: 0.62, z: 0.02 },
      { slotIndex: 1, x: 0.0, y: 0.62, z: 0.02 },
      { slotIndex: 2, x: 0.42, y: 0.62, z: 0.02 },
      { slotIndex: 3, x: -0.42, y: 1.16, z: 0.02 },
      { slotIndex: 4, x: 0.0, y: 1.16, z: 0.02 },
      { slotIndex: 5, x: 0.42, y: 1.16, z: 0.02 },
    ],
    acceptedMerchCategories: ['alchemy_potion', 'foraged_fungus', 'adventurer_supply'],
    shapeStyle: 'glass_cabinet',
    primaryColor: PREMISES_PALETTE.walnutDeep,
    secondaryColor: PREMISES_PALETTE.glassCyan,
    accentColor: PREMISES_PALETTE.brassGold,
    descZh: '镶嵌清透琉璃格扇的胡桃木灵药展柜，红绿灵药瓶在柜中晶莹生辉。',
  },
  {
    id: 'crushed_ice_fresh_fish_trough',
    nameZh: '碎冰鲜鱼杉木冰槽',
    category: 'display_rack',
    categoryNameZh: '货架展柜',
    footprintM: { widthM: 2.0, depthM: 1.0, heightM: 0.95 },
    costGp: 30,
    appealBonus: 5,
    comfortBonus: 1,
    workstationRole: 'clerk',
    displaySlots: [
      { slotIndex: 0, x: -0.58, y: 0.78, z: 0.0 },
      { slotIndex: 1, x: -0.19, y: 0.78, z: 0.0 },
      { slotIndex: 2, x: 0.19, y: 0.78, z: 0.0 },
      { slotIndex: 3, x: 0.58, y: 0.78, z: 0.0 },
    ],
    acceptedMerchCategories: ['sea_fish', 'cooked_dish'],
    shapeStyle: 'fish_ice_trough',
    primaryColor: PREMISES_PALETTE.pineWarm,
    secondaryColor: PREMISES_PALETTE.icePale,
    accentColor: PREMISES_PALETTE.fishSilver,
    descZh: '内衬寒霜硝冰的厚杉木排水冰槽，可将垂钓收获的银鳞海鱼鲜活陈列待售。',
  },
  {
    id: 'woven_wicker_produce_stand',
    nameZh: '斜倾柳编农产果蔬摊架',
    category: 'display_rack',
    categoryNameZh: '货架展柜',
    footprintM: { widthM: 1.5, depthM: 1.0, heightM: 1.1 },
    costGp: 20,
    appealBonus: 4,
    comfortBonus: 1,
    workstationRole: 'clerk',
    displaySlots: [
      { slotIndex: 0, x: -0.38, y: 0.72, z: 0.12 },
      { slotIndex: 1, x: 0.38, y: 0.72, z: 0.12 },
      { slotIndex: 2, x: -0.38, y: 0.94, z: -0.18 },
      { slotIndex: 3, x: 0.38, y: 0.94, z: -0.18 },
    ],
    acceptedMerchCategories: ['farm_crop', 'foraged_fungus'],
    shapeStyle: 'produce_stand',
    primaryColor: PREMISES_PALETTE.pineLight,
    secondaryColor: PREMISES_PALETTE.oakLight,
    accentColor: PREMISES_PALETTE.leafLight,
    descZh: '双层柳条竹筐果蔬展台，最宜摆放农庄刚摘下的金苹果、番茄与荧光蘑菇。',
  },
  {
    id: 'gourmet_warm_stone_dish_counter',
    nameZh: '温玉保温熟食展示台',
    category: 'display_rack',
    categoryNameZh: '货架展柜',
    footprintM: { widthM: 2.0, depthM: 1.0, heightM: 1.0 },
    costGp: 36,
    appealBonus: 6,
    comfortBonus: 2,
    workstationRole: 'cook',
    displaySlots: [
      { slotIndex: 0, x: -0.58, y: 0.86, z: 0.0 },
      { slotIndex: 1, x: -0.19, y: 0.86, z: 0.0 },
      { slotIndex: 2, x: 0.19, y: 0.86, z: 0.0 },
      { slotIndex: 3, x: 0.58, y: 0.86, z: 0.0 },
    ],
    acceptedMerchCategories: ['cooked_dish', 'dwarven_ale'],
    shapeStyle: 'warm_dish_counter',
    primaryColor: PREMISES_PALETTE.stoneMid,
    secondaryColor: PREMISES_PALETTE.oakMid,
    accentColor: PREMISES_PALETTE.emberGlow,
    emissiveColor: PREMISES_PALETTE.emberGlow,
    descZh: '底座嵌地热火砖的青石熟食台，令大蝎子汤锅与烤排终日热气腾腾香气四溢。',
  },

  // Category 3: Artisan Stations & Hearths (6)
  {
    id: 'blacksmith_bellows_anvil_forge',
    nameZh: '铁匠双风箱红炉铁砧台',
    category: 'artisan_station',
    categoryNameZh: '工坊灶台',
    footprintM: { widthM: 2.5, depthM: 1.5, heightM: 1.45 },
    costGp: 68,
    appealBonus: 5,
    comfortBonus: 1,
    workstationRole: 'artisan',
    shapeStyle: 'anvil_forge',
    primaryColor: PREMISES_PALETTE.stoneDark,
    secondaryColor: PREMISES_PALETTE.ironDark,
    accentColor: PREMISES_PALETTE.emberGlow,
    emissiveColor: PREMISES_PALETTE.emberGlow,
    descZh: '牛皮双风箱鼓风红炽炭炉配精钢独角铁砧，驻店铁匠可在此锤炼修缮百兵。',
  },
  {
    id: 'alchemist_copper_distillation_bench',
    nameZh: '炼金紫铜曲颈蒸馏台',
    category: 'artisan_station',
    categoryNameZh: '工坊灶台',
    footprintM: { widthM: 2.0, depthM: 1.0, heightM: 1.35 },
    costGp: 58,
    appealBonus: 5,
    comfortBonus: 2,
    workstationRole: 'artisan',
    shapeStyle: 'alchemy_bench',
    primaryColor: PREMISES_PALETTE.walnutDeep,
    secondaryColor: PREMISES_PALETTE.copperWarm,
    accentColor: PREMISES_PALETTE.glassCyan,
    emissiveColor: PREMISES_PALETTE.biolumCyan,
    descZh: '紫铜盘管冷凝器与魔素恒温灯齐备，驻店药师可日夜提纯魔物精华灵药。',
  },
  {
    id: 'cast_iron_double_wok_hearth',
    nameZh: '铸铁双灶三脚猛火灶台',
    category: 'artisan_station',
    categoryNameZh: '工坊灶台',
    footprintM: { widthM: 2.0, depthM: 1.0, heightM: 1.15 },
    costGp: 52,
    appealBonus: 5,
    comfortBonus: 3,
    workstationRole: 'cook',
    shapeStyle: 'double_wok_hearth',
    primaryColor: PREMISES_PALETTE.brickHearth,
    secondaryColor: PREMISES_PALETTE.ironDark,
    accentColor: PREMISES_PALETTE.emberGlow,
    emissiveColor: PREMISES_PALETTE.emberGlow,
    descZh: '砌筑双膛红砖柴火灶配两口厚壁黑铁锅，大厨颠勺烹制魔物大餐的灵魂炉台。',
  },
  {
    id: 'dwarven_oak_ale_ferment_tun',
    nameZh: '矮人橡木麦酒发酵大桶架',
    category: 'artisan_station',
    categoryNameZh: '工坊灶台',
    footprintM: { widthM: 1.5, depthM: 1.0, heightM: 1.4 },
    costGp: 42,
    appealBonus: 4,
    comfortBonus: 2,
    workstationRole: 'cook',
    shapeStyle: 'ale_barrel_rack',
    primaryColor: PREMISES_PALETTE.oakMid,
    secondaryColor: PREMISES_PALETTE.ironDark,
    accentColor: PREMISES_PALETTE.brassGold,
    descZh: '铁箍加厚的橡木横卧酒桶组，每日陈酿泡沫绵密的琥珀矮人麦酒供应堂食。',
  },
  {
    id: 'stone_quern_flour_prep_table',
    nameZh: '青石磨盘揉面案板台',
    category: 'artisan_station',
    categoryNameZh: '工坊灶台',
    footprintM: { widthM: 1.5, depthM: 1.0, heightM: 0.95 },
    costGp: 26,
    appealBonus: 3,
    comfortBonus: 2,
    workstationRole: 'cook',
    shapeStyle: 'prep_table',
    primaryColor: PREMISES_PALETTE.pineWarm,
    secondaryColor: PREMISES_PALETTE.stoneLight,
    accentColor: PREMISES_PALETTE.clothLinen,
    descZh: '一侧嵌手推青石小磨盘、一侧铺厚樟木案板，方便帮厨揉制迷宫煎饼与面条。',
  },
  {
    id: 'underdark_spore_drying_brazier_rack',
    nameZh: '暗河菌菇烘烤去毒炭架',
    category: 'artisan_station',
    categoryNameZh: '工坊灶台',
    footprintM: { widthM: 1.5, depthM: 1.0, heightM: 1.3 },
    costGp: 30,
    appealBonus: 3,
    comfortBonus: 2,
    workstationRole: 'artisan',
    shapeStyle: 'drying_rack',
    primaryColor: PREMISES_PALETTE.oakDark,
    secondaryColor: PREMISES_PALETTE.pineLight,
    accentColor: PREMISES_PALETTE.emberGlow,
    emissiveColor: PREMISES_PALETTE.emberGlow,
    descZh: '底层慢燃苦艾炭盆、上悬三层竹编烘筛，专用于净制走路菇与暗河湿草药。',
  },

  // Category 4: Beds, Wardrobes & Storage Chests (5)
  {
    id: 'four_poster_velvet_canopy_bed',
    nameZh: '四柱雕花天鹅绒软床',
    category: 'bed_storage',
    categoryNameZh: '卧榻储物',
    footprintM: { widthM: 2.0, depthM: 2.0, heightM: 2.1 },
    costGp: 65,
    appealBonus: 5,
    comfortBonus: 12,
    shapeStyle: 'canopy_bed',
    primaryColor: PREMISES_PALETTE.walnutDeep,
    secondaryColor: PREMISES_PALETTE.velvetCrimson,
    accentColor: PREMISES_PALETTE.clothLinen,
    descZh: '四角立雕花胡桃木柱并垂绯红绒幔，鹅绒厚褥令小队长休醒来精力充沛。',
  },
  {
    id: 'campaign_timber_cot_bed',
    nameZh: '行军厚毡单人木床',
    category: 'bed_storage',
    categoryNameZh: '卧榻储物',
    footprintM: { widthM: 2.0, depthM: 1.0, heightM: 0.75 },
    costGp: 22,
    appealBonus: 2,
    comfortBonus: 6,
    shapeStyle: 'single_bed',
    primaryColor: PREMISES_PALETTE.oakMid,
    secondaryColor: PREMISES_PALETTE.woolGreen,
    accentColor: PREMISES_PALETTE.clothLinen,
    descZh: '松木榫卯床架铺苍翠羊毛厚毯，朴实耐睡，适合客栈客房与哨站宿处。',
  },
  {
    id: 'double_door_cedar_wardrobe',
    nameZh: '双开门香柏木大衣柜',
    category: 'bed_storage',
    categoryNameZh: '卧榻储物',
    footprintM: { widthM: 1.5, depthM: 0.5, heightM: 1.95 },
    costGp: 34,
    appealBonus: 3,
    comfortBonus: 4,
    storageCapacitySlots: 18,
    shapeStyle: 'wardrobe',
    primaryColor: PREMISES_PALETTE.cedarRed,
    secondaryColor: PREMISES_PALETTE.oakDark,
    accentColor: PREMISES_PALETTE.brassGold,
    descZh: '自带天然木香的双扇高立柜，可整齐收纳替换披风、礼服与轻甲。',
  },
  {
    id: 'riveted_ironbound_storage_chest',
    nameZh: '铆钉铁箍储物大箱',
    category: 'bed_storage',
    categoryNameZh: '卧榻储物',
    footprintM: { widthM: 1.0, depthM: 0.5, heightM: 0.65 },
    costGp: 25,
    appealBonus: 2,
    comfortBonus: 2,
    storageCapacitySlots: 24,
    shapeStyle: 'storage_chest',
    primaryColor: PREMISES_PALETTE.oakDark,
    secondaryColor: PREMISES_PALETTE.ironDark,
    accentColor: PREMISES_PALETTE.brassGold,
    descZh: '厚橡木板外箍十字黑铁条，大幅扩充店铺后仓的原料与战利品储量。',
  },
  {
    id: 'scholar_walnut_bookshelf',
    nameZh: '胡桃木藏书卷轴高架',
    category: 'bed_storage',
    categoryNameZh: '卧榻储物',
    footprintM: { widthM: 1.5, depthM: 0.5, heightM: 1.9 },
    costGp: 36,
    appealBonus: 5,
    comfortBonus: 5,
    storageCapacitySlots: 12,
    shapeStyle: 'bookshelf',
    primaryColor: PREMISES_PALETTE.walnutDeep,
    secondaryColor: PREMISES_PALETTE.velvetCrimson,
    accentColor: PREMISES_PALETTE.brassGold,
    descZh: '五层满列羊皮古卷与地下民居手记的书斋高架，令居室书卷气盎然。',
  },

  // Category 5: Dining Tables, Benches & Backrest Chairs (5)
  {
    id: 'square_oak_tavern_dining_table',
    nameZh: '橡木四方食客餐桌',
    category: 'table_seating',
    categoryNameZh: '桌椅座席',
    footprintM: { widthM: 1.5, depthM: 1.5, heightM: 0.8 },
    costGp: 24,
    appealBonus: 4,
    comfortBonus: 3,
    customerSeats: 4,
    shapeStyle: 'dining_table',
    primaryColor: PREMISES_PALETTE.oakMid,
    secondaryColor: PREMISES_PALETTE.oakDark,
    accentColor: PREMISES_PALETTE.clothLinen,
    descZh: '油亮厚实的四方橡木餐桌，可围坐四名点菜饮酒的堂食顾客。',
  },
  {
    id: 'long_pine_caravan_feast_table',
    nameZh: '车马行松木长宴桌',
    category: 'table_seating',
    categoryNameZh: '桌椅座席',
    footprintM: { widthM: 2.5, depthM: 1.0, heightM: 0.8 },
    costGp: 32,
    appealBonus: 5,
    comfortBonus: 3,
    customerSeats: 6,
    shapeStyle: 'dining_table',
    primaryColor: PREMISES_PALETTE.pineWarm,
    secondaryColor: PREMISES_PALETTE.oakMid,
    accentColor: PREMISES_PALETTE.brassGold,
    descZh: '专为官道商队与佣兵团打造的加长宴桌，一次可容纳六名豪客大快朵颐。',
  },
  {
    id: 'sturdy_plank_long_bench',
    nameZh: '厚板榫卯长条木凳',
    category: 'table_seating',
    categoryNameZh: '桌椅座席',
    footprintM: { widthM: 1.5, depthM: 0.5, heightM: 0.48 },
    costGp: 10,
    appealBonus: 2,
    comfortBonus: 2,
    customerSeats: 2,
    shapeStyle: 'bench',
    primaryColor: PREMISES_PALETTE.oakLight,
    secondaryColor: PREMISES_PALETTE.oakDark,
    accentColor: PREMISES_PALETTE.oakMid,
    descZh: '八字斜撑整块厚榆木条凳，经久耐用不摇晃。',
  },
  {
    id: 'carved_highback_oak_chair',
    nameZh: '雕花靠背橡木单椅',
    category: 'table_seating',
    categoryNameZh: '桌椅座席',
    footprintM: { widthM: 0.5, depthM: 0.5, heightM: 0.95 },
    costGp: 12,
    appealBonus: 2,
    comfortBonus: 3,
    customerSeats: 1,
    shapeStyle: 'chair',
    primaryColor: PREMISES_PALETTE.oakMid,
    secondaryColor: PREMISES_PALETTE.velvetCrimson,
    accentColor: PREMISES_PALETTE.brassGold,
    descZh: '铺有软绒坐垫的竖棂高背木椅，摆在餐桌或书案旁皆显雅致。',
  },
  {
    id: 'round_barrel_tasting_high_table',
    nameZh: '酒桶立式品酒圆几',
    category: 'table_seating',
    categoryNameZh: '桌椅座席',
    footprintM: { widthM: 1.0, depthM: 1.0, heightM: 1.0 },
    costGp: 18,
    appealBonus: 3,
    comfortBonus: 2,
    customerSeats: 2,
    shapeStyle: 'barrel_table',
    primaryColor: PREMISES_PALETTE.oakDark,
    secondaryColor: PREMISES_PALETTE.ironDark,
    accentColor: PREMISES_PALETTE.pineLight,
    descZh: '以陈年麦酒橡木桶加盖八角木盘改制的立饮几，深受行色匆匆的冒险者喜爱。',
  },

  // Category 6: Warm Sconces, Chandeliers & Lucky Doorway Lanterns (5)
  {
    id: 'wrought_iron_amber_wall_sconce',
    nameZh: '锻铁琥珀暖光壁灯',
    category: 'warm_lighting',
    categoryNameZh: '暖光灯具',
    footprintM: { widthM: 0.5, depthM: 0.5, heightM: 1.45 },
    costGp: 14,
    appealBonus: 3,
    comfortBonus: 3,
    shapeStyle: 'lantern_post',
    primaryColor: PREMISES_PALETTE.ironDark,
    secondaryColor: PREMISES_PALETTE.brassGold,
    accentColor: PREMISES_PALETTE.lanternAmber,
    emissiveColor: PREMISES_PALETTE.lanternAmber,
    descZh: '锻铁卷草托架配琥珀防风玻罩，为室内墙隅洒下柔和暖金微光。',
  },
  {
    id: 'wagon_wheel_candle_chandelier',
    nameZh: '八烛车轮铁艺吊灯',
    category: 'warm_lighting',
    categoryNameZh: '暖光灯具',
    footprintM: { widthM: 1.5, depthM: 1.5, heightM: 1.2 },
    costGp: 35,
    appealBonus: 6,
    comfortBonus: 4,
    shapeStyle: 'chandelier_stand',
    primaryColor: PREMISES_PALETTE.ironDark,
    secondaryColor: PREMISES_PALETTE.oakDark,
    accentColor: PREMISES_PALETTE.lanternAmber,
    emissiveColor: PREMISES_PALETTE.lanternAmber,
    descZh: '铁箍木轮悬垂八支蜂蜡明烛的酒馆大堂主灯，令整间厅堂暖意融融。',
  },
  {
    id: 'auspicious_gilded_shop_door_lantern',
    nameZh: '招财鎏金铺面门灯',
    category: 'warm_lighting',
    categoryNameZh: '暖光灯具',
    footprintM: { widthM: 0.5, depthM: 0.5, heightM: 1.6 },
    costGp: 22,
    appealBonus: 6,
    comfortBonus: 2,
    shapeStyle: 'lantern_post',
    primaryColor: PREMISES_PALETTE.cedarRed,
    secondaryColor: PREMISES_PALETTE.brassGold,
    accentColor: PREMISES_PALETTE.lanternAmber,
    emissiveColor: PREMISES_PALETTE.lanternAmber,
    descZh: '朱漆木架镶鎏金铜边的高挑迎客灯笼，显著吸引夜行商旅推门光顾。',
  },
  {
    id: 'brass_alchemist_desk_oil_lamp',
    nameZh: '黄铜星盘台式油灯',
    category: 'warm_lighting',
    categoryNameZh: '暖光灯具',
    footprintM: { widthM: 0.5, depthM: 0.5, heightM: 0.9 },
    costGp: 16,
    appealBonus: 3,
    comfortBonus: 3,
    shapeStyle: 'lantern_post',
    primaryColor: PREMISES_PALETTE.brassGold,
    secondaryColor: PREMISES_PALETTE.walnutDeep,
    accentColor: PREMISES_PALETTE.lanternAmber,
    emissiveColor: PREMISES_PALETTE.lanternAmber,
    descZh: '精铜底座带反光弧镜的鲸油阅读台灯，光晕澄明不伤目。',
  },
  {
    id: 'biolum_crystal_mushroom_lantern',
    nameZh: '暗河荧光晶蕈落地灯',
    category: 'warm_lighting',
    categoryNameZh: '暖光灯具',
    footprintM: { widthM: 0.5, depthM: 0.5, heightM: 1.35 },
    costGp: 26,
    appealBonus: 5,
    comfortBonus: 4,
    shapeStyle: 'lantern_post',
    primaryColor: PREMISES_PALETTE.stoneDark,
    secondaryColor: PREMISES_PALETTE.leafEmerald,
    accentColor: PREMISES_PALETTE.biolumCyan,
    emissiveColor: PREMISES_PALETTE.biolumCyan,
    descZh: '封存地下二层活体荧光蕈伞的石座琉璃灯，无需添油即可长明不熄。',
  },

  // Category 7: Brocade Carpets, Screens, Potted Plants & Wall Sea Charts (6)
  {
    id: 'crimson_gold_brocade_floor_rug',
    nameZh: '绯金几何织锦大地毯',
    category: 'carpet_decor',
    categoryNameZh: '地毯雅饰',
    footprintM: { widthM: 2.0, depthM: 1.5, heightM: 0.1 },
    costGp: 28,
    appealBonus: 5,
    comfortBonus: 6,
    shapeStyle: 'brocade_rug',
    primaryColor: PREMISES_PALETTE.velvetCrimson,
    secondaryColor: PREMISES_PALETTE.brassGold,
    accentColor: PREMISES_PALETTE.velvetNavy,
    descZh: '敕勒羊毛细密织就的绯底金纹厚毯，脚感温软华贵。',
  },
  {
    id: 'carved_cedar_folding_screen',
    nameZh: '透雕松鹤四折木屏风',
    category: 'carpet_decor',
    categoryNameZh: '地毯雅饰',
    footprintM: { widthM: 2.0, depthM: 0.5, heightM: 1.8 },
    costGp: 30,
    appealBonus: 5,
    comfortBonus: 4,
    shapeStyle: 'folding_screen',
    primaryColor: PREMISES_PALETTE.cedarRed,
    secondaryColor: PREMISES_PALETTE.clothLinen,
    accentColor: PREMISES_PALETTE.brassGold,
    descZh: '可巧妙分隔前店堂食与后宅卧榻的四折木格绢画屏风。',
  },
  {
    id: 'terracotta_potted_fern_bonsai',
    nameZh: '红陶盆栽翠蕨常青树',
    category: 'carpet_decor',
    categoryNameZh: '地毯雅饰',
    footprintM: { widthM: 0.5, depthM: 0.5, heightM: 1.15 },
    costGp: 12,
    appealBonus: 3,
    comfortBonus: 3,
    shapeStyle: 'potted_plant',
    primaryColor: PREMISES_PALETTE.brickTerracotta,
    secondaryColor: PREMISES_PALETTE.leafEmerald,
    accentColor: PREMISES_PALETTE.leafLight,
    descZh: '红陶宽口花盆栽种的苍翠林地蕨与矮松，为室内添一抹盎然生机。',
  },
  {
    id: 'wall_mounted_sword_coast_sea_chart',
    nameZh: `墙挂${resolveTerm('region.longbay_coast')}羊皮海图`,
    category: 'carpet_decor',
    categoryNameZh: '地毯雅饰',
    footprintM: { widthM: 1.5, depthM: 0.5, heightM: 1.55 },
    costGp: 24,
    appealBonus: 4,
    comfortBonus: 2,
    shapeStyle: 'wall_chart_stand',
    primaryColor: PREMISES_PALETTE.oakDark,
    secondaryColor: PREMISES_PALETTE.plasterCream,
    accentColor: PREMISES_PALETTE.velvetNavy,
    descZh: '木框绷装的手绘四国海岸航线与十二迷宫方位海图架。',
  },
  {
    id: 'mounted_red_dragon_horn_trophy',
    nameZh: '壁挂迷宫炎龙角猎奇勋牌',
    category: 'carpet_decor',
    categoryNameZh: '地毯雅饰',
    footprintM: { widthM: 1.0, depthM: 0.5, heightM: 1.45 },
    costGp: 48,
    appealBonus: 7,
    comfortBonus: 3,
    shapeStyle: 'trophy_plaque',
    primaryColor: PREMISES_PALETTE.walnutDeep,
    secondaryColor: PREMISES_PALETTE.cedarRed,
    accentColor: PREMISES_PALETTE.brassGold,
    descZh: '镶在橡木盾牌座上的深渊赤红炎龙断角标本，令登门食客无不驻足惊叹。',
  },
  {
    id: 'hearthstone_brick_fireplace_mantel',
    nameZh: '青砖暖炉壁炉架',
    category: 'carpet_decor',
    categoryNameZh: '地毯雅饰',
    footprintM: { widthM: 2.0, depthM: 1.0, heightM: 1.85 },
    costGp: 54,
    appealBonus: 6,
    comfortBonus: 9,
    shapeStyle: 'fireplace',
    primaryColor: PREMISES_PALETTE.stoneMid,
    secondaryColor: PREMISES_PALETTE.brickHearth,
    accentColor: PREMISES_PALETTE.emberGlow,
    emissiveColor: PREMISES_PALETTE.emberGlow,
    descZh: '噼啪作响的松柴石砌壁炉，顶台可摆铜钟与酒壶，严冬亦温暖如春。',
  },

  // Category 8: Pet Scratching Nests & Hound Cushions/Bowls (4)
  {
    id: 'sisal_cat_scratching_post_nest',
    nameZh: '剑麻猫抓柱与绒布猫窝',
    category: 'pet_companion',
    categoryNameZh: '萌宠窝垫',
    footprintM: { widthM: 1.0, depthM: 0.5, heightM: 0.95 },
    costGp: 18,
    appealBonus: 4,
    comfortBonus: 5,
    shapeStyle: 'cat_nest',
    primaryColor: PREMISES_PALETTE.pineLight,
    secondaryColor: PREMISES_PALETTE.velvetCrimson,
    accentColor: PREMISES_PALETTE.clothLinen,
    descZh: '缠满耐磨剑麻绳的跳台柱配暖绒圆窝，店猫蜷卧其上最能招揽爱猫路人。',
  },
  {
    id: 'hunter_hound_plaid_cushion_bowl',
    nameZh: '猎犬格纹软垫与双铜食盆',
    category: 'pet_companion',
    categoryNameZh: '萌宠窝垫',
    footprintM: { widthM: 1.0, depthM: 1.0, heightM: 0.35 },
    costGp: 20,
    appealBonus: 4,
    comfortBonus: 5,
    shapeStyle: 'hound_cushion',
    primaryColor: PREMISES_PALETTE.woolGreen,
    secondaryColor: PREMISES_PALETTE.oakMid,
    accentColor: PREMISES_PALETTE.copperWarm,
    descZh: '厚实羊毛格纹软垫旁设清水与肉骨双铜盆，牧羊犬与猎犬皆可安稳看家。',
  },
  {
    id: 'tamed_slime_ceramic_dew_basin',
    nameZh: '家养净水史莱姆青瓷露盆',
    category: 'pet_companion',
    categoryNameZh: '萌宠窝垫',
    footprintM: { widthM: 0.5, depthM: 0.5, heightM: 0.55 },
    costGp: 24,
    appealBonus: 5,
    comfortBonus: 4,
    shapeStyle: 'slime_basin',
    primaryColor: PREMISES_PALETTE.plasterCream,
    secondaryColor: PREMISES_PALETTE.slimeAqua,
    accentColor: PREMISES_PALETTE.biolumCyan,
    descZh: '盛着清泉的青瓷浅盆内栖息一只温顺净水小史莱姆，还会帮跑堂清洁地板碎屑。',
  },
  {
    id: 'perched_messenger_owl_timber_stand',
    nameZh: '信使雪鸮栖木铜铃架',
    category: 'pet_companion',
    categoryNameZh: '萌宠窝垫',
    footprintM: { widthM: 0.5, depthM: 0.5, heightM: 1.35 },
    costGp: 22,
    appealBonus: 4,
    comfortBonus: 4,
    shapeStyle: 'owl_perch',
    primaryColor: PREMISES_PALETTE.oakDark,
    secondaryColor: PREMISES_PALETTE.clothLinen,
    accentColor: PREMISES_PALETTE.brassGold,
    descZh: 'T 字胡桃木栖架悬小铜铃，可供传书雪鸮歇脚梳理雪白羽翼。',
  },
];

export const FURNISHING_LIST = Object.freeze(
  RAW_FURNISHING_SPECS.map((spec) => Object.freeze(new InteriorFurnishingArchetypeBase(spec)))
);

export const FURNISHING_CATALOG = Object.freeze(
  Object.fromEntries(FURNISHING_LIST.map((item) => [item.id, item]))
);

export const FURNISHING_IDS = Object.freeze(FURNISHING_LIST.map((item) => item.id));

const RAW_V19_SPECIALIZED_FIXTURE_SPECS = [
  {
    id: 'tailor_dress_mannequin',
    nameZh: '锦绣立裁试衣木人台',
    category: 'display_rack',
    categoryNameZh: '货架展柜',
    footprintM: { widthM: 1.0, depthM: 1.0, heightM: 1.85 },
    costGp: 42,
    appealBonus: 7,
    comfortBonus: 2,
    workstationRole: 'tailor_florist',
    displaySlots: [{ slotIndex: 0, x: 0.0, y: 1.05, z: 0.05 }],
    acceptedMerchCategories: ['dyed_fashion_garment', 'adventurer_supply'],
    shapeStyle: 'dress_mannequin',
    primaryColor: PREMISES_PALETTE.velvetCrimson,
    secondaryColor: PREMISES_PALETTE.oakDark,
    accentColor: PREMISES_PALETTE.brassGold,
    descZh: '旋木底座配黄铜立杆的成衣展示木人台，可将亲手裁制染色的七部位华服披挂陈列待售。',
  },
  {
    id: 'stone_indigo_dye_vat',
    nameZh: '青石草木染布大染缸',
    category: 'artisan_station',
    categoryNameZh: '工坊灶台',
    footprintM: { widthM: 1.5, depthM: 1.5, heightM: 1.25 },
    costGp: 46,
    appealBonus: 5,
    comfortBonus: 2,
    workstationRole: 'tailor_florist',
    shapeStyle: 'stone_dye_vat',
    primaryColor: PREMISES_PALETTE.stoneMid,
    secondaryColor: PREMISES_PALETTE.velvetNavy,
    accentColor: PREMISES_PALETTE.oakLight,
    descZh: '厚青石凿刻的靛青与茜草双色浸染缸，上搭晾布横木杆，专供店内调制36色天然染膏。',
  },
  {
    id: 'five_color_flower_barrel',
    nameZh: '五彩鲜花阶梯木花桶架',
    category: 'display_rack',
    categoryNameZh: '货架展柜',
    footprintM: { widthM: 1.5, depthM: 1.0, heightM: 1.35 },
    costGp: 32,
    appealBonus: 8,
    comfortBonus: 5,
    workstationRole: 'tailor_florist',
    displaySlots: [
      { slotIndex: 0, x: -0.42, y: 0.92, z: 0.1 },
      { slotIndex: 1, x: 0.0, y: 1.05, z: -0.05 },
      { slotIndex: 2, x: 0.42, y: 0.92, z: 0.1 },
    ],
    acceptedMerchCategories: ['floral_bouquet', 'farm_crop'],
    shapeStyle: 'flower_barrel_stand',
    primaryColor: PREMISES_PALETTE.oakMid,
    secondaryColor: PREMISES_PALETTE.leafEmerald,
    accentColor: PREMISES_PALETTE.potionRuby,
    descZh: '盛满清水的三桶铁箍木花架，插满庄园晨摘玫瑰、紫罗兰与金盏万寿菊花束，馨香盈门。',
  },
  {
    id: 'oak_hall_coat_rack',
    nameZh: '玄关橡木铜钩衣帽架',
    category: 'bed_storage',
    categoryNameZh: '卧榻储物',
    footprintM: { widthM: 0.5, depthM: 0.5, heightM: 1.85 },
    costGp: 18,
    appealBonus: 3,
    comfortBonus: 4,
    storageCapacitySlots: 8,
    shapeStyle: 'coat_hat_rack',
    primaryColor: PREMISES_PALETTE.oakDark,
    secondaryColor: PREMISES_PALETTE.velvetNavy,
    accentColor: PREMISES_PALETTE.brassGold,
    descZh: '十字稳固木座立柱镶四枚黄铜弯钩，归家即可随手挂起三角帽、防雨斗笠与旅行披风。',
  },
  {
    id: 'corner_bard_lute_stage',
    nameZh: '酒肆角落驻唱琴师木台',
    category: 'carpet_decor',
    categoryNameZh: '地毯雅饰',
    footprintM: { widthM: 1.5, depthM: 1.5, heightM: 0.85 },
    costGp: 36,
    appealBonus: 8,
    comfortBonus: 6,
    workstationRole: 'bard',
    shapeStyle: 'bard_corner_stage',
    primaryColor: PREMISES_PALETTE.oakMid,
    secondaryColor: PREMISES_PALETTE.velvetCrimson,
    accentColor: PREMISES_PALETTE.brassGold,
    descZh: '铺红绒圆毯的矮木演艺台配高脚琴凳与曲谱架，驻唱琴师在此拨弦弹唱令满堂食客流连忘返。',
  },
  {
    id: 'blast_bellows_smelting_furnace',
    nameZh: '自购青石鼓风炼矿高炉',
    category: 'artisan_station',
    categoryNameZh: '工坊灶台',
    footprintM: { widthM: 2.0, depthM: 1.5, heightM: 2.15 },
    costGp: 78,
    appealBonus: 6,
    comfortBonus: 1,
    workstationRole: 'artisan',
    shapeStyle: 'blast_smelting_furnace',
    primaryColor: PREMISES_PALETTE.stoneDark,
    secondaryColor: PREMISES_PALETTE.copperWarm,
    accentColor: PREMISES_PALETTE.emberGlow,
    emissiveColor: PREMISES_PALETTE.emberGlow,
    descZh: '带耐火砖烟道与铁水出渣槽的小型自营鼓风高炉，铁匠帮工可在此代为看火碎矿冶炼金属锭。',
  },
];

export const V19_SPECIALIZED_PREMISES_FIXTURES_LIST = Object.freeze(
  RAW_V19_SPECIALIZED_FIXTURE_SPECS.map((spec) => Object.freeze(new InteriorFurnishingArchetypeBase(spec)))
);

export const V19_SPECIALIZED_PREMISES_FIXTURES_CATALOG = Object.freeze(
  Object.fromEntries(V19_SPECIALIZED_PREMISES_FIXTURES_LIST.map((item) => [item.id, item]))
);

export function resolvePremisesFurnishingArchetype(archetypeOrId) {
  if (!archetypeOrId) return null;
  if (typeof archetypeOrId === 'object' && archetypeOrId.id) return archetypeOrId;
  const k = String(archetypeOrId);
  return FURNISHING_CATALOG[k] || V19_SPECIALIZED_PREMISES_FIXTURES_CATALOG[k] || null;
}

/* ============================================================================
 * 4. Displayable 3D Merchandise Archetypes (`MERCHANDISE_DISPLAY_CATALOG`)
 * ========================================================================== */

const RAW_MERCHANDISE_ARCHETYPES = [
  {
    id: 'cooked_dish',
    nameZh: '铸铁锅热菜料理',
    merchCategory: 'cooked_dish',
    baseValueGp: 14,
    sculptStyle: 'hotpot_platter',
    primaryColor: PREMISES_PALETTE.roastMeat,
    secondaryColor: PREMISES_PALETTE.ironDark,
  },
  {
    id: 'farm_crop',
    nameZh: '农庄鲜摘果蔬',
    merchCategory: 'farm_crop',
    baseValueGp: 6,
    sculptStyle: 'crop_basket',
    primaryColor: PREMISES_PALETTE.brassGold,
    secondaryColor: PREMISES_PALETTE.leafLight,
  },
  {
    id: 'sea_fish',
    nameZh: '南洋冰鲜海鱼',
    merchCategory: 'sea_fish',
    baseValueGp: 11,
    sculptStyle: 'whole_fish',
    primaryColor: PREMISES_PALETTE.fishSilver,
    secondaryColor: PREMISES_PALETTE.icePale,
  },
  {
    id: 'forged_weapon',
    nameZh: '工坊精锻兵刃',
    merchCategory: 'forged_weapon',
    baseValueGp: 32,
    sculptStyle: 'forged_blade',
    primaryColor: PREMISES_PALETTE.silverBlade,
    secondaryColor: PREMISES_PALETTE.brassGold,
  },
  {
    id: 'alchemy_potion',
    nameZh: '百草萃炼灵药',
    merchCategory: 'alchemy_potion',
    baseValueGp: 18,
    sculptStyle: 'potion_flask',
    primaryColor: PREMISES_PALETTE.potionRuby,
    secondaryColor: PREMISES_PALETTE.glassCyan,
  },
  {
    id: 'dwarven_ale',
    nameZh: '矮人橡木桶麦酒',
    merchCategory: 'dwarven_ale',
    baseValueGp: 9,
    sculptStyle: 'ale_tankard',
    primaryColor: PREMISES_PALETTE.oakMid,
    secondaryColor: PREMISES_PALETTE.lanternAmber,
  },
  {
    id: 'foraged_fungus',
    nameZh: '暗河净制荧光菌干',
    merchCategory: 'foraged_fungus',
    baseValueGp: 10,
    sculptStyle: 'mushroom_bundle',
    primaryColor: PREMISES_PALETTE.biolumCyan,
    secondaryColor: PREMISES_PALETTE.pineLight,
  },
  {
    id: 'adventurer_supply',
    nameZh: '迷宫探险补给包',
    merchCategory: 'adventurer_supply',
    baseValueGp: 12,
    sculptStyle: 'crate_jar',
    primaryColor: PREMISES_PALETTE.oakLight,
    secondaryColor: PREMISES_PALETTE.ironSteel,
  },
  {
    id: 'dyed_fashion_garment',
    nameZh: '草木精染定制华服',
    merchCategory: 'dyed_fashion_garment',
    baseValueGp: 28,
    sculptStyle: 'folded_garment_stand',
    primaryColor: PREMISES_PALETTE.velvetCrimson,
    secondaryColor: PREMISES_PALETTE.brassGold,
  },
  {
    id: 'floral_bouquet',
    nameZh: '庄园晨露鲜花花束',
    merchCategory: 'floral_bouquet',
    baseValueGp: 15,
    sculptStyle: 'flower_bouquet',
    primaryColor: PREMISES_PALETTE.potionRuby,
    secondaryColor: PREMISES_PALETTE.leafEmerald,
  },
];

export const MERCHANDISE_DISPLAY_LIST = Object.freeze(
  RAW_MERCHANDISE_ARCHETYPES.map((s) => Object.freeze(new MerchandiseDisplayItemArchetypeBase(s)))
);

export const MERCHANDISE_DISPLAY_CATALOG = Object.freeze(
  Object.fromEntries(MERCHANDISE_DISPLAY_LIST.map((m) => [m.id, m]))
);

/* ============================================================================
 * 5. Six Staff Roles, Guild Broker Candidates & Acquaintance Invitation Pool
 * ========================================================================== */

const RAW_STAFF_ROLES = [
  {
    id: 'shopkeeper',
    nameZh: '掌柜收银',
    dailyWageMinGp: 8,
    dailyWageMaxGp: 14,
    preferredStationCategories: ['counter_bar'],
    workPoseId: 'abacus_tally',
    shiftStartHour: 7.5,
    shiftEndHour: 22.0,
    dutySummaryZh: '驻守收银柜台拨算盘迎客结账，提升进店顾客成交率并将货款稳妥归入铁皮钱箱。',
  },
  {
    id: 'cook',
    nameZh: '大厨酿酒师',
    dailyWageMinGp: 9,
    dailyWageMaxGp: 15,
    preferredStationCategories: ['artisan_station', 'display_rack'],
    workPoseId: 'wok_tossing',
    shiftStartHour: 6.5,
    shiftEndHour: 21.5,
    dutySummaryZh: '在铸铁双灶台与橡木酒桶旁颠勺酿造，每日自动产出招牌热菜与麦酒供应堂食。',
  },
  {
    id: 'artisan',
    nameZh: '驻店铁匠药师',
    dailyWageMinGp: 10,
    dailyWageMaxGp: 16,
    preferredStationCategories: ['artisan_station', 'display_rack'],
    workPoseId: 'anvil_hammering',
    shiftStartHour: 8.0,
    shiftEndHour: 20.5,
    dutySummaryZh: '驻守红炉铁砧或紫铜蒸馏台，每日精修兵甲或提纯灵药，提高上架器物品质溢价。',
  },
  {
    id: 'clerk',
    nameZh: '跑堂理货伙计',
    dailyWageMinGp: 4,
    dailyWageMaxGp: 8,
    preferredStationCategories: ['display_rack', 'table_seating'],
    workPoseId: 'table_wiping',
    shiftStartHour: 7.0,
    shiftEndHour: 22.0,
    dutySummaryZh: '在餐桌与货架间勤快擦桌添茶、整理缺货展架并向门外招徕过路行人。',
  },
  {
    id: 'buyer',
    nameZh: '外出采买货郎',
    dailyWageMinGp: 6,
    dailyWageMaxGp: 11,
    preferredStationCategories: ['bed_storage', 'display_rack'],
    workPoseId: 'market_errand',
    shiftStartHour: 6.0,
    shiftEndHour: 18.5,
    dutySummaryZh: '每日清晨赴农庄与海港码头按平价采买鲜鱼果蔬与面粉，自动为缺货展架补足库存。',
  },
  {
    id: 'guard',
    nameZh: '护院门卫',
    dailyWageMinGp: 7,
    dailyWageMaxGp: 13,
    preferredStationCategories: ['warm_lighting', 'counter_bar'],
    workPoseId: 'door_vigil',
    shiftStartHour: 18.0,
    shiftEndHour: 6.0,
    dutySummaryZh: '披甲巡视铺门与后院，震慑闹事酒徒与夜盗，确保店内铁皮账房钱箱分毫无损。',
  },
];

export const PREMISES_STAFF_ROLES_LIST = Object.freeze(
  RAW_STAFF_ROLES.map((r) => Object.freeze(new PremisesStaffRoleArchetypeBase(r)))
);

export const PREMISES_STAFF_ROLES_CATALOG = Object.freeze(
  Object.fromEntries(PREMISES_STAFF_ROLES_LIST.map((r) => [r.id, r]))
);

export const V19_SPECIALIST_STAFF_ROLES_CATALOG = Object.freeze({
  bard: Object.freeze(
    new PremisesStaffRoleArchetypeBase({
      id: 'bard',
      nameZh: '驻唱吟游琴师',
      dailyWageMinGp: 6,
      dailyWageMaxGp: 13,
      preferredStationCategories: ['carpet_decor', 'table_seating'],
      workPoseId: 'lute_strumming',
      shiftStartHour: 11.0,
      shiftEndHour: 23.0,
      dutySummaryZh: '怀抱橡木圆腹鲁特琴在酒肆角落拨弦弹唱民谣船歌，大幅提振堂食客流与街坊口碑。',
    })
  ),
  carpenter: Object.freeze(
    new PremisesStaffRoleArchetypeBase({
      id: 'carpenter',
      nameZh: '修屋巧匠木工',
      dailyWageMinGp: 8,
      dailyWageMaxGp: 14,
      preferredStationCategories: ['artisan_station', 'bed_storage'],
      workPoseId: 'roof_carpentry',
      shiftStartHour: 7.0,
      shiftEndHour: 19.0,
      dutySummaryZh: '持墨斗手锯修缮漏雨屋顶梁椽、铺设青灰陶瓦并保养全店木器陈设。',
    })
  ),
  tailor_florist: Object.freeze(
    new PremisesStaffRoleArchetypeBase({
      id: 'tailor_florist',
      nameZh: '锦绣染花师',
      dailyWageMinGp: 8,
      dailyWageMaxGp: 14,
      preferredStationCategories: ['display_rack', 'artisan_station'],
      workPoseId: 'dyeing_floristry',
      shiftStartHour: 8.0,
      shiftEndHour: 21.0,
      dutySummaryZh: '看管青石草木染缸与鲜花木桶，为试衣人台披挂新染华服并修剪花束招徕贵客。',
    })
  ),
});

function resolveStaffRoleArchetype(roleId) {
  return (
    PREMISES_STAFF_ROLES_CATALOG[roleId] ||
    V19_SPECIALIST_STAFF_ROLES_CATALOG[roleId] ||
    PREMISES_STAFF_ROLES_CATALOG.clerk
  );
}

export const GUILD_BROKER_STAFF_POOL = Object.freeze([
  Object.freeze({
    candidateId: 'guild_staff_01_qiao_abacus',
    nameZh: '乔算盘',
    roleId: 'shopkeeper',
    dailyWageGp: 10,
    skillRating: 1.12,
    tunicColor: 0x3b4d6b,
    bioZh: '曾在王都绸缎庄管账十二年，算盘珠响清脆不差一文铜板。',
  }),
  Object.freeze({
    candidateId: 'guild_staff_02_wen_bartender',
    nameZh: '温酒娘杜鹃',
    roleId: 'shopkeeper',
    dailyWageGp: 9,
    skillRating: 1.1,
    tunicColor: 0x7d3540,
    bioZh: '善记熟客口味的爽利酒保，能把临河小酒馆打理得宾至如归。',
  }),
  Object.freeze({
    candidateId: 'guild_staff_03_luo_ironwok',
    nameZh: '罗大勺',
    roleId: 'cook',
    dailyWageGp: 12,
    skillRating: 1.16,
    tunicColor: 0x8c5832,
    bioZh: '精擅双灶猛火快炒与浓汤慢炖的行会庖厨，不惧处理迷宫蝎钳。',
  }),
  Object.freeze({
    candidateId: 'guild_staff_04_borin_brewer',
    nameZh: '铜须博林',
    roleId: 'cook',
    dailyWageGp: 13,
    skillRating: 1.18,
    tunicColor: 0x6e4228,
    bioZh: '铁脉矮人酿酒师，酿出的黑麦苦啤泡沫厚达三指。',
  }),
  Object.freeze({
    candidateId: 'guild_staff_05_han_hammer',
    nameZh: '韩铁臂',
    roleId: 'artisan',
    dailyWageGp: 14,
    skillRating: 1.2,
    tunicColor: 0x454a52,
    bioZh: '百工坊出师的熟手铁匠，擅长修磨冒险者卷刃长剑与镶嵌F阶魔核。',
  }),
  Object.freeze({
    candidateId: 'guild_staff_06_qin_herbalist',
    nameZh: '秦知秋',
    roleId: 'artisan',
    dailyWageGp: 13,
    skillRating: 1.17,
    tunicColor: 0x3b6954,
    bioZh: '熟谙百草性味的炼金药师，蒸馏凝血药膏手稳心细。',
  }),
  Object.freeze({
    candidateId: 'guild_staff_07_xiao_liu_clerk',
    nameZh: '机灵小六',
    roleId: 'clerk',
    dailyWageGp: 5,
    skillRating: 1.06,
    tunicColor: 0x6c7a52,
    bioZh: '腿脚麻利的年轻跑堂，擦桌摆货手脚不停，嗓门洪亮会招客。',
  }),
  Object.freeze({
    candidateId: 'guild_staff_08_ahu_clerk',
    nameZh: '阿禾',
    roleId: 'clerk',
    dailyWageGp: 4,
    skillRating: 1.04,
    tunicColor: 0x7d6b52,
    bioZh: '碎石驿农家出身的勤快姑娘，把货架果蔬码得整整齐齐。',
  }),
  Object.freeze({
    candidateId: 'guild_staff_09_ma_peddler',
    nameZh: '马行脚',
    roleId: 'buyer',
    dailyWageGp: 8,
    skillRating: 1.12,
    tunicColor: 0x5c6978,
    bioZh: '熟门熟路走遍南洋渔港与河湾菜农的采买货郎，进货从不吃亏。',
  }),
  Object.freeze({
    candidateId: 'guild_staff_10_ge_buyer',
    nameZh: '葛扁担',
    roleId: 'buyer',
    dailyWageGp: 7,
    skillRating: 1.08,
    tunicColor: 0x6b563c,
    bioZh: '肯钻地下浅层哨站收山货的老挑夫，每日准点补齐食材。',
  }),
  Object.freeze({
    candidateId: 'guild_staff_11_lei_shield',
    nameZh: '雷重盾',
    roleId: 'guard',
    dailyWageGp: 11,
    skillRating: 1.15,
    tunicColor: 0x363d47,
    bioZh: '退役城防军什长，抱臂立于门廊便无宵小敢窥探钱箱。',
  }),
  Object.freeze({
    candidateId: 'guild_staff_12_yan_nightwatch',
    nameZh: '燕巡夜',
    roleId: 'guard',
    dailyWageGp: 9,
    skillRating: 1.1,
    tunicColor: 0x2c3645,
    bioZh: '目光敏锐的提灯护院，夜班守铺滴酒不沾。',
  }),
  Object.freeze({
    candidateId: 'guild_staff_13_shen_lutenist',
    nameZh: '琴师沈清弦',
    roleId: 'bard',
    dailyWageGp: 9,
    skillRating: 1.18,
    tunicColor: 0x6b3fa0,
    bioZh: '天籁乐器坊历练出身的驻唱琴师，一曲麦酒圆舞曲能引来半条街食客驻足。',
  }),
  Object.freeze({
    candidateId: 'guild_staff_14_lu_carpenter',
    nameZh: '鲁巧木',
    roleId: 'carpenter',
    dailyWageGp: 10,
    skillRating: 1.16,
    tunicColor: 0x7a5638,
    bioZh: '精擅榫卯梁架与铺瓦防雨的老木匠，可将破旧茅草小铺修葺得滴水不漏。',
  }),
  Object.freeze({
    candidateId: 'guild_staff_15_yun_dyer',
    nameZh: '芸染娘',
    roleId: 'tailor_florist',
    dailyWageGp: 10,
    skillRating: 1.17,
    tunicColor: 0x9e3b5a,
    bioZh: '熟谙三十六色草木矿物染膏配方的巧手绣娘，兼擅修剪瓶插鲜花。',
  }),
]);

export const INVITABLE_ACQUAINTANCE_NPCS_CATALOG = Object.freeze([
  Object.freeze({
    npcId: 'npc_martha_hearth_baker',
    nameZh: '玛莎婶婶',
    roleId: 'cook',
    standardDailyWageGp: 12,
    friendDailyWageGp: 6,
    minInviteAffinity: 55,
    confidantAffinity: 78,
    requiredBondFlagsAny: ['helped_mill_gorge_bakery', 'shared_monster_hotpot_feast'],
    tunicColor: 0x9c523b,
    specialtyItem: Object.freeze({
      itemId: 'specialty_honey_golden_apple_pie',
      nameZh: '黄金乡蜜烤苹果派',
      merchCategory: 'cooked_dish',
      unitPriceGp: 19,
    }),
    politeDeclineZh: '多谢你惦记，只是家里的砖窑面团还没发好，等咱们日后多走动熟络些，婶子再去给你镇灶台。',
    acceptFriendZh: '既是自家熟人开的铺子，婶子哪能推辞！工钱给一半买柴米便够，我还把祖传蜜烤苹果派手艺带过来！',
  }),
  Object.freeze({
    npcId: 'npc_garrick_retired_smith',
    nameZh: '独眼老铁匠加里克',
    roleId: 'artisan',
    standardDailyWageGp: 15,
    friendDailyWageGp: 8,
    minInviteAffinity: 60,
    confidantAffinity: 82,
    requiredBondFlagsAny: ['forged_bedrock_blade_together', 'recovered_dwarven_coal_hammer'],
    tunicColor: 0x4b4f57,
    specialtyItem: Object.freeze({
      itemId: 'specialty_stariron_buckler',
      nameZh: '星铁淬火护心圆盾',
      merchCategory: 'forged_weapon',
      unitPriceGp: 46,
    }),
    politeDeclineZh: '老夫这把骨头不轻易替陌生东家抡锤，改日拿好铁与好酒来聊聊再说吧。',
    acceptFriendZh: '哈哈，你这朋友我交定了！你的铁匠铺老夫来坐镇，工钱意思一下就行，再教你打几面星铁护心盾！',
  }),
  Object.freeze({
    npcId: 'npc_lyra_ledger_scribe',
    nameZh: '账房姑娘莱拉',
    roleId: 'shopkeeper',
    standardDailyWageGp: 12,
    friendDailyWageGp: 6,
    minInviteAffinity: 55,
    confidantAffinity: 76,
    requiredBondFlagsAny: ['rescued_caravan_ledger', 'saga_02_pocketwatch_clue'],
    tunicColor: 0x365475,
    specialtyItem: Object.freeze({
      itemId: 'specialty_guild_travel_ration_kit',
      nameZh: '行商精装远行干粮匣',
      merchCategory: 'adventurer_supply',
      unitPriceGp: 17,
    }),
    politeDeclineZh: '商会那头还有几本旧账未清，咱们交情虽好但眼下实在抽不开身，过阵子再议可好？',
    acceptFriendZh: '早盼着能替知己打理一间体面铺子了！账目交给我分毫不差，日薪折半便是，我还联系了商队特供干粮匣！',
  }),
  Object.freeze({
    npcId: 'npc_fen_harbor_angler',
    nameZh: '老渔夫阿芬',
    roleId: 'buyer',
    standardDailyWageGp: 10,
    friendDailyWageGp: 5,
    minInviteAffinity: 52,
    confidantAffinity: 75,
    requiredBondFlagsAny: ['shared_harbor_fish_stew', 'caught_seasonal_fish_king'],
    tunicColor: 0x3f6b78,
    specialtyItem: Object.freeze({
      itemId: 'specialty_ice_silver_tuna_fillet',
      nameZh: '南洋冰鲜银鳍金枪腹肉',
      merchCategory: 'sea_fish',
      unitPriceGp: 21,
    }),
    politeDeclineZh: '海上潮汐不等人，我跟你的交情还没到撇下渔船替你跑腿的份上呢。',
    acceptFriendZh: '跟老哥你还客气啥！每天头网刚靠岸的银鳍金枪鱼我直接挑最肥的送进你店里，工钱给口酒钱就成！',
  }),
  Object.freeze({
    npcId: 'npc_mira_underdark_herbalist',
    nameZh: '暗河采蕈人米拉',
    roleId: 'artisan',
    standardDailyWageGp: 13,
    friendDailyWageGp: 7,
    minInviteAffinity: 58,
    confidantAffinity: 80,
    requiredBondFlagsAny: ['unlocked_f2_watermill_journal', 'shared_scorpion_mushroom_hotpot'],
    tunicColor: 0x2f6b5e,
    specialtyItem: Object.freeze({
      itemId: 'specialty_wormwood_detox_elixir',
      nameZh: '暗河苦艾净毒灵露',
      merchCategory: 'alchemy_potion',
      unitPriceGp: 26,
    }),
    politeDeclineZh: '迷宫二层水气湿冷，我还不了解你的为人，暂时不便去你铺中驻店。',
    acceptFriendZh: '你在迷宫里救过拾荒同伴，这份情我一直记着！我去你药庐搭把手，顺带熬制独门苦艾净毒灵露上架！',
  }),
  Object.freeze({
    npcId: 'npc_torin_veteran_pikeman',
    nameZh: '断枪托林',
    roleId: 'guard',
    standardDailyWageGp: 11,
    friendDailyWageGp: 5,
    minInviteAffinity: 55,
    confidantAffinity: 78,
    requiredBondFlagsAny: ['assisted_royal_patrol_skirmish', 'watchman_gatehouse_veteran_talk'],
    tunicColor: 0x423a38,
    specialtyItem: null,
    politeDeclineZh: '某家只替信得过的生死弟兄看家护院，咱们且再同行几程看看。',
    acceptFriendZh: '好说！有托林替你守着大门与铁皮钱箱，管教半个毛贼也不敢踏进门槛一步，工钱减半权当喝酒！',
  }),
  Object.freeze({
    npcId: 'npc_orin_wandering_lutenist',
    nameZh: '游吟琴师奥林',
    roleId: 'bard',
    standardDailyWageGp: 11,
    friendDailyWageGp: 5,
    minInviteAffinity: 50,
    confidantAffinity: 74,
    requiredBondFlagsAny: ['listened_tavern_ballad_encore', 'gifted_pearwood_lute_strings'],
    tunicColor: 0x734296,
    specialtyItem: Object.freeze({
      itemId: 'specialty_ballad_spiced_mead_jug',
      nameZh: '琴师祝酒桂花蜜酿',
      merchCategory: 'dwarven_ale',
      unitPriceGp: 16,
    }),
    politeDeclineZh: '我的鲁特琴还在寻觅下一段旅途诗篇，等咱们在篝火旁多合奏几曲再谈驻唱之事吧。',
    acceptFriendZh: '能在这般有人情味的酒肆抚琴，正是游吟诗人梦寐以求的归处！工钱给口热汤麦酒便足，我天天替你弹满堂彩！',
  }),
  Object.freeze({
    npcId: 'npc_lin_silk_florist',
    nameZh: '染花巧娘林月',
    roleId: 'tailor_florist',
    standardDailyWageGp: 12,
    friendDailyWageGp: 6,
    minInviteAffinity: 54,
    confidantAffinity: 76,
    requiredBondFlagsAny: ['shared_homestead_rose_harvest', 'helped_indigo_dye_vat'],
    tunicColor: 0xb84a62,
    specialtyItem: Object.freeze({
      itemId: 'specialty_madder_silk_sachet_bouquet',
      nameZh: '茜草丝绸香囊鲜花礼束',
      merchCategory: 'floral_bouquet',
      unitPriceGp: 22,
    }),
    politeDeclineZh: '花圃里的春山茶还没开透，待咱们再熟络些，我再抱花桶来替你装点铺面。',
    acceptFriendZh: '早喜欢你这间敞亮雅铺了！试衣人台与染缸鲜花全包在我身上，工钱减半，再带我扎的茜草丝绸花束上架！',
  }),
]);

const CUSTOMER_ARCHETYPES_POOL = Object.freeze([
  { id: 'cust_town_baker_wife', nameZh: '街坊采买妇人', budgetGp: 22, tunicColor: 0x8a5a44 },
  { id: 'cust_caravan_merchant', nameZh: '敕勒行商客', budgetGp: 48, tunicColor: 0x3e5c76 },
  { id: 'cust_rookie_adventurer', nameZh: '青铜阶青年冒险者', budgetGp: 36, tunicColor: 0x4f6d4a },
  { id: 'cust_harbor_bosun', nameZh: '南洋水手长', budgetGp: 32, tunicColor: 0x2f586e },
  { id: 'cust_dwarven_mason', nameZh: '矮人石匠主顾', budgetGp: 44, tunicColor: 0x6e4730 },
  { id: 'cust_dungeon_scavenger', nameZh: '迷宫归来拾荒客', budgetGp: 40, tunicColor: 0x4b4859 },
]);

/* ============================================================================
 * 6. Pure Stepped Micro-Voxel 3D Geometry Builders (0 Smooth Primitives!)
 * ========================================================================== */

const _furnishingGeometryProtoCache = new Map();
const _merchGeometryProtoCache = new Map();
let _sharedVoxelPbrMaterial = null;
let _sharedVoxelEmissiveMaterial = null;

function getSharedPremisesMaterials() {
  if (!_sharedVoxelPbrMaterial) {
    _sharedVoxelPbrMaterial = createVoxelPBRMaterial({ roughness: 0.76, metalness: 0.08 });
  }
  if (!_sharedVoxelEmissiveMaterial) {
    _sharedVoxelEmissiveMaterial = createVoxelEmissiveMaterial({ emissiveIntensity: 1.45 });
  }
  return {
    pbrMaterial: _sharedVoxelPbrMaterial,
    emissiveMaterial: _sharedVoxelEmissiveMaterial,
  };
}

function buildGroupFromCachedGeometries(protoEntry, groupName) {
  const mats = getSharedPremisesMaterials();
  const group = new THREE.Group();
  group.name = groupName;
  if (protoEntry.geometry) {
    const solid = new THREE.Mesh(protoEntry.geometry, mats.pbrMaterial);
    solid.castShadow = true;
    solid.receiveShadow = true;
    solid.name = `${groupName}_solid`;
    group.add(solid);
  }
  if (protoEntry.emissiveGeometry) {
    const em = new THREE.Mesh(protoEntry.emissiveGeometry, mats.emissiveMaterial);
    em.castShadow = false;
    em.receiveShadow = false;
    em.name = `${groupName}_emissive`;
    group.add(em);
  }
  group.userData.voxelStats = protoEntry.stats;
  return group;
}

/**
 * Builds a pure stepped micro-voxel 3D merchandise item + tiny wooden price tag plaque.
 */
export function buildMerchandiseItemVoxelMesh3D(itemSpec = {}) {
  const catId = String(itemSpec.merchCategory || itemSpec.category || 'adventurer_supply');
  const arch = MERCHANDISE_DISPLAY_CATALOG[catId] || MERCHANDISE_DISPLAY_CATALOG.adventurer_supply;
  const pCol = Number(itemSpec.primaryColor ?? arch.primaryColor);
  const sCol = Number(itemSpec.secondaryColor ?? arch.secondaryColor);
  const cacheKey = `${arch.sculptStyle}_${pCol.toString(16)}_${sCol.toString(16)}`;

  let proto = _merchGeometryProtoCache.get(cacheKey);
  if (!proto) {
    const vol = new MicroVoxelVolume(10, 10, 10);
    const st = arch.sculptStyle;

    if (st === 'hotpot_platter') {
      // Stepped octagonal iron pot + savoury broth + mushroom slices
      vol.box(2, 0, 2, 7, 1, 7, sCol, MAT_METAL);
      vol.box(1, 1, 2, 8, 3, 7, sCol, MAT_METAL);
      vol.box(2, 1, 1, 7, 3, 8, sCol, MAT_METAL);
      vol.box(2, 3, 2, 7, 4, 7, pCol, MAT_MATTE);
      vol.box(3, 4, 3, 5, 5, 5, PREMISES_PALETTE.clothLinen, MAT_MATTE);
      vol.set(6, 4, 5, PREMISES_PALETTE.emberGlow, MAT_MATTE);
    } else if (st === 'crop_basket') {
      vol.box(1, 0, 2, 8, 2, 7, PREMISES_PALETTE.pineWarm, MAT_MATTE);
      vol.box(2, 2, 2, 4, 4, 4, pCol, MAT_MATTE);
      vol.box(5, 2, 3, 7, 4, 6, PREMISES_PALETTE.potionRuby, MAT_MATTE);
      vol.box(3, 4, 3, 6, 5, 5, sCol, MAT_MATTE);
    } else if (st === 'whole_fish') {
      vol.box(1, 0, 3, 8, 1, 6, sCol, MAT_MATTE);
      vol.box(2, 1, 4, 7, 3, 5, pCol, MAT_METAL);
      vol.box(1, 2, 4, 1, 3, 5, pCol, MAT_MATTE);
      vol.set(7, 2, 4, PREMISES_PALETTE.ironDark, MAT_MATTE);
    } else if (st === 'forged_blade') {
      // Upright micro-voxel broadsword / battleaxe on stand
      vol.box(4, 0, 4, 5, 2, 5, PREMISES_PALETTE.oakDark, MAT_MATTE);
      vol.box(2, 2, 4, 7, 2, 5, sCol, MAT_METAL);
      vol.box(4, 3, 4, 5, 9, 5, pCol, MAT_METAL);
    } else if (st === 'potion_flask') {
      vol.box(3, 0, 3, 6, 4, 6, pCol, MAT_EMISSIVE);
      vol.box(4, 4, 4, 5, 6, 5, sCol, MAT_MATTE);
      vol.box(4, 6, 4, 5, 7, 5, PREMISES_PALETTE.pineWarm, MAT_MATTE);
    } else if (st === 'ale_tankard') {
      vol.box(3, 0, 3, 6, 5, 6, pCol, MAT_MATTE);
      vol.box(3, 2, 2, 6, 2, 7, PREMISES_PALETTE.ironDark, MAT_METAL);
      vol.box(3, 5, 3, 6, 6, 6, PREMISES_PALETTE.clothLinen, MAT_MATTE);
      vol.box(7, 1, 4, 7, 4, 5, pCol, MAT_MATTE);
    } else if (st === 'mushroom_bundle') {
      vol.box(4, 0, 4, 5, 3, 5, sCol, MAT_MATTE);
      vol.box(2, 3, 2, 7, 5, 7, pCol, MAT_EMISSIVE);
      vol.box(3, 5, 3, 6, 6, 6, pCol, MAT_EMISSIVE);
    } else if (st === 'folded_garment_stand') {
      vol.box(2, 0, 2, 7, 2, 7, pCol, MAT_MATTE);
      vol.box(2, 2, 3, 7, 4, 6, sCol, MAT_METAL);
      vol.box(3, 4, 3, 6, 5, 6, PREMISES_PALETTE.clothLinen, MAT_MATTE);
    } else if (st === 'flower_bouquet') {
      vol.box(3, 0, 3, 6, 3, 6, PREMISES_PALETTE.pineLight, MAT_MATTE);
      vol.box(2, 3, 2, 7, 5, 7, sCol, MAT_MATTE);
      vol.box(2, 5, 2, 4, 7, 4, pCol, MAT_MATTE);
      vol.box(5, 5, 4, 7, 7, 7, PREMISES_PALETTE.brassGold, MAT_MATTE);
    } else {
      vol.box(2, 0, 2, 7, 4, 7, pCol, MAT_MATTE);
      vol.box(2, 2, 2, 7, 2, 7, sCol, MAT_METAL);
      vol.set(4, 3, 7, PREMISES_PALETTE.brassGold, MAT_METAL);
    }

    // Wooden price tag plaque at front right corner
    vol.box(7, 0, 8, 9, 2, 8, PREMISES_PALETTE.pineLight, MAT_MATTE);
    vol.set(8, 1, 8, PREMISES_PALETTE.brassGold, MAT_METAL);

    proto = buildGreedyVoxelGeometry(vol, PREMISES_MERCH_VOXEL_SIZE_M, {
      x: -5 * PREMISES_MERCH_VOXEL_SIZE_M,
      y: 0,
      z: -5 * PREMISES_MERCH_VOXEL_SIZE_M,
    });
    _merchGeometryProtoCache.set(cacheKey, proto);
  }

  const grp = buildGroupFromCachedGeometries(proto, `merch_${itemSpec.itemId || catId}`);
  grp.userData.merchandiseMeta = {
    itemId: String(itemSpec.itemId || catId),
    nameZh: assertCleanTextInvariant(itemSpec.nameZh || arch.nameZh),
    unitPriceGp: Number(itemSpec.unitPriceGp ?? arch.baseValueGp),
    quantity: Number(itemSpec.quantity ?? 1),
  };
  return grp;
}

/**
 * Procedurally sculpts all 42 distinct furnishing archetypes in 0.05m stepped micro-voxels.
 */
export function buildFurnishingVoxelMesh3D(archetypeOrId, instanceOptions = {}) {
  const arch = resolvePremisesFurnishingArchetype(archetypeOrId);
  if (!arch) {
    throw new Error(`Unknown furnishing archetype: ${String(archetypeOrId)}`);
  }

  let proto = _furnishingGeometryProtoCache.get(arch.id);
  if (!proto) {
    const vs = PREMISES_FURNISHING_VOXEL_SIZE_M; // 0.05m
    const sx = Math.max(6, Math.round(arch.footprintM.widthM / vs));
    const sy = Math.max(3, Math.round(arch.footprintM.heightM / vs));
    const sz = Math.max(6, Math.round(arch.footprintM.depthM / vs));
    const vol = new MicroVoxelVolume(sx, sy, sz);

    const c1 = arch.primaryColor;
    const c2 = arch.secondaryColor;
    const c3 = arch.accentColor;
    const cEm = arch.emissiveColor;
    const st = arch.shapeStyle;

    if (st === 'cashier_counter' || st === 'tavern_bar' || st === 'strongbox_desk') {
      // Stepped counter plinth, recessed front panels, brass corner trims, abacus & ironbound strongbox
      vol.box(1, 0, 1, sx - 2, sy - 4, sz - 2, c1, MAT_MATTE);
      vol.box(0, sy - 4, 0, sx - 1, sy - 3, sz - 1, c2, MAT_MATTE);
      vol.box(1, 0, 1, 2, sy - 3, 2, c3, MAT_METAL);
      vol.box(sx - 3, 0, 1, sx - 2, sy - 3, 2, c3, MAT_METAL);
      // Abacus & strongbox on top
      const midX = Math.floor(sx * 0.5);
      const midZ = Math.floor(sz * 0.5);
      vol.box(2, sy - 2, midZ - 2, Math.min(sx - 3, 9), sy - 2, midZ + 2, c3, MAT_METAL);
      vol.box(midX, sy - 2, midZ - 3, Math.min(sx - 2, midX + 7), sy - 1, midZ + 3, PREMISES_PALETTE.ironDark, MAT_METAL);
      vol.set(Math.min(sx - 3, midX + 3), sy - 1, midZ + 3, PREMISES_PALETTE.goldCoin, MAT_METAL);
      if (st === 'tavern_bar') {
        vol.box(midX - 4, sy - 2, midZ, midX - 3, sy - 1, midZ + 1, c3, MAT_METAL);
      }
    } else if (st === 'three_tier_shelf' || st === 'glass_cabinet' || st === 'bookshelf' || st === 'wardrobe') {
      // Side uprights + back panel + multi-tier stepped shelves
      vol.box(0, 0, 0, 1, sy - 1, sz - 1, c1, MAT_MATTE);
      vol.box(sx - 2, 0, 0, sx - 1, sy - 1, sz - 1, c1, MAT_MATTE);
      vol.box(0, 0, 0, sx - 1, sy - 1, 1, c1, MAT_MATTE);
      const tiers = [2, Math.floor(sy * 0.34), Math.floor(sy * 0.64), sy - 2];
      for (const ty of tiers) {
        vol.box(1, ty, 1, sx - 2, ty + 1, sz - 1, c2, MAT_MATTE);
      }
      if (st === 'bookshelf') {
        for (let bx = 2; bx < sx - 3; bx += 2) {
          const bCol = bx % 4 === 0 ? c2 : bx % 6 === 0 ? PREMISES_PALETTE.woolGreen : c3;
          vol.box(bx, tiers[1] + 2, 2, bx + 1, tiers[1] + 7, sz - 3, bCol, MAT_MATTE);
          vol.box(bx, tiers[2] + 2, 2, bx + 1, tiers[2] + 6, sz - 3, c3, MAT_MATTE);
        }
      } else if (st === 'wardrobe') {
        vol.box(1, 2, sz - 2, sx - 2, sy - 2, sz - 1, c1, MAT_MATTE);
        const mx = Math.floor(sx * 0.5);
        vol.set(mx - 1, Math.floor(sy * 0.5), sz - 1, c3, MAT_METAL);
        vol.set(mx + 1, Math.floor(sy * 0.5), sz - 1, c3, MAT_METAL);
      } else if (st === 'glass_cabinet') {
        vol.box(2, tiers[1] + 2, sz - 2, sx - 3, tiers[2] - 1, sz - 2, c2, MAT_MATTE);
      }
    } else if (st === 'weapon_rack') {
      vol.box(1, 0, 1, sx - 2, 2, sz - 2, c1, MAT_MATTE);
      vol.box(2, 2, 2, 3, sy - 2, 4, c1, MAT_MATTE);
      vol.box(sx - 4, 2, 2, sx - 3, sy - 2, 4, c1, MAT_MATTE);
      vol.box(2, Math.floor(sy * 0.48), 2, sx - 3, Math.floor(sy * 0.48) + 1, 5, c1, MAT_MATTE);
      vol.box(2, sy - 4, 2, sx - 3, sy - 3, 5, c2, MAT_METAL);
    } else if (st === 'fish_ice_trough' || st === 'produce_stand' || st === 'warm_dish_counter') {
      vol.box(1, 0, 1, 3, sy - 6, 3, c1, MAT_MATTE);
      vol.box(sx - 4, 0, 1, sx - 2, sy - 6, 3, c1, MAT_MATTE);
      vol.box(1, 0, sz - 4, 3, sy - 6, sz - 2, c1, MAT_MATTE);
      vol.box(sx - 4, 0, sz - 4, sx - 2, sy - 6, sz - 2, c1, MAT_MATTE);
      vol.box(0, sy - 6, 0, sx - 1, sy - 1, sz - 1, c1, MAT_MATTE);
      vol.box(2, sy - 4, 2, sx - 3, sy - 1, sz - 3, c2, cEm ? MAT_EMISSIVE : MAT_MATTE);
    } else if (st === 'anvil_forge' || st === 'double_wok_hearth' || st === 'fireplace') {
      // Masonry hearth + glowing ember firebox + anvil / iron woks
      vol.box(1, 0, 1, Math.floor(sx * 0.58), sy - 5, sz - 2, c1, MAT_MATTE);
      vol.box(3, 3, 3, Math.floor(sx * 0.52), Math.min(sy - 6, 10), sz - 4, c3, MAT_EMISSIVE);
      if (st === 'anvil_forge') {
        const ax = Math.floor(sx * 0.72);
        const az = Math.floor(sz * 0.5);
        vol.box(ax - 3, 0, az - 3, ax + 3, 6, az + 3, PREMISES_PALETTE.oakDark, MAT_MATTE);
        vol.box(ax - 5, 6, az - 2, ax + 6, 10, az + 2, c2, MAT_METAL);
      } else if (st === 'double_wok_hearth') {
        vol.box(3, sy - 5, 4, 11, sy - 2, sz - 5, c2, MAT_METAL);
        vol.box(sx - 12, sy - 5, 4, sx - 4, sy - 2, sz - 5, c2, MAT_METAL);
      } else {
        vol.box(4, sy - 5, 2, sx - 5, sy - 1, sz - 4, c1, MAT_MATTE);
      }
    } else if (st === 'alchemy_bench' || st === 'ale_barrel_rack' || st === 'prep_table' || st === 'drying_rack') {
      vol.box(1, 0, 1, 2, sy - 8, 2, c1, MAT_MATTE);
      vol.box(sx - 3, 0, 1, sx - 2, sy - 8, 2, c1, MAT_MATTE);
      vol.box(1, 0, sz - 3, 2, sy - 8, sz - 2, c1, MAT_MATTE);
      vol.box(sx - 3, 0, sz - 3, sx - 2, sy - 8, sz - 2, c1, MAT_MATTE);
      vol.box(0, sy - 8, 0, sx - 1, sy - 6, sz - 1, c1, MAT_MATTE);
      vol.box(4, sy - 6, 4, Math.min(sx - 5, 11), sy - 1, Math.min(sz - 4, 11), c2, MAT_METAL);
      if (cEm) {
        vol.box(Math.max(4, sx - 10), sy - 6, 5, Math.max(6, sx - 7), sy - 3, 8, cEm, MAT_EMISSIVE);
      }
    } else if (st === 'canopy_bed' || st === 'single_bed') {
      vol.box(0, 0, 0, 2, st === 'canopy_bed' ? sy - 2 : 11, 2, c1, MAT_MATTE);
      vol.box(sx - 3, 0, 0, sx - 1, st === 'canopy_bed' ? sy - 2 : 11, 2, c1, MAT_MATTE);
      vol.box(0, 0, sz - 3, 2, st === 'canopy_bed' ? sy - 2 : 9, sz - 1, c1, MAT_MATTE);
      vol.box(sx - 3, 0, sz - 3, sx - 1, st === 'canopy_bed' ? sy - 2 : 9, sz - 1, c1, MAT_MATTE);
      vol.box(1, 4, 1, sx - 2, 7, sz - 2, c1, MAT_MATTE);
      vol.box(2, 7, 2, sx - 3, 10, sz - 3, c2, MAT_MATTE);
      vol.box(3, 10, 2, sx - 4, 12, Math.min(sz - 3, 9), c3, MAT_MATTE);
      if (st === 'canopy_bed') {
        vol.box(0, sy - 3, 0, sx - 1, sy - 1, sz - 1, c2, MAT_MATTE);
      }
    } else if (st === 'storage_chest') {
      vol.box(1, 0, 1, sx - 2, sy - 2, sz - 2, c1, MAT_MATTE);
      vol.box(1, 0, 1, 2, sy - 1, sz - 2, c2, MAT_METAL);
      vol.box(sx - 3, 0, 1, sx - 2, sy - 1, sz - 2, c2, MAT_METAL);
      vol.box(Math.floor(sx * 0.5) - 1, Math.floor(sy * 0.5), sz - 2, Math.floor(sx * 0.5) + 1, Math.floor(sy * 0.5) + 2, sz - 1, c3, MAT_METAL);
    } else if (st === 'dining_table' || st === 'bench' || st === 'chair' || st === 'barrel_table') {
      if (st === 'barrel_table') {
        vol.box(3, 0, 3, sx - 4, sy - 3, sz - 4, c1, MAT_MATTE);
        vol.box(2, 4, 2, sx - 3, 5, sz - 3, c2, MAT_METAL);
        vol.box(1, sy - 3, 1, sx - 2, sy - 1, sz - 2, c3, MAT_MATTE);
      } else {
        const seatY = st === 'chair' ? Math.floor(sy * 0.46) : sy - 2;
        vol.box(1, 0, 1, 2, seatY, 2, c1, MAT_MATTE);
        vol.box(sx - 3, 0, 1, sx - 2, seatY, 2, c1, MAT_MATTE);
        vol.box(1, 0, sz - 3, 2, seatY, sz - 2, c1, MAT_MATTE);
        vol.box(sx - 3, 0, sz - 3, sx - 2, seatY, sz - 2, c1, MAT_MATTE);
        vol.box(0, seatY - 1, 0, sx - 1, seatY + 1, sz - 1, c1, MAT_MATTE);
        if (st === 'chair') {
          vol.box(1, seatY + 1, 1, sx - 2, sy - 1, 2, c1, MAT_MATTE);
          vol.box(2, seatY + 1, 2, sx - 3, seatY + 2, sz - 2, c2, MAT_MATTE);
        }
      }
    } else if (st === 'lantern_post' || st === 'chandelier_stand') {
      const mx = Math.floor(sx * 0.5);
      const mz = Math.floor(sz * 0.5);
      vol.box(mx - 2, 0, mz - 2, mx + 2, 2, mz + 2, c1, MAT_METAL);
      vol.box(mx - 1, 2, mz - 1, mx, sy - 6, mz, c1, MAT_METAL);
      vol.box(mx - 2, sy - 6, mz - 2, mx + 2, sy - 2, mz + 2, cEm || c3, MAT_EMISSIVE);
      vol.box(mx - 3, sy - 2, mz - 3, mx + 3, sy - 1, mz + 3, c2, MAT_METAL);
    } else if (st === 'brocade_rug') {
      vol.box(0, 0, 0, sx - 1, 0, sz - 1, c2, MAT_MATTE);
      vol.box(2, 0, 2, sx - 3, 1, sz - 3, c1, MAT_MATTE);
      vol.box(5, 1, 5, Math.max(6, sx - 6), 1, Math.max(6, sz - 6), c3, MAT_MATTE);
    } else if (st === 'potted_plant') {
      const mx = Math.floor(sx * 0.5);
      const mz = Math.floor(sz * 0.5);
      vol.box(mx - 3, 0, mz - 3, mx + 3, 6, mz + 3, c1, MAT_MATTE);
      vol.box(mx - 1, 6, mz - 1, mx + 1, 12, mz + 1, PREMISES_PALETTE.oakDark, MAT_MATTE);
      vol.box(mx - 4, 10, mz - 4, mx + 4, sy - 2, mz + 4, c2, MAT_MATTE);
      vol.box(mx - 2, sy - 3, mz - 2, mx + 2, sy - 1, mz + 2, c3, MAT_MATTE);
    } else if (st === 'cat_nest' || st === 'hound_cushion' || st === 'slime_basin' || st === 'owl_perch') {
      vol.box(1, 0, 1, sx - 2, 2, sz - 2, c1, MAT_MATTE);
      vol.box(2, 2, 2, Math.max(3, sx - 3), Math.min(sy - 1, 5), Math.max(3, sz - 3), c2, MAT_MATTE);
      if (st === 'cat_nest' || st === 'owl_perch') {
        vol.box(2, 2, 2, 4, sy - 2, 4, c1, MAT_MATTE);
        vol.box(1, sy - 3, 1, Math.min(sx - 2, 7), sy - 1, Math.min(sz - 2, 7), c3, MAT_MATTE);
      } else if (st === 'slime_basin') {
        vol.box(3, 4, 3, sx - 4, Math.min(sy - 1, 9), sz - 4, PREMISES_PALETTE.slimeAqua, MAT_EMISSIVE);
      } else {
        vol.box(sx - 5, 0, sz - 5, sx - 2, 3, sz - 2, c3, MAT_METAL);
      }
    } else if (st === 'dress_mannequin') {
      const mx = Math.floor(sx * 0.5);
      const mz = Math.floor(sz * 0.5);
      vol.box(mx - 4, 0, mz - 4, mx + 4, 2, mz + 4, c2, MAT_MATTE);
      vol.box(mx - 1, 2, mz - 1, mx, sy - 4, mz, c3, MAT_METAL);
      vol.box(mx - 5, Math.floor(sy * 0.32), mz - 4, mx + 5, Math.floor(sy * 0.56), mz + 4, c1, MAT_MATTE);
      vol.box(mx - 4, Math.floor(sy * 0.56), mz - 3, mx + 4, sy - 5, mz + 3, c1, MAT_MATTE);
      vol.box(mx - 4, Math.floor(sy * 0.55), mz - 3, mx + 4, Math.floor(sy * 0.58), mz + 3, c3, MAT_METAL);
    } else if (st === 'stone_dye_vat') {
      vol.box(1, 0, 1, sx - 2, Math.floor(sy * 0.58), sz - 2, c1, MAT_MATTE);
      vol.box(3, Math.floor(sy * 0.45), 3, sx - 4, Math.floor(sy * 0.6), sz - 4, c2, MAT_MATTE);
      vol.box(2, Math.floor(sy * 0.58), 2, 3, sy - 2, 3, c3, MAT_MATTE);
      vol.box(sx - 4, Math.floor(sy * 0.58), 2, sx - 3, sy - 2, 3, c3, MAT_MATTE);
      vol.box(2, sy - 3, 2, sx - 3, sy - 2, 3, c3, MAT_MATTE);
      vol.box(5, Math.floor(sy * 0.65), 2, sx - 6, sy - 3, 3, PREMISES_PALETTE.velvetCrimson, MAT_MATTE);
    } else if (st === 'flower_barrel_stand') {
      vol.box(1, 0, 1, sx - 2, 4, sz - 2, c1, MAT_MATTE);
      for (const bx of [3, Math.floor(sx * 0.5) - 2, sx - 8]) {
        vol.box(bx, 4, 3, bx + 4, Math.floor(sy * 0.62), sz - 4, c1, MAT_MATTE);
        vol.box(bx - 1, Math.floor(sy * 0.62), 2, bx + 5, sy - 3, sz - 3, c2, MAT_MATTE);
        vol.box(bx, sy - 3, 3, bx + 4, sy - 1, sz - 4, bx % 2 === 0 ? c3 : PREMISES_PALETTE.brassGold, MAT_MATTE);
      }
    } else if (st === 'coat_hat_rack') {
      const mx = Math.floor(sx * 0.5);
      const mz = Math.floor(sz * 0.5);
      vol.box(1, 0, mz - 1, sx - 2, 1, mz + 1, c1, MAT_MATTE);
      vol.box(mx - 1, 0, 1, mx + 1, 1, sz - 2, c1, MAT_MATTE);
      vol.box(mx - 1, 1, mz - 1, mx, sy - 2, mz, c1, MAT_MATTE);
      vol.box(mx - 3, sy - 6, mz - 1, mx + 2, sy - 5, mz + 1, c3, MAT_METAL);
      vol.box(mx - 2, sy - 3, mz - 2, mx + 2, sy - 1, mz + 2, c2, MAT_MATTE);
    } else if (st === 'bard_corner_stage') {
      vol.box(0, 0, 0, sx - 1, 3, sz - 1, c1, MAT_MATTE);
      vol.box(2, 3, 2, sx - 3, 4, sz - 3, c2, MAT_MATTE);
      vol.box(4, 4, 4, 9, Math.min(sy - 2, 12), 9, c1, MAT_MATTE);
      vol.box(sx - 8, 4, sz - 8, sx - 6, sy - 1, sz - 6, c3, MAT_METAL);
    } else if (st === 'blast_smelting_furnace') {
      vol.box(1, 0, 1, sx - 2, Math.floor(sy * 0.62), sz - 2, c1, MAT_MATTE);
      vol.box(4, Math.floor(sy * 0.62), 4, sx - 5, sy - 1, sz - 5, c1, MAT_MATTE);
      vol.box(5, 3, sz - 3, sx - 6, 10, sz - 1, c3, MAT_EMISSIVE);
      vol.box(2, 2, 3, 4, 11, sz - 4, c2, MAT_METAL);
    } else {
      // Folding screen / wall chart stand / dragon trophy stand
      vol.box(1, 0, 1, 3, 2, sz - 2, c1, MAT_MATTE);
      vol.box(sx - 4, 0, 1, sx - 2, 2, sz - 2, c1, MAT_MATTE);
      vol.box(1, 2, Math.floor(sz * 0.5) - 1, sx - 2, sy - 1, Math.floor(sz * 0.5), c1, MAT_MATTE);
      vol.box(3, 5, Math.floor(sz * 0.5) - 1, sx - 4, sy - 3, Math.floor(sz * 0.5) + 1, c2, MAT_MATTE);
      vol.box(5, 8, Math.floor(sz * 0.5) + 1, Math.max(6, sx - 6), Math.max(9, sy - 6), Math.floor(sz * 0.5) + 1, c3, MAT_METAL);
    }

    proto = buildGreedyVoxelGeometry(vol, vs, {
      x: -arch.footprintM.widthM * 0.5,
      y: 0,
      z: -arch.footprintM.depthM * 0.5,
    });
    _furnishingGeometryProtoCache.set(arch.id, proto);
  }

  const group = buildGroupFromCachedGeometries(proto, `furnishing_${arch.id}`);
  group.userData.furnishingArchetypeId = arch.id;
  group.userData.category = arch.category;
  if (instanceOptions.rotationDeg !== undefined) {
    const rot = normalizeFurnishingRotationDeg(instanceOptions.rotationDeg);
    group.rotation.y = -(rot * Math.PI) / 180;
  }
  return group;
}

const _tablewareServingProtoCache = new Map();
let _bardHeldLuteProto = null;

/**
 * Builds a pure stepped micro-voxel 3D plated hot dish / drinkware vessel from the 24-vessel culinary pool
 * to mount directly onto tavern dining tables when waiters serve seated walk-in patrons (0 smooth primitives).
 */
export function buildTablewarePlatedServingVoxelMesh3D(vesselIndexOrSpec = 0) {
  const spec =
    typeof vesselIndexOrSpec === 'object' && vesselIndexOrSpec !== null
      ? vesselIndexOrSpec
      : TABLEWARE_24_SERVING_VESSELS_POOL[
          Math.abs(Number(vesselIndexOrSpec) || 0) % TABLEWARE_24_SERVING_VESSELS_POOL.length
        ];
  const key = spec.vesselId || 'vessel_blue_white_soup_bowl';
  let proto = _tablewareServingProtoCache.get(key);
  if (!proto) {
    const vol = new MicroVoxelVolume(10, 8, 10);
    // Stepped vessel rim/bowl + hot dish plating + glowing micro-voxel steam pip
    vol.box(2, 0, 2, 7, 1, 7, spec.vesselColor || PREMISES_PALETTE.plasterCream, MAT_MATTE);
    vol.box(1, 1, 2, 8, 2, 7, spec.vesselColor || PREMISES_PALETTE.plasterCream, MAT_MATTE);
    vol.box(2, 1, 1, 7, 2, 8, spec.vesselColor || PREMISES_PALETTE.plasterCream, MAT_MATTE);
    vol.box(2, 2, 2, 7, 4, 7, spec.foodColor || PREMISES_PALETTE.roastMeat, MAT_MATTE);
    vol.set(4, 6, 4, PREMISES_PALETTE.clothLinen, MAT_EMISSIVE);
    vol.set(5, 7, 5, PREMISES_PALETTE.clothLinen, MAT_EMISSIVE);
    proto = buildGreedyVoxelGeometry(vol, 0.035, { x: -5 * 0.035, y: 0, z: -5 * 0.035 });
    _tablewareServingProtoCache.set(key, proto);
  }
  const grp = buildGroupFromCachedGeometries(proto, `served_${key}`);
  grp.userData.vesselId = key;
  grp.userData.dishNameZh = spec.dishNameZh;
  return grp;
}

function buildBardHeldLuteVoxelMesh3D() {
  if (!_bardHeldLuteProto) {
    const vol = new MicroVoxelVolume(8, 12, 5);
    vol.box(1, 0, 1, 6, 5, 3, PREMISES_PALETTE.oakLight, MAT_MATTE);
    vol.box(2, 1, 3, 5, 4, 3, PREMISES_PALETTE.oakDark, MAT_MATTE);
    vol.box(3, 5, 1, 4, 11, 2, PREMISES_PALETTE.walnutDeep, MAT_MATTE);
    vol.box(2, 10, 1, 5, 11, 3, PREMISES_PALETTE.brassGold, MAT_METAL);
    _bardHeldLuteProto = buildGreedyVoxelGeometry(vol, 0.035, { x: -4 * 0.035, y: -3 * 0.035, z: 0 });
  }
  return buildGroupFromCachedGeometries(_bardHeldLuteProto, 'bard_oak_lute_3d');
}

/**
 * Builds the 3D Micro-Voxel Exterior Lease Signboard / Shop Pennant + Property Steward NPC Interactive Station
 * right outside the premises doorway (with deep -2.8m foundation skirt so it never floats on sloped terrain).
 */
export function buildExteriorLeaseSignAndSteward3D(premisesArchetypeOrId, leaseRecord = null) {
  const prem =
    typeof premisesArchetypeOrId === 'string'
      ? LEASABLE_PREMISES_CATALOG[premisesArchetypeOrId]
      : premisesArchetypeOrId;
  if (!prem) {
    throw new Error(`Unknown premises archetype: ${String(premisesArchetypeOrId)}`);
  }

  const isLeased = Boolean(leaseRecord && leaseRecord.active);
  const mats = getSharedPremisesMaterials();
  const root = new THREE.Group();
  root.name = `premises_exterior_hub_${prem.id}`;

  // 1) Signboard / Shop Pennant Post with -2.8m deep foundation plinth
  const signVol = new MicroVoxelVolume(14, 52, 10);
  const vs = 0.08;
  const groundVoxY = 35; // 35 * 0.08 = 2.80m deep foundation below y = 0!
  signVol.box(4, 0, 3, 8, groundVoxY, 7, PREMISES_PALETTE.stoneDark, MAT_MATTE);
  signVol.box(5, groundVoxY, 4, 7, 50, 6, PREMISES_PALETTE.oakDark, MAT_MATTE);
  signVol.box(6, 47, 4, 13, 49, 6, PREMISES_PALETTE.oakDark, MAT_MATTE);

  // Hanging plaque (pine "吉铺招租" when vacant, crimson/gold banner + warm lantern when leased)
  const plaqueCol = isLeased ? PREMISES_PALETTE.velvetCrimson : PREMISES_PALETTE.pineLight;
  const trimCol = isLeased ? PREMISES_PALETTE.brassGold : PREMISES_PALETTE.ironDark;
  signVol.box(8, 39, 4, 13, 46, 6, plaqueCol, MAT_MATTE);
  signVol.box(8, 46, 4, 13, 46, 6, trimCol, MAT_METAL);
  if (isLeased) {
    signVol.box(2, 43, 4, 4, 47, 6, PREMISES_PALETTE.lanternAmber, MAT_EMISSIVE);
  }

  const signGroup = buildVoxelMeshGroup(
    signVol,
    vs,
    { x: -6 * vs, y: -groundVoxY * vs, z: -5 * vs },
    mats
  );
  signGroup.name = 'exterior_lease_signboard_3d';
  signGroup.position.set(
    prem.signboardExteriorOffset.x,
    prem.signboardExteriorOffset.y,
    prem.signboardExteriorOffset.z
  );
  signGroup.userData.interactionType = 'premises_lease_signboard';
  signGroup.userData.premisesId = prem.id;
  signGroup.userData.signTitleZh = isLeased
    ? assertCleanTextInvariant(leaseRecord.customSignboardTitleZh || prem.nameZh)
    : `${prem.nameZh} [吉铺招租 ${prem.weeklyRentGp}GP/周]`;
  root.add(signGroup);

  // 2) Property Steward Ledger Podium & Articulated Micro-Voxel Steward NPC Figure
  const stewVol = new MicroVoxelVolume(14, 44, 14);
  const stewGroundY = 24; // -1.92m stone plinth skirt
  stewVol.box(1, 0, 1, 12, stewGroundY, 12, PREMISES_PALETTE.stoneMid, MAT_MATTE);
  // Steward oak contract podium in front
  stewVol.box(3, stewGroundY, 8, 10, stewGroundY + 9, 11, PREMISES_PALETTE.oakMid, MAT_MATTE);
  stewVol.box(4, stewGroundY + 9, 8, 9, stewGroundY + 10, 11, PREMISES_PALETTE.plasterCream, MAT_MATTE);
  // Steward NPC standing behind podium (boots, robe, torso, head, cap)
  stewVol.box(4, stewGroundY, 3, 5, stewGroundY + 5, 5, PREMISES_PALETTE.ironDark, MAT_MATTE);
  stewVol.box(7, stewGroundY, 3, 8, stewGroundY + 5, 5, PREMISES_PALETTE.ironDark, MAT_MATTE);
  stewVol.box(3, stewGroundY + 5, 3, 9, stewGroundY + 13, 6, PREMISES_PALETTE.velvetNavy, MAT_MATTE);
  stewVol.box(4, stewGroundY + 13, 3, 8, stewGroundY + 17, 6, PREMISES_PALETTE.plasterWarm, MAT_MATTE);
  stewVol.box(3, stewGroundY + 17, 2, 9, stewGroundY + 19, 7, PREMISES_PALETTE.oakDark, MAT_MATTE);

  const stewardGroup = buildVoxelMeshGroup(
    stewVol,
    vs,
    { x: -7 * vs, y: -stewGroundY * vs, z: -7 * vs },
    mats
  );
  stewardGroup.name = 'property_steward_station_3d';
  stewardGroup.position.set(prem.propertyStewardNpc.offsetX, 0, prem.propertyStewardNpc.offsetZ);
  stewardGroup.userData.interactionType = 'premises_property_steward';
  stewardGroup.userData.premisesId = prem.id;
  stewardGroup.userData.stewardId = prem.propertyStewardNpc.stewardId;
  stewardGroup.userData.stewardNameZh = prem.propertyStewardNpc.nameZh;
  root.add(stewardGroup);

  root.position.set(prem.worldPos.x, prem.worldPos.y, prem.worldPos.z);
  return root;
}

/**
 * Builds an articulated 3D micro-voxel humanoid rig for hired/invited shop staff & walk-in customers
 * (separate body, head, leftArm, rightArm micro-voxel parts so live work/shopping poses animate with 0 NaN).
 */
export function buildPremisesActorVoxelRig3D(actorSpec = {}) {
  const mats = getSharedPremisesMaterials();
  const vs = 0.055;
  const tunicCol = Number(actorSpec.tunicColor ?? 0x4a6378);
  const apronCol = Number(actorSpec.apronColor ?? PREMISES_PALETTE.clothLinen);

  const root = new THREE.Group();
  root.name = `premises_actor_${actorSpec.id || 'npc'}`;

  const bodyVol = new MicroVoxelVolume(10, 20, 8);
  bodyVol.box(2, 0, 2, 4, 7, 5, PREMISES_PALETTE.oakDark, MAT_MATTE);
  bodyVol.box(5, 0, 2, 7, 7, 5, PREMISES_PALETTE.oakDark, MAT_MATTE);
  bodyVol.box(1, 7, 1, 8, 18, 6, tunicCol, MAT_MATTE);
  if (actorSpec.hasApron) {
    bodyVol.box(2, 5, 6, 7, 15, 6, apronCol, MAT_MATTE);
  }
  const bodyMesh = buildVoxelMeshGroup(bodyVol, vs, { x: -5 * vs, y: 0, z: -4 * vs }, mats);
  bodyMesh.name = 'torso_and_legs';
  root.add(bodyMesh);

  const headVol = new MicroVoxelVolume(8, 8, 8);
  headVol.box(1, 0, 1, 6, 5, 6, PREMISES_PALETTE.plasterWarm, MAT_MATTE);
  headVol.box(1, 5, 1, 6, 7, 6, PREMISES_PALETTE.walnutDeep, MAT_MATTE);
  const headGroup = buildVoxelMeshGroup(headVol, vs, { x: -4 * vs, y: 0, z: -4 * vs }, mats);
  headGroup.position.set(0, 18 * vs, 0);
  headGroup.name = 'head_pivot';
  root.add(headGroup);

  const armVol = new MicroVoxelVolume(4, 11, 4);
  armVol.box(0, 2, 0, 3, 10, 3, tunicCol, MAT_MATTE);
  armVol.box(0, 0, 0, 3, 2, 3, PREMISES_PALETTE.plasterWarm, MAT_MATTE);

  const leftArm = buildVoxelMeshGroup(armVol, vs, { x: -2 * vs, y: -9 * vs, z: -2 * vs }, mats);
  leftArm.position.set(-5.5 * vs, 17 * vs, 0);
  leftArm.name = 'left_arm_pivot';
  root.add(leftArm);

  const rightArm = buildVoxelMeshGroup(armVol, vs, { x: -2 * vs, y: -9 * vs, z: -2 * vs }, mats);
  rightArm.position.set(5.5 * vs, 17 * vs, 0);
  rightArm.name = 'right_arm_pivot';
  root.add(rightArm);

  root.userData.rigParts = { bodyMesh, headGroup, leftArm, rightArm };
  return root;
}

/* ============================================================================
 * 7. `PremisesInteriorBuilder3D` — 0.5m Grid, 4-Way Rotation, 0.00 m^2 Overlap & 3D Stocking
 * ========================================================================== */

export class PremisesInteriorBuilder3D {
  constructor(premisesArchetypeOrId, options = {}) {
    const prem =
      typeof premisesArchetypeOrId === 'string'
        ? LEASABLE_PREMISES_CATALOG[premisesArchetypeOrId]
        : premisesArchetypeOrId;
    if (!prem) {
      throw new Error(`Invalid premises archetype for interior builder: ${String(premisesArchetypeOrId)}`);
    }
    this.premises = prem;
    this.gridCellSizeM = PREMISES_GRID_CELL_M;
    this.widthM = prem.interiorDimensionsM.widthM;
    this.depthM = prem.interiorDimensionsM.depthM;
    this.ceilingHeightM = prem.interiorDimensionsM.ceilingHeightM;

    // Keep-out vestibule box directly inside the front door (1.0m x 1.0m) so customers & owner never get walled out
    this.doorKeepoutBounds = Object.freeze({
      minX: clampNum(prem.doorLocalPos.x - 0.5, 0, this.widthM),
      maxX: clampNum(prem.doorLocalPos.x + 0.5, 0, this.widthM),
      minZ: clampNum(this.depthM - 1.0, 0, this.depthM),
      maxZ: this.depthM,
    });

    this.placements = new Map();
    this._nextSeq = 1;
    this.layoutRevision = 0;
    this._cellLockLedger = new Map();
    this.coopMutationHistory = [];
    this._placementUndoStack = [];
    this._registeredColliderIds = new Map();
    this._registeredSocketEntityIds = new Map();
    this._trackedIndoorActors = new Map();
    this._attachedStaffDirector = null;
    this._getOccupiedActorsFn =
      typeof options.getOccupiedActors === 'function' ? options.getOccupiedActors : null;

    this.buildingId = String(options.buildingId || `premises_building:${prem.id}`);
    this.portalId = String(options.portalId || `${this.buildingId}:portal:front`);
    this.portalClearanceRadiusM = Math.max(
      PREMISES_PORTAL_CLEARANCE_RADIUS_M,
      Number(options.portalClearanceRadiusM ?? PREMISES_PORTAL_CLEARANCE_RADIUS_M)
    );
    this.buildingPhysics = null;
    this.interactionSockets = null;
    this._ownsRegisteredBuilding = false;

    this.structuralState =
      options.structuralState === PREMISES_STRUCTURAL_STATES.WEATHERPROOF_TILED_SHOPFRONT
        ? PREMISES_STRUCTURAL_STATES.WEATHERPROOF_TILED_SHOPFRONT
        : options.structuralState === PREMISES_STRUCTURAL_STATES.RAMSHACKLE_SHANTY
          ? PREMISES_STRUCTURAL_STATES.RAMSHACKLE_SHANTY
          : prem.weeklyRentGp <= 85
            ? PREMISES_STRUCTURAL_STATES.RAMSHACKLE_SHANTY
            : PREMISES_STRUCTURAL_STATES.WEATHERPROOF_TILED_SHOPFRONT;

    this.worldOrigin = options.worldOrigin
      ? {
          x: Number(options.worldOrigin.x) || 0,
          y: Number(options.worldOrigin.y) || 0,
          z: Number(options.worldOrigin.z) || 0,
        }
      : { x: prem.worldPos.x, y: prem.worldPos.y, z: prem.worldPos.z - this.depthM };

    this.rainShelterVolume = null;

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = `premises_interior_3d_${prem.id}`;
    this.shellGroup = this._buildInteriorArchitecturalShell3D(this.structuralState);
    this.furnishingsGroup = new THREE.Group();
    this.furnishingsGroup.name = 'placed_furnishings_layer';
    this.actorsGroup = new THREE.Group();
    this.actorsGroup.name = 'interior_staff_and_customers_layer';

    this.rootGroup.add(this.shellGroup);
    this.rootGroup.add(this.furnishingsGroup);
    this.rootGroup.add(this.actorsGroup);

    this.plotYawRad = Number.isFinite(options.plotYawRad) ? Number(options.plotYawRad) : 0;
    if (options.worldOrigin) {
      this.rootGroup.position.set(
        Number(options.worldOrigin.x) || 0,
        Number(options.worldOrigin.y) || 0,
        Number(options.worldOrigin.z) || 0
      );
    }
    if (this.plotYawRad !== 0) {
      this.rootGroup.rotation.y = this.plotYawRad;
    }

    if (options.buildingPhysics || options.interactionSockets) {
      this.attachPhysicsAndSockets({
        buildingPhysics: options.buildingPhysics || null,
        interactionSockets: options.interactionSockets || null,
        initialDoorState: options.initialDoorState || 'open',
      });
    }
  }

  attachPhysicsAndSockets(config = {}) {
    if (config.buildingPhysics) {
      this.buildingPhysics = config.buildingPhysics;
      if (typeof this.buildingPhysics.getBuilding === 'function') {
        const existingBuilding = this.buildingPhysics.getBuilding(this.buildingId);
        if (!existingBuilding && typeof this.buildingPhysics.registerBuilding === 'function') {
          const wallThicknessM = 0.25;
          const initialDoorState =
            config.initialDoorState === 'locked' || config.initialDoorState === 'closed'
              ? config.initialDoorState
              : 'open';
          this.buildingPhysics.registerBuilding({
            buildingId: this.buildingId,
            position: {
              x: this.worldOrigin.x,
              y: this.worldOrigin.y,
              z: this.worldOrigin.z,
            },
            yawRad: 0,
            localMinX: -wallThicknessM,
            localMaxX: this.widthM + wallThicknessM,
            localMinZ: -wallThicknessM,
            localMaxZ: this.depthM + wallThicknessM,
            wallThicknessM,
            groundFloorLocalY: 0,
            stories: 1,
            storyHeightM: clampNum(this.ceilingHeightM, 2.65, 3.6),
            heightM: Math.max(4.2, this.ceilingHeightM + 0.8),
            isPublicBuilding: true,
            furniture: [],
            doorways: [
              {
                id: this.portalId,
                side: '+z',
                floorId: 0,
                isPublicEntrance: true,
                entranceKind: 'double',
                clearWidth: 1.7,
                clearHeight: 2.35,
                doorState: initialDoorState,
                offsetAlongWall: this.premises.doorLocalPos.x - this.widthM * 0.5,
              },
            ],
          });
          this._ownsRegisteredBuilding = true;
        }
      }
    }
    if (config.interactionSockets) {
      this.interactionSockets = config.interactionSockets;
      if (
        this.buildingPhysics &&
        typeof this.interactionSockets.setSpatialWorld === 'function' &&
        !this.interactionSockets._spatialWorld
      ) {
        this.interactionSockets.setSpatialWorld(this.buildingPhysics);
      }
    }
    // Sync any already-placed furnishings into physics & sockets
    for (const rec of this.placements.values()) {
      this._syncFurnishingPhysicsAndSockets(rec);
    }
    return this;
  }

  setPortalDoorState(newState = 'open') {
    if (this.buildingPhysics && typeof this.buildingPhysics.setPortalState === 'function') {
      return this.buildingPhysics.setPortalState(this.portalId, newState);
    }
    return { ok: true, portalId: this.portalId, doorState: newState, simulatedOnly: true };
  }

  getPortalDoorState() {
    if (this.buildingPhysics && typeof this.buildingPhysics.getPortal === 'function') {
      const portal = this.buildingPhysics.getPortal(this.portalId);
      if (portal) return portal.doorState;
    }
    return null;
  }

  setIndoorActorPositions(actors = []) {
    this._trackedIndoorActors.clear();
    const list = Array.isArray(actors) ? actors : [actors];
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      if (!a || typeof a !== 'object') continue;
      const id = String(a.actorId || a.id || `indoor_actor_${i + 1}`);
      this._trackedIndoorActors.set(id, { ...a, actorId: id });
    }
    return this._trackedIndoorActors.size;
  }

  clearIndoorActorPositions() {
    this._trackedIndoorActors.clear();
  }

  _normalizeActorToLocalCapsule(rawActor, fallbackId = 'actor') {
    if (!rawActor || typeof rawActor !== 'object') return null;
    const pos = rawActor.position || rawActor.baseCenter || rawActor.center || rawActor;
    if (!Number.isFinite(Number(pos.x)) || !Number.isFinite(Number(pos.z))) return null;
    const rawX = Number(pos.x);
    const rawY = Number.isFinite(Number(pos.y)) ? Number(pos.y) : this.worldOrigin.y;
    const rawZ = Number(pos.z);

    let localX = rawX;
    let localY = rawY;
    let localZ = rawZ;
    if (rawActor.space === 'world' || rawActor.isWorld === true) {
      localX = rawX - this.worldOrigin.x;
      localY = rawY - this.worldOrigin.y;
      localZ = rawZ - this.worldOrigin.z;
    } else if (rawActor.space !== 'local' && rawActor.isLocal !== true) {
      const inLocalBox =
        rawX >= -0.75 &&
        rawX <= this.widthM + 0.75 &&
        rawZ >= -0.75 &&
        rawZ <= this.depthM + 0.75 &&
        Math.abs(rawX - this.worldOrigin.x) > this.widthM;
      const inWorldBox =
        rawX >= this.worldOrigin.x - 0.75 &&
        rawX <= this.worldOrigin.x + this.widthM + 0.75 &&
        rawZ >= this.worldOrigin.z - 0.75 &&
        rawZ <= this.worldOrigin.z + this.depthM + 0.75;
      if (inWorldBox && !inLocalBox) {
        localX = rawX - this.worldOrigin.x;
        localY = rawY - this.worldOrigin.y;
        localZ = rawZ - this.worldOrigin.z;
      } else {
        localY = Math.abs(rawY - this.worldOrigin.y) <= this.ceilingHeightM ? rawY - this.worldOrigin.y : 0;
      }
    }
    return {
      actorId: String(rawActor.actorId || rawActor.id || fallbackId),
      localX,
      localY: Math.max(-0.2, localY),
      localZ,
      radius: Math.max(0.15, Number(rawActor.radius ?? PREMISES_ACTOR_CAPSULE_RADIUS_M)),
      height: Math.max(0.5, Number(rawActor.height ?? PREMISES_ACTOR_CAPSULE_HEIGHT_M)),
    };
  }

  getIndoorActorCapsules(placementContext = {}) {
    const out = [];
    const seenIds = new Set();
    const pushRaw = (raw, fallbackId) => {
      const norm = this._normalizeActorToLocalCapsule(raw, fallbackId);
      if (!norm) return;
      if (
        norm.localX < -norm.radius ||
        norm.localX > this.widthM + norm.radius ||
        norm.localZ < -norm.radius ||
        norm.localZ > this.depthM + norm.radius
      ) {
        return;
      }
      if (seenIds.has(norm.actorId)) return;
      seenIds.add(norm.actorId);
      out.push(norm);
    };

    for (const [id, act] of this._trackedIndoorActors.entries()) {
      pushRaw(act, id);
    }
    if (this._getOccupiedActorsFn) {
      const externalActors = this._getOccupiedActorsFn(this.premises.id, this) || [];
      if (Array.isArray(externalActors)) {
        externalActors.forEach((a, idx) => pushRaw(a, `callback_actor_${idx}`));
      }
    }
    const ctxActors =
      placementContext?.occupiedActors ||
      placementContext?.actorCapsules ||
      placementContext?.actorPositions ||
      null;
    if (Array.isArray(ctxActors)) {
      ctxActors.forEach((a, idx) => pushRaw(a, `ctx_actor_${idx}`));
    }
    if (this._attachedStaffDirector && placementContext?.includeShopActors === true) {
      for (const cust of this._attachedStaffDirector.activeWalkInCustomers || []) {
        pushRaw(
          {
            actorId: cust.customerInstanceId,
            x: cust.currentPos.x,
            y: 0,
            z: cust.currentPos.z,
            space: 'local',
          },
          cust.customerInstanceId
        );
      }
    }
    return out;
  }

  _collectLocalPortals(placementContext = {}) {
    const portals = [
      {
        id: this.portalId,
        localX: this.premises.doorLocalPos.x,
        localZ: this.depthM,
        clearanceRadiusM: this.portalClearanceRadiusM,
      },
    ];
    if (this.buildingPhysics && typeof this.buildingPhysics.getBuilding === 'function') {
      const bPayload = this.buildingPhysics.getBuilding(this.buildingId);
      if (bPayload && Array.isArray(bPayload.portals)) {
        for (const pt of bPayload.portals) {
          if (!pt || !pt.center) continue;
          const lx = Number(pt.center.x) - this.worldOrigin.x;
          const lz = Number(pt.center.z) - this.worldOrigin.z;
          if (
            lx >= -1.0 &&
            lx <= this.widthM + 1.0 &&
            lz >= -1.0 &&
            lz <= this.depthM + 1.0 &&
            !portals.some((existing) => Math.hypot(existing.localX - lx, existing.localZ - lz) < 0.25)
          ) {
            portals.push({
              id: pt.id,
              localX: lx,
              localZ: lz,
              clearanceRadiusM: Math.max(
                this.portalClearanceRadiusM,
                Number(pt.clearWidth ? pt.clearWidth * 0.5 : this.portalClearanceRadiusM)
              ),
            });
          }
        }
      }
    }
    if (Array.isArray(placementContext?.portals)) {
      for (const pt of placementContext.portals) {
        if (!pt) continue;
        const lx = Number(pt.localX ?? (Number(pt.x) - (pt.space === 'world' ? this.worldOrigin.x : 0)));
        const lz = Number(pt.localZ ?? (Number(pt.z) - (pt.space === 'world' ? this.worldOrigin.z : 0)));
        if (Number.isFinite(lx) && Number.isFinite(lz)) {
          portals.push({
            id: String(pt.id || 'custom_portal'),
            localX: lx,
            localZ: lz,
            clearanceRadiusM: Math.max(
              PREMISES_PORTAL_CLEARANCE_RADIUS_M,
              Number(pt.clearanceRadiusM ?? this.portalClearanceRadiusM)
            ),
          });
        }
      }
    }
    return portals;
  }

  _buildSocketSpecsForFurnishing(record, archetype) {
    const entityId = `${this.buildingId}:furn_entity:${record.placementId}`;
    const yawRad = (normalizeFurnishingRotationDeg(record.rotationDeg) * Math.PI) / 180;
    const cosY = Math.cos(yawRad);
    const sinY = Math.sin(yawRad);
    const worldCx = this.worldOrigin.x + record.centerX;
    const worldY = this.worldOrigin.y;
    const worldCz = this.worldOrigin.z + record.centerZ;

    const toWorldOffset = (lx, ly, lz, facingYawOffset = Math.PI) => ({
      x: Number((worldCx + lx * cosY + lz * sinY).toFixed(4)),
      y: Number((worldY + ly).toFixed(4)),
      z: Number((worldCz - lx * sinY + lz * cosY).toFixed(4)),
      yaw: Number((yawRad + facingYawOffset).toFixed(4)),
    });

    const halfD = record.depthM * 0.5;
    const halfW = record.widthM * 0.5;
    const shape = archetype.shapeStyle;
    const cat = archetype.category;
    const specs = [];

    if (shape === 'chair' || shape === 'bench') {
      const seatCount = shape === 'bench' ? 2 : 1;
      for (let i = 0; i < seatCount; i++) {
        const offsetX = seatCount === 2 ? (i === 0 ? -0.32 : 0.32) : 0;
        specs.push({
          id: `${entityId}:seat_${i + 1}`,
          entityId,
          floorId: 0,
          actionId: 'sit_chair_relaxed',
          contactLocal: toWorldOffset(offsetX, 0.45, 0, 0),
          approachLocal: toWorldOffset(offsetX, 0, halfD + 0.42, Math.PI),
          exitLocal: toWorldOffset(offsetX, 0, halfD + 0.52, 0),
        });
      }
    } else if (cat === 'table_seating') {
      specs.push({
        id: `${entityId}:dining_1`,
        entityId,
        floorId: 0,
        actionId: 'seated_table_dining_toast',
        contactLocal: toWorldOffset(0, 0.45, halfD + 0.35, Math.PI),
        approachLocal: toWorldOffset(0, 0, halfD + 0.62, Math.PI),
        exitLocal: toWorldOffset(0, 0, halfD + 0.72, 0),
      });
      if ( archetype.customerSeats >= 2 ) {
        specs.push({
          id: `${entityId}:dining_2`,
          entityId,
          floorId: 0,
          actionId: 'seated_table_dining_toast',
          contactLocal: toWorldOffset(0, 0.45, -(halfD + 0.35), 0),
          approachLocal: toWorldOffset(0, 0, -(halfD + 0.62), 0),
          exitLocal: toWorldOffset(0, 0, -(halfD + 0.72), Math.PI),
        });
      }
    } else if (shape === 'canopy_bed' || shape === 'single_bed') {
      specs.push({
        id: `${entityId}:bed_rest`,
        entityId,
        floorId: 0,
        actionId: 'sleep_in_bed',
        contactLocal: toWorldOffset(0, 0.52, 0, 0),
        approachLocal: toWorldOffset(halfW + 0.45, 0, 0, -Math.PI * 0.5),
        exitLocal: toWorldOffset(halfW + 0.55, 0, 0, Math.PI * 0.5),
      });
    } else if (cat === 'counter_bar') {
      specs.push({
        id: `${entityId}:counter_tend`,
        entityId,
        floorId: 0,
        actionId: 'tend_shop_abacus',
        contactLocal: toWorldOffset(0, 0, -(halfD + 0.38), 0),
        approachLocal: toWorldOffset(0, 0, -(halfD + 0.55), 0),
        exitLocal: toWorldOffset(0, 0, -(halfD + 0.65), Math.PI),
      });
    } else if (shape === 'anvil_forge') {
      specs.push({
        id: `${entityId}:anvil_work`,
        entityId,
        floorId: 0,
        actionId: 'work_hammer_anvil',
        contactLocal: toWorldOffset(0, 0, halfD + 0.40, Math.PI),
        approachLocal: toWorldOffset(0, 0, halfD + 0.58, Math.PI),
        exitLocal: toWorldOffset(0, 0, halfD + 0.68, 0),
      });
    } else if (shape === 'blast_smelting_furnace') {
      specs.push({
        id: `${entityId}:bellows_work`,
        entityId,
        floorId: 0,
        actionId: 'pumping_furnace_bellows',
        contactLocal: toWorldOffset(0, 0, halfD + 0.42, Math.PI),
        approachLocal: toWorldOffset(0, 0, halfD + 0.60, Math.PI),
        exitLocal: toWorldOffset(0, 0, halfD + 0.70, 0),
      });
    } else if (shape === 'alchemy_bench') {
      specs.push({
        id: `${entityId}:alchemy_work`,
        entityId,
        floorId: 0,
        actionId: 'grinding_alchemy_mortar_pestle',
        contactLocal: toWorldOffset(0, 0, halfD + 0.38, Math.PI),
        approachLocal: toWorldOffset(0, 0, halfD + 0.56, Math.PI),
        exitLocal: toWorldOffset(0, 0, halfD + 0.66, 0),
      });
    } else if (shape === 'double_wok_hearth' || shape === 'prep_table' || shape === 'stone_dye_vat') {
      specs.push({
        id: `${entityId}:cook_work`,
        entityId,
        floorId: 0,
        actionId: 'work_stir_iron_pot',
        contactLocal: toWorldOffset(0, 0, halfD + 0.38, Math.PI),
        approachLocal: toWorldOffset(0, 0, halfD + 0.56, Math.PI),
        exitLocal: toWorldOffset(0, 0, halfD + 0.66, 0),
      });
    } else if (shape === 'bard_corner_stage') {
      specs.push({
        id: `${entityId}:bard_stage`,
        entityId,
        floorId: 0,
        actionId: 'play_lute_strum',
        contactLocal: toWorldOffset(0, 0.18, 0, 0),
        approachLocal: toWorldOffset(0, 0, halfD + 0.45, Math.PI),
        exitLocal: toWorldOffset(0, 0, halfD + 0.55, 0),
      });
    }

    return { entityId, specs };
  }

  _syncFurnishingPhysicsAndSockets(record) {
    const arch = resolvePremisesFurnishingArchetype(record.archetypeId);
    if (!arch) return;
    const isWalkableDecor = arch.isWalkableFloorDecor();
    const colliderId = `${this.buildingId}:furn:${record.placementId}`;

    if (
      this.buildingPhysics &&
      typeof this.buildingPhysics.registerFurnitureCollider === 'function' &&
      this.buildingPhysics.getBuilding?.(this.buildingId)
    ) {
      const col = this.buildingPhysics.registerFurnitureCollider(this.buildingId, {
        id: colliderId,
        slotType: isWalkableDecor ? 'rug' : arch.functionalSlotType,
        minX: record.minX,
        maxX: record.maxX,
        minY: 0,
        maxY: record.heightM,
        minZ: record.minZ,
        maxZ: record.maxZ,
        localYawRad: 0,
        floorId: 0,
        isVisualOnly: isWalkableDecor,
      });
      record.colliderId = col.id;
      this._registeredColliderIds.set(record.placementId, col.id);
    }

    if (this.interactionSockets && typeof this.interactionSockets.registerInteractable === 'function') {
      const { entityId, specs } = this._buildSocketSpecsForFurnishing(record, arch);
      if (specs.length > 0) {
        if (this._registeredSocketEntityIds.has(record.placementId)) {
          this.interactionSockets.unregisterEntity?.(entityId);
        }
        const sockets = this.interactionSockets.registerInteractable({
          entityId,
          floorId: 0,
          sockets: specs.map((s) => createInteractionSocket(s)),
        });
        record.socketEntityId = entityId;
        record.socketIds = sockets.map((s) => s.id);
        this._registeredSocketEntityIds.set(record.placementId, entityId);
      }
    }
  }

  _unsyncFurnishingPhysicsAndSockets(placementId) {
    const colliderId = this._registeredColliderIds.get(placementId);
    if (colliderId && this.buildingPhysics && typeof this.buildingPhysics.removeFurnitureCollider === 'function') {
      this.buildingPhysics.removeFurnitureCollider(this.buildingId, colliderId);
    }
    this._registeredColliderIds.delete(placementId);

    const entityId = this._registeredSocketEntityIds.get(placementId);
    if (entityId && this.interactionSockets && typeof this.interactionSockets.unregisterEntity === 'function') {
      this.interactionSockets.unregisterEntity(entityId);
    }
    this._registeredSocketEntityIds.delete(placementId);
  }

  getRegisteredColliderIds() {
    return Array.from(this._registeredColliderIds.values());
  }

  getRegisteredSocketsForPlacement(placementId) {
    const entityId = this._registeredSocketEntityIds.get(placementId);
    if (!entityId || !this.interactionSockets || typeof this.interactionSockets.getEntitySockets !== 'function') {
      return [];
    }
    return this.interactionSockets.getEntitySockets(entityId);
  }

  _buildInteriorArchitecturalShell3D(structuralState = this.structuralState) {
    const vs = PREMISES_SHELL_VOXEL_SIZE_M; // 0.125m (8 voxels per meter)
    const vx = Math.round(this.widthM / vs) + 4;
    const vy = Math.round(this.ceilingHeightM / vs) + 8;
    const vz = Math.round(this.depthM / vs) + 4;
    const vol = new MicroVoxelVolume(vx, vy, vz);

    const floorTopY = 5; // 0.625m solid foundation slab under interior floor y = 0
    const style = this.premises.wallStyle;
    const floorColA =
      style === 'ashlar_basalt_forge' || style === 'mossy_cavern_masonry'
        ? PREMISES_PALETTE.stoneMid
        : PREMISES_PALETTE.oakMid;
    const floorColB =
      style === 'ashlar_basalt_forge'
        ? PREMISES_PALETTE.stoneDark
        : style === 'mossy_cavern_masonry'
          ? PREMISES_PALETTE.cobbleMoss
          : PREMISES_PALETTE.pineWarm;
    const wallCol =
      style === 'warm_cottage_brick'
        ? PREMISES_PALETTE.plasterCream
        : style === 'mossy_cavern_masonry'
          ? PREMISES_PALETTE.stoneDark
          : PREMISES_PALETTE.plasterWarm;
    const wainscotingCol = PREMISES_PALETTE.oakDark;

    // Patterned micro-voxel plank / stone floor slab [2..vx-3, 0..floorTopY, 2..vz-3]
    vol.box(0, 0, 0, vx - 1, floorTopY, vz - 1, (ix, iy, iz) => {
      if (iy < floorTopY) return PREMISES_PALETTE.stoneDark;
      return ((ix >> 2) + (iz >> 2)) % 2 === 0 ? floorColA : floorColB;
    }, MAT_MATTE);

    // Cutaway diorama back wall (z = 0..1) and left/right side walls with sculpted pilasters,
    // chair-rail molding, recessed mullioned windows, half-timber bracing, and warm wall sconces
    const wallTopY = vy - 2;
    const chairRailY = floorTopY + 8;
    const midBeamY = Math.min(wallTopY - 3, floorTopY + Math.floor((wallTopY - floorTopY) * 0.62));
    vol.box(0, floorTopY + 1, 0, vx - 1, wallTopY, 1, (ix, iy) => {
      if (iy <= chairRailY) return (ix % 4 === 0) ? PREMISES_PALETTE.oakMid : wainscotingCol;
      if (iy === wallTopY - 1 || iy === midBeamY) return wainscotingCol;
      if (ix % 8 === 0 || ix === vx - 1) return wainscotingCol;
      return ((ix + iy) & 3) === 0 ? PREMISES_PALETTE.plasterCream : wallCol;
    }, MAT_MATTE);
    vol.box(0, floorTopY + 1, 0, 1, wallTopY, vz - 1, (ix, iy, iz) => {
      if (iy <= chairRailY) return (iz % 4 === 0) ? PREMISES_PALETTE.oakMid : wainscotingCol;
      if (iy === wallTopY - 1 || iy === midBeamY) return wainscotingCol;
      if (iz % 8 === 0 || iz === vz - 1) return wainscotingCol;
      return ((iz + iy) & 3) === 0 ? PREMISES_PALETTE.plasterCream : wallCol;
    }, MAT_MATTE);
    vol.box(vx - 2, floorTopY + 1, 0, vx - 1, Math.floor(wallTopY * 0.58), vz - 1, (ix, iy, iz) =>
      (iy === Math.floor(wallTopY * 0.58) || iz % 6 === 0) ? PREMISES_PALETTE.oakMid : wainscotingCol
    , MAT_MATTE);

    // Projecting interior chair-rail ledge, wall pilasters & warm brass wall sconce lanterns along back & left walls
    vol.box(2, chairRailY, 2, vx - 3, chairRailY, 2, PREMISES_PALETTE.oakMid, MAT_MATTE);
    vol.box(2, chairRailY, 2, 2, chairRailY, vz - 3, PREMISES_PALETTE.oakMid, MAT_MATTE);
    const sconceY = Math.min(wallTopY - 4, chairRailY + 5);
    for (let px = 8; px < vx - 6; px += 12) {
      vol.box(px, floorTopY + 1, 2, px, wallTopY - 2, 2, wainscotingCol, MAT_MATTE);
      if (sconceY > chairRailY + 2) {
        vol.set(px, sconceY, 2, PREMISES_PALETTE.ironDark, MAT_METAL);
        vol.set(px, sconceY + 1, 2, PREMISES_PALETTE.lanternAmber, MAT_EMISSIVE);
      }
    }
    for (let pz = 8; pz < vz - 6; pz += 12) {
      vol.box(2, floorTopY + 1, pz, 2, wallTopY - 2, pz, wainscotingCol, MAT_MATTE);
      if (sconceY > chairRailY + 2) {
        vol.set(2, sconceY, pz, PREMISES_PALETTE.ironDark, MAT_METAL);
        vol.set(2, sconceY + 1, pz, PREMISES_PALETTE.lanternAmber, MAT_EMISSIVE);
      }
    }

    // Recessed glowing mullioned casement windows with carved stone sills & timber mullions on back & left walls
    const winBotY = chairRailY + 2;
    const winTopY = Math.min(wallTopY - 4, chairRailY + 8);
    if (winTopY - winBotY >= 4) {
      const winMidY = (winBotY + winTopY) >> 1;
      for (const wxCenter of [Math.floor(vx * 0.32), Math.floor(vx * 0.68)]) {
        if (wxCenter - 3 >= 3 && wxCenter + 3 <= vx - 4) {
          vol.box(wxCenter - 2, winBotY, 1, wxCenter + 2, winTopY, 1, PREMISES_PALETTE.lanternAmber, MAT_EMISSIVE);
          vol.box(wxCenter - 3, winBotY - 1, 1, wxCenter + 3, winBotY - 1, 2, PREMISES_PALETTE.stoneLight, MAT_MATTE);
          vol.box(wxCenter - 3, winTopY + 1, 1, wxCenter + 3, winTopY + 1, 2, wainscotingCol, MAT_MATTE);
          vol.box(wxCenter, winBotY, 1, wxCenter, winTopY, 1, wainscotingCol, MAT_MATTE);
          vol.box(wxCenter - 2, winMidY, 1, wxCenter + 2, winMidY, 1, wainscotingCol, MAT_MATTE);
        }
      }
      const wzCenter = Math.floor(vz * 0.5);
      if (wzCenter - 3 >= 4 && wzCenter + 3 <= vz - 4) {
        vol.box(1, winBotY, wzCenter - 2, 1, winTopY, wzCenter + 2, PREMISES_PALETTE.lanternAmber, MAT_EMISSIVE);
        vol.box(1, winBotY - 1, wzCenter - 3, 2, winBotY - 1, wzCenter + 3, PREMISES_PALETTE.stoneLight, MAT_MATTE);
        vol.box(1, winTopY + 1, wzCenter - 3, 2, winTopY + 1, wzCenter + 3, wainscotingCol, MAT_MATTE);
        vol.box(1, winBotY, wzCenter, 1, winTopY, wzCenter, wainscotingCol, MAT_MATTE);
        vol.box(1, winMidY, wzCenter - 2, 1, winMidY, wzCenter + 2, wainscotingCol, MAT_MATTE);
      }
    }

    // Front threshold sill with open doorway gap at doorLocalPos.x
    const doorCenterVoxX = 2 + Math.round(this.premises.doorLocalPos.x / vs);
    const doorHalfVoxW = Math.round(0.85 / vs);
    vol.box(0, floorTopY + 1, vz - 2, Math.max(1, doorCenterVoxX - doorHalfVoxW), floorTopY + 6, vz - 1, wainscotingCol, MAT_MATTE);
    vol.box(Math.min(vx - 2, doorCenterVoxX + doorHalfVoxW), floorTopY + 1, vz - 2, vx - 1, floorTopY + 6, vz - 1, wainscotingCol, MAT_MATTE);

    // Structural Roof Eaves & Facade Trim: ramshackle_shanty (broken thatch + roof holes + damp puddle)
    // vs weatherproof_tiled_shopfront (kiln blue-grey ceramic tiles + ashlar stone quoins + 0 leaks)
    const isRenovated = structuralState === PREMISES_STRUCTURAL_STATES.WEATHERPROOF_TILED_SHOPFRONT;
    if (isRenovated) {
      const kilnSlateCol = 0x465362;
      // Stepped kiln-fired blue-grey ceramic roof tile eaves crowning back & left walls + ashlar stone corner quoins
      vol.box(0, wallTopY, 0, vx - 1, wallTopY + 1, 4, kilnSlateCol, MAT_MATTE);
      vol.box(0, wallTopY - 1, 4, vx - 1, wallTopY, 7, kilnSlateCol, MAT_MATTE);
      vol.box(0, wallTopY, 0, 4, wallTopY + 1, vz - 1, kilnSlateCol, MAT_MATTE);
      for (let qy = floorTopY + 1; qy <= wallTopY; qy += 4) {
        vol.box(0, qy, 0, 3, Math.min(wallTopY, qy + 2), 3, PREMISES_PALETTE.stoneLight, MAT_MATTE);
      }
    } else {
      const weatheredThatchCol = 0x7b6845;
      // Ramshackle patchy thatch overhang with explicit broken roof gaps & interior rain-leak damp puddle
      for (let rx = 0; rx < vx; rx++) {
        if ((rx >= 10 && rx <= 15) || (rx >= 28 && rx <= 33)) continue; // Broken leaky roof holes!
        vol.box(rx, wallTopY, 0, rx, wallTopY, 5, weatheredThatchCol, MAT_MATTE);
      }
      vol.box(11, floorTopY, 8, 15, floorTopY, 12, PREMISES_PALETTE.glassCyan, MAT_MATTE);
    }

    const mats = getSharedPremisesMaterials();
    const shell = buildVoxelMeshGroup(
      vol,
      vs,
      { x: -2 * vs, y: -(floorTopY + 1) * vs, z: -2 * vs },
      mats
    );
    shell.name = 'interior_cutaway_shell_3d';
    shell.userData.structuralState = structuralState;
    shell.userData.hasRoofLeakInRain = !isRenovated;
    shell.userData.roofWeatherproofRatio = isRenovated ? 1.0 : 0.42;

    this.rainShelterVolume = Object.freeze({
      premisesId: this.premises.id,
      structuralState,
      active: isRenovated,
      blocksPrecipitation100Pct: isRenovated,
      weatherproofCoverageRatio: isRenovated ? 1.0 : 0.42,
      hasRoofLeakHoles: !isRenovated,
      minX: this.worldOrigin.x,
      maxX: Number((this.worldOrigin.x + this.widthM).toFixed(3)),
      minY: this.worldOrigin.y,
      maxY: Number((this.worldOrigin.y + this.ceilingHeightM).toFixed(3)),
      minZ: this.worldOrigin.z,
      maxZ: Number((this.worldOrigin.z + this.depthM).toFixed(3)),
    });
    if (this.rootGroup) {
      this.rootGroup.userData.structuralState = structuralState;
      this.rootGroup.userData.rainShelterVolume = this.rainShelterVolume;
    }
    return shell;
  }

  rebuildArchitecturalShell3D(nextStructuralState = PREMISES_STRUCTURAL_STATES.WEATHERPROOF_TILED_SHOPFRONT) {
    this.structuralState =
      nextStructuralState === PREMISES_STRUCTURAL_STATES.RAMSHACKLE_SHANTY
        ? PREMISES_STRUCTURAL_STATES.RAMSHACKLE_SHANTY
        : PREMISES_STRUCTURAL_STATES.WEATHERPROOF_TILED_SHOPFRONT;
    if (this.shellGroup) {
      this.rootGroup.remove(this.shellGroup);
      disposeVoxelGroupGeometries(this.shellGroup);
    }
    this.shellGroup = this._buildInteriorArchitecturalShell3D(this.structuralState);
    this.rootGroup.add(this.shellGroup);
    return {
      ok: true,
      structuralState: this.structuralState,
      rainShelterVolume: this.rainShelterVolume,
    };
  }

  _enumerateFootprintCells(minX, minZ, maxX, maxZ) {
    const cells = [];
    const cMinX = Math.round(minX / PREMISES_GRID_CELL_M);
    const cMaxX = Math.round(maxX / PREMISES_GRID_CELL_M);
    const cMinZ = Math.round(minZ / PREMISES_GRID_CELL_M);
    const cMaxZ = Math.round(maxZ / PREMISES_GRID_CELL_M);
    for (let ix = cMinX; ix < cMaxX; ix++) {
      for (let iz = cMinZ; iz < cMaxZ; iz++) {
        cells.push(`${ix},${iz}`);
      }
    }
    return cells;
  }

  computePlacementBounds(archetypeId, gridX, gridZ, rotationDeg = 0) {
    const arch = resolvePremisesFurnishingArchetype(archetypeId);
    if (!arch) {
      return { ok: false, reason: `UNKNOWN_FURNISHING_ARCHETYPE:${archetypeId}` };
    }
    const rot = normalizeFurnishingRotationDeg(rotationDeg);
    const fp = arch.getRotatedFootprintM(rot);
    const minX = snapToHalfMeterGrid(gridX);
    const minZ = snapToHalfMeterGrid(gridZ);
    const maxX = Number((minX + fp.widthM).toFixed(4));
    const maxZ = Number((minZ + fp.depthM).toFixed(4));
    const centerX = Number((minX + fp.widthM * 0.5).toFixed(4));
    const centerZ = Number((minZ + fp.depthM * 0.5).toFixed(4));
    return {
      ok: true,
      archetype: arch,
      rotationDeg: rot,
      widthM: fp.widthM,
      depthM: fp.depthM,
      heightM: fp.heightM,
      minX,
      minZ,
      maxX,
      maxZ,
      centerX,
      centerZ,
    };
  }

  validatePlacement(
    archetypeId,
    gridX,
    gridZ,
    rotationDeg = 0,
    ignorePlacementId = null,
    placementContext = {}
  ) {
    const b = this.computePlacementBounds(archetypeId, gridX, gridZ, rotationDeg);
    if (!b.ok) return b;

    // 1) Interior room bounds & ceiling height check (RoomVolume)
    if (b.minX < -1e-6 || b.minZ < -1e-6 || b.maxX > this.widthM + 1e-6 || b.maxZ > this.depthM + 1e-6) {
      return {
        ok: false,
        code: 'OUT_OF_INTERIOR_ROOM_BOUNDS',
        reason: 'OUT_OF_INTERIOR_ROOM_BOUNDS',
        roomDimensionsM: { widthM: this.widthM, depthM: this.depthM },
        attemptedBounds: { minX: b.minX, minZ: b.minZ, maxX: b.maxX, maxZ: b.maxZ },
      };
    }
    if (b.heightM > this.ceilingHeightM + 1e-6) {
      return {
        ok: false,
        code: 'EXCEEDS_ROOM_CEILING_HEIGHT',
        reason: 'EXCEEDS_ROOM_CEILING_HEIGHT',
        ceilingHeightM: this.ceilingHeightM,
        attemptedHeightM: b.heightM,
      };
    }

    const isWalkableDecor = b.archetype.isWalkableFloorDecor();

    // 2) Portal doorway vestibule & >= 0.95m radial portal clearance buffer
    const dk = this.doorKeepoutBounds;
    const doorOx = Math.max(0, Math.min(b.maxX, dk.maxX) - Math.max(b.minX, dk.minX));
    const doorOz = Math.max(0, Math.min(b.maxZ, dk.maxZ) - Math.max(b.minZ, dk.minZ));
    if (!isWalkableDecor && doorOx * doorOz > 1e-5) {
      return {
        ok: false,
        code: 'PORTAL_CLEARANCE_VIOLATION',
        reason: 'BLOCKS_ENTRANCE_DOORWAY_VESTIBULE',
        portalId: this.portalId,
        overlapAreaM2: Number((doorOx * doorOz).toFixed(4)),
      };
    }

    if (!isWalkableDecor) {
      const localPortals = this._collectLocalPortals(placementContext);
      for (const pt of localPortals) {
        const nearestX = clampNum(pt.localX, b.minX, b.maxX);
        const nearestZ = clampNum(pt.localZ, b.minZ, b.maxZ);
        const distToPortalM = Math.hypot(pt.localX - nearestX, pt.localZ - nearestZ);
        const requiredClearanceM = Math.max(
          PREMISES_PORTAL_CLEARANCE_RADIUS_M,
          Number(pt.clearanceRadiusM ?? this.portalClearanceRadiusM)
        );
        if (distToPortalM < requiredClearanceM - 1e-5) {
          return {
            ok: false,
            code: 'PORTAL_CLEARANCE_VIOLATION',
            reason: 'BLOCKS_ENTRANCE_DOORWAY_VESTIBULE',
            portalId: pt.id,
            minPortalClearanceM: requiredClearanceM,
            distanceToPortalM: Number(distToPortalM.toFixed(4)),
            overlapAreaM2: Number((doorOx * doorOz).toFixed(4)),
          };
        }
      }
    }

    // 3) Strict 0.00 m^2 2D footprint & dynamic BuildingPhysics OBB collision check
    for (const [pid, existing] of this.placements.entries()) {
      if (ignorePlacementId && pid === ignorePlacementId) continue;
      const ox = Math.max(0, Math.min(b.maxX, existing.maxX) - Math.max(b.minX, existing.minX));
      const oz = Math.max(0, Math.min(b.maxZ, existing.maxZ) - Math.max(b.minZ, existing.minZ));
      const area = ox * oz;
      if (area > 1e-5) {
        return {
          ok: false,
          code: 'FURNISHING_FOOTPRINT_COLLISION',
          reason: 'FURNISHING_FOOTPRINT_COLLISION',
          collidingPlacementId: pid,
          collidingArchetypeId: existing.archetypeId,
          overlapAreaM2: Number(area.toFixed(4)),
        };
      }
    }

    if (!isWalkableDecor && this.buildingPhysics && typeof this.buildingPhysics.queryCollidersInAabb === 'function') {
      const ignoredColliderId = ignorePlacementId ? this._registeredColliderIds.get(ignorePlacementId) : null;
      const worldQueryAabb = {
        min: {
          x: this.worldOrigin.x + b.minX + 0.01,
          y: this.worldOrigin.y + 0.02,
          z: this.worldOrigin.z + b.minZ + 0.01,
        },
        max: {
          x: this.worldOrigin.x + b.maxX - 0.01,
          y: this.worldOrigin.y + b.heightM - 0.01,
          z: this.worldOrigin.z + b.maxZ - 0.01,
        },
      };
      const hitColliders = this.buildingPhysics.queryCollidersInAabb(
        worldQueryAabb,
        BuildingCollisionLayer.FURNITURE
      );
      for (const col of hitColliders) {
        if (!col || col.ownerId !== this.buildingId) continue;
        if (ignoredColliderId && col.id === ignoredColliderId) continue;
        const colAabb = col.worldAabb;
        if (!colAabb) continue;
        const ox = Math.max(0, Math.min(worldQueryAabb.max.x, colAabb.max.x) - Math.max(worldQueryAabb.min.x, colAabb.min.x));
        const oz = Math.max(0, Math.min(worldQueryAabb.max.z, colAabb.max.z) - Math.max(worldQueryAabb.min.z, colAabb.min.z));
        if (ox * oz > 1e-4) {
          return {
            ok: false,
            code: 'FURNISHING_FOOTPRINT_COLLISION',
            reason: 'FURNISHING_FOOTPRINT_COLLISION',
            collidingColliderId: col.id,
            overlapAreaM2: Number((ox * oz).toFixed(4)),
          };
        }
      }
    }

    // 4) Live indoor actor capsule occupancy check (prevent spawning cabinets/tables on top of players or NPCs)
    if (!isWalkableDecor && placementContext?.ignoreActorOccupancy !== true) {
      const capsules = this.getIndoorActorCapsules(placementContext);
      for (const cap of capsules) {
        const verticalOverlap = cap.localY < b.heightM - 1e-4 && cap.localY + cap.height > 1e-4;
        if (!verticalOverlap) continue;
        const nearestX = clampNum(cap.localX, b.minX, b.maxX);
        const nearestZ = clampNum(cap.localZ, b.minZ, b.maxZ);
        const distXZ = Math.hypot(cap.localX - nearestX, cap.localZ - nearestZ);
        if (distXZ < cap.radius - 1e-4) {
          return {
            ok: false,
            code: 'ACTOR_CAPSULE_OCCUPIED',
            reason: 'OVERLAPS_OCCUPIED_ACTOR_CAPSULE',
            blockingActorId: cap.actorId,
            capsuleRadiusM: cap.radius,
            distanceToFootprintM: Number(distXZ.toFixed(4)),
          };
        }
      }
    }

    return b;
  }

  placeFurnishing(archetypeId, gridX, gridZ, rotationDeg = 0, options = {}) {
    const check = this.validatePlacement(
      archetypeId,
      gridX,
      gridZ,
      rotationDeg,
      options.customPlacementId || null,
      options
    );
    if (!check.ok) {
      return check;
    }

    const placementId = String(options.customPlacementId || `furn_${this._nextSeq++}_${archetypeId}`);
    const meshGroup = buildFurnishingVoxelMesh3D(check.archetype, { rotationDeg: check.rotationDeg });
    meshGroup.position.set(check.centerX, 0, check.centerZ);
    meshGroup.name = `placed_${placementId}`;

    const displayContainer = new THREE.Group();
    displayContainer.name = 'merchandise_display_slots_3d';
    meshGroup.add(displayContainer);

    this.furnishingsGroup.add(meshGroup);

    const record = {
      placementId,
      archetypeId: check.archetype.id,
      nameZh: check.archetype.nameZh,
      category: check.archetype.category,
      gridX: check.minX,
      gridZ: check.minZ,
      rotationDeg: check.rotationDeg,
      widthM: check.widthM,
      depthM: check.depthM,
      heightM: check.heightM,
      minX: check.minX,
      minZ: check.minZ,
      maxX: check.maxX,
      maxZ: check.maxZ,
      centerX: check.centerX,
      centerZ: check.centerZ,
      costGp: check.archetype.costGp,
      workstationRole: check.archetype.workstationRole,
      isStrongboxReceptacle: check.archetype.isStrongboxReceptacle,
      stockedMerchandise: [],
      colliderId: null,
      socketEntityId: null,
      socketIds: [],
      meshGroup,
      displayContainer,
    };
    const servedDishes3DGroup = new THREE.Group();
    servedDishes3DGroup.name = 'tabletop_served_24_vessels_3d';
    meshGroup.add(servedDishes3DGroup);
    record.servedDishes3DGroup = servedDishes3DGroup;
    record.placedByPeerId = String(options.peerId || 'local_host');
    record.slotVersion = Number(options.slotVersion ?? (this.layoutRevision + 1));
    record.dyeChannels =
      options.dyeChannels && typeof options.dyeChannels === 'object'
        ? { ...options.dyeChannels }
        : null;
    record.materialSchemeId =
      typeof options.materialSchemeId === 'string' && options.materialSchemeId.trim()
        ? options.materialSchemeId.trim()
        : null;

    this.placements.set(placementId, record);
    this.layoutRevision += 1;
    const occupiedCells = this._enumerateFootprintCells(record.minX, record.minZ, record.maxX, record.maxZ);
    record.occupiedCells = occupiedCells;
    for (const ck of occupiedCells) {
      this._cellLockLedger.set(ck, {
        placementId,
        archetypeId: record.archetypeId,
        lockedByPeerId: record.placedByPeerId,
        slotVersion: record.slotVersion,
        layoutRevision: this.layoutRevision,
      });
    }

    this._syncFurnishingPhysicsAndSockets(record);
    if (options.skipUndoHistory !== true) {
      this._placementUndoStack.push(placementId);
    }

    return {
      ok: true,
      placementId,
      archetypeId: record.archetypeId,
      nameZh: record.nameZh,
      gridX: record.gridX,
      gridZ: record.gridZ,
      rotationDeg: record.rotationDeg,
      colliderId: record.colliderId,
      socketEntityId: record.socketEntityId,
      socketIds: [...record.socketIds],
      bounds: { minX: record.minX, minZ: record.minZ, maxX: record.maxX, maxZ: record.maxZ },
    };
  }

  demolishFurnishing(placementId) {
    const rec = this.placements.get(placementId);
    if (!rec) {
      return { ok: false, code: 'PLACEMENT_NOT_FOUND', reason: 'PLACEMENT_NOT_FOUND', placementId };
    }
    const arch = resolvePremisesFurnishingArchetype(rec.archetypeId);
    const refundGp = Math.round((arch?.costGp || rec.costGp || 0) * (arch?.resaleRefundRatio ?? 0.75));
    const returnedMerchandise = rec.stockedMerchandise.map((m) => ({
      itemId: m.itemId,
      nameZh: m.nameZh,
      merchCategory: m.merchCategory,
      quantity: m.quantity,
      unitPriceGp: m.unitPriceGp,
    }));

    this._unsyncFurnishingPhysicsAndSockets(placementId);

    if (rec.meshGroup) {
      if (rec.meshGroup.parent) {
        rec.meshGroup.parent.remove(rec.meshGroup);
      }
      disposeVoxelGroupGeometries(rec.meshGroup);
    }
    if (Array.isArray(rec.occupiedCells)) {
      for (const ck of rec.occupiedCells) {
        const lock = this._cellLockLedger.get(ck);
        if (lock && lock.placementId === placementId) {
          this._cellLockLedger.delete(ck);
        }
      }
    }
    this.placements.delete(placementId);
    const undoIdx = this._placementUndoStack.lastIndexOf(placementId);
    if (undoIdx !== -1) {
      this._placementUndoStack.splice(undoIdx, 1);
    }
    this.layoutRevision += 1;

    return {
      ok: true,
      demolishedPlacementId: placementId,
      returnedArchetypeId: rec.archetypeId,
      costGp: arch?.costGp || rec.costGp || 0,
      refundGp,
      returnedMerchandise,
    };
  }

  removeFurnishing(placementId) {
    return this.demolishFurnishing(placementId);
  }

  undoLastPlacement() {
    while (this._placementUndoStack.length > 0) {
      const lastId = this._placementUndoStack.pop();
      if (this.placements.has(lastId)) {
        const res = this.demolishFurnishing(lastId);
        return {
          ...res,
          undonePlacementId: lastId,
        };
      }
    }
    return { ok: false, code: 'NOTHING_TO_UNDO', reason: 'NOTHING_TO_UNDO' };
  }

  stockMerchandiseOnRack(placementId, itemSpec = {}) {
    const rec = this.placements.get(placementId);
    if (!rec) {
      return { ok: false, reason: 'RACK_PLACEMENT_NOT_FOUND', placementId };
    }
    const arch = resolvePremisesFurnishingArchetype(rec.archetypeId);
    if (!arch || arch.displaySlots.length === 0) {
      return { ok: false, reason: 'FURNISHING_HAS_NO_DISPLAY_SLOTS', archetypeId: rec.archetypeId };
    }

    const merchCat = String(itemSpec.merchCategory || itemSpec.category || 'adventurer_supply');
    const merchArch = MERCHANDISE_DISPLAY_CATALOG[merchCat] || MERCHANDISE_DISPLAY_CATALOG.adventurer_supply;
    const qty = clampNum(Math.round(Number(itemSpec.quantity ?? 1)), 1, 99);
    const fairBase = clampNum(Number(itemSpec.baseValueGp ?? merchArch.baseValueGp), 1, 180);
    const maxFairPrice = Math.round(fairBase * merchArch.maxFairPriceMultiplier);
    const unitPriceGp = clampNum(Math.round(Number(itemSpec.unitPriceGp ?? Math.round(fairBase * 1.35))), 1, maxFairPrice);

    const itemId = String(itemSpec.itemId || `${merchCat}_stock_${rec.stockedMerchandise.length + 1}`);
    let existingSlot = rec.stockedMerchandise.find((s) => s.itemId === itemId);
    if (existingSlot) {
      existingSlot.quantity = clampNum(existingSlot.quantity + qty, 1, 99);
      existingSlot.unitPriceGp = unitPriceGp;
      return {
        ok: true,
        placementId,
        slotIndex: existingSlot.slotIndex,
        itemId: existingSlot.itemId,
        quantity: existingSlot.quantity,
        unitPriceGp: existingSlot.unitPriceGp,
      };
    }

    if (rec.stockedMerchandise.length >= arch.displaySlots.length) {
      return {
        ok: false,
        reason: 'DISPLAY_RACK_SLOTS_FULL',
        maxSlots: arch.displaySlots.length,
      };
    }

    const slotDef = arch.displaySlots[rec.stockedMerchandise.length];
    const itemMesh = buildMerchandiseItemVoxelMesh3D({
      itemId,
      nameZh: itemSpec.nameZh || merchArch.nameZh,
      merchCategory: merchCat,
      unitPriceGp,
      quantity: qty,
    });
    itemMesh.position.set(slotDef.x, slotDef.y, slotDef.z);
    rec.displayContainer.add(itemMesh);

    const slotEntry = {
      slotIndex: slotDef.slotIndex,
      itemId,
      nameZh: assertCleanTextInvariant(itemSpec.nameZh || merchArch.nameZh),
      merchCategory: merchCat,
      baseValueGp: fairBase,
      unitPriceGp,
      quantity: qty,
      mesh: itemMesh,
    };
    rec.stockedMerchandise.push(slotEntry);

    return {
      ok: true,
      placementId,
      slotIndex: slotDef.slotIndex,
      itemId,
      nameZh: slotEntry.nameZh,
      merchCategory: merchCat,
      quantity: qty,
      unitPriceGp,
      active3DDisplayMeshesOnRack: rec.displayContainer.children.length,
    };
  }

  _rebuildRackDisplayMeshes(rec) {
    while (rec.displayContainer.children.length > 0) {
      rec.displayContainer.remove(rec.displayContainer.children[0]);
    }
    const arch = resolvePremisesFurnishingArchetype(rec.archetypeId);
    if (!arch) return;
    rec.stockedMerchandise = rec.stockedMerchandise.filter((m) => m.quantity > 0);
    for (let idx = 0; idx < rec.stockedMerchandise.length && idx < arch.displaySlots.length; idx++) {
      const entry = rec.stockedMerchandise[idx];
      const slotDef = arch.displaySlots[idx];
      entry.slotIndex = slotDef.slotIndex;
      const mesh = buildMerchandiseItemVoxelMesh3D(entry);
      mesh.position.set(slotDef.x, slotDef.y, slotDef.z);
      entry.mesh = mesh;
      rec.displayContainer.add(mesh);
    }
  }

  computeTotalPairwiseOverlapM2() {
    const arr = Array.from(this.placements.values());
    let totalOverlapM2 = 0;
    for (let i = 0; i < arr.length; i++) {
      const a = arr[i];
      for (let j = i + 1; j < arr.length; j++) {
        const b = arr[j];
        const ox = Math.max(0, Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX));
        const oz = Math.max(0, Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ));
        totalOverlapM2 += ox * oz;
      }
    }
    return Number(totalOverlapM2.toFixed(6));
  }

  getInteriorRatings() {
    let totalAppeal = 0;
    let totalComfort = 0;
    let totalSeats = 0;
    let totalStorageSlots = 0;
    let hasStrongbox = false;
    let stockedSkuCount = 0;
    let totalStockUnits = 0;

    for (const rec of this.placements.values()) {
      const arch = resolvePremisesFurnishingArchetype(rec.archetypeId);
      if (!arch) continue;
      totalAppeal += arch.appealBonus;
      totalComfort += arch.comfortBonus;
      totalSeats += arch.customerSeats;
      totalStorageSlots += arch.storageCapacitySlots;
      if (arch.isStrongboxReceptacle) hasStrongbox = true;
      for (const m of rec.stockedMerchandise) {
        if (m.quantity > 0) {
          stockedSkuCount++;
          totalStockUnits += m.quantity;
        }
      }
    }

    const isWeatherproof = this.structuralState === PREMISES_STRUCTURAL_STATES.WEATHERPROOF_TILED_SHOPFRONT;
    if (isWeatherproof) {
      totalAppeal += 8;
      totalComfort += 6;
    }

    return {
      structuralState: this.structuralState,
      rainShelterVolumeActive: isWeatherproof,
      roofWeatherproofRatio: isWeatherproof ? 1.0 : 0.42,
      layoutRevision: this.layoutRevision,
      placedFurnishingCount: this.placements.size,
      pairwiseOverlapM2: this.computeTotalPairwiseOverlapM2(),
      totalAppeal,
      totalComfort,
      totalCustomerSeats: totalSeats,
      totalStorageSlots,
      hasStrongboxReceptacle: hasStrongbox,
      stockedSkuCount,
      totalStockUnits,
    };
  }

  findStrongboxLocalAnchor() {
    for (const rec of this.placements.values()) {
      if (rec.isStrongboxReceptacle) {
        return { x: rec.centerX, y: 0.95, z: rec.centerZ, placementId: rec.placementId };
      }
    }
    return { x: this.widthM * 0.5, y: 0.9, z: 1.2, placementId: null };
  }

  serializePlacements() {
    const out = [];
    for (const rec of this.placements.values()) {
      out.push({
        placementId: rec.placementId,
        archetypeId: rec.archetypeId,
        gridX: rec.gridX,
        gridZ: rec.gridZ,
        rotationDeg: rec.rotationDeg,
        slotVersion: rec.slotVersion,
        ...(rec.dyeChannels ? { dyeChannels: { ...rec.dyeChannels } } : {}),
        ...(rec.materialSchemeId ? { materialSchemeId: rec.materialSchemeId } : {}),
        stockedMerchandise: rec.stockedMerchandise
          .filter((m) => m.quantity > 0)
          .map((m) => ({
            itemId: m.itemId,
            nameZh: m.nameZh,
            merchCategory: m.merchCategory,
            baseValueGp: m.baseValueGp,
            unitPriceGp: m.unitPriceGp,
            quantity: m.quantity,
          })),
      });
    }
    return out;
  }

  restorePlacements(serializedList = []) {
    for (const pid of Array.from(this.placements.keys())) {
      this.demolishFurnishing(pid);
    }
    this._placementUndoStack.length = 0;
    for (const item of serializedList) {
      const res = this.placeFurnishing(
        item.archetypeId,
        item.gridX,
        item.gridZ,
        item.rotationDeg,
        {
          customPlacementId: item.placementId,
          slotVersion: item.slotVersion,
          dyeChannels: item.dyeChannels,
          materialSchemeId: item.materialSchemeId,
          ignoreActorOccupancy: true,
          skipUndoHistory: true,
        }
      );
      if (res.ok && Array.isArray(item.stockedMerchandise)) {
        for (const merch of item.stockedMerchandise) {
          this.stockMerchandiseOnRack(res.placementId, merch);
        }
      }
    }
    return {
      ok: true,
      restoredCount: this.placements.size,
      registeredColliderCount: this._registeredColliderIds.size,
      pairwiseOverlapM2: this.computeTotalPairwiseOverlapM2(),
    };
  }

  exportCoopFurnishingSnapshot() {
    return {
      premisesId: this.premises.id,
      structuralState: this.structuralState,
      layoutRevision: this.layoutRevision,
      lockedCellCount: this._cellLockLedger.size,
      pairwiseOverlapM2: this.computeTotalPairwiseOverlapM2(),
      placements: this.serializePlacements(),
    };
  }

  setPlotAnchorTransform(origin, yawRad = 0) {
    if (origin && typeof origin === 'object') {
      this.worldOrigin = {
        x: Number(origin.x) || 0,
        y: Number(origin.y) || 0,
        z: Number(origin.z) || 0,
      };
      this.rootGroup.position.set(this.worldOrigin.x, this.worldOrigin.y, this.worldOrigin.z);
    }
    this.plotYawRad = Number(yawRad) || 0;
    this.rootGroup.rotation.y = this.plotYawRad;
    return {
      origin: { ...this.worldOrigin },
      yawRad: this.plotYawRad,
    };
  }

  localToWorldCoords(localPos = { x: 0, y: 0, z: 0 }) {
    const c = Math.cos(this.plotYawRad || 0);
    const s = Math.sin(this.plotYawRad || 0);
    const lx = Number(localPos.x) || 0;
    const ly = Number(localPos.y) || 0;
    const lz = Number(localPos.z) || 0;
    return {
      x: Number((this.worldOrigin.x + lx * c + lz * s).toFixed(6)),
      y: Number((this.worldOrigin.y + ly).toFixed(6)),
      z: Number((this.worldOrigin.z + (-lx * s + lz * c)).toFixed(6)),
    };
  }

  worldToLocalCoords(worldPos = { x: 0, y: 0, z: 0 }) {
    const c = Math.cos(this.plotYawRad || 0);
    const s = Math.sin(this.plotYawRad || 0);
    const dx = (Number(worldPos.x) || 0) - this.worldOrigin.x;
    const dy = (Number(worldPos.y) || 0) - this.worldOrigin.y;
    const dz = (Number(worldPos.z) || 0) - this.worldOrigin.z;
    return {
      x: Number((dx * c - dz * s).toFixed(6)),
      y: Number(dy.toFixed(6)),
      z: Number((dx * s + dz * c).toFixed(6)),
    };
  }

  exportPlotLayoutDocument(options = {}) {
    const plotId = isValidIdentityId(options.plotId, 'plot')
      ? options.plotId
      : createPlotId({ deterministicSeed: `premises_plot:${this.premises.id}` });
    const worldId = isValidIdentityId(options.worldId, 'world')
      ? options.worldId
      : createWorldId({ deterministicSeed: 'premises_default_world' });
    const floorId = Number.isInteger(options.floorId) ? options.floorId : 0;

    const furnishings = [];
    for (const rec of this.placements.values()) {
      const placement = {
        placementId: rec.placementId,
        assetId: rec.archetypeId,
        kind: 'furnishing',
        transform: {
          localPos: {
            x: Number(rec.centerX.toFixed(4)),
            y: 0,
            z: Number(rec.centerZ.toFixed(4)),
          },
          localYawRad: Number(((rec.rotationDeg * Math.PI) / 180).toFixed(6)),
          floorId,
          gridX: Math.round(rec.minX / PREMISES_GRID_CELL_M),
          gridZ: Math.round(rec.minZ / PREMISES_GRID_CELL_M),
        },
        objectVersion: Number.isInteger(rec.slotVersion) && rec.slotVersion >= 0 ? rec.slotVersion : 1,
      };
      if (rec.dyeChannels && typeof rec.dyeChannels === 'object') {
        placement.dyeChannels = { ...rec.dyeChannels };
      }
      if (typeof rec.materialSchemeId === 'string' && rec.materialSchemeId.trim()) {
        placement.materialSchemeId = rec.materialSchemeId.trim();
      }
      furnishings.push(placement);
    }

    const doc = {
      schemaVersion: 1,
      plotId,
      worldId,
      coordinateSpace: 'plot_local',
      gridSizeM: PREMISES_GRID_CELL_M,
      localBounds: {
        min: { x: 0, y: 0, z: 0 },
        max: { x: this.widthM, y: this.ceilingHeightM, z: this.depthM },
      },
      plotRevision: this.layoutRevision,
      buildings: [],
      furnishings,
    };

    if (options.signageAndMenu && typeof options.signageAndMenu === 'object') {
      doc.signageAndMenu = { ...options.signageAndMenu };
    }

    const valid = validatePlotLocalDocument(doc, 'premisesPlotLayoutDocument');
    if (!valid.ok) {
      throw new Error(`exportPlotLayoutDocument invalid: ${valid.errors[0]?.message}`);
    }
    return doc;
  }

  importPlotLayoutDocument(plotDoc, options = {}) {
    const valid = validatePlotLocalDocument(plotDoc, 'plotDoc');
    if (!valid.ok) {
      return {
        ok: false,
        code: valid.errors[0]?.code || 'INVALID_PLOT_DOCUMENT',
        errors: valid.errors,
      };
    }
    const serialized = (plotDoc.furnishings || []).map((f) => ({
      placementId: f.placementId,
      archetypeId: f.assetId,
      gridX: snapToHalfMeterGrid(f.transform.gridX * PREMISES_GRID_CELL_M),
      gridZ: snapToHalfMeterGrid(f.transform.gridZ * PREMISES_GRID_CELL_M),
      rotationDeg: normalizeFurnishingRotationDeg(Math.round((f.transform.localYawRad * 180) / Math.PI)),
      slotVersion: f.objectVersion,
      dyeChannels: f.dyeChannels,
      materialSchemeId: f.materialSchemeId,
      stockedMerchandise: [],
    }));
    const res = this.restorePlacements(serialized);
    if (Number.isInteger(plotDoc.plotRevision) && options.preserveIncomingRevision === true) {
      this.layoutRevision = Math.max(this.layoutRevision, plotDoc.plotRevision);
    }
    return {
      ...res,
      layoutRevision: this.layoutRevision,
    };
  }

  /**
   * Atomic Co-Op Shared Furnishing Mutation with 0.5m Cell-Lock & Slot-Version Conflict Arbitration.
   * Prevents two co-op peers from stacking two tables onto overlapping 0.5m grid cells (0.00 m^2 overlap!).
   */
  applyCoopFurnishingMutation(mutation = {}) {
    const peerId = String(mutation.peerId || 'peer_unknown');
    const action = String(mutation.action || 'place').toLowerCase();
    const incomingSlotVersion = Number(mutation.slotVersion ?? (this.layoutRevision + 1));
    const baseRevision =
      mutation.baseLayoutRevision !== undefined ? Number(mutation.baseLayoutRevision) : this.layoutRevision;

    if (action === 'sync_snapshot' && Array.isArray(mutation.placements)) {
      this.restorePlacements(mutation.placements);
      if (Number.isFinite(Number(mutation.layoutRevision))) {
        this.layoutRevision = Math.max(this.layoutRevision, Number(mutation.layoutRevision));
      }
      return {
        ok: true,
        accepted: true,
        conflictDetected: false,
        action,
        peerId,
        layoutRevision: this.layoutRevision,
        pairwiseOverlapM2: this.computeTotalPairwiseOverlapM2(),
        authoritativeSnapshot: this.exportCoopFurnishingSnapshot(),
      };
    }

    if (action === 'demolish') {
      const targetPid = String(mutation.placementId || '');
      const existing = this.placements.get(targetPid);
      if (!existing) {
        return {
          ok: false,
          accepted: false,
          conflictDetected: true,
          reason: 'COOP_PLACEMENT_ALREADY_REMOVED',
          peerId,
          layoutRevision: this.layoutRevision,
          authoritativeSnapshot: this.exportCoopFurnishingSnapshot(),
        };
      }
      if (Number.isFinite(baseRevision) && baseRevision < (existing.slotVersion || 0)) {
        return {
          ok: false,
          accepted: false,
          conflictDetected: true,
          reason: 'STALE_SLOT_VERSION_ON_DEMOLISH',
          peerId,
          layoutRevision: this.layoutRevision,
          authoritativeSnapshot: this.exportCoopFurnishingSnapshot(),
        };
      }
      const dem = this.demolishFurnishing(targetPid);
      return {
        ...dem,
        accepted: Boolean(dem.ok),
        conflictDetected: !dem.ok,
        peerId,
        layoutRevision: this.layoutRevision,
        pairwiseOverlapM2: this.computeTotalPairwiseOverlapM2(),
        authoritativeSnapshot: this.exportCoopFurnishingSnapshot(),
      };
    }

    // Action === 'place' or 'move'
    const archetypeId = String(mutation.archetypeId || '');
    const ignorePid = action === 'move' ? String(mutation.placementId || '') : null;
    const bounds = this.computePlacementBounds(
      archetypeId,
      mutation.gridX,
      mutation.gridZ,
      mutation.rotationDeg ?? 0
    );
    if (!bounds.ok) {
      return {
        ...bounds,
        accepted: false,
        conflictDetected: false,
        peerId,
        layoutRevision: this.layoutRevision,
        authoritativeSnapshot: this.exportCoopFurnishingSnapshot(),
      };
    }

    const targetCells = this._enumerateFootprintCells(bounds.minX, bounds.minZ, bounds.maxX, bounds.maxZ);
    const conflictingCells = [];
    let collidingPlacementId = null;
    let lockedByPeerId = null;
    for (const ck of targetCells) {
      const lock = this._cellLockLedger.get(ck);
      if (lock && lock.placementId !== ignorePid) {
        conflictingCells.push(ck);
        collidingPlacementId = lock.placementId;
        lockedByPeerId = lock.lockedByPeerId;
      }
    }

    if (conflictingCells.length > 0) {
      const overlapAreaM2 = Number(
        (conflictingCells.length * PREMISES_GRID_CELL_M * PREMISES_GRID_CELL_M).toFixed(4)
      );
      const entry = {
        accepted: false,
        peerId,
        action,
        archetypeId,
        gridX: bounds.minX,
        gridZ: bounds.minZ,
        reason: 'COOP_GRID_CELL_LOCK_CONFLICT',
        collidingPlacementId,
        lockedByPeerId,
        overlapAreaM2,
      };
      this.coopMutationHistory.push(entry);
      if (this.coopMutationHistory.length > 48) this.coopMutationHistory.shift();
      return {
        ok: false,
        accepted: false,
        conflictDetected: true,
        reason: 'COOP_GRID_CELL_LOCK_CONFLICT',
        peerId,
        collidingPlacementId,
        lockedByPeerId,
        conflictingCells,
        overlapAreaM2,
        baseLayoutRevision: baseRevision,
        layoutRevision: this.layoutRevision,
        pairwiseOverlapM2: this.computeTotalPairwiseOverlapM2(),
        authoritativeSnapshot: this.exportCoopFurnishingSnapshot(),
      };
    }

    if (action === 'move' && ignorePid && this.placements.has(ignorePid)) {
      this.demolishFurnishing(ignorePid);
    }

    const placed = this.placeFurnishing(
      archetypeId,
      bounds.minX,
      bounds.minZ,
      bounds.rotationDeg,
      {
        customPlacementId: mutation.placementId || undefined,
        peerId,
        slotVersion: Math.max(incomingSlotVersion, this.layoutRevision + 1),
      }
    );

    const logEntry = {
      accepted: Boolean(placed.ok),
      peerId,
      action,
      archetypeId,
      placementId: placed.placementId || null,
      gridX: bounds.minX,
      gridZ: bounds.minZ,
      layoutRevision: this.layoutRevision,
    };
    this.coopMutationHistory.push(logEntry);
    if (this.coopMutationHistory.length > 48) this.coopMutationHistory.shift();

    return {
      ...placed,
      accepted: Boolean(placed.ok),
      conflictDetected: !placed.ok,
      peerId,
      layoutRevision: this.layoutRevision,
      pairwiseOverlapM2: this.computeTotalPairwiseOverlapM2(),
      authoritativeSnapshot: this.exportCoopFurnishingSnapshot(),
    };
  }

  dispose() {
    for (const pid of Array.from(this.placements.keys())) {
      this.demolishFurnishing(pid);
    }
    if (
      this._ownsRegisteredBuilding &&
      this.buildingPhysics &&
      typeof this.buildingPhysics.unregisterBuilding === 'function'
    ) {
      this.buildingPhysics.unregisterBuilding(this.buildingId);
      this._ownsRegisteredBuilding = false;
    }
    disposeVoxelGroupGeometries(this.shellGroup);
    this._cellLockLedger.clear();
    this.placements.clear();
    this._placementUndoStack.length = 0;
  }
}

/* ============================================================================
 * 8. `PremisesStaffAndCustomerDirector` — Dual Hiring/Invitation, 3D Shifts & Walk-In Customers
 * ========================================================================== */

export class PremisesStaffAndCustomerDirector {
  constructor(premisesId, interiorBuilder, options = {}) {
    this.premises = LEASABLE_PREMISES_CATALOG[premisesId];
    this.interior = interiorBuilder;
    if (this.interior) {
      this.interior._attachedStaffDirector = this;
    }
    this.staffRoster = new Map();
    this.unlockedSpecialties = new Map();
    this.activeWalkInCustomers = [];
    this._staffRigs3D = new Map();
    this._customerRigs3D = new Map();
    this._customerSeq = 1;
    this._elapsedSec = 0;
    this.archetypeMode = this._inferDefaultArchetypeMode();
    this.activeServedTablewareCount = 0;
    this.worldId = isExactStaffIdentityId(options?.worldId) ? options.worldId : null;
    this._residentProfessions = options?.residentProfessions || null;
    this._professionsEnabled = options?.professionsEnabled === true;
  }

  _getResidentProfessions() {
    if (
      this._residentProfessions &&
      typeof this._residentProfessions.matchStaffRole === 'function'
    ) {
      return this._residentProfessions;
    }
    this._residentProfessions = createResidentProfessions(
      this.worldId ? { worldId: this.worldId } : {}
    );
    return this._residentProfessions;
  }

  /**
   * Finds an active staff record strictly by explicit `residentId` binding.
   * Never matches by `nameZh` or `staffId`.
   */
  findStaffByResidentId(residentId, worldId = null) {
    if (!isExactStaffIdentityId(residentId)) return null;
    const expectedWorld = isExactStaffIdentityId(worldId) ? worldId : null;
    const staffIds = Array.from(this.staffRoster.keys()).sort();
    for (let i = 0; i < staffIds.length; i += 1) {
      const s = this.staffRoster.get(staffIds[i]);
      if (!s || s.residentId !== residentId) continue;
      if (expectedWorld && s.worldId && s.worldId !== expectedWorld) continue;
      return Object.freeze({
        staffId: s.staffId,
        residentId: s.residentId,
        ...(s.worldId ? { worldId: s.worldId } : null),
        premisesId: this.premises?.id ?? null,
        roleId: s.roleId,
        assignedPlacementId: s.assignedPlacementId ?? null,
        onDuty: s.onDuty === true,
        recruitmentMode: s.recruitmentMode ?? null,
      });
    }
    return null;
  }

  /**
   * Read-only candidate-to-staff-post evaluation backed by `ResidentProfessions`.
   * Never hires, signs contracts, spawns rigs, grants assets, or grants craft skills.
   */
  evaluateStaffCandidate(roleId, candidate, options = {}) {
    const premisesId = this.premises?.id ?? null;
    const slotAvailable = this.premises ? this.staffRoster.size < this.premises.maxStaffSlots : false;
    const enabled =
      options?.enabled !== undefined ? options.enabled === true : this._professionsEnabled;
    const safeRoleId = isExactStaffIdentityId(roleId) ? roleId : null;
    if (!enabled) {
      return Object.freeze({
        ok: false,
        eligible: false,
        reason: 'professions_disabled',
        reasons: Object.freeze(['professions_disabled']),
        roleId: safeRoleId,
        premisesId,
        slotAvailable,
        autoHired: false,
        contractSigned: false,
        grantsCraftSkill: false,
        readOnly: true,
      });
    }

    const authority = options?.authority ?? 'solo';
    const inRoom = options?.inRoom === true;
    const reqWorldId =
      options?.worldId !== undefined ? options.worldId : this.worldId;
    let candResidentId = null;
    if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) {
      const desc = Object.getOwnPropertyDescriptor(candidate, 'residentId');
      if (desc && Object.prototype.hasOwnProperty.call(desc, 'value') && isExactStaffIdentityId(desc.value)) {
        candResidentId = desc.value;
      }
    }
    if (authority !== 'guest' && !inRoom && candResidentId) {
      const existing = this.findStaffByResidentId(candResidentId, reqWorldId);
      if (existing && options?.ignoreStaffId !== existing.staffId) {
        return Object.freeze({
          ok: true,
          eligible: false,
          reason: 'resident_already_employed_here',
          reasons: Object.freeze(['resident_already_employed_here']),
          roleId: safeRoleId,
          premisesId,
          residentId: candResidentId,
          slotAvailable,
          autoHired: false,
          contractSigned: false,
          grantsCraftSkill: false,
          readOnly: true,
        });
      }
    }

    const rp = this._getResidentProfessions();
    const res = rp.matchStaffRole({
      enabled: true,
      authority: options?.authority ?? 'solo',
      inRoom: options?.inRoom === true,
      ...(reqWorldId !== undefined && reqWorldId !== null ? { worldId: reqWorldId } : null),
      roleId,
      ...(premisesId ? { premisesId } : null),
      candidate,
      requireOnDuty: options?.requireOnDuty !== false,
      requireWorkplaceSlot: options?.requireWorkplaceSlot === true,
      ...(options?.observer !== undefined ? { observer: options.observer } : null),
    });

    if (options?.checkCapacity === true && !slotAvailable && res.ok && res.eligible) {
      return Object.freeze({
        ...res,
        eligible: false,
        reason: 'premises_staff_slots_full',
        reasons: Object.freeze([...res.reasons, 'premises_staff_slots_full']),
        premisesId,
        slotAvailable: false,
        autoHired: false,
        contractSigned: false,
        grantsCraftSkill: false,
        readOnly: true,
      });
    }

    return Object.freeze({
      ...res,
      premisesId,
      slotAvailable,
      autoHired: false,
      contractSigned: false,
      grantsCraftSkill: false,
      readOnly: true,
    });
  }

  _inferDefaultArchetypeMode() {
    const cat = this.premises.usageCategory;
    if (cat === 'residential_sanctuary') return 'cozy_homestead_residence';
    if (cat === 'tavern_gastronomy' || cat === 'caravan_inn_and_tavern') return 'bustling_tavern_restaurant';
    if (cat === 'artisan_smithy' || cat === 'alchemy_apothecary') return 'artisan_smithy_alchemy_workshop';
    if (cat === 'subterranean_outpost') return 'subterranean_lantern_waystation';
    return 'bustling_tavern_restaurant';
  }

  _assignWorkstationAnchorForRole(roleId) {
    const role = resolveStaffRoleArchetype(roleId);
    for (const rec of this.interior.placements.values()) {
      if (rec.workstationRole === roleId || role.preferredStationCategories.includes(rec.category)) {
        return {
          placementId: rec.placementId,
          x: clampNum(rec.centerX, 0.6, this.interior.widthM - 0.6),
          z: clampNum(rec.maxZ + 0.45, 0.6, this.interior.depthM - 0.6),
        };
      }
    }
    if (roleId === 'guard') {
      return {
        placementId: null,
        x: clampNum(this.premises.doorLocalPos.x - 1.1, 0.6, this.interior.widthM - 0.6),
        z: clampNum(this.interior.depthM - 0.8, 0.6, this.interior.depthM - 0.5),
      };
    }
    return {
      placementId: null,
      x: this.interior.widthM * 0.5,
      z: this.interior.depthM * 0.5,
    };
  }

  _ensureStaffRig3D(staffRecord) {
    if (this._staffRigs3D.has(staffRecord.staffId)) {
      return this._staffRigs3D.get(staffRecord.staffId);
    }
    const rig = buildPremisesActorVoxelRig3D({
      id: staffRecord.staffId,
      tunicColor: staffRecord.tunicColor || 0x45607a,
      hasApron: staffRecord.roleId === 'cook' || staffRecord.roleId === 'shopkeeper' || staffRecord.roleId === 'clerk',
    });
    const anchor = this._assignWorkstationAnchorForRole(staffRecord.roleId);
    rig.position.set(anchor.x, 0, anchor.z);
    if (staffRecord.roleId === 'bard') {
      const lute3D = buildBardHeldLuteVoxelMesh3D();
      lute3D.position.set(0.02, 0.62, 0.22);
      lute3D.rotation.z = -0.38;
      rig.add(lute3D);
      rig.userData.heldLute3D = lute3D;
    }
    this.interior.actorsGroup.add(rig);
    this._staffRigs3D.set(staffRecord.staffId, rig);
    return rig;
  }

  hireGuildStaff(candidateIdOrRole, options = {}) {
    if (this.staffRoster.size >= this.premises.maxStaffSlots) {
      return {
        ok: false,
        reason: 'PREMISES_STAFF_SLOTS_FULL',
        maxStaffSlots: this.premises.maxStaffSlots,
      };
    }

    const strictVerify =
      options.verifyProfession === true ||
      Boolean(options.residentCandidate);
    const exactCand = GUILD_BROKER_STAFF_POOL.find(
      (c) => c.candidateId === candidateIdOrRole || c.roleId === candidateIdOrRole
    );
    if (strictVerify && !exactCand) {
      return { ok: false, reason: 'UNKNOWN_STAFF_CANDIDATE', candidateIdOrRole };
    }
    const cand = exactCand || GUILD_BROKER_STAFF_POOL[0];

    if (this.staffRoster.has(cand.candidateId)) {
      return { ok: false, reason: 'STAFF_ALREADY_HIRED', staffId: cand.candidateId };
    }

    const rawOptResId = options.residentId;
    const rawCandResId =
      options.residentCandidate && typeof options.residentCandidate === 'object'
        ? options.residentCandidate.residentId
        : undefined;
    if (
      rawOptResId !== undefined &&
      rawOptResId !== null &&
      rawCandResId !== undefined &&
      rawCandResId !== null &&
      rawOptResId !== rawCandResId
    ) {
      return { ok: false, reason: 'RESIDENT_ID_MISMATCH', roleId: cand.roleId };
    }
    const boundResidentId = isExactStaffIdentityId(rawOptResId)
      ? rawOptResId
      : isExactStaffIdentityId(rawCandResId)
        ? rawCandResId
        : null;
    const recordWorldId = isExactStaffIdentityId(options.worldId)
      ? options.worldId
      : this.worldId;
    if (boundResidentId && this.findStaffByResidentId(boundResidentId, recordWorldId)) {
      return { ok: false, reason: 'RESIDENT_ALREADY_HIRED', residentId: boundResidentId };
    }

    if (strictVerify) {
      if (options.authority === 'guest') {
        return { ok: false, reason: 'GUEST_AUTHORITY', roleId: cand.roleId };
      }
      if (options.inRoom === true) {
        return { ok: false, reason: 'IN_MULTIPLAYER_ROOM', roleId: cand.roleId };
      }
      const candidate =
        options.residentCandidate ?? (boundResidentId ? { residentId: boundResidentId } : null);
      const match = this.evaluateStaffCandidate(cand.roleId, candidate, {
        enabled: options.professionsEnabled !== undefined ? options.professionsEnabled === true : true,
        authority: options.authority,
        inRoom: options.inRoom,
        worldId: recordWorldId,
        requireOnDuty: options.requireOnDuty,
        requireWorkplaceSlot: options.requireWorkplaceSlot,
        observer: options.observer,
      });
      if (!match.ok || !match.eligible) {
        return {
          ok: false,
          reason: 'STAFF_PROFESSION_REJECTED',
          matchReason: match.reason,
          match,
          roleId: cand.roleId,
          premisesId: this.premises.id,
        };
      }
    }

    const role = resolveStaffRoleArchetype(cand.roleId);
    const dailyWageGp = clampNum(
      Math.round(Number(options.agreedDailyWageGp ?? cand.dailyWageGp)),
      STAFF_MIN_DAILY_WAGE_GP,
      STAFF_MAX_DAILY_WAGE_GP
    );
    const anchor = this._assignWorkstationAnchorForRole(cand.roleId);

    const record = {
      staffId: cand.candidateId,
      nameZh: cand.nameZh,
      roleId: cand.roleId,
      roleNameZh: role.nameZh,
      recruitmentMode: 'paid_guild_contract',
      isInvitedFriend: false,
      dailyWageGp,
      skillRating: cand.skillRating,
      tunicColor: cand.tunicColor,
      assignedPlacementId: anchor.placementId,
      workPoseId: role.workPoseId,
      onDuty: true,
      unlockedSpecialtyId: null,
      ...(boundResidentId ? { residentId: boundResidentId } : null),
      ...(boundResidentId && recordWorldId ? { worldId: recordWorldId } : null),
    };
    this.staffRoster.set(record.staffId, record);
    this._ensureStaffRig3D(record);

    return {
      ok: true,
      staffId: record.staffId,
      nameZh: record.nameZh,
      roleId: record.roleId,
      roleNameZh: record.roleNameZh,
      dailyWageGp: record.dailyWageGp,
      recruitmentMode: record.recruitmentMode,
      ...(boundResidentId ? { residentId: boundResidentId } : null),
    };
  }

  inviteAcquaintanceNpc(npcId, relationshipContext = {}) {
    const npc = INVITABLE_ACQUAINTANCE_NPCS_CATALOG.find((n) => n.npcId === npcId);
    if (!npc) {
      return { ok: false, accepted: false, reason: 'UNKNOWN_ACQUAINTANCE_NPC', npcId };
    }
    if (this.staffRoster.size >= this.premises.maxStaffSlots) {
      return {
        ok: false,
        accepted: false,
        reason: 'PREMISES_STAFF_SLOTS_FULL',
        maxStaffSlots: this.premises.maxStaffSlots,
      };
    }
    if (this.staffRoster.has(npc.npcId)) {
      return { ok: false, accepted: false, reason: 'NPC_ALREADY_IN_PREMISES_ROSTER', npcId };
    }

    const strictVerify =
      relationshipContext.verifyProfession === true ||
      Boolean(relationshipContext.residentCandidate);
    const rawOptResId = relationshipContext.residentId;
    const rawCandResId =
      relationshipContext.residentCandidate && typeof relationshipContext.residentCandidate === 'object'
        ? relationshipContext.residentCandidate.residentId
        : undefined;
    if (
      rawOptResId !== undefined &&
      rawOptResId !== null &&
      rawCandResId !== undefined &&
      rawCandResId !== null &&
      rawOptResId !== rawCandResId
    ) {
      return { ok: false, accepted: false, reason: 'RESIDENT_ID_MISMATCH', npcId, roleId: npc.roleId };
    }
    const boundResidentId = isExactStaffIdentityId(rawOptResId)
      ? rawOptResId
      : isExactStaffIdentityId(rawCandResId)
        ? rawCandResId
        : null;
    const recordWorldId = isExactStaffIdentityId(relationshipContext.worldId)
      ? relationshipContext.worldId
      : this.worldId;
    if (boundResidentId && this.findStaffByResidentId(boundResidentId, recordWorldId)) {
      return { ok: false, accepted: false, reason: 'RESIDENT_ALREADY_HIRED', residentId: boundResidentId, npcId };
    }

    if (strictVerify) {
      if (relationshipContext.authority === 'guest') {
        return { ok: false, accepted: false, reason: 'GUEST_AUTHORITY', npcId, roleId: npc.roleId };
      }
      if (relationshipContext.inRoom === true) {
        return { ok: false, accepted: false, reason: 'IN_MULTIPLAYER_ROOM', npcId, roleId: npc.roleId };
      }
      const candidate =
        relationshipContext.residentCandidate ??
        (boundResidentId ? { residentId: boundResidentId } : null);
      const match = this.evaluateStaffCandidate(npc.roleId, candidate, {
        enabled:
          relationshipContext.professionsEnabled !== undefined
            ? relationshipContext.professionsEnabled === true
            : true,
        authority: relationshipContext.authority,
        inRoom: relationshipContext.inRoom,
        worldId: recordWorldId,
        requireOnDuty: relationshipContext.requireOnDuty,
        requireWorkplaceSlot: relationshipContext.requireWorkplaceSlot,
        observer: relationshipContext.observer,
      });
      if (!match.ok || !match.eligible) {
        return {
          ok: false,
          accepted: false,
          reason: 'STAFF_PROFESSION_REJECTED',
          matchReason: match.reason,
          match,
          npcId,
          roleId: npc.roleId,
          premisesId: this.premises.id,
        };
      }
    }

    // Evaluate hidden affinity + shared adventure/culinary/saga bond flags without exposing raw numeric meters to UI dialogue
    const baseAffinity = Number(
      relationshipContext.hiddenAffinity ??
        relationshipContext.affinityMap?.[npcId] ??
        0
    );
    const activeFlags = new Set(relationshipContext.worldFlags || relationshipContext.completedFlags || []);
    const matchedBondFlag = (npc.requiredBondFlagsAny || []).some((f) => activeFlags.has(f));
    const effectiveAffinity = baseAffinity + (matchedBondFlag ? 24 : 0);

    if (effectiveAffinity < npc.minInviteAffinity) {
      return {
        ok: true,
        accepted: false,
        npcId: npc.npcId,
        nameZh: npc.nameZh,
        roleId: npc.roleId,
        responseTone: 'polite_decline',
        dialogueZh: npc.politeDeclineZh,
      };
    }

    const isConfidant = effectiveAffinity >= npc.confidantAffinity || matchedBondFlag;
    const dailyWageGp = isConfidant
      ? clampNum(npc.friendDailyWageGp, STAFF_MIN_DAILY_WAGE_GP, STAFF_MAX_DAILY_WAGE_GP)
      : clampNum(Math.round(npc.standardDailyWageGp * 0.78), STAFF_MIN_DAILY_WAGE_GP, STAFF_MAX_DAILY_WAGE_GP);

    const role = resolveStaffRoleArchetype(npc.roleId);
    const anchor = this._assignWorkstationAnchorForRole(npc.roleId);
    let unlockedSpecialty = null;
    if (isConfidant && npc.specialtyItem) {
      unlockedSpecialty = { ...npc.specialtyItem };
      this.unlockedSpecialties.set(unlockedSpecialty.itemId, unlockedSpecialty);
    }

    const record = {
      staffId: npc.npcId,
      nameZh: npc.nameZh,
      roleId: npc.roleId,
      roleNameZh: role.nameZh,
      recruitmentMode: 'friend_affinity_invitation',
      isInvitedFriend: true,
      dailyWageGp,
      skillRating: isConfidant ? 1.28 : 1.16,
      tunicColor: npc.tunicColor,
      assignedPlacementId: anchor.placementId,
      workPoseId: role.workPoseId,
      onDuty: true,
      unlockedSpecialtyId: unlockedSpecialty?.itemId || null,
      ...(boundResidentId ? { residentId: boundResidentId } : null),
      ...(boundResidentId && recordWorldId ? { worldId: recordWorldId } : null),
    };
    this.staffRoster.set(record.staffId, record);
    this._ensureStaffRig3D(record);

    return {
      ok: true,
      accepted: true,
      npcId: npc.npcId,
      staffId: record.staffId,
      nameZh: npc.nameZh,
      roleId: npc.roleId,
      roleNameZh: role.nameZh,
      dailyWageGp,
      wageDiscountApplied: dailyWageGp < npc.standardDailyWageGp,
      unlockedSpecialty,
      responseTone: isConfidant ? 'confidant_enthusiastic_join' : 'warm_friend_join',
      dialogueZh: npc.acceptFriendZh,
      ...(boundResidentId ? { residentId: boundResidentId } : null),
    };
  }

  dismissStaff(staffId) {
    const rec = this.staffRoster.get(staffId);
    if (!rec) return { ok: false, reason: 'STAFF_NOT_FOUND', staffId };
    const rig = this._staffRigs3D.get(staffId);
    if (rig && rig.parent) {
      rig.parent.remove(rig);
      disposeVoxelGroupGeometries(rig);
    }
    this._staffRigs3D.delete(staffId);
    this.staffRoster.delete(staffId);
    return { ok: true, dismissedStaffId: staffId, nameZh: rec.nameZh };
  }

  /**
   * Drives live 3D staff working poses & walk-in customer browsing/dining kinematics (0 NaN).
   */
  updateShopFloorActors3D(dt = 0.05, hourOfDay = 11.5) {
    const clampedDt = clampNum(dt, 0.001, 0.25);
    this._elapsedSec += clampedDt;
    const h = (((Number(hourOfDay) || 11.5) % 24) + 24) % 24;

    let idx = 0;
    for (const staff of this.staffRoster.values()) {
      const rig = this._ensureStaffRig3D(staff);
      const role = resolveStaffRoleArchetype(staff.roleId);
      const inShift =
        role.shiftStartHour < role.shiftEndHour
          ? h >= role.shiftStartHour && h <= role.shiftEndHour
          : h >= role.shiftStartHour || h <= role.shiftEndHour;
      staff.onDuty = inShift;
      rig.visible = inShift;

      const anchor = this._assignWorkstationAnchorForRole(staff.roleId);
      staff.assignedPlacementId = anchor.placementId;
      rig.position.set(anchor.x + (idx % 2 === 0 ? 0.15 : -0.15), 0, anchor.z);

      const parts = rig.userData.rigParts;
      const phase = this._elapsedSec * 3.2 + idx * 1.3;
      if (parts) {
        if (staff.workPoseId === 'wok_tossing' || staff.workPoseId === 'anvil_hammering') {
          parts.rightArm.rotation.x = -0.65 + Math.sin(phase * 1.6) * 0.45;
          parts.leftArm.rotation.x = -0.35 - Math.cos(phase) * 0.18;
        } else if (staff.workPoseId === 'lute_strumming') {
          parts.rightArm.rotation.x = -0.78 + Math.sin(phase * 2.4) * 0.28;
          parts.leftArm.rotation.x = -0.82 + Math.cos(phase * 1.2) * 0.12;
        } else if (staff.workPoseId === 'roof_carpentry' || staff.workPoseId === 'dyeing_floristry') {
          parts.rightArm.rotation.x = -0.6 + Math.sin(phase * 1.4) * 0.34;
          parts.leftArm.rotation.x = -0.42 + Math.cos(phase * 1.1) * 0.2;
        } else if (staff.workPoseId === 'abacus_tally' || staff.workPoseId === 'table_wiping') {
          parts.rightArm.rotation.x = -0.52 + Math.sin(phase) * 0.22;
          parts.leftArm.rotation.x = -0.48 + Math.cos(phase) * 0.16;
        } else {
          parts.rightArm.rotation.x = Math.sin(phase * 0.5) * 0.08;
          parts.leftArm.rotation.x = -Math.sin(phase * 0.5) * 0.08;
        }
        parts.headGroup.rotation.y = Math.sin(phase * 0.4) * 0.14;
      }
      rig.updateMatrixWorld(true);
      idx++;
    }

    // Update active walk-in customers stepping from doorway -> display rack / dining table -> counter -> exit
    for (let cIdx = this.activeWalkInCustomers.length - 1; cIdx >= 0; cIdx--) {
      const cust = this.activeWalkInCustomers[cIdx];
      cust.stageTimerSec -= clampedDt;
      const dx = cust.targetPos.x - cust.currentPos.x;
      const dz = cust.targetPos.z - cust.currentPos.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.08) {
        const step = Math.min(dist, 1.65 * clampedDt);
        cust.currentPos.x += (dx / dist) * step;
        cust.currentPos.z += (dz / dist) * step;
      }

      const cRig = this._customerRigs3D.get(cust.customerInstanceId);
      if (cRig) {
        cRig.position.set(cust.currentPos.x, 0, cust.currentPos.z);
        if (dist > 0.08) {
          cRig.rotation.y = Math.atan2(dx, dz);
        }
        const parts = cRig.userData.rigParts;
        if (parts) {
          const swing = dist > 0.08 ? Math.sin(this._elapsedSec * 5.2 + cIdx) * 0.35 : 0.0;
          parts.leftArm.rotation.x = swing;
          parts.rightArm.rotation.x = -swing;
        }
        cRig.updateMatrixWorld(true);
      }

      if (cust.stageTimerSec <= 0) {
        if (cust.state === 'entering_to_browse') {
          cust.state = 'checkout_at_counter';
          const counterPt = this.interior.findStrongboxLocalAnchor();
          cust.targetPos = {
            x: clampNum(counterPt.x, 0.7, this.interior.widthM - 0.7),
            z: clampNum(counterPt.z + 0.65, 0.7, this.interior.depthM - 0.7),
          };
          cust.stageTimerSec = 1.4;
        } else if (cust.state === 'checkout_at_counter') {
          cust.state = 'exiting_door';
          cust.targetPos = {
            x: this.premises.doorLocalPos.x,
            z: this.interior.depthM - 0.25,
          };
          cust.stageTimerSec = 1.2;
        } else {
          if (cRig && cRig.parent) {
            cRig.parent.remove(cRig);
            disposeVoxelGroupGeometries(cRig);
          }
          this._customerRigs3D.delete(cust.customerInstanceId);
          this.activeWalkInCustomers.splice(cIdx, 1);
        }
      }
    }
  }

  serveTablewareDishesOnPlacedTables3D(daySeed = 1) {
    let servedCount = 0;
    let tableIdx = 0;
    for (const rec of this.interior.placements.values()) {
      if (rec.category !== 'table_seating' || (rec.widthM < 1.0 && rec.depthM < 1.0)) continue;
      const container = rec.servedDishes3DGroup;
      if (!container) continue;
      while (container.children.length > 0) {
        container.remove(container.children[0]);
      }
      const vesselIdxA = (daySeed * 3 + tableIdx * 5) % TABLEWARE_24_SERVING_VESSELS_POOL.length;
      const dishA = buildTablewarePlatedServingVoxelMesh3D(vesselIdxA);
      dishA.position.set(-0.18, rec.heightM, 0.05);
      container.add(dishA);
      servedCount++;

      if (rec.widthM >= 1.5) {
        const vesselIdxB = (14 + ((daySeed + tableIdx) % 10)) % TABLEWARE_24_SERVING_VESSELS_POOL.length;
        const drinkB = buildTablewarePlatedServingVoxelMesh3D(vesselIdxB);
        drinkB.position.set(0.22, rec.heightM, -0.08);
        container.add(drinkB);
        servedCount++;
      }
      tableIdx++;
    }
    this.activeServedTablewareCount = servedCount;
    return servedCount;
  }

  evaluateHomesteadRestState() {
    const ratings = this.interior.getInteriorRatings();
    let hasBed = false;
    let hasFireplace = false;
    let petStationsCount = 0;
    let curioShowcaseCount = 0;
    for (const rec of this.interior.placements.values()) {
      if (rec.archetypeId.includes('bed')) hasBed = true;
      if (rec.archetypeId.includes('fireplace')) hasFireplace = true;
      if (rec.category === 'pet_companion') petStationsCount++;
      if (
        rec.archetypeId.includes('bookshelf') ||
        rec.archetypeId.includes('trophy') ||
        rec.archetypeId.includes('sea_chart') ||
        rec.archetypeId.includes('coat_rack')
      ) {
        curioShowcaseCount++;
      }
    }
    const tempHpBonus = (hasBed ? 10 : 4) + (hasFireplace ? 6 : 0) + Math.min(6, Math.floor(ratings.totalComfort / 6));
    return {
      archetypeMode: 'cozy_homestead_residence',
      hasBed,
      hasFireplace,
      companionPetWatchdogActive: petStationsCount > 0,
      petStationsCount,
      curioShowcaseCount,
      weatherproofSheltered: ratings.rainShelterVolumeActive,
      restComfortRating: ratings.totalComfort,
      wellRestedTempHpBonus: tempHpBonus,
    };
  }

  spawnWalkInCustomerVisual(seedTag = 'walkin') {
    if (
      this.archetypeMode === 'cozy_homestead_residence' ||
      (this.premises.usageCategory === 'residential_sanctuary' && !this.archetypeMode)
    ) {
      return null;
    }
    const r = seededFloat01(seedTag, this._customerSeq);
    const arch = CUSTOMER_ARCHETYPES_POOL[Math.floor(r * CUSTOMER_ARCHETYPES_POOL.length) % CUSTOMER_ARCHETYPES_POOL.length];
    const customerInstanceId = `walkin_${this._customerSeq++}_${arch.id}`;

    // Pick a stocked rack or dining table to inspect/sit at
    let browseTarget = { x: this.interior.widthM * 0.5, z: this.interior.depthM * 0.5 };
    for (const rec of this.interior.placements.values()) {
      if (rec.stockedMerchandise.length > 0 || rec.category === 'table_seating') {
        browseTarget = {
          x: clampNum(rec.centerX, 0.7, this.interior.widthM - 0.7),
          z: clampNum(rec.maxZ + 0.5, 0.7, this.interior.depthM - 0.7),
        };
        break;
      }
    }

    const startPos = {
      x: this.premises.doorLocalPos.x,
      z: this.interior.depthM - 0.3,
    };
    const rig = buildPremisesActorVoxelRig3D({
      id: customerInstanceId,
      tunicColor: arch.tunicColor,
      hasApron: false,
    });
    rig.position.set(startPos.x, 0, startPos.z);
    this.interior.actorsGroup.add(rig);
    this._customerRigs3D.set(customerInstanceId, rig);

    const custState = {
      customerInstanceId,
      archetypeId: arch.id,
      nameZh: arch.nameZh,
      state: 'entering_to_browse',
      currentPos: { ...startPos },
      targetPos: browseTarget,
      stageTimerSec: 1.6,
    };
    this.activeWalkInCustomers.push(custState);
    return custState;
  }

  /**
   * Simulates one full business day of buyer restocking, cook/artisan production, customer purchases,
   * iron strongbox deposits, and daily staff wage settlement with strict anti-inflation bounds.
   */
  simulateSingleBusinessDay(dayIndex = 1, leaseState = {}, weatherOptions = {}) {
    const ratings = this.interior.getInteriorRatings();
    const activeMode =
      leaseState?.archetypeMode ||
      this.archetypeMode ||
      this._inferDefaultArchetypeMode();
    const modeDef =
      PREMISES_FIVE_ARCHETYPE_MODES_CATALOG[activeMode] ||
      PREMISES_FIVE_ARCHETYPE_MODES_CATALOG.bustling_tavern_restaurant;

    let totalDailyWagesGp = 0;
    let hasShopkeeper = false;
    let hasCook = false;
    let hasArtisan = false;
    let hasClerk = false;
    let hasBuyer = false;
    let hasGuard = false;
    let hasBard = false;
    let hasTailorFlorist = false;
    let staffSkillSum = 0;

    for (const s of this.staffRoster.values()) {
      totalDailyWagesGp += s.dailyWageGp;
      staffSkillSum += s.skillRating || 1.0;
      if (s.roleId === 'shopkeeper') hasShopkeeper = true;
      if (s.roleId === 'cook') hasCook = true;
      if (s.roleId === 'artisan') hasArtisan = true;
      if (s.roleId === 'clerk') hasClerk = true;
      if (s.roleId === 'buyer') hasBuyer = true;
      if (s.roleId === 'guard') hasGuard = true;
      if (s.roleId === 'bard') hasBard = true;
      if (s.roleId === 'tailor_florist') hasTailorFlorist = true;
    }

    // Mode 1: Pure residential homestead generates rest comfort, pet watchdog & curio buffs (0 commercial inflation)
    if (
      activeMode === 'cozy_homestead_residence' ||
      (!leaseState?.archetypeMode && this.premises.usageCategory === 'residential_sanctuary')
    ) {
      const restInfo = this.evaluateHomesteadRestState();
      return {
        dayIndex,
        isResidentialOnly: true,
        customersVisited: 0,
        itemsSoldCount: 0,
        mealsServedCount: 0,
        grossRevenueGp: 0,
        procurementCostGp: 0,
        staffWagesPaidGp: totalDailyWagesGp,
        depositedToStrongboxGp: 0,
        restComfortRating: ratings.totalComfort,
        homesteadRestSummary: restInfo,
      };
    }

    // 1) Buyer / Cook / Artisan automated daily craft & fair-cost replenishment (bounded COGS!)
    let procurementCostGp = 0;
    let crushedOreBatchesToday = 0;
    let dyedGarmentsOrBouquetsPrepared = 0;
    let blindShrimpSoupBowlsPrepared = 0;
    if (hasBuyer || hasCook || hasArtisan || hasTailorFlorist) {
      for (const rec of this.interior.placements.values()) {
        const arch = resolvePremisesFurnishingArchetype(rec.archetypeId);
        if (!arch || arch.displaySlots.length === 0) continue;

        // Top up existing depleted slots modestly
        for (const slot of rec.stockedMerchandise) {
          if (slot.quantity < 4 && (hasBuyer || (hasCook && slot.merchCategory === 'cooked_dish'))) {
            const addQty = 3;
            slot.quantity += addQty;
            procurementCostGp += Math.round(slot.baseValueGp * 0.45 * addQty);
          }
        }

        // If cook/artisan unlocked a specialty or has empty warm counter, place 2 freshly cooked platters
        if (rec.stockedMerchandise.length === 0 && (hasCook || hasArtisan)) {
          const firstSpecialty = Array.from(this.unlockedSpecialties.values())[0];
          const defaultCat = hasCook ? 'cooked_dish' : 'forged_weapon';
          const specToStock = firstSpecialty || {
            itemId: `daily_craft_${defaultCat}_${dayIndex}`,
            nameZh: hasCook ? '招牌黑铁锅炖肉套餐' : '精修冒险铁剑',
            merchCategory: defaultCat,
            quantity: 3,
          };
          this.interior.stockMerchandiseOnRack(rec.placementId, {
            ...specToStock,
            quantity: 3,
          });
          procurementCostGp += hasCook ? 12 : 24;
        }
        this.interior._rebuildRackDisplayMeshes(rec);
      }
    }

    // Archetype-specific 3D workstation outputs (24-vessel tabletop plating, ore crushing, fashion/floral, dark-river soup)
    let tablewareVesselsServedOnTables = 0;
    if (activeMode === 'bustling_tavern_restaurant' && (hasCook || ratings.totalCustomerSeats > 0)) {
      tablewareVesselsServedOnTables = this.serveTablewareDishesOnPlacedTables3D(dayIndex);
    } else if (activeMode === 'artisan_smithy_alchemy_workshop' && hasArtisan) {
      crushedOreBatchesToday = 2;
    } else if (activeMode === 'silk_fashion_florist_boutique' && (hasTailorFlorist || hasShopkeeper || hasClerk)) {
      dyedGarmentsOrBouquetsPrepared = 2;
    } else if (activeMode === 'subterranean_lantern_waystation' && (hasCook || hasArtisan)) {
      blindShrimpSoupBowlsPrepared = 3;
      tablewareVesselsServedOnTables = this.serveTablewareDishesOnPlacedTables3D(dayIndex);
    }

    // 2) Walk-in customer traffic & realistic conversion (incorporating structural roof state & resident bard lute performance)
    const isShanty = this.interior.structuralState === PREMISES_STRUCTURAL_STATES.RAMSHACKLE_SHANTY;
    const isRaining = Boolean(weatherOptions.isRaining ?? (dayIndex % 3 === 2));
    const roofWeatherMultiplier = isShanty ? (isRaining ? 0.72 : 0.88) : 1.12;
    const appealFactor = 1.0 + Math.min(0.65, ratings.totalAppeal * 0.018);
    const clerkBoost = hasClerk ? 1.15 : 1.0;
    const bardBoost = hasBard ? 1.22 : 1.0;
    const baseFoot = Math.max(12, this.premises.baseDailyFootTraffic);
    const rawVisitors = Math.round(
      baseFoot * appealFactor * clerkBoost * bardBoost * (modeDef.trafficMultiplier || 1.0) * roofWeatherMultiplier
    );
    const customersVisited = clampNum(rawVisitors, 0, 38);
    const conversionRate = clampNum(
      0.38 + (hasShopkeeper ? 0.22 : 0) + (hasClerk ? 0.08 : 0) + Math.min(0.14, staffSkillSum * 0.03),
      0.25,
      0.85
    );
    const buyingCustomers = Math.round(customersVisited * conversionRate);

    // Spawn a visual walk-in customer & step a few 3D frames so actors visibly browse & checkout
    this.spawnWalkInCustomerVisual(`${this.premises.id}_day_${dayIndex}`);
    this.updateShopFloorActors3D(0.2, 12.0);

    let grossRevenueGp = 0;
    let itemsSoldCount = 0;
    let mealsServedCount = 0;

    // 3) Merchandise shelf sales (strictly consumes actual stocked units!)
    const racksWithStock = Array.from(this.interior.placements.values()).filter(
      (r) => r.stockedMerchandise.some((m) => m.quantity > 0)
    );
    for (let c = 0; c < buyingCustomers; c++) {
      if (grossRevenueGp >= PREMISES_DAILY_REVENUE_SOFT_CAP_GP) break;
      if (racksWithStock.length > 0) {
        const rack = racksWithStock[c % racksWithStock.length];
        const slot = rack.stockedMerchandise.find((m) => m.quantity > 0);
        if (slot) {
          slot.quantity -= 1;
          itemsSoldCount += 1;
          grossRevenueGp += slot.unitPriceGp;
          continue;
        }
      }
      // Archetype service revenue when shelves are depleted or patrons dine/commission in-person
      if (
        (activeMode === 'bustling_tavern_restaurant' || hasCook) &&
        ratings.totalCustomerSeats > 0 &&
        mealsServedCount < ratings.totalCustomerSeats * 2 + (hasBard ? 4 : 0)
      ) {
        mealsServedCount += 1;
        grossRevenueGp += hasBard ? 11 : 9;
        procurementCostGp += 3;
      } else if (activeMode === 'silk_fashion_florist_boutique' && (ratings.placedFurnishingCount > 0 || hasTailorFlorist)) {
        itemsSoldCount += 1;
        grossRevenueGp += 16;
        procurementCostGp += 5;
      } else if (activeMode === 'artisan_smithy_alchemy_workshop' && hasArtisan) {
        itemsSoldCount += 1;
        grossRevenueGp += 18;
        procurementCostGp += 6;
      } else if (activeMode === 'subterranean_lantern_waystation') {
        mealsServedCount += 1;
        grossRevenueGp += 12;
        procurementCostGp += 4;
      }
    }

    for (const rack of racksWithStock) {
      this.interior._rebuildRackDisplayMeshes(rack);
    }

    // Guard prevents petty pilferage (without a guard in busy inns, 0~3 GP minor loss at night)
    const pilferageLossGp = !hasGuard && grossRevenueGp > 60 ? 3 : 0;
    grossRevenueGp = Math.max(0, Math.min(PREMISES_DAILY_REVENUE_SOFT_CAP_GP, grossRevenueGp - pilferageLossGp));

    // Wages & procurement deducted cleanly, then clamped to strict non-inflation daily net profit band (12 ~ 135 GP when actively operating)
    const rawNetBeforeRentGp = grossRevenueGp - procurementCostGp - totalDailyWagesGp;
    const isActivelyOperating =
      itemsSoldCount > 0 ||
      mealsServedCount > 0 ||
      hasCook ||
      hasArtisan ||
      hasShopkeeper ||
      hasTailorFlorist;
    const netBeforeRentGp = isActivelyOperating
      ? clampNum(
          rawNetBeforeRentGp,
          PREMISES_DAILY_NET_PROFIT_MIN_ACTIVE_GP,
          PREMISES_DAILY_NET_PROFIT_MAX_CAP_GP
        )
      : clampNum(rawNetBeforeRentGp, -totalDailyWagesGp, PREMISES_DAILY_NET_PROFIT_MAX_CAP_GP);
    const depositedToStrongboxGp = Math.max(0, netBeforeRentGp);
    const ownerOutOfPocketWageTopUpGp = netBeforeRentGp < 0 ? Math.abs(netBeforeRentGp) : 0;

    if (leaseState && typeof leaseState === 'object') {
      leaseState.strongboxPendingGoldGp = Math.max(
        0,
        Number(leaseState.strongboxPendingGoldGp || 0) + depositedToStrongboxGp
      );
    }

    return {
      dayIndex,
      isResidentialOnly: false,
      customersVisited,
      buyingCustomers,
      itemsSoldCount,
      mealsServedCount,
      grossRevenueGp,
      procurementCostGp,
      staffWagesPaidGp: totalDailyWagesGp,
      pilferageLossGp,
      depositedToStrongboxGp,
      ownerOutOfPocketWageTopUpGp,
      netDailyOperatingProfitGp: netBeforeRentGp,
      archetypeMode: activeMode,
      structuralState: this.interior.structuralState,
      rainShelterActive: ratings.rainShelterVolumeActive,
      bardLuteEncoreActive: hasBard,
      tablewareVesselsServedOnTables,
      crushedOreBatchesToday,
      dyedGarmentsOrBouquetsPrepared,
      blindShrimpSoupBowlsPrepared,
    };
  }

  serializeStaffRoster() {
    return {
      staff: Array.from(this.staffRoster.values()).map((s) => ({ ...s })),
      unlockedSpecialties: Array.from(this.unlockedSpecialties.values()).map((sp) => ({ ...sp })),
    };
  }

  restoreStaffRoster(data = {}) {
    for (const sid of Array.from(this.staffRoster.keys())) {
      this.dismissStaff(sid);
    }
    this.unlockedSpecialties.clear();
    for (const sp of data.unlockedSpecialties || []) {
      this.unlockedSpecialties.set(sp.itemId, { ...sp });
    }
    for (const s of data.staff || []) {
      this.staffRoster.set(s.staffId, { ...s });
      this._ensureStaffRig3D(s);
    }
    this.updateShopFloorActors3D(0.05, 11.0);
  }

  dispose() {
    for (const sid of Array.from(this.staffRoster.keys())) {
      this.dismissStaff(sid);
    }
    for (const rig of this._customerRigs3D.values()) {
      if (rig.parent) rig.parent.remove(rig);
      disposeVoxelGroupGeometries(rig);
    }
    this._customerRigs3D.clear();
    this.activeWalkInCustomers.length = 0;
  }
}

/* ============================================================================
 * 9. Master Orchestrator: `LeasablePremisesAndShopkeepingManager3D`
 * ========================================================================== */

export class LeasablePremisesAndShopkeepingManager3D {
  constructor(options = {}) {
    this.scene = options.scene || null;
    this.buildingPhysics = options.buildingPhysics || null;
    this.interactionSockets = options.interactionSockets || null;
    this.economyLedger = options.economyLedger || null;
    this.inventoryService = options.inventoryService || null;
    this.transactionCoordinator = options.transactionCoordinator || null;
    this.defaultOwnerActorId = String(options.defaultOwnerActorId || 'player');
    this.worldId = isExactStaffIdentityId(options.worldId) ? options.worldId : null;
    this._residentProfessions = options.residentProfessions || null;
    this._professionsEnabled = options.professionsEnabled === true;
    this._opSeq = 1;

    this.exteriorHubsGroup = new THREE.Group();
    this.exteriorHubsGroup.name = 'v19_leasable_premises_exterior_hubs';
    this.activeInteriorsGroup = new THREE.Group();
    this.activeInteriorsGroup.name = 'v19_leased_premises_interiors';

    if (this.scene) {
      this.scene.add(this.exteriorHubsGroup);
      this.scene.add(this.activeInteriorsGroup);
    }

    this.leaseContracts = new Map();
    this.interiorBuilders = new Map();
    this.staffDirectors = new Map();
    this.exteriorSignMeshes = new Map();

    this._initAllExteriorSignboardsAndStewards3D();
    this._syncAllPremisesPortalsInPhysics();
  }

  attachRuntimeServices(services = {}) {
    if (services.buildingPhysics) this.buildingPhysics = services.buildingPhysics;
    if (services.interactionSockets) this.interactionSockets = services.interactionSockets;
    if (services.economyLedger) this.economyLedger = services.economyLedger;
    if (services.inventoryService) this.inventoryService = services.inventoryService;
    if (services.transactionCoordinator) this.transactionCoordinator = services.transactionCoordinator;
    if (isExactStaffIdentityId(services.worldId)) this.worldId = services.worldId;
    if (services.residentProfessions) this._residentProfessions = services.residentProfessions;
    if (typeof services.professionsEnabled === 'boolean') {
      this._professionsEnabled = services.professionsEnabled;
    }
    for (const director of this.staffDirectors.values()) {
      if (this.worldId) director.worldId = this.worldId;
      if (this._residentProfessions) director._residentProfessions = this._residentProfessions;
      if (typeof services.professionsEnabled === 'boolean') {
        director._professionsEnabled = this._professionsEnabled;
      }
    }
    this._syncAllPremisesPortalsInPhysics();
    for (const [premisesId, builder] of this.interiorBuilders.entries()) {
      const leased = Boolean(this.leaseContracts.get(premisesId)?.active);
      builder.attachPhysicsAndSockets({
        buildingPhysics: this.buildingPhysics,
        interactionSockets: this.interactionSockets,
        initialDoorState: leased ? 'open' : 'locked',
      });
    }
    return this;
  }

  getPremisesBuildingId(premisesId) {
    return `premises_building:${premisesId}`;
  }

  getPremisesPortalId(premisesId) {
    return `premises_building:${premisesId}:portal:front`;
  }

  _syncAllPremisesPortalsInPhysics() {
    if (!this.buildingPhysics || typeof this.buildingPhysics.registerBuilding !== 'function') return;
    const wallThicknessM = 0.25;
    for (const prem of LEASABLE_PREMISES_LIST) {
      const bId = this.getPremisesBuildingId(prem.id);
      const pId = this.getPremisesPortalId(prem.id);
      const isLeased = Boolean(this.leaseContracts.get(prem.id)?.active);
      if (!this.buildingPhysics.getBuilding(bId)) {
        this.buildingPhysics.registerBuilding({
          buildingId: bId,
          position: {
            x: prem.worldPos.x,
            y: prem.worldPos.y,
            z: prem.worldPos.z - prem.interiorDimensionsM.depthM,
          },
          yawRad: 0,
          localMinX: -wallThicknessM,
          localMaxX: prem.interiorDimensionsM.widthM + wallThicknessM,
          localMinZ: -wallThicknessM,
          localMaxZ: prem.interiorDimensionsM.depthM + wallThicknessM,
          wallThicknessM,
          groundFloorLocalY: 0,
          stories: 1,
          storyHeightM: clampNum(prem.interiorDimensionsM.ceilingHeightM, 2.65, 3.6),
          heightM: Math.max(4.2, prem.interiorDimensionsM.ceilingHeightM + 0.8),
          isPublicBuilding: true,
          furniture: [],
          doorways: [
            {
              id: pId,
              side: '+z',
              floorId: 0,
              isPublicEntrance: true,
              entranceKind: 'double',
              clearWidth: 1.7,
              clearHeight: 2.35,
              doorState: isLeased ? 'open' : 'locked',
              offsetAlongWall: prem.doorLocalPos.x - prem.interiorDimensionsM.widthM * 0.5,
            },
          ],
        });
      }
    }
  }

  _initAllExteriorSignboardsAndStewards3D() {
    for (const prem of LEASABLE_PREMISES_LIST) {
      this._refreshExteriorHub3D(prem.id);
    }
  }

  _refreshExteriorHub3D(premisesId) {
    const prem = LEASABLE_PREMISES_CATALOG[premisesId];
    if (!prem) return null;
    const oldMesh = this.exteriorSignMeshes.get(premisesId);
    if (oldMesh) {
      this.exteriorHubsGroup.remove(oldMesh);
      disposeVoxelGroupGeometries(oldMesh);
    }
    const contract = this.leaseContracts.get(premisesId) || null;
    const hub3D = buildExteriorLeaseSignAndSteward3D(prem, contract);
    this.exteriorHubsGroup.add(hub3D);
    this.exteriorSignMeshes.set(premisesId, hub3D);
    return hub3D;
  }

  _ensureInteriorAndStaffDirector(premisesId) {
    let builder = this.interiorBuilders.get(premisesId);
    if (!builder) {
      const prem = LEASABLE_PREMISES_CATALOG[premisesId];
      const contract = this.leaseContracts.get(premisesId);
      builder = new PremisesInteriorBuilder3D(prem, {
        structuralState: contract?.structuralState,
        worldOrigin: { x: prem.worldPos.x, y: prem.worldPos.y, z: prem.worldPos.z - prem.interiorDimensionsM.depthM },
        buildingId: this.getPremisesBuildingId(premisesId),
        portalId: this.getPremisesPortalId(premisesId),
        buildingPhysics: this.buildingPhysics,
        interactionSockets: this.interactionSockets,
        initialDoorState: contract?.active ? (contract.doorState || 'open') : 'locked',
      });
      this.interiorBuilders.set(premisesId, builder);
      this.activeInteriorsGroup.add(builder.rootGroup);
    }
    let director = this.staffDirectors.get(premisesId);
    if (!director) {
      director = new PremisesStaffAndCustomerDirector(premisesId, builder, {
        worldId: this.worldId,
        residentProfessions: this._residentProfessions,
        professionsEnabled: this._professionsEnabled,
      });
      this.staffDirectors.set(premisesId, director);
    }
    return { builder, director };
  }

  /**
   * Strictly On-Site Lease Signing (`signLeaseAtPremises`):
   * Player MUST physically stand within 6.5m of the premises doorway signboard & property steward.
   */
  signLeaseAtPremises(premisesId, actorContext = {}, leaseOptions = {}) {
    const prem = LEASABLE_PREMISES_CATALOG[premisesId];
    if (!prem) {
      return { ok: false, reason: 'UNKNOWN_PREMISES_ID', premisesId };
    }

    const prox = prem.evaluateOnSiteProximity(actorContext, PREMISES_ON_SITE_INTERACTION_RADIUS_M);
    if (!prox.onSite) {
      return {
        ...prox,
        ok: false,
        reason: 'MUST_INTERACT_ON_SITE_AT_PREMISES_DOOR',
        proximityReason: prox.reason,
        premisesId,
      };
    }

    const existing = this.leaseContracts.get(premisesId);
    if (existing && existing.active) {
      return { ok: false, reason: 'PREMISES_ALREADY_LEASED', premisesId };
    }

    const weeksPrepaid = clampNum(Math.round(Number(leaseOptions.weeksPrepaid ?? 1)), 1, 8);
    const totalDueNowGp = prem.weeklyRentGp * weeksPrepaid + prem.securityDepositGp;
    const ownerActorId = String(
      actorContext?.actorId || leaseOptions.actorId || this.defaultOwnerActorId
    );
    const useAuthoritativeLedger =
      Boolean(this.economyLedger) && leaseOptions.skipLedgerDebit !== true;

    let ledgerSavepoint = null;
    let ledgerTx = null;
    let currentGold = Number(
      actorContext?.partyGoldGp ?? actorContext?.gold ?? actorContext?.goldGp ?? Infinity
    );

    if (useAuthoritativeLedger) {
      currentGold = this.economyLedger.getBalanceGp(ownerActorId);
      if (currentGold < totalDueNowGp) {
        return {
          ok: false,
          code: 'INSUFFICIENT_FUNDS',
          reason: 'INSUFFICIENT_GOLD_FOR_LEASE_AND_DEPOSIT',
          requiredGoldGp: totalDueNowGp,
          availableGoldGp: currentGold,
        };
      }
      ledgerSavepoint = this.economyLedger.createSavepoint();
      const cmdId = String(
        leaseOptions.commandId || `cmd_lease_${premisesId}_${this._opSeq++}`
      );
      ledgerTx = this.economyLedger.transact({
        commandId: cmdId,
        actorId: ownerActorId,
        counterpartyId: prem.propertyStewardNpc.stewardId,
        kind: 'lease_rent',
        deltaGp: -totalDueNowGp,
        expectedRevision: leaseOptions.expectedRevision,
        reason: `Lease contract and deposit for ${prem.id}`,
        metadata: {
          premisesId,
          weeklyRentGp: prem.weeklyRentGp,
          securityDepositGp: prem.securityDepositGp,
          weeksPrepaid,
        },
      });
      if (!ledgerTx.ok) {
        return {
          ok: false,
          code: ledgerTx.code,
          reason: ledgerTx.code === 'INSUFFICIENT_FUNDS'
            ? 'INSUFFICIENT_GOLD_FOR_LEASE_AND_DEPOSIT'
            : ledgerTx.reason,
          requiredGoldGp: totalDueNowGp,
          availableGoldGp: this.economyLedger.getBalanceGp(ownerActorId),
        };
      }
    } else if (currentGold < totalDueNowGp) {
      return {
        ok: false,
        code: 'INSUFFICIENT_FUNDS',
        reason: 'INSUFFICIENT_GOLD_FOR_LEASE_AND_DEPOSIT',
        requiredGoldGp: totalDueNowGp,
        availableGoldGp: currentGold,
      };
    }

    const customTitle = assertCleanTextInvariant(
      leaseOptions.customSignboardTitleZh ||
        leaseOptions.businessNameZh ||
        `${actorContext.heroNameZh || '旅人'}的${prem.nameZh}`
    );

    const initialStructureState =
      leaseOptions.structuralState ||
      (leaseOptions.startAsRamshackleShanty === true || prem.weeklyRentGp <= 85
        ? PREMISES_STRUCTURAL_STATES.RAMSHACKLE_SHANTY
        : PREMISES_STRUCTURAL_STATES.WEATHERPROOF_TILED_SHOPFRONT);

    const defaultArchetypeMode =
      leaseOptions.archetypeMode ||
      (prem.usageCategory === 'residential_sanctuary'
        ? 'cozy_homestead_residence'
        : prem.usageCategory === 'artisan_smithy' || prem.usageCategory === 'alchemy_apothecary'
          ? 'artisan_smithy_alchemy_workshop'
          : prem.usageCategory === 'subterranean_outpost'
            ? 'subterranean_lantern_waystation'
            : 'bustling_tavern_restaurant');

    const contract = {
      premisesId,
      active: true,
      customSignboardTitleZh: customTitle,
      structuralState: initialStructureState,
      archetypeMode: defaultArchetypeMode,
      ownerActorId,
      doorState: 'open',
      ownerPeerId: String(actorContext?.peerId || leaseOptions.ownerPeerId || 'local_host'),
      coopAuthorizedPeers: Array.from(
        new Set([
          String(actorContext?.peerId || leaseOptions.ownerPeerId || 'local_host'),
          ...(Array.isArray(leaseOptions.coopAuthorizedPeers) ? leaseOptions.coopAuthorizedPeers.map(String) : []),
        ])
      ),
      weeklyRentGp: prem.weeklyRentGp,
      securityDepositGp: prem.securityDepositGp,
      remainingPaidDays: weeksPrepaid * 7,
      totalDaysOperated: 0,
      strongboxPendingGoldGp: 0,
      cumulativeGrossRevenueGp: 0,
      cumulativeWagesPaidGp: 0,
      cumulativeRentPaidGp: prem.weeklyRentGp * weeksPrepaid,
      ledgerHistory: [],
    };
    try {
      this.leaseContracts.set(premisesId, contract);
      const { builder, director } = this._ensureInteriorAndStaffDirector(premisesId);
      builder.setPortalDoorState('open');
      this._refreshExteriorHub3D(premisesId);

      const remainingGoldGp = ledgerTx
        ? ledgerTx.balanceAfterGp
        : Number.isFinite(currentGold)
          ? currentGold - totalDueNowGp
          : null;
      if (actorContext && typeof actorContext === 'object') {
        if (typeof actorContext.gold === 'number') actorContext.gold = remainingGoldGp;
        if (typeof actorContext.goldGp === 'number') actorContext.goldGp = remainingGoldGp;
      }

      return {
        ok: true,
        premisesId,
        ownerActorId,
        doorState: 'open',
        transactionId: ledgerTx?.transactionId || null,
        premisesNameZh: prem.nameZh,
        stewardNameZh: prem.propertyStewardNpc.nameZh,
        customSignboardTitleZh: customTitle,
        weeklyRentGp: prem.weeklyRentGp,
        securityDepositGp: prem.securityDepositGp,
        goldPaidNowGp: totalDueNowGp,
        totalUpfrontPaidGp: totalDueNowGp,
        remainingGoldGp,
        remainingPaidDays: contract.remainingPaidDays,
        interiorDimensionsM: { ...prem.interiorDimensionsM },
        interiorBuilderReady: Boolean(builder && director),
      };
    } catch (err) {
      this.leaseContracts.delete(premisesId);
      if (ledgerSavepoint && this.economyLedger) {
        this.economyLedger.rollbackToSavepoint(ledgerSavepoint);
      }
      throw err;
    }
  }

  renamePremisesSignboardAtDoor(premisesId, newSignboardTitleZh, actorContext = {}) {
    const prem = LEASABLE_PREMISES_CATALOG[premisesId];
    const contract = this.leaseContracts.get(premisesId);
    if (!prem || !contract?.active) {
      return { ok: false, reason: 'PREMISES_NOT_ACTIVE_LEASE', premisesId };
    }
    const prox = prem.evaluateOnSiteProximity(actorContext, PREMISES_ON_SITE_INTERACTION_RADIUS_M);
    if (!prox.onSite) {
      return { ...prox, ok: false, reason: 'MUST_INTERACT_ON_SITE_AT_PREMISES_DOOR', proximityReason: prox.reason, premisesId };
    }
    contract.customSignboardTitleZh = assertCleanTextInvariant(newSignboardTitleZh || prem.nameZh);
    this._refreshExteriorHub3D(premisesId);
    return {
      ok: true,
      premisesId,
      customSignboardTitleZh: contract.customSignboardTitleZh,
    };
  }

  payWeeklyRentAtPremises(premisesId, actorContext = {}, weeksToPay = 1) {
    const prem = LEASABLE_PREMISES_CATALOG[premisesId];
    const contract = this.leaseContracts.get(premisesId);
    if (!prem || !contract?.active) {
      return { ok: false, reason: 'PREMISES_NOT_ACTIVE_LEASE', premisesId };
    }
    const prox = prem.evaluateOnSiteProximity(actorContext, PREMISES_ON_SITE_INTERACTION_RADIUS_M);
    if (!prox.onSite) {
      return { ...prox, ok: false, reason: 'MUST_INTERACT_ON_SITE_AT_PREMISES_DOOR', proximityReason: prox.reason, premisesId };
    }
    const weeks = clampNum(Math.round(Number(weeksToPay) || 1), 1, 8);
    const rentCostGp = prem.weeklyRentGp * weeks;
    const currentGold = Number(actorContext.partyGoldGp ?? actorContext.gold ?? Infinity);
    if (currentGold < rentCostGp) {
      return { ok: false, reason: 'INSUFFICIENT_GOLD_FOR_RENT', requiredGoldGp: rentCostGp };
    }
    if (typeof actorContext.gold === 'number') {
      actorContext.gold -= rentCostGp;
    }
    contract.remainingPaidDays += weeks * 7;
    contract.cumulativeRentPaidGp += rentCostGp;
    return {
      ok: true,
      premisesId,
      rentPaidGp: rentCostGp,
      remainingPaidDays: contract.remainingPaidDays,
    };
  }

  terminateLeaseAtPremises(premisesId, actorContext = {}) {
    const prem = LEASABLE_PREMISES_CATALOG[premisesId];
    const contract = this.leaseContracts.get(premisesId);
    if (!prem || !contract?.active) {
      return { ok: false, reason: 'PREMISES_NOT_ACTIVE_LEASE', premisesId };
    }
    const prox = prem.evaluateOnSiteProximity(actorContext, PREMISES_ON_SITE_INTERACTION_RADIUS_M);
    if (!prox.onSite) {
      return { ...prox, ok: false, reason: 'MUST_INTERACT_ON_SITE_AT_PREMISES_DOOR', proximityReason: prox.reason, premisesId };
    }

    const payoutGp = contract.securityDepositGp + contract.strongboxPendingGoldGp;
    const ownerActorId = String(actorContext?.actorId || contract.ownerActorId || this.defaultOwnerActorId);
    let ledgerTx = null;
    if (this.economyLedger && actorContext?.skipLedgerCredit !== true && payoutGp > 0) {
      ledgerTx = this.economyLedger.transact({
        commandId: String(actorContext?.commandId || `cmd_terminate_lease_${premisesId}_${this._opSeq++}`),
        actorId: ownerActorId,
        counterpartyId: prem.propertyStewardNpc.stewardId,
        kind: 'refund',
        deltaGp: payoutGp,
        reason: `Lease deposit refund and strongbox payout for ${premisesId}`,
      });
    }
    contract.strongboxPendingGoldGp = 0;
    contract.active = false;
    if (typeof actorContext.gold === 'number') {
      actorContext.gold += payoutGp;
    }

    const director = this.staffDirectors.get(premisesId);
    director?.dispose();
    this.staffDirectors.delete(premisesId);

    const builder = this.interiorBuilders.get(premisesId);
    if (builder) {
      this.activeInteriorsGroup.remove(builder.rootGroup);
      builder.dispose();
      this.interiorBuilders.delete(premisesId);
    }
    this._syncAllPremisesPortalsInPhysics();
    if (this.buildingPhysics && typeof this.buildingPhysics.setPortalState === 'function') {
      this.buildingPhysics.setPortalState(this.getPremisesPortalId(premisesId), 'locked');
    }

    this.leaseContracts.delete(premisesId);
    this._refreshExteriorHub3D(premisesId);

    return {
      ok: true,
      premisesId,
      doorState: 'locked',
      transactionId: ledgerTx?.transactionId || null,
      refundedDepositAndStrongboxGp: payoutGp,
    };
  }

  /**
   * Physical Ironbound Strongbox Collection (`collectStrongboxProceedsAtPremises`):
   * Player must physically return to the shop to open the strongbox and withdraw accumulated revenue!
   */
  collectStrongboxProceedsAtPremises(premisesId, actorContext = {}) {
    const prem = LEASABLE_PREMISES_CATALOG[premisesId];
    const contract = this.leaseContracts.get(premisesId);
    if (!prem || !contract?.active) {
      return { ok: false, reason: 'PREMISES_NOT_ACTIVE_LEASE', premisesId };
    }

    const builder = this.interiorBuilders.get(premisesId);
    const localBox = builder ? builder.findStrongboxLocalAnchor() : { x: 0, z: 0 };
    const worldBoxPos = {
      x: prem.worldPos.x + (localBox.x - prem.interiorDimensionsM.widthM * 0.5),
      z: prem.worldPos.z,
      floorNumber: prem.worldPos.floorNumber,
    };

    const pos = actorContext?.position || actorContext?.actorPos || actorContext;
    const actorFloor = Number(actorContext?.floorNumber ?? pos?.floorNumber ?? 0);
    const doorProx = prem.evaluateOnSiteProximity(actorContext, PREMISES_ON_SITE_INTERACTION_RADIUS_M + 6.0);
    const boxDist =
      pos && Number.isFinite(Number(pos.x))
        ? Math.hypot(Number(pos.x) - worldBoxPos.x, Number(pos.z) - worldBoxPos.z)
        : Infinity;

    if (actorFloor !== prem.worldPos.floorNumber || (!doorProx.onSite && boxDist > PREMISES_STRONGBOX_INTERACTION_RADIUS_M + 6.0)) {
      return {
        ok: false,
        reason: 'MUST_OPEN_IRON_STRONGBOX_IN_PERSON',
        premisesId,
        distanceM: Number(Math.min(doorProx.distanceM, boxDist).toFixed(3)),
      };
    }

    const withdrawnGoldGp = Number(contract.strongboxPendingGoldGp || 0);
    const ownerActorId = String(actorContext?.actorId || contract.ownerActorId || this.defaultOwnerActorId);
    let ledgerTx = null;
    if (this.economyLedger && actorContext?.skipLedgerCredit !== true && withdrawnGoldGp > 0) {
      ledgerTx = this.economyLedger.transact({
        commandId: String(actorContext?.commandId || `cmd_strongbox_${premisesId}_${this._opSeq++}`),
        actorId: ownerActorId,
        counterpartyId: `strongbox:${premisesId}`,
        kind: 'trade_sell',
        deltaGp: withdrawnGoldGp,
        reason: `Collected strongbox proceeds from ${premisesId}`,
      });
      if (!ledgerTx.ok) {
        return {
          ok: false,
          code: ledgerTx.code,
          reason: ledgerTx.reason,
          premisesId,
        };
      }
    }
    contract.strongboxPendingGoldGp = 0;
    if (typeof actorContext.gold === 'number') {
      actorContext.gold += withdrawnGoldGp;
    }

    return {
      ok: true,
      premisesId,
      transactionId: ledgerTx?.transactionId || null,
      interactKeyUsed: actorContext?.interactKey || 'F',
      withdrawnGoldGp,
      collectedGp: withdrawnGoldGp,
      remainingStrongboxGoldGp: 0,
      updatedActorGoldGp: ledgerTx
        ? ledgerTx.balanceAfterGp
        : typeof actorContext.gold === 'number'
          ? actorContext.gold
          : undefined,
    };
  }

  setPremisesDoorState(premisesId, doorState = 'open', actorContext = {}) {
    const contract = this.leaseContracts.get(premisesId);
    if (!contract?.active) {
      return { ok: false, code: 'PREMISES_NOT_LEASED', reason: 'PREMISES_NOT_LEASED', premisesId };
    }
    const requester = actorContext?.actorId ? String(actorContext.actorId) : null;
    if (
      requester &&
      contract.ownerActorId &&
      requester !== contract.ownerActorId &&
      !(contract.coopAuthorizedPeers || []).includes(requester)
    ) {
      return {
        ok: false,
        code: 'UNAUTHORIZED_DOOR_LOCK',
        reason: 'ONLY_LEASE_OWNER_CAN_OPERATE_DOOR_LOCK',
        premisesId,
      };
    }
    contract.doorState = doorState;
    const { builder } = this._ensureInteriorAndStaffDirector(premisesId);
    return builder.setPortalDoorState(doorState);
  }

  placeFurnishingInPremises(premisesId, archetypeId, gridXOrSpec, gridZ, rotationDeg = 0, actorContext = null) {
    const contract = this.leaseContracts.get(premisesId);
    if (!contract?.active) {
      return { ok: false, code: 'PREMISES_NOT_LEASED', reason: 'PREMISES_NOT_LEASED', premisesId };
    }
    const arch = resolvePremisesFurnishingArchetype(archetypeId);
    if (!arch) {
      return { ok: false, code: 'UNKNOWN_FURNISHING_ARCHETYPE', reason: 'UNKNOWN_FURNISHING_ARCHETYPE', archetypeId };
    }

    let resolvedX = gridXOrSpec;
    let resolvedZ = gridZ;
    let resolvedRot = rotationDeg;
    let resolvedCtx = actorContext;
    let placeOpts = {};
    if (gridXOrSpec && typeof gridXOrSpec === 'object') {
      resolvedX = gridXOrSpec.gridX ?? gridXOrSpec.x ?? 1.0;
      resolvedZ = gridXOrSpec.gridZ ?? gridXOrSpec.z ?? 1.0;
      resolvedRot = gridXOrSpec.rotationDeg ?? 0;
      resolvedCtx = gridXOrSpec.actorContext || actorContext;
      placeOpts = gridXOrSpec;
    } else if (actorContext && typeof actorContext === 'object') {
      placeOpts = actorContext;
    }

    const { builder } = this._ensureInteriorAndStaffDirector(premisesId);
    const preCheck = builder.validatePlacement(
      archetypeId,
      resolvedX,
      resolvedZ,
      resolvedRot,
      placeOpts.customPlacementId || null,
      placeOpts
    );
    if (!preCheck.ok) {
      return preCheck;
    }

    const ownerActorId = String(resolvedCtx?.actorId || contract.ownerActorId || this.defaultOwnerActorId);
    let ledgerSp = null;
    if (this.economyLedger && resolvedCtx?.skipLedgerDebit !== true) {
      ledgerSp = this.economyLedger.createSavepoint();
      const tx = this.economyLedger.transact({
        commandId: String(resolvedCtx?.commandId || `cmd_furnish_${premisesId}_${this._opSeq++}`),
        actorId: ownerActorId,
        counterpartyId: `guild_carpenter:${premisesId}`,
        kind: 'trade_buy',
        deltaGp: -arch.costGp,
        reason: `Purchased interior furnishing ${arch.id}`,
      });
      if (!tx.ok) {
        return {
          ok: false,
          code: tx.code,
          reason: 'INSUFFICIENT_GOLD_FOR_FURNISHING',
          requiredGoldGp: arch.costGp,
          availableGoldGp: this.economyLedger.getBalanceGp(ownerActorId),
        };
      }
    } else if (resolvedCtx && typeof resolvedCtx.gold === 'number') {
      if (resolvedCtx.gold < arch.costGp) {
        return {
          ok: false,
          code: 'INSUFFICIENT_FUNDS',
          reason: 'INSUFFICIENT_GOLD_FOR_FURNISHING',
          requiredGoldGp: arch.costGp,
        };
      }
    }

    const res = builder.placeFurnishing(archetypeId, resolvedX, resolvedZ, resolvedRot, placeOpts);
    if (!res.ok) {
      if (ledgerSp && this.economyLedger) {
        this.economyLedger.rollbackToSavepoint(ledgerSp);
      }
      return res;
    }
    if (!this.economyLedger && resolvedCtx && typeof resolvedCtx.gold === 'number') {
      resolvedCtx.gold -= arch.costGp;
    }
    return res;
  }

  demolishFurnishingInPremises(premisesId, placementId, actorContext = null) {
    const builder = this.interiorBuilders.get(premisesId);
    if (!builder) return { ok: false, reason: 'PREMISES_NOT_INITIALIZED', premisesId };
    const res = builder.demolishFurnishing(placementId);
    if (!res.ok) return res;

    const contract = this.leaseContracts.get(premisesId);
    const ownerActorId = String(actorContext?.actorId || contract?.ownerActorId || this.defaultOwnerActorId);
    if (this.economyLedger && actorContext?.skipLedgerCredit !== true && res.refundGp > 0) {
      this.economyLedger.transact({
        commandId: String(actorContext?.commandId || `cmd_demolish_${premisesId}_${this._opSeq++}`),
        actorId: ownerActorId,
        counterpartyId: `guild_carpenter:${premisesId}`,
        kind: 'refund',
        deltaGp: res.refundGp,
        reason: `Demolished furnishing ${placementId}`,
      });
    } else if (actorContext && typeof actorContext.gold === 'number') {
      actorContext.gold += res.refundGp;
    }
    return res;
  }

  undoLastFurnishingInPremises(premisesId, actorContext = null) {
    const builder = this.interiorBuilders.get(premisesId);
    if (!builder) return { ok: false, code: 'PREMISES_NOT_INITIALIZED', reason: 'PREMISES_NOT_INITIALIZED', premisesId };
    const res = builder.undoLastPlacement();
    if (!res.ok) return res;

    const fullRefundGp = Number(res.costGp ?? res.refundGp ?? 0);
    const contract = this.leaseContracts.get(premisesId);
    const ownerActorId = String(actorContext?.actorId || contract?.ownerActorId || this.defaultOwnerActorId);
    if (this.economyLedger && actorContext?.skipLedgerCredit !== true && fullRefundGp > 0) {
      this.economyLedger.transact({
        commandId: String(actorContext?.commandId || `cmd_undo_furnish_${premisesId}_${this._opSeq++}`),
        actorId: ownerActorId,
        counterpartyId: `guild_carpenter:${premisesId}`,
        kind: 'refund',
        deltaGp: fullRefundGp,
        reason: `Undid furnishing placement ${res.undonePlacementId}`,
      });
    } else if (actorContext && typeof actorContext.gold === 'number') {
      actorContext.gold += fullRefundGp;
    }
    return { ...res, refundedCostGp: fullRefundGp };
  }

  stockMerchandiseInPremises(premisesId, placementIdOrSpec, itemSpec = {}) {
    const builder = this.interiorBuilders.get(premisesId);
    if (!builder) return { ok: false, code: 'PREMISES_NOT_INITIALIZED', reason: 'PREMISES_NOT_INITIALIZED', premisesId };

    let targetPlacementId = placementIdOrSpec;
    let spec = itemSpec;
    if (placementIdOrSpec && typeof placementIdOrSpec === 'object') {
      spec = placementIdOrSpec;
      targetPlacementId = spec.placementId || null;
      if (!targetPlacementId) {
        for (const rec of builder.placements.values()) {
          const arch = resolvePremisesFurnishingArchetype(rec.archetypeId);
          if (arch && arch.displaySlots.length > 0) {
            targetPlacementId = rec.placementId;
            break;
          }
        }
      }
    }
    if (!targetPlacementId) {
      return { ok: false, code: 'NO_DISPLAY_RACK_AVAILABLE', reason: 'RACK_PLACEMENT_NOT_FOUND', premisesId };
    }

    const contract = this.leaseContracts.get(premisesId);
    const ownerActorId = String(spec?.actorId || contract?.ownerActorId || this.defaultOwnerActorId);
    const useAuthoritativeInventory =
      Boolean(this.inventoryService) && spec?.skipInventoryDeduction !== true;

    let invSavepoint = null;
    if (useAuthoritativeInventory) {
      const reqItemId = String(spec.itemId || '').trim();
      const reqQty = clampNum(Math.round(Number(spec.quantity ?? 1)), 1, 99);
      if (!reqItemId || !this.inventoryService.hasItem(ownerActorId, reqItemId, reqQty)) {
        return {
          ok: false,
          code: 'INSUFFICIENT_ITEMS',
          reason: 'INSUFFICIENT_INVENTORY_ITEMS_TO_STOCK_SHELF',
          actorId: ownerActorId,
          itemId: reqItemId,
          requiredQuantity: reqQty,
        };
      }
      const shelfActorId = `premises_shelf:${premisesId}`;
      if (!this.inventoryService.hasActor(shelfActorId)) {
        this.inventoryService.configureActor(shelfActorId, { maxSlots: 96, maxWeightKg: 5000 });
      }
      invSavepoint = this.inventoryService.createSavepoint();
      const xfer = this.inventoryService.transfer({
        fromActorId: ownerActorId,
        toActorId: shelfActorId,
        items: [{ itemId: reqItemId, quantity: reqQty }],
      });
      if (!xfer.ok) {
        this.inventoryService.rollbackToSavepoint(invSavepoint);
        return { ok: false, code: xfer.code, reason: xfer.reason };
      }
    }

    const stocked = builder.stockMerchandiseOnRack(targetPlacementId, spec);
    if (!stocked.ok && invSavepoint && this.inventoryService) {
      this.inventoryService.rollbackToSavepoint(invSavepoint);
    }
    return stocked;
  }

  findStaffByResidentId(residentId, worldId = null) {
    if (!isExactStaffIdentityId(residentId)) return null;
    const expectedWorld = isExactStaffIdentityId(worldId) ? worldId : this.worldId;
    const premisesIds = Array.from(this.staffDirectors.keys()).sort();
    for (let i = 0; i < premisesIds.length; i += 1) {
      const director = this.staffDirectors.get(premisesIds[i]);
      const found = director?.findStaffByResidentId?.(residentId, expectedWorld) ?? null;
      if (found) return found;
    }
    return null;
  }

  /**
   * Read-only staff post match without creating 3D interiors, rigs, or lease mutations.
   */
  evaluateStaffCandidateForPremises(premisesId, roleId, candidate, options = {}) {
    const prem = LEASABLE_PREMISES_CATALOG[premisesId];
    if (!prem) {
      return Object.freeze({
        ok: false,
        eligible: false,
        reason: 'UNKNOWN_PREMISES_ID',
        reasons: Object.freeze(['UNKNOWN_PREMISES_ID']),
        premisesId,
        autoHired: false,
        contractSigned: false,
        grantsCraftSkill: false,
        readOnly: true,
      });
    }
    const enabled =
      options?.enabled !== undefined ? options.enabled === true : this._professionsEnabled;
    const safeRoleId = isExactStaffIdentityId(roleId) ? roleId : null;
    if (!enabled) {
      return Object.freeze({
        ok: false,
        eligible: false,
        reason: 'professions_disabled',
        reasons: Object.freeze(['professions_disabled']),
        roleId: safeRoleId,
        premisesId,
        slotAvailable: prem.maxStaffSlots > 0,
        autoHired: false,
        contractSigned: false,
        grantsCraftSkill: false,
        readOnly: true,
      });
    }
    const authority = options?.authority ?? 'solo';
    const inRoom = options?.inRoom === true;
    const reqWorldId = options?.worldId !== undefined ? options.worldId : this.worldId;
    let candResidentId = null;
    if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) {
      const desc = Object.getOwnPropertyDescriptor(candidate, 'residentId');
      if (desc && Object.prototype.hasOwnProperty.call(desc, 'value') && isExactStaffIdentityId(desc.value)) {
        candResidentId = desc.value;
      }
    }
    if (authority !== 'guest' && !inRoom && candResidentId) {
      const existing = this.findStaffByResidentId(candResidentId, reqWorldId);
      if (existing && existing.premisesId !== premisesId) {
        return Object.freeze({
          ok: true,
          eligible: false,
          reason: 'already_employed_elsewhere',
          reasons: Object.freeze(['already_employed_elsewhere']),
          roleId: safeRoleId,
          premisesId,
          residentId: candResidentId,
          occupiedPremisesId: existing.premisesId,
          autoHired: false,
          contractSigned: false,
          grantsCraftSkill: false,
          readOnly: true,
        });
      }
    }
    const director = this.staffDirectors.get(premisesId);
    if (director) {
      return director.evaluateStaffCandidate(roleId, candidate, {
        ...options,
        enabled: true,
        ...(reqWorldId !== undefined ? { worldId: reqWorldId } : null),
      });
    }
    const rp =
      this._residentProfessions && typeof this._residentProfessions.matchStaffRole === 'function'
        ? this._residentProfessions
        : (this._residentProfessions = createResidentProfessions(
            this.worldId ? { worldId: this.worldId } : {}
          ));
    const res = rp.matchStaffRole({
      enabled: true,
      authority: options?.authority ?? 'solo',
      inRoom: options?.inRoom === true,
      ...(reqWorldId !== undefined && reqWorldId !== null ? { worldId: reqWorldId } : null),
      roleId,
      premisesId,
      candidate,
      requireOnDuty: options?.requireOnDuty !== false,
      requireWorkplaceSlot: options?.requireWorkplaceSlot === true,
      ...(options?.observer !== undefined ? { observer: options.observer } : null),
    });
    return Object.freeze({
      ...res,
      premisesId,
      slotAvailable: prem.maxStaffSlots > 0,
      autoHired: false,
      contractSigned: false,
      grantsCraftSkill: false,
      readOnly: true,
    });
  }

  hireGuildStaffForPremises(premisesId, candidateIdOrRole, options = {}) {
    const contract = this.leaseContracts.get(premisesId);
    if (!contract?.active) return { ok: false, reason: 'PREMISES_NOT_LEASED', premisesId };
    if (options.verifyProfession === true || options.residentCandidate) {
      const resId = isExactStaffIdentityId(options.residentId)
        ? options.residentId
        : isExactStaffIdentityId(options.residentCandidate?.residentId)
          ? options.residentCandidate.residentId
          : null;
      if (resId) {
        const existing = this.findStaffByResidentId(resId, options.worldId ?? this.worldId);
        if (existing && existing.premisesId !== premisesId) {
          return {
            ok: false,
            reason: 'RESIDENT_ALREADY_EMPLOYED_ELSEWHERE',
            residentId: resId,
            occupiedPremisesId: existing.premisesId,
          };
        }
      }
    }
    const { director } = this._ensureInteriorAndStaffDirector(premisesId);
    return director.hireGuildStaff(candidateIdOrRole, options);
  }

  inviteAcquaintanceNpcToPremises(premisesId, npcId, relationshipContext = {}) {
    const contract = this.leaseContracts.get(premisesId);
    if (!contract?.active) return { ok: false, accepted: false, reason: 'PREMISES_NOT_LEASED', premisesId };
    if (relationshipContext.verifyProfession === true || relationshipContext.residentCandidate) {
      const resId = isExactStaffIdentityId(relationshipContext.residentId)
        ? relationshipContext.residentId
        : isExactStaffIdentityId(relationshipContext.residentCandidate?.residentId)
          ? relationshipContext.residentCandidate.residentId
          : null;
      if (resId) {
        const existing = this.findStaffByResidentId(
          resId,
          relationshipContext.worldId ?? this.worldId
        );
        if (existing && existing.premisesId !== premisesId) {
          return {
            ok: false,
            accepted: false,
            reason: 'RESIDENT_ALREADY_EMPLOYED_ELSEWHERE',
            residentId: resId,
            occupiedPremisesId: existing.premisesId,
            npcId,
          };
        }
      }
    }
    const { director } = this._ensureInteriorAndStaffDirector(premisesId);
    return director.inviteAcquaintanceNpc(npcId, relationshipContext);
  }

  /**
   * Configures or dynamically re-specializes a leased premises into one of the 5 V19 business/living archetypes:
   * - cozy_homestead_residence
   * - bustling_tavern_restaurant
   * - artisan_smithy_alchemy_workshop
   * - silk_fashion_florist_boutique
   * - subterranean_lantern_waystation
   */
  configureLeasedPremisesArchetypeMode(premisesId, archetypeMode = 'auto', options = {}) {
    const prem = LEASABLE_PREMISES_CATALOG[premisesId];
    const contract = this.leaseContracts.get(premisesId);
    if (!prem || !contract?.active) {
      return { ok: false, reason: 'PREMISES_NOT_ACTIVE_LEASE', premisesId };
    }

    const { builder, director } = this._ensureInteriorAndStaffDirector(premisesId);
    const placedIds = new Set(Array.from(builder.placements.values()).map((p) => p.archetypeId));
    const hiredRoles = new Set(Array.from(director.staffRoster.values()).map((s) => s.roleId));

    let chosenModeId = String(archetypeMode || 'auto').trim();
    if (chosenModeId === 'auto' || !PREMISES_FIVE_ARCHETYPE_MODES_CATALOG[chosenModeId]) {
      let bestId = contract.archetypeMode || 'bustling_tavern_restaurant';
      let bestScore = -1;
      for (const mode of Object.values(PREMISES_FIVE_ARCHETYPE_MODES_CATALOG)) {
        let score = 0;
        for (const fid of mode.signatureFixtureIds) {
          if (placedIds.has(fid)) score += 3;
        }
        for (const rid of mode.recommendedStaffRoles) {
          if (hiredRoles.has(rid)) score += 2;
        }
        if (mode.id === 'subterranean_lantern_waystation' && prem.worldPos.floorNumber > 0) score += 5;
        if (score > bestScore) {
          bestScore = score;
          bestId = mode.id;
        }
      }
      chosenModeId = bestId;
    }

    const modeDef = PREMISES_FIVE_ARCHETYPE_MODES_CATALOG[chosenModeId];
    contract.archetypeMode = modeDef.id;
    director.archetypeMode = modeDef.id;

    if (options.customSignboardTitleZh) {
      contract.customSignboardTitleZh = assertCleanTextInvariant(options.customSignboardTitleZh);
    }
    this._refreshExteriorHub3D(premisesId);

    const matchedFixtures = modeDef.signatureFixtureIds.filter((fid) => placedIds.has(fid));
    const matchedStaffRoles = modeDef.recommendedStaffRoles.filter((rid) => hiredRoles.has(rid));
    if (modeDef.id === 'bustling_tavern_restaurant' || modeDef.id === 'subterranean_lantern_waystation') {
      director.serveTablewareDishesOnPlacedTables3D(contract.totalDaysOperated + 1);
    }

    return {
      ok: true,
      premisesId,
      archetypeMode: modeDef.id,
      archetypeNameZh: modeDef.nameZh,
      isCommercial: modeDef.isCommercial,
      matchedSignatureFixtures: matchedFixtures,
      matchedStaffRoles,
      synergyScore: matchedFixtures.length * 3 + matchedStaffRoles.length * 2,
      activeServedTablewareCount: director.activeServedTablewareCount,
      homesteadRestPreview:
        modeDef.id === 'cozy_homestead_residence' ? director.evaluateHomesteadRestState() : null,
      summaryZh: modeDef.summaryZh,
    };
  }

  /**
   * Renovates a leased ramshackle leaky-roof shanty ('ramshackle_shanty') into a clean, durable,
   * 100% weatherproof kiln-tiled brick-and-timber shopfront ('weatherproof_tiled_shopfront')
   * using raw timber logs/planks, cut ashlar stones, and kiln blue-grey roof tiles from the
   * town Timber & Stone Building Material Yard (or executed by a hired carpenter employee).
   */
  renovatePremisesStructureWithMaterials3D(premisesId, actorOrMaterials = {}, options = {}) {
    const prem = LEASABLE_PREMISES_CATALOG[premisesId];
    const contract = this.leaseContracts.get(premisesId);
    if (!prem || !contract?.active) {
      return { ok: false, reason: 'PREMISES_NOT_ACTIVE_LEASE', premisesId };
    }

    const { builder, director } = this._ensureInteriorAndStaffDirector(premisesId);
    if (builder.structuralState === PREMISES_STRUCTURAL_STATES.WEATHERPROOF_TILED_SHOPFRONT) {
      return {
        ok: true,
        alreadyRenovated: true,
        premisesId,
        structuralState: builder.structuralState,
        rainShelterVolume: builder.rainShelterVolume,
      };
    }

    const hasHiredCarpenter = Array.from(director.staffRoster.values()).some(
      (s) => s.roleId === 'carpenter' || s.roleId === 'artisan'
    );
    if (!hasHiredCarpenter && options.requireOnSite !== false && (actorOrMaterials?.position || actorOrMaterials?.actorPos)) {
      const prox = prem.evaluateOnSiteProximity(actorOrMaterials, PREMISES_ON_SITE_INTERACTION_RADIUS_M + 4.0);
      if (!prox.onSite) {
        return {
          ...prox,
          ok: false,
          reason: 'MUST_RENOVATE_ON_SITE_OR_HIRE_CARPENTER',
          premisesId,
        };
      }
    }

    const inv =
      actorOrMaterials?.materials ||
      actorOrMaterials?.inventory ||
      actorOrMaterials ||
      {};

    const readAvailable = (acceptedIds) => {
      let sum = 0;
      for (const k of acceptedIds) {
        if (typeof inv[k] === 'number' && inv[k] > 0) sum += inv[k];
      }
      if (Array.isArray(inv)) {
        for (const entry of inv) {
          if (entry && acceptedIds.includes(entry.id || entry.itemId)) {
            sum += Number(entry.quantity ?? entry.count ?? 1);
          }
        }
      }
      return sum;
    };

    const consumeFromInv = (acceptedIds, needed) => {
      let rem = needed;
      if (Array.isArray(inv)) {
        for (const entry of inv) {
          if (rem <= 0) break;
          if (entry && acceptedIds.includes(entry.id || entry.itemId)) {
            const q = Number(entry.quantity ?? entry.count ?? 0);
            const take = Math.min(rem, q);
            if ('quantity' in entry) entry.quantity -= take;
            else if ('count' in entry) entry.count -= take;
            rem -= take;
          }
        }
        return;
      }
      for (const k of acceptedIds) {
        if (rem <= 0) break;
        if (typeof inv[k] === 'number' && inv[k] > 0) {
          const take = Math.min(rem, inv[k]);
          inv[k] -= take;
          rem -= take;
        }
      }
    };

    const reqs = PREMISES_RENOVATION_MATERIAL_REQUIREMENTS;
    const missing = [];
    for (const [slotKey, spec] of Object.entries(reqs)) {
      const avail = readAvailable(spec.acceptedItemIds);
      if (avail < spec.requiredQty) {
        missing.push({
          materialGroup: slotKey,
          nameZh: spec.nameZh,
          requiredQty: spec.requiredQty,
          availableQty: avail,
        });
      }
    }

    if (missing.length > 0) {
      return {
        ok: false,
        reason: 'INSUFFICIENT_BUILDING_MATERIALS_FROM_YARD',
        premisesId,
        missingMaterials: missing,
      };
    }

    const consumedSummary = {};
    for (const [slotKey, spec] of Object.entries(reqs)) {
      consumeFromInv(spec.acceptedItemIds, spec.requiredQty);
      consumedSummary[slotKey] = spec.requiredQty;
    }

    const previousState = builder.structuralState;
    const shellRes = builder.rebuildArchitecturalShell3D(
      PREMISES_STRUCTURAL_STATES.WEATHERPROOF_TILED_SHOPFRONT
    );
    contract.structuralState = shellRes.structuralState;
    this._refreshExteriorHub3D(premisesId);

    return {
      ok: true,
      premisesId,
      previousStructuralState: previousState,
      structuralState: contract.structuralState,
      executedByCarpenterStaff: hasHiredCarpenter,
      consumedMaterials: consumedSummary,
      rainShelterVolumeActive: true,
      roofWeatherproofRatio: 1.0,
      rainShelterVolume: shellRes.rainShelterVolume,
      interiorRatings: builder.getInteriorRatings(),
    };
  }

  authorizeCoopBuilderPeer(premisesId, peerId) {
    const contract = this.leaseContracts.get(premisesId);
    if (!contract?.active) return { ok: false, reason: 'PREMISES_NOT_ACTIVE_LEASE', premisesId };
    const cleanPeer = String(peerId || '').trim();
    if (!cleanPeer) return { ok: false, reason: 'INVALID_PEER_ID' };
    if (!Array.isArray(contract.coopAuthorizedPeers)) {
      contract.coopAuthorizedPeers = [contract.ownerPeerId || 'local_host'];
    }
    if (!contract.coopAuthorizedPeers.includes(cleanPeer)) {
      contract.coopAuthorizedPeers.push(cleanPeer);
    }
    return {
      ok: true,
      premisesId,
      authorizedPeers: [...contract.coopAuthorizedPeers],
    };
  }

  /**
   * Applies a local or remote co-op teammate furnishing mutation with peer authorization,
   * 0.5m grid cell atomic locking, and slot-version conflict arbitration (0.00 m^2 overlap!).
   */
  applyRemoteCoopFurnishingMutation(mutationPacket = {}, options = {}) {
    const premisesId = String(mutationPacket.premisesId || options.premisesId || '');
    const contract = this.leaseContracts.get(premisesId);
    if (!contract?.active) {
      return { ok: false, accepted: false, reason: 'PREMISES_NOT_ACTIVE_LEASE', premisesId };
    }
    const peerId = String(mutationPacket.peerId || 'remote_peer');
    const allowedPeers = contract.coopAuthorizedPeers || [contract.ownerPeerId || 'local_host'];
    if (options.allowAnyRoomPeer !== true && !allowedPeers.includes(peerId)) {
      return {
        ok: false,
        accepted: false,
        conflictDetected: false,
        reason: 'UNAUTHORIZED_COOP_BUILDER_PEER',
        premisesId,
        peerId,
      };
    }

    const { builder } = this._ensureInteriorAndStaffDirector(premisesId);
    return builder.applyCoopFurnishingMutation(mutationPacket);
  }

  getCoopFurnishingSnapshot(premisesId) {
    const builder = this.interiorBuilders.get(premisesId);
    return builder ? builder.exportCoopFurnishingSnapshot() : null;
  }

  exportPremisesPlotLayoutDocument(premisesId, options = {}) {
    const prem = LEASABLE_PREMISES_CATALOG[premisesId];
    if (!prem) return null;
    const { builder, director } = this._ensureInteriorAndStaffDirector(premisesId);
    const contract = this.leaseContracts.get(premisesId);
    const signageAndMenu = {};
    if (contract?.customSignboardTitleZh) {
      signageAndMenu.signboardTextKey = assertCleanTextInvariant(contract.customSignboardTitleZh);
    }
    if (director && director.unlockedSpecialties?.size > 0) {
      signageAndMenu.menuRecipeIds = Array.from(director.unlockedSpecialties.keys());
    }
    if (contract?.archetypeMode) {
      signageAndMenu.themeId = String(contract.archetypeMode);
    }
    return builder.exportPlotLayoutDocument({
      ...options,
      signageAndMenu: Object.keys(signageAndMenu).length > 0 ? signageAndMenu : options.signageAndMenu,
    });
  }

  applyPlotLocalDesignToPremises(premisesId, plotDocOrBlueprint, options = {}) {
    const contract = this.leaseContracts.get(premisesId);
    if (!contract?.active) {
      return { ok: false, code: 'PREMISES_NOT_ACTIVE_LEASE', premisesId };
    }
    const { builder, director } = this._ensureInteriorAndStaffDirector(premisesId);
    const applied = builder.importPlotLayoutDocument(plotDocOrBlueprint, options);
    if (!applied.ok) return applied;

    const sm = plotDocOrBlueprint?.signageAndMenu;
    if (sm && typeof sm === 'object') {
      if (typeof sm.signboardTextKey === 'string' && sm.signboardTextKey.trim()) {
        contract.customSignboardTitleZh = assertCleanTextInvariant(sm.signboardTextKey.trim());
        this._refreshExteriorHub3D(premisesId);
      }
      if (typeof sm.themeId === 'string' && sm.themeId.trim() && director) {
        contract.archetypeMode = sm.themeId.trim();
        director.archetypeMode = sm.themeId.trim();
      }
    }
    return {
      ok: true,
      premisesId,
      restoredCount: applied.restoredCount,
      layoutRevision: applied.layoutRevision,
      pairwiseOverlapM2: applied.pairwiseOverlapM2,
    };
  }

  /**
   * Simulates `daysCount` days across all active leased premises, settling daily customers,
   * daily wages, iron strongbox deposits, and weekly rent deductions (deducted cleanly from
   * strongbox or prepaid days with zero exponential money-printing).
   */
  simulatePremisesDays(daysCount = 1, ownerWallet = null) {
    const days = clampNum(Math.round(Number(daysCount) || 1), 1, 30);
    const perPremisesReports = {};

    for (const [premisesId, contract] of this.leaseContracts.entries()) {
      if (!contract.active) continue;
      const prem = LEASABLE_PREMISES_CATALOG[premisesId];
      const { director } = this._ensureInteriorAndStaffDirector(premisesId);
      const dailyLogs = [];

      for (let d = 1; d <= days; d++) {
        contract.totalDaysOperated += 1;
        contract.remainingPaidDays -= 1;

        const dayReport = director.simulateSingleBusinessDay(contract.totalDaysOperated, contract);
        if (dayReport.ownerOutOfPocketWageTopUpGp > 0 && ownerWallet && typeof ownerWallet.gold === 'number') {
          ownerWallet.gold = Math.max(0, ownerWallet.gold - dayReport.ownerOutOfPocketWageTopUpGp);
        }

        let weeklyRentAutoSettledGp = 0;
        if (contract.remainingPaidDays <= 0) {
          // Settle next week's rent from strongbox proceeds or owner wallet
          const rentDue = prem.weeklyRentGp;
          if (contract.strongboxPendingGoldGp >= rentDue) {
            contract.strongboxPendingGoldGp -= rentDue;
            weeklyRentAutoSettledGp = rentDue;
            contract.remainingPaidDays += 7;
            contract.cumulativeRentPaidGp += rentDue;
          } else if (ownerWallet && typeof ownerWallet.gold === 'number' && ownerWallet.gold >= rentDue) {
            ownerWallet.gold -= rentDue;
            weeklyRentAutoSettledGp = rentDue;
            contract.remainingPaidDays += 7;
            contract.cumulativeRentPaidGp += rentDue;
          }
        }

        contract.cumulativeGrossRevenueGp += dayReport.grossRevenueGp;
        contract.cumulativeWagesPaidGp += dayReport.staffWagesPaidGp;
        const entry = {
          ...dayReport,
          weeklyRentAutoSettledGp,
          strongboxBalanceAfterDayGp: contract.strongboxPendingGoldGp,
          remainingPaidDays: contract.remainingPaidDays,
        };
        dailyLogs.push(entry);
        contract.ledgerHistory.push(entry);
        if (contract.ledgerHistory.length > 28) {
          contract.ledgerHistory.shift();
        }
      }

      perPremisesReports[premisesId] = {
        premisesId,
        customSignboardTitleZh: contract.customSignboardTitleZh,
        daysSimulated: days,
        strongboxPendingGoldGp: contract.strongboxPendingGoldGp,
        remainingPaidDays: contract.remainingPaidDays,
        dailyLogs,
      };
    }

    return {
      ok: true,
      daysSimulated: days,
      premisesReports: perPremisesReports,
    };
  }

  update3D(dt = 0.05, hourOfDay = 12.0) {
    for (const [premisesId, contract] of this.leaseContracts.entries()) {
      if (!contract.active) continue;
      const director = this.staffDirectors.get(premisesId);
      director?.updateShopFloorActors3D(dt, hourOfDay);
    }
  }

  getPremisesSnapshot(premisesId) {
    if (premisesId === undefined || premisesId === null) {
      const leasedPremises = [];
      for (const prem of LEASABLE_PREMISES_LIST) {
        const snap = this.getPremisesSnapshot(prem.id);
        if (snap?.leased) leasedPremises.push(snap);
      }
      return {
        totalCatalogPremisesCount: LEASABLE_PREMISES_LIST.length,
        leasedPremisesCount: leasedPremises.length,
        leasedPremises,
      };
    }
    const prem = LEASABLE_PREMISES_CATALOG[premisesId];
    if (!prem) return null;
    const contract = this.leaseContracts.get(premisesId) || null;
    const builder = this.interiorBuilders.get(premisesId) || null;
    const director = this.staffDirectors.get(premisesId) || null;
    return {
      premisesId,
      nameZh: prem.nameZh,
      regionType: prem.regionType,
      weeklyRentGp: prem.weeklyRentGp,
      leased: Boolean(contract?.active),
      contract: contract ? { ...contract, ledgerHistory: [...contract.ledgerHistory] } : null,
      interiorRatings: builder ? builder.getInteriorRatings() : null,
      staffCount: director ? director.staffRoster.size : 0,
      staffList: director ? Array.from(director.staffRoster.values()) : [],
      unlockedSpecialties: director ? Array.from(director.unlockedSpecialties.values()) : [],
    };
  }

  serializeLeasedPremisesState() {
    const leases = [];
    for (const [premisesId, contract] of this.leaseContracts.entries()) {
      if (!contract.active) continue;
      const builder = this.interiorBuilders.get(premisesId);
      const director = this.staffDirectors.get(premisesId);
      leases.push({
        premisesId,
        contract: {
          ...contract,
          ledgerHistory: [...contract.ledgerHistory],
        },
        placements: builder ? builder.serializePlacements() : [],
        staffState: director ? director.serializeStaffRoster() : { staff: [], unlockedSpecialties: [] },
      });
    }
    return {
      schemaVersion: 19,
      leasedPremisesCount: leases.length,
      leases,
    };
  }

  restoreLeasedPremisesState(serialized = {}) {
    // Clear existing active leases
    for (const [premisesId, builder] of this.interiorBuilders.entries()) {
      this.activeInteriorsGroup.remove(builder.rootGroup);
      builder.dispose();
      this.staffDirectors.get(premisesId)?.dispose();
    }
    this.interiorBuilders.clear();
    this.staffDirectors.clear();
    this.leaseContracts.clear();

    const list = Array.isArray(serialized?.leases) ? serialized.leases : [];
    for (const entry of list) {
      const premisesId = entry.premisesId;
      if (!LEASABLE_PREMISES_CATALOG[premisesId]) continue;
      this.leaseContracts.set(premisesId, {
        ...entry.contract,
        active: true,
        ledgerHistory: [...(entry.contract?.ledgerHistory || [])],
      });
      const { builder, director } = this._ensureInteriorAndStaffDirector(premisesId);
      if (entry.contract?.structuralState) {
        builder.rebuildArchitecturalShell3D(entry.contract.structuralState);
      }
      if (entry.contract?.archetypeMode) {
        director.archetypeMode = entry.contract.archetypeMode;
      }
      builder.restorePlacements(entry.placements || []);
      builder.setPortalDoorState(entry.contract?.doorState || 'open');
      director.restoreStaffRoster(entry.staffState || {});
      this._refreshExteriorHub3D(premisesId);
    }

    this._syncAllPremisesPortalsInPhysics();
    // Refresh unleased exterior signboards and lock unleased portals
    for (const prem of LEASABLE_PREMISES_LIST) {
      if (!this.leaseContracts.has(prem.id)) {
        this._refreshExteriorHub3D(prem.id);
        if (this.buildingPhysics && typeof this.buildingPhysics.setPortalState === 'function') {
          this.buildingPhysics.setPortalState(this.getPremisesPortalId(prem.id), 'locked');
        }
      }
    }

    return {
      ok: true,
      restoredLeasesCount: this.leaseContracts.size,
    };
  }

  dispose() {
    for (const director of this.staffDirectors.values()) director.dispose();
    for (const builder of this.interiorBuilders.values()) builder.dispose();
    for (const ext of this.exteriorSignMeshes.values()) disposeVoxelGroupGeometries(ext);
    this.staffDirectors.clear();
    this.interiorBuilders.clear();
    this.exteriorSignMeshes.clear();
    this.leaseContracts.clear();
    if (this.exteriorHubsGroup.parent) this.exteriorHubsGroup.parent.remove(this.exteriorHubsGroup);
    if (this.activeInteriorsGroup.parent) this.activeInteriorsGroup.parent.remove(this.activeInteriorsGroup);
  }
}

export function serializeLeasedPremisesState(managerInstance) {
  return managerInstance.serializeLeasedPremisesState();
}

export function restoreLeasedPremisesState(managerInstance, data) {
  return managerInstance.restoreLeasedPremisesState(data);
}

export function configureLeasedPremisesArchetypeMode(
  managerInstance,
  premisesId,
  archetypeMode = 'auto',
  options = {}
) {
  if (!managerInstance || typeof managerInstance.configureLeasedPremisesArchetypeMode !== 'function') {
    throw new Error('configureLeasedPremisesArchetypeMode requires a LeasablePremisesAndShopkeepingManager3D instance');
  }
  return managerInstance.configureLeasedPremisesArchetypeMode(premisesId, archetypeMode, options);
}

export function renovatePremisesStructureWithMaterials3D(
  managerInstance,
  premisesId,
  actorOrMaterials = {},
  options = {}
) {
  if (!managerInstance || typeof managerInstance.renovatePremisesStructureWithMaterials3D !== 'function') {
    throw new Error('renovatePremisesStructureWithMaterials3D requires a LeasablePremisesAndShopkeepingManager3D instance');
  }
  return managerInstance.renovatePremisesStructureWithMaterials3D(premisesId, actorOrMaterials, options);
}

export function applyRemoteCoopFurnishingMutation(managerOrBuilder, mutationPacket = {}, options = {}) {
  if (managerOrBuilder && typeof managerOrBuilder.applyRemoteCoopFurnishingMutation === 'function') {
    return managerOrBuilder.applyRemoteCoopFurnishingMutation(mutationPacket, options);
  }
  if (managerOrBuilder && typeof managerOrBuilder.applyCoopFurnishingMutation === 'function') {
    return managerOrBuilder.applyCoopFurnishingMutation(mutationPacket);
  }
  throw new Error('applyRemoteCoopFurnishingMutation requires a manager or PremisesInteriorBuilder3D instance');
}

export function exportPremisesPlotLayoutDocument(managerInstance, premisesId, options = {}) {
  if (!managerInstance || typeof managerInstance.exportPremisesPlotLayoutDocument !== 'function') {
    throw new Error('exportPremisesPlotLayoutDocument requires a LeasablePremisesAndShopkeepingManager3D instance');
  }
  return managerInstance.exportPremisesPlotLayoutDocument(premisesId, options);
}

export function applyPlotLocalDesignToPremises(managerInstance, premisesId, plotDocOrBlueprint, options = {}) {
  if (!managerInstance || typeof managerInstance.applyPlotLocalDesignToPremises !== 'function') {
    throw new Error('applyPlotLocalDesignToPremises requires a LeasablePremisesAndShopkeepingManager3D instance');
  }
  return managerInstance.applyPlotLocalDesignToPremises(premisesId, plotDocOrBlueprint, options);
}

export default LeasablePremisesAndShopkeepingManager3D;
