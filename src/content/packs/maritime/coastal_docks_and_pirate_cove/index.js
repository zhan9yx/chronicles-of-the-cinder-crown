/**
 * @file src/content/packs/maritime/coastal_docks_and_pirate_cove/index.js
 * Lazy zero-Three.js coastal pier kit and Black Sail pirate cove asset pack
 * (`pack_coastal_docks_and_pirate_cove`, 4 modular maritime structures).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  ArchitecturalBuildingBase,
  BiomeAndLandformBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './reg_mar_modular_fishing_pier_bay.js';
import * as _m1 from './reg_mar_harbor_crane_wharf_head.js';
import * as _m2 from './reg_mar_blacksail_pirate_cove_dockhouse.js';
import * as _m3 from './reg_mar_smuggler_sea_cave_landing.js';

export const PACK_ID = 'pack_coastal_docks_and_pirate_cove';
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
  'BiomeAndLandformBase',
]);

export const REGIONAL_BIOME_LINKS = Object.freeze({
  primaryBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor']),
  secondaryBiomes: Object.freeze(['coastal_saltmarsh', 'tidal_reef_bay']),
  byEntryId: Object.freeze({
    reg_mar_modular_fishing_pier_bay: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor']),
    reg_mar_harbor_crane_wharf_head: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor']),
    reg_mar_blacksail_pirate_cove_dockhouse: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor']),
    reg_mar_smuggler_sea_cave_landing: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor']),
  }),
});

const CATEGORY = 'complex';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    mod: _m0,
    id: 'reg_mar_modular_fishing_pier_bay',
    name: '模块化海岸渔港栈桥段',
    nameEn: 'Modular Coastal Fishing Pier Bay',
    baseClass: 'BiomeAndLandformBase',
    buildingRole: 'pier_bay',
    vs: 0.04,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.02, y: 0, z: -1.74 }),
      max: Object.freeze({ x: 3.02, y: 2.8, z: 1.74 }),
    }),
    materialKeys: Object.freeze(['timber', 'endgrain', 'iron', 'brass', 'thatch', 'foliage', 'sand', 'glass', 'emissive_rune', 'soil']),
    tags: Object.freeze(['coastal_docks_and_pirate_cove', 'modular_pier', 'coastal_harbor', 'coastal_saltmarsh_harbor', 'maritime']),
    buildingMeta: Object.freeze({
      stories: 1,
      // Open-air modular fishing pier walkway width
      doorClearWidthM: 3.0,
      floors: Object.freeze([
        Object.freeze({ id: 'pier_plank_deck', y: 1.2, xMin: -3.0, xMax: 3.0, zMin: -1.56, zMax: 1.56 }),
      ]),
      zeroFloatingVoxelsVerified: true,
    }),
  }),
  Object.freeze({
    mod: _m1,
    id: 'reg_mar_harbor_crane_wharf_head',
    name: '石砌驳岸码头与回转木吊机',
    nameEn: 'Harbor Crane Wharf Head',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'harbor_crane_wharf',
    vs: 0.05,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.35, y: 0, z: -3.05 }),
      max: Object.freeze({ x: 3.35, y: 7.45, z: 3.05 }),
    }),
    materialKeys: Object.freeze(['stone', 'ashlar', 'timber', 'endgrain', 'iron', 'forged_metal', 'brass', 'thatch', 'fabric', 'foliage', 'sand', 'emissive_rune']),
    tags: Object.freeze(['coastal_docks_and_pirate_cove', 'wharf_head', 'harbor_crane', 'coastal_harbor', 'coastal_saltmarsh_harbor', 'maritime']),
    buildingMeta: Object.freeze({
      stories: 1,
      // Open-air stone wharf deck clearance around crane pedestal
      doorClearWidthM: 2.0,
      floors: Object.freeze([
        Object.freeze({ id: 'wharf_coping_deck', y: 1.65, xMin: -3.2, xMax: 3.2, zMin: -2.8, zMax: 2.8 }),
      ]),
      zeroFloatingVoxelsVerified: true,
    }),
  }),
  Object.freeze({
    mod: _m2,
    id: 'reg_mar_blacksail_pirate_cove_dockhouse',
    name: '黑帆海盗湾双层走私栈屋',
    nameEn: 'Black Sail Pirate Cove Dockhouse',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'pirate_dockhouse',
    vs: 0.0625,
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.125, y: 0, z: -3.125 }),
      max: Object.freeze({ x: 4.125, y: 6.8125, z: 3.125 }),
    }),
    materialKeys: Object.freeze(['timber', 'endgrain', 'tile', 'stone', 'ashlar', 'iron', 'brass', 'fabric', 'thatch', 'foliage', 'glass', 'emissive_rune']),
    tags: Object.freeze(['coastal_docks_and_pirate_cove', 'black_sail', 'pirate_cove', 'coastal_harbor', 'coastal_saltmarsh_harbor', 'maritime']),
    buildingMeta: Object.freeze({
      stories: 2,
      // Recessed front doorway DR_X0=70..DR_X1=88 (19 vox at 0.0625m)
      doorClearWidthM: 1.1875,
      floors: Object.freeze([
        Object.freeze({ id: 'main_deck', y: 1.1875, xMin: -3.5, xMax: 3.5, zMin: -2.5, zMax: 2.8 }),
        Object.freeze({ id: 'loft_floor', y: 3.8125, xMin: -3.0, xMax: 3.2, zMin: -2.3, zMax: 1.4 }),
      ]),
      zeroFloatingVoxelsVerified: true,
    }),
  }),
  Object.freeze({
    mod: _m3,
    id: 'reg_mar_smuggler_sea_cave_landing',
    name: '走私者海蚀洞隐蔽栈台',
    nameEn: 'Smuggler Sea Cave Landing',
    baseClass: 'BiomeAndLandformBase',
    buildingRole: 'smuggler_landing',
    vs: 0.04,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.1, y: 0, z: -2.46 }),
      max: Object.freeze({ x: 3.1, y: 3.6, z: 2.46 }),
    }),
    materialKeys: Object.freeze(['stone', 'ashlar', 'timber', 'endgrain', 'iron', 'brass', 'fabric', 'thatch', 'foliage', 'sand', 'glaze', 'emissive_rune']),
    tags: Object.freeze(['coastal_docks_and_pirate_cove', 'sea_cave', 'smuggler_landing', 'coastal_harbor', 'coastal_saltmarsh_harbor', 'maritime']),
    buildingMeta: Object.freeze({
      stories: 1,
      // Open-air smuggler timber jetty landing
      doorClearWidthM: 2.0,
      floors: Object.freeze([
        Object.freeze({ id: 'jetty_landing_deck', y: 0.64, xMin: -1.2, xMax: 3.0, zMin: -0.7, zMax: 2.4 }),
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

function normalizeEntry(spec) {
  const { mod, id, name, nameEn, vs, baseClass, buildingRole, bounds, materialKeys, tags, buildingMeta } = spec;
  const rawBuild = mod.buildVisual ?? mod.build;
  const heightM = Math.max(0.25, bounds.max.y - bounds.min.y);
  const lore = `${name} (${nameEn}), sculpted coastal maritime structure at ${vs} m micro-voxel precision.`;
  const cap = ASSET_BUDGETS[CATEGORY];

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: buildingRole,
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
    const handle = rawBuild(id, innerCtx);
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
    return buildVisual(ctx);
  }

  function createInstance() {
    if (baseClass === 'ArchitecturalBuildingBase') {
      return new ArchitecturalBuildingBase({
        id,
        name,
        nameEn,
        lore,
        icon: iconRecipe.recipeId,
        tags: [...tags],
        buildingRole,
        voxelSize: vs,
        stories: id === 'reg_mar_blacksail_pirate_cove_dockhouse' ? 2 : 1,
        hasDormers: false,
        hasChimney: id === 'reg_mar_blacksail_pirate_cove_dockhouse',
        windowStyle: 'mullioned',
      });
    }
    return new BiomeAndLandformBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      biomeKey: 'coastal_saltmarsh_harbor',
      elevationRange: [0, heightM],
      moistureRange: [0.55, 0.95],
      temperatureRange: [0.45, 0.8],
      weatherPreference: 'maritime_breezy',
      ambientMood: id === 'reg_mar_smuggler_sea_cave_landing' ? 'tense' : 'explore',
      floraTypes: ['kelp', 'seareed'],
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
    baseClass,
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    tags,
    biomeLinks: REGIONAL_BIOME_LINKS.byEntryId[id],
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
  });
}

export const ENTRIES = Object.freeze(ENTRY_SPECS.map(normalizeEntry));
export const entries = ENTRIES;

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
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
        registry.registerBiome(inst);
      }
      count += 1;
    }
    return count;
  },
  dispose() {},
});

export default pack;
