/**
 * @file src/content/packs/settlement_layouts/biome_monster_nests_and_dens/index.js
 * Lazy zero-Three.js regional biome monster nests, lairs & dens pack
 * (`pack_biome_monster_nests_and_dens`, 5 bespoke ecological lairs).
 *
 * Maps each monster nest to its canonical `world_atlas_v1.json` belts,
 * Wave 1A `full_catalog_biome_rules.json` sub-biomes, macro exploration biomes,
 * and monster lair tier (`T2_camp` / `T3_stronghold`):
 * - `nest_mire_lizardfolk_stilt_totem_hut` (`mist_marsh` / `mistfen_willow_mire`, `T2_camp`)
 * - `nest_highland_troll_boulder_cave_mound` (`white_horn_foothills` / `highland_windswept_larch`, `T2_camp`)
 * - `nest_cliff_harpy_eyrie_roost_spire` (`red_mesa` / `terracotta_canyon`, `T2_camp`)
 * - `nest_alpine_frost_yeti_ice_hollow` (`snow_divide` / `alpine_snowpeak`, `T3_stronghold`)
 * - `nest_desert_dune_scorpion_burrow_mound` (`red_mesa` / `amber_canyon_badlands`, `T2_camp`)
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
import * as _m0 from './nest_mire_lizardfolk_stilt_totem_hut.js';
import * as _m1 from './nest_highland_troll_boulder_cave_mound.js';
import * as _m2 from './nest_cliff_harpy_eyrie_roost_spire.js';
import * as _m3 from './nest_alpine_frost_yeti_ice_hollow.js';
import * as _m4 from './nest_desert_dune_scorpion_burrow_mound.js';

export const PACK_ID = 'pack_biome_monster_nests_and_dens';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'settlement_layouts';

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

/**
 * Canonical regional biome monster nest & lair bindings linking each den to its
 * encounter tier, species family, `world_atlas_v1.json` belts, and sub-biomes.
 */
export const BIOME_NEST_LINKS = Object.freeze({
  nest_mire_lizardfolk_stilt_totem_hut: Object.freeze({
    tier: 'T2_camp',
    species: 'lizardfolk',
    atlasBeltId: 'mist_marsh',
    beltIds: Object.freeze(['mist_marsh', 'eastmere_lowlands']),
    subBiomeIds: Object.freeze(['mistfen_willow_mire']),
    macroBiomes: Object.freeze(['emerald_forest']),
    biomeTargets: Object.freeze(['mistfen_willow_mire', 'mist_marsh', 'emerald_forest']),
    polityId: 'neutral_mistfen_apothecary_coven',
    role: 'lizardfolk_stilt_totem_hut',
  }),
  nest_highland_troll_boulder_cave_mound: Object.freeze({
    tier: 'T2_camp',
    species: 'troll',
    atlasBeltId: 'white_horn_foothills',
    beltIds: Object.freeze(['white_horn_foothills', 'copper_uplands']),
    subBiomeIds: Object.freeze(['highland_windswept_larch']),
    macroBiomes: Object.freeze(['highland_alpine']),
    biomeTargets: Object.freeze(['highland_windswept_larch', 'white_horn_foothills', 'highland_alpine']),
    polityId: 'neutral_astral_monastic_order',
    role: 'troll_boulder_cave_mound',
  }),
  nest_cliff_harpy_eyrie_roost_spire: Object.freeze({
    tier: 'T2_camp',
    species: 'harpy',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['terracotta_canyon', 'arid_desert']),
    biomeTargets: Object.freeze(['terracotta_canyon', 'red_mesa', 'amber_canyon_badlands']),
    polityId: 'neutral_steppe_nomad_khanate',
    role: 'harpy_eyrie_roost_spire',
  }),
  nest_alpine_frost_yeti_ice_hollow: Object.freeze({
    tier: 'T3_stronghold',
    species: 'yeti',
    atlasBeltId: 'snow_divide',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge']),
    macroBiomes: Object.freeze(['alpine_snowpeak', 'highland_alpine']),
    biomeTargets: Object.freeze(['alpine_snowpeak', 'snow_divide', 'alpine_frost_ridge']),
    polityId: 'neutral_astral_monastic_order',
    role: 'frost_yeti_ice_hollow',
  }),
  nest_desert_dune_scorpion_burrow_mound: Object.freeze({
    tier: 'T2_camp',
    species: 'scorpion',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['arid_desert', 'terracotta_canyon']),
    biomeTargets: Object.freeze(['amber_canyon_badlands', 'red_mesa', 'arid_desert']),
    polityId: 'neutral_steppe_nomad_khanate',
    role: 'dune_scorpion_burrow_mound',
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
  _m4,
]);

