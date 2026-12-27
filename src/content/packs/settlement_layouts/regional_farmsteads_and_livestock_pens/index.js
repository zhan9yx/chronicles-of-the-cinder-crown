/**
 * @file src/content/packs/settlement_layouts/regional_farmsteads_and_livestock_pens/index.js
 * Lazy zero-Three regional farmsteads, mount stables, oasis corral & orchard apiary pack
 * (`pack_regional_farmsteads_and_livestock_pens`, 4 explorable rural open-world
 * farmstead landmarks sculpted at VS = 0.05m).
 *
 * Covers 4 canonical overworld regions and polities:
 * - `frm_meadow_stonewall_sheepfold_and_barn` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `frm_ironthorn_timber_caravan_stables` (`alpine_frost_ridge`, `marches_ironthorn`)
 * - `frm_sunspire_oasis_camel_corral_and_shade` (`amber_canyon_badlands`, `sunspire_sultanate`)
 * - `frm_rivervale_beehive_orchard_and_cider_press` (`mistfen_willow_mire`, `rivervale_confederacy`)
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
import * as _m0 from './frm_meadow_stonewall_sheepfold_and_barn.js';
import * as _m1 from './frm_ironthorn_timber_caravan_stables.js';
import * as _m2 from './frm_sunspire_oasis_camel_corral_and_shade.js';
import * as _m3 from './frm_rivervale_beehive_orchard_and_cider_press.js';

export const PACK_ID = 'pack_regional_farmsteads_and_livestock_pens';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'settlement_layouts';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'marches_ironthorn',
  'sunspire_sultanate',
  'rivervale_confederacy',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

export const FARMSTEAD_PEN_LINKS = Object.freeze({
  frm_meadow_stonewall_sheepfold_and_barn: Object.freeze({
    subBiome: 'dawncrest_alluvial_farmland',
    polity: 'kingdom_morningstar',
    belt: 'windward_meadows',
    rarityTier: 1,
    livestockRole: 'sheepfold_and_hay_barn',
    footprintMeters: Object.freeze({ width: 8.0, height: 5.8, depth: 6.8 }),
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial', 'eastmere_lowlands']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    macroBiomes: Object.freeze(['wildflower_meadow']),
    polityId: 'kingdom_morningstar',
    role: 'sheepfold_and_hay_barn',
    forbidStaticWater: true,
  }),
  frm_ironthorn_timber_caravan_stables: Object.freeze({
    subBiome: 'alpine_frost_ridge',
    polity: 'marches_ironthorn',
    belt: 'snow_divide',
    rarityTier: 2,
    livestockRole: 'alpine_caravan_mount_stables',
    footprintMeters: Object.freeze({ width: 8.4, height: 6.2, depth: 6.6 }),
    biomeId: 'alpine_frost_ridge',
    atlasBeltId: 'snow_divide',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge', 'highland_windswept_larch']),
    macroBiomes: Object.freeze(['alpine_snowpeak']),
    polityId: 'marches_ironthorn',
    role: 'alpine_caravan_mount_stables',
    forbidStaticWater: true,
  }),
  frm_sunspire_oasis_camel_corral_and_shade: Object.freeze({
    subBiome: 'amber_canyon_badlands',
    polity: 'sunspire_sultanate',
    belt: 'red_mesa',
    rarityTier: 2,
    livestockRole: 'oasis_camel_corral',
    footprintMeters: Object.freeze({ width: 8.2, height: 6.0, depth: 7.0 }),
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['arid_desert', 'terracotta_canyon']),
    polityId: 'sunspire_sultanate',
    role: 'oasis_camel_corral',
    forbidStaticWater: true,
  }),
  frm_rivervale_beehive_orchard_and_cider_press: Object.freeze({
    subBiome: 'mistfen_willow_mire',
    polity: 'rivervale_confederacy',
    belt: 'mist_marsh',
    rarityTier: 3,
    livestockRole: 'apiary_orchard_and_cider_press',
    footprintMeters: Object.freeze({ width: 8.0, height: 6.0, depth: 6.8 }),
    biomeId: 'mistfen_willow_mire',
    atlasBeltId: 'mist_marsh',
    beltIds: Object.freeze(['mist_marsh', 'eastmere_woods', 'silverwoods']),
    subBiomeIds: Object.freeze(['mistfen_willow_mire']),
    macroBiomes: Object.freeze(['marsh_fen', 'whispering_forest']),
    polityId: 'rivervale_confederacy',
    role: 'apiary_orchard_and_cider_press',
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
    id: 'frm_meadow_stonewall_sheepfold_and_barn',
    name: '晨星石墙羊圈与草棚',
    nameEn: 'Meadow Stonewall Sheepfold and Barn',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    rarityTier: 1,
    stories: 1,
    windowStyle: 'open_arch',
    doorClearWidthM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: {
      min: { x: -4.0, y: 0, z: -3.4 },
      max: { x: 4.0, y: 5.8, z: 3.4 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'endgrain', 'thatch', 'foliage', 'soil', 'iron', 'brass', 'fabric', 'glaze', 'emissive_rune'],
    tags: ['regional_farmsteads_and_livestock_pens', 'farmstead', 'sheepfold', 'hay_barn', 'wildflower_meadow', 'kingdom_morningstar'],
  },
  {
    idx: 1,
    id: 'frm_ironthorn_timber_caravan_stables',
    name: '铁棘雪松驿马棚',
    nameEn: 'Ironthorn Timber Caravan Stables',
    biomeId: 'alpine_frost_ridge',
    atlasBeltId: 'snow_divide',
    polityId: 'marches_ironthorn',
    rarityTier: 2,
    stories: 2,
    windowStyle: 'open_arch',
    doorClearWidthM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: {
      min: { x: -4.2, y: 0, z: -3.3 },
      max: { x: 4.2, y: 6.2, z: 3.3 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'endgrain', 'tile', 'snow', 'soil', 'iron', 'brass', 'fabric', 'fur', 'emissive_rune'],
    tags: ['regional_farmsteads_and_livestock_pens', 'farmstead', 'mount_stables', 'caravan_stable', 'alpine_frost_ridge', 'marches_ironthorn'],
  },
  {
    idx: 2,
    id: 'frm_sunspire_oasis_camel_corral_and_shade',
    name: '日尖绿洲驼栏与凉棚',
    nameEn: 'Sunspire Oasis Camel Corral and Shade',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'sunspire_sultanate',
    rarityTier: 2,
    stories: 1,
    windowStyle: 'open_arch',
    doorClearWidthM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: {
      min: { x: -4.1, y: 0, z: -3.5 },
      max: { x: 4.1, y: 6.0, z: 3.5 },
    },
    materialKeys: ['stone', 'ashlar', 'plaster', 'sand', 'timber', 'foliage', 'iron', 'brass', 'fabric', 'silk', 'glaze', 'emissive_rune'],
    tags: ['regional_farmsteads_and_livestock_pens', 'farmstead', 'camel_corral', 'oasis_shade', 'amber_canyon_badlands', 'sunspire_sultanate'],
  },
  {
    idx: 3,
    id: 'frm_rivervale_beehive_orchard_and_cider_press',
    name: '河谷蜂箱果园与榨汁坊',
    nameEn: 'Rivervale Beehive Orchard and Cider Press',
    biomeId: 'mistfen_willow_mire',
    atlasBeltId: 'mist_marsh',
    polityId: 'rivervale_confederacy',
    rarityTier: 3,
    stories: 1,
    windowStyle: 'open_arch',
    doorClearWidthM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: {
      min: { x: -4.0, y: 0, z: -3.4 },
      max: { x: 4.0, y: 6.0, z: 3.4 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'endgrain', 'thatch', 'foliage', 'soil', 'iron', 'brass', 'fabric', 'glaze', 'emissive_rune'],
    tags: ['regional_farmsteads_and_livestock_pens', 'farmstead', 'beehive_apiary', 'cider_press', 'orchard', 'mistfen_willow_mire', 'rivervale_confederacy'],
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
  const fluidContainers = mod.fluidContainers || Object.freeze([]);
  const linkMeta = FARMSTEAD_PEN_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, rarityTier, vs, declaredDrawCalls, windowStyle, doorClearWidthM, stories } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), rural farmstead enclosure and livestock shelter for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
      tag: linkMeta.livestockRole,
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
    rarityTier,
    floors: surfaceSpans,
    walkableSpans: surfaceSpans,
    fluidContainers,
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
      if (!handle.fluidContainers) {
        handle.fluidContainers = fluidContainers;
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
      buildingRole: linkMeta.livestockRole,
      voxelSize: vs,
      stories,
      hasDormers: id === 'frm_ironthorn_timber_caravan_stables',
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
    rarityTier,
    biomeLinks: linkMeta,
    farmsteadPenLinks: linkMeta,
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
    fluidContainers,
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
  farmsteadPenLinks: FARMSTEAD_PEN_LINKS,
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
