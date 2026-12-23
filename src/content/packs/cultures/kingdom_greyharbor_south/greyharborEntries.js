/**
 * @file src/content/packs/cultures/kingdom_greyharbor_south/greyharborEntries.js
 * Complete 12-asset V2 sculpted multi-category cultural expansion entries for Greyharbor South
 * & Free Maritime Merchant League (`pack_c3_culture_greyharbor_south`).
 */

import {
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  SeafaringVesselArchetypeBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  MAT_KEYS_ARCHITECTURAL,
  MAT_KEYS_DUAL_CRAFT,
  MAT_KEYS_SINGLE_DISH,
  PACK_DOMAIN_CULTURES,
  POLITY_GREYHARBOR_SOUTH,
  buildHandheldAttachment,
  createCultureIconRecipe,
  createCultureVoxelBudget,
  makeAabbCollider,
  makeInteractionSocket,
} from './greyharborHelpers.js';
import { buildGreyharborVisual } from './greyharborVoxelMesher.js';

const PROSPERITY_ALL = Object.freeze([
  'ruined',
  'weathered',
  'flourishing',
  'prosperous',
]);

const GREYHARBOR_BUILDING_VOXEL_M = 0.1;

/* ============================================================================
 * 1. Coastal Architecture (2 entries, ArchitecturalMassingAndDecayBase)
 * ========================================================================== */

function createGreyharborBuildingEntry({
  ordinal,
  id,
  name,
  nameEn,
  lore,
  buildingRole,
  massingTopology,
  sculptKind,
  primaryWidthM,
  primaryDepthM,
  primaryWallHeightM,
  boundsMaxX,
  boundsMaxY,
  boundsMaxZ,
  tags,
  diegeticAnchors,
  declaredPrimitives,
  declaredVertices,
}) {
  const doorClearWidthM = 1.6;
  const doorClearHeightM = 2.4;
  const foundationSkirtDepthM = 2.6;
  const bounds = Object.freeze({
    min: Object.freeze({ x: -boundsMaxX, y: -foundationSkirtDepthM, z: -boundsMaxZ }),
    max: Object.freeze({ x: boundsMaxX, y: boundsMaxY, z: boundsMaxZ }),
  });

  const hw = primaryWidthM * 0.5;
  const hd = primaryDepthM * 0.5;
  const wallT = 0.45;
  const halfDoor = doorClearWidthM * 0.5;

  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_seawall_skirt`, id, -hw - 0.3, -foundationSkirtDepthM, -hd - 0.3, hw + 0.3, 0, hd + 0.3, 'foundation_skirt', 0),
    makeAabbCollider(`${id}_col_north`, id, -hw, 0, -hd, hw, primaryWallHeightM, -hd + wallT, 'coral_masonry', 0),
    makeAabbCollider(`${id}_col_west`, id, -hw, 0, -hd + wallT, -hw + wallT, primaryWallHeightM, hd - wallT, 'coral_masonry', 0),
    makeAabbCollider(`${id}_col_east`, id, hw - wallT, 0, -hd + wallT, hw, primaryWallHeightM, hd - wallT, 'coral_masonry', 0),
    makeAabbCollider(`${id}_col_south_left`, id, -hw, 0, hd - wallT, -halfDoor, primaryWallHeightM, hd, 'arcade_jamb', 0),
    makeAabbCollider(`${id}_col_south_right`, id, halfDoor, 0, hd - wallT, hw, primaryWallHeightM, hd, 'arcade_jamb', 0),
    makeAabbCollider(`${id}_col_door_lintel`, id, -halfDoor, doorClearHeightM, hd - wallT, halfDoor, primaryWallHeightM, hd, 'door_lintel', 0),
  ]);

  const baseSpan = 7600 + ordinal * 10;
  const floors = Object.freeze([
    Object.freeze({
      id: baseSpan,
      domainId: 0,
      floorId: 0,
      ownerId: 760 + ordinal,
      bottomY: -0.2,
      topY: 0.0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
    Object.freeze({
      id: baseSpan + 1,
      domainId: 0,
      floorId: 1,
      ownerId: 760 + ordinal,
      bottomY: 2.4,
      topY: 2.6,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]);

  const portalId = `${id}_portal_arcade_01`;
  const portals = Object.freeze([
    Object.freeze({
      id: portalId,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: 1.2, z: hd - wallT * 0.5 }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: 1.3, z: 0 }),
        halfExtents: Object.freeze({ x: hw - wallT, y: 1.3, z: hd - wallT }),
        orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      }),
      roofIds: Object.freeze([baseSpan + 8]),
      wallIds: Object.freeze([1, 2, 3, 4]),
      adjacentPortals: Object.freeze([portalId]),
    }),
  ]);

  const buildingMeta = Object.freeze({
    buildingRole,
    polityId: POLITY_GREYHARBOR_SOUTH,
    stories: 2,
    prosperityStatesSupported: PROSPERITY_ALL,
    doorClearWidthM,
    doorClearHeightM,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
  });

  const interactionSockets = Object.freeze(
    diegeticAnchors.map((anc) =>
      makeInteractionSocket({
        id: `${id}_sock_${anc.anchorType}`,
        entityId: id,
        floorId: anc.localOffset.y > 2.0 ? 1 : 0,
        actionId: anc.linkedInteraction,
        x: anc.localOffset.x,
        y: anc.localOffset.y,
        z: anc.localOffset.z,
        dx: 0,
        dz: 0.85,
        yawRad: anc.yawRad,
      })
    )
  );

  const budget = createCultureVoxelBudget({
    category: 'building',
    maxPrimitives: 320,
    declaredPrimitives,
    maxVertices: 24000,
    declaredVertices,
    maxDrawCalls: 6,
    declaredDrawCalls: 4,
    sharedMaterialKeys: MAT_KEYS_ARCHITECTURAL,
    voxelSizeMeters: GREYHARBOR_BUILDING_VOXEL_M,
  });

  const iconRecipe = createCultureIconRecipe(id, {
    azimuthDeg: 38,
    elevationDeg: 27,
    primaryMat: 'mat_gh_coral_limestone',
    secondaryMat: 'mat_gh_sea_slate_tile',
    fixedMat: 'mat_gh_brass_lantern_glow',
  });

  const buildSpec = Object.freeze({ id, category: 'building', sculptKind, budget });

  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'building',
    domain: PACK_DOMAIN_CULTURES,
    baseClass: 'ArchitecturalMassingAndDecayBase',
    polityId: POLITY_GREYHARBOR_SOUTH,
    tags: Object.freeze([...tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    buildingMeta,
    createInstance() {
      return new ArchitecturalMassingAndDecayBase({
        id,
        name,
        nameEn,
        lore,
        tags: [...tags],
        icon: iconRecipe.recipeId,
        buildingRole,
        voxelSize: GREYHARBOR_BUILDING_VOXEL_M,
        stories: 2,
        hasDormers: true,
        hasChimney: true,
        massingTopology,
        defaultConditionGrade: 'prosperous_dressed_stone',
        primaryWidthM,
        primaryDepthM,
        primaryWallHeightM,
        foundationSkirtDepthM,
        doorSide: '+z',
        diegeticAnchors,
      });
    },
    buildVisual(ctx = {}) {
      return buildGreyharborVisual(buildSpec, ctx);
    },
  });
}

/* ============================================================================
 * 2. Interior Furnishings (2 entries, PlaceableInteriorFurnishingBase)
 * ========================================================================== */

function createGreyharborFurnishingEntry({
  id,
  name,
  nameEn,
  lore,
  functionalSlotType,
  footprintW,
  footprintD,
  heightM,
  voxelSizeMeters,
  purchaseCostGp,
  requiresFrontAccessClearance,
  contributionSpec,
  voxelPalette,
  boundsMaxX,
  boundsMaxZ,
  sculptKind,
  actionId,
  tags,
  declaredPrimitives,
  declaredVertices,
}) {
  const bounds = Object.freeze({
    min: Object.freeze({ x: -boundsMaxX, y: 0, z: -boundsMaxZ }),
    max: Object.freeze({ x: boundsMaxX, y: heightM, z: boundsMaxZ }),
  });

  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_body`, id, -boundsMaxX, 0, -boundsMaxZ, boundsMaxX, heightM, boundsMaxZ, 'furnishing_solid', 0),
  ]);

  const interactionSockets = Object.freeze([
    makeInteractionSocket({
      id: `${id}_sock_primary`,
      entityId: id,
      floorId: 0,
      actionId,
      x: 0,
      y: 0,
      z: boundsMaxZ + 0.15,
      dx: 0,
      dz: 0.65,
    }),
  ]);

  const iconRecipe = createCultureIconRecipe(id, {
    azimuthDeg: 35,
    elevationDeg: 28,
  });

  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW,
    footprintD,
    heightM,
    requiresFrontAccessClearance,
    colliders,
    interactionSockets,
    contributionSpec: Object.freeze({ ...contributionSpec }),
    iconRecipe,
  });

  const budget = createCultureVoxelBudget({
    category: 'furnishing',
    maxPrimitives: 96,
    declaredPrimitives,
    maxVertices: 4800,
    declaredVertices,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: MAT_KEYS_DUAL_CRAFT,
    voxelSizeMeters,
  });

  const buildSpec = Object.freeze({ id, category: 'furnishing', sculptKind, budget });

  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'furnishing',
    domain: PACK_DOMAIN_CULTURES,
    baseClass: 'PlaceableInteriorFurnishingBase',
    polityId: POLITY_GREYHARBOR_SOUTH,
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
        contributionSpec,
        voxelPalette,
      });
    },
    buildVisual(ctx = {}) {
      return buildGreyharborVisual(buildSpec, ctx);
    },
  });
}

