/**
 * @file src/content/packs/relics_artifacts/world_waystones_and_portal_anchors/index.js
 * Lazy zero-Three.js overworld fast-travel waystone & discovery beacon pack
 * (`pack_world_waystones_and_portal_anchors`, 5 regional fast-travel waystones
 * across Meadow, Coast, Forest, Canyon & Alpine biomes @ 0.0625 m).
 *
 * Contract mapping:
 * - `PACK_DOMAIN = 'relics_artifacts'`
 * - `PACK_BUDGET = 'biome_wonder'` (maxPrimitives=240, maxVertices=18000, maxDrawCalls=4)
 * - Every waystone strictly uses exactly 4 canonical semantic materials
 *   (`h0.stats.drawCalls === 4` and `h1.stats.drawCalls === 4`), zero matte_voxel,
 *   zero static fluids, even-min / odd-max integer footprints for 0.000% LOD drift.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { VOXEL_SIZE_METERS } from './helpers.js';
import * as meadowMod from './wys_meadow_dawn_compass_waystone.js';
import * as coastalMod from './wys_coastal_tidebeacon_harbor_stone.js';
import * as silverwoodsMod from './wys_silverwoods_rootbound_ley_stone.js';
import * as canyonMod from './wys_canyon_sunspire_astrolabe_waystone.js';
import * as alpineMod from './wys_alpine_frostgate_cairn_waystone.js';

export const PACK_ID = 'pack_world_waystones_and_portal_anchors';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'relics_artifacts';
export const PACK_BUDGET = 'biome_wonder';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'kingdom_greyharbor_south',
  'concord_emerald_bough',
  'neutral_steppe_nomad_khanate',
  'marches_ironthorn',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

const CATEGORY = PACK_BUDGET;
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const MODULES = Object.freeze({
  [meadowMod.entryId]: meadowMod,
  [coastalMod.entryId]: coastalMod,
  [silverwoodsMod.entryId]: silverwoodsMod,
  [canyonMod.entryId]: canyonMod,
  [alpineMod.entryId]: alpineMod,
});

/**
 * Direct mapping from each regional fast-travel waystone to its biome key,
 * polity owner, emissive beacon signature, fast-travel role, and dry-shell invariants.
 */
