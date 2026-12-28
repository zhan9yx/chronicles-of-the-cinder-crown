/**
 * @file src/content/packs/maritime/regional_vessels_and_skiffs/index.js
 * Lazy zero-Three.js regional watercraft and alpine cable gondola pack
 * (`pack_regional_vessels_and_skiffs`, 4 vehicles).
 *
 * Targets:
 * - `coastal_saltmarsh_harbor` (Black Sail Raider Sloop)
 * - `mistfen_willow_mire` (Mistfen Reed Punt Skiff)
 * - `deepwell_salt_karst_darkriver` (Karst Darkriver Ferry Barge)
 * - `highland_windswept_larch` (Alpine Clifferry Cable Gondola)
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static baked fluid voxels.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  BiomeAndLandformBase,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import * as _sloop from './vsl_mar_blacksail_raider_sloop.js';
import * as _punt from './vsl_mir_mistfen_reed_punt_skiff.js';
import * as _barge from './vsl_udk_karst_darkriver_barge.js';
import * as _gondola from './vsl_alp_clifferry_cable_gondola.js';

export const PACK_ID = 'pack_regional_vessels_and_skiffs';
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

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'BiomeAndLandformBase',
  'PlaceableInteriorFurnishingBase',
]);

export const VESSEL_BIOME_LINKS = Object.freeze({
  coastal_saltmarsh_harbor: Object.freeze(['vsl_mar_blacksail_raider_sloop']),
  mistfen_willow_mire: Object.freeze(['vsl_mir_mistfen_reed_punt_skiff']),
  deepwell_salt_karst_darkriver: Object.freeze(['vsl_udk_karst_darkriver_barge']),
  highland_windswept_larch: Object.freeze(['vsl_alp_clifferry_cable_gondola']),
  byEntryId: Object.freeze({
    vsl_mar_blacksail_raider_sloop: Object.freeze(['coastal_saltmarsh_harbor']),
    vsl_mir_mistfen_reed_punt_skiff: Object.freeze(['mistfen_willow_mire']),
    vsl_udk_karst_darkriver_barge: Object.freeze(['deepwell_salt_karst_darkriver']),
    vsl_alp_clifferry_cable_gondola: Object.freeze(['highland_windswept_larch']),
  }),
});

const CATEGORY = 'vessel';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    mod: _sloop,
    id: 'vsl_mar_blacksail_raider_sloop',
    role: 'coastal_raider_sloop',
    biomeKey: 'coastal_saltmarsh_harbor',
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.22, y: 0, z: -3.06 }),
      max: Object.freeze({ x: 1.22, y: 4.44, z: 3.06 }),
    }),
    materialKeys: Object.freeze([
      'iron', 'timber', 'forged_metal', 'thatch', 'fur',
      'brass', 'fabric', 'silk', 'emissive_rune', 'sand',
    ]),
  }),
  Object.freeze({
    mod: _punt,
    id: 'vsl_mir_mistfen_reed_punt_skiff',
    role: 'mire_punt_skiff',
    biomeKey: 'mistfen_willow_mire',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.8594, y: 0, z: -2.375 }),
      max: Object.freeze({ x: 0.8594, y: 1.9688, z: 2.375 }),
    }),
    materialKeys: Object.freeze([
      'thatch', 'fur', 'timber', 'iron', 'forged_metal',
      'glaze', 'glass', 'emissive_rune', 'brass', 'foliage', 'endgrain',
    ]),
  }),
  Object.freeze({
    mod: _barge,
    id: 'vsl_udk_karst_darkriver_barge',
    role: 'darkriver_ferry_barge',
    biomeKey: 'deepwell_salt_karst_darkriver',
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.2075, y: 0, z: -2.87 }),
      max: Object.freeze({ x: 1.2075, y: 2.275, z: 2.87 }),
    }),
    materialKeys: Object.freeze([
      'iron', 'timber', 'forged_metal', 'emissive_rune', 'fabric',
      'thatch', 'brass', 'glass', 'ashlar', 'sand',
    ]),
  }),
  Object.freeze({
    mod: _gondola,
    id: 'vsl_alp_clifferry_cable_gondola',
    role: 'alpine_cable_gondola',
    biomeKey: 'highland_windswept_larch',
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.2344, y: 0, z: -1.7031 }),
      max: Object.freeze({ x: 1.2344, y: 3.5938, z: 1.7031 }),
    }),
    materialKeys: Object.freeze([
      'forged_metal', 'iron', 'timber', 'thatch', 'brass', 'snow',
      'tile', 'glass', 'emissive_rune', 'silk', 'fabric', 'endgrain',
    ]),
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
  const { mod, id, role, biomeKey, bounds, materialKeys } = item;
  const sp = mod.spec;
  const vs = sp.voxelSizeMeters;
  const cap = ASSET_BUDGETS[CATEGORY];
  const heightM = Math.max(0.25, bounds.max.y - bounds.min.y);

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: role,
      bounds,
    }),
  ]);

  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: 240,
    maxVertices: cap.maxVertices,
    declaredVertices: 20000,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 6,
    sharedMaterialKeys: materialKeys,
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

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = mod.build(id, innerCtx);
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
    if (sp.baseClass === 'PlaceableInteriorFurnishingBase') {
      return new PlaceableInteriorFurnishingBase({
        id,
        name: sp.name,
        nameEn: sp.nameEn,
        lore: sp.lore,
        icon: iconRecipe.recipeId,
        tags: [...sp.tags],
        functionalSlotType: sp.functionalSlotType || 'decor',
        footprintW: sp.footprintW || 3,
        footprintD: sp.footprintD || 4,
        heightM,
        voxelSize: vs,
        purchaseCostGp: 320,
        requiresFrontAccessClearance: false,
        contributionSpec: {
          comfortScoreDelta: 4,
          displaySlotCapacity: 0,
          storageSlotCapacity: 0,
          customerSeatCapacity: 4,
          lightRadiusM: 6.0,
        },
        voxelPalette: {
          primaryHex: 0x8c5b34,
          secondaryHex: 0x22262e,
          accentHex: 0xd19f3d,
          emissiveHex: 0xffbf4d,
        },
      });
    }
    return new BiomeAndLandformBase({
      id,
      name: sp.name,
      nameEn: sp.nameEn,
      lore: sp.lore,
      icon: iconRecipe.recipeId,
      tags: [...sp.tags],
      biomeKey,
      elevationRange: [0, heightM],
      moistureRange: [0.55, 0.98],
      temperatureRange: [0.35, 0.8],
      weatherPreference: id === 'vsl_mir_mistfen_reed_punt_skiff' ? 'misty_fen' : id === 'vsl_udk_karst_darkriver_barge' ? 'cavern_damp' : 'maritime_breezy',
      ambientMood: id === 'vsl_udk_karst_darkriver_barge' ? 'tense' : 'explore',
      floraTypes: id === 'vsl_mir_mistfen_reed_punt_skiff' ? ['reed', 'bog_moss'] : ['kelp', 'seareed'],
    });
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    name: sp.name,
    nameEn: sp.nameEn,
    lore: sp.lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: sp.baseClass,
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    tags: sp.tags,
    biomeLinks: VESSEL_BIOME_LINKS.byEntryId[id],
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: ZERO_PIVOT,
    bounds,
    colliders,
    interactionSockets: mod.interactionSockets ?? Object.freeze([]),
    ...(mod.atomicSpec ? { atomicSpec: mod.atomicSpec } : {}),
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
    budget,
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
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  vesselBiomeLinks: VESSEL_BIOME_LINKS,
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
      const inst = entry.createInstance();
      if (entry.baseClass === 'PlaceableInteriorFurnishingBase') {
        registry.registerPlaceableInteriorFurnishing(inst);
      } else {
        registry.registerBiome(inst);
      }
      count += 1;
    }
    return count;
  },
  dispose() {},
});

export default pack;