/* ============================================================================
 * 3. Cultural Garments (2 entries, IsekaiRelicAndGuildArtifactBase + garmentMeta)
 * ========================================================================== */

function createGreyharborGarmentEntry({
  id,
  name,
  nameEn,
  lore,
  slot,
  shellLayer,
  shellOffsetMeters,
  bodyMask,
  preserveMask,
  requiredBones,
  clearanceByRegion,
  incompatibleTags,
  defaultPrimaryDyeId,
  defaultSecondaryDyeId,
  boundsMax,
  voxelSizeMeters,
  sculptKind,
  tags,
  buyPrice,
  sellPrice,
  requiredGuildPlateRank,
}) {
  const bounds = Object.freeze({
    min: Object.freeze({ x: -boundsMax.x, y: 0, z: -boundsMax.z }),
    max: Object.freeze({ x: boundsMax.x, y: boundsMax.y, z: boundsMax.z }),
  });

  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_stand`, id, -boundsMax.x, 0, -boundsMax.z, boundsMax.x, boundsMax.y, boundsMax.z, 'garment_display', 0),
  ]);

  const interactionSockets = Object.freeze([
    makeInteractionSocket({
      id: `${id}_sock_equip_wardrobe`,
      entityId: id,
      actionId: 'try_on_or_dye_garment',
      x: 0,
      y: 0,
      z: boundsMax.z + 0.15,
    }),
  ]);

  const iconRecipe = createCultureIconRecipe(id, {
    azimuthDeg: 32,
    elevationDeg: 22,
  });

  const garmentMeta = Object.freeze({
    slot,
    shellLayer,
    shellOffsetMeters,
    bodyMask: Object.freeze([...bodyMask]),
    preserveMask: Object.freeze([...preserveMask]),
    requiredBones: Object.freeze([...requiredBones]),
    clearanceByRegion: Object.freeze({ ...clearanceByRegion }),
    incompatibleTags: Object.freeze([...incompatibleTags]),
    dyeChannels: Object.freeze({
      primary: true,
      secondary: true,
      hardwareFixed: true,
    }),
    defaultPrimaryDyeId,
    defaultSecondaryDyeId,
    collectionId: 'col_c3_greyharbor_free_merchants',
    acquisitionChannels: Object.freeze([
      'greyharbor_admiralty_tailor',
      'maritime_convoy_reputation',
    ]),
    iconRecipe,
  });

  const budget = createCultureVoxelBudget({
    category: 'garment',
    maxPrimitives: 84,
    declaredPrimitives: 68,
    maxVertices: 4000,
    declaredVertices: 2800,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: MAT_KEYS_DUAL_CRAFT,
    voxelSizeMeters,
  });

  const buildSpec = Object.freeze({ id, category: 'garment', sculptKind, budget });

  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'garment',
    domain: PACK_DOMAIN_CULTURES,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    polityId: POLITY_GREYHARBOR_SOUTH,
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
    garmentMeta,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id,
        name,
        nameEn,
        lore,
        tags: [...tags],
        icon: iconRecipe.recipeId,
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank,
        appraisalDifficultyDc: 12,
        unidentifiedMask: {
          maskedNameZh: '浸过防盐鲸蜡的海商礼服包袱',
          apparentRarity: 'uncommon',
          disguisedStats: { weightKg: 1.4, buyPrice: Math.round(buyPrice * 0.5), sellPrice: Math.round(sellPrice * 0.5) },
        },
        revealedTrueState: {
          trueNameZh: name,
          trueLoreZh: lore,
          alignmentAspect: 'blessed',
          trueRarity: 'rare',
          trueStats: {
            slot,
            shellLayer,
            shellOffsetMeters,
            enchantmentBonus: 1,
            buyPrice,
            sellPrice,
            polityId: POLITY_GREYHARBOR_SOUTH,
          },
          passivePowers: ['抵御海浪盐雾侵蚀，甲板交涉威仪提升'],
        },
      });
      inst.garmentMeta = garmentMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildGreyharborVisual(buildSpec, ctx);
    },
  });
}

/* ============================================================================
 * 4. Weapons & Musical Instruments (2 entries, IsekaiRelicAndGuildArtifactBase)
 * ========================================================================== */

function createGreyharborHandheldEntry({
  id,
  name,
  nameEn,
  lore,
  sculptKind,
  voxelSizeMeters,
  boundsMax,
  attachmentCfg,
  actionId,
  dndStats,
  tags,
}) {
  const bounds = Object.freeze({
    min: Object.freeze({ x: -boundsMax.x, y: 0, z: -boundsMax.z }),
    max: Object.freeze({ x: boundsMax.x, y: boundsMax.y, z: boundsMax.z }),
  });

  const { attachmentProfile, gripSockets } = buildHandheldAttachment({
    id,
    bounds,
    ...attachmentCfg,
  });

  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_item`, id, -boundsMax.x, 0, -boundsMax.z, boundsMax.x, boundsMax.y, boundsMax.z, 'weapon_tool_solid', 0),
  ]);

  const interactionSockets = Object.freeze([
    makeInteractionSocket({
      id: `${id}_sock_use`,
      entityId: id,
      actionId,
      x: 0,
      y: attachmentCfg.primaryPos.y,
      z: 0,
      actorAnchor: 'hand.R',
    }),
  ]);

  const budget = createCultureVoxelBudget({
    category: 'weapon_tool',
    maxPrimitives: 64,
    declaredPrimitives: 56,
    maxVertices: 3000,
    declaredVertices: 2600,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: MAT_KEYS_DUAL_CRAFT,
    voxelSizeMeters,
  });

  const iconRecipe = createCultureIconRecipe(id, { azimuthDeg: 36, elevationDeg: 24 });
  const buildSpec = Object.freeze({ id, category: 'weapon_tool', sculptKind, budget });

  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'weapon_tool',
    domain: PACK_DOMAIN_CULTURES,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    polityId: POLITY_GREYHARBOR_SOUTH,
    tags: Object.freeze([...tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    attachmentProfile,
    gripSockets,
    equipmentMeta: Object.freeze({ ...dndStats, polityId: POLITY_GREYHARBOR_SOUTH }),
    budget,
    iconRecipe,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id,
        name,
        nameEn,
        lore,
        tags: [...tags],
        icon: iconRecipe.recipeId,
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: dndStats.requiredGuildPlateRank,
        appraisalDifficultyDc: 13,
        revealedTrueState: {
          trueNameZh: name,
          trueLoreZh: lore,
          alignmentAspect: 'blessed',
          trueRarity: 'rare',
          trueStats: { ...dndStats, polityId: POLITY_GREYHARBOR_SOUTH },
          passivePowers: [...dndStats.passivePowers],
        },
      });
      inst.attachmentProfile = attachmentProfile;
      inst.gripSockets = gripSockets;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildGreyharborVisual(buildSpec, ctx);
    },
  });
}

