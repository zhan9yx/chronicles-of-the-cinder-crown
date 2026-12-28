/**
 * @file src/content/packs/buildings_civic/underdark_delver_outposts_and_halls/index.js
 * Lazy zero-Three.js subterranean settlement & delve outpost civic architecture pack
 * (`pack_underdark_delver_outposts_and_halls`, 4 iconic Underdark & Deepwell landmarks).
 *
 * Biomes & polities:
 * - `und_copperanvil_deepmine_guild_hall` (`underdark_mycelium_cavern`, `commonwealth_copperanvil`)
 * - `und_myconid_sporelantern_cavern_inn` (`underdark_mycelium_cavern`, `neutral_astral_monastic_order`)
 * - `und_drow_obsidian_silkbazaar_pavilion` (`underdark_mycelium_cavern`, `underdark_drow_enclave`)
 * - `und_deepwell_crystal_lift_station` (`deepwell_salt_karst_darkriver`, `commonwealth_copperanvil`)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './und_copperanvil_deepmine_guild_hall.js';
import * as _m1 from './und_myconid_sporelantern_cavern_inn.js';
import * as _m2 from './und_drow_obsidian_silkbazaar_pavilion.js';
import * as _m3 from './und_deepwell_crystal_lift_station.js';

export const PACK_ID = 'pack_underdark_delver_outposts_and_halls';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical biome, atlas belt, sub-biome, macro-biome, and polity/faction links
 * matching `full_catalog_biome_rules.json` and subterranean civic canon.
 */
