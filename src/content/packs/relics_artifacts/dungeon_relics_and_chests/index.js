/**
 * @file src/content/packs/relics_artifacts/dungeon_relics_and_chests/index.js
 * Lazy zero-Three.js aggregation pack (`pack_dungeon_relics_and_chests`, 6 iconic
 * dungeon reward chests, field upgrade shrines, and fast-travel waystone obelisk)
 * completing the T1-T3 lair raid and open-world exploration progression loop.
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
import { CHESTS_AND_SHRINES_A_BUILDERS } from './chestsAndShrinesA.js';
import { CHESTS_AND_SHRINES_B_BUILDERS } from './chestsAndShrinesB.js';

export const PACK_ID = 'pack_dungeon_relics_and_chests';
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

const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...CHESTS_AND_SHRINES_A_BUILDERS,
  ...CHESTS_AND_SHRINES_B_BUILDERS,
});

/**
 * Direct mapping from each dungeon reward chest, shrine, and waystone obelisk
 * to its T1-T3 lair tier, progression role, and gameplay interaction hook.
 */
export const REWARD_INTERACTION_LINKS = Object.freeze({
  rel_chest_ironbound_raider_hoard: Object.freeze({
    lairTier: 'T2',
    shrineRole: 'loot_chest',
    interactionHook: 'open_reward_chest',
    lootTableId: 'loot_t2_warband_raider_hoard',
    requiresKeyOrClear: true,
    functionalSlotType: 'storage_chest',
    recommendedRadiusM: 1.8,
    dryFluidShell: false,
    roleSummary: 'Oak-and-iron T2 warband hoard chest rewarding cleared bandit watchposts, goblin towers, and orc camps.',
  }),
  rel_chest_gilded_royal_reliquary: Object.freeze({
    lairTier: 'T3',
    shrineRole: 'boss_vault_chest',
    interactionHook: 'open_boss_reliquary',
    lootTableId: 'loot_t3_morningstar_royal_reliquary',
    requiresKeyOrClear: true,
    functionalSlotType: 'storage_chest',
    recommendedRadiusM: 2.0,
    dryFluidShell: false,
    roleSummary: 'Ornate Morningstar limestone and gilded-brass T3 boss vault coffer holding royal relics and enchanted armaments.',
  }),
  rel_chest_drow_obsidian_strongbox: Object.freeze({
    lairTier: 'T3',
    shrineRole: 'underdark_strongbox',
    interactionHook: 'unseal_obsidian_strongbox',
    lootTableId: 'loot_t3_drow_underdark_strongbox',
    requiresKeyOrClear: true,
    functionalSlotType: 'storage_chest',
    recommendedRadiusM: 1.9,
    dryFluidShell: false,
    roleSummary: 'Sharp-faceted Underdark basalt and wrought-silver strongbox sealed by a glowing violet spider-sigil lock.',
  }),
  rel_shrine_wayfarer_healing_font: Object.freeze({
    lairTier: 'T1-T3',
    shrineRole: 'healing_shrine',
    interactionHook: 'commune_healing_font',
    lootTableId: null,
    requiresKeyOrClear: false,
    functionalSlotType: 'decor',
    recommendedRadiusM: 2.6,
    dryFluidShell: true,
    roleSummary: 'Roadside mossy limestone blessing font with dry glazed mosaic bowl and emerald dew-orb restoring vigor and cleansing afflictions.',
  }),
  rel_shrine_cinder_forge_anvil_altar: Object.freeze({
    lairTier: 'T2-T3',
    shrineRole: 'field_upgrade_forge',
    interactionHook: 'temper_gear_at_forge',
    lootTableId: null,
    requiresKeyOrClear: false,
    functionalSlotType: 'workbench_anvil',
    recommendedRadiusM: 2.6,
    dryFluidShell: true,
    roleSummary: 'Ancient runic basalt cleft ember hearth, horned steel anvil, tongs rack, and dry oak quench bucket for field repair and tempering.',
  }),
  rel_shrine_astral_fasttravel_obelisk: Object.freeze({
    lairTier: 'T1-T3',
    shrineRole: 'fast_travel_waystone',
    interactionHook: 'attune_fast_travel_waystone',
    lootTableId: null,
    requiresKeyOrClear: false,
    functionalSlotType: 'decor',
    recommendedRadiusM: 3.0,
    dryFluidShell: false,
    roleSummary: 'Stepped hexagonal Astral Monastery obsidian obelisk with nested brass astrolabe arcs unlocking permanent fast-travel attunement.',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'rel_chest_ironbound_raider_hoard',
    name: '铁箍劫掠者战利品宝箱',
    nameEn: 'Ironbound Raider Hoard Chest',
    category: 'furnishing',
    role: 'raider_loot_chest',
    slotType: 'storage_chest',
    vs: 0.015625,
    forbidStaticWater: false,
    bounds: {
      min: { x: -0.6016, y: 0, z: -0.4375 },
      max: { x: 0.6016, y: 0.9219, z: 0.4375 },
    },
    materialKeys: ['forged_metal', 'iron', 'endgrain', 'timber', 'brass', 'fabric'],
  },
  {
    id: 'rel_chest_gilded_royal_reliquary',
    name: '鎏金王室圣物宝匣',
    nameEn: 'Gilded Royal Reliquary Chest',
    category: 'furnishing',
    role: 'royal_boss_reliquary',
    slotType: 'storage_chest',
    vs: 0.015625,
    forbidStaticWater: false,
    bounds: {
      min: { x: -0.6328, y: 0, z: -0.4531 },
      max: { x: 0.6328, y: 1.0313, z: 0.4531 },
    },
    materialKeys: ['brass', 'emissive_rune', 'ashlar', 'stone', 'glaze', 'silk'],
  },
  {
    id: 'rel_chest_drow_obsidian_strongbox',
    name: '卓尔黑曜石蛛纹秘箱',
    nameEn: 'Drow Obsidian Strongbox Chest',
    category: 'furnishing',
    role: 'drow_obsidian_chest',
    slotType: 'storage_chest',
    vs: 0.015625,
    forbidStaticWater: false,
    bounds: {
      min: { x: -0.5859, y: 0, z: -0.3984 },
      max: { x: 0.5859, y: 0.9531, z: 0.3984 },
    },
    materialKeys: ['forged_metal', 'stone', 'metal', 'ashlar', 'glaze', 'emissive_rune'],
  },
  {
    id: 'rel_shrine_wayfarer_healing_font',
    name: '行者翠露疗愈圣泉祭坛',
    nameEn: 'Wayfarer Healing Font Shrine',
    category: 'furnishing',
    role: 'healing_font_shrine',
    slotType: 'decor',
    vs: 0.025,
    forbidStaticWater: true,
    bounds: {
      min: { x: -0.9875, y: 0, z: -0.9875 },
      max: { x: 0.9875, y: 2.325, z: 0.9875 },
    },
    materialKeys: ['foliage', 'brass', 'emissive_rune', 'ashlar', 'glaze', 'soil', 'stone', 'iron', 'tile'],
    fluidContainers: Object.freeze([
      Object.freeze({
        id: 'healing_font_basin_shell',
        kind: 'open_mosaic_basin',
        closedShell: true,
        dry: true,
        dryShell: true,
        forbidStaticWater: true,
        initialVolumeLiters: 0,
        initialMass: 0,
        capacityLiters: 475.7,
        rimY: 1.05,
        material: 'glaze',
      }),
    ]),
  },
  {
    id: 'rel_shrine_cinder_forge_anvil_altar',
    name: '余烬符文锻砧祭坛',
    nameEn: 'Cinder Forge Anvil Altar Shrine',
    category: 'furnishing',
    role: 'forge_upgrade_altar',
    slotType: 'workbench_anvil',
    vs: 0.025,
    forbidStaticWater: true,
    bounds: {
      min: { x: -1.0875, y: 0, z: -0.8875 },
      max: { x: 1.0875, y: 1.925, z: 0.8875 },
    },
    materialKeys: ['iron', 'timber', 'glaze', 'forged_metal', 'brass', 'stone', 'ashlar', 'emissive_rune', 'tile', 'endgrain'],
    fluidContainers: Object.freeze([
      Object.freeze({
        id: 'quench_bucket_shell',
        kind: 'open_staved_bucket',
        closedShell: true,
        dry: true,
        dryShell: true,
        forbidStaticWater: true,
        initialVolumeLiters: 0,
        initialMass: 0,
        capacityLiters: 30.4,
        rimY: 0.6,
        material: 'glaze',
      }),
    ]),
  },
  {
    id: 'rel_shrine_astral_fasttravel_obelisk',
    name: '星轨黑曜石传送方尖碑',
    nameEn: 'Astral Fast-Travel Obelisk',
    category: 'furnishing',
    role: 'fast_travel_waystone',
    slotType: 'decor',
    vs: 0.03125,
    forbidStaticWater: false,
    bounds: {
      min: { x: -1.1406, y: 0, z: -1.0781 },
      max: { x: 1.1406, y: 4.4063, z: 1.0781 },
    },
    materialKeys: ['emissive_rune', 'brass', 'stone', 'metal', 'glaze', 'forged_metal', 'ashlar'],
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
  const { id, name, nameEn, category, role, slotType, vs, forbidStaticWater } = spec;
  const rawBuild = BUILDERS[id];
  const rewardLink = REWARD_INTERACTION_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), ${rewardLink.lairTier} ${rewardLink.shrineRole} linked to ${rewardLink.interactionHook} at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'dungeon_relics_and_chests',
    'reward_progression',
    rewardLink.lairTier.toLowerCase(),
    rewardLink.shrineRole,
    rewardLink.interactionHook,
    role,
    category,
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
      tag: category,
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS.furnishing;
  const budget = Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(64, cap.maxPrimitives),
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
    azimuthDeg: 38,
    elevationDeg: 28,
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
    footprintRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg: 10,
    clearanceRadiusM: rewardLink.recommendedRadiusM,
    role,
    lairTier: rewardLink.lairTier,
    shrineRole: rewardLink.shrineRole,
    interactionHook: rewardLink.interactionHook,
  });
  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `${role}_primary`,
      label: nameEn,
      hook: rewardLink.interactionHook,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.65).toFixed(3) }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.2).toFixed(3) }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.8).toFixed(3) }),
        yawRad: Math.PI,
      }),
    }),
  ]);
  const furnishingMeta = Object.freeze({
    functionalSlotType: slotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: Boolean(forbidStaticWater),
    rewardInteractionLink: rewardLink,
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
      functionalSlotType: slotType,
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
    category,
    domain: PACK_DOMAIN,
    baseClass,
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    forbidStaticWater: Boolean(forbidStaticWater),
    dimensions,
    placement,
    furnishingMeta,
    interactionSockets,
    rewardInteractionLink: rewardLink,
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
    ...(spec.fluidContainers ? { fluidContainers: spec.fluidContainers } : {}),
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
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  rewardInteractionLinks: REWARD_INTERACTION_LINKS,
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
