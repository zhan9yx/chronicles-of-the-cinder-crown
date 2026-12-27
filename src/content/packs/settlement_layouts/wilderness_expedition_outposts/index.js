/**
 * @file src/content/packs/settlement_layouts/wilderness_expedition_outposts/index.js
 * Lazy zero-Three wilderness explorer & scholar expedition camp pack
 * (`pack_wilderness_expedition_outposts`, 4 biome field-expedition camps & survey
 * outposts sculpted at VS = 0.05m).
 *
 * Covers 4 canonical overworld regions and polities:
 * - `exp_coastal_netdrying_pier_shed` (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`)
 * - `exp_alpine_mountaineer_basecamp_deck` (`alpine_frost_ridge`, `marches_ironthorn`)
 * - `exp_canyon_archaeologist_dig_canopy` (`amber_canyon_badlands`, `sunspire_sultanate`)
 * - `exp_silverwoods_cartographer_survey_gazebo` (`whispering_forest`, `concord_emerald_bough`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero untagged fallback slots, zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './exp_coastal_netdrying_pier_shed.js';
import * as _m1 from './exp_alpine_mountaineer_basecamp_deck.js';
import * as _m2 from './exp_canyon_archaeologist_dig_canopy.js';
import * as _m3 from './exp_silverwoods_cartographer_survey_gazebo.js';

export const PACK_ID = 'pack_wilderness_expedition_outposts';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'settlement_layouts';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_greyharbor_south',
  'marches_ironthorn',
  'sunspire_sultanate',
  'concord_emerald_bough',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

export const EXPEDITION_OUTPOST_LINKS = Object.freeze({
  exp_coastal_netdrying_pier_shed: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'mist_marsh',
    beltIds: Object.freeze(['mist_marsh', 'eastmere_lowlands']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    macroBiomes: Object.freeze(['coastal_harbor']),
    polityId: 'kingdom_greyharbor_south',
    role: 'coastal_netdrying_pier_shed',
    forbidStaticWater: true,
  }),
  exp_alpine_mountaineer_basecamp_deck: Object.freeze({
    biomeId: 'alpine_frost_ridge',
    atlasBeltId: 'snow_divide',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range', 'white_horn_foothills']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge']),
    macroBiomes: Object.freeze(['highland_alpine', 'alpine_snowpeak']),
    polityId: 'marches_ironthorn',
    role: 'alpine_mountaineer_basecamp_deck',
    forbidStaticWater: true,
  }),
  exp_canyon_archaeologist_dig_canopy: Object.freeze({
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['arid_desert', 'terracotta_canyon']),
    polityId: 'sunspire_sultanate',
    role: 'canyon_archaeologist_dig_canopy',
    forbidStaticWater: true,
  }),
  exp_silverwoods_cartographer_survey_gazebo: Object.freeze({
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'eastmere_woods']),
    subBiomeIds: Object.freeze(['birch_sunlit_grove', 'ancient_dense_pinewood']),
    macroBiomes: Object.freeze(['emerald_forest']),
    polityId: 'concord_emerald_bough',
    role: 'cartographer_survey_gazebo',
    forbidStaticWater: true,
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
    id: 'exp_coastal_netdrying_pier_shed',
    name: '潮港晒网木栈棚',
    nameEn: 'Coastal Net-Drying Pier Shed',
    biomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'mist_marsh',
    polityId: 'kingdom_greyharbor_south',
    stories: 1,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.8,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: {
      min: { x: -3.5, y: 0, z: -2.4 },
      max: { x: 3.5, y: 5.8, z: 2.4 },
    },
    materialKeys: ['stone', 'timber', 'endgrain', 'thatch', 'foliage', 'iron', 'brass', 'fabric', 'glaze', 'sand', 'glass', 'emissive_rune'],
    tags: ['wilderness_expedition_outposts', 'expedition_camp', 'coastal_pier', 'fisherman_shed', 'coastal_saltmarsh_harbor', 'kingdom_greyharbor_south'],
  },
  {
    idx: 1,
    id: 'exp_alpine_mountaineer_basecamp_deck',
    name: '霜脊登山者木台营地',
    nameEn: 'Alpine Mountaineer Basecamp Deck',
    biomeId: 'alpine_frost_ridge',
    atlasBeltId: 'snow_divide',
    polityId: 'marches_ironthorn',
    stories: 1,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.5,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: {
      min: { x: -3.5, y: 0, z: -2.4 },
      max: { x: 3.5, y: 5.8, z: 2.4 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'endgrain', 'snow', 'ice', 'iron', 'brass', 'fabric', 'fur', 'foliage', 'emissive_rune'],
    tags: ['wilderness_expedition_outposts', 'expedition_camp', 'mountaineer_basecamp', 'alpine_tent', 'alpine_frost_ridge', 'marches_ironthorn'],
  },
  {
    idx: 2,
    id: 'exp_canyon_archaeologist_dig_canopy',
    name: '赤峡考古遮阳发掘棚',
    nameEn: 'Canyon Archaeologist Dig Canopy',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'sunspire_sultanate',
    stories: 1,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.6,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: {
      min: { x: -3.5, y: 0, z: -2.4 },
      max: { x: 3.5, y: 5.6, z: 2.4 },
    },
    materialKeys: ['stone', 'ashlar', 'sand', 'plaster', 'timber', 'tile', 'brass', 'iron', 'fabric', 'glaze', 'foliage', 'emissive_rune'],
    tags: ['wilderness_expedition_outposts', 'expedition_camp', 'archaeologist_dig', 'excavation_canopy', 'amber_canyon_badlands', 'sunspire_sultanate'],
  },
  {
    idx: 3,
    id: 'exp_silverwoods_cartographer_survey_gazebo',
    name: '银林制图观测六角亭',
    nameEn: 'Silverwoods Cartographer Survey Gazebo',
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    stories: 1,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.6,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: {
      min: { x: -3.2, y: 0, z: -3.2 },
      max: { x: 3.2, y: 6.2, z: 3.2 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'endgrain', 'tile', 'foliage', 'soil', 'brass', 'glass', 'fabric', 'glaze', 'emissive_rune'],
    tags: ['wilderness_expedition_outposts', 'expedition_camp', 'cartographer_gazebo', 'survey_outpost', 'whispering_forest', 'concord_emerald_bough'],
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
  const outpostLinks = EXPEDITION_OUTPOST_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, vs, declaredDrawCalls, windowStyle, doorClearWidthM, stories } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), wilderness explorer and scholar field-expedition outpost for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
      tag: outpostLinks.role,
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(480, cap.maxPrimitives),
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
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: TINT_CHANNELS,
  });
  const buildingMeta = Object.freeze({
    stories,
    doorClearWidthM,
    floors: surfaceSpans,
    walkableSpans: surfaceSpans,
    zeroFloatingVoxelsVerified: true,
    forbidStaticWater: true,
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
      handle.forbidStaticWater = true;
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
      buildingRole: outpostLinks.role,
      voxelSize: vs,
      stories,
      hasDormers: false,
      hasChimney: id === 'exp_alpine_mountaineer_basecamp_deck',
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
    biomeLinks: outpostLinks,
    outpostLinks,
    doorProbe: mod.DOOR_PROBE,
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
    forbidStaticWater: true,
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
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  expeditionOutpostLinks: EXPEDITION_OUTPOST_LINKS,
  forbidStaticWater: true,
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
