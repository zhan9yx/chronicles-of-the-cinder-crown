/**
 * @file src/content/packs/relics_artifacts/ancient_dungeon_trophies_and_boss_relics/index.js
 * Lazy zero-Three.js world-boss trophy monuments & delve discovery reliquaries pack
 * (`pack_ancient_dungeon_trophies_and_boss_relics`, 5 colossal 4-drawcall
 * regional boss-trophy memorials @ 0.0625 m).
 *
 * Contract mapping:
 * - `PACK_DOMAIN = 'relics_artifacts'`
 * - `PACK_BUDGET = 'biome_wonder'` (maxPrimitives=240, maxVertices=18000, maxDrawCalls=4)
 * - Every trophy monument strictly uses exactly 4 canonical semantic materials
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
import * as ashphoenixMod from './trl_cinder_ashphoenix_plume_brazier.js';
import * as auroraHornMod from './trl_frostpeak_aurora_horn_monument.js';
import * as worldrootMod from './trl_silverwoods_worldroot_seed_reliquary.js';
import * as solarprismMod from './trl_sunspire_solarprism_mirror_obelisk.js';
import * as crystalCrownMod from './trl_deepwell_crystal_crown_vault_pillar.js';

export const PACK_ID = 'pack_ancient_dungeon_trophies_and_boss_relics';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'relics_artifacts';
export const PACK_BUDGET = 'biome_wonder';

export const PACK_POLITY_IDS = Object.freeze([
  'cinder_abyss_cult',
  'marches_ironthorn',
  'concord_emerald_bough',
  'sunspire_sultanate',
  'deepwell_delvers',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

const CATEGORY = PACK_BUDGET;
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const MODULES = Object.freeze({
  [ashphoenixMod.entryId]: ashphoenixMod,
  [auroraHornMod.entryId]: auroraHornMod,
  [worldrootMod.entryId]: worldrootMod,
  [solarprismMod.entryId]: solarprismMod,
  [crystalCrownMod.entryId]: crystalCrownMod,
});

/**
 * Canonical linkage from each boss trophy monument ID to its sub-biome, polity,
 * atlas belt, discovery rarityTier, linked boss theme, footprint in meters,
 * and emissive beacon invariants.
 */
