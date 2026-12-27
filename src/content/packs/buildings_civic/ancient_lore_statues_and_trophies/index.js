/**
 * @file src/content/packs/buildings_civic/ancient_lore_statues_and_trophies/index.js
 * Lazy zero-Three.js grand capital lore statues & Adventurer Guild trophy monuments pack
 * (`pack_ancient_lore_statues_and_trophies`, 5 heroic plaza/sanctum centerpieces).
 *
 * Monuments:
 * - `mon_morningstar_dawn_knight_statue` (`kingdom_morningstar` / `capital_morningstar_dawncrest`)
 * - `mon_copperanvil_forge_titan_statue` (`commonwealth_copperanvil` / `capital_copperanvil_ironvein`)
 * - `mon_emeraldbough_stag_spirit_shrine` (`concord_emerald_bough` / `capital_emeraldbough_whitebirch`)
 * - `mon_ironthorn_wolf_bastion_memorial` (`marches_ironthorn` / `capital_ironthorn_frostgate`)
 * - `mon_guildhall_dragon_skull_trophy_arch` (Freeport Guildhall / `pilot_port_hydro_megacity`)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static water,
 * zero matte fallback, zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './mon_morningstar_dawn_knight_statue.js';
import * as _m1 from './mon_copperanvil_forge_titan_statue.js';
import * as _m2 from './mon_emeraldbough_stag_spirit_shrine.js';
import * as _m3 from './mon_ironthorn_wolf_bastion_memorial.js';
import * as _m4 from './mon_guildhall_dragon_skull_trophy_arch.js';

export const PACK_ID = 'pack_ancient_lore_statues_and_trophies';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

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
  'PlaceableInteriorFurnishingBase',
]);

/**
 * Direct bindings from each iconic monument to its canonical polity ID,
 * capital/hub anchor in `godot/data/world_atlas_v1.json`, and civic plaza role.
 */
export const MONUMENT_POLITY_LINKS = Object.freeze({
  mon_morningstar_dawn_knight_statue: Object.freeze({
    polityId: 'kingdom_morningstar',
    capitalCityId: 'capital_morningstar_dawncrest',
    siteId: 'capital_morningstar_dawncrest',
    hubId: 'capital_morningstar_dawncrest',
    monumentRole: 'capital_hero_statue',
    districtRole: 'capital_grand_plaza',
    primarySubBiome: 'wildflower_meadow',
  }),
  mon_copperanvil_forge_titan_statue: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    capitalCityId: 'capital_copperanvil_ironvein',
    siteId: 'capital_copperanvil_ironvein',
    hubId: 'capital_copperanvil_ironvein',
    monumentRole: 'foundry_colossus_statue',
    districtRole: 'foundry_square',
    primarySubBiome: 'terracotta_canyon',
  }),
  mon_emeraldbough_stag_spirit_shrine: Object.freeze({
    polityId: 'concord_emerald_bough',
    capitalCityId: 'capital_emeraldbough_whitebirch',
    siteId: 'capital_emeraldbough_whitebirch',
    hubId: 'capital_emeraldbough_whitebirch',
    monumentRole: 'sanctuary_spirit_shrine',
    districtRole: 'sanctuary_glade',
    primarySubBiome: 'whispering_forest',
  }),
  mon_ironthorn_wolf_bastion_memorial: Object.freeze({
    polityId: 'marches_ironthorn',
    capitalCityId: 'capital_ironthorn_frostgate',
    siteId: 'capital_ironthorn_frostgate',
    hubId: 'capital_ironthorn_frostgate',
    monumentRole: 'bastion_war_memorial',
    districtRole: 'bastion_courtyard',
    primarySubBiome: 'alpine_snowpeak',
  }),
  mon_guildhall_dragon_skull_trophy_arch: Object.freeze({
    polityId: 'kingdom_greyharbor_south',
    capitalCityId: 'pilot_port_hydro_megacity',
    siteId: 'pilot_port_hydro_megacity',
    hubId: 'hub_grand_freeport',
    landmarkId: 'c1_civic_adventurer_guild_grand_headquarters',
    monumentRole: 'guild_trophy_arch',
    districtRole: 'freeport_guildhall_atrium',
    primarySubBiome: 'coastal_bay',
  }),
});

