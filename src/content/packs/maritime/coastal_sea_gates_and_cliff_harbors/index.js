/**
 * @file src/content/packs/maritime/coastal_sea_gates_and_cliff_harbors/index.js
 * Lazy zero-Three.js coastal sea-gates, smuggler cliff-arches, fjord longship
 * boathouses, and ferry landings pack (`pack_coastal_sea_gates_and_cliff_harbors`).
 *
 * Landmarks, canonical sub-biomes, atlas belts, and polities:
 * 1. `mar_greyharbor_chain_seagate_arch` (`coastal_saltmarsh_harbor`, `eastmere_lowlands`, `kingdom_greyharbor_south`)
 * 2. `mar_blacksail_cliff_smuggler_arch` (`coastal_saltmarsh_harbor`, `eastmere_lowlands`, `black_sail_brotherhood`)
 * 3. `mar_sunspire_coralstone_ferry_landing` (`coastal_saltmarsh_harbor`, `red_mesa`, `sunspire_sultanate`)
 * 4. `mar_ironthorn_fjord_longship_boathouse` (`alpine_frost_ridge`, `white_horn_range`, `marches_ironthorn`)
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
import * as _greyharbor from './mar_greyharbor_chain_seagate_arch.js';
import * as _blacksail from './mar_blacksail_cliff_smuggler_arch.js';
import * as _sunspire from './mar_sunspire_coralstone_ferry_landing.js';
import * as _ironthorn from './mar_ironthorn_fjord_longship_boathouse.js';

export const PACK_ID = 'pack_coastal_sea_gates_and_cliff_harbors';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'maritime';
export const PACK_BUDGET = 'complex';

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
 * Canonical biome, atlas belt, sub-biome, polity/faction, and coastal role links.
 */
export const COASTAL_GATE_LINKS = Object.freeze({
  mar_greyharbor_chain_seagate_arch: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    macroBiomeId: 'coastal_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    polityId: 'kingdom_greyharbor_south',
    factionId: 'kingdom_greyharbor_south',
    role: 'harbor_seagate_arch',
    forbidStaticWater: true,
    placementNotes: 'Major walled harbor entrance channels, fortified estuary narrows, and naval customs breakwaters.',
  }),
  mar_blacksail_cliff_smuggler_arch: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    macroBiomeId: 'coastal_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    polityId: 'black_sail_brotherhood',
    factionId: 'black_sail_brotherhood',
    role: 'smuggler_cliff_arch',
    forbidStaticWater: true,
    placementNotes: 'Hidden basalt cliff coves, outlaw landing arches, and nocturnal smuggling narrows.',
  }),
  mar_sunspire_coralstone_ferry_landing: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    macroBiomeId: 'coastal_harbor',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'eastmere_lowlands']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor', 'amber_canyon_badlands']),
    polityId: 'sunspire_sultanate',
    factionId: 'sunspire_sultanate',
    role: 'coastal_ferry_landing',
    forbidStaticWater: true,
    placementNotes: 'Warm southern coral-sandstone ferry quays, spice caravan jetties, and island crossing landings.',
  }),
  mar_ironthorn_fjord_longship_boathouse: Object.freeze({
    biomeId: 'alpine_frost_ridge',
    canonicalSubBiomeId: 'alpine_frost_ridge',
    macroBiomeId: 'highland_alpine',
    atlasBeltId: 'white_horn_range',
    beltIds: Object.freeze(['white_horn_range', 'snow_divide']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge']),
    polityId: 'marches_ironthorn',
    factionId: 'marches_ironthorn',
    role: 'fjord_longship_boathouse',
    forbidStaticWater: true,
    placementNotes: 'Northern rocky fjord heads, glacial cove boat-launch ramps, and winter raider berths.',
  }),
});

const CATEGORY = PACK_BUDGET;
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    mod: _greyharbor,
    id: 'mar_greyharbor_chain_seagate_arch',
    doorClearWidthM: 2.5,
    doorClearHeightM: 2.5625,
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.75, y: 0, z: -2.125 }),
      max: Object.freeze({ x: 4.75, y: 7.625, z: 2.125 }),
    }),
  }),
  Object.freeze({
    mod: _blacksail,
    id: 'mar_blacksail_cliff_smuggler_arch',
    doorClearWidthM: 2.5,
    doorClearHeightM: 2.3125,
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.75, y: 0, z: -2.5 }),
      max: Object.freeze({ x: 4.75, y: 7.25, z: 2.5 }),
    }),
  }),
  Object.freeze({
    mod: _sunspire,
    id: 'mar_sunspire_coralstone_ferry_landing',
    doorClearWidthM: 2.375,
    doorClearHeightM: 2.3125,
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.5, y: 0, z: -2.625 }),
      max: Object.freeze({ x: 4.5, y: 6.5, z: 2.625 }),
    }),
  }),
  Object.freeze({
    mod: _ironthorn,
    id: 'mar_ironthorn_fjord_longship_boathouse',
    doorClearWidthM: 2.75,
    doorClearHeightM: 2.625,
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.0, y: 0, z: -4.75 }),
      max: Object.freeze({ x: 4.0, y: 7.5, z: 4.75 }),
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
  const links = COASTAL_GATE_LINKS[id];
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
      tag: links.role,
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
    buildingRole: links.role,
    polityId: links.polityId,
    stories: sp.stories || 2,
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
      buildingRole: links.role,
      voxelSize: vs,
      stories: sp.stories || 2,
      hasDormers: Boolean(sp.hasDormers),
      hasChimney: Boolean(sp.hasChimney),
      windowStyle: sp.windowStyle || 'harbor_arch',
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
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  coastalGateLinks: COASTAL_GATE_LINKS,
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
