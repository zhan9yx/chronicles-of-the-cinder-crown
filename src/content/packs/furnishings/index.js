/**
 * @file src/content/packs/furnishings/index.js
 * Track C Carbon Subagent C1-07 / C5-08 Asset Pack: pack_c1_furnishings_interior_fixtures
 *
 * Exports 34 high-detail placeable interior micro-voxel furnishings (16 refined C1 core fixtures
 * + 18 Round C5 interior/wall-leaning/tabletop micro-voxel clusters) covering all 10 canonical
 * FURNISHING_SLOT_TYPES on PlaceableInteriorFurnishingBase, with 100% FurnishingAssetMeta,
 * grounded feet_bottom_center pivots, non-empty InteractionSockets, 6-BFS zero floating voxels,
 * >= 7 distinct colors per piece, and deterministic ResourceScope disposal.
 */

import { PlaceableInteriorFurnishingBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  CONTRACT_VERSION,
  FURNISHING_SLOT_TYPES,
} from '../../../contracts/validators.js';
import { FURNISHING_RECIPE_MAP } from './furnishingRecipes.js';
import { upgradeFurnishingPart1Entry } from './mastercraftPart1.js';
import { upgradeFurnishingPart2Entry } from './mastercraftPart2.js';
import {
  FURNISHING_SHARED_MATERIAL_KEYS,
  FURNISHING_VOXEL_SIZE_M,
  buildFurnishingVisualHandle,
  instantiateFurnishingMeshData,
} from './voxelFurnishingMesher.js';
import { applyPhase2Pack } from '../phase2Wire.js';
import * as _p2Mod0 from './at4_p2_c1_furn_apothecary_herb_drawer_cabinet.js';
import * as _p2Mod1 from './at4_p2_c1_furn_ironwood_riveted_bar_counter.js';
import * as _p2Mod2 from './at4_p2_c1_furn_mithril_clasped_camphor_chest.js';
import * as _p2Mod3 from './at4_p2_c1_furn_oak_abacus_shop_counter.js';
import * as _p2Mod4 from './at4_p2_c1_furn_octagonal_oak_ale_cask_rack.js';
import * as _p2Mod5 from './at4_p2_c1_furn_tiered_curio_display_shelf.js';
import * as _p2Mod6 from './at4_p2_c1_furn_trestle_feast_dining_table.js';
import * as _p2Mod7 from './at4_p2_c5_furn_apothecary_rafter_herb_drying_frame.js';
import * as _p2Mod8 from './at4_p2_c5_furn_bakery_tiered_pastry_cooling_rack.js';
import * as _p2Mod9 from './at4_p2_c5_furn_entryway_cloak_lantern_boot_bench.js';
import * as _p2Mod10 from './at4_p2_c5_furn_guild_abacus_ledger_teller_counter.js';
import * as _p2Mod11 from './at4_p2_c5_furn_heraldic_tapestry_polearm_rack.js';
import * as _p2Mod12 from './at4_p2_c5_furn_kitchen_hanging_copper_pans_hutch.js';
import * as _p2Mod13 from './at4_p2_c5_furn_larder_waxed_cheese_cured_ham_rack.js';
import * as _p2Mod14 from './at4_p2_c5_furn_navigator_octagonal_globe_chart_chest.js';
import * as _p2Mod15 from './at4_p2_c5_furn_scholar_bookcase_scattered_scrolls.js';
import * as _p2Mod16 from './at4_p2_c5_furn_tavern_double_cask_tankard_rack.js';
import * as _p3Mod0 from './p3a_masonry_copperpot_cooking_hearth.js';
import * as _p3Mod1 from './p3a_roasting_spit_tavern_hearth.js';
import * as _p3Mod2 from './p3a_masonry_fireplace_irons_log_basket.js';
import * as _p3Mod3 from './p3a_smithy_leather_bellows_coal_forge.js';
import * as _p45Mod0 from './p5f_brass_six_arm_candelabra.js';
import * as _p45Mod1 from './p5f_carved_guild_standing_signboard.js';
import * as _p45Mod2 from './p5f_clockwork_alchemical_workbench.js';
import * as _p45Mod3 from './p5f_dwarven_bellows_forge_anvil.js';
import * as _p45Mod4 from './p5f_pine_traveler_bunk_bed.js';
import * as _p45Mod5 from './p5f_wrought_iron_wagonwheel_chandelier_stand.js';
import * as _w8aMod0 from './standalone/w8_atomic_c1_furn_embroidered_companion_pet_bed.js';
import * as _w8aMod1 from './standalone/w8_atomic_c1_furn_morningstar_canopy_four_poster_bed.js';
import * as _w8aMod2 from './standalone/w8_atomic_c5_furn_carved_four_poster_draped_bed.js';
import * as _w8aMod3 from './standalone/w8_atomic_c5_furn_corner_terracotta_fern_candelabrum.js';

export const NINE_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

/**
 * Builds a canonical SocketTransform (with column-major localMatrix) for a yaw rotation
 * around +Y at a local meter offset relative to the furnishing bottom-center pivot (0, 0, 0).
 */
function makeLocalSocketTransform(socketId, x, y, z, yawRad = 0, parentBoneId = 'root') {
  const half = yawRad * 0.5;
  const sinHalf = round4(Math.sin(half));
  const cosHalf = round4(Math.cos(half));
  const cosYaw = round4(Math.cos(yawRad));
  const sinYaw = round4(Math.sin(yawRad));
  const px = round4(x);
  const py = round4(y);
  const pz = round4(z);

  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation: Object.freeze({ x: 0, y: sinHalf, z: 0, w: cosHalf }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
    localMatrix: Object.freeze([
      cosYaw, 0, -sinYaw, 0,
      0, 1, 0, 0,
      sinYaw, 0, cosYaw, 0,
      px, py, pz, 1,
    ]),
  });
}

