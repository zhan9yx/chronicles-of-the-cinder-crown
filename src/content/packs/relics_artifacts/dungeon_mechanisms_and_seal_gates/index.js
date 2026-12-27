/**
 * @file src/content/packs/relics_artifacts/dungeon_mechanisms_and_seal_gates/index.js
 * Lazy zero-Three.js RPG Dungeon Mechanisms, Sealed Runic Vault Doors &
 * Clockwork Trap Arches pack (`pack_dungeon_mechanisms_and_seal_gates`,
 * domain: 'furnishings', 5 assets @ 0.03m).
 *
 * Exports `DUNGEON_MECHANISM_LINKS`, `ENTRIES`, `pack`, and
 * `verifyDungeonMechanismsAndSealGatesPackContract`.
 * Pure JS, zero external engine imports, zero matte fallback, zero static
 * fluids.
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
import { VOXEL_SIZE } from './shared.js';
import { MECHANISMS_A_BUILDERS } from './mechanismsA.js';
import { MECHANISMS_B_BUILDERS } from './mechanismsB.js';

export const PACK_ID = 'pack_dungeon_mechanisms_and_seal_gates';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const DUNGEON_MECHANISM_POLITY_IDS = Object.freeze([
  'commonwealth_copperanvil',
  'sunspire_sultanate',
  'silver_spire_academy',
  'neutral_sunken_bell_order',
  'cinder_abyss_cult',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...MECHANISMS_A_BUILDERS,
  ...MECHANISMS_B_BUILDERS,
});

/**
 * Direct mapping from each dungeon mechanism or sealed gate to its canonical
 * polity/faction owner, world-atlas anchor site & road, preferred sub-biomes,
 * emissive lighting metadata, and dry-shell invariants.
 */
