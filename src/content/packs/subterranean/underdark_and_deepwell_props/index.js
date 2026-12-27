/**
 * @file src/content/packs/subterranean/underdark_and_deepwell_props/index.js
 * Lazy zero-Three.js Underdark & Deepwell subterranean props and craft stations
 * pack (`pack_underdark_and_deepwell_props`, domain: 'furnishings', 5 assets @ 0.03m).
 *
 * Exports `UNDERDARK_PROP_LINKS`, `ENTRIES`, and `pack`.
 * Pure JS, zero three imports, zero matte fallback, zero static baked fluids.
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
import { UNDERDARK_PROPS_A_BUILDERS, VOXEL_SIZE } from './underdarkPropsA.js';
import { UNDERDARK_PROPS_B_BUILDERS } from './underdarkPropsB.js';

export const PACK_ID = 'pack_underdark_and_deepwell_props';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const UNDERDARK_POLITY_IDS = Object.freeze([
  'underdark_drow_enclave',
  'neutral_mistfen_apothecary_coven',
  'commonwealth_copperanvil',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...UNDERDARK_PROPS_A_BUILDERS,
  ...UNDERDARK_PROPS_B_BUILDERS,
});

/**
 * Direct mapping from each Underdark & Deepwell storytelling prop / craft station
 * to its canonical sub-biome, faction/polity owner, world-atlas anchor site,
 * emissive lighting metadata, and dry-shell container invariants.
 */
export const UNDERDARK_PROP_LINKS = Object.freeze({
  udk_drow_spidersilk_weaving_loom: Object.freeze({
    polityId: 'underdark_drow_enclave',
    factionIds: Object.freeze(['underdark_drow_enclave']),
    capitalCityId: null,
    hubSiteId: 'town_mistfen',
    primarySubBiome: 'underdark_mycelium_cavern',
    subBiomes: Object.freeze(['underdark_mycelium_cavern', 'underdark_drow_enclave']),
    propRole: 'spidersilk_weaving_loom',
    hasEmissive: true,
    emissiveHex: '#d270f0',
    kelvin: 9200,
    lightTone: 'violet_shuttle_lantern',
    forbidStaticWater: true,
    recommendedRadiusM: 1.5,
    spacingHintM: 8,
  }),
  udk_myconid_spore_fermenting_vat: Object.freeze({
    polityId: 'neutral_mistfen_apothecary_coven',
    factionIds: Object.freeze(['neutral_mistfen_apothecary_coven']),
    capitalCityId: null,
    hubSiteId: 'town_mistfen',
    primarySubBiome: 'underdark_mycelium_cavern',
    subBiomes: Object.freeze(['underdark_mycelium_cavern']),
    propRole: 'spore_fermenting_vat',
    hasEmissive: true,
    emissiveHex: '#5ce4ee',
    kelvin: 7800,
    lightTone: 'cyan_bioluminescent_spore',
    forbidStaticWater: true,
    recommendedRadiusM: 1.45,
    spacingHintM: 7,
  }),
  udk_deepdelve_crystal_cutting_bench: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    factionIds: Object.freeze(['commonwealth_copperanvil']),
    capitalCityId: 'capital_copperanvil_ironvein',
    hubSiteId: 'capital_copperanvil_ironvein',
    primarySubBiome: 'deepwell_salt_karst_darkriver',
    subBiomes: Object.freeze(['deepwell_salt_karst_darkriver', 'commonwealth_copperanvil']),
    propRole: 'crystal_cutting_bench',
    hasEmissive: true,
    emissiveHex: '#a6f0ee',
    kelvin: 7600,
    lightTone: 'violet_cyan_quartz_prism',
    forbidStaticWater: true,
    recommendedRadiusM: 1.5,
    spacingHintM: 8,
  }),
  udk_karst_darkriver_lantern_piling: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    factionIds: Object.freeze(['commonwealth_copperanvil']),
    capitalCityId: null,
    hubSiteId: 'pilot_port_hydro_megacity',
    primarySubBiome: 'deepwell_salt_karst_darkriver',
    subBiomes: Object.freeze(['deepwell_salt_karst_darkriver']),
    propRole: 'darkriver_lantern_piling',
    hasEmissive: true,
    emissiveHex: '#4ae6d2',
    kelvin: 7100,
    lightTone: 'teal_fluorite_fog_beacon',
    forbidStaticWater: true,
    recommendedRadiusM: 1.35,
    spacingHintM: 12,
  }),
  udk_abyssal_obsidian_waymarker_totem: Object.freeze({
    polityId: 'underdark_drow_enclave',
    factionIds: Object.freeze(['underdark_drow_enclave']),
    capitalCityId: null,
    hubSiteId: 'town_mistfen',
    primarySubBiome: 'underdark_mycelium_cavern',
    subBiomes: Object.freeze(['underdark_mycelium_cavern', 'deepwell_salt_karst_darkriver']),
    propRole: 'obsidian_waymarker_totem',
    hasEmissive: true,
    emissiveHex: '#a444d8',
    kelvin: 8400,
    lightTone: 'violet_cyan_waymarker_glyph',
    forbidStaticWater: true,
    recommendedRadiusM: 1.4,
    spacingHintM: 18,
  }),
});

