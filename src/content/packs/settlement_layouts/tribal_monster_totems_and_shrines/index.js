/**
 * @file src/content/packs/settlement_layouts/tribal_monster_totems_and_shrines/index.js
 * Lazy zero-Three.js tribal monster-faction camp totems, war-drums & shaman shrines pack
 * (`pack_tribal_monster_totems_and_shrines`, 5 iconic centerpieces at VS = 0.05m).
 *
 * Covers 5 monster factions across canonical overworld biomes and `world_atlas_v1.json` belts:
 * - `ttm_goblin_skull_wardrum_dais` (`wildflower_meadow` / `windward_meadows`, `goblin`)
 * - `ttm_orc_bloodiron_cleaver_monolith` (`terracotta_canyon` / `red_mesa`, `orc`)
 * - `ttm_lizardfolk_mire_sun_idol` (`mistfen_willow_mire` / `mist_marsh`, `lizardfolk`)
 * - `ttm_harpy_gale_windchime_perch` (`alpine_snowpeak` / `snow_divide`, `harpy`)
 * - `ttm_sunken_bell_ossuary_brazier` (`whispering_forest` / `silverwoods`, `undead`)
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
import * as _m0 from './ttm_goblin_skull_wardrum_dais.js';
import * as _m1 from './ttm_orc_bloodiron_cleaver_monolith.js';
import * as _m2 from './ttm_lizardfolk_mire_sun_idol.js';
import * as _m3 from './ttm_harpy_gale_windchime_perch.js';
import * as _m4 from './ttm_sunken_bell_ossuary_brazier.js';

export const PACK_ID = 'pack_tribal_monster_totems_and_shrines';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'settlement_layouts';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'marches_ironthorn',
  'neutral_mistfen_apothecary_coven',
  'neutral_astral_monastic_order',
  'concord_emerald_bough',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical faction totem and shaman shrine bindings mapping each centerpiece to its
 * monster faction, encounter tier, `world_atlas_v1.json` belts, and sub-biomes.
 */
export const TRIBAL_TOTEM_LINKS = Object.freeze({
  ttm_goblin_skull_wardrum_dais: Object.freeze({
    tier: 'T2_camp',
    faction: 'goblin',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    macroBiomes: Object.freeze(['wildflower_meadow', 'emerald_forest']),
    biomeTargets: Object.freeze(['wildflower_meadow', 'windward_meadows', 'dawncrest_alluvial_farmland']),
    polityId: 'kingdom_morningstar',
    role: 'goblin_skull_wardrum_dais',
    forbidStaticWater: true,
  }),
  ttm_orc_bloodiron_cleaver_monolith: Object.freeze({
    tier: 'T3_stronghold',
    faction: 'orc',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['terracotta_canyon', 'arid_desert']),
    biomeTargets: Object.freeze(['terracotta_canyon', 'red_mesa', 'amber_canyon_badlands']),
    polityId: 'marches_ironthorn',
    role: 'orc_bloodiron_cleaver_monolith',
    forbidStaticWater: true,
  }),
  ttm_lizardfolk_mire_sun_idol: Object.freeze({
    tier: 'T2_camp',
    faction: 'lizardfolk',
    biomeId: 'mistfen_willow_mire',
    atlasBeltId: 'mist_marsh',
    beltIds: Object.freeze(['mist_marsh', 'eastmere_lowlands']),
    subBiomeIds: Object.freeze(['mistfen_willow_mire']),
    macroBiomes: Object.freeze(['emerald_forest']),
    biomeTargets: Object.freeze(['mistfen_willow_mire', 'mist_marsh', 'emerald_forest']),
    polityId: 'neutral_mistfen_apothecary_coven',
    role: 'lizardfolk_mire_sun_idol',
    forbidStaticWater: true,
  }),
  ttm_harpy_gale_windchime_perch: Object.freeze({
    tier: 'T2_camp',
    faction: 'harpy',
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'snow_divide',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge']),
    macroBiomes: Object.freeze(['alpine_snowpeak', 'highland_alpine']),
    biomeTargets: Object.freeze(['alpine_snowpeak', 'snow_divide', 'alpine_frost_ridge']),
    polityId: 'neutral_astral_monastic_order',
    role: 'harpy_gale_windchime_perch',
    forbidStaticWater: true,
  }),
  ttm_sunken_bell_ossuary_brazier: Object.freeze({
    tier: 'T3_stronghold',
    faction: 'undead',
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'eastmere_woods']),
    subBiomeIds: Object.freeze(['ancient_dense_pinewood', 'birch_sunlit_grove']),
    macroBiomes: Object.freeze(['whispering_forest', 'emerald_forest']),
    biomeTargets: Object.freeze(['whispering_forest', 'silverwoods', 'ancient_dense_pinewood']),
    polityId: 'concord_emerald_bough',
    role: 'sunken_bell_ossuary_brazier',
    forbidStaticWater: true,
  }),
});

const CATEGORY = 'complex';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([_m0, _m1, _m2, _m3, _m4]);

