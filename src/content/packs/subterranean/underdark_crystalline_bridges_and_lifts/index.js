/**
 * @file src/content/packs/subterranean/underdark_crystalline_bridges_and_lifts/index.js
 * Lazy zero-Three.js subterranean crystalline bridges, fungal causeways, volcanic
 * chain drawbridge & brass minecart hoist landmark pack
 * (`pack_underdark_crystalline_bridges_and_lifts`, domain: 'subterranean', 4 complex landmarks).
 *
 * Exports `SUBTERRANEAN_CROSSING_LINKS`, `ENTRIES`, `entries`, and `pack`:
 * - `sub_drow_silkweb_suspension_bridge` (`deepwell_underdark`, `drow_underdark_clans`)
 * - `sub_deepwell_brass_minecart_hoist_tower` (`deepwell_underdark`, `commonwealth_copperanvil`)
 * - `sub_myconid_giant_cap_causeway_arch` (`deepwell_underdark`, `deepwell_delvers`)
 * - `sub_cinder_obsidian_chain_drawbridge` (`volcanic_ashfall`, `cinder_abyss`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero fallback matte keys, zero spaced middots, zero emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './sub_drow_silkweb_suspension_bridge.js';
import * as _m1 from './sub_deepwell_brass_minecart_hoist_tower.js';
import * as _m2 from './sub_myconid_giant_cap_causeway_arch.js';
import * as _m3 from './sub_cinder_obsidian_chain_drawbridge.js';

export const PACK_ID = 'pack_underdark_crystalline_bridges_and_lifts';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'subterranean';

export const PACK_POLITY_IDS = Object.freeze([
  'drow_underdark_clans',
  'commonwealth_copperanvil',
  'deepwell_delvers',
  'cinder_abyss',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical linkage map binding each crossing / hoist landmark ID to its
 * sub-biome, polity, belt, rarity tier, traversal role, and exact footprint
 * in meters (alongside canonical `full_catalog_biome_rules.json` bindings).
 */