export const DUNGEON_MECHANISM_LINKS = Object.freeze({
  dng_clockwork_pendulum_blade_arch: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    factionIds: Object.freeze(['commonwealth_copperanvil']),
    capitalCityId: 'capital_copperanvil_ironvein',
    hubSiteId: 'capital_copperanvil_ironvein',
    roadIds: Object.freeze(['west_trade', 'copper_crest_road']),
    primarySubBiome: 'deepwell_underdark_cavern',
    subBiomes: Object.freeze(['deepwell_underdark_cavern', 'basalt_gorge']),
    mechanismRole: 'clockwork_pendulum_blade_arch',
    zoneRoles: Object.freeze(['trap_corridor', 'dwarven_delve', 'vault_approach']),
    hasEmissive: true,
    emissiveHex: '#eca034',
    kelvin: 2500,
    lightTone: 'amber_clockwork_sconce',
    forbidStaticWater: true,
    recommendedRadiusM: 1.9,
    spacingHintM: 12,
  }),
  dng_pressure_plate_dart_wall_shrine: Object.freeze({
    polityId: 'sunspire_sultanate',
    factionIds: Object.freeze(['sunspire_sultanate']),
    capitalCityId: null,
    hubSiteId: 'town_caravan_crossing',
    roadIds: Object.freeze(['west_trade']),
    primarySubBiome: 'amber_canyon_badlands',
    subBiomes: Object.freeze(['amber_canyon_badlands']),
    mechanismRole: 'pressure_plate_dart_wall_shrine',
    zoneRoles: Object.freeze(['tomb_corridor', 'trap_shrine', 'buried_crypt']),
    hasEmissive: true,
    emissiveHex: '#f0b238',
    kelvin: 2600,
    lightTone: 'amber_warning_rune',
    forbidStaticWater: true,
    recommendedRadiusM: 2.0,
    spacingHintM: 12,
  }),
  dng_runic_seal_vault_doorway: Object.freeze({
    polityId: 'silver_spire_academy',
    factionIds: Object.freeze(['silver_spire_academy']),
    capitalCityId: null,
    hubSiteId: 'town_observatory',
    roadIds: Object.freeze(['north_pass']),
    primarySubBiome: 'ancient_dense_pinewood',
    subBiomes: Object.freeze(['ancient_dense_pinewood']),
    mechanismRole: 'runic_seal_vault_doorway',
    zoneRoles: Object.freeze(['sealed_vault', 'boss_antechamber', 'arcane_sanctum']),
    hasEmissive: true,
    emissiveHex: '#4cbcf0',
    kelvin: 8400,
    lightTone: 'cerulean_arcane_ring_seal',
    forbidStaticWater: true,
    recommendedRadiusM: 2.0,
    spacingHintM: 14,
  }),
  dng_sunken_bell_iron_portcullis_gate: Object.freeze({
    polityId: 'neutral_sunken_bell_order',
    factionIds: Object.freeze(['neutral_sunken_bell_order']),
    capitalCityId: null,
    hubSiteId: 'town_mistfen',
    roadIds: Object.freeze(['east_mere_road']),
    primarySubBiome: 'mistfen_willow_mire',
    subBiomes: Object.freeze(['mistfen_willow_mire']),
    mechanismRole: 'sunken_bell_iron_portcullis_gate',
    zoneRoles: Object.freeze(['crypt_gatehouse', 'catacomb_entry', 'bell_sanctum']),
    hasEmissive: true,
    emissiveHex: '#68e4b6',
    kelvin: 6200,
    lightTone: 'pale_jade_vigil_sconce',
    forbidStaticWater: true,
    recommendedRadiusM: 1.95,
    spacingHintM: 14,
  }),
  dng_cinder_obsidian_brazier_lock_altar: Object.freeze({
    polityId: 'cinder_abyss_cult',
    factionIds: Object.freeze(['cinder_abyss_cult']),
    capitalCityId: null,
    hubSiteId: 'town_copper_springs',
    roadIds: Object.freeze(['copper_crest_road']),
    primarySubBiome: 'cinder_charred_thicket',
    subBiomes: Object.freeze(['cinder_charred_thicket']),
    mechanismRole: 'cinder_obsidian_brazier_lock_altar',
    zoneRoles: Object.freeze(['puzzle_lock_altar', 'boss_sanctum', 'ember_vault']),
    hasEmissive: true,
    emissiveHex: '#e46e1c',
    kelvin: 2100,
    lightTone: 'molten_amber_dry_ember_coal',
    forbidStaticWater: true,
    recommendedRadiusM: 2.1,
    spacingHintM: 14,
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'dng_clockwork_pendulum_blade_arch',
    name: '铜砧玄武岩齿轮巨镰钟摆拱门',
    nameEn: 'Clockwork Pendulum Blade Arch',
    role: 'clockwork_pendulum_blade_arch',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.DECOR,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 4,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -1.5, y: 0, z: -0.66 },
      max: { x: 1.5, y: 3.18, z: 0.66 },
    },
    contributionSpec: Object.freeze({
      comfortScoreDelta: 4,
      lightRadiusM: 3.5,
    }),
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'forged_metal', 'glaze', 'iron', 'metal', 'soil', 'stone', 'timber'],
    sockets: [
      { id: 'pendulum_slot_center', label: 'Blade Track Threshold Slot', role: 'inspect', pos: [0.0, 0.24, 0.36], yawRad: Math.PI },
      { id: 'pendulum_counterweight_w', label: 'West Pier Counterweight Housing', role: 'interact', pos: [-1.29, 1.26, 0.0], yawRad: -Math.PI * 0.5 },
      { id: 'pendulum_sconce_e', label: 'East Pier Amber Sconce Cage', role: 'toggle_light', pos: [1.14, 1.26, 0.51], yawRad: Math.PI },
    ],
  },
  {
    id: 'dng_pressure_plate_dart_wall_shrine',
    name: '日尖琥珀砂岩胡狼头飞镖机关墙',
    nameEn: 'Pressure Plate Dart Wall Shrine',
    role: 'pressure_plate_dart_wall_shrine',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.DECOR,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 4,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -1.38, y: 0, z: -1.08 },
      max: { x: 1.38, y: 2.64, z: 1.08 },
    },
    contributionSpec: Object.freeze({
      comfortScoreDelta: 5,
      lightRadiusM: 4.0,
    }),
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'forged_metal', 'glaze', 'iron', 'sand', 'stone', 'tile', 'timber'],
    sockets: [
      { id: 'dart_pressure_plate', label: 'Beveled Stone Pressure Plate', role: 'interact', pos: [0.0, 0.18, 0.42], yawRad: Math.PI },
      { id: 'dart_jackal_center', label: 'Central Bronze Jackal Dart Port', role: 'inspect', pos: [0.0, 1.2, -0.09], yawRad: Math.PI },
      { id: 'dart_corner_brazier', label: 'Forecourt Dry Ember Brazier', role: 'toggle_light', pos: [-1.02, 0.69, 0.87], yawRad: Math.PI },
    ],
  },
  {
    id: 'dng_runic_seal_vault_doorway',
    name: '银塔苍蓝三重符环圆形秘库门',
    nameEn: 'Runic Seal Vault Doorway',
    role: 'runic_seal_vault_doorway',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.LIGHTING,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 3,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -1.5, y: 0, z: -0.6 },
      max: { x: 1.5, y: 3.24, z: 0.6 },
    },
    contributionSpec: Object.freeze({
      comfortScoreDelta: 10,
      lightRadiusM: 6.5,
    }),
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'foliage', 'forged_metal', 'glass', 'glaze', 'iron', 'metal', 'stone'],
    sockets: [
      { id: 'vault_keyhole_medallion', label: 'Central Arcane Keyhole Medallion', role: 'interact', pos: [0.0, 1.56, 0.24], yawRad: Math.PI },
      { id: 'vault_rear_handwheel', label: 'Interior Geared Locking Handwheel', role: 'interact', pos: [0.0, 1.56, -0.45], yawRad: 0 },
      { id: 'vault_seal_lantern', label: 'West Pilaster Arcane Lantern Slit', role: 'toggle_light', pos: [-1.23, 1.14, 0.36], yawRad: Math.PI },
    ],
  },
  {
    id: 'dng_sunken_bell_iron_portcullis_gate',
    name: '沉钟修会苔石哥特铁栅吊钟门',
    nameEn: 'Sunken Bell Iron Portcullis Gate',
    role: 'sunken_bell_iron_portcullis_gate',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.DECOR,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 5,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -1.5, y: 0, z: -0.72 },
      max: { x: 1.5, y: 3.42, z: 0.72 },
    },
    contributionSpec: Object.freeze({
      comfortScoreDelta: 6,
      lightRadiusM: 4.5,
    }),
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'endgrain', 'foliage', 'forged_metal', 'iron', 'soil', 'stone', 'timber'],
    sockets: [
      { id: 'portcullis_winch_w', label: 'West Pier Chain Winch Crank', role: 'interact', pos: [-1.17, 0.9, 0.6], yawRad: Math.PI },
      { id: 'portcullis_winch_e', label: 'East Pier Chain Winch Crank', role: 'interact', pos: [1.17, 0.9, 0.6], yawRad: Math.PI },
      { id: 'portcullis_sunken_bell', label: 'Overhead Tarnished Bronze Belfry Bell', role: 'inspect', pos: [0.0, 2.76, 0.0], yawRad: Math.PI },
    ],
  },
  {
    id: 'dng_cinder_obsidian_brazier_lock_altar',
    name: '灰烬黑曜石三炉导能锁钥祭台',
    nameEn: 'Cinder Obsidian Brazier Lock Altar',
    role: 'cinder_obsidian_brazier_lock_altar',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.LIGHTING,
    requiresFrontAccessClearance: false,
    maxSlopeDeg: 5,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -1.29, y: 0, z: -1.44 },
      max: { x: 1.29, y: 2.04, z: 1.44 },
    },
    contributionSpec: Object.freeze({
      comfortScoreDelta: 8,
      lightRadiusM: 7.0,
    }),
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'forged_metal', 'glaze', 'iron', 'metal', 'soil', 'stone'],
    sockets: [
      { id: 'altar_key_socket', label: 'Obsidian Boss-Key Socket Plinth', role: 'interact', pos: [0.0, 1.74, 0.0], yawRad: Math.PI },
      { id: 'altar_brazier_sw', label: 'Front-Left Dry Ember Brazier', role: 'toggle_light', pos: [-0.9, 0.96, 0.54], yawRad: Math.PI },
      { id: 'altar_brazier_se', label: 'Front-Right Dry Ember Brazier', role: 'toggle_light', pos: [0.9, 0.96, 0.54], yawRad: Math.PI },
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
  const {
    id,
    name,
    nameEn,
    role,
    functionalSlotType,
    requiresFrontAccessClearance,
    maxSlopeDeg,
    vs,
    contributionSpec,
  } = spec;
  const rawBuild = BUILDERS[id];
  const mechanismLink = DUNGEON_MECHANISM_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = round4(bounds.max.x - bounds.min.x);
  const heightM = round4(bounds.max.y - bounds.min.y);
  const depthM = round4(bounds.max.z - bounds.min.z);
  const footprintW = Math.max(1, Math.ceil(widthM));
  const footprintD = Math.max(1, Math.ceil(depthM));
  const fluidContainers = Object.freeze([]);
  const lore = `${name} (${nameEn}), interactive RPG dungeon mechanism and sealed threshold setpiece for ${mechanismLink.primarySubBiome} (${mechanismLink.polityId}) crafted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([
    'dungeon_mechanisms_and_seal_gates',
    'dungeon_mechanism',
    'seal_gate',
    mechanismLink.polityId,
    mechanismLink.primarySubBiome,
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
    declaredDrawCalls: Math.min(2, cap.maxDrawCalls),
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
    azimuthDeg: 36,
    elevationDeg: 22,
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
    footprintRadiusM: mechanismLink.recommendedRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg,
    clearanceRadiusM: mechanismLink.recommendedRadiusM,
    polityId: mechanismLink.polityId,
    preferredBiomes: mechanismLink.subBiomes,
    zoneRoles: mechanismLink.zoneRoles,
    roadIds: mechanismLink.roadIds,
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
    fluidContainers,
    mechanismLink,
    interactionSockets,
    colliders,
  });

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = rawBuild(innerCtx);
    if (handle && typeof handle === 'object') {
      if (handle.craftTier !== 'v3_mastercraft') {
        const desc = Object.getOwnPropertyDescriptor(handle, 'craftTier');
        if (!desc ? Object.isExtensible(handle) : desc.writable) handle.craftTier = 'v3_mastercraft';
      }
      if (handle.forbidStaticWater !== true) handle.forbidStaticWater = true;
      if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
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
      ...(contributionSpec ? { contributionSpec } : {}),
    });
    inst.polityId = mechanismLink.polityId;
    inst.zoneRoles = mechanismLink.zoneRoles;
    inst.forbidStaticWater = true;
    inst.fluidContainers = fluidContainers;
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
    fluidContainers,
    polityId: mechanismLink.polityId,
    biome: mechanismLink.primarySubBiome,
    mechanismLink,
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

export function verifyDungeonMechanismsAndSealGatesPackContract() {
  return validateAssetPackDescriptor(pack);
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: DUNGEON_MECHANISM_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  dungeonMechanismLinks: DUNGEON_MECHANISM_LINKS,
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
