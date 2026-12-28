/**
 * @file src/content/packs/props_civic/guild_training_and_arena_props/index.js
 * Lazy zero-Three.js grand colosseum, tournament & arena spectacle props pack
 * (`pack_guild_training_and_arena_props`, domain: 'furnishings', 5 assets @ 0.03m).
 *
 * Covers a polychrome jousting tilt barrier & lance rack, a royal tournament
 * viewing box canopy dais, a Commonwealth Copperanvil gladiator wheel weapon
 * rack, a stepped champion victory laurel arch with amber braziers, and a
 * marches_ironthorn bronze war gong gantry with 2-vox chains & ember sconces.
 *
 * Pure JS, zero three imports, zero matte fallback, zero static fluids.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  INTERIOR_FURNISHING_SLOT_TYPES,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  ARENA_A_BUILDERS,
  ARENA_VS,
} from './arenaA.js';
import {
  ARENA_B_BUILDERS,
} from './arenaB.js';

export const PACK_ID = 'pack_guild_training_and_arena_props';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const ARENA_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'marches_ironthorn',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...ARENA_A_BUILDERS,
  ...ARENA_B_BUILDERS,
});

/**
 * Direct mapping from each tournament & arena setpiece to its canonical polity,
 * verified world-atlas hub site, zone roles, and preferred sub-biomes.
 */
