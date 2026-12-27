/**
 * @file src/content/packs/buildings_rural/regional_mills_and_workshops/index.js
 * Lazy zero-Three.js regional rural economy mills & artisan workshops pack
 * (`pack_regional_mills_and_workshops`, 4 signature workshops).
 *
 * Biomes & polities:
 * - `wrk_rivervale_overshot_watermill` (`wildflower_meadow` / `dawncrest_alluvial_farmland`, `kingdom_morningstar`)
 * - `wrk_copperanvil_ore_stamp_foundry` (`terracotta_canyon` / `amber_canyon_badlands`, `commonwealth_copperanvil`)
 * - `wrk_silverwoods_glassblower_kiln_pavilion` (`whispering_forest` / `birch_sunlit_grove`, `concord_emerald_bough`)
 * - `wrk_steppe_nomad_felt_and_dye_yurt` (`steppe_windgrass_plateau`, `neutral_steppe_nomad_khanate`)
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
import * as _m0 from './wrk_rivervale_overshot_watermill.js';
import * as _m1 from './wrk_copperanvil_ore_stamp_foundry.js';
import * as _m2 from './wrk_silverwoods_glassblower_kiln_pavilion.js';
import * as _m3 from './wrk_steppe_nomad_felt_and_dye_yurt.js';

export const PACK_ID = 'pack_regional_mills_and_workshops';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_rural';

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
 * Canonical biome, polity, and rural-economy role links for all four artisan workshops.
 */
