/**
 * @file src/content/packs/props_civic/healer_infirmary_and_sanctuary_props/index.js
 * Lazy zero-Three.js regional healer, infirmary & sanctuary recovery props pack
 * (`pack_healer_infirmary_and_sanctuary_props`, domain: 'furnishings',
 * 5 cozy RPG healer & town-infirmary hero fixtures sculpted at 0.025m craft).
 *
 * Exports `HEALER_PROP_LINKS`, `ENTRIES`, `entries`, `pack`, and `default`.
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
import { VOXEL_SIZE } from './healerCraftHelpers.js';
import {
  buildMorningstarHerbalistPoulticeCabinet,
  buildSilverwoodsMoonblossomHealingCradle,
  buildSunspireIncenseDistilleryTable,
} from './healerPropsA.js';
import {
  buildCopperanvilBrassTonicSterilizer,
  buildGreyharborShipsSurgeonChestDesk,
} from './healerPropsB.js';

export const PACK_ID = 'pack_healer_infirmary_and_sanctuary_props';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'concord_emerald_bough',
  'sunspire_sultanate',
  'commonwealth_copperanvil',
  'kingdom_greyharbor_south',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  hlr_morningstar_herbalist_poultice_cabinet: buildMorningstarHerbalistPoulticeCabinet,
  hlr_silverwoods_moonblossom_healing_cradle: buildSilverwoodsMoonblossomHealingCradle,
  hlr_sunspire_incense_distillery_table: buildSunspireIncenseDistilleryTable,
  hlr_copperanvil_brass_tonic_sterilizer: buildCopperanvilBrassTonicSterilizer,
  hlr_greyharbor_ships_surgeon_chest_desk: buildGreyharborShipsSurgeonChestDesk,
});

/**
 * Links binding each regional healer, infirmary, or sanctuary recovery prop to its
 * canonical subBiome, polity, belt, rarityTier, functional slot, and buildingRole.
 */
