/**
 * @file src/content/packs/relics_artifacts/elemental_altars_and_summoning_shrines/index.js
 * Lazy zero-Three.js elemental blessing altar & boss-summoning shrine pack
 * (`pack_elemental_altars_and_summoning_shrines`, 5 regional elemental shrines
 * across Cinder, Alpine Frost, Terracotta Canyon, Ancient Pinewood, and Amber
 * Canyon biomes @ 0.0625 m).
 *
 * Contract mapping:
 * - `PACK_DOMAIN = 'relics_artifacts'`
 * - `PACK_BUDGET = 'biome_wonder'` (maxPrimitives=240, maxVertices=18000, maxDrawCalls=4)
 * - Every altar strictly uses exactly 4 canonical semantic materials
 *   (`h0.stats.drawCalls === 4` and `h1.stats.drawCalls === 4`), zero matte_voxel,
 *   zero static fluids, even-min / odd-max integer footprints for 0.000% LOD drift.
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
import * as flamecrownMod from './altar_cinder_flamecrown_summoning_dais.js';
import * as glacialMod from './altar_frostpeak_glacial_mirror_shrine.js';
import * as stormcallMod from './altar_copperanvil_stormcall_coil_pedestal.js';
import * as worldseedMod from './altar_silverwoods_worldseed_grove_altar.js';
import * as astralMod from './altar_sunspire_astral_zenith_focus_dais.js';

export const PACK_ID = 'pack_elemental_altars_and_summoning_shrines';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'relics_artifacts';
export const PACK_BUDGET = 'biome_wonder';

export const PACK_POLITY_IDS = Object.freeze([
  'cinder_abyss_cult',
  'marches_ironthorn',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'neutral_steppe_nomad_khanate',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

const CATEGORY = PACK_BUDGET;
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const MODULES = Object.freeze({
  [flamecrownMod.entryId]: flamecrownMod,
  [glacialMod.entryId]: glacialMod,
  [stormcallMod.entryId]: stormcallMod,
  [worldseedMod.entryId]: worldseedMod,
  [astralMod.entryId]: astralMod,
});

/**
 * Direct mapping from each elemental altar & summoning shrine to its biome key,
 * polity owner, element school, emissive beacon signature, and dry-shell invariants.
 */