function makeInteractionSocket({
  entityId,
  socketIdOverride = null,
  socketSuffix,
  part = null,
  labelZh = null,
  exitLabelZh = null,
  actionId,
  actorAnchor = 'feet',
  approachPos,
  contactPos,
  exitPos,
  yawRad = Math.PI,
  approachRadius = 0.62,
  facingTolerance = 0.2618,
  alignDuration = 0.24,
}) {
  const socketId = socketIdOverride || `sock_${entityId}_${socketSuffix}`;
  return Object.freeze({
    id: socketId,
    entityId,
    floorId: 0,
    actionId,
    ...(part ? { part } : {}),
    ...(labelZh ? { labelZh } : {}),
    ...(exitLabelZh ? { exitLabelZh } : {}),
    approachLocal: makeLocalSocketTransform(`${socketId}_approach`, approachPos.x, approachPos.y, approachPos.z, yawRad),
    contactLocal: makeLocalSocketTransform(`${socketId}_contact`, contactPos.x, contactPos.y, contactPos.z, yawRad),
    exitLocal: makeLocalSocketTransform(`${socketId}_exit`, exitPos.x, exitPos.y, exitPos.z, yawRad),
    actorAnchor,
    approachRadius,
    facingTolerance,
    alignDuration,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

function makeAabbCollider(entityId, suffix, min, max, tag) {
  return Object.freeze({
    id: `col_${entityId}_${suffix}`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entityId,
    floorId: 0,
    revision: 1,
    tag,
    bounds: Object.freeze({
      min: Object.freeze({ x: min.x, y: min.y, z: min.z }),
      max: Object.freeze({ x: max.x, y: max.y, z: max.z }),
    }),
  });
}

function makeIconRecipe(entityId) {
  return Object.freeze({
    recipeId: `icon_${entityId}`,
    assetId: entityId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${entityId}`,
    azimuthDeg: 38,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([FURNISHING_SHARED_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([FURNISHING_SHARED_MATERIAL_KEYS[1]]),
    fixedMaterialIds: Object.freeze([FURNISHING_SHARED_MATERIAL_KEYS[1]]),
  });
}

function createFurnishingEntry(spec) {
  const {
    id,
    name,
    nameEn,
    lore,
    tags,
    functionalSlotType,
    footprintW,
    footprintD,
    heightM,
    requiresFrontAccessClearance = true,
    purchaseCostGp,
    voxelPalette,
    boundsMin,
    boundsMax,
    extraColliders = [],
    socketsSpec,
    contributionSpec,
    declaredPrimitives,
    declaredVertices,
    declaredDrawCalls = 2,
  } = spec;

  const recipeFn = FURNISHING_RECIPE_MAP[id];
  if (typeof recipeFn !== 'function') {
    throw new Error(`[pack_c1_furnishings_interior_fixtures] Missing voxel recipe for "${id}"`);
  }

  const bounds = Object.freeze({
    min: Object.freeze({ x: boundsMin.x, y: 0, z: boundsMin.z }),
    max: Object.freeze({ x: boundsMax.x, y: heightM, z: boundsMax.z }),
  });

  const colliders = Object.freeze([
    makeAabbCollider(id, 'body', bounds.min, bounds.max, functionalSlotType),
    ...extraColliders,
  ]);

  const interactionSockets = Object.freeze(
    socketsSpec.map((s) =>
      makeInteractionSocket({
        entityId: id,
        ...s,
      })
    )
  );

  const iconRecipe = makeIconRecipe(id);

  const normalizedContribution = Object.freeze({
    comfortScoreDelta: contributionSpec.comfortScoreDelta,
    displaySlotCapacity: contributionSpec.displaySlotCapacity,
    storageSlotCapacity: contributionSpec.storageSlotCapacity,
    customerSeatCapacity: contributionSpec.customerSeatCapacity,
    lightRadiusM: contributionSpec.lightRadiusM,
  });

  const frozenSupportRects = Array.isArray(spec.supportRects)
    ? Object.freeze(spec.supportRects.map((r) => Object.freeze({ ...r })))
    : undefined;
  const frozenArticulations = Array.isArray(spec.articulations)
    ? Object.freeze(
        spec.articulations.map((a) =>
          Object.freeze({
            ...a,
            axis: Object.freeze([...a.axis]),
            ...(a.pivot ? { pivot: Object.freeze([...a.pivot]) } : {}),
          })
        )
      )
    : undefined;
  const frozenStorageProfile = spec.storageProfile
    ? Object.freeze({
        ...spec.storageProfile,
        ...(spec.storageProfile.lootTags
          ? { lootTags: Object.freeze([...spec.storageProfile.lootTags]) }
          : {}),
      })
    : undefined;

  const furnishingMeta = Object.freeze({
    ...(spec.role ? { role: spec.role } : {}),
    functionalSlotType,
    ...(spec.interactionType ? { interactionType: spec.interactionType } : {}),
    ...(Number.isFinite(spec.motionClearanceM) ? { motionClearanceM: spec.motionClearanceM } : {}),
    ...(Number.isFinite(spec.surfaceTopY) ? { surfaceTopY: spec.surfaceTopY } : {}),
    ...(frozenSupportRects ? { supportRects: frozenSupportRects, supportsClutter: true } : {}),
    ...(frozenArticulations ? { articulations: frozenArticulations } : {}),
    ...(frozenStorageProfile ? { storageProfile: frozenStorageProfile } : {}),
    footprintW,
    footprintD,
    heightM,
    requiresFrontAccessClearance,
    colliders,
    interactionSockets,
    contributionSpec: normalizedContribution,
    iconRecipe,
  });

  const budget = Object.freeze({
    category: 'furnishing',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 96,
    declaredPrimitives,
    maxVertices: 4800,
    declaredVertices,
    maxDrawCalls: 2,
    declaredDrawCalls,
    sharedMaterialKeys: FURNISHING_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: FURNISHING_VOXEL_SIZE_M,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const buildVoxelMeshFn = (materials = null, voxelSize = FURNISHING_VOXEL_SIZE_M, variantSeed = 0, entity = null) => {
    const meshData = instantiateFurnishingMeshData(id, recipeFn, {
      voxelSizeMeters: voxelSize,
      variantSeed,
      prosperityState: 'flourishing',
    });
    return {
      furnishingId: entity?.id ?? id,
      functionalSlotType,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      voxelSizeM: voxelSize,
      dimensionsM: {
        widthM: round4(bounds.max.x - bounds.min.x),
        depthM: round4(bounds.max.z - bounds.min.z),
        heightM,
      },
      palette: voxelPalette,
      variantSeed,
      isMicroVoxelConstruct: true,
      primitiveCount: meshData.primitiveCount,
      floatingVoxelCount: meshData.floatingVoxelCount,
      distinctColorCount: meshData.distinctColorCount,
      vertexCount: meshData.totalVertices,
      drawCalls: meshData.drawCalls,
      bounds: meshData.computedBounds,
      partTags: meshData.partTags,
      subMeshes: meshData.subMeshes,
    };
  };

  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'furnishing',
    domain: 'furnishings',
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: Object.freeze([...tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    furnishingMeta,
    createInstance() {
      return new PlaceableInteriorFurnishingBase({
        id,
        name,
        nameEn,
        lore,
        tags: [...tags],
        icon: iconRecipe.recipeId,
        functionalSlotType,
        footprintW,
        footprintD,
        heightM,
        voxelSize: FURNISHING_VOXEL_SIZE_M,
        purchaseCostGp,
        requiresFrontAccessClearance,
        contributionSpec: normalizedContribution,
        voxelPalette,
        buildVoxelMeshFn,
      });
    },
    buildVisual(ctx = {}) {
      return buildFurnishingVisualHandle(id, recipeFn, ctx);
    },
  });
}

const FURNISHING_SPECS = [
  // =========================================================================
  // Round C1 Original 16 Core Furnishings (Refined in Round C5, IDs 100% intact)
  // =========================================================================

  // 1. counter (3x1)
  {
    id: 'c1_furn_oak_abacus_shop_counter',
    name: '橡木算盘账房掌柜台',
    nameEn: 'Oak Abacus Shopkeeper Ledger Counter',
    lore: '晨星商行制式三尺厚橡木掌柜台，正面设倒角踢脚线与三扇防潮护墙芯板，转角加固铆钉铁合页，台面陈列黄铜算盘、天平、火漆印垫与牛皮总账，台后暗藏双屉铜拉手银钱匣。',
    tags: ['furnishing', 'counter', 'shop', 'oak', 'abacus', 'kingdom_morningstar'],
    functionalSlotType: 'counter',
    footprintW: 3,
    footprintD: 1,
    heightM: 1.2,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 78,
    voxelPalette: { primaryHex: 0x734e30, secondaryHex: 0x543822, accentHex: 0xc99b42, emissiveHex: 0xe3d6b8 },
    boundsMin: { x: -1.08, z: -0.36 },
    boundsMax: { x: 1.08, z: 0.36 },
    declaredPrimitives: 30,
    declaredVertices: 4468,
    contributionSpec: {
      comfortScoreDelta: 3,
      displaySlotCapacity: 4,
      storageSlotCapacity: 6,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    surfaceTopY: 0.992,
    supportRects: [{ x: -0.28, z: 0.296, hx: 0.72, hz: 0.068 }],
    socketsSpec: [
      {
        socketSuffix: 'customer_front',
        actionId: 'trade_at_counter',
        actorAnchor: 'feet',
        approachPos: { x: -0.36, y: 0, z: 0.92 },
        contactPos: { x: -0.36, y: 0, z: 0.62 },
        exitPos: { x: -0.36, y: 0, z: 1.05 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'clerk_rear',
        actionId: 'tend_shop_counter',
        actorAnchor: 'feet',
        approachPos: { x: 0.36, y: 0, z: 0.92 },
        contactPos: { x: 0.36, y: 0, z: 0.62 },
        exitPos: { x: 0.36, y: 0, z: 1.05 },
        yawRad: Math.PI,
      },
    ],
  },

  // 2. counter (3x2)
  {
    id: 'c1_furn_ironwood_riveted_bar_counter',
    name: '铁木铆铜酒馆曲尺吧台',
    nameEn: 'Ironwood Copper-Riveted L-Shaped Tavern Bar',
    lore: '以南洋与铜砧交界铁木厚板榫接而成的曲尺形酒馆吧台，台沿收出倒角挡水线脚，转角包覆红铜防撞铆带，内侧配铜拉手零钱抽屉，台面竖立双路黄铜酒柱、锡镴酒杯与翠绿烈酒瓶。',
    tags: ['furnishing', 'counter', 'tavern', 'ironwood', 'bar', 'commonwealth_copperanvil'],
    functionalSlotType: 'counter',
    footprintW: 3,
    footprintD: 2,
    heightM: 1.2,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 118,
    voxelPalette: { primaryHex: 0x523726, secondaryHex: 0x3b281c, accentHex: 0xd1a249, emissiveHex: 0xb8733d },
    boundsMin: { x: -1.08, z: -0.66 },
    boundsMax: { x: 1.02, z: 0.66 },
    declaredPrimitives: 33,
    declaredVertices: 3892,
    contributionSpec: {
      comfortScoreDelta: 4,
      displaySlotCapacity: 5,
      storageSlotCapacity: 8,
      customerSeatCapacity: 2,
      lightRadiusM: 0,
    },
    surfaceTopY: 1.116,
    supportRects: [{ x: -0.675, z: 0.324, hx: 0.29, hz: 0.25 }],
    socketsSpec: [
      {
        socketSuffix: 'patron_west',
        actionId: 'order_drink_at_bar',
        actorAnchor: 'feet',
        approachPos: { x: -0.48, y: 0, z: 1.12 },
        contactPos: { x: -0.48, y: 0, z: 0.84 },
        exitPos: { x: -0.48, y: 0, z: 1.26 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'patron_east',
        actionId: 'order_drink_at_bar',
        actorAnchor: 'feet',
        approachPos: { x: 0.48, y: 0, z: 1.12 },
        contactPos: { x: 0.48, y: 0, z: 0.84 },
        exitPos: { x: 0.48, y: 0, z: 1.26 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'barkeep_inner',
        actionId: 'tend_tavern_bar',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 1.14 },
        contactPos: { x: 0, y: 0, z: 0.84 },
        exitPos: { x: 0, y: 0, z: 1.28 },
        yawRad: Math.PI,
      },
    ],
  },

  // 3. display_shelf (2x1)
  {
    id: 'c1_furn_tiered_curio_display_shelf',
    name: '多格雕花百货陈列博古架',
    nameEn: 'Tiered Carved Curio Merchandise Display Shelf',
    lore: '错落有致的深色花梨木博古展示架，顶部饰回纹透雕牙板，底层设倒角裙边与铆钉铁合页双门暗柜，错层展格内陈列青瓷瓶、古卷捆、朱漆盒与黄铜星盘奇珍。',
    tags: ['furnishing', 'display_shelf', 'curio', 'retail', 'carved_wood', 'concord_emerald_bough'],
    functionalSlotType: 'display_shelf',
    footprintW: 2,
    footprintD: 1,
    heightM: 2.04,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 92,
    voxelPalette: { primaryHex: 0x633a28, secondaryHex: 0x45281c, accentHex: 0xcfa148, emissiveHex: 0x8fb3a3 },
    boundsMin: { x: -0.66, z: -0.24 },
    boundsMax: { x: 0.66, z: 0.36 },
    declaredPrimitives: 33,
    declaredVertices: 4184,
    contributionSpec: {
      comfortScoreDelta: 4,
      displaySlotCapacity: 10,
      storageSlotCapacity: 2,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    surfaceTopY: 0.465,
    supportRects: [{ x: -0.2175, z: 0, hx: 0.08, hz: 0.145 }],
    socketsSpec: [
      {
        socketSuffix: 'browse_front',
        actionId: 'inspect_display_goods',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.9 },
        contactPos: { x: 0, y: 0, z: 0.62 },
        exitPos: { x: 0, y: 0, z: 1.05 },
        yawRad: Math.PI,
      },
    ],
  },

  // 4. storage_chest / articulated 5x4 apothecary cabinet (2x1)
  {
    id: 'c1_furn_apothecary_herb_drawer_cabinet',
    name: '百草药斗琉璃展陈柜',
    nameEn: 'Hundred-Herb Drawer and Glazed Apothecary Cabinet',
    lore: '雾沼药师结社常用的防潮樟木药柜，下半部排布二十口带白瓷药名签牌与黄铜拉手的百草药斗，中层青石台面预留净空分药操作区并配捣药铜臼与天平，上半部琉璃柜内陈列琥珀与翠绿药酊瓶及倒挂干草束。',
    tags: ['furnishing', 'storage_chest', 'display_shelf', 'apothecary', 'herb_cabinet', 'neutral_mistfen_apothecary_coven'],
    role: 'storage',
    functionalSlotType: 'storage_chest',
    interactionType: 'store',
    motionClearanceM: 0.32,
    surfaceTopY: 0.9,
    supportRects: [{ x: -0.195, z: 0.165, hx: 0.185, hz: 0.095 }],
    articulations: [
      { node: 'drawer_r0_c0', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'drawer_r0_c1', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'drawer_r0_c2', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'drawer_r0_c3', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'drawer_r0_c4', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'drawer_r1_c0', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'drawer_r1_c1', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'drawer_r1_c2', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'drawer_r1_c3', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'drawer_r1_c4', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'drawer_r2_c0', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'drawer_r2_c1', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'drawer_r2_c2', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'drawer_r2_c3', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'drawer_r2_c4', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'drawer_r3_c0', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'drawer_r3_c1', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'drawer_r3_c2', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'drawer_r3_c3', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'drawer_r3_c4', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
    ],
    storageProfile: {
      kind: 'cabinet',
      slots: 20,
      lockable: true,
      locked: false,
      lootTags: ['herb', 'reagent', 'alchemical'],
    },
    footprintW: 2,
    footprintD: 1,
    heightM: 1.98,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 104,
    voxelPalette: { primaryHex: 0x6e4b31, secondaryHex: 0x4c3422, accentHex: 0xd1a34b, emissiveHex: 0x9dc2bd },
    boundsMin: { x: -0.72, z: -0.3 },
    boundsMax: { x: 0.72, z: 0.36 },
    declaredPrimitives: 30,
    declaredVertices: 3872,
    contributionSpec: {
      comfortScoreDelta: 3,
      displaySlotCapacity: 8,
      storageSlotCapacity: 20,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    socketsSpec: [
      {
        socketIdOverride: 'drawer_r0_c0',
        socketSuffix: 'drawer_r0_c0',
        part: 'drawer_r0_c0',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: -0.48, y: 0, z: 0.94 },
        contactPos: { x: -0.48, y: 0, z: 0.64 },
        exitPos: { x: -0.48, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'drawer_r0_c1',
        socketSuffix: 'drawer_r0_c1',
        part: 'drawer_r0_c1',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: -0.24, y: 0, z: 0.94 },
        contactPos: { x: -0.24, y: 0, z: 0.64 },
        exitPos: { x: -0.24, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'drawer_r0_c2',
        socketSuffix: 'drawer_r0_c2',
        part: 'drawer_r0_c2',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.94 },
        contactPos: { x: 0, y: 0, z: 0.64 },
        exitPos: { x: 0, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'drawer_r0_c3',
        socketSuffix: 'drawer_r0_c3',
        part: 'drawer_r0_c3',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: 0.24, y: 0, z: 0.94 },
        contactPos: { x: 0.24, y: 0, z: 0.64 },
        exitPos: { x: 0.24, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'drawer_r0_c4',
        socketSuffix: 'drawer_r0_c4',
        part: 'drawer_r0_c4',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: 0.48, y: 0, z: 0.94 },
        contactPos: { x: 0.48, y: 0, z: 0.64 },
        exitPos: { x: 0.48, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'drawer_r1_c0',
        socketSuffix: 'drawer_r1_c0',
        part: 'drawer_r1_c0',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: -0.48, y: 0, z: 0.94 },
        contactPos: { x: -0.48, y: 0, z: 0.64 },
        exitPos: { x: -0.48, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'drawer_r1_c1',
        socketSuffix: 'drawer_r1_c1',
        part: 'drawer_r1_c1',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: -0.24, y: 0, z: 0.94 },
        contactPos: { x: -0.24, y: 0, z: 0.64 },
        exitPos: { x: -0.24, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'drawer_r1_c2',
        socketSuffix: 'drawer_r1_c2',
        part: 'drawer_r1_c2',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.94 },
        contactPos: { x: 0, y: 0, z: 0.64 },
        exitPos: { x: 0, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'drawer_r1_c3',
        socketSuffix: 'drawer_r1_c3',
        part: 'drawer_r1_c3',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: 0.24, y: 0, z: 0.94 },
        contactPos: { x: 0.24, y: 0, z: 0.64 },
        exitPos: { x: 0.24, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'drawer_r1_c4',
        socketSuffix: 'drawer_r1_c4',
        part: 'drawer_r1_c4',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: 0.48, y: 0, z: 0.94 },
        contactPos: { x: 0.48, y: 0, z: 0.64 },
        exitPos: { x: 0.48, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'drawer_r2_c0',
        socketSuffix: 'drawer_r2_c0',
        part: 'drawer_r2_c0',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: -0.48, y: 0, z: 0.94 },
        contactPos: { x: -0.48, y: 0, z: 0.64 },
        exitPos: { x: -0.48, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'drawer_r2_c1',
        socketSuffix: 'drawer_r2_c1',
        part: 'drawer_r2_c1',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: -0.24, y: 0, z: 0.94 },
        contactPos: { x: -0.24, y: 0, z: 0.64 },
        exitPos: { x: -0.24, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'drawer_r2_c2',
        socketSuffix: 'drawer_r2_c2',
        part: 'drawer_r2_c2',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.94 },
        contactPos: { x: 0, y: 0, z: 0.64 },
        exitPos: { x: 0, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'drawer_r2_c3',
        socketSuffix: 'drawer_r2_c3',
        part: 'drawer_r2_c3',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: 0.24, y: 0, z: 0.94 },
        contactPos: { x: 0.24, y: 0, z: 0.64 },
        exitPos: { x: 0.24, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'drawer_r2_c4',
        socketSuffix: 'drawer_r2_c4',
        part: 'drawer_r2_c4',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: 0.48, y: 0, z: 0.94 },
        contactPos: { x: 0.48, y: 0, z: 0.64 },
        exitPos: { x: 0.48, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'drawer_r3_c0',
        socketSuffix: 'drawer_r3_c0',
        part: 'drawer_r3_c0',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: -0.48, y: 0, z: 0.94 },
        contactPos: { x: -0.48, y: 0, z: 0.64 },
        exitPos: { x: -0.48, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'drawer_r3_c1',
        socketSuffix: 'drawer_r3_c1',
        part: 'drawer_r3_c1',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: -0.24, y: 0, z: 0.94 },
        contactPos: { x: -0.24, y: 0, z: 0.64 },
        exitPos: { x: -0.24, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'drawer_r3_c2',
        socketSuffix: 'drawer_r3_c2',
        part: 'drawer_r3_c2',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.94 },
        contactPos: { x: 0, y: 0, z: 0.64 },
        exitPos: { x: 0, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'drawer_r3_c3',
        socketSuffix: 'drawer_r3_c3',
        part: 'drawer_r3_c3',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: 0.24, y: 0, z: 0.94 },
        contactPos: { x: 0.24, y: 0, z: 0.64 },
        exitPos: { x: 0.24, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'drawer_r3_c4',
        socketSuffix: 'drawer_r3_c4',
        part: 'drawer_r3_c4',
        labelZh: '拉开百草药斗',
        exitLabelZh: '推回百草药斗',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: 0.48, y: 0, z: 0.94 },
        contactPos: { x: 0.48, y: 0, z: 0.64 },
        exitPos: { x: 0.48, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
    ],
  },

  // 5. workbench_anvil (2x2)
  {
    id: 'c1_furn_dwarven_bellows_forge_anvil',
    name: '铜砧双风箱锻造铁砧台',
    nameEn: 'Copperanvil Twin-Bellows Smithing Forge and Anvil',
    lore: '铺设倒角玄武岩防火地台的矮人锻造工位，铆铜铁箍老橡木墩上安放阶梯尖角重型铁砧、锻锤与烧红铁坯，后侧石砌炭炉连接铆钉合页双室风箱与搁有火钳的淬火木槽。',
    tags: ['furnishing', 'workbench_anvil', 'forge', 'anvil', 'bellows', 'commonwealth_copperanvil'],
    functionalSlotType: 'workbench_anvil',
    footprintW: 2,
    footprintD: 2,
    heightM: 1.14,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 145,
    voxelPalette: { primaryHex: 0x565c66, secondaryHex: 0x6b482e, accentHex: 0xc9963e, emissiveHex: 0xf07826 },
    boundsMin: { x: -0.66, z: -0.66 },
    boundsMax: { x: 0.72, z: 0.66 },
    declaredPrimitives: 35,
    declaredVertices: 4424,
    contributionSpec: {
      comfortScoreDelta: 2,
      displaySlotCapacity: 1,
      storageSlotCapacity: 4,
      customerSeatCapacity: 0,
      lightRadiusM: 3.8,
    },
    surfaceTopY: 0.765,
    supportRects: [{ x: -0.7055, z: 0.357, hx: 0.085, hz: 0.2805 }],
    socketsSpec: [
      {
        socketSuffix: 'smith_front',
        actionId: 'forge_at_anvil',
        actorAnchor: 'feet',
        approachPos: { x: -0.18, y: 0, z: 1.18 },
        contactPos: { x: -0.18, y: 0, z: 0.88 },
        exitPos: { x: -0.18, y: 0, z: 1.32 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'bellows_side',
        actionId: 'pump_forge_bellows',
        actorAnchor: 'feet',
        approachPos: { x: 0.48, y: 0, z: 1.18 },
        contactPos: { x: 0.48, y: 0, z: 0.88 },
        exitPos: { x: 0.48, y: 0, z: 1.32 },
        yawRad: Math.PI,
      },
    ],
  },

  // 6. workbench_anvil (2x1)
  {
    id: 'c1_furn_clockwork_alchemical_workbench',
    name: '考工蒸馏器炼金调香台',
    nameEn: 'Clockwork Alembic Alchemical Perfumery Workbench',
    lore: '发条遗迹考工学会设计的倒角胡桃木嵌青石耐蚀实验台，下带铜拉手双抽屉与铜箍试剂箱，台面配备火酒铜炉、八角红铜曲颈蒸馏釜、摊开配方手札、齿轮控温柱与多色试液架。',
    tags: ['furnishing', 'workbench_anvil', 'alchemy', 'clockwork', 'neutral_clockwork_relic_expedition'],
    functionalSlotType: 'workbench_anvil',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.38,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 132,
    voxelPalette: { primaryHex: 0x694730, secondaryHex: 0x3e464f, accentHex: 0xb86f40, emissiveHex: 0x63d2ff },
    boundsMin: { x: -0.72, z: -0.36 },
    boundsMax: { x: 0.72, z: 0.36 },
    declaredPrimitives: 32,
    declaredVertices: 4364,
    contributionSpec: {
      comfortScoreDelta: 3,
      displaySlotCapacity: 2,
      storageSlotCapacity: 4,
      customerSeatCapacity: 0,
      lightRadiusM: 1.8,
    },
    surfaceTopY: 0.855,
    supportRects: [{ x: -0.3675, z: 0.2025, hx: 0.28, hz: 0.072 }],
    socketsSpec: [
      {
        socketSuffix: 'craft_front',
        actionId: 'brew_alchemy_at_bench',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.94 },
        contactPos: { x: 0, y: 0, z: 0.64 },
        exitPos: { x: 0, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
    ],
  },

  // 7. cooking_hearth (2x2)
  {
    id: 'c1_furn_masonry_copperpot_cooking_hearth',
    name: '青石烟罩铜锅炖煮灶台',
    nameEn: 'Bluestone Smoke-Hood Copper Cauldron Cooking Hearth',
    lore: '砌筑严实的青石大灶，带铆钉铁合页灰门，膛内红炭余烬映亮铸铁炉板与八角锤纹双耳炖肉铜锅，侧附厚橡木砧板、砍骨刀与粗陶盐罐，上方叠涩出挑青石聚烟罩。',
    tags: ['furnishing', 'cooking_hearth', 'kitchen', 'copperpot', 'bluestone', 'kingdom_morningstar'],
    functionalSlotType: 'cooking_hearth',
    footprintW: 2,
    footprintD: 2,
    heightM: 2.28,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 138,
    voxelPalette: { primaryHex: 0x5b6770, secondaryHex: 0x475159, accentHex: 0xc26d3d, emissiveHex: 0xf27927 },
    boundsMin: { x: -0.66, z: -0.66 },
    boundsMax: { x: 0.66, z: 0.66 },
    declaredPrimitives: 30,
    declaredVertices: 4208,
    contributionSpec: {
      comfortScoreDelta: 5,
      displaySlotCapacity: 1,
      storageSlotCapacity: 3,
      customerSeatCapacity: 0,
      lightRadiusM: 5.8,
    },
    socketsSpec: [
      {
        socketSuffix: 'cook_front',
        actionId: 'cook_at_hearth',
        actorAnchor: 'feet',
        approachPos: { x: -0.12, y: 0, z: 1.08 },
        contactPos: { x: -0.12, y: 0, z: 0.8 },
        exitPos: { x: -0.12, y: 0, z: 1.22 },
        yawRad: Math.PI,
      },
    ],
  },

  // 8. cooking_hearth (3x2)
  {
    id: 'c1_furn_roasting_spit_tavern_hearth',
    name: '酒馆炭火转叉烤肉大壁炉',
    nameEn: 'Tavern Charcoal Roasting-Spit Grand Fireplace',
    lore: '北境与王都旅店核心的三开间条石大壁炉，劈柴赤炭之上架设手摇铸铁转叉与蜜汁烤兽腿，下方置黄铜接油盘与淋油铜勺，倒角橡木壁炉架上摆满温酒铜杯与香料陶罐。',
    tags: ['furnishing', 'cooking_hearth', 'fireplace', 'tavern', 'roasting_spit', 'marches_ironthorn'],
    functionalSlotType: 'cooking_hearth',
    footprintW: 3,
    footprintD: 2,
    heightM: 2.52,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 185,
    voxelPalette: { primaryHex: 0x646a73, secondaryHex: 0x4d5259, accentHex: 0xcfa046, emissiveHex: 0xffc247 },
    boundsMin: { x: -1.02, z: -0.66 },
    boundsMax: { x: 1.02, z: 0.66 },
    declaredPrimitives: 31,
    declaredVertices: 4044,
    contributionSpec: {
      comfortScoreDelta: 8,
      displaySlotCapacity: 2,
      storageSlotCapacity: 2,
      customerSeatCapacity: 0,
      lightRadiusM: 7.5,
    },
    socketsSpec: [
      {
        socketSuffix: 'turn_spit',
        actionId: 'roast_at_tavern_spit',
        actorAnchor: 'feet',
        approachPos: { x: 0.42, y: 0, z: 1.08 },
        contactPos: { x: 0.42, y: 0, z: 0.82 },
        exitPos: { x: 0.42, y: 0, z: 1.24 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'warm_hands',
        actionId: 'warm_by_hearth',
        actorAnchor: 'feet',
        approachPos: { x: -0.36, y: 0, z: 1.12 },
        contactPos: { x: -0.36, y: 0, z: 0.86 },
        exitPos: { x: -0.36, y: 0, z: 1.26 },
        yawRad: Math.PI,
      },
    ],
  },

  // 9. bed_rest (2x3)
  {
    id: 'c1_furn_morningstar_canopy_four_poster_bed',
    name: '晨星雕花橡木四柱帷幔床',
    nameEn: 'Morningstar Carved Oak Canopy Four-Poster Bed',
    lore: '晨星王都贵族宅邸偏爱的四柱雕花大床，床侧设铜拉手暗屉与铆钉床尾护角，床头镶嵌鎏金日曜徽章，四角立柱承托织锦顶篷与束金绳暗红垂幔，铺陈厚实亚麻软垫与双枕。',
    tags: ['furnishing', 'bed_rest', 'canopy_bed', 'oak', 'noble', 'kingdom_morningstar'],
    functionalSlotType: 'bed_rest',
    footprintW: 2,
    footprintD: 3,
    heightM: 2.34,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 175,
    voxelPalette: { primaryHex: 0x6b482e, secondaryHex: 0x7d3238, accentHex: 0xd6a84b, emissiveHex: 0xe8dfc8 },
    boundsMin: { x: -0.66, z: -1.02 },
    boundsMax: { x: 0.66, z: 1.02 },
    declaredPrimitives: 42,
    declaredVertices: 4500,
    contributionSpec: {
      comfortScoreDelta: 10,
      displaySlotCapacity: 0,
      storageSlotCapacity: 2,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    socketsSpec: [
      {
        socketSuffix: 'sleep_west',
        actionId: 'sleep_in_bed',
        actorAnchor: 'pelvis',
        approachPos: { x: -0.48, y: 0, z: 1.5 },
        contactPos: { x: -0.3, y: 0.72, z: 0.12 },
        exitPos: { x: -0.48, y: 0, z: 1.64 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'sleep_east',
        actionId: 'sleep_in_bed',
        actorAnchor: 'pelvis',
        approachPos: { x: 0.48, y: 0, z: 1.5 },
        contactPos: { x: 0.3, y: 0.72, z: 0.12 },
        exitPos: { x: 0.48, y: 0, z: 1.64 },
        yawRad: Math.PI,
      },
    ],
  },

  // 10. bed_rest (1x3)
  {
    id: 'c1_furn_pine_traveler_bunk_bed',
    name: '边塞厚松木双层歇脚床',
    nameEn: 'Frontier Heavy Pine Two-Tier Traveler Bunk Bed',
    lore: '铁荆北境驿站与商队宿舍常见的耐寒厚松木上下铺，四角包覆熟铁护靴与铆钉角码，下铺底藏铜拉手行装抽屉，床尾挂皮革行囊，上铺设防坠护栏并附四级榫接登梯。',
    tags: ['furnishing', 'bed_rest', 'bunk_bed', 'pine', 'inn', 'marches_ironthorn'],
    functionalSlotType: 'bed_rest',
    footprintW: 1,
    footprintD: 3,
    heightM: 2.04,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 86,
    voxelPalette: { primaryHex: 0x7d5b3c, secondaryHex: 0x5c422c, accentHex: 0x4b5866, emissiveHex: 0xdcd3be },
    boundsMin: { x: -0.36, z: -1.02 },
    boundsMax: { x: 0.42, z: 1.02 },
    declaredPrimitives: 36,
    declaredVertices: 4484,
    contributionSpec: {
      comfortScoreDelta: 6,
      displaySlotCapacity: 0,
      storageSlotCapacity: 2,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    socketsSpec: [
      {
        socketSuffix: 'lower_berth',
        actionId: 'sleep_in_lower_bunk',
        actorAnchor: 'pelvis',
        approachPos: { x: -0.22, y: 0, z: 1.36 },
        contactPos: { x: 0.0, y: 0.54, z: -0.18 },
        exitPos: { x: -0.22, y: 0, z: 1.5 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'upper_ladder',
        actionId: 'climb_upper_bunk',
        actorAnchor: 'feet',
        approachPos: { x: 0.28, y: 0, z: 1.36 },
        contactPos: { x: 0.42, y: 0, z: 0.66 },
        exitPos: { x: 0.28, y: 0, z: 1.5 },
        yawRad: Math.PI,
      },
    ],
  },

  // 11. storage_chest (2x1)
  {
    id: 'c1_furn_mithril_clasped_camphor_chest',
    name: '秘银锁扣防虫樟木储物箱',
    nameEn: 'Veinsilver-Clasped Aromatic Camphorwood Storage Chest',
    lore: '以整块陈年红樟心材燕尾榫拼合的倒角底座拱顶货物箱，背装锻铁铆钉长合页，箱体箍有两条熟铁扁带与黄铜铆钉，正中镶嵌银蓝秘银锁扣并悬火漆通关封签。',
    tags: ['furnishing', 'storage_chest', 'camphorwood', 'mithril', 'kingdom_greyharbor_south'],
    functionalSlotType: 'storage_chest',
    footprintW: 2,
    footprintD: 1,
    heightM: 0.78,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 96,
    voxelPalette: { primaryHex: 0x805132, secondaryHex: 0x593722, accentHex: 0xc8e2f5, emissiveHex: 0x8ec5eb },
    boundsMin: { x: -0.72, z: -0.3 },
    boundsMax: { x: 0.72, z: 0.36 },
    declaredPrimitives: 27,
    declaredVertices: 4124,
    role: 'storage',
    interactionType: 'store',
    motionClearanceM: 0.18,
    articulations: [
      {
        node: 'chest_lid',
        type: 'hinge',
        axis: [1, 0, 0],
        pivot: [0, 0.476, -0.301],
        angle: -1.68,
        damping: 11,
      },
    ],
    storageProfile: {
      kind: 'chest',
      slots: 18,
      lockable: true,
      locked: false,
      lootTags: ['linen', 'heirloom', 'provisions'],
    },
    contributionSpec: {
      comfortScoreDelta: 2,
      displaySlotCapacity: 0,
      storageSlotCapacity: 18,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    socketsSpec: [
      {
        socketIdOverride: 'chest_lid',
        socketSuffix: 'chest_lid',
        part: 'chest_lid',
        labelZh: '掀开樟木箱盖',
        exitLabelZh: '合上樟木箱盖',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.88 },
        contactPos: { x: 0, y: 0, z: 0.58 },
        exitPos: { x: 0, y: 0, z: 1.02 },
        yawRad: Math.PI,
      },
    ],
  },

  // 12. storage_chest (2x1) - strictly octagonal_cask stepped micro-voxels
  {
    id: 'c1_furn_octagonal_oak_ale_cask_rack',
    name: '地窖八角橡木龙头酒桶架',
    nameEn: 'Cellar Octagonal Oak Spigot Ale Cask Rack',
    lore: '地窖与酒馆后厨专用的重型十字托架，并排稳托两只红铜铆钉铁箍阶梯八角橡木麦酒桶，前端旋入丁字柄黄铜放酒龙头，地面防滴漏木托盘上置锡镴试酒杯。',
    tags: ['furnishing', 'storage_chest', 'octagonal_cask', 'ale_rack', 'tavern', 'commonwealth_copperanvil'],
    functionalSlotType: 'storage_chest',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.02,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 84,
    voxelPalette: { primaryHex: 0x785032, secondaryHex: 0x452d1c, accentHex: 0xd4a448, emissiveHex: 0x8f623e },
    boundsMin: { x: -0.66, z: -0.3 },
    boundsMax: { x: 0.66, z: 0.36 },
    declaredPrimitives: 26,
    declaredVertices: 4072,
    contributionSpec: {
      comfortScoreDelta: 3,
      displaySlotCapacity: 0,
      storageSlotCapacity: 16,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    socketsSpec: [
      {
        socketSuffix: 'draw_ale_front',
        actionId: 'tap_ale_cask',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.88 },
        contactPos: { x: 0, y: 0, z: 0.6 },
        exitPos: { x: 0, y: 0, z: 1.02 },
        yawRad: Math.PI,
      },
    ],
  },

  // 13. dining_table (3x2) - 4 seating InteractionSockets
  {
    id: 'c1_furn_trestle_feast_dining_table',
    name: '拼花厚橡木四人长餐桌组',
    nameEn: 'Parquetry Thick-Oak Four-Seat Trestle Feast Table',
    lore: '由双工字榫接穿销托架支撑的黄铜包角拼花厚橡木宴席长桌，南北两侧对称配齐四条厚木餐凳，桌面中央置双臂黄铜烛台、红釉陶酒壶与四只锡镴食盘，可供四人同席共饮。',
    tags: ['furnishing', 'dining_table', 'feast_table', 'oak', 'four_seat', 'kingdom_morningstar'],
    functionalSlotType: 'dining_table',
    footprintW: 3,
    footprintD: 2,
    heightM: 1.08,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 124,
    voxelPalette: { primaryHex: 0x8f633f, secondaryHex: 0x4f3521, accentHex: 0xd4a448, emissiveHex: 0xffbd42 },
    boundsMin: { x: -0.96, z: -0.66 },
    boundsMax: { x: 0.96, z: 0.66 },
    declaredPrimitives: 44,
    declaredVertices: 4464,
    contributionSpec: {
      comfortScoreDelta: 5,
      displaySlotCapacity: 2,
      storageSlotCapacity: 0,
      customerSeatCapacity: 4,
      lightRadiusM: 1.5,
    },
    role: 'table',
    surfaceTopY: 0.816,
    supportRects: [
      { x: -0.07, z: -0.25, hx: 0.26, hz: 0.135 },
      { x: -0.07, z: 0.26, hx: 0.26, hz: 0.135 },
    ],
    socketsSpec: [
      {
        socketSuffix: 'seat_south_west',
        actionId: 'sit_at_dining_table',
        actorAnchor: 'pelvis',
        approachPos: { x: -0.45, y: 0, z: 1.02 },
        contactPos: { x: -0.45, y: 0.48, z: 0.54 },
        exitPos: { x: -0.45, y: 0, z: 1.14 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'seat_south_east',
        actionId: 'sit_at_dining_table',
        actorAnchor: 'pelvis',
        approachPos: { x: 0.45, y: 0, z: 1.02 },
        contactPos: { x: 0.45, y: 0.48, z: 0.54 },
        exitPos: { x: 0.45, y: 0, z: 1.14 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'seat_north_west',
        actionId: 'sit_at_dining_table',
        actorAnchor: 'pelvis',
        approachPos: { x: -0.78, y: 0, z: 1.04 },
        contactPos: { x: -0.45, y: 0.48, z: -0.54 },
        exitPos: { x: -0.78, y: 0, z: 1.16 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'seat_north_east',
        actionId: 'sit_at_dining_table',
        actorAnchor: 'pelvis',
        approachPos: { x: 0.78, y: 0, z: 1.04 },
        contactPos: { x: 0.45, y: 0.48, z: -0.54 },
        exitPos: { x: 0.78, y: 0, z: 1.16 },
        yawRad: Math.PI,
      },
    ],
  },

  // 14. lighting (1x1) - strictly stepped_chandelier / stepped six-arm brass candelabra
  {
    id: 'c1_furn_brass_six_arm_candelabra',
    name: '黄铜六臂暖光立式烛台',
    nameEn: 'Six-Arm Brass Warm-Glow Standing Candelabra',
    lore: '观星修会与大商号厅堂常用的熟铁爪足配重阶梯底座立式黄铜烛台，中轴饰青铜棱节与红琉璃宝珠，分三层向四周伸出六道阶梯曲臂并托举红铜蜡盘与蜂蜡长烛。',
    tags: ['furnishing', 'lighting', 'candelabra', 'stepped_chandelier', 'brass', 'neutral_astral_monastic_order'],
    functionalSlotType: 'lighting',
    footprintW: 1,
    footprintD: 1,
    heightM: 1.74,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 68,
    voxelPalette: { primaryHex: 0xd4a448, secondaryHex: 0x8f6b2e, accentHex: 0xf2ead5, emissiveHex: 0xffc64d },
    boundsMin: { x: -0.3, z: -0.3 },
    boundsMax: { x: 0.3, z: 0.3 },
    declaredPrimitives: 34,
    declaredVertices: 3764,
    contributionSpec: {
      comfortScoreDelta: 4,
      displaySlotCapacity: 0,
      storageSlotCapacity: 0,
      customerSeatCapacity: 0,
      lightRadiusM: 6.5,
    },
    socketsSpec: [
      {
        socketSuffix: 'tend_light',
        actionId: 'toggle_candelabra_flame',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.72 },
        contactPos: { x: 0, y: 0, z: 0.5 },
        exitPos: { x: 0, y: 0, z: 0.84 },
        yawRad: Math.PI,
      },
    ],
  },

  // 15. pet_bed (1x1)
  {
    id: 'c1_furn_embroidered_companion_pet_bed',
    name: '绒布刺绣伴侣宠物软垫窝',
    nameEn: 'Embroidered Velvet Companion Pet Cushion Nest',
    lore: '香柏木倒角矮框四角包钉黄铜护角，右前角附青釉宠物饮水小碟，三面围合酒红厚天鹅绒靠枕，窝内铺金线刺绣绗缝软垫与亚麻骨形咬枕，令看店灵宠安心蜷卧。',
    tags: ['furnishing', 'pet_bed', 'companion', 'velvet', 'cushion', 'neutral_steppe_nomad_khanate'],
    functionalSlotType: 'pet_bed',
    footprintW: 1,
    footprintD: 1,
    heightM: 0.36,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 54,
    voxelPalette: { primaryHex: 0x7d2e38, secondaryHex: 0x6e482e, accentHex: 0xd9a848, emissiveHex: 0xe3d2b4 },
    boundsMin: { x: -0.3, z: -0.3 },
    boundsMax: { x: 0.3, z: 0.36 },
    declaredPrimitives: 25,
    declaredVertices: 1776,
    contributionSpec: {
      comfortScoreDelta: 4,
      displaySlotCapacity: 0,
      storageSlotCapacity: 0,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    socketsSpec: [
      {
        socketSuffix: 'pet_curl',
        actionId: 'pet_rest_in_bed',
        actorAnchor: 'feet',
        approachPos: { x: -0.14, y: 0, z: 1.32 },
        contactPos: { x: 0, y: 0.18, z: 0.02 },
        exitPos: { x: -0.14, y: 0, z: 1.44 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'owner_tend',
        actionId: 'tend_companion_pet_bed',
        actorAnchor: 'feet',
        approachPos: { x: 0.14, y: 0, z: 1.36 },
        contactPos: { x: 0.14, y: 0, z: 0.98 },
        exitPos: { x: 0.14, y: 0, z: 1.48 },
        yawRad: Math.PI,
      },
    ],
  },

  // 16. decor (1x1)
  {
    id: 'c1_furn_carved_guild_standing_signboard',
    name: '双面浮雕立式商铺字号牌',
    nameEn: 'Double-Sided Carved Guild Standing Shop Signboard',
    lore: '压有青石配重底座与黄铜铆钉熟铁角撑的橡木双柱立式招牌架，顶端覆阶梯青石防雨小披檐，锻铁吊环下悬绯红底鎏金双面浮雕胡桃木商号匾额。',
    tags: ['furnishing', 'decor', 'signboard', 'guild', 'shopfront', 'kingdom_morningstar'],
    functionalSlotType: 'decor',
    footprintW: 1,
    footprintD: 1,
    heightM: 1.86,
    requiresFrontAccessClearance: false,
    purchaseCostGp: 46,
    voxelPalette: { primaryHex: 0x704a2e, secondaryHex: 0x543822, accentHex: 0xd6a74a, emissiveHex: 0x47515c },
    boundsMin: { x: -0.36, z: -0.24 },
    boundsMax: { x: 0.36, z: 0.24 },
    declaredPrimitives: 25,
    declaredVertices: 2580,
    contributionSpec: {
      comfortScoreDelta: 3,
      displaySlotCapacity: 0,
      storageSlotCapacity: 0,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    socketsSpec: [
      {
        socketSuffix: 'read_plaque',
        actionId: 'inspect_shop_signboard',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.74 },
        contactPos: { x: 0, y: 0, z: 0.52 },
        exitPos: { x: 0, y: 0, z: 0.86 },
        yawRad: Math.PI,
      },
    ],
  },

  // =========================================================================
  // Round C5 Expansion: 18 High-Frequency Interior Micro-Voxel Clusters
  // =========================================================================

  // 17. c5_furn_scholar_bookcase_scattered_scrolls (display_shelf, 3x1)
  {
    id: 'c5_furn_scholar_bookcase_scattered_scrolls',
    name: '雕花高书架配滑轨木梯与散落古卷',
    nameEn: 'Carved Tall Scholar Bookcase with Sliding Ladder and Scattered Scrolls',
    lore: '三开间胡桃木雕花藏书高架，底层设铆钉铁合页与铜拉手卷宗地柜，四层书格满列绯红、靛青与翠绿精装典籍，冠顶黄铜滑轨挂接带钩橡木登高梯，中层台沿散落火漆束带羊皮古卷。',
    tags: ['furnishing', 'display_shelf', 'bookcase', 'scholar', 'scrolls', 'neutral_astral_monastic_order'],
    functionalSlotType: 'display_shelf',
    footprintW: 3,
    footprintD: 1,
    heightM: 2.16,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 142,
    voxelPalette: { primaryHex: 0x633f29, secondaryHex: 0x452b1c, accentHex: 0xd4a448, emissiveHex: 0xe6dac0 },
    boundsMin: { x: -1.08, z: -0.36 },
    boundsMax: { x: 1.08, z: 0.36 },
    declaredPrimitives: 30,
    declaredVertices: 4436,
    contributionSpec: {
      comfortScoreDelta: 6,
      displaySlotCapacity: 14,
      storageSlotCapacity: 8,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    surfaceTopY: 0.608,
    supportRects: [{ x: -0.016, z: 0.064, hx: 0.272, hz: 0.088 }],
    socketsSpec: [
      {
        socketSuffix: 'read_tomes_front',
        actionId: 'browse_scholar_bookcase',
        actorAnchor: 'feet',
        approachPos: { x: -0.24, y: 0, z: 0.92 },
        contactPos: { x: -0.24, y: 0, z: 0.64 },
        exitPos: { x: -0.24, y: 0, z: 1.06 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'climb_library_ladder',
        actionId: 'use_bookcase_ladder',
        actorAnchor: 'feet',
        approachPos: { x: 0.6, y: 0, z: 0.94 },
        contactPos: { x: 0.6, y: 0, z: 0.68 },
        exitPos: { x: 0.6, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
    ],
  },

  // 18. c5_furn_tavern_double_cask_tankard_rack (storage_chest, 2x1)
  {
    id: 'c5_furn_tavern_double_cask_tankard_rack',
    name: '酒馆双层橡木酒桶架与挂杯盘柜',
    nameEn: 'Tavern Double-Tier Oak Cask and Hanging Tankard Hutch',
    lore: '酒馆吧台后侧专用的双层重型橡木存酒高架，上下两层托梁稳置四口铁箍阶梯八角麦酒与黑啤桶，均配黄铜放酒龙头与地面防溅接酒盘，顶层挑檐盘柜立放白瓷餐盘并倒挂三只锡镴大酒杯。',
    tags: ['furnishing', 'storage_chest', 'octagonal_cask', 'tavern', 'tankard_rack', 'commonwealth_copperanvil'],
    functionalSlotType: 'storage_chest',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.92,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 116,
    voxelPalette: { primaryHex: 0x7a5132, secondaryHex: 0x472e1d, accentHex: 0xd4a448, emissiveHex: 0x8e969e },
    boundsMin: { x: -0.72, z: -0.3 },
    boundsMax: { x: 0.72, z: 0.36 },
    declaredPrimitives: 36,
    declaredVertices: 4376,
    contributionSpec: {
      comfortScoreDelta: 4,
      displaySlotCapacity: 4,
      storageSlotCapacity: 20,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    socketsSpec: [
      {
        socketSuffix: 'draw_double_cask',
        actionId: 'tap_tavern_cask_rack',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.9 },
        contactPos: { x: 0, y: 0, z: 0.62 },
        exitPos: { x: 0, y: 0, z: 1.04 },
        yawRad: Math.PI,
      },
    ],
  },

  // 19. c5_furn_masonry_fireplace_irons_log_basket (cooking_hearth, 2x1)
  {
    id: 'c5_furn_masonry_fireplace_irons_log_basket',
    name: '切石壁炉配锻铁火钳与桦木柴篮',
    nameEn: 'Cut-Stone Parlor Fireplace with Wrought-Iron Tools and Birch Log Basket',
    lore: '精工切石砌筑的起居室靠墙暖炉，膛内铸铁薪架托起燃烧白桦木与明亮火舌，左置悬挂锻铁火钳与拨火棍的立架，右摆满载白桦圆木的铁箍柳编柴篮，倒角橡木炉架陈列黄铜座钟与烛台。',
    tags: ['furnishing', 'cooking_hearth', 'fireplace', 'hearth', 'birch_logs', 'kingdom_morningstar'],
    functionalSlotType: 'cooking_hearth',
    footprintW: 2,
    footprintD: 1,
    heightM: 2.16,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 136,
    voxelPalette: { primaryHex: 0x737c85, secondaryHex: 0x4f565e, accentHex: 0xd6a648, emissiveHex: 0xffc84d },
    boundsMin: { x: -0.72, z: -0.36 },
    boundsMax: { x: 0.72, z: 0.36 },
    declaredPrimitives: 27,
    declaredVertices: 2860,
    contributionSpec: {
      comfortScoreDelta: 7,
      displaySlotCapacity: 2,
      storageSlotCapacity: 4,
      customerSeatCapacity: 0,
      lightRadiusM: 6.4,
    },
    socketsSpec: [
      {
        socketSuffix: 'tend_hearth_fire',
        actionId: 'stoke_parlor_fireplace',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.92 },
        contactPos: { x: 0, y: 0, z: 0.64 },
        exitPos: { x: 0, y: 0, z: 1.06 },
        yawRad: Math.PI,
      },
    ],
  },

  // 20. c5_furn_heraldic_tapestry_polearm_rack (decor, 2x1)
  {
    id: 'c5_furn_heraldic_tapestry_polearm_rack',
    name: '垂挂纹章织锦挂毯与立式长柄武器架',
    nameEn: 'Heraldic Brocade Tapestry and Standing Polearm Rack',
    lore: '整合鎏金横杆纹章挂毯屏架与立式武备架的厅堂靠墙陈设，深红织锦中央绣钴蓝盾徽与金狮纹章、底缀金穗，前排橡木铆铁锁杆内竖立精钢戟斧、翼矛与战锤三柄红缨长兵。',
    tags: ['furnishing', 'decor', 'tapestry', 'weapon_rack', 'heraldic', 'marches_ironthorn'],
    functionalSlotType: 'decor',
    footprintW: 2,
    footprintD: 1,
    heightM: 2.04,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 112,
    voxelPalette: { primaryHex: 0x872630, secondaryHex: 0x4a311f, accentHex: 0xd9a848, emissiveHex: 0xb8c4cf },
    boundsMin: { x: -0.72, z: -0.3 },
    boundsMax: { x: 0.72, z: 0.24 },
    declaredPrimitives: 26,
    declaredVertices: 3232,
    contributionSpec: {
      comfortScoreDelta: 6,
      displaySlotCapacity: 3,
      storageSlotCapacity: 3,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    socketsSpec: [
      {
        socketSuffix: 'inspect_arms',
        actionId: 'inspect_polearm_tapestry_rack',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.88 },
        contactPos: { x: 0, y: 0, z: 0.58 },
        exitPos: { x: 0, y: 0, z: 1.02 },
        yawRad: Math.PI,
      },
    ],
  },

  // 21. c5_furn_alchemist_alembic_rainbow_vials_bench (workbench_anvil, 2x1)
  {
    id: 'c5_furn_alchemist_alembic_rainbow_vials_bench',
    name: '炼金曲颈铜蒸馏釜与五彩药剂瓶实验台',
    nameEn: 'Alchemist Crooked-Neck Copper Alembic and Rainbow Vials Workbench',
    lore: '带三口黄铜拉手试剂抽屉的倒角青石台面炼金桌，左侧火酒蓝焰加热阶梯八角红铜曲颈蒸馏釜并经冷凝盘管滴入翠绿承接瓶，右侧双层木架整齐陈列赤红、琥珀、翠绿、蔚蓝与紫晶五彩药剂瓶。',
    tags: ['furnishing', 'workbench_anvil', 'alchemist', 'alembic', 'potions', 'neutral_mistfen_apothecary_coven'],
    functionalSlotType: 'workbench_anvil',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.5,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 148,
    voxelPalette: { primaryHex: 0x6b4930, secondaryHex: 0x3b434d, accentHex: 0xc26e3e, emissiveHex: 0x3b96eb },
    boundsMin: { x: -0.72, z: -0.36 },
    boundsMax: { x: 0.72, z: 0.36 },
    declaredPrimitives: 28,
    declaredVertices: 4400,
    contributionSpec: {
      comfortScoreDelta: 4,
      displaySlotCapacity: 5,
      storageSlotCapacity: 6,
      customerSeatCapacity: 0,
      lightRadiusM: 2.2,
    },
    surfaceTopY: 0.825,
    supportRects: [{ x: -0.075, z: 0.225, hx: 0.225, hz: 0.075 }],
    socketsSpec: [
      {
        socketSuffix: 'distill_front',
        actionId: 'distill_potions_at_bench',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.94 },
        contactPos: { x: 0, y: 0, z: 0.64 },
        exitPos: { x: 0, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
    ],
  },

  // 22. c5_furn_tailor_dressform_silk_bolts_table (workbench_anvil, 2x2)
  {
    id: 'c5_furn_tailor_dressform_silk_bolts_table',
    name: '裁缝试衣人台与彩绸布匹卷裁剪桌',
    nameEn: 'Tailor Draped Dressform Mannequin and Silk Bolts Cutting Table',
    lore: '成衣铺核心的曲尺形胡桃木倒角裁剪工作台与十字底座亚麻试衣人台组合，人台披挂半裁绯红天鹅绒束腰与黄铜软尺，台面及底格堆叠青碧、藏红花金与紫梅彩绸布匹卷，旁置精钢裁衣剪与针插。',
    tags: ['furnishing', 'workbench_anvil', 'tailor', 'dressform', 'silk_bolts', 'kingdom_greyharbor_south'],
    functionalSlotType: 'workbench_anvil',
    footprintW: 2,
    footprintD: 2,
    heightM: 1.62,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 134,
    voxelPalette: { primaryHex: 0x7d5638, secondaryHex: 0x4a3120, accentHex: 0x9e2d38, emissiveHex: 0x2b7a78 },
    boundsMin: { x: -0.66, z: -0.6 },
    boundsMax: { x: 0.66, z: 0.66 },
    declaredPrimitives: 29,
    declaredVertices: 4492,
    contributionSpec: {
      comfortScoreDelta: 5,
      displaySlotCapacity: 4,
      storageSlotCapacity: 8,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    surfaceTopY: 0.848,
    supportRects: [{ x: 0.528, z: 0.312, hx: 0.136, hz: 0.248 }],
    socketsSpec: [
      {
        socketSuffix: 'cut_fabric_front',
        actionId: 'tailor_garment_at_table',
        actorAnchor: 'feet',
        approachPos: { x: 0.24, y: 0, z: 1.08 },
        contactPos: { x: 0.24, y: 0, z: 0.8 },
        exitPos: { x: 0.24, y: 0, z: 1.22 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'fit_dressform_side',
        actionId: 'fit_draped_dressform',
        actorAnchor: 'feet',
        approachPos: { x: -0.42, y: 0, z: 1.06 },
        contactPos: { x: -0.42, y: 0, z: 0.72 },
        exitPos: { x: -0.42, y: 0, z: 1.2 },
        yawRad: Math.PI,
      },
    ],
  },

  // 23. c5_furn_corner_terracotta_fern_candelabrum (lighting, 1x1)
  {
    id: 'c5_furn_corner_terracotta_fern_candelabrum',
    name: '墙角陶瓮翠蕨盆栽与三枝黄铜烛台组',
    nameEn: 'Corner Terracotta Fern Planter and Three-Branch Brass Candelabrum',
    lore: '安放于拼花橡木包铜角垫上的墙角雅致绿植照明组，前侧阶梯八角红陶瓮内栽种枝叶披拂的翠绿林地蕨，后侧熟铁底座三枝黄铜高烛台燃起三支蜂蜡暖烛，映出柔润叶影。',
    tags: ['furnishing', 'lighting', 'fern_planter', 'candelabrum', 'corner_cluster', 'concord_emerald_bough'],
    functionalSlotType: 'lighting',
    footprintW: 1,
    footprintD: 1,
    heightM: 1.62,
    requiresFrontAccessClearance: false,
    purchaseCostGp: 64,
    voxelPalette: { primaryHex: 0x29663e, secondaryHex: 0xb85a38, accentHex: 0xd6a648, emissiveHex: 0xffc64d },
    boundsMin: { x: -0.36, z: -0.3 },
    boundsMax: { x: 0.3, z: 0.36 },
    declaredPrimitives: 27,
    declaredVertices: 3040,
    contributionSpec: {
      comfortScoreDelta: 5,
      displaySlotCapacity: 0,
      storageSlotCapacity: 0,
      customerSeatCapacity: 0,
      lightRadiusM: 5.2,
    },
    socketsSpec: [
      {
        socketSuffix: 'tend_corner_candles',
        actionId: 'light_corner_candelabrum',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.74 },
        contactPos: { x: 0, y: 0, z: 0.52 },
        exitPos: { x: 0, y: 0, z: 0.86 },
        yawRad: Math.PI,
      },
    ],
  },

  // 24. c5_furn_wrought_iron_wagonwheel_chandelier_stand (lighting, 2x2)
  {
    id: 'c5_furn_wrought_iron_wagonwheel_chandelier_stand',
    name: '锻铁车轮八盏暖烛拱架落地吊灯',
    nameEn: 'Wrought-Iron Wagonwheel Eight-Candle Arch Pavilion Standing Chandelier',
    lore: '无需依赖屋梁即可置于大厅中央的四柱青石配重锻铁十字拱架吊灯，拱顶黄铜悬毂垂下铁链，稳托阶梯八角橡木箍铁车轮灯盘与八盏蜂蜡暖烛，华美烛光可铺满整座宴会厅。',
    tags: ['furnishing', 'lighting', 'stepped_chandelier', 'wagonwheel', 'wrought_iron', 'kingdom_morningstar'],
    functionalSlotType: 'lighting',
    footprintW: 2,
    footprintD: 2,
    heightM: 2.28,
    requiresFrontAccessClearance: false,
    purchaseCostGp: 156,
    voxelPalette: { primaryHex: 0x333840, secondaryHex: 0x6b462b, accentHex: 0xd6a648, emissiveHex: 0xffc64d },
    boundsMin: { x: -0.66, z: -0.66 },
    boundsMax: { x: 0.66, z: 0.66 },
    declaredPrimitives: 45,
    declaredVertices: 4296,
    contributionSpec: {
      comfortScoreDelta: 7,
      displaySlotCapacity: 0,
      storageSlotCapacity: 0,
      customerSeatCapacity: 0,
      lightRadiusM: 8.5,
    },
    socketsSpec: [
      {
        socketSuffix: 'tend_chandelier_front',
        actionId: 'tend_wagonwheel_chandelier',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 1.06 },
        contactPos: { x: 0, y: 0, z: 0.78 },
        exitPos: { x: 0, y: 0, z: 1.2 },
        yawRad: Math.PI,
      },
    ],
  },

  // 25. c5_furn_apothecary_rafter_herb_drying_frame (display_shelf, 2x1)
  {
    id: 'c5_furn_apothecary_rafter_herb_drying_frame',
    name: '百草药房悬架干花束晾晒木框台',
    nameEn: 'Apothecary Overhead Rafter Dried-Flower and Herb Drying Frame Bench',
    lore: '林地与雾沼草药铺常见的立柱悬梁晾药操作台，底层搁放两只柳编采药篮，中设铜拉手双抽屉与倒角松木分拣桌面，上方横木圆杆用麻绳倒挂薰衣草、金洋甘菊与红蔷薇果干花束。',
    tags: ['furnishing', 'display_shelf', 'apothecary', 'dried_herbs', 'floral_rack', 'concord_emerald_bough'],
    functionalSlotType: 'display_shelf',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.92,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 98,
    voxelPalette: { primaryHex: 0x825b3a, secondaryHex: 0x523823, accentHex: 0x7b58a6, emissiveHex: 0xe0b23a },
    boundsMin: { x: -0.72, z: -0.3 },
    boundsMax: { x: 0.72, z: 0.36 },
    declaredPrimitives: 30,
    declaredVertices: 4312,
    contributionSpec: {
      comfortScoreDelta: 5,
      displaySlotCapacity: 9,
      storageSlotCapacity: 6,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    surfaceTopY: 0.825,
    supportRects: [{ x: 0.315, z: 0.1575, hx: 0.225, hz: 0.1125 }],
    socketsSpec: [
      {
        socketSuffix: 'sort_dried_herbs',
        actionId: 'inspect_drying_herb_bundles',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.92 },
        contactPos: { x: 0, y: 0, z: 0.64 },
        exitPos: { x: 0, y: 0, z: 1.06 },
        yawRad: Math.PI,
      },
    ],
  },

  // 26. c5_furn_navigator_octagonal_globe_chart_chest (storage_chest / articulated chart drawers, 2x1)
  {
    id: 'c5_furn_navigator_octagonal_globe_chart_chest',
    name: '阶梯八角木制天球仪与海图抽屉柜',
    nameEn: 'Stepped Octagonal Wooden Celestial Globe and Sea-Chart Drawer Chest',
    lore: '远洋船长室与商会书房钟爱的黄铜包角柚木海图柜，左列三层可独立抽拉的铜拉手浅图屉，右格塞满红绸封签海图卷，倒角柜面预留净空制图区并安置黄铜子午框青金石天球仪、航海图与六分仪匣。',
    tags: ['furnishing', 'storage_chest', 'display_shelf', 'octagonal_globe', 'sea_charts', 'navigator', 'kingdom_greyharbor_south'],
    role: 'storage',
    functionalSlotType: 'storage_chest',
    interactionType: 'store',
    motionClearanceM: 0.32,
    surfaceTopY: 0.84,
    supportRects: [{ x: 0.135, z: 0.1425, hx: 0.195, hz: 0.12 }],
    articulations: [
      { node: 'chart_drawer_0', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'chart_drawer_1', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
      { node: 'chart_drawer_2', type: 'slide', axis: [0, 0, 1], distance: 0.28, damping: 12 },
    ],
    storageProfile: {
      kind: 'chest',
      slots: 8,
      lockable: true,
      locked: false,
      lootTags: ['chart', 'compass', 'navigation'],
    },
    footprintW: 2,
    footprintD: 1,
    heightM: 1.56,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 138,
    voxelPalette: { primaryHex: 0x6e482d, secondaryHex: 0x285680, accentHex: 0xd6a648, emissiveHex: 0xe8ddc2 },
    boundsMin: { x: -0.72, z: -0.36 },
    boundsMax: { x: 0.72, z: 0.36 },
    declaredPrimitives: 19,
    declaredVertices: 2340,
    contributionSpec: {
      comfortScoreDelta: 6,
      displaySlotCapacity: 7,
      storageSlotCapacity: 8,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    socketsSpec: [
      {
        socketIdOverride: 'chart_drawer_0',
        socketSuffix: 'chart_drawer_0',
        part: 'chart_drawer_0',
        labelZh: '拉开海图抽屉',
        exitLabelZh: '推回海图抽屉',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: 0.06, y: 0, z: 0.98 },
        contactPos: { x: 0.06, y: 0, z: 0.66 },
        exitPos: { x: 0.06, y: 0, z: 1.12 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'chart_drawer_1',
        socketSuffix: 'chart_drawer_1',
        part: 'chart_drawer_1',
        labelZh: '拉开海图抽屉',
        exitLabelZh: '推回海图抽屉',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: 0.16, y: 0, z: 0.98 },
        contactPos: { x: 0.16, y: 0, z: 0.66 },
        exitPos: { x: 0.16, y: 0, z: 1.12 },
        yawRad: Math.PI,
      },
      {
        socketIdOverride: 'chart_drawer_2',
        socketSuffix: 'chart_drawer_2',
        part: 'chart_drawer_2',
        labelZh: '拉开海图抽屉',
        exitLabelZh: '推回海图抽屉',
        actionId: 'store',
        actorAnchor: 'feet',
        approachPos: { x: 0.26, y: 0, z: 0.98 },
        contactPos: { x: 0.26, y: 0, z: 0.66 },
        exitPos: { x: 0.26, y: 0, z: 1.12 },
        yawRad: Math.PI,
      },
    ],
  },

  // 27. c5_furn_kitchen_hanging_copper_pans_hutch (counter, 3x1)
  {
    id: 'c5_furn_kitchen_hanging_copper_pans_hutch',
    name: '悬挂红铜煎锅勺具与青花瓷罐餐边橱',
    nameEn: 'Hanging Red-Copper Skillets and Blue-and-White Porcelain Kitchen Hutch',
    lore: '三开间橡木厨房备餐高橱，下设三扇铆钉铁合页百叶柜门与三口铜拉手餐具屉，倒角厚橡木台面与中层隔板陈列五只钴蓝缠枝青花瓷储物罐，顶檐锻铁挂杆悬垂锤纹红铜煎锅、炖锅与黄铜汤杓。',
    tags: ['furnishing', 'counter', 'kitchen_hutch', 'copper_pans', 'porcelain', 'kingdom_morningstar'],
    functionalSlotType: 'counter',
    footprintW: 3,
    footprintD: 1,
    heightM: 1.92,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 128,
    voxelPalette: { primaryHex: 0x734d31, secondaryHex: 0xc46b3b, accentHex: 0x2b5797, emissiveHex: 0xedf2f7 },
    boundsMin: { x: -1.08, z: -0.36 },
    boundsMax: { x: 1.08, z: 0.36 },
    declaredPrimitives: 37,
    declaredVertices: 4408,
    contributionSpec: {
      comfortScoreDelta: 5,
      displaySlotCapacity: 8,
      storageSlotCapacity: 12,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    surfaceTopY: 0.896,
    supportRects: [{ x: 0, z: 0.056, hx: 0.32, hz: 0.256 }],
    socketsSpec: [
      {
        socketSuffix: 'prep_hutch_front',
        actionId: 'prep_food_at_kitchen_hutch',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.92 },
        contactPos: { x: 0, y: 0, z: 0.64 },
        exitPos: { x: 0, y: 0, z: 1.06 },
        yawRad: Math.PI,
      },
    ],
  },

  // 28. c5_furn_inn_copper_washbasin_mirror_vanity (storage_chest, 2x1)
  {
    id: 'c5_furn_inn_copper_washbasin_mirror_vanity',
    name: '旅店客房铜脸盆水壶毛巾架与梳妆镜台',
    nameEn: 'Inn Guestroom Copper Washbasin Pitcher Towel-Rail and Mirror Vanity',
    lore: '上等旅店客房必备的胡桃木拼桦木盥洗梳妆柜，下设双门布草储物柜，侧装黄铜毛巾杆并搭挂蓝条纹亚麻面巾，倒角云石台面摆放盛满清水的八角红铜脸盆、铜水壶与香皂，上方竖立鎏金阶梯妆镜。',
    tags: ['furnishing', 'storage_chest', 'vanity', 'washbasin', 'inn_room', 'kingdom_morningstar'],
    functionalSlotType: 'storage_chest',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.68,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 94,
    voxelPalette: { primaryHex: 0x8f6645, secondaryHex: 0x4c3220, accentHex: 0xc46d3d, emissiveHex: 0xb8d4e0 },
    boundsMin: { x: -0.72, z: -0.3 },
    boundsMax: { x: 0.66, z: 0.36 },
    declaredPrimitives: 25,
    declaredVertices: 3648,
    contributionSpec: {
      comfortScoreDelta: 6,
      displaySlotCapacity: 2,
      storageSlotCapacity: 10,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    socketsSpec: [
      {
        socketSuffix: 'freshen_up_front',
        actionId: 'wash_at_inn_vanity',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.9 },
        contactPos: { x: 0, y: 0, z: 0.62 },
        exitPos: { x: 0, y: 0, z: 1.04 },
        yawRad: Math.PI,
      },
    ],
  },

  // 29. c5_furn_guild_abacus_ledger_teller_counter (counter, 3x1)
  {
    id: 'c5_furn_guild_abacus_ledger_teller_counter',
    name: '商会铁栅算盘火漆印账房签押柜台',
    nameEn: 'Merchant Guild Iron-Grille Abacus Sealing-Wax Teller Counter',
    lore: '大商会银号与契约柜房专用的桃花心木防护签押台，正面镶公会铜章，台上升起锻铁护栏栅格与中央递单窗口，柜内桌面齐备黄铜算盘、绯红硬皮总账、火漆蜡条、黄铜印章与铁箍金币托盘。',
    tags: ['furnishing', 'counter', 'guild_teller', 'iron_grille', 'abacus', 'commonwealth_copperanvil'],
    functionalSlotType: 'counter',
    footprintW: 3,
    footprintD: 1,
    heightM: 1.68,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 152,
    voxelPalette: { primaryHex: 0x633529, secondaryHex: 0x333840, accentHex: 0xd9a848, emissiveHex: 0xa82830 },
    boundsMin: { x: -1.08, z: -0.36 },
    boundsMax: { x: 1.08, z: 0.36 },
    declaredPrimitives: 27,
    declaredVertices: 4276,
    contributionSpec: {
      comfortScoreDelta: 4,
      displaySlotCapacity: 3,
      storageSlotCapacity: 10,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    surfaceTopY: 0.944,
    supportRects: [{ x: 0, z: 0.168, hx: 0.24, hz: 0.16 }],
    socketsSpec: [
      {
        socketSuffix: 'client_window_front',
        actionId: 'sign_contract_at_teller_window',
        actorAnchor: 'feet',
        approachPos: { x: -0.36, y: 0, z: 0.94 },
        contactPos: { x: -0.36, y: 0, z: 0.64 },
        exitPos: { x: -0.36, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'teller_desk_rear',
        actionId: 'audit_ledger_behind_grille',
        actorAnchor: 'feet',
        approachPos: { x: 0.36, y: 0, z: 0.94 },
        contactPos: { x: 0.36, y: 0, z: 0.64 },
        exitPos: { x: 0.36, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
    ],
  },

  // 30. c5_furn_smithy_leather_bellows_coal_forge (cooking_hearth, 2x2)
  {
    id: 'c5_furn_smithy_leather_bellows_coal_forge',
    name: '铁匠牛皮折皱大风箱与红炽煤槽锻炉',
    nameEn: 'Smithy Pleated Oxhide Bellows and Glowing Anthracite Coal Forge',
    lore: '重型铁匠铺核心的耐火红砖配玄武岩煤槽大锻炉，右侧铁杆悬挂火钩与煤铲，无烟煤槽内燃起炽白炉心与覆铁聚烟罩，左侧粗木架托起带锻铁合页与长压杆的三折厚牛皮大风箱，经红铜风嘴直鼓炉膛。',
    tags: ['furnishing', 'cooking_hearth', 'coal_forge', 'leather_bellows', 'smithy', 'commonwealth_copperanvil'],
    functionalSlotType: 'cooking_hearth',
    footprintW: 2,
    footprintD: 2,
    heightM: 1.92,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 162,
    voxelPalette: { primaryHex: 0x733d32, secondaryHex: 0x6b4129, accentHex: 0xf26b21, emissiveHex: 0xffd95e },
    boundsMin: { x: -0.66, z: -0.66 },
    boundsMax: { x: 0.72, z: 0.66 },
    declaredPrimitives: 27,
    declaredVertices: 3280,
    contributionSpec: {
      comfortScoreDelta: 3,
      displaySlotCapacity: 1,
      storageSlotCapacity: 4,
      customerSeatCapacity: 0,
      lightRadiusM: 6.2,
    },
    socketsSpec: [
      {
        socketSuffix: 'tend_coal_trough',
        actionId: 'heat_metal_at_coal_forge',
        actorAnchor: 'feet',
        approachPos: { x: 0.28, y: 0, z: 1.08 },
        contactPos: { x: 0.28, y: 0, z: 0.8 },
        exitPos: { x: 0.28, y: 0, z: 1.22 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'lever_bellows_front',
        actionId: 'pump_oxhide_forge_bellows',
        actorAnchor: 'feet',
        approachPos: { x: -0.28, y: 0, z: 1.08 },
        contactPos: { x: -0.28, y: 0, z: 0.8 },
        exitPos: { x: -0.28, y: 0, z: 1.22 },
        yawRad: Math.PI,
      },
    ],
  },

  // 31. c5_furn_carved_four_poster_draped_bed (bed_rest, 2x3)
  {
    id: 'c5_furn_carved_four_poster_draped_bed',
    name: '四柱雕花天鹅绒垂幔双人暖床配床尾箱',
    nameEn: 'Carved Four-Poster Emerald-Velvet Draped Double Bed with Foot Chest',
    lore: '深色胡桃木精雕四柱双人暖床，四角金顶立柱悬垂祖母绿天鹅绒顶幔与金穗束帘，铺设厚绗缝软垫、双靠枕与金锦床旗，床尾一体衔接铁箍倒角盖胡桃木储衣箱，兼具奢适睡眠与行装收纳。',
    tags: ['furnishing', 'bed_rest', 'four_poster', 'velvet_drapes', 'foot_chest', 'concord_emerald_bough'],
    functionalSlotType: 'bed_rest',
    footprintW: 2,
    footprintD: 3,
    heightM: 2.28,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 188,
    voxelPalette: { primaryHex: 0x215946, secondaryHex: 0x452c1c, accentHex: 0xd9a848, emissiveHex: 0xebe2cc },
    boundsMin: { x: -0.66, z: -1.02 },
    boundsMax: { x: 0.66, z: 1.08 },
    declaredPrimitives: 38,
    declaredVertices: 4304,
    contributionSpec: {
      comfortScoreDelta: 11,
      displaySlotCapacity: 0,
      storageSlotCapacity: 8,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    socketsSpec: [
      {
        socketSuffix: 'rest_double_west',
        actionId: 'sleep_in_bed',
        actorAnchor: 'pelvis',
        approachPos: { x: -0.52, y: 0, z: 1.52 },
        contactPos: { x: -0.32, y: 0.68, z: 0.04 },
        exitPos: { x: -0.52, y: 0, z: 1.66 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'open_foot_chest',
        actionId: 'open_bed_foot_chest',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 1.54 },
        contactPos: { x: 0, y: 0, z: 1.22 },
        exitPos: { x: 0, y: 0, z: 1.68 },
        yawRad: Math.PI,
      },
    ],
  },

  // 32. c5_furn_bakery_tiered_pastry_cooling_rack (display_shelf, 2x1)
  {
    id: 'c5_furn_bakery_tiered_pastry_cooling_rack',
    name: '烘焙坊多层木格馅饼麦包出炉晾架',
    nameEn: 'Bakery Four-Tier Slatted Pastry Pie and Sourdough Cooling Rack',
    lore: '包铁靴山毛榉四层通风晾晒架，顶端镶黄铜麦穗徽牌，底格堆放扎口亚麻面粉袋，上三层透气木格依次排满撒粉酸种圆麦包、红莓花格锡盘馅饼与蜜釉辫子面包，麦香扑鼻。',
    tags: ['furnishing', 'display_shelf', 'bakery', 'pastry_rack', 'bread', 'kingdom_morningstar'],
    functionalSlotType: 'display_shelf',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.8,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 88,
    voxelPalette: { primaryHex: 0x996d45, secondaryHex: 0x634328, accentHex: 0xc98234, emissiveHex: 0x9e2838 },
    boundsMin: { x: -0.66, z: -0.24 },
    boundsMax: { x: 0.66, z: 0.24 },
    declaredPrimitives: 27,
    declaredVertices: 4072,
    contributionSpec: {
      comfortScoreDelta: 5,
      displaySlotCapacity: 11,
      storageSlotCapacity: 4,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    surfaceTopY: 0.69,
    supportRects: [{ x: 0.36, z: -0.03, hx: 0.15, hz: 0.18 }],
    socketsSpec: [
      {
        socketSuffix: 'select_pastry_front',
        actionId: 'browse_fresh_pastries',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.86 },
        contactPos: { x: 0, y: 0, z: 0.56 },
        exitPos: { x: 0, y: 0, z: 1.0 },
        yawRad: Math.PI,
      },
    ],
  },

  // 33. c5_furn_entryway_cloak_lantern_boot_bench (storage_chest, 2x1)
  {
    id: 'c5_furn_entryway_cloak_lantern_boot_bench',
    name: '玄关冒险行囊风灯衣帽钩换鞋长凳',
    nameEn: 'Entryway Adventurer Cloak Storm-Lantern Coat-Tree and Boot Bench',
    lore: '冒险者居所与旅舍门厅一体式橡木换鞋储物高背凳，底层鞋格收纳两双远行皮靴，翻盖铜扣座面旁搁双扣皮革行囊，高护墙板顶层搁宽檐旅帽，黄铜衣钩垂挂林地绿斗篷与暖光防风提灯。',
    tags: ['furnishing', 'storage_chest', 'entryway', 'boot_bench', 'lantern', 'marches_ironthorn'],
    functionalSlotType: 'storage_chest',
    footprintW: 2,
    footprintD: 1,
    heightM: 2.04,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 92,
    voxelPalette: { primaryHex: 0x734e32, secondaryHex: 0x2c573c, accentHex: 0xd6a648, emissiveHex: 0xffc84d },
    boundsMin: { x: -0.66, z: -0.3 },
    boundsMax: { x: 0.66, z: 0.3 },
    declaredPrimitives: 26,
    declaredVertices: 3596,
    contributionSpec: {
      comfortScoreDelta: 5,
      displaySlotCapacity: 2,
      storageSlotCapacity: 10,
      customerSeatCapacity: 1,
      lightRadiusM: 3.4,
    },
    socketsSpec: [
      {
        socketSuffix: 'sit_boot_bench',
        actionId: 'sit_entryway_boot_bench',
        actorAnchor: 'pelvis',
        approachPos: { x: -0.24, y: 0, z: 0.88 },
        contactPos: { x: -0.24, y: 0.54, z: 0.24 },
        exitPos: { x: -0.24, y: 0, z: 1.02 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'stow_cloak_gear',
        actionId: 'stow_entryway_gear',
        actorAnchor: 'feet',
        approachPos: { x: 0.28, y: 0, z: 0.88 },
        contactPos: { x: 0.28, y: 0, z: 0.58 },
        exitPos: { x: 0.28, y: 0, z: 1.02 },
        yawRad: Math.PI,
      },
    ],
  },

  // 34. c5_furn_larder_waxed_cheese_cured_ham_rack (storage_chest, 2x1)
  {
    id: 'c5_furn_larder_waxed_cheese_cured_ham_rack',
    name: '窖藏蜡封奶酪轮、熏火腿串与香料篮货架',
    nameEn: 'Cellar Larder Waxed Cheese Wheels Cured Ham and Spice Basket Rack',
    lore: '垫有防潮青石脚的烟熏橡木窖藏食品货架，底层并列两只装满蒜头与干香料的柳编篮，中层木板陈列切开金黄内芯的阶梯八角红蜡封奶酪轮与陈年高达酪轮，顶梁熟铁肉钩悬垂两只烟熏火腿与香肠串。',
    tags: ['furnishing', 'storage_chest', 'larder', 'cheese_wheel', 'cured_ham', 'neutral_steppe_nomad_khanate'],
    functionalSlotType: 'storage_chest',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.8,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 106,
    voxelPalette: { primaryHex: 0x7a5335, secondaryHex: 0xa82a32, accentHex: 0xedc247, emissiveHex: 0x853528 },
    boundsMin: { x: -0.66, z: -0.24 },
    boundsMax: { x: 0.66, z: 0.24 },
    declaredPrimitives: 26,
    declaredVertices: 4360,
    contributionSpec: {
      comfortScoreDelta: 4,
      displaySlotCapacity: 4,
      storageSlotCapacity: 18,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    surfaceTopY: 0.855,
    supportRects: [{ x: 0.03, z: 0, hx: 0.1425, hz: 0.21 }],
    socketsSpec: [
      {
        socketSuffix: 'provision_larder_front',
        actionId: 'retrieve_larder_provisions',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.86 },
        contactPos: { x: 0, y: 0, z: 0.56 },
        exitPos: { x: 0, y: 0, z: 1.0 },
        yawRad: Math.PI,
      },
    ],
  },
];

export const FURNISHING_ENTRIES = Object.freeze(
  FURNISHING_SPECS.map((spec) => upgradeFurnishingPart2Entry(upgradeFurnishingPart1Entry(createFurnishingEntry(spec))))
);

// Sanity invariant check covering all 10 canonical FURNISHING_SLOT_TYPES
const _coveredSlots = new Set(FURNISHING_ENTRIES.map((e) => e.furnishingMeta.functionalSlotType));
for (let i = 0; i < FURNISHING_SLOT_TYPES.length; i += 1) {
  const requiredSlot = FURNISHING_SLOT_TYPES[i];
  if (!_coveredSlots.has(requiredSlot)) {
    throw new Error(
      `[pack_c1_furnishings_interior_fixtures] Missing coverage for FURNISHING_SLOT_TYPES "${requiredSlot}"`
    );
  }
}

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c1_furnishings_interior_fixtures',
  packVersion: '1.0.0',
  domain: 'furnishings',
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: Object.freeze(['PlaceableInteriorFurnishingBase']),
  lazyLoadable: true,
  entries: FURNISHING_ENTRIES,
  async load(scope = null) {
    const instances = Object.freeze(
      FURNISHING_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;
    const loadedHandle = Object.freeze({
      packId: 'pack_c1_furnishings_interior_fixtures',
      entries: FURNISHING_ENTRIES,
      instances,
      dispose() {
        if (disposed) return;
        disposed = true;
      },
    });
    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      scope.onDispose(() => loadedHandle.dispose());
    }
    return loadedHandle;
  },
  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c1_furn_apothecary_herb_drawer_cabinet: Object.freeze({ mod: _p2Mod0, vs: 0.016, span: Object.freeze([96, 128, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.728, y: 0.0, z: -0.328 }), max: Object.freeze({ x: 0.728, y: 1.984, z: 0.328 }) }) }),
  c1_furn_ironwood_riveted_bar_counter: Object.freeze({ mod: _p2Mod1, vs: 0.018, span: Object.freeze([128, 66, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -1.017, y: 0.0, z: -0.351 }), max: Object.freeze({ x: 1.017, y: 1.116, z: 0.351 }) }) }),
  c1_furn_mithril_clasped_camphor_chest: Object.freeze({ mod: _p2Mod2, vs: 0.015, span: Object.freeze([96, 54, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6675, y: 0.0, z: -0.3225 }), max: Object.freeze({ x: 0.6675, y: 0.795, z: 0.3225 }) }) }),
  c1_furn_oak_abacus_shop_counter: Object.freeze({ mod: _p2Mod3, vs: 0.016, span: Object.freeze([134, 68, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -1.0, y: 0.0, z: -0.344 }), max: Object.freeze({ x: 1.0, y: 0.992, z: 0.344 }) }) }),
  c1_furn_octagonal_oak_ale_cask_rack: Object.freeze({ mod: _p2Mod4, vs: 0.016, span: Object.freeze([76, 96, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -0.536, y: 0.0, z: -0.536 }), max: Object.freeze({ x: 0.536, y: 1.536, z: 0.536 }) }) }),
  c1_furn_tiered_curio_display_shelf: Object.freeze({ mod: _p2Mod5, vs: 0.016, span: Object.freeze([90, 128, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.696, y: 0.0, z: -0.28 }), max: Object.freeze({ x: 0.696, y: 2.016, z: 0.28 }) }) }),
  c1_furn_trestle_feast_dining_table: Object.freeze({ mod: _p2Mod6, vs: 0.016, span: Object.freeze([136, 54, 68]), bounds: Object.freeze({ min: Object.freeze({ x: -1.0, y: 0.0, z: -0.456 }), max: Object.freeze({ x: 1.0, y: 0.832, z: 0.456 }) }) }),
  c5_furn_apothecary_rafter_herb_drying_frame: Object.freeze({ mod: _p2Mod7, vs: 0.015, span: Object.freeze([96, 128, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6825, y: 0.0, z: -0.2625 }), max: Object.freeze({ x: 0.6825, y: 1.905, z: 0.2625 }) }) }),
  c5_furn_bakery_tiered_pastry_cooling_rack: Object.freeze({ mod: _p2Mod8, vs: 0.017, span: Object.freeze([84, 108, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6035, y: 0.0, z: -0.238 }), max: Object.freeze({ x: 0.6035, y: 1.836, z: 0.238 }) }) }),
  c5_furn_entryway_cloak_lantern_boot_bench: Object.freeze({ mod: _p2Mod9, vs: 0.016, span: Object.freeze([90, 128, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.68, y: 0.0, z: -0.296 }), max: Object.freeze({ x: 0.68, y: 1.984, z: 0.296 }) }) }),
  c5_furn_guild_abacus_ledger_teller_counter: Object.freeze({ mod: _p2Mod10, vs: 0.019, span: Object.freeze([114, 92, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -1.0355, y: 0.0, z: -0.3325 }), max: Object.freeze({ x: 1.0355, y: 1.748, z: 0.3325 }) }) }),
  c5_furn_heraldic_tapestry_polearm_rack: Object.freeze({ mod: _p2Mod11, vs: 0.016, span: Object.freeze([90, 128, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.648, y: 0.0, z: -0.248 }), max: Object.freeze({ x: 0.648, y: 2.032, z: 0.248 }) }) }),
  c5_furn_kitchen_hanging_copper_pans_hutch: Object.freeze({ mod: _p2Mod12, vs: 0.016, span: Object.freeze([132, 122, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.968, y: 0.0, z: -0.304 }), max: Object.freeze({ x: 0.968, y: 1.936, z: 0.304 }) }) }),
  c5_furn_larder_waxed_cheese_cured_ham_rack: Object.freeze({ mod: _p2Mod13, vs: 0.016, span: Object.freeze([90, 118, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.664, y: 0.0, z: -0.248 }), max: Object.freeze({ x: 0.664, y: 1.84, z: 0.248 }) }) }),
  c5_furn_navigator_octagonal_globe_chart_chest: Object.freeze({ mod: _p2Mod14, vs: 0.016, span: Object.freeze([76, 84, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -0.536, y: 0.0, z: -0.536 }), max: Object.freeze({ x: 0.536, y: 1.328, z: 0.536 }) }) }),
  c5_furn_scholar_bookcase_scattered_scrolls: Object.freeze({ mod: _p2Mod15, vs: 0.016, span: Object.freeze([132, 136, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -1.0, y: 0.0, z: -0.312 }), max: Object.freeze({ x: 1.0, y: 2.176, z: 0.312 }) }) }),
  c5_furn_tavern_double_cask_tankard_rack: Object.freeze({ mod: _p2Mod16, vs: 0.016, span: Object.freeze([96, 122, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.712, y: 0.0, z: -0.32 }), max: Object.freeze({ x: 0.712, y: 1.936, z: 0.32 }) }) }),
  c1_furn_masonry_copperpot_cooking_hearth: Object.freeze({ mod: _p3Mod0, vs: 0.02, span: Object.freeze([98, 134, 70]), bounds: Object.freeze({ min: Object.freeze({ x: -0.94, y: 0.0, z: -0.64 }), max: Object.freeze({ x: 0.94, y: 2.64, z: 0.64 }) }), kineticParts: [] }),
  c1_furn_roasting_spit_tavern_hearth: Object.freeze({ mod: _p3Mod1, vs: 0.02, span: Object.freeze([128, 152, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -1.2, y: 0.0, z: -0.68 }), max: Object.freeze({ x: 1.2, y: 2.96, z: 0.68 }) }) }),
  c5_furn_masonry_fireplace_irons_log_basket: Object.freeze({ mod: _p3Mod2, vs: 0.02, span: Object.freeze([112, 136, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -1.04, y: 0.0, z: -0.48 }), max: Object.freeze({ x: 1.04, y: 2.66, z: 0.48 }) }), kineticParts: [], furnishingMeta: {"interactionSockets": [{"id": "front_parlor_hearth", "actionId": "light", "actorAnchor": "feet", "approachLocal": {"position": {"x": 0, "y": 0, "z": 1.04}, "yaw": 3.141592653589793}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 0.72}, "yaw": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 1.1}, "yaw": 3.141592653589793}}]} }),
  c5_furn_smithy_leather_bellows_coal_forge: Object.freeze({ mod: _p3Mod3, vs: 0.02, span: Object.freeze([148, 128, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -1.4, y: 0.0, z: -0.8 }), max: Object.freeze({ x: 1.4, y: 2.5, z: 0.8 }) }), kineticParts: [] }),
  c1_furn_brass_six_arm_candelabra: Object.freeze({ mod: _p45Mod0, vs: 0.015, span: Object.freeze([57, 126, 57]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3975, y: 0.0, z: -0.3975 }), max: Object.freeze({ x: 0.3975, y: 1.875, z: 0.3975 }) }) }),
  c1_furn_carved_guild_standing_signboard: Object.freeze({ mod: _p45Mod1, vs: 0.016, span: Object.freeze([84, 128, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.544, y: 0.0, z: -0.336 }), max: Object.freeze({ x: 0.544, y: 1.984, z: 0.336 }) }) }),
  c1_furn_clockwork_alchemical_workbench: Object.freeze({ mod: _p45Mod2, vs: 0.02, span: Object.freeze([92, 92, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.88, y: 0.0, z: -0.4 }), max: Object.freeze({ x: 0.88, y: 1.82, z: 0.4 }) }) }),
  c1_furn_dwarven_bellows_forge_anvil: Object.freeze({ mod: _p45Mod3, vs: 0.018, span: Object.freeze([128, 112, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -1.044, y: 0.0, z: -0.684 }), max: Object.freeze({ x: 1.044, y: 1.926, z: 0.684 }) }) }),
  c1_furn_pine_traveler_bunk_bed: Object.freeze({ mod: _p45Mod4, vs: 0.02, span: Object.freeze([112, 108, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -1.04, y: 0.0, z: -0.52 }), max: Object.freeze({ x: 1.04, y: 2.08, z: 0.52 }) }) }),
  c5_furn_wrought_iron_wagonwheel_chandelier_stand: Object.freeze({ mod: _p45Mod5, vs: 0.02, span: Object.freeze([77, 116, 77]), bounds: Object.freeze({ min: Object.freeze({ x: -0.69, y: 0.0, z: -0.69 }), max: Object.freeze({ x: 0.69, y: 2.3, z: 0.69 }) }) }),
  c1_furn_embroidered_companion_pet_bed: Object.freeze({ mod: _w8aMod0, vs: 0.012, span: Object.freeze([56, 36, 51]), bounds: Object.freeze({ min: Object.freeze({ x: -0.336, y: 0, z: -0.306 }), max: Object.freeze({ x: 0.336, y: 0.432, z: 0.306 }) }), interactionSockets: _w8aMod0.interactionSockets }),
  c1_furn_morningstar_canopy_four_poster_bed: Object.freeze({ mod: _w8aMod1, vs: 0.024, span: Object.freeze([62, 98, 90]), bounds: Object.freeze({ min: Object.freeze({ x: -0.744, y: 0, z: -1.08 }), max: Object.freeze({ x: 0.744, y: 2.352, z: 1.08 }) }), interactionSockets: _w8aMod1.interactionSockets }),
  c5_furn_carved_four_poster_draped_bed: Object.freeze({ mod: _w8aMod2, vs: 0.024, span: Object.freeze([70, 94, 103]), bounds: Object.freeze({ min: Object.freeze({ x: -0.84, y: 0, z: -1.236 }), max: Object.freeze({ x: 0.84, y: 2.256, z: 1.236 }) }), interactionSockets: _w8aMod2.interactionSockets }),
  c5_furn_corner_terracotta_fern_candelabrum: Object.freeze({ mod: _w8aMod3, vs: 0.02, span: Object.freeze([55, 71, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.55, y: 0, z: -0.32 }), max: Object.freeze({ x: 0.55, y: 1.42, z: 0.32 }) }), interactionSockets: _w8aMod3.interactionSockets }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;

// Wave-26E gate upgrades (furnishings 9)
export const WAVE26E_ENTRY_OVERRIDES = Object.freeze({"c5_furn_kitchen_hanging_copper_pans_hutch": {"atomicSpec": {"version": 1, "ports": [{"id": "work", "kind": "surface", "socket": "sock_front", "at": [0, 0.85, 0.35]}]}}, "c5_furn_larder_waxed_cheese_cured_ham_rack": {"atomicSpec": {"version": 1, "ports": [{"id": "storage", "kind": "storage", "socket": "sock_front", "at": [0, 0.85, 0.35]}]}}, "c5_furn_navigator_octagonal_globe_chart_chest": {"atomicSpec": {"version": 1, "ports": [{"id": "inspect", "kind": "surface", "socket": "sock_front", "at": [0, 0.85, 0.35]}]}}, "c5_furn_scholar_bookcase_scattered_scrolls": {"atomicSpec": {"version": 1, "ports": [{"id": "browse", "kind": "storage", "socket": "sock_front", "at": [0, 0.95, 0.35]}]}}, "c5_furn_tavern_double_cask_tankard_rack": {"atomicSpec": {"version": 1, "ports": [{"id": "tap", "kind": "use", "socket": "sock_front", "at": [0, 0.85, 0.45]}]}, "fluidContainers": [{"id": "tavern_cask_pair", "closedShell": true, "initialVolumeLiters": 0, "initialMass": 0, "capacityLiters": 120}]}, "c1_furn_embroidered_companion_pet_bed": {"maxDrawCalls": 4, "atomicSpec": {"version": 1, "ports": [{"id": "rest", "kind": "rest", "socket": "sock_rest", "at": [0, 0.25, 0]}]}}, "c1_furn_morningstar_canopy_four_poster_bed": {"vs_from": 0.024, "vs_to": 0.02, "maxDrawCalls": 4, "atomicSpec": {"version": 1, "ports": [{"id": "sleep", "kind": "rest", "socket": "sock_sleep", "at": [0, 0.65, 0]}]}}, "c5_furn_carved_four_poster_draped_bed": {"vs_from": 0.024, "vs_to": 0.02, "maxDrawCalls": 4, "atomicSpec": {"version": 1, "ports": [{"id": "sleep", "kind": "rest", "socket": "sock_sleep", "at": [0, 0.65, 0]}]}}, "c5_furn_tailor_dressform_silk_bolts_table": {"atomicSpec": {"version": 1, "ports": [{"id": "craft", "kind": "surface", "socket": "sock_front", "at": [0, 0.82, 0.35]}]}}});
