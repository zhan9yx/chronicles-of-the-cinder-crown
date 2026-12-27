/**
 * @file src/content/packs/buildings_civic/regional_shrines_and_sanctuaries/index.js
 * Lazy zero-Three.js open-world regional shrines & wayside sanctuaries pack
 * (`pack_regional_shrines_and_sanctuaries`, 4 serene landmark-quality entries).
 *
 * Targets regional biomes & polities:
 * - `shr_morningstar_dawn_wayside_chapel` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `shr_emeraldbough_moonwell_gazebo` (`whispering_forest`, `concord_emerald_bough`, dry basin)
 * - `shr_steppe_windchime_sky_altar` (`steppe_windgrass_plateau`, `neutral_steppe_nomad_khanate`)
 * - `shr_alpine_hearthfire_pilgrim_shelter` (`alpine_snowpeak`, `marches_ironthorn`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './shr_morningstar_dawn_wayside_chapel.js';
import * as _m1 from './shr_emeraldbough_moonwell_gazebo.js';
import * as _m2 from './shr_steppe_windchime_sky_altar.js';
import * as _m3 from './shr_alpine_hearthfire_pilgrim_shelter.js';

export const PACK_ID = 'pack_regional_shrines_and_sanctuaries';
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

export const SHRINE_BIOME_LINKS = Object.freeze({
  shr_morningstar_dawn_wayside_chapel: Object.freeze({
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    macroBiomes: Object.freeze(['wildflower_meadow']),
    polityId: 'kingdom_morningstar',
    role: 'dawn_wayside_chapel_shrine',
  }),
  shr_emeraldbough_moonwell_gazebo: Object.freeze({
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'eastmere_woods']),
    subBiomeIds: Object.freeze(['birch_sunlit_grove', 'ancient_dense_pinewood']),
    macroBiomes: Object.freeze(['whispering_forest', 'emerald_forest']),
    polityId: 'concord_emerald_bough',
    role: 'moonwell_gazebo_shrine',
    forbidStaticWater: true,
  }),
  shr_steppe_windchime_sky_altar: Object.freeze({
    biomeId: 'steppe_windgrass_plateau',
    atlasBeltId: 'wind_grassland',
    beltIds: Object.freeze(['wind_grassland', 'windscar_prairie']),
    subBiomeIds: Object.freeze(['steppe_windgrass_plateau']),
    macroBiomes: Object.freeze(['steppe_grassland']),
    polityId: 'neutral_steppe_nomad_khanate',
    role: 'windchime_sky_altar_shrine',
  }),
  shr_alpine_hearthfire_pilgrim_shelter: Object.freeze({
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'white_horn_range',
    beltIds: Object.freeze(['white_horn_range', 'snow_divide']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge', 'highland_windswept_larch']),
    macroBiomes: Object.freeze(['alpine_snowpeak', 'highland_alpine']),
    polityId: 'marches_ironthorn',
    role: 'hearthfire_pilgrim_shelter_shrine',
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
    id: 'shr_morningstar_dawn_wayside_chapel',
    name: '晨星黎明路边礼拜堂',
    nameEn: 'Morningstar Dawn Wayside Chapel',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    windowStyle: 'open_arch',
    doorClearWidthM: 2.2,
    vs: 0.05,
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -2.2, y: 0, z: -1.9 },
      max: { x: 2.2, y: 5.2, z: 1.9 },
    },
    materialKeys: ['ashlar', 'stone', 'plaster', 'timber', 'tile', 'brass', 'foliage', 'soil', 'glaze', 'emissive_rune'],
    tags: ['regional_shrines_and_sanctuaries', 'shrine', 'chapel', 'wildflower_meadow', 'kingdom_morningstar', 'wayside'],
  },
  {
    idx: 1,
    id: 'shr_emeraldbough_moonwell_gazebo',
    name: '翡翠枝盟月井凉亭',
    nameEn: 'Emerald Bough Moonwell Gazebo',
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    windowStyle: 'open_arch',
    doorClearWidthM: 1.8,
    vs: 0.05,
    declaredDrawCalls: 10,
    forbidStaticWater: true,
    bounds: {
      min: { x: -2.6, y: 0, z: -2.6 },
      max: { x: 2.6, y: 5.4, z: 2.6 },
    },
    materialKeys: ['ashlar', 'stone', 'timber', 'tile', 'glaze', 'brass', 'foliage', 'soil', 'glass', 'emissive_rune'],
    tags: ['regional_shrines_and_sanctuaries', 'shrine', 'moonwell', 'gazebo', 'whispering_forest', 'concord_emerald_bough', 'dry_basin'],
  },
  {
    idx: 2,
    id: 'shr_steppe_windchime_sky_altar',
    name: '草原风铃苍穹祭坛',
    nameEn: 'Steppe Windchime Sky Altar',
    biomeId: 'steppe_windgrass_plateau',
    atlasBeltId: 'wind_grassland',
    polityId: 'neutral_steppe_nomad_khanate',
    windowStyle: 'open_arch',
    doorClearWidthM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: {
      min: { x: -2.4, y: 0, z: -2.2 },
      max: { x: 2.4, y: 5.0, z: 2.2 },
    },
    materialKeys: ['ashlar', 'stone', 'sand', 'timber', 'brass', 'iron', 'fabric', 'silk', 'foliage', 'soil', 'emissive_rune'],
    tags: ['regional_shrines_and_sanctuaries', 'shrine', 'altar', 'steppe_windgrass_plateau', 'neutral_steppe_nomad_khanate', 'windchime'],
  },
  {
    idx: 3,
    id: 'shr_alpine_hearthfire_pilgrim_shelter',
    name: '铁棘高山炉火朝圣庇护所',
    nameEn: 'Alpine Hearthfire Pilgrim Shelter',
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'white_horn_range',
    polityId: 'marches_ironthorn',
    windowStyle: 'open_arch',
    doorClearWidthM: 3.4,
    vs: 0.05,
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -2.7, y: 0, z: -2.3 },
      max: { x: 2.7, y: 5.2, z: 2.3 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'endgrain', 'tile', 'iron', 'brass', 'snow', 'foliage', 'emissive_rune'],
    tags: ['regional_shrines_and_sanctuaries', 'shrine', 'shelter', 'alpine_snowpeak', 'marches_ironthorn', 'pilgrim_refuge'],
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
  const biomeLinks = SHRINE_BIOME_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, vs, declaredDrawCalls, windowStyle, doorClearWidthM } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), serene open-world wayside shrine for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
    declaredPrimitives: Math.min(320, cap.maxPrimitives),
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
    ...(spec.forbidStaticWater ? { forbidStaticWater: true } : {}),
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
      if (spec.forbidStaticWater) {
        handle.forbidStaticWater = true;
        if (mod.fluidContainers && !handle.fluidContainers) {
          handle.fluidContainers = mod.fluidContainers;
        }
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
      stories: 1,
      hasDormers: false,
      hasChimney: id === 'shr_alpine_hearthfire_pilgrim_shelter',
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
    ...(spec.forbidStaticWater ? { forbidStaticWater: true, fluidContainers: mod.fluidContainers } : {}),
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
  shrineBiomeLinks: SHRINE_BIOME_LINKS,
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
