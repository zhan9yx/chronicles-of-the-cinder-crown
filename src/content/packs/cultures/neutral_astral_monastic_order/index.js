/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/index.js
 * Track C Carbon Subagent C3-07 Cultural Theme Pack:
 * `pack_c3_culture_astral_monastic_order` (Starfall Astral Monastic Order, 12 multi-category assets).
 *
 * Covers:
 * 1-2. Asymmetric Alabaster & Folded-Slate Observatory / Scriptorium Buildings (-2.5m skirt, 6-BFS 0 floating)
 * 3-4. Stepped-Octagonal Brass Armillary Lectern & Nine-Palace Vellum Scroll Rack Furnishings
 * 5-6. Dual-Channel Dyeable Indigo Constellation Vestment & Meteor-Crystal Prism Astrolabe Visor
 * 7-8. Unit-Quaternion Rigged Meteoric-Silver Quarterstaff & Crystal-Chime Celesta Box
 * 9-10. Single-DrawCall Qingbai Lotus-Seed Porridge & Brass-Warmer Highland Frost-Tea Set
 * 11-12. SS-Plate Meteor-Glass Chronicle Prophecy Prism Relic & Zenith Meteor-Mana Volumetric Curtain
 */

import {
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  VolumetricWeatherCurtainProfileBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { ASTRAL_RECIPE_MAP } from './astralRecipes.js';
import { upgradeAstralCultureEntry } from './mastercraftPart1.js';
import {
  ASTRAL_DUAL_MATERIAL_KEYS,
  ASTRAL_SINGLE_CULINARY_MATERIAL_KEYS,
  buildAstralVisualHandle,
  buildGreedyAstralGeometryData,
} from './astralVoxelMesher.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3w_inst_crystal_chime_celesta_box.js';
import * as _p3Mod1 from './p3w_wep_meteoric_silver_quarterstaff.js';
import * as _p3s2Mod0 from './p3b_c3_as_bld_alabaster_zenith_observatory.js';
import * as _p3s2Mod1 from './p3b_c3_as_bld_starfall_vellum_cloister_library.js';
import * as _p45Mod0 from './p5d_highland_frost_tea_astrolabe_set.js';
import * as _p45Mod1 from './p5d_starlight_lotus_seed_porridge.js';
import * as _p45Mod2 from './p5f_armillary_astrologer_lectern.js';
import * as _p45Mod3 from './p5f_celestial_scroll_pigeonhole_rack.js';
import * as _p45Mod4 from './p5r_meteor_glass_chronicle_prism.js';

import * as _w7bS2Mod0 from './standalone/w7_weather_c3_as_weather_zenith_meteor_mana_curtain.js';
export const PACK_ID = 'pack_c3_culture_astral_monastic_order';
export const PACK_DOMAIN = 'cultures';
export const POLITY_ID = 'neutral_astral_monastic_order';

export const ASTRAL_POLITY_IDS = Object.freeze([POLITY_ID]);

export const BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'VolumetricWeatherCurtainProfileBase',
]);

function round6(n) {
  const v = Math.round(Number(n) * 1e6) / 1e6;
  return Object.is(v, -0) ? 0 : v;
}

function round4(n) {
  const v = Math.round(Number(n) * 1e4) / 1e4;
  return Object.is(v, -0) ? 0 : v;
}

export function eulerToUnitQuat(rx = 0, ry = 0, rz = 0) {
  const cx = Math.cos(rx * 0.5);
  const sx = Math.sin(rx * 0.5);
  const cy = Math.cos(ry * 0.5);
  const sy = Math.sin(ry * 0.5);
  const cz = Math.cos(rz * 0.5);
  const sz = Math.sin(rz * 0.5);

  const qx = sx * cy * cz + cx * sy * sz;
  const qy = cx * sy * cz - sx * cy * sz;
  const qz = cx * cy * sz + sx * sy * cz;
  const qw = cx * cy * cz - sx * sy * sz;
  const len = Math.hypot(qx, qy, qz, qw) || 1;

  return Object.freeze({
    x: round6(qx / len),
    y: round6(qy / len),
    z: round6(qz / len),
    w: round6(qw / len),
  });
}

function composeMat4(pos, quat, scale = { x: 1, y: 1, z: 1 }) {
  const { x, y, z, w } = quat;
  const x2 = x + x;
  const y2 = y + y;
  const z2 = z + z;
  const xx = x * x2;
  const xy = x * y2;
  const xz = x * z2;
  const yy = y * y2;
  const yz = y * z2;
  const zz = z * z2;
  const wx = w * x2;
  const wy = w * y2;
  const wz = w * z2;

  return Object.freeze([
    round6((1 - (yy + zz)) * scale.x),
    round6((xy + wz) * scale.x),
    round6((xz - wy) * scale.x),
    0,
    round6((xy - wz) * scale.y),
    round6((1 - (xx + zz)) * scale.y),
    round6((yz + wx) * scale.y),
    0,
    round6((xz + wy) * scale.z),
    round6((yz - wx) * scale.z),
    round6((1 - (xx + yy)) * scale.z),
    0,
    round6(pos.x),
    round6(pos.y),
    round6(pos.z),
    1,
  ]);
}

function makeSocketTransform(socketId, parentBoneId, pos, eulerRad = [0, 0, 0]) {
  const position = Object.freeze({
    x: round4(pos.x),
    y: round4(pos.y),
    z: round4(pos.z),
  });
  const rotation = eulerToUnitQuat(eulerRad[0] ?? 0, eulerRad[1] ?? 0, eulerRad[2] ?? 0);
  const scale = Object.freeze({ x: 1, y: 1, z: 1 });
  return Object.freeze({
    socketId,
    parentBoneId,
    position,
    rotation,
    scale,
    inheritScale: false,
    localMatrix: composeMat4(position, rotation, scale),
  });
}

