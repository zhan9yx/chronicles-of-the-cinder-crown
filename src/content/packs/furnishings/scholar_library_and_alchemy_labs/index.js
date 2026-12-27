/**
 * @file src/content/packs/furnishings/scholar_library_and_alchemy_labs/index.js
 * Lazy zero-Three.js arcane academy, library, and alchemist laboratory hero
 * interior furnishings pack (`pack_scholar_library_and_alchemy_labs`,
 * domain: 'furnishings', 5 museum-grade centerpieces crafted at 0.025m micro-voxel craft).
 *
 * Exports `ARCANE_LAB_LINKS`, `ENTRIES`, and `pack`.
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
import { ARCANE_LAB_A_BUILDERS, VOXEL_SIZE } from './labA.js';
import { ARCANE_LAB_B_BUILDERS } from './labB.js';

export const PACK_ID = 'pack_scholar_library_and_alchemy_labs';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'silver_spire_academy',
  'concord_emerald_bough',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...ARCANE_LAB_A_BUILDERS,
  ...ARCANE_LAB_B_BUILDERS,
});

/**
 * Interior academy, library, and apothecary placement links binding each hero
 * centerpiece to its corresponding room role and polity identity.
 */
export const ARCANE_LAB_LINKS = Object.freeze({
  alchemical_distillation_lab: Object.freeze({
    roomCategory: 'alchemy_distillation_laboratory',
    ambienceTag: 'burnished_alembic_emerald_spirit',
    polityId: 'silver_spire_academy',
    assetIds: Object.freeze(['lab_alchemist_copper_distillation_still']),
    recommendedClearanceM: 2.8,
  }),
  runesmith_enchanting_sanctum: Object.freeze({
    roomCategory: 'arcane_enchanting_pedestal_sanctum',
    ambienceTag: 'obsidian_marble_cerulean_prism',
    polityId: 'silver_spire_academy',
    assetIds: Object.freeze(['lab_runesmith_enchanting_lectern_pedestal']),
    recommendedClearanceM: 2.6,
  }),
  grand_arcane_library: Object.freeze({
    roomCategory: 'scholar_codex_scroll_archive',
    ambienceTag: 'oak_parchment_wax_sealed_scriptorium',
    polityId: 'silver_spire_academy',
    assetIds: Object.freeze(['lab_arcane_scroll_wheel_and_codex_rack']),
    recommendedClearanceM: 2.8,
  }),
  natural_philosophy_gallery: Object.freeze({
    roomCategory: 'natural_philosophy_curio_gallery',
    ambienceTag: 'walnut_vitrine_amethyst_fossil',
    polityId: 'silver_spire_academy',
    assetIds: Object.freeze(['lab_crystal_specimen_and_fossil_vitrine']),
    recommendedClearanceM: 2.6,
  }),
  herbalist_apothecary_workshop: Object.freeze({
    roomCategory: 'botanical_apothecary_prep_workshop',
    ambienceTag: 'oak_granite_sage_lavender_amber',
    polityId: 'concord_emerald_bough',
    assetIds: Object.freeze(['lab_apothecary_mortar_and_drying_table']),
    recommendedClearanceM: 3.0,
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'lab_alchemist_copper_distillation_still',
    name: '银塔炼金铜制蒸馏台',
    nameEn: 'Alchemist Copper Distillation Still',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    role: 'alchemist_distillation_bench',
    polityId: 'silver_spire_academy',
    wallAnchored: true,
    targetRooms: Object.freeze(['alchemical_distillation_lab']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.1, y: 0, z: -0.6 }),
      max: Object.freeze({ x: 1.1, y: 2.1, z: 0.6 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 8,
      lightRadiusM: 4.0,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'forged_metal', 'fur',
      'glass', 'glaze', 'iron', 'plaster', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_still_distill',
        label: 'Operate Alembic Distillation Still',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 1.15 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 1.18, z: 0.56 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_still_reagents',
        label: 'Measure Reagents and Check Formula Ledger',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: 1.15 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0.96, z: 0.55 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'lab_runesmith_enchanting_lectern_pedestal',
    name: '符文附魔棱镜讲台',
    nameEn: 'Runesmith Enchanting Lectern Pedestal',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    role: 'enchanting_lectern_pedestal',
    polityId: 'silver_spire_academy',
    wallAnchored: false,
    targetRooms: Object.freeze(['runesmith_enchanting_sanctum']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.85, y: 0, z: -0.75 }),
      max: Object.freeze({ x: 0.85, y: 1.9, z: 0.75 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 10,
      lightRadiusM: 5.0,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'fur', 'glass',
      'iron', 'plaster', 'silk', 'stone',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_lectern_inscribe',
        label: 'Inscribe Runes Upon Open Spell-Grimoire',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.08, z: 0.35 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.4 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_lectern_prism',
        label: 'Focus Cerulean Crystal Prism Calipers',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.2 }), yawRad: 0 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.56, z: -0.35 }), yawRad: 0 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.35 }), yawRad: 0 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'lab_arcane_scroll_wheel_and_codex_rack',
    name: '奥术转轮书架与卷轴格柜',
    nameEn: 'Arcane Scroll Wheel and Codex Rack',
    category: 'furnishing',
    functionalSlotType: 'display_shelf',
    role: 'scroll_wheel_codex_station',
    polityId: 'silver_spire_academy',
    wallAnchored: true,
    targetRooms: Object.freeze(['grand_arcane_library']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.05, y: 0, z: -0.6 }),
      max: Object.freeze({ x: 1.05, y: 2.2, z: 0.6 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 9,
      displaySlotCapacity: 4,
      lightRadiusM: 3.0,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'forged_metal', 'fur',
      'glass', 'glaze', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_wheel_rotate_codices',
        label: 'Turn Rotating Bookwheel to Read Codices',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.55, y: 0, z: 1.15 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.55, y: 1.15, z: 0.45 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.55, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_wheel_draw_scroll',
        label: 'Select Wax-Sealed Scroll from Cubby Rack',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.52, y: 0, z: 1.15 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.52, y: 1.32, z: 0.25 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.52, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'lab_crystal_specimen_and_fossil_vitrine',
    name: '晶矿化石自然博物展柜',
    nameEn: 'Crystal Specimen and Fossil Vitrine',
    category: 'furnishing',
    functionalSlotType: 'display_shelf',
    role: 'natural_philosophy_vitrine',
    polityId: 'silver_spire_academy',
    wallAnchored: true,
    targetRooms: Object.freeze(['natural_philosophy_gallery']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.1, y: 0, z: -0.5 }),
      max: Object.freeze({ x: 1.1, y: 2.1, z: 0.5 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 11,
      displaySlotCapacity: 4,
      lightRadiusM: 3.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fur', 'glass',
      'glaze', 'iron', 'plaster', 'scale', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_vitrine_amethyst',
        label: 'Inspect Glowing Amethyst Geode and Ammonite',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 1.25, z: 0.42 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 1.2 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_vitrine_drawers',
        label: 'Browse Catalog Index Drawers',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.52, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.52, y: 0.52, z: 0.48 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.52, y: 0, z: 1.2 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'lab_apothecary_mortar_and_drying_table',
    name: '药师石臼与悬药制备台',
    nameEn: 'Apothecary Mortar and Drying Table',
    category: 'furnishing',
    functionalSlotType: 'counter',
    role: 'apothecary_prep_counter',
    polityId: 'concord_emerald_bough',
    wallAnchored: false,
    targetRooms: Object.freeze(['herbalist_apothecary_workshop']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.2, y: 0, z: -0.6 }),
      max: Object.freeze({ x: 1.2, y: 1.95, z: 0.6 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 9,
      lightRadiusM: 3.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage',
      'glass', 'glaze', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_apothecary_mortar',
        label: 'Grind Dried Herbs in Granite Mortar',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.68, y: 0, z: 1.15 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.68, y: 1.02, z: 0.36 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.68, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_apothecary_scale',
        label: 'Weigh Tonics on Brass Apothecary Scale',
        role: 'trade',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 0, z: 1.15 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 1.08, z: 0.38 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_apothecary_herbs',
        label: 'Gather Hanging Sage and Lavender Bundles',
        role: 'restock',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.15 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.55, z: 0.1 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.3 }), yawRad: Math.PI }),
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
    category,
    functionalSlotType,
    role,
    polityId,
    wallAnchored,
    targetRooms,
    vs,
    bounds,
    contributionSpec,
    materialKeys,
    interactionSockets,
  } = spec;
  const rawBuild = BUILDERS[id];
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const roomLinks = Object.freeze(
    Object.fromEntries(targetRooms.map((room) => [room, ARCANE_LAB_LINKS[room]]))
  );
  const lore = `${name} (${nameEn}), grand ${polityId} scholar and alchemy centerpiece for ${targetRooms.join(', ')} authored at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'scholar_library_and_alchemy_labs',
    'arcane_lab_hero',
    polityId,
    role,
    ...targetRooms,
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
    maxSlopeDeg: 4,
    clearanceRadiusM: +(footprintRadiusM + 0.65).toFixed(3),
    role,
    polityId,
    wallAnchored,
    preferredRooms: targetRooms,
  });
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    wallAnchored,
    polityId,
    targetRooms,
    roomLinks,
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
    category,
    domain: PACK_DOMAIN,
    baseClass,
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    forbidStaticWater: true,
    polityId,
    targetRooms,
    roomLinks,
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
  arcaneLabLinks: ARCANE_LAB_LINKS,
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
