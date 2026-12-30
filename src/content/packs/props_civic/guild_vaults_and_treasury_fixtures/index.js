/**
 * @file src/content/packs/props_civic/guild_vaults_and_treasury_fixtures/index.js
 * Lazy zero-Three.js regional guild vaults, treasury safes & mint counting
 * fixtures pack (`pack_guild_vaults_and_treasury_fixtures`,
 * domain: 'furnishings', 5 regional fixtures sculpted at 0.025m craft).
 *
 * Exports `GUILD_VAULT_LINKS`, `ENTRIES`, `entries`, `pack`, and `default`.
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
import { VOXEL_SIZE } from './vaultCraftHelpers.js';
import {
  buildCopperanvilRunelockMithrilVault,
  buildMorningstarRoyalCharterSafe,
  buildSunspireSpiceAndGemCountingDesk,
} from './vaultFixturesA.js';
import {
  buildGreyharborAdmiraltySeaChestRack,
  buildSilverwoodsStarlightArchiveReliquary,
} from './vaultFixturesB.js';

export const PACK_ID = 'pack_guild_vaults_and_treasury_fixtures';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'sunspire_sultanate',
  'kingdom_greyharbor_south',
  'concord_emerald_bough',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  vlt_morningstar_royal_charter_safe: buildMorningstarRoyalCharterSafe,
  vlt_copperanvil_runelock_mithril_vault: buildCopperanvilRunelockMithrilVault,
  vlt_sunspire_spice_and_gem_counting_desk: buildSunspireSpiceAndGemCountingDesk,
  vlt_greyharbor_admiralty_sea_chest_rack: buildGreyharborAdmiraltySeaChestRack,
  vlt_silverwoods_starlight_archive_reliquary: buildSilverwoodsStarlightArchiveReliquary,
});

/**
 * Links binding each regional guild vault, treasury safe, or counting fixture
 * to its canonical subBiome, polity, atlas belt, rarityTier, furnishing slot,
 * and architectural buildingRole.
 */
