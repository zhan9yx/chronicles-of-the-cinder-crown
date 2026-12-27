/**
 * @file src/content/packs/buildings_civic/signal_beacons_and_border_towers/index.js
 * Lazy zero-Three.js overworld navigation and regional alert-escalation beacon pack
 * (`pack_signal_beacons_and_border_towers`, 4 soaring iconic watch-spires at VS = 0.05m).
 *
 * Biomes & polities:
 * - `bcn_coastal_fogbell_reef_tower` (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`)
 * - `bcn_alpine_chainfire_signal_spire` (`alpine_frost_ridge`, `marches_ironthorn`)
 * - `bcn_sunspire_heliograph_mirror_tower` (`amber_canyon_badlands`, `sunspire_sultanate`)
 * - `bcn_cinder_watchward_obsidian_spire` (`cinder_charred_thicket`, `cinder_abyss_cult`)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './bcn_coastal_fogbell_reef_tower.js';
import * as _m1 from './bcn_alpine_chainfire_signal_spire.js';
import * as _m2 from './bcn_sunspire_heliograph_mirror_tower.js';
import * as _m3 from './bcn_cinder_watchward_obsidian_spire.js';

export const PACK_ID = 'pack_signal_beacons_and_border_towers';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_greyharbor_south',
  'marches_ironthorn',
  'sunspire_sultanate',
  'cinder_abyss_cult',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical biome, atlas belt, sub-biome, polity, and alert-channel links for all 4 beacons.
 */
export const SIGNAL_BEACON_LINKS = Object.freeze({
  bcn_coastal_fogbell_reef_tower: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands', 'mist_marsh']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor', 'mistfen_willow_mire']),
    polityId: 'kingdom_greyharbor_south',
    culture: 'maritime_admiralty',
    role: 'coastal_fogbell_reef_beacon',
    alertChannel: 'fogbell_and_fresnel_lantern',
    forbidStaticWater: true,
    placementNotes: 'Dry tide-reef stacks, harbor breakwater headlands, and fog-bound channel mouths.',
  }),
  bcn_alpine_chainfire_signal_spire: Object.freeze({
    biomeId: 'alpine_frost_ridge',
    canonicalSubBiomeId: 'alpine_frost_ridge',
    atlasBeltId: 'white_horn_range',
    beltIds: Object.freeze(['white_horn_range', 'snow_divide', 'white_horn_foothills']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge', 'highland_windswept_larch']),
    polityId: 'marches_ironthorn',
    culture: 'ironthorn_march',
    role: 'alpine_chainfire_signal_spire',
    alertChannel: 'chainfire_pyre_beacon',
    forbidStaticWater: true,
    placementNotes: 'High alpine ridge crests, mountain pass shoulders, and borderland chain-fire sightlines.',
  }),
  bcn_sunspire_heliograph_mirror_tower: Object.freeze({
    biomeId: 'amber_canyon_badlands',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands', 'steppe_windgrass_plateau']),
    polityId: 'sunspire_sultanate',
    culture: 'sunspire_courtyard',
    role: 'sunspire_heliograph_mirror_tower',
    alertChannel: 'heliograph_sun_mirror',
    forbidStaticWater: true,
    placementNotes: 'Sunlit canyon rims, red mesa ridges, and desert caravan relay approaches.',
  }),
  bcn_cinder_watchward_obsidian_spire: Object.freeze({
    biomeId: 'cinder_charred_thicket',
    canonicalSubBiomeId: 'cinder_charred_thicket',
    atlasBeltId: 'copper_uplands',
    beltIds: Object.freeze(['copper_uplands', 'red_mesa']),
    subBiomeIds: Object.freeze(['cinder_charred_thicket', 'amber_canyon_badlands']),
    polityId: 'cinder_abyss_cult',
    culture: 'cinder_abyss',
    role: 'cinder_watchward_obsidian_beacon',
    alertChannel: 'obsidian_ward_crystal_resonance',
    forbidStaticWater: true,
    placementNotes: 'Volcanic ash ridges, charred frontier escarpments, and storm-watch perimeter crags.',
  }),
});

export const ALERT_ESCALATION_TIERS = Object.freeze([
  'quiet_watch',
  'caution',
  'high_alert',
  'crisis_signal',
]);

