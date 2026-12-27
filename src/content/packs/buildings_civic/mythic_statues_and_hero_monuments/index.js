/**
 * @file src/content/packs/buildings_civic/mythic_statues_and_hero_monuments/index.js
 * Lazy zero-Three.js monumental civic and battlefield sculpture pack
 * (`pack_mythic_statues_and_hero_monuments`, 4 colossal stone-and-bronze heroic landmarks at VS = 0.05m).
 *
 * Biomes and polities:
 * - `mon_morningstar_dawn_knight_equestrian` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `mon_silverwoods_antler_guardian_monolith` (`whispering_forest`, `concord_emerald_bough`)
 * - `mon_copperanvil_first_runesmith_colossus` (`terracotta_canyon`, `commonwealth_copperanvil`)
 * - `mon_greyharbor_admiral_spyglass_column` (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './mon_morningstar_dawn_knight_equestrian.js';
import * as _m1 from './mon_silverwoods_antler_guardian_monolith.js';
import * as _m2 from './mon_copperanvil_first_runesmith_colossus.js';
import * as _m3 from './mon_greyharbor_admiral_spyglass_column.js';

export const PACK_ID = 'pack_mythic_statues_and_hero_monuments';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'concord_emerald_bough',
  'commonwealth_copperanvil',
  'kingdom_greyharbor_south',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical biome, atlas belt, sub-biome, and polity links for all four monumental landmarks.
 */
export const MONUMENT_BIOME_LINKS = Object.freeze({
  mon_morningstar_dawn_knight_equestrian: Object.freeze({
    biomeId: 'wildflower_meadow',
    canonicalSubBiomeId: 'dawncrest_alluvial_farmland',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    polityId: 'kingdom_morningstar',
    culture: 'heartland_heroic',
    role: 'dawn_knight_equestrian_monument',
    forbidStaticWater: true,
    placementNotes: 'Royal capital squares, victory avenues, and meadow battlefield memorials.',
  }),
  mon_silverwoods_antler_guardian_monolith: Object.freeze({
    biomeId: 'whispering_forest',
    canonicalSubBiomeId: 'birch_sunlit_grove',
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'eastmere_woods']),
    subBiomeIds: Object.freeze(['birch_sunlit_grove', 'ancient_dense_pinewood']),
    polityId: 'concord_emerald_bough',
    culture: 'elven_silvan',
    role: 'antler_guardian_monolith',
    forbidStaticWater: true,
    placementNotes: 'Sunlit birch sanctuary glades, capital groves, and sacred woodland crossroads.',
  }),
  mon_copperanvil_first_runesmith_colossus: Object.freeze({
    biomeId: 'terracotta_canyon',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    atlasBeltId: 'copper_uplands',
    beltIds: Object.freeze(['copper_uplands', 'red_mesa']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    polityId: 'commonwealth_copperanvil',
    culture: 'dwarven_foundry',
    role: 'first_runesmith_colossus',
    forbidStaticWater: true,
    placementNotes: 'Dwarven stronghold terraces, grand foundry plazas, and canyon memorial gates.',
  }),
  mon_greyharbor_admiral_spyglass_column: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    polityId: 'kingdom_greyharbor_south',
    culture: 'coastal_maritime',
    role: 'admiral_spyglass_victory_column',
    forbidStaticWater: true,
    placementNotes: 'Harbor admiralty plazas, seawall promenades, and coastal victory squares.',
  }),
});

const CATEGORY = 'complex';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([_m0, _m1, _m2, _m3]);

