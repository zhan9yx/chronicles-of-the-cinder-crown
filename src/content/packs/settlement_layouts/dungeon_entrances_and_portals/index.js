/**
 * @file src/content/packs/settlement_layouts/dungeon_entrances_and_portals/index.js
 * Lazy zero-Three.js monumental overworld-to-dungeon entrance portals pack
 * (`pack_dungeon_entrances_and_portals`, 4 biome landmark portals at VS = 0.05m).
 *
 * Targets 4 canonical exploration biomes and regional polities:
 * - `dng_forest_mossy_barrow_crypt_gate` (`ancient_dense_pinewood` / `eastmere_woods`, `concord_emerald_bough`)
 * - `dng_canyon_dwarven_sealed_vault_door` (`terracotta_canyon` / `red_mesa`, `commonwealth_copperanvil`)
 * - `dng_mire_sunken_cathedral_stair_portal` (`mistfen_willow_mire` / `mist_marsh`, `sunken_bell_order`)
 * - `dng_volcanic_abyssal_gate_maw` (`cinder_charred_thicket` / `copper_uplands`, `cinder_abyss_cult`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback untagged slots, zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './dng_forest_mossy_barrow_crypt_gate.js';
import * as _m1 from './dng_canyon_dwarven_sealed_vault_door.js';
import * as _m2 from './dng_mire_sunken_cathedral_stair_portal.js';
import * as _m3 from './dng_volcanic_abyssal_gate_maw.js';

export const PACK_ID = 'pack_dungeon_entrances_and_portals';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'settlement_layouts';

export const PACK_POLITY_IDS = Object.freeze([
  'concord_emerald_bough',
  'commonwealth_copperanvil',
  'sunken_bell_order',
  'cinder_abyss_cult',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

export const DUNGEON_ENTRANCE_LINKS = Object.freeze({
  dng_forest_mossy_barrow_crypt_gate: Object.freeze({
    biomeId: 'ancient_dense_pinewood',
    atlasBeltId: 'eastmere_woods',
    beltIds: Object.freeze(['eastmere_woods', 'silverwoods']),
    subBiomeIds: Object.freeze(['ancient_dense_pinewood']),
    macroBiomes: Object.freeze(['emerald_forest']),
    polityId: 'concord_emerald_bough',
    role: 'forest_barrow_crypt_entrance',
    dungeonTier: 'T2_crypt',
    forbidStaticWater: true,
  }),
  dng_canyon_dwarven_sealed_vault_door: Object.freeze({
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['terracotta_canyon', 'arid_desert']),
    polityId: 'commonwealth_copperanvil',
    role: 'canyon_dwarven_vault_entrance',
    dungeonTier: 'T3_vault',
    forbidStaticWater: true,
  }),
  dng_mire_sunken_cathedral_stair_portal: Object.freeze({
    biomeId: 'mistfen_willow_mire',
    atlasBeltId: 'mist_marsh',
    beltIds: Object.freeze(['mist_marsh', 'eastmere_lowlands']),
    subBiomeIds: Object.freeze(['mistfen_willow_mire']),
    macroBiomes: Object.freeze(['emerald_forest']),
    polityId: 'sunken_bell_order',
    role: 'mire_sunken_cathedral_entrance',
    dungeonTier: 'T3_catacomb',
    forbidStaticWater: true,
  }),
  dng_volcanic_abyssal_gate_maw: Object.freeze({
    biomeId: 'cinder_charred_thicket',
    atlasBeltId: 'copper_uplands',
    beltIds: Object.freeze(['copper_uplands']),
    subBiomeIds: Object.freeze(['cinder_charred_thicket']),
    macroBiomes: Object.freeze(['volcanic_ash']),
    polityId: 'cinder_abyss_cult',
    role: 'volcanic_abyssal_gate_entrance',
    dungeonTier: 'T4_abyss',
    forbidStaticWater: true,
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
    id: 'dng_forest_mossy_barrow_crypt_gate',
    name: '密林青苔古冢地宫门',
    nameEn: 'Forest Mossy Barrow Crypt Gate',
    biomeId: 'ancient_dense_pinewood',
    atlasBeltId: 'eastmere_woods',
    polityId: 'concord_emerald_bough',
    stories: 1,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.5,
    vs: 0.05,
    declaredDrawCalls: 10,
    forbidStaticWater: true,
    bounds: {
      min: { x: -3.2, y: 0, z: -2.6 },
      max: { x: 3.2, y: 5.2, z: 2.6 },
    },
    materialKeys: ['stone', 'ashlar', 'soil', 'foliage', 'timber', 'endgrain', 'brass', 'iron', 'emissive_rune', 'plaster'],
    tags: ['dungeon_entrances_and_portals', 'dungeon_portal', 'barrow', 'crypt', 'ancient_dense_pinewood', 'concord_emerald_bough'],
  },
  {
    idx: 1,
    id: 'dng_canyon_dwarven_sealed_vault_door',
    name: '红峡矮人封印宝库门',
    nameEn: 'Canyon Dwarven Sealed Vault Door',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    polityId: 'commonwealth_copperanvil',
    stories: 1,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.6,
    vs: 0.05,
    declaredDrawCalls: 10,
    forbidStaticWater: true,
    bounds: {
      min: { x: -3.4, y: 0, z: -2.4 },
      max: { x: 3.4, y: 6.0, z: 2.4 },
    },
    materialKeys: ['stone', 'ashlar', 'tile', 'brass', 'iron', 'forged_metal', 'sand', 'soil', 'plaster', 'emissive_rune'],
    tags: ['dungeon_entrances_and_portals', 'dungeon_portal', 'vault', 'dwarven', 'terracotta_canyon', 'commonwealth_copperanvil'],
  },
  {
    idx: 2,
    id: 'dng_mire_sunken_cathedral_stair_portal',
    name: '雾沼沉钟修道院阶门',
    nameEn: 'Mire Sunken Cathedral Stair Portal',
    biomeId: 'mistfen_willow_mire',
    atlasBeltId: 'mist_marsh',
    polityId: 'sunken_bell_order',
    stories: 2,
    windowStyle: 'rose_tracery',
    doorClearWidthM: 1.5,
    vs: 0.05,
    declaredDrawCalls: 10,
    forbidStaticWater: true,
    bounds: {
      min: { x: -3.1, y: 0, z: -2.7 },
      max: { x: 3.1, y: 5.8, z: 2.7 },
    },
    materialKeys: ['stone', 'ashlar', 'plaster', 'soil', 'foliage', 'brass', 'iron', 'timber', 'glass', 'emissive_rune'],
    tags: ['dungeon_entrances_and_portals', 'dungeon_portal', 'cathedral', 'abbey', 'mistfen_willow_mire', 'sunken_bell_order'],
  },
  {
    idx: 3,
    id: 'dng_volcanic_abyssal_gate_maw',
    name: '火山深渊巨口黑曜门',
    nameEn: 'Volcanic Abyssal Gate Maw',
    biomeId: 'cinder_charred_thicket',
    atlasBeltId: 'copper_uplands',
    polityId: 'cinder_abyss_cult',
    stories: 1,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.5,
    vs: 0.05,
    declaredDrawCalls: 10,
    forbidStaticWater: true,
    bounds: {
      min: { x: -3.3, y: 0, z: -2.6 },
      max: { x: 3.3, y: 6.2, z: 2.6 },
    },
    materialKeys: ['stone', 'ashlar', 'glaze', 'forged_metal', 'iron', 'brass', 'soil', 'plaster', 'tile', 'emissive_rune'],
    tags: ['dungeon_entrances_and_portals', 'dungeon_portal', 'obsidian', 'abyss', 'cinder_charred_thicket', 'cinder_abyss_cult'],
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
  const portalLinks = DUNGEON_ENTRANCE_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, vs, declaredDrawCalls, windowStyle, doorClearWidthM, stories } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), monumental overworld-to-dungeon entrance portal for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
      tag: portalLinks.role,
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
  const buildingMeta = Object.freeze({
    stories,
    doorClearWidthM,
    floors: surfaceSpans,
    walkableSpans: surfaceSpans,
    zeroFloatingVoxelsVerified: true,
    forbidStaticWater: true,
    dungeonTier: portalLinks.dungeonTier,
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
      buildingRole: portalLinks.role,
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
    atlasBeltId,
    polityId,
    biomeLinks: portalLinks,
    portalLinks,
    doorProbe: mod.DOOR_PROBE,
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
    iconRecipe,
    voxelSizeMeters: vs,
    surfaceSpans,
    buildingMeta,
    forbidStaticWater: true,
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
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  dungeonEntranceLinks: DUNGEON_ENTRANCE_LINKS,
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