export const WAYSTONE_LINKS = Object.freeze({
  wys_meadow_dawn_compass_waystone: Object.freeze({
    biomeKey: 'wildflower_meadow',
    primarySubBiome: 'wildflower_meadow',
    subBiomes: Object.freeze(['wildflower_meadow', 'meadow_dawn_roads']),
    polityId: 'kingdom_morningstar',
    factionIds: Object.freeze(['kingdom_morningstar']),
    landmarkRole: 'fast_travel_waystone',
    regionTag: 'meadow_dawn_compass',
    hasEmissive: true,
    emissiveHex: '#f0c446',
    kelvin: 3600,
    lightTone: 'warm_gold_dawn_travel_sigil',
    forbidStaticWater: true,
    recommendedRadiusM: 3.0,
    discoveryRadiusM: 32,
    spacingHintM: 180,
    guildPlateRank: 'D',
  }),
  wys_coastal_tidebeacon_harbor_stone: Object.freeze({
    biomeKey: 'coastal_saltmarsh_harbor',
    primarySubBiome: 'coastal_saltmarsh_harbor',
    subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'harbor_quay_causeway']),
    polityId: 'kingdom_greyharbor_south',
    factionIds: Object.freeze(['kingdom_greyharbor_south']),
    landmarkRole: 'fast_travel_waystone',
    regionTag: 'coastal_tidebeacon_harbor',
    hasEmissive: true,
    emissiveHex: '#40e8d4',
    kelvin: 6800,
    lightTone: 'seafoam_cyan_maritime_beacon',
    forbidStaticWater: true,
    recommendedRadiusM: 3.0,
    discoveryRadiusM: 36,
    spacingHintM: 180,
    guildPlateRank: 'C',
  }),
  wys_silverwoods_rootbound_ley_stone: Object.freeze({
    biomeKey: 'ancient_dense_pinewood',
    primarySubBiome: 'ancient_dense_pinewood',
    subBiomes: Object.freeze(['ancient_dense_pinewood', 'ancient_emerald_canopy']),
    polityId: 'concord_emerald_bough',
    factionIds: Object.freeze(['concord_emerald_bough']),
    landmarkRole: 'fast_travel_waystone',
    regionTag: 'silverwoods_rootbound_ley',
    hasEmissive: true,
    emissiveHex: '#48e692',
    kelvin: 5400,
    lightTone: 'emerald_jade_hearth_leaf',
    forbidStaticWater: true,
    recommendedRadiusM: 3.0,
    discoveryRadiusM: 32,
    spacingHintM: 160,
    guildPlateRank: 'C',
  }),
  wys_canyon_sunspire_astrolabe_waystone: Object.freeze({
    biomeKey: 'amber_canyon_badlands',
    primarySubBiome: 'amber_canyon_badlands',
    subBiomes: Object.freeze(['amber_canyon_badlands', 'sunspire_mesa_trail']),
    polityId: 'neutral_steppe_nomad_khanate',
    factionIds: Object.freeze(['neutral_steppe_nomad_khanate']),
    landmarkRole: 'fast_travel_waystone',
    regionTag: 'canyon_sunspire_astrolabe',
    hasEmissive: true,
    emissiveHex: '#f0a828',
    kelvin: 3000,
    lightTone: 'amber_gold_solar_diamond',
    forbidStaticWater: true,
    recommendedRadiusM: 3.0,
    discoveryRadiusM: 40,
    spacingHintM: 200,
    guildPlateRank: 'B',
  }),
  wys_alpine_frostgate_cairn_waystone: Object.freeze({
    biomeKey: 'alpine_frost_ridge',
    primarySubBiome: 'alpine_frost_ridge',
    subBiomes: Object.freeze(['alpine_frost_ridge', 'frostpeak_alpine_scree']),
    polityId: 'marches_ironthorn',
    factionIds: Object.freeze(['marches_ironthorn']),
    landmarkRole: 'fast_travel_waystone',
    regionTag: 'alpine_frostgate_cairn',
    hasEmissive: true,
    emissiveHex: '#4ed0f0',
    kelvin: 9500,
    lightTone: 'glacial_blue_northern_star',
    forbidStaticWater: true,
    recommendedRadiusM: 3.0,
    discoveryRadiusM: 38,
    spacingHintM: 190,
    guildPlateRank: 'B',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'wys_meadow_dawn_compass_waystone',
    name: '晨曦草甸日冕星盘传送石',
    nameEn: 'Meadow Dawn Compass Waystone',
    alignmentAspect: 'blessed',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.625, y: 0, z: -2.625 },
      max: { x: 2.625, y: 6.25, z: 2.625 },
    },
    materialKeys: meadowMod.MATERIAL_KEYS,
    maxSlopeDeg: 7,
    sockets: [
      { id: 'meadow_waystone_step', label: 'South Dawn Compass Step', role: 'inspect', pos: [0.0, 0.25, 2.3], yawRad: Math.PI },
      { id: 'meadow_waystone_attune', label: 'Sunburst Travel Sigil Core', role: 'attune', pos: [0.0, 1.5, 0.9], yawRad: Math.PI },
    ],
  },
  {
    id: 'wys_coastal_tidebeacon_harbor_stone',
    name: '潮灯港湾舵轮界标传送石',
    nameEn: 'Coastal Tidebeacon Harbor Waystone',
    alignmentAspect: 'blessed',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.375, y: 0, z: -2.375 },
      max: { x: 2.375, y: 6.25, z: 2.375 },
    },
    materialKeys: coastalMod.MATERIAL_KEYS,
    maxSlopeDeg: 7,
    sockets: [
      { id: 'coastal_waystone_bollard', label: 'South Harbor Mooring Bollard', role: 'inspect', pos: [0.0, 0.75, 2.1], yawRad: Math.PI },
      { id: 'coastal_waystone_attune', label: 'Ship-Wheel Tidebeacon Crystal', role: 'attune', pos: [0.0, 1.8, 0.9], yawRad: Math.PI },
    ],
  },
  {
    id: 'wys_silverwoods_rootbound_ley_stone',
    name: '银林盘根翡翠脉印传送石',
    nameEn: 'Silverwoods Rootbound Ley Waystone',
    alignmentAspect: 'blessed',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.625, y: 0, z: -2.625 },
      max: { x: 2.625, y: 6.0, z: 2.625 },
    },
    materialKeys: silverwoodsMod.MATERIAL_KEYS,
    maxSlopeDeg: 8,
    sockets: [
      { id: 'silverwoods_waystone_stone', label: 'South Moss Stepping Stone', role: 'inspect', pos: [0.0, 0.35, 2.15], yawRad: Math.PI },
      { id: 'silverwoods_waystone_attune', label: 'Emerald Hearth-Leaf Core', role: 'attune', pos: [0.0, 1.75, 0.9], yawRad: Math.PI },
    ],
  },
  {
    id: 'wys_canyon_sunspire_astrolabe_waystone',
    name: '赤峡日晷双环星仪传送石',
    nameEn: 'Canyon Sunspire Astrolabe Waystone',
    alignmentAspect: 'ancient_golden_kingdom',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.375, y: 0, z: -2.375 },
      max: { x: 2.375, y: 6.75, z: 2.375 },
    },
    materialKeys: canyonMod.MATERIAL_KEYS,
    maxSlopeDeg: 6,
    sockets: [
      { id: 'canyon_waystone_bollard', label: 'South Sundial Mesa Bollard', role: 'inspect', pos: [0.0, 0.65, 2.1], yawRad: Math.PI },
      { id: 'canyon_waystone_attune', label: 'Solar Astrolabe Travel Diamond', role: 'attune', pos: [0.0, 1.85, 0.9], yawRad: Math.PI },
    ],
  },
  {
    id: 'wys_alpine_frostgate_cairn_waystone',
    name: '霜关铁箍星灯界冢传送石',
    nameEn: 'Alpine Frostgate Cairn Waystone',
    alignmentAspect: 'blessed',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.375, y: 0, z: -2.375 },
      max: { x: 2.375, y: 6.5, z: 2.375 },
    },
    materialKeys: alpineMod.MATERIAL_KEYS,
    maxSlopeDeg: 9,
    sockets: [
      { id: 'alpine_waystone_cairn', label: 'South Iron-Clad Cairn Base', role: 'inspect', pos: [0.0, 0.65, 2.1], yawRad: Math.PI },
      { id: 'alpine_waystone_attune', label: 'Northern-Star Lantern Glyph', role: 'attune', pos: [0.0, 1.85, 0.9], yawRad: Math.PI },
    ],
  },
]);

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

