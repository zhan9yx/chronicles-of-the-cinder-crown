/**
 * @file src/content/packs/maritime/coastal_fishing_hamlet_and_saltworks/index.js
 * Lazy zero-Three.js cozy coastal fishing village, saltworks, smokehouse, and
 * tide-shrine pavilion pack (`pack_coastal_fishing_hamlet_and_saltworks`).
 *
 * Landmarks (all `coastal_saltmarsh_harbor`, `eastmere_lowlands`, `kingdom_greyharbor_south`, VS = 0.05m):
 * 1. `mrt_greyharbor_netmaker_stilt_cottage` (rarityTier 1, netmaker_stilt_cottage)
 * 2. `mrt_saltmarsh_solar_evaporation_salthouse` (rarityTier 2, solar_evaporation_salthouse)
 * 3. `mrt_coast_smokehouse_and_herring_rack` (rarityTier 2, coast_smokehouse_and_herring_rack)
 * 4. `mrt_tidewater_shell_diver_shrine_pavilion` (rarityTier 3, tidewater_shell_diver_shrine_pavilion)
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
import * as _netmaker from './mrt_greyharbor_netmaker_stilt_cottage.js';
import * as _salthouse from './mrt_saltmarsh_solar_evaporation_salthouse.js';
import * as _smokehouse from './mrt_coast_smokehouse_and_herring_rack.js';
import * as _shrine from './mrt_tidewater_shell_diver_shrine_pavilion.js';

export const PACK_ID = 'pack_coastal_fishing_hamlet_and_saltworks';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'maritime';
export const PACK_BUDGET = 'complex';

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical biome, atlas belt, sub-biome, polity, rarity, role, and footprint links.
 */
export const COASTAL_HAMLET_LINKS = Object.freeze({
  mrt_greyharbor_netmaker_stilt_cottage: Object.freeze({
    subBiome: 'coastal_saltmarsh_harbor',
    polity: 'kingdom_greyharbor_south',
    belt: 'eastmere_lowlands',
    rarityTier: 1,
    settlementRole: 'netmaker_stilt_cottage',
    footprintMeters: Object.freeze({ widthM: 6.8, depthM: 5.4, heightM: 6.0 }),
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    macroBiomeId: 'coastal_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    polityId: 'kingdom_greyharbor_south',
    factionId: 'kingdom_greyharbor_south',
    role: 'netmaker_stilt_cottage',
    forbidStaticWater: true,
    placementNotes: 'Tidal sandbars, low-tide village inlets, and weathered boardwalk margins along Greyharbor fishing coves.',
  }),
  mrt_saltmarsh_solar_evaporation_salthouse: Object.freeze({
    subBiome: 'coastal_saltmarsh_harbor',
    polity: 'kingdom_greyharbor_south',
    belt: 'eastmere_lowlands',
    rarityTier: 2,
    settlementRole: 'solar_evaporation_salthouse',
    footprintMeters: Object.freeze({ widthM: 7.8, depthM: 5.8, heightM: 5.5 }),
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    macroBiomeId: 'coastal_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    polityId: 'kingdom_greyharbor_south',
    factionId: 'kingdom_greyharbor_south',
    role: 'solar_evaporation_salthouse',
    forbidStaticWater: true,
    placementNotes: 'Sunlit saltmarsh flats, terraced tidal reclamation yards, and coastal provisioning roadheads.',
  }),
  mrt_coast_smokehouse_and_herring_rack: Object.freeze({
    subBiome: 'coastal_saltmarsh_harbor',
    polity: 'kingdom_greyharbor_south',
    belt: 'eastmere_lowlands',
    rarityTier: 2,
    settlementRole: 'coast_smokehouse_and_herring_rack',
    footprintMeters: Object.freeze({ widthM: 7.2, depthM: 5.4, heightM: 6.6 }),
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    macroBiomeId: 'coastal_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    polityId: 'kingdom_greyharbor_south',
    factionId: 'kingdom_greyharbor_south',
    role: 'coast_smokehouse_and_herring_rack',
    forbidStaticWater: true,
    placementNotes: 'Breezy village headlands, fish-landing quay backs, and downwind curing yards.',
  }),
  mrt_tidewater_shell_diver_shrine_pavilion: Object.freeze({
    subBiome: 'coastal_saltmarsh_harbor',
    polity: 'kingdom_greyharbor_south',
    belt: 'eastmere_lowlands',
    rarityTier: 3,
    settlementRole: 'tidewater_shell_diver_shrine_pavilion',
    footprintMeters: Object.freeze({ widthM: 7.0, depthM: 7.0, heightM: 6.7 }),
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    macroBiomeId: 'coastal_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    polityId: 'kingdom_greyharbor_south',
    factionId: 'kingdom_greyharbor_south',
    role: 'tidewater_shell_diver_shrine_pavilion',
    forbidStaticWater: true,
    placementNotes: 'Coral-limestone promontories, tide-watcher village squares, and coastal pilgrim lookouts.',
  }),
});

const CATEGORY = PACK_BUDGET;
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    mod: _netmaker,
    id: 'mrt_greyharbor_netmaker_stilt_cottage',
    doorClearWidthM: 1.4,
    doorClearHeightM: 1.9,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.4, y: 0, z: -2.7 }),
      max: Object.freeze({ x: 3.4, y: 6.0, z: 2.7 }),
    }),
  }),
  Object.freeze({
    mod: _salthouse,
    id: 'mrt_saltmarsh_solar_evaporation_salthouse',
    doorClearWidthM: 1.5,
    doorClearHeightM: 1.95,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.9, y: 0, z: -2.9 }),
      max: Object.freeze({ x: 3.9, y: 5.5, z: 2.9 }),
    }),
  }),
  Object.freeze({
    mod: _smokehouse,
    id: 'mrt_coast_smokehouse_and_herring_rack',
    doorClearWidthM: 1.5,
    doorClearHeightM: 1.95,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.6, y: 0, z: -2.7 }),
      max: Object.freeze({ x: 3.6, y: 6.6, z: 2.7 }),
    }),
  }),
  Object.freeze({
    mod: _shrine,
    id: 'mrt_tidewater_shell_diver_shrine_pavilion',
    doorClearWidthM: 1.8,
    doorClearHeightM: 2.0,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.5, y: 0, z: -3.5 }),
      max: Object.freeze({ x: 3.5, y: 6.7, z: 3.5 }),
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
  const links = COASTAL_HAMLET_LINKS[id];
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
      windowStyle: sp.windowStyle || 'coastal_hamlet',
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
    });
    inst.fluidContainers = fluidContainers;
    inst.forbidStaticWater = true;
    return inst;
  }

  const out = {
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
  };
  if (mod.cardinalArchChecks) {
    out.cardinalArchChecks = mod.cardinalArchChecks;
  }
  return Object.freeze(out);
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
  coastalHamletLinks: COASTAL_HAMLET_LINKS,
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
