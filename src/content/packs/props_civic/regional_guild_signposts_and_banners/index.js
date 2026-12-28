/**
 * @file src/content/packs/props_civic/regional_guild_signposts_and_banners/index.js
 * Lazy zero-Three.js living-town diegetic RPG shop signposts and guild street-
 * markers pack (`pack_regional_guild_signposts_and_banners`, domain: 'furnishings',
 * 6 unmistakable district wayfinding signposts sculpted at 0.025m micro-voxel craft).
 *
 * Exports `SIGNPOST_LINKS`, `ENTRIES`, `entries`, `pack`, and `default`.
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
import { VOXEL_SIZE } from './signpostCraftHelpers.js';
import {
  buildCopperanvilSmithyAnvilPost,
  buildMistfenApothecaryMortarPost,
  buildMorningstarTavernTankardPost,
} from './signpostsA.js';
import {
  buildAdventurerGuildCrossedBladesPost,
  buildGreyharborMaritimeAnchorWaypost,
  buildSilverSpireArcaneAstrolabePost,
} from './signpostsB.js';

export const PACK_ID = 'pack_regional_guild_signposts_and_banners';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'commonwealth_copperanvil',
  'neutral_mistfen_apothecary_coven',
  'kingdom_morningstar',
  'kingdom_greyharbor_south',
  'silver_spire_academy',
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
  sgn_copperanvil_smithy_anvil_post: buildCopperanvilSmithyAnvilPost,
  sgn_mistfen_apothecary_mortar_post: buildMistfenApothecaryMortarPost,
  sgn_morningstar_tavern_tankard_post: buildMorningstarTavernTankardPost,
  sgn_greyharbor_maritime_anchor_waypost: buildGreyharborMaritimeAnchorWaypost,
  sgn_silver_spire_arcane_astrolabe_post: buildSilverSpireArcaneAstrolabePost,
  sgn_adventurer_guild_crossed_blades_post: buildAdventurerGuildCrossedBladesPost,
});

/**
 * Links binding each diegetic shop signpost or guild street-marker to its
 * polity, district archetype, iconic visual emblem, and lantern emissive tint.
 */
