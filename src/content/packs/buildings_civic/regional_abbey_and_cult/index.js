/**
 * @file src/content/packs/buildings_civic/regional_abbey_and_cult/index.js
 * Lazy zero-Three.js regional dark-lore architecture pack (`pack_regional_abbey_and_cult`, 3 entries).
 *
 * Targets `mistfen_willow_mire` (Sunken Bell Abbey ruins & wayside bell-chapel) and
 * `cinder_charred_thicket` (Cinder Abyss Cult volcanic sanctum altar).
 *
 * Strict hygiene: zero Three imports, explicit semantic materials only, zero static water,
 * zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './reg_abb_sunken_bell_cloister.js';
import * as _m1 from './reg_abb_mire_reed_bell_chapel.js';
import * as _m2 from './reg_clt_cinder_abyss_citadel_altar.js';

export const PACK_ID = 'pack_regional_abbey_and_cult';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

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

export const REGIONAL_BIOME_LINKS = Object.freeze({
  mistfen_willow_mire: Object.freeze([
    'reg_abb_sunken_bell_cloister',
    'reg_abb_mire_reed_bell_chapel',
  ]),
  cinder_charred_thicket: Object.freeze([
    'reg_clt_cinder_abyss_citadel_altar',
  ]),
});

const CATEGORY = 'complex';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([
  _m0,
  _m1,
  _m2,
]);

const ENTRY_SPECS = Object.freeze([
  {
    idx: 0,
    id: 'reg_abb_sunken_bell_cloister',
    name: '沉钟修道院回廊遗迹',
    nameEn: 'Sunken Bell Cloister Ruin',
    biomeId: 'mistfen_willow_mire',
    stories: 2,
    windowStyle: 'gothic_rose',
    vs: 0.0625,
    declaredDrawCalls: 9,
    bounds: {
      min: { x: -4.7813, y: 0, z: -3.5 },
      max: { x: 4.7813, y: 7.5, z: 3.5 },
    },
    materialKeys: ['ashlar', 'stone', 'timber', 'tile', 'brass', 'iron', 'foliage', 'soil', 'emissive_rune'],
    tags: ['regional_abbey_and_cult', 'sunken_bell_abbey', 'mistfen_willow_mire', 'landmark', 'ruin'],
    buildingMeta: Object.freeze({
      stories: 2,
      // Arcade bay clear span between clustered piers (pierXs = [30, 62, 94, 126] at 0.0625m)
      doorClearWidthM: 1.625,
      floors: Object.freeze([
        Object.freeze({ id: 'cloister_flagstone_deck', y: 0.5625, xMin: -3.56, xMax: 3.56, zMin: -2.25, zMax: 2.25 }),
      ]),
      zeroFloatingVoxelsVerified: true,
    }),
  },
  {
    idx: 1,
    id: 'reg_abb_mire_reed_bell_chapel',
    name: '泥泽芦苇钟龛礼拜堂',
    nameEn: 'Mire Reed Wayside Bell-Chapel',
    biomeId: 'mistfen_willow_mire',
    stories: 1,
    windowStyle: 'mullioned',
    vs: 0.05,
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -2.775, y: 0, z: -2.625 },
      max: { x: 2.775, y: 6.4, z: 2.625 },
    },
    materialKeys: ['ashlar', 'stone', 'timber', 'tile', 'thatch', 'brass', 'iron', 'foliage', 'soil', 'emissive_rune'],
    tags: ['regional_abbey_and_cult', 'sunken_bell_abbey', 'mistfen_willow_mire', 'landmark', 'chapel'],
    buildingMeta: Object.freeze({
      stories: 1,
      // Front boardwalk porch entry span (posts at cx-2..cx+18 at 0.05m; inner arched door clear is 0.75m)
      doorClearWidthM: 0.95,
      floors: Object.freeze([
        Object.freeze({ id: 'boardwalk_porch_deck', y: 1.2, xMin: -1.75, xMax: 1.75, zMin: -1.5, zMax: 2.2 }),
      ]),
      zeroFloatingVoxelsVerified: true,
    }),
  },
  {
    idx: 2,
    id: 'reg_clt_cinder_abyss_citadel_altar',
    name: '灰烬深渊邪教祭坛圣所',
    nameEn: 'Cinder Abyss Cult Citadel Altar',
    biomeId: 'cinder_charred_thicket',
    stories: 1,
    windowStyle: 'slit_loophole',
    vs: 0.0625,
    declaredDrawCalls: 8,
    bounds: {
      min: { x: -4.4375, y: 0, z: -4.125 },
      max: { x: 4.4375, y: 7.5625, z: 4.125 },
    },
    materialKeys: ['stone', 'ashlar', 'iron', 'forged_metal', 'brass', 'fabric', 'soil', 'emissive_rune'],
    tags: ['regional_abbey_and_cult', 'cinder_abyss_cult', 'cinder_charred_thicket', 'landmark', 'altar'],
    buildingMeta: Object.freeze({
      stories: 1,
      // Open-air shattered-crown stone arch clear span (archHalfSpan = 31 at 0.0625m)
      doorClearWidthM: 3.0,
      floors: Object.freeze([
        Object.freeze({ id: 'dais_terrace_lower', y: 0.4375, xMin: -3.375, xMax: 3.375, zMin: -3.375, zMax: 3.375 }),
        Object.freeze({ id: 'altar_dais_deck', y: 1.3125, xMin: -2.125, xMax: 2.125, zMin: -2.125, zMax: 2.125 }),
      ]),
      zeroFloatingVoxelsVerified: true,
    }),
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
  const ent = mod?.entry ?? (mod?.default && typeof mod.default === 'object' ? mod.default : {});
  const rawBuild =
    mod?.buildVisual ??
    mod?.build ??
    ent?.buildVisual ??
    ent?.build ??
    (typeof mod?.default === 'function' ? mod.default : null);
  const { id, name, nameEn, biomeId, vs, declaredDrawCalls, stories, windowStyle } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = Math.max(0.25, bounds.max.x - bounds.min.x);
  const heightM = Math.max(0.25, bounds.max.y - bounds.min.y);
  const depthM = Math.max(0.25, bounds.max.z - bounds.min.z);
  const lore = `${name} (${nameEn}), dark-lore regional landmark for ${biomeId} sculpted at ${vs} m micro-voxel precision.`;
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
      tag: 'landmark',
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(160, cap.maxPrimitives),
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
      buildingRole: 'regional_landmark',
      voxelSize: vs,
      stories,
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
    buildingMeta: spec.buildingMeta,
    iconRecipe,
    voxelSizeMeters: vs,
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
  regionalBiomeLinks: REGIONAL_BIOME_LINKS,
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
