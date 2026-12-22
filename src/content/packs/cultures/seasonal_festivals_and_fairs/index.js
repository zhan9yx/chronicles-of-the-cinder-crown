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
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './at4_p2_c8_fest_autumn_archery_hoop_stall.js';
import * as _p2Mod1 from './at4_p2_c8_fest_autumn_new_cask_tapping_bar.js';
import * as _p2Mod2 from './at4_p2_c8_fest_autumn_tasting_banquet_table.js';
import * as _p2Mod3 from './at4_p2_c8_fest_spring_flower_basket_stall.js';
import * as _p2Mod4 from './cul_p2_spring_pinwheel_prayer_rack.js';
import * as _p2Mod5 from './at4_p2_c8_fest_spring_tea_tasting_stall.js';
import * as _p2Mod6 from './cul_p2_summer_firework_mortar_rack.js';
import * as _p2Mod7 from './at4_p2_c8_fest_summer_iced_fruit_stall.js';
import * as _p2Mod8 from './at4_p2_c8_fest_summer_mask_bazaar_stall.js';
import * as _p3Mod0 from './p3a_summer_bonfire_dance_arena.js';
import * as _p3Mod1 from './p3a_winter_hot_porridge_shed.js';
import * as _p3s2Mod0 from './p3b_c8_fest_autumn_pumpkin_arcade.js';
import * as _p3s2Mod1 from './p3b_c8_fest_spring_bunting_gate.js';
import * as _p3s2Mod2 from './p3b_c8_fest_summer_lantern_pier.js';
import * as _p45Mod0 from './p5f_autumn_strongman_bout_stage.js';
import * as _p45Mod1 from './p5f_summer_juggling_stage.js';
import * as _p45Mod2 from './p5f_winter_newyear_bell_frame.js';
import * as _p45Mod3 from './p5b_winter_solstice_pavilion.js';
import * as _p6aMod0 from './p6a_c8_fest_autumn_harvest_sheaf_altar.js';
import * as _p6aMod1 from './p6a_c8_fest_spring_outing_swing.js';
import * as _p6aMod2 from './p6a_c8_fest_winter_ice_glazed_pillar.js';
import * as _p6aMod3 from './p6a_c8_fest_winter_sleigh_gift_mound.js';
import * as _w8aMod0 from './standalone/w8_atomic_c8_fest_winter_pine_wreath_arch.js';
import * as _w8aMod1 from './standalone/w8_atomic_c8_fest_spring_blossom_parade_float.js';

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

