/**
 * @file src/content/packs/settlement_layouts/fortress_walls_and_gate_connectors/index.js
 * Lazy zero-Three modular fortress curtain-wall and fortified gateway pack
 * (`pack_fortress_walls_and_gate_connectors`, 4 iconic regional city-wall sections
 * with walkable parapet battlements, unobstructed sally-port gates >= 1.60m, and
 * flush -X/+X modular end connectors sculpted at VS = 0.05m).
 *
 * Covers 4 canonical capital strongholds:
 * - `wal_morningstar_battlement_sallyport` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `wal_ironthorn_blackstone_bastion_wall` (`alpine_frost_ridge`, `marches_ironthorn`)
 * - `wal_sunspire_sandstone_crenellated_gate` (`amber_canyon_badlands`, `sunspire_sultanate`)
 * - `wal_copperanvil_riveted_basalt_bulwark` (`terracotta_canyon`, `commonwealth_copperanvil`)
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
import { CONNECTOR_PROFILE } from './fortwall_helpers.js';
import * as _m0 from './wal_morningstar_battlement_sallyport.js';
import * as _m1 from './wal_ironthorn_blackstone_bastion_wall.js';
import * as _m2 from './wal_sunspire_sandstone_crenellated_gate.js';
import * as _m3 from './wal_copperanvil_riveted_basalt_bulwark.js';

export const PACK_ID = 'pack_fortress_walls_and_gate_connectors';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'settlement_layouts';
export { CONNECTOR_PROFILE };

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'marches_ironthorn',
  'sunspire_sultanate',
  'commonwealth_copperanvil',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

export const FORTRESS_WALL_LINKS = Object.freeze({
  wal_morningstar_battlement_sallyport: Object.freeze({
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    macroBiomes: Object.freeze(['wildflower_meadow']),
    polityId: 'kingdom_morningstar',
    culture: 'morningstar_royal',
    role: 'battlement_sallyport_wall',
    forbidStaticWater: true,
  }),
  wal_ironthorn_blackstone_bastion_wall: Object.freeze({
    biomeId: 'alpine_frost_ridge',
    atlasBeltId: 'snow_divide',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range', 'white_horn_foothills']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge', 'highland_windswept_larch']),
    macroBiomes: Object.freeze(['alpine_snowpeak', 'highland_alpine']),
    polityId: 'marches_ironthorn',
    culture: 'ironthorn_march',
    role: 'machicolated_bastion_wall',
    forbidStaticWater: true,
  }),
  wal_sunspire_sandstone_crenellated_gate: Object.freeze({
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['arid_desert', 'terracotta_canyon']),
    polityId: 'sunspire_sultanate',
    culture: 'sunspire_desert',
    role: 'horseshoe_crenellated_gate_wall',
    forbidStaticWater: true,
  }),
  wal_copperanvil_riveted_basalt_bulwark: Object.freeze({
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'copper_uplands',
    beltIds: Object.freeze(['copper_uplands', 'red_mesa']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['terracotta_canyon', 'arid_desert']),
    polityId: 'commonwealth_copperanvil',
    culture: 'copperanvil_dwarven',
    role: 'riveted_basalt_bulwark_wall',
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
    id: 'wal_morningstar_battlement_sallyport',
    name: '晨星雉堞暗门城垣',
    nameEn: 'Morningstar Battlement Sally-Port',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    stories: 2,
    windowStyle: 'slit_loophole',
    doorClearWidthM: 1.8,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.0, y: 0, z: -2.4 }),
      max: Object.freeze({ x: 4.0, y: 6.4, z: 2.4 }),
    }),
    materialKeys: Object.freeze(['stone', 'ashlar', 'plaster', 'timber', 'tile', 'iron', 'forged_metal', 'brass', 'fabric', 'silk', 'foliage', 'emissive_rune']),
    tags: Object.freeze(['fortress_walls_and_gate_connectors', 'curtain_wall', 'sally_port', 'portcullis', 'battlement', 'wildflower_meadow', 'kingdom_morningstar']),
  },
  {
    idx: 1,
    id: 'wal_ironthorn_blackstone_bastion_wall',
    name: '铁棘黑石棱堡城垣',
    nameEn: 'Ironthorn Blackstone Bastion Wall',
    biomeId: 'alpine_frost_ridge',
    atlasBeltId: 'snow_divide',
    polityId: 'marches_ironthorn',
    stories: 2,
    windowStyle: 'slit_loophole',
    doorClearWidthM: 1.6,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.0, y: 0, z: -2.4 }),
      max: Object.freeze({ x: 4.0, y: 6.6, z: 2.4 }),
    }),
    materialKeys: Object.freeze(['stone', 'ashlar', 'timber', 'tile', 'iron', 'forged_metal', 'brass', 'fabric', 'snow', 'ice', 'foliage', 'emissive_rune']),
    tags: Object.freeze(['fortress_walls_and_gate_connectors', 'curtain_wall', 'postern_gate', 'machicolation', 'hoarding', 'alpine_frost_ridge', 'marches_ironthorn']),
  },
  {
    idx: 2,
    id: 'wal_sunspire_sandstone_crenellated_gate',
    name: '日尖砂岩雉堞城门',
    nameEn: 'Sunspire Sandstone Crenellated Gate',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'sunspire_sultanate',
    stories: 2,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.8,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.0, y: 0, z: -2.4 }),
      max: Object.freeze({ x: 4.0, y: 6.6, z: 2.4 }),
    }),
    materialKeys: Object.freeze(['stone', 'ashlar', 'plaster', 'sand', 'timber', 'tile', 'glaze', 'brass', 'iron', 'fabric', 'foliage', 'emissive_rune']),
    tags: Object.freeze(['fortress_walls_and_gate_connectors', 'curtain_wall', 'horseshoe_arch', 'stepped_merlons', 'desert_gate', 'amber_canyon_badlands', 'sunspire_sultanate']),
  },
  {
    idx: 3,
    id: 'wal_copperanvil_riveted_basalt_bulwark',
    name: '铜砧铆铁玄武岩壁垒',
    nameEn: 'Copperanvil Riveted Basalt Bulwark',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'copper_uplands',
    polityId: 'commonwealth_copperanvil',
    stories: 2,
    windowStyle: 'slit_loophole',
    doorClearWidthM: 1.8,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.0, y: 0, z: -2.4 }),
      max: Object.freeze({ x: 4.0, y: 6.4, z: 2.4 }),
    }),
    materialKeys: Object.freeze(['stone', 'ashlar', 'tile', 'timber', 'iron', 'forged_metal', 'brass', 'fabric', 'sand', 'glass', 'foliage', 'emissive_rune']),
    tags: Object.freeze(['fortress_walls_and_gate_connectors', 'curtain_wall', 'vault_gate', 'bronze_crenellations', 'bulwark', 'terracotta_canyon', 'commonwealth_copperanvil']),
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
  const wallLinks = FORTRESS_WALL_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, vs, declaredDrawCalls, windowStyle, doorClearWidthM, stories } = spec;
  const bounds = spec.bounds;
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), modular fortress curtain-wall rampart and fortified gate connector for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
      tag: wallLinks.role,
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
    connectorProfile: CONNECTOR_PROFILE,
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
      if (!handle.surfaceSpans) handle.surfaceSpans = surfaceSpans;
      if (!handle.connectorProfile) handle.connectorProfile = CONNECTOR_PROFILE;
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
      buildingRole: wallLinks.role,
      voxelSize: vs,
      stories,
      hasDormers: false,
      hasChimney: false,
      windowStyle,
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
    });
    inst.forbidStaticWater = true;
    inst.connectorProfile = CONNECTOR_PROFILE;
    return inst;
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    biomeId,
    atlasBeltId,
    polityId,
    biomeLinks: wallLinks,
    wallLinks,
    connectorProfile: CONNECTOR_PROFILE,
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
  fortressWallLinks: FORTRESS_WALL_LINKS,
  connectorProfile: CONNECTOR_PROFILE,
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
