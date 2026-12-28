/**
 * @file src/content/packs/loot/traveler_gear_and_backpacks/index.js
 * Lazy zero-Three.js aggregation pack (`pack_traveler_gear_and_backpacks`, 6
 * museum-grade grounded adventurer & profession travel backpacks at VS = 0.01m)
 * with back-mount socket offsets for humanoid torso attachment and standalone
 * interior/camp display placement.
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
import { PACKS_A_BUILDERS } from './packsA.js';
import { PACKS_B_BUILDERS } from './packsB.js';

export const PACK_ID = 'pack_traveler_gear_and_backpacks';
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
  ...PACKS_A_BUILDERS,
  ...PACKS_B_BUILDERS,
});

/**
 * Direct mapping from each travel pack to its profession archetype, polity
 * lineage, carrying capacity tier, and humanoid torso back-mount socket.
 * Note: Standalone packs face +Z with shoulder harness on -Z; mounting onto a
 * +Z-facing character's back applies rotationRad.y = Math.PI so the padded
 * harness rests flush against the torso spine.
 */
export const BACKPACK_PROFESSION_LINKS = Object.freeze({
  gear_adventurer_canvas_pack: Object.freeze({
    professionArchetype: 'adventurer_wayfarer',
    culturePolityId: 'kingdom_morningstar',
    carryTier: 'T1-T2',
    capacitySlots: 16,
    weightKg: 3.4,
    functionalSlotType: 'storage_chest',
    interactionHook: 'equip_or_stash_pack',
    recommendedRadiusM: 1.4,
    backMountSocket: Object.freeze({
      attachBone: 'torso',
      localForwardAxis: '+Z',
      harnessSideAxis: '-Z',
      offsetM: Object.freeze({ x: 0, y: -0.18, z: -0.22 }),
      rotationRad: Object.freeze({ x: 0, y: Math.PI, z: 0 }),
      scale: 1.0,
    }),
    roleSummary: 'Waxed-canvas and leather traveler rucksack with strapped crimson wool bedroll, cast-iron camp kettle, enamel mug, coiled hemp rope, and brass buckles.',
  }),
  gear_alchemist_vial_satchel: Object.freeze({
    professionArchetype: 'apothecary_alchemist',
    culturePolityId: 'neutral_mistfen_apothecary_coven',
    carryTier: 'T2',
    capacitySlots: 18,
    weightKg: 4.1,
    functionalSlotType: 'storage_chest',
    interactionHook: 'open_reagent_satchel',
    recommendedRadiusM: 1.4,
    backMountSocket: Object.freeze({
      attachBone: 'torso',
      localForwardAxis: '+Z',
      harnessSideAxis: '-Z',
      offsetM: Object.freeze({ x: 0, y: -0.16, z: -0.21 }),
      rotationRad: Object.freeze({ x: 0, y: Math.PI, z: 0 }),
      scale: 1.0,
    }),
    roleSummary: 'Walnut-framed Mistfen field pack displaying glowing emerald and cyan reagent vials behind brass guardrails, dried sage bundle, salve jar, and brass-clamped porcelain mortar.',
  }),
  gear_dwarven_delver_ore_pack: Object.freeze({
    professionArchetype: 'delver_miner',
    culturePolityId: 'commonwealth_copperanvil',
    carryTier: 'T2-T3',
    capacitySlots: 24,
    weightKg: 7.8,
    functionalSlotType: 'storage_chest',
    interactionHook: 'unload_ore_hopper',
    recommendedRadiusM: 1.5,
    backMountSocket: Object.freeze({
      attachBone: 'torso',
      localForwardAxis: '+Z',
      harnessSideAxis: '-Z',
      offsetM: Object.freeze({ x: 0, y: -0.20, z: -0.23 }),
      rotationRad: Object.freeze({ x: 0, y: Math.PI, z: 0 }),
      scale: 1.0,
    }),
    roleSummary: 'Riveted copper-and-oak Deepwell ore hopper overflowing with luminous cyan quartz crystals, slung forged-iron mining pickaxe, and warm amber brass storm-lamp.',
  }),
  gear_steppe_falconer_quiver_pack: Object.freeze({
    professionArchetype: 'steppe_falconer_archer',
    culturePolityId: 'neutral_steppe_nomad_khanate',
    carryTier: 'T2',
    capacitySlots: 14,
    weightKg: 3.2,
    functionalSlotType: 'storage_chest',
    interactionHook: 'restock_quiver_pack',
    recommendedRadiusM: 1.4,
    backMountSocket: Object.freeze({
      attachBone: 'torso',
      localForwardAxis: '+Z',
      harnessSideAxis: '-Z',
      offsetM: Object.freeze({ x: 0, y: -0.21, z: -0.21 }),
      rotationRad: Object.freeze({ x: 0, y: Math.PI, z: 0 }),
      scale: 1.0,
    }),
    roleSummary: 'Tooled ochre-and-crimson nomad quiver pack trimmed in wolf fur and turquoise beadwork, carrying feathered steppe arrows, curved gorytos bow-case, and braided horsehair tassel.',
  }),
  gear_scholar_scroll_case_pack: Object.freeze({
    professionArchetype: 'astral_scholar_scribe',
    culturePolityId: 'neutral_astral_monastic_order',
    carryTier: 'T2-T3',
    capacitySlots: 16,
    weightKg: 3.8,
    functionalSlotType: 'storage_chest',
    interactionHook: 'browse_codex_pack',
    recommendedRadiusM: 1.4,
    backMountSocket: Object.freeze({
      attachBone: 'torso',
      localForwardAxis: '+Z',
      harnessSideAxis: '-Z',
      offsetM: Object.freeze({ x: 0, y: -0.19, z: -0.21 }),
      rotationRad: Object.freeze({ x: 0, y: Math.PI, z: 0 }),
      scale: 1.0,
    }),
    roleSummary: 'Astral Monastery burgundy leather codex pack crowned with twin brass-capped parchment scroll tubes, silk hood flap, iron-clasped grimoire, inkhorn, and glowing sapphire reading lantern.',
  }),
  gear_ranger_pelts_and_trap_pack: Object.freeze({
    professionArchetype: 'wilderness_ranger_trapper',
    culturePolityId: 'concord_emerald_bough',
    carryTier: 'T2',
    capacitySlots: 20,
    weightKg: 4.5,
    functionalSlotType: 'storage_chest',
    interactionHook: 'inspect_tracker_pack',
    recommendedRadiusM: 1.5,
    backMountSocket: Object.freeze({
      attachBone: 'torso',
      localForwardAxis: '+Z',
      harnessSideAxis: '-Z',
      offsetM: Object.freeze({ x: 0, y: -0.18, z: -0.22 }),
      rotationRad: Object.freeze({ x: 0, y: Math.PI, z: 0 }),
      scale: 1.0,
    }),
    roleSummary: 'Emerald Bough external ash-frame tracker pack wrapped in wolf and fox fur pelts, lashed with a curved ivory-bone hunting horn, overflowing herbal pouch, and forged-iron snare rings.',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'gear_adventurer_canvas_pack',
    name: '旅人蜡布卷毯行囊',
    nameEn: 'Adventurer Waxed-Canvas Pack',
    category: 'furnishing',
    role: 'adventurer_backpack',
    slotType: 'storage_chest',
    vs: 0.01,
    bounds: {
      min: { x: -0.28, y: 0, z: -0.19 },
      max: { x: 0.28, y: 0.66, z: 0.19 },
    },
    materialKeys: ['thatch', 'fabric', 'brass', 'fur', 'timber', 'glaze', 'iron'],
  },
  {
    id: 'gear_alchemist_vial_satchel',
    name: '雾泽炼金药剂背囊',
    nameEn: 'Mistfen Alchemist Vial Satchel',
    category: 'furnishing',
    role: 'alchemist_backpack',
    slotType: 'storage_chest',
    vs: 0.01,
    bounds: {
      min: { x: -0.265, y: 0, z: -0.165 },
      max: { x: 0.265, y: 0.65, z: 0.165 },
    },
    materialKeys: ['foliage', 'glaze', 'endgrain', 'fabric', 'timber', 'brass', 'fur', 'emissive_rune', 'glass'],
  },
  {
    id: 'gear_dwarven_delver_ore_pack',
    name: '矮人深井铜框矿篓',
    nameEn: 'Dwarven Delver Ore Pack',
    category: 'furnishing',
    role: 'delver_ore_backpack',
    slotType: 'storage_chest',
    vs: 0.01,
    bounds: {
      min: { x: -0.31, y: 0, z: -0.175 },
      max: { x: 0.31, y: 0.73, z: 0.175 },
    },
    materialKeys: ['forged_metal', 'timber', 'thatch', 'iron', 'brass', 'emissive_rune', 'fur', 'stone'],
  },
  {
    id: 'gear_steppe_falconer_quiver_pack',
    name: '草原鹰猎雕皮箭囊',
    nameEn: 'Steppe Falconer Quiver Pack',
    category: 'furnishing',
    role: 'falconer_quiver_backpack',
    slotType: 'storage_chest',
    vs: 0.01,
    bounds: {
      min: { x: -0.29, y: 0, z: -0.175 },
      max: { x: 0.29, y: 0.81, z: 0.175 },
    },
    materialKeys: ['fabric', 'fur', 'timber', 'brass', 'feather', 'endgrain', 'iron', 'glaze'],
  },
  {
    id: 'gear_scholar_scroll_case_pack',
    name: '星修学者卷轴书囊',
    nameEn: 'Astral Scholar Scroll-Case Pack',
    category: 'furnishing',
    role: 'scholar_codex_backpack',
    slotType: 'storage_chest',
    vs: 0.01,
    bounds: {
      min: { x: -0.265, y: 0, z: -0.17 },
      max: { x: 0.265, y: 0.75, z: 0.17 },
    },
    materialKeys: ['silk', 'brass', 'timber', 'fur', 'iron', 'fabric', 'emissive_rune', 'glass'],
  },
  {
    id: 'gear_ranger_pelts_and_trap_pack',
    name: '翠枝游侠兽皮猎囊',
    nameEn: 'Emerald Bough Ranger Pelt & Trap Pack',
    category: 'furnishing',
    role: 'ranger_tracker_backpack',
    slotType: 'storage_chest',
    vs: 0.01,
    bounds: {
      min: { x: -0.27, y: 0, z: -0.175 },
      max: { x: 0.27, y: 0.72, z: 0.175 },
    },
    materialKeys: ['forged_metal', 'brass', 'thatch', 'fur', 'timber', 'glaze', 'fabric', 'foliage'],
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
  const { id, name, nameEn, category, role, slotType, vs } = spec;
  const rawBuild = BUILDERS[id];
  const professionLink = BACKPACK_PROFESSION_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), ${professionLink.professionArchetype} travel pack (${professionLink.culturePolityId}) crafted at ${vs} m micro-voxel fidelity.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'traveler_gear_and_backpacks',
    'travel_gear',
    'backpack',
    professionLink.professionArchetype,
    professionLink.culturePolityId,
    professionLink.carryTier.toLowerCase(),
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
    maxSlopeDeg: 12,
    clearanceRadiusM: professionLink.recommendedRadiusM,
    role,
    professionArchetype: professionLink.professionArchetype,
    interactionHook: professionLink.interactionHook,
  });
  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `${role}_primary`,
      label: nameEn,
      hook: professionLink.interactionHook,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.55).toFixed(3) }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.18).toFixed(3) }),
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
    culture: professionLink.culturePolityId,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    professionLink,
    backMountSocket: professionLink.backMountSocket,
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
    if (handle && typeof handle === 'object') {
      handle.backMountSocket = professionLink.backMountSocket;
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
    professionLink,
    backMountSocket: professionLink.backMountSocket,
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
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  backpackProfessionLinks: BACKPACK_PROFESSION_LINKS,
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