const _phase2BasePack = Object.freeze({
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

const _PHASE2_OVERRIDES = Object.freeze({
  c8_fest_autumn_archery_hoop_stall: Object.freeze({ mod: _p2Mod0, vs: 0.017, span: Object.freeze([128, 124, 92]), bounds: Object.freeze({ min: Object.freeze({ x: -1.0285, y: 0.0, z: -0.6545 }), max: Object.freeze({ x: 1.0285, y: 2.057, z: 0.6545 }) }) }),
  c8_fest_autumn_new_cask_tapping_bar: Object.freeze({ mod: _p2Mod1, vs: 0.018, span: Object.freeze([120, 124, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -1.008, y: 0.0, z: -0.585 }), max: Object.freeze({ x: 1.008, y: 2.232, z: 0.585 }) }) }),
  c8_fest_autumn_tasting_banquet_table: Object.freeze({ mod: _p2Mod2, vs: 0.018, span: Object.freeze([148, 56, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -1.224, y: 0.0, z: -0.621 }), max: Object.freeze({ x: 1.224, y: 0.828, z: 0.621 }) }) }),
  c8_fest_spring_flower_basket_stall: Object.freeze({ mod: _p2Mod3, vs: 0.019, span: Object.freeze([104, 114, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.893, y: 0.0, z: -0.437 }), max: Object.freeze({ x: 0.893, y: 2.128, z: 0.437 }) }) }),
  c8_fest_spring_pinwheel_prayer_rack: Object.freeze({ mod: _p2Mod4, vs: 0.018, span: Object.freeze([84, 106, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.675, y: 0.0, z: -0.252 }), max: Object.freeze({ x: 0.675, y: 1.89, z: 0.252 }) }) }),
  c8_fest_spring_tea_tasting_stall: Object.freeze({ mod: _p2Mod5, vs: 0.017, span: Object.freeze([124, 122, 82]), bounds: Object.freeze({ min: Object.freeze({ x: -1.0115, y: 0.0, z: -0.6035 }), max: Object.freeze({ x: 1.0115, y: 2.04, z: 0.6035 }) }) }),
  c8_fest_summer_firework_mortar_rack: Object.freeze({ mod: _p2Mod6, vs: 0.012, span: Object.freeze([88, 74, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.48, y: 0.0, z: -0.228 }), max: Object.freeze({ x: 0.48, y: 0.768, z: 0.228 }) }) }),
  c8_fest_summer_iced_fruit_stall: Object.freeze({ mod: _p2Mod7, vs: 0.017, span: Object.freeze([128, 122, 78]), bounds: Object.freeze({ min: Object.freeze({ x: -0.9605, y: 0.0, z: -0.4845 }), max: Object.freeze({ x: 0.9605, y: 2.023, z: 0.4845 }) }) }),
  c8_fest_summer_mask_bazaar_stall: Object.freeze({ mod: _p2Mod8, vs: 0.019, span: Object.freeze([104, 114, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.9405, y: 0.0, z: -0.3895 }), max: Object.freeze({ x: 0.9405, y: 2.128, z: 0.3895 }) }) }),
  c8_fest_summer_bonfire_dance_arena: Object.freeze({ mod: _p3Mod0, vs: 0.02, span: Object.freeze([152, 112, 152]), bounds: Object.freeze({ min: Object.freeze({ x: -1.43, y: 0.0, z: -1.43 }), max: Object.freeze({ x: 1.43, y: 2.14, z: 1.43 }) }), kineticParts: [] }),
  c8_fest_winter_hot_porridge_shed: Object.freeze({ mod: _p3Mod1, vs: 0.02, span: Object.freeze([148, 152, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -1.36, y: 0.0, z: -0.86 }), max: Object.freeze({ x: 1.36, y: 2.94, z: 0.86 }) }), kineticParts: [], furnishingMeta: {"interactionSockets": [{"id": "front_porridge_counter", "actionId": "craft", "actorAnchor": "feet", "approachLocal": {"position": {"x": 0.36, "y": 0, "z": 1.24}, "yaw": 3.141592653589793}, "contactLocal": {"position": {"x": 0.36, "y": 0, "z": 0.92}, "yaw": 3.141592653589793}, "exitLocal": {"position": {"x": 0.36, "y": 0, "z": 1.32}, "yaw": 3.141592653589793}}]} }),
  c8_fest_autumn_pumpkin_arcade: Object.freeze({ mod: _p3s2Mod0, vs: 0.1, span: Object.freeze([132, 112, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -5.65, y: 0.0, z: -4.5 }), max: Object.freeze({ x: 5.65, y: 11.1, z: 4.5 }) }), kineticParts: [{"node": "pumpkin_arch_lantern", "mode": "rotate", "axis": [1, 0, 0], "pivot": [0, 3.1, 4.1], "speed": 1.1, "amplitude": 0.14, "phase": 0.2, "description": "南拱廊主入口悬吊雕花暖光南瓜灯"}, {"node": "harvest_cupola_vane", "mode": "rotate", "axis": [0, 1, 0], "pivot": [0, 10.3, 0], "speed": 0.55, "amplitude": 0.65, "phase": 0.9, "description": "屋脊庆典采光亭麦穗风向标"}], furnishingMeta: {"category": "seasonal_autumn_festival_arcade", "interactionSockets": [{"id": "sock_south_pumpkin_arch", "label": "南向秋收南瓜拱廊主通道", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.8}}, "contactLocal": {"position": {"x": 0, "y": 1.3, "z": 3.8}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 3}}}, {"id": "sock_harvest_market_stall", "label": "一层丰收南瓜与果酒木摊", "approachLocal": {"position": {"x": -2, "y": 0, "z": 0.4}}, "contactLocal": {"position": {"x": -2.8, "y": 1, "z": 0.4}}, "exitLocal": {"position": {"x": -1.8, "y": 0, "z": 0.4}}}, {"id": "sock_cider_roasting_hearth", "label": "西北角香料热果酒与烤栗石灶", "approachLocal": {"position": {"x": -3.2, "y": 0, "z": -2.2}}, "contactLocal": {"position": {"x": -3.8, "y": 0.9, "z": -2.6}}, "exitLocal": {"position": {"x": -3, "y": 0, "z": -2}}}, {"id": "sock_pumpkin_lantern_control", "label": "南拱门雕花南瓜灯悬钩", "part": "pumpkin_arch_lantern", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.4}}, "contactLocal": {"position": {"x": 0, "y": 2.6, "z": 4.1}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 4.7}}}, {"id": "sock_cupola_vane_control", "label": "庆典屋脊风向标拉绳", "part": "harvest_cupola_vane", "approachLocal": {"position": {"x": 0, "y": 3.2, "z": 0.6}}, "contactLocal": {"position": {"x": 0, "y": 10.3, "z": 0}}, "exitLocal": {"position": {"x": 0, "y": 3.2, "z": 0.8}}}]} }),
  c8_fest_spring_bunting_gate: Object.freeze({ mod: _p3s2Mod1, vs: 0.08, span: Object.freeze([168, 132, 116]), bounds: Object.freeze({ min: Object.freeze({ x: -5.8, y: 0.0, z: -3.72 }), max: Object.freeze({ x: 5.8, y: 9.36, z: 3.72 }) }), kineticParts: [{"node": "spring_festival_gate_bell", "mode": "hinge", "axis": [1, 0, 0], "pivot": [0, 5.68, 0], "amplitude": 0.16, "speed": 0.72}, {"node": "spring_bunting_crest_sign", "mode": "hinge", "axis": [0, 0, 1], "pivot": [-2.08, 2.72, 2.4], "amplitude": 0.14, "speed": 0.65}], furnishingMeta: {"interactionSockets": [{"id": "sock_spring_gate_central_arch", "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 3.32}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 2.2}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": -3.08}}}, {"id": "sock_spring_gate_bell", "approachLocal": {"position": {"x": 0, "y": 3.2, "z": 0.92}}, "contactLocal": {"position": {"x": 0, "y": 5.12, "z": 0.12}}, "exitLocal": {"position": {"x": 0, "y": 3.2, "z": 1.24}}, "part": "spring_festival_gate_bell"}, {"id": "sock_spring_gate_crest_sign", "approachLocal": {"position": {"x": -2.08, "y": 0.16, "z": 3.16}}, "contactLocal": {"position": {"x": -2.08, "y": 2.24, "z": 2.4}}, "exitLocal": {"position": {"x": -2.08, "y": 0.16, "z": 3.32}}, "part": "spring_bunting_crest_sign"}, {"id": "sock_spring_gate_welcoming_basin", "approachLocal": {"position": {"x": -3.4, "y": 0.16, "z": 3.48}}, "contactLocal": {"position": {"x": -3.4, "y": 0.56, "z": 3.16}}, "exitLocal": {"position": {"x": -3.4, "y": 0.16, "z": 3.64}}}, {"id": "sock_spring_gate_festival_edict", "approachLocal": {"position": {"x": 3.08, "y": 0.16, "z": 3}}, "contactLocal": {"position": {"x": 3.08, "y": 1.44, "z": 2.2}}, "exitLocal": {"position": {"x": 3.08, "y": 0.16, "z": 3.16}}}]} }),
  c8_fest_summer_lantern_pier: Object.freeze({ mod: _p3s2Mod2, vs: 0.08, span: Object.freeze([144, 128, 176]), bounds: Object.freeze({ min: Object.freeze({ x: -3.72, y: 0.0, z: -5.96 }), max: Object.freeze({ x: 3.72, y: 9.44, z: 5.96 }) }), kineticParts: [{"node": "lantern_pier_grand_lantern", "mode": "pendulum", "axis": [1, 0, 0], "pivot": [0, 4.32, -2.4], "amplitude": 0.22, "speed": 0.55}, {"node": "lantern_pier_arch_chime", "mode": "pendulum", "axis": [0, 0, 1], "pivot": [0, 4.32, 3.84], "amplitude": 0.28, "speed": 0.75}, {"node": "lantern_pier_lotus_vane", "mode": "spin", "axis": [0, 1, 0], "pivot": [0, 8.96, -2.4], "amplitude": 6.2832, "speed": 0.4}], furnishingMeta: {"category": "summer_festival_pier", "stories": 1, "floors": 1, "interactionSockets": [{"id": "sock_grand_lantern", "role": "control", "label": "敞轩中央荷花大宫灯", "at": [0, 3.2, -2.4], "approachLocal": {"position": {"x": 0, "y": 2.4, "z": -1.4}}, "contactLocal": {"position": {"x": 0, "y": 3.2, "z": -2.4}}, "exitLocal": {"position": {"x": 0, "y": 2.4, "z": -1.4}}}, {"id": "sock_arch_chime", "role": "control", "label": "牌楼许愿铜风铃", "at": [0, 3.68, 3.84], "approachLocal": {"position": {"x": 0, "y": 2.88, "z": 4.84}}, "contactLocal": {"position": {"x": 0, "y": 3.68, "z": 3.84}}, "exitLocal": {"position": {"x": 0, "y": 2.88, "z": 4.84}}}, {"id": "sock_lotus_vane", "role": "control", "label": "亭顶鎏金莲瓣风标", "at": [0, 8.96, -2.4], "approachLocal": {"position": {"x": 0, "y": 8.16, "z": -1.6}}, "contactLocal": {"position": {"x": 0, "y": 8.96, "z": -2.4}}, "exitLocal": {"position": {"x": 0, "y": 8.16, "z": -1.6}}}, {"id": "sock_pier_archway", "role": "door", "label": "河灯许愿埠入口牌楼", "at": [0, 1.6, 4], "approachLocal": {"position": {"x": 0, "y": 0.8, "z": 5.2}}, "contactLocal": {"position": {"x": 0, "y": 1.6, "z": 4}}, "exitLocal": {"position": {"x": 0, "y": 0.8, "z": 5.2}}}, {"id": "sock_wishing_stele", "role": "text", "label": "仲夏河灯许愿碑铭", "at": [-2.4, 1.76, 3.84], "approachLocal": {"position": {"x": -3.2, "y": 0.96, "z": 4.64}}, "contactLocal": {"position": {"x": -2.4, "y": 1.76, "z": 3.84}}, "exitLocal": {"position": {"x": -3.2, "y": 0.96, "z": 4.64}}}]} }),
  c8_fest_autumn_strongman_bout_stage: Object.freeze({ mod: _p45Mod0, vs: 0.03, span: Object.freeze([96, 84, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -1.26, y: 0.0, z: -1.26 }), max: Object.freeze({ x: 1.26, y: 2.16, z: 1.26 }) }) }),
  c8_fest_summer_juggling_stage: Object.freeze({ mod: _p45Mod1, vs: 0.022, span: Object.freeze([104, 112, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -1.012, y: 0.0, z: -0.66 }), max: Object.freeze({ x: 1.012, y: 2.464, z: 0.66 }) }) }),
  c8_fest_winter_newyear_bell_frame: Object.freeze({ mod: _p45Mod2, vs: 0.025, span: Object.freeze([109, 114, 73]), bounds: Object.freeze({ min: Object.freeze({ x: -1.2625, y: 0.0, z: -0.8125 }), max: Object.freeze({ x: 1.2625, y: 2.85, z: 0.8125 }) }) }),
  c8_fest_winter_solstice_pavilion: Object.freeze({ mod: _p45Mod3, vs: 0.08, span: Object.freeze([136, 112, 136]), bounds: Object.freeze({ min: Object.freeze({ x: -4.6, y: 0.0, z: -4.6 }), max: Object.freeze({ x: 4.6, y: 8.4, z: 4.6 }) }) }),
  c8_fest_autumn_harvest_sheaf_altar: Object.freeze({ mod: _p6aMod0, vs: 0.022, span: Object.freeze([108, 104, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -1.012, y: 0, z: -0.88 }), max: Object.freeze({ x: 1.012, y: 2.156, z: 0.88 }) }) }),
  c8_fest_spring_outing_swing: Object.freeze({ mod: _p6aMod1, vs: 0.03, span: Object.freeze([88, 84, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -1.245, y: 0, z: -0.765 }), max: Object.freeze({ x: 1.245, y: 2.37, z: 0.765 }) }) }),
  c8_fest_winter_ice_glazed_pillar: Object.freeze({ mod: _p6aMod2, vs: 0.025, span: Object.freeze([48, 96, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.4875, y: 0, z: -0.4875 }), max: Object.freeze({ x: 0.4875, y: 2.375, z: 0.4875 }) }) }),
  c8_fest_winter_sleigh_gift_mound: Object.freeze({ mod: _p6aMod3, vs: 0.025, span: Object.freeze([76, 52, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8875, y: 0, z: -0.5625 }), max: Object.freeze({ x: 0.8875, y: 1.25, z: 0.5625 }) }) }),
  c8_fest_winter_pine_wreath_arch: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([96, 120, 21]), bounds: Object.freeze({ min: Object.freeze({ x: -0.96, y: 0, z: -0.21 }), max: Object.freeze({ x: 0.96, y: 2.4, z: 0.21 }) }), interactionSockets: _w8aMod0.interactionSockets }),
  c8_fest_spring_blossom_parade_float: Object.freeze({ mod: _w8aMod1, vs: 0.028, span: Object.freeze([61, 63, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.854, y: 0, z: -0.532 }), max: Object.freeze({ x: 0.854, y: 1.764, z: 0.532 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
