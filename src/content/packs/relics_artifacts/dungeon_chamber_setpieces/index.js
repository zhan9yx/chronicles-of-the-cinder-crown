/**
 * @file src/content/packs/relics_artifacts/dungeon_chamber_setpieces/index.js
 * Lazy zero-Three.js Dungeon Room & Crypt Chamber Focal Setpieces pack
 * (`pack_dungeon_chamber_setpieces`, domain: 'furnishings', 5 assets @ 0.03m).
 *
 * Exports `DUNGEON_CHAMBER_LINKS`, `ENTRIES`, and `pack`.
 * Pure JS, zero external engine imports, zero matte fallback, zero static
 * fluids.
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
import { CHAMBERS_A_BUILDERS, VOXEL_SIZE } from './chambersA.js';
import { CHAMBERS_B_BUILDERS } from './chambersB.js';

export const PACK_ID = 'pack_dungeon_chamber_setpieces';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const DUNGEON_CHAMBER_POLITY_IDS = Object.freeze([
  'cinder_abyss_cult',
  'sunken_bell_order',
  'commonwealth_copperanvil',
  'underdark_drow_enclave',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...CHAMBERS_A_BUILDERS,
  ...CHAMBERS_B_BUILDERS,
});

/**
 * Direct mapping from each dungeon chamber / crypt focal setpiece to its
 * canonical sub-biome, faction/polity owner, world-atlas anchor site,
 * emissive lighting metadata, and dry-shell invariants.
 */
