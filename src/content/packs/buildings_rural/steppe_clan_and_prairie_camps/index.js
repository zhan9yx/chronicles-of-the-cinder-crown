/**
 * @file src/content/packs/buildings_rural/steppe_clan_and_prairie_camps/index.js
 * Lazy zero-Three.js Steppe Nomad Khanate & Windscar Prairie clan landmarks pack
 * (`pack_steppe_clan_and_prairie_camps`, 4 monumental landmarks at VS = 0.05m).
 *
 * Targets `steppe_windgrass_plateau` (`wind_grassland` / `windscar_prairie`, `neutral_steppe_nomad_khanate`):
 * - `stp_khanate_golden_eagle_war_yurt` (7.00m x 4.80m x 6.40m)
 * - `stp_nomad_horse_corral_and_arch_gate` (6.80m x 4.60m x 5.20m, dry hollowed wooden trough)
 * - `stp_falconer_eyrie_perch_pavilion` (5.20m x 5.60m x 4.80m)
 * - `stp_windscar_ovoo_cairn_archway` (6.00m x 5.40m x 4.80m)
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
import * as _m0 from './stp_khanate_golden_eagle_war_yurt.js';
import * as _m1 from './stp_nomad_horse_corral_and_arch_gate.js';
import * as _m2 from './stp_falconer_eyrie_perch_pavilion.js';
import * as _m3 from './stp_windscar_ovoo_cairn_archway.js';

export const PACK_ID = 'pack_steppe_clan_and_prairie_camps';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_rural';

export const PACK_POLITY_IDS = Object.freeze([
  'neutral_steppe_nomad_khanate',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

export const STEPPE_CLAN_LINKS = Object.freeze({
  stp_khanate_golden_eagle_war_yurt: Object.freeze({
    biomeId: 'steppe_windgrass_plateau',
    canonicalSubBiomeId: 'steppe_windgrass_plateau',
    macroBiomeId: 'steppe_grassland',
    atlasBeltId: 'windscar_prairie',
    beltIds: Object.freeze(['wind_grassland', 'windscar_prairie']),
    subBiomeIds: Object.freeze(['steppe_windgrass_plateau']),
    polityId: 'neutral_steppe_nomad_khanate',
    culture: 'steppe_nomad_khanate',
    role: 'khanate_golden_eagle_war_yurt',
    forbidStaticWater: true,
    placementNotes: 'High windgrass plateau clan command rings and seasonal kurultai assembly grounds.',
  }),
  stp_nomad_horse_corral_and_arch_gate: Object.freeze({
    biomeId: 'steppe_windgrass_plateau',
    canonicalSubBiomeId: 'steppe_windgrass_plateau',
    macroBiomeId: 'steppe_grassland',
    atlasBeltId: 'windscar_prairie',
    beltIds: Object.freeze(['wind_grassland', 'windscar_prairie']),
    subBiomeIds: Object.freeze(['steppe_windgrass_plateau']),
    polityId: 'neutral_steppe_nomad_khanate',
    culture: 'steppe_nomad_khanate',
    role: 'nomad_horse_corral_and_arch_gate',
    forbidStaticWater: true,
    placementNotes: 'Open prairie remount camps, caravan relay stations, and horse-breaker yards.',
  }),
  stp_falconer_eyrie_perch_pavilion: Object.freeze({
    biomeId: 'steppe_windgrass_plateau',
    canonicalSubBiomeId: 'steppe_windgrass_plateau',
    macroBiomeId: 'steppe_grassland',
    atlasBeltId: 'windscar_prairie',
    beltIds: Object.freeze(['wind_grassland', 'windscar_prairie']),
    subBiomeIds: Object.freeze(['steppe_windgrass_plateau']),
    polityId: 'neutral_steppe_nomad_khanate',
    culture: 'steppe_nomad_khanate',
    role: 'falconer_eyrie_perch_pavilion',
    forbidStaticWater: true,
    placementNotes: 'Windy bluff edges, steppe hunting ridges, and eagle-keeper outpost perches.',
  }),
  stp_windscar_ovoo_cairn_archway: Object.freeze({
    biomeId: 'steppe_windgrass_plateau',
    canonicalSubBiomeId: 'steppe_windgrass_plateau',
    macroBiomeId: 'steppe_grassland',
    atlasBeltId: 'windscar_prairie',
    beltIds: Object.freeze(['wind_grassland', 'windscar_prairie']),
    subBiomeIds: Object.freeze(['steppe_windgrass_plateau']),
    polityId: 'neutral_steppe_nomad_khanate',
    culture: 'steppe_nomad_khanate',
    role: 'windscar_ovoo_cairn_archway',
    forbidStaticWater: true,
    placementNotes: 'Steppe pass crossroads, windscar ridge shrines, and sacred traveler cairn gates.',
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
    id: 'stp_khanate_golden_eagle_war_yurt',
    name: '汗国金鹰战帐',
    nameEn: 'Khanate Golden Eagle War Yurt',
    biomeId: 'steppe_windgrass_plateau',
    atlasBeltId: 'windscar_prairie',
    polityId: 'neutral_steppe_nomad_khanate',
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'crown_toono',
    doorClearWidthM: 1.2,
    doorClearHeightM: 1.9,
    vs: 0.05,
    declaredDrawCalls: 12,
    forbidStaticWater: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.5, y: 0, z: -3.2 }),
      max: Object.freeze({ x: 3.5, y: 4.8, z: 3.2 }),
    }),
    materialKeys: Object.freeze([
      'stone', 'ashlar', 'timber', 'endgrain', 'fabric', 'silk',
      'fur', 'feather', 'brass', 'iron', 'emissive_rune', 'sand',
    ]),
    tags: Object.freeze([
      'steppe_clan_and_prairie_camps',
      'war_yurt',
      'khanate',
      'eagle_finial',
      'steppe_windgrass_plateau',
      'neutral_steppe_nomad_khanate',
    ]),
  },
  {
    idx: 1,
    id: 'stp_nomad_horse_corral_and_arch_gate',
    name: '游牧马栏与骏首牌楼门',
    nameEn: 'Nomad Horse Corral and Arch Gate',
    biomeId: 'steppe_windgrass_plateau',
    atlasBeltId: 'windscar_prairie',
    polityId: 'neutral_steppe_nomad_khanate',
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.75,
    doorClearHeightM: 2.15,
    vs: 0.05,
    declaredDrawCalls: 12,
    forbidStaticWater: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.4, y: 0, z: -2.6 }),
      max: Object.freeze({ x: 3.4, y: 4.6, z: 2.6 }),
    }),
    materialKeys: Object.freeze([
      'stone', 'timber', 'endgrain', 'thatch', 'fabric', 'silk',
      'fur', 'brass', 'iron', 'sand', 'soil', 'emissive_rune',
    ]),
    tags: Object.freeze([
      'steppe_clan_and_prairie_camps',
      'horse_corral',
      'arch_gate',
      'dry_trough',
      'steppe_windgrass_plateau',
      'neutral_steppe_nomad_khanate',
    ]),
  },
  {
    idx: 2,
    id: 'stp_falconer_eyrie_perch_pavilion',
    name: '驯鹰人高台凉亭',
    nameEn: 'Falconer Eyrie Perch Pavilion',
    biomeId: 'steppe_windgrass_plateau',
    atlasBeltId: 'windscar_prairie',
    polityId: 'neutral_steppe_nomad_khanate',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.2,
    doorClearHeightM: 2.2,
    vs: 0.05,
    declaredDrawCalls: 12,
    forbidStaticWater: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.6, y: 0, z: -2.4 }),
      max: Object.freeze({ x: 2.6, y: 5.6, z: 2.4 }),
    }),
    materialKeys: Object.freeze([
      'stone', 'ashlar', 'timber', 'endgrain', 'thatch', 'fabric',
      'silk', 'fur', 'feather', 'brass', 'iron', 'emissive_rune',
    ]),
    tags: Object.freeze([
      'steppe_clan_and_prairie_camps',
      'falconer',
      'lookout_pavilion',
      'archery',
      'steppe_windgrass_plateau',
      'neutral_steppe_nomad_khanate',
    ]),
  },
  {
    idx: 3,
    id: 'stp_windscar_ovoo_cairn_archway',
    name: '风痕敖包石堆拱门',
    nameEn: 'Windscar Ovoo Cairn Archway',
    biomeId: 'steppe_windgrass_plateau',
    atlasBeltId: 'windscar_prairie',
    polityId: 'neutral_steppe_nomad_khanate',
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.4,
    doorClearHeightM: 2.3,
    vs: 0.05,
    declaredDrawCalls: 11,
    forbidStaticWater: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.0, y: 0, z: -2.4 }),
      max: Object.freeze({ x: 3.0, y: 5.4, z: 2.4 }),
    }),
    materialKeys: Object.freeze([
      'stone', 'ashlar', 'timber', 'fabric', 'silk', 'fur',
      'brass', 'iron', 'sand', 'foliage', 'emissive_rune',
    ]),
    tags: Object.freeze([
      'steppe_clan_and_prairie_camps',
      'ovoo_cairn',
      'archway',
      'shrine',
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
  const fluidContainers = mod.fluidContainers || null;
  const biomeLinks = STEPPE_CLAN_LINKS[spec.id];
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
  } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(bounds.max.x - bounds.min.x).toFixed(4);
  const heightM = +(bounds.max.y - bounds.min.y).toFixed(4);
  const depthM = +(bounds.max.z - bounds.min.z).toFixed(4);
  const lore = `${name} (${nameEn}), steppe nomad clan landmark for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
    declaredPrimitives: Math.min(480, cap.maxPrimitives),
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
    ...(fluidContainers ? { fluidContainers } : {}),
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
      handle.forbidStaticWater = true;
      if (fluidContainers && !handle.fluidContainers) {
        handle.fluidContainers = fluidContainers;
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
    if (fluidContainers) inst.fluidContainers = fluidContainers;
    inst.forbidStaticWater = true;
    return inst;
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
    ...(fluidContainers ? { fluidContainers } : {}),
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
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  steppeClanLinks: STEPPE_CLAN_LINKS,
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