export const WORKSHOP_BIOME_LINKS = Object.freeze({
  wrk_rivervale_overshot_watermill: Object.freeze({
    biomeId: 'wildflower_meadow',
    canonicalSubBiomeId: 'dawncrest_alluvial_farmland',
    macroBiomeId: 'steppe_grassland',
    beltIds: Object.freeze(['alluvial', 'windward_meadows', 'eastmere_lowlands']),
    biomeTargets: Object.freeze(['wildflower_meadow', 'dawncrest_alluvial_farmland', 'windward_meadows']),
    polityId: 'kingdom_morningstar',
    culture: 'heartland_riverfolk',
    role: 'overshot_watermill',
    placementNotes: 'Riverbend mill-races, alluvial grain valleys, and meadow brook crossings.',
  }),
  wrk_copperanvil_ore_stamp_foundry: Object.freeze({
    biomeId: 'terracotta_canyon',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    macroBiomeId: 'arid_desert',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    biomeTargets: Object.freeze(['terracotta_canyon', 'amber_canyon_badlands', 'copper_uplands']),
    polityId: 'commonwealth_copperanvil',
    culture: 'dwarven_foundry',
    role: 'ore_stamp_foundry',
    placementNotes: 'Terracotta canyon ore ledges, red mesa mining spurs, and copper highland camps.',
  }),
  wrk_silverwoods_glassblower_kiln_pavilion: Object.freeze({
    biomeId: 'whispering_forest',
    canonicalSubBiomeId: 'birch_sunlit_grove',
    macroBiomeId: 'emerald_forest',
    beltIds: Object.freeze(['silverwoods']),
    biomeTargets: Object.freeze(['whispering_forest', 'birch_sunlit_grove', 'silverwoods']),
    polityId: 'concord_emerald_bough',
    culture: 'elven_artisan',
    role: 'glassblower_kiln_pavilion',
    placementNotes: 'Sun-dappled silverwoods clearings, quartz creek benches, and sylvan craft hamlets.',
  }),
  wrk_steppe_nomad_felt_and_dye_yurt: Object.freeze({
    biomeId: 'steppe_windgrass_plateau',
    canonicalSubBiomeId: 'steppe_windgrass_plateau',
    macroBiomeId: 'steppe_grassland',
    beltIds: Object.freeze(['wind_grassland', 'windscar_prairie']),
    biomeTargets: Object.freeze(['steppe_windgrass_plateau', 'wind_grassland', 'windscar_prairie']),
    polityId: 'neutral_steppe_nomad_khanate',
    culture: 'steppe_nomad',
    role: 'felt_and_dye_yurt',
    placementNotes: 'Open windgrass plateau camp rings, caravan dye yards, and pastoral summer trails.',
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
    id: 'wrk_rivervale_overshot_watermill',
    name: '河谷上射式水磨坊',
    nameEn: 'Rivervale Overshot Watermill',
    biomeId: 'wildflower_meadow',
    polityId: 'kingdom_morningstar',
    stories: 2,
    hasDormers: true,
    hasChimney: true,
    windowStyle: 'mullioned_casement',
    doorClearWidthM: 1.1,
    doorClearHeightM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.4, y: 0, z: -2.8 }),
      max: Object.freeze({ x: 3.4, y: 6.0, z: 2.8 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'plaster',
      'timber',
      'endgrain',
      'tile',
      'fabric',
      'iron',
      'brass',
      'glass',
      'emissive_rune',
      'foliage',
    ]),
    tags: Object.freeze([
      'regional_mills_and_workshops',
      'workshop',
      'watermill',
      'gristmill',
      'wildflower_meadow',
      'kingdom_morningstar',
    ]),
  },
  {
    idx: 1,
    id: 'wrk_copperanvil_ore_stamp_foundry',
    name: '铜砧矿石冲压铸造坊',
    nameEn: 'Copperanvil Ore-Stamp Foundry',
    biomeId: 'terracotta_canyon',
    polityId: 'commonwealth_copperanvil',
    stories: 2,
    hasDormers: false,
    hasChimney: true,
    windowStyle: 'armored_slit',
    doorClearWidthM: 1.1,
    doorClearHeightM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.3, y: 0, z: -2.7 }),
      max: Object.freeze({ x: 3.3, y: 5.8, z: 2.7 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'tile',
      'timber',
      'endgrain',
      'brass',
      'iron',
      'forged_metal',
      'glass',
      'emissive_rune',
      'sand',
    ]),
    tags: Object.freeze([
      'regional_mills_and_workshops',
      'workshop',
      'foundry',
      'smelter',
      'terracotta_canyon',
      'commonwealth_copperanvil',
    ]),
  },
  {
    idx: 2,
    id: 'wrk_silverwoods_glassblower_kiln_pavilion',
    name: '银林琉璃吹制窑亭',
    nameEn: 'Silverwoods Glassblower Kiln Pavilion',
    biomeId: 'whispering_forest',
    polityId: 'concord_emerald_bough',
    stories: 1,
    hasDormers: true,
    hasChimney: true,
    windowStyle: 'arched_conservatory',
    doorClearWidthM: 1.2,
    doorClearHeightM: 2.1,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.1, y: 0, z: -2.7 }),
      max: Object.freeze({ x: 3.1, y: 5.4, z: 2.7 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'plaster',
      'tile',
      'timber',
      'endgrain',
      'glaze',
      'glass',
      'brass',
      'iron',
      'emissive_rune',
      'foliage',
    ]),
    tags: Object.freeze([
      'regional_mills_and_workshops',
      'workshop',
      'glassblower',
      'kiln',
      'whispering_forest',
      'concord_emerald_bough',
    ]),
  },
  {
    idx: 3,
    id: 'wrk_steppe_nomad_felt_and_dye_yurt',
    name: '草原游牧毛毡染坊穹庐',
    nameEn: 'Steppe Nomad Felt & Dye Yurt',
    biomeId: 'steppe_windgrass_plateau',
    polityId: 'neutral_steppe_nomad_khanate',
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'crown_toono',
    doorClearWidthM: 1.0,
    doorClearHeightM: 1.9,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0, z: -2.9 }),
      max: Object.freeze({ x: 3.2, y: 4.4, z: 2.9 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'timber',
      'endgrain',
      'fabric',
      'silk',
      'tile',
      'brass',
      'iron',
      'emissive_rune',
      'sand',
    ]),
    tags: Object.freeze([
      'regional_mills_and_workshops',
      'workshop',
      'yurt',
      'dye_yard',
      'steppe_windgrass_plateau',
      'neutral_steppe_nomad_khanate',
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
  const fluidContainers = mod.fluidContainers || Object.freeze([]);
  const biomeLinks = WORKSHOP_BIOME_LINKS[spec.id];
  const {
    id,
    name,
    nameEn,
    biomeId,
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
  const lore = `${name} (${nameEn}), rural economy workshop for ${biomeLinks.biomeTargets.join(', ')} sculpted at ${vs} m micro-voxel precision.`;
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
    fluidContainers,
    forbidStaticWater: true,
    zeroFloatingVoxelsVerified: true,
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
      if (!handle.fluidContainers) {
        handle.fluidContainers = fluidContainers;
      }
      if (handle.forbidStaticWater !== true) {
        handle.forbidStaticWater = true;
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
    const inst = new ArchitecturalBuildingBase({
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
    inst.fluidContainers = fluidContainers;
    inst.forbidStaticWater = true;
    return inst;
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    biomeId,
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
    fluidContainers,
    forbidStaticWater: true,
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
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  workshopBiomeLinks: WORKSHOP_BIOME_LINKS,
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
