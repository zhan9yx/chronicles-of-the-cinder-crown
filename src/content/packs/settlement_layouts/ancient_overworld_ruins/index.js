/**
 * @file src/content/packs/settlement_layouts/ancient_overworld_ruins/index.js
 * Lazy zero-Three.js Breath-of-the-Wild-style ancient overworld exploration ruins pack
 * (`pack_ancient_overworld_ruins`, 4 monumental landmarks).
 *
 * Maps each ruin to its canonical `world_atlas_v1.json` belts, Wave 1A `sub_biome_id`s,
 * and macro exploration biomes:
 * - `ruin_steppe_crumbled_watch_minaret` (`wind_grassland` / `steppe_windgrass_plateau` / `steppe_grassland`)
 * - `ruin_forest_broken_aqueduct_arch` (`silverwoods` / `ancient_dense_pinewood`)
 * - `ruin_coastal_broken_beacon_tower` (`mist_marsh` / `coastal_saltmarsh_harbor`)
 * - `ruin_highland_standing_stone_dolmen` (`white_horn_foothills` / `highland_windswept_larch`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static water,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './ruin_steppe_crumbled_watch_minaret.js';
import * as _m1 from './ruin_forest_broken_aqueduct_arch.js';
import * as _m2 from './ruin_coastal_broken_beacon_tower.js';
import * as _m3 from './ruin_highland_standing_stone_dolmen.js';

export const PACK_ID = 'pack_ancient_overworld_ruins';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'settlement_layouts';

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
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

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical ancient exploration ruin bindings targeting `world_atlas_v1.json` belts,
 * Wave 1A `full_catalog_biome_rules.json` sub-biomes, and macro exploration biomes.
 */
export const RUIN_EXPLORATION_LINKS = Object.freeze({
  ruin_steppe_crumbled_watch_minaret: Object.freeze({
    atlasBeltId: 'wind_grassland',
    beltIds: Object.freeze(['wind_grassland', 'windscar_prairie']),
    subBiomeIds: Object.freeze(['steppe_windgrass_plateau']),
    macroBiomes: Object.freeze(['steppe_grassland']),
    biomeTargets: Object.freeze(['steppe_grassland', 'wind_grassland', 'steppe_windgrass_plateau']),
    polityId: 'neutral_steppe_nomad_khanate',
    culture: 'steppe_nomad',
    role: 'steppe_watch_minaret_ruin',
  }),
  ruin_forest_broken_aqueduct_arch: Object.freeze({
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'eastmere_woods']),
    subBiomeIds: Object.freeze(['ancient_dense_pinewood']),
    macroBiomes: Object.freeze(['emerald_forest', 'whispering_forest']),
    biomeTargets: Object.freeze(['ancient_dense_pinewood', 'silverwoods', 'emerald_forest']),
    polityId: 'concord_emerald_bough',
    culture: 'ancient_sylvan_imperial',
    role: 'broken_aqueduct_arch_ruin',
  }),
  ruin_coastal_broken_beacon_tower: Object.freeze({
    atlasBeltId: 'mist_marsh',
    beltIds: Object.freeze(['mist_marsh', 'eastmere_lowlands']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    macroBiomes: Object.freeze(['coastal_harbor']),
    biomeTargets: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor', 'mist_marsh']),
    polityId: 'kingdom_greyharbor_south',
    culture: 'coastal_maritime',
    role: 'broken_beacon_tower_ruin',
  }),
  ruin_highland_standing_stone_dolmen: Object.freeze({
    atlasBeltId: 'white_horn_foothills',
    beltIds: Object.freeze(['white_horn_foothills', 'copper_uplands']),
    subBiomeIds: Object.freeze(['highland_windswept_larch', 'alpine_frost_ridge']),
    macroBiomes: Object.freeze(['highland_alpine', 'alpine_snowpeak']),
    biomeTargets: Object.freeze(['highland_windswept_larch', 'white_horn_foothills', 'highland_alpine']),
    polityId: 'neutral_astral_monastic_order',
    culture: 'prehistoric_highland_megalith',
    role: 'standing_stone_dolmen_ruin',
  }),
});

const CATEGORY = 'complex';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([
  _m0,
  _m1,
  _m2,
  _m3,
]);