export const SIGNPOST_LINKS = Object.freeze({
  sgn_copperanvil_smithy_anvil_post: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    districtRole: 'blacksmith_smithy',
    venueTags: Object.freeze(['smithy_street', 'forge_courtyard', 'foundry_lane']),
    emblemMotif: 'forged_anvil_and_hammer',
    hasEmissive: true,
    emissiveHex: '#f0b240',
  }),
  sgn_mistfen_apothecary_mortar_post: Object.freeze({
    polityId: 'neutral_mistfen_apothecary_coven',
    districtRole: 'apothecary_herbarium',
    venueTags: Object.freeze(['apothecary_alley', 'herbalist_yard', 'marsh_market']),
    emblemMotif: 'emerald_mortar_and_pestle',
    hasEmissive: true,
    emissiveHex: '#5ce09e',
  }),
  sgn_morningstar_tavern_tankard_post: Object.freeze({
    polityId: 'kingdom_morningstar',
    districtRole: 'tavern_inn',
    venueTags: Object.freeze(['inn_corner', 'alehouse_square', 'market_crossroad']),
    emblemMotif: 'foaming_oak_and_brass_tankard',
    hasEmissive: true,
    emissiveHex: '#f0d672',
  }),
  sgn_greyharbor_maritime_anchor_waypost: Object.freeze({
    polityId: 'kingdom_greyharbor_south',
    districtRole: 'harbor_crossroads',
    venueTags: Object.freeze(['quay_junction', 'pier_approach', 'shipyard_lane']),
    emblemMotif: 'fouled_brass_anchor_and_fingerboards',
    directions: Object.freeze(['pier', 'market', 'shipyard']),
    hasEmissive: true,
    emissiveHex: '#98e0d8',
  }),
  sgn_silver_spire_arcane_astrolabe_post: Object.freeze({
    polityId: 'silver_spire_academy',
    districtRole: 'arcane_academy',
    venueTags: Object.freeze(['academy_quad', 'mage_promenade', 'observatory_steps']),
    emblemMotif: 'armillary_astrolabe_and_scholar_pennant',
    hasEmissive: true,
    emissiveHex: '#8adcf0',
  }),
  sgn_adventurer_guild_crossed_blades_post: Object.freeze({
    polityId: 'marches_ironthorn',
    districtRole: 'adventurer_guild',
    venueTags: Object.freeze(['guild_corner', 'bounty_square', 'vanguard_ward']),
    emblemMotif: 'crossed_longswords_crimson_shield',
    hasEmissive: true,
    emissiveHex: '#f0b240',
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'sgn_copperanvil_smithy_anvil_post',
    name: '铜砧铁匠铺铁砧提灯街牌柱',
    nameEn: 'Copperanvil Smithy Anvil Signpost',
    functionalSlotType: 'lighting',
    role: 'blacksmith_smithy',
    polityId: 'commonwealth_copperanvil',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.8, y: 0, z: -0.3 }),
      max: Object.freeze({ x: 0.8, y: 2.75, z: 0.3 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 4,
      lightRadiusM: 6.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'forged_metal',
      'glass', 'iron', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_copperanvil_smithy_sign_read',
        label: 'Read Blacksmith Anvil Signboard',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.15, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.15, y: 1.55, z: 0.25 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.15, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_copperanvil_smithy_lantern_trim',
        label: 'Tend Amber Forge Lantern',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 0.88 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 1.62, z: 0.22 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 1.15 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'sgn_mistfen_apothecary_mortar_post',
    name: '雾沼药剂师翡翠研钵药瓶灯柱',
    nameEn: 'Mistfen Apothecary Mortar Signpost',
    functionalSlotType: 'lighting',
    role: 'apothecary_herbarium',
    polityId: 'neutral_mistfen_apothecary_coven',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.8, y: 0, z: -0.3 }),
      max: Object.freeze({ x: 0.8, y: 2.7, z: 0.3 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 5,
      lightRadiusM: 6.0,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'foliage',
      'glass', 'glaze', 'stone', 'thatch', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_mistfen_apothecary_sign_read',
        label: 'Inspect Emerald Mortar-and-Pestle Plaque',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.15, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.15, y: 1.52, z: 0.24 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.15, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_mistfen_apothecary_vial_check',
        label: 'Inspect Glowing Jade Herb Vial Lantern',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 0.88 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 1.58, z: 0.22 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 1.15 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'sgn_morningstar_tavern_tankard_post',
    name: '晨星酒馆铜顶酒杯提灯招牌柱',
    nameEn: 'Morningstar Tavern Tankard Signpost',
    functionalSlotType: 'lighting',
    role: 'tavern_inn',
    polityId: 'kingdom_morningstar',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.8, y: 0, z: -0.3 }),
      max: Object.freeze({ x: 0.8, y: 2.85, z: 0.3 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 6,
      lightRadiusM: 6.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'glass',
      'glaze', 'iron', 'plaster', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_morningstar_tavern_sign_read',
        label: 'Admire Foaming Tankard Tavern Signboard',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.15, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.15, y: 1.52, z: 0.25 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.15, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_morningstar_tavern_lantern_trim',
        label: 'Check Warm Amber Coach Lantern',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 0.88 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 1.62, z: 0.22 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 1.15 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'sgn_greyharbor_maritime_anchor_waypost',
    name: '灰港盘绳锚徽三向指路桩灯',
    nameEn: 'Greyharbor Maritime Anchor Waypost',
    functionalSlotType: 'decor',
    role: 'harbor_crossroads',
    polityId: 'kingdom_greyharbor_south',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.8, y: 0, z: -0.475 }),
      max: Object.freeze({ x: 0.8, y: 2.9, z: 0.475 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 5,
      lightRadiusM: 5.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'glass',
      'glaze', 'iron', 'stone', 'thatch', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_greyharbor_waypost_read',
        label: 'Read Pier, Market and Shipyard Wayboards',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.18 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.48, z: 0.42 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.42 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_greyharbor_beacon_check',
        label: 'Check Harbor Sea-Beacon Lamp',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0, z: 0.92 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.5, y: 1.68, z: 0.2 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 1.18 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'sgn_silver_spire_arcane_astrolabe_post',
    name: '银尖塔学院星盘学者旗柱',
    nameEn: 'Silver Spire Arcane Astrolabe Signpost',
    functionalSlotType: 'lighting',
    role: 'arcane_academy',
    polityId: 'silver_spire_academy',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.625, y: 0, z: -0.3 }),
      max: Object.freeze({ x: 0.625, y: 2.9, z: 0.3 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 7,
      lightRadiusM: 6.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'glass',
      'glaze', 'iron', 'silk', 'stone',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_silver_spire_astrolabe_inspect',
        label: 'Observe Glowing Cerulean Astrolabe Core',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 2.1, z: 0.2 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_silver_spire_pennant_read',
        label: 'Inspect Indigo Silk Academy Pennant',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0, z: 0.92 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 1.28, z: 0.12 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.38, y: 0, z: 1.18 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'sgn_adventurer_guild_crossed_blades_post',
    name: '冒险者公会双剑绯盾街角柱',
    nameEn: 'Adventurer Guild Crossed-Blades Signpost',
    functionalSlotType: 'decor',
    role: 'adventurer_guild',
    polityId: 'marches_ironthorn',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.775, y: 0, z: -0.3 }),
      max: Object.freeze({ x: 0.775, y: 2.9, z: 0.3 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 6,
      lightRadiusM: 5.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'forged_metal',
      'fur', 'glass', 'iron', 'plaster', 'silk', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_adventurer_guild_shield_inspect',
        label: 'Inspect Crossed Longswords and Guild Shield Crest',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.08 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.85, z: 0.28 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.32 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_adventurer_guild_flyer_read',
        label: 'Read Posted Guild Quest Flyers',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.52, y: 0, z: 0.9 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.52, y: 0.92, z: 0.2 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.58, y: 0, z: 1.15 }), yawRad: Math.PI }),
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
  const signpostLink = SIGNPOST_LINKS[id];
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), diegetic ${polityId} district wayfinding signpost sculpted at ${vs} m micro-voxel craft for living town streets and crossroads.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'regional_guild_signposts_and_banners',
    'signpost',
    'wayfinding',
    'street_marker',
    polityId,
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
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    polityId,
    signpostLink,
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
    signpostLink,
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
  signpostLinks: SIGNPOST_LINKS,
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
