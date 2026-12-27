/**
 * @file src/content/packs/relics_artifacts/ancient_runic_megaliths_and_obelisks/index.js
 * Lazy zero-Three.js overworld exploration landmark pack
 * (`pack_ancient_runic_megaliths_and_obelisks`, 5 monumental BotW-style runic
 * standing stones, solar star-dials, and ancient leyline megaliths @ 0.0625 m).
 *
 * Contract mapping note (verified directly against `src/contracts/validators.js`):
 * - `ASSET_PACK_DOMAINS` accepts `'relics_artifacts'` (not `'relics'`).
 * - `ASSET_BUDGETS` accepts `'biome_wonder'` (maxPrimitives=240, maxVertices=18000,
 *   maxDrawCalls=4) and has no `'landmark'` key.
 * - Every monument strictly uses exactly 4 canonical semantic materials
 *   (`h0.stats.drawCalls === 4` and `h1.stats.drawCalls === 4`), matching
 *   `ASSET_BUDGETS.biome_wonder.maxDrawCalls === 4` with zero matte fallback
 *   and zero static fluids.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { VOXEL_SIZE_METERS } from './helpers.js';
import * as emeraldMod from './meg_emerald_druid_standing_ring.js';
import * as sunspireMod from './meg_sunspire_solar_gnomon_obelisk.js';
import * as frostpeakMod from './meg_frostpeak_runestone_cairn_arch.js';
import * as deepwellMod from './meg_deepwell_resonator_monolith.js';
import * as cinderMod from './meg_cinder_oathbreaker_pyre_stele.js';

export const PACK_ID = 'pack_ancient_runic_megaliths_and_obelisks';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'relics_artifacts';
export const PACK_BUDGET = 'biome_wonder';

export const PACK_POLITY_IDS = Object.freeze([
  'concord_emerald_bough',
  'neutral_steppe_nomad_khanate',
  'neutral_astral_monastic_order',
  'underdark_drow_enclave',
  'cinder_abyss_cult',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

const CATEGORY = PACK_BUDGET;
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const MODULES = Object.freeze({
  [emeraldMod.entryId]: emeraldMod,
  [sunspireMod.entryId]: sunspireMod,
  [frostpeakMod.entryId]: frostpeakMod,
  [deepwellMod.entryId]: deepwellMod,
  [cinderMod.entryId]: cinderMod,
});

/**
 * Direct mapping from each overworld runic megalith to its requested biome key,
 * canonical sub-biome counterpart, polity owner, emissive beacon signature,
 * and dry-shell invariants.
 */
