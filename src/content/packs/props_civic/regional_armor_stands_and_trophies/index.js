/**
 * @file src/content/packs/props_civic/regional_armor_stands_and_trophies/index.js
 * Lazy zero-Three.js regional armory, full-plate armor stands, weapon display
 * racks, and heraldic trophy displays pack (`pack_regional_armor_stands_and_trophies`,
 * domain: 'furnishings', 6 cultural centerpieces sculpted at 0.02m micro-voxel craft
 * representing all 6 core polities).
 *
 * Exports `ARMOR_STAND_LINKS`, `ENTRIES`, `entries`, `pack`, and `default`.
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
import { VOXEL_SIZE } from './armorCraftHelpers.js';
import {
  buildCopperanvilRunedDwarvenHarness,
  buildIronthornVanguardBrigandineStand,
  buildMorningstarPaladinPlateStand,
} from './armorStandsA.js';
import {
  buildEmeraldWardenLeafscaleStand,
  buildGreyharborAdmiralCoatAndTrophyRack,
  buildSunspireGildedCataphractStand,
} from './armorStandsB.js';

export const PACK_ID = 'pack_regional_armor_stands_and_trophies';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'marches_ironthorn',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'sunspire_sultanate',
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
  arm_morningstar_paladin_plate_stand: buildMorningstarPaladinPlateStand,
  arm_ironthorn_vanguard_brigandine_stand: buildIronthornVanguardBrigandineStand,
  arm_copperanvil_runed_dwarven_harness: buildCopperanvilRunedDwarvenHarness,
  arm_emerald_warden_leafscale_stand: buildEmeraldWardenLeafscaleStand,
  arm_sunspire_gilded_cataphract_stand: buildSunspireGildedCataphractStand,
  arm_greyharbor_admiral_coat_and_trophy_rack: buildGreyharborAdmiralCoatAndTrophyRack,
});

/**
 * Links binding each regional armor stand or trophy display to its polity,
 * architectural venue, heraldic motifs, featured arms, and emissive state.
 */
