/**
 * @file src/content/packs/props_wilds/wilderness_traps_and_hazards/index.js
 * Lazy zero-Three.js aggregation pack (`pack_wilderness_traps_and_hazards`, 5 interactive
 * BotW-style tactical camp traps and environmental combat hazards):
 *   1. trp_iron_jaw_bear_snare_set (~1.23m x 1.11m x 0.66m, bandit_ruined_watchpost)
 *   2. trp_goblin_explosive_pitch_kegs (~1.50m x 1.28m x 1.26m, goblin_watchtower_camp / orc_rib_palisade_warcamp)
 *   3. trp_mistfen_poison_spore_bulb_cluster (~1.73m x 1.58m x 1.28m, mistfen_willow_mire)
 *   4. trp_kobold_tripwire_rockfall_frame (~2.19m x 1.66m x 2.59m, kobold_candle_warren)
 *   5. trp_cinder_magma_vent_geyser_crack (~2.16m x 1.84m x 1.16m, cinder_charred_thicket)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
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
import { TRAPS_A_BUILDERS, TRAPS_A_SPECS } from './trapsA.js';
import { TRAPS_B_BUILDERS, TRAPS_B_SPECS } from './trapsB.js';

export const PACK_ID = 'pack_wilderness_traps_and_hazards';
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

const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...TRAPS_A_BUILDERS,
  ...TRAPS_B_BUILDERS,
});

const TRAP_SPECS = Object.freeze({
  ...TRAPS_A_SPECS,
  ...TRAPS_B_SPECS,
});

/**
 * Direct tactical binding table mapping each hazard prop to its trigger mechanic,
 * elemental damage family, emergent combat effect, and target monster camps / sub-biomes.
 */
