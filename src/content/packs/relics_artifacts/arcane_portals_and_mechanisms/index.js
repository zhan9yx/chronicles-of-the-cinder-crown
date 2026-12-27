/**
 * @file src/content/packs/relics_artifacts/arcane_portals_and_mechanisms/index.js
 * Lazy zero-Three.js interactive dungeon puzzle mechanisms and arcane rift portal pack
 * (`pack_arcane_portals_and_mechanisms`, 4 heroic micro-voxel centerpieces):
 *
 * - `mch_astral_mirror_light_pedestal` (~1.83m x 1.83m x 2.55m, VS = 0.025m)
 * - `mch_ancient_rune_lever_console` (~1.58m x 1.38m x 1.75m, VS = 0.025m)
 * - `mch_deepwell_brass_steam_valve_wheel` (~1.95m x 1.43m x 2.30m, VS = 0.025m)
 * - `mch_shattered_rift_portal_ring` (~4.92m x 2.12m x 5.28m, VS = 0.04m)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero matte fallback, zero spaced middots, zero Unicode emoji.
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
import * as _m0 from './mch_astral_mirror_light_pedestal.js';
import * as _m1 from './mch_ancient_rune_lever_console.js';
import * as _m2 from './mch_deepwell_brass_steam_valve_wheel.js';
import * as _m3 from './mch_shattered_rift_portal_ring.js';

export const PACK_ID = 'pack_arcane_portals_and_mechanisms';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

/**
 * Direct mapping from each puzzle mechanism and rift portal to its dungeon role,
 * interaction hook, polity lineage, and preferred dungeon/overworld sub-biomes.
 */
export const MECHANISM_DUNGEON_LINKS = Object.freeze({
  mch_astral_mirror_light_pedestal: Object.freeze({
    polityId: 'neutral_astral_monastic_order',
    mechanismRole: 'light_beam_puzzle_pedestal',
    interactionHook: 'rotate_light_mirror_pedestal',
    puzzleType: 'optical_ray_alignment',
    recommendedRadiusM: 2.2,
    supportsTwoWayWalkthrough: false,
    subBiomes: Object.freeze(['astral_observatory_ruins', 'limestone_sanctum_vault', 'alpine_snowpeak']),
    roleSummary: 'Stepped Astral white-limestone rotating dial pedestal cradling an angled octagonal silver-glaze mirror edged in glowing sapphire prism facets for light-beam alignment puzzles.',
  }),
  mch_ancient_rune_lever_console: Object.freeze({
    polityId: 'neutral_clockwork_relic_expedition',
    mechanismRole: 'rune_gate_crank_switch',
    interactionHook: 'pull_dungeon_rune_lever',
    puzzleType: 'binary_gate_switch',
    recommendedRadiusM: 1.9,
    supportsTwoWayWalkthrough: false,
    subBiomes: Object.freeze(['mossy_catacomb_hall', 'whispering_forest', 'sunken_basalt_crypt']),
    roleSummary: 'Moss-draped carved basalt floor gear-housing mounting a heavy forged-iron pull-lever, cast-bronze counterweight knob, exposed spur gears, and twin cyan-amber status rune stones.',
  }),
  mch_deepwell_brass_steam_valve_wheel: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    mechanismRole: 'pressure_steam_valve',
    interactionHook: 'turn_steam_pressure_valve',
    puzzleType: 'pressure_vent_sequence',
    recommendedRadiusM: 2.3,
    supportsTwoWayWalkthrough: false,
    subBiomes: Object.freeze(['copperanvil_deepwell_foundry', 'terracotta_canyon', 'subterranean_boiler_gallery']),
    roleSummary: 'Dwarven Copperanvil riveted copper steam-conduit junction elbow fitted with a large 6-connected crimson-iron spoked handwheel valve, pressure dial gauge, boiler sight-glass, and bronze flange bolts.',
  }),
  mch_shattered_rift_portal_ring: Object.freeze({
    polityId: 'neutral_astral_monastic_order',
    mechanismRole: 'arcane_rift_portal_arch',
    interactionHook: 'activate_shattered_rift_portal',
    puzzleType: 'dimensional_gateway_anchor',
    recommendedRadiusM: 3.6,
    supportsTwoWayWalkthrough: true,
    subBiomes: Object.freeze(['shattered_leyline_crater', 'underdark_obsidian_vault', 'ancient_monolith_plateau']),
    roleSummary: 'Monumental open-walkthrough circular obsidian-and-bronze gateway arch resting on stepped runic anchor pylons with jagged fractured upper keystone and glowing violet-sapphire rim sigils.',
  }),
});

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([
  _m0,
  _m1,
  _m2,
  _m3,
]);

