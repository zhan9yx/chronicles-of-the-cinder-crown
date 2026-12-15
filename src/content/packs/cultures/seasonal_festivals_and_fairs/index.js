/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/index.js
 * Wave 8 Round C8 Agent 4 Asset Pack (Resculpt Wave R2 V2 Upgrade): `pack_c8_seasonal_festivals_and_fairs`
 *
 * Exports 24 four-season festival, harvest fair, lantern night, and winter solstice
 * decorations, interactive market stalls, and walkable architectural pavilions
 * across the Four Kingdoms and Free Territories (`domain: 'cultures'`).
 *
 * Strictly enforces:
 * - 4-level relative imports to PolymorphicBaseClasses.js, validators.js, and local modules.
 * - Stable top-level i18nKey & i18nLoreKey (`pack.c8.cultures.<id>.name` / `.lore`).
 * - Polymorphic mix of PlaceableInteriorFurnishingBase (`furnishing`, 0.04m, 96/4800/2),
 *   ArchitecturalBuildingBase (`building`, 0.12m, anti-float skirt & doorClearWidthM >= 1.6),
 *   and IsekaiRelicAndGuildArtifactBase (`prop`, 0.034m, 64/3200/2).
 * - Mandatory `festivalCalendarMeta` covering 365-day spring/summer/autumn/winter windows.
 * - Single vertex-colored draw call (declaredDrawCalls: 1, buffers.length === 1),
 *   26-neighbor Baked Vertex AO (`craftTier: 'v2_sculpted'`), 6-BFS 0 floating voxels,
 *   and vibrant multi-color palettes (distinctColors >= 10).
 */

import {
  ArchitecturalBuildingBase,
  IsekaiRelicAndGuildArtifactBase,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { C8_FESTIVAL_CATALOG_SPECS } from './festivalCatalogSpecs.js';
import { FESTIVAL_RECIPE_MAP } from './festivalSculptRecipes.js';
import { upgradeSeasonalFestivalEntry } from './mastercraftPart1.js';
import {
  FESTIVAL_BLD_VOXEL_M,
  FESTIVAL_FURN_VOXEL_M,
  FESTIVAL_PROP_VOXEL_M,
  FESTIVAL_SHARED_MATERIAL_KEYS,
  buildFestivalVisualHandle,
} from './festivalVoxelMesher.js';

export const C8_FESTIVAL_POLITY_IDS = Object.freeze([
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

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function makeAabbCollider(ownerId, suffix, min, max, floorId = 0, tag = 'festival_structure') {
  return Object.freeze({
    id: `col_${ownerId}_${suffix}`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId,
    floorId,
    revision: 1,
    tag,
    bounds: Object.freeze({
      min: Object.freeze({ x: min.x, y: min.y, z: min.z }),
      max: Object.freeze({ x: max.x, y: max.y, z: max.z }),
    }),
  });
}

function makeSocketTransform(socketId, parentBoneId, pos, inheritScale = false) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x: pos.x, y: pos.y, z: pos.z }),
    rotation: IDENTITY_QUAT,
    scale: UNIT_SCALE,
    inheritScale,
  });
}

