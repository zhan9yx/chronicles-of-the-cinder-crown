/**
 * @file src/content/packs/maritime/maritime_fleet_vessels_and_galleons/index.js
 * Lazy zero-Three.js docked regional flagship vessels & galleons pack
 * (`pack_maritime_fleet_vessels_and_galleons`, 4 full-scale docked ships).
 *
 * Vessels, canonical sub-biomes, atlas belts, and polities:
 * 1. `ship_crown_royal_frigate_galleon` (`coastal_saltmarsh_harbor`, `eastmere_lowlands`, `kingdom_morningstar`)
 * 2. `ship_saltwind_merchant_brigantine` (`coastal_saltmarsh_harbor`, `eastmere_lowlands`, `kingdom_greyharbor_south`)
 * 3. `ship_blacksail_corsair_war_sloop` (`coastal_saltmarsh_harbor`, `eastmere_lowlands`, `black_sail_brotherhood`)
 * 4. `ship_copperanvil_steam_paddle_ironclad` (`deepwell_salt_karst_darkriver`, `copper_uplands`, `commonwealth_copperanvil`)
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
import * as _crown from './ship_crown_royal_frigate_galleon.js';
import * as _saltwind from './ship_saltwind_merchant_brigantine.js';
import * as _blacksail from './ship_blacksail_corsair_war_sloop.js';
import * as _copperanvil from './ship_copperanvil_steam_paddle_ironclad.js';

export const PACK_ID = 'pack_maritime_fleet_vessels_and_galleons';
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
 * Canonical biome, atlas belt, sub-biome, polity/faction, and role links.
 */
export const FLEET_VESSEL_LINKS = Object.freeze({
  ship_crown_royal_frigate_galleon: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    macroBiomeId: 'coastal_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    polityId: 'kingdom_morningstar',
    factionId: 'kingdom_morningstar',
    role: 'docked_war_frigate',
    forbidStaticWater: true,
    placementNotes: 'Major royal harbor drydocks, naval admiralty quays, and sheltered coastal roadsteads.',
  }),
  ship_saltwind_merchant_brigantine: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    macroBiomeId: 'coastal_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    polityId: 'kingdom_greyharbor_south',
    factionId: 'kingdom_greyharbor_south',
    role: 'docked_merchant_brigantine',
    forbidStaticWater: true,
    placementNotes: 'Saltwind Freeport customs quays, timber merchant slips, and trade berths.',
  }),
  ship_blacksail_corsair_war_sloop: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    macroBiomeId: 'coastal_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    polityId: 'black_sail_brotherhood',
    factionId: 'black_sail_brotherhood',
    role: 'docked_corsair_sloop',
    forbidStaticWater: true,
    placementNotes: 'Hidden pirate cove careening beaches, smuggler landings, and saltmarsh sea-caves.',
  }),
  ship_copperanvil_steam_paddle_ironclad: Object.freeze({
    biomeId: 'deepwell_salt_karst_darkriver',
    canonicalSubBiomeId: 'deepwell_salt_karst_darkriver',
    macroBiomeId: 'coastal_harbor',
    atlasBeltId: 'copper_uplands',
    beltIds: Object.freeze(['copper_uplands', 'eastmere_lowlands']),
    subBiomeIds: Object.freeze(['deepwell_salt_karst_darkriver', 'coastal_saltmarsh_harbor']),
    polityId: 'commonwealth_copperanvil',
    factionId: 'commonwealth_copperanvil',
    role: 'docked_steam_ironclad',
    forbidStaticWater: true,
    placementNotes: 'Major industrial river ports, foundry drydock berths, and deep harbor iron piers.',
  }),
});

const CATEGORY = PACK_BUDGET;
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    mod: _crown,
    id: 'ship_crown_royal_frigate_galleon',
    doorClearWidthM: 1.0625,
    doorClearHeightM: 2.0,
    gangplankCheck: Object.freeze({ xA: 64, xB: 88, yA: 29, gpZ: 112, halfClear: 8 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.4063, y: 0, z: -5.8125 }),
      max: Object.freeze({ x: 2.4063, y: 8.6875, z: 5.8125 }),
    }),
  }),
  Object.freeze({
    mod: _saltwind,
    id: 'ship_saltwind_merchant_brigantine',
    doorClearWidthM: 1.0625,
    doorClearHeightM: 2.0,
    gangplankCheck: Object.freeze({ xA: 67, xB: 90, yA: 28, gpZ: 88, halfClear: 8 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.3438, y: 0, z: -4.8438 }),
      max: Object.freeze({ x: 2.3438, y: 8.125, z: 4.8438 }),
    }),
  }),
  Object.freeze({
    mod: _blacksail,
    id: 'ship_blacksail_corsair_war_sloop',
    doorClearWidthM: 1.0625,
    doorClearHeightM: 2.0,
    gangplankCheck: Object.freeze({ xA: 61, xB: 86, yA: 27, gpZ: 104, halfClear: 8 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.3438, y: 0, z: -5.0938 }),
      max: Object.freeze({ x: 2.3438, y: 8.5625, z: 5.0938 }),
    }),
  }),
  Object.freeze({
    mod: _copperanvil,
    id: 'ship_copperanvil_steam_paddle_ironclad',
    doorClearWidthM: 1.0625,
    doorClearHeightM: 2.0,
    gangplankCheck: Object.freeze({ xA: 79, xB: 108, yA: 30, gpZ: 48, halfClear: 8 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.1563, y: 0, z: -4.8125 }),
      max: Object.freeze({ x: 3.1563, y: 6.625, z: 4.8125 }),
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
  const { mod, id, doorClearWidthM, doorClearHeightM, gangplankCheck, bounds } = item;
  const sp = mod.spec;
  const vs = sp.voxelSizeMeters;
  const links = FLEET_VESSEL_LINKS[id];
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
    elevationDeg: 26,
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
      windowStyle: sp.windowStyle || 'gilded_stern_gallery',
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
      biomeIds: Object.freeze([links.biomeId]),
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
    gangplankCheck,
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
  fleetVesselLinks: FLEET_VESSEL_LINKS,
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
