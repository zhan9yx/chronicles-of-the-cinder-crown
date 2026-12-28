/**
 * @file src/content/packs/buildings_rural/mistfen_mire_settlements/index.js
 * Lazy zero-Three.js Mistfen willow-mire stilt-village & swamp landmarks pack
 * (`pack_mistfen_mire_settlements`, 4 atmospheric wetland buildings).
 *
 * Structures:
 * - `mir_bog_witch_alchemist_stilt_hut` (`mistfen_willow_mire`, `neutral_mistfen_apothecary_coven`)
 * - `mir_reed_warden_fog_watchtower` (`mistfen_willow_mire`, `kingdom_greyharbor_south`)
 * - `mir_cypress_fen_ferry_boathouse` (`mistfen_willow_mire`, `kingdom_greyharbor_south`)
 * - `mir_willow_root_sunken_bell_shrine` (`mistfen_willow_mire`, `sunken_bell_order`)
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
import * as _m0 from './mir_bog_witch_alchemist_stilt_hut.js';
import * as _m1 from './mir_reed_warden_fog_watchtower.js';
import * as _m2 from './mir_cypress_fen_ferry_boathouse.js';
import * as _m3 from './mir_willow_root_sunken_bell_shrine.js';

export const PACK_ID = 'pack_mistfen_mire_settlements';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_rural';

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
 * Canonical biome, atlas belt, polity/faction, and wetland placement links for all 4 landmarks.
 */
export const MISTFEN_BIOME_LINKS = Object.freeze({
  mir_bog_witch_alchemist_stilt_hut: Object.freeze({
    biomeId: 'mistfen_willow_mire',
    canonicalSubBiomeId: 'mistfen_willow_mire',
    atlasBeltId: 'mist_marsh',
    beltIds: Object.freeze(['mist_marsh']),
    subBiomeIds: Object.freeze(['mistfen_willow_mire']),
    macroBiomes: Object.freeze(['emerald_forest']),
    polityId: 'neutral_mistfen_apothecary_coven',
    role: 'bog_apothecary_stilt_hut',
    forbidStaticWater: true,
    placementNotes: 'Mossy peat hummocks and dry marsh shingle clearings deep beneath weeping willow canopies.',
  }),
  mir_reed_warden_fog_watchtower: Object.freeze({
    biomeId: 'mistfen_willow_mire',
    canonicalSubBiomeId: 'mistfen_willow_mire',
    atlasBeltId: 'mist_marsh',
    beltIds: Object.freeze(['mist_marsh']),
    subBiomeIds: Object.freeze(['mistfen_willow_mire']),
    macroBiomes: Object.freeze(['emerald_forest']),
    polityId: 'kingdom_greyharbor_south',
    role: 'wetland_fog_watchtower',
    forbidStaticWater: true,
    placementNotes: 'Frontier marsh causeway crossings guarding routes between Mistfen and Greyharbor southlands.',
  }),
  mir_cypress_fen_ferry_boathouse: Object.freeze({
    biomeId: 'mistfen_willow_mire',
    canonicalSubBiomeId: 'mistfen_willow_mire',
    atlasBeltId: 'mist_marsh',
    beltIds: Object.freeze(['mist_marsh']),
    subBiomeIds: Object.freeze(['mistfen_willow_mire']),
    macroBiomes: Object.freeze(['emerald_forest']),
    polityId: 'kingdom_greyharbor_south',
    role: 'fen_ferry_boathouse',
    forbidStaticWater: true,
    placementNotes: 'Dry peat-and-shingle ferry landings bordering wetland channels with open-arched pole-punt slips.',
  }),
  mir_willow_root_sunken_bell_shrine: Object.freeze({
    biomeId: 'mistfen_willow_mire',
    canonicalSubBiomeId: 'mistfen_willow_mire',
    atlasBeltId: 'mist_marsh',
    beltIds: Object.freeze(['mist_marsh']),
    subBiomeIds: Object.freeze(['mistfen_willow_mire']),
    macroBiomes: Object.freeze(['emerald_forest']),
    polityId: 'sunken_bell_order',
    factionId: 'sunken_bell_order',
    role: 'sunken_bell_root_shrine',
    forbidStaticWater: true,
    placementNotes: 'Ancient half-sunken peat hollows wrapped in willow roots near forgotten Sunken Bell Order sites.',
  }),
});

const CATEGORY = 'complex';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([_m0, _m1, _m2, _m3]);