export const MEGALITH_LINKS = Object.freeze({
  meg_emerald_druid_standing_ring: Object.freeze({
    biomeKey: 'ancient_emerald_canopy',
    primarySubBiome: 'ancient_dense_pinewood',
    subBiomes: Object.freeze(['ancient_emerald_canopy', 'ancient_dense_pinewood']),
    polityId: 'concord_emerald_bough',
    factionIds: Object.freeze(['concord_emerald_bough']),
    landmarkRole: 'forest_ley_standing_ring',
    hasEmissive: true,
    emissiveHex: '#44e29a',
    kelvin: 5600,
    lightTone: 'jade_emerald_ley_heart',
    forbidStaticWater: true,
    recommendedRadiusM: 4.5,
    spacingHintM: 120,
    guildPlateRank: 'C',
  }),
  meg_sunspire_solar_gnomon_obelisk: Object.freeze({
    biomeKey: 'amber_canyon_badlands',
    primarySubBiome: 'amber_canyon_badlands',
    subBiomes: Object.freeze(['amber_canyon_badlands']),
    polityId: 'neutral_steppe_nomad_khanate',
    factionIds: Object.freeze(['neutral_steppe_nomad_khanate']),
    landmarkRole: 'solar_gnomon_obelisk',
    hasEmissive: true,
    emissiveHex: '#f0aa32',
    kelvin: 3200,
    lightTone: 'sunlit_amber_solar_apex',
    forbidStaticWater: true,
    recommendedRadiusM: 4.2,
    spacingHintM: 140,
    guildPlateRank: 'B',
  }),
  meg_frostpeak_runestone_cairn_arch: Object.freeze({
    biomeKey: 'frostpeak_alpine_scree',
    primarySubBiome: 'alpine_frost_ridge',
    subBiomes: Object.freeze(['frostpeak_alpine_scree', 'alpine_frost_ridge', 'alpine_snowpeak']),
    polityId: 'neutral_astral_monastic_order',
    factionIds: Object.freeze(['neutral_astral_monastic_order']),
    landmarkRole: 'alpine_cleft_runestone_arch',
    hasEmissive: true,
    emissiveHex: '#52c8f0',
    kelvin: 9200,
    lightTone: 'glacial_blue_elder_script',
    forbidStaticWater: true,
    recommendedRadiusM: 4.4,
    spacingHintM: 130,
    guildPlateRank: 'B',
  }),
  meg_deepwell_resonator_monolith: Object.freeze({
    biomeKey: 'deepwell_underdark_cavern',
    primarySubBiome: 'underdark_mycelium_cavern',
    subBiomes: Object.freeze(['deepwell_underdark_cavern', 'underdark_mycelium_cavern', 'deepwell_salt_karst_darkriver']),
    polityId: 'underdark_drow_enclave',
    factionIds: Object.freeze(['underdark_drow_enclave']),
    landmarkRole: 'harmonic_resonator_monolith',
    hasEmissive: true,
    emissiveHex: '#a864f0',
    kelvin: 10400,
    lightTone: 'violet_indigo_harmonic_core',
    forbidStaticWater: true,
    recommendedRadiusM: 3.8,
    spacingHintM: 110,
    guildPlateRank: 'A',
  }),
  meg_cinder_oathbreaker_pyre_stele: Object.freeze({
    biomeKey: 'cinder_abyss_basalt_caldera',
    primarySubBiome: 'cinder_charred_thicket',
    subBiomes: Object.freeze(['cinder_abyss_basalt_caldera', 'cinder_charred_thicket']),
    polityId: 'cinder_abyss_cult',
    factionIds: Object.freeze(['cinder_abyss_cult']),
    landmarkRole: 'chained_oathbreaker_pyre_stele',
    hasEmissive: true,
    emissiveHex: '#f07822',
    kelvin: 2100,
    lightTone: 'molten_orange_fracture_rune',
    forbidStaticWater: true,
    recommendedRadiusM: 4.2,
    spacingHintM: 140,
    guildPlateRank: 'S',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'meg_emerald_druid_standing_ring',
    name: '翡翠古林德鲁伊立石灵环',
    nameEn: 'Emerald Druid Standing Ring',
    alignmentAspect: 'blessed',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -3.5313, y: 0, z: -3.5313 },
      max: { x: 3.5313, y: 7.1875, z: 3.5313 },
    },
    materialKeys: emeraldMod.MATERIAL_KEYS,
    maxSlopeDeg: 8,
    sockets: [
      { id: 'druid_ring_altar', label: 'Dry Offering Stone Basin', role: 'inspect', pos: [0.0, 1.125, 0.5625], yawRad: Math.PI },
      { id: 'druid_ring_south_gate', label: 'South Standing Stone Gate', role: 'interact', pos: [0.0, 0.25, 3.0], yawRad: Math.PI },
      { id: 'druid_ring_ley_heart', label: 'Capstone Jade Ley-Heart Beacon', role: 'attune', pos: [0.0, 5.5625, 0.45], yawRad: Math.PI },
    ],
  },
  {
    id: 'meg_sunspire_solar_gnomon_obelisk',
    name: '琥珀峡谷日晷星轨方尖碑',
    nameEn: 'Sunspire Solar Gnomon Obelisk',
    alignmentAspect: 'ancient_golden_kingdom',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -3.2813, y: 0, z: -3.2813 },
      max: { x: 3.2813, y: 10.0, z: 3.2813 },
    },
    materialKeys: sunspireMod.MATERIAL_KEYS,
    maxSlopeDeg: 6,
    sockets: [
      { id: 'sunspire_south_stair', label: 'South Ceremonial Sundial Stair', role: 'inspect', pos: [0.0, 0.25, 3.0], yawRad: Math.PI },
      { id: 'sunspire_azimuth_deck', label: 'Bronze Azimuth Compass Deck', role: 'interact', pos: [0.0, 1.25, 1.625], yawRad: Math.PI },
      { id: 'sunspire_solar_apex', label: 'Sunlit Amber Crystal Apex', role: 'attune', pos: [0.0, 8.625, 0.0], yawRad: Math.PI },
    ],
  },
  {
    id: 'meg_frostpeak_runestone_cairn_arch',
    name: '霜峰裂隙古符石冢拱碑',
    nameEn: 'Frostpeak Runestone Cairn Arch',
    alignmentAspect: 'blessed',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -3.4063, y: 0, z: -2.6563 },
      max: { x: 3.4063, y: 8.6875, z: 2.6563 },
    },
    materialKeys: frostpeakMod.MATERIAL_KEYS,
    maxSlopeDeg: 10,
    sockets: [
      { id: 'frostpeak_waist_crest', label: 'Frost-Lit Waist Rune Crest', role: 'inspect', pos: [0.0, 1.75, 0.75], yawRad: Math.PI },
      { id: 'frostpeak_west_cairn', label: 'West Ice-Rimed Wayfarer Cairn', role: 'interact', pos: [-2.625, 1.25, 0.65], yawRad: Math.PI },
      { id: 'frostpeak_east_cairn', label: 'East Ice-Rimed Wayfarer Cairn', role: 'attune', pos: [2.625, 1.25, 0.65], yawRad: Math.PI },
    ],
  },
  {
    id: 'meg_deepwell_resonator_monolith',
    name: '深井幽暗六棱音叉共鸣碑',
    nameEn: 'Deepwell Resonator Monolith',
    alignmentAspect: 'ancient_golden_kingdom',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.8438, y: 0, z: -2.5313 },
      max: { x: 2.8438, y: 9.5, z: 2.5313 },
    },
    materialKeys: deepwellMod.MATERIAL_KEYS,
    maxSlopeDeg: 6,
    sockets: [
      { id: 'deepwell_acoustic_plinth', label: 'Hexagonal Acoustic Baffle Plinth', role: 'inspect', pos: [0.0, 0.5, 2.3], yawRad: Math.PI },
      { id: 'deepwell_brass_collar', label: 'Brass Harmonic Clamping Collar', role: 'interact', pos: [0.0, 2.0, 1.15], yawRad: Math.PI },
      { id: 'deepwell_resonance_core', label: 'Violet-Indigo Resonance Prism Core', role: 'attune', pos: [0.0, 6.625, 0.4], yawRad: Math.PI },
    ],
  },
  {
    id: 'meg_cinder_oathbreaker_pyre_stele',
    name: '烬渊黑铁锁链背誓裂碑',
    nameEn: 'Cinder Oathbreaker Pyre Stele',
    alignmentAspect: 'cursed',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -3.2813, y: 0, z: -3.2813 },
      max: { x: 3.2813, y: 9.3125, z: 3.2813 },
    },
    materialKeys: cinderMod.MATERIAL_KEYS,
    maxSlopeDeg: 9,
    sockets: [
      { id: 'cinder_oath_trench', label: 'Molten-Rune Caldera Floor Trench', role: 'inspect', pos: [0.0, 1.25, 2.25], yawRad: Math.PI },
      { id: 'cinder_shackle_plate', label: 'Forged Black-Iron Binding Collar', role: 'interact', pos: [0.0, 2.875, 0.95], yawRad: Math.PI },
      { id: 'cinder_crown_rift', label: 'Crown Pyre Fracture Core', role: 'attune', pos: [0.0, 8.0, 0.0], yawRad: Math.PI },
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
  const { id, name, nameEn, alignmentAspect, vs, maxSlopeDeg } = spec;
  const mod = MODULES[id];
  const link = MEGALITH_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = round4(bounds.max.x - bounds.min.x);
  const heightM = round4(bounds.max.y - bounds.min.y);
  const depthM = round4(bounds.max.z - bounds.min.z);
  const lore = `${name} (${nameEn}), monumental overworld runic exploration beacon for ${link.biomeKey} (${link.polityId}) sculpted at ${vs} m micro-voxel craft.`;
  const fluidContainers = Object.freeze([]);
  const tags = Object.freeze([
    'ancient_runic_megaliths_and_obelisks',
    'overworld_landmark',
    'runic_beacon',
    'biome_wonder',
    link.biomeKey,
    link.primarySubBiome,
    link.polityId,
    link.landmarkRole,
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
      tag: 'megalith_landmark',
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(180, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: cap.maxVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: spec.materialKeys.length,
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
    elevationDeg: 22,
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
    footprintRadiusM: link.recommendedRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg,
    clearanceRadiusM: link.recommendedRadiusM,
    polityId: link.polityId,
    biomeKey: link.biomeKey,
    preferredBiomes: link.subBiomes,
    role: link.landmarkRole,
  });
  const interactionSockets = Object.freeze(spec.sockets.map((s) => Object.freeze({
    id: s.id,
    label: s.label,
    role: s.role,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: s.pos[0], y: s.pos[1], z: +(s.pos[2] + 0.55).toFixed(4) }),
      yawRad: s.yawRad,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: s.pos[0], y: s.pos[1], z: s.pos[2] }),
      yawRad: s.yawRad,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: s.pos[0], y: s.pos[1], z: +(s.pos[2] + 0.75).toFixed(4) }),
      yawRad: s.yawRad,
    }),
  })));

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = mod.buildVisual(innerCtx);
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
    const inst = new IsekaiRelicAndGuildArtifactBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      artifactCategory: 'unidentified_relic',
      requiredGuildPlateRank: link.guildPlateRank,
      appraisalDifficultyDc: 18,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: name,
        maskedLoreZh: lore,
        apparentRarity: 'rare',
        disguisedStats: { beaconRangeM: 420, heightM },
      },
      revealedTrueState: {
        trueNameZh: name,
        trueLoreZh: lore,
        alignmentAspect,
        trueRarity: 'legendary',
        trueStats: { beaconRangeM: 420, heightM, biomeKey: link.biomeKey },
      },
    });
    inst.polityId = link.polityId;
    inst.biomeKey = link.biomeKey;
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
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    forbidStaticWater: true,
    fluidContainers,
    polityId: link.polityId,
    biome: link.biomeKey,
    primarySubBiome: link.primarySubBiome,
    megalithLink: link,
    dimensions,
    placement,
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

export function verifyAncientRunicMegalithsPackContract() {
  return validateAssetPackDescriptor(pack);
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  budgetCategory: PACK_BUDGET,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  megalithLinks: MEGALITH_LINKS,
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