export const DUNGEON_CHAMBER_LINKS = Object.freeze({
  dng_iron_gibbet_prisoner_cage: Object.freeze({
    polityId: 'cinder_abyss_cult',
    factionIds: Object.freeze(['cinder_abyss_cult']),
    capitalCityId: null,
    hubSiteId: 'town_copper_springs',
    primarySubBiome: 'cinder_charred_thicket',
    subBiomes: Object.freeze(['cinder_charred_thicket']),
    propRole: 'iron_gibbet_prisoner_cage',
    hasEmissive: true,
    emissiveHex: '#e88a30',
    kelvin: 2200,
    lightTone: 'ember_watch_lantern',
    forbidStaticWater: true,
    recommendedRadiusM: 1.5,
    spacingHintM: 10,
  }),
  dng_runic_summoning_circle_dais: Object.freeze({
    polityId: 'cinder_abyss_cult',
    factionIds: Object.freeze(['cinder_abyss_cult']),
    capitalCityId: null,
    hubSiteId: 'town_mistfen',
    primarySubBiome: 'underdark_mycelium_cavern',
    subBiomes: Object.freeze(['underdark_mycelium_cavern', 'cinder_charred_thicket']),
    propRole: 'runic_summoning_circle_dais',
    hasEmissive: true,
    emissiveHex: '#d43ca0',
    kelvin: 8600,
    lightTone: 'violet_crimson_summoning_rune',
    forbidStaticWater: true,
    recommendedRadiusM: 2.2,
    spacingHintM: 14,
  }),
  dng_sunken_bell_reliquary_altar: Object.freeze({
    polityId: 'sunken_bell_order',
    factionIds: Object.freeze(['sunken_bell_order']),
    capitalCityId: null,
    hubSiteId: 'town_mistfen',
    primarySubBiome: 'mistfen_willow_mire',
    subBiomes: Object.freeze(['mistfen_willow_mire', 'deepwell_salt_karst_darkriver']),
    propRole: 'sunken_bell_reliquary_altar',
    hasEmissive: true,
    emissiveHex: '#78e8b8',
    kelvin: 6200,
    lightTone: 'pale_jade_vigil_taper',
    forbidStaticWater: true,
    recommendedRadiusM: 1.85,
    spacingHintM: 12,
  }),
  dng_dwarven_pressure_plate_treasure_pedestal: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    factionIds: Object.freeze(['commonwealth_copperanvil']),
    capitalCityId: 'capital_copperanvil_ironvein',
    hubSiteId: 'capital_copperanvil_ironvein',
    primarySubBiome: 'deepwell_salt_karst_darkriver',
    subBiomes: Object.freeze(['deepwell_salt_karst_darkriver', 'commonwealth_copperanvil']),
    propRole: 'dwarven_pressure_plate_treasure_pedestal',
    hasEmissive: true,
    emissiveHex: '#f0a838',
    kelvin: 2800,
    lightTone: 'amber_trap_mechanism_glint',
    forbidStaticWater: true,
    recommendedRadiusM: 1.75,
    spacingHintM: 12,
  }),
  dng_chained_obsidian_ward_pillar: Object.freeze({
    polityId: 'underdark_drow_enclave',
    factionIds: Object.freeze(['underdark_drow_enclave']),
    capitalCityId: null,
    hubSiteId: 'town_mistfen',
    primarySubBiome: 'underdark_mycelium_cavern',
    subBiomes: Object.freeze(['underdark_mycelium_cavern', 'deepwell_salt_karst_darkriver']),
    propRole: 'chained_obsidian_ward_pillar',
    hasEmissive: true,
    emissiveHex: '#48a8f0',
    kelvin: 9400,
    lightTone: 'cerulean_violet_ward_seal',
    forbidStaticWater: true,
    recommendedRadiusM: 1.6,
    spacingHintM: 12,
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'dng_iron_gibbet_prisoner_cage',
    name: '锻铁焦木地牢悬囚铁笼架',
    nameEn: 'Iron Gibbet Prisoner Cage',
    role: 'iron_gibbet_prisoner_cage',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.DECOR,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 6,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -0.9, y: 0, z: -0.84 },
      max: { x: 0.9, y: 2.88, z: 0.84 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal', 'glass', 'iron', 'metal', 'stone', 'thatch', 'timber'],
    sockets: [
      { id: 'gibbet_cage_padlock', label: 'Ajar Cage Door and Brass Padlock', role: 'interact', pos: [0.36, 0.96, 0.48], yawRad: Math.PI },
      { id: 'gibbet_winch_crank', label: 'Iron Winch Crank Drum', role: 'interact', pos: [-0.72, 0.87, 0.24], yawRad: Math.PI },
      { id: 'gibbet_watch_lantern', label: 'Cinder Watch Lantern', role: 'toggle_light', pos: [-0.72, 1.98, 0.0], yawRad: Math.PI * 0.5 },
    ],
  },
  {
    id: 'dng_runic_summoning_circle_dais',
    name: '玄武岩绯紫符文召唤祭台',
    nameEn: 'Runic Summoning Circle Dais',
    role: 'runic_summoning_circle_dais',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.DECOR,
    requiresFrontAccessClearance: false,
    maxSlopeDeg: 5,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -1.44, y: 0, z: -1.44 },
      max: { x: 1.44, y: 1.44, z: 1.44 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'forged_metal', 'glaze', 'iron', 'plaster', 'soil', 'stone', 'tile'],
    sockets: [
      { id: 'dais_ritual_censer', label: 'Horned Iron Ritual Censer', role: 'interact', pos: [0.0, 0.93, 0.36], yawRad: Math.PI },
      { id: 'dais_south_steps', label: 'Basalt Ritual Approach Steps', role: 'inspect', pos: [0.0, 0.24, 1.26], yawRad: Math.PI },
      { id: 'dais_candle_pedestal', label: 'Tallow Candle Pedestal', role: 'toggle_light', pos: [0.75, 0.96, 0.75], yawRad: Math.PI },
    ],
  },
  {
    id: 'dng_sunken_bell_reliquary_altar',
    name: '沉钟修会青铜玻璃圣物祭坛',
    nameEn: 'Sunken Bell Reliquary Altar',
    role: 'sunken_bell_reliquary_altar',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.DISPLAY_SHELF,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 5,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -1.26, y: 0, z: -0.72 },
      max: { x: 1.26, y: 2.28, z: 0.72 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'fabric', 'foliage', 'forged_metal', 'glass', 'glaze', 'plaster', 'silk', 'soil', 'stone'],
    sockets: [
      { id: 'altar_reliquary_case', label: 'Verdigris Glass Bell-Chalice Case', role: 'inspect', pos: [0.0, 1.44, 0.42], yawRad: Math.PI },
      { id: 'altar_liturgical_tome', label: 'Indigo Liturgical Scroll Tome', role: 'interact', pos: [-0.66, 1.05, 0.36], yawRad: Math.PI },
      { id: 'altar_vigil_candelabra', label: 'Pale-Jade Vigil Tapers', role: 'toggle_light', pos: [1.02, 1.62, 0.12], yawRad: -Math.PI * 0.5 },
    ],
  },
  {
    id: 'dng_dwarven_pressure_plate_treasure_pedestal',
    name: '矮人机关踏板飞镖藏宝基座',
    nameEn: 'Dwarven Pressure Plate Treasure Pedestal',
    role: 'dwarven_pressure_plate_treasure_pedestal',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.DISPLAY_SHELF,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 4,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -1.08, y: 0, z: -1.08 },
      max: { x: 1.08, y: 1.92, z: 1.08 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'fabric', 'forged_metal', 'glaze', 'iron', 'metal', 'silk', 'stone', 'timber'],
    sockets: [
      { id: 'pedestal_gilded_casket', label: 'Gilded Trophy Casket', role: 'storage', pos: [0.0, 1.5, 0.33], yawRad: Math.PI },
      { id: 'pedestal_pressure_plate', label: 'Sunken Brass Pressure Plate', role: 'interact', pos: [0.0, 0.15, 0.72], yawRad: Math.PI },
      { id: 'pedestal_dart_port_south', label: 'Spring-Dart Trap Port', role: 'inspect', pos: [0.0, 0.24, 0.99], yawRad: Math.PI },
    ],
  },
  {
    id: 'dng_chained_obsidian_ward_pillar',
    name: '铁链封魔黑曜石符印方碑',
    nameEn: 'Chained Obsidian Ward Pillar',
    role: 'chained_obsidian_ward_pillar',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.LIGHTING,
    requiresFrontAccessClearance: false,
    maxSlopeDeg: 8,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -0.96, y: 0, z: -0.96 },
      max: { x: 0.96, y: 3.12, z: 0.96 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'forged_metal', 'glass', 'glaze', 'iron', 'metal', 'soil', 'stone'],
    sockets: [
      { id: 'ward_seal_band', label: 'Cerulean-Violet Ward Seal Band', role: 'toggle_light', pos: [0.0, 1.44, 0.36], yawRad: Math.PI },
      { id: 'ward_shackle_se', label: 'Bolted Corner Iron Shackle', role: 'inspect', pos: [0.6, 0.3, 0.6], yawRad: Math.PI },
      { id: 'ward_collar_clamp', label: 'Upper Chain Binding Collar', role: 'interact', pos: [0.0, 1.74, 0.42], yawRad: Math.PI },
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
  const { id, name, nameEn, role, functionalSlotType, requiresFrontAccessClearance, maxSlopeDeg, vs } = spec;
  const rawBuild = BUILDERS[id];
  const dungeonLink = DUNGEON_CHAMBER_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = round4(bounds.max.x - bounds.min.x);
  const heightM = round4(bounds.max.y - bounds.min.y);
  const depthM = round4(bounds.max.z - bounds.min.z);
  const footprintW = Math.max(1, Math.ceil(widthM));
  const footprintD = Math.max(1, Math.ceil(depthM));
  const fluidContainers = Object.freeze([]);
  const lore = `${name} (${nameEn}), subterranean dungeon room focal setpiece for ${dungeonLink.primarySubBiome} (${dungeonLink.polityId}) sculpted at ${vs} m micro-voxel craft.`;
  const tags = Object.freeze([
    'dungeon_chamber_setpieces',
    'dungeon',
    'crypt',
    dungeonLink.polityId,
    dungeonLink.primarySubBiome,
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
    footprintRadiusM: dungeonLink.recommendedRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg,
    clearanceRadiusM: dungeonLink.recommendedRadiusM,
    polityId: dungeonLink.polityId,
    preferredBiomes: dungeonLink.subBiomes,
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
    dungeonLink,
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
    inst.polityId = dungeonLink.polityId;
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
    polityId: dungeonLink.polityId,
    biome: dungeonLink.primarySubBiome,
    dungeonLink,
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

export function verifyDungeonChamberSetpiecesPackContract() {
  return validateAssetPackDescriptor(pack);
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: DUNGEON_CHAMBER_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  dungeonChamberLinks: DUNGEON_CHAMBER_LINKS,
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