export const ARENA_PROP_LINKS = Object.freeze({
  arn_jousting_tilt_barrier_and_lances: Object.freeze({
    polityId: 'kingdom_morningstar',
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_morningstar_dawncrest',
    stationRole: 'jousting_tilt_barrier',
    zoneRoles: Object.freeze(['tournament_ground', 'jousting_lists', 'arena_yard']),
    primarySubBiome: 'wildflower_meadow',
    subBiomes: Object.freeze(['wildflower_meadow', 'windward_meadows', 'plaza_square']),
    recommendedRadiusM: 1.9,
    spacingHintM: 10,
  }),
  arn_royal_tournament_viewing_box: Object.freeze({
    polityId: 'kingdom_morningstar',
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_morningstar_dawncrest',
    stationRole: 'royal_viewing_box',
    zoneRoles: Object.freeze(['tournament_ground', 'colosseum_tier', 'ceremonial_dais']),
    primarySubBiome: 'wildflower_meadow',
    subBiomes: Object.freeze(['wildflower_meadow', 'windward_meadows', 'plaza_square']),
    recommendedRadiusM: 2.1,
    spacingHintM: 16,
  }),
  arn_gladiator_wheel_weapon_rack: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    capitalCityId: 'capital_copperanvil_ironvein',
    hubSiteId: 'capital_copperanvil_ironvein',
    stationRole: 'arena_weapon_carousel',
    zoneRoles: Object.freeze(['gladiator_pit', 'training_yard', 'arena_armory']),
    primarySubBiome: 'copper_uplands',
    subBiomes: Object.freeze(['copper_uplands', 'terracotta_canyon', 'basalt_gorge']),
    recommendedRadiusM: 1.4,
    spacingHintM: 8,
  }),
  arn_champion_victory_laurel_arch: Object.freeze({
    polityId: 'kingdom_morningstar',
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_morningstar_dawncrest',
    stationRole: 'victory_podium_arch',
    zoneRoles: Object.freeze(['tournament_ground', 'ceremonial_dais', 'plaza_square']),
    primarySubBiome: 'wildflower_meadow',
    subBiomes: Object.freeze(['wildflower_meadow', 'windward_meadows', 'plaza_square']),
    recommendedRadiusM: 1.85,
    spacingHintM: 18,
  }),
  arn_colosseum_bronze_war_gong: Object.freeze({
    polityId: 'marches_ironthorn',
    capitalCityId: 'capital_ironthorn_frostgate',
    hubSiteId: 'capital_ironthorn_frostgate',
    stationRole: 'arena_signal_gong',
    zoneRoles: Object.freeze(['gladiator_pit', 'colosseum_tier', 'muster_yard']),
    primarySubBiome: 'alpine_snowpeak',
    subBiomes: Object.freeze(['alpine_snowpeak', 'snow_divide', 'white_horn_foothills']),
    recommendedRadiusM: 1.65,
    spacingHintM: 14,
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'arn_jousting_tilt_barrier_and_lances',
    name: '皇家蓝象牙白比武护栏与长枪架',
    nameEn: 'Jousting Tilt Barrier and Lances',
    role: 'jousting_tilt_barrier',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.DECOR,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 6,
    vs: ARENA_VS,
    bounds: {
      min: { x: -1.62, y: 0, z: -0.6 },
      max: { x: 1.62, y: 2.16, z: 0.6 },
    },
    materialKeys: ['ashlar', 'brass', 'endgrain', 'fabric', 'foliage', 'iron', 'sand', 'silk', 'stone', 'timber'],
    sockets: [
      { id: 'tilt_lance_rack', label: 'Striped Jousting Lance Rack', role: 'interact', pos: [1.05, 0.96, 0.42], yawRad: Math.PI },
      { id: 'tilt_heraldic_shield', label: 'Leaning Morningstar Kite Shield', role: 'inspect', pos: [-0.45, 0.48, 0.36], yawRad: Math.PI },
      { id: 'tilt_rosin_keg', label: 'Dry Chalk and Rosin Keg', role: 'storage', pos: [-1.14, 0.42, -0.3], yawRad: 0 },
    ],
  },
  {
    id: 'arn_royal_tournament_viewing_box',
    name: '皇家比武锦帐观礼台',
    nameEn: 'Royal Tournament Viewing Box',
    role: 'royal_viewing_box',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.DECOR,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 4,
    vs: ARENA_VS,
    bounds: {
      min: { x: -1.68, y: 0, z: -1.02 },
      max: { x: 1.68, y: 3.12, z: 1.02 },
    },
    materialKeys: ['ashlar', 'brass', 'endgrain', 'fabric', 'foliage', 'fur', 'iron', 'silk', 'stone', 'timber'],
    sockets: [
      { id: 'viewing_box_left_throne', label: 'Left Gilded Spectator Seat', role: 'sit', pos: [-0.6, 0.96, 0.06], yawRad: Math.PI },
      { id: 'viewing_box_right_throne', label: 'Right Gilded Spectator Seat', role: 'sit', pos: [0.6, 0.96, 0.06], yawRad: Math.PI },
      { id: 'viewing_box_rear_steps', label: 'Rear Carpeted Dais Stairs', role: 'interact', pos: [0, 0.36, -0.84], yawRad: 0 },
      { id: 'viewing_box_heraldic_scroll', label: 'Tournament Charter Side Table', role: 'inspect', pos: [0, 1.05, 0.12], yawRad: Math.PI },
    ],
  },
  {
    id: 'arn_gladiator_wheel_weapon_rack',
    name: '角斗士铁箍轮式兵刃架',
    nameEn: 'Gladiator Wheel Weapon Rack',
    role: 'arena_weapon_carousel',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.DISPLAY_SHELF,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 5,
    vs: ARENA_VS,
    bounds: {
      min: { x: -0.96, y: 0, z: -0.78 },
      max: { x: 0.96, y: 2.28, z: 0.78 },
    },
    materialKeys: ['ashlar', 'brass', 'endgrain', 'fabric', 'forged_metal', 'fur', 'iron', 'sand', 'stone', 'timber'],
    sockets: [
      { id: 'weapon_wheel_broadswords', label: 'Radial Broadswords and Axes Tier', role: 'interact', pos: [0, 1.44, 0.54], yawRad: Math.PI },
      { id: 'weapon_wheel_trident', label: 'Steel Gladiator Trident', role: 'inspect', pos: [0.48, 1.08, 0.42], yawRad: Math.PI },
      { id: 'weapon_wheel_buckler', label: 'Studded Arena Buckler Rack', role: 'storage', pos: [-0.45, 0.36, 0.36], yawRad: Math.PI },
    ],
  },
  {
    id: 'arn_champion_victory_laurel_arch',
    name: '冠军凯旋桂冠拱门与颁奖台',
    nameEn: 'Champion Victory Laurel Arch',
    role: 'victory_podium_arch',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.DECOR,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 4,
    vs: ARENA_VS,
    bounds: {
      min: { x: -1.5, y: 0, z: -0.72 },
      max: { x: 1.5, y: 3.12, z: 0.72 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'fabric', 'foliage', 'forged_metal', 'iron', 'silk', 'stone', 'timber'],
    sockets: [
      { id: 'laurel_arch_trophy_chalice', label: 'Gilded Champion Trophy Chalice', role: 'inspect', pos: [0, 1.2, 0.06], yawRad: Math.PI },
      { id: 'laurel_arch_left_brazier', label: 'Left Amber Victory Brazier', role: 'toggle_light', pos: [-1.26, 1.14, 0.36], yawRad: Math.PI },
      { id: 'laurel_arch_right_brazier', label: 'Right Amber Victory Brazier', role: 'toggle_light', pos: [1.23, 1.14, 0.36], yawRad: Math.PI },
    ],
  },
  {
    id: 'arn_colosseum_bronze_war_gong',
    name: '斗兽场铁荆青铜战锣',
    nameEn: 'Colosseum Bronze War Gong',
    role: 'arena_signal_gong',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.DECOR,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 5,
    vs: ARENA_VS,
    bounds: {
      min: { x: -1.26, y: 0, z: -0.72 },
      max: { x: 1.26, y: 2.76, z: 0.72 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal', 'fur', 'iron', 'snow', 'stone', 'timber'],
    sockets: [
      { id: 'war_gong_strike_boss', label: 'Hammered Bronze Gong Boss', role: 'interact', pos: [0, 1.17, 0.18], yawRad: Math.PI },
      { id: 'war_gong_striker_mallet', label: 'Leather-Headed Striker Mallet', role: 'interact', pos: [0.78, 0.54, 0.36], yawRad: Math.PI },
      { id: 'war_gong_ember_sconce', label: 'Iron Ember Signal Sconces', role: 'toggle_light', pos: [-0.96, 1.68, 0.12], yawRad: Math.PI },
    ],
  },
]);

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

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
  const { id, name, nameEn, role, functionalSlotType, requiresFrontAccessClearance, maxSlopeDeg, vs } = spec;
  const rawBuild = BUILDERS[id];
  const arenaPropLink = ARENA_PROP_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = round4(bounds.max.x - bounds.min.x);
  const heightM = round4(bounds.max.y - bounds.min.y);
  const depthM = round4(bounds.max.z - bounds.min.z);
  const footprintW = Math.max(1, Math.ceil(widthM));
  const footprintD = Math.max(1, Math.ceil(depthM));
  const lore = `${name} (${nameEn}), grand tournament and arena spectacle prop for ${arenaPropLink.polityId} sculpted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([
    'guild_training_and_arena_props',
    'tournament_arena',
    'colosseum_spectacle',
    arenaPropLink.polityId,
    arenaPropLink.primarySubBiome,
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
      tag: CATEGORY,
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
    elevationDeg: 25,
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
    footprintRadiusM: arenaPropLink.recommendedRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg,
    clearanceRadiusM: arenaPropLink.recommendedRadiusM,
    polityId: arenaPropLink.polityId,
    preferredBiomes: arenaPropLink.subBiomes,
    zoneRoles: arenaPropLink.zoneRoles,
    role,
  });

  const interactionSockets = Object.freeze(spec.sockets.map((s) => Object.freeze({
    id: s.id,
    label: s.label,
    role: s.role,
    approachLocal: Object.freeze({
      position: Object.freeze({
        x: s.pos[0],
        y: s.pos[1],
        z: +(s.pos[2] + (s.yawRad === 0 ? -0.35 : 0.35)).toFixed(3),
      }),
      yawRad: s.yawRad,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: s.pos[0], y: s.pos[1], z: s.pos[2] }),
      yawRad: s.yawRad,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({
        x: s.pos[0],
        y: s.pos[1],
        z: +(s.pos[2] + (s.yawRad === 0 ? -0.55 : 0.55)).toFixed(3),
      }),
      yawRad: s.yawRad,
    }),
  })));

  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW,
    footprintD,
    heightM,
    voxelSize: vs,
    voxelSizeMeters: vs,
    requiresFrontAccessClearance,
    forbidStaticWater: true,
    arenaPropLink,
    interactionSockets,
    colliders,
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
    const inst = new PlaceableInteriorFurnishingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      functionalSlotType,
      footprintW,
      footprintD,
      heightM,
      voxelSize: vs,
      requiresFrontAccessClearance,
    });
    inst.polityId = arenaPropLink.polityId;
    inst.zoneRoles = arenaPropLink.zoneRoles;
    return inst;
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
    forbidStaticWater: true,
    polityId: arenaPropLink.polityId,
    biome: arenaPropLink.primarySubBiome,
    arenaPropLink,
    dimensions,
    placement,
    furnishingMeta,
    interactionSockets,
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

export function verifyGuildTrainingAndArenaPropsPackContract() {
  return validateAssetPackDescriptor(pack);
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: ARENA_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  arenaPropLinks: ARENA_PROP_LINKS,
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
