/**
 * @file src/content/packs/premises/artisan_field_stations/index.js
 * Lazy zero-Three.js aggregation pack (`pack_artisan_field_stations`, 5 high-craft
 * interactive-ready field and town artisan profession crafting stations) mapping onto
 * `NpcProfession` disciplines and sub-biome polities.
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
import { ARTISAN_STATIONS_A_BUILDERS } from './stationsA.js';
import { ARTISAN_STATIONS_B_BUILDERS } from './stationsB.js';

export const PACK_ID = 'pack_artisan_field_stations';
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
  ...ARTISAN_STATIONS_A_BUILDERS,
  ...ARTISAN_STATIONS_B_BUILDERS,
});

/**
 * Direct mapping from each artisan field crafting station to its canonical
 * `NpcProfession` (`rust/seed_core/src/daily_jobs.rs`), crafting discipline,
 * primary station kind, and associated sub-biome polities.
 */
export const PROFESSION_STATION_LINKS = Object.freeze({
  art_sta_alchemist_field_distillery: Object.freeze({
    rustModule: 'rust/seed_core/src/daily_jobs.rs',
    npcProfession: 'alchemist',
    secondaryProfessions: Object.freeze(['healer', 'scholar']),
    stationKind: 'lectern',
    craftingDiscipline: 'alchemy',
    subBiomes: Object.freeze(['mistfen_bog', 'herb_meadow', 'temperate_riverbank']),
    polityIds: Object.freeze([
      'neutral_mistfen_apothecary_coven',
      'concord_emerald_bough',
      'kingdom_morningstar',
    ]),
    recommendedRadiusM: 2.2,
    dryFluidShell: false,
    roleSummary: 'Tiered Mistfen oak-and-copper alembic bench for reagent distillation, decoctions, and field apothecary brewing.',
  }),
  art_sta_fletcher_bowyer_workbench: Object.freeze({
    rustModule: 'rust/seed_core/src/daily_jobs.rs',
    npcProfession: 'woodcutter',
    secondaryProfessions: Object.freeze(['guard', 'courier']),
    stationKind: 'anvil',
    craftingDiscipline: 'fletching_bowyery',
    subBiomes: Object.freeze(['emerald_heartwood_forest', 'frontier_timberline', 'border_marches']),
    polityIds: Object.freeze([
      'concord_emerald_bough',
      'marches_ironthorn',
      'kingdom_morningstar',
    ]),
    recommendedRadiusM: 2.2,
    dryFluidShell: false,
    roleSummary: 'Emerald Bough heartwood tiller bench with recurve bending jig, feather-fletching trays, and arrow quiver for bowcraft.',
  }),
  art_sta_runesmith_enchanting_lectern: Object.freeze({
    rustModule: 'rust/seed_core/src/daily_jobs.rs',
    npcProfession: 'scholar',
    secondaryProfessions: Object.freeze(['alchemist']),
    stationKind: 'lectern',
    craftingDiscipline: 'runecrafting',
    subBiomes: Object.freeze(['astral_monastery_terrace', 'highland_sanctuary', 'civic_academy']),
    polityIds: Object.freeze([
      'neutral_astral_monastic_order',
      'kingdom_morningstar',
      'neutral_clockwork_relic_expedition',
    ]),
    recommendedRadiusM: 2.1,
    dryFluidShell: false,
    roleSummary: 'Astral Monastery ashlar-and-brass enchanting lectern holding an illuminated grimoire flanked by twin sapphire prism sconces.',
  }),
  art_sta_tanner_hide_stretching_frame: Object.freeze({
    rustModule: 'rust/seed_core/src/daily_jobs.rs',
    npcProfession: 'townsfolk',
    secondaryProfessions: Object.freeze(['farmer', 'merchant']),
    stationKind: 'crate_stack',
    craftingDiscipline: 'leatherworking_tanning',
    subBiomes: Object.freeze(['ironthorn_steppe_camp', 'frontier_homestead', 'mountain_outpost']),
    polityIds: Object.freeze([
      'marches_ironthorn',
      'neutral_steppe_nomad_khanate',
      'commonwealth_copperanvil',
    ]),
    recommendedRadiusM: 2.3,
    dryFluidShell: true,
    roleSummary: 'Angled lashed-timber A-frame pelt stretcher laced tight with a cured fur hide beside a dry salt-curing wooden tub.',
  }),
  art_sta_camp_cook_spit_and_prep_bench: Object.freeze({
    rustModule: 'rust/seed_core/src/daily_jobs.rs',
    npcProfession: 'cook',
    secondaryProfessions: Object.freeze(['innkeeper', 'farmer']),
    stationKind: 'cooking_pot',
    craftingDiscipline: 'culinary_cooking',
    subBiomes: Object.freeze(['roadside_camp', 'tavern_courtyard', 'harbor_market']),
    polityIds: Object.freeze([
      'kingdom_morningstar',
      'kingdom_greyharbor_south',
      'neutral_steppe_nomad_khanate',
      'commonwealth_copperanvil',
    ]),
    recommendedRadiusM: 2.4,
    dryFluidShell: false,
    roleSummary: 'Field and tavern culinary hearth pairing a stone ember grill pit, simmering stew cauldron, roast spit, and butcher prep block.',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'art_sta_alchemist_field_distillery',
    name: '雾泽炼金师野外蒸馏台',
    nameEn: 'Alchemist Field Distillery',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    role: 'alchemy_station',
    vs: 0.025,
    forbidStaticWater: true,
    bounds: {
      min: { x: -1.2, y: 0, z: -0.8 },
      max: { x: 1.2, y: 2.1, z: 0.8 },
    },
    materialKeys: ['timber', 'endgrain', 'ashlar', 'stone', 'brass', 'iron', 'glass', 'emissive_rune', 'glaze', 'foliage', 'plaster', 'fabric'],
  },
  {
    id: 'art_sta_fletcher_bowyer_workbench',
    name: '翠枝制弓削箭工作台',
    nameEn: 'Fletcher and Bowyer Workbench',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    role: 'fletching_station',
    vs: 0.025,
    forbidStaticWater: false,
    bounds: {
      min: { x: -1.3, y: 0, z: -0.7375 },
      max: { x: 1.3, y: 1.7, z: 0.7375 },
    },
    materialKeys: ['brass', 'endgrain', 'fabric', 'feather', 'foliage', 'fur', 'iron', 'plaster', 'stone', 'timber'],
  },
  {
    id: 'art_sta_runesmith_enchanting_lectern',
    name: '星修院符文附魔讲台',
    nameEn: 'Runesmith Enchanting Lectern',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    role: 'runecrafting_station',
    vs: 0.025,
    forbidStaticWater: false,
    bounds: {
      min: { x: -0.9, y: 0, z: -0.9 },
      max: { x: 0.9, y: 2.3, z: 0.9 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'fur', 'glass', 'plaster', 'silk', 'stone', 'tile', 'timber'],
  },
  {
    id: 'art_sta_tanner_hide_stretching_frame',
    name: '鞣革匠绷皮木架与盐腌桶',
    nameEn: 'Tanner Hide Stretching Frame',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    role: 'tanning_station',
    vs: 0.025,
    forbidStaticWater: true,
    bounds: {
      min: { x: -1.2, y: 0, z: -0.85 },
      max: { x: 1.2, y: 2.225, z: 0.85 },
    },
    materialKeys: ['brass', 'endgrain', 'fabric', 'fur', 'iron', 'sand', 'soil', 'stone', 'thatch', 'timber'],
    fluidContainers: Object.freeze([
      Object.freeze({
        id: 'salt_curing_tub_shell',
        kind: 'open_wooden_tub',
        closedShell: true,
        dry: true,
        dryShell: true,
        forbidStaticWater: true,
        initialVolumeLiters: 0,
        initialMass: 0,
        capacityLiters: 145.0,
        rimY: 0.575,
        material: 'timber',
      }),
    ]),
  },
  {
    id: 'art_sta_camp_cook_spit_and_prep_bench',
    name: '行商野炊烤架砧板厨台',
    nameEn: 'Camp Cook Spit and Prep Bench',
    category: 'furnishing',
    functionalSlotType: 'cooking_hearth',
    role: 'cooking_station',
    vs: 0.025,
    forbidStaticWater: false,
    bounds: {
      min: { x: -1.3375, y: 0, z: -0.9 },
      max: { x: 1.3375, y: 1.9, z: 0.9 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'endgrain', 'foliage', 'fur', 'glaze', 'iron', 'plaster', 'stone', 'thatch', 'timber'],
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
  const { id, name, nameEn, category, functionalSlotType, role, vs, forbidStaticWater } = spec;
  const rawBuild = BUILDERS[id];
  const profLink = PROFESSION_STATION_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), interactive ${profLink.craftingDiscipline} station linked to NpcProfession::${profLink.npcProfession} at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'artisan_field_stations',
    'crafting_station',
    profLink.craftingDiscipline,
    profLink.npcProfession,
    role,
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
    maxSlopeDeg: 10,
    clearanceRadiusM: profLink.recommendedRadiusM,
    role,
    npcProfession: profLink.npcProfession,
    craftingDiscipline: profLink.craftingDiscipline,
    subBiomes: profLink.subBiomes,
  });
  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `${role}_primary`,
      label: nameEn,
      role: 'craft',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.65).toFixed(3) }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.2).toFixed(3) }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.8).toFixed(3) }),
        yawRad: Math.PI,
      }),
    }),
  ]);
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: Boolean(forbidStaticWater),
    professionStationLink: profLink,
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
    forbidStaticWater: Boolean(forbidStaticWater),
    dimensions,
    placement,
    furnishingMeta,
    interactionSockets,
    professionStationLink: profLink,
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
    ...(spec.fluidContainers ? { fluidContainers: spec.fluidContainers } : {}),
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
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  professionStationLinks: PROFESSION_STATION_LINKS,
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