const ENTRY_SPECS = Object.freeze([
  {
    idx: 0,
    id: 'mch_astral_mirror_light_pedestal',
    name: '星轨棱镜折光仪台',
    nameEn: 'Astral Mirror Light Pedestal',
    role: 'light_beam_puzzle_pedestal',
    slotType: 'decor',
    vs: 0.025,
    bounds: {
      min: { x: -0.9125, y: 0, z: -0.9125 },
      max: { x: 0.9125, y: 2.55, z: 0.9125 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'forged_metal', 'glass', 'glaze', 'metal', 'stone'],
    socketDefs: [
      { id: 'astral_mirror_dial_primary', label: 'Azimuth Dial Handle', x: 0, zOff: 0.55 },
      { id: 'astral_mirror_elevation_knob', label: 'Elevation Vernier Wheel', x: -0.78, zOff: 0.35 },
    ],
  },
  {
    idx: 1,
    id: 'mch_ancient_rune_lever_console',
    name: '古老符文玄武岩拉杆机匣',
    nameEn: 'Ancient Rune Lever Console',
    role: 'rune_gate_crank_switch',
    slotType: 'decor',
    vs: 0.025,
    bounds: {
      min: { x: -0.7875, y: 0, z: -0.6875 },
      max: { x: 0.7875, y: 1.75, z: 0.6875 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'foliage', 'forged_metal', 'iron', 'soil', 'stone', 'timber'],
    socketDefs: [
      { id: 'ancient_rune_lever_primary', label: 'Forged Crank Pull-Lever', x: 0, zOff: 0.52 },
      { id: 'ancient_rune_stone_inspect', label: 'Status Rune Pylons', x: -0.58, zOff: 0.42 },
    ],
  },
  {
    idx: 2,
    id: 'mch_deepwell_brass_steam_valve_wheel',
    name: '深井铜砧蒸汽手轮阀门',
    nameEn: 'Deepwell Brass Steam Valve Wheel',
    role: 'pressure_steam_valve',
    slotType: 'decor',
    vs: 0.025,
    bounds: {
      min: { x: -0.975, y: 0, z: -0.7125 },
      max: { x: 0.975, y: 2.3, z: 0.7125 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'forged_metal', 'glass', 'glaze', 'iron', 'stone'],
    socketDefs: [
      { id: 'deepwell_steam_valve_primary', label: 'Crimson-Iron Handwheel Valve', x: 0.1, zOff: 0.56 },
      { id: 'deepwell_pressure_gauge_read', label: 'Boiler Pressure Dial Gauge', x: -0.22, zOff: 0.5 },
    ],
  },
  {
    idx: 3,
    id: 'mch_shattered_rift_portal_ring',
    name: '碎裂裂隙奥术传送环门',
    nameEn: 'Shattered Rift Portal Ring',
    role: 'arcane_rift_portal_arch',
    slotType: 'decor',
    vs: 0.04,
    bounds: {
      min: { x: -2.46, y: 0, z: -1.06 },
      max: { x: 2.46, y: 5.28, z: 1.06 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'forged_metal', 'glass', 'glaze', 'iron', 'stone'],
    socketDefs: [
      { id: 'rift_portal_threshold_front', label: 'Front Portal Threshold', x: 0, zOff: 0.65 },
      { id: 'rift_portal_pylon_attune', label: 'Runic Anchor Pylon', x: -1.85, zOff: 0.45 },
    ],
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
  const mod = RAW_MODULES[spec.idx];
  const rawBuild = mod.buildVisual;
  const { id, name, nameEn, role, slotType, vs } = spec;
  const dungeonLink = MECHANISM_DUNGEON_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(4);
  const lore = `${name} (${nameEn}), ${dungeonLink.puzzleType} mechanism (${dungeonLink.interactionHook}) sculpted at ${vs} m micro-voxel craft for ${dungeonLink.subBiomes.join(', ')}.`;
  const tags = Object.freeze([
    'arcane_portals_and_mechanisms',
    'dungeon_puzzle',
    dungeonLink.mechanismRole,
    dungeonLink.puzzleType,
    dungeonLink.interactionHook,
    dungeonLink.polityId,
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
      tag: 'mechanism',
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
    maxSlopeDeg: 8,
    clearanceRadiusM: dungeonLink.recommendedRadiusM,
    polityId: dungeonLink.polityId,
    preferredBiomes: dungeonLink.subBiomes,
    mechanismRole: dungeonLink.mechanismRole,
    interactionHook: dungeonLink.interactionHook,
    role,
  });

  const interactionSockets = Object.freeze(
    spec.socketDefs.map((s) => Object.freeze({
      id: s.id,
      label: s.label,
      hook: dungeonLink.interactionHook,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: s.x, y: 0, z: +(depthM * 0.5 + s.zOff).toFixed(3) }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: s.x, y: 0, z: +(depthM * 0.5 + 0.18).toFixed(3) }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: s.x, y: 0, z: +(depthM * 0.5 + s.zOff + 0.25).toFixed(3) }),
        yawRad: Math.PI,
      }),
    }))
  );

  const furnishingMeta = Object.freeze({
    functionalSlotType: slotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    mechanismDungeonLink: dungeonLink,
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
      requiresFrontAccessClearance: true,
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
    baseClass: 'PlaceableInteriorFurnishingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    forbidStaticWater: true,
    polityId: dungeonLink.polityId,
    mechanismDungeonLink: dungeonLink,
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
  craftTier: 'v3_mastercraft',
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  mechanismDungeonLinks: MECHANISM_DUNGEON_LINKS,
  lazyLoadable: true,
  forbidStaticWater: true,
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