/* ============================================================================
 * 5. Harbor Seafood Feast & Tableware (2 entries, MonsterCulinaryIngredientAndDishBase)
 * ========================================================================== */

function createGreyharborDishEntry({
  id,
  name,
  nameEn,
  lore,
  sculptKind,
  boundsMax,
  sourceMonsterIds,
  prepRequirements,
  cookwareAndHeatSpec,
  nutritionAndBuffs,
  defaultTastingLineZh,
  tags,
}) {
  const bounds = Object.freeze({
    min: Object.freeze({ x: -boundsMax.x, y: 0, z: -boundsMax.z }),
    max: Object.freeze({ x: boundsMax.x, y: boundsMax.y, z: boundsMax.z }),
  });

  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_dish`, id, -boundsMax.x, 0, -boundsMax.z, boundsMax.x, boundsMax.y, boundsMax.z, 'dish_tableware', 0),
  ]);

  const interactionSockets = Object.freeze([
    makeInteractionSocket({
      id: `${id}_sock_taste`,
      entityId: id,
      actionId: 'taste_harbor_feast_dish',
      x: 0,
      y: 0,
      z: boundsMax.z + 0.12,
      dz: 0.45,
      approachRadius: 0.85,
    }),
  ]);

  const budget = createCultureVoxelBudget({
    category: 'dish_tableware',
    maxPrimitives: 48,
    declaredPrimitives: 40,
    maxVertices: 2400,
    declaredVertices: 2200,
    maxDrawCalls: 1,
    declaredDrawCalls: 1,
    sharedMaterialKeys: MAT_KEYS_SINGLE_DISH,
    voxelSizeMeters: 0.015,
  });

  const iconRecipe = createCultureIconRecipe(id, {
    azimuthDeg: 38,
    elevationDeg: 34,
    outputSizePx: 96,
    primaryMat: 'mat_gh_celadon_seafood_feast',
    secondaryMat: 'mat_gh_celadon_seafood_feast',
    fixedMat: 'mat_gh_celadon_seafood_feast',
  });

  const buildSpec = Object.freeze({ id, category: 'dish_tableware', sculptKind, budget });

  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'dish_tableware',
    domain: PACK_DOMAIN_CULTURES,
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    polityId: POLITY_GREYHARBOR_SOUTH,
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
      return new MonsterCulinaryIngredientAndDishBase({
        id,
        name,
        nameEn,
        lore,
        tags: [...tags],
        icon: iconRecipe.recipeId,
        entryKind: 'dish',
        sourceMonsterIds,
        prepRequirements,
        cookwareAndHeatSpec,
        nutritionAndBuffs,
        defaultTastingLineZh,
      });
    },
    buildVisual(ctx = {}) {
      return buildGreyharborVisual(buildSpec, ctx);
    },
  });
}

/* ============================================================================
 * 6A. Seafaring Spice Clipper Schooner (SeafaringVesselArchetypeBase)
 * ========================================================================== */

function createSpiceClipperSchoonerEntry() {
  const id = 'c3_gh_vessel_spice_clipper_schooner';
  const name = '南洋季风级香料纵帆快船';
  const nameEn = 'Greyharbor Monsoon-Class Spice Clipper Schooner';
  const lore = '自由海商同盟驰骋南洋香料航线的双桅纵帆快船，吃水一点七五米的包铜流线窄龙骨兼顾近礁航道通行与横风高速抢风，柚木船壳镶有珊瑚白舷带，船尾设黄铜舵轮，船首斜桅留有迎风灵宠站位。';
  const draftDepthM = 1.75;
  const hullLengthM = 4.375;
  const beamWidthM = 1.54;
  const vesselVoxelM = 0.035; // 50 * 0.035m = 1.75m exact draftDepthM

  const bounds = Object.freeze({
    min: Object.freeze({ x: -0.8575, y: -draftDepthM, z: -2.695 }),
    max: Object.freeze({ x: 0.8575, y: 3.815, z: 2.695 }),
  });

  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_hull_keel`, id, -0.77, -draftDepthM, -2.35, 0.77, 0.95, 2.38, 'vessel_hull', 0),
    makeAabbCollider(`${id}_col_quarterdeck`, id, -0.68, 0.95, -2.32, 0.68, 1.55, -1.15, 'vessel_quarterdeck', 0),
  ]);

  const deckStationAnchors = [
    { stationId: 'helm_stern_wheel', role: 'helm', labelZh: '船尾黄铜舵轮掌舵位', localOffset: { x: 0, y: 1.08, z: -1.82 } },
    { stationId: 'mainmast_sail_trim', role: 'sail_trim', labelZh: '主桅纵帆缭绳操帆位', localOffset: { x: 0, y: 0.84, z: -0.92 } },
    { stationId: 'foremast_sail_trim', role: 'sail_trim', labelZh: '前桅三角帆控帆位', localOffset: { x: 0, y: 0.84, z: 0.68 } },
    { stationId: 'starboard_lookout', role: 'crew_deck', labelZh: '右舷海商护航观海位', localOffset: { x: 0.48, y: 0.84, z: -0.1 } },
    { stationId: 'bowsprit_pet_perch', role: 'pet_station', labelZh: '船首斜桅灵宠迎风站位', localOffset: { x: 0, y: 1.18, z: 2.24 } },
  ];

  const interactionSockets = Object.freeze(
    deckStationAnchors.map((st) =>
      makeInteractionSocket({
        id: `${id}_sock_${st.stationId}`,
        entityId: id,
        floorId: 0,
        actionId: `board_${st.role}`,
        x: st.localOffset.x,
        y: st.localOffset.y,
        z: st.localOffset.z,
        dx: 0,
        dz: -0.65,
        yawRad: 0,
      })
    )
  );

  const hullProfile = Object.freeze({
    vesselId: id,
    lengthMeters: hullLengthM,
    beamMeters: beamWidthM,
    draftMeters: draftDepthM,
    samplePointsLocal: Object.freeze([
      Object.freeze({ x: 0, y: -draftDepthM, z: 2.1 }),
      Object.freeze({ x: 0, y: -draftDepthM, z: -2.05 }),
      Object.freeze({ x: -0.72, y: -0.85, z: 0 }),
      Object.freeze({ x: 0.72, y: -0.85, z: 0 }),
      Object.freeze({ x: 0, y: -draftDepthM, z: 0 }),
    ]),
    deckFloors: Object.freeze([
      Object.freeze({
        id: 7690,
        domainId: 3,
        floorId: 0,
        ownerId: 771,
        bottomY: 0.56,
        topY: 0.84,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: 33,
        revision: 1,
      }),
    ]),
    colliders,
  });

  const budget = createCultureVoxelBudget({
    category: 'vessel',
    maxPrimitives: 280,
    declaredPrimitives: 180,
    maxVertices: 6000,
    declaredVertices: 5600,
    maxDrawCalls: 6,
    declaredDrawCalls: 4,
    sharedMaterialKeys: MAT_KEYS_ARCHITECTURAL,
    voxelSizeMeters: vesselVoxelM,
  });

  const iconRecipe = createCultureIconRecipe(id, {
    azimuthDeg: 42,
    elevationDeg: 24,
    primaryMat: 'mat_gh_teak_shiprib',
    secondaryMat: 'mat_gh_sea_slate_tile',
    fixedMat: 'mat_gh_brass_lantern_glow',
  });

  const tags = Object.freeze([
    'vessel',
    'spice_clipper_schooner',
    'seafaring',
    'kingdom_greyharbor_south',
    'monsoon_trade_ship',
  ]);

  const buildSpec = Object.freeze({ id, category: 'vessel', sculptKind: 'spice_clipper_schooner', budget });

  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'vessel',
    domain: PACK_DOMAIN_CULTURES,
    baseClass: 'SeafaringVesselArchetypeBase',
    polityId: POLITY_GREYHARBOR_SOUTH,
    tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds,
    colliders,
    interactionSockets,
    hullProfile,
    budget,
    iconRecipe,
    createInstance() {
      return new SeafaringVesselArchetypeBase({
        id,
        name,
        nameEn,
        lore,
        tags: [...tags],
        icon: iconRecipe.recipeId,
        propulsionRigType: 'single_mast_lateen',
        draftDepthM,
        hullLengthM,
        beamWidthM,
        baseCruiseSpeedMps: 7.4,
        maxHullDurability: 240,
        voxelSize: vesselVoxelM,
        logisticsSpec: {
          cargoCapacityKg: 920,
          cargoHoldSlots: 24,
          freshWaterCapacityLiters: 240,
          rationCapacityUnits: 140,
          waterBurnPerCrewPerDayLiters: 2.4,
          rationBurnPerCrewPerDayUnits: 1.4,
          maxCrewAndCompanions: 7,
        },
        deckStationAnchors,
      });
    },
    buildVisual(ctx = {}) {
      return buildGreyharborVisual(buildSpec, ctx);
    },
  });
}

