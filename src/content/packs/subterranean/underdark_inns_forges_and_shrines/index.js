/**
 * @file src/content/packs/subterranean/underdark_inns_forges_and_shrines/index.js
 * Lazy zero-Three.js subterranean inns, runeforge foundry, bioluminescent apothecary
 * dome & obsidian sanctum war-gate landmark pack
 * (`pack_underdark_inns_forges_and_shrines`, domain: 'subterranean', 4 complex landmarks).
 *
 * Exports `UNDERDARK_CIVIC_HALL_LINKS`, `ENTRIES`, `entries`, and `pack`:
 * - `sub_drow_velvet_spider_tavern_hall` (`underdark_mycelium_cavern`, `drow_underdark_clans`)
 * - `sub_deepwell_mithril_runeforge_foundry` (`deepwell_salt_karst_darkriver`, `commonwealth_copperanvil`)
 * - `sub_myconid_bioluminescent_apothecary_dome` (`underdark_mycelium_cavern`, `deepwell_delvers`)
 * - `sub_cinder_obsidian_sanctum_war_gate` (`cinder_charred_thicket`, `cinder_abyss`)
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
import * as _m0 from './sub_drow_velvet_spider_tavern_hall.js';
import * as _m1 from './sub_deepwell_mithril_runeforge_foundry.js';
import * as _m2 from './sub_myconid_bioluminescent_apothecary_dome.js';
import * as _m3 from './sub_cinder_obsidian_sanctum_war_gate.js';

export const PACK_ID = 'pack_underdark_inns_forges_and_shrines';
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
 * Canonical linkage map binding each subterranean civic hall / foundry / dome /
 * war-gate landmark ID to its canonical sub-biome, macro-biome, polity, atlas belt,
 * rarity tier, civic role, doorway clearances, and exact footprint in meters.
 */
