/**
 * @file src/content/packs/maritime/harbor_and_shipyard_setpieces/index.js
 * Lazy zero-Three.js harbor, shipyard, and coastal tide-work setpieces pack
 * (`pack_harbor_and_shipyard_setpieces`, 4 modular maritime setpieces).
 *
 * Targets:
 * - `coastal_saltmarsh_harbor`
 * - `coastal_harbor`
 * - `kingdom_greyharbor_south`
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static fluids.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  ArchitecturalBuildingBase,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import * as _beacon from './hrb_stone_tide_breakwater_beacon.js';
import * as _slipway from './hrb_shipwright_keel_slipway_cradle.js';
import * as _customs from './hrb_harbor_customs_weigh_house.js';
import * as _kelpRack from './hrb_tidal_kelp_and_oyster_rack.js';

export const PACK_ID = 'pack_harbor_and_shipyard_setpieces';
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
  'ArchitecturalBuildingBase',
  'PlaceableInteriorFurnishingBase',
]);

export const HARBOR_SETPIECE_LINKS = Object.freeze({
  primaryBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor']),
  primaryPolities: Object.freeze(['kingdom_greyharbor_south']),
  coastal_saltmarsh_harbor: Object.freeze([
    'hrb_stone_tide_breakwater_beacon',
    'hrb_shipwright_keel_slipway_cradle',
    'hrb_harbor_customs_weigh_house',
    'hrb_tidal_kelp_and_oyster_rack',
  ]),
  coastal_harbor: Object.freeze([
    'hrb_stone_tide_breakwater_beacon',
    'hrb_shipwright_keel_slipway_cradle',
    'hrb_harbor_customs_weigh_house',
    'hrb_tidal_kelp_and_oyster_rack',
  ]),
  kingdom_greyharbor_south: Object.freeze([
    'hrb_stone_tide_breakwater_beacon',
    'hrb_shipwright_keel_slipway_cradle',
    'hrb_harbor_customs_weigh_house',
    'hrb_tidal_kelp_and_oyster_rack',
  ]),
  byEntryId: Object.freeze({
    hrb_stone_tide_breakwater_beacon: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor', 'kingdom_greyharbor_south']),
    hrb_shipwright_keel_slipway_cradle: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor', 'kingdom_greyharbor_south']),
    hrb_harbor_customs_weigh_house: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor', 'kingdom_greyharbor_south']),
    hrb_tidal_kelp_and_oyster_rack: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor', 'kingdom_greyharbor_south']),
  }),
});

const CATEGORY = 'complex';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    mod: _beacon,
    id: 'hrb_stone_tide_breakwater_beacon',
    role: 'harbor_beacon',
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.925, y: 0, z: -1.925 }),
      max: Object.freeze({ x: 1.925, y: 6.4, z: 1.925 }),
    }),
    materialKeys: Object.freeze([
      'stone', 'ashlar', 'timber', 'iron', 'forged_metal', 'brass',
      'foliage', 'sand', 'glass', 'emissive_rune', 'thatch', 'fabric',
    ]),
    buildingMeta: Object.freeze({
      stories: 2,
      doorClearWidthM: 0.95,
      floors: Object.freeze([
        Object.freeze({ id: 'plinth_deck', y: 1.1, xMin: -1.4, xMax: 1.4, zMin: -1.4, zMax: 1.4 }),
        Object.freeze({ id: 'gallery_deck', y: 4.35, xMin: -1.15, xMax: 1.15, zMin: -1.15, zMax: 1.15 }),
      ]),
      zeroFloatingVoxelsVerified: true,
    }),
  }),
  Object.freeze({
    mod: _slipway,
    id: 'hrb_shipwright_keel_slipway_cradle',
    role: 'shipyard_slipway',
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.4, y: 0, z: -1.875 }),
      max: Object.freeze({ x: 3.4, y: 3.35, z: 1.875 }),
    }),
    materialKeys: Object.freeze([
      'stone', 'ashlar', 'timber', 'endgrain', 'iron', 'forged_metal',
      'brass', 'thatch', 'fabric', 'sand', 'foliage', 'emissive_rune',
    ]),
    buildingMeta: Object.freeze({
      stories: 1,
      doorClearWidthM: 1.4,
      floors: Object.freeze([
        Object.freeze({ id: 'slipway_deck', y: 0.55, xMin: -3.2, xMax: 3.2, zMin: -1.6, zMax: 1.6 }),
      ]),
      zeroFloatingVoxelsVerified: true,
    }),
  }),
  Object.freeze({
    mod: _customs,
    id: 'hrb_harbor_customs_weigh_house',
    role: 'customs_weigh_house',
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.4, y: 0, z: -2.075 }),
      max: Object.freeze({ x: 2.4, y: 4.65, z: 2.075 }),
    }),
    materialKeys: Object.freeze([
      'stone', 'ashlar', 'plaster', 'timber', 'tile', 'endgrain',
      'iron', 'brass', 'fabric', 'glass', 'emissive_rune', 'thatch',
    ]),
    buildingMeta: Object.freeze({
      stories: 1,
      doorClearWidthM: 0.95,
      floors: Object.freeze([
        Object.freeze({ id: 'quay_apron', y: 0.4, xMin: -2.4, xMax: 2.4, zMin: -2.075, zMax: 2.075 }),
      ]),
      zeroFloatingVoxelsVerified: true,
    }),
  }),
  Object.freeze({
    mod: _kelpRack,
    id: 'hrb_tidal_kelp_and_oyster_rack',
    role: 'tide_work_rack',
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.2, y: 0, z: -1.34 }),
      max: Object.freeze({ x: 2.2, y: 2.6, z: 1.34 }),
    }),
    materialKeys: Object.freeze([
      'timber', 'endgrain', 'thatch', 'foliage', 'stone', 'ashlar',
      'sand', 'iron', 'brass', 'fabric', 'glaze', 'emissive_rune',
    ]),
    buildingMeta: Object.freeze({
      stories: 1,
      doorClearWidthM: 1.2,
      floors: Object.freeze([
        Object.freeze({ id: 'tidal_pad', y: 0.1, xMin: -2.1, xMax: 2.1, zMin: -1.25, zMax: 1.25 }),
      ]),
      zeroFloatingVoxelsVerified: true,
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
  const { mod, id, role, bounds, materialKeys, buildingMeta } = item;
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
    declaredVertices: 48000,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: materialKeys.length,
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
    elevationDeg: 28,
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
    if (sp.baseClass === 'ArchitecturalBuildingBase') {
      return new ArchitecturalBuildingBase({
        id,
        name: sp.name,
        nameEn: sp.nameEn,
        lore: sp.lore,
        icon: iconRecipe.recipeId,
        tags: [...sp.tags],
        buildingRole: sp.buildingRole || role,
        voxelSize: vs,
        stories: sp.stories || 1,
        hasDormers: Boolean(sp.hasDormers),
        hasChimney: Boolean(sp.hasChimney),
        windowStyle: sp.windowStyle || 'mullioned',
      });
    }
    return new PlaceableInteriorFurnishingBase({
      id,
      name: sp.name,
      nameEn: sp.nameEn,
      lore: sp.lore,
      icon: iconRecipe.recipeId,
      tags: [...sp.tags],
      functionalSlotType: sp.functionalSlotType || 'decor',
      footprintW: sp.footprintW || 4,
      footprintD: sp.footprintD || 3,
      heightM,
      voxelSize: vs,
      purchaseCostGp: 185,
      requiresFrontAccessClearance: false,
      contributionSpec: {
        comfortScoreDelta: 2,
        displaySlotCapacity: 2,
        storageSlotCapacity: 4,
        customerSeatCapacity: 0,
        lightRadiusM: 4.5,
      },
      voxelPalette: {
        primaryHex: 0x6f5136,
        secondaryHex: 0x2f7d4e,
        accentHex: 0xb49f5d,
        emissiveHex: 0xffd15c,
      },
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
    biomeLinks: HARBOR_SETPIECE_LINKS.byEntryId[id],
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: ZERO_PIVOT,
    bounds,
    colliders,
    interactionSockets: mod.interactionSockets ?? Object.freeze([]),
    atomicSpec: mod.atomicSpec ?? null,
    fluidContainers: mod.fluidContainers ?? Object.freeze([]),
    fluidSources: mod.fluidSources ?? Object.freeze([]),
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
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  harborSetpieceLinks: HARBOR_SETPIECE_LINKS,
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
      if (entry.baseClass === 'ArchitecturalBuildingBase') {
        registry.registerBuildingArchetype(inst);
      } else {
        registry.registerPlaceableInteriorFurnishing(inst);
      }
      count += 1;
    }
    return count;
  },
  dispose() {},
});

export default pack;