/* ============================================================================
 * 6B. S-Rank Maritime Relic (IsekaiRelicAndGuildArtifactBase)
 * ========================================================================== */

function createSunkenArmadaCrownEntry() {
  const id = 'c3_gh_relic_sunken_armada_pearl_crown';
  const name = '黄金舰队黑珍珠海神冠';
  const nameEn = 'Golden-Armada Black-Pearl Thalassic Sovereign Crown';
  const lore = '自南洋沉船海沟打捞重现的昔日黄金舰队统帅海神冠冕，以不锈海金与白玉珊瑚枝交织成八角浪冠，额前与四方共镶嵌五颗深渊巨砗磲孕育的虹彩黑珍珠，唯有持星陨秘银S级铭牌者方获公会准许佩带。';

  const bounds = Object.freeze({
    min: Object.freeze({ x: -0.18, y: 0, z: -0.18 }),
    max: Object.freeze({ x: 0.18, y: 0.36, z: 0.18 }),
  });

  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_relic`, id, -0.18, 0, -0.18, 0.18, 0.36, 0.18, 'sacred_relic', 0),
  ]);

  const interactionSockets = Object.freeze([
    makeInteractionSocket({
      id: `${id}_sock_appraise_crown`,
      entityId: id,
      actionId: 'appraise_true_eye_relic',
      x: 0,
      y: 0,
      z: 0.2,
      dz: 0.5,
    }),
  ]);

  const budget = createCultureVoxelBudget({
    category: 'relic',
    maxPrimitives: 72,
    declaredPrimitives: 60,
    maxVertices: 3600,
    declaredVertices: 2600,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: MAT_KEYS_DUAL_CRAFT,
    voxelSizeMeters: 0.015,
  });

  const iconRecipe = createCultureIconRecipe(id, {
    azimuthDeg: 35,
    elevationDeg: 28,
    outputSizePx: 128,
  });

  const tags = Object.freeze([
    'relic',
    's_rank_artifact',
    'black_pearl_crown',
    'kingdom_greyharbor_south',
    'sunken_golden_armada',
  ]);

  const buildSpec = Object.freeze({ id, category: 'relic', sculptKind: 'sunken_armada_pearl_crown', budget });

  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'relic',
    domain: PACK_DOMAIN_CULTURES,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    polityId: POLITY_GREYHARBOR_SOUTH,
    tags,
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
      return new IsekaiRelicAndGuildArtifactBase({
        id,
        name,
        nameEn,
        lore,
        tags: [...tags],
        icon: iconRecipe.recipeId,
        artifactCategory: 'unidentified_relic',
        requiredGuildPlateRank: 'S',
        appraisalDifficultyDc: 21,
        requiresTrueSightEye: true,
        unidentifiedMask: {
          maskedNameZh: '覆满钙化白珊瑚礁壳的沉船古冠',
          maskedLoreZh: '沉重金胎被深海盐晶与珊瑚包裹，暗珠内部仿佛封存着远洋季风与潮汐低语，须以鉴定真眼或S级以上公会宗师揭开封印。',
          apparentRarity: 'rare',
          disguisedStats: { weightKg: 1.8, enchantmentBonus: 0, buyPrice: 320, sellPrice: 192 },
          suspiciousAuraHintZh: '靠近海水时五枚暗珠表面浮现深海潮汐星图',
        },
        revealedTrueState: {
          trueNameZh: name,
          trueLoreZh: lore,
          alignmentAspect: 'ancient_golden_kingdom',
          trueRarity: 'legendary',
          trueStats: {
            polityId: POLITY_GREYHARBOR_SOUTH,
            enchantmentBonus: 3,
            waterBreathingGranted: true,
            stormNavigationBonus: 3,
            buyPrice: 1600,
            sellPrice: 960,
            weightKg: 1.8,
          },
          passivePowers: [
            '佩带者获得水下呼吸与暗流感知',
            '统领南洋商船时暴风雨航速惩罚减半',
          ],
          otherworldInscriptionZh: '潮平万岛，黑珠定澜',
        },
      });
    },
    buildVisual(ctx = {}) {
      return buildGreyharborVisual(buildSpec, ctx);
    },
  });
}

/* ============================================================================
 * Assemble All 12 Cultural Entries
 * ========================================================================== */

export const GREYHARBOR_CULTURE_ENTRIES = Object.freeze([
  // 1-2: Coastal Architecture (`voxelSizeMeters = 0.10m`, `-2.6m` skirt, `doorClearWidthM = 1.6m`)
  createGreyharborBuildingEntry({
    ordinal: 1,
    id: 'c3_gh_bld_coral_arcade_customs_house',
    name: '灰港珊瑚白石拱廊海贸税关',
    nameEn: 'Greyharbor Coral-Stone Arcade Maritime Customs House',
    lore: '屹立于灰港深水外码头堤岸的珊瑚白灰岩海贸税关，二点六米防潮海堤裙基直插入海床岩盘，L翼复合体量结合遮阳通风白石柱廊、青灰海石坡顶与报港黄铜海关钟楼。',
    buildingRole: 'maritime_customs_house',
    massingTopology: 'L_wing',
    sculptKind: 'coral_arcade_customs_house',
    primaryWidthM: 8.6,
    primaryDepthM: 7.2,
    primaryWallHeightM: 5.0,
    boundsMaxX: 5.0,
    boundsMaxY: 7.8,
    boundsMaxZ: 4.4,
    declaredPrimitives: 280,
    declaredVertices: 15500,
    tags: ['building', 'customs_house', 'coral_arcade', 'L_wing', 'kingdom_greyharbor_south'],
    diegeticAnchors: [
      {
        anchorId: 'c3_gh_bld_coral_arcade_customs_house_tariff_desk',
        anchorType: 'counter',
        labelZh: '香料海贸报关验印长柜',
        localOffset: { x: 0.0, y: 0.0, z: 1.1 },
        yawRad: 3.141593,
        linkedInteraction: 'register_cargo_manifest',
      },
      {
        anchorId: 'c3_gh_bld_coral_arcade_customs_house_chart_archive',
        anchorType: 'lease_signboard',
        labelZh: '自由港航路通告铜牌',
        localOffset: { x: -2.1, y: 0.0, z: 3.8 },
        yawRad: 0.0,
        linkedInteraction: 'inspect_harbor_charter_board',
      },
    ],
  }),
  createGreyharborBuildingEntry({
    ordinal: 2,
    id: 'c3_gh_bld_shiprib_cantilever_sailor_inn',
    name: '船肋柚木悬挑水手朗姆酒馆',
    nameEn: 'Teak Ship-Rib Cantilevered Sailor Rum Tavern & Inn',
    lore: '由退役远洋大帆船龙骨与弯曲柚木船肋改建而成的灰港码头双层朗姆酒馆，首层内收珊瑚白石吧台抵御台风巨浪，二层客房借粗壮船肋托梁向外悬挑，门外高悬锚形黄铜风灯。',
    buildingRole: 'harbor_sailor_tavern_inn',
    massingTopology: 'jettied_upper',
    sculptKind: 'shiprib_cantilever_sailor_inn',
    primaryWidthM: 8.2,
    primaryDepthM: 7.0,
    primaryWallHeightM: 5.2,
    boundsMaxX: 4.8,
    boundsMaxY: 7.8,
    boundsMaxZ: 4.2,
    declaredPrimitives: 280,
    declaredVertices: 15500,
    tags: ['building', 'sailor_inn', 'shiprib_cantilever', 'jettied_upper', 'kingdom_greyharbor_south'],
    diegeticAnchors: [
      {
        anchorId: 'c3_gh_bld_shiprib_cantilever_sailor_inn_rum_bar',
        anchorType: 'counter',
        labelZh: '柚木船板黑朗姆酒水吧台',
        localOffset: { x: -0.4, y: 0.0, z: -0.8 },
        yawRad: 3.141593,
        linkedInteraction: 'order_harbor_rum_and_rumors',
      },
      {
        anchorId: 'c3_gh_bld_shiprib_cantilever_sailor_inn_hammock_bunk',
        anchorType: 'bed_rest',
        labelZh: '二层悬挑船舱吊床客房',
        localOffset: { x: 1.2, y: 2.6, z: -1.0 },
        yawRad: 3.141593,
        linkedInteraction: 'rest_sailor_inn_cabin',
      },
    ],
  }),

  // 3-4: Interior Furnishings
  createGreyharborFurnishingEntry({
    id: 'c3_gh_furn_mahogany_sextant_chart_table',
    name: '远洋船长红木海图罗盘大桌',
    nameEn: 'Pelagic Captain Mahogany Sextant & Sea-Chart Table',
    lore: '自由海商船长室与航运公所核心陈设的红木宽幅海图桌，桌面四周镶有防滚落黄铜围栏，铺展南洋八岛洋流羊皮海图，并配齐黄铜方位罗盘与测星六分仪。',
    functionalSlotType: 'counter',
    footprintW: 3,
    footprintD: 2,
    heightM: 1.05,
    voxelSizeMeters: 0.032,
    purchaseCostGp: 88,
    requiresFrontAccessClearance: true,
    contributionSpec: {
      comfortScoreDelta: 5,
      displaySlotCapacity: 4,
      storageSlotCapacity: 6,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    voxelPalette: {
      primaryHex: 0x5e2f21,
      secondaryHex: 0x422016,
      accentHex: 0xd6a342,
      emissiveHex: 0xe6d7b5,
    },
    boundsMaxX: 1.1,
    boundsMaxZ: 0.7,
    sculptKind: 'mahogany_sextant_chart_table',
    actionId: 'plot_seafaring_voyage_chart',
    declaredPrimitives: 84,
    declaredVertices: 4200,
    tags: ['furnishing', 'chart_table', 'sextant_compass', 'counter', 'kingdom_greyharbor_south'],
  }),
  createGreyharborFurnishingEntry({
    id: 'c3_gh_furn_shipwheel_brass_lantern_chandelier',
    name: '柚木船舵造型黄铜风灯架',
    nameEn: 'Teak Shipwheel Four-Lantern Brass Storm Chandelier Stand',
    lore: '以退役快船八辐柚木舵轮结合配重黄铜立柱打造成的海港风灯灯架，四方舵柄末端悬吊防风鲸油黄铜亮灯，散发温暖琥珀海港光芒。',
    functionalSlotType: 'lighting',
    footprintW: 1,
    footprintD: 1,
    heightM: 1.92,
    voxelSizeMeters: 0.025,
    purchaseCostGp: 54,
    requiresFrontAccessClearance: false,
    contributionSpec: {
      comfortScoreDelta: 4,
      displaySlotCapacity: 0,
      storageSlotCapacity: 0,
      customerSeatCapacity: 0,
      lightRadiusM: 7.5,
    },
    voxelPalette: {
      primaryHex: 0x5c3a24,
      secondaryHex: 0x3d2516,
      accentHex: 0xcf9b3c,
      emissiveHex: 0xffc85e,
    },
    boundsMaxX: 0.4,
    boundsMaxZ: 0.4,
    sculptKind: 'shipwheel_brass_lantern_chandelier',
    actionId: 'toggle_shipwheel_storm_lanterns',
    declaredPrimitives: 86,
    declaredVertices: 4200,
    tags: ['furnishing', 'lighting', 'shipwheel_lantern', 'kingdom_greyharbor_south'],
  }),

  // 5-6: Cultural Garments
  createGreyharborGarmentEntry({
    id: 'c3_gh_garment_corsair_admiral_sea_coat',
    name: '自由港海商提督金穗防浪长衣',
    nameEn: 'Free-Port Corsair Admiral Gold-Epaulet Storm Sea Coat',
    lore: '灰港自由海商同盟舰队提督正装防浪长衣，采用浸蜡抗盐深海蓝重磅毛呢剪裁，翻领衬以珊瑚象牙白绸，双排黄铜罗盘扣与金穗肩章彰显远洋领航权威，支持主副双色自由浸染。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.036,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R', 'NECK'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['pelvis', 'spine', 'chest', 'neck', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'],
    clearanceByRegion: {
      CHEST: 0.036,
      BACK: 0.036,
      ABDOMEN: 0.038,
      UPPER_ARM_L: 0.035,
      UPPER_ARM_R: 0.035,
      FOREARM_L: 0.035,
      FOREARM_R: 0.035,
      NECK: 0.032,
    },
    incompatibleTags: ['heavy_plate_cuirass'],
    defaultPrimaryDyeId: 'dye_greyharbor_storm_navy',
    defaultSecondaryDyeId: 'dye_coral_ivory_trim',
    boundsMax: { x: 0.33, y: 1.44, z: 0.21 },
    voxelSizeMeters: 0.024,
    sculptKind: 'corsair_admiral_sea_coat',
    buyPrice: 340,
    sellPrice: 204,
    requiredGuildPlateRank: 'D',
    tags: ['garment', 'upper_outfit', 'admiral_coat', 'dyeable_dual_channel', 'kingdom_greyharbor_south'],
  }),
  createGreyharborGarmentEntry({
    id: 'c3_gh_garment_compass_buckle_baldric_sash',
    name: '黄铜罗盘扣斜跨海图皮腰封',
    nameEn: 'Brass Compass-Buckle Sea-Chart Leather Baldric Sash',
    lore: '南洋领航员束于外套腰际的季风绯绸宽幅腰封与油鞣斜跨武装皮带组合，正中镶嵌浮雕黄铜罗盘大带扣，左胯悬挂密封防水黄铜海图卷筒。',
    slot: 'waist_ornament',
    shellLayer: 3,
    shellOffsetMeters: 0.035,
    bodyMask: ['ABDOMEN', 'PELVIS', 'CHEST', 'BACK'],
    preserveMask: ['THIGH_L', 'THIGH_R'],
    requiredBones: ['pelvis', 'spine', 'chest'],
    clearanceByRegion: {
      ABDOMEN: 0.035,
      PELVIS: 0.036,
      CHEST: 0.035,
      BACK: 0.035,
    },
    incompatibleTags: ['oversized_siege_girdle'],
    defaultPrimaryDyeId: 'dye_monsoon_crimson_silk',
    defaultSecondaryDyeId: 'dye_greyharbor_teak_russet',
    boundsMax: { x: 0.25, y: 0.8, z: 0.175 },
    voxelSizeMeters: 0.02,
    sculptKind: 'compass_buckle_baldric_sash',
    buyPrice: 210,
    sellPrice: 126,
    requiredGuildPlateRank: 'E',
    tags: ['garment', 'waist_ornament', 'compass_baldric', 'dyeable_dual_channel', 'kingdom_greyharbor_south'],
  }),

  // 7-8: Weapons & Instruments
  createGreyharborHandheldEntry({
    id: 'c3_gh_wep_whalebone_boarding_harpoon',
    name: '鲸骨缠柄黄铜倒刺登舷鱼叉',
    nameEn: 'Whalebone-Inlaid Brass-Barbed Boarding Harpoon',
    lore: '灰港捕鲸好手与护航水兵兼用的双手重型登舷鱼叉，老柚木长杆嵌有雕花白鲸骨护握与涂焦油麻绳，前端精钢破甲矛尖下方锻出不对称黄铜活扣倒刺，投掷与近战勾拽皆宜。',
    sculptKind: 'whalebone_boarding_harpoon',
    voxelSizeMeters: 0.018,
    boundsMax: { x: 0.14, y: 1.3, z: 0.1 },
    attachmentCfg: {
      primarySocket: 'grip.R',
      primaryPos: { x: 0, y: 0.35, z: 0 },
      primaryEuler: [1.570796, 0, 0],
      secondarySocket: 'grip.L',
      secondaryPos: { x: 0, y: 0.68, z: 0 },
      secondaryEuler: [1.570796, 0, 0],
      stowSocket: 'back.high',
      stowPos: { x: 0.08, y: 0.05, z: -0.15 },
      stowEuler: [0, 0, -0.453786],
      exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_RIGHT'],
    },
    actionId: 'thrust_or_hurl_boarding_harpoon',
    dndStats: {
      equipmentSlot: 'two_hand_melee_thrown',
      handedness: 'two_handed',
      damageDice: '1d10',
      damageType: 'piercing',
      rangeMeters: '9/27',
      enchantmentBonus: 2,
      buyPrice: 310,
      sellPrice: 186,
      weightKg: 2.1,
      requiredGuildPlateRank: 'D',
      passivePowers: ['对海兽与大型水栖魔物命中获得倒刺牵制', '船舷接战可勾拉敌方盾牌'],
    },
    tags: ['weapon', 'harpoon', 'boarding_polearm', 'kingdom_greyharbor_south'],
  }),
  createGreyharborHandheldEntry({
    id: 'c3_gh_inst_bosun_brass_bell_fife',
    name: '水手长雕花银笛与海螺号组合',
    nameEn: 'Bosun Engraved Silver Fife & Conch Signal Horn Set',
    lore: '灰港旗舰水手长统御甲板风帆节奏的双持号令乐器组合，左手持镶黄铜吹嘴的粉白虎斑大海螺吹响穿雾低音号角，右手持雕花纹银横笛奏响轻快起锚船歌。',
    sculptKind: 'bosun_brass_bell_fife',
    voxelSizeMeters: 0.015,
    boundsMax: { x: 0.19, y: 0.44, z: 0.11 },
    attachmentCfg: {
      primarySocket: 'grip.L',
      primaryPos: { x: 0.06, y: 0.16, z: 0 },
      primaryEuler: [0, 0, 0],
      secondarySocket: 'grip.R',
      secondaryPos: { x: -0.07, y: 0.22, z: 0 },
      secondaryEuler: [0, 0, 1.570796],
      stowSocket: 'belt.R',
      stowPos: { x: 0.16, y: -0.05, z: -0.04 },
      stowEuler: [0, 1.570796, 0],
      exclusiveChannels: ['HAND_L', 'HAND_R'],
    },
    actionId: 'perform_bosun_fife_and_conch_call',
    dndStats: {
      equipmentSlot: 'instrument_two_hand',
      handedness: 'two_handed',
      instrumentFamily: 'maritime_wind_and_horn',
      bardicPerformanceBonus: 2,
      enchantmentBonus: 1,
      buyPrice: 240,
      sellPrice: 144,
      weightKg: 0.95,
      requiredGuildPlateRank: 'E',
      passivePowers: ['浓雾海况下传递舰队号令不衰减', '吹奏起锚曲提升船员操帆响应速度'],
    },
    tags: ['instrument', 'bosun_fife', 'conch_horn', 'playable_instrument', 'kingdom_greyharbor_south'],
  }),

  // 9-10: Harbor Seafood Feast & Tableware (declaredDrawCalls: 1)
  createGreyharborDishEntry({
    id: 'c3_gh_dish_charred_octopus_lime_coral_bowl',
    name: '青釉贝纹盘青柠炭烤大章鱼足',
    nameEn: 'Celadon Shell-Platter Lime & Chili Char-Grilled Giant Octopus',
    lore: '灰港夜市头牌海鲜大菜，选用近海礁洞巨章鱼触腕经粗盐揉搓去涎后猛火炭烤至外皮焦红微卷，盛入南洋青釉贝纹深盘，挤上鲜摘青柠汁并撒珊瑚椒碎，弹嫩鲜香。',
    sculptKind: 'charred_octopus_lime_coral_bowl',
    boundsMax: { x: 0.18, y: 0.21, z: 0.18 },
    sourceMonsterIds: ['mon_reef_giant_octopus'],
    prepRequirements: [
      {
        stepId: 'octopus_salt_scrub_tenderize',
        method: 'detoxify',
        labelZh: '粗海盐揉洗吸盘黏液并木槌拍松肌理',
        checkSkill: '求生',
        checkDc: 11,
        mandatoryForEdibility: true,
        failurePenaltyType: 'tough_chewy_texture',
        failureDescZh: '未拍松的章鱼腕肉质韧硬难嚼，饱腹恢复降低',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'skewered_campfire',
      heatLevel: 'roaring_sear',
      cookDurationSec: 12,
      requiredIngredients: [
        { ingredientId: 'ing_giant_octopus_tentacle', qty: 2 },
        { ingredientId: 'ing_south_sea_green_lime', qty: 1 },
      ],
      optionalSeasonings: ['coral_chili_flakes', 'greyharbor_sea_salt'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 740,
      satietyRestore: 52,
      hpRestore: 22,
      manaRestore: 10,
      durationMinutes: 45,
      statModifiers: { DEX: 1, CON: 1 },
      resistancesGranted: ['cold'],
      wellFedBuffId: 'buff_greyharbor_charred_octopus',
      wellFedBuffNameZh: '南洋炭烤海味劲力',
    },
    defaultTastingLineZh: '焦香脆弹的章鱼吸盘裹着清爽青柠酸香，一口下去海风的疲惫全消散了！',
    tags: ['dish_tableware', 'seafood_feast', 'charred_octopus', 'celadon_bowl', 'kingdom_greyharbor_south'],
  }),
  createGreyharborDishEntry({
    id: 'c3_gh_dish_spiced_black_rum_pewter_flagon',
    name: '船锚锡壶陈酿香料黑朗姆酒',
    nameEn: 'Anchor-Crested Pewter Flagon of Aged Spiced Black Rum',
    lore: '自由港水手出航前必饮的甘蔗黑蜜陈酿朗姆酒，盛装于浮雕黄铜船锚纹章的厚壁八角锡酒壶中，浸入南洋肉桂棒、八角与炙烤橙皮温热饮用，驱寒壮胆。',
    sculptKind: 'spiced_black_rum_pewter_flagon',
    boundsMax: { x: 0.165, y: 0.33, z: 0.135 },
    sourceMonsterIds: [],
    prepRequirements: [
      {
        stepId: 'rum_spice_simmer_infusion',
        method: 'parboil',
        labelZh: '慢火温朗姆激出肉桂丁香香酯',
        checkSkill: '求生',
        checkDc: 10,
        mandatoryForEdibility: false,
        failurePenaltyType: 'overboiled_alcohol_loss',
        failureDescZh: '火候过猛令酒香挥发过半，御寒时长缩短',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'dwarven_stockpot',
      heatLevel: 'gentle_simmer',
      cookDurationSec: 10,
      requiredIngredients: [
        { ingredientId: 'ing_molasses_black_rum', qty: 1 },
        { ingredientId: 'ing_monsoon_cinnamon_clove', qty: 1 },
      ],
      optionalSeasonings: ['charred_orange_peel'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 420,
      satietyRestore: 24,
      hpRestore: 14,
      manaRestore: 18,
      durationMinutes: 40,
      statModifiers: { CHA: 1 },
      resistancesGranted: ['cold', 'frightened'],
      wellFedBuffId: 'buff_greyharbor_spiced_black_rum',
      wellFedBuffNameZh: '海商烈酒豪情御寒',
    },
    defaultTastingLineZh: '醇厚焦糖甜香混着辛辣暖流直抵胸口，难怪灰港水手敢顶着季风夜航！',
    tags: ['dish_tableware', 'spiced_black_rum', 'pewter_flagon', 'sailor_drink', 'kingdom_greyharbor_south'],
  }),

  // 11-12: Spice Clipper Schooner & S-Rank Black Pearl Sea-God Crown
  createSpiceClipperSchoonerEntry(),
  createSunkenArmadaCrownEntry(),
]);

// Wave-26E gate upgrades (greyharbor chandelier)
export const WAVE26E_ENTRY_OVERRIDES = Object.freeze({"c3_gh_furn_shipwheel_brass_lantern_chandelier": {"vs_from": 0.03125, "vs_to": 0.02, "atomicSpec": {"version": 1, "ports": [{"id": "mount_ceiling", "kind": "mount", "socket": "sock_mount", "at": [0, 0.9, 0]}]}}});
