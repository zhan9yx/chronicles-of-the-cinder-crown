/**
 * @file src/content/packs/props_civic/ancient_graveyard_and_crypt_props/index.js
 * Lazy zero-Three.js aggregation pack (`pack_ancient_graveyard_and_crypt_props`,
 * 5 gothic cemetery, sunken bell abbey & catacomb storytelling hero props).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  INTERIOR_FURNISHING_SLOT_TYPES,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { CRYPT_A_BUILDERS } from './cryptA.js';
import { CRYPT_B_BUILDERS } from './cryptB.js';

export const PACK_ID = 'pack_ancient_graveyard_and_crypt_props';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const CRYPT_POLITY_IDS = Object.freeze([
  'sunken_bell_order',
  'kingdom_greyharbor_south',
  'kingdom_morningstar',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...CRYPT_A_BUILDERS,
  ...CRYPT_B_BUILDERS,
});

/**
 * Direct mapping from each gothic graveyard or catacomb hero fixture to its
 * canonical sub-biome, faction/polity owner, world-atlas anchor site,
 * storytelling role, and emissive vigil-light metadata.
 */
export const CRYPT_BIOME_LINKS = Object.freeze({
  cry_sunken_bell_weathered_mausoleum_tomb: Object.freeze({
    polityId: 'sunken_bell_order',
    capitalCityId: null,
    hubSiteId: 'town_mistfen',
    primarySubBiome: 'mistfen_willow_mire',
    subBiomes: Object.freeze(['mistfen_willow_mire', 'deepwell_salt_karst_darkriver']),
    propRole: 'mausoleum_tomb',
    hasEmissive: true,
    emissiveHex: '#78e8b8',
    kelvin: 6200,
    lightTone: 'pale_jade_vigil',
    recommendedRadiusM: 3.4,
  }),
  cry_iron_wrought_cemetery_arch_gate: Object.freeze({
    polityId: 'sunken_bell_order',
    capitalCityId: null,
    hubSiteId: 'town_mistfen',
    primarySubBiome: 'mistfen_willow_mire',
    subBiomes: Object.freeze(['mistfen_willow_mire', 'wildflower_meadow']),
    propRole: 'cemetery_arch_gate',
    hasEmissive: true,
    emissiveHex: '#78e8b8',
    kelvin: 6200,
    lightTone: 'pale_jade_vigil',
    recommendedRadiusM: 3.8,
  }),
  cry_catacomb_candle_ossuary_shrine: Object.freeze({
    polityId: 'sunken_bell_order',
    capitalCityId: null,
    hubSiteId: 'town_mistfen',
    primarySubBiome: 'deepwell_salt_karst_darkriver',
    subBiomes: Object.freeze(['deepwell_salt_karst_darkriver', 'underdark_mycelium_cavern']),
    propRole: 'ossuary_shrine',
    hasEmissive: true,
    emissiveHex: '#f0c85c',
    kelvin: 2150,
    lightTone: 'warm_beeswax_candle',
    recommendedRadiusM: 3.0,
  }),
  cry_misted_gravekeeper_lantern_cart: Object.freeze({
    polityId: 'kingdom_greyharbor_south',
    capitalCityId: 'pilot_port_hydro_megacity',
    hubSiteId: 'town_mistfen',
    primarySubBiome: 'mistfen_willow_mire',
    subBiomes: Object.freeze(['mistfen_willow_mire', 'coastal_bay']),
    propRole: 'gravekeeper_lantern_cart',
    hasEmissive: true,
    emissiveHex: '#5ce6d6',
    kelvin: 7100,
    lightTone: 'pale_teal_fog_lantern',
    recommendedRadiusM: 2.8,
  }),
  cry_runic_hero_cenotaph_obelisk: Object.freeze({
    polityId: 'kingdom_morningstar',
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_morningstar_dawncrest',
    primarySubBiome: 'wildflower_meadow',
    subBiomes: Object.freeze(['wildflower_meadow', 'windward_meadows']),
    propRole: 'hero_cenotaph_obelisk',
    hasEmissive: true,
    emissiveHex: '#74e4f0',
    kelvin: 7800,
    lightTone: 'pale_cyan_epitaph_rune',
    recommendedRadiusM: 3.2,
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'cry_sunken_bell_weathered_mausoleum_tomb',
    name: '沉钟修会苔蚀骑士华盖石墓',
    nameEn: 'Sunken Bell Weathered Mausoleum Tomb',
    role: 'mausoleum_tomb',
    vs: 0.035,
    slotType: INTERIOR_FURNISHING_SLOT_TYPES.DECOR,
    bounds: {
      min: { x: -1.4, y: 0, z: -0.91 },
      max: { x: 1.4, y: 2.45, z: 0.91 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'foliage', 'forged_metal', 'iron', 'soil', 'stone', 'tile'],
  },
  {
    id: 'cry_iron_wrought_cemetery_arch_gate',
    name: '沉钟墓园锻铁藤蔓半开拱门',
    nameEn: 'Iron Wrought Cemetery Arch Gate',
    role: 'cemetery_arch_gate',
    vs: 0.035,
    slotType: INTERIOR_FURNISHING_SLOT_TYPES.DECOR,
    bounds: {
      min: { x: -1.68, y: 0, z: -0.56 },
      max: { x: 1.68, y: 3.22, z: 0.56 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'foliage', 'forged_metal', 'iron', 'soil', 'stone'],
  },
  {
    id: 'cry_catacomb_candle_ossuary_shrine',
    name: '地下墓穴烛台骷髅骨龛祭坛',
    nameEn: 'Catacomb Candle Ossuary Shrine',
    role: 'ossuary_shrine',
    vs: 0.035,
    slotType: INTERIOR_FURNISHING_SLOT_TYPES.DECOR,
    bounds: {
      min: { x: -1.26, y: 0, z: -0.7 },
      max: { x: 1.26, y: 2.66, z: 0.7 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'foliage', 'forged_metal', 'iron', 'plaster', 'soil', 'stone'],
  },
  {
    id: 'cry_misted_gravekeeper_lantern_cart',
    name: '雾泽守墓人提灯双轮手推车',
    nameEn: 'Misted Gravekeeper Lantern Cart',
    role: 'gravekeeper_lantern_cart',
    vs: 0.035,
    slotType: INTERIOR_FURNISHING_SLOT_TYPES.DECOR,
    bounds: {
      min: { x: -1.19, y: 0, z: -0.6825 },
      max: { x: 1.19, y: 1.68, z: 0.6825 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal', 'iron', 'soil', 'stone', 'thatch', 'timber'],
  },
  {
    id: 'cry_runic_hero_cenotaph_obelisk',
    name: '晨星符文英灵纪念方尖碑',
    nameEn: 'Runic Hero Cenotaph Obelisk',
    role: 'hero_cenotaph_obelisk',
    vs: 0.035,
    slotType: INTERIOR_FURNISHING_SLOT_TYPES.DECOR,
    bounds: {
      min: { x: -1.12, y: 0, z: -1.12 },
      max: { x: 1.12, y: 3.36, z: 1.12 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'foliage', 'forged_metal', 'iron', 'plaster', 'soil', 'stone'],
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
  const { id, name, nameEn, role, vs, slotType } = spec;
  const rawBuild = BUILDERS[id];
  const cryptLink = CRYPT_BIOME_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), gothic graveyard and catacomb storytelling prop for ${cryptLink.primarySubBiome} (${cryptLink.polityId}) sculpted at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'ancient_graveyard_and_crypt_props',
    'graveyard',
    'crypt',
    cryptLink.polityId,
    cryptLink.primarySubBiome,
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
    footprintRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg: 10,
    clearanceRadiusM: cryptLink.recommendedRadiusM,
    polityId: cryptLink.polityId,
    preferredBiomes: cryptLink.subBiomes,
    role,
  });
  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `${role}_primary`,
      label: nameEn,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.55).toFixed(3) }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.16).toFixed(3) }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.72).toFixed(3) }),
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
    cryptLink,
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
      requiresFrontAccessClearance: false,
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
    polityId: cryptLink.polityId,
    biome: cryptLink.primarySubBiome,
    cryptLink,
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
  polityIds: CRYPT_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  cryptBiomeLinks: CRYPT_BIOME_LINKS,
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
