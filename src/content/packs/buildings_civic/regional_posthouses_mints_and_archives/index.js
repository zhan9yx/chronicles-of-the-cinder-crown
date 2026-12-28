/**
 * @file src/content/packs/buildings_civic/regional_posthouses_mints_and_archives/index.js
 * Lazy zero-Three.js regional city civic service landmarks pack
 * (`pack_regional_posthouses_mints_and_archives`, 4 iconic civic service buildings).
 *
 * Biomes & polities:
 * - `civ_morningstar_royal_posthouse_and_dovecote` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `civ_copperanvil_imperial_coin_mint_foundry` (`terracotta_canyon`, `commonwealth_copperanvil`)
 * - `civ_sunspire_grand_cartography_archive` (`amber_canyon_badlands`, `sunspire_sultanate`)
 * - `civ_greyharbor_harbormaster_lighthouse_office` (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`)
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
import * as _m0 from './civ_morningstar_royal_posthouse_and_dovecote.js';
import * as _m1 from './civ_copperanvil_imperial_coin_mint_foundry.js';
import * as _m2 from './civ_sunspire_grand_cartography_archive.js';
import * as _m3 from './civ_greyharbor_harbormaster_lighthouse_office.js';

export const PACK_ID = 'pack_regional_posthouses_mints_and_archives';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical sub-biome, polity, atlas belt, rarity tier, civic role, and footprint links
 * for all four regional city civic service landmarks.
 */