const MYCONID_VAT_FLUID_CONTAINERS = Object.freeze([
  Object.freeze({
    id: 'myconid_spore_vat_cavity',
    kind: 'open_vat',
    initialMass: 0,
    dryShell: true,
    forbidStaticWater: true,
    rimY: 1.23,
    floorY: 0.30,
    innerRadiusM: 0.42,
  }),
]);

const ENTRY_SPECS = Object.freeze([
  {
    id: 'udk_drow_spidersilk_weaving_loom',
    name: '卓尔黑曜银丝织蛛机',
    nameEn: 'Drow Spidersilk Weaving Loom',
    role: 'spidersilk_weaving_loom',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.WORKBENCH_ANVIL,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 6,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -1.14, y: 0, z: -0.6 },
      max: { x: 1.14, y: 2.16, z: 0.6 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'fabric', 'forged_metal', 'glass', 'glaze', 'iron', 'metal', 'silk', 'stone'],
    fluidContainers: Object.freeze([]),
    sockets: [
      { id: 'loom_weaver_station', label: 'Spidersilk Weaver Treadles', role: 'interact', pos: [0, 0.9, 0.66], yawRad: Math.PI },
      { id: 'loom_warp_heddles', label: 'Plum and Silver Warp Heddles', role: 'inspect', pos: [0, 1.26, 0.24], yawRad: Math.PI },
      { id: 'loom_shuttle_lantern', label: 'Violet Shuttle Lantern', role: 'toggle_light', pos: [1.02, 1.32, 0.0], yawRad: -Math.PI * 0.5 },
    ],
  },
  {
    id: 'udk_myconid_spore_fermenting_vat',
    name: '蕈人靛紫菌孢发酵酿缸',
    nameEn: 'Myconid Spore Fermenting Vat',
    role: 'spore_fermenting_vat',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.WORKBENCH_ANVIL,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 8,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -0.99, y: 0, z: -0.99 },
      max: { x: 0.99, y: 1.86, z: 0.99 },
    },
    materialKeys: ['brass', 'emissive_rune', 'endgrain', 'foliage', 'glaze', 'plaster', 'scale', 'soil', 'thatch', 'timber'],
    fluidContainers: MYCONID_VAT_FLUID_CONTAINERS,
    sockets: [
      { id: 'spore_vat_spigot', label: 'Brass Fermentation Spigot', role: 'interact', pos: [-0.18, 0.54, 0.78], yawRad: Math.PI },
      { id: 'spore_vat_dry_cavity', label: 'Dry Hollowed Vat Cavity', role: 'inspect', pos: [-0.18, 1.23, 0.42], yawRad: Math.PI },
      { id: 'spore_vat_ladle_rack', label: 'Timber Ladle Rack', role: 'storage', pos: [0.81, 0.96, 0.12], yawRad: -Math.PI * 0.5 },
    ],
  },
  {
    id: 'udk_deepdelve_crystal_cutting_bench',
    name: '深井矮人玄武岩切晶工台',
    nameEn: 'Deepdelve Crystal Cutting Bench',
    role: 'crystal_cutting_bench',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.WORKBENCH_ANVIL,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 5,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -1.14, y: 0, z: -0.6 },
      max: { x: 1.14, y: 1.74, z: 0.6 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal', 'fur', 'glass', 'iron', 'stone', 'timber'],
    fluidContainers: Object.freeze([]),
    sockets: [
      { id: 'bench_prism_clamp', label: 'Clamped Violet-Cyan Quartz Prism', role: 'interact', pos: [0.06, 1.14, 0.48], yawRad: Math.PI },
      { id: 'bench_grinding_wheel', label: 'Spoked Iron Grinding Wheel', role: 'interact', pos: [-0.57, 1.14, 0.42], yawRad: Math.PI },
      { id: 'bench_specimen_satchel', label: 'Leather Specimen Satchel', role: 'storage', pos: [0.84, 1.02, 0.51], yawRad: Math.PI },
    ],
  },
  {
    id: 'udk_karst_darkriver_lantern_piling',
    name: '喀斯特暗河藤壶灯桩系缆墩',
    nameEn: 'Karst Darkriver Lantern Piling',
    role: 'darkriver_lantern_piling',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.LIGHTING,
    requiresFrontAccessClearance: false,
    maxSlopeDeg: 10,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -0.78, y: 0, z: -0.78 },
      max: { x: 0.78, y: 2.64, z: 0.78 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'endgrain', 'forged_metal', 'glass', 'iron', 'plaster', 'sand', 'stone', 'thatch', 'timber'],
    fluidContainers: Object.freeze([]),
    sockets: [
      { id: 'piling_mooring_bollard', label: 'Limestone Mooring Bollard and Ring', role: 'interact', pos: [-0.33, 0.66, 0.48], yawRad: Math.PI },
      { id: 'piling_rope_coil', label: 'Coiled Hemp Dock Rope', role: 'inspect', pos: [0.33, 0.39, 0.42], yawRad: Math.PI },
      { id: 'piling_fluorite_beacon', label: 'Teal Fluorite Fog-Beacon', role: 'toggle_light', pos: [0, 1.44, 0.54], yawRad: Math.PI },
    ],
  },
  {
    id: 'udk_abyssal_obsidian_waymarker_totem',
    name: '幽渊黑曜符箭风铃路标碑',
    nameEn: 'Abyssal Obsidian Waymarker Totem',
    role: 'obsidian_waymarker_totem',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.LIGHTING,
    requiresFrontAccessClearance: false,
    maxSlopeDeg: 12,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -0.9, y: 0, z: -0.84 },
      max: { x: 0.9, y: 2.88, z: 0.84 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'forged_metal', 'glaze', 'metal', 'plaster', 'sand', 'scale', 'soil', 'stone'],
    fluidContainers: Object.freeze([]),
    sockets: [
      { id: 'totem_compass_medallion', label: 'Brass Directional Compass Medallion', role: 'inspect', pos: [0, 0.6, 0.66], yawRad: Math.PI },
      { id: 'totem_chime_rings', label: 'Chained Silver Chime-Rings', role: 'interact', pos: [0.69, 1.56, 0.0], yawRad: -Math.PI * 0.5 },
      { id: 'totem_glyph_arrows', label: 'Violet-Cyan Waymarker Arrows', role: 'toggle_light', pos: [0, 2.04, 0.36], yawRad: Math.PI },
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
  const { id, name, nameEn, role, functionalSlotType, requiresFrontAccessClearance, maxSlopeDeg, vs, fluidContainers } = spec;
  const rawBuild = BUILDERS[id];
  const underdarkLink = UNDERDARK_PROP_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = round4(bounds.max.x - bounds.min.x);
  const heightM = round4(bounds.max.y - bounds.min.y);
  const depthM = round4(bounds.max.z - bounds.min.z);
  const footprintW = Math.max(1, Math.ceil(widthM));
  const footprintD = Math.max(1, Math.ceil(depthM));
  const lore = `${name} (${nameEn}), subterranean Underdark and Deepwell prop for ${underdarkLink.primarySubBiome} (${underdarkLink.polityId}) sculpted at ${vs} m micro-voxel craft.`;
  const tags = Object.freeze([
    'underdark_and_deepwell_props',
    'underdark',
    'deepwell',
    underdarkLink.polityId,
    underdarkLink.primarySubBiome,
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
    declaredPrimitives: Math.min(84, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: Math.min(4800, cap.maxVertices),
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: Math.min(spec.materialKeys.length, cap.maxDrawCalls),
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
    footprintRadiusM: underdarkLink.recommendedRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg,
    clearanceRadiusM: underdarkLink.recommendedRadiusM,
    polityId: underdarkLink.polityId,
    preferredBiomes: underdarkLink.subBiomes,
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
    forbidStaticWater: true,
    fluidContainers,
    underdarkLink,
    interactionSockets,
    colliders,
  });

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = rawBuild(innerCtx);
    if (handle && typeof handle === 'object') {
      if (handle.craftTier !== 'v3_mastercraft') {
        const desc = Object.getOwnPropertyDescriptor(handle, 'craftTier');
        if (!desc ? Object.isExtensible(handle) : desc.writable) handle.craftTier = 'v3_mastercraft';
      }
      if (handle.forbidStaticWater !== true) handle.forbidStaticWater = true;
      if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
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
    inst.polityId = underdarkLink.polityId;
    inst.forbidStaticWater = true;
    inst.fluidContainers = fluidContainers;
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
    fluidContainers,
    polityId: underdarkLink.polityId,
    biome: underdarkLink.primarySubBiome,
    underdarkLink,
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

export function verifyUnderdarkAndDeepwellPropsPackContract() {
  return validateAssetPackDescriptor(pack);
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: UNDERDARK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  underdarkPropLinks: UNDERDARK_PROP_LINKS,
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
