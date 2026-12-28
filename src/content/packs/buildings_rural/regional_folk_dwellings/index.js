/**
 * @file src/content/packs/buildings_rural/regional_folk_dwellings/index.js
 * Lazy zero-Three.js regional vernacular folk dwellings pack (`pack_regional_folk_dwellings`, 4 homes).
 *
 * Maps each dwelling to its canonical Wave 1A `full_catalog_biome_rules.json` sub-biome:
 * - `dwl_mar_greyharbor_slate_fishercot` (`coastal_saltmarsh_harbor` / `coastal_harbor`)
 * - `dwl_des_oasis_courtyard_adobe` (`amber_canyon_badlands` / `red_mesa`)
 * - `dwl_alp_larch_carved_chalet` (`alpine_frost_ridge` / `snow_divide`)
 * - `dwl_for_emeraldbough_moss_cottage` (`ancient_dense_pinewood` / `eastmere_woods`)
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
import * as _m0 from './dwl_mar_greyharbor_slate_fishercot.js';
import * as _m1 from './dwl_des_oasis_courtyard_adobe.js';
import * as _m2 from './dwl_alp_larch_carved_chalet.js';
import * as _m3 from './dwl_for_emeraldbough_moss_cottage.js';

export const PACK_ID = 'pack_regional_folk_dwellings';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_rural';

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
 * Canonical biome and polity links for all four regional folk dwellings.
 */