export const UNDERDARK_CIVIC_HALL_LINKS = Object.freeze({
  sub_drow_velvet_spider_tavern_hall: Object.freeze({
    subBiome: 'underdark_mycelium_cavern',
    canonicalSubBiome: 'underdark_mycelium_cavern',
    subBiomeIds: Object.freeze(['underdark_mycelium_cavern']),
    macroBiome: 'deepwell_subterranean',
    polity: 'drow_underdark_clans',
    polityId: 'neutral_astral_monastic_order',
    belt: 'deepwell_mycelium',
    atlasBeltId: 'deepwell_mycelium',
    beltIds: Object.freeze(['deepwell_mycelium']),
    rarityTier: 3,
    civicRole: 'subterranean_tavern_hall',
    doorClearWidthM: 1.8,
    doorClearHeightM: 2.35,
    forbidStaticWater: true,
    footprintMeters: Object.freeze({ width: 7.2, depth: 6.0, height: 6.4 }),
  }),
  sub_deepwell_mithril_runeforge_foundry: Object.freeze({
    subBiome: 'deepwell_salt_karst_darkriver',
    canonicalSubBiome: 'deepwell_salt_karst_darkriver',
    subBiomeIds: Object.freeze(['deepwell_salt_karst_darkriver']),
    macroBiome: 'deepwell_subterranean',
    polity: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    belt: 'deepwell_karst',
    atlasBeltId: 'deepwell_karst',
    beltIds: Object.freeze(['deepwell_karst']),
    rarityTier: 3,
    civicRole: 'runeforge_foundry',
    doorClearWidthM: 2.0,
    doorClearHeightM: 2.45,
    forbidStaticWater: true,
    footprintMeters: Object.freeze({ width: 7.6, depth: 6.0, height: 6.8 }),
  }),
  sub_myconid_bioluminescent_apothecary_dome: Object.freeze({
    subBiome: 'underdark_mycelium_cavern',
    canonicalSubBiome: 'underdark_mycelium_cavern',
    subBiomeIds: Object.freeze(['underdark_mycelium_cavern']),
    macroBiome: 'deepwell_subterranean',
    polity: 'deepwell_delvers',
    polityId: 'neutral_mistfen_apothecary_coven',
    belt: 'deepwell_mycelium',
    atlasBeltId: 'deepwell_mycelium',
    beltIds: Object.freeze(['deepwell_mycelium']),
    rarityTier: 3,
    civicRole: 'bioluminescent_apothecary_dome',
    doorClearWidthM: 1.8,
    doorClearHeightM: 2.05,
    forbidStaticWater: true,
    footprintMeters: Object.freeze({ width: 6.4, depth: 6.4, height: 6.0 }),
  }),
  sub_cinder_obsidian_sanctum_war_gate: Object.freeze({
    subBiome: 'cinder_charred_thicket',
    canonicalSubBiome: 'cinder_charred_thicket',
    subBiomeIds: Object.freeze(['cinder_charred_thicket']),
    macroBiome: 'volcanic_ash',
    polity: 'cinder_abyss',
    polityId: 'commonwealth_copperanvil',
    belt: 'copper_uplands',
    atlasBeltId: 'copper_uplands',
    beltIds: Object.freeze(['copper_uplands']),
    rarityTier: 4,
    civicRole: 'obsidian_fortress_war_gate',
    doorClearWidthM: 2.2,
    doorClearHeightM: 2.85,
    forbidStaticWater: true,
    footprintMeters: Object.freeze({ width: 8.0, depth: 5.2, height: 7.2 }),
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
    id: 'sub_drow_velvet_spider_tavern_hall',
    name: '卓尔丝绒蛛影酒馆大厅',
    nameEn: 'Drow Velvet Spider Tavern Hall',
    windowStyle: 'gothic_rose',
    stories: 2,
    hasDormers: true,
    hasChimney: false,
    vs: 0.05,
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -3.6, y: 0, z: -3.0 },
      max: { x: 3.6, y: 6.4, z: 3.0 },
    },
    materialKeys: ['stone', 'ashlar', 'tile', 'timber', 'forged_metal', 'iron', 'brass', 'silk', 'glass', 'emissive_rune'],
    tags: [
      'underdark_inns_forges_and_shrines',
      'subterranean',
      'tavern',
      'underdark_mycelium_cavern',
      'deepwell_mycelium',
      'drow_underdark_clans',
      'velvet_spider',
      'inn_hall',
    ],
  },
  {
    idx: 1,
    id: 'sub_deepwell_mithril_runeforge_foundry',
    name: '深井秘银符文铸造工坊',
    nameEn: 'Deepwell Veinsilver Runeforge Foundry',
    windowStyle: 'arched_brass',
    stories: 2,
    hasDormers: false,
    hasChimney: true,
    vs: 0.05,
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -3.8, y: 0, z: -3.0 },
      max: { x: 3.8, y: 6.8, z: 3.0 },
    },
    materialKeys: ['stone', 'ashlar', 'tile', 'timber', 'forged_metal', 'iron', 'brass', 'soil', 'glass', 'emissive_rune'],
    tags: [
      'underdark_inns_forges_and_shrines',
      'subterranean',
      'foundry',
      'deepwell_salt_karst_darkriver',
      'deepwell_karst',
      'commonwealth_copperanvil',
      'mithril',
      'runeforge',
    ],
  },
  {
    idx: 2,
    id: 'sub_myconid_bioluminescent_apothecary_dome',
    name: '蕈族幽光草药穹顶',
    nameEn: 'Myconid Bioluminescent Apothecary Dome',
    windowStyle: 'mullioned',
    stories: 1,
    hasDormers: false,
    hasChimney: true,
    vs: 0.05,
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -3.2, y: 0, z: -3.2 },
      max: { x: 3.2, y: 6.0, z: 3.2 },
    },
    materialKeys: ['stone', 'ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'foliage', 'soil', 'glass', 'emissive_rune'],
    tags: [
      'underdark_inns_forges_and_shrines',
      'subterranean',
      'apothecary',
      'underdark_mycelium_cavern',
      'deepwell_mycelium',
      'deepwell_delvers',
      'myconid',
      'bioluminescent_dome',
    ],
  },
  {
    idx: 3,
    id: 'sub_cinder_obsidian_sanctum_war_gate',
    name: '烬渊黑曜圣殿战门',
    nameEn: 'Cinder Obsidian Sanctum War-Gate',
    windowStyle: 'slit_loophole',
    stories: 3,
    hasDormers: false,
    hasChimney: false,
    vs: 0.05,
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -4.0, y: 0, z: -2.6 },
      max: { x: 4.0, y: 7.2, z: 2.6 },
    },
    materialKeys: ['stone', 'ashlar', 'tile', 'timber', 'forged_metal', 'iron', 'brass', 'soil', 'glass', 'emissive_rune'],
    tags: [
      'underdark_inns_forges_and_shrines',
      'subterranean',
      'war_gate',
      'cinder_charred_thicket',
      'copper_uplands',
      'cinder_abyss',
      'obsidian',
      'sanctum_gate',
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
  const link = UNDERDARK_CIVIC_HALL_LINKS[spec.id];
  const { id, name, nameEn, vs, declaredDrawCalls, windowStyle, stories, hasDormers, hasChimney } = spec;

  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), subterranean civic landmark for ${link.subBiome} (${link.atlasBeltId}) and ${link.polity} sculpted at ${vs} m micro-voxel precision.`;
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
      tag: link.civicRole,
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
      buildingRole: link.civicRole,
      voxelSize: vs,
      stories,
      hasDormers,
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
    civicRole: link.civicRole,
    civicHallLinks: link,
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
  underdarkCivicHallLinks: UNDERDARK_CIVIC_HALL_LINKS,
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