export const ALTAR_LINKS = Object.freeze({
  altar_cinder_flamecrown_summoning_dais: Object.freeze({
    biomeKey: 'cinder_charred_thicket',
    primarySubBiome: 'cinder_charred_thicket',
    subBiomes: Object.freeze(['cinder_charred_thicket', 'cinder_slag_sanctum']),
    polityId: 'cinder_abyss_cult',
    factionIds: Object.freeze(['cinder_abyss_cult']),
    elementKey: 'pyromancy',
    landmarkRole: 'boss_summoning_altar',
    regionTag: 'cinder_flamecrown_dais',
    hasEmissive: true,
    emissiveHex: '#f06a1c',
    kelvin: 2200,
    lightTone: 'ember_amber_flamecrown_prism',
    forbidStaticWater: true,
    recommendedRadiusM: 3.4,
    discoveryRadiusM: 48,
    spacingHintM: 240,
    guildPlateRank: 'A',
  }),
  altar_frostpeak_glacial_mirror_shrine: Object.freeze({
    biomeKey: 'alpine_frost_ridge',
    primarySubBiome: 'alpine_frost_ridge',
    subBiomes: Object.freeze(['alpine_frost_ridge', 'frostpeak_glacier_basin']),
    polityId: 'marches_ironthorn',
    factionIds: Object.freeze(['marches_ironthorn']),
    elementKey: 'cryomancy',
    landmarkRole: 'elemental_blessing_shrine',
    regionTag: 'frostpeak_glacial_mirror',
    hasEmissive: true,
    emissiveHex: '#4ee0f0',
    kelvin: 9800,
    lightTone: 'pale_cyan_frost_mirror_disc',
    forbidStaticWater: true,
    recommendedRadiusM: 3.5,
    discoveryRadiusM: 46,
    spacingHintM: 220,
    guildPlateRank: 'A',
  }),
  altar_copperanvil_stormcall_coil_pedestal: Object.freeze({
    biomeKey: 'terracotta_canyon',
    primarySubBiome: 'terracotta_canyon',
    subBiomes: Object.freeze(['terracotta_canyon', 'copperanvil_thunder_mesa']),
    polityId: 'commonwealth_copperanvil',
    factionIds: Object.freeze(['commonwealth_copperanvil']),
    elementKey: 'stormcall',
    landmarkRole: 'boss_summoning_altar',
    regionTag: 'copperanvil_stormcall_coil',
    hasEmissive: true,
    emissiveHex: '#f0d83c',
    kelvin: 5800,
    lightTone: 'golden_white_storm_arc_halo',
    forbidStaticWater: true,
    recommendedRadiusM: 3.3,
    discoveryRadiusM: 46,
    spacingHintM: 220,
    guildPlateRank: 'B',
  }),
  altar_silverwoods_worldseed_grove_altar: Object.freeze({
    biomeKey: 'ancient_dense_pinewood',
    primarySubBiome: 'ancient_dense_pinewood',
    subBiomes: Object.freeze(['ancient_dense_pinewood', 'silverwoods_sacred_glade']),
    polityId: 'concord_emerald_bough',
    factionIds: Object.freeze(['concord_emerald_bough']),
    elementKey: 'verdant',
    landmarkRole: 'elemental_blessing_shrine',
    regionTag: 'silverwoods_worldseed_grove',
    hasEmissive: true,
    emissiveHex: '#42e88c',
    kelvin: 5400,
    lightTone: 'jade_emerald_worldseed_heart',
    forbidStaticWater: true,
    recommendedRadiusM: 3.6,
    discoveryRadiusM: 44,
    spacingHintM: 200,
    guildPlateRank: 'B',
  }),
  altar_sunspire_astral_zenith_focus_dais: Object.freeze({
    biomeKey: 'amber_canyon_badlands',
    primarySubBiome: 'amber_canyon_badlands',
    subBiomes: Object.freeze(['amber_canyon_badlands', 'sunspire_zenith_plateau']),
    polityId: 'neutral_steppe_nomad_khanate',
    factionIds: Object.freeze(['neutral_steppe_nomad_khanate']),
    elementKey: 'astral',
    landmarkRole: 'boss_summoning_altar',
    regionTag: 'sunspire_astral_zenith',
    hasEmissive: true,
    emissiveHex: '#48b8f0',
    kelvin: 7400,
    lightTone: 'cerulean_gold_astral_zenith_star',
    forbidStaticWater: true,
    recommendedRadiusM: 3.4,
    discoveryRadiusM: 50,
    spacingHintM: 250,
    guildPlateRank: 'S',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'altar_cinder_flamecrown_summoning_dais',
    name: '烬渊焰冠黑曜召王祭坛',
    nameEn: 'Cinder Flamecrown Summoning Dais',
    alignmentAspect: 'corrupted',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.625, y: 0, z: -2.625 },
      max: { x: 2.625, y: 6.375, z: 2.625 },
    },
    materialKeys: flamecrownMod.MATERIAL_KEYS,
    maxSlopeDeg: 7,
    sockets: [
      { id: 'flamecrown_stair_step', label: 'South Obsidian Stair Landing', role: 'inspect', pos: [0.0, 0.35, 2.45], yawRad: Math.PI },
      { id: 'flamecrown_summon_hearth', label: 'Flamecrown Sacrificial Hearth', role: 'summon', pos: [0.0, 2.8, 1.0], yawRad: Math.PI },
    ],
  },
  {
    id: 'altar_frostpeak_glacial_mirror_shrine',
    name: '霜巅冰翼寒镜祈福神龛',
    nameEn: 'Frostpeak Glacial Mirror Shrine',
    alignmentAspect: 'blessed',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.75, y: 0, z: -2.75 },
      max: { x: 2.75, y: 6.375, z: 2.75 },
    },
    materialKeys: glacialMod.MATERIAL_KEYS,
    maxSlopeDeg: 8,
    sockets: [
      { id: 'glacial_mirror_apron', label: 'South Frost Crescent Apron', role: 'inspect', pos: [0.0, 0.65, 2.25], yawRad: Math.PI },
      { id: 'glacial_mirror_bless', label: 'Frost-Mirror Rune Disc Focus', role: 'bless', pos: [0.0, 2.35, 0.85], yawRad: Math.PI },
    ],
  },
  {
    id: 'altar_copperanvil_stormcall_coil_pedestal',
    name: '铜砧雷柱双塔唤暴祭台',
    nameEn: 'Copperanvil Stormcall Coil Pedestal',
    alignmentAspect: 'ancient_golden_kingdom',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.5, y: 0, z: -2.5 },
      max: { x: 2.5, y: 6.375, z: 2.5 },
    },
    materialKeys: stormcallMod.MATERIAL_KEYS,
    maxSlopeDeg: 6,
    sockets: [
      { id: 'stormcall_stair_step', label: 'South Basalt Thunder Stair', role: 'inspect', pos: [0.0, 0.35, 2.35], yawRad: Math.PI },
      { id: 'stormcall_arc_focus', label: 'Storm-Arc Altar Capacitor Slab', role: 'summon', pos: [0.0, 2.55, 0.95], yawRad: Math.PI },
    ],
  },
  {
    id: 'altar_silverwoods_worldseed_grove_altar',
    name: '银林盘根翠种灵木圣坛',
    nameEn: 'Silverwoods Worldseed Grove Altar',
    alignmentAspect: 'blessed',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.875, y: 0, z: -2.875 },
      max: { x: 2.875, y: 6.125, z: 2.875 },
    },
    materialKeys: worldseedMod.MATERIAL_KEYS,
    maxSlopeDeg: 8,
    sockets: [
      { id: 'worldseed_grove_pad', label: 'South Moss Stepping Stone', role: 'inspect', pos: [0.0, 0.35, 2.3], yawRad: Math.PI },
      { id: 'worldseed_heart_bless', label: 'Jade Worldseed Chalice Heart', role: 'bless', pos: [0.0, 2.25, 0.95], yawRad: Math.PI },
    ],
  },
  {
    id: 'altar_sunspire_astral_zenith_focus_dais',
    name: '日冕星穹鎏月天枢祭坛',
    nameEn: 'Sunspire Astral Zenith Focus Dais',
    alignmentAspect: 'ancient_golden_kingdom',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.625, y: 0, z: -2.625 },
      max: { x: 2.625, y: 6.375, z: 2.625 },
    },
    materialKeys: astralMod.MATERIAL_KEYS,
    maxSlopeDeg: 6,
    sockets: [
      { id: 'astral_zenith_stair', label: 'South Sundial Step Landing', role: 'inspect', pos: [0.0, 0.35, 2.45], yawRad: Math.PI },
      { id: 'astral_zenith_summon', label: 'Astral Crescent Zenith Focus', role: 'summon', pos: [0.0, 2.85, 0.95], yawRad: Math.PI },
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
  const link = ALTAR_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = round4(bounds.max.x - bounds.min.x);
  const heightM = round4(bounds.max.y - bounds.min.y);
  const depthM = round4(bounds.max.z - bounds.min.z);
  const lore = `${name} (${nameEn}), ${link.elementKey} altar and ${link.landmarkRole} for ${link.biomeKey} (${link.polityId}) sculpted at ${vs} m micro-voxel craft.`;
  const fluidContainers = Object.freeze([]);
  const tags = Object.freeze([
    'elemental_altars_and_summoning_shrines',
    link.landmarkRole,
    link.elementKey,
    'biome_wonder',
    link.biomeKey,
    link.primarySubBiome,
    link.polityId,
    link.regionTag,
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
      tag: 'elemental_altar',
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(200, cap.maxPrimitives),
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
    azimuthDeg: 36,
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
      appraisalDifficultyDc: 16,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: name,
        maskedLoreZh: lore,
        apparentRarity: 'epic',
        disguisedStats: { discoveryRadiusM: link.discoveryRadiusM, heightM },
      },
      revealedTrueState: {
        trueNameZh: name,
        trueLoreZh: lore,
        alignmentAspect,
        trueRarity: 'legendary',
        trueStats: {
          discoveryRadiusM: link.discoveryRadiusM,
          heightM,
          biomeKey: link.biomeKey,
          elementKey: link.elementKey,
        },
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
    altarLink: link,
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

export function verifyElementalAltarsPackContract() {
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
  altarLinks: ALTAR_LINKS,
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