export const TACTICAL_HAZARD_LINKS = Object.freeze({
  trp_iron_jaw_bear_snare_set: Object.freeze({
    triggerMechanic: 'step_pressure_plate',
    elementalDamageFamily: 'physical_pierce',
    statusEffect: 'root_bleed',
    resettable: true,
    disarmable: true,
    dangerRadiusM: 0.75,
    targetCamps: Object.freeze(['bandit_ruined_watchpost']),
    targetSubBiomes: Object.freeze(['bandit_ruined_watchpost', 'highland_steppe', 'whispering_forest']),
    summary: 'Open forged-iron serrated jaw snare with brass pressure pan, anchor chain, stake, and crimson bandit warning peg.',
  }),
  trp_goblin_explosive_pitch_kegs: Object.freeze({
    triggerMechanic: 'fire_or_spark_detonate',
    elementalDamageFamily: 'fire_explosive',
    statusEffect: 'blast_burn_knockback',
    resettable: false,
    disarmable: true,
    dangerRadiusM: 3.6,
    targetCamps: Object.freeze(['goblin_watchtower_camp', 'orc_rib_palisade_warcamp']),
    targetSubBiomes: Object.freeze(['goblin_watchtower_camp', 'orc_rib_palisade_warcamp']),
    summary: 'Trio of crimson-lacquered iron-hooped blasting-pitch kegs stamped with skull-spark bands and a smoldering coiled fuse.',
  }),
  trp_mistfen_poison_spore_bulb_cluster: Object.freeze({
    triggerMechanic: 'proximity_or_ranged_rupture',
    elementalDamageFamily: 'poison_spore',
    statusEffect: 'toxic_cloud_poison',
    resettable: false,
    disarmable: false,
    dangerRadiusM: 3.2,
    targetCamps: Object.freeze(['lizardfolk_fen_shrine_camp']),
    targetSubBiomes: Object.freeze(['mistfen_willow_mire']),
    summary: 'Swollen violet-chartreuse spore puffballs nestled in gnarled willow-mire roots that burst into lingering toxic clouds.',
  }),
  trp_kobold_tripwire_rockfall_frame: Object.freeze({
    triggerMechanic: 'tripwire_or_rope_cut',
    elementalDamageFamily: 'physical_crush',
    statusEffect: 'stun_crush_alarm',
    resettable: true,
    disarmable: true,
    dangerRadiusM: 1.8,
    targetCamps: Object.freeze(['kobold_candle_warren']),
    targetSubBiomes: Object.freeze(['kobold_candle_warren', 'deepwell_salt_karst_darkriver']),
    summary: 'Shored-timber trap gantry suspending a lashed-rope boulder net above a taut ground tripwire, candle sconce, and brass warning bell.',
  }),
  trp_cinder_magma_vent_geyser_crack: Object.freeze({
    triggerMechanic: 'periodic_or_impact_eruption',
    elementalDamageFamily: 'thermal_geyser',
    statusEffect: 'updraft_burn_launch',
    resettable: true,
    disarmable: false,
    dangerRadiusM: 2.8,
    targetCamps: Object.freeze(['troll_slag_roost']),
    targetSubBiomes: Object.freeze(['cinder_charred_thicket']),
    summary: 'Fractured volcanic scoria crater-vent radiating molten-amber fissure veins ringed by sulfur-crusted basalt teeth and charred snags.',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'trp_iron_jaw_bear_snare_set',
    name: '锯齿捕熊铁夹陷阱组',
    nameEn: 'Iron Jaw Bear Snare Set',
    functionalSlotType: 'decor',
    bounds: {
      min: { x: -0.615, y: 0, z: -0.555 },
      max: { x: 0.615, y: 0.66, z: 0.555 },
    },
  },
  {
    id: 'trp_goblin_explosive_pitch_kegs',
    name: '哥布林爆燃沥青桶阵',
    nameEn: 'Goblin Explosive Pitch Kegs',
    functionalSlotType: 'decor',
    bounds: {
      min: { x: -0.75, y: 0, z: -0.64 },
      max: { x: 0.75, y: 1.26, z: 0.64 },
    },
  },
  {
    id: 'trp_mistfen_poison_spore_bulb_cluster',
    name: '雾沼剧毒孢子囊丛',
    nameEn: 'Mistfen Poison Spore Bulb Cluster',
    functionalSlotType: 'decor',
    bounds: {
      min: { x: -0.8625, y: 0, z: -0.7875 },
      max: { x: 0.8625, y: 1.2, z: 0.7875 },
    },
  },
  {
    id: 'trp_kobold_tripwire_rockfall_frame',
    name: '狗头人绊索落石木架',
    nameEn: 'Kobold Tripwire Rockfall Frame',
    functionalSlotType: 'decor',
    bounds: {
      min: { x: -1.0938, y: 0, z: -0.8281 },
      max: { x: 1.0938, y: 2.5938, z: 0.8281 },
    },
  },
  {
    id: 'trp_cinder_magma_vent_geyser_crack',
    name: '烬域熔纹硫石喷口裂隙',
    nameEn: 'Cinder Thermal Vent Geyser Crack',
    functionalSlotType: 'decor',
    bounds: {
      min: { x: -1.0781, y: 0, z: -0.9219 },
      max: { x: 1.0781, y: 1.125, z: 0.9219 },
    },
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
  const { id, name, nameEn, functionalSlotType } = spec;
  const rawBuild = BUILDERS[id];
  const trapSpec = TRAP_SPECS[id];
  const vs = trapSpec.voxelSizeMeters;
  const interactionSockets = trapSpec.interactionSockets;
  const hazardLink = TACTICAL_HAZARD_LINKS[id];
  const category = 'furnishing';
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), interactive tactical hazard triggered by ${hazardLink.triggerMechanic} dealing ${hazardLink.elementalDamageFamily} effects at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([
    'wilderness_traps_and_hazards',
    'tactical_trap',
    'camp_hazard',
    hazardLink.triggerMechanic,
    hazardLink.elementalDamageFamily,
    ...hazardLink.targetSubBiomes,
    category,
  ]);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: true,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'tactical_hazard',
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
    declaredVertices: cap.maxVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: Math.min(2, cap.maxDrawCalls),
    sharedMaterialKeys: Object.freeze([...trapSpec.materialKeys]),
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
    maxSlopeDeg: 18,
    clearanceRadiusM: Math.max(footprintRadiusM, hazardLink.dangerRadiusM * 0.5),
    recommendedCampTemplates: hazardLink.targetCamps,
    recommendedSubBiomes: hazardLink.targetSubBiomes,
    triggerMechanic: hazardLink.triggerMechanic,
    elementalDamageFamily: hazardLink.elementalDamageFamily,
  });
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    tacticalHazardLink: hazardLink,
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
    dimensions,
    placement,
    furnishingMeta,
    interactionSockets,
    tacticalHazardLink: hazardLink,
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
  lazyLoadable: true,
  forbidStaticWater: true,
  tacticalHazardLinks: TACTICAL_HAZARD_LINKS,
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