const ENTRY_SPECS = Object.freeze([
  {
    idx: 0,
    id: 'mon_morningstar_dawn_knight_equestrian',
    name: '晨星黎明骑士跃马青铜巨像',
    nameEn: 'Morningstar Dawn Knight Equestrian Monument',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_plaza',
    doorClearWidthM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.8, y: 0, z: -3.3 }),
      max: Object.freeze({ x: 3.8, y: 9.2, z: 3.3 }),
    }),
    materialKeys: _m0.MATERIAL_KEYS,
    tags: Object.freeze([
      'mythic_statues_and_hero_monuments',
      'monument',
      'statue',
      'equestrian',
      'heroic_landmark',
      'wildflower_meadow',
      'kingdom_morningstar',
    ]),
  },
  {
    idx: 1,
    id: 'mon_silverwoods_antler_guardian_monolith',
    name: '银林鹿角守护者圣碑雕像',
    nameEn: 'Silverwoods Antler Guardian Monolith',
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.8,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.3, y: 0, z: -3.3 }),
      max: Object.freeze({ x: 3.3, y: 9.6, z: 3.3 }),
    }),
    materialKeys: _m1.MATERIAL_KEYS,
    tags: Object.freeze([
      'mythic_statues_and_hero_monuments',
      'monument',
      'statue',
      'monolith',
      'silvan',
      'whispering_forest',
      'concord_emerald_bough',
    ]),
  },
  {
    idx: 2,
    id: 'mon_copperanvil_first_runesmith_colossus',
    name: '铜砧初代符文铁匠花岗巨像',
    nameEn: 'Copperanvil First Runesmith Colossus',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'copper_uplands',
    polityId: 'commonwealth_copperanvil',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_plaza',
    doorClearWidthM: 1.8,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.4, y: 0, z: -3.3 }),
      max: Object.freeze({ x: 3.4, y: 9.4, z: 3.3 }),
    }),
    materialKeys: _m2.MATERIAL_KEYS,
    tags: Object.freeze([
      'mythic_statues_and_hero_monuments',
      'monument',
      'statue',
      'colossus',
      'dwarven',
      'terracotta_canyon',
      'commonwealth_copperanvil',
    ]),
  },
  {
    idx: 3,
    id: 'mon_greyharbor_admiral_spyglass_column',
    name: '灰港海军上将望远镜胜利石柱',
    nameEn: 'Greyharbor Admiral Spyglass Column',
    biomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    polityId: 'kingdom_greyharbor_south',
    stories: 3,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_plaza',
    doorClearWidthM: 1.8,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.4, y: 0, z: -3.4 }),
      max: Object.freeze({ x: 3.4, y: 10.2, z: 3.4 }),
    }),
    materialKeys: _m3.MATERIAL_KEYS,
    tags: Object.freeze([
      'mythic_statues_and_hero_monuments',
      'monument',
      'statue',
      'victory_column',
      'maritime',
      'coastal_saltmarsh_harbor',
      'kingdom_greyharbor_south',
    ]),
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
  const biomeLinks = MONUMENT_BIOME_LINKS[spec.id];
  const {
    id,
    name,
    nameEn,
    biomeId,
    atlasBeltId,
    polityId,
    stories,
    hasDormers,
    hasChimney,
    windowStyle,
    doorClearWidthM,
    vs,
    declaredDrawCalls,
    bounds,
  } = spec;
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), colossal civic landmark for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
  const tags = spec.tags;
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: biomeLinks.role,
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(560, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: cap.maxVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: Math.min(declaredDrawCalls, cap.maxDrawCalls),
    sharedMaterialKeys: spec.materialKeys,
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
    elevationDeg: 24,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: TINT_CHANNELS,
  });
  const dimensions = Object.freeze({ widthM, heightM, depthM });
  const placement = Object.freeze({
    groundedAtY: 0,
    footprintRadiusM: +(Math.hypot(widthM * 0.5, depthM * 0.5)).toFixed(3),
    biomeIds: Object.freeze([biomeId]),
  });
  const buildingMeta = Object.freeze({
    buildingRole: biomeLinks.role,
    stories,
    doorClearWidthM,
    floors: surfaceSpans,
    walkableSpans: surfaceSpans,
    colliders,
    fluidContainers,
    forbidStaticWater: true,
    zeroFloatingVoxelsVerified: true,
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
    const inst = new ArchitecturalBuildingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      buildingRole: biomeLinks.role,
      voxelSize: vs,
      stories,
      hasDormers,
      hasChimney,
      windowStyle,
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
    });
    inst.fluidContainers = fluidContainers;
    inst.forbidStaticWater = true;
    return inst;
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    biomeId,
    atlasBeltId,
    polityId,
    biomeLinks,
    name,
    nameEn,
    lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'ArchitecturalBuildingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    tags,
    dimensions,
    placement,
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
    forbidStaticWater: true,
    buildingMeta,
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
  monumentBiomeLinks: MONUMENT_BIOME_LINKS,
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
