/**
 * @file src/content/packs/furnishings/portable_items/index.js
 * Session 5 Wave 4 PI5 rigid portable hard-goods (`pack_portable_items`, 20 entries).
 * Pure zero-Three.js lazy aggregation pack: every item module only builds when its
 * entry `buildVisual()` is called. Each entry keeps its `atomicSpec.item` tags and
 * mounts so host ports (`surface` / `display` / `cargo`) can match these items.
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { PlaceableInteriorFurnishingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _aleCask from './item_ale_cask.js';
import * as _apothecaryJar from './item_apothecary_jar.js';
import * as _burlapParcelSack from './item_burlap_parcel_sack.js';
import * as _cargoCrate from './item_cargo_crate.js';
import * as _coinPouch from './item_coin_pouch.js';
import * as _grainSack from './item_grain_sack.js';
import * as _herbBundle from './item_herb_bundle.js';
import * as _inkwell from './item_inkwell.js';
import * as _lanternSmall from './item_lantern_small.js';
import * as _ledgerBook from './item_ledger_book.js';
import * as _magnifyingGlass from './item_magnifying_glass.js';
import * as _parchmentSheet from './item_parchment_sheet.js';
import * as _potionBottle from './item_potion_bottle.js';
import * as _produceBasket from './item_produce_basket.js';
import * as _ropeCoil from './item_rope_coil.js';
import * as _tailorShears from './item_tailor_shears.js';
import * as _wateringCan from './item_watering_can.js';
import * as _waxSealKit from './item_wax_seal_kit.js';
import * as _wineBarrel from './item_wine_barrel.js';
import * as _woodenBucket from './item_wooden_bucket.js';

export const PACK_ID = 'pack_portable_items';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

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

export const PACK_BASE_CLASSES_USED = Object.freeze(['PlaceableInteriorFurnishingBase']);

const CATEGORY = 'prop';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const MATERIAL_KEYS = Object.freeze(['matte_voxel', 'forged_hardware']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([
  _woodenBucket,
  _coinPouch,
  _grainSack,
  _herbBundle,
  _inkwell,
  _lanternSmall,
  _ledgerBook,
  _magnifyingGlass,
  _parchmentSheet,
  _potionBottle,
  _produceBasket,
  _ropeCoil,
  _tailorShears,
  _wateringCan,
  _waxSealKit,
  _wineBarrel,
  _aleCask,
  _apothecaryJar,
  _burlapParcelSack,
  _cargoCrate,
]);

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

// Declared envelope = largest mount size; mounts are authored as the item's outer envelope.
function envelopeOf(spec) {
  const env = [0, 0, 0];
  for (const m of spec?.item?.mounts ?? []) {
    if (!Array.isArray(m?.sizeM) || m.sizeM.length !== 3) continue;
    for (let i = 0; i < 3; i += 1) env[i] = Math.max(env[i], Number(m.sizeM[i]) || 0);
  }
  return env.map((v) => (v > 0 ? v : 0.1));
}

function nameEnOf(id) {
  return id
    .replace(/^pi_item_/, '')
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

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

function normalizePortableEntry(mod, index) {
  const raw = mod?.ASSET_ENTRY ?? mod?.default;
  const id = raw?.id ?? mod?.ASSET_ID;
  if (typeof id !== 'string' || !id) {
    throw new TypeError(`Portable item module #${index + 1} is missing ASSET_ID`);
  }
  const rawBuildVisual = raw?.buildVisual ?? mod?.buildVisual;
  if (typeof rawBuildVisual !== 'function') {
    throw new TypeError(`Portable item "${id}" is missing buildVisual`);
  }
  const atomicSpec = raw?.atomicSpec ?? mod?.ATOMIC_SPEC;
  if (!atomicSpec?.item) {
    throw new TypeError(`Portable item "${id}" is missing atomicSpec.item`);
  }
  const fluidContainers = raw?.fluidContainers ?? mod?.fluidContainers ?? mod?.FLUID_CONTAINERS ?? null;
  const vs = Number.isFinite(raw?.voxelSizeMeters) ? raw.voxelSizeMeters : (mod?.VOXEL_SIZE_M ?? 0.01);
  const [w, h, d] = envelopeOf(atomicSpec);
  const name = typeof raw?.name === 'string' && raw.name ? raw.name : id;
  const nameEn = nameEnOf(id);
  const lore = `${name}，可随手拿起、搬运并放上台面、陈列架或货位的硬质便携小件，${vs} m 微体素精雕，底面平贴地面。`;
  const itemTags = Array.isArray(atomicSpec.item.tags) ? atomicSpec.item.tags : [];
  const tags = Object.freeze(['furnishings', 'portable_item', ...itemTags]);

  const bounds = Object.freeze({
    min: Object.freeze({ x: -round4(w / 2), y: 0, z: -round4(d / 2) }),
    max: Object.freeze({ x: round4(w / 2), y: round4(h), z: round4(d / 2) }),
  });
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'portable_item',
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: 48,
    maxVertices: cap.maxVertices,
    declaredVertices: 2400,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: MATERIAL_KEYS,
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
    const handle = rawBuildVisual(innerCtx);
    // Same V3 tier stamp as phase2Wire / megacity wrappers apply to wired module handles.
    if (handle && typeof handle === 'object' && handle.craftTier !== 'v3_mastercraft') {
      const desc = Object.getOwnPropertyDescriptor(handle, 'craftTier');
      if (!desc ? Object.isExtensible(handle) : desc.writable) handle.craftTier = 'v3_mastercraft';
    }
    return bindScopeDispose(handle, scope);
  }

  function build(idOrCtx = id, ctx = {}) {
    if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
      return buildVisual(idOrCtx);
    }
    if (idOrCtx !== undefined && idOrCtx !== null && idOrCtx !== id) {
      throw new RangeError(`Asset id "${String(idOrCtx)}" does not match portable item "${id}"`);
    }
    return buildVisual(ctx);
  }

  function createInstance() {
    return new PlaceableInteriorFurnishingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      functionalSlotType: 'decor',
      footprintW: 1,
      footprintD: 1,
      heightM: Math.max(0.25, h),
      voxelSize: vs,
      requiresFrontAccessClearance: false,
    });
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    name,
    nameEn,
    lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'PlaceableInteriorFurnishingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: ZERO_PIVOT,
    bounds,
    colliders,
    budget,
    iconRecipe,
    voxelSizeMeters: vs,
    atomicSpec,
    ...(fluidContainers ? { fluidContainers } : {}),
    createInstance,
    buildVisual,
    build,
  });
}

export const ENTRIES = Object.freeze(RAW_MODULES.map((mod, idx) => normalizePortableEntry(mod, idx)));
export const entries = ENTRIES;

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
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
      throw new TypeError('Target WorldContentRegistry must be an object');
    }
    if (typeof registry.registerPlaceableInteriorFurnishing !== 'function') return 0;
    const activeEntries = Array.isArray(this?.entries) ? this.entries : ENTRIES;
    let count = 0;
    for (const entry of activeEntries) {
      registry.registerPlaceableInteriorFurnishing(entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {},
});

export default pack;