function bindScopeDispose(handle, scope) {
  if (!handle || typeof handle.dispose !== 'function') return handle;
  if (!scope || typeof scope.onDispose !== 'function' || scope.disposed) return handle;
  const rawDispose = handle.dispose.bind(handle);
  let disposed = false;
  let cancelScope = null;
  const safeDispose = () => {
    if (disposed) return;
    disposed = true;
    const cancel = cancelScope;
    cancelScope = null;
    cancel?.();
    rawDispose();
  };
  try {
    cancelScope = scope.onDispose(() => {
      cancelScope = null;
      safeDispose();
    });
  } catch (err) {
    safeDispose();
    throw err;
  }
  const desc = Object.getOwnPropertyDescriptor(handle, 'dispose');
  if (!desc || desc.writable) handle.dispose = safeDispose;
  return handle;
}

function normalizeEntry(spec) {
  const { id, name, nameEn, alignmentAspect, vs, maxSlopeDeg } = spec;
  const mod = MODULES[id];
  const link = WAYSTONE_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = round4(bounds.max.x - bounds.min.x);
  const heightM = round4(bounds.max.y - bounds.min.y);
  const depthM = round4(bounds.max.z - bounds.min.z);
  const lore = `${name} (${nameEn}), regional fast-travel waystone and discovery beacon for ${link.biomeKey} (${link.polityId}) sculpted at ${vs} m micro-voxel craft.`;
  const fluidContainers = Object.freeze([]);
  const tags = Object.freeze([
    'world_waystones_and_portal_anchors',
    'fast_travel_waystone',
    'discovery_beacon',
    'biome_wonder',
    link.biomeKey,
    link.primarySubBiome,
    link.polityId,
    link.regionTag,
  ]);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'waystone_anchor',
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(180, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: cap.maxVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: spec.materialKeys.length,
    sharedMaterialKeys: Object.freeze([...spec.materialKeys]),
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: GEOMETRY_PRIMITIVES,
  });
  const iconRecipe = Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg: 38,
    elevationDeg: 22,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: TINT_CHANNELS,
  });
  const dimensions = Object.freeze({
    widthM,
    heightM,
    depthM,
    footprintRadiusM: link.recommendedRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg,
    clearanceRadiusM: link.recommendedRadiusM,
    polityId: link.polityId,
    biomeKey: link.biomeKey,
    preferredBiomes: link.subBiomes,
    role: link.landmarkRole,
  });
  const interactionSockets = Object.freeze(spec.sockets.map((s) => Object.freeze({
    id: s.id,
    label: s.label,
    role: s.role,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: s.pos[0], y: s.pos[1], z: +(s.pos[2] + 0.55).toFixed(4) }),
      yawRad: s.yawRad,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: s.pos[0], y: s.pos[1], z: s.pos[2] }),
      yawRad: s.yawRad,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: s.pos[0], y: s.pos[1], z: +(s.pos[2] + 0.75).toFixed(4) }),
      yawRad: s.yawRad,
    }),
  })));

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = mod.buildVisual(innerCtx);
    if (handle && typeof handle === 'object') {
      if (handle.craftTier !== 'v3_mastercraft') {
        const desc = Object.getOwnPropertyDescriptor(handle, 'craftTier');
        if (!desc ? Object.isExtensible(handle) : desc.writable) handle.craftTier = 'v3_mastercraft';
      }
      if (handle.forbidStaticWater !== true) handle.forbidStaticWater = true;
      if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
    }
    return bindScopeDispose(handle, scope);
  }

  function build(idOrCtx = id, ctx = {}) {
    if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
      return buildVisual(idOrCtx);
    }
    return buildVisual(ctx);
  }

  function createInstance() {
    const inst = new IsekaiRelicAndGuildArtifactBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      artifactCategory: 'unidentified_relic',
      requiredGuildPlateRank: link.guildPlateRank,
      appraisalDifficultyDc: 14,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: name,
        maskedLoreZh: lore,
        apparentRarity: 'rare',
        disguisedStats: { discoveryRadiusM: link.discoveryRadiusM, heightM },
      },
      revealedTrueState: {
        trueNameZh: name,
        trueLoreZh: lore,
        alignmentAspect,
        trueRarity: 'legendary',
        trueStats: { discoveryRadiusM: link.discoveryRadiusM, heightM, biomeKey: link.biomeKey },
      },
    });
    inst.polityId = link.polityId;
    inst.biomeKey = link.biomeKey;
    inst.forbidStaticWater = true;
    inst.fluidContainers = fluidContainers;
    return inst;
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    name,
    nameEn,
    lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    forbidStaticWater: true,
    fluidContainers,
    polityId: link.polityId,
    biome: link.biomeKey,
    primarySubBiome: link.primarySubBiome,
    waystoneLink: link,
    dimensions,
    placement,
    interactionSockets,
    tags,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: ZERO_PIVOT,
    bounds,
    colliders,
    budget,
    iconRecipe,
    voxelSizeMeters: vs,
    createInstance,
    buildVisual,
    build,
  });
}

export const ENTRIES = Object.freeze(ENTRY_SPECS.map(normalizeEntry));
export const entries = ENTRIES;

export function verifyWorldWaystonesPackContract() {
  return validateAssetPackDescriptor(pack);
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  budgetCategory: PACK_BUDGET,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  waystoneLinks: WAYSTONE_LINKS,
  entries: ENTRIES,
  async load(scope = null) {
    const activeEntries = Array.isArray(this?.entries) ? this.entries : ENTRIES;
    const instances = Object.freeze(activeEntries.map((entry) => entry.createInstance()));
    let disposed = false;
    let cancelScope = null;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      const cancel = cancelScope;
      cancelScope = null;
      cancel?.();
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      cancelScope = scope.onDispose(() => {
        cancelScope = null;
        dispose();
      });
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: activeEntries,
      instances,
      get disposed() {
        return disposed;
      },
      dispose,
    });
  },
  dispose() {},
});

export default pack;