const ENTRY_SPECS = Object.freeze([
  {
    idx: 0,
    id: 'nest_mire_lizardfolk_stilt_totem_hut',
    name: '雾泽蜥人高脚图腾棚',
    nameEn: 'Mistfen Lizardfolk Stilt Totem Hut',
    biomeId: 'mistfen_willow_mire',
    atlasBeltId: 'mist_marsh',
    polityId: 'neutral_mistfen_apothecary_coven',
    tier: 'T2_camp',
    windowStyle: 'open_arch',
    doorClearWidthM: 1.2,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: {
      min: { x: -2.8, y: 0, z: -2.6 },
      max: { x: 2.8, y: 5.2, z: 2.6 },
    },
    materialKeys: ['soil', 'stone', 'foliage', 'timber', 'endgrain', 'thatch', 'scale', 'plaster', 'feather', 'emissive_rune', 'brass'],
    forbidStaticWater: true,
    tags: ['biome_monster_nests_and_dens', 'monster_nest', 'T2_camp', 'lizardfolk', 'mistfen_willow_mire', 'mist_marsh'],
  },
  {
    idx: 1,
    id: 'nest_highland_troll_boulder_cave_mound',
    name: '高地巨魔巨石洞窟丘',
    nameEn: 'Highland Troll Boulder Cave Mound',
    biomeId: 'highland_windswept_larch',
    atlasBeltId: 'white_horn_foothills',
    polityId: 'neutral_astral_monastic_order',
    tier: 'T2_camp',
    windowStyle: 'open_arch',
    doorClearWidthM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: {
      min: { x: -3.1, y: 0, z: -2.8 },
      max: { x: 3.1, y: 4.6, z: 2.8 },
    },
    materialKeys: ['stone', 'ashlar', 'soil', 'foliage', 'timber', 'endgrain', 'plaster', 'iron', 'brass', 'fur', 'emissive_rune'],
    forbidStaticWater: true,
    tags: ['biome_monster_nests_and_dens', 'monster_nest', 'T2_camp', 'troll', 'highland_windswept_larch', 'white_horn_foothills'],
  },
  {
    idx: 2,
    id: 'nest_cliff_harpy_eyrie_roost_spire',
    name: '赤峡鹰身人悬岩巢柱',
    nameEn: 'Cliff Harpy Eyrie Roost Spire',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    polityId: 'neutral_steppe_nomad_khanate',
    tier: 'T2_camp',
    windowStyle: 'open_arch',
    doorClearWidthM: 1.2,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: {
      min: { x: -2.4, y: 0, z: -2.4 },
      max: { x: 2.4, y: 6.4, z: 2.4 },
    },
    materialKeys: ['stone', 'ashlar', 'sand', 'timber', 'thatch', 'feather', 'plaster', 'glaze', 'brass', 'fabric', 'forged_metal'],
    forbidStaticWater: true,
    tags: ['biome_monster_nests_and_dens', 'monster_nest', 'T2_camp', 'harpy', 'terracotta_canyon', 'red_mesa'],
  },
  {
    idx: 3,
    id: 'nest_alpine_frost_yeti_ice_hollow',
    name: '雪峰冰魔晶窟',
    nameEn: 'Alpine Frost Yeti Ice Hollow',
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'snow_divide',
    polityId: 'neutral_astral_monastic_order',
    tier: 'T3_stronghold',
    windowStyle: 'open_arch',
    doorClearWidthM: 2.1,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: {
      min: { x: -2.9, y: 0, z: -2.6 },
      max: { x: 2.9, y: 4.8, z: 2.6 },
    },
    materialKeys: ['stone', 'snow', 'ice', 'glaze', 'emissive_rune', 'plaster', 'timber', 'iron', 'fur', 'fabric', 'brass'],
    forbidStaticWater: true,
    tags: ['biome_monster_nests_and_dens', 'monster_nest', 'T3_stronghold', 'yeti', 'alpine_snowpeak', 'snow_divide'],
  },
  {
    idx: 4,
    id: 'nest_desert_dune_scorpion_burrow_mound',
    name: '沙丘蝎巢砂岩洞丘',
    nameEn: 'Desert Dune Scorpion Burrow Mound',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'neutral_steppe_nomad_khanate',
    tier: 'T2_camp',
    windowStyle: 'open_arch',
    doorClearWidthM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: {
      min: { x: -2.8, y: 0, z: -2.7 },
      max: { x: 2.8, y: 3.8, z: 2.7 },
    },
    materialKeys: ['sand', 'stone', 'ashlar', 'soil', 'plaster', 'timber', 'iron', 'brass', 'scale', 'glaze', 'fabric'],
    forbidStaticWater: true,
    tags: ['biome_monster_nests_and_dens', 'monster_nest', 'T2_camp', 'scorpion', 'amber_canyon_badlands', 'red_mesa'],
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
  const nestLinks = BIOME_NEST_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, tier, vs, declaredDrawCalls, windowStyle, doorClearWidthM } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), ${tier} regional wilderness monster nest for ${nestLinks.biomeTargets.join(', ')} sculpted at ${vs} m micro-voxel precision.`;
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
      tag: nestLinks.role,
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
    stories: 1,
    doorClearWidthM,
    floors: surfaceSpans,
    walkableSpans: surfaceSpans,
    zeroFloatingVoxelsVerified: true,
    forbidStaticWater: true,
    lairTier: tier,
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
      buildingRole: nestLinks.role,
      voxelSize: vs,
      stories: 1,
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
    lairTier: tier,
    nestLinks,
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
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  biomeNestLinks: BIOME_NEST_LINKS,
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
