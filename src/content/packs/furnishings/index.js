/**
 * @file src/content/packs/furnishings/index.js
 * Track C Carbon Subagent C1-07 Asset Pack: pack_c1_furnishings_interior_fixtures
 *
 * Exports 16 high-detail placeable interior micro-voxel furnishings covering all 10
 * canonical FURNISHING_SLOT_TYPES on PlaceableInteriorFurnishingBase, with 100%
 * FurnishingAssetMeta, grounded feet_bottom_center pivots, non-empty InteractionSockets,
 * greedy-merged stepped micro-voxel geometry, and deterministic ResourceScope disposal.
 */

import { PlaceableInteriorFurnishingBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  CONTRACT_VERSION,
  FURNISHING_SLOT_TYPES,
} from '../../../contracts/validators.js';
import { FURNISHING_RECIPE_MAP } from './furnishingRecipes.js';
import {
  FURNISHING_SHARED_MATERIAL_KEYS,
  FURNISHING_VOXEL_SIZE_M,
  buildFurnishingVisualHandle,
  buildGreedyMicroVoxelGeometryData,
} from './voxelFurnishingMesher.js';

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
  socketSuffix,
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
    const collector = recipeFn({ sharedMaterials: materials, variantSeed });
    const meshData = buildGreedyMicroVoxelGeometryData(collector, {
      voxelSizeMeters: voxelSize,
      variantSeed,
      prosperityState: 'flourishing',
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
  // 1. counter (3x1)
  {
    id: 'c1_furn_oak_abacus_shop_counter',
    name: '橡木算盘账房掌柜台',
    nameEn: 'Oak Abacus Shopkeeper Ledger Counter',
    lore: '晨星商行制式三尺厚橡木掌柜台，正面镶三扇防潮护墙芯板，台面陈列黄铜梁杆算盘、天平砝码与牛皮流水总账，台后暗藏双屉带锁银钱匣。',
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
    declaredPrimitives: 34,
    declaredVertices: 788,
    contributionSpec: {
      comfortScoreDelta: 3,
      displaySlotCapacity: 4,
      storageSlotCapacity: 6,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    socketsSpec: [
      {
        socketSuffix: 'customer_front',
        actionId: 'trade_at_counter',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.92 },
        contactPos: { x: 0, y: 0, z: 0.62 },
        exitPos: { x: 0, y: 0, z: 1.05 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'clerk_rear',
        actionId: 'tend_shop_counter',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: -0.88 },
        contactPos: { x: 0, y: 0, z: -0.58 },
        exitPos: { x: 0, y: 0, z: -1.02 },
        yawRad: 0,
      },
    ],
  },

  // 2. counter (3x2)
  {
    id: 'c1_furn_ironwood_riveted_bar_counter',
    name: '铁木铆铜酒馆曲尺吧台',
    nameEn: 'Ironwood Copper-Riveted L-Shaped Tavern Bar',
    lore: '以南洋与铜砧交界铁木厚板榫接而成的曲尺形酒馆吧台，转角包覆红铜防撞铆带，外沿设黄铜歇脚踏杆，台面竖立双路生啤黄铜酒柱。',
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
    declaredPrimitives: 35,
    declaredVertices: 1076,
    contributionSpec: {
      comfortScoreDelta: 4,
      displaySlotCapacity: 5,
      storageSlotCapacity: 8,
      customerSeatCapacity: 2,
      lightRadiusM: 0,
    },
    socketsSpec: [
      {
        socketSuffix: 'patron_west',
        actionId: 'order_drink_at_bar',
        actorAnchor: 'feet',
        approachPos: { x: -0.36, y: 0, z: 1.08 },
        contactPos: { x: -0.36, y: 0, z: 0.82 },
        exitPos: { x: -0.36, y: 0, z: 1.2 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'patron_east',
        actionId: 'order_drink_at_bar',
        actorAnchor: 'feet',
        approachPos: { x: 0.48, y: 0, z: 1.08 },
        contactPos: { x: 0.48, y: 0, z: 0.82 },
        exitPos: { x: 0.48, y: 0, z: 1.2 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'barkeep_inner',
        actionId: 'tend_tavern_bar',
        actorAnchor: 'feet',
        approachPos: { x: 0.24, y: 0, z: -0.45 },
        contactPos: { x: 0.24, y: 0, z: -0.18 },
        exitPos: { x: 0.24, y: 0, z: -0.65 },
        yawRad: 0,
      },
    ],
  },

  // 3. display_shelf (2x1)
  {
    id: 'c1_furn_tiered_curio_display_shelf',
    name: '多格雕花百货陈列博古架',
    nameEn: 'Tiered Carved Curio Merchandise Display Shelf',
    lore: '错落有致的深色花梨木博古展示架，顶部饰以回纹透雕牙板，底层设双扇暗格地柜，错层展格内可稳妥陈列青瓷瓶、漆盒与星盘奇珍。',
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
    declaredVertices: 1084,
    contributionSpec: {
      comfortScoreDelta: 4,
      displaySlotCapacity: 10,
      storageSlotCapacity: 2,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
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

  // 4. display_shelf (2x1)
  {
    id: 'c1_furn_apothecary_herb_drawer_cabinet',
    name: '百草药斗琉璃展陈柜',
    nameEn: 'Hundred-Herb Drawer and Glazed Apothecary Cabinet',
    lore: '雾沼药师结社常用的防潮樟木药柜，下半部排布十二口带黄铜药名签牌的百草分格药斗，中层出挑捣药石臼台，上半部琉璃框内陈列琥珀药酊瓶。',
    tags: ['furnishing', 'display_shelf', 'apothecary', 'herb_cabinet', 'neutral_mistfen_apothecary_coven'],
    functionalSlotType: 'display_shelf',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.98,
    requiresFrontAccessClearance: true,
    purchaseCostGp: 104,
    voxelPalette: { primaryHex: 0x6e4b31, secondaryHex: 0x4c3422, accentHex: 0xd1a34b, emissiveHex: 0x9dc2bd },
    boundsMin: { x: -0.72, z: -0.3 },
    boundsMax: { x: 0.72, z: 0.36 },
    declaredPrimitives: 45,
    declaredVertices: 1280,
    contributionSpec: {
      comfortScoreDelta: 3,
      displaySlotCapacity: 8,
      storageSlotCapacity: 10,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    socketsSpec: [
      {
        socketSuffix: 'dispense_front',
        actionId: 'browse_apothecary_drawers',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.92 },
        contactPos: { x: 0, y: 0, z: 0.64 },
        exitPos: { x: 0, y: 0, z: 1.06 },
        yawRad: Math.PI,
      },
    ],
  },

  // 5. workbench_anvil (2x2)
  {
    id: 'c1_furn_dwarven_bellows_forge_anvil',
    name: '铜砧双风箱锻造铁砧台',
    nameEn: 'Copperanvil Twin-Bellows Smithing Forge and Anvil',
    lore: '铺设玄武岩防火底座的矮人锻造工位，铁箍老橡木墩上安放阶梯尖角重型铜钢铁砧，后侧石砌炭炉连接双室牛皮木架风箱与淬火木槽。',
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
    declaredPrimitives: 29,
    declaredVertices: 904,
    contributionSpec: {
      comfortScoreDelta: 2,
      displaySlotCapacity: 1,
      storageSlotCapacity: 4,
      customerSeatCapacity: 0,
      lightRadiusM: 3.8,
    },
    socketsSpec: [
      {
        socketSuffix: 'smith_front',
        actionId: 'forge_at_anvil',
        actorAnchor: 'feet',
        approachPos: { x: 0.18, y: 0, z: 1.08 },
        contactPos: { x: 0.18, y: 0, z: 0.8 },
        exitPos: { x: 0.18, y: 0, z: 1.22 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'bellows_side',
        actionId: 'pump_forge_bellows',
        actorAnchor: 'feet',
        approachPos: { x: -1.04, y: 0, z: -0.24 },
        contactPos: { x: -0.8, y: 0, z: -0.24 },
        exitPos: { x: -1.16, y: 0, z: -0.24 },
        yawRad: Math.PI * 0.5,
      },
    ],
  },

  // 6. workbench_anvil (2x1)
  {
    id: 'c1_furn_clockwork_alchemical_workbench',
    name: '考工蒸馏器炼金调香台',
    nameEn: 'Clockwork Alembic Alchemical Perfumery Workbench',
    lore: '发条遗迹考工学会设计的胡桃木嵌青石耐蚀实验台，配备火酒铜炉、八角红铜曲颈蒸馏釜、齿轮控温立柱与分度试液木架。',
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
    declaredVertices: 948,
    contributionSpec: {
      comfortScoreDelta: 3,
      displaySlotCapacity: 2,
      storageSlotCapacity: 4,
      customerSeatCapacity: 0,
      lightRadiusM: 1.8,
    },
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
    lore: '砌筑严实的青石大灶，膛内红炭余烬映亮铸铁炉圈与八角锤纹双耳炖肉铜锅，侧附厚橡木砧板与砍骨刀，上方叠涩出挑青石聚烟罩。',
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
    declaredPrimitives: 26,
    declaredVertices: 628,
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
    lore: '北境与王都旅店核心的三开间条石大壁炉，劈柴赤炭之上架设手摇铸铁转叉与蜜汁烤兽腿，下方置黄铜接油盘，橡木壁炉架上摆满温酒铜杯。',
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
    declaredPrimitives: 26,
    declaredVertices: 892,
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
    lore: '晨星王都贵族宅邸偏爱的四柱雕花大床，床头镶嵌鎏金日曜徽章，四角立柱承托织锦顶篷与束金绳暗红垂幔，铺陈厚实亚麻软垫与双枕。',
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
    declaredPrimitives: 39,
    declaredVertices: 1052,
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
        approachPos: { x: -0.96, y: 0, z: 0.12 },
        contactPos: { x: -0.3, y: 0.72, z: 0.12 },
        exitPos: { x: -1.06, y: 0, z: 0.12 },
        yawRad: Math.PI * 0.5,
      },
      {
        socketSuffix: 'sleep_east',
        actionId: 'sleep_in_bed',
        actorAnchor: 'pelvis',
        approachPos: { x: 0.96, y: 0, z: 0.12 },
        contactPos: { x: 0.3, y: 0.72, z: 0.12 },
        exitPos: { x: 1.06, y: 0, z: 0.12 },
        yawRad: -Math.PI * 0.5,
      },
    ],
  },

  // 10. bed_rest (1x3)
  {
    id: 'c1_furn_pine_traveler_bunk_bed',
    name: '边塞厚松木双层歇脚床',
    nameEn: 'Frontier Heavy Pine Two-Tier Traveler Bunk Bed',
    lore: '铁荆北境驿站与商队宿舍常见的耐寒厚松木上下铺，四角包覆熟铁护靴，上铺设防坠护栏并附四级榫接登梯，紧凑省地而结实耐睡。',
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
    declaredPrimitives: 29,
    declaredVertices: 944,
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
        approachPos: { x: 0.78, y: 0, z: -0.18 },
        contactPos: { x: 0.0, y: 0.54, z: -0.18 },
        exitPos: { x: 0.9, y: 0, z: -0.18 },
        yawRad: -Math.PI * 0.5,
      },
      {
        socketSuffix: 'upper_ladder',
        actionId: 'climb_upper_bunk',
        actorAnchor: 'feet',
        approachPos: { x: 0.78, y: 0, z: 0.66 },
        contactPos: { x: 0.5, y: 0, z: 0.66 },
        exitPos: { x: 0.9, y: 0, z: 0.66 },
        yawRad: -Math.PI * 0.5,
      },
    ],
  },

  // 11. storage_chest (2x1)
  {
    id: 'c1_furn_mithril_clasped_camphor_chest',
    name: '秘银锁扣防虫樟木储物箱',
    nameEn: 'Mithril-Clasped Aromatic Camphorwood Storage Chest',
    lore: '以整块陈年红樟心材燕尾榫拼合的拱顶衣料货物箱，木香天然驱虫防潮，箱体箍有两条熟铁扁带，正中镶嵌微泛银蓝寒芒的秘银锁扣。',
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
    declaredPrimitives: 19,
    declaredVertices: 664,
    contributionSpec: {
      comfortScoreDelta: 2,
      displaySlotCapacity: 0,
      storageSlotCapacity: 18,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    socketsSpec: [
      {
        socketSuffix: 'open_front',
        actionId: 'open_storage_chest',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.86 },
        contactPos: { x: 0, y: 0, z: 0.58 },
        exitPos: { x: 0, y: 0, z: 0.98 },
        yawRad: Math.PI,
      },
    ],
  },

  // 12. storage_chest (2x1) - strictly octagonal_cask stepped micro-voxels
  {
    id: 'c1_furn_octagonal_oak_ale_cask_rack',
    name: '地窖八角橡木龙头酒桶架',
    nameEn: 'Cellar Octagonal Oak Spigot Ale Cask Rack',
    lore: '地窖与酒馆后厨专用的重型十字托架，并排稳托两只铁箍阶梯八角橡木麦酒桶，前端旋入丁字柄黄铜放酒龙头，地面配有防滴漏木托盘。',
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
    declaredVertices: 1212,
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
    lore: '由双工字榫接穿销托架支撑的拼花厚橡木宴席长桌，南北两侧对称配齐四条厚木餐凳，桌面中央置双臂黄铜烛台与四只锡镴食盘，可供四人同席共饮。',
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
    declaredPrimitives: 34,
    declaredVertices: 880,
    contributionSpec: {
      comfortScoreDelta: 5,
      displaySlotCapacity: 2,
      storageSlotCapacity: 0,
      customerSeatCapacity: 4,
      lightRadiusM: 1.5,
    },
    socketsSpec: [
      {
        socketSuffix: 'seat_south_west',
        actionId: 'sit_at_dining_table',
        actorAnchor: 'pelvis',
        approachPos: { x: -0.45, y: 0, z: 0.98 },
        contactPos: { x: -0.45, y: 0.48, z: 0.54 },
        exitPos: { x: -0.45, y: 0, z: 1.1 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'seat_south_east',
        actionId: 'sit_at_dining_table',
        actorAnchor: 'pelvis',
        approachPos: { x: 0.45, y: 0, z: 0.98 },
        contactPos: { x: 0.45, y: 0.48, z: 0.54 },
        exitPos: { x: 0.45, y: 0, z: 1.1 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'seat_north_west',
        actionId: 'sit_at_dining_table',
        actorAnchor: 'pelvis',
        approachPos: { x: -0.45, y: 0, z: -0.98 },
        contactPos: { x: -0.45, y: 0.48, z: -0.54 },
        exitPos: { x: -0.45, y: 0, z: -1.1 },
        yawRad: 0,
      },
      {
        socketSuffix: 'seat_north_east',
        actionId: 'sit_at_dining_table',
        actorAnchor: 'pelvis',
        approachPos: { x: 0.45, y: 0, z: -0.98 },
        contactPos: { x: 0.45, y: 0.48, z: -0.54 },
        exitPos: { x: 0.45, y: 0, z: -1.1 },
        yawRad: 0,
      },
    ],
  },

  // 14. lighting (1x1) - strictly stepped_chandelier / stepped six-arm brass candelabra
  {
    id: 'c1_furn_brass_six_arm_candelabra',
    name: '黄铜六臂暖光立式烛台',
    nameEn: 'Six-Arm Brass Warm-Glow Standing Candelabra',
    lore: '观星修会与大商号厅堂常用的配重阶梯底座立式黄铜烛台，中轴饰双层棱节，分三层向四周伸出六道阶梯曲臂并托举蜂蜡长烛，柔暖烛光可照亮整间厅堂。',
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
    declaredPrimitives: 33,
    declaredVertices: 896,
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
    lore: '香柏木矮框四角包钉黄铜护角，三面围合酒红厚天鹅绒靠枕，前侧留有低矮进出缺口与铭牌，窝内铺金线刺绣绗缝软垫与亚麻骨形咬枕，令看店灵宠安心蜷卧。',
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
    declaredPrimitives: 20,
    declaredVertices: 388,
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
        approachPos: { x: 0, y: 0, z: 0.58 },
        contactPos: { x: 0, y: 0.18, z: 0.02 },
        exitPos: { x: 0, y: 0, z: 0.68 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'owner_tend',
        actionId: 'tend_companion_pet_bed',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.74 },
        contactPos: { x: 0, y: 0, z: 0.52 },
        exitPos: { x: 0, y: 0, z: 0.86 },
        yawRad: Math.PI,
      },
    ],
  },

  // 16. decor (1x1)
  {
    id: 'c1_furn_carved_guild_standing_signboard',
    name: '双面浮雕立式商铺字号牌',
    nameEn: 'Double-Sided Carved Guild Standing Shop Signboard',
    lore: '压有青石配重底座与熟铁角撑的橡木双柱立式招牌架，顶端覆阶梯青石防雨小披檐，黄铜吊环下悬双面鎏金浮雕胡桃木商号匾额，置于门廊或厅口尤为醒目。',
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
    declaredPrimitives: 20,
    declaredVertices: 564,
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
];

export const FURNISHING_ENTRIES = Object.freeze(
  FURNISHING_SPECS.map((spec) => createFurnishingEntry(spec))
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

export const pack = Object.freeze({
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

export default pack;
