/**
 * @file src/content/packs/relics_artifacts/world_quest_artifacts/index.js
 * Lazy zero-Three.js hero quest artifact & world-bible lore relic pack
 * (`pack_world_quest_artifacts`, 6 museum-grade tabletop/altar macguffins at VS = 0.01m):
 *
 *   1. qart_sundered_cinder_crown_shard
 *   2. qart_sunken_bell_bronze_clapper
 *   3. qart_astral_celestial_chronometer
 *   4. qart_copperanvil_runic_heart_ingot
 *   5. qart_emeraldbough_heartseed_chalice
 *   6. qart_underdark_drow_matron_seal
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only,
 * zero matte fallback, zero static fluids, zero spaced middots, zero emoji.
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
import { QUEST_ARTIFACTS_A_BUILDERS } from './questArtifactsA.js';
import { QUEST_ARTIFACTS_B_BUILDERS } from './questArtifactsB.js';

export const PACK_ID = 'pack_world_quest_artifacts';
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

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...QUEST_ARTIFACTS_A_BUILDERS,
  ...QUEST_ARTIFACTS_B_BUILDERS,
});

/**
 * Direct mapping from each world-bible quest macguffin relic to its polity/enclave,
 * narrative faction arc, rarity tier (3..4), interaction hook, and lore role.
 */
