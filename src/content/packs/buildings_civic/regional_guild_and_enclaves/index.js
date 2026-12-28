/**
 * @file src/content/packs/buildings_civic/regional_guild_and_enclaves/index.js
 * Lazy zero-Three.js regional polity & race enclave architecture pack
 * (`pack_regional_guild_and_enclaves`, 4 mastercraft entries).
 *
 * Maps each enclave building to both its canonical `world_atlas_v1.json` belt
 * and its Wave 1A `sub_biome_id`:
 *  - `reg_enc_copperanvil_foundry_gate` (`copper_uplands` / `highland_windswept_larch`)
 *  - `reg_enc_silverwoods_star_pavilion` (`silverwoods` / `ancient_dense_pinewood`)
 *  - `reg_enc_ironthorn_border_watchkeep` (`white_horn_foothills` / `alpine_frost_ridge`)
 *  - `reg_enc_rivervale_millpond_waterhouse` (`alluvial` / `windward_meadows`)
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
import * as _m0 from './reg_enc_copperanvil_foundry_gate.js';
import * as _m1 from './reg_enc_silverwoods_star_pavilion.js';
import * as _m2 from './reg_enc_ironthorn_border_watchkeep.js';
import * as _m3 from './reg_enc_rivervale_millpond_waterhouse.js';

export const PACK_ID = 'pack_regional_guild_and_enclaves';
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
  reg_enc_copperanvil_foundry_gate: Object.freeze({
    atlasBeltId: 'copper_uplands',
    subBiomeId: 'highland_windswept_larch',
    polityId: 'commonwealth_copperanvil',
    culture: 'dwarven',
  }),
  reg_enc_silverwoods_star_pavilion: Object.freeze({
    atlasBeltId: 'silverwoods',
    subBiomeId: 'ancient_dense_pinewood',
    polityId: 'concord_emerald_bough',
    culture: 'elven',
  }),
  reg_enc_ironthorn_border_watchkeep: Object.freeze({
    atlasBeltId: 'white_horn_foothills',
    subBiomeId: 'alpine_frost_ridge',
    polityId: 'marches_ironthorn',
    culture: 'frontier_march',
  }),
  reg_enc_rivervale_millpond_waterhouse: Object.freeze({
    atlasBeltId: 'alluvial',
    subBiomeId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    culture: 'rivervale',
  }),
});

const CATEGORY = 'complex';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([
  _m0,
  _m1,
  _m2,
  _m3,
]);

const ENTRY_SPECS = Object.freeze([
  {
    idx: 0,
    id: 'reg_enc_copperanvil_foundry_gate',
    name: '铜砧矮人铸造门阙',
    nameEn: 'Copperanvil Foundry Gate',
    biomeId: 'highland_windswept_larch',
    atlasBeltId: 'copper_uplands',
    polityId: 'commonwealth_copperanvil',
    stories: 2,
    windowStyle: 'slit_loophole',
    hasChimney: true,
    vs: 0.0625,
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -4.1875, y: 0, z: -2.5938 },
      max: { x: 4.1875, y: 6.8125, z: 2.5938 },
    },
    materialKeys: ['ashlar', 'stone', 'iron', 'forged_metal', 'brass', 'timber', 'tile', 'soil', 'foliage', 'emissive_rune'],
    tags: ['regional_guild_and_enclaves', 'commonwealth_copperanvil', 'copper_uplands', 'highland_windswept_larch', 'enclave', 'foundry_gate'],
    buildingMeta: Object.freeze({
      stories: 2,
      // Vaulted segmental carriage gate clear span (archHalfW = 24 at 0.0625m)
      doorClearWidthM: 3.0,
      floors: Object.freeze([
        Object.freeze({ id: 'gate_roadbed', y: 0.125, xMin: -1.5, xMax: 1.5, zMin: -2.5938, zMax: 2.5938 }),
        Object.freeze({ id: 'upper_gallery_deck', y: 4.0, xMin: -3.375, xMax: 3.375, zMin: -1.625, zMax: 1.625 }),
      ]),
      zeroFloatingVoxelsVerified: true,
    }),
  },
  {
    idx: 1,
    id: 'reg_enc_silverwoods_star_pavilion',
    name: '银林星穹观星亭',
    nameEn: 'Silverwoods Star Pavilion',
    biomeId: 'ancient_dense_pinewood',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    stories: 1,
    windowStyle: 'open_arch',
    hasChimney: false,
    vs: 0.05,
    declaredDrawCalls: 9,
    bounds: {
      min: { x: -3.225, y: 0, z: -3.225 },
      max: { x: 3.225, y: 6.6, z: 3.225 },
    },
    materialKeys: ['ashlar', 'stone', 'timber', 'brass', 'iron', 'glass', 'foliage', 'soil', 'emissive_rune'],
    tags: ['regional_guild_and_enclaves', 'concord_emerald_bough', 'silverwoods', 'ancient_dense_pinewood', 'enclave', 'observatory'],
    buildingMeta: Object.freeze({
      stories: 1,
      // Open hexagonal colonnade front/rear entrance bays
      doorClearWidthM: 2.0,
      floors: Object.freeze([
        Object.freeze({ id: 'terrace_compass_deck', y: 0.85, xMin: -2.6, xMax: 2.6, zMin: -2.6, zMax: 2.6 }),
      ]),
      zeroFloatingVoxelsVerified: true,
    }),
  },
  {
    idx: 2,
    id: 'reg_enc_ironthorn_border_watchkeep',
    name: '铁棘边境戍楼',
    nameEn: 'Ironthorn Border Watchkeep',
    biomeId: 'alpine_frost_ridge',
    atlasBeltId: 'white_horn_foothills',
    polityId: 'marches_ironthorn',
    stories: 3,
    windowStyle: 'slit_loophole',
    hasChimney: true,
    vs: 0.0625,
    declaredDrawCalls: 11,
    bounds: {
      min: { x: -3.4688, y: 0, z: -3.2188 },
      max: { x: 3.4688, y: 8.8125, z: 3.2188 },
    },
    materialKeys: ['ashlar', 'stone', 'timber', 'tile', 'iron', 'forged_metal', 'brass', 'fabric', 'snow', 'soil', 'emissive_rune'],
    tags: ['regional_guild_and_enclaves', 'marches_ironthorn', 'white_horn_foothills', 'alpine_frost_ridge', 'enclave', 'watchkeep'],
    buildingMeta: Object.freeze({
      stories: 3,
      // Arched iron-studded oak gate clear span (cx-8..cx+8 = 17 vox at 0.0625m)
      doorClearWidthM: 1.0625,
      floors: Object.freeze([
        Object.freeze({ id: 'courtyard_apron', y: 0.1875, xMin: -3.375, xMax: 3.375, zMin: -3.15, zMax: 3.15 }),
        Object.freeze({ id: 'hoarding_gallery_deck', y: 4.875, xMin: -2.0, xMax: 2.0, zMin: -2.0, zMax: 2.0 }),
      ]),
      zeroFloatingVoxelsVerified: true,
    }),
  },
  {
    idx: 3,
    id: 'reg_enc_rivervale_millpond_waterhouse',
    name: '溪谷磨坊水车屋',
    nameEn: 'Rivervale Millpond Waterhouse',
    biomeId: 'windward_meadows',
    atlasBeltId: 'alluvial',
    polityId: 'kingdom_morningstar',
    stories: 2,
    windowStyle: 'round_gable',
    hasChimney: true,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: {
      min: { x: -3.7, y: 0, z: -2.925 },
      max: { x: 3.7, y: 5.4, z: 2.925 },
    },
    materialKeys: ['stone', 'ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'iron', 'brass', 'fabric', 'foliage', 'soil', 'emissive_rune'],
    tags: ['regional_guild_and_enclaves', 'kingdom_morningstar', 'alluvial', 'windward_meadows', 'enclave', 'watermill'],
    buildingMeta: Object.freeze({
      stories: 2,
      // Front timber landing staircase clear width (x=71..91 = 21 vox at 0.05m; inner oak door clear is 0.75m)
      doorClearWidthM: 1.05,
      floors: Object.freeze([
        Object.freeze({ id: 'timber_landing_deck', y: 1.25, xMin: -0.7, xMax: 3.7, zMin: 1.4, zMax: 2.9 }),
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
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, vs, declaredDrawCalls, stories, windowStyle, hasChimney } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = Math.max(0.25, bounds.max.x - bounds.min.x);
  const heightM = Math.max(0.25, bounds.max.y - bounds.min.y);
  const depthM = Math.max(0.25, bounds.max.z - bounds.min.z);
  const lore = `${name} (${nameEn}), regional polity enclave landmark for ${atlasBeltId} / ${biomeId} sculpted at ${vs} m micro-voxel precision.`;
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
      tag: 'enclave_landmark',
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(180, cap.maxPrimitives),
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
      buildingRole: 'regional_enclave',
      voxelSize: vs,
      stories,
      hasDormers: id === 'reg_enc_ironthorn_border_watchkeep' || id === 'reg_enc_rivervale_millpond_waterhouse',
      hasChimney,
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
    atlasBeltId,
    polityId,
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
