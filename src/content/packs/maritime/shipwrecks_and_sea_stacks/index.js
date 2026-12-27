/**
 * @file src/content/packs/maritime/shipwrecks_and_sea_stacks/index.js
 * Lazy zero-Three.js coastal exploration shipwrecks, sea-stack arch, chain-boom
 * watchtower, and smuggler cliff vault pack (`pack_shipwrecks_and_sea_stacks`).
 *
 * Biomes & factions/polities:
 * - `mar_beached_galleon_stern_wreck` (`coastal_saltmarsh_harbor`, `black_sail_brotherhood`)
 * - `mar_sea_stack_arch_and_tide_shrine` (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`)
 * - `mar_harbor_chain_boom_watchtower` (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`)
 * - `mar_blacksail_smuggler_cliff_vault` (`coastal_saltmarsh_harbor`, `black_sail_brotherhood`)
 *
 * Strict hygiene: zero three imports, canonical semantic materials only, zero static
 * fluids, zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './mar_beached_galleon_stern_wreck.js';
import * as _m1 from './mar_sea_stack_arch_and_tide_shrine.js';
import * as _m2 from './mar_harbor_chain_boom_watchtower.js';
import * as _m3 from './mar_blacksail_smuggler_cliff_vault.js';

export const PACK_ID = 'pack_shipwrecks_and_sea_stacks';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'maritime';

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
 * Canonical biome, polity/faction, and coastal exploration role links.
 */
export const SHIPWRECK_BIOME_LINKS = Object.freeze({
  mar_beached_galleon_stern_wreck: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    macroBiomeId: 'coastal_harbor',
    beltIds: Object.freeze(['coastal_bay']),
    biomeTargets: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor']),
    polityId: 'black_sail_brotherhood',
    factionId: 'black_sail_brotherhood',
    role: 'shipwreck_landmark',
    placementNotes: 'Dry shingle barrier beaches, wreck shoals, and black-sail cove landings.',
  }),
  mar_sea_stack_arch_and_tide_shrine: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    macroBiomeId: 'coastal_harbor',
    beltIds: Object.freeze(['coastal_bay']),
    biomeTargets: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor']),
    polityId: 'kingdom_greyharbor_south',
    factionId: 'kingdom_greyharbor_south',
    role: 'coastal_shrine_arch',
    placementNotes: 'Dry tidal shingle flats, headland sea-stack promontories, and harbor approach channels.',
  }),
  mar_harbor_chain_boom_watchtower: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    macroBiomeId: 'coastal_harbor',
    beltIds: Object.freeze(['coastal_bay']),
    biomeTargets: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor']),
    polityId: 'kingdom_greyharbor_south',
    factionId: 'kingdom_greyharbor_south',
    role: 'harbor_watchtower',
    placementNotes: 'Harbor mouth stone quays, fortified saltmarsh narrows, and breakwater gate heads.',
  }),
  mar_blacksail_smuggler_cliff_vault: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    macroBiomeId: 'coastal_harbor',
    beltIds: Object.freeze(['coastal_bay']),
    biomeTargets: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor']),
    polityId: 'black_sail_brotherhood',
    factionId: 'black_sail_brotherhood',
    role: 'smuggler_vault',
    placementNotes: 'Sheltered coastal sea-cliff overhangs, dry gravel coves, and hidden black-sail caches.',
  }),
});

const CATEGORY = 'complex';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([_m0, _m1, _m2, _m3]);

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    idx: 0,
    id: 'mar_beached_galleon_stern_wreck',
    biomeId: 'coastal_saltmarsh_harbor',
    polityId: 'black_sail_brotherhood',
    doorClearWidthM: 1.4,
    doorClearHeightM: 2.0,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.6, y: 0, z: -2.4 }),
      max: Object.freeze({ x: 3.6, y: 5.4, z: 2.4 }),
    }),
  }),
  Object.freeze({
    idx: 1,
    id: 'mar_sea_stack_arch_and_tide_shrine',
    biomeId: 'coastal_saltmarsh_harbor',
    polityId: 'kingdom_greyharbor_south',
    doorClearWidthM: 1.8,
    doorClearHeightM: 3.1,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0, z: -2.1 }),
      max: Object.freeze({ x: 3.2, y: 6.0, z: 2.1 }),
    }),
  }),
  Object.freeze({
    idx: 2,
    id: 'mar_harbor_chain_boom_watchtower',
    biomeId: 'coastal_saltmarsh_harbor',
    polityId: 'kingdom_greyharbor_south',
    doorClearWidthM: 1.05,
    doorClearHeightM: 2.0,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.6, y: 0, z: -2.6 }),
      max: Object.freeze({ x: 2.6, y: 6.6, z: 2.6 }),
    }),
  }),
  Object.freeze({
    idx: 3,
    id: 'mar_blacksail_smuggler_cliff_vault',
    biomeId: 'coastal_saltmarsh_harbor',
    polityId: 'black_sail_brotherhood',
    doorClearWidthM: 1.25,
    doorClearHeightM: 2.15,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.1, y: 0, z: -2.4 }),
      max: Object.freeze({ x: 3.1, y: 5.2, z: 2.4 }),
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
  const mod = RAW_MODULES[item.idx];
  const sp = mod.spec;
  const vs = sp.voxelSizeMeters;
  const { id, biomeId, polityId, doorClearWidthM, doorClearHeightM, declaredDrawCalls, bounds } = item;
  const biomeLinks = SHIPWRECK_BIOME_LINKS[id];
  const surfaceSpans = mod.SURFACE_SPANS ?? Object.freeze([]);
  const fluidContainers = mod.fluidContainers ?? Object.freeze([]);
  const fluidSources = mod.fluidSources ?? Object.freeze([]);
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
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: TINT_CHANNELS,
  });

  const buildingMeta = Object.freeze({
    buildingRole: biomeLinks.role,
    stories: sp.stories || 1,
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
      buildingRole: biomeLinks.role,
      voxelSize: vs,
      stories: sp.stories || 1,
      hasDormers: Boolean(sp.hasDormers),
      hasChimney: Boolean(sp.hasChimney),
      windowStyle: sp.windowStyle || 'open_coastal',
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
      biomeIds: Object.freeze([biomeId]),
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
  craftTier: 'v3_mastercraft',
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  shipwreckBiomeLinks: SHIPWRECK_BIOME_LINKS,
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