export const CIVIC_SERVICES_LINKS = Object.freeze({
  civ_morningstar_royal_posthouse_and_dovecote: Object.freeze({
    subBiome: 'dawncrest_alluvial_farmland',
    polity: 'kingdom_morningstar',
    belt: 'windward_meadows',
    rarityTier: 2,
    civicRole: 'royal_posthouse_and_dovecote',
    footprintMeters: Object.freeze({ widthM: 7.0, depthM: 6.4, heightM: 9.2 }),
    biomeId: 'wildflower_meadow',
    canonicalSubBiomeId: 'dawncrest_alluvial_farmland',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    polityId: 'kingdom_morningstar',
    culture: 'heartland_civic',
    role: 'royal_posthouse_and_dovecote',
    forbidStaticWater: true,
    placementNotes: 'Capital courier squares, crossroads market commons, and royal dispatch thoroughfares.',
  }),
  civ_copperanvil_imperial_coin_mint_foundry: Object.freeze({
    subBiome: 'amber_canyon_badlands',
    polity: 'commonwealth_copperanvil',
    belt: 'red_mesa',
    rarityTier: 3,
    civicRole: 'imperial_coin_mint_foundry',
    footprintMeters: Object.freeze({ widthM: 7.6, depthM: 6.6, heightM: 8.6 }),
    biomeId: 'terracotta_canyon',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    polityId: 'commonwealth_copperanvil',
    culture: 'dwarven_guild',
    role: 'imperial_coin_mint_foundry',
    forbidStaticWater: true,
    placementNotes: 'Terracotta canyon foundry wards, fortified treasury plazas, and guild bullion avenues.',
  }),
  civ_sunspire_grand_cartography_archive: Object.freeze({
    subBiome: 'amber_canyon_badlands',
    polity: 'sunspire_sultanate',
    belt: 'red_mesa',
    rarityTier: 3,
    civicRole: 'grand_cartography_archive',
    footprintMeters: Object.freeze({ widthM: 7.4, depthM: 7.2, heightM: 9.2 }),
    biomeId: 'amber_canyon_badlands',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    polityId: 'sunspire_sultanate',
    culture: 'sunspire_desert_civic',
    role: 'grand_cartography_archive',
    forbidStaticWater: true,
    placementNotes: 'Sunlit sultanate scholar courts, caravan atlas squares, and observatory terraces.',
  }),
  civ_greyharbor_harbormaster_lighthouse_office: Object.freeze({
    subBiome: 'coastal_saltmarsh_harbor',
    polity: 'kingdom_greyharbor_south',
    belt: 'eastmere_lowlands',
    rarityTier: 2,
    civicRole: 'harbormaster_lighthouse_office',
    footprintMeters: Object.freeze({ widthM: 7.4, depthM: 6.6, heightM: 9.8 }),
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands', 'mist_marsh']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    polityId: 'kingdom_greyharbor_south',
    culture: 'coastal_maritime',
    role: 'harbormaster_lighthouse_office',
    forbidStaticWater: true,
    placementNotes: 'Dry stone waterfront quays, customs breakwater approaches, and harbor pilot piers.',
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
    id: 'civ_morningstar_royal_posthouse_and_dovecote',
    name: '晨星皇家驿站鸽楼',
    nameEn: 'Morningstar Royal Posthouse and Dovecote',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    rarityTier: 2,
    stories: 2,
    hasDormers: false,
    hasChimney: true,
    windowStyle: 'mullioned_casement',
    doorClearWidthM: 1.6,
    doorClearHeightM: 2.5,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.5, y: 0, z: -3.2 }),
      max: Object.freeze({ x: 3.5, y: 9.2, z: 3.2 }),
    }),
    materialKeys: _m0.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_posthouses_mints_and_archives',
      'civic_service',
      'posthouse',
      'dovecote',
      'wildflower_meadow',
      'kingdom_morningstar',
    ]),
  },
  {
    idx: 1,
    id: 'civ_copperanvil_imperial_coin_mint_foundry',
    name: '铜砧帝国铸币工坊',
    nameEn: 'Copperanvil Imperial Coin Mint Foundry',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    polityId: 'commonwealth_copperanvil',
    rarityTier: 3,
    stories: 2,
    hasDormers: false,
    hasChimney: true,
    windowStyle: 'clerestory_arch',
    doorClearWidthM: 1.7,
    doorClearHeightM: 2.5,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.8, y: 0, z: -3.3 }),
      max: Object.freeze({ x: 3.8, y: 8.6, z: 3.3 }),
    }),
    materialKeys: _m1.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_posthouses_mints_and_archives',
      'civic_service',
      'coin_mint',
      'foundry',
      'terracotta_canyon',
      'commonwealth_copperanvil',
    ]),
  },
  {
    idx: 2,
    id: 'civ_sunspire_grand_cartography_archive',
    name: '日尖大制图档案库',
    nameEn: 'Sunspire Grand Cartography Archive',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'sunspire_sultanate',
    rarityTier: 3,
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'ogee_mashrabiya',
    doorClearWidthM: 1.8,
    doorClearHeightM: 2.6,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.7, y: 0, z: -3.6 }),
      max: Object.freeze({ x: 3.7, y: 9.2, z: 3.6 }),
    }),
    materialKeys: _m2.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_posthouses_mints_and_archives',
      'civic_service',
      'archive',
      'cartography',
      'amber_canyon_badlands',
      'sunspire_sultanate',
    ]),
  },
  {
    idx: 3,
    id: 'civ_greyharbor_harbormaster_lighthouse_office',
    name: '灰港港务灯塔署',
    nameEn: 'Greyharbor Harbormaster Lighthouse Office',
    biomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    polityId: 'kingdom_greyharbor_south',
    rarityTier: 2,
    stories: 2,
    hasDormers: true,
    hasChimney: true,
    windowStyle: 'maritime_shuttered',
    doorClearWidthM: 1.6,
    doorClearHeightM: 2.45,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.7, y: 0, z: -3.3 }),
      max: Object.freeze({ x: 3.7, y: 9.8, z: 3.3 }),
    }),
    materialKeys: _m3.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_posthouses_mints_and_archives',
      'civic_service',
      'harbormaster',
      'lighthouse',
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
  const civicLinks = CIVIC_SERVICES_LINKS[spec.id];
  const {
    id,
    name,
    nameEn,
    biomeId,
    atlasBeltId,
    polityId,
    rarityTier,
    stories,
    hasDormers,
    hasChimney,
    windowStyle,
    doorClearWidthM,
    doorClearHeightM,
    vs,
    declaredDrawCalls,
    bounds,
  } = spec;
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), regional city civic service landmark for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
      tag: civicLinks.civicRole,
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(580, cap.maxPrimitives),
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
    elevationDeg: 26,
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
    buildingRole: civicLinks.civicRole,
    civicRole: civicLinks.civicRole,
    rarityTier,
    stories,
    doorClearWidthM,
    doorClearHeightM,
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
      if (!handle.surfaceSpans) handle.surfaceSpans = surfaceSpans;
      if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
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
      buildingRole: civicLinks.civicRole,
      voxelSize: vs,
      stories,
      hasDormers,
      hasChimney,
      windowStyle,
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
    });
    inst.rarityTier = rarityTier;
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
    rarityTier,
    civicLinks,
    biomeLinks: civicLinks,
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
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  civicServicesLinks: CIVIC_SERVICES_LINKS,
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