export const ARMOR_STAND_LINKS = Object.freeze({
  arm_morningstar_paladin_plate_stand: Object.freeze({
    polityId: 'kingdom_morningstar',
    displayRole: 'paladin_plate_stand',
    venueTags: Object.freeze(['castle_hall', 'chapel_armory', 'knight_barracks']),
    heraldicMotif: 'golden_sunburst',
    featuredWeapons: Object.freeze(['greatsword', 'heater_shield']),
    hasEmissive: false,
  }),
  arm_ironthorn_vanguard_brigandine_stand: Object.freeze({
    polityId: 'marches_ironthorn',
    displayRole: 'vanguard_brigandine_rack',
    venueTags: Object.freeze(['frontier_fort', 'guard_barracks', 'watchtower']),
    heraldicMotif: 'iron_thorn_chevron',
    featuredWeapons: Object.freeze(['arbalest_crossbow', 'crossbow_bolts', 'halberd']),
    hasEmissive: false,
  }),
  arm_copperanvil_runed_dwarven_harness: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    displayRole: 'runed_dwarven_harness',
    venueTags: Object.freeze(['forge_guildhall', 'citadel_armory', 'master_smithy']),
    heraldicMotif: 'anvil_diamond_rune',
    featuredWeapons: Object.freeze(['twin_war_axes']),
    hasEmissive: true,
    emissiveHex: '#f0dc86',
  }),
  arm_emerald_warden_leafscale_stand: Object.freeze({
    polityId: 'concord_emerald_bough',
    displayRole: 'warden_leafscale_stand',
    venueTags: Object.freeze(['ranger_lodge', 'grove_sanctum', 'homestead']),
    heraldicMotif: 'stag_antlers_jade_leaf',
    featuredWeapons: Object.freeze(['recurved_longbow', 'leaf_quiver']),
    hasEmissive: false,
  }),
  arm_sunspire_gilded_cataphract_stand: Object.freeze({
    polityId: 'sunspire_sultanate',
    displayRole: 'gilded_cataphract_alcove',
    venueTags: Object.freeze(['palace_gallery', 'caravanserai_vault', 'royal_barracks']),
    heraldicMotif: 'crescent_and_sun_ogee',
    featuredWeapons: Object.freeze(['shamshir_scimitar']),
    hasEmissive: false,
  }),
  arm_greyharbor_admiral_coat_and_trophy_rack: Object.freeze({
    polityId: 'kingdom_greyharbor_south',
    displayRole: 'admiral_trophy_cabinet',
    venueTags: Object.freeze(['admiralty_hall', 'harbor_guild', 'captain_quarters']),
    heraldicMotif: 'brass_ship_wheel_anchor',
    featuredWeapons: Object.freeze(['crossed_boarding_cutlasses', 'brass_spyglass']),
    hasEmissive: false,
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'arm_morningstar_paladin_plate_stand',
    name: '晨星圣骑士银钢板甲展示架',
    nameEn: 'Morningstar Paladin Plate Stand',
    functionalSlotType: 'display_shelf',
    role: 'paladin_plate_stand',
    polityId: 'kingdom_morningstar',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.53, y: 0, z: -0.46 }),
      max: Object.freeze({ x: 0.53, y: 2.16, z: 0.46 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 9,
      displaySlotCapacity: 4,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'endgrain', 'fabric', 'feather',
      'forged_metal', 'iron', 'silk', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_morningstar_plate_inspect',
        label: 'Inspect Fluted Paladin Plate and Sunburst Gorget',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.25, z: 0.58 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_morningstar_plate_equip',
        label: 'Draw Greatsword or Polish Crest Plume',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.82, y: 0, z: 0.72 }), yawRad: Math.PI * 0.75 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.38, y: 0.96, z: 0.32 }), yawRad: Math.PI * 0.75 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -1.05, y: 0, z: 0.92 }), yawRad: Math.PI * 0.75 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'arm_ironthorn_vanguard_brigandine_stand',
    name: '铁棘边军镶钉锁鳞皮甲架',
    nameEn: 'Ironthorn Vanguard Brigandine Stand',
    functionalSlotType: 'display_shelf',
    role: 'vanguard_brigandine_rack',
    polityId: 'marches_ironthorn',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.62, y: 0, z: -0.36 }),
      max: Object.freeze({ x: 0.62, y: 2.1, z: 0.36 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 7,
      displaySlotCapacity: 6,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'endgrain', 'fabric', 'feather',
      'forged_metal', 'fur', 'iron', 'stone', 'thatch', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_ironthorn_plate_inspect',
        label: 'Inspect Studded Brigandine and Wolf-Fur Pauldrons',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.15, z: 0.52 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_ironthorn_bolts_restock',
        label: 'Restock Steel Crossbow Bolts at Base Quiver Rack',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.58, y: 0, z: 0.92 }), yawRad: -Math.PI * 0.8 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.3, y: 0.42, z: 0.38 }), yawRad: -Math.PI * 0.8 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.78, y: 0, z: 1.18 }), yawRad: -Math.PI * 0.8 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'arm_copperanvil_runed_dwarven_harness',
    name: '铜砧符文矮人玄武青铜重甲台',
    nameEn: 'Copperanvil Runed Dwarven Harness',
    functionalSlotType: 'display_shelf',
    role: 'runed_dwarven_harness',
    polityId: 'commonwealth_copperanvil',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.77, y: 0, z: -0.42 }),
      max: Object.freeze({ x: 0.77, y: 1.92, z: 0.42 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 11,
      displaySlotCapacity: 5,
      lightRadiusM: 3.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'fabric', 'forged_metal',
      'fur', 'iron', 'scale', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_copperanvil_rune_inspect',
        label: 'Examine Glowing Amber Chest Rune and Beard-Guard Helm',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.08 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.2, z: 0.56 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.32 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_copperanvil_axe_check',
        label: 'Inspect Twin War-Axe Brackets',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.96, y: 0, z: 0.65 }), yawRad: Math.PI * 0.7 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.6, y: 1.4, z: 0.25 }), yawRad: Math.PI * 0.7 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -1.18, y: 0, z: 0.85 }), yawRad: Math.PI * 0.7 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'arm_emerald_warden_leafscale_stand',
    name: '翠枝林卫叶鳞软甲鹿角架',
    nameEn: 'Emerald Warden Leafscale Stand',
    functionalSlotType: 'display_shelf',
    role: 'warden_leafscale_stand',
    polityId: 'concord_emerald_bough',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.52, y: 0, z: -0.51 }),
      max: Object.freeze({ x: 0.52, y: 2.22, z: 0.51 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 10,
      displaySlotCapacity: 4,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'endgrain', 'fabric', 'foliage',
      'forged_metal', 'fur', 'glaze', 'scale', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_emerald_leafscale_inspect',
        label: 'Admire Leafscale Armor and Jade-Inlaid Cloak Clasp',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.38, z: 0.5 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_emerald_quiver_check',
        label: 'Check Leaf-Shaped Leather Quiver and Fletching',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: 0, z: 0.55 }), yawRad: -Math.PI * 0.65 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.36, y: 1.25, z: -0.08 }), yawRad: -Math.PI * 0.65 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.08, y: 0, z: 0.72 }), yawRad: -Math.PI * 0.65 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'arm_sunspire_gilded_cataphract_stand',
    name: '日冕苏丹鎏金鳞甲具装拱龛',
    nameEn: 'Sunspire Gilded Cataphract Stand',
    functionalSlotType: 'display_shelf',
    role: 'gilded_cataphract_alcove',
    polityId: 'sunspire_sultanate',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.53, y: 0, z: -0.46 }),
      max: Object.freeze({ x: 0.53, y: 2.22, z: 0.46 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 12,
      displaySlotCapacity: 5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'endgrain', 'fabric', 'forged_metal',
      'fur', 'glaze', 'iron', 'scale', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_sunspire_cataphract_inspect',
        label: 'Examine Gilded Scale-Mail and Crescent Brass Pauldrons',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.12 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.3, z: 0.54 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.36 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_sunspire_scimitar_cradle',
        label: 'Inspect Damascene Scimitar on Display Cradle',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 0.96 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.42, z: 0.48 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 1.24 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'arm_greyharbor_admiral_coat_and_trophy_rack',
    name: '灰港上将礼服与航海战利品陈列柜',
    nameEn: 'Greyharbor Admiral Coat and Trophy Rack',
    functionalSlotType: 'decor',
    role: 'admiral_trophy_cabinet',
    polityId: 'kingdom_greyharbor_south',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.76, y: 0, z: -0.34 }),
      max: Object.freeze({ x: 0.76, y: 2.28, z: 0.34 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 13,
      displaySlotCapacity: 4,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'endgrain', 'fabric', 'feather',
      'forged_metal', 'fur', 'glass', 'glaze', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_greyharbor_admiral_inspect',
        label: 'Admire Admiral Coat, Tricorn Hat and Ship-Wheel Crest',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.02 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.32, z: 0.46 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.28 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_greyharbor_spyglass_view',
        label: 'Inspect Extended Brass Spyglass and Cutlass Trophy',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.78, y: 0, z: 0.78 }), yawRad: Math.PI * 0.8 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.46, y: 1.18, z: 0.2 }), yawRad: Math.PI * 0.8 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.96, y: 0, z: 1.0 }), yawRad: Math.PI * 0.8 }),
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
  const armorLink = ARMOR_STAND_LINKS[id];
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), ceremonial ${polityId} armory display furnishing sculpted at ${vs} m micro-voxel craft for halls, barracks, guildhalls, and homesteads.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'regional_armor_stands_and_trophies',
    'armory',
    'heraldic_display',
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
    declaredDrawCalls: Math.min(2, cap.maxDrawCalls),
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
    azimuthDeg: 34,
    elevationDeg: 18,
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
    clearanceRadiusM: +(footprintRadiusM + 0.55).toFixed(3),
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
    armorLink,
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
      requiresFrontAccessClearance: functionalSlotType === 'display_shelf',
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
    armorLink,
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
  armorStandLinks: ARMOR_STAND_LINKS,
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
