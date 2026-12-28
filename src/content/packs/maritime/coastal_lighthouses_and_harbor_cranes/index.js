/**
 * @file src/content/packs/maritime/coastal_lighthouses_and_harbor_cranes/index.js
 * Lazy zero-Three.js coastal lighthouse, harbor treadwheel crane, spiceport
 * sailmaker loft, and fjord dry-dock boathouse pack
 * (`pack_coastal_lighthouses_and_harbor_cranes`).
 *
 * Landmarks (all VS = 0.05m):
 * 1. `mrt_greyharbor_spiral_stone_lighthouse` (`coastal_saltmarsh_harbor`, `eastmere_lowlands`, `kingdom_greyharbor_south`, rarityTier 3)
 * 2. `mrt_greyharbor_harbor_treadwheel_crane` (`coastal_saltmarsh_harbor`, `eastmere_lowlands`, `kingdom_greyharbor_south`, rarityTier 2)
 * 3. `mrt_sunspire_spiceport_sailmaker_loft` (`coastal_saltmarsh_harbor`, `eastmere_lowlands`, `sunspire_sultanate`, rarityTier 2)
 * 4. `mrt_ironthorn_fjord_drydock_boathouse` (`alpine_frost_ridge`, `snow_divide`, `marches_ironthorn`, rarityTier 3)
 *
 * Pure JS, zero three imports, canonical semantic materials only, zero static
 * fluids, zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _lighthouse from './mrt_greyharbor_spiral_stone_lighthouse.js';
import * as _crane from './mrt_greyharbor_harbor_treadwheel_crane.js';
import * as _sailmaker from './mrt_sunspire_spiceport_sailmaker_loft.js';
import * as _boathouse from './mrt_ironthorn_fjord_drydock_boathouse.js';

export const PACK_ID = 'pack_coastal_lighthouses_and_harbor_cranes';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'maritime';
export const PACK_BUDGET = 'complex';

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical biome, atlas belt, sub-biome, polity, rarity, role, and footprint links.
 */
export const HARBOR_INFRA_LINKS = Object.freeze({
  mrt_greyharbor_spiral_stone_lighthouse: Object.freeze({
    subBiome: 'coastal_saltmarsh_harbor',
    polity: 'kingdom_greyharbor_south',
    belt: 'eastmere_lowlands',
    rarityTier: 3,
    settlementRole: 'spiral_stone_lighthouse',
    footprintMeters: Object.freeze({ widthM: 6.4, depthM: 6.4, heightM: 10.8 }),
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    macroBiomeId: 'coastal_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    polityId: 'kingdom_greyharbor_south',
    factionId: 'kingdom_greyharbor_south',
    role: 'spiral_stone_lighthouse',
    forbidStaticWater: true,
    placementNotes: 'Wave-washed stone headlands, harbor breakwater tips, and estuary shipping-lane beacons.',
  }),
  mrt_greyharbor_harbor_treadwheel_crane: Object.freeze({
    subBiome: 'coastal_saltmarsh_harbor',
    polity: 'kingdom_greyharbor_south',
    belt: 'eastmere_lowlands',
    rarityTier: 2,
    settlementRole: 'harbor_treadwheel_crane',
    footprintMeters: Object.freeze({ widthM: 7.2, depthM: 6.0, heightM: 8.6 }),
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    macroBiomeId: 'coastal_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    polityId: 'kingdom_greyharbor_south',
    factionId: 'kingdom_greyharbor_south',
    role: 'harbor_treadwheel_crane',
    forbidStaticWater: true,
    placementNotes: 'Merchant cargo quays, ballast unloading wharves, and shipyard timber berths.',
  }),
  mrt_sunspire_spiceport_sailmaker_loft: Object.freeze({
    subBiome: 'coastal_saltmarsh_harbor',
    polity: 'sunspire_sultanate',
    belt: 'eastmere_lowlands',
    rarityTier: 2,
    settlementRole: 'spiceport_sailmaker_loft',
    footprintMeters: Object.freeze({ widthM: 7.2, depthM: 6.0, heightM: 7.0 }),
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    macroBiomeId: 'coastal_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands', 'red_mesa']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    polityId: 'sunspire_sultanate',
    factionId: 'sunspire_sultanate',
    role: 'spiceport_sailmaker_loft',
    forbidStaticWater: true,
    placementNotes: 'Breezy spice-port arcades, merchant fleet refit rows, and sunlit canvas-drying courtyards.',
  }),
  mrt_ironthorn_fjord_drydock_boathouse: Object.freeze({
    subBiome: 'alpine_frost_ridge',
    polity: 'marches_ironthorn',
    belt: 'snow_divide',
    rarityTier: 3,
    settlementRole: 'fjord_drydock_boathouse',
    footprintMeters: Object.freeze({ widthM: 7.4, depthM: 7.0, heightM: 7.6 }),
    biomeId: 'alpine_frost_ridge',
    canonicalSubBiomeId: 'alpine_frost_ridge',
    macroBiomeId: 'highland_alpine',
    atlasBeltId: 'snow_divide',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge']),
    polityId: 'marches_ironthorn',
    factionId: 'marches_ironthorn',
    role: 'fjord_drydock_boathouse',
    forbidStaticWater: true,
    placementNotes: 'Frost-rimmed basalt fjord shelves, sheltered winter longship slipways, and northern raider repair coves.',
  }),
});

