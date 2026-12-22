/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/index.js
 * Track C Carbon Subagent C4-01: Morningstar Harvest Tourney & Golden-Ear Fair Pack
 * (`pack_c4_culture_morningstar_harvest_tourney`).
 *
 * Exports 12 multi-category cultural micro-voxel assets covering the Royal Jousting
 * Grandstand Pavilion, Sunwheat Bakery & Teahouse leasable premises (48 GP/week,
 * zero raw affinity number exposure), red-brick bread oven & tourney armor rack,
 * tourney cuirass & harvest breeches, blunted coronet lance & herald banner trumpet,
 * honey brioche basket & baked-apple cider mug, S-rank Golden-Sheaf Chalice relic,
 * and cross-act saga node Oath of the Cinder Lists.
 */

import {
  ArchitecturalMassingAndDecayBase,
  InterconnectedSagaThreadNodeBase,
  IsekaiRelicAndGuildArtifactBase,
  LeasablePremisesArchetypeBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { upgradeMorningstarTourneyEntry } from './mastercraftPart1.js';
import {
  TOURNEY_PALETTE,
  buildTourneyVoxelHandle,
  sculptBakedAppleCiderMug,
  sculptBraidedHoneyBriocheBasket,
  sculptBrickDomeBreadOven,
  sculptCinderListsOathStele,
  sculptCoronetTourneyLance,
  sculptGoldenSheafChalice,
  sculptHarvestRibbonBreeches,
  sculptHeraldBannerTrumpet,
  sculptHeraldicLanceArmorRack,
  sculptJoustingGrandstandPavilion,
  sculptSunwheatBakeryTeahouse,
  sculptTourneyChampionCuirass,
} from './voxelTourneyEngine.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3a_furn_brick_dome_bread_oven.js';
import * as _p3Mod1 from './p3w_inst_royal_herald_banner_trumpet.js';
import * as _p3Mod2 from './p3w_wep_blunted_coronet_tourney_lance.js';
import * as _p3s2Mod0 from './p3b_c4_ms_bld_royal_jousting_grandstand_pavilion.js';
import * as _p3s2Mod1 from './p3b_c4_ms_prem_sunwheat_bakery_teahouse.js';
import * as _p45Mod0 from './p5d_braided_honey_brioche_basket.js';
import * as _p45Mod1 from './p5d_cinnamon_baked_apple_cider_mug.js';
import * as _p45Mod2 from './p5f_heraldic_lance_armor_rack.js';
import * as _p45Mod3 from './p5r_golden_sheaf_champion_chalice.js';
import * as _p6aMod0 from './p6a_c4_ms_saga_oath_of_the_cinder_lists.js';

const POLITY_ID = 'kingdom_morningstar';
const PACK_DOMAIN = 'cultures';

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function makeIconRecipe(id, azimuthDeg = 38, elevationDeg = 30) {
  return Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg,
    elevationDeg,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });
}

function makeAabbCollider(ownerId, suffix, min, max, floorId = 0) {
  return Object.freeze({
    id: `${ownerId}_col_${suffix}`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId,
    floorId,
    revision: 1,
    bounds: Object.freeze({
      min: Object.freeze({ ...min }),
      max: Object.freeze({ ...max }),
    }),
  });
}

function makeSocketTransform(socketId, parentBoneId, pos, inheritScale = false) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ ...pos }),
    rotation: IDENTITY_QUAT,
    scale: UNIT_SCALE,
    inheritScale,
  });
}