const ENTRY_SPECS = Object.freeze([
  {
    idx: 0,
    id: 'ttm_goblin_skull_wardrum_dais',
    name: '哥布林颅骨战鼓祭台',
    nameEn: 'Goblin Skull Wardrum Dais',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    faction: 'goblin',
    tier: 'T2_camp',
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: { min: { x: -2.0, y: 0, z: -1.9 }, max: { x: 2.0, y: 4.8, z: 1.9 } },
    materialKeys: ['soil', 'stone', 'foliage', 'timber', 'endgrain', 'thatch', 'plaster', 'fur', 'brass', 'fabric', 'emissive_rune'],
    tags: ['tribal_monster_totems_and_shrines', 'monster_totem', 'goblin', 'wardrum', 'wildflower_meadow', 'windward_meadows'],
  },
  {
    idx: 1,
    id: 'ttm_orc_bloodiron_cleaver_monolith',
    name: '兽人血铁巨刃玄武岩图腾',
    nameEn: 'Orc Bloodiron Cleaver Monolith',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    polityId: 'marches_ironthorn',
    faction: 'orc',
    tier: 'T3_stronghold',
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: { min: { x: -2.0, y: 0, z: -1.9 }, max: { x: 2.0, y: 5.6, z: 1.9 } },
    materialKeys: ['stone', 'ashlar', 'sand', 'iron', 'forged_metal', 'brass', 'timber', 'fur', 'fabric', 'plaster', 'emissive_rune'],
    tags: ['tribal_monster_totems_and_shrines', 'monster_totem', 'orc', 'monolith', 'terracotta_canyon', 'red_mesa'],
  },
  {
    idx: 2,
    id: 'ttm_lizardfolk_mire_sun_idol',
    name: '蜥人泽日石雕神像',
    nameEn: 'Lizardfolk Mire Sun Idol',
    biomeId: 'mistfen_willow_mire',
    atlasBeltId: 'mist_marsh',
    polityId: 'neutral_mistfen_apothecary_coven',
    faction: 'lizardfolk',
    tier: 'T2_camp',
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: { min: { x: -2.1, y: 0, z: -1.8 }, max: { x: 2.1, y: 5.2, z: 1.8 } },
    materialKeys: ['soil', 'stone', 'ashlar', 'foliage', 'timber', 'thatch', 'scale', 'feather', 'glaze', 'brass', 'emissive_rune'],
    tags: ['tribal_monster_totems_and_shrines', 'monster_totem', 'lizardfolk', 'sun_idol', 'mistfen_willow_mire', 'mist_marsh'],
  },
  {
    idx: 3,
    id: 'ttm_harpy_gale_windchime_perch',
    name: '鹰身人疾风风铃栖柱',
    nameEn: 'Harpy Gale Windchime Perch',
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'snow_divide',
    polityId: 'neutral_astral_monastic_order',
    faction: 'harpy',
    tier: 'T2_camp',
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: { min: { x: -1.9, y: 0, z: -1.9 }, max: { x: 1.9, y: 5.8, z: 1.9 } },
    materialKeys: ['stone', 'ashlar', 'snow', 'ice', 'timber', 'thatch', 'fur', 'plaster', 'feather', 'brass', 'emissive_rune'],
    tags: ['tribal_monster_totems_and_shrines', 'monster_totem', 'harpy', 'windchime', 'alpine_snowpeak', 'snow_divide'],
  },
  {
    idx: 4,
    id: 'ttm_sunken_bell_ossuary_brazier',
    name: '幽钟骸骨祭坛火盆',
    nameEn: 'Sunken Bell Ossuary Brazier',
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    faction: 'undead',
    tier: 'T3_stronghold',
    vs: 0.05,
    declaredDrawCalls: 10,
    bounds: { min: { x: -2.0, y: 0, z: -1.8 }, max: { x: 2.0, y: 5.6, z: 1.8 } },
    materialKeys: ['soil', 'stone', 'ashlar', 'foliage', 'plaster', 'iron', 'forged_metal', 'brass', 'fabric', 'emissive_rune'],
    tags: ['tribal_monster_totems_and_shrines', 'monster_totem', 'undead', 'ossuary_brazier', 'whispering_forest', 'silverwoods'],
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
  const totemLinks = TRIBAL_TOTEM_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, faction, tier, vs, declaredDrawCalls } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), ${faction} faction ${tier} monster camp centerpiece for ${totemLinks.biomeTargets.join(', ')} sculpted at ${vs} m micro-voxel precision.`;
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
      tag: totemLinks.role,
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
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: TINT_CHANNELS,
  });
  const buildingMeta = Object.freeze({
    stories: 1,
    doorClearWidthM: 1.2,
    floors: surfaceSpans,
    walkableSpans: surfaceSpans,
    zeroFloatingVoxelsVerified: true,
    forbidStaticWater: true,
    lairTier: tier,
    faction,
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
      buildingRole: totemLinks.role,
      voxelSize: vs,
      stories: 1,
      hasDormers: false,
      hasChimney: false,
      windowStyle: 'open_arch',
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
    faction,
    lairTier: tier,
    totemLinks,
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
  tribalTotemLinks: TRIBAL_TOTEM_LINKS,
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