export const QUEST_ARTIFACT_LINKS = Object.freeze({
  qart_sundered_cinder_crown_shard: Object.freeze({
    polityId: 'kingdom_morningstar',
    factionArc: 'cinder_crown_main_quest',
    rarityTier: 4,
    artifactRole: 'main_quest_macguffin',
    interactionHook: 'inspect_cinder_crown_shard',
    functionalSlotType: 'decor',
    recommendedRadiusM: 1.4,
    dryFluidShell: false,
    roleSummary: 'Shattered blackened-bronze and obsidian half-arc of the Cinder Crown bleeding molten ember light across a crimson velvet basalt plinth.',
  }),
  qart_sunken_bell_bronze_clapper: Object.freeze({
    polityId: 'kingdom_greyharbor_south',
    factionArc: 'sunken_bell_plague_arc',
    rarityTier: 3,
    artifactRole: 'cursed_abbey_relic',
    interactionHook: 'attune_sunken_bell_clapper',
    functionalSlotType: 'decor',
    recommendedRadiusM: 1.5,
    dryFluidShell: false,
    roleSummary: 'Heavy verdigris-bronze abbey cathedral bell clapper bound in wrought-iron rune bands emitting pale-teal spirit sigils on a mossy stone cradle.',
  }),
  qart_astral_celestial_chronometer: Object.freeze({
    polityId: 'neutral_astral_monastic_order',
    factionArc: 'astral_monastery_chronology_arc',
    rarityTier: 4,
    artifactRole: 'observatory_key_relic',
    interactionHook: 'calibrate_celestial_chronometer',
    functionalSlotType: 'decor',
    recommendedRadiusM: 1.4,
    dryFluidShell: false,
    roleSummary: 'Nested gilded-brass Astral Monastery armillary clockwork sphere enclosing a luminous sapphire star core atop a fluted white-limestone base.',
  }),
  qart_copperanvil_runic_heart_ingot: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    factionArc: 'copperanvil_deepforge_charter_arc',
    rarityTier: 4,
    artifactRole: 'sovereign_smith_relic',
    interactionHook: 'inspect_runic_heart_ingot',
    functionalSlotType: 'decor',
    recommendedRadiusM: 1.5,
    dryFluidShell: false,
    roleSummary: 'Beveled dwarven mithril-and-gold master rune-ingot glowing with orange-hot carved runes inside a riveted bronze display cradle.',
  }),
  qart_emeraldbough_heartseed_chalice: Object.freeze({
    polityId: 'concord_emerald_bough',
    factionArc: 'emerald_bough_heartseed_pact',
    rarityTier: 3,
    artifactRole: 'grove_covenant_relic',
    interactionHook: 'commune_heartseed_chalice',
    functionalSlotType: 'decor',
    recommendedRadiusM: 1.4,
    dryFluidShell: true,
    roleSummary: 'Dry carved living-oak and silver-filigree woodland chalice cradling a radiant golden-emerald world-tree heartseed framed by curled leaf tendrils.',
  }),
  qart_underdark_drow_matron_seal: Object.freeze({
    polityId: 'kingdom_greyharbor_south',
    enclaveId: 'underdark_drow',
    factionArc: 'underdark_matron_house_arc',
    rarityTier: 3,
    artifactRole: 'diplomatic_signet_relic',
    interactionHook: 'decipher_drow_matron_seal',
    functionalSlotType: 'decor',
    recommendedRadiusM: 1.4,
    dryFluidShell: false,
    roleSummary: 'Faceted dark-obsidian and wrought-silver Underdark spider-crest noble signet monolith housing a violet venom-amethyst gem on an angled display stand.',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'qart_sundered_cinder_crown_shard',
    name: '碎裂烬冠残片',
    nameEn: 'Sundered Cinder Crown Shard',
    role: 'cinder_crown_shard',
    slotType: 'decor',
    vs: 0.01,
    bounds: {
      min: { x: -0.265, y: 0, z: -0.265 },
      max: { x: 0.265, y: 0.66, z: 0.265 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'fabric', 'forged_metal', 'glaze', 'silk', 'stone'],
  },
  {
    id: 'qart_sunken_bell_bronze_clapper',
    name: '沉钟修院青铜钟舌',
    nameEn: 'Sunken Bell Bronze Clapper',
    role: 'sunken_bell_clapper',
    slotType: 'decor',
    vs: 0.01,
    bounds: {
      min: { x: -0.37, y: 0, z: -0.205 },
      max: { x: 0.37, y: 0.49, z: 0.205 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'foliage', 'forged_metal', 'iron', 'soil', 'stone'],
  },
  {
    id: 'qart_astral_celestial_chronometer',
    name: '星轨天体浑天计时仪',
    nameEn: 'Astral Celestial Chronometer',
    role: 'astral_celestial_chronometer',
    slotType: 'decor',
    vs: 0.01,
    bounds: {
      min: { x: -0.265, y: 0, z: -0.24 },
      max: { x: 0.265, y: 0.84, z: 0.24 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'forged_metal', 'glass', 'glaze', 'iron', 'stone'],
  },
  {
    id: 'qart_copperanvil_runic_heart_ingot',
    name: '铜砧符文心金母锭',
    nameEn: 'Copperanvil Runic Heart Ingot',
    role: 'copperanvil_heart_ingot',
    slotType: 'decor',
    vs: 0.01,
    bounds: {
      min: { x: -0.335, y: 0, z: -0.205 },
      max: { x: 0.335, y: 0.42, z: 0.205 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'forged_metal', 'glaze', 'iron', 'metal', 'stone'],
  },
  {
    id: 'qart_emeraldbough_heartseed_chalice',
    name: '翡翠枝林心种圣杯',
    nameEn: 'Emerald Bough Heartseed Chalice',
    role: 'emeraldbough_heartseed_chalice',
    slotType: 'decor',
    vs: 0.01,
    bounds: {
      min: { x: -0.265, y: 0, z: -0.235 },
      max: { x: 0.265, y: 0.73, z: 0.235 },
    },
    materialKeys: ['brass', 'emissive_rune', 'endgrain', 'foliage', 'forged_metal', 'glass', 'stone', 'timber'],
  },
  {
    id: 'qart_underdark_drow_matron_seal',
    name: '幽暗地域卓尔蛛母玺碑',
    nameEn: 'Underdark Drow Matron Seal',
    role: 'underdark_drow_matron_seal',
    slotType: 'decor',
    vs: 0.01,
    bounds: {
      min: { x: -0.215, y: 0, z: -0.225 },
      max: { x: 0.215, y: 0.73, z: 0.225 },
    },
    materialKeys: ['emissive_rune', 'forged_metal', 'glass', 'glaze', 'metal', 'silk', 'stone'],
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
  const { id, name, nameEn, role, slotType, vs } = spec;
  const rawBuild = BUILDERS[id];
  const questLink = QUEST_ARTIFACT_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(4);
  const lore = `${name} (${nameEn}), rarity tier ${questLink.rarityTier} ${questLink.factionArc} relic (${questLink.interactionHook}) sculpted at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'world_quest_artifacts',
    'quest_macguffin',
    'lore_relic',
    questLink.factionArc,
    questLink.polityId,
    `rarity_t${questLink.rarityTier}`,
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
      tag: 'quest_artifact',
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(72, cap.maxPrimitives),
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
    maxSlopeDeg: 8,
    clearanceRadiusM: questLink.recommendedRadiusM,
    polityId: questLink.polityId,
    factionArc: questLink.factionArc,
    rarityTier: questLink.rarityTier,
    artifactRole: questLink.artifactRole,
    interactionHook: questLink.interactionHook,
    role,
  });
  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `${role}_primary`,
      label: nameEn,
      hook: questLink.interactionHook,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.58).toFixed(3) }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.22).toFixed(3) }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.78).toFixed(3) }),
        yawRad: Math.PI,
      }),
    }),
  ]);
  const furnishingMeta = Object.freeze({
    functionalSlotType: slotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    questArtifactLink: questLink,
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
    baseClass,
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    forbidStaticWater: true,
    polityId: questLink.polityId,
    rarityTier: questLink.rarityTier,
    questArtifactLink: questLink,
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
  questArtifactLinks: QUEST_ARTIFACT_LINKS,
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
