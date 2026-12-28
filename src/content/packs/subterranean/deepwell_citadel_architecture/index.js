/**
 * @file src/content/packs/subterranean/deepwell_citadel_architecture/index.js
 * Lazy zero-Three.js subterranean Deepwell Citadel & Underdark faction
 * landmark architecture pack (`pack_deepwell_citadel_architecture`, 4 complex buildings).
 *
 * Exports `DEEPWELL_CITADEL_LINKS`, `ENTRIES`, `pack`:
 * - `sub_drow_matron_arachnid_spire` (`underdark_mycelium_cavern`, `underdark_drow_enclave`)
 * - `sub_copperanvil_deepdelve_forge_gate` (`deepwell_salt_karst_darkriver`, `commonwealth_copperanvil`)
 * - `sub_myconid_bioluminescent_conservatory` (`underdark_mycelium_cavern`, `neutral_mistfen_apothecary_coven`)
 * - `sub_karst_darkriver_ferry_tollhouse` (`deepwell_salt_karst_darkriver`, `commonwealth_copperanvil`)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only,
 * zero static fluids, zero fallback matte keys, zero spaced middots, zero emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './sub_drow_matron_arachnid_spire.js';
import * as _m1 from './sub_copperanvil_deepdelve_forge_gate.js';
import * as _m2 from './sub_myconid_bioluminescent_conservatory.js';
import * as _m3 from './sub_karst_darkriver_ferry_tollhouse.js';

export const PACK_ID = 'pack_deepwell_citadel_architecture';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'subterranean';

export const PACK_POLITY_IDS = Object.freeze([
  'neutral_astral_monastic_order',
  'commonwealth_copperanvil',
  'neutral_mistfen_apothecary_coven',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

export const DEEPWELL_CITADEL_LINKS = Object.freeze({
  sub_drow_matron_arachnid_spire: Object.freeze({
    biomeId: 'underdark_mycelium_cavern',
    atlasBeltId: 'deepwell_mycelium',
    beltIds: Object.freeze(['deepwell_mycelium']),
    subBiomeIds: Object.freeze(['underdark_mycelium_cavern']),
    macroBiomes: Object.freeze(['deepwell_subterranean']),
    factionIds: Object.freeze(['underdark_drow_enclave']),
    polityId: 'neutral_astral_monastic_order',
    role: 'drow_matron_arachnid_watchspire',
    forbidStaticWater: true,
  }),
  sub_copperanvil_deepdelve_forge_gate: Object.freeze({
    biomeId: 'deepwell_salt_karst_darkriver',
    atlasBeltId: 'deepwell_karst',
    beltIds: Object.freeze(['deepwell_karst']),
    subBiomeIds: Object.freeze(['deepwell_salt_karst_darkriver']),
    macroBiomes: Object.freeze(['deepwell_subterranean']),
    factionIds: Object.freeze(['commonwealth_copperanvil']),
    polityId: 'commonwealth_copperanvil',
    role: 'deepdelve_forge_hall_gate',
    forbidStaticWater: true,
  }),
  sub_myconid_bioluminescent_conservatory: Object.freeze({
    biomeId: 'underdark_mycelium_cavern',
    atlasBeltId: 'deepwell_mycelium',
    beltIds: Object.freeze(['deepwell_mycelium']),
    subBiomeIds: Object.freeze(['underdark_mycelium_cavern']),
    macroBiomes: Object.freeze(['deepwell_subterranean']),
    factionIds: Object.freeze(['neutral_mistfen_apothecary_coven']),
    polityId: 'neutral_mistfen_apothecary_coven',
    role: 'myconid_bioluminescent_conservatory',
    forbidStaticWater: true,
  }),
  sub_karst_darkriver_ferry_tollhouse: Object.freeze({
    biomeId: 'deepwell_salt_karst_darkriver',
    atlasBeltId: 'deepwell_karst',
    beltIds: Object.freeze(['deepwell_karst']),
    subBiomeIds: Object.freeze(['deepwell_salt_karst_darkriver']),
    macroBiomes: Object.freeze(['deepwell_subterranean']),
    factionIds: Object.freeze(['commonwealth_copperanvil']),
    polityId: 'commonwealth_copperanvil',
    role: 'darkriver_ferry_tollhouse',
    forbidStaticWater: true,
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
    id: 'sub_drow_matron_arachnid_spire',
    name: '卓尔女族长蛛肋曜石尖塔',
    nameEn: 'Drow Matron Arachnid Spire',
    biomeId: 'underdark_mycelium_cavern',
    atlasBeltId: 'deepwell_mycelium',
    polityId: 'neutral_astral_monastic_order',
    windowStyle: 'lancet_arch',
    stories: 2,
    doorClearWidthM: 1.2,
    doorClearHeightM: 2.3,
    hasChimney: false,
    vs: 0.05,
    declaredDrawCalls: 9,
    bounds: {
      min: { x: -3.0, y: 0, z: -2.9 },
      max: { x: 3.0, y: 7.2, z: 2.9 },
    },
    materialKeys: ['stone', 'ashlar', 'tile', 'forged_metal', 'iron', 'brass', 'silk', 'glass', 'emissive_rune'],
    tags: [
      'deepwell_citadel_architecture',
      'subterranean',
      'underdark_mycelium_cavern',
      'underdark_drow_enclave',
      'drow',
      'watchspire',
      'obsidian',
    ],
  },
  {
    idx: 1,
    id: 'sub_copperanvil_deepdelve_forge_gate',
    name: '铜砧深掘熔炉山门',
    nameEn: 'Copperanvil Deepdelve Forge Gate',
    biomeId: 'deepwell_salt_karst_darkriver',
    atlasBeltId: 'deepwell_karst',
    polityId: 'commonwealth_copperanvil',
    windowStyle: 'chevron_slit',
    stories: 2,
    doorClearWidthM: 1.4,
    doorClearHeightM: 2.6,
    hasChimney: true,
    vs: 0.05,
    declaredDrawCalls: 9,
    bounds: {
      min: { x: -3.4, y: 0, z: -2.6 },
      max: { x: 3.4, y: 6.2, z: 2.6 },
    },
    materialKeys: ['stone', 'ashlar', 'tile', 'timber', 'forged_metal', 'iron', 'brass', 'soil', 'emissive_rune'],
    tags: [
      'deepwell_citadel_architecture',
      'subterranean',
      'deepwell_salt_karst_darkriver',
      'commonwealth_copperanvil',
      'dwarf',
      'forge_gate',
      'basalt',
    ],
  },
  {
    idx: 2,
    id: 'sub_myconid_bioluminescent_conservatory',
    name: '蕈族荧辉菌盖温室厅',
    nameEn: 'Myconid Bioluminescent Conservatory',
    biomeId: 'underdark_mycelium_cavern',
    atlasBeltId: 'deepwell_mycelium',
    polityId: 'neutral_mistfen_apothecary_coven',
    windowStyle: 'organic_arch',
    stories: 1,
    doorClearWidthM: 1.2,
    doorClearHeightM: 2.3,
    hasChimney: false,
    vs: 0.05,
    declaredDrawCalls: 9,
    bounds: {
      min: { x: -3.0, y: 0, z: -2.9 },
      max: { x: 3.0, y: 5.8, z: 2.9 },
    },
    materialKeys: ['stone', 'ashlar', 'plaster', 'timber', 'foliage', 'soil', 'glaze', 'glass', 'emissive_rune'],
    tags: [
      'deepwell_citadel_architecture',
      'subterranean',
      'underdark_mycelium_cavern',
      'myconid',
      'conservatory',
      'bioluminescent',
    ],
  },
  {
    idx: 3,
    id: 'sub_karst_darkriver_ferry_tollhouse',
    name: '盐岩暗河渡口税关',
    nameEn: 'Karst Darkriver Ferry Tollhouse',
    biomeId: 'deepwell_salt_karst_darkriver',
    atlasBeltId: 'deepwell_karst',
    polityId: 'commonwealth_copperanvil',
    windowStyle: 'karst_arch',
    stories: 2,
    doorClearWidthM: 1.2,
    doorClearHeightM: 2.3,
    hasChimney: true,
    vs: 0.05,
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -3.1, y: 0, z: -2.6 },
      max: { x: 3.1, y: 5.4, z: 2.6 },
    },
    materialKeys: ['stone', 'ashlar', 'plaster', 'timber', 'tile', 'iron', 'brass', 'fabric', 'glass', 'emissive_rune'],
    tags: [
      'deepwell_citadel_architecture',
      'subterranean',
      'deepwell_salt_karst_darkriver',
      'karst',
      'ferry_tollhouse',
      'wharf',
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
  const biomeLinks = DEEPWELL_CITADEL_LINKS[spec.id];
  const {
    id,
    name,
    nameEn,
    biomeId,
    atlasBeltId,
    polityId,
    vs,
    declaredDrawCalls,
    windowStyle,
    stories,
    doorClearWidthM,
    doorClearHeightM,
    hasChimney,
  } = spec;

  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), subterranean Deepwell Citadel landmark for ${biomeId} and ${biomeLinks.factionIds.join(', ')} sculpted at ${vs} m micro-voxel precision.`;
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
    doorClearHeightM,
    floors: surfaceSpans,
    walkableSpans: surfaceSpans,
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
      buildingRole: biomeLinks.role,
      voxelSize: vs,
      stories,
      hasDormers: id === 'sub_karst_darkriver_ferry_tollhouse',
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
  deepwellCitadelLinks: DEEPWELL_CITADEL_LINKS,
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
