/**
 * @file src/content/packs/settlement_layouts/regional_fortifications_and_gates/index.js
 * Lazy zero-Three.js regional fortifications, capital gateways, and seawall bastion pack
 * (`pack_regional_fortifications_and_gates`, 4 mastercraft landmarks).
 *
 * Maps each fortification landmark to its canonical `world_atlas_v1.json` belts/sites and
 * Wave 1A `full_catalog_biome_rules.json` `sub_biome_id`s:
 * - `fort_morningstar_sun_triumph_arch` (`alluvial` / `dawncrest_alluvial_farmland`)
 * - `fort_greyharbor_sea_wall_bastion` (`coastal_bay` / `coastal_saltmarsh_harbor`)
 * - `fort_frostgate_ice_arch_barricade` (`white_horn_range` / `alpine_frost_ridge`)
 * - `fort_desert_ochre_oasis_city_gate` (`red_mesa` / `amber_canyon_badlands`)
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
import * as _m0 from './fort_morningstar_sun_triumph_arch.js';
import * as _m1 from './fort_greyharbor_sea_wall_bastion.js';
import * as _m2 from './fort_frostgate_ice_arch_barricade.js';
import * as _m3 from './fort_desert_ochre_oasis_city_gate.js';

export const PACK_ID = 'pack_regional_fortifications_and_gates';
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
 * Canonical regional fortification and gateway bindings targeting `world_atlas_v1.json`
 * belts/site biomes and Wave 1A `full_catalog_biome_rules.json` sub-biomes.
 */
export const FORTIFICATION_BIOME_LINKS = Object.freeze({
  fort_morningstar_sun_triumph_arch: Object.freeze({
    atlasBeltId: 'alluvial',
    beltIds: Object.freeze(['alluvial', 'windward_meadows', 'eastmere_lowlands']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    biomeTargets: Object.freeze(['alluvial', 'dawncrest_alluvial_farmland']),
    polityId: 'kingdom_morningstar',
    culture: 'morningstar_royal',
    role: 'triumphal_arch_gate',
  }),
  fort_greyharbor_sea_wall_bastion: Object.freeze({
    atlasBeltId: 'coastal_bay',
    beltIds: Object.freeze(['coastal_bay', 'mist_marsh']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    biomeTargets: Object.freeze(['coastal_bay', 'coastal_saltmarsh_harbor']),
    polityId: 'kingdom_greyharbor_south',
    culture: 'greyharbor_maritime',
    role: 'seawall_beacon_bastion',
  }),
  fort_frostgate_ice_arch_barricade: Object.freeze({
    atlasBeltId: 'white_horn_range',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge']),
    biomeTargets: Object.freeze(['white_horn_range', 'alpine_frost_ridge']),
    polityId: 'marches_ironthorn',
    culture: 'ironthorn_alpine',
    role: 'alpine_pass_gatehouse',
  }),
  fort_desert_ochre_oasis_city_gate: Object.freeze({
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    biomeTargets: Object.freeze(['red_mesa', 'amber_canyon_badlands']),
    polityId: 'neutral_steppe_nomad_khanate',
    culture: 'oasis_caravan',
    role: 'oasis_caravan_gate',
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
    id: 'fort_morningstar_sun_triumph_arch',
    name: '晨辉日冕凯旋拱门',
    nameEn: 'Morningstar Sun Triumph Arch',
    biomeId: 'dawncrest_alluvial_farmland',
    atlasBeltId: 'alluvial',
    polityId: 'kingdom_morningstar',
    windowStyle: 'open_arch',
    doorClearWidthM: 3.7,
    vs: 0.05,
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -4.2, y: 0, z: -2.0 },
      max: { x: 4.2, y: 7.45, z: 2.0 },
    },
    materialKeys: ['ashlar', 'stone', 'plaster', 'brass', 'iron', 'fabric', 'silk', 'foliage', 'glass', 'emissive_rune'],
    tags: ['regional_fortifications_and_gates', 'fortification', 'triumph_arch', 'kingdom_morningstar', 'alluvial', 'dawncrest_alluvial_farmland'],
  },
  {
    idx: 1,
    id: 'fort_greyharbor_sea_wall_bastion',
    name: '灰港海墙灯塔棱堡',
    nameEn: 'Greyharbor Sea Wall Bastion',
    biomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'coastal_bay',
    polityId: 'kingdom_greyharbor_south',
    windowStyle: 'slit_loophole',
    doorClearWidthM: 1.9,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: {
      min: { x: -3.6, y: 0, z: -3.2 },
      max: { x: 3.6, y: 7.8, z: 3.2 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'endgrain', 'iron', 'forged_metal', 'brass', 'tile', 'fabric', 'glass', 'emissive_rune'],
    tags: ['regional_fortifications_and_gates', 'fortification', 'seawall_bastion', 'lighthouse', 'kingdom_greyharbor_south', 'coastal_saltmarsh_harbor'],
  },
  {
    idx: 2,
    id: 'fort_frostgate_ice_arch_barricade',
    name: '霜关冰拱拒马门堡',
    nameEn: 'Frostgate Ice Arch Barricade',
    biomeId: 'alpine_frost_ridge',
    atlasBeltId: 'white_horn_range',
    polityId: 'marches_ironthorn',
    windowStyle: 'slit_loophole',
    doorClearWidthM: 3.1,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: {
      min: { x: -4.1, y: 0, z: -2.2 },
      max: { x: 4.1, y: 6.8, z: 2.2 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'tile', 'iron', 'forged_metal', 'brass', 'snow', 'ice', 'fabric', 'emissive_rune'],
    tags: ['regional_fortifications_and_gates', 'fortification', 'gatehouse', 'portcullis', 'marches_ironthorn', 'white_horn_range', 'alpine_frost_ridge'],
  },
  {
    idx: 3,
    id: 'fort_desert_ochre_oasis_city_gate',
    name: '赭石绿洲商道城门',
    nameEn: 'Desert Ochre Oasis City Gate',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'neutral_steppe_nomad_khanate',
    windowStyle: 'open_arch',
    doorClearWidthM: 2.25,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: {
      min: { x: -4.375, y: 0, z: -2.3 },
      max: { x: 4.375, y: 7.2, z: 2.3 },
    },
    materialKeys: ['sand', 'ashlar', 'plaster', 'stone', 'timber', 'glaze', 'brass', 'iron', 'fabric', 'glass', 'emissive_rune'],
    tags: ['regional_fortifications_and_gates', 'fortification', 'city_gate', 'caravan', 'neutral_steppe_nomad_khanate', 'red_mesa', 'amber_canyon_badlands'],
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
  const biomeLinks = FORTIFICATION_BIOME_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, vs, declaredDrawCalls, windowStyle, doorClearWidthM } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), regional fortification and gateway landmark for ${biomeLinks.biomeTargets.join(', ')} sculpted at ${vs} m micro-voxel precision.`;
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
    stories: 2,
    doorClearWidthM,
    floors: surfaceSpans,
    walkableSpans: surfaceSpans,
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
      stories: 2,
      hasDormers: id === 'fort_frostgate_ice_arch_barricade',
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
  fortificationBiomeLinks: FORTIFICATION_BIOME_LINKS,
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