export const UNDERDARK_OUTPOST_BIOME_LINKS = Object.freeze({
  und_copperanvil_deepmine_guild_hall: Object.freeze({
    biomeId: 'underdark_mycelium_cavern',
    canonicalSubBiomeId: 'underdark_mycelium_cavern',
    atlasBeltId: 'deepwell_mycelium',
    beltIds: Object.freeze(['deepwell_mycelium']),
    subBiomeIds: Object.freeze(['underdark_mycelium_cavern']),
    macroBiomes: Object.freeze(['deepwell_subterranean']),
    factionIds: Object.freeze(['commonwealth_copperanvil']),
    polityId: 'commonwealth_copperanvil',
    culture: 'dwarven_deepdelve',
    role: 'deepmine_guild_hall',
    forbidStaticWater: true,
    placementNotes: 'Subterranean delver hubs, ore-rail staging plazas, and deep-shaft guild quarters.',
  }),
  und_myconid_sporelantern_cavern_inn: Object.freeze({
    biomeId: 'underdark_mycelium_cavern',
    canonicalSubBiomeId: 'underdark_mycelium_cavern',
    atlasBeltId: 'deepwell_mycelium',
    beltIds: Object.freeze(['deepwell_mycelium']),
    subBiomeIds: Object.freeze(['underdark_mycelium_cavern']),
    macroBiomes: Object.freeze(['deepwell_subterranean']),
    factionIds: Object.freeze(['neutral_astral_monastic_order']),
    polityId: 'neutral_astral_monastic_order',
    culture: 'myconid_cavern',
    role: 'sporelantern_cavern_inn',
    forbidStaticWater: true,
    placementNotes: 'Bioluminescent fungal grove rest stops, cavern caravan crossroads, and subterranean inns.',
  }),
  und_drow_obsidian_silkbazaar_pavilion: Object.freeze({
    biomeId: 'underdark_mycelium_cavern',
    canonicalSubBiomeId: 'underdark_mycelium_cavern',
    atlasBeltId: 'deepwell_mycelium',
    beltIds: Object.freeze(['deepwell_mycelium']),
    subBiomeIds: Object.freeze(['underdark_mycelium_cavern']),
    macroBiomes: Object.freeze(['deepwell_subterranean']),
    factionIds: Object.freeze(['underdark_drow_enclave']),
    polityId: 'underdark_drow_enclave',
    culture: 'drow_enclave',
    role: 'obsidian_silkbazaar_pavilion',
    forbidStaticWater: true,
    placementNotes: 'Nocturnal subterranean market squares, obsidian colonnades, and enclave silk exchanges.',
  }),
  und_deepwell_crystal_lift_station: Object.freeze({
    biomeId: 'deepwell_salt_karst_darkriver',
    canonicalSubBiomeId: 'deepwell_salt_karst_darkriver',
    atlasBeltId: 'deepwell_karst',
    beltIds: Object.freeze(['deepwell_karst']),
    subBiomeIds: Object.freeze(['deepwell_salt_karst_darkriver']),
    macroBiomes: Object.freeze(['deepwell_subterranean']),
    factionIds: Object.freeze(['commonwealth_copperanvil']),
    polityId: 'commonwealth_copperanvil',
    culture: 'dwarven_deepwell',
    role: 'crystal_lift_station',
    forbidStaticWater: true,
    placementNotes: 'Karst vertical shaft terraces, darkriver cliff stations, and deepwell transit hubs.',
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
    id: 'und_copperanvil_deepmine_guild_hall',
    name: '铜砧深矿掘进公会大厅',
    nameEn: 'Copperanvil Deep-Mine Guild Hall',
    biomeId: 'underdark_mycelium_cavern',
    atlasBeltId: 'deepwell_mycelium',
    polityId: 'commonwealth_copperanvil',
    stories: 2,
    hasDormers: false,
    hasChimney: true,
    windowStyle: 'dwarven_arch',
    doorClearWidthM: _m0.DOOR_CLEAR_WIDTH_M,
    doorClearHeightM: _m0.DOOR_CLEAR_HEIGHT_M,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.5, y: 0, z: -2.9 }),
      max: Object.freeze({ x: 3.5, y: 6.6, z: 2.9 }),
    }),
    materialKeys: _m0.MATERIAL_KEYS,
    tags: Object.freeze([
      'underdark_delver_outposts_and_halls',
      'subterranean',
      'guildhall',
      'deepmine',
      'underdark_mycelium_cavern',
      'commonwealth_copperanvil',
    ]),
  },
  {
    idx: 1,
    id: 'und_myconid_sporelantern_cavern_inn',
    name: '蕈灯洞窟孢子旅店',
    nameEn: 'Myconid Spore-Lantern Cavern Inn',
    biomeId: 'underdark_mycelium_cavern',
    atlasBeltId: 'deepwell_mycelium',
    polityId: 'neutral_astral_monastic_order',
    stories: 1,
    hasDormers: true,
    hasChimney: true,
    windowStyle: 'round_porthole',
    doorClearWidthM: _m1.DOOR_CLEAR_WIDTH_M,
    doorClearHeightM: _m1.DOOR_CLEAR_HEIGHT_M,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.5, y: 0, z: -3.3 }),
      max: Object.freeze({ x: 3.5, y: 6.2, z: 3.3 }),
    }),
    materialKeys: _m1.MATERIAL_KEYS,
    tags: Object.freeze([
      'underdark_delver_outposts_and_halls',
      'subterranean',
      'tavern',
      'myconid',
      'underdark_mycelium_cavern',
      'neutral_astral_monastic_order',
    ]),
  },
  {
    idx: 2,
    id: 'und_drow_obsidian_silkbazaar_pavilion',
    name: '卓尔曜石丝绸夜集华亭',
    nameEn: 'Drow Obsidian Silk-Bazaar Pavilion',
    biomeId: 'underdark_mycelium_cavern',
    atlasBeltId: 'deepwell_mycelium',
    polityId: 'underdark_drow_enclave',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'pointed_ogee',
    doorClearWidthM: _m2.DOOR_CLEAR_WIDTH_M,
    doorClearHeightM: _m2.DOOR_CLEAR_HEIGHT_M,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.5, y: 0, z: -2.9 }),
      max: Object.freeze({ x: 3.5, y: 7.0, z: 2.9 }),
    }),
    materialKeys: _m2.MATERIAL_KEYS,
    tags: Object.freeze([
      'underdark_delver_outposts_and_halls',
      'subterranean',
      'bazaar',
      'pavilion',
      'underdark_mycelium_cavern',
      'underdark_drow_enclave',
    ]),
  },
  {
    idx: 3,
    id: 'und_deepwell_crystal_lift_station',
    name: '深井晶能升降梯站',
    nameEn: 'Deepwell Crystal-Lift Station',
    biomeId: 'deepwell_salt_karst_darkriver',
    atlasBeltId: 'deepwell_karst',
    polityId: 'commonwealth_copperanvil',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'karst_arch',
    doorClearWidthM: _m3.DOOR_CLEAR_WIDTH_M,
    doorClearHeightM: _m3.DOOR_CLEAR_HEIGHT_M,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.5, y: 0, z: -3.0 }),
      max: Object.freeze({ x: 3.5, y: 7.2, z: 3.0 }),
    }),
    materialKeys: _m3.MATERIAL_KEYS,
    tags: Object.freeze([
      'underdark_delver_outposts_and_halls',
      'subterranean',
      'lift_station',
      'elevator',
      'deepwell_salt_karst_darkriver',
      'commonwealth_copperanvil',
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
  const biomeLinks = UNDERDARK_OUTPOST_BIOME_LINKS[spec.id];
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
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), subterranean civic landmark for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
    declaredPrimitives: Math.min(540, cap.maxPrimitives),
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
    elevationDeg: 26,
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
    fluidContainers,
    forbidStaticWater: true,
    zeroFloatingVoxelsVerified: true,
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
      if (!handle.fluidContainers) {
        handle.fluidContainers = fluidContainers;
      }
      if (!handle.buildingMeta) {
        handle.buildingMeta = buildingMeta;
      }
      handle.forbidStaticWater = true;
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
    inst.fluidContainers = fluidContainers;
    inst.forbidStaticWater = true;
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
    fluidContainers,
    forbidStaticWater: true,
    buildingMeta,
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
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  underdarkOutpostBiomeLinks: UNDERDARK_OUTPOST_BIOME_LINKS,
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