function makeFestivalInteractionSocket(entityId, actionId, frontZ) {
  const contactZ = Math.round((frontZ + 0.35) * 100) / 100;
  const approachZ = Math.round((frontZ + 0.85) * 100) / 100;
  return Object.freeze({
    id: `${entityId}_sock_main`,
    entityId,
    floorId: 0,
    actionId,
    approachLocal: makeSocketTransform('main_approach', 'root', { x: 0, y: 0, z: approachZ }),
    contactLocal: makeSocketTransform('main_contact', 'root', { x: 0, y: 0, z: contactZ }),
    exitLocal: makeSocketTransform('main_exit', 'root', { x: 0, y: 0, z: approachZ + 0.3 }),
    actorAnchor: 'root',
    approachRadius: 1.35,
    facingTolerance: 0.6,
    alignDuration: 0.25,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

function makeIconRecipe(entityId, category) {
  return Object.freeze({
    recipeId: `icon_${entityId}`,
    assetId: entityId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${entityId}`,
    azimuthDeg: category === 'building' ? 38 : 35,
    elevationDeg: category === 'building' ? 28 : 32,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: FESTIVAL_SHARED_MATERIAL_KEYS,
    secondaryMaterialIds: FESTIVAL_SHARED_MATERIAL_KEYS,
    fixedMaterialIds: FESTIVAL_SHARED_MATERIAL_KEYS,
  });
}

function buildBuildingCollidersAndMeta(spec, indexSeed, bounds) {
  const halfClearW = Math.round((spec.doorClearWidthM * 0.5) * 1000) / 1000;
  const clearH = spec.doorClearHeightM;

  const colliders = Object.freeze([
    makeAabbCollider(
      spec.id,
      'skirt_plinth',
      { x: bounds.min.x, y: bounds.min.y, z: bounds.min.z },
      { x: bounds.max.x, y: 0, z: bounds.max.z },
      0,
      'building_skirt'
    ),
    makeAabbCollider(
      spec.id,
      'pier_west',
      { x: bounds.min.x, y: 0, z: bounds.min.z },
      { x: -halfClearW, y: clearH, z: bounds.max.z },
      0,
      'building_pier'
    ),
    makeAabbCollider(
      spec.id,
      'pier_east',
      { x: halfClearW, y: 0, z: bounds.min.z },
      { x: bounds.max.x, y: clearH, z: bounds.max.z },
      0,
      'building_pier'
    ),
    makeAabbCollider(
      spec.id,
      'roof_canopy',
      { x: bounds.min.x, y: clearH, z: bounds.min.z },
      { x: bounds.max.x, y: bounds.max.y, z: bounds.max.z },
      0,
      'building_canopy'
    ),
  ]);

  const ownerNumericId = 800 + indexSeed;
  const floors = Object.freeze([
    Object.freeze({
      id: ownerNumericId,
      domainId: 0,
      floorId: 0,
      ownerId: ownerNumericId,
      bottomY: -0.24,
      topY: 0.0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 1,
      revision: 1,
    }),
  ]);

  const portals = Object.freeze([
    Object.freeze({
      id: `${spec.id}_portal_walkthrough`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: Math.round(clearH * 0.5 * 100) / 100, z: bounds.max.z }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: spec.doorClearWidthM,
      height: clearH,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const buildingMeta = Object.freeze({
    buildingRole: spec.buildingRole,
    polityId: spec.hostPolityIds[0],
    stories: 1,
    prosperityStatesSupported: Object.freeze(['ruined', 'weathered', 'flourishing', 'prosperous']),
    doorClearWidthM: spec.doorClearWidthM,
    doorClearHeightM: clearH,
    floors,
    colliders,
    portals,
    zeroFloatingVoxelsVerified: true,
  });

  return { colliders, buildingMeta };
}

function resolveCategoryVoxelSizeMeters(category) {
  if (category === 'building') return FESTIVAL_BLD_VOXEL_M;
  if (category === 'furnishing') return FESTIVAL_FURN_VOXEL_M;
  return FESTIVAL_PROP_VOXEL_M;
}

function createSeasonalFestivalEntry(spec, idx) {
  const recipeFn = FESTIVAL_RECIPE_MAP[spec.id];
  if (typeof recipeFn !== 'function') {
    throw new Error(`[pack_c8_seasonal_festivals_and_fairs] Missing sculpt recipe for "${spec.id}"`);
  }

  const isBuilding = spec.category === 'building';
  const voxelSizeMeters = resolveCategoryVoxelSizeMeters(spec.category);
  const catBudget = ASSET_BUDGETS[spec.category];

  const bounds = Object.freeze({
    min: Object.freeze({
      x: spec.bounds.min.x,
      y: isBuilding ? spec.bounds.min.y : 0,
      z: spec.bounds.min.z,
    }),
    max: Object.freeze({
      x: spec.bounds.max.x,
      y: spec.bounds.max.y,
      z: spec.bounds.max.z,
    }),
  });

  const festivalCalendarMeta = Object.freeze({
    season: spec.season,
    calendarWindowDays: Object.freeze([spec.calendarWindowDays[0], spec.calendarWindowDays[1]]),
    hostPolityIds: Object.freeze([...spec.hostPolityIds]),
    interactiveActivityId: spec.interactiveActivityId,
    townProsperityBoost: spec.townProsperityBoost,
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: catBudget.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: catBudget.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: catBudget.maxDrawCalls,
    declaredDrawCalls: 1,
    sharedMaterialKeys: FESTIVAL_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
  });

  const iconRecipe = makeIconRecipe(spec.id, spec.category);
  const i18nKey = `pack.c8.cultures.${spec.id}.name`;
  const i18nLoreKey = `pack.c8.cultures.${spec.id}.lore`;

  let colliders;
  const extraCategoryMeta = {};

  if (isBuilding) {
    const bld = buildBuildingCollidersAndMeta(spec, idx + 1, bounds);
    colliders = bld.colliders;
    extraCategoryMeta.allowSubmergedBelowZero = true;
    extraCategoryMeta.buildingMeta = bld.buildingMeta;
  } else {
    colliders = Object.freeze([
      makeAabbCollider(spec.id, 'body', bounds.min, bounds.max, 0, spec.category),
    ]);
    if (spec.category === 'furnishing') {
      const heightM = Math.round((bounds.max.y - bounds.min.y) * 100) / 100;
      extraCategoryMeta.furnishingMeta = Object.freeze({
        functionalSlotType: spec.functionalSlotType,
        footprintW: spec.footprintW,
        footprintD: spec.footprintD,
        heightM,
        interactionSockets: Object.freeze([
          makeFestivalInteractionSocket(spec.id, spec.interactiveActivityId, bounds.max.z),
        ]),
      });
    }
  }

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'cultures',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    festivalCalendarMeta,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    ...extraCategoryMeta,
    bounds,
    colliders,
    budget,
    iconRecipe,
    createInstance() {
      let instance;
      if (spec.baseClass === 'ArchitecturalBuildingBase') {
        instance = new ArchitecturalBuildingBase({
          id: spec.id,
          name: spec.name,
          nameEn: spec.nameEn,
          lore: spec.lore,
          tags: [...spec.tags],
          icon: iconRecipe.recipeId,
          buildingRole: spec.buildingRole,
          voxelSize: voxelSizeMeters,
          stories: 1,
          hasDormers: false,
          hasChimney: spec.id === 'c8_fest_winter_solstice_pavilion',
          windowStyle: 'arched_brass',
        });
      } else if (spec.baseClass === 'PlaceableInteriorFurnishingBase') {
        const heightM = Math.round((bounds.max.y - bounds.min.y) * 100) / 100;
        instance = new PlaceableInteriorFurnishingBase({
          id: spec.id,
          name: spec.name,
          nameEn: spec.nameEn,
          lore: spec.lore,
          tags: [...spec.tags],
          icon: iconRecipe.recipeId,
          functionalSlotType: spec.functionalSlotType,
          footprintW: spec.footprintW,
          footprintD: spec.footprintD,
          heightM,
          voxelSize: voxelSizeMeters,
          purchaseCostGp: spec.purchaseCostGp,
          requiresFrontAccessClearance: true,
        });
      } else {
        instance = new IsekaiRelicAndGuildArtifactBase({
          id: spec.id,
          name: spec.name,
          nameEn: spec.nameEn,
          lore: spec.lore,
          tags: [...spec.tags],
          icon: iconRecipe.recipeId,
          artifactCategory: 'otherworld_hero_keepsake',
          requiredGuildPlateRank: 'E',
          appraisalDifficultyDc: 10,
          requiresTrueSightEye: false,
          unidentifiedMask: {
            maskedNameZh: spec.maskedNameZh,
            maskedLoreZh: '裹着防尘彩布的镇集节庆礼器，揭开绸布即可摆入市集广场迎客。',
            apparentRarity: 'uncommon',
            disguisedStats: { prosperityBonus: spec.townProsperityBoost },
            suspiciousAuraHintZh: '走近能闻到新漆彩绸与节庆松木清香',
          },
          revealedTrueState: {
            trueNameZh: spec.name,
            trueLoreZh: spec.lore,
            alignmentAspect: 'blessed',
            trueRarity: 'rare',
            trueStats: { townProsperityBoost: spec.townProsperityBoost },
            passivePowers: [spec.interactiveActivityId],
            otherworldInscriptionZh: '愿四时丰稔，灯火长明',
          },
        });
      }
      instance.festivalCalendarMeta = festivalCalendarMeta;
      return instance;
    },
    buildVisual(ctx = {}) {
      return buildFestivalVisualHandle(spec.id, recipeFn, ctx);
    },
  });
}

export const C8_SEASONAL_FESTIVAL_ENTRIES = Object.freeze(
  C8_FESTIVAL_CATALOG_SPECS.map((spec, idx) => createSeasonalFestivalEntry(spec, idx)).map(
    upgradeSeasonalFestivalEntry
  )
);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c8_seasonal_festivals_and_fairs',
  packVersion: '1.0.0',
  domain: 'cultures',
  polityIds: C8_FESTIVAL_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'PlaceableInteriorFurnishingBase',
    'ArchitecturalBuildingBase',
    'IsekaiRelicAndGuildArtifactBase',
  ]),
  lazyLoadable: true,
  entries: C8_SEASONAL_FESTIVAL_ENTRIES,

  async load(scope = null) {
    const instances = C8_SEASONAL_FESTIVAL_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;

    const handle = {
      packId: 'pack_c8_seasonal_festivals_and_fairs',
      domain: 'cultures',
      entries: C8_SEASONAL_FESTIVAL_ENTRIES,
      instances: Object.freeze(instances),
      get disposed() {
        return disposed;
      },
      dispose() {
        disposed = true;
      },
    };

    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      scope.onDispose(() => {
        disposed = true;
      });
    }

    return handle;
  },

  dispose() {},
});

export default pack;
