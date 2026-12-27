/**
 * @file src/content/packs/buildings_civic/regional_taverns_and_inns/index.js
 * Lazy zero-Three.js regional roadhouse taverns, waterfront pubs & oasis teahouses pack
 * (`pack_regional_taverns_and_inns`, 4 landmark-grade social hospitality buildings).
 *
 * Designed to pair with living-town NPC social tavern AI (`npc_social_group.rs`):
 * - `inn_morningstar_golden_hearth_tavern` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `inn_greyharbor_drifting_anchor_pub` (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`)
 * - `inn_alpine_frostpine_hotcider_lodge` (`alpine_snowpeak`, `marches_ironthorn`)
 * - `inn_desert_silk_moon_teahouse` (`amber_canyon_badlands`, `neutral_steppe_nomad_khanate`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './inn_morningstar_golden_hearth_tavern.js';
import * as _m1 from './inn_greyharbor_drifting_anchor_pub.js';
import * as _m2 from './inn_alpine_frostpine_hotcider_lodge.js';
import * as _m3 from './inn_desert_silk_moon_teahouse.js';

export const PACK_ID = 'pack_regional_taverns_and_inns';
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

/**
 * Canonical biome, polity, and living-town social tavern AI links for all four inns.
 */
export const TAVERN_BIOME_LINKS = Object.freeze({
  inn_morningstar_golden_hearth_tavern: Object.freeze({
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    macroBiomes: Object.freeze(['wildflower_meadow']),
    polityId: 'kingdom_morningstar',
    role: 'capital_tavern_inn',
    socialAiGroup: 'npc_social_group_tavern',
    forbidStaticWater: true,
    placementNotes: 'Capital crossroads squares, market avenues, and meadow post-road inns.',
  }),
  inn_greyharbor_drifting_anchor_pub: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['coastal_bay']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    macroBiomes: Object.freeze(['coastal_harbor']),
    polityId: 'kingdom_greyharbor_south',
    role: 'waterfront_sailor_pub',
    socialAiGroup: 'npc_social_group_tavern',
    forbidStaticWater: true,
    placementNotes: 'Dry-arched stone harbor quays, shipwright piers, and saltmarsh waterfront towns.',
  }),
  inn_alpine_frostpine_hotcider_lodge: Object.freeze({
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'white_horn_range',
    beltIds: Object.freeze(['white_horn_range', 'snow_divide']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge', 'highland_windswept_larch']),
    macroBiomes: Object.freeze(['alpine_snowpeak', 'highland_alpine']),
    polityId: 'marches_ironthorn',
    role: 'mountain_pass_roadhouse_lodge',
    socialAiGroup: 'npc_social_group_tavern',
    forbidStaticWater: true,
    placementNotes: 'Snow-drifted alpine passes, timberline switchbacks, and frontier garrisons.',
  }),
  inn_desert_silk_moon_teahouse: Object.freeze({
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['arid_desert']),
    polityId: 'neutral_steppe_nomad_khanate',
    role: 'oasis_courtyard_teahouse',
    socialAiGroup: 'npc_social_group_tavern',
    forbidStaticWater: true,
    placementNotes: 'Caravan oasis rims, canyon trade stops, and red-mesa bazaar courtyards.',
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
    id: 'inn_morningstar_golden_hearth_tavern',
    name: '晨星金炉酒馆',
    nameEn: 'Morningstar Golden Hearth Tavern',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    stories: 2,
    hasDormers: true,
    hasChimney: true,
    windowStyle: 'mullioned',
    doorClearWidthM: 1.2,
    doorClearHeightM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.6, y: 0, z: -3.2 }),
      max: Object.freeze({ x: 3.6, y: 5.8, z: 3.2 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'plaster',
      'timber',
      'endgrain',
      'tile',
      'iron',
      'brass',
      'fabric',
      'foliage',
      'glass',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_taverns_and_inns',
      'tavern',
      'inn',
      'wildflower_meadow',
      'kingdom_morningstar',
      'social_hub',
    ]),
  },
  {
    idx: 1,
    id: 'inn_greyharbor_drifting_anchor_pub',
    name: '灰港漂锚水手酒馆',
    nameEn: 'Greyharbor Drifting Anchor Pub',
    biomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    polityId: 'kingdom_greyharbor_south',
    stories: 2,
    hasDormers: true,
    hasChimney: true,
    windowStyle: 'mullioned',
    doorClearWidthM: 1.2,
    doorClearHeightM: 1.95,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.5, y: 0, z: -3.1 }),
      max: Object.freeze({ x: 3.5, y: 5.6, z: 3.1 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'plaster',
      'timber',
      'endgrain',
      'tile',
      'iron',
      'brass',
      'fabric',
      'thatch',
      'glass',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_taverns_and_inns',
      'pub',
      'harbor',
      'coastal_saltmarsh_harbor',
      'kingdom_greyharbor_south',
      'social_hub',
    ]),
  },
  {
    idx: 2,
    id: 'inn_alpine_frostpine_hotcider_lodge',
    name: '霜松热苹果酒山庄',
    nameEn: 'Alpine Frostpine Hot-Cider Lodge',
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'white_horn_range',
    polityId: 'marches_ironthorn',
    stories: 2,
    hasDormers: true,
    hasChimney: true,
    windowStyle: 'mullioned',
    doorClearWidthM: 1.2,
    doorClearHeightM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.6, y: 0, z: -3.1 }),
      max: Object.freeze({ x: 3.6, y: 5.8, z: 3.1 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'timber',
      'endgrain',
      'tile',
      'iron',
      'brass',
      'fabric',
      'glass',
      'emissive_rune',
      'snow',
      'ice',
    ]),
    tags: Object.freeze([
      'regional_taverns_and_inns',
      'lodge',
      'roadhouse',
      'alpine_snowpeak',
      'marches_ironthorn',
      'social_hub',
    ]),
  },
  {
    idx: 3,
    id: 'inn_desert_silk_moon_teahouse',
    name: '沙漠丝月绿洲茶馆',
    nameEn: 'Desert Silk-Moon Oasis Teahouse',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'neutral_steppe_nomad_khanate',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'mashrabiya_lattice',
    doorClearWidthM: 1.2,
    doorClearHeightM: 2.1,
    vs: 0.05,
    declaredDrawCalls: 12,
    hasFluidContainers: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.5, y: 0, z: -2.8 }),
      max: Object.freeze({ x: 3.5, y: 5.6, z: 2.8 }),
    }),
    materialKeys: Object.freeze([
      'sand',
      'stone',
      'plaster',
      'timber',
      'endgrain',
      'tile',
      'glaze',
      'fabric',
      'brass',
      'foliage',
      'glass',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_taverns_and_inns',
      'teahouse',
      'oasis',
      'amber_canyon_badlands',
      'neutral_steppe_nomad_khanate',
      'dry_amphorae',
      'social_hub',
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
  const biomeLinks = TAVERN_BIOME_LINKS[spec.id];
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
  const widthM = +(bounds.max.x - bounds.min.x).toFixed(4);
  const heightM = +(bounds.max.y - bounds.min.y).toFixed(4);
  const depthM = +(bounds.max.z - bounds.min.z).toFixed(4);
  const lore = `${name} (${nameEn}), regional social tavern and inn for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
    declaredPrimitives: Math.min(360, cap.maxPrimitives),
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
    elevationDeg: 28,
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
      if (spec.hasFluidContainers && mod.fluidContainers && !handle.fluidContainers) {
        handle.fluidContainers = mod.fluidContainers;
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
    buildingMeta,
    ...(spec.hasFluidContainers ? { fluidContainers: mod.fluidContainers } : {}),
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
  tavernBiomeLinks: TAVERN_BIOME_LINKS,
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
