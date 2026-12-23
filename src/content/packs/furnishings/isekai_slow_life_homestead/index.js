/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/index.js
 * Round C6 — Agent 6 Asset Pack: `pack_c6_isekai_slow_life_homestead`
 * Complete Isekai Slow-Life Homestead, Agriculture, Livestock, Lakeside Angling & Artisan Workshops.
 *
 * Exports 36 richly layered stepped micro-voxel homestead assets (domain: 'furnishings'):
 * - 1. Orchard, Tea Field & Greenhouse Gardening (8 items)
 * - 2. Livestock Husbandry Ranch (6 items)
 * - 3. Lakeside Angling & Catch (5 items)
 * - 4. Brewing & Artisan Sub-Profession Workshops (11 items)
 * - 5. Homestead Relaxation & Daily Living (6 items)
 *
 * Strictly enforces:
 * - Natural grounded human naming (2-6 Chinese chars, 25-60 char tactile slow-life lore, 0 external IP).
 * - 100% greedy_micro_voxel stepped geometry (usesSmoothPrimitives: false, 0 Emoji, 0 middle-dot).
 * - Grounded bounds.min.y === 0, pivot {x:0,y:0,z:0}, >= 9 distinct voxel colors, 6-BFS 0 floating voxels.
 * - Deterministic ResourceScope lifecycle cleanup (0 leaked handles after dispose()).
 */

import {
  BiomeAndLandformBase,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
  FURNISHING_SLOT_TYPES,
} from '../../../../contracts/validators.js';
import {
  HOMESTEAD_FLORA_MATERIAL_KEYS,
  HOMESTEAD_FURNISHING_MATERIAL_KEYS,
  HOMESTEAD_VOXEL_SIZE_M,
  buildHomesteadGreedyGeometryData,
  buildHomesteadVisualHandle,
  stampHomesteadCollectorIntoPainter,
} from './voxelHomesteadMesher.js';
import { HOMESTEAD_FARM_LIVESTOCK_RECIPES } from './homesteadRecipesFarmLivestock.js';
import { HOMESTEAD_WORKSHOP_LIVING_RECIPES } from './homesteadRecipesWorkshopLiving.js';
import { upgradeHomesteadPart1Entry } from './mastercraftPart1.js';
import { upgradeHomesteadPart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3a_brick_wood_pottery_kiln.js';
import * as _p3Mod1 from './p3a_hearthside_bookcase.js';
import * as _p3Mod2 from './p3a_net_drying_rack.js';
import * as _p3Mod3 from './p3a_sugar_iron_cauldron_stove.js';
import * as _p45Mod0 from './p5f_beeswax_candle_bench.js';
import * as _p45Mod1 from './p5f_brewing_oak_cask.js';
import * as _p45Mod2 from './p5f_carpenter_planing_bench.js';
import * as _p45Mod3 from './p5f_compost_ferment_bin.js';
import * as _p45Mod4 from './p5f_copper_alembic_still.js';
import * as _p45Mod5 from './p5f_courtyard_wood_swing.js';
import * as _p45Mod6 from './p5f_gabled_wood_beehive.js';
import * as _p45Mod7 from './p5f_hide_stretching_frame.js';
import * as _p45Mod8 from './p5f_patio_tea_table.js';
import * as _p45Mod9 from './p5f_sloped_wood_henhouse.js';
import * as _p45Mod10 from './p5f_stone_flour_quern.js';
import * as _p45Mod11 from './p5f_timber_livestock_pen.js';
import * as _p45Mod12 from './p5f_willow_fish_creel.js';
import * as _p45Mod13 from './p5f_wood_chopping_block.js';
import * as _p45Mod14 from './p5f_wood_milking_stand.js';
import * as _p45Mod15 from './p5f_wool_shearing_table.js';
import * as _p6aMod0 from './p6a_c6_home_mooring_wood_post.js';
import * as _w7Flr0 from './standalone/w7_flora_c6_home_red_apple_tree.js';
import * as _w8aMod0 from './standalone/w8_atomic_c6_home_wisteria_grape_trellis.js';

export const HOMESTEAD_RECIPE_MAP = Object.freeze({
  ...HOMESTEAD_FARM_LIVESTOCK_RECIPES,
  ...HOMESTEAD_WORKSHOP_LIVING_RECIPES,
});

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
  socketSuffix,
  actionId,
  actorAnchor = 'feet',
  approachPos,
  contactPos,
  exitPos,
  yawRad = Math.PI,
  approachRadius = 0.64,
  facingTolerance = 0.2618,
  alignDuration = 0.24,
}) {
  const socketId = `sock_${entityId}_${socketSuffix}`;
  return Object.freeze({
    id: socketId,
    entityId,
    floorId: 0,
    actionId,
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

function makeIconRecipe(entityId, isFlora) {
  const matKeys = isFlora ? HOMESTEAD_FLORA_MATERIAL_KEYS : HOMESTEAD_FURNISHING_MATERIAL_KEYS;
  const secondaryKey = isFlora ? matKeys[0] : matKeys[1];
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
    primaryMaterialIds: Object.freeze([matKeys[0]]),
    secondaryMaterialIds: Object.freeze([secondaryKey]),
    fixedMaterialIds: Object.freeze([secondaryKey]),
  });
}

function createHomesteadEntry(spec) {
  const {
    id,
    name,
    nameEn,
    lore,
    category = 'furnishing',
    homesteadGroup,
    tags,
    functionalSlotType,
    footprintW,
    footprintD,
    heightM,
    requiresFrontAccessClearance = true,
    purchaseCostGp = 68,
    voxelPalette,
    boundsMin,
    boundsMax,
    declaredPrimitives,
    declaredVertices,
    declaredDrawCalls,
    voxelSizeMeters = HOMESTEAD_VOXEL_SIZE_M,
    contributionSpec,
    socketsSpec,
  } = spec;

  const recipeFn = HOMESTEAD_RECIPE_MAP[id];
  if (typeof recipeFn !== 'function') {
    throw new Error(`[pack_c6_isekai_slow_life_homestead] Missing voxel recipe for "${id}"`);
  }

  const isFlora = category === 'flora';
  const bounds = Object.freeze({
    min: Object.freeze({ x: boundsMin.x, y: 0, z: boundsMin.z }),
    max: Object.freeze({ x: boundsMax.x, y: heightM, z: boundsMax.z }),
  });

  const colliders = Object.freeze([
    makeAabbCollider(id, 'body', bounds.min, bounds.max, isFlora ? 'homestead_flora' : functionalSlotType),
  ]);

  const interactionSockets = Object.freeze(
    socketsSpec.map((s) =>
      makeInteractionSocket({
        entityId: id,
        ...s,
      })
    )
  );

  const iconRecipe = makeIconRecipe(id, isFlora);

  if (isFlora) {
    const cap = ASSET_BUDGETS.flora;
    const budget = Object.freeze({
      category: 'flora',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: cap.maxPrimitives,
      declaredPrimitives,
      maxVertices: cap.maxVertices,
      declaredVertices,
      maxDrawCalls: cap.maxDrawCalls,
      declaredDrawCalls: 1,
      sharedMaterialKeys: HOMESTEAD_FLORA_MATERIAL_KEYS,
      instanced: false,
      voxelSizeMeters,
      usesSmoothPrimitives: false,
      geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
    });

    return Object.freeze({
      id,
      name,
      nameEn,
      lore,
      category: 'flora',
      domain: 'furnishings',
      baseClass: 'BiomeAndLandformBase',
      homesteadGroup,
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
      createInstance() {
        return new BiomeAndLandformBase({
          id,
          name,
          nameEn,
          lore,
          tags: [...tags],
          icon: iconRecipe.recipeId,
          biomeKey: `homestead_${id}`,
          elevationRange: [12, 320],
          moistureRange: [0.42, 0.82],
          temperatureRange: [8, 26],
          topTurfPalette: [voxelPalette.primaryHex, voxelPalette.accentHex],
          subSoilPalette: [voxelPalette.secondaryHex],
          cliffStrataPalette: [0x666e78],
          weatherPreference: 'clear_breeze',
          ambientMood: 'cozy_homestead',
          floraTypes: [id],
          sampleElevationFn(wx, wz) {
            return round4(Math.sin(wx * 0.12) * Math.cos(wz * 0.12) * 0.04);
          },
          stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
            const collector = recipeFn({ variantSeed });
            return stampHomesteadCollectorIntoPainter(painter, collector, voxelSizeMeters, wx, wy, wz);
          },
        });
      },
      buildVisual(ctx = {}) {
        return buildHomesteadVisualHandle(id, recipeFn, ctx, {
          voxelSizeMeters,
          singleBucket: true,
        });
      },
    });
  }

  if (!FURNISHING_SLOT_TYPES.includes(functionalSlotType)) {
    throw new Error(`[pack_c6_isekai_slow_life_homestead] Invalid slot "${functionalSlotType}" for "${id}"`);
  }

  const normalizedContribution = Object.freeze({
    comfortScoreDelta: contributionSpec.comfortScoreDelta,
    displaySlotCapacity: contributionSpec.displaySlotCapacity,
    storageSlotCapacity: contributionSpec.storageSlotCapacity,
    customerSeatCapacity: contributionSpec.customerSeatCapacity,
    lightRadiusM: contributionSpec.lightRadiusM,
  });

  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW,
    footprintD,
    heightM,
    requiresFrontAccessClearance,
    colliders,
    interactionSockets,
    contributionSpec: normalizedContribution,
    iconRecipe,
  });

  const cap = ASSET_BUDGETS.furnishing;
  const budget = Object.freeze({
    category: 'furnishing',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: declaredDrawCalls ?? 2,
    sharedMaterialKeys: HOMESTEAD_FURNISHING_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const buildVoxelMeshFn = (materials = null, voxelSize = voxelSizeMeters, variantSeed = 0, entity = null) => {
    const collector = recipeFn({ sharedMaterials: materials, variantSeed });
    const meshData = buildHomesteadGreedyGeometryData(collector, {
      voxelSizeMeters: voxelSize,
      variantSeed,
      prosperityState: 'flourishing',
      singleBucket: false,
    });
    return {
      furnishingId: entity?.id ?? id,
      functionalSlotType,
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
    homesteadGroup,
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
        voxelSize: voxelSizeMeters,
        purchaseCostGp,
        requiresFrontAccessClearance,
        contributionSpec: normalizedContribution,
        voxelPalette,
        buildVoxelMeshFn,
      });
    },
    buildVisual(ctx = {}) {
      return buildHomesteadVisualHandle(id, recipeFn, ctx, {
        voxelSizeMeters,
        singleBucket: false,
      });
    },
  });
}