export const GUILD_VAULT_LINKS = Object.freeze({
  vlt_morningstar_royal_charter_safe: Object.freeze({
    subBiome: 'wildflower_meadow',
    polity: 'kingdom_morningstar',
    belt: 'windward_meadows',
    rarityTier: 3,
    slot: 'storage_chest',
    buildingRole: 'royal_treasury_bank',
    hasEmissive: true,
    emissiveHex: '#f0b844',
  }),
  vlt_copperanvil_runelock_mithril_vault: Object.freeze({
    subBiome: 'terracotta_canyon',
    polity: 'commonwealth_copperanvil',
    belt: 'copper_uplands',
    rarityTier: 4,
    slot: 'storage_chest',
    buildingRole: 'dwarven_mint_vault',
    hasEmissive: true,
    emissiveHex: '#f0a630',
  }),
  vlt_sunspire_spice_and_gem_counting_desk: Object.freeze({
    subBiome: 'amber_canyon_badlands',
    polity: 'sunspire_sultanate',
    belt: 'red_mesa',
    rarityTier: 3,
    slot: 'counter',
    buildingRole: 'merchant_exchange_hall',
    hasEmissive: true,
    emissiveHex: '#f0c04a',
  }),
  vlt_greyharbor_admiralty_sea_chest_rack: Object.freeze({
    subBiome: 'coastal_saltmarsh_harbor',
    polity: 'kingdom_greyharbor_south',
    belt: 'mist_marsh',
    rarityTier: 3,
    slot: 'storage_chest',
    buildingRole: 'admiralty_customs_house',
    hasEmissive: true,
    emissiveHex: '#4ce09f',
  }),
  vlt_silverwoods_starlight_archive_reliquary: Object.freeze({
    subBiome: 'whispering_forest',
    polity: 'concord_emerald_bough',
    belt: 'silverwoods',
    rarityTier: 4,
    slot: 'display_shelf',
    buildingRole: 'elven_archive_reliquary',
    hasEmissive: true,
    emissiveHex: '#52e0c4',
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'vlt_morningstar_royal_charter_safe',
    name: '晨星皇家宪章大理石金库与印玺案',
    nameEn: 'Morningstar Royal Charter Safe',
    functionalSlotType: 'storage_chest',
    role: 'royal_treasury_bank',
    polityId: 'kingdom_morningstar',
    rarityTier: 3,
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.9, y: 0, z: -0.55 }),
      max: Object.freeze({ x: 0.9, y: 2.2, z: 0.55 }),
    }),
    contributionSpec: Object.freeze({
      storageSlotsDelta: 24,
      prestigeScoreDelta: 12,
      lightRadiusM: 5.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'glass', 'iron', 'silk', 'stone', 'tile', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_morningstar_safe_wheel',
        label: 'Turn Gilded Vault Wheel and Charter Lock',
        role: 'open',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0.85, z: 0.5 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 1.25 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_morningstar_charter_seal',
        label: 'Inspect Royal Velvet Seal Cushion and Sovereign Rolls',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.55, y: 0, z: 1.02 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.55, y: 0.95, z: 0.35 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 1.22 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'vlt_copperanvil_runelock_mithril_vault',
    name: '铜砧符文锁精金金库与秘银锭箱',
    nameEn: 'Copperanvil Runelock Veinsilver Vault',
    functionalSlotType: 'storage_chest',
    role: 'dwarven_mint_vault',
    polityId: 'commonwealth_copperanvil',
    rarityTier: 4,
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.05, y: 0, z: -0.55 }),
      max: Object.freeze({ x: 1.05, y: 2.1, z: 0.55 }),
    }),
    contributionSpec: Object.freeze({
      storageSlotsDelta: 32,
      prestigeScoreDelta: 15,
      lightRadiusM: 6.0,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'forged_metal',
      'glass', 'iron', 'metal', 'stone', 'tile', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_copperanvil_tumbler_operate',
        label: 'Align Brass Gear-Tumblers and Runelock Seal',
        role: 'open',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 1.08 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0.85, z: 0.5 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 1.28 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_copperanvil_mithril_crate',
        label: 'Assay Riveted Veinsilver Bullion Ingots',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 1.04 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0.72, z: 0.36 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.82, y: 0, z: 1.25 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'vlt_sunspire_spice_and_gem_counting_desk',
    name: '日尖塔香料珠宝账房柜台与天平灯',
    nameEn: 'Sunspire Spice and Gem Counting Desk',
    functionalSlotType: 'counter',
    role: 'merchant_exchange_hall',
    polityId: 'sunspire_sultanate',
    rarityTier: 3,
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.0, y: 0, z: -0.5 }),
      max: Object.freeze({ x: 1.0, y: 2.3, z: 0.5 }),
    }),
    contributionSpec: Object.freeze({
      tradeCounterCapacity: 2,
      prestigeScoreDelta: 10,
      lightRadiusM: 6.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'feather',
      'glass', 'glaze', 'sand', 'silk', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_sunspire_scales_weigh',
        label: 'Weigh Saffron and Sovereign Gold on Balance Scales',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 1.02 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 1.15, z: 0.35 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 1.22 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_sunspire_gem_tray_appraise',
        label: 'Sort Ruby, Sapphire and Emerald Velvet Trays',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.12, y: 0, z: 1.0 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.12, y: 1.08, z: 0.32 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.2, y: 0, z: 1.22 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'vlt_greyharbor_admiralty_sea_chest_rack',
    name: '灰港海事局税关铁箱架与翡翠信号灯',
    nameEn: 'Greyharbor Admiralty Sea Chest Rack',
    functionalSlotType: 'storage_chest',
    role: 'admiralty_customs_house',
    polityId: 'kingdom_greyharbor_south',
    rarityTier: 3,
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.0, y: 0, z: -0.5 }),
      max: Object.freeze({ x: 1.0, y: 2.1, z: 0.5 }),
    }),
    contributionSpec: Object.freeze({
      storageSlotsDelta: 20,
      prestigeScoreDelta: 10,
      lightRadiusM: 6.0,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal',
      'glass', 'iron', 'silk', 'stone', 'thatch', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_greyharbor_chest_unlock',
        label: 'Unlatch Forged Iron Padlock on Admiralty Strongbox',
        role: 'open',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: 0, z: 1.02 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: 0.72, z: 0.44 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: 0, z: 1.24 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_greyharbor_ledger_stamp',
        label: 'Seal Shipping Manifest Ledgers and Inspect Spyglass',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: 0, z: 1.0 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: 1.25, z: 0.34 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 1.22 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'vlt_silverwoods_starlight_archive_reliquary',
    name: '银林星辉秘档灵晶琉璃圣龛',
    nameEn: 'Silverwoods Starlight Archive Reliquary',
    functionalSlotType: 'display_shelf',
    role: 'elven_archive_reliquary',
    polityId: 'concord_emerald_bough',
    rarityTier: 4,
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.8, y: 0, z: -0.55 }),
      max: Object.freeze({ x: 0.8, y: 2.3, z: 0.55 }),
    }),
    contributionSpec: Object.freeze({
      displaySlotsDelta: 8,
      prestigeScoreDelta: 16,
      lightRadiusM: 7.0,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'foliage', 'glass', 'glaze', 'silk', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_silverwoods_scroll_study',
        label: 'Read Ribbon-Bound Starlight Scroll on Lectern',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.04 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.88, z: 0.4 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.24 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_silverwoods_crystal_attune',
        label: 'Attune Turquoise-Jade Ley Crystal Prism Pillars',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 1.0 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 1.25, z: 0.15 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.52, y: 0, z: 1.22 }), yawRad: Math.PI }),
      }),
    ]),
  }),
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
  const {
    id,
    name,
    nameEn,
    functionalSlotType,
    role,
    polityId,
    rarityTier,
    vs,
    bounds,
    contributionSpec,
    materialKeys,
    interactionSockets,
  } = spec;
  const rawBuild = BUILDERS[id];
  const vaultLink = GUILD_VAULT_LINKS[id];
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), regional ${polityId} treasury vault and mint fixture sculpted at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'guild_vaults_and_treasury_fixtures',
    'guild_vault',
    'treasury',
    polityId,
    vaultLink.subBiome,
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
    declaredPrimitives: Math.min(64, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: Math.min(4800, cap.maxVertices),
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: Math.min(materialKeys.length, cap.maxDrawCalls),
    sharedMaterialKeys: materialKeys,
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
    azimuthDeg: 32,
    elevationDeg: 14,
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
    maxSlopeDeg: 4,
    clearanceRadiusM: +(footprintRadiusM + 0.5).toFixed(3),
    polityId,
    subBiome: vaultLink.subBiome,
    belt: vaultLink.belt,
    role,
  });
  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    familyId: 'guild_vaults_and_treasury_fixtures',
    variantId: id,
    rarityTier,
    provenanceEligible: true,
    rewardCategory: 'life_masterwork',
    biomeTags: Object.freeze([vaultLink.subBiome, vaultLink.belt]),
    cultureTags: Object.freeze([polityId, role]),
    interactionPurpose: functionalSlotType,
  });
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    polityId,
    vaultLink,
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
      functionalSlotType,
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
      voxelSize: vs,
      requiresFrontAccessClearance: true,
      ...(contributionSpec ? { contributionSpec } : {}),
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
    baseClass,
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    forbidStaticWater: true,
    polityId,
    vaultLink,
    discoveryMeta,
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

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  guildVaultLinks: GUILD_VAULT_LINKS,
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