function makeInteractionSocket(entityId, suffix, actionId, approachZ, contactZ, actorAnchor = 'root') {
  return Object.freeze({
    id: `${entityId}_sock_${suffix}`,
    entityId,
    floorId: 0,
    actionId,
    approachLocal: makeSocketTransform(`${suffix}_approach`, 'root', { x: 0, y: 0, z: approachZ }),
    contactLocal: makeSocketTransform(`${suffix}_contact`, 'root', { x: 0, y: 0, z: contactZ }),
    exitLocal: makeSocketTransform(`${suffix}_exit`, 'root', { x: 0, y: 0, z: approachZ + 0.25 }),
    actorAnchor,
    approachRadius: 1.2,
    facingTolerance: 0.55,
    alignDuration: 0.25,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

/* ============================================================================
 * 1 & 2. Tourney Building & Leasable Premises (`category: 'building'`)
 * ========================================================================== */

const ENTRY_BLD_GRANDSTAND = (() => {
  const id = 'c4_ms_bld_royal_jousting_grandstand_pavilion';
  const grid = Object.freeze({ sx: 64, sy: 72, sz: 58, voxelSizeMeters: 0.1, originY: -2.4 });
  const colliders = Object.freeze([
    makeAabbCollider(id, 'royal_grandstand', { x: -4.2, y: -2.4, z: -4.0 }, { x: 4.2, y: 7.0, z: -0.8 }, 0),
    makeAabbCollider(id, 'lists_enclosure', { x: -4.2, y: -2.4, z: -0.8 }, { x: 4.2, y: 3.0, z: 4.0 }, 0),
  ]);
  const floors = Object.freeze([
    Object.freeze({
      id: 401,
      domainId: 0,
      floorId: 0,
      ownerId: 401,
      bottomY: -0.2,
      topY: 0.0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 1,
      revision: 1,
    }),
    Object.freeze({
      id: 402,
      domainId: 0,
      floorId: 1,
      ownerId: 401,
      bottomY: 2.2,
      topY: 2.4,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]);
  const portals = Object.freeze([
    Object.freeze({
      id: `${id}_portal_lists_arch`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: 1.1, z: 3.3 }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: 1.6,
      height: 2.2,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  return Object.freeze({
    id,
    name: '晨星金穗皇家比武观礼彩棚阁',
    nameEn: 'Morningstar Golden-Ear Royal Jousting Grandstand Pavilion',
    lore: '暖白切角灰岩柱廊托起皇家蓝金条纹观礼彩帐挑檐，围合草坪比武骑枪隔栏与秋收凯旋门拱。',
    category: 'building',
    domain: PACK_DOMAIN,
    baseClass: 'ArchitecturalMassingAndDecayBase',
    tags: Object.freeze(['culture', 'morningstar', 'tourney', 'building', 'courtyard_compound', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.85, y: -2.4, z: -2.55 }),
      max: Object.freeze({ x: 2.85, y: 4.3, z: 2.55 }),
    }),
    colliders,
    budget: Object.freeze({
      category: 'building',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 320,
      declaredPrimitives: 232,
      maxVertices: 24000,
      declaredVertices: 10924,
      maxDrawCalls: 6,
      declaredDrawCalls: 2,
      sharedMaterialKeys: Object.freeze([
        'voxel_morningstar_ashlar_shared',
        'voxel_morningstar_tourney_canopy_shared',
      ]),
      instanced: false,
      voxelSizeMeters: 0.1,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: makeIconRecipe(id, 38, 30),
    buildingMeta: Object.freeze({
      buildingRole: 'royal_jousting_grandstand',
      polityId: POLITY_ID,
      stories: 2,
      prosperityStatesSupported: Object.freeze(['ruined', 'weathered', 'flourishing', 'prosperous']),
      doorClearWidthM: 1.6,
      doorClearHeightM: 2.2,
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    }),
    createInstance() {
      return new ArchitecturalMassingAndDecayBase({
        id,
        name: '晨星金穗皇家比武观礼彩棚阁',
        nameEn: 'Morningstar Golden-Ear Royal Jousting Grandstand Pavilion',
        lore: '暖白切角灰岩柱廊托起皇家蓝金条纹观礼彩帐挑檐，围合草坪比武骑枪隔栏与秋收凯旋门拱。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'tourney', 'building', 'courtyard_compound', POLITY_ID],
        buildingRole: 'royal_jousting_grandstand',
        massingTopology: 'courtyard_compound',
        defaultConditionGrade: 'prosperous_dressed_stone',
        stories: 2,
        voxelSize: 0.1,
        primaryWidthM: 8.4,
        primaryDepthM: 8.0,
        primaryWallHeightM: 5.4,
        foundationSkirtDepthM: 2.4,
        doorSide: '+z',
      });
    },
    buildVisual(ctx = {}) {
      return buildTourneyVoxelHandle(
        {
          assetId: id,
          category: 'building',
          sharedMaterialKeys: [
            'voxel_morningstar_ashlar_shared',
            'voxel_morningstar_tourney_canopy_shared',
          ],
          grid,
          sculptFn: sculptJoustingGrandstandPavilion,
        },
        ctx
      );
    },
  });
})();

const ENTRY_PREM_BAKERY_TEAHOUSE = (() => {
  const id = 'c4_ms_prem_sunwheat_bakery_teahouse';
  const grid = Object.freeze({ sx: 58, sy: 76, sz: 50, voxelSizeMeters: 0.1, originY: -2.2 });
  const colliders = Object.freeze([
    makeAabbCollider(id, 'bakery_ground_shop', { x: -3.4, y: -2.2, z: -2.8 }, { x: 3.4, y: 3.0, z: 2.8 }, 0),
    makeAabbCollider(id, 'teahouse_upper_loft', { x: -3.5, y: 3.0, z: -2.8 }, { x: 3.5, y: 8.2, z: 2.8 }, 1),
  ]);
  const floors = Object.freeze([
    Object.freeze({
      id: 411,
      domainId: 0,
      floorId: 0,
      ownerId: 411,
      bottomY: -0.2,
      topY: 0.0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 1,
      revision: 1,
    }),
    Object.freeze({
      id: 412,
      domainId: 0,
      floorId: 1,
      ownerId: 411,
      bottomY: 2.8,
      topY: 3.0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]);
  const portals = Object.freeze([
    Object.freeze({
      id: `${id}_portal_shopfront`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0.1, y: 1.0, z: 2.2 }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: 1.6,
      height: 2.0,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  return Object.freeze({
    id,
    name: '王都暖阳麦香烘焙茶坊可租商铺',
    nameEn: 'Sunwheat Bakery & Teahouse Leasable Shopfront',
    lore: '毗邻秋收比武场的切石半木临街旺铺，设红砖烤面包烟道、蓝金挑蓬与二楼茶座，支持冒险者签约盘店经营。',
    category: 'building',
    domain: PACK_DOMAIN,
    baseClass: 'LeasablePremisesArchetypeBase',
    tags: Object.freeze(['culture', 'morningstar', 'premises', 'bakery', 'teahouse', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.45, y: -2.2, z: -2.2 }),
      max: Object.freeze({ x: 2.45, y: 5.4, z: 2.2 }),
    }),
    colliders,
    budget: Object.freeze({
      category: 'building',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 320,
      declaredPrimitives: 206,
      maxVertices: 24000,
      declaredVertices: 9740,
      maxDrawCalls: 6,
      declaredDrawCalls: 2,
      sharedMaterialKeys: Object.freeze([
        'voxel_morningstar_ashlar_shared',
        'voxel_morningstar_kiln_brick_shared',
      ]),
      instanced: false,
      voxelSizeMeters: 0.1,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: makeIconRecipe(id, 36, 28),
    buildingMeta: Object.freeze({
      buildingRole: 'leasable_bakery_teahouse',
      polityId: POLITY_ID,
      stories: 2,
      prosperityStatesSupported: Object.freeze(['ruined', 'weathered', 'flourishing', 'prosperous']),
      doorClearWidthM: 1.6,
      doorClearHeightM: 2.0,
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    }),
    createInstance() {
      return new LeasablePremisesArchetypeBase({
        id,
        name: '王都暖阳麦香烘焙茶坊可租商铺',
        nameEn: 'Sunwheat Bakery & Teahouse Leasable Shopfront',
        lore: '毗邻秋收比武场的切石半木临街旺铺，设红砖烤面包烟道、蓝金挑蓬与二楼茶座，支持冒险者签约盘店经营。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'premises', 'bakery', 'teahouse', POLITY_ID],
        premisesCategory: 'street_general_shop',
        isCommercialAllowed: true,
        isResidentialAllowed: true,
        weeklyRentGp: 48,
        securityDepositGp: 96,
        minLeaseWeeks: 2,
        weeklyUpkeepGp: 6,
        strictRentBounds: true,
        landlordNpcId: 'npc_morningstar_guild_alderman',
        interiorGridSpec: {
          gridW: 10,
          gridD: 8,
          ceilingH: 3.4,
          cellSizeM: 0.75,
          entranceCell: { x: 5, z: 7 },
        },
        signboardAnchorSpec: {
          localOffset: { x: 1.35, y: 1.85, z: 3.10 },
          yawRad: 0,
          vacantPlaqueTextZh: '王都金穗街旺铺招租 - 宜经营麦香烘焙与暖阳茶点',
          defaultShopPlaqueZh: '暖阳金穗烘焙茶坊',
        },
        workstationAndTrafficSpec: {
          maxWorkstationSlots: 4,
          maxStaffHeadcount: 3,
          baseDailyCustomerFootfall: 18,
          maxConcurrentPatrons: 10,
          avgSpendPerCustomerGp: 2.2,
        },
      });
    },
    buildVisual(ctx = {}) {
      return buildTourneyVoxelHandle(
        {
          assetId: id,
          category: 'building',
          sharedMaterialKeys: [
            'voxel_morningstar_ashlar_shared',
            'voxel_morningstar_kiln_brick_shared',
          ],
          grid,
          sculptFn: sculptSunwheatBakeryTeahouse,
        },
        ctx
      );
    },
  });
})();

/* ============================================================================
 * 3 & 4. Market & Workshop Furnishings (`PlaceableInteriorFurnishingBase`)
 * ========================================================================== */

const ENTRY_FURN_BREAD_OVEN = (() => {
  const id = 'c4_ms_furn_brick_dome_bread_oven';
  const grid = Object.freeze({ sx: 44, sy: 48, sz: 38, voxelSizeMeters: 0.036, originY: 0 });
  const iconRecipe = makeIconRecipe(id, 36, 28);
  const colliders = Object.freeze([
    makeAabbCollider(id, 'oven_body', { x: -0.72, y: 0, z: -0.65 }, { x: 0.72, y: 2.00, z: 0.68 }, 0),
  ]);
  const interactionSockets = Object.freeze([
    makeInteractionSocket(id, 'baker_peel_front', 'bake_harvest_brioche', 0.96, 0.68),
  ]);
  const contributionSpec = Object.freeze({
    comfortScoreDelta: 7,
    displaySlotCapacity: 1,
    storageSlotCapacity: 2,
    customerSeatCapacity: 0,
    lightRadiusM: 6.5,
  });

  return Object.freeze({
    id,
    name: '红砖拱顶柴火麦香烤面包炉',
    nameEn: 'Red-Brick Stepped-Vault Woodfired Bread Oven',
    lore: '切角灰岩底座上架设阶梯式红砖拱顶烤膛，底层储放干橡木柴，炉口跃动果木炭火与金黄蜂蜜面包香气。',
    category: 'furnishing',
    domain: PACK_DOMAIN,
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: Object.freeze(['culture', 'morningstar', 'furnishing', 'cooking_hearth', 'bakery', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.63, y: 0, z: -0.522 }),
      max: Object.freeze({ x: 0.63, y: 1.656, z: 0.522 }),
    }),
    colliders,
    interactionSockets,
    budget: Object.freeze({
      category: 'furnishing',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 96,
      declaredPrimitives: 71,
      maxVertices: 4800,
      declaredVertices: 2504,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_kiln_brick_shared']),
      instanced: false,
      voxelSizeMeters: 0.036,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe,
    furnishingMeta: Object.freeze({
      functionalSlotType: 'cooking_hearth',
      footprintW: 2,
      footprintD: 2,
      heightM: 2.00,
      requiresFrontAccessClearance: true,
      colliders,
      interactionSockets,
      contributionSpec,
      iconRecipe,
    }),
    createInstance() {
      return new PlaceableInteriorFurnishingBase({
        id,
        name: '红砖拱顶柴火麦香烤面包炉',
        nameEn: 'Red-Brick Stepped-Vault Woodfired Bread Oven',
        lore: '切角灰岩底座上架设阶梯式红砖拱顶烤膛，底层储放干橡木柴，炉口跃动果木炭火与金黄蜂蜜面包香气。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'furnishing', 'cooking_hearth', 'bakery', POLITY_ID],
        functionalSlotType: 'cooking_hearth',
        footprintW: 2,
        footprintD: 2,
        heightM: 2.00,
        voxelSize: 0.036,
        purchaseCostGp: 58,
        requiresFrontAccessClearance: true,
        contributionSpec,
        voxelPalette: {
          primaryHex: TOURNEY_PALETTE.kilnBrick,
          secondaryHex: TOURNEY_PALETTE.ashlarWarm,
          accentHex: TOURNEY_PALETTE.darkOak,
          emissiveHex: TOURNEY_PALETTE.hearthEmber,
        },
      });
    },
    buildVisual(ctx = {}) {
      return buildTourneyVoxelHandle(
        {
          assetId: id,
          category: 'furnishing',
          sharedMaterialKeys: ['voxel_morningstar_kiln_brick_shared'],
          grid,
          sculptFn: sculptBrickDomeBreadOven,
        },
        ctx
      );
    },
  });
})();

const ENTRY_FURN_LANCE_RACK = (() => {
  const id = 'c4_ms_furn_heraldic_lance_armor_rack';
  const grid = Object.freeze({ sx: 46, sy: 52, sz: 22, voxelSizeMeters: 0.034, originY: 0 });
  const iconRecipe = makeIconRecipe(id, 34, 26);
  const colliders = Object.freeze([
    makeAabbCollider(id, 'rack_frame', { x: -0.70, y: 0, z: -0.35 }, { x: 0.70, y: 1.85, z: 0.35 }, 0),
  ]);
  const interactionSockets = Object.freeze([
    makeInteractionSocket(id, 'browse_front', 'inspect_tourney_panoply', 0.75, 0.40),
  ]);
  const contributionSpec = Object.freeze({
    comfortScoreDelta: 5,
    displaySlotCapacity: 6,
    storageSlotCapacity: 2,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  });

  return Object.freeze({
    id,
    name: '狮鹫纹章骑枪板甲陈列架',
    nameEn: 'Griffin Heraldic Tourney Lance & Plate Rack',
    lore: '深橡木榫卯底座托举皇家蓝金纹章背板与银钢半身比武胸甲，两侧竖立彩带礼仪骑枪。',
    category: 'furnishing',
    domain: PACK_DOMAIN,
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: Object.freeze(['culture', 'morningstar', 'furnishing', 'display_shelf', 'tourney', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.663, y: 0, z: -0.255 }),
      max: Object.freeze({ x: 0.663, y: 1.7, z: 0.255 }),
    }),
    colliders,
    interactionSockets,
    budget: Object.freeze({
      category: 'furnishing',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 96,
      declaredPrimitives: 89,
      maxVertices: 4800,
      declaredVertices: 2296,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_tourney_armament_shared']),
      instanced: false,
      voxelSizeMeters: 0.034,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe,
    furnishingMeta: Object.freeze({
      functionalSlotType: 'display_shelf',
      footprintW: 2,
      footprintD: 1,
      heightM: 1.85,
      requiresFrontAccessClearance: true,
      colliders,
      interactionSockets,
      contributionSpec,
      iconRecipe,
    }),
    createInstance() {
      return new PlaceableInteriorFurnishingBase({
        id,
        name: '狮鹫纹章骑枪板甲陈列架',
        nameEn: 'Griffin Heraldic Tourney Lance & Plate Rack',
        lore: '深橡木榫卯底座托举皇家蓝金纹章背板与银钢半身比武胸甲，两侧竖立彩带礼仪骑枪。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'furnishing', 'display_shelf', 'tourney', POLITY_ID],
        functionalSlotType: 'display_shelf',
        footprintW: 2,
        footprintD: 1,
        heightM: 1.85,
        voxelSize: 0.034,
        purchaseCostGp: 46,
        requiresFrontAccessClearance: true,
        contributionSpec,
        voxelPalette: {
          primaryHex: TOURNEY_PALETTE.darkOak,
          secondaryHex: TOURNEY_PALETTE.silverPlate,
          accentHex: TOURNEY_PALETTE.royalAzure,
          emissiveHex: TOURNEY_PALETTE.wheatGold,
        },
      });
    },
    buildVisual(ctx = {}) {
      return buildTourneyVoxelHandle(
        {
          assetId: id,
          category: 'furnishing',
          sharedMaterialKeys: ['voxel_morningstar_tourney_armament_shared'],
          grid,
          sculptFn: sculptHeraldicLanceArmorRack,
        },
        ctx
      );
    },
  });
})();

/* ============================================================================
 * 5 & 6. Tourney & Harvest Festival Garments (`category: 'garment'`)
 * ========================================================================== */

const ENTRY_GARMENT_CUIRASS = (() => {
  const id = 'c4_ms_garment_tourney_champion_plate_cuirass';
  const grid = Object.freeze({ sx: 34, sy: 34, sz: 20, voxelSizeMeters: 0.024, originY: 0 });
  const iconRecipe = makeIconRecipe(id, 34, 22);
  const colliders = Object.freeze([
    makeAabbCollider(id, 'cuirass_stand', { x: -0.40, y: 0, z: -0.24 }, { x: 0.40, y: 1.12, z: 0.24 }, 0),
  ]);

  return Object.freeze({
    id,
    name: '皇家比武金线刻花胸甲礼衣',
    nameEn: 'Royal Tourney Gold-Etched Champion Plate Cuirass',
    lore: '秋收比武大会魁首披挂的抛光银钢刻花胸甲与皇家蓝衬袍，肩覆鎏金阶梯翼狮护肩。',
    category: 'garment',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze(['culture', 'morningstar', 'garment', 'upper_outfit', 'tourney', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.324, y: 0, z: -0.144 }),
      max: Object.freeze({ x: 0.324, y: 0.768, z: 0.144 }),
    }),
    colliders,
    budget: Object.freeze({
      category: 'garment',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 84,
      declaredPrimitives: 46,
      maxVertices: 4200,
      declaredVertices: 1392,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_tourney_garment_shared']),
      instanced: false,
      voxelSizeMeters: 0.024,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe,
    garmentMeta: Object.freeze({
      slot: 'upper_outfit',
      shellLayer: 3,
      shellOffsetMeters: 0.038,
      bodyMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
      preserveMask: Object.freeze(['NECK', 'FOREARM_L', 'FOREARM_R', 'HAND_L', 'HAND_R']),
      requiredBones: Object.freeze([
        'spine',
        'chest',
        'shoulder.L',
        'shoulder.R',
        'upperArm.L',
        'upperArm.R',
      ]),
      clearanceByRegion: Object.freeze({
        CHEST: 0.038,
        BACK: 0.038,
        ABDOMEN: 0.036,
        UPPER_ARM_L: 0.034,
        UPPER_ARM_R: 0.034,
      }),
      incompatibleTags: Object.freeze(['oversized_barbarian_pelt_mantle']),
      dyeChannels: Object.freeze({
        primary: true,
        secondary: true,
        hardwareFixed: true,
      }),
      defaultPrimaryDyeId: 'dye_morningstar_royal_azure',
      defaultSecondaryDyeId: 'dye_harvest_sunwheat_gold',
      collectionId: 'col_morningstar_harvest_tourney',
      acquisitionChannels: Object.freeze(['harvest_tourney_prize_exchange', 'morningstar_royal_armorer']),
      iconRecipe,
    }),
    createInstance() {
      return new IsekaiRelicAndGuildArtifactBase({
        id,
        name: '皇家比武金线刻花胸甲礼衣',
        nameEn: 'Royal Tourney Gold-Etched Champion Plate Cuirass',
        lore: '秋收比武大会魁首披挂的抛光银钢刻花胸甲与皇家蓝衬袍，肩覆鎏金阶梯翼狮护肩。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'garment', 'upper_outfit', 'tourney', POLITY_ID],
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: 'C',
        appraisalDifficultyDc: 13,
        unidentifiedMask: {
          maskedNameZh: '镶金麦穗纹样的比武半身礼甲',
          apparentRarity: 'uncommon',
        },
        revealedTrueState: {
          trueNameZh: '皇家比武金线刻花胸甲礼衣',
          alignmentAspect: 'blessed',
          trueRarity: 'rare',
          trueStats: { armorBonus: 2, mountedStabilityBonus: 2 },
          passivePowers: ['lists_champion_gallantry'],
        },
      });
    },
    buildVisual(ctx = {}) {
      return buildTourneyVoxelHandle(
        {
          assetId: id,
          category: 'garment',
          sharedMaterialKeys: ['voxel_morningstar_tourney_garment_shared'],
          grid,
          sculptFn: sculptTourneyChampionCuirass,
        },
        ctx
      );
    },
  });
})();

const ENTRY_GARMENT_BREECHES = (() => {
  const id = 'c4_ms_garment_harvest_wheat_ribbon_breeches';
  const grid = Object.freeze({ sx: 30, sy: 32, sz: 18, voxelSizeMeters: 0.024, originY: 0 });
  const iconRecipe = makeIconRecipe(id, 32, 24);
  const colliders = Object.freeze([
    makeAabbCollider(id, 'breeches_stand', { x: -0.32, y: 0, z: -0.22 }, { x: 0.32, y: 1.04, z: 0.22 }, 0),
  ]);

  return Object.freeze({
    id,
    name: '金穗秋收丝带马裤',
    nameEn: 'Golden-Ear Harvest Ribbon Riding Breeches',
    lore: '晨星骑手参加秋收巡游与马上比武时穿着的皇家蓝金穗开衩丝带马裤，束有绯红皮质腰封。',
    category: 'garment',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze(['culture', 'morningstar', 'garment', 'lower_outfit', 'harvest', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.228, y: 0, z: -0.144 }),
      max: Object.freeze({ x: 0.228, y: 0.72, z: 0.144 }),
    }),
    colliders,
    budget: Object.freeze({
      category: 'garment',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 84,
      declaredPrimitives: 56,
      maxVertices: 4200,
      declaredVertices: 1544,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_tourney_garment_shared']),
      instanced: false,
      voxelSizeMeters: 0.024,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe,
    garmentMeta: Object.freeze({
      slot: 'lower_outfit',
      shellLayer: 2,
      shellOffsetMeters: 0.024,
      bodyMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R']),
      preserveMask: Object.freeze(['FOOT_L', 'FOOT_R']),
      requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
      clearanceByRegion: Object.freeze({
        PELVIS: 0.024,
        THIGH_L: 0.024,
        THIGH_R: 0.024,
        SHIN_L: 0.022,
        SHIN_R: 0.022,
      }),
      incompatibleTags: Object.freeze(['full_greaves_juggernaut_skirt']),
      dyeChannels: Object.freeze({
        primary: true,
        secondary: true,
        hardwareFixed: true,
      }),
      defaultPrimaryDyeId: 'dye_morningstar_royal_azure',
      defaultSecondaryDyeId: 'dye_harvest_sunwheat_gold',
      collectionId: 'col_morningstar_harvest_tourney',
      acquisitionChannels: Object.freeze(['harvest_fair_clothier', 'tourney_pageantry_reward']),
      iconRecipe,
    }),
    createInstance() {
      return new IsekaiRelicAndGuildArtifactBase({
        id,
        name: '金穗秋收丝带马裤',
        nameEn: 'Golden-Ear Harvest Ribbon Riding Breeches',
        lore: '晨星骑手参加秋收巡游与马上比武时穿着的皇家蓝金穗开衩丝带马裤，束有绯红皮质腰封。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'garment', 'lower_outfit', 'harvest', POLITY_ID],
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: 'D',
        appraisalDifficultyDc: 11,
        unidentifiedMask: {
          maskedNameZh: '绣有金穗丝带的蓝呢骑装马裤',
          apparentRarity: 'uncommon',
        },
        revealedTrueState: {
          trueNameZh: '金穗秋收丝带马裤',
          alignmentAspect: 'blessed',
          trueRarity: 'rare',
          trueStats: { athleticsCheckBonus: 1, agilityStrideBonus: 1 },
          passivePowers: ['harvest_parade_footwork'],
        },
      });
    },
    buildVisual(ctx = {}) {
      return buildTourneyVoxelHandle(
        {
          assetId: id,
          category: 'garment',
          sharedMaterialKeys: ['voxel_morningstar_tourney_garment_shared'],
          grid,
          sculptFn: sculptHarvestRibbonBreeches,
        },
        ctx
      );
    },
  });
})();

/* ============================================================================
 * 7 & 8. Tourney Lance & Ceremonial Trumpet (`category: 'weapon_tool'`)
 * ========================================================================== */

const ENTRY_WEP_TOURNEY_LANCE = (() => {
  const id = 'c4_ms_wep_blunted_coronet_tourney_lance';
  const grid = Object.freeze({ sx: 22, sy: 76, sz: 18, voxelSizeMeters: 0.02, originY: 0 });
  const colliders = Object.freeze([
    makeAabbCollider(id, 'lance_stand', { x: -0.26, y: 0, z: -0.22 }, { x: 0.26, y: 1.48, z: 0.22 }, 0),
  ]);
  const interactionSockets = Object.freeze([
    makeInteractionSocket(id, 'wield_lance', 'equip_tourney_lance', 0.66, 0.30, 'hand.R'),
  ]);
  const attachmentProfile = Object.freeze({
    primarySocket: 'grip.R',
    primaryGrip: makeSocketTransform('grip.R', 'hand.R', { x: 0, y: 0.36, z: 0 }, false),
    secondarySocket: 'grip.L',
    secondaryGrip: makeSocketTransform('grip.L', 'hand.L', { x: 0, y: 0.24, z: 0 }, false),
    stowSocket: 'back.high',
    stowGrip: makeSocketTransform('back.high', 'chest', { x: 0, y: 0.78, z: -0.07 }, false),
    inheritScale: false,
    clearanceShapes: colliders,
    exclusiveChannels: Object.freeze(['HAND_R', 'HAND_L', 'BACK_CENTER']),
  });

  return Object.freeze({
    id,
    name: '王冠护手比武彩带骑枪',
    nameEn: 'Coronet-Vamplate Blunted Tourney Ribbon Lance',
    lore: '装有鎏金阶梯护手盘与三叉钝头王冠枪簇的皇家比武骑枪，白蜡木枪杆缠绕蓝白条纹并系金穗彩带。',
    category: 'weapon_tool',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze(['culture', 'morningstar', 'weapon_tool', 'lance', 'tourney', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.11, y: 0, z: -0.11 }),
      max: Object.freeze({ x: 0.11, y: 1.48, z: 0.11 }),
    }),
    colliders,
    interactionSockets,
    attachmentProfile,
    budget: Object.freeze({
      category: 'weapon_tool',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 64,
      declaredPrimitives: 58,
      maxVertices: 3000,
      declaredVertices: 1472,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_tourney_armament_shared']),
      instanced: false,
      voxelSizeMeters: 0.02,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: makeIconRecipe(id, 35, 25),
    createInstance() {
      return new IsekaiRelicAndGuildArtifactBase({
        id,
        name: '王冠护手比武彩带骑枪',
        nameEn: 'Coronet-Vamplate Blunted Tourney Ribbon Lance',
        lore: '装有鎏金阶梯护手盘与三叉钝头王冠枪簇的皇家比武骑枪，白蜡木枪杆缠绕蓝白条纹并系金穗彩带。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'weapon_tool', 'lance', 'tourney', POLITY_ID],
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: 'C',
        appraisalDifficultyDc: 13,
        unidentifiedMask: {
          maskedNameZh: '系着金穗丝带的钝头比武长枪',
          apparentRarity: 'uncommon',
        },
        revealedTrueState: {
          trueNameZh: '王冠护手比武彩带骑枪',
          alignmentAspect: 'blessed',
          trueRarity: 'rare',
          trueStats: {
            enhancementBonus: 2,
            damageDice: '1d12',
            damageType: 'bludgeoning',
            nonLethalKnockbackBonus: 2,
          },
          passivePowers: ['chivalric_coronet_unhorse'],
        },
      });
    },
    buildVisual(ctx = {}) {
      return buildTourneyVoxelHandle(
        {
          assetId: id,
          category: 'weapon_tool',
          sharedMaterialKeys: ['voxel_morningstar_tourney_armament_shared'],
          grid,
          sculptFn: sculptCoronetTourneyLance,
        },
        ctx
      );
    },
  });
})();

const ENTRY_INST_BANNER_TRUMPET = (() => {
  const id = 'c4_ms_inst_royal_herald_banner_trumpet';
  const grid = Object.freeze({ sx: 44, sy: 28, sz: 16, voxelSizeMeters: 0.018, originY: 0 });
  const colliders = Object.freeze([
    makeAabbCollider(id, 'trumpet_cradle', { x: -0.36, y: 0, z: -0.18 }, { x: 0.36, y: 0.68, z: 0.18 }, 0),
  ]);
  const interactionSockets = Object.freeze([
    makeInteractionSocket(id, 'sound_fanfare', 'perform_tourney_fanfare', 0.60, 0.25, 'hand.R'),
  ]);
  const attachmentProfile = Object.freeze({
    primarySocket: 'grip.R',
    primaryGrip: makeSocketTransform('grip.R', 'hand.R', { x: -0.10, y: 0.48, z: 0 }, false),
    secondarySocket: 'grip.L',
    secondaryGrip: makeSocketTransform('grip.L', 'hand.L', { x: 0.08, y: 0.48, z: 0 }, false),
    stowSocket: 'back.low',
    stowGrip: makeSocketTransform('back.low', 'pelvis', { x: 0, y: 0.30, z: -0.08 }, false),
    inheritScale: false,
    clearanceShapes: colliders,
    exclusiveChannels: Object.freeze(['HAND_R', 'HAND_L', 'BACK_RIGHT']),
  });

  return Object.freeze({
    id,
    name: '垂旗金铜礼仪长号',
    nameEn: 'Royal Herald Tabard-Hung Brass Fanfare Trumpet',
    lore: '晨星礼官在秋收比武开场时吹奏的修长金铜号角，管身垂挂绣有金穗翼狮纹章的皇家蓝礼旗。',
    category: 'weapon_tool',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze(['culture', 'morningstar', 'instrument', 'trumpet', 'tourney', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.342, y: 0, z: -0.099 }),
      max: Object.freeze({ x: 0.342, y: 0.432, z: 0.099 }),
    }),
    colliders,
    interactionSockets,
    attachmentProfile,
    budget: Object.freeze({
      category: 'weapon_tool',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 64,
      declaredPrimitives: 55,
      maxVertices: 3000,
      declaredVertices: 1480,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_tourney_armament_shared']),
      instanced: false,
      voxelSizeMeters: 0.018,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: makeIconRecipe(id, 36, 26),
    createInstance() {
      return new IsekaiRelicAndGuildArtifactBase({
        id,
        name: '垂旗金铜礼仪长号',
        nameEn: 'Royal Herald Tabard-Hung Brass Fanfare Trumpet',
        lore: '晨星礼官在秋收比武开场时吹奏的修长金铜号角，管身垂挂绣有金穗翼狮纹章的皇家蓝礼旗。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'instrument', 'trumpet', 'tourney', POLITY_ID],
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: 'D',
        appraisalDifficultyDc: 11,
        unidentifiedMask: {
          maskedNameZh: '悬垂蓝底金穗方旗的黄铜长号',
          apparentRarity: 'uncommon',
        },
        revealedTrueState: {
          trueNameZh: '垂旗金铜礼仪长号',
          alignmentAspect: 'blessed',
          trueRarity: 'rare',
          trueStats: {
            enhancementBonus: 2,
            rallyMoraleBonus: 2,
            performanceBonus: 2,
          },
          passivePowers: ['golden_ear_tourney_fanfare'],
        },
      });
    },
    buildVisual(ctx = {}) {
      return buildTourneyVoxelHandle(
        {
          assetId: id,
          category: 'weapon_tool',
          sharedMaterialKeys: ['voxel_morningstar_tourney_armament_shared'],
          grid,
          sculptFn: sculptHeraldBannerTrumpet,
        },
        ctx
      );
    },
  });
})();

/* ============================================================================
 * 9 & 10. Harvest Fair Delicacies (`MonsterCulinaryIngredientAndDishBase`)
 * ========================================================================== */

const ENTRY_DISH_BRIOCHE_BASKET = (() => {
  const id = 'c4_ms_dish_braided_honey_brioche_basket';
  const grid = Object.freeze({ sx: 32, sy: 18, sz: 26, voxelSizeMeters: 0.016, originY: 0 });
  const colliders = Object.freeze([
    makeAabbCollider(id, 'brioche_basket', { x: -0.25, y: 0, z: -0.20 }, { x: 0.25, y: 0.30, z: 0.20 }, 0),
  ]);

  return Object.freeze({
    id,
    name: '柳编布篮金穗蜂蜜辫子面包',
    nameEn: 'Wicker-Basket Golden-Ear Braided Honey Brioche',
    lore: '以麦风河谷新磨头道金穗麦粉与百花蜜揉成三股辫形烘烤的黄油甜面包，衬以洁白亚麻餐布盛入柳编篮。',
    category: 'dish_tableware',
    domain: PACK_DOMAIN,
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: Object.freeze(['culture', 'morningstar', 'dish_tableware', 'dish', 'bakery', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.232, y: 0, z: -0.152 }),
      max: Object.freeze({ x: 0.232, y: 0.224, z: 0.152 }),
    }),
    colliders,
    budget: Object.freeze({
      category: 'dish_tableware',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 48,
      declaredPrimitives: 30,
      maxVertices: 2400,
      declaredVertices: 1308,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_harvest_feast_shared']),
      instanced: false,
      voxelSizeMeters: 0.016,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: makeIconRecipe(id, 38, 34),
    createInstance() {
      return new MonsterCulinaryIngredientAndDishBase({
        id,
        name: '柳编布篮金穗蜂蜜辫子面包',
        nameEn: 'Wicker-Basket Golden-Ear Braided Honey Brioche',
        lore: '以麦风河谷新磨头道金穗麦粉与百花蜜揉成三股辫形烘烤的黄油甜面包，衬以洁白亚麻餐布盛入柳编篮。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'dish_tableware', 'dish', 'bakery', POLITY_ID],
        entryKind: 'dish',
        prepRequirements: [
          {
            stepId: 'braid_and_glaze_honey_dough',
            method: 'marinate',
            labelZh: '醒发三股金穗黄油面团并刷涂百花蜜液',
            checkSkill: '自然',
            checkDc: 11,
          },
        ],
        cookwareAndHeatSpec: {
          cookwareType: 'stone_oven',
          heatLevel: 'medium_braise',
          cookDurationSec: 15,
          requiredIngredients: [
            { ingredientId: 'ing_wheatwind_golden_flour', qty: 2 },
            { ingredientId: 'ing_wheatwind_clover_honey', qty: 1 },
          ],
          optionalSeasonings: ['churned_meadow_butter'],
        },
        nutritionAndBuffs: {
          caloriesKcal: 740,
          satietyRestore: 62,
          hpRestore: 20,
          manaRestore: 12,
          durationMinutes: 45,
          statModifiers: { CON: 1, STR: 1 },
          wellFedBuffId: 'buff_morningstar_honey_brioche',
          wellFedBuffNameZh: '秋收麦香饱足',
        },
        defaultTastingLineZh: '刚出红砖烤炉的辫子面包松软拉丝，表皮蜂蜜焦香四溢！',
      });
    },
    buildVisual(ctx = {}) {
      return buildTourneyVoxelHandle(
        {
          assetId: id,
          category: 'dish_tableware',
          sharedMaterialKeys: ['voxel_morningstar_harvest_feast_shared'],
          grid,
          sculptFn: sculptBraidedHoneyBriocheBasket,
        },
        ctx
      );
    },
  });
})();

const ENTRY_DISH_APPLE_CIDER = (() => {
  const id = 'c4_ms_dish_cinnamon_baked_apple_cider_mug';
  const grid = Object.freeze({ sx: 30, sy: 22, sz: 24, voxelSizeMeters: 0.016, originY: 0 });
  const colliders = Object.freeze([
    makeAabbCollider(id, 'cider_tray', { x: -0.23, y: 0, z: -0.17 }, { x: 0.23, y: 0.38, z: 0.17 }, 0),
  ]);

  return Object.freeze({
    id,
    name: '白釉陶杯肉桂烤苹果热甜酒',
    nameEn: 'White-Glaze Stoneware Mug of Cinnamon Baked-Apple Cider',
    lore: '秋收市集摊头热气腾腾的厚壁白釉陶杯苹果甜酒，佐以整颗插着肉桂卷烤至酥软流蜜的红苹果。',
    category: 'dish_tableware',
    domain: PACK_DOMAIN,
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: Object.freeze(['culture', 'morningstar', 'dish_tableware', 'dish', 'cider', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.2, y: 0, z: -0.152 }),
      max: Object.freeze({ x: 0.2, y: 0.336, z: 0.152 }),
    }),
    colliders,
    budget: Object.freeze({
      category: 'dish_tableware',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 48,
      declaredPrimitives: 46,
      maxVertices: 2400,
      declaredVertices: 1540,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_harvest_feast_shared']),
      instanced: false,
      voxelSizeMeters: 0.016,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: makeIconRecipe(id, 36, 30),
    createInstance() {
      return new MonsterCulinaryIngredientAndDishBase({
        id,
        name: '白釉陶杯肉桂烤苹果热甜酒',
        nameEn: 'White-Glaze Stoneware Mug of Cinnamon Baked-Apple Cider',
        lore: '秋收市集摊头热气腾腾的厚壁白釉陶杯苹果甜酒，佐以整颗插着肉桂卷烤至酥软流蜜的红苹果。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'dish_tableware', 'dish', 'cider', POLITY_ID],
        entryKind: 'dish',
        prepRequirements: [
          {
            stepId: 'core_and_spice_orchard_apples',
            method: 'parboil',
            labelZh: '去核填入肉桂红糖并慢炖鲜榨苹果甜酒',
            checkSkill: '求生',
            checkDc: 10,
          },
        ],
        cookwareAndHeatSpec: {
          cookwareType: 'dwarven_stockpot',
          heatLevel: 'gentle_simmer',
          cookDurationSec: 12,
          requiredIngredients: [
            { ingredientId: 'ing_morningstar_orchard_apple', qty: 2 },
            { ingredientId: 'ing_southport_cinnamon_bark', qty: 1 },
          ],
          optionalSeasonings: ['nutmeg_grating'],
        },
        nutritionAndBuffs: {
          caloriesKcal: 460,
          satietyRestore: 34,
          hpRestore: 16,
          manaRestore: 20,
          durationMinutes: 40,
          resistancesGranted: ['cold'],
          wellFedBuffId: 'buff_harvest_warm_apple_cider',
          wellFedBuffNameZh: '暖阳果香驱寒',
        },
        defaultTastingLineZh: '酸甜微醺的热苹果酒混着焦糖肉桂香气，一口暖彻心脾！',
      });
    },
    buildVisual(ctx = {}) {
      return buildTourneyVoxelHandle(
        {
          assetId: id,
          category: 'dish_tableware',
          sharedMaterialKeys: ['voxel_morningstar_harvest_feast_shared'],
          grid,
          sculptFn: sculptBakedAppleCiderMug,
        },
        ctx
      );
    },
  });
})();

/* ============================================================================
 * 11 & 12. S-Rank Tourney Relic & Cross-Act Saga Node (`relic` / `prop`)
 * ========================================================================== */

const ENTRY_RELIC_CHAMPION_CHALICE = (() => {
  const id = 'c4_ms_relic_golden_sheaf_champion_chalice';
  const grid = Object.freeze({ sx: 26, sy: 34, sz: 26, voxelSizeMeters: 0.018, originY: 0 });
  const colliders = Object.freeze([
    makeAabbCollider(id, 'chalice_plinth', { x: -0.20, y: 0, z: -0.20 }, { x: 0.20, y: 0.58, z: 0.20 }, 0),
  ]);

  return Object.freeze({
    id,
    name: '首届秋收比武金穗圣爵',
    nameEn: 'First Harvest Tourney Golden-Sheaf Champion Chalice',
    lore: '晨星建国首届金穗比武大会铸造的双耳赤金圣爵，杯茎镶嵌四枚皇家蓝宝，唯获授 S 级秘银铭牌之传奇冠军得以捧饮盟誓。',
    category: 'relic',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze(['culture', 'morningstar', 'relic', 'rank_s', 'tourney_chalice', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.171, y: 0, z: -0.171 }),
      max: Object.freeze({ x: 0.171, y: 0.558, z: 0.171 }),
    }),
    colliders,
    budget: Object.freeze({
      category: 'relic',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 72,
      declaredPrimitives: 66,
      maxVertices: 3600,
      declaredVertices: 1560,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_tourney_relic_shared']),
      instanced: false,
      voxelSizeMeters: 0.018,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: makeIconRecipe(id, 36, 30),
    createInstance() {
      return new IsekaiRelicAndGuildArtifactBase({
        id,
        name: '首届秋收比武金穗圣爵',
        nameEn: 'First Harvest Tourney Golden-Sheaf Champion Chalice',
        lore: '晨星建国首届金穗比武大会铸造的双耳赤金圣爵，杯茎镶嵌四枚皇家蓝宝，唯获授 S 级秘银铭牌之传奇冠军得以捧饮盟誓。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'relic', 'rank_s', 'tourney_chalice', POLITY_ID],
        artifactCategory: 'unidentified_relic',
        requiredGuildPlateRank: 'S',
        appraisalDifficultyDc: 19,
        unidentifiedMask: {
          maskedNameZh: '蒙尘的双耳麦穗金杯',
          maskedLoreZh: '杯底镌刻着古老的秋收骑士团誓词，杯内残余微温的晨曦酒香。',
          apparentRarity: 'rare',
        },
        revealedTrueState: {
          trueNameZh: '首届秋收比武金穗圣爵',
          trueLoreZh: '初代比武魁首与开国先王共饮盟誓之金穗圣爵，能唤起丰收大地的生机庇护并振奋全军士气。',
          alignmentAspect: 'ancient_golden_kingdom',
          trueRarity: 'legendary',
          trueStats: {
            constitutionSaveBonus: 3,
            partyTempHpBlessing: 12,
          },
          passivePowers: ['golden_sheaf_abundance_aegis', 'champion_toast_undying_morale'],
          otherworldInscriptionZh: '麦浪不息，守望者之枪永不折断。',
        },
      });
    },
    buildVisual(ctx = {}) {
      return buildTourneyVoxelHandle(
        {
          assetId: id,
          category: 'relic',
          sharedMaterialKeys: ['voxel_morningstar_tourney_relic_shared'],
          grid,
          sculptFn: sculptGoldenSheafChalice,
        },
        ctx
      );
    },
  });
})();

const ENTRY_SAGA_CINDER_LISTS = (() => {
  const id = 'c4_ms_saga_oath_of_the_cinder_lists';
  const grid = Object.freeze({ sx: 36, sy: 36, sz: 26, voxelSizeMeters: 0.026, originY: 0 });
  const colliders = Object.freeze([
    makeAabbCollider(id, 'oath_stele_dais', { x: -0.38, y: 0, z: -0.26 }, { x: 0.38, y: 0.78, z: 0.26 }, 0),
  ]);
  const interactionSockets = Object.freeze([
    makeInteractionSocket(id, 'commune_stele', 'swear_cinder_lists_oath', 0.72, 0.34),
  ]);

  return Object.freeze({
    id,
    name: '金穗比武场的灰烬誓约纹章石台',
    nameEn: 'Oath of the Cinder Lists Heraldic Stele Dais',
    lore: '矗立于晨星皇家比武场北端看台前的切角灰岩盟誓石台，两侧铜盆燃着不熄余烬，铭刻着跨幕长歌《金穗比武场的灰烬誓约》。',
    category: 'prop',
    domain: PACK_DOMAIN,
    baseClass: 'InterconnectedSagaThreadNodeBase',
    tags: Object.freeze(['culture', 'morningstar', 'saga', 'prop', 'cinder_lists_oath', POLITY_ID]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.403, y: 0, z: -0.273 }),
      max: Object.freeze({ x: 0.403, y: 0.91, z: 0.273 }),
    }),
    colliders,
    interactionSockets,
    budget: Object.freeze({
      category: 'prop',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 64,
      declaredPrimitives: 52,
      maxVertices: 3200,
      declaredVertices: 1248,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: Object.freeze(['voxel_morningstar_tourney_relic_shared']),
      instanced: false,
      voxelSizeMeters: 0.026,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: makeIconRecipe(id, 36, 28),
    createInstance() {
      return new InterconnectedSagaThreadNodeBase({
        id,
        name: '金穗比武场的灰烬誓约',
        nameEn: 'Oath of the Cinder Lists',
        lore: '当首届秋收金穗圣爵重现比武看台、麦香新面包分予观礼民众之时，古老的纹章石台将唤醒王冠领与边塞共抗灰烬寒潮的跨幕盟誓。',
        icon: `icon_${id}`,
        tags: ['culture', 'morningstar', 'saga', 'cinder_lists_oath', POLITY_ID],
        sagaArcId: 'saga_cinder_crown_autumn_compact',
        chapterOrder: 2,
        anchorMedium: 'overworld_event',
        regionOrStratumId: 'morningstar_harvest_lists',
        actorOrObjectId: id,
        echoPrerequisites: {
          requiredFlags: ['morningstar_harvest_tourney_opened'],
          forbiddenFlags: ['harvest_lists_desecrated'],
          requiredPriorNodeIds: [],
          anyOfNodeIds: [],
          requiredExhibitIds: [],
          requiredAppraisedRelicIds: ['c4_ms_relic_golden_sheaf_champion_chalice'],
          requiredDishTastedIds: ['c4_ms_dish_braided_honey_brioche_basket'],
          minEchoResonanceScore: 1,
        },
        worldEchoMutations: {
          setFlags: { oath_of_cinder_lists_sworn: true },
          clearFlags: [],
          factionStandingDeltas: { kingdom_morningstar: 15 },
          settlementProsperityDeltas: { morningstar_royal_capital: 8 },
          unlockLabyrinthShortcuts: [],
          spawnEchoEncounters: ['enc_morningstar_veteran_herald_envoy'],
          yieldsExhibitId: 'exhibit_cinder_lists_oath_rubbing',
          rumorBroadcastZh: '金穗比武场的古老誓约石台再度鸣响，王冠骑士与河谷农会重申共御灰烬寒潮的守望盟约。',
          echoResonanceGain: 2,
        },
        clueCrossReferences: [
          {
            targetNodeId: 'c3_ms_quest_charter_of_wheatwind_valley',
            targetMedium: 'appraised_hero_relic',
            targetLocationZh: '晨星王冠领麦风河谷',
            connectionSummaryZh: '石台背面的免税军粮条款与麦风河谷自治宪章同出一源。',
            deductionExhibitId: 'exhibit_cinder_lists_oath_rubbing',
          },
        ],
      });
    },
    buildVisual(ctx = {}) {
      return buildTourneyVoxelHandle(
        {
          assetId: id,
          category: 'prop',
          sharedMaterialKeys: ['voxel_morningstar_tourney_relic_shared'],
          grid,
          sculptFn: sculptCinderListsOathStele,
        },
        ctx
      );
    },
  });
})();

const TOURNEY_ENTRIES = Object.freeze(([
  ENTRY_BLD_GRANDSTAND,
  ENTRY_PREM_BAKERY_TEAHOUSE,
  ENTRY_FURN_BREAD_OVEN,
  ENTRY_FURN_LANCE_RACK,
  ENTRY_GARMENT_CUIRASS,
  ENTRY_GARMENT_BREECHES,
  ENTRY_WEP_TOURNEY_LANCE,
  ENTRY_INST_BANNER_TRUMPET,
  ENTRY_DISH_BRIOCHE_BASKET,
  ENTRY_DISH_APPLE_CIDER,
  ENTRY_RELIC_CHAMPION_CHALICE,
  ENTRY_SAGA_CINDER_LISTS,
]).map((entry) => upgradeMorningstarTourneyEntry(entry)));

const BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'LeasablePremisesArchetypeBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'InterconnectedSagaThreadNodeBase',
]);

const activePackDisposers = new Set();

const _phase2BasePack = Object.freeze({
  contractVersion: 1,
  packId: 'pack_c4_culture_morningstar_harvest_tourney',
  packVersion: '1.0.0',
  domain: PACK_DOMAIN,
  polityIds: Object.freeze([POLITY_ID]),
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: TOURNEY_ENTRIES,

  async load(scope) {
    const instances = TOURNEY_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    let cancelScopeHook = null;

    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
      activePackDisposers.delete(disposeLoaded);
      if (typeof cancelScopeHook === 'function') {
        const cancel = cancelScopeHook;
        cancelScopeHook = null;
        cancel();
      }
      instances.length = 0;
    };

    activePackDisposers.add(disposeLoaded);

    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      cancelScopeHook = scope.onDispose(() => {
        cancelScopeHook = null;
        disposeLoaded();
      });
    }

    return Object.freeze({
      packId: 'pack_c4_culture_morningstar_harvest_tourney',
      entries: TOURNEY_ENTRIES,
      instances: Object.freeze([...instances]),
      get disposed() {
        return disposed;
      },
      dispose: disposeLoaded,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('registerInto requires a valid WorldContentRegistry instance');
    }
    const dispatch = {
      ArchitecturalMassingAndDecayBase: 'registerArchitecturalMassingArchetype',
      LeasablePremisesArchetypeBase: 'registerLeasablePremisesArchetype',
      PlaceableInteriorFurnishingBase: 'registerPlaceableInteriorFurnishing',
      IsekaiRelicAndGuildArtifactBase: 'registerIsekaiRelicOrArtifact',
      MonsterCulinaryIngredientAndDishBase: 'registerMonsterCulinaryEntry',
      InterconnectedSagaThreadNodeBase: 'registerInterconnectedSagaNode',
    };
    let count = 0;
    for (const entry of TOURNEY_ENTRIES) {
      const method = dispatch[entry.baseClass];
      if (!method || typeof registry[method] !== 'function') {
        throw new Error(`Registry missing method "${method}" for baseClass "${entry.baseClass}"`);
      }
      registry[method](entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {
    for (const disposeFn of Array.from(activePackDisposers)) {
      disposeFn();
    }
    activePackDisposers.clear();
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c4_ms_furn_brick_dome_bread_oven: Object.freeze({ mod: _p3Mod0, vs: 0.02, span: Object.freeze([116, 132, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -1.08, y: 0.0, z: -0.88 }), max: Object.freeze({ x: 1.08, y: 2.56, z: 0.88 }) }), kineticParts: [] }),
  c4_ms_inst_royal_herald_banner_trumpet: Object.freeze({ mod: _p3Mod1, vs: 0.006, span: Object.freeze([152, 66, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.438, y: 0.0, z: -0.093 }), max: Object.freeze({ x: 0.438, y: 0.372, z: 0.093 }) }) }),
  c4_ms_wep_blunted_coronet_tourney_lance: Object.freeze({ mod: _p3Mod2, vs: 0.009, span: Object.freeze([36, 236, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1215, y: 0.0, z: -0.1215 }), max: Object.freeze({ x: 0.1215, y: 2.043, z: 0.1215 }) }) }),
  c4_ms_bld_royal_jousting_grandstand_pavilion: Object.freeze({ mod: _p3s2Mod0, vs: 0.1, span: Object.freeze([148, 116, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -6.25, y: 0.0, z: -4.45 }), max: Object.freeze({ x: 6.25, y: 11.5, z: 4.45 }) }), kineticParts: [{"node": "tourney_herald_bell", "kind": "tourney_herald_bell", "mode": "rotate", "axis": [1, 0, 0], "pivot": [0, 6.4, 3.7], "amplitude": 0.22, "periodSec": 3.6, "phase": 0.2}, {"node": "royal_pavilion_pennant_vane", "kind": "royal_pavilion_pennant_vane", "mode": "rotate", "axis": [0, 1, 0], "pivot": [0, 11, 0], "amplitude": 0.85, "periodSec": 7.5, "phase": 1}], furnishingMeta: {"buildingRole": "royal_tourney_grandstand", "storageProfile": {"kind": "tourney_trophy_chest", "slots": 16}, "interactionSockets": [{"id": "socket_south_concourse_portal", "role": "entrance", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.6}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.8}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 3}}}, {"id": "socket_herald_registration_counter", "role": "counter", "approachLocal": {"position": {"x": 2.2, "y": 0, "z": -1.6}}, "contactLocal": {"position": {"x": 2.2, "y": 0, "z": -2.2}}, "exitLocal": {"position": {"x": 2.2, "y": 0, "z": -1.2}}}, {"id": "socket_royal_throne_seat", "role": "seat", "approachLocal": {"position": {"x": 0, "y": 3.2, "z": 0}}, "contactLocal": {"position": {"x": 0, "y": 3.2, "z": -0.6}}, "exitLocal": {"position": {"x": 0, "y": 3.2, "z": 0.2}}}, {"id": "socket_tourney_trophy_chest", "role": "storage", "approachLocal": {"position": {"x": 2.8, "y": 0, "z": -2.6}}, "contactLocal": {"position": {"x": 2.8, "y": 0, "z": -3}}, "exitLocal": {"position": {"x": 2.8, "y": 0, "z": -2.4}}}, {"id": "socket_tourney_herald_bell", "role": "control", "part": "tourney_herald_bell", "approachLocal": {"position": {"x": 0, "y": 3.2, "z": 3}}, "contactLocal": {"position": {"x": 0, "y": 3.2, "z": 3.3}}, "exitLocal": {"position": {"x": 0, "y": 3.2, "z": 2.8}}}, {"id": "socket_royal_pavilion_pennant_vane", "role": "control", "part": "royal_pavilion_pennant_vane", "approachLocal": {"position": {"x": 0, "y": 3.2, "z": 1.2}}, "contactLocal": {"position": {"x": 0, "y": 3.2, "z": 0.8}}, "exitLocal": {"position": {"x": 0, "y": 3.2, "z": 1.6}}}]} }),
  c4_ms_prem_sunwheat_bakery_teahouse: Object.freeze({ mod: _p3s2Mod1, vs: 0.08, span: Object.freeze([160, 148, 136]), bounds: Object.freeze({ min: Object.freeze({ x: -5.4, y: 0.0, z: -4.52 }), max: Object.freeze({ x: 5.4, y: 10.96, z: 4.52 }) }), kineticParts: [{"node": "sunwheat_pretzel_guild_sign", "mode": "hinge", "axis": [1, 0, 0], "pivot": [2.36, 2.8, 3], "amplitude": 0.085, "speed": 1.12}], furnishingMeta: {"interactionSockets": [{"id": "sock_sunwheat_main_door", "approachLocal": {"position": {"x": -0.36, "y": 0.16, "z": 3.96}}, "contactLocal": {"position": {"x": -0.36, "y": 0.16, "z": 2.84}}, "exitLocal": {"position": {"x": -0.36, "y": 0.16, "z": 2.04}}}, {"id": "sock_sunwheat_pretzel_sign", "approachLocal": {"position": {"x": 2.36, "y": 0.16, "z": 3.64}}, "contactLocal": {"position": {"x": 2.36, "y": 2.24, "z": 3}}, "exitLocal": {"position": {"x": 2.36, "y": 0.16, "z": 3.8}}, "part": "sunwheat_pretzel_guild_sign"}, {"id": "sock_sunwheat_pastry_counter", "approachLocal": {"position": {"x": -1.96, "y": 0.16, "z": 0.92}}, "contactLocal": {"position": {"x": -2.92, "y": 0.88, "z": 0.92}}, "exitLocal": {"position": {"x": -1.8, "y": 0.16, "z": 0.92}}}, {"id": "sock_sunwheat_baking_oven", "approachLocal": {"position": {"x": 3, "y": 0.16, "z": -0.84}}, "contactLocal": {"position": {"x": 3.64, "y": 0.88, "z": -0.84}}, "exitLocal": {"position": {"x": 2.84, "y": 0.16, "z": -0.84}}}, {"id": "sock_sunwheat_oven_hearth", "approachLocal": {"position": {"x": 3, "y": 0.16, "z": -0.84}}, "contactLocal": {"position": {"x": 3.8, "y": 0.72, "z": -0.84}}, "exitLocal": {"position": {"x": 2.84, "y": 0.16, "z": -0.84}}}]} }),
  c4_ms_dish_braided_honey_brioche_basket: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([64, 22, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.162, y: 0.0, z: -0.096 }), max: Object.freeze({ x: 0.162, y: 0.096, z: 0.096 }) }) }),
  c4_ms_dish_cinnamon_baked_apple_cider_mug: Object.freeze({ mod: _p45Mod1, vs: 0.006, span: Object.freeze([54, 34, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.147, y: 0.0, z: -0.099 }), max: Object.freeze({ x: 0.147, y: 0.186, z: 0.099 }) }) }),
  c4_ms_furn_heraldic_lance_armor_rack: Object.freeze({ mod: _p45Mod2, vs: 0.02, span: Object.freeze([92, 108, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.84, y: 0.0, z: -0.36 }), max: Object.freeze({ x: 0.84, y: 2.1, z: 0.36 }) }) }),
  c4_ms_relic_golden_sheaf_champion_chalice: Object.freeze({ mod: _p45Mod3, vs: 0.00625, span: Object.freeze([60, 72, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1688, y: 0.0, z: -0.1094 }), max: Object.freeze({ x: 0.1688, y: 0.425, z: 0.1094 }) }) }),
  c4_ms_saga_oath_of_the_cinder_lists: Object.freeze({ mod: _p6aMod0, vs: 0.03125, span: Object.freeze([56, 76, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6406, y: 0, z: -0.6094 }), max: Object.freeze({ x: 0.6406, y: 2.3125, z: 0.6094 }) }) }),
});
import { applyWave15aV2Pack } from '../../wardrobe/wave15a_v2/wire.js';
import * as _w15aMod0 from '../../wardrobe/wave15a_v2/c4_ms_garment_tourney_champion_plate_cuirass.js';
const _WAVE15A_V2_OVERRIDES = Object.freeze({
  c4_ms_garment_tourney_champion_plate_cuirass: _w15aMod0,
});
import { applyWave15cV2Pack } from '../../wardrobe/wave15c_v2/wire.js';
import * as _w15cMod0 from '../../wardrobe/wave15c_v2/c4_ms_garment_harvest_wheat_ribbon_breeches.js';
const _WAVE15C_V2_OVERRIDES = Object.freeze({
  c4_ms_garment_harvest_wheat_ribbon_breeches: _w15cMod0,
});
export const pack = applyWave15cV2Pack(
  applyWave15aV2Pack(
  applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES),
  _WAVE15A_V2_OVERRIDES
),
  _WAVE15C_V2_OVERRIDES
);

export default pack;