const CATEGORY = 'furnishing';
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
    id: 'mon_morningstar_dawn_knight_statue',
    name: '晨星破晓骑士巨像',
    nameEn: 'Morningstar Dawn Knight Statue',
    role: 'capital_hero_statue',
    vs: 0.04,
    bounds: {
      min: { x: -1.58, y: 0, z: -1.58 },
      max: { x: 1.58, y: 5.6, z: 1.58 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'fabric', 'forged_metal', 'glaze', 'iron', 'plaster', 'stone'],
    socketDefs: [
      { id: 'morningstar_votive_offerings', label: 'Offerings Candle Shelf', x: 0, zOff: 0.55 },
      { id: 'morningstar_plaque_inspect', label: 'Dawn Paladin Plaque', x: 0.72, zOff: 0.45 },
    ],
  },
  {
    idx: 1,
    id: 'mon_copperanvil_forge_titan_statue',
    name: '铜砧熔炉泰坦巨像',
    nameEn: 'Copperanvil Forge Titan Statue',
    role: 'foundry_colossus_statue',
    vs: 0.04,
    bounds: {
      min: { x: -1.7, y: 0, z: -1.58 },
      max: { x: 1.7, y: 5.52, z: 1.58 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'forged_metal', 'glaze', 'iron', 'soil', 'stone', 'timber'],
    socketDefs: [
      { id: 'copperanvil_forge_blessing', label: 'Runesmith Anvil Blessing', x: 0, zOff: 0.58 },
      { id: 'copperanvil_brazier_warmth', label: 'Ember Brazier Hearth', x: -1.15, zOff: 0.48 },
    ],
  },
  {
    idx: 2,
    id: 'mon_emeraldbough_stag_spirit_shrine',
    name: '翠环灵鹿圣树神龛',
    nameEn: 'Emerald Bough Stag Spirit Shrine',
    role: 'sanctuary_spirit_shrine',
    vs: 0.04,
    bounds: {
      min: { x: -1.58, y: 0, z: -1.34 },
      max: { x: 1.58, y: 5.08, z: 1.34 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage', 'soil', 'stone', 'timber'],
    socketDefs: [
      { id: 'emeraldbough_spirit_blessing', label: 'Stag Spirit Prayer Sash', x: 0, zOff: 0.55 },
      { id: 'emeraldbough_offering_dish', label: 'Forest Dew Offering Dish', x: -0.95, zOff: 0.48 },
    ],
  },
  {
    idx: 3,
    id: 'mon_ironthorn_wolf_bastion_memorial',
    name: '铁荆霜狼堡垒纪念碑',
    nameEn: 'Ironthorn Wolf Bastion Memorial',
    role: 'bastion_war_memorial',
    vs: 0.04,
    bounds: {
      min: { x: -1.7, y: 0, z: -1.3 },
      max: { x: 1.7, y: 4.56, z: 1.3 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'fabric', 'forged_metal', 'iron', 'snow', 'stone', 'timber'],
    socketDefs: [
      { id: 'ironthorn_memorial_salute', label: 'Crimson Thorn Banner', x: 0, zOff: 0.58 },
      { id: 'ironthorn_halberd_plaque', label: 'Frostgate Warden Memorial', x: 0.85, zOff: 0.5 },
    ],
  },
  {
    idx: 4,
    id: 'mon_guildhall_dragon_skull_trophy_arch',
    name: '自由港公会飞龙颅骨凯旋拱门',
    nameEn: 'Freeport Guildhall Dragon Skull Trophy Arch',
    role: 'guild_trophy_arch',
    vs: 0.04,
    bounds: {
      min: { x: -2.1, y: 0, z: -1.18 },
      max: { x: 2.1, y: 4.28, z: 1.18 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal', 'iron', 'stone', 'timber'],
    socketDefs: [
      { id: 'guildhall_trophy_inspect', label: 'Wyvern Trophy Nameplate', x: 0, zOff: 0.62 },
      { id: 'guildhall_banner_salute', label: 'Guild Victory Arch Steps', x: -1.35, zOff: 0.52 },
    ],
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
  const { id, name, nameEn, role, vs } = spec;
  const polityLink = MONUMENT_POLITY_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), iconic capital plaza and guildhall monument for ${polityLink.polityId} sculpted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([
    'ancient_lore_statues_and_trophies',
    'monument',
    'lore_statue',
    polityLink.polityId,
    polityLink.districtRole,
    role,
    CATEGORY,
  ]);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'monument',
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(96, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: Math.min(4800, cap.maxVertices),
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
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
    elevationDeg: 24,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: TINT_CHANNELS,
  });
  const dimensions = Object.freeze({
    widthM,
    heightM,
    depthM,
    footprintRadiusM: +(Math.hypot(widthM, depthM) * 0.5).toFixed(4),
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg: 8,
    clearanceRadiusM: +(Math.max(2.0, Math.hypot(widthM, depthM) * 0.55)).toFixed(3),
    polityId: polityLink.polityId,
    siteId: polityLink.siteId,
    hubId: polityLink.hubId,
    districtRole: polityLink.districtRole,
    preferredBiomes: Object.freeze([polityLink.primarySubBiome]),
    role,
  });

  const interactionSockets = Object.freeze(
    spec.socketDefs.map((s) => Object.freeze({
      id: s.id,
      label: s.label,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: s.x, y: 0, z: +(depthM * 0.5 + s.zOff).toFixed(3) }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: s.x, y: 0, z: +(depthM * 0.5 + 0.16).toFixed(3) }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: s.x, y: 0, z: +(depthM * 0.5 + s.zOff + 0.25).toFixed(3) }),
        yawRad: Math.PI,
      }),
    }))
  );

  const furnishingMeta = Object.freeze({
    functionalSlotType: 'decor',
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    polityLink,
    interactionSockets,
  });

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = rawBuild(innerCtx);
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
    return new PlaceableInteriorFurnishingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      functionalSlotType: 'decor',
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
      voxelSize: vs,
      requiresFrontAccessClearance: true,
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
    baseClass: 'PlaceableInteriorFurnishingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    polityId: polityLink.polityId,
    polityLink,
    dimensions,
    placement,
    furnishingMeta,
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
  monumentPolityLinks: MONUMENT_POLITY_LINKS,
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