export const BOSS_TROPHY_MONUMENT_LINKS = Object.freeze({
  trl_cinder_ashphoenix_plume_brazier: Object.freeze({
    subBiome: 'cinder_charred_thicket',
    biomeKey: 'cinder_charred_thicket',
    primarySubBiome: 'cinder_charred_thicket',
    subBiomes: Object.freeze(['cinder_charred_thicket', 'cinder_slag_sanctum']),
    polity: 'cinder_abyss_cult',
    polityId: 'cinder_abyss_cult',
    belt: 'cinder_frontiers',
    rarityTier: 4,
    linkedBossTheme: 'ashphoenix_sovereign_cinder_caldera',
    footprintMeters: Object.freeze({ widthM: 5.75, depthM: 5.25, heightM: 7.0 }),
    landmarkRole: 'world_boss_trophy_monument',
    climateTag: 'volcanic',
    hasEmissive: true,
    emissiveHex: '#f06e1e',
    kelvin: 2300,
    forbidStaticWater: true,
    recommendedRadiusM: 3.6,
    discoveryRadiusM: 52,
    spacingHintM: 260,
    guildPlateRank: 'S',
  }),
  trl_frostpeak_aurora_horn_monument: Object.freeze({
    subBiome: 'alpine_frost_ridge',
    biomeKey: 'alpine_frost_ridge',
    primarySubBiome: 'alpine_frost_ridge',
    subBiomes: Object.freeze(['alpine_frost_ridge', 'alpine_snowpeak']),
    polity: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    belt: 'white_horn_range',
    rarityTier: 4,
    linkedBossTheme: 'rimewyrm_matriarch_aurora_glacier',
    footprintMeters: Object.freeze({ widthM: 5.25, depthM: 5.25, heightM: 7.25 }),
    landmarkRole: 'world_boss_trophy_monument',
    climateTag: 'alpine',
    hasEmissive: true,
    emissiveHex: '#38e0e0',
    kelvin: 9600,
    forbidStaticWater: true,
    recommendedRadiusM: 3.6,
    discoveryRadiusM: 50,
    spacingHintM: 240,
    guildPlateRank: 'S',
  }),
  trl_silverwoods_worldroot_seed_reliquary: Object.freeze({
    subBiome: 'ancient_dense_pinewood',
    biomeKey: 'ancient_dense_pinewood',
    primarySubBiome: 'ancient_dense_pinewood',
    subBiomes: Object.freeze(['ancient_dense_pinewood', 'silverwoods_sacred_glade']),
    polity: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    belt: 'silverwoods',
    rarityTier: 4,
    linkedBossTheme: 'elder_sylvan_worldroot_warden',
    footprintMeters: Object.freeze({ widthM: 5.75, depthM: 5.75, heightM: 7.0 }),
    landmarkRole: 'delve_discovery_reliquary',
    climateTag: 'temperate',
    hasEmissive: true,
    emissiveHex: '#42e88c',
    kelvin: 5500,
    forbidStaticWater: true,
    recommendedRadiusM: 3.7,
    discoveryRadiusM: 48,
    spacingHintM: 220,
    guildPlateRank: 'S',
  }),
  trl_sunspire_solarprism_mirror_obelisk: Object.freeze({
    subBiome: 'amber_canyon_badlands',
    biomeKey: 'amber_canyon_badlands',
    primarySubBiome: 'amber_canyon_badlands',
    subBiomes: Object.freeze(['amber_canyon_badlands', 'sunspire_zenith_plateau']),
    polity: 'sunspire_sultanate',
    polityId: 'sunspire_sultanate',
    belt: 'sunspire_dunes',
    rarityTier: 4,
    linkedBossTheme: 'solar_colossus_sunspire_mirage',
    footprintMeters: Object.freeze({ widthM: 5.25, depthM: 5.25, heightM: 8.0 }),
    landmarkRole: 'world_boss_trophy_monument',
    climateTag: 'arid',
    hasEmissive: true,
    emissiveHex: '#f0c42a',
    kelvin: 4200,
    forbidStaticWater: true,
    recommendedRadiusM: 3.6,
    discoveryRadiusM: 54,
    spacingHintM: 260,
    guildPlateRank: 'S',
  }),
  trl_deepwell_crystal_crown_vault_pillar: Object.freeze({
    subBiome: 'deepwell_salt_karst_darkriver',
    biomeKey: 'deepwell_salt_karst_darkriver',
    primarySubBiome: 'deepwell_salt_karst_darkriver',
    subBiomes: Object.freeze(['deepwell_salt_karst_darkriver', 'underdark_mycelium_cavern']),
    polity: 'deepwell_delvers',
    polityId: 'deepwell_delvers',
    belt: 'deepwell_karst',
    rarityTier: 3,
    linkedBossTheme: 'vault_archon_crystal_darkriver',
    footprintMeters: Object.freeze({ widthM: 5.25, depthM: 5.25, heightM: 7.5 }),
    landmarkRole: 'delve_discovery_reliquary',
    climateTag: 'subterranean',
    hasEmissive: true,
    emissiveHex: '#7a6ee8',
    kelvin: 10200,
    forbidStaticWater: true,
    recommendedRadiusM: 3.5,
    discoveryRadiusM: 46,
    spacingHintM: 210,
    guildPlateRank: 'A',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'trl_cinder_ashphoenix_plume_brazier',
    name: '烬渊灰凤羽翼熔焰巨炉纪念碑',
    nameEn: 'Cinder Ashphoenix Plume Brazier',
    alignmentAspect: 'corrupted',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.875, y: 0, z: -2.625 },
      max: { x: 2.875, y: 7.0, z: 2.625 },
    },
    materialKeys: ashphoenixMod.MATERIAL_KEYS,
    maxSlopeDeg: 7,
    sockets: [
      { id: 'ashphoenix_stair_landing', label: 'South Basalt Memorial Landing', role: 'inspect', pos: [0.0, 0.35, 2.55], yawRad: Math.PI },
      { id: 'ashphoenix_brazier_tribute', label: 'Ashphoenix Brazier Offering Rim', role: 'inspect', pos: [0.0, 2.85, 1.05], yawRad: Math.PI },
    ],
  },
  {
    id: 'trl_frostpeak_aurora_horn_monument',
    name: '霜巅极光冰龙双角拱门纪念碑',
    nameEn: 'Frostpeak Aurora Horn Monument',
    alignmentAspect: 'blessed',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.625, y: 0, z: -2.625 },
      max: { x: 2.625, y: 7.25, z: 2.625 },
    },
    materialKeys: auroraHornMod.MATERIAL_KEYS,
    maxSlopeDeg: 8,
    sockets: [
      { id: 'aurora_horn_stair', label: 'South Glacial Arch Landing', role: 'inspect', pos: [0.0, 0.35, 2.55], yawRad: Math.PI },
      { id: 'aurora_arch_shrine', label: 'Under-Arch Aurora Crystal Plinth', role: 'inspect', pos: [0.0, 1.65, 0.65], yawRad: Math.PI },
    ],
  },
  {
    id: 'trl_silverwoods_worldroot_seed_reliquary',
    name: '银林世根盘藤翡翠种灯圣匣',
    nameEn: 'Silverwoods Worldroot Seed Reliquary',
    alignmentAspect: 'blessed',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.875, y: 0, z: -2.875 },
      max: { x: 2.875, y: 7.0, z: 2.875 },
    },
    materialKeys: worldrootMod.MATERIAL_KEYS,
    maxSlopeDeg: 8,
    sockets: [
      { id: 'worldroot_step_pad', label: 'South Moss Offering Pad', role: 'inspect', pos: [0.0, 0.45, 2.45], yawRad: Math.PI },
      { id: 'worldroot_lantern_focus', label: 'Worldroot Seed Lantern Chalice', role: 'inspect', pos: [0.0, 2.3, 0.95], yawRad: Math.PI },
    ],
  },
  {
    id: 'trl_sunspire_solarprism_mirror_obelisk',
    name: '日冕赤砂阳棱铜镜方尖碑',
    nameEn: 'Sunspire Solarprism Mirror Obelisk',
    alignmentAspect: 'ancient_golden_kingdom',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.625, y: 0, z: -2.625 },
      max: { x: 2.625, y: 8.0, z: 2.625 },
    },
    materialKeys: solarprismMod.MATERIAL_KEYS,
    maxSlopeDeg: 6,
    sockets: [
      { id: 'solarprism_stair_step', label: 'South Sandstone Processional Landing', role: 'inspect', pos: [0.0, 0.35, 2.55], yawRad: Math.PI },
      { id: 'solarprism_dial_focus', label: 'Sundial Obelisk Base Inscription', role: 'inspect', pos: [0.0, 1.5, 1.15], yawRad: Math.PI },
    ],
  },
  {
    id: 'trl_deepwell_crystal_crown_vault_pillar',
    name: '深井岩盐晶冠青铜凯旋柱',
    nameEn: 'Deepwell Crystal Crown Vault Pillar',
    alignmentAspect: 'ancient_golden_kingdom',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.625, y: 0, z: -2.625 },
      max: { x: 2.625, y: 7.5, z: 2.625 },
    },
    materialKeys: crystalCrownMod.MATERIAL_KEYS,
    maxSlopeDeg: 7,
    sockets: [
      { id: 'deepwell_pillar_landing', label: 'South Delver Victory Step', role: 'inspect', pos: [0.0, 0.35, 2.5], yawRad: Math.PI },
      { id: 'deepwell_vault_seal', label: 'Vault Seal Column Inscription', role: 'inspect', pos: [0.0, 1.6, 1.1], yawRad: Math.PI },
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
  const link = BOSS_TROPHY_MONUMENT_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = round4(bounds.max.x - bounds.min.x);
  const heightM = round4(bounds.max.y - bounds.min.y);
  const depthM = round4(bounds.max.z - bounds.min.z);
  const lore = `${name} (${nameEn}), ${link.landmarkRole} commemorating ${link.linkedBossTheme} in ${link.subBiome} (${link.polity}) sculpted at ${vs} m micro-voxel craft.`;
  const fluidContainers = Object.freeze([]);
  const tags = Object.freeze([
    'ancient_dungeon_trophies_and_boss_relics',
    link.landmarkRole,
    link.linkedBossTheme,
    'biome_wonder',
    link.subBiome,
    link.belt,
    link.polity,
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
      tag: 'boss_trophy_monument',
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(220, cap.maxPrimitives),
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
  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: link.rarityTier,
    provenanceEligible: true,
    rewardCategory: 'signature_appearance',
    familyId: 'boss_trophy_monument',
    variantId: id,
    appearanceSignature: `sig_${id}_v1`,
    biomeTags: Object.freeze([...link.subBiomes]),
    climateTags: Object.freeze([link.climateTag]),
    cultureTags: Object.freeze([link.polity]),
    sourceEventTags: Object.freeze(['world_boss_defeat', 'dungeon_delve_completion', link.linkedBossTheme]),
    blueprintEligible: true,
    companionEligible: false,
    i18nKey: `relic.${id}.name`,
    i18nLoreKey: `relic.${id}.lore`,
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
    polityId: link.polity,
    biomeKey: link.subBiome,
    preferredBiomes: link.subBiomes,
    belt: link.belt,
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
      appraisalDifficultyDc: link.rarityTier >= 4 ? 18 : 15,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: name,
        maskedLoreZh: lore,
        apparentRarity: link.rarityTier >= 4 ? 'legendary' : 'epic',
        disguisedStats: { discoveryRadiusM: link.discoveryRadiusM, heightM },
      },
      revealedTrueState: {
        trueNameZh: name,
        trueLoreZh: lore,
        alignmentAspect,
        trueRarity: link.rarityTier >= 4 ? 'legendary' : 'epic',
        trueStats: {
          discoveryRadiusM: link.discoveryRadiusM,
          heightM,
          subBiome: link.subBiome,
          belt: link.belt,
          linkedBossTheme: link.linkedBossTheme,
        },
      },
    });
    inst.polityId = link.polity;
    inst.biomeKey = link.subBiome;
    inst.discoveryMeta = discoveryMeta;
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
    polityId: link.polity,
    biome: link.subBiome,
    primarySubBiome: link.primarySubBiome,
    trophyLink: link,
    discoveryMeta,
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

export function verifyBossTrophiesPackContract() {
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
  bossTrophyMonumentLinks: BOSS_TROPHY_MONUMENT_LINKS,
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