const CATEGORY = PACK_BUDGET;
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    mod: _lighthouse,
    id: 'mrt_greyharbor_spiral_stone_lighthouse',
    doorClearWidthM: 1.4,
    doorClearHeightM: 2.1,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0, z: -3.2 }),
      max: Object.freeze({ x: 3.2, y: 10.8, z: 3.2 }),
    }),
  }),
  Object.freeze({
    mod: _crane,
    id: 'mrt_greyharbor_harbor_treadwheel_crane',
    doorClearWidthM: 1.9,
    doorClearHeightM: 2.2,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.6, y: 0, z: -3.0 }),
      max: Object.freeze({ x: 3.6, y: 8.6, z: 3.0 }),
    }),
  }),
  Object.freeze({
    mod: _sailmaker,
    id: 'mrt_sunspire_spiceport_sailmaker_loft',
    doorClearWidthM: 2.0,
    doorClearHeightM: 2.0,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.6, y: 0, z: -3.0 }),
      max: Object.freeze({ x: 3.6, y: 7.0, z: 3.0 }),
    }),
  }),
  Object.freeze({
    mod: _boathouse,
    id: 'mrt_ironthorn_fjord_drydock_boathouse',
    doorClearWidthM: 2.2,
    doorClearHeightM: 2.7,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.7, y: 0, z: -3.5 }),
      max: Object.freeze({ x: 3.7, y: 7.6, z: 3.5 }),
    }),
  }),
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

function normalizeEntry(item) {
  const { mod, id, doorClearWidthM, doorClearHeightM, bounds } = item;
  const sp = mod.spec;
  const vs = sp.voxelSizeMeters;
  const links = HARBOR_INFRA_LINKS[id];
  const surfaceSpans = mod.SURFACE_SPANS ?? Object.freeze([]);
  const fluidContainers = mod.fluidContainers ?? Object.freeze([]);
  const fluidSources = mod.fluidSources ?? Object.freeze([]);
  const passageCheck = mod.passageCheck ?? null;
  const widthM = +(bounds.max.x - bounds.min.x).toFixed(4);
  const heightM = +(bounds.max.y - bounds.min.y).toFixed(4);
  const depthM = +(bounds.max.z - bounds.min.z).toFixed(4);

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: links.settlementRole,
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
    declaredDrawCalls: Math.min(mod.MATERIAL_KEYS.length, cap.maxDrawCalls),
    sharedMaterialKeys: mod.MATERIAL_KEYS,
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

  const buildingMeta = Object.freeze({
    buildingRole: links.settlementRole,
    polityId: links.polityId,
    rarityTier: links.rarityTier,
    stories: sp.stories || 1,
    prosperityStatesSupported: Object.freeze(['weathered', 'flourishing', 'prosperous']),
    doorClearWidthM,
    doorClearHeightM,
    floors: surfaceSpans,
    walkableSurfaces: surfaceSpans,
    colliders,
    portals: Object.freeze([]),
    fluidContainers,
    forbidStaticWater: true,
    zeroFloatingVoxelsVerified: true,
  });

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = mod.buildVisual(innerCtx);
    return bindScopeDispose(handle, scope);
  }

  function build(idOrCtx = id, ctx = {}) {
    if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
      return buildVisual(idOrCtx);
    }
    return buildVisual(ctx);
  }

  function buildAtomicBuffersFn(ctx = {}) {
    return mod.buildAtomicBuffers(ctx);
  }

  function createInstance() {
    const inst = new ArchitecturalBuildingBase({
      id,
      name: sp.name,
      nameEn: sp.nameEn,
      lore: sp.lore,
      icon: iconRecipe.recipeId,
      tags: [...sp.tags],
      buildingRole: links.settlementRole,
      voxelSize: vs,
      stories: sp.stories || 1,
      hasDormers: Boolean(sp.hasDormers),
      hasChimney: Boolean(sp.hasChimney),
      windowStyle: sp.windowStyle || 'coastal_harbor',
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
    biomeId: links.biomeId,
    canonicalSubBiomeId: links.canonicalSubBiomeId,
    atlasBeltId: links.atlasBeltId,
    polityId: links.polityId,
    rarityTier: links.rarityTier,
    biomeLinks: links,
    name: sp.name,
    nameEn: sp.nameEn,
    lore: sp.lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'ArchitecturalBuildingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    tags: sp.tags,
    dimensions: Object.freeze({ widthM, heightM, depthM }),
    placement: Object.freeze({
      groundedAtY: 0,
      footprintRadiusM: +(Math.hypot(widthM * 0.5, depthM * 0.5)).toFixed(3),
      biomeIds: Object.freeze([...links.subBiomeIds]),
    }),
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: ZERO_PIVOT,
    bounds,
    colliders,
    interactionSockets: mod.interactionSockets ?? Object.freeze([]),
    atomicSpec: mod.atomicSpec ?? null,
    surfaceSpans,
    passageCheck,
    fluidContainers,
    fluidSources,
    forbidStaticWater: true,
    budget,
    buildingMeta,
    iconRecipe,
    voxelSizeMeters: vs,
    createInstance,
    buildVisual,
    build,
    buildAtomicBuffers: buildAtomicBuffersFn,
  });
}

export const ENTRIES = Object.freeze(ENTRY_SPECS.map(normalizeEntry));
export const entries = ENTRIES;

export function buildAtomicBuffers(entryId, ctx = {}) {
  const entry = ENTRIES.find((e) => e.id === entryId);
  if (!entry) {
    throw new Error(`[${PACK_ID}] Unknown entry "${entryId}"`);
  }
  return entry.buildAtomicBuffers(ctx);
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  packBudget: PACK_BUDGET,
  craftTier: 'v3_mastercraft',
  domain: PACK_DOMAIN,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  harborInfraLinks: HARBOR_INFRA_LINKS,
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
  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError(`[${PACK_ID}] registerInto requires a WorldContentRegistry`);
    }
    let count = 0;
    for (const entry of ENTRIES) {
      registry.registerBuildingArchetype(entry.createInstance());
      count += 1;
    }
    return count;
  },
  dispose() {},
});

export default pack;