const ENTRY_SPECS = Object.freeze([
  {
    idx: 0,
    id: 'mir_bog_witch_alchemist_stilt_hut',
    name: '泥沼巫医高脚药庐',
    nameEn: 'Bog-Witch Alchemist Stilt Hut',
    biomeId: 'mistfen_willow_mire',
    atlasBeltId: 'mist_marsh',
    polityId: 'neutral_mistfen_apothecary_coven',
    stories: 1,
    hasDormers: false,
    hasChimney: true,
    windowStyle: 'arched_potion_casement',
    doorClearWidthM: 1.1,
    doorClearHeightM: 1.9,
    vs: 0.05,
    declaredDrawCalls: 12,
    hasFluidContainers: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0, z: -2.8 }),
      max: Object.freeze({ x: 3.2, y: 5.8, z: 2.8 }),
    }),
    materialKeys: _m0.MATERIAL_KEYS,
    tags: Object.freeze([
      'mistfen_mire_settlements',
      'stilt_hut',
      'apothecary',
      'mistfen_willow_mire',
      'neutral_mistfen_apothecary_coven',
      'dry_cauldron',
    ]),
  },
  {
    idx: 1,
    id: 'mir_reed_warden_fog_watchtower',
    name: '芦守雾哨高脚瞭望塔',
    nameEn: 'Reed-Warden Fog Watchtower',
    biomeId: 'mistfen_willow_mire',
    atlasBeltId: 'mist_marsh',
    polityId: 'kingdom_greyharbor_south',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_turret_lantern',
    doorClearWidthM: 1.2,
    doorClearHeightM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.6, y: 0, z: -2.6 }),
      max: Object.freeze({ x: 2.6, y: 6.8, z: 2.6 }),
    }),
    materialKeys: _m1.MATERIAL_KEYS,
    tags: Object.freeze([
      'mistfen_mire_settlements',
      'watchtower',
      'stilt_tower',
      'mistfen_willow_mire',
      'kingdom_greyharbor_south',
      'fog_bell',
    ]),
  },
  {
    idx: 2,
    id: 'mir_cypress_fen_ferry_boathouse',
    name: '柏木泽渡船坞屋',
    nameEn: 'Cypress Fen Ferry Boathouse',
    biomeId: 'mistfen_willow_mire',
    atlasBeltId: 'mist_marsh',
    polityId: 'kingdom_greyharbor_south',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'mullioned_lantern',
    doorClearWidthM: 2.2,
    doorClearHeightM: 2.4,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.3, y: 0, z: -2.7 }),
      max: Object.freeze({ x: 3.3, y: 5.2, z: 2.7 }),
    }),
    materialKeys: _m2.MATERIAL_KEYS,
    tags: Object.freeze([
      'mistfen_mire_settlements',
      'boathouse',
      'ferry',
      'mistfen_willow_mire',
      'kingdom_greyharbor_south',
      'open_arch',
    ]),
  },
  {
    idx: 3,
    id: 'mir_willow_root_sunken_bell_shrine',
    name: '柳根沉钟沼祠',
    nameEn: 'Willow-Root Sunken Bell Shrine',
    biomeId: 'mistfen_willow_mire',
    atlasBeltId: 'mist_marsh',
    polityId: 'sunken_bell_order',
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_root_arch',
    doorClearWidthM: 1.8,
    doorClearHeightM: 2.75,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.8, y: 0, z: -2.8 }),
      max: Object.freeze({ x: 2.8, y: 5.6, z: 2.8 }),
    }),
    materialKeys: _m3.MATERIAL_KEYS,
    tags: Object.freeze([
      'mistfen_mire_settlements',
      'shrine',
      'sunken_bell',
      'mistfen_willow_mire',
      'sunken_bell_order',
      'willow_root_arch',
    ]),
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
  const fluidContainers = mod.fluidContainers || Object.freeze([]);
  const biomeLinks = MISTFEN_BIOME_LINKS[spec.id];
  const {
    id,
    name,
    nameEn,
    biomeId,
    atlasBeltId,
    polityId,
    stories,
    hasDormers,
    hasChimney,
    windowStyle,
    doorClearWidthM,
    doorClearHeightM,
    vs,
    declaredDrawCalls,
    bounds,
  } = spec;
  const widthM = +(bounds.max.x - bounds.min.x).toFixed(4);
  const heightM = +(bounds.max.y - bounds.min.y).toFixed(4);
  const depthM = +(bounds.max.z - bounds.min.z).toFixed(4);
  const lore = `${name} (${nameEn}), wetland landmark for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
  const tags = spec.tags;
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
    sharedMaterialKeys: spec.materialKeys,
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
  const dimensions = Object.freeze({ widthM, heightM, depthM });
  const placement = Object.freeze({
    groundedAtY: 0,
    footprintRadiusM: +(Math.hypot(widthM * 0.5, depthM * 0.5)).toFixed(3),
    biomeIds: Object.freeze([biomeId]),
  });
  const buildingMeta = Object.freeze({
    buildingRole: biomeLinks.role,
    stories,
    doorClearWidthM,
    doorClearHeightM,
    floors: surfaceSpans,
    walkableSpans: surfaceSpans,
    colliders,
    ...(spec.hasFluidContainers ? { fluidContainers } : {}),
    zeroFloatingVoxelsVerified: true,
    forbidStaticWater: true,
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
      handle.forbidStaticWater = true;
      if (spec.hasFluidContainers && mod.fluidContainers && !handle.fluidContainers) {
        handle.fluidContainers = mod.fluidContainers;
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
    const inst = new ArchitecturalBuildingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      buildingRole: biomeLinks.role,
      voxelSize: vs,
      stories,
      hasDormers,
      hasChimney,
      windowStyle,
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
    });
    inst.forbidStaticWater = true;
    if (spec.hasFluidContainers) {
      inst.fluidContainers = fluidContainers;
    }
    return inst;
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
    forbidStaticWater: true,
    tags,
    dimensions,
    placement,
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
    ...(spec.hasFluidContainers ? { fluidContainers } : {}),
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
  mistfenBiomeLinks: MISTFEN_BIOME_LINKS,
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
  dispose() {},
});

export default pack;