function makeInteractionSocket(entityId, suffix, actionId, approachPos, contactPos, exitPos, yawRad = Math.PI, actorAnchor = 'feet', floorId = 0) {
  const id = `sock_${entityId}_${suffix}`;
  return Object.freeze({
    id,
    entityId,
    floorId,
    actionId,
    approachLocal: makeSocketTransform(`${id}_approach`, 'root', approachPos, [0, yawRad, 0]),
    contactLocal: makeSocketTransform(`${id}_contact`, 'root', contactPos, [0, yawRad, 0]),
    exitLocal: makeSocketTransform(`${id}_exit`, 'root', exitPos, [0, yawRad, 0]),
    actorAnchor,
    approachRadius: 0.72,
    facingTolerance: 0.3,
    alignDuration: 0.24,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

function makeAabbCollider(entityId, suffix, min, max, tag, floorId = 0, isTrigger = false) {
  return Object.freeze({
    id: `col_${entityId}_${suffix}`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger,
    ownerId: entityId,
    floorId,
    revision: 1,
    tag,
    bounds: Object.freeze({
      min: Object.freeze({ x: round4(min.x), y: round4(min.y), z: round4(min.z) }),
      max: Object.freeze({ x: round4(max.x), y: round4(max.y), z: round4(max.z) }),
    }),
  });
}

function makeIconRecipe(entityId, materialKeys = ASTRAL_DUAL_MATERIAL_KEYS, elevationDeg = 30) {
  return Object.freeze({
    recipeId: `icon_${entityId}`,
    assetId: entityId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${entityId}`,
    azimuthDeg: 38,
    elevationDeg,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([materialKeys[0]]),
    secondaryMaterialIds: Object.freeze([materialKeys[materialKeys.length - 1]]),
    fixedMaterialIds: Object.freeze([materialKeys[materialKeys.length - 1]]),
  });
}

function makeSplitBuildingWallColliders(entityId, bounds, doorCenterX, frontWallZ, doorClearWidthM, wallTopY) {
  const halfDoor = doorClearWidthM * 0.5;
  return Object.freeze([
    makeAabbCollider(entityId, 'foundation_plinth', { x: bounds.min.x, y: -2.5, z: bounds.min.z }, { x: bounds.max.x, y: 0.25, z: bounds.max.z }, 'foundation'),
    makeAabbCollider(entityId, 'north_wall', { x: bounds.min.x, y: 0.25, z: bounds.min.z }, { x: bounds.max.x, y: wallTopY, z: bounds.min.z + 0.5 }, 'wall_north'),
    makeAabbCollider(entityId, 'west_wall', { x: bounds.min.x, y: 0.25, z: bounds.min.z }, { x: bounds.min.x + 0.5, y: wallTopY, z: frontWallZ }, 'wall_west'),
    makeAabbCollider(entityId, 'east_wall', { x: bounds.max.x - 0.5, y: 0.25, z: bounds.min.z }, { x: bounds.max.x, y: wallTopY, z: frontWallZ }, 'wall_east'),
    makeAabbCollider(entityId, 'south_wall_left', { x: bounds.min.x, y: 0.25, z: frontWallZ - 0.5 }, { x: doorCenterX - halfDoor, y: wallTopY, z: frontWallZ }, 'wall_south_left'),
    makeAabbCollider(entityId, 'south_wall_right', { x: doorCenterX + halfDoor, y: 0.25, z: frontWallZ - 0.5 }, { x: bounds.max.x, y: wallTopY, z: frontWallZ }, 'wall_south_right'),
  ]);
}

/* ============================================================================
 * 1 & 2. Buildings (ArchitecturalMassingAndDecayBase, allowSubmergedBelowZero: true, min.y: -2.5)
 * ========================================================================== */

function createAstralBuildingEntry(spec) {
  const recipeFn = ASTRAL_RECIPE_MAP[spec.id];
  const bounds = Object.freeze({
    min: Object.freeze({ x: spec.boundsMin.x, y: -2.5, z: spec.boundsMin.z }),
    max: Object.freeze({ x: spec.boundsMax.x, y: spec.boundsMax.y, z: spec.boundsMax.z }),
  });

  const colliders = makeSplitBuildingWallColliders(
    spec.id,
    bounds,
    spec.doorCenterX,
    spec.frontWallZ,
    spec.doorClearWidthM,
    spec.wallTopY
  );

  const floors = Object.freeze(
    spec.floorTopYs.map((topY, idx) =>
      Object.freeze({
        id: spec.ownerNum * 10 + idx,
        domainId: 0,
        floorId: idx,
        ownerId: spec.ownerNum,
        bottomY: idx === 0 ? -2.5 : round4(topY - 0.25),
        topY,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: 17, // WALKABLE (1) | INDOOR (16)
        revision: 1,
      })
    )
  );

  const portalId = `portal_${spec.id}_main_entry`;
  const portals = Object.freeze([
    Object.freeze({
      id: portalId,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: spec.doorCenterX, y: 1.625, z: spec.frontWallZ }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: spec.doorClearWidthM,
      height: spec.doorClearHeightM,
      thresholdY: 0.25,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: 1.75, z: 0 }),
        halfExtents: Object.freeze({
          x: round4((bounds.max.x - bounds.min.x) * 0.42),
          y: 1.5,
          z: round4((bounds.max.z - bounds.min.z) * 0.42),
        }),
        orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      }),
      roofIds: Object.freeze([1]),
      wallIds: Object.freeze([1, 2, 3, 4]),
      adjacentPortals: Object.freeze([portalId]),
    }),
  ]);

  const buildingMeta = Object.freeze({
    buildingRole: spec.buildingRole,
    polityId: POLITY_ID,
    stories: spec.stories,
    prosperityStatesSupported: Object.freeze(['ruined', 'weathered', 'flourishing', 'prosperous']),
    doorClearWidthM: spec.doorClearWidthM,
    doorClearHeightM: spec.doorClearHeightM,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
  });

  const interactionSockets = Object.freeze([
    makeInteractionSocket(
      spec.id,
      'sanctuary_threshold',
      'enter_astral_sanctuary',
      { x: spec.doorCenterX, y: 0, z: spec.frontWallZ + 1.4 },
      { x: spec.doorCenterX, y: 0.25, z: spec.frontWallZ + 0.3 },
      { x: spec.doorCenterX, y: 0, z: spec.frontWallZ + 1.8 },
      Math.PI,
      'feet',
      0
    ),
  ]);

  const iconRecipe = makeIconRecipe(spec.id, ASTRAL_DUAL_MATERIAL_KEYS, 28);

  const budget = Object.freeze({
    category: 'building',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 320,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: 24000,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: 6,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ASTRAL_DUAL_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters || 0.12,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'building',
    domain: PACK_DOMAIN,
    baseClass: 'ArchitecturalMassingAndDecayBase',
    tags: Object.freeze([...spec.tags]),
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
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        polityId: POLITY_ID,
        massingTopology: spec.massingTopology,
        defaultConditionGrade: 'prosperous_dressed_stone',
        stories: spec.stories,
        voxelSize: spec.voxelSizeMeters || 0.12,
        primaryWidthM: spec.primaryWidthM,
        primaryDepthM: spec.primaryDepthM,
        primaryWallHeightM: spec.wallTopY,
        foundationSkirtDepthM: 2.5,
        doorSide: '+z',
      });
    },
    buildVisual(ctx = {}) {
      return buildAstralVisualHandle(spec.id, recipeFn, ctx, spec.declaredPrimitives);
    },
  });
}

/* ============================================================================
 * 3 & 4. Interior Furnishings (PlaceableInteriorFurnishingBase)
 * ========================================================================== */

function createAstralFurnishingEntry(spec) {
  const recipeFn = ASTRAL_RECIPE_MAP[spec.id];
  const bounds = Object.freeze({
    min: Object.freeze({ x: spec.boundsMin.x, y: 0, z: spec.boundsMin.z }),
    max: Object.freeze({ x: spec.boundsMax.x, y: spec.heightM, z: spec.boundsMax.z }),
  });

  const colliders = Object.freeze([
    makeAabbCollider(spec.id, 'body', bounds.min, bounds.max, spec.functionalSlotType),
  ]);

  const interactionSockets = Object.freeze(
    spec.sockets.map((s) =>
      makeInteractionSocket(
        spec.id,
        s.suffix,
        s.actionId,
        s.approachPos,
        s.contactPos,
        s.exitPos,
        s.yawRad,
        s.actorAnchor || 'feet',
        0
      )
    )
  );

  const iconRecipe = makeIconRecipe(spec.id, ASTRAL_DUAL_MATERIAL_KEYS, 30);

  const contributionSpec = Object.freeze({ ...spec.contributionSpec });

  const furnishingMeta = Object.freeze({
    functionalSlotType: spec.functionalSlotType,
    footprintW: spec.footprintW,
    footprintD: spec.footprintD,
    heightM: spec.heightM,
    requiresFrontAccessClearance: true,
    colliders,
    interactionSockets,
    contributionSpec,
    iconRecipe,
  });

  const budget = Object.freeze({
    category: 'furnishing',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 96,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: 4800,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ASTRAL_DUAL_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters || 0.036,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const buildVoxelMeshFn = (materials = null, voxelSize = spec.voxelSizeMeters || 0.036, variantSeed = 0, entity = null) => {
    const collector = recipeFn({ sharedMaterials: materials, variantSeed });
    const meshData = buildGreedyAstralGeometryData(collector, { variantSeed });
    return {
      furnishingId: entity?.id ?? spec.id,
      functionalSlotType: spec.functionalSlotType,
      voxelSizeM: voxelSize,
      isMicroVoxelConstruct: true,
      primitiveCount: meshData.primitiveCount,
      vertexCount: meshData.totalVertices,
      drawCalls: meshData.drawCalls,
      bounds: meshData.computedBounds,
      partTags: meshData.partTags,
    };
  };

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'furnishing',
    domain: PACK_DOMAIN,
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: Object.freeze([...spec.tags]),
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
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        functionalSlotType: spec.functionalSlotType,
        footprintW: spec.footprintW,
        footprintD: spec.footprintD,
        heightM: spec.heightM,
        voxelSize: spec.voxelSizeMeters || 0.036,
        purchaseCostGp: spec.purchaseCostGp,
        requiresFrontAccessClearance: true,
        contributionSpec,
        voxelPalette: spec.voxelPalette,
        buildVoxelMeshFn,
      });
    },
    buildVisual(ctx = {}) {
      return buildAstralVisualHandle(spec.id, recipeFn, ctx, spec.declaredPrimitives);
    },
  });
}

/* ============================================================================
 * 5 & 6. Cultural Garments (IsekaiRelicAndGuildArtifactBase, category: 'garment')
 * ========================================================================== */

function createAstralGarmentEntry(spec) {
  const recipeFn = ASTRAL_RECIPE_MAP[spec.id];
  const bounds = Object.freeze({
    min: Object.freeze({ x: spec.boundsMin.x, y: 0, z: spec.boundsMin.z }),
    max: Object.freeze({ x: spec.boundsMax.x, y: spec.boundsMax.y, z: spec.boundsMax.z }),
  });

  const colliders = Object.freeze([
    makeAabbCollider(spec.id, 'garment_shell', bounds.min, bounds.max, spec.slot, 0, true),
  ]);

  const iconRecipe = makeIconRecipe(spec.id, ASTRAL_DUAL_MATERIAL_KEYS, 24);

  const garmentMeta = Object.freeze({
    slot: spec.slot,
    shellLayer: spec.shellLayer,
    shellOffsetMeters: spec.shellOffsetMeters,
    bodyMask: Object.freeze([...spec.bodyMask]),
    preserveMask: Object.freeze([...spec.preserveMask]),
    requiredBones: Object.freeze([...spec.requiredBones]),
    clearanceByRegion: Object.freeze({ ...spec.clearanceByRegion }),
    incompatibleTags: Object.freeze([...spec.incompatibleTags]),
    dyeChannels: Object.freeze({
      primary: true,
      secondary: true,
      hardwareFixed: true,
    }),
    defaultPrimaryDyeId: spec.defaultPrimaryDyeId,
    defaultSecondaryDyeId: spec.defaultSecondaryDyeId,
    collectionId: 'astral_starfall_monastic',
    acquisitionChannels: Object.freeze(['astral_monastery_quartermaster', 'royal_tailor_guild']),
    iconRecipe,
  });

  const budget = Object.freeze({
    category: 'garment',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 84,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: 4200,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ASTRAL_DUAL_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'garment',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    garmentMeta,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: spec.requiredGuildPlateRank,
        appraisalDifficultyDc: 13,
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: spec.maskedNameZh,
          maskedLoreZh: '织物内衬绣有星陨修会暗记，经鉴定可确认星轨金线与陨星棱镜真品工艺。',
          apparentRarity: 'uncommon',
          disguisedStats: { weightKg: 1.2 },
          suspiciousAuraHintZh: '衣褶间流淌着宁静清冽的夜空星辉',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'blessed',
          trueRarity: 'rare',
          trueStats: spec.trueStats,
          passivePowers: spec.passivePowers,
          otherworldInscriptionZh: '星轨不忒，万象归寂',
        },
      });
      inst.polityId = POLITY_ID;
      inst.garmentMeta = garmentMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildAstralVisualHandle(spec.id, recipeFn, ctx, spec.declaredPrimitives);
    },
  });
}

/* ============================================================================
 * 7 & 8. Weapon & Musical Instrument (IsekaiRelicAndGuildArtifactBase, category: 'weapon_tool')
 * ========================================================================== */

function createAstralWeaponOrInstrumentEntry(spec) {
  const recipeFn = ASTRAL_RECIPE_MAP[spec.id];
  const bounds = Object.freeze({
    min: Object.freeze({ x: spec.boundsMin.x, y: 0, z: spec.boundsMin.z }),
    max: Object.freeze({ x: spec.boundsMax.x, y: spec.boundsMax.y, z: spec.boundsMax.z }),
  });

  const colliders = Object.freeze([
    makeAabbCollider(spec.id, 'item_body', bounds.min, bounds.max, 'weapon_tool'),
  ]);

  const primaryGrip = makeSocketTransform(
    `${spec.id}_primary_grip`,
    spec.primaryBone,
    spec.primaryGripPos,
    spec.primaryGripEuler
  );
  const secondaryGrip = makeSocketTransform(
    `${spec.id}_secondary_grip`,
    spec.secondaryBone,
    spec.secondaryGripPos,
    spec.secondaryGripEuler
  );
  const stowGrip = makeSocketTransform(
    `${spec.id}_stow_grip`,
    spec.stowBone,
    spec.stowGripPos,
    spec.stowGripEuler
  );

  const gripSockets = Object.freeze([primaryGrip, secondaryGrip, stowGrip]);

  const attachmentProfile = Object.freeze({
    primarySocket: spec.primarySocket,
    primaryGrip,
    secondarySocket: spec.secondarySocket,
    secondaryGrip,
    stowSocket: spec.stowSocket,
    stowGrip,
    inheritScale: false,
    clearanceShapes: colliders,
    exclusiveChannels: Object.freeze([...spec.exclusiveChannels]),
  });

  const iconRecipe = makeIconRecipe(spec.id, ASTRAL_DUAL_MATERIAL_KEYS, 26);

  const budget = Object.freeze({
    category: 'weapon_tool',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: 3000,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ASTRAL_DUAL_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters || 0.018,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'weapon_tool',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    gripSockets,
    attachmentProfile,
    budget,
    iconRecipe,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: spec.requiredGuildPlateRank,
        appraisalDifficultyDc: 15,
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: spec.maskedNameZh,
          maskedLoreZh: '器身镌刻观星修会天顶赤纬刻度，经鉴定即可唤醒陨星共鸣。',
          apparentRarity: 'uncommon',
          disguisedStats: { weightKg: spec.weightKg },
          suspiciousAuraHintZh: '轻叩器身时回荡清越如星夜钟磬的泛音',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'blessed',
          trueRarity: 'rare',
          trueStats: spec.trueStats,
          passivePowers: spec.passivePowers,
          otherworldInscriptionZh: spec.inscriptionZh,
        },
      });
      inst.polityId = POLITY_ID;
      inst.attachmentProfile = attachmentProfile;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildAstralVisualHandle(spec.id, recipeFn, ctx, spec.declaredPrimitives);
    },
  });
}

/* ============================================================================
 * 9 & 10. Monastic Culinary & Tableware (MonsterCulinaryIngredientAndDishBase, drawCalls: 1)
 * ========================================================================== */

function createAstralCulinaryEntry(spec) {
  const recipeFn = ASTRAL_RECIPE_MAP[spec.id];
  const bounds = Object.freeze({
    min: Object.freeze({ x: spec.boundsMin.x, y: 0, z: spec.boundsMin.z }),
    max: Object.freeze({ x: spec.boundsMax.x, y: spec.boundsMax.y, z: spec.boundsMax.z }),
  });

  const colliders = Object.freeze([
    makeAabbCollider(spec.id, 'dish_body', bounds.min, bounds.max, 'dish_tableware'),
  ]);

  const iconRecipe = makeIconRecipe(spec.id, ASTRAL_SINGLE_CULINARY_MATERIAL_KEYS, 34);

  const budget = Object.freeze({
    category: 'dish_tableware',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 48,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: 2400,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: 1,
    declaredDrawCalls: 1,
    sharedMaterialKeys: ASTRAL_SINGLE_CULINARY_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters || 0.017,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'dish_tableware',
    domain: PACK_DOMAIN,
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    createInstance() {
      return new MonsterCulinaryIngredientAndDishBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        entryKind: 'dish',
        sourceMonsterIds: spec.sourceMonsterIds,
        anatomicalPartId: spec.anatomicalPartId,
        prepRequirements: spec.prepRequirements,
        cookwareAndHeatSpec: spec.cookwareAndHeatSpec,
        nutritionAndBuffs: spec.nutritionAndBuffs,
        companionTastingHooks: spec.companionTastingHooks,
        defaultTastingLineZh: spec.defaultTastingLineZh,
      });
    },
    buildVisual(ctx = {}) {
      return buildAstralVisualHandle(spec.id, recipeFn, ctx, spec.declaredPrimitives);
    },
  });
}

/* ============================================================================
 * 11. Sacred SS-Rank Relic & 12. Volumetric Weather Curtain
 * ========================================================================== */

function createChroniclePrismRelicEntry() {
  const id = 'c3_as_relic_meteor_glass_chronicle_prism';
  const name = '纪元星陨琉璃预言方棱晶';
  const nameEn = 'Epochal Meteor-Glass Chronicle Prophecy Prism';
  const lore = '大陨星坠落观星峰顶时凝结的多面阶梯天青琉璃方碑，由四爪黄铜八角星框圣物座托举，晶心封存着先古星轨裂变与烬冠纪元更迭的金色星图脉冲。';
  const tags = [
    'cultures',
    'neutral_astral_monastic_order',
    'relic',
    'ss_plate',
    'meteor_glass',
    'stepped_octagonal_armillary_frame',
  ];
  const recipeFn = ASTRAL_RECIPE_MAP[id];
  const bounds = Object.freeze({
    min: Object.freeze({ x: -0.18, y: 0, z: -0.18 }),
    max: Object.freeze({ x: 0.18, y: 0.84, z: 0.18 }),
  });
  const colliders = Object.freeze([makeAabbCollider(id, 'relic_pedestal', bounds.min, bounds.max, 'relic')]);
  const iconRecipe = makeIconRecipe(id, ASTRAL_DUAL_MATERIAL_KEYS, 28);

  const budget = Object.freeze({
    category: 'relic',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 72,
    declaredPrimitives: 24,
    maxVertices: 3600,
    declaredVertices: 2400,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ASTRAL_DUAL_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: 0.02,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'relic',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze(tags),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id,
        name,
        nameEn,
        lore,
        tags,
        icon: iconRecipe.recipeId,
        artifactCategory: 'unidentified_relic',
        requiredGuildPlateRank: 'SS',
        appraisalDifficultyDc: 22,
        requiresTrueSightEye: true,
        unidentifiedMask: {
          maskedNameZh: '覆满星灰钙壳的青铜底座冷冽棱柱',
          maskedLoreZh: '表面凝结着高空坠落烧蚀的灰白玻璃壳，唯有真眼或 SS 级秘银山铜公会铭牌持有者方能窥见晶核内的纪元星轨。',
          apparentRarity: 'rare',
          disguisedStats: { weightKg: 6.4 },
          suspiciousAuraHintZh: '午夜子时晶柱内部会准时浮现十二道金色脉冲星芒',
        },
        revealedTrueState: {
          trueNameZh: name,
          trueLoreZh: lore,
          alignmentAspect: 'ancient_golden_kingdom',
          trueRarity: 'legendary',
          trueStats: {
            spellSaveDcBonus: 2,
            divinationInsightBonus: 4,
            radiantResistance: true,
          },
          passivePowers: ['zenith_starfall_foresight', 'astral_spell_refraction'],
          otherworldInscriptionZh: '第一纪星陨留痕，见证苍穹三度倾覆',
        },
      });
      inst.polityId = POLITY_ID;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildAstralVisualHandle(id, recipeFn, ctx, 24);
    },
  });
}

function createZenithMeteorManaCurtainEntry() {
  const id = 'c3_as_weather_zenith_meteor_mana_curtain';
  const name = '天顶流星微晶魔素幕';
  const nameEn = 'Zenith Meteor Micro-Crystal Mana Curtain';
  const lore = '观星峰晴朗寒夜特有的高层天象奇观，微缩陨星冰晶与金色星辉魔素沿天顶磁轨成束掠过夜空，落地化作清冽星霜，令奥术与观星冥想倍增澄明。';
  const tags = [
    'cultures',
    'neutral_astral_monastic_order',
    'weather_curtain',
    'meteor_shower',
    'mana_aurora_spores',
  ];
  const recipeFn = ASTRAL_RECIPE_MAP[id];
  const bounds = Object.freeze({
    min: Object.freeze({ x: -0.384, y: 0, z: -0.384 }),
    max: Object.freeze({ x: 0.384, y: 1.472, z: 0.384 }),
  });
  const colliders = Object.freeze([
    makeAabbCollider(id, 'curtain_volume', bounds.min, bounds.max, 'weather_curtain', 0, true),
  ]);
  const iconRecipe = makeIconRecipe(id, ASTRAL_DUAL_MATERIAL_KEYS, 22);

  const budget = Object.freeze({
    category: 'weather_curtain',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 32,
    declaredPrimitives: 18,
    maxVertices: 1600,
    declaredVertices: 1400,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ASTRAL_DUAL_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: 0.032,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'weather_curtain',
    domain: PACK_DOMAIN,
    baseClass: 'VolumetricWeatherCurtainProfileBase',
    tags: Object.freeze(tags),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    createInstance() {
      const inst = new VolumetricWeatherCurtainProfileBase({
        id,
        name,
        nameEn,
        lore,
        tags,
        icon: iconRecipe.recipeId,
        weatherStateKey: 'zenith_meteor_mana_curtain',
        seasonAffinity: 'winter',
        particleCurtainSpec: {
          morphology: 'mana_aurora_spores',
          maxParticleCount: 1600,
          curtainRadiusM: 52.0,
          curtainHeightM: 34.0,
          fallSpeedRangeMps: [1.2, 2.6],
          flutterFrequencyHz: 1.35,
          flutterAmplitudeM: 0.48,
          particleScaleRangeM: [0.06, 0.14],
          primaryHex: 0xbae6fd,
          secondaryHex: 0xffe89e,
          emissiveStrength: 1.25,
          opacity: 0.88,
          stretchAlongVelocityFactor: 1.85,
        },
        windVectorSpec: {
          dirX: 0.52,
          dirY: -0.22,
          dirZ: 0.34,
          baseWindSpeedMps: 2.6,
          gustAmplitudeMps: 1.1,
          gustFrequencyHz: 0.18,
          slantAngleRad: 0.24,
        },
        surfaceNormalOverlaySpec: {
          wetnessRippleFactor: 0.05,
          puddleCoverage: 0.0,
          snowAccumulationTopNormalFactor: 0.18,
          ashAccumulationTopNormalFactor: 0.0,
          petalOrLeafLitterFactor: 0.22,
          topNormalThreshold: 0.55,
          overlayTintHex: 0xdbeafe,
          wetRoughnessMultiplier: 0.88,
        },
        explorationAndCombatModifiers: {
          moveSpeedMultiplier: 1.04,
          rangedAccuracyMod: 1,
          stealthDetectionMultiplier: 1.12,
          fireSpellMultiplier: 1.0,
          lightningSpellMultiplier: 1.18,
          coldSpellMultiplier: 1.15,
          flyingMountClimbMod: 1.12,
          visibilityRadiusM: 185,
          ambientStatusAuraId: 'aura_astral_zenith_clarity',
        },
      });
      inst.polityId = POLITY_ID;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildAstralVisualHandle(id, recipeFn, ctx, 18);
    },
  });
}

/* ============================================================================
 * Assemble Exact 12 Cultural Entries for pack_c3_culture_astral_monastic_order
 * ========================================================================== */

export const ASTRAL_CULTURE_ENTRIES = Object.freeze(
  [
  // 1. Building - turret_gable observatory
  createAstralBuildingEntry({
    id: 'c3_as_bld_alabaster_zenith_observatory',
    ownerNum: 3071,
    name: '雪花石天顶折顶观星修院',
    nameEn: 'Alabaster Zenith Folded-Roof Astral Observatory',
    lore: '修筑于星陨山脊的雪花白石观星圣殿，下设两米半深青灰防冻条石地基裙座，主堂覆深靛折线石板顶，转角八角高塔托举巨型黄铜阶梯八角浑天星框与陨星琉璃信标。',
    tags: [
      'cultures',
      'neutral_astral_monastic_order',
      'building',
      'observatory',
      'turret_gable',
      'stepped_octagonal_armillary_frame',
    ],
    buildingRole: 'observatory_monastery',
    massingTopology: 'turret_gable',
    stories: 2,
    primaryWidthM: 8.5,
    primaryDepthM: 6.25,
    wallTopY: 6.0,
    voxelSizeMeters: 0.12,
    doorCenterX: -1.2,
    frontWallZ: 2.5,
    doorClearWidthM: 1.92,
    doorClearHeightM: 2.88,
    floorTopYs: [0.25, 3.5],
    boundsMin: { x: -4.14, z: -2.94 },
    boundsMax: { x: 4.14, y: 10.82, z: 2.94 },
    declaredPrimitives: 68,
    declaredVertices: 13800,
  }),

  // 2. Building - T_junction vellum cloister library
  createAstralBuildingEntry({
    id: 'c3_as_bld_starfall_vellum_cloister_library',
    ownerNum: 3072,
    name: '星陨抄本静思双翼藏书阁',
    nameEn: 'Starfall Vellum Cloister Dual-Wing Scriptorium Library',
    lore: '呈丁字双翼交汇格局的静思修院藏书阁，前翼为带尖拱门廊的雪花石柱廊阅览厅，后翼高耸抄本中殿镶嵌八角黄铜框陨星彩窗，屋脊交汇处竖立星晷铜灯塔。',
    tags: [
      'cultures',
      'neutral_astral_monastic_order',
      'building',
      'library',
      'T_junction',
      'stepped_octagonal_armillary_frame',
    ],
    buildingRole: 'scriptorium_library',
    massingTopology: 'T_junction',
    stories: 2,
    primaryWidthM: 9.5,
    primaryDepthM: 8.25,
    wallTopY: 6.25,
    voxelSizeMeters: 0.12,
    doorCenterX: 0.0,
    frontWallZ: 3.25,
    doorClearWidthM: 1.92,
    doorClearHeightM: 2.88,
    floorTopYs: [0.25, 3.25],
    boundsMin: { x: -4.56, z: -4.02 },
    boundsMax: { x: 4.56, y: 9.5, z: 4.02 },
    declaredPrimitives: 48,
    declaredVertices: 13800,
  }),

  // 3. Furnishing - workbench_anvil 2x1
  createAstralFurnishingEntry({
    id: 'c3_as_furn_armillary_astrologer_lectern',
    name: '黄铜八角星框观星阅书讲台',
    nameEn: 'Brass Octagonal-Armillary Astrologer Reading Lectern',
    lore: '胡桃木双柱与雪花石嵌板结合的修会星算台，倾斜案面摊开羊皮星表与黄铜平行尺，右侧铜柱稳托一具可校准赤纬的阶梯八角黄铜星框与陨星琉璃核。',
    tags: [
      'cultures',
      'neutral_astral_monastic_order',
      'furnishing',
      'workbench_anvil',
      'lectern',
      'stepped_octagonal_armillary_frame',
    ],
    functionalSlotType: 'workbench_anvil',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.56,
    purchaseCostGp: 192,
    voxelPalette: { primaryHex: 0x695447, secondaryHex: 0xcbc8be, accentHex: 0xc9a34e, emissiveHex: 0xbae6fd },
    voxelSizeMeters: 0.036,
    boundsMin: { x: -0.684, z: -0.306 },
    boundsMax: { x: 0.684, z: 0.306 },
    declaredPrimitives: 48,
    declaredVertices: 3800,
    contributionSpec: {
      comfortScoreDelta: 4,
      displaySlotCapacity: 2,
      storageSlotCapacity: 3,
      customerSeatCapacity: 0,
      lightRadiusM: 2.2,
    },
    sockets: [
      {
        suffix: 'chart_study_front',
        actionId: 'chart_stars_at_lectern',
        approachPos: { x: 0, y: 0, z: 0.92 },
        contactPos: { x: 0, y: 0, z: 0.6 },
        exitPos: { x: 0, y: 0, z: 1.06 },
        yawRad: Math.PI,
      },
    ],
  }),

  // 4. Furnishing - display_shelf 2x1
  createAstralFurnishingEntry({
    id: 'c3_as_furn_celestial_scroll_pigeonhole_rack',
    name: '星象羊皮卷宗九宫博古柜',
    nameEn: 'Nine-Palace Celestial Vellum Scroll Pigeonhole Cabinet',
    lore: '专供星陨藏书阁分类贮藏历代岁差星图的九宫分格高柜，底层设星盘铜扣防潮地柜，九宫格内整齐插满铜轴羊皮卷宗，柜顶冠以雪花石与陨星棱晶山花。',
    tags: [
      'cultures',
      'neutral_astral_monastic_order',
      'furnishing',
      'display_shelf',
      'scroll_rack',
    ],
    functionalSlotType: 'display_shelf',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.98,
    purchaseCostGp: 168,
    voxelPalette: { primaryHex: 0x4f4037, secondaryHex: 0xebe0b5, accentHex: 0xc9a34e, emissiveHex: 0xbae6fd },
    voxelSizeMeters: 0.034,
    boundsMin: { x: -0.646, z: -0.272 },
    boundsMax: { x: 0.646, z: 0.272 },
    declaredPrimitives: 54,
    declaredVertices: 3800,
    contributionSpec: {
      comfortScoreDelta: 4,
      displaySlotCapacity: 9,
      storageSlotCapacity: 9,
      customerSeatCapacity: 0,
      lightRadiusM: 1.2,
    },
    sockets: [
      {
        suffix: 'consult_scrolls_front',
        actionId: 'inspect_display_goods',
        approachPos: { x: 0, y: 0, z: 0.9 },
        contactPos: { x: 0, y: 0, z: 0.62 },
        exitPos: { x: 0, y: 0, z: 1.05 },
        yawRad: Math.PI,
      },
    ],
  }),

  // 5. Garment - upper_outfit (shellLayer 2, shellOffsetMeters 0.025)
  createAstralGarmentEntry({
    id: 'c3_as_garment_indigo_constellation_vestment',
    name: '观星修会暗靛金星轨修士礼袍',
    nameEn: 'Astral Order Midnight-Indigo Constellation Monastic Vestment',
    lore: '星陨观星修会司辰修士的正统宽袖百褶长袍，主布作深邃夜空暗靛，垂挂雪花白丝绸星绶，胸前固定一枚镶陨星青晶的阶梯八角黄铜星盘扣与金星轨钉饰。',
    tags: [
      'cultures',
      'neutral_astral_monastic_order',
      'garment',
      'upper_outfit',
      'monastic_vestment',
      'stepped_octagonal_armillary_frame',
    ],
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.025,
    voxelSizeMeters: 0.026,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R'],
    clearanceByRegion: {
      CHEST: 0.025,
      BACK: 0.025,
      ABDOMEN: 0.025,
      UPPER_ARM_L: 0.025,
      UPPER_ARM_R: 0.025,
    },
    incompatibleTags: [],
    defaultPrimaryDyeId: 'dye_astral_midnight_indigo',
    defaultSecondaryDyeId: 'dye_starfall_alabaster_silk',
    requiredGuildPlateRank: 'D',
    maskedNameZh: '绣有金线星点的深靛宽袖修道袍',
    trueStats: { acBonus: 1, arcanaSkillBonus: 2 },
    passivePowers: ['night_sky_meditation_focus'],
    boundsMin: { x: -0.26, z: -0.13 },
    boundsMax: { x: 0.26, y: 0.702, z: 0.13 },
    declaredPrimitives: 24,
    declaredVertices: 2400,
  }),

  // 6. Garment - face_accessory (shellLayer 3, shellOffsetMeters 0.034)
  createAstralGarmentEntry({
    id: 'c3_as_garment_prism_astrolabe_visor',
    name: '星陨水晶棱镜测星面饰',
    nameEn: 'Starfall Meteor-Crystal Prism Astrolabe Visor',
    lore: '观星测绘师夜间校对天顶赤纬所佩的精密面饰，绒布镜腿配金丝后系带，双目镶嵌八角黄铜游标镜框与多面切割陨星青晶棱镜，右外侧附可旋出的象限仰角尺。',
    tags: [
      'cultures',
      'neutral_astral_monastic_order',
      'garment',
      'face_accessory',
      'astrolabe_visor',
      'stepped_octagonal_armillary_frame',
    ],
    slot: 'face_accessory',
    shellLayer: 3,
    shellOffsetMeters: 0.034,
    voxelSizeMeters: 0.02,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head', 'neck'],
    clearanceByRegion: { NECK: 0.034 },
    incompatibleTags: ['closed_greathelm'],
    defaultPrimaryDyeId: 'dye_astral_midnight_indigo',
    defaultSecondaryDyeId: 'dye_starlight_gold_braid',
    requiredGuildPlateRank: 'C',
    maskedNameZh: '带游标刻度的双片青琉璃测镜',
    trueStats: { perceptionBonus: 2, darkvisionBonusM: 9 },
    passivePowers: ['starlight_refraction_sight'],
    boundsMin: { x: -0.2, z: -0.18 },
    boundsMax: { x: 0.2, y: 0.26, z: 0.18 },
    declaredPrimitives: 24,
    declaredVertices: 2200,
  }),

  // 7. Weapon - grip.R + grip.L, stow back.high
  createAstralWeaponOrInstrumentEntry({
    id: 'c3_as_wep_meteoric_silver_quarterstaff',
    name: '陨铁镶银星象刻度苦修长杖',
    nameEn: 'Meteoric-Iron Silver-Graduated Astral Ascetic Quarterstaff',
    lore: '苦修巡星武僧随身携行的铁桦木长杖，杖底包覆八角黑陨铁镦，杖身嵌满秘银天球度数游标环与双段暗靛皮握把，杖首八角银铜星框内悬有一枚微光陨星核。',
    tags: [
      'cultures',
      'neutral_astral_monastic_order',
      'weapon_tool',
      'quarterstaff',
      'monk_weapon',
      'stepped_octagonal_armillary_frame',
    ],
    primarySocket: 'grip.R',
    primaryBone: 'hand.R',
    primaryGripPos: { x: 0, y: 0.62, z: 0 },
    primaryGripEuler: [0, 0, 0],
    secondarySocket: 'grip.L',
    secondaryBone: 'hand.L',
    secondaryGripPos: { x: 0, y: 1.02, z: 0 },
    secondaryGripEuler: [0, 0, 0],
    stowSocket: 'back.high',
    stowBone: 'chest',
    stowGripPos: { x: 0.04, y: 0.85, z: -0.14 },
    stowGripEuler: [0, 0, 0.42],
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    requiredGuildPlateRank: 'C',
    weightKg: 2.1,
    maskedNameZh: '刻有细密银线刻度的沉重铁木长杖',
    trueStats: {
      handedness: 'versatile',
      damageDice: '1d6',
      versatileDamageDice: '1d8',
      damageType: 'bludgeoning',
      enchantmentBonus: 2,
    },
    passivePowers: ['meteoric_zenith_counterstrike', 'monastic_survey_plumb'],
    inscriptionZh: '行于大地，丈量苍穹',
    voxelSizeMeters: 0.018,
    boundsMin: { x: -0.072, z: -0.036 },
    boundsMax: { x: 0.072, y: 1.71, z: 0.036 },
    declaredPrimitives: 22,
    declaredVertices: 2500,
  }),

  // 8. Musical Instrument - grip.L + grip.R, stow back.low
  createAstralWeaponOrInstrumentEntry({
    id: 'c3_as_inst_crystal_chime_celesta_box',
    name: '星辉水晶音条共鸣八音琴匣',
    nameEn: 'Starlight Meteor-Crystal Chime Resonance Celesta Box',
    lore: '星陨修会晚祷颂星所用的便携胡桃木镶雪花石八音共鸣琴匣，掀开绘有星轨曲谱的琴盖可见六道长短递进的陨星水晶音条与黄铜共鸣腔，敲击时清音澄澈入魂。',
    tags: [
      'cultures',
      'neutral_astral_monastic_order',
      'weapon_tool',
      'instrument',
      'celesta_box',
    ],
    primarySocket: 'grip.L',
    primaryBone: 'hand.L',
    primaryGripPos: { x: -0.18, y: 0.11, z: 0 },
    primaryGripEuler: [0, 0, 0],
    secondarySocket: 'grip.R',
    secondaryBone: 'hand.R',
    secondaryGripPos: { x: 0.18, y: 0.14, z: 0.02 },
    secondaryGripEuler: [0.18, 0, 0],
    stowSocket: 'back.low',
    stowBone: 'spine',
    stowGripPos: { x: 0, y: 0.16, z: -0.16 },
    stowGripEuler: [0, 1.570796, 0],
    exclusiveChannels: ['HAND_L', 'HAND_R', 'BACK_CENTER'],
    requiredGuildPlateRank: 'C',
    weightKg: 3.4,
    maskedNameZh: '嵌有半透明青晶条的雕花胡桃木匣',
    trueStats: {
      instrumentFamily: 'percussion_crystal_celesta',
      bardicPerformanceBonus: 3,
      enchantmentBonus: 2,
    },
    passivePowers: ['harmonic_starlight_calm', 'astral_lullaby_resonance'],
    inscriptionZh: '八音循轨，静夜聆星',
    voxelSizeMeters: 0.018,
    boundsMin: { x: -0.243, z: -0.153 },
    boundsMax: { x: 0.243, y: 0.396, z: 0.153 },
    declaredPrimitives: 34,
    declaredVertices: 2400,
  }),

  // 9. Monastic Culinary Dish 1 (single draw call)
  createAstralCulinaryEntry({
    id: 'c3_as_dish_starlight_lotus_seed_porridge',
    name: '青白瓷钵桂花冰糖银耳莲子羹',
    nameEn: 'Qingbai Porcelain Alms-Bowl Osmanthus Snow-Fungus Lotus Porridge',
    lore: '观星修士彻夜守望天顶后的润燥清供，檀木垫上安放八角影青白瓷钵，晶莹冰糖银耳羹中浮沉着去芯粉糯白莲子、金桂花瓣与红枸杞，清甜宁神。',
    tags: [
      'cultures',
      'neutral_astral_monastic_order',
      'dish_tableware',
      'monastic_cuisine',
      'octagonal_platter',
    ],
    voxelSizeMeters: 0.017,
    boundsMin: { x: -0.1445, z: -0.136 },
    boundsMax: { x: 0.1445, y: 0.204, z: 0.136 },
    declaredPrimitives: 26,
    declaredVertices: 2100,
    sourceMonsterIds: ['flora_starfall_alpine_tremella'],
    anatomicalPartId: 'gelatinous_frond_and_lotus_core',
    prepRequirements: [
      {
        stepId: 'core_bitter_lotus_plumule',
        method: 'detoxify',
        labelZh: '竹签剔净莲芯温水泡发雪耳',
        checkSkill: '巧手',
        checkDc: 11,
        mandatoryForEdibility: true,
        failurePenaltyType: 'bitter_plumule_astringency',
        failureDescZh: '残存苦莲芯与木屑令甜羹发苦涩喉',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'dwarven_stockpot',
      heatLevel: 'gentle_simmer',
      cookDurationSec: 20,
      requiredIngredients: [
        { ingredientId: 'alpine_snow_tremella', qty: 1 },
        { ingredientId: 'white_lotus_seeds', qty: 2 },
      ],
      optionalSeasonings: ['rock_sugar', 'golden_osmanthus', 'wolfberries'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 480,
      satietyRestore: 42,
      hpRestore: 18,
      manaRestore: 30,
      durationMinutes: 60,
      statModifiers: { WIS: 2 },
      resistancesGranted: ['psychic'],
      statusCures: ['exhaustion_mild'],
      wellFedBuffId: 'buff_meal_c3_as_starlight_lotus_porridge',
      wellFedBuffNameZh: '桂花莲羹澄心定神',
    },
    companionTastingHooks: {
      comp_elf_mage: {
        rating: 'love',
        lineZh: '胶质清润而不甜腻，金桂幽香让紧绷了一整夜的精神彻底舒缓下来。',
        dubiousLineZh: '莲芯没剔干净，一口咬下去苦得直皱眉。',
        moraleDelta: 9,
        affinityDelta: 6,
      },
    },
    defaultTastingLineZh: '青白瓷钵温润贴手，银耳软糯胶滑，莲子粉甜回甘。',
  }),

  // 10. Monastic Culinary Dish 2 (single draw call)
  createAstralCulinaryEntry({
    id: 'c3_as_dish_highland_frost_tea_astrolabe_set',
    name: '黄铜温炉星纹白瓷壶高山云雾茶',
    nameEn: 'Brass Warmer Star-Porcelain Teapot of Highland Frost-Mist Tea',
    lore: '镌刻星轨度数的八角黄铜茶盘上，镂空红炭小铜炉温着青花星纹八角白瓷执壶，旁列两只白瓷品茗杯，茶汤澄碧透亮，饮之驱散高寒夜露、耳目清明。',
    tags: [
      'cultures',
      'neutral_astral_monastic_order',
      'dish_tableware',
      'tea_set',
      'octagonal_platter',
    ],
    voxelSizeMeters: 0.017,
    boundsMin: { x: -0.17, z: -0.136 },
    boundsMax: { x: 0.17, y: 0.323, z: 0.136 },
    declaredPrimitives: 22,
    declaredVertices: 2200,
    sourceMonsterIds: ['flora_zenith_frost_camellia'],
    anatomicalPartId: 'silver_tip_bud_leaves',
    prepRequirements: [
      {
        stepId: 'pan_kill_green_frost_buds',
        method: 'sun_dry',
        labelZh: '萎凋杀青筛老梗活火雪水冲瀹',
        checkSkill: '自然',
        checkDc: 12,
        mandatoryForEdibility: true,
        failurePenaltyType: 'raw_tannin_stomach_chill',
        failureDescZh: '杀青不透且沸水烫焦嫩芽，茶汤苦涩伤胃',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'dwarven_stockpot',
      heatLevel: 'gentle_simmer',
      cookDurationSec: 10,
      requiredIngredients: [
        { ingredientId: 'zenith_frost_tea_buds', qty: 2 },
        { ingredientId: 'melted_glacier_snow_water', qty: 1 },
      ],
      optionalSeasonings: ['dried_jasmine_petal'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 160,
      satietyRestore: 18,
      hpRestore: 12,
      manaRestore: 36,
      durationMinutes: 65,
      statModifiers: { INT: 2, WIS: 1 },
      resistancesGranted: ['cold', 'charm'],
      statusCures: ['charmed', 'drowsy'],
      wellFedBuffId: 'buff_meal_c3_as_highland_frost_tea',
      wellFedBuffNameZh: '高山云雾清茗醒神',
    },
    companionTastingHooks: {
      comp_elf_mage: {
        rating: 'love',
        lineZh: '活火雪水烹出的云雾银毫兰香悠长，连晦涩的星象残卷都豁然贯通了。',
        dubiousLineZh: '水温过高把嫩芽烫熟闷黄了，满口苦涩茶碱味。',
        moraleDelta: 10,
        affinityDelta: 6,
      },
    },
    defaultTastingLineZh: '黄铜炭炉微火保温，白瓷盏中碧绿茶汤入口鲜爽，喉底生津。',
  }),

  // 11. Sacred Relic (SS Plate)
  createChroniclePrismRelicEntry(),

  // 12. Volumetric Weather Curtain
  createZenithMeteorManaCurtainEntry(),
  ].map(upgradeAstralCultureEntry)
);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  craftTier: 'v3_mastercraft',
  domain: PACK_DOMAIN,
  polityIds: ASTRAL_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ASTRAL_CULTURE_ENTRIES,

  async load(scope = null) {
    const instances = Object.freeze(
      ASTRAL_CULTURE_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;
    const loadedHandle = Object.freeze({
      packId: PACK_ID,
      entries: ASTRAL_CULTURE_ENTRIES,
      instances,
      get disposed() {
        return disposed;
      },
      dispose() {
        disposed = true;
      },
    });
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      scope.onDispose(() => loadedHandle.dispose());
    }
    return loadedHandle;
  },

  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c3_as_inst_crystal_chime_celesta_box: Object.freeze({ mod: _p3Mod0, vs: 0.006, span: Object.freeze([60, 44, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.168, y: 0.0, z: -0.114 }), max: Object.freeze({ x: 0.168, y: 0.246, z: 0.114 }) }) }),
  c3_as_wep_meteoric_silver_quarterstaff: Object.freeze({ mod: _p3Mod1, vs: 0.008, span: Object.freeze([44, 240, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.14, y: 0.0, z: -0.116 }), max: Object.freeze({ x: 0.14, y: 1.888, z: 0.116 }) }) }),
  c3_as_bld_alabaster_zenith_observatory: Object.freeze({ mod: _p3s2Mod0, vs: 0.1, span: Object.freeze([136, 136, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.45, y: 0.0, z: -4.95 }), max: Object.freeze({ x: 5.45, y: 13.2, z: 4.95 }) }), kineticParts: [{"node": "zenith_armillary_sphere", "kind": "zenith_armillary_sphere", "mode": "rotate", "axis": [0, 1, 0], "pivot": [0, 12.3, 0], "amplitude": 1.2, "periodSec": 12, "phase": 0}, {"node": "zenith_refracting_telescope", "kind": "zenith_refracting_telescope", "mode": "rotate", "axis": [0, 1, 0], "pivot": [0, 7.6, 0], "amplitude": 0.75, "periodSec": 9.5, "phase": 0.8}], furnishingMeta: {"buildingRole": "astral_zenith_observatory", "storageProfile": {"kind": "astral_scroll_archive", "slots": 20}, "interactionSockets": [{"id": "socket_south_star_dial_portal", "role": "entrance", "approachLocal": {"position": {"x": 0, "y": 0, "z": 5.4}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 4.5}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 3.6}}}, {"id": "socket_star_chart_lectern", "role": "text", "approachLocal": {"position": {"x": 0, "y": 0, "z": -1.6}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": -2.2}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": -1.4}}}, {"id": "socket_astral_scroll_archive", "role": "storage", "approachLocal": {"position": {"x": 0, "y": 3.2, "z": -2.8}}, "contactLocal": {"position": {"x": 0, "y": 3.2, "z": -3.4}}, "exitLocal": {"position": {"x": 0, "y": 3.2, "z": -2.4}}}, {"id": "socket_zenith_telescope", "role": "control", "part": "zenith_refracting_telescope", "approachLocal": {"position": {"x": 0, "y": 6.4, "z": 1.2}}, "contactLocal": {"position": {"x": 0, "y": 6.4, "z": 0.7}}, "exitLocal": {"position": {"x": 0, "y": 6.4, "z": 1.5}}}, {"id": "socket_zenith_armillary", "role": "control", "part": "zenith_armillary_sphere", "approachLocal": {"position": {"x": 0, "y": 6.4, "z": -1.2}}, "contactLocal": {"position": {"x": 0, "y": 6.4, "z": -0.8}}, "exitLocal": {"position": {"x": 0, "y": 6.4, "z": -1.6}}}]} }),
  c3_as_bld_starfall_vellum_cloister_library: Object.freeze({ mod: _p3s2Mod1, vs: 0.08, span: Object.freeze([160, 148, 144]), bounds: Object.freeze({ min: Object.freeze({ x: -5.4, y: 0.0, z: -4.48 }), max: Object.freeze({ x: 5.4, y: 11.28, z: 4.48 }) }), kineticParts: [{"id": "reading_hall_armillary_chandelier", "node": "cloister_armillary_chandelier", "kind": "spin", "axis": [0, 1, 0], "pivot": [-0.16, 5.76, -0.72], "speedRadPerSec": 0.25}, {"id": "cupola_astrolabe_finial", "node": "cloister_cupola_star_finial", "kind": "spin", "axis": [0, 1, 0], "pivot": [-0.16, 10.72, -0.72], "speedRadPerSec": 0.35}, {"id": "cloister_vespers_reading_bell", "node": "cloister_bell_chime", "kind": "pendulum", "axis": [1, 0, 0], "pivot": [-0.16, 3.28, 3.76], "amplitudeRad": 0.16, "speedRadPerSec": 1.8}], furnishingMeta: {"category": "scriptorium_library", "stories": 2, "floors": 2, "interactionSockets": [{"id": "sock_south_cloister_portal", "kind": "portal", "position": {"x": -0.16, "y": 0.16, "z": 2.88}, "approachLocal": {"position": {"x": -0.16, "y": 0.16, "z": 3.68}}, "contactLocal": {"position": {"x": -0.16, "y": 0.16, "z": 2.72}}, "exitLocal": {"position": {"x": -0.16, "y": 0.16, "z": 1.76}}, "facingDeg": 180}, {"id": "sock_chandelier_winch", "kind": "control", "position": {"x": -0.16, "y": 3.28, "z": 1.6}, "approachLocal": {"position": {"x": -0.16, "y": 3.28, "z": 1.2}}, "contactLocal": {"position": {"x": -0.16, "y": 3.28, "z": 1.68}}, "exitLocal": {"position": {"x": -0.16, "y": 3.28, "z": 1.2}}, "facingDeg": 0}, {"id": "sock_cupola_dial_control", "kind": "control", "position": {"x": 1.76, "y": 3.28, "z": -0.72}, "approachLocal": {"position": {"x": 1.28, "y": 3.28, "z": -0.72}}, "contactLocal": {"position": {"x": 1.84, "y": 3.28, "z": -0.72}}, "exitLocal": {"position": {"x": 1.28, "y": 3.28, "z": -0.72}}, "facingDeg": 90}, {"id": "sock_vespers_bell_cord", "kind": "control", "position": {"x": -1.44, "y": 0.16, "z": 3.52}, "approachLocal": {"position": {"x": -1.44, "y": 0.16, "z": 4}}, "contactLocal": {"position": {"x": -1.44, "y": 0.16, "z": 3.44}}, "exitLocal": {"position": {"x": -1.44, "y": 0.16, "z": 4}}, "facingDeg": 180}, {"id": "sock_vellum_lectern_desk", "kind": "inspect", "position": {"x": -0.16, "y": 0.16, "z": -0.08}, "approachLocal": {"position": {"x": -0.16, "y": 0.16, "z": 0.4}}, "contactLocal": {"position": {"x": -0.16, "y": 0.16, "z": -0.24}}, "exitLocal": {"position": {"x": -0.16, "y": 0.16, "z": 0.4}}, "facingDeg": 180}]} }),
  c3_as_dish_highland_frost_tea_astrolabe_set: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([58, 44, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.135, y: 0.0, z: -0.135 }), max: Object.freeze({ x: 0.135, y: 0.222, z: 0.135 }) }) }),
  c3_as_dish_starlight_lotus_seed_porridge: Object.freeze({ mod: _p45Mod1, vs: 0.006, span: Object.freeze([52, 26, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.117, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.117, y: 0.138, z: 0.117 }) }) }),
  c3_as_furn_armillary_astrologer_lectern: Object.freeze({ mod: _p45Mod2, vs: 0.02, span: Object.freeze([74, 108, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.7, y: 0.0, z: -0.48 }), max: Object.freeze({ x: 0.7, y: 2.16, z: 0.48 }) }) }),
  c3_as_furn_celestial_scroll_pigeonhole_rack: Object.freeze({ mod: _p45Mod3, vs: 0.017, span: Object.freeze([92, 128, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.68, y: 0.0, z: -0.306 }), max: Object.freeze({ x: 0.68, y: 2.176, z: 0.306 }) }) }),
  c3_as_relic_meteor_glass_chronicle_prism: Object.freeze({ mod: _p45Mod4, vs: 0.01, span: Object.freeze([54, 68, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.215, y: 0.0, z: -0.215 }), max: Object.freeze({ x: 0.215, y: 0.65, z: 0.215 }) }) }),
  c3_as_weather_zenith_meteor_mana_curtain: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([57, 52, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -1.425, y: 0, z: -1.4 }), max: Object.freeze({ x: 1.425, y: 2.6, z: 1.4 }) }) }),
});
import { applyWave15cV2Pack } from '../../wardrobe/wave15c_v2/wire.js';
import * as _w15cMod0 from '../../wardrobe/wave15c_v2/c3_as_garment_prism_astrolabe_visor.js';
const _WAVE15C_V2_OVERRIDES = Object.freeze({
  c3_as_garment_prism_astrolabe_visor: _w15cMod0,
});
import { applyWave17bV2Pack } from '../../wardrobe/wave17b_v2/wire.js';
import * as _w17bMod0 from '../../wardrobe/wave17b_v2/c3_as_garment_indigo_constellation_vestment.js';
const _WAVE17B_V2_OVERRIDES = Object.freeze({
  c3_as_garment_indigo_constellation_vestment: _w17bMod0,
});
export const pack = applyWave17bV2Pack(
  applyWave15cV2Pack(
  applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES),
  _WAVE15C_V2_OVERRIDES
),
  _WAVE17B_V2_OVERRIDES
);

export default pack;
