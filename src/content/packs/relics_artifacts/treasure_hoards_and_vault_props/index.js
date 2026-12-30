/**
 * @file src/content/packs/relics_artifacts/treasure_hoards_and_vault_props/index.js
 * Lazy pure-data RPG Treasure Hoards, Royal Treasury Cases & Vault Loot Setpieces pack
 * (`pack_treasure_hoards_and_vault_props`, domain: 'furnishings', 5 assets @ 0.03m).
 *
 * Exports `TREASURE_HOARD_LINKS`, `ENTRIES`, and `pack`.
 * Zero external engine imports, zero untagged matte fallback, zero static fluids.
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
import { TREASURE_HOARDS_A_BUILDERS, VOXEL_SIZE } from './hoardsA.js';
import { TREASURE_HOARDS_B_BUILDERS } from './hoardsB.js';

export const PACK_ID = 'pack_treasure_hoards_and_vault_props';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const TREASURE_HOARD_POLITY_IDS = Object.freeze([
  'cinder_abyss_cult',
  'kingdom_morningstar',
  'black_sail_brotherhood',
  'commonwealth_copperanvil',
  'neutral_astral_monastic_order',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...TREASURE_HOARDS_A_BUILDERS,
  ...TREASURE_HOARDS_B_BUILDERS,
});

/**
 * Direct mapping from each treasure hoard / vault setpiece to its canonical
 * polity or faction owner, world-atlas anchor site, preferred sub-biomes,
 * emissive lighting cues, and vault role.
 */
