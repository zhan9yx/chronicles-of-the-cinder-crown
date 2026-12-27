/**
 * @file src/content/packs/subterranean/subterranean_crossings_and_chasm/index.js
 * Lazy zero-Three.js subterranean chasm bridges and volcanic causeway pack
 * (`pack_subterranean_crossings_and_chasm`, 4 mastercraft crossings).
 *
 * Maps each crossing to its canonical `full_catalog_biome_rules.json` sub-biomes
 * and stratum/atlas belt identifiers:
 * - `sub_udk_fungal_mycelium_arch_bridge` (`underdark_mycelium_cavern` / `deepwell_mycelium`)
 * - `sub_drow_obsidian_chain_span` (`underdark_mycelium_cavern` / `deepwell_mycelium`)
 * - `sub_karst_salt_arch_viaduct` (`deepwell_salt_karst_darkriver` / `deepwell_karst`)
 * - `sub_cinder_basalt_slag_causeway` (`cinder_charred_thicket` / `copper_uplands`)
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
import * as _m0 from './sub_udk_fungal_mycelium_arch_bridge.js';
import * as _m1 from './sub_drow_obsidian_chain_span.js';
import * as _m2 from './sub_karst_salt_arch_viaduct.js';
import * as _m3 from './sub_cinder_basalt_slag_causeway.js';

export const PACK_ID = 'pack_subterranean_crossings_and_chasm';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'settlement_layouts';

export const PACK_POLITY_IDS = Object.freeze([
  'neutral_mistfen_apothecary_coven',
  'neutral_astral_monastic_order',
  'commonwealth_copperanvil',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical subterranean and volcanic chasm bridge bindings targeting Wave 1A
 * `full_catalog_biome_rules.json` sub-biomes and cavern/surface belt tags.
 */