const HOMESTEAD_SPECS = [
  // =========================================================================
  // 1. 果园、茶田与温室园艺 (8 件)
  // =========================================================================
  {
    id: 'c6_home_red_apple_tree',
    voxelSizeMeters: 0.048,
    name: '红果苹果树',
    nameEn: 'Ripe Red Apple Orchard Tree',
    lore: '老树皮粗糙厚实，浓密绿叶间挂满红润脆甜的秋苹果，树根草窝旁摆着刚摘满的柳条果篮。',
    category: 'flora',
    homesteadGroup: 'orchard_tea_greenhouse',
    tags: ['homestead', 'orchard', 'apple_tree', 'harvest', 'concord_emerald_bough'],
    heightM: 1.44,
    voxelPalette: { primaryHex: 0x3b7d46, secondaryHex: 0x543824, accentHex: 0xc92a32, emissiveHex: 0xeb983b },
    boundsMin: { x: -0.384, z: -0.384 },
    boundsMax: { x: 0.432, z: 0.384 },
    declaredPrimitives: 20,
    declaredVertices: 2252,
    declaredDrawCalls: 1,
    socketsSpec: [
      {
        socketSuffix: 'pick_apples',
        actionId: 'harvest_orchard_apples',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.96 },
        contactPos: { x: 0, y: 0, z: 0.68 },
        exitPos: { x: 0, y: 0, z: 1.1 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_wisteria_grape_trellis',
    voxelSizeMeters: 0.048,
    name: '紫藤葡萄架',
    nameEn: 'Wisteria and Sweet Grape Timber Pergola',
    lore: '四根杉木柱撑起井字横梁，浓荫下垂挂紫黑饱满的甜葡萄与淡紫花串，架下木凳正适合乘凉。',
    category: 'furnishing',
    homesteadGroup: 'orchard_tea_greenhouse',
    tags: ['homestead', 'orchard', 'grape_trellis', 'wisteria', 'concord_emerald_bough'],
    functionalSlotType: 'decor',
    footprintW: 3,
    footprintD: 2,
    heightM: 1.536,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 112,
    voxelPalette: { primaryHex: 0x2d693c, secondaryHex: 0x523622, accentHex: 0x59286e, emissiveHex: 0x9c78c9 },
    boundsMin: { x: -0.816, z: -0.528 },
    boundsMax: { x: 0.816, z: 0.528 },
    declaredPrimitives: 33,
    declaredVertices: 3736,
    contributionSpec: { comfortScoreDelta: 7, displaySlotCapacity: 4, storageSlotCapacity: 0, customerSeatCapacity: 2, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'sit_shade_bench',
        actionId: 'rest_under_grape_trellis',
        actorAnchor: 'pelvis',
        approachPos: { x: 0, y: 0, z: 0.36 },
        contactPos: { x: 0, y: 0.48, z: -0.3 },
        exitPos: { x: 0, y: 0, z: 0.72 },
        yawRad: 0,
      },
    ],
  },
  {
    id: 'c6_home_lush_tea_ridge',
    voxelSizeMeters: 0.03,
    name: '青翠茶田垄',
    nameEn: 'Emerald Terraced Tea Bush Ridge',
    lore: '红壤梯垄间铺着青石踏步，修剪齐整的老茶丛冒出鲜嫩春芽，垄头竹篓垫着白布盛满青叶。',
    category: 'flora',
    homesteadGroup: 'orchard_tea_greenhouse',
    tags: ['homestead', 'tea_field', 'spring_tea', 'harvest', 'concord_emerald_bough'],
    heightM: 0.72,
    voxelPalette: { primaryHex: 0x327842, secondaryHex: 0x593a27, accentHex: 0x6eb854, emissiveHex: 0x9ed96c },
    boundsMin: { x: -0.78, z: -0.54 },
    boundsMax: { x: 0.78, z: 0.54 },
    declaredPrimitives: 17,
    declaredVertices: 1508,
    declaredDrawCalls: 1,
    socketsSpec: [
      {
        socketSuffix: 'pluck_tea',
        actionId: 'pluck_spring_tea_leaves',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.88 },
        contactPos: { x: 0, y: 0, z: 0.6 },
        exitPos: { x: 0, y: 0, z: 1.02 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_gabled_wood_beehive',
    voxelSizeMeters: 0.028,
    name: '尖顶木蜂箱',
    nameEn: 'Gable-Roofed Pine Apiary Beehive',
    lore: '青石垫脚隔开地面潮气，双层白漆松木箱散发微甜蜂蜡香，斜石板屋檐旁搁着刚封口的陶蜜罐。',
    category: 'furnishing',
    homesteadGroup: 'orchard_tea_greenhouse',
    tags: ['homestead', 'apiary', 'beehive', 'honey', 'kingdom_morningstar'],
    functionalSlotType: 'storage_chest',
    footprintW: 1,
    footprintD: 1,
    heightM: 1.176,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 74,
    voxelPalette: { primaryHex: 0xe6dcc5, secondaryHex: 0x45525e, accentHex: 0xf0b22e, emissiveHex: 0xb55737 },
    boundsMin: { x: -0.336, z: -0.308 },
    boundsMax: { x: 0.336, z: 0.392 },
    declaredPrimitives: 18,
    declaredVertices: 2588,
    contributionSpec: { comfortScoreDelta: 3, displaySlotCapacity: 1, storageSlotCapacity: 8, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'collect_honey',
        actionId: 'harvest_beeswax_honey',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.82 },
        contactPos: { x: 0, y: 0, z: 0.56 },
        exitPos: { x: 0, y: 0, z: 0.96 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_glass_greenhouse',
    voxelSizeMeters: 0.036,
    name: '玻璃花房',
    nameEn: 'Red-Brick and Glazed Garden Greenhouse',
    lore: '矮红砖墙承托青绿窗框与透光玻璃斜顶，木花台上排满红陶盆栽与盛放鲜花，角落备有黄铜洒水壶。',
    category: 'furnishing',
    homesteadGroup: 'orchard_tea_greenhouse',
    tags: ['homestead', 'greenhouse', 'gardening', 'flowers', 'kingdom_morningstar'],
    functionalSlotType: 'display_shelf',
    footprintW: 3,
    footprintD: 2,
    heightM: 2.448,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 168,
    voxelPalette: { primaryHex: 0xa8d8de, secondaryHex: 0x8c4738, accentHex: 0x2f5443, emissiveHex: 0xf0bd3e },
    boundsMin: { x: -1.224, z: -0.72 },
    boundsMax: { x: 1.224, z: 0.72 },
    declaredPrimitives: 39,
    declaredVertices: 3500,
    contributionSpec: { comfortScoreDelta: 8, displaySlotCapacity: 12, storageSlotCapacity: 6, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'tend_seedlings',
        actionId: 'water_greenhouse_plants',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 1.04 },
        contactPos: { x: 0, y: 0, z: 0.72 },
        exitPos: { x: 0, y: 0, z: 1.18 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_pumpkin_veggie_bed',
    voxelSizeMeters: 0.03,
    name: '南瓜菜畦',
    nameEn: 'Timber-Framed Pumpkin Vegetable Patch',
    lore: '粗木板围出肥沃松软的黑土菜畦，宽大瓜叶间卧着三只金黄饱满的老南瓜，田角插着顺手的铁泥铲。',
    category: 'flora',
    homesteadGroup: 'orchard_tea_greenhouse',
    tags: ['homestead', 'farming', 'pumpkin_patch', 'vegetables', 'kingdom_morningstar'],
    heightM: 0.66,
    voxelPalette: { primaryHex: 0xe87420, secondaryHex: 0x3b281c, accentHex: 0x579e48, emissiveHex: 0xf2a330 },
    boundsMin: { x: -0.66, z: -0.66 },
    boundsMax: { x: 0.66, z: 0.66 },
    declaredPrimitives: 22,
    declaredVertices: 2184,
    declaredDrawCalls: 1,
    socketsSpec: [
      {
        socketSuffix: 'harvest_pumpkins',
        actionId: 'tend_pumpkin_veggie_bed',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.98 },
        contactPos: { x: 0, y: 0, z: 0.72 },
        exitPos: { x: 0, y: 0, z: 1.12 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_herb_wood_planter',
    voxelSizeMeters: 0.022,
    name: '香草木花箱',
    nameEn: 'Iron-Strapped Cedar Culinary Herb Planter',
    lore: '铁箍香杉木高脚花槽排水透气，黑土里分区种着罗勒、鼠尾草与紫穗薰衣草，底格收纳红铜喷壶。',
    category: 'furnishing',
    homesteadGroup: 'orchard_tea_greenhouse',
    tags: ['homestead', 'herbs', 'planter_box', 'gardening', 'neutral_mistfen_apothecary_coven'],
    functionalSlotType: 'display_shelf',
    footprintW: 2,
    footprintD: 1,
    heightM: 0.792,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 62,
    voxelPalette: { primaryHex: 0x7d5436, secondaryHex: 0x4ba646, accentHex: 0x8459b8, emissiveHex: 0xc46b3b },
    boundsMin: { x: -0.484, z: -0.22 },
    boundsMax: { x: 0.484, z: 0.22 },
    declaredPrimitives: 17,
    declaredVertices: 1968,
    contributionSpec: { comfortScoreDelta: 4, displaySlotCapacity: 6, storageSlotCapacity: 2, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'snip_herbs',
        actionId: 'snip_culinary_herbs',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.84 },
        contactPos: { x: 0, y: 0, z: 0.56 },
        exitPos: { x: 0, y: 0, z: 0.98 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_compost_ferment_bin',
    voxelSizeMeters: 0.045,
    name: '堆肥发酵箱',
    nameEn: 'Twin-Bay Slatted Larchwood Compost Crib',
    lore: '双格落叶松木条箱留有通风缝隙，干草、枯叶与菜叶层层沤成松软黑肥，侧架插着三齿熟铁翻肥叉。',
    category: 'furnishing',
    homesteadGroup: 'orchard_tea_greenhouse',
    tags: ['homestead', 'farming', 'compost_bin', 'fertilizer', 'concord_emerald_bough'],
    functionalSlotType: 'storage_chest',
    footprintW: 2,
    footprintD: 1,
    heightM: 0.9,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 54,
    voxelPalette: { primaryHex: 0x7a5436, secondaryHex: 0x2e1f16, accentHex: 0xd9ad48, emissiveHex: 0xb85828 },
    boundsMin: { x: -0.495, z: -0.27 },
    boundsMax: { x: 0.54, z: 0.225 },
    declaredPrimitives: 41,
    declaredVertices: 2804,
    contributionSpec: { comfortScoreDelta: 1, displaySlotCapacity: 0, storageSlotCapacity: 14, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'turn_compost',
        actionId: 'turn_homestead_compost',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.88 },
        contactPos: { x: 0, y: 0, z: 0.58 },
        exitPos: { x: 0, y: 0, z: 1.02 },
        yawRad: Math.PI,
      },
    ],
  },

  // =========================================================================
  // 2. 畜牧养殖场 (6 件)
  // =========================================================================
  {
    id: 'c6_home_timber_livestock_pen',
    voxelSizeMeters: 0.036,
    name: '木栅畜栏',
    nameEn: 'Split-Oak Rail Livestock Paddock Pen',
    lore: '劈裂橡木横栏围出铺满干麦秸的温暖畜圈，正面装有插销木门与红瓦遮雨棚，墙角备齐饮水桶与盐砖。',
    category: 'furnishing',
    homesteadGroup: 'livestock_ranch',
    tags: ['homestead', 'ranch', 'livestock_pen', 'paddock', 'neutral_steppe_nomad_khanate'],
    functionalSlotType: 'pet_bed',
    footprintW: 3,
    footprintD: 2,
    heightM: 1.296,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 118,
    voxelPalette: { primaryHex: 0x7a5334, secondaryHex: 0xe0b548, accentHex: 0x8f4632, emissiveHex: 0x589eb3 },
    boundsMin: { x: -1.224, z: -0.792 },
    boundsMax: { x: 1.152, z: 0.72 },
    declaredPrimitives: 39,
    declaredVertices: 4132,
    contributionSpec: { comfortScoreDelta: 4, displaySlotCapacity: 0, storageSlotCapacity: 6, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'tend_livestock_gate',
        actionId: 'tend_paddock_livestock',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 1.02 },
        contactPos: { x: 0, y: 0, z: 0.72 },
        exitPos: { x: 0, y: 0, z: 1.16 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_sloped_wood_henhouse',
    voxelSizeMeters: 0.034,
    name: '斜顶木鸡舍',
    nameEn: 'Stilted Sloped-Roof Pine Henhouse Coop',
    lore: '高脚松木鸡舍防潮防兽，带防滑横条的木梯直通小门，侧边捡蛋箱铺满软草，窝里卧着温热土鸡蛋。',
    category: 'furnishing',
    homesteadGroup: 'livestock_ranch',
    tags: ['homestead', 'ranch', 'henhouse', 'poultry', 'kingdom_morningstar'],
    functionalSlotType: 'pet_bed',
    footprintW: 2,
    footprintD: 2,
    heightM: 1.768,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 96,
    voxelPalette: { primaryHex: 0xb58650, secondaryHex: 0x993b30, accentHex: 0xe3b84b, emissiveHex: 0xf5efe0 },
    boundsMin: { x: -0.748, z: -0.68 },
    boundsMax: { x: 0.748, z: 0.748 },
    declaredPrimitives: 27,
    declaredVertices: 2496,
    contributionSpec: { comfortScoreDelta: 4, displaySlotCapacity: 0, storageSlotCapacity: 6, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'collect_eggs_side',
        actionId: 'gather_henhouse_eggs',
        actorAnchor: 'feet',
        approachPos: { x: 1.02, y: 0, z: 0 },
        contactPos: { x: 0.76, y: 0, z: 0 },
        exitPos: { x: 1.14, y: 0, z: 0 },
        yawRad: -Math.PI * 0.5,
      },
    ],
  },
  {
    id: 'c6_home_wood_milking_stand',
    voxelSizeMeters: 0.03,
    name: '木制挤奶台',
    nameEn: 'Scrubbed-Oak Livestock Milking Stanchion',
    lore: '刷洗干净的橡木矮台配有斜坡踏板与柔和木颈夹，前槽盛着甜燕麦，矮木凳旁马口铁桶浮着绵密鲜奶泡。',
    category: 'furnishing',
    homesteadGroup: 'livestock_ranch',
    tags: ['homestead', 'ranch', 'dairy', 'milking_stand', 'neutral_steppe_nomad_khanate'],
    functionalSlotType: 'workbench_anvil',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.2,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 82,
    voxelPalette: { primaryHex: 0x8f6642, secondaryHex: 0x4f3521, accentHex: 0xb8c4cf, emissiveHex: 0xf7f5ed },
    boundsMin: { x: -0.66, z: -0.3 },
    boundsMax: { x: 0.72, z: 0.42 },
    declaredPrimitives: 23,
    declaredVertices: 2120,
    contributionSpec: { comfortScoreDelta: 3, displaySlotCapacity: 1, storageSlotCapacity: 4, customerSeatCapacity: 1, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'milker_stool_front',
        actionId: 'milk_dairy_livestock',
        actorAnchor: 'pelvis',
        approachPos: { x: 0.09, y: 0, z: 0.84 },
        contactPos: { x: 0.09, y: 0.24, z: 0.36 },
        exitPos: { x: 0.09, y: 0, z: 0.98 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_hay_feeding_trough',
    voxelSizeMeters: 0.03,
    name: '干草饲喂槽',
    nameEn: 'Slatted Oak Hay Rack and Grain Manger',
    lore: '厚橡木十字托架撑起斜格草架，里头塞满晒透的清香金黄干草与苜蓿，底槽接住碎麦麸，侧挂黄铜牧铃。',
    category: 'furnishing',
    homesteadGroup: 'livestock_ranch',
    tags: ['homestead', 'ranch', 'hay_trough', 'manger', 'neutral_steppe_nomad_khanate'],
    functionalSlotType: 'storage_chest',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.2,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 58,
    voxelPalette: { primaryHex: 0xe3b842, secondaryHex: 0x4c321f, accentHex: 0x568f46, emissiveHex: 0xf2cf63 },
    boundsMin: { x: -0.72, z: -0.3 },
    boundsMax: { x: 0.72, z: 0.3 },
    declaredPrimitives: 23,
    declaredVertices: 3188,
    contributionSpec: { comfortScoreDelta: 2, displaySlotCapacity: 0, storageSlotCapacity: 12, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'refill_hay_front',
        actionId: 'replenish_hay_fodder',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.84 },
        contactPos: { x: 0, y: 0, z: 0.56 },
        exitPos: { x: 0, y: 0, z: 0.98 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_wool_shearing_table',
    voxelSizeMeters: 0.03,
    name: '剪毛木台',
    nameEn: 'Slatted Elmwood Fleece Shearing Bench',
    lore: '宽厚榆木格栅台面方便抖落草屑，软皮扣带旁堆着刚剪下的蓬松奶白羊毛，台下柳筐收好钢剪与木梳。',
    category: 'furnishing',
    homesteadGroup: 'livestock_ranch',
    tags: ['homestead', 'ranch', 'wool_shearing', 'fleece', 'marches_ironthorn'],
    functionalSlotType: 'workbench_anvil',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.08,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 76,
    voxelPalette: { primaryHex: 0x8a6240, secondaryHex: 0xf2ecdc, accentHex: 0xa37a45, emissiveHex: 0xb8c4cf },
    boundsMin: { x: -0.66, z: -0.36 },
    boundsMax: { x: 0.66, z: 0.36 },
    declaredPrimitives: 18,
    declaredVertices: 2204,
    contributionSpec: { comfortScoreDelta: 3, displaySlotCapacity: 2, storageSlotCapacity: 6, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'shear_wool_front',
        actionId: 'shear_fleece_at_table',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.88 },
        contactPos: { x: 0, y: 0, z: 0.6 },
        exitPos: { x: 0, y: 0, z: 1.02 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_bluestone_water_trough',
    voxelSizeMeters: 0.025,
    name: '青石饮水槽',
    nameEn: 'Chiselled Bluestone Spring Watering Trough',
    lore: '整块青石凿出的深水槽覆着湿润青苔，黄铜压水嘴注入清凉山泉，侧边嵌着红铜排水塞方便刷洗换水。',
    category: 'furnishing',
    homesteadGroup: 'livestock_ranch',
    tags: ['homestead', 'ranch', 'water_trough', 'bluestone', 'commonwealth_copperanvil'],
    functionalSlotType: 'storage_chest',
    footprintW: 2,
    footprintD: 1,
    heightM: 0.9,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 66,
    voxelPalette: { primaryHex: 0x5f6b75, secondaryHex: 0x2c6e85, accentHex: 0xd6a648, emissiveHex: 0x6ac2d9 },
    boundsMin: { x: -0.55, z: -0.2 },
    boundsMax: { x: 0.6, z: 0.25 },
    declaredPrimitives: 15,
    declaredVertices: 2196,
    contributionSpec: { comfortScoreDelta: 3, displaySlotCapacity: 0, storageSlotCapacity: 10, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'pump_fresh_water',
        actionId: 'pump_trough_spring_water',
        actorAnchor: 'feet',
        approachPos: { x: 0.42, y: 0, z: 0.84 },
        contactPos: { x: 0.42, y: 0, z: 0.56 },
        exitPos: { x: 0.42, y: 0, z: 0.98 },
        yawRad: Math.PI,
      },
    ],
  },

  // =========================================================================
  // 3. 湖畔垂钓与渔获 (5 件)
  // =========================================================================
  {
    id: 'c6_home_lakeside_fishing_dock',
    voxelSizeMeters: 0.036,
    name: '湖畔木钓台',
    nameEn: 'Weathered Cedar Lakeside Angling Pier',
    lore: '涂油杉木桩稳扎浅滩，旧木板台面摆着帆布折凳与上好红浮漂的竹钓竿，栏角防风铜灯照亮傍晚水面。',
    category: 'furnishing',
    homesteadGroup: 'lakeside_fishing',
    tags: ['homestead', 'fishing', 'lakeside_dock', 'angling', 'kingdom_greyharbor_south'],
    functionalSlotType: 'dining_table',
    footprintW: 3,
    footprintD: 2,
    heightM: 1.44,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 126,
    voxelPalette: { primaryHex: 0x8a6240, secondaryHex: 0x3b2a1e, accentHex: 0xd43b38, emissiveHex: 0xffc84d },
    boundsMin: { x: -1.224, z: -0.72 },
    boundsMax: { x: 1.224, z: 0.864 },
    declaredPrimitives: 23,
    declaredVertices: 2172,
    contributionSpec: { comfortScoreDelta: 7, displaySlotCapacity: 2, storageSlotCapacity: 4, customerSeatCapacity: 1, lightRadiusM: 4.2 },
    socketsSpec: [
      {
        socketSuffix: 'sit_fishing_stool',
        actionId: 'angle_at_lakeside_dock',
        actorAnchor: 'pelvis',
        approachPos: { x: -0.03, y: 0, z: -0.84 },
        contactPos: { x: -0.03, y: 0.78, z: 0.0 },
        exitPos: { x: -0.03, y: 0, z: -0.98 },
        yawRad: 0,
      },
    ],
  },
  {
    id: 'c6_home_willow_fish_creel',
    voxelSizeMeters: 0.018,
    name: '柳编鱼篓',
    nameEn: 'Woven Golden-Willow Angler Fish Creel',
    lore: '柔韧金柳条编成束腰肚鱼篓，掀开的藤盖下铺着湿润水草，肥美银鳟鱼尾微露，石垫旁搁着软木塞饵罐。',
    category: 'furnishing',
    homesteadGroup: 'lakeside_fishing',
    tags: ['homestead', 'fishing', 'fish_creel', 'willow_basket', 'kingdom_greyharbor_south'],
    functionalSlotType: 'storage_chest',
    footprintW: 1,
    footprintD: 1,
    heightM: 0.378,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 44,
    voxelPalette: { primaryHex: 0xad8245, secondaryHex: 0x6e4b2a, accentHex: 0x9db8c9, emissiveHex: 0xd46a4c },
    boundsMin: { x: -0.171, z: -0.135 },
    boundsMax: { x: 0.171, z: 0.135 },
    declaredPrimitives: 20,
    declaredVertices: 1992,
    contributionSpec: { comfortScoreDelta: 2, displaySlotCapacity: 1, storageSlotCapacity: 10, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'stash_catch',
        actionId: 'store_fresh_fish_in_creel',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.76 },
        contactPos: { x: 0, y: 0, z: 0.5 },
        exitPos: { x: 0, y: 0, z: 0.9 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_net_drying_rack',
    voxelSizeMeters: 0.038,
    name: '晒网木架',
    nameEn: 'Lakeshore Fir Fishing-Net Drying Frame',
    lore: '鹅卵石压稳松木人字高架，横杆披挂刚从湖里收起的麻线渔网，红白浮子与陶坠在微风里轻轻碰撞晾干。',
    category: 'furnishing',
    homesteadGroup: 'lakeside_fishing',
    tags: ['homestead', 'fishing', 'net_rack', 'shoreline', 'kingdom_greyharbor_south'],
    functionalSlotType: 'display_shelf',
    footprintW: 3,
    footprintD: 1,
    heightM: 2.128,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 68,
    voxelPalette: { primaryHex: 0xc4b38f, secondaryHex: 0x593c26, accentHex: 0xc93b34, emissiveHex: 0xebe2cc },
    boundsMin: { x: -1.292, z: -0.304 },
    boundsMax: { x: 1.292, z: 0.304 },
    declaredPrimitives: 24,
    declaredVertices: 2572,
    contributionSpec: { comfortScoreDelta: 3, displaySlotCapacity: 4, storageSlotCapacity: 4, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'mend_fishing_net',
        actionId: 'mend_hemp_fishing_net',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.84 },
        contactPos: { x: 0, y: 0, z: 0.54 },
        exitPos: { x: 0, y: 0, z: 0.98 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_live_fish_tub',
    voxelSizeMeters: 0.024,
    name: '活水养鱼桶',
    nameEn: 'Bamboo-Fed Cypress Live-Fish Holding Tub',
    lore: '铁箍扁柏木大圆桶架在枕木上，竹槽引来过滤山泉冲出细密水花，清澈活水里游着两条肥壮红鲤与银鱼。',
    category: 'furnishing',
    homesteadGroup: 'lakeside_fishing',
    tags: ['homestead', 'fishing', 'live_fish_tub', 'bamboo_flume', 'concord_emerald_bough'],
    functionalSlotType: 'storage_chest',
    footprintW: 2,
    footprintD: 1,
    heightM: 0.768,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 78,
    voxelPalette: { primaryHex: 0x8f643d, secondaryHex: 0x266c82, accentHex: 0xeb6e24, emissiveHex: 0x62bfd4 },
    boundsMin: { x: -0.432, z: -0.24 },
    boundsMax: { x: 0.48, z: 0.288 },
    declaredPrimitives: 16,
    declaredVertices: 2100,
    contributionSpec: { comfortScoreDelta: 4, displaySlotCapacity: 2, storageSlotCapacity: 12, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'scoop_live_fish',
        actionId: 'net_fresh_carp_from_tub',
        actorAnchor: 'feet',
        approachPos: { x: -0.06, y: 0, z: 0.86 },
        contactPos: { x: -0.06, y: 0, z: 0.58 },
        exitPos: { x: -0.06, y: 0, z: 1.0 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_mooring_wood_post',
    voxelSizeMeters: 0.024,
    name: '系船木桩',
    nameEn: 'Copper-Capped Oak Boat Mooring Bollard',
    lore: '花岗岩护圈抱紧涂焦油的粗橡木桩，桩身盘绕几道粗实麻缆，顶覆红铜防雨帽并挂着暖黄码头防风灯。',
    category: 'furnishing',
    homesteadGroup: 'lakeside_fishing',
    tags: ['homestead', 'fishing', 'mooring_post', 'boathouse', 'kingdom_greyharbor_south'],
    functionalSlotType: 'decor',
    footprintW: 1,
    footprintD: 1,
    heightM: 1.056,
    requiresFrontAccessClearance: false,
    purchaseCostGp: 48,
    voxelPalette: { primaryHex: 0x47301e, secondaryHex: 0xc9b282, accentHex: 0xc26c3b, emissiveHex: 0xffc84d },
    boundsMin: { x: -0.24, z: -0.24 },
    boundsMax: { x: 0.288, z: 0.288 },
    declaredPrimitives: 12,
    declaredVertices: 1936,
    contributionSpec: { comfortScoreDelta: 3, displaySlotCapacity: 0, storageSlotCapacity: 0, customerSeatCapacity: 0, lightRadiusM: 3.6 },
    socketsSpec: [
      {
        socketSuffix: 'tie_skiff_hawser',
        actionId: 'tie_boat_mooring_line',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.76 },
        contactPos: { x: 0, y: 0, z: 0.52 },
        exitPos: { x: 0, y: 0, z: 0.9 },
        yawRad: Math.PI,
      },
    ],
  },

  // =========================================================================
  // 4. 酿造与手工副职业坊 (11 件)
  // =========================================================================
  {
    id: 'c6_home_brewing_oak_cask',
    voxelSizeMeters: 0.03,
    name: '酿酒橡木桶',
    nameEn: 'Toasted-Oak Fruit Wine Aging Cask',
    lore: '烘烤过的阶梯八角橡木桶卧在厚木鞍座上，顶口插着玻璃水封与果浆漏斗，拧开黄铜龙头便淌出醇香果酒。',
    category: 'furnishing',
    homesteadGroup: 'brewing_artisan_workshop',
    tags: ['homestead', 'workshop', 'brewing', 'octagonal_cask', 'commonwealth_copperanvil'],
    functionalSlotType: 'storage_chest',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.32,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 94,
    voxelPalette: { primaryHex: 0x7a4f30, secondaryHex: 0x452d1c, accentHex: 0xd6a648, emissiveHex: 0x8c263b },
    boundsMin: { x: -0.6, z: -0.36 },
    boundsMax: { x: 0.6, z: 0.42 },
    declaredPrimitives: 19,
    declaredVertices: 2316,
    contributionSpec: { comfortScoreDelta: 4, displaySlotCapacity: 1, storageSlotCapacity: 16, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'draw_cider_tap',
        actionId: 'sample_aged_fruit_wine',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.9 },
        contactPos: { x: 0, y: 0, z: 0.62 },
        exitPos: { x: 0, y: 0, z: 1.04 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_copper_alembic_still',
    voxelSizeMeters: 0.03,
    name: '红铜蒸馏器',
    nameEn: 'Hammered Red-Copper Fruit Brandy Still',
    lore: '红砖小灶慢火温热锤纹红铜壶身，果酒蒸汽顺曲颈铜管盘入橡木冷水桶凝结，清亮烈酒滴入柳编绿玻璃坛。',
    category: 'furnishing',
    homesteadGroup: 'brewing_artisan_workshop',
    tags: ['homestead', 'workshop', 'distillery', 'copper_still', 'neutral_clockwork_relic_expedition'],
    functionalSlotType: 'workbench_anvil',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.62,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 136,
    voxelPalette: { primaryHex: 0xc76d3c, secondaryHex: 0x874133, accentHex: 0xd9a848, emissiveHex: 0xf07122 },
    boundsMin: { x: -0.66, z: -0.36 },
    boundsMax: { x: 0.66, z: 0.36 },
    declaredPrimitives: 20,
    declaredVertices: 2552,
    contributionSpec: { comfortScoreDelta: 4, displaySlotCapacity: 2, storageSlotCapacity: 6, customerSeatCapacity: 0, lightRadiusM: 2.4 },
    socketsSpec: [
      {
        socketSuffix: 'tend_copper_still',
        actionId: 'distill_orchard_brandy',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.88 },
        contactPos: { x: 0, y: 0, z: 0.6 },
        exitPos: { x: 0, y: 0, z: 1.02 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_treadle_weaving_loom',
    voxelSizeMeters: 0.032,
    name: '踏板织布机',
    nameEn: 'Cherrywood Four-Treadle Handweaving Loom',
    lore: '樱桃木高架织机配齐四根脚踏板与木梭，绷紧的米白亚麻经线上已织出靛蓝与茜红花纹，前设顺手木织凳。',
    category: 'furnishing',
    homesteadGroup: 'brewing_artisan_workshop',
    tags: ['homestead', 'workshop', 'weaving_loom', 'textiles', 'concord_emerald_bough'],
    functionalSlotType: 'workbench_anvil',
    footprintW: 2,
    footprintD: 2,
    heightM: 1.792,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 132,
    voxelPalette: { primaryHex: 0x7d4c33, secondaryHex: 0xebe3ce, accentHex: 0x2c4a78, emissiveHex: 0xa32e38 },
    boundsMin: { x: -0.704, z: -0.64 },
    boundsMax: { x: 0.704, z: 0.704 },
    declaredPrimitives: 30,
    declaredVertices: 4024,
    contributionSpec: { comfortScoreDelta: 5, displaySlotCapacity: 2, storageSlotCapacity: 4, customerSeatCapacity: 1, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'sit_weaver_bench',
        actionId: 'weave_linen_at_treadle_loom',
        actorAnchor: 'pelvis',
        approachPos: { x: 0, y: 0, z: 1.04 },
        contactPos: { x: 0, y: 0.6, z: 0.54 },
        exitPos: { x: 0, y: 0, z: 1.18 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_carpenter_planing_bench',
    voxelSizeMeters: 0.017,
    name: '木工刨料台',
    nameEn: 'Beechwood Joiner Vise and Planing Workbench',
    lore: '厚重山毛榉木台装有木螺杆前夹钳，夹紧的松木板上停着红木平刨与卷曲金黄刨花，后槽插满钢凿与木槌。',
    category: 'furnishing',
    homesteadGroup: 'brewing_artisan_workshop',
    tags: ['homestead', 'workshop', 'carpentry', 'planing_bench', 'kingdom_morningstar'],
    functionalSlotType: 'workbench_anvil',
    footprintW: 3,
    footprintD: 1,
    heightM: 0.544,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 114,
    voxelPalette: { primaryHex: 0x996d43, secondaryHex: 0x5c3d24, accentHex: 0x6e2b24, emissiveHex: 0xebd196 },
    boundsMin: { x: -0.374, z: -0.136 },
    boundsMax: { x: 0.408, z: 0.187 },
    declaredPrimitives: 22,
    declaredVertices: 2816,
    contributionSpec: { comfortScoreDelta: 3, displaySlotCapacity: 2, storageSlotCapacity: 8, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'plane_timber_front',
        actionId: 'plane_lumber_at_bench',
        actorAnchor: 'feet',
        approachPos: { x: -0.06, y: 0, z: 0.92 },
        contactPos: { x: -0.06, y: 0, z: 0.64 },
        exitPos: { x: -0.06, y: 0, z: 1.06 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_brick_wood_pottery_kiln',
    voxelSizeMeters: 0.034,
    name: '砖砌柴陶窑',
    nameEn: 'Vaulted Red-Firebrick Wood-Fired Pottery Kiln',
    lore: '耐火红砖砌成拱顶柴窑，膛口跃动橙金柴火，侧边木架晾着灰白素坯碗与刚出窑温润泛光的青瓷花瓶。',
    category: 'furnishing',
    homesteadGroup: 'brewing_artisan_workshop',
    tags: ['homestead', 'workshop', 'pottery_kiln', 'ceramics', 'commonwealth_copperanvil'],
    functionalSlotType: 'cooking_hearth',
    footprintW: 2,
    footprintD: 2,
    heightM: 2.312,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 146,
    voxelPalette: { primaryHex: 0x944332, secondaryHex: 0x555d66, accentHex: 0x82b39e, emissiveHex: 0xffcf54 },
    boundsMin: { x: -0.748, z: -0.748 },
    boundsMax: { x: 0.748, z: 0.748 },
    declaredPrimitives: 17,
    declaredVertices: 2916,
    contributionSpec: { comfortScoreDelta: 4, displaySlotCapacity: 4, storageSlotCapacity: 4, customerSeatCapacity: 0, lightRadiusM: 5.6 },
    socketsSpec: [
      {
        socketSuffix: 'stoke_pottery_kiln',
        actionId: 'fire_ceramics_in_kiln',
        actorAnchor: 'feet',
        approachPos: { x: -0.12, y: 0, z: 1.06 },
        contactPos: { x: -0.12, y: 0, z: 0.78 },
        exitPos: { x: -0.12, y: 0, z: 1.2 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_herb_drying_rack',
    voxelSizeMeters: 0.032,
    name: '药草晾晒架',
    nameEn: 'Bamboo-Tray Cedar Botanical Herb Drying Rack',
    lore: '香杉木斜架分设两层透气竹筛，摊晒着黄姜片与山林香菇，顶梁麻绳倒挂红辣椒串、薄荷与紫花干草束。',
    category: 'furnishing',
    homesteadGroup: 'brewing_artisan_workshop',
    tags: ['homestead', 'workshop', 'herb_drying', 'botanicals', 'neutral_mistfen_apothecary_coven'],
    functionalSlotType: 'display_shelf',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.92,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 76,
    voxelPalette: { primaryHex: 0xb58e54, secondaryHex: 0x543823, accentHex: 0xc92c2c, emissiveHex: 0xe3b146 },
    boundsMin: { x: -0.768, z: -0.256 },
    boundsMax: { x: 0.768, z: 0.256 },
    declaredPrimitives: 24,
    declaredVertices: 3380,
    contributionSpec: { comfortScoreDelta: 4, displaySlotCapacity: 10, storageSlotCapacity: 6, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'turn_drying_trays',
        actionId: 'cure_herbs_on_bamboo_trays',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.84 },
        contactPos: { x: 0, y: 0, z: 0.54 },
        exitPos: { x: 0, y: 0, z: 0.98 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_stone_flour_quern',
    voxelSizeMeters: 0.032,
    name: '石磨面粉台',
    nameEn: 'Hand-Cranked Granite Millstone Flour Quern',
    lore: '厚木架托稳刻槽花岗岩上下磨盘，顶眼添入饱满金黄麦粒，摇动手柄便有细白面粉顺木嘴落入亚麻布袋。',
    category: 'furnishing',
    homesteadGroup: 'brewing_artisan_workshop',
    tags: ['homestead', 'workshop', 'flour_quern', 'millstone', 'kingdom_morningstar'],
    functionalSlotType: 'workbench_anvil',
    footprintW: 2,
    footprintD: 2,
    heightM: 1.408,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 104,
    voxelPalette: { primaryHex: 0x7a828c, secondaryHex: 0x523621, accentHex: 0xe3b43e, emissiveHex: 0xf5f2e9 },
    boundsMin: { x: -0.64, z: -0.64 },
    boundsMax: { x: 0.64, z: 0.704 },
    declaredPrimitives: 22,
    declaredVertices: 2844,
    contributionSpec: { comfortScoreDelta: 3, displaySlotCapacity: 1, storageSlotCapacity: 8, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'grind_wheat_front',
        actionId: 'grind_wheat_at_stone_quern',
        actorAnchor: 'feet',
        approachPos: { x: 0.18, y: 0, z: 1.04 },
        contactPos: { x: 0.18, y: 0, z: 0.76 },
        exitPos: { x: 0.18, y: 0, z: 1.18 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_sugar_iron_cauldron_stove',
    voxelSizeMeters: 0.034,
    name: '熬糖铁锅灶',
    nameEn: 'Country Brick Cast-Iron Cane Sugar Boiling Stove',
    lore: '白灰抹面的红砖农家灶燃着甘蔗柴火，宽口黑铸铁大锅翻滚琥珀色浓稠糖浆，侧台整齐码放刚脱模的红糖块。',
    category: 'furnishing',
    homesteadGroup: 'brewing_artisan_workshop',
    tags: ['homestead', 'workshop', 'sugar_cauldron', 'country_stove', 'kingdom_greyharbor_south'],
    functionalSlotType: 'cooking_hearth',
    footprintW: 2,
    footprintD: 2,
    heightM: 1.632,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 116,
    voxelPalette: { primaryHex: 0xdcd3be, secondaryHex: 0x2c3038, accentHex: 0xd97f24, emissiveHex: 0xf5be49 },
    boundsMin: { x: -0.748, z: -0.748 },
    boundsMax: { x: 0.748, z: 0.748 },
    declaredPrimitives: 15,
    declaredVertices: 2132,
    contributionSpec: { comfortScoreDelta: 4, displaySlotCapacity: 2, storageSlotCapacity: 6, customerSeatCapacity: 0, lightRadiusM: 4.8 },
    socketsSpec: [
      {
        socketSuffix: 'skim_cane_syrup',
        actionId: 'boil_brown_sugar_cauldron',
        actorAnchor: 'feet',
        approachPos: { x: -0.12, y: 0, z: 1.06 },
        contactPos: { x: -0.12, y: 0, z: 0.78 },
        exitPos: { x: -0.12, y: 0, z: 1.2 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_indigo_dye_stone_vat',
    voxelSizeMeters: 0.032,
    name: '染布青石缸',
    nameEn: 'Bluestone Indigo Ferment Vat and Cloth Drip Frame',
    lore: '深凿八角青石大缸盛满发酵起花的靛蓝染液，上方木架垂挂刚提染出的渐变蓝白棉布，缸边斜靠竹搅棍。',
    category: 'furnishing',
    homesteadGroup: 'brewing_artisan_workshop',
    tags: ['homestead', 'workshop', 'indigo_dye', 'stone_vat', 'concord_emerald_bough'],
    functionalSlotType: 'workbench_anvil',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.792,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 98,
    voxelPalette: { primaryHex: 0x355e9e, secondaryHex: 0x4b5661, accentHex: 0x7aaed4, emissiveHex: 0xeee7d5 },
    boundsMin: { x: -0.704, z: -0.384 },
    boundsMax: { x: 0.704, z: 0.384 },
    declaredPrimitives: 16,
    declaredVertices: 1628,
    contributionSpec: { comfortScoreDelta: 4, displaySlotCapacity: 2, storageSlotCapacity: 4, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'dip_indigo_cloth',
        actionId: 'dye_linen_in_indigo_vat',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.88 },
        contactPos: { x: 0, y: 0, z: 0.6 },
        exitPos: { x: 0, y: 0, z: 1.02 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_beeswax_candle_bench',
    voxelSizeMeters: 0.03,
    name: '蜂蜡浇烛台',
    nameEn: 'Copper Kettle Beeswax Dipping Candlemaker Bench',
    lore: '小炭盆温热红铜双层熔蜡锅，金黄蜂蜡清香扑鼻，木挂架悬垂一排反复浇挂成型的蜜黄与象牙白细长蜡烛。',
    category: 'furnishing',
    homesteadGroup: 'brewing_artisan_workshop',
    tags: ['homestead', 'workshop', 'beeswax_candles', 'candlemaking', 'neutral_astral_monastic_order'],
    functionalSlotType: 'workbench_anvil',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.56,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 92,
    voxelPalette: { primaryHex: 0xf5bd33, secondaryHex: 0x8a603c, accentHex: 0xc46b3b, emissiveHex: 0xf2ead3 },
    boundsMin: { x: -0.72, z: -0.3 },
    boundsMax: { x: 0.72, z: 0.36 },
    declaredPrimitives: 25,
    declaredVertices: 2916,
    contributionSpec: { comfortScoreDelta: 4, displaySlotCapacity: 3, storageSlotCapacity: 6, customerSeatCapacity: 0, lightRadiusM: 1.8 },
    socketsSpec: [
      {
        socketSuffix: 'dip_taper_candles',
        actionId: 'dip_beeswax_candles',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.88 },
        contactPos: { x: 0, y: 0, z: 0.6 },
        exitPos: { x: 0, y: 0, z: 1.02 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_hide_stretching_frame',
    voxelSizeMeters: 0.03,
    name: '绷皮木框架',
    nameEn: 'Hemp-Laced Birch Leather Hide Stretching Frame',
    lore: '桦木人字底座立起结实方框，麻绳沿四边将鞣制好的暖棕鹿皮绷得平直紧致，底托搁着骨刮刀、铜锥与树皮罐。',
    category: 'furnishing',
    homesteadGroup: 'brewing_artisan_workshop',
    tags: ['homestead', 'workshop', 'leatherworking', 'hide_frame', 'marches_ironthorn'],
    functionalSlotType: 'workbench_anvil',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.62,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 84,
    voxelPalette: { primaryHex: 0xc99659, secondaryHex: 0x543923, accentHex: 0xd6c7a5, emissiveHex: 0xf0ead8 },
    boundsMin: { x: -0.66, z: -0.24 },
    boundsMax: { x: 0.66, z: 0.3 },
    declaredPrimitives: 15,
    declaredVertices: 3692,
    contributionSpec: { comfortScoreDelta: 2, displaySlotCapacity: 1, storageSlotCapacity: 4, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'scrape_tanned_hide',
        actionId: 'work_leather_stretching_frame',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.84 },
        contactPos: { x: 0, y: 0, z: 0.56 },
        exitPos: { x: 0, y: 0, z: 0.98 },
        yawRad: Math.PI,
      },
    ],
  },

  // =========================================================================
  // 5. 庄园休憩起居 (6 件)
  // =========================================================================
  {
    id: 'c6_home_hearthside_bookcase',
    voxelSizeMeters: 0.034,
    name: '壁炉书架',
    nameEn: 'Cozy Brick Fireplace and Flanking Oak Bookcase Wall',
    lore: '红砖小壁炉嵌在整面暖色橡木书架中央，铜围栏后柴火噼啪作响，两侧书格塞满游记与农书，炉台摆着油灯座钟。',
    category: 'furnishing',
    homesteadGroup: 'homestead_relaxation_living',
    tags: ['homestead', 'living', 'fireplace_bookcase', 'cozy_study', 'kingdom_morningstar'],
    functionalSlotType: 'cooking_hearth',
    footprintW: 3,
    footprintD: 1,
    heightM: 2.312,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 164,
    voxelPalette: { primaryHex: 0x785032, secondaryHex: 0x8f3f32, accentHex: 0xd6a648, emissiveHex: 0xffcf52 },
    boundsMin: { x: -1.224, z: -0.476 },
    boundsMax: { x: 1.224, z: 0.476 },
    declaredPrimitives: 37,
    declaredVertices: 3880,
    contributionSpec: { comfortScoreDelta: 10, displaySlotCapacity: 12, storageSlotCapacity: 6, customerSeatCapacity: 0, lightRadiusM: 6.8 },
    socketsSpec: [
      {
        socketSuffix: 'read_by_hearth',
        actionId: 'warm_and_read_by_hearth_bookcase',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.94 },
        contactPos: { x: 0, y: 0, z: 0.66 },
        exitPos: { x: 0, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_courtyard_wood_swing',
    voxelSizeMeters: 0.036,
    name: '庭院木秋千',
    nameEn: 'Ivy-Twined Cedar A-Frame Courtyard Porch Swing',
    lore: '青石压脚的杉木人字架缠着绿藤与小黄花，两股粗麻绳稳吊双人条木坐椅，铺上亚麻软垫与靠枕最宜午后小憩。',
    category: 'furnishing',
    homesteadGroup: 'homestead_relaxation_living',
    tags: ['homestead', 'living', 'courtyard_swing', 'garden_seat', 'concord_emerald_bough'],
    functionalSlotType: 'dining_table',
    footprintW: 3,
    footprintD: 2,
    heightM: 2.304,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 122,
    voxelPalette: { primaryHex: 0x855a38, secondaryHex: 0x523622, accentHex: 0xc95b6b, emissiveHex: 0xf0e7d2 },
    boundsMin: { x: -1.296, z: -0.648 },
    boundsMax: { x: 1.296, z: 0.648 },
    declaredPrimitives: 32,
    declaredVertices: 2776,
    contributionSpec: { comfortScoreDelta: 9, displaySlotCapacity: 0, storageSlotCapacity: 0, customerSeatCapacity: 2, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'swing_seat_west',
        actionId: 'sway_on_courtyard_swing',
        actorAnchor: 'pelvis',
        approachPos: { x: -0.24, y: 0, z: 0.92 },
        contactPos: { x: -0.24, y: 0.6, z: 0.06 },
        exitPos: { x: -0.24, y: 0, z: 1.06 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'swing_seat_east',
        actionId: 'sway_on_courtyard_swing',
        actorAnchor: 'pelvis',
        approachPos: { x: 0.24, y: 0, z: 0.92 },
        contactPos: { x: 0.24, y: 0.6, z: 0.06 },
        exitPos: { x: 0.24, y: 0, z: 1.06 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_rattan_rocking_chair',
    voxelSizeMeters: 0.028,
    name: '藤编摇椅',
    nameEn: 'Woven Honey-Rattan Cushioned Rocking Chair',
    lore: '胡桃木弯弧摇脚踩感平顺，蜜色细藤编出透气靠背与卷曲扶手，椅面铺青绿软垫并搭着针织毛毯，旁设小茶墩。',
    category: 'furnishing',
    homesteadGroup: 'homestead_relaxation_living',
    tags: ['homestead', 'living', 'rocking_chair', 'rattan', 'concord_emerald_bough'],
    functionalSlotType: 'dining_table',
    footprintW: 1,
    footprintD: 2,
    heightM: 1.232,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 72,
    voxelPalette: { primaryHex: 0xc99f62, secondaryHex: 0x4d321f, accentHex: 0x628c6a, emissiveHex: 0xebddc4 },
    boundsMin: { x: -0.392, z: -0.448 },
    boundsMax: { x: 0.448, z: 0.448 },
    declaredPrimitives: 23,
    declaredVertices: 2108,
    contributionSpec: { comfortScoreDelta: 7, displaySlotCapacity: 1, storageSlotCapacity: 0, customerSeatCapacity: 1, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'rock_in_chair',
        actionId: 'relax_in_rattan_rocking_chair',
        actorAnchor: 'pelvis',
        approachPos: { x: -0.06, y: 0, z: 0.86 },
        contactPos: { x: -0.06, y: 0.54, z: 0.0 },
        exitPos: { x: -0.06, y: 0, z: 1.0 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_wood_chopping_block',
    voxelSizeMeters: 0.024,
    name: '劈柴木墩',
    nameEn: 'Iron-Hoop Oak Splitting Stump and Firewood Crib',
    lore: '铁箍加固的老橡树墩露出浅黄年轮，钢刃劈柴斧斜嵌木心，右侧木格整整齐齐码满白桦与橡木柴块，上搁皮手套。',
    category: 'furnishing',
    homesteadGroup: 'homestead_relaxation_living',
    tags: ['homestead', 'living', 'chopping_block', 'firewood', 'marches_ironthorn'],
    functionalSlotType: 'workbench_anvil',
    footprintW: 2,
    footprintD: 1,
    heightM: 0.864,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 52,
    voxelPalette: { primaryHex: 0x452d1c, secondaryHex: 0xd6b27c, accentHex: 0xb8c4cf, emissiveHex: 0xe8e1d3 },
    boundsMin: { x: -0.528, z: -0.24 },
    boundsMax: { x: 0.528, z: 0.24 },
    declaredPrimitives: 16,
    declaredVertices: 1828,
    contributionSpec: { comfortScoreDelta: 2, displaySlotCapacity: 0, storageSlotCapacity: 10, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'split_firewood',
        actionId: 'chop_firewood_at_stump',
        actorAnchor: 'feet',
        approachPos: { x: -0.24, y: 0, z: 0.84 },
        contactPos: { x: -0.24, y: 0, z: 0.56 },
        exitPos: { x: -0.24, y: 0, z: 0.98 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_hemp_clothesline_rack',
    voxelSizeMeters: 0.038,
    name: '麻绳晾衣架',
    nameEn: 'Sunlit Hemp Clothesline Posts and Laundry Basket',
    lore: '两根青石配重松木柱拉紧粗麻绳，木夹晾着洁白亚麻衬衫、蓝围裙与暖橙条纹浴巾，微风拂过满是阳光皂角香。',
    category: 'furnishing',
    homesteadGroup: 'homestead_relaxation_living',
    tags: ['homestead', 'living', 'clothesline', 'laundry', 'kingdom_morningstar'],
    functionalSlotType: 'decor',
    footprintW: 3,
    footprintD: 1,
    heightM: 2.052,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 48,
    voxelPalette: { primaryHex: 0xf5f2e9, secondaryHex: 0x5e4028, accentHex: 0x467eb3, emissiveHex: 0xc95f42 },
    boundsMin: { x: -1.216, z: -0.304 },
    boundsMax: { x: 1.216, z: 0.304 },
    declaredPrimitives: 21,
    declaredVertices: 1892,
    contributionSpec: { comfortScoreDelta: 4, displaySlotCapacity: 3, storageSlotCapacity: 4, customerSeatCapacity: 0, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'hang_fresh_laundry',
        actionId: 'pin_linens_on_clothesline',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.82 },
        contactPos: { x: 0, y: 0, z: 0.52 },
        exitPos: { x: 0, y: 0, z: 0.96 },
        yawRad: Math.PI,
      },
    ],
  },
  {
    id: 'c6_home_patio_tea_table',
    voxelSizeMeters: 0.028,
    name: '露台圆茶桌',
    nameEn: 'Patio Stepped Octagonal Teak Afternoon-Tea Table',
    lore: '阶梯八角柚木茶桌铺着蕾丝桌旗，摆好青瓷茶壶、双杯与草莓蜂蜜蛋糕架，配两只软垫藤墩便是惬意下午茶。',
    category: 'furnishing',
    homesteadGroup: 'homestead_relaxation_living',
    tags: ['homestead', 'living', 'patio_tea_table', 'stepped_octagonal_table', 'kingdom_morningstar'],
    functionalSlotType: 'dining_table',
    footprintW: 2,
    footprintD: 2,
    heightM: 1.008,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 96,
    voxelPalette: { primaryHex: 0x855836, secondaryHex: 0x7cb39d, accentHex: 0xd6a648, emissiveHex: 0xc93445 },
    boundsMin: { x: -0.616, z: -0.336 },
    boundsMax: { x: 0.616, z: 0.336 },
    declaredPrimitives: 18,
    declaredVertices: 1844,
    contributionSpec: { comfortScoreDelta: 8, displaySlotCapacity: 3, storageSlotCapacity: 0, customerSeatCapacity: 2, lightRadiusM: 0 },
    socketsSpec: [
      {
        socketSuffix: 'tea_stool_west',
        actionId: 'sip_tea_at_patio_table',
        actorAnchor: 'pelvis',
        approachPos: { x: -0.92, y: 0, z: 0 },
        contactPos: { x: -0.54, y: 0.48, z: 0 },
        exitPos: { x: -1.06, y: 0, z: 0 },
        yawRad: Math.PI * 0.5,
      },
      {
        socketSuffix: 'tea_stool_east',
        actionId: 'sip_tea_at_patio_table',
        actorAnchor: 'pelvis',
        approachPos: { x: 0.92, y: 0, z: 0 },
        contactPos: { x: 0.54, y: 0.48, z: 0 },
        exitPos: { x: 1.06, y: 0, z: 0 },
        yawRad: -Math.PI * 0.5,
      },
    ],
  },
];

export const HOMESTEAD_ENTRIES = Object.freeze(
  HOMESTEAD_SPECS.map((spec) => upgradeHomesteadPart2Entry(upgradeHomesteadPart1Entry(createHomesteadEntry(spec))))
);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c6_isekai_slow_life_homestead',
  packVersion: '1.0.0',
  domain: 'furnishings',
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'BiomeAndLandformBase',
    'PlaceableInteriorFurnishingBase',
  ]),
  lazyLoadable: true,
  entries: HOMESTEAD_ENTRIES,
  async load(scope = null) {
    const instances = Object.freeze(
      HOMESTEAD_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;
    const loadedHandle = Object.freeze({
      packId: 'pack_c6_isekai_slow_life_homestead',
      entries: HOMESTEAD_ENTRIES,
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
  c6_home_brick_wood_pottery_kiln: Object.freeze({ mod: _p3Mod0, vs: 0.02, span: Object.freeze([126, 136, 100]), bounds: Object.freeze({ min: Object.freeze({ x: -1.22, y: 0.0, z: -0.96 }), max: Object.freeze({ x: 1.22, y: 2.64, z: 0.96 }) }), kineticParts: [] }),
  c6_home_hearthside_bookcase: Object.freeze({ mod: _p3Mod1, vs: 0.02, span: Object.freeze([160, 128, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -1.53, y: 0.0, z: -0.48 }), max: Object.freeze({ x: 1.53, y: 2.48, z: 0.48 }) }), furnishingMeta: {"id": "c6_home_hearthside_bookcase", "itemId": "c6_home_hearthside_bookcase", "kind": "fireplace_bookcase_wall", "nameZh": "壁炉书架", "nameEn": "Cozy Brick Fireplace and Flanking Oak Bookcase Wall", "category": "furnishing", "archetype": "PlaceableInteriorFurnishingBase", "baseClass": "PlaceableInteriorFurnishingBase", "voxelSizeMeters": 0.02, "grade": 0, "gridDims": [160, 128, 56], "flueCount": 1, "hearthCount": 1, "emissiveHearthGlow": true, "materials": ["warm_hearth_brick", "honey_oak_cabinetry", "slate_hearth_apron", "wrought_iron_and_brass", "emissive_hearth_embers_and_candles"]} }),
  c6_home_net_drying_rack: Object.freeze({ mod: _p3Mod2, vs: 0.017, span: Object.freeze([136, 122, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -1.0965, y: 0.0, z: -0.3995 }), max: Object.freeze({ x: 1.0965, y: 1.938, z: 0.3995 }) }), kineticParts: [], furnishingMeta: {"entryId": "c6_home_net_drying_rack", "surfaceTopY": 0.459, "storageProfile": {"slots": 6, "capacityKg": 30}, "interactionSockets": [{"id": "sock_net_rack_front", "actionId": "mend_fishing_net", "actorAnchor": "feet", "approachLocal": {"position": {"x": 0, "y": 0, "z": 0.88}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 0.58}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 1.02}}, "yawRad": 3.141592653589793}, {"id": "sock_mending_bench_seat", "actionId": "sit_mending_bench", "actorAnchor": "feet", "approachLocal": {"position": {"x": 0, "y": 0, "z": 0.78}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 0.44}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 0.92}}, "yawRad": 0}, {"id": "sock_lower_slat_rack", "actionId": "access_lower_net_rack", "actorAnchor": "feet", "approachLocal": {"position": {"x": -0.52, "y": 0, "z": 0.86}}, "contactLocal": {"position": {"x": -0.52, "y": 0, "z": 0.56}}, "exitLocal": {"position": {"x": -0.52, "y": 0, "z": 1}}, "yawRad": 3.141592653589793}]} }),
  c6_home_sugar_iron_cauldron_stove: Object.freeze({ mod: _p3Mod3, vs: 0.02, span: Object.freeze([116, 132, 92]), bounds: Object.freeze({ min: Object.freeze({ x: -1.08, y: 0.0, z: -0.84 }), max: Object.freeze({ x: 1.08, y: 2.56, z: 0.84 }) }), kineticParts: [] }),
  c6_home_beeswax_candle_bench: Object.freeze({ mod: _p45Mod0, vs: 0.018, span: Object.freeze([109, 96, 61]), bounds: Object.freeze({ min: Object.freeze({ x: -0.909, y: 0.0, z: -0.477 }), max: Object.freeze({ x: 0.909, y: 1.656, z: 0.477 }) }) }),
  c6_home_brewing_oak_cask: Object.freeze({ mod: _p45Mod1, vs: 0.016, span: Object.freeze([104, 104, 78]), bounds: Object.freeze({ min: Object.freeze({ x: -0.704, y: 0.0, z: -0.528 }), max: Object.freeze({ x: 0.704, y: 1.536, z: 0.528 }) }) }),
  c6_home_carpenter_planing_bench: Object.freeze({ mod: _p45Mod2, vs: 0.02, span: Object.freeze([108, 88, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -1.0, y: 0.0, z: -0.44 }), max: Object.freeze({ x: 1.0, y: 1.72, z: 0.44 }) }) }),
  c6_home_compost_ferment_bin: Object.freeze({ mod: _p45Mod3, vs: 0.02, span: Object.freeze([92, 72, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.87, y: 0.0, z: -0.4 }), max: Object.freeze({ x: 0.87, y: 1.38, z: 0.4 }) }) }),
  c6_home_copper_alembic_still: Object.freeze({ mod: _p45Mod4, vs: 0.018, span: Object.freeze([106, 96, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.864, y: 0.0, z: -0.36 }), max: Object.freeze({ x: 0.864, y: 1.674, z: 0.36 }) }) }),
  c6_home_courtyard_wood_swing: Object.freeze({ mod: _p45Mod5, vs: 0.018, span: Object.freeze([136, 130, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -1.116, y: 0.0, z: -0.648 }), max: Object.freeze({ x: 1.116, y: 2.34, z: 0.648 }) }) }),
  c6_home_gabled_wood_beehive: Object.freeze({ mod: _p45Mod6, vs: 0.016, span: Object.freeze([87, 96, 69]), bounds: Object.freeze({ min: Object.freeze({ x: -0.632, y: 0.0, z: -0.488 }), max: Object.freeze({ x: 0.632, y: 1.152, z: 0.488 }) }) }),
  c6_home_hide_stretching_frame: Object.freeze({ mod: _p45Mod7, vs: 0.02, span: Object.freeze([92, 96, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8, y: 0.0, z: -0.4 }), max: Object.freeze({ x: 0.8, y: 1.82, z: 0.4 }) }) }),
  c6_home_patio_tea_table: Object.freeze({ mod: _p45Mod8, vs: 0.02, span: Object.freeze([100, 72, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -0.92, y: 0.0, z: -0.64 }), max: Object.freeze({ x: 0.92, y: 1.1, z: 0.64 }) }) }),
  c6_home_sloped_wood_henhouse: Object.freeze({ mod: _p45Mod9, vs: 0.018, span: Object.freeze([112, 104, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -0.801, y: 0.0, z: -0.666 }), max: Object.freeze({ x: 0.801, y: 1.638, z: 0.666 }) }) }),
  c6_home_stone_flour_quern: Object.freeze({ mod: _p45Mod10, vs: 0.018, span: Object.freeze([92, 94, 74]), bounds: Object.freeze({ min: Object.freeze({ x: -0.72, y: 0.0, z: -0.558 }), max: Object.freeze({ x: 0.72, y: 1.494, z: 0.558 }) }) }),
  c6_home_timber_livestock_pen: Object.freeze({ mod: _p45Mod11, vs: 0.018, span: Object.freeze([136, 88, 94]), bounds: Object.freeze({ min: Object.freeze({ x: -1.116, y: 0.0, z: -0.738 }), max: Object.freeze({ x: 1.116, y: 1.494, z: 0.738 }) }) }),
  c6_home_willow_fish_creel: Object.freeze({ mod: _p45Mod12, vs: 0.014, span: Object.freeze([81, 88, 65]), bounds: Object.freeze({ min: Object.freeze({ x: -0.511, y: 0.0, z: -0.399 }), max: Object.freeze({ x: 0.511, y: 1.204, z: 0.399 }) }) }),
  c6_home_wood_chopping_block: Object.freeze({ mod: _p45Mod13, vs: 0.02, span: Object.freeze([90, 72, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.83, y: 0.0, z: -0.45 }), max: Object.freeze({ x: 0.83, y: 1.36, z: 0.45 }) }) }),
  c6_home_wood_milking_stand: Object.freeze({ mod: _p45Mod14, vs: 0.02, span: Object.freeze([112, 88, 68]), bounds: Object.freeze({ min: Object.freeze({ x: -1.04, y: 0.0, z: -0.56 }), max: Object.freeze({ x: 1.04, y: 1.68, z: 0.56 }) }) }),
  c6_home_wool_shearing_table: Object.freeze({ mod: _p45Mod15, vs: 0.018, span: Object.freeze([104, 80, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.837, y: 0.0, z: -0.432 }), max: Object.freeze({ x: 0.837, y: 1.368, z: 0.432 }) }) }),
  c6_home_mooring_wood_post: Object.freeze({ mod: _p6aMod0, vs: 0.02, span: Object.freeze([54, 66, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.45, y: 0, z: -0.45 }), max: Object.freeze({ x: 0.45, y: 1.3, z: 0.45 }) }) }),
  c6_home_red_apple_tree: Object.freeze({ mod: _w7Flr0, vs: 0.05, span: Object.freeze([79, 82, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -1.975, y: 0, z: -1.8 }), max: Object.freeze({ x: 1.975, y: 4.1, z: 1.8 }) }) }),
  c6_home_wisteria_grape_trellis: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([108, 116, 69]), bounds: Object.freeze({ min: Object.freeze({ x: -1.08, y: 0, z: -0.69 }), max: Object.freeze({ x: 1.08, y: 2.32, z: 0.69 }) }), interactionSockets: _w8aMod0.interactionSockets }),
});

function _w26dClassifyRgb(r, g, b) {
  if (r > 215 && g > 170 && b < 130) return 'emissive_rune';
  if (g > r + 14 && g > b + 10) return 'foliage';
  if (r > 180 && g > 165 && b > 140 && Math.abs(r - g) < 28) return 'plaster';
  if (r > g + 22 && g > b + 10) return 'timber';
  if (r > g + 25 && r > b + 25) return 'tile';
  if (r > 155 && g > 115 && b < 95) return 'brass';
  if (r < 85 && g < 88 && b < 96) return 'iron';
  if (Math.abs(r - g) < 16 && Math.abs(g - b) < 16 && r >= 85 && r <= 185) return 'ashlar';
  if (b > r + 18 && b > g + 10) return 'fabric';
  return 'stone';
}

function _w26dRemapMatteOnObject(obj) {
  if (!obj) return;
  const walk = (node) => {
    if (!node) return;
    if (typeof node.name === 'string' && node.name === 'voxel_craft_matte_voxel') {
      const colAttr = node.geometry?.attributes?.color;
      let r = 135, g = 128, b = 120;
      if (colAttr?.array?.length >= 3) {
        const arr = colAttr.array;
        let sr = 0, sg = 0, sb = 0, n = 0;
        const step = Math.max(3, Math.floor(arr.length / 90) * 3);
        for (let i = 0; i + 2 < arr.length; i += step) {
          sr += arr[i]; sg += arr[i + 1]; sb += arr[i + 2]; n += 1;
        }
        if (n > 0) {
          const scale = sr / n <= 1.01 && sg / n <= 1.01 && sb / n <= 1.01 ? 255 : 1;
          r = Math.round((sr / n) * scale);
          g = Math.round((sg / n) * scale);
          b = Math.round((sb / n) * scale);
        }
      }
      const nextKey = _w26dClassifyRgb(r, g, b);
      node.name = 'voxel_craft_' + nextKey;
      if (!node.userData) node.userData = {};
      node.userData.materialKey = nextKey;
      if (node.material) {
        node.material.name = nextKey;
        if (!node.material.userData) node.material.userData = {};
        node.material.userData.materialKey = nextKey;
      }
    }
    if (Array.isArray(node.children)) {
      for (const c of node.children) walk(c);
    }
  };
  walk(obj);
}

function _w26dUpgradeEntry(entry, opts = {}) {
  if (!entry || typeof entry !== 'object') return entry;
  const origBuild = entry.buildVisual || entry.build;
  if (typeof origBuild !== 'function') return entry;
  const vs = opts.voxelSizeMeters ?? entry.voxelSizeMeters ?? entry.voxelSize ?? 0.02;
  const dryFluids = opts.dryFluidContainers
    ? Object.freeze(opts.dryFluidContainers.map((fc) => Object.freeze({
        closedShell: true,
        initialVolumeLiters: 0,
        initialMass: 0,
        ...fc,
      })))
    : null;
  const buildAtomic = (bounds) => {
    const bMin = bounds?.min || { x: -0.4, y: 0, z: -0.4 };
    const bMax = bounds?.max || { x: 0.4, y: 1.0, z: 0.4 };
    return Object.freeze({
      schemaVersion: 1,
      entryId: entry.id,
      slotType: entry.functionalSlotType || 'decor',
      supportPlaneY: 0,
      boundsMin: Object.freeze([+(bMin.x ?? bMin[0] ?? 0).toFixed(4), +(bMin.y ?? bMin[1] ?? 0).toFixed(4), +(bMin.z ?? bMin[2] ?? 0).toFixed(4)]),
      boundsMax: Object.freeze([+(bMax.x ?? bMax[0] ?? 0).toFixed(4), +(bMax.y ?? bMax[1] ?? 0).toFixed(4), +(bMax.z ?? bMax[2] ?? 0).toFixed(4)]),
      ports: Object.freeze([
        Object.freeze({ id: 'front_interact', role: entry.functionalSlotType || 'interact', position: Object.freeze([0, 0, +((bMax.z ?? bMax[2] ?? 0.4) + 0.35).toFixed(3)]) }),
      ]),
    });
  };
  const wrappedBuild = (ctx = {}) => {
    const h = origBuild(ctx);
    if (!h || typeof h !== 'object') return h;
    _w26dRemapMatteOnObject(h.object3D || h.group || h);
    const b = h.bounds || entry.bounds;
    const verts = (h.object3D?.children || []).reduce((acc, c) => acc + (c?.geometry?.attributes?.position?.count || 0), 0);
    h.voxelSizeM = vs;
    h.voxelSizeMeters = vs;
    if (verts > 0) {
      h.vertexCount = verts;
      h.lod0Verts = verts;
    }
    if (!h.atomicSpec) h.atomicSpec = buildAtomic(b);
    if (dryFluids) h.fluidContainers = dryFluids;
    return h;
  };
  const out = {
    ...entry,
    voxelSizeMeters: vs,
    atomicSpec: entry.atomicSpec || buildAtomic(entry.bounds),
    buildVisual: wrappedBuild,
    build: wrappedBuild,
  };
  if (dryFluids) out.fluidContainers = dryFluids;
  return Object.freeze(out);
}

const _W26D_HOME_IDS = new Map([
  ['c6_home_copper_alembic_still', { voxelSizeMeters: 0.018, dryFluidContainers: [{ id: 'copper_alembic_boiler', capacityLiters: 45 }] }],
  ['c6_home_net_drying_rack', { voxelSizeMeters: 0.017 }],
  ['c6_home_glass_greenhouse', { voxelSizeMeters: 0.02 }],
  ['c6_home_hemp_clothesline_rack', { voxelSizeMeters: 0.016 }],
]);
const _w26d_base_home_pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);
export const pack = Object.freeze({
  ..._w26d_base_home_pack,
  entries: Object.freeze((_w26d_base_home_pack.entries || []).map((e) => _W26D_HOME_IDS.has(e?.id) ? _w26dUpgradeEntry(e, _W26D_HOME_IDS.get(e.id)) : e)),
});


export default pack;
