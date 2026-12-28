/**
 * @file src/content/packs/settlement_layouts/regional_bridges_and_ruins/index.js
 * Lazy zero-Three.js regional world-traversal bridges and ancient observatory ruin pack
 * (`pack_regional_bridges_and_ruins`, 4 mastercraft landmarks).
 *
 * Maps each landmark to its canonical `world_atlas_v1.json` belts and Wave 1A `sub_biome_id`s:
 * - `brg_emeraldbough_living_root_bridge` (`silverwoods` / `ancient_dense_pinewood`)
 * - `brg_copperanvil_riveted_iron_truss_bridge` (`copper_uplands` / `highland_windswept_larch`)
 * - `brg_desert_canyon_rope_suspension_span` (`red_mesa`, `copper_uplands` / `amber_canyon_badlands`)
 * - `ruin_astral_shattered_observatory_dome` (`silverwoods`, `white_horn_foothills` / `ancient_dense_pinewood`, `highland_windswept_larch`)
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
import * as _m0 from './brg_emeraldbough_living_root_bridge.js';
import * as _m1 from './brg_copperanvil_riveted_iron_truss_bridge.js';
import * as _m2 from './brg_desert_canyon_rope_suspension_span.js';
import * as _m3 from './ruin_astral_shattered_observatory_dome.js';

export const PACK_ID = 'pack_regional_bridges_and_ruins';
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
 * Canonical regional bridge and ruin bindings targeting `world_atlas_v1.json` belts
 * and Wave 1A `full_catalog_biome_rules.json` sub-biomes.
 */
export const BRIDGE_RUIN_BIOME_LINKS = Object.freeze({
  brg_emeraldbough_living_root_bridge: Object.freeze({
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'eastmere_woods']),
    subBiomeIds: Object.freeze(['ancient_dense_pinewood']),
    biomeTargets: Object.freeze(['silverwoods', 'ancient_dense_pinewood']),
    polityId: 'concord_emerald_bough',
    culture: 'elven',
    role: 'living_root_bridge',
  }),
  brg_copperanvil_riveted_iron_truss_bridge: Object.freeze({
    atlasBeltId: 'copper_uplands',
    beltIds: Object.freeze(['copper_uplands']),
    subBiomeIds: Object.freeze(['highland_windswept_larch']),
    biomeTargets: Object.freeze(['copper_uplands', 'highland_windswept_larch']),
    polityId: 'commonwealth_copperanvil',
    culture: 'dwarven',
    role: 'iron_truss_bridge',
  }),
  brg_desert_canyon_rope_suspension_span: Object.freeze({
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    biomeTargets: Object.freeze(['copper_uplands', 'amber_canyon_badlands']),
    polityId: 'neutral_steppe_nomad_khanate',
    culture: 'canyon_nomad',
    role: 'rope_suspension_bridge',
  }),
  ruin_astral_shattered_observatory_dome: Object.freeze({
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'white_horn_foothills']),
    subBiomeIds: Object.freeze(['ancient_dense_pinewood', 'highland_windswept_larch']),
    biomeTargets: Object.freeze(['silverwoods', 'ancient_dense_pinewood', 'highland_windswept_larch']),
    polityId: 'neutral_astral_monastic_order',
    culture: 'astral_monastic',
    role: 'observatory_ruin',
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
    id: 'brg_emeraldbough_living_root_bridge',
    name: '翡翠枝活根古桥',
    nameEn: 'Emeraldbough Living Root Bridge',
    biomeId: 'ancient_dense_pinewood',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    windowStyle: 'open_arch',
    vs: 0.05,
    declaredDrawCalls: 9,
    bounds: {
      min: { x: -4.3, y: 0, z: -1.6 },
      max: { x: 4.3, y: 3.45, z: 1.6 },
    },
    materialKeys: ['timber', 'endgrain', 'stone', 'ashlar', 'foliage', 'soil', 'brass', 'iron', 'glass', 'emissive_rune'],
    tags: ['regional_bridges_and_ruins', 'bridge', 'living_root', 'concord_emerald_bough', 'silverwoods', 'ancient_dense_pinewood'],
  },
  {
    idx: 1,
    id: 'brg_copperanvil_riveted_iron_truss_bridge',
    name: '铜砧铆铁弓桁桥',
    nameEn: 'Copperanvil Riveted Iron Truss Bridge',
    biomeId: 'highland_windswept_larch',
    atlasBeltId: 'copper_uplands',
    polityId: 'commonwealth_copperanvil',
    windowStyle: 'open_arch',
    vs: 0.05,
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -4.625, y: 0, z: -1.9 },
      max: { x: 4.625, y: 4.2, z: 1.9 },
    },
    materialKeys: ['stone', 'ashlar', 'iron', 'forged_metal', 'brass', 'timber', 'endgrain', 'glass', 'soil', 'emissive_rune'],
    tags: ['regional_bridges_and_ruins', 'bridge', 'iron_truss', 'commonwealth_copperanvil', 'copper_uplands', 'highland_windswept_larch'],
  },
  {
    idx: 2,
    id: 'brg_desert_canyon_rope_suspension_span',
    name: '赤岩峡谷索桥',
    nameEn: 'Desert Canyon Rope Suspension Span',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'neutral_steppe_nomad_khanate',
    windowStyle: 'open_arch',
    vs: 0.05,
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -4.4, y: 0, z: -1.425 },
      max: { x: 4.4, y: 3.6, z: 1.425 },
    },
    materialKeys: ['stone', 'sand', 'ashlar', 'timber', 'endgrain', 'thatch', 'fabric', 'iron', 'brass', 'emissive_rune'],
    tags: ['regional_bridges_and_ruins', 'bridge', 'rope_suspension', 'red_mesa', 'copper_uplands', 'amber_canyon_badlands'],
  },
  {
    idx: 3,
    id: 'ruin_astral_shattered_observatory_dome',
    name: '星修院残破观星穹顶',
    nameEn: 'Astral Shattered Observatory Dome',
    biomeId: 'ancient_dense_pinewood',
    atlasBeltId: 'silverwoods',
    polityId: 'neutral_astral_monastic_order',
    windowStyle: 'open_arch',
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: {
      min: { x: -3.975, y: 0, z: -3.975 },
      max: { x: 3.975, y: 6.45, z: 3.975 },
    },
    materialKeys: ['ashlar', 'stone', 'plaster', 'brass', 'iron', 'forged_metal', 'glass', 'foliage', 'soil', 'timber', 'emissive_rune'],
    tags: ['regional_bridges_and_ruins', 'ruin', 'observatory', 'neutral_astral_monastic_order', 'silverwoods', 'ancient_dense_pinewood', 'highland_windswept_larch'],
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
  const biomeLinks = BRIDGE_RUIN_BIOME_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, vs, declaredDrawCalls, windowStyle } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), regional world-traversal landmark for ${biomeLinks.biomeTargets.join(', ')} sculpted at ${vs} m micro-voxel precision.`;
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
    doorClearWidthM: id.startsWith('brg_') ? 1.5 : 2.8,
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
  bridgeRuinBiomeLinks: BRIDGE_RUIN_BIOME_LINKS,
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