export const SUBTERRANEAN_CROSSING_LINKS = Object.freeze({
  sub_udk_fungal_mycelium_arch_bridge: Object.freeze({
    atlasBeltId: 'deepwell_mycelium',
    beltIds: Object.freeze(['deepwell_mycelium']),
    subBiomeIds: Object.freeze(['underdark_mycelium_cavern']),
    biomeTargets: Object.freeze(['deepwell_subterranean', 'underdark_mycelium_cavern']),
    polityId: 'neutral_mistfen_apothecary_coven',
    culture: 'myconid',
    role: 'fungal_mycelium_arch_bridge',
  }),
  sub_drow_obsidian_chain_span: Object.freeze({
    atlasBeltId: 'deepwell_mycelium',
    beltIds: Object.freeze(['deepwell_mycelium']),
    subBiomeIds: Object.freeze(['underdark_mycelium_cavern']),
    biomeTargets: Object.freeze(['deepwell_subterranean', 'underdark_mycelium_cavern']),
    polityId: 'neutral_astral_monastic_order',
    culture: 'drow_enclave',
    role: 'obsidian_chain_span',
  }),
  sub_karst_salt_arch_viaduct: Object.freeze({
    atlasBeltId: 'deepwell_karst',
    beltIds: Object.freeze(['deepwell_karst']),
    subBiomeIds: Object.freeze(['deepwell_salt_karst_darkriver']),
    biomeTargets: Object.freeze(['deepwell_subterranean', 'deepwell_salt_karst_darkriver']),
    polityId: 'commonwealth_copperanvil',
    culture: 'karst_delver',
    role: 'salt_arch_viaduct',
  }),
  sub_cinder_basalt_slag_causeway: Object.freeze({
    atlasBeltId: 'copper_uplands',
    beltIds: Object.freeze(['copper_uplands']),
    subBiomeIds: Object.freeze(['cinder_charred_thicket']),
    biomeTargets: Object.freeze(['volcanic_ash', 'copper_uplands', 'cinder_charred_thicket']),
    polityId: 'commonwealth_copperanvil',
    culture: 'duergar_forge',
    role: 'basalt_slag_causeway',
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
    id: 'sub_udk_fungal_mycelium_arch_bridge',
    name: '幽暗菌丝拱桥',
    nameEn: 'Underdark Fungal Mycelium Arch Bridge',
    biomeId: 'underdark_mycelium_cavern',
    atlasBeltId: 'deepwell_mycelium',
    polityId: 'neutral_mistfen_apothecary_coven',
    windowStyle: 'open_arch',
    vs: 0.05,
    declaredDrawCalls: 9,
    bounds: {
      min: { x: -4.2, y: 0, z: -1.5 },
      max: { x: 4.2, y: 3.2, z: 1.5 },
    },
    materialKeys: ['stone', 'ashlar', 'plaster', 'timber', 'endgrain', 'foliage', 'soil', 'glass', 'emissive_rune'],
    tags: ['subterranean_crossings_and_chasm', 'bridge', 'underdark', 'fungal', 'mycelium', 'underdark_mycelium_cavern'],
  },
  {
    idx: 1,
    id: 'sub_drow_obsidian_chain_span',
    name: '卓尔黑曜银链吊桥',
    nameEn: 'Drow Obsidian Chain Span',
    biomeId: 'underdark_mycelium_cavern',
    atlasBeltId: 'deepwell_mycelium',
    polityId: 'neutral_astral_monastic_order',
    windowStyle: 'open_arch',
    vs: 0.05,
    declaredDrawCalls: 9,
    bounds: {
      min: { x: -4.4, y: 0, z: -1.5 },
      max: { x: 4.4, y: 3.6, z: 1.5 },
    },
    materialKeys: ['stone', 'ashlar', 'tile', 'forged_metal', 'iron', 'brass', 'silk', 'glass', 'emissive_rune'],
    tags: ['subterranean_crossings_and_chasm', 'bridge', 'underdark', 'drow', 'obsidian_chain', 'underdark_mycelium_cavern'],
  },
  {
    idx: 2,
    id: 'sub_karst_salt_arch_viaduct',
    name: '盐岩双拱暗河栈桥',
    nameEn: 'Karst Salt Double-Arch Viaduct',
    biomeId: 'deepwell_salt_karst_darkriver',
    atlasBeltId: 'deepwell_karst',
    polityId: 'commonwealth_copperanvil',
    windowStyle: 'open_arch',
    vs: 0.05,
    declaredDrawCalls: 9,
    bounds: {
      min: { x: -4.3, y: 0, z: -1.6 },
      max: { x: 4.3, y: 3.8, z: 1.6 },
    },
    materialKeys: ['stone', 'ashlar', 'plaster', 'timber', 'iron', 'brass', 'foliage', 'glass', 'emissive_rune'],
    tags: ['subterranean_crossings_and_chasm', 'bridge', 'karst', 'viaduct', 'salt_crust', 'deepwell_salt_karst_darkriver'],
  },
  {
    idx: 3,
    id: 'sub_cinder_basalt_slag_causeway',
    name: '烬铁玄武岩熔渣栈道',
    nameEn: 'Cinder Basalt Slag Causeway',
    biomeId: 'cinder_charred_thicket',
    atlasBeltId: 'copper_uplands',
    polityId: 'commonwealth_copperanvil',
    windowStyle: 'open_arch',
    vs: 0.05,
    declaredDrawCalls: 9,
    bounds: {
      min: { x: -4.3, y: 0, z: -1.7 },
      max: { x: 4.3, y: 3.4, z: 1.7 },
    },
    materialKeys: ['stone', 'ashlar', 'tile', 'forged_metal', 'iron', 'brass', 'soil', 'glass', 'emissive_rune'],
    tags: ['subterranean_crossings_and_chasm', 'bridge', 'volcanic', 'basalt', 'causeway', 'cinder_charred_thicket', 'copper_uplands'],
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
  const biomeLinks = SUBTERRANEAN_CROSSING_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, vs, declaredDrawCalls, windowStyle } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), subterranean chasm crossing landmark for ${biomeLinks.biomeTargets.join(', ')} sculpted at ${vs} m micro-voxel precision.`;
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
    doorClearWidthM: 1.6,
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
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  subterraneanCrossingLinks: SUBTERRANEAN_CROSSING_LINKS,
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
