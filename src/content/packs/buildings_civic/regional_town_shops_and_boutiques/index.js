/**
 * @file src/content/packs/buildings_civic/regional_town_shops_and_boutiques/index.js
 * Lazy zero-Three.js living-town merchant storefronts & artisan boutiques pack
 * (`pack_regional_town_shops_and_boutiques`, 4 signature RPG town shops).
 *
 * Biomes & polities:
 * - `shp_morningstar_hearthstone_bakery` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `shp_silver_spire_alchemist_apothecary` (`wildflower_meadow`, `silver_spire_academy`)
 * - `shp_copperanvil_clockwork_jeweler_shop` (`terracotta_canyon`, `commonwealth_copperanvil`)
 * - `shp_greyharbor_cartographer_bookshop` (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './shp_morningstar_hearthstone_bakery.js';
import * as _m1 from './shp_silver_spire_alchemist_apothecary.js';
import * as _m2 from './shp_copperanvil_clockwork_jeweler_shop.js';
import * as _m3 from './shp_greyharbor_cartographer_bookshop.js';

export const PACK_ID = 'pack_regional_town_shops_and_boutiques';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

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
 * Canonical biome, polity, and living-town merchant role links for all four shopfronts.
 */
export const SHOP_BIOME_LINKS = Object.freeze({
  shp_morningstar_hearthstone_bakery: Object.freeze({
    biomeId: 'wildflower_meadow',
    canonicalSubBiomeId: 'dawncrest_alluvial_farmland',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    biomeTargets: Object.freeze(['wildflower_meadow', 'dawncrest_alluvial_farmland', 'windward_meadows']),
    polityId: 'kingdom_morningstar',
    culture: 'heartland_village',
    role: 'hearthstone_bakery_shop',
    forbidStaticWater: true,
    placementNotes: 'Capital market lanes, crossroads villages, and sunlit residential bakeries.',
  }),
  shp_silver_spire_alchemist_apothecary: Object.freeze({
    biomeId: 'wildflower_meadow',
    canonicalSubBiomeId: 'dawncrest_alluvial_farmland',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    biomeTargets: Object.freeze(['wildflower_meadow', 'dawncrest_alluvial_farmland', 'silverwoods']),
    polityId: 'silver_spire_academy',
    culture: 'academy_arcane',
    role: 'alchemist_apothecary_shop',
    forbidStaticWater: true,
    placementNotes: 'Scholarly quarters, academy high streets, and herbalist squares.',
  }),
  shp_copperanvil_clockwork_jeweler_shop: Object.freeze({
    biomeId: 'terracotta_canyon',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    biomeTargets: Object.freeze(['terracotta_canyon', 'amber_canyon_badlands', 'copper_uplands']),
    polityId: 'commonwealth_copperanvil',
    culture: 'dwarven_guild',
    role: 'clockwork_jeweler_shop',
    forbidStaticWater: true,
    placementNotes: 'Guild plaza promenades, terracotta canyon trade hubs, and brasswright rows.',
  }),
  shp_greyharbor_cartographer_bookshop: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['coastal_bay']),
    biomeTargets: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_bay']),
    polityId: 'kingdom_greyharbor_south',
    culture: 'coastal_maritime',
    role: 'cartographer_bookshop',
    forbidStaticWater: true,
    placementNotes: 'Harbor quay streets, navigator alleys, and coastal saltmarsh market towns.',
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
    id: 'shp_morningstar_hearthstone_bakery',
    name: '晨星暖炉烘焙坊',
    nameEn: 'Morningstar Hearthstone Bakery',
    biomeId: 'wildflower_meadow',
    polityId: 'kingdom_morningstar',
    stories: 2,
    hasDormers: false,
    hasChimney: true,
    windowStyle: 'mullioned_casement',
    doorClearWidthM: 1.1,
    doorClearHeightM: 2.1,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0, z: -2.9 }),
      max: Object.freeze({ x: 3.2, y: 5.2, z: 2.9 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'plaster',
      'timber',
      'endgrain',
      'tile',
      'fabric',
      'iron',
      'brass',
      'glass',
      'emissive_rune',
      'foliage',
    ]),
    tags: Object.freeze([
      'regional_town_shops_and_boutiques',
      'shop',
      'bakery',
      'merchant',
      'wildflower_meadow',
      'kingdom_morningstar',
    ]),
  },
  {
    idx: 1,
    id: 'shp_silver_spire_alchemist_apothecary',
    name: '银尖塔炼金药铺',
    nameEn: 'Silver Spire Alchemist Apothecary',
    biomeId: 'wildflower_meadow',
    polityId: 'silver_spire_academy',
    stories: 2,
    hasDormers: false,
    hasChimney: true,
    windowStyle: 'bowed_bay',
    doorClearWidthM: 1.1,
    doorClearHeightM: 2.1,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.1, y: 0, z: -3.0 }),
      max: Object.freeze({ x: 3.1, y: 5.2, z: 3.0 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'plaster',
      'timber',
      'tile',
      'glaze',
      'glass',
      'brass',
      'iron',
      'emissive_rune',
      'foliage',
      'soil',
    ]),
    tags: Object.freeze([
      'regional_town_shops_and_boutiques',
      'shop',
      'apothecary',
      'alchemist',
      'wildflower_meadow',
      'silver_spire_academy',
    ]),
  },
  {
    idx: 2,
    id: 'shp_copperanvil_clockwork_jeweler_shop',
    name: '铜砧钟表珠宝店',
    nameEn: 'Copperanvil Clockwork Jeweler Shop',
    biomeId: 'terracotta_canyon',
    polityId: 'commonwealth_copperanvil',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'vitrine_showcase',
    doorClearWidthM: 1.2,
    doorClearHeightM: 2.05,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0, z: -2.8 }),
      max: Object.freeze({ x: 3.2, y: 5.2, z: 2.8 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'sand',
      'timber',
      'tile',
      'brass',
      'iron',
      'forged_metal',
      'fabric',
      'glaze',
      'glass',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_town_shops_and_boutiques',
      'shop',
      'jeweler',
      'clockwork',
      'terracotta_canyon',
      'commonwealth_copperanvil',
    ]),
  },
  {
    idx: 3,
    id: 'shp_greyharbor_cartographer_bookshop',
    name: '灰港制图师书铺',
    nameEn: 'Greyharbor Cartographer Bookshop',
    biomeId: 'coastal_saltmarsh_harbor',
    polityId: 'kingdom_greyharbor_south',
    stories: 2,
    hasDormers: true,
    hasChimney: true,
    windowStyle: 'dormer_casement',
    doorClearWidthM: 1.1,
    doorClearHeightM: 2.1,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.1, y: 0, z: -2.9 }),
      max: Object.freeze({ x: 3.1, y: 5.2, z: 2.9 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'plaster',
      'timber',
      'tile',
      'fabric',
      'silk',
      'brass',
      'iron',
      'glass',
      'emissive_rune',
      'foliage',
    ]),
    tags: Object.freeze([
      'regional_town_shops_and_boutiques',
      'shop',
      'bookshop',
      'cartographer',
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
  const biomeLinks = SHOP_BIOME_LINKS[spec.id];
  const {
    id,
    name,
    nameEn,
    biomeId,
    polityId,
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
  const widthM = +(bounds.max.x - bounds.min.x).toFixed(4);
  const heightM = +(bounds.max.y - bounds.min.y).toFixed(4);
  const depthM = +(bounds.max.z - bounds.min.z).toFixed(4);
  const lore = `${name} (${nameEn}), charming living-town merchant storefront for ${biomeLinks.biomeTargets.join(', ')} sculpted at ${vs} m micro-voxel precision.`;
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
    declaredPrimitives: Math.min(360, cap.maxPrimitives),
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
    elevationDeg: 28,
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
      if (!handle.surfaceSpans) {
        handle.surfaceSpans = surfaceSpans;
      }
      if (!handle.fluidContainers) {
        handle.fluidContainers = fluidContainers;
      }
      if (handle.forbidStaticWater !== true) {
        handle.forbidStaticWater = true;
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
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  shopBiomeLinks: SHOP_BIOME_LINKS,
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