export const TREASURE_HOARD_LINKS = Object.freeze({
  trs_dragon_lair_gold_hoard_mound: Object.freeze({
    polityId: 'cinder_abyss_cult',
    factionIds: Object.freeze(['cinder_abyss_cult']),
    capitalCityId: null,
    hubSiteId: 'town_copper_springs',
    roadIds: Object.freeze(['copper_crest_road']),
    primarySubBiome: 'cinder_charred_thicket',
    subBiomes: Object.freeze(['cinder_charred_thicket']),
    vaultRole: 'dragon_lair_gold_hoard',
    zoneRoles: Object.freeze(['boss_lair', 'treasure_vault', 'dragon_sanctum']),
    hasEmissive: true,
    emissiveHex: '#e87a24',
    kelvin: 2300,
    lightTone: 'ember_hearthstone_glint',
    forbidStaticWater: true,
    recommendedRadiusM: 1.95,
    spacingHintM: 12,
  }),
  trs_royal_crown_vault_display_case: Object.freeze({
    polityId: 'kingdom_morningstar',
    factionIds: Object.freeze(['kingdom_morningstar']),
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_morningstar_dawncrest',
    roadIds: Object.freeze(['grain_road']),
    primarySubBiome: 'wildflower_meadow',
    subBiomes: Object.freeze(['wildflower_meadow', 'windward_meadows']),
    vaultRole: 'royal_crown_display_case',
    zoneRoles: Object.freeze(['royal_treasury', 'throne_hall', 'palace_gallery']),
    hasEmissive: true,
    emissiveHex: '#4cb8f0',
    kelvin: 7800,
    lightTone: 'cerulean_sovereign_seal',
    forbidStaticWater: true,
    recommendedRadiusM: 1.35,
    spacingHintM: 8,
  }),
  trs_pirate_cove_overflowing_booty_pile: Object.freeze({
    polityId: 'black_sail_brotherhood',
    factionIds: Object.freeze(['black_sail_brotherhood']),
    capitalCityId: null,
    hubSiteId: 'pilot_port_hydro_megacity',
    roadIds: Object.freeze(['west_trade']),
    primarySubBiome: 'coastal_saltmarsh_harbor',
    subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_bay']),
    vaultRole: 'pirate_booty_chest_pile',
    zoneRoles: Object.freeze(['smuggler_cove', 'sea_cave_vault', 'harbor_hideout']),
    hasEmissive: true,
    emissiveHex: '#f0b840',
    kelvin: 2400,
    lightTone: 'amber_deck_lantern',
    forbidStaticWater: true,
    recommendedRadiusM: 1.75,
    spacingHintM: 10,
  }),
  trs_dwarven_mithril_ingot_pallet: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    factionIds: Object.freeze(['commonwealth_copperanvil']),
    capitalCityId: 'capital_copperanvil_ironvein',
    hubSiteId: 'capital_copperanvil_ironvein',
    roadIds: Object.freeze(['west_trade', 'copper_crest_road']),
    primarySubBiome: 'copper_uplands',
    subBiomes: Object.freeze(['copper_uplands', 'basalt_gorge']),
    vaultRole: 'mithril_bullion_pallet',
    zoneRoles: Object.freeze(['dwarf_treasury', 'mint_vault', 'foundry_storehouse']),
    hasEmissive: true,
    emissiveHex: '#f0b23c',
    kelvin: 2600,
    lightTone: 'amber_vault_lantern',
    forbidStaticWater: true,
    recommendedRadiusM: 1.55,
    spacingHintM: 9,
  }),
  trs_ancient_astral_gemstone_reliquary: Object.freeze({
    polityId: 'neutral_astral_monastic_order',
    factionIds: Object.freeze(['neutral_astral_monastic_order']),
    capitalCityId: null,
    hubSiteId: 'town_observatory',
    roadIds: Object.freeze(['north_pass']),
    primarySubBiome: 'underdark_mycelium_cavern',
    subBiomes: Object.freeze(['underdark_mycelium_cavern', 'deepwell_salt_karst_darkriver']),
    vaultRole: 'astral_gemstone_reliquary',
    zoneRoles: Object.freeze(['astral_sanctum', 'monastic_reliquary', 'dungeon_finale']),
    hasEmissive: true,
    emissiveHex: '#9c58f0',
    kelvin: 9200,
    lightTone: 'violet_cyan_astral_heart',
    forbidStaticWater: true,
    recommendedRadiusM: 1.35,
    spacingHintM: 10,
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'trs_dragon_lair_gold_hoard_mound',
    name: '龙巢叠阶金币宝堆与插冢巨剑',
    nameEn: 'Dragon Lair Gold Hoard Mound',
    role: 'dragon_lair_gold_hoard',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.DECOR,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 6,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -1.44, y: 0, z: -1.32 },
      max: { x: 1.44, y: 1.68, z: 1.32 },
    },
    contributionSpec: Object.freeze({
      comfortScoreDelta: 12,
      lightRadiusM: 3.5,
    }),
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'forged_metal', 'fur', 'glaze', 'iron', 'metal', 'silk', 'stone', 'timber'],
    sockets: [
      { id: 'dragon_hoard_greatsword', label: 'Ancient Knightly Greatsword Hilt', role: 'inspect', pos: [0.12, 1.26, -0.12], yawRad: Math.PI },
      { id: 'dragon_hoard_coin_spill', label: 'Front Gold Coin Spill and Chalices', role: 'loot', pos: [0.06, 0.42, 0.84], yawRad: Math.PI },
      { id: 'dragon_hoard_coffer', label: 'Right-Rear Jewel Coffer', role: 'storage', pos: [0.69, 0.63, -0.57], yawRad: 0 },
    ],
  },
  {
    id: 'trs_royal_crown_vault_display_case',
    name: '晨星皇家王冠权杖宝库展柜',
    nameEn: 'Royal Crown Vault Display Case',
    role: 'royal_crown_display_case',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.DISPLAY_SHELF,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 3,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -0.96, y: 0, z: -0.78 },
      max: { x: 0.96, y: 2.28, z: 0.78 },
    },
    contributionSpec: Object.freeze({
      comfortScoreDelta: 14,
      displaySlotCapacity: 4,
      lightRadiusM: 4.0,
    }),
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'fur', 'glass', 'glaze', 'iron', 'plaster', 'silk', 'stone'],
    sockets: [
      { id: 'crown_case_front_lock', label: 'Vitrine Front Brass Plaque and Clasp', role: 'inspect', pos: [0.0, 0.96, 0.62], yawRad: Math.PI },
      { id: 'crown_case_seal_pedestal', label: 'Cerulean Sovereign Seal Easel', role: 'interact', pos: [-0.45, 1.23, 0.3], yawRad: Math.PI },
      { id: 'crown_case_scepter_side', label: 'Royal Sunburst Scepter Cradle', role: 'inspect', pos: [0.57, 1.38, 0.0], yawRad: Math.PI * 0.5 },
    ],
  },
  {
    id: 'trs_pirate_cove_overflowing_booty_pile',
    name: '海盗湾满溢沉船橡木宝箱堆',
    nameEn: 'Pirate Cove Overflowing Booty Pile',
    role: 'pirate_booty_chest_pile',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.STORAGE_CHEST,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 6,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -1.32, y: 0, z: -1.08 },
      max: { x: 1.32, y: 1.56, z: 1.08 },
    },
    contributionSpec: Object.freeze({
      comfortScoreDelta: 8,
      storageSlotCapacity: 24,
      lightRadiusM: 4.0,
    }),
    materialKeys: ['brass', 'emissive_rune', 'fur', 'glass', 'glaze', 'iron', 'metal', 'plaster', 'sand', 'silk', 'thatch', 'timber'],
    sockets: [
      { id: 'pirate_chest_front_mouth', label: 'Open Sea-Chest Coin Cascade', role: 'storage', pos: [-0.09, 0.72, 0.24], yawRad: Math.PI },
      { id: 'pirate_treasure_chart', label: 'Unrolled Treasure Chart and Spyglass', role: 'inspect', pos: [0.75, 0.24, 0.54], yawRad: Math.PI },
      { id: 'pirate_ship_lantern', label: 'Amber Caged Ship Lantern', role: 'toggle_light', pos: [-0.96, 0.45, -0.06], yawRad: Math.PI },
    ],
  },
  {
    id: 'trs_dwarven_mithril_ingot_pallet',
    name: '矮人秘银金锭重型铁箍栈板',
    nameEn: 'Dwarven Veinsilver Ingot Pallet',
    role: 'mithril_bullion_pallet',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.STORAGE_CHEST,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 4,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -1.2, y: 0, z: -0.96 },
      max: { x: 1.2, y: 1.56, z: 0.96 },
    },
    contributionSpec: Object.freeze({
      comfortScoreDelta: 9,
      storageSlotCapacity: 32,
      lightRadiusM: 4.5,
    }),
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'forged_metal', 'fur', 'glass', 'iron', 'metal', 'plaster', 'silk', 'timber'],
    sockets: [
      { id: 'pallet_mithril_stack', label: 'Veinsilver Bullion Pyramid', role: 'storage', pos: [-0.54, 0.66, -0.24], yawRad: Math.PI },
      { id: 'pallet_guild_stamp', label: 'Bronze Guild Stamp and Die Pad', role: 'interact', pos: [0.0, 0.57, 0.51], yawRad: Math.PI },
      { id: 'pallet_vault_lantern', label: 'Amber Dwarven Vault Lantern', role: 'toggle_light', pos: [0.72, 1.02, 0.36], yawRad: Math.PI * 0.5 },
    ],
  },
  {
    id: 'trs_ancient_astral_gemstone_reliquary',
    name: '古星界黑曜晶心圣物祭坛',
    nameEn: 'Ancient Astral Gemstone Reliquary',
    role: 'astral_gemstone_reliquary',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.DISPLAY_SHELF,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 3,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -0.9, y: 0, z: -0.9 },
      max: { x: 0.9, y: 2.16, z: 0.9 },
    },
    contributionSpec: Object.freeze({
      comfortScoreDelta: 15,
      displaySlotCapacity: 5,
      lightRadiusM: 6.5,
    }),
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'glass', 'glaze', 'iron', 'silk', 'stone'],
    sockets: [
      { id: 'astral_heart_front', label: 'Astral Crystal Heart Armillary', role: 'interact', pos: [0.0, 1.32, 0.45], yawRad: Math.PI },
      { id: 'astral_pedestal_ne', label: 'Ruby Satellite Jewel Pedestal', role: 'inspect', pos: [-0.42, 0.78, -0.42], yawRad: 0 },
      { id: 'astral_pedestal_sw', label: 'Citrine Satellite Jewel Pedestal', role: 'inspect', pos: [0.42, 0.78, 0.42], yawRad: Math.PI },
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
  const treasureHoardLink = TREASURE_HOARD_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = round4(bounds.max.x - bounds.min.x);
  const heightM = round4(bounds.max.y - bounds.min.y);
  const depthM = round4(bounds.max.z - bounds.min.z);
  const footprintW = Math.max(1, Math.ceil(widthM));
  const footprintD = Math.max(1, Math.ceil(depthM));
  const lore = `${name} (${nameEn}), dazzling RPG treasure hoard and vault focal setpiece for ${treasureHoardLink.polityId} crafted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([
    'treasure_hoards_and_vault_props',
    'treasure_hoard',
    'vault_setpiece',
    treasureHoardLink.polityId,
    treasureHoardLink.primarySubBiome,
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
    elevationDeg: 26,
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
    footprintRadiusM: treasureHoardLink.recommendedRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg,
    clearanceRadiusM: treasureHoardLink.recommendedRadiusM,
    polityId: treasureHoardLink.polityId,
    preferredBiomes: treasureHoardLink.subBiomes,
    zoneRoles: treasureHoardLink.zoneRoles,
    roadIds: treasureHoardLink.roadIds,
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
    treasureHoardLink,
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
      ...(contributionSpec ? { contributionSpec } : {}),
    });
    inst.polityId = treasureHoardLink.polityId;
    inst.zoneRoles = treasureHoardLink.zoneRoles;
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
    polityId: treasureHoardLink.polityId,
    biome: treasureHoardLink.primarySubBiome,
    treasureHoardLink,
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

export function verifyTreasureHoardsAndVaultPropsPackContract() {
  return validateAssetPackDescriptor(pack);
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: TREASURE_HOARD_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  treasureHoardLinks: TREASURE_HOARD_LINKS,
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