export const HEALER_PROP_LINKS = Object.freeze({
  hlr_morningstar_herbalist_poultice_cabinet: Object.freeze({
    subBiome: 'wildflower_meadow',
    polity: 'kingdom_morningstar',
    belt: 'dawn_heartlands',
    rarityTier: 2,
    slot: 'display_shelf',
    buildingRole: 'apothecary_infirmary',
    hasEmissive: true,
    emissiveHex: '#f0b844',
  }),
  hlr_silverwoods_moonblossom_healing_cradle: Object.freeze({
    subBiome: 'whispering_forest',
    polity: 'concord_emerald_bough',
    belt: 'sylvan_reaches',
    rarityTier: 3,
    slot: 'bed_rest',
    buildingRole: 'grove_sanctuary',
    hasEmissive: true,
    emissiveHex: '#6ce4a8',
  }),
  hlr_sunspire_incense_distillery_table: Object.freeze({
    subBiome: 'amber_canyon_badlands',
    polity: 'sunspire_sultanate',
    belt: 'sunspire_dunes',
    rarityTier: 2,
    slot: 'workbench_anvil',
    buildingRole: 'sunspire_apothecary',
    hasEmissive: true,
    emissiveHex: '#ea7a22',
  }),
  hlr_copperanvil_brass_tonic_sterilizer: Object.freeze({
    subBiome: 'terracotta_canyon',
    polity: 'commonwealth_copperanvil',
    belt: 'cinder_frontiers',
    rarityTier: 3,
    slot: 'cooking_hearth',
    buildingRole: 'dwarf_field_infirmary',
    hasEmissive: true,
    emissiveHex: '#f0c854',
  }),
  hlr_greyharbor_ships_surgeon_chest_desk: Object.freeze({
    subBiome: 'coastal_saltmarsh_harbor',
    polity: 'kingdom_greyharbor_south',
    belt: 'coastal_bay',
    rarityTier: 2,
    slot: 'storage_chest',
    buildingRole: 'ship_infirmary',
    hasEmissive: true,
    emissiveHex: '#f0c44c',
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'hlr_morningstar_herbalist_poultice_cabinet',
    name: '晨星草药师药膏药剂柜',
    nameEn: 'Morningstar Herbalist Poultice Cabinet',
    functionalSlotType: 'display_shelf',
    role: 'apothecary_infirmary',
    polityId: 'kingdom_morningstar',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.95, y: 0, z: -0.45 }),
      max: Object.freeze({ x: 0.95, y: 2.1, z: 0.45 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 8,
      displaySlotCapacity: 9,
      storageSlotCapacity: 6,
      lightRadiusM: 4.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'foliage', 'glass', 'glaze', 'iron', 'plaster', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_morningstar_cabinet_browse',
        label: 'Browse Elixir Phials and Bandages',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0, z: 0.92 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 1.05, z: 0.35 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0, z: 1.15 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_morningstar_mortar_grind',
        label: 'Grind Dried Herbs in Brass Mortar',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.55, y: 0, z: 0.92 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.55, y: 0.98, z: 0.25 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.55, y: 0, z: 1.15 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'hlr_silverwoods_moonblossom_healing_cradle',
    name: '银林月华疗愈帷幔床榻',
    nameEn: 'Silverwoods Moonblossom Healing Cradle',
    functionalSlotType: 'bed_rest',
    role: 'grove_sanctuary',
    polityId: 'concord_emerald_bough',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.7, y: 0, z: -1.1 }),
      max: Object.freeze({ x: 0.7, y: 2.4, z: 1.1 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 14,
      lightRadiusM: 5.5,
      recoveryBonusPct: 18,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage',
      'glass', 'glaze', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_silverwoods_cradle_rest',
        label: 'Rest Beneath the Jade Soothing Orb',
        role: 'sleep',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -1.05, y: 0, z: 0.1 }), yawRad: Math.PI / 2 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.72, z: -0.1 }), yawRad: 0 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -1.15, y: 0, z: 0.1 }), yawRad: Math.PI / 2 }),
      }),
      Object.freeze({
        id: 'sock_silverwoods_cradle_tend',
        label: 'Tend Moonblossom Sanctuary Vines',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 1.05, y: 0, z: -0.55 }), yawRad: -Math.PI / 2 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0.65, z: -0.55 }), yawRad: -Math.PI / 2 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.15, y: 0, z: -0.55 }), yawRad: -Math.PI / 2 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'hlr_sunspire_incense_distillery_table',
    name: '日尖塔琉璃香薰蒸馏药台',
    nameEn: 'Sunspire Incense Distillery Table',
    functionalSlotType: 'workbench_anvil',
    role: 'sunspire_apothecary',
    polityId: 'sunspire_sultanate',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.05, y: 0, z: -0.55 }),
      max: Object.freeze({ x: 1.05, y: 1.8, z: 0.55 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 9,
      lightRadiusM: 5.0,
      craftStationTier: 2,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'glass', 'glaze', 'iron', 'plaster', 'tile', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_sunspire_alembic_distill',
        label: 'Operate Coiled Copper Alembic Still',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 1.02 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 1.05, z: 0.15 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 1.25 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_sunspire_censer_tend',
        label: 'Tend Brass Incense Censer and Scrolls',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.58, y: 0, z: 1.0 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.58, y: 1.0, z: 0.2 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.58, y: 0, z: 1.25 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'hlr_copperanvil_brass_tonic_sterilizer',
    name: '铜砧黄铜药剂灭菌锅炉箱',
    nameEn: 'Copperanvil Brass Tonic Sterilizer',
    functionalSlotType: 'cooking_hearth',
    role: 'dwarf_field_infirmary',
    polityId: 'commonwealth_copperanvil',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.9, y: 0, z: -0.6 }),
      max: Object.freeze({ x: 0.9, y: 1.9, z: 0.6 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 10,
      lightRadiusM: 6.0,
      craftStationTier: 3,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'forged_metal', 'glass', 'glaze', 'iron', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_copperanvil_boiler_stoke',
        label: 'Regulate Spirit-Burner Hearth and Valve',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 1.08 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0.85, z: 0.5 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_copperanvil_tray_inspect',
        label: 'Select Sterilized Surgical Instruments',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0.9, z: 0.15 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: 1.28 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'hlr_greyharbor_ships_surgeon_chest_desk',
    name: '灰港舰医折页柚木药箱书案',
    nameEn: 'Greyharbor Ships Surgeon Chest Desk',
    functionalSlotType: 'storage_chest',
    role: 'ship_infirmary',
    polityId: 'kingdom_greyharbor_south',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.9, y: 0, z: -0.55 }),
      max: Object.freeze({ x: 0.9, y: 1.7, z: 0.55 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 9,
      storageSlotCapacity: 10,
      lightRadiusM: 5.5,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage',
      'glass', 'glaze', 'iron', 'plaster', 'thatch', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_greyharbor_logbook_read',
        label: 'Consult Naval Medical Logbook',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0, z: 1.02 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0.92, z: 0.25 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0, z: 1.25 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_greyharbor_chest_open',
        label: 'Retrieve Racked Tonic Bottles and Gauze',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 1.02 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 1.05, z: -0.15 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 1.25 }), yawRad: Math.PI }),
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
    vs,
    bounds,
    contributionSpec,
    materialKeys,
    interactionSockets,
  } = spec;
  const rawBuild = BUILDERS[id];
  const healerPropLink = HEALER_PROP_LINKS[id];
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), regional ${polityId} infirmary and sanctuary fixture sculpted at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'healer_infirmary_and_sanctuary_props',
    'healer_prop',
    'infirmary',
    'sanctuary',
    polityId,
    healerPropLink.subBiome,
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
    role,
  });
  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: healerPropLink.rarityTier,
    provenanceEligible: false,
    biomeTags: Object.freeze([healerPropLink.subBiome, healerPropLink.belt]),
    cultureTags: Object.freeze([healerPropLink.polity]),
    interactionPurpose: healerPropLink.buildingRole,
  });
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    polityId,
    healerPropLink,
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
      requiresFrontAccessClearance: false,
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
    healerPropLink,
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
  healerPropLinks: HEALER_PROP_LINKS,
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
