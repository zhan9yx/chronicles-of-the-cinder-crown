/**
 * @file src/content/packs/props_civic/arcane_and_artisan_workbenches/index.js
 * Lazy zero-Three.js RPG crafting workbench & artisan table pack
 * (`pack_arcane_and_artisan_workbenches`, domain: 'furnishings',
 * 5 iconic interactive crafting stations sculpted at 0.025m micro-voxel craft).
 *
 * Exports `WORKBENCH_FURNISHING_LINKS`, `ENTRIES`, `entries`, and `pack`.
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
import { VOXEL_SIZE } from './craftCommon.js';
import { WORKBENCHES_A_BUILDERS } from './workbenchesA.js';
import { WORKBENCHES_B_BUILDERS } from './workbenchesB.js';

export const PACK_ID = 'pack_arcane_and_artisan_workbenches';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'silver_spire_academy',
  'neutral_mistfen_apothecary_coven',
  'commonwealth_copperanvil',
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
  ...WORKBENCHES_A_BUILDERS,
  ...WORKBENCHES_B_BUILDERS,
});

/**
 * Direct links binding each interactive RPG crafting station to its canonical
 * polity, guild workshop role, crafting discipline, and floor clearance.
 */
export const WORKBENCH_FURNISHING_LINKS = Object.freeze({
  wkb_silver_spire_runesmith_enchanting_table: Object.freeze({
    polityId: 'silver_spire_academy',
    roomRole: 'arcane_enchanting_sanctum',
    craftDiscipline: 'enchanting',
    ambienceTag: 'basalt_cerulean_runic_altar',
    recommendedRadiusM: 3.2,
    hasEmissive: true,
    emissiveHex: '#5cd8f0',
  }),
  wkb_mistfen_herbalist_distillation_bench: Object.freeze({
    polityId: 'neutral_mistfen_apothecary_coven',
    roomRole: 'apothecary_workshop',
    craftDiscipline: 'alchemy',
    ambienceTag: 'cedar_copper_alembic_herbalist',
    recommendedRadiusM: 3.0,
    hasEmissive: true,
    emissiveHex: '#5cf09a',
  }),
  wkb_copperanvil_jeweler_gemcutter_lathe: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    roomRole: 'lapidary_guild_workshop',
    craftDiscipline: 'jewelcrafting',
    ambienceTag: 'oak_bronze_treadle_gem_lathe',
    recommendedRadiusM: 2.9,
    hasEmissive: true,
    emissiveHex: '#f0dfa0',
  }),
  wkb_greyharbor_cartographer_drafting_desk: Object.freeze({
    polityId: 'kingdom_greyharbor_south',
    roomRole: 'navigator_chartroom',
    craftDiscipline: 'cartography',
    ambienceTag: 'mahogany_brass_sea_chart_desk',
    recommendedRadiusM: 3.0,
    hasEmissive: true,
    emissiveHex: '#f0dfa0',
  }),
  wkb_emeraldbough_bowyer_fletching_bench: Object.freeze({
    polityId: 'concord_emerald_bough',
    roomRole: 'bowyer_fletcher_workshop',
    craftDiscipline: 'bowyery',
    ambienceTag: 'elm_yew_tillering_bench',
    recommendedRadiusM: 3.0,
    hasEmissive: true,
    emissiveHex: '#f0dfa0',
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'wkb_silver_spire_runesmith_enchanting_table',
    name: '银塔符文附魔祭坛台',
    nameEn: 'Silver Spire Runesmith Enchanting Table',
    functionalSlotType: 'workbench_anvil',
    role: 'enchanting_table',
    polityId: 'silver_spire_academy',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.90, y: 0, z: -0.90 }),
      max: Object.freeze({ x: 0.90, y: 1.75, z: 0.90 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 10,
      storageSlotCapacity: 8,
      lightRadiusM: 5.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'fabric', 'glass',
      'iron', 'plaster', 'silk', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_enchant_table_craft',
        label: 'Inscribe Runes at Enchanting Altar',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.35 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.95, z: 0.72 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.55 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_enchant_table_drawers',
        label: 'Retrieve Rune-Chalk from Arcane Drawers',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 1.32, y: 0, z: 0 }), yawRad: -Math.PI * 0.5 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: 0.55, z: 0 }), yawRad: -Math.PI * 0.5 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.50, y: 0, z: 0 }), yawRad: -Math.PI * 0.5 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'wkb_mistfen_herbalist_distillation_bench',
    name: '雾泽草药铜蒸馏工作台',
    nameEn: 'Mistfen Herbalist Distillation Bench',
    functionalSlotType: 'counter',
    role: 'apothecary_distillation_bench',
    polityId: 'neutral_mistfen_apothecary_coven',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.10, y: 0, z: -0.60 }),
      max: Object.freeze({ x: 1.10, y: 1.75, z: 0.60 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 8,
      displaySlotCapacity: 4,
      storageSlotCapacity: 6,
      lightRadiusM: 4.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'foliage', 'forged_metal', 'glass', 'glaze', 'plaster', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_apothecary_distill',
        label: 'Tend Copper Alembic and Reagent Flasks',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0.95, z: 0.45 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 1.28 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_apothecary_grind',
        label: 'Grind Dried Herbs in Brass Mortar',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0.92, z: 0.42 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 1.28 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'wkb_copperanvil_jeweler_gemcutter_lathe',
    name: '铜砧矮人珠宝切磨车床台',
    nameEn: 'Copperanvil Jeweler Gemcutter Lathe',
    functionalSlotType: 'workbench_anvil',
    role: 'gemcutter_lathe_bench',
    polityId: 'commonwealth_copperanvil',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.00, y: 0, z: -0.60 }),
      max: Object.freeze({ x: 1.00, y: 1.50, z: 0.60 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 7,
      displaySlotCapacity: 3,
      storageSlotCapacity: 6,
      lightRadiusM: 4.0,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'forged_metal', 'fur',
      'glass', 'iron', 'metal', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_jeweler_lathe_cut',
        label: 'Facet Gemstones on Treadle Grinding Lathe',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 0.95, z: 0.36 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 0, z: 1.28 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_jeweler_tray_inspect',
        label: 'Inspect Cut Gems Under Brass Loupe Lamp',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.15, y: 0.92, z: 0.48 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 1.28 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'wkb_greyharbor_cartographer_drafting_desk',
    name: '灰港制图师航海绘图桌',
    nameEn: 'Greyharbor Cartographer Drafting Desk',
    functionalSlotType: 'dining_table',
    role: 'cartographer_drafting_desk',
    polityId: 'kingdom_greyharbor_south',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.05, y: 0, z: -0.625 }),
      max: Object.freeze({ x: 1.05, y: 1.55, z: 0.625 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 11,
      customerSeatCapacity: 2,
      storageSlotCapacity: 8,
      lightRadiusM: 4.5,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'fabric', 'feather', 'glass',
      'glaze', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_cartographer_draft',
        label: 'Plot Sea Routes on Parchment Chart',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.10, y: 0, z: 1.08 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.10, y: 0.92, z: 0.42 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.10, y: 0, z: 1.32 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_cartographer_scrolls',
        label: 'Retrieve Rolled Charts from Scroll Cubbies',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: 1.08 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0.56, z: 0.55 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: 1.32 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'wkb_emeraldbough_bowyer_fletching_bench',
    name: '翡枝制弓与羽箭工艺台',
    nameEn: 'Emeraldbough Bowyer Fletching Bench',
    functionalSlotType: 'workbench_anvil',
    role: 'bowyer_fletching_bench',
    polityId: 'concord_emerald_bough',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.10, y: 0, z: -0.575 }),
      max: Object.freeze({ x: 1.10, y: 1.60, z: 0.575 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 7,
      displaySlotCapacity: 2,
      storageSlotCapacity: 6,
      lightRadiusM: 4.0,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'fabric', 'feather',
      'forged_metal', 'glass', 'glaze', 'metal', 'plaster', 'thatch', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_bowyer_tiller',
        label: 'Shape Yew Longbow Blank in Vise Jaws',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0.96, z: 0.42 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 1.28 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_bowyer_fletch',
        label: 'Fletch Cedar Arrows beside Quiver Stand',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.55, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.48, y: 0.92, z: 0.35 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 1.28 }), yawRad: Math.PI }),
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
  const workbenchLink = WORKBENCH_FURNISHING_LINKS[id];
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), interactive ${polityId} guild crafting station authored at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'arcane_and_artisan_workbenches',
    'crafting_station',
    'guild_workshop',
    workbenchLink.craftDiscipline,
    polityId,
    role,
    workbenchLink.roomRole,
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
    footprintRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg: 2,
    clearanceRadiusM: workbenchLink.recommendedRadiusM,
    polityId,
    role,
    roomRole: workbenchLink.roomRole,
  });
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    polityId,
    workbenchLink,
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
    workbenchLink,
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
  workbenchFurnishingLinks: WORKBENCH_FURNISHING_LINKS,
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