export const SUBTERRANEAN_CROSSING_LINKS = Object.freeze({
  sub_drow_silkweb_suspension_bridge: Object.freeze({
    subBiome: 'deepwell_underdark',
    canonicalSubBiome: 'underdark_mycelium_cavern',
    subBiomeIds: Object.freeze(['underdark_mycelium_cavern']),
    macroBiome: 'deepwell_subterranean',
    polity: 'drow_underdark_clans',
    polityId: 'neutral_astral_monastic_order',
    belt: 'deepwell_mycelium',
    atlasBeltId: 'deepwell_mycelium',
    beltIds: Object.freeze(['deepwell_mycelium']),
    rarityTier: 3,
    traversalRole: 'chasm_suspension_bridge',
    clearCorridorWidthM: 2.0,
    forbidStaticWater: true,
    footprintMeters: Object.freeze({ width: 8.8, depth: 3.6, height: 4.4 }),
  }),
  sub_deepwell_brass_minecart_hoist_tower: Object.freeze({
    subBiome: 'deepwell_underdark',
    canonicalSubBiome: 'deepwell_salt_karst_darkriver',
    subBiomeIds: Object.freeze(['deepwell_salt_karst_darkriver']),
    macroBiome: 'deepwell_subterranean',
    polity: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    belt: 'deepwell_karst',
    atlasBeltId: 'deepwell_karst',
    beltIds: Object.freeze(['deepwell_karst']),
    rarityTier: 2,
    traversalRole: 'vertical_shaft_hoist_tower',
    clearCorridorWidthM: 1.8,
    forbidStaticWater: true,
    footprintMeters: Object.freeze({ width: 4.4, depth: 4.4, height: 6.4 }),
  }),
  sub_myconid_giant_cap_causeway_arch: Object.freeze({
    subBiome: 'deepwell_underdark',
    canonicalSubBiome: 'underdark_mycelium_cavern',
    subBiomeIds: Object.freeze(['underdark_mycelium_cavern']),
    macroBiome: 'deepwell_subterranean',
    polity: 'deepwell_delvers',
    polityId: 'neutral_mistfen_apothecary_coven',
    belt: 'deepwell_mycelium',
    atlasBeltId: 'deepwell_mycelium',
    beltIds: Object.freeze(['deepwell_mycelium']),
    rarityTier: 3,
    traversalRole: 'fungal_causeway_arch',
    clearCorridorWidthM: 2.0,
    forbidStaticWater: true,
    footprintMeters: Object.freeze({ width: 8.8, depth: 3.8, height: 3.8 }),
  }),
  sub_cinder_obsidian_chain_drawbridge: Object.freeze({
    subBiome: 'volcanic_ashfall',
    canonicalSubBiome: 'cinder_charred_thicket',
    subBiomeIds: Object.freeze(['cinder_charred_thicket']),
    macroBiome: 'volcanic_ash',
    polity: 'cinder_abyss',
    polityId: 'commonwealth_copperanvil',
    belt: 'copper_uplands',
    atlasBeltId: 'copper_uplands',
    beltIds: Object.freeze(['copper_uplands']),
    rarityTier: 4,
    traversalRole: 'fortified_chain_drawbridge',
    clearCorridorWidthM: 2.0,
    forbidStaticWater: true,
    footprintMeters: Object.freeze({ width: 8.6, depth: 4.2, height: 5.0 }),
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
    id: 'sub_drow_silkweb_suspension_bridge',
    name: '卓尔丝网黑曜悬索桥',
    nameEn: 'Drow Silkweb Suspension Bridge',
    windowStyle: 'open_arch',
    stories: 1,
    hasChimney: false,
    vs: 0.05,
    declaredDrawCalls: 9,
    bounds: {
      min: { x: -4.4, y: 0, z: -1.8 },
      max: { x: 4.4, y: 4.4, z: 1.8 },
    },
    materialKeys: ['stone', 'ashlar', 'tile', 'forged_metal', 'iron', 'brass', 'silk', 'glass', 'emissive_rune'],
    tags: [
      'underdark_crystalline_bridges_and_lifts',
      'subterranean',
      'bridge',
      'deepwell_underdark',
      'underdark_mycelium_cavern',
      'drow_underdark_clans',
      'silkweb',
      'suspension_bridge',
    ],
  },
  {
    idx: 1,
    id: 'sub_deepwell_brass_minecart_hoist_tower',
    name: '深井黄铜矿车绞车井塔',
    nameEn: 'Deepwell Brass Minecart Hoist Tower',
    windowStyle: 'open_arch',
    stories: 2,
    hasChimney: false,
    vs: 0.05,
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -2.2, y: 0, z: -2.2 },
      max: { x: 2.2, y: 6.4, z: 2.2 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'tile', 'forged_metal', 'iron', 'brass', 'soil', 'glass', 'emissive_rune'],
    tags: [
      'underdark_crystalline_bridges_and_lifts',
      'subterranean',
      'hoist_tower',
      'deepwell_underdark',
      'deepwell_salt_karst_darkriver',
      'commonwealth_copperanvil',
      'minecart',
      'brass_pulley',
    ],
  },
  {
    idx: 2,
    id: 'sub_myconid_giant_cap_causeway_arch',
    name: '蕈族巨盖拱廊长桥',
    nameEn: 'Myconid Giant-Cap Causeway Arch',
    windowStyle: 'organic_arch',
    stories: 1,
    hasChimney: false,
    vs: 0.05,
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -4.4, y: 0, z: -1.9 },
      max: { x: 4.4, y: 3.8, z: 1.9 },
    },
    materialKeys: ['stone', 'ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'foliage', 'soil', 'glass', 'emissive_rune'],
    tags: [
      'underdark_crystalline_bridges_and_lifts',
      'subterranean',
      'bridge',
      'deepwell_underdark',
      'underdark_mycelium_cavern',
      'deepwell_delvers',
      'myconid',
      'causeway_arch',
    ],
  },
  {
    idx: 3,
    id: 'sub_cinder_obsidian_chain_drawbridge',
    name: '烬渊黑曜铁链吊闸桥',
    nameEn: 'Cinder Obsidian Chain Drawbridge',
    windowStyle: 'open_arch',
    stories: 2,
    hasChimney: false,
    vs: 0.05,
    declaredDrawCalls: 9,
    bounds: {
      min: { x: -4.3, y: 0, z: -2.1 },
      max: { x: 4.3, y: 5.0, z: 2.1 },
    },
    materialKeys: ['stone', 'ashlar', 'tile', 'timber', 'forged_metal', 'iron', 'brass', 'soil', 'emissive_rune'],
    tags: [
      'underdark_crystalline_bridges_and_lifts',
      'subterranean',
      'bridge',
      'volcanic_ashfall',
      'cinder_charred_thicket',
      'cinder_abyss',
      'drawbridge',
      'obsidian_chain',
    ],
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
  const buildingMeta = mod.BUILDING_META;
  const clearCorridorVoxels = mod.CLEAR_CORRIDOR_VOXELS;
  const link = SUBTERRANEAN_CROSSING_LINKS[spec.id];
  const { id, name, nameEn, vs, declaredDrawCalls, windowStyle, stories, hasChimney } = spec;

  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), subterranean traversal landmark for ${link.subBiome} (${link.canonicalSubBiome}) and ${link.polity} sculpted at ${vs} m micro-voxel precision.`;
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
      tag: link.traversalRole,
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(420, cap.maxPrimitives),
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
      if (!handle.surfaceSpans) {
        handle.surfaceSpans = surfaceSpans;
      }
      handle.forbidStaticWater = true;
      if (!handle.fluidContainers) {
        handle.fluidContainers = Object.freeze([]);
      }
      if (!handle.buildingMeta) {
        handle.buildingMeta = buildingMeta;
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
      buildingRole: link.traversalRole,
      voxelSize: vs,
      stories,
      hasDormers: false,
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
    subBiome: link.subBiome,
    biomeId: link.canonicalSubBiome,
    atlasBeltId: link.atlasBeltId,
    polity: link.polity,
    polityId: link.polityId,
    rarityTier: link.rarityTier,
    traversalRole: link.traversalRole,
    crossingLinks: link,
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
    clearCorridorVoxels,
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
  subterraneanCrossingLinks: SUBTERRANEAN_CROSSING_LINKS,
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