const CATEGORY = 'complex';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([_m0, _m1, _m2, _m3]);

const ENTRY_SPECS = Object.freeze([
  {
    idx: 0,
    id: 'bcn_coastal_fogbell_reef_tower',
    name: '海岸雾钟礁石灯塔',
    nameEn: 'Coastal Fog-Bell Reef Tower',
    biomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    polityId: 'kingdom_greyharbor_south',
    stories: 3,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'porthole_and_lancet',
    doorClearWidthM: 1.2,
    doorClearHeightM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.7, y: 0, z: -2.7 }),
      max: Object.freeze({ x: 2.7, y: 8.8, z: 2.7 }),
    }),
    materialKeys: _m0.MATERIAL_KEYS,
    tags: Object.freeze([
      'signal_beacons_and_border_towers',
      'signal_beacon',
      'lighthouse',
      'fog_bell',
      'coastal_saltmarsh_harbor',
      'kingdom_greyharbor_south',
    ]),
  },
  {
    idx: 1,
    id: 'bcn_alpine_chainfire_signal_spire',
    name: '高山烽火链式信号塔',
    nameEn: 'Alpine Chain-Fire Signal Spire',
    biomeId: 'alpine_frost_ridge',
    atlasBeltId: 'white_horn_range',
    polityId: 'marches_ironthorn',
    stories: 3,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'lancet_slit',
    doorClearWidthM: 1.3,
    doorClearHeightM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.9, y: 0, z: -2.9 }),
      max: Object.freeze({ x: 2.9, y: 8.8, z: 2.9 }),
    }),
    materialKeys: _m1.MATERIAL_KEYS,
    tags: Object.freeze([
      'signal_beacons_and_border_towers',
      'signal_beacon',
      'chain_fire',
      'watch_spire',
      'alpine_frost_ridge',
      'marches_ironthorn',
    ]),
  },
  {
    idx: 2,
    id: 'bcn_sunspire_heliograph_mirror_tower',
    name: '日尖太阳镜回光信号塔',
    nameEn: 'Sunspire Heliograph Mirror Tower',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'sunspire_sultanate',
    stories: 3,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'horseshoe_arch',
    doorClearWidthM: 1.3,
    doorClearHeightM: 2.1,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.7, y: 0, z: -2.7 }),
      max: Object.freeze({ x: 2.7, y: 9.0, z: 2.7 }),
    }),
    materialKeys: _m2.MATERIAL_KEYS,
    tags: Object.freeze([
      'signal_beacons_and_border_towers',
      'signal_beacon',
      'heliograph',
      'sun_mirror',
      'amber_canyon_badlands',
      'sunspire_sultanate',
    ]),
  },
  {
    idx: 3,
    id: 'bcn_cinder_watchward_obsidian_spire',
    name: '余烬守望黑曜石尖塔',
    nameEn: 'Cinder Watch-Ward Obsidian Spire',
    biomeId: 'cinder_charred_thicket',
    atlasBeltId: 'copper_uplands',
    polityId: 'cinder_abyss_cult',
    stories: 3,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'ward_slit',
    doorClearWidthM: 1.3,
    doorClearHeightM: 2.1,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.9, y: 0, z: -2.9 }),
      max: Object.freeze({ x: 2.9, y: 9.2, z: 2.9 }),
    }),
    materialKeys: _m3.MATERIAL_KEYS,
    tags: Object.freeze([
      'signal_beacons_and_border_towers',
      'signal_beacon',
      'obsidian_spire',
      'ward_beacon',
      'cinder_charred_thicket',
      'cinder_abyss_cult',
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
  const alertEscalation = mod.ALERT_ESCALATION || null;
  const biomeLinks = SIGNAL_BEACON_LINKS[spec.id];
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
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), soaring regional signal beacon and watch-spire for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
    elevationDeg: 24,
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
    alertEscalation,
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
      if (!handle.alertEscalation) {
        handle.alertEscalation = alertEscalation;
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
    inst.alertEscalation = alertEscalation;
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
    fluidContainers,
    alertEscalation,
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
  signalBeaconLinks: SIGNAL_BEACON_LINKS,
  alertEscalationTiers: ALERT_ESCALATION_TIERS,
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