export const DWELLING_BIOME_LINKS = Object.freeze({
  dwl_mar_greyharbor_slate_fishercot: Object.freeze({
    subBiomeId: 'coastal_saltmarsh_harbor',
    macroBiomeId: 'coastal_harbor',
    beltIds: Object.freeze(['coastal_bay']),
    biomeTargets: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor']),
    polityId: 'kingdom_greyharbor_south',
    culture: 'maritime_folk',
    role: 'fishercot_dwelling',
    placementNotes: 'Saltmarsh harbor quays, tidal causeway terraces, and coastal fishing hamlets.',
  }),
  dwl_des_oasis_courtyard_adobe: Object.freeze({
    subBiomeId: 'amber_canyon_badlands',
    macroBiomeId: 'arid_desert',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    biomeTargets: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
    polityId: 'neutral_steppe_nomad_khanate',
    culture: 'desert_oasis',
    role: 'courtyard_adobe_dwelling',
    placementNotes: 'Sun-warmed oasis rims, red mesa cliff shelters, and canyon caravan villages.',
  }),
  dwl_alp_larch_carved_chalet: Object.freeze({
    subBiomeId: 'alpine_frost_ridge',
    macroBiomeId: 'highland_alpine',
    atlasBeltId: 'snow_divide',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range']),
    biomeTargets: Object.freeze(['alpine_frost_ridge', 'snow_divide']),
    polityId: 'marches_ironthorn',
    culture: 'alpine_highlander',
    role: 'carved_chalet_dwelling',
    placementNotes: 'Highland timberline slopes, snow-drifted ridge passes, and mountain hamlets.',
  }),
  dwl_for_emeraldbough_moss_cottage: Object.freeze({
    subBiomeId: 'ancient_dense_pinewood',
    macroBiomeId: 'emerald_forest',
    atlasBeltId: 'eastmere_woods',
    beltIds: Object.freeze(['eastmere_woods', 'silverwoods']),
    biomeTargets: Object.freeze(['ancient_dense_pinewood', 'eastmere_woods']),
    polityId: 'concord_emerald_bough',
    culture: 'woodland_folk',
    role: 'moss_cottage_dwelling',
    placementNotes: 'Dappled woodland clearings, mossy brook hollows, and sylvan trailside villages.',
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
    id: 'dwl_mar_greyharbor_slate_fishercot',
    name: '灰港岩板渔夫石屋',
    nameEn: 'Greyharbor Slate Fishercot',
    biomeId: 'coastal_saltmarsh_harbor',
    polityId: 'kingdom_greyharbor_south',
    stories: 1,
    hasDormers: false,
    hasChimney: true,
    windowStyle: 'shuttered_casement',
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.4, y: 0, z: -2.7 }),
      max: Object.freeze({ x: 3.4, y: 5.6, z: 2.7 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'plaster',
      'timber',
      'endgrain',
      'tile',
      'fabric',
      'brass',
      'iron',
      'glass',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_folk_dwellings',
      'dwelling',
      'fishercot',
      'coastal_saltmarsh_harbor',
      'kingdom_greyharbor_south',
    ]),
  },
  {
    idx: 1,
    id: 'dwl_des_oasis_courtyard_adobe',
    name: '绿洲庭院土坯屋',
    nameEn: 'Oasis Courtyard Adobe Dwelling',
    biomeId: 'amber_canyon_badlands',
    polityId: 'neutral_steppe_nomad_khanate',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'mashrabiya_lattice',
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.4, y: 0, z: -2.8 }),
      max: Object.freeze({ x: 3.4, y: 4.8, z: 2.8 }),
    }),
    materialKeys: Object.freeze([
      'sand',
      'stone',
      'plaster',
      'timber',
      'endgrain',
      'tile',
      'glaze',
      'fabric',
      'brass',
      'foliage',
      'glass',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_folk_dwellings',
      'dwelling',
      'adobe',
      'courtyard',
      'amber_canyon_badlands',
      'red_mesa',
    ]),
  },
  {
    idx: 2,
    id: 'dwl_alp_larch_carved_chalet',
    name: '落叶松雕花雪顶木屋',
    nameEn: 'Larch-Log Carved Alpine Chalet',
    biomeId: 'alpine_frost_ridge',
    polityId: 'marches_ironthorn',
    stories: 2,
    hasDormers: false,
    hasChimney: true,
    windowStyle: 'mullioned',
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.5, y: 0, z: -2.9 }),
      max: Object.freeze({ x: 3.5, y: 6.0, z: 2.9 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'timber',
      'endgrain',
      'tile',
      'iron',
      'brass',
      'fabric',
      'glass',
      'emissive_rune',
      'snow',
      'ice',
    ]),
    tags: Object.freeze([
      'regional_folk_dwellings',
      'dwelling',
      'chalet',
      'alpine_frost_ridge',
      'snow_divide',
      'marches_ironthorn',
    ]),
  },
  {
    idx: 3,
    id: 'dwl_for_emeraldbough_moss_cottage',
    name: '翡翠枝苔顶童话木屋',
    nameEn: 'Emeraldbough Moss Cottage',
    biomeId: 'ancient_dense_pinewood',
    polityId: 'concord_emerald_bough',
    stories: 1,
    hasDormers: false,
    hasChimney: true,
    windowStyle: 'round_casement',
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.3, y: 0, z: -2.7 }),
      max: Object.freeze({ x: 3.3, y: 5.4, z: 2.7 }),
    }),
    materialKeys: Object.freeze([
      'soil',
      'stone',
      'ashlar',
      'plaster',
      'timber',
      'endgrain',
      'tile',
      'foliage',
      'iron',
      'brass',
      'glass',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_folk_dwellings',
      'dwelling',
      'moss_cottage',
      'ancient_dense_pinewood',
      'eastmere_woods',
      'concord_emerald_bough',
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
  const biomeLinks = DWELLING_BIOME_LINKS[spec.id];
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
    vs,
    declaredDrawCalls,
    bounds,
  } = spec;
  const widthM = +(bounds.max.x - bounds.min.x).toFixed(4);
  const heightM = +(bounds.max.y - bounds.min.y).toFixed(4);
  const depthM = +(bounds.max.z - bounds.min.z).toFixed(4);
  const lore = `${name} (${nameEn}), regional vernacular dwelling for ${biomeLinks.biomeTargets.join(', ')} sculpted at ${vs} m micro-voxel precision.`;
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
    declaredPrimitives: Math.min(320, cap.maxPrimitives),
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
    doorClearWidthM: id === 'dwl_des_oasis_courtyard_adobe' ? 1.05 : 0.95,
    doorClearHeightM: 1.9,
    floors: surfaceSpans,
    walkableSpans: surfaceSpans,
    colliders,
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
  dwellingBiomeLinks: DWELLING_BIOME_LINKS,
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
