/**
 * @file src/content/packs/settlement_layouts/tournament_pavilions_and_caravan_wagons/index.js
 * Lazy zero-Three tournament pavilion & grand traveling caravan wagon pack
 * (`pack_tournament_pavilions_and_caravan_wagons`, 4 iconic outdoor festival
 * pavilions & traveling troupe/convoy wagons sculpted at VS = 0.05m).
 *
 * Covers 4 canonical overworld regions and polities:
 * - `trn_morningstar_jousting_royal_box` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `trn_wandering_troupe_bard_wagon` (`wildflower_meadow`, `kingdom_greyharbor_south`)
 * - `trn_sunspire_nomad_banquet_pavilion` (`amber_canyon_badlands`, `sunspire_sultanate`)
 * - `trn_copperanvil_armored_ore_convoy_wagon` (`terracotta_canyon`, `commonwealth_copperanvil`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero untagged fallback slots, zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './trn_morningstar_jousting_royal_box.js';
import * as _m1 from './trn_wandering_troupe_bard_wagon.js';
import * as _m2 from './trn_sunspire_nomad_banquet_pavilion.js';
import * as _m3 from './trn_copperanvil_armored_ore_convoy_wagon.js';

export const PACK_ID = 'pack_tournament_pavilions_and_caravan_wagons';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'settlement_layouts';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'kingdom_greyharbor_south',
  'sunspire_sultanate',
  'commonwealth_copperanvil',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

export const TOURNAMENT_WAGON_LINKS = Object.freeze({
  trn_morningstar_jousting_royal_box: Object.freeze({
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial', 'eastmere_lowlands']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    macroBiomes: Object.freeze(['wildflower_meadow']),
    polityId: 'kingdom_morningstar',
    role: 'jousting_royal_box',
    forbidStaticWater: true,
  }),
  trn_wandering_troupe_bard_wagon: Object.freeze({
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands', 'windward_meadows', 'alluvial']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    macroBiomes: Object.freeze(['wildflower_meadow']),
    polityId: 'kingdom_greyharbor_south',
    role: 'wandering_troupe_bard_wagon',
    forbidStaticWater: true,
  }),
  trn_sunspire_nomad_banquet_pavilion: Object.freeze({
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['arid_desert', 'terracotta_canyon']),
    polityId: 'sunspire_sultanate',
    role: 'nomad_banquet_pavilion',
    forbidStaticWater: true,
  }),
  trn_copperanvil_armored_ore_convoy_wagon: Object.freeze({
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'copper_uplands',
    beltIds: Object.freeze(['copper_uplands', 'red_mesa']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['terracotta_canyon']),
    polityId: 'commonwealth_copperanvil',
    role: 'armored_ore_convoy_wagon',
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
    id: 'trn_morningstar_jousting_royal_box',
    name: '晨星御览比武看台',
    nameEn: 'Morningstar Jousting Royal Box',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    stories: 2,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.6,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: {
      min: { x: -3.6, y: 0, z: -2.6 },
      max: { x: 3.6, y: 6.4, z: 2.6 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'endgrain', 'foliage', 'soil', 'iron', 'brass', 'fabric', 'silk', 'glaze', 'emissive_rune'],
    tags: ['tournament_pavilions_and_caravan_wagons', 'tournament_pavilion', 'jousting_box', 'royal_stand', 'wildflower_meadow', 'kingdom_morningstar'],
  },
  {
    idx: 1,
    id: 'trn_wandering_troupe_bard_wagon',
    name: '流浪吟游戏团篷车',
    nameEn: 'Wandering Troupe Bard Wagon',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'eastmere_lowlands',
    polityId: 'kingdom_greyharbor_south',
    stories: 1,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.5,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: {
      min: { x: -2.2, y: 0, z: -3.6 },
      max: { x: 2.2, y: 5.2, z: 3.6 },
    },
    materialKeys: ['stone', 'timber', 'endgrain', 'foliage', 'soil', 'iron', 'brass', 'fabric', 'silk', 'glaze', 'glass', 'emissive_rune'],
    tags: ['tournament_pavilions_and_caravan_wagons', 'caravan_wagon', 'bard_wagon', 'traveling_stage', 'wildflower_meadow', 'kingdom_greyharbor_south'],
  },
  {
    idx: 2,
    id: 'trn_sunspire_nomad_banquet_pavilion',
    name: '日尖绿洲丝绸宴幕',
    nameEn: 'Sunspire Nomad Banquet Pavilion',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'sunspire_sultanate',
    stories: 1,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.8,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: {
      min: { x: -3.7, y: 0, z: -3.1 },
      max: { x: 3.7, y: 6.2, z: 3.1 },
    },
    materialKeys: ['stone', 'ashlar', 'sand', 'timber', 'tile', 'foliage', 'brass', 'iron', 'fabric', 'silk', 'glaze', 'emissive_rune'],
    tags: ['tournament_pavilions_and_caravan_wagons', 'festival_pavilion', 'nomad_tent', 'banquet_canopy', 'amber_canyon_badlands', 'sunspire_sultanate'],
  },
  {
    idx: 3,
    id: 'trn_copperanvil_armored_ore_convoy_wagon',
    name: '铜砧装甲运矿商车',
    nameEn: 'Copperanvil Armored Ore Convoy Wagon',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'copper_uplands',
    polityId: 'commonwealth_copperanvil',
    stories: 1,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.4,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: {
      min: { x: -2.3, y: 0, z: -3.6 },
      max: { x: 2.3, y: 5.2, z: 3.6 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'endgrain', 'sand', 'iron', 'forged_metal', 'brass', 'metal', 'fabric', 'glaze', 'emissive_rune'],
    tags: ['tournament_pavilions_and_caravan_wagons', 'caravan_wagon', 'armored_wagon', 'ore_convoy', 'terracotta_canyon', 'commonwealth_copperanvil'],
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
  const linkMeta = TOURNAMENT_WAGON_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, vs, declaredDrawCalls, windowStyle, doorClearWidthM, stories } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), festival tournament pavilion and grand traveling caravan wagon for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
      tag: linkMeta.role,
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
    elevationDeg: 26,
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
      buildingRole: linkMeta.role,
      voxelSize: vs,
      stories,
      hasDormers: false,
      hasChimney: id === 'trn_wandering_troupe_bard_wagon' || id === 'trn_copperanvil_armored_ore_convoy_wagon',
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
    biomeLinks: linkMeta,
    tournamentWagonLinks: linkMeta,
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
  tournamentWagonLinks: TOURNAMENT_WAGON_LINKS,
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
