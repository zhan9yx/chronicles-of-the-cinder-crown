/**
 * @file src/content/packs/props_civic/military_camp_and_training/index.js
 * Lazy zero-Three.js civic garrison & training ground pack
 * (`pack_military_camp_and_training`, 5 structures).
 *
 * Covers royal knight command pavilions, archery butt lines, quintain combat
 * sparring dummies, portable campaign field forge wagons, and Ironthorn
 * spiked cheval-de-frise frontier ramparts.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static baked fluids.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { MILITARY_CAMP_A_BUILDERS } from './militaryCampA.js';
import { MILITARY_CAMP_B_BUILDERS } from './militaryCampB.js';

export const PACK_ID = 'pack_military_camp_and_training';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const MILITARY_POLITY_IDS = Object.freeze([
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
  ...MILITARY_CAMP_A_BUILDERS,
  ...MILITARY_CAMP_B_BUILDERS,
});

/**
 * Direct mapping from each garrison, pavilion, training, or frontier defense
 * structure to its canonical polity, verified hub site, zone roles (guard
 * barracks, frontier outposts, raid muster squares), and preferred sub-biomes.
 */
export const MILITARY_CAMP_LINKS = Object.freeze({
  mil_morningstar_knight_command_pavilion: Object.freeze({
    polityId: 'kingdom_morningstar',
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_morningstar_dawncrest',
    stationRole: 'command_pavilion',
    zoneRoles: Object.freeze(['raid_muster_square', 'guard_barracks', 'frontier_outpost']),
    primarySubBiome: 'windward_meadows',
    subBiomes: Object.freeze(['windward_meadows', 'wildflower_meadow', 'alluvial']),
    recommendedRadiusM: 3.4,
    spacingHintM: 18,
  }),
  mil_archery_butts_and_quiver_line: Object.freeze({
    polityId: 'kingdom_morningstar',
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_morningstar_dawncrest',
    stationRole: 'archery_training_range',
    zoneRoles: Object.freeze(['guard_barracks', 'raid_muster_square', 'frontier_outpost']),
    primarySubBiome: 'windward_meadows',
    subBiomes: Object.freeze(['windward_meadows', 'wildflower_meadow', 'highland_windswept_larch']),
    recommendedRadiusM: 2.8,
    spacingHintM: 14,
  }),
  mil_sword_sparring_dummy_pell: Object.freeze({
    polityId: 'kingdom_morningstar',
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_morningstar_dawncrest',
    stationRole: 'melee_sparring_pell',
    zoneRoles: Object.freeze(['guard_barracks', 'raid_muster_square', 'frontier_outpost']),
    primarySubBiome: 'windward_meadows',
    subBiomes: Object.freeze(['windward_meadows', 'wildflower_meadow', 'terracotta_canyon']),
    recommendedRadiusM: 2.0,
    spacingHintM: 10,
  }),
  mil_garrison_field_forge_wagon: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    capitalCityId: 'capital_copperanvil_ironvein',
    hubSiteId: 'capital_copperanvil_ironvein',
    stationRole: 'campaign_field_forge',
    zoneRoles: Object.freeze(['raid_muster_square', 'frontier_outpost', 'guard_barracks']),
    primarySubBiome: 'copper_uplands',
    subBiomes: Object.freeze(['copper_uplands', 'windward_meadows', 'highland_windswept_larch', 'terracotta_canyon']),
    recommendedRadiusM: 2.6,
    spacingHintM: 16,
  }),
  mil_ironthorn_spiked_cheval_wall: Object.freeze({
    polityId: 'marches_ironthorn',
    capitalCityId: 'capital_ironthorn_frostgate',
    hubSiteId: 'capital_ironthorn_frostgate',
    stationRole: 'defensive_cheval_rampart',
    zoneRoles: Object.freeze(['frontier_outpost', 'raid_muster_square', 'guard_barracks']),
    primarySubBiome: 'alpine_snowpeak',
    subBiomes: Object.freeze(['alpine_snowpeak', 'snow_divide', 'white_horn_foothills', 'white_horn_range']),
    recommendedRadiusM: 2.8,
    spacingHintM: 8,
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'mil_morningstar_knight_command_pavilion',
    name: '晨星骑士团绯白帅帐',
    nameEn: 'Morningstar Knight Command Pavilion',
    role: 'command_pavilion',
    functionalSlotType: 'counter',
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 8,
    vs: 0.04,
    bounds: {
      min: { x: -2.5, y: 0, z: -2.24 },
      max: { x: 2.5, y: 4.4, z: 2.24 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'fabric', 'foliage', 'forged_metal', 'glass', 'iron', 'silk', 'stone', 'thatch', 'timber'],
    sockets: [
      { id: 'command_war_map', label: 'War Map Table', role: 'inspect', pos: [0, 0.8, 0.24], yawRad: Math.PI },
      { id: 'pavilion_entrance', label: 'Command Flap Entrance', role: 'enter', pos: [0, 0, 2.65], yawRad: Math.PI },
      { id: 'lance_rack', label: 'Tilting Lance Rack', role: 'interact', pos: [1.04, 0, 0.24], yawRad: -Math.PI * 0.5 },
    ],
  },
  {
    id: 'mil_archery_butts_and_quiver_line',
    name: '军营草靶与箭筒靶线',
    nameEn: 'Archery Butts and Quiver Line',
    role: 'archery_training_range',
    functionalSlotType: 'decor',
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 10,
    vs: 0.025,
    bounds: {
      min: { x: -2.1125, y: 0, z: -0.8375 },
      max: { x: 2.1125, y: 1.9, z: 0.8375 },
    },
    materialKeys: ['endgrain', 'fabric', 'feather', 'foliage', 'forged_metal', 'fur', 'iron', 'silk', 'soil', 'thatch', 'timber'],
    sockets: [
      { id: 'firing_line_center', label: 'Archery Firing Line', role: 'train', pos: [0, 0, 1.35], yawRad: Math.PI },
      { id: 'quiver_refill', label: 'Leather Quiver Bucket', role: 'interact', pos: [1.52, 0.45, 0.55], yawRad: Math.PI },
    ],
  },
  {
    id: 'mil_sword_sparring_dummy_pell',
    name: '铁盔沙袋练剑木人桩',
    nameEn: 'Sword Sparring Dummy Pell',
    role: 'melee_sparring_pell',
    functionalSlotType: 'decor',
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 10,
    vs: 0.025,
    bounds: {
      min: { x: -1.2875, y: 0, z: -0.9375 },
      max: { x: 1.2875, y: 2.15, z: 0.9375 },
    },
    materialKeys: ['brass', 'endgrain', 'fabric', 'foliage', 'forged_metal', 'fur', 'iron', 'sand', 'silk', 'thatch', 'timber'],
    sockets: [
      { id: 'sparring_pell_front', label: 'Quintain Sparring Front', role: 'train', pos: [-0.4, 0, 1.1], yawRad: Math.PI },
      { id: 'practice_sword_rack', label: 'Practice Sword Rack', role: 'interact', pos: [0.78, 0.85, 0.72], yawRad: Math.PI },
    ],
  },
  {
    id: 'mil_garrison_field_forge_wagon',
    name: '驻军随营铁匠炉篷车',
    nameEn: 'Garrison Field Forge Wagon',
    role: 'campaign_field_forge',
    functionalSlotType: 'workbench_anvil',
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 9,
    vs: 0.025,
    bounds: {
      min: { x: -1.875, y: 0, z: -0.9625 },
      max: { x: 1.875, y: 2.525, z: 0.9625 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'fabric', 'forged_metal', 'fur', 'glass', 'iron', 'stone', 'tile', 'timber'],
    sockets: [
      { id: 'forge_hearth_front', label: 'Coal Forge Hearth', role: 'craft', pos: [-0.18, 1.05, 1.18], yawRad: Math.PI },
      { id: 'field_anvil_station', label: 'Bolted Field Anvil', role: 'craft', pos: [1.0, 1.4, 1.18], yawRad: Math.PI },
      { id: 'bellows_handles', label: 'Double-Handled Bellows', role: 'interact', pos: [-1.35, 1.25, 0.0], yawRad: Math.PI * 0.5 },
    ],
  },
  {
    id: 'mil_ironthorn_spiked_cheval_wall',
    name: '铁荆拒马铁刺防壁',
    nameEn: 'Ironthorn Spiked Cheval Wall',
    role: 'defensive_cheval_rampart',
    functionalSlotType: 'decor',
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 14,
    vs: 0.025,
    bounds: {
      min: { x: -2.1625, y: 0, z: -0.775 },
      max: { x: 2.1625, y: 2.625, z: 0.775 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'endgrain', 'foliage', 'forged_metal', 'iron', 'metal', 'silk', 'snow', 'stone', 'timber'],
    sockets: [
      { id: 'rear_firing_step', label: 'Rear Timber Firing Step', role: 'guard', pos: [0, 0.68, -0.58], yawRad: 0 },
      { id: 'watch_torch_bracket', label: 'Blue-Teal Watch Torch', role: 'interact', pos: [1.4, 1.85, 0.5], yawRad: Math.PI },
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
  const militaryCampLink = MILITARY_CAMP_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = round4(bounds.max.x - bounds.min.x);
  const heightM = round4(bounds.max.y - bounds.min.y);
  const depthM = round4(bounds.max.z - bounds.min.z);
  const footprintW = Math.max(1, Math.ceil(widthM));
  const footprintD = Math.max(1, Math.ceil(depthM));
  const lore = `${name} (${nameEn}), military camp and garrison training structure for ${militaryCampLink.polityId} sculpted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([
    'military_camp_and_training',
    'garrison',
    'guard_barracks',
    'frontier_outpost',
    'raid_muster_square',
    militaryCampLink.polityId,
    militaryCampLink.primarySubBiome,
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
    footprintRadiusM: militaryCampLink.recommendedRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg,
    clearanceRadiusM: militaryCampLink.recommendedRadiusM,
    polityId: militaryCampLink.polityId,
    preferredBiomes: militaryCampLink.subBiomes,
    zoneRoles: militaryCampLink.zoneRoles,
    role,
  });

  const interactionSockets = Object.freeze(spec.sockets.map((s) => Object.freeze({
    id: s.id,
    label: s.label,
    role: s.role,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: s.pos[0], y: s.pos[1], z: +(s.pos[2] + (s.yawRad === 0 ? -0.35 : 0.35)).toFixed(3) }),
      yawRad: s.yawRad,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: s.pos[0], y: s.pos[1], z: s.pos[2] }),
      yawRad: s.yawRad,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: s.pos[0], y: s.pos[1], z: +(s.pos[2] + (s.yawRad === 0 ? -0.55 : 0.55)).toFixed(3) }),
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
    militaryCampLink,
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
    inst.polityId = militaryCampLink.polityId;
    inst.zoneRoles = militaryCampLink.zoneRoles;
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
    polityId: militaryCampLink.polityId,
    biome: militaryCampLink.primarySubBiome,
    militaryCampLink,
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

export function verifyMilitaryCampAndTrainingPackContract() {
  return validateAssetPackDescriptor(pack);
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: MILITARY_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  militaryCampLinks: MILITARY_CAMP_LINKS,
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