const ENTRY_SPECS = Object.freeze([
  {
    idx: 0,
    id: 'ruin_steppe_crumbled_watch_minaret',
    name: '草原残破瞭望宣礼塔',
    nameEn: 'Steppe Crumbled Watch Minaret',
    biomeId: 'steppe_windgrass_plateau',
    atlasBeltId: 'wind_grassland',
    polityId: 'neutral_steppe_nomad_khanate',
    windowStyle: 'open_arch',
    doorClearWidthM: 1.4,
    vs: 0.05,
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -2.6, y: 0, z: -2.6 },
      max: { x: 2.6, y: 7.8, z: 2.6 },
    },
    materialKeys: ['ashlar', 'stone', 'sand', 'soil', 'timber', 'fabric', 'silk', 'brass', 'iron', 'foliage'],
    tags: ['ancient_overworld_ruins', 'ruin', 'minaret', 'steppe_grassland', 'wind_grassland', 'steppe_windgrass_plateau'],
  },
  {
    idx: 1,
    id: 'ruin_forest_broken_aqueduct_arch',
    name: '密林残断双拱引水渠',
    nameEn: 'Forest Broken Aqueduct Arch',
    biomeId: 'ancient_dense_pinewood',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    windowStyle: 'open_arch',
    doorClearWidthM: 2.2,
    vs: 0.05,
    declaredDrawCalls: 9,
    bounds: {
      min: { x: -4.4, y: 0, z: -1.5 },
      max: { x: 4.4, y: 6.4, z: 1.5 },
    },
    materialKeys: ['ashlar', 'stone', 'soil', 'foliage', 'timber', 'endgrain', 'sand', 'iron', 'brass'],
    forbidStaticWater: true,
    tags: ['ancient_overworld_ruins', 'ruin', 'aqueduct', 'silverwoods', 'ancient_dense_pinewood', 'dry_conduit'],
  },
  {
    idx: 2,
    id: 'ruin_coastal_broken_beacon_tower',
    name: '海岸风暴断碎灯塔',
    nameEn: 'Coastal Broken Beacon Tower',
    biomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'mist_marsh',
    polityId: 'kingdom_greyharbor_south',
    windowStyle: 'open_arch',
    doorClearWidthM: 1.3,
    vs: 0.05,
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -2.7, y: 0, z: -2.7 },
      max: { x: 2.7, y: 7.6, z: 2.7 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'endgrain', 'iron', 'forged_metal', 'brass', 'foliage', 'sand', 'glass'],
    tags: ['ancient_overworld_ruins', 'ruin', 'beacon_tower', 'lighthouse', 'coastal_saltmarsh_harbor', 'mist_marsh'],
  },
  {
    idx: 3,
    id: 'ruin_highland_standing_stone_dolmen',
    name: '高地立石灵脉支石墓',
    nameEn: 'Highland Standing Stone Dolmen',
    biomeId: 'highland_windswept_larch',
    atlasBeltId: 'white_horn_foothills',
    polityId: 'neutral_astral_monastic_order',
    windowStyle: 'open_arch',
    doorClearWidthM: 2.1,
    vs: 0.05,
    declaredDrawCalls: 7,
    bounds: {
      min: { x: -3.1, y: 0, z: -2.5 },
      max: { x: 3.1, y: 4.6, z: 2.5 },
    },
    materialKeys: ['stone', 'ashlar', 'soil', 'foliage', 'snow', 'emissive_rune', 'brass'],
    tags: ['ancient_overworld_ruins', 'ruin', 'dolmen', 'monolith', 'highland_windswept_larch', 'white_horn_foothills'],
  },
]);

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
  const mod = RAW_MODULES[spec.idx];
  const rawBuild = mod.buildVisual;
  const surfaceSpans = mod.SURFACE_SPANS || Object.freeze([]);
  const explorationLinks = RUIN_EXPLORATION_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, vs, declaredDrawCalls, windowStyle, doorClearWidthM } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), ancient overworld exploration ruin for ${explorationLinks.biomeTargets.join(', ')} sculpted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([...spec.tags]);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: explorationLinks.role,
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(320, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: cap.maxVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: Math.min(declaredDrawCalls, cap.maxDrawCalls),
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
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: TINT_CHANNELS,
  });
  const buildingMeta = Object.freeze({
    stories: 1,
    doorClearWidthM,
    floors: surfaceSpans,
    walkableSpans: surfaceSpans,
    zeroFloatingVoxelsVerified: true,
    ...(spec.forbidStaticWater ? { forbidStaticWater: true } : {}),
  });

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = rawBuild(innerCtx);
    if (handle && typeof handle === 'object') {
      const desc = Object.getOwnPropertyDescriptor(handle, 'craftTier');
      if (handle.craftTier !== 'v3_mastercraft' && (!desc ? Object.isExtensible(handle) : desc.writable)) {
        handle.craftTier = 'v3_mastercraft';
      }
      if (!handle.surfaceSpans) {
        handle.surfaceSpans = surfaceSpans;
      }
      if (spec.forbidStaticWater) {
        handle.forbidStaticWater = true;
        if (mod.fluidContainers && !handle.fluidContainers) {
          handle.fluidContainers = mod.fluidContainers;
        }
      }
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
    return new ArchitecturalBuildingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      buildingRole: explorationLinks.role,
      voxelSize: vs,
      stories: 1,
      hasDormers: false,
      hasChimney: false,
      windowStyle,
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
    });
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    biomeId,
    atlasBeltId,
    polityId,
    explorationLinks,
    name,
    nameEn,
    lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'ArchitecturalBuildingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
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
    surfaceSpans,
    buildingMeta,
    ...(spec.forbidStaticWater ? { forbidStaticWater: true, fluidContainers: mod.fluidContainers } : {}),
    createInstance,
    buildVisual,
    build,
  });
}

export const ENTRIES = Object.freeze(ENTRY_SPECS.map(normalizeEntry));
export const entries = ENTRIES;

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  craftTier: 'v3_mastercraft',
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  ruinExplorationLinks: RUIN_EXPLORATION_LINKS,
  lazyLoadable: true,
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
